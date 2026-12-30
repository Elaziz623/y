// Sürüm ver betiği (scripts/surum.js): tarayıcı gerekmez, geçici klasörde çalışır.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { notuOku, sonrakiSurum, surumVer } = require('../scripts/surum.js');

const kur = notlar => {
  const kok = fs.mkdtempSync(path.join(os.tmpdir(), 'surum-'));
  fs.mkdirSync(path.join(kok, 'js'));
  fs.mkdirSync(path.join(kok, 'degisiklikler'));
  fs.writeFileSync(path.join(kok, 'js/core.js'), "'use strict';\nconst APP_VERSION='1.10.0';\n");
  fs.writeFileSync(path.join(kok, 'CHANGELOG.md'), '# Değişiklik listesi\n\nAçıklama.\n\n## 1.10.0 — 2026-12-09\n- Eski satır.\n');
  fs.writeFileSync(path.join(kok, 'degisiklikler/README.md'), 'okunmaz');
  for (const [ad, metin] of Object.entries(notlar)) fs.writeFileSync(path.join(kok, 'degisiklikler', ad), metin);
  return kok;
};
const oku = (kok, f) => fs.readFileSync(path.join(kok, f), 'utf8');

test('sürüm en büyük türe göre artar', () => {
  expect(sonrakiSurum('1.10.0', ['düzeltme'])).toBe('1.10.1');
  expect(sonrakiSurum('1.10.3', ['düzeltme', 'özellik'])).toBe('1.11.0');
  expect(sonrakiSurum('1.10.3', ['özellik', 'büyük'])).toBe('2.0.0');
});

test('iki paralel PR notu tek sürümde toplanır, notlar silinir', () => {
  const kok = kur({
    'a-kilo.md': 'tür: özellik\n- Kilo tarihi.\n',
    'b-gece.md': 'Tür: düzeltme\n\n- Gece yarısı.\n- İkinci satır.\n'
  });
  expect(surumVer(kok, '2026-12-10')).toBe('1.11.0');
  expect(oku(kok, 'js/core.js')).toContain("const APP_VERSION='1.11.0';");
  expect(oku(kok, 'CHANGELOG.md')).toBe('# Değişiklik listesi\n\nAçıklama.\n\n## 1.11.0 — 2026-12-10\n- Kilo tarihi.\n- Gece yarısı.\n- İkinci satır.\n\n## 1.10.0 — 2026-12-09\n- Eski satır.\n');
  expect(fs.readdirSync(path.join(kok, 'degisiklikler'))).toEqual(['README.md']);
});

test('not yoksa hiçbir şey değişmez', () => {
  const kok = kur({});
  expect(surumVer(kok)).toBeNull();
  expect(oku(kok, 'js/core.js')).toContain("'1.10.0'");
});

test('bozuk not açık bir hatayla durur, dosyalara dokunulmaz', () => {
  expect(() => notuOku('x.md', 'tür: yeni\n- a')).toThrow('x.md');
  expect(() => notuOku('x.md', 'tür: düzeltme\nsatır')).toThrow('x.md');
  const kok = kur({ 'x.md': 'düzeltme\n- a' });
  expect(() => surumVer(kok)).toThrow();
  expect(oku(kok, 'js/core.js')).toContain("'1.10.0'");
});

test('depodaki gerçek notlar geçerli biçimde', () => {
  const k = path.join(__dirname, '..', 'degisiklikler');
  for (const f of fs.readdirSync(k).filter(f => f.endsWith('.md') && f !== 'README.md'))
    expect(() => notuOku(f, fs.readFileSync(path.join(k, f), 'utf8'))).not.toThrow();
});

/* PR denetimi (.github/workflows/surum.yml, pr-kontrol): işin komutu dosyadan okunur, GitHub'daki gibi "main + PR" deneme birleştirmesinde
   çalıştırılır. pr(kok): PR dalındaki değişiklik. PR açıldıktan sonra main'e her zaman bir Sürüm girer. */
function prKontrol(pr) {
  const yml = fs.readFileSync(path.join(__dirname, '../.github/workflows/surum.yml'), 'utf8');
  const komut = yml.match(/- name: Sürüm numarasına[\s\S]*?run: \|\n((?: {10}.*\n)+)/)[1].replace(/^ {10}/gm, '');
  const kok = kur({ 'eski.md': 'tür: düzeltme\n- Bekleyen.\n' }), yaz = (f, m) => fs.writeFileSync(path.join(kok, f), m);
  const git = (...a) => String(execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@test.com', '-c', 'commit.gpgsign=false', ...a], { cwd: kok, stdio: ['ignore', 'pipe', 'pipe'] })).trim();
  const kaydet = m => { git('add', '-A'); git('commit', '-qm', m); };
  git('init', '-q', '-b', 'main'); kaydet('ilk');
  const acilis = git('rev-parse', 'HEAD'); // GitHub'ın olayda verdiği base.sha burada kalabilir
  git('checkout', '-qb', 'pr'); pr(yaz); kaydet('pr');
  git('checkout', '-q', 'main'); surumVer(kok, '2026-12-30'); kaydet('Sürüm');
  git('checkout', '-q', '--detach', 'main'); git('merge', '-q', '--no-ff', '-X', 'theirs', '-m', 'deneme birleştirmesi', 'pr');
  const s = spawnSync('bash', ['-e', '-c', komut.replace('${{ github.event.pull_request.base.sha }}', acilis)], { cwd: kok, encoding: 'utf8' });
  return { kod: s.status, cikti: s.stdout + s.stderr };
}
const NOT = 'tür: düzeltme\n- Yeni.\n';

test('PR denetimi: PR açıkken main\'e giren Sürüm, PR\'ın değişikliği sayılmaz', () => {
  expect(prKontrol(yaz => yaz('degisiklikler/yeni.md', NOT))).toEqual({ kod: 0, cikti: '' });
});

test('PR denetimi: sürüme ya da CHANGELOG\'a elle dokunan PR kırmızı, notu olmayan PR uyarı alır', () => {
  const surum = prKontrol(yaz => { yaz('degisiklikler/yeni.md', NOT); yaz('js/core.js', "'use strict';\nconst APP_VERSION='1.99.0';\n"); });
  expect(surum.kod).toBe(1);
  expect(surum.cikti).toContain('APP_VERSION');
  const liste = prKontrol(yaz => { yaz('degisiklikler/yeni.md', NOT); yaz('CHANGELOG.md', '# Değişiklik listesi\n\nAçıklama.\n\n## 9.9.9 — 2026-12-30\n- Elle.\n\n## 1.10.0 — 2026-12-09\n- Eski satır.\n'); });
  expect(liste.kod).toBe(1);
  expect(liste.cikti).toContain('CHANGELOG.md');
  const notsuz = prKontrol(yaz => yaz('js/baska.js', '1;\n'));
  expect(notsuz.kod).toBe(0);
  expect(notsuz.cikti).toContain('::warning::');
});
