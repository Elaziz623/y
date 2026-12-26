// Görünüm yenilemesi: ana menü › Bugün kutuları uygulamanın renginde; başlık hizası, seçim çubuğu ve seçim kutusu oku bütün uygulamalarda aynı.
const { test, expect } = require('./fixtures');

const J = JSON.stringify, KOK = 'users/u-recep/apps/';
test.use({ viewport: { width: 360, height: 740 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: {
  [KOK + 'cutplan']: { v: 2, t: 9, w: { '2026-12-09': 80.4 }, data: '{}' },
  [KOK + 'takvim']: { v: 1, t: 9, e: { a: J({ n: 'Diş <i>hekimi</i> · kontrol', d: '2026-12-09', s: '15:30' }) } }
} } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('Bugün kutuları: asıl bilgi büyük, ayrıntı altında, her uygulama kendi renginde', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-09T10:00:00+01:00') });
  await page.goto('/#ana');
  const kutu = k => page.locator('#hTodayL .htr').filter({ hasText: k });
  await expect(kutu('Takvim').locator('b')).toHaveText('1 etkinlik · sıradaki 15:30 Diş <i>hekimi</i> · kontrol');
  await expect(kutu('Takvim').locator('small')).toContainText('sıradaki 15:30');
  await expect(kutu('Su').locator('small')).toHaveCount(0);
  const [boyA, boyB] = await kutu('Takvim').evaluate(e => ['b', 'small'].map(s => parseFloat(getComputedStyle(e.querySelector(s)).fontSize)));
  expect(boyA).toBeGreaterThan(boyB);
  const zemin = k => kutu(k).evaluate(e => getComputedStyle(e).backgroundColor);
  expect(await zemin('Takvim')).not.toBe(await zemin('Kilo'));
  // İki sütun; tek kalan son kutu satırı doldurur
  const r = await page.locator('#hTodayL .htr').evaluateAll(l => l.map(e => { const x = e.getBoundingClientRect(); return [x.left, x.top, x.width]; }));
  expect(r[1][1]).toBe(r[0][1]);
  expect(r[1][0]).toBeGreaterThan(r[0][0]);
  if (r.length % 2) expect(r[r.length - 1][2]).toBeGreaterThan(r[0][2] * 1.9);
});

test('başlıkta uygulama adı ve altındaki satır aynı hizada', async ({ page }) => {
  for (const h of ['bugun', 'takvim', 'animsatici', 'butce', 'ders', 'aliskanlik', 'notlar', 'kelime']) {
    await page.goto('/#' + h);
    const fark = await page.locator('.screen.on > header').evaluate(e => {
      const s = e.querySelector('.sub');
      return s.getBoundingClientRect().left + parseFloat(getComputedStyle(s).paddingLeft) - e.querySelector('h1').getBoundingClientRect().left;
    });
    expect(Math.abs(fark), h).toBeLessThanOrEqual(1);
  }
});

test('seçim kutularının hepsinde aynı ok', async ({ page }) => {
  await page.goto('/#ana');
  const oksuz = await page.evaluate(() => [...document.querySelectorAll('select')].filter(e => { const c = getComputedStyle(e); return c.appearance !== 'none' || !c.backgroundImage.includes('svg') || parseFloat(c.paddingRight) < 24; }).map(e => e.id || e.outerHTML.slice(0, 60)));
  expect(oksuz).toEqual([]);
});
