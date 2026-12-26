# Y — çalışma kuralları

Bu dosya, bu depoda çalışan Claude (ve insanlar) için. Değişiklik yapmadan önce baştan sona oku. Ayrıntılar `docs/` altında; sadece işin onlara dokunuyorsa oku:
- `docs/veri-modeli.md`: Firestore yolları, alanlar, biçim kuralları. **Veriyi okuyan/yazan koda, `firestore.rules`'a ya da köprüye dokunmadan önce.**
- `docs/otomasyon.md`: GitHub Actions, sürüm verme, kural yayını, PR önizleme. **`.github/`'a dokunmadan önce.**

## Proje
- **Y**: Recep'in (GitHub: Elaziz623) geliştirdiği, telefona kurulan bir PWA uygulama rafı. **Hedef: herkese açık bir uygulama** (Recep 2026-12-23); işi Recep'in kendi kullanımına göre değil, uygulamayı ilk kez açan biri dahil genel kullanıcıya göre seç. E-posta + şifreyle giriş, her kullanıcının kendi verisi. Alt uygulamalar: **Y Fit** (kodda `cut-plani`/`cutplan`), **Y Takvim**, **Y Anımsatıcı**, **Y Bütçe**, **Y Ders**, **Y Alışkanlık**, **Y Notlar**, **Y Kelime**.
- Depolar: `Elaziz623/y` (bu depo, herkese açık) ve `Elaziz623/y-data` (özel: köprü, yedekler, bildirimler).
- Yayın: https://elaziz623.github.io/y/ (`main`'e giren her şey birkaç dakikada herkesin telefonuna gider). Her PR https://elaziz623.github.io/y/onizleme/pr-<numara>/ adresinde yayınlanır; **gerçek hesap ve veriyle** çalışır. PR açıklamasına önizleme adresini ve telefonda neyin denenmesi gerektiğini yaz.
- Kullanıcı Türkçe konuşur. Arayüz metinleri Türkçe, sade ve kısa.

## Dosyalar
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
| `js/main.js` | Başlatma: oturum dinleyicisi, service worker. |
| `apps/cut-plani/` | Y Fit: `cut.js` (veri `S`, antrenman, kilo, plan, geçmiş), `food.js` (Beslenme, barkod: Open Food Facts), `hafta.js` (yapay zekâ haftalık plan), `vucut.js` (su, uyku, ölçü; fotoğraflar sadece cihazda, IndexedDB), `program.js` (program oluşturma, `EXL`). |
| `apps/takvim/` | Y Takvim: `takvim.js` (veri, ay, liste, form, harita), `haftagor.js` (hafta: saatler yan yana, ders programıyla birlikte). Harita Leaflet + OpenStreetMap; Nominatim araması sadece düğmeyle, en fazla saniyede 1. |
| `apps/animsatici/` | Y Anımsatıcı. takvim.js yardımcılarını kullanır, ondan sonra yüklenir. |
| `apps/butce/` | Y Bütçe: harcama, kategori, aylık sınır. Tutarlar kuruş (tam sayı); aylar ayrı belgede. takvim.js yardımcılarını kullanır. |
| `apps/ders/` | Y Ders: haftalık program, devamsızlık, sınav notları ve ortalama. Tek belge; not sistemi varsayılmaz, kullanıcı seçer (1 en iyi olabilir). takvim.js yardımcılarını kullanır. |
| `apps/aliskanlik/` | Y Alışkanlık: günlük alışkanlıklar, işaretleme, üst üste gün, ay görünümü. İşaretler ay belgelerinde. takvim.js yardımcılarını ve `drgun`/`drh` stillerini kullanır. |
| `apps/notlar/` | Y Notlar: yazdıkça kaydedilen notlar, kontrol listesi (metnin içinde `☐`/`☑` satırları), bağlantılar, arama, renk, sabitleme, paylaşma. Kaydet düğmesi yok (`ynKaydet`: 3 sn durunca, ekrandan ya da uygulamadan çıkınca). Notlar `bolum/1–20` belgelerine sığdırılır (`ynYer`). takvim.js yardımcılarını kullanır. |
| `apps/kelime/` | Y Kelime: yabancı dilde kelime çalışma (Almanca, İngilizce, Fransızca, İspanyolca, İtalyanca, Boşnakça). `kelimeler.js` hazır kelimeler (**satır silinmez, araya eklenmez**: ilerleme satır sırasına bağlı), `kelime.js` aralıklı tekrar, kendi kelimelerin, telefonun kendi sesiyle dinleme. Cevaplar 5'erli yazılır (`kwYaz`). takvim.js yardımcılarını kullanır. |
| `tanitim/` | `manifest.webmanifest`'in kurulum penceresi görüntüleri (örnek veriyle) ve simge kısayollarının resimleri. |
| `sw.js` | Uygulama telefondaki kopyadan açılır, yeni sürüm arkadan iner ve sonraki açılışta gelir (`docs/otomasyon.md`). Dosya ekler/çıkarırsan `SHELL` listesini güncelle. |
| `firestore.rules` | Sadece bilinen yollara yazılabilir. Testler `tests/kurallar/` (`npm run test:kurallar`, Java). main'e girince köprü en geç 1 saatte yükler. |
| `tests/` | Playwright testleri, sahte Firebase (`firebase-stub.js`). `eski-telefon.spec.js` sadece `eski-android` profilinde çalışır (360 px, Android 10 Chrome, 4 kat yavaş işlemci, yavaş ağ); ESLint de uygulama kodunu ES2020'yle ve eski Chrome'da olmayan işlevler (`.at()`, `replaceAll`…) olmadan tutar. `gorsel.spec.js` ekran görüntüsü karşılaştırması (sadece Docker; bulutta önce `sudo dockerd &`; imaj sürümü `@playwright/test` ile aynı olmalı). |
| `tests/kullanici/` | Gerçek kullanıcı gibi deneme (`kullanici.spec.js`): `senaryo.js` hesap açmaktan başlayıp bütün uygulamaları kullanır (boş form, çift dokunma, geri tuşu, internetsiz, kapatıp açma), `rastgele.js` rastgele dokunur, `denetle.js` her adımda ekran bozuk mu bakar. Service worker açık, Firebase sahte ama kalıcı ve çevrimdışıyı bilir (`gercek`). Android ve iPhone motorunda (`iphone` projesi; WebKit kurulu değilse atlanır, CI'da hep çalışır). Yeni alt uygulamayı `senaryo.js`'e ekle; büyük değişiklikten sonra `node tests/kullanici/rastgele.js --kac 40` ile uzun arama yap. |
| `tests/telefon/` | Aynı kullanıcı denemesi GitHub'daki sanal Android telefonda, gerçek Chrome'da (`deneme.js`; dokunma, geri tuşu ve uçak modu telefonun kendisinden). Bilgisayarda çalışmaz (KVM gerekir); sonuç PR'daki "Sanal telefon" işinin günlüğünde. |
| `eslint.config.js` | ESLint; ortak adları `index.html` sırasıyla toplar, tanımsız adı yakalar. |
| Form ve panel | `js/core.js`: yeni kayıt formu `TASLAK[görünüm]` ile kaydolur (telefon Y'yi arkada kapatırsa yazılan geri gelir); ekranın üstünde açılan panel `katAc`/`katBirak` kullanır (geri tuşu önce onu kapatır). |
| Kullanım sayacı | `js/core.js` `kulSay`: açılan ekranlar ve kimlikli düğmeler sadece cihazda (`localStorage` `y-kullanim`) sayılır, Hesap › Kullanımım'da görünür. Hiçbir yere gönderilmez; buna sunucuya gönderme ekleme. |
| `degisiklikler/` | PR başına değişiklik notu; sürümü otomasyon verir. |

## Yeni alt uygulama eklemek
1. `apps/<ad>/<ad>.js` + `.css`. `js/core.js` `APPS`'e `{id, doc, name, desc, open, color, icon}` (alt koleksiyon varsa `subs`, `read`).
2. `firestore.rules`'a yazma kuralı + `tests/kurallar/` testi (önce ayrı PR; yüklenmesi 1 saati bulur, bkz. Çalışma şekli 5).
3. `index.html`'e (core ile main arası) ve `sw.js` `SHELL`'e ekle.
4. Uygulamanın kendi rengi: `APPS` `color` ve kendi `.css`'inde `#ekran{--acc;--on;--soft;--hd}` (açık + koyu; örnek `apps/takvim/takvim.css`); başlık bandı `.screen>header` ile kendiliğinden gelir. Kendi `.screen`'i altında `#v-<ad>` görünümleri; `SUBS.push({screen, views, open(h), start(uid), stop(), day?, today?, bos?})`; `bos()` hiç kayıt yoksa true (ana menüdeki "Hoş geldin" kartı).
5. Testleri `tests/` altına.

## Güvenlik — kesin kurallar
- Gizli bilgi (servis hesabı JSON'u, token, şifre) **asla** bu depoya girmez. Bu depo herkese açık.
- `FIREBASE_CONFIG`/`apiKey` ve `APPCHECK_SITE_KEY` gizli değildir; Google Cloud'da sitelere kısıtlı. Kısıtlamaları gevşetmeyi önerme. App Check sadece yapay zekâda zorunlu.
- Kullanıcıdan ya da veritabanından gelen her değer HTML'e `esc()` ya da `textContent` ile girer.
- Firebase compat SDK'sı (`index.html`) ve `js/ai.js` `AI_SDK` aynı sürümde (şu an 13.4.0).
- CSP sadece bu site, Firebase/Google, Open Food Facts ve OpenStreetMap'e izin verir. Yeni dış adres → CSP'ye ekle. Satır içi `<script>` ve `onclick=` yok.
- Erişim kontrolü `firestore.rules`'tadır; arayüz kontrolü güvenlik sayılmaz.
- Google Cloud / Firebase konsolunu buradan değiştiremezsin; kullanıcıya adım adım yaptır, ekran görüntüsüyle doğrulat, tahmin etme.

## Çalışma şekli
1. Her değişiklik ayrı dalda, PR ile `main`'e. `main`'e doğrudan push yok.
2. `npm test` (ESLint + testler) geçmeden PR açma; yeni davranışa test ekle. **Her** PR'dan önce (küçük, sadece CSS ya da belge de olsa; Recep 2026-12-23) farkını `/code-review low` ile incelet, veri/hesaplama değişiyorsa ya da fark 150 satırdan uzunsa `medium`; bulguları düzelt ya da neden yanlış alarm olduğunu yaz. Kendi kodunu kendin okumak bunun yerine geçmez. Araç gerçekten yoksa baştan sona oku (hata, `esc()`, bu kurallar) ve bunu açıkça yaz. PR'a "İnceleme: /code-review <düzey>, N bulgu, …" satırı ekle. CodeQL uyarısını düzelt ya da neden yanlış alarm olduğunu yaz. Ekran görüntüsü testi kırmızıysa: bilerek değiştirmediysen düzelt; bilerek değiştirdiysen `npm run ekran:guncelle`, görüntülere bak, PR'a ekle.
3. Arayüzü değiştirdiysen 390 px'te ekran görüntüsü alıp bak.
4. `APP_VERSION`'a ve `CHANGELOG.md`'ye **dokunma**; `degisiklikler/<dal-adı>.md` ekle (ilk satır `tür: büyük|özellik|düzeltme`, sonra `- ` ile Türkçe satırlar). "Sürüm" PR'ını elle **açma** (otomatik; bkz. `docs/otomasyon.md`).
5. **Otomatik birleştirme:** girişe, `.github/`'a ve köprüye/yedeğe **dokunmayan** ve mevcut veri biçimini **değiştirmeyen** PR'larda (görüntü/hesaplama `özellik`leri, `düzeltme`ler, yeni alt uygulama ve `firestore.rules`) Claude sormadan auto-merge açar: `gh api -X PUT repos/Elaziz623/y/pulls/<n>/ccr/auto_merge -f merge_method=merge`, ve bunu PR'da ve Recep'e söyler. Diğerleri (giriş, `.github/`, köprü/yedek, var olan veriyi silen ya da taşıyan) ve yeni alt uygulama dışındaki `büyük` tür Recep'in birleştirmesine kalır.
   - **`firestore.rules` ve yeni alt uygulama** (Recep 2026-12-23: "bundan sonra hep böyle yap"): kural ayrı PR'da, uygulamadan önce girer. Kural PR'ında `npm run test:kurallar` geçer, `/code-review medium` çalışır; kural kimseye başkasının verisini açmaz; var olan bir yolun kuralı değişiyorsa eski kayıtlar ve telefonda kalmış eski sürümün yazdıkları hâlâ kabul edilir (ikisinin de testi vardır; sağlanamıyorsa PR Recep'e kalır). Kuralın yüklendiğini görmeden uygulama PR'ında auto-merge açma: güncel `y-data/kurallar.json`'da `durum` `yuklendi` ya da `ayni` ve `sha`, kural PR'ının birleştirme commit'ini içeriyor (`git merge-base --is-ancestor <kural commit'i> <sha>`). Köprü saatte bir çalışır; `hata` ya da 2 saatten uzun `bekliyor` ise nedenini bul, uygulamayı birleştirme.
   - **Yeni isteğe bağlı veri alanı** (Recep 2026-12-18): sadece yeni alan *ekleyen* PR'lar da buna dahildir; şartlar: mevcut alan silinmez, adı/anlamı değişmez, taşıma (migration) yok, alan yoksa (eski kayıt) uygulama varsayılanla çalışır ve bunun testi var. Alan için `firestore.rules` değişikliği gerekiyorsa yukarıdaki sıra geçerli (önce kural, ayrı PR).
   - **Otomatik geliştirmede** küçük işler bitince Claude sıradaki büyük işi kendisi seçer, kart açmaz; büyük işi tek PR'lık adımlara böler. Yukarıdaki sınırlar aynen geçerli. Tek istisna Recep'in seçimidir: uygulamanın genel görünümünü baştan değiştiren tema (bkz. "Öncelikler" 5). Yeni alt uygulama için sorulmaz ("Öncelikler" 6).
   - **Yayından sonra canlı kontrol** (Recep 2026-12-22): birleştirdiğin ya da otomatik birleşen her PR'dan sonra `node scripts/canli-kontrol.js --bekle 9` çalıştır (ayrıntı `docs/otomasyon.md`). Sorun çıkarsa ilk iş odur; sonucu mesajında tek satırla söyle, çalıştıramadıysan onu yaz.
6. PR açıklaması: ne, neden, nasıl test edildi, kullanıcının yapacağı bir şey var mı.
7. Büyük ya da geri dönüşü zor değişikliklerden önce (mevcut veri biçimini değiştirmek, giriş sistemi) kullanıcıya sor ve yedek dal aç; 5'teki yeni isteğe bağlı alan bunun dışındadır. Veri biçimi değişirse eski kayıtlar okunabilmeli (bkz. `docs/veri-modeli.md`).

## Öncelikler ve tur düzeni (Recep 2026-12-18, 5 ve 6: 2026-12-22, 3, 6 ve 7–10: 2026-12-23)
Otomatik geliştirmede, günlük görevde ve her uzun işte:
1. **Önce hata kaydı.** Tur başında `y-data/hatalar/<YYYY-AA>.json` (bu ay ve geçen ay) ile `y-data/reports/`'u oku. Son turdan beri yeni ve güncel sürüme ait bir hata varsa turun ilk işi onu düzeltmektir. (Sürümden hemen sonra çıkan "null addEventListener"/"before initialization" kayıtları eski index.html + yeni JS karışımıdır; yeni hata sayma.)
2. **Yeni düğmeden önce cila.** Var olan ekranları sadeleştirmek, hızlandırmak, tutarlı hale getirmek, kafa karıştıran metni düzeltmek yeni özellikten önce gelir. Her 3 PR'dan en az 2'si cila ya da düzeltme olsun; yeni özellik eklemeden önce aynı işi yapan bir şey var mı diye bak. Aday bulmak için `node scripts/ekran-tara.js` çalıştır ve görüntülere bak: boş test ekranlarında görünmeyen sorunlar (çok uzun ekran, küçük düğme) dolu veride çıkar.
3. **Genel kullanıcıyı esas al.** Y herkese açık olma hedefiyle geliştirilir; Recep'in bir ekranı kullanıp kullanmaması iş seçme ölçütü değildir, kullanım sayacını ondan isteme. İş seçerken şuna bak: ilk kez açan biri anlıyor mu, çoğu kişinin en sık yapacağı iş kısa mı, benzer uygulamalarda en çok sevilen ya da şikâyet edilen şey ne (`y-data/rakipler.md`), dolu veride ekran nasıl (`ekran-tara.js`).
4. **Tur sonu eksikler raporu.** Her turun mesajı kısa bir "Yapamadıklarım / eksikler" satırıyla biter: denenemeyen (ör. gerçek telefonda denemedim), bilinmeyen, atlanan ya da riskli kalan şey. Yoksa "Eksik yok" yaz.
5. **Tema da iştir.** Genel görünüm (renk, yazı, boşluk, kart/düğme/simge biçimi, geçişler, üç uygulamanın ortak dili) cila sayılır ve düzenli ele alınır: otomatik geliştirmede her 5 PR'dan en az 1'i (çalışmalar arasında say, `y-data/oneriler.md`'deki `[tema]` satırlarına bak), günlük görevde haftada en az 1 iş. Tek tek ekrana değil, bütüne bak; ortak stilleri `css/app.css`'te düzelt, açık ve koyu temayı birlikte kontrol et.
   - Seçilmiş görünümü iyileştiren küçük adımlar sormadan yapılır (Çalışma şekli 5).
   - Görünümü baştan değiştiren iş (yeni ana renk, yeni yazı tipi, yeni düzen): önce 2-3 örnek ekran görüntüsü göster, Recep seçsin, sonra adım adım üç uygulamaya uygula. Seçim beklerken tema dışı işle devam et.
6. **Yeni uygulama, sormadan.** Yeni alt uygulamayı Claude seçer ve yapar; Recep'e sorulmaz, cevap beklenmez (Recep 2026-12-23). Çok kişinin işine yarayan, ücretsiz planda çalışan bir şey seç. Aynı anda tek yeni uygulama yapılır; sıklık: otomatik geliştirmede çalışma başına, günlük görevde 2 haftada en fazla bir yeni uygulamaya başla. Önce `y-data/oneriler.md`'ye bak (reddedileni yapma) ve oraya `[yeni uygulama]: <ad> — yapılıyor` yaz, bitince güncelle.
   - "Yeni alt uygulama eklemek" adımlarını tek PR'lık parçalara böl; 2. maddedeki cila oranına sayılmaz. Kural ve uygulama PR'larını Claude birleştirir (Çalışma şekli 5: önce kural, yüklendiğini gör, sonra uygulama); kuralın yüklenmesini beklerken listedeki diğer işle devam et. Uygulama yayına girince mesajda ne işe yaradığını, ilk sürümde ne olduğunu ve hangi yeni veriyi kaydettiğini yaz.
7. **Bir PR, bir ekran.** Seçtiğin ekranın bütün eksiklerini (uzunluk, küçük düğme, taşma, tutarsızlık, metin) önce listele, hepsini aynı PR'da bitir; aynı ekrana sonraki turda parça parça dönme. Aynı davranış başka ekranda da varsa onu da aynı PR'a al. Sonraki iş başka bir uygulamadan olsun (son satırlar için `y-data/oneriler.md`'ye bak). İstisna: hata düzeltmesi ve bütün uygulamalara yayılan tema işi. Tek PR için fazla büyükse adımlara böl ve kalanını listeye yaz.
8. **Sıralı iş listesi.** İşi `/mnt/project-files/oneri-sistemi/is-listesi.md` dosyasından yukarıdan aşağıya seç (hata, 1. madde, her zaman önce gelir; 2, 3, 5 ve 7'ye uymuyorsa sıradaki uygun işe geç). Yapmadan önce işin hâlâ gerekli olduğunu koda bakıp doğrula. Biten işi listeden sil, her PR'ı `y-data/oneriler.md`'ye yaz (otomatik geliştirmede de). 5'in altına düşerse 5–10 işe tamamla. Recep iş ekler, siler ya da sıra değiştirirse aynısını yap; sildiği işi yeniden ekleme.
9. **Günde/çalışmada tek mesaj, iş bitince.** PR açılınca mesaj atma, ilerlemeyi yapılacaklar kartında göster. PR birleşip canlı kontrol bitince tek mesaj yaz: ne değişti, uygulamada nereye bakılacak, canlı kontrol sonucu, eksikler. Birleşince kapandığı için önizleme bağlantısı koyma. İstisna: Recep'in birleştirmesi, seçmesi ya da cevaplaması gereken bir şey varsa hemen yaz (o zaman önizleme bağlantısıyla).
10. **Otomatik geliştirmede en fazla 3 PR.** Her başlatmada 3 PR birleşince (Sürüm PR'ları ve bu çalışmanın bozduğu bir şeyin düzeltmesi sayılmaz) tek özet yazıp dur; büyük iş yarım kaldıysa kalan adımları listeye yaz. Recep yeniden "başlat" demeden devam etme. Recep o çalışma için başka bir sayı söylerse o geçerlidir.

## Komutlar
```
npm install && npx playwright install chromium   # ilk kez
npm test                  # ESLint + tüm testler
node scripts/ekran-tara.js   # tüm ekranlar örnek veriyle: uzunluk, küçük düğme, taşma (cila adayı bulmak için)
npm run test:gorsel       # ekran görüntüsü testi (Docker)
npm run ekran:guncelle    # ekran örneklerini yenile (Docker)
node scripts/canli-kontrol.js --bekle 9   # yayından sonra canlı siteyi kontrol et
python3 -m http.server 4173
```
Yerelde gerçek Firebase'e giriş çalışmaz (API anahtarı yayın sitelerine kısıtlı); davranışı testlerle doğrula, son kontrolü kullanıcı telefonda yapar.
