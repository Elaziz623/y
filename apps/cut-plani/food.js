'use strict';
/* Y Fit › Beslenme: yemek günlüğü, kendi yemeklerim, barkod (Open Food Facts), yapay zeka tahmini.
   Veri (S içinde): log{tarih:[{id,n,q,kcal,p,c,f,src,t,o?}]} — değerler kaydın toplamıdır (porsiyon çarpılmış);
   o (2026-12, isteğe bağlı): öğün 0 Kahvaltı, 1 Öğle, 2 Akşam, 3 Ara öğün. Yoksa eklenme saatinden (t) tahmin edilir, o da olmazsa "Diğer".
   foods[{id,n,d,kcal,p,c,f}] — 1 porsiyon değerleri. Eski meals{tarih:[bool]} işaretleri okunurken günlüğe çevrilir. */

/* Günlük satırında sadece tahmin olan kaynaklar yazılır; diğerleri satırı ikiye bölüyordu */
const SRC={ai:T('Yapay zeka'),plan:T('Haftalık plan')};
const pnum=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?NaN:x};
const r0=v=>Math.round(Number(v)||0);
/* Öğünler: günlük bu sırayla gruplanır */
const OGUN=[T('Kahvaltı'),T('Öğle'),T('Akşam'),T('Ara öğün')];
const ogunOfHour=h=>h<5?3:h<11?0:h<15?1:h<18?3:h<22?2:3;
/* Yeni kaydın öğünü: bugüne ekleniyorsa şimdiki saatten; geçmiş güne ekleniyorsa yok (sonra seçilir) */
const ogunNow=d=>d===today()?ogunOfHour(new Date().getHours()):null;
/* Kaydın öğünü: o alanı, yoksa o günün içinde eklendiyse eklenme saatinden; bilinmiyorsa null (Diğer) */
function ogunOf(e,d){
  if(Number.isInteger(e.o)&&e.o>=0&&e.o<OGUN.length)return e.o;
  if(e.t>0){const at=new Date(e.t);if(fmt(at)===d)return ogunOfHour(at.getHours())}
  return null;
}
const withOgun=(e,o)=>{if(o!=null)e.o=o;return e};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let fDate=null,fPanel='',fEdit=null,fWkM='k'; /* fWkM: Son 7 gün grafiği k=kalori, p=protein */

function foodsList(){
  if(Array.isArray(S.foods))return S.foods;
  return C().meals.map((m,i)=>({id:'m'+i,n:m[0],d:m[1]||'',kcal:+m[2]||0,p:+m[3]||0,c:null,f:null}));
}
function setFoods(list){S.foods=list}
function dayLog(d){
  if(S.log&&Array.isArray(S.log[d]))return S.log[d];
  const on=(S.meals||{})[d];
  if(Array.isArray(on)&&on.some(Boolean)){
    const ms=C().meals;
    return on.map((x,i)=>x&&ms[i]?{id:'old'+i,n:ms[i][0],q:1,kcal:+ms[i][2]||0,p:+ms[i][3]||0,c:null,f:null,src:'menu',t:0}:null).filter(Boolean);
  }
  return [];
}
function setDay(d,arr){
  S.log=S.log||{};S.log[d]=arr;
  if(S.meals&&S.meals[d])delete S.meals[d];
  if(!Array.isArray(S.foods))S.foods=foodsList();
  save();
}
/* og: öğün (isteğe bağlı, ör. haftalık planın öğünü); yoksa şimdiki saatten */
function addEntries(list,src,og){
  const d=fDate||today(),arr=dayLog(d).slice(),t=Date.now(),o=Number.isInteger(og)&&og>=0&&og<OGUN.length?og:ogunNow(d);
  for(const e of list)arr.push(withOgun({id:newId(),n:String(e.n).slice(0,60),q:e.q||1,kcal:r0(e.kcal),p:r0(e.p),c:e.c==null||isNaN(e.c)?null:r0(e.c),f:e.f==null||isNaN(e.f)?null:r0(e.f),src,t},o));
  setDay(d,arr);
}
/* b: barkod (isteğe bağlı), a: 1 porsiyonun g/ml miktarı (isteğe bağlı). Aynı barkodlu eski kayıt yenisiyle değişir. */
function saveFood(f){
  const b=f.b?String(f.b).replace(/\D/g,'').slice(0,14):'';
  const list=foodsList().filter(x=>!b||x.b!==b);
  const o={id:newId(),n:String(f.n).slice(0,60),d:String(f.d||'').slice(0,120),kcal:r0(f.kcal),p:r0(f.p),c:f.c==null||isNaN(f.c)?null:r0(f.c),f:f.f==null||isNaN(f.f)?null:r0(f.f)};
  if(b)o.b=b;
  if(f.a>0)o.a=Math.round(f.a*10)/10;
  list.push(o);
  setFoods(list);
}
function foodByCode(code){return foodsList().find(x=>x.b&&x.b===code)||null}

/* ---------- Özet, liste, hafta ---------- */
function sums(arr){return arr.reduce((a,e)=>({kcal:a.kcal+(e.kcal||0),p:a.p+(e.p||0),c:a.c+(e.c||0),f:a.f+(e.f||0),cf:a.cf||e.c!=null||e.f!=null}),{kcal:0,p:0,c:0,f:0,cf:false})}
function dayLabel(d){
  const t=today(),y=new Date();y.setDate(y.getDate()-1);
  return d===t?T('Bugün'):d===fmt(y)?T('Dün'):pretty(d);
}
function renderFood(){
  if(!fDate)fDate=today();
  const c=C(),arr=dayLog(fDate),s=sums(arr);
  $('fDay').textContent=dayLabel(fDate);
  $('fNext').disabled=fDate>=today();
  $('fPick').max=today();$('fPick').value=fDate;$('fToday').hidden=fDate>=today();
  $('fK').textContent=nk(s.kcal)+(c.hy?'':' / '+nk(c.kcalHi))+' kcal';
  $('fKb').style.width=Math.min(100,s.kcal/Math.max(1,c.kcalHi)*100)+'%';
  $('fKb').classList.toggle('over',s.kcal>c.kcalHi);
  $('fKr').textContent=s.kcal>c.kcalHi?T`Hedefin ${nk(s.kcal-c.kcalHi)} kcal üstündesin.`:T`Kalan: ${nk(c.kcalHi-s.kcal)} kcal (hedef ${nk(c.kcalLo)}–${nk(c.kcalHi)})`;
  $('fP').textContent=nk(s.p)+(c.hy?'':' / '+nk(c.protLo))+' g';
  /* Hedef yoksa çubuk ve "kalan" yok, yerine hedef hesaplama düğmesi */
  for(const b of ['fKb','fPb'])$(b).parentElement.hidden=!!c.hy;$('fKr').hidden=$('fPr').hidden=!!c.hy;$('fHy').hidden=!cpHedefSor();
  $('fPb').style.width=Math.min(100,s.p/Math.max(1,c.protLo)*100)+'%';
  $('fPr').textContent=s.p>=c.protLo?T('Protein hedefine ulaştın.'):T`Kalan: ${nk(c.protLo-s.p)} g protein (hedef ${nk(c.protLo)}–${nk(c.protHi)})`;
  /* Yağ/karbonhidrat: hedef varsa kalori/protein gibi çubuk (aralık hedefi: altı "kalan", içi "aralıkta", üstü kırmızı).
     Hedef yoksa sadece toplam ve hedef ekleme bağlantısı. */
  const mac=[['carb','c',T('Karbonhidrat')],['fat','f',T('Yağ')]].filter(([k])=>hasRange(c,k));
  $('fMac').innerHTML=mac.map(([k,x,l])=>{const v=s[x],lo=c[k+'Lo'],hi=c[k+'Hi'];
    const t=v>hi?T`Hedefin ${nk(v-hi)} g üstündesin.`:v>=lo?T('Hedef aralığındasın.'):T`Kalan: ${nk(lo-v)} g (hedef ${nk(lo)}–${nk(hi)})`;
    return `<div class="frow" style="margin-top:12px"><span>${l}</span><b class="num" data-mac="${k}">${nk(v)} / ${nk(lo)}–${nk(hi)} g</b></div><div class="bar"><i class="${v>hi?'over':''}" style="width:${Math.min(100,v/Math.max(1,hi)*100)}%"></i></div><div class="fsub" data-macr="${k}">${esc(t)}</div>`}).join('');
  const miss=arr.filter(e=>e.c==null&&e.f==null).length;
  $('fCF').textContent=mac.length?(mac.length<2&&s.cf?(mac[0][0]==='carb'?T`Yağ ${nk(s.f)} g`:T`Karbonhidrat ${nk(s.c)} g`):'')+(miss&&arr.length?(mac.length<2&&s.cf?' · ':'')+T`${miss} kayıtta yağ/karbonhidrat bilgisi yok.`:'')
    :s.cf?T`Karbonhidrat ${nk(s.c)} g · Yağ ${nk(s.f)} g`:'';
  $('fMacGo').hidden=mac.length>0||!!c.hy;
  /* Kalorinin makrolara dağılımı (protein ve karbonhidrat 4, yağ 9 kcal/g); sadece karb/yağ bilgisi olan kayıtlardan */
  const pc=s.cf?fPct(sums(arr.filter(e=>e.c!=null||e.f!=null))):'';$('fPct').hidden=!pc;$('fPct').textContent=pc;
  $('fListH').textContent=fDate===today()?T('Bugün yediklerin'):T`${dayLabel(fDate)} yediklerin`;
  $('fList').innerHTML=arr.length?fGroups(arr,fDate).map(([o,g])=>{const k=sums(g).kcal;
    return `<li class="fgh"><h4>${esc(o==null?T('Diğer'):OGUN[o])}</h4><span class="num mute">${`${nk(k)} kcal`}</span>${fDate<today()&&o!=null?`<button class="ghost fgadd" type="button" data-fgo="${o}" aria-label="${T`${OGUN[o]} öğününü bugüne ekle`}">${T('Bugüne ekle')}</button>`:''}</li>`+g.map(e=>fRow(e,o)).join('')}).join('')
    :`<li class="mute fempty">${T('Henüz bir şey eklemedin. Yukarıdaki butonlarla ekleyebilirsin.')}</li>`;
  $('fHint').hidden=!arr.length;
  renderQuick(arr);
  $('fOner').hidden=fDate!==today();
  if(fPanel==='oner'){if(fDate===today())onerRows();else openPanel('')}
  renderWeek();
}
/* Günlüğü öğünlere ayır: [[öğün|null, kayıtlar]], Kahvaltı → Ara öğün, sonra Diğer; boş öğün çıkmaz */
function fGroups(arr,d){
  const by=new Map();
  for(const e of arr){const o=ogunOf(e,d);if(!by.has(o))by.set(o,[]);by.get(o).push(e)}
  return [0,1,2,3,null].filter(o=>by.has(o)).map(o=>[o,by.get(o)]);
}
function fRow(e,o){
  return `<li class="fe"><div class="fl" data-fedit="${esc(e.id)}" role="button" tabindex="0" aria-label="${T`${esc(e.n)}: porsiyonu ya da öğünü değiştir`}"><b>${esc(e.n)}</b>${e.q&&e.q!==1?` <span class="mute">×${esc(nk(e.q))}</span>`:''}<div class="mute fsm">${T`${nk(e.kcal)} kcal · ${nk(e.p)} g protein${e.c!=null?` · ${T`${nk(e.c)} g karb.`}`:''}${e.f!=null?` · ${T`${nk(e.f)} g yağ`}`:''}${SRC[e.src]?' · '+SRC[e.src]:''}`}</div></div><button class="x" type="button" data-fdel="${esc(e.id)}" aria-label="${T`${esc(e.n)} kaydını sil`}">×</button>`+
    (fEdit===e.id?`<div class="fedit">${fDate<today()?`<button class="ghost" type="button" data-ftd="${esc(e.id)}">${T('Bugüne de ekle')}</button>`:''}${e.src==='fav'||fHasFood(e.n)?'':`<button class="ghost" type="button" data-fsv="${esc(e.id)}">${T('Yemeklerime kaydet')}</button>`}`+
    `<select id="fO" class="fsel" aria-label="${T('Öğün')}">${o==null?`<option value="" selected>${T('Öğün seç')}</option>`:''}${OGUN.map((n,i)=>`<option value="${i}"${i===o?' selected':''}>${n}</option>`).join('')}</select>${qSelect('fQ',e.q||1)}<button class="btn" type="button" data-fq="${esc(e.id)}">${T('Kaydet')}</button></div>`:'')+'</li>';
}
function fPct(s){
  const p=s.p*4,c=s.c*4,f=s.f*9,t=p+c+f;if(!(t>0))return '';
  const a=[p,c,f].map(x=>Math.round(x/t*100));
  return T`Dağılım: protein %${a[0]} · karb. %${a[1]} · yağ %${a[2]}`;
}
/* Kayıt serisi: bugünden (bugün henüz boşsa dünden) geriye, günlüğünde en az bir kayıt olan art arda gün sayısı (en çok 366) */
function fStreak(){
  let d=today(),n=0;
  if(!dayLog(d).length)d=fShift(d,-1);
  while(n<366&&dayLog(d).length){n++;d=fShift(d,-1)}
  return n;
}
function renderWeek(){
  const c=C(),days=[];
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=fmt(d);days.push([k,sums(dayLog(k))])}
  /* Kalori: çizgi üst sınır, üstü kırmızı. Protein: çizgi alt sınır (hedef en az o kadar), kırmızı yok. */
  const pr=fWkM==='p',val=s=>pr?Math.round(s.p):s.kcal,goal=c.hy?0:pr?c.protLo:c.kcalHi;
  for(const b of $('fWkM').querySelectorAll('[data-fwm]')){const on=b.dataset.fwm===fWkM;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  const max=Math.max(goal*1.2,1,...days.map(([,s])=>val(s)));
  $('fWeek').innerHTML=days.map(([k,s])=>{const [y,m,dd]=k.split('-').map(Number);const wd=SHORT[new Date(y,m-1,dd).getDay()],v=val(s);
    return `<button type="button" class="fwc${k===(fDate||today())?' on':''}" data-fw="${k}" aria-label="${T`${esc(pretty(k))} günlüğü`}"><span class="fwv num">${v?nk(v)+(pr?' g':''):''}</span><div class="fwb"><i class="${goal&&!pr&&v>goal?'over':''}" style="height:${v/max*100}%"></i>${goal?`<em style="bottom:${goal/max*100}%"></em>`:''}</div><span class="fwd">${wd}</span></button>`}).join('');
  const had=days.filter(([,s])=>s.kcal>0);
  $('fWeekC').hidden=!days.some(([k])=>dayLog(k).length); /* boş grafik gösterilmez */
  const sr=fStreak();
  $('fStreak').hidden=sr<2;$('fStreak').textContent=sr>=2?T`Kayıt serisi: ${sr} gün üst üste günlük tuttun.`:'';
  $('fWeekS').textContent=had.length?`${T`Ortalama ${nk(Math.round(had.reduce((a,[,s])=>a+s.kcal,0)/had.length))} kcal${c.hy?'':` · ${T`${fHitN(had,c)} / ${had.length} gün hedefte`}`}`}`:T('Henüz kayıt yok');
  $('fWeekT').textContent=had.length?`${T`Kayıt olan ${had.length} günün ortalaması: ${nk(Math.round(had.reduce((a,[,s])=>a+s.kcal,0)/had.length))} kcal · ${nk(Math.round(had.reduce((a,[,s])=>a+s.p,0)/had.length))} g protein.${c.hy?'':` ${T`Çizgi: ${pr?T`${nk(c.protLo)} g protein hedefi`:T`${nk(c.kcalHi)} kcal hedef`}.${fHit(had,c)}`}`} Güne dokununca günlüğü açılır.`}`:T('Henüz kayıt yok.');
}
/* Kayıt olan günlerden kaçında kalori hedef aralığında ve protein en az alt sınırda */
const fHitN=(had,c)=>had.filter(([,s])=>s.kcal>=c.kcalLo&&s.kcal<=c.kcalHi&&s.p>=c.protLo).length;
function fHit(had,c){return ` ${T`Hedefte kaldığın gün: ${fHitN(had,c)} / ${had.length}.`}`}
$('fWkM').addEventListener('click',e=>{const b=e.target.closest('[data-fwm]');if(!b||b.dataset.fwm===fWkM)return;fWkM=b.dataset.fwm;renderWeek()});
$('fWeek').addEventListener('click',e=>{const b=e.target.closest('[data-fw]');if(!b)return;fEdit=null;fDate=b.dataset.fw;renderFood();window.scrollTo(0,0)});
$('fPrev').addEventListener('click',()=>{fEdit=null;const [y,m,d]=(fDate||today()).split('-').map(Number);fDate=fmt(new Date(y,m-1,d-1));renderFood()});
/* Gün başlığına dokununca tarih seçici: geçmiş herhangi bir güne atla; geçmişteyken "Bugüne dön" */
$('fPick').addEventListener('change',()=>{const v=$('fPick').value;if(!ISO.test(v)||v>today()){$('fPick').value=fDate||today();return}fEdit=null;fDate=v;renderFood()});
$('fToday').addEventListener('click',()=>{fEdit=null;fDate=today();renderFood()});
$('fNext').addEventListener('click',()=>{fEdit=null;const [y,m,d]=(fDate||today()).split('-').map(Number);const n=fmt(new Date(y,m-1,d+1));if(n<=today()){fDate=n;renderFood()}});
/* ---------- Hızlı ekleme: önceki günü kopyala, son yediklerin ----------
   Aynı ad (büyük/küçük harf farkı yok) aynı yemek sayılır. Seçili günde zaten olanlar tekrar önerilmez. */
const fKey=n=>String(n||'').trim().toLocaleLowerCase('tr');
const fShift=(d,n)=>{const [y,m,dd]=d.split('-').map(Number);return fmt(new Date(y,m-1,dd+n))};
let fCopyList=[],fRecList=[];
function renderQuick(arr){
  const d=fDate||today(),have=new Set(arr.map(e=>fKey(e.n)));
  fCopyList=dayLog(fShift(d,-1)).filter(e=>!have.has(fKey(e.n)));
  const b=$('fCopy');b.hidden=!fCopyList.length;
  b.textContent=(d===today()?T('Dünkünü ekle'):T('Önceki günü ekle'))+' · '+T`${fCopyList.length} kayıt`;
  /* Son 7 gün: en sık yenen önce, eşitse en son yenen; değerler en son kayıttan */
  const m=new Map();
  for(let i=1;i<=7;i++)for(const e of dayLog(fShift(d,-i))){
    const k=fKey(e.n);if(!k||have.has(k))continue;
    const o=m.get(k);if(o)o.k++;else m.set(k,{e,k:1,i});
  }
  fRecList=[...m.values()].sort((a,b)=>b.k-a.k||a.i-b.i).slice(0,6).map(x=>x.e);
  $('fRecent').innerHTML=fRecList.map((e,i)=>`<button type="button" class="fchip" data-frec="${i}" aria-label="${T`${esc(e.n)} ekle, ${nk(e.kcal)} kcal`}"><b>${esc(e.n)}</b><span class="mute">${e.q&&e.q!==1?'×'+esc(nk(e.q))+' · ':''}${nk(e.kcal)} kcal</span></button>`).join('');
  $('fRecW').hidden=!fRecList.length;
  $('fQuick').hidden=!fCopyList.length&&!fRecList.length;
}
/* keep: öğünü kopyalanan kayıttan al (Dünkünü ekle); yoksa şimdiki öğün (son yediklerin) */
function addCopies(list,keep){
  const d=fDate||today(),t=Date.now(),src=fShift(d,-1),now=ogunNow(d);
  const add=list.map(e=>{const c=Object.assign({},e,{id:newId(),t});delete c.o;return withOgun(c,keep?ogunOf(e,src):now)});
  setDay(d,dayLog(d).concat(add));
  return add.map(e=>e.id);
}
$('fCopy').addEventListener('click',()=>{
  if(!fCopyList.length)return;
  const d=fDate||today(),ids=new Set(addCopies(fCopyList,true));
  undoBar(T`${ids.size} kayıt eklendi.`,()=>setDay(d,dayLog(d).filter(e=>!ids.has(e.id))));
});
$('fRecent').addEventListener('click',e=>{
  const b=e.target.closest('[data-frec]');if(!b)return;
  const x=fRecList[+b.dataset.frec];if(x)addCopies([x]);
});

/* Kayda dokununca porsiyonu değiştirilebilir; değerler yeni porsiyona göre ölçeklenir */
/* Günlükteki kaydı Yemeklerim'e (1 porsiyon) ekle; aynı adda yemek varsa düğme çıkmaz */
const fHasFood=n=>{const k=String(n).trim().toLocaleLowerCase('tr-TR');return foodsList().some(x=>String(x.n).trim().toLocaleLowerCase('tr-TR')===k)};
function fSaveFav(id){
  const e=dayLog(fDate).find(x=>x.id===id);if(!e||fHasFood(e.n))return;
  const q=e.q||1,per=v=>v==null?null:v/q;
  saveFood({n:e.n,d:'',kcal:per(e.kcal),p:per(e.p),c:per(e.c),f:per(e.f)});
  const fid=foodsList()[foodsList().length-1].id;
  fEdit=null;save();renderFood();
  undoBar(T`${e.n} Yemeklerime kaydedildi.`,()=>{setFoods(foodsList().filter(x=>x.id!==fid));save();renderFood()});
}
/* Geçmiş bir gündeki kaydı bugüne kopyala (geçmiş günde kalınır; geri alınabilir) */
function fToToday(id){
  const e=dayLog(fDate).find(x=>x.id===id);if(!e)return;
  const t=today(),c=Object.assign({},e,{id:newId(),t:Date.now()});delete c.o;withOgun(c,ogunOf(e,fDate));
  setDay(t,dayLog(t).concat([c]));fEdit=null;renderFood();
  undoBar(T`${e.n} bugüne eklendi.`,()=>setDay(t,dayLog(t).filter(x=>x.id!==c.id)));
}
/* Geçmiş bir günün bir öğününü (ör. hep aynı kahvaltı) bütün kayıtlarıyla bugüne kopyala; öğün korunur, geri alınabilir */
function fMealToToday(o){
  const list=dayLog(fDate).filter(e=>ogunOf(e,fDate)===o);if(!list.length)return;
  const t=today(),now=Date.now(),add=list.map(e=>{const c=Object.assign({},e,{id:newId(),t:now});return withOgun(c,o)}),ids=new Set(add.map(e=>e.id));
  setDay(t,dayLog(t).concat(add));fEdit=null;renderFood();
  undoBar(T`${OGUN[o]} bugüne eklendi (${add.length} kayıt).`,()=>setDay(t,dayLog(t).filter(x=>!ids.has(x.id))));
}
/* Porsiyon ve öğün (o: 0–3; boş bırakılırsa değişmez) */
function fScale(id,q,o){
  const arr=dayLog(fDate).slice(),i=arr.findIndex(x=>x.id===id);if(i<0||!(q>0))return;
  const e=arr[i],k=q/(e.q||1),sc=v=>v==null?null:r0(v*k);
  arr[i]=Object.assign({},e,{q,kcal:sc(e.kcal),p:sc(e.p),c:sc(e.c),f:sc(e.f)});
  if(Number.isInteger(o)&&o>=0&&o<OGUN.length)arr[i].o=o;
  fEdit=null;setDay(fDate,arr);
}
$('fList').addEventListener('keydown',e=>{const t=e.target.closest('[data-fedit]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click()}});
$('fList').addEventListener('click',e=>{
  const q=e.target.closest('[data-fq]');if(q){const ov=$('fO')&&$('fO').value;fScale(q.dataset.fq,+$('fQ').value,ov===''||ov==null?null:+ov);return}
  const sv=e.target.closest('[data-fsv]');if(sv){fSaveFav(sv.dataset.fsv);return}
  const td=e.target.closest('[data-ftd]');if(td){fToToday(td.dataset.ftd);return}
  const go=e.target.closest('[data-fgo]');if(go){fMealToToday(+go.dataset.fgo);return}
  const ed=e.target.closest('[data-fedit]');if(ed){fEdit=fEdit===ed.dataset.fedit?null:ed.dataset.fedit;renderFood();return}
  const b=e.target.closest('[data-fdel]');if(!b)return;
  const d=fDate,arr=dayLog(d),i=arr.findIndex(x=>x.id===b.dataset.fdel);if(i<0)return;
  const gone=arr[i];setDay(d,arr.filter(x=>x!==gone));
  undoBar(T`${gone.n} silindi.`,()=>{const a=dayLog(d).slice();a.splice(Math.min(i,a.length),0,gone);setDay(d,a)});
});

/* ---------- Paneller ---------- */
const QOPTS=[0.5,1,1.5,2,3];
const qSelect=(id,v=1)=>`<select id="${id}" class="fsel" aria-label="${T('Porsiyon')}">${(QOPTS.includes(v)?QOPTS:QOPTS.concat(v).sort((a,b)=>a-b)).map(q=>`<option value="${q}"${q===v?' selected':''}>${T`${nk(q)} porsiyon`}</option>`).join('')}</select>`;
function panelHead(t){return `<div class="fph"><h3>${t}</h3><button class="x" type="button" data-close aria-label="${T('Kapat')}">×</button></div>`}
function openPanel(kind,opt={}){
  stopCam();fPanel=kind;const P=$('fPanel');
  for(const b of document.querySelectorAll('.fadd button'))b.classList.toggle('on',b.dataset.add===kind);
  $('fOner').classList.toggle('on',kind==='oner');$('fOner').setAttribute('aria-expanded',String(kind==='oner'));
  if(kind!=='oner')onerMsg='';
  /* Panel açıkken su, haftalık grafik ve kurallar gizli: altında sadece o günün yedikleri kalır */
  $('v-menu').classList.toggle('pan',!!kind);
  if(!kind){P.innerHTML='';katBirak();return}
  katAc(()=>openPanel(''));
  if(kind==='oner'){
    P.innerHTML=`<div class="card fpan">${panelHead(T('Bugün ne yesem?'))}<div id="onerB" aria-live="polite"></div></div>`;
    onerRows();
  }else if(kind==='fav'){
    P.innerHTML=`<div class="card fpan">${panelHead(T('Yemeklerim'))}<input class="fin" id="favQ" type="search" placeholder="${T('Ara')}" aria-label="${T('Yemeklerimde ara')}"><div class="adds"><button class="lk" type="button" id="favNew">${T('+ Yeni yemek')}</button><button class="lk" type="button" id="favTarif">${T('+ Tarif oluştur')}</button></div><ul class="favl" id="favL"></ul></div>`;
    favRows();
  }else if(kind==='tarif'){
    const list=foodsList();
    P.innerHTML=`<div class="card fpan">${panelHead(T('Tarif oluştur'))}
     <p class="mute fsm" style="margin:0 0 8px">${T('Yemeklerimden malzemeleri ve kaç porsiyon kullandığını yaz; toplam, tek yemek olarak Yemeklerime kaydedilir.')}</p>
     <label class="fld">${T('Tarifin adı')}<input id="tN" autocomplete="off" maxlength="60" placeholder="${T('Örn. Yulaf lapası')}"></label>
     ${list.length?`<input class="fin" id="tQ" type="search" placeholder="${T('Malzeme ara')}" aria-label="${T('Malzeme ara')}"><ul class="favl tarl" id="tL">${list.map(f=>`<li data-tid="${esc(f.id)}"><div class="fl"><b>${esc(f.n)}</b><div class="mute fsm">${T`1 porsiyon · ${nk(f.kcal)} kcal · ${nk(f.p)} g protein`}</div></div><input class="fin tq" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="${T`${esc(f.n)}: kaç porsiyon`}"></li>`).join('')}</ul>`:`<p class="mute">${T('Önce malzemeleri Yemeklerime kaydet (barkod, yapay zeka ya da elle).')}</p>`}
     <label class="fld" style="margin-top:10px">${T('Tarif kaç porsiyon çıkıyor?')}<input id="tP" inputmode="decimal" autocomplete="off" value="1"></label>
     <p class="fsm" id="tSum" style="font-weight:600"></p>
     <p id="tErr" class="ferr" role="alert"></p>
     <button class="btn" type="button" id="tGo"${list.length?'':' disabled'}>${T('Yemeklerime kaydet')}</button></div>`;
    tarifSum();$('tN').focus();
  }else if(kind==='man'){
    P.innerHTML=`<div class="card fpan">${panelHead(opt.saveOnly?T('Yeni yemek kaydet'):T('Elle gir'))}
     <form id="manF" novalidate>
      <label class="fld">${T('Ne yedin?')}<input id="mN" autocomplete="off" value="${esc(opt.n||'')}" placeholder="${T('Örn. Tavuk döner')}"></label>
      <div class="f2"><label class="fld">${T('Kalori (kcal)')}<input id="mK" inputmode="decimal" autocomplete="off"></label><label class="fld">${T('Protein (g)')}<input id="mP" inputmode="decimal" autocomplete="off"></label></div>
      <div class="f2"><label class="fld">${T('Karbonhidrat (g)')}<input id="mC" inputmode="decimal" autocomplete="off"></label><label class="fld">${T('Yağ (g)')}<input id="mF" inputmode="decimal" autocomplete="off"></label></div>
      <p class="mute fsm" style="margin:0 0 8px">${T('1 porsiyonun değerleri. Karbonhidrat ve yağ boş kalabilir.')}</p>
      ${opt.saveOnly?'':`<div class="f2" style="align-items:center">${qSelect('mQ')}<label class="ck2"><input type="checkbox" id="mS"${opt.b?' checked':''}> ${opt.b?T('Yemeklerime kaydet (barkod tanınsın)'):T('Yemeklerime de kaydet')}</label></div>`}
      <p id="mErr" class="ferr" role="alert"></p>
      <button class="btn" type="submit">${opt.saveOnly?T('Listeme kaydet'):T('Ekle')}</button>
     </form></div>`;
    $('manF').dataset.saveOnly=opt.saveOnly?'1':'';$('manF').dataset.b=opt.b||'';
    $('mN').focus();
  }else if(kind==='bar'){
    const can='BarcodeDetector' in window&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
    P.innerHTML=`<div class="card fpan">${panelHead(T('Barkod'))}
      ${can?`<button class="btn" type="button" id="barScan">${T('Kamerayla tara')}</button><div id="barCam" class="fcam" hidden><video id="barV" playsinline muted></video><p class="mute fsm">${T('Barkodu çerçeveye getir.')}</p><button class="ghost" type="button" id="barStop">${T('Kamerayı kapat')}</button></div>`:`<p class="mute fsm">${T('Bu cihaz kamerayla barkod okumayı desteklemiyor. Paketin üzerindeki numarayı yazabilirsin.')}</p>`}
      <form id="barF" class="f2" style="margin-top:10px" novalidate><input class="fin" id="barCode" inputmode="numeric" autocomplete="off" placeholder="${T('Barkod numarası')}" aria-label="${T('Barkod numarası')}"><button class="ghost" type="submit">${T('Ara')}</button></form>
      <div id="barRes" aria-live="polite"></div></div>`;
  }else if(kind==='ai'){
    P.innerHTML=`<div class="card fpan">${panelHead(T('Yapay zeka ile ekle'))}
      <label class="fld">${T('Ne yedin? Ne kadar?')}<textarea id="aiT" rows="3" maxlength="500" placeholder="${T('Örn. 5\'li ćevapi, yarım somun, çoban salata, 1 ayran')}"></textarea></label>
      <div class="f2 fphoto"><label class="ghost ffile">${T('Fotoğraf çek')}<input type="file" id="aiC" accept="image/*" capture="environment"></label><label class="ghost ffile">${T('Galeriden seç')}<input type="file" id="aiF" accept="image/*"></label></div><span id="aiFn" class="mute fsm"></span>
      <img id="aiImg" class="faimg" alt="${T('Eklenen fotoğraf')}" hidden>
      <button class="btn" type="button" id="aiGo" style="margin-top:10px">${T('Tahmin et')}</button>
      <p class="mute fsm" style="margin:8px 0 0">${T('Yazdığın metin ve fotoğraf, tahmin için Google\'ın Gemini servisine gönderilir. Sonuçlar tahmindir, kaydetmeden önce kontrol et.')}</p>
      <p id="aiMsg" class="ferr" role="status"></p><div id="aiRes"></div></div>`;
  }
  /* Panelin başı üste gelir: 'nearest' ile alt kısmı (Ekle, barkod kutusu) alt menünün arkasında kalıyordu */
  P.scrollIntoView({block:'start'});
}
$('fOner').addEventListener('click',()=>openPanel(fPanel==='oner'?'':'oner'));
document.querySelector('.fadd').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;openPanel(fPanel===b.dataset.add?'':b.dataset.add)});
$('fPanel').addEventListener('click',e=>{if(e.target.closest('[data-close]'))openPanel('')});

/* Yemeklerim */
/* Son 30 günde (bugün dahil) hangi ad kaç gün yendi: {fKey(ad): gün sayısı} */
function favUse(){
  const o={},t=today();
  for(let i=0;i<30;i++){const seen=new Set(dayLog(fShift(t,-i)).map(e=>fKey(e.n)));for(const k of seen)o[k]=(o[k]||0)+1}
  return o;
}
function favRows(){
  const q=araKucuk($('favQ')&&$('favQ').value||'').trim();
  /* Son 30 günde en sık yenen önce (aynı ad = aynı yemek); eşitse kayıt sırası */
  const use=favUse(),u=f=>use[fKey(f.n)]||0;
  const list=foodsList().filter(f=>!q||araKucuk(f.n).includes(q)).map((f,i)=>[f,i]).sort((a,b)=>u(b[0])-u(a[0])||a[1]-b[1]).map(x=>x[0]);
  $('favL').innerHTML=list.length?list.map(f=>`<li data-fid="${esc(f.id)}"><div class="fl"><b>${esc(f.n)}</b><div class="mute fsm">${f.b?T('Barkodlu')+' · ':''}${T`1 porsiyon · ${nk(f.kcal)} kcal · ${nk(f.p)} g protein${f.d?' · '+esc(f.d):''}${u(f)?` · ${T`son 30 günde ${u(f)} gün`}`:''}`}</div></div><div class="favc">${qSelect('q-'+esc(f.id))}<button class="btn" type="button" data-fav-add>${T('Ekle')}</button><button class="x" type="button" data-fav-del aria-label="${T`${esc(f.n)} yemeğini listeden sil`}">×</button></div></li>`).join('')
    :`<li class="mute fempty">${q?T('Bulunamadı.'):T('Listen boş. Sık yediklerini kaydet, tek dokunuşla ekle.')}</li>`;
}
$('fPanel').addEventListener('input',e=>{if(e.target.id==='favQ')favRows()});
$('fPanel').addEventListener('click',e=>{
  if(e.target.id==='favNew'){openPanel('man',{saveOnly:true});return}
  if(e.target.id==='favTarif'){openPanel('tarif');return}
  const li=e.target.closest('[data-fid]');if(!li)return;
  const f=foodsList().find(x=>x.id===li.dataset.fid);if(!f)return;
  if(e.target.closest('[data-fav-add]')){
    const q=+li.querySelector('select').value||1;
    addEntries([{n:f.n,q,kcal:f.kcal*q,p:f.p*q,c:f.c==null?null:f.c*q,f:f.f==null?null:f.f*q}],'fav');
    const b=e.target.closest('[data-fav-add]');b.textContent=T('Eklendi');setTimeout(()=>{if(b.isConnected)b.textContent=T('Ekle')},1200);
  }else if(e.target.closest('[data-fav-del]')){
    const b=e.target.closest('[data-fav-del]');
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=T('Sil?');b.classList.add('sure');setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='×';b.classList.remove('sure')}},3000);return}
    setFoods(foodsList().filter(x=>x.id!==f.id));save();favRows();
  }
});

/* Tarif: Yemeklerimden malzemeler × porsiyon, toplam ÷ tarifin porsiyon sayısı = 1 porsiyon; normal yemek olarak kaydedilir (yeni veri alanı yok) */
function tarifCalc(){
  const all=foodsList(),items=[];
  for(const li of document.querySelectorAll('#tL [data-tid]')){
    const q=pnum(li.querySelector('.tq').value),f=all.find(x=>x.id===li.dataset.tid);
    if(f&&q>0&&q<=100)items.push([f,q]);
  }
  const tot=items.reduce((a,[f,q])=>({kcal:a.kcal+f.kcal*q,p:a.p+f.p*q,c:f.c==null?a.c:(a.c||0)+f.c*q,f:f.f==null?a.f:(a.f||0)+f.f*q}),{kcal:0,p:0,c:null,f:null});
  const por=pnum($('tP').value);
  return {items,tot,por};
}
function tarifSum(){
  if(!$('tSum'))return;
  const {items,tot,por}=tarifCalc();
  $('tSum').textContent=items.length&&por>0?T`${items.length} malzeme. 1 porsiyon: ${nk(r0(tot.kcal/por))} kcal · ${nk(r0(tot.p/por))} g protein`:'';
}
$('fPanel').addEventListener('input',e=>{
  if(fPanel!=='tarif')return;
  if(e.target.id==='tQ'){const q=araKucuk(e.target.value).trim();for(const li of document.querySelectorAll('#tL [data-tid]'))li.hidden=!!q&&!araKucuk(li.querySelector('b').textContent).includes(q);return}
  tarifSum();
});
$('fPanel').addEventListener('click',e=>{
  if(e.target.id!=='tGo')return;
  const n=$('tN').value.trim(),{items,tot,por}=tarifCalc();
  if(!n)return formHata('tErr',T('Tarifin adını yaz.'),$('tN'));
  if(!items.length)return formHata('tErr',T('En az bir malzemeye porsiyon yaz.'));
  if(!(por>=0.25&&por<=50))return formHata('tErr',T('Porsiyon sayısı 0,25–50 arasında olmalı.'),$('tP'));
  const d=T`Tarif: ${items.map(([f,q])=>f.n+' ×'+nk(q)).join(', ')}`;
  saveFood({n,d:d.length>120?d.slice(0,119)+'…':d,kcal:tot.kcal/por,p:tot.p/por,c:tot.c==null?null:tot.c/por,f:tot.f==null?null:tot.f/por});
  save();openPanel('fav');
});
/* Elle gir */
$('fPanel').addEventListener('submit',e=>{
  if(e.target.id!=='manF')return;e.preventDefault();
  const n=$('mN').value.trim(),k=pnum($('mK').value),p=pnum($('mP').value),c=pnum($('mC').value),f=pnum($('mF').value);
  if(!n)return formHata('mErr',T('Yemeğin adını yaz.'),$('mN'));
  if(isNaN(k)||k<0||k>5000)return formHata('mErr',T('Kaloriyi 0–5000 arasında bir sayı olarak yaz.'),$('mK'));
  if(isNaN(p)||p<0||p>500)return formHata('mErr',T('Proteini 0–500 g arasında bir sayı olarak yaz.'),$('mP'));
  const base={n,kcal:k,p,c:isNaN(c)?null:c,f:isNaN(f)?null:f,b:e.target.dataset.b||''};
  if(e.target.dataset.saveOnly){saveFood(base);save();openPanel('fav');return}
  const q=+$('mQ').value||1;
  if($('mS').checked)saveFood(base);
  addEntries([{n,q,kcal:k*q,p:p*q,c:base.c==null?null:base.c*q,f:base.f==null?null:base.f*q}],'man');
  openPanel('');
});

/* ---------- Barkod (Open Food Facts) ---------- */
let camStream=null,camTimer=null,barProd=null;
function stopCam(){
  if(camTimer){clearTimeout(camTimer);camTimer=null}
  if(camStream){for(const t of camStream.getTracks())t.stop();camStream=null}
  const box=$('barCam');if(box)box.hidden=true;
}
async function offLookup(code){
  const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields=product_name,brands,nutriments,serving_size,serving_quantity');
  if(r.status===404)return null;
  if(!r.ok)throw new Error(`off ${r.status}`);
  const j=await r.json();
  if(j.status!==1||!j.product)return null;
  const P=j.product,N=P.nutriments||{};
  const g=k=>{const v=Number(N[k]);return isNaN(v)?null:v};
  let kcal=g('energy-kcal_100g');if(kcal==null&&g('energy_100g')!=null)kcal=g('energy_100g')/4.184;
  if(kcal==null)return {name:String(P.product_name||T('Ürün')),missing:true};
  return {name:[P.product_name,P.brands].filter(Boolean).join(' · ').slice(0,60)||T('Ürün'),kcal,p:g('proteins_100g')||0,c:g('carbohydrates_100g'),f:g('fat_100g'),serving:Number(P.serving_quantity)||null,servingText:String(P.serving_size||'')};
}
let barCodeCur='',barBusy=false;
const baseName=n=>String(n||'').replace(/\s*\(\d+(?:[.,]\d+)?\s*(?:g|ml)\)$/,'').trim();
async function barSearch(code){
  code=String(code).replace(/\D/g,'');
  const R=$('barRes');if(!R)return;
  if(code.length<8){R.innerHTML=`<p class="ferr">${T('Barkod en az 8 rakam olmalı.')}</p>`;return}
  $('barCode').value=code;barCodeCur=code;barProd=null;
  /* Önce Yemeklerim: daha önce kaydedilen barkod internetsiz de tanınır */
  const mine=foodByCode(code);
  if(mine){
    if(mine.a>0){barShow({name:baseName(mine.n),kcal:mine.kcal/mine.a*100,p:mine.p/mine.a*100,c:mine.c==null?null:mine.c/mine.a*100,f:mine.f==null?null:mine.f/mine.a*100,serving:mine.a,unit:/\bml\)$/.test(mine.n)?'ml':'g',src:'mine'});return}
    R.innerHTML=`<div class="fres" data-fid="${esc(mine.id)}"><b>${esc(mine.n)}</b><div class="mute fsm">${T`Yemeklerimde kayıtlı · 1 porsiyon · ${nk(mine.kcal)} kcal · ${nk(mine.p)} g protein`}</div>
      <div class="f2" style="align-items:center;margin-top:8px">${qSelect('barQ')}<button class="btn" type="button" id="barAddQ">${T('Ekle')}</button></div></div>`;
    return;
  }
  R.innerHTML=`<p class="mute">${T('Aranıyor…')}</p>`;
  try{
    const p=await offLookup(code);
    if(!$('barRes')||barCodeCur!==code)return;
    if(!p){barMissing(`<p>${T('Bu ürün veritabanında yok.')}</p>`,'');return}
    if(p.missing){barMissing(`<p>${T`<b>${esc(p.name)}</b> bulundu ama besin değerleri eksik.`}</p>`,p.name);return}
    barShow(Object.assign(p,{src:'off'}));
  }catch(x){if($('barRes'))barMissing(`<p class="ferr">${T('Ürün veritabanına ulaşılamadı. İnternet bağlantını kontrol et.')}</p>`,'')}
}
/* Ürün bulunamadı: etiket fotoğrafı (yapay zeka) ya da elle giriş; ikisi de barkodla kaydedilir */
function barMissing(head,name){
  barProd={name};
  $('barRes').innerHTML=`${head}<p class="mute fsm">${T('Paketin arkasındaki besin tablosunun fotoğrafını çek, yapay zeka değerleri okusun. Ya da elle gir. Kaydedince bu barkod bir dahakine tanınır.')}</p>
    <div class="f2 fphoto"><label class="btn ffile">${T('Etiketi fotoğrafla')}<input type="file" id="barLblC" accept="image/*" capture="environment"></label><label class="ghost ffile">${T('Galeriden seç')}<input type="file" id="barLblF" accept="image/*"></label></div>
    <button class="ghost" type="button" id="barMan" style="margin-top:8px">${T('Elle gir')}</button>
    <p id="barMsg" class="ferr" role="status"></p>
    <p class="mute fsm" style="margin:4px 0 0">${T('Fotoğraf, okumak için Google\'ın Gemini servisine gönderilir.')}</p>`;
}
function barShow(p){
  barProd=p;
  const amt=p.serving||100,u=p.unit==='ml'?'ml':'g',ai=p.src==='ai';
  const per=ai?`<label class="fld" style="margin-top:8px">${T('Ürün adı')}<input id="barN" autocomplete="off" maxlength="50" value="${esc(p.name)}"></label>
      <p class="mute fsm" style="margin:0 0 4px">${T`Etiketten okunan değerler (100 ${u} için). Kontrol et, gerekirse düzelt.`}</p>
      <div class="ai4"><label>${'kcal'}<input id="b1k" inputmode="decimal" value="${esc(nk(p.kcal))}"></label><label>${T('Protein')}<input id="b1p" inputmode="decimal" value="${esc(nk(p.p))}"></label><label>${T('Karb.')}<input id="b1c" inputmode="decimal" value="${esc(p.c==null?'':nk(p.c))}"></label><label>${T('Yağ')}<input id="b1f" inputmode="decimal" value="${esc(p.f==null?'':nk(p.f))}"></label></div>
      ${p.note?`<p class="mute fsm">${esc(p.note)}</p>`:''}`
    :`<b>${esc(p.name)}</b><div class="mute fsm">${p.src==='mine'?T('Yemeklerimde kayıtlı')+' · ':''}${T`100 ${u}: ${nk(r0(p.kcal))} kcal · ${nk(Math.round(p.p*10)/10)} g protein${p.servingText?' · '+T('Porsiyon:')+' '+esc(p.servingText):''}`}</div>`;
  $('barRes').innerHTML=`<div class="fres">${per}
      <label class="fld" style="margin-top:8px">${T`Ne kadar? (${u})`}<input id="barAmt" inputmode="decimal" autocomplete="off" value="${esc(nk(amt))}"></label>
      <p id="barCalc" class="fcalc num"></p>
      ${p.src==='mine'?'':`<label class="ck2"><input type="checkbox" id="barSave"${ai?' checked':''}> ${T('Bu miktarı yemeklerime kaydet (barkod tanınsın)')}</label>`}
      <p id="barErr" class="ferr" role="status"></p>
      ${p.src==='mine'?`<button class="btn" type="button" id="barAdd">${T('Ekle')}</button>`:`<div class="f2"><button class="ghost" type="button" id="barFav">${T('Yemeklerime kaydet')}</button><button class="btn" type="button" id="barAdd">${T('Ekle')}</button></div>`}</div>`;
  barCalc();
}
function barVals(){const a=pnum($('barAmt').value);if(!barProd||isNaN(barProd.kcal)||isNaN(barProd.p)||isNaN(a)||a<=0||a>5000)return null;const k=a/100;return {a,kcal:barProd.kcal*k,p:barProd.p*k,c:barProd.c==null||isNaN(barProd.c)?null:barProd.c*k,f:barProd.f==null||isNaN(barProd.f)?null:barProd.f*k}}
function barCalc(){const v=barVals();$('barCalc').textContent=v?T`${nk(r0(v.kcal))} kcal · ${nk(r0(v.p))} g protein`:T('Miktarı yaz.')}
const B1={b1k:'kcal',b1p:'p',b1c:'c',b1f:'f'};
$('fPanel').addEventListener('input',e=>{
  if(e.target.id==='barAmt')barCalc();
  else if(B1[e.target.id]&&barProd){const v=e.target.value.trim(),k=B1[e.target.id];barProd[k]=v===''&&(k==='c'||k==='f')?null:pnum(v);barCalc()}
});
$('fPanel').addEventListener('submit',e=>{if(e.target.id!=='barF')return;e.preventDefault();stopCam();barSearch($('barCode').value)});
$('fPanel').addEventListener('change',async e=>{
  if((e.target.id!=='barLblF'&&e.target.id!=='barLblC')||barBusy)return;
  const file=e.target.files&&e.target.files[0];if(!file)return;
  const code=barCodeCur,msg=t=>{if($('barMsg'))$('barMsg').textContent=t};
  if(!navigator.onLine){msg(T('İnternet bağlantısı yok. Bağlanınca tekrar dene ya da elle gir.'));return}
  barBusy=true;msg(T('Etiket okunuyor…'));
  try{
    const b64=await fileToJpegB64(file,1600);
    const r=await aiLabel(b64);
    if(!$('barRes')||barCodeCur!==code)return;
    if(r.kcal==null){msg(T`Besin tablosu okunamadı. Tabloyu yakından, net ve düz çekip tekrar dene ya da elle gir.${r.not?' ('+r.not+')':''}`);return}
    barShow({name:r.ad||(barProd&&barProd.name)||T('Ürün'),kcal:r.kcal,p:r.p,c:r.c,f:r.f,serving:r.paket||null,unit:r.birim,src:'ai',note:r.not});
  }catch(x){msg(/Fotoğraf okunamadı/.test(String(x&&x.message))?T('Fotoğraf okunamadı. Başka bir fotoğraf dene.'):aiErrMsg(x))}
  finally{barBusy=false;e.target.value=''}
});
$('fPanel').addEventListener('click',async e=>{
  const id=e.target.id;
  if(id==='barMan'){openPanel('man',{n:barProd&&barProd.name||'',b:barCodeCur});return}
  if(id==='barAddQ'){
    const f=foodByCode(barCodeCur);if(!f)return;
    const q=+$('barQ').value||1;
    addEntries([{n:f.n,q,kcal:f.kcal*q,p:f.p*q,c:f.c==null?null:f.c*q,f:f.f==null?null:f.f*q}],'bar');openPanel('');return;
  }
  if(id==='barAdd'||id==='barFav'){
    const v=barVals();if(!v){
      const b=barProd&&(isNaN(barProd.kcal)||isNaN(barProd.p));$('barErr').className='ferr';
      return formHata('barErr',b?T('Kalori ve proteini sayı olarak yaz.'):T('Miktarı 1–5000 arasında yaz.'),b?$(isNaN(barProd.kcal)?'b1k':'b1p'):$('barAmt'));
    }
    if($('barN'))barProd.name=$('barN').value.trim()||T('Ürün');
    const n=(baseName(barProd.name).slice(0,48)+' ('+nk(Math.round(v.a))+' '+(barProd.unit==='ml'?'ml':'g')+')');
    const fav=()=>saveFood({n,kcal:v.kcal,p:v.p,c:v.c,f:v.f,b:barCodeCur,a:v.a});
    /* Sadece Yemeklerime kaydet: günlüğe eklemez, panel açık kalır; istenirse ardından Ekle'ye basılır */
    if(id==='barFav'){fav();save();formHata('barErr','');$('barErr').className='mute fsm';$('barErr').textContent=T`Yemeklerime kaydedildi: ${n}`;if($('barSave'))$('barSave').checked=false;return}
    if($('barSave')&&$('barSave').checked)fav();
    addEntries([{n,q:1,kcal:v.kcal,p:v.p,c:v.c,f:v.f}],'bar');openPanel('');return;
  }
  if(id==='barStop'){stopCam();return}
  if(id==='barScan'){
    try{
      camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
      const v=$('barV');if(!v){stopCam();return}
      v.srcObject=camStream;$('barCam').hidden=false;await v.play();
      const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});
      const tick=async()=>{
        if(!camStream)return;
        try{const r=await det.detect(v);if(r.length){const code=r[0].rawValue;stopCam();barSearch(code);return}}catch(x){}
        camTimer=setTimeout(tick,300);
      };
      tick();
    }catch(x){stopCam();$('barRes').innerHTML=`<p class="ferr">${T('Kameraya erişilemedi. İzin vermediysen tarayıcı ayarlarından izin ver ya da numarayı yaz.')}</p>`}
  }
});
window.addEventListener('hashchange',()=>{if(location.hash!=='#menu')stopCam()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')stopCam()});

/* ---------- Yapay zeka ---------- */
let aiImgB64=null,aiItems=[],aiBusy=false;
$('fPanel').addEventListener('change',async e=>{
  if(e.target.id!=='aiF'&&e.target.id!=='aiC')return;
  const file=e.target.files&&e.target.files[0];e.target.value='';if(!file)return;
  $('aiMsg').textContent=T('Fotoğraf hazırlanıyor…');
  try{aiImgB64=await fileToJpegB64(file);$('aiImg').src='data:image/jpeg;base64,'+aiImgB64;$('aiImg').hidden=false;$('aiFn').textContent=T('Fotoğraf eklendi');$('aiMsg').textContent=''}
  catch(x){aiImgB64=null;$('aiMsg').textContent=T('Fotoğraf okunamadı. Başka bir fotoğraf dene.')}
});
function aiRows(note){
  const t=sums(aiItems);
  $('aiRes').innerHTML=aiItems.length?`<ul class="favl">${aiItems.map((it,i)=>`<li class="airow" data-ai="${i}"><input class="fin" data-k="n" value="${esc(it.n)}" aria-label="${T('Ad')}"><div class="ai4"><label>${'kcal'}<input data-k="kcal" inputmode="decimal" value="${esc(it.kcal)}"></label><label>${T('Protein')}<input data-k="p" inputmode="decimal" value="${esc(it.p)}"></label><label>${T('Karb.')}<input data-k="c" inputmode="decimal" value="${esc(it.c)}"></label><label>${T('Yağ')}<input data-k="f" inputmode="decimal" value="${esc(it.f)}"></label></div><div class="mute fsm">${esc(it.miktar)}</div><button class="x" type="button" data-ai-rm aria-label="${T('Çıkar')}">×</button><button class="ghost aisv" type="button" data-ai-sv${it.sv?' disabled':''}>${it.sv?T('✓ Yemeklerime kaydedildi'):T('Yemeklerime kaydet')}</button></li>`).join('')}</ul>
    <p class="fcalc num" id="aiTot">${T`Toplam: ${nk(r0(t.kcal))} kcal · ${nk(r0(t.p))} g protein`}</p>
    ${note?`<p class="mute fsm">${esc(note)}</p>`:''}
    <button class="btn" type="button" id="aiAdd">${T('Hepsini ekle')}</button>`:(note?`<p class="mute">${esc(note)}</p>`:'');
}
$('fPanel').addEventListener('input',e=>{
  const row=e.target.closest('[data-ai]');if(!row)return;
  const it=aiItems[+row.dataset.ai],k=e.target.dataset.k;
  it[k]=k==='n'?e.target.value:pnum(e.target.value);
  if(it.sv){it.sv=false;const b=row.querySelector('[data-ai-sv]');if(b){b.disabled=false;b.textContent=T('Yemeklerime kaydet')}}
  const t=sums(aiItems.map(x=>({kcal:+x.kcal||0,p:+x.p||0})));if($('aiTot'))$('aiTot').textContent=T`Toplam: ${nk(r0(t.kcal))} kcal · ${nk(r0(t.p))} g protein`;
});
$('fPanel').addEventListener('click',async e=>{
  if(e.target.closest('[data-ai-rm]')){aiItems.splice(+e.target.closest('[data-ai]').dataset.ai,1);aiRows('');return}
  /* Tek kalemi Yemeklerime kaydet (barkoddaki gibi): günlüğe eklemez, panel açık kalır; 1 porsiyon = tahmin edilen miktar */
  if(e.target.closest('[data-ai-sv]')){
    const b=e.target.closest('[data-ai-sv]'),it=aiItems[+b.closest('[data-ai]').dataset.ai],n=String(it.n||'').trim();
    if(!n||isNaN(it.kcal)||isNaN(it.p)||it.kcal<0||it.p<0){$('aiMsg').textContent=T('Kaydetmek için ad, kcal ve protein dolu olmalı.');return}
    saveFood({n,d:it.miktar,kcal:it.kcal,p:it.p,c:isNaN(it.c)?null:it.c,f:isNaN(it.f)?null:it.f});save();
    it.sv=true;b.disabled=true;b.textContent=T('✓ Yemeklerime kaydedildi');$('aiMsg').textContent='';
    return;
  }
  if(e.target.id==='aiAdd'){
    const ok=aiItems.filter(i=>String(i.n).trim()&&!isNaN(i.kcal)&&!isNaN(i.p));
    if(!ok.length){$('aiMsg').textContent=T('Eklenecek geçerli bir kalem yok.');return}
    addEntries(ok.map(i=>({n:String(i.n).trim(),q:1,kcal:i.kcal,p:i.p,c:isNaN(i.c)?null:i.c,f:isNaN(i.f)?null:i.f})),'ai');
    aiItems=[];aiImgB64=null;openPanel('');return;
  }
  if(e.target.id!=='aiGo'||aiBusy)return;
  const text=$('aiT').value.trim();
  if(!text&&!aiImgB64){$('aiMsg').textContent=T('Ne yediğini yaz ya da fotoğraf ekle.');return}
  if(!navigator.onLine){$('aiMsg').textContent=T('İnternet bağlantısı yok. Bağlanınca tekrar dene.');return}
  aiBusy=true;$('aiGo').disabled=true;$('aiMsg').textContent=T('Tahmin ediliyor…');$('aiRes').innerHTML='';
  try{
    const r=await aiEstimate(text,aiImgB64);
    if(!$('aiRes'))return;
    aiItems=r.items;$('aiMsg').textContent=r.items.length?'':T('Yiyecek bulunamadı.');
    aiRows(r.not);
  }catch(x){if($('aiMsg'))$('aiMsg').textContent=aiErrMsg(x)}
  finally{aiBusy=false;if($('aiGo'))$('aiGo').disabled=false}
});

/* ---------- Bugün ne yesem? ----------
   Yapay zekâ yok, internet gerekmez: günün kalan kalori/protein (ve varsa yağ/karbonhidrat) hedefine göre
   Yemeklerim'deki her yemek için en uygun porsiyon bulunur, puanlanır, en iyileri önerilir. */
const ONER_Q=[0.5,1,1.5,2];
let onerList=[],onerMsg='';
/* Kalan öğün sayısı saate göre tahmin edilir; kalan hedef bu sayıya bölünür (sabah tek yemekle günü doldurmasın) */
function mealsLeft(h){return h<11?3:h<16?2:1}
/* Kalanlar: kcal = üst sınıra kadar, kt = hedef türüne göre ulaşılmak istenen (yağ verme/koruma: aralığın ortası, kas kazanma: üst sınır),
   p = protein alt sınırına kadar, pHi = üst sınıra kadar; fHi/cHi sadece hedef varsa */
function onerRem(c,s){
  const m=MODE(c),r={mode:m,kcal:c.kcalHi-s.kcal,kt:(m==='bulk'?c.kcalHi:(c.kcalLo+c.kcalHi)/2)-s.kcal,p:c.protLo-s.p,pHi:c.protHi-s.p};
  if(hasRange(c,'fat'))r.fHi=c.fatHi-s.f;
  if(hasRange(c,'carb'))r.cHi=c.carbHi-s.c;
  return r;
}
function suggestFoods(rem,foods,n){
  n=Math.max(1,n||1);
  if(rem.kcal<80)return [];
  const T=Math.min(rem.kcal,Math.max(150,rem.kt/n)),Pm=Math.max(0,rem.p)/n,pw=rem.mode==='cut'?1.5:1;
  const out=[];
  for(const f of foods){
    if(!(f.kcal>0))continue;
    let best=null;
    for(const q of ONER_Q){
      const k=f.kcal*q,p=(f.p||0)*q;
      if(k>rem.kcal+30)continue;
      let sc=Math.abs(k-T)/T+(q===1?0:0.05);
      if(Pm>0)sc+=pw*Math.max(0,Pm-p)/Pm;
      if(p>Math.max(0,rem.pHi)+10)sc+=(p-Math.max(0,rem.pHi))/60;
      for(const [x,h] of [['f','fHi'],['c','cHi']])if(rem[h]!=null&&f[x]!=null){const over=f[x]*q-Math.max(0,rem[h]);if(over>0)sc+=over/15}
      if(!best||sc<best.sc)best={food:f,q,sc,kcal:r0(k),p:r0(p),c:f.c==null?null:r0(f.c*q),f:f.f==null?null:r0(f.f*q)};
    }
    if(best)out.push(best);
  }
  return out.sort((a,b)=>a.sc-b.sc).slice(0,4);
}
function onerRows(){
  const B=$('onerB');if(!B)return;
  if(C().hy&&!cpHedefSor()){onerList=[];B.innerHTML='<p id="onerNone">'+esc(yukYazi())+'</p>';return}
  if(C().hy){onerList=[];B.innerHTML=`<p id="onerNone">${T('Ne kadar yiyebileceğini bilmem için önce kalori ve protein hedefin gerekli.')}</p><a class="btn flink" href="#hedef">${T('Hedefimi hesapla')}</a>`;return}
  const c=C(),s=sums(dayLog(today())),rem=onerRem(c,s),foods=foodsList(),n=mealsLeft(new Date().getHours());
  const g=v=>nk(Math.max(0,r0(v)));
  const head=`<p class="fcalc num" id="onerRem">${T`Kalan: ${g(rem.kcal)} kcal · ${rem.p>0?T`${g(rem.p)} g protein`:T('protein tamam')}${rem.cHi!=null?` · ${T`karb. en çok ${g(rem.cHi)} g`}`:''}${rem.fHi!=null?` · ${T`yağ en çok ${g(rem.fHi)} g`}`:''}`}</p>`;
  const msg=onerMsg?`<p class="mute fsm" id="onerOk">${esc(onerMsg)}</p>`:'';
  /* Haftalık plan varsa bugünkü (henüz eklenmemiş) öğünleri önce gösterilir */
  const pl=typeof hpTodayLeft==='function'?hpTodayLeft():[];
  const plan=pl.length?`<h4 class="hpg">${T('Haftalık planına göre bugün')}</h4><ul class="favl favr" id="onerPl">${pl.map(({m,k})=>`<li data-onpl="${k}"><div class="fl"><span class="mute fsm">${esc(hpOgAd(m.o))}</span><br><b>${esc(m.n)}</b><div class="mute fsm">${T`${nk(m.kcal)} kcal · ${nk(m.p)} g protein`}</div></div><div class="favc"><button class="lk" type="button" data-onpl-add aria-label="${T`${esc(m.n)}: günlüğe ekle`}">${T('Ekle')}</button></div></li>`).join('')}</ul><h4 class="hpg">${T('Yemeklerimden')}</h4>`:'';
  if(rem.kcal<80){
    onerList=[];
    B.innerHTML=head+msg+`<p id="onerNone">${T`Bugünkü kalori hedefini doldurdun. Acıkırsan salata, sebze, su ya da şekersiz çay iyi gelir.${rem.p>0?` ${T`Proteinin ${g(rem.p)} g eksik; az kalorili bir protein (süzme yoğurt, ton balığı, yumurta akı) seçebilirsin.`}`:''}`}</p>`;
    return;
  }
  if(!foods.length){
    onerList=[];
    B.innerHTML=`${head+msg+plan}<p id="onerNone">${T('Yemeklerim listen boş. Sık yediklerini kaydet, sana onlardan öneri yapayım.')}</p><button class="ghost" type="button" id="onerFav">${T('Yemeklerime git')}</button>`;
    return;
  }
  onerList=suggestFoods(rem,foods,n);
  if(!onerList.length){
    B.innerHTML=head+msg+plan+`<p id="onerNone">${T`Yemeklerindeki hiçbir şey kalan ${g(rem.kcal)} kcal'ye sığmıyor. Salata, sebze ya da hafif bir protein ile tamamla.`}</p>`;
    return;
  }
  const why=n>1?`<p class="mute fsm" style="margin:0">${T`Günün kalan ${n} öğününe bölerek, bu öğün için yaklaşık ${nk(r0(Math.min(rem.kcal,Math.max(150,rem.kt/n))))} kcal${rem.p>0?` ${T`ve ${g(rem.p/n)} g protein`}`:''} hedefledim.`}</p>`:'';
  B.innerHTML=head+msg+plan+why+`<ul class="favl favr" id="onerL">${onerList.map((o,i)=>{
    const ak=rem.kcal-o.kcal,ap=rem.p-o.p;
    return `<li data-oner="${i}"><div class="fl"><b>${esc(o.food.n)}</b>${o.q!==1?` <span class="mute">×${esc(nk(o.q))}</span>`:''}<div class="mute fsm">${T`${nk(o.kcal)} kcal · ${nk(o.p)} g protein${o.c!=null?` · ${T`${nk(o.c)} g karb.`}`:''}${o.f!=null?` · ${T`${nk(o.f)} g yağ`}`:''}`}</div><div class="mute fsm">${T`Sonra kalan: ${g(ak)} kcal · ${ap>0?T`${g(ap)} g protein`:T('protein tamam')}`}</div></div><div class="favc"><button class="lk" type="button" data-oner-add aria-label="${T`${esc(o.food.n)}: günlüğe ekle`}">${T('Ekle')}</button></div></li>`}).join('')}</ul>
    <p class="mute fsm" style="margin:8px 0 0">${T('Öneriler Yemeklerim listenden, internetsiz hesaplanır.')}</p>`;
}
$('fPanel').addEventListener('click',e=>{
  if(e.target.id==='onerFav'){openPanel('fav');return}
  const pa=e.target.closest('[data-onpl-add]');
  if(pa){const x=hpTodayLeft().find(o=>o.k===+pa.closest('[data-onpl]').dataset.onpl);if(x){onerMsg=T`Eklendi: ${x.m.n}`;hpAddMeal(x.m)}return}
  const b=e.target.closest('[data-oner-add]');if(!b)return;
  const o=onerList[+b.closest('[data-oner]').dataset.oner];if(!o)return;
  const f=o.food,q=o.q;
  onerMsg=T`Eklendi: ${f.n}${q!==1?' ×'+nk(q):''}`;
  fDate=today();
  addEntries([{n:f.n,q,kcal:f.kcal*q,p:f.p*q,c:f.c==null?null:f.c*q,f:f.f==null?null:f.f*q}],'fav');
});
