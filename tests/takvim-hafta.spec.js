// Y Takvim › Hafta: 7 günün saatleri yan yana; etkinlik, ders, sınav ve anımsatıcı aynı yerde, boş saate dokununca yeni etkinlik.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const K = 'users/u-recep/apps/';
const PERSEMBE = new Date('2026-12-10T10:30:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const docs = {
  [K + 'takvim']: { v: 1, t: 1, e: J({
    e1: { n: 'Dişçi', d: '2026-12-10', s: '10:00', b: '11:00', c: 1 },
    e2: { n: 'Toplantı', d: '2026-12-10', s: '10:30', b: '11:30' },
    e3: { n: 'Telefon', d: '2026-12-10', s: '10:45', b: '11:15' },
    e4: { n: 'Kamp', d: '2026-12-11', de: '2026-12-13' },
    e5: { n: '<b>Erken</b> uçuş', d: '2026-12-08', s: '06:15' },
    k1: { n: 'Kısa 1', d: '2026-12-15', s: '10:00', b: '10:15' }, k2: { n: 'Kısa 2', d: '2026-12-15', s: '10:15', b: '10:30' }, k3: { n: 'Kısa 3', d: '2026-12-15', s: '10:30', b: '10:45' },
    y1: { n: 'Yarım 1', d: '2026-12-17', s: '10:00', b: '10:30' }, y2: { n: 'Yarım 2', d: '2026-12-17', s: '10:30', b: '11:00' },
    e6: { n: 'Gece vardiyası', d: '2026-12-16', s: '23:30' }
  }) },
  [K + 'ders']: { v: 1, t: 1, d: J({ d1: { n: 'Statik', c: 3, s: [[1, '09:00', '10:45', 'B12']] } }), y: {}, n: {}, o: J({ o1: { d: 'd1', a: 'Vize', g: '2026-12-09', s: '12:00', k: 1 } }) },
  [K + 'animsatici']: { v: 1, t: 1, r: J({ a1: { n: 'İlaç', d: '2026-12-12', s: '20:00' }, a2: { n: 'Saatsiz', d: '2026-12-12' }, a3: { n: 'Vitamin', d: '2026-12-18', s: '19:00', r: 'g', u: '2026-12-19' } }) }
};
const gun = (page, d) => page.locator(`#hgG [data-hgk="${d}"]`);

test.use({ viewport: { width: 360, height: 760 }, state: { user: RECEP, docs } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: PERSEMBE }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('etkinlik, ders, sınav ve anımsatıcı kendi gününde ve saatinde; tüm gün olanlar üstte', async ({ page }) => {
  await page.goto('/#takvim');
  await page.click('#tkTabs a[data-v="tkhafta"]');
  await expect(page.locator('#hgT')).toHaveText('Bu hafta');
  await expect(gun(page, '2026-12-07').locator('.hgb')).toHaveAttribute('aria-label', /Pazartesi 09:00–10:45 Statik, ders/);
  await expect(gun(page, '2026-12-09').locator('.hgb')).toHaveAttribute('aria-label', /12:00 Sınav: Statik: Vize/);
  await expect(gun(page, '2026-12-12').locator('.hgb')).toHaveCount(1);
  await expect(gun(page, '2026-12-12').locator('.hgb')).toHaveAttribute('aria-label', /20:00 İlaç, anımsatıcı/);
  await expect(page.locator('#hgUst .hgu', { hasText: 'Kamp' })).toHaveCount(3);
  await expect(gun(page, '2026-12-08').locator('.hgb b')).toHaveText('<b>Erken</b> uçuş');
  // 06:15 yüzünden tablo 6'dan başlar; 10:00 kutusu 4 saat aşağıda
  await expect(page.locator('#hgG .hgs span').first()).toHaveText('06');
  const g = await page.locator('#hgG').boundingBox(), k = await gun(page, '2026-12-10').locator('[data-tke="e1"]').boundingBox();
  expect(Math.round(k.y - g.y)).toBe(4 * 46);
  await expect(gun(page, '2026-12-10').locator('.hgn')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('aynı saatte üç kayıt: ikisi yan yana, gerisi "+1", dokununca o gün açılır', async ({ page }) => {
  await page.goto('/#tkhafta');
  const p = gun(page, '2026-12-10');
  await expect(p.locator('.hgb')).toHaveCount(3);
  const [a, b] = [await p.locator('[data-tke="e1"]').boundingBox(), await p.locator('[data-tke="e2"]').boundingBox()];
  expect(a.x + a.width).toBeLessThanOrEqual(b.x + 1);
  await p.locator('.cok').click();
  await expect(page).toHaveURL(/#takvim$/);
  await expect(page.locator('#tkList .tkev')).toHaveCount(3);
});

test('gece yarısına taşan kayıt ve hafta değiştirme', async ({ page }) => {
  await page.goto('/#tkhafta');
  await page.click('#hgNext');
  await expect(page.locator('#hgT')).toHaveText(/14 Ara.* – 20 Ara/);
  const g = await page.locator('#hgG').boundingBox(), k = await gun(page, '2026-12-16').locator('.hgb').boundingBox();
  expect(k.y + k.height).toBeLessThanOrEqual(g.y + g.height + 4);
  await page.click('#hgBu');
  await expect(page.locator('#hgT')).toHaveText('Bu hafta');
});

test('boş saate dokununca o gün ve saatle form açılır; kaydedince haftaya döner', async ({ page }) => {
  await page.goto('/#takvim');
  await page.click('#tkTabs a[data-v="tkhafta"]');
  await gun(page, '2026-12-09').click({ position: { x: 20, y: 9 * 46 + 10 } }); // 06 + 9 = 15:00
  await expect(page).toHaveURL(/#etkinlik$/);
  await expect(page.locator('#tkD')).toHaveValue('2026-12-09');
  await expect(page.locator('#tkS')).toHaveValue('15:00');
  await expect(page.locator('#tkB')).toHaveValue('16:00');
  await page.fill('#tkN', 'Kuaför');
  await page.click('#tkForm button[type=submit]');
  await expect(page).toHaveURL(/#tkhafta$/);
  await expect(gun(page, '2026-12-09').locator('.hgb', { hasText: 'Kuaför' })).toBeVisible();
  // Sonraki yeni etkinlikte seçilen saat kalmaz
  await page.click('#tkAdd');
  await expect(page.locator('#tkS')).toHaveValue('11:00');
  await page.click('#tkVaz');
  await expect(page).toHaveURL(/#tkhafta$/);
});

test('kutuya dokununca kayıt açılır: etkinlik formu, dersin günü, anımsatıcı', async ({ page }) => {
  await page.goto('/#tkhafta');
  await gun(page, '2026-12-08').locator('[data-tke="e5"]').click();
  await expect(page.locator('#tkN')).toHaveValue('<b>Erken</b> uçuş');
  await page.click('#tkBack');
  await expect(page).toHaveURL(/#tkhafta$/);
  await gun(page, '2026-12-12').locator('.hgb').click();
  await expect(page.locator('#anN')).toHaveValue('İlaç');
  await page.goBack();
  await gun(page, '2026-12-07').locator('.hgb').click();
  await expect(page).toHaveURL(/#ders$/);
  await expect(page.locator('#drL .drr')).toContainText('Statik');
});

test('kısa kayıtlar üst üste binmez, "+N" altında kalmaz; art arda yarım saatlikler tam genişlikte', async ({ page }) => {
  await page.goto('/#tkhafta');
  await page.click('#hgNext');
  const kutu = gun(page, '2026-12-15').locator('.hgb');
  await expect(kutu).toHaveCount(3);
  await expect(gun(page, '2026-12-15').locator('.cok')).toHaveCount(0);
  const b = [];
  for (let i = 0; i < 3; i++) b.push(await kutu.nth(i).boundingBox());
  for (const [x, y] of [[0, 1], [1, 2], [0, 2]])
    expect(b[x].x + b[x].width <= b[y].x + 1 || b[y].x + b[y].width <= b[x].x + 1 || b[x].y + b[x].height <= b[y].y + 1).toBe(true);
  const g = await gun(page, '2026-12-17').boundingBox();
  for (const e of ['y1', 'y2']) expect((await gun(page, '2026-12-17').locator(`[data-tke="${e}"]`).boundingBox()).width).toBeGreaterThan(g.width * 0.8);
});

test('tekrarlanan anımsatıcı bütün günlerinde görünür; Hafta’dan hatırlatmalı kayıtta telefon takvimi önerisi orada çıkar', async ({ page }) => {
  await page.goto('/#tkhafta');
  await page.click('#hgNext');
  for (const d of ['2026-12-18', '2026-12-19']) await expect(gun(page, d).locator('.hgb[aria-label*="Vitamin"]')).toHaveCount(1);
  await expect(gun(page, '2026-12-20').locator('.hgb[aria-label*="Vitamin"]')).toHaveCount(0);
  await page.click('#tkAdd');
  await expect(page.locator('#tkAsk')).toBeHidden();
  await page.fill('#tkN', 'Kuaför');
  await page.selectOption('#tkH', '60');
  await page.click('#tkForm button[type=submit]');
  await expect(page).toHaveURL(/#tkhafta$/);
  await expect(page.locator('#tkAsk')).toBeVisible();
  await page.click('#tkAskNo');
  await expect(page.locator('#tkAsk')).toBeHidden();
});

test('şu anki saat çizgisi zamanla ilerler; ay değişen haftada kayıt açıp dönünce Ay doğru ayı gösterir', async ({ page }) => {
  await page.goto('/#tkhafta');
  const c = page.locator('#hgG .hgn'), y = async () => parseFloat(await c.evaluate(e => e.style.top));
  const ilk = await y();
  await page.clock.fastForward('02:00:00');
  await expect.poll(y).toBeCloseTo(ilk + 2 * 46, 0);
  await page.evaluate(() => { tkSel = '2026-11-30'; tkMon = '2026-11'; });
  await page.evaluate(() => { TK.z = { n: 'Aralıkta', d: '2026-12-05', s: '09:00' }; hgRender(); });
  await gun(page, '2026-12-05').locator('.hgb').click();
  await page.click('#tkBack');
  await page.click('#tkTabs a[data-v="takvim"]');
  await expect(page.locator('#tkMonth')).toHaveText('Aralık 2026');
});

test('Ay görünümünde günün dersleri de listelenir', async ({ page }) => {
  await page.goto('/#takvim');
  await expect(page.locator('#tkList [data-tkds]')).toHaveCount(0);
  await page.click('#tkGrid [data-tkd="2026-12-07"]');
  await expect(page.locator('#tkList [data-tkds]')).toContainText('09:0010:45');
  await page.click('#tkList [data-tkds]');
  await expect(page).toHaveURL(/#ders$/);
  await expect(page.locator('#drL .drr')).toContainText('Statik');
});

test('kısa kaydın görünen boyu aynı, dokunma alanı 40 px; hemen altına dokununca kayıt açılır, uzağına dokununca yeni etkinlik', async ({ page }) => {
  await page.goto('/#tkhafta');
  const ilac = gun(page, '2026-12-12').locator('.hgb'), d = await ilac.boundingBox(), g = await ilac.locator('span').boundingBox();
  expect(d.height).toBeGreaterThanOrEqual(40);
  expect(g.height).toBeLessThan(30);
  const s = await gun(page, '2026-12-12').boundingBox();
  await gun(page, '2026-12-12').click({ position: { x: 20, y: g.y + g.height - s.y + 5 } });
  await expect(page.locator('#anN')).toHaveValue('İlaç');
  await page.goBack();
  await gun(page, '2026-12-12').click({ position: { x: 20, y: g.y - s.y - 60 } }); // 18:xx
  await expect(page.locator('#tkS')).toHaveValue('18:00');
});

test.describe('saatleri kesişen kayıtlar', () => {
  test.use({ state: { user: RECEP, docs: { [K + 'takvim']: { v: 1, t: 1, e: J({
    u1: { n: 'Matematik kursu', d: '2026-12-10', s: '09:00', b: '11:00', yer: 'Salon' }, u2: { n: 'Telefon', d: '2026-12-10', s: '10:00', b: '10:15' },
    v1: { n: 'Bir', d: '2026-12-11', s: '09:00', b: '11:00' }, v2: { n: 'İki', d: '2026-12-11', s: '09:30', b: '10:30' }
  }) } } } });

  test('sonra başlayan, uzun kaydın üstüne biner: ikisi de okunur ve kendi yerinden açılır; yakın başlayanlar yan yana', async ({ page }) => {
    await page.goto('/#tkhafta');
    const p = gun(page, '2026-12-10'), kol = await p.boundingBox(), u1 = p.locator('[data-tke="u1"]'), u2 = p.locator('[data-tke="u2"]');
    const [a, b, ad] = [await u1.boundingBox(), await u2.boundingBox(), await u1.locator('b').boundingBox()];
    expect(a.width).toBeGreaterThan(kol.width * 0.9);
    expect(b.width).toBeGreaterThan(kol.width * 0.55);
    expect(b.height).toBeGreaterThanOrEqual(36);
    expect(ad.y + ad.height, 'uzun kaydın adı, üstüne binen kutunun altında kalmaz').toBeLessThanOrEqual((await u2.locator('span').boundingBox()).y + 1);
    await u2.click();
    await expect(page.locator('#tkN')).toHaveValue('Telefon');
    await page.click('#tkBack');
    await p.click({ position: { x: kol.width - 6, y: a.y - kol.y + 15 } });
    await expect(page.locator('#tkN')).toHaveValue('Matematik kursu');
    await page.click('#tkBack');
    const q = gun(page, '2026-12-11'), [c, d] = [await q.locator('[data-tke="v1"]').boundingBox(), await q.locator('[data-tke="v2"]').boundingBox()];
    expect(c.x + c.width).toBeLessThanOrEqual(d.x + 1);
  });

  test('rastgele 400 gün: hiçbir düğme komşusunun üstüne binmez, tablodan taşmaz; yer varsa 40 px, görünen kutu hep düğmenin içinde', async ({ page }) => {
    await page.goto('/#tkhafta');
    const kotu = await page.evaluate(() => {
      let t = 7; const r = n => (t = (t * 48271) % 2147483647) % n, l = [];
      for (let i = 0; i < 400; i++) {
        const ham = Array.from({ length: 1 + r(7) }, (_, j) => { const s = r(96) * 15; return { n: 'k' + j, t: 'ev', s, b: Math.min(1440, s + 15 * (1 + r(10))) }; });
        const k = hgOlc(hgYerlestir(ham), 0, 24 * HG_PX).map(x => ({ ...x, u: x.y - x.du, a: x.y + x.boy + x.da }));
        if (k.filter(x => x.t !== 'cok').length + k.filter(x => x.t === 'cok').reduce((n, x) => n + Number(x.n.slice(1)), 0) !== ham.length) l.push(i + ': kayıt eksik');
        for (const x of k) {
          if (x.du < 0 || x.da < 0 || x.u < -0.01 || x.a > 24 * HG_PX + 0.01) l.push(`${i} ${x.n}: taştı`);
          const yan = k.filter(y => y !== x && y.sol < x.sol + x.en - 0.1 && x.sol < y.sol + y.en - 0.1);
          for (const y of yan) if (x.u < y.a - 0.01 && y.u < x.a - 0.01 && !(x.yaz && y.s >= x.yaz) && !(y.yaz && x.s >= y.yaz)) l.push(`${i} ${x.n}/${y.n}: üst üste`);
          for (const y of yan) if (y.yaz && x.s >= y.yaz && x.s < y.b && x.u < y.yaz / 60 * HG_PX - 0.01) l.push(`${i} ${x.n}/${y.n}: adın üstünde`);
          if (x.a - x.u < 36 && !yan.length) l.push(`${i} ${x.n}: yer varken küçük`);
        }
      }
      return l.slice(0, 10);
    });
    expect(kotu).toEqual([]);
  });
});
