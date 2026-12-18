// Y Takvim: hızlı etkinlik ("cuma 18:00 dişçi", "yarın 9-10:30 toplantı"); gün yoksa seçili gün, saat yoksa tüm gün; geri alınabilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/takvim';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00'); // 10 Aralık 2026 Perşembe
const events = page => page.evaluate(d => Object.values((window.__fb.docs[d] || {}).e || {}).map(v => JSON.parse(v)), DOC);

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

const add = async (page, t) => { await page.fill('#tkQI', t); await page.press('#tkQI', 'Enter'); };

test('gün, saat ve aralık okunur; önizleme; seçili güne geçer; geri al', async ({ page }) => {
  await page.clock.setFixedTime(PERSEMBE);
  await page.goto('/#takvim');
  await expect(page.locator('#tkSt')).toHaveText('Kaydedildi');
  await page.fill('#tkQI', 'cuma 18:00 dişçi');
  await expect(page.locator('#tkQM')).toHaveText('11 Aralık Cuma 18:00–19:00: dişçi');
  await page.press('#tkQI', 'Enter');
  await expect(page.locator('#tkQI')).toHaveValue('');
  await expect(page.locator('#tkDayH')).toContainText('11 Aralık Cuma');
  await expect(page.locator('#tkList')).toContainText('dişçi');
  expect(await events(page)).toEqual([{ n: 'dişçi', d: '2026-12-11', s: '18:00', b: '19:00' }]);
  await add(page, 'yarın 9-10:30 toplantı');
  expect((await events(page)).find(e => e.n === 'toplantı')).toEqual({ n: 'toplantı', d: '2026-12-11', s: '09:00', b: '10:30' });
  await expect(page.locator('#undoT')).toContainText('Eklendi');
  await page.locator('#undo button').click();
  await expect.poll(async () => (await events(page)).length).toBe(1);
});

test('gün yazılmazsa seçili gün; saat yoksa tüm gün; akşam saati', async ({ page }) => {
  await page.clock.setFixedTime(PERSEMBE);
  await page.goto('/#takvim');
  await expect(page.locator('#tkSt')).toHaveText('Kaydedildi');
  await page.locator('[data-tkd="2026-12-15"]').click();
  await add(page, 'Annemin doğum günü');
  await add(page, "akşam 7'de sinema");
  const ev = await events(page);
  expect(ev.find(e => e.n === 'Annemin doğum günü')).toEqual({ n: 'Annemin doğum günü', d: '2026-12-15' });
  await add(page, '3 ocak 10-12 vize');
  expect((await events(page)).find(e => e.n === 'vize')).toEqual({ n: 'vize', d: '2027-01-03', s: '10:00', b: '12:00' });
  await page.fill('#tkQI', 'her salı 19-21 kurs');
  await expect(page.locator('#tkQM')).toHaveText('15 Aralık Salı 19:00–21:00 · Her hafta · Sal: kurs');
  await page.press('#tkQI', 'Enter');
  expect((await events(page)).find(e => e.n === 'kurs')).toEqual({ n: 'kurs', d: '2026-12-15', s: '19:00', b: '21:00', r: 'h' });
  expect(ev.find(e => e.n === 'sinema')).toEqual({ n: 'sinema', d: '2026-12-15', s: '19:00', b: '20:00' });
});
