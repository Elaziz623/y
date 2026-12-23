// Haftalık plan: sayfa doğrudan bu ekranda açılınca (yenileme) bugünün menüsü seçili gelir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const gun = i => [{ o: 'Kahvaltı', n: 'Omlet ' + i, i: '', kcal: 400, p: 30, c: 5, f: 25 }];

test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/cutplan': { v: 2, t: 1, hplan: JSON.stringify({ d: '2026-12-21', t: 1, n: 1, u: 'BA', og: 3, g: [0, 1, 2, 3, 4, 5, 6].map(gun), l: [], not: '' }) } } } });

test('yenilenince bugün seçili, başka gün seçilince korunur', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T10:00:00+01:00'));
  await page.goto('/#hafta');
  await expect(page.locator('#hpMeals li')).toContainText('Omlet 2');
  await expect(page.locator('.pday.on')).toContainText('Bugün');
  await page.click('[data-hpd="4"]');
  await page.evaluate(() => renderAll());
  await expect(page.locator('#hpMeals li')).toContainText('Omlet 4');
  expect(page.errors || []).toEqual([]);
});
