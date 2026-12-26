/* Arayüz dili. Türkçe metin kodda durur ve anahtardır; diğer diller js/dil/<dil>.js sözlüğünden gelir, sözlükte olmayan metin Türkçe kalır.
   Kodda: T('Kaydet'), T`Son ${n} gün` (anahtar "Son {0} gün"). index.html'deki yazılar açılışta dilSayfa() ile çevrilir; içinde <b> gibi etiket
   olan cümleye data-t konur (anahtar içindeki HTML'dir). Kullanıcının yazdığı hiçbir şey T'den geçmez.
   Aynı Türkçe metin iki anlama geliyorsa sona ¦bağlam eklenir, index.html'de data-b: T('Notlar¦ders') → "Grades".
   Seçim cihaza özel: localStorage 'y-dil'; yoksa telefonun dili. Dil değişince sayfa yeniden yüklenir.
   <head>'de yüklenir: sözlük diğer betiklerden önce hazır olur. */
const DILLER={tr:'Türkçe',en:'English',de:'Deutsch',bs:'Bosanski'};
/* Çevirisi biten, herkese açık diller. Diğerleri sadece 'y-dil' elle yazılırsa açılır (deneme). */
const DIL_ACIK=['tr'];
const DIL=(()=>{
  try{const d=localStorage.getItem('y-dil');if(d&&DILLER[d])return d}catch(e){/* kapalı */}
  /* Türkçe, Almanca ve Bosna-Sırp-Hırvat dilleri dışındaki herkese İngilizce */
  const d=String(navigator.language||'').slice(0,2).toLowerCase(),x={tr:'tr',de:'de',bs:'bs',hr:'bs',sr:'bs',sh:'bs'}[d]||'en';
  return DIL_ACIK.includes(x)?x:'tr';
})();
/* Tarih ve sayı biçimi. Telefonda Boşnakça biçim yoksa Latin harfli Sırpça (ay adları aynı) */
const YEREL={tr:'tr-TR',en:'en-GB',de:'de-DE',bs:['bs-BA','sr-Latn-BA']}[DIL];
document.documentElement.lang=DIL;
let SOZ={};
function dilYukle(o){SOZ=o}
if(DIL!=='tr')document.write('<script src="js/dil/'+DIL+'.js"></script>');
function T(s,...a){
  const k=typeof s==='string'?s:s.reduce((x,y,i)=>x+'{'+(i-1)+'}'+y);
  const c=Object.prototype.hasOwnProperty.call(SOZ,k)?SOZ[k]:k.replace(/¦.*$/,'');
  return a.length?c.replace(/\{(\d)\}/g,(m,i)=>i in a?a[i]:m):c;
}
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
  if(!DILLER[d]||d===DIL)return;
  try{localStorage.setItem('y-dil',d)}catch(e){return}
  location.reload();
}
function dilSayfa(){if(DIL!=='tr')dilGez(document.body,T)}
