// Beslenme: günlük öğünlere ayrılır (Kahvaltı, Öğle, Akşam, Ara öğün; bilinmeyen "Diğer").
// Öğün (isteğe bağlı o alanı) yoksa eklenme saatinden tahmin edilir; kayda dokununca öğün değiştirilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const T = new Date('2026-12-10T19:30:00'); // yerel saat 19:30 → Akşam

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

const at = (d, hm) => new Date(d + 'T' + hm + ':00').getTime();
const heads = page => page.locator('#fList li.fgh h4');

test('o alanı olmayan eski kayıtlar saatten gruplanır, saat yoksa Diğer; toplam kcal başlıkta', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#menu');
  await page.evaluate(([a, b, c]) => {
    const e = (id, n, kcal, t, o) => Object.assign({ id, n, q: 1, kcal, p: 10, c: null, f: null, src: 'man', t }, o == null ? {} : { o });
    setDay(today(), [e('1', 'Tavuk pilav', 700, b), e('2', 'Yulaf', 400, a), e('3', 'Muz', 100, c), e('4', 'Eski kayıt', 50, 0), e('5', 'Kefir', 160, b, 3)]);
  }, [at('2026-12-10', '08:15'), at('2026-12-10', '13:00'), at('2026-12-10', '16:30')]);
  await expect(heads(page)).toHaveText(['Kahvaltı', 'Öğle', 'Ara öğün', 'Diğer']);
  await expect(page.locator('#fList li.fgh').nth(2)).toContainText('260 kcal');
  await expect(page.locator('#fList li.fe')).toHaveText([/Yulaf/, /Tavuk pilav/, /Muz/, /Kefir/, /Eski kayıt/]);
  // Veri değişmedi: o alanı yazılmadı
  expect(await page.evaluate(() => dayLog(today()).filter(e => 'o' in e).length)).toBe(1);
});

test('yeni kayıt şimdiki öğüne yazılır; kayda dokunup öğünü değiştir', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#menu');
  await page.evaluate(() => addEntries([{ n: 'Mercimek çorbası', q: 1, kcal: 250, p: 12 }], 'man'));
  await expect(heads(page)).toHaveText(['Akşam']);
  expect(await page.evaluate(() => dayLog(today())[0].o)).toBe(2);
  await page.locator('#fList [data-fedit]').click();
  await expect(page.locator('#fO')).toHaveValue('2');
  await page.selectOption('#fO', '1');
  await page.click('#fList [data-fq]');
  await expect(heads(page)).toHaveText(['Öğle']);
  expect(await page.evaluate(() => dayLog(today())[0])).toMatchObject({ o: 1, kcal: 250, q: 1 });
});

test('geçmiş güne eklenen kayıtta öğün yok (Diğer), sonradan seçilir; Dünkünü ekle öğünü korur', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#menu');
  await page.click('#fPrev');
  await page.evaluate(() => addEntries([{ n: 'Simit', q: 1, kcal: 300, p: 9 }], 'man'));
  await expect(heads(page)).toHaveText(['Diğer']);
  await page.locator('#fList [data-fedit]').click();
  await expect(page.locator('#fO')).toHaveValue('');
  await page.selectOption('#fO', '0');
  await page.click('#fList [data-fq]');
  await expect(heads(page)).toHaveText(['Kahvaltı']);
  await page.click('#fToday');
  await page.click('#fCopy');
  await expect(heads(page)).toHaveText(['Kahvaltı']);
  expect(await page.evaluate(() => dayLog(today())[0].o)).toBe(0);
});

test('geçmiş günde öğün başlığındaki "Bugüne ekle" o öğünün hepsini bugüne kopyalar, geri alınabilir', async ({ page }) => {
  await page.clock.install({ time: T });
  await page.goto('/#menu');
  await page.evaluate(([a, b]) => {
    const e = (id, n, kcal, t, o) => Object.assign({ id, n, q: 1, kcal, p: 10, c: null, f: null, src: 'man', t }, o == null ? {} : { o });
    setDay('2026-12-09', [e('1', 'Yulaf', 400, a), e('2', 'Kefir', 160, 0, 0), e('3', 'Tavuk', 700, b), e('4', 'Eski', 50, 0)]);
  }, [at('2026-12-09', '08:15'), at('2026-12-09', '13:00')]);
  // Bugün: düğme yok
  await expect(page.locator('#fList [data-fgo]')).toHaveCount(0);
  await page.click('#fPrev');
  await expect(heads(page)).toHaveText(['Kahvaltı', 'Öğle', 'Diğer']);
  // Diğer'de düğme yok
  await expect(page.locator('#fList [data-fgo]')).toHaveCount(2);
  await page.click('#fList [data-fgo="0"]');
  const tl = await page.evaluate(() => dayLog(today()));
  expect(tl.map(e => [e.n, e.o, e.kcal])).toEqual([['Yulaf', 0, 400], ['Kefir', 0, 160]]);
  await expect(page.locator('#undoT')).toContainText('Kahvaltı bugüne eklendi (2 kayıt)');
  await page.locator('#undo button').click();
  await expect.poll(() => page.evaluate(() => dayLog(today()).length)).toBe(0);
  // Geçmiş gün değişmedi
  expect(await page.evaluate(() => dayLog('2026-12-09').length)).toBe(4);
});
