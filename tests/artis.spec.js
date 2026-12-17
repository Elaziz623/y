// Antrenman: geçen sefer tüm setlerde hedefin üst sınırına ulaşıldıysa kg artırma ipucu. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/cutplan';
const WED = new Date('2026-12-09T10:00:00+01:00'); // Çarşamba: Lower A (Squat 4 × 5–6, Leg curl 3 × 10–12)
const J = o => JSON.stringify(o);
const card = (page, n) => page.locator('#exList .card.ex').filter({ has: page.locator('h3', { hasText: n }) });

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: {
  [DOC]: { v: 2, t: 9, kg: J({ Squat: 75, 'Leg curl': 30 }), w: {}, data: '{}' },
  [DOC + '/ay/2026-12']: { t: 9,
    sets: { '2026-12-02': J({ Squat: [true, true, true, true], 'Leg curl': [true, true, true] }) },
    body: { '2026-12-02': J({ ag: { Squat: 75, 'Leg curl': 30 }, rp: { Squat: [6, 6, 7, 6], 'Leg curl': [12, 12, 11] } }) } }
} } });

test('tüm setler üst sınırdaysa ipucu; bir set eksikse yok; kg artırılınca kaybolur', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#bugun');
  await expect(card(page, 'Squat').locator('.agl .up')).toHaveText('Geçen sefer tüm setlerde 6+ tekrar: bugün 77,5 kg deneyebilirsin.');
  await expect(card(page, 'Leg curl').locator('.agl .up')).toHaveCount(0);
  const kg = card(page, 'Squat').locator('input[data-kg]');
  await kg.fill('77,5');
  await kg.press('Tab');
  await expect(card(page, 'Squat').locator('.agl .up')).toHaveCount(0);
});
