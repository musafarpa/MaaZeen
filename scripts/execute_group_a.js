const fs = require('fs');

console.log('Executing Group A: Clean DOM and Remove Duplicates...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Single gallery section extraction
const galMatch = html.match(/<section class="gallery-section" id="gallery">[\s\S]*?<\/section>/);
if (!galMatch) {
  console.error('Could not find gallery markup in index.html');
  process.exit(1);
}
const singleGalleryMarkup = galMatch[0];

// 2. Remove all occurrences of gallery from the main stream
html = html.replace(/<section class="gallery-section" id="gallery">[\s\S]*?<\/section>\s*/g, '');
html = html.replace(/<div class="section-divider-curve divider-team-gallery" aria-hidden="true">[\s\S]*?<\/div>\s*/g, '');

// 3. Find team section
const teamPos = html.indexOf('id="team"');
const teamEndPos = html.indexOf('</section>', teamPos) + '</section>'.length;

// 4. Get Stories markup
const partAB = fs.readFileSync('scratch/apply_part_a_and_b.js', 'utf8');
const storiesStart = partAB.indexOf('<section class="stories-section" id="stories"');
const storiesEnd = partAB.indexOf('</section>', storiesStart) + '</section>'.length;
let cleanStories = partAB.substring(storiesStart, storiesEnd);
cleanStories = cleanStories.replace(/\[M1\]/g, 'M')
                           .replace(/\[M2\]/g, 'M')
                           .replace(/\[M3\]/g, 'M')
                           .replace(/\[M4\]/g, 'M');

// 5. Get FAQ and Contact markup
const faqContactSrc = fs.readFileSync('scratch/build_faq_and_contact.js', 'utf8');
const faqStart = faqContactSrc.indexOf('<section class="faq-section" id="faq"');
const contactStart = faqContactSrc.indexOf('<section class="contact-section" id="contact"');
const contactEnd = faqContactSrc.indexOf('</section>', contactStart) + '</section>'.length;
let faqAndContact = faqContactSrc.substring(faqStart, contactEnd);

// Remove any inner duplicate mobileStickyBar inside Contact
faqAndContact = faqAndContact.replace(/<div class="mobile-sticky-booking-bar" id="mobileStickyBar"[\s\S]*?<\/div>\s*<\/div>/g, '');

// Divider between Team and Gallery
const teamGalleryDivider = `
    <!-- Section Divider into Gallery -->
    <div class="section-divider-curve divider-team-gallery" aria-hidden="true">
      <svg viewBox="0 0 1440 80" fill="none" preserveAspectRatio="none">
        <path d="M0,80 L0,25 C360,65 720,15 1080,55 C1240,75 1360,30 1440,35 L1440,80 Z" fill="#DDE6D6" />
      </svg>
    </div>
`;

// Insert in order: Team -> Gallery -> Stories -> FAQ -> Contact -> Footer
const beforeTeamEnd = html.substring(0, teamEndPos);
const afterTeamEnd = html.substring(teamEndPos);

const combinedSections = teamGalleryDivider + '\n\n' + singleGalleryMarkup + '\n\n' + cleanStories + '\n\n' + faqAndContact + '\n\n';
html = beforeTeamEnd + combinedSections + afterTeamEnd;

// Ensure single cursor glow
html = html.replace(/<div class="cursor-glow"[^>]*><\/div>\s*/g, '');
html = html.replace('<main>', '<div class="cursor-glow" id="cursorGlow" aria-hidden="true"></div>\n  <main>');

// Ensure single scroll progress bar
html = html.replace(/<div class="scroll-progress-bar"[^>]*><\/div>\s*/g, '');

// Ensure single mobile sticky bar
const stickyBarMatches = html.match(/<aside class="mobile-sticky-booking-bar"[\s\S]*?<\/aside>/g);
if (stickyBarMatches && stickyBarMatches.length > 1) {
  let first = true;
  html = html.replace(/<aside class="mobile-sticky-booking-bar"[\s\S]*?<\/aside>/g, (m) => {
    if (first) {
      first = false;
      return m;
    }
    return '';
  });
}

// Remove duplicate galleryLightbox if present
let galLbCount = 0;
html = html.replace(/<div class="gallery-lightbox" id="galleryLightbox"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g, (m) => {
  galLbCount++;
  return galLbCount === 1 ? m : '';
});

// Remove duplicate videoLightbox if present
let vidLbCount = 0;
html = html.replace(/<div class="video-lightbox" id="videoLightbox"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g, (m) => {
  vidLbCount++;
  return vidLbCount === 1 ? m : '';
});

fs.writeFileSync('index.html', html, 'utf8');
console.log('✓ Group A applied cleanly to index.html!');
