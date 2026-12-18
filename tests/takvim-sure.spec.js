// Y Takvim: başlangıç saati değişince bitiş saati de aynı kadar kayar (süre korunur), gün sonunu geçmez.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/takvim';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
  e1: { n: 'Doktor', d: '2026-12-10', s: '14:00', b: '14:30' }
}) } } } });

test('düzenlerken süre korunur; gün sonunda 23:59', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T09:00:00+01:00') });
  await page.goto('/#takvim');
  await page.locator('#tkList .tkev', { hasText: 'Doktor' }).click();
  await page.fill('#tkS', '16:00');
  await expect(page.locator('#tkB')).toHaveValue('16:30');
  await page.fill('#tkS', '23:45');
  await expect(page.locator('#tkB')).toHaveValue('23:59');
});

test('yeni etkinlikte bitiş elle uzatılınca o süre korunur', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T09:00:00+01:00') });
  await page.goto('/#takvim');
  await page.click('#tkEvAdd');
  await expect(page.locator('#tkS')).toHaveValue('10:00');
  await page.fill('#tkB', '12:30');
  await page.fill('#tkS', '11:00');
  await expect(page.locator('#tkB')).toHaveValue('13:30');
});
