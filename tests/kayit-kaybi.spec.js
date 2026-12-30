// Kayıtlar kaybolmasın: her kayıt türü, bütün alanları doluyken (tests/kayitlar.js)
//  1) formu açılıp hiçbir şey değiştirilmeden kaydedilince aynı kalır, o sırada başka cihazın yazdığı da durur,
//  2) silinip geri alınınca eksiksiz döner,
//  3) uygulamanın tanıdığı her alan örneklerde vardır (yeni alan ekleyen burada hatırlar).
const { test, expect } = require('./fixtures');
const K = require('./kayitlar');
const { BUGUN, KOK } = K;

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true };
test.use({ state: { user: RECEP, docs: K.belgeler() } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date(BUGUN + 'T10:00:00+01:00') }); });

// Bütün belgeler; JSON metinleri açılır, yazma saatleri ve eski sürümler için tutulan ayna atılır
const hepsi = page => page.evaluate(() => {
  const ac = v => { if (typeof v === 'string') { try { const x = JSON.parse(v); return x && typeof x === 'object' ? x : v; } catch (e) { return v; } } return v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ac(x)])) : v; };
  const o = {};
  for (const [yol, d] of Object.entries(window.__fb.docs)) if (yol.includes('/apps/')) { o[yol] = ac(d); delete o[yol].t; delete o[yol].data; }
  return o;
});
// Çift dokunma koruması (navCift) aynı noktadaki ikinci Kaydet'i 0,4 sn yok sayar: burada iki kayıt arasında gerçek kullanıcıdan hızlı gidiliyor
const git = async (page, h, f, a) => { await page.evaluate(() => { navCift = null; }); if (f) await page.evaluate(f, a); await page.evaluate(x => { location.hash = x; }, h); await expect(page.locator('#v-' + h)).toBeVisible(); };
const kapandi = (page, h) => expect(page.locator('#v-' + h)).toBeHidden();
// Yazmalar sunucuya ulaşana kadar (sahte Firestore birkaç ms gecikir)
const yazildi = page => page.evaluate(() => db.waitForPendingWrites());

const TAK = KOK + 'takvim', ANI = KOK + 'animsatici', AY = KOK + 'butce/ay/2026-12', DER = KOK + 'ders', ALI = KOK + 'aliskanlik', KEL = KOK + 'kelime/dil/de';
// [belge, alan, form görünümü, örnekler, formu aç (sayfada çalışır), kaydet düğmesi]
const FORMLAR = {
  'Y Takvim etkinliği': [TAK, 'e', 'etkinlik', K.TAKVIM, id => { tkEdit = { id }; }, '#tkForm button[type=submit]'],
  'Y Anımsatıcı anımsatıcısı': [ANI, 'r', 'anform', K.ANIMSATICI, id => { anEdit = id; }, '#anForm button[type=submit]'],
  'Y Bütçe kaydı': [AY, 'h', 'btform', K.BUTCE, id => { btEdit = id; btTk = null; }, '#btForm button[type=submit]'],
  'Y Ders dersi': [DER, 'd', 'drform', K.DERS.d, id => { drId = id; }, '#drForm button[type=submit]'],
  'Y Ders ödevi ve sınavı': [DER, 'o', 'drodev', K.DERS.o, id => { drOId = id; drOGeri = 'ders'; }, '#drOF button[type=submit]'],
  'Y Alışkanlık alışkanlığı': [ALI, 'h', 'alform', K.ALISKANLIK, id => { alId = id; alGeri = 'aldetay'; }, '#alF button[type=submit]'],
  'Y Kelime kelimesi': [KEL, 'k', 'kwform', K.KELIME, id => { kwF = id; kwK = 'ben'; }, '#kwFF button[type=submit]']
};
const UYG = { etkinlik: 'takvim', anform: 'animsatici', btform: 'butce', drform: 'ders', drodev: 'ders', alform: 'aliskanlik', kwform: 'kelime' };

for (const [ad, [belge, alan, form, kayitlar, ac, kaydet]] of Object.entries(FORMLAR)) {
  test(`${ad}: açıp olduğu gibi kaydedince hiçbir alan kaybolmaz, başka cihazın yazdığı da durur`, async ({ page }) => {
    await page.goto('/#' + UYG[form]);
    const once = await hepsi(page);
    expect(Object.keys(once[belge][alan]).sort()).toEqual(Object.keys(kayitlar).sort());
    for (const id of Object.keys(kayitlar)) {
      await git(page, form, ac, id);
      // Form açıkken başka cihaz yeni bir kayıt ekler (ilk örneğin eşi)
      const yeni = 'uzak' + id.replace(/[^a-z0-9]/g, ''), x = Object.assign({}, Object.values(kayitlar)[0], form === 'kwform' ? { w: 'uzak ' + id } : {});
      await page.evaluate(([b, a, i, v]) => window.__fb.put(b, { [a]: { [i]: JSON.stringify(v) } }, true), [belge, alan, yeni, x]);
      once[belge][alan][yeni] = x;
      await page.click(kaydet);
      if (form === 'etkinlik' && kayitlar[id].r) await page.click('[data-tksc=tum]');
      await expect(page.locator('#v-' + form), id + ' kaydedilip form kapanmalı').toBeHidden();
      await yazildi(page);
      expect(await hepsi(page), id).toEqual(once);
    }
  });

  test(`${ad}: silip geri alınca eksiksiz döner`, async ({ page }) => {
    await page.goto('/#' + UYG[form]);
    const once = await hepsi(page), sil = { etkinlik: '#tkDel', anform: '#anDel', btform: '#btFDel', drform: '#drFDel', drodev: '#drODel', alform: '#alFDel', kwform: '#kwFDel' }[form];
    for (const id of Object.keys(kayitlar)) {
      await git(page, form, ac, id);
      await page.click(sil);
      if (form === 'etkinlik' && kayitlar[id].r) await page.click('[data-tksc=tum]');
      await kapandi(page, form);
      expect((await hepsi(page))[belge][alan], id + ' silinmeli').not.toHaveProperty(id);
      // Silinenden başka hiçbir kayıt eksilmez
      expect(Object.keys((await hepsi(page))[belge][alan]).length, id).toBe(Object.keys(kayitlar).length - 1);
      await yazildi(page);
      await page.click('#undoB');
      await yazildi(page);
      expect(await hepsi(page), id).toEqual(once);
    }
  });
}

test('Y Takvim tekrarında "sadece bu" ve "bu ve sonrakiler" değişikliği geri alınınca seri eksiksiz döner', async ({ page }) => {
  await page.goto('/#takvim');
  const once = await hepsi(page);
  for (const [id, o] of [['hafta', '2027-01-04'], ['ay', '2027-02-08'], ['yil', '2027-12-15']]) for (const kapsam of ['bu', 'sonra']) for (const is of ['kaydet', 'sil']) {
    await git(page, 'etkinlik', x => { tkEdit = x; }, { id, o });
    if (is === 'kaydet') await page.fill('#tkN', 'Değişti');
    await page.click(is === 'sil' ? '#tkDel' : '#tkForm button[type=submit]');
    await page.click(`[data-tksc=${kapsam}]`);
    await kapandi(page, 'etkinlik');
    const ara = await hepsi(page);
    for (const x of Object.keys(K.TAKVIM)) expect(ara[TAK].e, `${id} ${kapsam} ${is}`).toHaveProperty(x);
    await page.click('#undoB');
    await yazildi(page);
    expect(await hepsi(page), `${id} ${kapsam} ${is}`).toEqual(once);
  }
});

test('Y Anımsatıcı listesi: düzenleme, içindekilerle silme ve geri alma', async ({ page }) => {
  await page.goto('/#animsatici');
  const once = await hepsi(page), ac = () => git(page, 'anlform', () => { anLEdit = anCur = 'k1'; });
  await ac();
  await page.click('#anLForm button[type=submit]');
  await kapandi(page, 'anlform');
  expect(await hepsi(page)).toEqual(once);
  await ac();
  await page.click('#anLDel');
  await kapandi(page, 'anlform');
  expect(Object.keys((await hepsi(page))[ANI].r).sort()).toEqual(Object.keys(K.ANIMSATICI).filter(k => K.ANIMSATICI[k].l !== 'k1').sort());
  await page.click('#undoB');
  await yazildi(page);
  expect(await hepsi(page)).toEqual(once);
});

test('ayarlar: açıp olduğu gibi kaydedince hiçbir ayar ve kayıt kaybolmaz', async ({ page }) => {
  await page.goto('/#butce');
  const once = await hepsi(page);
  for (const [h, kaydet, uyg] of [['btayar', '#btSet button[type=submit]', 'butce'], ['drayar', '#drSet button[type=submit]', 'ders'], ['ayarlar', '#cfgForm button[type=submit]', 'bugun']]) {
    await git(page, uyg);
    await git(page, h);
    await page.click(kaydet);
    await kapandi(page, h);
    await yazildi(page);
    const s = await hepsi(page);
    s[KOK + 'cutplan'].cfg.saved = 1; // eski kayıtta 1, yenisinde true
    expect(s, h).toEqual(once);
  }
});

test('Y Ders devamsızlığı ve notu, Y Notlar notu: silip geri alınca eksiksiz döner; açıp çıkmak hiçbir şeyi değiştirmez', async ({ page }) => {
  await page.goto('/#ders');
  const once = await hepsi(page);
  await git(page, 'drders', () => { drId = 'mat'; });
  for (const [sel, m, id] of [['[data-drys=y1]', 'y', 'y1'], ['[data-drns=n1]', 'n', 'n1']]) {
    await page.click(sel);
    expect((await hepsi(page))[DER][m]).not.toHaveProperty(id);
    await page.click('#undoB');
    await yazildi(page);
    expect(await hepsi(page), m).toEqual(once);
  }
  for (const id of Object.keys(K.NOTLAR)) {
    await git(page, 'notlar');
    await page.click(`[data-yn=${id}]`);
    await expect(page.locator('#ynB')).toHaveValue(K.NOTLAR[id].b || '');
    await page.click('#ynBack');
    await kapandi(page, 'notyaz');
    expect(await hepsi(page), id).toEqual(once);
    await page.click(`[data-yn=${id}]`);
    await page.click('#ynSil');
    await kapandi(page, 'notyaz');
    expect((await hepsi(page))[KOK + 'notlar/bolum/1'].n).not.toHaveProperty(id);
    await page.click('#undoB');
    await yazildi(page);
    expect(await hepsi(page), id).toEqual(once);
  }
});

test('uygulamanın tanıdığı her alan örnek kayıtlarda var ve temizlerken değişmiyor', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#home')).toBeVisible();
  const D = K.DERS, eksik = await page.evaluate(([T_, A, B, D, AL, YN, KW, KC, KN]) => {
    const out = [], esit = (a, b) => JSON.stringify(sirala(a)) === JSON.stringify(sirala(b));
    const sirala = v => Array.isArray(v) ? v.map(sirala) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sirala(v[k])])) : v;
    // İşlevin sonuç nesnesine (o) yazdığı alanlar: ilk nesne {…} ve "o.alan="
    const alanlar = f => {
      const s = f.toString().replace(/\s*([={}])\s*/g, '$1'), ilk = /\bo=\{([^}]*)\}/.exec(s);
      return new Set([...(ilk ? [...ilk[1].matchAll(/(?:^|,)([a-z]+)(?=[:,]|$)/g)].map(m => m[1]) : []), ...[...s.matchAll(/\bo\.([a-z]+)=(?!=)/g)].map(m => m[1])]);
    };
    const bak = (ad, f, kayitlar, cagir) => {
      const var_ = new Set(kayitlar.flatMap(x => Object.keys(x)));
      const a = alanlar(f);
      if (!a.size) out.push(ad + ': alanlar okunamadı, işlev değişmiş olabilir');
      for (const k of a) if (!var_.has(k)) out.push(`${ad}: "${k}" alanı tests/kayitlar.js'te yok`);
      for (const x of kayitlar) { const y = (cagir || f)(JSON.parse(JSON.stringify(x))); if (!esit(x, y)) out.push(`${ad} değişti: ${JSON.stringify(x)} → ${JSON.stringify(y)}`); }
    };
    bak('tkClean', tkClean, Object.values(T_));
    bak('anClean', anClean, Object.values(A));
    bak('btClean', btClean, Object.values(B), x => btClean(x, x.d.slice(0, 7)));
    for (const m of Object.keys(drClean)) if (m === 'i') bak('drClean.i', () => 'o={d:1,g:1,s:1}', Object.values(D.i), drClean.i); else bak('drClean.' + m, drClean[m], Object.values(D[m]));
    bak('alClean', alClean, Object.values(AL));
    bak('alHedefTmz', alHedefTmz, Object.values(AL), x => x);
    bak('ynClean', ynClean, Object.values(YN));
    bak('kwKelTmz', kwKelTmz, Object.values(KW));
    bak('kwCfgTmz', kwCfgTmz, [KC], x => kwCfgTmz(JSON.stringify(x)));
    const kb = kwBelge({ n: Object.fromEntries(Object.entries(KN).map(([k, v]) => [k, JSON.stringify(v)])) }).n; if (!esit(kb, KN)) out.push('kwBelge notları değiştirdi: ' + JSON.stringify(kb));
    return out;
  }, [K.TAKVIM, K.ANIMSATICI, K.BUTCE, D, K.ALISKANLIK, K.NOTLAR, K.KELIME, K.KELIME_CFG, K.KELIME_NOT]);
  expect(eksik).toEqual([]);
});

test('yazı kutusu olan her ekran yarım kalan yazıyı koruyor (TASLAK) ya da neden gerekmediği burada yazılı (arama kutuları hariç)', async ({ page }) => {
  const MUAF = {
    bugun: 'kg ve tekrar kutudan çıkınca ya da Y gizlenince kaydedilir', notyaz: 'not kendiliğinden kaydedilir',
    kilo: 'tek sayılık kutular', takvim: 'tek satırlık hızlı ekleme', animsatici: 'hızlı ekleme ve arama', anliste: 'tek satırlık hızlı ekleme', butce: 'hızlı ekleme',
    btayar: 'ayar', drayar: 'ayar'
  };
  await page.goto('/#ana');
  await expect(page.locator('#home')).toBeVisible();
  const eksik = await page.evaluate(() => [...document.querySelectorAll('.view')].filter(v => v.querySelector('textarea,input:not([type]),input[type=text]')).map(v => v.id.slice(2)).filter(h => !TASLAK[h]));
  expect(eksik.sort()).toEqual(Object.keys(MUAF).sort());
});
