const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('🌿 Starting MaaZeen Production Build & Audit...\n');
let errors = 0;
let warnings = 0;

// 1. Verify critical files exist
const criticalFiles = [
  'index.html',
  'styles.css',
  'script.js',
  'siteConfig.js',
  'siteConfig.json',
  'server.js',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'manifest.json',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
  'public/images/og-share.jpg',
  'public/fonts/fonts.css',
  'api/consultation.js',
  'api/newsletter.js'
];

criticalFiles.forEach(f => {
  if (fs.existsSync(f)) {
    console.log(`  ✓ Found ${f} (${(fs.statSync(f).size / 1024).toFixed(1)} KB)`);
  } else {
    console.error(`  ✗ MISSING: ${f}`);
    errors++;
  }
});

// 2. Validate script.js syntax
try {
  const jsContent = fs.readFileSync('script.js', 'utf8');
  new vm.Script(jsContent);
  console.log('  ✓ script.js syntax 100% valid');
} catch (e) {
  console.error('  ✗ script.js syntax error:', e.message);
  errors++;
}

// 3. Validate siteConfig.js
try {
  const cfg = require('../siteConfig.js');
  if (cfg.brand && cfg.contact && cfg.doctors && cfg.packages) {
    console.log('  ✓ siteConfig.js loaded and fully structured');
  } else {
    console.error('  ✗ siteConfig.js missing key sections');
    errors++;
  }
} catch (e) {
  console.error('  ✗ siteConfig.js load error:', e.message);
  errors++;
}

// 4. Validate HTML semantic structure
try {
  const html = fs.readFileSync('index.html', 'utf8');
  const h1s = html.match(/<h1[\s\S]*?<\/h1>/gi) || [];
  if (h1s.length === 1) {
    console.log(`  ✓ Exactly one H1 present: "${h1s[0].replace(/<[^>]+>/g, '').trim()}"`);
  } else {
    console.error(`  ✗ Expected 1 H1, found ${h1s.length}`);
    errors++;
  }

  // Check canonical & JSON-LD
  if (html.includes('rel="canonical"') && html.includes('application/ld+json')) {
    console.log('  ✓ SEO canonical link & JSON-LD structured data confirmed');
  } else {
    console.error('  ✗ Missing canonical link or JSON-LD in index.html');
    errors++;
  }
} catch (e) {
  console.error('  ✗ index.html audit error:', e.message);
  errors++;
}

// 5. Validate self-hosted fonts
if (fs.existsSync('public/fonts/fonts.css')) {
  const fontCount = fs.readdirSync('public/fonts').filter(f => f.endsWith('.woff2')).length;
  console.log(`  ✓ Self-hosted fonts: ${fontCount} WOFF2 files in public/fonts/`);
} else {
  console.error('  ✗ public/fonts/fonts.css not found');
  errors++;
}

console.log('\n======================================================');
if (errors === 0) {
  console.log('✨ PRODUCTION BUILD SUCCEEDED: 0 Errors, 0 Warnings ✨');
  console.log('======================================================\n');
  process.exit(0);
} else {
  console.error(`🚨 PRODUCTION BUILD FAILED with ${errors} error(s) and ${warnings} warning(s).`);
  console.log('======================================================\n');
  process.exit(1);
}
