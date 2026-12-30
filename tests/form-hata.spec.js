// Formda hata: yazı hatalı kutunun hemen altında çıkar, kutu işaretlenir, imleç oraya gelir; kutu düzelince hepsi kalkar (core.js formHata).
const fs = require('fs');
const { test, expect } = require('./fixtures');
const { ornekVeri, olc, gercekYazi } = require('../scripts/ekran-tara');

const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const GUN = new Date('2026-12-22T19:00:00+01:00');
test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 360, height: 640 }, state: { user: { uid: 'u-recep', email: 'ornek@test.com', emailVerified: true, password: 'dogru123' }, docs: ornekVeri(GUN) } });

const yaz = o => page => page.evaluate(o => { for (const [k, v] of Object.entries(o)) document.querySelector(k).value = v; }, o);
const git = f => `#${f} [type=submit]`;
/* [ad, ekran, hazırlık, kaydet düğmesi, hata satırı, hatalı kutu, kutuyu düzelten değer (düğme grubunda dokunulacak düğme)] */
const FORMLAR = [
  ['etkinlik adı', 'etkinlik', null, git('tkForm'), 'tkErr', '#tkN', 'Toplantı'],
  ['etkinlik bitişi', 'etkinlik', yaz({ '#tkN': 'Gezi', '#tkDE': '2026-12-01' }), git('tkForm'), 'tkErr', '#tkDE', '2026-12-30'],
  ['etkinlik saati', 'etkinlik', yaz({ '#tkN': 'Gezi', '#tkB': '00:01' }), git('tkForm'), 'tkErr', '#tkB', '23:30'],
  ['etkinlik tekrarı', 'etkinlik', async page => { await page.fill('#tkN', 'Kurs'); await page.selectOption('#tkR', 'h'); await page.fill('#tkI', ''); }, git('tkForm'), 'tkErr', '#tkI', '2'],
  ['anımsatıcı', 'anform', null, git('anForm'), 'anErr', '#anN', 'Süt al'],
  ['anımsatıcı listesi', 'anlform', null, git('anLForm'), 'anLErr', '#anLN', 'Ev'],
  ['bütçe tutarı', 'btform', null, git('btForm'), 'btFE', '#btFA', '5'],
  ['bütçe günü', 'btform', yaz({ '#btFA': '5', '#btFD': '' }), git('btForm'), 'btFE', '#btFD', '2026-12-20'],
  ['bütçe toplam sınırı', 'btayar', yaz({ '#btST': 'abc' }), git('btSet'), 'btSE', '#btST', '100'],
  ['bütçe kategori sınırı (kapalı bölümde)', 'btayar', yaz({ '[data-btl="market"]': 'abc' }), git('btSet'), 'btSE', '[data-btl="market"]', '100'],
  ['bütçe yeni kategori', 'btayar', page => page.click('#btSKD summary'), '#btSA', 'btSE2', '#btSN', 'Hediye'],
  ['ders adı', 'drform', null, git('drForm'), 'drFE', '#drFN', 'Fizik'],
  ['ders kredisi', 'drform', yaz({ '#drFN': 'Fizik', '#drFK': 'abc' }), git('drForm'), 'drFE', '#drFK', '6'],
  ['ders saati', 'drform', async page => { await page.fill('#drFN', 'Fizik'); await page.click('#drFSA'); await page.fill('#drFS [data-f="2"]', '08:00'); }, git('drForm'), 'drFE', '#drFS [data-f="2"]', '11:00'],
  ['ödevin dersi', 'drodev', null, git('drOF'), 'drOEr', '#drOD', null],
  ['ödevin adı', 'drodev', page => page.selectOption('#drOD', { index: 1 }), git('drOF'), 'drOEr', '#drOA', 'Sayfa 40'],
  ['not sistemi', 'drayar', yaz({ '#drAI': '' }), git('drSet'), 'drAE', '#drAI', '10'],
  ['geçme notu', 'drayar', yaz({ '#drAG': '99' }), git('drSet'), 'drAE', '#drAG', '6'],
  ['dönem adı', 'drayar', page => page.click('#drBitD summary'), git('drBit'), 'drBE', '#drBT', '2026 Güz'],
  ['alışkanlık adı', 'alform', null, git('alF'), 'alFE', '#alFN', 'Yürüyüş'],
  ['alışkanlık günleri', 'alform', async page => { await page.fill('#alFN', 'Yürüyüş'); await page.click('[data-als="w"]'); for (const b of await page.locator('#alFW [aria-pressed=true]').all()) await b.click(); }, git('alF'), 'alFE', '#alFW', '[data-alw="1"]'],
  ['kelime', 'kwform', null, git('kwFF'), 'kwFE', '#kwFW', 'die Lampe'],
  ['kelimenin anlamı', 'kwform', yaz({ '#kwFW': 'die Lampe' }), git('kwFF'), 'kwFE', '#kwFM', 'lamba'],
  ['topluca kelime', 'kwtoplu', null, '#kwTGo', 'kwTE', '#kwTM', 'die Lampe - lamba'],
  ['yemek adı', 'menu', page => page.click('[data-add="man"]'), git('manF'), 'mErr', '#mN', 'Çorba'],
  ['yemeğin proteini', 'menu', async page => { await page.click('[data-add="man"]'); await yaz({ '#mN': 'Çorba', '#mK': '200' })(page); }, git('manF'), 'mErr', '#mP', '8'],
  ['barkodlu ürünün miktarı', 'menu', page => page.evaluate(() => { openPanel('bar'); barShow({ name: 'Süt', kcal: 60, p: 3, c: 5, f: 3, unit: 'ml', src: 'off' }); document.querySelector('#barAmt').value = ''; }), '#barAdd', 'barErr', '#barAmt', '200'],
  ['kilo', 'kilo', null, git('wForm'), 'wErr', '#wIn', '80,5'],
  ['ölçü', 'kilo', async page => { await page.click('#vgOlcu'); await page.fill('#olGog', '999'); }, git('olForm'), 'olErr', '#olGog', '100'],
  ['hedef hesabı, cinsiyet', 'hedef', null, '[data-hnext]', 'hErr', '.hsex', '[data-hsex]'],
  ['hedef hesabı, boy', 'hedef', async page => { await page.locator('[data-hsex]').first().click(); await yaz({ '#hAge': '25', '#hCm': '', '#hKg': '80' })(page); }, '[data-hnext]', 'hErr', '#hCm', '180'],
  ['bize yaz', 'hesap', page => page.click('#repCard summary'), '#repGo', 'repMsg', '#repText', 'Merhaba, bir sorum var.']
];
async function ac(page, ekran, hazirla) {
  await page.goto('/#' + ekran);
  await expect(page.locator(ekran === 'hesap' ? '#s-hesap' : '#v-' + ekran)).toBeVisible();
  await page.waitForTimeout(80); // yeni kayıt formunda imleç ilk kutuya gelsin
  if (hazirla) await hazirla(page);
}

for (const [ad, ekran, hazirla, kaydet, satir, kutu, deger] of FORMLAR) {
  test(`${ad}: hata kutunun altında, düzelince kalkar`, async ({ page }) => {
    await page.clock.install({ time: GUN });
    await ac(page, ekran, hazirla);
    const s = page.locator('#' + satir), k = page.locator(kutu).first(), grup = kutu === '#alFW' || kutu === '.hsex';
    const yer = () => s.evaluate(e => [e.parentElement.id || e.parentElement.className, [...e.parentElement.children].indexOf(e)].join());
    const once = await yer(), veri = () => page.evaluate(() => JSON.stringify(window.__fb.docs));
    const v0 = await veri();
    await page.click(kaydet);
    await expect(s).not.toBeEmpty();
    await expect(s).toBeInViewport({ ratio: 1 });
    await expect(k).toBeInViewport({ ratio: 1 });
    await expect(k).toHaveAttribute('aria-describedby', satir);
    if (grup) await expect(k.locator('button').first()).toBeFocused();
    else { await expect(k).toHaveAttribute('aria-invalid', 'true'); await expect(k).toBeFocused(); }
    const [a, b] = [await k.boundingBox(), await s.boundingBox()];
    expect(b.y - a.y - a.height, 'yazı kutunun hemen altında').toBeGreaterThanOrEqual(0);
    expect(b.y - a.y - a.height, 'yazı kutunun hemen altında').toBeLessThan(kutu === '#hCm' ? 24 : 16);
    expect(await veri(), 'hatalı kayıt yazılmaz').toBe(v0);
    // Düzelt: yazı ve işaret kalkar, satır eski yerine döner
    if (grup) await page.locator(deger).first().click();
    else if (deger === null) await k.selectOption({ index: 1 });
    else await k.fill(deger);
    await expect(s).toBeEmpty();
    await expect(page.locator('[aria-invalid],[aria-describedby]')).toHaveCount(0);
    expect(await yer()).toBe(once);
  });
}

test('Y Fit plan ayarları: kapalı bölümdeki kutu açılıp işaretlenir, yazı alttaki çubukta kalır', async ({ page }) => {
  await ac(page, 'ayarlar', yaz({ '#cKLo': '3000' }));
  await expect(page.locator('#cKLo')).toBeHidden();
  await page.click('.csbar [type=submit]');
  await expect(page.locator('#cKLo')).toBeFocused();
  await expect(page.locator('#cKLo')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.csbar #cErr')).toContainText('büyük olamaz');
  await expect(page.locator('#cErr')).toBeInViewport();
  // Hatayı iki kutu birlikte yapıyor: öbürü değişince de kalkar
  await page.fill('#cKHi', '3200');
  await expect(page.locator('#cErr')).toBeEmpty();
  await expect(page.locator('[aria-invalid]')).toHaveCount(0);
  // Adı silinen antrenman açılır, ad kutusu işaretlenir
  await page.locator('#cWk .wk').first().locator('summary').first().click();
  await page.locator('#cWk [data-wf="n"]').first().fill('');
  await page.locator('#cWk .wk').first().locator('summary').first().click();
  await page.click('.csbar [type=submit]');
  await expect(page.locator('#cErr')).toHaveText('Her antrenmana bir ad ver.');
  await expect(page.locator('#cWk [data-wf="n"]').first()).toBeFocused();
  // Hareketi olmayan antrenman: hareket adı kutusu
  await page.locator('#cWk [data-wf="n"]').first().fill('A');
  await page.click('#cAddWk');
  await page.locator('#cWk [data-wf="n"]').last().fill('Yüzme');
  await page.click('.csbar [type=submit]');
  await expect(page.locator('#cErr')).toHaveText('Yüzme antrenmanına en az bir hareket ekle.');
  await expect(page.locator('#cWk .wk').last().locator('[data-ef="0"]')).toBeFocused();
});

test('hedef sonucu: hatalı satır işaretlenir', async ({ page }) => {
  await ac(page, 'hedef');
  await page.locator('[data-hsex]').first().click();
  await yaz({ '#hAge': '25', '#hCm': '180', '#hKg': '80' })(page);
  await page.click('[data-hnext]');
  while (await page.locator('[data-hv]').count()) await page.locator('[data-hv]').first().click();
  await page.fill('#hKHi', '9000');
  await page.click('#hUse');
  await expect(page.locator('#hKHi')).toBeFocused();
  await expect(page.locator('.pair:has(#hKHi) + #hErr')).toContainText('800–6000');
  await page.fill('#hKHi', '2400');
  await page.click('#hUse');
  await expect(page.locator('#v-hedef')).toBeHidden();
});

test('satırı içine alan liste yeniden çizilince hata satırı kaybolmaz', async ({ page }) => {
  // Ders saati satırı silinir
  await ac(page, 'drform');
  await page.fill('#drFN', 'Fizik');
  await page.click('#drFSA');
  await page.fill('#drFS [data-f="2"]', '08:00');
  await page.click(git('drForm'));
  await expect(page.locator('#drFS #drFE')).toContainText('sonra olmalı');
  await page.click('#drFS [data-drsx]');
  await expect(page.locator('#drFE')).toHaveCount(1);
  await expect(page.locator('#drFE')).toBeEmpty();
  await page.fill('#drFN', '');
  await page.click(git('drForm'));
  await expect(page.locator('#drFE')).toHaveText('Dersin adını yaz.');
  // Bütçe kategorisi gizlenir
  await ac(page, 'btayar', yaz({ '[data-btl="market"]': 'abc' }));
  await page.click(git('btSet'));
  await expect(page.locator('#btSK #btSE')).toContainText('geçerli bir tutar');
  await page.click('[data-btx="market"]');
  await expect(page.locator('#btSE')).toHaveCount(1);
  await expect(page.locator('#btSE')).toBeEmpty();
  await page.fill('#btST', 'abc');
  await page.click(git('btSet'));
  await expect(page.locator('#btSE')).toContainText('Aylık toplam');
});

test('hata varken çıkılan form temiz açılır; panel hata varken kapanabilir', async ({ page }) => {
  await ac(page, 'butce');
  await page.click('#btAdd');
  await page.click(git('btForm'));
  await expect(page.locator('#btFA')).toHaveAttribute('aria-invalid', 'true');
  await page.click('#btForm .tkbtns a');
  await expect(page.locator('#v-butce')).toBeVisible();
  await page.click('#btAdd');
  await expect(page.locator('#btFE')).toBeEmpty();
  await expect(page.locator('[aria-invalid]')).toHaveCount(0);
  await ac(page, 'menu');
  for (let i = 0; i < 2; i++) {
    await page.click('[data-add="man"]');
    await page.click(git('manF'));
    await expect(page.locator('#mErr')).toHaveText('Yemeğin adını yaz.');
    await page.click('#fPanel [data-close]');
    await expect(page.locator('#manF')).toHaveCount(0);
  }
});

test('hızlı gün düğmesi ve ders seçimi kutuyu doldurunca hata kalkar', async ({ page }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'drodev', yaz({ '#drOA': 'Sayfa 40', '#drOG': '' }));
  await page.selectOption('#drOD', { index: 1 });
  await page.fill('#drOG', '');
  await page.evaluate(() => { drOElle = false; });
  await page.click(git('drOF'));
  await expect(page.locator('#drOG')).toHaveAttribute('aria-invalid', 'true');
  await page.selectOption('#drOD', { index: 2 });
  await expect(page.locator('#drOG')).not.toHaveValue('');
  await expect(page.locator('#drOEr')).toBeEmpty();
  await expect(page.locator('[aria-invalid]')).toHaveCount(0);
});

test('hatalı kutu gizlenince hata da kalkar', async ({ page }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'etkinlik', yaz({ '#tkN': 'Gezi', '#tkS': '' }));
  await page.click(git('tkForm'));
  await expect(page.locator('#tkErr')).toContainText('Başlangıç saatini seç');
  await page.check('#tkAll'); // hatanın söylediği şey: Tüm gün'ü aç
  await expect(page.locator('#tkErr')).toBeEmpty();
  await page.selectOption('#tkR', 'g');
  await page.selectOption('#tkUE', 'u');
  await page.fill('#tkU', '');
  await page.click(git('tkForm'));
  await expect(page.locator('#tkU')).toBeFocused();
  await page.selectOption('#tkUE', '');
  await expect(page.locator('#tkErr')).toBeEmpty();
  await expect(page.locator('[aria-invalid]')).toHaveCount(0);
});

test('anımsatıcı: hafta içi tekrarda da son gün görünür, hatası gizli kalmaz', async ({ page }) => {
  await page.clock.install({ time: GUN });
  await ac(page, 'anform');
  await page.fill('#anN', 'Vitamin');
  await page.selectOption('#anR', 'h');
  await page.fill('#anU', '2026-12-01');
  await page.selectOption('#anR', 'hi');
  await expect(page.locator('#anI')).toBeHidden();
  await page.click(git('anForm'));
  await expect(page.locator('#anErr')).toBeVisible();
  await expect(page.locator('#anErr')).toContainText('son günü');
  await expect(page.locator('#anU')).toBeFocused();
  await page.fill('#anU', '2027-01-31');
  await page.click(git('anForm'));
  await expect(page.locator('#v-anform')).toBeHidden();
  const x = await page.evaluate(() => Object.values(AN).find(x => x.n === 'Vitamin'));
  expect(x).toMatchObject({ r: 'h', w: [1, 2, 3, 4, 5], u: '2027-01-31' });
});

test('gizli kutunun hatası formun altında kalır', async ({ page }) => {
  await ac(page, 'anform');
  const yer = await page.evaluate(() => { const p = document.querySelector('#anErr'), o = p.nextElementSibling; formHata('anErr', 'Deneme', document.querySelector('#anU')); return p.nextElementSibling === o && p.checkVisibility(); });
  expect(yer).toBe(true);
});

test('yeni kayıtta imleç ilk kutuda; düzenlerken klavye açılmaz', async ({ page }) => {
  await page.clock.install({ time: GUN });
  for (const [ekran, kutu] of [['etkinlik', '#tkN'], ['anform', '#anN'], ['anlform', '#anLN'], ['btform', '#btFA'], ['drform', '#drFN'], ['alform', '#alFN'], ['kwform', '#kwFW']]) {
    await page.goto('/?' + ekran + '#' + ekran);
    await expect(page.locator(kutu), ekran).toBeFocused();
  }
  await page.goto('/?d#takvim');
  await page.locator('[data-tke]').first().click();
  await expect(page.locator('#tkFormH')).not.toHaveText('Yeni etkinlik');
  await page.waitForTimeout(150);
  await expect(page.locator('#tkN')).not.toBeFocused();
});

test('tarif toplamı uygulamanın dilinde yazar', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('y-dil', 'en'));
  await ac(page, 'menu');
  await page.click('[data-add="fav"]');
  await page.click('#favTarif');
  await page.locator('#tL .tq').first().fill('2');
  await expect(page.locator('#tSum')).toHaveText(/^1 ingredient\. 1 serving: [\d,.]+ kcal · [\d,.]+ g protein$/);
});

for (const [dil, tema] of [['tr', 'light'], ['de', 'dark'], ['en', 'light'], ['bs', 'dark']]) {
  test(`${dil}: hata yazıları 320 px'te sığar ve ${tema === 'dark' ? 'koyu' : 'açık'} temada okunur`, async ({ page }) => {
    test.setTimeout(120000);
    await page.addInitScript(d => localStorage.setItem('y-dil', d), dil);
    await page.emulateMedia({ colorScheme: tema });
    await page.setViewportSize({ width: 320, height: 640 });
    await gercekYazi(page);
    await page.clock.install({ time: GUN });
    const bulgu = {};
    for (const [ad, ekran, hazirla, kaydet, satir] of FORMLAR) {
      await page.goto('/?' + encodeURIComponent(ad)); // her form baştan yüklenir
      await ac(page, ekran, hazirla);
      await page.click(kaydet);
      await expect(page.locator('#' + satir), ad).not.toBeEmpty();
      await page.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true; }); // kapalı bölümün içi ölçülemez
      const o = await page.evaluate(olc);
      await page.evaluate(AXE);
      const a = await page.evaluate(async () => (await window.axe.run('main:not([hidden])', { runOnly: ['wcag2a', 'wcag2aa'], preload: false })).violations.map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')));
      const l = [...o.tasan, ...o.binen, ...o.sigmayan, ...a];
      if (l.length) bulgu[ad] = l;
    }
    expect(bulgu).toEqual({});
  });
}
