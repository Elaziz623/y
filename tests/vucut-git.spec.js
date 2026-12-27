// Vücut: Uyku, Ölçüler ve Fotoğraf kapalı başlıklar altında; üstteki düğmeler o bölümü açıp oraya indirir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const w = {};
for (let i = 1; i <= 28; i++) w['2026-11-' + String(i).padStart(2, '0')] = 85 - i / 10;

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/cutplan': { v: 2, t: 1, w } } } });

for (const [btn, card, baslik] of [['#vgUyku', '#uyCard', 'Uyku'], ['#vgOlcu', '#olCard', 'Ölçüler'], ['#vgFoto', '#foCard', 'İlerleme fotoğrafı']]) {
  test(`"${baslik}" bölümü tek dokunuşla açılır`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 10, 28, 9, 0, 0));
    await page.goto('/#kilo');
    await expect(page.locator('#wList li')).toHaveCount(7);
    await expect(page.locator(card)).not.toHaveAttribute('open');
    await page.click(btn);
    await expect(page.locator(card)).toHaveAttribute('open', '');
    await expect(page.locator(card + ' .aclb')).toBeVisible();
    await expect(page.locator(card + ' summary').first()).toBeInViewport();
    await expect(page.locator(card + ' summary b')).toHaveText(baslik);
    await expect(page.locator(card + ' summary').first()).toBeFocused();
    expect(new URL(page.url()).hash, 'adres değişmez, geri tuşu bozulmaz').toBe('#kilo');
  });
}

test('düğmeyle açılan bölüm ötekileri kapatır; yazılmakta olan ölçü silinmez', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 28, 9, 0, 0));
  await page.goto('/#kilo');
  await page.click('#vgOlcu');
  await page.fill('#olBel', '88');
  await page.click('#vgUyku');
  await expect(page.locator('#uyCard')).toHaveAttribute('open', '');
  await expect(page.locator('#olCard')).not.toHaveAttribute('open');
  await page.click('#vgOlcu');
  await expect(page.locator('#olBel')).toHaveValue('88');
});
