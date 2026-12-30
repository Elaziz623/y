// İnternetsizken yazılan kaybolmasın: her uygulamada dolu bir hesapla (tests/kayitlar.js) internet yokken kayıt eklenir, değiştirilir,
// silinir ve her adımdan hemen sonra telefon uygulamayı kapatır. O sırada başka bir cihaz da sunucuya yazar.
// Bağlantı gelince sunucuda tam olarak bu değişiklikler olmalı: eksik, fazla ya da eskisi silinmiş kayıt olmamalı.
const { test: base, expect } = require('@playwright/test');
const { baslat } = require('./kullanici/sunucu');
const K = require('./kayitlar');
const { KOK, BUGUN } = K;

const test = base.extend({
  // eslint-disable-next-line no-empty-pattern
  site: [async ({}, use) => { const s = await baslat(); await use(s); s.kapat(); }, { scope: 'worker' }]
});
test.use({ serviceWorkers: 'allow', actionTimeout: 8000 });

// Belge → { "alan.kayıt": değer }; ayarlar gibi tek metin olan alanlar da bir kayıt sayılır. Yazma saatleri ve ayna atılır.
const duz = d => {
  const o = {}, ac = v => { try { return JSON.parse(v); } catch (e) { return v; } };
  for (const [a, v] of Object.entries(d || {})) if (a !== 't' && a !== 'data') { if (v && typeof v === 'object') for (const [i, x] of Object.entries(v)) o[a + '.' + i] = ac(x); else o[a] = ac(v); }
  return o;
};
// Sunucudaki bütün farklar, okunur biçimde: "+ takvim e Yeni kayıt", "~ takvim e.tek: n", "- takvim e.tumgun"
function farklar(once, sonra) {
  const out = [];
  for (const yol of new Set([...Object.keys(once), ...Object.keys(sonra)])) {
    if (!yol.startsWith(KOK)) continue;
    const a = duz(once[yol]), b = duz(sonra[yol]), y = yol.slice(KOK.length);
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const p = a[k], q = b[k];
      if (q === undefined) out.push(`- ${y} ${k}`);
      else if (p === undefined) out.push(`+ ${y} ${k.split('.')[0]} ${q.n || q.b || q.w || JSON.stringify(q)}`);
      else if (JSON.stringify(p) !== JSON.stringify(q)) {
        if (typeof p !== 'object' || typeof q !== 'object') out.push(`~ ${y} ${k}: ${JSON.stringify(q)}`);
        else { const f = [...new Set([...Object.keys(p), ...Object.keys(q)])].filter(x => JSON.stringify(p[x]) !== JSON.stringify(q[x])); if (f.length) out.push(`~ ${y} ${k}: ${f.sort().join(',')}`); }
      }
    }
  }
  return out.sort();
}

const git = async (page, h, f, a) => { if (f) await page.evaluate(f, a); await page.evaluate(x => { location.hash = x; }, h); await expect(page.locator('#v-' + h)).toBeVisible(); };
// Formla ekle, değiştir, sil: her adım ayrı açılışta yapılır
const form = (h, ac, yeni, duzelt, kaydet, sil) => [
  async p => { await git(p, h, ac, null); await yeni(p); await p.click(kaydet); },
  async p => { await git(p, h, ac, 1); await duzelt(p); await p.click(kaydet); },
  async p => { await git(p, h, ac, 2); await p.click(sil); }
];
// [uygulama, uzaktan yazılan [belge, alan, kayıt], sunucuda beklenen farklar, adımlar]
const UYG = {
  'Y Takvim': ['takvim', ['takvim', 'e', K.TAKVIM.tumgun], ['+ takvim e Uzaktan', '+ takvim e İnternetsiz', '- takvim e.tumgun', '~ takvim e.tek: n'],
    form('etkinlik', x => { tkEdit = x && { id: x === 1 ? 'tek' : 'tumgun' }; }, p => p.fill('#tkN', 'İnternetsiz'), p => p.fill('#tkN', 'Değişti'), '#tkForm button[type=submit]', '#tkDel')],
  'Y Anımsatıcı': ['animsatici', ['animsatici', 'r', K.ANIMSATICI.gunsuz], ['+ animsatici r Uzaktan', '+ animsatici r İnternetsiz', '- animsatici r.gunsuz', '~ animsatici r.tek: n'],
    form('anform', x => { anEdit = x && (x === 1 ? 'tek' : 'gunsuz'); }, p => p.fill('#anN', 'İnternetsiz'), p => p.fill('#anN', 'Değişti'), '#anForm button[type=submit]', '#anDel')],
  'Y Bütçe': ['butce', ['butce/ay/2026-12', 'h', K.BUTCE.harcama], ['+ butce/ay/2026-12 h Uzaktan', '+ butce/ay/2026-12 h İnternetsiz', '- butce/ay/2026-12 h.gelir', '~ butce/ay/2026-12 h.harcama: n'],
    form('btform', x => { btTk = null; btEdit = x && (x === 1 ? 'harcama' : 'gelir'); }, async p => { await p.fill('#btFA', '12,50'); await p.fill('#btFN', 'İnternetsiz'); }, p => p.fill('#btFN', 'Değişti'), '#btForm button[type=submit]', '#btFDel')],
  'Y Ders': ['ders', ['ders', 'd', K.DERS.d.mat], ['+ ders d Uzaktan', '+ ders d İnternetsiz', '- ders d.eski', '- ders n.n2', '~ ders d.mat: n'],
    form('drform', x => { drId = x && (x === 1 ? 'mat' : 'eski'); }, p => p.fill('#drFN', 'İnternetsiz'), p => p.fill('#drFN', 'Değişti'), '#drForm button[type=submit]', '#drFDel')],
  'Y Alışkanlık': ['aliskanlik', ['aliskanlik', 'h', K.ALISKANLIK.a1], ['+ aliskanlik h Uzaktan', '+ aliskanlik h İnternetsiz', '- aliskanlik h.a4', '~ aliskanlik h.a1: n'],
    form('alform', x => { alGeri = x ? 'aldetay' : 'aliskanlik'; alId = x && (x === 1 ? 'a1' : 'a4'); }, p => p.fill('#alFN', 'İnternetsiz'), p => p.fill('#alFN', 'Değişti'), '#alF button[type=submit]', '#alFDel')],
  'Y Kelime': ['kelime', ['kelime/dil/de', 'k', K.KELIME.k1], ['+ kelime/dil/de k Uzaktan', '+ kelime/dil/de k İnternetsiz', '+ kelime/dil/de n "Morgen: mor gen"', '- kelime/dil/de k.k2', '~ kelime/dil/de k.k1: m', '~ kelime/dil/de n.a1: "değişen not"'],
    form('kwform', x => { kwK = 'ben'; kwF = x && (x === 1 ? 'k1' : 'k2'); }, async p => { await p.fill('#kwFW', 'İnternetsiz'); await p.fill('#kwFM', 'anlam'); }, p => p.fill('#kwFM', 'Değişti'), '#kwFF button[type=submit]', '#kwFDel').concat([
      async p => { await git(p, 'kwnot', () => { kwN = 'a2'; }); await p.fill('#kwNN', 'Morgen: mor gen'); await p.click('#kwNF2 button[type=submit]'); },
      async p => { await git(p, 'kwnot', () => { kwN = 'a1'; }); await p.fill('#kwNN', 'değişen not'); await p.click('#kwNF2 button[type=submit]'); }
    ])],
  // Kaydet düğmesi yok: yazıp hemen kapatıyor
  'Y Notlar': ['notlar', ['notlar/bolum/1', 'n', K.NOTLAR.n2], ['+ notlar/bolum/1 n Uzaktan', '+ notlar/bolum/1 n İnternetsiz', '- notlar/bolum/1 n.n2', '~ notlar/bolum/1 n.n1: b,s'], [
    async p => { await p.click('#ynAdd'); await p.fill('#ynB', 'İnternetsiz'); },
    async p => { await p.click('[data-yn=n1]'); await p.fill('#ynB', 'Değişti'); },
    async p => { await p.click('[data-yn=n2]'); await p.click('#ynSil'); }
  ]],
  'Y Fit': ['bugun', ['cutplan', 'w', 79.9, '2026-12-01'], ['+ cutplan w 79.9', '+ cutplan w 80.1', '+ cutplan/ay/2026-12 body {"rp":{"Squat":[7]}}', '- cutplan w.2026-12-07', '~ cutplan kg: Squat'], [
    async p => { await git(p, 'kilo'); await p.fill('#wIn', '80,1'); await p.click('#wForm button'); await expect(p.locator('#stLast')).toContainText('80,1'); },
    async p => { await p.fill('#exList [data-kg="0"]', '100'); }, // kutudan çıkmadan telefonu kilitledi
    async p => { await p.fill('#exList [data-rp="0"][data-s="0"]', '7'); },
    async p => { await git(p, 'kilo'); await p.evaluate(() => { const d = $('wList').closest('details'); if (d) d.open = true; }); await p.click('#wList [data-del="2026-12-07"]'); }
  ]]
};

for (const [ad, [h, [belge, alan, ornek, no], beklenen, adimlar]] of Object.entries(UYG)) test(`${ad}: internetsiz ekle, değiştir, sil; her adımda kapanıp açılınca hiçbir kayıt kaybolmaz`, async ({ context, site }) => {
  test.setTimeout(60000);
  const hata = [], once = K.belgeler();
  await context.clock.install({ time: new Date(BUGUN + 'T10:00:00+01:00') });
  await context.addInitScript(d => { window.__TEST__ = { user: { uid: 'u-recep', email: 'ornek@test.com', emailVerified: true }, docs: d }; }, once);
  const ac = async () => {
    const p = await context.newPage();
    p.on('pageerror', e => hata.push(String(e.stack || e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) hata.push(m.text()); });
    await p.goto(site.url + '#' + h);
    await expect(p.locator('#v-' + h)).toBeVisible();
    return p;
  };
  // Telefon kilitlenir ya da ana ekrana dönülür, hemen ardından uygulama kapatılır
  const oldur = async p => {
    await p.evaluate(() => {
      for (const [k, v] of [['hidden', true], ['visibilityState', 'hidden']]) Object.defineProperty(document, k, { value: v, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      // Sekme kapanırken Playwright'ın çevrimdışı ayarı kalkıyor; o anda "internet geldi" sanılmasın
      Object.defineProperty(navigator, 'onLine', { value: false });
    });
    await p.close();
  };
  // Sahte sunucunun sakladığı durum (tests/firebase-stub.js); hiç yazılmadıysa ilk hali
  const sakli = async p => await p.evaluate(() => JSON.parse(localStorage.getItem('__sahte-kayit'))) || { docs: once, sunucu: once, kuyruk: [] };
  let p = await ac();
  await p.evaluate(() => navigator.serviceWorker.ready);
  expect(farklar(once, (await sakli(p)).sunucu), 'sadece açmak hiçbir şeyi değiştirmemeli').toEqual([]);
  await p.close();
  await context.setOffline(true); site.kapali = true;
  try {
    for (const is of adimlar) { p = await ac(); await is(p); await oldur(p); }
    p = await ac();
    // Telefonda hepsi duruyor, sunucuya hiçbiri gitmedi
    const s = await sakli(p);
    expect(farklar(once, s.docs)).toEqual(beklenen.filter(x => !/Uzaktan|79\.9/.test(x)));
    expect(farklar(once, s.sunucu)).toEqual([]);
    // Bu sırada başka cihaz yeni bir kayıt ekledi
    await p.evaluate(([b, a, i, v]) => { window.__fb.put(b, { [a]: { [i]: v } }, true, false); }, [KOK + belge, alan, no || 'uzak', no ? ornek : JSON.stringify(Object.assign({}, ornek, { [h === 'notlar' ? 'b' : h === 'kelime' ? 'w' : 'n']: 'Uzaktan' }))]);
  } finally { await context.setOffline(false); site.kapali = false; }
  await expect.poll(async () => (await sakli(p)).kuyruk.length, 'bağlantı gelince hepsi gönderilmeli').toBe(0);
  expect(farklar(once, (await sakli(p)).sunucu)).toEqual(beklenen);
  await p.close();
  p = await ac();
  expect(farklar(once, (await sakli(p)).docs)).toEqual(beklenen);
  expect(hata, 'JavaScript hatası olmamalı').toEqual([]);
});
