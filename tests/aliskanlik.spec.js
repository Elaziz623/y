// Y Alışkanlık: örnekten ekleme, işaretleme ve geri alma, günde birkaç kez, seri, haftada N kez, seçili günler, geçmiş gün, izin günü, form, bitirme, silme.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/aliskanlik', AY = DOC + '/ay/';
const SIMDI = new Date('2026-12-23T10:00:00+01:00'); // çarşamba
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const isaret = (page, ay = '2026-12') => page.evaluate(d => (window.__fb.docs[d] || {}).k || {}, AY + ay);
const kayit = page => page.evaluate(d => Object.values((window.__fb.docs[d] || {}).h || {}).map(x => JSON.parse(x)), DOC);
const satir = (page, ad) => page.locator('.alr', { hasText: ad });
const gunler = (id, l) => Object.fromEntries(l.map(g => [id + '_' + String(g).padStart(2, '0'), 1]));

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('ilk açılış', () => {
  test.use({ state: { user: RECEP, docs: {} } });

  test('örnekten eklenir, işaretlenir, geri alınır', async ({ page }) => {
    await page.goto('/#ana');
    await page.click('.tile >> text=Y Alışkanlık');
    await expect(page.locator('#alBos')).toBeVisible();
    await page.click('#alOrn >> text=Kitap oku');
    await expect(satir(page, 'Kitap oku')).toBeVisible();
    expect(await kayit(page)).toMatchObject([{ n: 'Kitap oku', b: '2026-12-23' }]);
    const b = satir(page, 'Kitap oku').locator('.alc');
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#alSay')).toHaveText('Hepsi tamam');
    expect(Object.values(await isaret(page))).toEqual([1]);
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'false');
    expect(await isaret(page)).toEqual({});
    await page.click('#undoB');
    await expect(b).toHaveAttribute('aria-pressed', 'true');
  });

  test('form: ad ve gün ister, haftada kaç gün ve günde kaç kez kaydeder', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await page.click('#alAdd');
    await page.click('#alF [type=submit]');
    await expect(page.locator('#alFE')).toContainText('adını yaz');
    await page.fill('#alFN', '<b>Koşu</b>');
    await page.click('[data-als="w"]');
    await page.click('#alF [type=submit]');
    await expect(page.locator('#alFE')).toHaveText('En az bir gün seç.');
    await page.click('[data-als="h"]');
    await page.selectOption('#alFH', '2');
    await page.selectOption('#alFK', '3');
    await page.click('#alF [type=submit]');
    await expect(page.locator('#alL .alb b')).toHaveText('<b>Koşu</b>');
    expect(await kayit(page)).toMatchObject([{ hf: 2, k: 3 }]);
    expect((await kayit(page))[0].w).toBeUndefined();
  });
});

test.describe('dolu veri', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 1, t: 1, h: J({ su: { n: 'Su iç', k: 3, b: '2026-12-01', t: 1 }, kitap: { n: 'Kitap oku', b: '2026-11-29', t: 2 }, kosu: { n: 'Koşu', hf: 2, b: '2026-12-01', t: 3 },
      ders: { n: 'Ders çalış', w: [1, 3, 5], b: '2026-12-10', t: 4 }, cmt: { n: 'Temizlik', w: [6], b: '2026-12-01', t: 5 }, bozuk: { b: 1 } }) },
    [AY + '2026-11']: { t: 1, k: gunler('kitap', [29, 30]) },
    // kitap: 29 Kas–5 Ara (7 gün), 20–22 Ara (3 gün); koşu: 7–13 ve 14–20 haftaları; ders: Pzt/Çar/Cum 16, 18, 21
    [AY + '2026-12']: { t: 1, k: { ...gunler('kitap', [1, 2, 3, 4, 5, 20, 21, 22]), ...gunler('kosu', [8, 9, 15, 19, 22]), ...gunler('ders', [16, 18, 21]) } }
  } } });

  test('seriler: her gün, seçili günler, haftada N gün; bugün yapılmadıysa bozulmaz', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await expect(satir(page, 'Kitap oku')).toContainText('3 gün üst üste');
    await expect(satir(page, 'Ders çalış')).toContainText('3 kez üst üste');
    await expect(satir(page, 'Koşu')).toContainText('Bu hafta 1 / 2 · 2 hafta üst üste');
    await expect(page.locator('#alDig .alr')).toHaveText(/Temizlik/);
    await satir(page, 'Kitap oku').locator('.alc').click();
    await expect(satir(page, 'Kitap oku')).toContainText('4 gün üst üste');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await expect(page.locator('#alDO b')).toHaveText(['4', '7', '11 / 25']);
  });

  test('günde birkaç kez: her dokunuş bir artırır, dolunca sıfırlanır ve geri alınır', async ({ page }) => {
    await page.goto('/#aliskanlik');
    const b = satir(page, 'Su iç').locator('.alc');
    await b.click(); await b.click();
    await expect(b).toHaveText('2/3');
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await b.click();
    await expect(b).toHaveText('0/3');
    await page.click('#undoB');
    expect((await isaret(page)).su_23).toBe(3);
  });

  test('geçmiş gün şeritten ve aydan işaretlenir, ileri gün işaretlenmez', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await expect(page.locator('[data-alg="2026-12-24"]')).toBeDisabled();
    await page.click('#alPrev');
    await page.click('[data-alg="2026-12-19"]');
    await satir(page, 'Temizlik').locator('.alc').click();
    expect((await isaret(page)).cmt_19).toBe(1);
    await satir(page, 'Kitap oku').locator('.alb').click();
    await page.click('[data-alt="2026-12-19"]');
    await expect(page.locator('#alDO b').first()).toHaveText('4');
    await expect(page.locator('[data-alt="2026-12-24"]')).toBeDisabled();
    await page.click('#alDPv');
    await expect(page.locator('#alDM')).toHaveText('Kasım 2026');
    await expect(page.locator('#alDG .ok')).toHaveCount(2);
  });

  test('bitirilen listeden kalkar, silinen işaretleriyle gider; ikisi de geri alınır', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await page.click('#alDE');
    await expect(page.locator('#alFN')).toHaveValue('Kitap oku');
    await page.click('#alFAr');
    await expect(satir(page, 'Kitap oku')).toHaveCount(0);
    await expect(page.locator('#alArS')).toHaveText('1 alışkanlık');
    await page.click('#undoB');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await page.click('#alDE');
    await page.click('#alFDel');
    await expect(satir(page, 'Kitap oku')).toHaveCount(0);
    expect(await isaret(page, '2026-11')).toEqual({});
    expect((await isaret(page)).kosu_22).toBe(1);
    await page.click('#undoB');
    await expect(satir(page, 'Kitap oku')).toContainText('3 gün üst üste');
    expect(Object.keys(await isaret(page, '2026-11'))).toHaveLength(2);
  });

  test('hedef değişince geçmiş günler eski hedefle sayılır', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await page.click('#alDE');
    await page.selectOption('#alFK', '2');
    await page.click('#alF [type=submit]');
    await expect(page.locator('#alDO b').first()).toHaveText('3');
    await page.click('[data-alt="2026-12-23"]');
    await expect(page.locator('#alDO b').first()).toHaveText('3');
    await page.click('[data-alt="2026-12-23"]');
    await expect(page.locator('#alDO b').first()).toHaveText('4');
    expect((await kayit(page)).find(x => x.n === 'Kitap oku').e).toEqual([{ d: '2026-12-23' }]);
  });

  test('yeni alışkanlık dünü eksik yapmaz; haftalık hedef dolunca bugün beklenmez', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await page.click('[data-alg="2026-12-21"]');
    await satir(page, 'Su iç').locator('.alc').click({ clickCount: 3 });
    await expect(page.locator('#alSay')).toHaveText('Hepsi tamam'); // koşu o gün yapılmadı ama eksik sayılmaz
    await page.click('[data-alg="2026-12-23"]');
    await page.click('#alAdd');
    await page.fill('#alFN', 'Yeni');
    await page.click('#alF [type=submit]');
    await expect(page.locator('#alSay')).toHaveText('0 / 5');
    await page.click('[data-alg="2026-12-21"]');
    await expect(page.locator('#alSay')).toHaveText('Hepsi tamam');
    await satir(page, 'Koşu').locator('.alc').click();
    await page.click('[data-alg="2026-12-23"]');
    await expect(page.locator('#alDig')).toContainText('Bu hafta 2 / 2');
    await expect(page.locator('#alSay')).toHaveText('0 / 4');
  });

  test('bitirilip yeniden başlatılınca aradaki günler seriyi bozmaz', async ({ page }) => {
    await page.goto('/#aliskanlik');
    const ar = async () => { await page.click('#alDE'); await page.click('#alFAr'); };
    await satir(page, 'Kitap oku').locator('.alb').click();
    await ar();
    await page.clock.setSystemTime(new Date('2026-12-27T10:00:00+01:00'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.click('#alArW summary');
    await page.click('#alArL .alar');
    await ar();
    await expect(satir(page, 'Kitap oku')).toContainText('3 gün üst üste');
    expect((await kayit(page)).find(x => x.n === 'Kitap oku').e).toEqual([{ d: '2026-12-23' }, { d: '2026-12-27', ar: 1 }]);
    // Haftalık hedefe geçince kaçırılmış geçmiş gün yine eksik görünür
    await page.click('#alPrev');
    await page.click('[data-alg="2026-12-19"]');
    await expect(page.locator('#alL')).toContainText('Kitap oku');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await page.click('#alDE');
    await page.click('[data-als="h"]');
    await page.click('#alF [type=submit]');
    await page.click('#alBack');
    await expect(page.locator('#alL')).toContainText('Kitap oku');
  });

  test('ayrıntıda sayfa yenilenince alışkanlık açık kalır', async ({ page }) => {
    await page.goto('/#aliskanlik');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await expect(page.locator('#alDN')).toHaveText('Kitap oku');
    await page.reload();
    await expect(page.locator('#alDN')).toHaveText('Kitap oku');
    await page.click('#alDE');
    await page.reload();
    await expect(page.locator('#alFN')).toHaveValue('Kitap oku');
  });

  test.describe('hafta pazar başlar', () => {
    test('takvim ayarı gelince şerit ona göre çizilir', async ({ page }) => {
      await page.goto('/#aliskanlik');
      await expect(page.locator('#alGun b').first()).toHaveText('21');
      await page.evaluate(() => db.collection('users').doc('u-recep').collection('apps').doc('takvim').set({ v: 1, t: 2, cfg: '{"ilk":0}' }, { merge: true }));
      await expect(page.locator('#alGun b').first()).toHaveText('20');
    });
  });

  test('hatırlatma: telefon takvimine tekrarlı etkinlik', async ({ page }) => {
    const { readFileSync } = require('fs');
    const indir = async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.click('#alHB')]); return readFileSync(await d.path(), 'utf8'); };
    await page.goto('/#aliskanlik');
    await satir(page, 'Ders çalış').locator('.alb').click();
    await page.click('#alHD summary');
    await page.fill('#alHS', '09:00'); // bugün (çarşamba) geçti: cumadan başlar
    let t = await indir();
    expect(t).toContain('DTSTART:20261225T090000');
    expect(t).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(t).toContain('BEGIN:VALARM');
    await expect(page.locator('#alHM')).toContainText('Pzt, Çar, Cum günleri 09:00');
    await page.click('#alBack');
    await satir(page, 'Kitap oku').locator('.alb').click();
    await expect(page.locator('#alHB')).toBeHidden();
    await page.click('#alHD summary');
    await expect(page.locator('#alHM')).toContainText('Y kapalıyken');
    await page.fill('#alHS', '21:30');
    t = await indir();
    expect(t).toContain('DTSTART:20261223T213000');
    expect(t).toContain('RRULE:FREQ=DAILY');
  });

  test('izin günü: seri bozulmaz, gün beklenmez, ayda görünür, kaldırılır', async ({ page }) => {
    await page.clock.setSystemTime(new Date('2026-12-24T10:00:00+01:00')); // perşembe: dün (23) hiçbir şey yapılmadı
    await page.goto('/#aliskanlik');
    await expect(satir(page, 'Kitap oku')).not.toContainText('üst üste');
    await page.click('[data-alg="2026-12-23"]');
    await expect(page.locator('#alSay')).toHaveText('0 / 3');
    await page.click('#alIz');
    expect((await isaret(page)).izin_23).toBe(1);
    await expect(page.locator('#alL')).toHaveText('İzin günü: serilerin bozulmaz. Yaptığın olursa yine işaretle.');
    await expect(page.locator('#alDig .alr')).toHaveCount(5);
    await expect(page.locator('#alSay')).toHaveText('');
    await expect(page.locator('[data-alg="2026-12-23"]')).toHaveAttribute('aria-label', /izin günü/);
    await expect(satir(page, 'Kitap oku')).toContainText('3 gün üst üste');
    await expect(satir(page, 'Ders çalış')).toContainText('3 kez üst üste');
    // İzin gününde yapılan yine sayılır
    await satir(page, 'Kitap oku').locator('.alc').click();
    await expect(page.locator('#alL .alr')).toHaveText(/Kitap oku4 gün üst üste/);
    await satir(page, 'Kitap oku').locator('.alc').click();
    // Ayrıntı: ayda işaretli, son 30 günde beklenen sayılmaz
    await satir(page, 'Kitap oku').locator('.alb').click();
    await expect(page.locator('#alDG .izin')).toHaveText('23');
    await expect(page.locator('#alDZ')).toBeVisible();
    await expect(page.locator('#alDO b')).toHaveText(['3', '7', '10 / 24']);
    await page.click('#alDPv');
    await expect(page.locator('#alDZ')).toBeHidden();
    await page.click('#alBack');
    await page.click('#alIz');
    expect((await isaret(page)).izin_23).toBeUndefined();
    await expect(page.locator('#alSay')).toHaveText('0 / 3');
    await expect(satir(page, 'Kitap oku')).not.toContainText('üst üste');
  });

  test('izin günü olan hafta haftalık seriyi bozmaz; bugün izinliyse ana menüde yazar', async ({ page }) => {
    await page.clock.setSystemTime(new Date('2026-12-30T10:00:00+01:00')); // geçen hafta (21–27) koşu 1 / 2 kaldı
    await page.goto('/#aliskanlik');
    await expect(satir(page, 'Koşu')).not.toContainText('üst üste');
    await page.click('#alPrev');
    await page.click('[data-alg="2026-12-25"]');
    await page.click('#alIz');
    await page.click('#alBu');
    await expect(satir(page, 'Koşu')).toContainText('2 hafta üst üste');
    await page.click('#alIz');
    await expect(page.locator('#alDig .alr')).toHaveCount(5);
    await page.click('#alBack');
    await expect(page.locator('#hTodayL')).toContainText('İzin günü');
  });

  test('ana menü satırı; gece yarısı yeni gün', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('0 / 4 · sıradaki Su iç');
    await page.goto('/#aliskanlik');
    await satir(page, 'Kitap oku').locator('.alc').click();
    await page.clock.setSystemTime(new Date('2026-12-24T00:05:00+01:00'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.locator('#alGun .on b')).toHaveText('24');
    await expect(satir(page, 'Kitap oku').locator('.alc')).toHaveAttribute('aria-pressed', 'false');
    await expect(satir(page, 'Kitap oku')).toContainText('4 gün üst üste');
  });
});
