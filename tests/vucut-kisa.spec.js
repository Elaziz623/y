// Vücut ekranı kısa: geçmiş kapalı başlıklarda, ölçülerden son 3'ü görünür; boş hesapta geçmiş kartı yok.
const { test, expect } = require('./fixtures');
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const kok = 'users/u-recep/apps/cutplan';
const g = i => '2026-12-' + String(i).padStart(2, '0');
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-22T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || []).toEqual([]); });

test.describe('dolu hesap', () => {
  const w = {}, body = {};
  for (let i = 1; i <= 22; i++) w[g(i)] = 84 - i / 10;
  for (const i of [2, 7, 12, 17, 22]) body[g(i)] = JSON.stringify({ bel: 90 - i / 10 });
  test.use({ state: { user: RECEP, hedef: true, docs: { [kok]: { v: 2, t: 1, w, kg: '{}', foods: '[]' }, [kok + '/ay/2026-12']: { t: 1, body } } } });
  test('geçmiş kapalı başlıklarda özetle durur, açılınca içi görünür', async ({ page }) => {
    await page.goto('/#kilo');
    await expect(page.locator('#wLsS')).toHaveText('22 tartı · en düşük 81,8 kg');
    await expect(page.locator('#wWkS')).toContainText('21 Ara haftası 81,9 kg (−');
    await expect(page.locator('#aoS')).toHaveText('Aralık 2026');
    await expect(page.locator('#wList')).toBeHidden();
    await page.click('#wLs summary');
    await expect(page.locator('#wList li')).toHaveCount(7);
    // Silince başlık açık kalır
    await page.locator('#wList [data-del]').first().click();
    await expect(page.locator('#wLsS')).toContainText('21 tartı');
    await expect(page.locator('#wList')).toBeVisible();
    await expect(page.locator('#olForm')).toBeHidden();
    await page.click('#olCard summary');
    await expect(page.locator('#olList li')).toHaveCount(3);
    await page.click('#olMore');
    await expect(page.locator('#olList li')).toHaveCount(5);
    await page.click('#olMore');
    await expect(page.locator('#olList li')).toHaveCount(3);
  });
});
test.describe('boş hesap', () => {
  test.use({ state: { user: RECEP } });
  test('geçmiş kartı görünmez', async ({ page }) => {
    await page.goto('/#kilo');
    await expect(page.locator('#stLast')).toHaveText('–');
    await expect(page.locator('#wGec')).toBeHidden();
    await expect(page.locator('#olMore')).toBeHidden();
  });
});
