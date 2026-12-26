// Diller: sözlükler eksiksiz, yer tutucular aynı; seçilen dilde ekranlar açılır, dil değiştirilir.
const { test, expect } = require('./fixtures');
const { DILLER, kodAnahtar, sozluk, yerler } = require('../scripts/dil-tara');

const KISI = { uid: 'u-deneme', email: 'deneme@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
const dilAc = (page, d) => page.addInitScript(x => { if (!sessionStorage.getItem('dil-kuruldu')) { sessionStorage.setItem('dil-kuruldu', '1'); localStorage.setItem('y-dil', x); } }, d);

test('sözlüklerde koddaki ve sayfadaki her metin var; {0} ve etiketler aynı', async ({ page }) => {
  // Betikler çalışmadan, sayfanın ilk hâli
  await page.goto('/');
  const sayfa = await page.evaluate(async () => {
    const d = new DOMParser().parseFromString(await (await fetch('index.html')).text(), 'text/html'), l = [];
    dilGez(document.importNode(d.body, true), k => { l.push(k); return k; });
    return l;
  });
  expect(sayfa.length).toBeGreaterThan(400);
  const hepsi = new Set([...sayfa, ...kodAnahtar().keys()]);
  for (const d of DILLER) {
    const s = sozluk(d);
    expect([...hepsi].filter(k => !Object.prototype.hasOwnProperty.call(s, k)), d + ' sözlüğünde eksik').toEqual([]);
    expect(Object.keys(s).filter(k => yerler(k) !== yerler(s[k])), d + ': yer tutucu farklı').toEqual([]);
  }
});

test.describe('seçim yapılmamışken', () => {
  test.use({ locale: 'fr-FR' });
  test('açık olmayan dil kendiliğinden gelmez', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', await page.evaluate(() => (DIL_ACIK.includes('en') ? 'en' : 'tr')));
  });
});

for (const [d, giris, hesap, sil] of [['en', 'Sign in', 'Account', 'DELETE'], ['de', 'Anmelden', 'Konto', 'LÖSCHEN'], ['bs', 'Prijavi se', 'Račun', 'OBRIŠI']]) {
  test.describe(d, () => {
    test('giriş ekranı çevrilir', async ({ page }) => {
      await dilAc(page, d);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('lang', d);
      await expect(page.locator('#aBtn')).toHaveText(giris);
    });
    test.describe('hesap ekranı', () => {
      test.use({ state: { user: KISI } });
      test('çevrilir, sığar; Türkçeye dönülür', async ({ page }) => {
        await dilAc(page, d);
        await page.setViewportSize({ width: 360, height: 760 });
        await page.goto('/#hesap');
        await expect(page.locator('#s-hesap h2')).toHaveText(hesap);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        await page.selectOption('#dilSec', 'tr').catch(() => {});
        if (await page.locator('#dilSec option[value=tr]').count()) await expect(page.locator('#s-hesap h2')).toHaveText('Hesap');
      });
      test('hesap silme onayı o dilin kelimesini ister', async ({ page }) => {
        await dilAc(page, d);
        await page.goto('/#hesap');
        await page.click('#delCard summary');
        await page.click('#delOpen');
        await page.fill('#delPass', 'dogru123');
        await page.fill('#delWord', 'SİL');
        await page.click('#delGo');
        await expect(page.locator('#delMsg')).toContainText(sil);
        await page.fill('#delWord', sil.toLowerCase());
        await page.click('#delGo');
        await expect(page.locator('#auth')).toBeVisible();
      });
    });
  });
}
