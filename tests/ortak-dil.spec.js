// Üç uygulamanın ortak görünümü: form öğeleri uygulamanın yazı tipinde, yazı içindeki bağlantılar uygulamanın renginde,
// Plan'daki iki düğme dar telefonda tek satır.
const { test, expect } = require('./fixtures');

test.use({ viewport: { width: 360, height: 740 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, hedef: true } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('seçim kutusu, yazı alanı ve düğmeler aynı yazı tipinde', async ({ page }) => {
  await page.goto('/#ana');
  const farkli = await page.evaluate(() => {
    const f = getComputedStyle(document.body).fontFamily;
    return [...document.querySelectorAll('select,textarea,input:not([type=checkbox]):not([type=file])')].filter(e => getComputedStyle(e).fontFamily !== f).map(e => e.id || e.outerHTML.slice(0, 60));
  });
  expect(farkli).toEqual([]);
});

test('yazı içindeki bağlantı uygulamanın renginde', async ({ page }) => {
  await page.goto('/#hafta');
  const b = page.locator('#v-hafta a.lk', { hasText: 'Hedefleri değiştir' });
  await expect(b).toBeVisible();
  expect(await b.evaluate(e => getComputedStyle(e).color)).toBe('rgb(109, 40, 217)');
});

test("Plan'daki düğmeler tek satır ve ortalı", async ({ page }) => {
  await page.goto('/#plan');
  for (const ad of ['Yeni program', 'Planımı düzenle']) {
    const d = page.locator('#v-plan').getByRole('link', { name: ad });
    const [boy, sol, sag] = await d.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), k = e.getBoundingClientRect(); return [t.height, t.left - k.left, k.right - t.right]; });
    expect(boy, ad).toBeLessThan(30);
    expect(Math.abs(sol - sag), ad).toBeLessThan(2);
  }
});

test('sayfa başlıkları ve bölüm başlıkları bütün uygulamalarda aynı boyda', async ({ page }) => {
  await page.goto('/#ana');
  // Her görünümün başlığı: sayfa/form 30 px, ay ve gün gezinme 28 px, bölüm ve kart 22 px (css/app.css "Yazı ölçüsü")
  const farkli = await page.evaluate(() => [...document.querySelectorAll('.view h2, .view h3')]
    .filter(e => !e.closest('.hero,.rest,.drdh,.anlt') && !e.matches('.btgh'))
    .map(e => [e, getComputedStyle(e).fontSize, e.matches('h3') ? '22px' : e.matches('.gz') ? '28px' : '30px'])
    .filter(([, var_, olmali]) => var_ !== olmali).map(([e, v]) => (e.id || e.textContent) + ' ' + v));
  expect(farkli).toEqual([]);
});

test('kart dışındaki ikincil düğmeler kartlarla aynı zeminde (soluk, kapalı gibi görünmez)', async ({ page }) => {
  await page.goto('/#plan');
  const renk = s => page.locator(s).first().evaluate(e => getComputedStyle(e).backgroundColor);
  expect(await renk('#planShare')).toBe(await renk('#v-plan .card'));
});

test('yazı alanları ve seçim kutuları bütün uygulamalarda aynı zeminde ve köşede', async ({ page }) => {
  await page.goto('/#ana');
  const farkli = await page.evaluate(() => {
    const o = getComputedStyle(document.querySelector('.view .fld input'));
    return [...document.querySelectorAll('.view input:not([type=checkbox]):not([type=file]), .view select, .view textarea')]
      // Y Notlar'ın yazma ekranı form alanı değil, kartın kendisi kâğıt
      .filter(e => !e.closest('.fpick,.ynf'))
      .filter(e => getComputedStyle(e).backgroundColor !== o.backgroundColor || getComputedStyle(e).borderRadius !== o.borderRadius).map(e => (e.id || e.outerHTML.slice(0, 60)) + ' ' + getComputedStyle(e).borderRadius);
  });
  expect(farkli).toEqual([]);
});

test('"+ … ekle" düğmeleri bütün uygulamalarda aynı biçimde, başlığın sağında', async ({ page }) => {
  await page.goto('/#ana');
  const farkli = await page.evaluate(() => [...document.querySelectorAll('.view button')]
    .filter(e => /^\+ .*ekle$/i.test(e.textContent.trim()) && !e.matches('.lk')).map(e => e.id || e.textContent));
  expect(farkli).toEqual([]);
  for (const [adres, id] of [['animsatici', '#anLAdd'], ['ayarlar', '#cAddWk']]) {
    await page.goto('/#' + adres);
    const d = page.locator(id);
    await expect(d).toBeVisible();
    const [boy, ayni] = await d.evaluate(e => { const r = e.getBoundingClientRect(), h = e.parentElement.querySelector('h3').getBoundingClientRect(); return [r.height, Math.abs((r.top + r.bottom) - (h.top + h.bottom)) / 2 < 6 && r.left >= h.right]; });
    expect(boy, id).toBeGreaterThanOrEqual(40);
    expect(ayni, id + ' başlıkla aynı satırda').toBe(true);
  }
});
