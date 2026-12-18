// Dinlenme sayacı açıkken ekran açık kalır (Screen Wake Lock); sayaç kapanınca bırakılır. Destek yoksa hata yok.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A
const fakeLock = () => {
  window.__wl = { req: 0, rel: 0, on: 0 };
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: () => {
    window.__wl.req++; window.__wl.on++;
    const l = { released: false, release: () => { if (!l.released) { l.released = true; window.__wl.rel++; window.__wl.on--; } return Promise.resolve(); } };
    return Promise.resolve(l);
  } } });
};
const wl = page => page.evaluate(() => window.__wl);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Dinlenmede ekran açık', () => {
  test.use({ state: { user: RECEP } });

  test('sayaç başlayınca istenir, Geç ile bırakılır; tekrar sette yeniden', async ({ page }) => {
    await page.addInitScript(fakeLock);
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const sets = page.locator('#exList .card.ex').first().locator('button[data-ex]');
    await sets.nth(0).click();
    await expect(page.locator('#restT')).toBeVisible();
    await expect.poll(() => wl(page)).toEqual({ req: 1, rel: 0, on: 1 });
    await sets.nth(1).click(); // sayaç yeniden başlar, ikinci kilit alınmaz
    await expect.poll(() => wl(page)).toEqual({ req: 1, rel: 0, on: 1 });
    await page.click('#restSkip');
    await expect.poll(() => wl(page)).toEqual({ req: 1, rel: 1, on: 0 });
    await sets.nth(2).click();
    await expect.poll(() => wl(page)).toEqual({ req: 2, rel: 1, on: 1 });
  });

  test('sayaç bitip kapanınca bırakılır', async ({ page }) => {
    await page.addInitScript(fakeLock);
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.locator('#exList .card.ex').first().locator('button[data-ex]').first().click();
    await expect.poll(() => wl(page)).toEqual({ req: 1, rel: 0, on: 1 });
    await page.clock.runFor(95000);
    await expect(page.locator('#restT')).toBeHidden();
    await expect.poll(() => wl(page)).toEqual({ req: 1, rel: 1, on: 0 });
  });

  test('tarayıcı desteklemiyorsa sayaç normal çalışır', async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: undefined }); });
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.locator('#exList .card.ex').first().locator('button[data-ex]').first().click();
    await expect(page.locator('#restN')).toHaveText('1:30');
    await page.click('#restSkip');
    await expect(page.locator('#restT')).toBeHidden();
  });
});
