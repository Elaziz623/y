// Testleri çalıştır: npm test
const fs = require('fs');
const { defineConfig, devices, webkit } = require('@playwright/test');
// iPhone'un tarayıcı motoru (WebKit): CI'daki imajda hep var. Kurulu olmayan bilgisayarda o deneme atlanır (kurmak için: npx playwright install webkit)
const webkitVar = !!process.env.CI || fs.existsSync(webkit.executablePath());
module.exports = defineConfig({
  testDir: 'tests',
  // CI makinesi yoğunken testler yereldekinden iki üç kat yavaş çalışabiliyor
  timeout: process.env.CI ? 40000 : 20000,
  retries: process.env.CI ? 1 : 0,
  // Yerelde bütün çekirdekler; CI'da biri boş kalır (varsayılan yarısıdır, 10 dakikalık sınıra yaklaşıyordu)
  workers: process.env.CI ? '75%' : '100%',
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    serviceWorkers: 'block',
    locale: 'tr-TR',
    timezoneId: 'Europe/Sarajevo',
    // Ekran geçişi sürerken taşma/karşıtlık ölçülmesin; geçişin kendisi tests/uygulama-hissi.spec.js'te
    contextOptions: { reducedMotion: 'reduce' },
    // Her testi kaydetmek CI'da işlemcinin üçte birini alıyor: orada sadece yeniden denenen test kaydedilir
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure'
  },
  // Ekran görüntüsü karşılaştırma (tests/gorsel.spec.js): örnekler işletim sisteminden bağımsız tek klasörde;
  // yazı kenar yumuşatmasındaki çok küçük farklara izin verilir, gerçek bir bozulma (kayan/kaybolan öğe) bundan büyüktür.
  snapshotPathTemplate: '{testDir}/ekran-ornekleri/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, threshold: 0.25, animations: 'disabled', caret: 'hide' } },
  projects: [
    { name: 'telefon', use: { ...devices['Pixel 7'] }, testIgnore: /eski-telefon\.spec/ },
    ...(webkitVar ? [{ name: 'iphone', testMatch: /(kullanici|smoke|acilir-bolum)\.spec/, timeout: 90000, use: { ...devices['iPhone 14'] } }] : []),
    // Eski ve zayıf Android telefon: küçük ekran, Android 10 Chrome, yavaş işlemci ve ağ (tests/eski-telefon.spec.js içinde).
    // Gerçek telefonun yerini tutmaz ama küçük ekranda taşma, yavaşlıkta zamanlama hatası ve eski tarayıcıya özel dalları yakalar.
    {
      name: 'eski-android',
      testMatch: /eski-telefon\.spec/,
      use: {
        viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 10; SM-A105F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36'
      }
    }
  ],
  webServer: { command: 'python3 -m http.server 4173 --bind 127.0.0.1', url: 'http://127.0.0.1:4173', reuseExistingServer: true, stderr: 'ignore' }
});
