// Otomatik kod incelemesi (ESLint): npm run lint (npm test de önce bunu çalıştırır, CI'da her PR'da çalışır).
// Uygulama dosyaları modül değil, sırayla yüklenen klasik <script>'ler; üst düzey const/let/function'lar dosyalar
// arasında ortak. ESLint dosyaları tek tek okuduğu için bu ortak adlar index.html'deki sırayla tüm dosyalardan
// toplanıp "global" olarak verilir. Böylece yazım hatası olan ya da hiç tanımlanmamış bir ad (no-undef) yakalanır.
const fs = require('fs');
const js = require('@eslint/js');
const globals = require('globals');
const espree = require('espree');

// index.html'deki yerel script'ler (yükleme sırasıyla)
const APP = [...fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([^"#:]+\.js)"/g)].map(m => m[1]);

// Bir dosyanın üst düzeyde tanımladığı adlar
function topNames(file) {
  const ast = espree.parse(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' });
  const out = [];
  const pat = p => {
    if (!p) return;
    if (p.type === 'Identifier') out.push(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach(x => pat(x.value || x.argument));
    else if (p.type === 'ArrayPattern') p.elements.forEach(pat);
    else if (p.type === 'AssignmentPattern') pat(p.left);
    else if (p.type === 'RestElement') pat(p.argument);
  };
  for (const n of ast.body) {
    if (n.type === 'VariableDeclaration') n.declarations.forEach(d => pat(d.id));
    else if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) out.push(n.id.name);
  }
  return out;
}
const shared = {};
for (const f of APP) for (const n of topNames(f)) shared[n] = 'writable';

module.exports = [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'apps/takvim/leaflet/', 'tests/kurallar/node_modules/'] },
  js.configs.recommended,
  {
    // Uygulama (tarayıcı, klasik script)
    files: ['js/**/*.js', 'apps/**/*.js'],
    languageOptions: {
      // Eski telefonlar (Android 10, güncellenmemiş Chrome) için en fazla ES2020 sözdizimi
      ecmaVersion: 2020,
      sourceType: 'script',
      globals: { ...globals.browser, ...shared, firebase: 'readonly', L: 'readonly' }
    },
    rules: {
      // Dosyalar arası ortak adlar bir dosyada tanımlanıp başka dosyada kullanılır: "kullanılmıyor" demesin
      // Eski Chrome'da olmayan yeni JavaScript işlevleri: kullanılırsa uygulama o telefonlarda hata verir
      'no-restricted-globals': ['error', { name: 'structuredClone', message: "Eski Chrome'da yok; JSON.parse(JSON.stringify(...)) kullan." }],
      'no-restricted-properties': ['error',
        ...['at', 'replaceAll', 'hasOwn', 'findLast', 'findLastIndex', 'toSorted', 'toReversed', 'toSpliced', 'groupBy']
          .map(property => ({ property, message: "Eski Chrome'da (Android 10) olmayabilir; eski yöntemle yaz." }))],
      'no-unused-vars': 'off',
      // Bilerek boş bırakılan catch blokları (ör. localStorage yoksa) çok; uyarmasın
      'no-empty': ['error', { allowEmptyCatch: true }],
      // Ortak adlar zaten global listesinde; aynı dosyada tanımlanması "yeniden tanımlama" sayılmasın
      'no-redeclare': ['error', { builtinGlobals: false }]
    }
  },
  {
    files: ['sw.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.serviceworker } }
  },
  {
    // Testler, betikler ve ayar dosyaları (Node)
    files: ['tests/**/*.js', 'tests/**/*.mjs', 'scripts/**/*.js', '*.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      // page.evaluate içindeki kod tarayıcıda çalışır ve uygulamanın ortak adlarını kullanır
      globals: { ...globals.node, ...globals.browser, ...shared, firebase: 'readonly' }
    },
    rules: { 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }], 'no-empty': ['error', { allowEmptyCatch: true }] }
  },
  { files: ['tests/**/*.mjs', 'tests/stubs/*.js'], languageOptions: { sourceType: 'module' } }
];
