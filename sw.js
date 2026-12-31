const SHELL=['./','./index.html','./css/app.css','./apps/cut-plani/cut-plani.css','./js/tema.js','./js/dil.js','./js/dil/en.js','./js/dil/de.js','./js/dil/bs.js','./js/acilis.js','./js/hata.js','./js/baglanti.js','./js/core.js','./js/hareket.js','./js/ai.js','./apps/cut-plani/cut.js','./apps/cut-plani/food.js','./apps/cut-plani/program.js','./apps/cut-plani/hedef.js','./apps/cut-plani/hafta.js','./apps/cut-plani/vucut.js','./apps/takvim/takvim.js','./apps/takvim/haftagor.js','./apps/takvim/takvim.css','./apps/takvim/leaflet/leaflet.js','./apps/takvim/leaflet/leaflet.css','./apps/animsatici/animsatici.js','./apps/animsatici/animsatici.css','./apps/butce/butce.js','./apps/butce/butce.css','./apps/ders/ders.js','./apps/ders/ders.css','./apps/aliskanlik/aliskanlik.js','./apps/aliskanlik/aliskanlik.css','./apps/notlar/notlar.js','./apps/notlar/notlar.css','./apps/kelime/kelimeler.js','./apps/kelime/cumleler.js','./apps/kelime/kelime.js','./apps/kelime/kelime.css','./js/main.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./qr.svg','./gizlilik.html'];
/* Uygulamanın kendi dosyaları (SHELL) telefondaki kopyadan açılır: internet beklenmez, internetsiz de aynı hızda açılır.
   Her sürüm kendi önbelleğinde bütün olarak durur (y-s-<zaman>) ve yazıldıktan sonra hiç değişmez. Yeni sürüm her açılıştan sonra
   arkadan iner; sayfa uygun anda kendiliğinden yenilenip ona geçer (main.js guncelle), olmazsa sonraki açılışta kullanılır. Bir sayfanın bütün dosyaları açıldığı
   setten gelir; eski index.html ile yeni betik karışmaz (karışınca olmayan öğeye erişilip uygulama açılmıyordu).
   y-dis: Firebase ve yazı tipi dosyaları. y-ist: hangi açık sayfa hangi setten açıldı. */
const SET='y-s-',DIS='y-dis',IST='y-ist',TAMAM='./tamam';
const adres=u=>{const x=new URL(u,location.href);return x.origin+x.pathname};
const KABUK=new Set(SHELL.map(adres));
const YEREL=location.port==='4173'; /* geliştirme/test sunucusu: dosya saatleri birbirinden ayrı */
/* GitHub Pages dosyaları 10 dk HTTP önbelleğine aldırır; sunucuya sorarak al (değişmediyse 304, hızlı) */
const fresh=req=>fetch(req,{cache:'no-cache'});
const al=(set,u)=>caches.match(u,{cacheName:set,ignoreSearch:true});
const iz=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified'));
/* İndirmesi bitmiş setler, en yeni başta. TAMAM en son yazılır: yoksa set yarım kalmıştır, kullanılmaz. */
async function setler(){
  const k=(await caches.keys()).filter(x=>x.startsWith(SET)).sort().reverse(),v=await Promise.all(k.map(x=>al(x,TAMAM)));
  return k.filter((x,i)=>v[i]);
}
/* Kabuğu sunucudan indirir. Eksik, yarım ya da iki sürümün karışığıysa hata verir. */
async function indir(){
  const l=await Promise.all(SHELL.map(async u=>{
    const r=await fresh(new Request(u));
    if(!r.ok||r.redirected)throw new Error(u);
    await r.clone().arrayBuffer(); /* yarım inmesin */
    return [u,r];
  }));
  /* GitHub Pages bir yayının bütün dosyalarına aynı saati verir. Saatler uzaksa yayın sürüyordur: sonraki açılışta yeniden denenir. */
  const t=l.map(([,r])=>Date.parse(r.headers.get('last-modified')));
  if(!YEREL&&!(Math.max(...t)-Math.min(...t)<=30000))throw new Error('karışık sürüm');
  const h=await l.find(([u])=>u==='./index.html')[1].clone().text(),ref=[...h.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map(m=>new URL(m[1],location.href).href);
  /* Yeni index.html bu listede olmayan bir dosya istiyorsa yeni sw.js daha gelmemiştir: onu bekle */
  if(ref.some(u=>new URL(u).origin===location.origin&&!KABUK.has(adres(u))))throw new Error('eksik dosya');
  return {l,dis:ref.filter(u=>u.startsWith('https://www.gstatic.com/firebasejs/'))};
}
/* Dış dosya CORS'la alınır ki hata cevabı (503 gibi) görülsün; görülmeden saklanırsa her açılışta o gelirdi */
async function disAl(u){const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)throw new Error(u);return r}
/* Firebase dosyaları: telefonda olmayanlar iner ki yeni sürüm internetsiz de açılsın */
async function disIndir(dis){
  const c=await caches.open(DIS);
  await Promise.all(dis.map(async u=>{if(!await c.match(u))await c.put(u,await caches.match(u)||await disAl(u))}));
}
async function setYaz(l){
  const son=(await caches.keys()).filter(x=>x.startsWith(SET)).map(x=>+x.slice(SET.length)),ad=SET+Math.max(Date.now(),...son.map(n=>n+1));
  try{
    const c=await caches.open(ad);
    await Promise.all(l.map(([u,r])=>c.put(u,r)));
    await c.put(TAMAM,new Response('1'));
  }catch(x){await caches.delete(ad);throw x} /* ör. telefonda yer yok: eski set olduğu gibi kalır */
}
/* Açık sayfalara telefondaki en yeni sürümü söyler; sayfa kendi sürümüyle karşılaştırır (main.js) */
async function haber(){
  const [s]=await setler(),m=s&&(await (await al(s,'./js/core.js')).text()).match(/APP_VERSION='([^']+)'/);
  if(m)for(const w of await self.clients.matchAll({type:'window',includeUncontrolled:true}))w.postMessage({y:'surum',surum:m[1]});
}
/* Son iki set kalır (biri hâlâ açık bir sayfanın olabilir); eskiler, 10 dakikadır yarım duranlar ve kapanmış sayfaların kayıtları silinir */
async function temizle(){
  const tam=await setler();
  for(const x of await caches.keys())if(x.startsWith(SET)&&!tam.slice(0,2).includes(x)&&(tam.includes(x)||Date.now()-x.slice(SET.length)>600000))await caches.delete(x);
  const c=await caches.open(IST);
  for(const q of await c.keys())if(!await self.clients.get(new URL(q.url).searchParams.get('i')))await c.delete(q);
}
let tazeleniyor=null;
async function tazele(){
  await new Promise(r=>setTimeout(r,3000)); /* açılan sayfa önce kendi verisini alsın */
  await temizle();
  const {l,dis}=await indir(),[s]=await setler();
  const eski=s?await Promise.all(l.map(([u])=>al(s,u))):[];
  if(!s||l.some(([,r],i)=>!iz(r)||iz(eski[i])!==iz(r))){await disIndir(dis);await setYaz(l)}
  await haber();
}
const tazeleBir=()=>tazeleniyor||(tazeleniyor=tazele().catch(()=>{}).then(()=>{tazeleniyor=null}));
/* Uzun süre arkada kalan sayfa öne gelince yeni sürüme bakılmasını ister (main.js) */
self.addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.y==='bak')e.waitUntil(tazeleBir())});
/* Sayfanın seti: açılışta en yenisi seçilir ve yazılır; service worker yenilense de aynı sayfa aynı setten devam eder */
const istemci=new Map(),istU=id=>new URL('./ist?i='+encodeURIComponent(id),location.href).href;
const AG='ag'; /* set yokken ağdan açılan sayfa: arada set inse de kalan dosyaları ağdan gelir */
async function sayfaSeti(e){
  if(e.request.mode==='navigate'){
    const s=(await setler())[0]||AG,id=e.resultingClientId;
    if(id){istemci.set(id,s);await caches.open(IST).then(c=>c.put(istU(id),new Response(s))).catch(()=>{})}
    return s;
  }
  let s=istemci.get(e.clientId);
  if(!s&&e.clientId){const r=await caches.match(istU(e.clientId),{cacheName:IST});s=r&&await r.text()}
  return s===AG||s&&await caches.has(s)?s:(await setler())[0]||AG;
}
/* Y Kelime'nin kendi dosyasındaki dilleri (apps/kelime/diller/): herkese inmez, dil ilk seçilince iner ve saklanır. Sonraki açılışta telefondaki
   gelir, yenisi arkadan iner; sürümden bağımsızdır (eski dosya yeni kodla da çalışmalı: kelime.js kwHaz). */
const DILLER='y-diller';
async function dilden(e){
  const u=adres(e.request.url),c=await caches.open(DILLER).catch(()=>null),r=c&&await c.match(u).catch(()=>{});
  const ag=fresh(new Request(u)).then(async y=>{if(c&&y.ok&&!y.redirected)await c.put(u,y.clone()).catch(()=>{});return y});
  if(!r)return ag;
  e.waitUntil(ag.catch(()=>{}));
  return r;
}
/* Telefonun önbelleği hata verirse (bozuk ya da dolu depolama) uygulama ağdan açılır */
async function kabuktan(e){
  let r;
  try{const s=await sayfaSeti(e);if(s!==AG)r=await al(s,e.request)}catch{/* ağdan */}
  return r||fresh(e.request);
}
self.addEventListener('install',e=>{e.waitUntil(indir().then(async({l,dis})=>{await disIndir(dis).catch(()=>{});await setYaz(l)}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  /* Eski düzenin önbelleği (y-v21 ve öncesi): Firebase ve yazı tipleri taşınır, kalanı silinir */
  const d=await caches.open(DIS);
  for(const x of await caches.keys())if(/^y-v\d+$/.test(x)){
    try{const c=await caches.open(x);for(const q of await c.keys())if(new URL(q.url).origin!==location.origin&&!await d.match(q))await d.put(q,await c.match(q))}catch{/* yer yok: Firebase bir sonraki açılışta yeniden iner */}
    await caches.delete(x);
  }
  await self.clients.claim();
  await haber();
})())});
async function disKopya(req){
  const o=await caches.match(req).catch(()=>{});if(o)return o;
  let r;try{r=await disAl(req.url)}catch{return fetch(req)}
  const cp=r.clone();caches.open(DIS).then(c=>c.put(req.url,cp)).catch(()=>{});
  return r;
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin){
    /* PR önizlemeleri (/onizleme/pr-N/) bu uygulamanın parçası değil: önbelleğe alma, ağdan gelsin */
    if(u.pathname.includes('/onizleme/'))return;
    if(KABUK.has(adres(e.request.url))){
      e.respondWith(kabuktan(e));
      if(e.request.mode==='navigate'){
        e.waitUntil(tazeleBir());
      }
      return;
    }
    if(/\/apps\/kelime\/diller\/[a-z]+\.js$/.test(u.pathname)){e.respondWith(dilden(e));return}
    /* Kabukta olmayan dosyalar (ör. kurulum görüntüleri) ağdan gelir; internet yoksa bilinmeyen sayfa adresi uygulamayı açar */
    e.respondWith(fresh(e.request).catch(async()=>{
      const [s]=e.request.mode==='navigate'?await setler():[];
      return s&&await al(s,'./index.html')||Response.error();
    }));
    return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'||(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){
    e.respondWith(disKopya(e.request));
  }
});

/* Hatırlatma bildirimine dokununca: Y açıksa öne getirilip ilgili ekrana gidilir, kapalıysa o ekranla açılır. */
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const h=(e.notification.data&&e.notification.data.hash)||'',url=new URL('./'+(h?'#'+h:''),self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const l=list.filter(c=>new URL(c.url).origin===location.origin&&'focus' in c),yan=c=>c.url.includes('/gizlilik.html');
    /* Gizlilik sayfasında bildirimi dinleyen yok: uygulama açık değilse o pencere uygulamaya gider */
    if(l.length&&l.every(yan))return l[0].focus().then(w=>(w||l[0]).navigate(url)).catch(()=>self.clients.openWindow(url));
    for(const c of l)if(!yan(c))return c.focus().then(w=>{(w||c).postMessage({y:'hash',hash:h})});
    return self.clients.openWindow?self.clients.openWindow(url):null;
  }));
});
