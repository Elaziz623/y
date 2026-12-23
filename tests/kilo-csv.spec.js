// Vücut › "Tartıları indir (Excel)": tartılar ve ölçüler CSV (; ayraç, virgüllü ondalık, UTF-8 BOM). Veri yazmaz.
const fs = require('fs');
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('tartı yokken düğme gizli; varken CSV iner', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 12));
  await page.goto('/#kilo');
  await expect(page.locator('#wCsv')).toBeHidden();
  await page.evaluate(() => {
    S.w = [{ d: '2026-12-08', kg: 80.4 }, { d: '2026-12-10', kg: 79.8 }];
    S.body = { '2026-12-09': { bel: 86.5, su: 500 }, '2026-12-10': { kol: 35 } };
    save();
  });
  await page.click('#wLs summary');
  await expect(page.locator('#wCsv')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wCsv')]);
  expect(dl.suggestedFilename()).toBe('y-kilo-2026-12-10.csv');
  const text = fs.readFileSync(await dl.path(), 'utf8');
  expect(text).toBe('\ufeffTarih;Kilo (kg);7 gün ortalaması (kg);Bel (cm);Göğüs (cm);Kol (cm)\r\n'
    + '2026-12-08;80,4;80,4;;;\r\n2026-12-09;;;86,5;;\r\n2026-12-10;79,8;80,1;;;35\r\n');
});
