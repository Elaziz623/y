# Y — çalışma kuralları

Bu dosya, bu depoda çalışan Claude (ve insanlar) için. Değişiklik yapmadan önce baştan sona oku. Ayrıntılar `docs/` altında; sadece işin onlara dokunuyorsa oku:
- `docs/veri-modeli.md`: Firestore yolları, alanlar, biçim kuralları. **Veriyi okuyan/yazan koda, `firestore.rules`'a ya da köprüye dokunmadan önce.**
- `docs/otomasyon.md`: GitHub Actions, sürüm verme, kural yayını, PR önizleme. **`.github/`'a dokunmadan önce.**

## Proje
- **Y**: Recep'in (GitHub: Elaziz623) kişisel uygulama rafı, telefona kurulan bir PWA. E-posta + şifreyle giriş, her kullanıcının kendi verisi. Alt uygulamalar: **Y Fit** (kodda `cut-plani`/`cutplan`), **Y Takvim**, **Y Anımsatıcı**, **Y Bütçe**.
- Depolar: `Elaziz623/y` (bu depo, herkese açık) ve `Elaziz623/y-data` (özel: köprü, yedekler, bildirimler).
- Yayın: https://elaziz623.github.io/y/ (`main`'e giren her şey birkaç dakikada herkesin telefonuna gider). Her PR https://elaziz623.github.io/y/onizleme/pr-<numara>/ adresinde yayınlanır; **gerçek hesap ve veriyle** çalışır. PR açıklamasına önizleme adresini ve telefonda neyin denenmesi gerektiğini yaz.
- Kullanıcı Türkçe konuşur. Arayüz metinleri Türkçe, sade ve kısa.

## Dosyalar
Klasik `<script>`'ler `index.html` sırasıyla yüklenir (hata → core → ai → apps/cut-plani/* → takvim → animsatici → butce → main); üst düzey `const/let` adları dosyalar arasında ortaktır (ad çakışmasına dikkat). Modül ve derleme adımı yok. Çekirdek `js/`, `css/`; her alt uygulama `apps/<ad>/` (kod + stil).

| Dosya | Ne yapar |
| --- | --- |
| `index.html` | Tüm ekranların HTML'i (`#home`, `#s-hesap`, `#cut`, `#tk`, `#an`, `#bt`…; görünümler `#v-<ad>`), CSP. |
| `css/app.css` | Çekirdek stiller; renkler `:root`'ta. Açık ve koyu tema birlikte çalışmalı. |
| `js/core.js` | `APP_VERSION`, Firebase ayarı, `$`/`esc`, `APPS` rafı, `SUBS` kaydı, `route`, giriş/kayıt, hesap silme, ana menü "Bugün" kartı. |
| `js/hata.js` | Uygulama içi hata kaydı → `errors/`. Core'dan önce yüklenir. |
| `js/tema.js` | Görünüm (Sistem/Açık/Koyu), `<head>`'de yüklenir. |
| `js/ai.js` | Firebase AI Logic (modüler SDK, ilk kullanımda yüklenir), `AI_MODELS` sırayla denenir, App Check. |
| `js/main.js` | Başlatma: oturum dinleyicisi, service worker. |
| `apps/cut-plani/` | Y Fit: `cut.js` (veri `S`, antrenman, kilo, plan, geçmiş), `food.js` (Beslenme, barkod: Open Food Facts), `hafta.js` (yapay zekâ haftalık plan), `vucut.js` (su, uyku, ölçü; fotoğraflar sadece cihazda, IndexedDB), `program.js` (program oluşturma, `EXL`). |
| `apps/takvim/` | Y Takvim. Harita Leaflet + OpenStreetMap; Nominatim araması sadece düğmeyle, en fazla saniyede 1. |
| `apps/animsatici/` | Y Anımsatıcı. takvim.js yardımcılarını kullanır, ondan sonra yüklenir. |
| `apps/butce/` | Y Bütçe: harcama, kategori, aylık sınır. Tutarlar kuruş (tam sayı); aylar ayrı belgede. takvim.js yardımcılarını kullanır. |
| `sw.js` | Çevrimdışı önbellek. Dosya ekler/çıkarırsan `SHELL` listesini ve `C` sürümünü güncelle. |
| `firestore.rules` | Sadece bilinen yollara yazılabilir. Testler `tests/kurallar/` (`npm run test:kurallar`, Java). main'e girince köprü en geç 1 saatte yükler. |
| `tests/` | Playwright testleri, sahte Firebase (`firebase-stub.js`). `eski-telefon.spec.js` sadece `eski-android` profilinde çalışır (360 px, Android 10 Chrome, 4 kat yavaş işlemci, yavaş ağ); ESLint de uygulama kodunu ES2020'yle ve eski Chrome'da olmayan işlevler (`.at()`, `replaceAll`…) olmadan tutar. `gorsel.spec.js` ekran görüntüsü karşılaştırması (sadece Docker; bulutta önce `sudo dockerd &`; imaj sürümü `@playwright/test` ile aynı olmalı). |
| `eslint.config.js` | ESLint; ortak adları `index.html` sırasıyla toplar, tanımsız adı yakalar. |
| Kullanım sayacı | `js/core.js` `kulSay`: açılan ekranlar ve kimlikli düğmeler sadece cihazda (`localStorage` `y-kullanim`) sayılır, Hesap › Kullanımım'da görünür. Hiçbir yere gönderilmez; buna sunucuya gönderme ekleme. |
| `degisiklikler/` | PR başına değişiklik notu; sürümü otomasyon verir. |

## Yeni alt uygulama eklemek
1. `apps/<ad>/<ad>.js` + `.css`. `js/core.js` `APPS`'e `{id, doc, name, desc, open, color, icon}` (alt koleksiyon varsa `subs`, `read`).
2. `firestore.rules`'a yazma kuralı + `tests/kurallar/` testi (kurallar 1 saate kadar gecikir; gerekirse önce ayrı PR).
3. `index.html`'e (core ile main arası) ve `sw.js` `SHELL`'e ekle, `C`'yi artır.
4. Uygulamanın kendi rengi: `APPS` `color` ve kendi `.css`'inde `#ekran{--acc;--on;--soft;--hd}` (açık + koyu; örnek `apps/takvim/takvim.css`); başlık bandı için seçiciyi `css/app.css`'teki `#cut header,#tk header…` listesine ekle. Kendi `.screen`'i altında `#v-<ad>` görünümleri; `SUBS.push({screen, views, open(h), start(uid), stop(), day?, today?})`.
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
2. `npm test` (ESLint + testler) geçmeden PR açma; yeni davranışa test ekle. PR'dan önce farkını `/code-review` ile incele (yoksa baştan sona oku: hata, `esc()`, bu kurallar), PR'a "İnceleme:" satırı yaz. CodeQL uyarısını düzelt ya da neden yanlış alarm olduğunu yaz. Ekran görüntüsü testi kırmızıysa: bilerek değiştirmediysen düzelt; bilerek değiştirdiysen `npm run ekran:guncelle`, görüntülere bak, PR'a ekle.
3. Arayüzü değiştirdiysen 390 px'te ekran görüntüsü alıp bak.
4. `APP_VERSION`'a ve `CHANGELOG.md`'ye **dokunma**; `degisiklikler/<dal-adı>.md` ekle (ilk satır `tür: büyük|özellik|düzeltme`, sonra `- ` ile Türkçe satırlar). "Sürüm" PR'ını elle **açma** (otomatik; bkz. `docs/otomasyon.md`).
5. **Otomatik birleştirme:** girişe, `firestore.rules`'a, `.github/`'a ve köprüye/yedeğe **dokunmayan** ve mevcut veri biçimini **değiştirmeyen** PR'larda (görüntü/hesaplama `özellik`leri ve `düzeltme`ler) Claude sormadan auto-merge açar: `gh api -X PUT repos/Elaziz623/y/pulls/<n>/ccr/auto_merge -f merge_method=merge`, ve bunu PR'da ve Recep'e söyler. Diğerleri ve `büyük` tür Recep'in birleştirmesine kalır.
   - **Yeni isteğe bağlı veri alanı** (Recep 2026-12-18): sadece yeni alan *ekleyen* PR'lar da buna dahildir; şartlar: mevcut alan silinmez, adı/anlamı değişmez, taşıma (migration) yok, alan yoksa (eski kayıt) uygulama varsayılanla çalışır ve bunun testi var. Alan için `firestore.rules` değişikliği gerekiyorsa o kısım Recep'e kalır (ayrı PR).
   - **Otomatik geliştirmede** küçük işler bitince Claude sıradaki büyük işi kendisi seçer, kart açmaz; büyük işi tek PR'lık adımlara böler. Yukarıdaki sınırlar aynen geçerli. İki istisna Recep'in seçimidir: yeni alt uygulama ve uygulamanın genel görünümünü değiştiren tema (bkz. "Öncelikler" 5 ve 6).
   - **Yayından sonra canlı kontrol** (Recep 2026-12-22): birleştirdiğin ya da otomatik birleşen her PR'dan sonra `node scripts/canli-kontrol.js --bekle 9` çalıştır (ayrıntı `docs/otomasyon.md`). Sorun çıkarsa ilk iş odur; sonucu mesajında tek satırla söyle, çalıştıramadıysan onu yaz.
6. PR açıklaması: ne, neden, nasıl test edildi, kullanıcının yapacağı bir şey var mı.
7. Büyük ya da geri dönüşü zor değişikliklerden önce (mevcut veri biçimini değiştirmek, giriş sistemi) kullanıcıya sor ve yedek dal aç; 5'teki yeni isteğe bağlı alan bunun dışındadır. Veri biçimi değişirse eski kayıtlar okunabilmeli (bkz. `docs/veri-modeli.md`).

## Öncelikler ve tur düzeni (Recep 2026-12-18, 5 ve 6: 2026-12-22)
Otomatik geliştirmede, günlük görevde ve her uzun işte:
1. **Önce hata kaydı.** Tur başında `y-data/hatalar/<YYYY-AA>.json` (bu ay ve geçen ay) ile `y-data/reports/`'u oku. Son turdan beri yeni ve güncel sürüme ait bir hata varsa turun ilk işi onu düzeltmektir. (Sürümden hemen sonra çıkan "null addEventListener"/"before initialization" kayıtları eski index.html + yeni JS karışımıdır; yeni hata sayma.)
2. **Yeni düğmeden önce cila.** Var olan ekranları sadeleştirmek, hızlandırmak, tutarlı hale getirmek, kafa karıştıran metni düzeltmek yeni özellikten önce gelir. Her 3 PR'dan en az 2'si cila ya da düzeltme olsun; yeni özellik eklemeden önce aynı işi yapan bir şey var mı diye bak. Aday bulmak için `node scripts/ekran-tara.js` çalıştır ve görüntülere bak: boş test ekranlarında görünmeyen sorunlar (çok uzun ekran, küçük düğme) dolu veride çıkar.
3. **Kullanımı esas al.** Recep Hesap › Kullanımım › Kopyala ile sayacını paylaşırsa `y-data/kullanim.md`'ye tarihle kaydet (eskisinin üstüne yaz, 4 KB altı). İş seçerken çok kullanılan ekranlara öncelik ver; hiç açılmayan ekrana yeni özellik ekleme, sadeleştirmeyi ya da kaldırmayı öner.
4. **Tur sonu eksikler raporu.** Her turun (ve otomatik geliştirmede her PR'ın) mesajı kısa bir "Yapamadıklarım / eksikler" satırıyla biter: denenemeyen (ör. gerçek telefonda denemedim), bilinmeyen, atlanan ya da riskli kalan şey. Yoksa "Eksik yok" yaz.
5. **Tema da iştir.** Genel görünüm (renk, yazı, boşluk, kart/düğme/simge biçimi, geçişler, üç uygulamanın ortak dili) cila sayılır ve düzenli ele alınır: otomatik geliştirmede her 5 PR'dan en az 1'i, günlük görevde haftada en az 1 iş. Tek tek ekrana değil, bütüne bak; ortak stilleri `css/app.css`'te düzelt, açık ve koyu temayı birlikte kontrol et.
   - Seçilmiş görünümü iyileştiren küçük adımlar sormadan yapılır (Çalışma şekli 5).
   - Görünümü baştan değiştiren iş (yeni ana renk, yeni yazı tipi, yeni düzen): önce 2-3 örnek ekran görüntüsü göster, Recep seçsin, sonra adım adım üç uygulamaya uygula. Seçim beklerken tema dışı işle devam et.
6. **Düzenli yeni uygulama önerisi.** Otomatik geliştirmede her çalışmada bir kez, günlük görevde 2 haftada bir, tek bir yeni alt uygulama öner: ne işe yarar, ilk sürümde ne olur (2-3 madde), hangi yeni veri/kural gerekir. Önce `y-data/oneriler.md`'ye bak ve öneriyi oraya `[yeni uygulama]` diye yaz: cevap bekleyen öneri ya da yapımı süren yeni uygulama varken yenisini önerme, reddedileni tekrarlama.
   - Recep "evet" demeden yapmaya başlama: yeni uygulama `firestore.rules` ve yeni veri kaydı gerektirir. Evet derse "Yeni alt uygulama eklemek" adımlarını tek PR'lık parçalara böl; kural ve yeni veri kaydı içeren PR'ları Recep birleştirir.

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
