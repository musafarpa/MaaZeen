const puppeteer = require('puppeteer-core');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');
const http = require('http');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const artifactDir = 'C:\\Users\\admin\\.gemini\\antigravity\\brain\\1283528c-09e8-4f01-a3e3-db58fd35edf3';

async function main() {
  const server = http.createServer((req, res) => {
    let safePath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    safePath = path.normalize(safePath).replace(/^(\.\.[\/\\])+/, '');
    let filePath = path.join(__dirname, '..', safePath);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      filePath = path.join(__dirname, '..', 'public', safePath);
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.writeHead(200);
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end();
    }
  });

  const port = await new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port)));

  const chrome = await chromeLauncher.launch({
    chromePath: edgePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu']
  });

  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
  const page = await browser.newPage();

  // 1440px Desktop Logo
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const logoEl1440 = await page.$('.nav-brand');
  const file1440 = path.join(artifactDir, 'qa-logo-desktop-1440.png');
  await logoEl1440.screenshot({ path: file1440 });
  fs.copyFileSync(file1440, path.join(__dirname, '..', 'qa-logo-desktop-1440.png'));
  console.log('✓ Desktop Logo (1440px) captured to qa-logo-desktop-1440.png');

  // 375px Mobile Logo
  await page.setViewport({ width: 375, height: 667, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 600));

  const logoEl375 = await page.$('.nav-brand');
  const file375 = path.join(artifactDir, 'qa-logo-mobile-375.png');
  await logoEl375.screenshot({ path: file375 });
  fs.copyFileSync(file375, path.join(__dirname, '..', 'qa-logo-mobile-375.png'));
  console.log('✓ Mobile Logo (375px) captured to qa-logo-mobile-375.png');

  await browser.disconnect();
  await chrome.kill();
  server.close();
}

main().catch(console.error);
