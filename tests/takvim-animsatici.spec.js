// Y Takvim gün görünümünde o günün açık anımsatıcıları (tekrarlananın sonraki günleri dahil). Sadece okur.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const PERSEMBE = new Date('2026-12-10T08:00:00+01:00'); // 10 Aralık 2026 Perşembe
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J({
  a1: { n: 'Fatura öde', d: '2026-12-10', s: '18:00', f: 1, c: 1 },
  a2: { n: 'Vitamin iç', d: '2026-12-10', r: 'g', c: 2 },
  a3: { n: 'Bitmiş iş', d: '2026-12-10', ok: 5, c: 3 },
  a4: { n: 'Tarihsiz', c: 4 },
  a5: { n: 'Spor salonu', d: '2026-12-11', s: '07:30', c: 5 }
}) } } } });

test('takvimde günün anımsatıcıları; dokununca düzenleme açılır, geri takvime döner', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  const L = page.locator('#tkAnL .tkanr');
  await expect(page.locator('#tkAn')).toBeVisible();
  await expect(L).toHaveCount(2);
  await expect(L.nth(0)).toContainText('Vitamin iç');
  await expect(L.nth(0)).toContainText('↻');
  await expect(L.nth(1)).toContainText('Fatura öde');
  await expect(L.nth(1)).toContainText('18:00');
  await expect(L.nth(1).locator('.anf')).toHaveCount(1);
  // Yarın: tekrarlanan vitamin + spor salonu (07:30 önce)
  await page.locator('#tkGrid [data-tkd="2026-12-11"]').click();
  await expect(L).toHaveCount(2);
  await expect(L.nth(0)).toContainText('Spor salonu');
  await expect(L.nth(1)).toContainText('Vitamin iç');
  // Düzenle ve kaydet → takvime döner
  await L.nth(0).click();
  await expect(page).toHaveURL(/#anform$/);
  await expect(page.locator('#anN')).toHaveValue('Spor salonu');
  await page.fill('#anN', 'Spor salonu (bacak)');
  await page.click('#anForm button[type=submit]');
  await expect(page).toHaveURL(/#takvim$/);
  await expect(L.nth(0)).toContainText('Spor salonu (bacak)');
  // Anımsatıcısız gün: kart gizli
  await page.locator('#tkGrid [data-tkd="2026-12-09"]').click();
  await expect(page.locator('#tkAn')).toBeHidden();
});
