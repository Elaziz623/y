'use strict';
/* Y Kelime — Y'nin alt uygulaması: yabancı dilde kelime çalışma; hazır konular (kelimeler.js), kendi kelimelerin, aralıklı tekrar.
   Ortak araçlar: $, esc, db, SUBS, undoBar, navDone, homeToday (core.js); today, trCmp (cut.js); tkOk, tkAdd, tkNewId (takvim.js).
   Firestore: ana belge users/{uid}/apps/kelime : {v:1, t, cfg:"<JSON>", s:{"YYYY-AA-GG": o gün cevaplanan kart}}
     cfg {d: seçili dil, y?: günde yeni kelime (yoksa 10), o?: 1 = kelime çalışırken kendiliğinden okunur, l?: 0 = dinleme sorusu sorulmaz}
   Dil belgeleri users/{uid}/apps/kelime/dil/{de|en|…} : {t, k:{id:"<JSON>"}, i:{id:"<JSON>"}}
     k: kullanıcının kelimeleri {w: kelime, m: Türkçesi, o?: örnek cümle, t: ekleme (ms)}
     i: çalışılan kelimeler [kutu 1–7, sıradaki tekrar günü, ilk çalışıldığı gün ("" = zaten biliyordu), yanlış sayısı? (yoksa 0)]
   Doğru bilinen kelime bir üst kutuya çıkar ve daha geç sorulur (KW_ARA gün), yanlışta 1. kutuya döner.
   Cevaplar biriktirilip birkaçı birlikte yazılır (kwYaz): kart başına yazma ücretsiz kotayı boşa harcardı. */
const KW_VIEWS=['kelime','kwcalis','kwkonu','kwform','kwtoplu'];
const KW_ARA=[0,1,3,7,14,30,60,120],KW_OGR=4,KW_YENI=[5,10,15,20,30],KW_OTURUM=20,KW_MAX=1500,KW_BAYT=650000,KW_WMAX=80,KW_MMAX=120,KW_OMAX=160,KW_GUN=400,KW_GOR=100,KW_ILK=7,KW_ZOR=2;
/* KWC: ayar, KWS: gün sayıları, KWD: {dil:{k,i}}; kwBek: henüz yazılmamış cevaplar {dil:{id:durum}} ve gün sayıları */
let KWC={},KWS={},KWD={},kwBek={i:{},s:{},n:0},kwRef=null,kwUnsub=[],kwPend={main:false,dil:false},kwMainOk=false,kwDilOk=false,kwDilBos=false,kwMainOn=false,kwErr=false,kwFail=false;
/* kwK: açık konu ("ben" = kendi kelimelerin, "zor" = zorlandıkların); kwF: düzenlenen kelime; kwO: süren çalışma; kwTum: ana ekranda bütün konular açık */
let kwK=null,kwF=null,kwO=null,kwBitti=false,kwTum=false;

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
const kwBelge=d=>({k:kwAyikla(d&&d.k,kwKelTmz),i:kwAyikla(d&&d.i,kwDurTmz)});
async function kwRead(r){
  const [m,q]=await Promise.all([r.get(),r.collection('dil').get()]),x=m.exists&&m.data()||{},diller={};
  q.forEach(d=>{diller[d.id]=kwBelge(d.data())});
  return m.exists||q.size?{ayarlar:kwCfgTmz(x.cfg),gunler:kwSTmz(x.s),diller}:null;
}
const kwLoaded=()=>kwMainOk&&kwDilOk;
const kwVeri=()=>KWD[KWC.d]||(KWD[KWC.d]={k:{},i:{}});
const kwDur=id=>(kwBek.i[KWC.d]||{})[id]||kwVeri().i[id];
const kwDurumlar=()=>Object.assign({},kwVeri().i,kwBek.i[KWC.d]);
const kwSayi=g=>(KWS[g]||0)+(kwBek.s[g]||0);
function kwSt(){
  const p=kwPend.main||kwPend.dil;
  $('kwSt').textContent=!kwRef?'':kwErr?T('Veriler okunamadı'):!kwLoaded()?(navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…')):kwFail?T('Kaydedilemedi')
    :!navigator.onLine?(p?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):p?T('Kaydediliyor…'):T('Kaydedildi');
}
/* ana: ana belgeye alanlar; dil: {k:{id:x|null}, i:{id:durum|null}} seçili (ya da verilen) dile; hepsi tek seferde yazılır */
function kwPut(ana,dil,ad){
  if(!kwRef)return Promise.resolve(false);
  const b=db.batch(),DEL=firebase.firestore.FieldValue.delete(),d=ad||KWC.d;
  /* Boş harita merge ile bile alanın tamamını siler: içi boşsa alan hiç yazılmaz */
  if(ana)b.set(kwRef,Object.assign({v:1,t:Date.now()},ana),{merge:true});
  if(dil){
    const v=KWD[d]||(KWD[d]={k:{},i:{}}),y={t:Date.now()};
    for(const a of ['k','i'])if(dil[a]&&Object.keys(dil[a]).length){
      y[a]={};
      for(const [id,x] of Object.entries(dil[a])){
        if(x){v[a][id]=x;y[a][id]=JSON.stringify(x)}else{delete v[a][id];y[a][id]=DEL}
        if(a==='i'&&kwBek.i[d])delete kwBek.i[d][id];
      }
    }
    b.set(kwRef.collection('dil').doc(d),y,{merge:true});
  }
  const p=b.commit();kwRender();kwSt();
  return p.then(()=>{if(kwFail){kwFail=false;kwSt()}return true},()=>{kwFail=true;kwSt();return false});
}
const kwCfgYaz=()=>kwPut({cfg:JSON.stringify(KWC)});
/* Biriken cevapları yaz. Reddedilirse yeniden birikime döner, sonraki yazmayla tekrar denenir. */
function kwYaz(){
  if(!kwRef||!kwBek.n)return;
  const e=kwBek,s={},DEL=firebase.firestore.FieldValue.delete(),sinir=tkAdd(today(),-KW_GUN);
  kwBek={i:{},s:{},n:0};
  for(const [g,n] of Object.entries(e.s))s[g]=KWS[g]=(KWS[g]||0)+n;
  for(const g of Object.keys(KWS))if(g<sinir){s[g]=DEL;delete KWS[g]}
  const dl=Object.entries(e.i).filter(([,i])=>Object.keys(i).length),ref=kwRef,ana=Object.keys(s).length?{s}:null;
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
    KWC=c;KWS=kwSTmz(x.s);kwMainOk=true;kwMainOn=s.metadata.fromCache;if(kwDilBos&&kwMainOn)kwDilOk=true;
    kwRender();kwSt();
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
  kwUnsub=[];kwRef=null;KWC={};KWS={};KWD={};kwBek={i:{},s:{},n:0};kwPend={main:false,dil:false};
  kwMainOk=kwDilOk=kwDilBos=kwMainOn=kwErr=kwFail=false;kwK=kwF=kwO=null;
  kwSt();kwRender();
}
for(const ad of ['online','offline'])window.addEventListener(ad,()=>{kwSt();if(!kwLoaded())kwRender()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)kwYaz()});
window.addEventListener('pagehide',kwYaz);

/* ---------- Kelimeler ---------- */
const kwHazir={};
/* Dilin hazır kelimeleri: [{id, w, m, k: konu, o?: örnek cümle, c?: cümlenin uygulama dilindeki çevirisi}] */
function kwHaz(d){
  const n=KW_DIL.findIndex(x=>x[0]===d)+1,a=DIL===d?0:KW_DIL.findIndex(x=>x[0]===DIL)+1; // anlam sütunu: uygulamanın dili (o dil çalışılıyorsa Türkçe)
  const co=KW_CUM_DIL.indexOf(d),cc=DIL===d?0:Math.max(0,KW_CUM_DIL.indexOf(DIL));
  return kwHazir[d]||(kwHazir[d]=KW_KSIRA.flatMap(([k,,t])=>{
    const cl=co>0&&KW_CUM[k]?KW_CUM[k].split('\n'):[];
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
const kwDilAd=()=>T((KW_DIL.find(x=>x[0]===KWC.d)||[])[1]||'');
const kwYeniHak=()=>KWC.y||10;
/* Bugün: tekrar zamanı gelenler (en eskisi önce) ve günlük paydan kalan yeni kelimeler */
function kwBugun(l){
  const t=today(),dr=kwDurumlar();let bas=0;for(const x of Object.values(dr))if(x[2]===t)bas++;
  const tek=l.filter(x=>dr[x.id]&&dr[x.id][1]<=t).sort((a,b)=>dr[a.id][1]<dr[b.id][1]?-1:dr[a.id][1]>dr[b.id][1]?1:dr[a.id][0]-dr[b.id][0]);
  return {tek,yeni:l.filter(x=>!dr[x.id]),hak:Math.max(0,kwYeniHak()-bas)};
}
function kwSeri(){
  let n=0,g=today();if(!kwSayi(g))g=tkAdd(g,-1);
  while(kwSayi(g)){n++;g=tkAdd(g,-1)}
  return n;
}

/* ---------- Seslendirme: tarayıcının konuşma özelliği. Cihazda yüklü ses önce gelir; yoksa tarayıcının internetteki sesi kullanılabilir ---------- */
const kwSesVar='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
const kwYalin=s=>s.replace(/\s*\([^)]*\)/g,'').trim();
/* Telefonda dilin sesi: Boşnakça yoksa çok yakın olan Hırvatça ya da Sırpça */
function kwSesBul(d){
  const l=speechSynthesis.getVoices().slice().sort((a,b)=>b.localService-a.localService);
  for(const k of d==='bs'?['bs','hr','sr']:[d]){const v=l.find(x=>x.lang.toLowerCase().slice(0,2)===k);if(v)return v}
  return l.length?null:undefined;
}
/* Uyarı kendiliğinden kapanır: açık kalınca diğer ekranların başlığındaki düğmeleri de kapatıyordu */
let kwUyari='',kwUyariT=0;
function kwSesUyar(){
  kwUyari=T`Telefonunda ${kwDilAd()} sesi yok. Telefonun metin okuma ayarından ekleyebilirsin.`;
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
  const u=new SpeechSynthesisUtterance(kwYalin(w)||w);
  u.lang=v?v.lang:KW_DIL.find(x=>x[0]===KWC.d)[2];if(v)u.voice=v;u.rate=yavas?.55:.9;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
const kwSesDug=w=>kwSesVar?`<button type="button" class="round kwses" data-kws="${esc(w)}" aria-label="${T`Dinle: ${esc(w)}`}"><svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg></button>`:'';
const kwYab=(w,et)=>`<${et||'b'} lang="${KWC.d}">${esc(w)}</${et||'b'}>`;
/* Örnek cümle: dinlenebilir; hazır cümlenin altında çevirisi */
const kwOrn=x=>x.o?`<div class="kwor"><div class="kww"><p class="kwo" lang="${KWC.d}">${esc(x.o)}</p>${kwSesDug(x.o)}</div>${x.c?`<p class="mute">${esc(x.c)}</p>`:''}</div>`:'';
$('kw').addEventListener('click',e=>{const b=e.target.closest('[data-kws]');if(b)kwSoyle(b.dataset.kws,false,!!b.dataset.kwy)});

/* ---------- Ana ekran ---------- */
/* Aynı içerik yeniden çizilmez: dokunulan düğme odakta kalır */
function kwHtml(id,h){const e=$(id);if(e.kwH!==h){e.kwH=h;e.innerHTML=h}}
$('kwDilB').innerHTML=KW_DIL.map(([d,ad])=>`<button type="button" class="ghost" data-kwd="${d}">${T(ad)}</button>`).join('');
$('kwDil').innerHTML=KW_DIL.map(([d,ad])=>`<option value="${d}">${T(ad)}</option>`).join('');
$('kwYeni').innerHTML=KW_YENI.map(n=>`<option value="${n}">${T`${n} kelime`}</option>`).join('');
function kwRenderAna(){
  const y=kwLoaded(),d=KWC.d;
  $('kwBos').hidden=!!d&&y;$('kwDolu').hidden=!d||!y;$('kwAdd').hidden=!d||!y||location.hash!=='#kelime';
  $('kwBosT').textContent=y?T('Hangi dilde kelime çalışmak istiyorsun? Sonradan değiştirebilir, birden çok dil çalışabilirsin.'):yukYazi();$('kwDilB').hidden=!y;
  /* Hazır kelimelerin anlamı uygulamanın dilinde: o dilin kendisi seçilmez (önceden seçilmişse kalır, anlamı Türkçe) */
  for(const e of [...$('kwDilB').children,...$('kwDil').options]){const k=e.dataset.kwd||e.value;e.hidden=e.disabled=DIL!=='tr'&&k===DIL&&k!==d}
  if(!d||!y)return;
  $('kwDil').value=d;$('kwYeni').value=kwYeniHak();$('kwOto').checked=!!KWC.o;$('kwDin').checked=KWC.l!==0;$('kwOtoW').hidden=$('kwDinW').hidden=!kwSesVar;
  const l=kwHepsi(),b=kwBugun(l),n=Math.min(b.yeni.length,b.hak),dr=kwDurumlar();
  $('kwBT').textContent=[b.tek.length&&T`${b.tek.length} tekrar`,n&&T`${n} yeni kelime`].filter(Boolean).join(', ')||T('Bugünlük tamam. İstersen biraz daha çalış.');
  $('kwGo').textContent=b.tek.length||n?T('Çalışmaya başla'):T('Biraz daha çalış');
  const ogr=l.filter(x=>dr[x.id]&&dr[x.id][0]>=KW_OGR).length;
  kwHtml('kwSay',[[kwSayi(today()),T('Bugün (kart)')],[kwSeri(),T('Üst üste gün')],[ogr,T('Öğrenilen')]].map(([v,k])=>`<div><b class="num">${v}</b><span>${k}</span></div>`).join(''));
  /* Sıra: zorlandıkların (varsa), kendi kelimelerin, başlanan konular, yeni konular, biten konular; ilk KW_ILK satır, gerisi "Tümünü göster" ile */
  const s=['ben',...KW_KSIRA.map(x=>x[0])].map(k=>{
    const c=l.filter(x=>x.k===k),o=c.filter(x=>dr[x.id]&&dr[x.id][0]>=KW_OGR).length,bs=c.filter(x=>dr[x.id]).length;
    return {k,n:c.length,o,bs,r:k==='ben'?0:!bs?2:o<c.length?1:3};
  }).sort((a,b)=>a.r-b.r),zor=kwZor(l).length;
  if(zor)s.unshift({k:'zor',n:zor,o:0,bs:0});
  $('kwLT').hidden=s.length<=KW_ILK;$('kwLT').textContent=kwTum?T('Daha az göster'):T`Tümünü göster (${s.length})`;$('kwLT').setAttribute('aria-expanded',kwTum);
  kwHtml('kwL',(kwTum?s:s.slice(0,KW_ILK)).map(({k,n,o,bs})=>
    `<button type="button" class="kwk" data-kwk="${k}"><b>${esc(kwKonuAd(k))}</b><small class="mute">${!n?T('Kendi kelimelerini ekle'):bs?T`${o} / ${n} öğrenildi`:T`${n} kelime`}</small>${bs?`<i aria-hidden="true"><span style="width:${Math.round(o/n*100)}%"></span><span style="width:${Math.round((bs-o)/n*100)}%"></span></i>`:''}</button>`).join(''));
}
function kwDilSec(d){if(!kwLoaded()||!kwDilOkMu(d)||d===KWC.d)return;kwYaz();KWC=Object.assign({},KWC,{d});kwCfgYaz()}
$('kwDilB').addEventListener('click',e=>{const b=e.target.closest('[data-kwd]');if(b)kwDilSec(b.dataset.kwd)});
$('kwDil').addEventListener('change',()=>kwDilSec($('kwDil').value));
$('kwYeni').addEventListener('change',()=>{KWC=Object.assign({},KWC,{y:+$('kwYeni').value});kwCfgYaz()});
$('kwOto').addEventListener('change',()=>{KWC=Object.assign({},KWC);if($('kwOto').checked)KWC.o=1;else delete KWC.o;kwCfgYaz()});
$('kwDin').addEventListener('change',()=>{KWC=Object.assign({},KWC);if($('kwDin').checked)delete KWC.l;else KWC.l=0;kwCfgYaz()});
$('kwGo').addEventListener('click',()=>{kwK=null;kwO=null;location.hash='kwcalis'});
$('kwLT').addEventListener('click',()=>{kwTum=!kwTum;kwRenderAna()});
$('kwL').addEventListener('click',e=>{
  const b=e.target.closest('[data-kwk]');if(!b)return;
  kwK=b.dataset.kwk;$('kwQ').value='';kwSakla();location.hash='kwkonu';
});
$('kwAdd').addEventListener('click',()=>{kwF=null;location.hash='kwform'});

/* ---------- Konu: kelime listesi ---------- */
/* Telefon sayfayı yeniden yüklerse açık konu oturumdan gelir */
function kwSakla(){try{sessionStorage.setItem('y-kw',kwK||'')}catch(e){/* kapalı */}}
function kwRenderKonu(){
  if(!kwK)try{kwK=sessionStorage.getItem('y-kw')||null}catch(e){/* kapalı */}
  if(!kwKonuAd(kwK))kwK='ben';
  const y=kwLoaded()&&!!KWC.d,ben=kwK==='ben',zor=kwK==='zor';
  $('kwKK').hidden=!y;$('kwKY').hidden=y;if(!y){$('kwKY').textContent=kwLoaded()?T('Önce bir dil seç.'):yukYazi();return}
  const c=kwKonu(kwK),dr=kwDurumlar(),q=ben?kwSade($('kwQ').value,true):'',l=q?c.filter(x=>kwSade(x.w+' '+x.m,true).includes(q)):c;
  $('kwKT').textContent=kwKonuAd(kwK);
  $('kwKGo').hidden=!c.length;$('kwKGo').textContent=ben?T('Kelimelerimi çalış'):zor?T('Bu kelimeleri çalış'):T('Bu konuyu çalış');$('kwKHep').hidden=ben||zor||!c.some(x=>!dr[x.id]);$('kwQW').hidden=!ben||c.length<10&&!$('kwQ').value;
  $('kwKBen').hidden=!ben;$('kwKBos').hidden=!!c.length||zor;$('kwKZor').hidden=!zor;
  $('kwKZor').textContent=c.length?T('Birkaç kez yanıldığın kelimeler. Kelimeyi yüksek sesle söyle, sesini bildiğin bir kelimeye ya da gözünde canlanan bir görüntüye bağla. Öğrenince listeden çıkar.'):T('Şu an zorlandığın kelime yok.');
  kwHtml('kwKL',l.slice(0,KW_GOR).map(x=>{
    const s=dr[x.id],ad=!s?T('Yeni'):s[0]>=KW_OGR?T('Öğrenildi'):T('Öğreniliyor');
    return `<div class="kwr"><${ben?`button type="button" data-kwe="${x.id}"`:'div'} class="kwrb">${kwYab(x.w)}<span>${esc(x.m)}</span></${ben?'button':'div'}>${s&&(ben||zor||s[2]||s[0]<KW_ARA.length-1)?`<small class="mute">${ad}</small>`:ben?`<small class="mute">${T('Yeni')}</small>`:`<button type="button" class="lk" data-kwb="${x.id}" aria-pressed="${!!s}" aria-label="${T`${esc(x.w)}: biliyorum`}">${s?'✓ ':''}${T('Biliyorum')}</button>`}${kwSesDug(x.w)}</div>`}).join('')+(l.length>KW_GOR?`<p class="mute">${T`İlk ${KW_GOR} kelime görünüyor. Diğerleri için ara.`}</p>`:l.length||!c.length?'':`<p class="mute">${T('Bu aramaya uyan kelime yok.')}</p>`));
}
$('kwQ').addEventListener('input',kwRenderKonu);
const kwBildi=()=>[KW_ARA.length-1,tkAdd(today(),KW_ARA[KW_ARA.length-1]),''];
$('kwKL').addEventListener('click',e=>{
  const b=e.target.closest('[data-kwb]'),d=e.target.closest('[data-kwe]');
  if(b){const id=b.dataset.kwb;kwPut(null,{i:{[id]:kwDur(id)?null:kwBildi()}});const y=$('kwKL').querySelector(`[data-kwb="${id}"]`);if(y)y.focus({preventScroll:true})}
  else if(d){kwF=d.dataset.kwe;location.hash='kwform'}
});
$('kwKHep').addEventListener('click',()=>{
  const l=kwKonu(kwK).filter(x=>!kwDur(x.id)),yaz=f=>Object.fromEntries(l.map(x=>[x.id,f()])),dil=KWC.d;if(!l.length)return;
  kwPut(null,{i:yaz(kwBildi)});undoBar(T`${l.length} kelime biliniyor sayıldı`,()=>kwPut(null,{i:yaz(()=>null)},dil));
});
$('kwKGo').addEventListener('click',()=>{kwO=null;location.hash='kwcalis'});
$('kwKEk').addEventListener('click',()=>{kwF=null;location.hash='kwform'});
$('kwKTop').addEventListener('click',()=>{location.hash='kwtoplu'});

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
  const q=kwSira(),sus=!!kwO&&kwO.sus;kwO={q,n:q.length,bit:0,dog:0,bil:0,yan:new Set(),dil:KWC.d,sus};kwSor();
}
const KW_ART={de:['der','die','das'],fr:['le','la','les',"l'"],es:['el','la','los','las'],it:['il','lo','la','i','gli','le',"l'"]};
const KW_ONEK={de:'ein|eine',en:'to|the|a|an',fr:'un|une|des',es:'un|una|unos|unas',it:'un|uno|una',bs:'-'};
const kwArt=(s,d)=>{const m=/^(\p{L}+)( |['’])/u.exec(s.trim().toLowerCase());return m&&(KW_ART[d]||[]).find(a=>a===(m[2]===' '?m[1]:m[1]+"'"))||''};
/* Karşılaştırma için sade yazım: büyük harf, aksan, noktalama ve tanımlık fark etmez; ä yerine ae, đ yerine dj de olur. ara: tanımlık kalsın */
function kwSade(s,ara){
  let x=kwYalin(s).trim().toLowerCase();const d=KWC.d,a=ara?'':kwArt(x,d);
  if(a)x=x.slice(a.length).trim();else if(!ara)x=x.replace(new RegExp('^('+(KW_ONEK[d]||'-')+") +(?=.)",'u'),'');
  x=x.replace(/ı/g,'i').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(!ara&&d==='de')x=x.replace(/([aou])e/g,'$1');
  if(!ara&&d==='bs')x=x.replace(/dj/g,'d');
  return x.replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
/* Aksanıyla yazım, tanımlıksız. Cevap aksanı atılınca tutsa da listedeki başka bir kelimeyse (schön yerine schon, sí yerine si) doğru sayılmaz. */
function kwTam(s){
  const x=s.replace(/[()]/g,' ').trim().toLowerCase().normalize('NFC'),a=kwArt(x,KWC.d);
  return (a?x.slice(a.length):x.replace(new RegExp('^('+(KW_ONEK[KWC.d]||'-')+') +(?=.)','u'),'')).replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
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
   Anlamı değiştirenler de sayılmaz: İtalyanca, Fransızca, İngilizcede çift harf (capello, poison, desert), Almancada ie/ei (schrieben). */
function kwTekFark(a,b){
  if(a===b||Math.min(a.length,b.length)<5||a[a.length-1]!==b[b.length-1])return false;
  const cift=s=>s.replace(/(.)\1+/gu,'$1');
  if(Math.abs(a.length-b.length)===1)return !['it','fr','en'].includes(KWC.d)&&cift(a)===cift(b);
  let i=0;while(a[i]===b[i])i++;
  if(KWC.d==='de'&&/^(ie|ei)$/.test(a.slice(i,i+2)))return false;
  return a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
const kwParca=w=>w.split(/[/,;](?![^(]*\))/);
/* Küçük yazım hatası: tanımlığı doğru ve (tanımlığına bakmadan) listedeki başka bir kelime değil */
function kwYakinMi(c,w){
  const y=kwAcik(c),x=kwSade(y),a=kwArt(y,KWC.d);
  return kwParca(w).some(k=>{const b=kwArt(k,KWC.d);return kwTekFark(x,kwSade(k))&&(!a||!b||a===b)})&&!kwHepsi().some(z=>kwParca(z.w).some(k=>kwSade(k)===x));
}
/* Telefon klavyesinde bulunmayabilen harfler: yazı kutusunun altında düğme olarak durur */
const KW_HARF={de:'äöüß',fr:'éèêàçùîôœ',es:'áéíóúñü',it:'àèéìòù',bs:'čćšžđ'};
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
function kwKok(w){
  const x=kwYalin(kwIlk(w)),a=kwArt(x,KWC.d);
  return a?x.slice(a.length).trim():x.replace(new RegExp('^('+(KW_ONEK[KWC.d]||'-')+') +(?=.)','iu'),'');
}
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
  $('kwPrW').hidden=!k;
  if(!k){kwYaz();kwSonuc();return}
  const x=k.x;
  if(k.tanit){
    kwKart(`<p class="mute">${T('Yeni kelime')}</p><div class="kww">${kwYab(x.w,'h2')}${kwSesDug(x.w)}</div><p class="kwm">${esc(x.m)}</p>${kwOrn(x)}`,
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
function kwKart(ust,alt){$('kwC').innerHTML=`<div class="card kwc">${ust}</div><div class="kwa">${alt}</div>`;const c=$('kwC').firstChild;c.tabIndex=-1;c.focus({preventScroll:true})}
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
  $('kwC').insertAdjacentHTML('beforeend',`<div class="card kwg ${dogru?'dog':'yan'}" role="status"><b>${yakin?T('Doğru sayıldı, küçük bir yazım hatası var'):dogru?T('Doğru'):T('Yanlış')}</b>${yazi&&(yakin||!dogru)?`<p class="mute">${T`Senin cevabın: ${esc(yazi)}`}</p>`:''}<div class="kww"><p>${kwYab(x.w)} · ${esc(x.m)}</p>${kwSesDug(x.w)}</div>${kwOrn(x)}<button type="button" class="btn" data-kwt="devam">${T('Devam')}</button>${!dogru&&o.tur==='yaz'&&secim?`<button type="button" class="link" data-kwt="say">${T('Yine de doğru say')}</button>`:''}${yakin?`<button type="button" class="link" data-kwt="yansay">${T('Yanlış say')}</button>`:''}</div>`);
  const b=$('kwC').querySelector('[data-kwt=devam]');b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});
  if(o.tur!=='sec')kwSoyle(x.w,true);
}
/* Sıradaki kart; yanlış bilinen birkaç kart sonra yeniden gelir */
function kwDevam(){
  const o=kwO,k=o.q.shift();
  if(o.son.dogru){o.bit++;if(!o.yan.has(k.x.id))o.dog++}
  else{o.yan.add(k.x.id);o.q.splice(3,0,{x:k.x,tekrar:true})}
  if(kwBek.n>=5)kwYaz();
  kwSor();
}
function kwSonuc(){
  const o=kwO,l=kwK?kwKonu(kwK):kwHepsi(),b=kwBugun(l),kal=b.tek.length+(kwK?0:Math.min(b.yeni.length,b.hak));
  kwKart(!o.n&&!o.bil?`<h2>${T('Çalışılacak kelime yok')}</h2>`:`<h2>${T('Bitti')}</h2><p class="kwm">${o.n?T`${o.dog} / ${o.n} kelimeyi ilk seferde bildin.`:T`${o.bil} kelime biliniyor sayıldı.`}</p>${o.yan.size?`<p class="mute">${T('Tekrar edilecekler')}</p><ul class="kwy">${l.filter(x=>o.yan.has(x.id)).map(x=>`<li>${kwYab(x.w)} ${esc(x.m)}</li>`).join('')}</ul>`:''}`,
    `<button type="button" class="btn" data-kwt="kapat">${T('Tamam')}</button><button type="button" class="ghost" data-kwt="yine">${kal?T`Devam et (${kal} kaldı)`:T('Biraz daha çalış')}</button>`);
}
$('kwC').addEventListener('click',e=>{
  const c=e.target.closest('[data-kwc]'),t=e.target.closest('[data-kwt]'),o=kwO;if(!o)return;
  if(c){const i=+c.dataset.kwc,x=o.q[0].x;kwCevap(o.sik[i]===kwDogruSik(o.tur,x),i);return}
  if(!t)return;
  const k=o.q[0],is=t.dataset.kwt;
  if(is==='ogren'){o.q.shift();o.q.splice(2,0,{x:k.x});kwSor()}
  else if(is==='bil'){o.q.shift();o.n--;o.bil++;(kwBek.i[o.dil]=kwBek.i[o.dil]||{})[k.x.id]=kwBildi();kwBek.n++;kwSor()}
  else if(is==='bos')kwCevap(false,0);
  else if(is==='sus'){if(!o.son){o.sus=true;speechSynthesis.cancel();kwSor()}}
  else if(is==='say'){kwIsle(k,true,o.son.eski,false);o.son.dogru=true;kwDevam()}
  else if(is==='yansay'){kwIsle(k,false,o.son.eski,false);o.son.dogru=false;kwDevam()}
  else if(is==='devam')kwDevam();
  else if(is==='yine')kwBasla();
  else if(is==='kapat')navDone(kwK?'kwkonu':'kelime');
});
$('kwC').addEventListener('submit',e=>{
  e.preventDefault();const v=$('kwYI').value.trim();if(!kwO||kwO.son)return;
  if(!v){$('kwYI').focus();return}
  const w=kwO.q[0].x.w,d=kwDogruMu(v,w),y=!d&&kwYakinMi(v,w);kwCevap(d||y,1,v,y);
});

/* ---------- Kendi kelimen ---------- */
$('kwFA').innerHTML=KW_ART.de.map(a=>`<button type="button" class="ghost" data-kwa="${a}">${a}</button>`).join('');
function kwFormAc(){
  const y=kwLoaded()&&!!KWC.d;$('kwFF').hidden=!y;$('kwFY').hidden=y;if(!y){$('kwFY').textContent=kwLoaded()?T('Önce bir dil seç.'):yukYazi();return}
  const x=kwF&&kwVeri().k[kwF]||null;if(!x)kwF=null;
  $('kwFT').textContent=x?T('Kelimeyi düzenle'):T('Yeni kelime');$('kwFE').textContent='';
  $('kwFWL').textContent=T`${kwDilAd()} kelime¦dil`;$('kwFW').lang=KWC.d;$('kwFW').value=x?x.w:'';$('kwFM').value=x?x.m:'';$('kwFO').value=x&&x.o||'';
  $('kwFA').hidden=KWC.d!=='de';$('kwFH').innerHTML=kwHarfler();$('kwFH').hidden=!KW_HARF[KWC.d];$('kwFX').hidden=!x;$('kwFYn').hidden=!!x;$('kwFVaz').href='#'+(kwK==='ben'?'kwkonu':'kelime');kwFArt();
  if(!x)setTimeout(()=>{if(location.hash==='#kwform'&&!$('kwFF').contains(document.activeElement))$('kwFW').focus()},50);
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
  const er=(s,id)=>{$('kwFE').textContent=s;if(id)$(id).focus()},eski=kwF&&kwVeri().k[kwF];
  if(kwF&&!eski)return er(T('Bu kelime başka bir cihazda silinmiş.'));
  const x=kwKelTmz({w:$('kwFW').value,m:$('kwFM').value,o:$('kwFO').value,t:eski?eski.t:Date.now()});
  if(!kwMetin($('kwFW').value,KW_WMAX)||KWC.d==='de'&&KW_ART.de.includes($('kwFW').value.trim().toLowerCase()))return er(T('Kelimeyi yaz.'),'kwFW');
  if(!x)return er(T('Türkçe anlamını yaz.'),'kwFM');
  const l=Object.entries(kwVeri().k),ayni=l.find(([id,y])=>id!==kwF&&y.w.toLowerCase()===x.w.toLowerCase());
  if(ayni)return er(T`Bu kelime zaten listende: ${ayni[1].m}`,'kwFW');
  if(!eski&&l.length>=KW_MAX)return er(T`Bir dilde en fazla ${KW_MAX} kelime eklenebilir.`);
  if(new Blob([JSON.stringify(l),JSON.stringify(x)]).size>KW_BAYT)return er(T('Bu dil için ayrılan yer doldu. Kullanmadığın kelimelerden birkaçını sil.'));
  const id=eski?kwF:tkNewId(),d=KWC.d;kwPut(null,{k:{[id]:x}});
  if(yine){for(const id of ['kwFW','kwFM','kwFO'])$(id).value='';kwFArt();$('kwFE').textContent='';undoBar(T`Eklendi: ${x.w}`,()=>kwPut(null,{k:{[id]:null}},d));$('kwFW').focus();return}
  kwBitti=true;navDone(kwK==='ben'?'kwkonu':'kelime');
}
$('kwFF').addEventListener('submit',e=>{e.preventDefault();kwFKaydet(false)});
$('kwFYn').firstElementChild.addEventListener('click',()=>kwFKaydet(true));
/* Forma yazılmış olan ilk satır olarak taşınır */
let kwTIlk='';
$('kwFTop').addEventListener('click',()=>{
  const [w,m,o]=['kwFW','kwFM','kwFO'].map(id=>$(id).value.trim());
  kwTIlk=o||m&&!w?[w,m,o].join('\t'):m?w+' - '+m:w;location.replace('#kwtoplu');
});
$('kwFDel').addEventListener('click',()=>{
  const id=kwF,x=id&&kwVeri().k[id],s=x&&kwDur(id),d=KWC.d;if(!x||kwBitti)return;
  kwBitti=true;kwPut(null,{k:{[id]:null},i:{[id]:null}});
  window.addEventListener('hashchange',()=>undoBar(T`Silindi: ${x.w}`,()=>kwPut(null,Object.assign({k:{[id]:x}},s&&{i:{[id]:s}}),d)),{once:true});
  navDone(kwK==='ben'?'kwkonu':'kelime');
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
  const y=kwLoaded()&&!!KWC.d;$('kwTF').hidden=!y;$('kwTY').hidden=y;$('kwTM').value=kwTIlk&&kwTIlk+'\n';kwTIlk='';$('kwTTers').checked=false;$('kwTE').textContent='';
  if(!y){$('kwTY').textContent=kwLoaded()?T('Önce bir dil seç.'):yukYazi();$('kwTS').textContent='';kwHtml('kwTO','');return}
  $('kwTL').textContent=T`${kwDilAd()} kelimeler ve anlamları`;$('kwTM').placeholder=kwHaz(KWC.d).filter(x=>x.k==='d').slice(0,3).map(x=>x.w+' - '+x.m).join('\n');
  $('kwTVaz').href='#'+(kwK==='ben'?'kwkonu':'kelime');kwTCiz();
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
$('kwTM').addEventListener('input',()=>{$('kwTE').textContent='';kwTCiz()});
$('kwTTers').addEventListener('change',kwTCiz);
$('kwTF').addEventListener('submit',e=>{
  e.preventDefault();if(kwBitti||!kwRef||!kwLoaded()||!KWC.d)return;
  const l=kwTListe().filter(y=>y.x),d=KWC.d,k={};
  if(!l.length){$('kwTE').textContent=$('kwTM').value.trim()?T('Eklenecek kelime yok. Satırları kontrol et.'):T('Önce kelimeleri yaz ya da yapıştır.');$('kwTM').focus();return}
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
  else if(h==='kwform'){if($('kwFF').hidden)kwFormAc()}
  else if(h==='kwtoplu'){if($('kwTF').hidden)kwTAc();else kwTCiz()}
  /* Süren çalışma dışarıdan gelen veriyle yeniden çizilmez; veri yeni yüklendiyse başlar */
  else if(h==='kwcalis'&&!kwO){
    if(kwLoaded()&&KWC.d)kwBasla();
    else{$('kwPrW').hidden=true;$('kwC').innerHTML='<p class="mute">'+(kwLoaded()?T('Önce bir dil seç.'):yukYazi())+'</p>'}
  }
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#kwcalis'&&kwO){kwO=null;kwYaz();if(kwSesVar)speechSynthesis.cancel()}});
TASLAK.kwform={hazir:()=>kwLoaded()&&!!KWC.d,al:()=>({f:kwF,k:kwK,d:KWC.d}),
  koy(x){if(x.d!==KWC.d||x.f&&!kwVeri().k[x.f])return false;kwF=x.f;kwK=x.k},ui:kwFArt};
TASLAK.kwtoplu={hazir:()=>kwLoaded()&&!!KWC.d,al:()=>({k:kwK,d:KWC.d}),koy(x){if(x.d!==KWC.d)return false;kwK=x.k},ui:()=>kwTCiz()};
SUBS.push({screen:'kw',views:KW_VIEWS,
  open(h){
    const ana=h==='kelime';kwBitti=false;if(ana)kwK=null;
    $('kwBack').href=ana?'#ana':h!=='kwkonu'&&kwK&&(!/^kw(form|toplu)$/.test(h)||kwK==='ben')?'#kwkonu':'#kelime';$('kwBack').setAttribute('aria-label',ana?T('Ana menü'):T('Geri'));
    $('kwAdd').hidden=true;
    if(kwSesVar)speechSynthesis.getVoices(); // ses listesi ilk istekten sonra dolar: çalışma başlayınca hazır olsun
    if(h==='kwform')kwFormAc();
    else if(h==='kwtoplu')kwTAc();
    else kwRender();
  },
  bos:()=>kwLoaded()&&!KWC.d,
  /* Ana menüdeki "Bugün" kartı: sadece çalışmaya başlamış olana */
  today(){
    if(!kwLoaded()||!KWC.d||!Object.keys(KWS).length)return [];
    const b=kwBugun(kwHepsi()),n=b.tek.length+Math.min(b.yeni.length,b.hak);
    return n||kwSayi(today())?[{k:T('Kelime'),v:n?T`${kwDilAd()} · ${n} kart`:T('Bugünlük tamam'),go:'kelime'}]:[];
  },
  start(uid){kwStart(uid)},
  stop(){kwStop()},
  day(){kwRender()}
});
