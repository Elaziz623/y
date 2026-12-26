// Ana menü › "Bugün" kartı: Y Fit (antrenman, beslenme, su, kilo) ve Y Takvim (etkinlikler) özeti; dokununca ilgili ekran açılır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const TK = 'users/u-recep/apps/takvim';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A
const J = o => JSON.stringify(o);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Ana menü Bugün kartı', () => {
  test.use({ state: { user: RECEP, hedef: true, docs: {
    [DOC]: { v: 2, t: 9, w: { '2026-12-07': 80.4 }, data: '{}' },
    [DOC + '/ay/2026-12']: { t: 9,
      sets: { '2026-12-09': J({ Squat: [true, true, false] }) },
      log: { '2026-12-09': J([{ id: 'a', n: 'Tavuk <b>', q: 1, kcal: 650, p: 50, src: 'man', t: 1 }]) },
      body: { '2026-12-09': J({ su: 750 }) } },
    [TK]: { v: 1, t: 9, e: {
      a: J({ n: 'Ders', d: '2026-12-09', s: '09:00' }),
      b: J({ n: 'Diş <i>hekimi</i>', d: '2026-12-09', s: '15:30' }),
      c: J({ n: 'Yarın', d: '2026-12-10', s: '08:00' }) } }
  } } });

  test('Y Fit ve Takvim özeti görünür, dokununca ilgili ekran açılır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#ana');
    const card = page.locator('#hToday');
    await expect(card).toBeVisible();
    const row = k => page.locator('#hTodayL .htr').filter({ hasText: k });
    await expect(row('Antrenman')).toContainText(/Lower A · 2 \/ \d+ set/);
    await expect(row('Beslenme')).toContainText('650 / ');
    await expect(row('Beslenme')).toContainText('50 g protein');
    await expect(row('Su')).toContainText('0,8 / 2,5 L');
    await expect(row('Kilo')).toContainText('80,4 kg · 7 Ara');
    await expect(row('Takvim')).toHaveText(/2 etkinlik · sıradaki 15:30 Diş <i>hekimi<\/i>/);
    await expect(card.locator('i')).toHaveCount(0);

    // Antrenman'da başka gün seçiliyken karttan girilince bugün açılır
    await page.goto('/#bugun');
    await page.locator('#days button[data-d="1"]').click();
    await page.goto('/#ana');
    await row('Antrenman').click();
    await expect(page).toHaveURL(/#bugun$/);
    await expect(page.locator('#dayName')).toContainText('bugün');

    await page.goto('/#ana');
    await row('Takvim').click();
    await expect(page).toHaveURL(/#takvim$/);
    await expect(page.locator('#tkGrid button.sel')).toHaveAttribute('data-tkd', '2026-12-09');

    await page.goto('/#ana');
    await row('Kilo').click();
    await expect(page).toHaveURL(/#kilo$/);
  });

  test('bugün sırada etkinlik kalmadıysa sonraki gün gösterilir, dokununca o gün açılır', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-09T16:00:00+01:00') });
    await page.goto('/#ana');
    const row = page.locator('#hTodayL .htr').filter({ hasText: 'Takvim' });
    await expect(row).toHaveText(/2 etkinlik · sonraki yarın 08:00 Yarın/);
    await row.click();
    await expect(page).toHaveURL(/#takvim$/);
    await expect(page.locator('#tkGrid button.sel')).toHaveAttribute('data-tkd', '2026-12-10');
  });

  test('veri değişince kart güncellenir', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('80,4 kg');
    await page.evaluate(() => { S.w.push({ d: '2026-12-09', kg: 79.9 }); save(); });
    await expect(page.locator('#hTodayL')).toContainText('79,9 kg · bugün');
  });
});

test.describe('Sadece bir uygulama kullanılıyorsa', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 2, t: 9, w: { '2026-12-07': 80.4 }, data: '{}' } } } });
  test('kartta sadece onun satırları var', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('80,4 kg');
    await expect(page.locator('#hTodayL')).not.toContainText('Takvim');
    await expect(page.locator('#hTodayL')).not.toContainText('Antrenman'); // örnek plan onun planı değil
    await expect(page.locator('#hIlk')).toBeHidden();
  });
});
