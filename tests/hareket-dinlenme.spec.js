// Hareket başına dinlenme: cfg.restEx {hareket: sn}; sayaç işaretlenen setin hareketine göre başlar, yoksa genel süre.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (Squat, Romanian deadlift…)
const card = (page, i) => page.locator('#exList .card.ex').nth(i);
const cfg = page => page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg || 'null'), DOC);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Hareket başına dinlenme', () => {
  test.use({ state: { user: RECEP } });

  test('seçilir, kaydedilir, sayaç o hareketin süresiyle başlar; varsayılana dönülür', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await card(page, 0).locator('button[data-op]').click();
    const b = card(page, 0).locator('button[data-rx]');
    await expect(b).toHaveText('Dinlenme');
    await b.click();
    const p = card(page, 0).locator('.rxp');
    await expect(p).toBeVisible();
    await expect(p.locator('button.on')).toHaveText('Varsayılan (1,5 dk)');
    await p.locator('button[data-rxv="180"]').click();
    await expect(card(page, 0).locator('.exrx')).toHaveText('3 dk dinlenme');
    await expect.poll(async () => (await cfg(page) || {}).restEx).toEqual({ Squat: 180 });
    expect((await cfg(page)).saved).toBeUndefined();
    // Squat seti → 3:00, Romanian deadlift seti → genel 1:30
    await card(page, 0).locator('button[data-ex]').first().click();
    await expect(page.locator('#restN')).toHaveText('3:00');
    await page.click('#restAdd');
    await expect(page.locator('#restN')).toHaveText('3:30');
    await card(page, 1).locator('[data-exk]').click();
    await card(page, 1).locator('button[data-ex]').first().click();
    await expect(page.locator('#restN')).toHaveText('1:30');
    await page.click('#restSkip');
    // Varsayılana dön → alan silinir
    await card(page, 0).locator('button[data-op]').click();
    await card(page, 0).locator('button[data-rx]').click();
    await card(page, 0).locator('.rxp button[data-rxv=""]').click();
    await expect(card(page, 0).locator('.exrx')).toHaveCount(0);
    await expect.poll(async () => (await cfg(page) || {}).restEx).toBeUndefined();
  });

  test('Kapalı seçilen harekette sayaç başlamaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { restEx: { Plank: 0, Squat: 'x' } }); save(); });
    const plank = page.locator('#exList .card.ex').filter({ hasText: 'Plank' });
    await expect(plank.locator('.exrx')).toHaveText('Dinlenme kapalı');
    await plank.locator('[data-exk]').click();
    await plank.locator('button[data-ex]').first().click();
    await expect(page.locator('#restT')).toBeHidden();
    // Bozuk değer yok sayılır: genel süre
    await card(page, 0).locator('button[data-ex]').first().click();
    await expect(page.locator('#restN')).toHaveText('1:30');
  });

  test('plan ayarlarında ad değişince süre taşınır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { restEx: { Squat: 240 } }); save(); });
    await page.goto('/#ayarlar');
    const la = page.locator('.wk', { has: page.locator('input[data-wf="n"][value="Lower A"]') });
    await la.locator('> summary').click();
    await la.locator('.erow').first().locator('summary').click();
    await la.locator('.erow').first().locator('input[data-ef="0"]').fill('Front squat');
    await page.locator('#cfgForm button[type="submit"]').click();
    await expect.poll(async () => (await cfg(page) || {}).restEx).toEqual({ 'Front squat': 240 });
  });
});
