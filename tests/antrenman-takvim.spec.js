const { test, expect } = require('./fixtures');

// Y Fit › Antrenman: seçili günün Y Takvim etkinlikleri (sadece okunur), dokununca takvim o günde açılır.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/takvim';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00');
const seed = (page, e) => page.evaluate(([d, e]) => window.__fb.put(d, { v: 1, t: 1, cfg: JSON.stringify({ tat: '' }), e: Object.fromEntries(Object.entries(e).map(([k, v]) => [k, JSON.stringify(v)])) }), [DOC, e]);

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Antrenman ekranında takvim', () => {
  test.use({ state: { user: RECEP } });

  test('seçili günün etkinlikleri görünür, gün değişince güncellenir, dokununca takvim o günde açılır', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#bugun');
    await expect(page.locator('#wTk')).toBeHidden();
    await seed(page, {
      a: { n: 'Ders', d: '2026-12-10', s: '18:00', b: '19:30' },
      b: { n: '<b>Doğum günü</b>', d: '2026-12-10' },
      c: { n: 'Koşu', d: '2026-12-11', s: '07:00' }
    });
    const rows = page.locator('#wTkL .wtkr');
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toHaveText(/Tüm gün\s*<b>Doğum günü<\/b>/);
    await expect(rows.nth(1)).toHaveText(/18:00\s*Ders/);
    // Cuma
    await page.click('#days button[data-d="5"]');
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Koşu');
    await page.click('#wTk');
    await expect(page).toHaveURL(/#takvim$/);
    await expect(page.locator('#tkDayH')).toContainText('11 Aralık Cuma');
  });

  test('etkinlik yoksa kart gizli', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#bugun');
    await seed(page, { c: { n: 'Koşu', d: '2026-12-11', s: '07:00' } });
    await page.click('#days button[data-d="5"]');
    await expect(page.locator('#wTk')).toBeVisible();
    await page.click('#days button[data-d="4"]');
    await expect(page.locator('#wTk')).toBeHidden();
  });
});

test.describe('Takvim sıralaması', () => {
  test.use({ state: { user: RECEP } });

  test('tüm gün etkinlikler saatlilerden önce, saatliler saate göre', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#bugun');
    await seed(page, {
      a: { n: 'İstatistik dersi', d: '2026-12-10', s: '10:00' },
      b: { n: 'Annemin doğum günü', d: '2026-12-10' },
      c: { n: 'Market', d: '2026-12-10', s: '09:30' },
      e: { n: 'Akşam koşusu', d: '2026-12-10', s: '18:00' }
    });
    const want = ['Annemin doğum günü', 'Market', 'İstatistik dersi', 'Akşam koşusu'];
    await expect(page.locator('#wTkL .wtkr b')).toHaveText(want);
    await page.goto('/#takvim');
    await expect(page.locator('#tkList .tkev b')).toHaveText(want);
    await page.goto('/#tkliste');
    await expect(page.locator('#v-tkliste .tkev b').first()).toHaveText('Annemin doğum günü');
  });
});
