const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

// Önceki günlere kayıt koyar: d(1) dün, d(2) önceki gün...
const seed = (page, todayList) => page.evaluate(tl => {
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return fmt(x); };
  const e = (id, n, kcal, p, src, q = 1) => ({ id, n, q, kcal, p, c: null, f: null, src, t: 1 });
  S.log = S.log || {};
  S.log[d(3)] = [e('k1', 'Kefir', 160, 10, 'bar'), e('pb1', 'Protein bar', 210, 20, 'bar')];
  S.log[d(2)] = [e('y2', 'Yulaf', 420, 22, 'fav'), e('k2', 'kefir', 160, 10, 'bar')];
  S.log[d(1)] = [e('y1', 'Yulaf', 420, 22, 'fav'), e('t1', 'Tavuk pilav', 750, 45, 'ai', 1.5), e('k3', 'Kefir ', 160, 10, 'bar')];
  setDay(today(), tl.map(([n, kcal]) => e('n' + n, n, kcal, 0, 'man')));
}, todayList);

test.describe('Beslenme: hızlı ekleme', () => {
  test.use({ state: { user: RECEP, hedef: true } });

  test('dünkünü ekle: bugünde olmayanları kopyalar, geri al hepsini kaldırır', async ({ page }) => {
    await page.goto('/#menu');
    await expect(page.locator('#fQuick')).toBeHidden();
    await seed(page, [['yulaf', 420]]);
    await expect(page.locator('#fCopy')).toHaveText('Dünkünü ekle · 2 kayıt');
    await page.click('#fCopy');
    await expect(page.locator('#fList li.fe')).toHaveCount(3);
    await expect(page.locator('#fK')).toHaveText('1.330 / 2.400 kcal');
    const log = await page.evaluate(() => dayLog(today()));
    const tavuk = log.find(e => e.n === 'Tavuk pilav');
    expect(tavuk).toMatchObject({ q: 1.5, kcal: 750, p: 45, src: 'ai' });
    expect(tavuk.id).not.toBe('t1');
    // Hepsi bugünde olduğu için düğme kaybolur
    await expect(page.locator('#fCopy')).toBeHidden();
    await page.click('#undoB');
    await expect(page.locator('#fList li.fe')).toHaveCount(1);
    await expect(page.locator('#fCopy')).toBeVisible();
  });

  test('son yediklerin: en sık yenen önce, bugünde olanlar çıkmaz, dokununca eklenir', async ({ page }) => {
    await page.goto('/#menu');
    await seed(page, [['Yulaf', 420]]);
    const chips = page.locator('#fRecent [data-frec] b');
    await expect(chips).toHaveText(['Kefir', 'Tavuk pilav', 'Protein bar']);
    await page.locator('#fRecent [data-frec]', { hasText: 'Tavuk pilav' }).click();
    await expect(page.locator('#fList li.fe', { hasText: 'Tavuk pilav' })).toContainText('×1,5');
    await expect(chips).toHaveText(['Kefir', 'Protein bar']);
  });

  test('geçmiş günde "Önceki günü ekle" o güne yazar', async ({ page }) => {
    await page.goto('/#menu');
    await seed(page, []);
    await page.click('#fPrev');
    await expect(page.locator('#fDay')).toHaveText('Dün');
    // Dünde önceki günün hepsi var: düğme yok
    await expect(page.locator('#fCopy')).toBeHidden();
    await page.click('#fPrev');
    await expect(page.locator('#fCopy')).toHaveText('Önceki günü ekle · 1 kayıt');
    await page.click('#fCopy');
    const n = await page.evaluate(() => { const x = new Date(); x.setDate(x.getDate() - 2); return dayLog(fmt(x)).map(e => e.n); });
    expect(n).toEqual(['Yulaf', 'kefir', 'Protein bar']);
    expect(await page.evaluate(() => dayLog(today()).length)).toBe(0);
  });
});
