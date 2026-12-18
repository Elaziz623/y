'use strict';
/* Uygulama içi hata kaydı: telefonda yakalanmayan bir JavaScript hatası olursa sessizce kaydedilir ve en fazla
   saatte bir Firestore'a (errors/{uid}_{saat}) gönderilir; köprü bunları y-data/hatalar/ altına toplar ve siler.
   Kişisel veri gönderilmez: mesajdaki tırnak içi metinler, e-postalar ve uzun sayılar silinir, yığından sadece
   bu sitenin dosya:satır bilgileri kalır. Kullanıcı bir şey görmez. Kapatmak için: localStorage y-hata-kapali=1.
   core.js'ten ÖNCE yüklenir (açılıştaki hatalar da yakalansın); user/db/APP_VERSION/lastView gönderirken okunur. */
const HATA_KEY='y-hata',HATA_MAX=10,HATA_SAAT=3600000;
/* Uygulamanın hatası olmayanlar: internet kopması, tarayıcı eklentileri, başka sitelerin betikleri */
const HATA_YOKSAY=/^Script error\.?$|ResizeObserver loop|Failed to fetch|NetworkError|Load failed|network ?error|offline|unavailable|quota|AbortError|The user aborted|Importing a module script failed|ChunkLoadError/i;
function hataTemizle(s,n){
  return String(s==null?'':s)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g,'<e-posta>')
    .replace(/"[^"\n]*"/g,'"…"').replace(/'[^'\n]{3,}'/g,"'…'").replace(/`[^`]*`/g,'`…`')
    .replace(/\d{5,}/g,'#').replace(/\s+/g,' ').trim().slice(0,n);
}
/* Yığından sadece bu sitenin dosyaları: "fonksiyon@js/core.js:12:5" (adres ve sorgu silinir) */
function hataYigin(st){
  const base=location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,''),out=[];
  for(const line of String(st||'').split('\n')){
    const m=line.match(/(?:at\s+([\w$.<>[\] ]+?)\s+\(|^\s*([\w$.<>[\]]*)@|at\s+)(\S+?):(\d+):(\d+)\)?\s*$/);
    if(!m||!m[3].startsWith(base))continue;
    const fn=(m[1]||m[2]||'').replace(/[^\w$.<>]/g,'').slice(0,40);
    out.push((fn?fn+'@':'')+m[3].slice(base.length).replace(/[?#].*$/,'')+':'+m[4]+':'+m[5]);
    if(out.length>=5)break;
  }
  return out.join(' < ');
}
function hataOku(){try{const a=JSON.parse(localStorage.getItem(HATA_KEY)||'[]');return Array.isArray(a)?a:[]}catch(x){return []}}
function hataYaz(a){try{localStorage.setItem(HATA_KEY,JSON.stringify(a))}catch(x){}}
let hataTimer=null;
function hataKaydet(err,msg){
  try{
    if(localStorage.getItem('y-hata-kapali')==='1')return;
    const raw=String(msg||(err&&err.message)||err||'');
    if(!raw||HATA_YOKSAY.test(raw)||(err&&err.code&&/unavailable|network|quota|offline/i.test(err.code)))return;
    const m=hataTemizle(((err&&err.name&&err.name!=='Error')?err.name+': ':'')+raw,200);
    const s=hataYigin(err&&err.stack);
    /* Bu sitenin hiçbir dosyasından gelmeyen hata (eklenti, Firebase içi) kaydedilmez */
    if(err&&err.stack&&!s)return;
    let v='';try{v=String(lastView).slice(0,30)}catch(x){}
    const a=hataOku(),old=a.find(e=>e.m===m&&e.s===s);
    if(old){old.n=Math.min((old.n||1)+1,999);old.v=v}
    else{if(a.length>=HATA_MAX)return;a.push({m,s,v,n:1,t:Date.now()})}
    hataYaz(a);
    clearTimeout(hataTimer);hataTimer=setTimeout(hataGonder,5000);
  }catch(x){}
}
/* Saatte en fazla 1 gönderim (belge adı uid_saat; kurallar da bunu zorunlu kılar). Gönderilemezse sonraki saat denenir. */
function hataGonder(){
  try{
    if(typeof db==='undefined'||!db||typeof user==='undefined'||!user)return;
    const a=hataOku();if(!a.length)return;
    const now=Date.now(),slot=Math.floor(now/HATA_SAAT);
    if(+(localStorage.getItem(HATA_KEY+'-son')||0)===slot)return;
    localStorage.setItem(HATA_KEY+'-son',String(slot));
    let list=JSON.stringify(a);
    while(list.length>4000&&a.length>1){a.pop();list=JSON.stringify(a)}
    const doc={uid:user.uid,version:String(APP_VERSION).slice(0,20),ua:navigator.userAgent.replace(/[\w.+-]+@[\w.-]+/g,'').slice(0,200),list:list.slice(0,4000),created:now};
    db.collection('errors').doc(user.uid+'_'+slot).set(doc).catch(()=>{});
    hataYaz([]);
  }catch(x){}
}
/* Açılış onarımı: yeni sürüm yayınlanırken telefon birkaç dakika eski index.html ile yeni betikleri (ya da tersini)
   karıştırabiliyor; olmayan bir öğeye erişen betik yarıda kalıyor, uygulama bozuk açılıyordu (hatalar: 1.52.0, 1.88.0).
   Açılış sırasında (main.js bitmeden) bu sitenin bir dosyasında hata olursa ve internet varsa telefondaki kopya
   (service worker önbelleği) silinip sayfa yeniden yüklenir. Döngü olmasın diye 10 dakikada en fazla bir kez. */
let hataAcilis=true;
const ONARIM_KEY='y-onarim',ONARIM_ARA=600000;
function hataOnar(){
  try{
    if(!hataAcilis||navigator.onLine===false)return false;
    if(Date.now()-(+(sessionStorage.getItem(ONARIM_KEY)||0))<ONARIM_ARA)return false;
    sessionStorage.setItem(ONARIM_KEY,String(Date.now()));
  }catch(x){return false}
  hataAcilis=false;
  const yukle=()=>location.reload();
  /* Sadece Y'nin önbellekleri (aynı adreste başka sitelerinki kalsın) */
  const sil=window.caches?caches.keys().then(k=>Promise.all(k.filter(c=>/^y-/.test(c)).map(c=>caches.delete(c)))):Promise.resolve();
  sil.then(yukle,yukle);
  return true;
}
window.addEventListener('error',e=>{
  /* Kaynak yükleme hataları (resim, betik) da buraya gelir: onları kaydetme */
  if(!e||e.target&&e.target!==window)return;
  hataKaydet(e.error,e.message);
  const raw=String(e.message||'');
  if(hataAcilis&&raw&&!HATA_YOKSAY.test(raw)&&(e.error&&e.error.stack?hataYigin(e.error.stack):String(e.filename||'').startsWith(location.origin)))hataOnar();
});
/* main.js yarıda kalsa da açılış sayfa yüklenince biter: sonraki hatalar sayfayı yenilemez (ekrandaki iş kaybolmasın) */
window.addEventListener('load',()=>setTimeout(()=>{hataAcilis=false},0));
window.addEventListener('unhandledrejection',e=>hataKaydet(e&&e.reason));
/* Uygulama arka plana geçerken ve açılırken birikmiş kayıtları göndermeyi dene */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')hataGonder()});
setTimeout(hataGonder,15000);
