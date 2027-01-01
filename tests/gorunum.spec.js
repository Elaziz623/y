// Görünüm: bütün ekranlar ve dokununca açılan paneller iki aylık örnek veriyle, dört dilde ve üç telefon genişliğinde.
// Kapalı bölümler de açılır. Yazı kutusundan, satır da kendi yerinden taşmaz, uzun yazı yanındaki onay kutusunu ezmez, düğmeler üst üste binmez, bozuk ya da çevrilmemiş yazı kalmaz; açık ve koyu temada yazılar okunur (axe-core).
// Yazı tipi gerçektir (boş yazı tipiyle ölçülünce sığmayan kelime görünmüyor). Ekran ve panel listesi: scripts/ekran-tara.js.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('./fixtures');
const { ornekVeri, EKRANLAR, ACILAN, olc, gercekYazi } = require('../scripts/ekran-tara');
const denetle = require('./kullanici/denetle');
const { sozluk } = require('../scripts/dil-tara');

const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const GUN = new Date('2026-12-22T19:00:00+01:00'), DOCS = ornekVeri(GUN);
test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'ornek@test.com', emailVerified: true, password: 'dogru123' }, docs: DOCS } });

// Yeni ekran scripts/ekran-tara.js EKRANLAR'a eklenmezse taranmaz. "drders" bir ders seçilince dolar: ACILAN 'ders+ders'
test('listede olmayan ekran yok', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  expect([...html.matchAll(/id="v-([a-z]+)"/g)].map(m => m[1]).filter(x => ![...EKRANLAR, 'drders'].includes(x))).toEqual([]);
});

/* Her ekranı ve paneli açar, is(ad) sonucunu toplar */
async function gez(page, dil, is) {
  await page.addInitScript(d => localStorage.setItem('y-dil', d), dil);
  await gercekYazi(page);
  await page.clock.install({ time: GUN });
  await page.goto('/');
  for (const ad of [...EKRANLAR, ...Object.keys(ACILAN)]) {
    const [ekran, dokun, kod] = ACILAN[ad] || [ad];
    await page.goto('/?' + encodeURIComponent(ad) + '#' + ekran); // soru işareti: her ekran baştan yüklenir, önceki panel açık kalmaz
    await expect(page.locator(ekran === 'ana' ? '#home' : ekran === 'hesap' ? '#s-hesap' : '#v-' + ekran), ad).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (dokun) await page.locator(dokun).first().click();
    if (kod) { await page.waitForTimeout(100); await page.evaluate(kod); }
    await page.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true; }); // kapalı bölümlerin içi de ölçülür
    await page.waitForTimeout(150);
    await is(ad);
  }
}
// preload: axe yazı tipi dosyasını ayrıca indirmeye kalkar, gizlilik sayfasının CSP'si engeller
const okunur = async page => {
  await page.evaluate(AXE);
  return page.evaluate(async () => (await Promise.allSettled(document.getAnimations().map(a => a.finished)), await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], preload: false })).violations
    .map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')));
};
/* Üç telefon genişliğinde sığmayan, üst üste binen ya da bozuk ne varsa */
async function sigar(page, ekran = true) {
  const l = [];
  for (const g of [360, 320, 400]) {
    await page.setViewportSize({ width: g, height: 700 });
    const s = await page.evaluate(olc);
    for (const [n, x] of [['taşan', s.tasan], ['üst üste', s.binen], ['kutusuna sığmayan', s.sigmayan], ['ezik onay kutusu', s.ezik], ['bozuk', ekran ? await page.evaluate(denetle) : []]]) if (x.length) l.push(`${g} px ${n}: ${x.join(', ')}`);
  }
  await page.setViewportSize({ width: 360, height: 700 });
  return l;
}
/* Ekranda görünen yazılar ve etiketler */
const yazilar = page => page.evaluate(() => {
  const l = new Set(), harf = /[A-Za-zÇĞİÖŞÜçğıöşü]{2}/, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const p = w.currentNode.parentElement, m = w.currentNode.data.trim(); if (harf.test(m) && !p.closest('script,style') && p.checkVisibility()) l.add(m); }
  for (const e of document.querySelectorAll('body *')) for (const o of ['placeholder', 'aria-label', 'title', 'alt']) { const v = e.getAttribute(o); if (v && harf.test(v) && e.checkVisibility()) l.add(v.trim()); }
  return [...l];
});
const metin = x => typeof x === 'string' ? (/^[[{]/.test(x) ? metin(JSON.parse(x)) : [x]) : x && typeof x === 'object' ? Object.values(x).flatMap(metin) : [];

for (const [dil, tema] of [['tr', 'light'], ['en', 'dark'], ['de', ''], ['bs', '']]) {
  test(`${dil}: bütün ekranlar küçük telefona sığar${tema ? `, ${tema === 'dark' ? 'koyu' : 'açık'} temada okunur` : ''}`, async ({ page }) => {
    test.setTimeout(300000);
    if (tema) await page.emulateMedia({ colorScheme: tema });
    const bulgu = {};
    await gez(page, dil, async ad => {
      const l = [...tema ? await okunur(page) : [], ...await sigar(page)];
      if (l.length) bulgu[ad] = l;
    });
    expect(bulgu).toEqual({});
  });
}

// Almanca ekranda Türkçesiyle aynı kalan yazı T'den geçmemiştir (sözlükte eksik olanı dil.spec.js bulur).
// Sayılmayanlar: kullanıcının yazdığı (örnek veri), sayı + birim, iki dilde aynı olan sözlük metni ("Plan"), Y Kelime'nin öğrettikleri, hareket adları.
test('de: çevrilmemiş yazı kalmaz', async ({ page }) => {
  test.setTimeout(300000);
  const tr = {}, bulgu = {}, soz = sozluk('de'), veri = metin(DOCS).join('\n') + ' ornek@test.com';
  await gez(page, 'tr', async ad => { tr[ad] = new Set(await yazilar(page)); });
  await gez(page, 'de', async ad => {
    const ozel = await page.evaluate(() => { adKur(); return JSON.stringify([kwHaz('de'), [...adTr.keys()]]); });
    // "Statik: Vize" gibi birleşik yazıda her parçaya ayrı bakılır; sayı, birim ve "(+2)" atılır
    const bilinen = p => !/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(p) || (veri + ozel).includes(p) || /^(Upper|Lower)[AB]$/.test(p);
    const parca = x => x.replace(/^· /, '').split(/: | - |\n/).map(p => p.replace(/^[−±\d.,/×–\s]*(kg|kcal|cm|KM)\b[\d,×\s]*$| kg$| \(\+\d+\)$/, ''));
    const l = (await yazilar(page)).filter(x => tr[ad].has(x) && soz[x] !== x && !parca(x).every(bilinen));
    if (l.length) bulgu[ad] = l;
  });
  expect(bulgu).toEqual({});
});

test.describe('girişten önce', () => {
  test.use({ state: {} });
  test('giriş, kayıt ve gizlilik sayfası dört dilde sığar, iki temada okunur', async ({ page }) => {
    test.setTimeout(120000);
    const bulgu = {};
    await gercekYazi(page);
    await page.goto('/');
    for (const dil of ['tr', 'en', 'de', 'bs']) {
      await page.evaluate(d => localStorage.setItem('y-dil', d), dil);
      for (const ad of ['giriş', 'kayıt', 'gizlilik']) for (const tema of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: tema });
        await page.goto(ad === 'gizlilik' ? '/gizlilik.html' : '/');
        await expect(page.locator('html')).toHaveAttribute('lang', dil);
        if (ad !== 'gizlilik') await expect(page.locator('#auth')).toBeVisible();
        if (ad === 'kayıt') { await page.click('#tUp'); await expect(page.locator('#aPass2')).toBeVisible(); }
        await page.evaluate(() => document.fonts.ready);
        const l = [...await okunur(page), ...await sigar(page, ad !== 'gizlilik')];
        if (l.length) bulgu[`${dil} ${ad} ${tema}`] = l;
      }
    }
    expect(bulgu).toEqual({});
  });
});
