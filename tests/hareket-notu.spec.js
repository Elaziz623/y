// Hareket notu: cfg.notes {hareket: metin}; antrenman kartında görünür, "Not" ile yazılır, boşsa silinir, ad değişince taşınır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (ilk hareket Squat)
const card = page => page.locator('#exList .card.ex').first();
const cfg = page => page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg || 'null'), DOC);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Hareket notu', () => {
  test.use({ state: { user: RECEP } });

  test('yazılır, kartta görünür, kaydedilir; boş kaydedilince silinir', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await expect(card(page).locator('.exnt')).toHaveCount(0);
    await card(page).locator('button[data-op]').click();
    const btn = card(page).locator('button[data-nt]');
    await expect(btn).toHaveText('Not');
    await btn.click();
    const inp = card(page).locator('.ntp input');
    await expect(inp).toBeFocused();
    await inp.fill('  Bar   omuzda,  dar duruş ');
    await card(page).locator('button[data-ntsv]').click();
    await expect(card(page).locator('.exnt')).toHaveText('Bar omuzda, dar duruş');
    await expect(card(page).locator('.ntp')).toBeHidden();
    await expect.poll(async () => (await cfg(page) || {}).notes).toEqual({ Squat: 'Bar omuzda, dar duruş' });
    // Örnek plan "kaydedilmiş" olmaz
    expect((await cfg(page)).saved).toBeUndefined();
    await expect(page.locator('#sample')).toBeVisible();
    // Enter ile kaydet, boş → silinir
    await card(page).locator('button[data-op]').click();
    await card(page).locator('button[data-nt]').click();
    await card(page).locator('.ntp input').fill('');
    await card(page).locator('.ntp input').press('Enter');
    await expect(card(page).locator('.exnt')).toHaveCount(0);
    await expect.poll(async () => (await cfg(page) || {}).notes).toBeUndefined();
  });

  test('aynı hareket başka antrenmanda da aynı notu gösterir; HTML olarak işlenmez', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { notes: { 'Leg curl': '<b>x</b> 3. delik' } }); save(); });
    await expect(page.locator('#exList .card.ex').filter({ hasText: 'Leg curl' }).locator('.exnt')).toHaveText('<b>x</b> 3. delik');
    await page.locator('#days button[data-d="6"]').click(); // Cumartesi: Lower B'de de Leg curl var
    await expect(page.locator('#exList .card.ex').filter({ hasText: 'Leg curl' }).locator('.exnt')).toHaveText('<b>x</b> 3. delik');
  });

  test('plan ayarlarında hareketin adı değişince not taşınır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { notes: { Squat: 'derin in' } }); save(); });
    await page.goto('/#ayarlar');
    const la = page.locator('.wk', { has: page.locator('input[data-wf="n"][value="Lower A"]') });
    await la.locator('> summary').click();
    await la.locator('.erow').first().locator('summary').click();
    await la.locator('.erow').first().locator('input[data-ef="0"]').fill('Front squat');
    await page.locator('#cfgForm button[type="submit"]').click();
    await expect.poll(async () => (await cfg(page) || {}).notes).toEqual({ 'Front squat': 'derin in' });
  });
});
