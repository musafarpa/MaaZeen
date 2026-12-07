const fs = require('fs');
const path = require('sharp');
const sharp = require('sharp');

console.log('=== Generating SEO & PWA Assets ===');

// 1. robots.txt
const robotsTxt = `# MaaZeen Ayurvedic Care - robots.txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /scratch/
Disallow: /archive/

Sitemap: https://maazeen.com/sitemap.xml
`;
fs.writeFileSync('robots.txt', robotsTxt, 'utf8');
console.log('robots.txt created.');

// 2. sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://maazeen.com/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#services</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#journey</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#packages</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#team</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#gallery</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#stories</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#faq</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://maazeen.com/#contact</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>`;
fs.writeFileSync('sitemap.xml', sitemapXml, 'utf8');
console.log('sitemap.xml created.');

// 3. manifest.json
const manifestJson = {
  "name": "MaaZeen Ayurvedic Postnatal Care",
  "short_name": "MaaZeen",
  "description": "A peaceful sanctuary of traditional Ayurvedic postnatal care in Chengannur, Kerala.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#17302A",
  "theme_color": "#7F9C7A",
  "icons": [
    {
      "src": "/public/images/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/public/images/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    },
    {
      "src": "/favicon.svg",
      "sizes": "any",
      "type": "image/svg+xml"
    }
  ]
};
fs.writeFileSync('manifest.json', JSON.stringify(manifestJson, null, 2), 'utf8');
console.log('manifest.json created.');

// 4. SVG Favicon (Lotus line art in champagne over deep forest circle)
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="16" fill="#17302A"/>
  <g transform="translate(11, 16)" fill="none" stroke="#CDB27A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 4C21 4 14 13 14 21C14 24.866 17.134 28 21 28C24.866 28 28 24.866 28 21C28 13 21 4 21 4Z"/>
    <path d="M21 16C17.5 17.5 9 20 6 25C11 26 17 25 21 28"/>
    <path d="M21 16C24.5 17.5 33 20 36 25C31 26 25 25 21 28"/>
    <path d="M14 21C10 15 4 17 2 20C4 23 9 24 14 24"/>
    <path d="M28 21C32 15 38 17 40 20C38 23 33 24 28 24"/>
  </g>
</svg>`;
fs.writeFileSync('favicon.svg', faviconSvg, 'utf8');
if (!fs.existsSync('public/images')) fs.mkdirSync('public/images', { recursive: true });
fs.writeFileSync('public/images/favicon.svg', faviconSvg, 'utf8');
console.log('favicon.svg created.');

async function generateRasterIcons() {
  const svgBuffer = Buffer.from(faviconSvg);

  // Generate apple-touch-icon (180x180)
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile('apple-touch-icon.png');
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile('public/images/apple-touch-icon.png');

  // Generate PWA icons
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile('public/images/icon-192.png');

  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile('public/images/icon-512.png');

  // Generate favicon.ico (32x32 png saved as favicon.ico)
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile('favicon.ico');

  // 5. Generate 1200x630 Open Graph share image (Sage + Cream, lotus, "MaaZeen")
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#17302A"/>
        <stop offset="60%" stop-color="#122621"/>
        <stop offset="100%" stop-color="#1F3C34"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stop-color="#7F9C7A" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#17302A" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="600" cy="260" r="380" fill="url(#glow)"/>

    <!-- Lotus Emblem -->
    <g transform="translate(535, 110) scale(3.1)" fill="none" stroke="#CDB27A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 4C21 4 14 13 14 21C14 24.866 17.134 28 21 28C24.866 28 28 24.866 28 21C28 13 21 4 21 4Z" fill="rgba(205,178,122,0.12)"/>
      <path d="M21 16C17.5 17.5 9 20 6 25C11 26 17 25 21 28"/>
      <path d="M21 16C24.5 17.5 33 20 36 25C31 26 25 25 21 28"/>
      <path d="M14 21C10 15 4 17 2 20C4 23 9 24 14 24"/>
      <path d="M28 21C32 15 38 17 40 20C38 23 33 24 28 24"/>
    </g>

    <!-- Typography -->
    <text x="600" y="360" font-family="'Fraunces', Georgia, serif" font-size="76" font-weight="400" fill="#FBF7EE" text-anchor="middle" letter-spacing="1">MaaZeen</text>
    <text x="600" y="420" font-family="'Noto Nastaliq Urdu', 'Amiri', serif" font-size="32" fill="#CDB27A" text-anchor="middle" letter-spacing="0">ماں کی دیکھ بھال</text>
    <text x="600" y="480" font-family="'Manrope', sans-serif" font-size="22" font-weight="500" fill="#DDE6D6" text-anchor="middle" letter-spacing="3">AYURVEDIC POSTNATAL CARE SANCTUARY</text>
    <text x="600" y="525" font-family="'Manrope', sans-serif" font-size="17" fill="rgba(251,247,238,0.72)" text-anchor="middle" letter-spacing="1">Chengannur, Kerala • 14 to 42-Day Restorative Maternal Care</text>

    <!-- Hairline Border -->
    <rect x="24" y="24" width="1152" height="582" rx="28" fill="none" stroke="rgba(205,178,122,0.3)" stroke-width="1.5"/>
  </svg>`;

  await sharp(Buffer.from(ogSvg))
    .jpeg({ quality: 90 })
    .toFile('public/images/og-share.jpg');
  await sharp(Buffer.from(ogSvg))
    .webp({ quality: 90 })
    .toFile('public/images/og-share.webp');

  console.log('Raster icons & 1200x630 share image generated successfully!');
}

generateRasterIcons().catch(console.error);
