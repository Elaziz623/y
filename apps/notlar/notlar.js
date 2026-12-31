'use strict';
/* Y Notlar — Y'nin alt uygulaması: kendiliğinden kaydedilen notlar, kontrol listesi, bağlantılar, arama, renk, sabitleme, paylaşma.
   Ortak araçlar: $, esc, db, SUBS, undoBar, homeToday (core.js); trCmp (cut.js); tkNewId, tkYmd, tkShort, TK_COL, TK_COLN (takvim.js).
   Firestore: ana belge users/{uid}/apps/notlar : {v:1, t} (ilk notla birlikte yazılır)
   Bölüm belgeleri users/{uid}/apps/notlar/bolum/{1–20} : {t, n:{id:"<JSON>"}}
     not {m: metin, b?: başlık, t: oluşturma (ms), s?: son değişiklik (ms), c?: 1–6 renk, p?: 1 sabit}
   Bir belge en fazla 1 MB olabilir: not, yeri olan ilk bölüme yazılır (ynYer). Aynı not iki bölümde kalmışsa yeni olanı geçerlidir. */
const YN_VIEWS=['notlar','notyaz'];
const YN_MMAX=20000,YN_BMAX=120,YN_BOLUM=20,YN_ADET=500,YN_BAYT=900000;
/* YN: {id: not}, ynB: {bölüm: {id: ham metin}} */
let YN={},ynB={},ynRef=null,ynUnsub=null,ynPend=false,ynOk=false,ynErr=false,ynFail=false;
/* Açık not: ynId kimliği (yeni notta da baştan verilir), ynHam forma en son konan ya da kaydedilen hali, ynKirli: kaydedilmemiş yazı var */
let ynId=null,ynHam='',ynKirli=false,ynRenk=0,ynSabit=0,ynT1=null,ynT2=null,ynAra='',ynBitti=false;
/* Kaydedilemeyen notlar {id: not} (sunucu reddetti ya da yer kalmadı): listede durur, açılınca yeniden denenir.
   Uygulama kapanınca kaybolmasın diye telefonda da durur; "y-tk-" ile başlayan anahtarlar çıkışta silinir, önce uyarılır
   (core.js signOutClean, kalan). Çıkışta kendiliğinden yeniden denenmez: başka cihazda sonradan değişen ya da silinen notu ezebilir */
let ynTas={},ynTasKey='',ynTasDis=false; /* ynTasDis: telefondaki kopya yazılamadı (yer yok ya da kapalı) */
/* ynSira: {id: o nota kaçıncı yazma}; eski bir yazmanın reddi, sonradan silinen ya da yeniden yazılan notu geri getirmesin.
   ynCev: henüz hiç cevap yok (internet yok, telefonda kopya da yok); eski notlar görünmez ama yenisi yazılabilir */
let ynSira={},ynCev=false;
const ynHazir=()=>ynOk||ynCev;
/* Telefondaki kopya; bozuk olan atılır */
function ynTasOku(){
  const o={};let l={};try{l=JSON.parse(localStorage.getItem(ynTasKey))||{}}catch(e){/* bozuk ya da kapalı */}
  for(const [id,x] of Object.entries(l)){const y=/^[a-z0-9]{1,20}$/.test(id)&&ynClean(x);if(y)o[id]=y}
  return o;
}
/* Y başka sekmede de açık olabilir: telefondaki kopya geçerlidir (orada kaydedilen düşer, kaydedilemeyen eklenir).
   Yer olmadığı için yazılamadıysa kopya eskidir, bellekteki geçerlidir */
function ynTasEs(){if(!ynTasDis)ynTas=ynTasOku()}
function ynTasYaz(id,x){
  ynTasEs();
  if(x)ynTas[id]=x;else if(ynTas[id])delete ynTas[id];else return;
  try{if(Object.keys(ynTas).length)localStorage.setItem(ynTasKey,JSON.stringify(ynTas));else localStorage.removeItem(ynTasKey);ynTasDis=false}catch(e){ynTasDis=true}
}

/* ---------- Veri ---------- */
function ynClean(x){
  if(!x||typeof x!=='object')return null;
  const m=typeof x.m==='string'?x.m.slice(0,YN_MMAX):'',b=typeof x.b==='string'?x.b.replace(/\s+/g,' ').trim().slice(0,YN_BMAX):'';
  if(!m.trim()&&!b)return null;
  const o={m,t:Number.isFinite(x.t)&&x.t>0?x.t:1};
  if(b)o.b=b;
  if(Number.isFinite(x.s)&&x.s>o.t)o.s=x.s;
  if(Number.isInteger(x.c)&&x.c>0&&x.c<=TK_COL.length)o.c=x.c;
  if(x.p===1)o.p=1;
  return o;
}
const ynSon=x=>x.s||x.t;
function ynTopla(bol){
  const o={};
  for(const n of Object.values(bol))for(const [id,v] of Object.entries(n)){
    if(!/^[a-z0-9]{1,20}$/.test(id))continue;
    let x=null;try{x=ynClean(JSON.parse(v))}catch(e){}
    if(x&&(!o[id]||ynSon(x)>ynSon(o[id])))o[id]=x;
  }
  return o;
}
function ynBolumler(q){const b={};q.forEach(d=>{b[d.id]=Object.assign({},(d.data()||{}).n)});return b}
async function ynRead(r){const n=ynTopla(ynBolumler(await r.collection('bolum').get()));return Object.keys(n).length?{notlar:n}:null}
function ynSt(){
  const el=$('ynSt');
  el.textContent=!ynRef?'':ynErr?cevEk(T('Notlar okunamadı')):!ynOk?(navigator.onLine?T('Yükleniyor…'):T('Çevrimdışı · yükleniyor…')):ynFail?cevEk(T('Kaydedilemedi'))
    :ynKirli?cevEk(T('Yazılıyor…')):!navigator.onLine?(ynPend?T('Çevrimdışı · sonra gönderilecek'):T('Çevrimdışı')):ynPend?T('Kaydediliyor…'):T('Kaydedildi');
}
const ynBayt=s=>new Blob([s]).size;
/* Notun yazılacağı bölüm: bulunduğu yer yetiyorsa orası, yoksa yeri olan ilk bölüm; hiç yer yoksa 0 */
function ynYer(id,v){
  if(ynCev)return String(YN_BOLUM); /* bölümlerin doluluğu bilinmiyor: en son dolacak olana */
  const yeter=no=>{
    const l=Object.entries(ynB[no]||{}).filter(([k])=>k!==id);
    return l.length<YN_ADET&&ynBayt(l.map(([k,x])=>k+x).join(''))+ynBayt(id+v)<=YN_BAYT;
  };
  const eski=Object.keys(ynB).filter(no=>ynB[no][id]!==undefined);
  for(const no of eski.concat(Array.from({length:YN_BOLUM},(_,i)=>String(i+1))))if(yeter(no))return no;
  return 0;
}
/* Notu yaz (x) ya da sil (null). Yer kalmadıysa yazmaz, false döner. */
function ynPut(id,x){
  if(!ynRef)return false;
  const v=x&&JSON.stringify(x),yer=x?ynYer(id,v):0;if(x&&!yer)return false;
  const sira=ynSira[id]=(ynSira[id]||0)+1;ynTasYaz(id,null);
  const DEL=firebase.firestore.FieldValue.delete(),b=db.batch(),bol=no=>ynRef.collection('bolum').doc(no),ilk=!Object.keys(ynB).length;
  for(const no of Object.keys(ynB))if(no!==yer&&ynB[no][id]!==undefined){delete ynB[no][id];b.set(bol(no),{t:Date.now(),n:{[id]:DEL}},{merge:true})}
  if(x){
    if(ilk)b.set(ynRef,{v:1,t:Date.now()},{merge:true});
    (ynB[yer]=ynB[yer]||{})[id]=v;YN[id]=x;b.set(bol(yer),{t:Date.now(),n:{[id]:v}},{merge:true});
  }else delete YN[id];
  ynRender();const p=b.commit();ynSt();
  p.then(()=>{if(ynFail){ynFail=false;ynSt()}},()=>{
    ynFail=true;$('undo').hidden=true;if(ynRef&&x&&ynSira[id]===sira)ynSakla(id,x);ynSt();
  });
  return true;
}
/* Silineni geri al; yer kalmadıysa not yine de listede durur */
function ynGeri(id,x){if(!ynPut(id,x)&&ynRef){ynTasYaz(id,x);ynRender()}}
/* Kaydedilemeyen not başka cihazda sonradan değiştiyse ikisi de kalsın: elde kalan ayrı not olur */
function ynAyir(){
  ynTasEs();
  for(const [id,x] of Object.entries(ynTas))if(YN[id]&&ynSon(YN[id])>ynSon(x)){const y=tkNewId();ynTasYaz(y,x);ynTasYaz(id,null);if((ynId||ynOturumda())===id){if(ynId)ynId=y;ynOturum(y)}}
}
/* Kaydedilemeyen notu elde tut */
function ynSakla(id,x){
  ynTasYaz(id,x);ynAyir();ynRender();
  if(id===ynId){ynKirli=true;ynE(T('Kaydedilemedi. Yazdığın burada duruyor; biraz sonra yeniden dene.'))}
}
const ynAyni=(a,b)=>{const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>typeof a[x]==='object'?!!b[x]&&ynAyni(a[x],b[x]):a[x]===b[x])};
function ynStart(uid){
  ynStop();
  ynTasKey='y-tk-not-'+uid;
  ynTas=ynTasOku();
  ynRef=db.collection('users').doc(uid).collection('apps').doc('notlar');
  ynUnsub=ynRef.collection('bolum').onSnapshot({includeMetadataChanges:true},q=>{
    ynPend=q.metadata.hasPendingWrites;
    /* İnternet yokken telefonda kopya da yoksa boş cevap gelir: not yok sanılmasın */
    if(!q.size&&q.metadata.fromCache&&!ynOk){if(!ynCev){ynCev=true;ynRender();ynUzak()}ynSt();return}
    const b=ynBolumler(q),ilk=!ynOk;ynOk=true;ynCev=false;
    if(ilk||!ynAyni(b,ynB)){ynB=b;YN=ynTopla(b);ynAyir();ynRender();ynUzak()}
    ynSt();
  },()=>{ynErr=true;ynSt()});
  ynSt();
}
function ynStop(){
  if(ynUnsub)ynUnsub();
  ynZaman();YN={};ynB={};ynTas={};ynTasDis=false;ynSira={};ynCev=false;ynRef=ynUnsub=ynId=null;ynHam=ynAra='';$('ynQ').value='';ynPend=ynOk=ynErr=ynFail=ynKirli=false;
  ynSt();ynRender();
}
for(const e of ['online','offline'])window.addEventListener(e,()=>{ynSt();ynRender()});

/* ---------- Kontrol listesi ve bağlantılar ---------- */
/* Madde, metnin içinde bir satırdır: "☐ Süt" / "☑ Süt" (dışarıdan yapıştırılan "- [ ] Süt" / "- [x] Süt" de tanınır). Ayrı veri alanı yok. */
const YN_MAD=/^(\s*)([☐☑]\uFE0F?|[-*] \[[ xX]\]) ?(.*)$/;
const ynTamam=k=>/[☑xX]/.test(k);
/* Bağlantı ya da telefon numarası (7+ rakam; hangisi olduğuna ynTel bakar) */
const YN_BAG=/https?:\/\/\S+|www\.\S+|[+\d](?:[ /()-]{0,2}\d){6,}/gi;
/* Aranabilir numara: + ya da 0 ile başlar, 9–15 rakam; IBAN, tarih ve ikişer haneli sayı dizisi numara sanılmasın */
function ynTel(s){
  if(!/^[+0]/.test(s)||/\d{1,2}[/-]\d{2}[/-](19|20)\d{2}(?!\d)|^\d{2} \d{2} (19|20)\d{2} /.test(s)||/^\d{1,2}([ /()-]+\d{1,2})+$/.test(s))return '';
  const t=s.replace(/^(\+[\d ]*)\(0(\d*)\)/,'$1$2').replace(/[^+\d]/g,''),n=t.replace(/\D/g,'').length;
  return n>8&&n<16?t:'';
}
/* Rakam dizisindeki numaralar: [yer, metin, numara]. Başta "1) " gibi sıra sayısı olabilir, iki numara yan yana yazılmış olabilir */
function ynNumaralar(m,once,sonra){
  if(/[\p{L}\d]/u.test(once+sonra))return [];
  const bas=(/^\d{1,3}[ )/-]{1,2}(?=[+0])/.exec(m)||[''])[0].length,g=m.slice(bas),t=/^0/.test(m)?ynTel(m):'';
  if(t)return [[0,m,t]];
  const tek=ynTel(g);if(tek)return [[bas,g,tek]];
  if(!/^[+0]/.test(g))return [];
  let yer=bas;const l=[];
  for(const k of g.split(/ (?=[+0]\d{2})/)){const n=ynTel(k);if(n)l.push([yer,k,n]);yer+=k.length+1}
  return l;
}
/* Satırı parçala: [metin, adres?] */
function ynParca(s){
  const l=[];let i=0;
  const ekle=(yer,m,h)=>{if(yer>i)l.push([s.slice(i,yer)]);l.push([m,h]);i=yer+m.length};
  for(const e of s.matchAll(YN_BAG)){
    let m=e[0];const yer=e.index;
    if(/^[+\d]/.test(m)){for(const [y,k,t] of ynNumaralar(m,s.slice(0,yer).slice(-1),s.slice(yer+m.length).slice(0,1)))ekle(yer+y,k,'tel:'+t);continue}
    /* "ornek.com'dan" eki, cümlenin noktası ve açılmamış parantezin kapanışı adrese girmesin */
    m=m.replace(/['’]\p{L}+[.,;:!?)]*$/u,'');
    let f=m.split(')').length-m.split('(').length,n=m.length;
    for(;n;n--){const c=m[n-1];if(c===')'){if(f--<=0)break}else if(!'.,;:!?"\'’”»>'.includes(c))break}
    m=m.slice(0,n);
    const a=/^www/i.test(m)?'https://'+m:m;if(/^https?:\/\/[^/]*[\p{L}\d]/iu.test(a))ekle(yer,m,a);
  }
  if(i<s.length)l.push([s.slice(i)]);
  return l;
}
/* Okuma görünümü sadece gerektiğinde: notta madde, bağlantı ya da numara var mı? */
const ynZengin=m=>m.split('\n').some(s=>YN_MAD.test(s)||ynParca(s).some(p=>p[1]));
function ynSay(m){const l=m.split('\n').map(s=>YN_MAD.exec(s)).filter(e=>e&&e[3].trim());return [l.filter(e=>ynTamam(e[2])).length,l.length]}
/* İçi yazılmamış maddeler not sayılmaz */
const ynBosMu=(m,b)=>!b.trim()&&m.split('\n').every(s=>{const e=YN_MAD.exec(s);return !(e?e[3]:s).trim()});

/* ---------- Liste ---------- */
/* Ne zaman değişti: bugün saat, bu yıl gün, eskiyse yıl da */
function ynZamanYaz(ms){
  const d=new Date(ms),g=ymd(d);
  return g===today()?String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):tkShort(g)+(g.slice(0,4)===today().slice(0,4)?'':' '+g.slice(0,4));
}
/* Başlık yoksa ilk satır başlık yerine geçer */
function ynOzet(x){
  const l=x.m.split('\n').map(s=>{const e=YN_MAD.exec(s);return e?[e[3].trim(),ynTamam(e[2])?'☑ ':'☐ ']:[s.trim(),'']}).filter(s=>s[0]),yaz=k=>k.map(s=>s[1]+s[0]).join('\n');
  return x.b?[x.b,yaz(l.slice(0,4))]:[l.length?l[0][0]:'',yaz(l.slice(1,5))];
}
function ynKart([id,x]){
  const [b,m]=ynOzet(x),[tam,top]=ynSay(x.m);
  return `<button type="button" class="ynk" data-yn="${esc(id)}"${x.c?` style="--c:${TK_COL[x.c-1]}"`:''}><b>${esc(b.slice(0,YN_BMAX))}</b>${m?`<span>${esc(m.slice(0,400))}</span>`:''}${ynTas[id]?`<small class="ynh">${T('Kaydedilemedi · dokun, yeniden dene')}</small>`:`<small class="mute">${top?`${T`${tam}/${top} tamam`} · `:''}${esc(ynZamanYaz(ynSon(x)))}</small>`}</button>`;
}
function ynRender(){
  if(typeof homeToday==='function')homeToday();
  if(!$('yn').classList.contains('on')||location.hash!=='#notlar')return;
  const hep=Object.entries(Object.assign({},YN,ynTas)).sort((a,b)=>ynSon(b[1])-ynSon(a[1])||trCmp(a[0],b[0])),q=araKucuk(ynAra.trim());
  const l=q?hep.filter(([,x])=>araKucuk((x.b||'')+'\n'+x.m).includes(q)):hep;
  $('ynBos').hidden=!ynOk||!!hep.length;$('ynDolu').hidden=!hep.length;$('ynCevM').hidden=!ynCev||navigator.onLine;
  const s=l.filter(([,x])=>x.p),d=l.filter(([,x])=>!x.p);
  $('ynL').innerHTML=(s.length?`<h3 class="sh">${T('Sabitlenenler')}</h3>${s.map(ynKart).join('')}${d.length?`<h3 class="sh">${T('Diğerleri')}</h3>`:''}`:'')+d.map(ynKart).join('')||`<p class="mute ynyok">${T('Bu aramaya uyan not yok.')}</p>`;
}
$('ynQ').addEventListener('input',()=>{ynAra=$('ynQ').value;ynRender()});
$('ynL').addEventListener('click',e=>{const b=e.target.closest('[data-yn]');if(b){ynId=b.dataset.yn;location.hash='notyaz'}});
for(const id of ['ynAdd','ynIlk'])$(id).addEventListener('click',()=>{ynId=null;location.hash='notyaz'});

/* ---------- Not yazma: kaydet düğmesi yok, yazdıkça kaydedilir ---------- */
/* ynOku: not okuma görünümünde (maddeler işaretlenir, bağlantılar açılır); yazı kutusu gizlidir ama metin hep oradadır */
let ynOku=false;
function ynArac(){
  $('ynM').hidden=ynOku;$('ynO').hidden=!ynOku;$('ynLi').hidden=ynOku;
  $('ynMod').hidden=!ynOku&&!ynZengin($('ynM').value);$('ynMod').textContent=ynOku?T('Düzenle'):T('Bitti');
}
function ynGoster(oku){
  ynOku=oku;if(oku)$('ynM').blur();ynArac();ynSecim(); /* gizlenen kutu her tarayıcıda odağını kendiliğinden bırakmaz */
  if(!oku){$('ynO').textContent='';ynBoy();return}
  $('ynO').innerHTML=$('ynM').value.split('\n').map((s,i)=>{
    const e=YN_MAD.exec(s),m=ynParca(e?e[3]:s).map(([y,h])=>h?`<a href="${esc(h)}"${h.startsWith('tel:')?'':' target="_blank" rel="noopener noreferrer"'}>${esc(y)}</a>`:esc(y)).join('');
    return `<div class="${e?'ynmd':'ynsa'}" data-yns="${i}">${e?`<button type="button" role="checkbox" aria-checked="${ynTamam(e[2])}" aria-label="${esc(e[3].trim()||T('Boş madde'))}"></button><span>${m}</span>`:m}</div>`;
  }).join('');
}
/* Yazı kutusuna geç; imleç dokunulan satırın sonunda */
function ynYaz(satir){
  const t=$('ynM'),l=t.value.split('\n');ynGoster(false);
  const p=satir===undefined?t.value.length:l.slice(0,satir+1).join('\n').length;
  t.focus();t.setSelectionRange(p,p);
}
function ynIsaretle(satir){
  const t=$('ynM'),l=t.value.split('\n'),e=YN_MAD.exec(l[satir]);if(!e)return;
  const k=ynTamam(e[2]),yeni=e[2].replace(k?/[☑xX]/:/☐|\[ \]/,k?(/☑/.test(e[2])?'☐':' '):/☐/.test(e[2])?'☑':'[x]');
  l[satir]=e[1]+yeni+l[satir].slice(e[1].length+e[2].length);t.value=l.join('\n');
  $('ynO').querySelector(`[data-yns="${satir}"] button`).setAttribute('aria-checked',String(!k));
  ynDegisti();
}
/* Kutudaki [bas, son) aralığını değiştir; not sınırını aşacaksa dokunma */
function ynKoy(yeni,bas,son){
  const t=$('ynM');if(t.value.length-(son-bas)+yeni.length>YN_MMAX){ynE(T`Not en fazla ${YN_MMAX} karakter olabilir.`);return false}
  t.setRangeText(yeni,bas,son,'end');return true;
}
/* Seçili satırları madde yap; hepsi zaten maddeyse düz yazıya çevir */
function ynListe(){
  const t=$('ynM'),v=t.value,bas=t.selectionStart?v.lastIndexOf('\n',t.selectionStart-1)+1:0,z=v.indexOf('\n',t.selectionEnd),son=z<0?v.length:z;
  const l=v.slice(bas,son).split('\n'),dolu=l.filter(s=>s.trim()),hepsi=dolu.length>0&&dolu.every(s=>YN_MAD.test(s));
  const y=l.map(s=>hepsi?s.replace(YN_MAD,'$1$3'):YN_MAD.test(s)||!s.trim()&&l.length>1?s:'☐ '+s.replace(/^\s*[-*•] /,'')).join('\n');
  t.focus();if(ynKoy(y,bas,son)){ynE('');ynBoy();ynArac();ynDegisti()}
}
/* Maddenin sonunda satır açınca yeni madde gelir; boş maddede satır açmak listeyi bitirir */
function ynSatir(){
  const t=$('ynM'),p=t.selectionStart,v=t.value;if(p!==t.selectionEnd||v[p-1]!=='\n')return;
  const bas=v.lastIndexOf('\n',p-2)+1,e=p>1&&YN_MAD.exec(v.slice(bas,p-1));if(!e)return;
  if(!e[3].trim()&&(p===v.length||v[p]==='\n'))ynKoy('',bas,p);
  else ynKoy(e[1]+(/[☐☑]/.test(e[2])?'☐ ':e[2][0]+' [ ] '),p,p);
}
/* Seçimin ilk satırı kutunun kaç px altında? Kutunun eşi çizilip ölçülür (yazı kutusu bunu söylemiyor) */
function ynSecY(t){
  const e=document.createElement('div'),s=document.createElement('span'),c=getComputedStyle(t);
  e.style.cssText=`position:absolute;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;width:${t.clientWidth}px;font:${c.font};line-height:${c.lineHeight}`;
  e.textContent=t.value.slice(0,t.selectionStart);s.textContent=t.value.slice(t.selectionStart).split(/\s/)[0]||'.';e.append(s);
  t.parentNode.append(e);const y=s.offsetTop;e.remove();return y;
}
/* Telefonun Kes/Kopyala çubuğu seçimin üstünde 60 px kadar yer kaplar; seçim araç satırına bundan yakınsa satır aşağı iner (.ynsec, notlar.css) */
function ynSecim(){
  const t=$('ynM'),f=$('ynF'),a=f.querySelector('.ynar'),v=window.visualViewport,ust=t.getBoundingClientRect().top,boy=f.classList.contains('ynsec')?parseFloat(f.style.getPropertyValue('--ynar')):a.offsetHeight;
  const sec=!ynOku&&document.activeElement===t&&t.selectionStart!==t.selectionEnd&&ust+ynSecY(t)-Math.max(ust,boy)<64;
  if(sec!==f.classList.contains('ynsec')){if(sec)f.style.setProperty('--ynar',a.offsetHeight+'px');f.classList.toggle('ynsec',sec)}
  if(!sec||!v)return;
  a.style.bottom='0';f.style.setProperty('--klv',Math.max(0,Math.round(a.getBoundingClientRect().bottom-v.offsetTop-v.height))+'px');a.style.bottom='';
}
function ynBoy(){const t=$('ynM');if(t.scrollHeight>t.clientHeight)t.style.height=t.scrollHeight+2+'px'}
function ynDoldur(ac){
  const x=ynTas[ynId]||YN[ynId];
  ynHam=x?JSON.stringify(x):'';ynRenk=x&&x.c||0;ynSabit=x&&x.p||0;
  $('ynB').value=x&&x.b||'';$('ynM').value=x?x.m:'';$('ynM').style.height='';
  ynFormUI();ynGoster(ac?ynZengin($('ynM').value):ynOku);
}
function ynFormUI(){
  const x=YN[ynId];
  $('ynFT').textContent=x?T`Son değişiklik: ${ynZamanYaz(ynSon(x))}`:T('Yazdıkça kaydedilir.');
  $('ynPin').setAttribute('aria-pressed',ynSabit?'true':'false');
  $('ynC').innerHTML=[0,1,2,3,4,5,6].map(i=>`<button type="button" data-ync="${i}" class="${i===ynRenk?'on':''}" ${i?`style="--c:${TK_COL[i-1]}" `:''}aria-label="${i?TK_COLN[i-1]:T('Renksiz')}" aria-pressed="${i===ynRenk}"></button>`).join('');
  const r=$('ynRe');r.setAttribute('aria-label',T('Renk')+': '+(ynRenk?TK_COLN[ynRenk-1]:T('Renksiz')));
  if(ynRenk)r.style.setProperty('--c',TK_COL[ynRenk-1]);else r.style.removeProperty('--c');
}
/* Renk satırı araç satırının altında açılır, renk seçilince kapanır */
function ynRenkAc(ac){$('ynC').hidden=!ac;$('ynRe').setAttribute('aria-expanded',String(ac))}
/* Başka uygulamaya geçince telefon Y'yi kapatıp dönüşte sayfayı yeniden yükleyebilir: açık not boş sayfaya dönmesin */
function ynOturum(id){try{if(id)sessionStorage.setItem('y-yn',id);else sessionStorage.removeItem('y-yn')}catch(e){/* kapalı */}}
const ynOturumda=()=>{try{return sessionStorage.getItem('y-yn')}catch(e){return null}};
/* Başka uygulamadan "Paylaş → Y" ile gelen metin (manifest share_target) yeni not olur. Adresten hemen silinir; not açılana kadar
   oturumda durur (giriş yapılırken ya da veri beklenirken sayfa yenilenirse kaybolmasın). */
let ynGelen=null;
const YN_GKEY='y-gelen';
{
  const p=new URLSearchParams(location.search),al=k=>(p.get(k)||'').trim(),b=al('pb'),t=al('pm'),u=al('pu');
  if(['pb','pm','pu'].some(k=>p.has(k)))history.replaceState(null,'',location.pathname+'#notyaz');
  if(!b&&!t&&!u){try{ynGelen=JSON.parse(sessionStorage.getItem(YN_GKEY))}catch(e){/* kapalı */}}
  else ynGelen={b:b===t?'':b.slice(0,YN_BMAX),m:(u&&!t.includes(u)?t+(t&&'\n')+u:t).slice(0,YN_MMAX)};
  if(ynGelen)try{sessionStorage.setItem(YN_GKEY,JSON.stringify(ynGelen))}catch(e){/* kapalı */}
}
function ynAc(){
  $('ynF').hidden=!ynHazir();ynE('');ynRenkAc(false);if(!ynHazir())return;
  ynTasEs();
  const g=!ynId&&ynGelen; /* listeden başka nota dokunulduysa o açılır, gelen bir sonraki yeni notta */
  if(g){ynId=tkNewId();ynGelen=null;try{sessionStorage.removeItem(YN_GKEY)}catch(e){/* kapalı */}}
  if(!ynId)ynId=ynOturumda();
  if(!ynId||!YN[ynId]&&!ynTas[ynId])ynId=tkNewId();
  ynOturum(ynId);
  ynKirli=!!ynTas[ynId];ynDoldur(true);ynSt();
  if(g){$('ynB').value=g.b;$('ynM').value=g.m;ynGoster(ynZengin(g.m));ynDegisti();return}
  if(!ynHam)setTimeout(()=>{if(location.hash==='#notyaz'&&!$('ynF').contains(document.activeElement))$('ynM').focus()},50);
}
const ynE=s=>{$('ynE').textContent=s};
/* Başka cihazdan gelen değişiklik: açık notta kaydedilmemiş yazı yoksa yenisi gösterilir, varsa yazılan ayrı not olur (ikisi de kalır) */
function ynUzak(){
  if(location.hash!=='#notyaz'||!$('yn').classList.contains('on'))return;
  if($('ynF').hidden){ynAc();return}
  if(!ynId)return;
  const x=YN[ynId],v=x?JSON.stringify(x):'';if(v===ynHam)return;
  if(ynKirli){
    if(x&&ynHam&&ynSon(x)>ynSon(JSON.parse(ynHam))){ynId=tkNewId();ynOturum(ynId);ynHam='';ynE(T('Bu not başka bir cihazda da değişti. Yazdığın ayrı bir not olarak kaydedilecek.'))}
    return;
  }
  /* Yazma reddedilince önce eski hal geri gelir: ekrandaki yazı silinmesin (ardından ynSakla çalışır) */
  if(!x){ynHam='';ynE(T('Bu not başka bir cihazda silinmiş. Yazmaya devam edersen yeniden kaydedilir.'))}
  else if(ynHam&&ynSon(x)<ynSon(JSON.parse(ynHam)))return;
  else ynDoldur();
}
/* Kaydedilmiş notu sil; sadece telefonda duran (kaydedilemeyen) not için yazma gerekmez */
function ynCikar(id){if(YN[id])ynPut(id,null);else{ynSira[id]=(ynSira[id]||0)+1;ynTasYaz(id,null)}}
function ynZaman(){clearTimeout(ynT1);clearTimeout(ynT2);ynT1=ynT2=null}
/* 3 saniye durunca, hiç durmadan yazılıyorsa 15 saniyede bir kaydedilir; ekrandan ya da uygulamadan çıkınca hemen */
function ynDegisti(){
  ynKirli=true;ynSt();
  clearTimeout(ynT1);ynT1=setTimeout(ynKaydet,3000);if(!ynT2)ynT2=setTimeout(ynKaydet,15000);
}
function ynFormdan(){
  if(ynBosMu($('ynM').value,$('ynB').value))return null;
  const x=YN[ynId],o={m:$('ynM').value,b:$('ynB').value,t:x?x.t:Date.now(),c:ynRenk,p:ynSabit};
  if(x)o.s=Math.max(Date.now(),ynSon(x)+1);
  return ynClean(o);
}
const ynAyniNot=(x,y)=>x.m===y.m&&x.b===y.b&&x.c===y.c&&x.p===y.p;
/* true: kaydedilecek bir şey kalmadı. Boş not kaydedilmez (ekrandan çıkınca silinir, ynBirak). */
function ynKaydet(){
  ynZaman();
  if(!ynKirli||!ynRef||!ynHazir()||!ynId)return true;
  const y=ynFormdan(),x=YN[ynId];
  if(!y){ynKirli=false;ynSt();return true}
  if(!ynTas[ynId]&&x&&ynAyniNot(x,y)){ynKirli=false;ynSt();return true}
  ynKirli=false;
  if(!ynPut(ynId,y)){ynKirli=true;ynTasYaz(ynId,y);ynE(T('Notlar için ayrılan yer doldu. Eski notlardan birini silip tekrar dene.'));ynSt();return false}
  ynE('');ynHam=JSON.stringify(y);$('ynFT').textContent=T`Son değişiklik: ${ynZamanYaz(ynSon(y))}`;
  return true;
}
/* Not ekranından çıkınca */
function ynBirak(){
  if(!ynId||!ynRef||!ynHazir()){ynId=null;return}
  const id=ynId,x=ynTas[id]||YN[id],h=ynHam&&JSON.parse(ynHam),ayni=h&&h.m===$('ynM').value&&(h.b||'')===$('ynB').value,bos=ynBosMu($('ynM').value,$('ynB').value);
  if(bos&&x&&!ayni){ynZaman();ynKirli=false;ynCikar(id);undoBar(T('Boş kalan not silindi'),()=>ynGeri(id,x))}
  else if(!bos)ynKaydet();
  ynKirli=false;ynId=null;ynSt();ynRender();
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#notyaz'){ynOturum(null);if(ynId)ynBirak()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ynKaydet()});
window.addEventListener('pagehide',ynKaydet);
$('ynF').addEventListener('submit',e=>{e.preventDefault();if(ynOku)ynYaz();else $('ynM').focus()});
$('ynB').addEventListener('input',ynDegisti);
$('ynM').addEventListener('input',e=>{if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'||e.data==='\n')ynSatir();ynBoy();ynArac();ynDegisti()});
$('ynLi').parentNode.addEventListener('mousedown',e=>e.preventDefault()); /* araç satırı: yazı kutusu odağını, klavye de yerini korusun */
$('ynLi').addEventListener('click',ynListe);
$('ynMod').addEventListener('click',()=>{if(ynOku)ynYaz();else{ynKaydet();ynGoster(true)}});
$('ynO').addEventListener('click',e=>{
  const s=e.target.closest('[data-yns]');if(e.target.closest('a')||!getSelection().isCollapsed)return;
  if(s&&s.classList.contains('ynmd'))ynIsaretle(+s.dataset.yns);else ynYaz(s?+s.dataset.yns:undefined);
});
$('ynRe').addEventListener('click',()=>ynRenkAc($('ynC').hidden));
document.addEventListener('selectionchange',ynSecim);
for(const e of ['select','focus','blur'])$('ynM').addEventListener(e,ynSecim);
if(window.visualViewport)for(const e of ['resize','scroll'])visualViewport.addEventListener(e,()=>{if($('ynF').classList.contains('ynsec'))ynSecim()});
$('ynC').addEventListener('click',e=>{
  const b=e.target.closest('[data-ync]');if(!b)return;
  const odak=b===document.activeElement; /* klavyeyle seçildiyse odak kaybolmasın */
  ynRenk=+b.dataset.ync;ynKirli=true;ynKaydet();ynFormUI();ynRenkAc(false);if(odak)$('ynRe').focus();
});
$('ynPin').addEventListener('click',()=>{if(!ynHazir()||!ynId)return;ynSabit=ynSabit?0:1;ynKirli=true;ynKaydet();ynFormUI()});
$('ynSil').addEventListener('click',()=>{
  if(ynBitti)return;ynBitti=true; /* ikinci dokunuş iki ekran geri götürmesin */
  /* Değişmemiş not kendi tarihiyle saklanır: geri alınınca "şimdi değişti" görünüp listenin başına geçmesin */
  const id=ynId,k=ynHazir()&&id&&(ynTas[id]||YN[id]),y=ynHazir()&&id&&ynFormdan(),x=y&&!(k&&ynAyniNot(k,y))?y:k;
  ynZaman();ynKirli=false;ynId=null;
  if(x){ynCikar(id);window.addEventListener('hashchange',()=>undoBar(T('Not silindi'),()=>ynGeri(id,x)),{once:true})}
  navDone('notlar');
});
$('ynPay').addEventListener('click',async()=>{
  const b=$('ynB').value.trim(),m=$('ynM').value.trim(),text=[b,m].filter(Boolean).join('\n\n');
  if(!text){ynE(T('Paylaşmak için önce bir şey yaz.'));return}
  ynE('');
  try{
    if(navigator.share)await navigator.share(b?{title:b,text}:{text});
    else{await navigator.clipboard.writeText(text);$('ynFT').textContent=T('Not kopyalandı.')}
  }catch(x){if(!x||x.name!=='AbortError')ynE(T('Paylaşılamadı. Metni seçip kopyalayabilirsin.'))}
});

/* ---------- Kayıt ---------- */
SUBS.push({screen:'yn',views:YN_VIEWS,
  open(h){
    const ana=h==='notlar';ynBitti=false;
    $('ynBack').href=ana?'#ana':'#notlar';$('ynBack').setAttribute('aria-label',ana?T('Ana menü'):T('Notlara dön'));
    $('ynH').textContent=ana?T('Y Notlar'):T('Not');
    $('ynAdd').hidden=!ana;for(const id of ['ynPin','ynPay','ynSil'])$(id).hidden=ana;
    if(ana)ynRender();else ynAc();
  },
  bos:()=>ynOk&&!Object.keys(YN).length&&!Object.keys(ynTas).length,
  start(uid){ynStart(uid)},
  stop(){ynStop()},
  kalan(){
    ynAyir();ynRender(); /* başka sekmede kaydedilemeyen de silinecek: sayılsın, listede de görünsün */
    const n=Object.keys(ynTas).length;
    return n?T`${n} not kaydedilemedi, çıkarsan silinir. Y Notlar'da açıp yeniden dene ya da yine de çıkmak için tekrar dokun.`:'';
  },
  day(){ynRender()}
});
