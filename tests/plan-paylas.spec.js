// Plan › Programımı paylaş: haftanın antrenman günleri, saat ve hareketler metin olarak.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('varsayılan program paylaşılır', async ({ page }) => {
  await page.addInitScript(() => { window.__shared = null; navigator.share = async d => { window.__shared = d; }; });
  await page.goto('/#plan');
  await page.click('#planShare');
  const d = await page.evaluate(() => window.__shared);
  expect(d.title).toBe('Antrenman programım');
  const L = d.text.split('\n');
  expect(L[0]).toBe('Antrenman programım');
  expect(L[2]).toBe('Salı · Upper A · 16:00–17:15');
  expect(L[3]).toBe('- Bench press 4 × 5–6');
  expect(L.filter(x => /^(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar) · /.test(x))).toEqual(['Salı · Upper A · 16:00–17:15', 'Çarşamba · Lower A · 11:00–12:15', 'Cuma · Upper B · 11:00–12:15', 'Cumartesi · Lower B']);
});

test('antrenman günü yoksa uyarı', async ({ page }) => {
  await page.goto('/#plan');
  await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { days: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' } }); });
  await page.click('#planShare');
  await expect(page.locator('#planShareM')).toHaveText('Programında antrenman günü yok.');
});
