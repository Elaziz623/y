// Y Kelime: "Temel seviye" / "Bir üst seviye" seçimi, yeni kelimelerin hangi seviyeden geleceğini belirler.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const state = (cfg, de = {}) => ({ user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: JSON.stringify(Object.assign({ d: 'de', y: 5, h: 20 }, cfg)), s: { '2026-12-24': 3 } }, [DE]: Object.assign({ t: 1 }, de) } });
const cfg = page => page.evaluate(d => db.waitForPendingWrites().then(() => JSON.parse(window.__fb.docs[d].cfg)), DOC);
const konular = page => page.locator('#kwL [data-kwk]').evaluateAll(l => l.map(b => b.dataset.kwk));
const yeni = (page, n) => page.evaluate(n => kwBugun(kwHepsi()).yeni.slice(0, n).map(x => x.id), n);
const seviye = (page, ad) => page.getByRole('group', { name: 'Kelime seviyesi' }).getByRole('button', { name: ad });

test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('seçim', () => {
  test.use({ state: state({}, { i: J({ e1: [3, '2026-12-25', '2026-12-01'], am1: [2, '2026-12-25', '2026-12-01'] }), k: J({ w1: { w: 'der Zug', m: 'katar', t: 1 } }) }) });

  test('konular ve yeni kelimeler seçilen seviyeden gelir; tekrarlar ve kendi kelimelerin iki seviyede de kalır', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(seviye(page, 'Temel seviye')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#kwBT')).toHaveText('2 tekrar, 5 yeni kelime');
    await page.click('#kwLT');
    expect((await konular(page)).filter(k => /^a[m-x]$/.test(k))).toEqual([]);
    expect(await yeni(page, 3)).toEqual(['w1', 'a1', 'a2']);

    await seviye(page, 'Bir üst seviye').click();
    await expect(seviye(page, 'Bir üst seviye')).toHaveAttribute('aria-pressed', 'true');
    await expect(seviye(page, 'Temel seviye')).toHaveAttribute('aria-pressed', 'false');
    expect(await konular(page)).toEqual(['ben', 'am', 'an', 'ao', 'au', 'av', 'ap', 'aq', 'aw', 'ar', 'ax', 'as', 'at']);
    expect(await cfg(page)).toEqual({ d: 'de', y: 5, h: 20, v: 2 });
    expect(await yeni(page, 3)).toEqual(['w1', 'am2', 'am3']);
    await expect(page.locator('#kwBT')).toHaveText('2 tekrar, 5 yeni kelime');
    await page.click('#kwGo');
    await expect(page.locator('#kwC .kwc')).toBeVisible();
    expect(await page.evaluate(() => kwO.q.map(k => k.x.id))).toEqual(['am1', 'e1', 'w1', 'am2', 'am3', 'am4', 'am5']);
    // Yeni kelimenin cümlesi ve anlamı doğru satırdan gelir
    expect(await page.evaluate(() => { const x = kwO.q[3].x; return [x.w, x.m, x.o]; })).toEqual(['kein Problem', 'sorun değil', 'Kein Problem, ich warte.']);

    // Geri dönünce alan silinir
    await page.goto('/#kelime');
    await seviye(page, 'Temel seviye').click();
    expect(await cfg(page)).toEqual({ d: 'de', y: 5, h: 20 });
    expect(await yeni(page, 3)).toEqual(['w1', 'a1', 'a2']);
    // Seçili olana yeniden basmak yazmaz
    const t = await page.evaluate(d => window.__fb.docs[d].t, DOC);
    await page.clock.runFor(1000);
    await seviye(page, 'Temel seviye').click();
    expect(await page.evaluate(d => window.__fb.docs[d].t, DOC)).toBe(t);
    // Başka cihazda seçilince ekran kendiliğinden değişir
    await page.evaluate(d => window.__fb.put(d, { cfg: '{"d":"de","v":2}' }, true), DOC);
    await expect(seviye(page, 'Bir üst seviye')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#kwL [data-kwk]').nth(1)).toHaveAttribute('data-kwk', 'am');
  });
});

test.describe('seviye bitince', () => {
  test.use({ state: state({ v: 2 }, { i: J(Object.fromEntries('am an ao ap aq ar as at au av aw ax'.split(' ').flatMap(k => Array.from({ length: 20 }, (_, i) => [k + (i + 1), [5, '2027-02-01', '2026-11-01']])))) }) });
  test('yeni kelimeler öbür seviyeden sürer', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwBT')).toHaveText('5 yeni kelime');
    expect(await yeni(page, 2)).toEqual(['a1', 'a2']);
  });
});

for (const v of ['2', 3, 1, true, null]) test.describe(`bozuk ayar: ${JSON.stringify(v)}`, () => {
  test.use({ state: state({ v }) });
  test('temel seviye sayılır', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(seviye(page, 'Temel seviye')).toHaveAttribute('aria-pressed', 'true');
    expect(await yeni(page, 1)).toEqual(['a1']);
  });
});
