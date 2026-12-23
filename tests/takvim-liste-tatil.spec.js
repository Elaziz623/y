// Takvim listesi: tatil günün adıyla aynı satırda, boş liste ekleme düğmesiyle, başka yıldaki günler yılıyla.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00');
const doc = e => ({ v: 1, t: 1, cfg: JSON.stringify({ tat: 'BA' }), e: Object.fromEntries(Object.entries(e).map(([k, v]) => [k, JSON.stringify(v)])) });
const gun = (page, ad) => page.locator('#tkLst .tklg').filter({ hasText: ad });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(PERSEMBE); await page.setViewportSize({ width: 360, height: 760 }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('kayıtlı takvim', () => {
  test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/takvim': doc({ a: { n: 'Halı saha', d: '2026-12-25', s: '20:00' }, b: { n: 'Eski toplantı', d: '2025-11-02' } }) } } });
  test('tatil tek satırda; başka yıldaki gün yılıyla yazılır', async ({ page }) => {
    await page.goto('/#tkliste');
    const dolu = gun(page, 'Katolik Noeli'), bos = gun(page, 'Ortodoks Noeli');
    await expect(dolu).toContainText('25 Aralık Cuma');
    await expect(dolu).not.toHaveClass(/bos/);
    await expect(bos).toHaveClass(/bos/);
    await expect(bos.locator('h3')).toHaveText('7 Ocak 2027 Perşembe');
    for (const g of [dolu, bos]) {
      const [h, t] = await Promise.all([g.locator('h3').boundingBox(), g.locator('.tkhol').boundingBox()]);
      expect(t.x).toBeGreaterThan(h.x + h.width);
      expect(Math.abs((t.y + t.height) - (h.y + h.height))).toBeLessThan(8);
    }
    expect((await bos.boundingBox()).height).toBeLessThan(40);
    await expect(page.locator('#tkLstAdd')).toHaveCount(0);
    await page.fill('#tkQ', 'eski');
    await expect(page.locator('#tkLst .tklh')).toHaveText('2 Kasım 2025 Pazar');
  });
});

test.describe('boş takvim', () => {
  test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/takvim': doc({}) } } });
  test('tatiller olsa da etkinlik olmadığını söyler, düğme yeni etkinlik açar', async ({ page }) => {
    await page.goto('/#tkliste');
    await expect(page.locator('#tkLst')).toContainText('Önümüzdeki 4 ayda etkinlik yok.');
    await expect(gun(page, 'Katolik Noeli')).toBeVisible();
    await page.click('#tkLstAdd');
    await expect(page).toHaveURL(/#etkinlik$/);
    await expect(page.locator('#tkFormH')).toHaveText('Yeni etkinlik');
  });
});
