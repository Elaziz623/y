// Y Notlar: ilk not, kendiliğinden kaydetme, arama, renk ve sabitleme, silme/geri alma, boş not, başka cihaz, bölümlere yerleştirme.
const { test, expect, clickReload } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/notlar', BOL = DOC + '/bolum/';
const SIMDI = new Date('2026-12-23T10:00:00+01:00'), MS = +SIMDI, GUN = 86400000;
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const bolum = (page, no = 1) => page.evaluate(d => Object.fromEntries(Object.entries((window.__fb.docs[d] || {}).n || {}).filter(([, v]) => v.length > 1).map(([k, v]) => [k, JSON.parse(v)])), BOL + no);
const kart = (page, ad) => page.locator('.ynk', { hasText: ad });

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('ilk açılış', () => {
  test.use({ state: { user: RECEP, docs: {} } });

  test('ilk not yazılır, durunca kendiliğinden kaydedilir, listede görünür', async ({ page }) => {
    await page.goto('/#ana');
    await page.click('.tile >> text=Y Notlar');
    await page.click('#ynIlk');
    await expect(page.locator('#ynM')).toBeFocused();
    await page.fill('#ynM', '<b>Süt</b> al\nEkmek');
    await expect(page.locator('#ynSt')).toHaveText('Yazılıyor…');
    expect(await bolum(page)).toEqual({});
    await page.clock.runFor(3100);
    await expect(page.locator('#ynSt')).toHaveText('Kaydedildi');
    expect(Object.values(await bolum(page))).toEqual([{ m: '<b>Süt</b> al\nEkmek', t: expect.any(Number) }]);
    expect(await page.evaluate(d => window.__fb.docs[d], DOC)).toMatchObject({ v: 1 });
    // Bekleyen yazı ekrandan çıkınca hemen kaydedilir, aynı nota yazılır
    await page.fill('#ynB', 'Market');
    await page.click('#ynBack');
    await expect(kart(page, 'Market').locator('b')).toHaveText('Market');
    await expect(kart(page, 'Market').locator('span')).toContainText('<b>Süt</b> al');
    expect(Object.values(await bolum(page))).toMatchObject([{ b: 'Market', m: '<b>Süt</b> al\nEkmek', s: expect.any(Number) }]);
  });

  test('hiç yazmadan çıkınca not oluşmaz; uygulama arka plana geçince yazılan kaydedilir', async ({ page }) => {
    await page.goto('/#notlar');
    await page.click('#ynAdd');
    await expect(page.locator('#ynF')).toBeVisible();
    await page.click('#ynBack');
    await expect(page.locator('#ynBos')).toBeVisible();
    expect(await bolum(page)).toEqual({});
    await page.click('#ynAdd');
    await page.fill('#ynM', 'Yarım kalan');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    expect(Object.values(await bolum(page))).toMatchObject([{ m: 'Yarım kalan' }]);
  });

  test('hiç durmadan yazılsa da 15 saniyede bir kaydedilir', async ({ page }) => {
    await page.goto('/#notyaz');
    for (let i = 0; i < 9; i++) { await page.locator('#ynM').pressSequentially('a'); await page.clock.runFor(2000); }
    expect(Object.values(await bolum(page)).length).toBe(1);
  });
});

test.describe('dolu veri', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 1, t: 1 },
    [BOL + '1']: { t: 1, n: Object.assign(J({ a: { b: 'Alışveriş', m: 'Süt\nYumurta', t: MS - GUN }, b: { m: 'İzmir gezisi\nOtel ara', t: MS - 3 * GUN, s: MS - 2 * GUN, c: 2 }, c: { b: 'Eski', m: 'x', t: MS - 400 * GUN, p: 1 },
      d: { b: 'Çift', m: 'eski hali', t: MS - 9 * GUN }, bos: { m: '  ' } }), { bozuk: '{', 'KÖTÜ id': '{}' }) },
    [BOL + '2']: { t: 1, n: J({ d: { b: 'Çift', m: 'yeni hali', t: MS - 9 * GUN, s: MS - 8 * GUN } }) }
  } } });

  test('sıra: sabitler üstte, gerisi son değişene göre; aynı notun yenisi geçerli; bozuklar yok sayılır; arama', async ({ page }) => {
    await page.goto('/#notlar');
    await expect(page.locator('.ynk b')).toHaveText(['Eski', 'Alışveriş', 'İzmir gezisi', 'Çift']);
    await expect(kart(page, 'Çift')).toContainText('yeni hali');
    await expect(kart(page, 'Eski').locator('small')).toContainText('2025');
    await page.fill('#ynQ', 'izmir');
    await expect(page.locator('.ynk')).toHaveCount(1);
    await page.evaluate(p => window.__fb.put(p, { t: 2, n: { ib: JSON.stringify({ m: 'IBAN: TR12', t: 5 }) } }, true), BOL + '2');
    await page.fill('#ynQ', 'iban');
    await expect(page.locator('.ynk b')).toHaveText(['IBAN: TR12']);
    await page.fill('#ynQ', 'yumurta');
    await expect(page.locator('.ynk b')).toHaveText(['Alışveriş']);
    await page.fill('#ynQ', 'yok böyle');
    await expect(page.locator('#ynL')).toHaveText('Bu aramaya uyan not yok.');
  });

  test('renk ve sabitleme hemen kaydedilir; yazılan metin de kaybolmaz', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Alışveriş').click();
    await page.fill('#ynM', 'Süt, ekmek');
    await page.click('#ynRe');
    await page.click('[data-ync="3"]');
    await expect(page.locator('[data-ync="3"]')).toHaveAttribute('aria-pressed', 'true');
    await page.click('#ynPin');
    await expect(page.locator('#ynPin')).toHaveAttribute('aria-pressed', 'true');
    expect((await bolum(page)).a).toMatchObject({ b: 'Alışveriş', m: 'Süt, ekmek', c: 3, p: 1, t: MS - GUN });
    await page.click('#ynBack');
    await expect(page.locator('.ynk b').first()).toHaveText('Alışveriş');
  });

  test('sil ve geri al; içi boşaltılan not çıkınca silinir ve geri alınabilir', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Alışveriş').click();
    await page.locator('#ynSil').evaluate(b => { b.click(); b.click(); });
    await expect(page).toHaveURL(/#notlar$/);
    await expect(kart(page, 'Alışveriş')).toHaveCount(0);
    expect((await bolum(page)).a).toBeUndefined();
    await page.click('#undoB');
    await expect(kart(page, 'Alışveriş')).toBeVisible();
    await kart(page, 'Alışveriş').click();
    await page.fill('#ynB', ''); await page.fill('#ynM', '');
    await page.clock.runFor(3100);
    expect((await bolum(page)).a).toMatchObject({ m: 'Süt\nYumurta' });
    await page.click('#ynBack');
    await expect(page.locator('#undoT')).toHaveText('Boş kalan not silindi');
    await page.click('#undoB');
    await expect(kart(page, 'Alışveriş')).toContainText('Yumurta');
  });

  test('başka cihaz: açık not yenilenir, yazmaya başlandıysa ikisi de kalır, silindiyse yazı ekranda kalır', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Alışveriş').click();
    const uzak = (m, s) => page.evaluate(([p, v]) => window.__fb.put(p, { t: 2, n: { a: v } }, true), [BOL + '1', JSON.stringify({ b: 'Alışveriş', m, t: MS - GUN, s })]);
    await uzak('Bilgisayardan', MS + 10);
    await expect(page.locator('#ynM')).toHaveValue('Bilgisayardan');
    await page.fill('#ynM', 'Telefonda yazılan');
    await uzak('Bilgisayardan 2', MS + 20);
    await expect(page.locator('#ynM')).toHaveValue('Telefonda yazılan');
    await expect(page.locator('#ynE')).toContainText('ayrı bir not');
    await page.click('#ynBack');
    expect((await bolum(page)).a.m).toBe('Bilgisayardan 2');
    await expect(kart(page, 'Telefonda yazılan')).toBeVisible();
    await kart(page, 'Bilgisayardan 2').click();
    await expect(page.locator('#ynM')).toHaveValue('Bilgisayardan 2'); // ekran açılmadan silinirse yeni boş not açılır
    await page.evaluate(p => { const d = JSON.parse(JSON.stringify(window.__fb.docs[p])); delete d.n.a; window.__fb.put(p, d); }, BOL + '1');
    await expect(page.locator('#ynE')).toContainText('başka bir cihazda silinmiş');
    await expect(page.locator('#ynM')).toHaveValue('Bilgisayardan 2');
  });

  test('aynı not iki bölümdeyse kaydedince teke iner', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Çift').click();
    await page.fill('#ynM', 'son hali');
    await page.click('#ynBack');
    expect((await bolum(page, 1)).d.m).toBe('son hali');
    expect((await bolum(page, 2)).d).toBeUndefined();
  });
});

test.describe('dolu bölüm', () => {
  const dolu = Object.fromEntries(Array.from({ length: 500 }, (_, i) => ['n' + i, JSON.stringify({ m: 'Not ' + i, t: i + 1 })]));
  const agir = J(Object.fromEntries(Array.from({ length: 22 }, (_, i) => ['b' + i, { b: 'Ağır ' + i, m: 'ş'.repeat(20000), t: 9000 + i }])));
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1 }, [BOL + '1']: { t: 1, n: dolu }, [BOL + '2']: { t: 1, n: agir } } } });

  test('yeni not yeri olan bölüme yazılır; belge 1 MB sınırına yaklaşmaz', async ({ page }) => {
    await page.goto('/#notlar');
    await page.click('#ynAdd');
    await page.fill('#ynM', 'ş'.repeat(15000));
    await page.click('#ynBack');
    expect(Object.keys(await bolum(page, 1)).length).toBe(500);
    expect(Object.keys(await bolum(page, 2)).length).toBe(22);
    expect(Object.values(await bolum(page, 3)).length).toBe(1);
    // Küçük not ikinci bölüme sığar
    await page.click('#ynAdd');
    await page.fill('#ynM', 'küçük');
    await page.click('#ynBack');
    expect(Object.keys(await bolum(page, 2)).length).toBe(23);
  });
});

test.describe('yazma reddedilirse', () => {
  test.use({ state: { user: RECEP, docs: {}, failWrites: true } });
  test('yazı kaybolmaz: ekranda ve listede durur, açıp çıkınca yeniden denenir', async ({ page }) => {
    await page.goto('/#notlar');
    await page.click('#ynAdd');
    await page.fill('#ynM', 'Önemli');
    await page.clock.runFor(3100);
    await expect(page.locator('#ynE')).toContainText('Kaydedilemedi');
    await expect(page.locator('#ynM')).toHaveValue('Önemli');
    await page.fill('#ynM', 'Önemli iki');
    await page.click('#ynBack');
    await expect(page.locator('.ynk')).toHaveCount(1);
    await expect(kart(page, 'Önemli iki')).toContainText('yeniden dene');
    await page.evaluate(() => { window.__TEST__.failWrites = false; });
    await kart(page, 'Önemli iki').click();
    await expect(page.locator('#ynM')).toHaveValue('Önemli iki');
    await page.click('#ynBack');
    await expect(page.locator('.ynk')).not.toContainText('yeniden dene');
    expect(Object.values(await bolum(page))).toMatchObject([{ m: 'Önemli iki' }]);
  });
});

test.describe('kaydedilemeyen not', () => {
  test.use({ state: { user: RECEP, docs: {}, failWrites: true } });
  test.beforeEach(async ({ page }) => {
    await page.goto('/#notlar');
    await page.click('#ynAdd');
    await page.fill('#ynM', 'Telefondaki');
    await page.click('#ynBack');
    await expect(kart(page, 'Telefondaki')).toContainText('yeniden dene');
  });

  test('uygulama kapanıp açılınca da durur; boşaltılınca geri alınabilir, silinince geri gelmez', async ({ page }) => {
    await page.reload();
    await expect(kart(page, 'Telefondaki')).toContainText('yeniden dene');
    await kart(page, 'Telefondaki').click();
    await page.fill('#ynM', '');
    await page.click('#ynBack');
    await expect(page.locator('#ynBos')).toBeVisible();
    await page.evaluate(() => { window.__TEST__.failWrites = false; });
    await page.click('#undoB');
    await expect(kart(page, 'Telefondaki')).toBeVisible();
    await expect(page.locator('#ynSt')).toHaveText('Kaydedildi');
    // Reddi sonradan gelen yazma, o arada silinen notu geri getirmez
    await page.evaluate(() => {
      const id = Object.keys(YN)[0], eski = db.batch; let red;
      db.batch = () => ({ set() { return this; }, commit: () => new Promise((_, r) => { red = r; }) });
      ynPut(id, YN[id]); ynPut(id, null); db.batch = eski; red({ code: 'x' });
    });
    await expect(page.locator('.ynk')).toHaveCount(0);
  });

  test('hesaptan çıkınca haber verilmeden silinmez: önce uyarır, ekrandan ayrılınca uyarı baştan başlar', async ({ page }) => {
    const elde = () => page.evaluate(() => localStorage.getItem('y-tk-not-u-recep') || '');
    await page.goto('/#hesap');
    await page.click('#accOut');
    await expect(page.locator('#accMsg')).toHaveText('1 not kaydedilemedi, çıkarsan silinir. Y Notlar\'da açıp yeniden dene ya da yine de çıkmak için tekrar dokun.');
    await expect(page.locator('#s-hesap')).toBeVisible();
    // Uyarı okunduktan sonra nota gidilir: dönünce ilk dokunuş yine sadece uyarır
    await page.evaluate(() => { location.hash = 'notlar'; });
    await expect(kart(page, 'Telefondaki')).toContainText('yeniden dene');
    await page.evaluate(() => { location.hash = 'hesap'; });
    await expect(page.locator('#accMsg')).toHaveText('');
    await page.click('#accOut');
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi');
    expect(await elde()).toContain('Telefondaki');
    // Bilerek çıkılınca telefonda kopyası kalmaz
    await clickReload(page, '#accOut');
    await expect(page.locator('#auth')).toBeVisible();
    expect(await elde()).toBe('');
  });

  test('çıkışa dokunup vazgeçince not durur, başka cihazda değişen notun üstüne yazılmaz', async ({ page }) => {
    await page.goto('/#hesap');
    await page.evaluate(() => { window.__TEST__.failWrites = false; });
    await page.context().setOffline(true);
    await page.click('#accOut');
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi');
    await page.evaluate(([p, s]) => window.__fb.put(p, { t: 2, n: { [Object.keys(ynTas)[0]]: JSON.stringify({ m: 'Bilgisayardaki', t: 1, s }) } }, true), [BOL + '1', MS + GUN]);
    await page.evaluate(() => { location.hash = 'notlar'; });
    await page.context().setOffline(false);
    await expect(kart(page, 'Bilgisayardaki')).toBeVisible();
    await expect(kart(page, 'Telefondaki')).toContainText('yeniden dene');
    expect(Object.values(await bolum(page))).toMatchObject([{ m: 'Bilgisayardaki' }]);
  });

  test('çıkışa dokunurken gönderilen not reddedilirse de uyarır', async ({ page }) => {
    await page.goto('/#hesap');
    await page.evaluate(() => { for (const id of Object.keys(ynTas)) ynTasYaz(id, null); ynPut('son', { m: 'Son anda', t: 1 }); $('accOut').click(); });
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi');
    await expect(page.locator('#s-hesap')).toBeVisible();
  });

  test('ikinci dokunuşta sadece ekranda duran uyarı geçerliyse çıkılır', async ({ page }) => {
    const mesaj = page.locator('#accMsg');
    await page.goto('/#hesap');
    // İnternet yokken verilen uyarıdan sonra not reddedilirse yeni uyarı gösterilir
    await page.evaluate(() => { window.tut = localStorage.getItem(ynTasKey); localStorage.removeItem(ynTasKey); window.__TEST__.pendingForever = true; });
    await page.click('#accOut');
    await expect(mesaj).toContainText('henüz gönderilmedi', { timeout: 8000 });
    await page.evaluate(() => { localStorage.setItem(ynTasKey, window.tut); window.__TEST__.pendingForever = false; });
    await page.click('#accOut');
    await expect(mesaj).toContainText('1 not kaydedilemedi');
    await expect(mesaj).not.toContainText('henüz gönderilmedi');
    // Uyarının yerine başka yazı geldiyse yeniden sorulur
    await page.click('#accReset');
    await expect(mesaj).toContainText('bir bağlantı gönderdik');
    await page.click('#accOut');
    await expect(mesaj).toContainText('1 not kaydedilemedi');
    await expect(page.locator('#s-hesap')).toBeVisible();
  });

  test('çift dokunuş uyarıyı okumadan geçmez', async ({ page }) => {
    await page.goto('/#hesap');
    await page.evaluate(() => { $('accOut').click(); setTimeout(() => $('accOut').click(), 250); setTimeout(() => $('accOut').click(), 500); });
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi');
    await expect(page.locator('#accOut')).toBeEnabled();
    expect(await page.evaluate(() => [!!window.__fb.calls.terminated, Object.keys(JSON.parse(localStorage.getItem(ynTasKey))).length])).toEqual([false, 1]);
  });

  test('telefonda yer yokken saklanamayan not, yer açılınca sonraki notla birlikte saklanır', async ({ page }) => {
    const n = await page.evaluate(() => {
      const asil = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('dolu'); };
      ynTasYaz('a1', { m: 'Yer yokken', t: 1 }); Storage.prototype.setItem = asil;
      ynTasYaz('a2', { m: 'Yer açılınca', t: 2 });
      return Object.values(JSON.parse(localStorage.getItem(ynTasKey))).map(x => x.m);
    });
    expect(n).toEqual(expect.arrayContaining(['Yer yokken', 'Yer açılınca']));
    // Yer yokken çıkarılan not geri gelmez
    expect(await page.evaluate(() => {
      const asil = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('dolu'); };
      ynTasYaz('a1', null); ynAyir(); Storage.prototype.setItem = asil; return !!ynTas.a1;
    })).toBe(false);
  });

  test('aynı not başka sekmede daha yeni yazıldıysa çıkışa dokununca ve açılınca yeni hâli gelir', async ({ page }) => {
    await page.evaluate(() => {
      const l = JSON.parse(localStorage.getItem(ynTasKey)), id = Object.keys(l)[0];
      l[id] = { m: 'Öbür sekmedeki yeni hâli', t: l[id].t, s: Date.now() + 1000 }; localStorage.setItem(ynTasKey, JSON.stringify(l));
    });
    await kart(page, 'Telefondaki').click();
    await expect(page.locator('#ynM')).toHaveValue('Öbür sekmedeki yeni hâli');
    await page.evaluate(() => { location.hash = 'hesap'; });
    await page.click('#accOut');
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi');
    await page.evaluate(() => { location.hash = 'notlar'; });
    await expect(kart(page, 'Öbür sekmedeki yeni hâli')).toContainText('yeniden dene');
  });

  test('başka sekmede kaydedilemeyen not: burada kaydetmek onu silmez, çıkışta sayılır ve listede görünür', async ({ page }) => {
    await page.evaluate(() => {
      const l = JSON.parse(localStorage.getItem(ynTasKey)); l.z = { m: 'Öbür sekme', t: 1 };
      localStorage.setItem(ynTasKey, JSON.stringify(l)); window.__TEST__.failWrites = false;
    });
    await kart(page, 'Telefondaki').click();
    await page.click('#ynBack');
    await expect(kart(page, 'Telefondaki')).not.toContainText('yeniden dene');
    await page.evaluate(() => { location.hash = 'hesap'; });
    await page.click('#accOut');
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi');
    await page.evaluate(() => { location.hash = 'notlar'; });
    await kart(page, 'Öbür sekme').click();
    await page.click('#ynBack');
    await expect(kart(page, 'Öbür sekme')).not.toContainText('yeniden dene');
    expect(await page.evaluate(() => localStorage.getItem(ynTasKey))).toBe(null);
  });

  test('başka sekmede kaydedilen not burada kaydedilmemiş sayılmaz, kopyası çıkmaz', async ({ page }) => {
    await page.evaluate(() => {
      const id = Object.keys(ynTas)[0]; localStorage.removeItem(ynTasKey);
      window.__TEST__.failWrites = false;
      return ynRef.collection('bolum').doc('1').set({ t: 1, n: { [id]: JSON.stringify({ m: 'Öbür sekmede kaydedildi', t: Date.now() + 1000 }) } }, { merge: true });
    });
    await expect(kart(page, 'Öbür sekmede kaydedildi')).not.toContainText('yeniden dene');
    expect(await page.evaluate(() => Object.keys(ynTas))).toEqual([]);
    await expect(page.locator('.ynk')).toHaveCount(1);
  });

  test('kaydedilemeyen notla birlikte gönderilmemiş değişiklik de varsa ikisi de söylenir', async ({ page }) => {
    await page.goto('/#hesap');
    await page.evaluate(() => { window.__TEST__.pendingForever = true; });
    await page.click('#accOut');
    await expect(page.locator('#accMsg')).toContainText('1 not kaydedilemedi', { timeout: 8000 });
    await expect(page.locator('#accMsg')).toContainText('henüz gönderilmedi');
    await expect(page.locator('#s-hesap')).toBeVisible();
  });

  test('aynı not başka cihazda sonradan değiştiyse ikisi de kalır', async ({ page }) => {
    await page.evaluate(([p, s]) => window.__fb.put(p, { t: 2, n: { [Object.keys(ynTas)[0]]: JSON.stringify({ m: 'Bilgisayardaki', t: 1, s }) } }, true), [BOL + '1', MS + GUN]);
    await expect(page.locator('.ynk')).toHaveCount(2);
    await expect(kart(page, 'Bilgisayardaki')).not.toContainText('yeniden dene');
    await expect(kart(page, 'Telefondaki')).toContainText('yeniden dene');
  });
});

test.describe('internet yok, telefonda kopya da yok', () => {
  test.use({ state: { user: RECEP, docs: { [BOL + '1']: { t: 1, n: J({ a: { m: 'Eski not', t: 1 } }) } } } });
  test('yeni not yazılabilir; eskiler gelince ikisi de görünür, yazılan silinmez', async ({ page }) => {
    await page.goto('/#notlar');
    await expect(kart(page, 'Eski not')).toBeVisible();
    await page.context().setOffline(true);
    await page.evaluate(() => {
      const eski = db.collection, gercek = ynRef;
      const bol = { doc: no => gercek.collection('bolum').doc(no), onSnapshot: (o, cb) => { window.gelen = cb; return () => {}; } };
      db.collection = () => ({ doc: () => ({ collection: () => ({ doc: () => ({ path: gercek.path, collection: () => bol }) }) }) });
      ynStart('u-x'); db.collection = eski;
      window.gelen({ size: 0, forEach() {}, metadata: { fromCache: true, hasPendingWrites: false } });
    });
    await expect(page.locator('#ynCevM')).toBeVisible();
    await expect(page.locator('#ynBos')).toBeHidden();
    await page.click('#ynAdd');
    await page.fill('#ynM', 'Uçakta yazılan');
    await page.evaluate(async p => { const l = [{ id: '1', data: () => window.__fb.docs[p] }]; window.gelen({ size: 1, forEach: f => l.forEach(f), metadata: { fromCache: false, hasPendingWrites: false } }); }, BOL + '1');
    await expect(page.locator('#ynM')).toHaveValue('Uçakta yazılan');
    await page.click('#ynBack');
    await expect(page.locator('.ynk')).toHaveCount(2);
    expect(Object.keys(await bolum(page)).length + Object.keys(await bolum(page, 20)).length).toBe(2);
    await page.context().setOffline(false);
  });
});

test.describe('hiç yer yoksa', () => {
  const dolu = J(Object.fromEntries(Array.from({ length: 500 }, (_, i) => ['n' + i, { m: 'Not ' + i, t: i + 1 }])));
  test.use({ state: { user: RECEP, docs: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [BOL + (i + 1), { t: 1, n: i ? Object.fromEntries(Object.entries(dolu).map(([k, v]) => [k + 'b' + i, v])) : dolu }])) } });
  test('çıkınca yazılan silinmez, bir not silinince kaydedilir', async ({ page }) => {
    await page.goto('/#notyaz');
    await page.fill('#ynM', 'Sığmayan');
    await page.clock.runFor(3100);
    await page.reload(); // uygulama arka planda kapansa da yazılan durur
    await page.goto('/#notlar');
    await expect(kart(page, 'Sığmayan')).toContainText('yeniden dene');
    await page.locator('.ynk').nth(1).click();
    await page.click('#ynSil');
    await kart(page, 'Sığmayan').click();
    await page.click('#ynBack');
    await expect(kart(page, 'Sığmayan')).not.toContainText('yeniden dene');
  });
});

test.describe('kontrol listesi ve bağlantılar', () => {
  const LISTE = 'Cumartesi\n☐ Süt\n☑ Ekmek\n- [ ] <b>Peynir</b>\n- [x] Zeytin\n☐ ';
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1 }, [BOL + '1']: { t: 1, n: J({
    a: { b: 'Market', m: LISTE, t: MS - GUN },
    k: { b: 'Usta', m: 'Ara: +387 (0)61 123-456, ya da 033/123-456.\nBak (https://ornek.com/a_(b)?x=1&y=2). www.ornek.ba, https://\nIBAN BA39 1290 0794 0102 8494, TR12 0006 1005 1978 6457 8413 26\nTarih 2026-12-25, tutar 1200', t: MS - 2 * GUN },
    d: { m: 'Düz yazı', t: MS - 3 * GUN } }) } } } });

  test('listede tamamlanan sayısı; not okunur açılır, madde işaretlenir ve kaydedilir', async ({ page }) => {
    await page.goto('/#notlar');
    await expect(kart(page, 'Market').locator('small')).toContainText('2/4 tamam');
    await expect(kart(page, 'Market').locator('span')).toHaveText('Cumartesi ☐ Süt ☑ Ekmek ☐ <b>Peynir</b>', { useInnerText: true });
    await expect(kart(page, 'Düz yazı').locator('small')).not.toContainText('tamam');
    await kart(page, 'Market').click();
    const kutu = page.locator('#ynO [role=checkbox]');
    await expect(kutu).toHaveCount(5);
    await expect(page.locator('#ynM')).toBeHidden();
    await expect(page.locator('#ynLi')).toBeHidden();
    await kutu.nth(0).click();
    await page.click('#ynO >> text=Ekmek');
    await page.click('#ynO >> text=<b>Peynir</b>');
    await page.click('#ynO >> text=Zeytin');
    await expect(kutu.nth(0)).toHaveAttribute('aria-checked', 'true');
    await expect(kutu.nth(1)).toHaveAttribute('aria-checked', 'false');
    await page.clock.runFor(3100);
    expect((await bolum(page)).a.m).toBe('Cumartesi\n☑ Süt\n☐ Ekmek\n- [x] <b>Peynir</b>\n- [ ] Zeytin\n☐ ');
    // Başka cihazdaki işaret okuma görünümüne gelir
    await page.evaluate(([p, v]) => window.__fb.put(p, { t: 2, n: { a: v } }, true), [BOL + '1', JSON.stringify({ b: 'Market', m: '☑ Un', t: MS - GUN, s: MS + GUN })]);
    await expect(page.locator('#ynO')).toHaveText('Un');
    await expect(kutu).toHaveAttribute('aria-checked', 'true');
  });

  test('bağlantı ve numaralar açılır; IBAN, tarih ve tutar numara sanılmaz', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Usta').click();
    await expect(page.locator('#ynO a')).toHaveCount(4); // evaluateAll beklemez; not açılmadan boş liste dönerdi
    expect(await page.locator('#ynO a').evaluateAll(l => l.map(a => [a.textContent, a.getAttribute('href')]))).toEqual([
      ['+387 (0)61 123-456', 'tel:+38761123456'], ['033/123-456', 'tel:033123456'],
      ['https://ornek.com/a_(b)?x=1&y=2', 'https://ornek.com/a_(b)?x=1&y=2'], ['www.ornek.ba', 'https://www.ornek.ba']]);
    // Yazıya dokununca o satırın sonundan düzenlenir
    await page.locator('#ynO .ynsa').last().click({ position: { x: 4, y: 4 } });
    await expect(page.locator('#ynM')).toBeFocused();
    await page.keyboard.type('!');
    await expect(page.locator('#ynM')).toHaveValue(/tutar 1200!$/);
    await page.click('#ynMod');
    await expect(page.locator('#ynO a')).toHaveCount(4);
    expect((await bolum(page)).k.m).toMatch(/1200!$/);
  });

  test('numara ve adres ayıklama: sıra sayısı, yan yana numaralar, tarih, parantezli alan kodu, kesme işaretli ek', async ({ page }) => {
    await page.goto('/#notlar');
    const adres = s => page.evaluate(x => ynParca(x).filter(p => p[1]).map(p => p[1]), s);
    expect(await adres('1) 0532 111 22 33')).toEqual(['tel:05321112233']);
    expect(await adres('0532 111 22 33 0533 444 55 66')).toEqual(['tel:05321112233', 'tel:05334445566']);
    expect(await adres('+90 (0532) 123 45 67')).toEqual(['tel:+905321234567']);
    expect(await adres("www.ornek.com'dan bak, https://ornek.com’a.")).toEqual(['https://www.ornek.com', 'https://ornek.com']);
    for (const s of ['Randevu 01/12/2026 14:30', '01-12-2026 14:30', '01/12-05/12/2026', '01 12 2026 14:30', '04 12 19 23 31 44', '0006 1005 1978 6457 8413 26', 'BA39 1290 0794 0102 8494']) expect(await adres(s), s).toEqual([]);
    expect(await page.evaluate(x => ynParca(x).map(p => p[0]).join(''), 'a 1) 0532 111 22 33 0533 444 55 66 b www.x.ba. c')).toBe('a 1) 0532 111 22 33 0533 444 55 66 b www.x.ba. c');
  });

  test('düğme satırları maddeye çevirir, satır açınca yeni madde gelir, boş madde listeyi bitirir', async ({ page }) => {
    await page.goto('/#notyaz');
    await expect(page.locator('#ynMod')).toBeHidden();
    await page.click('#ynLi');
    const m = page.locator('#ynM');
    await expect(m).toHaveValue('☐ ');
    await page.keyboard.type('Süt'); await page.keyboard.press('Enter');
    await page.keyboard.type('Ekmek'); await page.keyboard.press('Enter');
    await expect(m).toHaveValue('☐ Süt\n☐ Ekmek\n☐ ');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Not');
    await expect(m).toHaveValue('☐ Süt\n☐ Ekmek\nNot');
    await m.selectText();
    await page.click('#ynLi');
    await expect(m).toHaveValue('☐ Süt\n☐ Ekmek\n☐ Not');
    await m.selectText();
    await page.click('#ynLi');
    await expect(m).toHaveValue('Süt\nEkmek\nNot');
    await expect(page.locator('#ynMod')).toBeHidden();
  });

  test('sadece boş maddeler not sayılmaz; sınırdaki nota madde eklenince yazı kesilmez', async ({ page }) => {
    await page.goto('/#notlar');
    await page.click('#ynAdd');
    await page.click('#ynLi');
    await page.click('#ynBack');
    await expect(page.locator('.ynk')).toHaveCount(3);
    // Kayıtlı bir notta sadece boş maddeler varsa bakıp çıkmak onu silmez
    await page.evaluate(p => window.__fb.put(p, { t: 2, n: { bm: JSON.stringify({ m: '- [ ] \n- [ ] ', t: 9 }) } }, true), BOL + '1');
    await page.locator('.ynk').last().click();
    await expect(page.locator('#ynO [role=checkbox]')).toHaveCount(2);
    await page.click('#ynBack');
    await expect(page.locator('.ynk')).toHaveCount(4);
    await page.click('#ynAdd');
    await page.fill('#ynM', '\nabc');
    await page.locator('#ynM').evaluate(t => t.setSelectionRange(0, 0));
    await page.click('#ynLi');
    await expect(page.locator('#ynM')).toHaveValue('☐ \nabc');
    await page.fill('#ynM', 'a'.repeat(19999));
    await page.click('#ynLi');
    await expect(page.locator('#ynE')).toContainText('en fazla');
    await expect(page.locator('#ynM')).toHaveValue('a'.repeat(19999));
  });
});

test.describe('telefon sayfayı yenilerse', () => {
  const N = { n1: { m: 'Eski not', t: MS - GUN } };
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1 }, [BOL + '1']: { t: 1, n: J(N) } } } });

  test('açık not yine açık kalır; geri dönüp yeni not açınca boş gelir', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Eski not').click();
    await expect(page.locator('#ynM')).toHaveValue('Eski not');
    await page.reload();
    await expect(page.locator('#ynM')).toHaveValue('Eski not');
    await page.click('#ynBack');
    await page.click('#ynAdd');
    await expect(page.locator('#ynM')).toHaveValue('');
  });

  test('kaydedilemeyen yazı varken not başka cihazda da değiştiyse yenileyince yine yazılan açılır', async ({ page }) => {
    await page.goto('/#notlar');
    await kart(page, 'Eski not').click();
    await expect(page.locator('#ynM')).toHaveValue('Eski not');
    await page.evaluate(ms => localStorage.setItem('y-tk-not-u-recep', JSON.stringify({ n1: { m: 'Benim yazdığım', t: ms - 5000, s: ms - 5000 } })), MS);
    await page.addInitScript(([d, v]) => { window.__TEST__.docs[d] = { t: 2, n: { n1: v } }; }, [BOL + '1', JSON.stringify({ m: 'Öbür cihazdaki', t: MS - GUN, s: MS - 1000 })]);
    await page.reload();
    await expect(page.locator('#ynM')).toHaveValue('Benim yazdığım');
    await page.click('#ynBack');
    await expect(kart(page, 'Öbür cihazdaki')).toBeVisible();
    await expect(kart(page, 'Benim yazdığım')).toBeVisible();
  });
});
