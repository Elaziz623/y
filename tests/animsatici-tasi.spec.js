// Y Anımsatıcı: Gecikmiş başlığındaki "Bugüne taşı" — günü geçmiş, tekrarlanmayan anımsatıcılar bugüne (saat aynı), geri alınabilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const T = new Date('2026-12-10T10:02:00+01:00'); // Perşembe 10:02
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const items = page => page.evaluate(d => Object.fromEntries(Object.entries((window.__fb.docs[d] || {}).r || {}).map(([k, v]) => [k, JSON.parse(v)])), DOC);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J({
  a1: { n: 'Fatura öde', d: '2026-12-08', s: '09:30', c: 1 },
  a2: { n: 'Vitamin iç', d: '2026-12-07', r: 'g', c: 2 },
  a3: { n: 'Kargo', d: '2026-12-09', c: 3 },
  a4: { n: 'Toplantı', d: '2026-12-10', s: '15:00', c: 4 },
  a5: { n: 'Eski bitmiş', d: '2026-12-01', ok: 1, c: 5 }
}) } } } });

test('Bugün listesinde gecikmişleri bugüne taşır, tekrarlananı bırakır, geri alınabilir', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="bugun"]').click();
  const btn = page.locator('#anL [data-anmv]');
  await expect(btn).toHaveText('Bugüne taşı (2)');
  await btn.click();
  const it = await items(page);
  expect(it.a1).toMatchObject({ d: '2026-12-10', s: '09:30' });
  expect(it.a3.d).toBe('2026-12-10');
  expect(it.a2.d).toBe('2026-12-07');
  expect(it.a4.d).toBe('2026-12-10');
  expect(it.a5.d).toBe('2026-12-01');
  await expect(page.locator('#undoT')).toContainText('2 anımsatıcı bugüne taşındı');
  // Sadece tekrarlanan gecikmiş kaldı: düğme yok
  await expect(btn).toHaveCount(0);
  await expect(page.locator('#anL .anh.late')).toContainText('Gecikmiş');
  await page.locator('#undo button').click();
  await expect.poll(async () => (await items(page)).a1.d).toBe('2026-12-08');
  expect((await items(page)).a3.d).toBe('2026-12-09');
});

test('Planlı listesinde de düğme var; gecikmiş yoksa çıkmaz', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#animsatici');
  await page.locator('#anTiles [data-anl="plan"]').click();
  await expect(page.locator('#anL [data-anmv]')).toHaveText('Bugüne taşı (2)');
  await page.locator('#anL [data-anmv]').click();
  await expect(page.locator('#anL [data-anmv]')).toHaveCount(0);
  await page.goBack();
  await page.locator('#anTiles [data-anl="tum"]').click();
  await expect(page.locator('#anL [data-anmv]')).toHaveCount(0);
});
