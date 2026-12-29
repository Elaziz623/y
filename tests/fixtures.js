const base = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const stub = fs.readFileSync(path.join(__dirname, 'firebase-stub.js'), 'utf8');

// state.hedef: kullanıcının kalori, protein ve kilo hedefi var (yoksa yeni kullanıcı gibi hedefsiz başlar).
const HEDEF = { goalLo: 72, goalHi: 74, kcalLo: 2200, kcalHi: 2400, protLo: 150, protHi: 170, lossLo: 0.5, lossHi: 0.7 };
function hedefli(state) {
  if (!state.hedef) return state;
  const yol = 'users/' + state.user.uid + '/apps/cutplan', d = (state.docs || {})[yol] || { v: 2, t: 1 };
  if (d.v !== 2) { const x = JSON.parse(d.data); x.cfg = Object.assign({}, HEDEF, x.cfg); d.data = JSON.stringify(x); }
  else d.cfg = JSON.stringify(Object.assign({}, HEDEF, JSON.parse(d.cfg || '{}')));
  return Object.assign({}, state, { docs: Object.assign({}, state.docs, { [yol]: d }) });
}
// Her test: Firebase istekleri sahte sürüme yönlendirilir, sayfa hataları toplanır.
exports.test = base.test.extend({
  state: [{}, { option: true }],
  // Bilerek JavaScript hatası çıkaran testler: test.use({ hataOlur: true })
  hataOlur: [false, { option: true }],
  page: async ({ page, state, hataOlur }, use) => {
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|Failed to preconnect/.test(m.text())) errors.push(m.text()); });
    await page.addInitScript(s => { window.__TEST__ = s; }, hedefli(state));
    await page.route('**/firebasejs/**', r => r.fulfill({
      contentType: 'text/javascript',
      body: r.request().url().includes('app-compat') ? stub : ''
    }));
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => r.fulfill({ contentType: 'text/css', body: '' }));
    page.errors = errors;
    await use(page);
    if (!hataOlur) base.expect(errors, 'JavaScript hatası olmamalı').toEqual([]);
  }
});
exports.expect = base.expect;
// Çıkış ve hesap silme sayfayı yeniler (signOutClean → location.reload). #auth yenilemeden önce de görünebildiği için
// sonraki page.evaluate yenilemenin ortasına denk gelip "Execution context was destroyed" hatası verebiliyordu.
// Tıklamadan önce yüklenmeyi beklemeye başla, tıkla, yeni sayfanın yüklenmesini bekle.
exports.clickReload = async (page, sel) => {
  const loaded = page.waitForEvent('load');
  await page.click(sel);
  await loaded;
};
