// Y Ders: ders ekleme ve program, "Gelmedim" ve geri alma, devamsızlık hakkı, not sistemi, ortalama ve gereken not,
// ders silme (kayıtlarıyla) ve geri alma, ana menü satırı, bozuk veri, izin hatası, çıkış.
const { test, expect } = require('./fixtures');
const fs = require('fs');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/ders';
const SIMDI = new Date('2026-12-22T10:00:00+01:00'); // Salı
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
const oku = (page, m) => page.evaluate(([d, a]) => Object.fromEntries(Object.entries((window.__fb.docs[d] || {})[a] || {}).map(([k, v]) => [k, v.endsWith('}') ? JSON.parse(v) : v])), [DOC, m]);
const VERI = { [DOC]: { v: 1, t: 1, cfg: JSON.stringify({ ns: { k: 5, i: 10, g: 6 }, sonra: 1 }),
  d: J({ mat: { n: 'Matematik', c: 1, s: [[2, '09:00', '10:45', 'A201'], [4, '09:00', '10:45', 'A201']], hk: 4, kr: 6 }, sta: { n: 'Statik', s: [[2, '12:00', '12:45']], kr: 2 }, boz: 'x{', ad: { c: 1 } }),
  y: J({ y1: { d: 'mat', g: '2026-12-17', k: 2, s: '09:00' }, bozuk: { d: 'mat', g: '2026-13-40', k: 2 } }),
  n: J({ n1: { d: 'mat', a: 'Vize', p: 5.5, w: 40, c: 1 }, n2: { d: 'sta', a: 'Vize <b>x</b>', p: 9, c: 2 } }) } };

test.beforeEach(async ({ page }) => { await page.clock.install({ time: SIMDI }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('boş hesap', () => {
  test.use({ state: { user: RECEP } });

  test('ilk ders eklenir, programda görünür, gelmedim işaretlenir ve geri alınır', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).not.toContainText('Ders');
    await page.click('.tile >> text=Y Ders');
    await page.click('#drIlk');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drFE')).toHaveText('Dersin adını yaz.');
    await page.fill('#drFN', 'Fizik <i>1</i>');
    await page.click('#drFSA');
    await page.fill('.drsl [data-f="1"]', '11:00');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drFE')).toContainText('bitişi başlangıçtan sonra');
    await page.fill('.drsl [data-f="2"]', '12:30');
    await page.fill('.drsl [data-f="3"]', 'B 12');
    await expect(page.locator('.drsl [data-f="4"]')).toHaveAttribute('placeholder', '2 saat');
    await page.click('#drFSA');
    await page.locator('.drsl').nth(1).locator('[data-f="0"]').selectOption('2');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drFE')).toContainText('çakışıyor');
    await page.locator('.drsl').nth(1).locator('[data-f="0"]').selectOption('6');
    await page.click('#drFSA');
    await expect(page.locator('.drsl').nth(2).locator('[data-f="0"]')).toHaveValue('1'); // cumartesiden sonra pazartesi
    await page.locator('.drsl').nth(2).locator('[data-drsx]').click();
    await page.locator('.drsl').nth(1).locator('[data-f="0"]').selectOption('3');
    await expect(page.locator('.drsl').nth(1).locator('[data-f="1"]')).toHaveValue('11:00');
    await page.click('#drForm button[type=submit]');
    await expect(page).toHaveURL(/#ders$/);
    await expect(page.locator('#drL .drr')).toHaveCount(1);
    await expect(page.locator('#drL .drr')).toContainText('Fizik <i>1</i>');
    expect(Object.values(await oku(page, 'd'))).toEqual([{ n: 'Fizik <i>1</i>', s: [[2, '11:00', '12:30', 'B 12'], [3, '11:00', '12:30', 'B 12']] }]);
    await page.click('#drL [data-dry]');
    await expect(page.locator('#drL [data-dry]')).toHaveText('Gelmedin');
    await expect(page.locator('#undoT')).toContainText('2 saat devamsızlık eklendi');
    expect(Object.values(await oku(page, 'y'))).toEqual([{ d: expect.any(String), g: '2026-12-22', k: 2, s: '11:00' }]);
    await page.click('#undoB');
    await expect(page.locator('#drL [data-dry]')).toHaveText('Gelmedim');
    expect(await oku(page, 'y')).toEqual({});
    // Gelecek gün için gelmedim denemez
    await page.click('[data-drg="2026-12-23"]');
    await expect(page.locator('#drL .drr')).toHaveCount(1);
    await expect(page.locator('#drL [data-dry]')).toHaveCount(0);
  });

  test('not sistemi seçilmeden not eklenmez; 1 en iyi olan sistemde hesap doğru', async ({ page }) => {
    await page.goto('/#ders');
    await page.click('#drIlk');
    await page.fill('#drFN', 'Kimya');
    await page.click('#drForm button[type=submit]');
    await page.click('#drK .drk');
    await expect(page.locator('#drNF')).toBeHidden();
    await page.click('#drNsY a');
    await expect(page.locator('#drAK')).toHaveValue('');
    await page.click('#drSet button[type=submit]');
    await expect(page.locator('#drAE')).toContainText('En kötü ve en iyi');
    await page.selectOption('#drAS', { label: '6–1 (1 en iyi)' });
    await page.click('#drSet button[type=submit]');
    await expect(page).toHaveURL(/#drders$/);
    await expect(page.locator('#drNPL')).toHaveText('Not (6–1)');
    await page.fill('#drNA', 'Sınav');
    await page.fill('#drNP', '7');
    await page.click('#drNF button');
    await expect(page.locator('#drNE')).toHaveText('Not 1 ile 6 arasında olmalı.');
    await page.fill('#drNP', '5,5');
    await page.fill('#drNW', '50');
    await page.click('#drNF button');
    await expect(page.locator('#drNO .drbig')).toHaveText('5,5');
    await expect(page.locator('#drNO')).toContainText('geçme notunun altında');
    await expect(page.locator('#drNO')).toContainText('kalan %50 içinde en fazla 2,5 almalısın');
  });
});

test.describe('dolu hesap', () => {
  test.use({ state: { user: RECEP, docs: VERI } });

  test('bozuk kayıt atlanır; şimdiki ders, hak, ortalama ve ana menü satırı', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('Şimdi Matematik · A201 (+1)');
    await page.click('#hTodayL >> text=Matematik');
    await expect(page.locator('#drK .drk')).toHaveCount(2);
    await expect(page.locator('#drL .drr').first()).toContainText('Şimdi');
    await expect(page.locator('#drK .drk').first()).toContainText('Devamsızlık 2 / 4 saat · 2 saat kaldı');
    // (5,5×6 + 9×2) / 8
    await expect(page.locator('#drGO')).toContainText('6,38');
    await page.click('#drL [data-dry="mat"]');
    await expect(page.locator('#drK .drk').first()).toContainText('hakkın bitti');
    await page.click('#drPrev');
    await expect(page.locator('#drHT')).not.toHaveText('Bu hafta');
    await page.click('[data-drg="2026-12-17"]');
    await expect(page.locator('#drL [data-dry="mat"]')).toHaveText('Gelmedin');
    await page.click('#drBu');
    await expect(page.locator('#drGT')).toHaveText('Bugün');
  });

  test('ders ekranı: gereken not, elle devamsızlık, not silme ve geri alma', async ({ page }) => {
    await page.goto('/#ders');
    await page.click('#drK .drk');
    await expect(page.locator('#drNO')).toContainText('kalan %60 içinde en az 6,4 almalısın');
    await page.click('#drYAc');
    await page.fill('#drYK', '0');
    await page.click('#drYF button');
    await expect(page.locator('#drYE')).toContainText('Kaç ders saati');
    await page.fill('#drYK', '3');
    await page.fill('#drYN', 'Hastaydım');
    await page.click('#drYF button');
    await expect(page.locator('#drYL .drs')).toHaveCount(2);
    await expect(page.locator('#drYO')).toContainText('1 saat aştın');
    await page.click('#drNL .x');
    await expect(page.locator('#drNO')).toContainText('Not eklenmemiş');
    await page.click('#undoB');
    await expect(page.locator('#drNO .drbig')).toHaveText('5,5');
    // Ayar kaydı, bilinmeyen alanı korur
    await page.goto('/#drayar');
    await page.fill('#drAG', '7');
    await page.click('#drSet button[type=submit]');
    expect(await page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg), DOC)).toEqual({ ns: { k: 5, i: 10, g: 7 }, sonra: 1 });
  });

  test('ders düzenlenir; silinince kayıtları da silinir, geri alınınca hepsi döner', async ({ page }) => {
    await page.goto('/#ders');
    await page.click('#drK .drk');
    await page.click('#v-drders a[href="#drform"]');
    await page.fill('#drFN', 'Analiz');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drDN')).toHaveText('Analiz');
    expect((await oku(page, 'd')).mat).toEqual({ n: 'Analiz', c: 1, s: [[2, '09:00', '10:45', 'A201'], [4, '09:00', '10:45', 'A201']], hk: 4, kr: 6 });
    await page.click('#v-drders a[href="#drform"]');
    await page.click('#drFDel');
    await expect(page.locator('#drK .drk')).toHaveCount(1);
    expect(await page.evaluate(d => { const x = window.__fb.docs[d]; return ['d', 'y', 'n'].map(m => Object.keys(x[m]).sort()); }, DOC)).toEqual([['ad', 'boz', 'sta'], ['bozuk'], ['n2']]);
    await page.click('#undoB');
    await expect(page.locator('#drK .drk')).toHaveCount(2);
    expect((await oku(page, 'n')).n1.p).toBe(5.5);
  });

  test('saati değişen ya da elle eklenen devamsızlık iki kez sayılmaz; ders saati yazılınca o sayılır', async ({ page }) => {
    await page.goto('/#ders');
    await page.click('#drL [data-dry="mat"]');
    await page.click('#drK .drk');
    await page.click('#v-drders a[href="#drform"]');
    await page.locator('.drsl').first().locator('[data-f="1"]').fill('09:15');
    await page.locator('.drsl').first().locator('[data-f="4"]').fill('3');
    await page.click('#drForm button[type=submit]');
    await page.click('#drBack');
    await expect(page.locator('#drL [data-dry="mat"]')).toHaveText('Gelmedin');
    await page.click('#drL [data-dry="mat"]');
    await page.click('#drL [data-dry="mat"]');
    await expect(page.locator('#drK .drk').first()).toContainText('Devamsızlık 5 / 4 saat');
    await page.click('#drL [data-dry="mat"]');
    await page.click('#drK .drk');
    await page.click('#drYAc');
    await expect(page.locator('#drYK')).toHaveValue('3');
    await page.fill('#drYG', '2026-12-17');
    await page.locator('#drYG').dispatchEvent('change');
    await expect(page.locator('#drYK')).toHaveValue('2');
    await page.fill('#drYG', '2026-12-22');
    await page.click('#drYF button');
    await page.click('#drBack');
    await expect(page.locator('#drL [data-dry="mat"]')).toHaveText('Gelmedin');
  });

  test('günde iki dersi kapsayan elle kayıt ikisini de işaretler', async ({ page }) => {
    await page.goto('/#ders');
    await page.evaluate(() => drPut({ d: { mat: { n: 'Matematik', s: [[2, '08:00', '08:45'], [2, '09:00', '10:30'], [2, '13:00', '13:45']] } }, y: { e: { d: 'mat', g: '2026-12-22', k: 3 } } }));
    await expect(page.locator('#drL [data-dry="mat"]')).toHaveText(['Gelmedin', 'Gelmedin', 'Gelmedim']);
  });

  test('ders bitince ana menü satırı kendiliğinden sıradakine geçer; kredisi eksik ders ortalamayı gizlemez', async ({ page }) => {
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('Şimdi Matematik');
    await page.clock.runFor(50 * 60000);
    await expect(page.locator('#hTodayL')).toContainText('12:00 Statik');
    await page.evaluate(() => { const x = Object.assign({}, DR.d.sta); delete x.kr; drPut({ d: { sta: x } }); });
    await page.evaluate(() => { location.hash = 'ders'; });
    await expect(page.locator('#drGO')).toContainText('7,25');
    await expect(page.locator('#drGO')).toContainText('kredisi yazılmayan ders var');
  });

  test('iki haftada bir olan ders sadece kendi haftasında görünür; iki yarım aynı saatte çakışmaz', async ({ page }) => {
    await page.goto('/#ders');
    await page.click('#drAdd');
    await page.fill('#drFN', 'Laboratuvar');
    await page.click('#drFSA');
    await page.selectOption('.drsl [data-f="5"]', { label: 'İki haftada bir, gelecek hafta var' });
    await page.fill('.drsl [data-f="3"]', 'L1');
    await page.click('#drFSA');
    await page.locator('.drsl').nth(1).locator('[data-f="0"]').selectOption('2');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drFE')).toContainText('çakışıyor');
    await page.locator('.drsl').nth(1).locator('[data-f="5"]').selectOption({ label: 'İki haftada bir, bu hafta var' });
    await page.locator('.drsl').nth(1).locator('[data-f="3"]').fill('L2');
    await page.click('#drForm button[type=submit]');
    await expect(page).toHaveURL(/#ders$/);
    const lab = page.locator('#drL .drr', { hasText: 'Laboratuvar' });
    await expect(lab).toContainText('L2');
    for (const yer of ['L1', 'L2', 'L1']) { await page.click('#drNext'); await expect(lab).toHaveCount(1); await expect(lab).toContainText(yer); }
    const d = Object.values(await oku(page, 'd')).find(x => x.n === 'Laboratuvar');
    expect(d.s.map(x => x.length)).toEqual([6, 6]);
    expect(d.s[0][5] + d.s[1][5]).toBe(3);
    // Kaydedilen seçim formda aynen açılır
    await page.click('#drK .drk >> text=Laboratuvar');
    await expect(page.locator('#drDS')).toContainText('L1 · iki haftada bir (gelecek hafta var)');
    await page.click('#v-drders a[href="#drform"]');
    await expect(page.locator('.drsl').first().locator('[data-f="5"] option:checked')).toHaveText('İki haftada bir, gelecek hafta var');
  });

  test('dönem bitince dersler geçmişe taşınır, ders geri alınabilir', async ({ page }) => {
    await page.goto('/#ders');
    await expect(page.locator('#drGecW')).toBeHidden();
    await page.click('#drGear');
    await page.click('#drBit button');
    await expect(page.locator('#drBE')).toContainText('Döneme bir ad ver');
    await page.fill('#drBT', '2026 <b>Güz</b>');
    await page.click('#drBit button');
    await expect(page.locator('#drBos')).toBeVisible();
    await expect(page.locator('#drGec summary')).toHaveText('2026 <b>Güz</b>2 ders · ortalama 6,38');
    await page.click('#undoB');
    await expect(page.locator('#drK .drk')).toHaveCount(2);
    await page.click('#drGear');
    await page.fill('#drBT', '2026 Güz');
    await page.click('#drBit button');
    expect((await oku(page, 'd')).mat.p).toBe('2026 Güz');
    await page.click('#drGec summary');
    await page.click('#drGec .drk >> text=Matematik');
    await expect(page.locator('#drPT')).toHaveText('Geçmiş dönem: 2026 Güz');
    // Düzenleyince dönemi kaybolmaz
    await page.click('#v-drders a[href="#drform"]');
    await page.fill('#drFN', 'Analiz');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drDN')).toHaveText('Analiz');
    expect((await oku(page, 'd')).mat.p).toBe('2026 Güz');
    await page.click('#v-drders a[href="#drform"]');
    await page.fill('#drFP', '');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drPT')).toBeHidden();
    await page.click('#drBack');
    await expect(page.locator('#drK .drk')).toHaveCount(1);
    await page.evaluate(() => { location.hash = 'ana'; });
    await expect(page.locator('#hTodayL')).toContainText('Analiz');
    await expect(page.locator('#hTodayL')).not.toContainText('+1');
  });

  test('harfli not: hazır seçenek, harfle ve sayıyla giriş, yanlış harf', async ({ page }) => {
    await page.goto('/#drayar');
    await page.selectOption('#drAS', { label: 'Harfli: AA–FF (4 üzerinden)' });
    await page.fill('#drAH', 'AA=4 BA');
    await page.click('#drSet button[type=submit]');
    await expect(page.locator('#drAE')).toContainText('Harfleri');
    await page.selectOption('#drAS', { label: 'Harfli: AA–FF (4 üzerinden)' });
    await page.click('#drSet button[type=submit]');
    await page.click('#drK .drk >> text=Matematik');
    await page.click('#drNL .x');
    await page.fill('#drNA', 'Vize');
    await page.fill('#drNP', 'XX');
    await page.click('#drNF button');
    await expect(page.locator('#drNE')).toContainText('Not AA, BA');
    await page.fill('#drNP', 'ba');
    await page.click('#drNF button');
    await page.fill('#drNA', 'Final');
    await page.fill('#drNP', '2,5');
    await page.click('#drNF button');
    await expect(page.locator('#drNL .drs b.num')).toHaveText(['BA', '2,5']);
    await expect(page.locator('#drNO .drbig')).toHaveText('3');
    // Aynı sayılı iki harf karışmaz
    await page.goto('/#drayar');
    await page.fill('#drAH', 'A+=4 A=4 B=3');
    await page.click('#drSet button[type=submit]');
    await page.goto('/#ders');
    await page.click('#drK .drk >> text=Matematik');
    await page.fill('#drNA', 'Final');
    await page.fill('#drNP', 'A');
    await page.click('#drNF button');
    await expect(page.locator('#drNL .drs b.num').last()).toHaveText('A');
    await page.locator('#drNL .x').last().click();
    // Biten dönem kendi not sistemini korur
    await page.goto('/#drayar');
    await page.fill('#drBT', 'Güz');
    await page.click('#drBit button');
    await page.click('#drGear');
    await page.selectOption('#drAS', { label: '0–100' });
    await page.click('#drSet button[type=submit]');
    await page.click('#drGec summary');
    await page.click('#drGec .drk >> text=Matematik');
    await expect(page.locator('#drNO')).toContainText('geçiyorsun');
    await expect(page.locator('#drNPL')).toHaveText('Not (harf ya da sayı)');
    // Geri alınan ders eski sistemini korur, farklı sistemdeki dersle ortalaması alınmaz
    const tasi = async p => { await page.click('#v-drders a[href="#drform"]'); await page.fill('#drFP', p); await page.click('#drForm button[type=submit]'); await expect(page).toHaveURL(/#drders$/); };
    await tasi('');
    await expect(page.locator('#drPT')).toBeHidden();
    await expect(page.locator('#drNO')).toContainText('geçiyorsun');
    expect((await oku(page, 'd')).mat.ns.i).toBe(4);
    // Notu kalmayınca şimdiki not sistemine geçer
    await page.locator('#drNL .x').first().click();
    await page.locator('#drNL .x').first().click();
    await expect(page.locator('#drNPL')).toHaveText('Not (0–100)');
    await page.fill('#drNA', 'Vize');
    await page.fill('#drNP', '75');
    await page.click('#drNF button');
    await expect(page.locator('#drNPL')).toHaveText('Not (0–100)');
    expect((await oku(page, 'd')).mat.ns).toBeUndefined();
    // Ders geçmiş döneme elle geri konabilir
    await tasi('Güz');
    await expect(page.locator('#drPT')).toHaveText('Geçmiş dönem: Güz');
    // Aynı ad ikinci kez kullanılamaz
    await page.goto('/#drayar');
    await expect(page.locator('#drBit')).toBeHidden(); // şimdiki ders yok
    await page.evaluate(() => drPut({ d: { yeni: { n: 'Yeni' } } }));
    await page.goto('/#ders');
    await page.goto('/#drayar');
    await page.fill('#drBT', 'Güz');
    await page.click('#drBit button');
    await expect(page.locator('#drBE')).toContainText('Bu adda');
  });

  test('not sistemi değişince notu olan ders eskisinde kalır, istenince geçer; geçme notu hepsinde değişir', async ({ page }) => {
    await page.goto('/#ders');
    await expect(page.locator('#drK .drk')).toHaveCount(2);
    const sec = async (k, i, g) => { await page.goto('/#drayar'); await page.fill('#drAK', k); await page.fill('#drAI', i); await page.fill('#drAG', g); await page.click('#drSet button[type=submit]'); await expect(page).toHaveURL(/#ders$/); };
    await sec('5', '10', '5');
    expect((await oku(page, 'd')).mat.ns).toBeUndefined();
    await page.click('#drK .drk >> text=Matematik');
    await expect(page.locator('#drNO')).toContainText('geçiyorsun'); // 5,5 ve geçme notu 5
    await page.goto('/#ders');
    await sec('0', '6', '3'); // notu olan ikisi de 5–10'da kalır
    expect(await page.evaluate(() => [drNsOf('mat').i, drNsOf('sta').i, DR.d.mat.ns.k])).toEqual([10, 10, 5]);
    // Eski sisteminde kalan ders bunu söyler; notu ayardakine uyunca düğmeyle geçer
    await page.click('#drK .drk >> text=Statik');
    await expect(page.locator('#drNsT')).toHaveText('Bu ders 5–10 not sisteminde, ayardaki 0–6.');
    await expect(page.locator('#drNsB')).toBeHidden();
    await page.goto('/#ders');
    await sec('0', '10', '5');
    await page.click('#drK .drk >> text=Statik');
    await page.click('#drNsB');
    await expect(page.locator('#drNsE')).toBeHidden();
    expect((await oku(page, 'd')).sta.ns).toBeUndefined();
    // Yeni not eklenince geri alma kapanır (eski sisteme uymayabilir)
    await expect(page.locator('#undo')).toBeVisible();
    await page.fill('#drNA', 'Ödev');
    await page.fill('#drNP', '2');
    await page.click('#drNF button');
    await expect(page.locator('#undo')).toBeHidden();
    await page.goto('/#ders');
    await page.goto('/#drayar');
    await page.fill('#drBT', 'Güz');
    await page.click('#drBit button');
    const d = await oku(page, 'd');
    expect([d.mat.ns.k, d.sta.ns.k]).toEqual([5, 0]);
  });

  test('harfli notu olan ders daha geniş aralığa geçince harfli sistemde kalır', async ({ page }) => {
    await page.goto('/#ders');
    await expect(page.locator('#drK .drk')).toHaveCount(2);
    await page.evaluate(() => { const n = Object.keys(DR.n), sil = Object.fromEntries(n.map(i => [i, null])); drCfg = { ns: { k: 0, i: 4, g: 2, h: [['AA', 4], ['BA', 3.5]] } }; drPut({ n: { ...sil, h1: { d: 'mat', a: 'Vize', p: 4, h: 'AA' } } }, { cfg: JSON.stringify(drCfg) }); });
    await page.goto('/#drayar');
    await page.fill('#drAK', '0');
    await page.fill('#drAI', '100');
    await page.fill('#drAG', '50');
    await page.fill('#drAH', '');
    await page.click('#drSet button[type=submit]');
    await expect(page).toHaveURL(/#ders$/);
    expect((await oku(page, 'd')).mat.ns.i).toBe(4);
    await page.click('#drK .drk >> text=Matematik');
    await expect(page.locator('#drNO')).toContainText('geçiyorsun');
  });

  test('sistem seçilmeden biten döneme not girilince sistem derse yazılır', async ({ page }) => {
    await page.goto('/#ders');
    await expect(page.locator('#drK .drk')).toHaveCount(2);
    await page.evaluate(() => { const x = Object.assign({}, DR.d.sta, { p: 'Eski' }); drPut({ d: { sta: x } }); drAc('sta'); });
    await page.fill('#drNA', 'Final');
    await page.fill('#drNP', '9');
    await page.click('#drNF button');
    expect((await oku(page, 'd')).sta.ns).toEqual({ k: 5, i: 10, g: 6 });
  });

  test('takvim pazardan başlıyorsa "bu hafta var" ekrandaki haftaya göre', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-27T10:00:00+01:00')); // Pazar
    await page.goto('/#ders');
    await page.evaluate(() => { tkCfg.ilk = 0; drRenderAna(); });
    await page.click('#drAdd');
    await page.fill('#drFN', 'Lab');
    await page.click('#drFSA');
    await page.selectOption('.drsl [data-f="0"]', '1');
    await page.selectOption('.drsl [data-f="5"]', '1');
    await page.click('#drForm button[type=submit]');
    await page.click('[data-drg="2026-12-28"]');
    await expect(page.locator('#drL .drr')).toContainText('Lab');
    await page.click('#drK .drk >> text=Lab');
    await expect(page.locator('#drDS')).toContainText('bu hafta var');
  });

  test('hazır harfli seçenek ayarda seçili gelir', async ({ page }) => {
    await page.goto('/#drayar');
    await page.selectOption('#drAS', { label: 'Harfli: AA–FF (4 üzerinden)' });
    await page.click('#drSet button[type=submit]');
    await page.goto('/#drayar');
    await expect(page.locator('#drAS option:checked')).toHaveText('Harfli: AA–FF (4 üzerinden)');
  });

  test('ders ekranında sayfa yenilenirse listeye döner', async ({ page }) => {
    await page.goto('/#drders');
    await expect(page).toHaveURL(/#ders$/);
    await expect(page.locator('#drK .drk')).toHaveCount(2);
  });

  test('indirilen veride dersler var; çıkınca bellek boşalır, hesap silinince belge silinir', async ({ page }) => {
    await page.goto('/#hesap');
    await page.click('#dataCard summary');
    const [d] = await Promise.all([page.waitForEvent('download'), page.click('#expBtn')]);
    const v = JSON.parse(fs.readFileSync(await d.path(), 'utf8')).veriler.ders;
    expect(Object.keys(v.dersler)).toEqual(['mat', 'sta']);
    expect(v.notlar.n1.p).toBe(5.5);
    expect(await page.evaluate(async () => { await wipeAccount(); return [Object.keys(DR.d).length, Object.keys(window.__fb.docs).filter(k => k.includes('ders'))]; })).toEqual([0, []]);
  });
});

test.describe('kural henüz yüklenmemiş', () => {
  test.use({ state: { user: RECEP, failWrites: true } });
  test('kayıt yazılamazsa durum yazar', async ({ page }) => {
    await page.goto('/#ders');
    await page.click('#drIlk');
    await page.fill('#drFN', 'Kimya');
    await page.click('#drForm button[type=submit]');
    await expect(page.locator('#drSt')).toHaveText('Kaydedilemedi');
    await page.click('#drAdd');
    await expect(page.locator('#drFN')).toHaveValue('Kimya');
    await expect(page.locator('#drFE')).toContainText('Kaydedilemedi');
    await page.click('#drFVaz');
    await page.click('#drAdd');
    await expect(page.locator('#drFN')).toHaveValue('');
  });
});

for (const tema of ['light', 'dark']) {
  test.describe(`erişilebilirlik (${tema})`, () => {
    test.use({ colorScheme: tema, state: { user: RECEP, docs: VERI } });
    test('dolu ekranlarda WCAG ihlali yok', async ({ page }) => {
      await page.goto('/#ders');
      await page.clock.setFixedTime(new Date('2026-12-22T11:30:00+01:00'));
      await page.click('#drL [data-dry="mat"]');
      await page.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
      const tara = () => page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(' | ')));
      await page.click('#undoB');
      expect(await tara()).toEqual([]);
      await page.click('#drL [data-dry="mat"]');
      await page.click('#drK .drk');
      await page.click('#drYAc');
      expect(await tara()).toEqual([]);
      await page.click('#v-drders a[href="#drform"]');
      expect(await tara()).toEqual([]);
    });
  });
}
