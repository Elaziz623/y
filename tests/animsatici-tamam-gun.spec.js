// Y Anımsatıcı: Tamamlanan listesi tamamlandığı güne göre başlıklarla (Bugün, Dün, tarih), yeniden eskiye.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const ms = s => new Date(s).getTime();
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { 'users/u-recep/apps/animsatici': { v: 1, t: 1, r: J({
  a1: { n: 'Süt', c: 1, ok: ms('2026-12-10T07:00:00+01:00') },
  a2: { n: 'Fatura', c: 2, ok: ms('2026-12-09T20:00:00+01:00') },
  a3: { n: 'Kitap', c: 3, ok: ms('2026-12-05T10:00:00+01:00') },
  a4: { n: 'Ekmek', c: 4, ok: ms('2026-12-10T06:00:00+01:00') },
  a5: { n: 'Açık iş', c: 5 }
}) } } } });

test('Tamamlananlar güne göre gruplanır', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') });
  await page.goto('/#animsatici');
  await page.locator('[data-anl="bitti"]').click();
  await expect(page.locator('#anL .anh')).toHaveText(['Bugün', 'Dün', '5 Aralık Cumartesi']);
  const txt = await page.locator('#anL').innerText();
  expect(txt.indexOf('Süt')).toBeLessThan(txt.indexOf('Ekmek'));
  expect(txt.indexOf('Ekmek')).toBeLessThan(txt.indexOf('Fatura'));
  expect(txt.indexOf('Fatura')).toBeLessThan(txt.indexOf('Kitap'));
  expect(txt).not.toContain('Açık iş');
});
