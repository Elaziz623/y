'use strict';
/* Y Alışkanlık — Y'nin alt uygulaması: günlük alışkanlıklar, dokununca işaretleme, üst üste gün (seri), aylık görünüm.
   Ortak araçlar: $, esc, db, SUBS, undoBar, navDone, homeToday (core.js); today, trCmp (cut.js);
   tkOk, tkAdd, tkDate, tkDim, tkN, tkShort, tkLong, tkFirst, tkNewId, TK_COL, TK_COLN, TK_DS (takvim.js).
   Firestore: ana belge users/{uid}/apps/aliskanlik : {v:1, t, h:{id:"<JSON>"}}
     alışkanlık {n: ad, b: başladığı gün, t: oluşturma (ms), c?: 0–5 renk, w?: [0–6 (0=Pazar)] sadece bu günler, hf?: 1–6 haftada kaç gün (gün seçmeden),
       k?: 2–20 günde kaç kez, ar?: 1 bitirildi (listede görünmez, geçmişi durur), e?: [{d: bu günden önce, w?, hf?, k?, ar?: 1 o arada bitirilmişti}] eski hedefler (tarihe göre artan, ≤20; hedef değişince geçmiş günler bozulmaz)};
       w ve hf birlikte olmaz, ikisi de yoksa her gün
   Ay belgeleri users/{uid}/apps/aliskanlik/ay/{YYYY-AA} : {t, k:{"<id>_<GG>": sayı}} (o gün kaç kez yapıldı; yoksa yapılmadı)
     ve isteğe bağlı "izin_<GG>": 1 (o gün izinli: hiçbir alışkanlık beklenmez, seri bozulmaz, yapılan yine sayılır)
   Her alışkanlık ve her günün işareti ayrı alan olarak merge ile yazılır; kurallar en fazla 100 alışkanlık, ayda 3200 işarete izin verir. */
const AL_VIEWS=['aliskanlik','aldetay','alform'];
const AL_MAX=100,AL_NMAX=60,AL_KMAX=20,AL_EMAX=20,AL_IZIN='izin';
/* İlk açılışta tek dokunuşla eklenen örnekler: [ad, renk, günde kaç kez] */
const AL_ORNEK=[[T('Su iç'),1,8],[T('Kitap oku'),0],[T('Yürüyüş yap'),2],[T('Erken yat'),4],[T('Diş ipi kullan'),5]];
/* AL: {id: alışkanlık}, alK: {ay:{"id_GG": sayı}}; alHam: AL'nin ham metinleri (gelen verinin kendi yazmamızın yankısı olup olmadığını anlamak için) */
let AL={},alHam={},alK={},alRef=null,alUnsub=[],alPend={main:false,ay:false},alMainOk=false,alAyOk=false,alAyBos=false,alMainOn=false,alFail=false,alErr=false;
/* alG: seçili gün; alId: açık alışkanlık; alAy: ayrıntıdaki ay; alGeri: formun döndüğü ekran; alBitti: form kaydedildi, ikinci dokunuş yok sayılır */
let alG=null,alId=null,alAy=null,alGeri='aliskanlik',alRenk=0,alSik='g',alGun=[],alBitti=false;

/* ---------- Veri ---------- */
/* Hedef: {w?|hf?, k?} */
function alHedefTmz(x){
  const o={},w=Array.isArray(x.w)?[...new Set(x.w)].filter(g=>Number.isInteger(g)&&g>=0&&g<=6).sort():[];
  if(w.length&&w.length<7)o.w=w;
  else if(Number.isInteger(x.hf)&&x.hf>0&&x.hf<7)o.hf=x.hf;
  if(Number.isInteger(x.k)&&x.k>1&&x.k<=AL_KMAX)o.k=x.k;
  return o;
}
function alClean(x){
  if(!x||typeof x!=='object'||typeof x.n!=='string'||!x.n.trim())return null;
  const o={n:x.n.trim().slice(0,AL_NMAX),b:tkOk(x.b)?x.b:today(),t:Number.isFinite(x.t)&&x.t>0?x.t:1};
  if(Number.isInteger(x.c)&&x.c>0&&x.c<TK_COL.length)o.c=x.c;
  Object.assign(o,alHedefTmz(x));
  const e=(Array.isArray(x.e)?x.e:[]).filter(y=>y&&tkOk(y.d)).map(y=>Object.assign({d:y.d},alHedefTmz(y),y.ar===1?{ar:1}:{})).sort((a,b)=>a.d<b.d?-1:1).slice(-AL_EMAX);if(e.length)o.e=e;
  if(x.ar===1)o.ar=1;
  return o;
}
function alParse(h){
  const o={};
  for(const [id,v] of Object.entries(h)){if(!/^[a-z0-9]{1,20}$/.test(id))continue;let x=null;try{x=alClean(JSON.parse(v))}catch(e){}if(x)o[id]=x}
  return o;
}
const alParseAy=k=>Object.fromEntries(Object.entries(k||{}).filter(([a,n])=>/^[a-z0-9]{1,20}_(0[1-9]|[12]\d|3[01])$/.test(a)&&Number.isInteger(n)&&n>0));
async function alRead(r){
  const [m,q]=await Promise.all([r.get(),r.collection('ay').get()]),i={};
  q.forEach(d=>{i[d.id]=alParseAy((d.data()||{}).k)});
  return m.exists||q.size?{aliskanliklar:alParse(m.exists&&m.data().h||{}),isaretler:i}:null;
}
const alLoaded=()=>alMainOk&&alAyOk;
function alSt(){
  const el=$('alSt');if(!alRef){el.textContent='';return}
  if(alErr){el.textContent=T('Veriler okunamadı');return}
  if(!alLoaded()){el.textContent=navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…');return}
  if(alFail){el.textContent=T('Kaydedilemedi');return}
  const p=alPend.main||alPend.ay;
  el.textContent=!navigator.onLine?(p?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):(p?T('Kaydediliyor…'):T('Kaydedildi'));
}
/* Alışkanlıkları yaz (x) ya da sil (null) ve işaretleri yaz (sayı) ya da sil (0), hepsi tek seferde: h={id:x|null}, k={ay:{"id_GG":n}} */
function alPut(h,k){
  if(!alRef)return Promise.resolve(false);
  const DEL=firebase.firestore.FieldValue.delete(),b=db.batch(),w={};
  for(const [id,x] of Object.entries(h||{})){
    if(x){AL[id]=x;alHam[id]=w[id]=JSON.stringify(x)}else{delete AL[id];delete alHam[id];w[id]=DEL}
  }
  if(Object.keys(w).length)b.set(alRef,{v:1,t:Date.now(),h:w},{merge:true});
  for(const [ay,l] of Object.entries(k||{})){
    const y={},m=alK[ay]=alK[ay]||{};
    for(const [a,n] of Object.entries(l))if(n){m[a]=n;y[a]=n}else{delete m[a];y[a]=DEL}
    b.set(alRef.collection('ay').doc(ay),{t:Date.now(),k:y},{merge:true});
  }
  alRender();const p=b.commit();alSt();
  return p.then(()=>{if(alFail){alFail=false;alSt()}return true},()=>{alFail=true;alSt();$('undo').hidden=true;return false});
}
const alEsit=(a,b)=>{const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>a[x]===b[x])};
function alStart(uid){
  alStop();
  alRef=db.collection('users').doc(uid).collection('apps').doc('aliskanlik');
  const hata=()=>{alErr=true;alSt()};
  alUnsub.push(alRef.onSnapshot({includeMetadataChanges:true},s=>{
    alPend.main=s.metadata.hasPendingWrites;
    /* İnternet yokken telefonda kopya da yoksa boş cevap gelir: veri yok sanılmasın */
    if(!s.exists&&s.metadata.fromCache){alSt();return}
    const h=Object.assign({},s.exists&&s.data().h),ilk=!alMainOk;alMainOk=true;alMainOn=s.metadata.fromCache;if(alAyBos&&alMainOn)alAyOk=true;
    if(ilk||!alEsit(h,alHam)){alHam=h;AL=alParse(h);alRender();if(ilk&&location.hash==='#alform')alOpenForm()}
    alSt();
  },hata));
  alUnsub.push(alRef.collection('ay').onSnapshot({includeMetadataChanges:true},q=>{
    const k={};q.forEach(d=>{k[d.id]=alParseAy((d.data()||{}).k)});
    alPend.ay=q.metadata.hasPendingWrites;
    /* Çevrimdışı boş cevap: alışkanlıklar telefondaki kopyadan geldiyse (alMainOn) henüz hiç işaret yoktur, değilse sunucudan gelene kadar "yüklendi" sayılmaz */
    if(!q.size&&q.metadata.fromCache&&!alAyOk&&!alMainOn){alAyBos=true;alSt();return}
    const ayni=alAyOk&&[...new Set([...Object.keys(k),...Object.keys(alK)])].every(a=>alEsit(k[a]||{},alK[a]||{}));alAyOk=true;
    if(!ayni){alK=k;alRender()}
    alSt();
  },hata));
  alSt();
}
function alStop(){
  for(const f of alUnsub)f();
  alUnsub=[];alRef=null;AL={};alHam={};alK={};alPend={main:false,ay:false};alMainOk=alAyOk=alAyBos=alMainOn=alFail=alErr=false;alG=alId=alAy=null;
  alSt();alRender();
}
for(const ad of ['online','offline'])window.addEventListener(ad,()=>{alSt();$('alFY').textContent=yukYazi();if(!alLoaded())alRender()});

/* ---------- Hesaplar ---------- */
const alRenkOf=x=>TK_COL[x.c||0];
const alSay=(id,g)=>(alK[g.slice(0,7)]||{})[id+'_'+g.slice(8)]||0;
/* İzin günü (hasta, yolculuk): bütün alışkanlıklar için geçerli */
const alIzin=g=>alSay(AL_IZIN,g)>0;
/* O gün geçerli olan hedef: sonradan değiştiyse eskisi */
const alHedef=(x,g)=>(x.e||[]).find(y=>g<y.d)||x;
const alTam=(id,g)=>alSay(id,g)>=(alHedef(AL[id]||{},g).k||1);
/* O gün sıklığa uyuyor mu (haftada N günken belli bir gün yoktu; bitirilmişken ve izin gününde beklenmez) */
function alVar(x,g){const h=alHedef(x,g);return h.ar||alIzin(g)?false:h.w?h.w.includes(tkDate(g).getDay()):!h.hf||!!x.hf}
/* O günün listesinde ve sayacında beklenen mi. Yapıldıysa hep evet; başlamadan önce hayır; haftada N gün olan sadece bugün, haftanın hedefi dolmadıysa */
const alBek=(id,g)=>{const x=AL[id],h=alHedef(x,g);return alTam(id,g)||g>=x.b&&(h.hf?!alIzin(g)&&g===today()&&alHaftaSay(id,g)<h.hf:alVar(x,g))};
/* O haftanın sonunda geçerli olan haftalık hedef */
const alHaftaHf=(x,g)=>alHedef(x,tkAdd(alHaftaBas(g),6)).hf||x.hf;
const alSirali=ar=>Object.entries(AL).filter(([,x])=>!!x.ar===!!ar).sort((a,b)=>a[1].t-b[1].t||trCmp(a[1].n,b[1].n));
const alHaftaBas=g=>tkAdd(g,-((tkDate(g).getDay()-tkFirst()+7)%7));
const alHafta=g=>{const b=alHaftaBas(g);return [0,1,2,3,4,5,6].map(i=>tkAdd(b,i))};
const alHaftaSay=(id,g)=>alHafta(g).filter(d=>alTam(id,d)).length;
/* İlk gün: başladığı gün ya da daha önce işaretlenmiş ilk gün */
function alIlk(id){
  let m=AL[id].b;
  for(const [ay,l] of Object.entries(alK))if(ay<=m.slice(0,7))for(const a of Object.keys(l))if(a.startsWith(id+'_')){const g=ay+'-'+a.slice(-2);if(g<m&&tkOk(g))m=g}
  return m;
}
/* Üst üste {simdi, en}: her gün ya da belli günlerde gün, haftada N kezde hafta sayısı. Bugün (bu hafta) henüz yapılmadıysa seri bozulmaz.
   en: false ise sadece şimdiki seri (ana ekranda hızlı olsun). */
function alSeri(id,en){
  const x=AL[id],t=today(),ilk=alIlk(id),adim=x.hf?7:1;let n=0,best=0,simdi=-1;
  for(let g=x.hf?alHaftaBas(t):t,i=0;(x.hf?tkAdd(g,6):g)>=ilk;g=tkAdd(g,-adim),i++){
    const ok=x.hf?alHaftaSay(id,g)>=alHaftaHf(x,g):alTam(id,g);
    if(!ok&&(x.hf?alHafta(g).some(d=>alIzin(d)||alHedef(x,d).ar):!alVar(x,g)))continue; /* beklenmeyen gün ve izinli gün (hafta) seriyi bozmaz; yapıldıysa sayılır */
    if(ok)n++;
    else if(i>0){if(simdi<0)simdi=n;if(!en)break;best=Math.max(best,n);n=0}
  }
  if(simdi<0)simdi=n;
  return {simdi,en:Math.max(best,n,simdi)};
}
const alSikYaz=x=>(x.w?x.w.slice().sort((a,b)=>(a-tkFirst()+7)%7-(b-tkFirst()+7)%7).map(g=>TK_DS[g]).join(', '):x.hf?T`Haftada ${x.hf} gün`:T('Her gün'))+(x.k?` · ${T`günde ${x.k} kez`}`:'');
const alBirim=(x,n)=>x.hf?T`${n} hafta üst üste`:x.w?T`${n} kez üst üste`:T`${n} gün üst üste`,alBirim1=x=>x.hf?T('hafta'):x.w?T('kez'):T('gün');

/* ---------- Ana ekran ---------- */
function alSatir(id,x,g){
  const n=alSay(id,g),k=alHedef(x,g).k||1,ok=n>=k,s=alSeri(id).simdi;
  const alt=[x.hf?(g>=alHaftaBas(today())?T('Bu hafta')+' ':T('O hafta')+' ')+alHaftaSay(id,g)+' / '+alHaftaHf(x,g):s<2&&alSikYaz(alHedef(x,g)),s>1&&alBirim(x,s)].filter(Boolean).join(' · ');
  return `<div class="alr${ok?' ok':''}" style="--c:${alRenkOf(x)}"><button type="button" class="alb" data-ald="${id}"><b>${esc(x.n)}</b><small class="mute">${esc(alt)}</small></button><button type="button" class="alc" data-alk="${id}" aria-pressed="${ok}" aria-label="${esc(x.n)}: ${k>1?n+' / '+k:ok?T('yapıldı'):T('yapılmadı')}" style="--p:${Math.min(100,Math.round(n/k*100))}%"><span class="num">${ok?'':k>1?n+'/'+k:''}</span></button></div>`;
}
function alRenderAna(){
  const t=today();if(!alG||alG>t)alG=t;
  const l=alSirali(),ar=alSirali(true),y=alLoaded();
  $('alBos').hidden=!!l.length;$('alDolu').hidden=!l.length;
  $('alBosT').textContent=!y?yukYazi():T('Her gün yapmak istediğin küçük şeyleri ekle, yaptıkça dokun. Birine dokunarak başla ya da kendin yaz:');
  $('alOrn').hidden=$('alIlkB').hidden=!y;
  $('alArW').hidden=!ar.length;$('alArL').innerHTML=ar.map(([id,x])=>`<button type="button" class="alar" data-ald="${id}"><span class="dot" style="background:${alRenkOf(x)}"></span><b>${esc(x.n)}</b></button>`).join('');
  $('alArS').textContent=T`${ar.length} alışkanlık`;
  if(!l.length)return;
  const h=alHafta(alG);
  $('alHT').textContent=h.includes(t)?T('Bu hafta'):tkShort(h[0])+' – '+tkShort(h[6]);$('alBu').hidden=alG===t;$('alNext').disabled=h[6]>=t;
  $('alGun').innerHTML=h.map(g=>{
    const d=l.filter(([id])=>alBek(id,g)),ok=d.filter(([id])=>alTam(id,g)).length,bir=l.some(([id])=>alSay(id,g)),hep=d.length&&ok===d.length,iz=alIzin(g);
    return `<button type="button" data-alg="${g}" class="${g===alG?'on':''}${g===t?' bu':''}" aria-pressed="${g===alG}"${g>t?' disabled':''} aria-label="${esc(tkLong(g))}${g>t?'':iz?', '+T('izin günü'):hep?', '+T('hepsi yapıldı'):bir?', '+T('bir kısmı yapıldı'):', '+T('yapılan yok')}"><span>${TK_DS[tkDate(g).getDay()]}</span><b class="num">${+g.slice(8)}</b><i class="${iz?'izin':g>t||!bir?'yok':hep?'':'yari'}"></i></button>`}).join('');
  /* O gün beklenenler; diğerleri altta (yine de işaretlenebilir) */
  const bek=l.filter(([id])=>alBek(id,alG)),dig=l.filter(([id])=>!alBek(id,alG)),n=bek.filter(([id])=>alTam(id,alG)).length,iz=alIzin(alG);
  $('alGT').textContent=alG===t?T('Bugün'):tkLong(alG);
  $('alIz').textContent=iz?T('İzni kaldır'):T('İzin günü yap');
  $('alSay').textContent=iz||!bek.length?'':n===bek.length?T('Hepsi tamam'):n+' / '+bek.length;
  $('alL').innerHTML=(iz?`<p class="mute alizn">${T('İzin günü: serilerin bozulmaz. Yaptığın olursa yine işaretle.')}</p>`:'')+bek.map(([id,x])=>alSatir(id,x,alG)).join('')||(iz?'':`<p class="mute drempty">${T('Bu gün için alışkanlık yok.')}</p>`);
  $('alDigW').hidden=!dig.length;$('alDig').innerHTML=dig.map(([id,x])=>alSatir(id,x,alG)).join('');
}
function alRender(){
  homeToday();
  if(!$('al').classList.contains('on'))return;
  if(location.hash==='#aliskanlik')alRenderAna();
  else if(location.hash==='#aldetay')alRenderDet();
}
/* İşaret: bir kez yapılanda aç/kapa; günde birkaç kez olanda her dokunuş 1 artırır, dolunca sıfırlar (geri alınabilir) */
function alDokun(id,g){
  const x=AL[id];if(!x||!alRef||!alLoaded()||g>today())return;
  const n=alSay(id,g),k=alHedef(x,g).k||1,ay=g.slice(0,7),a=id+'_'+g.slice(8),yaz=v=>alPut(null,{[ay]:{[a]:v}});
  if(n>=k){yaz(0);undoBar(T`İşaret kaldırıldı: ${x.n}`,()=>{if(AL[id])yaz(n)})}
  else yaz(n+1);
}
/* Yeniden çizimden sonra dokunulan düğme odakta kalsın (klavye ve ekran okuyucu) */
function alOdak(kok,sel){const y=$(kok).querySelector(sel);if(y)y.focus({preventScroll:true})}
$('v-aliskanlik').addEventListener('click',e=>{
  const k=e.target.closest('[data-alk]'),d=e.target.closest('[data-ald]'),g=e.target.closest('[data-alg]');
  if(k){alDokun(k.dataset.alk,alG);alOdak('v-aliskanlik',`[data-alk="${k.dataset.alk}"]`)}
  else if(d){alId=d.dataset.ald;$('alHD').open=false;$('alHM').textContent=AL_HM;alAy=null;alGeri='aliskanlik';alSakla();location.hash='aldetay'}
  else if(g){alG=g.dataset.alg;alRenderAna();alOdak('alGun','.on')}
});
$('alPrev').addEventListener('click',()=>{alG=tkAdd(alG,-7);alRenderAna()});
$('alNext').addEventListener('click',()=>{alG=tkAdd(alG,7);alRenderAna()});
$('alIz').addEventListener('click',()=>{if(alRef&&alLoaded()&&alG<=today())alPut(null,{[alG.slice(0,7)]:{[AL_IZIN+'_'+alG.slice(8)]:alIzin(alG)?0:1}})});
$('alBu').addEventListener('click',()=>{alG=today();alRenderAna()});
$('alOrn').innerHTML=AL_ORNEK.map(([n],i)=>`<button type="button" class="lk" data-alo="${i}">+ ${esc(n)}</button>`).join('');
$('alOrn').addEventListener('click',e=>{
  const b=e.target.closest('[data-alo]');if(!b||!alLoaded())return;
  const [n,c,k]=AL_ORNEK[b.dataset.alo],id=tkNewId();
  alPut({[id]:alClean({n,c,k,b:today(),t:Date.now()})});undoBar(T`Eklendi: ${n}`,()=>alPut({[id]:null}));
});

/* ---------- Ayrıntı: seri, ay görünümü ---------- */
/* Telefon sayfayı yeniden yüklerse açık alışkanlık ve düzenleme oturumdan gelir */
function alSakla(){try{sessionStorage.setItem('y-al',JSON.stringify([alId,alGeri]))}catch(e){}}
function alYukle(){
  if(alId)return;
  try{const [id,g]=JSON.parse(sessionStorage.getItem('y-al'))||[];if(id&&typeof id==='string'){alId=id;alGeri=g==='aldetay'?g:'aliskanlik'}}catch(e){}
}
function alRenderDet(){
  alYukle();
  const x=AL[alId];$('alDK').hidden=!x;$('alDY').hidden=!!x;
  if(!x){$('alDY').textContent=alMainOk?T('Alışkanlık bulunamadı. Geri dönüp listeden seç.'):yukYazi();return}
  const t=today(),s=alSeri(alId,true),ay=alAy=alAy||t.slice(0,7),ilk=ay+'-01',son=tkDim(tkDate(ilk));
  $('alDK').style.setProperty('--c',alRenkOf(x));
  $('alDN').textContent=x.n;$('alDS').textContent=alSikYaz(x)+(x.ar?' · bitirildi':'');
  $('alHW').hidden=!!x.ar;
  /* Son 30 gün: başlamadan önceki günler beklenen sayılmaz */
  const bas=alIlk(alId);let yap=0,bek=0;
  for(let i=0;i<30;i++){const g=tkAdd(t,-i);if(g<bas)break;const ok=alTam(alId,g);if(ok)yap++;if(!x.hf&&(ok||alVar(x,g)&&g!==t))bek++}
  $('alDO').innerHTML=[[s.simdi,T`Şimdi (${alBirim1(x)})`],[s.en,T`En uzun (${alBirim1(x)})`],[x.hf?yap:yap+' / '+bek,T('Son 30 gün')]].map(([v,l])=>`<div><b class="num">${v}</b><span>${l}</span></div>`).join('');
  $('alDM').textContent=tkDate(ilk).toLocaleDateString(YEREL,{month:'long',year:'numeric'});$('alDNx').disabled=ay>=t.slice(0,7);$('alDPv').disabled=ay<='2020-01';
  const bos=(tkDate(ilk).getDay()-tkFirst()+7)%7;
  $('alDG').innerHTML=[0,1,2,3,4,5,6].map(i=>`<i aria-hidden="true">${TK_DS[(i+tkFirst())%7]}</i>`).join('')+'<span></span>'.repeat(bos)+Array.from({length:son},(_,i)=>{
    const g=ay+'-'+String(i+1).padStart(2,'0'),n=alSay(alId,g),ok=alTam(alId,g),iz=alIzin(g);
    return `<button type="button" data-alt="${g}" class="${ok?'ok':n?'yari':''}${g===t?' bu':''}${alVar(x,g)?'':' dis'}${iz?' izin':''}" aria-pressed="${ok}"${g>t?' disabled':''} aria-label="${esc(tkLong(g))}: ${ok?T('yapıldı'):n?n+' / '+alHedef(x,g).k:T('yapılmadı')}${iz?', '+T('izin günü'):''}">${i+1}</button>`}).join('');
  $('alDZ').hidden=!$('alDG').querySelector('.izin');
}
$('alDG').addEventListener('click',e=>{const b=e.target.closest('[data-alt]');if(!b)return;alDokun(alId,b.dataset.alt);alOdak('alDG',`[data-alt="${b.dataset.alt}"]`)});
function alAyGit(k){const [y,m]=alAy.split('-').map(Number),n=y*12+m-1+k;alAy=Math.floor(n/12)+'-'+String(n%12+1).padStart(2,'0');alRenderDet()}
$('alDPv').addEventListener('click',()=>alAyGit(-1));
$('alDNx').addEventListener('click',()=>alAyGit(1));
$('alDE').addEventListener('click',()=>{alGeri='aldetay';alSakla();location.hash='alform'});

/* Telefon takvimine tekrarlı, alarmlı etkinlik: ilk uygun günden başlar. Seçili günlerde haftalık, diğerlerinde her gün. */
const AL_HM=$('alHM').textContent;
$('alHB').addEventListener('click',()=>{
  const x=AL[alId],s=$('alHS').value;if(!x)return;
  if(!TK_HM.test(s)){$('alHM').textContent=T('Saat seç.');$('alHS').focus();return}
  const simdi=new Date();let d=today();
  if(tkMin(s)<=simdi.getHours()*60+simdi.getMinutes())d=tkAdd(d,1);
  while(x.w&&!x.w.includes(tkDate(d).getDay()))d=tkAdd(d,1);
  tkIcsOne(alId+'-al',Object.assign({n:x.n,d,s,b:tkHM(Math.min(tkMin(s)+15,1439)),h:0,r:x.w?'h':'g'},x.w&&{w:x.w}));
  $('alHM').textContent=T`Dosya indirildi. Açınca telefonunun takvimine eklenir; ${x.w?T`${alSikYaz({w:x.w})} günleri`:T('her gün')} ${s} için hatırlatır. Bırakınca etkinliği o takvimden sil.`;
});

/* ---------- Form ---------- */
$('alFC').innerHTML=TK_COL.map((c,i)=>`<button type="button" data-alc="${i}" style="background:${c}" aria-label="${TK_COLN[i]}"></button>`).join('');
$('alFH').innerHTML=[1,2,3,4,5,6].map(n=>`<option value="${n}">${T`Haftada ${n} gün`}</option>`).join('');
$('alFK').innerHTML=Array.from({length:AL_KMAX},(_,i)=>`<option value="${i+1}">${i?T`${i+1} kez`:T('1 kez')}</option>`).join('');
function alFormUI(){
  const sec=(kok,ad,f)=>{for(const b of $(kok).querySelectorAll('['+ad+']')){const on=f(b.getAttribute(ad));b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}};
  sec('alFC','data-alc',v=>+v===alRenk);sec('alFS','data-als',v=>v===alSik);
  $('alFW').hidden=alSik!=='w';$('alFHW').hidden=alSik!=='h';
  $('alFW').innerHTML=[0,1,2,3,4,5,6].map(i=>{const g=(i+tkFirst())%7,on=alGun.includes(g);return `<button type="button" data-alw="${g}" aria-pressed="${on}">${TK_DS[g]}</button>`}).join('');
}
$('alFC').addEventListener('click',e=>{const b=e.target.closest('[data-alc]');if(b){alRenk=+b.dataset.alc;alFormUI()}});
$('alFS').addEventListener('click',e=>{const b=e.target.closest('[data-als]');if(b){alSik=b.dataset.als;alFormUI()}});
$('alFW').addEventListener('click',e=>{const b=e.target.closest('[data-alw]');if(!b)return;const g=+b.dataset.alw;alGun=alGun.includes(g)?alGun.filter(y=>y!==g):[...alGun,g];alFormUI();alOdak('alFW',`[data-alw="${g}"]`)});
function alOpenForm(){
  /* Veri gelmeden form görünmez: başka cihazdaki alışkanlığın üstüne boş form yazılmasın */
  $('alF').hidden=!!alRef&&!alMainOk;$('alFY').hidden=!$('alF').hidden;$('alFY').textContent=yukYazi();
  alYukle();const x=alGeri==='aldetay'&&alId&&AL[alId]||null;if(!x&&alMainOk)alGeri='aliskanlik';
  $('alFT').textContent=x?T('Alışkanlığı düzenle'):T('Yeni alışkanlık');$('alFE').textContent='';
  $('alFN').value=x?x.n:'';alRenk=x?x.c||0:Object.keys(AL).length%TK_COL.length;
  alSik=x&&x.w?'w':x&&x.hf?'h':'g';alGun=x&&x.w?x.w.slice():[];$('alFH').value=x&&x.hf||3;$('alFK').value=x&&x.k||1;
  $('alFVaz').href='#'+alGeri;$('alFX').hidden=!x;$('alFAr').textContent=x&&x.ar?T('Yeniden başlat'):T('Bitir');
  alFormUI();
  if(!x)setTimeout(()=>{if(location.hash==='#alform'&&!$('alF').contains(document.activeElement))$('alFN').focus()},50);
}
$('alF').addEventListener('submit',e=>{
  e.preventDefault();if(!alRef||!alMainOk||alBitti)return;
  const er=s=>{$('alFE').textContent=s},n=$('alFN').value.trim(),eski=alGeri==='aldetay'&&AL[alId]||null;
  if(alGeri==='aldetay'&&!eski)return er(T('Bu alışkanlık başka bir cihazda silinmiş.'));
  if(!n)return er(T('Alışkanlığın adını yaz. Örnek: Kitap oku'));
  if(alSik==='w'&&!alGun.length)return er(T('En az bir gün seç.'));
  if(!eski&&Object.keys(alHam).length>=AL_MAX)return er(T`En fazla ${AL_MAX} alışkanlık olabilir.`);
  const h=alHedefTmz({w:alSik==='w'?alGun:null,hf:alSik==='h'?+$('alFH').value:0,k:+$('alFK').value}),t=today(),onc=!eski?[]:JSON.stringify(h)===JSON.stringify(alHedefTmz(eski))?eski.e:alOnceki(alId);
  const x=alClean(Object.assign({n,c:alRenk,e:onc,b:eski?eski.b:t,t:eski?eski.t:Date.now(),ar:eski&&eski.ar},h));
  alBitti=true;alPut({[eski?alId:tkNewId()]:x});navDone(alGeri);
});
/* Hedef değişince ya da bitirilince/yeniden başlayınca: önceki günler eski haliyle sayılsın */
function alOnceki(id){
  const x=AL[id],t=today(),e=(x.e||[]).slice();
  if(alIlk(id)<t&&!e.some(y=>y.d===t))e.push(Object.assign({d:t},alHedefTmz(x),x.ar?{ar:1}:{}));
  return e;
}
/* Dönüşten sonra geri al çubuğu (çubuk adres değişince kapanır) */
function alDon(to,text,fn){window.addEventListener('hashchange',()=>undoBar(text,fn),{once:true});location.replace('#'+to)}
$('alFAr').addEventListener('click',()=>{
  const id=alId,x=AL[id];if(!x||alBitti)return;
  const y=alClean(Object.assign({},x,{e:alOnceki(id),ar:x.ar?0:1}));
  alBitti=true;alPut({[id]:y});alDon('aliskanlik',(x.ar?T('Yeniden başladı:')+' ':T('Bitirildi:')+' ')+x.n,()=>alPut({[id]:x}));
});
$('alFDel').addEventListener('click',()=>{
  const id=alId,x=AL[id];if(!x||alBitti||!alAyOk)return;
  /* İşaretleri de silinir; geri al ikisini de getirir */
  const eski={},bos={};
  for(const [ay,l] of Object.entries(alK))for(const [a,n] of Object.entries(l))if(a.startsWith(id+'_')){(eski[ay]=eski[ay]||{})[a]=n;(bos[ay]=bos[ay]||{})[a]=0}
  alBitti=true;alPut({[id]:null},bos);alDon('aliskanlik',T`Silindi: ${x.n}`,()=>alPut({[id]:x},eski));
});

/* ---------- Kayıt ---------- */
for(const id of ['alAdd','alIlkB'])$(id).addEventListener('click',()=>{alGeri='aliskanlik';alSakla();location.hash='alform'});
TASLAK.alform={hazir:alLoaded,al:()=>({a:alId,b:alGeri,c:alRenk,s:alSik,g:alGun}),
  koy(x){if(x.b==='aldetay'&&!AL[x.a])return false;alId=x.a;alGeri=x.b},
  ui(x){alRenk=x.c;alSik=x.s;alGun=x.g;alFormUI()}};
SUBS.push({screen:'al',views:AL_VIEWS,
  open(h){
    const ana=h==='aliskanlik';alBitti=false;
    if(h==='alform')alOpenForm();
    $('alBack').href=ana?'#ana':h==='alform'?'#'+alGeri:'#aliskanlik';$('alBack').setAttribute('aria-label',ana?T('Ana menü'):T('Geri'));
    $('alAdd').hidden=!ana;
    if(h!=='alform')alRender();
  },
  hafta(){alRender()},
  bos:()=>alLoaded()&&!Object.keys(AL).length,
  /* Ana menüdeki "Bugün" kartı: bugün beklenenlerden kaçı yapıldı, sıradaki */
  today(){
    const t=today(),hep=alLoaded()?alSirali():[],l=hep.filter(([id])=>alBek(id,t)),iz=hep.length&&alIzin(t);if(!l.length&&!iz)return [];
    const k=l.filter(([id])=>!alTam(id,t));
    return [{k:T('Alışkanlık'),v:iz?T('İzin günü'):k.length?T`${l.length-k.length} / ${l.length} · sıradaki ${k[0][1].n}`:T('Hepsi tamam'),go:'aliskanlik',on(){alG=t}}];
  },
  start(uid){alStart(uid)},
  stop(){alStop()},
  day(prev,d){if(alG===prev)alG=d;if(alAy===prev.slice(0,7))alAy=null;alRender()}
});
