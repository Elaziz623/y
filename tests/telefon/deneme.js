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
const kimlikler = x => [...new Set([...x.matchAll(/resource-id="([^"]+)"/g)].map(m => m[1]).filter(k => k.startsWith(CHROME)))];
const ARAMA = /contextual_search|overlay_panel|touch_to_search/i;
const aramaPaneli = () => { const x = ekranDokumu(); return kimlikler(x).filter(k => ARAMA.test(k)); };

// Chrome'un ilk açılış ekranlarını (hesapsız devam et…) kullanıcı gibi geçer. Geçilmezse "dokunarak ara" gibi özellikler kapalı kalır.
const ILK = /signin_fre_dismiss_button|terms_accept|negative_button|button_secondary|ack_button|more_button/;
async function ilkAcilis() {
  kabuk(`am start -n ${CHROME}/com.google.android.apps.chrome.Main`);
  for (let i = 0; i < 12; i++) {
    await bekle(3000);
    const x = ekranDokumu(), dugme = [...x.matchAll(/<node [^>]*>/g)].map(m => m[0]).find(n => ILK.test((n.match(/resource-id="([^"]*)"/) || [])[1]) && /clickable="true"/.test(n));
    if (!dugme) { if (/id\/(toolbar|search_box)/.test(x)) return; console.log('  ilk açılış: ' + kimlikler(x).join(', ')); continue; }
    const [a, b, c, d] = dugme.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number);
    console.log('  ilk açılış düğmesi: ' + dugme.match(/resource-id="([^"]*)"/)[1]);
    kabuk(`input tap ${(a + c) >> 1} ${(b + d) >> 1}`);
  }
  console.log('  UYARI: Chrome ilk açılış ekranları geçilemedi');
  gunluge();
}

// Ekranı günlüğe yazar (iş ekindeki görüntüler her yerden indirilemiyor): satır satır base64 png
function gunluge() {
  const b = adb('exec-out', 'screencap', '-p').toString('base64');
  for (let i = 0; i < b.length; i += 8000) console.log('PNG ' + b.slice(i, i + 8000));
}

async function main() {
  fs.mkdirSync(CIKTI, { recursive: true });
  const site = await baslat(PORT), hata = [];
  adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
  kabuk('settings put system screen_off_timeout 1800000; svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard; am set-debug-app --persistent ' + CHROME);
  const [cihaz] = await _android.devices();
  if (!cihaz) throw new Error('Bağlı telefon yok (adb devices)');
  console.log(`Telefon: ${cihaz.model()}, Android ${kabuk('getprop ro.build.version.release')}, Chrome ${kabuk(`dumpsys package ${CHROME} | grep -m1 versionName`).replace('versionName=', '')}`);

  await ilkAcilis();
  let no = 0, taban = null;
  const foto = ad => { fs.writeFileSync(path.join(CIKTI, `${String(++no).padStart(2, '0')}-${ad.replace(/[^\p{L}\d]+/gu, '-')}.png`), adb('exec-out', 'screencap', '-p')); };
  const izle = p => {
    p.on('pageerror', e => hata.push(String(e.stack || e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) hata.push(m.text()); });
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
    await p.goto(url);
    return p;
  };
  // Sayfadaki noktayı telefon ekranındaki noktaya çevirir. Adres çubuğu kaydırınca gizlenir ama sayfanın altı hep aynı yerde kalır:
  // alt kenar bir kez, bilinen bir noktaya dokunup sayfanın nereyi gördüğüne bakarak ölçülür.
  const olc = async p => {
    const [en, boy] = kabuk('wm size').match(/(\d+)x(\d+)/).slice(1).map(Number);
    await p.evaluate(() => { window.__nokta = null; window.addEventListener('pointerdown', e => { window.__nokta = [e.clientY, innerHeight, devicePixelRatio]; e.stopPropagation(); }, { capture: true, once: true }); });
    const y = Math.round(boy * 0.6);
    // Sayfa yeni açıldığında ilk dokunma kaybolabiliyor: birkaç kez dene
    let nokta = null;
    for (let i = 0; i < 10 && !nokta; i++) {
      kabuk(`input tap ${Math.round(en * 0.01) + 1} ${y}`);
      await bekle(1500);
      nokta = await p.evaluate(() => window.__nokta);
    }
    if (!nokta) throw new Error('Dokunma sayfaya ulaşmıyor');
    const [cy, ih, dpr] = nokta;
    taban = y + (ih - cy) * dpr;
  };
  const klavye = () => /mInputShown=true/.test(kabuk('dumpsys input_method | grep mInputShown || true'));
  const noktaya = async (p, x, y) => {
    // Klavye açılınca Chrome görünen kısmı kaydırır (offsetTop); sayfanın ölçüleri kaymaz
    const [ih, dpr, kay] = await p.evaluate(() => [innerHeight, devicePixelRatio, visualViewport.offsetTop]);
    kabuk(`input tap ${Math.round(x * dpr)} ${Math.round(taban - (ih - y + kay) * dpr)}`);
  };

  const t = {
    page: await ac(site.url),
    // Klavye açıksa ilk geri tuşu sadece onu kapatır; kullanıcı bir kez daha basar
    geri: async () => { if (klavye()) { kabuk('input keyevent KEYCODE_BACK'); await bekle(600); } kabuk('input keyevent KEYCODE_BACK'); await bekle(500); },
    internet: async acik => {
      site.kapali = !acik;
      kabuk('cmd connectivity airplane-mode ' + (acik ? 'disable' : 'enable'));
      await t.page.waitForFunction(a => navigator.onLine === a, acik, { timeout: 60000 });
    },
    // Ana ekrana dön, telefon uygulamayı kapatsın, simgeden yeniden aç
    kapatAc: async () => {
      kabuk('input keyevent KEYCODE_HOME');
      await bekle(2000);
      t.page = await ac(site.url);
    },
    dokun: async sel => {
      const l = t.page.locator(sel);
      await l.tap({ trial: true }); // görünür, sabit ve üstü örtülü değil
      let k = await l.boundingBox();
      if (klavye() && k.y + k.height > await t.page.evaluate(() => visualViewport.offsetTop + visualViewport.height)) {
        kabuk('input keyevent KEYCODE_BACK'); // klavye düğmeyi örtüyor: kullanıcı önce onu kapatır
        await bekle(800);
        await l.tap({ trial: true });
        k = await l.boundingBox();
      }
      await noktaya(t.page, k.x + k.width / 2, k.y + k.height / 2);
    },
    adim: async (ad, is) => {
      const bas = Date.now();
      try { await is(); } catch (e) { foto('HATA ' + ad); console.log('  adres: ' + await t.page.evaluate(() => location.href + ' ' + innerWidth + 'x' + innerHeight + ' ' + new Date()).catch(String)); gunluge(); console.log(`✘ ${ad}: ${e.message}`); throw e; }
      const on = kabuk('dumpsys window | grep -m1 mCurrentFocus');
      if (!on.includes(CHROME)) throw new Error(`${ad}: Chrome önde değil (${on})`);
      const panel = aramaPaneli();
      foto(ad);
      if (panel.length) throw new Error(`${ad}: Google araması açıldı (${panel.join(', ')})`);
      console.log(`✓ ${ad} (${Math.round((Date.now() - bas) / 1000)} sn)`);
    }
  };
  await olc(t.page);

  // Yazıya dokununca Chrome'un Google araması açılmamalı. Önce seçilebilir yazısı olan boş bir sayfada panelin çıktığı görülür:
  // orada da çıkmıyorsa bu telefonda özellik kapalıdır ve bu denetim bir şey kanıtlamaz (yazılır).
  await t.adim('yazıya dokununca Google araması açılmıyor', async () => {
    const yazi = async sel => { const k = await t.page.locator(sel).first().boundingBox(); await noktaya(t.page, k.x + Math.min(40, k.width / 3), k.y + Math.min(12, k.height / 2)); await bekle(2500); };
    await t.page.goto(site.url + 'tests/telefon/kontrol.html');
    await yazi('p');
    const x = ekranDokumu(), panel = kimlikler(x).filter(k => ARAMA.test(k));
    foto('kontrol sayfası');
    console.log(panel.length ? '  Kontrol sayfasında arama paneli çıktı: ' + panel.join(', ') : '  UYARI: bu telefonda "dokunarak ara" çıkmadı, denetim bir şey kanıtlamaz. Görünenler: ' + kimlikler(x).join(', '));
    await t.page.goto(site.url);
    await t.page.locator('#auth').waitFor();
    for (const sel of ['#auth .ahero p', '#auth .card p.mute:not(:empty)']) {
      await yazi(sel);
      const p = aramaPaneli();
      if (p.length) throw new Error(sel + ' yazısına dokununca Google araması açıldı');
    }
  });

  await senaryo(t);
  if (hata.length) throw new Error('JavaScript hatası:\n' + hata.join('\n'));
  console.log('Sanal telefonda bütün adımlar geçti.');
}
main().then(() => process.exit(0), e => { gunluge(); try { console.log(kabuk('dumpsys window | grep mCurrentFocus'), kimlikler(ekranDokumu()).join(', ')); } catch (h) { /* sadece bilgi */ } console.error(e.stack || e); process.exit(1); });
