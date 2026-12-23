// Beslenme ekranının düzeni: ekleme düğmeleri kaydırmadan görünür, seçim kuralları kapalı başlık altında, günlük satırı kısa.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP }, viewport: { width: 360, height: 760 } });

test('ekleme düğmeleri 360 px telefonda kaydırmadan alt menünün üstünde', async ({ page }) => {
  await page.goto('/#menu');
  await page.evaluate(() => { S.log = { [today()]: [{ id: 'a', n: 'Tavuk pilav', q: 1, kcal: 780, p: 50, c: 100, f: 20, src: 'man', t: 2 }] }; save(); });
  await expect(page.locator('#fPct')).toBeVisible();
  const alt = await page.locator('[data-add="man"]').evaluate(e => e.getBoundingClientRect().bottom);
  const menu = await page.locator('#cut nav').evaluate(e => e.getBoundingClientRect().top);
  expect(alt).toBeLessThanOrEqual(menu);
});

test('seçim kuralları kapalı gelir, dokununca açılır', async ({ page }) => {
  await page.goto('/#menu');
  await expect(page.locator('#fRules')).toBeHidden();
  await page.click('#fRulC summary');
  await expect(page.locator('#fRules li')).toHaveCount(4);
  await expect(page.locator('#fRules')).toBeVisible();
});

test('geçmiş günde "Haftalık plan" satırın tamamını kaplar', async ({ page }) => {
  await page.goto('/#menu');
  const en = () => page.locator('#fHafta').evaluate(e => e.offsetWidth);
  await expect(page.locator('#fOner')).toBeVisible();
  const yarim = await en();
  await page.click('#fPrev');
  await expect(page.locator('#fOner')).toBeHidden();
  expect(await en()).toBeGreaterThan(yarim * 1.8);
});

test('satırda kaynak sadece tahminlerde yazar', async ({ page }) => {
  await page.goto('/#menu');
  await page.evaluate(() => { S.log = { [today()]: [{ id: 'a', n: 'Ekmek', q: 1, kcal: 300, p: 10, src: 'fav', t: 1 }, { id: 'b', n: 'Çorba', q: 1, kcal: 200, p: 8, src: 'ai', t: 2 }] }; save(); });
  await expect(page.locator('#fList li.fe', { hasText: 'Ekmek' }).locator('.fl .fsm')).toHaveText('300 kcal · 10 g protein');
  await expect(page.locator('#fList li.fe', { hasText: 'Çorba' }).locator('.fl .fsm')).toHaveText('200 kcal · 8 g protein · Yapay zeka');
});
