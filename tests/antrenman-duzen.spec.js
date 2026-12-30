// Antrenman kartı düzeni: her set kendi tekrar kutusunun üstünde, kg ile aynı satırda; az kullanılan düğmeler "⋯" altında.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba
const CFG = { saved: true, days: { 0: '', 1: '', 2: '', 3: 'L', 4: '', 5: '', 6: '' }, times: {},
  workouts: { L: { n: 'Bacak', s: '', x: [['Squat', 4, '5–6'], ['Leg press', 3, '10–12'], ['Plank', 6, '45 sn']] } } };
const card = (page, i) => page.locator('#exList .card.ex').nth(i);

test.use({ viewport: { width: 360, height: 760 }, state: { user: RECEP, docs: {
  'users/u-recep/apps/cutplan': { v: 2, t: 9, cfg: JSON.stringify(CFG), kg: JSON.stringify({ Squat: 102.5 }), w: {}, data: '{}' }
} } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: WED }); await page.goto('/#bugun'); await expect(card(page, 0)).toBeVisible(); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('360 px: 4 set kg ile aynı satırda; her tekrar kutusu kendi setinin altında, sığmayan set tekrarıyla birlikte alta geçer', async ({ page }) => {
  const olc = i => card(page, i).evaluate(c => {
    const y = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.bottom), r: r.right }; };
    return { kg: y(c.querySelector('[data-kg]')), et: y(c.querySelector('.rpl')), s: [...c.querySelectorAll('button[data-ex]')].map(y), t: [...c.querySelectorAll('input.rp')].map(y), sag: c.getBoundingClientRect().right };
  });
  for (const i of [1, 2]) await card(page, i).locator('[data-exk]').click(); // sırası gelmeyen hareket kapalı gelir
  const dort = await olc(0), uc = await olc(1), alti = await olc(2);
  expect(new Set(dort.s.map(x => x.y)).size).toBe(1);
  expect(dort.s[0].y).toBe(dort.kg.y);
  expect(dort.t[0].y).toBe(dort.et.y);
  expect(dort.s[0].x).toBe(uc.s[0].x);
  expect(new Set(alti.s.map(x => x.y)).size).toBe(2);
  for (const k of [dort, uc, alti]) k.s.forEach((s, j) => {
    expect(k.t[j].x).toBe(s.x);
    expect(k.t[j].y).toBe(s.b + 6);
    expect(s.r).toBeLessThan(k.sag - 10);
  });
});

test('"⋯" Değiştir, Not ve Dinlenme düğmelerini açar; kapanınca açık panel de kapanır', async ({ page }) => {
  const c = card(page, 0), op = c.locator('button[data-op]');
  await expect(op).toHaveAccessibleName('Squat: seçenekler');
  await expect(c.locator('button[data-nt]')).toBeHidden();
  await op.click();
  await expect(op).toHaveAttribute('aria-expanded', 'true');
  await expect(c.locator('.exo button')).toHaveText(['Değiştir', 'Not', 'Dinlenme']);
  await c.locator('button[data-rx]').click();
  await expect(c.locator('.rxp')).toBeVisible();
  await op.click();
  await expect(op).toHaveAttribute('aria-expanded', 'false');
  await expect(c.locator('.rxp')).toBeHidden();
  await expect(c.locator('button[data-rx]')).toHaveAttribute('aria-expanded', 'false');
});

test('dinlenme ve zorlanma önerisi kapalı başlık altında', async ({ page }) => {
  await expect(page.locator('#wNote')).toBeHidden();
  await page.locator('#wIpucu summary').click();
  await expect(page.locator('#wNote')).toBeVisible();
});
