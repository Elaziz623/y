const C='y-v22';
const SHELL=['./','./index.html','./css/app.css','./apps/cut-plani/cut-plani.css','./js/tema.js','./js/hata.js','./js/core.js','./js/ai.js','./apps/cut-plani/cut.js','./apps/cut-plani/food.js','./apps/cut-plani/program.js','./apps/cut-plani/hedef.js','./apps/cut-plani/hafta.js','./apps/cut-plani/vucut.js','./apps/takvim/takvim.js','./apps/takvim/takvim.css','./apps/takvim/leaflet/leaflet.js','./apps/takvim/leaflet/leaflet.css','./apps/animsatici/animsatici.js','./apps/animsatici/animsatici.css','./apps/butce/butce.js','./apps/butce/butce.css','./apps/ders/ders.js','./apps/ders/ders.css','./apps/aliskanlik/aliskanlik.js','./apps/aliskanlik/aliskanlik.css','./js/main.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./qr.svg'];
/* Kendi dosyalarımız tarayıcının HTTP önbelleğine bakmadan sunucuya sorularak alınır (değişmediyse 304, hızlı).
   GitHub Pages dosyaları 10 dk önbelleğe aldırdığı için, yeni sürüm çıktıktan hemen sonra eski index.html ile yeni
   cut.js karışabiliyordu (olmayan öğeye erişip uygulama açılmıyordu). */
const fresh=req=>fetch(req,{cache:'no-cache'});
/* Uygulamanın kendi dosyaları (kabuk) telefondaki kopyadan (C) açılır: internet beklenmez, internetsiz de aynı hızda açılır.
   Yeni sürüm her açılıştan sonra arkadan bütün olarak YENI'ye iner; bir sonraki açılışta, sayfa verilmeden önce C'ye geçirilir
   (mağaza uygulamalarının güncellenmesi gibi). Açık sayfanın kopyasına hiç dokunulmaz, iki sürüm karışmaz. */
const YENI='y-yeni',TAMAM='./tamam';
const adres=u=>{const x=new URL(u,location.href);return x.origin+x.pathname};
const KABUK=new Set(SHELL.map(adres));
const YEREL=location.port==='4173'; /* geliştirme/test sunucusu: dosya saatleri birbirinden ayrı */
const iz=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified'));
const surum=async r=>{const m=r&&(await r.clone().text()).match(/APP_VERSION='([^']+)'/);return m?m[1]:''};
/* Kabuğu sunucudan indirir: [[adres, yanıt]…]. Eksik, yarım ya da iki sürümün karışığıysa hata verir. */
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
/* Firebase dosyaları: telefonda olmayanlar iner ki yeni sürüm internetsiz de açılsın */
const disIndir=(dis,c)=>Promise.all(dis.map(async u=>{if(!await caches.match(u))await c.put(u,await fetch(new Request(u,{mode:'no-cors'})))}));
let tazeleniyor=null;
async function tazele(){
  await new Promise(r=>setTimeout(r,3000)); /* açılan sayfa önce kendi verisini alsın */
  const {l,dis}=await indir(),c=await caches.open(C);
  let degisti=false;
  for(const [u,r] of l){const o=await c.match(u);if(!o||!iz(r)||iz(o)!==iz(r))degisti=true}
  if(!degisti)return;
  await caches.delete(YENI);
  const y=await caches.open(YENI);
  await disIndir(dis,y);
  await Promise.all(l.map(([u,r])=>y.put(u,r.clone())));
  await y.put(TAMAM,new Response('1')); /* en son: bu yoksa yarım kalmıştır, kullanılmaz */
  const js=l.find(([u])=>u==='./js/core.js')[1],yeni=await surum(js);
  if(yeni!==await surum(await c.match('./js/core.js')))for(const w of await self.clients.matchAll({type:'window'}))w.postMessage({y:'surum',surum:yeni});
}
/* İnmiş yeni sürümü C'ye geçirir. Yarıda kesilirse TAMAM durduğu için sonraki açılışta baştan yapılır. */
async function gecir(){
  if(!await caches.has(YENI))return;
  const y=await caches.open(YENI);if(!await y.match(TAMAM))return;
  const c=await caches.open(C),t=adres(TAMAM);
  await Promise.all((await y.keys()).filter(q=>q.url!==t).map(async q=>c.put(q,await y.match(q))));
  await caches.delete(YENI);
}
self.addEventListener('install',e=>{e.waitUntil(indir().then(async({l,dis})=>{
  const c=await caches.open(C);await Promise.all(l.map(([u,r])=>c.put(u,r)));
  await disIndir(dis,c).catch(()=>{});
}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const cacheFirst=req=>caches.match(req).then(r=>r||fetch(req).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(req,cp));return res}));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin){
    /* PR önizlemeleri (/onizleme/pr-N/) bu uygulamanın parçası değil: önbelleğe alma, ağdan gelsin */
    if(u.pathname.includes('/onizleme/'))return;
    if(KABUK.has(adres(e.request.url))){
      const nav=e.request.mode==='navigate';
      e.respondWith((nav&&!tazeleniyor?gecir().catch(()=>{}):Promise.resolve()).then(()=>caches.open(C)).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fresh(e.request)));
      if(nav&&!tazeleniyor){
        tazeleniyor=tazele().catch(()=>{}).then(()=>{tazeleniyor=null});
        e.waitUntil(tazeleniyor);
      }
      return;
    }
    /* Kabukta olmayan dosyalar (ör. kurulum görüntüleri) ağdan gelir; internet yoksa bilinmeyen sayfa adresi uygulamayı açar */
    e.respondWith(fresh(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html').then(r=>r||Response.error()):Response.error()));
    return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'||(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){
    e.respondWith(cacheFirst(e.request));
  }
});

/* Hatırlatma bildirimine dokununca: Y açıksa öne getirilip ilgili ekrana gidilir, kapalıysa o ekranla açılır. */
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const h=(e.notification.data&&e.notification.data.hash)||'',url=new URL('./'+(h?'#'+h:''),self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list)if(new URL(c.url).origin===location.origin&&'focus' in c)return c.focus().then(w=>{(w||c).postMessage({y:'hash',hash:h})});
    return self.clients.openWindow?self.clients.openWindow(url):null;
  }));
});
