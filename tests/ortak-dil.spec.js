// Üç uygulamanın ortak görünümü: form öğeleri uygulamanın yazı tipinde, yazı içindeki bağlantılar uygulamanın renginde,
// Plan'daki iki düğme dar telefonda tek satır.
const { test, expect } = require('./fixtures');

test.use({ viewport: { width: 360, height: 740 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('seçim kutusu, yazı alanı ve düğmeler aynı yazı tipinde', async ({ page }) => {
  await page.goto('/#ana');
  const farkli = await page.evaluate(() => {
    const f = getComputedStyle(document.body).fontFamily;
    return [...document.querySelectorAll('select,textarea,input:not([type=checkbox]):not([type=file])')].filter(e => getComputedStyle(e).fontFamily !== f).map(e => e.id || e.outerHTML.slice(0, 60));
  });
  expect(farkli).toEqual([]);
});

test('yazı içindeki bağlantı uygulamanın renginde', async ({ page }) => {
  await page.goto('/#hafta');
  const b = page.locator('#v-hafta a.fsub', { hasText: 'Hedefleri değiştir' });
  await expect(b).toBeVisible();
  expect(await b.evaluate(e => getComputedStyle(e).color)).toBe('rgb(109, 40, 217)');
});

test("Plan'daki düğmeler tek satır ve ortalı", async ({ page }) => {
  await page.goto('/#plan');
  for (const ad of ['Yeni program', 'Planımı düzenle']) {
    const d = page.locator('#v-plan').getByRole('link', { name: ad });
    const [boy, sol, sag] = await d.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), k = e.getBoundingClientRect(); return [t.height, t.left - k.left, k.right - t.right]; });
    expect(boy, ad).toBeLessThan(30);
    expect(Math.abs(sol - sag), ad).toBeLessThan(2);
  }
});
