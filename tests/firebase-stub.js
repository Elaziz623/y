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
    if (sakli) { T.docs = JSON.parse(oku(SAKLA_KAYIT)); T.user = sakli.user; }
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
    koy(SAKLA_KAYIT, JSON.stringify(docs));
    koy(SAKLA, JSON.stringify({ hesaplar: [...known].map(([m, k]) => [m, { uid: k.uid, emailVerified: k.emailVerified }]), user: current && { uid: current.uid, email: current.email, emailVerified: current.emailVerified, isAnonymous: current.isAnonymous } }));
  };
  // İnternet yokken yapılan yazmalar: bağlantı gelince hepsi birlikte gider
  const bekleyen = new Set();
  const gonder = async paths => {
    if (bagli()) return;
    paths.forEach(p => bekleyen.add(p));
    paths.forEach(emit);
    await new Promise(ok => window.addEventListener('online', ok, { once: true }));
  };
  if (T.gercek) for (const ad of ['online', 'offline']) window.addEventListener(ad, () => {
    if (ad === 'online') bekleyen.clear();
    for (const k of Object.keys(listeners)) if (!k.startsWith('col:')) emit(k); else listeners[k].forEach(cb => cb(colSnap(k.slice(4))));
  });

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

  const DEL = { __del: true };     // FieldValue.delete()
  const clone = v => v === undefined ? v : JSON.parse(JSON.stringify(v, (k, x) => x === DEL ? undefined : x));
  // set(..., {merge:true}): iç içe nesneler alan alan birleşir. Boş harita ({}) ise gerçek Firestore'daki gibi o alanın tamamını siler
  // (emülatörde doğrulandı). Uygulamada bu hep hatadır, konsola yazılır ki yazan her test kırmızı olsun.
  function merge(cur, data) {
    const out = Object.assign({}, cur || {});
    for (const [k, v] of Object.entries(data)) {
      if (v === DEL) delete out[k];
      else if (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) { console.error('merge ile boş harita yazıldı, alan silinir: ' + k); out[k] = {}; }
      else if (v && typeof v === 'object' && !Array.isArray(v)) out[k] = merge(out[k] && typeof out[k] === 'object' ? out[k] : {}, v);
      else out[k] = clone(v);
    }
    return out;
  }
  const parentOf = p => p.slice(0, p.lastIndexOf('/'));
  function write(path, data, o) {
    if (T.failWrites) throw { code: 'permission-denied' };
    for (const v of Object.values(data)) if (v === DEL && !(o && o.merge)) throw new Error('delete() sadece merge ile');
    docs[path] = o && o.merge ? merge(docs[path], data) : clone(data);
    calls.writes = (calls.writes || 0) + 1;
    sakla();
  }
  const docSnap = path => ({ id: path.split('/').pop(), exists: !!docs[path], data: () => clone(docs[path]), ref: docRef(path), metadata: { fromCache: !bagli(), hasPendingWrites: bekleyen.has(path) } });
  const colSnap = path => {
    const list = Object.keys(docs).filter(k => parentOf(k) === path).sort().map(docSnap);
    return { docs: list, size: list.length, empty: !list.length, forEach: f => list.forEach(f), metadata: { fromCache: !bagli(), hasPendingWrites: list.some(d => bekleyen.has(path + '/' + d.id)) } };
  };

  function docRef(path) {
    return {
      path, id: path.split('/').pop(),
      collection(name) { return colRef(path + '/' + name); },
      onSnapshot(opts, cb) {
        if (typeof opts === 'function') cb = opts;
        (listeners[path] = listeners[path] || []).push(cb);
        setTimeout(() => emit(path), 0);
        return () => { listeners[path] = (listeners[path] || []).filter(f => f !== cb); };
      },
      async get() { if (!bagli() && !docs[path]) throw { code: 'unavailable' }; return docSnap(path); },
      async set(data, o) { write(path, data, o); emit(path); await gonder([path]); },
      async delete() { delete docs[path]; calls.deleted.push(path); sakla(); emit(path); await gonder([path]); }
    };
  }
  let autoId = 0;
  function colRef(path) {
    return {
      path,
      doc(id) { return docRef(path + '/' + id); },
      async get() { return colSnap(path); },
      onSnapshot(opts, cb) {
        if (typeof opts === 'function') cb = opts;
        const key = 'col:' + path;
        (listeners[key] = listeners[key] || []).push(cb);
        setTimeout(() => cb(colSnap(path)), 0);
        return () => { listeners[key] = (listeners[key] || []).filter(f => f !== cb); };
      },
      async add(data) {
        if (T.failWrites) throw { code: 'permission-denied' };
        const id = 'id' + (++autoId); docs[path + '/' + id] = data; sakla(); return docRef(path + '/' + id);
      }
    };
  }
  function emit(path) {
    const snap = docSnap(path);
    (listeners[path] || []).forEach(cb => cb(snap));
    const col = parentOf(path);
    (listeners['col:' + col] || []).forEach(cb => cb(colSnap(col)));
  }
  // Testler için: başka bir cihazın yazması (emit=false: değişiklik bu cihaza henüz ulaşmamış)
  window.__fb.put = (path, data, merge, emitNow = true) => { docs[path] = merge ? merge_(docs[path], data) : clone(data); if (emitNow) emit(path); };
  const merge_ = (a, b) => merge(a, b);
  function batch() {
    const ops = [];
    return {
      set(ref, data, o) { ops.push(() => write(ref.path, data, o)); ops.push(ref.path); return this; },
      async commit() {
        if (T.failWrites) throw { code: 'permission-denied' };
        const paths = [];
        for (const op of ops) if (typeof op === 'function') op(); else paths.push(op);
        calls.batches = (calls.batches || 0) + 1;
        [...new Set(paths)].forEach(emit);
        await gonder([...new Set(paths)]);
      }
    };
  }

  let terminated = false;
  const fsApi = {
    enablePersistence: async () => {}, collection: name => colRef(name), batch,
    async waitForPendingWrites() { if (!bagli()) await new Promise(ok => window.addEventListener('online', ok, { once: true })); if (T.pendingForever) await new Promise(() => {}); },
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
