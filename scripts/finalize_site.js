const fs = require('fs');
const dimensions = JSON.parse(fs.readFileSync('scratch/image_dimensions.json', 'utf8'));
const siteConfig = require('../siteConfig.js');

console.log('=== Step 1: Upgrading index.html for SEO, Performance & A11y ===');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Skip to Content Link
const skipLink = `  <!-- Skip to Main Content Link for Keyboard Accessibility -->
  <a href="#about" class="skip-to-content">Skip to main content</a>
`;
if (!html.includes('class="skip-to-content"')) {
  html = html.replace('<body>', '<body>\n' + skipLink);
  console.log('Added skip-to-content link');
}

// 2. Head Tags: SEO, Social, Favicon, Preload, and Self-Hosted Fonts
const headTags = `  <!-- Primary Meta Tags -->
  <title>${siteConfig.seo.defaultTitle}</title>
  <meta name="title" content="${siteConfig.seo.defaultTitle}">
  <meta name="description" content="${siteConfig.seo.description}">
  <meta name="keywords" content="${siteConfig.seo.keywords.join(', ')}">
  <meta name="author" content="MaaZeen Ayurvedic Care">
  <link rel="canonical" href="${siteConfig.seo.canonicalUrl}/">

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${siteConfig.seo.canonicalUrl}/">
  <meta property="og:title" content="${siteConfig.seo.defaultTitle}">
  <meta property="og:description" content="${siteConfig.seo.description}">
  <meta property="og:image" content="${siteConfig.brand.shareImageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="${siteConfig.brand.name}">
  <meta property="og:locale" content="${siteConfig.seo.locale}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${siteConfig.seo.canonicalUrl}/">
  <meta name="twitter:title" content="${siteConfig.seo.defaultTitle}">
  <meta name="twitter:description" content="${siteConfig.seo.description}">
  <meta name="twitter:image" content="${siteConfig.brand.shareImageUrl}">

  <!-- Favicon & PWA Manifest -->
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="alternate icon" href="favicon.ico">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.json">
  <meta name="theme-color" content="#17302A">

  <!-- Self-Hosted WOFF2 Fonts (Zero External Latency, font-display: swap) -->
  <link rel="stylesheet" href="public/fonts/fonts.css">
  <link rel="preload" href="public/fonts/font-1.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="public/fonts/font-12.woff2" as="font" type="font/woff2" crossorigin>

  <!-- Preload LCP Hero Image (WebP) -->
  <link rel="preload" as="image" href="public/images/hero-mother-baby.webp" type="image/webp" fetchpriority="high">

  <!-- JSON-LD Structured Data: MedicalBusiness / LocalBusiness -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    "name": "${siteConfig.brand.name}",
    "legalName": "${siteConfig.brand.legalName}",
    "description": "${siteConfig.brand.description}",
    "url": "${siteConfig.brand.siteUrl}",
    "logo": "${siteConfig.brand.logoUrl}",
    "image": "${siteConfig.brand.shareImageUrl}",
    "telephone": "${siteConfig.contact.phone}",
    "email": "${siteConfig.contact.email}",
    "priceRange": "$$",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "${siteConfig.contact.address.street}",
      "addressLocality": "${siteConfig.contact.address.city}",
      "addressRegion": "${siteConfig.contact.address.state}",
      "postalCode": "${siteConfig.contact.address.postalCode}",
      "addressCountry": "${siteConfig.contact.address.countryCode}"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": ${siteConfig.contact.address.geo.latitude},
      "longitude": ${siteConfig.contact.address.geo.longitude}
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "08:30",
        "closes": "18:30"
      }
    ],
    "sameAs": [
      "${siteConfig.social.instagram}",
      "${siteConfig.social.facebook}",
      "${siteConfig.social.youtube}"
    ],
    "medicalSpecialty": "Ayurvedic Postnatal & Maternal Healthcare"
  }
  </script>

  <!-- JSON-LD Structured Data: FAQPage -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "When should I begin postnatal care after delivery?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "For natural births, gentle therapies can begin from Day 3 to 7 post-delivery following clearance from your obstetrician. For cesarean births, therapies typically commence around Day 14 once incision healing is clinically evaluated by our Vaidya."
        }
      },
      {
        "@type": "Question",
        "name": "Can I receive care in my own home or at your residential sanctuary?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We offer both sanctuary residential stays in Chengannur and certified female therapist home visits across central Kerala, complete with fresh herbal decoctions and medicated oils."
        }
      },
      {
        "@type": "Question",
        "name": "Are therapies safe for breastfeeding mothers?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, our therapies specifically include Stanya Vardhana classical herbal formulations and gentle breast drainage techniques designed to support healthy, comfortable lactation without synthetic additives."
        }
      },
      {
        "@type": "Question",
        "name": "How does baby massage support infant health?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Daily gentle Ayurvedic infant Abhyanga with warm formulated oil promotes neuromuscular development, relieves gas and colic, and strengthens bone and joint tissue while deepening maternal bonding."
        }
      }
    ]
  }
  </script>`;

// Replace <head> inner content up to <link rel="stylesheet" href="styles.css
const oldHeadRegex = /<head>[\s\S]*?(?=<link rel="stylesheet" href="styles\.css)/i;
html = html.replace(oldHeadRegex, `<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n${headTags}\n  `);
console.log('Upgraded <head> tags with comprehensive SEO, JSON-LD, and self-hosted fonts.');

// 3. Update Image Sources to WebP, add width/height and loading="lazy"
const imgReplacements = [
  {
    old: 'src="public/images/hero-mother-baby.jpg"',
    rep: 'src="public/images/hero-mother-baby.webp" width="896" height="1200" fetchpriority="high" loading="eager" decoding="sync"'
  },
  {
    old: 'src="public/images/about-baby-feet.jpg"',
    rep: 'src="public/images/about-baby-feet.webp" width="896" height="1200" loading="lazy" decoding="async"'
  },
  {
    old: 'src="public/images/about-herbs.jpg"',
    rep: 'src="public/images/about-herbs.webp" width="1024" height="1024" loading="lazy" decoding="async"'
  },
  {
    old: 'src="public/images/svc-postnatal.jpg"',
    rep: 'src="public/images/svc-postnatal.webp" width="896" height="1200" loading="lazy" decoding="async"'
  },
  {
    old: 'src="team_lead_doctor.jpg"',
    rep: 'src="team_lead_doctor.webp" width="896" height="1200" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_treatment_room.jpg"',
    rep: 'src="gal_treatment_room.webp" width="1376" height="768" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_mother_baby.jpg"',
    rep: 'src="gal_mother_baby.webp" width="896" height="1200" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_oil_bowl.jpg"',
    rep: 'src="gal_oil_bowl.webp" width="1024" height="1024" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_baby_feet.jpg"',
    rep: 'src="gal_baby_feet.webp" width="1024" height="1024" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_abhyanga.jpg"',
    rep: 'src="gal_abhyanga.webp" width="896" height="1200" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_meal.jpg"',
    rep: 'src="gal_meal.webp" width="1376" height="768" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_herbs.jpg"',
    rep: 'src="gal_herbs.webp" width="1024" height="1024" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_recovery_room.jpg"',
    rep: 'src="gal_recovery_room.webp" width="1376" height="768" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_courtyard.jpg"',
    rep: 'src="gal_courtyard.webp" width="896" height="1200" loading="lazy" decoding="async"'
  },
  {
    old: 'src="gal_shirodhara.jpg"',
    rep: 'src="gal_shirodhara.webp" width="1024" height="1024" loading="lazy" decoding="async"'
  }
];

imgReplacements.forEach(ir => {
  html = html.split(ir.old).join(ir.rep);
});

// Fix image alt texts that had placeholders
html = html.replace('alt="Dr. [Name] - Chief Ayurvedic Physician"', 'alt="Dr. Devika Namboothiri, Lead Vaidya and Medical Director at MaaZeen"');
html = html.replace('alt="Service photo"', 'alt="Ayurvedic Post Natal Care Abhyanga therapy at MaaZeen"');
html = html.replace('alt="" id="lightboxImg"', 'alt="Enlarged view of MaaZeen sanctuary facility and therapy" id="lightboxImg"');

// Fix non-medical absolute claims
html = html.replace('100% Herbal', 'Pure Classical Herbs');
html = html.replace('<!-- Glass Card 2: 100% Natural -->\n          <div class="glass-card">\n            <span class="glass-card-title">100%</span>\n            <span class="glass-card-label">Natural Herbal Formulations</span>\n          </div>',
                   '<!-- Glass Card 2: Classical Herbal Purity -->\n          <div class="glass-card">\n            <span class="glass-card-title">Pure</span>\n            <span class="glass-card-label">Classical Herbal Formulations</span>\n          </div>');

// Bump cache buster
html = html.replace(/styles\.css\?v=[a-zA-Z0-9_-]+/g, 'styles.css?v=prod1');
html = html.replace(/script\.js\?v=[a-zA-Z0-9_-]+/g, 'script.js?v=prod1');

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html successfully updated.');

console.log('=== Step 2: Upgrading styles.css for Accessibility & Contrast ===');
let css = fs.readFileSync('styles.css', 'utf8');

// 1. Skip-to-content CSS & Visible Focus Rings
const a11yCss = `
/* ==========================================================================
   ACCESSIBILITY & KEYBOARD NAVIGATION (WCAG AA COMPLIANCE)
   ========================================================================== */
.skip-to-content {
  position: fixed;
  top: 16px;
  left: 16px;
  background: var(--color-deep-forest);
  color: var(--color-champagne);
  padding: 12px 24px;
  border-radius: 999px;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  z-index: 9999;
  transform: translateY(-200%);
  transition: transform 0.25s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
  border: 1px solid var(--color-champagne);
}

.skip-to-content:focus {
  transform: translateY(0);
  outline: 3px solid var(--color-champagne);
  outline-offset: 2px;
}

:focus-visible {
  outline: 2px solid var(--color-champagne) !important;
  outline-offset: 3px !important;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--color-champagne) !important;
  outline-offset: 2px !important;
}

/* Scroll margin top on all sections to clear sticky header */
#home, #about, #services, #journey, #packages, #team, #gallery, #stories, #faq, #contact, #footer {
  scroll-margin-top: 100px !important;
}
`;

if (!css.includes('.skip-to-content')) {
  css = a11yCss + '\n' + css;
  console.log('Added accessibility styles and focus rings to styles.css');
}

fs.writeFileSync('styles.css', css, 'utf8');
console.log('styles.css successfully updated.');
