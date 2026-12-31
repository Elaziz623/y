// scripts/canli-kontrol.js: canlı site kontrolü sağlam siteyi geçirir, bozuk siteyi yakalar (yerel sunucuda)
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { kontrol } = require('../scripts/canli-kontrol.js');

const surum = fs.readFileSync('js/core.js', 'utf8').match(/^const APP_VERSION='([^']+)'/m)[1];

const oku = yol => fs.readFileSync(yol);

// Depoyu sunar; degistir[yol] varsa o dosyanın yerine onu verir (null: 404)
async function sun(degistir, is) {
  const srv = http.createServer((req, res) => {
    const y = decodeURIComponent(req.url.split('?')[0]).slice(1) || 'index.html';
    const d = path.resolve(y);
    const govde = y in degistir ? degistir[y] : d.startsWith(process.cwd()) && fs.existsSync(d) ? fs.readFileSync(d) : null;
    const tur = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }[path.extname(y)] || 'application/octet-stream';
    res.writeHead(govde === null ? 404 : 200, { 'Content-Type': tur });
    res.end(govde === null ? '' : govde);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  try { return await is(`http://127.0.0.1:${srv.address().port}/`); } finally { srv.closeAllConnections(); srv.close(); }
}

test('sağlam site: sorun yok', async ({ browser }) => {
  expect(await sun({}, u => kontrol(browser, u, surum, oku))).toEqual({ surum, sorunlar: [] });
});

test('eski sürüm yayındaysa söyler', async ({ browser }) => {
  const s = await sun({}, u => kontrol(browser, u, '999.0.0', oku));
  expect(s.sorunlar).toEqual([`Yayındaki sürüm ${surum}, beklenen 999.0.0`]);
});

test('eksik dosyayı ve açılış hatasını yakalar', async ({ browser }) => {
  const s = await sun({ 'icon-192.png': null, 'js/main.js': 'null.addEventListener("x",()=>{})' }, u => kontrol(browser, u, surum, oku, 2000));
  expect(s.sorunlar.join('\n')).toMatch(/JavaScript hatası: .*null/);
  expect(s.sorunlar.join('\n')).toContain('icon-192.png (HTTP 404)');
});

test('seçilince inen kelime dosyası eksikse söyler', async ({ browser }) => {
  const s = await sun({ 'apps/kelime/diller/pt.js': null }, u => kontrol(browser, u, surum, oku));
  expect(s.sorunlar).toEqual(['Eksik dosya: apps/kelime/diller/pt.js (HTTP 404)']);
});

test('sürüm aynı ama dosya eskiyse söyler', async ({ browser }) => {
  const s = await sun({ 'css/app.css': 'body{}' }, u => kontrol(browser, u, surum, oku));
  expect(s.sorunlar).toEqual(["Dosya main'dekiyle aynı değil (yayın sürüyor olabilir): css/app.css"]);
});
