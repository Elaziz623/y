// Y Takvim › Liste: 4 aydan sonrası "Sonraki 4 ayı göster" ile; satır sınırı dolunca "Daha fazla göster".
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/takvim';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('ileri tarihler', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
    a: { n: 'Yakın', d: '2027-02-01' }, b: { n: 'Uzak', d: '2027-06-15' }
  }) } } } });
  test('sonraki 4 ay eklenir; arama sıfırlar', async ({ page }) => {
    await page.clock.install({ time: PERSEMBE });
    await page.goto('/#tkliste');
    const L = page.locator('#tkLst');
    await expect(L).toContainText('Yakın');
    await expect(L).not.toContainText('Uzak');
    await expect(page.locator('#tkLstH')).toHaveText('Önümüzdeki 4 ay');
    await expect(page.locator('#tkLstMore')).toHaveText('Sonraki 4 ayı göster');
    await page.click('#tkLstMore');
    await expect(L).toContainText('Uzak');
    await expect(page.locator('#tkLstH')).toHaveText('Önümüzdeki 8 ay');
    await page.fill('#tkQ', 'uza');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(1);
    await expect(page.locator('#tkLstMore')).toBeHidden();
    await page.fill('#tkQ', '');
    await expect(page.locator('#tkLstH')).toHaveText('Önümüzdeki 4 ay');
  });
});

test.describe('satır sınırı', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
    a: { n: 'Sabah', d: '2026-12-10', s: '08:00', r: 'g' }, b: { n: 'Akşam', d: '2026-12-10', s: '20:00', r: 'g' }
  }) } } } });
  test('150 satır dolunca daha fazla', async ({ page }) => {
    await page.clock.install({ time: PERSEMBE });
    await page.goto('/#tkliste');
    // Her gün tekrarlanan iki etkinlik: kısa listede sadece önümüzdeki 7 gün
    await expect(page.locator('#tkLst .tkev')).toHaveCount(14);
    await page.click('#tkLstR');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(150);
    await expect(page.locator('#tkLstMore')).toHaveText('Daha fazla göster');
    await page.click('#tkLstMore');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(300);
  });
});

test.describe('tekrarlanan etkinlikler kısaltılır', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
    h: { n: 'Halı saha', d: '2026-11-05', s: '20:00', r: 'h' }, // Perşembe
    d: { n: 'Ders', d: '2026-11-02', s: '09:00', r: 'h', w: [1, 3, 5] },
    a: { n: 'Kira', d: '2026-01-20', r: 'a' }, t: { n: 'Sınav', d: '2027-02-01', s: '10:00' },
    k: { n: 'Kamp', d: '2024-12-01', de: '2024-12-20', r: 'y', u: '2025-01-01' }
  }) } } } });
  const satir = (page, ad) => page.locator('#tkLst .tkev').filter({ hasText: ad });
  test('önümüzdeki 7 günün hepsi, sonrası en az sıradaki 2 gün; tek seferlik hep görünür; düğmeyle hepsi', async ({ page }) => {
    await page.clock.install({ time: PERSEMBE });
    await page.goto('/#tkliste');
    await expect(satir(page, 'Halı saha')).toHaveCount(2); // bugün ve gelecek Perşembe
    await expect(satir(page, 'Ders')).toHaveCount(3); // Cuma, Pazartesi, Çarşamba
    await expect(satir(page, 'Kira')).toHaveCount(2);
    await expect(satir(page, 'Sınav')).toHaveCount(1);
    const b = page.locator('#tkLstR');
    await expect(b).toHaveText('Tüm tekrarlar');
    await b.click();
    await expect(satir(page, 'Halı saha')).toHaveCount(18);
    await expect(b).toHaveText('Tekrarları kısalt');
    await b.click();
    await expect(satir(page, 'Halı saha')).toHaveCount(2);
    // "Sonraki 4 ay" eklenince de kısa kalır
    await page.click('#tkLstMore');
    await expect(satir(page, 'Halı saha')).toHaveCount(2);
  });
  test('aramada son 2 ve sıradaki 2 gün; tekrarı olmayan aramada düğme yok', async ({ page }) => {
    await page.clock.install({ time: PERSEMBE });
    await page.goto('/#tkliste');
    await page.fill('#tkQ', 'halı');
    await expect(satir(page, 'Halı saha')).toHaveCount(4);
    await expect(page.locator('#tkLst .tklh').first()).toContainText('26 Kasım');
    await page.click('#tkLstR');
    await expect(satir(page, 'Halı saha').nth(100)).toBeVisible();
    // 2 yıllık aralığın ilk gününde sürmekte olan, sonra tekrarı biten
    await page.fill('#tkQ', 'kamp');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(1);
    await page.fill('#tkQ', 'sınav');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(1);
    await expect(page.locator('#tkLstR')).toBeHidden();
  });
});
