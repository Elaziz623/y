// Küçük yazı düğmeleri (.lk) ve silme düğmesi (.x) bütün uygulamalarda aynı biçimde; dokunma alanı en az 36 px.
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara.js');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
// Sabit antrenman günü: dinlenme gününde Bugün ekranında bu düğmeler yok, sayı güne göre değişmesin
const GUN = new Date('2026-12-22T12:00:00+01:00');
test.use({ viewport: { width: 360, height: 760 }, state: { user: RECEP, docs: ornekVeri(GUN) } });
test.beforeEach(({ page }) => page.clock.setFixedTime(GUN));
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('küçük düğmeler: en az 36 px ve ortak biçim', async ({ page }) => {
  let n = 0;
  for (const h of ['bugun', 'menu', 'kilo', 'hafta', 'takvim', 'tkliste', 'butce']) {
    await page.goto('/#' + h);
    await expect(page.locator('.screen.on .view.on')).toBeVisible();
    const L = await page.evaluate(() => [...document.querySelectorAll('.screen.on .lk,.screen.on .x')].filter(e => e.offsetParent).map(e => {
      const r = e.getBoundingClientRect(); return { ad: e.getAttribute('aria-label') || e.textContent, w: r.width, h: r.height, x: e.classList.contains('x'), yuvarlak: getComputedStyle(e).borderRadius };
    }));
    n += L.length;
    for (const b of L) {
      expect(b.h, h + ' › ' + b.ad).toBeGreaterThanOrEqual(b.x ? 44 : 36);
      expect(b.w, h + ' › ' + b.ad).toBeGreaterThanOrEqual(b.x ? 44 : 36);
      if (!b.x) expect(b.yuvarlak, h + ' › ' + b.ad).toBe('999px');
    }
  }
  expect(n).toBeGreaterThan(20);
});

test('Yemeklerim: silmeden önce "Sil?" yazısı okunur, çarpı gizlenir', async ({ page }) => {
  await page.goto('/#menu');
  await page.click('[data-add="fav"]');
  const b = page.locator('[data-fav-del]').first();
  const stil = () => b.evaluate(e => [getComputedStyle(e).fontSize, getComputedStyle(e, '::before').display]);
  expect((await stil())[0]).toBe('0px');
  await b.click();
  await expect(b).toHaveText('Sil?');
  expect(await stil()).toEqual(['14px', 'none']);
});
