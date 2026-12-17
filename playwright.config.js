// Testleri çalıştır: npm test
const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests',
  timeout: 20000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    serviceWorkers: 'block',
    locale: 'tr-TR',
    timezoneId: 'Europe/Sarajevo',
    trace: 'retain-on-failure'
  },
  // Ekran görüntüsü karşılaştırma (tests/gorsel.spec.js): örnekler işletim sisteminden bağımsız tek klasörde;
  // yazı kenar yumuşatmasındaki çok küçük farklara izin verilir, gerçek bir bozulma (kayan/kaybolan öğe) bundan büyüktür.
  snapshotPathTemplate: '{testDir}/ekran-ornekleri/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, threshold: 0.25, animations: 'disabled', caret: 'hide' } },
  projects: [{ name: 'telefon', use: { ...devices['Pixel 7'] } }],
  webServer: { command: 'python3 -m http.server 4173 --bind 127.0.0.1', url: 'http://127.0.0.1:4173', reuseExistingServer: true }
});
