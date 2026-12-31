// Diller: sözlükler eksiksiz, yer tutucular aynı; seçilen dilde ekranlar açılır, dil değiştirilir.
const { test, expect } = require('./fixtures');
const { DILLER, kodAnahtar, sozluk, yerler } = require('../scripts/dil-tara');

const KISI = { uid: 'u-deneme', email: 'deneme@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
const dilAc = (page, d) => page.addInitScript(x => { if (!sessionStorage.getItem('dil-kuruldu')) { sessionStorage.setItem('dil-kuruldu', '1'); localStorage.setItem('y-dil', x); } }, d);

test('sözlüklerde koddaki ve sayfadaki her metin var; {0} ve etiketler aynı', async ({ page }) => {
  // Betikler çalışmadan, sayfanın ilk hâli
  await page.goto('/');
  const sayfa = await page.evaluate(async () => {
    const l = [];
    for (const f of ['index.html', 'gizlilik.html']) {
      const d = new DOMParser().parseFromString(await (await fetch(f)).text(), 'text/html');
      dilGez(document.importNode(d.body, true), k => { l.push(k); return k; });
    }
    return l;
  });
  expect(sayfa.length).toBeGreaterThan(400);
  const hepsi = new Set([...sayfa, ...kodAnahtar().keys()]);
  for (const d of DILLER) {
    const s = sozluk(d);
    expect([...hepsi].filter(k => !Object.prototype.hasOwnProperty.call(s, k)), d + ' sözlüğünde eksik').toEqual([]);
    expect(Object.keys(s).filter(k => yerler(k) !== yerler(s[k])), d + ': yer tutucu farklı').toEqual([]);
  }
});

test('bozuk dil kaydı yok sayılır', async ({ page }) => {
  await dilAc(page, 'constructor');
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});

test('gizlilik sayfası seçilen dilde açılır, sığar', async ({ page }) => {
  await dilAc(page, 'de');
  await page.goto('/gizlilik.html');
  await expect(page.locator('h1')).toHaveText('Datenschutz');
  await expect(page).toHaveTitle('Y · Datenschutz');
  await expect(page.locator('body')).not.toContainText(/[ğışİĞŞ]/);
  await expect(page.locator('li b').first()).toHaveText('Dein Konto:');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('Y Kelime: konu ve dil adları çevrili; anlam uygulamanın dilinde', async ({ page }) => {
  await dilAc(page, 'de');
  await page.goto('/');
  const ad = await page.evaluate(() => [...KW_DIL.flatMap(x => x[3] ? [x[1], x[3]] : [x[1]]), ...KW_KONU.map(x => x[1])]);
  for (const d of DILLER) expect(ad.filter(k => !Object.prototype.hasOwnProperty.call(sozluk(d), k)), d).toEqual([]);
  expect(await page.evaluate(() => [kwHaz('en')[0], kwHaz('de')[0]].map(x => [x.w, x.m]))).toEqual([['hello', 'hallo'], ['hallo', 'merhaba']]);
});

test('Y Fit: hazır ad ve etiketler çevrili; planda Türkçe ad saklanır', async ({ page }) => {
  await dilAc(page, 'en');
  await page.goto('/');
  const ad = await page.evaluate(() => { adKur(); return [...adTr.keys(), ...HP_OGUN, ...HAFTA_GRUP]; });
  expect(ad.length).toBeGreaterThan(80);
  // İngilizce hareket adları (Squat, Lat pulldown…) sözlükte olmayabilir; Türkçe olanlar olmalı
  const tr = ad.filter(k => /[çğıöşüÇĞİÖŞÜ]|dambıl|barfiks|kablo|makine|\btek\b|\byan\b|\bdar\b|bacak|ters |basamak/i.test(k));
  for (const d of DILLER) expect(tr.filter(k => !Object.prototype.hasOwnProperty.call(sozluk(d), k)), d).toEqual([]);
  expect(await page.evaluate(() => [adG('Şınav'), adK('Push-ups'), adK(adG('Dambıl curl')), adG('Benim hareketim'), adK('My lift'), adG('Yağ yakma · evde dambıl'), rpG('45–60 sn'), rpG('8–10 / bacak'), kasOf('Şınav')]))
    .toEqual(['Push-ups', 'Şınav', 'Dambıl curl', 'Benim hareketim', 'My lift', 'Fat loss · home, dumbbells', '45–60 s', '8–10 / leg', 'Chest']);
  // Her dilde geri dönüş aynı ada varır (iki hareket aynı çeviriyi paylaşmaz)
  for (const d of DILLER) { const s = sozluk(d), v = ad.slice(0, -10).map(k => s[k] || k); expect(v.filter((x, i) => v.indexOf(x) !== i && ad[v.indexOf(x)] !== ad[i]), d).toEqual([]); }
});

test.describe('Y Kelime dil seçimi', () => {
  test.use({ state: { user: KISI } });
  test('uygulamanın kendi dili çıkmaz', async ({ page }) => {
    await dilAc(page, 'en');
    await page.goto('/#kelime');
    await expect(page.locator('[data-kwd=de]')).toBeVisible();
    await expect(page.locator('[data-kwd=en]')).toBeHidden();
  });
});

test('Boşnakça tarih: ay ve gün adları yazılır', async ({ page }) => {
  await dilAc(page, 'bs');
  await page.goto('/');
  expect(await page.evaluate(() => new Date(2026, 11, 23).toLocaleDateString(YEREL, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))).toBe('srijeda, 23. decembar 2026.');
});

test.describe('ilk açılışta telefonun dili', () => {
  for (const [yerel, d] of [['tr-TR', 'tr'], ['de-AT', 'de'], ['hr-HR', 'bs'], ['en-US', 'en'], ['fr-FR', 'en']]) {
    test.describe(yerel, () => {
      test.use({ locale: yerel });
      test('seçilir ve sonra da aynı kalır', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('html')).toHaveAttribute('lang', d);
        await page.evaluate(() => localStorage.setItem('y-kullanim', '{}'));
        await page.reload();
        await expect(page.locator('html')).toHaveAttribute('lang', d);
      });
    });
  }
  test.describe('diller açılmadan önce Y kullanan', () => {
    test.use({ locale: 'de-DE' });
    test('Türkçe kalır, giriş ekranından değiştirir', async ({ page }) => {
      await page.addInitScript(() => { if (!localStorage.getItem('y-kullanim')) localStorage.setItem('y-kullanim', '{}'); });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
      await page.selectOption('#aDil', 'de');
      await expect(page.locator('#aGuest')).toHaveText('Ohne Konto ausprobieren');
      await expect(page.locator('#aDil')).toHaveValue('de');
    });
  });
});

for (const [d, giris, hesap, sil] of [['en', 'Sign in', 'Account', 'DELETE'], ['de', 'Anmelden', 'Konto', 'LÖSCHEN'], ['bs', 'Prijavi se', 'Račun', 'OBRIŠI']]) {
  test.describe(d, () => {
    test('giriş ekranı çevrilir', async ({ page }) => {
      await dilAc(page, d);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('lang', d);
      await expect(page.locator('#aBtn')).toHaveText(giris);
      await page.setViewportSize({ width: 360, height: 760 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
    test.describe('hesap ekranı', () => {
      test.use({ state: { user: KISI } });
      test('çevrilir, sığar; Türkçeye dönülür', async ({ page }) => {
        await dilAc(page, d);
        await page.setViewportSize({ width: 360, height: 760 });
        await page.goto('/#hesap');
        await expect(page.locator('#s-hesap h2')).toHaveText(hesap);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        await page.selectOption('#dilSec', 'tr');
        await expect(page.locator('#s-hesap h2')).toHaveText('Hesap');
      });
      test('hesap silme onayı o dilin kelimesini ister', async ({ page }) => {
        await dilAc(page, d);
        await page.goto('/#hesap');
        await page.click('#delCard summary');
        await page.click('#delOpen');
        await page.fill('#delPass', 'dogru123');
        await page.fill('#delWord', 'SİL');
        await page.click('#delGo');
        await expect(page.locator('#delMsg')).toContainText(sil);
        await page.fill('#delWord', sil.toLowerCase());
        await page.click('#delGo');
        await expect(page.locator('#auth')).toBeVisible();
      });
    });
  });
}

test.describe('hızlı ekleme o dilde anlaşılır', () => {
  test.use({ state: { user: KISI } });
  // 2026-12-09 çarşamba (sahte saat)
  const D = {
    en: [['friday 18:00 dentist', 'dentist', '2026-12-11', '18:00'], ['tomorrow at 6pm take out the bins', 'take out the bins', '2026-12-10', '18:00'], ['dentist day after tomorrow', 'dentist', '2026-12-11'], ['party December 20th', 'party', '2026-12-20'], ['water plants every monday', 'water plants', '2026-12-14', undefined, 'h'], ['maybe call mum', 'maybe call mum'],
      ['call mom tonight at 9', 'call mom', '2026-12-09', '21:00'], ['run at 6 in the morning', 'run', '2026-12-10', '06:00'], ['friday evening at 7 dinner', 'dinner', '2026-12-11', '19:00'], ['every evening at 8 pills', 'pills', '2026-12-09', '20:00', 'g'],
      ['taxi friday night at 1', 'taxi', '2026-12-12', '01:00'], ['taxi tonight at 1am', 'taxi', '2026-12-10', '01:00'], ['evening class at 18:30', 'evening class', '2026-12-09', '18:30'], ['lunch tomorrow at 12', 'lunch', '2026-12-10', '12:00']],
    de: [['freitag 18:00 zahnarzt', 'zahnarzt', '2026-12-11', '18:00'], ['morgen um 9 müll', 'müll', '2026-12-10', '09:00'], ['übermorgen 18 uhr sport', 'sport', '2026-12-11', '18:00'], ['Feier am 20. Dezember', 'Feier', '2026-12-20'], ['jeden montag blumen', 'blumen', '2026-12-14', undefined, 'h'],
      ['um 8 abends Kino', 'Kino', '2026-12-09', '20:00'], ['Montag morgen um 9 Arzt', 'Arzt', '2026-12-14', '09:00'], ['heute morgen um 10 Arzt', 'Arzt', '2026-12-09', '10:00'], ['morgen Abend um 7 Essen', 'Essen', '2026-12-10', '19:00'], ['Kino heute Abend', 'Kino', '2026-12-09'], ['Mama anrufen abends 8', 'Mama anrufen', '2026-12-09', '20:00'], ['morgen um 2 Uhr nachts Taxi', 'Taxi', '2026-12-10', '02:00'], ['jeden Abend um 8 Tabletten', 'Tabletten', '2026-12-09', '20:00', 'g']],
    bs: [['petak 18:00 zubar', 'zubar', '2026-12-11', '18:00'], ['sutra u 9 izbaci smeće', 'izbaci smeće', '2026-12-10', '09:00'], ['u srijedu trening', 'trening', '2026-12-09'], ['slava 20. decembra', 'slava', '2026-12-20'], ['svaki ponedjeljak cvijeće', 'cvijeće', '2026-12-14', undefined, 'h'],
      ['sutra u 5 popodne zubar', 'zubar', '2026-12-10', '17:00'], ['u 8 navečer kino', 'kino', '2026-12-09', '20:00'], ['nazvati mamu navečer 8', 'nazvati mamu', '2026-12-09', '20:00'], ['večeras u 9 film', 'film', '2026-12-09', '21:00'], ['u petak ujutro u 7 trening', 'trening', '2026-12-11', '07:00']]
  };
  for (const d of Object.keys(D)) {
    test(d, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-09T12:00:00'));
      await dilAc(page, d);
      await page.goto('/#animsatici');
      for (const [yazi, n, gun, saat, r] of D[d]) {
        const x = await page.evaluate(y => { const q = anQuick(y); return { n: q.n, d: q.d, s: q.s, r: q.r }; }, yazi);
        expect(x, yazi).toEqual({ n, d: gun, s: saat, r });
      }
    });
  }
});

test('arama büyük I harfini bulur; hazır liste adı ve harf notu dile bağlı kalmaz; "s" süre demek', async ({ page }) => {
  await dilAc(page, 'en');
  await page.goto('/');
  const x = await page.evaluate(() => {
    const yaz = window.anWrite; let l = null;
    anWrite = o => { l = o.l; }; anLists = anParseLists(null); anPutMany({}, true); anWrite = yaz;
    $('drAS').value = String(DR_NS.findIndex(s => s[4])); $('drAS').dispatchEvent(new Event('change')); const sec = $('drAS').value; drHazir();
    return { ara: ['IKEA', 'Ice cream', 'Işık'].map(araKucuk), ad: anLists[0].n, sakli: JSON.parse(l)[0].n, harf: sec && $('drAS').value === sec,
      sn: ['45–60 sn', '30–45 s', '45s', '8 süper', '10 sıkı', '8–12', '30 saniye'].map(r => SN_RE.test(r)),
      geri: ['30–45 s', rpG('45–60 sn'), rpG('8–10 / bacak'), rpG('20 dk'), '8–12'].map(rpK) };
  });
  expect(x).toEqual({ ara: ['ikea', 'ice cream', 'işik'], ad: 'Reminders', sakli: 'Anımsatıcılar', harf: true, sn: [true, true, true, false, false, false, true],
    geri: ['30–45 sn', '45–60 sn', '8–10 / bacak', '20 dk', '8–12'] });
});

test('çoğul ve sıra sayısı', async ({ page }) => {
  await dilAc(page, 'bs');
  await page.goto('/');
  expect(await page.evaluate(() => [1, 2, 5, 11, 21, 23].map(n => T`${n} etkinlik`))).toEqual(['1 događaj', '2 događaja', '5 događaja', '11 događaja', '21 događaj', '23 događaja']);
  await page.evaluate(() => localStorage.setItem('y-dil', 'en'));
  await page.reload();
  expect(await page.evaluate(() => [T`${1} etkinlik`, T`${3} etkinlik`, sira(1), sira(2), sira(11), sira(23)])).toEqual(['1 event', '3 events', '1st', '2nd', '11th', '23rd']);
});
