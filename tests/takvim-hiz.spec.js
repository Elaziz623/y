// Takvim hızı: tkOcc'nin hızlı yolu genel hesapla aynı sonucu vermeli; çok gecikmiş anımsatıcıda liste en yeni 20'yi gösterir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('tkOcc', () => {
  test.use({ state: { user: RECEP } });
  test('hızlı yol eski hesapla aynı (tekrarsız, çok günlü, çıkarılan gün, tekrarlı)', async ({ page }) => {
    await page.goto('/#takvim');
    const r = await page.evaluate(() => {
      const eski = (e, d) => { const L = tkLen(e); for (let k = 0; k <= L; k++) { const s = tkAdd(d, -k); if (tkIsStart(e, s)) return s; } return null; };
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const evs = [];
      for (let i = 0; i < 300; i++) {
        const d = tkS(tkN('2026-11-01') + Math.floor(rnd() * 60)), e = { n: 'e' + i, d };
        if (rnd() < 0.3) e.de = tkAdd(d, 1 + Math.floor(rnd() * 5));
        if (rnd() < 0.4) { e.r = ['g', 'h', 'a', 'y'][Math.floor(rnd() * 4)]; if (rnd() < 0.3) e.i = 2; if (rnd() < 0.3) e.u = tkAdd(d, 20); }
        if (rnd() < 0.15) e.x = [d];
        if (rnd() < 0.05) e.u = tkAdd(d, -3);
        evs.push(e);
      }
      let farkli = 0, n = 0;
      for (const e of evs) for (let k = 0; k < 90; k++) { const d = tkS(tkN('2026-10-20') + k); n++; if (tkOcc(e, d) !== eski(e, d)) farkli++; }
      return { farkli, n };
    });
    expect(r.n).toBe(27000);
    expect(r.farkli).toBe(0);
  });
});

test.describe('gecikmiş anımsatıcı sınırı', () => {
  const r = {};
  for (let i = 0; i < 25; i++) r['a' + i] = JSON.stringify({ n: 'Eski ' + i, d: tkLike(i) });
  function tkLike(i) { const d = new Date(2026, 10, 1 + i); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/animsatici': { v: 1, t: 1, r } } } });
  test('listede en yeni 20 gecikmiş, gerisi sayı', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') });
    await page.goto('/#tkliste');
    await expect(page.locator('#tkLst .tkanev')).toHaveCount(20);
    await expect(page.locator('#tkLst')).toContainText('+5 gecikmiş anımsatıcı daha');
    await expect(page.locator('#tkLst .tkanev').filter({ hasText: 'Eski 24' })).toHaveCount(1);
    await expect(page.locator('#tkLst .tkanev').filter({ hasText: 'Eski 0' })).toHaveCount(0);
  });
});
