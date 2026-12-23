// Dinlenme günü: "Sonraki antrenman" satırı ve ana menü Bugün kartı. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const MON = new Date('2026-12-14T10:00:00+01:00'); // Pazartesi (dinlenme), ertesi gün Upper A
const SUN = new Date('2026-12-20T10:00:00+01:00'); // Pazar (dinlenme), sonraki Salı gelecek haftada

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 2, t: 9, kg: '{}', w: {}, data: '{}' }, [DOC + '/ay/2026-12']: { t: 9, sets: { '2026-12-01': '{"Plank":[true]}' } } } } });

test('dinlenme gününde sonraki antrenman yazar, dokununca o güne geçer', async ({ page }) => {
  await page.clock.install({ time: MON });
  await page.goto('/#bugun');
  const b = page.locator('#exList button[data-nw]');
  await expect(b).toHaveText('Sonraki antrenman: yarın · Upper A · 16:00–17:15');
  await b.click();
  await expect(page.locator('#dayName')).toHaveText('Salı');
  await expect(page.locator('#exList .card.ex').first()).toBeVisible();
  // Perşembe (dinlenme) seçilince: Cuma, bugüne göre gün adıyla
  await page.locator('#days button[data-d="4"]').click();
  await expect(page.locator('#exList button[data-nw]')).toHaveText(/^Sonraki antrenman: Cuma · /);
});

test('pazar: sonraki antrenman gelecek haftada, düğme değil yazı; ana menüde de görünür', async ({ page }) => {
  await page.clock.install({ time: SUN });
  await page.goto('/#bugun');
  await expect(page.locator('#exList button[data-nw]')).toHaveCount(0);
  await expect(page.locator('#exList p.nextw')).toHaveText('Sonraki antrenman: Salı · Upper A · 16:00–17:15');
  await page.goto('/#home');
  await expect(page.locator('#hToday')).toContainText('Dinlenme günü · sonraki Salı');
});
