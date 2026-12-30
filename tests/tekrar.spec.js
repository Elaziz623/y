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

  // Telefon kilitlendi / kilit açıldı
  const gizle = (page, h) => page.evaluate(x => {
    for (const [k, v] of [['hidden', x], ['visibilityState', x ? 'hidden' : 'visible']]) Object.defineProperty(document, k, { value: v, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, h);
  const kayitliKg = page => page.evaluate(p => JSON.parse(window.__fb.docs[p].kg).Squat, DOC);

  test('tekrarı yazıp telefonu kilitleyince sayı kaydolur; dönünce set düğmesi seti işaretler, geri almaz', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const rp = squat(page).locator('input.rp'), set = squat(page).locator('button[data-ex]');
    await rp.first().fill('6');
    await gizle(page, true);
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, rp: { Squat: [6] } });
    await page.clock.runFor(60000);
    await gizle(page, false);
    await expect(rp.first()).toBeFocused();
    await set.first().click();
    await expect(set.first()).toHaveClass(/done/);
    await expect(page.locator('#restT')).toBeVisible();
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 80 }, rp: { Squat: [6] } });
  });

  test('kg kutusu boşken kilitlenince kayıtlı kg ve tekrarlar silinmez; yazılan kg kaydolur, eski değere dönülünce geri gelir', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const kg = squat(page).locator('input[data-kg]'), set = squat(page).locator('button[data-ex]'), rp = squat(page).locator('input.rp');
    await kg.fill('75'); // geçen seferki kg: tekrarlar kendiliğinden yazılır
    await kg.press('Tab');
    await set.first().click();
    await expect(rp.first()).toHaveValue('6');
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 75 }, rp: { Squat: [6] } });
    await kg.fill('');
    await gizle(page, true); await gizle(page, false);
    expect(await kayitliKg(page)).toBe(75);
    expect(await body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 75 }, rp: { Squat: [6] } });
    await kg.fill('90');
    // Y arkada kapanırsa günün kaydı yeni kg'la tutarlı kalmalı: geçen seferden yazılan tekrar 90 kg'da yapılmış sayılmaz
    await gizle(page, true); await gizle(page, false);
    expect(await kayitliKg(page)).toBe(90);
    expect(await body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 90 } });
    // Bu sırada başka cihaz aynı güne su ekledi
    await page.evaluate(p => { const m = window.__fb.docs[p], b = JSON.parse(m.body['2026-12-09']); window.__fb.put(p, { body: { '2026-12-09': JSON.stringify(Object.assign(b, { su: 750 })) } }, true); }, DOC + '/ay/2026-12');
    await expect.poll(() => page.evaluate(() => S.body['2026-12-09'].su)).toBe(750);
    // Yazmadan önceki değere döndü: tarayıcı change göndermez
    await kg.fill('75');
    await kg.press('Tab');
    expect(await kayitliKg(page)).toBe(75);
    expect(await body(page, '2026-12-09')).toEqual({ su: 750, ag: { Squat: 75 }, rp: { Squat: [6] } });
    await expect(rp.first()).toHaveValue('6');
    // 0 (vücut ağırlığı) da yazılan bir sayıdır
    await kg.fill('0');
    await gizle(page, true); await gizle(page, false);
    expect(await kayitliKg(page)).toBe(0);
    // Gerçekten değişen kg'da kendiliğinden yazılan tekrar, arada kilitlense de silinir
    await kg.fill('80');
    await gizle(page, true); await gizle(page, false);
    await kg.press('Tab');
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 750, ag: { Squat: 80 } });
  });

  test('eski günün kg kutusuna yazıp eski sayıya dönünce o günün kaydı değişmez, arada kilitlense de', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-02T10:00:00+01:00') }); // o gün 75 kg yapılmış, son kg 80
    await page.goto('/#bugun');
    const kg = squat(page).locator('input[data-kg]'), once = { ag: { Squat: 75 }, rp: { Squat: [6, 6, 5, 9] } };
    for (const kilit of [false, true]) {
      await kg.fill('85');
      if (kilit) {
        await gizle(page, true); await gizle(page, false);
        expect(await kayitliKg(page)).toBe(85);
        expect((await body(page, '2026-12-02')).ag).toEqual({ Squat: 85 });
      }
      await kg.fill('80');
      await kg.press('Tab');
      expect(await kayitliKg(page)).toBe(80);
      expect(await body(page, '2026-12-02')).toEqual(once);
    }
  });

  for (const kilit of [true, false]) test(`kg yazarken gün değişince ${kilit ? '(telefon kilitli) ' : ''}yazılan kg kalır, dünün kaydı bozulmaz`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-09T23:58:00+01:00') });
    await page.goto('/#bugun');
    const kg = squat(page).locator('input[data-kg]'), set = squat(page).locator('button[data-ex]');
    await kg.fill('75');
    await kg.press('Tab');
    await set.first().click();
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 75 }, rp: { Squat: [6] } });
    await kg.fill('90');
    if (kilit) await gizle(page, true);
    await page.clock.runFor(10 * 60000);
    if (kilit) await gizle(page, false);
    await expect(squat(page)).toHaveCount(0); // Perşembe dinlenme günü
    await page.evaluate(() => save());
    expect(await kayitliKg(page)).toBe(90);
    expect(await body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 90 } });
  });

  test('kilitten sonra eski kg\'a dönülüp gece yarısı geçince vazgeçilen kg kalmaz', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-09T23:58:00+01:00') });
    await page.goto('/#bugun');
    const kg = squat(page).locator('input[data-kg]');
    await squat(page).locator('button[data-ex]').first().click();
    await kg.fill('90');
    await gizle(page, true); await gizle(page, false);
    expect(await kayitliKg(page)).toBe(90);
    await kg.fill('80');
    await page.clock.runFor(10 * 60000);
    await expect(squat(page)).toHaveCount(0);
    expect(await kayitliKg(page)).toBe(80);
    expect(await body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 80 } });
  });

  test('tekrar yazarken gece yarısı geçince set dünün kaydına işaretli olarak yazılır', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-09T23:58:00+01:00') });
    await page.goto('/#bugun');
    await squat(page).locator('input.rp').first().fill('6');
    await page.clock.runFor(10 * 60000);
    await expect(squat(page)).toHaveCount(0);
    await expect.poll(() => body(page, '2026-12-09')).toEqual({ su: 500, ag: { Squat: 80 }, rp: { Squat: [6] } });
    expect((await mon(page, '2026-12')).sets).toEqual({ '2026-12-02': J({ Squat: [true, true, true, false] }), '2026-12-09': J({ Squat: [true] }) });
  });

  test('yazıp eski tekrara dönülen kutu, sonradan işareti kaldırılan seti kilitlenince yeniden işaretlemez', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const rp = squat(page).locator('input.rp'), set = squat(page).locator('button[data-ex]');
    await rp.first().fill('8');
    await rp.first().press('Tab');
    await expect(set.first()).toHaveClass(/done/);
    await rp.first().fill('9');
    await rp.first().fill('8');
    await rp.first().press('Tab');
    await page.clock.runFor(1000);
    await set.first().click();
    await expect(set.first()).not.toHaveClass(/done/);
    await gizle(page, true);
    await expect(set.first()).not.toHaveClass(/done/);
    expect(await body(page, '2026-12-09')).toEqual({ su: 500, rp: { Squat: [8] } });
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
    await lp.locator('[data-exk]').click();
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
