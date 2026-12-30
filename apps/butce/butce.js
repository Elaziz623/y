'use strict';
/* Y Bütçe — Y'nin alt uygulaması: harcama takibi. Tutarı yaz, kategoriye dokun; aylık özet, kategoriler, isteğe bağlı aylık sınırlar.
   Ortak araçlar: $, esc, db, SUBS, undoBar, navDone, homeToday (core.js); today (cut.js); tkOk, tkAdd, tkN, tkLong, tkShort, tkDate, tkDim, TK_DS (takvim.js).
   Firestore: ana belge users/{uid}/apps/butce : {v:1, t, cfg?:"<JSON>"}
     cfg {pb: para birimi kodu (yoksa BAM; hiç kaydı olmayana telefonun ülkesinden tahmin edilir ve ilk kayıtla birlikte yazılır), ab?: ayın başladığı gün 2-28 (yoksa 1; sadece gösterim, kayıtlar yine takvim ayının belgesinde), kat?:{e?:[{i: id, n: ad, c?: 0–5 renk}] eklenen kategoriler, g?:[id] gizlenenler (eski kayıtlarda adı görünür)}, lim?:{t?: aylık toplam sınır, k?:{kategori: aylık sınır}} (sınırlar kuruş),
          tek?:[{i: ilk kaydın id'si, a: tutar, k?|g?, n?, gn: ayın günü 1-31, b: önerilecek ilk ay "YYYY-AA"}]} her ay tekrarlayanlar.
          Kendiliğinden kayıt açılmaz: ayda bir "Ekle" ile eklenir, eklenen kaydın id'si <i>_<YYYYAA> (iki cihaz eklese de tek kayıt).
   Ay belgeleri users/{uid}/apps/butce/ay/{YYYY-AA} : {t, h:{<id>:"<JSON>"}}
     kayıt {a: tutar (kuruş/fening, tam sayı > 0), d: gün "YYYY-AA-GG" (belgenin ayında), k?: kategori (gelirde yok), g?:1 gelir, n?: not, c?: oluşturma (ms)}
   Her kayıt h içinde ayrı alan olarak merge ile yazılır; kurallar ayda en fazla 1000 kayda izin verir. */
const BT_VIEWS=['butce','btform','btayar'];
const BT_MAX=1000,BT_AMAX=1e10,BT_NMAX=100,BT_ILK=6,BT_KILK=4,BT_TILK=3,BT_TMAX=50,BT_GMAX=60;
const BT_PB={BAM:'KM',EUR:'€',TRY:'₺',USD:'$',GBP:'£',CHF:'CHF',RSD:'RSD'};
const BT_KAT=[['market',T('Market'),'#059669'],['yemek',T('Yeme içme'),'#d97706'],['ulasim',T('Ulaşım'),'#2563eb'],['kira',T('Kira, yurt'),'#7c3aed'],['fatura',T('Fatura'),'#0891b2'],
  ['saglik',T('Sağlık'),'#dc2626'],['okul',T('Okul'),'#4f46e5'],['giyim',T('Giyim'),'#db2777'],['eglence',T('Eğlence'),'#9333ea'],['diger',T('Diğer'),'#64748b']];
const BT_KMAX=20,BT_KTOP=60,BT_KN=24; /* eklenen kategori: görünen en fazla, gizlilerle en fazla, ad uzunluğu */
/* Eklenenler "Diğer"den önce gelir. btKats: hepsi (gizliler de); btKatAcik: seçilebilenler */
const btKats=(k=btCfg.kat)=>{const e=(k&&k.e||[]).map(x=>[x.i,x.n,TK_COL[x.c||0]]);return [...BT_KAT.slice(0,-1),...e,BT_KAT[BT_KAT.length-1]]};
const btKatAcik=(k=btCfg.kat)=>btKats(k).filter(([i])=>!(k&&k.g||[]).includes(i));
/* BT: {ay:{id:kayıt}}; btRaw: aynı düzende ham metinler (gelen verinin kendi yazmamızın yankısı olup olmadığını anlamak için) */
let BT={},btRaw={},btCfg={},btCfgRaw=null,btRef=null,btUnsub=[],btPend={main:false,mon:false},btMainOk=false,btLoaded=false,btSrv=false,btFail=false,btErr=false;
/* btHepsi: ayın bütün kayıtları gösterilsin mi (yoksa son günler, en az BT_ILK kayıt); btKHepsi: bütün kategoriler (yoksa en çok harcanan BT_KILK) */
/* btTHepsi: bu ay eklenmemiş bütün tekrarlayanlar (yoksa ilk BT_TILK) */
/* btBitti: form kaydedildi, ekran değişene kadar ikinci dokunuş yok sayılır */
let btM=null,btKat='',btEdit=null,btHepsi=false,btKHepsi=false,btTHepsi=false,btBitti=false;
/* btTk: form, bu ay henüz eklenmemiş tekrarlayan kayıt için açıldı {i,ay}; btF0: form açılırken gün ve "her ay" işareti */
let btTk=null,btF0={gun:0,tek:false};

/* ---------- Tutar ve ay yardımcıları ---------- */
/* "12,5" "12.50" "1.250,50" "1,250.50" "1.250" → kuruş; anlaşılmazsa null. Son ayraçtan sonra 1-2 hane varsa ondalıktır, 3 hane varsa binliktir. */
function btPara(s){
  const m=/^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2}))?$/.exec(String(s).replace(/[\s\u00a0]/g,''));if(!m)return null;
  const a=+m[1].replace(/[.,]/g,'')*100+ +((m[2]||'')+'00').slice(0,2);
  return a>0&&a<=BT_AMAX?a:null;
}
/* Hiç kaydı ve ayarı olmayan kişiye telefonun saat dilimine, o yoksa diline göre para birimi. Kaydı olup pb'si olmayan eski kullanıcıda BAM kalır. */
const BT_TZ={'Europe/Sarajevo':'BAM','Europe/Istanbul':'TRY','Europe/Belgrade':'RSD','Europe/Zurich':'CHF','Europe/London':'GBP'},BT_UL={BA:'BAM',TR:'TRY',RS:'RSD',CH:'CHF',GB:'GBP',US:'USD'};
function btTahmin(){
  let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){/* bilinmiyor */}
  return BT_TZ[z]||(/^Europe\//.test(z)?'EUR':BT_UL[String(navigator.language||'').split('-')[1]]||'EUR');
}
/* btYeniK: yeni kullanıcı mı; ayar ve aylar sunucudan ilk gelince bir kez belli olur (null: henüz bilinmiyor). Sonradan her kaydını silen eski
   kullanıcı yeni sayılmaz. btErken: bilinmeden önce (ör. internetsiz) eklenen kayıtlar; btErkenC: o sırada ayar yokken ilk ayar yazıldı. */
let btErkenC=false,btYeniK=null,btMainSrv=false,btErken=new Set(),btSP0='';
const btSadeceErken=()=>Object.values(BT).every(m=>Object.keys(m).every(i=>btErken.has(i)));
const btPbK=()=>btCfg.pb||((btYeniK===null?btSadeceErken():btYeniK)?btTahmin():'BAM');
function btKarar(){
  /* Telefondaki kopyada eski kayıt varsa sunucu beklenmez: o arada son kaydını silen eski kullanıcı yeni sanılmasın */
  if(btYeniK!==null||!(btMainSrv&&btSrv)&&btSadeceErken())return;
  btYeniK=(!btCfgRaw||btErkenC)&&btSadeceErken();
  if(btYeniK&&!btCfg.pb&&(btErken.size||btErkenC))btCfgYaz(Object.assign({pb:btTahmin()},btCfg));else btRender();
  if(location.hash==='#btayar'&&$('btSP').value===btSP0)$('btSP').value=btSP0=btPbK();
}
const btPb=()=>BT_PB[btPbK()];
const btSayi=a=>(a/100).toLocaleString(YEREL,{minimumFractionDigits:a%100?2:0,maximumFractionDigits:2});
const btTutar=a=>btSayi(a)+'\u00a0'+btPb();
/* Forma yazılacak hâli: binlik ayracı olmadan */
const btYaz=a=>a?(a/100).toFixed(a%100?2:0).replace('.',','):'';
const btAyOf=d=>d.slice(0,7);
const btAyAdd=(m,k)=>{const [y,a]=m.split('-').map(Number),n=y*12+a-1+k;return Math.floor(n/12)+'-'+String(n%12+1).padStart(2,'0')};
/* Bütçe ayı: cfg.ab gününde başlar (ör. maaş günü 25: 25 Ara – 24 Oca). Adı, başladığı takvim ayıdır ("2026-12"); btM hep budur.
   ab yoksa takvim ayıyla aynı. BT ve belgeler her zaman takvim ayına göredir. */
const btBas=()=>btCfg.ab||1;
const btIlk=m=>m+'-'+String(btBas()).padStart(2,'0');
const btSon=m=>tkAdd(btIlk(btAyAdd(m,1)),-1);
const btDonOf=d=>+d.slice(8)>=btBas()?btAyOf(d):btAyAdd(btAyOf(d),-1);
const btDonK=m=>(btBas()>1?[m,btAyAdd(m,1)]:[m]).flatMap(a=>Object.entries(BT[a]||{})).filter(([,x])=>btDonOf(x.d)===m);
/* Ayar değişince (bu cihazda ya da başkasında) içinde olunan ay açıksa yine içinde olunan ay kalır */
function btCfgKoy(c){const bu=btM&&btM===btDonOf(today());btCfg=c;if(bu)btM=btDonOf(today())}
const btAyAd=m=>{
  if(btBas()===1)return tkDate(m+'-01').toLocaleDateString(YEREL,{month:'long',year:'numeric'});
  const s=btSon(m);return tkShort(btIlk(m))+' – '+tkShort(s)+(s.slice(0,4)===today().slice(0,4)?'':' '+s.slice(0,4));
};
/* Kuralların izin verdiği aralık: 2020'den gelecek yılın sonuna */
const btAyOk=m=>m>='2020-01'&&m<=(new Date().getFullYear()+1)+'-12';
/* Gezinme: ay 1'inde başlamıyorsa Ocak 2020'nin ilk günleri "2019-12" bütçe ayındadır */
const btGezOk=m=>btAyOk(m)||m===btDonOf('2020-01-01');
const btKatOf=x=>btKats().find(k=>k[0]===x.k)||BT_KAT[BT_KAT.length-1];

/* ---------- Veri ---------- */
/* Veritabanından gelen kaydı temizle: bozuk ya da başka aya ait kayıt atılır */
function btClean(x,ay){
  if(!x||typeof x!=='object'||!Number.isInteger(x.a)||x.a<=0||x.a>BT_AMAX||!tkOk(x.d)||btAyOf(x.d)!==ay)return null;
  const o={a:x.a,d:x.d};
  if(x.g===1)o.g=1;
  else o.k=typeof x.k==='string'&&/^[a-z0-9]{1,20}$/.test(x.k)?x.k:'diger';
  if(typeof x.n==='string'&&x.n)o.n=x.n.slice(0,BT_NMAX);
  if(Number.isFinite(x.c)&&x.c>0)o.c=x.c;
  return o;
}
function btParse(raw){
  const o={};
  for(const [ay,h] of Object.entries(raw)){
    o[ay]={};
    for(const [id,v] of Object.entries(h)){let x=null;try{x=btClean(JSON.parse(v),ay)}catch(_){}if(x)o[ay][id]=x}
  }
  return o;
}
function btParseCfg(s){
  let c=null;try{c=JSON.parse(s||'null')}catch(e){}
  if(!c||typeof c!=='object'||Array.isArray(c))return {};
  /* Bilinmeyen alanlar kalır (sonraki sürümlerin ayarı silinmesin) */
  const o=Object.assign({},c),ok=v=>Number.isInteger(v)&&v>0&&v<=BT_AMAX;
  if(!Object.keys(BT_PB).includes(o.pb))delete o.pb;
  if(!(Number.isInteger(o.ab)&&o.ab>1&&o.ab<=28))delete o.ab;
  const l=o.lim&&typeof o.lim==='object'?o.lim:{},lk=l.k&&typeof l.k==='object'?l.k:{};
  o.lim={k:Object.fromEntries(Object.entries(lk).filter(([,v])=>ok(v)))};
  if(ok(l.t))o.lim.t=l.t;
  if('kat' in o){
    const k=o.kat&&typeof o.kat==='object'?o.kat:{},s=v=>typeof v==='string',sabit=i=>BT_KAT.some(b=>b[0]===i);
    const e=(Array.isArray(k.e)?k.e:[]).filter((x,i,l)=>x&&s(x.i)&&/^[a-z0-9]{1,20}$/.test(x.i)&&!sabit(x.i)&&s(x.n)&&x.n.trim()&&l.findIndex(y=>y&&y.i===x.i)===i).slice(0,BT_KTOP)
      .map(x=>Object.assign({i:x.i,n:x.n.trim().slice(0,BT_KN)},Number.isInteger(x.c)&&x.c>0&&x.c<TK_COL.length&&{c:x.c}));
    const g=(Array.isArray(k.g)?k.g:[]).filter((i,n,l)=>i!=='diger'&&(sabit(i)||e.some(x=>x.i===i))&&l.indexOf(i)===n);
    o.kat=Object.assign({},e.length&&{e},g.length&&{g});if(!e.length&&!g.length)delete o.kat;
  }
  if('tek' in o){
    o.tek=(Array.isArray(o.tek)?o.tek:[]).filter((x,i,l)=>x&&typeof x.i==='string'&&/^[A-Za-z0-9-]{1,40}$/.test(x.i)&&ok(x.a)&&Number.isInteger(x.gn)&&x.gn>=1&&x.gn<=31&&
      typeof x.b==='string'&&/^20\d\d-(0[1-9]|1[0-2])$/.test(x.b)&&l.findIndex(y=>y&&y.i===x.i)===i).slice(0,BT_TMAX).map(x=>{
      if(!('ge' in x))return x;
      const y=Object.assign({},x),g=(Array.isArray(x.ge)?x.ge:[]).filter(m=>typeof m==='string'&&/^20\d\d-(0[1-9]|1[0-2])$/.test(m));
      if(g.length)y.ge=g;else delete y.ge;return y;
    });
    if(!o.tek.length)delete o.tek;
  }
  return o;
}
async function btRead(r){
  const [m,q]=await Promise.all([r.get(),r.collection('ay').get()]),raw={};
  q.forEach(d=>{raw[d.id]=(d.data()||{}).h||{}});
  return m.exists||q.size?{ayarlar:btParseCfg(m.exists?m.data().cfg:null),kayitlar:btParse(raw)}:null;
}
function btSt(){
  const el=$('btSt');if(!btRef){el.textContent='';return}
  if(btErr){el.textContent=T('Veriler okunamadı');return}
  if(!btLoaded){el.textContent=navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…');return}
  if(btFail){el.textContent=T('Kaydedilemedi');return}
  const pend=btPend.main||btPend.mon;
  el.textContent=!navigator.onLine?(pend?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):(pend?T('Kaydediliyor…'):T('Kaydedildi'));
}
/* Yazmanın sonucu: true yazıldı, false reddedildi (internet yokken bağlantı gelene kadar bekler) */
function btSonuc(p){btSt();return p.then(()=>{if(btFail){btFail=false;btSt()}return true},()=>{btFail=true;btSt();return false})}
/* Kaydı yaz (x) ya da sil (null). Gün başka aya taşındıysa eski aydan silinip yenisine yazılır, ikisi tek seferde. cfg: ayar da değiştiyse aynı seferde. */
function btPut(id,x,cfg){
  if(!btRef)return Promise.resolve(false);
  if(x&&btYeniK===null)btErken.add(id);
  if(x&&btYeniK&&!btCfg.pb)cfg=Object.assign({pb:btTahmin()},cfg||btCfg);
  const DEL=firebase.firestore.FieldValue.delete(),w={};
  for(const ay of Object.keys(BT))if(BT[ay][id]&&(!x||btAyOf(x.d)!==ay)){delete BT[ay][id];delete btRaw[ay][id];w[ay]=DEL}
  if(x){const ay=btAyOf(x.d),s=JSON.stringify(x);(BT[ay]=BT[ay]||{})[id]=x;(btRaw[ay]=btRaw[ay]||{})[id]=s;w[ay]=s}
  const b=db.batch();
  for(const [ay,v] of Object.entries(w))b.set(btRef.collection('ay').doc(ay),{t:Date.now(),h:{[id]:v}},{merge:true});
  if(cfg){if(btYeniK===null&&!btCfgRaw)btErkenC=true;btCfgKoy(cfg);btCfgRaw=JSON.stringify(cfg);b.set(btRef,{v:1,t:Date.now(),cfg:btCfgRaw},{merge:true})}
  btRender();return btSonuc(b.commit());
}
const btNewId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const btDolu=(ay,id)=>{const h=BT[ay]||{};return !h[id]&&Object.keys(h).length>=BT_MAX};
function btStart(uid){
  btStop();
  btRef=db.collection('users').doc(uid).collection('apps').doc('butce');
  const hata=()=>{btErr=true;btSt()};
  btUnsub.push(btRef.onSnapshot({includeMetadataChanges:true},s=>{
    const c=s.exists&&s.data().cfg||null;btPend.main=s.metadata.hasPendingWrites;
    /* İnternet yokken telefonda kopya da yoksa boş cevap gelir: ayar yok sanıp üstüne yazılmasın */
    if(!s.exists&&s.metadata.fromCache){btSt();return}
    const ilk=!btMainOk,ayni=!ilk&&c===btCfgRaw;btMainOk=true;if(!s.metadata.fromCache)btMainSrv=true;
    if(!ayni){btCfgRaw=c;btCfgKoy(btParseCfg(c));btRender()}
    /* Ayar ekranı veri gelmeden açıldıysa boş kalan form şimdi dolar */
    if(ilk&&location.hash==='#btayar')btOpenAyar();
    if(!ayni&&location.hash==='#btform')btFKUI();
    btKarar();
    btSt();
  },hata));
  btUnsub.push(btRef.collection('ay').onSnapshot({includeMetadataChanges:true},q=>{
    const raw={};q.forEach(d=>{raw[d.id]=Object.assign({},(d.data()||{}).h)});
    btPend.mon=q.metadata.hasPendingWrites;
    /* btSrv: aylar sunucudan geldi (telefondaki boş kopya "hiç kayıt yok" demek değildir) */
    const ayni=btLoaded&&btAyniRaw(raw);btLoaded=true;if(!q.metadata.fromCache)btSrv=true;
    if(!ayni){btRaw=raw;BT=btParse(raw);btRender()}
    btKarar();btSt();
  },hata));
  btSt();
}
function btAyniRaw(raw){
  for(const ay of new Set([...Object.keys(raw),...Object.keys(btRaw)])){
    const a=raw[ay]||{},b=btRaw[ay]||{},k=Object.keys(a);
    if(k.length!==Object.keys(b).length||k.some(id=>a[id]!==b[id]))return false;
  }
  return true;
}
function btStop(){
  for(const f of btUnsub)f();
  btUnsub=[];btRef=null;BT={};btRaw={};btCfg={};btCfgRaw=null;btPend={main:false,mon:false};btMainOk=btLoaded=btSrv=btMainSrv=btFail=btErr=btErkenC=false;btYeniK=null;btErken=new Set();btM=null;btKat='';btEdit=btTk=null;btHepsi=btKHepsi=btTHepsi=btQKTum=false;btQKUst=null;
  $('btA').value='';$('btN').value='';btSt();btRender();
}
window.addEventListener('online',btSt);window.addEventListener('offline',btSt);

/* ---------- Her ay tekrarlayanlar ---------- */
const btTekler=()=>btCfg.tek||[];
const btKok=id=>id.split('_')[0];
const btTekOf=id=>btTekler().find(t=>t.i===btKok(id));
const btTekId=(t,ay)=>t.i+'_'+ay.replace('-','');
/* Kaydın serideki ayı: eklenenlerde id'den (kira geç ya da erken ödenip başka aya yazılmış olabilir), ilk kayıtta kendi ayı */
const btSeriAy=(id,ay)=>{const m=/_(\d{4})(\d\d)$/.exec(id);return m?m[1]+'-'+m[2]:ay};
const btTekGun=(t,ay)=>ay+'-'+String(Math.min(t.gn,tkDim(tkDate(ay+'-01')))).padStart(2,'0');
/* Tekrarlayanın o aydaki kaydı (henüz kaydedilmemiş) */
function btTekX(t,ay){
  const x=btClean({a:t.a,d:btTekGun(t,ay),k:t.k,g:t.g,n:t.n},ay);x.c=Date.now();return x;
}
/* Tekrarlayanın bütçe ayına düşen takvim ayı (ay 25'inde başlıyorsa ayın 5'i sonraki takvim ayındadır) */
const btTekAy=(t,m)=>t.gn>=btBas()?m:btAyAdd(m,1);
/* Bütçe ayında henüz eklenmemiş ve atlanmamış (t.ge) tekrarlayanlar; gelecek aylar için önerilmez */
function btBekleyen(m){
  if(!btLoaded||!btMainOk||m>btDonOf(today()))return [];
  const gun=t=>btTekGun(t,btTekAy(t,m));
  return btTekler().filter(t=>{const ay=btTekAy(t,m);return t.b<=ay&&!(t.ge||[]).includes(ay)&&!(BT[ay]||{})[t.i]&&!btBul(btTekId(t,ay))}).sort((a,b)=>gun(a)<gun(b)?-1:gun(a)>gun(b)?1:a.gn-b.gn);
}
function btTekHtml(l){
  return l.map(t=>{const x=btTekX(t,btTekAy(t,btM)),k=btKatOf(x),ad=x.n||(x.g?T('Gelir'):k[1]);
    return `<div class="btt1"><button type="button" class="btr" data-btta="${esc(t.i)}"><span class="dot" style="background:${x.g?'var(--acc)':k[2]}"></span><span class="btrt"><b>${esc(ad)}</b><small class="mute">${esc(tkShort(x.d))}</small></span><b class="num${x.g?' btgel':''}">${x.g?'+':''}${btTutar(x.a)}</b></button><button type="button" class="lk" data-btte="${esc(t.i)}" aria-label="${T`${esc(ad)} ekle`}">${T('Ekle')}</button></div>`}).join('');
}
/* Formdan sonra yeni ayar (değişmediyse null). Tutar, not ve kategori serinin en son kaydından gelir: eski bir ayı düzeltmek sonrakileri değiştirmez. */
function btTekAyar(id,x,on){
  const i=btKok(id),t=btTekler().find(y=>y.i===i),ay=btAyOf(x.d),kalan=btTekler().filter(y=>y!==t);
  if(!on)return t&&btF0.tek?Object.assign({},btCfg,{tek:kalan}):null;
  /* Serinin en son kaydı: bu kayıt ya da ondan sonraki bir ayınki */
  let son=x,sonAy=btSeriAy(id,ay);const bu=sonAy;
  for(const [m,h] of Object.entries(BT))for(const [k,v] of Object.entries(h))if(k!==id&&btKok(k)===i&&btSeriAy(k,m)>sonAy){son=v;sonAy=btSeriAy(k,m)}
  if(t&&son!==x)return null;
  /* Ayın günü sadece kendi ayı içinde değiştirilince değişir; kısa aya sığmayan 31 ve başka aya yazılan gün seriyi bozmaz */
  const gun=+son.d.slice(8),y=Object.assign({},t,{i,a:son.a,gn:t&&(gun===btF0.gun||ay!==bu)?t.gn:gun,b:t?t.b:btAyAdd(sonAy,1)});
  for(const k of ['k','g','n'])if(son[k])y[k]=son[k];else delete y[k];
  /* Değişen yoksa ayar yazılmaz: başka cihazın yeni ayarının üstüne eskisi gitmesin */
  if(t&&JSON.stringify(y)===JSON.stringify(t))return null;
  return Object.assign({},btCfg,{tek:kalan.concat(y)});
}

/* ---------- Aylık özet ---------- */
/* Önceki ayla karşılaştırma: içinde olduğumuz ayda aynı güne kadar, bitmiş ayda ayın tamamı */
function btOnceki(o){
  const t=today(),bu=btM===btDonOf(t);if(btM>btDonOf(t))return '';
  /* Ay bitmediyse bugüne kadar; önceki ayda bir takvim ayı önceki aynı güne kadar (kısa ayda son gününe) */
  const kes=bu&&t!==btSon(btM),pm=btAyAdd(btAyOf(t),-1),pt=pm+'-'+String(Math.min(+t.slice(8),tkDim(tkDate(pm+'-01')))).padStart(2,'0');
  const topla=(o,son)=>Object.entries(o.gun).reduce((s,[d,a])=>!kes||d<=son?s+a:s,0),once=topla(btOzet(btAyAdd(btM,-1)),pt);if(!once)return '';
  /* Bu ayın ileri tarihli kayıtları (ör. ay sonu faturası) karşılaştırmaya girmez */
  const f=topla(o,t)-once;
  return `<p class="mute">${bu?(kes?T('Geçen ay bu güne kadar'):T('Geçen ay')):T('Önceki ay')} ${btTutar(once)}${f?` · ${bu?T('şimdi'):T('bu ay')} ${f>0?T`${btTutar(f)} fazla`:T`${btTutar(-f)} az`}`:' '+T('· aynı')}</p>`;
}
function btOzet(m){
  const o={top:0,gelir:0,gun:{},kat:{}};
  for(const [,x] of btDonK(m)){
    if(x.g){o.gelir+=x.a;continue}
    const k=btKatOf(x)[0];
    o.top+=x.a;o.gun[x.d]=(o.gun[x.d]||0)+x.a;o.kat[k]=(o.kat[k]||0)+x.a;
  }
  return o;
}
const btLim=()=>btCfg.lim||{k:{}};
const btBar=(a,b,c)=>`<span class="btbar${a>b?' over':''}"${c?` style="--c:${c}"`:''}><i style="width:${Math.min(100,Math.round(a/b*100))}%"></i></span>`;
function btOzetHtml(o){
  const L=btLim().t,bu=btM===btDonOf(today());
  let h=`<div class="btust"><div><span class="mute">${T('Harcanan')}</span><b class="btbig num">${btTutar(o.top)}</b></div>`;
  if(o.gelir)h+=`<div class="btgk"><span>${T('Gelir')} <b class="num">${btTutar(o.gelir)}</b></span><span>${T('Kalan')} <b class="num">${btTutar(o.gelir-o.top)}</b></span></div>`;
  h+='</div>';
  if(L){
    const kalan=L-o.top;
    h+=btBar(o.top,L);
    if(kalan<0)h+=`<p class="btover">${T`Aylık sınırı ${btTutar(-kalan)} aştın (sınır ${btTutar(L)}).`}</p>`;
    else{
      const g=tkN(btSon(btM))-tkN(today())+1;
      h+=`<p>${T`Sınıra ${btTutar(kalan)} kaldı`}`+(bu?(g>1?`: ${T`${g} gün için günde ${btTutar(Math.floor(kalan/g/100)*100)}.`}`:T(', ayın son günü.')):'.')+'</p>';
    }
  }
  return h+btOnceki(o);
}
function btKatHtml(o){
  const lim=btLim().k||{},rows=btKats().filter(([k])=>o.kat[k]||(lim[k]&&btM===btDonOf(today()))).sort((a,b)=>(o.kat[b[0]]||0)-(o.kat[a[0]]||0));
  /* Sınırı aşılan ya da süzülen kategori kısa listede de görünür */
  const kisa=rows.filter(([k],i)=>i<BT_KILK||btKat===k||(lim[k]&&o.kat[k]>lim[k])),hep=btKHepsi||rows.length-kisa.length<2;
  $('btKM').hidden=hep;$('btKM').textContent=T`Tüm kategoriler (${rows.length})`;
  return (hep?rows:kisa).map(([k,ad,c])=>{
    const a=o.kat[k]||0,l=lim[k];
    const sag=l?`${btSayi(a)} / ${btTutar(l)}`:btTutar(a),alt=l&&a>l?`<small class="btover">${T`Sınırı ${btTutar(a-l)} aştın`}</small>`:'';
    return `<button type="button" class="btk" data-btk="${k}" aria-pressed="${btKat===k}"><span class="btkr"><span class="dot" style="background:${c}"></span><span>${esc(ad)}</span><b class="num">${sag}</b></span>${btBar(a,l||o.top||1,c)}${alt}</button>`;
  }).join('');
}
function btSatir(id,x){
  const k=btKatOf(x),ad=x.g?T('Gelir'):k[1],alt=[x.n&&ad,btTekOf(id)&&T('her ay')].filter(Boolean).join(' · ');
  return `<button type="button" class="btr" data-bte="${esc(id)}"><span class="dot" style="background:${x.g?'var(--acc)':k[2]}"></span><span class="btrt"><b>${esc(x.n||ad)}</b>${alt?`<small class="mute">${esc(alt)}</small>`:''}</span><b class="num${x.g?' btgel':''}">${x.g?'+':''}${btTutar(x.a)}</b></button>`;
}
function btGunAd(d){const t=today();return d===t?T('Bugün'):d===tkAdd(t,-1)?T('Dün'):tkLong(d)}
function btListeHtml(o){
  const by={};
  for(const it of btDonK(btM))if(!btKat||(!it[1].g&&btKatOf(it[1])[0]===btKat))(by[it[1].d]=by[it[1].d]||[]).push(it);
  let gun=Object.keys(by).sort().reverse(),kalan=0;
  if(!btKat&&!btHepsi){
    let n=0,i=0;while(i<gun.length&&n<BT_ILK)n+=by[gun[i++]].length;
    kalan=gun.slice(i).reduce((s,d)=>s+by[d].length,0);gun=gun.slice(0,i);
  }
  const ic=gun.map(d=>{
    /* Günün toplamı sadece birden çok harcama varsa: tek kayıtta aynı tutar iki kez yazmasın */
    const cok=by[d].filter(([,x])=>!x.g).length>1,top=by[d].reduce((s,[,x])=>x.g?s:s+x.a,0);
    const ad=btGunAd(d),kisa=tkShort(d),[u,a]=ad.includes(' ')?[kisa,TK_DS[tkDate(d).getDay()]]:[ad,kisa];
    return `<div class="btgn"><h3 class="btgh" aria-label="${esc(ad)}"><b>${esc(u)}</b><span>${esc(a)}</span></h3><div>`+by[d].sort((a,b)=>(b[1].c||0)-(a[1].c||0)).map(([id,x])=>btSatir(id,x)).join('')+(cok?`<p class="btgt"><span>${T('Günün toplamı')}</span><span class="num">${btTutar(top)}</span></p>`:'')+'</div></div>';
  }).join('');
  return !gun.length?'':`<div class="card btlst">${ic}</div>`+(kalan?`<button class="ghost btmore" type="button" data-btmore>${T`Ayın tümünü göster (${kalan} kayıt daha)`}</button>`:'');
}
function btRender(){
  homeToday();
  if(location.hash!=='#butce'||!$('bt').classList.contains('on'))return;
  if(!btM)btM=btDonOf(today());
  const o=btOzet(btM),bu=btM===btDonOf(today());
  if(btKat&&!o.kat[btKat])btKat='';
  $('btMT').textContent=btAyAd(btM);
  $('btMN').hidden=bu;
  $('btPrev').disabled=!btGezOk(btAyAdd(btM,-1));$('btNext').disabled=!btGezOk(btAyAdd(btM,1));
  $('btQF').hidden=!bu;$('btPbL').textContent=T`Tutar (${btPb()})`;
  $('btSum').innerHTML=btOzetHtml(o);btQKUI();
  const tl=btBekleyen(btM);$('btTW').hidden=!tl.length;
  /* Ay başında uzun liste kayıtları aşağı itmesin; tek satır için düğme çıkmaz */
  const tk=!btTHepsi&&tl.length>BT_TILK+1;$('btTT').hidden=!tk;$('btTT').textContent=T`Tümü (${tl.length})`;$('btTL').innerHTML=btTekHtml(tk?tl.slice(0,BT_TILK):tl);
  const kh=btKatHtml(o);
  $('btKW').hidden=!kh;$('btK').innerHTML=kh;
  $('btLH').textContent=btKat?btKatOf({k:btKat})[1]:T('Kayıtlar');$('btKX').hidden=!btKat;
  $('btL').innerHTML=btListeHtml(o)||`<p class="mute btempty">${!btLoaded?T('Yükleniyor…'):bu?T('Bu ay kayıt yok. Yukarıya tutarı yaz, kategoriye dokun.'):T('Bu ay kayıt yok.')}</p>`;
}

/* ---------- Ay gezinme, kategori süzme ---------- */
function btGit(m){if(!btGezOk(m))return;btM=m;btKat='';btHepsi=btKHepsi=btTHepsi=false;btRender()}
$('btPrev').addEventListener('click',()=>btGit(btAyAdd(btM,-1)));
$('btNext').addEventListener('click',()=>btGit(btAyAdd(btM,1)));
$('btMN').addEventListener('click',()=>btGit(btDonOf(today())));
$('btK').addEventListener('click',e=>{
  const b=e.target.closest('[data-btk]');if(!b)return;
  const k=b.dataset.btk;btKat=btKat===k?'':k;btRender();
  const y=$('btK').querySelector(`[data-btk="${k}"]`);if(y)y.focus({preventScroll:true});
  if(btKat)$('btLH').scrollIntoView({block:'nearest'});
});
$('btKM').addEventListener('click',()=>{btKHepsi=true;btRender();const y=$('btK').querySelectorAll('[data-btk]')[BT_KILK];if(y)y.focus({preventScroll:true})});
$('btTT').addEventListener('click',()=>{btTHepsi=true;btRender();const y=$('btTL').querySelectorAll('[data-btta]')[BT_TILK];if(y)y.focus({preventScroll:true})});
$('btKX').addEventListener('click',()=>{btKat='';btRender()});
$('btL').addEventListener('click',e=>{if(e.target.closest('[data-btmore]')){btHepsi=true;btRender();return}const b=e.target.closest('[data-bte]');if(b){btEdit=b.dataset.bte;location.hash='btform'}});

$('btTL').addEventListener('click',e=>{
  const b=e.target.closest('[data-btte],[data-btta]');if(!b||!btRef)return;
  const t=btTekOf(b.dataset.btte||b.dataset.btta);if(!t)return;const ay=btTekAy(t,btM);
  /* Satıra dokununca form: tutar bu ay farklıysa (ör. elektrik) düzeltip ekle ya da tekrarı durdur */
  if(b.dataset.btta){btEdit=null;btTk={i:t.i,ay};location.hash='btform';return}
  const id=btTekId(t,ay),x=btTekX(t,ay);
  if(btDolu(ay,id)){$('btTM').textContent=T`Bir ayda en fazla ${BT_MAX} kayıt olabilir.`;return}
  $('btTM').textContent='';
  btPut(id,x).then(ok=>{if(!ok){$('undo').hidden=true;$('btTM').textContent=T('Kaydedilemedi. Biraz sonra tekrar dene.')}});
  undoBar(T`Eklendi: ${x.n||(x.g?T('Gelir'):btKatOf(x)[1])} ${btTutar(x.a)}`,()=>btPut(id,null));
});

/* ---------- Hızlı ekle: tutarı yaz, kategoriye dokun ---------- */
/* Kategoriler değişmedikçe yeniden çizilmez (dokunulan düğme odakta kalsın) */
/* Çok kayıt varsa son 60 günde en çok kullanılan 6 kategori önde, gerisi "Tümü" altında. Sıra ekran açılınca belirlenir, ekleme yaparken
   parmağın altında değişmez. btQKUst: null = henüz belirlenmedi, [] = hepsi olağan sırada */
const BT_QN=6,BT_QEN=10;
let btQKSon='',btQKUst=null,btQKTum=false;
function btQKSec(){
  const bas=tkAdd(today(),-60),n={};let top=0;
  for(const m of Object.values(BT))for(const x of Object.values(m))if(!x.g&&x.d>=bas){const k=btKatOf(x)[0];n[k]=(n[k]||0)+1;top++}
  const l=btKatAcik().map(k=>k[0]);
  return top<BT_QEN||l.length<=BT_QN+1?[]:l.filter(k=>n[k]).sort((a,b)=>n[b]-n[a]).concat(l.filter(k=>!n[k])).slice(0,BT_QN);
}
function btQKUI(){
  if(!btQKUst&&btLoaded&&btMainOk)btQKUst=btQKSec();
  const l=btKatAcik(),u=(btQKUst||[]).map(k=>l.find(x=>x[0]===k)).filter(Boolean),d=u.length?l.filter(x=>!u.includes(x)):[];
  const h=(u.length?btQKTum?[...u,...d]:u:l).map(([k,ad,c])=>`<button type="button" data-btq="${k}"><span class="dot" style="background:${c}"></span>${esc(ad)}</button>`).join('')+(d.length&&!btQKTum?`<button type="button" class="btqt" data-btqt>${T`Tümü (${l.length})`}</button>`:'');
  if(h!==btQKSon){btQKSon=h;$('btQK').innerHTML=h}
}
btQKUI();
$('btQK').addEventListener('click',e=>{
  if(e.target.closest('[data-btqt]')){btQKTum=true;btQKUI();const y=$('btQK').children[BT_QN];if(y)y.focus({preventScroll:true});return}
  const b=e.target.closest('[data-btq]');if(!b||!btRef)return;
  const a=btPara($('btA').value),m=$('btQM');
  if(!a){m.textContent=$('btA').value.trim()?T('Tutar anlaşılmadı. Örnek: 12,50'):T('Önce tutarı yaz.');$('btA').focus();return}
  const x={a,d:today(),k:b.dataset.btq,c:Date.now()},n=$('btN').value.trim(),id=btNewId();
  if(btDolu(btAyOf(x.d),id)){m.textContent=T`Bir ayda en fazla ${BT_MAX} kayıt olabilir.`;return}
  if(n)x.n=n.slice(0,BT_NMAX);
  $('btA').value='';$('btN').value='';m.textContent='';
  if(document.activeElement)document.activeElement.blur();
  btPut(id,x).then(ok=>{
    if(ok)return;
    /* Reddedildi: yazılanlar kaybolmasın */
    $('undo').hidden=true;m.textContent=T('Kaydedilemedi. Biraz sonra tekrar dene.');
    if(!$('btA').value){$('btA').value=btYaz(a);$('btN').value=n}
  });
  undoBar(T`Eklendi: ${btKatOf(x)[1]} ${btTutar(a)}`,()=>btPut(id,null));
});
$('btQF').addEventListener('submit',e=>{e.preventDefault();$('btQM').textContent=btPara($('btA').value)?T('Eklemek için kategoriye dokun.'):T('Önce tutarı yaz.')});
$('btA').addEventListener('input',()=>{$('btQM').textContent=''});

/* ---------- Kayıt formu ---------- */
const btBul=id=>{for(const h of Object.values(BT))if(h[id])return h[id];return null};
function btTur(g){
  for(const b of $('btFT').querySelectorAll('[data-btt]')){const on=(b.dataset.btt==='1')===g;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  $('btFKW').hidden=g;
}
const btTurG=()=>$('btFT').querySelector('[data-btt="1"]').classList.contains('on');
$('btFT').addEventListener('click',e=>{const b=e.target.closest('[data-btt]');if(b)btTur(b.dataset.btt==='1')});
let btFKSec=false; /* kullanıcı kategoriyi elle seçti */
$('btFK').addEventListener('change',()=>{btFKSec=true});
/* Formun kategori seçenekleri; gizli kategori sadece seçiliyse (kaydın kendi kategorisi) durur. kv yoksa ayar sonradan geldi: seçim korunur. */
function btFKUI(kv){
  const el=$('btFK'),x=btEdit&&btBul(btEdit);
  if(kv)btFKSec=false;else kv=!btFKSec&&x&&x.k?btKatOf(x)[0]:el.value;
  const ka=btKatAcik();
  el.innerHTML=btKats().filter(k=>k[0]===kv||ka.some(a=>a[0]===k[0])).map(([k,ad])=>`<option value="${k}">${esc(ad)}</option>`).join('');el.value=kv;
}
function btOpenForm(){
  const x=btEdit&&btBul(btEdit),t=today(),ay=btM||btDonOf(t);
  if(!x)btEdit=null;
  const tk=!x&&btTk&&btTekOf(btTk.i);if(!tk)btTk=null;
  const v=x||(tk?btTekX(tk,btTk.ay):{});
  $('btFH').textContent=x?T('Kaydı düzenle'):tk?T('Her ay tekrarlayan'):T('Yeni kayıt');$('btFE').textContent='';
  $('btFPb').textContent=T`Tutar (${btPb()})`;
  $('btFA').value=btYaz(v.a);$('btFN').value=v.n||'';
  /* Yeni kayıtta gün: bu aydaysak bugün; geçmiş ayda o ayın son günü, gelecek ayda ilk günü */
  $('btFD').value=v.d||(ay===btDonOf(t)?t:ay<btDonOf(t)?btSon(ay):btIlk(ay));
  const ka=btKatAcik();btFKUI(btKatOf(v.k?v:{k:ka.some(k=>k[0]===btKat)?btKat:ka[0][0]})[0]);
  btTur(!!v.g);$('btFDel').hidden=!x&&!tk;$('btFDel').textContent=tk?T('Tekrarı durdur'):T('Sil');$('btFGe').hidden=!tk;
  btF0={gun:v.d?+v.d.slice(8):0,tek:!!(tk||x&&btTekOf(btEdit))};$('btFTek').checked=btF0.tek;$('btFTN').hidden=btF0.tek; /* zaten tekrarlıyorsa açıklama gerekmez */
  if(!x&&!tk)setTimeout(()=>{if(location.hash==='#btform'&&!$('btForm').contains(document.activeElement))$('btFA').focus()},50);
}
/* Listeye dön ve geri al çubuğunu göster (çubuk adres değişince kapandığı için dönüşten sonra) */
function btDon(text,fn){if(text)window.addEventListener('hashchange',()=>undoBar(text,fn),{once:true});navDone('butce')}
$('btForm').addEventListener('submit',e=>{
  e.preventDefault();if(!btRef||btBitti)return;
  const er=s=>{$('btFE').textContent=s},a=btPara($('btFA').value),d=$('btFD').value,g=btTurG();
  if(!a)return er(T('Geçerli bir tutar yaz. Örnek: 12,50'));
  if(!tkOk(d)||!btAyOk(btAyOf(d)))return er(T('Geçerli bir gün seç.'));
  const old=btEdit&&btBul(btEdit),id=btEdit?btEdit:btTk?btTk.i+'_'+btTk.ay.replace('-',''):btNewId(),on=$('btFTek').checked,n=$('btFN').value.trim(),x={a,d,c:old&&old.c||Date.now()};
  if(btDolu(btAyOf(d),id))return er(T`Bir ayda en fazla ${BT_MAX} kayıt olabilir.`);
  if(g)x.g=1;
  else{const k=$('btFK').value;x.k=old&&old.k&&btKatOf(old)[0]===k?old.k:k}
  if(n)x.n=n.slice(0,BT_NMAX);
  if(on&&!btF0.tek){
    if(!btMainOk)return er(T('Ayarlar henüz yüklenmedi. Biraz sonra tekrar dene.'));
    if(btTekler().length>=BT_TMAX)return er(T`En fazla ${BT_TMAX} kayıt her ay tekrarlanabilir.`);
  }
  btBitti=true;btM=btDonOf(d);btPut(id,x,btTekAyar(id,x,on));btEdit=btTk=null;btDon();
});
/* Bu ay atla: o takvim ayı tekrarlayanın "ge" listesine yazılır (en çok BT_GMAX ay), sonraki ay yine önerilir */
$('btFGe').addEventListener('click',()=>{
  const t=btTk&&btTekOf(btTk.i),ay=btTk&&btTk.ay;if(!btRef||btBitti||!t)return;
  if((t.ge||[]).length>=BT_GMAX){$('btFE').textContent=T`En çok ${BT_GMAX} ay atlanabilir. Artık ödemiyorsan tekrarı durdur.`;return}
  const yaz=f=>btCfgYaz(Object.assign({},btCfg,{tek:btTekler().map(y=>{
    if(y.i!==t.i)return y;
    const z=Object.assign({},y),g=f((y.ge||[]).filter(m=>m!==ay)).sort();if(g.length)z.ge=g;else delete z.ge;return z;
  })}));
  btBitti=true;btTk=null;yaz(g=>g.concat(ay));btDon(T('Bu ay atlandı.'),()=>yaz(g=>g));
});
$('btFDel').addEventListener('click',()=>{
  if(!btRef||btBitti)return;
  const ayarla=tek=>Object.assign({},btCfg,{tek}),geri=t=>btTekler().filter(y=>y.i!==t.i).concat(t);
  if(btTk){
    const t=btTekOf(btTk.i);btBitti=true;btTk=null;if(!t){btDon();return}
    btCfgYaz(ayarla(btTekler().filter(y=>y!==t)));btDon(T('Tekrar durduruldu.'),()=>btCfgYaz(ayarla(geri(t))));return;
  }
  const id=btEdit,x=id&&btBul(id);if(!x)return;
  /* Serinin tek kaydı silinirse tekrar da biter: yanlış yazılan kayıt sonraki ay önerilmesin */
  const t=btTekOf(id),son=t&&!Object.values(BT).some(h=>Object.keys(h).some(k=>k!==id&&btKok(k)===t.i));
  btBitti=true;btPut(id,null,son?ayarla(btTekler().filter(y=>y!==t)):null);btEdit=null;
  btDon(T`Silindi: ${btTutar(x.a)}`,()=>btPut(id,x,son?ayarla(geri(t)):null));
});

/* ---------- Ayarlar ---------- */
function btCfgYaz(c){
  if(!btRef)return;
  if(btYeniK===null&&!btCfgRaw)btErkenC=true;
  btCfgKoy(c);btCfgRaw=JSON.stringify(c);btSonuc(btRef.set({v:1,t:Date.now(),cfg:btCfgRaw},{merge:true}));btRender();
}
$('btA').placeholder=$('btFA').placeholder=(12.5).toLocaleString(YEREL,{minimumFractionDigits:2});
$('btSP').innerHTML=Object.entries({BAM:T('Konvertibl mark (KM)'),EUR:T('Euro (€)'),TRY:T('Türk lirası (₺)'),USD:T('ABD doları ($)'),GBP:T('Sterlin (£)'),CHF:T('İsviçre frangı (CHF)'),RSD:T('Sırp dinarı (RSD)')}).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('btSB').innerHTML=Array.from({length:28},(_,i)=>`<option value="${i+1}">${i?T`Ayın ${i+1}. günü`:T('Ayın ilk günü')}</option>`).join('');
/* Ayar ekranının taslağı, "Kaydet"e basılınca yazılır: btKD {e, g, l:{kategori: yazılan sınır}}; btKB: ekran açılırkenki {e, g}
   (kaydederken sadece fark uygulanır, bu sırada başka cihazdan gelen kategori silinmesin) */
let btKD={e:[],g:[],l:{}},btKB={e:[],g:[]},btKC=0,btB0=1; /* btB0: ekran açılırkenki başlangıç günü (değiştirilmediyse yazılmaz) */
const btKopya=k=>({e:(k&&k.e||[]).map(x=>Object.assign({},x)),g:[...(k&&k.g||[])]});
const btYeniMi=k=>btKD.e.some(x=>x.i===k)&&!btKB.e.some(x=>x.i===k);
/* Yeni kategorinin rengi ad yazılınca sorulur */
const btSCUI=()=>{$('btSC').hidden=!$('btSN').value.trim()};
$('btSN').addEventListener('input',btSCUI);
function btSKUI(){
  const sl=btKatAcik(btKD),sn=sl.filter(([k])=>(btKD.l[k]||'').trim()).length;$('btSKS').textContent=`${T`${sl.length} kategori`}${sn?` · ${T`${sn} sınır`}`:''}`;btSCUI();
  $('btSK').innerHTML=btKatAcik(btKD).map(([k,ad,c])=>
    `<div class="btsl"><span class="dot" style="background:${c}"></span>${btKD.e.some(x=>x.i===k)?`<input class="btsn" type="text" maxlength="${BT_KN}" autocomplete="off" data-btn="${k}" value="${esc(ad)}" aria-label="${T('Kategori adı')}">`:`<span>${esc(ad)}</span>`}<input type="text" inputmode="decimal" autocomplete="off" maxlength="15" data-btl="${k}" value="${esc(btKD.l[k]||'')}" placeholder="${T('Sınır yok')}" aria-label="${T`${esc(ad)}: aylık sınır`}">${k==='diger'?'<span class="btsx"></span>':`<button type="button" class="x btsx" data-btx="${k}" aria-label="${btYeniMi(k)?T`${esc(ad)} kategorisini sil`:T`${esc(ad)} kategorisini gizle`}">×</button>`}</div>`).join('');
  const g=btKats(btKD).filter(([k])=>btKD.g.includes(k));
  $('btSG').hidden=!g.length;$('btSGL').innerHTML=g.map(([k,ad])=>`<button type="button" class="lk" data-btac="${k}">+ ${esc(ad)}</button>`).join('');
  for(const b of $('btSC').querySelectorAll('[data-btc]')){const on=+b.dataset.btc===btKC;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
}
$('btSC').innerHTML=TK_COL.map((c,i)=>`<button type="button" data-btc="${i}" style="background:${c}" aria-label="${TK_COLN[i]}"></button>`).join('');
$('btSC').addEventListener('click',e=>{const b=e.target.closest('[data-btc]');if(b){btKC=+b.dataset.btc;btSKUI()}});
$('btSK').addEventListener('input',e=>{const {btn,btl}=e.target.dataset,x=btn&&btKD.e.find(y=>y.i===btn);if(x)x.n=e.target.value;if(btl)btKD.l[btl]=e.target.value});
$('btSK').addEventListener('click',e=>{
  const b=e.target.closest('[data-btx]');if(!b)return;const k=b.dataset.btx;
  /* Kaydedilmiş kategori silinmez, gizlenir: eski kayıtlar adını korur. Yarım kalan ad değişikliği geri alınır. */
  if(btYeniMi(k))btKD.e=btKD.e.filter(x=>x.i!==k);
  else{const x=btKD.e.find(y=>y.i===k);if(x&&(!x.n.trim()||btAyniAd(x.n,k)))x.n=btKB.e.find(y=>y.i===k).n;btKD.g.push(k)}
  btSKUI();
});
$('btSGL').addEventListener('click',e=>{const b=e.target.closest('[data-btac]');if(b){btKD.g=btKD.g.filter(k=>k!==b.dataset.btac);btSKUI()}});
const btAyniAd=(a,k,acik)=>{const b=t=>t.trim().toLocaleUpperCase('tr-TR');return btKats(btKD).some(x=>x[0]!==k&&!(acik&&btKD.g.includes(x[0]))&&b(x[1])===b(a))};
/* Yeni ad kutusundaki kategoriyi taslağa ekle; hata metni ya da '' döner */
function btKatEkle(){
  const n=$('btSN').value.trim();if(!n)return T('Kategorinin adını yaz.');
  if(btAyniAd(n))return T`"${n}" zaten var.`;
  if(btKD.e.filter(x=>!btKD.g.includes(x.i)).length>=BT_KMAX||btKD.e.length>=BT_KTOP)return T`En fazla ${BT_KMAX} kategori eklenebilir. Kullanmadığın birini gizle ya da adını değiştir.`;
  btKD.e.push(Object.assign({i:btNewId(),n:n.slice(0,BT_KN)},btKC&&{c:btKC}));$('btSN').value='';btKC=(btKC+1)%TK_COL.length;btSKUI();return '';
}
$('btSA').addEventListener('click',()=>{$('btSE2').textContent=btKatEkle()});
$('btSN').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('btSA').click()}});
function btOpenAyar(){
  const l=btLim();
  $('btSE').textContent='';$('btSP').value=btSP0=btPbK();$('btSB').value=btB0=btBas();$('btST').value=btYaz(l.t);
  btKB=btKopya(btCfg.kat);btKD=Object.assign(btKopya(btCfg.kat),{l:Object.fromEntries(Object.entries(l.k||{}).map(([k,a])=>[k,btYaz(a)]))});btKC=btKD.e.length%TK_COL.length;
  $('btSN').value='';$('btSE2').textContent='';$('btSKD').open=false;btSKUI();
}
$('btSet').addEventListener('submit',e=>{
  e.preventDefault();if(btBitti)return;
  if(!btRef||!btMainOk){$('btSE').textContent=T('Ayarlar henüz yüklenmedi. Biraz sonra tekrar dene.');return}
  /* Yazılıp "Ekle"ye basılmamış kategori de eklenir */
  if($('btSN').value.trim()){const h=btKatEkle();$('btSE2').textContent=h;if(h){$('btSKD').open=true;$('btSN').focus();return}}
  /* Gizli kategoriler denetlenmez: listede yoklar, aynı adlı gizli bir kategori (iki cihazda eklenmiş) kaydetmeyi durdurmasın */
  for(const x of btKD.e){if(btKD.g.includes(x.i))continue;x.n=x.n.trim();if(!x.n||btAyniAd(x.n,x.i,true)){$('btSE').textContent=x.n?T`"${x.n}" adında iki kategori olamaz.`:T('Kategorinin adı boş olamaz.');const y=$('btSK').querySelector(`[data-btn="${x.i}"]`);$('btSKD').open=true;if(y)y.focus();return}}
  /* Boş ya da 0 = sınır yok */
  let bad='';const oku=(i,ad)=>{const s=i.value.trim();if(!s||/^0+([.,]0+)?$/.test(s))return 0;const a=btPara(s);if(!a&&!bad)bad=ad;return a};
  const lim={k:Object.assign({},btLim().k)},t=oku($('btST'),T('Aylık toplam'));if(t)lim.t=t;
  for(const i of $('btSK').querySelectorAll('[data-btl]')){const k=i.dataset.btl,a=oku(i,(btKats(btKD).find(x=>x[0]===k)||[])[1]);if(a)lim.k[k]=a;else delete lim.k[k]}
  if(bad){if(bad!==T('Aylık toplam'))$('btSKD').open=true;$('btSE').textContent=T`${bad} için geçerli bir tutar yaz. Örnek: 250`;return}
  const son=btKopya(btCfg.kat),c=Object.assign({},btCfg,{pb:$('btSP').value,lim}),ab=+$('btSB').value;
  /* Yeni kullanıcı mı henüz bilinmiyorken dokunulmamış tahmin ayar olarak yazılmaz */
  if(!btCfg.pb&&!btYeniK&&c.pb===btSP0)delete c.pb;
  if(ab!==btB0){if(ab>1)c.ab=ab;else delete c.ab}
  for(const x of btKD.e){const y=son.e.find(k=>k.i===x.i),b=btKB.e.find(k=>k.i===x.i);if(!b&&!y)son.e.push(x);else if(y&&b&&b.n!==x.n)y.n=x.n}
  son.g=[...new Set([...son.g.filter(k=>!btKB.g.includes(k)||btKD.g.includes(k)),...btKD.g.filter(k=>!btKB.g.includes(k))])];
  /* Gizlenen kategorinin sınırı da kalkar */
  for(const k of son.g)delete lim.k[k];
  c.kat=Object.assign({},son.e.length&&{e:son.e},son.g.length&&{g:son.g});if(!son.e.length&&!son.g.length)delete c.kat;
  btBitti=true;btCfgYaz(c);navDone('butce');
});

/* ---------- Kayıt ---------- */
$('btAdd').addEventListener('click',()=>{btEdit=btTk=null;location.hash='btform'});
TASLAK.btform={hazir:()=>btLoaded&&btMainOk,al:()=>({e:btEdit,t:btTk,g:btTurG(),m:btM,k:btFKSec}),
  koy(x){if(x.e&&!btBul(x.e)||x.t&&!btTekOf(x.t.i))return false;btEdit=x.e;btTk=x.t;btM=x.m},
  ui(x){btTur(x.g);btFKSec=x.k}};
SUBS.push({screen:'bt',views:BT_VIEWS,
  open(h){
    const ana=h==='butce';btBitti=false;
    $('btBack').href=ana?'#ana':'#butce';$('btBack').setAttribute('aria-label',ana?T('Ana menü'):T('Geri'));
    $('btAdd').hidden=$('btGear').hidden=!ana;
    if(h==='btform')btOpenForm();
    else if(h==='btayar')btOpenAyar();
    else{btEdit=btTk=null;btQKUst=null;btQKTum=false;$('btQM').textContent=$('btTM').textContent='';btRender()}
  },
  /* Ana menüdeki "Bugün" kartı: bu ay kayıt varsa bugünkü ve aylık harcama */
  bos:()=>btLoaded&&!Object.values(BT).some(m=>Object.keys(m||{}).length),
  today(){
    const t=today(),ay=btDonOf(t);if(!btDonK(ay).length)return [];
    const o=btOzet(ay),l=btLim().t;
    return [{k:T('Bütçe'),v:T`Bugün ${btTutar(o.gun[t]||0)} · bu ay ${l?btSayi(o.top)+' / '+btTutar(l):btTutar(o.top)}`,go:'butce',on(){btM=ay;btKat=''}}];
  },
  start(uid){btStart(uid)},
  stop(){btStop()},
  day(prev,d){if(btM===btDonOf(prev))btM=btDonOf(d);btRender()}
});
