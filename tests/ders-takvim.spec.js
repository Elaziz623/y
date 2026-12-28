// Y Ders'in ödev ve sınavları Y Takvim'de: ay hücresi, gün, liste ve arama; bitti işareti, forma gidip takvime dönme, telefon takvimine ekleme.
const { test, expect } = require('./fixtures');
const fs = require('fs');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/ders';
const SIMDI = new Date('2026-12-22T10:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const odev = (page, id) => page.evaluate(([d, i]) => JSON.parse(window.__fb.docs[d].o[i]), [DOC, id]);
const kutu = (page, d) => page.locator(`#tkGrid [data-tkd="${d}"]`);

test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1,
  d: J({ mat: { n: 'Mat <b>1</b>', c: 1 }, eski: { n: 'Kimya', p: '2026 Bahar' } }),
  o: J({ s1: { d: 'mat', a: 'Vize', g: '2026-12-24', s: '09:00', k: 1 }, o1: { d: 'mat', a: 'Sayfa 40', g: '2026-12-24', n: 'defterden' }, b1: { d: 'mat', a: 'Bitmiş', g: '2026-12-24', b: 1 }, e1: { d: 'eski', a: 'Final', g: '2026-12-24', k: 1 } }) } } } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('ayda ve günde görünür; bitmiş ve geçmiş dönem görünmez; ödev takvimden biter, geri alınır', async ({ page }) => {
  await page.goto('/#takvim');
  await expect(kutu(page, '2026-12-24').locator('.ch')).toHaveText(['Mat <b>1</b>: Vize', 'Mat <b>1</b>: Sayfa 40']);
  await expect(kutu(page, '2026-12-24')).toHaveAttribute('aria-label', /2 ödev ya da sınav/);
  await expect(page.locator('#tkList')).toHaveText('Bu gün için etkinlik yok.');
  await kutu(page, '2026-12-24').click();
  await expect(page.locator('#tkList .tkanev')).toHaveCount(2);
  await expect(page.locator('#tkList')).toContainText('Sınav · Mat <b>1</b>');
  await page.click('#tkList [data-drob="o1"]');
  await expect(page.locator('#tkList .tkanev')).toHaveCount(1);
  expect((await odev(page, 'o1')).b).toBe(1);
  await page.click('#undoB');
  await expect(page.locator('#tkList .tkanev')).toHaveCount(2);
});

test('dokununca form açılır, kaydedince takvime döner', async ({ page }) => {
  await page.goto('/#takvim');
  await kutu(page, '2026-12-24').click();
  await page.click('#tkList [data-dro="s1"]');
  await expect(page.locator('#drOA')).toHaveValue('Vize');
  await page.fill('#drOG', '2026-12-28');
  await page.click('#drOF button[type=submit]');
  await expect(page).toHaveURL(/#takvim$/);
  await expect(kutu(page, '2026-12-28').locator('.ch')).toHaveText('Mat <b>1</b>: Vize');
  // Listeden açılınca listeye döner
  await page.goto('/#tkliste');
  await page.click('#tkLst [data-dro="s1"]');
  await page.click('#drOVaz');
  await expect(page).toHaveURL(/#tkliste$/);
});

test('listede ve aramada; halkayla biter', async ({ page }) => {
  await page.goto('/#tkliste');
  await expect(page.locator('#tkLst .tkev')).toHaveCount(2);
  await expect(page.locator('#tkLst .tkev').first()).toContainText('Sayfa 40'); // saatsiz önce
  await page.fill('#tkQ', 'defter');
  await expect(page.locator('#tkLst .tkev')).toHaveCount(1);
  await page.click('#tkLst [data-drob="o1"]');
  await expect(page.locator('#tkLst .tkev')).toHaveCount(0);
  expect((await odev(page, 'o1')).b).toBe(1);
});

test('telefon takvimine ekle: 1 gün önce hatırlatan dosya; eksik formda uyarır', async ({ page }) => {
  await page.goto('/#ders');
  await page.click('#drOAdd');
  await page.click('#drOIcs');
  await expect(page.locator('#drOEr')).toHaveText('Ödevin ne olduğunu yaz.');
  await page.click('#drOVaz');
  await page.click('[data-dro="s1"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#drOIcs')]);
  const s = fs.readFileSync(await dl.path(), 'utf8');
  expect(s).toContain('SUMMARY:Mat <b>1</b>: Vize');
  expect(s).toContain('TRIGGER:-PT1440M');
  expect(s).toMatch(/DTSTART[^\n]*20261224T090000/);
  await expect(page.locator('#drOIcsM')).toContainText('1 gün önce');
  // Yarın saatsiz: 1 gün öncesi (bugün 09:00) geçti, o gün hatırlatır; bugün saatsiz: hatırlatma yok
  await page.fill('#drOS', ''); await page.fill('#drOG', '2026-12-23');
  await page.click('#drOIcs');
  await expect(page.locator('#drOIcsM')).toContainText('o gün 09:00’da');
  await page.fill('#drOG', '2026-12-22');
  await page.click('#drOIcs');
  await expect(page.locator('#drOIcsM')).toContainText('hatırlatma yok');
});

test('yeni kayıt: önce telefon takvimine eklenip sonra kaydedilince aynı id', async ({ page }) => {
  await page.goto('/#ders');
  await page.click('#drOAdd');
  await page.fill('#drOA', 'Sunum');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#drOIcs')]);
  const s = fs.readFileSync(await dl.path(), 'utf8');
  await page.click('#drOF button[type=submit]');
  await expect(page).toHaveURL(/#ders$/);
  const id = await page.evaluate(d => Object.entries(window.__fb.docs[d].o).find(([, v]) => v.includes('Sunum'))[0], DOC);
  expect(s).toContain('UID:' + id + '-dr');
});

test('geciken ödev listenin başında; satırın her yeri formu açar; açılmış liste dönüşte kısalmaz', async ({ page }) => {
  await page.goto('/#tkliste');
  await expect(page.locator('#tkLst .tkev')).toHaveCount(2);
  await page.evaluate(() => drPut({ o: { g1: { d: 'mat', a: 'Geç kalan', g: '2026-12-20' }, gs: { d: 'mat', a: 'Geçmiş sınav', g: '2026-12-20', k: 1 }, u1: { d: 'mat', a: 'Uzak sınav', g: '2027-07-01', s: '09:00', k: 1 } } }));
  await expect(page.locator('#tkLst .tkev').first()).toContainText('Gecikmiş · 20 Ara · Ödev');
  await expect(page.locator('#tkLst')).not.toContainText('Geçmiş sınav');
  await page.click('#tkLstMore');
  await page.locator('#tkLst .tkev', { hasText: 'Uzak sınav' }).locator('.tm').click();
  await expect(page.locator('#drOA')).toHaveValue('Uzak sınav');
  await page.click('#drOVaz');
  await expect(page.locator('#tkLst')).toContainText('Uzak sınav');
});

test.describe('kayıt reddedilirse', () => {
  test.use({ state: { user: RECEP, failWrites: true, docs: { [DOC]: { v: 1, t: 1, d: J({ mat: { n: 'Matematik' } }), o: J({ o1: { d: 'mat', a: 'Sayfa 40', g: '2026-12-22' } }) } } } });
  test('takvim başlığı da söyler', async ({ page }) => {
    await page.goto('/#takvim');
    await page.click('#tkList [data-drob="o1"]');
    await expect(page.locator('#tkSt')).toHaveText('Kaydedilemedi');
  });
});
