// Y'yi ilk kez açan birinin baştan sona kullanımı: yanlış yere dokunur, formu boş gönderir, çift dokunur, geri tuşuna basar,
// interneti kesilir, uygulamayı kapatıp açar. Aynı adımlar bilgisayardaki telefon boyutlu tarayıcılarda (tests/kullanici.spec.js)
// ve GitHub'daki sanal Android telefonda çalışır (tests/telefon/deneme.js).
// t: { page, url, geri(), internet(açıkMı), kapatAc(), adim(ad) }; kapatAc uygulamayı kapatıp yeniden açar, t.page'i yeniler.
// İsteğe bağlı t.dokun(seçici), t.ciftDokun(seçici): dokunma telefonun kendisinden gelsin (yoksa tarayıcıya söylenir).
const { expect: temel } = require('@playwright/test');
// Sanal telefon yavaş: orada daha uzun beklenir
const expect = temel.configure({ timeout: Number(process.env.BEKLE) || 5000 });
const denetle = require('./denetle');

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

async function hesapAc(t) {
  const { page } = t;
  await bekle(t, '#auth');
  await dokun(t, '#aBtn');
  await expect(page.locator('#aErr'), 'boş girişte ne yapılacağı yazmalı').not.toBeEmpty();
  await yaz(t, '#aMail', 'yeni@test.com');
  await yaz(t, '#aPass', 'yanlis123');
  await dokun(t, '#aBtn');
  await expect(page.locator('#aErr')).toHaveText('E-posta ya da şifre hatalı.');
  await dokun(t, '#tUp');
  await yaz(t, '#aPass', 'kisa');
  await yaz(t, '#aPass2', 'kisa');
  await dokun(t, '#aBtn');
  await expect(page.locator('#aErr')).toHaveText('Şifre en az 8 karakter olmalı.');
  await yaz(t, '#aPass', 'uzunsifre1');
  await dokun(t, '#aBtn');
  await expect(page.locator('#aErr')).toHaveText('Şifreler aynı değil.');
  await yaz(t, '#aPass2', 'uzunsifre1');
  await t.internet(false);
  await dokun(t, '#aBtn');
  await expect(page.locator('#aErr')).toHaveText('İnternet bağlantısı yok gibi görünüyor.');
  await t.internet(true);
  await dokun(t, '#aBtn');
  await bekle(t, '#verify');
  await dokun(t, '#vDone');
  await expect(page.locator('#vMsg')).toContainText('Henüz doğrulanmamış');
  await t.kapatAc(); // e-postasına bakmaya gitti
  await bekle(t, '#verify');
  await t.page.evaluate(() => window.__verifyEmail('yeni@test.com'));
  await dokun(t, '#vDone');
  await bekle(t, '#home');
  await bekle(t, '#hIlk');
}

async function takvim(t) {
  await uygulama(t, 'Y Takvim', 'takvim');
  await dokun(t, '#tkEvAdd');
  await bekle(t, '#v-etkinlik');
  await dokun(t, '#tkForm button[type=submit]');
  await expect(t.page.locator('#tkErr'), 'boş başlıkta uyarı').not.toBeEmpty();
  await yaz(t, '#tkN', 'Dişçi randevusu');
  await t.geri(); // vazgeçti
  await bekle(t, '#v-takvim');
  await dokun(t, '#tkEvAdd');
  await expect(t.page.locator('#tkN'), 'vazgeçilen kayıt yeni formda kalmamalı').toHaveValue('');
  await yaz(t, '#tkN', 'Dişçi randevusu');
  await ciftDokun(t, '#tkForm button[type=submit]');
  await bekle(t, '#v-takvim');
  await expect(t.page.locator('#tkList .tkev'), 'çift dokununca tek kayıt').toHaveCount(1);
  await kayitli(t, '#tkSt');
  await yaz(t, '#tkQI', 'yarın 18:00 sinema');
  await dokun(t, '#tkQF button');
  await expect(t.page.locator('#tkQI'), 'eklenince kutu boşalmalı').toHaveValue('');
  await dokun(t, '#tkTabs a[data-v=tkliste]');
  await expect(t.page.locator('#tkLst')).toContainText('sinema');
  await anaMenu(t);
}

async function animsatici(t) {
  await uygulama(t, 'Y Anımsatıcı', 'animsatici');
  await dokun(t, '#anIlk');
  await dokun(t, '#anForm button[type=submit]');
  await expect(t.page.locator('#anErr')).not.toBeEmpty();
  await yaz(t, '#anN', 'Süt al');
  await dokun(t, '#anQD [data-qd="0"]');
  await ciftDokun(t, '#anForm button[type=submit]');
  await expect(t.page.locator('#v-anform')).toBeHidden();
  await expect(t.page.locator('.screen.on').getByText('Süt al'), 'çift dokununca tek kayıt').toHaveCount(1);
  await t.geri();
  if (await t.page.locator('#v-anliste').isVisible()) await t.geri();
  await expect(t.page.locator('#v-anform'), 'geri tuşu kaydedilmiş formu yeniden açmamalı').toBeHidden();
  await bekle(t, '#home');
  await expect(t.page.locator('#hToday')).toBeVisible();
}

async function butceInternetsiz(t) {
  await t.internet(false);
  await uygulama(t, 'Y Bütçe', 'butce');
  await dokun(t, '#btQK button >> nth=0'); // tutar yazmadan kategoriye dokundu
  await expect(t.page.locator('#btQM')).not.toBeEmpty();
  await yaz(t, '#btA', '12,50');
  await yaz(t, '#btN', 'Ekmek');
  await dokun(t, '#btQK button >> nth=0');
  await expect(t.page.locator('#btSum')).toContainText('12,5');
  await expect(t.page.locator('#btL')).toContainText('Ekmek');
  await expect(t.page.locator('#btSt')).toContainText('Çevrimdışı');
  await t.kapatAc();
  await expect(t.page.locator('#splash')).toBeHidden();
  if (await t.page.locator('#home').isVisible()) await uygulama(t, 'Y Bütçe', 'butce');
  await expect(t.page.locator('#btL'), 'internetsiz yazılan kayıt kapatıp açınca durmalı').toContainText('Ekmek');
  await t.internet(true);
  await kayitli(t, '#btSt');
  await dokun(t, '#btBack');
  await bekle(t, '#home');
}

async function ders(t) {
  await uygulama(t, 'Y Ders', 'ders');
  await dokun(t, '#drIlk');
  await dokun(t, '#drForm button[type=submit]');
  await expect(t.page.locator('#drFE')).not.toBeEmpty();
  await yaz(t, '#drFN', 'Matematik');
  await ciftDokun(t, '#drForm button[type=submit]');
  await expect(t.page.locator('#v-drform')).toBeHidden();
  await expect(t.page.locator('#dr')).toContainText('Matematik');
  await kayitli(t, '#drSt');
  await t.geri();
  if (await t.page.locator('#v-ders').isVisible()) await t.geri();
  await bekle(t, '#home');
}

async function aliskanlik(t) {
  await uygulama(t, 'Y Alışkanlık', 'aliskanlik');
  await dokun(t, '#alIlkB');
  await dokun(t, '#alF button[type=submit]');
  await expect(t.page.locator('#alFE')).not.toBeEmpty();
  await yaz(t, '#alFN', 'Kitap oku');
  await ciftDokun(t, '#alF button[type=submit]');
  await expect(t.page.locator('#alL').getByText('Kitap oku'), 'çift dokununca tek kayıt').toHaveCount(1);
  await kayitli(t, '#alSt');
  await anaMenu(t);
}

async function notlar(t) {
  await uygulama(t, 'Y Notlar', 'notlar');
  await dokun(t, '#ynIlk');
  await yaz(t, '#ynB', 'Alışveriş');
  await yaz(t, '#ynM', 'süt\nyumurta');
  await t.kapatAc(); // kaydet düğmesi yok; yazıp hemen uygulamayı kapattı
  await expect(t.page.locator('#splash')).toBeHidden();
  if (await t.page.locator('#home').isVisible()) await uygulama(t, 'Y Notlar', 'notlar'); // telefonda simgeden açılınca ana menü gelir
  else await dokun(t, '#ynBack');
  await expect(t.page.locator('#ynL'), 'yazılan not kaybolmamalı').toContainText('Alışveriş');
  await dokun(t, '#ynBack');
  await bekle(t, '#home');
}

async function kelime(t) {
  await uygulama(t, 'Y Kelime', 'kelime');
  await dokun(t, '#kwDilB [data-kwd=de]');
  await dokun(t, '#kwGo');
  await bekle(t, '#v-kwcalis');
  await dokun(t, '[data-kwt=ogren]');
  await t.internet(false);
  await dokun(t, '[data-kwt=ogren]');
  await t.internet(true);
  await t.geri();
  await bekle(t, '#v-kelime');
  await anaMenu(t);
}

async function fit(t) {
  await uygulama(t, 'Y Fit', 'bugun');
  await dokun(t, '#sample');
  await bekle(t, '#v-program');
  await t.geri();
  await bekle(t, '#v-bugun');
  await dokun(t, '#cut nav a[data-v=kilo]');
  await yaz(t, '#wIn', 'seksen');
  await dokun(t, '#wForm button');
  await expect(t.page.locator('#wErr'), 'yazıyla kilo girince uyarı').not.toBeEmpty();
  await yaz(t, '#wIn', '80,5');
  await dokun(t, '#wForm button');
  await expect(t.page.locator('#stLast')).toContainText('80,5');
  await dokun(t, '#cut nav a[data-v=menu]');
  await dokun(t, '#suPlus');
  await dokun(t, '#suPlus');
  await expect(t.page.locator('#suN')).toContainText('0,5 /');
  await kayitli(t, '#saveSt');
  await anaMenu(t); // sekmeler geri tuşunda tek tek geri alınmaz
}

// Uygulamayı kapatıp açınca her şey yerinde mi
async function hepsiDuruyor(t) {
  await t.kapatAc();
  await bekle(t, '#home');
  await expect(t.page.locator('#hToday')).toContainText('Anımsatıcı');
  for (const [ad, gorunum, sel, metin] of [
    ['Y Fit', 'bugun', null], ['Y Takvim', 'takvim', '#tkList', 'Dişçi randevusu'], ['Y Anımsatıcı', 'animsatici', '#anBug', 'Süt al'], ['Y Bütçe', 'butce', '#btL', 'Ekmek'], ['Y Ders', 'ders', '#dr', 'Matematik'],
    ['Y Alışkanlık', 'aliskanlik', '#alL', 'Kitap oku'], ['Y Notlar', 'notlar', '#ynL', 'Alışveriş'], ['Y Kelime', 'kelime', '#kwBT', 'yeni kelime']
  ]) {
    await uygulama(t, ad, gorunum);
    if (sel) await expect(t.page.locator(sel), ad + ' verisi durmalı').toContainText(metin);
    await anaMenu(t);
  }
}

const ADIMLAR = { 'hesap aç': hesapAc, 'Y Takvim': takvim, 'Y Anımsatıcı': animsatici, 'Y Bütçe, internetsiz': butceInternetsiz, 'Y Ders': ders, 'Y Alışkanlık': aliskanlik, 'Y Notlar': notlar, 'Y Kelime': kelime, 'Y Fit': fit, 'kapatıp açınca hepsi duruyor': hepsiDuruyor };

async function senaryo(t) {
  for (const [ad, is] of Object.entries(ADIMLAR)) await t.adim(ad, async () => {
    await is(t);
    // Ekran geçişi (180 ms) sürerken taşma görünebilir: gerçek bozukluk kalıcıdır
    await expect.poll(() => t.page.evaluate(denetle), { message: ad + ': ekranda bozukluk' }).toEqual([]);
  });
}

module.exports = { senaryo };
