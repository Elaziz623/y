// İkinci gün: ilk günkü kayıtlar (senaryo.js) düzeltilir, silinir, geri alınır; listeler, ayarlar, arama ve işaretler denenir.
// Her adım kullanıcının dokunacağı yerden yapılır; sonunda uygulama kapanıp açılır, son hâl durmalı.
const { expect, bekle, dokun, yaz, kayitli, uygulama, anaMenu, sec, silGeriAl, hepsiDuruyor } = require('./yardim');

const icerir = (t, sel, metin, neden) => expect(t.page.locator(sel), neden).toContainText(metin);
const icermez = (t, sel, metin, neden) => expect(t.page.locator(sel), neden).not.toContainText(metin);

async function takvim(t) {
  await uygulama(t, 'Y Takvim', 'takvim');
  await dokun(t, '#tkList [data-tke]');
  await bekle(t, '#v-etkinlik');
  await yaz(t, '#tkN', 'Dişçi kontrolü');
  await sec(t, '#tkR', 'h');
  await dokun(t, '#tkForm button[type=submit]');
  await bekle(t, '#v-takvim');
  await icerir(t, '#tkList', 'Dişçi kontrolü');
  await dokun(t, '#tkList [data-tke]');
  await bekle(t, '#v-etkinlik');
  await dokun(t, '#tkDel');
  await dokun(t, '[data-tksc=tum]');
  await bekle(t, '#v-takvim');
  await icermez(t, '#tkList', 'Dişçi kontrolü', 'tekrarın tümü silinmeli');
  await dokun(t, '#undoB');
  await icerir(t, '#tkList', 'Dişçi kontrolü', 'geri alınınca seri dönmeli');
  await dokun(t, '#tkTabs a[data-v=tkliste]');
  await icerir(t, '#tkLst', 'Dişçi kontrolü');
  await yaz(t, '#tkQ', 'SİNEMA'); // büyük İ ile arıyor
  await icerir(t, '#tkLst', 'sinema');
  await icermez(t, '#tkLst', 'Dişçi', 'arama süzmeli');
  await anaMenu(t);
}

async function animsatici(t) {
  await uygulama(t, 'Y Anımsatıcı', 'animsatici');
  await dokun(t, '#anBug [data-anck]');
  await dokun(t, '#undoB'); // yanlışlıkla tamamladı
  await icerir(t, '#anBug', 'Süt al');
  await dokun(t, '#anLAdd');
  await dokun(t, '#anLForm button[type=submit]');
  await expect(t.page.locator('#anLErr'), 'adsız liste olmaz').not.toBeEmpty();
  await yaz(t, '#anLN', 'Market');
  await dokun(t, '#anLForm button[type=submit]');
  await bekle(t, '#v-anliste'); // yeni liste açılır
  await t.geri();
  await bekle(t, '#v-animsatici');
  await icerir(t, '#anBug', 'Süt al', 'liste eklenince anımsatıcılar durmalı');
  await dokun(t, '#anLs .anlr:has-text("Market")');
  await bekle(t, '#v-anliste');
  await yaz(t, '#anQI', 'Ekmek');
  await dokun(t, '#anQF button');
  await icerir(t, '#anL', 'Ekmek');
  await dokun(t, '#anL [data-ane]');
  await bekle(t, '#v-anform');
  await yaz(t, '#anN', 'Ekmek ve peynir');
  await dokun(t, '#anForm button[type=submit]');
  await bekle(t, '#v-anliste');
  await icerir(t, '#anL', 'Ekmek ve peynir');
  await dokun(t, '#anLEd');
  await bekle(t, '#v-anlform');
  await dokun(t, '#anLDel');
  await bekle(t, '#v-animsatici');
  await icermez(t, '#anLs', 'Market');
  await icerir(t, '#anBug', 'Süt al', 'başka liste silinince bu durmalı');
  await dokun(t, '#undoB');
  await icerir(t, '#anLs', 'Market1', 'liste içindekiyle dönmeli'); // adı ve sayısı
  await kayitli(t, '#anSt');
  await dokun(t, '#anBack');
  await bekle(t, '#home');
}

async function butce(t) {
  await uygulama(t, 'Y Bütçe', 'butce');
  await dokun(t, '#btL [data-bte]');
  await bekle(t, '#v-btform');
  await yaz(t, '#btFA', '15');
  await yaz(t, '#btFN', 'Ekmek, süt');
  await dokun(t, '#btForm button[type=submit]');
  await bekle(t, '#v-butce');
  await icerir(t, '#btL', 'Ekmek, süt');
  await icerir(t, '#btSum', '15');
  await dokun(t, '#btGear');
  await bekle(t, '#v-btayar');
  await sec(t, '#btSP', 'EUR');
  await yaz(t, '#btST', '100');
  await dokun(t, '#btSet button[type=submit]');
  await bekle(t, '#v-butce');
  await icerir(t, '#btSum', '85'); // sınırdan kalan
  await icerir(t, '#btSum', '€');
  await dokun(t, '#btL [data-bte]');
  await bekle(t, '#v-btform');
  await dokun(t, '#btFDel');
  await bekle(t, '#v-butce');
  await icermez(t, '#btL', 'Ekmek, süt');
  await dokun(t, '#undoB');
  await icerir(t, '#btL', 'Ekmek, süt', 'geri alınınca dönmeli');
  await dokun(t, '#btPrev');
  await icermez(t, '#btL', 'Ekmek, süt', 'geçen ayda olmamalı');
  await dokun(t, '#btMN');
  await icerir(t, '#btL', 'Ekmek, süt');
  await kayitli(t, '#btSt');
  await anaMenu(t);
}

async function ders(t) {
  await uygulama(t, 'Y Ders', 'ders');
  await dokun(t, '#drK [data-drd]');
  await bekle(t, '#v-drders');
  await dokun(t, '#drYAc');
  await yaz(t, '#drYK', '2');
  await dokun(t, '#drYF button[type=submit]');
  await icerir(t, '#drYL', '2 saat');
  await silGeriAl(t, '#drYL [data-drys]', '#drYL', '2 saat');
  await dokun(t, '#drOAdd2');
  await bekle(t, '#v-drodev');
  await dokun(t, '#drOK [data-drok="1"]');
  await yaz(t, '#drOA', 'Vize');
  await dokun(t, '#drOF button[type=submit]');
  await bekle(t, '#v-drders');
  await icerir(t, '#drOL', 'Vize');
  await dokun(t, '#v-drders a[href="#drform"]');
  await bekle(t, '#v-drform');
  await dokun(t, '#drFDel');
  await bekle(t, '#v-ders');
  await bekle(t, '#drBos'); // başka ders yok
  await dokun(t, '#undoB');
  await icerir(t, '#drK', 'Matematik', 'geri alınınca ders dönmeli');
  await icerir(t, '#drO', 'Vize', 'dersle silinen sınav da dönmeli');
  await kayitli(t, '#drSt');
  await dokun(t, '#drBack');
  await bekle(t, '#home');
}

async function aliskanlik(t) {
  const isaret = t.page.locator('#alL [data-alk]');
  await uygulama(t, 'Y Alışkanlık', 'aliskanlik');
  for (const durum of ['true', 'false', 'true']) {
    await dokun(t, '#alL [data-alk]');
    await expect(isaret).toHaveAttribute('aria-pressed', durum);
  }
  await dokun(t, '#alL [data-ald]');
  await bekle(t, '#v-aldetay');
  await dokun(t, '#alDE');
  await bekle(t, '#v-alform');
  await yaz(t, '#alFN', 'Kitap oku, 20 sayfa');
  await dokun(t, '#alF button[type=submit]');
  await bekle(t, '#v-aldetay');
  await icerir(t, '#alDN', 'Kitap oku, 20 sayfa');
  await dokun(t, '#alDE');
  await bekle(t, '#v-alform');
  await dokun(t, '#alFDel');
  await bekle(t, '#v-aliskanlik');
  await bekle(t, '#alBos');
  await dokun(t, '#undoB');
  await icerir(t, '#alL', 'Kitap oku, 20 sayfa');
  await expect(isaret, 'işareti de dönmeli').toHaveAttribute('aria-pressed', 'true');
  await kayitli(t, '#alSt');
  await dokun(t, '#alBack');
  await bekle(t, '#home');
}

async function notlar(t) {
  await uygulama(t, 'Y Notlar', 'notlar');
  await dokun(t, '#ynL [data-yn]');
  await bekle(t, '#v-notyaz');
  await dokun(t, '#ynM');
  await t.page.evaluate(() => $('ynM').select()); // tümünü seç
  await dokun(t, '#ynLi'); // kontrol listesine çevir
  await expect(t.page.locator('#ynM')).toHaveValue(/☐ süt\n☐ yumurta/);
  await dokun(t, '#ynMod');
  await dokun(t, '#ynO [data-yns="0"]');
  await dokun(t, '#ynPin');
  await dokun(t, '#ynBack');
  await bekle(t, '#v-notlar');
  await icerir(t, '#ynL', '1/2 tamam');
  await yaz(t, '#ynQ', 'YUMURTA');
  await icerir(t, '#ynL', 'Alışveriş');
  await dokun(t, '#ynL [data-yn]');
  await bekle(t, '#v-notyaz');
  await dokun(t, '#ynSil');
  await bekle(t, '#v-notlar');
  await icermez(t, '#ynL', 'Alışveriş');
  await dokun(t, '#undoB');
  await icerir(t, '#ynL', '1/2 tamam', 'geri alınınca işaretiyle dönmeli');
  await kayitli(t, '#ynSt');
  await dokun(t, '#ynBack');
  await bekle(t, '#home');
}

async function kelime(t) {
  await uygulama(t, 'Y Kelime', 'kelime');
  await dokun(t, '#kwAdd');
  await bekle(t, '#v-kwform');
  await yaz(t, '#kwFW', 'Feierabend');
  await yaz(t, '#kwFM', 'paydos');
  await dokun(t, '#kwFF button[type=submit]');
  await expect(t.page.locator('#v-kwform')).toBeHidden();
  if (await t.page.locator('#v-kwkonu').isVisible()) await t.geri();
  await bekle(t, '#v-kelime');
  await icerir(t, '#kwL', '1');
  // Kısa bir çalışma: ne sorulursa ona dokunur, yanlış da yapar
  await dokun(t, '#kwGo');
  await bekle(t, '#v-kwcalis');
  const var_ = sel => t.page.locator(sel).first().isVisible();
  for (let i = 0; i < 9; i++) {
    await expect(t.page.locator('#kwC [data-kwt], #kwC [data-kwc]').first()).toBeVisible();
    if (await var_('#kwC [data-kwt=kapat]')) break;
    if (await var_('#kwC [data-kwt=devam]')) await dokun(t, '#kwC [data-kwt=devam]');
    else if (await var_('#kwC [data-kwt=ogren]')) await dokun(t, '#kwC [data-kwt=ogren]');
    else if (await var_('#kwYI')) { await yaz(t, '#kwYI', 'bilmem'); await dokun(t, '#kwYF button[type=submit]'); }
    else await dokun(t, '#kwC [data-kwc="0"]');
  }
  if (await var_('#kwC [data-kwt=kapat]')) await dokun(t, '#kwC [data-kwt=kapat]');
  else await t.geri();
  await bekle(t, '#v-kelime');
  // Kelimeye hatırlatma notu; geri tuşu konuya döner
  await dokun(t, '#kwL [data-kwk=a]');
  await dokun(t, '#kwKL [data-kwn=a1]');
  await bekle(t, '#v-kwnot');
  await yaz(t, '#kwNN', 'Hallo: alo gibi');
  await dokun(t, '#kwNF2 button[type=submit]');
  await bekle(t, '#v-kwkonu');
  await icerir(t, '#kwKL', 'alo gibi');
  await t.geri();
  await bekle(t, '#v-kelime');
  // Kelimeleri seçilince inen dil; bir kez inince internetsiz de çalışılır. Sonra Almancaya dönülür
  await t.page.selectOption('#kwDil', 'pt');
  await expect(t.page.locator('#kwBT')).toContainText('10 yeni kelime');
  await t.internet(false);
  await dokun(t, '#kwGo');
  await icerir(t, '#kwC', 'olá');
  await t.internet(true);
  await t.geri();
  await bekle(t, '#v-kelime');
  await t.page.selectOption('#kwDil', 'de');
  await icerir(t, '#kwL', 'Selamlaşma');
  await kayitli(t, '#kwSt');
  await anaMenu(t);
}

async function fit(t) {
  await uygulama(t, 'Y Fit', 'bugun');
  await dokun(t, '#cut nav a[data-v=menu]');
  await dokun(t, '[data-add="man"]');
  await dokun(t, '#manF button[type=submit]');
  await expect(t.page.locator('#mErr'), 'boş yemek eklenmemeli').not.toBeEmpty();
  await yaz(t, '#mN', 'Mercimek çorbası');
  await yaz(t, '#mK', '180');
  await yaz(t, '#mP', '9');
  await dokun(t, '#manF button[type=submit]');
  await icerir(t, '#fList', 'Mercimek çorbası');
  await silGeriAl(t, '#fList [data-fdel]', '#fList', 'Mercimek çorbası');
  await dokun(t, '#cut nav a[data-v=bugun]');
  await bekle(t, '#v-bugun');
  if (await t.page.locator('#exList [data-nw]').isVisible()) await dokun(t, '#exList [data-nw]'); // bugün dinlenme günü
  await yaz(t, '#exList [data-kg="0"]', '60');
  await dokun(t, '#exList button[data-ex="0"][data-s="0"]');
  await expect(t.page.locator('#exList button[data-ex="0"][data-s="0"]')).toHaveClass(/done/);
  if (await t.page.locator('#restSkip').isVisible()) await dokun(t, '#restSkip');
  // Tekrarı yazdı, kutudan çıkmadan uygulamayı kapattı
  const gun = await t.page.evaluate(() => sel);
  await yaz(t, '#exList [data-rp="0"][data-s="1"]', '7');
  await t.kapatAc();
  if (await t.page.locator('#home').isVisible()) await uygulama(t, 'Y Fit', 'bugun');
  await dokun(t, `#days [data-d="${gun}"]`);
  await expect(t.page.locator('#exList [data-kg="0"]'), 'yazılan kg durmalı').toHaveValue('60');
  await expect(t.page.locator('#exList button[data-ex="0"][data-s="0"]'), 'yapılan set işaretli kalmalı').toHaveClass(/done/);
  await expect(t.page.locator('#exList [data-rp="0"][data-s="1"]'), 'kutudan çıkmadan yazılan tekrar durmalı').toHaveValue('7');
  await kayitli(t, '#saveSt');
  await dokun(t, '#cut .top a[href="#ana"]');
  await bekle(t, '#home');
}

const durduMu = t => hepsiDuruyor(t, [
  ['Y Fit', 'bugun', null], ['Y Takvim', 'takvim', '#tkList', 'Dişçi kontrolü'], ['Y Anımsatıcı', 'animsatici', '#anLs', 'Market1'], ['Y Bütçe', 'butce', '#btSum', '85'], ['Y Ders', 'ders', '#drO', 'Vize'],
  ['Y Alışkanlık', 'aliskanlik', '#alL', 'Kitap oku, 20 sayfa'], ['Y Notlar', 'notlar', '#ynL', '1/2 tamam'], ['Y Kelime', 'kelime', '#kwL', '1']
]);

module.exports = { IKINCI_GUN: {
  '2. gün Y Takvim': takvim, '2. gün Y Anımsatıcı': animsatici, '2. gün Y Bütçe': butce, '2. gün Y Ders': ders, '2. gün Y Alışkanlık': aliskanlik,
  '2. gün Y Notlar': notlar, '2. gün Y Kelime': kelime, '2. gün Y Fit': fit, '2. gün kapatıp açınca hepsi duruyor': durduMu
} };
