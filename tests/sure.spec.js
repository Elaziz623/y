// Antrenman: tahmini süre (kalan set × (45 sn + dinlenme), 5 dk'ya yuvarlı). Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: Lower A, 20 set

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('başta toplam, set işaretlenince kalan, dinlenme süresine göre', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#bugun');
  const prog = page.locator('#prog');
  await expect(prog).toHaveText('0 / 20 set tamamlandı · yaklaşık 45 dk'); // 20 × 135 sn
  await page.locator('#exList button[data-ex="0"][data-s="0"]').click();
  await page.locator('#exList button[data-ex="0"][data-s="1"]').click();
  await expect(prog).toHaveText('2 / 20 set tamamlandı · kalan ~40 dk'); // 18 × 135 sn = 40,5
  await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { rest: 180 }); save(); });
  await expect(prog).toHaveText('2 / 20 set tamamlandı · kalan ~70 dk'); // 18 × 225 sn = 67,5
  await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { rest: 0 }); save(); }); // sayaç kapalı: 90 sn sayılır
  await expect(prog).toHaveText('2 / 20 set tamamlandı · kalan ~40 dk');
});
