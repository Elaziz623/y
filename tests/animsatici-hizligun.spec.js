// Y Anımsatıcı formu: hızlı gün düğmeleri (Bugün, Yarın, Hafta sonu, Haftaya).
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

const days = [
  ['2026-12-10T09:00:00+01:00', { 0: '2026-12-10', 1: '2026-12-11', hs: '2026-12-12', ph: '2026-12-14' }], // Perşembe
  ['2026-12-13T09:00:00+01:00', { 0: '2026-12-13', 1: '2026-12-14', hs: '2026-12-13', ph: '2026-12-14' }], // Pazar
  ['2026-12-14T09:00:00+01:00', { 0: '2026-12-14', 1: '2026-12-15', hs: '2026-12-19', ph: '2026-12-21' }] // Pazartesi
];
for (const [t, exp] of days) {
  test('hızlı gün ' + t.slice(0, 10), async ({ page }) => {
    await page.clock.setFixedTime(new Date(t));
    await page.goto('/#animsatici');
    await page.click('#anAdd');
    await expect(page).toHaveURL(/#anform$/);
    for (const [k, v] of Object.entries(exp)) {
      await page.click(`#anQD [data-qd="${k}"]`);
      await expect(page.locator('#anD')).toHaveValue(v);
    }
    await expect(page.locator('#anDX')).toBeVisible();
    await page.fill('#anN', 'Deneme');
    await page.click('#anForm button[type=submit]');
    const r = await page.evaluate(() => Object.values(window.__fb.docs['users/u-recep/apps/animsatici'].r).map(JSON.parse));
    expect(r[0].d).toBe(exp.ph);
  });
}
