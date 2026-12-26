// Rastgele dokunan kullanıcı: ekrandaki düğme, bağlantı ve kutulardan birini seçer, garip değerler yazar, çift dokunur, geri gider,
// sayfayı yeniler, interneti kesip açar. Her adımdan sonra denetle.js çalışır. Aynı tohum aynı yolu verir; bulguda tohum ve son adımlar yazar.
// Uzun arama: node tests/kullanici/rastgele.js [--motor webkit] [--tohum 1] [--kac 40] [--adim 120]
const denetle = require('./denetle');
const { ornekVeri } = require('../../scripts/ekran-tara');

const YAZI = ['', 'a', '0', '-5', '12,5', '99999999999', '<img src=x onerror=alert(1)>', 'yarın 18:00 çöpü çıkar', '😀 emoji', 'x'.repeat(300), 'l\'été "tırnak" & işaret', '3.7.', 'cuma', '1e9', '   ', '25:99', 'AA=4 BA=3,5', 'İĞÜŞÖÇ ışık'];
const TARIH = ['', '2026-12-25', '2020-02-29', '2035-01-31', '2026-12-31', '2027-01-01'];
// Tohumlu rastgele sayı (mulberry32)
const uret = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Dokunulabilecek öğeler. Dışarıda kalanlar: çıkış ve hesap silme, dış adresler, gizlilik sayfası (uygulama ekranı değil), dosya seçme, sunucuya giden aramalar
const secenek = q => {
  const l = [...document.querySelectorAll('button,a[href],input,select,textarea,summary,label')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.disabled && !/^(accOut|vOut|delGo|tkMapGo|tkPick)$/.test(e.id) &&
      !(e.href && (!e.href.startsWith(location.origin) || e.href.includes('gizlilik.html'))) && e.type !== 'file' && !e.querySelector('input[type=file]') && !e.hasAttribute('data-add');
  });
  return l[Math.floor(q * l.length)] || null;
};

async function rastgele({ context, page, url, tohum, adim, dolu, simdi = new Date() }) {
  const r = uret(tohum), sec = a => a[Math.floor(r() * a.length)], iz = [], bulgu = new Map();
  const rapor = m => { const k = m.replace(/\d+/g, '#').slice(0, 160); if (!bulgu.has(k)) bulgu.set(k, `${m} (tohum ${tohum}: ${iz.slice(-12).join(' → ')})`); };
  await context.addInitScript(s => { window.__TEST__ = s; }, { user: { uid: 'u-recep', email: 'ornek@test.com', emailVerified: true }, docs: dolu ? ornekVeri(simdi) : {} });
  page.on('pageerror', e => rapor('JavaScript hatası: ' + String(e.stack || e).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|due to access control|appspot|offline|internet/i.test(m.text())) rapor('konsol hatası: ' + m.text()); });
  page.on('dialog', d => { rapor('pencere açıldı: ' + d.message()); d.dismiss(); });
  page.on('popup', p => p.close().catch(() => {}));
  await page.goto(url);
  await page.waitForFunction(() => !document.getElementById('splash').classList.contains('on'));
  let agVar = true;
  const uclar = await page.evaluate(() => ['ana', 'hesap', ...SUBS.flatMap(s => s.views)]);
  for (let i = 0; i < adim; i++) {
    const z = r();
    try {
      if (z < 0.05) {
        iz.push('geri');
        await page.goBack({ timeout: 3000 });
        if (page.url() === 'about:blank') await page.goto(url);
      } else if (z < 0.065) {
        if (agVar) { iz.push('yenile'); await page.reload({ timeout: 10000 }); }
      } else if (z < 0.08) {
        agVar = !agVar; iz.push(agVar ? 'internet geldi' : 'internet kesildi');
        await context.setOffline(!agVar);
      } else if (z < 0.14) {
        const h = sec(uclar); iz.push('#' + h);
        await page.evaluate(x => { location.hash = x; }, h);
      } else {
        const e = (await page.evaluateHandle(secenek, r())).asElement();
        if (!e) continue;
        const b = await e.evaluate(x => ({ t: x.tagName, tur: x.type, ad: (x.id ? '#' + x.id : '') + '«' + (x.textContent || x.placeholder || x.getAttribute('aria-label') || '').trim().slice(0, 25) + '»', o: x.tagName === 'SELECT' ? [...x.options].map(k => k.value) : [] }));
        if (b.t === 'SELECT') {
          if (!b.o.length) continue;
          const v = sec(b.o); iz.push(b.ad.split('«')[0] + ' = ' + v);
          await e.selectOption(v, { timeout: 1500 });
        } else if (b.t === 'TEXTAREA' || b.t === 'INPUT' && !['checkbox', 'radio'].includes(b.tur)) {
          const v = sec(b.tur === 'date' ? TARIH : b.tur === 'time' ? ['', '00:00', '23:59', '09:30'] : b.tur === 'number' ? ['', '0', '-3', '7', '100000'] : YAZI), enter = r() < 0.4;
          iz.push(`${b.ad} ← ${v.slice(0, 20)}${enter ? ' + Enter' : ''}`);
          await e.fill(v, { timeout: 1500 });
          if (enter) await e.press('Enter', { timeout: 1500 });
        } else {
          const cift = r() < 0.12; iz.push(b.ad + (cift ? ' ×2' : ''));
          await e.tap({ timeout: 1500 });
          if (cift) await e.tap({ timeout: 300 });
        }
      }
    } catch (x) {
      // Öğe bu arada kaybolmuş ya da örtülü olabilir: gerçek kullanıcı da oraya dokunamaz. Başka hata deneme aracının hatasıdır.
      if (!/detached|Timeout|not attached|Execution context|not visible|navigation|not enabled/i.test(x.message)) throw x;
    }
    await page.waitForTimeout(r() < 0.1 ? 400 : 30);
    try { for (const m of await page.evaluate(denetle)) rapor(m); } catch (x) { if (!/Execution context|navigation/i.test(x.message)) throw x; }
  }
  return [...bulgu.values()];
}

async function uzunArama() {
  const pw = require('@playwright/test'), { baslat } = require('./sunucu'), fs = require('fs');
  const arg = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? process.argv[i + 1] : v; };
  const motor = arg('motor', 'chromium'), hazir = '/opt/pw-browsers/chromium', sira = Array.from({ length: +arg('kac', 40) }, (_, i) => +arg('tohum', 1) + i), adim = +arg('adim', 120);
  const site = await baslat(), b = await pw[motor].launch(motor === 'chromium' && fs.existsSync(hazir) ? { executablePath: hazir } : {});
  let n = 0;
  const kosucu = async () => {
    while (sira.length) {
      const tohum = sira.shift(), c = await b.newContext({ ...pw.devices[motor === 'webkit' ? 'iPhone 14' : 'Pixel 7'], locale: 'tr-TR', timezoneId: 'Europe/Sarajevo' });
      for (const x of await rastgele({ context: c, page: await c.newPage(), url: site.url, tohum, adim, dolu: tohum % 2 === 1 })) { n++; console.log('● ' + x); }
      await c.close();
    }
  };
  try { await Promise.all([1, 2, 3, 4].map(kosucu)); } finally { await b.close(); site.kapat(); }
  console.log(n ? n + ' bulgu' : 'Sorun bulunmadı');
  if (n) process.exitCode = 1;
}

module.exports = { rastgele };
if (require.main === module) uzunArama();
