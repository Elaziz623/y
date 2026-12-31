'use strict';
/* Y Ders — Y'nin alt uygulaması: haftalık ders programı, devamsızlık sayacı, tek günlük iptal, ödev ve sınav tarihleri, sınav notları ve ortalama.
   Ortak araçlar: $, esc, db, SUBS, undoBar, navDone, homeToday (core.js); today, trCmp (cut.js);
   tkOk, tkAdd, tkDate, tkShort, tkLong, tkMin, tkHM, tkFirst, tkNewId, TK_COL, TK_COLN (takvim.js).
   Firestore: tek belge users/{uid}/apps/ders : {v:1, t, cfg?:"<JSON>", d:{id:"<JSON>"}, y:{id:"<JSON>"}, n:{id:"<JSON>"}, o?:{id:"<JSON>"}, i?:{id:"<JSON>"}}
     cfg {ns?:{k: en kötü not, i: en iyi not, g?: geçme notu, h?:[[harf, sayı]] harfli not}} — i < k olabilir (Almanya'da 1 en iyidir)
     d (ders) {n: ad, c?:0–5 renk, s?:[[gün 0–6 (0=Pazar), başlangıç, bitiş, yer?, ders saati? (0 = tahmin), hafta? 1|2 (iki haftada bir, bkz. drHf)]],
       hk?: devamsızlık hakkı (ders saati), kr?: kredi, og?: öğretmen, p?: bittiği dönemin adı (yoksa şimdiki ders), ns?: kendi not sistemi (dönem biterken yazılır)}
     y (devamsızlık) {d: ders id, g: gün, k: ders saati, s?: programdaki dersin başlangıcı, n?: not}
     n (sınav notu) {d: ders id, a: ad, p: alınan not, w?: yüzde ağırlık, h?: girilen harf, c?: oluşturma (ms)}
     o (ödev ya da sınav tarihi) {d: ders id, a: ad, g: gün, s?: saat, k?: 1 sınav (yoksa ödev), b?: 1 bitti, n?: not}
     i (tek günlük iptal) {d: ders id, g: gün, s: programdaki dersin başlangıcı}: o gün o ders yok sayılır
   Her kayıt ayrı alan olarak merge ile yazılır; kurallar en fazla 200 ders, 3000 devamsızlık, 2000 not, 2000 ödev, 1000 iptale izin verir. */
const DR_VIEWS=['ders','drders','drform','drodev','drayar'];
const DR_M=['d','y','n','o','i'];
const DR_MAX={d:200,y:3000,n:2000,o:2000,i:1000},DR_AD={d:T('ders'),y:T('devamsızlık'),n:T('not'),o:T('ödev ya da sınav'),i:T('iptal')},DR_SMAX=20,DR_ILK=5;
const DR_GUN=[T('Pazar'),T('Pazartesi'),T('Salı'),T('Çarşamba'),T('Perşembe'),T('Cuma'),T('Cumartesi')],DR_GK=[T('Paz'),T('Pzt'),T('Sal'),T('Çar'),T('Per'),T('Cum'),T('Cmt')];
/* Hazır not sistemleri: [ad, en kötü, en iyi, geçme]. Hiçbiri kendiliğinden seçilmez. */
const DR_NS=[['0–100',0,100,50],[T('1–5 (5 en iyi)'),1,5,2],[T('5–10 (10 en iyi)'),5,10,6],[T('1–10 (10 en iyi)'),1,10,5],['0–20',0,20,10],[T('0–4 (4 en iyi)'),0,4,2],[T('6–1 (1 en iyi)'),6,1,4],
  [T('Harfli: AA–FF (4 üzerinden)'),0,4,2,'AA=4 BA=3,5 BB=3 CB=2,5 CC=2 DC=1,5 DD=1 FD=0,5 FF=0'],
  [T('Harfli: A–F (4 üzerinden)'),0,4,2,'A=4 A-=3,7 B+=3,3 B=3 B-=2,7 C+=2,3 C=2 C-=1,7 D+=1,3 D=1 F=0']];
/* DR: temizlenmiş kayıtlar; drRaw: aynı düzende ham metinler (gelen verinin kendi yazmamızın yankısı olup olmadığını anlamak için) */
const drBos=()=>({d:{},y:{},n:{},o:{},i:{}});
let DR=drBos(),drRaw=drBos(),drCfg={},drCfgRaw=null,drRef=null,drUnsub=null,drPend=false,drLoaded=false,drFail=false,drErr=false;
/* drG: seçili haftanın günü; drId: açık ders; drSlot: formdaki program satırları; drBitti: form kaydedildi, ikinci dokunuş yok sayılır */
/* drSlot'un 6. değeri formda: 0 her hafta, 1 bu hafta var, 2 gelecek hafta var (kayıttaki tek/çift değeri değil); 7. değeri kayıtlı satırın eski [gün, başlangıç]'ı */
let drFG=null; /* formun açıldığı gün: "bu hafta" ona göre */
/* drOId: düzenlenen ödev/sınav (yoksa yeni); drOGeri: formun döndüğü ekran */
/* drOTaslak: kaydı reddedilen ödev/sınav [id (yeniyse null), kayıt]; aynı form bir sonraki açılışta onunla dolu gelir */
/* drOUid: formdaki kaydın id'si (yenide form açılırken üretilir): önce telefon takvimine eklenip sonra kaydedilen kayıt aynı id'yi taşır */
let drOTaslak=null,drOId=null,drOUid='',drOK=0,drOGeri='ders',drOTum=false,drOEski=false;
/* drMenu: "⋯" ile açılan ders satırı "id|başlangıç" */
let drMenu='';
let drG=null,drId=null,drSlot=[],drRenk=0,drBitti=false,drTumu=false,drNAcik=false,drTaslak=null;
const DR_RED=T('Kaydedilemedi. Biraz sonra tekrar dene.');

/* ---------- Yardımcılar ---------- */
/* "7,5" → 7.5; boş → null; anlaşılmazsa NaN */
function drSayi(s){s=String(s).trim();return !s?null:/^\d{1,6}([.,]\d{1,2})?$/.test(s)?+s.replace(',','.'):NaN}
const drYaz=n=>n==null?'':n.toLocaleString(YEREL,{maximumFractionDigits:2,useGrouping:false});
const drSaat=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const drRenkOf=x=>TK_COL[x.c||0];
/* Programdaki dersin kaç ders saati olduğu: yazılmadıysa süreden tahmin (45 dk → 1, 90 dk → 2, 180 dk → 4) */
const drTahmin=s=>drSaat(s[1])&&drSaat(s[2])?Math.max(1,Math.round((tkMin(s[2])-tkMin(s[1]))/50)):1;
const drSaatSay=s=>s[4]||drTahmin(s);
/* Haftanın tek/çift olması (pazartesiden başlar): iki haftada bir olan ders sadece kendi haftasında var */
const drHf=g=>Math.floor((tkN(g)+3)/7)%2+1;
/* Haftanın gününün, ekranda gösterilen bu haftadaki (takvimin ilk gününe göre) tek/çift değeri */
const drBuHf=(w,t=today())=>{const f=tkFirst();return drHf(tkAdd(t,(w-f+7)%7-(tkDate(t).getDay()-f+7)%7))};
const drVar=(s,g)=>s[0]===tkDate(g).getDay()&&(!s[5]||s[5]===drHf(g));
/* O gün iptal edilen dersin kayıtları [[id, kayıt]] */
const drIptal=(id,g,s)=>Object.entries(DR.i).filter(([,i])=>i.d===id&&i.g===g&&i.s===s[1]);
const drGunSlot=(id,g)=>(DR.d[id]&&DR.d[id].s||[]).filter(s=>drVar(s,g)&&!drIptal(id,g,s).length).sort((a,b)=>a[1]<b[1]?-1:1);
const drOf=(m,id)=>Object.entries(DR[m]).filter(([,x])=>x.d===id);
/* Şimdiki dersler (p yok) ya da biten bir dönemin dersleri */
const drSirali=p=>Object.entries(DR.d).filter(([,x])=>(x.p||'')===(p||'')).sort((a,b)=>trCmp(a[1].n,b[1].n));
/* Harfli not: "AA=4 BA=3,5" → [["AA",4],["BA",3.5]]; boş → [], anlaşılmazsa null */
function drHarfOku(t){
  const o=[];
  for(const b of String(t).split(/[\s;]+/).filter(Boolean)){const m=/^([^=\d][^=]{0,4})=([\d.,]+?),?$/.exec(b),v=m?drSayi(m[2]):NaN;if(!(v>=0)||o.length>=30)return null;o.push([m[1],v])}
  return o;
}
const drHarfYaz=h=>(h||[]).map(([a,v])=>a+'='+drYaz(v)).join(' ');
/* Notun yazılışı: girilen harf, yoksa sayı */
const drNot=v=>v.h||drYaz(v.p);
/* Dersin not sistemi: biten dönemin dersi, dönem biterken geçerli olanı saklar (ayar değişse de notları doğru okunur) */
/* Şimdiki derste kendi sistemi sadece notu varken ve not aralığı ayardakinden farklıyken geçerlidir (geçme notu ayardan değişebilsin) */
const drAralik=(a,b)=>!!a&&!!b&&a.k===b.k&&a.i===b.i;
const drNsOf=id=>{const x=DR.d[id];return x&&x.ns&&(x.p||drOf('n',id).length&&!drAralik(x.ns,drCfg.ns))?x.ns:drCfg.ns};
/* Dersin bütün notları bu sisteme yazılabilir mi: sayılar aralıkta, harfler aynı sayıda */
const drUyar=(id,ns)=>drOf('n',id).every(([,v])=>v.p>=Math.min(ns.k,ns.i)&&v.p<=Math.max(ns.k,ns.i)&&(!v.h||(ns.h||[]).some(h=>h[0]===v.h&&h[1]===v.p)));

/* ---------- Veri ---------- */
const drMetin=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const drArti=(n,en)=>Number.isFinite(n)&&n>0&&n<=en;
const DR_HARF=/^[^=\d\s][^=\s]{0,4}$/;
function drNsClean(n){
  const ok=v=>Number.isFinite(v)&&v>=0;
  if(!n||!ok(n.k)||!ok(n.i)||n.k===n.i)return null;
  const o={k:n.k,i:n.i};
  if(ok(n.g)&&n.g>=Math.min(n.k,n.i)&&n.g<=Math.max(n.k,n.i))o.g=n.g;
  const h=(Array.isArray(n.h)?n.h:[]).filter(x=>Array.isArray(x)&&DR_HARF.test(x[0])&&ok(x[1])).slice(0,30);if(h.length)o.h=h;
  return o;
}
/* Veritabanından gelen kaydı temizle: bozuk kayıt atılır, bozuk alan yok sayılır */
const drClean={
  d(x){
    const n=drMetin(x.n,60);if(!n)return null;
    const o={n};
    if(Number.isInteger(x.c)&&x.c>0&&x.c<TK_COL.length)o.c=x.c;
    const s=(Array.isArray(x.s)?x.s:[]).filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&r[0]>=0&&r[0]<7&&drSaat(r[1])&&drSaat(r[2])&&r[1]<r[2]).slice(0,DR_SMAX)
      .map(r=>{const y=drMetin(r[3],60),k=Number.isInteger(r[4])&&drArti(r[4],20)?r[4]:0;if(r[5]===1||r[5]===2)return [r[0],r[1],r[2],y,k,r[5]];return k?[r[0],r[1],r[2],y,k]:y?[r[0],r[1],r[2],y]:[r[0],r[1],r[2]]});
    if(s.length)o.s=s;
    if(Number.isInteger(x.hk)&&x.hk>=0&&x.hk<=999)o.hk=x.hk;
    if(drArti(x.kr,999))o.kr=x.kr;
    const og=drMetin(x.og,60);if(og)o.og=og;
    const p=drMetin(x.p,40),ns=drNsClean(x.ns);if(p)o.p=p;if(ns)o.ns=ns;
    return o;
  },
  y(x){
    if(typeof x.d!=='string'||!tkOk(x.g)||!Number.isInteger(x.k)||!drArti(x.k,99))return null;
    const o={d:x.d,g:x.g,k:x.k},n=drMetin(x.n,100);
    if(drSaat(x.s))o.s=x.s;
    if(n)o.n=n;
    return o;
  },
  n(x){
    const a=drMetin(x.a,60);
    if(typeof x.d!=='string'||!a||!Number.isFinite(x.p)||x.p<0||x.p>999999)return null;
    const o={d:x.d,a,p:x.p};
    if(drArti(x.w,100))o.w=x.w;
    if(typeof x.h==='string'&&DR_HARF.test(x.h))o.h=x.h;
    if(drArti(x.c,1e15))o.c=x.c;
    return o;
  },
  o(x){
    const a=drMetin(x.a,60);
    if(typeof x.d!=='string'||!a||!tkOk(x.g))return null;
    const o={d:x.d,a,g:x.g},n=drMetin(x.n,200);
    if(drSaat(x.s))o.s=x.s;
    if(x.k===1)o.k=1;
    if(x.b===1)o.b=1;
    if(n)o.n=n;
    return o;
  },
  i:x=>typeof x.d==='string'&&tkOk(x.g)&&drSaat(x.s)?{d:x.d,g:x.g,s:x.s}:null
};
function drParse(raw){
  const o=drBos();
  for(const m of DR_M)for(const [id,v] of Object.entries(raw[m])){try{const j=JSON.parse(v),x=j&&typeof j==='object'?drClean[m](j):null;if(x)o[m][id]=x}catch(_){}}
  return o;
}
function drParseCfg(s){
  let c=null;try{c=JSON.parse(s||'null')}catch(e){}
  if(!c||typeof c!=='object'||Array.isArray(c))return {};
  /* Bilinmeyen alanlar kalır (sonraki sürümlerin ayarı silinmesin) */
  const o=Object.assign({},c),n=drNsClean(o.ns);
  if(n)o.ns=n;else delete o.ns;
  return o;
}
const drRawOf=x=>({d:Object.assign({},x&&x.d),y:Object.assign({},x&&x.y),n:Object.assign({},x&&x.n),o:Object.assign({},x&&x.o),i:Object.assign({},x&&x.i)});
async function drRead(r){
  const s=await r.get();if(!s.exists)return null;
  const p=drParse(drRawOf(s.data()));
  return {ayarlar:drParseCfg(s.data().cfg),dersler:p.d,devamsizlik:p.y,notlar:p.n,odevler:p.o,iptaller:p.i};
}
function drSt(){
  const el=$('drSt');if(!drRef){el.textContent='';return}
  if(drErr){el.textContent=cevEk(T('Veriler okunamadı'));return}
  if(!drLoaded){el.textContent=navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…');return}
  if(drFail){el.textContent=cevEk(T('Kaydedilemedi'));return}
  el.textContent=!navigator.onLine?(drPend?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):(drPend?T('Kaydediliyor…'):T('Kaydedildi'));
}
/* Yazmanın sonucu: true yazıldı, false reddedildi (internet yokken bağlantı gelene kadar bekler) */
function drYolla(o){
  if(!drRef)return Promise.resolve(false);
  const p=drRef.set(Object.assign({v:1,t:Date.now()},o),{merge:true});drSt();
  return p.then(()=>{if(drFail){drFail=false;drSt();tkSt()}return true},()=>{drFail=true;drSt();tkSt();return false});
}
/* Kayıtları yaz (x) ya da sil (null): ch = {d:{id:x|null}, y:{…}, n:{…}}, hepsi tek seferde; ek = aynı yazmaya giren başka alan (cfg) */
function drPut(ch,ek){
  const w=Object.assign({},ek);
  for(const m of Object.keys(ch))for(const [id,x] of Object.entries(ch[m])){
    w[m]=w[m]||{};
    if(x){DR[m][id]=x;drRaw[m][id]=w[m][id]=JSON.stringify(x)}
    else{delete DR[m][id];delete drRaw[m][id];w[m][id]=firebase.firestore.FieldValue.delete()}
  }
  drRender();return drYolla(w).then(ok=>{if(!ok)$('undo').hidden=true;return ok});
}
const drDoluMsg=m=>T`En fazla ${DR_MAX[m]} ${DR_AD[m]} kaydı olabilir.`,drDolu=m=>Object.keys(drRaw[m]).length>=DR_MAX[m]?drDoluMsg(m):'';
function drStart(uid){
  drStop();
  drRef=db.collection('users').doc(uid).collection('apps').doc('ders');
  drUnsub=drRef.onSnapshot({includeMetadataChanges:true},s=>{
    drPend=s.metadata.hasPendingWrites;
    /* İnternet yokken telefonda kopya da yoksa boş cevap gelir: veri yok sanılmasın */
    if(!s.exists&&s.metadata.fromCache){drSt();return}
    const x=s.exists?s.data():{},raw=drRawOf(x),c=x.cfg||null,ilk=!drLoaded;
    const ayni=!ilk&&c===drCfgRaw&&drAyniRaw(raw);drLoaded=true;
    if(!ayni){drRaw=raw;DR=drParse(raw);drCfgRaw=c;drCfg=drParseCfg(c);drRender()}
    /* Ayar ya da ödev formu veri gelmeden açıldıysa şimdi dolar */
    if(ilk&&location.hash==='#drayar')drOpenAyar();
    if(ilk&&location.hash==='#drodev')drOpenOdev();
    drSt();
  },()=>{drErr=true;drSt()});
  drSt();
}
const drAyniRaw=raw=>DR_M.every(m=>{const a=raw[m],b=drRaw[m],k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(id=>a[id]===b[id])});
function drStop(){
  if(drUnsub)drUnsub();
  drUnsub=null;drRef=null;DR=drBos();drRaw=drBos();drCfg={};drCfgRaw=null;drPend=drLoaded=drFail=drErr=false;drG=null;drId=null;drSlot=[];drTaslak=null;drMenu='';drOId=drOTaslak=null;drOTum=drOEski=false;
  drSt();drRender();
}
for(const ad of ['online','offline'])window.addEventListener(ad,()=>{drSt();$('drOY').textContent=yukYazi();if(!drLoaded&&location.hash==='#ders')drRenderAna()});

/* ---------- Hesaplar ---------- */
/* O günün dersleri, saat sırasıyla: [{id, x, s, yok}]; hepsi: iptal edilenler de (yok: iptal kayıtları) */
function drGunDers(g,hepsi){
  const o=[];
  for(const [id,x] of Object.entries(DR.d))if(!x.p)for(const s of x.s||[])if(drVar(s,g)){const yok=drIptal(id,g,s);if(hepsi||!yok.length)o.push({id,x,s,yok:yok.length>0})}
  return o.sort((a,b)=>a.s[1]<b.s[1]?-1:a.s[1]>b.s[1]?1:trCmp(a.x.n,b.x.n));
}
/* Programdaki dersin o günkü devamsızlık kaydı. Elle eklenen ya da dersin eski saatinden kalan kayıt, o günün kaydı olmayan ilk dersine sayılır
   (yoksa düğme ikinci kez ekletirdi). */
function drGelmedi(id,g,s){
  const l=drOf('y',id).filter(([,y])=>y.g===g),gs=drGunSlot(id,g),tam=r=>l.find(([,y])=>y.s===r[1]);
  if(tam(s))return tam(s);
  const bos=gs.filter(r=>!tam(r)),sahipsiz=l.filter(([,y])=>!gs.some(r=>r[1]===y.s));
  /* Kaydın ders saati birden çok derse yetiyorsa hepsini kapsar */
  let i=0;
  for(const o of sahipsiz)for(let k=o[1].k,ilk=true;i<bos.length&&(ilk||k>=drSaatSay(bos[i]));ilk=false){if(bos[i]===s)return o;k-=drSaatSay(bos[i++])}
}
const drYok=id=>drOf('y',id).reduce((t,[,y])=>t+y.k,0);
/* Dersin ortalaması. Ağırlığı yazılmayan sınav, yazılanların ortalaması kadar sayılır (hiçbiri yazılmadıysa hepsi eşit). */
function drOrt(id){
  const l=drOf('n',id).map(([,n])=>n);if(!l.length)return null;
  const w=l.filter(n=>n.w).map(n=>n.w),d=w.length?w.reduce((a,b)=>a+b,0)/w.length:1;
  let p=0,t=0;for(const n of l){p+=n.p*(n.w||d);t+=n.w||d}
  /* Ondalıklı yüzdeler toplanınca 99,999… çıkmasın */
  return {o:p/t,top:p,w:Math.round(t*1000)/1000,tam:w.length===l.length};
}
/* Notu olan derslerin ortalaması: hepsinin kredisi yazıldıysa krediye göre, yoksa hepsi eşit.
   Not aralığı farklı dersler toplanmaz (4 üzerinden 3,5 ile 100 üzerinden 80): en çok dersin kullandığı aralık sayılır. */
function drGenel(d){
  const gr={};
  for(const [id,x] of d){const o=drOrt(id),n=drNsOf(id),k=n?n.k+'|'+n.i:'';if(o)(gr[k]=gr[k]||[]).push({kr:x.kr||0,o})}
  const l=Object.values(gr).sort((a,b)=>b.length-a.length)[0];
  if(!l)return null;
  const kr=l.every(x=>x.kr),t=l.reduce((a,x)=>a+(kr?x.kr:1),0);
  return {o:l.reduce((a,x)=>a+x.o.o*(kr?x.kr:1),0)/t,n:l.length,ek:kr?T(', krediye göre'):l.some(x=>x.kr)?T(', eşit ağırlıkla (kredisi yazılmayan ders var)'):''};
}
const drGecer=(p,n)=>{return !n||n.g==null?null:n.i>n.k?p>=n.g-1e-9:p<=n.g+1e-9};
/* Geçmek için kalan sınavlardan gereken not: sadece bütün ağırlıklar yazıldıysa ve toplam %100'den azsa */
function drGerek(id){
  const n=drNsOf(id),o=drOrt(id);
  if(!n||n.g==null||!o||!o.tam||o.w>=100)return '';
  const kal=100-o.w,p=(n.g*100-o.top)/kal,yon=n.i>n.k?1:-1;
  if((n.i-p)*yon<-1e-9)return T`Kalan %${drYaz(kal)} ile geçme notuna (${drYaz(n.g)}) ulaşılamıyor.`;
  if((p-n.k)*yon<=0)return T`Kalan %${drYaz(kal)} ne olursa olsun geçiyorsun.`;
  /* Yuvarlama öğrencinin aleyhine olmasın: gereken notu geçmeyi sağlayacak yöne yuvarla */
  const y=yon>0?Math.ceil(p*10-1e-9)/10:Math.floor(p*10+1e-9)/10;
  return yon>0?T`Geçmek için kalan %${drYaz(kal)} içinde en az ${drYaz(y)} almalısın.`:T`Geçmek için kalan %${drYaz(kal)} içinde en fazla ${drYaz(y)} almalısın.`;
}

/* ---------- Ödev ve sınav tarihleri ---------- */
/* Yaklaşanlar: bitmemiş ödevler (günü geçse de) ve geçmemiş sınavlar (saati yazılıysa başladıktan 2 saat sonra geçmiş sayılır), şimdiki derslerden; tarih sırasıyla. id verilirse sadece o ders. */
const drOSira=(a,b)=>a[1].g<b[1].g?-1:a[1].g>b[1].g?1:(a[1].s||'99')<(b[1].s||'99')?-1:(a[1].s||'99')>(b[1].s||'99')?1:trCmp(a[1].a,b[1].a);
const drOAcik=(o,t=today())=>!o.b&&(!o.k||o.g>t||o.g===t&&(!o.s||tkMin(o.s)+120>tkMin(drSimdi())));
const drYakin=id=>Object.entries(DR.o).filter(([,o])=>id?o.d===id:DR.d[o.d]&&!DR.d[o.d].p).filter(([,o])=>drOAcik(o)).sort(drOSira);
/* "Bugün", "Yarın", "Cum · 3 gün sonra", "12 Oca Sal" */
function drNeZaman(g,t=today()){
  const n=tkN(g)-tkN(t),w=DR_GK[tkDate(g).getDay()];
  return n===0?T('Bugün'):n===1?T('Yarın'):n===-1?T('Dün'):n>1&&n<7?T`${w} · ${n} gün sonra`:tkShort(g)+(g.slice(0,4)===t.slice(0,4)?'':' '+g.slice(0,4))+' '+w;
}
/* Y Takvim için: şimdiki derslerin bitmemiş ödevleri ve sınavları (geçmiş sınavlar da) {gün:[[id,o]]}; q: ad, ders ya da notta aranır. Sadece okur. */
function drByDay(q){
  const r={};if(!drLoaded)return r;
  for(const [id,o] of Object.entries(DR.o)){
    const x=DR.d[o.d];if(!x||x.p||o.b)continue;
    if(q&&![o.a,x.n,o.n].some(s=>s&&araKucuk(s).includes(q)))continue;
    (r[o.g]=r[o.g]||[]).push([id,o]);
  }
  for(const l of Object.values(r))l.sort(drOSira);
  return r;
}
const drOAd=o=>(DR.d[o.d]?DR.d[o.d].n+': ':'')+o.a;
function drOSatir([id,o],dersli){
  const x=DR.d[o.d],gec=!o.k&&!o.b&&o.g<today();
  return `<div class="dro${o.b?' bitti':''}" style="--c:${drRenkOf(x)}">${o.k?'<span class="drok drsnv" aria-hidden="true"></span>':`<button type="button" class="drok" data-drob="${esc(id)}" aria-pressed="${!!o.b}" aria-label="${esc((o.b?T('Bitmedi say:')+' ':T('Bitti:')+' ')+o.a)}"></button>`}<button type="button" class="drob" data-dro="${esc(id)}"><b>${esc(o.a)}</b><small class="${gec?'drover':'mute'}">${o.k?T('Sınav')+' · ':''}${dersli?esc(x.n)+' · ':''}${drNeZaman(o.g)}${o.s?' '+o.s:''}${gec?' · '+T('gecikti'):''}</small>${o.n&&!dersli?`<small class="mute">${esc(o.n)}</small>`:''}</button></div>`;
}
/* Ödev/sınav satırlarına dokunma (ana ekran ve ders ekranı): daire bitti yapar, satır formu açar */
function drODokun(e){
  const b=e.target.closest('[data-drob]'),a=e.target.closest('[data-dro]');
  if(!b&&a&&DR.o[a.dataset.dro]){drOAc(a.dataset.dro);return true}
  const id=b&&b.dataset.drob,o=id&&DR.o[id];if(!o||!drRef)return false;
  const y=Object.assign({},o);if(o.b)delete y.b;else y.b=1;
  drPut({o:{[id]:y}});undoBar((o.b?T('Bitmedi sayıldı:')+' ':T('Bitti:')+' ')+o.a,()=>{if(DR.d[o.d])drPut({o:{[id]:o}})});
  return true;
}
function drOAc(id){drOId=id;const h=location.hash.slice(1);drOGeri=['drders','takvim','tkhafta','tkliste'].includes(h)?h:'ders';location.hash='drodev'}

/* ---------- Ana ekran: hafta ve dersler ---------- */
function drHafta(){const f=tkFirst(),w=tkDate(drG).getDay(),b=tkAdd(drG,-((w-f+7)%7));return [0,1,2,3,4,5,6].map(i=>tkAdd(b,i))}
const drSimdi=()=>{const n=new Date();return tkHM(n.getHours()*60+n.getMinutes())};
function drSatir({id,x,s,yok}){
  const y=!yok&&drGelmedi(id,drG,s),mk=id+'|'+s[1],bu=drG===today(),su=drSimdi(),simdi=!yok&&bu&&s[1]<=su&&su<s[2];
  const alt=[s[3],x.og].filter(Boolean).join(' · ');
  return `<div class="drr${yok?' yok':bu&&s[2]<=su?' gecti':''}" style="--c:${drRenkOf(x)}"><button type="button" class="drrb" data-drd="${esc(id)}"><span class="drrs num"><b>${s[1]}</b>${s[2]}</span><span class="drrt"><b>${esc(x.n)}</b>${alt?`<small class="mute">${esc(alt)}</small>`:''}${simdi?`<small class="drsu">${T('Şimdi')}</small>`:''}${yok?`<small><b>${T('Ders yok')}</b></small>`:''}</span></button>`+
    (yok?`<button type="button" class="lk" data-drvar="${esc(mk)}" aria-label="${T`${esc(x.n)}: bu gün ders var`}">${T('Geri al')}</button>`:drG<=today()?`<button type="button" class="lk${y?' dry':''}" data-dry="${esc(id)}" data-s="${s[1]}" aria-pressed="${!!y}" aria-label="${T`${esc(x.n)}: gelmedim`}">${y?T('Gelmedin'):T('Gelmedim')}</button>`:'')+(yok?'':`<button type="button" class="lk exop" data-drmn="${esc(mk)}" aria-expanded="${drMenu===mk}" aria-label="${T`${esc(x.n)}: ders yok seçenekleri`}"><i></i></button>`)+
    (drMenu===mk&&!yok?`<div class="drmnl"><button type="button" class="lk" data-dryok="${esc(mk)}">${T('Bu gün ders yok')}</button>${drGunDers(drG).length>1?`<button type="button" class="lk" data-dryok="">${T('Bu gün hiç ders yok')}</button>`:''}</div>`:'')+'</div>';
}
/* kisa: listede çubuk sadece hakkın yarısı dolunca çıkar, yer kaplamasın */
function drHakHtml(id,x,kisa){
  const y=drYok(id);
  if(x.hk==null)return y?`<small class="mute">${T`Devamsızlık ${y} saat`}</small>`:'';
  const k=x.hk-y;
  return (kisa&&k>y?'':`<span class="drbar${k<0?' over':''}"><i style="width:${x.hk?Math.min(100,Math.round(y/x.hk*100)):y?100:0}%"></i></span>`)+`<small class="${k<0?'drover':'mute'}">${T`Devamsızlık ${y} / ${x.hk} saat`} · ${k<0?T`${-k} saat aştın`:k===0?T('hakkın bitti'):T`${k} saat kaldı`}</small>`;
}
function drKart([id,x]){
  const o=drOrt(id),g=o&&drGecer(o.o,drNsOf(id));
  return `<button type="button" class="drk" data-drd="${esc(id)}"><span class="drkr"><span class="dot" style="background:${drRenkOf(x)}"></span><b>${esc(x.n)}</b>${o?`<span class="num drort${g===false?' drover':''}">${drYaz(o.o)}</span>`:''}</span>${drHakHtml(id,x,true)}</button>`;
}
function drRenderAna(){
  if(!drG)drG=today();
  const t=today(),l=drSirali(),var_=l.length;drRenderGec();
  $('drBos').hidden=!!var_;$('drDolu').hidden=!var_;
  $('drBosT').textContent=drLoaded?T('Derslerini ekle: haftalık programını, devamsızlığını ve notlarını burada gör.'):yukYazi();$('drIlk').hidden=!drLoaded;
  if(!var_)return;
  const h=drHafta();
  $('drHT').textContent=h.includes(t)?T('Bu hafta'):tkShort(h[0])+' – '+tkShort(h[6]);$('drBu').hidden=drG===t;
  $('drGun').innerHTML=h.map(g=>{const w=tkDate(g).getDay(),n=drGunDers(g).length;
    return `<button type="button" data-drg="${g}" class="${g===drG?'on':''}${g===t?' bu':''}" aria-pressed="${g===drG}" aria-label="${DR_GUN[w]}, ${tkShort(g)}, ${n?T`${n} ders`:T('ders yok')}"><span>${DR_GK[w]}</span><b class="num">${+g.slice(8)}</b><i${n?'':' class="yok"'}></i></button>`}).join('');
  const p=drGunDers(drG,true);
  $('drGT').textContent=drG===t?T('Bugün'):tkLong(drG);
  $('drL').innerHTML=p.map(drSatir).join('')||`<p class="mute drempty">${l.some(([,x])=>x.s)?T('Bu gün ders yok.'):T('Programda ders saati yok. Bir dersi açıp "Düzenle" ile gün ve saat ekle.')}</p>`;
  const o=drYakin(),oi=drOTum?o:o.slice(0,DR_ILK);
  $('drO').innerHTML=oi.map(k=>drOSatir(k,true)).join('')+(o.length>oi.length?`<button type="button" class="lk" data-drotum>${T`Tümünü göster (${o.length})`}</button>`:'')||`<p class="mute drempty">${T('Yaklaşan ödev ya da sınav yok.')}</p>`;
  $('drK').innerHTML=l.map(drKart).join('');
  const g=drGenel(l);$('drGO').hidden=!g||g.n<2;
  if(g)$('drGO').innerHTML=`<span>${T('Genel ortalama')}<small class="mute">${T`${g.n} ders`}${g.ek}</small></span><b class="num">${drYaz(g.o)}</b>`;
}
const drDonemler=()=>[...new Set(Object.values(DR.d).map(x=>x.p).filter(Boolean))].sort((a,b)=>trCmp(b,a));
/* Geçmiş dönemler: her dönem kapalı başlık, içinde dersleri; yeniden çizilince açık olan açık kalır */
function drRenderGec(){
  const ad=drDonemler(),acik=new Set([...$('drGec').querySelectorAll('details[open]')].map(e=>e.dataset.p));
  $('drGecW').hidden=!ad.length;
  $('drGec').innerHTML=ad.map(p=>{const l=drSirali(p),g=drGenel(l);return `<details class="acl" data-p="${esc(p)}"${acik.has(p)?' open':''}><summary><b>${esc(p)}</b><span class="mute">${T`${l.length} ders`}${g?` · ${T`ortalama ${drYaz(g.o)}`}${g.n<l.length?` (${T`${g.n} ders`})`:''}`:''}</span></summary><div class="aclb">${l.map(drKart).join('')}</div></details>`}).join('');
}
function drRender(){
  homeToday();
  if($('tk').classList.contains('on'))tkRender(); /* ödev ve sınavlar takvimde de görünür */
  if(!$('dr').classList.contains('on'))return;
  if(location.hash==='#ders')drRenderAna();
  else if(location.hash==='#drders')drRenderDers();
}
$('drGun').addEventListener('click',e=>{const b=e.target.closest('[data-drg]');if(!b)return;drG=b.dataset.drg;drMenu='';drRenderAna();const y=$('drGun').querySelector('.on');if(y)y.focus({preventScroll:true})});
$('drPrev').addEventListener('click',()=>{drG=tkAdd(drG,-7);drMenu='';drRenderAna()});
$('drNext').addEventListener('click',()=>{drG=tkAdd(drG,7);drMenu='';drRenderAna()});
$('drBu').addEventListener('click',()=>{drG=today();drMenu='';drRenderAna()});
function drAc(id){drId=id;location.hash='drders'}
for(const k of ['drK','drGec'])$(k).addEventListener('click',e=>{const b=e.target.closest('[data-drd]');if(b)drAc(b.dataset.drd)});
$('drO').addEventListener('click',e=>{if(e.target.closest('[data-drotum]')){drOTum=true;drRenderAna()}else drODokun(e)});
$('drL').addEventListener('click',e=>{
  const a=e.target.closest('[data-drd]');if(a){drAc(a.dataset.drd);return}
  const m=e.target.closest('[data-drmn]');
  if(m){drMenu=drMenu===m.dataset.drmn?'':m.dataset.drmn;drRenderAna();const y=[...$('drL').querySelectorAll('[data-drmn]')].find(b=>b.dataset.drmn===m.dataset.drmn);if(y)y.focus({preventScroll:true});return}
  if(!drRef)return;
  const yk=e.target.closest('[data-dryok]'),vr=e.target.closest('[data-drvar]');
  if(yk){drYokYap(yk.dataset.dryok);return}
  if(vr){
    const l=drGunDers(drG,true).find(p=>p.id+'|'+p.s[1]===vr.dataset.drvar);if(!l)return;
    const eski=drIptal(l.id,drG,l.s);
    drPut({i:Object.fromEntries(eski.map(([id])=>[id,null]))});undoBar(T`Ders yeniden programda: ${l.x.n}`,()=>drPut({i:Object.fromEntries(eski)}));return;
  }
  const b=e.target.closest('[data-dry]');if(!b)return;
  const id=b.dataset.dry,x=DR.d[id],s=x&&drGunSlot(id,drG).find(r=>r[1]===b.dataset.s);if(!s)return;
  const v=drGelmedi(id,drG,s);
  if(v){const [yid,y]=v;drPut({y:{[yid]:null}});undoBar(T`Devamsızlık silindi: ${x.n}`,()=>drPut({y:{[yid]:y}}))}
  else{
    const d=drDolu('y');if(d){$('drSt').textContent=cevEk(d);return}
    const yid=tkNewId(),k=drSaatSay(s);drPut({y:{[yid]:{d:id,g:drG,k,s:s[1]}}});undoBar(T`${x.n}: ${k} saat devamsızlık eklendi`,()=>drPut({y:{[yid]:null}}));
  }
});

/* Seçili günde bir dersi (anahtar "id|başlangıç") ya da boşsa bütün dersleri iptal et; o derse sayılan devamsızlık da düşer
   (elle eklenen kayıt başka dersi de kapsıyorsa sadece iptal edilenin saati kadar azalır) */
function drYokYap(mk){
  const g=drG,l=drGunDers(g).filter(p=>!mk||p.id+'|'+p.s[1]===mk);if(!l.length)return;
  const d=Object.keys(drRaw.i).length+l.length>DR_MAX.i?drDoluMsg('i'):'';if(d){$('drSt').textContent=cevEk(d);return}
  const i=Object.fromEntries(l.map(p=>[tkNewId(),{d:p.id,g,s:p.s[1]}]));
  const eski={},yeni={};
  for(const p of l){
    const e=drGelmedi(p.id,g,p.s);if(!e)continue;
    const [yid,v]=e,k=v.s===p.s[1]?0:(yeni[yid]||v).k-drSaatSay(p.s);
    eski[yid]=v;yeni[yid]=k>0&&!(yid in yeni&&!yeni[yid])?Object.assign({},v,{k}):null;
  }
  const bos=o=>Object.fromEntries(Object.keys(o).map(k=>[k,null]));
  drMenu='';drPut({i,y:yeni});undoBar(l.length>1?T`${tkShort(g)}: ${l.length} ders iptal edildi`:T`Ders yok: ${l[0].x.n}, ${tkShort(g)}`,()=>drPut({i:bos(i),y:eski}));
}

/* ---------- Ders ekranı: devamsızlık ve notlar ---------- */
function drRenderDers(){
  const x=DR.d[drId];if(!drRef)return;
  /* Ders yok (başka cihazdan silindi): listeye dön. Sayfa yenilendiyse açık dersi taslak birazdan geri verir. */
  if(!x){if(taslakBek)$('drDN').textContent=yukYazi();else location.replace('#ders');return}
  $('drDN').textContent=x.n;$('drDC').style.background=drRenkOf(x);
  const s=(x.s||[]).slice().sort((a,b)=>(a[0]+6)%7-(b[0]+6)%7||(a[1]<b[1]?-1:1));
  $('drDS').innerHTML=[x.og?`<p>${esc(x.og)}</p>`:'',...s.map(r=>`<p><b>${DR_GUN[r[0]]}</b> <span class="num">${r[1]}–${r[2]}</span>${r[3]?' · '+esc(r[3]):''}${r[5]?` <span class="mute">· ${T('iki haftada bir')} (${r[5]===drBuHf(r[0])?T('bu hafta var'):T('gelecek hafta var')})</span>`:''}</p>`)].join('')||`<p class="mute">${T('Gün ve saat eklenmemiş.')}</p>`;
  $('drPT').hidden=!x.p;$('drPT').textContent=x.p?T`Geçmiş dönem: ${x.p}`:'';
  /* Bitenler ve geçen sınavlar kapalı başlıkta, en yenisi üstte */
  const oy=drYakin(drId),oe=drOf('o',drId).filter(([,o])=>!drOAcik(o)).sort((a,b)=>drOSira(b,a));
  $('drOL').innerHTML=oy.map(k=>drOSatir(k)).join('')||`<small class="mute">${T('Yaklaşan ödev ya da sınav yok.')}</small>`;
  $('drOE').hidden=!oe.length;$('drOE').textContent=drOEski?T('Bitenleri gizle'):T`Bitenleri göster (${oe.length})`;$('drOE').setAttribute('aria-expanded',drOEski);
  $('drOEL').innerHTML=drOEski?oe.map(k=>drOSatir(k)).join(''):'';
  $('drYO').innerHTML=drHakHtml(drId,x)||`<small class="mute">${T('Devamsızlık yok.')}</small>`;
  const y=drOf('y',drId).sort((a,b)=>a[1].g<b[1].g?1:a[1].g>b[1].g?-1:0),ilk=drTumu?y:y.slice(0,DR_ILK);
  $('drYL').innerHTML=ilk.map(([id,v])=>`<div class="drs"><span><b>${esc(tkLong(v.g))}</b><small class="mute">${T`${v.k} saat`}${v.n?' · '+esc(v.n):''}</small></span><button type="button" class="x" data-drys="${esc(id)}" aria-label="${T`${esc(tkLong(v.g))} devamsızlığını sil`}">×</button></div>`).join('')+
    (y.length>ilk.length?`<button type="button" class="lk" data-drtum>${T`Tümünü göster (${y.length})`}</button>`:'');
  const n=drOf('n',drId).sort((a,b)=>(a[1].c||0)-(b[1].c||0)),o=drOrt(drId),g=o&&drGecer(o.o,drNsOf(drId)),ger=drGerek(drId);
  $('drNO').innerHTML=(o?`<span class="drbig num${g===false?' drover':''}">${drYaz(o.o)}</span><small class="mute">${T('ortalama')}${o.tam?` · ${T`girilen sınavlar %${drYaz(o.w)}`}`:''}${g===null?'':' · '+(g?T('geçiyorsun'):T('geçme notunun altında'))}</small>`:`<small class="mute">${T('Not eklenmemiş.')}</small>`)+(ger?`<p>${esc(ger)}</p>`:'')+(o&&o.tam&&o.w>100?`<p class="drover">${T('Yüzdelerin toplamı 100\'den fazla.')}</p>`:'');
  $('drNL').innerHTML=n.map(([id,v])=>`<div class="drs"><span><b>${esc(v.a)}</b>${v.w?`<small class="mute">%${drYaz(v.w)}</small>`:''}</span><b class="num">${esc(drNot(v))}</b><button type="button" class="x" data-drns="${esc(id)}" aria-label="${T`${esc(v.a)} notunu sil`}">×</button></div>`).join('');
  const ns=drNsOf(drId),ayri=!x.p&&ns&&drCfg.ns&&ns!==drCfg.ns;$('drNsY').hidden=!!ns;
  /* Şimdiki ders eski sisteminde kaldıysa söyle; notları ayardakine de uyuyorsa geçiş sun */
  $('drNsE').hidden=!ayri;if(ayri){const b=drUyar(drId,drCfg.ns);$('drNsT').textContent=T`Bu ders ${drYaz(ns.k)}–${drYaz(ns.i)} not sisteminde, ayardaki ${drYaz(drCfg.ns.k)}–${drYaz(drCfg.ns.i)}.`+(b?' '+T('Geçersen notlar çevrilmez, olduğu gibi kalır.'):'');$('drNsB').hidden=!b}
  $('drNF').hidden=!ns||!drNAcik;$('drNAc').hidden=!ns||drNAcik;
  if(ns){$('drNPL').textContent=ns.h?T('Not (harf ya da sayı)'):T`Not (${drYaz(ns.k)}–${drYaz(ns.i)})`;$('drNP').inputMode=ns.h?'text':'decimal'}
}
function drOpenDers(){
  drTumu=drOEski=drNAcik=false;formHata('drYE','');formHata('drNE','');
  $('drYF').hidden=true;$('drYAc').hidden=false;$('drYF').reset();$('drNF').reset();
  drRenderDers();
}
$('drOE').addEventListener('click',()=>{drOEski=!drOEski;drRenderDers()});
for(const k of ['drOL','drOEL'])$(k).addEventListener('click',drODokun);
/* Ders saati kutusu seçilen günün programından dolar; o gün ders yoksa 1 */
function drYKUI(){const g=$('drYG').value,x=DR.d[drId];$('drYK').value=x&&tkOk(g)&&drGunSlot(drId,g).reduce((t,s)=>t+drSaatSay(s),0)||1}
$('drYAc').addEventListener('click',()=>{$('drYF').hidden=false;$('drYAc').hidden=true;$('drYG').value=today();drYKUI();$('drYK').focus()});
$('drYG').addEventListener('change',drYKUI);
$('drYF').addEventListener('submit',e=>{
  e.preventDefault();if(!drRef||!DR.d[drId])return;
  const er=(s,a)=>formHata('drYE',s,a),g=$('drYG').value,k=drSayi($('drYK').value),n=$('drYN').value.trim();
  if(!tkOk(g))return er(T('Geçerli bir gün seç.'),$('drYG'));
  if(!Number.isInteger(k)||k<1||k>99)return er(T('Kaç ders saati olduğunu yaz. Örnek: 2'),$('drYK'));
  const d=drDolu('y');if(d)return er(d);
  const y={d:drId,g,k};if(n)y.n=n.slice(0,100);
  er('');$('drYF').reset();$('drYF').hidden=true;$('drYAc').hidden=false;
  const id=drId;drPut({y:{[tkNewId()]:y}}).then(ok=>{
    if(ok||drId!==id||location.hash!=='#drders')return;
    $('drYF').hidden=false;$('drYAc').hidden=true;$('drYG').value=g;$('drYK').value=k;$('drYN').value=n;er(DR_RED);
  });
});
$('drYL').addEventListener('click',e=>{
  if(e.target.closest('[data-drtum]')){drTumu=true;drRenderDers();return}
  const b=e.target.closest('[data-drys]'),id=b&&b.dataset.drys,y=id&&DR.y[id];if(!y)return;
  drPut({y:{[id]:null}});undoBar(T('Devamsızlık silindi'),()=>drPut({y:{[id]:y}}));
});
$('drNAc').addEventListener('click',()=>{drNAcik=true;drRenderDers();$('drNA').focus()});
$('drNsB').addEventListener('click',()=>{
  const id=drId,x=DR.d[id];if(!drRef||!x)return;
  const y=Object.assign({},x);delete y.ns;drPut({d:{[id]:y}});undoBar(T`Not sistemi değişti: ${x.n}`,()=>drPut({d:{[id]:x}}));
});
$('drNF').addEventListener('submit',e=>{
  e.preventDefault();const ns=drNsOf(drId);if(!drRef||!DR.d[drId]||!ns)return;
  const er=(s,a)=>formHata('drNE',s,a),a=$('drNA').value.trim(),harf=(ns.h||[]).find(x=>x[0].toLocaleUpperCase('tr-TR')===$('drNP').value.trim().toLocaleUpperCase('tr-TR')),p=harf?harf[1]:drSayi($('drNP').value),w=drSayi($('drNW').value),lo=Math.min(ns.k,ns.i),hi=Math.max(ns.k,ns.i);
  if(!a)return er(T('Sınavın adını yaz. Örnek: Vize'),$('drNA'));
  if(p===null||!(p>=lo&&p<=hi))return er(ns.h?T`Not ${ns.h.map(x=>x[0]).join(', ')} ya da ${drYaz(lo)}–${drYaz(hi)} arası bir sayı olmalı.`:T`Not ${drYaz(lo)} ile ${drYaz(hi)} arasında olmalı.`,$('drNP'));
  if(w!==null&&!(w>0&&w<=100))return er(T('Yüzde 1 ile 100 arasında olmalı ya da boş kalmalı.'),$('drNW'));
  const d=drDolu('n');if(d)return er(d);
  const n={d:drId,a:a.slice(0,60),p,c:Date.now()};if(w)n.w=w;if(harf)n.h=harf[0];
  er('');$('drNF').reset();drNAcik=false;if(document.activeElement)document.activeElement.blur();
  const id=drId,x=DR.d[id],ch={n:{[tkNewId()]:n}};
  /* Biten dönemin dersinde not sistemi yoksa (dönem sistem seçilmeden bitti) şimdi saklanır */
  if(x.p&&!x.ns)ch.d={[id]:Object.assign({},x,{ns})};
  /* Şimdiki derste eski sistemden not kalmadıysa eski sistem de silinir; yoksa ilk yeni notla geri gelirdi */
  if(!x.p&&x.ns&&x.ns!==ns){const y=Object.assign({},x);delete y.ns;ch.d={[id]:y}}
  /* Bekleyen "Geri al" not sistemini eskiye döndürebilir; yeni not ona uymayabilir */
  $('undo').hidden=true;
  drPut(ch).then(ok=>{
    if(ok||drId!==id||location.hash!=='#drders'||$('drNA').value)return;
    drNAcik=true;drRenderDers();
    $('drNA').value=n.a;$('drNP').value=drNot(n);$('drNW').value=drYaz(w);er(DR_RED);
  });
});
$('drNL').addEventListener('click',e=>{
  const b=e.target.closest('[data-drns]'),id=b&&b.dataset.drns,n=id&&DR.n[id];if(!n)return;
  drPut({n:{[id]:null}});undoBar(T`Not silindi: ${n.a}`,()=>drPut({n:{[id]:n}}));
});

/* ---------- Ödev / sınav formu ---------- */
for(const id of ['drOAdd','drOAdd2'])$(id).addEventListener('click',()=>drOAc(null));
function drOKUI(){
  for(const b of $('drOK').querySelectorAll('[data-drok]')){const on=+b.dataset.drok===drOK;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  $('drOA').placeholder=drOK?T('Vize'):T('Sayfa 40, 1–5. sorular');
}
$('drOK').addEventListener('click',e=>{const b=e.target.closest('[data-drok]');if(b){drOK=+b.dataset.drok;drOKUI()}});
/* Dersin t gününden sonraki ilk günü (3 hafta içinde): ödev çoğunlukla sonraki derse verilir. Ders saati yoksa yarın. */
function drSonraki(id,t=today()){for(let i=1;i<=21;i++)if(drGunSlot(id,tkAdd(t,i)).length)return tkAdd(t,i);return tkAdd(t,1)}
function drOpenOdev(){
  /* Veri gelmeden form görünmez: yazılan silinmesin, ders listesi boş görünmesin */
  $('drOF').hidden=!!drRef&&!drLoaded;$('drOY').hidden=!$('drOF').hidden;$('drOY').textContent=yukYazi();
  const tas=drOTaslak&&drOTaslak[0]===(drOId||null)&&drOTaslak;drOTaslak=null;
  const o=drOId&&DR.o[drOId],v=tas?tas[1]:o,ders=v?v.d:drOGeri==='drders'&&DR.d[drId]?drId:'';if(!o)drOId=null;
  drOUid=o?drOId:tas&&tas[2]||tkNewId();
  $('drOH').textContent=o?(o.k?T('Sınavı düzenle'):T('Ödevi düzenle')):T('Ödev ya da sınav ekle');formHata('drOEr',tas?DR_RED:drLoaded&&!Object.keys(DR.d).length?T('Önce bir ders ekle.'):'');
  const p=DR.d[ders]&&DR.d[ders].p,l=drSirali(p);
  $('drOD').innerHTML=(l.length>1&&!ders?`<option value="">${T('Ders seç')}</option>`:'')+l.map(([id,x])=>`<option value="${esc(id)}">${esc(x.n)}</option>`).join('');
  $('drOD').value=ders||(l.length===1?l[0][0]:'');
  drOK=v&&v.k?1:0;drOKUI();
  $('drOA').value=v?v.a:'';$('drOS').value=v&&v.s||'';$('drON').value=v&&v.n||'';
  $('drOG').value=v?v.g:$('drOD').value?drSonraki($('drOD').value):'';drOElle=!!v;
  $('drOIcsM').textContent='';$('drODel').hidden=!o;$('drOVaz').href='#'+drOGeri;
  /* Ders belliyse sıradaki kutu addır */
  if(!v&&$('drOD').value)formOdak('drodev','drOA');
}
/* Gün elle seçilmediyse ders değişince o dersin sonraki gününe geçer */
let drOElle=false;
$('drOG').addEventListener('change',()=>{drOElle=true});
$('drOD').addEventListener('change',()=>{if(!drOElle&&$('drOD').value)$('drOG').value=drSonraki($('drOD').value)});
/* Formdaki kayıt; eksikse hatayı yazar ve null döner */
function drOForm(eski){
  const er=(s,a)=>{formHata('drOEr',s,a);return null},d=$('drOD').value,a=$('drOA').value.trim(),g=$('drOG').value,s=$('drOS').value;
  if(!DR.d[d])return $('drOD').options.length?er(T('Dersi seç.'),$('drOD')):er(T('Önce bir ders ekle.'));
  if(!a)return er(drOK?T('Sınavın adını yaz. Örnek: Vize'):T('Ödevin ne olduğunu yaz.'),$('drOA'));
  if(!tkOk(g))return er(T('Geçerli bir gün seç.'),$('drOG'));
  return drClean.o({d,a,g,s,k:drOK,b:eski&&!drOK?eski.b:0,n:$('drON').value});
}
/* Telefon takvimine ekle: 1 gün önce hatırlatan etkinlik (saat yoksa 09:00'da). Kaydetmez. */
$('drOIcs').addEventListener('click',()=>{
  formHata('drOEr','');const x=drOForm(null);if(!x)return;
  /* 1 gün öncesi geçtiyse 1 saat önce, o da geçtiyse o an; hepsi geçtiyse hatırlatma yazılmaz */
  const an=tkDate(x.g).getTime()+(x.s?tkMin(x.s):540)*6e4,h=(x.s?[1440,60,0]:[1440,0]).find(m=>an-m*6e4>Date.now());
  tkIcsOne(drOUid+'-dr',Object.assign({n:drOAd(x),d:x.g},h!=null&&{h},x.s&&{s:x.s},x.n&&{not:x.n}));
  $('drOIcsM').textContent=`${T('Dosya indirildi. Açınca telefonunun takvimine eklenir.')} ${h==null?T('Günü geldiği için hatırlatma yok.'):T`O takvim hatırlatır: ${h===1440?T('1 gün önce'):h?T('1 saat önce'):x.s?T('başladığında'):T('o gün 09:00’da')}.`}`;
});
$('drOF').addEventListener('submit',e=>{
  e.preventDefault();if(!drRef||drBitti)return;
  const eski=drOId&&DR.o[drOId],x=drOForm(eski);if(!x)return;
  const dolu=eski?'':drDolu('o');if(dolu)return formHata('drOEr',dolu);
  const id=drOUid;
  drBitti=true;drPut({o:{[id]:x}}).then(ok=>{if(!ok&&drRef)drOTaslak=[eski?id:null,x,id]});navDone(drOGeri);
});
$('drODel').addEventListener('click',()=>{
  const id=drOId,o=id&&DR.o[id];if(!o||drBitti)return;
  drBitti=true;drPut({o:{[id]:null}});
  window.addEventListener('hashchange',()=>undoBar(T`Silindi: ${o.a}`,()=>{if(DR.d[o.d])drPut({o:{[id]:o}})}),{once:true});navDone(drOGeri);
});

/* ---------- Ders formu ---------- */
$('drFC').innerHTML=TK_COL.map((c,i)=>`<button type="button" data-drc="${i}" style="background:${c}" aria-label="${TK_COLN[i]}"></button>`).join('');
function drRenkUI(){for(const b of $('drFC').querySelectorAll('[data-drc]')){const on=+b.dataset.drc===drRenk;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}}
$('drFC').addEventListener('click',e=>{const b=e.target.closest('[data-drc]');if(b){drRenk=+b.dataset.drc;drRenkUI()}});
const drGunSira=()=>{const f=tkFirst();return [0,1,2,3,4,5,6].map(i=>(i+f)%7)};
function drSlotUI(){
  $('drFS').innerHTML=drSlot.map((s,i)=>`<div class="drsl" data-i="${i}" role="group" aria-label="${T`${i+1}. ders saati`}"><select data-f="0" aria-label="${T('Gün')}">${drGunSira().map(g=>`<option value="${g}"${g===s[0]?' selected':''}>${DR_GUN[g]}</option>`).join('')}</select><button type="button" class="x" data-drsx aria-label="${T('Bu saati sil')}">×</button><input type="time" data-f="1" data-hy="1" value="${esc(s[1])}" aria-label="${T('Başlangıç')}"><input type="time" data-f="2" value="${esc(s[2])}" aria-label="${T('Bitiş')}"><input type="text" data-f="3" value="${esc(s[3]||'')}" maxlength="60" autocomplete="off" placeholder="${T('Yer')}" aria-label="${T('Yer')}"><input type="text" inputmode="numeric" data-f="4" value="${esc(s[4])}" maxlength="2" autocomplete="off" placeholder="${T`${drTahmin(s)} saat`}" aria-label="${T('Kaç ders saati (boşsa süreden hesaplanır)')}"><select data-f="5" aria-label="${T('Hangi haftalar')}">${[[0,T('Her hafta')],[1,T('İki haftada bir, bu hafta var')],[2,T('İki haftada bir, gelecek hafta var')]].map(([v,t])=>`<option value="${v}"${v===(s[5]||0)?' selected':''}>${t}</option>`).join('')}</select></div>`).join('');
  $('drFSA').hidden=drSlot.length>=DR_SMAX;
}
$('drFS').addEventListener('input',e=>{
  const f=e.target.dataset.f,r=e.target.closest('[data-i]');if(f&&r)drSlot[+r.dataset.i][+f]=f==='0'||f==='5'?+e.target.value:e.target.value;
  if(r&&(f==='1'||f==='2'))r.querySelector('[data-f="4"]').placeholder=T`${drTahmin(drSlot[+r.dataset.i])} saat`;
});
$('drFS').addEventListener('click',e=>{if(!e.target.closest('[data-drsx]'))return;drSlot.splice(+e.target.closest('[data-i]').dataset.i,1);drSlotUI()});
/* Yeni satır bir öncekinin saatini ve yerini, sonraki okul gününü alır */
$('drFSA').addEventListener('click',()=>{
  const s=drSlot[drSlot.length-1];drSlot.push(s?[s[0]>=5?1:s[0]+1,s[1],s[2],s[3],s[4],s[5]]:[tkDate(today()).getDay(),'09:00','10:00','','',0]);drSlotUI();
  $('drFS').lastElementChild.querySelector('select').focus();
});
function drOpenForm(){
  const x=drId&&DR.d[drId];if(!x)drId=null;
  const v=x||drTaslak||{};drFG=today();
  $('drFH').textContent=x?T('Dersi düzenle'):T('Yeni ders');formHata('drFE',!x&&drTaslak?DR_RED:'');
  $('drFN').value=v.n||'';$('drFO').value=v.og||'';$('drFHk').value=v.hk==null?'':v.hk;$('drFK').value=drYaz(v.kr);
  /* Yeni derse en az kullanılan renk */
  const say=TK_COL.map((_,i)=>Object.values(DR.d).filter(d=>(d.c||0)===i).length);
  drRenk=x||drTaslak?v.c||0:say.indexOf(Math.min(...say));drRenkUI();
  drSlot=(v.s||[]).map(s=>[s[0],s[1],s[2],s[3]||'',s[4]||'',s[5]?(s[5]===drBuHf(s[0],drFG)?1:2):0,x?[s[0],s[1]]:0]);drSlotUI();
  /* Taslak bir kez doldurulur; vazgeçilirse geri gelmez */
  if(!x)drTaslak=null;
  /* Dönem alanı sadece geçmiş dönem varsa: ders geçmişe ya da şimdikilere elle taşınabilir */
  const dn=drDonemler();$('drFPW').hidden=!dn.length;$('drFP').value=v.p||'';$('drFPL').innerHTML=dn.map(p=>`<option value="${esc(p)}"></option>`).join('');
  $('drFDel').hidden=!x;
  $('drFVaz').href=x?'#drders':'#ders';
  if(!x)formOdak('drform','drFN');
}
$('drForm').addEventListener('submit',e=>{
  e.preventDefault();if(!drRef||drBitti)return;
  const er=(s,...a)=>formHata('drFE',s,...a),kutu=(f,o)=>{const i=drSlot.findIndex(o);return i<0?null:$('drFS').children[i].querySelector(`[data-f="${f}"]`)},n=$('drFN').value.trim(),hk=drSayi($('drFHk').value),kr=drSayi($('drFK').value),old=drId&&DR.d[drId];
  if(!n)return er(T('Dersin adını yaz.'),$('drFN'));
  if(drSlot.some(s=>!drSaat(s[1])||!drSaat(s[2])))return er(T('Başlangıç ve bitiş saatini seç.'),kutu(1,s=>!drSaat(s[1]))||kutu(2,s=>!drSaat(s[2])));
  if(drSlot.some(s=>s[1]>=s[2]))return er(T('Ders bitişi başlangıçtan sonra olmalı.'),kutu(2,s=>s[1]>=s[2]),kutu(1,s=>s[1]>=s[2]));
  /* İkincisi işaretlenir; hangi satır değişirse değişsin yazı kalkar */
  const cak=(s,i)=>drSlot.some((k,j)=>j<i&&s[0]===k[0]&&s[1]<k[2]&&k[1]<s[2]&&(!s[5]||!k[5]||s[5]===k[5]));
  if(drSlot.some(cak))return er(T('Aynı gün içindeki iki ders saati çakışıyor.'),kutu(1,cak),...$('drFS').querySelectorAll('select,input'));
  const slot=drSlot.map(s=>[...s.slice(0,4),drSayi(s[4]||''),s[5]&&(s[5]===1?drBuHf(s[0],drFG):3-drBuHf(s[0],drFG))]);
  if(slot.some(s=>s[4]!==null&&!(Number.isInteger(s[4])&&s[4]>0&&s[4]<=20)))return er(T('Ders saati sayısı 1 ile 20 arasında olmalı ya da boş kalmalı.'),kutu(4,(_,i)=>{const v=slot[i][4];return v!==null&&!(Number.isInteger(v)&&v>0&&v<=20)}));
  if(hk!==null&&(!Number.isInteger(hk)||hk>999))return er(T('Devamsızlık hakkını tam sayı olarak yaz. Örnek: 10'),$('drFHk'));
  if(kr!==null&&!(kr>0&&kr<=999))return er(T('Kredi için geçerli bir sayı yaz. Örnek: 6'),$('drFK'));
  const d=old?'':drDolu('d');if(d)return er(d);
  const p=$('drFP').value.trim();
  const x=drClean.d({n,c:drRenk,s:slot,hk,kr,og:$('drFO').value,p,ns:p?old&&old.p&&old.ns||(old?drNsOf(drId):drCfg.ns):old&&old.ns}),id=old?drId:tkNewId();
  /* Saati değişen dersin bugünden sonraki iptalleri yeni saate geçer; günü değişen ya da silinen satırınki silinir */
  const ip={};
  if(old)for(const [k,v] of drOf('i',id))if(v.g>=today()){
    const w=tkDate(v.g).getDay(),s=drSlot.find(s=>s[6]&&s[6][0]===w&&s[6][1]===v.s);
    if(!s||s[0]!==w)ip[k]=null;else if(s[1]!==v.s)ip[k]=Object.assign({},v,{s:s[1]});
  }
  drBitti=true;
  /* Reddedilirse yazılanlar kaybolmasın: yeni ders formu bunlarla dolu açılır */
  drTaslak=null;drPut({d:{[id]:x},i:ip}).then(ok=>{if(!ok&&!old&&drRef)drTaslak=x});
  if(old)navDone('drders');else{drId=null;navDone('ders')}
});
$('drFDel').addEventListener('click',()=>{
  const id=drId,x=id&&DR.d[id];if(!x||drBitti)return;
  drBitti=true;
  /* Dersin devamsızlık, not, ödev ve iptalleri de silinir; geri alınca hepsi döner */
  const eski={d:{[id]:x},y:Object.fromEntries(drOf('y',id)),n:Object.fromEntries(drOf('n',id)),o:Object.fromEntries(drOf('o',id)),i:Object.fromEntries(drOf('i',id))},sil={};
  for(const m of Object.keys(eski))sil[m]=Object.fromEntries(Object.keys(eski[m]).map(k=>[k,null]));
  drId=null;drPut(sil);
  window.addEventListener('hashchange',()=>undoBar(T`Silindi: ${x.n}`,()=>drPut(eski)),{once:true});navUst('ders');
});

/* ---------- Ayarlar: not sistemi ---------- */
$('drAS').innerHTML=`<option value="">${T('Kendim yazacağım')}</option>${DR_NS.map((s,i)=>`<option value="${i}">${s[0]}</option>`).join('')}`;
function drHazir(){
  const v=['drAK','drAI'].map(i=>drSayi($(i).value)),h=drHarfYaz(drHarfOku($('drAH').value)),i=DR_NS.findIndex(s=>s[1]===v[0]&&s[2]===v[1]&&drHarfYaz(drHarfOku(s[4]||''))===h);
  $('drAS').value=i<0?'':String(i);
}
function drOpenAyar(){const n=drCfg.ns||{};formHata('drAE','');$('drAK').value=drYaz(n.k);$('drAI').value=drYaz(n.i);$('drAG').value=drYaz(n.g);$('drAH').value=drHarfYaz(n.h);drHazir();formHata('drBE','');$('drBitD').open=false;$('drBT').value='';$('drBit').hidden=!drSirali().length}
$('drAS').addEventListener('change',()=>{const s=DR_NS[+$('drAS').value];if($('drAS').value===''||!s)return;['drAK','drAI','drAG'].forEach((id,i)=>{$(id).value=drYaz(s[i+1])});$('drAH').value=drHarfYaz(drHarfOku(s[4]||''))});
for(const id of ['drAK','drAI','drAH'])$(id).addEventListener('input',drHazir);
$('drSet').addEventListener('submit',e=>{
  e.preventDefault();if(drBitti)return;
  const er=(s,...a)=>formHata('drAE',s,...a),[k,i,g]=['drAK','drAI','drAG'].map(x=>drSayi($(x).value));
  if(!drRef||!drLoaded)return er(T('Ayarlar henüz yüklenmedi. Biraz sonra tekrar dene.'));
  if(k===null||i===null||Number.isNaN(k)||Number.isNaN(i)||k===i)return er(T('En kötü ve en iyi notu yaz.'),...(k===null||Number.isNaN(k)?['drAK','drAI']:['drAI','drAK']).map($));
  if(g!==null&&!(g>=Math.min(k,i)&&g<=Math.max(k,i)))return er(T('Geçme notu bu iki notun arasında olmalı ya da boş kalmalı.'),...['drAG','drAK','drAI'].map($));
  const h=drHarfOku($('drAH').value);
  if(!h||h.some(x=>x[1]<Math.min(k,i)||x[1]>Math.max(k,i)))return er(T('Harfleri "AA=4 BA=3,5" gibi, aralarında boşlukla yaz. Sayılar en kötü ve en iyi notun arasında olmalı.'),...['drAH','drAK','drAI'].map($));
  const ns={k,i};if(g!==null)ns.g=g;if(h.length)ns.h=h;
  /* Not aralığı değişince notu olan dersler eskisinde kalır: 2, 6–1'de iyi, 1–5'te kötüdür; notlar kendiliğinden çevrilemez. Kullanıcı isterse dersi tek tek geçirir (drNsB).
     Ders ve ayar tek yazmada gider: biri yazılıp öbürü kalırsa notlar yanlış okunurdu. */
  const d={};
  for(const [id,x] of drSirali()){const e=drNsOf(id);if(e&&!drAralik(e,ns)&&drOf('n',id).length)d[id]=Object.assign({},x,{ns:e})}
  drBitti=true;drCfg=Object.assign({},drCfg,{ns});drCfgRaw=JSON.stringify(drCfg);drPut({d},{cfg:drCfgRaw});
  navDone(navFrom==='drders'?'drders':'ders');
});

/* Dönemi bitir: şimdiki dersler bu adla geçmişe taşınır; program ve ana ekran boşalır, notlar kalır */
$('drBit').addEventListener('submit',e=>{
  e.preventDefault();if(drBitti||!drRef||!drLoaded)return;
  const ad=$('drBT').value.trim().slice(0,40),l=drSirali();
  if(!ad)return formHata('drBE',T('Döneme bir ad ver. Örnek: 2026 Güz'),$('drBT'));
  if(!l.length)return;
  if(Object.values(DR.d).some(x=>x.p===ad))return formHata('drBE',T('Bu adda bir geçmiş dönem var. Başka bir ad yaz.'),$('drBT'));
  drBitti=true;drPut({d:Object.fromEntries(l.map(([id,x])=>[id,Object.assign({},x,{p:ad},drNsOf(id)?{ns:drNsOf(id)}:{})]))});
  window.addEventListener('hashchange',()=>undoBar(T`${ad}: ${l.length} ders geçmişe taşındı`,()=>drPut({d:Object.fromEntries(l)})),{once:true});navUst('ders');
});

/* "Şimdi" işareti ve ana menü satırı: bir ders başlayınca ya da bitince (sayfa geri açılınca da) yenilenir */
const drDurum=()=>{const su=drSimdi();return drGunDers(today()).map(p=>(p.s[1]<=su)+(p.s[2]<=su)).join('')+'|'+drYakin().length};
let drSon='';
function drTik(){if(!drRef||document.hidden)return;const d=drDurum();if(d!==drSon){drSon=d;if(location.hash!=='#drders')drRender()}}
setInterval(drTik,30000);document.addEventListener('visibilitychange',drTik);

/* ---------- Kayıt ---------- */
for(const id of ['drAdd','drIlk'])$(id).addEventListener('click',()=>{drId=null;location.hash='drform'});
TASLAK.drders={sart:true,hazir:()=>drLoaded,al:()=>({d:drId,y:!$('drYF').hidden,n:drNAcik}),
  koy(x){if(!DR.d[x.d])return false;drId=x.d},
  ui(x){$('drYF').hidden=!x.y;$('drYAc').hidden=x.y;if(x.n!==drNAcik){drNAcik=x.n;drRenderDers()}}};
TASLAK.drform={hazir:()=>drLoaded,al:()=>({d:drId,s:drSlot,c:drRenk,g:drFG}),
  koy(x){if(x.d&&!DR.d[x.d])return false;drId=x.d},
  ui(x){drSlot=x.s;drRenk=x.c;drFG=x.g;drSlotUI();drRenkUI()}};
TASLAK.drodev={hazir:()=>drLoaded,al:()=>({o:drOId,u:drOUid,d:drId,b:drOGeri,k:drOK,g:drOElle}),
  koy(x){if(x.o&&!DR.o[x.o])return false;drOId=x.o;drId=x.d;drOGeri=x.b},
  ui(x){drOUid=x.u;drOK=x.k;drOElle=x.g;drOKUI()}};
SUBS.push({screen:'dr',views:DR_VIEWS,
  open(h){
    const ana=h==='ders',g=h==='drodev'?'#'+drOGeri:h==='drform'&&drId&&DR.d[drId]||h==='drayar'&&navFrom==='drders'?'#drders':'#ders';drBitti=false;
    $('drBack').href=ana?'#ana':g;$('drBack').setAttribute('aria-label',ana?T('Ana menü'):T('Geri'));
    $('drAdd').hidden=$('drGear').hidden=!ana;
    if(h==='drform')drOpenForm();
    else if(h==='drayar'){$('drAVaz').href=g;drOpenAyar()}
    else if(h==='drodev')drOpenOdev();
    else if(h==='drders')drOpenDers();
    else{drId=null;drOTum=false;drMenu='';drRender()}
  },
  hafta(){drRender()},
  /* Ana menüdeki "Bugün" kartı: süren ya da sıradaki ders */
  bos:()=>drLoaded&&!Object.keys(DR.d).length,
  today(){
    const su=drSimdi(),l=drGunDers(today()).filter(p=>p.s[2]>su),r=[];
    /* Bir hafta içindeki ilk ödev ya da sınav; unutulmuş eski ödev onu gizlemesin, sadece o varsa yazılır */
    const son=tkAdd(today(),7),o=drYakin().filter(([,y])=>y.g<=son);
    if(o.length){const y=(o.find(([,z])=>z.g>=today())||o[0])[1];r.push({k:y.k?T('Sınav'):T('Ödev'),v:`${y.g<today()?T('Gecikti,')+' ':''}${drNeZaman(y.g).split(' · ')[0]}${y.s?' '+y.s:''}: ${y.a} · ${DR.d[y.d].n}${o.length>1?` (+${o.length-1})`:''}`,go:'ders'})}
    if(!l.length)return r;
    const p=l[0],s=p.s[1]<=su;
    return [{k:T('Ders'),v:`${s?T('Şimdi'):p.s[1]} ${p.x.n}${p.s[3]?' · '+p.s[3]:''}${l.length>1?` (+${l.length-1})`:''}`,go:'ders',on(){drG=today()}},...r];
  },
  start(uid){drStart(uid)},
  stop(){drStop()},
  day(prev,d){if(drG===prev)drG=d;drRender()}
});
