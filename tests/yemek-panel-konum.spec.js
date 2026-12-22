// Beslenme: "Elle gir" ve "Barkod" açılınca panelin tamamı görünür; düğmesi alt menünün arkasında kalmaz.
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0);
test.use({ viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: ornekVeri(SALI) } });

for (const [kind, ad] of [['man', 'Elle gir'], ['bar', 'Barkod']]) {
  test(`"${ad}" paneli alt menüye girmeden açılır`, async ({ page }) => {
    await page.clock.setFixedTime(SALI);
    await page.goto('/#menu');
    await page.click(`[data-add="${kind}"]`);
    const son = await page.locator('#fPanel button[type="submit"], #fPanel .btn').last().boundingBox();
    const menu = await page.locator('#cut nav').boundingBox(), panel = await page.locator('#fPanel').boundingBox();
    expect(son.y + son.height, 'son düğme menünün üstünde').toBeLessThanOrEqual(menu.y);
    expect(panel.y).toBeGreaterThanOrEqual(0);
    expect(page.errors).toEqual([]);
  });
}

test('"Elle gir" kutuları dar ekranda aynı hizada', async ({ page }) => {
  await page.goto('/#menu');
  await page.click('[data-add="man"]');
  const [c, f] = [await page.locator('#mC').boundingBox(), await page.locator('#mF').boundingBox()];
  expect(Math.abs(c.y - f.y)).toBeLessThan(1);
});
