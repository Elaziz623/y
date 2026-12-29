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

test('panel açıkken su ve haftalık grafik gizlenir, yediklerin görünür; kapanınca geri gelir', async ({ page }) => {
  await page.clock.setFixedTime(SALI); // örnek veri bu tarihe göre; gerçek saatle "Son 7 gün" boş kalır
  await page.goto('/#menu');
  await expect(page.locator('#suCard')).toBeVisible();
  for (const ac of ['[data-add="fav"]', '#fOner']) {
    await page.click(ac);
    for (const id of ['#suCard', '#fWeekC', '#fRulC']) await expect(page.locator(id)).toBeHidden();
    await expect(page.locator('#fList')).toBeVisible();
    await page.click('#fPanel [data-close]');
    for (const id of ['#suCard', '#fWeekC', '#fRulC']) await expect(page.locator(id)).toBeVisible();
  }
});

test('panel açık kalmışken ana menüden "Su"ya dokununca su kartı görünür', async ({ page }) => {
  await page.goto('/#menu');
  await page.click('[data-add="man"]');
  await page.evaluate(() => { location.hash = 'ana'; });
  await page.locator('#hTodayL .htr', { hasText: 'Su' }).first().click();
  await expect(page.locator('#suCard')).toBeVisible();
  await expect(page.locator('#suPlus')).toBeInViewport();
});

test('"Elle gir" kutuları dar ekranda aynı hizada', async ({ page }) => {
  await page.goto('/#menu');
  await page.click('[data-add="man"]');
  const [c, f] = [await page.locator('#mC').boundingBox(), await page.locator('#mF').boundingBox()];
  expect(Math.abs(c.y - f.y)).toBeLessThan(1);
});
