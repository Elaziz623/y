// Antrenman: "Geçen sefer" ve "Rekor". Set işaretlenince o günün kg'ı body[gün].ag'a yazılır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (ilk hareket Squat)
const mon = (page, id) => page.evaluate(p => window.__fb.docs[p], DOC + '/ay/' + id);
const body = async (page, d) => { const m = await mon(page, d.slice(0, 7)); return m && m.body && m.body[d] ? JSON.parse(m.body[d]) : null; };
const squat = page => page.locator('#exList .card.ex').first();

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Geçen sefer ve rekor', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: JSON.stringify({ Squat: 80 }), w: {}, data: '{}' },
    [DOC + '/ay/2026-11']: { t: 9, body: { '2026-11-25': JSON.stringify({ ag: { Squat: 85 } }) } },
    // Aynı gün su kaydı da var: ag eklenirken bozulmamalı
    [DOC + '/ay/2026-12']: { t: 9, body: { '2026-12-02': JSON.stringify({ ag: { Squat: 80 } }), '2026-12-09': JSON.stringify({ su: 500 }) } }
  } } });

  test('önceki kayıt ve rekor görünür; set işaretlenince kg o güne yazılır, rekor geçilince "Yeni rekor!"', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const ag = squat(page).locator('.agl');
    await expect(ag).toContainText('Geçen sefer: 80 kg · 2 Ara');
    await expect(ag).toContainText('Rekor: 85 kg');
    await expect(ag).not.toContainText('Yeni rekor');
    // Daha önce kaydı olmayan harekette satır görünmez
    await expect(page.locator('#exList .card.ex').nth(1).locator('.agl')).toBeEmpty();

    await squat(page).locator('button[data-ex]').first().click();
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 80 } });
    await expect(ag).not.toContainText('Yeni rekor');

    const kg = squat(page).locator('input[data-kg]');
    await kg.fill('87,5'); await kg.blur();
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 87.5 } });
    await expect(ag.locator('.pr')).toHaveText('Yeni rekor!');

    // Tüm setler geri alınınca o günün kaydı silinir, su kalır
    await squat(page).locator('button[data-ex]').first().click();
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500 });
    await expect(ag).not.toContainText('Yeni rekor');
  });

  test('kg yazılmadan işaretlenen set (vücut ağırlığı) kayıt yazmaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const plank = page.locator('#exList .card.ex').filter({ hasText: 'Plank' });
    await plank.locator('[data-exk]').click();
    await plank.locator('button[data-ex]').first().click();
    await expect(plank.locator('button[data-ex]').first()).toHaveClass(/done/);
    await expect.poll(async () => JSON.stringify((await mon(page, '2026-12')).sets || {})).toContain('Plank');
    expect(await body(page, '2026-12-09')).toEqual({ su: 500 });
  });
});
