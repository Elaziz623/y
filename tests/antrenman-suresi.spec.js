// Antrenman süresi: bugün ilk ve son işaretlenen set arası, sadece bu cihazda; tebrik kartında ve paylaşımda.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A, 20 set
const J = o => JSON.stringify(o);
const MOST = { Squat: [false, true, true, true], 'Romanian deadlift': [true, true, true], 'Leg press': [true, true, true], 'Leg curl': [true, true, true], 'Ayakta calf raise': [true, true, true, true], Plank: [true, true] };

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Antrenman süresi', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, w: {}, data: '{}' },
    [DOC + '/ay/2026-12']: { t: 9, sets: { '2026-12-09': J(MOST) } }
  } } });

  test('ilk setten son sete geçen dakika kartta ve paylaşımda; Firestore\'a yazılmaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const ex = page.locator('#exList .card.ex');
    await ex.first().locator('button[data-ex]').first().click(); // 10:00, ilk set
    await page.clock.runFor(47 * 60000);
    await ex.filter({ hasText: 'Plank' }).locator('button[data-ex]').nth(2).click(); // 10:47, son set
    await expect(page.locator('#wDone')).toContainText('Bugünkü antrenman bitti: 20 set, 47 dk.');
    await page.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }); navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; });
    await page.click('#wShare');
    await expect.poll(() => page.evaluate(() => window.__copied)).toContain('20 set · 47 dk');
    const docs = await page.evaluate(() => JSON.stringify(window.__fb.docs));
    expect(docs).not.toContain('y-wt');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('y-wt-u-recep')).d)).toBe('2026-12-09');
  });

  test('süre yoksa (başka cihazda işaretlenmiş) kart eskisi gibi', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.evaluate(() => { localStorage.setItem('y-wt-u-recep', JSON.stringify({ d: '2026-12-08', s: 1, e: 600001 })); });
    await page.evaluate(() => { S.sets['2026-12-09'] = Object.assign({}, S.sets['2026-12-09'], { Squat: [true, true, true, true], Plank: [true, true, true] }); renderWorkout(); });
    await expect(page.locator('#wDone')).toContainText('Bugünkü antrenman bitti: 20 set.');
  });
});
