// Plan ayarları: hareketin sırası ↑ / ↓ ile değişir; antrenman kartında bu sırayla görünür, geçmiş (kg) adla kalır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A
const cfg = page => page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg || 'null'), DOC);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('↑ ↓ sırayı değiştirir, ilk/son satırda pasif; kaydedince antrenmanda yeni sıra', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#bugun');
  const first = await page.locator('#exList .card.ex h3').first().textContent();
  await page.evaluate(() => { S.kg = Object.assign({}, S.kg, { Squat: 100 }); save(); });
  await page.goto('/#ayarlar');
  const la = page.locator('.wk', { has: page.locator('input[data-wf="n"][value="Lower A"]') });
  await la.locator('> summary').click();
  const names = () => la.locator('.erow input[data-ef="0"]').evaluateAll(l => l.map(i => i.value));
  const before = await names();
  expect(before[0]).toBe('Squat');
  await expect(la.locator('.erow').first().locator('[data-emv="-1"]')).toBeDisabled();
  await expect(la.locator('.erow').last().locator('[data-emv="1"]')).toBeDisabled();
  await la.locator('.erow summary').first().click();
  await la.locator('.erow').first().locator('[data-emv="1"]').click();
  expect(await names()).toEqual([before[1], before[0], ...before.slice(2)]);
  // Odak taşınan satırın aynı düğmesinde kalır
  await expect(la.locator('.erow').nth(1).locator('[data-emv="1"]')).toBeFocused();
  // Açık olan satır taşınınca da açık kalır, diğerleri kapalı
  await expect(la.locator('.erow[open]')).toHaveCount(1);
  await la.locator('.erow').nth(1).locator('[data-emv="-1"]').click();
  expect(await names()).toEqual(before);
  await la.locator('.erow').first().locator('[data-emv="1"]').click();
  await page.locator('#cfgForm button[type="submit"]').click();
  await expect.poll(async () => { const c = await cfg(page); return c && c.workouts && Object.values(c.workouts).find(w => w.n === 'Lower A').x.map(e => e[0]); })
    .toEqual([before[1], before[0], ...before.slice(2)]);
  await page.goto('/#bugun');
  await expect(page.locator('#exList .card.ex h3').nth(1)).toContainText('Squat');
  expect(first).toContain('Squat');
  expect(await page.evaluate(() => S.kg.Squat)).toBe(100);
});
