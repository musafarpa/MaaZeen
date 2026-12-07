const fs = require('fs');
const http = require('http');
const { spawn } = require('child_process');
const lighthouse = require('lighthouse').default || require('lighthouse');
const chromeLauncher = require('chrome-launcher');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

async function runLighthouseAudit() {
  console.log('🌿 Starting MaaZeen Mobile Lighthouse Audit...\n');

  // 1. Start local server
  console.log('1. Starting local server...');
  const serverProcess = spawn('node', ['server.js'], { stdio: 'pipe' });

  // Wait 1.5s for server to start
  await new Promise(r => setTimeout(r, 1500));

  // 2. Launch headless Edge with chrome-launcher
  console.log('2. Launching headless browser...');
  const chrome = await chromeLauncher.launch({
    chromePath: edgePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
  });

  console.log(`Browser launched on debugging port ${chrome.port}`);

  // 3. Lighthouse Mobile Configuration
  const options = {
    logLevel: 'error',
    output: ['json', 'html'],
    port: chrome.port,
    formFactor: 'mobile',
    screenEmulation: {
      mobile: true,
      width: 390,
      height: 844,
      deviceScaleFactor: 3,
      disabled: false
    },
    throttlingMethod: 'simulate',
    throttling: {
      rttMs: 40,
      throughputKbps: 10240,
      cpuSlowdownMultiplier: 1,
      requestLatencyMs: 0,
      downloadThroughputKbps: 0,
      uploadThroughputKbps: 0
    }
  };

  const url = 'http://localhost:3000/';
  console.log(`3. Running Lighthouse audit against ${url}...`);

  try {
    const runnerResult = await lighthouse(url, options);

    // Save reports
    if (!fs.existsSync('scratch')) fs.mkdirSync('scratch');
    fs.writeFileSync('scratch/lighthouse-report.json', runnerResult.report[0], 'utf8');
    fs.writeFileSync('scratch/lighthouse-report.html', runnerResult.report[1], 'utf8');

    const lhr = runnerResult.lhr;
    const scores = {
      performance: Math.round(lhr.categories.performance.score * 100),
      accessibility: Math.round(lhr.categories.accessibility.score * 100),
      bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
      seo: Math.round(lhr.categories.seo.score * 100)
    };

    console.log('\n======================================================');
    console.log('📊 LIGHTHOUSE MOBILE AUDIT RESULTS:');
    console.log('======================================================');
    console.log(`  ⚡ Performance:      ${scores.performance} / 100`);
    console.log(`  ♿ Accessibility:    ${scores.accessibility} / 100`);
    console.log(`  🛡️ Best Practices:   ${scores.bestPractices} / 100`);
    console.log(`  🔍 SEO:              ${scores.seo} / 100`);
    console.log('------------------------------------------------------');

    // Key Core Web Vitals
    const audits = lhr.audits;
    console.log('Core Web Vitals & Metrics:');
    if (audits['first-contentful-paint']) console.log(`  • First Contentful Paint (FCP): ${audits['first-contentful-paint'].displayValue}`);
    if (audits['largest-contentful-paint']) console.log(`  • Largest Contentful Paint (LCP): ${audits['largest-contentful-paint'].displayValue}`);
    if (audits['cumulative-layout-shift']) console.log(`  • Cumulative Layout Shift (CLS):  ${audits['cumulative-layout-shift'].displayValue}`);
    if (audits['total-blocking-time']) console.log(`  • Total Blocking Time (TBT):     ${audits['total-blocking-time'].displayValue}`);
    if (audits['speed-index']) console.log(`  • Speed Index:                   ${audits['speed-index'].displayValue}`);
    console.log('======================================================\n');

    fs.writeFileSync('scratch/lighthouse_summary.json', JSON.stringify({
      scores,
      metrics: {
        fcp: audits['first-contentful-paint']?.displayValue,
        lcp: audits['largest-contentful-paint']?.displayValue,
        cls: audits['cumulative-layout-shift']?.displayValue,
        tbt: audits['total-blocking-time']?.displayValue,
        speedIndex: audits['speed-index']?.displayValue
      }
    }, null, 2), 'utf8');

  } finally {
    await chrome.kill();
    serverProcess.kill();
  }
}

runLighthouseAudit().catch(err => {
  console.error('Lighthouse audit failed:', err);
  process.exit(1);
});
