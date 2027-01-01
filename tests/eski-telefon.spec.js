// Eski ve zayıf Android telefon (playwright.config.js › eski-android): 360×640 ekran, Android 10 Chrome,
// işlemci 4 kat yavaş, ağ yavaş 4G gibi. Her ana ekran açılır; JavaScript hatası, ekrandan taşan öğe ve
// aşırı yavaş açılış aranır. Gerçek telefonun yerini tutmaz; son kontrol yine telefonda yapılır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const SCREENS = ['ana', 'bugun', 'kilo', 'menu', 'plan', 'ayarlar', 'program', 'hedef', 'hafta', 'gecmis',
  'takvim', 'tkhafta', 'etkinlik', 'tkliste', 'tkayar', 'animsatici', 'anliste', 'anform', 'butce', 'btform', 'btayar', 'ders', 'drform', 'drodev', 'drayar', 'aliskanlik', 'aldetay', 'alform', 'notlar', 'notyaz', 'kelime', 'kwcalis', 'kwkonu', 'kwform', 'kwtoplu', 'kwnot', 'kwilerle', 'kwara', 'hesap'];

test.use({ state: { user: RECEP } });
test.setTimeout(60000);
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.beforeEach(async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.5e6 / 8, uploadThroughput: 750e3 / 8 });
});

// smoke.spec.js ile aynı ölçüt: görünen ve ekranın sağından/solundan taşan öğeler (yatay kaydırılan kutuların içi hariç)
const overflowing = page => page.evaluate(() => {
  const W = document.documentElement.clientWidth, out = [];
  const scrollsX = el => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true; } return false; };
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest('[hidden]') || getComputedStyle(el).visibility === 'hidden') continue;
    if ((r.right > W + 1 || r.left < -1) && !scrollsX(el)) out.push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + ` (${Math.round(r.left)}–${Math.round(r.right)} px)`);
  }
  return out.slice(0, 10);
});

test('yavaş telefonda uygulama makul sürede açılır', async ({ page }) => {
  const t0 = Date.now();
  await page.goto('/#ana');
  await expect(page.locator('#home')).toHaveClass(/on/, { timeout: 20000 });
  // Yerel sunucu + 4 kat yavaş işlemci: 15 sn'yi geçerse (CI makinesi yavaş olabilir) gerçek eski telefonda çok daha yavaştır
  expect(Date.now() - t0, 'açılış süresi (ms)').toBeLessThan(15000);
});

test('360 px küçük ekranda hiçbir ana ekran taşmaz ve hata vermez', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#home')).toHaveClass(/on/, { timeout: 20000 });
  const bad = {};
  for (const h of SCREENS) {
    await page.evaluate(x => { location.hash = x; }, h);
    const sel = h === 'ana' ? '#home' : h === 'hesap' ? '#s-hesap' : '#v-' + h;
    await expect(page.locator(sel)).toHaveClass(/on/);
    await page.waitForTimeout(150);
    const o = await overflowing(page);
    if (o.length) bad[h] = o;
  }
  expect(bad, 'ekrandan taşan öğeler').toEqual({});
});
