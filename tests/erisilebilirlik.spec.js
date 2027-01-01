// Erişilebilirlik: ana ekranlar açık ve koyu temada axe-core ile WCAG 2 A/AA kurallarına göre taranır
// (etiketsiz alan, yetersiz renk karşıtlığı, adsız düğme...). Yeni ihlal çıkarsa düzelt.
const { test, expect } = require('./fixtures');
const fs = require('fs');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const EKRAN = ['', 'bugun', 'kilo', 'menu', 'gecmis', 'ayarlar', 'program', 'hedef', 'takvim', 'tkhafta', 'tkliste', 'etkinlik', 'tkayar', 'animsatici', 'anliste', 'anform', 'butce', 'btform', 'btayar', 'ders', 'drform', 'drodev', 'drayar', 'aliskanlik', 'aldetay', 'alform', 'notlar', 'notyaz', 'kelime', 'kwcalis', 'kwkonu', 'kwform', 'kwtoplu', 'kwnot', 'kwilerle', 'kwara', 'hesap'];

async function tara(page) {
  await page.evaluate(AXE);
  return page.evaluate(async () => (await Promise.allSettled(document.getAnimations().map(a => a.finished)), await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations
    .map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')));
}

for (const tema of ['light', 'dark']) {
  test.describe(`Erişilebilirlik (${tema === 'light' ? 'açık' : 'koyu'} tema)`, () => {
    test('giriş ekranı', async ({ page }) => {
      await page.emulateMedia({ colorScheme: tema });
      await page.goto('/');
      await expect(page.locator('#auth')).toBeVisible();
      expect(await tara(page)).toEqual([]);
    });
    test.describe('girişten sonra', () => {
      test.use({ state: { user: RECEP } });
      test('tüm ekranlar', async ({ page }) => {
        test.setTimeout(60000); // 25 ekran tek testte: boşta 17 sn, testler yan yana koşarken 20 sn'yi aşıyor
        await page.emulateMedia({ colorScheme: tema });
        const hata = {};
        for (const h of EKRAN) {
          await page.goto('/#' + h);
          await page.waitForTimeout(300);
          const v = await tara(page);
          if (v.length) hata[h || 'ana'] = v;
        }
        expect(hata).toEqual({});
      });
    });
  });
}
