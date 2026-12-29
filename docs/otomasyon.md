# Otomasyon (GitHub Actions)

CLAUDE.md'den taşındı. `.github/`'a ya da sürüm/köprü sürecine dokunmadan önce oku.

| Dosya | Ne yapar |
| --- | --- |
| `.github/workflows/yayin.yml` | Siteyi Pages'e yayınlar: `main` kökte, açık PR'lar `onizleme/pr-N/` altında (sürümde `-prN`, "ÖNİZLEME" etiketi, önbelleksiz service worker). Fork PR'ları yayınlanmaz. |
| `.github/workflows/codeql.yml` | GitHub CodeQL güvenlik taraması (her PR, ücretsiz). |
| `.github/workflows/sanal-telefon.yml` | Uygulamayı değiştiren PR'larda sanal bir Android telefon açar ve `tests/telefon/`'daki denemeyi oradaki gerçek Chrome'da çalıştırır (herkese açık depoda ücretsiz). Ekran görüntüleri işin `telefon-goruntuleri` ekinde, adımlar günlüğünde. GitHub'da zorunlu kontrol değil, ama yeşil olmadan auto-merge açılmaz (Recep 2026-12-30). Sürüm PR'ı bunu beklemeden birleşir; içindeki kod birleşen PR'larda denenmiştir. |
| `.github/workflows/kopru-zamanlayici.yml` | y-data'daki köprüyü saatte bir başlatır (GitHub cron'u özel depoda atladığı için). `kopru-bekle` ortamının 60 dk bekleme süresiyle kendini zincirler; token `Y_DATA_TOKEN` o ortamın secret'ı (sadece main). |
| `.github/workflows/surum-otomatik.yml` | main'e her birleştirmeden sonra `degisiklikler/`'de not varsa "Sürüm x.y.z" PR'ını kendisi açar ve otomatik birleştirmeyi açar (testler geçince birleşir, yayına çıkar). Token `Y_SURUM_TOKEN`, `surum` ortamının secret'ı (sadece main). |
| `.github/dependabot.yml`, `.github/workflows/dependabot-otomatik.yml` | Ayda bir toplu paket güncellemesi (npm, `tests/kurallar`, workflow eylemleri); testler geçince kendisi birleşir, ana sürüm (major) atlamaları hariç. `@playwright/test` hariç (Docker imajıyla birlikte elle). |

**Sürüm verme otomatik:** PR birleşince `.github/workflows/surum-otomatik.yml` "Sürüm x.y.z" PR'ını kendisi açar ve testler geçince kendisi birleştirir. Sürüm PR'ını elle **açma**. Sadece o iş kırmızıysa ya da sürüm PR'ı testlerde takıldıysa bak (elle yedek yol: güncel main'den dal → `npm run surum` → "Sürüm x.y.z" PR'ı).

**Kural yayını:** `firestore.rules` main'e girince y-data köprüsü (`bridge/kurallar.js`) saatte bir main'deki dosyayı Firebase'e yükler, sadece main'in son commit'inde `kurallar` testi yeşilse. Sonuç y-data `kurallar.json`'da. Konsola elle yapıştırma yok.

**PR önizleme:** her PR https://elaziz623.github.io/y/onizleme/pr-<numara>/ adresinde yayınlanır (workflow adresi PR'a yorum olarak yazar). Aynı alan adı olduğu için **gerçek hesap ve gerçek veriyle** çalışır; veri biçimini değiştiren PR'ları önizlemede misafir hesabıyla dene.

**Canlı site kontrolü:** `node scripts/canli-kontrol.js --bekle 9` sürüm PR'ının birleşmesini ve yayını en fazla 9 dakika bekler; sonra canlı sitede sürümün main'dekiyle aynı olduğuna, `sw.js` ile `SHELL` dosyalarının geldiğine ve main'dekiyle aynı olduğuna ve giriş ekranının JavaScript hatası olmadan açıldığına bakar. Giriş yapmaz, veriye dokunmaz, Firebase'i ve girişten sonraki ekranları denemez. Ortamın ağ izinlerinde `elaziz623.github.io` olmalı; "Kontrol tamamlanamadı" ve `[agent-proxy]` satırı çıkarsa izin eksiktir, site bozuk demek değildir. Gerçek sorun çıkarsa: önce 2–3 dakika sonra bir kez daha çalıştır (yayın sürüyor olabilir), sonra "Yayın ve PR önizleme" işine bak, kod hatasıysa düzeltme PR'ı aç.

**Güncelleme telefona nasıl gelir:** uygulama telefondaki kopyadan açılır (`sw.js`), yeni sürüm açılıştan 3 saniye sonra arkadan kendi önbelleğine (`y-s-<zaman>`) bütün olarak iner. Kullanıcıya sorulmaz (Recep 2026-12-28): sayfa uygun ilk anda kendiliğinden yenilenir (`js/main.js` `guncelle`): açılıştan ya da 5 dakikadan uzun aradan beri ekrana dokunulmadıysa ya da ana menüde 3 saniyedir dokunulmuyorsa. Açık form, panel, yazılmış kutu, süren iş (yapay zekâ planı, çıkış, silme), hatırlatma kutusu, dinlenme sayacı ya da `GUNCEL_BEKLE` ekranlarından biri varken yenilenmez; o oturumda uygun an gelmezse sonraki açılışta gelir. Arkada açık kalan Y öne gelince de en fazla saatte bir yeni sürüme bakılır. Hemen görmek için: aç, ana menüde birkaç saniye bekle. Durumu sadece bellekte tutan yeni ekran `GUNCEL_BEKLE` listesine eklenir. İnen dosyaların `last-modified` saatleri 30 saniyeden fazla ayrıysa ya da yeni `index.html` `SHELL`'de olmayan bir dosya istiyorsa indirme bırakılır, sonraki açılışta yeniden denenir.
