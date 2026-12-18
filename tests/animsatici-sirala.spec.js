// Y Anımsatıcı: liste sıralaması (Tarih / Öncelik / Ad / Eklenme), bu cihazda hatırlanır; Bugün/Planlı'da yok.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const T = new Date('2026-12-10T10:02:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J({
  a1: { n: 'Çiçek sula', d: '2026-12-12', c: 3 },
  a2: { n: 'Banka', d: '2026-12-11', p: 1, c: 1 },
  a3: { n: 'Araba yıka', c: 2, p: 3 },
  a4: { n: 'Diş', d: '2026-12-15', p: 3, c: 4 }
}) } } } });

const names = page => page.locator('#anL .anr b').evaluateAll(l => l.map(b => b.textContent.replace(/^!+\s*/, '').replace(/\s*⚑$/, '')));

test('sıralama değişir ve hatırlanır; Bugün listesinde yok', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anLs [data-anl]').first().click();
  await expect(page.locator('#anSort')).toHaveValue('');
  expect(await names(page)).toEqual(['Banka', 'Çiçek sula', 'Diş', 'Araba yıka']);
  await page.selectOption('#anSort', 'p');
  expect(await names(page)).toEqual(['Diş', 'Araba yıka', 'Banka', 'Çiçek sula']);
  await page.selectOption('#anSort', 'n');
  expect(await names(page)).toEqual(['Araba yıka', 'Banka', 'Çiçek sula', 'Diş']);
  await page.selectOption('#anSort', 'c');
  expect(await names(page)).toEqual(['Banka', 'Araba yıka', 'Çiçek sula', 'Diş']);
  await page.goto('/#animsatici');
  await page.reload();
  await page.locator('#anLs [data-anl]').first().click();
  await expect(page.locator('#anSort')).toHaveValue('c');
  expect(await names(page)).toEqual(['Banka', 'Araba yıka', 'Çiçek sula', 'Diş']);
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="bugun"]').click();
  await expect(page.locator('#anSortW')).toBeHidden();
});
