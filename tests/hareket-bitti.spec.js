// Antrenman: bütün setleri biten hareketin kartı işaretlenir (sadece gösterim).
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (Squat 4 set)

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Biten hareket', () => {
  test.use({ state: { user: RECEP } });

  test('son set işaretlenince kart işaretlenir, set kaldırılınca geri döner', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const card = page.locator('#exList .card.ex').first();
    const sets = card.locator('button[data-ex]');
    await expect(sets).toHaveCount(4);
    for (let j = 0; j < 3; j++) await sets.nth(j).click();
    await expect(card).not.toHaveClass(/exok/);
    await sets.nth(3).click();
    await expect(card).toHaveClass(/exok/);
    await expect(page.locator('#exList .card.ex.exok')).toHaveCount(1);
    await sets.nth(1).click();
    await expect(card).not.toHaveClass(/exok/);
  });

  test('başka cihazda biten set de işaretler (veriden)', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await expect(page.locator('#exList .card.ex').first()).toBeVisible();
    await page.evaluate(() => { S.sets['2026-12-09'] = { Squat: [true, true, true, true] }; renderWorkout(); });
    await expect(page.locator('#exList .card.ex').first()).toHaveClass(/exok/);
  });
});
