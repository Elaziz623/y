// Y Anımsatıcı hızlı ekleme: metindeki gün/saat ("yarın 9'da", "cuma günü", "akşam 7") anımsatıcının gün ve saati olur.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const T = new Date('2026-12-10T10:00:00+01:00'); // Perşembe 10:00

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('anQuick metinden gün ve saati çıkarır', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  const q = t => page.evaluate(t => anQuick(t), t);
  expect(await q('Yarın 9\'da fatura öde')).toEqual({ n: 'fatura öde', d: '2026-12-11', s: '09:00' });
  expect(await q('Fatura öde yarın saat 18:30')).toEqual({ n: 'Fatura öde', d: '2026-12-11', s: '18:30' });
  expect(await q('Anneyi ara akşam 7')).toEqual({ n: 'Anneyi ara', d: '2026-12-10', s: '19:00' });
  expect(await q('İlaç 08.15')).toEqual({ n: 'İlaç', d: '2026-12-11', s: '08:15' }); // saat geçti → yarın
  expect(await q('Cuma günü kira')).toEqual({ n: 'kira', d: '2026-12-11' });
  expect(await q('Halı saha pazartesi 20:00')).toEqual({ n: 'Halı saha', d: '2026-12-14', s: '20:00' });
  expect(await q('öbür gün dişçi')).toEqual({ n: 'dişçi', d: '2026-12-12' });
  expect(await q('2 ekmek al saat 17')).toEqual({ n: '2 ekmek al', d: '2026-12-10', s: '17:00' });
  // Ay adıyla tarih: yıl yoksa geçmişteyse gelecek yıl
  expect(await q('20 aralık kira')).toEqual({ n: 'kira', d: '2026-12-20' });
  expect(await q('Vize 3 Ocak 18:00')).toEqual({ n: 'Vize', d: '2027-01-03', s: '18:00' });
  expect(await q("1 Nisan'da doğum günü")).toEqual({ n: 'doğum günü', d: '2027-04-01' });
  expect(await q('Sınav 15 mayısta saat 9')).toEqual({ n: 'Sınav', d: '2027-05-15', s: '09:00' });
  expect(await q('Düğün 5 Haziran 2028')).toEqual({ n: 'Düğün', d: '2028-06-05' });
  expect(await q('31 şubat parti')).toEqual({ n: '31 şubat parti' });
  // Tekrar (Perşembe 10:00)
  expect(await q("her gün 9'da vitamin")).toEqual({ n: 'vitamin', d: '2026-12-11', s: '09:00', r: 'g' });
  expect(await q('her gün su iç')).toEqual({ n: 'su iç', d: '2026-12-10', r: 'g' });
  expect(await q('Çöpü çıkar her pazartesi')).toEqual({ n: 'Çöpü çıkar', d: '2026-12-14', r: 'h' });
  expect(await q('her cumartesi 10:00 pazar alışverişi')).toEqual({ n: 'pazar alışverişi', d: '2026-12-12', s: '10:00', r: 'h' });
  expect(await q('hafta içi her gün 8:30 ilaç')).toEqual({ n: 'ilaç', d: '2026-12-11', s: '08:30', r: 'h', w: [1, 2, 3, 4, 5] });
  expect(await q('Kira her ay 1 ocak')).toEqual({ n: 'Kira', d: '2027-01-01', r: 'a' });
  expect(await q('her yıl 5 mart anneme çiçek')).toEqual({ n: 'anneme çiçek', d: '2027-03-05', r: 'y' });
  expect(await q('her perşembe 9:00 rapor')).toEqual({ n: 'rapor', d: '2026-12-17', s: '09:00', r: 'h' }); // bugünün saati geçti
  expect(await q('her perşembe 18:00 rapor')).toEqual({ n: 'rapor', d: '2026-12-10', s: '18:00', r: 'h' });
  // Anlaşılmayanlar olduğu gibi
  expect(await q('Cuma namazı')).toEqual({ n: 'Cuma namazı' });
  expect(await q('Pazar alışverişi')).toEqual({ n: 'Pazar alışverişi' });
  expect(await q('2 ekmek al')).toEqual({ n: '2 ekmek al' });
  expect(await q('yarın')).toEqual({ n: 'yarın' });
  expect(await q('Toplantı 25:00')).toEqual({ n: 'Toplantı 25:00' });
});

test('hızlı eklemede önizleme yazar ve gün/saatle kaydeder', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="tum"]').click();
  await page.fill('#anQI', 'yarın 9\'da fatura öde');
  await expect(page.locator('#anQM')).toHaveText('Yarın 09:00 için eklenecek: fatura öde');
  await page.press('#anQI', 'Enter');
  const r = await page.evaluate(() => Object.values(window.__fb.docs['users/u-recep/apps/animsatici'].r).map(JSON.parse));
  expect(r).toHaveLength(1);
  expect(r[0]).toMatchObject({ n: 'fatura öde', d: '2026-12-11', s: '09:00' });
  await expect(page.locator('#anQM')).toHaveText('');
});

test('hızlı eklemede tekrar: önizleme ve kayıt', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="tum"]').click();
  await page.fill('#anQI', 'hafta içi 8:30 ilaç');
  await expect(page.locator('#anQM')).toHaveText('Yarın 08:30 · Hafta içi her gün için eklenecek: ilaç');
  await page.press('#anQI', 'Enter');
  const r = await page.evaluate(() => Object.values(window.__fb.docs['users/u-recep/apps/animsatici'].r).map(JSON.parse));
  expect(r[0]).toMatchObject({ n: 'ilaç', d: '2026-12-11', s: '08:30', r: 'h', w: [1, 2, 3, 4, 5] });
});
