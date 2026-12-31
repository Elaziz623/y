# Y — çalışma kuralları

Bu dosya, bu depoda çalışan Claude (ve insanlar) için. Değişiklik yapmadan önce baştan sona oku. Ayrıntılar `docs/` altında; **işin dokunuyorsa okumak zorunlu, dokunmuyorsa okuma**:
- `docs/dosyalar.md`: her dosyanın ne yaptığı ve kuralları. **Dosyayı değiştirmeden önce sadece onun satırını** (`grep -n "apps/butce" docs/dosyalar.md`).
- `docs/veri-modeli.md`: Firestore yolları, alanlar, biçim kuralları. **Veriyi okuyan/yazan koda, `firestore.rules`'a ya da köprüye dokunmadan önce.**
- `docs/yeni-uygulama.md`: yeni alt uygulama adımları, kural → uygulama birleştirme sırası. **Yeni alt uygulamadan ya da `firestore.rules`'a dokunmadan önce.**
- `docs/tur-duzeni.md`: iş seçme, tema, tek mesaj, PR sayısı. **Otomatik geliştirme, günlük görev ve her uzun işten önce.**
- `docs/otomasyon.md`: GitHub Actions, sürüm verme, kural yayını, PR önizleme. **`.github/`'a dokunmadan önce.**

## Proje
- **Y**: Recep'in (GitHub: Elaziz623) geliştirdiği, telefona kurulan bir PWA uygulama rafı. **Hedef: herkese açık bir uygulama** (Recep 2026-12-23); işi Recep'in kendi kullanımına göre değil, uygulamayı ilk kez açan biri dahil genel kullanıcıya göre seç. E-posta + şifreyle giriş, her kullanıcının kendi verisi. Alt uygulamalar: **Y Fit** (kodda `cut-plani`/`cutplan`), **Y Takvim**, **Y Anımsatıcı**, **Y Bütçe**, **Y Ders**, **Y Alışkanlık**, **Y Notlar**, **Y Kelime**.
- Depolar: `Elaziz623/y` (bu depo, herkese açık) ve `Elaziz623/y-data` (özel: köprü, yedekler, bildirimler).
- Yayın: https://elaziz623.github.io/y/ (`main`'e giren her şey birkaç dakikada herkesin telefonuna gider). Her PR https://elaziz623.github.io/y/onizleme/pr-<numara>/ adresinde yayınlanır; **gerçek hesap ve veriyle** çalışır. PR açıklamasına önizleme adresini ve telefonda neyin denenmesi gerektiğini yaz.
- Kullanıcı Türkçe konuşur. Arayüz metinleri Türkçe, sade ve kısa.

## Dosyalar
Klasik `<script>`'ler `index.html` sırasıyla yüklenir; üst düzey `const/let` adları dosyalar arasında ortaktır (ad çakışmasına dikkat). Modül ve derleme adımı yok. Çekirdek `js/`, `css/`; her alt uygulama `apps/<ad>/` (kod + stil); hepsi `apps/takvim/takvim.js` yardımcılarını kullanabilir. Bütün ekranların HTML'i `index.html`'de. Ayrıntı: `docs/dosyalar.md`. Her işte geçerli olanlar:
- Kullanıcının gördüğü her yeni metin kodda `T('…')` ya da ``T`… ${x} …` `` ile yazılır, çevirisi üç sözlüğe de (`js/dil/`) eklenir (`node scripts/dil-tara.js`). `index.html` metinleri kendiliğinden çevrilir; cümlenin içinde etiket varsa `data-t` koy. Kullanıcının yazdığı şey `T`'den geçmez. Saklanan hazır adlar veride Türkçe kalır.
- Renkler `css/app.css` `:root`'ta; açık ve koyu tema birlikte çalışmalı.
- Dosya ekler/çıkarırsan `sw.js` `SHELL` listesini güncelle (`apps/kelime/diller/` hariç: seçilince iner).
- Saklanan veri, dış adres ya da yedek süresi değişirse `gizlilik.html`'i de güncelle.
- Yeni kayıt formu `TASLAK[görünüm]` ile kaydolur; ekranın üstünde açılan panel `katAc`/`katBirak` kullanır.
- `apps/kelime/kelimeler.js`: satır silinmez, araya eklenmez.
- Kullanım sayacı (`kulSay`) sadece cihazda kalır; sunucuya gönderme ekleme.
- Kod eski Chrome'da da çalışmalı (ES2020; `.at()`, `replaceAll` yok; ESLint yakalar). Yeni alt uygulamayı `tests/kullanici/senaryo.js`'e ekle; büyük değişiklikten sonra `node tests/kullanici/rastgele.js --kac 40`.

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
2. `npm test` (ESLint + testler) geçmeden PR açma; yeni davranışa test ekle. **Testleri sıkı tut** (Recep 2026-12-30): `docs/tur-duzeni.md` "Sıkı test". **Her** PR'dan önce (küçük, sadece CSS ya da belge de olsa; Recep 2026-12-23) farkını `/code-review low` ile incelet, veri/hesaplama değişiyorsa ya da fark 150 satırdan uzunsa `medium`; bulguları düzelt ya da neden yanlış alarm olduğunu yaz. Kendi kodunu kendin okumak bunun yerine geçmez. Araç gerçekten yoksa baştan sona oku (hata, `esc()`, bu kurallar) ve bunu açıkça yaz. PR'a "İnceleme: /code-review <düzey>, N bulgu, …" satırı ekle. CodeQL uyarısını düzelt ya da neden yanlış alarm olduğunu yaz. Ekran görüntüsü testi kırmızıysa: bilerek değiştirmediysen düzelt; bilerek değiştirdiysen `npm run ekran:guncelle`, görüntülere bak, PR'a ekle.
3. Arayüzü değiştirdiysen 390 px'te ekran görüntüsü alıp bak.
4. `APP_VERSION`'a ve `CHANGELOG.md`'ye **dokunma**; `degisiklikler/<dal-adı>.md` ekle (ilk satır `tür: büyük|özellik|düzeltme`, sonra `- ` ile Türkçe satırlar). "Sürüm" PR'ını elle **açma** (otomatik; bkz. `docs/otomasyon.md`).
5. **Otomatik birleştirme:** girişe, `.github/`'a ve köprüye/yedeğe **dokunmayan** ve mevcut veri biçimini **değiştirmeyen** PR'larda (görüntü/hesaplama `özellik`leri, `düzeltme`ler, yeni alt uygulama ve `firestore.rules`) Claude sormadan auto-merge açar (**telefon testi geçmeden yayın yok**, Recep 2026-12-30: `playwright` ve "Sanal telefon" işi `android` `main`'in zorunlu denetimleridir, GitHub ikisi de yeşil olmadan birleştirmez): `gh api -X PUT repos/Elaziz623/y/pulls/<n>/ccr/auto_merge -f merge_method=merge`, ve bunu PR'da ve Recep'e söyler. Diğerleri (giriş, `.github/`, köprü/yedek, var olan veriyi silen ya da taşıyan) ve yeni alt uygulama dışındaki `büyük` tür Recep'in birleştirmesine kalır.
   - **`firestore.rules` ve yeni alt uygulama:** kural ayrı PR'da, önce girer; yüklendiğini görmeden uygulama PR'ında auto-merge açma. Şartlar: `docs/yeni-uygulama.md`.
   - **Yeni isteğe bağlı veri alanı** (Recep 2026-12-18): sadece yeni alan *ekleyen* PR'lar da buna dahildir; şartlar: mevcut alan silinmez, adı/anlamı değişmez, taşıma (migration) yok, alan yoksa (eski kayıt) uygulama varsayılanla çalışır ve bunun testi var. Alan için `firestore.rules` değişikliği gerekiyorsa yukarıdaki sıra geçerli (önce kural, ayrı PR).
   - **Yayından sonra canlı kontrol** (Recep 2026-12-22): birleştirdiğin ya da otomatik birleşen her PR'dan sonra `node scripts/canli-kontrol.js --bekle 9` çalıştır (ayrıntı `docs/otomasyon.md`). Sorun çıkarsa ilk iş odur; sonucu mesajında tek satırla söyle, çalıştıramadıysan onu yaz.
6. PR açıklaması: ne, neden, nasıl test edildi, kullanıcının yapacağı bir şey var mı.
7. Büyük ya da geri dönüşü zor değişikliklerden önce (mevcut veri biçimini değiştirmek, giriş sistemi) kullanıcıya sor ve yedek dal aç; 5'teki yeni isteğe bağlı alan bunun dışındadır. Veri biçimi değişirse eski kayıtlar okunabilmeli (bkz. `docs/veri-modeli.md`).

## Öncelikler
Otomatik geliştirme, günlük görev ve her uzun iş: önce `docs/tur-duzeni.md`'yi oku. Görünümü baştan değiştiren iş her zaman Recep'in seçimidir (önce 2-3 örnek görüntü).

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
