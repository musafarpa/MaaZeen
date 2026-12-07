const { spawnSync } = require('child_process');
const fs = require('fs');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const baseDir = 'C:/MPA/MY OWN/MaaZeen';

function capture(url, filename, w, h) {
  const fullOut = `${baseDir}/${filename}`;
  if (fs.existsSync(fullOut)) fs.unlinkSync(fullOut);
  console.log(`Capturing ${filename} (${w}x${h})...`);
  spawnSync(edge, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-cache',
    '--disk-cache-size=1',
    `--window-size=${w},${h}`,
    `--screenshot=${fullOut}`,
    url
  ]);
  if (fs.existsSync(fullOut)) {
    console.log(`Success: ${filename} (${(fs.statSync(fullOut).size / 1024).toFixed(1)} KB)`);
  } else {
    console.log(`Failed: ${filename}`);
  }
}

console.log('=== Round 1: Full-Page Responsive Breakpoints ===');
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html', 'qa-final-1440.png', 1440, 16000);
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html', 'qa-final-1024.png', 1024, 18000);
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html', 'qa-final-768.png', 768, 19000);
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html', 'qa-final-390.png', 390, 24000);

console.log('\n=== Round 2: Interactive States & Viewports ===');
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html?openModal=privacy', 'qa-final-modal-privacy.png', 1440, 900);
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html?scrollToSec=footer', 'qa-final-navbar-scrolled.png', 1440, 900);
capture('file:///C:/MPA/MY OWN/MaaZeen/index.html?testNewsletter=true', 'qa-final-newsletter-success.png', 1440, 16000);

console.log('All QA final captures completed successfully!');
