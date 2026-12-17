// Antrenman: bu haftanın günü bittiyse gün çipinde ✓. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: Lower A, 20 set
const J = o => JSON.stringify(o);
const ALL = { Squat: [true, true, true, true], 'Romanian deadlift': [true, true, true], 'Leg press': [true, true, true], 'Leg curl': [true, true, true], 'Ayakta calf raise': [true, true, true, true], Plank: [true, true, false] };

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: {
  [DOC]: { v: 2, t: 9, kg: J({}), w: {}, data: '{}' },
  [DOC + '/ay/2026-12']: { t: 9, sets: { '2026-12-09': J(ALL) } }
} } });

test('son set işaretlenince gün çipinde ✓, geri alınınca kalkar; dinlenme günü ✓ almaz', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#bugun');
  const chip = page.locator('#days button[data-d="3"]');
  await expect(chip).not.toHaveClass(/ok/);
  const plank = page.locator('#exList .card.ex').filter({ hasText: 'Plank' }).locator('button[data-ex]').nth(2);
  await plank.click();
  await expect(chip).toHaveClass(/ok/);
  await expect(chip.locator('small')).toHaveText('✓');
  await expect(chip).toHaveAttribute('aria-label', 'Çarşamba, antrenman bitti');
  await expect(page.locator('#days button.ok')).toHaveCount(1);
  await plank.click();
  await expect(chip).not.toHaveClass(/ok/);
});
