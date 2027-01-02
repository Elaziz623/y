// Y Kelime: bugünün listesi (günün hedefi), üst üste gün (seri) ve İlerleme ekranı.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/kelime', DE = DOC + '/dil/de', BS = DOC + '/dil/bs';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const state = (cfg, s, i = {}, ek = {}) => ({ user: RECEP, docs: Object.assign({ [DOC]: { v: 1, t: 1, cfg: JSON.stringify(Object.assign({ d: 'de', l: 0, a: 0 }, cfg)), s }, [DE]: { t: 1, i: J(i) } }, ek) });
const gunler = page => page.evaluate(d => Object.keys(window.__fb.docs[d].s).filter(g => window.__fb.docs[d].s[g]).sort(), DOC);
const cfg = page => page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg), DOC);
const say = (page, id) => page.locator(`#${id} > div`).evaluateAll(l => Object.fromEntries(l.map(x => [x.querySelector('span').textContent, x.querySelector('b').textContent])));

// Cuma
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-25T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('seri: haftada bir boş gün bozmaz ve sayılmaz, aynı haftada ikincisi birincisinden sonrasına indirir', async ({ page }) => {
  await page.goto('/#ana');
  const hesapla = l => page.evaluate(l => l.map(g => { KWS = Object.fromEntries(g.map(n => [tkAdd('2026-12-25', -n), 3])); return Object.values(kwSeri()); }), l);
  const gun = (n, ...bos) => Array.from({ length: n }, (_, i) => i).filter(i => !bos.includes(i));
  // Sayılar "kaç gün önce" (0 = Cuma, 4 = Pazartesi, 5 = Pazar); sonuç [şimdiki, en uzun]
  expect(await hesapla([
    [], [0], [1], gun(3), gun(4, 0), [0, 40], [-1, 0, 1], // ileri tarihli kayıt (saati ileri başka cihaz) sayılmaz
    gun(4, 1), // dün boş
    gun(5, 0, 1), // dün boş, bugün daha çalışılmadı
    [3], gun(5, 1, 2), // bu hafta iki gün boş
    gun(5, 1, 3), gun(6, 0, 1, 3), // arada çalışılan günler kalır
    gun(20, 3, 6), // her haftada bir boş gün, araları üç gün
    gun(8, 4, 5), // Pazar ve Pazartesi: ayrı haftalar
    gun(9, 5, 6), // Cumartesi ve Pazar: aynı hafta
    [0, 1, ...gun(20).slice(10)],
  ])).toEqual([
    [0, 0], [1, 1], [1, 1], [3, 3], [3, 3], [1, 1], [2, 2],
    [3, 3], [3, 3], [0, 1], [1, 2], [2, 2], [1, 3], [18, 18], [6, 6], [5, 5], [2, 10],
  ]);
  // Hafta Pazar başlıyorsa Cumartesi ve Pazar ayrı haftalardır
  await page.evaluate(() => { tkCfg = { ilk: 0 }; });
  expect(await hesapla([gun(9, 5, 6), gun(8, 4, 5)])).toEqual([[7, 7], [4, 4]]);
  // Yıl ve yaz saati geçişinde gün atlamaz; sıfır kayıt çalışılmış sayılmaz; saklanan rekor korunur
  expect(await page.evaluate(() => { KWS = { '2026-12-25': 1, '2026-12-24': 0, '2026-12-23': 0, '2026-12-22': 5 }; return Object.values(kwSeri()); })).toEqual([1, 1]);
  await page.clock.setFixedTime(new Date('2027-03-29T10:00:00+02:00'));
  expect(await page.evaluate(() => { KWS = {}; for (let i = 0; i < 100; i++) KWS[tkAdd('2027-03-29', -i)] = 1; const a = Object.values(kwSeri()); KWC = { u: 250 }; return [a, Object.values(kwSeri())]; })).toEqual([[100, 100], [100, 250]]);
});

test.describe('eski günler silinirken', () => {
  // 25 Aralık 2026'dan 749 ile 754 gün öncesi: altı günlük rekorun dördü siliniyor
  const eski = Object.fromEntries(['2024-12-01', '2024-12-02', '2024-12-03', '2024-12-04', '2024-12-05', '2024-12-06'].map(g => [g, 5]));
  test.use({ state: state({ y: 5 }, Object.assign({ '2026-12-24': 3 }, eski), { e1: [1, '2026-12-25', '2026-12-01'] }) });
  test('en uzun seri unutulmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwSay b').nth(2)).toHaveText('6');
    await page.click('#kwGo');
    await page.locator('[data-kwc]').first().click();
    await page.click('#kwBack');
    await page.evaluate(() => db.waitForPendingWrites());
    expect(await gunler(page)).toEqual(['2024-12-05', '2024-12-06', '2026-12-24', '2026-12-25']);
    expect(await cfg(page)).toEqual({ d: 'de', y: 5, l: 0, a: 0, u: 6 });
    expect(await page.evaluate(() => Object.keys(KWS).length)).toBe(4);
    await expect(page.locator('#kwSay b').nth(2)).toHaveText('6');
  });
});

/* Bugün başlanmış n yeni kelime: günlük 5 yeni kelime payından düşer */
const yeni = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['g' + (i + 1), [1, '2026-12-26', '2026-12-25']]));
const tek = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['e' + (i + 1), [2, '2026-12-25', '2026-12-01']]));
const kutu = page => page.locator('#hTodayL .htr', { hasText: 'Kelime' });

test.describe('bugünün listesi', () => {
  // 3 tekrar bekliyor, 1 tekrar ve 1 yeni kelime bugün yapıldı; e7 dün soruldu, e6'ya bugün "biliyorum" dendi, e8 zaten biliniyordu ama bugün yanlış bilindi
  const i = { e1: [2, '2026-12-25', '2026-12-01'], e2: [1, '2026-12-20', '2026-12-01'], e3: [4, '2026-12-24', '2026-12-01'], e4: [2, '2026-12-28', '2026-12-01'], e5: [1, '2026-12-26', '2026-12-25'],
    e6: [7, '2027-04-25', ''], e7: [2, '2026-12-27', '2026-12-01'], e8: [1, '2026-12-26', '', 1] };
  test.use({ state: state({ y: 5, o: 1, h: 100 }, { '2026-12-25': 128, '2026-12-24': 9, '2026-12-22': 2, '2026-12-10': 1 }, i) });

  test('ana menü ile Y Kelime aynı sayıyı yazar; cevaplanan kart sayısı ve eski hedef etkilemez', async ({ page }) => {
    await page.goto('/#ana');
    await expect(kutu(page).locator('b')).toHaveText('Almanca · 3 / 10 kart');
    await kutu(page).click();
    await expect(page.locator('#kwHT')).toHaveText('3 / 10 kart');
    await expect(page.locator('#kwBT')).toHaveText('Kalan: 3 tekrar, 4 yeni kelime');
    await expect(page.locator('#kwHP')).toHaveJSProperty('value', 3);
    await expect(page.locator('#kwHP')).toHaveJSProperty('max', 10);
    expect(await say(page, 'kwSay')).toEqual({ Öğrenilen: '2', 'Üst üste gün': '3', 'En uzun seri': '3' });
  });

  test('ayarda sadece yeni kelime sayısı var, listeyi büyütür; eski hedef ve öbür ayarlar silinmez', async ({ page }) => {
    await page.goto('/#kelime');
    await page.click('#kwDolu details summary');
    await expect(page.locator('#kwDolu .acl select')).toHaveCount(1);
    await expect(page.locator('#kwDolu .acl .kwin')).toHaveText(/^Bugünün listesi: /);
    await page.selectOption('#kwYeni', '30');
    await expect(page.locator('#kwHT')).toHaveText('3 / 35 kart');
    await page.evaluate(() => db.waitForPendingWrites());
    expect(await cfg(page)).toEqual({ d: 'de', y: 30, o: 1, l: 0, a: 0, h: 100 });
  });

  test('başka cihazda çalışılınca ilerler, bitince iki yerde de tamam yazar', async ({ page }) => {
    await page.goto('/#kelime');
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ e1: [3, '2027-01-01', '2026-12-01'] })]);
    await expect(page.locator('#kwHT')).toHaveText('4 / 10 kart');
    await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ e2: [2, '2026-12-28', '2026-12-01'], e3: [1, '2026-12-26', '2026-12-01', 1], ...yeni(4) })]);
    await expect(page.locator('#kwHT')).toHaveText('10 / 10 kart ✓');
    await expect(page.locator('#kwBT')).toHaveText('Bugünlük tamam. İstersen biraz daha çalış.');
    await expect(page.locator('#kwGo')).toHaveText('Biraz daha çalış');
    await page.click('#kwBack');
    await expect(kutu(page).locator('b')).toHaveText('Bugünlük tamam');
  });
});

test.describe('liste boşken', () => {
  // Bütün kelimeler biliniyor: bugün yapılacak ya da yapılmış kart yok
  test.use({ state: state({ y: 5 }, { '2026-12-24': 1 }) });
  test('0 / 0 yazmaz', async ({ page }) => {
    await page.goto('/#kelime');
    await expect(page.locator('#kwHT')).toHaveText('0 / 5 kart');
    await expect(page.locator('#kwBT')).toHaveText('5 yeni kelime');
    await page.evaluate(() => { kwPut(null, { i: Object.fromEntries(kwHepsi().map(x => [x.id, kwBildi()])) }); });
    await expect(page.locator('#kwHT')).toHaveText('✓');
    await expect(page.locator('#kwHP')).toHaveJSProperty('value', 1);
    expect(await gunler(page), 'çalışılmayan gün listesi bitmiş sayılmaz').toEqual(['2026-12-24']);
  });
});

test.describe('çalışmanın sonu', () => {
  /* Bekleyen tekrarları doğru yanıtlar, yeni kelimeleri atlar */
  async function calis(page, acik) {
    if (!acik) await page.click('#kwGo');
    await expect(page.locator('#kwC .kwc')).toBeVisible();
    await page.evaluate(() => { kwO.q = kwO.q.filter(k => !k.tanit); kwO.n = kwO.q.length; });
    while (await page.evaluate(() => kwO.q.length)) {
      await page.click(`[data-kwc="${await page.evaluate(() => kwO.sik.indexOf(kwDogruSik(kwO.tur, kwO.q[0].x)))}"]`);
      await page.click('[data-kwt=devam]');
    }
    await expect(page.locator('#kwC h2')).toHaveText('Bitti');
  }
  const renk = page => page.evaluate(() => { location.hash = 'kwilerle'; }).then(() => page.locator('#kwIG .bu').getAttribute('class'));

  test.describe('liste bitince', () => {
    // b2026-11-01 ekrandan çoktan çıkmış bir gün; cfg'deki z: bu sürümün bilmediği ayar
    test.use({ state: state({ y: 5, z: 1 }, { '2026-12-24': 9, b2026: 1, 'b2026-11-01': 1, 'b2026-12-20': 1 }, { ...tek(3), ...yeni(5) }) });
    test('bir kez kutlanır, gün kaydolur, ayara dokunulmaz; sonraki çalışmada yeniden kutlanmaz', async ({ page }) => {
      await page.goto('/#kelime');
      await expect(page.locator('#kwHT')).toHaveText('5 / 8 kart');
      await calis(page);
      await expect(page.locator('.kwhs')).toHaveText('Bugünün listesini bitirdin! 2 gündür üst üste çalışıyorsun.');
      await expect(page.locator('.kwhs')).toHaveClass(/dog/);
      await page.evaluate(() => db.waitForPendingWrites());
      expect(await gunler(page)).toEqual(['2026-12-24', '2026-12-25', 'b2026', 'b2026-12-20', 'b2026-12-25']);
      expect(await cfg(page), 'başka cihazda değişen ayar ezilmesin').toEqual({ d: 'de', y: 5, z: 1, l: 0, a: 0 });
      await page.click('[data-kwt=kapat]');
      await expect(page.locator('#kwHT')).toHaveText('8 / 8 kart ✓');
      // "Biraz daha çalış": listede olmayan kelimeler
      await page.click('#kwGo');
      await expect(page.locator('#kwC .kwc')).toBeVisible();
      await page.evaluate(() => { kwO.q = [{ x: kwHaz('de').find(x => x.id === 'e1') }]; kwO.n = 1; kwSor(); });
      await calis(page, true);
      await expect(page.locator('.kwhs')).toHaveCount(0);
      expect(await renk(page)).toBe('ok bu');
      // Yeni kelime sayısı artırılınca liste yeniden uzar; bitmiş gün bitmiş kalır
      await page.click('#kwBack');
      await page.click('#kwDolu .acl summary');
      await page.selectOption('#kwYeni', '10');
      await expect(page.locator('#kwHT')).toHaveText('8 / 13 kart');
      expect(await renk(page)).toBe('ok bu');
    });
  });

  test.describe('kayıt reddedilince', () => {
    test.use({ state: Object.assign({ failWrites: true }, state({ y: 5 }, { '2026-12-24': 9 }, { ...tek(1), ...yeni(5) })) });
    test('liste bitişi de cevaplar gibi sonra yeniden yazılır', async ({ page }) => {
      await page.goto('/#kelime');
      await calis(page);
      await expect(page.locator('#kwSt')).toHaveText('Kaydedilemedi');
      expect(await gunler(page)).toEqual(['2026-12-24']);
      await page.evaluate(() => { window.__TEST__.failWrites = false; kwYaz(); });
      await expect.poll(() => gunler(page)).toEqual(['2026-12-24', '2026-12-25', 'b2026-12-25']);
      expect(await page.evaluate(d => window.__fb.docs[d].s, DOC)).toEqual({ '2026-12-24': 9, '2026-12-25': 1, 'b2026-12-25': 1 });
    });
  });

  test.describe('gece yarısını geçince', () => {
    test.use({ state: state({ y: 5 }, { '2026-12-25': 12, '2026-12-24': 9 }, { ...tek(3), ...yeni(5) }) });
    test('kartlar yeni güne sayılır, yeni günün listesi bitmiş sayılmaz', async ({ page }) => {
      await page.goto('/#kelime');
      await page.click('#kwGo');
      await expect(page.locator('#kwC .kwc')).toBeVisible();
      await page.clock.setFixedTime(new Date('2026-12-26T00:05:00+01:00'));
      await calis(page, true);
      // Dün başlanan beş kelimenin tekrarı ve beş yeni kelime kaldı
      await expect(page.locator('.kwhs')).toHaveText('3 gündür üst üste çalışıyorsun.');
      await expect(page.locator('[data-kwt=yine]')).toHaveText('Devam et (10 kaldı)');
      await page.evaluate(() => db.waitForPendingWrites());
      expect(await gunler(page)).toEqual(['2026-12-24', '2026-12-25', '2026-12-26']);
      await page.click('[data-kwt=kapat]');
      await expect(page.locator('#kwHT')).toHaveText('3 / 13 kart');
    });
  });

  test.describe('son cevaptan sonra gün dönerse', () => {
    test.use({ state: state({ y: 5 }, { '2026-12-24': 9 }, { ...tek(1), ...yeni(5) }) });
    test('bitiş, cevabın verildiği güne yazılır', async ({ page }) => {
      await page.goto('/#kelime');
      await page.click('#kwGo');
      await expect(page.locator('.kwc')).toBeVisible(); // çalışma adres değişince başlar: kwO ondan sonra dolu
      await page.click(`[data-kwc="${await page.evaluate(() => kwO.sik.indexOf(kwDogruSik(kwO.tur, kwO.q[0].x)))}"]`);
      await page.clock.setFixedTime(new Date('2026-12-26T00:01:00+01:00'));
      await page.click('[data-kwt=devam]');
      await expect(page.locator('#kwC h2')).toHaveText('Bitti');
      await page.evaluate(() => db.waitForPendingWrites());
      expect(await gunler(page)).toEqual(['2026-12-24', '2026-12-25', 'b2026-12-25']);
      expect(await page.evaluate(() => kwBekB)).toBe('');
    });
  });

  test.describe('önceden "biliyorum" denen kelimenin tekrarı', () => {
    test.use({ state: state({ y: 5 }, { '2026-12-24': 9 }, { e1: [7, '2026-12-25', ''], ...yeni(5) }) });
    test('yapılan karta sayılır; bugün "biliyorum" denen sayılmaz', async ({ page }) => {
      await page.goto('/#kelime');
      await expect(page.locator('#kwHT')).toHaveText('5 / 6 kart');
      await page.evaluate(() => { kwPut(null, { i: { e9: kwBildi() } }); });
      await expect(page.locator('#kwHT')).toHaveText('5 / 6 kart');
      await page.click('#kwGo');
      await expect(page.locator('.kwc')).toBeVisible();
      await page.evaluate(() => { kwCevap(true, 1); });
      await page.click('[data-kwt=devam]');
      await page.click('[data-kwt=kapat]');
      await expect(page.locator('#kwHT')).toHaveText('6 / 6 kart ✓');
    });
  });

  test.describe('bitmeyince', () => {
    test.use({ state: state({ y: 5 }, { '2026-12-24': 9, '2026-12-23': 1 }, { ...tek(2), e3: [2, '2026-12-28', '2026-12-01'] }) });
    test('kalan kart düğmede; konu çalışılınca listede kalan ayrıca yazılır', async ({ page }) => {
      await page.goto('/#kelime');
      await calis(page);
      await expect(page.locator('.kwhs')).toHaveText('3 gündür üst üste çalışıyorsun.');
      await expect(page.locator('.kwhs')).not.toHaveClass(/dog/);
      await expect(page.locator('[data-kwt=yine]')).toHaveText('Devam et (5 kaldı)');
      expect(await gunler(page)).toEqual(['2026-12-23', '2026-12-24', '2026-12-25']);
      expect(await renk(page)).toBe('yari bu');
      // Zorlandıkların (konu): kendi kelimeleri bitti, bugünün listesi duruyor
      await page.evaluate(([d, i]) => window.__fb.put(d, { i }, true), [DE, J({ e9: [2, '2026-12-25', '2026-12-01', 3] })]);
      await page.click('#kwBack');
      await page.click('#kwL [data-kwk=zor]');
      await page.click('#kwKGo');
      await calis(page, true);
      await expect(page.locator('.kwhs')).toHaveText('Bugünün listesinde 5 kart kaldı.');
    });
  });
});

test.describe('İlerleme ekranı', () => {
  const i = { e1: [1, '2026-12-20', '2026-12-01', 3], e2: [3, '2026-12-25', '2026-12-01'], e3: [4, '2026-12-26', '2026-12-01'], e4: [5, '2026-12-31', '2026-12-01'], e5: [6, '2027-01-01', '2026-12-01'], e6: [7, '2027-04-01', ''], silinmis: [7, '2026-12-25', ''] };
  test.use({ state: state({}, { '2026-12-25': 4, '2026-12-24': 10, '2026-12-23': 12, '2026-11-26': 5, '2026-11-25': 8, '2026-11-01': 90 }, i, { [BS]: { t: 1, i: J({ a1: [4, '2026-12-28', '2026-12-01'], a2: [2, '2026-12-28', '2026-12-01'] }) } }) });
  const cubuk = (page, id) => page.locator(`#${id} .kwcb`).evaluateAll(l => l.map(x => [x.querySelector('span').textContent, +x.querySelector('b').textContent, x.querySelector('i>i').style.width]));

  test('günler, kelime durumu, gelecek tekrarlar ve diller doğru sayılır', async ({ page }) => {
    await page.goto('/#kelime');
    await page.getByRole('link', { name: 'Ayrıntılar' }).click();
    await expect(page.locator('#kwIS > div')).toHaveCount(3);
    // Son 30 gün 26 Kasım'da başlar: 25 Kasım sayılmaz
    expect(await say(page, 'kwIS')).toEqual({ 'Üst üste gün': '3', 'En uzun seri': '3', 'Cevap (30 gün)': '31' });
    const g = await page.locator('#kwIG > *').evaluateAll(l => l.map(x => [x.textContent, x.className, x.getAttribute('aria-label')]));
    expect(g).toHaveLength(42);
    expect(g.slice(0, 7).map(x => x[0])).toEqual(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']);
    // 23 Kasım Pazartesi – 27 Aralık Pazar
    expect(g[7][0]).toBe('23');
    expect(g[41].slice(0, 2)).toEqual(['27', 'gel']);
    const dolu = g.slice(7).filter(x => x[1] && x[1] !== 'gel');
    expect(dolu).toEqual([['25', 'yari', '25 Kasım Çarşamba: 8 cevap'], ['26', 'yari', '26 Kasım Perşembe: 5 cevap'], ['23', 'ok', '23 Aralık Çarşamba: 12 cevap, liste tamam'], ['24', 'ok', '24 Aralık Perşembe: 10 cevap, liste tamam'], ['25', 'yari bu', '25 Aralık Cuma: 4 cevap']]);
    await expect(page.locator('#kwID')).toHaveText('Almanca kelimeler');
    const n = await page.evaluate(() => kwHepsi().length);
    await expect(page.locator('#kwIDL > span')).toHaveText(['İyice yerleşti: 2', 'Yeni öğrenildi: 2', 'Öğreniliyor: 2', `Henüz çalışılmadı: ${n - 6}`]);
    // Geciken tekrar bugüne, bir hafta sonrası hiçbir güne; listede olmayan kelime sayılmaz
    const t = await page.locator('#kwITL > *').evaluateAll(l => l.map(x => [x.getAttribute('aria-label'), x.querySelector('b').textContent, x.querySelector('span').textContent, x.querySelector('i').offsetHeight, x.className]));
    expect(t).toEqual([['Bugün: 2 kart', '2', 'Cum', 48, 'bu'], ['Yarın: 1 kart', '1', 'Cmt', 24, ''], ['Pazar: 0 kart', '0', 'Paz', 0, ''], ['Pazartesi: 0 kart', '0', 'Pzt', 0, ''], ['Salı: 0 kart', '0', 'Sal', 0, ''], ['Çarşamba: 0 kart', '0', 'Çar', 0, ''], ['Perşembe: 1 kart', '1', 'Per', 24, '']]);
    // Kapalı başlık sayıları yazar, açılınca çubukları görünür
    await expect(page.locator('#kwILO')).toHaveText('Almanca 5, Boşnakça 1');
    await expect(page.locator('#kwIL')).toBeHidden();
    await page.click('#kwILW summary');
    await expect(page.locator('#kwIL')).toBeVisible();
    expect((await cubuk(page, 'kwIL')).map(x => x.slice(0, 2))).toEqual([['Almanca', 5], ['Boşnakça', 1]]);
    // Başka cihazda çalışılınca ekran kendiliğinden yenilenir; Geri ana ekrana döner
    await page.evaluate(d => window.__fb.put(d, { s: { '2026-12-25': 9 } }, true), DOC);
    await expect(page.locator('#kwIG .bu')).toHaveAttribute('aria-label', '25 Aralık Cuma: 9 cevap');
    await expect(page.locator('#kwIG .bu')).toHaveClass('yari bu');
    await page.evaluate(d => window.__fb.put(d, { s: { 'b2026-12-25': 1 } }, true), DOC);
    await expect(page.locator('#kwIG .bu')).toHaveClass('ok bu');
    await page.click('#kwBack');
    await expect(page.locator('#kwDolu')).toBeVisible();
  });

  test('sayfa yenilenince İlerleme ekranı açık kalır; hafta Y Takvim ayarındaki günle başlar', async ({ page }) => {
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIG > *')).toHaveCount(42);
    await page.reload();
    await expect(page.locator('#kwIK')).toBeVisible();
    // Ayar başka cihazda değişti (ya da takvim, kelimelerden sonra yüklendi)
    await page.evaluate(() => window.__fb.put('users/u-recep/apps/takvim', { cfg: '{"ilk":0}' }, true));
    await expect(page.locator('#kwIG > *').first()).toHaveText('Paz');
    const g = await page.locator('#kwIG > *').allTextContents();
    expect([g[7], g[41]]).toEqual(['22', '26']);
  });
});

test.describe('hedef değişince', () => {
  // 2 Ocak 2027'den önceki günler o günkü kart hedefiyle (h, yoksa 10), sonrakiler listenin bitişiyle işaretli
  test.use({ state: state({ h: 20 }, { '2026-12-30': 25, '2026-12-31': 19, '2027-01-01': 20, '2027-01-02': 50, '2027-01-03': 5, 'b2027-01-03': 1, '2027-01-04': 20 }) });
  test('eski günlerin işareti aynen kalır', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00+01:00'));
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIG > *')).toHaveCount(42);
    const g = await page.locator('#kwIG > span').evaluateAll(l => l.filter(x => x.className && !x.classList.contains('gel')).map(x => [x.textContent, x.className]));
    expect(g, 'bugün çalışılmadı').toEqual([['30', 'ok'], ['31', 'yari'], ['1', 'ok'], ['2', 'yari'], ['3', 'ok'], ['4', 'yari'], ['5', ' bu']]);
    // Çok kart cevaplamak yetmez, liste bitince işaretlenir
    await page.evaluate(d => window.__fb.put(d, { s: { '2027-01-05': 200 } }, true), DOC);
    await expect(page.locator('#kwIG .bu')).toHaveClass('yari bu');
    await page.evaluate(() => { kwPut(null, { i: Object.fromEntries(kwHaz('de').slice(0, 10).map(x => [x.id, [1, '2027-01-06', '2027-01-05']])) }); });
    await expect(page.locator('#kwIG .bu')).toHaveClass('ok bu');
  });
});

test.describe('dil seçilmemişken', () => {
  test.use({ state: { user: RECEP, docs: {} } });
  test('İlerleme ekranı önce dil seçmeyi söyler', async ({ page }) => {
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIY')).toHaveText('Önce bir dil seç.');
    await expect(page.locator('#kwIK')).toBeHidden();
  });
});

test.describe('hiç çalışılmamışken', () => {
  test.use({ state: state({}, {}) });
  test('sayılar sıfır, tek dilde dil bölümü yok', async ({ page }) => {
    await page.goto('/#kwilerle');
    await expect(page.locator('#kwIS > div')).toHaveCount(3);
    expect(await say(page, 'kwIS')).toEqual({ 'Üst üste gün': '0', 'En uzun seri': '0', 'Cevap (30 gün)': '0' });
    await expect(page.locator('#kwIDL > span')).toHaveText(['İyice yerleşti: 0', 'Yeni öğrenildi: 0', 'Öğreniliyor: 0', 'Henüz çalışılmadı: 1000']);
    await expect(page.locator('#kwIA')).toBeHidden();
  });
});
