// Mağaza uygulaması gibi: yarım kalan form geri gelir, geri tuşu önce açık paneli kapatır, başka uygulamadan paylaşılan yazı not olur.
const { test, expect } = require('./fixtures');
const { ornekVeri } = require('../scripts/ekran-tara');

const SALI = new Date(2026, 11, 22, 19, 0, 0);
const hash = page => new URL(page.url()).hash;
const sira = page => page.evaluate(() => navigation.currentEntry.index);
test.use({ viewport: { width: 360, height: 700 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' }, docs: ornekVeri(SALI) } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(SALI); });
test.afterEach(async ({ page }) => { expect(page.errors).toEqual([]); });

// Sayfayı kapatıp açmak: yeniden yükleme de arkada kapanan Y'nin dönüşü gibi pagehide verir ve oturumu korur
const kapatAc = page => page.reload();
const git = async (page, h, kur) => {
  await page.goto('/#ana');
  await page.waitForFunction(() => tkLoaded && anLoaded && btLoaded && btMainOk && drLoaded && alLoaded() && kwLoaded() && cpHazir());
  await page.evaluate(([h, kur]) => { if (kur) new Function(kur)(); location.hash = h; }, [h, kur]);
  await expect(page.locator('#v-' + h)).toBeVisible();
};

test('takvim: yarım kalan yeni etkinlik bütün alanlarıyla geri gelir ve tek kayıt olur', async ({ page }) => {
  await git(page, 'etkinlik', 'tkEdit=null');
  const n = await page.evaluate(() => Object.keys(TK).length);
  await page.fill('#tkN', 'Yarım kalan');
  await page.fill('#tkS', '10:15');
  await page.selectOption('#tkR', 'h');
  await page.click('#tkWdays [data-tkw="4"]');
  await page.selectOption('#tkH', '30');
  await page.click('#tkDet summary');
  await page.click('#tkCols [data-tkc="3"]');
  await page.fill('#tkNot', 'not');
  const once = await page.evaluate(() => JSON.stringify(tkFromForm()));
  await kapatAc(page);
  await expect(page.locator('#tkN')).toHaveValue('Yarım kalan');
  expect(await page.evaluate(() => JSON.stringify(tkFromForm()))).toBe(once);
  await page.click('#tkForm button[type=submit]');
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(TK).length)).toBe(n + 1);
  // Kaydedince taslak silinir: form yeniden boş açılır
  await page.click('#tkAdd');
  await expect(page.locator('#tkN')).toHaveValue('');
  expect(await page.evaluate(() => sessionStorage.getItem('y-taslak'))).toBe(null);
});

// Android belleği boşaltmak için Chrome'u tümden kapatınca oturum deposu boş gelir (sanal telefonda görüldü)
const oturumsuz = (page, saat = 0) => page.addInitScript(g => {
  sessionStorage.clear();
  const b = JSON.parse(localStorage.getItem('y-taslak'));
  if (b && g) { b.t -= g * 36e5; localStorage.setItem('y-taslak', JSON.stringify(b)); }
}, saat);
test('telefon tarayıcıyı tümden kapatınca da yazılan geri gelir, kaydedince iki kopya da silinir', async ({ page }) => {
  await git(page, 'etkinlik', 'tkEdit=null');
  await page.fill('#tkN', 'Dişçi');
  await oturumsuz(page);
  await kapatAc(page);
  await expect(page.locator('#tkN')).toHaveValue('Dişçi');
  await page.click('#tkForm button[type=submit]');
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await page.evaluate(() => [sessionStorage.getItem('y-taslak'), localStorage.getItem('y-taslak')])).toEqual([null, null]);
});
test('başka sekmede gezinmek yarım formun kopyasını silmez', async ({ page }) => {
  await git(page, 'etkinlik', 'tkEdit=null');
  await page.fill('#tkN', 'Dişçi');
  await page.addInitScript(() => { if (location.protocol !== 'about:') sessionStorage.clear(); }); // yeni sekme gibi: oturumu boş
  await page.goto('about:blank'); // bu sekme kapanırken kopyayı yeniden yazar
  await page.goto('/#ana');
  await page.waitForFunction(() => tkLoaded);
  await page.evaluate(() => { location.hash = 'takvim'; });
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('y-taslak')).f.tkN)).toBe('Dişçi');
});
test('hiçbir şey değiştirilmeyen form ortak kopyaya yazılmaz; başka sekmenin kopyası silinmez', async ({ page }) => {
  await git(page, 'etkinlik', 'tkEdit=null');
  await page.evaluate(() => taslakYaz());
  expect(await page.evaluate(() => localStorage.getItem('y-taslak'))).toBe(null);
  await page.fill('#tkN', 'Benim');
  await page.evaluate(() => { taslakYaz(); const b = JSON.parse(localStorage.getItem('y-taslak')); b.s = 'baska'; localStorage.setItem('y-taslak', JSON.stringify(b)); location.hash = 'takvim'; });
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await page.evaluate(() => [sessionStorage.getItem('y-taslak'), JSON.parse(localStorage.getItem('y-taslak')).s])).toEqual([null, 'baska']);
});
test('3 saatten eski kopya geri gelmez', async ({ page }) => {
  await git(page, 'etkinlik', 'tkEdit=null');
  await page.fill('#tkN', 'Eski');
  await oturumsuz(page, 4);
  await kapatAc(page);
  await page.waitForFunction(() => tkLoaded);
  await expect(page.locator('#tkN')).toHaveValue('');
});

test('takvim: düzenlenen etkinlik aynı kayıtta kalır', async ({ page }) => {
  await git(page, 'etkinlik', 'const id=Object.keys(TK).find(k=>!TK[k].r);tkEdit={id,o:TK[id].d}');
  const [id, n] = await page.evaluate(() => [tkEdit.id, Object.keys(TK).length]);
  await page.fill('#tkN', 'Yeni ad');
  await kapatAc(page);
  await expect(page.locator('#tkN')).toHaveValue('Yeni ad');
  await expect(page.locator('#tkFormH')).toHaveText('Etkinliği düzenle');
  await page.click('#tkForm button[type=submit]');
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await page.evaluate(id => [TK[id].n, Object.keys(TK).length], id)).toEqual(['Yeni ad', n]);
});

test('kayıt bu arada silindiyse form boş açılır, eski kayıt yeniden oluşmaz', async ({ page }) => {
  await git(page, 'etkinlik', 'const id=Object.keys(TK).find(k=>!TK[k].r);tkEdit={id,o:TK[id].d}');
  await page.addInitScript(() => { const b = JSON.parse(sessionStorage.getItem('y-taslak')); b.x.e.id = 'yok'; sessionStorage.setItem('y-taslak', JSON.stringify(b)); });
  await kapatAc(page);
  await expect(page.locator('#tkFormH')).toHaveText('Yeni etkinlik');
  await expect(page.locator('#tkN')).toHaveValue('');
});

test('anımsatıcı, bütçe, ders, alışkanlık ve kelime formları geri gelir', async ({ page }) => {
  await git(page, 'anform', 'anEdit=null');
  await page.fill('#anN', 'Süt al');
  await page.click('#anDet summary');
  await page.fill('#anSubN', 'Yarım yağlı'); await page.click('#anSubB');
  await page.selectOption('#anP', '3');
  await kapatAc(page);
  await expect(page.locator('#anN')).toHaveValue('Süt al');
  expect(await page.evaluate(() => { const x = anFromForm(); return [x.n, x.p, x.a]; })).toEqual(['Süt al', 3, [['Yarım yağlı', 0]]]);

  await git(page, 'btform', 'btEdit=btTk=null');
  await page.click('#btFT [data-btt="1"]');
  await page.fill('#btFA', '12,50'); await page.fill('#btFN', 'burs');
  await kapatAc(page);
  await expect(page.locator('#btFA')).toHaveValue('12,50');
  await expect(page.locator('#btFN')).toHaveValue('burs');
  expect(await page.evaluate(() => btTurG())).toBe(true);

  await git(page, 'drform', 'drId=null');
  await page.fill('#drFN', 'Fizik');
  await page.click('#drFSA');
  await page.fill('#drFS [data-f="1"]', '11:20');
  await kapatAc(page);
  await expect(page.locator('#drFN')).toHaveValue('Fizik');
  await expect(page.locator('#drFS [data-f="1"]')).toHaveValue('11:20');

  await git(page, 'drodev', 'drOId=null;drOGeri="ders"');
  await page.click('#drOK [data-drok="1"]');
  await page.fill('#drOA', 'Vize');
  await kapatAc(page);
  await expect(page.locator('#drOA')).toHaveValue('Vize');
  await expect(page.locator('#drOK [data-drok="1"]')).toHaveAttribute('aria-pressed', 'true');

  await git(page, 'alform', 'alGeri="aliskanlik"');
  await page.fill('#alFN', 'Koşu');
  await page.click('#alFS [data-als="w"]'); await page.click('#alFW [data-alw="2"]');
  await kapatAc(page);
  await expect(page.locator('#alFN')).toHaveValue('Koşu');
  await expect(page.locator('#alFW [data-alw="2"]')).toHaveAttribute('aria-pressed', 'true');

  await git(page, 'kwform', 'kwF=null');
  await page.fill('#kwFW', 'der Baum');
  await kapatAc(page);
  await expect(page.locator('#kwFW')).toHaveValue('der Baum');

  await git(page, 'kwtoplu', 'kwK="ben"');
  await page.fill('#kwTM', 'der Baum - ağaç');
  await kapatAc(page);
  await expect(page.locator('#kwTM')).toHaveValue('der Baum - ağaç');
  await expect(page.locator('#kwTO')).toContainText('ağaç');
});

test('ders ekranı yeniden yüklenince aynı ders ve yarım devamsızlık kaydı durur', async ({ page }) => {
  await git(page, 'drders', 'drId=drSirali()[0][0]');
  const ad = await page.locator('#drDN').textContent();
  await page.click('#drYAc'); await page.fill('#drYN', 'rapor');
  await kapatAc(page);
  await expect(page.locator('#drDN')).toHaveText(ad);
  await expect(page.locator('#drYN')).toBeVisible();
  await expect(page.locator('#drYN')).toHaveValue('rapor');
});

test('plan ayarları: eklenen hareket ve gün seçimi geri gelir', async ({ page }) => {
  await git(page, 'ayarlar');
  await page.locator('#cWk details.wk > summary').first().click();
  await page.locator('#cWk [data-eadd]').first().click();
  await page.evaluate(() => { const e = [...document.querySelectorAll('#cWk .wk')][0].querySelectorAll('input[data-ef="0"]'); const s = e[e.length - 1]; s.value = 'Deneme hareketi'; s.dispatchEvent(new Event('input', { bubbles: true })); $('cDays').querySelector('select').value = ''; });
  await page.evaluate(() => { $('cLLo').value = '0.31'; $('cLHi').value = '0.42'; });
  const once = await page.evaluate(() => JSON.stringify(draftW));
  expect(once).toContain('Deneme hareketi');
  await kapatAc(page);
  await expect.poll(() => page.evaluate(() => JSON.stringify(draftW))).toBe(once);
  expect(await page.evaluate(() => [$('cDays').querySelector('select').value, $('cLLo').value, $('cLHi').value])).toEqual(['', '0.31', '0.42']);
});

test('başka hesapla girilince önceki kişinin taslağı gösterilmez', async ({ page }) => {
  await git(page, 'btform', 'btEdit=btTk=null');
  await page.fill('#btFN', 'özel');
  await page.addInitScript(() => { const b = JSON.parse(sessionStorage.getItem('y-taslak')); b.u = 'baska'; sessionStorage.setItem('y-taslak', JSON.stringify(b)); });
  await kapatAc(page);
  await expect(page.locator('#v-btform')).toBeVisible();
  await expect(page.locator('#btFN')).toHaveValue('');
});

test('geri tuşu önce yemek panelini kapatır, sonra ekrandan çıkar', async ({ page }) => {
  await git(page, 'menu');
  const ilk = await sira(page);
  await page.click('.fadd [data-add="man"]');
  await expect(page.locator('#manF')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#manF')).toHaveCount(0);
  await expect(page.locator('#v-menu')).toBeVisible();

  // Düğmeyle kapatınca ve panel değiştirince de geçmişte fazladan kayıt kalmaz
  await page.click('.fadd [data-add="man"]');
  await page.click('.fadd [data-add="fav"]');
  await page.click('#fPanel [data-close]');
  await expect.poll(() => sira(page)).toBe(ilk);
  // Kapatır kapatmaz yeniden açılan panel açık kalır
  await page.evaluate(() => { openPanel('fav'); openPanel(''); openPanel('man'); });
  await expect.poll(() => sira(page)).toBe(ilk + 1);
  await expect(page.locator('#manF')).toBeVisible();

  // Sekme değiştirince yazılan silinmez, dönünce geri tuşu yine paneli kapatır
  await page.fill('#mN', 'Köfte');
  await page.click('#cut nav a[data-v="menu"]'); // açık sekmeye dokunmak paneli kapatmaz
  await expect(page.locator('#mN')).toHaveValue('Köfte');
  expect(await sira(page)).toBe(ilk + 1);
  await page.click('#cut nav a[data-v="plan"]');
  await expect(page.locator('#v-plan')).toBeVisible();
  await page.click('#cut nav a[data-v="menu"]');
  await expect(page.locator('#v-menu')).toBeVisible();
  await expect(page.locator('#mN')).toHaveValue('Köfte');
  await page.goBack();
  await expect(page.locator('#manF')).toHaveCount(0);
  await expect(page.locator('#v-menu')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
});

test('panel açıkken sayfa yenilenirse geri tuşu boşa basılmaz', async ({ page }) => {
  await git(page, 'menu');
  await page.click('.fadd [data-add="man"]');
  await page.reload();
  await expect(page.locator('#v-menu')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#home')).toBeVisible();
});

test('geri tuşu açık fotoğrafı kapatır', async ({ page }) => {
  await git(page, 'kilo');
  const ilk = await sira(page);
  await page.evaluate(() => { const b = new Blob(['x']); foList = [{ id: 'a', w: weekOf(today()), s: 'on', b, th: b, t: 1 }]; foShow('a'); });
  await expect(page.locator('#foView')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#foView')).toBeHidden();
  await expect(page.locator('#v-kilo')).toBeVisible();
  await page.evaluate(() => foShow('a'));
  await page.click('#foClose');
  await expect.poll(() => sira(page)).toBe(ilk);
});

test('başka uygulamadan paylaşılan yazı yeni not olur', async ({ page }) => {
  await page.goto('/?pb=' + encodeURIComponent('Tarif <b>') + '&pm=' + encodeURIComponent('Çorba') + '&pu=' + encodeURIComponent('https://ornek.com/a'));
  await expect(page.locator('#ynB')).toHaveValue('Tarif <b>');
  await expect(page.locator('#ynM')).toHaveValue('Çorba\nhttps://ornek.com/a');
  expect(new URL(page.url()).search).toBe('');
  expect(hash(page)).toBe('#notyaz');
  await page.click('#ynBack');
  await expect(page.locator('#ynL')).toContainText('Tarif <b>');
  // Yenileyince yeniden eklenmez (sahte Firebase yenilemede örnek veriye döner)
  await page.reload();
  await page.waitForFunction(() => ynOk);
  expect(await page.evaluate(() => Object.values(YN).filter(x => x.b === 'Tarif <b>').length)).toBe(0);
});

test('paylaşılan yazı girişten önce yenilenince de kaybolmaz; başka nota dokununca o not açılır', async ({ page }) => {
  await page.goto('/?pm=Merhaba');
  await expect(page.locator('#ynM')).toHaveValue('Merhaba');
  // Not açılmadan yenilenmiş gibi: gelen yazı oturumda bekler
  await page.click('#ynBack');
  await page.evaluate(() => { ynGelen = { b: '', m: 'Bekleyen' }; });
  const ilk = page.locator('#ynL [data-yn]').first(), id = await ilk.getAttribute('data-yn');
  await ilk.click();
  await expect(page.locator('#v-notyaz')).toBeVisible();
  expect(await page.evaluate(() => ynId)).toBe(id);
  await page.evaluate(() => sessionStorage.setItem('y-gelen', JSON.stringify({ b: '', m: 'Bekleyen' })));
  await page.goto('/#ana');
  await page.reload();
  await page.waitForFunction(() => ynOk);
  await page.click('#apps a[href="#notlar"]');
  await page.click('#ynAdd');
  await expect(page.locator('#ynM')).toHaveValue('Bekleyen');
  expect(await page.evaluate(() => sessionStorage.getItem('y-gelen'))).toBe(null);
});

test('form doldururken başka uygulamadan yazı paylaşmak yarım formu silmez', async ({ page }) => {
  await git(page, 'btform', 'btEdit=btTk=null');
  await page.fill('#btFN', 'yarım');
  await page.goto('/?pm=Adres');
  await expect(page.locator('#ynM')).toHaveValue('Adres');
  await page.goBack();
  await expect(page.locator('#btFN')).toHaveValue('yarım');
});

test('veri geç gelirse form kilitli bekler, sonra taslak gelir', async ({ page }) => {
  await git(page, 'btform', 'btEdit=btTk=null');
  await page.fill('#btFN', 'yarım');
  await page.addInitScript(() => { window.__gec = true; document.addEventListener('DOMContentLoaded', () => { const h = TASLAK.btform.hazir; TASLAK.btform.hazir = () => !window.__gec && h(); }); });
  await kapatAc(page);
  await expect(page.locator('#v-btform')).toHaveJSProperty('inert', true);
  await page.evaluate(() => { window.__gec = false; });
  await expect(page.locator('#btFN')).toHaveValue('yarım');
  await expect(page.locator('#v-btform')).toHaveJSProperty('inert', false);
});
