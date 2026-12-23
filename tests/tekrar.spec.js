// Antrenman: set başına tekrar. Tekrar body[gün].rp[hareket] = [set1, set2, …] olarak yazılır (isteğe bağlı alan).
// "Geçen sefer" satırında tekrarlar, geçmişte tekrar ve hacim, hareket grafiğinde tahmini 1 tekrar maks.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: Lower A (Squat 4 × 5–6)
const J = o => JSON.stringify(o);
const mon = (page, id) => page.evaluate(p => window.__fb.docs[p], DOC + '/ay/' + id);
const body = async (page, d) => { const m = await mon(page, d.slice(0, 7)); return m && m.body && m.body[d] ? JSON.parse(m.body[d]) : null; };
const squat = page => page.locator('#exList .card.ex').first();

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Set başına tekrar', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: J({ Squat: 80 }), w: {}, data: '{}' },
    [DOC + '/ay/2026-12']: { t: 9,
      sets: { '2026-12-02': J({ Squat: [true, true, true, false] }) },
      body: { '2026-12-02': J({ ag: { Squat: 75 }, rp: { Squat: [6, 6, 5, 9] } }), '2026-12-09': J({ su: 500 }) } }
  } } });

  test('tekrar yazınca set işaretlenir ve kaydedilir; silince tekrar kalkar; geçen seferin tekrarları görünür', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    // Geçen sefer: sadece işaretli setlerin tekrarları (4. set işaretli değil)
    await expect(squat(page).locator('.agl')).toContainText('Geçen sefer: 75 kg × 6, 6, 5 · 2 Ara');
    const rp = squat(page).locator('input.rp');
    await expect(rp).toHaveCount(4);
    await expect(rp.first()).toHaveAttribute('placeholder', '5');
    await rp.nth(1).fill('6');
    await rp.nth(1).press('Tab');
    await expect(squat(page).locator('button[data-ex]').nth(1)).toHaveClass(/done/);
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 80 }, rp: { Squat: [0, 6] } });
    await rp.nth(1).fill('abc');
    await rp.nth(1).press('Tab');
    await expect(rp.nth(1)).toHaveValue('');
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 80 } });
    // Başka cihazdan gelen tekrar odakta olmayan kutuya yazılır
    await page.evaluate(() => { S.body['2026-12-09'] = Object.assign({}, S.body['2026-12-09'], { rp: { Squat: [5] } }); save(); });
    await expect(rp.first()).toHaveValue('5');
  });

  test('geçmişte tekrar ve hacim, hareket grafiğinde tahmini 1 tekrar maks.', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#gecmis');
    const day = page.locator('[data-gh="2026-12-02"]');
    await expect(day.locator('.ghh')).toContainText('3 set · 1.275 kg hacim'); // 75 × (6+6+5)
    await expect(day.locator('[data-ghx="Squat"]')).toContainText('3 set · 75 kg × 6, 6, 5');
    await day.locator('[data-ghx="Squat"]').click();
    await expect(page.locator('#ghEx')).toContainText('Tahmini 1 tekrar maks.: 90 kg'); // 75 × (1 + 6/30)
  });

  test('hareket adı değişince tekrar geçmişi de taşınır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const r = await page.evaluate(() => { renameHistory([['Squat', 'Back squat']], { a: { x: [['Back squat', 4, '5']] } }); return S.body['2026-12-02']; });
    expect(r).toEqual({ ag: { 'Back squat': 75 }, rp: { 'Back squat': [6, 6, 5, 9] } });
  });
});

test.describe('Geçen seferin tekrarları hazır gelir', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: J({ Squat: 75 }), w: {}, data: '{}' },
    [DOC + '/ay/2026-12']: { t: 9,
      sets: { '2026-12-02': J({ Squat: [true, true, false, true], 'Leg press': [true] }) },
      body: { '2026-12-02': J({ ag: { Squat: 75 }, rp: { Squat: [6, 7, 5], 'Leg press': [12] } }) } }
  } } });

  test('set işaretlenince geçen seferki yazılır; işaret kalkınca silinir; elle yazılan korunur', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const rp = squat(page).locator('input.rp'), set = squat(page).locator('button[data-ex]');
    await expect(rp.nth(0)).toHaveAttribute('placeholder', '6');
    await expect(rp.nth(1)).toHaveAttribute('placeholder', '7');
    // İşaretsiz ya da tekrarı yazılmamış set: hedefin alt sınırı, işaretlenince boş kalır
    await expect(rp.nth(2)).toHaveAttribute('placeholder', '5');
    await expect(rp.nth(3)).toHaveAttribute('placeholder', '5');
    await set.nth(1).click();
    await expect(rp.nth(1)).toHaveValue('7');
    await set.nth(3).click();
    await expect(rp.nth(3)).toHaveValue('');
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ ag: { Squat: 75 }, rp: { Squat: [0, 7] } });
    await set.nth(1).click();
    await expect(rp.nth(1)).toHaveValue('');
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ ag: { Squat: 75 } });
    // Elle yazılan tekrar değişmez, işaret kalkınca da durur
    await rp.nth(0).fill('4'); await rp.nth(0).press('Tab');
    await expect(set.nth(0)).toHaveClass(/done/);
    await page.clock.runFor(1000);
    await set.nth(0).click();
    await expect(set.nth(0)).not.toHaveClass(/done/);
    await expect(rp.nth(0)).toHaveValue('4');
    // kg'sı olmayan hareket de çalışır
    const lp = page.locator('#exList .card.ex', { has: page.locator('h3', { hasText: /^Leg press$/ }) });
    await lp.locator('button[data-ex]').first().click();
    await expect(lp.locator('input.rp').first()).toHaveValue('12');
  });

  test('kg değişince geçen seferki tekrar kullanılmaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const c = squat(page);
    await c.locator('input[data-kg]').fill('80'); await c.locator('input[data-kg]').press('Tab');
    await expect(c.locator('input.rp').first()).toHaveAttribute('placeholder', '5');
    await c.locator('button[data-ex]').first().click();
    await expect(c.locator('button[data-ex]').first()).toHaveClass(/done/);
    await expect(c.locator('input.rp').first()).toHaveValue('');
  });

  test('set işaretlendikten sonra kg değişirse kendiliğinden yazılan silinir, elle yazılan kalır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const c = squat(page), rp = c.locator('input.rp'), set = c.locator('button[data-ex]');
    await set.nth(0).click();
    await expect(rp.nth(0)).toHaveValue('6');
    await rp.nth(1).fill('7'); await rp.nth(1).press('Tab');
    await c.locator('input[data-kg]').fill('80'); await c.locator('input[data-kg]').press('Tab');
    await expect(rp.nth(0)).toHaveValue('');
    await expect(rp.nth(1)).toHaveValue('7');
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ ag: { Squat: 80 }, rp: { Squat: [0, 7] } });
  });

  test('tekrar yazıp hemen set düğmesine basınca set işaretli kalır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const c = squat(page), rp = c.locator('input.rp'), set = c.locator('button[data-ex]');
    await rp.nth(1).fill('7');
    await set.nth(1).click();
    await expect(set.nth(1)).toHaveClass(/done/);
    await expect(rp.nth(1)).toHaveValue('7');
    await expect(page.locator('#restT')).toBeVisible(); // dinlenme sayacı da başlar
    // Elle yazılan, geçen seferkiyle aynı olsa da işaret kalkınca silinmez
    await page.clock.runFor(1000);
    await set.nth(1).click();
    await expect(set.nth(1)).not.toHaveClass(/done/);
    await expect(rp.nth(1)).toHaveValue('7');
  });

  test('kutu odaktayken set düğmesi (iOS odağı bırakmaz): değer kutuda da görünür', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const c = squat(page), rp = c.locator('input.rp');
    await rp.nth(0).focus();
    await c.locator('button[data-ex]').first().evaluate(b => b.click());
    await expect(rp.nth(0)).toHaveValue('6');
    await c.locator('button[data-ex]').first().evaluate(b => b.click());
    await expect(rp.nth(0)).toHaveValue('');
  });
});
