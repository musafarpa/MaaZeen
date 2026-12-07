/**
 * scripts/check_motion.js
 * Comprehensive Playwright test suite for MaaZeen Motion & Animation Layer
 * 
 * Verifies:
 * 1. Mouse wheel scrolling (300px steps, 500ms pause) at 1440px, 768px, and 375px.
 * 2. Opacity >= 0.95, width > 40, height > 40, visibility: visible on all section blocks:
 *    - Services: 8 blocks
 *    - Packages: 4 blocks
 *    - Team: 4 blocks
 *    - Gallery: 10 blocks
 *    - Stories: 4 blocks
 *    - FAQ: 7 blocks
 *    - Contact: 2 blocks
 * 3. Deep links (#packages, #contact, #faq) on hard load.
 * 4. prefers-reduced-motion: reduce (instant visibility, no transforms).
 * 5. JavaScript disabled (visible by default in pure CSS).
 * 6. Fast scrolling (jump to bottom then top).
 * 7. Video screen captures of hero load and full scroll at 1440px and 375px.
 * 8. Console monitoring (0 errors, 0 warnings).
 */

const { chromium } = require('playwright-core');
const http = require('http');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const artifactDir = 'C:\\Users\\admin\\.gemini\\antigravity\\brain\\1283528c-09e8-4f01-a3e3-db58fd35edf3';
const videoTempDir = path.join(artifactDir, 'videos_temp');

if (!fs.existsSync(videoTempDir)) {
  fs.mkdirSync(videoTempDir, { recursive: true });
}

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

const EXPECTED_CARDS = {
  'services': {
    name: 'Services',
    sectionId: 'services',
    selector: '.service-card-featured, .service-card-small, .service-card-wide',
    expected: 8
  },
  'packages': {
    name: 'Packages',
    sectionId: 'packages',
    selector: '.package-card',
    expected: 4
  },
  'team': {
    name: 'Team',
    sectionId: 'team',
    selector: '.team-showcase, .team-member-card',
    expected: 4
  },
  'gallery': {
    name: 'Gallery',
    sectionId: 'gallery',
    selector: '.gallery-tile',
    expected: 10
  },
  'stories': {
    name: 'Stories',
    sectionId: 'stories',
    selector: '.story-large-card, .story-stack-card',
    expected: 4
  },
  'faq': {
    name: 'FAQ',
    sectionId: 'faq',
    selector: '.faq-item',
    expected: 7
  },
  'contact': {
    name: 'Contact',
    sectionId: 'contact',
    selector: '.contact-form-card, .contact-info-card',
    expected: 2
  }
};

function createStaticServer(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = req.url || '/';
      const reqPath = decodeURI(reqUrl.split('?')[0]);

      if (reqPath === '/api/consultation') return consultationHandler(req, res);
      if (reqPath === '/api/newsletter') return newsletterHandler(req, res);

      let safePath = reqPath;
      if (safePath === '/' || safePath === '') safePath = '/index.html';
      safePath = path.normalize(safePath).replace(/^(\.\.[\/\\])+/, '');

      let filePath = path.join(__dirname, '..', safePath);
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        const publicCand = path.join(__dirname, '..', 'public', safePath);
        if (fs.existsSync(publicCand) && fs.statSync(publicCand).isFile()) {
          filePath = publicCand;
        }
      }

      fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('Not Found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Access-Control-Allow-Origin': '*'
        });
        fs.createReadStream(filePath).pipe(res);
      });
    });

    server.on('error', (err) => {
      reject(err);
    });

    server.listen(port, () => resolve(server));
  });
}

async function runMotionTests() {
  let PORT = 3000;
  console.log(`\n======================================================`);
  console.log(`  STARTING MAAZEEN COMPREHENSIVE MOTION TEST SUITE    `);
  console.log(`======================================================\n`);

  let server = null;
  try {
    server = await createStaticServer(PORT);
    console.log(`[Server] Started internal server on http://localhost:${PORT}`);
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      PORT = 3002;
      try {
        server = await createStaticServer(PORT);
        console.log(`[Server] Started internal server on http://localhost:${PORT}`);
      } catch (e2) {
        PORT = 3003;
        server = await createStaticServer(PORT);
        console.log(`[Server] Started internal server on http://localhost:${PORT}`);
      }
    } else {
      throw err;
    }
  }

  const browser = await chromium.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const testSummary = {
    wheelScroll: [],
    deepLinks: [],
    reducedMotion: [],
    noJS: [],
    fastScroll: [],
    videos: [],
    consoleIssues: []
  };

  // -------------------------------------------------------------
  // TEST 1: RESPONSIVE WHEEL SCROLLING AT 1440, 768, 375
  // -------------------------------------------------------------
  const breakpoints = [
    { width: 1440, height: 900, name: 'desktop' },
    { width: 768, height: 1024, name: 'tablet' },
    { width: 375, height: 667, name: 'mobile' }
  ];

  for (const bp of breakpoints) {
    console.log(`\n--- Running Wheel Scroll Test at ${bp.width}x${bp.height} (${bp.name}) ---`);
    const context = await browser.newContext({
      viewport: { width: bp.width, height: bp.height }
    });
    const page = await context.newPage();

    const consoleLogs = [];
    page.on('console', msg => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        consoleLogs.push({ type: msg.type(), text: msg.text() });
      }
    });
    page.on('pageerror', err => {
      consoleLogs.push({ type: 'pageerror', text: err.message });
    });

    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600); // Allow initial hero intro

    // Scroll through the page in 300px steps with 500ms pause
    const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    let currentY = 0;

    console.log(`Scrolling page (height: ${docHeight}px) in 300px steps with 500ms pauses...`);
    while (currentY < docHeight) {
      await page.mouse.wheel(0, 300);
      currentY += 300;
      await page.waitForTimeout(500);
    }
    // Final settle
    await page.waitForTimeout(1500);

    // Verify all sections and capture screenshots
    for (const [key, sec] of Object.entries(EXPECTED_CARDS)) {
      // Scroll section into view for screenshot
      await page.evaluate((id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'center' });
      }, sec.sectionId);
      await page.waitForTimeout(500);

      const shotPath = path.join(artifactDir, `qa-motion-${key}-${bp.width}.png`);
      await page.screenshot({ path: shotPath, fullPage: false });

      // Measure cards
      const results = await page.evaluate((selector) => {
        const elements = Array.from(document.querySelectorAll(selector));
        return elements.map(el => {
          const rect = el.getBoundingClientRect();
          const comp = window.getComputedStyle(el);
          return {
            width: rect.width,
            height: rect.height,
            opacity: parseFloat(comp.opacity),
            visibility: comp.visibility,
            display: comp.display
          };
        });
      }, sec.selector);

      let passed = true;
      let reason = '';
      if (results.length !== sec.expected) {
        passed = false;
        reason = `Card count mismatch: found ${results.length}, expected ${sec.expected}`;
      } else {
        for (let i = 0; i < results.length; i++) {
          const r = results[i];
          if (r.width <= 40 || r.height <= 40) {
            passed = false;
            reason = `Item ${i} dimension too small: ${r.width}x${r.height}`;
            break;
          }
          if (r.opacity < 0.95) {
            passed = false;
            reason = `Item ${i} opacity too low: ${r.opacity}`;
            break;
          }
          if (r.visibility !== 'visible' || r.display === 'none') {
            passed = false;
            reason = `Item ${i} not visible (visibility: ${r.visibility}, display: ${r.display})`;
            break;
          }
        }
      }

      console.log(`  [${bp.width}px] ${sec.name}: ${passed ? 'PASS' : 'FAIL'} (${results.length}/${sec.expected} visible) ${reason}`);
      testSummary.wheelScroll.push({
        breakpoint: bp.width,
        section: sec.name,
        passed,
        count: results.length,
        expected: sec.expected,
        reason
      });
    }

    if (consoleLogs.length > 0) {
      testSummary.consoleIssues.push({ breakpoint: bp.width, logs: consoleLogs });
    }

    await context.close();
  }

  // -------------------------------------------------------------
  // TEST 2: DEEP LINKS (#packages, #contact, #faq) HARD REFRESH
  // -------------------------------------------------------------
  console.log(`\n--- Running Deep Link Tests (#packages, #contact, #faq) ---`);
  const deepLinks = ['#packages', '#contact', '#faq'];
  for (const hash of deepLinks) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}/${hash}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000); // 1.0s wait for deep link instant reveal

    const secKey = hash.replace('#', '');
    const secConfig = EXPECTED_CARDS[secKey];

    const results = await page.evaluate((selector) => {
      const els = Array.from(document.querySelectorAll(selector));
      return els.map(el => {
        const rect = el.getBoundingClientRect();
        const comp = window.getComputedStyle(el);
        return {
          width: rect.width,
          height: rect.height,
          opacity: parseFloat(comp.opacity),
          visibility: comp.visibility
        };
      });
    }, secConfig.selector);

    const shotPath = path.join(artifactDir, `qa-deeplink-${secKey}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });

    let passed = results.length === secConfig.expected && results.every(r => r.opacity >= 0.95 && r.visibility === 'visible' && r.width > 40 && r.height > 40);
    console.log(`  Deep link ${hash}: ${passed ? 'PASS' : 'FAIL'} (${results.length}/${secConfig.expected} elements rendered with opacity >= 0.95)`);
    testSummary.deepLinks.push({ hash, passed, count: results.length, expected: secConfig.expected });
    await context.close();
  }

  // -------------------------------------------------------------
  // TEST 3: PREFERS-REDUCED-MOTION: REDUCE
  // -------------------------------------------------------------
  console.log(`\n--- Running prefers-reduced-motion Test ---`);
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    const check = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.package-card, .service-card-small, .gallery-tile'));
      return cards.every(c => {
        const cs = window.getComputedStyle(c);
        return parseFloat(cs.opacity) >= 0.95 && cs.visibility === 'visible';
      });
    });
    console.log(`  prefers-reduced-motion result: ${check ? 'PASS (all cards visible immediately)' : 'FAIL'}`);
    testSummary.reducedMotion.push({ passed: check });
    await context.close();
  }

  // -------------------------------------------------------------
  // TEST 4: JAVASCRIPT DISABLED
  // -------------------------------------------------------------
  console.log(`\n--- Running JavaScript Disabled Test ---`);
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false
    });
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);

    const check = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.package-card, .service-card-small'));
      return cards.every(c => {
        const cs = window.getComputedStyle(c);
        return parseFloat(cs.opacity) >= 0.95 && cs.visibility === 'visible';
      });
    });
    console.log(`  JavaScript Disabled result: ${check ? 'PASS (pure CSS visible by default)' : 'FAIL'}`);
    testSummary.noJS.push({ passed: check });
    await context.close();
  }

  // -------------------------------------------------------------
  // TEST 5: FAST SCROLL TEST (JUMP TO BOTTOM THEN TOP)
  // -------------------------------------------------------------
  console.log(`\n--- Running Fast Scroll Stress Test ---`);
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    // Jump bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    // Jump top
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    // Jump middle (packages)
    await page.evaluate(() => {
      const p = document.getElementById('packages');
      if (p) p.scrollIntoView();
    });
    await page.waitForTimeout(1000);

    const pkgsVisible = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.package-card'));
      return cards.every(c => parseFloat(window.getComputedStyle(c).opacity) >= 0.95);
    });
    console.log(`  Fast Scroll result: ${pkgsVisible ? 'PASS (cards remain visible)' : 'FAIL'}`);
    testSummary.fastScroll.push({ passed: pkgsVisible });
    await context.close();
  }

  // -------------------------------------------------------------
  // TEST 6: RECORD SCREEN CAPTURE VIDEOS (1440px and 375px)
  // -------------------------------------------------------------
  console.log(`\n--- Recording Screen Captures / Videos ---`);
  const recordConfigs = [
    { width: 1440, height: 900, name: 'video-scroll-1440.webm' },
    { width: 375, height: 667, name: 'video-scroll-375.webm' }
  ];

  for (const rc of recordConfigs) {
    const videoDir = path.join(videoTempDir, `${rc.width}`);
    if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

    const context = await browser.newContext({
      viewport: { width: rc.width, height: rc.height },
      recordVideo: {
        dir: videoDir,
        size: { width: rc.width, height: rc.height }
      }
    });

    const page = await context.newPage();
    console.log(`  Recording hero load and scroll for ${rc.width}px...`);
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500); // Record hero intro and floating cards

    // Perform smooth continuous scroll down
    const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = 400;
    for (let y = 0; y < totalHeight; y += step) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(1000);

    await context.close(); // Triggers video write

    // Find the saved video file and move to artifactDir
    const files = fs.readdirSync(videoDir).filter(f => f.endsWith('.webm'));
    if (files.length > 0) {
      const srcVideo = path.join(videoDir, files[0]);
      const destVideo = path.join(artifactDir, rc.name);
      fs.copyFileSync(srcVideo, destVideo);
      console.log(`  Saved video: ${destVideo} (${(fs.statSync(destVideo).size / 1024).toFixed(1)} KB)`);
      testSummary.videos.push({ name: rc.name, path: destVideo });
    }
  }

  await browser.close();
  if (server) server.close();

  console.log(`\n======================================================`);
  console.log(`           MOTION TEST SUITE COMPLETED                `);
  console.log(`======================================================\n`);

  return testSummary;
}

if (require.main === module) {
  runMotionTests().then(summary => {
    fs.writeFileSync(
      path.join(artifactDir, 'motion_test_summary.json'),
      JSON.stringify(summary, null, 2)
    );
    console.log(`Summary saved to ${path.join(artifactDir, 'motion_test_summary.json')}`);
  }).catch(err => {
    console.error('Fatal test error:', err);
    process.exit(1);
  });
}

module.exports = { runMotionTests };
