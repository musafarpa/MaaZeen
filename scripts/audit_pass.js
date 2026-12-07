const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function runAudit() {
  const rootDir = path.join(__dirname, '..');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const stylesCss = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');
  const scriptJs = fs.readFileSync(path.join(rootDir, 'script.js'), 'utf8');
  const motionJs = fs.readFileSync(path.join(rootDir, 'assets', 'motion.js'), 'utf8');
  const motionCss = fs.readFileSync(path.join(rootDir, 'assets', 'motion.css'), 'utf8');

  const report = {};

  // ==========================================
  // A. DUPLICATE DOM
  // ==========================================
  const htmlLines = indexHtml.split('\n');

  // 1. IDs count and line occurrences
  const idRegex = /\sid=["']([^"']+)["']/g;
  const idOccurrences = {};
  htmlLines.forEach((line, idx) => {
    let match;
    const re = /\sid=["']([^"']+)["']/g;
    while ((match = re.exec(line)) !== null) {
      const id = match[1];
      if (!idOccurrences[id]) idOccurrences[id] = [];
      idOccurrences[id].push(idx + 1);
    }
  });

  const duplicateIds = {};
  for (const [id, lines] of Object.entries(idOccurrences)) {
    if (lines.length > 1) {
      duplicateIds[id] = { count: lines.length, lines };
    }
  }

  // 2. Sections count and line occurrences
  const sectionRegex = /<section[^>]*id=["']([^"']+)["'][^>]*>/g;
  const sectionOccurrences = {};
  htmlLines.forEach((line, idx) => {
    let match;
    const re = /<section[^>]*id=["']([^"']+)["'][^>]*>/g;
    while ((match = re.exec(line)) !== null) {
      const id = match[1];
      if (!sectionOccurrences[id]) sectionOccurrences[id] = [];
      sectionOccurrences[id].push(idx + 1);
    }
  });

  // 3. Repeated blocks
  const blocks = {
    navbar: { pattern: /<nav\b|<header\b|class=["'][^"']*navbar-wrapper/g, occurrences: [] },
    sticky_bar: { pattern: /class=["'][^"']*mobile-sticky-booking-bar/g, occurrences: [] },
    footer: { pattern: /<footer\b/g, occurrences: [] },
    drawer: { pattern: /class=["'][^"']*mobile-nav-drawer/g, occurrences: [] },
    legal_modal: { pattern: /class=["'][^"']*legal-modal\b/g, occurrences: [] },
    video_modal: { pattern: /class=["'][^"']*video-lightbox\b/g, occurrences: [] },
    gallery_modal: { pattern: /class=["'][^"']*gallery-lightbox\b/g, occurrences: [] },
    back_to_top: { pattern: /id=["']backToTop["']|class=["'][^"']*back-to-top/g, occurrences: [] },
    scroll_progress_bar: { pattern: /class=["'][^"']*scroll-progress-bar/g, occurrences: [] },
    cursor_glow: { pattern: /class=["'][^"']*cursor-glow/g, occurrences: [] },
    section_dividers: { pattern: /class=["'][^"']*(?:wavy-divider|curved-divider|section-wave|divider-curve)/g, occurrences: [] },
    lotus_icons: { pattern: /class=["'][^"']*(?:trust-center-lotus|nav-logo-icon|footer-brand-logo|success-lotus)/g, occurrences: [] }
  };

  htmlLines.forEach((line, idx) => {
    for (const [key, b] of Object.entries(blocks)) {
      if (b.pattern.test(line)) {
        b.occurrences.push(idx + 1);
      }
    }
  });

  report.duplicateIds = duplicateIds;
  report.sections = sectionOccurrences;
  report.blocks = Object.fromEntries(Object.entries(blocks).map(([k, v]) => [k, { count: v.occurrences.length, lines: v.occurrences }]));

  // ==========================================
  // B. LOGO AUDIT
  // ==========================================
  const logoMasterPath = path.join(rootDir, 'public', 'images', 'MAAZEEN_LOGO-01.png');
  let logoMasterMeta = {};
  if (fs.existsSync(logoMasterPath)) {
    const meta = await sharp(logoMasterPath).metadata();
    const stats = fs.statSync(logoMasterPath);
    logoMasterMeta = {
      path: 'public/images/MAAZEEN_LOGO-01.png',
      width: meta.width,
      height: meta.height,
      format: meta.format,
      channels: meta.channels,
      hasAlpha: meta.hasAlpha,
      sizeBytes: stats.size
    };
  }

  // Find all logo references in HTML
  const logoRefs = [];
  htmlLines.forEach((line, idx) => {
    if (line.match(/logo|brand|MAAZEEN_LOGO/i) && (line.includes('<img') || line.includes('<source') || line.includes('<link') || line.includes('<svg') || line.includes('og:image') || line.includes('twitter:image') || line.includes('json'))) {
      logoRefs.push({ lineNum: idx + 1, content: line.trim() });
    }
  });

  report.logoMaster = logoMasterMeta;
  report.logoRefs = logoRefs;

  // ==========================================
  // C. NAVBAR AUDIT
  // ==========================================
  const navStartIdx = htmlLines.findIndex(l => l.includes('<nav id="navbar"') || l.includes('class="navbar-wrapper'));
  const navEndIdx = htmlLines.findIndex((l, i) => i > navStartIdx && l.includes('</nav>'));
  report.navMarkup = htmlLines.slice(navStartIdx, navEndIdx + 1).join('\n');

  // ==========================================
  // D. CSS AUDIT
  // ==========================================
  const cssLines = stylesCss.split('\n');
  const importantCount = (stylesCss.match(/!important/g) || []).length;

  // Selector duplicates in styles.css
  const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
  const selectorMap = {};
  let m;
  while ((m = ruleRegex.exec(stylesCss)) !== null) {
    const selector = m[1].trim();
    // Ignore keyframe percentages or media query heads
    if (selector.startsWith('@') || selector.includes('%')) continue;
    const cleanSel = selector.replace(/\s+/g, ' ');
    if (!selectorMap[cleanSel]) selectorMap[cleanSel] = [];
    selectorMap[cleanSel].push(m[2].trim());
  }

  const dupSelectors = Object.entries(selectorMap)
    .filter(([sel, defs]) => defs.length > 1)
    .map(([sel, defs]) => ({ selector: sel, count: defs.length }))
    .sort((a, b) => b.count - a.count);

  report.cssStats = {
    totalLines: cssLines.length,
    importantCount,
    totalUniqueSelectors: Object.keys(selectorMap).length,
    duplicateSelectorCount: dupSelectors.length,
    top10Duplicates: dupSelectors.slice(0, 10)
  };

  // ==========================================
  // E. JS AUDIT
  // ==========================================
  const jsScrollListeners = [];
  const jsResizeListeners = [];
  const jsMouseListeners = [];
  const jsRevealSystems = [];

  function scanJs(fileName, code) {
    const lines = code.split('\n');
    lines.forEach((l, idx) => {
      if (l.includes("addEventListener('scroll'") || l.includes('addEventListener("scroll"')) {
        jsScrollListeners.push({ file: fileName, line: idx + 1, code: l.trim() });
      }
      if (l.includes("addEventListener('resize'") || l.includes('addEventListener("resize"')) {
        jsResizeListeners.push({ file: fileName, line: idx + 1, code: l.trim() });
      }
      if (l.includes("addEventListener('mousemove'") || l.includes('addEventListener("mousemove"')) {
        jsMouseListeners.push({ file: fileName, line: idx + 1, code: l.trim() });
      }
      if (l.includes('IntersectionObserver') || l.includes('ScrollTrigger') || l.includes('data-anim') || l.includes('data-reveal')) {
        jsRevealSystems.push({ file: fileName, line: idx + 1, code: l.trim() });
      }
    });
  }

  scanJs('script.js', scriptJs);
  scanJs('assets/motion.js', motionJs);

  report.jsAudit = {
    scrollCount: jsScrollListeners.length,
    scrollListeners: jsScrollListeners,
    resizeCount: jsResizeListeners.length,
    resizeListeners: jsResizeListeners,
    mouseCount: jsMouseListeners.length,
    mouseListeners: jsMouseListeners,
    revealSystems: jsRevealSystems
  };

  // ==========================================
  // F. LIGHTHOUSE PERFORMANCE & ACCESSIBILITY
  // ==========================================
  const lhReportPath = path.join(rootDir, 'scratch', 'lighthouse-report.json');
  if (fs.existsSync(lhReportPath)) {
    const lh = JSON.parse(fs.readFileSync(lhReportPath, 'utf8'));
    const audits = lh.audits;

    // Performance opportunities
    const opps = Object.values(audits)
      .filter(a => a.details && a.details.type === 'opportunity' && (a.details.overallSavingsMs > 0 || a.details.overallSavingsBytes > 0))
      .map(a => ({
        id: a.id,
        title: a.title,
        savingsMs: a.details.overallSavingsMs || 0,
        savingsBytes: a.details.overallSavingsBytes || 0,
        displayValue: a.displayValue
      }))
      .sort((a, b) => b.savingsMs - a.savingsMs);

    // Diagnostics
    const diag = Object.values(audits)
      .filter(a => a.score !== null && a.score < 1 && a.details && a.details.type === 'table')
      .map(a => ({
        id: a.id,
        title: a.title,
        score: a.score,
        displayValue: a.displayValue
      }));

    // Accessibility failures
    const a11yCategory = lh.categories.accessibility;
    const a11yAudits = a11yCategory.auditRefs
      .map(ref => audits[ref.id])
      .filter(a => a && a.score !== null && a.score < 1)
      .map(a => ({
        id: a.id,
        title: a.title,
        score: a.score,
        explanation: a.explanation || a.description,
        itemsCount: a.details && a.details.items ? a.details.items.length : 0,
        items: a.details && a.details.items ? a.details.items.slice(0, 5) : []
      }));

    report.lighthouse = {
      performanceScore: Math.round(lh.categories.performance.score * 100),
      accessibilityScore: Math.round(a11yCategory.score * 100),
      opportunities: opps.slice(0, 5),
      accessibilityFailures: a11yAudits
    };
  }

  fs.writeFileSync(path.join(rootDir, 'scratch', 'audit_report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log('Audit completed successfully. Saved to scratch/audit_report.json');
}

runAudit().catch(err => {
  console.error(err);
  process.exit(1);
});
