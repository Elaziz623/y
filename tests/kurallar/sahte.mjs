// Testlerin sahte Firestore'u (tests/firebase-stub.js) gerçeği gibi mi davranıyor?
// Aynı adımlar hem gerçek SDK + emülatörde (firestore.rules ile) hem sahtede çalışır; dinleyicilere gelen bildirimler, yazma
// sözlerinin sonucu ve kayıtların son hâli aynı olmalı. Uygulamada yeni bir Firestore özelliği kullanınca buraya adım ekle.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { readFileSync } from 'fs';
import vm from 'vm';

firebase.firestore.setLogLevel('silent');
const oku = ad => readFileSync(new URL(ad, import.meta.url), 'utf8');
const bek = ms => new Promise(r => setTimeout(r, ms));

async function gercek() {
  const env = await initializeTestEnvironment({ projectId: 'demo-y', firestore: { rules: oku('../../firestore.rules'), host: '127.0.0.1', port: 8085 } });
  await env.clearFirestore();
  const ctx = (k, u) => env.authenticatedContext(k, u).firestore(), kim = { email: 'a@x.com', email_verified: true };
  const db = ctx('a', kim), baska = ctx('a', kim);
  return { db, DEL: firebase.firestore.FieldValue.delete(), internet: a => a ? db.enableNetwork() : db.disableNetwork(), red: async f => f(), baskasi: (yol, v, o) => baska.doc(yol).set(v, o), sakin: () => bek(300), bitir: () => env.cleanup() };
}
function sahte() {
  const w = new EventTarget(), depo = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
  w.__TEST__ = { gercek: true };
  const navigator = { onLine: true };
  vm.runInNewContext(oku(process.env.SAHTE || '../firebase-stub.js'), { window: w, navigator, localStorage: depo(), sessionStorage: depo(), setTimeout, MessageChannel, Blob, console: { error() {} } });
  const kok = w.firebase.firestore();
  const db = { doc: yol => { const [k, ...p] = yol.split('/'); return p.reduce((r, x, i) => i % 2 ? r.collection(x) : r.doc(x), kok.collection(k)); }, batch: () => kok.batch() };
  db.collection = yol => { const i = yol.lastIndexOf('/'); return db.doc(yol.slice(0, i)).collection(yol.slice(i + 1)); };
  return {
    db, DEL: w.firebase.firestore.FieldValue.delete(),
    internet: async a => { navigator.onLine = a; w.dispatchEvent(new Event(a ? 'online' : 'offline')); },
    // Kuralları sahte bilmez: reddedilecek yazmayı test söyler
    red: async f => { w.__TEST__.failWrites = true; const x = f(); w.__TEST__.failWrites = false; return x; },
    baskasi: async (yol, v, o) => w.__fb.put(yol, v, !!(o && o.merge)), sakin: () => bek(30), bitir: async () => {}
  };
}

const TAK = 'users/a/apps/takvim', BUT = 'users/a/apps/butce', AY = BUT + '/ay';
const sirali = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sirali(v[k])])) : v;
const J = v => v === undefined ? 'yok' : JSON.stringify(sirali(v)).slice(0, 200);
const ADIM = {
  'ilk yazma': o => o.yaz(TAK, { v: 1, t: 1, e: { a: '1' } }, true),
  'merge var olan kayda dokunmaz': o => o.yaz(TAK, { t: 2, e: { b: '2', 'a.b': '3' } }, true),
  'tek alan silme': o => o.yaz(TAK, { t: 3, e: { a: o.DEL } }, true),
  'olmayan alanı silme': o => o.yaz(TAK, { t: 4, e: { yok: o.DEL } }, true),
  'merge ile boş harita alanı siler': o => o.yaz(TAK, { t: 5, e: {} }, true),
  'olmayan haritaya silme': async o => { await o.yaz(TAK, { v: 1, t: 6 }, false); await o.yaz(TAK, { t: 7, e: { a: o.DEL } }, true); },
  'haritanın üstüne metin, metnin üstüne harita': async o => { await o.yaz(TAK, { t: 8, cfg: { a: 1 }, e: { x: '1' } }, true); await o.yaz(TAK, { t: 9, cfg: '{}' }, true); await o.yaz(TAK, { t: 10, cfg: { b: { c: 2 } } }, true); },
  'dizi birleşmez, değişir': async o => { await o.yaz(TAK, { t: 11, cfg: [1, 2] }, true); await o.yaz(TAK, { t: 12, cfg: [3] }, true); },
  'merge olmadan baştan yazma': o => o.yaz(TAK, { v: 1, t: 13, e: { k: '1' } }, false),
  'son alanı silme boş harita bırakır': o => o.yaz(TAK, { t: 14, e: { k: o.DEL } }, true),
  'aynı anda iki yazma': async o => { const p = [o.yaz(TAK, { t: 15, e: { p: '1' } }, true), o.yaz(TAK, { t: 16, e: { q: '2' } }, true)]; await Promise.all(p); },
  'kuralın reddettiği yazma geri alınır': o => o.red(() => o.yaz(BUT, { v: 1, t: 17, cfg: 5 }, true)),
  'batch': o => o.toplu([[AY + '/2026-12', { t: 18, h: { a: '1' } }], [BUT, { v: 1, t: 18, cfg: '{}' }]]),
  'reddedilen batch hiçbir şey yazmaz': o => o.red(() => o.toplu([[AY + '/2026-11', { t: 19, h: { b: '1' } }], [BUT, { v: 1, t: 19, cfg: 5 }]])),
  'reddedilenden sonraki yazma kalır': async o => { const a = o.red(() => o.yaz(BUT, { t: 20, cfg: 6 }, true)), b = o.yaz(BUT, { t: 21, cfg: '{"b":1}' }, true); await a; await b; },
  'başka cihaz yazar': o => o.baskasi(BUT, { v: 1, t: 22, cfg: '{"c":1}' }, { merge: true }),
  'belge silme': o => o.sil(AY + '/2026-12'),
  'internet yokken yazma, silme ve bağlanma': async o => {
    await o.internet(false); await o.sakin(); o.log('kapalı');
    const p = [o.yaz(BUT, { t: 23, cfg: '{"d":1}' }, true), o.yaz(AY + '/2026-10', { t: 23, h: { z: '1' } }, true), o.yaz(AY + '/2026-10', { t: 24, h: { y: '1', z: o.DEL } }, true)];
    await o.sakin(); o.log('açılıyor'); await o.internet(true); await Promise.all(p);
  },
  'internet yokken yazılan reddedilirse sadece o geri alınır': async o => {
    await o.internet(false); await o.sakin();
    const p = [o.red(() => o.yaz(BUT, { t: 25, cfg: 7 }, true)), o.yaz(AY + '/2026-10', { t: 25, h: { x: '1' } }, true)];
    await o.sakin(); o.log('açılıyor'); await o.internet(true); await Promise.all(p);
  },
  '1 MB sınırı': o => o.yaz(TAK, { t: 26, cfg: 'x'.repeat(1100000) }, true),
  'geçersiz veri hata fırlatır': async o => {
    for (const [ad, v] of Object.entries({ undefined: { e: { x: undefined } }, 'dizide undefined': { e: [undefined] }, 'iç içe dizi': { e: [[1]] }, 'dizide nesnede dizi': { cfg: [{ a: [1] }] }, 'boş anahtar': { e: { '': 1 } }, '__x__': { e: { __x__: 1 } }, 'işlev': { t: () => 1 }, 'dizide silme': { e: [o.DEL] } })) await o.dene(ad, () => o.db.doc(TAK).set(v, { merge: true }));
    await o.dene('merge olmadan silme', () => o.db.doc(TAK).set({ t: o.DEL }));
    await o.dene('batch undefined', () => { o.db.batch().set(o.db.doc(TAK), { e: { x: undefined } }, { merge: true }); });
  }
};

async function calistir(ortam) {
  const kayit = {}; let g = null;
  const o = Object.assign({}, ortam, {
    log: x => { for (const k of Object.values(g)) k.push('-- ' + x); },
    soz: p => p.then(() => { g.soz.push('yazıldı'); }, e => { g.soz.push('reddedildi ' + e.code); }),
    yaz: (yol, v, merge) => o.soz(ortam.db.doc(yol).set(v, merge ? { merge: true } : {})),
    sil: yol => o.soz(ortam.db.doc(yol).delete()),
    toplu: l => { const b = ortam.db.batch(); for (const [yol, v] of l) b.set(ortam.db.doc(yol), v, { merge: true }); return o.soz(b.commit()); },
    dene: async (ad, f) => { try { await f(); g.soz.push(ad + ': kabul'); } catch (e) { g.soz.push(ad + ': ' + e.code); } }
  });
  const yeni = () => ({ soz: [], ana: [], tak: [], kol: [] });
  g = yeni();
  const im = s => (s.metadata.hasPendingWrites ? ' bekliyor' : '') + (s.metadata.fromCache ? ' telefondan' : '');
  // Bildirimlerin sırası ve sözlerin sırası ayrı ayrı karşılaştırılır. Birbirine göre sıraları gerçekte de değişiyor (yazma sözü ile
  // bildirim ayrı yollardan gelir; bilgisayar yavaşken yer değiştirir): uygulama ona güvenmemeli
  ortam.db.doc(BUT).onSnapshot({ includeMetadataChanges: true }, s => g.ana.push(J(s.data()) + im(s)));
  ortam.db.doc(TAK).onSnapshot({ includeMetadataChanges: true }, s => g.tak.push(J(s.data()) + im(s)));
  ortam.db.collection(AY).onSnapshot({ includeMetadataChanges: true }, q => g.kol.push(q.docs.map(d => d.id + J(d.data())).join() + im(q)));
  await ortam.sakin(); await ortam.sakin();
  for (const [ad, is] of Object.entries(ADIM)) {
    g = kayit[ad] = yeni();
    await is(o); await ortam.sakin();
    for (const yol of [BUT, TAK]) g.soz.push('son ' + J((await ortam.db.doc(yol).get()).data()));
    g.soz.push('son ' + (await ortam.db.collection(AY).get()).docs.map(d => d.id + J(d.data())).join());
  }
  await ortam.bitir();
  return kayit;
}

const [a, b] = [await calistir(await gercek()), await calistir(sahte())];
let hata = 0;
for (const ad of Object.keys(ADIM)) for (const k of ['soz', 'ana', 'tak', 'kol']) {
  const x = a[ad][k].join('\n    '), y = b[ad][k].join('\n    ');
  if (x !== y) { hata++; console.log(`FAIL ${ad} (${k})\n  gerçek:\n    ${x}\n  sahte:\n    ${y}`); }
}
console.log(hata ? `${hata} fark var: tests/firebase-stub.js gerçek Firestore'dan ayrılıyor` : `ok   sahte Firestore ${Object.keys(ADIM).length} adımda gerçeğiyle aynı`);
process.exit(hata ? 1 : 0);
