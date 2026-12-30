// Antrenman: hareketi benzeriyle değiştir (alet doluysa). Kaydedilmiş planda hareket adı kalıcı değişir, geri alınabilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba
const CFG = { saved: true, days: { 0: '', 1: '', 2: '', 3: 'L', 4: '', 5: '', 6: '' }, times: {},
  workouts: { L: { n: 'Bacak', s: '', x: [['Squat', 4, '5–6', 'e'], ['Leg press', 3, '10–12'], ['Plank', 3, '45 sn']] } } };
const card = (page, i) => page.locator('#exList .card.ex').nth(i);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Hareketi değiştir', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, cfg: JSON.stringify(CFG), kg: JSON.stringify({ Squat: 80 }), w: {}, data: '{}' }
  } } });

  test('benzerleri gösterir, seçince planda değişir; set, tekrar ve geri alma', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await card(page, 0).locator('button[data-op]').click();
    const sw = card(page, 0).locator('button[data-sw]');
    await expect(sw).toHaveText('Değiştir');
    const p = card(page, 0).locator('.swp');
    await expect(p).toBeHidden();
    await sw.click();
    await expect(p).toBeVisible();
    await expect(sw).toHaveAttribute('aria-expanded', 'true');
    // Squat grubu: Leg press planda olduğu için yok, kendisi yok
    await expect(p.locator('button[data-swto]')).toHaveText(['Goblet squat', 'Sandalyeye otur-kalk (squat)', 'Duvara yaslanma (wall sit)']);
    await p.locator('button[data-swto]', { hasText: 'Goblet squat' }).click();
    await expect(card(page, 0).locator('h3')).toHaveText('Goblet squat');
    await expect(card(page, 0).locator('.exh .num')).toHaveText('4 × 5–6');
    await expect(card(page, 0).locator('.yer')).toHaveText('Salon'); // elle seçilen "Ev" silindi, yeni hareketin varsayılanı
    await expect(page.locator('#undoT')).toHaveText('Squat yerine Goblet squat. Planın güncellendi.');
    await expect.poll(() => page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg).workouts.L.x[0], DOC)).toEqual(['Goblet squat', 4, '5–6']);
    // Squat'ın kg'ı silinmez (geçmiş ada bağlı)
    expect(await page.evaluate(() => S.kg.Squat)).toBe(80);
    await page.locator('#undoB').click();
    await expect(card(page, 0).locator('h3')).toHaveText('Squat');
    await expect.poll(() => page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg).workouts.L.x[0], DOC)).toEqual(['Squat', 4, '5–6', 'e']);
  });

  test('tekrar basınca kapanır; set işaretleyince açık kalır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await card(page, 2).locator('[data-exk]').click();
    await card(page, 2).locator('button[data-op]').click();
    const sw = card(page, 2).locator('button[data-sw]');
    await sw.click();
    const p = card(page, 2).locator('.swp');
    await expect(p.locator('button[data-swto]').first()).toHaveText('Dead bug');
    await card(page, 2).locator('button[data-ex]').first().click();
    await expect(p).toBeVisible();
    await sw.click();
    await expect(p).toBeHidden();
    await expect(sw).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('Örnek planda', () => {
  test.use({ state: { user: RECEP } });
  test('Değiştir düğmesi yok', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await expect(page.locator('#exList .card.ex').first()).toBeVisible();
    await expect(page.locator('button[data-sw]')).toHaveCount(0);
  });
});
