const { test, expect } = require('./fixtures');

// Y Takvim: hatırlatmalı etkinlik kaydedilince "Telefon takvimine ekle" önerilir (Android, arka plandaki Y'nin
// bildirimlerini geciktirir). Sadece hatırlatma/tarih/saat değişince sorulur; "Bir daha sorma" bu cihazda kalır.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00');
const save = page => page.click('#tkForm button[type=submit]');

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Y Takvim › telefon takvimine ekle önerisi', () => {
  test.use({ state: { user: RECEP } });

  test('hatırlatmalı etkinlikten sonra sorar, dosyayı indirir; hatırlatmasızda sormaz', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#takvim');
    await expect(page.locator('#tkSt')).toHaveText('Kaydedildi');
    // Hatırlatmasız: sorulmaz
    await page.click('#tkAdd'); await page.fill('#tkN', 'Kahve'); await save(page);
    await expect(page.locator('#v-takvim')).toBeVisible();
    await expect(page.locator('#tkAsk')).toBeHidden();
    // Hatırlatmalı: sorulur
    await page.click('#tkAdd'); await page.fill('#tkN', 'Diş hekimi');
    await page.fill('#tkS', '14:00'); await page.selectOption('#tkH', '30');
    await save(page);
    await expect(page.locator('#tkAsk')).toBeVisible();
    const dl = page.waitForEvent('download');
    await page.click('#tkAskGo');
    const f = await dl;
    const ics = require('fs').readFileSync(await f.path(), 'utf8');
    expect(ics).toContain('SUMMARY:Diş hekimi');
    expect(ics).toContain('TRIGGER:-PT30M');
    await expect(page.locator('#tkAsk')).toBeHidden();
    await expect(page.locator('#tkAskDone')).toBeVisible();
    // Sadece başlık değişirse tekrar sorulmaz; saat değişirse sorulur
    await page.click('#tkList >> text=Diş hekimi');
    await page.fill('#tkN', 'Diş hekimi (kontrol)'); await save(page);
    await expect(page.locator('#v-takvim')).toBeVisible();
    await expect(page.locator('#tkAsk')).toBeHidden();
    await page.click('#tkList >> text=Diş hekimi (kontrol)');
    await page.fill('#tkS', '15:00'); await save(page);
    await expect(page.locator('#tkAsk')).toBeVisible();
    await page.click('#tkAskNo');
    await expect(page.locator('#tkAsk')).toBeHidden();
  });

  test('"Bir daha sorma" bu cihazda kalır', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#takvim');
    await expect(page.locator('#tkSt')).toHaveText('Kaydedildi');
    await page.click('#tkAdd'); await page.fill('#tkN', 'Toplantı');
    await page.fill('#tkS', '10:00'); await page.selectOption('#tkH', '15'); await save(page);
    await page.click('#tkAskOff');
    await expect(page.locator('#tkAsk')).toBeHidden();
    await page.click('#tkAdd'); await page.fill('#tkN', 'Ders');
    await page.fill('#tkS', '12:00'); await page.selectOption('#tkH', '15'); await save(page);
    await expect(page.locator('#v-takvim')).toBeVisible();
    await expect(page.locator('#tkAsk')).toBeHidden();
  });
});
