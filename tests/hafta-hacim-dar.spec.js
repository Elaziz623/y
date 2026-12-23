// Dar telefonda (360 px) haftalık hacim grafiğinin bütün sütunları aynı hizada durur; tarih yazısı bölünmez.
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0); // sütunlar 2 Kas … 14 Ara, Bu
test.use({ viewport: { width: 360, height: 760 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: ornekVeri(SALI) } });

test('hacim grafiğinin sütunları aynı hizada', async ({ page }) => {
  await page.clock.setFixedTime(SALI);
  await page.goto('/#gecmis');
  await page.click('#ghHac summary');
  await expect(page.locator('.ghhac .fwc')).toHaveCount(8);
  const kutular = await page.locator('.ghhac .fwb').evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }));
  expect(new Set(kutular.map(String)).size, JSON.stringify(kutular)).toBe(1);
  expect(page.errors).toEqual([]);
});
