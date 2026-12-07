const fs = require('fs');
const https = require('https');
const path = require('path');

const fontsDir = path.join(__dirname, '..', 'public', 'fonts');
if (!fs.existsSync(fontsDir)) fs.mkdirSync(fontsDir, { recursive: true });

const cssUrl = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,400&family=Manrope:wght@400;500;600;700&family=Noto+Nastaliq+Urdu:wght@400;700&display=swap';

function fetchUrl(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchUrl(res.headers.location, headers));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function run() {
  console.log('Fetching Google Fonts stylesheet...');
  // User agent of modern Chrome to get WOFF2
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  const cssBuffer = await fetchUrl(cssUrl, { 'User-Agent': ua });
  let css = cssBuffer.toString('utf8');

  // Find all url(...) in the css
  const urlRegex = /url\((https:\/\/[^)]+)\)/g;
  let match;
  let fontIndex = 0;
  const downloads = [];

  while ((match = urlRegex.exec(css)) !== null) {
    const remoteUrl = match[1];
    const ext = path.extname(remoteUrl.split('?')[0]) || '.woff2';
    // Create clean local filename
    fontIndex++;
    const filename = `font-${fontIndex}${ext}`;
    const localPath = path.join(fontsDir, filename);

    downloads.push({ remoteUrl, filename, localPath });
  }

  console.log(`Found ${downloads.length} font files to download.`);

  for (const d of downloads) {
    console.log(`Downloading ${d.filename} from ${d.remoteUrl}...`);
    const fontData = await fetchUrl(d.remoteUrl);
    fs.writeFileSync(d.localPath, fontData);
    // Replace remote URL with local path in css
    css = css.replace(d.remoteUrl, `public/fonts/${d.filename}`);
  }

  // Ensure font-display: swap is present on all @font-face rules
  if (!css.includes('font-display: swap')) {
    css = css.replace(/@font-face\s*\{/g, '@font-face {\n  font-display: swap;');
  }

  fs.writeFileSync('public/fonts/fonts.css', css, 'utf8');
  console.log('Saved self-hosted public/fonts/fonts.css with local woff2 files!');
}

run().catch(console.error);
