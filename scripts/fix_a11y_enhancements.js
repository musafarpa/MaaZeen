const fs = require('fs');

console.log('=== Applying Accessibility Polish to index.html & styles.css ===');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove aria-hidden="true" from mobile sticky booking bars or make them accessible
html = html.replace(/<div class="mobile-sticky-booking-bar" id="mobileStickyBar" aria-hidden="true">/g,
                    '<div class="mobile-sticky-booking-bar" id="mobileStickyBar">');
html = html.replace(/<aside class="mobile-sticky-bottom-bar" id="mobileStickyBar" aria-hidden="true">/g,
                    '<aside class="mobile-sticky-bottom-bar" id="mobileStickyBar">');

// 2. Add role="img" to star rating rows
html = html.replace(/<div class="story-stars-row" aria-label="5 out of 5 stars">/g,
                    '<div class="story-stars-row" role="img" aria-label="5 out of 5 stars">');

// 3. Fix heading order: <h4 class="video-title"> -> <h3 class="video-title">
html = html.replace(/<h4 class="video-title">/g, '<h3 class="video-title">');
html = html.replace(/<\/h4>(\s*<p class="video-caption">)/g, '</h3>$1');

// 4. Fix label-content-name-mismatch on service cards by using matching labels or letting card content label it
html = html.replace(/aria-label="Post Natal Care Details"/g, 'aria-label="Post Natal Care"');
html = html.replace(/aria-label="Prenatal Care Details"/g, 'aria-label="Prenatal Care"');
html = html.replace(/aria-label="Baby Massage Details"/g, 'aria-label="Baby Massage"');
html = html.replace(/aria-label="Lactation Support Details"/g, 'aria-label="Lactation Support"');
html = html.replace(/aria-label="Wellness & Weight Details"/g, 'aria-label="Wellness & Weight Management"');
html = html.replace(/aria-label="Relaxation & Rejuvenation Details"/g, 'aria-label="Relaxation & Rejuvenation"');
html = html.replace(/aria-label="Joint & Bone Care Details"/g, 'aria-label="Joint & Bone Health"');
html = html.replace(/aria-label="Infertility Support Details"/g, 'aria-label="Infertility Support"');

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html a11y improvements applied.');

let css = fs.readFileSync('styles.css', 'utf8');

// 5. Enhance color contrast for .italic-sage and .pkg-days-label
css = css.replace(/--color-sage:\s*#7F9C7A;/g, '--color-sage: #567850;'); // Higher contrast Sage green
css = css.replace(/color:\s*rgba\(205,\s*178,\s*122,\s*0\.8\);/g, 'color: #D4BD88;'); // Higher contrast champagne text

fs.writeFileSync('styles.css', css, 'utf8');
console.log('styles.css contrast enhancements applied.');
