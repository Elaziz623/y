'use strict';
/* Y Anımsatıcı — Y'nin alt uygulaması: yapılacaklar ve hatırlatıcılar (Samsung Reminder / Apple Anımsatıcılar gibi).
   Akıllı listeler (Bugün, Planlı, Tümü, Bayraklı, Tamamlanan), kendi listelerin (ad, renk), tarih/saat, tekrar,
   bayrak, öncelik, not, alt görevler, arama; Y açıkken bildirim, kapalıyken için .ics ile telefon takvimine aktarma.
   Ortak araçlar (core.js): $, esc, db, SUBS, undoBar, navDone, homeToday. Takvim yardımcıları (takvim.js):
   tkOk, tkAdd, tkN, tkDate, tkMin, tkShort, tkLong, tkIsStart (tekrar kuralı), tkIcs/tkDownload, TK_COL, TK_COLN, TK_FREQ, TK_EVERY, TK_HM.
   Firestore: users/{uid}/apps/animsatici : {v:1, t, r:{<id>:"<JSON>"}, l?:"<JSON>"}
   Anımsatıcı (n dışındaki her alan isteğe bağlı):
     n başlık, l liste kimliği (yoksa "Anımsatıcılar"), d gün "YYYY-AA-GG", s saat "SS:DD" (sadece d varsa; yoksa 09:00'da hatırlatır),
     r tekrar "g"|"h"|"a"|"y", i her kaç (2–99), w haftalıkta günler [0–6] (hafta içi: [1,2,3,4,5]), u tekrarın son günü,
     not, f:1 bayraklı, p öncelik 1–3, a alt görevler [[metin, 0|1]] (en fazla 30), ok tamamlanma zamanı (ms), c oluşturma zamanı (ms).
   l (listeler): [{id, n, c:renk 0–5}] (en fazla 50; "g" = varsayılan liste, silinemez).
   Tekrarlanan anımsatıcı tamamlanınca bir sonraki güne geçer (tekrar bittiyse tamamlanır).
   Her anımsatıcı ana belgede ayrı alan olarak merge ile yazılır (silme: FieldValue.delete()); kurallar en fazla 2000'e izin verir. */
const AN_VIEWS=['animsatici','anliste','anform','anlform'];
const AN_MAX=2000,AN_LMAX=50,AN_BYTES=900000,AN_DEF='g',AN_SUBMAX=30;
const AN_SMART={bugun:T('Bugün'),plan:T('Planlı'),tum:T('Tümü'),bayrak:T('Bayraklı'),bitti:T('Tamamlanan')};
const AN_SC={bugun:'#2563eb',plan:'#dc2626',tum:'#475569',bayrak:'#d97706',bitti:'#059669'};
const AN_IC={
  bugun:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  plan:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 14h2M12 14h2M16 14h0M8 17h2"/>',
  tum:'<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="5" cy="7" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17" r="1"/>',
  bayrak:'<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
  bitti:'<path d="M5 12l4 4 10-10"/>'
};
const AN_PRI=['','!','!!','!!!'];
let AN={},anLists=[],anRaw={r:{},l:null},anRef=null,anUnsub=null,anMeta=null,anLoaded=false,anFail=false;
/* anLim: listede bir seferde çizilen en çok satır (çok anımsatıcıda hız için); Daha fazla göster artırır */
let anLim=300,anCur='bugun',anEdit=null,anSubs=[],anShowDone=false,anLEdit=null,anLCol=0,anNewFor=null;

/* ---------- Veri ---------- */
const anDefList=()=>({id:AN_DEF,n:T('Anımsatıcılar'),c:1});
/* Veritabanından gelen anımsatıcıyı temizle: bilinmeyen/bozuk alanlar atılır */
function anClean(x){
  if(!x||typeof x!=='object'||typeof x.n!=='string'||!x.n.trim())return null;
  const o={n:x.n.slice(0,200)};
  if(typeof x.l==='string'&&/^[a-z0-9]{1,20}$/.test(x.l)&&x.l!==AN_DEF)o.l=x.l;
  if(tkOk(x.d)){
    o.d=x.d;
    if(TK_HM.test(x.s||''))o.s=x.s;
    if(TK_FREQ[x.r]){
      o.r=x.r;
      if(Number.isInteger(x.i)&&x.i>1&&x.i<100)o.i=x.i;
      if(x.r==='h'&&Array.isArray(x.w)){const w=[...new Set(x.w.filter(v=>Number.isInteger(v)&&v>=0&&v<7))].sort();if(w.length)o.w=w}
      if(tkOk(x.u)&&x.u>=x.d)o.u=x.u;
    }
  }
  if(typeof x.not==='string'&&x.not)o.not=x.not.slice(0,1000);
  if(x.f===1)o.f=1;
  if(x.p===1||x.p===2||x.p===3)o.p=x.p;
  if(Array.isArray(x.a)){const a=x.a.filter(s=>Array.isArray(s)&&typeof s[0]==='string'&&s[0].trim()).slice(0,AN_SUBMAX).map(s=>[s[0].slice(0,120),s[1]?1:0]);if(a.length)o.a=a}
  if(Number.isFinite(x.ok)&&x.ok>0)o.ok=x.ok;
  if(Number.isFinite(x.c)&&x.c>0)o.c=x.c;
  return o;
}
const anParse=m=>{const o={};for(const [id,v] of Object.entries((m&&m.r)||{})){let x=null;try{x=anClean(JSON.parse(v))}catch(_){}if(x)o[id]=x}return o};
function anParseLists(s){
  let a=null;try{a=JSON.parse(s||'null')}catch(e){}
  const out=[];
  if(Array.isArray(a))for(const L of a){
    if(!L||typeof L!=='object'||typeof L.id!=='string'||!/^[a-z0-9]{1,20}$/.test(L.id)||typeof L.n!=='string'||!L.n.trim()||out.some(o=>o.id===L.id))continue;
    out.push({id:L.id,n:L.id===AN_DEF&&L.n==='Anımsatıcılar'?T('Anımsatıcılar'):L.n.slice(0,40),c:Number.isInteger(L.c)&&L.c>=0&&L.c<TK_COL.length?L.c:0});
    if(out.length>=AN_LMAX)break;
  }
  if(!out.some(L=>L.id===AN_DEF))out.unshift(anDefList());
  return out;
}
anLists=anParseLists(null);
async function anRead(r){const s=await r.get();if(!s.exists)return null;const d=s.data();return {listeler:anParseLists(d.l),animsaticilar:anParse(d)}}

const anList=id=>anLists.find(L=>L.id===id)||anLists.find(L=>L.id===AN_DEF)||anDefList();
const anLid=x=>x.l&&anLists.some(L=>L.id===x.l)?x.l:AN_DEF;
const anColor=L=>TK_COL[L.c]||TK_COL[0];
const anNowHM=()=>{const n=new Date();return String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')};
/* Hatırlatma zamanı (ms): saat yoksa o gün 09:00 */
const anAt=x=>tkDate(x.d).getTime()+(x.s?tkMin(x.s):540)*6e4;
/* Gecikmiş: tamamlanmamış, günü geçmiş ya da bugün saati geçmiş */
function anLate(x){if(x.ok||!x.d)return false;const t=today();return x.d<t||(x.d===t&&!!x.s&&x.s<anNowHM())}
/* Tekrarlanan anımsatıcının bir sonraki günü (yoksa null) */
function anNext(x){for(let k=1;k<=4000;k++){const d=tkAdd(x.d,k);if(x.u&&d>x.u)return null;if(tkIsStart(x,d))return d}return null}
/* Y Takvim gün görünümü için: o güne düşen açık anımsatıcılar (tekrarlananın sonraki günleri dahil), saate göre. Sadece okur. */
function anOfDay(d){
  if(!anLoaded)return [];
  return Object.entries(AN).filter(([,x])=>!x.ok&&x.d&&(x.d===d||(!!x.r&&d>x.d&&(!x.u||d<=x.u)&&tkIsStart(x,d))))
    .sort((a,b)=>(a[1].s||'09:00').localeCompare(b[1].s||'09:00')||trCmp(String(a[1].n),String(b[1].n)));
}
/* Y Takvim ay görünümü için: açık anımsatıcıların günleri (tekrarlananın sadece sıradaki günü) */
function anDates(){const s=new Set();if(anLoaded)for(const x of Object.values(AN))if(!x.ok&&x.d)s.add(x.d);return s}
/* Y Takvim liste/arama için: günü olan açık anımsatıcılar {gün:[[id,x]]} (tekrarlananın sadece sıradaki günü); q: ad ya da notta aranır */
function anByDay(q){
  const o={};if(!anLoaded)return o;
  for(const [id,x] of Object.entries(AN)){
    if(x.ok||!x.d)continue;
    if(q&&![x.n,x.not].some(s=>s&&araKucuk(s).includes(q)))continue;
    (o[x.d]=o[x.d]||[]).push([id,x]);
  }
  return o;
}
const anWeekday=x=>x.r==='h'&&Array.isArray(x.w)&&x.w.join()==='1,2,3,4,5';
function anRepText(x){
  if(!x.r)return '';
  let t=anWeekday(x)?T('Hafta içi her gün'):x.i>1?T`Her ${x.i} ${TK_FREQ[x.r]}`:TK_EVERY[x.r];
  if(x.u)t+=` · ${T`${tkShort(x.u)} tarihine kadar`}`;
  return t;
}
function anWhen(x){
  const t=today(),d=x.d;
  let s=d===t?T('Bugün'):d===tkAdd(t,1)?T('Yarın'):d===tkAdd(t,-1)?T('Dün'):tkShort(d)+(d.slice(0,4)!==t.slice(0,4)?' '+d.slice(0,4):'');
  if(x.s)s+=' '+x.s;
  return s;
}
/* Sıra: tarihliler zamana göre önce, tarihsizler eklenme sırasıyla sonra */
function anCmp([,a],[,b]){
  if(a.d&&b.d){const p=anAt(a)-anAt(b);if(p)return p}
  else if(a.d||b.d)return a.d?-1:1;
  return (a.c||0)-(b.c||0)||trCmp(String(a.n),String(b.n));
}
function anIn(key,x){
  if(key==='bitti')return !!x.ok;
  if(x.ok)return false;
  if(key==='bugun')return !!x.d&&x.d<=today();
  if(key==='plan')return !!x.d;
  if(key==='tum')return true;
  if(key==='bayrak')return !!x.f;
  return anLid(x)===key;
}
const anItems=key=>Object.entries(AN).filter(([,x])=>anIn(key,x));
const anCount=key=>{let n=0;for(const x of Object.values(AN))if(anIn(key,x))n++;return n};

/* ---------- Kayıt ---------- */
function anSt(){
  const el=$('anSt');if(!anRef){el.textContent='';return}
  if(!anLoaded){el.textContent=navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…');return}
  const pend=anMeta&&anMeta.hasPendingWrites;
  if(anFail){el.textContent=T('Kaydedilemedi');return}
  el.textContent=!navigator.onLine?(pend?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):(pend?T('Kaydediliyor…'):T('Kaydedildi'));
}
function anWrite(o){
  if(!anRef)return;
  anRef.set(Object.assign({v:1,t:Date.now()},o),{merge:true}).then(()=>{if(anFail){anFail=false;anSt()}},()=>{anFail=true;anSt()});
  anSt();
}
/* Anımsatıcıların belgede tutacağı yaklaşık bayt (değişiklikler uygulanmış hâliyle) */
function anBytes(ch){
  const all=Object.assign({},AN,ch||{}),enc=new TextEncoder();let n=0;
  for(const [id,x] of Object.entries(all))if(x)n+=id.length+enc.encode(JSON.stringify(x)).length+8;
  return n;
}
/* Birden çok anımsatıcıyı tek yazmada değiştir: {id: anımsatıcı | null (sil)} */
function anPutMany(ch,lists){
  const r={},DEL=firebase.firestore.FieldValue.delete();
  for(const [id,v] of Object.entries(ch)){if(v){AN[id]=v;r[id]=anRaw.r[id]=JSON.stringify(v)}else{delete AN[id];delete anRaw.r[id];r[id]=DEL}}
  /* Boş harita merge ile bile alanın tamamını siler: anımsatıcı değişmediyse (sadece liste) r hiç yazılmaz */
  const o=Object.keys(r).length?{r}:{};
  if(lists){/* Hazır adı kullanıcı değiştirmediyse Türkçe saklanır: dil değişince ad da değişir */
    anRaw.l=JSON.stringify(anLists.map(L=>L.id===AN_DEF&&L.n===T('Anımsatıcılar')?Object.assign({},L,{n:'Anımsatıcılar'}):L));o.l=anRaw.l}
  anRender();anWrite(o);
}
const anPut=(id,x)=>anPutMany({[id]:x});
const anNewId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function anStart(uid){
  anStop();
  anRef=db.collection('users').doc(uid).collection('apps').doc('animsatici');
  anUnsub=anRef.onSnapshot({includeMetadataChanges:true},snap=>{
    const m=snap.exists?snap.data():null;
    /* Kendi yazmamızın yankısı ya da sadece "gönderildi" bilgisi: veri aynı, sadece durum yazısı */
    if(anLoaded&&anSameRaw(m)){anMeta=snap.metadata;anSt();return}
    anRaw={r:Object.assign({},(m&&m.r)||{}),l:(m&&m.l)||null};
    AN=anParse(m);anLists=anParseLists(m&&m.l);
    anMeta=snap.metadata;anLoaded=true;anSt();anRender();anTick();
    if(['#takvim','#tkhafta','#tkliste'].includes(location.hash)&&typeof tkRender==='function')tkRender();
  },()=>{$('anSt').textContent=T('Veriler okunamadı')});
  anSt();
}
function anSameRaw(m){
  const r=(m&&m.r)||{},a=anRaw.r,k=Object.keys(r);
  if(((m&&m.l)||null)!==anRaw.l||k.length!==Object.keys(a).length)return false;
  for(const id of k)if(r[id]!==a[id])return false;
  return true;
}
function anStop(){if(anUnsub)anUnsub();anUnsub=null;anRef=null;anRaw={r:{},l:null};anMeta=null;anLoaded=false;anFail=false;AN={};anLists=anParseLists(null);anSt();anRender()}
window.addEventListener('online',anSt);window.addEventListener('offline',anSt);

/* ---------- Çizim ---------- */
$('anIlk').addEventListener('click',()=>$('anAdd').click());
const anOn=()=>$('an').classList.contains('on');
function anRender(){
  homeToday();
  if(!anOn())return;
  const h=location.hash.slice(1);
  if(h==='animsatici')anRenderHome();
  else if(h==='anliste')anRenderList();
}
function anRow(id,x,showList){
  const L=anList(anLid(x)),meta=[];
  if(x.d)meta.push(`<span class="${anLate(x)?'anlate':''}">${esc(anWhen(x))}</span>`);
  if(x.r)meta.push(`<span>↻ ${esc(anRepText(x))}</span>`);
  if(x.a)meta.push(`<span>${T`${x.a.filter(s=>s[1]).length}/${x.a.length} alt görev`}</span>`);
  if(showList)meta.push(`<span class="anln" style="--c:${anColor(L)}">${esc(L.n)}</span>`);
  return `<div class="anr${x.ok?' done':''}" style="--c:${anColor(L)}">`+
    `<button type="button" class="anck" data-anck="${esc(id)}" aria-pressed="${x.ok?'true':'false'}" aria-label="${esc((x.ok?T('Tamamlanmadı say:')+' ':T('Tamamla:')+' ')+x.n)}"></button>`+
    `<button type="button" class="anb" data-ane="${esc(id)}"><b>${x.p?`<span class="anp">${AN_PRI[x.p]}</span> `:''}${esc(x.n)}${x.f?` <span class="anf" title="${T('Bayraklı')}">⚑</span>`:''}</b>`+
    `${x.not?`<span class="mute anot">${esc(x.not)}</span>`:''}${meta.length?`<small class="mute">${meta.join(' · ')}</small>`:''}</button></div>`;
}
function anRenderHome(){
  const q=araKucuk($('anQ').value.trim());
  $('anHome').hidden=!!q;$('anRes').hidden=!q;
  /* Hiç kayıt yoksa arama yerine ilk adım */
  const bos=anLoaded&&!q&&!Object.keys(AN).length;$('anBos').hidden=!bos;
  $('anHF').hidden=bos||!anLoaded;$('anAra').hidden=bos||!anLoaded;$('anQL').hidden=bos||!(anAraAc||q);$('anAra').setAttribute('aria-expanded',$('anQL').hidden?'false':'true');
  if(q){
    const hit=Object.entries(AN).filter(([,x])=>[x.n,x.not,...(x.a||[]).map(s=>s[0])].some(s=>s&&araKucuk(s).includes(q)));
    hit.sort((a,b)=>(!!a[1].ok-!!b[1].ok)||anCmp(a,b));
    $('anRes').innerHTML=hit.length?hit.slice(0,100).map(([id,x])=>anRow(id,x,true)).join(''):`<p class="mute anempty">${T('Eşleşen anımsatıcı yok.')}</p>`;
    return;
  }
  $('anTiles').innerHTML=['bugun','plan','tum','bayrak'].map(k=>`<a class="ant" href="#anliste" data-anl="${k}"><span class="ic" style="background:${AN_SC[k]}"><svg viewBox="0 0 24 24" aria-hidden="true">${AN_IC[k]}</svg></span><b class="num">${anCount(k)}</b><span>${AN_SMART[k]}</span></a>`).join('');
  /* Bugün yapılacaklar: ilk 5'i burada işaretlenir, gerisi Bugün listesinde */
  const bug=anItems('bugun').sort(anCmp);
  $('anBugW').hidden=!bug.length;$('anBug').innerHTML=bug.slice(0,5).map(([id,x])=>anRow(id,x,anLists.length>1)).join('');
  $('anBugT').hidden=bug.length<6;$('anBugT').textContent=T`Tümü (${bug.length})`;
  const done=anCount('bitti');$('anDoneL').hidden=!done;
  $('anDoneL').innerHTML=`<span class="dot" style="background:${AN_SC.bitti}"></span><span>${T('Tamamlanan')}</span><b class="num mute">${done}</b>`;
  const ni=anIcsList().length;$('anIcsAllW').hidden=!ni;
  $('anIcsAll').textContent=T`Hepsini telefon takvimine ekle (${ni})`;
  $('anLs').innerHTML=anLists.map(L=>`<a class="anlr" href="#anliste" data-anl="${esc(L.id)}"><span class="dot" style="background:${anColor(L)}"></span><span>${esc(L.n)}</span><b class="num mute">${anCount(L.id)}</b></a>`).join('');
  $('anLAdd').hidden=anLists.length>=AN_LMAX;
}
function anGroup(title,rows,cls,btn){return rows.length?`<h3 class="anh${cls?' '+cls:''}">${esc(title)}${btn||''}</h3>`+rows.join(''):''}
/* Gecikmiş başlığındaki "Bugüne taşı": günü geçmiş, tekrarlanmayan açık anımsatıcılar bugüne (saat aynı kalır).
   Tekrarlananlar kendi düzeninde kalır (tamamlayınca sonraki güne geçer). */
const anMovable=items=>{const t=today();return items.filter(([,x])=>!x.ok&&x.d&&x.d<t&&!x.r)};
function anLateGroup(late){
  const n=anMovable(anItems(anCur)).length;
  return anGroup(T('Gecikmiş'),late.map(([id,x])=>anRow(id,x,true)),'late',n?` <button type="button" class="lk anmv" data-anmv aria-label="${T`${n} gecikmiş anımsatıcıyı bugüne taşı`}">${T`Bugüne taşı (${n})`}</button>`:'');
}
const AN_SORTS=['','p','n','c'];
function anSortKey(){try{const v=localStorage.getItem('y-an-sort')||'';return AN_SORTS.includes(v)?v:''}catch(e){return ''}}
$('anSort').addEventListener('change',()=>{try{localStorage.setItem('y-an-sort',$('anSort').value)}catch(e){/* gizli sekme */}anLim=300;anRenderList()});
function anRenderList(){
  const key=anCur,smart=AN_SMART[key],L=smart?null:anList(key);
  if(!smart&&L.id!==key)anCur=L.id;
  $('anLH').textContent=smart||L.n;
  $('anLH').style.setProperty('--c',smart?AN_SC[key]:anColor(L));
  $('anLEd').hidden=!!smart;
  $('anQF').hidden=key==='bitti';
  let items=anItems(anCur).sort(anCmp);
  /* Sıralama (bu cihazda): kendi listeler, Tümü ve Bayraklı'da; Bugün/Planlı/Tamamlanan güne göre kalır */
  const sortable=!smart||key==='tum'||key==='bayrak',so=sortable?anSortKey():'';
  $('anSortW').hidden=!sortable;$('anSort').value=so;
  if(so==='p')items.sort((a,b)=>(b[1].p||0)-(a[1].p||0)||anCmp(a,b));
  else if(so==='n')items.sort((a,b)=>trCmp(String(a[1].n),String(b[1].n)));
  else if(so==='c')items.sort((a,b)=>(a[1].c||0)-(b[1].c||0));
  if(key==='bitti')items.sort((a,b)=>b[1].ok-a[1].ok);
  const all=items.length;items=items.slice(0,anLim);
  let h='';
  if(key==='plan'){
    const t=today(),late=items.filter(([,x])=>x.d<t),by={};
    for(const it of items)if(it[1].d>=t)(by[it[1].d]=by[it[1].d]||[]).push(it);
    h=anLateGroup(late);
    for(const [d,arr] of Object.entries(by))h+=anGroup(tkLongY(d)+(d===t?' '+T('· bugün'):d===tkAdd(t,1)?' '+T('· yarın'):''),arr.map(([id,x])=>anRow(id,x,true)));
  }else if(key==='tum'){
    for(const Lx of anLists)h+=anGroup(Lx.n,items.filter(([,x])=>anLid(x)===Lx.id).map(([id,x])=>anRow(id,x,false)));
  }else if(key==='bugun'&&items.some(([,x])=>x.d<today())){
    /* Bugün: gecikmişler varsa ayrı başlıkla üstte */
    const t=today();
    h=anLateGroup(items.filter(([,x])=>x.d<t))+anGroup(T('Bugün'),items.filter(([,x])=>x.d>=t).map(([id,x])=>anRow(id,x,true)));
  }else if(key==='bitti'){
    /* Tamamlanan: tamamlandığı güne göre başlıklar (Bugün, Dün, tarih) */
    const t=today(),y=tkAdd(t,-1),by={};
    for(const it of items){const d=fmt(new Date(it[1].ok));(by[d]=by[d]||[]).push(it)}
    for(const [d,arr] of Object.entries(by))h+=anGroup(d===t?T('Bugün'):d===y?T('Dün'):tkLongY(d),arr.map(([id,x])=>anRow(id,x,true)));
  }else h=items.map(([id,x])=>anRow(id,x,!!smart)).join('');
  if(all>items.length)h+=`<button class="ghost anmore" type="button" data-anmore>${T`Daha fazla göster (${all-items.length})`}</button>`;
  if(!items.length)h=`<p class="mute anempty">${key==='bitti'?T('Tamamlanan anımsatıcı yok.'):key==='bugun'?T('Bugün için anımsatıcı yok.'):T('Burada anımsatıcı yok. Yukarıdan ekle.')}</p>`;
  /* Kendi listende tamamlananlar istenirse altta */
  const doneHere=smart?[]:Object.entries(AN).filter(([,x])=>x.ok&&anLid(x)===anCur).sort((a,b)=>b[1].ok-a[1].ok);
  $('anDoneT').hidden=!doneHere.length;
  $('anDoneT').textContent=(anShowDone?T('Tamamlananları gizle'):T('Tamamlananları göster'))+` (${doneHere.length})`;
  if(anShowDone&&doneHere.length)h+=`<h3 class="anh">${T('Tamamlanan')}</h3>${doneHere.slice(0,200).map(([id,x])=>anRow(id,x,false)).join('')}`;
  $('anClr').hidden=!(key==='bitti'&&items.length);
  $('anShare').hidden=key==='bitti'||!items.length;
  $('anL').innerHTML=h;
}

/* ---------- Tamamlama ---------- */
/* Tamamla ya da geri aç; geri alma çubuğu için [metin, geri al] döner */
function anToggle(id){
  const x=AN[id];if(!x)return null;
  const old=x,undo=()=>anPut(id,old);
  if(x.ok){const n=Object.assign({},x);delete n.ok;anPut(id,n);return null}
  if(x.r&&x.d){
    const nx=anNext(x);
    if(nx){
      /* Tekrarlanan: sonraki güne geçer, alt görevler sıfırlanır */
      const n=Object.assign({},x,{d:nx});if(n.a)n.a=n.a.map(s=>[s[0],0]);
      anPut(id,n);return [T`Sonraki: ${anWhen(n)}`,undo];
    }
  }
  anPut(id,Object.assign({},x,{ok:Date.now()}));
  return [T`Tamamlandı: ${x.n}`,undo];
}
/* Ekran değiştirip geri alma çubuğunu göster (çubuk adres değişince kapanır; yeni ekran açıldıktan sonra gösterilir) */
function anNav(go,u){
  const show=()=>{if(u)undoBar(u[0],u[1])};
  if(location.hash==='#'+(typeof go==='string'?go:'anliste')){show();return}
  window.addEventListener('hashchange',show,{once:true});
  if(typeof go==='string')location.replace('#'+go);else go();
}
const anBack=()=>navDone('anliste',['anliste','animsatici','takvim','tkhafta','tkliste']);
function anRowClick(e){
  if(e.target.closest('[data-anmv]')){
    const t=today(),ch={},old={};
    for(const [id,x] of anMovable(anItems(anCur))){ch[id]=Object.assign({},x,{d:t});old[id]=x}
    const n=Object.keys(ch).length;if(!n)return;
    anPutMany(ch);undoBar(T`${n} anımsatıcı bugüne taşındı`,()=>anPutMany(old));return;
  }
  const c=e.target.closest('[data-anck]');if(c){const u=anToggle(c.dataset.anck);if(u)undoBar(u[0],u[1]);return}
  const b=e.target.closest('[data-ane]');if(b&&AN[b.dataset.ane]){anEdit=b.dataset.ane;location.hash='anform'}
}
$('anL').addEventListener('click',anRowClick);
$('anRes').addEventListener('click',anRowClick);
$('anBug').addEventListener('click',anRowClick);
$('anDoneT').addEventListener('click',()=>{anShowDone=!anShowDone;anRenderList()});
$('anClr').addEventListener('click',()=>{
  const ch={},old={};
  for(const [id,x] of Object.entries(AN))if(x.ok){ch[id]=null;old[id]=x}
  const n=Object.keys(ch).length;if(!n)return;
  anPutMany(ch);undoBar(T`${n} anımsatıcı silindi`,()=>anPutMany(old));
});
/* Listeye geç: akıllı liste ya da kendi listen */
for(const id of ['anTiles','anLs','anDoneL','anBugT'])$(id).addEventListener('click',e=>{const a=e.target.closest('[data-anl]');if(a){anCur=a.dataset.anl;anShowDone=false;anLim=300}});
/* Listeyi paylaş (ör. market listesini WhatsApp'a): açık anımsatıcılar, günü ve alt görevleriyle düz metin.
   Paylaşma yoksa panoya kopyalar. */
function anShareText(){
  const key=anCur,smart=AN_SMART[key],L=smart?null:anList(key),items=anItems(key).sort(anCmp);
  return (smart||L.n)+'\n'+items.map(([,x])=>'- '+x.n+(x.d?' ('+anWhen(x)+')':'')+(x.a||[]).filter(s=>!s[1]).map(s=>'\n   - '+s[0]).join('')).join('\n');
}
$('anShare').addEventListener('click',async()=>{
  const txt=anShareText();
  try{
    if(navigator.share){await navigator.share({title:txt.split('\n')[0],text:txt});return}
    await navigator.clipboard.writeText(txt);$('anQM').textContent=T('Liste kopyalandı.');
  }catch(x){if(!(x&&x.name==='AbortError'))$('anQM').textContent=T('Paylaşılamadı.')}
});
$('anL').addEventListener('click',e=>{if(e.target.closest('[data-anmore]')){anLim+=300;anRenderList()}});
$('anQ').addEventListener('input',anRenderHome);
/* Arama kutusu başlıktaki büyüteçle açılır; yeniden dokununca kapanır ve temizlenir */
let anAraAc=false;
$('anAra').addEventListener('click',()=>{anAraAc=$('anQL').hidden;if(!anAraAc)$('anQ').value='';anRenderHome();if(anAraAc)$('anQ').focus()});

/* Hızlı eklemede gün, saat ve tekrar yazmak ("her gün", "her cuma", "hafta içi"): "yarın", "bugün", "öbür gün", "20 aralık", "cuma günü" (gün adı tek başına sadece saatle: "cuma 18:00"),
   "18:00", "18.30", "saat 9", "9'da", "akşam 7". Bulunan kısım başlıktan çıkar. Saat var gün yoksa: saati geçmediyse bugün, geçtiyse yarın.
   Sadece d/s doldurur; anlaşılmazsa metin olduğu gibi kalır. base: saat var gün yoksa kullanılacak gün (Y Takvim'de seçili gün). */
const AN_Q={
  tr:{hi:'hafta içi(?:\\s+her\\s+gün)?',r:{g:'her\\s+gün',h:'her\\s+hafta',a:'her\\s+ay',y:'her\\s+yıl'},her:'her',
    wd:['pazar','pazartesi','salı','çarşamba','perşembe','cuma','cumartesi'],wdOn:'(?!)',wdSon:'\\s+günü',gun:['bugün','yarın','öbür gün|yarından sonra'],
    vak:'sabah|öğlen|öğleden sonra|akşam|gece',pm:/öğleden|akşam/iu,saat:'saat',son:"['’](?:da|de|ta|te)",
    ay:['ocak','şubat','mart','nisan','mayıs','haziran','temmuz','ağustos','eylül','ekim','kasım','aralık'],aySon:"(?:['’]?(?:da|de|ta|te|nda|nde))?"},
  en:{hi:'(?:every weekday|on weekdays|weekdays)',r:{g:'every day|daily',h:'every week|weekly',a:'every month|monthly',y:'every year|yearly'},her:'every',
    wd:['sunday','monday','tuesday','wednesday','thursday','friday','saturday'],wdOn:'on\\s+',wdSon:'(?!)',gun:['today','tomorrow','(?:the )?day after tomorrow'],
    vak:'(?!)',pm:/^\s?p/i,hg:'every day',bu:'today',
    v:{a:['this morning','morning','in the morning'],p:['this (?:afternoon|evening)','afternoon|evening','in the (?:afternoon|evening)'],g:['tonight','night','at night']},saat:'at',son:"\\s?(?:am|pm|a\\.m\\.|p\\.m\\.)|\\s?o['’]clock",
    ay:['january|jan','february|feb','march|mar','april|apr','may','june|jun','july|jul','august|aug','september|sept|sep','october|oct','november|nov','december|dec'],aySon:''},
  de:{hi:'(?:an )?werktags|jeden werktag',r:{g:'jeden tag|täglich',h:'jede woche|wöchentlich',a:'jeden monat|monatlich',y:'jedes jahr|jährlich'},her:'jeden',
    wd:['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag|sonnabend'],wdOn:'am\\s+',wdSon:'(?!)',gun:['heute','morgen','übermorgen'],
    vak:'(?!)',pm:/(?!)/,hg:'jeden tag',bu:'heute',
    v:{a:['','morgen|früh|vormittag','morgens|vormittags|früh|am (?:morgen|vormittag)'],o:['','mittag','mittags|am mittag'],p:['','nachmittag|abend','nachmittags|abends|am (?:nachmittag|abend)'],g:['','nacht','nachts|in der nacht']},saat:'um',son:'\\s?uhr',
    ay:['januar|jänner','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'],aySon:''},
  bs:{hi:'(?:svak(?:i|og) radn(?:i|og) dan(?:a)?|radnim danima)',r:{g:'svaki dan|svakog dana|svakodnevno',h:'svake sedmice|svaku sedmicu',a:'svaki mjesec|svakog mjeseca',y:'svake godine|svaku godinu'},her:'svak(?:i|og|e|u)',
    wd:['nedjelj[aeu]','ponedjelj(?:ak|ka)','utor(?:ak|ka)','srijed[aeu]','četvrt(?:ak|ka)','pet(?:ak|ka)','subot[aeu]'],wdOn:'u\\s+',wdSon:'(?!)',gun:['danas','sutra','prekosutra'],
    vak:'(?!)',pm:/(?!)/,hg:'svaki dan',bu:'danas',
    v:{a:['jutros','jutro|ujutr[ou]|prije ?podne','ujutr[ou]|prije ?podne'],p:['večeras','popodne|poslije podne|veče|večer|navečer|uveče','popodne|poslije podne|navečer|uveče'],g:['noćas','noć|noću','noću']},saat:'u',son:'\\s?(?:h|sati|sata|sat)',
    ay:['januara?','februara?','marta?','aprila?','maja?','juna?','jula?','augusta?|avgusta?','septembra?|septembar','oktobra?|oktobar','novembra?|novembar','decembra?|decembar'],aySon:''}
}[DIL];
const anQRe=x=>new RegExp('\\s(?:'+x+')(?=\\s)','iu'),anQSira=(l,w)=>l.findIndex(x=>new RegExp('^(?:'+x+')$','iu').test(w));
function anQuick(text,base){
  const Q=AN_Q,GUN=Q.wd.join('|'),kucuk=x=>x.toLocaleLowerCase(DIL==='tr'?'tr-TR':'en');
  let n=' '+text+' ',d=null,s=null,rep=null;
  const cut=(m)=>{n=n.replace(m,' ')};
  /* Günün bölümü (Türkçe dışında): "tonight at 9", "um 8 abends", "Montag morgen", "every evening". Güne bağlıysa saat olmasa da çıkar, tek başınaysa sadece saatle.
     a sabah, o öğle, p öğleden sonra ve akşam, g gece */
  const V=Q.v||{};let bol='',er=0,bagli=0;
  for(const k in V){
    const g=n.match(new RegExp('\\s((?:'+Q.gun.join('|')+'|'+GUN+')|(?:'+Q.her+'))\\s+(?:'+V[k][1]+')(?=\\s)','iu')),b=!g&&V[k][0]&&n.match(anQRe(V[k][0]));
    if(g||b){n=n.replace((g||b)[0],' '+(b?Q.bu:anQRe(Q.her).test(' '+g[1]+' ')?Q.hg:g[1]));bol=k;bagli=1;break}
  }
  /* "abends 8", "navečer 8": bölümün hemen ardındaki yalın sayı da saattir */
  const VAK=Object.keys(V).map(k=>V[k][2]).concat(Q.vak).join('|');
  /* Tekrar: "her gün", "her hafta", "her ay", "her yıl", "her cuma", "hafta içi (her gün)". Gün yoksa ilk uygun gün. */
  const t0=today(),dow=new Date().getDay(),hm=n.match(anQRe(Q.hi)),gm=!hm&&n.match(anQRe(Q.her+'\\s+('+GUN+')'));
  if(hm){rep={r:'h',w:[1,2,3,4,5]};d=tkAdd(t0,dow===6?2:dow===0?1:0);cut(hm[0])}
  else if(gm){rep={r:'h'};d=tkAdd(t0,(anQSira(Q.wd,kucuk(gm[1]))-dow+7)%7);cut(gm[0])}
  else for(const r of ['g','h','a','y']){const m=n.match(anQRe(Q.r[r]));if(m){rep={r};cut(m[0]);break}}
  const repD=!!d;
  const tm=[...n.matchAll(new RegExp('\\s(?:('+VAK+')\\s+)?(?:('+Q.saat+')\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?('+Q.son+')?(?=\\s)','giu'))].find(m=>m[1]||m[2]||m[4]||m[5]);
  if(tm){
    let h=+tm[3];const mi=tm[4]?+tm[4]:0,ek=tm[1]||tm[5]||'';
    if(Q.pm.test(ek)&&h<12)h+=12;
    if(DIL==='en'&&h===12&&/^\s?a/i.test(ek))h=0;
    if(!/^\s?[ap]\.?m/i.test(ek)){
      let vm=null;if(!bol)for(const k in V)if((vm=n.match(anQRe(V[k][2])))){bol=k;break}
      if(bol==='p'&&h<12||bol==='o'&&h<7||bol==='g'&&h>5&&h<12)h+=12;
      else if((bol==='a'||bol==='g')&&h===12)h=0;
      if(vm)cut(vm[0]);
    }
    /* Sadece güne bağlı gece ("tonight at 1am", "Friday night at 1") ertesi güne geçer; "morgen um 2 nachts" yarındır */
    if(bagli&&bol==='g'&&h<6)er=1;
    if(h<24&&mi<60){s=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');cut(n.includes(tm[0])?tm[0]:tm[0].slice(tm[1].length+1))}
  }
  /* "20 aralık", "3 Ocak 2027", "15 mayısta", "1 Nisan'da", "20. Dezember", "December 20th": yıl yazılmazsa geçmişte kalıyorsa gelecek yıl */
  const AY='('+Q.ay.join('|')+')',yil='(?:,?\\s+(\\d{4}))?';
  let mm=n.match(anQRe('(?:'+Q.wdOn+')?(\\d{1,2})(?:\\.|st|nd|rd|th)?\\s+'+AY+yil+Q.aySon)),mg=mm&&[mm[1],mm[2],mm[3]];
  if(!mm&&DIL==='en'){mm=n.match(anQRe('(?:on\\s+)?'+AY+'\\s+(\\d{1,2})(?:st|nd|rd|th)?'+yil));mg=mm&&[mm[2],mm[1],mm[3]]}
  let md=null;
  if(mm){
    const mo=anQSira(Q.ay,kucuk(mg[1]))+1;let y=mg[2]?+mg[2]:+t0.slice(0,4);
    const mk=yy=>yy+'-'+String(mo).padStart(2,'0')+'-'+String(+mg[0]).padStart(2,'0');
    if(!mg[2]&&mk(y)<t0)y++;
    if(tkOk(mk(y))&&y<=+t0.slice(0,4)+10){md=mk(y);cut(mm[0])}
  }
  if(md)d=md;
  else if(!d){ /* d varsa tekrardan gelen gün */
    /* Uzun olan önce: "day after tomorrow" içinde "tomorrow" var */
    const k=[2,1,0].find(i=>anQRe(Q.gun[i]).test(n));
    if(k!==undefined){d=tkAdd(t0,k);cut(n.match(anQRe(Q.gun[k]))[0])}
    else{
      const wm=n.match(anQRe('('+Q.wdOn+')?('+GUN+')('+Q.wdSon+')?'));
      if(wm&&(wm[1]||wm[3]||s||bol)){d=tkAdd(t0,(anQSira(Q.wd,kucuk(wm[2]))-dow+7)%7);cut(wm[0])}
    }
  }
  /* "Friday night at 1": gece yarısından sonrası ertesi gündür */
  if(er&&d&&!rep)d=tkAdd(d,1);
  if(s&&!d)d=base||(s>anNowHM()?today():tkAdd(today(),1));
  if(rep&&!d)d=base||today();
  /* Tekrardan gelen gün bugünse ve saati geçtiyse ilk anımsatma sıradaki tekrar olur */
  if(rep&&repD&&d===today()&&s&&s<=anNowHM()){const x=Object.assign({d},rep);for(let k=1;k<=400;k++){const y=tkAdd(d,k);if(tkIsStart(x,y)){d=y;break}}}
  n=n.replace(/\s+/g,' ').trim();
  if(!n||(!d&&!s))return {n:text};
  return Object.assign({n},d?{d}:{},s?{s}:{},rep||{});
}
/* Hızlı ekle: liste ekranında (anQF) bulunulan listeye; Bugün/Planlı'da bugüne, Bayraklı'da bayraklı. Ana ekranda (anHF) varsayılan listeye */
for(const [form,kutu,msj,ana] of [['anQF','anQI','anQM'],['anHF','anHI','anHM',1]]){
  $(kutu).addEventListener('input',()=>{
    const q=$(kutu).value.trim(),p=q?anQuick(q):{};
    $(msj).textContent=p.d?T`${anWhen(p)+(p.r?' · '+anRepText(p):'')} için eklenecek: ${p.n}`:'';
  });
  $(form).addEventListener('submit',e=>{
    e.preventDefault();
    const q=$(kutu).value.trim(),l=ana?AN_DEF:anCur;if(!q)return;
    if(Object.keys(AN).length>=AN_MAX){$(msj).textContent=T`En fazla ${AN_MAX} anımsatıcı olabilir. Tamamlananları silerek yer aç.`;return}
    const p=anQuick(q),x={n:p.n.slice(0,200),c:Date.now()};
    if(!AN_SMART[l]&&l!==AN_DEF)x.l=l;
    if(l==='bugun'||l==='plan')x.d=today();
    if(p.d){x.d=p.d;if(p.s)x.s=p.s;if(p.r){x.r=p.r;if(p.w)x.w=p.w}}
    if(l==='bayrak')x.f=1;
    const id=anNewId();
    $(kutu).value='';$(msj).textContent='';
    anPut(id,x);
    if(ana)undoBar(T`Eklendi: ${x.n}${x.d?' · '+anWhen(x):''}`,()=>anPut(id,null));
    if(x.d)anAskNotify();
  });
}

/* ---------- Anımsatıcı formu ---------- */
function anSubsUI(){
  $('anSubL').innerHTML=anSubs.map((s,i)=>`<div class="ansub"><input type="checkbox" data-ansc="${i}" ${s[1]?'checked':''} aria-label="${T('Yapıldı')}"><input type="text" data-anst="${i}" value="${esc(s[0])}" maxlength="120" aria-label="${T('Alt görev')}"><button type="button" class="x" data-ansx="${i}" aria-label="${T('Alt görevi sil')}">×</button></div>`).join('');
  $('anSubF').hidden=anSubs.length>=AN_SUBMAX;
}
$('anSubL').addEventListener('change',e=>{const c=e.target.closest('[data-ansc]');if(c&&anSubs[+c.dataset.ansc])anSubs[+c.dataset.ansc][1]=c.checked?1:0});
$('anSubL').addEventListener('input',e=>{const t=e.target.closest('[data-anst]');if(t&&anSubs[+t.dataset.anst])anSubs[+t.dataset.anst][0]=t.value});
$('anSubL').addEventListener('click',e=>{const b=e.target.closest('[data-ansx]');if(b){anSubs.splice(+b.dataset.ansx,1);anSubsUI()}});
function anSubAdd(){const v=$('anSubN').value.trim();if(!v||anSubs.length>=AN_SUBMAX)return;anSubs.push([v.slice(0,120),0]);$('anSubN').value='';anSubsUI();$('anSubN').focus()}
$('anSubB').addEventListener('click',anSubAdd);
$('anSubN').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();anSubAdd()}});
function anFormUI(){
  const r=$('anR').value,hasD=!!$('anD').value;
  $('anRepW').hidden=!r||r==='hi';
  $('anIL').textContent=r&&r!=='hi'?TK_FREQ[r]:'';
  $('anDX').hidden=!hasD&&!$('anS').value;
  $('anRemNote').hidden=!hasD&&!$('anS').value;
}
for(const id of ['anR','anD','anS'])$(id).addEventListener('input',anFormUI);
/* Saat ya da tekrar seçilip gün boşsa gün bugün olur */
for(const id of ['anS','anR'])$(id).addEventListener('change',()=>{if($('anS').value||$('anR').value){if(!$('anD').value)$('anD').value=today();anFormUI()}});
/* Hızlı gün: bugün, yarın, hafta sonu (sıradaki Cumartesi; bugün Cumartesi/Pazar ise bugün), haftaya (sıradaki Pazartesi) */
function anQuickDay(k,t){
  const w=tkDate(t).getDay();
  if(k==='hs')return tkAdd(t,w===6||w===0?0:6-w);
  if(k==='ph')return tkAdd(t,(8-w)%7||7);
  return tkAdd(t,+k||0);
}
$('anQD').addEventListener('click',e=>{const b=e.target.closest('[data-qd]');if(!b)return;$('anD').value=anQuickDay(b.dataset.qd,today());anFormUI()});
$('anDX').addEventListener('click',()=>{$('anD').value='';$('anS').value='';$('anR').value='';anFormUI()});
/* Yeni kayıt formu açılınca imleç başlığa gelir. Kullanıcı o arada formda başka bir alana dokunduysa imleç oradan alınmaz
   (yoksa not için yazılan metin başlığa karışır). */
function anFocus(h,id){setTimeout(()=>{const i=$(id);if(location.hash==='#'+h&&!i.form.contains(document.activeElement))i.focus()},50)}
/* Kapalı bölümün başlığında dolu olanlar: "Not · 2 alt görev · Yüksek öncelik · Bayraklı" */
function anDetUI(){
  const p=+$('anP').value,l=[$('anNot').value.trim()&&T('Not'),anSubs.length&&T`${anSubs.length} alt görev`,p&&T`${['',T('Düşük'),T('Orta'),T('Yüksek')][p]} öncelik`,$('anF').checked&&T('Bayraklı')].filter(Boolean);
  $('anDetS').textContent=l.join(' · ')||T('İsteğe bağlı');
}
$('anDet').addEventListener('toggle',anDetUI);
function anOpenForm(){
  const x=anEdit&&AN[anEdit];
  if(anEdit&&!x){anEdit=null}
  $('anFormH').textContent=x?T('Anımsatıcı'):T('Yeni anımsatıcı');
  $('anErr').textContent='';$('anIcsMsg').textContent='';
  $('anLSel').innerHTML=anLists.map(L=>`<option value="${esc(L.id)}">${esc(L.n)}</option>`).join('');
  const v=x||{};
  $('anN').value=v.n||'';$('anNot').value=v.not||'';
  $('anD').value=v.d||(anNewFor?anNewFor.d||'':'');$('anS').value=v.s||'';
  $('anR').value=anWeekday(v)?'hi':v.r||'';
  $('anI').value=v.i||1;$('anU').value=v.u||'';
  $('anLSel').value=x?anLid(v):anNewFor&&anNewFor.l||AN_DEF;
  $('anP').value=String(v.p||0);
  $('anF').checked=x?!!v.f:!!(anNewFor&&anNewFor.f);
  anSubs=(v.a||[]).map(s=>s.slice());anSubsUI();$('anSubN').value='';
  /* Az kullanılan alanlar kapalı durur; biri doluysa açık gelir */
  $('anDet').open=!!($('anNot').value||anSubs.length||v.p||$('anF').checked);anDetUI();
  $('anEditW').hidden=!x;
  $('anDone').textContent=x&&x.ok?T('Tamamlanmadı say'):T('Tamamlandı');
  $('anSnz').hidden=!x||!x.d||!!x.ok||!!x.r;
  $('anSnzA').hidden=anNowHM()>='18:30';
  anFormUI();
  if(!x)anFocus('anform','anN');
}
function anFromForm(){
  const n=$('anN').value.trim();
  if(!n){$('anErr').textContent=T('Başlık yaz.');return null}
  const old=anEdit&&AN[anEdit],x={n:n.slice(0,200),c:old&&old.c||Date.now()};
  const l=$('anLSel').value;if(l&&l!==AN_DEF&&anLists.some(L=>L.id===l))x.l=l;
  let d=$('anD').value;const s=$('anS').value,r=$('anR').value;
  if(!d&&(s||r))d=today();
  if(d){
    if(!tkOk(d)){$('anErr').textContent=T('Geçerli bir gün seç.');return null}
    x.d=d;
    if(TK_HM.test(s))x.s=s;
    if(r==='hi'){x.r='h';x.w=[1,2,3,4,5]}
    else if(TK_FREQ[r]){x.r=r;const i=Math.round(+$('anI').value);if(i>1&&i<100)x.i=i}
    const u=$('anU').value;
    if(x.r&&u){if(!tkOk(u)||u<d){$('anErr').textContent=T('Tekrarın son günü, anımsatıcının gününden önce olamaz.');return null}x.u=u}
  }
  const not=$('anNot').value.trim();if(not)x.not=not.slice(0,1000);
  if($('anF').checked)x.f=1;
  const p=+$('anP').value;if(p>=1&&p<=3)x.p=p;
  const a=anSubs.filter(s=>s[0].trim()).map(s=>[s[0].trim().slice(0,120),s[1]?1:0]);if(a.length)x.a=a;
  if(old&&old.ok)x.ok=old.ok;
  return x;
}
$('anForm').addEventListener('submit',e=>{
  e.preventDefault();
  const x=anFromForm();if(!x)return;
  const id=anEdit&&AN[anEdit]?anEdit:anNewId();
  if(!AN[id]&&Object.keys(AN).length>=AN_MAX){$('anErr').textContent=T`En fazla ${AN_MAX} anımsatıcı olabilir. Tamamlananları silerek yer aç.`;return}
  if(anBytes({[id]:x})>AN_BYTES){$('anErr').textContent=T('Anımsatıcılar çok yer kaplıyor. Eski ya da uzun notlu anımsatıcıları sil.');return}
  anPut(id,x);
  if(x.d&&!x.ok)anAskNotify();
  anEdit=null;anNav(anBack);
});
$('anDone').addEventListener('click',()=>{const id=anEdit;if(!AN[id])return;const u=anToggle(id);anEdit=null;anNav(anBack,u)});
/* Ertele (tekrarlanmayan, açık anımsatıcı): "1 saat sonra" = şimdiden ya da hatırlatma zamanından (hangisi sonraysa) 1 saat sonra,
   5 dakikaya yuvarlanır; "Bu akşam" = bugün 19:00 (18:30'dan önce görünür); "Yarın" / "Haftaya" = 1 / 7 gün sonra aynı saatte.
   Sadece d/s değişir. */
function anSnooze(x,k){
  const n=Object.assign({},x),t=today();
  if(k==='y'){n.d=tkAdd(t,1);return n}
  if(k==='w'){n.d=tkAdd(t,7);return n}
  if(k==='a'){n.d=t;n.s='19:00';return n}
  const at=new Date(Math.max(Date.now(),x.d?anAt(x):0)+36e5);at.setMinutes(Math.ceil(at.getMinutes()/5)*5,0,0);
  n.d=fmt(at);n.s=String(at.getHours()).padStart(2,'0')+':'+String(at.getMinutes()).padStart(2,'0');
  return n;
}
$('anSnz').addEventListener('click',e=>{
  const b=e.target.closest('[data-snz]'),id=anEdit,old=AN[id];if(!b||!old||!old.d||old.ok||old.r)return;
  const n=anSnooze(old,b.dataset.snz);anPut(id,n);anEdit=null;
  anNav(anBack,[T`Ertelendi: ${anWhen(n)}`,()=>anPut(id,old)]);
});
$('anDel').addEventListener('click',()=>{
  const id=anEdit,old=AN[id];if(!old)return;
  anPut(id,null);anEdit=null;
  anNav(anBack,[T('Anımsatıcı silindi'),()=>anPut(id,old)]);
});
/* Anımsatıcı → .ics etkinliği: alarmlı (saat yoksa 09:00'da çalar), not + alt görevler açıklamada */
function anIcsEv(x){
  const e={n:x.n,d:x.d,h:0};
  for(const k of ['s','r','i','w','u'])if(x[k]!=null)e[k]=x[k];
  const not=[x.not,...(x.a||[]).map(s=>'- '+s[0])].filter(Boolean).join('\n');if(not)e.not=not;
  return e;
}
/* Telefon takvimine ekle: günü olan anımsatıcı */
$('anIcs').addEventListener('click',()=>{
  const x=anFromForm();if(!x)return;
  if(!x.d){$('anIcsMsg').textContent=T('Önce bir gün seç.');return}
  tkDownload(tkIcs({[(anEdit||anNewId())+'-an']:anIcsEv(x)}),(x.n.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,40)||'animsatici')+'.ics');
  $('anIcsMsg').textContent=T('Dosya indirildi. Açınca telefonunun takvimine eklenir; hatırlatmayı o takvim verir.');
});
/* Hepsini telefon takvimine ekle: günü olan tüm açık anımsatıcılar tek dosyada (aynı UID: tekrar eklenirse takvim günceller) */
const anIcsList=()=>Object.entries(AN).filter(([,x])=>!x.ok&&x.d);
$('anIcsAll').addEventListener('click',()=>{
  const L=anIcsList();if(!L.length)return;
  tkDownload(tkIcs(Object.fromEntries(L.map(([id,x])=>[id+'-an',anIcsEv(x)]))),'y-animsaticilar.ics');
  $('anIcsAllM').textContent=T`${L.length} anımsatıcı dosyaya yazıldı. Dosyayı açınca telefonunun takvimine eklenir.`;
});
$('anAdd').addEventListener('click',()=>{
  anEdit=null;
  anNewFor=location.hash==='#anliste'?{l:AN_SMART[anCur]?AN_DEF:anCur,d:anCur==='bugun'||anCur==='plan'?today():'',f:anCur==='bayrak'}:null;
  location.hash='anform';
});

/* ---------- Liste formu ---------- */
function anLColUI(){for(const b of document.querySelectorAll('#anLCols [data-anc]')){const on=+b.dataset.anc===anLCol;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}}
$('anLCols').innerHTML=TK_COL.map((c,i)=>`<button type="button" data-anc="${i}" style="background:${c}" aria-label="${TK_COLN[i]}"></button>`).join('');
$('anLCols').addEventListener('click',e=>{const b=e.target.closest('[data-anc]');if(b){anLCol=+b.dataset.anc;anLColUI()}});
function anOpenLForm(){
  const L=anLEdit&&anLists.find(x=>x.id===anLEdit);
  if(!L)anLEdit=null;
  $('anLFH').textContent=L?T('Listeyi düzenle'):T('Yeni liste');
  $('anLN').value=L?L.n:'';anLCol=L?L.c:(anLists.length%TK_COL.length);anLColUI();
  $('anLErr').textContent='';
  $('anLDel').hidden=!L||L.id===AN_DEF;
  if(!L)anFocus('anlform','anLN');
}
$('anLAdd').addEventListener('click',()=>{anLEdit=null;location.hash='anlform'});
$('anLEd').addEventListener('click',()=>{anLEdit=anCur;location.hash='anlform'});
$('anLForm').addEventListener('submit',e=>{
  e.preventDefault();
  const n=$('anLN').value.trim();if(!n){$('anLErr').textContent=T('Liste adı yaz.');return}
  if(!anLoaded){$('anLErr').textContent=T('Veriler yükleniyor, biraz sonra tekrar dene.');return}
  const i=anLists.findIndex(x=>x.id===anLEdit);
  if(i>=0)anLists[i]=Object.assign({},anLists[i],{n:n.slice(0,40),c:anLCol});
  else{
    if(anLists.length>=AN_LMAX){$('anLErr').textContent=T`En fazla ${AN_LMAX} liste olabilir.`;return}
    const id=Date.now().toString(36);anLists.push({id,n:n.slice(0,40),c:anLCol});anCur=id;
  }
  anPutMany({},true);
  const was=anLEdit;anLEdit=null;
  if(was)navDone('anliste',['anliste']);else location.replace('#anliste');
});
/* Listeyi sil: içindeki anımsatıcılarla birlikte; geri alınabilir */
$('anLDel').addEventListener('click',()=>{
  const id=anLEdit,L=anLists.find(x=>x.id===id);if(!L||id===AN_DEF)return;
  const oldLists=anLists.slice(),ch={},old={};
  for(const [rid,x] of Object.entries(AN))if(x.l===id){ch[rid]=null;old[rid]=x}
  anLists=anLists.filter(x=>x.id!==id);anPutMany(ch,true);
  anLEdit=null;anCur='bugun';
  anNav('animsatici',[T`"${L.n}" listesi silindi`,()=>{anLists=oldLists;anPutMany(old,true)}]);
});

/* ---------- Hatırlatmalar ----------
   Y açıkken her 30 sn bakılır; zamanı gelen (son 15 dk içinde) anımsatıcı bildirim olarak gösterilir. Uygulama kapalıyken
   bildirim için sunucu gerekir (ücretsiz planda yok): "Telefon takvimine ekle" ile telefonun takvimi hatırlatır. */
function anFired(){try{return JSON.parse(localStorage.getItem('y-an-fired')||'{}')||{}}catch(e){return {}}}
function anTick(){
  if(!anLoaded)return;
  const now=Date.now(),fired=anFired();let ch=false;
  for(const [k,v] of Object.entries(fired))if(now-v>9*864e5){delete fired[k];ch=true}
  for(const [id,x] of Object.entries(AN)){
    if(x.ok||!x.d)continue;
    const at=anAt(x),key=id+'|'+x.d+'|'+(x.s||'');
    if(now>=at&&now-at<15*6e4&&!fired[key]){fired[key]=now;ch=true;anNotify(id,x)}
  }
  if(ch)try{localStorage.setItem('y-an-fired',JSON.stringify(fired))}catch(e){}
}
function anNotify(id,x){
  const body=T`Anımsatıcı${x.s?' · '+x.s:''}${x.not?' · '+x.not.slice(0,80):''}`;
  $('tkToastT').textContent=x.n+' · '+body;$('tkToast').hidden=false;
  try{
    if(window.Notification&&Notification.permission==='granted'){
      const o={body,tag:'y-an-'+id,icon:'icon-192.png',data:{hash:'animsatici'}};
      if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.ready.then(r=>r.showNotification(x.n,o)).catch(()=>{});
      else{const n=new Notification(x.n,o);n.onclick=()=>{try{window.focus()}catch(e){}location.hash='animsatici';n.close()}}
    }
  }catch(e){}
  try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
}
function anAskNotify(){try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission().catch(()=>{})}catch(e){}}
setInterval(anTick,30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')anTick()});

TASLAK.anform={hazir:()=>anLoaded,al:()=>({e:anEdit,a:anSubs,l:anCur}),
  koy(x){if(x.e&&!AN[x.e])return false;anEdit=x.e;anCur=x.l},
  ui(x){anSubs=x.a;anSubsUI();anFormUI();anDetUI()}};
TASLAK.anlform={hazir:()=>anLoaded,al:()=>({e:anLEdit,c:anLCol}),
  koy(x){if(!x.e)return;if(!anLists.some(l=>l.id===x.e))return false;anLEdit=anCur=x.e},
  ui(x){anLCol=x.c;anLColUI()}};
SUBS.push({screen:'an',views:AN_VIEWS,
  open(h){
    const back={animsatici:'#ana',anliste:'#animsatici',anform:['animsatici','takvim','tkhafta','tkliste'].includes(navFrom)?'#'+navFrom:'#anliste',anlform:anLEdit?'#anliste':'#animsatici'}[h];
    $('anBack').href=back;$('anCancel').href=h==='anform'?back:'#anliste';
    $('anBack').setAttribute('aria-label',h==='animsatici'?T('Ana menü'):T('Geri'));
    $('anAdd').hidden=h==='anform'||h==='anlform'||(h==='anliste'&&anCur==='bitti');
    if(h!=='animsatici')$('anAra').hidden=true;
    if(h==='anform')anOpenForm();
    else if(h==='anlform')anOpenLForm();
    else{anNewFor=null;anRender()}
    anTick();
  },
  /* Ana menüdeki "Bugün" kartı: bugünün ve gecikmiş anımsatıcılar */
  bos:()=>anLoaded&&!Object.keys(AN).length,
  today(){
    if(!anLoaded)return [];
    const t=today(),open=Object.values(AN).filter(x=>!x.ok);
    if(!open.length)return [];
    const due=open.filter(x=>x.d&&x.d<=t),late=due.filter(anLate).length;
    /* Sıradaki: bugünün saati gelmemiş ilk anımsatıcısı (ad kısaltılır) */
    const nx=due.filter(x=>x.d===t&&x.s&&!anLate(x)).sort((a,b)=>a.s<b.s?-1:1)[0],nn=nx&&(nx.n.length>22?nx.n.slice(0,21)+'…':nx.n);
    const v=due.length?`${T`${due.length} bugün${late?` · ${T`${late} gecikmiş`}`:''}${nx?' · '+nx.s+' '+nn:''}`}`:T('Bugün için yok');
    return [{k:T('Anımsatıcı'),v,go:'anliste',on:()=>{anCur='bugun';anShowDone=false;anLim=300}}];
  },
  start(uid){anStart(uid)},
  stop(){anStop()},
  day(){anRender()}
});
