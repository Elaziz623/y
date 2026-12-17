const { test, expect } = require('./fixtures');

// Hız: 7 günlük ortalama (avg7) geriye tarar; eski (tüm listeyi süzen) hesapla aynı sonucu vermeli.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('avg7 eski hesapla aynı (boşluklu tarihler, tek tartı, aynı hafta)', async ({ page }) => {
  await page.goto('/#kilo');
  const r = await page.evaluate(() => {
    const eski = (list, idx) => { const end = new Date(list[idx].d); const xs = list.filter((p, i) => i <= idx && (end - new Date(p.d)) / 864e5 < 7); return xs.reduce((s, p) => s + p.kg, 0) / xs.length; };
    const L = []; const d = new Date(2026, 0, 1); let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 200; i++) { d.setDate(d.getDate() + 1 + Math.floor(rnd() * 4)); L.push({ d: fmt(d), kg: 70 + rnd() * 10 }); }
    let farkli = 0; L.forEach((p, i) => { if (Math.abs(avg7(L, i) - eski(L, i)) > 1e-9) farkli++; });
    farkli += Math.abs(avg7([{ d: '2026-01-01', kg: 80 }], 0) - 80) > 1e-9 ? 1 : 0;
    return { farkli };
  });
  expect(r.farkli).toBe(0);
});
