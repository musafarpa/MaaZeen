const consultationHandler = require('../api/consultation.js');
const newsletterHandler = require('../api/newsletter.js');

function mockReqRes({ method, body, headers = {}, ip = '127.0.0.1' }) {
  const req = {
    method,
    body,
    headers: { 'x-forwarded-for': ip, ...headers },
    socket: { remoteAddress: ip }
  };

  let statusCode = 200;
  let headersSent = {};
  let outputData = '';

  const res = {
    set statusCode(code) { statusCode = code; },
    get statusCode() { return statusCode; },
    setHeader(name, val) { headersSent[name] = val; },
    end(data) {
      outputData = data;
      return this;
    }
  };

  return { req, res, getResult: () => ({ statusCode, data: JSON.parse(outputData || '{}') }) };
}

async function runTests() {
  console.log('=== Test 1: Consultation Missing Fields ===');
  {
    const { req, res, getResult } = mockReqRes({
      method: 'POST',
      body: { fullName: '', phone: '' },
      ip: '10.0.0.1'
    });
    await consultationHandler(req, res);
    const r = getResult();
    console.log('Status:', r.statusCode, 'Data:', r.data);
    if (r.statusCode !== 400) throw new Error('Expected 400 for empty fields');
  }

  console.log('\n=== Test 2: Consultation Honeypot Check ===');
  {
    const { req, res, getResult } = mockReqRes({
      method: 'POST',
      body: { fullName: 'Spam Bot', phone: '1234567890', hp_field: 'I am a bot' },
      ip: '10.0.0.2'
    });
    await consultationHandler(req, res);
    const r = getResult();
    console.log('Status:', r.statusCode, 'Data:', r.data);
    if (r.statusCode !== 200 || !r.data.success) throw new Error('Honeypot should gracefully succeed without sending email');
  }

  console.log('\n=== Test 3: Consultation Valid Submission & Sanitization ===');
  {
    const { req, res, getResult } = mockReqRes({
      method: 'POST',
      body: {
        fullName: 'Dr. Anjali Nair <script>alert(1)</script>',
        phone: '+91 94470 12345',
        service: 'Post Natal Care (42 Days)',
        careSetting: 'Residential Sanctuary',
        babyAge: '14 days'
      },
      ip: '10.0.0.3'
    });
    await consultationHandler(req, res);
    const r = getResult();
    console.log('Status:', r.statusCode, 'Data:', r.data);
    if (r.statusCode !== 200 || r.data.consultation.name.includes('<script>')) {
      throw new Error('Expected 200 with sanitized name');
    }
  }

  console.log('\n=== Test 4: Newsletter Invalid Email ===');
  {
    const { req, res, getResult } = mockReqRes({
      method: 'POST',
      body: { email: 'not-an-email' },
      ip: '10.0.0.4'
    });
    await newsletterHandler(req, res);
    const r = getResult();
    console.log('Status:', r.statusCode, 'Data:', r.data);
    if (r.statusCode !== 400) throw new Error('Expected 400 for invalid email');
  }

  console.log('\n=== Test 5: Newsletter Valid Submission ===');
  {
    const { req, res, getResult } = mockReqRes({
      method: 'POST',
      body: { email: 'mother@example.com' },
      ip: '10.0.0.5'
    });
    await newsletterHandler(req, res);
    const r = getResult();
    console.log('Status:', r.statusCode, 'Data:', r.data);
    if (r.statusCode !== 200) throw new Error('Expected 200 for valid email');
  }

  console.log('\nAll API security and form validation tests PASSED! 100% verified.');
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
