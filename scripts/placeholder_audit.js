const fs = require('fs');

const patterns = [
  'EDIT',
  '[Name]',
  '[Years]',
  "[Mother's name]",
  '[Mother',
  '[X]',
  'Quote placeholder',
  '00000',
  'Since 2014'
];

const files = ['index.html', 'styles.css', 'script.js', 'server.js'];
const results = [];

files.forEach(f => {
  if (!fs.existsSync(f)) return;
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    patterns.forEach(pat => {
      if (l.includes(pat)) {
        let supply = 'Real clinical / business value';
        if (pat === '00000' || l.includes('94470 00000') || l.includes('9447000000')) supply = 'Real clinic phone number';
        else if (l.includes('94470 00001') || l.includes('9447000001')) supply = 'Real clinic WhatsApp number';
        else if (pat === 'Since 2014' || l.includes('Since 2014')) supply = 'Establishment year / founding date';
        else if (l.includes('real numbers')) supply = 'Actual statistics (mothers cared for, team count, etc.)';
        else if (l.includes('real quote') || l.includes('Quote placeholder')) supply = 'Real testimonial quote / excerpt';
        else if (l.includes('real details')) supply = 'Program details, duration, or doctor credentials';
        else if (l.includes('[Mother') || l.includes("Mother's name")) supply = "Mother's name / pseudonym & baby details";
        else if (l.includes('real contact') || l.includes('real hours')) supply = 'Operating hours or official contact info';
        else if (l.includes('legal professional')) supply = 'Legal counsel review for terms & disclaimers';
        
        results.push({
          file: f,
          line: i + 1,
          pattern: pat,
          currentText: l.trim(),
          whatToSupply: supply
        });
      }
    });
  });
});

// Deduplicate by file + line
const seen = new Set();
const unique = [];
results.forEach(r => {
  const k = r.file + ':' + r.line;
  if (!seen.has(k)) {
    seen.add(k);
    unique.push(r);
  }
});

console.log('Unique placeholder occurrences:', unique.length);

if (!fs.existsSync('scratch')) fs.mkdirSync('scratch');
fs.writeFileSync('scratch/placeholder_audit.json', JSON.stringify(unique, null, 2), 'utf8');

// Also write a markdown table artifact
let md = `# MaaZeen Placeholder & Content Audit\n\n`;
md += `This audit lists every placeholder, draft comment, and test datum found across the codebase that requires real business data prior to public launch.\n\n`;
md += `| File | Line | Current Text | What You Must Supply |\n`;
md += `| :--- | :--- | :--- | :--- |\n`;

unique.forEach(u => {
  const cleanText = u.currentText.replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  md += `| \`${u.file}\` | [Line ${u.line}](file:///C:/MPA/MY%20OWN/MaaZeen/${u.file}#L${u.line}) | \`${cleanText}\` | ${u.whatToSupply} |\n`;
});

fs.writeFileSync('scratch/placeholder_audit.md', md, 'utf8');
console.log('Saved scratch/placeholder_audit.json and scratch/placeholder_audit.md');
