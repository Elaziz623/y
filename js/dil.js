/* Arayüz dili. Türkçe metin kodda durur ve anahtardır; diğer diller js/dil/<dil>.js sözlüğünden gelir, sözlükte olmayan metin Türkçe kalır.
   Kodda: T('Kaydet'), T`Son ${n} gün` (anahtar "Son {0} gün"). index.html'deki yazılar açılışta dilSayfa() ile çevrilir; içinde <b> gibi etiket
   olan cümleye data-t konur (anahtar içindeki HTML'dir). Kullanıcının yazdığı hiçbir şey T'den geçmez.
   Aynı Türkçe metin iki anlama geliyorsa sona ¦bağlam eklenir, index.html'de data-b: T('Notlar¦ders') → "Grades".
   Seçim cihaza özel: localStorage 'y-dil'; ilk açılışta telefonun dili. Dil değişince sayfa yeniden yüklenir.
   <head>'de yüklenir: sözlük diğer betiklerden önce hazır olur. */
const DILLER={tr:'Türkçe',en:'English',de:'Deutsch',bs:'Bosanski'};
/* Çevirisi biten, herkese açık diller. Diğerleri sadece 'y-dil' elle yazılırsa açılır (deneme). */
<<<<<<< HEAD
const DIL_ACIK=['tr','en','de','bs'];
=======
const DIL_ACIK=['tr'];
/* Sadece listedeki kodlardan biri döner; kayıttaki yazının kendisi adrese ya da sayfaya girmez */
const dilKod=x=>Object.keys(DILLER).find(d=>d===x);
>>>>>>> claude/project-thread-605t4p
const DIL=(()=>{
  try{const d=dilKod(localStorage.getItem('y-dil'));if(d)return d}catch(e){/* kapalı */}
  /* Türkçe, Almanca ve Bosna-Sırp-Hırvat dilleri dışındaki herkese İngilizce */
  const d=String(navigator.language||'').slice(0,2).toLowerCase(),x={tr:'tr',de:'de',bs:'bs',hr:'bs',sr:'bs',sh:'bs'}[d]||'en';
  /* Diller açılmadan önce Y'yi kullanmış cihaz (kullanım sayacı var) Türkçe kalır. İlk karar yazılır: sonraki açılışta sayaç yeni kullanıcıda da olur */
  let s=DIL_ACIK.includes(x)?x:'tr';
  try{if(localStorage.getItem('y-kullanim'))s='tr';localStorage.setItem('y-dil',s)}catch(e){/* kapalı */}
  return s;
})();
/* Tarih ve sayı biçimi. Boşnakça: Chrome'da bs-BA'nın ay ve gün adları yok ("2026 M12" yazar); sr-Latn-BA aynı adları verir */
const YEREL={tr:'tr-TR',en:'en-GB',de:'de-DE',bs:'sr-Latn-BA'}[DIL];
document.documentElement.lang=DIL;
let SOZ={};
function dilYukle(o){SOZ=o}
if(DIL!=='tr')document.write('<script src="js/dil/'+DIL+'.js"></script>');
function T(s,...a){
  const k=typeof s==='string'?s:s.reduce((x,y,i)=>x+'{'+(i-1)+'}'+y);
  const c=Object.prototype.hasOwnProperty.call(SOZ,k)?SOZ[k]:k.replace(/¦.*$/,'');
  return a.length?c.replace(/\{(\d)(\/[^}]*)?\}/g,(m,i,b)=>b?dilCogul(a[i],b.slice(1).split('/')):i in a?a[i]:m):c;
}
/* Sözlükte {0/event/events}: 0. değişkenin sayısına uyan kelime (Boşnakça üç biçim: 1, 2–4, 5+). Sayının kendisi ayrıca {0} ile yazılır. */
function dilCogul(v,b){
  const n=Math.abs(Number(v)),o=n%10,y=n%100;
  if(DIL!=='bs')return n===1?b[0]:b[1];
  return b[o===1&&y!==11?0:o>=2&&o<=4&&!(y>=12&&y<=14)?1:2];
}
/* Sıra sayısı: "2." ya da İngilizcede "2nd" */
const sira=n=>DIL!=='en'?n+'.':n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th');
/* Sayfadaki sabit yazıları gezer: f(anahtar) çevirinin kendisini döner */
const DIL_OZ=['placeholder','aria-label','title','alt','label'],DIL_HARF=/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/;
function dilGez(kok,f){
  const duz=s=>s.replace(/\s+/g,' ').trim();
  for(const e of kok.querySelectorAll('*'))for(const o of DIL_OZ){const v=e.getAttribute(o);if(v&&DIL_HARF.test(v))e.setAttribute(o,f(v))}
  for(const e of kok.querySelectorAll('[data-t]'))e.innerHTML=f(duz(e.innerHTML));
  const w=document.createTreeWalker(kok,NodeFilter.SHOW_TEXT),l=[];
  while(w.nextNode())l.push(w.currentNode);
  for(const n of l){
    const s=duz(n.data);
    if(!DIL_HARF.test(s)||n.parentElement.closest('script,style,[data-t]'))continue;
    const b=n.parentElement.dataset.b;
    n.data=n.data.replace(/^(\s*)[\s\S]*?(\s*)$/,(m,x,y)=>x+f(b?s+'¦'+b:s)+y);
  }
}
/* Seçim yazılır, sayfa yeni sözlükle baştan açılır */
function dilSec(d){
  if(!dilKod(d)||d===DIL)return;
  try{localStorage.setItem('y-dil',d)}catch(e){return}
  location.reload();
}
function dilSayfa(){if(DIL!=='tr')dilGez(document.body,T)}
/* gizlilik.html: <script src="js/dil.js" data-sayfa>. Ana sayfayı js/core.js çevirir */
if('sayfa' in document.currentScript.dataset)document.addEventListener('DOMContentLoaded',()=>{dilSayfa();document.title=T(document.title)});
