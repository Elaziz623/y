'use strict';
/* Y Fit — Y'nin alt uygulaması: veri, antrenman, kilo, plan, plan ayarları.
   Ortak araçlar (core.js): $, esc, user, db, route. Firestore: users/{uid}/apps/cutplan (+ alt koleksiyon ay/). */
/* ---------- Y Fit ---------- */
const FULL=[T('Pazar'),T('Pazartesi'),T('Salı'),T('Çarşamba'),T('Perşembe'),T('Cuma'),T('Cumartesi')];
const SHORT=[T('Paz'),T('Pzt'),T('Sal'),T('Çar'),T('Per'),T('Cum'),T('Cmt')];
const W={
 UA:{n:'Upper A',s:'Güç odaklı',x:[['Bench press',4,'5–6'],['Barbell row',4,'6–8'],['Overhead press',3,'6–8'],['Barfiks',3,'6–10'],['Triceps pushdown',3,'10–12'],['Barbell curl',3,'10–12']]},
 LA:{n:'Lower A',s:'Güç odaklı',x:[['Squat',4,'5–6'],['Romanian deadlift',3,'6–8'],['Leg press',3,'10–12'],['Leg curl',3,'10–12'],['Ayakta calf raise',4,'10–15'],['Plank',3,'45–60 sn']]},
 UB:{n:'Upper B',s:'Hacim odaklı',x:[['Incline dumbbell press',4,'8–10'],['Lat pulldown',4,'8–12'],['Seated cable row',3,'10–12'],['Lateral raise',4,'12–15'],['Face pull',3,'12–15'],['Dips / overhead triceps ext.',3,'10–12'],['Hammer curl',3,'10–12']]},
 LB:{n:'Lower B',s:'Hacim odaklı',x:[['Deadlift',3,'4–5'],['Bulgarian split squat',3,'8–10 / bacak'],['Leg extension',3,'12–15'],['Leg curl',3,'12–15'],['Oturarak calf raise',4,'12–15'],['Hanging leg raise',3,'10–15']]}
};
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>fmt(new Date());
const nf=n=>n.toLocaleString(YEREL,{minimumFractionDigits:1,maximumFractionDigits:1});
const dateFor=dow=>{const d=new Date();const cur=(d.getDay()+6)%7,tgt=(dow+6)%7;d.setDate(d.getDate()-cur+tgt);return fmt(d)};
const pretty=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(YEREL,{day:'numeric',month:'short',weekday:'short'})};
const blank=()=>({t:0,w:[],sets:{},kg:{},meals:{},body:{}});
/* Varsayılan (örnek) plan: kullanıcı ayarlardan kaydedince S.cfg kullanılır */
const DEF={goalLo:72,goalHi:74,kcalLo:2200,kcalHi:2400,protLo:150,protHi:170,lossLo:0.5,lossHi:0.7,
 days:{0:'',1:'',2:'UA',3:'LA',4:'',5:'UB',6:'LB'},times:{2:'16:00–17:15',3:'11:00–12:15',5:'11:00–12:15',6:''},
 meals:[[T('Kahvaltı'),T('3 yumurta, 2 dilim ekmek, 30 g peynir, domates-salatalık'),460,31],[T('Öğle'),T('Izgara tavuk (~150 g), salata, küçük porsiyon pilav'),650,50],[T('Ara öğün'),T('250 g süzme yoğurt, 1 muz'),250,26],[T('Akşam'),T('Izgara köfte, bol salata, yarım ekmek'),650,32],[T('Gece'),T('1 kutu ton balığı (suda), 1 dilim ekmek'),250,27]]};
/* Kalori, protein ve kilo hedefi kullanıcının mı: hesapladı ya da elle yazdı. Değilse DEF'teki sayılar onun hedefi gibi gösterilmez (hy: hedef yok);
   hedef gerektirmeyen yerler kilo koruma gibi davranır. */
const hedefVar=()=>{const c=S.cfg;return !!c&&(!!c.mode||['goalHi','kcalHi','protLo'].some(k=>typeof c[k]==='number'))};
const C=()=>{const c=S.cfg||{};return Object.assign({},DEF,hedefVar()?{}:{mode:'koru',hy:true},c,{days:Object.assign({},DEF.days,c.days||{}),times:Object.assign({},c.days?{}:DEF.times,c.times||{}),meals:Array.isArray(c.meals)?c.meals:DEF.meals})};
/* Kaydedilmiş antrenman listesi boş olabilir (kullanıcı hepsini sildiyse); örnek antrenmanlar sadece hiç liste yoksa kullanılır */
const WK=()=>(S.cfg&&S.cfg.workouts&&typeof S.cfg.workouts==='object'&&(S.cfg.saved||Object.keys(S.cfg.workouts).length))?S.cfg.workouts:W;
/* Hareketin yeri (cfg.workouts[id].x[i][3], isteğe bağlı): 's' salon, 'se' salon ya da ev, 'e' ev.
   Alan yoksa hareket kütüphanesinden (program.js EXL) tahmin edilir: ekipmansız yapılabilenler 'se', diğerleri 's'. */
const YER={s:T('Salon'),se:T('Salon ya da ev'),e:T('Ev')};
let yerEq=null;
const yerDef=n=>{
  if(!yerEq&&typeof EXL!=='undefined'){yerEq={};for(const e of Object.values(EXL).flat())yerEq[e[0].toLocaleLowerCase('tr')]=e[1]}
  const q=yerEq&&yerEq[String(n||'').trim().toLocaleLowerCase('tr')];return q&&q.includes('b')?'se':'s';
};
const yerOf=e=>YER[e[3]]?e[3]:yerDef(e[0]);
const yerTag=e=>{const y=yerOf(e);return `<span class="yer y-${y}">${YER[y]}</span>`};
const PLAN_OF=d=>{const id=C().days[d];return id&&WK()[id]?id:null};
/* Hazır hareket, antrenman ve odak adları planda Türkçe saklanır (kg, geçmiş ve benzer hareketler ada bağlı); ekranda uygulamanın diliyle görünür.
   adG: gösterilecek ad, adK: formda yazılandan saklanacak ad. Kullanıcının kendi yazdığı ad olduğu gibi kalır. */
let adTr=null,adGeri=null;
const adKur=()=>{
  if(adTr)return;adTr=new Map();adGeri=new Map();if(DIL==='tr'||typeof EXL==='undefined')return;
  const l=Object.values(EXL).flat().map(e=>e[0]).concat(Object.values(TPL).map(t=>t[0]),Object.values(PGOAL),Object.values(PEQ),Object.values(W).flatMap(w=>[w.n,w.s].concat(w.x.map(e=>e[0]))));
  for(const n of l){const c=T(n);adTr.set(n,c);if(!adGeri.has(c))adGeri.set(c,n)}
};
const adCev=(n,m)=>{n=String(n==null?'':n);return m.get(n)||n.split(' · ').map(p=>m.get(p)||p).join(' · ')};
const adG=n=>{adKur();return adCev(n,adTr)},adK=n=>{adKur();return adCev(n,adGeri)};
/* Tekrar alanı: "45–60 sn", "8–10 / bacak" */
const SN_RE=/saniye|(?:^|[\d\s(])(?:sn|s|sec|sek)(?!\p{L})/iu,rpG=r=>DIL==='tr'?r:String(r==null?'':r).replace(/\bsn\b/,T('sn')).replace(/\bdk\b/,T('dk')).replace(/\/ bacak\b/,'/ '+T('bacak'));
/* Formdan gelen birim planda Türkçe saklanır: "30–45 s" → "30–45 sn" */
const rpK=r=>DIL==='tr'?r:r.replace(/(\d\s*)(?:s|sec|sek)(?!\p{L})/iu,'$1sn').replace(new RegExp('(\\d\\s*)'+T('dk')+'(?!\\p{L})','iu'),'$1dk').replace('/ '+T('bacak'),'/ bacak');
for(const o of $('repLib').options)o.value=rpG(o.value);
const shortN=n=>{n=adG(n).replace(/ vücut| body|körper| tijelo| dio/gi,'').replace(/\s+/g,'');return n.length>8?n.slice(0,7)+'…':n};
const nk=n=>Number(n).toLocaleString(YEREL);
/* Hedef türü (cfg.mode, 1.18.0+, isteğe bağlı): 'cut' yağ verme (varsayılan, alan yoksa), 'koru' kilo koruma, 'bulk' kas kazanma.
   Yağ/karbonhidrat hedefleri (cfg.fatLo/fatHi, carbLo/carbHi, g/gün) ve kas kazanmada haftalık artış (cfg.gainLo/gainHi, kg) de isteğe bağlıdır. */
const MODE=c=>c.mode==='koru'||c.mode==='bulk'?c.mode:'cut';
const hasRange=(c,k)=>typeof c[k+'Lo']==='number'&&typeof c[k+'Hi']==='number'&&c[k+'Hi']>0;
/* Y Fit ekranı ve görünümleri (yönlendirme core.js route() → SUBS) */
const CUT_VIEWS=['bugun','kilo','menu','plan','ayarlar','program','hedef','hafta','gecmis'];
SUBS.push({screen:'cut',views:CUT_VIEWS,
  open(h){
    for(const a of document.querySelectorAll('#cut nav a'))a.classList.toggle('on',a.dataset.v===(h==='hafta'?'menu':h==='gecmis'?'bugun':h));
    if(h==='kilo'){requestAnimationFrame(drawChart);if(typeof fotoOpen==='function')fotoOpen()}
    if(h==='ayarlar')fillCfg();
    if(h==='menu'&&fPanel)katAc(()=>openPanel(''));
    if(h==='program')openProgram();
    if(h==='hedef')openHedef();
    if(h==='hafta')openHafta();
    if(h==='gecmis')openGecmis();
  },
  /* Ana menüdeki "Bugün" kartı: bugünün antrenmanı, beslenme, su, son tartı */
  bos:()=>cpBos(),
  today(){
    if(!cpHazir()||cpYok())return [];
    const t=today(),dow=new Date().getDay(),k=PLAN_OF(dow),rows=[];
    const plan=cpPlanVar();
    if(plan&&k){
      const w=WK()[k],done=S.sets[t]||{};let tot=0,ok=0;
      for(const [n,sc] of w.x){tot+=+sc||0;ok+=((done[n]||[]).slice(0,+sc||0)).filter(Boolean).length}
      rows.push({k:T('Antrenman'),v:T`${adG(w.n)} · ${ok} / ${tot} set`,go:'bugun',on:()=>{sel=dow;renderWorkout()}});
    }else if(plan){const n=nextW(dow);rows.push({k:T('Antrenman'),v:`${T`Dinlenme günü${n?` · ${T`sonraki ${n.lbl}`}`:''}`}`,go:'bugun',on:()=>{sel=dow;renderWorkout()}})}
    const c=C(),f=typeof sums==='function'?sums(dayLog(t)):null;
    if(f)rows.push({k:T('Beslenme'),v:T`${nk(Math.round(f.kcal))+(c.hy?'':' / '+nk(c.kcalHi))} kcal · ${nk(Math.round(f.p))} g protein`,go:'menu',on:()=>{fDate=null;renderAll()}});
    if(typeof SU_HEDEF==='function'){const ml=vnum(bodyOf(t).su)||0;rows.push({k:T('Su'),v:nf0(ml/1000)+' / '+nf0(SU_HEDEF()/1000)+' L',go:'menu',on:()=>{fDate=null;/* açık kalan ekleme paneli su kartını gizler */openPanel('');renderAll();
      /* Su kartı listenin altında: ekran açılınca oraya in (route başa kaydırdıktan sonra) */
      window.addEventListener('hashchange',()=>requestAnimationFrame(()=>$('suCard').scrollIntoView({block:'center'})),{once:true})}})}
    const L=sortedW(),lw=L[L.length-1];
    if(lw)rows.push({k:T('Kilo'),v:lw.d===t?T`${nf(lw.kg)} kg · bugün`:nf(lw.kg)+' kg · '+pretty(lw.d),go:'kilo'});
    else rows.push({k:T('Kilo'),v:T('Henüz tartı yok'),go:'kilo'});
    return rows;
  },
  start(uid){listen(uid)},
  /* Oturum kapanınca (ya da hesap silinirken) dinleme durur, eski kişinin verisi ekrandan ve bellekten silinir */
  stop(){if(unsub)unsub();unsub=null;ref=null;mref=null;cpWait(false);S=blank();renderAll()},
  /* Gün değişimi: "bugün"e bakan ekranlar yeni güne geçer; elle başka bir gün seçildiyse o seçim korunur */
  day(prev,d){
    const [y,m,dd]=prev.split('-').map(Number);
    if(sel===new Date(y,m-1,dd).getDay())sel=new Date().getDay();
    if(fDate===prev)fDate=null;
    if($('wDate').value===prev)$('wDate').value=d;
    $('todayLbl').textContent=new Date().toLocaleDateString(YEREL,{weekday:'long',day:'numeric',month:'long'});
    renderAll();
  }
});
let S=blank(),sel=new Date().getDay(),ref=null,unsub=null,mref=null;
let wNew=null; /* Az önce girilen tartı yeni en düşük/en yüksekse o günün tarihi (Vücut'tan çıkınca silinir) */
const st=t=>{$('saveSt').textContent=t};

/* ---------- Kayıt biçimi (v2) ----------
   Ana belge  users/{uid}/apps/cutplan : {v:2, t, cfg:"json", foods:"json", kg:"json", w:{gün:kg}, data:"ayna", hplan?:"json"}
   hplan (isteğe bağlı): yapay zekâ ile hazırlanan haftalık yemek planı ve market listesi (bkz. hafta.js).
   Ay belgesi users/{uid}/apps/cutplan/ay/{YYYY-AA} : {t, log:{gün:"json"}, sets:{gün:"json"}, meals:{gün:"json"}, body?:{gün:"json"}}
   body (1.28+, isteğe bağlı): o günün su/uyku/ölçüleri {su?:ml, uy?:saat, uk?:1–5 uyku kalitesi, bel?, gog?, kol?:cm} (bkz. vucut.js)
   ve (1.31+) ag?:{hareket:kg}: o gün seti işaretlenen hareketlerin kg'ı (Geçen sefer / Rekor, bkz. agSync).
   Eski uygulamalar ve köprü body'yi okumaz; merge ile yazdıkları için silmezler de.
   Kaydederken sadece değişen parçalar merge ile yazılır: iki cihaz farklı parçaları değiştirirse ikisi de kalır,
   büyüyen günlük veri aylara bölündüğü için hiçbir belge 1 MB sınırına yaklaşmaz.
   "data": eski sürümler için ayna (ayarlar, yemeklerim, kilo); yeni sürüm okumaz. v:2 yoksa belge eski biçimdedir
   (tek JSON metni) ve ilk fırsatta yeni biçime çevrilir. Köprü (y-data/bridge/cutplan.js) aynı kuralları uygular. */
const DAYK=['log','sets','meals','body'],ISO=/^\d{4}-\d{2}-\d{2}$/;
const jp=x=>{try{return JSON.parse(x)}catch(e){return null}};
const cpLegacy=m=>!!m&&m.v!==2&&typeof m.data==='string';
/* S → düz parça listesi {anahtar: değer}; karşılaştırma için */
function cpFlat(s){
  const f={};
  if(s.cfg)f.cfg=JSON.stringify(s.cfg);
  if(Array.isArray(s.foods))f.foods=JSON.stringify(s.foods);
  if(s.kg&&Object.keys(s.kg).length)f.kg=JSON.stringify(s.kg);
  if(s.hplan&&typeof s.hplan==='object')f.hplan=JSON.stringify(s.hplan);
  for(const p of s.w||[])if(ISO.test(p.d)&&typeof p.kg==='number')f['w/'+p.d]=p.kg;
  for(const k of DAYK)for(const [d,v] of Object.entries(s[k]||{}))if(v!=null&&ISO.test(d))f[k+'/'+d]=JSON.stringify(v);
  return f;
}
/* Ana belge + ay belgeleri → S. Eski biçimdeki ana belge ile ay belgeleri birlikte varsa (eski bir uygulama
   ana belgeyi baştan yazdıysa) ikisi birleştirilir: yemek kayıtları id'ye göre, setler hareket hareket. */
function cpJoin(main,months){
  let s=blank();
  if(cpLegacy(main)){const o=jp(main.data);if(o&&typeof o==='object')s=Object.assign(blank(),o)}
  else if(main){
    s.t=main.t||0;
    const c=jp(main.cfg),fo=jp(main.foods),k=jp(main.kg);
    if(c&&typeof c==='object')s.cfg=c;
    if(Array.isArray(fo))s.foods=fo;
    if(k&&typeof k==='object')s.kg=k;
    const hp=jp(main.hplan);if(hp&&typeof hp==='object')s.hplan=hp;
    s.w=Object.entries(main.w||{}).filter(([,kg])=>typeof kg==='number').map(([d,kg])=>({d,kg})).sort((a,b)=>a.d<b.d?-1:1);
  }
  for(const m of months||[]){
    s.t=Math.max(s.t||0,m.t||0);
    for(const k of DAYK)for(const [d,x] of Object.entries(m[k]||{})){
      const v=jp(x);if(v==null)continue;
      s[k]=s[k]||{};const cur=s[k][d];
      if(cur==null)s[k][d]=v;
      else if(k==='log'&&Array.isArray(cur)&&Array.isArray(v)){const ids=new Set(cur.map(e=>e&&e.id));s[k][d]=v.filter(e=>e&&!ids.has(e.id)).concat(cur).sort((a,b)=>(a.t||0)-(b.t||0))}
      else if((k==='sets'||k==='body')&&typeof cur==='object'&&typeof v==='object')s[k][d]=Object.assign({},v,cur);
    }
  }
  return s;
}
const cpMirror=s=>{const o={t:s.t,w:s.w||[],sets:{},kg:s.kg||{},meals:{},log:{}};if(s.cfg)o.cfg=s.cfg;if(Array.isArray(s.foods))o.foods=s.foods;return JSON.stringify(o)};
/* İki düz liste arasındaki farkı yazılacak belgelere çevirir. DEL: alan silme işareti (FieldValue.delete()). */
function cpWrites(a,b,s,DEL){
  const main={},mon={};let mc=false;
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
    if(a[key]===b[key])continue;
    const val=key in b?b[key]:DEL,i=key.indexOf('/');
    if(i<0){main[key]=val;mc=true;continue}
    const k=key.slice(0,i),d=key.slice(i+1);
    if(k==='w'){(main.w=main.w||{})[d]=val;mc=true;continue}
    const id=d.slice(0,7),m=mon[id]=mon[id]||{t:s.t};
    (m[k]=m[k]||{})[d]=val;
  }
  if(mc)Object.assign(main,{v:2,t:s.t,data:cpMirror(s)});
  return {main:mc?main:null,mon};
}
/* Eski biçimden tam geçiş: ana belge baştan (merge'siz) yazılır, tüm günler aylara eklenir.
   1.9.0–1.35 eski JSON metninin bir kopyasını "eski" alanında tutuyordu; artık tutulmaz (yedeklerde var)
   ve belgede kalmışsa açılışta bir kez silinir (bkz. listen). */
function cpFull(s){
  const w=cpWrites({},cpFlat(s),s,null);
  w.main=Object.assign({w:{}},w.main||{},{v:2,t:s.t,data:cpMirror(s)});
  w.full=true;return w;
}
async function cutRead(r){
  const [m,q]=await Promise.all([r.get(),r.collection('ay').get()]);
  const mons=[];q.forEach(d=>mons.push(d.data()));
  return m.exists||mons.length?cpJoin(m.exists?m.data():null,mons):null;
}

const cpSame=(a,b)=>{const ka=Object.keys(a);if(ka.length!==Object.keys(b).length)return false;for(const k of ka)if(a[k]!==b[k])return false;return true};
/* Y Fit verisi yüklendi mi */
const cpHazir=()=>!!ref&&cpMain!==undefined&&cpMon!==undefined;
/* En az bir seti işaretli gün var mı (yanlışlıkla dokunup geri alınan set sayılmaz) */
const cpSetVar=()=>Object.values(S.sets||{}).some(d=>Object.values(d||{}).some(a=>Array.isArray(a)&&a.some(Boolean)));
/* Y Fit'te hiç kayıt ya da ayar yok */
const cpYok=()=>cpHazir()&&!S.cfg&&!S.hplan&&!(S.w||[]).length&&!(S.foods||[]).length&&!cpSetVar()&&!['log','kg','meals','body'].some(k=>Object.keys(S[k]||{}).length);
/* Yeni kullanıcı: kayıt yok ve sunucu bunu bu oturumda onayladı (cpSrv). Çevrimdışı boş önbellek yetmez. */
let cpSrv=false;
const cpBos=()=>cpSrv&&cpYok();
/* Hedefi gerçekten yok mu: çevrimdışı boş kopyada bilinmez, hedefi olana "hesapla" denmez ve ayarının üstüne yazılmaz */
const cpHedefSor=()=>cpHazir()&&(cpSrv||!!cpMain)&&!hedefVar();
/* Program kullanıcının mı: kaydetti ya da set işaretledi. Değilse örnek plan ana menüde ve takvimde onun planı gibi görünmez. */
const cpPlanVar=()=>!!(S.cfg&&S.cfg.saved)||cpSetVar();
let cpMain,cpMon,cpBase={},cpMeta={main:{},mon:{}},cpFail=false;
/* Kayıt durumu: bekleyen yazma ve internet durumuna göre. Çevrimdışıyken başlık yanında her zaman görünür. */
function stNow(){
  if(!ref)return;
  if(cpMain===undefined||cpMon===undefined){st(navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…'));return}
  const pend=cpMeta.main.hasPendingWrites||cpMeta.mon.hasPendingWrites;
  /* Sunucu yazmayı reddettiyse (değişiklik geri alınır) bir sonraki başarılı kayda kadar uyarı kalır */
  if(cpFail)st(T('Kaydedilemedi'));
  else if(!navigator.onLine)st(pend?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı'));
  else st(pend?T('Kaydediliyor…'):T('Kaydedildi'));
  $('saveSt').classList.toggle('off',!navigator.onLine);
}
function cpSend(w){
  const b=db.batch();
  if(w.main){if(w.full)b.set(ref,w.main);else b.set(ref,w.main,{merge:true})}
  for(const [id,o] of Object.entries(w.mon))b.set(mref.doc(id),o,{merge:true});
  return b.commit();
}
/* Veri yüklenene kadar ekran dokunuşa kapalı (cpwait); yüklenmeden yapılan değişiklik kaybolurdu. */
const cpWait=on=>document.body.classList.toggle('cpwait',on);
function save(){
  if(ref&&(cpMain===undefined||cpMon===undefined)){st(T('Yükleniyor…'));return}
  S.t=Date.now();renderAll();cpYaz();
}
/* Değişenleri gönder; ekranı çizmez */
function cpYaz(){
  if(!ref||cpMain===undefined||cpMon===undefined)return;
  const next=cpFlat(S);
  const w=cpLegacy(cpMain)?cpFull(S):cpWrites(cpBase,next,S,firebase.firestore.FieldValue.delete());
  cpBase=next;
  if(!w.main&&!Object.keys(w.mon).length)return;
  st(navigator.onLine?T('Kaydediliyor…'):T('Çevrimdışı · sonra gönderilecek'));
  cpSend(w).then(()=>{if(cpFail){cpFail=false;stNow()}},()=>{cpFail=true;stNow()});
}
function listen(uid){
  if(unsub)unsub();
  ref=db.collection('users').doc(uid).collection('apps').doc('cutplan');mref=ref.collection('ay');
  cpMain=undefined;cpMon=undefined;cpBase={};cpFail=false;cpSrv=false;cpWait(true);
  let srvMain=false,srvMon=false,lsDone=false,migrating=false,drawn=false,cleaned=false;
  const upd=()=>{
    if(cpMain===undefined||cpMon===undefined)return;
    cpWait(false);
    /* Kendi yazmamızın yankısı ya da sadece "gönderildi" bilgisi (metadata) geldiyse veri değişmemiştir:
       ekranlar yeniden çizilmez (telefonda her dokunuşta 4–5 kez çizim yerine 1; yazılan kg ve odak kaybolmaz). */
    const nS=cpJoin(cpMain,Object.values(cpMon)),nb=cpFlat(nS),same=drawn&&cpSame(cpBase,nb);
    if(same)S.t=Math.max(S.t||0,nS.t||0);else S=nS;
    cpBase=nb;
    const both=srvMain&&srvMon,ilk=both&&!lsDone;
    if(ilk){
      lsDone=true;cpSrv=true;
      /* Eski sürümden (bu cihazda kalan) kayıtları bir kez taşı */
      if(cpMain===null&&!Object.keys(cpMon).length){
        try{const old=JSON.parse(localStorage.getItem('cutplan-v1')||'null');if(old&&old.t&&!localStorage.getItem('y-migrated')){localStorage.setItem('y-migrated','1');S=Object.assign(blank(),old);save();return}}catch(e){}
      }
    }
    if(both&&cpLegacy(cpMain)&&!migrating){
      migrating=true;
      cpSend(cpFull(S)).catch(()=>{}).then(()=>{migrating=false});
    }
    /* Geçişten kalan eski kopya: sunucudaki belgede hâlâ varsa bir kez silinir */
    if(both&&cpMain&&!cpLegacy(cpMain)&&'eski' in cpMain&&!cleaned){
      cleaned=true;
      ref.set({eski:firebase.firestore.FieldValue.delete()},{merge:true}).catch(()=>{cleaned=false});
    }
    stNow();
    if(same){if(ilk){homeToday();if(!hedefVar())renderAll()}return}
    const ilkCizim=!drawn;drawn=true;renderAll();
    /* Ayarlar veri gelmeden açıldıysa (ekran o sırada dokunuşa kapalı) form şimdi kullanıcının verisiyle dolar */
    if(ilkCizim&&location.hash==='#ayarlar')fillCfg();
  };
  const err=()=>st(T('Veriler okunamadı'));
  const u1=ref.onSnapshot({includeMetadataChanges:true},snap=>{
    cpMain=snap.exists?snap.data():null;cpMeta.main=snap.metadata;if(!snap.metadata.fromCache)srvMain=true;upd();
  },err);
  const u2=mref.onSnapshot({includeMetadataChanges:true},qs=>{
    const m={};qs.forEach(d=>{m[d.id]=d.data()});cpMon=m;cpMeta.mon=qs.metadata;if(!qs.metadata.fromCache)srvMon=true;upd();
  },err);
  unsub=()=>{u1();u2()};
}

function renderDays(){
  const order=[1,2,3,4,5,6,0];
  $('days').innerHTML=order.map(d=>{const ok=dayDone(d);return `<button data-d="${d}" class="${d===sel?'sel':''} ${PLAN_OF(d)?'tr':''}${ok?' ok':''}" aria-pressed="${d===sel}"${ok?` aria-label="${T`${FULL[d]}, antrenman bitti`}"`:''}>${SHORT[d]}<small>${ok?'✓':PLAN_OF(d)?esc(shortN(WK()[PLAN_OF(d)].n)):T('Dinlen')}</small></button>`}).join('');
}
/* Bu haftanın o günündeki antrenmanın tüm setleri işaretli mi (gün çipinde ✓; sadece gösterim) */
function dayDone(d){
  const w=WK()[PLAN_OF(d)];if(!w||!Array.isArray(w.x)||!w.x.length)return false;
  const done=(S.sets||{})[dateFor(d)]||{};
  return w.x.every(([n,s])=>{const a=done[n]||[];for(let j=0;j<s;j++)if(!a[j])return false;return true});
}
/* Tahmini süre: kalan set başına ~45 sn iş + dinlenme (sayaç kapalıysa 90 sn), 5 dk'ya yuvarlanır. Sadece gösterim. */
function wDur(left,ok){
  if(left<=0)return '';
  const m=Math.max(5,Math.round(left*(45+(REST()||90))/300)*5);
  return ' · '+(ok?T`kalan ~${m} dk`:T`yaklaşık ${m} dk`);
}
/* Dinlenme gününden sonraki ilk antrenman (1–7 gün sonra). Etiket bugüne göre: bugün / yarın / gün adı.
   Aynı haftadaysa (Pazartesi–Pazar) dokununca o güne geçilebilir. Sadece gösterim. */
function nextW(d){
  const base=new Date(dateFor(d)+'T12:00:00');
  for(let i=1;i<=7;i++){
    const nd=(d+i)%7,k=PLAN_OF(nd),w=k&&WK()[k];if(!w)continue;
    const x=new Date(base);x.setDate(x.getDate()+i);const ds=fmt(x),t=new Date();t.setHours(12,0,0,0);
    const diff=Math.round((x-t)/864e5);
    return {d:nd,w,tm:C().times[nd]||'',same:dateFor(nd)===ds,lbl:diff===0?T('bugün'):diff===1?T('yarın'):(i===7?T`gelecek ${FULL[nd]}`:FULL[nd])};
  }
  return null;
}
const nextLine=n=>n.lbl+' · '+adG(n.w.n)+(n.tm?' · '+n.tm:'');
/* Ekran kısa kalsın: sadece sıradaki hareketin (ilk bitmeyen) ve başlanmış olanların setleri açık gelir, gerisi tek satırdır; dokununca açılır.
   Hareket bitince sıradaki kendiliğinden açılır (exIlk: en son açılan sıradaki); kutudan çıkınca bittiyse biraz sonra (exZam). Kullanıcının açtığı
   kart kendiliğinden kapanmaz. Biten hareketin satırında yapılan kg ve tekrar yazar. exKis: kapalı hareketlerin adları (exBil: en son çizilenler). Yeni biten kart açık kalır ki tekrar düzeltilebilsin;
   başka harekette sete basınca kapanır (exKapat). Kutudan çıkınca kapanmaz: kart o an kayarsa basılan düğme parmağın altından kaçar.
   exDok: kullanıcı listeye dokundu mu; dokunana kadar (ör. veri sonradan gelince) açık/kapalı baştan hesaplanır. */
let exKis=new Set(),exBil=new Set(),exDok=false,exGun='',exTut=-1,exIlk='',exZam=null;
const exAd=i=>WK()[PLAN_OF(sel)].x[i][0];
const exKapat=i=>{$('exList').querySelectorAll('.card.ex').forEach((c,j)=>{if(c.classList.contains('exok'))exKis.add(exAd(j))});exKis.delete(exAd(i));exTut=i};
function exOzet(date,n,c){
  const kg=(((S.body||{})[date]||{}).ag||{})[n],rp=rpOf(date,n).filter(Boolean).join(', ');
  return `<span class="num">${esc([typeof kg==='number'?agKg(kg):'',rp?rp+' '+c.querySelector('.rpl').textContent:''].filter(Boolean).join(' × ')||T('Bitti'))}</span>${c.querySelector('.agl .pr')?`<span class="pr">${T('Yeni rekor!')}</span>`:''}`;
}
function renderWorkout(){
  renderDays();
  const k=PLAN_OF(sel),date=dateFor(sel);$('sample').style.display=(S.cfg&&S.cfg.saved)?'none':'block';
  $('dayName').textContent=FULL[sel]+(sel===new Date().getDay()?' '+T('· bugün'):'');
  if(typeof tkWorkout==='function')tkWorkout(date);
  if(!k){
    $('wName').textContent=T('Dinlenme');$('wTime').textContent='';$('prog').textContent='';$('barI').style.width='0';$('wDone').hidden=true;
    $('exList').dataset.key='';$('exList').innerHTML=`<div class="card rest"><h2>${sel===new Date().getDay()?T('Bugün dinlen'):T('Dinlenme günü')}</h2><p class="mute" style="margin:0">${MODE(C())==='cut'?T('Dinlenme günü. 8–10 bin adım at.'):T('Dinlenme günü. 7–10 bin adım at.')}</p>${(n=>!n?'':n.same?`<button class="ghost nextw" data-nw="${n.d}">${T`Sonraki antrenman: ${esc(nextLine(n))}`}</button>`:`<p class="mute nextw">${T`Sonraki antrenman: ${esc(nextLine(n))}`}</p>`)(nextW(sel))}</div>`;
    return;
  }
  const w=WK()[k];const done=(S.sets[date]||{});
  if(exGun!==k+date){exGun=k+date;exDok=false;exTut=-1}
  /* Üstteki kart kapanınca dokunulan kart (exTut) yerinden oynamasın: kaydırma aradaki fark kadar düzeltilir */
  const tut=()=>exTut>=0&&location.hash==='#bugun'?$('exList').querySelectorAll('.card.ex')[exTut]:null,tc=tut(),ty=tc?tc.getBoundingClientRect().top:0;
  $('wName').textContent=adG(w.n);$('wTime').innerHTML=esc(adG(w.s))+'<br><span class="num">'+esc(C().times[sel]||T('Saat ayarlanmadı'))+'</span>';
  let tot=0,ok=0;
  /* Aynı antrenman ve gün zaten ekrandaysa liste yeniden çizilmez, sadece güncellenir:
     böylece yazılmakta olan kg silinmez ve kg yazdıktan hemen sonra basılan set butonu kaybolmaz. */
  const key=JSON.stringify([k,date,w.x,w.x.map(e=>[ntOf(e[0]),restOf(e[0])]),REST()]),L=$('exList');
  if(L.dataset.key===key){
    for(const b of L.querySelectorAll('button[data-ex]')){
      const n=w.x[+b.dataset.ex][0],on=!!(done[n]||[])[+b.dataset.s];
      tot++;if(on)ok++;b.classList.toggle('done',on);b.setAttribute('aria-pressed',on);
    }
    for(const i of L.querySelectorAll('input[data-kg]')){
      if(i===document.activeElement)continue;
      const n=w.x[+i.dataset.kg][0],kv=S.kg[n]!=null?String(S.kg[n]):'';if(i.value!==kv)i.value=kv;
    }
    const hp=rpHist(date);
    for(const i of L.querySelectorAll('input[data-rp]')){
      const y=w.x[+i.dataset.rp],ph=String(rpPrev(hp,y[0],+i.dataset.s)||rpHint(y[2]));if(i.placeholder!==ph)i.placeholder=ph;
      if(i===document.activeElement)continue;
      const v=rpOf(date,y[0])[+i.dataset.s],x=v>0?String(v):'';if(i.value!==x)i.value=x;
    }
    for(const p of L.querySelectorAll('[data-pl]')){
      const inp=L.querySelector(`input[data-kg="${p.dataset.pl}"]`);if(inp===document.activeElement)continue;
      const x=plLine(w.x[+p.dataset.pl][0],S.kg[w.x[+p.dataset.pl][0]]);if(p.textContent!==x)p.textContent=x;
    }
    for(const d of L.querySelectorAll('[data-wu]')){
      const inp=L.querySelector(`input[data-kg="${d.dataset.wu}"]`);if(inp===document.activeElement)continue;
      wuSet(d,S.kg[w.x[+d.dataset.wu][0]]);
    }
    const h=agHist(date);
    for(const p of L.querySelectorAll('[data-ag]')){const x=agLine(h,w.x[+p.dataset.ag][0],date,w.x[+p.dataset.ag]);if(p.innerHTML!==x)p.innerHTML=x}
  }else{
  const h=agHist(date),hp=rpHist(date);
  L.dataset.key=key;
  L.innerHTML=w.x.map(([n,s,r],i)=>{
    const a=done[n]||[],rp=rpOf(date,n);tot+=s;
    let b='';for(let j=0;j<s;j++){if(a[j])ok++;b+=`<div class="st"><button type="button" class="${a[j]?'done':''}" data-ex="${i}" data-s="${j}" aria-label="${T`${esc(adG(n))} set ${j+1}`}" aria-pressed="${!!a[j]}">${j+1}</button>${rpInput(i,n,j,r,rp[j],rpPrev(hp,n,j))}</div>`}
    const kv=S.kg[n]!=null?S.kg[n]:'';
    const rx=restOf(n),nt=ntOf(n),op=(swOk(w,n)?`<button class="lk exsw" type="button" data-sw="${i}" aria-expanded="false" aria-label="${T`${esc(adG(n))}: benzeriyle değiştir`}">${T('Değiştir')}</button>`:'')
      +`<button class="lk exsw" type="button" data-nt="${i}" aria-expanded="false" aria-label="${T`${esc(adG(n))}: not`}">${T('Not')}</button>`
      +`<button class="lk exsw" type="button" data-rx="${i}" aria-expanded="false" aria-label="${T`${esc(adG(n))}: dinlenme süresi`}">${T('Dinlenme')}</button>`;
    return `<div class="card ex"><div class="exh"><div class="exn"><h3>${esc(adG(n))}</h3><p class="exm"><span class="num">${s} × ${esc(rpG(r))}</span>${yerTag(w.x[i])}${rx!=null?`<span class="exrx">${rx?T`${esc(restLbl(rx))} dinlenme`:T('Dinlenme kapalı')}</span>`:''}</p></div><button class="lk exop" type="button" data-op="${i}" aria-expanded="false" aria-label="${T`${esc(adG(n))}: seçenekler`}"><i></i></button><button class="round exk" type="button" data-exk="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div><p class="exs" data-exs></p>`
      +`<div class="exo" data-opp="${i}" hidden>${op}</div><div class="swp" data-swp="${i}" hidden></div>${nt?`<p class="exnt">${esc(nt)}</p>`:''}<div class="ntp" data-ntp="${i}" hidden><input class="fin" type="text" maxlength="${NT_MAX}" autocomplete="off" value="${esc(nt)}" placeholder="${T('Örn. koltuk 4. delik, dar tutuş')}" aria-label="${T`${esc(adG(n))} notu`}"><button class="btn" type="button" data-ntsv="${i}">${T('Kaydet')}</button></div>${rxHtml(i,n)}`
      +`<div class="exr"><div class="exl"><label class="kg"><input type="text" inputmode="decimal" autocomplete="off" data-kg="${i}" value="${esc(kv)}" aria-label="${esc(adG(n))} kg">kg</label><span class="rpl">${SN_RE.test(r)?T('sn'):T('tekrar')}</span></div><div class="sets">${b}</div></div>${PL_BAR(n)?`<p class="plk" data-pl="${i}">${esc(plLine(n,S.kg[n]))}</p>${wuHtml(i,S.kg[n])}`:''}<p class="agl" data-ag="${i}">${agLine(h,n,date,w.x[i])}</p></div>`;
  }).join('');
  }
  /* Bütün setleri biten hareketin kartı işaretlenir (kenarlık ve ✓): kalanlar bir bakışta görünür. Sadece gösterim. */
  const yap=w.x.map(x=>{const a=done[x[0]]||[];let k=0;for(let j=0;j<x[1];j++)if(a[j])k++;return k}),bit=i=>w.x[i][1]>0&&yap[i]>=w.x[i][1],ilk=w.x.findIndex((x,i)=>!bit(i)),ilkAd=ilk<0?'':w.x[ilk][0];
  /* Program değişti (birden çok yeni hareket): baştan hesaplanır; tek yeni hareket (Değiştir, ad düzeltme) açık kalır */
  if(w.x.filter(x=>!exBil.has(x[0])).length>1)exDok=false;
  exBil=new Set(w.x.map(x=>x[0]));
  if(!exDok){exKis=new Set(w.x.filter((x,i)=>bit(i)||!yap[i]&&i!==ilk).map(x=>x[0]));exIlk=ilkAd}
  else if(ilkAd!==exIlk){
    clearTimeout(exZam);
    if(exTut>=0||ilk<0){exKis.delete(ilkAd);exIlk=ilkAd}
    else exZam=setTimeout(()=>{ /* odaktaki kart yerinden oynamasın */
      const o=document.activeElement&&document.activeElement.closest('.card.ex');exTut=Math.max(0,[...$('exList').querySelectorAll('.card.ex')].indexOf(o));renderWorkout();
    },400);
  }
  L.querySelectorAll('.card.ex').forEach((c,i)=>{
    const x=w.x[i];if(!x)return;
    const on=bit(i),vardi=c.classList.contains('exok');if(vardi!==on)c.classList.toggle('exok',on);
    if(exDok&&vardi&&!on)exKis.delete(x[0]); /* set geri alındı */
    const kis=exKis.has(x[0]),t=c.querySelector('[data-exk]');c.classList.toggle('exkis',kis);
    t.setAttribute('aria-expanded',String(!kis));t.setAttribute('aria-label',adG(x[0])+': '+(kis?T('setleri göster'):T('setleri gizle')));
    if(on)c.querySelector('[data-exs]').innerHTML=exOzet(date,x[0],c);
  });
  if(tc){const c=tut(),d=c?c.getBoundingClientRect().top-ty:0;if(Math.abs(d)>1)window.scrollBy(0,d)}
  exTut=-1;
  $('prog').textContent=T`${ok} / ${tot} set tamamlandı${wDur(tot-ok,ok)}`;
  wDoneRender(w,date,tot>0&&ok===tot);
  $('barI').style.width=(tot?ok/tot*100:0)+'%';
}
$('days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel=+b.dataset.d;renderWorkout()});
$('exList').addEventListener('click',e=>{
  const nw=e.target.closest('button[data-nw]');if(nw){sel=+nw.dataset.nw;renderWorkout();return}
  const b=e.target.closest('button[data-ex]');if(!b)return;
  const w=WK()[PLAN_OF(sel)],date=dateFor(sel),n=w.x[+b.dataset.ex][0],j=+b.dataset.s;
  /* Tekrarı yazıp hemen set düğmesine basınca: kutudan çıkarken set zaten işaretlendi, bu dokunuş onu geri almasın */
  if(rpTick&&rpTick.k===rpKey(date,n,j)&&Date.now()-rpTick.t<700){rpTick=null;exDok=true;exKapat(+b.dataset.ex);renderWorkout();if(sel===new Date().getDay())restStart(n);return}
  exDok=true;exKapat(+b.dataset.ex);S.sets[date]=S.sets[date]||{};const a=S.sets[date][n]=S.sets[date][n]||[];a[j]=!a[j];
  if(a[j]&&date===today())wtMark(date);
  /* İşaretlenen setin tekrarı boşsa geçen seferki yazılır; işaret kalkınca, kendiliğinden yazıldıysa silinir.
     Kutu odaktaysa renderWorkout ona dokunmaz, o yüzden değeri burada da yazılır. */
  const rk=rpKey(date,n,j),box=$('exList').querySelector(`input[data-rp="${b.dataset.ex}"][data-s="${j}"]`);
  if(a[j]&&!rpOf(date,n)[j]){
    const el=rpNum(box.value),pv=el?0:rpPrev(rpHist(date),n,j);
    if(el||pv){rpSet(date,n,j,el||pv);box.value=String(el||pv);if(pv)rpAuto.add(rk)}
  }else if(!a[j]&&rpAuto.delete(rk)){rpSet(date,n,j,0);box.value=''}
  agSync(date,n);save();
  if(a[j]&&sel===new Date().getDay())restStart(n);
});
/* Kartı aç / kapat: kapalı ya da biten kartta başlığın her yeri, setleri açık bitmemiş kartta sadece ok (yanlışlıkla kapanmasın) */
$('exList').addEventListener('click',e=>{
  const b=e.target.closest('.card.ex .exh');if(!b||e.target.closest('[data-op]'))return;
  if(!b.closest('.exok,.exkis')&&!e.target.closest('[data-exk]'))return;
  const i=+b.querySelector('[data-exk]').dataset.exk,n=exAd(i);exTut=i;if(!exKis.delete(n))exKis.add(n);renderWorkout();
});
$('exList').addEventListener('click',e=>{if(e.target.closest('.card.ex'))exDok=true},true);
$('exList').addEventListener('focusin',e=>{if(e.target.closest('input'))exDok=true});
window.addEventListener('hashchange',()=>{if(location.hash==='#bugun'&&exDok&&navYon>=0){exDok=false;renderWorkout()}});
/* Kartın "⋯" düğmesi: Değiştir / Not / Dinlenme satırını açar; kapanınca açık kalan paneller de kapanır. */
$('exList').addEventListener('click',e=>{
  const b=e.target.closest('button[data-op]');if(!b)return;
  const c=b.closest('.card.ex'),p=c.querySelector('[data-opp]'),on=p.hidden;
  p.hidden=!on;b.setAttribute('aria-expanded',String(on));if(on)return;
  c.querySelectorAll('.swp,.ntp,.rxp').forEach(x=>{x.hidden=true});
  p.querySelectorAll('button').forEach(x=>x.setAttribute('aria-expanded','false'));
});
/* Hareket notu (cfg.notes, isteğe bağlı): {hareket adı: metin (tek satır, ≤200)}. kg gibi hareket adına bağlı, bütün antrenmanlarda aynı.
   Antrenman kartında başlığın altında görünür; "Not" ile yazılır, boş kaydedilince silinir. Plan ayarlarında ad değişince taşınır (renameHistory). */
const NT_MAX=200;
const ntOf=n=>{const o=S.cfg&&S.cfg.notes,v=o&&typeof o==='object'?o[n]:null;return typeof v==='string'?v:''};
/* cfg içindeki hareket adı → değer haritasına (notes, restEx) yaz; v null/'' ise o hareketi siler, harita boşalırsa alan silinir */
function cfgExSet(f,n,v){
  const c=Object.assign({},S.cfg||{}),o=Object.assign({},c[f]&&typeof c[f]==='object'?c[f]:{});
  if(v===null||v==='')delete o[n];else o[n]=v;
  if(Object.keys(o).length)c[f]=o;else delete c[f];
  S.cfg=c;save();
}
function ntSet(n,v){
  v=String(v||'').replace(/\s+/g,' ').trim().slice(0,NT_MAX);if(v===ntOf(n))return;
  cfgExSet('notes',n,v);
}
$('exList').addEventListener('click',e=>{
  const b=e.target.closest('button[data-rx]');
  if(b){
    const p=$('exList').querySelector(`[data-rxp="${b.dataset.rx}"]`);if(!p)return;
    p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));return;
  }
  const c=e.target.closest('button[data-rxv]');if(!c)return;
  const w=WK()[PLAN_OF(sel)],i=+c.closest('[data-rxp]').dataset.rxp;if(!w||!w.x[i])return;
  const n=w.x[i][0],v=c.dataset.rxv===''?null:+c.dataset.rxv;
  if(v===restOf(n))return;
  cfgExSet('restEx',n,v);
});
const rxHtml=(i,n)=>{const cur=restOf(n);return `<div class="rxp" data-rxp="${i}" hidden><p class="mute fsm">${T('Bu harekette setten sonra dinlenme. Varsayılan, Plan ayarlarındaki süre.')}</p><div class="swl">${[['',T`Varsayılan (${restLbl(REST())})`],...REX.map(v=>[String(v),restLbl(v)])].map(([v,l])=>{const on=v===''?cur==null:cur===+v;return `<button class="ghost${on?' on':''}" type="button" data-rxv="${v}" aria-pressed="${on}">${esc(l)}</button>`}).join('')}</div></div>`};
$('exList').addEventListener('click',e=>{
  const b=e.target.closest('button[data-nt]');
  if(b){
    const p=$('exList').querySelector(`[data-ntp="${b.dataset.nt}"]`);if(!p)return;
    p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));
    if(!p.hidden){const i=p.querySelector('input');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
    return;
  }
  const sv=e.target.closest('button[data-ntsv]');if(!sv)return;
  const w=WK()[PLAN_OF(sel)];if(!w)return;
  ntSet(w.x[+sv.dataset.ntsv][0],sv.parentElement.querySelector('input').value);
  const p=sv.closest('[data-ntp]');if(p&&p.isConnected){p.hidden=true;const t=$('exList').querySelector(`button[data-nt="${sv.dataset.ntsv}"]`);if(t)t.setAttribute('aria-expanded','false')}
});
$('exList').addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;const p=e.target.closest('[data-ntp]');if(!p)return;
  e.preventDefault();p.querySelector('button[data-ntsv]').click();
});
/* Antrenmanda hareketi benzeriyle değiştir (alet doluysa, yapamıyorsan): benzerler program.js swapAlts'tan.
   Sadece kaydedilmiş planda; plandaki hareketin adı değişir (cfg.workouts, mevcut alan), set ve tekrar aynı kalır,
   elle seçilmiş yer silinir (yeni hareketin varsayılanı kullanılır). Geçmiş ve kg'lar hareket adına bağlı kalır. Geri alınabilir. */
const swOk=(w,n)=>!!(S.cfg&&S.cfg.saved)&&swapAlts(n,w.x.map(e=>e[0])).length>0;
function swapEx(id,i,to){
  const old=S.cfg;if(!old||!old.saved||!old.workouts)return;
  const w=old.workouts[id];if(!w||!w.x[i])return;
  const from=w.x[i][0],x=w.x.map((e,j)=>j===i?[to,e[1],e[2]]:e);
  S.cfg=Object.assign({},old,{workouts:Object.assign({},old.workouts,{[id]:Object.assign({},w,{x})})});
  save();
  undoBar(T`${adG(from)} yerine ${adG(to)}. Planın güncellendi.`,()=>{S.cfg=old;save()});
}
$('exList').addEventListener('click',e=>{
  const sw=e.target.closest('button[data-sw]');
  if(sw){
    const p=$('exList').querySelector(`[data-swp="${sw.dataset.sw}"]`),w=WK()[PLAN_OF(sel)];if(!p||!w)return;
    const on=p.hidden;
    if(on){
      const alts=swapAlts(w.x[+sw.dataset.sw][0],w.x.map(x=>x[0]));
      p.innerHTML=`<p class="mute fsm">${T('Benzer hareketler. Seçince planında kalıcı olarak değişir; set ve tekrar aynı kalır.')}</p><div class="swl">${alts.map(a=>`<button class="ghost" type="button" data-swto="${esc(a)}">${esc(adG(a))}</button>`).join('')}</div>`;
    }
    p.hidden=!on;sw.setAttribute('aria-expanded',String(on));return;
  }
  const to=e.target.closest('button[data-swto]');if(!to)return;
  swapEx(PLAN_OF(sel),+to.closest('[data-swp]').dataset.swp,to.dataset.swto);
});
/* Tüm setler bitince tebrik kartı: set sayısı ve o gün kırılan rekorlar (sadece gösterim) */
let wDoneOn=null; /* Tebrikler kartındaki antrenman (Paylaş için) */
function wDoneRender(w,date,on){
  const box=$('wDone');box.hidden=!on;if(!on)return;
  const h=agHist(date),ag=((S.body||{})[date]||{}).ag||{},prs=[];
  for(const [n] of w.x){const o=h[n],kg=ag[n];if(o&&typeof kg==='number'&&kg>o.r&&!prs.some(p=>p[0]===n))prs.push([n,kg])}
  const tot=w.x.reduce((a,x)=>a+(+x[1]||0),0);
  const vol=[...new Set(w.x.map(x=>x[0]))].reduce((t,n)=>t+rpDay(date,n).vol,0);
  const dk=wtMin(date);
  $('wDoneT').textContent=`${T`${(date===today()?T('Bugünkü antrenman bitti:'):T('Antrenman bitti:'))} ${tot} set${vol?`, ${T`${nk(Math.round(vol))} kg hacim`}`:''}${dk?', '+T`${dk} dk`:''}.`}`;
  $('wDoneR').innerHTML=prs.map(([n,kg])=>`<li><span>${esc(adG(n))}</span><b class="num">${esc(agKg(kg))}</b></li>`).join('');
  $('wDoneRH').hidden=!prs.length;
  if(!wDoneOn||wDoneOn.d!==date)$('wShareM').textContent='';
  wDoneOn={w,d:date,prs,tot,vol,dk};
}
/* Antrenman süresi: bugün ilk ve son işaretlenen setin saati, sadece bu cihazda (localStorage, hesap başına; Firestore'a yazılmaz).
   Tebrik kartında ve paylaşımda gösterilir. Başka gün ya da başka cihazda işaretlenen setlerde süre yoktur. */
const wtKey=()=>'y-wt-'+((typeof user!=='undefined'&&user&&user.uid)||'');
function wtMark(date){
  try{
    const now=Date.now();let o=JSON.parse(localStorage.getItem(wtKey())||'null');
    if(!o||o.d!==date||typeof o.s!=='number')o={d:date,s:now};
    o.e=now;localStorage.setItem(wtKey(),JSON.stringify(o));
  }catch(e){}
}
function wtMin(date){
  try{
    const o=JSON.parse(localStorage.getItem(wtKey())||'null');
    if(!o||o.d!==date||typeof o.s!=='number'||typeof o.e!=='number')return 0;
    const m=Math.round((o.e-o.s)/60000);return m>=1&&m<=360?m:0;
  }catch(e){return 0}
}
/* Biten antrenmanı metin olarak paylaş: hareketler, kg ve tekrarlar, yeni rekorlar */
function wShareText(o){
  const L=[adG(o.w.n)+' · '+agDay(o.d),`${T`${o.tot} set${o.vol?` · ${T`${nk(Math.round(o.vol))} kg hacim`}`:''}${o.dk?' · '+T`${o.dk} dk`:''}`}`];
  for(const n of [...new Set(o.w.x.map(x=>x[0]))]){
    const k=((S.sets[o.d]||{})[n]||[]).filter(Boolean).length;if(!k)continue;
    const r=rpDay(o.d,n);
    L.push('- '+adG(n)+(r.kg?' '+agKg(r.kg):'')+(r.reps.length?' × '+r.reps.join(', '):` · ${T`${k} set`}`));
  }
  if(o.prs.length)L.push(T`Yeni rekor: ${o.prs.map(([n,kg])=>adG(n)+' '+agKg(kg)).join(', ')}`);
  return L.join('\n');
}
$('wShare').addEventListener('click',async()=>{
  if(!wDoneOn)return;const txt=wShareText(wDoneOn);
  try{
    if(navigator.share){await navigator.share({title:txt.split('\n')[0],text:txt});return}
    await navigator.clipboard.writeText(txt);$('wShareM').textContent=T('Antrenman kopyalandı.');
  }catch(x){if(!(x&&x.name==='AbortError'))$('wShareM').textContent=T('Paylaşılamadı.')}
});
/* Hareket geçmişi (isteğe bağlı): bir hareketin en az bir seti işaretliyse o günün kg'ı S.body[gün].ag[hareket]
   olarak saklanır (ay belgesindeki body alanı). S.kg sadece son değeri tutar; ag ile "Geçen sefer" ve "Rekor" gösterilir.
   Eski günlerde ag yoktur; geçmiş bu sürümden sonra birikir. Hareket adına göre tutulur (S.kg gibi). */
function agSync(date,n){
  const on=((S.sets[date]||{})[n]||[]).some(Boolean),kg=S.kg[n];
  agSet(date,n,on&&typeof kg==='number'&&isFinite(kg)?kg:0);
}
function agSet(date,n,kg){
  const b0=(S.body||{})[date],b=Object.assign({},b0&&typeof b0==='object'?b0:{});
  const ag=Object.assign({},b.ag&&typeof b.ag==='object'?b.ag:{});
  if(kg>0)ag[n]=kg;else delete ag[n];
  if(Object.keys(ag).length)b.ag=ag;else delete b.ag;
  S.body=Object.assign({},S.body||{});
  if(Object.keys(b).length)S.body[date]=b;else delete S.body[date];
}
/* Verilen günden önceki kayıtlar: {hareket:{p:[gün,kg] (son kayıt), r:en yüksek kg}} */
function agHist(date){
  const h={};
  for(const d of Object.keys(S.body||{}).sort()){
    if(!ISO.test(d)||d>=date)continue;const ag=(S.body[d]||{}).ag;if(!ag||typeof ag!=='object')continue;
    for(const [n,kg] of Object.entries(ag)){if(typeof kg!=='number'||!isFinite(kg)||kg<=0)continue;const o=h[n]=h[n]||{r:0};o.p=[d,kg];if(kg>o.r)o.r=kg}
  }
  return h;
}
const agKg=x=>x.toLocaleString(YEREL,{maximumFractionDigits:2})+' kg';
const agDay=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(YEREL,{day:'numeric',month:'short'})};
/* Kademeli artış ipucu: geçen sefer tüm setlerde hedef tekrarın üst sınırına ulaştıysan ve kg'ı henüz artırmadıysan.
   Hedef "5–6" → 6; süreli hareketlerde yok. Artış: bar hareketlerinde 2,5 kg, diğerlerinde 1–2 kg (önerilen değer yuvarlanır). */
function agUp(o,n,x){
  if(!o||!x||SN_RE.test(String(x[2]||'')))return '';
  const nums=String(x[2]||'').match(/\d+/g),top=nums?+nums[nums.length-1]:0,s=+x[1]||0;if(!top||!s)return '';
  const pr=rpDay(o.p[0],n).reps,last=o.p[1],cur=typeof S.kg[n]==='number'?S.kg[n]:last;
  if(pr.length<s||pr.some(r=>r<top)||cur>last)return '';
  const up=PL_BAR(n)?2.5:last>=20?2:1;
  return `<span class="up">${T`Geçen sefer tüm setlerde ${top}+ tekrar: bugün ${esc(agKg(last+up))} deneyebilirsin.`}</span>`;
}
function agLine(h,n,date,x){
  const o=h[n];if(!o)return '';
  const cur=((S.body||{})[date]||{}).ag,now=cur&&typeof cur[n]==='number'?cur[n]:null;
  const pr=rpDay(o.p[0],n).reps;
  return `<span>${T('Geçen sefer:')} <b class="num">${esc(agKg(o.p[1]))}${pr.length?' × '+esc(pr.join(', ')):''}</b> · ${esc(agDay(o.p[0]))}</span><span>${T('Rekor:')} <b class="num">${esc(agKg(o.r))}</b></span>`
    +(now!=null&&now>o.r?`<span class="pr">${T('Yeni rekor!')}</span>`:'')+agUp(o,n,x);
}
/* Set başına tekrar (isteğe bağlı): S.body[gün].rp = {hareket:[tekrar,…]} (set sırasıyla, yazılmayan set 0).
   kg gibi hareket adına göre; ay belgesinin body alanında durur (kural değişmez, köprü okumaz). */
function rpOf(date,n){const t=((S.body||{})[date]||{}).rp,a=t&&typeof t==='object'?t[n]:null;return Array.isArray(a)?a.map(x=>typeof x==='number'&&isFinite(x)&&x>0?Math.round(x):0):[]}
function rpSet(date,n,j,v){
  const b0=(S.body||{})[date],b=Object.assign({},b0&&typeof b0==='object'?b0:{});
  const rp=Object.assign({},b.rp&&typeof b.rp==='object'?b.rp:{}),a=rpOf(date,n);
  while(a.length<=j)a.push(0);a[j]=v>0?v:0;while(a.length&&!a[a.length-1])a.pop();
  if(a.length)rp[n]=a;else delete rp[n];
  if(Object.keys(rp).length)b.rp=rp;else delete b.rp;
  S.body=Object.assign({},S.body||{});
  if(Object.keys(b).length)S.body[date]=b;else delete S.body[date];
}
/* Hedef tekrarın alt sınırı ("8–10" → 8), kutuda ipucu olarak */
const rpHint=r=>{const m=String(r||'').match(/\d+/);return m?m[0]:''};
/* Geçen seferin tekrarları: verilen günden önce hareketin tekrar yazılan son günü, {hareket:{kg,a:[tekrar,…]}} (işaretsiz set 0).
   Kutuda soluk görünür, set işaretlenince boş kutuya yazılır. kg değiştiyse kullanılmaz: aynı tekrarı yapmış sayılmasın. */
function rpHist(date){
  const h={};
  for(const d of Object.keys(S.body||{}).filter(d=>ISO.test(d)&&d<date).sort().reverse()){
    const b=S.body[d]||{};if(!b.rp||typeof b.rp!=='object')continue;
    for(const n of Object.keys(b.rp)){
      if(h[n])continue;const on=((S.sets||{})[d]||{})[n];if(!Array.isArray(on))continue;
      const a=rpOf(d,n).map((x,j)=>on[j]?x:0);if(a.some(Boolean))h[n]={kg:b.ag&&typeof b.ag==='object'&&b.ag[n]>0?b.ag[n]:null,a};
    }
  }
  return h;
}
/* Bu oturumda kendiliğinden yazılan tekrarlar (elle değişince çıkar) ve kutudan çıkarken işaretlenen son set; kaydedilmez */
const rpAuto=new Set(),rpKey=(d,n,j)=>d+'|'+j+'|'+n;let rpTick=null;
const rpNum=t=>{const v=parseInt(String(t).replace(/\D/g,''),10);return v>0&&v<1000?v:0};
const rpPrev=(h,n,j)=>{const o=h[n];return o&&o.kg===(S.kg[n]>0?S.kg[n]:null)&&o.a[j]>0?o.a[j]:0};
const rpInput=(i,n,j,r,v,pv)=>`<input class="rp" type="text" inputmode="numeric" autocomplete="off" maxlength="3" data-rp="${i}" data-s="${j}" value="${v>0?v:''}" placeholder="${pv||esc(rpHint(r))}" aria-label="${SN_RE.test(r)?T`${esc(adG(n))} set ${j+1} saniye`:T`${esc(adG(n))} set ${j+1} tekrar`}">`;
/* Bir günün hareketi için işaretli setlerin tekrarları ve hacmi (kg × tekrar), tahmini 1 tekrar maks. (Epley, en çok 12 tekrar) */
function rpDay(date,n){
  const on=((S.sets||{})[date]||{})[n]||[],a=rpOf(date,n),ag=((S.body||{})[date]||{}).ag,kg=ag&&typeof ag[n]==='number'&&ag[n]>0?ag[n]:null;
  const reps=[];for(let j=0;j<Math.max(on.length,a.length);j++)if(on[j]&&a[j]>0)reps.push(a[j]);
  const vol=kg?reps.reduce((t,x)=>t+x*kg,0):0,low=reps.filter(x=>x<=12);
  return {reps,kg,vol,e1:kg&&low.length?Math.round(kg*(1+Math.max(...low)/30)*10)/10:null};
}
/* ---------- Antrenman geçmişi (#gecmis, sadece okur, veri biçimi değişmez) ----------
   S.sets'te en az bir seti işaretli günler, yeniden eskiye. Antrenmanın adı o günün hareketleriyle en çok örtüşen
   güncel antrenmandan tahmin edilir (plan sonradan değiştiyse boş kalabilir). kg: o günün ag kaydı (1.31+). */
const GH_N=5;
let ghN=GH_N,ghFocus=null,ghEx=null,ghRekAll=false; /* ghEx: seçili hareket (sadece onun günleri ve kg grafiği) */
let ghAy=null; /* takvimde görünen ay (YYYY-AA); null = bu ay */
let ghOpen=null; /* açık antrenmanların günleri (Set); null = sadece en son antrenman açık */
function ghDays(){
  const out=[];
  for(const d of Object.keys(S.sets||{})){
    const st=S.sets[d];if(!ISO.test(d)||!st||typeof st!=='object')continue;
    const ex=[];let n=0;
    for(const [nm,a] of Object.entries(st)){if(!Array.isArray(a))continue;const k=a.filter(Boolean).length;if(k){ex.push([nm,k]);n+=k}}
    if(n)out.push({d,ex,n});
  }
  return out.sort((a,b)=>a.d<b.d?1:-1);
}
function ghWorkout(ex){
  let best=null,bs=0;
  for(const w of Object.values(WK())){
    if(!w||!Array.isArray(w.x))continue;
    const names=w.x.map(x=>x[0]),k=ex.filter(([n])=>names.includes(n)).length;
    if(k>bs){bs=k;best=w}
  }
  return best;
}
/* Rekor kırılan günler: {gün:{hareket:true}} (önceki en yüksek kg'ı geçen ag kaydı; ilk kayıt rekor sayılmaz) */
function ghRecords(){
  const max={},out={};
  for(const d of Object.keys(S.body||{}).sort()){
    const ag=ISO.test(d)&&(S.body[d]||{}).ag;if(!ag||typeof ag!=='object')continue;
    for(const [n,kg] of Object.entries(ag)){
      if(typeof kg!=='number'||!isFinite(kg)||kg<=0)continue;
      if(max[n]!=null&&kg>max[n])(out[d]=out[d]||{})[n]=true;
      if(max[n]==null||kg>max[n])max[n]=kg;
    }
  }
  return out;
}
function renderGecmis(){
  if(location.hash!=='#gecmis')return;
  let days=ghDays();const L=$('ghList'),t=today();
  const d0=new Date();d0.setDate(d0.getDate()-27);const from=fmt(d0),rec=days.filter(x=>x.d>=from);
  const wk=ghWeek(days),sr=ghSeri(days,t),kutu=(b,s)=>`<div><b class="num">${esc(b)}</b><span>${esc(s)}</span></div>`;
  $('ghSum').hidden=!!ghEx||!days.length;
  $('ghSum').innerHTML=(wk?kutu(wk,T('Bu hafta')):'')+(sr>=2?kutu(T`${sr} hafta`,T('Üst üste')):'')+kutu(T`${rec.length} kez`,T('Son 4 hafta'));
  ghRenderEx();ghRenderTk(days,t);ghRenderKas(days,t);ghRenderHac(days,t);ghRenderRek(t);
  $('ghOz').hidden=['ghKas','ghHac','ghRek'].every(i=>$(i).hidden);
  if(ghEx)days=days.filter(x=>x.ex.some(([nm])=>nm===ghEx));
  if(!days.length){L.innerHTML=ghEx?`<p class="mute">${T('Bu hareketle yapılmış antrenman yok.')}</p>`:`<p class="mute">${T('Henüz yapılmış antrenman yok. Antrenman sekmesinde setleri işaretledikçe burada görünür.')}</p><a class="ghost ghgit" href="#bugun">${T('Bugünün antrenmanını aç')}</a>`;$('ghMore').hidden=true;return}
  let n=ghN;if(ghFocus){const i=days.findIndex(x=>x.d===ghFocus);if(i>=n)n=i+1}
  const prs=ghRecords(),opn=ghOpen||new Set([days[0].d]);
  L.innerHTML=`<div class="card ghkas"><h3>${T('Antrenmanlar')}</h3>${ghEx?'':`<p class="mute fsm" style="margin:0">${T('Kg grafiği için bir harekete dokun.')}</p>`}${days.slice(0,n).map(x=>{
    const w=ghWorkout(x.ex),ord=w?w.x.map(e=>e[0]):[],ag=((S.body||{})[x.d]||{}).ag||{},pr=prs[x.d]||{};
    const ex=x.ex.slice().sort((a,b)=>{const i=ord.indexOf(a[0]),j=ord.indexOf(b[0]);return (i<0?999:i)-(j<0?999:j)});
    const [y,m,dd]=x.d.split('-').map(Number),dt=new Date(y,m-1,dd);
    const lbl=dt.toLocaleDateString(YEREL,{day:'numeric',month:'long',weekday:'long',year:y===new Date().getFullYear()?undefined:'numeric'})+(x.d===t?' '+T('· bugün'):'');
    let vol=0,exTxt='';
    const rows=ex.map(([nm,k])=>{
      const rd=rpDay(x.d,nm);vol+=rd.vol;
      const kg=(typeof ag[nm]==='number'&&isFinite(ag[nm])?' · '+agKg(ag[nm]):'')+(rd.reps.length?(typeof ag[nm]==='number'?' × ':' · ')+rd.reps.join(', '):'');
      if(nm===ghEx)exTxt=T`${k} set${kg}`;
      return `<li${nm===ghEx?' class="on"':''}><button type="button" class="ghx" data-ghx="${esc(nm)}" aria-label="${T`${esc(adG(nm))} geçmişi`}"><span>${esc(adG(nm))}</span><span class="num mute">${T`${k} set${esc(kg)}${pr[nm]?` <b class="pr">${T('Rekor')}</b>`:''}`}</span></button></li>`;
    }).join('');
    /* Kapalı satır: gün; altında antrenman adı ve toplam (hareket seçiliyse o hareketin o günkü setleri) */
    const alt=exTxt||[w&&adG(w.n),T`${x.n} set`,vol&&T`${nk(Math.round(vol))} kg hacim`].filter(Boolean).join(' · '),rek=ghEx?pr[ghEx]:Object.keys(pr).length;
    return `<details class="gh${x.d===ghFocus?' on':''}" data-gh="${x.d}"${opn.has(x.d)?' open':''}><summary class="ghh"><b>${esc(lbl)}${rek?` <span class="pr">${T('Rekor')}</span>`:''}</b><span class="mute">${esc(alt)}</span></summary><ul class="ghl">${rows}</ul></details>`;
  }).join('')}</div>`;
  $('ghMore').hidden=days.length<=n;
}
/* Haftalık seri: en az bir antrenman yapılan art arda hafta sayısı (Pazartesi başlar). Bu hafta henüz yoksa geçen haftadan sayılır. */
function ghSeri(days,t){
  const wk=new Set(days.filter(x=>x.d<=t).map(x=>wMon(x.d)));
  const [y,m,d]=wMon(t).split('-').map(Number);let i=wk.has(wMon(t))?0:1,n=0;
  while(n<520&&wk.has(fmt(new Date(y,m-1,d-7*i)))){n++;i++}
  return n;
}
/* Bu hafta (Pazartesi–Pazar): plandaki antrenman günlerinden kaçında en az bir set işaretli ("2 / 4"); planda gün yoksa boş */
function ghWeek(days){
  const plan=[1,2,3,4,5,6,0].filter(d=>PLAN_OF(d));if(!plan.length)return '';
  const done=new Set(days.map(x=>x.d)),n=plan.filter(d=>done.has(dateFor(d))).length;
  return `${n} / ${plan.length}`;
}
/* Son 7 günde hangi kas grubu kaç set çalıştı, ne zaman (program.js kasOzet); dinlenmiş gruplar tek satır */
function ghRenderKas(days,t){
  const box=$('ghKas'),o=!ghEx&&days.length&&typeof kasOzet==='function'?kasOzet(days,t):null;
  if(!o||!Object.keys(o).length){box.hidden=true;$('ghKasB').innerHTML='';return}
  const [y,m,d]=t.split('-').map(Number),now=new Date(y,m-1,d);
  const ago=s=>{const [a,b,c]=s.split('-').map(Number),n=Math.round((now-new Date(a,b-1,c))/864e5);return n===0?T('bugün'):n===1?T('dün'):T`${n} gün önce`};
  const on=KAS_SIRA.filter(g=>o[g]),off=KAS_SIRA.filter(g=>!o[g]);
  box.hidden=false;
  $('ghKasS').textContent=`${T`${on.length} grup çalıştın${off.length?`, ${T`${off.length} grup eksik`}`:''}`}`;
  $('ghKasB').innerHTML=`<ul class="ghl">${on.map(g=>`<li><div class="kasr"><span>${esc(g)}</span><span class="num mute">${T`${o[g].n} set · ${esc(ago(o[g].d))}`}</span></div></li>`).join('')}</ul>${off.length?`<p class="mute fsm" style="margin:8px 0 0">${T`Son 7 günde çalışmadığın: ${esc(off.join(', '))}`}</p>`:''}`;
}
/* Haftalık hacim: son 8 haftanın (Pazartesi–Pazar) kg × tekrar toplamı (rpDay, sadece işaretli setler).
   Hiç tekrar yazılmamışsa kart gizli. Sadece okur. */
function ghHacim(days,t){
  const w0=wMon(t),[y,m,d]=w0.split('-').map(Number),ws=[];
  for(let i=7;i>=0;i--){const x=new Date(y,m-1,d-7*i);ws.push({k:fmt(x),v:0})}
  const ix={};ws.forEach((w,i)=>ix[w.k]=i);
  for(const x of days){if(x.d>t)continue;const i=ix[wMon(x.d)];if(i==null)continue;for(const [nm] of x.ex)ws[i].v+=rpDay(x.d,nm).vol}
  ws.forEach(w=>w.v=Math.round(w.v));
  return ws;
}
/* Ay takvimi: antrenman yapılan günler dolu, dokununca o gün listede açılır. İlk antrenmanın ayına kadar geri gidilir. */
function ghRenderTk(days,t){
  const box=$('ghTk');
  if(ghEx||!days.length){box.hidden=true;return}
  const by={},bu=t.slice(0,7),ilk=days[days.length-1].d.slice(0,7),son=days[0].d.slice(0,7)>bu?days[0].d.slice(0,7):bu;
  for(const x of days)by[x.d]=x.n;
  let ay=ghAy||bu;if(ay<ilk)ay=ilk;if(ay>son)ay=son;ghAy=ay===bu?null:ay;
  const [y,m]=ay.split('-').map(Number),bos=(new Date(y,m-1,1).getDay()+6)%7,L=[];
  for(let i=1,n=new Date(y,m,0).getDate();i<=n;i++)L.push(fmt(new Date(y,m-1,i)));
  const cnt=L.filter(d=>by[d]).length;
  box.hidden=false;
  $('ghAyAd').textContent=new Date(y,m-1,1).toLocaleDateString(YEREL,{month:'long',year:'numeric'});
  $('ghPrev').disabled=ay<=ilk;$('ghNext').disabled=ay>=son;
  $('ghAyG').innerHTML=[T('Pzt'),T('Sal'),T('Çar'),T('Per'),T('Cum'),T('Cmt'),T('Paz')].map(g=>`<i aria-hidden="true">${g}</i>`).join('')+'<span></span>'.repeat(bos)+L.map(d=>{
    const g=+d.slice(8),c=d===t?'bu':d>t?'fut':'';
    return by[d]?`<button type="button" class="num ${c}" data-ghd="${d}" aria-label="${esc(T`${pretty(d)}: ${by[d]} set`)}">${g}</button>`:`<span class="num ${c}">${g}</span>`;
  }).join('');
  $('ghAyS').textContent=cnt?T`${cnt} antrenman günü. Açmak için güne dokun.`:T('Bu ayda antrenman yok.');
}
function ghAyGit(n){const [y,m]=(ghAy||today().slice(0,7)).split('-').map(Number);ghAy=fmt(new Date(y,m-1+n,1)).slice(0,7);renderGecmis()}
$('ghPrev').addEventListener('click',()=>ghAyGit(-1));
$('ghNext').addEventListener('click',()=>ghAyGit(1));
$('ghAyG').addEventListener('click',e=>{
  const b=e.target.closest('[data-ghd]');if(!b)return;ghFocus=b.dataset.ghd;ghOpen=new Set([ghFocus]);renderGecmis();
  const f=$('ghList').querySelector(`[data-gh="${ghFocus}"]`);if(f)f.scrollIntoView({block:'center'});
});
function ghRenderHac(days,t){
  const box=$('ghHac'),ws=ghEx?[]:ghHacim(days,t),max=Math.max(0,...ws.map(w=>w.v));
  if(!max){box.hidden=true;$('ghHacB').innerHTML='';return}
  const kv=v=>v>=10000?T`${nk(Math.round(v/100)/10)} B¦bin`:nk(v),cur=ws[7].v,prev=ws[6].v;
  box.hidden=false;
  $('ghHacS').textContent=`${T`Bu hafta ${nk(cur)} kg${prev?`, ${T`geçen hafta ${nk(prev)} kg`}`:''}`}`;
  $('ghHacB').innerHTML=`<p class="mute fsm" style="margin:0">${T('Son 8 hafta, kg × tekrar (işaretli setler).')}</p><div class="fweek ghhac">${ws.map((w,i)=>{
      const lb=i===7?T('Bu'):agDay(w.k);
      return `<div class="fwc${i===7?' on':''}"><span class="fwv num">${w.v?esc(kv(w.v)):''}</span><div class="fwb"><i style="height:${w.v/max*100}%"></i></div><span class="fwd">${esc(lb)}</span></div>`;
    }).join('')}</div>`;
}
/* Rekorlarım: ag kayıtlarından hareket başına en yüksek kg ve ilk ulaşıldığı gün; bu yılın en iyisi rekordan düşükse o da.
   Rekoru en yeni olan önce; ilk 5, gerisi "Tümünü göster" ile. Sadece okur. */
function ghRekor(t){
  const o={},y=t.slice(0,4);
  for(const [d,ag] of Object.keys(S.body||{}).sort().map(d=>[d,ISO.test(d)&&d<=t&&(S.body[d]||{}).ag])){
    if(!ag||typeof ag!=='object')continue;
    for(const [n,kg] of Object.entries(ag)){
      if(typeof kg!=='number'||!isFinite(kg)||kg<=0)continue;
      const r=o[n]=o[n]||{n,kg:0,d:'',y:0,e1:0};
      if(kg>r.kg){r.kg=kg;r.d=d}
      const e=rpDay(d,n).e1;if(e&&e>r.e1)r.e1=e;
      if(d.slice(0,4)===y&&kg>r.y)r.y=kg;
    }
  }
  return Object.values(o).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:trCmp(a.n,b.n));
}
function ghRenderRek(t){
  const box=$('ghRek'),L=ghEx?[]:ghRekor(t);
  if(!L.length){box.hidden=true;$('ghRekB').innerHTML='';return}
  const y=t.slice(0,4),show=ghRekAll?L:L.slice(0,5);
  box.hidden=false;
  /* İlk kayıt rekor sayılmaz (listedeki "Rekor" etiketiyle aynı); geçilmiş rekor yoksa sadece hareket sayısı */
  const prs=ghRecords(),son=L.find(r=>(prs[r.d]||{})[r.n]);
  $('ghRekS').textContent=son?T`Son rekor: ${adG(son.n)} ${agKg(son.kg)}, ${agDay(son.d)}${son.d.slice(0,4)!==y?' '+son.d.slice(0,4):''}`:T`${L.length} hareketin en yüksek kg kaydı`;
  $('ghRekB').innerHTML=`<ul class="ghl">${show.map(r=>{
    const yr=(r.d.slice(0,4)!==y&&r.y?` · ${T`bu yıl ${agKg(r.y)}`}`:'')+(r.e1?` · 1RM ~${agKg(r.e1)}`:'');
    return `<li><button type="button" class="ghx" data-ghx="${esc(r.n)}" aria-label="${T`${esc(adG(r.n))} geçmişi`}"><span>${esc(adG(r.n))}</span><span class="num mute"><b>${esc(agKg(r.kg))}</b> · ${esc(agDay(r.d))}${r.d.slice(0,4)!==y?' '+esc(r.d.slice(0,4)):''}${esc(yr)}</span></button></li>`;
  }).join('')}</ul>${L.length>5?`<button type="button" class="lk" id="ghRekT" style="margin-top:6px">${ghRekAll?T('Daha az göster'):T`Tümünü göster (${L.length})`}</button>`:''}`;
}
/* Seçili hareketin kg geçmişi: ag kayıtlarından çizgi grafik, ilk/son/rekor */
function ghExHist(n){
  const out=[];
  for(const d of Object.keys(S.body||{}).sort()){
    const ag=ISO.test(d)&&(S.body[d]||{}).ag,kg=ag&&typeof ag==='object'?ag[n]:null;
    if(typeof kg==='number'&&isFinite(kg)&&kg>0)out.push([d,kg]);
  }
  return out;
}
/* Tahmini 1 tekrar maks. (Epley): tekrarı yazılmış günlerden en iyisi ve sonuncusu */
function ghE1(n){
  let best=null,last=null;
  for(const d of Object.keys(S.body||{}).sort()){if(!ISO.test(d))continue;const e=rpDay(d,n).e1;if(e==null)continue;last=[d,e];if(!best||e>best[1])best=[d,e]}
  if(!best)return '';
  return `${T`Tahmini 1 tekrar maks.: ${agKg(last[1])}${best[0]!==last[0]?` ${T`(en iyi ${agKg(best[1])}, ${agDay(best[0])})`}`:''}`}`;
}
function ghRenderEx(){
  const box=$('ghEx');box.hidden=!ghEx;if(!ghEx){box.innerHTML='';return}
  const h=ghExHist(ghEx);
  let body;
  if(!h.length)body=`<p class="mute fsm" style="margin:6px 0 0">${T('Bu hareket için kg kaydı yok (vücut ağırlığıyla yapılıyor ya da kg yazılmamış).')}</p>`;
  else{
    const ks=h.map(x=>x[1]),r=Math.max(...ks),f=h[0][1],l=h[h.length-1][1],dk=Math.round((l-f)*100)/100;
    const txt=T`Rekor ${agKg(r)} · ilk ${agKg(f)} → son ${agKg(l)}`+(h.length>1&&dk?` (${dk>0?'+':'−'}${agKg(Math.abs(dk))})`:'');
    let svg='';
    if(h.length>1){
      const Wd=340,H=130,pl=36,pr=10,pt=10,pb=22,lo=Math.floor(Math.min(...ks)-1),hi=Math.ceil(r+1);
      const X=i=>pl+i/(h.length-1)*(Wd-pl-pr),Y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb);
      let g=`<line x1="${pl}" x2="${Wd-pr}" y1="${Y(hi)}" y2="${Y(hi)}" stroke="var(--line)"/><line x1="${pl}" x2="${Wd-pr}" y1="${Y(lo)}" y2="${Y(lo)}" stroke="var(--line)"/>`;
      g+=`<text x="${pl-6}" y="${Y(hi)+4}" text-anchor="end" fill="var(--mute)" style="font-size:11px">${hi}</text><text x="${pl-6}" y="${Y(lo)+4}" text-anchor="end" fill="var(--mute)" style="font-size:11px">${lo}</text>`;
      g+=`<polyline fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" points="${h.map((x,i)=>X(i)+','+Y(x[1])).join(' ')}"/>`;
      g+=h.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x[1])}" r="3.5" fill="${x[1]===r?'var(--acc)':'var(--ink)'}"/>`).join('');
      g+=`<text x="${pl}" y="${H-6}" fill="var(--mute)" style="font-size:11px">${esc(agDay(h[0][0]))}</text><text x="${Wd-pr}" y="${H-6}" text-anchor="end" fill="var(--mute)" style="font-size:11px">${esc(agDay(h[h.length-1][0]))}</text>`;
      svg=`<svg class="ghchart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="${T`${esc(adG(ghEx))} kg grafiği`}">${g}</svg>`;
    }
    const e1=ghE1(ghEx);
    body=`<p class="fsm" style="margin:6px 0 0">${esc(txt)}</p>${e1?`<p class="fsm" style="margin:4px 0 0">${esc(e1)}</p>`:''}${svg}`;
  }
  box.innerHTML=`<div class="ghh"><b>${esc(adG(ghEx))}</b><button type="button" class="lk" id="ghAll">${T('Tüm antrenmanlar')}</button></div>${body}`;
}
function openGecmis(){
  if(ghFocus)ghAy=ghFocus.slice(0,7);
  if(ghFocus)ghOpen=new Set([ghFocus]);else if(ghEx)ghOpen=new Set();
  renderGecmis();
  const f=ghFocus&&$('ghList').querySelector(`[data-gh="${ghFocus}"]`);
  if(f)requestAnimationFrame(()=>f.scrollIntoView({block:'center'}));else window.scrollTo(0,0);
}
$('ghMore').addEventListener('click',()=>{ghN=$('ghList').querySelectorAll('.gh').length+20;renderGecmis()});
/* Hareket seçilince günler kapalı başlar; satırda zaten o hareketin setleri yazar */
function ghPick(n){ghEx=n;ghFocus=null;ghOpen=new Set();renderGecmis();window.scrollTo(0,0)}
$('ghList').addEventListener('click',e=>{
  if(e.target.closest('.ghgit')){sel=new Date().getDay();renderWorkout();return}
  const b=e.target.closest('[data-ghx]');if(b){ghPick(b.dataset.ghx);return}
  /* Açık/kapalı durumu hatırla: veri gelince liste yeniden çizilir */
  const s=e.target.closest('summary');if(!s)return;
  const g=s.parentElement;if(!ghOpen)ghOpen=new Set([...$('ghList').querySelectorAll('.gh[open]')].map(x=>x.dataset.gh));
  if(g.open)ghOpen.delete(g.dataset.gh);else ghOpen.add(g.dataset.gh);
});
$('ghEx').addEventListener('click',e=>{if(!e.target.closest('#ghAll'))return;ghEx=null;ghOpen=null;renderGecmis()});
$('ghRek').addEventListener('click',e=>{
  if(e.target.closest('#ghRekT')){ghRekAll=!ghRekAll;renderGecmis();return}
  const b=e.target.closest('[data-ghx]');if(b)ghPick(b.dataset.ghx);
});
window.addEventListener('hashchange',()=>{if(location.hash!=='#gecmis'){ghFocus=null;ghEx=null;ghOpen=null;ghAy=null;ghN=GH_N;ghRekAll=false}});
/* Antrenman'da "Geçen sefer / Rekor" satırına dokununca o hareketin geçmişi açılır */
$('exList').addEventListener('click',e=>{
  const p=e.target.closest('[data-ag]');if(!p||!p.textContent)return;
  const w=WK()[PLAN_OF(sel)];if(!w)return;ghEx=w.x[+p.dataset.ag][0];location.hash='gecmis';
});
/* Plaka hesabı: bar ile yapılan hareketlerde kg'ya göre barın her yanına takılacak diskler (sadece gösterim, veri yok).
   Bar 20 kg; diskler 25, 20, 15, 10, 5, 2,5, 1,25. Tam çıkmayan kg'da en yakın alttaki toplam yazılır. */
const PL_NAMES=new Set(['squat','bench press','deadlift','romanian deadlift','overhead press','barbell row','barbell curl']);
const PL_BAR=n=>{const k=String(n||'').trim().toLocaleLowerCase('tr-TR');return PL_NAMES.has(k)||/\bbarbell\b/.test(k)};
const PL_DISK=[25,20,15,10,5,2.5,1.25],PL_W=20;
function plates(kg){
  if(typeof kg!=='number'||!isFinite(kg)||kg<PL_W||kg>1000)return null;
  let side=Math.round((kg-PL_W)/2*100)/100;const out=[];
  for(const d of PL_DISK)while(side>=d-1e-9){out.push(d);side=Math.round((side-d)*100)/100}
  return {p:out,tot:PL_W+2*out.reduce((a,b)=>a+b,0)};
}
const plNum=x=>x.toLocaleString(YEREL,{maximumFractionDigits:2});
function plLine(n,kg){
  if(!PL_BAR(n))return '';
  const r=plates(kg);if(!r)return '';
  if(!r.p.length)return T`Sadece bar (${PL_W} kg)`;
  return T`Her yana: ${r.p.map(plNum).join(' + ')}`+(Math.abs(r.tot-kg)>1e-9?` · ${T`toplam ${plNum(r.tot)} kg`}`:'')+` ${T`(${PL_W} kg bar)`}`;
}
/* Isınma setleri: bar hareketlerinde çalışma kg'ına göre önerilen ısınma, katlanır kutuda (sadece gösterim, veri yok).
   Bar × 10, sonra %50 × 5, %70 × 3, %85 × 1; disklere uysun diye 2,5 kg'a aşağı yuvarlanır, öncekinden hafif ya da
   çalışma kg'ına eşit/ağır olan adım atlanır. 40 kg altında ısınma önerilmez (kutu gizlenir). */
const WU_STEP=[[.5,5],[.7,3],[.85,1]];
function wuSets(kg){
  if(typeof kg!=='number'||!isFinite(kg)||kg<40||kg>1000)return [];
  const out=[{kg:PL_W,r:10}];
  for(const [f,r] of WU_STEP){const v=Math.floor(kg*f/2.5)*2.5;if(v>out[out.length-1].kg&&v<kg)out.push({kg:v,r})}
  return out;
}
function wuList(kg){
  return wuSets(kg).map(x=>{
    const p=plates(x.kg),y=x.kg===PL_W?T('sadece bar'):p&&p.p.length?T`her yana ${p.p.map(plNum).join(' + ')}`:'';
    return `<li><b>${esc(plNum(x.kg))} kg × ${x.r}</b>${y?` <span>${esc(y)}</span>`:''}</li>`;
  }).join('');
}
const wuHtml=(i,kg)=>{const l=wuList(kg);return `<details class="wu" data-wu="${i}"${l?'':' hidden'}><summary>${T('Isınma setleri')}</summary><ol>${l}</ol></details>`};
function wuSet(d,kg){const l=wuList(kg),o=d.querySelector('ol');d.hidden=!l;if(o.innerHTML!==l)o.innerHTML=l}
/* Dinlenme sayacı: bugünün bir seti işaretlenince başlar. Süre cfg.rest (sn, 0 = kapalı; yoksa 90).
   Bitiş anı saklanır; ekran kapanıp açılsa da doğru süreyi gösterir. */
let restEnd=0,restTick=null,restHide=null;
const REST=()=>{const r=C().rest;return r==null?90:Math.max(0,Math.min(600,+r||0))};
function restShow(){
  const left=Math.max(0,Math.ceil((restEnd-Date.now())/1000));
  $('restN').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  if(left>0)return;
  clearInterval(restTick);restTick=null;restEnd=0;
  $('restT').classList.add('end');$('restT').firstChild.textContent=T('Dinlenme bitti');
  if(navigator.vibrate)navigator.vibrate([300,150,300]);
  restHide=setTimeout(restStop,4000);
}
/* Hareket başına dinlenme (cfg.restEx, isteğe bağlı): {hareket adı: saniye 0–600}; yoksa genel süre (cfg.rest). 0 = o harekette sayaç yok.
   Notlar gibi hareket adına bağlı; antrenman kartındaki "Dinlenme"den seçilir. */
const REX=[0,30,45,60,90,120,150,180,240,300];
const restLbl=s=>!s?T('Kapalı'):s<60?s+' '+T('sn'):(s/60).toLocaleString(YEREL)+' '+T('dk');
const restOf=n=>{const o=S.cfg&&S.cfg.restEx,v=o&&typeof o==='object'?o[n]:null;return typeof v==='number'&&isFinite(v)&&v>=0&&v<=600?Math.round(v):null};
let restLast=null;
function restStart(n){
  if(n!==undefined)restLast=n;
  const ex=restLast!=null?restOf(restLast):null,sec=ex!=null?ex:REST();if(!sec)return;
  clearTimeout(restHide);restEnd=Date.now()+sec*1000;
  $('restT').classList.remove('end');$('restT').firstChild.textContent=T('Dinlen');if($('restT').hidden)hrAlttan($('restT'));$('restT').hidden=false;
  clearInterval(restTick);restTick=setInterval(restShow,250);restShow();restAwake(true);
}
function restStop(){clearInterval(restTick);clearTimeout(restHide);restTick=null;restEnd=0;$('restT').hidden=true;restAwake(false)}
/* Dinlenme sayacı açıkken ekran kararmasın (Screen Wake Lock): telefon kilitlenirse sayaç ve titreşim durur.
   Destek yoksa hiçbir şey olmaz. Sayfa gizlenince tarayıcı bırakır; geri gelince sayaç hâlâ açıksa yeniden istenir. */
let restLock=null;
function restAwake(on){
  if(!on){const l=restLock;restLock=null;if(l)l.release().catch(()=>{});return}
  if((restLock&&!restLock.released)||!navigator.wakeLock||document.hidden)return;
  navigator.wakeLock.request('screen').then(l=>{if($('restT').hidden||restLock){l.release().catch(()=>{});return}restLock=l},()=>{});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('restT').hidden)restAwake(true)});
$('restAdd').addEventListener('click',()=>{if(!restEnd)return restStart(restLast);restEnd+=30000;restShow()});
$('restSkip').addEventListener('click',restStop);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&restEnd)restShow()});
/* Yazılan kg ve tekrar kutudan çıkınca (change) kaydedilir. Telefon kilitlenince Y arkada kapanabilir: gizlenince yazılan sayı ekran
   çizilmeden geçici olarak saklanır (exYaz). Kutudan çıkılınca önce eski hâl geri konur (exGeri), sonra change her zamanki işini yapar;
   yazıp eski sayıya dönüldüyse tarayıcı change göndermez, eski hâl kalır. Boş kutu saklanmaz: belki daha yazıyor. */
let exYarim=null; /* yazılmakta olan kutu: {el, d: gün, n: hareket, geri: saklamadan önceki hâl, yeni: saklanan} */
const exHal=({d,n})=>{const ag=((S.body||{})[d]||{}).ag;return {kg:S.kg[n],ag:ag&&typeof ag==='object'?ag[n]:undefined,rp:rpOf(d,n)}};
function exGeri(y){
  const {d,n,geri:g,yeni}=y,h=exHal(y);y.geri=null;if(!g)return;
  /* Bu arada başka cihazdan gelen değişikliğin üstüne yazılmaz */
  if(h.kg===yeni.kg){if(g.kg===undefined)delete S.kg[n];else S.kg[n]=g.kg}
  if(h.ag===yeni.ag)agSet(d,n,g.ag);else if(h.ag===yeni.kg)agSync(d,n); /* bu arada set işaretlendi */
  if(h.rp.join()===yeni.rp.join())for(let j=0;j<Math.max(h.rp.length,g.rp.length);j++)rpSet(d,n,j,g.rp[j]);
}
function exYaz(y){
  exGeri(y);
  const {d,n}=y,rp=y.el.dataset.rp!=null,v=rp?rpNum(y.el.value)||NaN:parseFloat(y.el.value.replace(',','.'));
  if(!isNaN(v)){
    y.geri=exHal(y);
    if(rp)rpSet(d,n,+y.el.dataset.s,v);
    else if(v!==S.kg[n]){rpOf(d,n).forEach((x,j)=>{if(rpAuto.has(rpKey(d,n,j)))rpSet(d,n,j,0)});S.kg[n]=v;agSync(d,n)}
    y.yeni=exHal(y);
  }
  S.t=Date.now();cpYaz();
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden||!exYarim)return;
  if(exYarim.el.isConnected)exYaz(exYarim);else exYarim=null;
});
$('exList').addEventListener('focusout',e=>{
  const y=exYarim;if(!y||y.el!==e.target)return;
  /* Pencerenin odağı gitti, kutudan çıkılmadı; ya da gün değişti ve kart kalkıyor (change ardından gelebilir) */
  if(document.activeElement===y.el||dateFor(sel)!==y.d)return exYaz(y);
  exYarim=null;if(y.geri){exGeri(y);S.t=Date.now();cpYaz();setTimeout(renderAll)}
});
$('exList').addEventListener('input',e=>{
  const i=e.target.dataset.kg;if(i==null&&e.target.dataset.rp==null)return;
  const n=WK()[PLAN_OF(sel)].x[+(i==null?e.target.dataset.rp:i)][0];
  if(!exYarim||exYarim.el!==e.target)exYarim={el:e.target,d:dateFor(sel),n,geri:null};
  if(i==null)return;
  const p=$('exList').querySelector(`[data-pl="${i}"]`);if(!p)return;
  const v=parseFloat(String(e.target.value).replace(',','.'));
  p.textContent=plLine(n,isNaN(v)?null:v);
  const d=$('exList').querySelector(`[data-wu="${i}"]`);if(d)wuSet(d,isNaN(v)?null:v);
});
$('exList').addEventListener('change',e=>{
  const t=e.target,rp=t.dataset.rp!=null,y=exYarim&&exYarim.el===t?exYarim:null;if(!rp&&t.dataset.kg==null)return;
  exYarim=null;if(y)exGeri(y);
  /* Yazarken gün değişti: kart ekrandan kalkarken tarayıcı yine change gönderir; sayı yazıldığı güne kaydedilir, süren çizim bitince ekran yenilenir */
  const date=y?y.d:dateFor(sel),n=y?y.n:WK()[PLAN_OF(sel)].x[+(rp?t.dataset.rp:t.dataset.kg)][0];
  const bitir=()=>{if(date===dateFor(sel))return save();S.t=Date.now();cpYaz();setTimeout(renderAll)};
  if(rp){
    const j=+t.dataset.s,v=rpNum(t.value),ok=v>0;
    if(!ok)t.value='';
    rpSet(date,n,j,v);rpAuto.delete(rpKey(date,n,j));
    /* Tekrar yazılan set işaretli değilse işaretlenir (yaptığın seti yazıyorsun) */
    if(ok){S.sets[date]=S.sets[date]||{};const a=S.sets[date][n]=S.sets[date][n]||[];if(!a[j]){a[j]=true;rpTick={k:rpKey(date,n,j),t:Date.now()};agSync(date,n);if(date===today())wtMark(date)}}
    bitir();return;
  }
  const v=parseFloat(String(t.value).replace(',','.')),eski=S.kg[n];
  if(isNaN(v))delete S.kg[n];else S.kg[n]=v;
  /* kg değişti: eski kg'a göre kendiliğinden yazılmış tekrarlar silinir (yeni kg'da aynı tekrar yapılmış sayılmasın) */
  if(eski!==S.kg[n])rpOf(date,n).forEach((x,j)=>{if(rpAuto.delete(rpKey(date,n,j)))rpSet(date,n,j,0)});
  agSync(date,n);bitir();
});

const W_KISA=7; /* kapalıyken listede görünen tartı sayısı */
let wAll=false;
function sortedW(){return S.w.slice().sort((a,b)=>a.d<b.d?-1:1)}
/* 7 günlük ortalama: list tarihe göre sıralı (sortedW); idx'ten geriye, son 7 gün içindekiler. Geriye taradığı için O(7), grafik ve tahminler 1 yıllık veride de hızlı. */
function avg7(list,idx){const end=new Date(list[idx].d);let s=0,n=0;for(let i=idx;i>=0&&(end-new Date(list[i].d))/864e5<7;i--){s+=list[i].kg;n++}return s/n}
// Hedefe varış tahmini: son 4 haftanın 7 günlük ortalamalarına doğru uydurulur (en küçük kareler). Veri yazmaz.
function goalEta(L,c){
  if(!L.length)return '';
  const m=MODE(c),last=L[L.length-1],a=avg7(L,L.length-1);
  const tgt=m==='bulk'?c.goalLo:m==='koru'?(a>c.goalHi?c.goalHi:a<c.goalLo?c.goalLo:null):c.goalHi;
  if(tgt==null)return '';
  const need=tgt-a;if(m==='cut'&&need>=0||m==='bulk'&&need<=0)return '';
  const [y,mo,d]=today().split('-').map(Number),now=new Date(y,mo-1,d),[ly,lm,ld]=last.d.split('-').map(Number);
  if((now-new Date(ly,lm-1,ld))/864e5>14)return T('Tahmin için yeni bir tartı gir.');
  const end=new Date(last.d),pts=[];
  L.forEach((p,i)=>{const x=(end-new Date(p.d))/864e5;if(x<28)pts.push([-x,avg7(L,i)])});
  const span=-pts[0][0];
  if(pts.length<3||span<13)return T('Tahmin için en az 2 haftalık tartı gerekli.');
  const n=pts.length,mx=pts.reduce((s,p)=>s+p[0],0)/n,my=pts.reduce((s,p)=>s+p[1],0)/n;
  let sxy=0,sxx=0;pts.forEach(([x,v])=>{sxy+=(x-mx)*(v-my);sxx+=(x-mx)**2});
  const r=sxy/sxx,wk=r*7,hz=T`Son ${Math.round(span/7)} hafta: haftada ${wk>=0.05?'+':wk<=-0.05?'−':''}${nf(Math.abs(wk))} kg.`;
  if(r*need<=0||Math.abs(wk)<0.05)return T`${hz} Bu hızla hedefe yaklaşmıyorsun; ${need<0?T('ortalama düşmüyor.'):T('ortalama artmıyor.')}`;
  const days=need/r;if(days>730)return T`${hz} Bu hızla hedefe varmak 2 yıldan uzun sürer.`;
  const t=new Date(ly,lm-1,ld+Math.ceil(days)),wks=Math.max(1,Math.round((t-now)/6048e5));
  return T`${hz} Bu hızla hedefe tahmini varış: ${t.toLocaleDateString(YEREL,Object.assign({day:'numeric',month:'long'},t.getFullYear()!==now.getFullYear()?{year:'numeric'}:{}))} (yaklaşık ${wks} hafta).`;
}
/* Kalori kontrolü (Vücut): son 21 günün (bugün hariç) yemek günlüğü ve tartı eğiliminden gerçek günlük harcamayı tahmin eder:
   harcama ≈ ortalama alım − günlük kilo değişimi × 7700 kcal. Hedef türüne ve hızına göre kalori aralığı önerir.
   Sadece "Bu aralığı kullan"a dokunulursa cfg.kcalLo/kcalHi (karbonhidrat hedefi varsa o da aynı farkla) değişir; yeni veri alanı yok.
   800 kcal altındaki günler eksik yazılmış sayılır ve hesaba girmez. */
const KK_GUN=21,KK_MIN=10;
function kalKontrol(L,c){
  if(typeof dayLog!=='function'||typeof sums!=='function')return null;
  const [y,mo,d]=today().split('-').map(Number),now=new Date(y,mo-1,d);
  let n=0,top=0;
  for(let i=1;i<=KK_GUN;i++){const k=sums(dayLog(fmt(new Date(y,mo-1,d-i)))).kcal;if(k>=800){n++;top+=k}}
  if(n<KK_MIN)return {msg:T`Kalori kontrolü için son 3 haftada en az ${KK_MIN} günün tüm öğünlerini günlüğe yaz (şu an ${n} gün).`};
  const pts=[];
  L.forEach((p,i)=>{const [py,pm,pd]=p.d.split('-').map(Number),x=(now-new Date(py,pm-1,pd))/864e5;if(x>=0&&x<=28)pts.push([-x,avg7(L,i)])});
  if(pts.length<3||pts[pts.length-1][0]-pts[0][0]<13)return {msg:T('Kalori kontrolü için son 4 haftada en az 2 haftaya yayılan tartı gerekli.')};
  if(-pts[pts.length-1][0]>7)return {oz:T('Yeni bir tartı gerekli'),msg:T('Kalori kontrolü için yeni bir tartı gir.')};
  const k=pts.length,mx=pts.reduce((s,p)=>s+p[0],0)/k,my=pts.reduce((s,p)=>s+p[1],0)/k;
  let sxy=0,sxx=0;pts.forEach(([x,v])=>{sxy+=(x-mx)*(v-my);sxx+=(x-mx)**2});
  const r=sxy/sxx,yer=top/n,tdee=yer-r*7700,wk=r*7;
  if(tdee<1200||tdee>5000)return {oz:T('Tahmin tutarsız çıktı'),msg:T`Tahmini harcama tutarsız çıktı (~${nk(Math.round(tdee/50)*50)} kcal). Günlüğe tüm öğünleri yazdığından emin ol.`};
  const m=MODE(c),sg=x=>(x>=0.05?'+':x<=-0.05?'−':'')+nf(Math.abs(x));
  const tw=m==='cut'?-(((c.lossLo||0)+(c.lossHi||0))/2||0.5):m==='bulk'?(hasRange(c,'gain')?(c.gainLo+c.gainHi)/2:0.25):0;
  let mid=tdee+tw*1100,alt=false;
  const floor=Math.max(1200,tdee*0.75);if(mid<floor){mid=floor;alt=true}
  const lo=Math.round((mid-100)/50)*50,hi=Math.min(6000,lo+200),cur=(c.kcalLo+c.kcalHi)/2;
  const txt=T`Son 3 hafta: günlüğe yazdığın ${n} günde ortalama ${nk(Math.round(yer/10)*10)} kcal yedin, kilon haftada ${sg(wk)} kg değişti. Tahmini günlük harcaman: ~${nk(Math.round(tdee/50)*50)} kcal.`;
  const hedef=m==='koru'?T('Kilonu korumak'):T`Haftada ${sg(tw)} kg`;
  const ok=Math.abs((lo+hi)/2-cur)<100;
  const oner=ok?T`${hedef} için kalori aralığın (${nk(c.kcalLo)}–${nk(c.kcalHi)} kcal) uygun. Böyle devam.`
    :alt?T`Önerilen: ${nk(lo)}–${nk(hi)} kcal (harcamanın çok altına inmemek için). Şu an: ${nk(c.kcalLo)}–${nk(c.kcalHi)} kcal. ${hedef} için kaloriyi daha da düşürme; adım ve kardiyoyu artır.`
    :T`${hedef} için önerilen: ${nk(lo)}–${nk(hi)} kcal. Şu an: ${nk(c.kcalLo)}–${nk(c.kcalHi)} kcal.`;
  return {txt,oner,v:ok?null:{kcalLo:lo,kcalHi:hi}};
}
let kkV=null;
function renderKK(L,c){
  const R=L.length&&!c.hy?kalKontrol(L,c):null;kkV=R&&R.v;
  $('kkCard').hidden=!R;if(!R)return;
  $('kkTxt').textContent=R.msg||R.txt;$('kkOner').textContent=R.oner||'';$('kkOner').hidden=!R.oner;$('kkUse').hidden=!kkV;
  $('kkS').textContent=kkV?T`Önerilen: ${nk(kkV.kcalLo)}–${nk(kkV.kcalHi)} kcal`:R.msg?R.oz||T('Tahmin için daha çok kayıt gerekli'):T('Kalori aralığın uygun');
  $('kkS').classList.toggle('kkv',!!kkV);
}
$('kkUse').addEventListener('click',()=>{
  if(!kkV)return;
  const c=C(),old=S.cfg?JSON.parse(JSON.stringify(S.cfg)):null,v=Object.assign({},kkV);
  if(hasRange(c,'carb')){const dk=((v.kcalLo+v.kcalHi)-(c.kcalLo+c.kcalHi))/2/4;v.carbLo=Math.max(0,Math.round((c.carbLo+dk)/5)*5);v.carbHi=Math.max(v.carbLo,Math.round((c.carbHi+dk)/5)*5)}
  S.cfg=Object.assign({},old||{},v);save();
  undoBar(T`Kalori aralığın ${nk(v.kcalLo)}–${nk(v.kcalHi)} kcal oldu.`,()=>{if(old)S.cfg=old;else delete S.cfg;save()});
});
/* Vücut kitle indeksi: 7 günlük ortalama kilo ve "Hedeflerimi hesapla"da bu cihazda yazılan boy (vucut.js olBoy); boy yoksa boş */
function wBmi(kg){
  const cm=typeof olBoy==='function'?olBoy():null;if(!cm||!kg)return '';
  const b=Math.round(kg/((cm/100)**2)*10)/10;
  const k=b<18.5?T('zayıf aralıkta (18,5 altı)'):b<25?T('normal aralıkta (18,5–25)'):b<30?T('fazla kilolu aralığında (25–30)'):T('obezite aralığında (30 ve üstü)');
  return T`Vücut kitle indeksi: ${nf(b)} · ${k}.`;
}
/* Haftalık antrenman programını metin olarak paylaş: Pazartesi'den başlayarak antrenman günleri, saat, hareketler (set × tekrar) */
const DAYN=[T('Pazar'),T('Pazartesi'),T('Salı'),T('Çarşamba'),T('Perşembe'),T('Cuma'),T('Cumartesi')];
function planShareText(c){
  const wk=WK(),L=[T('Antrenman programım')];
  for(const d of [1,2,3,4,5,6,0]){
    const w=wk[c.days[d]];if(!w||!Array.isArray(w.x))continue;
    L.push('',DAYN[d]+' · '+adG(w.n)+(c.times&&c.times[d]?' · '+c.times[d]:''));
    for(const x of w.x)if(x&&x[0])L.push('- '+adG(x[0])+(x[1]?' '+(x[2]?x[1]+' × '+rpG(x[2]):T`${x[1]} set`):''));
  }
  return L.length>1?L.join('\n'):'';
}
$('planShare').addEventListener('click',async()=>{
  const txt=planShareText(C());if(!txt){$('planShareM').textContent=T('Programında antrenman günü yok.');return}
  try{
    if(navigator.share){await navigator.share({title:T('Antrenman programım'),text:txt});return}
    await navigator.clipboard.writeText(txt);$('planShareM').textContent=T('Program kopyalandı.');
  }catch(x){if(!(x&&x.name==='AbortError'))$('planShareM').textContent=T('Paylaşılamadı.')}
});
function syncWDate(){const t=today(),i=$('wDate');i.max=t;if(!i.value||i.value>t)i.value=t}
function renderWeight(){
  syncWDate();const L=sortedW();
  renderKK(L,C());
  $('wCsv').hidden=$('wLs').hidden=!L.length;
  /* Boş kutu ve boş grafik yerine tek cümle: 0 tartıda sayılar, 2'den az tartıda grafik gizli */
  $('wStats').hidden=!L.length;$('wChC').hidden=L.length<2;$('wBos').hidden=L.length>=2;
  $('wBos').textContent=!cpHazir()?T('Yükleniyor…'):L.length?T('Bir gün daha tartıl, grafiğin burada çıksın.'):T('Kilonu yaz; ikinci tartıdan sonra grafiğin burada çıkar. En doğrusu sabah, tuvaletten sonra, aç karnına.');
  if(!L.length){$('wHy').hidden=true;aoRender();$('wWk').hidden=true;$('wHed').hidden=true;$('wNew').hidden=true;$('wMore').hidden=true;$('stLast').textContent='–';$('stAvg').textContent='–';$('stLeft').textContent='–';$('wList').innerHTML='';wGecUI();drawChart();return}
  const last=L[L.length-1].kg,a=avg7(L,L.length-1);
  $('stLast').textContent=nf(last);$('stAvg').textContent=nf(a);
  const c=C(),m=MODE(c),d=m==='bulk'?c.goalLo-a:m==='koru'?(a>c.goalHi?a-c.goalHi:c.goalLo-a):a-c.goalHi;
  $('stLeft').textContent=d<=0?T('Hedefte'):nf(d)+' kg';$('stLeftB').hidden=!!c.hy;$('wHy').hidden=!cpHedefSor();
  const eta=c.hy?'':goalEta(L,c);$('wEta').textContent=eta;$('wEta').hidden=!eta;
  const bmi=wBmi(a);$('wBmi').textContent=bmi;$('wBmi').hidden=!bmi;
  /* İlerleme (kapalı başlık): özet satırında yüzde ve çubuk; değişim, ara hedef, varış tahmini ve kitle indeksi içinde */
  const pg=wProgress(L,c),pct=pg?pg.pct:null,ms=pg&&pg.ms;
  $('wHed').hidden=!pg&&!bmi&&(!eta||L.length<2);
  $('wHedS').textContent=pct!=null?T`Hedefe giden yol: %${pct} tamam`:pg?T('Başlangıçtan bu yana değişim'):bmi?T('Vücut kitle indeksin'):T('Hedefine varış tahmini');
  $('wProgT').hidden=!pg;$('wProgT').textContent=pg?pg.txt:'';
  $('wProgB').hidden=pct==null;$('wProgI').style.width=(pct||0)+'%';
  $('wProgM').hidden=!(ms&&ms.txt);$('wProgM').textContent=ms?ms.txt:'';
  $('wProgK').innerHTML=ms?ms.ticks.map(x=>`<b style="left:${x}%"></b>`).join(''):'';
  const ex=wExtreme(L,m);$('wNew').hidden=!(wNew&&ex&&ex.d===wNew);
  if(!$('wNew').hidden)$('wNew').textContent=(m==='bulk'?T`Yeni en yüksek kilo: ${nf(ex.kg)} kg. Tebrikler!`:T`Yeni en düşük kilo: ${nf(ex.kg)} kg. Tebrikler!`);
  $('wMore').hidden=L.length<=W_KISA;$('wMore').textContent=wAll?T`Sadece son ${W_KISA} tartıyı göster`:T`Tüm tartıları göster (${L.length})`;
  $('wList').innerHTML=(wAll?L:L.slice(-W_KISA)).reverse().map(p=>`<li><span>${esc(pretty(p.d))}</span><span>${ex&&ex.d===p.d?`<i class="wlo">${m==='bulk'?T('En yüksek'):T('En düşük')}</i>`:''}<b class="num">${esc(nf(p.kg))} kg</b><button class="x" data-del="${esc(p.d)}" aria-label="${T('Sil')}">×</button></span></li>`).join('');
  $('wLsS').textContent=T`${L.length} tartı${ex?' · '+(m==='bulk'?T('en yüksek')+' ':T('en düşük')+' ')+nf(ex.kg)+' kg':''}`;
  wWeeks(L,c);aoRender();wGecUI();
  drawChart();
}
/* İlerleme ve geçmiş kartı (kapalı başlıklar): içinde gösterilecek bölüm yoksa gizli */
function wGecUI(){$('wGec').hidden=['wHed','kkCard','wWk','aoCard','wLs'].every(i=>$(i).hidden)}
/* Haftalık ortalamalar (sadece gösterim): Pazartesi–Pazar haftalarının tartı ortalaması ve bir önceki haftaya göre değişim.
   Önceki hafta hemen öncekiyse ve hedef türü cut/bulk ise değişim hedef hızındaysa "hedefte" yazar. En çok son 8 hafta. */
function wMon(d){const [y,m,dd]=d.split('-').map(Number),x=new Date(y,m-1,dd);x.setDate(dd-(x.getDay()+6)%7);return fmt(x)}
function wWeeks(L,c){
  const g={};for(const p of L){const k=wMon(p.d);(g[k]=g[k]||[]).push(p.kg)}
  const ks=Object.keys(g).sort(),box=$('wWk');
  if(ks.length<2){box.hidden=true;$('wWkL').innerHTML='';return}
  const m=MODE(c),lo=m==='bulk'?c.gainLo:m==='cut'?-c.lossHi:null,hi=m==='bulk'?c.gainHi:m==='cut'?-c.lossLo:null;
  const av=k=>g[k].reduce((a,b)=>a+b,0)/g[k].length;
  const rows=ks.map((k,i)=>{
    const a=av(k),p=i?ks[i-1]:null,[y,mm,dd]=k.split('-').map(Number),nx=fmt(new Date(y,mm-1,dd-7));
    const d=p?Math.round((a-av(p))*10)/10:null,ok=d!=null&&p===nx&&lo!=null&&isFinite(lo)&&isFinite(hi)&&d>=Math.min(lo,hi)-0.05&&d<=Math.max(lo,hi)+0.05;
    return {k,a,n:g[k].length,d,ok};
  }).slice(-8).reverse();
  box.hidden=false;
  $('wWkL').innerHTML=rows.map(r=>`<li><div class="kasr"><span>${T`${esc(agDay(r.k))} haftası`} <span class="mute">· ${T`${r.n} tartı`}</span></span><span class="num">${r.ok?`<i class="wlo">${T('Hedefte')}</i>`:''}<b>${esc(nf(r.a))} kg</b>${r.d!=null?` <span class="mute">${esc((r.d>0?'+':r.d<0?'−':'±')+nf(Math.abs(r.d)))}</span>`:''}</span></div></li>`).join('');
  const r0=rows[0];$('wWkS').textContent=T`${agDay(r0.k)} haftası ${nf(r0.a)} kg${r0.d!=null?' ('+(r0.d>0?'+':r0.d<0?'−':'±')+nf(Math.abs(r0.d))+')':''}`;
  const tg=lo!=null&&isFinite(lo)&&isFinite(hi);
  $('wWkT').textContent=`${T`Değişim: bir önceki haftanın ortalamasına göre.${tg?` ${T`Hedef hızın: haftada ${nf(Math.min(Math.abs(lo),Math.abs(hi)))}–${nf(Math.max(Math.abs(lo),Math.abs(hi)))} kg ${m==='bulk'?T('artış.'):T('kayıp.')}`}`:''}`}`;
}
/* Aylık özet (sadece gösterim): seçili ayın antrenman günü/set, tartı ortalaması ve önceki aya göre değişim,
   günlük tutulan gün ve o günlerin ortalama kalori/proteini. Veri olan aylar arasında ‹ › ile gezilir. */
let aoAy=null;
function aoMonths(){
  const m=new Set();
  for(const d of Object.keys(S.sets||{}))if(ISO.test(d)&&Object.values(S.sets[d]||{}).some(a=>Array.isArray(a)&&a.some(Boolean)))m.add(d.slice(0,7));
  for(const p of S.w||[])if(p&&ISO.test(p.d))m.add(p.d.slice(0,7));
  for(const d of Object.keys(S.log||{}))if(ISO.test(d)&&Array.isArray(S.log[d])&&S.log[d].length)m.add(d.slice(0,7));
  const t=today().slice(0,7);return [...m].filter(x=>x<=t).sort();
}
function aoStats(ay){
  const o={g:0,n:0,v:0,w:[],fd:0,k:0,p:0};
  for(const [d,st] of Object.entries(S.sets||{})){if(d.slice(0,7)!==ay||!ISO.test(d)||!st)continue;let k=0;for(const [nm,a] of Object.entries(st))if(Array.isArray(a)){k+=a.filter(Boolean).length;o.v+=rpDay(d,nm).vol}if(k){o.g++;o.n+=k}}
  for(const p of S.w||[])if(p&&typeof p.kg==='number'&&String(p.d).slice(0,7)===ay)o.w.push(p.kg);
  if(typeof dayLog==='function'){const [y,m]=ay.split('-').map(Number),last=new Date(y,m,0).getDate();
    for(let i=1;i<=last;i++){const s=sums(dayLog(ay+'-'+String(i).padStart(2,'0')));if(s.kcal>0){o.fd++;o.k+=s.kcal;o.p+=s.p}}}
  return o;
}
function aoRender(){
  const ms=aoMonths(),box=$('aoCard');
  if(!ms.length){box.hidden=true;return}
  if(!aoAy||!ms.includes(aoAy))aoAy=ms[ms.length-1];
  const i=ms.indexOf(aoAy),o=aoStats(aoAy),pv=i>0?aoStats(ms[i-1]):null;
  const [y,m]=aoAy.split('-').map(Number),av=a=>a.reduce((x,z)=>x+z,0)/a.length;
  box.hidden=false;$('aoAy').textContent=new Date(y,m-1,1).toLocaleDateString(YEREL,{month:'long',year:'numeric'});
  $('aoS').textContent=$('aoAy').textContent+(o.g?` · ${T`${o.g} antrenman günü`}`:'');
  $('aoPrev').disabled=i<=0;$('aoNext').disabled=i>=ms.length-1;
  const rows=[[T('Antrenman'),o.g?`${T`${o.g} gün · ${o.n} set${o.v?` · ${T`${nk(Math.round(o.v))} kg hacim`}`:''}`}`:T('Yok')]];
  if(o.w.length){const a=av(o.w),d=pv&&pv.w.length?Math.round((a-av(pv.w))*10)/10:null;rows.push([T('Tartı ortalaması'),`${T`${nf(a)} kg · ${o.w.length} tartı${d!=null?` · ${T`önceki aya göre ${d>0?'+':d<0?'−':'±'}${nf(Math.abs(d))} kg`}`:''}`}`])}
  rows.push([T('Beslenme günlüğü'),o.fd?T`${o.fd} gün · ort. ${nk(Math.round(o.k/o.fd/10)*10)} kcal, ${nk(Math.round(o.p/o.fd))} g protein`:T('Yok')]);
  $('aoL').innerHTML=rows.map(([k,v])=>`<li><div class="aor"><span class="mute fsm">${esc(k)}</span><span class="num">${esc(v)}</span></div></li>`).join('');
}
$('aoPrev').addEventListener('click',()=>{const ms=aoMonths(),i=ms.indexOf(aoAy);if(i>0){aoAy=ms[i-1];aoRender()}});
$('aoNext').addEventListener('click',()=>{const ms=aoMonths(),i=ms.indexOf(aoAy);if(i>=0&&i<ms.length-1){aoAy=ms[i+1];aoRender()}});
/* Kilo ilerlemesi (sadece gösterim, veri yok): ilk tartıdan bugünkü 7 günlük ortalamaya değişim ve hedefe giden yolun yüzdesi.
   Hedef: yağ vermede goalHi, kas kazanmada goalLo; korumada gösterilmez. */
function wProgress(L,c){
  const m=MODE(c);if(m==='koru'||L.length<2)return null;
  const st=L[0].kg,a=avg7(L,L.length-1),dk=a-st,tgt=m==='bulk'?c.goalLo:c.goalHi;
  const [y,mo,d]=L[0].d.split('-').map(Number),wk=Math.max(1,Math.round((new Date()-new Date(y,mo-1,d))/6048e5));
  const txt=T`Başlangıçtan bu yana ${Math.abs(dk)<0.05?T('değişim yok'):(dk>0?'+':'−')+nf(Math.abs(dk))+' kg'} (${nf(st)} → ${nf(a)}, ${wk} haftada).`;
  let pct=null;
  const all=m==='bulk'?tgt-st:st-tgt,done=m==='bulk'?a-st:st-a;
  let ms=null;
  if(typeof tgt==='number'&&isFinite(tgt)&&all>0){
    pct=Math.max(0,Math.min(100,Math.round(done/all*100)));
    /* Ara hedefler: başlangıçla hedef arasındaki yuvarlak kilolar (yol 4 kg'a kadar 1, 15 kg'a kadar 2, üstü 5 kg arayla) */
    const step=all<=4?1:all<=15?2:5,up=m==='bulk',lv=[];
    for(let v=up?Math.floor(st/step)*step+step:Math.ceil(st/step)*step-step;up?v<tgt:v>tgt;v+=up?step:-step)if(Math.abs(v-st)>=0.5&&Math.abs(v-tgt)>=0.5)lv.push(v);
    lv.push(tgt);
    const reached=v=>up?a>=v:a<=v,nx=lv.find(v=>!reached(v)),got=lv.filter(reached);
    ms={ticks:lv.slice(0,-1).map(v=>Math.round(Math.abs(v-st)/all*1000)/10),
      txt:nx==null?'':`${T`Sıradaki ara hedef: ${nf(nx)} kg (${nf(Math.abs(nx-a))} kg kaldı)${got.length?`. ${T`Geçtiklerin: ${got.map(v=>nf(v)).join(', ')} kg.`}`:'.'}`}`};
  }
  return {txt,pct,ms};
}
/* En düşük (yağ vermede) ya da en yüksek (kas kazanmada) tartı; eşitlikte en yenisi. Korumada yok. */
function wExtreme(L,m){
  if(m==='koru'||L.length<2)return null;
  let b=null;for(const p of L)if(!b||(m==='bulk'?p.kg>=b.kg:p.kg<=b.kg))b=p;
  return b;
}
window.addEventListener('hashchange',()=>{wNew=null;$('wNew').hidden=true});
function drawChart(){
  const s=$('chart'),Wd=s.clientWidth,H=s.clientHeight;if(!Wd)return;
  const L=sortedW();
  if(L.length<2){s.innerHTML='';return}
  const pl=34,pr=10,pt=10,pb=24;
  const t0=+new Date(L[0].d),t1=+new Date(L[L.length-1].d);
  /* Hedef, kaydedilen aralıktan çok uzaksa eksene katılmaz: yoksa çizgi bir kenara sıkışır ve değişim okunmaz.
     O zaman bant yerine alt satırda yönüyle birlikte "Hedef 72–74 kg ↓" yazar. */
  const cg=C(),ks=L.map(p=>p.kg),mn=Math.min(...ks),mx=Math.max(...ks),uzak=!cg.hy&&Math.max(mn-cg.goalHi,cg.goalLo-mx)>Math.max(4,mx-mn),bant=!uzak&&!cg.hy;
  const lo=Math.floor((!bant?mn:Math.min(mn,cg.goalLo))-1),hi=Math.ceil((!bant?mx:Math.max(mx,cg.goalHi))+1);
  const X=d=>pl+(new Date(d)-t0)/((t1-t0)||1)*(Wd-pl-pr),Y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb);
  let g=!bant?'':`<rect x="${pl}" y="${Y(cg.goalHi)}" width="${Wd-pl-pr}" height="${Math.max(0,Y(cg.goalLo)-Y(cg.goalHi))}" fill="var(--acc)" opacity=".14"/>`;
  if($('bandW'))$('bandW').hidden=!bant;
  const step=hi-lo>20?5:hi-lo>8?2:1;
  for(let v=lo;v<=hi;v+=step)g+=`<line x1="${pl}" x2="${Wd-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" fill="var(--mute)" style="font-size:11px">${v}</text>`;
  g+=`<polyline fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="3 3" points="${L.map(p=>X(p.d)+','+Y(p.kg)).join(' ')}"/>`;
  g+=`<polyline fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" points="${L.map((p,i)=>X(p.d)+','+Y(avg7(L,i))).join(' ')}"/>`;
  g+=L.map(p=>`<circle cx="${X(p.d)}" cy="${Y(p.kg)}" r="3" fill="var(--ink)"/>`).join('');
  if(uzak)g+=`<text class="uzak" x="${(pl+Wd-pr)/2}" y="${H-6}" text-anchor="middle" fill="var(--acc)" style="font-size:12px;font-weight:600">${T`Hedef ${esc(cg.goalLo===cg.goalHi?nk(cg.goalLo):nk(cg.goalLo)+'–'+nk(cg.goalHi))} kg ${cg.goalHi<mn?'↓':'↑'}`}</text>`;
  g+=`<text x="${pl}" y="${H-6}" fill="var(--mute)" style="font-size:11px">${esc(pretty(L[0].d))}</text><text x="${Wd-pr}" y="${H-6}" text-anchor="end" fill="var(--mute)" style="font-size:11px">${esc(pretty(L[L.length-1].d))}</text>`;
  s.innerHTML=g;
}
const ro=new ResizeObserver(drawChart);ro.observe($('fig'));
$('wForm').addEventListener('submit',e=>{
  e.preventDefault();const v=parseFloat(String($('wIn').value).replace(',','.'));
  if(isNaN(v))return formHata('wErr',T('Kilonu sayı olarak yaz (örn. 78,4).'),$('wIn'));
  if(v<40||v>200)return formHata('wErr',T('Kilo 40–200 kg arasında olmalı.'),$('wIn'));
  formHata('wErr','');
  syncWDate();const d=$('wDate').value;
  const kg=Math.round(v*10)/10,m=MODE(C()),prev=S.w.filter(p=>p.d!==d);
  wNew=prev.length&&m!=='koru'&&prev.every(p=>m==='bulk'?kg>p.kg:kg<p.kg)?d:null;
  S.w=prev;S.w.push({d,kg});
  $('wIn').value='';$('wDate').value=today();save();
});
$('wMore').addEventListener('click',()=>{wAll=!wAll;renderWeight()});
/* Tartıları ve ölçüleri CSV olarak indir (Excel'de açılır: ; ayraç, virgüllü ondalık, UTF-8 BOM). Sadece okur. */
function wCsv(){
  const L=sortedW(),body=S.body||{},dec=v=>v==null?'':String(v).replace('.',',');
  const days=[...new Set(L.map(p=>p.d).concat(Object.keys(body).filter(d=>ISO.test(d)&&['bel','gog','kol'].some(k=>typeof (body[d]||{})[k]==='number'))))].sort();
  const rows=[[T('Tarih'),T('Kilo (kg)'),T('7 gün ortalaması (kg)'),T('Bel (cm)'),T('Göğüs (cm)'),T('Kol (cm)')]];
  for(const d of days){
    const i=L.findIndex(p=>p.d===d),o=body[d]&&typeof body[d]==='object'?body[d]:{},n=k=>typeof o[k]==='number'&&isFinite(o[k])?o[k]:null;
    rows.push([d,i<0?'':dec(L[i].kg),i<0?'':dec(Math.round(avg7(L,i)*10)/10),dec(n('bel')),dec(n('gog')),dec(n('kol'))]);
  }
  return '\ufeff'+rows.map(r=>r.join(';')).join('\r\n')+'\r\n';
}
$('wCsv').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([wCsv()],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='y-kilo-'+today()+'.csv';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('wList').addEventListener('click',e=>{
  const b=e.target.closest('[data-del]');if(!b)return;
  const p=S.w.find(x=>x.d===b.dataset.del);if(!p)return;
  S.w=S.w.filter(x=>x!==p);save();
  undoBar(T`${pretty(p.d)} tartısı silindi.`,()=>{S.w=S.w.filter(x=>x.d!==p.d);S.w.push(p);save()});
});

/* Plan: haftalık programda kas grubu başına set (program.js kasOf); sadece gösterim */
function planKas(c){
  const box=$('planKas'),o={},w=WK();
  if(typeof kasOf==='function')for(const d of [0,1,2,3,4,5,6]){const x=w[c.days[d]];if(!x)continue;for(const [n,sc] of x.x){const g=kasOf(n);if(g)o[g]=(o[g]||0)+(+sc||0)}}
  const on=KAS_SIRA.filter(g=>o[g]),off=KAS_SIRA.filter(g=>!o[g]);
  box.hidden=!on.length;if(!on.length){$('planKasB').innerHTML='';return}
  const az=on.filter(g=>o[g]<10),cok=on.filter(g=>o[g]>20);
  $('planKasS').textContent=[az.length&&T('Az:')+' '+az.join(', '),cok.length&&T`Çok: ${cok.join(', ')}`].filter(Boolean).join(' · ')||(off.length?T('Planındakiler iyi aralıkta'):T('Hepsi iyi aralıkta'));
  $('planKasB').innerHTML=`<ul class="ghl">${on.map(g=>`<li><div class="kasr"><span>${esc(g)}</span><span class="num mute">${T`${o[g]} set`}${o[g]<10?' · '+T('az'):o[g]>20?' · '+T('çok'):''}</span></div></li>`).join('')}</ul><p class="mute fsm" style="margin:8px 0 0">${T`Kas başına haftada 10–20 set çoğu kişi için iyi bir aralık.${off.length?` ${T`Planında olmayan: ${esc(off.join(', '))}.`}`:''}`}</p>`;
}
function renderLabels(){
  const c=C(),r=(a,b)=>a===b?nk(a):nk(a)+'–'+nk(b);
  const m=MODE(c),gr=hasRange(c,'gain');
  const L=sortedW(),avg=L.length?avg7(L,L.length-1):null;
  $('stLeftL').textContent=T`Hedefe (${nk(m==='bulk'||(m==='koru'&&avg!=null&&avg<c.goalLo)?c.goalLo:c.goalHi)} kg)`;$('bandL').textContent=r(c.goalLo,c.goalHi)+' kg';
  $('planLead').textContent=c.hy?(cpHedefSor()?T('Kalori, protein ve kilo hedefin henüz yok. Birkaç soruyla hesaplayabilirsin.'):yukYazi()):m==='koru'?T`Hedef: kilonu ${r(c.goalLo,c.goalHi)} kg arasında korumak.`
    :m==='bulk'?`${T`Hedef: ${r(c.goalLo,c.goalHi)} kg, kas kazanarak${gr?` ${T`haftada ${r(c.gainLo,c.gainHi)} kg artış.`}`:' '+T('yavaşça kilo almak.')}`}`
    :`${T`Hedef: ${r(c.goalLo,c.goalHi)} kg${c.lossHi>0?`, ${T`haftada ${r(c.lossLo,c.lossHi)} kg kayıp.`}`:'.'}`}`;
  $('planHy').hidden=!cpHedefSor();$('planRD').hidden=!!c.hy;
  const rows=c.hy?[]:[[T('Kalori'),T`${r(c.kcalLo,c.kcalHi)} kcal/gün`],[T('Protein'),T`${r(c.protLo,c.protHi)} g/gün`]];
  if(hasRange(c,'fat'))rows.push([T('Yağ'),T`${r(c.fatLo,c.fatHi)} g/gün`]);
  if(hasRange(c,'carb'))rows.push([T('Karbonhidrat'),T`${r(c.carbLo,c.carbHi)} g/gün`]);
  if(m==='cut')rows.push([T('Kilo kaybı'),c.lossHi>0?T`${r(c.lossLo,c.lossHi)} kg/hafta`:'—']);
  if(m==='bulk')rows.push([T('Kilo artışı'),gr?T`${r(c.gainLo,c.gainHi)} kg/hafta`:'—']);
  rows.push([T('Antrenman'),[1,2,3,4,5,6,0].filter(d=>c.days[d]).map(d=>SHORT[d]).join(', ')||'—'],[T('Adım'),m==='cut'?T('8–10 bin/gün'):T('7–10 bin/gün')],[T('Uyku'),T('7–9 saat')]);
  $('planT').innerHTML=rows.map(([a,b])=>`<tr><td>${esc(a)}</td><td class="num">${esc(b)}</td></tr>`).join('');
  const rules=m==='koru'?[T('2 haftalık ortalaman hedef aralığın dışına çıkarsa günde 100–150 kcal ayarla: artıyorsa azalt, düşüyorsa artır.'),T('Proteini her gün hedefte tut; kasını korumanın en önemli kısmı bu.'),T('Antrenmanda ağırlığı ya da tekrarı yavaş yavaş artır.'),T('Ayda bir bel çevreni ölç ve aynı ışıkta fotoğraf çek.')]
   :m==='bulk'?[T('2 hafta üst üste ortalama artmazsa: günde 100–150 kcal artır.'),T`Haftada ${nk(gr?c.gainHi:0.3)} kg'dan hızlı artıyorsan ya da bel çevren hızla büyüyorsa: günde 100–150 kcal azalt.`,T('Her antrenmanda ağırlığı ya da tekrarı biraz artırmaya çalış; kas büyümesinin ana sinyali bu.'),T('Hedefe ulaşınca ya da bel çevren belirgin artınca 1–2 hafta koruma kalorisinde kal, sonra karar ver.'),T('Ayda bir bel çevreni ölç ve aynı ışıkta fotoğraf çek.')]
   :[T('2 hafta üst üste ortalama düşmezse: günde 150–200 kcal azalt ya da haftada 2–3 kez 20–30 dk tempolu kardiyo ekle.'),T`Haftada ${nk(Math.max(1,c.lossHi))} kg'dan hızlı düşüyorsan ya da gücün belirgin azalıyorsa: günde 150–200 kcal artır.`,T`${nk(c.kcalLo)} kcal'nin altına inmeden önce adım ve kardiyoyu artır.`,T('Hedefe ulaşınca 1–2 hafta koruma kalorisinde ara ver, sonra devam et ya da yavaşça kilo al.'),T('Ayda bir bel çevreni ölç ve aynı ışıkta fotoğraf çek.')];
  /* Kalori kontrolü kayıtlardan hesap yapabiliyorsa sabit kalori öğütleri (listenin başındakiler) gizlenir: iki ayrı sayı söylenmesin */
  const kk=L.length&&!c.hy?kalKontrol(L,c):null,kkVar=!!kk&&!kk.msg;
  if(kkVar)rules.splice(0,m==='koru'?1:m==='bulk'?2:3);
  $('planRS').textContent=kkVar?T('Kalori önerin: Vücut › Kalori kontrolü'):T('Kaloriyi ne zaman değiştireceğin');
  $('planR').innerHTML=rules.map(t=>`<li>${esc(t)}</li>`).join('');
  planKas(c);
  /* Örnek plandayken asıl düğme "Yeni program", kendi planında (ve veri yüklenene kadar) "Planımı düzenle" */
  const kendi=!cpHazir()||!!(S.cfg&&S.cfg.saved);
  $('planOr').hidden=kendi;$('planEd').className=`${kendi?'btn':'ghost'} plbtn`;$('planYeni').className=`${kendi?'ghost':'btn'} plbtn`;
  /* Beslenme › Seçim kuralları ve antrenman notu hedef türüne göre */
  const fr=m==='bulk'?[T('Her öğünde bir protein olsun: tavuk, köfte, balık, yumurta, yoğurt, baklagil.'),T('Ekmek, pilav, makarna, yulaf ve patatesi azaltma; antrenman günlerinde biraz artırabilirsin.'),T('Doymakta zorlanıyorsan kuruyemiş, fıstık ezmesi, süt ya da kefir gibi yoğun kalorili şeyler ekle.'),T('Hamur işi, kızartma ve tatlı haftada 1–2 kez; kaloriyi temiz yemeklerden almaya çalış.')]
   :m==='koru'?[T('Önce protein seç: ızgara tavuk, köfte, balık, yumurta, baklagil.'),T('Ekmek, pilav ve makarnada normal porsiyon, salata ve sebze serbest.'),T('Hamur işi, kızartma ve tatlı haftada 1–2 kez.'),T('Kola ve meyve suyu yerine su, maden suyu, ayran, şekersiz çay.')]
   :[T('Önce protein seç: ızgara tavuk, köfte, balık, yumurta, baklagil.'),T('Hamur işi, kızartma ve tatlı haftada en fazla 1–2 kez.'),T('Ekmek, pilav ve makarnada yarım porsiyon, salata ve sebze serbest.'),T('Kola ve meyve suyu yerine su, maden suyu, ayran, şekersiz çay.')];
  if($('fRules'))$('fRules').innerHTML=fr.map(t=>`<li>${esc(t)}</li>`).join('');
  if($('wNote'))$('wNote').textContent=m==='cut'?T('Yağ verirken ağırlığı düşürme; tekrar düşerse set sayısını 1 azalt.'):T('Ağırlığı ya da tekrarı her hafta biraz artırmaya çalış.');
}
function renderAll(){renderLabels();renderWorkout();renderWeight();if(typeof renderFood==='function')renderFood();if(typeof renderHafta==='function')renderHafta();if(typeof renderVucut==='function')renderVucut();if(typeof tkRender==='function')tkRender();renderGecmis()}

/* ---------- Plan ayarları ---------- */
let draftW={};
const wkOpts=()=>[['',T('Dinlenme')]].concat(Object.keys(draftW).map(id=>[id,adG(draftW[id].n)||T('Adsız antrenman')]));
/* Antrenmanlar kapalı kart olarak listelenir; dokununca açılır. Açık kartlar yeniden çizimde açık kalır. */
let wkOpen=new Set(),erOpen=new Set(); /* erOpen: açık hareketler (taslak satırın kendisi; sıra değişince de açık kalır) */
const erSum=e=>`<b>${esc(adG(String(e[0]).trim())||T('Yeni hareket'))}</b><span class="mute num">${esc(e[1])} × ${esc(rpG(e[2])||'—')}</span>`;
const wkSum=(id,w)=>{const ds=[1,2,3,4,5,6,0].filter(d=>{const el=$('cDays').querySelector(`select[data-day="${d}"]`);return el&&el.value===id}).map(d=>SHORT[d]);
  return `<b>${esc(adG(w.n)||T('Adsız antrenman'))}</b><span class="mute">${T`${w.x.length} hareket`}${ds.length?' · '+ds.join(', '):''}</span>`};
function wkRows(){
  $('cWk').innerHTML=Object.keys(draftW).map(id=>{const w=draftW[id];return `<details class="wk" data-w="${esc(id)}"${wkOpen.has(id)?' open':''}><summary>${wkSum(id,w)}</summary><div class="wkb">
   <div class="wh"><input data-wf="n" value="${esc(adG(w.n))}" placeholder="${T('Antrenman adı')}" aria-label="${T('Antrenman adı')}"><input data-wf="s" value="${esc(adG(w.s))}" placeholder="${T('Odak (örn. Güç)')}" aria-label="${T('Odak')}"></div>
   ${w.x.map((e,i)=>`<details class="erow" data-e="${i}"${erOpen.has(e)?' open':''}><summary>${erSum(e)}</summary><div class="erb"><input data-ef="0" value="${esc(adG(e[0]))}" placeholder="${T('Hareket adı (yaz ya da seç)')}" aria-label="${T('Hareket adı')}" list="exLib" autocomplete="off"><div class="step"><button type="button" data-sm="-1" aria-label="${T('Seti azalt')}">−</button><input data-ef="1" type="number" inputmode="numeric" min="1" max="10" value="${esc(e[1])}" placeholder="${T('Set')}" aria-label="${T('Set sayısı')}"><button type="button" data-sm="1" aria-label="${T('Seti artır')}">+</button></div><input data-ef="2" value="${esc(rpG(e[2]))}" placeholder="${T('Tekrar (8–10)')}" aria-label="${T('Tekrar')}" list="repLib" autocomplete="off"><div class="erow2"><select data-ef="3" aria-label="${T('Nerede yapılır')}">${Object.entries(YER).map(([k,l])=>`<option value="${k}"${(e[3]||yerDef(e[0]))===k?' selected':''}>${l}</option>`).join('')}</select><div class="emv"><button type="button" data-emv="-1" aria-label="${T('Hareketi yukarı taşı')}"${i?'':' disabled'}>↑</button><button type="button" data-emv="1" aria-label="${T('Hareketi aşağı taşı')}"${i<w.x.length-1?'':' disabled'}>↓</button></div><button class="x" type="button" data-erm="${i}" aria-label="${T('Hareketi sil')}">×</button></div></div></details>`).join('')}
   <div class="adds acts"><button class="lk" type="button" data-eadd>${T('+ Hareket ekle')}</button><button class="lk wrm" type="button" data-wrm>${T('Antrenmanı sil')}</button></div>
  </div></details>`}).join('')||`<p class="mute" style="margin:0">${T('Henüz antrenman yok.')}</p>`;
}
const wkSums=()=>{for(const el of $('cWk').querySelectorAll('.wk')){const id=el.dataset.w;if(draftW[id])el.querySelector('summary').innerHTML=wkSum(id,draftW[id])}};
function dayRows(c){
  const cur={};for(const el of $('cDays').querySelectorAll('select'))cur[el.dataset.day]=el.value;
  const tim={};for(const el of $('cDays').querySelectorAll('input'))tim[el.dataset.time]=el.value;
  $('cDays').innerHTML=[1,2,3,4,5,6,0].map(d=>{const v=d in cur?cur[d]:(c.days[d]||''),t=d in tim?tim[d]:(c.times[d]||'');return `<div class="drow"><b>${SHORT[d]}</b><select data-day="${d}" aria-label="${T`${FULL[d]} antrenmanı`}">${wkOpts().map(([id,l])=>`<option value="${esc(id)}"${(draftW[v]||!v?v:'')===id?' selected':''}>${esc(l)}</option>`).join('')}</select><input data-time="${d}" value="${esc(t)}" placeholder="${T('Saat')}" aria-label="${T`${FULL[d]} saati`}"></div>`}).join('');
  cfgSum();
}
$('cWk').addEventListener('input',e=>{
  const card=e.target.closest('.wk');if(!card)return;const w=draftW[card.dataset.w];
  if(e.target.dataset.wf){w[e.target.dataset.wf]=adK(e.target.value);if(e.target.dataset.wf==='n')wkSums();return}
  const r=e.target.closest('.erow');if(!r)return;const x=w.x[+r.dataset.e];x[+e.target.dataset.ef]=e.target.dataset.ef==='0'?adK(e.target.value):e.target.dataset.ef==='2'?rpK(e.target.value):e.target.value;r.querySelector('summary').innerHTML=erSum(x);
  /* Yer elle seçilmediyse hareket adına göre güncellenir */
  if(e.target.dataset.ef==='0'&&!x[3])r.querySelector('select[data-ef="3"]').value=yerDef(x[0]);
});
$('cWk').addEventListener('change',e=>{if(e.target.dataset.wf==='n'){dayRows(C());wkSums()}});
$('cWk').addEventListener('toggle',e=>{
  const r=e.target.closest('.erow');if(r){const w=draftW[r.closest('.wk').dataset.w],x=w&&w.x[+r.dataset.e];if(x)erOpen[r.open?'add':'delete'](x);return}
  const id=e.target.dataset&&e.target.dataset.w;if(!id)return;if(e.target.open)wkOpen.add(id);else wkOpen.delete(id)},true);
$('cDays').addEventListener('change',()=>{wkSums();cfgSum()});
$('cWk').addEventListener('click',e=>{
  const card=e.target.closest('.wk');if(!card)return;const id=card.dataset.w,w=draftW[id];
  const sm=e.target.closest('[data-sm]');
  if(sm){const r=sm.closest('.erow'),i=+r.dataset.e,v=Math.min(10,Math.max(1,(Math.round(+w.x[i][1])||1)+(+sm.dataset.sm)));w.x[i][1]=v;r.querySelector('input[data-ef="1"]').value=v;r.querySelector('summary').innerHTML=erSum(w.x[i]);return}
  /* Hareketin sırasını değiştir (antrenman kartında bu sırayla görünür); ad geçmişi satırla birlikte taşınır */
  const mv=e.target.closest('[data-emv]');
  if(mv){const i=+mv.closest('.erow').dataset.e,j=i+(+mv.dataset.emv);if(j<0||j>=w.x.length)return;[w.x[i],w.x[j]]=[w.x[j],w.x[i]];wkRows();
    const b=$('cWk').querySelector(`.wk[data-w="${CSS.escape(id)}"] .erow[data-e="${j}"] [data-emv="${mv.dataset.emv}"]`);if(b&&!b.disabled)b.focus();return}
  if(e.target.closest('[data-erm]')){w.x.splice(+e.target.closest('[data-erm]').dataset.erm,1);wkRows();wkSums()}
  else if(e.target.closest('[data-eadd]')){const y=['',3,'8–12'];w.x.push(y);erOpen.add(y);wkRows();wkSums();const rs=$('cWk').querySelectorAll(`.wk[data-w="${CSS.escape(id)}"] .erow input[data-ef="0"]`);if(rs.length)rs[rs.length-1].focus()}
  else if(e.target.closest('[data-wrm]')){delete draftW[id];wkRows();dayRows(C());wkSums()}
});
$('cAddWk').addEventListener('click',()=>{const id='W'+Date.now().toString(36);const y=['',3,'8–12'];draftW[id]={n:'',s:'',x:[y]};wkOpen.add(id);erOpen.add(y);wkRows();dayRows(C());wkSums();const ins=$('cWk').querySelectorAll('.wk input[data-wf="n"]');if(ins.length)ins[ins.length-1].focus()});
/* Hareket adı değişince kg ve set geçmişi yeni ada geçer. Eski ad başka bir antrenmanda hâlâ varsa kopyalanır, silinmez. */
function renameHistory(pairs,workouts){
  const used=new Set(Object.values(workouts).flatMap(w=>w.x.map(e=>e[0])));
  for(const [from,to] of pairs){
    if(from===to)continue;
    const keep=used.has(from);
    for(const f of ['notes','restEx']){
      const m=S.cfg&&S.cfg[f];
      if(!m||typeof m!=='object'||m[from]==null)continue;
      const o=Object.assign({},m);if(o[to]==null)o[to]=o[from];if(!keep)delete o[from];
      S.cfg=Object.assign({},S.cfg,{[f]:o});
    }
    if(S.kg[from]!=null&&S.kg[to]==null)S.kg[to]=S.kg[from];
    if(!keep)delete S.kg[from];
    for(const d of Object.keys(S.sets||{})){
      const day=S.sets[d];if(!day||!day[from])continue;
      const nd=Object.assign({},day);if(!nd[to])nd[to]=nd[from];if(!keep)delete nd[from];
      S.sets[d]=nd;
    }
    for(const d of Object.keys(S.body||{})){
      const b=S.body[d];if(!b||typeof b!=='object')continue;
      const nb=Object.assign({},b);let ch=false;
      for(const f of ['ag','rp']){
        const o=b[f];if(!o||typeof o!=='object'||o[from]==null)continue;
        const na=Object.assign({},o);if(na[to]==null)na[to]=na[from];if(!keep)delete na[from];nb[f]=na;ch=true;
      }
      if(ch)S.body=Object.assign({},S.body,{[d]:nb});
    }
  }
}
function fillCfg(){
  const c=C();
  const set=(id,v)=>{$(id).value=c.hy?'':v}; /* hedefi olmayanda kutular boş */
  set('cGLo',c.goalLo);set('cGHi',c.goalHi);set('cKLo',c.kcalLo);set('cKHi',c.kcalHi);set('cPLo',c.protLo);set('cPHi',c.protHi);
  const opt=k=>hasRange(c,k)?[c[k+'Lo'],c[k+'Hi']]:['',''];[$('cFLo').value,$('cFHi').value]=opt('fat');[$('cCLo').value,$('cCHi').value]=opt('carb');
  $('cMode').value=c.hy?'cut':MODE(c);cfgMode();
  $('cRest').value=String(REST());if(!$('cRest').value){const o=document.createElement('option');o.value=o.textContent=String(REST());$('cRest').appendChild(o);$('cRest').value=o.value}
  /* Taslakta her satır [ad, set, tekrar, yer ('' = otomatik), kayıtlı ad]. Kayıtlı ad: kaydederken ad değiştiyse geçmiş (kg, setler) yeni ada taşınır */
  draftW=JSON.parse(JSON.stringify(WK()));for(const w of Object.values(draftW))for(const e of w.x){e[4]=e[0];if(!YER[e[3]])e[3]=''}
  wkOpen=new Set();erOpen=new Set();$('cDays').innerHTML='';wkRows();dayRows(c);wkSums();
  /* Hedefler: "Hedefleri değiştir" ya da "Hedeflerimi hesapla"dan gelince açık, yoksa özet satırı */
  $('cHd').open=navFrom==='hafta'||navFrom==='hedef';$('cPr').open=false;
  if(!$('exLib').options.length&&typeof EX_NAMES!=='undefined')$('exLib').innerHTML=EX_NAMES.map(n=>`<option value="${esc(adG(n))}">`).join('');
  formHata('cErr','');
}
/* Kapalı başlıkların özeti: hedefler (formdaki değerler) ve antrenman günleri */
const cfgHyBos=()=>C().hy&&$('cMode').value==='cut'&&+$('cLLo').value===DEF.lossLo&&+$('cLHi').value===DEF.lossHi&&['cGLo','cGHi','cKLo','cKHi','cPLo','cPHi','cFLo','cFHi','cCLo','cCHi'].every(i=>!String($(i).value).trim());
function cfgSum(){
  const v=id=>String($(id).value).trim().replace('.',','),r=(a,b,u)=>v(a)&&v(b)?(v(a)===v(b)?v(a):v(a)+'–'+v(b))+' '+u:'';
  $('cHdS').textContent=cfgHyBos()?T('Henüz belirlenmedi'):[$('cMode').selectedOptions[0].textContent,r('cGLo','cGHi','kg'),r('cKLo','cKHi','kcal')].filter(Boolean).join(' · ');
  const g=[1,2,3,4,5,6,0].filter(d=>{const el=$('cDays').querySelector(`select[data-day="${d}"]`);return el&&el.value}).map(d=>SHORT[d]);
  $('cPrS').textContent=g.length?T`${g.length} gün: ${g.join(', ')}`:T('Antrenman günü yok');
}
$('cHd').addEventListener('input',cfgSum);
const cfgGun=()=>[...$('cDays').querySelectorAll('select,input')];
TASLAK.ayarlar={hazir:()=>cpHazir(),al:()=>({w:draftW,g:cfgGun().map(e=>e.value)}),koy(){},
  ui(x){draftW=x.w;cfgModeUI();wkRows();dayRows(C());cfgGun().forEach((e,i)=>{e.value=x.g[i]});wkSums();cfgSum()}};
/* Haftalık değişim satırı hedef türüne göre: yağ vermede kayıp, kas kazanmada artış, korumada gizli */
function cfgModeUI(){
  const m=$('cMode').value,row=$('cLRow');
  row.hidden=m==='koru';$('cLLbl').textContent=m==='bulk'?T('Haftalık artış (kg)'):T('Haftalık kayıp (kg)');{const w=m==='bulk'?T('Haftalık artış'):T('Haftalık kayıp');$('cLLo').setAttribute('aria-label',w+' '+T('en az'));$('cLHi').setAttribute('aria-label',T`${w} en çok`)}
}
function cfgMode(){
  cfgModeUI();const m=$('cMode').value,c=C();
  const [lo,hi]=m==='bulk'?(hasRange(c,'gain')?[c.gainLo,c.gainHi]:[0.1,0.25]):(c.lossHi>0?[c.lossLo,c.lossHi]:[DEF.lossLo,DEF.lossHi]);
  $('cLLo').value=lo;$('cLHi').value=hi;
}
$('cMode').addEventListener('change',cfgMode);
/* Ayarlar formu ve hedef yardımcısı için ortak kontrol. v: {goalLo,…}; opt: boş bırakılabilen alanlar. Hata varsa [metin, hatalı alanın adı, onunla ilgili alan], yoksa null döner. */
function cfgCheck(v,list,opt){
  for(const [a,b,l] of list){
    if(opt&&opt.includes(a)&&isNaN(v[a])&&isNaN(v[b])){delete v[a];delete v[b];continue}
    if(isNaN(v[a])||isNaN(v[b])||v[a]<0||v[b]<0)return [T`${l} için iki sayı yaz.${opt&&opt.includes(a)?' '+T('İstemiyorsan ikisini de boş bırak.'):''}`,...(isNaN(v[a])||v[a]<0?[a,b]:[b,a])];
    if(v[a]>v[b])return [T`${l}: "en az", "en çok"tan büyük olamaz.`,a,b];
  }
  if(v.goalLo<30||v.goalHi>250)return [T('Hedef kilo 30–250 kg arasında olmalı.'),...(v.goalLo<30?['goalLo','goalHi']:['goalHi','goalLo'])];
  return null;
}
const CFG_RANGES=[['goalLo','goalHi',T('Hedef kilo')],['kcalLo','kcalHi',T('Kalori')],['protLo','protHi',T('Protein')],['fatLo','fatHi',T('Yağ')],['carbLo','carbHi',T('Karbonhidrat')]];
$('cfgForm').addEventListener('submit',e=>{
  e.preventDefault();
  const num=id=>{const x=String($(id).value).trim();return x===''?NaN:parseFloat(x.replace(',','.'))};
  const mode=$('cMode').value,hyBos=cfgHyBos(); /* hedef belirlenmemiş ve dokunulmamış: sadece antrenmanlar kaydedilir */
  const v=hyBos?{}:{goalLo:num('cGLo'),goalHi:num('cGHi'),kcalLo:num('cKLo'),kcalHi:num('cKHi'),protLo:num('cPLo'),protHi:num('cPHi'),fatLo:num('cFLo'),fatHi:num('cFHi'),carbLo:num('cCLo'),carbHi:num('cCHi')};
  const ch=hyBos||mode==='koru'?[]:[[mode==='bulk'?'gainLo':'lossLo',mode==='bulk'?'gainHi':'lossHi',mode==='bulk'?T('Haftalık artış'):T('Haftalık kayıp')]];
  if(ch.length){v[ch[0][0]]=num('cLLo');v[ch[0][1]]=num('cLHi')}
  const err=hyBos?null:cfgCheck(v,CFG_RANGES.concat(ch),['fatLo','carbLo']);
  /* goalLo → cGLo, kcalHi → cKHi; haftalık kayıp ve artış aynı kutularda (cLLo, cLHi) */
  if(err)return formHata('cErr',err[0],...err.slice(1).map(k=>$('c'+(/^(loss|gain)/.test(k)?'L':k[0].toUpperCase())+k.slice(-2))));
  if(!hyBos){if(mode!=='cut'){v.lossLo=0;v.lossHi=0}v.mode=mode}
  v.rest=+$('cRest').value||0;
  const workouts={};
  for(const [id,w] of Object.entries(draftW)){
    const n=String(w.n||'').trim().slice(0,30);
    const x=w.x.filter(e=>String(e[0]).trim()).map(e=>{
      const r=[String(e[0]).trim().slice(0,40),Math.min(10,Math.max(1,Math.round(+e[1]||1))),String(e[2]||'').trim().slice(0,20)];
      if(YER[e[3]]&&e[3]!==yerDef(r[0]))r.push(e[3]);return r;
    });
    const wk=s=>$('cWk').querySelector(`.wk[data-w="${CSS.escape(id)}"] ${s}`);
    if(!n)return formHata('cErr',T('Her antrenmana bir ad ver.'),wk('[data-wf="n"]'));
    if(!x.length)return formHata('cErr',T`${adG(n)} antrenmanına en az bir hareket ekle.`,wk('[data-ef="0"]')||wk('.acts'));
    workouts[id]={n,s:String(w.s||'').trim().slice(0,30),x};
  }
  const days={},times={};
  for(const el of $('cDays').querySelectorAll('select'))days[el.dataset.day]=workouts[el.value]?el.value:'';
  for(const el of $('cDays').querySelectorAll('input'))times[el.dataset.time]=el.value.trim().slice(0,30);
  const meals=C().meals;
  renameHistory(Object.values(draftW).flatMap(w=>w.x.filter(e=>e[4]&&String(e[0]).trim()).map(e=>[e[4],String(e[0]).trim().slice(0,40)])),workouts);
  /* Bilinmeyen alanlar korunur; boş bırakılan isteğe bağlı hedefler silinir */
  const keep=Object.assign({},S.cfg||{});for(const k of ['fatLo','fatHi','carbLo','carbHi','gainLo','gainHi'])delete keep[k];
  S.cfg=Object.assign(keep,v,{days,times,meals,workouts,saved:true});
  save();navDone('bugun');
});
$('todayLbl').textContent=new Date().toLocaleDateString(YEREL,{weekday:'long',day:'numeric',month:'long'});
