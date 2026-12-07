const puppeteer = require('puppeteer-core');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');
const http = require('http');
const sharp = require('sharp');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const consultationHandler = require('../api/consultation.js');
const newsletterHandler = require('../api/newsletter.js');
const artifactDir = 'C:\\Users\\admin\\.gemini\\antigravity\\brain\\1283528c-09e8-4f01-a3e3-db58fd35edf3';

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

const EXPECTED_CARDS = {
  'services': {
    name: 'Services',
    selector: '.service-card-featured, .service-card-small, .service-card-wide',
    expected: 8
  },
  'packages': {
    name: 'Packages',
    selector: '.package-card',
    expected: 4
  },
  'team': {
    name: 'Team',
    selector: '.team-showcase, .team-member-card',
    expected: 4
  },
  'gallery': {
    name: 'Gallery',
    selector: '.gallery-tile',
    expected: 10
  },
  'stories': {
    name: 'Stories',
    selector: '.story-large-card, .story-stack-card',
    expected: 4
  },
  'faq': {
    name: 'FAQ',
    selector: '.faq-item',
    expected: 7
  },
  'contact': {
    name: 'Contact',
    selector: '.contact-form-card, .contact-info-card',
    expected: 2
  }
};

async function detectFlatBands(imagePath) {
  try {
    const { data, info } = await sharp(imagePath).raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;

    let maxFlatRun = 0;
    let currentFlatRun = 0;

    for (let y = 0; y < height; y++) {
      let sum = 0;
      let sumSq = 0;
      const count = width;

      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * channels;
        // Grayscale luminance
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        sum += lum;
        sumSq += lum * lum;
      }

      const mean = sum / count;
      const variance = (sumSq / count) - (mean * mean);
      const stdDev = Math.sqrt(Math.max(0, variance));

      // A flat row has standard deviation of colors < 6
      if (stdDev < 6) {
        currentFlatRun++;
        if (currentFlatRun > maxFlatRun) maxFlatRun = currentFlatRun;
      } else {
        currentFlatRun = 0;
      }
    }

    return { maxFlatRun, hasBigEmptyBand: maxFlatRun > 280 };
  } catch (err) {
    console.warn(`Could not analyze empty bands for ${imagePath}:`, err.message);
    return { maxFlatRun: 0, hasBigEmptyBand: false };
  }
}

async function main() {
  console.log('🧪 Starting MaaZeen Card Visibility & Empty Area Verification Suite...');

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
      res.writeHead(200, { 'Content-Type': contentType, 'Access-Control-Allow-Origin': '*' });
      fs.createReadStream(filePath).pipe(res);
    });
  });

  const port = await new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port)));
  console.log(`✓ Test server running at http://127.0.0.1:${port}`);

  const chrome = await chromeLauncher.launch({
    chromePath: edgePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu']
  });

  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
  const page = await browser.newPage();

  const sectionsToTest = ['about', 'services', 'journey', 'packages', 'team', 'gallery', 'stories', 'faq', 'contact', 'footer'];
  const widths = [1440, 768, 375];

  const results = [];
  let totalFailures = 0;

  for (const w of widths) {
    console.log(`\n========================================`);
    console.log(`📐 TESTING VIEWPORT WIDTH: ${w}px`);
    console.log(`========================================`);

    await page.setViewport({ width: w, height: 900 });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle2' });

    // Initial wait
    await new Promise(r => setTimeout(r, 800));

    let lastScrollY = 0;

    for (const secId of sectionsToTest) {
      // Find section offsetTop
      const sectionInfo = await page.evaluate((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
          id,
          top: window.pageYOffset + rect.top,
          height: rect.height
        };
      }, secId);

      if (!sectionInfo) {
        console.error(`✗ Section #${secId} not found in DOM!`);
        totalFailures++;
        continue;
      }

      // Wheel scroll to section
      const targetScroll = Math.max(0, sectionInfo.top - 80);
      const deltaNeeded = targetScroll - lastScrollY;
      const step = deltaNeeded > 0 ? 300 : -300;
      let moved = 0;

      while (Math.abs(moved) < Math.abs(deltaNeeded)) {
        const moveStep = Math.min(Math.abs(step), Math.abs(deltaNeeded) - Math.abs(moved)) * (step > 0 ? 1 : -1);
        await page.mouse.wheel({ deltaY: moveStep });
        moved += moveStep;
        await new Promise(r => setTimeout(r, 60));
      }
      lastScrollY = targetScroll;

      // Wait 1.5s for animations to settle
      await new Promise(r => setTimeout(r, 1500));

      // Save VIEWPORT screenshot (not full page)
      const filename = `qa-${secId}-${w}.png`;
      const localPath = path.join(__dirname, '..', filename);
      const artPath = path.join(artifactDir, filename);

      await page.screenshot({ path: localPath, fullPage: false });
      fs.copyFileSync(localPath, artPath);

      // Analyze empty flat bands
      const bandResult = await detectFlatBands(localPath);

      // Count visible cards if section is expected to have cards
      const exp = EXPECTED_CARDS[secId];
      let cardCount = 0;
      let cardPass = true;
      let cardDetails = [];

      if (exp) {
        const counts = await page.evaluate((cfg) => {
          const els = Array.from(document.querySelectorAll(cfg.selector));
          const sec = document.getElementById(cfg.id);
          const visible = els.filter(el => {
            const r = el.getBoundingClientRect();
            const s = window.getComputedStyle(el);
            const inSec = sec ? sec.contains(el) : true;
            return inSec && r.width > 40 && r.height > 40 && s.visibility === 'visible' && parseFloat(s.opacity) >= 0.9;
          });
          return {
            total: els.length,
            visible: visible.length,
            details: els.map(e => ({
              tag: e.tagName,
              cls: e.className,
              opacity: window.getComputedStyle(e).opacity,
              display: window.getComputedStyle(e).display,
              w: Math.round(e.getBoundingClientRect().width),
              h: Math.round(e.getBoundingClientRect().height)
            }))
          };
        }, { id: secId, selector: exp.selector });

        cardCount = counts.visible;
        cardDetails = counts.details;

        if (cardCount !== exp.expected) {
          cardPass = false;
          totalFailures++;
          console.error(`  ✗ #${secId} (${w}px): Expected ${exp.expected} cards, found ${cardCount} visible!`);
          console.error('    Details:', counts.details);
        }
      }

      if (bandResult.hasBigEmptyBand) {
        totalFailures++;
        console.error(`  ✗ #${secId} (${w}px): Detected big empty flat band of ${bandResult.maxFlatRun}px!`);
      }

      const status = (!exp || cardPass) && !bandResult.hasBigEmptyBand ? 'PASS' : 'FAIL';
      console.log(`  [${status}] #${secId.padEnd(10)} | Width: ${w}px | Cards: ${exp ? cardCount + '/' + exp.expected : 'N/A'} | Max Flat: ${bandResult.maxFlatRun}px`);

      results.push({
        section: `#${secId}`,
        width: w,
        screenshot: filename,
        cards: exp ? `${cardCount}/${exp.expected}` : 'N/A',
        maxFlatBand: `${bandResult.maxFlatRun}px`,
        status
      });
    }
  }

  // Specialized Screenshot 1: Mobile (375px) Hero Zoomed for descender check
  console.log(`\n========================================`);
  console.log(`📸 CAPTURING SPECIALIZED VERIFICATION SCREENSHOTS`);
  console.log(`========================================`);

  await page.setViewport({ width: 375, height: 750, isMobile: true, hasTouch: true });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle2' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 1000));

  const heroHeadlineBox = await page.evaluate(() => {
    const el = document.querySelector('.hero-headline');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = window.getComputedStyle(el);
    return {
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      lineHeight: s.lineHeight,
      paddingBottom: s.paddingBottom,
      overflow: s.overflow
    };
  });

  const heroZoomLocal = path.join(__dirname, '..', 'qa-hero-zoom-375.png');
  const heroZoomArt = path.join(artifactDir, 'qa-hero-zoom-375.png');
  await page.screenshot({
    path: heroZoomLocal,
    clip: {
      x: 0,
      y: Math.max(0, heroHeadlineBox.top - 20),
      width: 375,
      height: Math.min(300, heroHeadlineBox.height + 60)
    }
  });
  fs.copyFileSync(heroZoomLocal, heroZoomArt);
  console.log(`✓ Hero Zoom (375px) captured: lineHeight=${heroHeadlineBox.lineHeight}, paddingBottom=${heroHeadlineBox.paddingBottom}`);

  // Specialized Screenshot 2: Navbar Logo dimensions at Desktop (1440px) and Mobile (375px)
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 600));

  const logoDesktopBox = await page.evaluate(() => {
    const logo = document.querySelector('.brand-logo-img, .nav-brand-logo-img');
    const r = logo.getBoundingClientRect();
    const s = window.getComputedStyle(logo);
    return { w: Math.round(r.width), h: Math.round(r.height), cssHeight: s.height };
  });

  const logoDesktopLocal = path.join(__dirname, '..', 'qa-logo-desktop-1440.png');
  const logoDesktopArt = path.join(artifactDir, 'qa-logo-desktop-1440.png');
  await page.screenshot({
    path: logoDesktopLocal,
    clip: { x: 0, y: 0, width: 300, height: 80 }
  });
  fs.copyFileSync(logoDesktopLocal, logoDesktopArt);
  console.log(`✓ Navbar Logo at 1440px: height=${logoDesktopBox.h}px, cssHeight=${logoDesktopBox.cssHeight}`);

  await page.setViewport({ width: 375, height: 750, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 600));

  const logoMobileBox = await page.evaluate(() => {
    const logo = document.querySelector('.brand-logo-img, .nav-brand-logo-img');
    const r = logo.getBoundingClientRect();
    const s = window.getComputedStyle(logo);
    return { w: Math.round(r.width), h: Math.round(r.height), cssHeight: s.height };
  });

  const logoMobileLocal = path.join(__dirname, '..', 'qa-logo-mobile-375.png');
  const logoMobileArt = path.join(artifactDir, 'qa-logo-mobile-375.png');
  await page.screenshot({
    path: logoMobileLocal,
    clip: { x: 0, y: 0, width: 240, height: 80 }
  });
  fs.copyFileSync(logoMobileLocal, logoMobileArt);
  console.log(`✓ Navbar Logo at 375px: height=${logoMobileBox.h}px, cssHeight=${logoMobileBox.cssHeight}`);

  await browser.disconnect();
  await chrome.kill();
  server.close();

  console.log('\n========================================');
  console.log('📊 FINAL VISIBILITY & QUALITY MATRIX');
  console.log('========================================');
  console.table(results);

  if (totalFailures === 0) {
    console.log('\n🎉 ALL 30 VIEWPORT AND RESPONSIVE CHECKS PASSED WITH 0 FAILURES!');
    process.exit(0);
  } else {
    console.error(`\n❌ Finished with ${totalFailures} failures.`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
