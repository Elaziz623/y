// Açılıştaki ilk ekranın logosu, kurulu Y açılırken Android'in hemen önce gösterdiği simgeyle üst üste gelmeli (js/acilis.js).
// Beklenen ölçüler Recep'in telefonunun ekran kaydından (Samsung, 2026-12-31): 1080×2340, 384×832 px; simge ekranın tam ortasında.
const { test, expect } = require('@playwright/test');
const { createHash } = require('crypto');
const fs = require('fs');
const path = require('path');

const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
test.use({ viewport: { width: 384, height: 777 }, contextOptions: { reducedMotion: 'reduce', screen: { width: 384, height: 832 } }, userAgent: UA });

// Uygulama başlamaz (açılış ekranı ekranda kalır); sadece js/acilis.js çalışır
async function ac(page, { kayit = {}, kurulu = true, model, surum = '17.0.0', mobil = true, gec = 0 } = {}) {
  await page.route('**/*.js', r => (/\/acilis\.js/.test(r.request().url()) ? r.continue() : r.abort()));
  await page.addInitScript(({ kayit, kurulu, model, surum, mobil, gec }) => {
    if (!sessionStorage.getItem('ilk')) { sessionStorage.setItem('ilk', '1'); for (const k in kayit) localStorage.setItem(k, kayit[k]); }
    // Playwright kurulu görünümü taklit edemiyor
    const mm = window.matchMedia.bind(window);
    window.matchMedia = q => (q.includes('display-mode: standalone') ? { matches: kurulu, media: q, addEventListener() {} } : mm(q));
    Object.defineProperty(navigator, 'userAgentData', {
      value: model === undefined ? undefined : { mobile: mobil, getHighEntropyValues: async () => { if (gec) await new Promise(r => setTimeout(r, gec)); return { model, platformVersion: surum }; } }
    });
  }, { kayit, kurulu, model, surum, mobil, gec });
  await gor(page, '/index.html', kurulu);
}
async function gor(page, adres, kurulu = true) {
  await page.goto(adres);
  if (kurulu) await page.evaluate(() => { for (const s of document.styleSheets) if ((s.href || '').startsWith(location.origin)) for (const r of s.cssRules) if (r instanceof CSSMediaRule && /display-mode/.test(r.conditionText)) r.media.mediaText = 'all'; });
}
// Görünen logo: kaç tane, hangisi, boyu ve ortasının ekrandaki yeri (üst çubuk 40 px)
const logo = page => page.evaluate(() => {
  const l = [...document.querySelectorAll('#splash svg')].filter(e => e.getBoundingClientRect().width), r = l[0].getBoundingClientRect();
  return { kac: l.length, samsung: l[0].classList.contains('sml'), en: Math.round(r.width * 10) / 10, x: r.x + r.width / 2, y: Math.round((r.y + r.height / 2) * 10) / 10 };
});
const dokun = (page, clientY, screenY, pointerType = 'touch') => page.evaluate(([clientY, screenY, pointerType]) => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientY, screenY, pointerType })), [clientY, screenY, pointerType]);
const kayit = (page, k) => page.evaluate(k => localStorage.getItem(k), k);

test('Samsung: açılış logosu telefonun gösterdiği boyda ve ekranın tam ortasında', async ({ page }) => {
  await ac(page, { kayit: { 'y-samsung': '1', 'y-ust': '40' } });
  // 832/2 = 416: ekranın ortası; sayfa 40 px aşağıdan başlıyor
  expect(await logo(page)).toEqual({ kac: 1, samsung: true, en: 270, x: 192, y: 376 });
  // Dıştaki şeklin boyu kayıttakiyle aynı (661 nokta / 2,8125)
  expect(await page.evaluate(() => document.querySelector('.sml path').getBoundingClientRect().width)).toBeCloseTo(661 / 2.8125, 0);
});

// Ana ekrandaki simge ve Android'in açılışta çizdiği ilk logo bu dosyalardan gelir; eskileri tırtıklı ve gövdesi kaçıktı (Recep 2027-01-01)
test('kurulan simge düzgün: iki yanı aynı, kenarları yumuşak ve Samsung logosundaki Y ile aynı', async ({ page }) => {
  await ac(page, { kayit: { 'y-samsung': '1' } });
  for (const boy of [512, 192]) {
    const f = await page.evaluate(async boy => {
      const ciz = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = boy; const x = c.getContext('2d'); x.drawImage(i, 0, 0, boy, boy); return [i.naturalWidth, x.getImageData(0, 0, boy, boy).data]; };
      const s = document.querySelector('.sml').cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', boy); s.setAttribute('height', boy);
      const [en, a] = await ciz(`icon-${boy}.png`), [, b] = await ciz('data:image/svg+xml,' + encodeURIComponent(s.outerHTML));
      const uzak = (p, i, q, j) => Math.max(...[0, 1, 2].map(k => Math.abs(p[i + k] - q[j + k])));
      const o = { en, siyah: 0, ara: 0, ayna: 0, logo: 0 };
      for (let y = 0; y < boy; y++) for (let x = 0; x < boy; x++) {
        const i = (y * boy + x) * 4;
        if (a[i + 2] < 5) o.siyah++; else if (a[i + 2] < 230) o.ara++;
        if (uzak(a, i, a, (y * boy + boy - 1 - x) * 4) > 40) o.ayna++;
        if (b[i + 3] === 255 && uzak(a, i, b, i) > 40) o.logo++; // şeklin dışında kalan köşeler hariç
      }
      return o;
    }, boy);
    expect(f.en).toBe(boy);
    expect(f.siyah / boy / boy, 'Y görünüyor').toBeGreaterThan(0.05);
    expect(f.ara, 'kenarda ara tonlar').toBeGreaterThan(boy / 2);
    expect({ ayna: f.ayna, logo: f.logo }, boy + ' px').toEqual({ ayna: 0, logo: 0 });
  }
});

// Chrome kurulu uygulamanın simgesini, adresi değişmedikçe yeniden indirmez (Chrome 144'ten beri)
test('simge değişince manifest\'teki adresi de değişir', async () => {
  const kok = path.join(__dirname, '..'), m = JSON.parse(fs.readFileSync(path.join(kok, 'manifest.webmanifest'), 'utf8'));
  const ozet = m.icons.map(i => i.src + ' ' + createHash('sha256').update(fs.readFileSync(path.join(kok, i.src.split('?')[0]))).digest('hex').slice(0, 12));
  // Kırmızıysa: manifest.webmanifest'te ?v= sayısını artır, sonra buraya yeni adresi ve özeti yaz
  expect(ozet).toEqual(['icon-192.png?v=2 074780068c9f', 'icon-512.png?v=2 e7cc711567c6']);
});

test('telefonun Samsung olduğu modelden öğrenilir ve sonraki açılış için saklanır', async ({ page }) => {
  await ac(page, { model: 'SM-S921B' });
  await expect(page.locator('html')).toHaveClass('samsung');
  expect(await kayit(page, 'y-samsung')).toBe('1');
  expect((await logo(page)).samsung).toBe(true);
});

test('model ekran çizildikten sonra gelirse logo göz önünde değişmez, sonraki açılışta doğru gelir', async ({ page }) => {
  await ac(page, { model: 'SM-S921B', gec: 1500 });
  await page.waitForFunction(() => performance.getEntriesByType('paint').length > 0 && !localStorage.getItem('y-samsung'));
  await page.waitForFunction(() => localStorage.getItem('y-samsung') === '1');
  expect((await logo(page)).samsung).toBe(false);
  await gor(page, '/index.html');
  expect((await logo(page)).samsung).toBe(true);
});

for (const [ad, ayar] of [['başka marka telefonda', { model: 'Pixel 9' }], ['modeli söylemeyen telefonda', { model: '' }], ['eski Chrome\'da', {}],
  ['Android 11 Samsung\'da', { model: 'SM-A105F', surum: '11.0.0' }], ['Samsung tablette', { model: 'SM-X200', mobil: false }]]) test(`${ad} logo eskisi gibi`, async ({ page }) => {
  await ac(page, ayar);
  await page.evaluate(() => new Promise(r => setTimeout(r, 50)));
  expect(await logo(page)).toEqual({ kac: 1, samsung: false, en: 192, x: 192, y: 388.5 });
  expect(await kayit(page, 'y-samsung')).toBe(null);
});

test('üst çubuğun boyu dokunuşlardan öğrenilir, sonraki açılışta logo ekranın ortasında', async ({ page }) => {
  await ac(page);
  expect((await logo(page)).y).toBe(388.5); // sayfanın ortası
  // Tek dokunuş ya da hep aynı yere dokunmak yetmez; fare ve çubuk olamayacak farklar (eksi, 55 px'ten büyük) hiç sayılmaz
  for (const [c, e, tur] of [[300, 340], [340, 380], [100, 140, 'mouse'], [600, 590], [600, 690], [600, 657]]) await dokun(page, c, e, tur);
  expect(await kayit(page, 'y-ust')).toBe(null);
  // İki ayrı yerde farklı çıkarsa (küçük pencere) saklanmaz
  await dokun(page, 100, 120);
  expect(await kayit(page, 'y-ust')).toBe(null);
  await dokun(page, 300, 340);
  await dokun(page, 600.4, 640.4);
  expect(await kayit(page, 'y-ust')).toBe('40');
  await gor(page, '/index.html');
  expect(await logo(page)).toEqual({ kac: 1, samsung: false, en: 192, x: 192, y: 376 });
});

test('klavye sayfayı kaydırmışken öğrenilmez', async ({ page }) => {
  await ac(page);
  await page.evaluate(() => Object.defineProperty(visualViewport, 'offsetTop', { value: 25, configurable: true }));
  await dokun(page, 300, 315);
  await dokun(page, 600, 615);
  expect(await kayit(page, 'y-ust')).toBe(null);
});

// setViewportSize ekranın boyunu da değiştiriyor: pencerenin ekrandan küçük olduğu denemeler ayrı ayarla açılır
for (const boy of [380, 560, 700]) test.describe(`bölünmüş ekran ${boy} px`, () => {
  test.use({ viewport: { width: 384, height: boy } });
  test('logo pencerenin ortasında, çubuk boyu öğrenilmez', async ({ page }) => {
    await ac(page, { kayit: { 'y-samsung': '1', 'y-ust': '40' } });
    expect(await page.evaluate(() => [innerHeight, screen.height])).toEqual([boy, 832]);
    expect(await logo(page)).toEqual({ kac: 1, samsung: true, en: 270, x: 192, y: boy / 2 });
    await dokun(page, 50, 100);
    await dokun(page, 300, 350);
    expect(await kayit(page, 'y-ust')).toBe('40');
  });
});

// Chrome'un sayfa yakınlaştırması (büyük yazı ayarı) sayfanın pikselini büyütür; ekranın ölçüleri ve screenY değişmez (gerçek Chrome'da ölçüldü)
test.describe('sayfa %125 yakın', () => {
  test.use({ viewport: { width: 307, height: 622 } }); // 384 / 1,25 ve 777 / 1,25
  test('logo yine telefonunkiyle aynı boyda ve yerde', async ({ page }) => {
    const z = 384 / 307;
    await ac(page, { kayit: { 'y-samsung': '1' } });
    expect(await page.evaluate(() => [innerWidth, screen.width])).toEqual([307, 384]);
    await dokun(page, 100, 40 + 100 * z);
    await dokun(page, 400, 40 + 400 * z);
    expect(await kayit(page, 'y-ust')).toBe('40');
    await gor(page, '/index.html');
    const l = await logo(page);
    expect(l.en * z).toBeCloseTo(270, 0);
    expect(l.y * z).toBeCloseTo(376, 0);
  });
});

test('tarayıcıda (kurulu değilken) logo sayfanın ortasında ve bir şey saklanmaz', async ({ page }) => {
  await ac(page, { kurulu: false, kayit: { 'y-samsung': '1', 'y-ust': '40' } });
  expect(await logo(page)).toEqual({ kac: 1, samsung: false, en: 192, x: 192, y: 388.5 });
  await dokun(page, 100, 130);
  await dokun(page, 300, 330);
  expect(await kayit(page, 'y-ust')).toBe('40');
});

test('bozuk kayıt logoyu ekrandan çıkaramaz', async ({ page }) => {
  for (const [v, y] of [['abc', 388.5], ['-5', 388.5], ['99999', 358.5], ['0', 416], ['', 388.5]]) {
    await ac(page, { kayit: { 'y-ust': v } });
    await page.evaluate(v => localStorage.setItem('y-ust', v), v);
    await gor(page, '/index.html');
    expect((await logo(page)).y, v).toBe(y);
  }
});

test.describe('iPhone', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  test('iPhone\'da hiçbiri çalışmaz', async ({ page }) => {
    await ac(page, { kayit: { 'y-samsung': '1' }, model: 'SM-S921B' });
    await dokun(page, 100, 140);
    await dokun(page, 300, 340);
    expect(await kayit(page, 'y-ust')).toBe(null);
    expect(await logo(page)).toEqual({ kac: 1, samsung: false, en: 192, x: 192, y: 388.5 });
  });
});
