// Y Kelime › bütün kelimelerde arama: kelimede ve anlamda, sıra, bulunan kelimeden geri dönüş, bulunamayanı ekleme.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const G = '2026-12-01', T = '2027-02-01';
const k = { kw1: { w: 'der <b>Tischler</b>', m: 'marangoz & usta', t: 1 }, kw2: { w: 'der Feierabend', m: 'paydos', t: 2 } };
const DOCS = { [DOC]: { v: 1, t: 1, cfg: '{"d":"de"}', s: { '2026-12-24': 3 } }, [DE]: { t: 1, k: J(k), i: J({ a1: [5, T, G], a2: [1, T, G], kw1: [2, T, G] }), n: J({ a2: 'sabah <i>notu</i>' }) } };
const satir = page => page.locator('#kwAL .kwr').evaluateAll(l => l.map(x => [x.querySelector('.kwrb b').textContent, x.querySelector('.kwrb span').textContent, x.querySelector('small').textContent]));
const bul = (page, q) => page.evaluate(q => kwAraBul(q).map(x => x.w), q);

test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });

test.describe('Almanca', () => {
  test.use({ state: { user: RECEP, docs: DOCS } });

  test('ana ekrandan açılır, imleç kutuda; hazır ve kendi kelimeleri, kelimede de anlamda da bulunur; veriye dokunmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await page.getByRole('link', { name: 'Kelime ara' }).click();
    await expect(page.locator('#v-kwara')).toBeVisible();
    await expect(page.locator('#kwAQ')).toBeFocused();
    await expect(page.locator('#kwAra')).toBeHidden();
    await expect(page.locator('#kwAL')).toBeHidden();
    await expect(page.locator('#kwAEk')).toBeHidden();
    await expect(page.locator('#kwAS')).toHaveText('Kelimeyi ya da anlamını yaz; kendi eklediklerin de bulunur.');
    const once = await page.evaluate(() => JSON.stringify(window.__fb.docs));
    // Tam uyan önce; kendi kelimesindeki HTML yazı olarak görünür
    await page.fill('#kwAQ', 'TISCH');
    expect(await satir(page)).toEqual([['der Tisch', 'masa', 'Yeni'], ['der <b>Tischler</b>', 'marangoz & usta', 'Öğreniliyor']]);
    await expect(page.locator('#kwAS')).toHaveText('2 kelime');
    await page.fill('#kwAQ', 'merhaba');
    expect(await satir(page)).toEqual([['hallo', 'merhaba', 'Öğrenildi']]);
    await page.fill('#kwAQ', 'günaydın');
    await expect(page.locator('#kwAL .kwnt')).toHaveText('sabah <i>notu</i>');
    // Klavyedeki "Ara" klavyeyi kapatır, ekrandan çıkmaz
    await page.press('#kwAQ', 'Enter');
    await expect(page.locator('#kwAQ')).not.toBeFocused();
    await expect(page.locator('#kwAL .kwr')).toHaveCount(1);
    // Çok sonuçta ilk 50; boşluk aranmaz
    await page.fill('#kwAQ', 'e');
    await expect(page.locator('#kwAL .kwr')).toHaveCount(50);
    await expect(page.locator('#kwAS')).toHaveText(/^\d{3} kelimeden ilk 50 tanesi\. Birkaç harf daha yaz\.$/);
    await page.fill('#kwAQ', '   ');
    await expect(page.locator('#kwAL')).toBeHidden();
    await expect(page.locator('#kwAEk')).toBeHidden();
    expect(await page.evaluate(() => JSON.stringify(window.__fb.docs))).toBe(once);
  });

  test('bulunan kelimeden dönünce aranan ve kaldığı yer durur; ana ekrandan yeniden açılınca boştur', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/#kelime');
    await page.click('#kwAra');
    await page.fill('#kwAQ', 'ge');
    const b = page.locator('#kwAL .kwrb').nth(20), ad = await b.locator('b').textContent();
    await b.scrollIntoViewIfNeeded();
    await b.click();
    await expect(page.locator('#kwNC h2')).toHaveText(ad);
    expect(await page.locator('#kwNVaz').getAttribute('href')).toBe('#kwara');
    await page.click('#kwBack');
    await expect(page.locator('#v-kwara')).toBeVisible();
    await expect(page.locator('#kwAQ')).toHaveValue('ge');
    await expect(page.locator('#kwAQ')).not.toBeFocused();
    await expect(b).toBeInViewport();
    // Not kaydedince de aramaya döner, not listede görünür
    await b.click();
    await page.fill('#kwNN', 'aklımda');
    await page.locator('#kwNF2 [type=submit]').click();
    await expect(page.locator('#v-kwara')).toBeVisible();
    await expect(page.locator('#kwAL .kwnt')).toHaveText('aklımda');
    // Kelime açıkken telefon sayfayı yeniden yüklerse de
    await b.click();
    await expect(page.locator('#v-kwnot')).toBeVisible();
    await page.reload();
    await expect(page.locator('#kwNC h2')).toHaveText(ad);
    await page.click('#kwBack');
    await expect(page.locator('#kwAQ')).toHaveValue('ge');
    await expect(page.locator('#kwAL .kwr')).toHaveCount(50);
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
    await page.click('#kwAra');
    await expect(page.locator('#kwAQ')).toHaveValue('');
    await expect(page.locator('#kwAQ')).toBeFocused();
    await expect(page.locator('#kwAL')).toBeHidden();
  });

  test('kendi kelimesi formunu açar; silince aramaya döner, geri alınca yeniden bulunur', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('#kwAra');
    await page.fill('#kwAQ', 'paydos');
    await page.locator('#kwAL .kwr', { hasText: 'der Feierabend' }).locator('.kwrb').click();
    await expect(page.locator('#kwFW')).toHaveValue('der Feierabend');
    await page.click('#kwFDel');
    await expect(page.locator('#v-kwara')).toBeVisible();
    await expect(page.locator('#kwAL')).not.toContainText('der Feierabend');
    await page.getByRole('button', { name: 'Geri al' }).click();
    await expect(page.locator('#kwAL')).toContainText('der Feierabend');
  });

  test('bulunamayan kelime forma taşınır; kaydedince aramada bulunur, öbür kayıtlar durur', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('#kwAra');
    await page.fill('#kwAQ', ' das  Eichhörnchen ');
    await expect(page.locator('#kwAS')).toHaveText('Bu aramaya uyan kelime yok.');
    await page.click('#kwAEk');
    await expect(page.locator('#kwFW')).toHaveValue('das Eichhörnchen');
    await expect(page.locator('#kwFA [data-kwa=das]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#kwFM')).toBeFocused();
    await page.fill('#kwFM', 'sincap');
    await page.locator('#kwFF [type=submit]').first().click();
    await expect(page.locator('#v-kwara')).toBeVisible();
    await expect.poll(() => satir(page)).toEqual([['das Eichhörnchen', 'sincap', 'Yeni']]);
    await expect(page.locator('#kwAEk')).toBeHidden();
    const d = await page.evaluate(d => db.waitForPendingWrites().then(() => window.__fb.docs[d]), DE);
    expect([Object.keys(d.k).length, d.k.kw1, d.k.kw2, d.i, d.n]).toEqual([3, JSON.stringify(k.kw1), JSON.stringify(k.kw2), DOCS[DE].i, DOCS[DE].n]);
    // Vazgeçilen yazı sonraki yeni kelimeye kalmaz
    await page.fill('#kwAQ', 'xyzq');
    await page.click('#kwAEk');
    await expect(page.locator('#kwFW')).toHaveValue('xyzq');
    await page.click('#kwFVaz');
    await page.click('#kwBack');
    await page.click('#kwAdd');
    await expect(page.locator('#kwFT')).toHaveText('Yeni kelime');
    await expect(page.locator('#kwFW')).toHaveValue('');
  });

  test('sıra: tam uyan, kelime olarak geçen, öyle başlayan, ortasında geçen; aksan, ae, tanımlık ve parantez', async ({ page }) => {
    await page.goto('/#kwara');
    await page.waitForFunction(() => kwVar());
    expect((await bul(page, 'tür'))[0]).toBe('die Tür');
    expect((await bul(page, 'TUER'))[0]).toBe('die Tür');
    expect((await bul(page, 'neu')).slice(0, 2)).toEqual(['neu', 'neun']);
    expect((await bul(page, 'bauer'))).toEqual(['der Bauer']);
    expect((await bul(page, 'güzel'))[0]).toBe('schön');
    expect((await bul(page, 'GUZEL'))[0]).toBe('schön');
    expect((await bul(page, 'İYİ')).slice(0, 2)).toEqual(['gut', 'gute Nacht']);
    for (const q of ['sıra', 'kuyruk', 'kuyruk (sıra)', 'kuyruk (sı']) expect(await bul(page, q), q).toContain('die Schlange');
    expect(await bul(page, 'kampanya')).toEqual(['das Angebot']);
    for (const q of ['email', 'e-mail', 'E Mail']) expect(await bul(page, q), q).toEqual(['die E-Mail']);
    expect(await bul(page, 'bahn')).toContain('die Autobahn');
    // Tanımlık: yanlış olsa da bulunur, yazılınca ona uyan önde; tek başına "de" yazınca "der …"ler en sonda
    expect((await bul(page, 'das hund'))[0]).toBe('der Hund');
    expect((await bul(page, 'der ti'))[0]).toBe('der Tisch');
    const de = await bul(page, 'de'), ilk = de.findIndex(w => /^der /.test(w) && !/^der (De|.*[ -]de)/i.test(w));
    expect(de.indexOf('denken')).toBeLessThan(de.length - 150);
    expect(ilk).toBeGreaterThan(0);
    expect(de.slice(-150).every(w => /^der /.test(w))).toBe(true);
    // İki harfte kelimenin ortasına bakılmaz
    expect(await bul(page, 'at')).not.toContain('die Natur');
    for (const q of ['(', '*', '.', "'", ',', 'xyzq']) expect(await bul(page, q), q).toEqual([]);
    // Kendi kelimesini ae ile yazmış olan, ä ile arayınca da bulur (ve tersi)
    await page.evaluate(d => window.__fb.put(d, { k: { kw3: JSON.stringify({ w: 'das Maerchenbuch', m: 'peri kitabı', t: 3 }) } }, true), DE);
    await page.waitForFunction(() => kwBen().length === 3);
    for (const q of ['Märchenbuch', 'das Märch', 'maerchenbuch', 'marchen', 'peri kit']) expect(await bul(page, q), q).toEqual(['das Maerchenbuch']);
    // Örnek cümlede geçen kelime sayılmaz
    expect(await bul(page, 'masa')).toEqual(['der Tisch']);
  });

  test('sürüm değişirken: önceki sürümün sakladığı dönüş ekranı okunur', async ({ page }) => {
    await page.goto('/#kelime');
    expect(await page.evaluate(() => [true, '1', 'kwilerle', 'kwara', '', null, undefined, false].map(kwUstOku))).toEqual(['kwilerle', 'kwilerle', 'kwilerle', 'kwara', '', '', '', '']);
  });
});

for (const [dil, d, l] of [
  ['en', 'fr', [['to go', 'aller'], ['go', 'aller'], ["l'eau", "l'eau"], ['ete', "l'été"], ['Table', 'la table']]],
  ['de', 'bs', [['der Hund', 'pas'], ['hund', 'pas'], ['Tuer', 'vrata'], ['dj', 'djed'], ['cekanje', 'red (za čekanje)']]],
  ['de', 'de', [['kapı', 'die Tür'], ['tür', 'die Tür']]], // uygulamanın dili çalışılıyorsa anlam Türkçe
  ['tr', 'pt', [['ev', 'a casa'], ['CASA', 'a casa'], ['nao', 'não']]]
]) test.describe(`uygulama ${dil}, çalışılan ${d}`, () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: JSON.stringify({ d }) } } } });
  test('ilk sonuç', async ({ page }) => {
    await page.addInitScript(x => localStorage.setItem('y-dil', x), dil);
    await page.goto('/#kwara');
    await page.waitForFunction(() => kwVar());
    expect(await page.evaluate(l => l.map(q => (kwAraBul(q)[0] || {}).w), l.map(x => x[0]))).toEqual(l.map(x => x[1]));
  });
});
