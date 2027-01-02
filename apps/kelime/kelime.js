'use strict';
/* Y Kelime — Y'nin alt uygulaması: yabancı dilde kelime çalışma; hazır konular (kelimeler.js, diller/), kendi kelimelerin, aralıklı tekrar.
   Ortak araçlar: $, esc, db, SUBS, undoBar, navDone, homeToday (core.js); today, trCmp (cut.js); tkOk, tkAdd, tkNewId (takvim.js).
   Firestore: ana belge users/{uid}/apps/kelime : {v:1, t, cfg:"<JSON>", s:{"YYYY-AA-GG": o gün cevaplanan kart, "bYYYY-AA-GG": 1 = o gün bugünün listesi bitti}}
     cfg {d: seçili dil, y?: günde yeni kelime (yoksa 10), o?: 1 = kelime çalışırken kendiliğinden okunur, l?: 0 = dinleme sorusu sorulmaz,
       a?: 0 = çalışmanın sonunda pekiştirme (cümle kurma, eşleştirme) yok,
       h?: 1.173'e kadarki günlük hedef, kart (yoksa KW_HED[0]); artık ayarlanmaz, sadece eski günlerin rengi için okunur,
       u?: eskidiği için silinen günlerdeki en uzun seri, v?: 2 = yeni kelimeler önce bir üst seviyeden}
   Dil belgeleri users/{uid}/apps/kelime/dil/{de|en|…} : {t, k:{id:"<JSON>"}, i:{id:"<JSON>"}, n:{id:"<JSON metin>"}}
     k: kullanıcının kelimeleri {w: kelime, m: Türkçesi, o?: örnek cümle, t: ekleme (ms)}
     i: çalışılan kelimeler [kutu 1–7, sıradaki tekrar günü, ilk çalışıldığı gün ("" = zaten biliyordu), yanlış sayısı? (yoksa 0)]
     n: kelimeye yazılan hatırlatma notları (hazır ya da kendi kelimesi)
   Doğru bilinen kelime bir üst kutuya çıkar ve daha geç sorulur (KW_ARA gün), yanlışta 1. kutuya döner.
   Cevaplar biriktirilip birkaçı birlikte yazılır (kwYaz): kart başına yazma ücretsiz kotayı boşa harcardı. */
const KW_VIEWS=['kelime','kwcalis','kwkonu','kwform','kwtoplu','kwnot','kwilerle','kwara'];
const KW_ARA=[0,1,3,7,14,30,60,120],KW_OGR=4,KW_IYI=6,KW_YENI=[5,10,15,20,30],KW_HED=[10,20,30,50,100],KW_OTURUM=20,KW_MAX=1500,KW_BAYT=650000,KW_WMAX=80,KW_MMAX=120,KW_OMAX=160,KW_GUN=750,KW_GOR=100,KW_ILK=7,KW_ZOR=2,KW_NOT=500,KW_NMAX=120,KW_NBAYT=100000,KW_PEK=4,KW_IZOR=5,KW_BGUN=35,KW_TEK='2027-01-02';
/* KW_TEK: hedefin "bugünün listesi" olduğu ilk gün; öncekilerde hedef kart sayısıydı. KW_BGUN: listesi biten günler bu kadar gün saklanır */
/* KWC: ayar, KWS: gün sayıları, KWB: listesi biten günler, kwBekB: listesi son cevapla biten, daha yazılmamış gün, KWD: {dil:{k,i,n}}; kwBek: henüz yazılmamış cevaplar {dil:{id:durum}} ve gün sayıları */
let KWC={},KWS={},KWB=[],KWD={},kwBekB='',kwBek={i:{},s:{},n:0},kwRef=null,kwUnsub=[],kwPend={main:false,dil:false},kwMainOk=false,kwDilOk=false,kwDilBos=false,kwMainOn=false,kwErr=false,kwFail=false;
/* kwK: açık konu ("ben" = kendi kelimelerin, "zor" = zorlandıkların); kwF: düzenlenen kelime; kwN: ayrıntısı açık hazır kelime; kwO: süren çalışma; kwTum: ana ekranda bütün konular açık;
   kwUst: konunun ya da kelimenin açıldığı ekran ('' = ana ekran, 'kwilerle', 'kwara'), Geri oraya döner */
let kwK=null,kwF=null,kwN=null,kwO=null,kwBitti=false,kwTum=false,kwUst='';
const kwUstOku=x=>x==='kwara'?x:x?'kwilerle':'',kwUstEk=()=>kwUst||'kelime',kwGeri=()=>kwK?'kwkonu':kwUstEk();
/* Kendi dosyasındaki diller (KW_EK). kwDY: süren indirmeler {dil: söz}; kwIste: seçilip kelimeleri inmekte olan dil; kwDHata: kelimeleri inemeyen dil */
let kwDY={},kwIste='',kwDHata='';

/* ---------- Veri ---------- */
const KW_ID=/^[a-z0-9]{1,20}$/,kwDilOkMu=d=>KW_DIL.some(x=>x[0]===d);
const kwMetin=(x,n)=>typeof x==='string'?x.replace(/\s+/g,' ').trim().slice(0,n):'';
function kwCfgTmz(j){
  let x=null;try{x=JSON.parse(j)}catch(e){/* bozuk ya da yok */}
  const o={};if(!x||typeof x!=='object')return o;
  if(kwDilOkMu(x.d))o.d=x.d;
  if(KW_YENI.includes(x.y))o.y=x.y;
  if(x.o===1)o.o=1;
  if(x.l===0)o.l=0;
  if(x.a===0)o.a=0;
  if(KW_HED.includes(x.h))o.h=x.h;
  if(x.v===2)o.v=2;
  if(Number.isInteger(x.u)&&x.u>0&&x.u<1e5)o.u=x.u;
  return o;
}
function kwKelTmz(x){
  if(!x||typeof x!=='object')return null;
  const o={w:kwMetin(x.w,KW_WMAX),m:kwMetin(x.m,KW_MMAX),t:Number.isFinite(x.t)&&x.t>0?x.t:1},c=kwMetin(x.o,KW_OMAX);
  if(c)o.o=c;
  return o.w&&o.m?o:null;
}
const kwDurTmz=x=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>0&&x[0]<KW_ARA.length&&tkOk(x[1])?[x[0],x[1],tkOk(x[2])?x[2]:'',...(Number.isInteger(x[3])&&x[3]>0?[x[3]]:[])]:null;
function kwAyikla(m,tmz){
  const o={};
  for(const [id,v] of Object.entries(m||{})){if(!KW_ID.test(id))continue;let x=null;try{x=tmz(JSON.parse(v))}catch(e){/* bozuk kayıt atlanır */}if(x)o[id]=x}
  return o;
}
const kwSTmz=s=>Object.fromEntries(Object.entries(s||{}).filter(([g,n])=>tkOk(g)&&Number.isInteger(n)&&n>0));
const kwBTmz=s=>Object.keys(s||{}).filter(g=>g[0]==='b'&&tkOk(g.slice(1))).map(g=>g.slice(1));
const kwBelge=d=>({k:kwAyikla(d&&d.k,kwKelTmz),i:kwAyikla(d&&d.i,kwDurTmz),n:kwAyikla(d&&d.n,x=>kwMetin(x,KW_NMAX))});
async function kwRead(r){
  const [m,q]=await Promise.all([r.get(),r.collection('dil').get()]),x=m.exists&&m.data()||{},diller={};
  q.forEach(d=>{diller[d.id]=kwBelge(d.data())});
  return m.exists||q.size?{ayarlar:kwCfgTmz(x.cfg),gunler:kwSTmz(x.s),listesi_biten_gunler:kwBTmz(x.s),diller}:null;
}
const kwLoaded=()=>kwMainOk&&kwDilOk;
/* kwVar: veri geldi, dil seçili ve hazır kelimeleri telefonda; değilse kwYok nedenini yazar */
const kwDVar=d=>!(d in KW_EK)||!!KW_EK[d],kwVar=()=>kwLoaded()&&!!KWC.d&&kwDVar(KWC.d);
const kwDYazi=()=>kwDHata?T`${kwDilAd(kwDHata)} kelimeler indirilemedi. İnternetini kontrol edip dili yeniden seç.`:T`${kwDilAd(kwIste||KWC.d)} kelimeler indiriliyor…`;
const kwYok=()=>!kwLoaded()?yukYazi():KWC.d?kwDYazi():T('Önce bir dil seç.');
const kwVeriD=d=>KWD[d]||(KWD[d]=kwBelge()),kwVeri=()=>kwVeriD(KWC.d);
const kwNot=id=>kwVeri().n[id]||'';
const kwDur=id=>(kwBek.i[KWC.d]||{})[id]||kwVeri().i[id];
const kwDurumlar=()=>Object.assign({},kwVeri().i,kwBek.i[KWC.d]);
const kwSayi=g=>(KWS[g]||0)+(kwBek.s[g]||0);
function kwSt(){
  const p=kwPend.main||kwPend.dil;
  $('kwSt').textContent=!kwRef?'':kwErr?cevEk(T('Veriler okunamadı')):!kwLoaded()||kwIste||KWC.d&&!kwDVar(KWC.d)&&!kwDHata?(navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…')):kwFail?cevEk(T('Kaydedilemedi'))
    :!navigator.onLine?(p?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):p?T('Kaydediliyor…'):T('Kaydedildi');
}
/* ana: ana belgeye alanlar; dil: {k:{id:x|null}, i:{id:durum|null}, n:{id:not|null}} seçili (ya da verilen) dile; hepsi tek seferde yazılır */
function kwPut(ana,dil,ad){
  if(!kwRef)return Promise.resolve(false);
  const b=db.batch(),DEL=firebase.firestore.FieldValue.delete(),d=ad||KWC.d;
  /* Boş harita merge ile bile alanın tamamını siler: içi boşsa alan hiç yazılmaz */
  if(dil){
    const v=kwVeriD(d),y={t:Date.now()};
    for(const a of ['k','i','n'])if(dil[a]&&Object.keys(dil[a]).length){
      y[a]={};
      for(const [id,x] of Object.entries(dil[a])){
        if(x){v[a][id]=x;y[a][id]=JSON.stringify(x)}else{delete v[a][id];y[a][id]=DEL}
        if(a==='i'&&kwBek.i[d])delete kwBek.i[d][id];
      }
    }
    b.set(kwRef.collection('dil').doc(d),y,{merge:true});
  }
  /* Bu yazmayla bugünün listesi bittiyse gün de yazılır. Ayara değil s'ye: çevrimdışı telefon öbüründe değişen ayarı ezmesin */
  const t=kwBekB||(kwVar()&&kwListeBitti()?today():'');
  if(t&&!KWB.includes(t)){
    const s={['b'+t]:1},es=tkAdd(t,-KW_BGUN);for(const g of KWB)if(g<es)s['b'+g]=DEL;
    KWB=KWB.filter(g=>g>=es).concat(t);ana=Object.assign({},ana,{s:Object.assign({},ana&&ana.s,s)});
  }
  if(ana)b.set(kwRef,Object.assign({v:1,t:Date.now()},ana),{merge:true});
  const p=b.commit();kwRender();kwSt();
  return p.then(()=>{if(kwBekB===t)kwBekB='';if(kwFail){kwFail=false;kwSt()}return true},()=>{kwFail=true;kwSt();return false});
}
const kwCfgYaz=()=>kwPut({cfg:JSON.stringify(KWC)});
/* Biriken cevapları yaz. Reddedilirse yeniden birikime döner, sonraki yazmayla tekrar denenir. */
function kwYaz(){
  if(!kwRef||!kwBek.n)return;
  const e=kwBek,s={},DEL=firebase.firestore.FieldValue.delete(),sinir=tkAdd(today(),-KW_GUN);
  kwBek={i:{},s:{},n:0};
  for(const [g,n] of Object.entries(e.s))s[g]=KWS[g]=(KWS[g]||0)+n;
  const eski=Object.keys(KWS).filter(g=>g<sinir),u=eski.length?kwSeri().uzun:0,ana=Object.keys(s).length||eski.length?{s}:null;
  for(const g of eski){s[g]=DEL;delete KWS[g]}
  if(eski.length&&kwSeri().uzun<u){KWC=Object.assign({},KWC,{u});ana.cfg=JSON.stringify(KWC)}
  const dl=Object.entries(e.i).filter(([,i])=>Object.keys(i).length),ref=kwRef;
  if(!dl.length)dl.push([KWC.d,{}]);
  dl.forEach(([d,i],n)=>kwPut(n?null:ana,{i},d).then(ok=>{
    if(ok||kwRef!==ref)return;
    kwBek.i[d]=Object.assign({},i,kwBek.i[d]);kwBek.n++;
    if(!n)for(const [g,k] of Object.entries(e.s)){if(KWS[g]===s[g])KWS[g]-=k;kwBek.s[g]=(kwBek.s[g]||0)+k}
  }));
}
function kwStart(uid){
  kwStop();
  kwRef=db.collection('users').doc(uid).collection('apps').doc('kelime');
  const hata=()=>{kwErr=true;kwSt()};
  kwUnsub.push(kwRef.onSnapshot({includeMetadataChanges:true},s=>{
    kwPend.main=s.metadata.hasPendingWrites;
    /* İnternet yokken telefonda kopya da yoksa boş cevap gelir: veri yok sanılmasın */
    if(!s.exists&&s.metadata.fromCache){kwSt();return}
    const x=s.exists&&s.data()||{};
    /* Dil başka cihazda değiştiyse süren çalışma, açık liste ve form kendi dilinde kalır; ana ekrana dönünce yine seçilebilir */
    const c=kwCfgTmz(x.cfg);if(KWC.d&&/^#kw/.test(location.hash))c.d=KWC.d;
    KWC=c;KWS=kwSTmz(x.s);KWB=kwBTmz(x.s);kwMainOk=true;kwMainOn=s.metadata.fromCache;if(kwDilBos&&kwMainOn)kwDilOk=true;
    kwDilBak();kwRender();kwSt();
  },hata));
  kwUnsub.push(kwRef.collection('dil').onSnapshot({includeMetadataChanges:true},q=>{
    kwPend.dil=q.metadata.hasPendingWrites;
    /* Çevrimdışı boş cevap: ana belge telefondaki kopyadan geldiyse henüz hiç kelime yoktur, değilse sunucu beklenir */
    if(!q.size&&q.metadata.fromCache&&!kwDilOk&&!kwMainOn){kwDilBos=true;kwSt();return}
    const y={};q.forEach(d=>{y[d.id]=kwBelge(d.data())});KWD=y;kwDilOk=true;
    kwRender();kwSt();
  },hata));
  kwSt();
}
function kwStop(){
  kwYaz();
  for(const f of kwUnsub)f();
  kwUnsub=[];kwRef=null;KWC={};KWS={};KWB=[];KWD={};kwBekB='';kwBek={i:{},s:{},n:0};kwPend={main:false,dil:false};
  kwMainOk=kwDilOk=kwDilBos=kwMainOn=kwErr=kwFail=false;kwK=kwF=kwN=kwO=null;kwIste=kwDHata='';$('kwAQ').value='';
  kwSt();kwRender();
}
for(const ad of ['online','offline'])window.addEventListener(ad,()=>{if(ad==='online')kwDilBak();kwSt();if(!kwVar())kwRender()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)kwYaz()});
window.addEventListener('pagehide',kwYaz);

/* ---------- Kelimeler ---------- */
/* Dilin kelime dosyasını indirir (söz: indi mi). Service worker saklar: bir kez inen dil internetsiz de açılır. Sayfa service worker'dan önce
   açıldıysa (ilk ziyaret) dosya saklanmamıştır: o devreye girince bir kez daha istenir. */
function kwDilYukle(d){
  const u='apps/kelime/diller/'+d+'.js',sw=navigator.serviceWorker,swsiz=!!sw&&!sw.controller;
  return kwDY[d]||(kwDY[d]=new Promise(ok=>{
    const s=document.createElement('script');s.src=u;
    s.onload=()=>ok(!!KW_EK[d]);s.onerror=()=>ok(false);document.head.append(s);
  }).then(ok=>{
    delete kwDY[d];
    if(ok&&swsiz){
      const sakla=()=>{fetch(u).catch(()=>{})};
      if(sw.controller)sakla();else sw.addEventListener('controllerchange',sakla,{once:true}); // dosya inerken de devreye girmiş olabilir
    }
    return ok;
  }));
}
/* Seçili dilin kelimeleri henüz yoksa indirir (uygulama yeni açıldı ya da dil başka cihazda seçildi) */
function kwDilBak(){
  const d=KWC.d;if(!d||kwDVar(d))return;
  kwDilYukle(d).then(ok=>{if(KWC.d!==d||!kwRef)return;kwDHata=ok?'':d;kwRender();kwSt()});
}
const kwHazir={};
/* Dilin hazır kelimeleri: [{id, w, m, k: konu, o?: örnek cümle, c?: cümlenin uygulama dilindeki çevirisi}] */
function kwHaz(d){
  if(!kwDVar(d))return [];
  const n=KW_DIL.findIndex(x=>x[0]===d)+1,a=DIL===d?0:KW_DIL.findIndex(x=>x[0]===DIL)+1; // anlam sütunu: uygulamanın dili (o dil çalışılıyorsa Türkçe)
  const co=KW_CUM_DIL.indexOf(d),cc=DIL===d?0:Math.max(0,KW_CUM_DIL.indexOf(DIL)),ek=KW_EK[d];
  return kwHazir[d]||(kwHazir[d]=KW_KSIRA.flatMap(([k,,t])=>{
    const cl=(co>0||ek)&&KW_CUM[k]?KW_CUM[k].split('\n'):[],el=ek&&(ek[k]||'').split('\n');
    /* Kendi dosyasındaki dil: "kelime|cümle". Telefondaki dosya eskiyse son satırlar eksik olabilir, onlar atlanır */
    if(el)return t.split('\n').slice(0,el.length).map((s,i)=>{const [w,o]=el[i].split('|'),c=cl[i];return Object.assign({id:k+(i+1),w,m:s.split('|')[a],k},o&&c&&{o,c:c.split('|')[cc]})}).filter(x=>x.w);
    return t.split('\n').map((s,i)=>{const p=s.split('|'),c=cl[i]&&cl[i].split('|');return Object.assign({id:k+(i+1),w:p[n],m:p[a],k},c&&{o:c[co],c:c[cc]})});
  }));
}
const kwBen=()=>Object.entries(kwVeri().k).sort((a,b)=>a[1].t-b[1].t||trCmp(a[1].w,b[1].w)).map(([id,x])=>({id,w:x.w,m:x.m,o:x.o,k:'ben'}));
const kwHepsi=()=>kwBen().concat(kwHaz(KWC.d));
/* Zorlandıkların: en az KW_ZOR kez yanlış bilinen ve henüz öğrenilmemiş kelimeler, en çok yanılınan önce */
const kwZorMu=s=>!!s&&s[3]>=KW_ZOR&&s[0]<KW_OGR;
function kwZor(l){const dr=kwDurumlar();return (l||kwHepsi()).filter(x=>kwZorMu(dr[x.id])).sort((a,b)=>dr[b.id][3]-dr[a.id][3])}
const kwKonu=k=>k==='zor'?kwZor():k==='ben'?kwBen():kwHaz(KWC.d).filter(x=>x.k===k);
const kwKonuAd=k=>k==='zor'?T('Zorlandıkların'):k==='ben'?T('Kelimelerim'):T((KW_KONU.find(x=>x[0]===k)||[])[1]||'');
const kwDilAd=d=>T((KW_DIL.find(x=>x[0]===(d||KWC.d))||[])[1]||'');
const kwYeniHak=()=>KWC.y||10;
/* Seçilen seviyenin konusu mu */
const KW_UST=new Set(KW_KONU.filter(x=>x[3]===2).map(x=>x[0])),kwSevi=k=>KW_UST.has(k)===(KWC.v===2);
/* Bugün: tekrar zamanı gelenler (en eskisi önce) ve günlük paydan kalan yeni kelimeler (kendi kelimeleri, seçilen seviye, öbür seviye).
   Günün hedefi bu listedir: kal = kalan kart, bit = bugün yapılan kart (sıradaki tekrarı bugünden sayılmış kelime). "Biliyorum" denenler
   yapılmış sayılmaz (kwBildi): yerlerine başka yeni kelime gelir, liste kısalmaz. */
function kwBugun(l){
  const t=today(),dr=kwDurumlar(),son=KW_ARA.map(n=>tkAdd(t,n)),yap=s=>!!s&&s[1]===son[s[0]];
  let bas=0;for(const x of Object.values(dr))if(x[2]===t)bas++;
  const tek=l.filter(x=>dr[x.id]&&dr[x.id][1]<=t).sort((a,b)=>dr[a.id][1]<dr[b.id][1]?-1:dr[a.id][1]>dr[b.id][1]?1:dr[a.id][0]-dr[b.id][0]);
  const y=l.filter(x=>!dr[x.id]),on=x=>x.k==='ben'||kwSevi(x.k);
  const hak=Math.max(0,kwYeniHak()-bas);
  return {tek,yeni:y.filter(on).concat(y.filter(x=>!on(x))),hak,kal:tek.length+Math.min(y.length,hak),bit:l.filter(x=>yap(dr[x.id])).length};
}
/* Bugün çalışıldı ve seçili dilin listesinde kart kalmadı */
const kwListeBitti=()=>kwSayi(today())>0&&!kwBugun(kwHepsi()).kal;
/* Üst üste çalışılan günler: şimdiki ve en uzun. Takvim haftası başına (Y Takvim'in ilk günüyle) bir boş gün seriyi bozmaz ama güne de sayılmaz;
   aynı haftada ikinci boş gün gelince seri birinci boş günden sonrasına iner. Bugün henüz çalışılmadıysa boş sayılmaz.
   n: seri, m: son boş günden (bos) beri çalışılan gün. Silinen eski günlerin rekoru KWC.u'da kalır. */
function kwSeri(){
  const t=today(),g=[...new Set([...Object.keys(KWS),...Object.keys(kwBek.s)])].filter(g=>g<=t&&kwSayi(g)>0).sort(),haf=g=>Math.floor((tkN(g)+4-tkFirst())/7);
  let n=0,m=0,uzun=KWC.u||0,bos='';
  if(g.length)for(let d=g[0];d<=t;d=tkAdd(d,1)){
    if(kwSayi(d)>0){n++;m++;uzun=Math.max(uzun,n)}
    else if(d<t){if(bos&&haf(bos)===haf(d))n=m;m=0;bos=d}
  }
  return {n,uzun};
}

/* ---------- Seslendirme: tarayıcının konuşma özelliği. Cihazda yüklü ses önce gelir; yoksa tarayıcının internetteki sesi kullanılabilir ---------- */
const kwSesVar='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
const kwYalin=s=>s.replace(/\s*\([^)]*\)/g,'').trim();
/* Telefonda dilin sesi: önce cihazdaki, sonra bölgesi de tutan (Brezilya Portekizcesi); Boşnakça yoksa çok yakın olan Hırvatça ya da Sırpça */
function kwSesBul(d){
  const b=(KW_DIL.find(x=>x[0]===d)||[])[2],bol=v=>v.lang.replace('_','-')===b;
  const l=speechSynthesis.getVoices().slice().sort((p,r)=>r.localService-p.localService||bol(r)-bol(p));
  for(const k of d==='bs'?['bs','hr','sr']:[d]){const v=l.find(x=>x.lang.toLowerCase().slice(0,2)===k);if(v)return v}
  return l.length?null:undefined;
}
/* Uyarı kendiliğinden kapanır: açık kalınca diğer ekranların başlığındaki düğmeleri de kapatıyordu */
let kwUyari='',kwUyariT=0;
const kwSesUyar=()=>kwUyar(T`Telefonunda ${kwDilAd()} sesi yok. Telefonun metin okuma ayarından ekleyebilirsin.`);
function kwUyar(s){
  kwUyari=s;
  $('tkToastT').textContent=kwUyari;$('tkToast').hidden=false;
  clearTimeout(kwUyariT);kwUyariT=setTimeout(kwUyariSil,6000);
}
/* Bu arada bir hatırlatma geldiyse o kalır */
function kwUyariSil(){if(kwUyari&&$('tkToastT').textContent===kwUyari)$('tkToast').hidden=true;kwUyari=''}
window.addEventListener('hashchange',kwUyariSil);
/* oto: kendiliğinden okuma; ses yoksa her kartta uyarı çıkmaz. yavas: dinleme sorusunda ağır okuma */
function kwSoyle(w,oto,yavas){
  if(!kwSesVar||oto&&(!KWC.o||kwO&&kwO.sus))return;
  const v=kwSesBul(KWC.d);
  if(v===null){if(!oto)kwSesUyar();return}
  const u=new SpeechSynthesisUtterance((kwYalin(w)||w).replace(/ \/ /g,', ')); // "jij / je": çizgi okunmasın
  u.lang=v?v.lang:KW_DIL.find(x=>x[0]===KWC.d)[2];if(v)u.voice=v;u.rate=yavas?.55:.9;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
const kwSesDug=w=>kwSesVar?`<button type="button" class="round kwses" data-kws="${esc(w)}" aria-label="${T`Dinle: ${esc(w)}`}"><svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg></button>`:'';
const kwYab=(w,et)=>`<${et||'b'}${et&&/[^\s-]{15}/.test(w)?' class="kwuz"':''} lang="${KWC.d}">${esc(w)}</${et||'b'}>`;
/* Örnek cümle: dinlenebilir; hazır cümlenin altında çevirisi */
const kwOrn=x=>x.o?`<div class="kwor"><div class="kww"><p class="kwo" lang="${KWC.d}">${esc(x.o)}</p>${kwSesDug(x.o)}</div>${x.c?`<p class="mute">${esc(x.c)}</p>`:''}</div>`:'';
$('kw').addEventListener('click',e=>{const b=e.target.closest('[data-kws]');if(b)kwSoyle(b.dataset.kws,false,!!b.dataset.kwy)});

/* ---------- Ana ekran ---------- */
/* Aynı içerik yeniden çizilmez: dokunulan düğme odakta kalır */
function kwHtml(id,h){const e=$(id);if(e.kwH!==h){e.kwH=h;e.innerHTML=h}}
$('kwDilB').innerHTML=KW_DIL.map(([d,ad,,u])=>`<button type="button" class="ghost" data-kwd="${d}">${T(u||ad)}</button>`).join('');
$('kwDil').innerHTML=KW_DIL.map(([d,ad,,u])=>`<option value="${d}">${T(u||ad)}</option>`).join('');
$('kwYeni').innerHTML=KW_YENI.map(n=>`<option value="${n}">${T`${n} kelime`}</option>`).join('');
/* Kelime grubunun satırı: adı, öğrenilen sayısı, çubuğu (koyu: öğrenilen, açık: öğreniliyor; bir kelime bile görünür). n: kelime, o: öğrenilen, iy: bunlardan
   iyice yerleşen, bs: başlanan. uc: çubukta iyice yerleşenler ayrı (İlerleme ekranı) */
function kwGrupSay(c,dr){const say=k=>c.filter(x=>dr[x.id]&&dr[x.id][0]>=k).length;return {n:c.length,o:say(KW_OGR),iy:say(KW_IYI),bs:say(1)}}
function kwGrup(ad,{n,o,iy,bs},uc){
  const y=x=>x?Math.max(1,Math.round(x/n*100)):0;
  return `<b>${esc(ad)}</b><small class="mute">${!n?T('Kendi kelimelerini ekle'):bs?T`${o} / ${n} öğrenildi`:T`${n} kelime`}</small>${bs?`<i aria-hidden="true">${(uc?[iy,o-iy,bs-o]:[o,bs-o]).map(x=>`<span style="width:${y(x)}%"></span>`).join('')}</i>`:''}`;
}
const kwKutu=l=>l.map(([v,k])=>`<div><b class="num">${v}</b><span>${k}</span></div>`).join('');
function kwRenderAna(){
  const y=kwLoaded(),d=KWC.d,v=kwVar();
  $('kwBos').hidden=v;$('kwDolu').hidden=!v;$('kwAdd').hidden=$('kwAra').hidden=!v||location.hash!=='#kelime';
  $('kwBosT').textContent=!y?yukYazi():d||kwIste||kwDHata?kwDYazi():T('Hangi dilde kelime çalışmak istiyorsun? Sonradan değiştirebilir, birden çok dil çalışabilirsin.');$('kwDilB').hidden=!y;
  /* Hazır kelimelerin anlamı uygulamanın dilinde: o dilin kendisi seçilmez (önceden seçilmişse kalır, anlamı Türkçe) */
  for(const e of [...$('kwDilB').children,...$('kwDil').options]){const k=e.dataset.kwd||e.value;e.hidden=e.disabled=DIL!=='tr'&&k===DIL&&k!==d}
  if(!v)return;
  $('kwDil').value=kwIste||d;$('kwYeni').value=kwYeniHak();$('kwOto').checked=!!KWC.o;$('kwDin').checked=KWC.l!==0;$('kwPek').checked=KWC.a!==0;$('kwOtoW').hidden=$('kwDinW').hidden=!kwSesVar;
  const l=kwHepsi(),b=kwBugun(l),n=Math.min(b.yeni.length,b.hak),dr=kwDurumlar();
  $('kwBT').textContent=!b.kal?T('Bugünlük tamam. İstersen biraz daha çalış.'):(x=>b.bit?T`Kalan: ${x}`:x)([b.tek.length&&T`${b.tek.length} tekrar`,n&&T`${n} yeni kelime`].filter(Boolean).join(', '));
  $('kwGo').textContent=b.kal?T('Çalışmaya başla'):T('Biraz daha çalış');
  const ogr=l.filter(x=>dr[x.id]&&dr[x.id][0]>=KW_OGR).length;
  const tp=b.bit+b.kal,se=kwSeri();
  $('kwHP').max=tp||1;$('kwHP').value=tp?b.bit:1;$('kwHT').textContent=(tp?T`${b.bit} / ${tp} kart`:'')+(b.kal?'':' ✓');
  kwHtml('kwSay',kwKutu([[ogr,T('Öğrenilen')],[se.n,T('Üst üste gün')],[se.uzun,T('En uzun seri')]]));
  /* Sıra: zorlandıkların (varsa), kendi kelimelerin, başlanan konular, yeni konular, biten konular; ilk KW_ILK satır, gerisi "Tümünü göster" ile */
  for(const b of $('kwSev').children){const on=(b.dataset.kwv==='2')===(KWC.v===2);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  const s=['ben',...KW_KSIRA.map(x=>x[0]).filter(kwSevi)].map(k=>{
    const g=kwGrupSay(l.filter(x=>x.k===k),dr);
    return Object.assign({k,r:k==='ben'?0:!g.bs?2:g.o<g.n?1:3},g);
  }).sort((a,b)=>a.r-b.r),zor=kwZor(l).length;
  if(zor)s.unshift({k:'zor',n:zor,o:0,bs:0});
  $('kwLT').hidden=s.length<=KW_ILK;$('kwLT').textContent=kwTum?T('Daha az göster'):T`Tümünü göster (${s.length})`;$('kwLT').setAttribute('aria-expanded',kwTum);
  kwHtml('kwL',(kwTum?s:s.slice(0,KW_ILK)).map(g=>`<button type="button" class="kwk" data-kwk="${g.k}">${kwGrup(kwKonuAd(g.k),g)}</button>`).join(''));
}
/* Kelimeleri telefonda olmayan dil önce iner, sonra seçilir; inemezse önceki dilde kalınır */
function kwDilSec(d){
  if(!kwLoaded()||!kwDilOkMu(d))return;
  kwIste=kwDHata='';
  if(!kwDVar(d)){
    kwIste=d;kwRender();kwSt();
    kwDilYukle(d).then(ok=>{
      if(kwIste!==d)return;
      if(ok)return kwDilSec(d);
      kwIste='';kwDHata=d;if(kwVar()){kwUyar(kwDYazi());kwDHata=''}
      kwRender();kwSt();
    });
  }else if(d===KWC.d){kwRender();kwSt()}
  else{kwYaz();KWC=Object.assign({},KWC,{d});kwCfgYaz()}
}
$('kwDilB').addEventListener('click',e=>{const b=e.target.closest('[data-kwd]');if(b)kwDilSec(b.dataset.kwd)});
$('kwDil').addEventListener('change',()=>kwDilSec($('kwDil').value));
/* İnmekte olan dil, Y Kelime'nin ana ekranından çıkılınca kendiliğinden seçilmez */
window.addEventListener('hashchange',()=>{if(kwIste&&location.hash!=='#kelime'){kwIste='';kwSt()}});
$('kwYeni').addEventListener('change',()=>{KWC=Object.assign({},KWC,{y:+$('kwYeni').value});kwCfgYaz()});
$('kwOto').addEventListener('change',()=>{KWC=Object.assign({},KWC);if($('kwOto').checked)KWC.o=1;else delete KWC.o;kwCfgYaz()});
$('kwDin').addEventListener('change',()=>{KWC=Object.assign({},KWC);if($('kwDin').checked)delete KWC.l;else KWC.l=0;kwCfgYaz()});
$('kwPek').addEventListener('change',()=>{KWC=Object.assign({},KWC);if($('kwPek').checked)delete KWC.a;else KWC.a=0;kwCfgYaz()});
$('kwGo').addEventListener('click',()=>{kwK=null;kwO=null;location.hash='kwcalis'});
$('kwSev').addEventListener('click',e=>{const b=e.target.closest('[data-kwv]');if(!b||(b.dataset.kwv==='2')===(KWC.v===2))return;KWC=Object.assign({},KWC);if(b.dataset.kwv==='2')KWC.v=2;else delete KWC.v;kwCfgYaz()});
$('kwLT').addEventListener('click',()=>{kwTum=!kwTum;kwRenderAna()});
$('kwL').addEventListener('click',e=>{
  const b=e.target.closest('[data-kwk]');if(!b)return;
  kwK=b.dataset.kwk;$('kwQ').value='';kwSakla();location.hash='kwkonu';
});
$('kwAdd').addEventListener('click',()=>{kwF=null;location.hash='kwform'});

/* ---------- İlerleme ---------- */
/* Yatay çubuklar: [ad, sayı]; en büyük sayı tam boy */
const kwCubuk=l=>{const b=Math.max(1,...l.map(x=>x[1]));return l.map(([ad,n])=>`<div class="kwcb"><span>${ad}</span><i aria-hidden="true"><i style="width:${n?Math.max(2,Math.round(n/b*100)):0}%"></i></i><b class="num">${n}</b></div>`).join('')};
function kwRenderIlerle(){
  const y=kwVar();$('kwIK').hidden=!y;$('kwIY').hidden=y;if(!y){$('kwIY').textContent=kwYok();return}
  const t=today(),h=KWC.h||KW_HED[0],bt=kwListeBitti(),se=kwSeri();let ay=0;for(let i=0;i<30;i++)ay+=kwSayi(tkAdd(t,-i));
  kwHtml('kwIS',kwKutu([[se.n,T('Üst üste gün')],[se.uzun,T('En uzun seri')],[ay,T('Cevap (30 gün)')]]));
  /* Son beş hafta: hafta, Y Takvim'deki ilk günle başlar */
  const ilk=tkAdd(t,-28-(tkDate(t).getDay()-tkFirst()+7)%7),g=Array.from({length:35},(_,i)=>tkAdd(ilk,i));
  kwHtml('kwIG',g.slice(0,7).map(d=>`<i aria-hidden="true">${TK_DS[tkDate(d).getDay()]}</i>`).join('')+g.map(d=>{
    const n=kwSayi(d),b=d===t?' bu':'',ok=KWB.includes(d)||d===t&&bt||d<KW_TEK&&n>=h;
    return d>t?`<span class="gel">${+d.slice(8)}</span>`:`<span class="${ok?'ok':n?'yari':''}${b}" role="img" aria-label="${ok?T`${tkLong(d)}: ${n} cevap, liste tamam`:T`${tkLong(d)}: ${n} cevap`}">${+d.slice(8)}</span>`;
  }).join(''));
  const l=kwHepsi(),dr=kwDurumlar(),k=[0,0,0,0];for(const x of l){const s=dr[x.id];k[!s?3:s[0]<KW_OGR?2:s[0]<KW_IYI?1:0]++}
  $('kwID').textContent=T`${kwDilAd()} kelimeler¦durum`;
  /* Seviyeler ve kendi kelimeleri: ne kadarı öğrenildi */
  const sv=x=>x.k==='ben'?2:KW_UST.has(x.k)?1:0;
  kwHtml('kwISV',[T('Temel seviye'),T('Bir üst seviye'),T('Kelimelerim')].map((ad,i)=>[ad,kwGrupSay(l.filter(x=>sv(x)===i),dr)]).filter(x=>x[1].n).map(([ad,g])=>`<div class="kwk">${kwGrup(ad,g,true)}</div>`).join(''));
  /* Çubuk renklerinin anlamı ve sayıları; ana ekrandaki "Öğrenilen", ilk ikisinin toplamıdır */
  kwHtml('kwIDL',[T('İyice yerleşti'),T('Yeni öğrenildi'),T('Öğreniliyor')].map((ad,i)=>`<span><i class="kwr${i+1}" aria-hidden="true"></i>${ad}: <b class="num">${k[i]}</b></span>`).join('')+`<span>${T`Henüz çalışılmadı: ${k[3]}`}</span>`);
  /* En çok yanılınanlar: "Zorlandıkların"dan farklı olarak öğrenilmiş olanlar da görünür. Kapalı başlıkta ilk üçü yazar */
  const yn=x=>dr[x.id]&&dr[x.id][3]||0,z=l.filter(x=>yn(x)>=KW_ZOR).sort((a,b)=>yn(b)-yn(a)||dr[a.id][0]-dr[b.id][0]).slice(0,KW_IZOR),zor=kwZor(l).length;
  $('kwIZW').hidden=!z.length;$('kwIZT').hidden=!zor;$('kwIZT').textContent=`${T('Zorlandıkların')} (${zor})`;
  kwHtml('kwIZO',z.slice(0,3).map(x=>kwYab(x.w,'span')).join(', ')+(z.length>3?'…':''));
  kwHtml('kwIZ',z.map(x=>`<div class="kwr"><button type="button" ${x.k==='ben'?'data-kwe':'data-kwn'}="${x.id}" class="kwrb">${kwYab(x.w)}<span>${esc(x.m)}</span></button><small class="mute">${T`${yn(x)} yanlış`}${dr[x.id][0]>=KW_OGR?`<span>✓ ${T('Öğrenildi')}</span>`:''}</small></div>`).join(''));
  /* Gecikmiş tekrarlar bugüne sayılır; listeden silinmiş kelimenin durumu sayılmaz */
  const s7=[0,0,0,0,0,0,0];for(const x of l){const s=dr[x.id];if(!s)continue;const f=Math.max(0,tkN(s[1])-tkN(t));if(f<7)s7[f]++}
  const b7=Math.max(1,...s7),gun=i=>tkDate(tkAdd(t,i));
  kwHtml('kwITL',s7.map((n,i)=>`<div${i?'':' class="bu"'} role="img" aria-label="${T`${!i?T('Bugün'):i===1?T('Yarın'):gun(i).toLocaleDateString(YEREL,{weekday:'long'})}: ${n} kart`}"><b class="num">${n}</b><i style="height:${n?Math.max(4,Math.round(n/b7*48)):0}px"></i><span>${TK_DS[gun(i).getDay()]}</span></div>`).join(''));
  /* Birden çok dil çalışılıyorsa her dilde öğrenilen */
  const dl=KW_DIL.map(([d,ad])=>{const v=kwVeriD(d).i,i=Object.values(Object.assign({},v,kwBek.i[d]));return [T(ad),i.filter(s=>s[0]>=KW_OGR).length,i.length]}).filter(x=>x[2]);
  $('kwILW').hidden=dl.length<2;$('kwILO').textContent=dl.map(x=>x[0]+' '+x[1]).join(', ');kwHtml('kwIL',kwCubuk(dl));
  $('kwIA').hidden=!z.length&&dl.length<2;
}
$('kwIZT').addEventListener('click',()=>{kwK='zor';kwSakla();location.hash='kwkonu'});
$('kwIZ').addEventListener('click',kwKelAc);

/* ---------- Konu: kelime listesi ---------- */
/* Telefon sayfayı yeniden yüklerse açık konu ve kelime oturumdan gelir */
function kwSakla(){try{sessionStorage.setItem('y-kw',kwK||'');sessionStorage.setItem('y-kwn',kwN||'');sessionStorage.setItem('y-kwi',kwUst);sessionStorage.setItem('y-kwa',$('kwAQ').value)}catch(e){/* kapalı */}}
function kwHatirla(){try{if(!kwK)kwK=sessionStorage.getItem('y-kw')||null;if(!kwN)kwN=sessionStorage.getItem('y-kwn')||null;if(!kwUst)kwUst=kwUstOku(sessionStorage.getItem('y-kwi'))}catch(e){/* kapalı */}}
/* Listedeki kelime: dokununca ayrıntısı açılır (kwKelAc); sag: sağındaki yazı ya da düğme */
const kwDurAd=s=>!s?T('Yeni'):s[0]>=KW_OGR?T('Öğrenildi'):T('Öğreniliyor');
const kwSatir=(x,sag)=>`<div class="kwr"><button type="button" ${x.k==='ben'?'data-kwe':'data-kwn'}="${x.id}" class="kwrb">${kwYab(x.w)}<span>${esc(x.m)}</span>${kwNot(x.id)?`<span class="kwnt">${esc(kwNot(x.id))}</span>`:''}</button>${sag}${kwSesDug(x.w)}</div>`;
function kwRenderKonu(){
  kwHatirla();
  if(!kwKonuAd(kwK))kwK='ben';
  const y=kwVar(),ben=kwK==='ben',zor=kwK==='zor';
  $('kwKK').hidden=!y;$('kwKY').hidden=y;if(!y){$('kwKY').textContent=kwYok();return}
  const c=kwKonu(kwK),dr=kwDurumlar(),q=ben?kwSade($('kwQ').value,true):'',l=q?c.filter(x=>kwSade(x.w+' '+x.m,true).includes(q)):c;
  $('kwKT').textContent=kwKonuAd(kwK);
  $('kwKGo').hidden=!c.length;$('kwKGo').textContent=ben?T('Kelimelerimi çalış'):zor?T('Bu kelimeleri çalış'):T('Bu konuyu çalış');$('kwKHep').hidden=ben||zor||!c.some(x=>!dr[x.id]);$('kwQW').hidden=!ben||c.length<10&&!$('kwQ').value;
  $('kwKBen').hidden=!ben;$('kwKBos').hidden=!!c.length||zor;$('kwKZor').hidden=!zor;
  $('kwKZor').textContent=c.length?T('Birkaç kez yanıldığın kelimeler. Kelimeyi yüksek sesle söyle, sesini bildiğin bir kelimeye ya da gözünde canlanan bir görüntüye bağla. Öğrenince listeden çıkar. Kelimeye dokunup kendine bir hatırlatma notu yazabilirsin.'):T('Şu an zorlandığın kelime yok.');
  kwHtml('kwKL',l.slice(0,KW_GOR).map(x=>{
    const s=dr[x.id],ad=kwDurAd(s);
    return kwSatir(x,s&&(ben||zor||s[2]||s[0]<KW_ARA.length-1)?`<small class="mute">${ad}</small>`:ben?`<small class="mute">${T('Yeni')}</small>`:`<button type="button" class="lk" data-kwb="${x.id}" aria-pressed="${!!s}" aria-label="${T`${esc(x.w)}: biliyorum`}">${s?'✓ ':''}${T('Biliyorum')}</button>`)}).join('')+(l.length>KW_GOR?`<p class="mute">${T`İlk ${KW_GOR} kelime görünüyor. Diğerleri için ara.`}</p>`:l.length||!c.length?'':`<p class="mute">${T('Bu aramaya uyan kelime yok.')}</p>`));
}
$('kwQ').addEventListener('input',kwRenderKonu);
/* Aralığın bir gün sonrası: bugün sorulup bilinen kelimeden ayrılır, günün yapılan kartlarına girmez (kwBugun) */
const kwBildi=()=>[KW_ARA.length-1,tkAdd(today(),KW_ARA[KW_ARA.length-1]+1),''];
/* Listede kelimeye dokununca: kendi kelimesiyse form, hazır kelimeyse ayrıntısı */
function kwKelAc(e){
  const d=e.target.closest('[data-kwe]'),n=e.target.closest('[data-kwn]');
  if(d){kwF=d.dataset.kwe;location.hash='kwform'}
  else if(n){kwN=n.dataset.kwn;kwSakla();location.hash='kwnot'}
}
$('kwKL').addEventListener('click',e=>{
  const b=e.target.closest('[data-kwb]');
  if(b){const id=b.dataset.kwb;kwPut(null,{i:{[id]:kwDur(id)?null:kwBildi()}});const y=$('kwKL').querySelector(`[data-kwb="${id}"]`);if(y)y.focus({preventScroll:true})}
  else kwKelAc(e);
});
$('kwKHep').addEventListener('click',()=>{
  const l=kwKonu(kwK).filter(x=>!kwDur(x.id)),yaz=f=>Object.fromEntries(l.map(x=>[x.id,f()])),dil=KWC.d;if(!l.length)return;
  kwPut(null,{i:yaz(kwBildi)});undoBar(T`${l.length} kelime biliniyor sayıldı`,()=>kwPut(null,{i:yaz(()=>null)},dil));
});
$('kwKGo').addEventListener('click',()=>{kwO=null;location.hash='kwcalis'});
$('kwKEk').addEventListener('click',()=>{kwF=null;location.hash='kwform'});
$('kwKTop').addEventListener('click',()=>{location.hash='kwtoplu'});

/* ---------- Bütün kelimelerde arama ----------
   Kelimede de anlamda da aranır, örnek cümlede değil. Büyük harf, aksan ve tanımlık fark etmez, parantez içi de bulunur ("sıra": kuyruk (sıra)).
   Sıra: tam uyan, içinde o kelime geçen, öyle başlayan, içinde öyle başlayan kelime olan, üç harften sonra ortasında geçen; eşitlikte kısa olan. */
const KW_AMAX=50,kwAnh=new WeakMap();
/* Metnin aranan halleri: p tanımlıksız karşılıkları, k bunların ae, dj gibi yazımları sadeleşmişi, t olduğu gibi */
function kwAnhYap(s,d){
  const l=kwParca(s).flatMap(k=>[kwYalin(k),kwAcik(k)]),f=ara=>[...new Set(l.map(k=>kwSade(ara?kwSoy(k,d):k,ara,d)))].filter(Boolean);
  return {p:f(true),k:f(false),t:kwSade(kwAcik(s),true)};
}
const kwAraPu=(t,q)=>t===q?0:(' '+t+' ').includes(' '+q+' ')?1:t.startsWith(q)?2:(' '+t).includes(' '+q)?3:q.length>2&&(t.includes(q)||t.replace(/ /g,'').startsWith(q.replace(/ /g,'')))?4:9;
/* En iyi uyum: binliği sıra, gerisi uzunluk; uymuyorsa 9000 ve üstü. Olduğu gibi yazılış ("der tisch"), birkaç kelime aranıyorsa önde ("der ti"),
   tek kelimeyse en sondadır: "de" yazınca önce "der …"ler gelmesin */
function kwAraEn(y,q){
  const en=(l,z,ek)=>Math.min(9e3,...l.map(x=>kwAraPu(x,z)*1e3+x.length+ek)),t=en([y.t],q.t,0),p=q.p[0],k=q.k[0];
  return Math.min(t<4e3?t+(q.t.includes(' ')?-500:5e3):9e3,p?en(y.p,p,0):9e3,k?en(y.k,k,500):9e3);
}
function kwAraBul(s){
  const d=KWC.d,md=DIL===d?'tr':DIL,a=s.replace(/[,;/()]/g,' '),qw=kwAnhYap(a,d),qm=kwAnhYap(a,md);if(!qw.t)return [];
  return kwHepsi().map(x=>{
    let y=kwAnh.get(x);if(!y)kwAnh.set(x,y=[kwAnhYap(x.w,d),kwAnhYap(x.m,md)]);
    return [x,Math.min(kwAraEn(y[0],qw),kwAraEn(y[1],qm))];
  }).filter(y=>y[1]<9e3).sort((a,b)=>a[1]-b[1]).map(y=>y[0]);
}
function kwRenderAra(){
  const y=kwVar(),s=$('kwAQ').value.trim();$('kwAK').hidden=!y;$('kwAY').hidden=y;if(!y){$('kwAY').textContent=kwYok();return}
  const l=s?kwAraBul(s):[],dr=kwDurumlar();
  $('kwAS').textContent=!s?T('Kelimeyi ya da anlamını yaz; kendi eklediklerin de bulunur.'):!l.length?T('Bu aramaya uyan kelime yok.'):l.length>KW_AMAX?T`${l.length} kelimeden ilk ${KW_AMAX} tanesi. Birkaç harf daha yaz.`:T`${l.length} kelime`;
  $('kwAEk').hidden=!s||!!l.length;
  kwHtml('kwAL',l.slice(0,KW_AMAX).map(x=>kwSatir(x,`<small class="mute">${kwDurAd(dr[x.id])}</small>`)).join(''));
}
/* Ana ekrandan boş açılır, imleç kutuda. Kelimeden dönünce ya da sayfa yeniden yüklenince aranan durur ve klavye sonuçları kapatmaz. */
function kwAraAc(){
  const q=$('kwAQ');
  if(navFrom==='kelime'){q.value='';kwSakla();formOdak('kwara','kwAQ')}
  else if(!q.value)try{q.value=sessionStorage.getItem('y-kwa')||''}catch(e){/* kapalı */}
  kwRenderAra();
}
$('kwAQ').addEventListener('input',()=>{kwSakla();kwRenderAra()});
$('kwAF').addEventListener('submit',e=>{e.preventDefault();$('kwAQ').blur()}); // klavyedeki "Ara": klavye kapanır, sonuçlar görünür
$('kwAL').addEventListener('click',kwKelAc);
/* Bulunamayan kelime forma taşınır: anlamını bilmeden zaten eklenemeyeceği için yazılan, kelimenin kendisi sayılır */
$('kwAEk').addEventListener('click',()=>{kwF=null;kwFIlk=kwMetin($('kwAQ').value,KW_WMAX);location.hash='kwform'});

/* ---------- Çalışma ---------- */
function kwKaristir(l){const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* Sıradaki kartlar: tekrarlar, sonra yeniler; ikisi de yoksa fazladan yeni kelime, o da yoksa en az bilinenler */
function kwSira(){
  const l=kwK?kwKonu(kwK):kwHepsi(),b=kwBugun(l),y=n=>b.yeni.slice(0,n).map(x=>({x,tanit:true}));
  if(kwK==='zor')return b.tek.concat(kwKaristir(l.filter(x=>!b.tek.includes(x)))).slice(0,KW_OTURUM).map(x=>({x})); // zamanı gelmeyen de sorulur; karışık: 20'den çoksa hep aynıları gelmesin
  let s=b.tek.map(x=>({x})).concat(y(kwK?kwYeniHak():b.hak));
  if(!s.length)s=y(kwYeniHak());
  if(!s.length)s=kwKaristir(l).sort((p,r)=>(kwDur(p.id)||[0])[0]-(kwDur(r.id)||[0])[0]).map(x=>({x}));
  return s.slice(0,KW_OTURUM);
}
function kwBasla(){
  const q=kwSira(),sus=!!kwO&&kwO.sus;kwO={q,n:q.length,bit:0,dog:0,bil:0,yan:new Set(),gor:new Map(),pek:null,gun:today(),once:kwSayi(today()),kal:kwBugun(kwHepsi()).kal,dil:KWC.d,sus};kwSor();
}
const KW_ART={de:['der','die','das'],fr:['le','la','les',"l'"],es:['el','la','los','las'],it:['il','lo','la','i','gli','le',"l'"],pt:['o','a','os','as'],nl:['de','het'],sv:['en','ett']};
const KW_ONEK={de:'ein|eine',en:'to|the|a|an',fr:'un|une|des',es:'un|una|unos|unas',it:'un|uno|una',bs:'-',pt:'um|uma|uns|umas|à|às',nl:'een',sv:'att'};
const kwArt=(s,d)=>{const m=/^(\p{L}+)( |['’])/u.exec(s.trim().toLowerCase());return m&&(KW_ART[d]||[]).find(a=>a===(m[2]===' '?m[1]:m[1]+"'"))||''};
/* Baştaki tanımlık ("der", "a") ve İngilizce "to" gibi ek atılır */
const kwSoy=(x,d=KWC.d)=>{const a=kwArt(x,d);return a?x.slice(a.length).trim():x.replace(new RegExp('^('+(KW_ONEK[d]||'-')+') +(?=.)','iu'),'')};
/* Karşılaştırma için sade yazım: büyük harf, aksan, noktalama ve tanımlık fark etmez; ä yerine ae, đ yerine dj de olur. ara: tanımlık ve ae, dj kalsın; d: metnin dili */
function kwSade(s,ara,d=KWC.d){
  let x=kwYalin(s).trim().toLowerCase();if(!ara)x=kwSoy(x,d);
  x=x.replace(/ı/g,'i').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/đ/g,'d').replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(!ara&&d==='de')x=x.replace(/([aou])e/g,'$1');
  if(!ara&&d==='bs')x=x.replace(/dj/g,'d');
  return x.replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
/* Aksanıyla yazım, tanımlıksız. Cevap aksanı atılınca tutsa da listedeki başka bir kelimeyse (schön yerine schon, sí yerine si) doğru sayılmaz. */
function kwTam(s){
  return kwSoy(s.replace(/[()]/g,' ').trim().toLowerCase().normalize('NFC')).replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function kwBaskaMi(c,w){
  const x=kwTam(c),f=z=>kwParca(z).some(k=>kwTam(k)===x||kwTam(kwYalin(k))===x);
  return !f(w)&&kwHepsi().some(z=>f(z.w));
}
/* Yazılan cevap doğru mu; "Auto / Wagen" gibi birkaç karşılıktan biri yeter, parantez içi yazılsa da yazılmasa da olur.
   Boşluk ve kısa çizgi fark etmez (e-mail, email). Yanlış tanımlık (das Hund) yanlıştır, tanımlıksız yazmak değil. */
const kwAcik=s=>s.replace(/[()]/g,'').trim();
function kwDogruMu(c,w){
  const y=kwAcik(c),x=kwSade(y),a=kwArt(y,KWC.d);
  return !!x&&!kwBaskaMi(y,w)&&[w,...kwParca(w)].flatMap(k=>[kwYalin(k),kwAcik(k)]).some(k=>{const b=kwArt(k,KWC.d);return x.replace(/ /g,'')===kwSade(k).replace(/ /g,'')&&(!a||!b||a===b)});
}
/* a, b'nin küçük yazım hatalısı mı: yan yana iki harf yer değiştirmiş ya da çift harf tek (tek harf çift) yazılmış. Farklı, eksik ya da fazla
   harf sayılmaz (Kirche ile Kirsche, madre ile padre başka kelimeler); son harf tutmalı: orası çekim ya da cinsiyet olabilir.
   Anlamı değiştirenler de sayılmaz: İtalyanca, Fransızca, İngilizce, Portekizce, Felemenkçe, İsveççede çift harf (capello, poison, desert, carro, spellen, villa),
   Almancada ve Felemenkçede ie/ei (schrieben, bieden). */
function kwTekFark(a,b){
  if(a===b||Math.min(a.length,b.length)<5||a[a.length-1]!==b[b.length-1])return false;
  const cift=s=>s.replace(/(.)\1+/gu,'$1');
  if(Math.abs(a.length-b.length)===1)return !['it','fr','en','pt','nl','sv'].includes(KWC.d)&&cift(a)===cift(b);
  let i=0;while(a[i]===b[i])i++;
  if((KWC.d==='de'||KWC.d==='nl')&&/^(ie|ei)$/.test(a.slice(i,i+2)))return false;
  return a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
const kwParca=w=>w.split(/[/,;](?![^(]*\))/);
/* Küçük yazım hatası: tanımlığı doğru ve (tanımlığına bakmadan) listedeki başka bir kelime değil */
function kwYakinMi(c,w){
  const y=kwAcik(c),x=kwSade(y),a=kwArt(y,KWC.d);
  return kwParca(w).some(k=>{const b=kwArt(k,KWC.d);return kwTekFark(x,kwSade(k))&&(!a||!b||a===b)})&&!kwHepsi().some(z=>kwParca(z.w).some(k=>kwSade(k)===x));
}
/* Telefon klavyesinde bulunmayabilen harfler: yazı kutusunun altında düğme olarak durur */
const KW_HARF={de:'äöüß',fr:'éèêàçùîôœ',es:'áéíóúñü',it:'àèéìòù',bs:'čćšžđ',pt:'áâãàçéêíóôõú',nl:'éëïöü',sv:'åäöé',pl:'ąćęłńóśźż'};
const kwHarfler=()=>[...(KW_HARF[KWC.d]||'')].map(h=>`<button type="button" class="ghost" data-kwh="${h}" lang="${KWC.d}">${h}</button>`).join('');
function kwHarfYaz(g,h){
  if(g.readOnly||g.value.length>=g.maxLength)return;
  const s=g.selectionStart,o=g.value.slice(0,s);
  g.setRangeText(KWC.d==='de'&&h!=='ß'&&/^\s*(der|die|das)\s+$/i.test(o)?h.toUpperCase():h,s,g.selectionEnd,'end');
  g.dispatchEvent(new Event('input',{bubbles:true}));g.focus();
}
/* Düğmeye basınca odak yazı kutusunda kalsın, klavye kapanmasın */
$('kw').addEventListener('mousedown',e=>{if(e.target.closest('[data-kwh]')||$('kwYI')&&e.target.closest('[data-kws]'))e.preventDefault()});
$('kw').addEventListener('click',e=>{const b=e.target.closest('[data-kwh]');if(b)kwHarfYaz($(b.closest('#kwFF')?'kwFW':'kwYI'),b.dataset.kwh)});
/* Soru türü kelime oturdukça zorlaşır: anlamını seç → karşılığını seç → (Almanca isim) der/die/das ya da cümlede boşluk → yaz */
function kwTur(k){
  const s=kwDur(k.x.id);if(k.tekrar||!s||s[0]<2)return 'sec';
  if(s[0]===2)return 'ters';
  if(s[0]===3)return KWC.d==='de'&&kwArt(k.x.w,'de')?'art':'ters';
  return 'yaz';
}
/* Dinleme sorusu (kelime yazıyla gösterilmez): 2–3. kutuda duyduğunun anlamını seç, sonra duyduğunu yaz. Kutu ve kimliğe göre bir var bir yok:
   her kelime iki türle de sorulur. Dilin sesi yoksa, internetsizken ses internetteyse, ayar kapalıysa ya da bu çalışmada susturulduysa sorulmaz. */
function kwDinMi(k){
  const s=kwDur(k.x.id);
  if(k.tekrar||!s||s[0]<2||KWC.l===0||kwO.sus||!kwSesVar||(s[0]+k.x.id.charCodeAt(k.x.id.length-1))%2||kwTur(k)==='art')return false;
  const v=kwSesBul(KWC.d);return !!v&&(v.localService||navigator.onLine);
}
/* Cümlede boşluk: örnek cümlede kelimenin sözlükteki hali tam bir kez geçiyorsa [önce, kelime, sonra], yoksa null.
   Çekimlenmiş kelime sorulmaz: hangi halin istendiği bilinemez. */
const kwKok=w=>kwSoy(kwYalin(kwIlk(w)));
function kwBosluk(x){
  const w=kwKok(x.w),o=x.o||'';if(!w||!o)return null;
  const r=new RegExp('(^|[^\\p{L}\\p{N}])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|[^\\p{L}\\p{N}])','giu'),m=r.exec(o);
  if(!m||r.exec(o))return null;
  const i=m.index+m[1].length,p=[o.slice(0,i),m[2],o.slice(i+m[2].length)];
  return /[\p{L}\p{N}]/u.test(p[0]+p[2])?p:null;
}
/* Boşluk sorusu: 3. kutuda şıklı, sonra dört kutuda bir yazarak (diğerlerinde dinleme ve düz yazma) */
function kwBosMu(k){
  const s=kwDur(k.x.id);
  return !k.tekrar&&!!s&&s[0]>2&&kwTur(k)!=='art'&&(s[0]===3||(s[0]+k.x.id.charCodeAt(k.x.id.length-1))%4===1)&&!!kwBosluk(k.x);
}
/* Yazarken kelimenin anlamı da görünür; kendi cümlenin çevirisi olmadığından şıklı soruda da */
function kwBosUst(x,yaz){
  const p=kwBosluk(x);
  return `<p class="mute">${yaz?T('Boşluğa gelen kelimeyi yaz'):T('Boşluğa hangisi gelir?')}</p><p class="kwbl" lang="${KWC.d}">${esc(p[0])}<span class="kwbo" role="img" aria-label="${T('boşluk')}"></span>${esc(p[2])}</p>${x.c?`<p class="mute">${esc(x.c)}</p>`:''}${yaz||!x.c?`<p class="kwm">${esc(x.m)}</p>`:''}`;
}
/* Birkaç karşılıktan ilki okunur; "der/die Angestellte" gibi ilk parça sadece tanımlıksa hepsi */
const kwIlk=w=>{const p=kwParca(w)[0].trim();return !p||(KW_ART[KWC.d]||[]).includes(p.toLowerCase())?w:p};
/* Yazarken anlam da görünür: aynı okunan başka kelimeyle (son, sun) karışmasın */
const kwDinUst=(x,s,m)=>`<p class="mute">${s}</p>${m?`<h2 class="kwq">${esc(x.m)}</h2>`:''}<div class="kwdn"><button type="button" class="btn" data-kws="${esc(kwIlk(x.w))}">${T('Dinle')}</button><button type="button" class="ghost" data-kws="${esc(kwIlk(x.w))}" data-kwy="1">${T('Yavaş dinle')}</button></div>`;
const kwSusDug=()=>`<button type="button" class="link" data-kwt="sus">${T('Şu an dinleyemiyorum')}</button>`;
/* Üç yanlış şık: önce aynı konudan; anlamı ya da yazılışı aynı olan şık olmaz */
function kwSik(x,alan){
  const l=kwHepsi(),out=[x],w=new Set([kwSade(x.w)]),m=new Set([x.m.toLocaleLowerCase('tr')]);
  for(const y of kwKaristir(l.filter(z=>z.k===x.k)).concat(kwKaristir(l.filter(z=>z.k!==x.k)))){
    if(out.length>3)break;
    const a=kwSade(y.w),b=y.m.toLocaleLowerCase('tr');if(w.has(a)||m.has(b))continue;
    w.add(a);m.add(b);out.push(y);
  }
  return kwKaristir(out).map(y=>y[alan]);
}
function kwSor(){
  const o=kwO,k=o.q[0];o.son=null;
  $('kwPr').max=o.n||1;$('kwPr').value=o.bit;$('kwPrT').textContent=o.bit+' / '+o.n;
  if(!k){
    if(!o.pek)o.pek=kwPekSec();
    const p=o.pek.shift();$('kwPrW').hidden=!p;$('kwPrT').textContent=p?T('Pekiştirme'):'';
    if(!p){kwYaz();kwSonuc()}else if(p.l)kwEsSor(p.l);else kwCumSor(p.x);
    return;
  }
  $('kwPrW').hidden=false;
  const x=k.x;
  if(k.tanit){
    kwKart(`<p class="mute">${T('Yeni kelime')}</p><div class="kww">${kwYab(x.w,'h2')}${kwSesDug(x.w)}</div><p class="kwm">${esc(x.m)}</p>${kwOrn(x)}${kwNotH(x.id)}`,
      `<button type="button" class="btn" data-kwt="ogren">${T('Öğreneceğim')}</button><button type="button" class="ghost" data-kwt="bil">${T('Zaten biliyorum')}</button>`);
    kwSoyle(x.w,true);
    return;
  }
  const din=kwDinMi(k),bos=!din&&kwBosMu(k),t=o.tur=din?kwDur(x.id)[0]<KW_OGR?'sec':'yaz':bos&&kwDur(x.id)[0]<KW_OGR?'bosluk':kwTur(k);
  if(t==='yaz'){
    kwKart(din?kwDinUst(x,T('Duyduğun kelimeyi yaz'),true):bos?kwBosUst(x,true):`<p class="mute">${T`${kwDilAd()} karşılığını yaz`}</p><h2 class="kwq">${esc(x.m)}</h2>`,
      `<form id="kwYF" novalidate><label class="fld">${T('Cevabın')}<input id="kwYI" type="text" maxlength="120" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="${KWC.d}" enterkeyhint="done"></label>${KW_HARF[KWC.d]?`<div class="kwh" role="group" aria-label="${T('Özel harfler')}">${kwHarfler()}</div>`:''}<button class="btn" type="submit">${T('Kontrol et')}</button><button type="button" class="ghost" data-kwt="bos">${T('Bilmiyorum')}</button>${din?kwSusDug():''}</form>`);
    $('kwYI').focus({preventScroll:true});if(din)kwSoyle(kwIlk(x.w),true);return;
  }
  const s=t==='art'?KW_ART.de:t==='bosluk'?kwSik(x,'w').map(kwKok):kwSik(x,t==='sec'?'m':'w'),yab=t!=='sec';o.sik=s;
  kwKart(din?kwDinUst(x,T('Duyduğun kelimenin anlamı hangisi?')):t==='sec'?`<p class="mute">${T('Anlamı hangisi?')}</p><div class="kww">${kwYab(x.w,'h2')}${kwSesDug(x.w)}</div>`
    :t==='bosluk'?kwBosUst(x)
    :t==='art'?`<p class="mute">${T('Hangi tanımlık?')}</p>${kwYab(x.w.replace(/^\S+ /,'… '),'h2')}<p class="kwm">${esc(x.m)}</p>`
    :`<p class="mute">${T`${kwDilAd()} karşılığı hangisi?`}</p><h2 class="kwq">${esc(x.m)}</h2>`,
    `<div class="kws${t==='art'?' kw3':''}">${s.map((y,i)=>`<button type="button" class="ghost" data-kwc="${i}"${yab?` lang="${KWC.d}"`:''}>${esc(y)}</button>`).join('')}</div>${din?kwSusDug():''}`);
  if(t==='sec')kwSoyle(din?kwIlk(x.w):x.w,true);
}
/* Yeni kart çizilince ekran okuyucu ve klavye kartın başından başlasın */
function kwKart(ust,alt,kisa){$('kwC').innerHTML=`<div class="card kwc${kisa?' kwpk':''}">${ust}</div><div class="kwa">${alt}</div>`;const c=$('kwC').firstChild;c.tabIndex=-1;c.focus({preventScroll:true})}
/* Şıklı soruda doğru şık */
const kwDogruSik=(t,x)=>t==='art'?kwArt(x.w,'de'):t==='sec'?x.m:t==='bosluk'?kwKok(x.w):x.w;
/* Cevabı kaydet. Tekrar zamanı gelmemiş kelimeyi doğru bilmek ilerletmez, bu oturumda yanlış yapılan da yalnız bir kez sayılır. */
function kwIsle(k,dogru,eski,say){
  const t=today(),d=kwO.dil;
  if(!k.tekrar&&(!dogru||!eski||eski[1]<=t)){
    const n=dogru?Math.min(KW_ARA.length-1,(eski?eski[0]:0)+1):1,y=(eski&&eski[3]||0)+(dogru?0:1);
    (kwBek.i[d]=kwBek.i[d]||{})[k.x.id]=[n,tkAdd(t,KW_ARA[n]),eski?eski[2]:t,...(y?[y]:[])];
  }else if(eski)(kwBek.i[d]=kwBek.i[d]||{})[k.x.id]=eski;
  if(say)kwBek.s[t]=(kwBek.s[t]||0)+1;
  kwBek.n++;
  if(kwListeBitti())kwBekB=t; // yazma gece yarısından sonraya kalabilir
}
/* yazi: yazarak verilen cevap; yakin: küçük yazım hatasıyla doğru sayıldı */
function kwCevap(dogru,secim,yazi,yakin){
  const o=kwO,k=o.q[0],x=k.x;if(o.son)return;
  const eski=kwDur(x.id),sus=$('kwC').querySelector('[data-kwt=sus]');o.son={dogru,eski};kwIsle(k,dogru,eski,true);
  if(sus)sus.hidden=true;
  if(o.tur!=='yaz'){
    const d=kwDogruSik(o.tur,x);
    for(const b of $('kwC').querySelectorAll('[data-kwc]')){const s=o.sik[+b.dataset.kwc];b.disabled=true;if(s===d)b.classList.add('dog');else if(+b.dataset.kwc===secim)b.classList.add('yan')}
  }else{$('kwYI').readOnly=true;for(const b of $('kwYF').querySelectorAll('button,.kwh'))b.hidden=true}
  $('kwC').insertAdjacentHTML('beforeend',`<div class="card kwg ${dogru?'dog':'yan'}" role="status"><b>${yakin?T('Doğru sayıldı, küçük bir yazım hatası var'):dogru?T('Doğru'):T('Yanlış')}</b>${yazi&&(yakin||!dogru)?`<p class="mute">${T`Senin cevabın: ${esc(yazi)}`}</p>`:''}<div class="kww"><p>${kwYab(x.w)} · ${esc(x.m)}</p>${kwSesDug(x.w)}</div>${kwOrn(x)}${dogru&&!kwNot(x.id)?'':kwNotH(x.id)}<button type="button" class="btn" data-kwt="devam">${T('Devam')}</button>${!dogru&&o.tur==='yaz'&&secim?`<button type="button" class="link" data-kwt="say">${T('Yine de doğru say')}</button>`:''}${yakin?`<button type="button" class="link" data-kwt="yansay">${T('Yanlış say')}</button>`:''}</div>`);
  const b=$('kwC').querySelector('[data-kwt=devam]');b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
  if(o.tur!=='sec')kwSoyle(x.w,true);
}
/* Sıradaki kart; yanlış bilinen birkaç kart sonra yeniden gelir */
function kwDevam(){
  const o=kwO,k=o.q.shift();o.gor.set(k.x.id,k.x);
  if(o.son.dogru){o.bit++;if(!o.yan.has(k.x.id))o.dog++}
  else{o.yan.add(k.x.id);o.q.splice(3,0,{x:k.x,tekrar:true})}
  if(kwBek.n>=5)kwYaz();
  kwSor();
}
function kwSonuc(){
  const o=kwO,l=kwK?kwKonu(kwK):kwHepsi(),b=kwBugun(l),kal=b.tek.length+(kwK?0:Math.min(b.yeni.length,b.hak));
  const s=kwSayi(today()),g=kwK?kwBugun(kwHepsi()).kal:kal,se=kwSeri().n,ayni=o.gun===today(),once=ayni?o.once:0; // çalışma gece yarısını geçtiyse yeni gün sıfırdan başlar
  /* Bugünün listesi bu çalışmada bittiyse kutlanır; konu çalışıldıysa listede kalan yazılır (yoksa "Devam et" düğmesi zaten yazar); seri günün ilk çalışmasında */
  const hs=[!g?s&&(!ayni||o.kal)&&T('Bugünün listesini bitirdin!'):kwK&&T`Bugünün listesinde ${g} kart kaldı.`,!once&&s&&se>1&&T`${se} gündür üst üste çalışıyorsun.`].filter(Boolean).join(' ');
  kwKart(!o.n&&!o.bil?`<h2>${T('Çalışılacak kelime yok')}</h2>`:`<h2>${T('Bitti')}</h2>${hs?`<p class="kwhs${g?'':' dog'}">${hs}</p>`:''}<p class="kwm">${o.n?T`${o.dog} / ${o.n} kelimeyi ilk seferde bildin.`:T`${o.bil} kelime biliniyor sayıldı.`}</p>${o.yan.size?`<p class="mute">${T('Tekrar edilecekler')}</p><ul class="kwy">${l.filter(x=>o.yan.has(x.id)).map(x=>`<li>${kwYab(x.w)} ${esc(x.m)}</li>`).join('')}</ul>`:''}`,
    `<button type="button" class="btn" data-kwt="kapat">${T('Tamam')}</button><button type="button" class="ghost" data-kwt="yine">${kal?T`Devam et (${kal} kaldı)`:T('Biraz daha çalış')}</button>`);
}
$('kwC').addEventListener('click',e=>{
  const c=e.target.closest('[data-kwc]'),t=e.target.closest('[data-kwt]'),o=kwO;if(!o)return;
  if(c){const i=+c.dataset.kwc,x=o.q[0].x;kwCevap(o.sik[i]===kwDogruSik(o.tur,x),i);return}
  if(!t)return;
  const k=o.q[0],is=t.dataset.kwt;
  if(is==='not')return kwNotDuz(t);
  if(is==='notvaz')return kwNotVaz(t.closest('.kwnk'));
  if(!kwNotKap())return; // yazılmış not kaydedilmeden karttan çıkılmaz
  if(is==='ogren'){o.q.shift();o.q.splice(2,0,{x:k.x});kwSor()}
  else if(is==='bil'){o.q.shift();o.n--;o.bil++;(kwBek.i[o.dil]=kwBek.i[o.dil]||{})[k.x.id]=kwBildi();kwBek.n++;kwSor()}
  else if(is==='bos')kwCevap(false,0);
  else if(is==='sus'){if(!o.son){o.sus=true;speechSynthesis.cancel();kwSor()}}
  else if(is==='say'){kwIsle(k,true,o.son.eski,false);o.son.dogru=true;kwDevam()}
  else if(is==='yansay'){kwIsle(k,false,o.son.eski,false);o.son.dogru=false;kwDevam()}
  else if(is==='devam'){if(k)kwDevam();else kwPekDevam()}
  else if(is==='kontrol')kwCumBak();
  else if(is==='atla'){o.pek=[];kwSor()}
  else if(is==='yine')kwBasla();
  else if(is==='kapat')navDone(kwGeri());
});
$('kwC').addEventListener('submit',e=>{
  e.preventDefault();if(!kwO)return;
  if(e.target.id==='kwNF'){if(kwNotKap())$('kwC').querySelector('.kwnk [data-kwt=not]').focus();return}
  const v=$('kwYI').value.trim();if(kwO.son)return;
  if(!v){$('kwYI').focus();return}
  const w=kwO.q[0].x.w,d=kwDogruMu(v,w),y=!d&&kwYakinMi(v,w);kwCevap(d||y,1,v,y);
});

/* ---------- Pekiştirme: çalışmanın sonunda cümle kurma ve eşleştirme ----------
   Tekrar aralığını (kutuyu) değiştirmez: cümlede kelimenin kendisi zaten görünür, sıra da tek olmayabilir. Bugünün kart sayısına girer, atlanabilir. */
/* Cümlenin parçaları; ayrı yazılan noktalama (Fransızca " ?") önceki kelimede kalır */
const kwCumPar=x=>x.o&&x.c?x.o.split(/ (?![?!:;–-])/):[];
function kwPekSec(){
  const o=kwO;if(KWC.a===0||o.gor.size<KW_PEK)return [];
  const l=kwKaristir([...o.gor.values()]).sort((a,b)=>o.yan.has(b.id)-o.yan.has(a.id)),w=new Set(),m=new Set(),es=[]; // yanılınanlar önce
  for(const x of l){
    const a=kwSade(x.w),b=x.m.toLocaleLowerCase('tr');if(es.length>4||w.has(a)||m.has(b))continue;
    w.add(a);m.add(b);es.push(x);
  }
  return l.filter(x=>{const n=kwCumPar(x).length;return n>3&&n<9}).slice(0,2).map(x=>({x})).concat(es.length<KW_PEK?[]:{l:es});
}
const kwAtla=()=>`<button type="button" class="link" data-kwt="atla">${T('Pekiştirmeyi atla')}</button>`;
/* Alıştırma bitti: bugünün sayısına bir kart */
function kwPekSay(){const t=today();kwBek.s[t]=(kwBek.s[t]||0)+1;kwBek.n++}
function kwPekDevam(){if(kwBek.n>=5)kwYaz();kwSor()}
function kwPekBitti(h){
  $('kwC').insertAdjacentHTML('beforeend',h);kwPekSay();
  const b=$('kwC').querySelector('[data-kwt=devam]');b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
}
/* Cümle kurma: k parçaların karışık sırası, c dokunulan parçalar */
function kwCumSor(x){
  const s=kwCumPar(x);let k=s.map((_,i)=>i),n=0;do k=kwKaristir(k);while(k.map(i=>s[i]).join(' ')===x.o&&n++<9);
  kwO.cum={x,s,c:[]};
  kwKart(`<p class="mute">${T('Kelimelere sırayla dokun, cümleyi kur')}</p><p class="kwm">${esc(x.c)}</p><div class="kwcu kwcc" id="kwCC" role="group" aria-label="${T('Cevabın')}" lang="${KWC.d}"></div>`,
    `<div class="kwcu" id="kwCP" role="group" aria-label="${T('Kelimeler')}" lang="${KWC.d}">${k.map(i=>`<button type="button" class="ghost" data-kwcp="${i}">${esc(s[i])}</button>`).join('')}</div><button type="button" class="btn" data-kwt="kontrol" disabled>${T('Kontrol et')}</button>${kwAtla()}`,true);
}
$('kwC').addEventListener('click',e=>{
  const p=e.target.closest('[data-kwcp]'),g=e.target.closest('[data-kwcg]'),c=kwO&&kwO.cum;if(!c||!p&&!g)return;
  const i=+(p?p.dataset.kwcp:g.dataset.kwcg);
  if(p)c.c.push(i);else c.c=c.c.filter(y=>y!==i);
  $('kwCC').innerHTML=c.c.map(y=>`<button type="button" class="ghost" data-kwcg="${y}">${esc(c.s[y])}</button>`).join('');
  for(const b of $('kwCP').children)b.disabled=c.c.includes(+b.dataset.kwcp);
  const k=$('kwC').querySelector('[data-kwt=kontrol]');k.disabled=c.c.length<c.s.length;
  /* Klavyeyle de sürsün: kaldırılan parçada kendi yeri, konulanda sıradaki parça, hepsi bitince düğme */
  (p?$('kwCP').querySelector('button:not(:disabled)')||k:$('kwCP').querySelector(`[data-kwcp="${i}"]`)).focus({preventScroll:true});
});
function kwCumBak(){
  const {x,s,c}=kwO.cum,y=c.map(i=>s[i]).join(' '),d=y===x.o;kwO.cum=null;
  $('kwCC').querySelectorAll('button').forEach(b=>{b.disabled=true});for(const b of $('kwC').querySelectorAll('.kwa>*'))b.hidden=true;
  kwPekBitti(`<div class="card kwg ${d?'dog':'fark'}" role="status"><b>${d?T('Doğru'):T('Örnekteki sıra farklı')}</b>${kwOrn(x)}<p class="mute">${esc(x.w)} · ${esc(x.m)}</p><button type="button" class="btn" data-kwt="devam">${T('Devam')}</button></div>`);
  kwSoyle(x.o,true);
}
/* Eşleştirme: solda kelimeler, sağda anlamlar */
function kwEsSor(l){
  const s=kwKaristir(l),m=kwKaristir(l);kwO.es={n:l.length,bit:0,sec:null};
  kwKart(`<p class="mute">${T('Kelimeyi anlamıyla eşleştir')}</p><p class="num" id="kwES" role="status">0 / ${l.length}</p>`,
    `<div class="kwes">${s.map((x,i)=>`<button type="button" class="ghost" data-kwes="${x.id}" data-kwtr="w" lang="${KWC.d}" aria-pressed="false">${esc(x.w)}</button><button type="button" class="ghost" data-kwes="${m[i].id}" data-kwtr="m" aria-pressed="false">${esc(m[i].m)}</button>`).join('')}</div>${kwAtla()}`,true);
}
$('kwC').addEventListener('click',e=>{
  const b=e.target.closest('[data-kwes]'),o=kwO&&kwO.es,a=o&&o.sec;if(!b||!o)return;
  const sec=(x,v)=>x.setAttribute('aria-pressed',v);
  if(b.dataset.kwtr==='w')kwSoyle(b.textContent,true);
  if(!a||a.dataset.kwtr===b.dataset.kwtr){if(a)sec(a,false);o.sec=a===b?null:b;if(a!==b)sec(b,true);return}
  sec(a,false);o.sec=null;
  if(a.dataset.kwes!==b.dataset.kwes){
    $('kwES').textContent=T('Eşleşmedi, yeniden dene');
    for(const x of [a,b]){x.classList.add('yan');setTimeout(()=>x.classList.remove('yan'),700)}
    return;
  }
  for(const x of [a,b]){x.disabled=true;x.classList.remove('yan');x.classList.add('dog')}
  $('kwES').textContent=`${++o.bit} / ${o.n}`;
  if(o.bit<o.n)return;
  kwO.es=null;$('kwC').querySelector('[data-kwt=atla]').hidden=true;
  kwPekBitti(`<div class="card kwg dog" role="status"><b>${T('Hepsi eşleşti')}</b><button type="button" class="btn" data-kwt="devam">${T('Devam')}</button></div>`);
});

/* ---------- Hatırlatma notu: kelimeyi akılda tutmak için kullanıcının kendi yazdığı kısa not (hazır kelimede de) ---------- */
/* Not neden yazılamıyor (yazılabiliyorsa ''): sayı ve yer sınırı. Bir belge 1 MB'ı geçemez, kelimelerin yeri ayrı (KW_BAYT) */
function kwNotEngel(id,s){
  const n=kwVeri().n;if(!s||s===n[id])return '';
  return n[id]||Object.keys(n).length<KW_NOT&&new Blob([JSON.stringify(n),s]).size<=KW_NBAYT?'':T('Notlar için ayrılan yer doldu. Kullanmadığın notlardan birkaçını sil.');
}
/* Çalışma kartının içinde: not ve "ekle/düzenle" düğmesi; dokununca aynı yerde yazılır */
const kwNotIc=id=>{const n=kwNot(id);return `${n?`<p class="kwnt">${esc(n)}</p>`:''}<button type="button" class="link" data-kwt="not">${n?T('Notu düzenle'):T('Hatırlatma notu ekle')}</button>`};
const kwNotH=id=>`<div class="kwnk" data-kwnk="${id}">${kwNotIc(id)}</div>`;
/* Vazgeçince not eski haline döner: Y arkaya geçerken yazılan kaydedilmiş (s: önceki hali), o arada başka cihazda da değişmemişse */
function kwNotVaz(k){
  const id=k.dataset.kwnk,{s,e}=$('kwNI').dataset;if(s!==undefined&&kwNot(id)===e)kwPut(null,{n:{[id]:s||null}},kwO.dil);
  k.innerHTML=kwNotIc(id);k.querySelector('button').focus({preventScroll:true});
}
function kwNotDuz(b){
  const k=b.closest('.kwnk');
  k.innerHTML=`<form id="kwNF" novalidate><label class="fld">${T('Hatırlatma notu')}<input id="kwNI" type="text" maxlength="${KW_NMAX}" autocomplete="off" placeholder="${T('Örn. sesi neye benziyor?')}"></label><p id="kwNIE" class="anerr" role="alert"></p><div class="tkbtns"><button class="btn" type="submit">${T('Notu kaydet')}</button><button type="button" class="ghost" data-kwt="notvaz">${T('Vazgeç')}</button></div></form>`;
  kwNotDoldur($('kwNI'),k.dataset.kwnk);$('kwNI').focus();
}
/* Not kutusunu doldurur. e: kutunun son bilinen hali; sadece kullanıcı değiştirdiyse yazılır, başka cihazda yazılan not silinmesin */
const kwNotDoldur=(g,id)=>{g.value=g.dataset.e=kwNot(id)},kwNotOku=g=>kwMetin(g.value,KW_NMAX);
/* Karttaki açık not kutusunu kaydedip kapatır (acik: kapatmaz); kaydedilemiyorsa nedeni yazılır ve false döner */
function kwNotKap(acik){
  const g=$('kwNI');if(!g||!kwO)return true;
  const k=g.closest('.kwnk'),id=k.dataset.kwnk,n=kwNotOku(g),d=n!==g.dataset.e,e=d?kwNotEngel(id,n):'';
  if(e){if(!acik)formHata('kwNIE',e,g);return false}
  if(d){kwPut(null,{n:{[id]:n||null}},kwO.dil);if(!('s' in g.dataset))g.dataset.s=g.dataset.e;g.dataset.e=n}
  if(!acik)k.innerHTML=kwNotIc(id);
  return true;
}
/* Telefon Y'yi arkada kapatabilir: yazılmakta olan not kaydedilir, kutu açık kalır */
document.addEventListener('visibilitychange',()=>{if(document.hidden)kwNotKap(true)});
/* Hazır kelimenin sayfası: anlamı, cümlesi, sıradaki tekrarı ve not */
function kwNotAc(){
  const y=kwVar(),x=y&&kwN?kwHaz(KWC.d).find(z=>z.id===kwN):null,s=x&&kwDur(x.id);
  $('kwNK').hidden=!x;$('kwNY').hidden=!!x;
  if(!x){$('kwNY').textContent=y?T('Kelime bulunamadı.'):kwYok();return}
  $('kwNC').innerHTML=`<div class="card kwc"><div class="kww">${kwYab(x.w,'h2')}${kwSesDug(x.w)}</div><p class="kwm">${esc(x.m)}</p>${kwOrn(x)}<p class="mute kwnd">${!s?T('Yeni'):`${s[0]>=KW_OGR?T('Öğrenildi'):T('Öğreniliyor')} · ${s[1]<=today()?T('Tekrar zamanı geldi'):T`Sıradaki tekrar: ${tkShort(s[1])}`}`}</p></div>`;
  kwNotDoldur($('kwNN'),x.id);formHata('kwNE','');$('kwNVaz').href='#'+kwGeri();
}
$('kwNF2').addEventListener('submit',e=>{
  e.preventDefault();if(kwBitti||!kwRef||!kwLoaded()||!kwN)return;
  const g=$('kwNN'),n=kwNotOku(g),d=n!==g.dataset.e,h=d&&kwNotEngel(kwN,n);if(h)return formHata('kwNE',h,g);
  if(d)kwPut(null,{n:{[kwN]:n||null}});
  kwBitti=true;navDone(kwGeri());
});

/* ---------- Kendi kelimen ---------- */
$('kwFA').innerHTML=KW_ART.de.map(a=>`<button type="button" class="ghost" data-kwa="${a}">${a}</button>`).join('');
let kwFIlk=''; // aramada bulunamayan kelime, yeni kelime formuna
function kwFormAc(){
  const y=kwVar();$('kwFF').hidden=!y;$('kwFY').hidden=y;if(!y){$('kwFY').textContent=kwYok();return}
  const x=kwF&&kwVeri().k[kwF]||null;if(!x)kwF=null;
  $('kwFT').textContent=x?T('Kelimeyi düzenle'):T('Yeni kelime');formHata('kwFE','');
  $('kwFWL').textContent=T`${kwDilAd()} kelime¦dil`;$('kwFW').lang=KWC.d;$('kwFW').value=x?x.w:kwFIlk;$('kwFM').value=x?x.m:'';$('kwFO').value=x&&x.o||'';kwNotDoldur($('kwFN'),kwF);
  $('kwFA').hidden=KWC.d!=='de';$('kwFH').innerHTML=kwHarfler();$('kwFH').hidden=!KW_HARF[KWC.d];$('kwFX').hidden=!x;$('kwFYn').hidden=!!x;$('kwFVaz').href='#'+kwGeri();kwFArt();
  if(!x)formOdak('kwform',kwFIlk?'kwFM':'kwFW');kwFIlk='';
}
/* Kutuda sadece tanımlık varken de ("der ") tanınsın */
const kwFArtOku=()=>{const v=$('kwFW').value.trim();return KW_ART.de.includes(v.toLowerCase())?v.toLowerCase():kwArt(v,'de')};
function kwFArt(){const a=kwFArtOku();for(const b of $('kwFA').children)b.setAttribute('aria-pressed',b.dataset.kwa===a)}
$('kwFW').addEventListener('input',kwFArt);
$('kwFA').addEventListener('click',e=>{
  const b=e.target.closest('[data-kwa]');if(!b)return;
  const v=$('kwFW').value.trim(),a=kwFArtOku(),k=a?v.slice(a.length).trim():v;
  $('kwFW').value=a===b.dataset.kwa?k:b.dataset.kwa+' '+k;kwFArt();$('kwFW').focus();
});
function kwFKaydet(yine){
  if(kwBitti||!kwRef||!kwLoaded()||!KWC.d)return;
  const er=(s,a)=>formHata('kwFE',s,a),eski=kwF&&kwVeri().k[kwF];
  if(kwF&&!eski)return er(T('Bu kelime başka bir cihazda silinmiş.'));
  const x=kwKelTmz({w:$('kwFW').value,m:$('kwFM').value,o:$('kwFO').value,t:eski?eski.t:Date.now()});
  if(!kwMetin($('kwFW').value,KW_WMAX)||KWC.d==='de'&&KW_ART.de.includes($('kwFW').value.trim().toLowerCase()))return er(T('Kelimeyi yaz.'),$('kwFW'));
  if(!x)return er(T('Türkçe anlamını yaz.'),$('kwFM'));
  const l=Object.entries(kwVeri().k),ayni=l.find(([id,y])=>id!==kwF&&y.w.toLowerCase()===x.w.toLowerCase());
  if(ayni)return er(T`Bu kelime zaten listende: ${ayni[1].m}`,$('kwFW'));
  if(!eski&&l.length>=KW_MAX)return er(T`Bir dilde en fazla ${KW_MAX} kelime eklenebilir.`);
  if(new Blob([JSON.stringify(l),JSON.stringify(x)]).size>KW_BAYT)return er(T('Bu dil için ayrılan yer doldu. Kullanmadığın kelimelerden birkaçını sil.'));
  const id=eski?kwF:tkNewId(),d=KWC.d,n=kwNotOku($('kwFN')),nd=n!==$('kwFN').dataset.e,ne=nd&&kwNotEngel(id,n);
  if(ne)return er(ne,$('kwFN'));
  kwPut(null,Object.assign({k:{[id]:x}},nd&&{n:{[id]:n||null}}));
  if(yine){for(const id of ['kwFW','kwFM','kwFO','kwFN'])$(id).value='';$('kwFN').dataset.e='';kwFArt();formHata('kwFE','');undoBar(T`Eklendi: ${x.w}`,()=>kwPut(null,Object.assign({k:{[id]:null}},n&&{n:{[id]:null}}),d));$('kwFW').focus();return}
  kwBitti=true;navDone(kwGeri());
}
$('kwFF').addEventListener('submit',e=>{e.preventDefault();kwFKaydet(false)});
$('kwFYn').firstElementChild.addEventListener('click',()=>kwFKaydet(true));
/* Forma yazılmış olan ilk satır olarak taşınır */
let kwTIlk='';
$('kwFTop').addEventListener('click',()=>{
  const [w,m,o]=['kwFW','kwFM','kwFO'].map(id=>$(id).value.trim());
  if($('kwFN').value.trim())return formHata('kwFE',T('Notun kaybolmasın: önce bu kelimeyi kaydet.'),$('kwFN')); // toplu listede not yok
  kwTIlk=o||m&&!w?[w,m,o].join('\t'):m?w+' - '+m:w;location.replace('#kwtoplu');
});
$('kwFDel').addEventListener('click',()=>{
  const id=kwF,x=id&&kwVeri().k[id],s=x&&kwDur(id),n=x&&kwNot(id),d=KWC.d;if(!x||kwBitti)return;
  kwBitti=true;kwPut(null,Object.assign({k:{[id]:null},i:{[id]:null}},n&&{n:{[id]:null}}));
  window.addEventListener('hashchange',()=>undoBar(T`Silindi: ${x.w}`,()=>kwPut(null,Object.assign({k:{[id]:x}},s&&{i:{[id]:s}},n&&{n:{[id]:n}}),d)),{once:true});
  navDone(kwGeri());
});

/* ---------- Topluca ekleme ---------- */
/* Kelimeyle anlamını ayıran işaretler, öncelik sırasıyla (iki nokta, virgül ve boşluksuz uzun tire zayıf: çoğu listede kelimenin ya da anlamın
   içindedir). Üçüncü sütun (örnek cümle) sadece tablo biçimlerinde: sekme, | ve ; */
const KW_AYR=[/ ?\t ?/,/ [-–—] /,/ ?= ?/,/ ?\| ?/,/ ?; ?/,/ ?[–—] ?/,/ ?: /,/ ?, ?/],KW_AYR3=[0,3,4],KW_GUCLU=5,KW_VIRGUL=7;
/* Satırın ilk parçası ve kalanı; tırnaklı parça (CSV) ancak ardından ayırıcı geliyorsa ya da satır bitiyorsa tek parçadır */
function kwTBol(s,r){
  const t=/^ ?"((?:[^"]|"")*)"/.exec(s),k=t&&s.slice(t[0].length),a=t&&new RegExp('^(?:'+r.source+')').exec(k);
  if(t&&(a||!k.trim()))return [t[1].replace(/""/g,'"'),a?k.slice(a[0].length):''];
  const m=r.exec(s);return m?[s.slice(0,m.index),s.slice(m.index+m[0].length)]:[s,''];
}
/* Metni satır satır okur: [{no, s: satır, w, m, o}]. En çok satırda geçen ayırıcı esas alınır, eşitlikte sırası önce gelen; onu içermeyen
   satırda sıradaki ilk uygun ayırıcı denenir. Madde işareti ve sıra numarası atılır. */
function kwTOku(metin,ters){
  let no=1,l=metin.replace(/\r\n?/g,'\n')
    .replace(/(^|[\n\t;,|])"((?:[^"\t]|"")*)"(?=[\n\t;,|]|$)/g,h=>h[0]+h.slice(1).replace(/\n/g,'\v')) // Excel: tırnaklı hücrenin içinde satır sonu olabilir
    .split('\n').map(s=>{const x={no,s:s.replace(/[^\S\t]+/g,' ').replace(/^ ?(?:[•*·] ?|[-–—] )/,'').replace(/^ +| +$/g,'')};no+=s.split('\v').length;return x})
    .filter(x=>x.s.trim()&&!/^#[a-z ]+:/i.test(x.s)); // "#separator:tab": Anki dosyasının başlığı
  const NO=/^\d{1,4}(?:[.)](?!\d)[ \t]?|([\t;|])(?=.*\1))/; // "1. Hase", "1.Hase" ya da ilk sütunu numara olan üç sütunlu tablo
  if(l.filter(x=>NO.test(x.s)).length*2>=l.length)l=l.map(x=>({no:x.no,s:x.s.replace(NO,'')}));
  const varMi=(x,r)=>{const p=kwTBol(x.s,r);return !!p[0].trim()&&!!p[1].trim()},say=KW_AYR.map(r=>l.filter(x=>varMi(x,r)).length);
  const g=Math.max(...say.slice(0,KW_GUCLU)),esas=say.indexOf(g>0&&g*2>=l.length?g:Math.max(...say));
  return l.map(x=>{
    const n=KW_AYR[esas].test(x.s)?esas:KW_AYR.findIndex(r=>varMi(x,r)),r=KW_AYR[Math.max(0,n)];
    let [a,b]=kwTBol(x.s,r),o='';
    if(KW_AYR3.includes(n)){[b,o]=kwTBol(b,r);o=kwTBol(o,r)[0]}
    else if(/^ ?"/.test(b)){const t=kwTBol(b,r);if(n===KW_VIRGUL)[b,o]=t;else if(!t[1])b=t[0]}
    if(ters)[a,b]=[b,a];
    return {no:x.no,s:x.s,w:kwMetin(a,1e3),m:kwMetin(b,1e3),o:kwMetin(o,1e3)};
  });
}
/* Eklenebilenler {x: kelime} ve atlananlar {hata} */
function kwTAyir(l){
  const eski=Object.entries(kwVeri().k),varMi=new Set(eski.map(([,y])=>y.w.toLowerCase())),yeni=new Set(),te=new TextEncoder(),t=Date.now();
  let n=eski.length,bayt=te.encode(JSON.stringify(eski)).length;
  return l.map((y,i)=>{
    const k=y.w.toLowerCase(),e=s=>Object.assign({hata:s},y);
    if(!y.w||KWC.d==='de'&&KW_ART.de.includes(k))return e(T('Kelime yok'));
    if(!y.m)return e(T('Anlamı yok'));
    if(y.w.length>KW_WMAX||y.m.length>KW_MMAX||y.o.length>KW_OMAX)return e(T('Çok uzun'));
    if(varMi.has(k))return e(T('Zaten listende'));
    if(yeni.has(k))return e(T('İki kez yazılmış'));
    const x=kwKelTmz({w:y.w,m:y.m,o:y.o,t:t+i}),b=te.encode(JSON.stringify(x)).length+30; // 30: kimlik ve ayraçlar
    if(n>=KW_MAX||bayt+b>KW_BAYT)return e(T('Yer kalmadı'));
    yeni.add(k);n++;bayt+=b;return Object.assign({x},y);
  });
}
const kwTListe=()=>kwTAyir(kwTOku($('kwTM').value,$('kwTTers').checked));
function kwTAc(){
  const y=kwVar();$('kwTF').hidden=!y;$('kwTY').hidden=y;$('kwTM').value=kwTIlk&&kwTIlk+'\n';kwTIlk='';$('kwTTers').checked=false;formHata('kwTE','');
  if(!y){$('kwTY').textContent=kwYok();$('kwTS').textContent='';kwHtml('kwTO','');return}
  $('kwTL').textContent=T`${kwDilAd()} kelimeler ve anlamları`;$('kwTM').placeholder=kwHaz(KWC.d).filter(x=>x.k==='d').slice(0,3).map(x=>x.w+' - '+x.m).join('\n');
  $('kwTVaz').href='#'+kwGeri();kwTCiz();
}
/* Önizleme: atlanacak satırlar nedeniyle üstte, sonra eklenecekler */
function kwTCiz(){
  if($('kwTF').hidden)return;
  const l=kwTListe(),iyi=l.filter(y=>y.x),kotu=l.filter(y=>y.hata);
  $('kwTGo').textContent=iyi.length?T`${iyi.length} kelimeyi ekle`:T('Ekle');
  $('kwTS').textContent=[iyi.length&&T`${iyi.length} kelime eklenecek.`,kotu.length&&T`${kotu.length} satır atlanacak.`].filter(Boolean).join(' ');
  kwHtml('kwTO',kotu.slice(0,KW_GOR).map(y=>`<div class="kwr"><div class="kwrb"><b>${esc(y.s.slice(0,120))}</b><span>${T`${y.no}. satır`}</span></div><small class="kwth">${y.hata}</small></div>`).join('')
    +iyi.slice(0,KW_GOR).map(({x})=>`<div class="kwr"><div class="kwrb">${kwYab(x.w)}<span>${esc(x.m)}</span>${x.o?`<span class="kwo" lang="${KWC.d}">${esc(x.o)}</span>`:''}</div></div>`).join('')
    +(Math.max(kotu.length,iyi.length)>KW_GOR?`<p class="mute">${T('Liste uzun, tamamı burada görünmüyor.')}</p>`:''));
}
$('kwTM').addEventListener('input',kwTCiz);
$('kwTTers').addEventListener('change',kwTCiz);
$('kwTF').addEventListener('submit',e=>{
  e.preventDefault();if(kwBitti||!kwRef||!kwLoaded()||!KWC.d)return;
  const l=kwTListe().filter(y=>y.x),d=KWC.d,k={};
  if(!l.length)return formHata('kwTE',$('kwTM').value.trim()?T('Eklenecek kelime yok. Satırları kontrol et.'):T('Önce kelimeleri yaz ya da yapıştır.'),$('kwTM'));
  for(const {x} of l){let id=tkNewId();while(k[id])id=tkNewId();k[id]=x}
  kwBitti=true;kwPut(null,{k});
  window.addEventListener('hashchange',()=>undoBar(T`${l.length} kelime eklendi`,()=>kwPut(null,{k:Object.fromEntries(Object.keys(k).map(id=>[id,null]))},d)),{once:true});
  kwK='ben';$('kwQ').value='';kwSakla();navDone('kwkonu');
});

/* ---------- Kayıt ---------- */
function kwRender(){
  homeToday();
  if(!$('kw').classList.contains('on'))return;
  const h=location.hash.slice(1);
  if(h==='kelime')kwRenderAna();
  else if(h==='kwkonu')kwRenderKonu();
  else if(h==='kwilerle')kwRenderIlerle();
  else if(h==='kwara')kwRenderAra();
  else if(h==='kwform'){if($('kwFF').hidden)kwFormAc()}
  else if(h==='kwtoplu'){if($('kwTF').hidden)kwTAc();else kwTCiz()}
  else if(h==='kwnot'){const g=$('kwNN');if($('kwNK').hidden||g.value===g.dataset.e&&g.value!==kwNot(kwN))kwNotAc()} // yazmaya başlanmadıysa yeni gelen not görünür
  /* Süren çalışma dışarıdan gelen veriyle yeniden çizilmez; veri yeni yüklendiyse başlar */
  else if(h==='kwcalis'&&!kwO){
    if(kwVar())kwBasla();
    else{$('kwPrW').hidden=true;$('kwC').innerHTML='<p class="mute">'+kwYok()+'</p>'}
  }
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#kwcalis'&&kwO){const g=$('kwNI');if(!kwNotKap())kwUyar(T`Not kaydedilemedi, yer kalmadı: ${kwNotOku(g)}`);kwO=null;kwYaz();if(kwSesVar)speechSynthesis.cancel()}});
TASLAK.kwform={hazir:kwVar,al:()=>({f:kwF,k:kwK,i:kwUst,d:KWC.d}),
  koy(x){if(x.d!==KWC.d||x.f&&!kwVeri().k[x.f])return false;kwF=x.f;kwK=x.k;kwUst=kwUstOku(x.i)},ui:kwFArt};
TASLAK.kwtoplu={hazir:kwVar,al:()=>({k:kwK,i:kwUst,d:KWC.d}),koy(x){if(x.d!==KWC.d)return false;kwK=x.k;kwUst=kwUstOku(x.i)},ui:()=>kwTCiz()};
TASLAK.kwnot={hazir:kwVar,al:()=>({n:kwN,k:kwK,i:kwUst,d:KWC.d}),koy(x){if(x.d!==KWC.d)return false;kwN=x.n;kwK=x.k;kwUst=kwUstOku(x.i)}};
SUBS.push({screen:'kw',views:KW_VIEWS,
  open(h){
    const ana=h==='kelime';kwBitti=false;const ust=ana||h==='kwilerle'||h==='kwara';if(ust){kwK=null;kwUst=ana?'':h}if(h==='kwnot'||h==='kwkonu')kwHatirla();
    $('kwBack').href=ana?'#ana':ust?'#kelime':'#'+(h==='kwkonu'?kwUstEk():kwGeri());$('kwBack').setAttribute('aria-label',ana?T('Ana menü'):T('Geri'));
    $('kwAdd').hidden=$('kwAra').hidden=true;
    if(kwSesVar)speechSynthesis.getVoices(); // ses listesi ilk istekten sonra dolar: çalışma başlayınca hazır olsun
    if(h==='kwform')kwFormAc();
    else if(h==='kwtoplu')kwTAc();
    else if(h==='kwnot')kwNotAc();
    else if(h==='kwara')kwAraAc();
    else kwRender();
  },
  bos:()=>kwLoaded()&&!KWC.d,
  /* Ana menüdeki "Bugün" kartı: sadece çalışmaya başlamış olana */
  today(){
    if(!kwVar()||!Object.keys(KWS).length)return [];
    const b=kwBugun(kwHepsi());
    return b.kal||kwSayi(today())?[{k:T('Kelime'),v:b.kal?kwDilAd()+' · '+T`${b.bit} / ${b.bit+b.kal} kart`:T('Bugünlük tamam'),go:'kelime'}]:[];
  },
  start(uid){kwStart(uid)},
  stop(){kwStop()},
  day(){kwRender()},
  hafta(){kwRender()}
});
