const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const imgRegex = /<img([\s\S]*?)>/gi;
let m;
const list = [];
while ((m = imgRegex.exec(html)) !== null) {
  const full = m[0];
  const attrs = m[1];
  const srcM = attrs.match(/src=["']([^"']+)["']/i);
  const altM = attrs.match(/alt=["']([^"']*)["']/i);
  list.push({
    src: srcM ? srcM[1] : null,
    alt: altM ? altM[1] : null,
    hasAlt: !!altM,
    full
  });
}

console.log('Total img tags found:', list.length);
list.forEach((it, i) => {
  console.log(`${i+1}: src="${it.src}" alt="${it.alt}"`);
});

fs.writeFileSync('scratch/images_audit.json', JSON.stringify(list, null, 2), 'utf8');
