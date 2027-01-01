// Cila adayı bulmak için: node scripts/ekran-tara.js [--genislik 360] [--koyu] [--bos] [--ekran kilo,menu]
// --bos: hiç verisi olmayan yeni hesap (ilk açılışta ne görünüyor).
// Bütün ekranları İKİ AYLIK ÖRNEK VERİYLE (sahte Firebase, gerçek hesap yok) açar, tam boy görüntüsünü
// test-results/tarama/ altına yazar ve her ekran için şunları listeler: kaç ekran boyu uzun, 36 px'ten küçük
// dokunma alanları, üst üste binen ve yana taşan öğeler, JavaScript hataları. Karar vermez, test değildir; görüntülere gözle bak.
const fs = require('fs');
const http = require('http');
const path = require('path');

const KOK = path.join(__dirname, '..');
const CIKTI = path.join(KOK, 'test-results', 'tarama');
const EKRANLAR = ['ana', 'bugun', 'kilo', 'menu', 'plan', 'ayarlar', 'program', 'hedef', 'hafta', 'gecmis',
  'takvim', 'tkhafta', 'etkinlik', 'tkliste', 'tkayar', 'animsatici', 'anliste', 'anform', 'anlform', 'butce', 'btform', 'btayar', 'ders', 'drform', 'drodev', 'drayar', 'aliskanlik', 'aldetay', 'alform', 'notlar', 'notyaz', 'kelime', 'kwcalis', 'kwkonu', 'kwform', 'kwtoplu', 'kwnot', 'kwilerle', 'kwara', 'hesap'];
// Dokununca açılan paneller ve formlar: ad → [ekran, dokunulacak öğe, sonra sayfada çalışacak kod?]. Görüntü, dokunduktan sonra ekranda görünen kısımdır.
// Üçüncüsü, dokunarak varması uzun olan durum içindir (ör. çalışmanın sonundaki pekiştirme).
const ACILAN = {
  'kilo+ay': ['kilo', '#aoCard summary'], 'kilo+uyku': ['kilo', '#vgUyku'], 'kilo+olcu': ['kilo', '#vgOlcu'], 'kilo+foto': ['kilo', '#vgFoto'],
  'menu+yemeklerim': ['menu', '[data-add="fav"]'], 'menu+yapayzeka': ['menu', '[data-add="ai"]'], 'menu+barkod': ['menu', '[data-add="bar"]'],
  'menu+elle': ['menu', '[data-add="man"]'], 'menu+oneri': ['menu', '#fOner'], 'menu+kayit': ['menu', '#fList [data-fedit]'],
  'ayarlar+antrenman': ['ayarlar', '#cWk summary'], 'etkinlik+ayrinti': ['etkinlik', '#tkDet summary'], 'takvim+etkinlik': ['takvim', '#tkList [data-tke]'], 'animsatici+tumu': ['animsatici', '[data-anl="tum"]'],
  'ders+ders': ['ders', '#drK .drk:nth-child(2)'], 'ders+secenek': ['ders', '#drL [data-drmn]'], 'ders+odev': ['ders', '#drOAdd'], 'ders+gecmis': ['ders', '#drGec summary'], 'hafta+market': ['hafta', '#hpLD summary'], 'hafta+form': ['hafta', '#hpRedo'], 'btform+tekrar': ['butce', '[data-btta]'], 'btayar+kategori': ['btayar', '#btSKD summary'], 'aliskanlik+ayrinti': ['aliskanlik', '#alL .alb'], 'aliskanlik+izin': ['aliskanlik', '#alIz'], 'aliskanlik+gecmis': ['aliskanlik', '#alArW summary'], 'drform+saat': ['drform', '#drFSA'], 'notlar+not': ['notlar', '#ynL [data-yn="n1"]'], 'notlar+uzun': ['notlar', '#ynL [data-yn="n3"]'], 'notyaz+renk': ['notyaz', '#ynRe'], 'kelime+konu': ['kelime', '#kwL [data-kwk="e"]'], 'kelime+benim': ['kelime', '#kwL [data-kwk="ben"]'], 'kelime+calis': ['kelime', '#kwGo'],
  'kelime+cevap': ['kelime', '#kwGo', "kwO.q=[{x:kwBen()[0]}];kwSor();kwCevap(false,0)"], 'kelime+notyaz': ['kelime', '#kwGo', "kwO.q=[{x:kwHaz('de')[22]}];kwSor();kwCevap(false,0);document.querySelector('[data-kwt=not]').click()"],
  'kelime+cumle': ['kelime', '#kwGo', "kwO.q=[];kwCumSor(kwHaz('de').filter(x=>x.o.split(' ').length>6).sort((a,b)=>b.o.length-a.o.length)[0]);document.querySelectorAll('[data-kwcp]').forEach((b,i)=>{if(i<4)b.click()})"],
  'kelime+esles': ['kelime', '#kwGo', "kwO.q=[];kwEsSor([...kwBen(),...kwHaz('de').slice().sort((a,b)=>b.w.length-a.w.length).slice(0,3)]);document.querySelector('[data-kwes]').click()"],
  'kelime+ara': ['kelime', '#kwAra', "$('kwAQ').value='ge';$('kwAQ').dispatchEvent(new Event('input'))"], 'kelime+arayok': ['kelime', '#kwAra', "$('kwAQ').value='Eichhörnchen';$('kwAQ').dispatchEvent(new Event('input'))"],
  'kwilerle+yanlis': ['kwilerle', '#kwIZW summary'], 'kwkonu+kelime': ['kwkonu', '#kwKL .kwrb', "kwN='e1';location.hash='kwnot'"]
};
const YUKSEKLIK = 760;

const iki = n => String(n).padStart(2, '0');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
// Bugünden geriye 60 gün: tartı, antrenman, yemek, su, uyku, ölçü; takvim ve anımsatıcı
function ornekVeri(simdi) {
  const gun = n => { const d = new Date(simdi); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
  const kok = 'users/u-recep/apps/', docs = {}, w = {};
  for (let i = -60; i <= 0; i += 2) w[gun(i)] = Math.round((84 - i * 0.06 + Math.sin(i) * 0.4) * 10) / 10;
  docs[kok + 'cutplan'] = { v: 2, t: 1, w, cfg: JSON.stringify({ goalLo: 72, goalHi: 74, kcalLo: 2200, kcalHi: 2400, protLo: 150, protHi: 170, lossLo: 0.5, lossHi: 0.7 }), kg: JSON.stringify({ Squat: 80, 'Leg press': 120, 'Barbell row': 55 }), foods: JSON.stringify([
    { id: 'a', n: 'Yulaf, süt, muz', d: '80 g yulaf', kcal: 520, p: 22, c: 80, f: 10 }, { id: 'b', n: 'Tavuk pilav', d: '200 g tavuk', kcal: 650, p: 50, c: 70, f: 14 }]) };
  // Dolu haftalık plan: 7 gün, 5 öğün, market listesi
  const ogun = [['Kahvaltı', 'Yulaf lapası, muz ve yoğurt', '80 g yulaf, 1 muz, 150 g yoğurt', 560, 28, 84, 11], ['Öğle', 'Tavuklu pilav ve mevsim salatası', '180 g tavuk göğsü, 90 g pirinç, salata', 690, 52, 78, 15, 1], ['Akşam', 'Fırında somon, patates ve brokoli', '160 g somon, 250 g patates, 150 g brokoli', 640, 44, 52, 26], ['Ara öğün', 'Lor peyniri ve elma', '200 g lor, 1 elma', 260, 27, 28, 4]];
  const liste = [['Tavuk göğsü', 'Et ve balık', '900 g', 'Pileća prsa'], ['Somon', 'Et ve balık', '480 g', 'Losos'], ['Lor peyniri', 'Süt ve yumurta', '1 kg', 'Svježi sir'], ['Yoğurt', 'Süt ve yumurta', '1 kg', 'Jogurt'], ['Yulaf', 'Ekmek ve tahıl', '560 g', 'Zobene pahuljice'], ['Pirinç', 'Ekmek ve tahıl', '630 g', 'Riža'], ['Muz', 'Sebze ve meyve', '7 adet', 'Banane'], ['Elma', 'Sebze ve meyve', '7 adet', 'Jabuke'], ['Patates', 'Sebze ve meyve', '1,5 kg', 'Krompir'], ['Brokoli', 'Sebze ve meyve', '900 g', 'Brokula'], ['Zeytinyağı', 'Diğer', '250 ml', 'Maslinovo ulje']];
  docs[kok + 'cutplan'].hplan = JSON.stringify({ d: gun(-2), t: 1, n: 1, u: 'BA', og: 4, g: [0, 1, 2, 3, 4, 5, 6].map(() => ogun.map(([o, n, i, kcal, p, c, f, x]) => ({ o, n, i, kcal, p, c, f, ...(x && { x }) }))),
    l: liste.map(([n, g, m, bs], i) => ({ n, g, m, bs, ...(i < 3 && { a: 1 }) })), not: 'Tavuğu iki seferde pişirip buzdolabında saklayabilirsin.' });
  for (let i = -60; i <= 0; i++) {
    const d = gun(i), yol = kok + 'cutplan/ay/' + d.slice(0, 7), ay = docs[yol] = docs[yol] || { t: 1, log: {}, sets: {}, meals: {}, body: {} };
    const kayit = (id, n, q, kcal, p, c, f, o) => ({ id: id + (i + 60), n, q, kcal, p, c, f, src: 'fav', o });
    ay.log[d] = JSON.stringify([kayit('k', 'Yulaf, süt, muz', 1, 520, 22, 80, 10, 0), kayit('o', 'Tavuk pilav', 2, 1300, 100, 140, 28, 1), kayit('a', 'Protein tozu', 1, 120, 24, 3, 1, 3)]);
    const body = { su: 1500 + (-i % 3) * 250, uy: 6 + (-i % 3) * 0.5, uk: 3 };
    if (i % 7 === 0) Object.assign(body, { bel: 90 - i * 0.05, gog: 104, kol: 36 });
    if (i % 2 === 0) {
      ay.sets[d] = JSON.stringify({ 'Bench press': [true, true, true], 'Barbell row': [true, true, true], Squat: [true, true, true, true], 'Leg press': [true, true, true] });
      Object.assign(body, { ag: { 'Bench press': 60 + Math.round((i + 60) / 10) * 2.5, 'Barbell row': 55, Squat: 80, 'Leg press': 120 }, rp: { Squat: [6, 6, 6, 5], 'Leg press': [12, 11, 10], 'Bench press': [8, 8, 7], 'Barbell row': [10, 9, 9] } });
    }
    ay.body[d] = JSON.stringify(body);
  }
  docs[kok + 'takvim'] = { v: 1, t: 1, e: J({ e1: { n: 'Dişçi randevusu', d: gun(0), s: '10:00', b: '10:45', c: 1, yer: 'Sarajevo' }, e2: { n: 'Statik sınavı', d: gun(1), s: '09:00', b: '11:00', c: 2 },
    e3: { n: 'Uzun adlı bir etkinlik: arkadaşlarla göl kenarında yürüyüş', d: gun(4), de: gun(6), c: 3 }, e4: { n: 'Halı saha', d: gun(-5), s: '20:00', r: 'h', c: 4 } }) };
  docs[kok + 'animsatici'] = { v: 1, t: 1, l: JSON.stringify([{ id: 'g', n: 'Anımsatıcılar', c: 1 }, { id: 'k1', n: 'Okul', c: 3 }]), r: J({
    a1: { n: 'Kira öde', d: gun(-1), s: '12:00', p: 3, f: 1 }, a2: { n: 'Vitamin iç', d: gun(0), s: '21:00', r: 'g' }, a3: { n: 'Market: süt, yumurta', d: gun(0), a: [['süt', 1], ['yumurta', 0]] }, a4: { n: 'Kitap al', l: 'k1' }, a5: { n: 'Eski iş', ok: 5 } }) };
  docs[kok + 'butce'] = { v: 1, t: 1, cfg: JSON.stringify({ pb: 'BAM', kat: { e: [{ i: 'spor1', n: 'Spor', c: 1 }, { i: 'hayvan1', n: 'Evcil hayvan ve mama', c: 3 }], g: ['giyim'] }, lim: { t: 90000, k: { yemek: 12000, market: 30000 } }, tek: [{ i: 't1', a: 1799, k: 'eglence', n: 'Spotify', gn: 5, b: '2026-01' }, { i: 't2', a: 6500, k: 'fatura', n: 'Elektrik ve internet faturası', gn: 28, b: '2026-01' }] }) };
  const bKat = ['market', 'yemek', 'ulasim', 'yemek', 'eglence', 'market', 'okul'], bNot = ['Bingo', 'Ćevapi', '', 'Kahve', 'Sinema', '', 'Uzun adlı ders kitabı ve birkaç defter'];
  for (let i = -60; i <= 0; i++) {
    const d = gun(i), n = i + 60, yol = kok + 'butce/ay/' + d.slice(0, 7), ay = docs[yol] = docs[yol] || { t: 1, h: {} };
    ay.h['b' + n] = JSON.stringify({ a: 350 + (n * 137) % 2600, k: bKat[n % 7], d, ...(bNot[n % 7] && { n: bNot[n % 7] }), c: n + 1 });
    if (d.endsWith('-01')) { ay.h['k' + n] = JSON.stringify({ a: 25000, k: 'kira', d, n: 'Yurt', c: 1 }); ay.h['g' + n] = JSON.stringify({ a: 120000, g: 1, d, n: 'Burs', c: 2 }); }
  }
  docs[kok + 'ders'] = { v: 1, t: 1, cfg: JSON.stringify({ ns: { k: 5, i: 10, g: 6 } }),
    d: J({ d1: { n: 'Matematik II', c: 1, s: [[1, '09:00', '10:45', 'A201'], [3, '09:00', '10:45', 'A201']], hk: 12, kr: 6, og: 'Prof. Hodžić' }, d2: { n: 'Uzun adlı bir ders: Yapı malzemeleri ve laboratuvar uygulamaları', c: 2, s: [[1, '11:00', '12:45', 'Laboratuvar 3, zemin kat'], [2, '14:00', '15:30'], [4, '14:00', '15:30']], hk: 6, kr: 5 },
      d3: { n: 'Statik', c: 3, s: [[2, '09:00', '11:45', 'B12'], [5, '10:00', '11:45', 'B12']], hk: 4, kr: 4 }, d4: { n: 'İngilizce', c: 5, s: [[3, '12:00', '13:30', '', 0, 1], [3, '12:00', '13:30', 'C3', 0, 2]] }, d5: { n: 'Fizik I', kr: 6, p: '2026 Bahar' }, d6: { n: 'Kimya', c: 2, kr: 4, p: '2026 Bahar' } }),
    y: J({ y1: { d: 'd1', g: gun(-9), k: 2, s: '09:00' }, y2: { d: 'd1', g: gun(-20), k: 2, n: 'Hastaydım' }, y3: { d: 'd3', g: gun(-5), k: 3 }, y4: { d: 'd3', g: gun(-12), k: 3 } }),
    n: J({ n1: { d: 'd1', a: 'Vize', p: 7.5, w: 40, c: 1 }, n2: { d: 'd1', a: 'Ödev', p: 9, w: 10, c: 2 }, n3: { d: 'd3', a: 'Vize', p: 5.5, w: 40, c: 3 }, n4: { d: 'd2', a: 'Kısa sınav', p: 8, c: 4 }, n5: { d: 'd5', a: 'Final', p: 8, c: 5 }, n6: { d: 'd6', a: 'Final', p: 7, c: 6 } }),
    o: J({ o1: { d: 'd1', a: 'Sayfa 40, 1–5. sorular', g: gun(-1) }, o2: { d: 'd3', a: 'Vize', g: gun(1), s: '10:00', k: 1 }, o3: { d: 'd2', a: 'Laboratuvar raporu: beton basınç deneyi sonuçları', g: gun(4), n: 'PDF olarak yükle' }, o4: { d: 'd1', a: 'Final', g: gun(25), s: '09:00', k: 1 }, o5: { d: 'd1', a: 'Eski ödev', g: gun(-10), b: 1 } }),
    i: J({ i1: { d: 'd4', g: gun(0), s: '12:00' } }) };
  const dk = 60000, ms = +simdi;
  docs[kok + 'notlar'] = { v: 1, t: 1 };
  docs[kok + 'notlar/bolum/1'] = { t: 1, n: J({ n1: { b: 'Alışveriş', m: '☑ Süt\n☐ Yumurta\n☐ Ekmek\n☑ Peynir\n☐ Zeytin\n\nPazar: https://www.ornek.com/pazar\nMarket 033 123-456', t: ms - 90 * dk, c: 3, p: 1 }, n2: { b: 'Wi-Fi ve kapı kodu', m: 'Ev: misafir ağı\nApartman: 1903#', t: ms - 40 * 1440 * dk, c: 2, p: 1 },
    n3: { m: 'Uzun bir not: ' + 'tezin giriş bölümünde önce sorunu, sonra yöntemi anlat; kaynakları unutma. '.repeat(12), t: ms - 1440 * dk }, n4: { b: 'Film listesi', m: 'Kış Uykusu\nBir Zamanlar Anadolu’da', t: ms - 3 * 1440 * dk, c: 4 },
    n5: { m: 'https://www.ornek.com/cok/uzun/bir/adres/' + 'abcdef'.repeat(12), t: simdi - 5 * 1440 * dk, c: 5 }, n6: { b: 'Doğum günü fikirleri', m: 'Kitap, kulaklık ya da birlikte bir gezi', t: simdi - 400 * 1440 * dk, c: 1 }, n7: { m: 'Kısa not', t: simdi - 8 * 1440 * dk, c: 6 } }) };
  docs[kok + 'kelime'] = { v: 1, t: 1, cfg: '{"d":"de"}', s: Object.fromEntries([...Array(40)].map((_, i) => [gun(-i), i ? (i * 7) % 26 : 5]).filter(([, n]) => n)) };
  docs[kok + 'kelime/dil/de'] = { t: 1, n: J({ kw1: 'Geschwind: çabuk; Begrenzung: sınır. Uzun kelimeyi ikiye böl, önce sonunu söyle.', e1: 'Kapıyı “tür” diye çalan komşu' }), k: J({ kw1: { w: 'die Geschwindigkeitsbegrenzung', m: 'hız sınırı', o: 'Hier gibt es eine Geschwindigkeitsbegrenzung.', t: 1 }, kw2: { w: 'der Feierabend', m: 'iş çıkışı, paydos', t: 2 } }),
    i: J(Object.fromEntries([...Array(20)].flatMap((_, i) => [['a' + (i + 1), [5, gun(9), gun(-40)]], ['e' + (i + 1), [1 + i % 5, gun(i % 6 - 1), gun(-9), ...(i % 2 ? [1 + i % 7] : [])]]]).slice(0, 34))) };
  docs[kok + 'aliskanlik'] = { v: 1, t: 1, h: J({ a1: { n: 'Su iç', c: 1, k: 8, b: gun(-60), t: 1 }, a2: { n: 'Kitap oku', b: gun(-60), t: 2 }, a3: { n: 'Uzun adlı bir alışkanlık: yatmadan önce ertesi günün çantasını hazırla', c: 4, w: [1, 2, 3, 4, 5], b: gun(-60), t: 3 },
    a4: { n: 'Koşu', c: 2, hf: 3, b: gun(-60), t: 4 }, a5: { n: 'Haftalık temizlik', c: 3, w: [6], b: gun(-60), t: 5 }, a6: { n: 'Şekersiz ay', c: 5, b: gun(-90), t: 6, ar: 1 } }) };
  for (let i = -60; i <= 0; i++) {
    const d = gun(i), yol = kok + 'aliskanlik/ay/' + d.slice(0, 7), ay = docs[yol] = docs[yol] || { t: 1, k: {} }, g = '_' + d.slice(8);
    ay.k['a1' + g] = i ? 5 + (-i % 4) : 3; if (i % 9 && i) ay.k['a2' + g] = 1; if (i % 11) ay.k['a3' + g] = 1; if (i % 2) ay.k['a4' + g] = 1; if (i === -9) ay.k['izin' + g] = 1;
  }
  return docs;
}

const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/json' };
function sunucu() {
  const s = http.createServer((q, r) => {
    const yol = path.join(KOK, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!yol.startsWith(KOK + path.sep) || !fs.existsSync(yol)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': TUR[path.extname(yol)] || 'application/octet-stream' }); r.end(fs.readFileSync(yol));
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}

// Google Fonts yerine npm'deki aynı yazı tipi (internet gerekmez, ölçüler gerçeğe yakın)
const FONT = path.join(KOK, 'node_modules', '@fontsource');
const fontCss = () => [['barlow', [400, 500, 600]], ['barlow-condensed', [600, 700]]].flatMap(([p, ws]) => ws.map(w =>
  fs.readFileSync(path.join(FONT, p, w + '.css'), 'utf8').replace(/url\(\.\/files\/([^)]+)\)/g, `url(https://fonts.gstatic.com/${p}/$1)`))).join('\n');
// Sonra eklenen yönlendirme önce çalışır: testlerdeki "boş yazı tipi" yönlendirmesinin yerine de geçer
async function gercekYazi(page) {
  const css = fontCss();
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => {
    const u = new URL(r.request().url()), [, p, f] = u.pathname.split('/');
    if (u.hostname === 'fonts.googleapis.com') return r.fulfill({ contentType: 'text/css', body: css });
    return r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(FONT, p, 'files', path.basename(f))) });
  });
}

const olc = () => {
  const W = document.documentElement.clientWidth, ad = e => e.id ? '#' + e.id : (e.getAttribute('aria-label') || e.textContent || e.className || e.tagName).trim().slice(0, 24);
  const gorunur = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden'; };
  const kayar = e => { for (let p = e.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true; return false; };
  const kutu = e => (e.closest('label') || e).getBoundingClientRect(); // etiketin içindeki onay kutusunda etiket de dokunulur
  const tekil = a => [...new Set(a)].slice(0, 6);
  const hepsi = [...document.querySelectorAll('body *')].filter(gorunur);
  return {
    boy: document.documentElement.scrollHeight,
    kucuk: tekil(hepsi.filter(e => e.matches('button,a[href],select,input,textarea') && (kutu(e).height < 36 || kutu(e).width < 36)).map(ad)),
    // Aynı kutudaki komşu öğenin üstüne binen düğme/kutu (ör. düğmenin altına giren yazı)
    binen: tekil(hepsi.filter(e => {
      const k = e.nextElementSibling;
      if (!e.matches('button,a,input,select,textarea') || !k || !gorunur(k) || [e, k].some(x => /absolute|fixed|sticky/.test(getComputedStyle(x).position))) return false;
      const a = e.getBoundingClientRect(), b = k.getBoundingClientRect();
      return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2;
    }).map(ad)),
    // Yazısı kendi kutusundan taşan öğe (ör. düğmeye sığmayan uzun kelime) ya da içindekiler taşan satır (ör. "84,2 kg −0,5"). Takvimdeki kısa etiketler bilerek kesilir
    sigmayan: tekil(hepsi.filter(e => {
      const c = getComputedStyle(e);
      return e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 8 && !/auto|scroll/.test(c.overflowX) && c.display !== 'inline' && c.textOverflow !== 'ellipsis' && !e.matches('.ch,.hgb b')
        && (/flex|grid/.test(c.display) || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    }).map(e => (e.id ? '#' + e.id + ' ' : '') + '"' + e.textContent.trim().slice(0, 40) + '"').concat(
      // Sayı kutusu: içindeki sayı ya da boşken yazan ipucu kesilmesin
      hepsi.filter(e => e.matches('input[inputmode=decimal],input[inputmode=numeric]')).filter(e => {
        const c = getComputedStyle(e), t = document.createElement('canvas').getContext('2d');
        t.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
        const ic = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((g, k) => g - parseFloat(c[k]), e.offsetWidth);
        return t.measureText(e.value || e.placeholder).width > ic + 1;
      }).map(e => `${e.id ? '#' + e.id : e.getAttribute('aria-label')} kutusunda "${e.value || e.placeholder}"`))),
    // Yanındaki uzun yazı onay kutusunu sıkıştırınca kutu küçülür, kare kalmaz ve yazısı öbür satırlardan solda başlar
    ezik: tekil(hepsi.filter(e => e.matches('input[type=checkbox],input[type=radio]') && Math.abs(e.offsetWidth - e.offsetHeight) > 1).map(ad)),
    tasan: tekil(hepsi.filter(e => { const r = e.getBoundingClientRect(); return (r.right > W + 1 || r.left < -1) && !kayar(e); }).map(ad))
  };
};

async function main() {
  const arg = ad => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : ''; };
  const genislik = Number(arg('genislik')) || 360, koyu = process.argv.includes('--koyu'), bos = process.argv.includes('--bos');
  const ekranlar = arg('ekran') ? arg('ekran').split(',') : bos ? EKRANLAR : [...EKRANLAR, ...Object.keys(ACILAN)];
  const { chromium } = require('@playwright/test');
  const stub = fs.readFileSync(path.join(KOK, 'tests', 'firebase-stub.js'), 'utf8');
  const simdi = new Date(); simdi.setHours(19, 0, 0, 0);
  const hazir = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(fs.existsSync(hazir) ? { executablePath: hazir } : {});
  const srv = await sunucu(), site = `http://127.0.0.1:${srv.address().port}/`;
  fs.mkdirSync(CIKTI, { recursive: true });
  const tek = async ad => {
    const c = await browser.newContext({ viewport: { width: genislik, height: YUKSEKLIK }, isMobile: true, hasTouch: true, colorScheme: koyu ? 'dark' : 'light', locale: 'tr-TR', timezoneId: 'Europe/Sarajevo', serviceWorkers: 'block' });
    try {
      const page = await c.newPage(), hatalar = [];
      page.on('pageerror', e => hatalar.push(e.message));
      await page.addInitScript(s => { window.__TEST__ = s; }, { user: { uid: 'u-recep', email: 'ornek@test.com', emailVerified: true, password: 'x' }, docs: bos ? {} : ornekVeri(simdi) });
      await page.route(u => u.origin + '/' !== site, r => {
        const u = new URL(r.request().url());
        if (u.pathname.includes('/firebasejs/')) return r.fulfill({ contentType: 'text/javascript', body: u.pathname.includes('app-compat') ? stub : '' });
        return r.abort();
      });
      await gercekYazi(page);
      await page.clock.install({ time: simdi });
      const [ekran, dokun, kod] = ACILAN[ad] || [ad];
      await page.goto(site + '#' + ekran);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      if (dokun && !await page.locator(dokun).count()) return { ad: ad + ' (atlandı: ' + dokun + ' yok)', boy: 0, hatalar, kucuk: [], binen: [], sigmayan: [], ezik: [], tasan: [] }; // ör. hafta sonu bugünün dersi yok
      if (dokun) { await page.locator(dokun).first().click({ timeout: 5000 }); await page.waitForTimeout(300); }
      if (kod) { await page.evaluate(kod); await page.waitForTimeout(300); }
      const dosya = path.join(CIKTI, `${ad}-${genislik}${bos ? '-bos' : ''}${koyu ? '-koyu' : ''}.png`);
      await page.screenshot({ path: dosya, fullPage: !dokun });
      return { ad, hatalar, ...await page.evaluate(olc) };
    } finally { await c.close(); }
  };
  try {
    const sonuc = [], sira = [...ekranlar];
    await Promise.all([1, 2, 3].map(async () => { while (sira.length) sonuc.push(await tek(sira.shift())); }));
    sonuc.sort((a, b) => b.boy - a.boy);
    for (const s of sonuc) console.log([`${s.ad}: ${(s.boy / YUKSEKLIK).toFixed(1)} ekran boyu`, s.kucuk.length && 'küçük dokunma: ' + s.kucuk.join(', '), s.binen.length && 'ÜST ÜSTE: ' + s.binen.join(', '), s.tasan.length && 'TAŞAN: ' + s.tasan.join(', '), s.sigmayan.length && 'KUTUYA SIĞMAYAN: ' + s.sigmayan.join(', '), s.ezik.length && 'EZİK KUTU: ' + s.ezik.join(', '), s.hatalar.length && 'HATA: ' + s.hatalar.join(' | ')].filter(Boolean).join(' · '));
    console.log('Görüntüler: ' + path.relative(process.cwd(), CIKTI) + '/');
  } finally { await browser.close(); srv.close(); }
}

module.exports = { ornekVeri, EKRANLAR, ACILAN, olc, gercekYazi };
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
