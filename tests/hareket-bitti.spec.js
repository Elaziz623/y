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

  test('biten kart sonraki harekete geçince kısalır, dokununca açılır; dokunulan set yerinden oynamaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const kart = page.locator('#exList .card.ex'), ilk = kart.first(), set2 = kart.nth(1).locator('button[data-ex]').first();
    await ilk.locator('input[data-kg]').fill('80');
    for (let j = 0; j < 4; j++) await ilk.locator('button[data-ex]').nth(j).click();
    await expect(ilk, 'yeni biten kart açık kalır, tekrar düzeltilebilir').not.toHaveClass(/exkis/);
    // Açık kalan not kutusu kapalı kartta görünmez; kg yazıp hemen sete basınca dokunuş kaybolmaz
    await ilk.locator('[data-op]').click();
    await ilk.locator('[data-nt]').click();
    await kart.nth(1).locator('input[data-kg]').fill('60');
    await kart.nth(1).locator('input[data-kg]').blur();
    await expect(ilk, 'kutudan çıkınca kapanmaz').not.toHaveClass(/exkis/);
    await set2.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 200));
    const y = (await set2.boundingBox()).y;
    await set2.click();
    await expect(ilk).toHaveClass(/exkis/);
    await expect(set2).toHaveAttribute('aria-pressed', 'true');
    await expect(ilk.locator('.ntp')).toBeHidden();
    await expect(ilk.locator('.sets')).toBeHidden();
    await expect(ilk.locator('[data-exs]')).toContainText('80 kg');
    expect(Math.abs((await set2.boundingBox()).y - y)).toBeLessThan(2);
    await ilk.locator('[data-exk]').click();
    await expect(ilk.locator('.sets')).toBeVisible();
    await ilk.locator('[data-exk]').click();
    await expect(ilk.locator('.sets')).toBeHidden();
    // Aynı gün liste baştan çizilince (ör. not) kaydırma oynamaz, kapalı kart kapalı kalır
    const s0 = await page.evaluate(() => scrollY);
    await page.evaluate(() => cfgExSet('notes', 'Squat', 'deneme'));
    await expect(ilk).toHaveClass(/exkis/);
    expect(Math.abs(await page.evaluate(() => scrollY) - s0)).toBeLessThan(2);
  });

  test('tekrarı yazıp hemen sete basınca da önceki biten kart kısalır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const kart = page.locator('#exList .card.ex');
    for (let j = 0; j < 4; j++) await kart.first().locator('button[data-ex]').nth(j).click();
    await kart.nth(1).locator('input[data-rp]').first().fill('8');
    await kart.nth(1).locator('button[data-ex]').first().click();
    await expect(kart.nth(1).locator('button[data-ex]').first()).toHaveAttribute('aria-pressed', 'true');
    await expect(kart.first()).toHaveClass(/exkis/);
  });
});
