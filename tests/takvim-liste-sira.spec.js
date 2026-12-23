// Y Takvim › Liste: aynı gündeki etkinlik ve anımsatıcılar saate göre tek sırada (önce tüm gün, sonra saatsiz anımsatıcı, sonra saatliler).
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PERSEMBE = new Date('2026-12-10T08:00:00+01:00');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.use({ state: { user: RECEP, docs: {
  'users/u-recep/apps/takvim': { v: 1, t: 1, e: J({
    e1: { n: 'Toplantı', d: '2026-12-11', s: '09:00', b: '10:00' },
    e2: { n: 'Sinema', d: '2026-12-11', s: '19:00', b: '21:00' },
    e3: { n: 'Doğum günü', d: '2026-12-11' }
  }) },
  'users/u-recep/apps/animsatici': { v: 1, t: 1, r: J({
    a1: { n: 'İlaç', d: '2026-12-11', s: '08:00', c: 1 },
    a2: { n: 'Fatura öde', d: '2026-12-11', s: '12:30', c: 2 },
    a3: { n: 'Kira', d: '2026-12-11', c: 3 },
    a4: { n: 'Aynı saat', d: '2026-12-11', s: '19:00', c: 4 },
    a5: { n: 'Eski iş', d: '2026-12-08', c: 5 }
  }) }
} } });

test('listede etkinlik ve anımsatıcı saate göre karışık; gecikmiş bugünün sonunda', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#tkliste');
  const day = page.locator('#tkLst h3', { hasText: '11 Aralık' });
  await expect(day).toBeVisible();
  const names = await page.evaluate(() => {
    const out = []; let on = false;
    for (const el of document.querySelectorAll('#tkLst > *')) {
      if (el.classList.contains('tklg')) { on = el.textContent.includes('11 Aralık'); continue; }
      if (on && el.classList.contains('tkev')) out.push(el.querySelector('b').textContent);
    }
    return out;
  });
  expect(names).toEqual(['Doğum günü', 'Kira', 'İlaç', 'Toplantı', 'Fatura öde', 'Sinema', 'Aynı saat']);
  // Bugün: gecikmiş anımsatıcı yerinde (bugünün altında)
  await expect(page.locator('#tkLst h3').first()).toContainText('bugün');
  await expect(page.locator('#tkLst .tkanev', { hasText: 'Eski iş' })).toContainText('Gecikmiş');
});
