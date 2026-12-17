# Y — çalışma kuralları

Bu dosya, bu depoda çalışan Claude (ve insanlar) için. Değişiklik yapmadan önce baştan sona oku.

## Proje
- **Y**: Recep'in (GitHub: Elaziz623) kişisel uygulama rafı. Telefona kurulan bir PWA. E-posta + şifreyle giriş, her kullanıcının kendi verisi. Projenin adı Y'dir; alt uygulamaları: **Y Fit** (eski adı Cut Planı), **Y Takvim** ve **Y Anımsatıcı**.
- Depolar: `Elaziz623/y` (bu depo, herkese açık) ve `Elaziz623/y-data` (özel: köprü, yedekler, bildirimler). Eski adları `cut-plani` / `cut-plani-data`.
- Yayın adresi: https://elaziz623.github.io/y/ (GitHub Pages; `main`'i `.github/workflows/yayin.yml` yayınlar, Pages kaynağı "GitHub Actions"; eski adres /cut-plani/ artık çalışmaz). `main`'e giren her şey birkaç dakika içinde herkesin telefonuna gider.
- **PR önizleme:** bu depodan açılan her PR https://elaziz623.github.io/y/onizleme/pr-<numara>/ adresinde yayınlanır (workflow PR'a adresi yorum olarak yazar). Aynı alan adı olduğu için giriş çalışır ama **gerçek hesap ve gerçek veriyle** çalışır; veri biçimini değiştiren PR'ları önizlemede misafir hesabıyla dene. PR açıklamasına önizleme adresini ve telefonda neyin denenmesi gerektiğini yaz.
- Kullanıcı Türkçe konuşur. Arayüzdeki tüm metinler Türkçe, sade ve kısa.

## Dosyalar
| Dosya | Ne yapar |
| --- | --- |
| `index.html` | Tüm ekranların HTML'i. Ekranlar: `#splash`, `#auth`, `#verify`, `#home`, `#s-hesap`, `#cut` (içinde görünümler `#v-bugun`, `#v-kilo` (sekme adı Vücut), `#v-menu`, `#v-plan`, `#v-ayarlar`, `#v-program`, `#v-gecmis` (Antrenman geçmişi, `cut.js` `renderGecmis`)), `#tk` (Y Takvim: `#v-takvim`, `#v-tkliste`, `#v-etkinlik`, `#v-tkayar`), `#an` (Y Anımsatıcı: `#v-animsatici` listeler, `#v-anliste`, `#v-anform`, `#v-anlform`). |
| `css/app.css` | Y çekirdeğinin stilleri (giriş, ana menü, hesap, ortak bileşenler). Renkler `:root` değişkenlerinde (`--acc` mor vurgu). Açık ve koyu tema birlikte çalışmalı. |
| `js/core.js` | `APP_VERSION`, Firebase ayarı, yardımcılar (`$`, `esc`), `APPS` uygulama rafı, `SUBS` alt uygulama ekran kaydı, yönlendirme (`route`), giriş/kayıt, e-posta doğrulama, hesap silme. |
| `apps/cut-plani/cut.js` | Alt uygulama Y Fit: veri (`S`), varsayılan plan (`DEF`, `W`), antrenman, kilo, plan ve plan ayarları. |
| `apps/cut-plani/food.js` | Y Fit › Beslenme sekmesi (`#v-menu`): günlük, hızlı ekleme (önceki günü kopyala, son yediklerin; `renderQuick`), Yemeklerim, elle giriş, barkod (Open Food Facts), yapay zeka arayüzü. |
| `apps/cut-plani/hafta.js` | Y Fit › Beslenme › Haftalık plan (`#v-hafta`): yapay zekâ (`aiHafta`) ile 7 günlük menü ve market listesi; `S.hplan`'da 7 gün saklanır, dönemde 1 kez yeniden hazırlanabilir. Bugünkü öğünler "Bugün ne yesem?"de de çıkar. |
| `apps/cut-plani/vucut.js` | Y Fit › su (Beslenme'de, seçili gün), uyku, vücut ölçüleri ve ilerleme fotoğrafları (Vücut sekmesi, `#v-kilo`). Fotoğraflar sadece cihazda (IndexedDB). |
| `apps/cut-plani/program.js` | Y Fit › Program oluştur (`#v-program`): hareket kütüphanesi (`EXL`), hazır programlar, sorular, kural tabanlı `progBuild()` (internetsiz), yapay zeka ile düzenleme (`aiProgram`). Çıktı mevcut `workouts`/`days` biçimindedir. |
| `js/ai.js` | Yapay zeka: Firebase AI Logic modüler SDK'sını (13.4.0) ilk kullanımda yükler; `AI_MODELS` (sırayla denenir), `aiEstimate()` (yemek), `aiProgram()` (antrenman programı), `aiErrMsg()`. |
| `apps/cut-plani/cut-plani.css` | Y Fit stilleri. |
| `apps/takvim/takvim.js`, `takvim.css` | Alt uygulama Y Takvim: ay/liste/arama, etkinlikler (çok günlü, gelişmiş tekrar, "sadece bu/sonrakiler/tümü", hatırlatma, konum), resmi tatiller (TR, BA), `.ics` dışa/içe aktarma, ayarlar (`#v-tkayar`), haritadan konum seçme (Leaflet `apps/takvim/leaflet/`, OpenStreetMap döşemeleri, Nominatim arama; ücretsiz, arama sadece düğmeyle ve en fazla saniyede 1), o günün Y Fit özeti (sadece okur); Y Fit › Antrenman'da seçili günün etkinlik kartı (`tkWorkout`, `#wTk`). |
| `apps/animsatici/animsatici.js`, `animsatici.css` | Alt uygulama Y Anımsatıcı: akıllı listeler (Bugün, Planlı, Tümü, Bayraklı, Tamamlanan), kendi listeler, hızlı ekleme, gün/saat/tekrar/bayrak/öncelik/not/alt görev, tekrarlanan tamamlanınca sonraki güne geçer, arama, Y açıkken bildirim (`anTick`), `.ics` ile telefon takvimine (takvim.js `tkIcs`). Tekrar kuralı ve tarih yardımcıları takvim.js'ten (`tkIsStart`, `tkOk`…), o yüzden ondan sonra yüklenir. Form sınıflarının bir kısmı takvim.css'ten. |
| `js/tema.js` | Görünüm seçimi (Hesap › Görünüm: Sistem/Açık/Koyu): `localStorage` `y-tema` → `<html data-theme>`. Cihaza özel, `<head>`'de yüklenir (ilk boyamadan önce). Seçim düğmeleri `core.js` `temaRender`. |
| `js/hata.js` | Uygulama içi hata kaydı (yakalanmayan hatalar → `errors/`, kişisel veri temizlenir). `core.js`'ten önce yüklenir. |
| `js/main.js` | Başlatma: oturum dinleyicisi, service worker. |
| `sw.js` | Çevrimdışı önbellek. Dosya eklersen/çıkarırsan `SHELL` listesini ve `C` sürümünü güncelle. |
| `firestore.rules` | Firestore kuralları. Sadece bilinen yollara yazılabilir. Testleri: `npm run test:kurallar` (`tests/kurallar/`, emülatör, Java gerekir; `npm test`'e dahil değil, CI'da `kurallar` işi her PR'da çalışır). **main'e girince otomatik yayına çıkar:** y-data köprüsü (`bridge/kurallar.js`) saatte bir main'deki dosyayı Firebase'e yükler, sadece main'in son commit'inde `kurallar` testi yeşilse. Sonuç y-data `kurallar.json`'da. Konsola elle yapıştırma yok. |
| `tests/` | Playwright testleri ve sahte Firebase (`firebase-stub.js`). |
| `tests/gorsel.spec.js`, `tests/ekran-ornekleri/` | Ekran görüntüsü karşılaştırma: ana ekranlar 390 px açık/koyu temada onaylı görüntülerle karşılaştırılır (saat sabit, yazı tipi `@fontsource`'tan). Sadece Playwright Docker imajında çalışır (CI'da her PR; yerelde `npm run test:gorsel`, düz `npm test` atlar). Ekranı bilerek değiştirdiysen `npm run ekran:guncelle` (Docker) ve yeni görüntülere bak. Bulut oturumunda Docker için önce `sudo dockerd &`. İmaj sürümü `@playwright/test` ile aynı olmalı (`test.yml`, `package.json`). |
| `eslint.config.js` | Otomatik kod incelemesi (ESLint, `npm run lint`; `npm test` önce bunu çalıştırır). Script'ler arası ortak adları `index.html` sırasıyla kendisi toplar; tanımsız ad (yazım hatası) yakalanır. |
| `.github/workflows/yayin.yml` | Siteyi Pages'e yayınlar: `main` kökte, açık PR'lar `onizleme/pr-N/` altında (sürümde `-prN`, "ÖNİZLEME" etiketi, önbelleksiz service worker). Fork PR'ları yayınlanmaz. |
| `.github/workflows/codeql.yml` | GitHub CodeQL güvenlik taraması (her PR, ücretsiz). |
| `.github/workflows/kopru-zamanlayici.yml` | y-data'daki köprüyü saatte bir başlatır (GitHub cron'u özel depoda atladığı için). `kopru-bekle` ortamının 60 dk bekleme süresiyle kendini zincirler; token `Y_DATA_TOKEN` o ortamın secret'ı (sadece main). |
| `.github/workflows/surum-otomatik.yml` | main'e her birleştirmeden sonra `degisiklikler/`'de not varsa "Sürüm x.y.z" PR'ını kendisi açar ve otomatik birleştirmeyi açar (testler geçince birleşir, yayına çıkar). Token `Y_SURUM_TOKEN`, `surum` ortamının secret'ı (sadece main). |
| `.github/dependabot.yml`, `.github/workflows/dependabot-otomatik.yml` | Ayda bir toplu paket güncellemesi (npm, `tests/kurallar`, workflow eylemleri); testler geçince kendisi birleşir, ana sürüm (major) atlamaları hariç. `@playwright/test` hariç (Docker imajıyla birlikte elle). |
| `degisiklikler/` | Yayınlanmamış değişiklik notları (PR başına bir dosya). Birleştirmeden sonra `surum-otomatik.yml` `npm run surum` (`scripts/surum.js`) ile toplayıp sürüm verir. |

Klasör düzeni: Y çekirdeği `js/` ve `css/` altında; her alt uygulama `apps/<ad>/` altında (kod + stil). Ekranların HTML'i `index.html`'de, her alt uygulamanınki kendi yorum başlığıyla. Script'ler klasik `<script>` olarak sırayla yüklenir (core → ai → apps/cut-plani/* → apps/takvim/takvim → apps/animsatici/animsatici → main); üst düzey `const/let` değişkenleri dosyalar arasında ortaktır. Modül sistemi yok, derleme adımı yok.

## Veri modeli (Firestore, proje `y623-1a1c9`)
- `users/{uid}`: `{email, created}`
- `reports/{uid}_{created/600000}`: `{uid, email, text, version, view, ua, screen, created}` — Sorun bildir formu. İstemci sadece oluşturur, okuyamaz; belge adı yüzünden kullanıcı başına 10 dakikada 1 bildirim; köprü saatlik olarak `y-data/reports/` klasörüne aktarır.
- `errors/{uid}_{created/3600000}`: `{uid, version, ua, list:"<JSON>", created}` — uygulama içi hata kaydı (`js/hata.js`, core'dan önce yüklenir). `list`: `[{m:mesaj, s:"fonksiyon@dosya:satır:sütun < …", v:ekran, n:kaç kez, t:ilk zaman}]`, en fazla 10 hata / 4000 karakter. Mesajdaki tırnak içi metin, e-posta ve uzun sayılar silinir; internet hataları ve başka kaynaklı hatalar kaydedilmez. Saatte en fazla 1 belge; istemci sadece oluşturur. Köprü (`bridge/hatalar.js`) saatlik olarak `y-data/hatalar/YYYY-AA.json`'a toplar (uid yazmaz) ve belgeleri siler. Yeni bir hata türü görürsen düzelt.
- Yedekler: `y-data` deposunda `backups/daily` (30 gün) ve `backups/monthly` (süresiz), AES-256-GCM ile şifreli; anahtar yalnızca `BACKUP_KEY` secret'ında. Geri yükleme: o depodaki **Geri yükle** workflow'u.
- Y Fit (Cut Planı) verisi (1.9.0+, biçim v2) bölünmüş durur; uygulama içinde hepsi tek `S` nesnesinde birleşir: `{t, w:[{d,kg}], sets:{tarih:{hareket:[bool]}}, kg:{hareket:sayı}, meals:{tarih:[bool]}, cfg:{...}, log, foods}`.
  - Ana belge `users/{uid}/apps/cutplan`: `{v:2, t, cfg:"<JSON>", foods:"<JSON>", kg:"<JSON>", w:{tarih:kg}, data:"<ayna>", hplan?:"<JSON>"}`.
  - `hplan` (1.21+ isteğe bağlı): haftalık plan `{d:başlangıç tarihi, t, n:1|2, u?:ülke, og, fav, nt, o?:{mt,bz,dis,bt,sr,sev}, g:[[{o,n,i,kcal,p,c,f,x?}]×7], l:[{n,bs,m,g,a?}], not}`. Köprü bu alanı okumaz ve değiştirmez (merge yazar).
  - Ay belgeleri `users/{uid}/apps/cutplan/ay/{YYYY-AA}`: `{t, log:{tarih:"<JSON>"}, sets:{tarih:"<JSON>"}, meals:{tarih:"<JSON>"}, body?:{tarih:"<JSON>"}}`.
  - `body` (1.28+ isteğe bağlı): o günün su/uyku/ölçüleri `{su?:ml, uy?:saat, uk?:1–5 uyku kalitesi, bel?, gog?, kol?:cm, ag?:{hareket:kg}, rp?:{hareket:[tekrar,…]}}` (`apps/cut-plani/vucut.js`). `ag` (1.31+): o gün en az bir seti işaretlenen hareketin kg'ı; Antrenman'daki "Geçen sefer" ve "Rekor" bundan hesaplanır (`agSync`/`agHist`, `cut.js`). `rp` (isteğe bağlı): set başına tekrar (set sırasıyla, yazılmayan set 0, sondaki 0'lar yazılmaz); tekrar yazılan set işaretlenir. Geçmişte hacim (kg × tekrar, sadece işaretli setler) ve tahmini 1 tekrar maks. (Epley, ≤12 tekrar) bundan hesaplanır (`rpOf`/`rpSet`/`rpDay`, `cut.js`). Hareket adı değişince `ag` gibi taşınır. Su hedefi `cfg.su` (ml, yoksa 2500). Köprü okumaz, merge yazdığı için silmez. Kural: ayda en fazla 31 gün.
  - İlerleme fotoğrafları Firestore'a **gitmez** (Spark'ta Storage yok): sadece cihazın IndexedDB'sinde (`y-foto`, kullanıcıya göre), yedeklenmez; hesap silinince o cihazdakiler silinir.
  - Kaydederken `cpFlat` ile parçalar çıkarılır, `cpWrites` sadece değişen parçaları `set(..., {merge:true})` ile yazar (silinen parça `FieldValue.delete()`). Böylece iki cihaz farklı günleri/parçaları değiştirirse ikisi de kalır ve hiçbir belge 1 MB sınırına yaklaşmaz.
  - `data`: 1.8.x ve öncesi uygulamalar için ayna (ayarlar, yemeklerim, kilo; günlük yok). Yeni sürüm okumaz. `v:2` yoksa belge eski biçimdedir (`data` = tüm veri): `cpJoin` ay belgeleriyle birleştirerek okur, `cpFull` ile yeniden çevrilir.
  - `eski` (1.9.0–1.35): geçiş öncesi JSON'un kopyasıydı; artık yazılmaz, belgede kalmışsa uygulama açılışta siler.
  - Hesap silme ve "Verilerimi indir" `APPS` içindeki `subs`/`read` alanlarını kullanır.
- Y Takvim: `users/{uid}/apps/takvim`: `{v:1, t, e:{<id>:"<JSON>"}, cfg?:"<JSON>"}`. Etkinlik `{n, d:"YYYY-AA-GG", s?/b?:"SS:DD" (yoksa tüm gün), de?:bitiş günü (çok günlü), yer?, ll?:[enlem, boylam] (haritadan seçilen), not?, c?:0–5 renk, h?:hatırlatma dk, r?:"g"|"h"|"a"|"y", i?:her kaç, w?:[haftanın günleri 0–6], m?:"n"|"s" (ayın N./son X günü), u?:son gün, k?:kaç kez (u ondan hesaplanır), x?:[çıkarılan günler]}`; açıklaması `apps/takvim/takvim.js` başında. `cfg`: `{ilk:0|1, tat:"TR"|"BA"|"", fit:bool}`. Her etkinlik `e` içinde ayrı alan, `merge` ile yazılır/silinir; kural en fazla 2000 etkinlik ve 5 alan. Köprü okumaz; yedekler tüm `apps/*` belgelerini zaten alır. Hatırlatmalar sadece uygulama açıkken gelir (sunucu yok); kapalıyken için `.ics` ile telefon takvimine aktarılır.
- Y Anımsatıcı: `users/{uid}/apps/animsatici`: `{v:1, t, r:{<id>:"<JSON>"}, l?:"<JSON>"}`. Anımsatıcı `{n, l?:liste id (yoksa varsayılan "g"), d?:"YYYY-AA-GG", s?:"SS:DD" (sadece d ile; yoksa 09:00'da hatırlatır), r?:"g"|"h"|"a"|"y", i?, w?:[0–6] (hafta içi [1..5]), u?:tekrarın son günü, not?, f?:1 bayrak, p?:1–3 öncelik, a?:[[metin, 0|1]] alt görevler (≤30), ok?:tamamlanma ms, c?:oluşturma ms}`. `l`: `[{id, n, c:0–5}]` (≤50; "g" silinemez). Her anımsatıcı `r` içinde ayrı alan, `merge` ile yazılır/silinir; kural en fazla 2000 anımsatıcı, 5 alan, `l` ≤20000 karakter. Köprü okumaz; yedekler tüm `apps/*` belgelerini alır. Bildirim sadece uygulama açıkken.
- `log`: `{tarih: [{id, n, q, kcal, p, c, f, src, t}]}` — yemek günlüğü; değerler kaydın toplamı (porsiyon çarpılmış), `c`/`f` boş olabilir, `src`: fav|man|bar|ai|menu|plan.
- `foods`: `[{id, n, d, kcal, p, c, f}]` — Yemeklerim (1 porsiyon). Yoksa `cfg.meals`'ten türetilir.
- `meals` (eski): `{tarih:[bool]}` işaretleri; okunurken günlüğe çevrilir, o güne yeni kayıt yazılınca silinir.
- `cfg`: `mode?, goalLo/goalHi, kcalLo/kcalHi, protLo/protHi, fatLo/fatHi?, carbLo/carbHi?, lossLo/lossHi, gainLo/gainHi?, days{0–6 (0=Pazar): antrenman id | ""}, times{0–6: metin}, meals[[ad, açıklama, kcal, protein]], workouts{id:{n, s, x:[[hareket, set, tekrar]]}}, saved`
  - `x` satırının 4. alanı isteğe bağlı yer: `s` salon | `se` salon ya da ev | `e` ev. Yoksa hareket kütüphanesinden tahmin edilir (`yerDef`, ekipmansız → `se`); sadece tahminden farklıysa yazılır.
  - 1.18.0+ isteğe bağlı alanlar: `mode` = `cut` (yağ verme; alan yoksa bu) | `koru` | `bulk` (kas kazanma). `fatLo/fatHi`, `carbLo/carbHi` (g/gün; yoksa hedef yok). `gainLo/gainHi` (kg/hafta, sadece `bulk`). `koru`/`bulk`'ta `lossLo/lossHi` = 0. Ayarlar formu bilinmeyen alanları korur.
- **Veri biçimini değiştirirsen** eski kayıtlar da okunabilmeli (yeni alanlar isteğe bağlı olsun). Ayrıca `Elaziz623/y-data` deposundaki köprüyü (`bridge/bridge.js`, `bridge/cutplan.js`, yedek/geri yükleme, `README.md`) ve "Haftalık Cut Planı özeti" zamanlanmış görevini güncellemek gerekebilir.

## Yeni alt uygulama eklemek
0. Klasör aç: `apps/<ad>/` (ör. `apps/okuma-listesi/`); kodu `apps/<ad>/<ad>.js`, stilleri `apps/<ad>/<ad>.css`.
1. `js/core.js` → `APPS` listesine `{id, doc, name, desc, open, color, icon}` ekle (`doc`: Firestore'daki `apps/{doc}` adı; hesap silme bunu kullanır. Alt koleksiyonlar varsa `subs:[ad]` (hesap silinirken silinir) ve `read:ref=>…` (Verilerimi indir için birleşik veri) ekle).
2. `firestore.rules`'a yeni belgelerin yazma kuralını ekle (yoksa yazma reddedilir), `tests/kurallar/`'a test ekle; main'e girince köprü en geç 1 saatte yükler (uygulama kodu birkaç dakikada yayına çıkar; yeni yola yazan kod o arada reddedilebilir, gerekirse önce kuralları ayrı PR'la gönder).
3. Dosyaları `index.html`'e (core ile main arasına) ve `sw.js` `SHELL` listesine ekle, `C`'yi artır.
4. Görünümlerini `#cut`/`#tk` gibi kendi `.screen`'i altında tut (görünümler `#v-<ad>`) ve kendi dosyanda `SUBS.push({screen, views, open(h), start(uid), stop(), day?(önceki, yeni), today?()})` ile kaydol; `route()` ve oturum açma/kapama bunu kullanır. `today()` isteğe bağlı: ana menüdeki "Bugün" kartına satır verir (`[{k, v, go, on?}]`, `core.js` `homeToday`).
5. Testlerini `tests/` altına yaz.

## Güvenlik — kesin kurallar
- Gizli bilgi (servis hesabı JSON'u, token, şifre) **asla** bu depoya girmez. Bu depo herkese açık.
- App Check: yapay zeka (Firebase AI Logic) için zorunlu. `js/ai.js` içindeki `APPCHECK_SITE_KEY` Fraud Defense (reCAPTCHA Enterprise) site anahtarıdır, gizli değildir; Google Cloud'da yalnızca `elaziz623.github.io` alan adına bağlı. Ücretsiz Essentials katmanı: ayda 10.000 değerlendirme, aşılınca ücret değil 429 hatası. App Check şimdilik sadece `y-ai` uygulamasında; Firestore/Auth için App Check zorunluluğu açılırsa compat SDK'ya da eklenmeli.
- `FIREBASE_CONFIG` ve içindeki `apiKey` gizli değildir; anahtar Google Cloud'da `elaziz623.github.io` ve `y623-1a1c9.firebaseapp.com` sitelerine ve Firebase API'lerine kısıtlı. Bu kısıtlamaları gevşetmeyi önerme.
- Kullanıcıdan gelen ya da veritabanından okunan her değer HTML'e `esc()` ile ya da `textContent` ile girer.
- Firebase compat SDK'sı (`index.html`) ve yapay zekâ SDK'sı (`js/ai.js` `AI_SDK`) aynı sürümde tutulur (şu an 13.4.0).
- `index.html`'deki CSP (`<meta http-equiv="Content-Security-Policy">`) sadece bu site, Firebase/Google, Open Food Facts ve OpenStreetMap (`tile.openstreetmap.org`, `nominatim.openstreetmap.org`) adreslerine izin verir. Yeni bir dış adres (kütüphane, API) eklersen CSP'ye de ekle; satır içi `<script>` ve `onclick=` kullanma (CSP engeller).
- Erişim kontrolü sunucuda, `firestore.rules`'tadır; arayüzdeki kontroller (ör. doğrulama ekranı) tek başına güvenlik sayılmaz.
- Google Cloud / Firebase konsolundaki ayarları buradan değiştiremezsin; kullanıcıya adım adım yaptır ve ekran görüntüsüyle doğrulat. Emin olmadığın konsol ayarını tahmin etme.

## Çalışma şekli
1. Her değişiklik ayrı bir dalda yapılır ve pull request ile `main`'e girer. `main`'e doğrudan push yapma.
2. Değişiklikten sonra `npm test` çalıştır; hepsi geçmeden PR açma. Yeni davranışa test ekle.
   PR açmadan önce kendi farkını `/code-review` ile incele (yoksa farkı baştan sona kendin oku: hata, `esc()` eksikliği, CLAUDE.md kuralları); bulunanları düzelt ve PR açıklamasına "İnceleme:" satırıyla yaz. CI'da ESLint ve CodeQL de her PR'ı inceler; CodeQL uyarısını yok sayma, düzelt ya da neden yanlış alarm olduğunu PR'da yaz.
   Ekran görüntüsü testi kırmızıysa: değişiklik o ekranı bilerek değiştirmiyorsa bu bir bozulmadır, düzelt. Bilerek değiştirdiysen `npm run ekran:guncelle`, değişen görüntülere bak ve PR'a ekle.
3. Arayüzü değiştirdiysen telefon boyutunda (390 px) ekran görüntüsü alıp kendin bak. `tests/smoke.spec.js` her PR'da ana ekranları 390 px'te açık/koyu temada gezer (eksik dosya, JS hatası, taşan öğe arar) ve görüntüleri CI'da `ekran-goruntuleri` olarak yükler.
4. `APP_VERSION`'a ve `CHANGELOG.md`'ye **dokunma**. Bunun yerine `degisiklikler/<dal-adı>.md` not dosyası ekle (ilk satır `tür: büyük|özellik|düzeltme`, sonra `- ` ile Türkçe satırlar; bkz. `degisiklikler/README.md`). Böylece paralel PR'lar sürüm numarasında çakışmaz. Dosya listesi değiştiyse `sw.js`'teki `C`'yi yine elle artır.
   **Sürüm verme otomatik:** PR birleşince `.github/workflows/surum-otomatik.yml` "Sürüm x.y.z" PR'ını kendisi açar ve testler geçince kendisi birleştirir. Sürüm PR'ını elle **açma**. Sadece o iş kırmızıysa ya da sürüm PR'ı testlerde takıldıysa bak (elle yedek yol: güncel main'den dal → `npm run surum` → "Sürüm x.y.z" PR'ı).
   **Otomatik birleştirme (auto-merge):** Claude, veri biçimine, girişe, `firestore.rules`'a, `.github/`'a ve köprüye/yedeğe **dokunmayan** PR'larda "testler geçince birleştir"i Recep'e sormadan kendisi açar (`gh api -X PUT repos/Elaziz623/y/pulls/<n>/ccr/auto_merge -f merge_method=merge`). Buna not türü `özellik` olan sadece görüntü/hesaplama değişiklikleri de dahildir (Recep 2026-12-17'de istedi; ör. PR 116) ve `düzeltme`ler de. Bu listedekilere dokunan PR'lar ve `büyük` tür Recep'in birleştirmesine kalır. Auto-merge açtığını PR açıklamasında ve Recep'e yazdığın mesajda söyle.
5. PR açıklamasında: ne değişti, neden, nasıl test edildi, kullanıcının yapması gereken bir şey var mı.
6. Büyük ya da geri dönüşü zor değişikliklerden önce (veri biçimi, giriş sistemi) kullanıcıya sor ve yedek dal aç.

## Komutlar
```
npm install                       # ilk kez
npx playwright install chromium   # ilk kez, test tarayıcısı
npm test                          # ESLint + tüm testler
npm run lint                      # sadece ESLint
npm run test:gorsel               # ekran görüntüsü testi (Docker)
npm run ekran:guncelle            # ekran görüntüsü örneklerini yenile (Docker; ekranı bilerek değiştirdiysen)
python3 -m http.server 4173       # elle denemek için: http://127.0.0.1:4173
```
Not: API anahtarı sadece yayın sitelerine kısıtlı olduğu için yerelde (127.0.0.1) gerçek Firebase'e giriş çalışmaz. Yerelde davranışı testlerle (sahte Firebase) doğrula; gerçek ortamda son kontrolü kullanıcı telefonda yapar.
