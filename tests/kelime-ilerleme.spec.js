// Y Kelime › İlerleme: seviyelere göre öğrenilen, en çok yanılınan kelimeler ve oradan açılan ekranlardan geri dönüş.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de', BS = DOC + '/dil/bs';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const state = (de, ek = {}) => ({ user: RECEP, docs: Object.assign({ [DOC]: { v: 1, t: 1, cfg: '{"d":"de","l":0,"a":0}', s: { '2026-12-24': 3 } }, [DE]: Object.assign({ t: 1 }, de) }, ek) });
const G = '2026-12-01', T = '2027-02-01';
const seviye = page => page.locator('#kwISV .kwk').evaluateAll(l => l.map(x => [x.querySelector('b').textContent, x.querySelector('small').textContent, [...x.querySelectorAll('i span')].map(s => s.style.width).join(' ')]));
const yanlis = page => page.locator('#kwIZ .kwr').evaluateAll(l => l.map(x => [x.querySelector('b').textContent, x.querySelector('small').textContent]));
const say = page => page.locator('#kwIDL b').evaluateAll(l => l.map(x => +x.textContent));
/* En çok yanılınanlar kapalı başlığın altında */
const ac = async page => { await page.click('#kwIZW summary'); await expect(page.locator('#kwIZ')).toBeVisible(); };
const belge = (page, d) => page.evaluate(d => db.waitForPendingWrites().then(() => window.__fb.docs[d]), d);

test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('dolu hesap', () => {
  // a, e: temel; am: bir üst seviye; w: kendi kelimeleri. Yanlış sayısı 4. öğe
  const i = { a1: [5, T, G, 4], a2: [4, T, G, 1], a3: [7, T, ''], e1: [1, '2026-12-25', G, 6], e2: [3, '2026-12-25', G, 4], e3: [2, '2026-12-25', G, 2], e4: [1, '2026-12-25', G], am1: [6, T, G, 3], am2: [1, '2026-12-25', G], kw1: [1, '2026-12-25', G, 9], silinmis: [1, '2026-12-25', G, 30] };
  const k = { kw1: { w: 'der <b>Zug</b>', m: 'tren & vagon', t: 1 }, kw2: { w: 'der Koffer', m: 'bavul', t: 2 } };
  test.use({ state: state({ i: J(i), k: J(k), n: J({ e1: 'eski not' }) }, { [BS]: { t: 1, i: J({ a5: [1, '2026-12-25', G, 50] }) } }) });

  test('seviyeler ayrı sayılır; ana ekrandaki "Öğrenilen" ile tutar', async ({ page }) => {
    await page.goto('/#kelime');
    const ogr = +await page.locator('#kwSay b').first().textContent();
    await page.getByRole('link', { name: 'Ayrıntılar' }).click();
    await expect(page.getByRole('heading', { name: 'İlerleme', exact: true })).toBeVisible();
    // 38 temel, 12 üst seviye konu, yirmişer kelime; tek kelime de çubukta görünür (%1)
    expect(await seviye(page)).toEqual([['Temel seviye', '3 / 760 öğrenildi', '1% 1% 1%'], ['Bir üst seviye', '1 / 240 öğrenildi', '1% 0% 1%'], ['Kelimelerim', '0 / 2 öğrenildi', '0% 0% 50%']]);
    const [iyice, yeni, ogreniliyor] = await say(page);
    expect([ogr, yeni + iyice]).toEqual([4, 4]);
    expect(ogreniliyor).toBe(6);
    // Çubuktaki rengin aynısı yazının yanında: koyudan açığa
    const renk = l => l.evaluateAll(x => x.map(e => [getComputedStyle(e).backgroundColor, getComputedStyle(e).opacity].join(' ')));
    const r = await renk(page.locator('#kwISV .kwk:first-child i span'));
    expect(new Set(r).size).toBe(3);
    expect(await renk(page.locator('#kwIDL i'))).toEqual(r);
    // Seçili seviye ayarı bu ekranın sayılarını değiştirmez
    await page.evaluate(d => window.__fb.put(d, { cfg: '{"d":"de","v":2}' }, true), DOC);
    await page.waitForFunction(() => KWC.v === 2);
    expect((await seviye(page)).map(x => x[1])).toEqual(['3 / 760 öğrenildi', '1 / 240 öğrenildi', '0 / 2 öğrenildi']);
  });

  test('en çok yanılınan beş kelime: sıra, öğrenilmiş olanlar, silinmiş ve başka dildeki kelimeler', async ({ page }) => {
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIZ .kwr')).toHaveCount(5);
    const w = await page.evaluate(() => ['e1', 'e2'].map(id => kwHaz('de').find(x => x.id === id).w));
    // Kapalıyken ilk üçü başlıkta yazar
    await expect(page.locator('#kwIZ')).toBeHidden();
    await expect(page.locator('#kwIZO')).toHaveText(`der <b>Zug</b>, ${w.join(', ')}…`);
    await expect(page.locator('#kwILO')).toHaveText('Almanca 4, Boşnakça 0');
    await ac(page);
    // Eşitlikte henüz öğrenilmemiş olan önce; bir kez yanılınan listeye girmez; altıncı görünmez
    expect(await yanlis(page)).toEqual([['der <b>Zug</b>', '9 yanlış'], [w[0], '6 yanlış'], [w[1], '4 yanlış'],
      ['hallo', '4 yanlış✓ Öğrenildi'], [await page.evaluate(() => kwHaz('de').find(x => x.id === 'am1').w), '3 yanlış✓ Öğrenildi']]);
    await expect(page.locator('#kwIZ .kwr').first()).toContainText('tren & vagon');
    // "Zorlandıkların" öğrenilmemişleri sayar: kw1, e1, e2, e3
    await expect(page.locator('#kwIZT')).toHaveText('Zorlandıkların (4)');
    // Başka cihazda öğrenilince ekran kendiliğinden yenilenir
    await page.evaluate(d => window.__fb.put(d, { i: { e1: '[4,"2027-02-01","2026-12-01",6]' } }, true), DE);
    await expect(page.locator('#kwIZT')).toHaveText('Zorlandıkların (3)');
    expect((await yanlis(page))[1][1]).toBe('6 yanlış✓ Öğrenildi');
  });

  test('zorlandıkların buradan açılır; Geri İlerleme\'ye, ana ekrandan açılınca ana ekrana döner', async ({ page }) => {
    await page.goto('/#kelime');
    await page.getByRole('link', { name: 'Ayrıntılar' }).click();
    await ac(page);
    await page.click('#kwIZT');
    await expect(page.locator('#kwKT')).toHaveText('Zorlandıkların');
    await expect(page.locator('#kwKL .kwr')).toHaveCount(4);
    // Kelimeden önce listeye, listeden İlerleme'ye
    await page.locator('#kwKL [data-kwn="e1"]').click();
    await expect(page.locator('#v-kwnot')).toBeVisible();
    await page.click('#kwBack');
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    // Liste açıkken sayfa yeniden yüklenirse de
    await page.reload();
    await expect(page.locator('#kwKT')).toHaveText('Zorlandıkların');
    await page.click('#kwBack');
    await expect(page.locator('#v-kwilerle')).toBeVisible();
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
    // Ana ekrandan açılan konu ana ekrana döner
    await page.locator('#kwL [data-kwk="zor"]').click();
    await expect(page.locator('#kwKT')).toHaveText('Zorlandıkların');
    await page.reload();
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
    await page.click('#kwBack');
    await expect(page.locator('#home')).toBeVisible();
  });

  test('listeden çalışınca önce listeye, sonra İlerleme\'ye dönülür', async ({ page }) => {
    await page.goto('/#kwilerle');
    await ac(page);
    await page.click('#kwIZT');
    await page.click('#kwKGo');
    await expect(page.locator('#kwC .kwc')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#v-kwkonu')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#v-kwilerle')).toBeVisible();
    // Telefonun geri tuşuyla dönülünce açık konu unutulur: kelimeden de İlerleme'ye dönülür
    await expect(page.locator('#kwIZ')).toBeVisible(); // bölüm açık bırakıldığı gibi
    await page.locator('#kwIZ [data-kwn="e1"]').click();
    await expect(page.locator('#kwNVaz')).toHaveAttribute('href', '#kwilerle');
    await page.click('#kwNVaz');
    await expect(page.locator('#v-kwilerle')).toBeVisible();
  });

  test('hazır kelimeye not yazınca İlerleme\'ye dönülür, öbür kayıtlar durur', async ({ page }) => {
    await page.goto('/#kwilerle');
    await ac(page);
    await page.locator('#kwIZ [data-kwn="e1"]').click();
    await expect(page.locator('#kwNN')).toHaveValue('eski not');
    // Y arkadayken telefon sayfayı kapatsa da kelime ve dönüş yeri kalır
    await page.reload();
    await expect(page.locator('#kwNN')).toHaveValue('eski not');
    await expect(page.locator('#kwBack')).toHaveAttribute('href', '#kwilerle');
    await page.waitForFunction(() => !taslakBek); // taslak gelene kadar form kilitli
    await page.fill('#kwNN', 'yeni not');
    await page.locator('#kwNF2 [type=submit]').click();
    await expect(page.locator('#v-kwilerle')).toBeVisible();
    const b = await belge(page, DE);
    expect(b.n).toEqual(J({ e1: 'yeni not' }));
    expect(b.i).toEqual(J(i));
    expect(b.k).toEqual(J(k));
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
  });

  test('kendi kelimesi forma götürür; kaydedince ve silince İlerleme\'ye dönülür', async ({ page }) => {
    await page.goto('/#kwilerle');
    await ac(page);
    await page.locator('#kwIZ [data-kwe="kw1"]').click();
    await expect(page.locator('#kwFT')).toHaveText('Kelimeyi düzenle');
    await expect(page.locator('#kwFW')).toHaveValue('der <b>Zug</b>');
    await page.fill('#kwFW', 'der Zug');
    await page.locator('#kwFF [type=submit]').click();
    await expect(page.locator('#v-kwilerle')).toBeVisible();
    expect((await yanlis(page))[0]).toEqual(['der Zug', '9 yanlış']);
    await page.locator('#kwIZ [data-kwe="kw1"]').click();
    await page.click('#kwFDel');
    await expect(page.locator('#v-kwilerle')).toBeVisible();
    expect((await yanlis(page))[0][1]).toBe('6 yanlış');
    await expect(page.locator('#kwIZT')).toHaveText('Zorlandıkların (3)');
    const b = await belge(page, DE);
    expect(Object.keys(b.k)).toEqual(['kw2']);
    expect(Object.keys(b.i).sort()).toEqual(Object.keys(i).filter(x => x !== 'kw1').sort());
    // Geri alınca yanlış sayısı da geri gelir
    await page.click('#undo button');
    await expect(page.locator('#kwIZT')).toHaveText('Zorlandıkların (4)');
    expect((await yanlis(page))[0]).toEqual(['der Zug', '9 yanlış']);
  });

  test('yarım kalan kelime formu geri gelince de İlerleme\'ye dönülür', async ({ page }) => {
    await page.goto('/#kwilerle');
    await ac(page);
    await page.locator('#kwIZ [data-kwe="kw1"]').click();
    await page.fill('#kwFM', 'yarım anlam');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.reload();
    await expect(page.locator('#kwFM')).toHaveValue('yarım anlam');
    await expect(page.locator('#kwBack')).toHaveAttribute('href', '#kwilerle');
    await expect(page.locator('#kwFVaz')).toHaveAttribute('href', '#kwilerle');
  });
});

test.describe('hepsi öğrenilmiş', () => {
  test.use({ state: state({ i: J({ e1: [4, T, G, 5], e2: [1, '2026-12-25', G, 1] }) }) });
  test('liste durur, "Zorlandıkların" düğmesi gizlenir; kendi kelimesi yoksa satırı da yok', async ({ page }) => {
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIZ .kwr')).toHaveCount(1);
    await expect(page.locator('#kwIZO')).not.toContainText('…');
    await expect(page.locator('#kwILW')).toBeHidden();
    await ac(page);
    await expect(page.locator('#kwIZT')).toBeHidden();
    expect((await seviye(page)).map(x => x.slice(0, 2))).toEqual([['Temel seviye', '1 / 760 öğrenildi'], ['Bir üst seviye', '240 kelime']]);
  });
});

test.describe('yeni başlayan', () => {
  test.use({ state: state({}) });
  test('yanılma kartı yok, seviyeler kelime sayısını yazar', async ({ page }) => {
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIK')).toBeVisible();
    await expect(page.locator('#kwIA')).toBeHidden();
    expect(await seviye(page)).toEqual([['Temel seviye', '760 kelime', ''], ['Bir üst seviye', '240 kelime', '']]);
    expect(await page.locator('#kwITL b').allTextContents()).toEqual(['0', '0', '0', '0', '0', '0', '0']);
  });
});
