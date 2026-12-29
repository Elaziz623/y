// Testler için sahte Firebase (compat API'nin uygulamada kullanılan kısmı).
// Durum: window.__TEST__ = { user: {uid,email,emailVerified,password}, docs: {path: data} }
// gercek: true ise sahte sunucu gerçeğe benzer: oturum ve veri uygulama kapanınca da durur (localStorage), internet yokken
// yazılanlar yerelde görünür ama yazma sözü bağlantı gelene kadar çözülmez, giriş ve sunucudan okuma hata verir.
(function () {
  const T = window.__TEST__ || {}, SAKLA = '__sahte', SAKLA_KAYIT = '__sahte-kayit';
  // Verinin durduğu yer: localStorage ya da (T.sunucuda, sanal telefon) deneme sunucusu. Chrome localStorage'ı diske geç yazar;
  // telefon uygulamayı kapatınca son yazılan kaybolur, gerçek Firebase'de böyle olmaz.
  const sor = (k, v) => { const x = new XMLHttpRequest(); x.open('POST', '/__sakla?' + k, false); x.send(v); return x.responseText || null; };
  const oku = k => T.sunucuda ? sor(k, '') : localStorage.getItem(k), koy = (k, v) => T.sunucuda ? sor(k, v) : localStorage.setItem(k, v);
  let sakli = null;
  if (T.gercek) {
    try { sakli = JSON.parse(oku(SAKLA) || 'null'); } catch (e) {}
    sessionStorage.removeItem('__fbstub');
    if (sakli) { T.docs = JSON.parse(oku(SAKLA_KAYIT)).docs; T.user = sakli.user; }
  }
  // Çıkışta uygulama önbelleği silip sayfayı yeniler; yenilemeden sonra durum sessionStorage'dan geri gelir.
  let after = null;
  try { after = JSON.parse(sessionStorage.getItem('__fbstub') || 'null'); } catch (e) {}
  const docs = after ? after.docs : Object.assign({}, T.docs || {});
  const listeners = {};           // path -> [cb]
  const authCbs = [];
  const calls = after ? after.calls : { resetMails: [], verifyMails: 0, deleted: [] };
  if (after) calls.reloaded = (calls.reloaded || 0) + 1;
  window.__fb = { docs, calls };

  const known = new Map([['recep@test.com', { sifre: 'dogru123', uid: 'u-recep', emailVerified: true }]]);
  // Şifre saklanmaz: uygulama yeniden açılınca kayıtlı hesap her şifreyi kabul eder
  const sifreTutar = (k, pw) => k.sifre === undefined || k.sifre === pw;
  let current = null;
  if (sakli) for (const [m, k] of sakli.hesaplar) known.set(m, k);
  const bagli = () => !T.gercek || navigator.onLine !== false;
  const agSart = () => { if (!bagli()) throw { code: 'auth/network-request-failed' }; };
  const sakla = () => {
    if (!T.gercek) return;
    koy(SAKLA_KAYIT, JSON.stringify({ docs, sunucu, kuyruk: kuyruk.map(w => ({ yaz: w.yaz, red: w.red })) }));
    koy(SAKLA, JSON.stringify({ hesaplar: [...known].map(([m, k]) => [m, { uid: k.uid, emailVerified: k.emailVerified }]), user: current && { uid: current.uid, email: current.email, emailVerified: current.emailVerified, isAnonymous: current.isAnonymous } }));
  };

  function makeUser(u) {
    return {
      uid: u.uid, email: u.email || null, emailVerified: !!u.emailVerified, isAnonymous: !!u.isAnonymous,
      async reload() { agSart(); if (this.email) this.emailVerified = !!known.get(this.email).emailVerified; },
      async linkWithCredential(c) {
        agSart();
        if (!this.isAnonymous) throw { code: 'auth/provider-already-linked' };
        if (known.has(c.email)) throw { code: 'auth/email-already-in-use' };
        known.set(c.email, { sifre: c.password, uid: this.uid, emailVerified: false });
        this.email = c.email; this.isAnonymous = false; calls.linked = c.email; sakla(); return { user: this };
      },
      async getIdToken() { return 'token'; },
      async sendEmailVerification() { agSart(); calls.verifyMails++; },
      async reauthenticateWithCredential(c) {
        agSart();
        if (!sifreTutar(known.get(this.email), c.password)) throw { code: 'auth/invalid-credential' };
      },
      async delete() { agSart(); if (this.email) known.delete(this.email); calls.deleted.push(this.uid); setUser(null); }
    };
  }
  function setUser(u) { current = u; authApi.currentUser = u; sakla(); setTimeout(() => authCbs.forEach(cb => cb(u)), 0); }

  if (T.user && !(after && after.out)) {
    if (!T.user.isAnonymous) known.set(T.user.email, { sifre: sakli ? undefined : T.user.password || 'dogru123', uid: T.user.uid, emailVerified: !!T.user.emailVerified });
    current = makeUser(Object.assign({}, T.user));
  }

  const authApi = {
    currentUser: current, languageCode: null,
    onAuthStateChanged(cb) { authCbs.push(cb); setTimeout(() => cb(current), 0); return () => {}; },
    async signInWithEmailAndPassword(email, pw) {
      agSart();
      const k = known.get(email);
      if (!k || !sifreTutar(k, pw)) throw { code: 'auth/invalid-credential' };
      const u = makeUser({ uid: k.uid, email, emailVerified: k.emailVerified }); setUser(u); return { user: u };
    },
    async createUserWithEmailAndPassword(email, pw) {
      agSart();
      if (known.has(email)) throw { code: 'auth/email-already-in-use' };
      if (!pw || pw.length < 6) throw { code: 'auth/weak-password' };
      const uid = 'u-' + known.size;
      known.set(email, { sifre: pw, uid, emailVerified: false });
      const u = makeUser({ uid, email, emailVerified: false }); setUser(u); return { user: u };
    },
    async signInAnonymously() {
      agSart();
      if (T.noAnon) throw { code: 'auth/operation-not-allowed' };
      const u = makeUser({ uid: 'g-' + Date.now(), isAnonymous: true }); setUser(u); return { user: u };
    },
    async sendPasswordResetEmail(email) { agSart(); calls.resetMails.push(email); },
    async signOut() { setUser(null); }
  };
  window.__verifyEmail = email => { known.get(email).emailVerified = true; sakla(); };

  /* ---------- Firestore ----------
     Gerçek SDK'nın olay sırası (tests/kurallar/sahte.mjs aynı adımları emülatörde de çalıştırıp ikisini karşılaştırır):
     set() hemen döner; dinleyiciler önce yazılanı bekliyor (hasPendingWrites) olarak görür, sonra yazma sözü biter, sonra
     dinleyiciler sunucudaki hâli görür (reddedildiyse eski hâl geri gelir). Geçersiz veri set() içinde hata fırlatır.
     sunucu: sunucudaki kayıtlar; kuyruk: onaylanmamış yazmalar; docs: ikisi birlikte (testler bunu okur). */
  const DEL = { __del: true };     // FieldValue.delete()
  const clone = v => v === undefined ? v : JSON.parse(JSON.stringify(v, (k, x) => x === DEL ? undefined : x));
  const harita = v => !!v && typeof v === 'object' && !Array.isArray(v) && v !== DEL;
  // set(..., {merge:true}): iç içe nesneler alan alan birleşir. Boş harita ({}) ise gerçek Firestore'daki gibi o alanın tamamını siler.
  // Olmayan haritanın içinden silme: telefon boş harita gösterir, sunucu haritayı hiç açmaz (sunucuda).
  function merge(cur, data, sunucuda) {
    const out = Object.assign({}, cur || {});
    for (const [k, v] of Object.entries(data)) {
      if (v === DEL) delete out[k];
      else if (harita(v) && Object.keys(v).length) {
        const x = merge(harita(out[k]) ? out[k] : {}, v, sunucuda);
        if (!sunucuda || k in out || Object.keys(x).length) out[k] = x;
      }
      else out[k] = clone(v);
    }
    return out;
  }
  // Gerçek SDK'nın set() içinde reddettiği veri hata fırlatır. Merge ile boş harita ve sayı olmayan sayı kabul edilir ama uygulamada
  // hep hatadır: konsola yazılır ki test kırmızı olsun.
  const gecersiz = m => { const e = new Error('Function DocumentReference.set() called with invalid data. ' + m); e.code = 'invalid-argument'; throw e; };
  function dogrula(v, birlesir, yol, dizide) {
    if (v === undefined || typeof v === 'function' || typeof v === 'symbol') gecersiz(`Unsupported field value: ${typeof v} (${yol})`);
    if (typeof v === 'number' && !Number.isFinite(v)) console.error('sayı olmayan değer yazıldı: ' + yol);
    if (v === DEL && (!birlesir || dizide)) gecersiz(`FieldValue.delete() cannot be used with set() unless you pass {merge:true} (${yol})`);
    if (Array.isArray(v)) { if (dizide) gecersiz(`Nested arrays are not supported (${yol})`); v.forEach(x => dogrula(x, birlesir, yol, true)); }
    else if (harita(v)) for (const [k, x] of Object.entries(v)) {
      if (!k) gecersiz(`Document fields must not be empty (${yol})`);
      if (/^__.*__$/.test(k)) gecersiz(`Document fields cannot begin and end with "__" (${yol}.${k})`);
      if (birlesir && !dizide && harita(x) && !Object.keys(x).length) console.error('merge ile boş harita yazıldı, alan silinir: ' + yol + '.' + k);
      dogrula(x, birlesir, yol + '.' + k, false);
    }
  }
  const BELGE_SINIRI = 1048576;
  const parentOf = p => p.slice(0, p.lastIndexOf('/'));
  let sunucu = sakli ? JSON.parse(oku(SAKLA_KAYIT)).sunucu : clone(docs), kuyruk = sakli ? JSON.parse(oku(SAKLA_KAYIT), (k, v) => v && v.__del ? DEL : v).kuyruk : [];
  const uygula = (eski, y, sunucuda) => y.sil ? undefined : y.merge ? merge(eski, y.data, sunucuda) : clone(y.data);
  const hali = (path, liste) => liste.reduce((v, w) => w.yaz.reduce((a, y) => y.path === path ? uygula(a, y) : a, v), sunucu[path]);
  const docsKur = paths => { for (const p of paths) { const v = hali(p, kuyruk); if (v === undefined) delete docs[p]; else docs[p] = v; } };
  // Dinleyicilerin gördüğü: sunucu + sırası gelmiş yazmalar (art arda iki yazmada ilk bildirimde sadece birincisi vardır)
  const gorulen = () => kuyruk.filter(w => w.yerel);
  const bekler = path => gorulen().some(w => w.yaz.some(y => y.path === path));

  let isler = Promise.resolve(), ag = Promise.resolve();
  // Ağ gecikmesi: ayrı bir görev (testlerin saati durdurması setTimeout'u da durdurur, bunu durdurmaz)
  const kanal = new MessageChannel(), kanalda = [];
  kanal.port1.onmessage = () => kanalda.shift()();
  const tik = () => new Promise(ok => { kanalda.push(ok); kanal.port2.postMessage(0); });
  const baglaninca = async () => { while (!bagli()) await new Promise(ok => window.addEventListener('online', ok, { once: true })); };
  async function gonder(w) {
    await isler;
    await tik();
    await baglaninca();
    if (!kuyruk.includes(w)) return;
    const yollar = [...new Set(w.yaz.map(y => y.path))];
    let hata = w.red || T.failWrites ? { code: 'permission-denied' } : null;
    if (!hata) {
      const yeni = yollar.map(p => [p, w.yaz.reduce((a, y) => y.path === p ? uygula(a, y, true) : a, sunucu[p])]);
      if (yeni.some(([, v]) => v && new Blob([JSON.stringify(v)]).size > BELGE_SINIRI)) hata = { code: 'invalid-argument', message: 'belge 1 MB sınırını aşıyor' };
      else for (const [p, v] of yeni) if (v === undefined) delete sunucu[p]; else sunucu[p] = v;
    }
    kuyruk = kuyruk.filter(x => x !== w);
    docsKur(yollar); sakla();
    if (w.ok) { if (hata) w.hata(hata); else w.ok(); }
    // Sunucudaki hâl, sözün ardından yapılan yeni yazmalardan önce bildirilir
    isler = isler.then(tik).then(() => bildir(yollar));
  }
  // Bir seferde yazılanlar (set, delete, batch): söz, sunucu onaylayınca biter
  function yolla(yaz) {
    const w = { yaz, red: !!T.failWrites }, soz = new Promise((ok, hata) => { w.ok = ok; w.hata = hata; });
    kuyruk.push(w);
    if (!w.red) calls.writes = (calls.writes || 0) + yaz.filter(y => !y.sil).length;
    const yollar = [...new Set(yaz.map(y => y.path))];
    docsKur(yollar); sakla();
    isler = isler.then(() => { w.yerel = true; bildir(yollar); });
    ag = ag.then(() => gonder(w));
    return soz;
  }
  // Uygulama kapanmadan önce gönderilememiş yazmalar: bağlantı gelince gider
  for (const w of kuyruk) { w.yerel = true; ag = ag.then(() => gonder(w)); }

  const docSnap = (path, onbellek) => {
    const v = hali(path, gorulen());
    return { id: path.split('/').pop(), exists: v !== undefined, data: () => clone(v), ref: docRef(path), metadata: { fromCache: !!onbellek || !bagli(), hasPendingWrites: bekler(path) } };
  };
  const colSnap = (path, onbellek) => {
    const list = [...new Set(Object.keys(sunucu).concat(gorulen().flatMap(w => w.yaz.map(y => y.path))))].filter(k => parentOf(k) === path).sort().map(k => docSnap(k, onbellek)).filter(d => d.exists);
    return { docs: list, size: list.length, empty: !list.length, forEach: f => list.forEach(f), metadata: { fromCache: !!onbellek || !bagli(), hasPendingWrites: list.some(d => d.metadata.hasPendingWrites) } };
  };
  // Veri de durum bilgisi de değişmediyse SDK bildirim göndermez
  const sonuncu = new Map(), imza = s => JSON.stringify([s.docs ? s.docs.map(d => [d.id, d.data()]) : s.data(), s.exists, s.metadata]);
  const ver = (cb, s) => { const i = imza(s); if (sonuncu.get(cb) === i) return; sonuncu.set(cb, i); cb(s); };
  function bildir(paths) {
    for (const p of paths) (listeners[p] || []).forEach(cb => ver(cb, docSnap(p)));
    for (const c of new Set(paths.map(parentOf))) (listeners['col:' + c] || []).forEach(cb => ver(cb, colSnap(c)));
  }
  // Dinleme başlayınca: telefonda kopya varsa önce o (fromCache), hemen ardından sunucudaki hâl
  function dinle(key, snap, varMi, cb) {
    (listeners[key] = listeners[key] || []).push(cb);
    const acik = () => (listeners[key] || []).includes(cb);
    setTimeout(async () => {
      if (!acik()) return;
      if (varMi() && bagli()) { ver(cb, snap(true)); await tik(); }
      if (acik()) ver(cb, snap());
    }, 0);
    return () => { listeners[key] = (listeners[key] || []).filter(f => f !== cb); sonuncu.delete(cb); };
  }
  if (T.gercek) for (const ad of ['online', 'offline']) window.addEventListener(ad, () => {
    for (const k of Object.keys(listeners)) listeners[k].forEach(cb => ver(cb, k.startsWith('col:') ? colSnap(k.slice(4)) : docSnap(k)));
  });

  function docRef(path) {
    return {
      path, id: path.split('/').pop(),
      collection(name) { return colRef(path + '/' + name); },
      onSnapshot(opts, cb) { return dinle(path, o => docSnap(path, o), () => docs[path] !== undefined, typeof opts === 'function' ? opts : cb); },
      async get() { if (!bagli() && !docs[path]) throw { code: 'unavailable' }; await isler; return docSnap(path); },
      set(data, o) { const m = !!(o && o.merge); dogrula(data, m, path); return yolla([{ path, data, merge: m }]); },
      delete() { calls.deleted.push(path); return yolla([{ path, sil: true }]); }
    };
  }
  let autoId = 0;
  function colRef(path) {
    return {
      path,
      doc(id) { return docRef(path + '/' + id); },
      async get() { await isler; return colSnap(path); },
      onSnapshot(opts, cb) { return dinle('col:' + path, o => colSnap(path, o), () => Object.keys(docs).some(k => parentOf(k) === path), typeof opts === 'function' ? opts : cb); },
      async add(data) { const r = docRef(path + '/id' + (++autoId)); await r.set(data); return r; }
    };
  }
  // Testler için: başka bir cihazın yazması (emitNow=false: değişiklik bu cihaza henüz ulaşmamış)
  window.__fb.put = (path, data, birles, emitNow = true) => {
    dogrula(data, !!birles, path);
    sunucu[path] = birles ? merge(sunucu[path], data, true) : clone(data);
    docsKur([path]); sakla();
    if (emitNow) bildir([path]);
  };
  function batch() {
    const yaz = [];
    return {
      set(ref, data, o) { const m = !!(o && o.merge); dogrula(data, m, ref.path); yaz.push({ path: ref.path, data: data, merge: m }); return this; },
      delete(ref) { calls.deleted.push(ref.path); yaz.push({ path: ref.path, sil: true }); return this; },
      commit() { if (!T.failWrites) calls.batches = (calls.batches || 0) + 1; return yolla(yaz); }
    };
  }

  let terminated = false;
  const fsApi = {
    enablePersistence: async () => {}, collection: name => colRef(name), batch,
    async waitForPendingWrites() { await ag; if (T.pendingForever) await new Promise(() => {}); },
    async terminate() { terminated = true; calls.terminated = true; },
    async clearPersistence() {
      if (!terminated) throw { code: 'failed-precondition' };
      calls.cleared = (calls.cleared || 0) + 1;
      if (T.gercek) return;
      sessionStorage.setItem('__fbstub', JSON.stringify({ docs, calls, out: !current }));
    }
  };
  const auth = () => authApi;
  auth.EmailAuthProvider = { credential: (email, password) => ({ email, password }) };
  const firestore = () => fsApi;
  firestore.FieldValue = { delete: () => DEL };
  window.firebase = { initializeApp() {}, auth, firestore };
})();
