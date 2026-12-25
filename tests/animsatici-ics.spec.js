// Y Anımsatıcı: günü olan tüm açık anımsatıcıları tek .ics dosyasıyla telefon takvimine ekle.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('dolu', () => {
  test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J({
    a1: { n: 'Fatura öde', d: '2026-12-10', s: '18:00', not: 'Elektrik', a: [['Banka', 0]] },
    a2: { n: 'Vitamin iç', d: '2026-12-10', r: 'g' },
    a3: { n: 'Bitti', d: '2026-12-10', ok: 5 },
    a4: { n: 'Tarihsiz' }
  }) } } } });
  test('hepsini telefon takvimine ekle: sadece günü olan açıklar', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') });
    await page.goto('/#animsatici');
    await page.click('#anIcsAllW summary');
    const b = page.locator('#anIcsAll');
    await expect(b).toHaveText('Hepsini telefon takvimine ekle (2)');
    const dl = page.waitForEvent('download');
    await b.click();
    const f = await dl;
    expect(f.suggestedFilename()).toBe('y-animsaticilar.ics');
    const txt = require('fs').readFileSync(await f.path(), 'utf8');
    expect(txt.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(txt).toContain('SUMMARY:Fatura öde');
    expect(txt).toContain('DTSTART:20261210T180000');
    expect(txt).toContain('DESCRIPTION:Elektrik\\n- Banka');
    expect(txt).toContain('RRULE:FREQ=DAILY');
    expect(txt.match(/BEGIN:VALARM/g)).toHaveLength(2);
    expect(txt).not.toContain('Bitti');
    expect(txt).not.toContain('Tarihsiz');
    await expect(page.locator('#anIcsAllM')).toHaveText('2 anımsatıcı dosyaya yazıldı. Dosyayı açınca telefonunun takvimine eklenir.');
  });
});

test.describe('boş', () => {
  test.use({ state: { user: RECEP } });
  test('günü olan anımsatıcı yoksa düğme görünmez', async ({ page }) => {
    await page.goto('/#animsatici');
    await expect(page.locator('#anSt')).toHaveText('Kaydedildi');
    await expect(page.locator('#anIcsAllW')).toBeHidden();
  });
});
