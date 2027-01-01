// Y Kelime: hazır kelimelerin bütünlüğü, dil seçimi, çalışma (yeni, yanlış, tekrar), soru türleri, yazarak cevap, kendi kelimeleri, konu, seri.
const { test, expect } = require('./fixtures');
const fs = require('fs');
const path = require('path');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const oku = (page, yol, a) => page.evaluate(([d, k]) => Object.fromEntries(Object.entries((window.__fb.docs[d] || {})[k] || {}).filter(([, v]) => v).map(([k, v]) => [k, typeof v === 'string' ? JSON.parse(v) : v])), [yol, a]);
const { HEPSI, EK, KONU, KSIRA } = new Function(fs.readFileSync(path.join(__dirname, '..', 'apps/kelime/kelimeler.js'), 'utf8') + ';return {HEPSI:KW_DIL,EK:KW_EK,KONU:KW_KONU,KSIRA:KW_KSIRA}')();
const DIL = HEPSI.filter(x => !(x[0] in EK)); // kendi dosyasındaki diller: tests/kelime-diller.spec.js
const SOZ = Object.fromEntries(KONU.flatMap(([, , t]) => t.split('\n').map(s => s.split('|'))).flatMap(p => [[p[1], p[0]], [p[0], p[1]]]));
const devam = page => page.click('[data-kwt=devam]');

test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('hazır kelimeler: her satır bütün dillerde dolu, aynı dilde tekrar yok, ilk kelimelerin kimliği değişmedi', () => {
  const gor = new Set(), sorun = [];
  for (const [k, ad, t] of KONU) {
    expect(k + ad).toMatch(/^[a-z]\S/);
    t.split('\n').forEach((s, i) => {
      const p = s.split('|');
      if (p.length !== DIL.length + 1 || p.some(x => !x || x !== x.trim())) sorun.push(k + (i + 1) + ': ' + s);
      // Virgülden sonrası ayrı bir cevap sayılır (kwParca); tanımlıkla başlayan satır isim olmalı, yoksa "hangi tanımlık" diye sorulur
      if (p.slice(1).some(x => /[,;]/.test(x))) sorun.push('virgül: ' + s);
      if (/^(der|die|das) (?!\p{Lu})/u.test(p[1])) sorun.push('isim değil: ' + p[1]);
      if (!/^(der|die|das) /.test(p[1]) && [3, 4, 5].some(j => /^(l[aeo]s? |l'|el |il |i |gli )/.test(p[j])) && p[3] !== 'les deux') sorun.push('isim değil: ' + s);
      p.forEach((x, j) => { const a = j + x.toLowerCase(); if (gor.has(a)) sorun.push('iki kez: ' + x); gor.add(a); });
    });
  }
  expect(sorun).toEqual([]);
  // İlerleme satır sırasıyla saklanır: konuların sırası, boyu ve uçları kaymamalı (sona eklemek serbest)
  expect(KONU.map(x => x[0]).join(' ')).toMatch(/^a b c d e f g h i j k l m n o p q r s t u v w x y z aa ab ac ad ae af ag ah ai aj ak al am an ao ap aq ar as at au av aw ax/);
  // Ekrandaki sıra her konuyu bir kez içerir
  expect(KSIRA.map(x => x && x[0]).sort()).toEqual(KONU.map(x => x[0]).sort());
  for (const [k, , t] of KONU) expect(t.split('\n').length, k).toBeGreaterThanOrEqual(20);
  expect(KONU.map(([, , t]) => t.split('\n')[0].split('|')[0]).slice(0, 4)).toEqual(['merhaba', 'bir', 'pazartesi', 'anne']);
  expect(KONU.map(([, , t]) => t.split('\n')[0].split('|')[0]).slice(18, 26)).toEqual(['ocak (ay)', 'on üç', 'spor', 'cep telefonu', 'avukat', 'genç', 'bavul', 'portakal']);
  expect(KONU.map(([, , t]) => t.split('\n')[19].split('|')[0]).slice(0, 4)).toEqual(['iyi şanslar', 'birinci', 'asla', 'düğün']);
  // Bir üst seviye: am–ax
  expect(KONU.filter(x => x[3] === 2).map(x => x[0]).join(' ')).toBe('am an ao ap aq ar as at au av aw ax');
  expect(KONU.filter(x => x[3] === 2).map(([, , t]) => t.split('\n')[0].split('|')[0])).toEqual(['kendine iyi bak', 'bence', 'hazırlamak', 'kiralamak', 'banka', 'egzersiz yapmak', 'iklim', 'hükümet', 'sabırlı', 'yemek tarifi', 'sipariş etmek', 'fırsat']);
});

test('örnek cümleler: her hazır kelimenin cümlesi var, bütün dillerde dolu ve kısa; Almanca cümlede kelime geçer', () => {
  const { CD, C } = new Function(fs.readFileSync(path.join(__dirname, '..', 'apps/kelime/cumleler.js'), 'utf8') + ';return {CD:KW_CUM_DIL,C:KW_CUM}')();
  const sorun = [], sade = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  expect(Object.keys(C)).toEqual(KONU.map(x => x[0]));
  for (const [k, , t] of KONU) {
    const w = t.split('\n'), c = C[k].split('\n');
    expect(c.length, k).toBe(w.length);
    c.forEach((s, i) => {
      const p = s.split('|'), de = w[i].split('|')[1];
      if (p.length !== CD.length || p.some(x => !x || x !== x.trim() || x.length > 80)) sorun.push(k + (i + 1) + ': ' + s);
      // Fiil çekimlenir (können → kann): kelimenin başı yeter
      const parca = sade(de).split(/[^\p{L}]+/u).filter(x => x && !['der', 'die', 'das', 'sich'].includes(x));
      if (de !== 'können' && !parca.some(x => sade(p[1]).includes(x.slice(0, Math.max(3, x.length - 2))))) sorun.push(de + ' yok: ' + p[1]);
    });
  }
  expect(CD).toEqual(['tr', 'de', 'en', 'bs', 'fr', 'es', 'it']);
  expect(sorun).toEqual([]);
});

test.describe('ilk açılış', () => {
  test.use({ state: { user: RECEP, docs: {} } });

  test('dil seçilir, yeni kelimeler çalışılır, doğrular yarına planlanır', async ({ page }) => {
    await page.goto('/#ana');
    await page.click('.tile >> text=Y Kelime');
    await page.click('[data-kwd=de]');
    await expect(page.locator('#kwBT')).toHaveText('10 yeni kelime');
    expect(await page.evaluate(d => window.__fb.docs[d].cfg, DOC)).toBe('{"d":"de"}');
    await page.click('#kwGo');
    await expect(page.locator('.kwc')).toBeVisible();
    let tanit = 0;
    for (let i = 0; i < 40 && !await page.locator('[data-kwt=kapat],[data-kwt=atla]').count(); i++) {
      if (await page.locator('[data-kwt=ogren]').count()) { tanit++; await page.click('[data-kwt=ogren]'); continue; }
      await expect(page.locator('[data-kwc]')).toHaveCount(4);
      const w = await page.locator('.kwc h2').textContent();
      await page.locator('[data-kwc]').getByText(SOZ[w], { exact: true }).click();
      await expect(page.locator('.kwg b').first()).toHaveText('Doğru');
      await devam(page);
    }
    // Sonda pekiştirme gelir (tests/kelime-pekistirme.spec.js); burada atlanır
    await expect(page.locator('#kwPrT')).toHaveText('Pekiştirme');
    await page.click('[data-kwt=atla]');
    expect(tanit).toBe(10);
    await expect(page.locator('.kwm')).toHaveText('10 / 10 kelimeyi ilk seferde bildin.');
    const i = await oku(page, DE, 'i');
    expect(Object.keys(i).length).toBe(10);
    expect(i.a1).toEqual([1, '2026-12-26', '2026-12-25']);
    expect(await oku(page, DOC, 's')).toEqual({ '2026-12-25': 10, 'b2026-12-25': 1 });
    // Kart başına değil, 5 cevapta bir yazılır: dil seçimi + 2 yazma
    expect(await page.evaluate(() => window.__fb.calls.batches)).toBe(3);
    await page.click('[data-kwt=kapat]');
    await expect(page.locator('#kwBT')).toHaveText('Bugünlük tamam. İstersen biraz daha çalış.');
    await expect(page.locator('#kwSay b').nth(1)).toHaveText('1');
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('Bugünlük tamam');
  });

  test('hazır kelimede örnek cümle ve çevirisi bütün dillerde görünür', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('[data-kwd=de]');
    await page.click('#kwGo');
    await expect(page.locator('.kwc .kwo')).toHaveText('Hallo, ich bin Emma.');
    await expect(page.locator('.kwc .kwor .mute')).toHaveText('Merhaba, ben Emma.');
    for (const w of ['hallo', 'guten Morgen', 'guten Abend']) { await expect(page.locator('.kwc h2')).toHaveText(w); await page.click('[data-kwt=ogren]'); }
    // Soruda cümle ipucu verir, cevaptan sonra gelir
    await expect(page.locator('.kwo')).toHaveCount(0);
    await page.locator('[data-kwc]').first().click();
    await expect(page.locator('.kwg .kwo')).toHaveText('Hallo, ich bin Emma.');
    await page.click('#kwBack');
    await page.selectOption('#kwDil', 'fr');
    await page.click('#kwGo');
    await expect(page.locator('.kwc h2')).toHaveText('salut');
    await expect(page.locator('.kwc .kwo')).toHaveText('Salut, je suis Emma.');
    await expect(page.locator('.kwc .kwor .mute')).toHaveText('Merhaba, ben Emma.');
  });

  test('dil seçilmeden çalışma ekranı açılırsa takılmaz', async ({ page }) => {
    await page.goto('/#kwcalis');
    await expect(page.locator('#kwC')).toHaveText('Önce bir dil seç.');
  });

  test('zaten bilinen kelime sorulmaz; hepsi bilinince gün sayıları silinmez', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('[data-kwd=en]');
    await page.evaluate(d => window.__fb.put(d, { s: { '2026-12-24': 7 } }, true), DOC);
    await page.click('#kwGo');
    for (let i = 0; i < 10; i++) await page.click('[data-kwt=bil]');
    await expect(page.locator('.kwm')).toHaveText('10 kelime biliniyor sayıldı.');
    expect((await oku(page, DOC + '/dil/en', 'i')).a1).toEqual([7, '2027-04-24', '']);
    expect(await oku(page, DOC, 's')).toEqual({ '2026-12-24': 7 });
  });
});

test.describe('tekrar', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 1, t: 1, cfg: '{"d":"de","y":5}', s: { '2026-12-23': 4, '2026-12-24': 9, '2024-11-01': 3 } },
    [DE]: { t: 1, i: J({ k13: [4, '2026-12-20', '2026-12-01'], k14: [3, '2026-12-21', '2026-12-01'], d1: [2, '2026-12-22', '2026-12-01'], a1: [1, '2026-12-23', '2026-12-01'], a2: [5, '2027-01-20', '2026-12-01'], bozuk: 'x' }), k: J({ w1: { w: 'der <b>Zug</b>', m: 'katar', t: 1 } }) }
  } } });

  test('soru türü kutuya göre: yaz, tanımlık, karşılık, anlam; yanlış 1. kutuya döner ve yeniden sorulur', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwBT')).toHaveText('4 tekrar, 5 yeni kelime');
    await expect(page.locator('#kwSay b').nth(1)).toHaveText('2');
    await page.click('#kwGo');
    // 4. kutu: yazarak (tanımlıksız ve küçük harfle de olur)
    await expect(page.locator('.kwq')).toHaveText('köpek');
    await page.fill('#kwYI', 'hund');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toContainText('Doğru');
    await expect(page.locator('.kwg')).toContainText('der Hund');
    await devam(page);
    // 3. kutu: Almanca isimde tanımlık
    await expect(page.locator('.kwc h2')).toHaveText('… Katze');
    await page.locator('[data-kwc]').getByText('der', { exact: true }).click();
    await expect(page.locator('[data-kwc].yan')).toHaveText('der');
    await expect(page.locator('[data-kwc].dog')).toHaveText('die');
    await devam(page);
    // 2. kutu: Türkçeden karşılığı
    await expect(page.locator('.kwq')).toHaveText('anne');
    await page.locator('[data-kwc]').getByText('die Mutter', { exact: true }).click();
    await devam(page);
    // 1. kutu: anlamı
    await expect(page.locator('.kwc h2')).toHaveText('hallo');
    await page.locator('[data-kwc]').getByText('merhaba', { exact: true }).click();
    // Çıkınca bekleyen cevaplar yazılır
    await page.click('#kwBack');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const i = await oku(page, DE, 'i').catch(() => null);
    expect(i).toMatchObject({ k13: [5, '2027-01-24', '2026-12-01'], k14: [1, '2026-12-26', '2026-12-01', 1], d1: [3, '2027-01-01', '2026-12-01'], a1: [2, '2026-12-28', '2026-12-01'] });
    // 400 günden eski gün silinir
    expect(await oku(page, DOC, 's')).toEqual({ '2026-12-23': 4, '2026-12-24': 9, '2026-12-25': 4 });
  });

  test('yazarak: yanlış tanımlık yanlıştır, "Yine de doğru say" ilerletir', async ({ page }) => {
    await page.goto('/#kwcalis');
    await page.fill('#kwYI', 'das Hund');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toContainText('Yanlış');
    await page.click('[data-kwt=say]');
    await expect(page.locator('.kwc h2')).toHaveText('… Katze');
    await expect(page.locator('#kwPrT')).toHaveText('1 / 9');
    await page.click('#kwBack');
    await expect.poll(async () => (await oku(page, DE, 'i')).k13).toEqual([5, '2027-01-24', '2026-12-01']);
    expect((await oku(page, DOC, 's'))['2026-12-25']).toBe(1);
  });

  test('yazarak: küçük yazım hatası doğru sayılır ve gösterilir, başka kelime ya da yanlış ek sayılmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => {
      const d = (dil, c, w) => { KWC = { d: dil }; return kwYakinMi(c, w); };
      return [d('de', 'die Kartofel', 'die Kartoffel'), d('de', 'Kartofffel', 'die Kartoffel'), d('de', 'Katroffel', 'die Kartoffel'), d('fr', 'venderdi', 'vendredi'),
        d('de', 'Kaltoffel', 'die Kartoffel'), d('es', 'la padre', 'la madre'), d('fr', 'la grand-père', 'la grand-mère'), d('de', 'die Kirsche', 'die Kirche'), d('de', 'leben', 'lieben'), d('de', 'schrieben', 'schreiben'), d('fr', 'le poison', 'le poisson'), d('it', 'il capello', 'il cappello'), d('en', 'diner', 'dinner'),
        d('de', 'der Kartofel', 'die Kartoffel'), d('de', 'Butter', 'die Mutter'), d('de', 'Hnud', 'der Hund'), d('de', 'Kartoffeln', 'die Kartoffel'), d('es', 'hermana', 'el hermano'), d('de', 'Katrofel', 'die Kartoffel'), d('de', '', 'der Hund')];
    });
    expect(s).toEqual([true, true, true, true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false]);
  });

  test('yazım hatası doğru sayılınca "Yanlış say" 1. kutuya döndürür', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ k13: [4, '2027-02-01', '2026-12-01'], e8: [4, '2026-12-19', '2026-12-01'] })]);
    await page.click('#kwGo');
    await page.fill('#kwYI', 'Katroffel');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toContainText('küçük bir yazım hatası');
    await expect(page.locator('.kwg')).toContainText('Senin cevabın: Katroffel');
    await page.click('[data-kwt=yansay]');
    await expect(page.locator('#kwPrT')).toContainText('0 / ');
    await page.click('#kwBack');
    await expect.poll(async () => (await oku(page, DE, 'i')).e8).toEqual([1, '2026-12-26', '2026-12-01', 1]);
    expect((await oku(page, DOC, 's'))['2026-12-25']).toBe(1);
  });

  test('özel harf düğmeleri: imlecin yerine yazar, tanımlıktan sonra büyük harf, cevaptan sonra gizlenir', async ({ page }) => {
    await page.goto('/#kwform');
    await page.fill('#kwFW', 'der pfel');
    await page.evaluate(() => document.getElementById('kwFW').setSelectionRange(4, 4));
    await page.click('#kwFH [data-kwh="ä"]');
    await expect(page.locator('#kwFW')).toHaveValue('der Äpfel');
    await expect(page.locator('#kwFW')).toBeFocused();
    await page.click('#kwFH [data-kwh="ß"]');
    await expect(page.locator('#kwFW')).toHaveValue('der Äßpfel');
    await page.goto('/#kwcalis');
    await expect(page.locator('#kwYF [data-kwh]')).toHaveCount(4);
    await page.fill('#kwYI', 'H');
    await page.click('#kwYF [data-kwh="ü"]');
    await expect(page.locator('#kwYI')).toHaveValue('Hü');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toContainText('Senin cevabın: Hü');
    await expect(page.locator('#kwYF .kwh')).toBeHidden();
  });

  test('sesli okuma ayarı: kapalıyken susar, açıkken kart ve cevap okunur; ayar saklanır', async ({ page }) => {
    await page.addInitScript(() => { window.__ses = []; speechSynthesis.getVoices = () => [{ lang: 'de-DE', localService: true }]; speechSynthesis.speak = u => window.__ses.push(u.text); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; });
    await page.goto('/#kelime');
    await page.click('#kwGo');
    await expect(page.locator('.kwq')).toHaveText('köpek');
    await page.fill('#kwYI', 'hund');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toBeVisible();
    expect(await page.evaluate(() => window.__ses)).toEqual([]);
    await page.click('#kwBack');
    await page.click('#kwDolu .acl summary');
    await page.check('#kwOto');
    expect(JSON.parse(await page.evaluate(d => window.__fb.docs[d].cfg, DOC))).toEqual({ d: 'de', y: 5, o: 1 });
    await page.click('#kwGo');
    // Sorunun cevabı kart açılınca okunmaz, cevaptan sonra okunur
    await expect(page.locator('.kwc h2')).toHaveText('… Katze');
    expect(await page.evaluate(() => window.__ses)).toEqual([]);
    await page.locator('[data-kwc]').getByText('die', { exact: true }).click();
    expect(await page.evaluate(() => window.__ses)).toEqual(['die Katze']);
  });

  test.describe('dinleme sorusu', () => {
    const SES = () => { window.__ses = []; speechSynthesis.getVoices = () => [{ lang: 'de-DE', localService: !window.__netSes }]; speechSynthesis.speak = u => window.__ses.push([u.text, u.rate]); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; };
    // Kutu + kimliğin son harfi çiftse dinleme: e8 (4) yazarak, d2 (2) anlamını seçerek
    const I = J({ e8: [4, '2026-12-01', '2026-11-01'], d2: [2, '2026-12-02', '2026-11-01'] });
    const hazirla = async (page, cfg) => {
      await page.goto('/#kelime');
      await expect(page.locator('#kwDolu')).toBeVisible();
      await page.evaluate(([d, i, m, c]) => { window.__fb.put(d, { i }, true); if (c) window.__fb.put(m, { cfg: c }, true); }, [DE, I, DOC, cfg]);
      await page.click('#kwGo');
    };

    test('duyduğunu yazar, sonra duyduğunun anlamını seçer; kelime cevaptan önce görünmez, ses dokununca çalar', async ({ page }) => {
      await page.addInitScript(SES);
      await hazirla(page);
      await expect(page.locator('.kwc')).toContainText('Duyduğun kelimeyi yaz');
      expect(await page.locator('#kwC').innerText()).not.toMatch(/Kartoffel/i);
      expect(await page.evaluate(() => window.__ses)).toEqual([]);
      await page.click('.kwdn .btn');
      await page.click('.kwdn .ghost');
      expect(await page.evaluate(() => window.__ses)).toEqual([['die Kartoffel', 0.9], ['die Kartoffel', 0.55]]);
      await expect(page.locator('#kwYI')).toBeFocused();
      await page.fill('#kwYI', 'kartoffel');
      await page.keyboard.press('Enter');
      await expect(page.locator('.kwg')).toContainText('die Kartoffel');
      await expect(page.locator('[data-kwt=sus]')).toBeHidden();
      await devam(page);
      await expect(page.locator('.kwc')).toContainText('Duyduğun kelimenin anlamı hangisi?');
      expect(await page.locator('#kwC').innerText()).not.toContain('Vater');
      await page.locator('[data-kwc]').getByText('baba', { exact: true }).click();
      await expect(page.locator('.kwg')).toContainText('der Vater');
      await page.click('#kwBack');
      await expect.poll(async () => { const i = await oku(page, DE, 'i'); return [i.e8[0], i.d2[0]]; }).toEqual([5, 3]);
    });

    test('"Şu an dinleyemiyorum" bu çalışmada yazılı soruya döner ve kendiliğinden okumayı da susturur, cevap sayılmaz', async ({ page }) => {
      await page.addInitScript(SES);
      await hazirla(page, '{"d":"de","y":5,"o":1}');
      await expect(page.locator('.kwdn')).toBeVisible();
      expect(await page.evaluate(() => window.__ses.splice(0))).toEqual([['die Kartoffel', 0.9]]);
      await page.click('[data-kwt=sus]');
      await expect(page.locator('.kwq')).toHaveText('patates');
      await expect(page.locator('#kwPrT')).toContainText('0 / ');
      await page.fill('#kwYI', 'Kartoffel');
      await page.keyboard.press('Enter');
      await devam(page);
      await expect(page.locator('.kwq')).toHaveText('baba');
      await expect(page.locator('.kwdn')).toHaveCount(0);
      expect(await page.evaluate(() => window.__ses)).toEqual([]);
      expect(await page.evaluate(() => ['die Bahn / der Zug', 'der/die Angestellte'].map(kwIlk))).toEqual(['die Bahn', 'der/die Angestellte']);
    });

    test('ses yoksa, internetsizken ses internetteyse ya da ayar kapalıysa sorulmaz; ayar saklanır', async ({ page }) => {
      await page.addInitScript(SES);
      await hazirla(page, '{"d":"de","y":5,"l":0}');
      await expect(page.locator('.kwq')).toHaveText('patates');
      await page.click('#kwBack');
      await page.click('#kwDolu .acl summary');
      await expect(page.locator('#kwDin')).not.toBeChecked();
      await page.check('#kwDin');
      expect(JSON.parse(await page.evaluate(d => window.__fb.docs[d].cfg, DOC))).toEqual({ d: 'de', y: 5 });
      await page.uncheck('#kwDin');
      expect(JSON.parse(await page.evaluate(d => window.__fb.docs[d].cfg, DOC))).toEqual({ d: 'de', y: 5, l: 0 });
      await page.check('#kwDin');
      const sor = () => page.evaluate(() => { kwO = { sus: false }; const r = kwDinMi({ x: kwHaz('de').find(x => x.id === 'e8') }); kwO = null; return r; });
      expect(await sor()).toBe(true);
      await page.evaluate(() => { window.__netSes = true; });
      expect(await sor()).toBe(true);
      await page.evaluate(() => { Object.defineProperty(navigator, 'onLine', { value: false, configurable: true }); });
      expect(await sor()).toBe(false);
      await page.evaluate(() => { speechSynthesis.getVoices = () => [{ lang: 'tr-TR', localService: true }]; });
      expect(await sor()).toBe(false);
    });
  });

  test('cümlede boşluk: 3. kutuda şıklı, sonra yazarak; kelime sorudan önce görünmez, cevapta tam cümle gelir', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    // n2 schlecht (3): sıfat, tanımlık sorusu yok; o1 wer (4): 4 + "1" (49) = 53, 53 % 4 = 1
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ n2: [3, '2026-12-02', '2026-11-01'], o1: [4, '2026-12-01', '2026-11-01'] })]);
    await page.click('#kwGo');
    const [wer, kotu] = await page.evaluate(() => ['o1', 'n2'].map(id => { const x = kwHaz('de').find(y => y.id === id); return { b: kwBosluk(x), o: x.o, c: x.c }; }));
    await expect(page.locator('.kwc')).toContainText('Boşluğa gelen kelimeyi yaz');
    await expect(page.locator('.kwbl')).toHaveText(wer.b[0] + wer.b[2]);
    await expect(page.locator('.kwc')).toContainText(wer.c);
    await expect(page.locator('.kwc .kwm')).toHaveText('kim');
    await page.fill('#kwYI', 'wer');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toContainText('Doğru');
    await expect(page.locator('.kwg .kwo')).toHaveText(wer.o);
    await devam(page);
    await expect(page.locator('.kwc')).toContainText('Boşluğa hangisi gelir?');
    await expect(page.locator('.kwbl')).toHaveText(kotu.b[0] + kotu.b[2]);
    await expect(page.locator('[data-kwc]')).toHaveCount(4);
    await page.locator('[data-kwc]').getByText('schlecht', { exact: true }).click();
    await expect(page.locator('[data-kwc].dog')).toHaveText('schlecht');
    await page.click('#kwBack');
    await expect.poll(async () => { const i = await oku(page, DE, 'i'); return [i.o1, i.n2]; }).toEqual([[5, '2027-01-24', '2026-11-01'], [4, '2027-01-08', '2026-11-01']]);
  });

  test('cümlede boşluk: kelimenin çekimsiz hali tam bir kez geçerse sorulur, tanımlık boşluğa girmez', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => {
      const d = (dil, w, o) => { KWC = { d: dil }; return kwBosluk({ w, o }); };
      return [d('de', 'der Hund', 'Der Hund schläft.'), d('de', 'der Hund', 'Die Hunde schlafen.'), d('de', 'gut', 'Gut, sehr gut!'), d('fr', "l'eau", "Je bois de l'eau."), d('en', 'to go', 'I have to go now.'), d('de', 'ja', 'Jana sagt ja.'),
        d('bs', 'šest', 'Imam šest godina.'), d('de', 'das Auto / der Wagen', 'Mein Auto ist rot.'), d('de', 'hallo', 'Hallo!'), d('de', 'der Hund', ''), d('es', '¿Cómo estás?', 'Hola, ¿cómo estás?')];
    });
    expect(s).toEqual([['Der ', 'Hund', ' schläft.'], null, null, ["Je bois de l'", 'eau', '.'], ['I have to ', 'go', ' now.'], ['Jana sagt ', 'ja', '.'],
      ['Imam ', 'šest', ' godina.'], ['Mein ', 'Auto', ' ist rot.'], null, null, ['Hola, ', '¿cómo estás?', '']]);
  });

  test('zorlandıkların: iki kez yanlış bilinen listeye girer, zamanı gelmeden de çalışılır, öğrenilince çıkar; eski kayıt sayılmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    await expect(page.locator('[data-kwk=zor]')).toHaveCount(0);
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ a3: [1, '2026-12-26', '2026-12-01', 1], a4: [1, '2026-12-26', '2026-12-01', 3], a5: [4, '2027-01-20', '2026-12-01', 5], a6: [1, '2026-12-26', '2026-12-01', 'x'] })]);
    await expect(page.locator('#kwL [data-kwk]').first()).toHaveText('Zorlandıkların1 kelime');
    // a3 bir kez daha yanlış: listeye girer
    await page.evaluate(() => { kwO = { dil: 'de' }; kwIsle({ x: { id: 'a3' } }, false, kwDur('a3'), true); kwO = null; kwYaz(); });
    expect((await oku(page, DE, 'i')).a3).toEqual([1, '2026-12-26', '2026-12-01', 2]);
    await page.click('[data-kwk=zor]');
    await expect(page.locator('#kwKT')).toHaveText('Zorlandıkların');
    await expect(page.locator('#kwKL .kwr b')).toHaveText(['gute Nacht', 'guten Abend']);
    await expect(page.locator('#kwKHep')).toBeHidden();
    await page.click('#kwKGo');
    await expect(page.locator('#kwPrT')).toHaveText('0 / 2');
    // Zamanı gelmemiş kelimeyi bilmek ilerletmez, sayısı da korunur
    await page.locator('[data-kwc]').getByText(SOZ[await page.locator('.kwc h2').textContent()], { exact: true }).click();
    await devam(page);
    await page.click('#kwBack');
    await expect.poll(async () => (await oku(page, DOC, 's'))['2026-12-25']).toBe(2);
    expect(await oku(page, DE, 'i')).toMatchObject({ a3: [1, '2026-12-26', '2026-12-01', 2], a4: [1, '2026-12-26', '2026-12-01', 3] });
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ a3: [4, '2027-01-20', '2026-12-01', 2], a4: [4, '2027-01-20', '2026-12-01', 3] })]);
    await expect(page.locator('#kwKZor')).toHaveText('Şu an zorlandığın kelime yok.');
    await expect(page.locator('#kwKGo')).toBeHidden();
  });

  test('cevap karşılaştırma: aksan, ae/ä, noktalama ve birkaç karşılık', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => {
      const d = (dil, c, w) => { KWC = { d: dil }; return kwDogruMu(c, w); };
      return [d('de', 'Haehnchen', 'das Hähnchen'), d('de', 'DAS HÄHNCHEN', 'das Hähnchen'), d('de', 'strasse', 'die Straße'), d('de', 'Wagen', 'das Auto / der Wagen'), d('de', 'wie gehts', "Wie geht's?"),
        d('fr', 'eau', "l'eau"), d('fr', "l’eau", "l'eau"), d('fr', 'le voiture', 'la voiture'), d('bs', 'dovidjenja', 'doviđenja'), d('bs', 'sto', 'sto (namještaj)'), d('en', 'go', 'to go'), d('es', 'manana', 'mañana'), d('it', 'gli occhiali', 'gli occhiali'), d('de', '', 'der Hund'), d('de', 'der', 'der Hund'), d('de', 'Katze', 'der Hund'),
        d('de', 'sich freuen', '(sich) freuen'), d('de', 'freuen', '(sich) freuen'), d('de', 'hallo', '(hallo)'), d('de', 'war', 'sein (ist, war)'), d('en', 'e-mail', 'email'), d('de', 'Email', 'die E-Mail'), d('fr', 'dix sept', 'dix-sept'), d('en', 'percent', 'per cent / percent')];
    });
    expect(s).toEqual([true, true, true, true, true, true, true, false, true, true, true, true, true, false, false, false, true, true, true, false, true, true, true, true]);
  });

  test('cevap karşılaştırma: sadece aksanı farklı başka bir kelime doğru sayılmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => {
      const d = (dil, c, w) => { KWC = { d: dil }; return kwDogruMu(c, w); };
      return [d('de', 'schön', 'schon'), d('de', 'schon', 'schön'), d('es', 'sí', 'si'), d('es', 'por qué', 'porque'), d('es', 'tú', 'tu'),
        d('de', 'schoen', 'schön'), d('de', 'Schon', 'schon'), d('es', 'este', 'el este'), d('es', 'este', 'este'), d('es', 'arbol', 'el árbol'), d('de', 'sie', 'sie (Einzahl)'), d('de', 'sie', 'sie (Mehrzahl)')];
    });
    expect(s).toEqual([false, false, false, false, false, true, true, true, true, true, true, true]);
    // Her hazır kelimenin listedeki yazımı doğru sayılır
    expect(await page.evaluate(() => KW_DIL.flatMap(([dil]) => { KWC = { d: dil }; return kwHaz(dil).filter(x => !kwDogruMu(kwYalin(x.w), x.w)).map(x => dil + ' ' + x.w); }))).toEqual([]);
  });

  test('ana ekran: başlanan konular üstte, ilk 7 satır görünür, düğme hepsini açar ve kapatır', async ({ page }) => {
    await page.goto('/#kelime');
    const ad = page.locator('#kwL [data-kwk]'), dug = page.locator('#kwLT'), temel = KONU.filter(x => x[3] !== 2).length + 1;
    await expect(ad).toHaveCount(7);
    expect(await ad.evaluateAll(l => l.map(b => b.dataset.kwk).join())).toBe('ben,a,d,k,aa,b,l');
    // İlerleme çubuğu sadece başlanan konuda
    await expect(page.locator('#kwL i')).toHaveCount(3);
    await expect(dug).toHaveText(`Tümünü göster (${temel})`);
    await dug.click();
    await expect(ad).toHaveCount(temel);
    await expect(dug).toHaveAttribute('aria-expanded', 'true');
    await expect(dug).toHaveText('Daha az göster');
    await dug.click();
    await expect(ad).toHaveCount(7);
  });

  test('ana ekran: bütün kelimeleri öğrenilen konu listenin sonuna iner', async ({ page }) => {
    await page.goto('/#kelime');
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J(Object.fromEntries(Array.from({ length: KONU[0][2].split('\n').length }, (_, n) => ['a' + (n + 1), [5, '2027-01-20', '2026-12-01']])))]);
    await expect(page.locator('#kwL [data-kwk]').nth(1)).toHaveAttribute('data-kwk', 'd');
    await page.click('#kwLT');
    await expect(page.locator('#kwL [data-kwk]').last()).toHaveAttribute('data-kwk', 'a');
  });

  test('konu: biliyorum, geri al, hepsini biliyorum; konu çalışması günlük paya bakmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('#kwLT');
    await page.click('[data-kwk=e]');
    await expect(page.locator('#kwKT')).toHaveText('Yiyecekler');
    await page.click('[data-kwb=e1]');
    await expect(page.locator('[data-kwb=e1]')).toHaveAttribute('aria-pressed', 'true');
    await page.click('[data-kwb=e1]');
    await expect(page.locator('[data-kwb=e1]')).toHaveAttribute('aria-pressed', 'false');
    expect((await oku(page, DE, 'i')).e1).toBeUndefined();
    await page.click('#kwKHep');
    expect(Object.keys(await oku(page, DE, 'i')).filter(k => /^e\d/.test(k)).length).toBe(20);
    await page.click('#undoB');
    expect(Object.keys(await oku(page, DE, 'i')).filter(k => /^e\d/.test(k)).length).toBe(0);
    await page.reload();
    await expect(page.locator('#kwKT')).toHaveText('Yiyecekler');
    await page.click('#kwKGo');
    await expect(page.locator('.kwc h2')).toHaveText('das Brot');
    await expect(page.locator('#kwPrT')).toHaveText('0 / 5');
  });

  test('kendi kelimesi: der/die/das düğmesi, aynı kelime, düzenleme, silme ve geri alma', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('[data-kwk=ben]');
    await expect(page.locator('#kwKL')).toContainText('der <b>Zug</b>');
    await page.click('#kwKEk');
    await page.click('[data-kwa=der]');
    await expect(page.locator('[data-kwa=der]')).toHaveAttribute('aria-pressed', 'true');
    await page.click('[data-kwa=das]');
    await expect(page.locator('#kwFW')).toHaveValue('das ');
    await page.fill('#kwFW', 'Feierabend');
    await page.click('[data-kwa=die]');
    await page.click('[data-kwa=der]');
    await expect(page.locator('#kwFW')).toHaveValue('der Feierabend');
    await page.click('#kwFF [type=submit]');
    await expect(page.locator('#kwFE')).toHaveText('Türkçe anlamını yaz.');
    await page.fill('#kwFM', 'paydos');
    await page.fill('#kwFO', 'Schönen Feierabend!');
    await page.click('#kwFYn button');
    await expect(page.locator('#kwFW')).toHaveValue('');
    await page.fill('#kwFW', 'der feierabend');
    await page.fill('#kwFM', 'x');
    await page.click('#kwFF [type=submit]');
    await expect(page.locator('#kwFE')).toHaveText('Bu kelime zaten listende: paydos');
    await page.click('#kwFVaz');
    await page.click('.kwrb:has-text("Feierabend")');
    await page.fill('#kwFM', 'iş çıkışı');
    await page.click('#kwFF [type=submit]');
    await expect(page.locator('#kwKL')).toContainText('iş çıkışı');
    await page.click('.kwrb:has-text("Feierabend")');
    await page.click('#kwFDel');
    await expect(page.locator('#kwKL')).not.toContainText('Feierabend');
    await page.click('#undoB');
    await expect(page.locator('#kwKL')).toContainText('Feierabend');
    expect(Object.values(await oku(page, DE, 'k'))).toContainEqual({ w: 'der Feierabend', m: 'iş çıkışı', o: 'Schönen Feierabend!', t: expect.any(Number) });
  });

  test('topluca ekleme: yapıştırılan liste önizlenir, sorunlu satır nedeniyle atlanır, hepsi geri alınır', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('[data-kwk=ben]');
    const once = await oku(page, DE, 'k');
    await page.click('#kwKTop');
    await page.click('#kwTGo');
    await expect(page.locator('#kwTE')).toHaveText('Önce kelimeleri yaz ya da yapıştır.');
    await page.fill('#kwTM', 'der Hase - tavşan, ada tavşanı\n\ndie Ente – ördek\nder <b>zug</b> - x\nder Igel\ndie ente - y\ndas <b>X</b> - <i>z</i>');
    await expect(page.locator('#kwTE')).toHaveText('');
    await expect(page.locator('#kwTS')).toHaveText('3 kelime eklenecek. 3 satır atlanacak.');
    await expect(page.locator('#kwTO .kwth')).toHaveText(['Zaten listende', 'Anlamı yok', 'İki kez yazılmış']);
    await expect(page.locator('#kwTO .kwr').nth(1)).toContainText('5. satır');
    await expect(page.locator('#kwTO')).toContainText('das <b>X</b>');
    await page.click('#kwTGo');
    await expect(page.locator('#kwKL')).toContainText('tavşan, ada tavşanı');
    const k = await oku(page, DE, 'k'), yeni = Object.entries(k).filter(([id]) => !once[id]).map(([, x]) => x).sort((a, b) => a.t - b.t);
    expect(yeni.map(x => [x.w, x.m])).toEqual([['der Hase', 'tavşan, ada tavşanı'], ['die Ente', 'ördek'], ['das <b>X</b>', '<i>z</i>']]);
    await expect(page.locator('#undoT')).toHaveText('3 kelime eklendi');
    await page.click('#undoB');
    await expect(page.locator('#kwKL')).not.toContainText('Hase');
    expect(await oku(page, DE, 'k')).toEqual(once);
  });

  test('topluca ekleme: tek kelime formundan açılır, önce anlam yazan liste çevrilir', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('#kwAdd');
    await page.fill('#kwFW', 'die Ente');
    await page.fill('#kwFM', 'ördek');
    await page.click('#kwFTop');
    await expect(page.locator('#kwTM')).toHaveValue('die Ente - ördek\n');
    await page.fill('#kwTM', 'tavşan\tder Hase');
    await page.check('#kwTTers');
    await expect(page.locator('#kwTO b')).toHaveText('der Hase');
    await page.click('#kwTGo');
    await expect(page.locator('#kwKL')).toContainText('der Hase');
    await page.click('#kwBack');
    await expect(page.locator('#v-kelime')).toBeVisible();
  });

  test('topluca ekleme: ayırıcılar, örnek cümle, tırnak, numara ve sınırlar', async ({ page }) => {
    await page.goto('/#kwtoplu');
    await expect(page.locator('#kwTF')).toBeVisible();
    const o = (m, ters) => page.evaluate(([a, b]) => kwTOku(a, b).map(x => [x.w, x.m, x.o].filter(Boolean).join('|')), [m, !!ters]);
    expect(await o('#separator:tab\n#html:false\nder Hase\ttavşan\tDer Hase läuft - schnell.\r\ndie Ente\tördek, kuş')).toEqual(['der Hase|tavşan|Der Hase läuft - schnell.', 'die Ente|ördek, kuş']);
    expect(await o('"der Hase";"tavşan; ada tavşanı";"Ein ""Hase""."\nEnte;ördek')).toEqual(['der Hase|tavşan; ada tavşanı|Ein "Hase".', 'Ente|ördek']);
    expect(await o('Hase,tavşan\nEnte,"ördek, kuş"')).toEqual(['Hase|tavşan', 'Ente|ördek, kuş']);
    expect(await o('1. gehen, ging, gegangen - gitmek\n2. E-Mail - e-posta\n3. Igel')).toEqual(['gehen, ging, gegangen|gitmek', 'E-Mail|e-posta', 'Igel']);
    expect(await o('• Hase = tavşan\n- Ente: ördek\n* Igel=kirpi')).toEqual(['Hase|tavşan', 'Ente|ördek', 'Igel|kirpi']);
    expect(await o('Hase - tavşan - ada')).toEqual(['Hase|tavşan - ada']);
    expect(await o('gehen - gitmek\nHaus - ev = konut\nOst–West-Konflikt - doğu | batı\nIgel–kirpi')).toEqual(['gehen|gitmek', 'Haus|ev = konut', 'Ost–West-Konflikt|doğu | batı', 'Igel|kirpi']);
    expect(await o('Hase - tavşan (a = b)')).toEqual(['Hase|tavşan (a = b)']);
    expect(await o('Ente\t"ördek\nkuş"\nHaus\tev\t"Hallo", sagte er.')).toEqual(['Ente|ördek kuş', 'Haus|ev|"Hallo", sagte er.']);
    expect(await page.evaluate(() => kwTOku('Ente\t"ördek\nkuş"\nHaus').map(x => x.no))).toEqual([1, 3]);
    expect(await o('"Guten Tag", sagte er - dedi')).toEqual(['"Guten Tag", sagte er|dedi']);
    expect(await o('1\tHase\ttavşan\n2\tEnte\tördek')).toEqual(['Hase|tavşan', 'Ente|ördek']);
    expect(await o('1.Hase - tavşan\n2.\tEnte - ördek')).toEqual(['Hase|tavşan', 'Ente|ördek']);
    expect(await o('1\teins\n2\tzwei', true)).toEqual(['eins|1', 'zwei|2']);
    expect(await o('')).toEqual([]);
    expect(await o('\ttavşan\nEnte\tördek')).toEqual(['tavşan', 'Ente|ördek']);
    const s = await page.evaluate(() => { const l = kwTAyir(kwTOku(Array.from({ length: 1600 }, (_, i) => 'Wort' + i + ' - x').join('\n') + '\n' + 'a'.repeat(81) + ' - b\nder - c', false)); return [l.filter(x => x.x).length + Object.keys(kwVeri().k).length, l[1599].hata, l[1600].hata, l[1601].hata]; });
    expect(s).toEqual([1500, 'Yer kalmadı', 'Çok uzun', 'Kelime yok']);
  });

  test('çalışma sürerken: arka plana geçince yazılan yanlış düzeltilebilir, dil başka cihazda değişse de karışmaz', async ({ page }) => {
    await page.goto('/#kwcalis');
    await page.fill('#kwYI', 'Hnud');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg')).toContainText('Yanlış');
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await expect.poll(async () => (await oku(page, DE, 'i')).k13[0]).toBe(1);
    await page.evaluate(d => window.__fb.put(d, { cfg: '{"d":"en"}' }, true), DOC);
    await page.click('[data-kwt=say]');
    await expect(page.locator('.kwc h2')).toHaveText('… Katze');
    await page.click('#kwBack');
    await expect.poll(async () => (await oku(page, DE, 'i')).k13).toEqual([5, '2027-01-24', '2026-12-01']);
    expect(await page.evaluate(d => window.__fb.docs[d], DOC + '/dil/en')).toBeUndefined();
  });

  test('dil değişince o dilin ilerlemesi görünür, öbürü durur', async ({ page }) => {
    await page.goto('/#kelime');
    await page.selectOption('#kwDil', 'bs');
    await expect(page.locator('#kwBT')).toHaveText('5 yeni kelime');
    await page.selectOption('#kwDil', 'de');
    await expect(page.locator('#kwBT')).toHaveText('4 tekrar, 5 yeni kelime');
  });
});

test.describe('kayıt reddedilirse', () => {
  test.use({ state: { user: RECEP, failWrites: true, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"de"}' }, [DE]: { t: 1, i: J({ a1: [1, '2026-12-20', '2026-12-01'] }) } } } });

  test('cevap kaybolmaz, sonraki yazmada yeniden gönderilir', async ({ page }) => {
    await page.goto('/#kwcalis');
    await page.locator('[data-kwc]').getByText('merhaba', { exact: true }).click();
    await page.click('#kwBack');
    await expect(page.locator('#kwSt')).toHaveText('Kaydedilemedi');
    await expect(page.locator('#kwHT')).toHaveText('1 / 11 kart');
    await page.evaluate(() => { window.__TEST__.failWrites = false; kwYaz(); });
    await expect.poll(async () => (await oku(page, DE, 'i')).a1).toEqual([2, '2026-12-28', '2026-12-01']);
    expect(await oku(page, DOC, 's')).toEqual({ '2026-12-25': 1 });
  });
});

test('telefonda dilin sesi yoksa uyarı çıkar, ekran değişince ya da 6 saniyede kapanır; gelen hatırlatma kapanmaz', async ({ page }) => {
  await page.addInitScript(() => { window.__TEST__ = { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true }, docs: { 'users/u-recep/apps/kelime': { v: 1, t: 1, cfg: '{"d":"de"}' } } }; });
  await page.goto('/#kelime');
  await page.click('#kwLT');
  await page.click('#kwL [data-kwk=e]');
  await page.evaluate(() => { speechSynthesis.getVoices = () => [{ lang: 'tr-TR', localService: true }]; });
  const dinle = page.locator('#kwKL [data-kws]').first(), uyari = page.locator('#tkToast');
  await dinle.click();
  await expect(uyari).toContainText('Almanca sesi yok');
  await page.click('#kwBack');
  await expect(page.locator('#v-kelime')).toBeVisible();
  await expect(uyari).toBeHidden();
  await page.click('#kwL [data-kwk=e]');
  await dinle.click();
  await expect(uyari).toBeVisible();
  await page.clock.runFor(6100);
  await expect(uyari).toBeHidden();
  await dinle.click();
  await page.evaluate(() => { document.getElementById('tkToastT').textContent = 'Toplantı'; });
  await page.evaluate(() => { location.hash = 'kelime'; });
  await expect(page.locator('#v-kelime')).toBeVisible();
  await expect(uyari).toBeVisible();
});
