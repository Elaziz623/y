// Kullanıcı denemesinin ortak parçaları (senaryo.js, ikinci-gun.js): dokunma, yazma, uygulama açma.
// t: { page, geri(), internet(açıkMı), kapatAc(), adim(ad), dokun?(seçici), ciftDokun?(seçici) } (bkz. senaryo.js)
const { expect: temel } = require('@playwright/test');
// Sanal telefon yavaş: orada daha uzun beklenir
const expect = temel.configure({ timeout: Number(process.env.BEKLE) || 5000 });

const bekle = (t, sel) => expect(t.page.locator(sel)).toBeVisible();
const dokun = (t, sel) => t.dokun ? t.dokun(sel) : t.page.locator(sel).tap();
// Telefonda sık olan: düğmeye iki kez üst üste dokunmak. Tek kayıt oluşmalı, tek ekran geri gidilmeli.
const ciftDokun = async (t, sel) => {
  if (t.ciftDokun) return t.ciftDokun(sel);
  const l = t.page.locator(sel);
  await l.scrollIntoViewIfNeeded();
  const k = await l.boundingBox(), x = k.x + k.width / 2, y = k.y + k.height / 2;
  await t.page.touchscreen.tap(x, y);
  await t.page.touchscreen.tap(x, y);
};
const yaz = async (t, sel, v) => { await dokun(t, sel); await t.page.locator(sel).fill(v); };
const kayitli = (t, sel) => expect(t.page.locator(sel)).toHaveText('Kaydedildi');
const uygulama = async (t, ad, gorunum) => { await dokun(t, `#apps .tile:has(b:text-is("${ad}"))`); await bekle(t, '#v-' + gorunum); };
async function anaMenu(t) {
  await t.geri();
  await bekle(t, '#home');
}
// Açılır listeden seçmek
const sec = async (t, sel, v) => { await bekle(t, sel); await t.page.locator(sel).selectOption(v); };
// Silinen kayıt listeden kalkar, "Geri al" ile döner
async function silGeriAl(t, sil, liste, metin) {
  await dokun(t, sil);
  await expect(t.page.locator(liste), metin + ' silinince listeden kalkmalı').not.toContainText(metin);
  await dokun(t, '#undoB');
  await expect(t.page.locator(liste), metin + ' geri alınınca dönmeli').toContainText(metin);
}
// Uygulamayı kapatıp açınca her şey yerinde mi: [uygulama, görünüm, seçici, yazı]
async function hepsiDuruyor(t, liste) {
  await t.kapatAc();
  await bekle(t, '#home');
  for (const [ad, gorunum, sel, metin] of liste) {
    await uygulama(t, ad, gorunum);
    if (sel) await expect(t.page.locator(sel), ad + ' verisi durmalı').toContainText(metin);
    await anaMenu(t);
  }
}

module.exports = { expect, bekle, dokun, ciftDokun, yaz, kayitli, uygulama, anaMenu, sec, silGeriAl, hepsiDuruyor };
