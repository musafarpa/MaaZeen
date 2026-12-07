const fs = require('fs');
const vm = require('vm');

function minifyCSS(css) {
  let out = '';
  let i = 0;
  let inQuote = null;
  while (i < css.length) {
    const ch = css[i];
    if (inQuote) {
      out += ch;
      if (ch === '\\' && i + 1 < css.length) {
        out += css[++i];
      } else if (ch === inQuote) {
        inQuote = null;
      }
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      out += ch;
      i++;
      continue;
    }
    // Strip CSS comments safely outside quotes
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end === -1) break;
      i = end + 2;
      continue;
    }
    // Collapse whitespace safely
    if (/\s/.test(ch)) {
      while (i + 1 < css.length && /\s/.test(css[i + 1])) i++;
      const prev = out[out.length - 1] || '';
      const next = css[i + 1] || '';
      if (!prev || !next || '{};,'.includes(prev) || '{};,'.includes(next)) {
        // Safe to omit space right after { } ; , or right before { } ; ,
      } else if (prev === ':') {
        // Safe to omit space right after property colon
      } else {
        out += ' ';
      }
      i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out.replace(/;}/g, '}').trim();
}

function minifyJS(js) {
  let out = '';
  let i = 0;
  const len = js.length;
  const isIdentOrNum = c => /[a-zA-Z0-9_$]/.test(c);

  while (i < len) {
    const ch = js[i];
    const next = js[i + 1];

    // String or template literal
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      out += ch;
      i++;
      while (i < len) {
        const c = js[i];
        out += c;
        if (c === '\\' && i + 1 < len) {
          out += js[++i];
        } else if (c === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // Line comment
    if (ch === '/' && next === '/') {
      const nl = js.indexOf('\n', i + 2);
      if (nl === -1) break;
      i = nl;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      const end = js.indexOf('*/', i + 2);
      if (end === -1) break;
      out += ' ';
      i = end + 2;
      continue;
    }

    // Preserve regex literals conservatively by checking preceding non-space token
    if (ch === '/') {
      let j = out.length - 1;
      while (j >= 0 && (out[j] === ' ' || out[j] === '\n')) j--;
      const prev = j >= 0 ? out[j] : '';
      const prevWord = out.slice(Math.max(0, j - 6), j + 1);
      if (!prev || '(=,[!:;?{}+-*&|^~<>%\n'.includes(prev) || /\b(return|case|throw|in|of|typeof|delete|void)$/.test(prevWord)) {
        out += ch;
        i++;
        let inClass = false;
        while (i < len) {
          const c = js[i];
          out += c;
          if (c === '\\' && i + 1 < len) {
            out += js[++i];
          } else if (c === '[') {
            inClass = true;
          } else if (c === ']' && inClass) {
            inClass = false;
          } else if (c === '/' && !inClass) {
            i++;
            break;
          }
          i++;
        }
        continue;
      }
    }

    // Collapse horizontal whitespace and multiple newlines (keep newlines so ASI never breaks)
    if (ch === '\r') {
      i++;
      continue;
    }
    if (ch === '\n') {
      while (i + 1 < len && (js[i + 1] === '\n' || js[i + 1] === '\r' || js[i + 1] === ' ' || js[i + 1] === '\t')) i++;
      if (out.length > 0 && out[out.length - 1] !== '\n' && out[out.length - 1] !== ';') {
        out += '\n';
      }
      i++;
      continue;
    }
    if (ch === ' ' || ch === '\t') {
      while (i + 1 < len && (js[i + 1] === ' ' || js[i + 1] === '\t')) i++;
      const prev = out[out.length - 1] || '';
      const nx = js[i + 1] || '';
      if (isIdentOrNum(prev) && (isIdentOrNum(nx) || '"\'`/+-!~'.includes(nx))) {
        out += ' ';
      } else if ((prev === '+' && nx === '+') || (prev === '-' && nx === '-') || (prev === '/' && nx === '/')) {
        out += ' ';
      } else if (nx === '/') {
        out += ' ';
      }
      i++;
      continue;
    }

    out += ch;
    i++;
  }
  return out.trim();
}

const css = fs.readFileSync('styles.css', 'utf8');
const minCss = minifyCSS(css);
fs.writeFileSync('styles.min.css', minCss, 'utf8');
console.log(`styles.css (${(css.length/1024).toFixed(1)} KB) -> styles.min.css (${(minCss.length/1024).toFixed(1)} KB)`);

const motionCss = fs.readFileSync('assets/motion.css', 'utf8');
const minMotionCss = minifyCSS(motionCss);
fs.writeFileSync('assets/motion.min.css', minMotionCss, 'utf8');
console.log(`assets/motion.css (${(motionCss.length/1024).toFixed(1)} KB) -> assets/motion.min.css (${(minMotionCss.length/1024).toFixed(1)} KB)`);

const fontsCss = fs.readFileSync('public/fonts/fonts.css', 'utf8');
const minFontsCss = minifyCSS(fontsCss);
fs.writeFileSync('public/fonts/fonts.min.css', minFontsCss, 'utf8');
console.log(`public/fonts/fonts.css (${(fontsCss.length/1024).toFixed(1)} KB) -> public/fonts/fonts.min.css (${(minFontsCss.length/1024).toFixed(1)} KB)`);

const js = fs.readFileSync('script.js', 'utf8');
const minJs = minifyJS(js);
new vm.Script(minJs); // Verify 100% valid syntax
fs.writeFileSync('script.min.js', minJs, 'utf8');
console.log(`script.js (${(js.length/1024).toFixed(1)} KB) -> script.min.js (${(minJs.length/1024).toFixed(1)} KB) [Syntax OK]`);
