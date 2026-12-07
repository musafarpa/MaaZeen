/**
 * MaaZeen /api/newsletter Handler
 * Supports Vercel Serverless Function & Node http
 */

const https = require('https');

const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 6;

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
  return str.trim().slice(0, 200);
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
    return res.end(JSON.stringify({ success: false, error: 'Too many requests. Please try again later.' }));
  }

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

  // 1. Honeypot check
  if ((body.hp_newsletter && body.hp_newsletter.trim() !== '') || (body.hp && body.hp.trim() !== '')) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: true, message: 'Subscribed.' }));
  }

  // 2. Validate Email
  const email = sanitize(body.email);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, error: 'Please enter a valid email address.' }));
  }

  const timestamp = new Date().toISOString();

  // Optional: add to mailing list webhook if configured
  const sheetWebhook = process.env.GOOGLE_SHEET_NEWSLETTER_WEBHOOK_URL;
  if (sheetWebhook) {
    try {
      const url = new URL(sheetWebhook);
      const postData = JSON.stringify({ email, timestamp, source: 'footer_newsletter' });
      const r = https.request({
        hostname: url.hostname,
        port: 443,
        path: url.pathname + url.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      });
      r.on('error', () => {});
      r.write(postData);
      r.end();
    } catch(e) {}
  }

  // Sanitized logging (No PII)
  console.log(`[NEWSLETTER SUBSCRIPTION] Domain: @${email.split('@')[1] || 'unknown'} • Timestamp: ${timestamp}`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  return res.end(JSON.stringify({
    success: true,
    message: 'Thank you. Gentle reflections will arrive in your inbox.',
    receivedAt: timestamp
  }));
};
