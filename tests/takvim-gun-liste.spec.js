// Y Takvim › Ay: seçili günün etkinlik, ders, anımsatıcı ve ödevleri tek listede, saat sırasıyla; Y Fit özeti yan yana kutularda.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const K = 'users/u-recep/apps/';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const docs = {
  [K + 'cutplan']: { v: 2, t: 1, w: { '2026-12-10': 78.4 } },
  [K + 'cutplan/ay/2026-12']: { t: 1, log: J({ '2026-12-10': [{ id: 'x', n: 'Pilav', q: 1, kcal: 1650, p: 150, c: 70, f: 14 }] }), sets: J({ '2026-12-10': { Squat: [true, true] } }), meals: {}, body: {} },
  [K + 'takvim']: { v: 1, t: 1, e: J({ e1: { n: 'Dişçi', d: '2026-12-10', s: '10:00', b: '11:00' }, e2: { n: 'Doğum günü', d: '2026-12-10' }, e3: { n: 'Gece treni', d: '2026-12-09', de: '2026-12-10', s: '22:00', b: '07:00' } }) },
  [K + 'ders']: { v: 1, t: 1, d: J({ d1: { n: 'Uzun adlı bir ders: Yapı malzemeleri <i>ve</i> deney', c: 3, s: [[4, '09:00', '10:45', 'B12 <b>x</b>']] } }), y: {}, n: {}, o: J({ o1: { d: 'd1', a: 'Rapor', g: '2026-12-10' }, o2: { d: 'd1', a: 'Vize', g: '2026-12-10', s: '14:00', k: 1 } }) },
  [K + 'animsatici']: { v: 1, t: 1, r: J({ a1: { n: 'Vitamin', d: '2026-12-10', s: '09:30', r: 'g', f: 1 }, a2: { n: 'Market', d: '2026-12-10' } }) }
};

test.use({ viewport: { width: 320, height: 640 }, state: { user: RECEP, docs } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') }); await page.goto('/#takvim'); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('hepsi tek listede: önce saatsizler, sonra saate göre', async ({ page }) => {
  const ad = page.locator('#tkList .tkev b:first-child');
  await expect(ad).toHaveText(['Doğum günü', 'Gece treni', 'Market', 'Rapor', 'Uzun adlı bir ders: Yapı malzemeleri <i>ve</i> deney', 'Vitamin ⚑', 'Dişçi', 'Vize']);
  await expect(page.locator('#tkList [data-tkds] small')).toHaveText('Ders · B12 <b>x</b>');
  // Bayrak adın yanında, alt satırda değil
  expect(await page.locator('#tkList .anf').evaluate(e => getComputedStyle(e).display)).toBe('inline');
  // Saat ile ad üst üste binmez, sayfa yana taşmaz
  const t = await page.locator('#tkList [data-tkds] .tm').boundingBox(), b = await page.locator('#tkList [data-tkds] b').boundingBox();
  expect(t.x + t.width).toBeLessThanOrEqual(b.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('tekrarlanan anımsatıcının ileriki gününde halka yok, "Gecikmiş" yazmaz', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-11T08:00:00+01:00'));
  await page.locator('#tkGrid [data-tkd="2026-12-12"]').click();
  const v = page.locator('#tkList .tkanev', { hasText: 'Vitamin' });
  await expect(v).toContainText('Anımsatıcı · tekrarlanır');
  await expect(v).not.toContainText('Gecikmiş');
  await expect(v.locator('[data-tkck]')).toHaveCount(0);
});

test('Y Fit özeti yan yana; dokununca o ekran açılır', async ({ page }) => {
  const k = page.locator('#tkFit .tkfk');
  await expect(k).toHaveCount(3);
  await expect(k.nth(0)).toContainText('2 set');
  await expect(k.nth(1)).toContainText('78,4 kg');
  await expect(k.nth(2)).toContainText('150 g protein');
  const y = await k.evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(y).size).toBe(1);
  await k.nth(1).click();
  await expect(page).toHaveURL(/#kilo$/);
});
