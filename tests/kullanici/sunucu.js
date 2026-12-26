// Gerçek kullanıcı denemesinin sunucusu: uygulamayı GitHub Pages gibi verir (bütün dosyalar aynı saatte), service worker çalışır.
// Sadece Firebase sahtedir (tests/firebase-stub.js, "gercek" düzeni): sayfanın içinden yüklenir, isteklerin araya girip
// değiştirilmesi gerekmez; bu yüzden sanal ya da gerçek telefondaki Chrome da aynı adresi açabilir.
// Tek başına: node tests/kullanici/sunucu.js [port]
const fs = require('fs');
const http = require('http');
const path = require('path');

const KOK = path.join(__dirname, '..', '..');
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
const SAHTE = 'sahte-firebase.js';

function dosya(yol) {
  if (yol === '/' + SAHTE) return Buffer.from('window.__TEST__=Object.assign({gercek:true},window.__TEST__);\n' + fs.readFileSync(path.join(KOK, 'tests', 'firebase-stub.js'), 'utf8'));
  const f = path.join(KOK, yol);
  if (!f.startsWith(KOK + path.sep)) return null;
  let b;
  try { b = fs.readFileSync(f); } catch (e) { return null; }
  if (yol === '/index.html') {
    let ilk = true;
    const h = String(b).replace(/<script src="https:\/\/www\.gstatic\.com\/firebasejs\/[^"]+"><\/script>/g, () => { const s = ilk ? `<script src="${SAHTE}"></script>` : ''; ilk = false; return s; })
      .replace(/<link[^>]+fonts\.googleapis\.com[^>]*>\n?/g, '');
    if (ilk) throw new Error('index.html içinde Firebase betiği bulunamadı');
    return Buffer.from(h);
  }
  if (yol === '/sw.js') return Buffer.from(String(b).replace("const SHELL=['./',", `const SHELL=['./','./${SAHTE}',`));
  return b;
}

// secilebilir: yazılar 1.147.1 öncesi gibi seçilebilir (tests/telefon/deneme.js, Google araması denetimi)
// saklar: sahte Firebase'in verisi tarayıcıda değil burada durur (/__sakla; internet kesilse de ulaşılır, telefonun diski gibi)
async function baslat(port = 0, { secilebilir = false, saklar = false } = {}) {
  const saat = new Date(Math.floor(Date.now() / 1000) * 1000).toUTCString();
  const d = { kapali: false, depo: new Map() };
  const s = http.createServer((q, r) => {
    if (saklar && q.method === 'POST' && q.url.startsWith('/__sakla?')) {
      const k = q.url.split('?')[1], b = [];
      q.on('data', x => b.push(x)).on('end', () => { if (b.length) d.depo.set(k, Buffer.concat(b)); r.end(b.length ? '' : d.depo.get(k) || ''); });
      return;
    }
    if (d.kapali) { q.socket.destroy(); return; }
    const yol = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'), ham = saklar && yol === '/js/dil.js' ? Buffer.concat([Buffer.from("if(!localStorage.getItem('y-dil'))localStorage.setItem('y-dil','tr'); /* sanal telefon İngilizce, deneme Türkçe yazı arar */\n"), dosya(yol)]) : saklar && yol === '/' + SAHTE ? Buffer.concat([Buffer.from('window.__TEST__={sunucuda:true};\n'), dosya(yol)]) : dosya(yol);
    const b = secilebilir && ham && yol === '/css/app.css' ? Buffer.from(String(ham).replace('body{-webkit-user-select:none;user-select:none;', 'body{')) : ham;
    if (!b) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': TUR[path.extname(yol)] || 'application/octet-stream', 'last-modified': saat, 'cache-control': 'max-age=600' });
    r.end(b);
  });
  await new Promise(ok => s.listen(port, '127.0.0.1', ok));
  return Object.assign(d, { url: `http://127.0.0.1:${s.address().port}/`, kapat: () => { s.closeAllConnections(); s.close(); } });
}

module.exports = { baslat };
if (require.main === module) baslat(Number(process.argv[2]) || 4180).then(s => console.log(s.url));
