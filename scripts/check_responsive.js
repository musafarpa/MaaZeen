const puppeteer = require('puppeteer-core');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');
const http = require('http');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const consultationHandler = require('../api/consultation.js');
const newsletterHandler = require('../api/newsletter.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.webmanifest': 'application/manifest+json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=UTF-8',
  '.xml': 'application/xml; charset=UTF-8'
};

async function main() {
  console.log('🧪 Running MaaZeen Automated Responsive & Quality Suite...');

  const server = http.createServer((req, res) => {
    const reqUrl = req.url || '/';
    const reqPath = decodeURI(reqUrl.split('?')[0]);

    if (reqPath === '/api/consultation') return consultationHandler(req, res);
    if (reqPath === '/api/newsletter') return newsletterHandler(req, res);

    let safePath = reqPath === '/' ? '/index.html' : reqPath;
    safePath = path.normalize(safePath).replace(/^(\.\.[\/\\])+/, '');

    let filePath = path.join(__dirname, '..', safePath);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      const publicPath = path.join(__dirname, '..', 'public', safePath);
      if (fs.existsSync(publicPath) && fs.statSync(publicPath).isFile()) {
        filePath = publicPath;
      }
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end('404 Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });

  const port = await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve(server.address().port);
    });
  });

  const chrome = await chromeLauncher.launch({
    chromePath: edgePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu']
  });

  const browser = await puppeteer.connect({
    browserURL: `http://127.0.0.1:${chrome.port}`
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const consoleWarnings = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push({ text: msg.text(), location: msg.location() });
    } else if (msg.type() === 'warn') {
      consoleWarnings.push({ text: msg.text(), location: msg.location() });
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push({ text: err.message, stack: err.stack });
  });

  await page.setViewport({ width: 375, height: 667, isMobile: true, hasTouch: true });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle0' });

  // Scroll through to test scroll listeners
  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < scrollHeight; y += 300) {
    await page.evaluate(pos => window.scrollTo(0, pos), y);
    await new Promise(r => setTimeout(r, 10));
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 1500));

  console.log(`\n1. Console Check: Errors=${consoleErrors.length}, Warnings=${consoleWarnings.length}`);

  const invisibleTextElements = await page.evaluate(() => {
    return [...document.querySelectorAll('h1,h2,h3,h4,p,span,a,li,button,label')]
      .filter(e => e.offsetParent && e.textContent.trim() && parseFloat(window.getComputedStyle(e).opacity) < 0.9);
  });
  console.log(`2. Invisible Text Check: ${invisibleTextElements.length} elements (target: 0)`);

  const testWidths = [320, 360, 375, 390, 414, 600, 768, 1024, 1280, 1440, 1920];
  const overflowResults = [];

  for (const w of testWidths) {
    await page.setViewport({ width: w, height: 800 });
    await new Promise(r => setTimeout(r, 80));

    const offenders = await page.evaluate(() => {
      const innerW = window.innerWidth;
      return [...document.querySelectorAll('*')]
        .filter(e => e.getBoundingClientRect().right > innerW + 1);
    });

    overflowResults.push({
      width: `${w}px`,
      offendersCount: offenders.length,
      status: offenders.length === 0 ? 'PASS' : 'FAIL'
    });
  }

  console.log('3. Viewport Overflow Matrix:');
  console.table(overflowResults);

  await browser.disconnect();
  await chrome.kill();
  server.close();

  const allPassed = consoleErrors.length === 0 &&
                    invisibleTextElements.length === 0 &&
                    overflowResults.every(r => r.status === 'PASS');

  if (allPassed) {
    console.log('\n🎉 ALL RESPONSIVE AND CONSOLE CHECKS PASSED PERFECTLY!');
    process.exit(0);
  } else {
    console.error('\n❌ Responsive checks failed.');
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
