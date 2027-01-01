// Ekran görüntüsü karşılaştırma testi: ana ekranlar 390 px telefonda açık ve koyu temada açılır ve
// tests/ekran-ornekleri/ altındaki onaylı görüntülerle piksel piksel karşılaştırılır.
// Bir değişiklik başka bir ekranın görünüşünü bozarsa (kayan düğme, kaybolan yazı, renk) test kırmızı yanar;
// CI'daki "test-raporu" içinde beklenen / gerçek / fark görüntüleri olur.
//
// Yazı tipi çizimi makineden makineye birkaç piksel değiştiği için bu test sadece Playwright'ın resmi Docker
// imajında çalışır: CI'da her zaman, yerelde `npm run test:gorsel` ile (Docker gerekir). Düz `npm test` bunu atlar.
// Değişiklik bir ekranı BİLEREK değiştiriyorsa örnekleri yenile ve farkı gözle kontrol et:
//   npm run ekran:guncelle   (Docker yoksa: CI'daki test-raporu'ndaki "actual" görüntülerini kullan)
// Görüntüler her makinede aynı çıksın diye: saat sabit, yazı tipi (Barlow) internetten değil node_modules'tan,
// sürüm numarası maskeli, animasyonlar kapalı.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const SABIT = new Date(2026, 5, 17, 10, 0, 0); // 17 Haziran 2026 Çarşamba 10:00
const SCREENS = [
  ['ana', '#home'], ['bugun', '#v-bugun'], ['kilo', '#v-kilo'], ['menu', '#v-menu'], ['plan', '#v-plan'],
  ['ayarlar', '#v-ayarlar'], ['program', '#v-program'], ['hedef', '#v-hedef'], ['hafta', '#v-hafta'], ['gecmis', '#v-gecmis'],
  ['takvim', '#v-takvim'], ['tkhafta', '#v-tkhafta'], ['etkinlik', '#v-etkinlik'], ['tkliste', '#v-tkliste'], ['tkayar', '#v-tkayar'], ['animsatici', '#v-animsatici'], ['anliste', '#v-anliste'], ['anform', '#v-anform'], ['butce', '#v-butce'], ['btform', '#v-btform'], ['btayar', '#v-btayar'], ['ders', '#v-ders'], ['drform', '#v-drform'], ['drodev', '#v-drodev'], ['drayar', '#v-drayar'], ['aliskanlik', '#v-aliskanlik'], ['aldetay', '#v-aldetay'], ['alform', '#v-alform'], ['notlar', '#v-notlar'], ['notyaz', '#v-notyaz'], ['kelime', '#v-kelime'], ['kwcalis', '#v-kwcalis'], ['kwkonu', '#v-kwkonu'], ['kwform', '#v-kwform'], ['kwtoplu', '#v-kwtoplu'], ['kwnot', '#v-kwnot'], ['kwilerle', '#v-kwilerle'], ['kwara', '#v-kwara'], ['hesap', '#s-hesap']
];

// Google Fonts yerine aynı yazı tipinin npm paketindeki kopyası (her makinede aynı)
const FONT_DIR = path.join(__dirname, '..', 'node_modules', '@fontsource');
const FONT_CSS = [['barlow', [400, 500, 600]], ['barlow-condensed', [600, 700]]]
  .flatMap(([pkg, ws]) => ws.map(w => fs.readFileSync(path.join(FONT_DIR, pkg, `${w}.css`), 'utf8')
    .replace(/url\(\.\/files\/([^)]+)\)/g, `url(https://fonts.gstatic.com/y-test/${pkg}/$1)`)))
  .join('\n');

test.skip(!process.env.CI && !process.env.GORSEL, 'Ekran görüntüsü testi sadece Docker imajında: npm run test:gorsel');

test.use({ viewport: { width: 390, height: 844 }, state: { user: RECEP } });

test.beforeEach(async ({ page }) => {
  // fixtures.js'teki "boş yazı tipi" yönlendirmesinin önüne geçer (sonra eklenen yönlendirme önce çalışır)
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => {
    const u = new URL(r.request().url());
    if (u.hostname === 'fonts.googleapis.com') return r.fulfill({ contentType: 'text/css', body: FONT_CSS });
    const m = u.pathname.match(/^\/y-test\/([a-z-]+)\/([\w.-]+\.woff2?)$/);
    if (!m) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(FONT_DIR, m[1], 'files', m[2])) });
  });
  await page.clock.setFixedTime(SABIT);
});

for (const scheme of ['light', 'dark']) {
  test.describe(`Görünüş (${scheme === 'light' ? 'açık' : 'koyu'} tema)`, () => {
    test.use({ colorScheme: scheme });

    for (const [hash, sel] of SCREENS) {
      test(`${hash} ekranı onaylı görüntüyle aynı`, async ({ page }) => {
        await page.goto('/#' + hash);
        await expect(page.locator(sel)).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${scheme}-${hash}.png`, { fullPage: true, mask: [page.locator('#appVer')] });
        expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]);
      });
    }
  });
}
