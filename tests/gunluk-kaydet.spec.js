// Beslenme: günlükteki kaydı (elle/yapay zekâ/barkod) düzenleme panelinden Yemeklerim'e 1 porsiyon olarak kaydet.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('elle girilen kayıt Yemeklerime kaydedilir (porsiyona bölünür), geri alınabilir; aynı adda düğme yok', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00+01:00') });
  await page.goto('/#menu');
  await page.evaluate(() => {
    S.foods = [{ id: 'f1', n: 'Yulaf', d: '', kcal: 300, p: 10, c: 50, f: 5 }];
    S.log = { [today()]: [
      { id: 'l1', n: 'Mantı', q: 2, kcal: 800, p: 40, c: 90, f: 30, src: 'man', t: 1 },
      { id: 'l2', n: 'yulaf', q: 1, kcal: 300, p: 10, c: 50, f: 5, src: 'ai', t: 2 }
    ] };
    renderAll();
  });
  await page.locator('[data-fedit="l2"]').click();
  await expect(page.locator('[data-fsv]')).toHaveCount(0); // aynı adda yemek var
  await page.locator('[data-fedit="l1"]').click();
  await page.locator('[data-fsv="l1"]').click();
  const f = await page.evaluate(() => S.foods.find(x => x.n === 'Mantı'));
  expect(f).toMatchObject({ kcal: 400, p: 20, c: 45, f: 15 });
  await expect(page.locator('#undoT')).toHaveText('Mantı Yemeklerime kaydedildi.');
  await page.locator('[data-fedit="l1"]').click();
  await expect(page.locator('[data-fsv]')).toHaveCount(0);
  await page.locator('#undo button').click();
  expect(await page.evaluate(() => S.foods.some(x => x.n === 'Mantı'))).toBe(false);
});

test('geçmiş günün kaydı "Bugüne de ekle" ile bugüne kopyalanır; bugünde düğme yok; geri alınabilir', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T12:00:00+01:00') });
  await page.goto('/#menu');
  await page.evaluate(() => {
    S.log = { '2026-12-08': [{ id: 'l1', n: 'Mercimek çorbası', q: 1, kcal: 250, p: 12, c: 30, f: 8, src: 'man', t: 1 }], [today()]: [{ id: 't1', n: 'Elma', q: 1, kcal: 80, p: 0, src: 'man', t: 1 }] };
    renderAll();
  });
  await page.locator('[data-fedit="t1"]').click();
  await expect(page.locator('[data-ftd]')).toHaveCount(0);
  await page.locator('#fPrev').click();
  await page.locator('#fPrev').click();
  await page.locator('[data-fedit="l1"]').click();
  await page.locator('[data-ftd="l1"]').click();
  await expect(page.locator('#undoT')).toHaveText('Mercimek çorbası bugüne eklendi.');
  const t = await page.evaluate(() => S.log[today()].map(e => e.n));
  expect(t).toEqual(['Elma', 'Mercimek çorbası']);
  expect(await page.evaluate(() => S.log['2026-12-08'].length)).toBe(1);
  await page.locator('#undo button').click();
  expect(await page.evaluate(() => S.log[today()].map(e => e.n))).toEqual(['Elma']);
});
