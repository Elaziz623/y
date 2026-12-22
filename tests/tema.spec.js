// Hesap › Görünüm: Sistem / Açık / Koyu. Cihaza özel (localStorage y-tema), yeniden açılınca ilk boyamadan önce uygulanır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP }, colorScheme: 'light' });

const bg = page => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('koyu seçilince sistem açık olsa da koyu; yenilenince kalır; Sistem geri alır', async ({ page }) => {
  await page.goto('/#hesap');
  const seg = page.locator('#temaSeg');
  await expect(seg.locator('[data-tema=""]')).toHaveAttribute('aria-pressed', 'true');
  const light = await bg(page);
  await seg.locator('[data-tema="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(seg.locator('[data-tema="dark"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await bg(page)).not.toBe(light);
  expect(await page.evaluate(() => localStorage.getItem('y-tema'))).toBe('dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#temaSeg [data-tema="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#temaSeg [data-tema=""]').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
  expect(await page.evaluate(() => localStorage.getItem('y-tema'))).toBeNull();
  expect(await bg(page)).toBe(light);
});

test('açık seçilince sistem koyu olsa da açık', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/#hesap');
  const dark = await bg(page);
  await page.locator('#temaSeg [data-tema="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await bg(page)).not.toBe(dark);
});

test('durum çubuğu açık uygulamanın başlık rengini alır, koyuya geçince güncellenir', async ({ page }) => {
  const cubuk = () => page.locator('meta[name=theme-color]').getAttribute('content');
  const bant = sel => page.locator(sel).evaluate(e => getComputedStyle(e).backgroundColor);
  const renkler = [];
  for (const [hash, sel] of [['ana', '#home .htop'], ['bugun', '#cut header'], ['takvim', '#tk header'], ['animsatici', '#an header'], ['butce', '#bt header'], ['hesap', '#s-hesap .hd']]) {
    await page.goto('/#' + hash);
    await expect(page.locator(sel)).toBeVisible();
    await expect.poll(cubuk).toBe(await bant(sel));
    renkler.push(await cubuk());
  }
  expect(new Set(renkler.slice(1, 5)).size, 'her uygulamanın rengi farklı').toBe(4);
  await page.locator('#temaSeg [data-tema="dark"]').click();
  await expect.poll(cubuk).not.toBe(renkler[5]);
  expect(await cubuk()).toBe(await bant('#s-hesap .hd'));
});
