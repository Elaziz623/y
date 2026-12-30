// Dar telefonda haftalık hacim grafiği: bütün sütunlar aynı hizada durur; hiçbir dilde sayılar ve tarihler yandaki sütuna binmez.
const { test, expect } = require('./fixtures');
const { ornekVeri, gercekYazi } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0); // sütunlar 2 Kas … 14 Ara, Bu
test.use({ state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: ornekVeri(SALI) } });

for (const [dil, sayi] of [['tr', '35,2 B'], ['en', '35.2k'], ['de', '35,2k'], ['bs', '35,2k']]) {
  test(`${dil}: hacim grafiğinin sütunları aynı hizada, yazılar birbirine binmez`, async ({ page }) => {
    await page.addInitScript(d => localStorage.setItem('y-dil', d), dil);
    await gercekYazi(page);
    await page.clock.setFixedTime(SALI);
    await page.goto('/#gecmis');
    await page.click('#ghHac summary');
    await expect(page.locator('.ghhac .fwc')).toHaveCount(8);
    await expect(page.locator('.ghhac .fwv').first()).toHaveText(sayi); // 35.168 kg: sütuna sığsın diye kısa yazılır
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 760 });
      const { kutular, binen } = await page.evaluate(() => {
        const yer = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
        const sira = s => [...document.querySelectorAll('.ghhac ' + s)];
        return {
          kutular: sira('.fwb').map(e => { const r = e.getBoundingClientRect(); return Math.round(r.top) + '-' + Math.round(r.bottom); }),
          binen: ['.fwv', '.fwd'].flatMap(s => sira(s).filter((e, i, l) => l[i + 1] && yer(e).right > yer(l[i + 1]).left).map(e => e.textContent))
        };
      });
      expect(new Set(kutular).size, `${width} px: ${kutular}`).toBe(1);
      expect(binen, `${width} px`).toEqual([]);
    }
    expect(page.errors).toEqual([]);
  });
}
