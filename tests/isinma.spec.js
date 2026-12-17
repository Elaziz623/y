// Antrenman: ısınma setleri. Bar hareketlerinde çalışma kg'ına göre önerilen ısınma, katlanır kutuda (sadece gösterim).
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (ilk hareket Squat)
const squat = page => page.locator('#exList .card.ex').first();

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Isınma setleri', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: JSON.stringify({ Squat: 80 }), w: {}, data: '{}' }
  } } });

  test('kapalı başlar, açınca kg ve disklerle ısınma setleri; kg yazarken güncellenir', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const wu = squat(page).locator('details.wu');
    await expect(wu).toBeVisible();
    await expect(wu.locator('li').first()).toBeHidden();
    await wu.locator('summary').click();
    await expect(wu.locator('li')).toHaveText([
      '20 kg × 10 sadece bar',
      '40 kg × 5 her yana 10',
      '55 kg × 3 her yana 15 + 2,5',
      '67,5 kg × 1 her yana 20 + 2,5 + 1,25'
    ]);
    const kg = squat(page).locator('input[data-kg]');
    await kg.fill('100');
    await expect(wu.locator('li')).toHaveCount(4);
    await expect(wu.locator('li').last()).toHaveText('85 kg × 1 her yana 25 + 5 + 2,5');
    // Set işaretleyince (yeniden çizim) kutu açık kalır ve değerler aynı
    await kg.blur();
    await squat(page).locator('button[data-ex]').first().click();
    await expect(wu).toHaveAttribute('open', '');
    await expect(wu.locator('li').last()).toHaveText('85 kg × 1 her yana 25 + 5 + 2,5');
  });

  test('40 kg altında ve boş kg\'da gizli; bar olmayan harekette yok', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const wu = squat(page).locator('details.wu');
    const kg = squat(page).locator('input[data-kg]');
    await kg.fill('35'); await kg.blur();
    await expect(wu).toBeHidden();
    await kg.fill(''); await kg.blur();
    await expect(wu).toBeHidden();
    await kg.fill('40'); await kg.blur();
    await expect(wu).toBeVisible();
    await wu.locator('summary').click();
    await expect(wu.locator('li')).toHaveText(['20 kg × 10 sadece bar', '27,5 kg × 3 her yana 2,5 + 1,25', '32,5 kg × 1 her yana 5 + 1,25']);
    await expect(page.locator('#exList .card.ex').filter({ hasText: 'Plank' }).locator('details.wu')).toHaveCount(0);
  });
});
