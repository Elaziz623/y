// Sanal Android telefondaki gerçek Chrome'da deneme. tests/kullanici/senaryo.js'in aynısı, ama dokunma, geri tuşu, uçak modu ve
// uygulamayı kapatma telefonun kendisinden gelir (adb). Bilgisayardaki denemelerin göremediği şeyler: Chrome'un kendi pencereleri
// (yazıya dokununca açılan Google araması gibi), klavyenin düğmeleri örtmesi, telefonun geri tuşu.
// Firebase burada da sahtedir (tests/kullanici/sunucu.js); gerçek hesap ve veri kullanılmaz.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { _android } = require('@playwright/test');
const { baslat } = require('../kullanici/sunucu');
const { senaryo } = require('../kullanici/senaryo');

const CIKTI = path.join(__dirname, '..', '..', 'test-results', 'telefon');
const PORT = 4180, CHROME = 'com.android.chrome';
const bekle = ms => new Promise(ok => setTimeout(ok, ms));
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 50e6 });
const kabuk = k => String(adb('shell', k)).replace(/\r/g, '').trim();

// Telefonun ekranında o an görünen her şey (Chrome'un kendi çubukları ve panelleri dahil)
function ekranDokumu() {
  let son = '';
  for (let i = 0; i < 6; i++) {
    // Önce eskisi silinir: ekran hareket ederken döküm alınamaz ama komut yine de başarılı döner, eski ekran okunmasın
    son = kabuk('rm -f /sdcard/y-ekran.xml; uiautomator dump /sdcard/y-ekran.xml 2>&1; cat /sdcard/y-ekran.xml 2>/dev/null || true');
    if (son.includes('<hierarchy')) return son;
  }
  throw new Error('Ekran dökümü alınamadı: ' + son);
}
// Chrome bazen sayfanın içini döküme hiç vermiyor (form ekrandayken de). O zaman aynı bilgi sayfanın kendisinden, Chrome'un hata
// ayıklama kapısından okunur; sadece okur, sayfayı değiştirmez. Sayfa ekranda değilse ya da kapı açık değilse null döner.
// Sayfadan ya da Chrome'dan gelen yazı günlükte tek satırda kalsın (satır başı GitHub'a komut sayılabilir)
const gunluk = m => console.log('  ' + String(m).replace(/\n|\r/g, ''));
async function sayfadan(adres, ifade) {
  let kapi = 0;
  const sor = async s => {
    const ws = new WebSocket(s.webSocketDebuggerUrl);
    let sure = 0;
    try {
      return await new Promise((ok, no) => {
        sure = setTimeout(() => no(new Error('cevap yok')), 5000);
        ws.onerror = () => no(new Error('bağlanamadı'));
        ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `document.visibilityState === 'visible' ? (${ifade}) : null` } }));
        ws.onmessage = m => { const c = JSON.parse(m.data); if (c.id === 1) ok(c.result && c.result.result ? c.result.result.value : null); };
      });
    } catch (e) { gunluk(`sekme cevap vermedi (${e.message}): ${s.url}`); return null; } // arkadaki eski sekme donmuş olabilir: sıradakine bak
    finally { clearTimeout(sure); ws.close(); }
  };
  try {
    kapi = Number(String(adb('forward', 'tcp:0', 'localabstract:chrome_devtools_remote')));
    const l = await (await fetch(`http://127.0.0.1:${kapi}/json`, { signal: AbortSignal.timeout(5000) })).json();
    for (const s of l.filter(x => x.type === 'page' && x.url.startsWith(adres) && x.webSocketDebuggerUrl)) { const v = await sor(s); if (v) return v; }
  } catch (e) { gunluk('sayfadan okunamadı: ' + e.message); }
  finally { if (kapi) try { adb('forward', '--remove', 'tcp:' + kapi); } catch (e) { /* kapı zaten kapalı */ } }
  return null;
}
const kimlikler = x => [...new Set([...x.matchAll(/resource-id="([^"]+)"/g)].map(m => m[1]).filter(k => k.startsWith(CHROME)))];

// "Dokunarak ara" paneli ekran dökümünde görünmez (Chrome onu kendisi çizer). Bu yüzden ekranın sol altına, panelin Google
// simgesinin geldiği yere bakılır. Sayfa düz Chrome'da, Playwright'sız açılır; yazının yeri dökümden bulunur.
function simgeYeri() {
  const b = adb('exec-out', 'screencap'), en = b.readUInt32LE(0), boy = b.readUInt32LE(4), bas = b.length - en * boy * 4, satir = [];
  for (let y = Math.floor(boy * 0.92); y < boy * 0.96; y++) satir.push(b.subarray(bas + (y * en + Math.floor(en * 0.03)) * 4, bas + (y * en + Math.floor(en * 0.13)) * 4));
  return Buffer.concat(satir);
}
// Yerin en az onda dokuzu aynı mı (panel çizilirken bir iki nokta farklı olabilir)
const benzer = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) n++; return a.length === b.length && n > a.length / 4 * 0.9; };
// panel: açık panelin görünüşü (kontrol sayfasından). Verilirse panel çıktı mı diye 6 saniye bakılır.
async function yaziyaDokun(url, yazi, panel) {
  let k = null;
  for (let tur = 0; tur < 4 && !k; tur++) {
    if (tur) kabuk('am force-stop ' + CHROME); // Chrome bazen sayfadaki yazıları döküme vermiyor: kapatıp yeniden aç
    kabuk(`am start -a android.intent.action.VIEW -d '${url}' ${CHROME}`);
    for (let i = 0, basilan = 0; i < 6 && !k; i++) {
      await bekle(2000);
      const x = ekranDokumu();
      k = x.match(new RegExp(`text="[^"]*${yazi}[^"]*"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`));
      if (!k && basilan < 8 && chromePenceresi(x)) { basilan++; i = -1; } // ilk açılış ekranı geçildi: süre baştan
    }
  }
  if (!k) throw new Error(`"${yazi}" yazısı ekranda bulunamadı`);
  const [a, b, c, d] = k.slice(1).map(Number);
  // Açılış geçişi bitsin: aynı yer üst üste aynı kalana kadar bekle
  let once = simgeYeri();
  for (let i = 0, ayni = 0; i < 15 && ayni < 2; i++) { await bekle(1000); const y = simgeYeri(); ayni = y.equals(once) ? ayni + 1 : 0; once = y; }
  kabuk(`input tap ${Math.round(a + (c - a) / 4)} ${Math.min((b + d) >> 1, b + 40)}`);
  await bekle(3000);
  let sonra = simgeYeri(), acildi = !!panel && benzer(sonra, panel);
  for (let i = 0; i < 3 && panel && !acildi; i++) { await bekle(1000); sonra = simgeYeri(); acildi = benzer(sonra, panel); }
  return { once, sonra, acildi };
}

// Chrome'un ilk açılış ekranları (hesapsız devam et…) kullanıcı gibi geçilir. Geçilmezse "dokunarak ara" gibi özellikler kapalı kalır.
// Sayfa beklenen her yerde bakılır: Chrome bu ekranı bir kez geçildikten sonra yeniden gösterebiliyor.
const ILK = /signin_fre_dismiss_button|terms_accept|negative_button|button_secondary|ack_button|more_button/;
// Ekranda Chrome'un böyle bir penceresi varsa düğmesine basar
function chromePenceresi(x) {
  const dugme = [...x.matchAll(/<node [^>]*>/g)].map(m => m[0]).find(n => ILK.test((n.match(/resource-id="([^"]*)"/) || [])[1]) && /clickable="true"/.test(n));
  if (!dugme) return false;
  const [a, b, c, d] = dugme.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number);
  console.log('  Chrome penceresi: ' + dugme.match(/resource-id="([^"]*)"/)[1]);
  kabuk(`input tap ${(a + c) >> 1} ${(b + d) >> 1}`);
  return true;
}

// Yarım kalan form: yeni etkinliğe yazılır, başka uygulamaya geçilir, dönülür. Önce Chrome arkada açık kalır, sonra telefon onu
// yer açmak için kapatmış gibi süreci öldürülür (am kill: sadece arkadaki uygulamayı kapatır). İkisinde de yazılan durmalı.
async function yarimForm(url, foto) {
  const YAZI = 'Disci-randevusu';
  // Başlık alanı: sayfadaki ilk yazı kutusu (Chrome sayfadaki kimlikleri dökümde her zaman vermiyor; adres çubuğu sayılmaz)
  const alan = x => [...x.matchAll(/<node [^>]*>/g)].map(m => m[0]).find(n => n.includes('class="android.widget.EditText"') && !n.includes(`resource-id="${CHROME}`));
  const surec = () => kabuk(`pidof ${CHROME} || true`);
  const one = () => kabuk(`am start -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ${CHROME}/com.google.android.apps.chrome.Main`);
  const adres = new URL(url).origin;
  // Chrome bazen sayfadaki yazıları döküme vermiyor: alan yoksa sayfaya sorulur; o da olmazsa Chrome arkaya alınıp yeniden öne getirilir
  // (kapatılmaz, taslak kaybı gizlenmesin)
  const yaziSayfadan = () => sayfadan(adres, '(e => e && e.checkVisibility() && `sayfadan: text="${e.value}"`)(document.getElementById("tkN"))');
  // Alanın yeri: sayfa Chrome'un üst çubuğunun altında başlar
  const yerSayfadan = async x => {
    const cubuk = [...x.matchAll(/<node [^>]*>/g)].map(m => m[0]).filter(n => new RegExp(`resource-id="${CHROME}:id/(toolbar|control_container)"`).test(n)).map(n => Number(n.match(/\]\[\d+,(\d+)\]/)[1]));
    const k = cubuk.length && await sayfadan(adres, '(e => e && e.checkVisibility() && (r => [r.left, r.top, r.right, r.bottom].map(v => Math.round(v * devicePixelRatio)))(e.getBoundingClientRect()))(document.getElementById("tkN"))');
    if (!k) return null;
    const ust = Math.max(...cubuk);
    return `bounds="[${k[0]},${k[1] + ust}][${k[2]},${k[3] + ust}]"`;
  };
  const bul = async uygun => {
    let n;
    for (let i = 0; i < 20; i++) {
      const x = ekranDokumu();
      n = alan(x);
      if (n && uygun(n)) return n;
      const pencere = !n && chromePenceresi(x);
      if (!n && !pencere && i > 1) {
        n = await yaziSayfadan();
        if (n) gunluk('form dökümde yok, ' + n);
        if (n && uygun(n)) return n;
      }
      if (!n && !pencere && i % 5 === 4) { kabuk('input keyevent KEYCODE_HOME'); await bekle(1000); one(); }
      await bekle(2000);
    }
    throw new Error('Yarım kalan form: ' + (n ? 'başlık alanında yazılan yok: ' + n : 'etkinlik formu ekranda değil'));
  };
  const yazili = n => n.includes(`text="${YAZI}"`);
  let form = null;
  for (let tur = 0; tur < 4 && !form; tur++) {
    if (tur) kabuk('am force-stop ' + CHROME); // henüz bir şey yazılmadı
    kabuk(`am start -a android.intent.action.VIEW -d '${url}' ${CHROME}`);
    for (let i = 0; i < 6 && !form; i++) {
      await bekle(2000);
      const x = ekranDokumu();
      form = alan(x);
      if (form) { gunluk(`başlık alanı ${form.match(/bounds="[^"]*"/)[0]}, sayfadan ${await yerSayfadan(x)}`); break; } // yedek yol her denemede sınanır
      if (chromePenceresi(x) || i < 5) continue;
      form = await yerSayfadan(x);
      if (form) gunluk('form dökümde yok, yeri sayfadan: ' + form);
    }
  }
  if (!form) throw new Error('Yarım kalan form: başlık alanı dökümde yok: ' + [...new Set([...ekranDokumu().matchAll(/class="([^"]+)"/g)].map(m => m[1]))].join(', '));
  const [a, b, c, d] = form.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number);
  await bekle(2000);
  kabuk(`input tap ${(a + c) >> 1} ${(b + d) >> 1}`);
  await bekle(2000);
  kabuk(`input text ${YAZI}`);
  await bul(yazili);
  gunluk('sayfadan okununca: ' + await yaziSayfadan());
  const ilk = surec();
  for (const kapat of [false, true]) {
    kabuk('input keyevent KEYCODE_HOME; am start -a android.settings.SETTINGS');
    await bekle(5000);
    if (kapat) {
      for (let i = 0; i < 15 && surec(); i++) { kabuk('am kill ' + CHROME); await bekle(2000); }
      if (surec()) throw new Error('Chrome arkada kapatılamadı: denetim çalışmıyor');
    }
    one();
    await bul(yazili);
    if (!kapat && surec() !== ilk) console.log('  Chrome arkada kendiliğinden kapanmış');
    foto('yarım form ' + (kapat ? 'Chrome kapanınca' : 'başka uygulamadan dönünce'));
    console.log(`✓ Yarım kalan etkinlik ${kapat ? 'telefon Chrome\'u arkada kapatınca' : 'başka uygulamadan dönünce'} duruyor`);
  }
}

// Hatadaki ekran: calistir.sh bunu günlüğe de yazar (iş ekindeki görüntüler her yerden indirilemiyor)
const hataFoto = () => { const f = path.join(CIKTI, 'hata.png'); try { fs.writeFileSync(f, adb('exec-out', 'screencap', '-p'), { flag: 'wx' }); } catch (e) { /* ilk hatanın resmi kalır */ } };

async function main() {
  fs.mkdirSync(CIKTI, { recursive: true });
  const site = await baslat(PORT, { saklar: true }), hata = [];
  adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
  kabuk('settings put system screen_off_timeout 1800000; svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard; am set-debug-app --persistent ' + CHROME);
  const [cihaz] = await _android.devices();
  if (!cihaz) throw new Error('Bağlı telefon yok (adb devices)');
  console.log(`Telefon: ${cihaz.model()}, Android ${kabuk('getprop ro.build.version.release')}, Chrome ${kabuk(`dumpsys package ${CHROME} | grep -m1 versionName`).replace('versionName=', '')}`);

  kabuk(`pm grant ${CHROME} android.permission.POST_NOTIFICATIONS`); // Chrome'un kendi bildirim sorusu araya girmesin
  let no = 0, taban = null, adimAdi = 'açılış';
  const foto = ad => { fs.writeFileSync(path.join(CIKTI, `${String(++no).padStart(2, '0')}-${ad.replace(/[^\p{L}\d]+/gu, '-')}.png`), adb('exec-out', 'screencap', '-p')); };
  const izle = p => {
    p.on('pageerror', e => hata.push(String(e.stack || e)));
    p.on('console', m => {
      // İnmesi yarıda kalan dosyalar (internet kesilince, sayfa kapanınca) hata sayılmaz
      if (m.type() !== 'error' || /Failed to load resource|icon from the Manifest.*Download error/.test(m.text())) return;
      hata.push(`[${adimAdi}] ${m.text()}`);
    });
    p.on('dialog', d => { hata.push('pencere açıldı: ' + d.message()); d.dismiss(); });
  };
  const ac = async url => {
    const c = await cihaz.launchBrowser({ hasTouch: true, serviceWorkers: 'allow' });
    // Chrome önceki sekmeyi geri getirebilir: ekranda olan kalsın, dokunmalar başka sekmeye gitmesin
    const p = await c.newPage();
    for (const eski of c.pages()) if (eski !== p) await eski.close();
    await p.bringToFront();
    p.setDefaultTimeout(30000);
    izle(p);
    // Bir yazı kutusu en son ne zaman seçildi (yer) ve son dokunma nereye gitti (hata günlüğü)
    await p.addInitScript(() => {
      window.addEventListener('focusin', () => { window.__odak = performance.now(); }, true);
      window.addEventListener('pointerdown', e => { window.__son = `${Math.round(e.clientX)},${Math.round(e.clientY)} ${e.target.outerHTML.slice(0, 80)}`; }, true);
    });
    await p.goto(url);
    return p;
  };
  // Sayfadaki noktayı telefon ekranındaki noktaya çevirir. Adres çubuğu kaydırınca gizlenir ama sayfanın altı hep aynı yerde kalır:
  // alt kenar bir kez, bilinen bir noktaya dokunup sayfanın nereyi gördüğüne bakarak ölçülür.
  const olc = async p => {
    const [en, boy] = kabuk('wm size').match(/(\d+)x(\d+)/).slice(1).map(Number);
    await p.evaluate(() => { window.__nokta = null; window.addEventListener('pointerdown', e => { window.__nokta = [e.clientY, innerHeight, devicePixelRatio, e.screenY, screen.height]; e.stopPropagation(); }, { capture: true, once: true }); });
    const y = Math.round(boy * 0.6);
    // Sayfa yeni açıldığında ilk dokunma kaybolabiliyor: birkaç kez dene
    let nokta = null;
    for (let i = 0; i < 10 && !nokta; i++) {
      kabuk(`input tap ${Math.round(en * 0.01) + 1} ${y}`);
      await bekle(1500);
      nokta = await p.evaluate(() => window.__nokta);
    }
    if (!nokta) throw new Error('Dokunma sayfaya ulaşmıyor');
    const [cy, ih, dpr, sy, sh] = nokta;
    taban = y + (ih - cy) * dpr;
    // js/acilis.js açılış logosunu buna göre ortalar: screenY ve screen.height üst çubuktan başlayan bütün ekrana göredir
    gunluk(`dokunulan yer ${y}, sayfaya göre ${Math.round(sy * dpr)}; ekranın boyu ${boy}, sayfaya göre ${Math.round(sh * dpr)}`);
    if (Math.abs(sy * dpr - y) > 4 || Math.abs(sh * dpr - boy) > 4) throw new Error('screenY ya da screen.height bütün ekrana göre değil: açılış logosu ortalanamaz (js/acilis.js)');
  };
  const klavye = () => /mInputShown=true/.test(kabuk('dumpsys input_method | grep mInputShown || true'));
  const nokta = async (p, x, y) => {
    // Klavye açılınca Chrome görünen kısmı kaydırır (offsetTop); sayfanın ölçüleri kaymaz
    const [ih, dpr, kay] = await p.evaluate(() => [innerHeight, devicePixelRatio, visualViewport.offsetTop]);
    return `${Math.round(x * dpr)} ${Math.round(taban - (ih - y + kay) * dpr)}`;
  };
  const noktaya = async (p, x, y) => kabuk('input tap ' + await nokta(p, x, y));

  // Yazıya dokununca Chrome'un Google araması açılmamalı (1.147.1). Denetimin işe yaradığı da görülür: panel boş bir sayfada ve
  // yazıları seçilebilir bırakılmış Y'de açılmalı, yayındaki Y'de açılmamalı.
  kabuk('rm -f /data/local/tmp/chrome-command-line');
  const HESAP = 'tests/telefon/oturum.html', POSTA = 'deneme@test.com';
  const kontrol = await yaziyaDokun(site.url + 'tests/telefon/kontrol.html', 'Sarajevo');
  foto('arama kontrol sayfası');
  if (benzer(kontrol.once, kontrol.sonra)) throw new Error('Kontrol sayfasında Google araması çıkmadı: denetim çalışmıyor');
  const eskiSite = await baslat(PORT + 1, { secilebilir: true, saklar: true });
  adb('reverse', `tcp:${PORT + 1}`, `tcp:${PORT + 1}`);
  for (const [ad, url, yazi, acilmali] of [
    ['yazıları seçilebilir Y, Hesap e-postası', eskiSite.url + HESAP, POSTA, true],
    ['Y, giriş yazısı', site.url, 'tek uygulamada', false],
    ['Y, Hesap e-postası', site.url + HESAP, POSTA, false]
  ]) {
    const { acildi } = await yaziyaDokun(url, yazi, kontrol.sonra);
    foto('arama ' + ad);
    if (acildi !== acilmali) throw new Error(`${ad}: Google araması ${acildi ? 'açıldı' : 'açılmadı (denetim çalışmıyor)'}`);
    console.log(`✓ ${ad}: Google araması ${acildi ? 'açılıyor (beklenen)' : 'açılmıyor'}`);
  }
  eskiSite.kapat();
  await yarimForm(site.url + HESAP + '#etkinlik', foto);

  // Öğenin ortası: görünür, durmuş ve üstü örtülü değilse. Playwright'ın kendi denetimi klavye açıkken şaşırıyor (görünen kısım
  // kayınca yerleri yanlış hesaplıyor), bu yüzden sayfanın içinden bakılır.
  // Klavye açılırken Chrome sayfayı yazı kutusuna geri kaydırır: tam o sırada ölçülen yere dokunulursa dokunma boşa gider. Bu yüzden
  // telefonun klavyesi ile sayfanın görünen boyu birbirini tutana kadar beklenir; kutu yeni seçildiyse klavyenin açılması da beklenir.
  // Ekran açılınca core.js route() sonraki karede bir kez daha en üste kaydırır; telefon yavaşken o kare 250 ms'den geç gelebiliyor ve
  // iki ölçüm de ondan önceye denk geliyordu (dokunma 58 px yukarıdaki kutuya gitti). Bu yüzden ölçmeden önce bir kare beklenir.
  const YAZI = 'textarea,input:not([type]),' + ['text', 'search', 'email', 'password', 'number', 'tel', 'url'].map(x => `input[type=${x}]`).join();
  const yer = async sel => {
    const l = t.page.locator(sel);
    await l.waitFor();
    let son = '', neden = '', uyum = Date.now() + 6000, kapatti = false;
    for (const bit = Date.now() + 30000; Date.now() < bit; await bekle(250)) {
      const acik = klavye();
      const k = await l.evaluate(async (e, yazi) => {
        await Promise.race([new Promise(r => requestAnimationFrame(r)), new Promise(r => setTimeout(r, 5000))]);
        const orta = () => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.bottom]; };
        if (orta()[1] < 0 || orta()[2] > innerHeight) e.scrollIntoView({ block: 'center' });
        const [x, y, alt] = orta(), u = document.elementFromPoint(x, y), v = visualViewport;
        const ust = u && !e.contains(u) && !u.contains(e) ? u.outerHTML.slice(0, 80) : u ? '' : 'ekran dışında';
        if (ust) e.scrollIntoView({ block: 'center' }); // alttaki sabit çubuğun altında kalmış olabilir: kullanıcı kaydırır
        return {
          x, y, ust, disarida: y < v.offsetTop || alt > v.offsetTop + v.height, kapali: e.disabled, kay: v.offsetTop, dar: v.height < innerHeight - 100,
          yeni: !!document.activeElement && document.activeElement.matches(yazi) && performance.now() - window.__odak < 5000
        };
      }, YAZI);
      if (acik !== k.dar || k.yeni && !acik && !kapatti) {
        if (Date.now() < uyum) { son = ''; continue; }
        if (uyum) gunluk(`${sel}: klavye ${acik ? 'açık' : 'kapalı'}, sayfa ${k.dar ? 'dar' : 'tam boy'}; daha fazla beklenmedi`);
        uyum = 0;
      }
      if (k.disarida && acik) { kabuk('input keyevent KEYCODE_BACK'); kapatti = true; uyum = Date.now() + 6000; await bekle(800); continue; } // klavye örtüyor: önce onu kapatır
      neden = k.ust || (k.kapali ? 'basılamaz durumda' : 'yerinde durmuyor');
      const simdi = [k.x, k.y, k.kay].join();
      if (!k.ust && !k.kapali && son === simdi) return [k.x, k.y];
      son = simdi;
    }
    throw new Error(`${sel} öğesine dokunulamıyor: ${neden}`);
  };
  const t = {
    page: await ac(site.url),
    // Klavye açıksa ilk geri tuşu sadece onu kapatır; kullanıcı bir kez daha basar
    geri: async () => {
      if (klavye()) { kabuk('input keyevent KEYCODE_BACK'); await bekle(600); }
      await t.page.evaluate(() => { window.__gezinme = 0; navigation.addEventListener('navigate', () => window.__gezinme++, { once: true }); });
      for (let i = 0; i < 3; i++) {
        kabuk('input keyevent KEYCODE_BACK');
        for (let j = 0; j < 12; j++) { await bekle(250); if (await t.page.evaluate(() => window.__gezinme)) { await bekle(500); return; } }
        // Tuş sayfaya hiç ulaşmadıysa Chrome'un kendi penceresi (ipucu balonu gibi) yutmuştur; uygulamanın yuttuğu geri dönüş burada görünür
        console.log('  geri tuşunu Chrome yuttu, yeniden');
      }
      throw new Error('Geri tuşu çalışmıyor');
    },
    internet: async acik => {
      site.kapali = !acik;
      kabuk('cmd connectivity airplane-mode ' + (acik ? 'disable' : 'enable'));
      await t.page.waitForFunction(a => navigator.onLine === a, acik, { timeout: 60000 });
    },
    // Ana ekrana dön, telefon uygulamayı kapatsın, simgeden yeniden aç
    kapatAc: async () => {
      kabuk('input keyevent KEYCODE_HOME');
      // Playwright sayfayı hep görünür saydırır; Chrome'un arkaya geçerken sayfaya verdiği haber elle verilir
      await t.page.evaluate(() => {
        for (const [k, v] of [['hidden', true], ['visibilityState', 'hidden']]) Object.defineProperty(document, k, { value: v, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await bekle(1000);
      t.page = await ac(site.url);
    },
    dokun: async sel => { const [x, y] = await yer(sel); await noktaya(t.page, x, y); },
    // Aynı yere üst üste iki dokunma; aradaki süre yazılır (parmakla 100–300 ms)
    ciftDokun: async sel => {
      const [x, y] = await yer(sel), n = await nokta(t.page, x, y);
      await t.page.evaluate(() => { if (!window.__tik) window.addEventListener('pointerdown', e => window.__tik.push(Math.round(e.timeStamp)), true); window.__tik = []; });
      kabuk(`(sleep 0.15; input tap ${n}) & input tap ${n}; wait`);
      await bekle(1500);
      const tik = await t.page.evaluate(() => window.__tik), ara = tik[1] - tik[0];
      if (tik.length !== 2) throw new Error(`Çift dokunma telefona ${tik.length} dokunma olarak ulaştı`);
      console.log(`  çift dokunma: ${ara} ms${ara > 400 ? ' (UYARI: telefon yavaş, çift dokunma sayılmaz)' : ''}`);
    },
    adim: async (ad, is) => {
      const bas = Date.now();
      adimAdi = ad;
      try { await is(); } catch (e) { foto('HATA ' + ad); hataFoto(); console.log('  adres: ' + await t.page.evaluate(() => location.href + ' ' + innerWidth + 'x' + innerHeight + ' ' + new Date()).catch(String)); gunluk('son dokunma: ' + await t.page.evaluate(() => window.__son).catch(String)); console.log(`✘ ${ad}: ${e.message}`); throw e; }
      const on = kabuk('dumpsys window | grep -m1 mCurrentFocus');
      if (!on.includes(CHROME)) throw new Error(`${ad}: Chrome önde değil (${on})`);
      foto(ad);
      console.log(`✓ ${ad} (${Math.round((Date.now() - bas) / 1000)} sn)`);
    }
  };
  // Yukarıdaki oturumu sil: deneme hesabı olmayan biri gibi başlasın
  site.depo.clear();
  await t.page.reload();
  await olc(t.page);

  // Kayıtlar "bugün"e yazılıyor: deneme gece yarısını geçerse son adımlar onları bulamaz (saat dilimini calistir.sh ayarlar)
  const [saat, kalan] = await t.page.evaluate(() => { const d = new Date(); return [String(d), 1440 - d.getHours() * 60 - d.getMinutes()]; });
  console.log(`Telefonun saati: ${saat}`);
  if (kalan < 20) console.log('  UYARI: gece yarısına 20 dakikadan az var, deneme günü geçebilir');
  await senaryo(t);
  if (hata.length) throw new Error('JavaScript hatası:\n' + hata.join('\n'));
  console.log('Sanal telefonda bütün adımlar geçti.');
}
main().then(() => process.exit(0), e => { hataFoto(); try { console.log(kabuk('dumpsys window | grep mCurrentFocus'), kimlikler(ekranDokumu()).join(', ')); } catch (h) { /* sadece bilgi */ } console.error(e.stack || e); process.exit(1); });
