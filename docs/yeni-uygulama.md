# Yeni alt uygulama ve erişim kuralı

CLAUDE.md'den taşındı. Yeni alt uygulamaya başlamadan ya da `firestore.rules`'a dokunmadan önce oku. "Çalışma şekli" CLAUDE.md'de, "Öncelikler" `docs/tur-duzeni.md`'dedir.

## Yeni alt uygulama eklemek
1. `apps/<ad>/<ad>.js` + `.css`. `js/core.js` `APPS`'e `{id, doc, name, desc, open, color, icon}` (alt koleksiyon varsa `subs`, `read`).
2. `firestore.rules`'a yazma kuralı + `tests/kurallar/` testi (önce ayrı PR; yüklenmesi 1 saati bulur, bkz. aşağıdaki "Birleştirme sırası").
3. `index.html`'e (core ile main arası) ve `sw.js` `SHELL`'e ekle.
4. Uygulamanın kendi rengi: `APPS` `color` ve kendi `.css`'inde `#ekran{--acc;--on;--soft;--hd}` (açık + koyu; örnek `apps/takvim/takvim.css`); başlık bandı `.screen>header` ile kendiliğinden gelir. Başlıktaki kayıt satırı `<span id="…St" class="cevc">`: internet yokken "Çevrimdışı" işaretine döner (`js/baglanti.js`). Kendi `.screen`'i altında `#v-<ad>` görünümleri; `SUBS.push({screen, views, open(h), start(uid), stop(), day?, today?, bos?})`; `bos()` hiç kayıt yoksa true (ana menüdeki "Hoş geldin" kartı).
5. Liste satırının sınıfını `js/hareket.js` `HR_SATIR`'a (işaret düğmesi varsa `HR_ISARET`'e, gün/ay şeridi varsa `HR_BASKA`'ya) ekle: ekleme, silme ve işaretleme hareketi kendiliğinden gelir.
6. Testleri `tests/` altına.

## Birleştirme sırası: önce kural, sonra uygulama
- **`firestore.rules` ve yeni alt uygulama** (Recep 2026-12-23: "bundan sonra hep böyle yap"): kural ayrı PR'da, uygulamadan önce girer. Kural PR'ında `npm run test:kurallar` geçer, `/code-review medium` çalışır; kural kimseye başkasının verisini açmaz; var olan bir yolun kuralı değişiyorsa eski kayıtlar ve telefonda kalmış eski sürümün yazdıkları hâlâ kabul edilir (ikisinin de testi vardır; sağlanamıyorsa PR Recep'e kalır). Kuralın yüklendiğini görmeden uygulama PR'ında auto-merge açma: güncel `y-data/kurallar.json`'da `durum` `yuklendi` ya da `ayni` ve `sha`, kural PR'ının birleştirme commit'ini içeriyor (`git merge-base --is-ancestor <kural commit'i> <sha>`). Köprü saatte bir çalışır; `hata` ya da 2 saatten uzun `bekliyor` ise nedenini bul, uygulamayı birleştirme.
