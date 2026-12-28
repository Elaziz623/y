'use strict';
/* Başlatma: oturum dinleyicisi ve service worker. */
/* ---------- Oturum ---------- */
renderAll();
function start(u){for(const s of SUBS)if(s.start)s.start(u.uid)}
if(auth){
  auth.onAuthStateChanged(u=>{
    user=u;ready=true;
    if(u){accUI();if(u.emailVerified||u.isAnonymous)start(u)}
    else subsStop();
    route();
  });
}else{
  ready=true;route();
  $('aErr').textContent=window.firebase?T('Bağlantı kurulamadı. İnternetini kontrol edip uygulamayı yeniden aç.'):T('Hesap servisine ulaşılamadı. İnternet bağlantını kontrol et.');
}
/* Gün değişimi: uygulama gece yarısını geçerek açık kalırsa her alt uygulamanın day(önceki, yeni) kancası çağrılır. */
let curDay=today();
function checkDay(){
  const d=today();if(d===curDay)return;
  const prev=curDay;curDay=d;
  for(const s of SUBS)if(s.day)s.day(prev,d);
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkDay()});
window.addEventListener('focus',checkDay);
setInterval(checkDay,60000);
window.addEventListener('online',stNow);window.addEventListener('offline',stNow);
/* Yeni sürüm arkadan indi (sw.js haber): sorulmaz, uygun ilk anda sayfa kendiliğinden yenilenir. Uygun an: Y açıldığından ya da 5 dakikadan
   uzun aradan dönüldüğünden beri ekrana dokunulmadı, ya da ana menüde 3 saniyedir dokunulmuyor. Yarım kalmış iş varken yenilenmez;
   o oturumda uygun an gelmezse yeni sürüm sonraki açılışta gelir. */
const GUNCEL_KEY='y-guncel',GUNCEL_ARA=300000,GUNCEL_BAK=3600000;
/* Durumu sadece bellekte olan ekranlar: kelime çalışması, yazılan not, program oluşturma, hedef soruları, haftalık menü seçenekleri, açık anımsatıcı listesi */
const GUNCEL_BEKLE=['kwcalis','notyaz','program','hedef','hafta','anliste'];
/* Başka ekrana geçince de içindeki yarım yazı duran kutular */
const GUNCEL_KUTU=['wIn','olBel','olGog','olKol','tkQI','anHI','anQI','btA','btN'];
/* İş sürerken kapalı duran düğmeler: giriş, misafirden hesaba geçiş, çıkış, hesap silme, mesaj gönderme */
const GUNCEL_IS=['aBtn','gGo','accOut','delGo','repGo'];
let guncelSurum='',guncelTik=null,guncelDokun=0,guncelDosya=false,guncelGizli=0,guncelDon=0,guncelBakti=Date.now();
const guncelYazi=new Set(); /* kullanıcının bir şey yazdığı kutular */
for(const o of ['pointerdown','keydown','wheel'])document.addEventListener(o,()=>{guncelDokun=Date.now()},{capture:true,passive:true});
document.addEventListener('input',e=>{if(e.target.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file])'))guncelYazi.add(e.target)},true);
/* Kamera ya da dosya seçici açılınca Y arkada kalır: seçilen dosya kaybolmasın */
document.addEventListener('click',e=>{if(e.target.type==='file')guncelDosya=true},true);
window.addEventListener('hashchange',()=>{guncelDosya=false});
/* Ölçüler kaydedilince kutular dolu kalır: artık yarım yazı değil */
$('olForm').addEventListener('submit',()=>{for(const id of ['olBel','olGog','olKol'])guncelYazi.delete($(id))});
const guncelDolu=e=>e.isConnected&&!!e.value&&(e.offsetParent!==null||GUNCEL_KUTU.includes(e.id));
function guncelMesgul(){
  const h=location.hash.slice(1);
  return !!(kat||fPanel||taslakBek||guncelDosya||TASLAK[h]||GUNCEL_BEKLE.includes(h)||hpBusy||GUNCEL_IS.some(id=>$(id).disabled)
    ||!$('undo').hidden||!$('restT').hidden||!$('tkToast').hidden||[...guncelYazi].some(guncelDolu));
}
function guncelle(){
  /* Öne yeni gelindiyse biraz beklenir: dokunulan bildirimin ekranı (sw.js notificationclick) sonradan gelir */
  if(!guncelSurum||!ready||Date.now()-guncelDon<3000||guncelDokun&&!($('home').classList.contains('on')&&Date.now()-guncelDokun>3000)||guncelMesgul())return;
  clearInterval(guncelTik);
  /* Yenilenince yine eski sürüm açıldıysa (ör. bozuk önbellek) döngüye girme: aynı sürüm için bir kez */
  try{if(sessionStorage.getItem(GUNCEL_KEY)===guncelSurum)return;sessionStorage.setItem(GUNCEL_KEY,guncelSurum)}catch(e){return}
  location.reload();
}
function guncelHaber(s){
  clearInterval(guncelTik);guncelSurum=s===APP_VERSION?'':s;
  if(guncelSurum){guncelTik=setInterval(guncelle,1000);guncelle()}
}
document.addEventListener('visibilitychange',()=>{
  const t=Date.now();
  if(document.hidden){guncelGizli=t;return}
  guncelDon=t;
  if(guncelGizli&&t-guncelGizli>=GUNCEL_ARA&&location.hash!=='#hesap')guncelDokun=0;
  /* Telefon Y'yi kapatmadan günlerce arkada tutabilir: dönünce de (en fazla saatte bir) yeni sürüme bakılır */
  if(t-guncelBakti>=GUNCEL_BAK&&navigator.serviceWorker){
    guncelBakti=t;
    navigator.serviceWorker.getRegistration().then(r=>{if(!r||!r.active)return;r.active.postMessage({y:'bak'});return r.update()}).catch(()=>{});
  }
});
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  /* Bildirime dokunulunca service worker hangi ekrana gidileceğini söyler; sadece bilinen ekranlara gidilir */
  navigator.serviceWorker.addEventListener('message',e=>{const m=e.data;
    if(m&&m.y==='surum'&&typeof m.surum==='string')guncelHaber(m.surum);
    if(m&&m.y==='hash'&&typeof m.hash==='string'&&subOf(m.hash))location.hash=m.hash
  });
}
/* Tarayıcının #adres ile sayfayı ortadan açmasını engelle: ekranlar her zaman en üstten başlar */
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('load',()=>setTimeout(()=>window.scrollTo(0,0),0));
/* Açılış bitti: bundan sonraki hatalar sayfayı yenilemez (hata.js hataOnar) */
hataAcilis=false;
