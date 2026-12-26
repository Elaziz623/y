// Y Bütçe: hızlı ekleme ve geri alma, form (düzenle, başka aya taşı, gelir, sil), sınırlar, ay gezinme, kategori süzme,
// ana menü satırı, bozuk veri, başka cihazdan gelen kayıt, izin hatası, çıkış ve hesap silme.
const { test, expect } = require('./fixtures');
const fs = require('fs');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/butce', AY = DOC + '/ay/';
const SIMDI = new Date('2026-12-22T10:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
const kayitlar = (page, ay) => page.evaluate(p => Object.fromEntries(Object.entries((window.__fb.docs[p] || {}).h || {}).map(([k, v]) => [k, JSON.parse(v)])), AY + ay);
const cfg = page => page.evaluate(d => JSON.parse((window.__fb.docs[d] || {}).cfg || 'null'), DOC);
const nb = s => new RegExp(s.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&').replace(/ /g, '\\s'));

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('boş hesap', () => {
  test.use({ state: { user: RECEP } });

  test('ana menüden açılır; tutar yazıp kategoriye dokununca eklenir, geri alınır', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).not.toContainText('Bütçe');
    await page.click('.tile >> text=Y Bütçe');
    await expect(page.locator('#btMT')).toHaveText('Aralık 2026');
    await expect(page.locator('#btSt')).toHaveText('Kaydedildi');
    // Tutarsız ve anlaşılmayan tutarla eklenmez
    await page.click('[data-btq="market"]');
    await expect(page.locator('#btQM')).toHaveText('Önce tutarı yaz.');
    await page.fill('#btA', 'abc');
    await page.click('[data-btq="market"]');
    await expect(page.locator('#btQM')).toContainText('Tutar anlaşılmadı');
    await page.fill('#btA', '12,50');
    await page.fill('#btN', 'Bingo <b>x</b>');
    await page.click('[data-btq="market"]');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    await expect(page.locator('#btL .btr')).toContainText('Bingo <b>x</b>');
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('12,50 KM'));
    await expect(page.locator('#btA')).toHaveValue('');
    expect(Object.values(await kayitlar(page, '2026-12'))).toEqual([{ a: 1250, d: '2026-12-22', k: 'market', c: expect.any(Number), n: 'Bingo <b>x</b>' }]);
    await page.click('#undoB');
    await expect(page.locator('#btL .btr')).toHaveCount(0);
    expect(await kayitlar(page, '2026-12')).toEqual({});
  });

  test('tutar yazımı: virgül, nokta ve binlik ayracı', async ({ page }) => {
    await page.goto('/#butce');
    const r = await page.evaluate(() => ['12,5', '12.50', '1.250', '1.250,50', '1,250.50', ' 1 250,5 ', '7', '0', '0,00', '-5', '1.25.3', '12,345,6', '1e5', '', '999999999999'].map(btPara));
    expect(r).toEqual([1250, 1250, 125000, 125050, 125050, 125050, 700, null, null, null, null, 1234560, null, null, null]);
  });

  test('sınırlar: kaydedilir, kalan ve günlük tutar yazar, aşınca uyarır, silinebilir', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await page.fill('#btST', 'yüz');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btSE')).toContainText('Aylık toplam');
    await page.fill('#btST', '100');
    await page.fill('[data-btl="yemek"]', '30');
    await page.selectOption('#btSP', 'EUR');
    await page.click('#btSet button[type=submit]');
    await expect(page).toHaveURL(/#butce$/);
    expect(await cfg(page)).toEqual({ pb: 'EUR', lim: { t: 10000, k: { yemek: 3000 } } });
    // 22 Aralık: bugün dahil 10 gün
    await expect(page.locator('#btSum')).toHaveText(/Sınıra 100\s€ kaldı: 10 gün için günde 10\s€/);
    await page.fill('#btA', '40');
    await page.click('[data-btq="yemek"]');
    await expect(page.locator('#btSum')).toHaveText(/60\s€ kaldı: 10 gün için günde 6\s€/);
    await expect(page.locator('[data-btk="yemek"]')).toHaveText(/40 \/ 30\s€Sınırı 10\s€ aştın/);
    await page.fill('#btA', '70');
    await page.click('[data-btq="okul"]');
    await expect(page.locator('#btSum')).toHaveText(/Aylık sınırı 10\s€ aştın/);
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await expect(page.locator('#btST')).toHaveValue('100');
    await page.fill('#btST', '');
    await page.fill('[data-btl="yemek"]', '0');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btSum')).not.toContainText('sınır');
    expect((await cfg(page)).lim).toEqual({ k: {} });
  });
});

test.describe('kayıtlı veri', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 1, t: 1, cfg: JSON.stringify({ pb: 'BAM', yeni: 'x', lim: { t: 50000 } }) },
    [AY + '2026-12']: { t: 1, h: J({
      a: { a: 2000, d: '2026-12-22', k: 'yemek', c: 1 }, b: { a: 3000, d: '2026-12-21', k: 'market', n: 'Konzum', c: 2 }, g: { a: 80000, d: '2026-12-01', g: 1, n: 'Burs', c: 3 },
      y: { a: 500, d: '2026-12-20', k: 'gelecekten', c: 4 },
      z1: 'bozuk{', z2: { a: -5, d: '2026-12-02' }, z3: { a: 100, d: '2026-11-02', k: 'okul' }, z4: { a: 100, d: '2026-12-99' }, z5: null }) },
    [AY + '2026-11']: { t: 1, h: J({ k: { a: 9900, d: '2026-11-15', k: 'okul', c: 1 } }) }
  } } });

  test('özet, gün başlıkları, gelir; bozuk kayıtlar atılır, ana menüde satır', async ({ page }) => {
    await page.goto('/#ana');
    const row = page.locator('#hTodayL .htr').filter({ hasText: 'Bütçe' });
    await expect(row).toHaveText(/Bugün 20\sKM · bu ay 55 \/ 500\sKM/);
    await row.click();
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('55 KM'));
    await expect(page.locator('#btSum')).toHaveText(/Gelir 800\sKMKalan 745\sKM/);
    await expect(page.locator('#btL .btr')).toHaveCount(4);
    await expect(page.locator('#btL .btgh')).toHaveText([/^Bugün/, /^Dün/, '20 AraPaz', '1 AraSal']);
    await expect(page.locator('[data-btk="diger"]')).toContainText('5');
  });

  test('ay gezinme ve kategori süzme', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btk="market"]');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    await expect(page.locator('#btLH')).toHaveText('Market');
    await page.click('#btKX');
    await expect(page.locator('#btL .btr')).toHaveCount(4);
    await page.click('#btPrev');
    await expect(page.locator('#btMT')).toHaveText('Kasım 2026');
    await expect(page.locator('#btQF')).toBeHidden();
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('99 KM'));
    // Geçmiş ayda yeni kayıt o ayın son gününe
    await page.click('#btAdd');
    await expect(page.locator('#btFD')).toHaveValue('2026-11-30');
    await page.click('#btForm a.ghost');
    await expect(page.locator('#btMT')).toHaveText('Kasım 2026');
    await page.click('#btMN');
    await expect(page.locator('#btMT')).toHaveText('Aralık 2026');
  });

  test('düzenle, başka aya taşı, gelire çevir, sil ve geri al', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-bte="b"]');
    await expect(page.locator('#btFA')).toHaveValue('30');
    await page.fill('#btFA', '1.234,5');
    await page.fill('#btFD', '2026-11-20');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btMT')).toHaveText('Kasım 2026');
    expect((await kayitlar(page, '2026-11')).b).toEqual({ a: 123450, d: '2026-11-20', c: 2, k: 'market', n: 'Konzum' });
    expect(Object.keys(await page.evaluate(p => window.__fb.docs[p].h, AY + '2026-12'))).not.toContain('b');
    await page.click('[data-bte="b"]');
    await page.click('[data-btt="1"]');
    await expect(page.locator('#btFKW')).toBeHidden();
    await page.click('#btForm button[type=submit]');
    expect((await kayitlar(page, '2026-11')).b).toEqual({ a: 123450, d: '2026-11-20', c: 2, g: 1, n: 'Konzum' });
    await page.click('[data-bte="b"]');
    await page.click('#btFDel');
    await expect(page.locator('#undoT')).toContainText('Silindi');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    await page.click('#undoB');
    await expect(page.locator('#btL .btr')).toHaveCount(2);
  });

  test('bilinmeyen kategori ve ayar alanı kaydedince kaybolmaz; yanlış tutar kaydedilmez', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-bte="y"]');
    await page.fill('#btFA', '0');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btFE')).toContainText('Geçerli bir tutar');
    await page.fill('#btFA', '6');
    await page.click('#btForm button[type=submit]');
    await expect(page).toHaveURL(/#butce$/);
    expect(await page.evaluate(p => JSON.parse(window.__fb.docs[p].h.y), AY + '2026-12')).toMatchObject({ a: 600, k: 'gelecekten' });
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await page.click('#btSet button[type=submit]');
    expect(await cfg(page)).toEqual({ pb: 'BAM', yeni: 'x', lim: { t: 50000, k: {} } });
  });

  test('kendi kategorisi: eklenir, kullanılır, adı değişir, kullanılmışsa gizlenir; hazır kategori gizlenip geri gelir', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await expect(page.locator('#btST')).toHaveValue('500');
    await page.click('#btSA');
    await expect(page.locator('#btSE2')).toHaveText('Kategorinin adını yaz.');
    await page.fill('#btSN', 'MARKET');
    await page.click('#btSA');
    await expect(page.locator('#btSE2')).toHaveText('"MARKET" zaten var.');
    await page.fill('#btSN', 'Spor <b>x</b>');
    await page.click('[data-btc="4"]');
    await page.click('#btSA');
    await expect(page.locator('.btsn')).toHaveValue('Spor <b>x</b>');
    // Eklenmiş ama kullanılmamış kategori silinir, "Ekle"ye basılmadan yazılan da kaydedilir
    await page.fill('#btSN', 'Geçici');
    await page.press('#btSN', 'Enter');
    await expect(page.locator('.btsn')).toHaveCount(2);
    await page.locator('.btsl', { has: page.locator('.btsn') }).nth(1).locator('[data-btx]').click();
    await page.fill('#btSN', 'Kedi');
    await page.locator('.btsl', { has: page.locator('.btsn') }).first().locator('[data-btl]').fill('40');
    await page.click('[data-btx="giyim"]');
    await expect(page.locator('#btSGL')).toHaveText('+ Giyim');
    await page.click('#btSet button[type=submit]');
    await expect(page).toHaveURL(/#butce$/);
    const c = await cfg(page), spor = c.kat.e[0].i;
    expect(c.kat).toEqual({ e: [{ i: spor, n: 'Spor <b>x</b>', c: 4 }, { i: expect.any(String), n: 'Kedi' }], g: ['giyim'] });
    expect(c.lim.k[spor]).toBe(4000);
    await expect(page.locator('[data-btq="giyim"]')).toHaveCount(0);
    await page.fill('#btA', '10');
    await page.click('#btQK >> text=Spor <b>x</b>');
    const sporlar = () => page.evaluate(k => Object.values(BT['2026-12']).filter(x => x.k === k), spor);
    expect(await sporlar()).toHaveLength(1);
    await expect(page.locator('#btK')).toContainText('Spor <b>x</b>');
    // Kullanılan kategori silinmez, gizlenir: kayıt adını korur ve düzenlenince kategorisi kalır
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await page.locator('.btsn').first().fill('Spor');
    await page.click(`[data-btx="${spor}"]`);
    await page.click('#btSet button[type=submit]');
    const c2 = await cfg(page);
    expect([c2.kat.g, c2.lim.k[spor]]).toEqual([['giyim', spor], undefined]);
    await expect(page.locator(`[data-btq="${spor}"]`)).toHaveCount(0);
    await page.click('#btL .btr >> text=Spor');
    await expect(page.locator('#btFK option:checked')).toHaveText('Spor');
    await page.fill('#btFA', '11');
    await page.click('#btForm button[type=submit]');
    expect((await sporlar())[0].a).toBe(1100);
    // Gizli kategoriye göre süzülmüşken yeni kayıt ona yazılmaz
    await page.click(`[data-btk="${spor}"]`);
    await page.click('#btAdd');
    await expect(page.locator('#btFK')).toHaveValue('market');
    await page.click('#btBack');
    // Geri getir
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await page.click('[data-btac="giyim"]');
    await page.click(`[data-btac="${spor}"]`);
    await page.click('#btSet button[type=submit]');
    expect((await cfg(page)).kat.g).toBeUndefined();
    await expect(page.locator('[data-btq="giyim"]')).toHaveCount(1);
  });

  test('gizleyip geri getirince sınır kalır; boşaltılan ad gizlenince geri döner; başka cihazın kategorisi silinmez', async ({ page }) => {
    await page.goto('/#butce');
    const yaz = kat => page.evaluate(([d, kat]) => window.__fb.put(d, { cfg: JSON.stringify({ pb: 'BAM', lim: { t: 50000, k: { market: 30000 } }, kat }) }, true), [DOC, kat]);
    await yaz({ e: [{ i: 'spor', n: 'Spor' }] });
    await page.click('#btGear');
    await page.click('#btSKD summary');
    await page.click('[data-btx="market"]');
    await page.click('[data-btac="market"]');
    await expect(page.locator('[data-btl="market"]')).toHaveValue('300');
    await page.fill('[data-btn="spor"]', '');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btSE')).toHaveText('Kategorinin adı boş olamaz.');
    await expect(page.locator('[data-btn="spor"]')).toBeFocused();
    await page.click('[data-btx="spor"]');
    await expect(page.locator('#btSGL')).toHaveText('+ Spor');
    await yaz({ e: [{ i: 'spor', n: 'Spor' }, { i: 'kedi', n: 'Kedi' }], g: ['okul'] });
    await page.click('#btSet button[type=submit]');
    expect((await cfg(page)).kat).toEqual({ e: [{ i: 'spor', n: 'Spor' }, { i: 'kedi', n: 'Kedi' }], g: ['okul', 'spor'] });
    expect((await cfg(page)).lim.k).toEqual({ market: 30000 });
    // Form açıkken gelen ayar seçeneklere yansır, seçim kalır
    await page.click('#btAdd');
    await page.selectOption('#btFK', 'yemek');
    await yaz({ e: [{ i: 'yeni', n: 'Yeni' }] });
    await expect(page.locator('#btFK option', { hasText: 'Yeni' })).toHaveCount(1);
    await expect(page.locator('#btFK')).toHaveValue('yemek');
    // Kayıtlı harcamada elle "Diğer" seçilince ayar gelse de eski kategoriye dönmez
    await page.click('#btBack');
    await page.click('[data-bte="b"]');
    await page.selectOption('#btFK', 'diger');
    await yaz({ e: [{ i: 'yeni', n: 'Yeni 2' }] });
    await expect(page.locator('#btFK option', { hasText: 'Yeni 2' })).toHaveCount(1);
    await expect(page.locator('#btFK')).toHaveValue('diger');
  });

  test('bozuk kategori ayarı yok sayılır', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btL .btr')).toHaveCount(4);
    expect(await page.evaluate(() => ['{"kat":5}', '{"kat":{"e":[{"i":"market","n":"X"},{"i":"A!","n":"Y"},{"i":"ab","n":" "},{"i":"ok1","n":"İyi","c":99}],"g":["diger","yok","kira","kira"]}}'].map(s => btParseCfg(s).kat)))
      .toEqual([undefined, { e: [{ i: 'ok1', n: 'İyi' }], g: ['kira'] }]);
  });

  test('ayar ekranı veri gelmeden açılınca kayıtlı sınırlar sonradan dolar', async ({ page }) => {
    await page.goto('/#btayar');
    await expect(page.locator('#btST')).toHaveValue('500');
    // Çevrimdışı ve telefonda kopya yokken gelen boş cevap "ayar yok" sayılmaz
    expect(await page.evaluate(() => {
      const f = {}, ref = { onSnapshot: (o, cb) => { f.ana = cb; return () => {}; }, collection: () => ({ onSnapshot: () => () => {} }) }, eski = db.collection;
      db.collection = () => ({ doc: () => ({ collection: () => ({ doc: () => ref }) }) });
      btStart('u-x'); db.collection = eski;
      f.ana({ exists: false, data: () => undefined, metadata: { fromCache: true, hasPendingWrites: false } });
      const once = btMainOk;
      f.ana({ exists: true, data: () => ({ cfg: '{"lim":{"t":700}}' }), metadata: { fromCache: false, hasPendingWrites: false } });
      return [once, btMainOk, $('btST').value];
    })).toEqual([false, true, '7']);
  });

  test('Kaydet düğmesine çift dokununca tek kayıt olur', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-bte="b"]');
    await expect(page.locator('#btFA')).toHaveValue('30');
    await page.evaluate(() => { $('btForm').requestSubmit(); $('btForm').requestSubmit(); });
    await expect(page).toHaveURL(/#butce$/);
    await expect(page.locator('#btL .btr')).toHaveCount(4);
  });

  test('başka cihazdan gelen kayıt görünür; gece yarısı yeni aya geçilir', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btL .btr')).toHaveCount(4);
    await page.evaluate(p => window.__fb.put(p, { h: { n: JSON.stringify({ a: 1000, d: '2026-12-22', k: 'okul', c: 9 }) } }, true), AY + '2026-12');
    await expect(page.locator('#btL .btr')).toHaveCount(5);
    await page.clock.setSystemTime(new Date('2027-01-01T00:01:00+01:00'));
    await page.evaluate(() => checkDay());
    await expect(page.locator('#btMT')).toHaveText('Ocak 2027');
  });

  test('indirilen veride bütçe var; çıkınca bellek boşalır; hesap silinince ay belgeleri de silinir', async ({ page }) => {
    await page.goto('/#hesap');
    await page.click('#dataCard summary');
    const [d] = await Promise.all([page.waitForEvent('download'), page.click('#expBtn')]);
    const v = JSON.parse(fs.readFileSync(await d.path(), 'utf8')).veriler.butce;
    expect(v.ayarlar.pb).toBe('BAM');
    expect(Object.keys(v.kayitlar['2026-12'])).toEqual(['a', 'b', 'g', 'y']);
    expect(await page.evaluate(async () => { await wipeAccount(); return [Object.keys(BT).length, Object.keys(window.__fb.docs).filter(k => k.includes('butce'))]; })).toEqual([0, []]);
  });
});

test.describe('çok kayıt', () => {
  const h = {};
  for (let i = 1; i <= 22; i++) h['k' + i] = { a: 100, d: '2026-12-' + String(i).padStart(2, '0'), k: 'market', c: i };
  test.use({ state: { user: RECEP, docs: { [AY + '2026-12']: { t: 1, h: J(h) } } } });
  test('önce son günler, düğmeyle ayın tümü', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btL .btr')).toHaveCount(6);
    await page.click('[data-btmore]');
    await expect(page.locator('#btL .btr')).toHaveCount(22);
    await expect(page.locator('[data-btmore]')).toHaveCount(0);
  });
});

test.describe('çok kategori', () => {
  const kat = ['market', 'yemek', 'ulasim', 'kira', 'fatura', 'saglik', 'okul'], h = {};
  kat.forEach((k, i) => { h['k' + i] = { a: 1000 - i * 100, d: '2026-12-10', k, c: i }; });
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: JSON.stringify({ lim: { k: { okul: 100 } } }) }, [AY + '2026-12']: { t: 1, h: J(h) } } } });
  test('en çok harcanan dördü ve sınırı aşan görünür, gerisi düğmeyle', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btK .btk')).toHaveCount(5);
    await expect(page.locator('#btK .btk').last()).toContainText('Sınırı');
    await expect(page.locator('#btKM')).toHaveText('Tüm kategoriler (7)');
    await page.click('#btKM');
    await expect(page.locator('#btK .btk')).toHaveCount(7);
    // Tek günde birden çok harcama: günün toplamı en altta
    await expect(page.locator('#btL .btgt')).toContainText('49');
    await page.click('#btPrev');
    await page.click('#btNext');
    await expect(page.locator('#btK .btk')).toHaveCount(5);
  });
});

test.describe('kural henüz yüklenmemiş', () => {
  test.use({ state: { user: RECEP, failWrites: true } });
  test('kayıt yazılamazsa durum yazar', async ({ page }) => {
    await page.goto('/#butce');
    await page.fill('#btA', '5');
    await page.click('[data-btq="diger"]');
    await expect(page.locator('#btSt')).toHaveText('Kaydedilemedi');
    await expect(page.locator('#btQM')).toContainText('Kaydedilemedi');
    await expect(page.locator('#btA')).toHaveValue('5');
  });
});

for (const tema of ['light', 'dark']) {
  test.describe(`erişilebilirlik (${tema})`, () => {
    test.use({ colorScheme: tema, state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: JSON.stringify({ lim: { t: 1000, k: { yemek: 500 } } }) },
      [AY + '2026-12']: { t: 1, h: J({ a: { a: 2000, d: '2026-12-22', k: 'yemek', n: 'x' }, g: { a: 5, d: '2026-12-21', g: 1 } }) } } } });
    test('dolu ekranda WCAG ihlali yok', async ({ page }) => {
      await page.goto('/#butce');
      await page.click('[data-btk="yemek"]');
      await page.click('#btKX');
      await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
      expect(await page.evaluate(async () => (await Promise.allSettled(document.getAnimations().map(a => a.finished)), await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(' | ')))).toEqual([]);
    });
  });
}

test.describe('aynı adlı gizli kategori', () => {
  test.use({ state: { user: RECEP } });
  test('iki cihazda eklenmiş olsa da ayarların kaydedilmesini durdurmaz', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btSt')).toHaveText('Kaydedildi');
    await page.evaluate(d => window.__fb.put(d, { v: 1, t: 1, cfg: JSON.stringify({ pb: 'BAM', kat: { e: [{ i: 'x1', n: 'Spor' }, { i: 'x2', n: 'Spor' }], g: ['x2'] } }) }), DOC);
    await page.goto('/#btayar');
    await expect(page.locator('[data-btn="x1"]')).toHaveValue('Spor');
    await page.selectOption('#btSP', 'EUR');
    await page.click('#btSet button[type=submit]');
    await expect(page).toHaveURL(/#butce$/);
    const c = await cfg(page);
    expect([c.pb, c.kat]).toEqual(['EUR', { e: [{ i: 'x1', n: 'Spor' }, { i: 'x2', n: 'Spor' }], g: ['x2'] }]);
  });
});

test.describe('özet kartında gelir', () => {
  for (const [ad, w, a, yan] of [['kısa tutar', 360, 12300, true], ['uzun tutar', 360, 123456789, false], ['küçük telefon', 320, 65495, false]]) {
    test.describe(ad, () => {
      test.use({ viewport: { width: w, height: 760 }, state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"pb":"TRY"}' }, [AY + '2026-12']: { t: 1, h: J({ g: { a: a * 2, d: '2026-12-01', g: 1, c: 1 }, h: { a, d: '2026-12-02', k: 'kira', c: 2 } }) } } } });
      test(yan ? 'toplamın yanında' : 'sığmayınca altında, taşma yok', async ({ page }) => {
        await page.goto('/#butce');
        await page.evaluate(() => document.fonts.ready);
        const t = await page.locator('#btSum .btbig').boundingBox(), g = await page.locator('#btSum .btgk').boundingBox(), k = await page.locator('#btSum').boundingBox();
        expect(g.y < t.y + t.height - 1).toBe(yan);
        for (const b of await page.locator('#btSum .btgk b').all()) { const r = await b.boundingBox(); expect(r.x + r.width).toBeLessThanOrEqual(k.x + k.width - 8); }
        expect(await page.locator('#btSum').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
      });
    });
  }
});
