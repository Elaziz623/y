// Y Bütçe: her ay tekrarlayan kayıt (cfg.tek) ve önceki ayla karşılaştırma. Alan isteğe bağlıdır; yoksa hiçbir şey değişmez.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/butce', AY = DOC + '/ay/';
const SIMDI = new Date('2026-12-22T10:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const kayitlar = (page, ay) => page.evaluate(p => Object.fromEntries(Object.entries((window.__fb.docs[p] || {}).h || {}).map(([k, v]) => [k, JSON.parse(v)])), AY + ay);
const cfg = page => page.evaluate(d => JSON.parse((window.__fb.docs[d] || {}).cfg || 'null'), DOC);
const KIRA = { i: 'kira1', a: 25000, k: 'kira', n: 'Yurt', gn: 31, b: '2026-11' };
const docs = (c, aylar) => ({ [DOC]: { v: 1, t: 1, ...(c && { cfg: JSON.stringify(c) }) }, ...Object.fromEntries(Object.entries(aylar).map(([m, h]) => [AY + m, { t: 1, h: J(h) }])) });

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('eski veri (tek alanı yok)', () => {
  test.use({ state: { user: RECEP, docs: docs(null, { '2026-12': { e1: { a: 25000, d: '2026-12-01', k: 'kira', n: 'Yurt', c: 1 } } }) } });

  test('öneri çıkmaz; kayıt "her ay" yapılınca sonraki ay önerilir', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    await expect(page.locator('#btTW')).toBeHidden();
    await page.click('[data-bte="e1"]');
    await expect(page.locator('#btFTek')).not.toBeChecked();
    // İşaretlemeden kaydetmek ayar yazmaz
    await page.click('#btForm button[type=submit]');
    expect(await cfg(page)).toBeNull();
    await page.click('[data-bte="e1"]');
    await page.check('#btFTek');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btL .btr')).toContainText('Kira, yurt · her ay');
    expect(await cfg(page)).toEqual(expect.objectContaining({ tek: [{ i: 'e1', a: 25000, k: 'kira', n: 'Yurt', gn: 1, b: '2027-01' }] }));
    await expect(page.locator('#btTW')).toBeHidden();
    await page.click('#btNext');
    await expect(page.locator('#btTW'), 'gelecek ay için önerilmez').toBeHidden();
    await page.clock.setFixedTime(new Date('2027-01-03T10:00:00+01:00'));
    await page.evaluate(() => btRender());
    await expect(page.locator('#btTL .btr')).toContainText('Yurt');
  });
});

test.describe('kayıtlı tekrar', () => {
  test.use({ state: { user: RECEP, docs: docs({ pb: 'BAM', yeni: 'x', tek: [KIRA, { i: 'boz_uk', a: 1, gn: 1, b: '2026-01' }, { i: 'b2', a: 5, gn: 40, b: '2026-01' }, null] },
    { '2026-10': { kira1: { a: 25000, d: '2026-10-31', k: 'kira', n: 'Yurt', c: 1 } } }) } });

  test('tek dokunuşla eklenir, geri alınır; kısa ayda son güne yazılır', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
    await page.click('[data-btte="kira1"]');
    await expect(page.locator('#btTW')).toBeHidden();
    expect(await kayitlar(page, '2026-12')).toEqual({ kira1_202612: { a: 25000, d: '2026-12-31', k: 'kira', n: 'Yurt', c: expect.any(Number) } });
    await page.click('#undoB');
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
    expect(await kayitlar(page, '2026-12')).toEqual({});
    await page.click('#btPrev');
    await page.click('[data-btte="kira1"]');
    expect((await kayitlar(page, '2026-11')).kira1_202611.d).toBe('2026-11-30');
    await page.click('#btPrev');
    await expect(page.locator('#btTW'), 'ilk kaydın ayı').toBeHidden();
  });

  test('tutarı değiştirip ekleyince sonraki aylar yeni tutarla; eski ayı düzeltmek değiştirmez', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btta="kira1"]');
    await expect(page.locator('#btFH')).toHaveText('Her ay tekrarlayan');
    await expect(page.locator('#btFTek')).toBeChecked();
    await page.fill('#btFA', '270');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btTW')).toBeHidden();
    expect((await kayitlar(page, '2026-12')).kira1_202612.a).toBe(27000);
    const c = await cfg(page);
    expect(c.yeni).toBe('x');
    expect(c.tek).toEqual([{ ...KIRA, a: 27000 }]);
    await page.click('#btPrev'); await page.click('#btPrev');
    await page.click('[data-bte="kira1"]');
    await page.fill('#btFA', '100');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btSum .btbig')).toContainText('100');
    expect((await cfg(page)).tek[0].a).toBe(27000);
  });

  test('kısa ayın kaydı düzeltilince ayın günü (31) korunur', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('#btPrev');
    await page.click('[data-btta="kira1"]');
    await expect(page.locator('#btFD')).toHaveValue('2026-11-30');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    expect((await cfg(page)).tek[0].gn).toBe(31);
  });

  test('tekrar durdurulur ve geri alınır; kayıtlar kalır', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btta="kira1"]');
    await page.click('#btFDel');
    await expect(page).toHaveURL(/#butce$/);
    await expect(page.locator('#btTW')).toBeHidden();
    expect((await cfg(page)).tek).toEqual([]);
    expect(Object.keys(await kayitlar(page, '2026-10'))).toEqual(['kira1']);
    await page.click('#undoB');
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
  });

  test('bu ay atlanır: öneri gider, geri alınır; sonraki ay yine önerilir, tutar değişince atlanan ay unutulmaz', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btta="kira1"]');
    await page.click('#btFGe');
    await expect(page).toHaveURL(/#butce$/);
    await expect(page.locator('#btTW')).toBeHidden();
    expect((await cfg(page)).tek).toEqual([{ ...KIRA, ge: ['2026-12'] }]);
    await page.click('#undoB');
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
    expect((await cfg(page)).tek).toEqual([KIRA]);
    await page.click('[data-btta="kira1"]');
    await page.click('#btFGe');
    await expect(page.locator('#btTW')).toBeHidden();
    // Okurken bozuk ay atılır, geçerli olan kalır
    expect(await page.evaluate(t => btParseCfg(JSON.stringify({ tek: [{ ...t, ge: ['2026-12', 'x', 5] }, { ...t, i: 'b', ge: 'x' }] })).tek.map(y => y.ge), KIRA)).toEqual([['2026-12'], undefined]);
    await page.clock.setFixedTime(new Date('2027-01-31T10:00:00+01:00'));
    await page.evaluate(() => { btM = '2027-01'; btRender(); });
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
    await page.click('[data-btta="kira1"]');
    await page.fill('#btFA', '300');
    await page.click('#btForm button[type=submit]');
    expect((await cfg(page)).tek).toEqual([{ ...KIRA, a: 30000, ge: ['2026-12'] }]);
    // Sınır dolunca eski atlamalar silinmez, nedeni yazılır
    await page.evaluate(() => { btCfg.tek[0].ge = Array.from({ length: 60 }, (_, i) => btAyAdd('2021-01', i)); btM = '2026-12'; btRender(); });
    await page.click('[data-btta="kira1"]');
    await page.click('#btFGe');
    await expect(page.locator('#btFE')).toContainText('En çok 60 ay');
    await page.click('#btForm a.ghost');
    // Yeni ve düzenlenen kayıtta düğme yok
    await page.click('#btAdd');
    await expect(page.locator('#btFGe')).toBeHidden();
  });

  test('serinin tek kaydı silinince tekrar da biter, geri alınca döner', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('#btPrev'); await page.click('#btPrev');
    await page.click('[data-bte="kira1"]');
    await expect(page.locator('#btFDel')).toHaveText('Sil');
    await page.click('#btFDel');
    await expect(page.locator('#btL .btr')).toHaveCount(0);
    expect((await cfg(page)).tek).toEqual([]);
    await page.click('#undoB');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    expect((await cfg(page)).tek).toEqual([KIRA]);
  });

  test('başka aya yazılan kayıt kendi ayını kapatır, sonrakini değil; seri günü bozulmaz; değişmeyen kayıt ayar yazmaz', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btta="kira1"]');
    await page.fill('#btFD', '2026-11-29');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btMT')).toHaveText('Kasım 2026');
    expect(Object.keys(await kayitlar(page, '2026-11'))).toEqual(['kira1_202612']);
    await expect(page.locator('#btTL .btt1'), 'kasımın kendisi hâlâ önerilir').toHaveCount(1);
    expect((await cfg(page)).tek[0].gn).toBe(31);
    // Aynı kaydı değiştirmeden kaydetmek ayarı yeniden yazmaz
    await page.evaluate(d => { window.__fb.docs[d].cfg = JSON.stringify({ baska: 1 }); }, DOC);
    await page.click('[data-bte="kira1_202612"]');
    await page.click('#btForm button[type=submit]');
    await expect(page).toHaveURL(/#butce$/);
    expect(await cfg(page)).toEqual({ baska: 1 });
    await page.click('#btMN');
    await expect(page.locator('#btTW')).toBeHidden();
  });

  test('durdurulan seri eski kayıttan yeniden açılınca en son kaydın tutarını alır', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btta="kira1"]');
    await page.fill('#btFA', '300');
    await page.uncheck('#btFTek');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btSum .btbig')).toContainText('300');
    expect((await cfg(page)).tek).toEqual([]);
    await page.click('#btPrev'); await page.click('#btPrev');
    await page.click('[data-bte="kira1"]');
    await page.check('#btFTek');
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btL .btr')).toContainText('her ay');
    expect((await cfg(page)).tek).toEqual([{ i: 'kira1', a: 30000, k: 'kira', n: 'Yurt', gn: 31, b: '2027-01' }]);
  });

  test('formdayken başka cihazda silinen kayıt kaydedilince ikinci seri açılmaz', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('#btPrev'); await page.click('#btPrev');
    await page.click('[data-bte="kira1"]');
    await expect(page.locator('#btFTek')).toBeChecked();
    await page.evaluate(() => { delete BT['2026-10'].kira1; delete btRaw['2026-10'].kira1; });
    await page.click('#btForm button[type=submit]');
    await expect(page.locator('#btL .btr')).toHaveCount(1);
    expect(Object.keys(await kayitlar(page, '2026-10'))).toEqual(['kira1']);
    expect(await page.evaluate(() => btTekler().map(t => t.i))).toEqual(['kira1']);
  });

  test('ayarları kaydetmek tekrarları silmez', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
    await page.click('#btGear');
    await page.fill('#btST', '900');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btTL .btt1')).toHaveCount(1);
    expect((await cfg(page)).tek).toEqual([KIRA]);
  });
});

test.describe('önceki ay', () => {
  test.use({ state: { user: RECEP, docs: docs(null, {
    '2026-10': { a: { a: 10000, d: '2026-10-30', k: 'okul', c: 1 } },
    '2026-11': { a1: { a: 9000, d: '2026-11-22', k: 'okul', c: 1 }, a2: { a: 5000, d: '2026-11-23', k: 'okul', c: 1 }, a3: { a: 70000, d: '2026-11-02', g: 1, c: 1 } },
    '2026-12': { b1: { a: 4000, d: '2026-12-10', k: 'okul', c: 1 }, b2: { a: 60000, d: '2026-12-30', k: 'kira', c: 1 } } }) } });

  test('bu ay aynı güne kadar, bitmiş ay tamamıyla karşılaştırılır', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btSum')).toHaveText(/Geçen ay bu güne kadar 90\sKM · şimdi 50\sKM az/);
    await page.click('#btPrev');
    await expect(page.locator('#btSum')).toHaveText(/Önceki ay 100\sKM · bu ay 40\sKM fazla/);
    await page.click('#btPrev');
    await expect(page.locator('#btSum')).not.toContainText('Önceki ay');
  });
});

test.describe('form boyu', () => {
  test.use({ viewport: { width: 360, height: 700 }, state: { user: RECEP, docs: docs({ tek: [{ ...KIRA, k: 'fatura', n: 'Elektrik' }] }, {}) } });

  test('tekrarlayan kayıtta bütün düğmeler kaydırmadan görünür, tarih yarım kalmaz', async ({ page }) => {
    await page.goto('/#butce');
    await page.click('[data-btta="kira1"]');
    await expect(page.locator('#btFDel')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#btFTN')).toBeHidden();
    const [tutar, gun] = [await page.locator('#btFA').boundingBox(), await page.locator('#btFD').boundingBox()];
    expect(tutar.y).toBe(gun.y);
    expect(gun.width).toBeGreaterThanOrEqual(140);
    await page.goto('/#butce');
    await page.click('#btAdd');
    await expect(page.locator('#btFTN'), 'yeni kayıtta açıklama durur').toBeVisible();
  });
});

test.describe('çok tekrarlayan', () => {
  const tek = n => Array.from({ length: n }, (_, i) => ({ i: 's' + i, a: 1000 + i, k: 'fatura', n: 'Fatura ' + i, gn: i + 1, b: '2026-10' }));
  test.describe('altı kayıt', () => {
    test.use({ state: { user: RECEP, docs: docs({ tek: tek(6) }, { '2026-12': {} }) } });
    test('ilk üçü görünür, gerisi "Tümü" ile; eklenince sıradaki gelir', async ({ page }) => {
      await page.goto('/#butce');
      const s = page.locator('#btTL .btt1');
      await expect(s).toHaveCount(3);
      await expect(page.locator('#btTT')).toHaveText('Tümü (6)');
      await page.click('[data-btte="s0"]');
      await expect(page.locator('#btTT')).toHaveText('Tümü (5)');
      await expect(s.last()).toContainText('Fatura 3');
      await page.click('#btTT');
      await expect(s).toHaveCount(5);
      await expect(page.locator('#btTT')).toBeHidden();
      await expect(page.locator('[data-btta="s4"]')).toBeFocused();
      // Başka aya geçince yeniden kısa
      await page.click('#btPrev');
      await expect(s).toHaveCount(3);
    });
  });
  test.describe('dört kayıt', () => {
    test.use({ state: { user: RECEP, docs: docs({ tek: tek(4) }, { '2026-12': {} }) } });
    test('tek satır için düğme çıkmaz', async ({ page }) => {
      await page.goto('/#butce');
      await expect(page.locator('#btTL .btt1')).toHaveCount(4);
      await expect(page.locator('#btTT')).toBeHidden();
    });
  });
});
