# Dosyalar ve ortak parçalar

CLAUDE.md'den taşındı. Bir dosyayı değiştirmeden önce **o dosyanın satırını** oku; tamamı gerekmez: `grep -n "apps/butce" docs/dosyalar.md`. Dosya ya da ortak parça eklersen satırını buraya yaz.

Klasik `<script>`'ler `index.html` sırasıyla yüklenir (`<head>`'de tema, dil; sonra hata → core → ai → apps/cut-plani/* → takvim → animsatici → butce → ders → aliskanlik → notlar → kelime → main); üst düzey `const/let` adları dosyalar arasında ortaktır (ad çakışmasına dikkat). Modül ve derleme adımı yok. Çekirdek `js/`, `css/`; her alt uygulama `apps/<ad>/` (kod + stil).

| Dosya | Ne yapar |
| --- | --- |
| `index.html` | Tüm ekranların HTML'i (`#home`, `#s-hesap`, `#cut`, `#tk`, `#an`, `#bt`, `#dr`…; görünümler `#v-<ad>`), CSP. |
| `gizlilik.html` | Herkese açık gizlilik sayfası (Hesap'tan açılır). Saklanan veri, dış adres ya da yedek süresi değişirse burayı da güncelle. |
| `css/app.css` | Çekirdek stiller; renkler `:root`'ta. Açık ve koyu tema birlikte çalışmalı. |
| `js/core.js` | `APP_VERSION`, Firebase ayarı, `$`/`esc`, `APPS` rafı, `SUBS` kaydı, `route`, giriş/kayıt, hesap silme, ana menü "Bugün" kartı. |
| `js/hata.js` | Uygulama içi hata kaydı → `errors/`. Core'dan önce yüklenir. |
| `js/tema.js` | Görünüm (Sistem/Açık/Koyu), `<head>`'de yüklenir. |
| `js/dil.js`, `js/dil/<dil>.js` | Diller (Türkçe, İngilizce, Almanca, Boşnakça). Kullanıcının gördüğü her yeni metin kodda `T('…')` ya da ``T`… ${x} …` `` ile yazılır (anahtar Türkçe metindir), `index.html`'dekiler kendiliğinden çevrilir (cümlenin içinde `<b>` gibi etiket varsa `data-t` koy); çevirisi üç sözlüğe de eklenir (`node scripts/dil-tara.js` eksikleri yazar, test de yakalar). Kullanıcının yazdığı şey `T`'den geçmez. Tarih ve sayı biçimi `YEREL`. Saklanan hazır adlar (hareket, öğün, varsayılan liste) veride Türkçe kalır, ekranda çevrilir (`adG`/`adK`). İlk açılışta telefonun dili seçilir (`y-dil`). |
| `js/ai.js` | Firebase AI Logic (modüler SDK, ilk kullanımda yüklenir), `AI_MODELS` sırayla denenir, App Check. |
| `js/main.js` | Başlatma: oturum dinleyicisi, service worker, yeni sürüme kendiliğinden geçiş (`guncelle`; durumu sadece bellekte olan yeni ekranı `GUNCEL_BEKLE`'ye ekle). |
| `apps/cut-plani/` | Y Fit: `cut.js` (veri `S`, antrenman, kilo, plan, geçmiş), `food.js` (Beslenme, barkod: Open Food Facts), `hafta.js` (yapay zekâ haftalık plan), `vucut.js` (su, uyku, ölçü; fotoğraflar sadece cihazda, IndexedDB), `program.js` (program oluşturma, `EXL`). |
| `apps/takvim/` | Y Takvim: `takvim.js` (veri, ay, liste, form, harita), `haftagor.js` (hafta: saatler yan yana, ders programıyla birlikte). Harita Leaflet + OpenStreetMap; Nominatim araması sadece düğmeyle, en fazla saniyede 1. |
| `apps/animsatici/` | Y Anımsatıcı. takvim.js yardımcılarını kullanır, ondan sonra yüklenir. |
| `apps/butce/` | Y Bütçe: harcama, kategori, aylık sınır. Tutarlar kuruş (tam sayı); aylar ayrı belgede. takvim.js yardımcılarını kullanır. |
| `apps/ders/` | Y Ders: haftalık program, devamsızlık, sınav notları ve ortalama. Tek belge; not sistemi varsayılmaz, kullanıcı seçer (1 en iyi olabilir). takvim.js yardımcılarını kullanır. |
| `apps/aliskanlik/` | Y Alışkanlık: günlük alışkanlıklar, işaretleme, üst üste gün, ay görünümü. İşaretler ay belgelerinde. takvim.js yardımcılarını ve `drgun`/`drh` stillerini kullanır. |
| `apps/notlar/` | Y Notlar: yazdıkça kaydedilen notlar, kontrol listesi (metnin içinde `☐`/`☑` satırları), bağlantılar, arama, renk, sabitleme, paylaşma. Kaydet düğmesi yok (`ynKaydet`: 3 sn durunca, ekrandan ya da uygulamadan çıkınca). Notlar `bolum/1–20` belgelerine sığdırılır (`ynYer`). takvim.js yardımcılarını kullanır. |
| `apps/kelime/` | Y Kelime: yabancı dilde kelime çalışma (Almanca, İngilizce, Fransızca, İspanyolca, İtalyanca, Boşnakça). `kelimeler.js` hazır kelimeler (**satır silinmez, araya eklenmez**: ilerleme satır sırasına bağlı; konuların ekrandaki ve öğrenme sırası en alttaki `KW_KSIRA`), `cumleler.js` aynı sırayla örnek cümleleri (altı dilde; yanında uygulamanın dilinde çevirisi), `kelime.js` aralıklı tekrar, kendi kelimelerin (tek tek ya da yapıştırılan listeyle topluca: `kwTOku` satırları okur, `kwTAyir` ekleneni ve atlananı ayırır), telefonun kendi sesiyle dinleme. Cevaplar 5'erli yazılır (`kwYaz`). takvim.js yardımcılarını kullanır. |
| `tanitim/` | `manifest.webmanifest`'in kurulum penceresi görüntüleri (örnek veriyle) ve simge kısayollarının resimleri. |
| `sw.js` | Uygulama telefondaki kopyadan açılır, yeni sürüm arkadan iner ve sayfa uygun anda kendiliğinden yenilenir (`docs/otomasyon.md`). Dosya ekler/çıkarırsan `SHELL` listesini güncelle. |
| `firestore.rules` | Sadece bilinen yollara yazılabilir. Testler `tests/kurallar/` (`npm run test:kurallar`, Java). main'e girince köprü en geç 1 saatte yükler. |
| `tests/` | Playwright testleri, sahte Firebase (`firebase-stub.js`). `eski-telefon.spec.js` sadece `eski-android` profilinde çalışır (360 px, Android 10 Chrome, 4 kat yavaş işlemci, yavaş ağ); ESLint de uygulama kodunu ES2020'yle ve eski Chrome'da olmayan işlevler (`.at()`, `replaceAll`…) olmadan tutar. `gorsel.spec.js` ekran görüntüsü karşılaştırması (sadece Docker; bulutta önce `sudo dockerd &`; imaj sürümü `@playwright/test` ile aynı olmalı). |
| `tests/kullanici/` | Gerçek kullanıcı gibi deneme (`kullanici.spec.js`): `senaryo.js` hesap açmaktan başlayıp bütün uygulamaları kullanır (boş form, çift dokunma, geri tuşu, internetsiz, kapatıp açma), `rastgele.js` rastgele dokunur, `denetle.js` her adımda ekran bozuk mu bakar. Service worker açık, Firebase sahte ama kalıcı ve çevrimdışıyı bilir (`gercek`). Android ve iPhone motorunda (`iphone` projesi; WebKit kurulu değilse atlanır, CI'da hep çalışır). Yeni alt uygulamayı `senaryo.js`'e ekle; büyük değişiklikten sonra `node tests/kullanici/rastgele.js --kac 40` ile uzun arama yap. |
| `tests/telefon/` | Aynı kullanıcı denemesi GitHub'daki sanal Android telefonda, gerçek Chrome'da (`deneme.js`; dokunma, geri tuşu ve uçak modu telefonun kendisinden). Bilgisayarda çalışmaz (KVM gerekir); sonuç PR'daki "Sanal telefon" işinin günlüğünde. |
| `eslint.config.js` | ESLint; ortak adları `index.html` sırasıyla toplar, tanımsız adı yakalar. |
| Form ve panel | `js/core.js`: yeni kayıt formu `TASLAK[görünüm]` ile kaydolur (telefon Y'yi arkada kapatırsa yazılan geri gelir); ekranın üstünde açılan panel `katAc`/`katBirak` kullanır (geri tuşu önce onu kapatır). |
| Kullanım sayacı | `js/core.js` `kulSay`: açılan ekranlar ve kimlikli düğmeler sadece cihazda (`localStorage` `y-kullanim`) sayılır, Hesap › Kullanımım'da görünür. Hiçbir yere gönderilmez; buna sunucuya gönderme ekleme. |
| `degisiklikler/` | PR başına değişiklik notu; sürümü otomasyon verir. |
