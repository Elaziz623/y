// Y Kelime: kelimeleri kendi dosyasında duran diller (apps/kelime/diller/, KW_EK): dosyaların bütünlüğü, seçilince inme, inemezse ne olduğu, cevap ve ses.
const { test, expect } = require('./fixtures');
const fs = require('fs');
const path = require('path');

const KLASOR = path.join(__dirname, '..', 'apps/kelime'), dosya = (...a) => fs.readFileSync(path.join(KLASOR, ...a), 'utf8');
const { DIL, EK, KONU } = new Function(dosya('kelimeler.js') + ';return {DIL:KW_DIL,EK:KW_EK,KONU:KW_KONU}')();
const oku = d => { const e = { [d]: null }; new Function('KW_EK', dosya('diller', d + '.js'))(e); return e[d]; };
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de', PT = DOC + '/dil/pt', PTJS = '**/apps/kelime/diller/pt.js';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const cfg = page => page.evaluate(d => JSON.parse((window.__fb.docs[d] || {}).cfg || '{}'), DOC);

test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });

/* Dile özel: tan (tanımlık), isimsiz (tanımlıkla başlayan ama isim olmayan ya da ismi tanımlıksız olan satırlar), cekim (kelimenin kendisi cümlede geçmeyenler), ek (çekimde değişebilen son harf sayısı, yoksa 2), tek (iki görünüşü yazılmayan fiiller), ilk (kimlikler kaymasın) */
const OZEL = {
  pt: { tan: /^(o|a|os|as) /, isimsiz: ['o que', 'um quarto', 'por cento'], cekim: ['poder', 'amar', 'bom'], ilk: ['olá', 'um', 'a segunda-feira', 'a mãe', 'o pão'], son: ['boa sorte', 'primeiro', 'nunca', 'o casamento', 'os legumes'] },
  nl: { tan: /^(de|het) /, isimsiz: ['het eens zijn', 'de moeite waard zijn'], cekim: ['kunnen', 'opmerken', 'missen (iemand)'], ilk: ['hallo', 'één', 'de maandag', 'de moeder', 'het brood'], son: ['veel succes', 'eerste', 'nooit', 'de bruiloft', 'de groente'] },
  // Çoğul adlar, yönler, internet ve polisen tanımlıksız; bokad tid isimdir
  sv: { tan: /^(en|ett) /, isimsiz: ['föräldrar', 'människor', 'sopor', 'pengar', 'byxor', 'glasögon', 'det förflutna', 'internet', 'nyheter', 'norr', 'söder', 'öster', 'väster', 'ett ögonblick', 'driftskostnader', 'möbler', 'kontanter', 'polisen'],
    cekim: ['en himmel', 'kunna', 'röd', 'de / dom', 'en el / en ström'], ilk: ['hej', 'ett', 'en måndag', 'en mamma / en mor', 'ett bröd'], son: ['lycka till', 'första', 'aldrig', 'ett bröllop', 'en grönsak'] },
  // Tanımlık yok; kelimenin sonu çok değişir (marzec, w marcu)
  pl: { ek: 4, cekim: ['dwa', 'móc', 'zły', 'kto', 'z / ze', 'w / we', 'wieś'],
    tek: ['być', 'mieć', 'chcieć', 'móc', 'musieć', 'kochać', 'spać', 'pracować', 'myśleć', 'pamiętać', 'pływać', 'mieszkać', 'potrzebować', 'siedzieć', 'stać', 'śmiać się', 'świętować', 'oglądać telewizję', 'palić (papierosy)', 'płakać', 'boleć', 'martwić się', 'ćwiczyć', 'oddychać', 'uważać', 'chronić', 'tęsknić', 'brakować'], ilk: ['cześć', 'jeden', 'poniedziałek', 'mama / matka', 'chleb'], son: ['powodzenia', 'pierwszy', 'nigdy', 'wesele / ślub', 'warzywa'] }
};
test('her dilin dosyası var; satırları kelimeler.js ile aynı sırada, dolu, tekrarsız ve cümleli', () => {
  expect(fs.readdirSync(path.join(KLASOR, 'diller')).sort()).toEqual(Object.keys(EK).map(d => d + '.js').sort());
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  expect(html).not.toContain('kelime/diller/'); // herkese inmesin
  for (const d of Object.keys(EK)) {
    expect(DIL.some(x => x[0] === d && x[2].startsWith(d + '-')), d).toBe(true);
    const e = oku(d), z = OZEL[d], gor = new Set(), sorun = [], sade = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    expect(Object.keys(e)).toEqual(KONU.map(x => x[0]));
    for (const [k, , t] of KONU) {
      const kl = t.split('\n'), l = e[k].split('\n');
      expect(l.length, d + ' ' + k).toBe(kl.length);
      l.forEach((s, i) => {
        const p = s.split('|'), [w, o] = p, yer = `${d} ${k}${i + 1}: ${s}`;
        if (p.length !== 2 || p.some(x => !x || x !== x.trim() || x.length > 80)) return sorun.push(yer);
        if (/[,;]/.test(w)) sorun.push('virgül ' + yer); // virgülden sonrası ayrı bir cevap sayılır (kwParca)
        if (gor.has(w.toLowerCase())) sorun.push('iki kez ' + yer);
        gor.add(w.toLowerCase());
        // Tanımlık sadece isimde ve her isimde (ay adları tanımlıksız: konu s)
        if (z.tan && z.tan.test(w) !== /^(der|die|das) /.test(kl[i].split('|')[1]) && !z.isimsiz.includes(w) && !(k === 's' && i < 12)) sorun.push('tanımlık ' + yer);
        // Eğik çizgiden sonraki ismin de tanımlığı yazılır: yoksa yanlışı (en arbete) doğru sayılırdı
        if (z.tan && z.tan.test(w) && w.split(' / ').some(x => !z.tan.test(x))) sorun.push('eş anlamlı tanımlıksız ' + yer);
        // Öteki fiillerde bitmiş ve bitmemiş görünüş birlikte yazılır: yoksa kupować doğruyken yanlış sayılırdı
        if (z.tek && /^(to |can$|must$)/.test(kl[i].split('|')[2]) && !w.includes(' / ') && !z.tek.includes(w)) sorun.push('fiilin eşi yok ' + yer);
        const kok = sade(z.tan ? w.replace(z.tan, '') : w).replace(/\(.*\)/, '').trim(), parca = kok.split(/[^\p{L}]+/u).filter(x => x.length > 2);
        if (!z.cekim.includes(w) && !(parca.length ? parca : [kok]).some(x => sade(o).includes(x.slice(0, Math.max(3, x.length - (z.ek || 2)))))) sorun.push('cümlede yok ' + yer);
      });
    }
    expect(sorun).toEqual([]);
    expect(KONU.slice(0, 5).map(x => e[x[0]].split('\n')[0].split('|')[0])).toEqual(z.ilk);
    expect(KONU.slice(0, 5).map(x => e[x[0]].split('\n')[19].split('|')[0])).toEqual(z.son);
  }
});

test.describe('ilk açılış', () => {
  test.use({ state: { user: RECEP, docs: {} } });

  test('Portekizce seçilince kelimeleri iner, kelime ve cümle Türkçesiyle görünür, cevap kendi belgesine yazılır', async ({ page }) => {
    let istek = 0;
    await page.route('**/apps/kelime/diller/**', r => { istek++; return r.continue(); });
    await page.goto('/#kelime');
    await expect(page.locator('[data-kwd=pt]')).toHaveText('Portekizce (Brezilya)');
    expect(istek).toBe(0);
    await page.click('[data-kwd=pt]');
    await expect(page.locator('#kwBT')).toHaveText('10 yeni kelime');
    expect(istek).toBe(1);
    expect(await cfg(page)).toEqual({ d: 'pt' });
    await expect(page.locator('#kwDil')).toHaveValue('pt');
    await page.click('#kwGo');
    await expect(page.locator('.kwc h2')).toHaveText('olá');
    await expect(page.locator('.kwc h2')).toHaveAttribute('lang', 'pt');
    await expect(page.locator('.kwc .kwm')).toHaveText('merhaba');
    await expect(page.locator('.kwc .kwo')).toHaveText('Olá, eu sou a Emma.');
    await expect(page.locator('.kwc .kwor .mute')).toHaveText('Merhaba, ben Emma.');
    await page.click('[data-kwt=bil]');
    await page.click('#kwBack');
    await expect.poll(() => page.evaluate(d => JSON.parse(((window.__fb.docs[d] || {}).i || {}).a1 || '[]')[0], PT)).toBe(7);
  });

  test('kelimeler inemezse söyler ve dil seçilmez; yeniden dokununca iner', async ({ page }) => {
    await page.goto('/#kelime');
    await page.route(PTJS, r => r.abort());
    await page.click('[data-kwd=pt]');
    await expect(page.locator('#kwBosT')).toHaveText('Portekizce kelimeler indirilemedi. İnternetini kontrol edip dili yeniden seç.');
    await expect(page.locator('#kwDilB')).toBeVisible();
    expect(await cfg(page)).toEqual({});
    // İnerken başka dil seçilirse o geçerli olur
    let birak; await page.unroute(PTJS);
    await page.route(PTJS, async r => { await new Promise(ok => { birak = ok; }); return r.continue(); });
    await page.click('[data-kwd=pt]');
    await expect(page.locator('#kwBosT')).toHaveText('Portekizce kelimeler indiriliyor…');
    await page.click('[data-kwd=en]');
    await expect(page.locator('#kwBT')).toHaveText('10 yeni kelime');
    birak();
    await page.waitForFunction(() => !!KW_EK.pt);
    await page.evaluate(() => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = ok; c.port2.postMessage(0); }));
    expect(await cfg(page)).toEqual({ d: 'en' });
    // Artık telefonda: hemen seçilir
    await page.selectOption('#kwDil', 'pt');
    await expect.poll(() => cfg(page)).toEqual({ d: 'pt' });
  });
});

test.describe('Almanca çalışırken', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"de"}', s: { '2026-12-24': 9 } }, [DE]: { t: 1, i: J({ a1: [1, '2026-12-25', '2026-12-24'] }) } } } });

  test('inemezse uyarı çıkar, Almanca kalır', async ({ page }) => {
    await page.goto('/#kelime');
    await page.route(PTJS, r => r.abort());
    await page.selectOption('#kwDil', 'pt');
    await expect(page.locator('#tkToastT')).toHaveText('Portekizce kelimeler indirilemedi. İnternetini kontrol edip dili yeniden seç.');
    await expect(page.locator('#kwDil')).toHaveValue('de');
    await expect(page.locator('#kwBT')).toHaveText('1 tekrar, 10 yeni kelime');
    expect(await cfg(page)).toEqual({ d: 'de' });
  });

  test('inerken çalışmaya başlanırsa dil değişmez', async ({ page }) => {
    let birak;
    await page.route(PTJS, async r => { await new Promise(ok => { birak = ok; }); return r.continue(); });
    await page.goto('/#kelime');
    await page.selectOption('#kwDil', 'pt');
    await expect(page.locator('#kwSt')).toHaveText('Yükleniyor…');
    await page.click('#kwGo');
    await expect(page.locator('.kwc h2')).toHaveText('hallo');
    await expect(page.locator('#kwSt')).toHaveText('Kaydedildi');
    birak();
    await page.waitForFunction(() => !!KW_EK.pt);
    await expect(page.locator('.kwc h2')).toHaveText('hallo');
    expect(await cfg(page)).toEqual({ d: 'de' });
    await page.click('#kwBack');
    await expect(page.locator('#kwDil')).toHaveValue('de');
  });

  for (const [ad, iner] of [['inerse dil değişmez', true], ['inemezse uyarı çıkmaz', false]]) test('inerken ana menüye dönülür: ' + ad, async ({ page }) => {
    let birak;
    await page.route(PTJS, async r => { await new Promise(ok => { birak = ok; }); return iner ? r.continue() : r.abort(); });
    await page.goto('/#kelime');
    await page.selectOption('#kwDil', 'pt');
    await expect(page.locator('#kwSt')).toHaveText('Yükleniyor…');
    await page.click('#kwBack');
    await expect(page.locator('#home')).toBeVisible();
    birak();
    await page.waitForFunction(() => !kwDY.pt);
    expect(await cfg(page)).toEqual({ d: 'de' });
    await expect(page.locator('#tkToast')).toBeHidden();
    await expect(page.locator('#hTodayL')).toContainText('Almanca');
  });
});

test.describe('Portekizce seçiliyken', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"pt"}', s: { '2026-12-24': 9 } }, [PT]: { t: 1, i: J({ d8: [4, '2026-12-25', '2026-12-01'], h15: [5, '2026-12-25', '2026-12-01'] }), k: J({ w1: { w: 'a <b>saudade</b>', m: 'özlem', t: 1 } }) } } } });

  test('açılışta kelimeler kendiliğinden iner: ana menüde kart, çalışma, konu ve ilerleme çalışır', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('Portekizce · 0 / 12 kart');
    for (const h of ['kwilerle', 'kwara', 'kwform', 'kwtoplu', 'kwkonu', 'kelime', 'kwcalis']) {
      await page.goto('/#' + h);
      await expect(page.locator('#v-' + h)).toBeVisible();
      await expect(page.locator('#v-' + h)).not.toContainText('indir', { useInnerText: true });
    }
    await expect(page.locator('.kwq')).toHaveText('büyükanne');
  });

  test('internet yokken açılırsa söyler; başka dil seçilebilir, internet gelince kendiliğinden iner', async ({ page }) => {
    await page.route(PTJS, r => r.abort());
    await page.goto('/#kelime');
    await expect(page.locator('#kwBosT')).toHaveText('Portekizce kelimeler indirilemedi. İnternetini kontrol edip dili yeniden seç.');
    await expect(page.locator('#kwDolu')).toBeHidden();
    for (const id of ['#kwAdd', '#kwAra']) await expect(page.locator(id)).toBeHidden();
    await expect(page.locator('[data-kwd=en]')).toBeVisible();
    for (const [h, id] of [['kwcalis', 'kwC'], ['kwkonu', 'kwKY'], ['kwilerle', 'kwIY'], ['kwara', 'kwAY'], ['kwform', 'kwFY'], ['kwtoplu', 'kwTY']]) {
      await page.evaluate(x => { location.hash = x; }, h);
      await expect(page.locator('#' + id)).toContainText('Portekizce kelimeler indirilemedi.');
    }
    for (const h of ['kelime', 'kwcalis']) await page.evaluate(x => { location.hash = x; }, h);
    await page.unroute(PTJS);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect(page.locator('.kwq')).toHaveText('büyükanne');
  });

  test('cevap: aksan ve tanımlık esnek, aksanı farklı başka kelime ve çift harf esnek değil', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => [
      kwDogruMu('avo', 'a avó'), kwDogruMu('avó', 'a avó'), kwDogruMu('avô', 'a avó'), kwDogruMu('o avó', 'a avó'),
      kwDogruMu('esquerda', 'à esquerda'), kwDogruMu('a esquerda', 'à esquerda'), kwDogruMu('as vezes', 'às vezes'), kwDogruMu('que', 'o que'),
      kwDogruMu('porque', 'por que'), kwDogruMu('café da manha', 'o café da manhã'), kwDogruMu('boa noite', 'boa noite (ao chegar)'), kwDogruMu('uma maça', 'a maçã'),
      kwYakinMi('caro', 'o carro'), kwYakinMi('cachroro', 'o cachorro'), kwYakinMi('cachoro', 'o cachorro')]);
    expect(s).toEqual([true, true, false, false, true, true, true, true, false, true, true, true, false, true, false]);
  });

  test('özel harfler dar ekrana sığar; Brezilya sesi varsa o okur', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addInitScript(() => { window.__ses = []; speechSynthesis.getVoices = () => [{ lang: 'pt-PT', localService: true }, { lang: 'pt_BR', localService: true }]; speechSynthesis.speak = u => window.__ses.push([u.lang, u.text]); Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { set() {}, configurable: true }); });
    await page.goto('/#kwcalis');
    await expect(page.locator('.kwq')).toHaveText('büyükanne');
    await page.fill('#kwYI', 'av');
    await page.click('[data-kwh="ó"]');
    await expect(page.locator('#kwYI')).toHaveValue('avó');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Enter');
    await expect(page.locator('.kwg b').first()).toHaveText('Doğru');
    await page.click('.kwg [data-kws="a avó"]');
    expect(await page.evaluate(() => window.__ses)).toEqual([['pt_BR', 'a avó']]);
  });

  test('telefondaki dil dosyası eskiyse eksik satırlar atlanır, uygulama çalışır', async ({ page }) => {
    await page.route(PTJS, r => r.fulfill({ contentType: 'text/javascript', body: 'KW_EK.pt={a:`olá|Olá, eu sou a Emma.\nbom dia`,d:`a mãe|Minha mãe cozinha muito bem.`};' }));
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    expect(await page.evaluate(() => kwHaz('pt').map(x => [x.id, x.w, x.m, x.o, x.c]))).toEqual([
      ['a1', 'olá', 'merhaba', 'Olá, eu sou a Emma.', 'Merhaba, ben Emma.'], ['a2', 'bom dia', 'günaydın', undefined, undefined], ['d1', 'a mãe', 'anne', 'Minha mãe cozinha muito bem.', 'Annem çok iyi yemek yapar.']]);
    await page.click('#kwLT');
    await expect(page.locator('#kwL')).toContainText('Selamlaşma ve günlük sözler2 kelime');
  });
});

for (const d of Object.keys(EK)) test.describe('her dil: ' + d, () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: `{"d":"${d}"}`, s: { '2026-12-24': 9 } } } } });

  test('listedeki yazım doğru sayılır, boşluk sorusu yeterince çıkar, özel harflerin düğmesi var', async ({ page }) => {
    await page.goto('/#kwcalis');
    await expect(page.locator('.kwc h2')).toHaveText(OZEL[d].ilk[0]);
    expect(await page.evaluate(x => kwHaz(x).filter(k => ![k.w, ...kwParca(k.w)].every(w => kwDogruMu(kwYalin(w), k.w))).map(k => k.w), d)).toEqual([]);
    expect(await page.evaluate(x => kwHaz(x).filter(k => kwBosluk(k)).length, d)).toBeGreaterThan(600);
    expect(await page.evaluate(x => [...new Set(kwHaz(x).map(k => k.w.toLowerCase()).join(''))].filter(h => /\p{L}/u.test(h) && h.normalize('NFD') !== h && !KW_HARF[x].includes(h)), d)).toEqual([]);
  });
});

test.describe('Felemenkçe seçiliyken', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"nl"}' } } } });

  test('cevap: tanımlık, zamirin kısa hali ve aksan esnek; yanlış tanımlık, çift harf ve ie/ei esnek değil', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => [
      kwDogruMu('huis', 'het huis'), kwDogruMu('een huis', 'het huis'), kwDogruMu('de huis', 'het huis'), kwDogruMu('patient', 'de patiënt'), kwDogruMu('een', 'één'),
      kwDogruMu('je', 'jij / je'), kwDogruMu('ze', 'zij / ze (enkelvoud)'), kwDogruMu('voor', 'voor (eerder)'), kwDogruMu('beetje', 'een beetje'), kwDogruMu('eens zijn', 'het eens zijn'),
      kwYakinMi('spellen', 'spelen'), kwYakinMi('vreis', 'vries'), kwYakinMi('kuehnn', 'de keuken'), kwYakinMi('sleutle', 'de sleutel'), kwYakinMi('kekuen', 'de keuken')]);
    expect(s).toEqual([true, true, false, true, true, true, true, true, true, true, false, false, false, false, true]);
  });

  test('iki karşılıklı kelime okunurken çizgi okunmaz; boşluk sorusunda ilki sorulur', async ({ page }) => {
    await page.addInitScript(() => { window.__ses = []; speechSynthesis.getVoices = () => [{ lang: 'nl-BE', localService: true }, { lang: 'nl-NL', localService: true }]; speechSynthesis.speak = u => window.__ses.push([u.lang, u.text]); Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { set() {}, configurable: true }); });
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    expect(await page.evaluate(() => { kwSoyle('zij / ze (enkelvoud)'); return window.__ses; })).toEqual([['nl-NL', 'zij, ze']]);
    expect(await page.evaluate(() => kwBosluk(kwHaz('nl').find(x => x.id === 'aa4')))).toEqual(['', 'Zij', ' werkt in een ziekenhuis.']);
  });
});

test.describe('İsveççe seçiliyken', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"sv"}' } } } });

  test('cevap: tanımlık, att, aksan ve bitişik yazım esnek; yanlış tanımlık, aksansız başka kelime ve çift harf esnek değil', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => [
      kwDogruMu('hus', 'ett hus'), kwDogruMu('en hus', 'ett hus'), kwDogruMu('att äta', 'äta'), kwDogruMu('appelsin', 'en apelsin'), kwDogruMu('agg', 'ett ägg'),
      kwDogruMu('idag', 'i dag'), kwDogruMu('istället för', 'i stället för'), kwDogruMu('mor', 'en mamma / en mor'), kwDogruMu('ett mor', 'en mamma / en mor'), kwDogruMu('dom', 'de / dom'), kwDogruMu('lag', 'ett lag'), kwDogruMu('en lag', 'ett lag'),
      kwDogruMu('en ko', 'en kö'), kwDogruMu('har', 'här'), kwDogruMu('hår', 'här'),
      kwYakinMi('villa', 'vila'), kwYakinMi('nyckle', 'en nyckel'), kwYakinMi('ett nykcel', 'en nyckel'), kwYakinMi('nykcel', 'en nyckel')]);
    expect(s).toEqual([true, false, true, false, true, true, true, true, false, true, true, false, false, true, false, false, false, false, true]);
  });
});

test.describe('Lehçe seçiliyken', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"pl"}' } } } });

  test('cevap: ł ve öteki özel harfler sade yazılabilir, fiilin iki görünüşü de doğru; başka kelime doğru sayılmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwDolu')).toBeVisible();
    const s = await page.evaluate(() => [
      kwDogruMu('latwy', 'łatwy'), kwDogruMu('zolty', 'żółty'), kwDogruMu('ŁÓŻKO', 'łóżko'), kwDogruMu('piecdziesiat', 'pięćdziesiąt'), kwDogruMu('lubie', 'łatwy'),
      kwDogruMu('kupować', 'kupić / kupować'), kwDogruMu('kupic', 'kupić / kupować'), kwDogruMu('uczyc sie', 'uczyć się / nauczyć się'), kwDogruMu('uczyć', 'uczyć się / nauczyć się'),
      kwDogruMu('pokój', 'pokój (na świecie)'), kwDogruMu('zly', 'zły (na kogoś)'), kwDogruMu('wiadomość', 'wiadomości'), kwDogruMu('moc', 'móc'), kwDogruMu('plac', 'płacić'),
      kwYakinMi('szkloa', 'szkoła'), kwYakinMi('latwwy', 'łatwy'), kwYakinMi('wiadomosc', 'wiadomości'), kwYakinMi('łatwa', 'łatwy')]);
    expect(s).toEqual([true, true, true, true, false, true, true, true, false, true, true, false, true, false, true, true, false, false]);
    // Arama da ł'yi l sayar
    expect(await page.evaluate(() => kwAraBul('lodow').map(x => x.w))).toContain('lodówka');
    expect(await page.evaluate(() => kwAraBul('lozko').map(x => x.w))).toContain('łóżko');
  });

  test('özel harflerin hepsi dar ekrana sığar; iki görünüşlü fiilde ilki boşluk sorusudur, ikisi okunur', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addInitScript(() => { window.__ses = []; speechSynthesis.getVoices = () => [{ lang: 'pl-PL', localService: true }]; speechSynthesis.speak = u => window.__ses.push([u.lang, u.text]); Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { set() {}, configurable: true }); });
    await page.goto('/#kwform');
    await expect(page.locator('#kwFF [data-kwh]')).toHaveText([...'ąćęłńóśźż']);
    await page.click('#kwFF [data-kwh="ł"]');
    await expect(page.locator('#kwFW')).toHaveValue('ł');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => kwBosluk(kwHaz('pl').find(x => x.id === 'm9')))).toEqual(['Oni chcą ', 'kupić', ' nowy samochód.']);
    expect(await page.evaluate(() => { kwSoyle('kupić / kupować'); return window.__ses; })).toEqual([['pl-PL', 'kupić, kupować']]);
  });
});

test.describe('uzun kelimeler', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, cfg: '{"d":"de"}' } } } });

  test('gerçek yazı tipiyle 320 px\'te hiçbir dilde ortadan bölünmez', async ({ page }) => {
    const font = path.join(__dirname, '..', 'node_modules', '@fontsource', 'barlow-condensed', 'files', 'barlow-condensed-latin-700-normal.woff2');
    await page.route(/^https:\/\/fonts\.googleapis\.com\//, r => r.fulfill({ contentType: 'text/css', body: '@font-face{font-family:"Barlow Condensed";font-weight:700;src:url(https://fonts.gstatic.com/bc.woff2) format("woff2")}' }));
    await page.route(/^https:\/\/fonts\.gstatic\.com\//, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(font) }));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/#kwcalis');
    await expect(page.locator('.kwc h2')).toHaveText('hallo');
    await page.evaluate(() => Promise.all([document.fonts.load('700 34px "Barlow Condensed"'), ...Object.keys(KW_EK).map(kwDilYukle)]));
    const s = await page.evaluate(() => {
      const k = document.querySelector('.kww'), bol = [];let n = 0;
      for (const [d] of KW_DIL) for (const x of kwHaz(d)) for (const p of x.w.split(/[\s-]+/)) {
        if (p.length < 8) continue;
        k.firstChild.outerHTML = kwYab(p, 'h2');n++;
        if (k.firstChild.offsetHeight > 45) bol.push(d + ' ' + p);
      }
      return [document.fonts.check('700 34px "Barlow Condensed"'), n > 1000, bol];
    });
    expect(s).toEqual([true, true, []]);
  });
});
