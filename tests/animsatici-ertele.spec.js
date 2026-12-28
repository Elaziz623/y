// Y Anımsatıcı: ertele (1 saat sonra / yarın), geri al; tekrarlanan ve tarihsizde yok. Takvimden açılan formda Vazgeç takvime döner.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const T = new Date('2026-12-10T10:02:00+01:00'); // Perşembe 10:02
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const items = page => page.evaluate(d => Object.fromEntries(Object.entries((window.__fb.docs[d] || {}).r || {}).map(([k, v]) => [k, JSON.parse(v)])), DOC);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J({
  a1: { n: 'Fatura öde', d: '2026-12-10', s: '09:30', c: 1 },
  a2: { n: 'Vitamin iç', d: '2026-12-10', r: 'g', c: 2 },
  a3: { n: 'Tarihsiz', c: 3 },
  a4: { n: 'Toplantı', d: '2026-12-10', s: '15:00', c: 4 }
}) } } } });

const open = async (page, n) => { await page.locator('#anL .anr').filter({ hasText: n }).locator('[data-ane]').click(); await expect(page).toHaveURL(/#anform$/); };

test('1 saat sonra ve yarın erteler, geri alınabilir; tekrarlanan/tarihsizde ertele yok', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="tum"]').click();
  await open(page, 'Vitamin iç');
  await expect(page.locator('#anSnz')).toBeHidden();
  await page.goBack();
  await open(page, 'Tarihsiz');
  await expect(page.locator('#anSnz')).toBeHidden();
  await page.goBack();
  // Gecikmiş (09:30): şimdiden 1 saat sonra, 5 dk'ya yuvarlanır → 11:05
  await open(page, 'Fatura öde');
  await page.click('#anSnz [data-snz="h"]');
  await expect(page).toHaveURL(/#anliste$/);
  expect((await items(page)).a1).toMatchObject({ d: '2026-12-10', s: '11:05' });
  await expect(page.locator('#undoT')).toContainText('Ertelendi: Bugün 11:05');
  // İleri saatli (15:00): o saatten 1 saat sonra
  await open(page, 'Toplantı');
  await page.click('#anSnz [data-snz="h"]');
  expect((await items(page)).a4).toMatchObject({ d: '2026-12-10', s: '16:00' });
  // Yarın, aynı saat; geri al
  await open(page, 'Toplantı');
  await page.click('#anSnz [data-snz="y"]');
  expect((await items(page)).a4).toMatchObject({ d: '2026-12-11', s: '16:00' });
  await page.locator('#undo button').click();
  await expect.poll(async () => (await items(page)).a4.d).toBe('2026-12-10');
});

test('Bu akşam 19:00 ve Haftaya; akşamdan sonra "Bu akşam" görünmez', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="tum"]').click();
  await open(page, 'Fatura öde');
  await page.click('#anSnz [data-snz="a"]');
  expect((await items(page)).a1).toMatchObject({ d: '2026-12-10', s: '19:00' });
  await expect(page.locator('#undoT')).toContainText('Ertelendi: Bugün 19:00');
  await open(page, 'Toplantı');
  await page.click('#anSnz [data-snz="w"]');
  expect((await items(page)).a4).toMatchObject({ d: '2026-12-17', s: '15:00' });
  await page.clock.setSystemTime(new Date('2026-12-10T18:45:00+01:00'));
  await open(page, 'Fatura öde');
  await expect(page.locator('#anSnz [data-snz="h"]')).toBeVisible();
  await expect(page.locator('#anSnz [data-snz="a"]')).toBeHidden();
});

test('takvimden açılan formda Vazgeç takvime döner', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#takvim');
  await page.locator('#tkList .tkanev').first().click();
  await expect(page).toHaveURL(/#anform$/);
  await page.click('#anCancel');
  await expect(page).toHaveURL(/#takvim$/);
});
