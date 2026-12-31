// Yayından sonra canlı siteyi kontrol eder: node scripts/canli-kontrol.js [--bekle <dakika>]
// Giriş yapmaz, veri okumaz/yazmaz. Bakılanlar: beklenen sürüm yayında mı, sw.js ve SHELL'deki dosyalar main'dekiyle aynı mı,
// sayfa JavaScript hatası olmadan giriş ekranına kadar açılıyor mu. Dış adresler (Firebase, yazı tipleri) engellenir;
// yani girişten sonrasını ve Firebase'i denemez. Sorun varsa çıkış kodu 1.
const fs = require('fs');
const { createHash } = require('crypto');
const { execFileSync } = require('child_process');

const SITE = 'https://elaziz623.github.io/y/';
const SURUM = /^const APP_VERSION='([^']+)'/m;

// Tek deneme. oku(yol): dosyanın main'deki içeriği (Buffer). Sonuç: {surum, sorunlar: []}
async function kontrol(browser, url, beklenen, oku, acilisMs = 15000) {
  const kok = new URL(url), sorunlar = [];
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'tr-TR', serviceWorkers: 'block' });
  try {
    await context.route(u => u.origin !== kok.origin, r => r.abort());
    const page = await context.newPage();
    page.on('pageerror', e => sorunlar.push('JavaScript hatası: ' + e.message));
    const cevap = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    if (!cevap || !cevap.ok()) return { surum: null, sorunlar: ['Sayfa açılmadı: HTTP ' + (cevap ? cevap.status() : '?')] };
    await page.locator('#auth.on').waitFor({ timeout: acilisMs }).catch(() => sorunlar.push(`Giriş ekranı ${acilisMs / 1000} sn içinde açılmadı`));
    const surum = ((await page.locator('#appVer').textContent({ timeout: 5000 }).catch(() => '')) || '').replace('Sürüm ', '') || null;
    if (surum !== beklenen) sorunlar.push(`Yayındaki sürüm ${surum || 'okunamadı'}, beklenen ${beklenen}`);
    // Canlıdaki dosyaların SHA-256 özeti: {yol: özet | 'HTTP 404' | 'gelmedi'}
    const canli = await page.evaluate(async () => {
      const al = u => fetch(u, { cache: 'no-store' });
      const ozet = async u => {
        const r = await al(u).catch(() => null);
        if (!r) return 'gelmedi';
        if (!r.ok) return 'HTTP ' + r.status;
        return [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join('');
      };
      const sw = await al('sw.js').then(r => r.ok ? r.text() : '', () => '');
      const m = sw.match(/const SHELL=\[([^\]]*)\]/);
      const yollar = ['sw.js', ...(m ? [...m[1].matchAll(/'\.\/([^']*)'/g)].map(x => x[1] || 'index.html') : [])];
      // Y Kelime'nin sadece seçilince inen dilleri
      const kw = await al('apps/kelime/kelimeler.js').then(r => r.ok ? r.text() : '', () => ''), ek = kw.match(/const KW_EK=\{([^}]*)\}/);
      if (ek) yollar.push(...[...ek[1].matchAll(/(\w+):/g)].map(x => `apps/kelime/diller/${x[1]}.js`));
      return Object.fromEntries(await Promise.all([...new Set(yollar)].map(async y => [y, await ozet(y)])));
    });
    if (Object.keys(canli).length < 2) sorunlar.push('sw.js içinde SHELL listesi okunamadı');
    for (const [yol, o] of Object.entries(canli)) {
      if (o.length < 64) sorunlar.push(`Eksik dosya: ${yol} (${o})`);
      else if (o !== createHash('sha256').update(oku(yol)).digest('hex')) sorunlar.push(`Dosya main'dekiyle aynı değil (yayın sürüyor olabilir): ${yol}`);
    }
    return { surum, sorunlar };
  } finally {
    await context.close();
  }
}

const git = (...a) => execFileSync('git', a, { maxBuffer: 50e6 });
// main'deki sürüm; bekleyen değişiklik notu varsa "Sürüm" PR'ı daha birleşmemiştir (null)
function beklenenSurum() {
  git('fetch', '-q', 'origin', 'main');
  const bekleyen = String(git('ls-tree', '--name-only', 'FETCH_HEAD', 'degisiklikler/')).split('\n').filter(f => f.endsWith('.md') && f !== 'degisiklikler/README.md');
  if (bekleyen.length) return null;
  return String(git('show', 'FETCH_HEAD:js/core.js')).match(SURUM)[1];
}
async function dene(browser) {
  let beklenen;
  try { beklenen = beklenenSurum(); } catch (e) { return { sorunlar: ["main okunamadı: " + e.message.split('\n')[0]] }; }
  if (!beklenen) return { sorunlar: ["Sürüm PR'ı henüz birleşmedi (bekleyen değişiklik notu var)"] };
  try { return await kontrol(browser, SITE, beklenen, yol => git('show', 'FETCH_HEAD:' + yol)); }
  catch (e) { return { sorunlar: ['Kontrol tamamlanamadı: ' + e.message.split('\n')[0]] }; }
}

async function main() {
  const i = process.argv.indexOf('--bekle');
  const dakika = i > 0 ? Number(process.argv[i + 1]) : 0;
  if (!(dakika >= 0)) throw new Error('--bekle bir dakika sayısı ister');
  const son = Date.now() + dakika * 60000;
  const { chromium } = require('@playwright/test');
  // Claude'un bulut ortamında hazır Chromium vardır; yoksa Playwright'ın kendi indirdiği kullanılır
  const hazir = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(fs.existsSync(hazir) ? { executablePath: hazir } : {});
  try {
    for (;;) {
      const s = await dene(browser);
      if (!s.sorunlar.length) { console.log(`Canlı site iyi: sürüm ${s.surum}, dosyalar main'dekiyle aynı, giriş ekranı hatasız açılıyor.`); return; }
      if (Date.now() + 20000 > son) { console.error('Canlı sitede sorun:\n- ' + s.sorunlar.join('\n- ')); process.exitCode = 1; return; }
      await new Promise(r => setTimeout(r, 20000));
    }
  } finally {
    await browser.close();
  }
}

module.exports = { kontrol };
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
