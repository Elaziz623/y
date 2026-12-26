// Koddaki çevrilecek metinleri (T('…') ve T`…`) toplar ve sözlüklerde (js/dil/) eksik olanı yazar: node scripts/dil-tara.js
// index.html'deki yazıları tests/dil.spec.js sayfadan toplar.
const fs = require('fs');
const path = require('path');
const espree = require('espree');

const kok = path.join(__dirname, '..');
const DILLER = ['en', 'de', 'bs'];
const betikler = () => [...fs.readFileSync(path.join(kok, 'index.html'), 'utf8').matchAll(/<script src="([^":]+\.js)"/g)].map(m => m[1]);

function kodAnahtar() {
  const l = new Map();
  for (const f of betikler()) {
    const ekle = k => { if (!l.has(k)) l.set(k, f); };
    (function gez(n) {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(gez); return; }
      if (n.type === 'TaggedTemplateExpression' && n.tag.name === 'T') ekle(n.quasi.quasis.map((q, i) => (i ? `{${i - 1}}` : '') + q.value.cooked).join(''));
      if (n.type === 'CallExpression' && n.callee.name === 'T' && n.arguments[0].type === 'Literal') ekle(n.arguments[0].value);
      Object.values(n).forEach(gez);
    })(espree.parse(fs.readFileSync(path.join(kok, f), 'utf8'), { ecmaVersion: 2020 }));
  }
  return l;
}
function sozluk(d) {
  let o = {};
  new Function('dilYukle', fs.readFileSync(path.join(kok, 'js/dil', d + '.js'), 'utf8'))(x => { o = x; });
  return o;
}
// Değişken yerleri ve etiketler çeviride de aynı olmalı (sıraları değişebilir); {0/event/events} çoğul seçimi sayılmaz
const yerler = s => [...s.replace(/\{\d\/[^}]*\}/g, '').matchAll(/\{\d\}|<[^>]*>/g)].map(m => m[0]).sort().join(' ');

module.exports = { DILLER, kodAnahtar, sozluk, yerler };

if (require.main === module) {
  const k = kodAnahtar();
  for (const d of DILLER) {
    const s = sozluk(d), eksik = [...k].filter(([x]) => !Object.prototype.hasOwnProperty.call(s, x));
    console.log(`${d}: ${k.size} metinden ${eksik.length} eksik`);
    for (const [x, f] of eksik) console.log(`  ${f}: ${JSON.stringify(x)}`);
  }
}
