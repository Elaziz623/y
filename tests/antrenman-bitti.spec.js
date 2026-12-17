// Antrenman: tüm setler işaretlenince tebrik kartı (set sayısı, o gün kırılan rekorlar). Veri yazmaz.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: Lower A, 20 set
const J = o => JSON.stringify(o);
const ALL = { Squat: [true, true, true, true], 'Romanian deadlift': [true, true, true], 'Leg press': [true, true, true], 'Leg curl': [true, true, true], 'Ayakta calf raise': [true, true, true, true], Plank: [true, true, false] };

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('Antrenman bitti kartı', () => {
  test.use({ state: { user: RECEP, docs: {
    [DOC]: { v: 2, t: 9, kg: J({ Squat: 87.5, 'Leg press': 100 }), w: {}, data: '{}' },
    [DOC + '/ay/2026-12']: { t: 9,
      sets: { '2026-12-09': J(ALL) },
      body: { '2026-12-02': J({ ag: { Squat: 85, 'Leg press': 100 } }), '2026-12-09': J({ ag: { Squat: 87.5, 'Leg press': 100 } }) } }
  } } });

  test('son set işaretlenince çıkar, rekor kırılan hareket listelenir; geri alınınca kaybolur', async ({ page }) => {
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    const box = page.locator('#wDone');
    await expect(page.locator('#prog')).toHaveText('19 / 20 set tamamlandı · kalan ~5 dk');
    await expect(box).toBeHidden();
    const plank = page.locator('#exList .card.ex').filter({ hasText: 'Plank' }).locator('button[data-ex]').nth(2);
    await plank.click();
    await expect(box).toBeVisible();
    await expect(box).toContainText('Tebrikler! Bugünkü antrenman bitti: 20 set.');
    await expect(page.locator('#wDoneR li')).toHaveCount(1);
    await expect(page.locator('#wDoneR li')).toContainText('Squat');
    await expect(page.locator('#wDoneR li')).toContainText('87,5 kg');
    // Tekrar yazılmışsa günün hacmi de yazar (87,5 × (5+5) = 875)
    await page.evaluate(() => { S.body['2026-12-09'] = Object.assign({}, S.body['2026-12-09'], { rp: { Squat: [5, 5] } }); save(); });
    await expect(box).toContainText('Tebrikler! Bugünkü antrenman bitti: 20 set, 875 kg hacim.');
    await plank.click();
    await expect(box).toBeHidden();
    // Dinlenme gününde kart yok
    await page.locator('#days button[data-d="0"]').click();
    await expect(box).toBeHidden();
  });

  test('Paylaş: hareketler, kg, tekrarlar ve rekor metin olarak', async ({ page }) => {
    await page.addInitScript(() => { window.__shared = null; navigator.share = async d => { window.__shared = d; }; });
    await page.clock.install({ time: WED });
    await page.goto('/#bugun');
    await page.locator('#exList .card.ex').filter({ hasText: 'Plank' }).locator('button[data-ex]').nth(2).click();
    await page.evaluate(() => { S.body['2026-12-09'] = Object.assign({}, S.body['2026-12-09'], { rp: { Squat: [5, 5, 4, 4] } }); save(); });
    await page.click('#wShare');
    const d = await page.evaluate(() => window.__shared);
    expect(d.title).toBe('Lower A · 9 Ara');
    const L = d.text.split('\n');
    expect(L[1]).toBe('20 set · 1.575 kg hacim');
    expect(L).toContain('- Squat 87,5 kg × 5, 5, 4, 4');
    expect(L).toContain('- Leg press 100 kg · 3 set');
    expect(L).toContain('- Plank · 3 set');
    expect(L[L.length - 1]).toBe('Yeni rekor: Squat 87,5 kg');
  });
});
