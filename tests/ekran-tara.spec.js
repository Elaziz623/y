// scripts/ekran-tara.js çalışır durumda kalsın: örnek veri uygulamada gerçekten görünür, ölçüm satırı çıkar.
const { execFile } = require('child_process');
const path = require('path');
const { test, expect } = require('@playwright/test');

test('ekran taraması örnek veriyle çalışır', async () => {
  const cikti = await new Promise((ok, no) => execFile('node', [path.join(__dirname, '..', 'scripts', 'ekran-tara.js'), '--ekran', 'kilo,ana'], (e, so, se) => e ? no(new Error(se || e.message)) : ok(so)));
  expect(cikti).toMatch(/^kilo: \d+\.\d ekran boyu/m);
  // Örnek veri yüklenmezse Vücut ekranı 3 ekran boyunun altında kalır
  expect(Number(cikti.match(/^kilo: ([\d.]+)/m)[1])).toBeGreaterThan(3);
  expect(cikti).not.toContain('HATA');
});
