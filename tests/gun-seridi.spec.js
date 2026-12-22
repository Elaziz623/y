// Antrenman'ın üstündeki gün şeridi: 360 px telefonda 7 gün de kaydırmadan görünür.
const { test, expect } = require('./fixtures');

test.use({ viewport: { width: 360, height: 760 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } } });

test('yedi gün de dar telefonda sığar ve dokunulabilir', async ({ page }) => {
  await page.goto('/#bugun');
  const gunler = page.locator('#days button');
  await expect(gunler).toHaveCount(7);
  for (let i = 0; i < 7; i++) await expect(gunler.nth(i)).toBeInViewport({ ratio: 1 });
  const en = await gunler.evaluateAll(l => l.map(b => b.getBoundingClientRect().width));
  expect(Math.min(...en), 'dokunma alanı').toBeGreaterThanOrEqual(40);
  await gunler.nth(6).click();
  await expect(page.locator('#days button[data-d="0"]')).toHaveAttribute('aria-pressed', 'true');
  expect(page.errors).toEqual([]);
});
