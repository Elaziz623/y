// Erişilebilirlik (verili): takvimde 6 renkte etkinlik, anımsatıcıda her renkte liste ve akıllı listeler,
// açık/koyu temada axe-core WCAG 2 A/AA. Boş veriyle taranan erisilebilirlik.spec.js'in görmediği renk karşıtlıkları için.
const { test, expect } = require('./fixtures');
const fs = require('fs');

const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const ev = {};
for (let c = 0; c < 6; c++) { ev['e' + c] = { n: 'Etkinlik ' + c, d: '2026-12-1' + c, c }; ev['f' + c] = { n: 'Bugün ' + c, d: '2026-12-10', s: '1' + c + ':00', c }; }
const LISTS = [{ id: 'g', n: 'Anımsatıcılar', c: 1 }, ...[0, 1, 2, 3, 4, 5].map(c => ({ id: 'k' + c, n: 'Liste ' + c, c }))];
const AN = { a1: { n: 'Fatura öde', d: '2026-12-08', s: '18:00', f: 1, p: 2, not: 'not', a: [['a', 1], ['b', 0]], l: 'k0' }, a2: { n: 'Vitamin iç', d: '2026-12-10', r: 'g', l: 'k1' }, a3: { n: 'Bitti', d: '2026-12-10', ok: 5 } };
for (let c = 2; c < 6; c++) AN['b' + c] = { n: 'İş ' + c, l: 'k' + c };

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: {
  'users/u-recep/apps/animsatici': { v: 1, t: 1, r: J(AN), l: JSON.stringify(LISTS) },
  'users/u-recep/apps/takvim': { v: 1, t: 1, e: J(ev) },
  'users/u-recep/apps/notlar/bolum/1': { t: 1, n: J(Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(c => ['n' + c, { b: 'Not ' + c, m: 'Metin', t: 1, c, p: c % 2 }]))) },
  'users/u-recep/apps/kelime': { v: 1, t: 1, cfg: '{"d":"de"}', s: { '2026-12-10': 3 } },
  'users/u-recep/apps/kelime/dil/de': { t: 1, i: J({ a1: [5, '2026-12-20', '2026-12-01'], a2: [1, '2026-12-10', '2026-12-09', 3], a3: [4, '2026-12-10', '2026-12-01', 2] }) }
} } });

for (const tema of ['light', 'dark']) {
  test(`verili takvim ve anımsatıcı ekranları (${tema === 'light' ? 'açık' : 'koyu'} tema)`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema });
    await page.clock.install({ time: new Date('2026-12-10T08:00:00+01:00') });
    const hata = {};
    const tara = async k => {
      await page.evaluate(AXE);
      const v = await page.evaluate(async () => (await Promise.allSettled(document.getAnimations().map(a => a.finished)), await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations
        .map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')));
      if (v.length) hata[k] = v;
    };
    for (const h of ['takvim', 'tkhafta', 'tkliste', 'animsatici', 'notlar', 'kelime', 'kwkonu', 'kwcalis', 'kwilerle', 'kwara']) { await page.goto('/#' + h); if (h === 'kwilerle') await page.click('#kwIZW summary'); if (h === 'kwara') await page.fill('#kwAQ', 'ha'); await page.waitForTimeout(300); await tara(h); }
    for (const k of ['bugun', 'plan', 'tum', 'bayrak', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5']) {
      await page.goto('/#animsatici');
      await page.locator(`[data-anl="${k}"]`).first().click();
      await expect(page).toHaveURL(/#anliste$/);
      await page.waitForTimeout(200);
      await tara('anliste-' + k);
    }
    expect(hata).toEqual({});
  });
}
