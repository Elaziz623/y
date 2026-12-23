// Antrenman geçmişi (#gecmis): yapılan antrenmanlar yeniden eskiye, set sayısı, kg ve rekor. Takvimden geçmiş bir güne dokununca o gün açılır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00');
const J = o => JSON.stringify(o);

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Antrenman geçmişi', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: J({ Squat: 90 }), w: {}, data: '{}' },
    [DOC + '/ay/2026-11']: { t: 9,
      sets: { '2026-11-25': J({ Squat: [true, true, true], 'Leg curl': [true, false, false] }), '2026-11-26': J({ Squat: [false, false] }) },
      body: { '2026-11-25': J({ ag: { Squat: 85 } }) } },
    [DOC + '/ay/2026-12']: { t: 9,
      sets: { '2026-12-02': J({ Squat: [true, true, false], 'Bilinmeyen hareket <b>x</b>': [true] }) },
      body: { '2026-12-02': J({ ag: { Squat: 90 } }) } }
  } } });

  test('Ay takvimi: antrenman günleri dolu, aylar arasında gezilir, dokununca o gün listede açılır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#gecmis');
    const tk = page.locator('#ghTk');
    await expect(tk).toBeVisible();
    await expect(page.locator('#ghAyAd')).toHaveText('Aralık 2026');
    await expect(tk).toContainText('1 antrenman günü');
    await expect(tk.locator('.ghtk .num')).toHaveCount(31);
    await expect(tk.locator('.ghtk > span:not(.num)')).toHaveCount(1); // 1 Aralık Salı
    await expect(tk.locator('[data-ghd]')).toHaveCount(1);
    await expect(tk.locator('.tdy')).toHaveText('9');
    await expect(page.locator('#ghNext')).toBeDisabled();
    await page.click('#ghPrev');
    await expect(page.locator('#ghAyAd')).toHaveText('Kasım 2026');
    // İlk antrenmanın ayından geriye gidilmez
    await expect(page.locator('#ghPrev')).toBeDisabled();
    await expect(tk.locator('.ghtk .num')).toHaveCount(30);
    await expect(tk.locator('.tdy')).toHaveCount(0);
    const b = tk.locator('[data-ghd="2026-11-25"]');
    await expect(b).toHaveAttribute('aria-label', /: 4 set$/);
    await b.click();
    await expect(page.locator('#ghList .gh.on')).toHaveAttribute('data-gh', '2026-11-25');
    const kutu = await b.boundingBox();
    expect(Math.min(kutu.width, kutu.height)).toBeGreaterThanOrEqual(36);
    await page.click('#ghNext');
    await expect(page.locator('#ghAyAd')).toHaveText('Aralık 2026');
    // Hareket seçilince gizlenir
    await page.locator('#ghList .gh.on [data-ghx="Squat"]').click();
    await expect(tk).toBeHidden();
  });

  test('Antrenman sekmesinden açılır; günler yeniden eskiye, kg ve rekor görünür', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.click('a[href="#gecmis"]');
    await expect(page.locator('#v-gecmis')).toBeVisible();
    await expect(page.locator('#cut nav a.on')).toHaveAttribute('data-v', 'bugun');
    const cards = page.locator('#ghList .gh');
    // Hiç seti işaretlenmemiş gün (26 Kasım) listede yok
    await expect(cards).toHaveCount(2);
    await expect(page.locator('#ghSum')).toHaveText(/^0 \/ \d+Bu hafta2 haftaÜst üste2 kezSon 4 hafta$/);
    const first = cards.first();
    await expect(first).toHaveAttribute('data-gh', '2026-12-02');
    await expect(first.locator('.ghh')).toContainText('2 Aralık Çarşamba');
    await expect(first.locator('.ghh')).toContainText('3 set');
    await expect(first).toContainText('Lower A');
    await expect(first.locator('li').first()).toContainText('Squat');
    await expect(first.locator('li').first()).toContainText('2 set · 90 kg');
    await expect(first.locator('li').first().locator('.pr')).toHaveText('Rekor');
    // Ad HTML olarak işlenmez
    await expect(first.locator('li b:not(.pr)')).toHaveCount(0);
    await expect(first).toContainText('Bilinmeyen hareket <b>x</b>');
    const second = cards.nth(1);
    await expect(second).toContainText('3 set · 85 kg');
    await expect(second).toContainText('Leg curl');
    // İlk kayıt rekor sayılmaz
    await expect(second.locator('.pr')).toHaveCount(0);
  });

  test('takvimde geçmiş haftadaki antrenmana dokununca geçmişte o gün açılır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#takvim');
    await page.click('#tkPrev');
    await page.click('[data-tkd="2026-11-25"]');
    await expect(page.locator('#tkFitL')).toContainText('4 set yapıldı');
    await page.click('[data-tkgo="gecmis"]');
    await expect(page).toHaveURL(/#gecmis$/);
    await expect(page.locator('#ghList .gh.on')).toHaveAttribute('data-gh', '2026-11-25');
    await expect(page.locator('#ghAyAd')).toHaveText('Kasım 2026');
    // Ayrılınca vurgu kalkar, takvim bu aya döner
    await page.click('#cut nav a[data-v="bugun"]');
    await page.click('a[href="#gecmis"]');
    await expect(page.locator('#ghList .gh.on')).toHaveCount(0);
    await expect(page.locator('#ghAyAd')).toHaveText('Aralık 2026');
  });
  test('harekete dokununca sadece o hareketin günleri ve kg grafiği; Antrenman\'daki rekor satırından da açılır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#gecmis');
    await page.locator('#ghList .gh').first().locator('[data-ghx="Squat"]').click();
    const box = page.locator('#ghEx');
    await expect(box).toBeVisible();
    await expect(box).toContainText('Squat');
    await expect(box).toContainText('Rekor 90 kg · ilk 85 kg → son 90 kg (+5 kg)');
    await expect(box.locator('svg.ghchart circle')).toHaveCount(2);
    await expect(page.locator('#ghSum')).toBeHidden();
    await expect(page.locator('#ghList .gh')).toHaveCount(2);
    // Hareket seçiliyken günler kapalı; satırda o hareketin setleri yazar
    await expect(page.locator('#ghList .gh[open]')).toHaveCount(0);
    await expect(page.locator('[data-gh="2026-11-25"] summary')).toContainText('3 set · 85 kg');
    await page.click('[data-gh="2026-11-25"] summary');
    await page.locator('#ghList [data-ghx="Leg curl"]').click();
    await expect(box).toContainText('Leg curl');
    await expect(box).toContainText('kg kaydı yok');
    await expect(page.locator('#ghList .gh')).toHaveCount(1);
    await page.click('#ghAll');
    await expect(box).toBeHidden();
    await expect(page.locator('#ghList .gh')).toHaveCount(2);

    await page.click('#cut nav a[data-v="bugun"]');
    await page.locator('#exList .card.ex').first().locator('.agl').click();
    await expect(page).toHaveURL(/#gecmis$/);
    await expect(box).toContainText('Squat');
    await page.click('#cut nav a[data-v="bugun"]');
    await page.click('a[href="#gecmis"]');
    await expect(box).toBeHidden();
  });
});

test.describe('Antrenman geçmişi uzun', () => {
  const sets = {}, body = {};
  for (let i = 1; i <= 9; i++) { sets['2026-12-0' + i] = J({ Squat: [true, true, true] }); body['2026-12-0' + i] = J({ ag: { Squat: 80 + i } }); }
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 2, t: 9, w: {}, data: '{}' }, [DOC + '/ay/2026-12']: { t: 9, sets, body } } } });

  test('antrenmanlar kapalı satır; dokununca açılır, liste yeniden çizilince açık kalır; ilk 5 gün, gerisi düğmeyle', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#gecmis');
    const g = page.locator('#ghList .gh');
    await expect(g).toHaveCount(5);
    // Sadece en son antrenman açık başlar
    await expect(page.locator('#ghList .gh[open]')).toHaveCount(1);
    await expect(g.first()).toHaveAttribute('open', '');
    await expect(g.first().locator('summary')).toContainText('bugün');
    await expect(g.nth(1).locator('summary')).toContainText('Rekor');
    await expect(g.nth(1).locator('.ghl')).toBeHidden();
    await g.nth(1).locator('summary').click();
    await g.first().locator('summary').click();
    await page.evaluate(() => window.renderGecmis());
    await expect(g.nth(1).locator('.ghl')).toBeVisible();
    await expect(g.first().locator('.ghl')).toBeHidden();
    await page.click('#ghMore');
    await expect(g).toHaveCount(9);
    await expect(page.locator('#ghMore')).toBeHidden();
    await expect(g.nth(1).locator('.ghl')).toBeVisible();
  });
});

test.describe('Antrenman geçmişi eski gün', () => {
  const ay = m => ({ t: 9, sets: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`2026-${m}-${String(i + 1).padStart(2, '0')}`, J({ Squat: [true] })])) });
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 2, t: 9, w: {}, data: '{}' }, [DOC + '/ay/2026-10']: ay('10'), [DOC + '/ay/2026-11']: ay('11') } } });
  test('takvimden eski bir gün açılınca "Daha eski antrenmanlar" ilk dokunuşta liste uzatır', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#gecmis');
    await page.click('#ghPrev');
    await page.click('#ghPrev');
    await page.click('[data-ghd="2026-10-30"]');
    await expect(page.locator('#ghList .gh')).toHaveCount(31);
    await page.click('#ghMore');
    await expect(page.locator('#ghList .gh')).toHaveCount(51);
  });
});

test.describe('Antrenman geçmişi boş', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 2, t: 9, w: {}, data: '{}' } } } });
  test('yapılan antrenman yoksa açıklama ve bugünün antrenmanına giden düğme görünür', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.click('#days button[data-d="5"]'); // başka bir gün seçiliyken de bugün açılır
    await page.click('a[href="#gecmis"]');
    await expect(page.locator('#ghList')).toContainText('Henüz yapılmış antrenman yok');
    await expect(page.locator('#ghMore')).toBeHidden();
    for (const i of ['#ghSum', '#ghTk', '#ghOz']) await expect(page.locator(i)).toBeHidden();
    await page.click('#ghList a');
    await expect(page.locator('#v-bugun')).toBeVisible();
    expect(await page.evaluate(() => sel)).toBe(3);
  });
});
