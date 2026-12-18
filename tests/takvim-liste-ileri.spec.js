// Y Takvim › Liste: 4 aydan sonrası "Sonraki 4 ayı göster" ile; satır sınırı dolunca "Daha fazla göster".
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/takvim';
const PERSEMBE = new Date('2026-12-10T09:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('ileri tarihler', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
    a: { n: 'Yakın', d: '2027-02-01' }, b: { n: 'Uzak', d: '2027-06-15' }
  }) } } } });
  test('sonraki 4 ay eklenir; arama sıfırlar', async ({ page }) => {
    await page.clock.install({ time: PERSEMBE });
    await page.goto('/#tkliste');
    const L = page.locator('#tkLst');
    await expect(L).toContainText('Yakın');
    await expect(L).not.toContainText('Uzak');
    await expect(page.locator('#tkLstH')).toHaveText('Önümüzdeki 4 ay');
    await expect(page.locator('#tkLstMore')).toHaveText('Sonraki 4 ayı göster');
    await page.click('#tkLstMore');
    await expect(L).toContainText('Uzak');
    await expect(page.locator('#tkLstH')).toHaveText('Önümüzdeki 8 ay');
    await page.fill('#tkQ', 'uza');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(1);
    await expect(page.locator('#tkLstMore')).toBeHidden();
    await page.fill('#tkQ', '');
    await expect(page.locator('#tkLstH')).toHaveText('Önümüzdeki 4 ay');
  });
});

test.describe('satır sınırı', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, e: J({
    a: { n: 'Sabah', d: '2026-12-10', s: '08:00', r: 'g' }, b: { n: 'Akşam', d: '2026-12-10', s: '20:00', r: 'g' }
  }) } } } });
  test('150 satır dolunca daha fazla', async ({ page }) => {
    await page.clock.install({ time: PERSEMBE });
    await page.goto('/#tkliste');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(150);
    await expect(page.locator('#tkLstMore')).toHaveText('Daha fazla göster');
    await page.click('#tkLstMore');
    await expect(page.locator('#tkLst .tkev')).toHaveCount(300);
  });
});
