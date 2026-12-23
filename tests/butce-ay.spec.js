// Y Bütçe: ayın başladığı gün (cfg.ab). Kayıtlar takvim ayının belgesinde kalır; özet, sınır, liste ve tekrarlayanlar seçilen güne göre.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/butce', AY = DOC + '/ay/';
const SIMDI = new Date('2026-12-22T10:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const cfg = page => page.evaluate(d => JSON.parse((window.__fb.docs[d] || {}).cfg || 'null'), DOC);
const nb = s => new RegExp(s.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&').replace(/ /g, '\\s'));
const docs = c => ({
  [DOC]: { v: 1, t: 1, cfg: JSON.stringify(c) },
  [AY + '2026-10']: { t: 1, h: J({ e: { a: 3000, d: '2026-10-26', k: 'market', c: 1 }, e2: { a: 9900, d: '2026-10-20', k: 'market', c: 1 } }) },
  [AY + '2026-11']: { t: 1, h: J({ a: { a: 1000, d: '2026-11-24', k: 'market', c: 1 }, b: { a: 2000, d: '2026-11-25', k: 'yemek', c: 2 } }) },
  [AY + '2026-12']: { t: 1, h: J({ c: { a: 4000, d: '2026-12-10', k: 'market', c: 3 }, f: { a: 8000, d: '2026-12-25', k: 'kira', c: 4 } }) }
});

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('ay 25\'inde başlar', () => {
  test.use({ state: { user: RECEP, docs: docs({ pb: 'BAM', ab: 25, lim: { t: 10000 }, tek: [{ i: 'k1', a: 500, k: 'fatura', n: 'Telefon', gn: 5, b: '2026-12' }, { i: 'k2', a: 700, k: 'kira', n: 'Yurt', gn: 27, b: '2026-11' }] }) } });

  test('özet, sınır, karşılaştırma ve liste iki takvim ayından gelir', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btMT')).toHaveText('25 Kas – 24 Ara');
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('60 KM')); // 25 Kas + 10 Ara
    await expect(page.locator('#btSum')).toContainText(nb('Sınıra 40 KM kaldı: 3 gün için günde 13 KM.'));
    // 26 Ekim (30 KM) ve 24 Kasım (10 KM): ikincisi "bu güne kadar"ın dışında
    await expect(page.locator('#btSum')).toContainText(nb('Geçen ay bu güne kadar 30 KM'));
    await expect(page.locator('#btL .btr')).toHaveCount(2);
    await page.click('#btNext');
    await expect(page.locator('#btMT')).toHaveText('25 Ara – 24 Oca 2027');
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('80 KM'));
    await page.click('#btMN');
    await expect(page.locator('#btMT')).toHaveText('25 Kas – 24 Ara');
    await page.click('#btPrev');
    await expect(page.locator('#btMT')).toHaveText('25 Eki – 24 Kas');
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('40 KM'));
    // Yeni kayıt geçmiş ayda o ayın son gününe önerilir
    await page.click('#btAdd');
    await expect(page.locator('#btFD')).toHaveValue('2026-11-24');
  });

  test('tekrarlayanlar kendi takvim ayına eklenir', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btTL .btr')).toHaveText([/Yurt\s*27 Kas/, /Telefon\s*5 Ara/]);
    await page.click('[data-btte="k1"]');
    await expect(page.locator('#btTL .btr')).toHaveCount(1);
    await page.click('[data-btte="k2"]');
    await expect(page.locator('#btTW')).toBeHidden();
    const id = await page.evaluate(p => ['2026-11', '2026-12'].map(m => Object.keys(window.__fb.docs[p + m].h).filter(k => k[0] === 'k')), AY);
    expect(id).toEqual([['k2_202611'], ['k1_202612']]);
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('72 KM'));
  });

  test('ana menü satırı bütçe ayını yazar; ayın 25\'inde yeni aya geçilir', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText(nb('bu ay 60 / 100 KM'));
    await page.goto('/#butce');
    await page.clock.setSystemTime(new Date('2026-12-25T10:00:00+01:00'));
    await page.evaluate(() => SUBS.find(s => s.screen === 'bt').day('2026-12-24', '2026-12-25'));
    await expect(page.locator('#btMT')).toHaveText('25 Ara – 24 Oca 2027');
  });
});

test.describe('ayar yok (eski kayıt)', () => {
  test.use({ state: { user: RECEP, docs: docs({ pb: 'EUR', ab: 40 }) } });

  test('bozuk ya da olmayan gün takvim ayıdır; seçilince kaydedilir, ilk gün seçilince alan silinir', async ({ page }) => {
    await page.goto('/#butce');
    await expect(page.locator('#btMT')).toHaveText('Aralık 2026');
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('120 €'));
    await page.click('#btGear');
    await expect(page.locator('#btSB')).toHaveValue('1');
    await page.selectOption('#btSB', '15');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btMT')).toHaveText('15 Ara – 14 Oca 2027');
    expect((await cfg(page)).ab).toBe(15);
    await page.click('#btGear');
    await page.selectOption('#btSB', '28');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btMT')).toHaveText('28 Kas – 27 Ara');
    await page.click('#btGear');
    await page.selectOption('#btSB', '1');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btMT')).toHaveText('Aralık 2026');
    expect('ab' in await cfg(page)).toBe(false);
  });
  test('ayar ekranı açıkken başka cihazda seçilen gün geri alınmaz', async ({ page }) => {
    await page.goto('/#btayar');
    await expect(page.locator('#btSP')).toHaveValue('EUR');
    await page.evaluate(d => window.__fb.put(d, { v: 1, t: 2, cfg: JSON.stringify({ pb: 'EUR', ab: 25 }) }), DOC);
    await page.fill('#btST', '300');
    await page.click('#btSet button[type=submit]');
    await expect(page.locator('#btMT')).toHaveText('25 Kas – 24 Ara');
    expect((await cfg(page)).ab).toBe(25);
  });
});

test.describe('ay uzunlukları farklı', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 1, t: 1, cfg: JSON.stringify({ pb: 'BAM', ab: 25 }) },
    [AY + '2020-01']: { t: 1, h: J({ z: { a: 100, d: '2020-01-05', k: 'market', c: 1 } }) },
    [AY + '2027-02']: { t: 1, h: J({ a: { a: 50000, d: '2027-02-10', k: 'kira', c: 1 }, b: { a: 900, d: '2027-02-11', k: 'market', c: 1 } }) },
    [AY + '2027-03']: { t: 1, h: J({ c: { a: 50000, d: '2027-03-10', k: 'kira', c: 1 } }) }
  } } });

  test('karşılaştırma ayın aynı gününde kesilir; Ocak 2020\'nin ilk günlerine gidilebilir', async ({ page }) => {
    await page.clock.setSystemTime(new Date('2027-03-10T10:00:00+01:00'));
    await page.goto('/#butce');
    await expect(page.locator('#btSum')).toContainText(nb('Geçen ay bu güne kadar 500 KM · aynı'));
    await page.evaluate(() => btGit('2020-01'));
    await page.click('#btPrev');
    await expect(page.locator('#btSum .btbig')).toHaveText(nb('1 KM'));
    await expect(page.locator('#btPrev')).toBeDisabled();
  });
});
