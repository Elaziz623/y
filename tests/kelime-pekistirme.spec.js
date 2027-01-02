// Y Kelime: çalışmanın sonundaki pekiştirme (cümle kurma, eşleştirme) ve kelimeye yazılan hatırlatma notu.
const { test, expect } = require('./fixtures');
const { gercekYazi } = require('../scripts/ekran-tara');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const oku = (page, yol, a) => page.evaluate(([d, k]) => Object.fromEntries(Object.entries((window.__fb.docs[d] || {})[k] || {}).filter(([, v]) => v).map(([k, v]) => [k, typeof v === 'string' ? JSON.parse(v) : v])), [yol, a]);
const yazildi = page => page.evaluate(() => db.waitForPendingWrites());
const devam = page => page.click('[data-kwt=devam]');
// 2. kutudaki kelimeler: hepsi "karşılığı hangisi" diye sorulur (dinleme kapalı)
const DURUM = Object.fromEntries(['e1', 'e2', 'e3', 'e4', 'e5', 'e6'].map(id => [id, [2, '2026-12-25', '2026-12-01']]));
const belge = (cfg, i, ek) => ({ [DOC]: { v: 1, t: 1, cfg: JSON.stringify(Object.assign({ d: 'de', y: 5, l: 0 }, cfg)), s: { '2026-12-25': 6 } }, [DE]: Object.assign({ t: 1, i: J(i) }, ek) });

test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

const basla = async page => { await page.click('#kwGo'); await expect(page.locator('#kwC .kwc')).toBeVisible(); };
/* Tekrar sorularını yanıtlar; yanlis: ilk seferde yanlış cevaplanacak kelimeler */
async function sorular(page, yanlis = []) {
  const kalan = new Set(yanlis);
  await page.evaluate(() => { kwO.q = kwO.q.filter(k => !k.tanit); kwO.n = kwO.q.length; });
  while (await page.evaluate(() => kwO.q.length)) {
    const [d, id] = await page.evaluate(() => [kwO.sik.indexOf(kwDogruSik(kwO.tur, kwO.q[0].x)), kwO.q[0].x.id]);
    await page.click(`[data-kwc="${kalan.delete(id) ? (d + 1) % 4 : d}"]`);
    await devam(page);
  }
}
/* Cümleyi örnekteki sırayla (ya da tersinden) kurar */
async function kur(page, ters) {
  const s = await page.evaluate(() => kwO.cum.s);
  for (const i of ters ? s.map((_, i) => i).reverse() : s.map((_, i) => i)) await page.click(`#kwCP [data-kwcp="${i}"]`);
  return s.join(' ');
}
async function esle(page) {
  for (const id of await page.locator('[data-kwes][data-kwtr=w]').evaluateAll(l => l.map(b => b.dataset.kwes))) for (const t of ['w', 'm']) await page.click(`[data-kwes="${id}"][data-kwtr=${t}]`);
}

test('her hazır dilde kelimelerin yarısından çoğunun cümlesi kurulabilir, parçalar birleşince cümlenin aynısı çıkar', async ({ page }) => {
  await page.goto('/#ana');
  await page.evaluate(() => Promise.all(Object.keys(KW_EK).map(kwDilYukle)));
  const s = await page.evaluate(() => KW_DIL.map(([d]) => {
    KWC = { d };
    const l = kwHaz(d), u = l.filter(x => { const n = kwCumPar(x).length; return n > 3 && n < 9; });
    return [d, u.length / l.length > 0.5, l.every(x => kwCumPar(x).join(' ') === x.o && kwCumPar(x).every(p => /[\p{L}\p{N}]/u.test(p)))];
  }));
  expect(s).toEqual(['de', 'en', 'fr', 'es', 'it', 'bs', 'pt', 'nl', 'sv', 'pl'].map(d => [d, true, true]));
});

test.describe('pekiştirme', () => {
  test.use({ state: { user: RECEP, docs: belge({}, DURUM) } });

  test('sorular bitince iki cümle ve bir eşleştirme gelir; tekrar aralığını değiştirmez, bugünün sayısına girer', async ({ page }) => {
    await page.goto('/#kelime');
    await basla(page);
    await sorular(page, ['e3']);
    // Yanlış bilinen kelimenin cümlesi önce gelir
    await expect(page.locator('#kwPrT')).toHaveText('Pekiştirme');
    expect(await page.evaluate(() => kwO.cum.x.id)).toBe('e3');
    const once = await page.evaluate(() => JSON.stringify(kwDurumlar()));
    await expect(page.locator('[data-kwt=kontrol]')).toBeDisabled();
    // Yanlış konan parça dokununca geri döner
    await page.click('#kwCP [data-kwcp="1"]');
    await expect(page.locator('#kwCP [data-kwcp="1"]')).toBeDisabled();
    await page.click('#kwCC [data-kwcg="1"]');
    await expect(page.locator('#kwCC button')).toHaveCount(0);
    await expect(page.locator('#kwCP [data-kwcp="1"]')).toBeEnabled();
    const c = await kur(page);
    await page.click('[data-kwt=kontrol]');
    await expect(page.locator('.kwg b').first()).toHaveText('Doğru');
    await expect(page.locator('.kwg .kwo')).toHaveText(c);
    await devam(page);
    // Farklı sıra "yanlış" sayılmaz: başka sıra da doğru olabilir
    await kur(page, true);
    await page.click('[data-kwt=kontrol]');
    await expect(page.locator('.kwg b').first()).toHaveText('Örnekteki sıra farklı');
    await devam(page);
    await expect(page.locator('.kwes button')).toHaveCount(10);
    expect(await page.locator('[data-kwtr=w]').evaluateAll(l => l.some(b => b.dataset.kwes === 'e3'))).toBe(true);
    // Yanlış eş: ikisi de açık kalır
    const [a, b] = await page.locator('[data-kwtr=w]').evaluateAll(l => l.map(x => x.dataset.kwes));
    await page.click(`[data-kwes="${a}"][data-kwtr=w]`);
    await page.click(`[data-kwes="${b}"][data-kwtr=m]`);
    await expect(page.locator('#kwES')).toHaveText('Eşleşmedi, yeniden dene');
    await expect(page.locator('.kwes button:disabled')).toHaveCount(0);
    // Aynı yandan ikinci dokunuş seçimi değiştirir
    await page.click(`[data-kwes="${a}"][data-kwtr=w]`);
    await page.click(`[data-kwes="${b}"][data-kwtr=w]`);
    await expect(page.locator('.kwes [aria-pressed=true]')).toHaveCount(1);
    await page.click(`[data-kwes="${b}"][data-kwtr=w]`);
    await expect(page.locator('.kwes [aria-pressed=true]')).toHaveCount(0);
    await esle(page);
    await expect(page.locator('.kwg b')).toHaveText('Hepsi eşleşti');
    expect(await page.evaluate(() => JSON.stringify(kwDurumlar()))).toBe(once);
    await devam(page);
    await expect(page.locator('.kwm')).toHaveText('5 / 6 kelimeyi ilk seferde bildin.');
    await expect(page.locator('#kwPrW')).toBeHidden();
    await yazildi(page);
    // 6 kelime + yanlışın tekrarı + 3 alıştırma; önceden 6 vardı
    expect(await oku(page, DOC, 's')).toEqual({ '2026-12-25': 16 });
    expect(await oku(page, DE, 'i')).toEqual(Object.assign(Object.fromEntries(Object.keys(DURUM).map(id => [id, [3, '2027-01-01', '2026-12-01']])), { e3: [1, '2026-12-26', '2026-12-01', 1] }));
  });

  test('atlanınca sonuç gelir; ayardan kapatılınca hiç sorulmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await basla(page);
    await sorular(page);
    await page.click('[data-kwt=atla]');
    await expect(page.locator('.kwm')).toHaveText('6 / 6 kelimeyi ilk seferde bildin.');
    await page.click('[data-kwt=kapat]');
    await page.locator('#v-kelime details summary').click();
    await expect(page.locator('#kwPek')).toBeChecked();
    await page.uncheck('#kwPek');
    await yazildi(page);
    expect(JSON.parse(await page.evaluate(d => window.__fb.docs[d].cfg, DOC))).toEqual({ d: 'de', y: 5, l: 0, a: 0 });
    await page.evaluate(() => { for (const id of ['e1', 'e2', 'e3', 'e4', 'e5']) KWD.de.i[id] = [2, '2026-12-25', '2026-12-01']; });
    await basla(page);
    await sorular(page);
    await expect(page.locator('.kwm')).toHaveText('5 / 5 kelimeyi ilk seferde bildin.');
    await page.click('[data-kwt=kapat]');
    await page.check('#kwPek');
    await yazildi(page);
    expect(JSON.parse(await page.evaluate(d => window.__fb.docs[d].cfg, DOC))).toEqual({ d: 'de', y: 5, l: 0 });
  });

  test('ayarlardaki üç onay kutusu aynı boyda ve hizada; iki satıra taşan yazı altındaki açıklamaya yapışmaz', async ({ page }) => {
    await gercekYazi(page);
    await page.goto('/#kelime');
    await page.locator('#v-kelime details summary').click();
    await page.evaluate(() => document.fonts.ready);
    for (const g of [320, 360, 390]) {
      await page.setViewportSize({ width: g, height: 800 });
      const s = await page.evaluate(() => {
        const yazi = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects(); };
        const l = ['kwOto', 'kwDin', 'kwPek'].map(id => { const k = $(id).getBoundingClientRect(), y = [...yazi($(id).parentElement.lastChild)]; return { kutu: [k.left, k.width, k.height], sol: y[0].left, satir: y.length, alt: y[y.length - 1].bottom }; });
        return { l, bosluk: yazi(document.querySelector('#v-kelime .aclb .tknote'))[0].top - l[2].alt };
      });
      expect(s.l[2].satir, g + ' px: uzun yazı iki satır').toBeGreaterThan(1);
      for (const k of s.l) { expect(k.kutu.slice(1), g + ' px').toEqual([22, 22]); expect([k.kutu[0], k.sol], g + ' px').toEqual([s.l[0].kutu[0], s.l[0].sol]); }
      expect(s.bosluk, g + ' px').toBeGreaterThanOrEqual(8);
    }
  });

  test('pekiştirme sırasında çıkılınca cevaplar kaydedilmiş olur', async ({ page }) => {
    await page.goto('/#kelime');
    await basla(page);
    await sorular(page);
    await kur(page);
    await page.click('[data-kwt=kontrol]');
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
    await yazildi(page);
    expect(await oku(page, DOC, 's')).toEqual({ '2026-12-25': 13 });
    expect((await oku(page, DE, 'i')).e6).toEqual([3, '2027-01-01', '2026-12-01']);
  });
});

test.describe('kısa çalışma', () => {
  test.use({ state: { user: RECEP, docs: belge({}, Object.fromEntries(Object.entries(DURUM).slice(0, 3))) } });
  test('dörtten az kelime çalışılınca pekiştirme gelmez', async ({ page }) => {
    await page.goto('/#kelime');
    await basla(page);
    await sorular(page);
    await expect(page.locator('.kwm')).toHaveText('3 / 3 kelimeyi ilk seferde bildin.');
  });
});

test.describe('hatırlatma notu', () => {
  test.use({ state: { user: RECEP, docs: belge({ a: 0 }, DURUM, { k: J({ w1: { w: 'der Zug', m: 'katar', t: 1 }, w2: { w: 'das Rad', m: 'teker', t: 2 } }), n: J({ e2: 'eski not', w1: 'zug <b>zug</b>' }) }) } });
  const E2 = '#kwKL [data-kwn=e2]';
  const konu = async page => { await page.goto('/#kelime'); await page.click('#kwL [data-kwk=e]'); };

  test('hazır kelimeye konudan not yazılır, listede görünür, boş kaydedilince silinir; başka hiçbir şey değişmez', async ({ page }) => {
    await konu(page);
    await expect(page.locator(E2)).toContainText('eski not');
    await page.click('#kwKL [data-kwn=e1]');
    await expect(page.locator('#kwNC h2')).toHaveText('das Brot');
    await expect(page.locator('#kwNC')).toContainText('Öğreniliyor · Tekrar zamanı geldi');
    await expect(page.locator('#kwNC .kwo')).toBeVisible();
    await page.fill('#kwNN', '  Brot:   bir ot  ');
    await page.click('#kwNF2 button[type=submit]');
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    await expect(page.locator('#kwKL [data-kwn=e1] .kwnt')).toHaveText('Brot: bir ot');
    await yazildi(page);
    expect(await oku(page, DE, 'n')).toEqual({ e1: 'Brot: bir ot', e2: 'eski not', w1: 'zug <b>zug</b>' });
    await page.click(E2);
    await expect(page.locator('#kwNN')).toHaveValue('eski not');
    await page.fill('#kwNN', '');
    await page.click('#kwNF2 button[type=submit]');
    await expect(page.locator(E2 + ' .kwnt')).toHaveCount(0);
    await yazildi(page);
    expect(await oku(page, DE, 'n')).toEqual({ e1: 'Brot: bir ot', w1: 'zug <b>zug</b>' });
    expect(await oku(page, DE, 'i')).toEqual(DURUM);
    expect(Object.keys(await oku(page, DE, 'k'))).toEqual(['w1', 'w2']);
  });

  test('yanlış cevaptan sonra kartın içinde yazılır; kaydetmeden Devam\'a basınca da kaybolmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await basla(page);
    const x = await page.evaluate(() => { kwO.q = [{ x: kwHaz('de').find(y => y.id === 'e1') }, { x: kwHaz('de').find(y => y.id === 'e2') }]; kwSor(); return kwO.sik.indexOf('das Brot'); });
    // Soruda not görünmez
    await expect(page.locator('.kwnk')).toHaveCount(0);
    await page.click(`[data-kwc="${(x + 1) % 4}"]`);
    await page.click('[data-kwt=not]');
    await expect(page.locator('#kwNI')).toBeFocused();
    await page.fill('#kwNI', 'Brot: bir ot');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg .kwnt')).toHaveText('Brot: bir ot');
    await page.click('[data-kwt=not]');
    await page.fill('#kwNI', 'başka');
    await page.click('[data-kwt=notvaz]');
    await expect(page.locator('.kwg .kwnt')).toHaveText('Brot: bir ot');
    await page.click('[data-kwt=not]');
    await page.fill('#kwNI', 'Brot: bir otla ekmek');
    await devam(page);
    await yazildi(page);
    expect((await oku(page, DE, 'n')).e1).toBe('Brot: bir otla ekmek');
    // Doğru bilinen kelimede de var olan not görünür
    await page.click(`[data-kwc="${await page.evaluate(() => kwO.sik.indexOf(kwO.q[0].x.w))}"]`);
    await expect(page.locator('.kwg b').first()).toHaveText('Doğru');
    await expect(page.locator('.kwg .kwnt')).toHaveText('eski not');
  });

  test('not yazarken Y arkaya geçerse ya da ekrandan çıkılırsa not kaydedilir, vazgeçince eskisi döner', async ({ page }) => {
    const ac = async () => { await page.evaluate(() => { kwO.q = [{ x: kwHaz('de').find(y => y.id === 'e2') }]; kwSor(); kwCevap(false, 0); }); await page.click('[data-kwt=not]'); };
    const gizle = v => page.evaluate(h => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await page.goto('/#kelime');
    await basla(page);
    await ac();
    await page.fill('#kwNI', 'yarım');
    await gizle(true);
    await yazildi(page);
    expect((await oku(page, DE, 'n')).e2).toBe('yarım');
    await gizle(false);
    await expect(page.locator('#kwNI')).toHaveValue('yarım');
    await page.click('[data-kwt=notvaz]');
    await yazildi(page);
    expect((await oku(page, DE, 'n')).e2).toBe('eski not');
    await ac();
    await page.fill('#kwNI', 'geri çıktım');
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
    await yazildi(page);
    expect((await oku(page, DE, 'n')).e2).toBe('geri çıktım');
  });

  test('kendi kelimende formda; silip geri alınca not da döner; topluca eklemeye geçerken not kaybolmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('#kwL [data-kwk=ben]');
    // Yazılan metin HTML sayılmaz
    await expect(page.locator('#kwKL [data-kwe=w1] .kwnt')).toHaveText('zug <b>zug</b>');
    await page.click('#kwKL [data-kwe=w1]');
    await expect(page.locator('#kwFN')).toHaveValue('zug <b>zug</b>');
    await page.click('#kwFDel');
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    expect(await oku(page, DE, 'n')).toEqual({ e2: 'eski not' });
    await page.click('#undoB');
    await yazildi(page);
    expect(await oku(page, DE, 'n')).toEqual({ e2: 'eski not', w1: 'zug <b>zug</b>' });
    await page.click('#kwKEk');
    await page.fill('#kwFW', 'die Tür');
    await page.fill('#kwFM', 'kapı');
    await page.fill('#kwFN', 'tür tür');
    await page.click('#kwFTop');
    await expect(page.locator('#kwFE')).toHaveText('Notun kaybolmasın: önce bu kelimeyi kaydet.');
    await page.click('#kwFYn button');
    await expect(page.locator('#kwFN')).toHaveValue('');
    await yazildi(page);
    expect(Object.values(await oku(page, DE, 'n'))).toContain('tür tür');
    await page.click('#undoB');
    await yazildi(page);
    expect(await oku(page, DE, 'n')).toEqual({ e2: 'eski not', w1: 'zug <b>zug</b>' });
  });

  test('yer dolunca yeni not yazılmaz ve nedeni söylenir, var olan düzenlenir', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    await page.evaluate(() => { for (let i = 0; i < 498; i++) KWD.de.n['z' + i] = 'x'; });
    await page.click('#kwL [data-kwk=e]');
    await page.click('#kwKL [data-kwn=e3]');
    await page.fill('#kwNN', 'sığmaz');
    await page.click('#kwNF2 button[type=submit]');
    await expect(page.locator('#kwNE')).toHaveText('Notlar için ayrılan yer doldu. Kullanmadığın notlardan birkaçını sil.');
    await expect(page.locator('#v-kwnot')).toBeVisible();
    await page.goBack();
    await page.click(E2);
    await page.fill('#kwNN', 'yeni hali');
    await page.click('#kwNF2 button[type=submit]');
    await expect(page.locator(E2 + ' .kwnt')).toHaveText('yeni hali');
  });

  test('kelime sayfası yeniden yüklenince açık kalır, yazılan geri gelir; bulunamayan kelimede ekran boş kalmaz', async ({ page }) => {
    await konu(page);
    await page.click('#kwKL [data-kwn=e1]');
    await page.fill('#kwNN', 'yarım kaldı');
    await page.reload();
    await expect(page.locator('#kwNC h2')).toHaveText('das Brot');
    await expect(page.locator('#kwNN')).toHaveValue('yarım kaldı');
    await page.click('#kwBack');
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    await expect(page.locator('#kwKT')).toHaveText('Yiyecekler');
    await page.evaluate(() => { kwN = 'yok1'; sessionStorage.setItem('y-kwn', 'yok1'); location.hash = 'kwnot'; });
    await expect(page.locator('#kwNY')).toHaveText('Kelime bulunamadı.');
  });

  test('zorlandığın kendi kelimene listeden not yazınca aynı listeye dönülür', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    await page.evaluate(() => window.__fb.put('users/u-recep/apps/kelime/dil/de', { i: { w2: '[1,"2026-12-26","2026-12-01",3]' } }, true));
    await page.click('#kwL [data-kwk=zor]');
    for (const is of [() => page.click('#kwFF button[type=submit]'), () => page.click('#kwFVaz'), () => page.click('#kwBack')]) {
      await page.click('#kwKL [data-kwe=w2]');
      await expect(page.locator('#kwFW')).toHaveValue('das Rad');
      await is();
      await expect(page.locator('#kwKT')).toHaveText('Zorlandıkların');
      await expect(page.locator('#v-kwkonu')).toBeVisible();
      await page.clock.runFor(500); // çift dokunma koruması
    }
  });

  test('başka cihazda değişen not, burada dokunulmadan kaydedilince ya da vazgeçilince ezilmez', async ({ page }) => {
    const uzak = v => page.evaluate(x => window.__fb.put('users/u-recep/apps/kelime/dil/de', { n: x }, true), Object.fromEntries(Object.entries(v).map(([k, s]) => [k, JSON.stringify(s)])));
    await konu(page);
    // Kelime sayfası: yazılmadıysa kutu yenilenir, yazılmışsa yazılan durur
    await page.click(E2);
    await uzak({ e2: 'tabletten' });
    await expect(page.locator('#kwNN')).toHaveValue('tabletten');
    await page.click('#kwNF2 button[type=submit]');
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    await page.click('#kwKL [data-kwn=e4]');
    await page.fill('#kwNN', 'telefondan');
    await uzak({ e4: 'tabletten' });
    await expect(page.locator('#kwNN')).toHaveValue('telefondan');
    await page.click('#kwBack');
    // Kendi kelimenin formu
    await page.click('#kwBack');
    await page.click('#kwL [data-kwk=ben]');
    await page.click('#kwKL [data-kwe=w2]');
    await uzak({ w2: 'tabletten' });
    await page.fill('#kwFM', 'çark');
    await page.click('#kwFF button[type=submit]');
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    // Çalışma kartı: değiştirmeden Vazgeç, sonra değiştirmeden Devam
    await page.click('#kwBack');
    await basla(page);
    for (const dugme of ['notvaz', 'devam']) {
      await page.evaluate(() => { kwO.q = [{ x: kwHaz('de').find(y => y.id === 'e2') }]; kwSor(); kwCevap(false, 0); });
      await page.click('[data-kwt=not]');
      await uzak({ e2: dugme });
      await page.click(`[data-kwt=${dugme}]`);
      await yazildi(page);
      expect((await oku(page, DE, 'n')).e2).toBe(dugme);
    }
    expect(await oku(page, DE, 'n')).toEqual({ e2: 'devam', e4: 'tabletten', w1: 'zug <b>zug</b>', w2: 'tabletten' });
  });

  test('yer dolmuşken yazılan not, ekrandan çıkılırsa uyarıda görünür', async ({ page }) => {
    await page.goto('/#kelime');
    await basla(page);
    await page.evaluate(() => { for (let i = 0; i < 498; i++) KWD.de.n['z' + i] = 'x'; kwO.q = [{ x: kwHaz('de').find(y => y.id === 'e1') }]; kwSor(); kwCevap(false, 0); });
    await page.click('[data-kwt=not]');
    await page.fill('#kwNI', 'uzun uzun düşündüm');
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
    await expect(page.locator('#tkToast')).toContainText('uzun uzun düşündüm');
    expect(await page.evaluate(() => kwNot('e1'))).toBe('');
  });
});
