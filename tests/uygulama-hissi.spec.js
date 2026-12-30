// Y kuruluyken mağazadan inen bir uygulama gibi davranır: geri tuşu, kaldığı yer, geçiş, basılı tutma, kısayollar.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0);
const hash = page => new URL(page.url()).hash;
const sira = page => page.evaluate(() => navigation.currentEntry.index);
test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, hedef: true, docs: ornekVeri(SALI) } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(SALI); });
test.afterEach(async ({ page }) => { expect(page.errors).toEqual([]); });

test('kaydı silince geri tuşu silinen kaydın ekranına götürmez', async ({ page }) => {
  for (const [uyg, ac, sil, ekran] of [
    ['animsatici', ['#anLs [data-anl]:last-child', '#anLEd'], '#anLDel', '#v-anlform'],
    ['ders', ['#drK [data-drd]', '#v-drders a[href="#drform"]'], '#drFDel', '#v-drform'],
    ['aliskanlik', ['#alL [data-ald]', '#alDE'], '#alFDel', '#v-alform']
  ]) {
    await page.goto('/#ana');
    await page.click(`#apps a[href="#${uyg}"]`);
    await expect(page.locator('#v-' + uyg)).toBeVisible();
    const alt = await sira(page);
    for (const x of ac) await page.click(x + ' >> nth=0');
    await expect(page.locator(ekran)).toBeVisible();
    await page.click(sil);
    await expect(page.locator('#v-' + uyg), uyg).toBeVisible();
    await expect(page.locator('#undo'), uyg).toBeVisible();
    expect(await sira(page), uyg).toBe(alt);
    await page.click('#undoB');
    await page.goBack();
    await expect(page.locator('#home'), uyg).toBeVisible();
  }
});

test('sekmeler geri tuşunda tek tek geri alınmaz, ok ana menüye geri döner', async ({ page }) => {
  await page.goto('/#ana');
  const ilk = await sira(page);
  await page.click('#apps a[href="#bugun"]');
  await expect(page.locator('#v-bugun')).toBeVisible();
  for (const v of ['kilo', 'menu', 'plan']) {
    await page.click(`#cut nav a[data-v="${v}"]`);
    await expect(page.locator('#v-' + v)).toBeVisible();
  }
  expect(await sira(page)).toBe(ilk + 1);
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();

  // Ayrıntıdan da ana menü okuyla dönünce arkada ekran kalmaz
  await page.click('#apps a[href="#butce"]');
  await page.click('#btGear');
  await expect(page.locator('#v-btayar')).toBeVisible();
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '#ana'; a.id = 'ok'; a.textContent = 'ok'; document.querySelector('#bt header').append(a); });
  await page.click('#ok');
  await expect(page.locator('#home')).toBeVisible();
  expect(await sira(page)).toBe(ilk);
});

test('kısayoldan açılınca ok ana menüyü açar, geçmişe ekran eklemez', async ({ page }) => {
  await page.goto('/#takvim');
  const ilk = await sira(page);
  await page.click('#tkBack');
  await expect(page.locator('#home')).toBeVisible();
  expect(hash(page)).toBe('#ana');
  expect(await sira(page)).toBe(ilk);
});

test('kısayoldan açılıp gezince de ana menünün altında ekran kalmaz', async ({ page }) => {
  await page.goto('/#bugun');
  const ilk = await sira(page);
  await page.click('#cut header a[href="#ayarlar"]');
  await expect(page.locator('#v-ayarlar')).toBeVisible();
  await page.click('#cut header a[href="#ana"]');
  await expect(page.locator('#home')).toBeVisible();
  expect(hash(page)).toBe('#ana');
  expect(await sira(page)).toBe(ilk);
});

test('ayrıntı ekranından sekmeye geçince de geçmişte tek sekme kalır', async ({ page }) => {
  await page.goto('/#ana');
  const ilk = await sira(page);
  await page.click('#apps a[href="#bugun"]');
  await page.click('#cut nav a[data-v="plan"]');
  await page.click('#cut header a[href="#ayarlar"]');
  await expect(page.locator('#v-ayarlar')).toBeVisible();
  await page.click('#cut nav a[data-v="menu"]');
  await expect(page.locator('#v-menu')).toBeVisible();
  await expect(page.locator('#v-plan')).toBeHidden();
  expect(await sira(page)).toBe(ilk + 1);
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
});

test('Vazgeç\'e çift dokununca iki ekran geri gitmez', async ({ page }) => {
  await page.goto('/#ana');
  await page.click('#apps a[href="#butce"]');
  await page.evaluate(() => { location.hash = '#btayar'; });
  await expect(page.locator('#v-btayar')).toBeVisible();
  await page.evaluate(() => { const a = document.querySelector('#v-btayar a[href="#butce"]'); a.click(); a.click(); });
  await expect(page.locator('#v-butce')).toBeVisible();
  await page.waitForTimeout(300);
  expect(hash(page)).toBe('#butce');
});

test('kaydedince hedef ekranı açılır, geri dönüşten sonra bile alttaki başka ekran değil', async ({ page }) => {
  await page.goto('/#ana');
  for (const h of ['menu', 'hedef', 'ayarlar']) {
    await page.evaluate(x => { location.hash = '#' + x; }, h);
    await expect(page.locator('#v-' + h)).toBeVisible();
  }
  await page.goBack();
  await expect(page.locator('#v-hedef')).toBeVisible();
  await page.evaluate(() => navDone('ayarlar'));
  await expect(page.locator('#v-ayarlar')).toBeVisible();
  // Altta gerçekten o ekran varsa geri gidilir
  const n = await sira(page);
  await page.evaluate(() => { location.hash = '#hedef'; });
  await expect(page.locator('#v-hedef')).toBeVisible();
  await page.evaluate(() => navDone('ayarlar'));
  await expect(page.locator('#v-ayarlar')).toBeVisible();
  expect(await sira(page)).toBe(n);
});

test('Vazgeç bir önceki ekrana döner; ekran kaldığı yerden açılır, yeni açılan ekran baştan', async ({ page }) => {
  await page.goto('/#ana');
  await page.click('#apps a[href="#bugun"]');
  await page.click('#cut nav a[data-v="plan"]');
  await expect(page.locator('#v-plan')).toBeVisible();
  // Ekran açılırken bir kare sonra başa alınır; ondan sonra kaydır
  await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
  await page.evaluate(() => window.scrollTo(0, 300));
  const y = await page.evaluate(() => scrollY);
  expect(y).toBeGreaterThan(100);
  await page.evaluate(() => { location.hash = '#ayarlar'; });
  await expect(page.locator('#v-ayarlar')).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page.locator('#v-plan')).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
});

test('Navigation API yoksa (eski telefon) bağlantılar yine çalışır', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'navigation', { value: undefined }));
  await page.goto('/#ana');
  await page.click('#apps a[href="#bugun"]');
  await page.click('#cut nav a[data-v="kilo"]');
  await expect(page.locator('#v-kilo')).toBeVisible();
  await page.click('#cut header a[href="#ana"]');
  await expect(page.locator('#home')).toBeVisible();
});

test('geçiş: başlık ve alt menü sayfayla birlikte değişir, sekmede yerinde durur, azaltılmış harekette hiç yok', async ({ page }) => {
  await page.addInitScript(() => {
    window.__g = [];
    const a = Element.prototype.animate;
    Element.prototype.animate = function (k, o) { window.__g.push([this.id || this.className || this.tagName, k[0].transform || k[0].backgroundColor || '']); return a.call(this, k, o); };
  });
  const al = () => page.evaluate(() => window.__g.splice(0));
  await page.goto('/#ana');
  await expect(page.locator('#home')).toBeVisible();
  expect(await al()).toEqual([]);
  // Başka uygulama: bant yeni renginde açılır (rengi oynamaz), içi ve sayfa birlikte kayar, alt menü aşağıdan gelir
  await page.click('#apps a[href="#butce"]');
  await expect(page.locator('#v-butce')).toBeVisible();
  expect(await al()).toEqual([['top', 'translateX(28px)'], ['sub mute', 'translateX(28px)'], ['v-butce', 'translateX(28px)']]);
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
  const geri = await al();
  expect(geri.every(x => x[1] === 'translateX(-28px)')).toBe(true);
  expect(geri.map(x => x[0])).toContain('apps');
  await page.click('#apps a[href="#bugun"]');
  await expect(page.locator('#v-bugun')).toBeVisible();
  expect(await al()).toContainEqual(['NAV', 'translateY(100%)']);
  // Aynı uygulamanın sekmesi: sadece sayfa, dokunulan sekmenin olduğu yandan
  await page.click('#cut nav a[data-v="kilo"]');
  await expect(page.locator('#v-kilo')).toBeVisible();
  expect(await al()).toEqual([['v-kilo', 'translateX(28px)']]);
  await page.click('#cut nav a[data-v="bugun"]');
  await expect(page.locator('#v-bugun')).toBeVisible();
  expect(await al()).toEqual([['v-bugun', 'translateX(-28px)']]);
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
  await al();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.click('#apps a[href="#takvim"]');
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await al()).toEqual([]);
});

test('ekran değişirken durum çubuğu ile başlık bandı her karede aynı renkte', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#home')).toBeVisible();
  // Dokunuştan geçiş bitene kadar her karede: çubuğun rengi, bandın rengi
  const kareler = git => page.evaluate(async git => {
    const k = [], al = () => k.push(document.querySelector('meta[name=theme-color]').content + ' / ' + getComputedStyle(bant()).backgroundColor);
    const kare = () => new Promise(r => requestAnimationFrame(r)), ilk = bant();
    if (git) document.querySelector(`#apps a[href="${git}"]`).click(); else history.back();
    while (bant() === ilk) { al(); await kare(); }
    do { al(); await kare(); } while (document.getAnimations().some(a => a.id === 'gecis'));
    al();
    return k;
  }, git);
  for (const uyg of await page.evaluate(() => APPS.map(a => a.open))) {
    for (const git of [uyg, null]) {
      const k = await kareler(git);
      expect(k.length, uyg).toBeGreaterThan(4);
      expect(k.filter(x => { const [a, b] = x.split(' / '); return a !== b; }), uyg + (git ? ' açılırken' : ' kapanırken')).toEqual([]);
      expect(new Set(k).size, uyg + ': ana menünün ve uygulamanın rengi (Y Fit ikisinde de mor)').toBe(uyg === '#bugun' ? 1 : 2);
    }
  }
});

// Ekranın verilen noktalarındaki renkler ile durum çubuğunun rengi arasındaki en büyük fark (0-255)
async function cubukFarki(page, noktalar) {
  const g = (await page.screenshot({ scale: 'css' })).toString('base64');
  return page.evaluate(async ([g, noktalar]) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + g; await i.decode();
    const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    const r = document.querySelector('meta[name=theme-color]').content.match(/\d+/g).map(Number);
    return Math.max(...noktalar.map(n => Math.max(...[...x.getImageData(n[0], n[1], 1, 1).data].slice(0, 3).map((v, k) => Math.abs(v - r[k])))));
  }, [g, noktalar]);
}
for (const tema of ['light', 'dark']) test(`başlık bandı baştan aşağı durum çubuğuyla aynı renkte, kaydırırken de (${tema})`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: tema });
  const bantAlt = () => page.evaluate(() => Math.floor(bant().getBoundingClientRect().bottom));
  for (const h of ['ana', 'hesap', 'bugun', 'takvim', 'animsatici', 'butce', 'ders', 'aliskanlik', 'notlar', 'kelime']) {
    await page.goto('/#' + h);
    await expect.poll(() => page.evaluate(() => !!bant() && !document.getAnimations().some(a => a.id === 'gecis'))).toBe(true);
    // Üst kenar boydan boya; iki yanda yuvarlak köşeye kadar aşağı: ekran ne kadar kayarsa kaysın çubuğun altına bu renklerden biri gelir
    const n = [], alt = await bantAlt() - 32;
    for (let x = 0; x < 360; x += 6) n.push([x, 0]);
    for (let y = 0; y < alt; y += 4) n.push([3, y], [356, y]);
    expect(alt, h).toBeGreaterThan(20);
    expect(await cubukFarki(page, n), h).toBeLessThanOrEqual(2);
  }
  for (const h of ['ana', 'takvim']) {
    await page.goto('/#' + h);
    await expect.poll(() => page.evaluate(() => !!bant() && document.documentElement.scrollHeight - innerHeight > 60)).toBe(true);
    const kay = await bantAlt() - 36;
    for (const y of [20, 40, kay]) {
      await page.evaluate(async y => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); window.scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, y);
      expect(await page.evaluate(() => window.scrollY), h).toBeGreaterThan(0);
      expect(await cubukFarki(page, [[3, 0], [356, 0]]), h + ' ' + y + ' px kaydırınca').toBeLessThanOrEqual(2);
    }
  }
});

test('uzun basma menüsü sadece kuruluyken ve sadece uygulama düğmelerinde kapalı', async ({ page }) => {
  await page.goto('/#ana');
  const kapali = sel => page.evaluate(s => !document.querySelector(s).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })), sel);
  expect(await kapali('#apps a')).toBe(false);
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  expect(await kapali('#apps a')).toBe(true);
  expect(await kapali('#aMail')).toBe(false);
});

test('manifest: kısayollar bilinen ekranlara gider, görüntü ve simge dosyaları doğru boyda', async ({ page }) => {
  const kok = path.join(__dirname, '..'), m = JSON.parse(fs.readFileSync(path.join(kok, 'manifest.webmanifest'), 'utf8'));
  await page.goto('/#ana');
  for (const k of m.shortcuts) expect(await page.evaluate(h => !!subOf(h), k.url.split('#')[1]), k.url).toBe(true);
  for (const g of [...m.screenshots, ...m.shortcuts.flatMap(k => k.icons)]) {
    const boy = await page.evaluate(async s => { const i = new Image(); i.src = s; await i.decode(); return i.naturalWidth + 'x' + i.naturalHeight; }, '/' + g.src);
    expect(boy, g.src).toBe(g.sizes);
  }
  // Açılış ekranı telefonunkiyle aynı renk
  const css = fs.readFileSync(path.join(kok, 'css/app.css'), 'utf8');
  expect(css).toMatch(new RegExp(`#splash\\{[^}]*background:${m.background_color}`));
  // Kuruluyken telefonun alt şeridi (hareket çubuğunun yeri) theme_color'dadır ve sayfadan değiştirilemez: koyu temanın zemini
  expect(m.theme_color).toBe(css.match(/--bg:light-dark\([^,]+,(#\w+)\)/)[1]);
  // Şerit tek renk alabilir: açılış ekranı başka renkte olsa açılırken altta çizgi görünür
  expect(m.background_color).toBe(m.theme_color);
  expect(fs.readFileSync(path.join(kok, 'index.html'), 'utf8')).toContain(`<meta name="theme-color" content="${m.theme_color}">`);
});

// Playwright kurulu görünümü (display-mode) taklit edemiyor: CSS'teki koşul sayfada açılır
const kuruluGor = page => page.evaluate(() => {
  let n = 0;
  for (const s of document.styleSheets) if ((s.href || '').startsWith(location.origin)) for (const r of s.cssRules) if (r instanceof CSSMediaRule && /display-mode/.test(r.conditionText)) { r.media.mediaText = 'all'; n++; }
  return n;
});
test('kuruluyken iki parmakla büyümez ve çekince esnemez, tarayıcıda büyütme açık', async ({ page }) => {
  await page.goto('/#bugun');
  await expect(page.locator('#v-bugun')).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  // İki parmağı 40 px'ten 200 px'e açar (ya da tersi), sonra sayfanın kaç kat büyüdüğünü verir
  const cimdik = async (d0, d1) => {
    const n = d => [{ x: 180, y: 350 - d, id: 0 }, { x: 180, y: 350 + d, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: n(d0) });
    for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: n(d0 + (d1 - d0) * i / 10) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return page.evaluate(async () => { for (let i = 0; i < 5; i++) await new Promise(r => requestAnimationFrame(r)); return visualViewport.scale; });
  };
  expect(await cimdik(40, 200), 'tarayıcıda').toBeGreaterThan(1.5);
  await expect.poll(() => cimdik(200, 20)).toBe(1);
  expect(await kuruluGor(page)).toBeGreaterThan(0);
  expect(await cimdik(40, 200), 'kuruluyken').toBe(1);
  // Android sayfayı çekince esnetip alttaki sabit menüyü ekranın dışına itiyor; "contain" esnemeyi kapatmaz
  await expect(page.locator('html')).toHaveCSS('overscroll-behavior-y', 'none');
  // Tek parmakla kaydırma sürüyor
  await cdp.send('Input.synthesizeScrollGesture', { x: 180, y: 500, yDistance: -200, gestureSourceType: 'touch' });
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
});

test('kuruluyken koyu temada alt menü telefonun alt şeridiyle aynı renkte', async ({ page }) => {
  const m = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.webmanifest'), 'utf8'));
  const serit = 'rgb(' + m.theme_color.match(/\w\w/g).map(x => parseInt(x, 16)).join(', ') + ')';
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/#bugun');
  await expect(page.locator('#cut nav')).toBeVisible();
  await expect(page.locator('#cut nav')).not.toHaveCSS('background-color', serit);
  await kuruluGor(page);
  await expect(page.locator('#cut nav')).toHaveCSS('background-color', serit);
});

// Chrome'un "dokunarak ara" özelliği Playwright'ta yok; onu tetikleyen şey (seçilebilir yazı) ölçülür
test('hiçbir ekranda seçilebilir düz yazı yok (dokununca Google araması açılmasın), yazı kutuları seçilir', async ({ page }) => {
  await page.goto('/#ana');
  const ekranlar = await page.evaluate(() => ['ana', 'hesap', ...SUBS.flatMap(s => s.views)]);
  expect(ekranlar.length).toBeGreaterThan(20);
  for (const h of ekranlar) {
    await page.evaluate(x => { location.hash = '#' + x; }, h);
    // Kayıt seçilmeden açılan form kendi listesine dönebilir; hangi ekran açıldıysa o ölçülür
    await page.evaluate(() => new Promise(ok => setTimeout(() => requestAnimationFrame(ok), 60)));
    const secilen = await page.evaluate(() => [...document.querySelectorAll('body *')]
      .filter(e => e.getClientRects().length && !e.matches('input,textarea,option') && !e.closest('.yno') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && getComputedStyle(e).userSelect !== 'none')
      .map(e => e.id || e.className || e.tagName));
    expect(secilen, h).toEqual([]);
  }
  await page.evaluate(() => { location.hash = '#hesap'; });
  await expect(page.locator('#accMail')).toHaveCSS('user-select', 'none');
  await page.locator('#accMail').dblclick();
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
  expect(await page.evaluate(() => ['#aMail', '#ynB', '#ynO', '#shareMsg'].map(s => getComputedStyle(document.querySelector(s)).userSelect))).toEqual(['text', 'text', 'text', 'text']);
});
