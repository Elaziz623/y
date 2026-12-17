// Y Anımsatıcı: çok anımsatıcıda liste ilk 300 satırı çizer, "Daha fazla göster" 300'er ekler.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const r = {};
for (let i = 0; i < 650; i++) r['a' + i] = JSON.stringify({ n: 'Anımsatıcı ' + i, c: i });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/animsatici': { v: 1, t: 1, r } } } });

test('Tümü: 300 satır, daha fazla göster, liste değişince sıfırlanır', async ({ page }) => {
  await page.goto('/#animsatici');
  await page.locator('[data-anl="tum"]').click();
  const rows = page.locator('#anL .anr'), more = page.locator('#anL [data-anmore]');
  await expect(rows).toHaveCount(300);
  await expect(more).toHaveText('Daha fazla göster (350)');
  await more.click();
  await expect(rows).toHaveCount(600);
  await more.click();
  await expect(rows).toHaveCount(650);
  await expect(more).toHaveCount(0);
  await page.goto('/#animsatici');
  await page.locator('[data-anl="tum"]').click();
  await expect(rows).toHaveCount(300);
});
