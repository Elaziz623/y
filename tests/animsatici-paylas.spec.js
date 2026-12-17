// Y Anımsatıcı: listeyi paylaş (paylaşma yoksa panoya kopyalar). Tamamlananlar ve tamamlanan alt görevler yazılmaz.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/animsatici': { v: 1, t: 1, l: JSON.stringify([{ id: 'g', n: 'Anımsatıcılar', c: 1 }, { id: 'm', n: 'Market', c: 2 }]), r: J({
  a1: { n: 'Süt', l: 'm', c: 1 },
  a2: { n: 'Meyve', l: 'm', c: 2, a: [['Elma', 0], ['Muz', 1]] },
  a3: { n: 'Ekmek', l: 'm', c: 3, ok: 5 },
  a4: { n: 'Fatura', d: '2026-12-11', s: '09:00', l: 'm', c: 4 }
}) } } } });

test('Market listesini paylaş: metin', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') });
  await page.addInitScript(() => { window.__shared = null; navigator.share = async d => { window.__shared = d; }; });
  await page.goto('/#animsatici');
  await page.locator('[data-anl="m"]').click();
  await page.click('#anShare');
  const d = await page.evaluate(() => window.__shared);
  expect(d.title).toBe('Market');
  expect(d.text).toBe('Market\n- Fatura (Yarın 09:00)\n- Süt\n- Meyve\n   - Elma');
});

test('Tamamlanan listesinde paylaş yok; boş listede yok', async ({ page }) => {
  await page.goto('/#animsatici');
  await page.locator('[data-anl="bitti"]').click();
  await expect(page.locator('#anShare')).toBeHidden();
  await page.goto('/#animsatici');
  await page.locator('[data-anl="bayrak"]').click();
  await expect(page.locator('#anShare')).toBeHidden();
});
