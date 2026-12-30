const { test, expect } = require('./fixtures');

// Y Anımsatıcı: akıllı listeler, kendi listeler, hızlı ekleme, form (gün/saat/tekrar/bayrak/öncelik/alt görev),
// tamamlama (tekrarlanan bir sonraki güne geçer), geri alma, arama, liste silme, hatırlatma bildirimi, ana menü kartı.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00'); // 10 Aralık 2026 Perşembe
const items = page => page.evaluate(d => Object.fromEntries(Object.entries((window.__fb.docs[d] || {}).r || {}).map(([k, v]) => [k, JSON.parse(v)])), DOC);
const lists = page => page.evaluate(d => JSON.parse((window.__fb.docs[d] || {}).l || 'null'), DOC);
const seed = (page, r, l) => page.evaluate(([d, r, l]) => window.__fb.put(d, Object.assign({ v: 1, t: 1, r: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, JSON.stringify(v)])) }, l ? { l: JSON.stringify(l) } : {})), [DOC, r, l]);
const tile = (page, k) => page.locator(`#anTiles [data-anl="${k}"]`);
const row = (page, n) => page.locator('#anL .anr').filter({ hasText: n });

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Y Anımsatıcı', () => {
  test.use({ state: { user: RECEP } });

  test('ana menüden açılır; liste eklenir, hızlı eklenir, tamamlanır ve geri alınır', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#ana');
    await page.click('.tile >> text=Y Anımsatıcı');
    await expect(page).toHaveURL(/#animsatici$/);
    await expect(page.locator('#anSt')).toHaveText('Kaydedildi');
    await expect(tile(page, 'bugun')).toContainText('0');
    await expect(page.locator('#anLs .anlr')).toHaveText(['Anımsatıcılar0']);
    // Yeni liste
    await page.click('#anLAdd');
    await expect(page.locator('#anLFH')).toHaveText('Yeni liste');
    await page.fill('#anLN', 'Market');
    await page.click('#anLCols [data-anc="2"]');
    await page.click('#anLForm button[type=submit]');
    await expect(page).toHaveURL(/#anliste$/);
    await expect(page.locator('#anLH')).toHaveText('Market');
    const ls = await lists(page);
    expect(ls.map(l => l.n)).toEqual(['Anımsatıcılar', 'Market']);
    expect(ls[1].c).toBe(2);
    // Hızlı ekle: bu listeye, tarihsiz
    await page.fill('#anQI', 'Süt');
    await page.press('#anQI', 'Enter');
    await page.fill('#anQI', 'Yumurta');
    await page.click('#anQF button');
    await expect(page.locator('#anL .anr')).toHaveCount(2);
    let r = Object.values(await items(page));
    expect(r.map(x => [x.n, x.l, x.d])).toEqual([['Süt', ls[1].id, undefined], ['Yumurta', ls[1].id, undefined]]);
    // Tamamla → listeden çıkar, geri al → döner
    await row(page, 'Süt').locator('.anck').click();
    await expect(row(page, 'Süt')).toHaveCount(0);
    await expect(page.locator('#undoT')).toHaveText('Tamamlandı: Süt');
    await page.click('#undoB');
    await expect(row(page, 'Süt')).toHaveCount(1);
    await row(page, 'Süt').locator('.anck').click();
    // Tamamlananları göster
    await expect(page.locator('#anDoneT')).toHaveText('Tamamlananları göster (1)');
    await page.click('#anDoneT');
    await expect(page.locator('#anL .anr.done')).toHaveText(/Süt/);
    // Ana ekranda sayılar
    await page.click('#anBack');
    await expect(page.locator('#anLs .anlr').nth(1)).toHaveText('Market1');
    await expect(tile(page, 'tum')).toContainText('1');
    await expect(page.locator('#anDoneL')).toContainText('1');
    // Tamamlanan listesi ve hepsini sil (geri alınabilir)
    await page.click('#anDoneL');
    await expect(page.locator('#anLH')).toHaveText('Tamamlanan');
    await expect(page.locator('#anQF')).toBeHidden();
    await page.click('#anClr');
    await expect(page.locator('#anL')).toContainText('Tamamlanan anımsatıcı yok.');
    expect(Object.values(await items(page)).map(x => x.n)).toEqual(['Yumurta']);
    await page.click('#undoB');
    await expect(page.locator('#anL .anr')).toHaveCount(1);
  });

  test('liste eklemek, düzenlemek ve boş listeyi silmek anımsatıcılara dokunmaz', async ({ page }) => {
    // Boş haritayla (r: {}) yazmak gerçek Firestore'da bütün anımsatıcıları siliyordu (1.162 ve öncesi)
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#animsatici');
    await expect(page.locator('#anSt')).toHaveText('Kaydedildi');
    await seed(page, { a: { n: 'Kira öde', d: '2026-12-11' }, b: { n: 'Süt al' } });
    const once = await items(page);
    expect(Object.keys(once)).toEqual(['a', 'b']);
    const duruyor = async neden => {
      await expect(page.locator('#anSt'), neden).toHaveText('Kaydedildi');
      expect(await items(page), neden).toEqual(once);
      expect(await page.evaluate(() => Object.keys(AN)), neden).toEqual(['a', 'b']);
    };
    await page.click('#anLAdd');
    await page.fill('#anLN', 'Market');
    await page.click('#anLForm button[type=submit]');
    await expect(page.locator('#anLH')).toHaveText('Market');
    await duruyor('liste eklenince');
    await page.click('#anLEd');
    await page.fill('#anLN', 'Pazar');
    await page.click('#anLForm button[type=submit]');
    await expect(page.locator('#anLH')).toHaveText('Pazar');
    await duruyor('liste adı değişince');
    await page.click('#anLEd');
    await page.click('#anLDel');
    await expect(page.locator('#undoT')).toHaveText('"Pazar" listesi silindi');
    await duruyor('boş liste silinince');
    await page.click('#undoB');
    await duruyor('boş liste geri alınınca');
    expect((await lists(page)).map(l => l.n)).toEqual(['Anımsatıcılar', 'Pazar']);
  });

  test('form: gün, saat, tekrar, bayrak, öncelik, alt görevler; tekrarlanan tamamlanınca sonraki güne geçer', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#animsatici');
    await expect(page.locator('#anSt')).toHaveText('Kaydedildi');
    await page.click('#anAdd');
    await expect(page.locator('#anFormH')).toHaveText('Yeni anımsatıcı');
    await page.click('#anForm button[type=submit]');
    await expect(page.locator('#anErr')).toHaveText('Başlık yaz.');
    await page.fill('#anN', 'Vitamin iç');
    // Not, alt görev ve öncelik kapalı bölümde
    await expect(page.locator('#anNot')).toBeHidden();
    await expect(page.locator('#anDetS')).toHaveText('İsteğe bağlı');
    await page.click('#anDet summary');
    await page.fill('#anNot', 'Yemekten sonra');
    // Saat seçince gün bugün olur
    await page.fill('#anS', '20:00');
    await expect(page.locator('#anD')).toHaveValue('2026-12-10');
    await expect(page.locator('#anRemNote')).toBeVisible();
    await page.selectOption('#anR', 'hi');
    // Aralık sorulmaz, son gün seçilebilir
    await expect(page.locator('#anI')).toBeHidden();
    await expect(page.locator('#anU')).toBeVisible();
    await page.check('#anF');
    await page.selectOption('#anP', '3');
    await page.fill('#anSubN', 'D vitamini');
    await page.press('#anSubN', 'Enter');
    await page.fill('#anSubN', 'Omega 3');
    await page.click('#anSubB');
    await page.locator('[data-ansc="0"]').check();
    await page.click('#anDet summary');
    await expect(page.locator('#anDetS')).toHaveText('Not · 2 alt görev · Yüksek öncelik · Bayraklı');
    await page.click('#anForm button[type=submit]');
    const [[id, x]] = Object.entries(await items(page));
    expect(x).toMatchObject({ n: 'Vitamin iç', not: 'Yemekten sonra', d: '2026-12-10', s: '20:00', r: 'h', w: [1, 2, 3, 4, 5], f: 1, p: 3, a: [['D vitamini', 1], ['Omega 3', 0]] });
    expect(x.l).toBeUndefined();
    // Akıllı listeler
    await page.goto('/#animsatici');
    await expect(tile(page, 'bugun')).toContainText('1');
    await expect(tile(page, 'plan')).toContainText('1');
    await expect(tile(page, 'bayrak')).toContainText('1');
    await page.click('[data-anl="bugun"]');
    await expect(row(page, 'Vitamin iç')).toContainText('!!!');
    await expect(row(page, 'Vitamin iç')).toContainText('Bugün 20:00');
    await expect(row(page, 'Vitamin iç')).toContainText('Hafta içi her gün');
    await expect(row(page, 'Vitamin iç')).toContainText('1/2 alt görev');
    // Tamamla: Perşembe → Cuma, alt görevler sıfırlanır
    await row(page, 'Vitamin iç').locator('.anck').click();
    await expect(page.locator('#undoT')).toHaveText('Sonraki: Yarın 20:00');
    let y = (await items(page))[id];
    expect(y.d).toBe('2026-12-11');
    expect(y.ok).toBeUndefined();
    expect(y.a).toEqual([['D vitamini', 0], ['Omega 3', 0]]);
    await expect(page.locator('#anL')).toContainText('Bugün için anımsatıcı yok.');
    // Cuma'dan sonra hafta sonu atlanır → Pazartesi
    await page.click('#anBack');
    await page.click('[data-anl="plan"]');
    await row(page, 'Vitamin iç').locator('.anck').click();
    expect((await items(page))[id].d).toBe('2026-12-14');
    // Düzenle: tekrarı kaldır, tamamla → Tamamlanan
    await row(page, 'Vitamin iç').locator('.anb').click();
    await expect(page.locator('#anFormH')).toHaveText('Anımsatıcı');
    await expect(page.locator('#anR')).toHaveValue('hi');
    await expect(page.locator('#anSubL [data-anst]')).toHaveCount(2);
    await page.selectOption('#anR', '');
    await page.click('#anForm button[type=submit]');
    await row(page, 'Vitamin iç').locator('.anck').click();
    y = (await items(page))[id];
    expect(y.r).toBeUndefined();
    expect(y.ok).toBeGreaterThan(0);
  });

  test('gecikmiş kırmızı; ana menü kartı; arama; bozuk veri atlanır; liste silinir ve geri alınır', async ({ page }) => {
    await page.clock.setFixedTime(PERSEMBE);
    await page.goto('/#ana');
    await seed(page, {
      a1: { n: 'Fatura öde', d: '2026-12-08', l: 'is' },
      a2: { n: 'Spor çantası', d: '2026-12-10', s: '18:00' },
      a3: { n: 'Kitap oku', not: 'Sabah romanı' },
      bad: { d: '2026-12-10' }
    }, [{ id: 'g', n: 'Anımsatıcılar', c: 1 }, { id: 'is', n: 'İş', c: 3 }]);
    const card = page.locator('#hTodayL .htr').filter({ hasText: 'Anımsatıcı' });
    await expect(card).toContainText('2 bugün · 1 gecikmiş · 18:00 Spor çantası');
    await card.click();
    await expect(page).toHaveURL(/#anliste$/);
    await expect(page.locator('#anLH')).toHaveText('Bugün');
    await expect(page.locator('#anL .anr')).toHaveCount(2);
    await expect(row(page, 'Fatura öde').locator('.anlate')).toHaveText('8 Ara');
    await expect(row(page, 'Fatura öde')).toContainText('İş');
    await expect(row(page, 'Spor çantası').locator('.anlate')).toHaveCount(0);
    await expect(page.locator('#anL .anh')).toHaveText([/^Gecikmiş/, 'Bugün']);
    // Planlı: gecikmiş grubu
    await page.click('#anBack');
    await page.click('[data-anl="plan"]');
    await expect(page.locator('#anL .anh').first()).toHaveText(/^Gecikmiş/);
    // Arama: nottan da bulur
    await page.click('#anBack');
    await expect(page.locator('#anQL')).toBeHidden();
    await page.click('#anAra');
    await expect(page.locator('#anQ')).toBeFocused();
    await page.fill('#anQ', 'roman');
    await expect(page.locator('#anRes .anr')).toHaveText([/Kitap oku/]);
    await expect(page.locator('#anHome')).toBeHidden();
    await page.click('#anAra');
    await expect(page.locator('#anQL')).toBeHidden();
    await expect(page.locator('#anHome')).toBeVisible();
    // Listeyi sil: içindekiler de silinir; geri al
    await page.click('#anLs [data-anl="is"]');
    await page.click('#anLEd');
    await expect(page.locator('#anLN')).toHaveValue('İş');
    await page.click('#anLDel');
    await expect(page).toHaveURL(/#animsatici$/);
    await expect(page.locator('#anLs .anlr')).toHaveCount(1);
    expect(Object.keys(await items(page)).sort()).toEqual(['a2', 'a3', 'bad']);
    await page.click('#undoB');
    await expect(page.locator('#anLs .anlr')).toHaveCount(2);
    expect((await items(page)).a1.n).toBe('Fatura öde');
    // Varsayılan liste silinemez
    await page.click('#anLs [data-anl="g"]');
    await page.click('#anLEd');
    await expect(page.locator('#anLDel')).toBeHidden();
  });

  test('zamanı gelen anımsatıcı uygulama içinde gösterilir; telefon takvimine .ics', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-10T13:50:00+01:00') });
    await page.goto('/#animsatici');
    await seed(page, { b1: { n: 'İlacı al', d: '2026-12-10', s: '14:00', r: 'g' } });
    await expect(page.locator('#tkToast')).toBeHidden();
    await page.clock.runFor(11 * 60 * 1000);
    await expect(page.locator('#tkToast')).toBeVisible();
    await expect(page.locator('#tkToastT')).toHaveText('İlacı al · Anımsatıcı · 14:00');
    await page.click('#tkToastX');
    await page.click('[data-anl="bugun"]');
    await row(page, 'İlacı al').locator('.anb').click();
    const dl = page.waitForEvent('download');
    await page.click('#anIcs');
    const f = await dl;
    const txt = require('fs').readFileSync(await f.path(), 'utf8');
    expect(txt).toContain('SUMMARY:İlacı al');
    expect(txt).toContain('DTSTART:20261210T140000');
    expect(txt).toContain('RRULE:FREQ=DAILY');
    expect(txt).toContain('BEGIN:VALARM');
  });
});
