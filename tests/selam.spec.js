// Ana menü selamı saate göre değişir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

for (const [h, t] of [[8, 'Günaydın'], [14, 'İyi günler'], [20, 'İyi akşamlar'], [2, 'İyi geceler']]) {
  test(`saat ${h}: ${t}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 10, h, 0, 0));
    await page.goto('/#ana');
    await expect(page.locator('#hHi')).toHaveText(t);
  });
}
