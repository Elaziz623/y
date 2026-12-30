// Y Fit › Antrenman kısa kalır: sıradaki hareketin (ilk bitmeyen) ve başlanmış olanların setleri açık, gerisi tek satır; dokununca açılır.
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara.js');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: örnek planda Lower A (Squat 4 set, 6 hareket)
const kart = (page, i) => page.locator('#exList .card.ex').nth(i);
const kapali = page => page.locator('#exList .card.ex').evaluateAll(l => l.map(c => c.classList.contains('exkis')));
const setler = (page, i) => kart(page, i).locator('button[data-ex]');

test.use({ viewport: { width: 360, height: 760 }, state: { user: RECEP } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: WED }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('açılışta sadece ilk hareket açık; hedefi kapalı satırda da okunur; dokununca açılır, okla kapanır', async ({ page }) => {
  await page.goto('/#bugun');
  await expect(kart(page, 0).locator('.sets')).toBeVisible();
  expect(await kapali(page)).toEqual([false, true, true, true, true, true]);
  await expect(kart(page, 3).locator('.exm')).toBeVisible();
  await expect(kart(page, 3).locator('.sets')).toBeHidden();
  const ok = kart(page, 3).locator('[data-exk]');
  await expect(ok).toHaveAttribute('aria-expanded', 'false');
  await kart(page, 3).locator('h3').click();
  await expect(kart(page, 3).locator('.sets')).toBeVisible();
  await expect(ok).toHaveAttribute('aria-expanded', 'true');
  // Açık ve bitmemiş kartta başlığa dokunmak kapatmaz, ok kapatır
  await kart(page, 3).locator('h3').click();
  await expect(kart(page, 3).locator('.sets')).toBeVisible();
  await ok.click();
  await expect(kart(page, 3).locator('.sets')).toBeHidden();
  expect(await kapali(page)).toEqual([false, true, true, true, true, true]);
});

test('hareket bitince sıradaki kendiliğinden açılır; atlanan harekete sıra yine gelir', async ({ page }) => {
  await page.goto('/#bugun');
  for (let j = 0; j < 4; j++) await setler(page, 0).nth(j).click();
  expect(await kapali(page), 'yeni biten açık kalır, sıradaki açılır').toEqual([false, false, true, true, true, true]);
  // Üçüncü hareketi öne al: ikinci sırada bekler, açık kalır
  await kart(page, 2).locator('[data-exk]').click();
  await setler(page, 2).first().click();
  expect(await kapali(page)).toEqual([true, false, false, true, true, true]);
  for (let j = 1; j < await setler(page, 2).count(); j++) await setler(page, 2).nth(j).click();
  expect(await kapali(page)).toEqual([true, false, false, true, true, true]);
  for (let j = 0; j < await setler(page, 1).count(); j++) await setler(page, 1).nth(j).click();
  expect(await kapali(page), 'ikinci bitince dördüncüye geçilir').toEqual([true, false, true, false, true, true]);
  // Set geri alınınca kart açık kalır, sıra ona döner
  await setler(page, 1).first().click();
  expect((await kapali(page))[1]).toBe(false);
});

test('birlikte yapılan iki hareket açık kalır; ekrana dönünce başlanmış olan açık, dokunulmamış olan kapalı', async ({ page }) => {
  await page.goto('/#bugun');
  await kart(page, 1).locator('h3').click();
  await kart(page, 4).locator('h3').click();
  await setler(page, 0).first().click();
  await setler(page, 1).first().click();
  await setler(page, 0).nth(1).click();
  expect(await kapali(page)).toEqual([false, false, true, true, false, true]);
  await page.click('#cut nav a[data-v="menu"]');
  await page.click('#cut nav a[data-v="bugun"]');
  await expect(page.locator('#v-bugun')).toBeVisible();
  expect(await kapali(page)).toEqual([false, false, true, true, true, true]);
  // Kapalı kartta yazılı kg kaybolmaz
  await kart(page, 5).locator('h3').click();
  await kart(page, 5).locator('input[data-kg]').fill('12,5');
  await kart(page, 5).locator('input[data-kg]').blur();
  await kart(page, 5).locator('[data-exk]').click();
  await kart(page, 5).locator('[data-exk]').click();
  await expect(kart(page, 5).locator('input[data-kg]')).toHaveValue('12.5');
});

test('son tekrar yazılıp kutudan çıkmadan sıradakinin okuna basınca kart açılır, kapanmaz', async ({ page }) => {
  await page.goto('/#bugun');
  for (let j = 0; j < 3; j++) await setler(page, 0).nth(j).click();
  await kart(page, 0).locator('input.rp').nth(3).fill('5');
  await kart(page, 1).locator('[data-exk]').click();
  await expect(kart(page, 0)).toHaveClass(/exok/);
  await page.clock.runFor(1000);
  await expect(kart(page, 1).locator('.sets')).toBeVisible();
});

test('son tekrar yazılıp doğrudan aşağıdaki karta basınca kart parmağın altından kaymaz, dokunuş kaybolmaz', async ({ page }) => {
  await page.goto('/#bugun');
  await kart(page, 3).locator('[data-exk]').click();
  for (let j = 0; j < 3; j++) await setler(page, 0).nth(j).click();
  await kart(page, 0).locator('input.rp').nth(3).fill('5');
  await setler(page, 3).first().evaluate(e => e.scrollIntoView({ block: 'center' }));
  const b = await setler(page, 3).first().boundingBox(), y = b.y;
  await page.mouse.move(b.x + 20, b.y + 20);
  await page.mouse.down();
  expect((await setler(page, 3).first().boundingBox()).y).toBeCloseTo(y, 0);
  await page.mouse.up();
  await expect(setler(page, 3).first()).toHaveClass(/done/);
  expect(await kapali(page), 'sıradaki de açılır').toEqual([true, false, true, false, true, true]);
  expect(Math.abs((await setler(page, 3).first().boundingBox()).y - y)).toBeLessThan(2);
});

test('son tekrar yazılıp boş yere dokununca sıradaki az sonra kendiliğinden açılır', async ({ page }) => {
  await page.goto('/#bugun');
  for (let j = 0; j < 3; j++) await setler(page, 0).nth(j).click();
  await kart(page, 0).locator('input.rp').nth(3).fill('5');
  await kart(page, 0).locator('input.rp').nth(3).blur();
  expect((await kapali(page))[1], 'dokunuş bitmeden açılmaz').toBe(true);
  await page.clock.runFor(500);
  expect(await kapali(page)).toEqual([false, false, true, true, true, true]);
});

test('plan antrenman sırasında değişince yapılmakta olan açık kalır; değiştirilen hareketin kartı kapanmaz; program değişince baştan', async ({ page }) => {
  const plan = (page, f) => page.evaluate(f => { const c = JSON.parse(JSON.stringify(C())), w = JSON.parse(JSON.stringify(WK())), id = PLAN_OF(3); w[id].x = eval(f)(w[id].x); S.cfg = Object.assign({}, S.cfg, { workouts: w, days: c.days, times: c.times, saved: 1 }); renderWorkout(); return w[id].x.length; }, String(f));
  await page.goto('/#bugun');
  for (let j = 0; j < 4; j++) await setler(page, 0).nth(j).click();
  await setler(page, 1).first().click();
  expect(await kapali(page)).toEqual([true, false, true, true, true, true]);
  await plan(page, x => x.slice(1)); // Squat plandan çıktı: sıra numaraları kaydı
  expect(await kapali(page)).toEqual([false, true, true, true, true]);
  await kart(page, 3).locator('h3').click();
  await plan(page, x => x.map((h, i) => (i === 3 ? ['Dead bug', 3, '10'] : h)));
  await expect(kart(page, 3).locator('h3')).toHaveText('Dead bug');
  expect(await kapali(page)).toEqual([false, true, true, false, true]);
  await plan(page, () => [['A hareketi', 3, '10'], ['B hareketi', 3, '10'], ['C hareketi', 3, '10']]);
  expect(await kapali(page)).toEqual([false, true, true]);
});

test('ekrana dönünce açık gelen, başlanmış harekette Değiştir seçilince kart kapanmaz', async ({ page }) => {
  await page.goto('/#bugun');
  await kart(page, 2).locator('h3').click();
  await setler(page, 2).first().click();
  await page.click('#cut nav a[data-v="menu"]');
  await page.click('#cut nav a[data-v="bugun"]');
  expect(await kapali(page)).toEqual([false, true, false, true, true, true]);
  await kart(page, 2).locator('button[data-op]').click();
  await page.evaluate(() => { const w = JSON.parse(JSON.stringify(WK())), id = PLAN_OF(3); w[id].x[2] = ['Hack squat', 3, '8']; S.cfg = Object.assign({}, S.cfg, { workouts: w, days: C().days, times: C().times, saved: 1 }); renderWorkout(); });
  expect(await kapali(page)).toEqual([false, true, false, true, true, true]);
});

test('başka günün antrenmanında da ilk hareket açık gelir; hepsi bitince hepsi kapalı', async ({ page }) => {
  await page.goto('/#bugun');
  await kart(page, 2).locator('h3').click();
  await page.click('#days button[data-d="5"]');
  expect((await kapali(page)).filter(x => !x).length).toBe(1);
  expect((await kapali(page))[0]).toBe(false);
  await page.click('#days button[data-d="3"]');
  await page.evaluate(() => { const w = WK()[PLAN_OF(3)]; S.sets['2026-12-09'] = Object.fromEntries(w.x.map(x => [x[0], Array(x[1]).fill(true)])); renderWorkout(); });
  expect((await kapali(page)).every(Boolean)).toBe(true);
});

test.describe('dolu veri', () => {
  test.use({ state: { user: RECEP, docs: ornekVeri(new Date('2026-12-22T12:00:00+01:00')) } });
  test('360 px: başlanmamış antrenman iki ekranı geçmez, başlıktan taşan yok', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-23T12:00:00+01:00')); // Çarşamba, set yok
    await page.goto('/#bugun');
    await expect(kart(page, 0).locator('.sets')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(2.1 * 760);
    expect(await page.locator('#exList .exh').evaluateAll(l => l.filter(e => e.scrollWidth > e.clientWidth + 1).length)).toBe(0);
  });
});
