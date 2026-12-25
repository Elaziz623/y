// Y Anımsatıcı ana ekranı: bugünün işleri burada görünür ve işaretlenir, hızlı ekleme, 5'ten fazlası Bugün listesinde.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const kayit = page => page.evaluate(d => Object.values(window.__fb.docs[d].r).map(x => JSON.parse(x)), DOC);
const r = { g: { n: 'Gecikmiş iş', d: '2026-12-09' }, y: { n: 'Yarınki', d: '2026-12-11' }, z: { n: 'Tarihsiz' } };
for (let i = 1; i < 6; i++) r['b' + i] = { n: 'İş ' + i, d: '2026-12-10', s: '1' + i + ':00' };

test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J(r) } } } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') }); await page.goto('/#animsatici'); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('bugünün işleri ana ekranda: gecikmiş önce, en fazla 5; işaretlenir, geri alınır, gerisi listede', async ({ page }) => {
  const s = page.locator('#anBug .anr');
  await expect(s).toHaveCount(5);
  await expect(s.first()).toContainText('Gecikmiş iş');
  await expect(page.locator('#anBugT')).toHaveText('Tümü (6)');
  await s.first().locator('.anck').click();
  await expect(s.first()).toContainText('İş 1');
  await expect(page.locator('#anBugT')).toBeHidden();
  await page.click('#undoB');
  await expect(s.first()).toContainText('Gecikmiş iş');
  await s.first().locator('.anb').click();
  await expect(page).toHaveURL(/#anform$/);
  await page.click('#anCancel'); // geldiği yere, ana ekrana döner
  await expect(page).toHaveURL(/#animsatici$/);
  await page.click('#anBugT');
  await expect(page.locator('#anLH')).toHaveText('Bugün');
  await expect(page.locator('#anL .anr')).toHaveCount(6);
});

test('hızlı ekleme: gün ve saat anlaşılır, eklenen söylenir ve geri alınır', async ({ page }) => {
  await page.fill('#anHI', 'yarın 18:00 çöpü çıkar');
  await expect(page.locator('#anHM')).toContainText('Yarın 18:00 için eklenecek: çöpü çıkar');
  await page.keyboard.press('Enter');
  await expect(page.locator('#undoT')).toHaveText('Eklendi: çöpü çıkar · Yarın 18:00');
  await expect(page.locator('#anHI')).toHaveValue('');
  expect((await kayit(page)).find(x => x.n === 'çöpü çıkar')).toMatchObject({ d: '2026-12-11', s: '18:00' });
  await page.click('#undoB');
  expect((await kayit(page)).find(x => x.n === 'çöpü çıkar')).toBeUndefined();
  // Listede: tarihsiz yazılan da eklenir, başka listeye bağlı değildir
  await page.fill('#anHI', 'Süt al');
  await page.keyboard.press('Enter');
  await expect(page.locator('#anTiles [data-anl="tum"]')).toContainText('9');
});
