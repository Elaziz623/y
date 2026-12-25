// 320 px telefonlar (iPhone SE 1, küçük Android): ana menü iki sütun, 4 set yan yana, form renkleri tek satır.
const { test, expect } = require('./fixtures');

test.use({ viewport: { width: 320, height: 568 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: {
  'users/u-recep/apps/animsatici': { v: 1, t: 1, r: { a: JSON.stringify({ n: 'İş' }) } }
} } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
const satirSay = (page, sel) => page.locator(sel).evaluateAll(l => new Set(l.map(e => Math.round(e.getBoundingClientRect().top))).size);

test('ana menüde uygulamalar iki sütun, adları taşmaz', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#apps')).toHaveClass(/kisa/);
  const l = await page.locator('#apps .tile').evaluateAll(a => a.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), e.scrollWidth <= e.clientWidth]; }));
  expect(new Set(l.map(x => x[0])).size).toBe(Math.ceil((l.length + 1) / 2));
  expect(l.every(x => x[1])).toBe(true);
});

test('antrenmanda 4 set yan yana; 102,5 kg kutuya sığar', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') });
  await page.goto('/#bugun');
  const ilk = page.locator('.exr').first();
  const top = await ilk.locator('.sets button').evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().top)));
  expect(top.length).toBe(4);
  expect(new Set(top).size).toBe(1);
  await ilk.locator('.kg input').fill('102,5');
  expect(await ilk.locator('.kg input').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});

test('form renkleri tek satır', async ({ page }) => {
  await page.goto('/#drform');
  expect(await satirSay(page, '#drFC button')).toBe(1);
  await page.goto('/#alform');
  expect(await satirSay(page, '#alFC button')).toBe(1);
});
