const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const srcPath = 'public/images/MAAZEEN_LOGO-01.png';
const brandDir = 'public/brand';
const rootDir = '.';
const publicDir = 'public';

if (!fs.existsSync(brandDir)) fs.mkdirSync(brandDir, { recursive: true });

async function createIco(pngBuffers, outPath) {
  // Simple ICO builder from PNG buffers
  const numImages = pngBuffers.length;
  let header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(numImages, 4);

  let offset = 6 + (numImages * 16);
  const entries = [];
  for (let i = 0; i < numImages; i++) {
    const buf = pngBuffers[i].buffer;
    const size = pngBuffers[i].size;
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // colors
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8); // image size in bytes
    entry.writeUInt32LE(offset, 12); // image offset
    offset += buf.length;
    entries.push(entry);
  }

  const icoBuffer = Buffer.concat([header, ...entries, ...pngBuffers.map(p => p.buffer)]);
  fs.writeFileSync(outPath, icoBuffer);
}

async function run() {
  console.log('🌿 Step 1: Generating Brand Assets from original logo...');

  // 1. Keep ONE original in /public/brand/ and never edit it
  fs.copyFileSync(srcPath, path.join(brandDir, 'MAAZEEN_LOGO-01.png'));
  fs.copyFileSync(srcPath, path.join(brandDir, 'logo-original.png'));
  console.log('✓ Preserved original in public/brand/MAAZEEN_LOGO-01.png and logo-original.png');

  // Load and trim original
  const trimmed = await sharp(srcPath).trim().toBuffer({ resolveWithObject: true });
  const trimWidth = trimmed.info.width;
  const trimHeight = trimmed.info.height;
  console.log(`Trimmed source: ${trimWidth}x${trimHeight}`);

  // 2. Full logo variants (600px 1x and 1200px 2x, PNG and WebP)
  const full1xWidth = 600;
  const full1xHeight = Math.round(full1xWidth * (trimHeight / trimWidth));
  const full2xWidth = 1200;
  const full2xHeight = Math.round(full2xWidth * (trimHeight / trimWidth));

  await sharp(trimmed.data)
    .resize(full1xWidth, full1xHeight)
    .png({ quality: 95, compressionLevel: 9 })
    .toFile(path.join(brandDir, 'logo-full.png'));

  await sharp(trimmed.data)
    .resize(full1xWidth, full1xHeight)
    .webp({ quality: 90, lossless: false })
    .toFile(path.join(brandDir, 'logo-full.webp'));

  await sharp(trimmed.data)
    .resize(full2xWidth, full2xHeight)
    .png({ quality: 95, compressionLevel: 9 })
    .toFile(path.join(brandDir, 'logo-full@2x.png'));

  await sharp(trimmed.data)
    .resize(full2xWidth, full2xHeight)
    .webp({ quality: 90, lossless: false })
    .toFile(path.join(brandDir, 'logo-full@2x.webp'));

  console.log(`✓ Generated logo-full (PNG & WebP, 1x & 2x) - 1x size: ${(fs.statSync(path.join(brandDir, 'logo-full.webp')).size / 1024).toFixed(1)} KB`);

  // 3. Icon Only (Square crop of the mother & baby wreath, 512x512)
  // Icon bounding box in original 4962 x 3605 was: x=1218, y=111, width=2473, height=2464
  const iconRaw = await sharp(srcPath)
    .extract({ left: 1218, top: 111, width: 2473, height: 2464 })
    .toBuffer();

  // Create 512x512 with safe padding (padding ~24px on 512 canvas)
  await sharp(iconRaw)
    .resize(464, 464, { fit: 'contain' })
    .extend({
      top: 24, bottom: 24, left: 24, right: 24,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'logo-mark.png'));

  await sharp(iconRaw)
    .resize(464, 464, { fit: 'contain' })
    .extend({
      top: 24, bottom: 24, left: 24, right: 24,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .webp({ quality: 92 })
    .toFile(path.join(brandDir, 'logo-mark.webp'));

  // 2x icon mark (1024x1024)
  await sharp(iconRaw)
    .resize(928, 928, { fit: 'contain' })
    .extend({
      top: 48, bottom: 48, left: 48, right: 48,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'logo-mark@2x.png'));

  await sharp(iconRaw)
    .resize(928, 928, { fit: 'contain' })
    .extend({
      top: 48, bottom: 48, left: 48, right: 48,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .webp({ quality: 92 })
    .toFile(path.join(brandDir, 'logo-mark@2x.webp'));

  console.log('✓ Generated logo-mark (512x512 and 1024x1024)');

  // 4. Logo Light: Champagne / Ivory version for DARK backgrounds
  // We recolor preserving full alpha antialiasing
  const fullRaw = await sharp(trimmed.data).raw().toBuffer({ resolveWithObject: true });
  const rawBuf = fullRaw.data;
  const champBuf = Buffer.alloc(rawBuf.length);
  // Champagne: #CDB27A -> rgb(205, 178, 122)
  for (let i = 0; i < rawBuf.length; i += 4) {
    champBuf[i] = 205;     // R
    champBuf[i + 1] = 178; // G
    champBuf[i + 2] = 122; // B
    champBuf[i + 3] = rawBuf[i + 3]; // Alpha
  }

  const champImg = sharp(champBuf, {
    raw: { width: fullRaw.info.width, height: fullRaw.info.height, channels: 4 }
  });

  await champImg.clone()
    .resize(full1xWidth, full1xHeight)
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'logo-light.png'));

  await champImg.clone()
    .resize(full1xWidth, full1xHeight)
    .webp({ quality: 90 })
    .toFile(path.join(brandDir, 'logo-light.webp'));

  await champImg.clone()
    .resize(full2xWidth, full2xHeight)
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'logo-light@2x.png'));

  await champImg.clone()
    .resize(full2xWidth, full2xHeight)
    .webp({ quality: 90 })
    .toFile(path.join(brandDir, 'logo-light@2x.webp'));

  // Also create icon mark light
  const iconRawBuf = await sharp(iconRaw).raw().toBuffer({ resolveWithObject: true });
  const iconChampBuf = Buffer.alloc(iconRawBuf.data.length);
  for (let i = 0; i < iconRawBuf.data.length; i += 4) {
    iconChampBuf[i] = 205;
    iconChampBuf[i + 1] = 178;
    iconChampBuf[i + 2] = 122;
    iconChampBuf[i + 3] = iconRawBuf.data[i + 3];
  }

  await sharp(iconChampBuf, { raw: { width: iconRawBuf.info.width, height: iconRawBuf.info.height, channels: 4 } })
    .resize(464, 464, { fit: 'contain' })
    .extend({ top: 24, bottom: 24, left: 24, right: 24, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'logo-mark-light.png'));

  await sharp(iconChampBuf, { raw: { width: iconRawBuf.info.width, height: iconRawBuf.info.height, channels: 4 } })
    .resize(464, 464, { fit: 'contain' })
    .extend({ top: 24, bottom: 24, left: 24, right: 24, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92 })
    .toFile(path.join(brandDir, 'logo-mark-light.webp'));

  console.log('✓ Generated logo-light and logo-mark-light in champagne #CDB27A');

  // 5. Favicon set
  // 16x16, 32x32, 48x48
  const fav16 = await sharp(iconRaw).resize(16, 16, { fit: 'contain' }).png().toBuffer();
  const fav32 = await sharp(iconRaw).resize(32, 32, { fit: 'contain' }).png().toBuffer();
  const fav48 = await sharp(iconRaw).resize(48, 48, { fit: 'contain' }).png().toBuffer();

  fs.writeFileSync('favicon-16x16.png', fav16);
  fs.writeFileSync('favicon-32x32.png', fav32);
  fs.writeFileSync(path.join(publicDir, 'favicon-16x16.png'), fav16);
  fs.writeFileSync(path.join(publicDir, 'favicon-32x32.png'), fav32);
  fs.writeFileSync(path.join(brandDir, 'favicon-16x16.png'), fav16);
  fs.writeFileSync(path.join(brandDir, 'favicon-32x32.png'), fav32);

  await createIco([
    { buffer: fav16, size: 16 },
    { buffer: fav32, size: 32 },
    { buffer: fav48, size: 48 }
  ], 'favicon.ico');
  fs.copyFileSync('favicon.ico', path.join(publicDir, 'favicon.ico'));
  fs.copyFileSync('favicon.ico', path.join(brandDir, 'favicon.ico'));
  console.log('✓ Generated favicon.ico (16, 32, 48) and PNG favicons');

  // Apple touch icon: 180x180, Ivory background #FBF7EE, mark centered with 16% padding (124px mark)
  const appleTouch = await sharp(iconRaw)
    .resize(132, 132, { fit: 'contain' })
    .extend({
      top: 24, bottom: 24, left: 24, right: 24,
      background: { r: 251, g: 247, b: 238, alpha: 1 } // #FBF7EE
    })
    .png()
    .toBuffer();

  fs.writeFileSync('apple-touch-icon.png', appleTouch);
  fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), appleTouch);
  fs.writeFileSync(path.join(brandDir, 'apple-touch-icon.png'), appleTouch);
  console.log('✓ Generated apple-touch-icon.png (180x180 on Ivory)');

  // PWA Icons: icon-192.png, icon-512.png
  const icon192 = await sharp(iconRaw)
    .resize(156, 156, { fit: 'contain' })
    .extend({
      top: 18, bottom: 18, left: 18, right: 18,
      background: { r: 251, g: 247, b: 238, alpha: 1 }
    })
    .png()
    .toBuffer();
  fs.writeFileSync('icon-192.png', icon192);
  fs.writeFileSync(path.join(publicDir, 'icon-192.png'), icon192);
  fs.writeFileSync(path.join(brandDir, 'icon-192.png'), icon192);

  const icon512 = await sharp(iconRaw)
    .resize(420, 420, { fit: 'contain' })
    .extend({
      top: 46, bottom: 46, left: 46, right: 46,
      background: { r: 251, g: 247, b: 238, alpha: 1 }
    })
    .png()
    .toBuffer();
  fs.writeFileSync('icon-512.png', icon512);
  fs.writeFileSync(path.join(publicDir, 'icon-512.png'), icon512);
  fs.writeFileSync(path.join(brandDir, 'icon-512.png'), icon512);

  // Maskable icon: 512x512 with 20% safe zone padding (320px content size on 512x512 canvas)
  const icon512Maskable = await sharp(iconRaw)
    .resize(328, 328, { fit: 'contain' })
    .extend({
      top: 92, bottom: 92, left: 92, right: 92,
      background: { r: 251, g: 247, b: 238, alpha: 1 } // #FBF7EE Ivory background
    })
    .png()
    .toBuffer();
  fs.writeFileSync('icon-512-maskable.png', icon512Maskable);
  fs.writeFileSync(path.join(publicDir, 'icon-512-maskable.png'), icon512Maskable);
  fs.writeFileSync(path.join(brandDir, 'icon-512-maskable.png'), icon512Maskable);
  console.log('✓ Generated icon-192, icon-512, and icon-512-maskable');

  // 6. Share Image: /public/brand/og-image.jpg, 1200x630
  // Background: Ivory #FBF7EE to Mist Sage #DDE6D6 gradient
  // Centered full logo + "Postnatal Care & Ayurvedic Wellness, Chengannur, Kerala"
  const svgOgBg = `
  <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ogGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FBF7EE" />
        <stop offset="60%" stop-color="#F4EFE2" />
        <stop offset="100%" stop-color="#DDE6D6" />
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#ogGrad)" />
    <!-- Subtle circular accent -->
    <circle cx="600" cy="270" r="240" fill="#EAE2CE" opacity="0.4" />
    <text x="600" y="535" font-family="'Fraunces', serif" font-size="25" font-weight="400" fill="#17302A" text-anchor="middle" letter-spacing="0.02em">
      Postnatal Care &amp; Ayurvedic Wellness, Chengannur, Kerala
    </text>
  </svg>`;

  const ogLogoResized = await sharp(trimmed.data)
    .resize(480)
    .toBuffer();

  const ogMeta = await sharp(ogLogoResized).metadata();
  const ogLogoTop = Math.round(250 - (ogMeta.height / 2));
  const ogLogoLeft = Math.round(600 - (ogMeta.width / 2));

  await sharp(Buffer.from(svgOgBg))
    .composite([
      { input: ogLogoResized, top: ogLogoTop, left: ogLogoLeft }
    ])
    .jpeg({ quality: 90 })
    .toFile(path.join(brandDir, 'og-image.jpg'));

  // Also update public/images/og-share.jpg
  fs.copyFileSync(path.join(brandDir, 'og-image.jpg'), 'public/images/og-share.jpg');
  console.log('✓ Generated og-image.jpg (1200x630)');

  // 7. Social Media Assets (Step 6)
  // Social profile: 1080x1080, logo mark centered on Ivory with 18% padding (safe for circle crop)
  const profileMarkSize = Math.round(1080 * (1 - 0.36)); // ~690px
  const profilePadding = Math.round((1080 - profileMarkSize) / 2);

  await sharp(iconRaw)
    .resize(profileMarkSize, profileMarkSize, { fit: 'contain' })
    .extend({
      top: profilePadding, bottom: profilePadding, left: profilePadding, right: profilePadding,
      background: { r: 251, g: 247, b: 238, alpha: 1 }
    })
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'social-profile.png'));
  console.log('✓ Generated social-profile.png (1080x1080, safe circle crop)');

  // Social Cover: 1640x624 (Facebook / YouTube cover)
  const svgCoverBg = `
  <svg width="1640" height="624" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="covGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FBF7EE" />
        <stop offset="50%" stop-color="#EAE2CE" />
        <stop offset="100%" stop-color="#DDE6D6" />
      </linearGradient>
    </defs>
    <rect width="1640" height="624" fill="url(#covGrad)" />
  </svg>`;

  const coverLogo = await sharp(trimmed.data)
    .resize(520)
    .toBuffer();
  const covMeta = await sharp(coverLogo).metadata();
  const covTop = Math.round((624 - covMeta.height) / 2);
  const covLeft = Math.round((1640 - covMeta.width) / 2);

  await sharp(Buffer.from(svgCoverBg))
    .composite([
      { input: coverLogo, top: covTop, left: covLeft }
    ])
    .jpeg({ quality: 92 })
    .toFile(path.join(brandDir, 'social-cover.jpg'));
  console.log('✓ Generated social-cover.jpg (1640x624)');

  // WhatsApp Profile: 640x640 from mark
  const waSize = Math.round(640 * 0.70); // 448px
  const waPad = Math.round((640 - waSize) / 2);
  await sharp(iconRaw)
    .resize(waSize, waSize, { fit: 'contain' })
    .extend({
      top: waPad, bottom: waPad, left: waPad, right: waPad,
      background: { r: 251, g: 247, b: 238, alpha: 1 }
    })
    .png({ quality: 95 })
    .toFile(path.join(brandDir, 'whatsapp-profile.png'));
  console.log('✓ Generated whatsapp-profile.png (640x640)');

  // 8. Generate README.md in /public/brand/
  const readmeContent = `# MaaZeen Brand Assets Guide

This directory contains the official production brand identity files for MaaZeen Ayurvedic Postnatal Care.

## Source & Integrity
- **Original Source File**: \`MAAZEEN_LOGO-01.png\` / \`logo-original.png\` (4962 × 3605 px, Master Vector Export, preserved untouched).
- **Primary Brand Colors**:
  - Olive / Gold Herb: \`#909537\` (RGB: 144, 149, 55)
  - Deep Forest: \`#17302A\`
  - Warm Ivory: \`#FBF7EE\`
  - Champagne: \`#CDB27A\`

---

## File Directory & Usage

| File | Dimensions | Format | Intended Usage & Upload Target |
| :--- | :--- | :--- | :--- |
| **\`logo-full.png\`** / **\`.webp\`** | 600 × 420 px | PNG / WebP | Website Navbar (Light backgrounds), marketing collateral, docs |
| **\`logo-full@2x.png\`** / **\`.webp\`** | 1200 × 838 px | PNG / WebP | High-DPI / Retina displays, print collateral |
| **\`logo-light.png\`** / **\`.webp\`** | 600 × 420 px | PNG / WebP | Website Footer, dark hero banners, dark sections (Champagne recolor) |
| **\`logo-light@2x.png\`** / **\`.webp\`** | 1200 × 838 px | PNG / WebP | Retina dark backgrounds |
| **\`logo-mark.png\`** / **\`.webp\`** | 512 × 512 px | PNG / WebP | Standalone emblem (Mother & baby wreath) for app loaders, stamps, badges |
| **\`logo-mark-light.png\`** / **\`.webp\`** | 512 × 512 px | PNG / WebP | Dark-theme emblem, watermark overlays |
| **\`favicon.ico\`** | 16, 32, 48 px | Multi-ICO | Browser tab icon (root \`/favicon.ico\`) |
| **\`favicon-16x16.png\`** | 16 × 16 px | PNG | Small browser tab favicon |
| **\`favicon-32x32.png\`** | 32 × 32 px | PNG | Standard desktop browser tab favicon |
| **\`apple-touch-icon.png\`** | 180 × 180 px | PNG | iOS Home Screen icon (Ivory background, 15% safe padding) |
| **\`icon-192.png\`** | 192 × 192 px | PNG | Android / PWA mobile launcher icon |
| **\`icon-512.png\`** | 512 × 512 px | PNG | PWA splash screen & Chrome Web Store icon |
| **\`icon-512-maskable.png\`** | 512 × 512 px | PNG | Android adaptive / maskable app icon (20% safe zone padding) |
| **\`og-image.jpg\`** | 1200 × 630 px | JPEG | Open Graph & Twitter Social Card preview image |
| **\`social-profile.png\`** | 1080 × 1080 px | PNG | Instagram, Facebook, YouTube, Google Business profile picture (circle crop safe) |
| **\`social-cover.jpg\`** | 1640 × 624 px | JPEG | Facebook Page Banner, YouTube Channel Header |
| **\`whatsapp-profile.png\`** | 640 × 640 px | PNG | WhatsApp Business profile photo |

---

## Brand Guidelines
1. **Clear Space**: Always maintain a clear margin of at least half the icon height on all sides.
2. **Aspect Ratio**: Never stretch, skew, or distort the logo proportions.
3. **No Drop Shadows**: Do not apply drop shadows, outlines, or bevels to the logo artwork.
`;

  fs.writeFileSync(path.join(brandDir, 'README.md'), readmeContent, 'utf8');
  console.log('✓ Created public/brand/README.md documentation');

  console.log('🎉 Brand asset generation complete!');
}

run().catch(console.error);
