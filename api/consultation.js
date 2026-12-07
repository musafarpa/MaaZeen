/**
 * MaaZeen /api/consultation Handler
 * Supports Vercel Serverless Function & Node http
 */

const https = require('https');

// Simple in-memory sliding window rate limiter
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

function isRateLimited(ip) {
  const now = Date.now();
  const record = rateLimitMap.get(ip) || [];
  const recent = record.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW_MS);
  recent.push(now);
  rateLimitMap.set(ip, recent);
  return recent.length > MAX_REQUESTS_PER_WINDOW;
}

function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 500);
}

function sendResendEmail({ apiKey, to, subject, html }) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      from: 'MaaZeen Bookings <bookings@maazeen.com>',
      to: [to],
      subject,
      html
    });

    const req = https.request({
      hostname: 'api.resend.com',
      port: 443,
      path: '/emails',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve(data));
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

function postToGoogleSheet(webhookUrl, payload) {
  return new Promise((resolve) => {
    try {
      const url = new URL(webhookUrl);
      const postData = JSON.stringify(payload);
      const req = https.request({
        hostname: url.hostname,
        port: 443,
        path: url.pathname + url.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        resolve();
      });
      req.on('error', () => resolve()); // fail gracefully
      req.write(postData);
      req.end();
    } catch (e) {
      resolve();
    }
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, error: 'Method not allowed' }));
  }

  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

  if (isRateLimited(clientIp)) {
    res.statusCode = 429;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, error: 'Too many requests. Please try again in a few minutes.' }));
  }

  // Parse body
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  } else if (!body) {
    body = await new Promise(resolve => {
      let raw = '';
      req.on('data', c => { raw += c; });
      req.on('end', () => {
        try { resolve(JSON.parse(raw)); } catch(e) { resolve({}); }
      });
    });
  }

  // 1. Honeypot Verification
  if (body.hp_field && body.hp_field.trim() !== '') {
    // Pretend success to deceive bots
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: true, message: 'Consultation request received.' }));
  }

  // 2. Validation & Sanitization
  const fullName = sanitize(body.fullName);
  const phone = sanitize(body.phone);
  const email = sanitize(body.email);
  const service = sanitize(body.service);
  const careSetting = sanitize(body.careSetting);
  const babyAge = sanitize(body.babyAge);
  const deliveryType = sanitize(body.deliveryType);
  const preferredDate = sanitize(body.preferredDate);
  const notes = sanitize(body.notes);

  if (!fullName || fullName.length < 2) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, error: 'Please provide a valid full name.' }));
  }

  if (!phone || phone.replace(/\D/g, '').length < 10) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, error: 'Please provide a valid 10-digit phone number.' }));
  }

  const submissionDate = new Date().toISOString();

  // 3. Email Dispatch (Resend or SMTP env vars)
  const recipientEmail = process.env.BOOKING_RECIPIENT_EMAIL || 'care@maazeen.com';
  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey) {
    try {
      await sendResendEmail({
        apiKey: resendApiKey,
        to: recipientEmail,
        subject: `New Postnatal Consultation: ${fullName} (${service || 'General Inquiry'})`,
        html: `
          <div style="font-family: sans-serif; color: #17302A; line-height: 1.6; max-width: 600px;">
            <h2 style="color: #17302A; border-bottom: 2px solid #CDB27A; padding-bottom: 8px;">New Care Consultation Request</h2>
            <p><strong>Name:</strong> ${fullName}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Email:</strong> ${email || 'Not provided'}</p>
            <p><strong>Care Program:</strong> ${service || 'Post Natal Care'}</p>
            <p><strong>Setting:</strong> ${careSetting || 'Residential Sanctuary'}</p>
            <p><strong>Baby Age:</strong> ${babyAge || 'N/A'}</p>
            <p><strong>Delivery:</strong> ${deliveryType || 'N/A'}</p>
            <p><strong>Preferred Start:</strong> ${preferredDate || 'Earliest available'}</p>
            <p><strong>Notes:</strong> ${notes || 'None'}</p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="font-size: 12px; color: #777;">Received at: ${submissionDate} • MaaZeen Automated Booking System</p>
          </div>
        `
      });
    } catch (err) {
      // Non-fatal, proceed with confirmation
    }
  }

  // 4. Optional Google Sheet Webhook Dispatch
  const sheetWebhook = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (sheetWebhook) {
    postToGoogleSheet(sheetWebhook, {
      fullName,
      phone,
      email,
      service,
      careSetting,
      babyAge,
      deliveryType,
      preferredDate,
      notes,
      timestamp: submissionDate
    });
  }

  // Sanitized logging (No PII)
  console.log(`[BOOKING RECEIVED] Program: "${service}" • Setting: "${careSetting}" • Timestamp: ${submissionDate}`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  return res.end(JSON.stringify({
    success: true,
    message: 'Thank you. Our Vaidya care team will contact you within 2 hours.',
    receivedAt: submissionDate,
    consultation: {
      name: fullName,
      service: service || 'Post Natal Care',
      careSetting: careSetting || 'Residential'
    }
  }));
};
