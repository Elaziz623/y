// "Çevrimdışı" işareti (js/baglanti.js): bağlantı yokken bütün ekranlarda sağ üstte, başlık kayınca ekranın köşesinde görünür; bağlanınca kalkar.
// İşaret gelince hiçbir düğme yerinden oynamaz ve dokunmayı engellemez.
const fs = require('fs');
const { test, expect } = require('./fixtures');
const { ornekVeri, EKRANLAR, olc, gercekYazi } = require('../scripts/ekran-tara');

const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const GUN = new Date('2026-12-22T19:00:00+01:00'), DOCS = ornekVeri(GUN);
const RECEP = { uid: 'u-recep', email: 'uzun.adli.bir.ornek.kullanici@test.com', emailVerified: true, password: 'dogru123' };
const DURUM = { bugun: 'saveSt', takvim: 'tkSt', animsatici: 'anSt', butce: 'btSt', ders: 'drSt', aliskanlik: 'alSt', notlar: 'ynSt', kelime: 'kwSt' };
test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 360, height: 700 }, state: { user: RECEP, docs: DOCS } });

/* Ekranda şu an görünen işaretler: "sınıf ya da kimlik: yazı" */
const isaretler = page => page.evaluate(() => [...document.querySelectorAll('.cevs,.cevc,.cevn,#cev')].filter(e => {
  const r = e.getBoundingClientRect(), c = getComputedStyle(e);
  // Kayıt satırı ("Kaydedildi") sadece işaret görünümündeyken (dolu zemin) sayılır
  return r.width && r.top >= -r.height / 2 && r.bottom <= innerHeight && r.right <= innerWidth && c.visibility !== 'hidden' && c.opacity === '1' && c.backgroundColor !== 'rgba(0, 0, 0, 0)' && e.textContent;
}).map(e => (e.id || e.className) + ': ' + e.textContent));
const biri = (page, m = /: Çevrimdışı/) => expect.poll(async () => { const l = await isaretler(page); return l.length === 1 && m.test(l[0]) || l; });
const yok = page => expect.poll(() => isaretler(page)).toEqual([]);
/* Dokunulan her şeyin yeri */
const yerler = page => page.evaluate(() => [...document.querySelectorAll('a,button,input,select,textarea,summary')].filter(e => e.offsetParent).map(e => {
  const r = e.getBoundingClientRect(); return (e.id || e.textContent.trim().slice(0, 20)) + ' ' + [r.x, r.y, r.width, r.height].map(Math.round);
}));
/* Ekran açılınca route() bir sonraki karede bir kez daha başa kaydırır: o geçmeden kaydırılmaz */
const kaydir = (page, y) => page.evaluate(async y => {
  for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  scrollTo(0, y);
}, y);
const ac = async (page, ekran) => {
  await page.goto('/?' + ekran + '#' + ekran);
  await expect(page.locator(ekran === 'ana' ? '#home' : ekran === 'hesap' ? '#s-hesap' : '#v-' + ekran), ekran).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
};

test('her ekranda görünür, kaydırınca da kalır, düğmeler oynamaz, bağlanınca kalkar', async ({ page, context }) => {
  test.setTimeout(150000);
  await gercekYazi(page);
  await page.clock.install({ time: GUN });
  for (const ekran of EKRANLAR) {
    await ac(page, ekran);
    await yok(page);
    await page.waitForTimeout(100); // form açılınca imleç ve sayfa yerine otursun
    const once = await yerler(page);
    await context.setOffline(true);
    await biri(page).toBe(true);
    // Yazısı bağlantıya göre değişen kutu ("Yükleniyor…" gibi) hariç hiçbir şey kaymaz
    expect(await yerler(page), ekran + ' ekranında yerler').toEqual(once);
    await kaydir(page, 99999);
    await biri(page).toBe(true);
    await context.setOffline(false);
    await yok(page);
  }
});

test('ekrandan ekrana geçince işaret kalır, başlık görünürken köşede ikincisi çıkmaz', async ({ page, context }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'ana');
  await context.setOffline(true);
  await biri(page, /^cevs: Çevrimdışı$/).toBe(true);
  for (const [ekran, id] of Object.entries(DURUM)) {
    await page.evaluate(h => { location.hash = h; }, ekran);
    await expect(page.locator('#v-' + ekran)).toBeVisible();
    await biri(page, new RegExp(`^${id}: Çevrimdışı$`)).toBe(true);
    await page.evaluate(() => { document.body.style.minHeight = '3000px'; });
    await kaydir(page, 900);
    await biri(page, /^cev: Çevrimdışı$/).toBe(true);
    await page.evaluate(() => { document.body.style.minHeight = ''; scrollTo(0, 0); });
    await biri(page, new RegExp(`^${id}: `)).toBe(true);
  }
});

test('köşedeki işaret altındaki düğmeye dokunmayı engellemez', async ({ page, context }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'butce');
  await context.setOffline(true);
  await kaydir(page, 500);
  await biri(page, /^cev: /).toBe(true);
  expect(await page.evaluate(() => { const r = $('cev').getBoundingClientRect(); return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest('#cev'); })).toBe(false);
});

test('bekleyen kayıt, yarım yazı ve hata internetsizken bağlantıyı da söyler', async ({ page, context }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'butce');
  await context.setOffline(true);
  await biri(page).toBe(true);
  await page.evaluate(() => { btPend.mon = true; btSt(); });
  await expect(page.locator('#btSt')).toHaveText('Çevrimdışı · sonra gönderilecek');
  await page.evaluate(() => { cpFail = tkFail = anFail = btFail = drFail = alFail = ynFail = kwFail = true; stNow(); tkSt(); anSt(); btSt(); drSt(); alSt(); ynSt(); kwSt(); });
  for (const id of Object.values(DURUM)) await expect(page.locator('#' + id)).toHaveText('Çevrimdışı · Kaydedilemedi');
  await page.evaluate(() => { cpErr = tkErr = anErr = btErr = drErr = alErr = ynErr = kwErr = true; stNow(); tkSt(); anSt(); btSt(); drSt(); alSt(); ynSt(); kwSt(); });
  for (const id of Object.values(DURUM).filter(x => x !== 'ynSt')) await expect(page.locator('#' + id)).toHaveText('Çevrimdışı · Veriler okunamadı');
  await expect(page.locator('#ynSt')).toHaveText('Çevrimdışı · Notlar okunamadı');
  await page.evaluate(() => { ynErr = ynFail = false; ynKirli = true; ynSt(); });
  await expect(page.locator('#ynSt')).toHaveText('Çevrimdışı · Yazılıyor…');
  await page.evaluate(() => { ynKirli = false; });
  await context.setOffline(false);
  // Bağlantı gelince hata yazısı durur, "Çevrimdışı" kalkar
  for (const id of Object.values(DURUM).filter(x => x !== 'ynSt')) await expect(page.locator('#' + id)).toHaveText('Veriler okunamadı');
});

test('Y Ders kayıt sınırı internetsizken dolunca bağlantı da söylenir', async ({ page, context }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'ders');
  await context.setOffline(true);
  await biri(page).toBe(true);
  await page.evaluate(() => { DR_MAX.i = 0; drYokYap(); });
  await expect(page.locator('#drSt')).toHaveText('Çevrimdışı · En fazla 0 iptal kaydı olabilir.');
});

test('uzun not yazarken işaret araç satırının dibinde görünür, satırdaki düğmeleri örtmez', async ({ page, context }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'notlar');
  await page.click('#ynL [data-yn="n3"]');
  await expect(page.locator('#v-notyaz')).toBeVisible();
  await page.evaluate(() => { $('ynM').value = 'satır\n'.repeat(200); $('ynM').dispatchEvent(new Event('input', { bubbles: true })); document.body.style.minHeight = '3000px'; });
  await yok(page);
  await context.setOffline(true);
  await biri(page, /^cevc: |^ynSt: /).toBe(true);
  await kaydir(page, 500);
  await biri(page, /^cevn: Çevrimdışı$/).toBe(true);
  const [isaret, satir] = await page.evaluate(() => ['.cevn', '.ynar'].map(x => document.querySelector(x).getBoundingClientRect().toJSON()));
  expect(satir.top).toBe(0);
  expect(isaret.top).toBeGreaterThanOrEqual(satir.bottom);
  expect(isaret.bottom).toBeLessThan(satir.bottom + 40);
  // Nottan listeye dönünce köşedeki işaret onun yerine geçer
  await page.evaluate(() => { location.hash = 'notlar'; });
  await expect(page.locator('#v-notlar')).toBeVisible();
  await kaydir(page, 900);
  await biri(page, /^cev: Çevrimdışı$/).toBe(true);
  await context.setOffline(false);
  await yok(page);
});

test('harita ve fotoğraf paneli açıkken de görünür', async ({ page, context }) => {
  await page.route(/nominatim|tile\.openstreetmap/, r => r.abort());
  await page.clock.install({ time: GUN });
  await ac(page, 'etkinlik');
  await page.evaluate(() => $('tkPick').click());
  await expect(page.locator('#tkMapW')).toBeVisible();
  await expect(page.locator('#tkMapW .cevs')).toBeHidden();
  await context.setOffline(true);
  await expect(page.locator('#tkMapW .cevs')).toBeVisible();
  await context.setOffline(false);
  await ac(page, 'kilo');
  await page.evaluate(() => { for (const d of document.querySelectorAll('#v-kilo details')) d.open = true; $('foView').hidden = false; });
  await expect(page.locator('#foView .cevs')).toBeHidden();
  await context.setOffline(true);
  await expect(page.locator('#foView .cevs')).toBeInViewport();
});

test('internet yokken açılınca da görünür', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { value: false, configurable: true }));
  await page.clock.install({ time: GUN });
  for (const ekran of ['ana', 'hesap', 'takvim']) { await ac(page, ekran); await biri(page).toBe(true); }
});

for (const [dil, yazi, tema] of [['tr', 'Çevrimdışı', 'light'], ['en', 'Offline', 'dark'], ['de', 'Offline', 'light'], ['bs', 'Bez interneta', 'dark']]) {
  test(`${dil}: en uzun hâliyle küçük telefona sığar, adın ve düğmelerin üstüne binmez, okunur`, async ({ page, context }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ colorScheme: tema });
    await page.addInitScript(d => localStorage.setItem('y-dil', d), dil);
    await gercekYazi(page);
    await page.clock.install({ time: GUN });
    const bulgu = {};
    for (const ekran of ['ana', 'hesap', ...Object.keys(DURUM), 'notyaz', 'harita']) {
      await ac(page, ekran === 'harita' ? 'etkinlik' : ekran);
      if (ekran === 'harita') await page.evaluate(() => $('tkPick').click());
      await context.setOffline(true);
      await expect(page.locator('body')).toHaveClass(/\bcev\b/);
      const l = [];
      // Sık görülen yazı tek satırda kalır (ekran kaymaz); uzun hata yazıları alta geçebilir ama kesilmez
      const uzun = !ekran.match(/ana|hesap|harita/);
      for (const [i, g] of uzun ? [[0, 320], [0, 360], [0, 400], [1, 320], [2, 320], [3, 320], [3, 400]] : [[0, 320], [0, 360], [0, 400]]) {
        await page.setViewportSize({ width: g, height: 700 });
        await page.evaluate(([ids, i]) => { for (const id of ids) $(id).textContent = [T('Çevrimdışı · sonra gönderilecek'), cevEk(T('Veriler okunamadı')), cevEk(T('Notlar okunamadı')), cevEk(drDoluMsg('i'))][i]; }, [Object.values(DURUM), i]);
        if (uzun && !i && await page.evaluate(ids => ids.some(id => $(id).offsetHeight > 21), Object.values(DURUM))) l.push(`${g} px: iki satır`);
        const s = await page.evaluate(olc);
        for (const k of ['tasan', 'binen', 'sigmayan']) if (s[k].length) l.push(`${g} px ${k}: ${s[k]}`);
        // İşaret görünen her yazıdan ve simgeden ayrı durur
        l.push(...await page.evaluate(gen => {
          const c = [...document.querySelectorAll('.cevs,.cevc')].filter(e => e.offsetParent && e.checkVisibility({ visibilityProperty: true }) && (document.querySelector('#tkMapW').hidden || e.closest('#tkMapW')));
          if (c.length !== 1) return [`${gen} px: ${c.length} işaret`];
          const r = c[0].getBoundingClientRect(), kap = c[0].closest('header,.hd,.htop,.tkmaph'), out = [];
          const ust = (n, b) => { if (Math.min(r.right, b.right) - Math.max(r.left, b.left) > 0 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1) out.push(`${gen} px üstüne biniyor: ${n}`); };
          const w = document.createTreeWalker(kap, NodeFilter.SHOW_TEXT);
          while (w.nextNode()) {
            const n = w.currentNode; if (!n.data.trim() || c[0].contains(n) || !n.parentElement.checkVisibility()) continue;
            const a = document.createRange(); a.selectNodeContents(n);
            // Harflerin kendisi: büyük başlığın satır kutusu harflerden uzundur; kesilen tarih (…) kutusu kadar yer kaplar
            const b = a.getBoundingClientRect(), p = n.parentElement.getBoundingClientRect();
            ust(n.data, { left: b.left, right: Math.min(b.right, p.right), top: b.top, bottom: n.parentElement.matches('h1,h2') ? p.bottom : b.bottom });
          }
          for (const e of kap.querySelectorAll('svg,select')) if (e.checkVisibility()) ust(e.id || 'simge', e.getBoundingClientRect());
          return out;
        }, g));
      }
      await page.setViewportSize({ width: 360, height: 700 });
      if (!(await isaretler(page)).some(x => x.includes(yazi))) l.push('yazı yok');
      await page.evaluate(AXE);
      l.push(...await page.evaluate(async () => (await window.axe.run({ include: ['.cevs,.cevc,.cevn,#cev'] }, { runOnly: ['wcag2a', 'wcag2aa'], preload: false })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')))));
      if (l.length) bulgu[ekran] = l;
      await context.setOffline(false);
    }
    expect(bulgu).toEqual({});
  });
}

test.describe('girişten önce', () => {
  test.use({ state: {} });
  test('giriş ve gizlilik sayfasında da görünür, dört dilde sığar', async ({ page, context }) => {
    await gercekYazi(page);
    await page.goto('/');
    for (const [dil, yazi] of [['tr', 'Çevrimdışı'], ['en', 'Offline'], ['de', 'Offline'], ['bs', 'Bez interneta']]) {
      await page.evaluate(d => localStorage.setItem('y-dil', d), dil);
      for (const yol of ['/', '/gizlilik.html']) {
        await page.goto(yol);
        await page.evaluate(() => document.fonts.ready);
        if (yol === '/') await expect(page.locator('#auth')).toBeVisible();
        await yok(page);
        const once = await yerler(page);
        await context.setOffline(true);
        await biri(page, new RegExp(`^cevs: ${yazi}$`)).toBe(true);
        expect(await yerler(page)).toEqual(once);
        await page.setViewportSize({ width: 320, height: 700 });
        expect((await page.evaluate(olc)).tasan, `${dil} ${yol}`).toEqual([]);
        await kaydir(page, 99999);
        await biri(page, new RegExp(`^cev: ${yazi}$`)).toBe(true);
        await context.setOffline(false);
        await yok(page);
        await page.setViewportSize({ width: 360, height: 700 });
      }
    }
  });
});
