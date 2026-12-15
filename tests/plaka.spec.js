// Antrenman: plaka hesabı. Bar ile yapılan hareketlerde barın her yanına takılacak diskler yazar (sadece gösterim).
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (ilk hareket Squat)
const squat = page => page.locator('#exList .card.ex').first();

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Plaka hesabı', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: JSON.stringify({ Squat: 80 }), w: {}, data: '{}' }
  } } });

  test('bar hareketinde diskler yazar, kg yazarken hemen güncellenir; bar olmayan harekette çıkmaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const pl = squat(page).locator('.plk');
    await expect(pl).toHaveText('Her yana: 25 + 5 (20 kg bar)');
    const kg = squat(page).locator('input[data-kg]');
    await kg.fill('102,5');
    await expect(pl).toHaveText('Her yana: 25 + 15 + 1,25 (20 kg bar)');
    await kg.fill('21');
    await expect(pl).toHaveText('Sadece bar (20 kg)');
  });

  test('tam çıkmayan kg, bardan hafif ve boş kg', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const pl = squat(page).locator('.plk');
    const kg = squat(page).locator('input[data-kg]');
    await kg.fill('63'); await kg.blur();
    await expect(pl).toHaveText('Her yana: 20 + 1,25 · toplam 62,5 kg (20 kg bar)');
    // Kayıttan sonra yeniden çizimde de aynı kalır
    await squat(page).locator('button[data-ex]').first().click();
    await expect(pl).toHaveText('Her yana: 20 + 1,25 · toplam 62,5 kg (20 kg bar)');
    await kg.fill('15'); await kg.blur();
    await expect(pl).toBeEmpty();
    await expect(pl).toBeHidden();
    await kg.fill(''); await kg.blur();
    await expect(pl).toBeHidden();
    // Plank bar hareketi değil: satır yok
    await expect(page.locator('#exList .card.ex').filter({ hasText: 'Plank' }).locator('.plk')).toHaveCount(0);
  });
});
