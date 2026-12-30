'use strict';
/* Y Fit › su, uyku, vücut ölçüleri (Beslenme ve Vücut sekmeleri) ve ilerleme fotoğrafları (Vücut sekmesi).
   Su/uyku/ölçü: günlük kayıt S.body[gün] = {su?:ml, uy?:saat, uk?:1–5, bel?, gog?, kol?:cm}; ay belgesinde "body" alanı
   (bkz. cut.js). Su hedefi cfg.su (ml, isteğe bağlı; yoksa 2500). Hepsi isteğe bağlı: eski kayıtlar olduğu gibi okunur.
   Fotoğraflar Firestore'a gitmez (ücretsiz planda Storage yok, belge sınırı 1 MB): sadece bu cihazın IndexedDB'sinde,
   kullanıcıya göre ayrılmış durur. Yedeklenmez; hesap silinince bu cihazdakiler de silinir. */
const BARDAK=250,SU_DEF=2500,UYQ=[T('Çok kötü'),T('Kötü'),T('İdare'),T('İyi'),T('Çok iyi')],OLC=[['bel',T('Bel')],['gog',T('Göğüs')],['kol',T('Kol')]];
const vnum=x=>typeof x==='number'&&isFinite(x)?x:null;
const bodyOf=d=>{const o=S.body&&S.body[d];return o&&typeof o==='object'?o:{}};
function setBody(d,patch){
  const o=Object.assign({},bodyOf(d),patch);
  for(const k of Object.keys(o))if(o[k]==null)delete o[k];
  S.body=Object.assign({},S.body||{});
  if(Object.keys(o).length)S.body[d]=o;else delete S.body[d];
  save();
}
const addDays=(d,n)=>{const [y,m,dd]=d.split('-').map(Number);return fmt(new Date(y,m-1,dd+n))};
const nf0=n=>n.toLocaleString(YEREL,{maximumFractionDigits:1});
const cm=n=>nf0(n);
const signed=n=>(n>0?'+':n<0?'−':'±')+nf(Math.abs(n));

/* ---------- Su (Beslenme sekmesi, seçili güne göre) ---------- */
const SU_HEDEF=()=>{const v=vnum(S.cfg&&S.cfg.su);return v&&v>=500&&v<=6000?v:SU_DEF};
function suRender(){
  if(!$('suCard'))return;
  const d=(typeof fDate!=='undefined'&&fDate)||today(),ml=vnum(bodyOf(d).su)||0,h=SU_HEDEF();
  $('suN').textContent=nf0(ml/1000)+' / '+nf0(h/1000)+' L';
  $('suB').style.width=Math.min(100,ml/h*100)+'%';
  $('suMinus').disabled=ml<=0;
  const sel=$('suHedef');
  if(!sel.options.length)for(let v=1500;v<=4000;v+=250){const o=document.createElement('option');o.value=v;o.textContent=T`Hedef ${nf0(v/1000)} L`;sel.appendChild(o)}
  if(![...sel.options].some(o=>+o.value===h)){const o=document.createElement('option');o.value=h;o.textContent=T`Hedef ${nf0(h/1000)} L`;sel.appendChild(o)}
  sel.value=String(h);
  /* Son 7 gün (bugün dahil): su yazılan günlerin ortalaması ve hedefe ulaşılan gün; en az 2 gün yazılmışsa */
  const L=[];for(let i=0;i<7;i++){const x=new Date();x.setDate(x.getDate()-i);const v=vnum(bodyOf(fmt(x)).su)||0;if(v>0)L.push(v)}
  $('suW').hidden=L.length<2;
  $('suW').textContent=L.length<2?'':T`Son 7 gün: ortalama ${nf0(Math.round(L.reduce((a,b)=>a+b,0)/L.length/100)/10)} L · hedefte ${L.filter(v=>v>=h).length} / ${L.length} gün`;
}
const suAdd=n=>{const d=(typeof fDate!=='undefined'&&fDate)||today(),ml=Math.max(0,Math.min(10000,(vnum(bodyOf(d).su)||0)+n));setBody(d,{su:ml||null})};
/* Beslenme'de gün değişince (food.js) su da o güne geçer */
for(const id of ['fPrev','fNext'])$(id).addEventListener('click',()=>suRender());
$('suPlus').addEventListener('click',()=>suAdd(BARDAK));
$('suMinus').addEventListener('click',()=>suAdd(-BARDAK));
$('suHedef').addEventListener('change',e=>{S.cfg=Object.assign({},S.cfg||{},{su:+e.target.value});save()});

/* ---------- Bölüme git (Vücut sekmesinin üstü) ----------
   Uyku, Ölçüler ve Fotoğraf kapalı başlıklar altında: düğme o bölümü açar, ötekileri kapatır ve oraya iner. Odak başlığa geçer (ekran okuyucu, klavye). */
for(const b of document.querySelectorAll('[data-vg]'))b.addEventListener('click',()=>{
  const c=$(b.dataset.vg);for(const x of document.querySelectorAll('#vuCard>.acl'))x.open=x===c;
  c.scrollIntoView({block:'start'});c.querySelector('summary').focus({preventScroll:true});
});

/* ---------- Uyku ---------- */
/* Tarih kutusu bugünü gösteriyorsa gece yarısı yeni güne geçer; elle seçilen geçmiş gün korunur */
const vuDay={};
const syncDate=id=>{const t=today(),i=$(id);i.max=t;if(!i.value||i.value>t||(vuDay[id]&&vuDay[id]!==t&&i.value===vuDay[id]))i.value=t;vuDay[id]=t;return i.value};
function uyRender(){
  const d=syncDate('uyDate'),o=bodyOf(d),h=vnum(o.uy),q=vnum(o.uk);
  $('uyH').textContent=h==null?'–':nf0(h);
  $('uyQ').innerHTML=UYQ.map((l,i)=>`<button type="button" data-uq="${i+1}" class="${q===i+1?'on':''}" aria-pressed="${q===i+1}">${esc(l)}</button>`).join('');
  const t=today(),hs=[],qs=[];
  for(let i=0;i<7;i++){const x=bodyOf(addDays(t,-i));if(vnum(x.uy)!=null)hs.push(x.uy);if(vnum(x.uk)!=null)qs.push(x.uk)}
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  $('uySum').textContent=hs.length||qs.length?`${T`Son 7 gün: ${[hs.length?T`ortalama ${nf0(Math.round(avg(hs)*10)/10)} saat`:'',qs.length?T`çoğunlukla ${UYQ[Math.round(avg(qs))-1].toLocaleLowerCase(YEREL)}`:''].filter(Boolean).join(', ')}. Hedef 7–9 saat.`}`:T('Hedef: her gece 7–9 saat. Az uyku açlığı artırır, toparlanmayı yavaşlatır.');
  /* Kapalı başlığın özeti her zaman son geceyi söyler (tarih kutusunda geçmiş gün seçili olsa da) */
  const b=bodyOf(t),bh=vnum(b.uy),bq=vnum(b.uk);
  $('uyS').textContent=[bh!=null?T`Dün gece ${nf0(bh)} saat`:bq!=null?T('Dün gece'):T('Dün gece yazılmadı'),bq!=null&&UYQ[bq-1]?UYQ[bq-1].toLocaleLowerCase(YEREL):'',hs.length>1?T`7 gün ort. ${nf0(Math.round(avg(hs)*10)/10)}`:''].filter(Boolean).join(' · ');
  /* Son 7 gece çubukları (en az 2 gece yazıldıysa): kesikli çizgi 7 saat; 7'nin altı soluk. Dokununca o gün seçilir. */
  const ds=[];for(let i=6;i>=0;i--)ds.push(addDays(t,-i));
  const vs=ds.map(x=>vnum(bodyOf(x).uy)),n=vs.filter(v=>v!=null).length,mx=Math.max(10,...vs.filter(v=>v!=null));
  $('uyW').hidden=n<2;
  $('uyW').innerHTML=n<2?'':ds.map((x,i)=>{const v=vs[i],[y,m,dd]=x.split('-').map(Number),wd=SHORT[new Date(y,m-1,dd).getDay()];
    return `<button type="button" class="fwc${x===d?' on':''}" data-uyd="${x}" aria-label="${esc(wd+': '+(v==null?T('yazılmadı'):T`${nf0(v)} saat¦uyku`))}"><span class="fwv num">${v==null?'':esc(nf0(v))}</span><span class="fwb"><em style="bottom:${7/mx*100}%"></em>${v==null?'':`<i class="${v<7?'lo':''}" style="height:${v/mx*100}%"></i>`}</span><span class="fwd">${esc(wd)}</span></button>`}).join('');
}
$('uyDate').addEventListener('change',uyRender);
$('uyCard').addEventListener('click',e=>{
  const w=e.target.closest('[data-uyd]');if(w){$('uyDate').value=w.dataset.uyd;uyRender();return}
  const d=syncDate('uyDate'),o=bodyOf(d);
  const b=e.target.closest('[data-uy]');
  if(b){
    let base=vnum(o.uy);
    /* İlk dokunuş en yakın günün uykusunu (yoksa 7 saati) yazar */
    if(base==null){for(let i=1;i<15&&base==null;i++)base=vnum(bodyOf(addDays(d,-i)).uy)??vnum(bodyOf(addDays(d,i)).uy);if(base==null)base=7;setBody(d,{uy:base});return}
    const v=Math.max(0,Math.min(16,base+(+b.dataset.uy)));setBody(d,{uy:v||null});return;
  }
  const q=e.target.closest('[data-uq]');
  if(q){const v=+q.dataset.uq;setBody(d,{uk:vnum(o.uk)===v?null:v})}
});

/* ---------- Ölçüler ---------- */
const OLID={bel:'olBel',gog:'olGog',kol:'olKol'};
function olFill(){const o=bodyOf(syncDate('olDate'));for(const [k] of OLC){const v=vnum(o[k]);$(OLID[k]).value=v==null?'':String(v).replace('.',',')}}
const OL_KISA=3; /* kapalıyken görünen ölçü sayısı */
let olAll=false;
function olRender(){
  syncDate('olDate');
  const days=Object.keys(S.body||{}).filter(d=>ISO.test(d)&&OLC.some(([k])=>vnum(bodyOf(d)[k])!=null)).sort();
  const st=OLC.map(([k,l])=>{const xs=days.filter(d=>vnum(bodyOf(d)[k])!=null);if(!xs.length)return '<span></span>';
    const last=bodyOf(xs[xs.length-1])[k],diff=last-bodyOf(xs[0])[k];
    return `<span class="num"><span class="ses">${esc(l)}: </span>${T`Son ${esc(cm(last))}${xs.length>1?`<b>${esc(signed(diff))} cm</b>`:''}`}</span>`});
  const sg=days[days.length-1],sn=sg&&bodyOf(sg);
  $('olS').textContent=sg?pretty(sg)+': '+OLC.filter(([k])=>vnum(sn[k])!=null).map(([k,l])=>l+' '+cm(sn[k])).join(' · ')+' cm':T('Bel, göğüs ve kol ölçünü yaz');
  $('olSt').hidden=$('olHd').hidden=!days.length;$('olIlk').hidden=!OLC.some(([k])=>days.filter(d=>vnum(bodyOf(d)[k])!=null).length>1);$('olSt').innerHTML=st.join('');
  /* Bel / boy oranı: son bel ölçüsü ve "Hedeflerimi hesapla"da bu cihazda yazılan boy (yoksa gösterilmez) */
  const bs=days.filter(d=>vnum(bodyOf(d).bel)!=null),bh=bs.length?olBelBoy(bodyOf(bs[bs.length-1]).bel,olBoy()):null;
  $('olBH').hidden=bh==null;
  $('olBH').textContent=bh==null?'':T`Bel / boy oranı: ${bh.toLocaleString(YEREL,{minimumFractionDigits:2,maximumFractionDigits:2})}${bh<0.5?' '+T('· 0,5’in altı, sağlıklı aralıkta.'):' '+T('· Hedef 0,5’in altı (bel, boyunun yarısından az).')}`;
  $('olMore').hidden=days.length<=OL_KISA;$('olMore').textContent=olAll?T`Sadece son ${OL_KISA} ölçüyü göster`:T`Tüm ölçüleri göster (${days.length})`;
  $('olList').innerHTML=(olAll?days:days.slice(-OL_KISA)).reverse().map(d=>{const o=bodyOf(d);
    return `<li><b>${esc(pretty(d))}</b>${OLC.map(([k,l])=>`<span class="num"><span class="ses">${esc(l)} </span>${vnum(o[k])==null?'–':esc(cm(o[k]))}</span>`).join('')}<button class="x" type="button" data-oldel="${esc(d)}" aria-label="${T`${esc(pretty(d))} ölçüsünü sil`}">×</button></li>`}).join('');
}
$('olDate').addEventListener('change',()=>{olFor=$('olDate').value+'|'+(S.t?1:0);olFill()});
$('olForm').addEventListener('submit',e=>{
  e.preventDefault();const d=syncDate('olDate'),patch={};let any=false;
  for(const [k,l] of OLC){
    const x=String($(OLID[k]).value).trim();
    if(x===''){patch[k]=null;continue}
    const v=parseFloat(x.replace(',','.'));
    if(isNaN(v)||v<15||v>250)return formHata('olErr',T`${l} 15–250 cm arasında bir sayı olmalı.`,$(OLID[k]));
    patch[k]=Math.round(v*10)/10;any=true;
  }
  if(!any&&!OLC.some(([k])=>vnum(bodyOf(d)[k])!=null))return formHata('olErr',T('En az bir ölçü yaz.'),...OLC.map(([k])=>$(OLID[k])));
  formHata('olErr','');setBody(d,patch);
});
$('olMore').addEventListener('click',()=>{olAll=!olAll;olRender();if(!olAll)$('olHd').scrollIntoView({block:'nearest'})});
$('olList').addEventListener('click',e=>{
  const b=e.target.closest('[data-oldel]');if(!b)return;
  const d=b.dataset.oldel,o=bodyOf(d),old={};for(const [k] of OLC)old[k]=vnum(o[k]);
  setBody(d,{bel:null,gog:null,kol:null});if($('olDate').value===d)olFill();
  undoBar(T`${pretty(d)} ölçüsü silindi.`,()=>{setBody(d,old);if($('olDate').value===d)olFill()});
});

function olBoy(){try{const c=+(JSON.parse(localStorage.getItem(hKey())||'{}')||{}).cm;return c>=100&&c<=250?c:null}catch(x){return null}}
const olBelBoy=(bel,boy)=>boy?Math.round(bel/boy*100)/100:null;
/* Ölçü formu sadece tarih değişince (ya da veri ilk gelince) doldurulur: yazılmakta olan değer başka bir dokunuşla silinmez */
let olFor=null;
function renderVucut(){suRender();uyRender();olRender();const k=$('olDate').value+'|'+(S.t?1:0);if(k!==olFor){olFor=k;olFill()}}

/* ---------- İlerleme fotoğrafları (sadece bu cihaz, IndexedDB) ----------
   Kayıt: {id:"uid|haftaBaşı|on|yan", uid, w:haftanın pazartesisi, s:"on"|"yan", b:Blob (en fazla 1280 px JPEG), th:Blob (küçük), t} */
const FO_SIDE={on:T('Önden'),yan:T('Yandan')};
let foDbP=null,foList=[],foUid=null,foUrls=new Map(),foSide='on',foCur=null;
function foDb(){
  if(!foDbP)foDbP=new Promise((ok,no)=>{
    if(!window.indexedDB)return no(new Error('idb'));
    const r=indexedDB.open('y-foto',1);
    r.onupgradeneeded=()=>{const s=r.result.createObjectStore('p',{keyPath:'id'});s.createIndex('uid','uid')};
    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
  });
  foDbP.catch(()=>{foDbP=null});
  return foDbP;
}
const foTx=(mode,fn)=>foDb().then(db=>new Promise((ok,no)=>{const tx=db.transaction('p',mode),st=tx.objectStore('p');const r=fn(st);tx.oncomplete=()=>ok(r&&r.result);tx.onerror=tx.onabort=()=>no(tx.error)}));
const foAll=uid=>foTx('readonly',st=>st.index('uid').getAll(uid));
/* Hesap silinince bu cihazdaki fotoğraflar da silinir (core.js wipeAccount) */
async function fotoWipe(uid){
  const list=await foAll(uid);
  await foTx('readwrite',st=>{for(const p of list)st.delete(p.id)});
}
const weekOf=d=>{const [y,m,dd]=d.split('-').map(Number),x=new Date(y,m-1,dd);x.setDate(dd-(x.getDay()+6)%7);return fmt(x)};
const weekLbl=w=>{const [y,m,d]=w.split('-').map(Number);return T`${new Date(y,m-1,d).toLocaleDateString(YEREL,{day:'numeric',month:'short'})} haftası`};
const foUrl=(p,full)=>{const k=p.id+(full?'#b':'#th');if(!foUrls.has(k))foUrls.set(k,URL.createObjectURL(full?p.b:(p.th||p.b)));return foUrls.get(k)};
function foReset(){for(const u of foUrls.values())URL.revokeObjectURL(u);foUrls=new Map()}
async function fotoOpen(){
  const uid=user&&user.uid;
  if(!uid){foList=[];foUid=null;foReset();foRender();return}
  try{foList=await foAll(uid);foUid=uid;$('foErr').textContent=''}
  catch(e){foList=[];foUid=uid;$('foErr').textContent=T('Bu tarayıcı fotoğraf saklamaya izin vermiyor (gizli sekme olabilir).')}
  foReset();foRender();
}
function foRender(){
  const wNow=weekOf(today()),by={};
  for(const p of foList)(by[p.w]=by[p.w]||{})[p.s]=p;
  const slot=(p,w,s)=>p?`<button type="button" class="foth" data-fo="${esc(p.id)}" aria-label="${esc(weekLbl(w)+' '+FO_SIDE[s])}"><img src="${esc(foUrl(p))}" alt=""><span>${esc(FO_SIDE[s])}</span></button>`
    :w===wNow?`<button type="button" class="foth add" data-foadd="${s}"><b>+</b><span>${esc(FO_SIDE[s])}</span></button>`:`<div class="foth none"><span>${esc(FO_SIDE[s])}</span></div>`;
  const weeks=Object.keys(by).filter(w=>w!==wNow).sort().reverse();
  let h=`<div class="fow"><b>${T('Bu hafta')}</b><div class="fopair">${slot((by[wNow]||{}).on,wNow,'on')}${slot((by[wNow]||{}).yan,wNow,'yan')}</div></div>`;
  const all=Object.keys(by).sort();
  const withSide=all.filter(w=>by[w][foSide]);
  if(all.length>=2){
    const a=withSide[0],b=withSide[withSide.length-1];
    h+=`<div class="focmp"><div class="vuh"><b>${T('Karşılaştır')}</b><div class="seg sm" role="group" aria-label="${T('Taraf')}">${Object.entries(FO_SIDE).map(([k,l])=>`<button type="button" data-foside="${k}" class="${foSide===k?'on':''}" aria-pressed="${foSide===k}">${esc(l)}</button>`).join('')}</div></div>`
      +(withSide.length>=2?`<div class="fopair">${[a,b].map(w=>`<button type="button" class="foth big" data-fo="${esc(by[w][foSide].id)}"><img src="${esc(foUrl(by[w][foSide],true))}" alt=""><span>${esc(weekLbl(w))}</span></button>`).join('')}</div>`
        :`<p class="mute fsm" style="margin:6px 0 0">${T`Karşılaştırmak için en az iki haftada ${esc(FO_SIDE[foSide].toLocaleLowerCase(YEREL))} fotoğraf gerekli.`}</p>`)+'</div>';
  }
  if(weeks.length)h+=weeks.map(w=>`<div class="fow"><b>${esc(weekLbl(w))}</b><div class="fopair">${slot(by[w].on,w,'on')}${slot(by[w].yan,w,'yan')}</div></div>`).join('');
  $('foBody').innerHTML=h;
  const bu=Object.keys(by[wNow]||{}).length;
  $('foS').textContent=!all.length?T('Haftada bir, önden ve yandan'):T`${bu===2?T('Bu hafta çekildi'):bu?T('Bu hafta 1 / 2 çekildi'):T('Bu hafta çekilmedi')} · ${all.length} hafta`;
}
/* Fotoğraf küçültülür (uzun kenar en fazla 1280 px, JPEG): telefonda az yer kaplar */
function foShrink(file,max,q){
  return new Promise((ok,no)=>{
    const u=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{
      const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
      c.toBlob(b=>b?ok(b):no(new Error('blob')),'image/jpeg',q);
    };
    img.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};
    img.src=u;
  });
}
let foAddSide='on';
$('foBody').addEventListener('click',e=>{
  const ad=e.target.closest('[data-foadd]');if(ad){foAddSide=ad.dataset.foadd;$('foIn').value='';$('foIn').click();return}
  const sd=e.target.closest('[data-foside]');if(sd){foSide=sd.dataset.foside;foRender();return}
  const th=e.target.closest('[data-fo]');if(th)foShow(th.dataset.fo);
});
$('foIn').addEventListener('change',async()=>{
  const f=$('foIn').files&&$('foIn').files[0];if(!f||!user)return;
  $('foErr').textContent=T('Kaydediliyor…');
  try{
    const [b,th]=await Promise.all([foShrink(f,1280,0.82),foShrink(f,320,0.7)]);
    const uid=user.uid,w=weekOf(today()),rec={id:uid+'|'+w+'|'+foAddSide,uid,w,s:foAddSide,b,th,t:Date.now()};
    await foTx('readwrite',st=>st.put(rec));
    /* Tarayıcıdan, yer azalınca bu verileri silmemesini iste (desteklenmiyorsa sessizce geçer) */
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    await fotoOpen();
  }catch(x){$('foErr').textContent=T('Fotoğraf kaydedilemedi. Başka bir fotoğraf dene.')}
});
function foShow(id){
  const p=foList.find(x=>x.id===id);if(!p)return;foCur=p;
  $('foImg').src=foUrl(p,true);$('foCap').textContent=weekLbl(p.w)+' · '+FO_SIDE[p.s];
  $('foDl').href=foUrl(p,true);$('foDl').download='y-'+p.w+'-'+p.s+'.jpg';
  $('foView').hidden=false;$('foClose').focus();katAc(foHide);
}
const foHide=()=>{$('foView').hidden=true;foCur=null;katBirak()};
$('foClose').addEventListener('click',foHide);
$('foView').addEventListener('click',e=>{if(e.target===$('foView'))foHide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('foView').hidden)foHide()});
window.addEventListener('hashchange',()=>{if(!$('foView').hidden)foHide()});
$('foDel').addEventListener('click',async()=>{
  const p=foCur;if(!p)return;foHide();
  try{await foTx('readwrite',st=>st.delete(p.id))}catch(e){return}
  await fotoOpen();
  undoBar(T`${weekLbl(p.w)} ${FO_SIDE[p.s].toLocaleLowerCase(YEREL)} fotoğrafı silindi.`,async()=>{await foTx('readwrite',st=>st.put(p));fotoOpen()});
});
