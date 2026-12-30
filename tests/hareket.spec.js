// Geçişler ve küçük hareketler (js/core.js gecis, js/hareket.js): ekran kararmaz, liste yumuşakça değişir, hiçbir iz kalmaz.
const { test, expect } = require('./fixtures');
const { ornekVeri, EKRANLAR } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0);
test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, hedef: true, docs: ornekVeri(SALI) } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(SALI); });

const hareketli = page => page.evaluate(() => document.getAnimations().filter(a => a.id === 'gecis' && a.playState !== 'finished').length);
const dursun = page => expect.poll(() => hareketli(page)).toBe(0);
const git = async (page, h) => { await page.goto('/#' + h); await expect(page.locator('#v-' + h)).toBeVisible(); await dursun(page); };
// Ekranın ortalama parlaklığı (0-255)
async function parlaklik(page) {
  const g = (await page.screenshot({ scale: 'css' })).toString('base64');
  return page.evaluate(async g => {
    const i = new Image(); i.src = 'data:image/png;base64,' + g; await i.decode();
    const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    const p = x.getImageData(0, 0, c.width, c.height).data;
    let t = 0; for (let n = 0; n < p.length; n += 4) t += p[n] * 0.3 + p[n + 1] * 0.59 + p[n + 2] * 0.11;
    return t / (p.length / 4);
  }, g);
}
// Ekranı değiştirir, geçişi ilk karesinde durdurur; dönen işlev geçişi bitirir
async function ilkKare(page, is, arg) {
  await page.evaluate(([is, arg]) => new Promise(ok => {
    window.addEventListener('hashchange', () => requestAnimationFrame(() => {
      window.__g = document.getAnimations().filter(a => a.id === 'gecis');
      for (const a of window.__g) { a.pause(); a.currentTime = 0; }
      ok();
    }), { once: true });
    if (is === 'geri') history.back(); else document.querySelector(arg).click();
  }), [is, arg]);
  return () => page.evaluate(() => { for (const a of window.__g) a.finish(); });
}

for (const tema of ['dark', 'light']) test(`ekran değişirken kararmaz ya da parlamaz: uygulama açma, ana ekrana dönme, sekme (${tema})`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: tema });
  await page.goto('/#ana');
  await expect(page.locator('#hToday')).toBeVisible();
  const bak = async (ad, is, sel) => {
    const bitir = await ilkKare(page, is, sel);
    expect(await hareketli(page), ad + ': geçiş var').toBeGreaterThan(0);
    const bas = await parlaklik(page);
    await bitir();
    const son = await parlaklik(page);
    // Eskiden içerik saydam başlıyordu: koyu temada ilk kare yerleşmiş ekrandan %15-25 karanlıktı
    expect(Math.abs(bas - son) / son, `${ad}: ilk kare ${bas.toFixed(1)}, son ${son.toFixed(1)}`).toBeLessThan(0.06);
  };
  for (const uyg of await page.evaluate(() => APPS.map(a => a.open))) {
    await bak(uyg + ' açılırken', 'tikla', `#apps a[href="${uyg}"]`);
    if (uyg === '#bugun') for (const v of ['kilo', 'menu', 'plan', 'bugun']) await bak('sekme ' + v, 'tikla', `#cut nav a[data-v="${v}"]`);
    if (uyg === '#takvim') for (const v of ['tkhafta', 'tkliste', 'takvim']) await bak('sekme ' + v, 'tikla', `#tkTabs a[data-v="${v}"]`);
    await bak(uyg + ' kapanırken', 'geri');
  }
});

test('dinlenme sayacı görünürken sekme geçişinde sayaç yerinden oynamaz', async ({ page }) => {
  await git(page, 'bugun');
  await page.evaluate(() => restStart());
  await expect(page.locator('#restT')).toBeVisible();
  await page.click('#cut nav a[data-v="kilo"]');
  await expect(page.locator('#v-kilo')).toBeVisible();
  await dursun(page);
  const bitir = await ilkKare(page, 'tikla', '#cut nav a[data-v="bugun"]');
  expect(await hareketli(page)).toBeGreaterThan(3);
  expect(await page.evaluate(() => $('restT').getBoundingClientRect().left)).toBe(12);
  expect(await page.evaluate(() => $('days').getBoundingClientRect().left)).toBeLessThan(0);
  await bitir();
  expect(await page.evaluate(() => $('days').getBoundingClientRect().left)).toBe(16);
});

test('geri kaydırmayı telefon kendisi canlandırdıysa ikinci geçiş yok; sonraki geçiş yine var', async ({ page }) => {
  await page.addInitScript(() => {
    window.__tel = false;
    Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { get: () => window.__tel });
  });
  await page.goto('/#ana');
  await page.click('#apps a[href="#butce"]');
  await expect(page.locator('#v-butce')).toBeVisible();
  await dursun(page);
  await page.evaluate(() => { window.__tel = true; window.__say = 0; const a = Element.prototype.animate; Element.prototype.animate = function (...x) { window.__say++; return a.apply(this, x); }; });
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
  expect(await page.evaluate(() => window.__say)).toBe(0);
  await page.evaluate(() => { window.__tel = false; });
  await page.clock.setFixedTime(new Date(SALI.getTime() + 1000));
  await page.click('#apps a[href="#butce"]');
  await expect(page.locator('#v-butce')).toBeVisible();
  expect(await page.evaluate(() => window.__say)).toBeGreaterThan(0);
});

// Dokunur; hareketler sürerken her karede ölçer. bak(): tarayıcıda çalışır, her karede bir değer verir
async function kareler(page, sel, bak) {
  return page.evaluate(async ([sel, bak]) => {
    const f = (0, eval)('(' + bak + ')'), k = [], kare = () => new Promise(r => requestAnimationFrame(r));
    document.querySelector(sel).click();
    // Mikro iş bittikten sonra, ekrana çizilmeden önce
    await kare();
    // Dokunuş bir karenin ortasına gelirse ilk çizilen kare hareketin 17. milisaniyesidir: başlangıç ayrıca ölçülür
    const g = document.getAnimations().filter(a => a.id === 'gecis');
    for (const a of g) { a.pause(); a.currentTime = 0; }
    k.push(f());
    for (const a of g) a.play();
    do { k.push(f()); await kare(); } while (document.getAnimations().some(a => a.id === 'gecis' && a.playState !== 'finished'));
    await new Promise(r => setTimeout(r, 60));
    k.push(f());
    return k;
  }, [sel, bak.toString()]);
}

test('işaretlenen anımsatıcı: işareti görünüp solar, kalanlar yukarı kayar, iz kalmaz; geri alınca yerine kayarak döner', async ({ page }) => {
  await git(page, 'animsatici');
  const ilk = await page.locator('#anBug .anr .anb').first().getAttribute('data-ane');
  const ust = () => page.evaluate(() => [...document.querySelectorAll('#anBug .anr:not(.hrg)')].map(e => e.getBoundingClientRect().top));
  const once = await ust();
  const olc = () => ({
    satir: [...document.querySelectorAll('#anBug .anr:not(.hrg)')].map(e => e.getBoundingClientRect().top),
    golge: [...document.querySelectorAll('.hrg')].map(g => ({ top: g.getBoundingClientRect().top, isaretli: !!g.querySelector('.anck.hrt[aria-pressed=true]'), kimlik: [g, ...g.querySelectorAll('*')].some(e => e.id || Object.keys(e.dataset).length), gizli: g.getAttribute('aria-hidden') === 'true' && g.hasAttribute('inert'), sonda: !g.nextElementSibling })),
    genis: document.documentElement.scrollWidth, ic: innerWidth
  });
  const k = await kareler(page, `#anBug [data-anck="${ilk}"]`, olc), son = k[k.length - 1];
  expect(k.length).toBeGreaterThan(5);
  expect(k[0].golge).toEqual([{ top: once[0], isaretli: true, kimlik: false, gizli: true, sonda: false }]);
  // Kalan satır eski yerinden başlar, geri gitmeden yeni yerine gelir
  expect(k[0].satir[0]).toBeCloseTo(once[1], 0);
  expect(son.satir[0]).toBeCloseTo(once[0], 0);
  for (let i = 1; i < k.length; i++) expect(k[i].satir[0]).toBeLessThanOrEqual(k[i - 1].satir[0] + 0.5);
  expect(son.golge).toEqual([]);
  // Hiçbir karede sayfa yana genişlemez (genişlerse telefon bütün ekranı küçültür)
  for (const x of k) expect([x.genis, x.ic]).toEqual([360, 360]);
  expect(await page.evaluate(id => !!AN[id].ok, ilk)).toBe(true);

  const g = await kareler(page, '#undoB', olc), gs = g[g.length - 1];
  expect(g[0].satir[1]).toBeCloseTo(once[0], 0);
  gs.satir.forEach((y, i) => expect(y).toBeCloseTo(once[i], 0));
  expect(g.every(x => !x.golge.length)).toBe(true);
  expect(await page.evaluate(id => !!AN[id].ok, ilk)).toBe(false);
});

test('işaret düğmesi belirginleşir: alışkanlık, set; işaret kalkınca hareket yok', async ({ page }) => {
  for (const [h, sel] of [['aliskanlik', '#alL .alc[aria-pressed=false]'], ['bugun', '#exList .st>button:not(.done)']]) {
    await git(page, h);
    const ad = await page.locator(sel).first().evaluate(e => { const [k, v] = Object.entries(e.dataset)[0]; return `[data-${k}="${v}"]` + (e.dataset.s ? `[data-s="${e.dataset.s}"]` : ''); });
    const olc = `() => { const e = document.querySelector('${h === 'bugun' ? '.st>button' : '.alc'}${ad}'); return new DOMMatrix(getComputedStyle(e).transform).a; }`;
    const dugme = (h === 'bugun' ? '.st>button' : '.alc') + ad;
    // Günde birkaç kez yapılan alışkanlık: her dokunuş bir artırır, o da belli olur
    const k = await kareler(page, dugme, olc);
    expect(Math.min(...k), h).toBeLessThan(0.97);
    expect(Math.max(...k), h).toBeGreaterThan(1.05);
    expect(k[k.length - 1], h).toBe(1);
    while (await page.locator(dugme).getAttribute('aria-pressed') === 'false') { await page.click(dugme); await dursun(page); }
    const g = await kareler(page, dugme, olc);
    expect(await page.locator(dugme).getAttribute('aria-pressed'), h).toBe('false');
    expect(new Set(g), h).toEqual(new Set([1]));
  }
});

test('hızlı eklenen kayıt yerine kayarak gelir; başka güne ve aya geçince liste kaymaz', async ({ page }) => {
  await git(page, 'butce');
  await page.fill('#btA', '12');
  const satir = () => document.querySelectorAll('#btL .btr').length + ' ' + document.getAnimations().filter(a => a.id === 'gecis' && a.effect.target.matches('#btL .btr')).length;
  const once = await page.locator('#btL .btr').count();
  await page.evaluate(() => document.querySelector('#btL').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(100);
  const k = await kareler(page, '#btQK [data-btq]', satir).catch(() => null) || await kareler(page, '#btQK button', satir);
  expect(Number(k[0].split(' ')[0])).toBeGreaterThan(once - 1);
  expect(Number(k[0].split(' ')[1])).toBeGreaterThan(0);
  const yok = async sel => { const y = await kareler(page, sel, () => document.getAnimations().filter(a => a.id === 'gecis').length); expect(y[0], sel).toBe(0); };
  await yok('#btPrev');
  await git(page, 'takvim');
  await yok('#tkGrid button:nth-child(12)');
  await yok('#tkNext');
  await git(page, 'ders');
  await yok('#drGun button:nth-child(3)');
  await git(page, 'bugun');
  await yok('#days button:nth-child(5)');
});

test('ekranda duran parça yeni gelmiş gibi sönüp belirmez: toplamı değişen kart, boşalan liste, sekmeye dönünce dinlenme sayacı', async ({ page }) => {
  // Dokunmadan önce görünen öğelerden saydam başlatılanlar
  const sonen = sel => page.evaluate(async sel => {
    const vardi = new Set([...document.querySelectorAll('.screen.on .view.on *')].filter(e => e.checkVisibility()));
    document.querySelector(sel).click();
    await new Promise(r => requestAnimationFrame(r));
    const a = document.getAnimations().filter(a => a.id === 'gecis');
    return { n: a.length, sonen: a.filter(a => vardi.has(a.effect.target) && a.effect.getKeyframes()[0].opacity === '0').map(a => a.effect.target.outerHTML.slice(0, 80)) };
  }, sel);
  const bak = async (ad, sel) => { await page.locator(sel).first().evaluate(async e => { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 60)); }); const r = await sonen(sel); expect(r.n, ad).toBeGreaterThan(0); expect(r.sonen, ad).toEqual([]); await dursun(page); };
  await git(page, 'menu');
  // Silinen yemek: üstünde "Son yediklerin" açılıp liste aşağı kaysa da görüntüsü eski yerinde belirir
  const satir = page.locator('#fList .fe').first();
  await satir.evaluate(async e => { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 60)); });
  const [y, liste] = await page.evaluate(() => [document.querySelector('#fList .fe').getBoundingClientRect().top, $('fList').offsetTop]);
  const k = await kareler(page, '#fList [data-fdel]', () => [document.querySelector('.hrg'), $('fList')].map((e, i) => e && (i ? e.offsetTop : e.getBoundingClientRect().top)));
  expect(k[0][1], 'liste kaydı').toBeGreaterThan(liste + 20);
  expect(k[0][0]).toBeCloseTo(y, 0);
  await bak('kalori toplamı', '#v-menu [data-fdel]');
  await git(page, 'ders');
  await page.evaluate(() => { drId = 'd3'; location.hash = '#drders'; });
  await expect(page.locator('#v-drders')).toBeVisible();
  await dursun(page);
  await bak('tek not', '#drNL .x');
  await expect(page.locator('#drNL .drs')).toHaveCount(0);
  for (const n of [1, 0]) { await bak('devamsızlık', '#drYL .x'); await expect(page.locator('#drYL .drs')).toHaveCount(n); }
  await git(page, 'bugun');
  await page.evaluate(() => restStart());
  await dursun(page);
  await page.click('#cut nav a[data-v="kilo"]');
  await dursun(page);
  await page.click('#cut nav a[data-v="bugun"]');
  await expect(page.locator('#restT')).toBeVisible();
  expect(await page.evaluate(() => $('restT').getAnimations().length)).toBe(0);
});

test('tamamlanan anımsatıcıyı geri açınca işaret çizilmez; grafikten başka gün seçince o günün yemekleri silinmiş gibi olmaz', async ({ page }) => {
  await git(page, 'animsatici');
  await page.click('#anDoneL');
  await expect(page.locator('#v-anliste')).toBeVisible();
  await dursun(page);
  const k = await kareler(page, '#v-anliste .anck[aria-pressed=true]', () => [document.querySelectorAll('.hrg').length, document.querySelectorAll('.hrt').length]);
  expect(k[0]).toEqual([1, 0]);
  await git(page, 'menu');
  await page.evaluate(() => { S.log[$('fWeek').querySelector('[data-fw]').dataset.fw] = []; $('fWeekC').open = true; });
  const say = () => document.getAnimations().filter(a => a.id === 'gecis').length;
  expect((await kareler(page, '#fWeek [data-fw]', say))[0]).toBe(0);
  await expect(page.locator('#fList .fe')).toHaveCount(0);
});

test('hatalı formda uygulama kutuya kaydırınca form başlıktan kopup ardından gelmez', async ({ page }) => {
  await git(page, 'etkinlik');
  await page.evaluate(() => { $('tkN').value = 'Gezi'; $('tkB').value = '00:01'; });
  await page.locator('#tkForm [type=submit]').scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  const k = await kareler(page, '#tkForm [type=submit]', () => $('tkB').getBoundingClientRect().top + ' ' + scrollY);
  await expect(page.locator('#tkErr')).not.toBeEmpty();
  expect(Number(k[0].split(' ')[1]), 'sayfa kaydı').not.toBe(y);
  expect(new Set(k).size).toBe(1);
});

test('hareket sürerken ekran yeniden çizilirse kaldığı yerden sürer; ikinci dokunuş kaybolmaz', async ({ page }) => {
  await git(page, 'animsatici');
  const r = await page.evaluate(async () => {
    const kare = () => new Promise(r => requestAnimationFrame(r)), l = () => [...document.querySelectorAll('#anBug .anr:not(.hrg)')];
    const sahip = () => document.getAnimations().filter(a => a.id === 'gecis' && a.effect.target === l()[0]).map(a => a.currentTime);
    l()[0].querySelector('.anck').click();
    await kare(); await kare(); await kare(); await kare(); await kare();
    const e = l()[0], once = sahip()[0];
    anRender();
    await kare();
    const sonra = sahip()[0], degisti = l()[0] !== e;
    // Animasyon bitmeden kalan satırın işaretine dokun: uygulama dokunuşu işlerken listede silinenin görüntüsü yoktur
    let golge = document.querySelectorAll('.hrg').length;
    document.addEventListener('click', () => { golge += '-' + document.querySelectorAll('.hrg').length; }, { capture: true, once: true });
    l()[0].querySelector('.anck').click();
    await kare();
    return { once, sonra, degisti, golge, biten: Object.values(AN).filter(x => x.ok).length };
  });
  expect(r.degisti).toBe(true);
  expect(r.golge).toBe('1-0');
  expect(r.once).toBeGreaterThan(30);
  expect(r.sonra).toBeGreaterThan(r.once - 2); // baştan başlamaz
  await dursun(page);
  await expect(page.locator('.hrg')).toHaveCount(0);
  await expect(page.locator('#anBug .anr')).toHaveCount(1);
});

test('açılır bölüm dokununca yüksekliği değişerek açılır ve kapanır; kodun açtığı bölüm bir anda açılır', async ({ page }) => {
  await page.goto('/#hesap');
  await expect(page.locator('#shareCard')).toBeVisible();
  const boy = '() => Math.round(document.querySelector("#shareCard").getBoundingClientRect().height)';
  const izle = () => page.evaluate(async boy => {
    const f = (0, eval)(boy), k = [f()];
    document.querySelector('#shareCard summary').click();
    for (let i = 0; i < 30; i++) { await new Promise(r => requestAnimationFrame(r)); k.push(f()); }
    return k;
  }, boy);
  const ac = await izle(), tam = ac[ac.length - 1];
  expect(tam).toBeGreaterThan(ac[0] + 100);
  expect(ac.some(y => y > ac[0] + 5 && y < tam - 5)).toBe(true);
  await page.waitForTimeout(350);
  const kapa = await izle();
  expect(kapa[kapa.length - 1]).toBe(ac[0]);
  expect(kapa.some(y => y > ac[0] + 5 && y < tam - 5)).toBe(true);
  await page.waitForTimeout(350);
  await expect(page.locator('.hra')).toHaveCount(0);
  const kod = await page.evaluate(boy => { document.querySelector('#shareCard').open = true; return (0, eval)(boy)(); }, boy);
  expect(kod).toBe(tam);
});

test('her ekranda iki satır aynı adı almaz (yanlış satır kaymasın)', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#hToday')).toBeVisible();
  let toplam = 0;
  for (const h of EKRANLAR.filter(h => !['ana', 'hesap'].includes(h))) {
    await page.evaluate(h => { location.hash = '#' + h; }, h);
    await expect(page.locator('#v-' + h), h).toBeVisible();
    const adlar = await page.evaluate(() => [...hrOlc(document.querySelector('.screen.on .view.on')) || []].filter(([, x]) => x.satir).map(([a]) => a));
    toplam += adlar.length;
    // Aynı ders bir günde iki saatte olabilir
    expect(adlar.filter(a => !a.endsWith('~1') && !a.startsWith('DIV.drr')), h + ': aynı adlı satır').toEqual([]);
  }
  expect(toplam).toBeGreaterThan(40);
});

test('animasyonları azalt açıkken hiçbir hareket yok, işler aynı', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await git(page, 'animsatici');
  const n = await page.locator('#anBug .anr').count();
  await page.evaluate(() => { window.__say = 0; const a = Element.prototype.animate; Element.prototype.animate = function (...x) { window.__say++; return a.apply(this, x); }; });
  await page.click('#anBug .anck');
  await expect(page.locator('#anBug .anr')).toHaveCount(n - 1);
  expect(await page.evaluate(() => [window.__say, document.querySelectorAll('.hrg').length, document.getAnimations().length])).toEqual([0, 0, 0]);
  await page.goto('/#hesap');
  await page.click('#shareCard summary');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
