// Hareketin yeri: Salon / Salon ya da ev / Ev etiketi; varsayılan kütüphaneden, ayarlardan değiştirilebilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Hareketin yeri', () => {
  test.use({ state: { user: RECEP } });

  test('eski kayıtta alan yok: ekipmansız hareket "Salon ya da ev", diğerleri "Salon"', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const ex = page.locator('#exList .card.ex');
    await expect(ex.first().locator('.yer')).toHaveText('Salon'); // Squat
    await expect(ex.filter({ hasText: 'Plank' }).locator('.yer')).toHaveText('Salon ya da ev');
  });

  test('ayarlardan değiştirilir, sadece varsayılandan farklıysa kaydedilir', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#ayarlar');
    const la = page.locator('.wk', { has: page.locator('input[data-wf="n"][value="Lower A"]') });
    await la.locator('> summary').click();
    const rows = la.locator('.erow');
    await rows.first().locator('summary').click();
    await rows.nth(1).locator('summary').click();
    await expect(rows.first().locator('select[data-ef="3"]')).toHaveValue('s');
    await rows.first().locator('select[data-ef="3"]').selectOption('e');
    // Ad değişince elle seçilmemiş yer güncellenir
    await rows.nth(1).locator('input[data-ef="0"]').fill('Şınav');
    await expect(rows.nth(1).locator('select[data-ef="3"]')).toHaveValue('se');
    await page.click('#cfgForm button[type=submit]');
    const x = await page.evaluate(() => S.cfg.workouts.LA.x);
    expect(x[0]).toEqual(['Squat', 4, '5–6', 'e']);
    expect(x[1]).toEqual(['Şınav', 3, '6–8']);
    expect(x[5]).toEqual(['Plank', 3, '45–60 sn']);
    await expect(page.locator('#exList .card.ex').first().locator('.yer')).toHaveText('Ev');
    await expect(page.locator('#exList .card.ex').nth(1).locator('.yer')).toHaveText('Salon ya da ev');
    // Tekrar açınca seçim korunur
    await page.evaluate(() => { location.hash = 'ayarlar'; });
    await la.locator('> summary').click();
    await expect(rows.first().locator('select[data-ef="3"]')).toHaveValue('e');
  });

  test('hazır ev programlarında hareketler "Salon ya da ev"', async ({ page }) => {
    await page.goto('/#program');
    await page.locator('[data-preset]', { hasText: 'Evde dambılla' }).click();
    const tags = await page.locator('.pw .yer').allTextContents();
    expect(tags.length).toBeGreaterThan(5);
    expect(new Set(tags)).toEqual(new Set(['Salon ya da ev']));
    await page.click('[data-prestart]');
    await page.locator('[data-preset]', { hasText: 'Üst / alt vücut' }).click();
    const gym = await page.locator('.pw .yer').allTextContents();
    expect(gym).toContain('Salon');
    expect(gym).toContain('Salon ya da ev'); // ör. Plank
  });
});
