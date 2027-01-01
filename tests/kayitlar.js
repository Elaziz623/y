// Her kayıt türünden, bütün alanları dolu örnekler. Üç yerde kullanılır:
//  - tests/kayit-kaybi.spec.js: form açılıp değiştirilmeden kaydedilince hiçbir alan kaybolmuyor; temizleme işlevlerinin
//    tanıdığı her alan burada var mı (yeni alan ekleyip buraya yazmazsan o test kırmızı olur)
//  - tests/kurallar/kurallar.mjs: firestore.rules bu belgelerin hepsini kabul ediyor
// "Bugün" 2026-12-09 (Çarşamba) sayılır. Bir uygulamaya alan ya da kayıt türü eklersen örneğini buraya ekle.
const BUGUN = '2026-12-09', KOK = 'users/u-recep/apps/', MS = new Date(BUGUN + 'T08:00:00+01:00').getTime();

const TAKVIM = {
  tek: { n: 'Konferans', d: '2026-12-10', s: '10:00', de: '2026-12-11', b: '11:30', c: 2, h: 60, yer: 'Sarajevo', ll: [43.85, 18.4], not: 'Kartını al\nikinci satır' },
  tumgun: { n: 'Tatil', d: '2026-12-12', h: 1440 },
  hafta: { n: 'Halı saha', d: '2026-12-07', s: '20:00', b: '21:00', r: 'h', i: 2, w: [1, 3], u: '2027-03-01', x: ['2026-12-21'] },
  ay: { n: 'Toplantı', d: '2026-12-14', r: 'a', m: 'n', k: 6, u: '2027-05-10' },
  ayson: { n: 'Ay sonu', d: '2026-12-28', r: 'a', m: 's', i: 3 },
  yil: { n: 'Doğum günü', d: '2026-12-15', r: 'y' }
};
const TAKVIM_CFG = { ilk: 0, tat: 'TR', fit: false };
const ANIMSATICI = {
  tek: { n: 'Kira öde', c: MS - 5000, l: 'k1', d: '2026-12-10', s: '09:30', not: 'Banka uygulamasından\nya da şubeden', f: 1, p: 3, a: [['Dekont al', 1], ['Ev sahibine yaz', 0]] },
  haftaici: { n: 'Vitamin', c: MS - 4000, d: '2026-12-10', s: '08:00', r: 'h', w: [1, 2, 3, 4, 5], u: '2027-01-31' },
  aralik: { n: 'Çiçek sula', c: MS - 3000, d: '2026-12-11', r: 'g', i: 3 },
  gunsuz: { n: 'Kitap al', c: MS - 2000, p: 1 },
  bitmis: { n: 'Eski iş', c: MS - 1000, ok: MS - 500 }
};
const ANIMSATICI_LISTE = [{ id: 'g', n: 'Anımsatıcılar', c: 1 }, { id: 'k1', n: 'Okul', c: 3 }];
const BUTCE = {
  harcama: { a: 1250, d: '2026-12-08', k: 'market', n: 'Ekmek, süt', c: MS - 3000 },
  kendi: { a: 3000, d: '2026-12-07', k: 'spor1', c: MS - 2500 },
  gelir: { a: 150000, d: '2026-12-01', g: 1, n: 'Maaş', c: MS - 2000 },
  t1_202612: { a: 45000, d: '2026-12-05', k: 'kira', n: 'Kira', c: MS - 1000 }
};
// yeniAyar: sonraki sürümlerin ekleyeceği bir ayar; bu sürüm tanımasa da silmemeli
const BUTCE_CFG = { pb: 'EUR', ab: 5, lim: { t: 90000, k: { yemek: 12000, spor1: 4000 } }, kat: { e: [{ i: 'spor1', n: 'Spor', c: 1 }], g: ['giyim'] }, tek: [{ i: 't1', a: 45000, gn: 5, b: '2026-10', k: 'kira', n: 'Kira', ge: ['2026-11'] }], yeniAyar: 1 };
const DERS = {
  d: {
    mat: { n: 'Matematik', c: 3, s: [[1, '09:00', '10:45', 'A201', 2], [3, '12:00', '13:30', '', 0, 1], [3, '14:00', '15:30', 'C3', 1, 2], [4, '08:00', '09:00', 'Lab'], [5, '08:00', '09:00']], hk: 10, kr: 4.5, og: 'Prof. Hodžić' },
    eski: { n: 'Fizik', kr: 6, p: '2026 Bahar', ns: { k: 0, i: 4, g: 2, h: [['AA', 4], ['BA', 3.5], ['FF', 0]] } }
  },
  y: { y1: { d: 'mat', g: '2026-12-07', k: 2, s: '09:00', n: 'Hastaydım' } },
  n: { n1: { d: 'mat', a: 'Vize', p: 7.5, w: 40, c: MS - 3000 }, n2: { d: 'eski', a: 'Final', p: 3.5, h: 'BA', w: 60, c: MS - 2000 } },
  o: {
    odev: { d: 'mat', a: 'Sayfa 40, 1–5. sorular', g: '2026-12-10', s: '09:00', b: 1, n: 'PDF olarak yükle' },
    sinav: { d: 'mat', a: 'Final', g: '2026-12-20', s: '10:00', k: 1, n: 'Hesap makinesi al' }
  },
  i: { i1: { d: 'mat', g: '2026-12-14', s: '09:00' } }
};
const DERS_CFG = { ns: { k: 5, i: 10, g: 6 }, yeniAyar: 1 };
const ALISKANLIK = {
  a1: { n: 'Su iç', b: '2026-11-01', t: MS - 5000, c: 1, k: 8 },
  a2: { n: 'Koşu', b: '2026-11-01', t: MS - 4000, c: 2, hf: 3, e: [{ d: '2026-11-20', w: [1, 3, 5], k: 2 }, { d: '2026-12-01', ar: 1 }, { d: '2026-12-05', hf: 2 }] },
  a3: { n: 'Kitap oku', b: '2026-11-01', t: MS - 3000, c: 4, w: [1, 2, 3, 4, 5], k: 2 },
  a4: { n: 'Şekersiz ay', b: '2026-10-01', t: MS - 2000, c: 5, ar: 1, e: [{ d: '2026-11-01' }] }
};
const NOTLAR = { n1: { m: '☑ Süt\n☐ Yumurta\n\nPazar: https://www.ornek.com', t: MS - 9e6, b: 'Alışveriş', s: MS - 8e6, c: 3, p: 1 }, n2: { m: 'Başlıksız not', t: MS - 7e6 } };
const KELIME = { k1: { w: 'die Geschwindigkeit', m: 'hız', t: MS - 3000, o: 'Die Geschwindigkeit ist hoch.' }, k2: { w: 'gehen', m: 'gitmek', t: MS - 2000 } };
const KELIME_CFG = { d: 'de', y: 15, o: 1, l: 0, a: 0, h: 20, u: 12, v: 2 };
const KELIME_DURUM = { a1: [3, '2026-12-12', '2026-12-01', 2], a2: [1, '2026-12-09', ''], k1: [5, '2027-01-02', '2026-11-01'] };
const KELIME_NOT = { a1: 'Hallo: telefon açar gibi', k1: 'geschwind = çabuk' };
const FIT_CFG = {
  mode: 'cut', goalLo: 72, goalHi: 74, kcalLo: 2200, kcalHi: 2400, protLo: 150, protHi: 170, fatLo: 60, fatHi: 75, carbLo: 200, carbHi: 260, lossLo: 0.5, lossHi: 0.7, rest: 120, su: 2500, saved: 1,
  days: { 0: '', 1: 'UA', 2: '', 3: 'LA', 4: '', 5: '', 6: '' }, times: { 0: '', 1: '16:00–17:15', 2: '', 3: '11:00', 4: '', 5: '', 6: '' }, meals: [['Kahvaltı', '3 yumurta', 460, 31]],
  workouts: { UA: { n: 'Üst A', s: 'Üst vücut', x: [['Bench press', 3, '6–8'], ['Barbell row', 3, '8–10']] }, LA: { n: 'Alt A', s: 'Alt vücut', x: [['Squat', 4, '6–8']] } },
  restEx: { 'Bench press': 180 }, notes: { Squat: 'Kemeri unutma' }
};
const FIT_AY = {
  log: [{ id: 'f1', n: 'Yulaf', q: 1.5, kcal: 520, p: 22, c: 80, f: 10, src: 'fav', o: 0, t: MS - 1000 }],
  sets: { 'Bench press': [true, true, false] }, meals: [true, false], body: { su: 1500, uy: 7.5, uk: 4, bel: 90.5, gog: 104, kol: 36, ag: { 'Bench press': 62.5 }, rp: { 'Bench press': [8, 7] } }
};

const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const belgeler = () => ({
  [KOK + 'cutplan']: { v: 2, t: 1, cfg: JSON.stringify(FIT_CFG), foods: JSON.stringify([{ id: 'a', n: 'Yulaf', d: '80 g', kcal: 520, p: 22, c: 80, f: 10 }]), kg: JSON.stringify({ 'Bench press': 62.5 }), w: { '2026-12-07': 80.4, '2026-12-08': 80.2 }, data: '{}' },
  [KOK + 'cutplan/ay/2026-12']: Object.assign({ t: 1 }, Object.fromEntries(Object.entries(FIT_AY).map(([k, v]) => [k, { '2026-12-07': JSON.stringify(v) }]))),
  [KOK + 'takvim']: { v: 1, t: 1, e: J(TAKVIM), cfg: JSON.stringify(TAKVIM_CFG) },
  [KOK + 'animsatici']: { v: 1, t: 1, r: J(ANIMSATICI), l: JSON.stringify(ANIMSATICI_LISTE) },
  [KOK + 'butce']: { v: 1, t: 1, cfg: JSON.stringify(BUTCE_CFG) },
  [KOK + 'butce/ay/2026-12']: { t: 1, h: J(BUTCE) },
  [KOK + 'ders']: { v: 1, t: 1, cfg: JSON.stringify(DERS_CFG), d: J(DERS.d), y: J(DERS.y), n: J(DERS.n), o: J(DERS.o), i: J(DERS.i) },
  [KOK + 'aliskanlik']: { v: 1, t: 1, h: J(ALISKANLIK) },
  [KOK + 'aliskanlik/ay/2026-12']: { t: 1, k: { a1_08: 8, a1_09: 3, a3_08: 2, izin_07: 1 } },
  [KOK + 'notlar']: { v: 1, t: 1 },
  [KOK + 'notlar/bolum/1']: { t: 1, n: J(NOTLAR) },
  [KOK + 'kelime']: { v: 1, t: 1, cfg: JSON.stringify(KELIME_CFG), s: { '2026-12-07': 14, '2026-12-08': 22, 'b2026-12-08': 1 } },
  [KOK + 'kelime/dil/de']: { t: 1, k: J(KELIME), i: J(KELIME_DURUM), n: J(KELIME_NOT) }
});

module.exports = { BUGUN, KOK, TAKVIM, TAKVIM_CFG, ANIMSATICI, ANIMSATICI_LISTE, BUTCE, BUTCE_CFG, DERS, DERS_CFG, ALISKANLIK, NOTLAR, KELIME, KELIME_CFG, KELIME_DURUM, KELIME_NOT, FIT_CFG, FIT_AY, belgeler };
