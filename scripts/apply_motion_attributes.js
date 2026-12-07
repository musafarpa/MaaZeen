const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// 1. Link motion.css in head
if (!html.includes('assets/motion.css')) {
  html = html.replace('</head>', '  <link rel="stylesheet" href="assets/motion.css">\n</head>');
}

// 2. Link motion.js before </body>
if (!html.includes('assets/motion.js')) {
  html = html.replace('</body>', '  <script src="assets/motion.js" defer></script>\n</body>');
}

// 3. Hero tagging
html = html.replace('<div class="hero-eyebrow-label">', '<div class="hero-eyebrow-label" data-anim="fade-up">');
html = html.replace(
  /<h1 class="hero-headline">[\s\S]*?<\/h1>/,
  `<h1 class="hero-headline" data-anim="line-reveal">
            <span class="h1-line"><span class="h1-text line-wrap-inner" style="--line-idx: 0;">Gentle care</span></span>
            <span class="h1-line"><span class="h1-text line-wrap-inner" style="--line-idx: 1;">for new</span></span>
            <span class="h1-line"><span class="h1-text italic-sage line-wrap-inner" style="--line-idx: 2;">beginnings</span></span>
          </h1>`
);
html = html.replace('<p class="hero-paragraph">', '<p class="hero-paragraph" data-anim="fade-up" data-delay="150">');
html = html.replace('<div class="hero-buttons-group">', '<div class="hero-buttons-group" data-anim="fade-up" data-delay="200">');
html = html.replace('<div class="hero-ticks-line">', '<div class="hero-ticks-line" data-anim="fade-up" data-delay="250">');
html = html.replace('<div class="hero-arch-container" id="heroArchContainer">', '<div class="hero-arch-container" id="heroArchContainer" data-anim="clip-arch" data-delay="100">');
html = html.replace('<div class="glass-card card-mothers" id="glassCard1">', '<div class="glass-card card-mothers" id="glassCard1" data-anim="zoom-in" data-delay="300">');
html = html.replace('<div class="glass-card card-natural" id="glassCard2">', '<div class="glass-card card-natural" id="glassCard2" data-anim="zoom-in" data-delay="300">');

// 4. Trust Strip
html = html.replace('<div class="trust-strip-pill">', '<div class="trust-strip-pill" data-anim="fade-up">');
html = html.replace('class="trust-center-lotus"', 'class="trust-center-lotus trust-lotus-spin"');

// 5. About
html = html.replace('<div class="about-main-photo-wrap" id="aboutMainPhoto">', '<div class="about-main-photo-wrap" id="aboutMainPhoto" data-anim="fade-right">');
html = html.replace('<div class="about-circle-photo-wrap" id="aboutCirclePhoto">', '<div class="about-circle-photo-wrap" id="aboutCirclePhoto" data-anim="zoom-in" data-delay="200">');
html = html.replace('<div class="about-col-right">', '<div class="about-col-right" data-anim="fade-left">');
html = html.replace('<div class="about-card-vision">', '<div class="about-card-vision" data-anim="fade-up">');
html = html.replace('<div class="about-card-mission">', '<div class="about-card-mission" data-anim="fade-up">');

// 6. Services
html = html.replace('<div class="services-header-row">', '<div class="services-header-row" data-anim="fade-left">');
html = html.replace(/<div data-reveal class="service-card-featured"/g, '<div class="service-card-featured" data-anim="fade-left"');
html = html.replace(/<div data-reveal class="service-card-small"/g, '<div class="service-card-small" data-anim="fade-up"');
html = html.replace(/<div data-reveal class="service-card-wide"/g, '<div class="service-card-wide" data-anim="clip-up"');
html = html.replace('<div class="services-grid">', '<div class="services-grid" data-anim="stagger">');

// 7. Journey
html = html.replace('<div class="journey-cards-grid">', '<div class="journey-cards-grid" data-anim="stagger">');
html = html.replace(/class="journey-card active"/g, 'class="journey-card active" data-anim="fade-up"');
html = html.replace(/class="journey-card"/g, 'class="journey-card" data-anim="fade-up"');

// 8. Packages
html = html.replace('<div class="packages-grid" id="packagesGrid">', '<div class="packages-grid" id="packagesGrid" data-anim="stagger">');
html = html.replace('<div data-reveal class="package-card" data-pkg-id="essential">', '<div class="package-card" data-anim="fade-up" data-pkg-id="essential">');
html = html.replace('<div data-reveal class="package-card" data-pkg-id="restore">', '<div class="package-card" data-anim="fade-up" data-pkg-id="restore">');
html = html.replace('<div data-reveal class="package-card package-featured" data-pkg-id="soothika">', '<div class="package-card package-featured" data-anim="zoom-in" data-pkg-id="soothika">');
html = html.replace('<div data-reveal class="package-card" data-pkg-id="complete">', '<div class="package-card" data-anim="fade-up" data-pkg-id="complete">');

// 9. Team
html = html.replace('<div class="team-arch-mask" id="featuredDocArchMask">', '<div class="team-arch-mask" id="featuredDocArchMask" data-anim="clip-arch">');
html = html.replace('<div class="team-arch-outline" aria-hidden="true"></div>', '<div class="team-arch-outline" data-anim="fade-left" aria-hidden="true"></div>');
html = html.replace('<div class="team-featured-right" id="featuredDocDetails">', '<div class="team-featured-right" id="featuredDocDetails" data-anim="fade-left">');
html = html.replace('<div class="team-cards-row" id="teamCardsRow">', '<div class="team-cards-row" id="teamCardsRow" data-anim="stagger">');
html = html.replace(/<div class="team-member-card"/g, '<div class="team-member-card" data-anim="fade-up"');

// 10. Gallery
html = html.replace('<div class="gallery-bento" id="galleryBento">', '<div class="gallery-bento" id="galleryBento" data-anim="stagger">');
html = html.replace(/<div data-reveal class="gallery-tile /g, '<div class="gallery-tile " data-anim="zoom-in" ');

// 11. Stories
html = html.replace('<div class="story-large-card" id="storyFeaturedCard">', '<div class="story-large-card" id="storyFeaturedCard" data-anim="fade-left">');
html = html.replace('<div class="story-stack-col" id="storyStackContainer">', '<div class="story-stack-col" id="storyStackContainer" data-anim="stagger">');
html = html.replace(/<div class="story-stack-card"/g, '<div class="story-stack-card" data-anim="fade-right"');

// 12. FAQ
html = html.replace('<div class="faq-col-left">', '<div class="faq-col-left" data-anim="fade-left">');
html = html.replace('<div class="faq-accordion" id="faqAccordion">', '<div class="faq-accordion" id="faqAccordion" data-anim="stagger">');
html = html.replace(/<div data-reveal class="faq-item /g, '<div class="faq-item " data-anim="fade-up" ');
html = html.replace(/<div data-reveal class="faq-item"/g, '<div class="faq-item" data-anim="fade-up"');

// 13. Contact
html = html.replace('<div data-reveal class="contact-info-card">', '<div class="contact-info-card" data-anim="fade-left">');
html = html.replace('<div data-reveal class="contact-form-card" id="bookingCard">', '<div class="contact-form-card" id="bookingCard" data-anim="fade-right">');
html = html.replace(/<div class="form-group">/g, '<div class="form-group" data-anim="fade-up">');

// 14. Footer
html = html.replace('<div class="footer-grid">', '<div class="footer-grid" data-anim="stagger">');
html = html.replace(/<div class="footer-col /g, '<div class="footer-col " data-anim="fade-up" ');

// Remove any lingering data-reveal attributes
html = html.replace(/\sdata-reveal\b/g, '');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Successfully tagged index.html with motion attributes and linked motion.css & motion.js!');
