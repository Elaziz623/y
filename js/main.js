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
/* Yeni sürüm arkadan indi (sw.js haber): Hesap'ta "Yenile" çıkar. Kendiliğinden yenilenmez (yarım kalmış iş kaybolmasın); sonraki açılışta zaten gelir. */
$('yeniVer').addEventListener('click',()=>location.reload());
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  /* Bildirime dokunulunca service worker hangi ekrana gidileceğini söyler; sadece bilinen ekranlara gidilir */
  navigator.serviceWorker.addEventListener('message',e=>{const m=e.data;
    if(m&&m.y==='surum'&&typeof m.surum==='string')$('yeniVer').hidden=m.surum===APP_VERSION;
    if(m&&m.y==='hash'&&typeof m.hash==='string'&&subOf(m.hash))location.hash=m.hash
  });
}
/* Tarayıcının #adres ile sayfayı ortadan açmasını engelle: ekranlar her zaman en üstten başlar */
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('load',()=>setTimeout(()=>window.scrollTo(0,0),0));
/* Açılış bitti: bundan sonraki hatalar sayfayı yenilemez (hata.js hataOnar) */
hataAcilis=false;
