// Y Bütçe: hızlı eklemede en çok kullanılan kategoriler önde, gerisi "Tümü" altında; ayarlarda kategoriler kapalı başlıkta.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/butce', AY = DOC + '/ay/2026-12';
const SIMDI = new Date('2026-12-22T10:00:00+01:00');
const kayit = l => Object.fromEntries(l.map((k, i) => ['r' + i, JSON.stringify({ a: 100, d: '2026-12-1' + (i % 10), k, c: i + 1 })]));

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('çok kayıt', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"pb":"BAM","lim":{"k":{"market":30000}}}' }, [AY]: { t: 1, h: kayit(['diger', 'diger', 'diger', 'okul', 'okul', 'okul', 'okul', 'okul', 'market', 'yok-kategori']) } } } });

  test('altı kategori ve "Tümü"; sıra ekleme yaparken değişmez', async ({ page }) => {
    await page.goto('/#butce');
    const d = page.locator('#btQK button');
    await expect(d).toHaveCount(7);
    await expect(d.nth(0)).toHaveText('Okul');
    await expect(d.nth(1)).toHaveText('Diğer');
    await expect(d.nth(2)).toHaveText('Market');
    for (let i = 0; i < 5; i++) { await page.fill('#btA', '1'); await page.click('[data-btq="market"]'); }
    await expect(d.nth(2)).toHaveText('Market');
    await page.click('[data-btqt]');
    await expect(page.locator('[data-btqt]')).toHaveCount(0);
    await expect(d.nth(6)).toBeFocused();
    await page.goto('/#ana'); await page.goto('/#butce');
    await expect(d.nth(0)).toHaveText('Market');
  });

  test('ayarlar: kategoriler kapalı gelir, hatalı sınırda açılır; renk ad yazılınca çıkar', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('#btGear');
    await expect(page.locator('#btSKS')).toHaveText('10 kategori · 1 sınır');
    await expect(page.locator('#btSK')).toBeHidden();
    await page.click('#btSKD summary');
    await expect(page.locator('#btSC')).toBeHidden();
    await page.fill('#btSN', 'Spor');
    await expect(page.locator('#btSC')).toBeVisible();
    await page.fill('#btSN', '');
    await page.fill('[data-btl="yemek"]', 'abc');
    await page.click('#btSKD summary');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btSE')).toContainText('Yeme içme için geçerli');
    await expect(page.locator('#btSK')).toBeVisible();
  });
});
