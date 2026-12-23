// Y Takvim › Ay: kısa adlar hücrede yarıda kesilmez, açıklama sadece görünen işaretler için, "Bugün" sadece başka gün seçiliyken.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const TK = 'users/u-recep/apps/takvim', AN = 'users/u-recep/apps/animsatici';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00'); // 10 Aralık 2026 Perşembe
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.use({ viewport: { width: 360, height: 800 }, state: { user: RECEP, docs: { [TK]: { v: 1, t: 1, cfg: JSON.stringify({ tat: 'BA' }), e: J({
  a: { n: 'Ali ile diş için', d: '2026-12-15', s: '10:00', e: '11:00' },
  b: { n: 'İş yemeği', d: '2026-12-16', s: '10:00', e: '11:00' },
  c: { n: 'Sinema', d: '2026-12-16', s: '20:00', e: '22:00' }
}) } } } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('360 px: tatil ve etkinlik adı satıra bölünür, kesilmez', async ({ page }) => {
  await page.clock.setFixedTime(PERSEMBE);
  await page.goto('/#takvim');
  const tam = async (d, ad) => {
    const c = page.locator(`[data-tkd="${d}"] .ch`).first();
    await expect(c).toHaveText(ad);
    expect(await c.evaluate(b => b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1), ad + ' tam görünmeli').toBe(true);
  };
  await tam('2026-12-25', 'Katolik Noeli');
  await tam('2026-12-15', 'Ali ile diş için');
  await tam('2026-12-16', 'İş yemeği');
  // İkinci yazı tek satır kalır
  await expect(page.locator('[data-tkd="2026-12-16"] .ch').nth(1)).not.toHaveClass(/w[23]/);
});

test('işaret açıklaması sadece o ayda işaret varsa görünür', async ({ page }) => {
  await page.clock.setFixedTime(PERSEMBE);
  await page.goto('/#takvim');
  await expect(page.locator('[data-tkd="2026-12-15"] .ch')).toHaveCount(1);
  await expect(page.locator('#tkLeg')).toBeHidden();
  await page.evaluate(([d, r]) => window.__fb.put(d, { v: 1, t: 1, r }), [AN, J({ x: { n: 'Fatura', d: '2026-12-11', c: 1 } })]);
  await expect(page.locator('#tkLegAn')).toBeVisible();
  await expect(page.locator('#tkLegFit')).toBeHidden();
});

test('"Bugün" düğmesi sadece başka gün seçiliyken', async ({ page }) => {
  await page.clock.setFixedTime(PERSEMBE);
  await page.goto('/#takvim');
  await expect(page.locator('#tkMonth')).toHaveText('Aralık 2026');
  await expect(page.locator('#tkToday')).toBeHidden();
  await page.click('#tkGrid [data-tkd="2026-12-15"]');
  await expect(page.locator('#tkToday')).toBeVisible();
  await page.click('#tkToday');
  await expect(page.locator('#tkDayH')).toContainText('bugün');
  await expect(page.locator('#tkToday')).toBeHidden();
});
