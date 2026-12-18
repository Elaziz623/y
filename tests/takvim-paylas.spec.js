// Y Takvim: etkinliği metin olarak paylaş (navigator.share; yoksa panoya). Tekrarda açılan günün tarihi yazılır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/takvim';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
  e1: { n: 'Doktor', d: '2026-12-10', s: '14:00', b: '14:30', yer: 'Klinik', ll: [43.85, 18.41], not: 'Kartı unutma' },
  e2: { n: 'Koşu', d: '2026-12-07', r: 'h', w: [1, 4] }
}) } } } });

test('etkinlik paylaşılır: gün, saat, konum, harita, not; tekrarlananda açılan gün', async ({ page }) => {
  await page.addInitScript(() => { window.__shared = null; navigator.share = async d => { window.__shared = d; }; });
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  await page.locator('#tkList .tkev', { hasText: 'Doktor' }).click();
  await page.click('#tkShare');
  let d = await page.evaluate(() => window.__shared);
  expect(d.title).toBe('Doktor');
  expect(d.text).toBe('Doktor\n10 Aralık Perşembe · 14:00–14:30\nKonum: Klinik\nhttps://www.openstreetmap.org/?mlat=43.85&mlon=18.41#map=17/43.85/18.41\nKartı unutma');
  await page.goBack();
  await page.locator('#tkList .tkev', { hasText: 'Koşu' }).click();
  await page.click('#tkShare');
  d = await page.evaluate(() => window.__shared);
  expect(d.text.split('\n').slice(0, 2)).toEqual(['Koşu', '10 Aralık Perşembe · tüm gün']);
  expect(d.text.split('\n')[2]).toMatch(/^Her hafta/);
});

test('paylaşma yoksa panoya kopyalar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => { delete Navigator.prototype.share; });
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  await page.locator('#tkList .tkev', { hasText: 'Doktor' }).click();
  await page.click('#tkShare');
  await expect(page.locator('#tkIcsMsg')).toHaveText('Etkinlik kopyalandı.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Konum: Klinik');
});
