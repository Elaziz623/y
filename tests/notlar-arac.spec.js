// Y Notlar, not yazma ekranı: araç satırı uzun notta da ekranda kalır; renkler oradan seçilir, dokunması kolaydır, uyarı orada görünür.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/notlar', BOL = DOC + '/bolum/1';
const SIMDI = new Date('2026-12-23T10:00:00+01:00'), MS = +SIMDI, GUN = 86400000;
const UZUN = Array.from({ length: 80 }, (_, i) => `${i + 1}. satır: tezin giriş bölümü`).join('\n');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const N = { uzun: { b: 'Uzun', m: UZUN, t: MS - GUN }, renkli: { b: 'Renkli', m: 'Kısa', t: MS - 2 * GUN, c: 2, p: 1 } };
const not = (page, id) => page.evaluate(([d, i]) => JSON.parse(window.__fb.docs[d].n[i]), [BOL, id]);
/* Ekran açılınca core.js bir sonraki karede bir kez daha başa kaydırır: kaydırmadan ve odaklamadan önce ekran yerleşsin */
const yerles = async (page, ad) => {
  await expect(page.locator('#ynB')).toHaveValue(ad);
  await expect(page.locator('#ynRe')).toBeVisible();
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
};
const ac = async (page, ad) => { await page.goto('/#notlar'); await page.locator('.ynk', { hasText: ad }).click(); await yerles(page, ad); };

test.use({ viewport: { width: 360, height: 700 }, state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1 }, [BOL]: { t: 1, n: J(N) } } } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

for (const g of [320, 360, 412]) {
  test(`${g} px: renk düğmeleri ve araç satırı parmakla rahat basılır, yan yana durur`, async ({ page }) => {
    await page.setViewportSize({ width: g, height: 700 });
    await ac(page, 'Renkli');
    await page.click('#ynRe');
    const k = await page.locator('#ynC button').evaluateAll(l => l.map(b => { const r = b.getBoundingClientRect(); return { x: r.left, s: r.right, y: r.top, w: r.width, h: r.height }; }));
    expect(k.length).toBe(7);
    for (const [i, r] of k.entries()) {
      expect(r.w, 'renk ' + i).toBeGreaterThanOrEqual(36);
      expect(r.h, 'renk ' + i).toBeGreaterThanOrEqual(44);
      expect(r.y).toBe(k[0].y); // tek satır
      if (i) expect(r.x, 'renk ' + i).toBeGreaterThanOrEqual(k[i - 1].s - 0.5);
    }
    expect(k[6].s).toBeLessThanOrEqual(g);
    const a = await page.locator('.ynar .lk:visible').evaluateAll(l => l.map(b => b.getBoundingClientRect()).map(r => [r.top, Math.min(r.width, r.height)]));
    expect(new Set(a.map(r => r[0])).size, 'araç düğmeleri tek satırda').toBe(1);
    for (const r of a) expect(r[1]).toBeGreaterThanOrEqual(40);
  });
}

test('uzun notun ortasında renk seçilir: satır ekranda kalır, renk kaydedilir, yazı ve yer değişmez, öbür not aynı kalır', async ({ page }) => {
  await ac(page, 'Uzun');
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect(page.locator('#ynC')).toBeHidden();
  await expect(page.locator('#ynRe')).toBeInViewport();
  await expect(page.locator('#ynRe')).toHaveAttribute('aria-label', 'Renk: Renksiz');
  await page.click('#ynRe');
  await expect(page.locator('#ynRe')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[data-ync="4"]')).toBeInViewport();
  await page.click('[data-ync="4"]');
  await expect(page.locator('#ynC')).toBeHidden();
  await expect(page.locator('#ynRe')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#ynRe')).toHaveAttribute('aria-label', 'Renk: Turuncu');
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(800);
  expect(await not(page, 'uzun')).toMatchObject({ b: 'Uzun', m: UZUN, c: 4, t: MS - GUN });
  expect(await not(page, 'renkli')).toEqual(N.renkli);
  // Renksiz seçilince renk alanı kalkar, sabitleme durur; başka not açılınca satır kapalı gelir
  await page.click('#ynBack');
  await page.locator('.ynk', { hasText: 'Renkli' }).click();
  await expect(page.locator('#ynRe')).toHaveAttribute('aria-label', 'Renk: Mavi');
  await page.click('#ynRe');
  await page.click('[data-ync="0"]');
  const r = await not(page, 'renkli');
  expect(r).toMatchObject({ m: 'Kısa', p: 1 });
  expect(r.c).toBeUndefined();
  await page.click('#ynRe');
  await page.click('#ynBack');
  await page.locator('.ynk', { hasText: 'Uzun' }).click();
  await expect(page.locator('#ynC')).toBeHidden();
});

test('yazarken renk seçmek klavyeyi kapatmaz; klavyeyle seçince odak Renk düğmesinde kalır', async ({ page }) => {
  await ac(page, 'Renkli');
  await page.locator('#ynM').fill('Yazıyorum');
  await page.click('#ynRe');
  await page.click('[data-ync="1"]');
  await expect(page.locator('#ynM')).toBeFocused();
  await page.keyboard.type(' hâlâ');
  await page.click('#ynBack');
  await expect(page.locator('.ynk', { hasText: 'Yazıyorum hâlâ' })).toBeVisible();
  expect(await not(page, 'renkli')).toMatchObject({ m: 'Yazıyorum hâlâ', c: 1, p: 1 });
  await page.locator('.ynk', { hasText: 'Renkli' }).click();
  await yerles(page, 'Renkli');
  await page.locator('#ynRe').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const c = Number(await page.evaluate(() => document.activeElement.dataset.ync));
  expect(c).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('#ynRe')).toBeFocused();
  expect(await not(page, 'renkli')).toMatchObject({ m: 'Yazıyorum hâlâ', c });
});

test('yazı seçilince araç satırı telefonun Kes/Kopyala çubuğunun altında kalmaz: klavyenin üstüne iner, yazı yerinden oynamaz, seçim bitince döner', async ({ page }) => {
  await ac(page, 'Uzun');
  // Klavye: görünen kısım kısalır, sayfanın boyu aynı kalır
  await page.evaluate(() => { for (const [k, v] of [['height', 400], ['offsetTop', 30]]) Object.defineProperty(visualViewport, k, { value: v, configurable: true }); });
  await page.locator('#ynM').focus();
  await page.evaluate(() => window.scrollTo(0, 120));
  const yazi = () => page.locator('#ynM').boundingBox(), satir = () => page.locator('.ynar').boundingBox();
  const y = await yazi(), s = await satir();
  expect(s.y + s.height).toBeLessThanOrEqual(y.y + 20);
  await page.locator('#ynM').evaluate(t => t.setSelectionRange(0, 60));
  await expect(page.locator('#ynF')).toHaveClass(/ynsec/);
  const a = await satir();
  expect(a.y + a.height, 'klavyenin hemen üstünde').toBeCloseTo(430, 0);
  expect(await yazi(), 'yazı yerinde').toEqual(y);
  expect(a.height, 'satır uzamaz').toBeLessThan(62);
  await page.click('#ynLi');
  await expect(page.locator('#ynM')).toHaveValue(/^☐ 1\. satır: tezin giriş bölümü\n☐ 2\. satır.*\n☐ 3\. satır/);
  await expect(page.locator('#ynF')).not.toHaveClass(/ynsec/);
  await expect(page.locator('#ynM')).toBeFocused();
  expect((await satir()).y).toBeLessThan(200);
  // Seçim satırdan uzaktaysa Kes/Kopyala çubuğu satıra değmez: satır yerinde kalır, seçilen yazıyı örtmez
  await page.locator('#ynM').evaluate(t => { const i = t.value.indexOf('9. satır'); t.setSelectionRange(i, i + 8); });
  await page.waitForTimeout(100);
  await expect(page.locator('#ynF')).not.toHaveClass(/ynsec/);
  // Seçiliyken renk: satır yine aşağıda açılır, seçim durur; kutudan çıkınca satır yerine döner
  await page.locator('#ynM').evaluate(t => t.setSelectionRange(0, 10));
  await page.click('#ynRe');
  await page.click('[data-ync="5"]');
  expect(await page.locator('#ynM').evaluate(t => t.selectionEnd - t.selectionStart)).toBe(10);
  expect(await not(page, 'uzun')).toMatchObject({ c: 5 });
  await page.locator('#ynB').focus();
  await expect(page.locator('#ynF')).not.toHaveClass(/ynsec/);
});

test('seçimin yeri doğru ölçülür: alta taşan satırlarla birlikte', async ({ page }) => {
  await ac(page, 'Uzun');
  // Okuma görünümü aynı yazıyı aynı genişlikte satır satır çizer: ölçü onunla karşılaştırılır
  const fark = await page.evaluate(() => {
    const t = $('ynM');
    t.value = Array.from({ length: 30 }, (_, i) => (i + 1) + '. satır ' + 'uzunca bir cümle '.repeat(i % 5)).join('\n');
    const olcu = [...Array(30)].map((_, i) => { const p = t.value.indexOf((i + 1) + '. satır'); t.setSelectionRange(p, p + 3); return ynSecY(t); });
    ynGoster(true);
    const y0 = $('ynO').getBoundingClientRect().top, l = [...$('ynO').children].map(e => e.getBoundingClientRect().top - y0);
    ynGoster(false);
    return olcu.map((y, i) => Math.abs(y - l[i]));
  });
  expect(fark.length).toBe(30);
  for (const f of fark) expect(f).toBeLessThan(8);
});

test('seçim varken "Bitti" ilk dokunuşta okuma görünümüne geçer: satır parmağın altından kaçmaz', async ({ page }) => {
  await ac(page, 'Renkli');
  await page.fill('#ynM', '☐ Süt\n☐ Ekmek');
  await page.locator('#ynM').evaluate(t => t.setSelectionRange(2, 5));
  await expect(page.locator('#ynF')).toHaveClass(/ynsec/);
  const b = await page.locator('#ynMod').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  expect(await page.locator('#ynMod').boundingBox()).toEqual(b);
  await page.mouse.up();
  await expect(page.locator('#ynO')).toBeVisible();
  await expect(page.locator('#ynF')).not.toHaveClass(/ynsec/);
  expect(await not(page, 'renkli')).toMatchObject({ m: '☐ Süt\n☐ Ekmek', c: 2, p: 1 });
});

test('uzun notun ortasında kaydedilemezse uyarı ekranda görünür', async ({ page }) => {
  await ac(page, 'Uzun');
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.evaluate(() => ynE(T('Kaydedilemedi. Yazdığın burada duruyor; biraz sonra yeniden dene.')));
  await expect(page.locator('#ynE')).toBeInViewport({ ratio: 1 });
});
