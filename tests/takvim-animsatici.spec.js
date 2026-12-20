// Y Takvim gün görünümünde o günün açık anımsatıcıları (tekrarlananın sonraki günleri dahil); halkadan tamamlanır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const DOC = 'users/u-recep/apps/animsatici';
const PERSEMBE = new Date('2026-12-10T08:00:00+01:00'); // 10 Aralık 2026 Perşembe
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, docs: { [DOC]: { v: 1, t: 1, r: J({
  a1: { n: 'Fatura öde', d: '2026-12-10', s: '18:00', f: 1, c: 1 },
  a2: { n: 'Vitamin iç', d: '2026-12-10', r: 'g', c: 2 },
  a3: { n: 'Bitmiş iş', d: '2026-12-10', ok: 5, c: 3 },
  a4: { n: 'Tarihsiz', c: 4 },
  a5: { n: 'Spor salonu', d: '2026-12-11', s: '07:30', c: 5 }
}) } } } });

test('takvimde günün anımsatıcıları; dokununca düzenleme açılır, geri takvime döner', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  const L = page.locator('#tkAnL .tkanr');
  await expect(page.locator('#tkAn')).toBeVisible();
  await expect(L).toHaveCount(2);
  await expect(L.nth(0)).toContainText('Vitamin iç');
  await expect(L.nth(0)).toContainText('↻');
  await expect(L.nth(1)).toContainText('Fatura öde');
  await expect(L.nth(1)).toContainText('18:00');
  await expect(L.nth(1).locator('.anf')).toHaveCount(1);
  // Yarın: tekrarlanan vitamin + spor salonu (07:30 önce)
  await page.locator('#tkGrid [data-tkd="2026-12-11"]').click();
  await expect(L).toHaveCount(2);
  await expect(L.nth(0)).toContainText('Spor salonu');
  await expect(L.nth(1)).toContainText('Vitamin iç');
  // Düzenle ve kaydet → takvime döner
  await L.nth(0).click();
  await expect(page).toHaveURL(/#anform$/);
  await expect(page.locator('#anN')).toHaveValue('Spor salonu');
  await page.fill('#anN', 'Spor salonu (bacak)');
  await page.click('#anForm button[type=submit]');
  await expect(page).toHaveURL(/#takvim$/);
  await expect(L.nth(0)).toContainText('Spor salonu (bacak)');
  // Anımsatıcısız gün: kart gizli
  await page.locator('#tkGrid [data-tkd="2026-12-09"]').click();
  await expect(page.locator('#tkAn')).toBeHidden();
});

test('ay görünümünde anımsatıcı günlerinde halka; tamamlanınca kalkar', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  const ring = d => page.locator(`#tkGrid [data-tkd="${d}"] i.anm`);
  await expect(ring('2026-12-10')).toHaveCount(1);
  await expect(ring('2026-12-11')).toHaveCount(1);
  await expect(ring('2026-12-12')).toHaveCount(0); // tekrarlanan: sadece sıradaki gün
  await expect(page.locator('#tkGrid [data-tkd="2026-12-11"]')).toHaveAttribute('aria-label', /anımsatıcı var/);
  await expect(page.locator('#tkLegAn')).toBeVisible();
  // Spor salonu tamamlanınca 11'deki halka kalkar
  await page.evaluate(() => { const r = window.__fb.docs['users/u-recep/apps/animsatici'].r; const x = JSON.parse(r.a5); x.ok = 9; window.__fb.put('users/u-recep/apps/animsatici', { v: 1, t: 2, r: Object.assign({}, r, { a5: JSON.stringify(x) }) }); });
  await expect(ring('2026-12-11')).toHaveCount(0);
});

test('liste ve aramada anımsatıcılar; gecikmiş bugünün altında; dokununca form, geri listeye', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#tkliste');
  const A = page.locator('#tkLst .tkanev');
  await expect(A).toHaveCount(3); // Vitamin (sıradaki), Fatura, Spor salonu; tamamlanan ve tarihsiz yok
  await expect(A.filter({ hasText: 'Fatura öde' })).toContainText('18:00');
  await expect(A.filter({ hasText: 'Vitamin iç' })).toContainText('tekrarlanır');
  // Arama nottan/adından
  await page.fill('#tkQ', 'spor');
  await expect(A).toHaveCount(1);
  await A.click();
  await expect(page).toHaveURL(/#anform$/);
  await expect(page.locator('#anN')).toHaveValue('Spor salonu');
  await page.click('#anCancel');
  await expect(page).toHaveURL(/#tkliste$/);
});

test('gecikmiş anımsatıcı listede bugünün altında', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-12T08:00:00+01:00') });
  await page.goto('/#tkliste');
  const first = page.locator('#tkLst h3').first();
  await expect(first).toContainText('bugün');
  const late = page.locator('#tkLst .tkanev').filter({ hasText: 'Fatura öde' });
  await expect(late).toContainText('Gecikmiş · 10 Ara');
});

test('takvimde seçili güne anımsatıcı ekle; kaydedince takvime döner, geçmiş günde düğme yok', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  await page.locator('#tkGrid [data-tkd="2026-12-14"]').click();
  await expect(page.locator('#tkAnAdd')).toBeVisible();
  await page.click('#tkAnAdd');
  await expect(page).toHaveURL(/#anform$/);
  await expect(page.locator('#anD')).toHaveValue('2026-12-14');
  await page.fill('#anN', 'Diş hekimi');
  await page.fill('#anS', '10:00');
  await page.click('#anForm button[type=submit]');
  await expect(page).toHaveURL(/#takvim$/);
  await expect(page.locator('#tkAnL .tkanr', { hasText: 'Diş hekimi' })).toContainText('10:00');
  const x = await page.evaluate(() => Object.values(window.__fb.docs['users/u-recep/apps/animsatici'].r).map(JSON.parse).find(v => v.n === 'Diş hekimi'));
  expect(x).toMatchObject({ d: '2026-12-14', s: '10:00' });
  expect(x.l).toBeUndefined();
  await page.locator('#tkGrid [data-tkd="2026-12-09"]').click();
  await expect(page.locator('#tkAnAdd')).toBeHidden();
});

test('seçili güne etkinlik ekle bağlantısı formu o günle açar', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  await page.locator('#tkGrid [data-tkd="2026-12-15"]').click();
  await expect(page.locator('#tkList')).toContainText('Bu gün için etkinlik yok.');
  await page.click('#tkEvAdd');
  await expect(page).toHaveURL(/#etkinlik$/);
  await expect(page.locator('#tkD')).toHaveValue('2026-12-15');
});

test('gün görünümünde halkaya dokununca anımsatıcı tamamlanır, geri alınabilir; tekrarlananın ileriki gününde halka yok', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#takvim');
  const L = page.locator('#tkAnL .tkanr');
  await expect(L).toHaveCount(2);
  // Fatura öde'yi tamamla: listeden kalkar, kayıtta ok var, form açılmaz
  await L.nth(1).locator('[data-tkck]').click();
  await expect(page).toHaveURL(/#takvim$/);
  await expect(L).toHaveCount(1);
  await expect(L.nth(0)).toContainText('Vitamin iç');
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__fb.docs['users/u-recep/apps/animsatici'].r.a1).ok > 0)).toBe(true);
  await expect(page.locator('#undo')).toContainText('Tamamlandı: Fatura öde');
  // Geri al: satır geri gelir
  await page.click('#undoB');
  await expect(L).toHaveCount(2);
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__fb.docs['users/u-recep/apps/animsatici'].r.a1).ok)).toBeUndefined();
  // Tekrarlanan: bugün tamamlanınca yarına geçer
  await L.nth(0).locator('[data-tkck]').click();
  await expect(L).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__fb.docs['users/u-recep/apps/animsatici'].r.a2).d)).toBe('2026-12-11');
  // 12 Aralık: Vitamin iç görünür ama halka yok (sırası 11'de); satıra dokununca düzenleme açılır
  await page.locator('#tkGrid [data-tkd="2026-12-12"]').click();
  await expect(L).toHaveCount(1);
  await expect(L.nth(0).locator('[data-tkck]')).toHaveCount(0);
  await L.nth(0).click();
  await expect(page).toHaveURL(/#anform$/);
});

test('listede halkaya dokununca anımsatıcı tamamlanır, geri alınabilir; satıra dokununca form açılır', async ({ page }) => {
  await page.clock.install({ time: PERSEMBE });
  await page.goto('/#tkliste');
  const A = page.locator('#tkLst .tkanev');
  await expect(A).toHaveCount(3);
  await expect(A.locator('[data-tkck]')).toHaveCount(3);
  // Fatura öde: halkadan tamamla → listeden kalkar, form açılmaz
  await A.filter({ hasText: 'Fatura öde' }).locator('[data-tkck]').click();
  await expect(page).toHaveURL(/#tkliste$/);
  await expect(A).toHaveCount(2);
  await expect(page.locator('#undo')).toContainText('Tamamlandı: Fatura öde');
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__fb.docs['users/u-recep/apps/animsatici'].r.a1).ok > 0)).toBe(true);
  await page.click('#undoB');
  await expect(A).toHaveCount(3);
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__fb.docs['users/u-recep/apps/animsatici'].r.a1).ok)).toBeUndefined();
  // Tekrarlanan Vitamin iç: sonraki güne geçer, listede yarının altında görünür
  await A.filter({ hasText: 'Vitamin iç' }).locator('[data-tkck]').click();
  await expect(page.locator('#undo')).toContainText('Sonraki:');
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__fb.docs['users/u-recep/apps/animsatici'].r.a2).d)).toBe('2026-12-11');
  await expect(A).toHaveCount(3);
  // Saat sütununa dokunmak da formu açar
  await A.filter({ hasText: 'Spor salonu' }).locator('.tm').click();
  await expect(page).toHaveURL(/#anform$/);
  await expect(page.locator('#anN')).toHaveValue('Spor salonu');
});
