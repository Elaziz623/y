// Açılır bölümler (details) dokununca yüksekliği değişerek açılır ve kapanır (js/hareket.js hrBolum).
// iPhone'un motorunda da çalışır (playwright.config.js). page.clock orada animasyonları durduruyor: sadece Date kaydırılır, animasyon saati gerçek.
const { test, expect } = require('./fixtures');
const { ornekVeri, EKRANLAR } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0);
// Ekran yoğunluğu 1: ekran kartı olmayan makinede iPhone motoru 3 katında tek kareyi 150 ms'de çiziyor
test.use({ deviceScaleFactor: 1, contextOptions: { reducedMotion: 'no-preference' }, viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, hedef: true, docs: ornekVeri(SALI) } });
test.describe.configure({ mode: 'parallel' });

// İkincisi: ::details-content bilmeyen eski tarayıcı gibi (iOS 18.4'ten, Chrome 131'den önce)
const TARAYICI = { 'kendi motoru': null, 'eski tarayıcı': 'details-content' };
async function kur(page, yok) {
  await page.addInitScript(simdi => {
    const D = Date, fark = simdi - D.now();
    window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + fark); } static now() { return D.now() + fark; } };
  }, SALI.getTime());
  if (yok) await page.addInitScript(yok => { const s = CSS.supports; CSS.supports = (...a) => !new RegExp(yok).test(a.join()) && s.apply(CSS, a); }, yok);
}

// Bölüme dokunur, hareketi durdurup boyunu seçilen anlarda ölçer (yavaş makinede kareler atlansa da sonuç aynı), sonra bitirir
const dokun = (page, i) => page.evaluate(async i => {
  const d = [...document.querySelectorAll('.screen.on .view.on details,#s-hesap.on details')].filter(e => e.parentElement.closest('details:not([open])') === null && e.checkVisibility())[i];
  if (!d) return null;
  const kare = () => new Promise(r => requestAnimationFrame(r)), boy = () => d.getBoundingClientRect().height, ic = [...d.children].find(x => x.tagName !== 'SUMMARY');
  // Altındaki parçanın yeri: bölümün boyu doğru olsa da içindekinin dış boşluğu sonradan eklenirse alttakiler sıçrar
  const alt = () => { let s = d.nextElementSibling; while (s && !s.checkVisibility()) s = s.nextElementSibling; const p = d.parentElement.getBoundingClientRect(); return (s ? s.getBoundingClientRect().top : p.bottom) - d.getBoundingClientRect().top; };
  const once = d.open, k = [boy()], m = [alt()];
  d.querySelector('summary').click();
  await kare();
  const a = d.getAnimations({ subtree: true }).filter(a => a.effect.target === d), n = a.length;
  let icerik = true;
  for (const x of a) x.pause();
  for (const t of [0, 40, 80, 130, 180, 219]) { for (const x of a) x.currentTime = t; k.push(boy()); m.push(alt()); icerik = icerik && ic.checkVisibility({ contentVisibilityAuto: true }); }
  if (d.hrBit) d.hrBit();
  await kare();
  return { ad: (d.id || d.className) + ' ' + d.querySelector('summary').textContent.trim().slice(0, 30), n, once, sonra: d.open, k, m, icerik, son: boy(), altSon: alt(), iz: d.classList.contains('hrk') || !!d.getAttribute('style') };
}, i);
// Boy eski boydan başlar, geri gitmeden, ara boylardan geçerek yenisine varır; içi hareket boyunca görünür
function yumusak(x, ad) {
  const [a, b] = [x.k[0], x.son], y = b > a ? 1 : -1, l = `${ad}: ${x.k.map(Math.round)} → ${Math.round(b)}`;
  expect(x.n, ad + ': hareket var').toBeGreaterThan(0);
  expect(Math.abs(b - a), l).toBeGreaterThan(8);
  expect(Math.abs(x.k[1] - a), l + ', eski boydan başlar').toBeLessThan(1);
  expect(x.k.slice(2, 5).every(h => (h - a) * y > 1 && (b - h) * y > 0), l + ', ara boylar').toBe(true);
  for (let j = 1; j < x.k.length; j++) expect((x.k[j] - x.k[j - 1]) * y, l + ', geri gitmez').toBeGreaterThan(-0.1);
  expect(Math.abs(x.k[x.k.length - 1] - b), l + ', sonda sıçramaz').toBeLessThan(1);
  expect([Math.abs(x.m[1] - x.m[0]), Math.abs(x.m[x.m.length - 1] - x.altSon)].every(f => f < 1.5), `${ad}: alttaki sıçramaz ${x.m.map(Math.round)} → ${Math.round(x.altSon)}`).toBe(true);
  expect([x.icerik, x.iz], ad + ': içi görünür, iz kalmaz').toEqual([true, false]);
}

for (const [ad, yok] of Object.entries(TARAYICI)) test(`her ekranda her bölüm yumuşak açılır ve kapanır (${ad})`, async ({ page }) => {
  test.setTimeout(120000);
  await kur(page, yok);
  await page.goto('/#ana');
  await expect(page.locator('#hToday')).toBeVisible();
  let n = 0;
  for (const h of EKRANLAR) {
    await page.evaluate(h => { location.hash = '#' + h; }, h);
    await expect(page.locator(h === 'ana' ? '#home' : h === 'hesap' ? '#s-hesap' : '#v-' + h), h).toBeVisible();
    for (let i = 0; i < 40; i++) {
      const x = await dokun(page, i);
      if (!x) break;
      const y = await dokun(page, i), t = `${h} › ${x.ad}`;
      expect([x.sonra, y.once, y.sonra], t).toEqual([!x.once, !x.once, x.once]);
      // Eski tarayıcıda kapanış bir anda (içi kapalıyken gösterilemiyor)
      for (const [z, e] of [[x, ''], [y, ' (ikinci)']]) if (yok && z.once) expect(z.n, t + e).toBe(0); else yumusak(z, t + e);
      expect(y.son, t + ': eski boyuna döner').toBeCloseTo(x.k[0], 0);
      n++;
      if (x.once) continue;
      if (h === 'ayarlar') await dokun(page, i); // açık kalsın, içindeki bölümler de denensin
    }
  }
  expect(n).toBeGreaterThan(20);
});

for (const [ad, yok] of Object.entries(TARAYICI)) test(`hızlı çift dokunuş, kodun açması, azaltılmış hareket (${ad})`, async ({ page }) => {
  await kur(page, yok);
  await page.goto('/#gecmis');
  await expect(page.locator('#ghList .gh').first()).toBeVisible();
  await page.waitForTimeout(400);
  // Kapanırken yeniden dokununca bulunduğu boydan geri açılır; uygulamanın hatırladığı durum da açık kalır
  const r = await page.evaluate(async () => {
    const kare = () => new Promise(r => requestAnimationFrame(r)), d = () => document.querySelector('#ghList .gh'), boy = () => d().getBoundingClientRect().height, bekle = () => new Promise(r => setTimeout(r, 400));
    if (!d().open) { d().querySelector('summary').click(); await bekle(); }
    const tam = boy(), sum = d().querySelector('summary');
    sum.click(); for (let i = 0; i < 4; i++) await kare();
    const yari = boy();
    sum.click(); await kare();
    const geri = boy(); await bekle();
    const son = [d().open, boy()];
    renderGecmis();
    return { tam, yari, geri, son, cizim: d().open };
  });
  expect(r.yari).toBeLessThan(r.tam - 5);
  expect(Math.abs(r.geri - r.yari)).toBeLessThan(r.tam * 0.45);
  expect(r.son[0]).toBe(true);
  expect(r.son[1]).toBeCloseTo(r.tam, 0);
  expect(r.cizim).toBe(true);
  // Kapanırken başka bir düğme aynı bölümü açarsa bölüm hemen tam boyuyla açılır (o an oraya kaydırılır)
  await page.goto('/#kilo');
  await expect(page.locator('#uyCard')).toBeVisible();
  await page.waitForTimeout(400);
  const u = await page.evaluate(async () => {
    const kare = () => new Promise(r => requestAnimationFrame(r)), d = $('uyCard'), boy = () => d.getBoundingClientRect().height;
    d.open = true; const tam = boy();
    d.querySelector('summary').click(); for (let i = 0; i < 4; i++) await kare();
    const yari = boy(); $('vgUyku').click();
    const hemen = boy(); await new Promise(r => setTimeout(r, 400));
    return { tam, yari, hemen, son: boy(), open: d.open };
  });
  expect(u.yari).toBeLessThan(u.tam - 5);
  expect([u.hemen, u.son, u.open]).toEqual([u.tam, u.tam, true]);
  await page.goto('/#hesap');
  await expect(page.locator('#shareCard')).toBeVisible();
  const boy = () => page.evaluate(() => document.querySelector('#shareCard').getBoundingClientRect().height);
  const kapali = await boy(), kod = await page.evaluate(() => { const d = document.querySelector('#shareCard'); d.open = true; return [d.getBoundingClientRect().height, d.getAnimations({ subtree: true }).length]; });
  expect(kod[0]).toBeGreaterThan(kapali + 100);
  expect(kod[1]).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const az = await page.evaluate(async () => { const d = document.querySelector('#shareCard'); d.querySelector('summary').click(); await new Promise(r => setTimeout(r)); return [d.open, d.getBoundingClientRect().height, d.getAnimations({ subtree: true }).length]; });
  expect([az[0], az[2]]).toEqual([false, 0]);
  expect(az[1]).toBeCloseTo(kapali, 0);
});
