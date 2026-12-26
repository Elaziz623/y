// Uzun ekranda aşağı kaydırıp alt menüde zaten açık olan sekmeye dokununca ekranın başına dönülür.
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0);
test.use({ viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, hedef: true, docs: ornekVeri(SALI) } });

test('açık sekmeye dokununca başa döner', async ({ page }) => {
  await page.clock.setFixedTime(SALI);
  await page.goto('/#kilo');
  await page.click('#vgFoto');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await page.click('#cut nav a[data-v="kilo"]');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(new URL(page.url()).hash).toBe('#kilo');
  // Başka sekmeye geçiş eskisi gibi
  await page.click('#cut nav a[data-v="menu"]');
  await expect(page.locator('#v-menu')).toBeVisible();
  expect(page.errors).toEqual([]);
});
