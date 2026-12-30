'use strict';
/* Küçük hareketler: listeye eklenen satır yerine kayarak gelir, silinen silinirken kalanlar boşluğu kapatır, işaret belirginleşir,
   açılan bölüm yumuşakça belirir. Ekran (uygulama, sekme) geçişi core.js gecis'tedir.
   Uygulamaların bunu bilmesi gerekmez: dokunuşta, uygulama kendi işini yapmadan önce, açık görünümdeki parçaların yeri not edilir. Uygulama
   listeyi innerHTML ile yeniden çizince eski ve yeni yerler karşılaştırılır, parça eski yerinden yenisine kaydırılır. Sadece görüntüdür:
   veri, odak ve dokunma beklemez. Yeni uygulama satırının sınıfını HR_SATIR'a, işaret düğmesini HR_ISARET'e ekler. */
const HR_SATIR='.anr,.anlr,.alr,.alar,.dro,.drr,.drs,.drk,.btt1,.btlst .btr,.ynk,.tkev,.fe,.card.ex,.wl li';
const HR_ISARET='.anck,.alc,.drok,.st>button';
/* Bunlara dokununca başka bir gün, ay ya da süzgeç açılır: liste değişmez, yenisi gelir. Kaydırmak yanlış olur */
const HR_BASKA='nav,summary,.drgun,.days,.tkg,.hg,.tkm,.btm,.fdate,.drh,.gz,.ftoday,.fweek,.btk,#btKX,.tkcols';
/* Yerinden oynatılmayan: ekrana sabit olanlar */
const HR_SABIT='.restt,.foview,.tkmapw,.hrg';
const HR_MS=220,HR_EGRI='cubic-bezier(.2,.8,.2,1)';
/* Telefonda "animasyonları azalt" açıksa ya da tarayıcı eskiyse hiçbiri yok */
const hareketVar=()=>!!Element.prototype.animate&&!!window.MutationObserver&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
const hrSaat=()=>document.timeline?document.timeline.currentTime:performance.now();
let hr=null,hrAn=[]; /* hr: dokunuş anının kaydı, hrAn: süren hareketler */

function hrOynat(e,kare,ek){
  const a=e.animate(kare,Object.assign({duration:HR_MS,easing:HR_EGRI,fill:'backwards',id:'gecis'},ek));
  /* Ekran bu arada bir daha çizildiyse hareket kaldığı yerden sürer */
  if(hr&&hr.sur)a.currentTime=hr.sur;
  hrAn.push(a);return a;
}
/* Parçanın değişmeyen adı: kimliği, satırsa kaydı (ilk data-*), değilse türü ve başlığı. Başlıktan başka yazı ada girmez: içindeki sayı değişince
   aynı parça yeni gelmiş sanılırdı */
function hrAd(e,satir){
  if(e.id)return '#'+e.id;
  const tur=e.tagName+'.'+(e.classList[0]||'');
  if(satir){const v=[e,...e.querySelectorAll('[class]')].find(x=>Object.values(x.dataset).some(Boolean));return tur+(v?JSON.stringify(v.dataset):e.textContent.slice(0,80))}
  const b=[...e.querySelectorAll('h2,h3,h4')].find(h=>!h.closest(HR_SATIR)),t=b&&b.firstChild;
  return tur+(b?(t&&t.nodeType===3?t.data:b.textContent).slice(0,60):'');
}
/* Görünümdeki parçalar: ad → {öğe, yeri, satır mı, içinde satır var mı, üst parçanın adı}. Satır olmayan parçanın sadece içinde satır varsa içine bakılır.
   once: değişmeden önceki ölçü. Yeniden çizilmeyen parça adını oradan alır, içindeki yazı ne olursa olsun aynı parçadır */
function hrOlc(v,once){
  const m=new Map(),say={},eski=new Map(),dolu=new Set();
  if(v.querySelectorAll(HR_SATIR).length>200)return null;
  if(once)for(const [a,x] of once)if(!x.satir&&v.contains(x.e)){eski.set(x.e,a);dolu.add(a)}
  const gez=(k,ust)=>{for(const e of k.children){
    if(e.matches(HR_SABIT))continue;
    const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
    const satir=e.matches(HR_SATIR),kap=!satir&&!!e.querySelector(HR_SATIR);
    let ad=eski.get(e);
    if(!ad){const a=hrAd(e,satir);do ad=a+'~'+(say[a]=(say[a]||0)+1);while(dolu.has(ad))}
    m.set(ad,{e,r,satir,kap,ust});
    if(kap)gez(e,ad);
  }};
  gez(v,'');return m;
}
function hrBirak(){if(hr)hr.goz.disconnect();hr=null}
function hrBak(e){
  hrBirak();
  /* Uygulama dokunuşu işlerken listede sadece kendi satırları olsun */
  for(const g of document.querySelectorAll('.hrg'))g.remove();
  /* Uygulama dokunuşla bir bölümü açıp ona kaydırabilir: süren açılma, kapanma biter, boylar kesinleşir */
  if(!(e.target.closest&&e.target.closest('summary')))for(const d of document.querySelectorAll('.hrk'))if(d.hrBit)d.hrBit();
  const v=document.querySelector('.screen.on .view.on'),t=e.target;
  if(!v||!t.closest||!hareketVar()||t.closest(HR_BASKA)||/^v-(notyaz|kwcalis)$/.test(v.id))return;
  const once=hrOlc(v);if(!once)return;
  const i=v.contains(t)&&t.closest(HR_ISARET);
  hr={v,h:location.hash,t:hrSaat(),bas:0,kayma:window.scrollY,once,isaret:i&&{ad:JSON.stringify(i.dataset),on:i.getAttribute('aria-pressed'),html:i.outerHTML},goz:new MutationObserver(hrCiz)};
  hr.goz.observe(v,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']});
}
/* Uygulama ekranı değiştirdi (dokunuşun hemen ardından, ekrana daha hiçbir şey çizilmeden çalışır) */
function hrCiz(kayit){
  const s=hr;if(!s||kayit.every(k=>[...k.addedNodes,...k.removedNodes].some(hrGolgeMi)))return; /* biten görüntünün kaldırılması ekranı değiştirmez */
  if(location.hash!==s.h||!s.v.classList.contains('on')||hrSaat()-(s.bas||s.t)>(s.bas?400:700)||s.bas&&Math.abs(window.scrollY-s.y)>1){hrBirak();return}
  s.sur=s.bas?Math.max(0,...hrAn.map(a=>a.currentTime||0)):0;
  for(const a of hrAn)a.cancel();
  hrAn=[];
  for(const g of s.v.querySelectorAll('.hrg'))g.remove();
  const yeni=hrOlc(s.v,s.once);if(!yeni){hrBirak();return}
  const H=window.innerHeight,gorunur=r=>r.bottom>-40&&r.top<H+40;
  const giden=[...s.once].filter(([a,x])=>x.satir&&!yeni.has(a)),gelen=[...yeni].filter(([a])=>!s.once.has(a)),gs=gelen.filter(([,x])=>x.satir).length;
  const isaret=s.isaret&&[...s.v.querySelectorAll(HR_ISARET)].find(x=>JSON.stringify(x.dataset)===s.isaret.ad);
  /* Çok satır birden değiştiyse ya da hiçbiri kalmadıysa liste değişmiş değil, başka bir liste gelmiştir */
  const kalan=[...yeni].some(([a,x])=>x.satir&&s.once.has(a));
  /* Yeni ya da silinen parça yok, uygulama sayfayı kaydırdıysa (formda hatalı kutuya gitme) parçalar oynamaz: yoksa başlıktan kopup ardından gelirlerdi */
  const kaydi=window.scrollY!==s.kayma&&!s.isaret&&!giden.length&&!gelen.length;
  if(!kaydi&&giden.length+gs<=4&&(kalan||!giden.length||!gs)){
    if(hrTasi(s,yeni,gelen,giden,isaret,gorunur,H))hrBasla(s);
  }
  if(isaret){
    const on=isaret.getAttribute('aria-pressed')==='true';
    if(on?s.isaret.on!=='true':s.isaret.on!=='true'&&isaret.outerHTML!==s.isaret.html){hrIsaret(isaret);hrBasla(s)}
  }
  s.goz.takeRecords(); /* kendi eklediklerimiz yeni bir değişiklik sayılmasın */
}
const hrGolgeMi=n=>!!n.classList&&n.classList.contains('hrg');
const hrBasla=s=>{if(!s.bas){s.bas=hrSaat();s.y=window.scrollY}};
/* Aşağıdan gelen çubuk. CSS animasyonu olsaydı sekmeye her dönüşte yeniden başlardı */
const hrAlttan=e=>{if(hareketVar())e.animate([{transform:'translateY(20px)',opacity:0},{transform:'none',opacity:1}],{duration:HR_MS,easing:HR_EGRI,id:'gecis'})};
const hrIsaret=e=>hrOynat(e,[{transform:'scale(.6)'},{transform:'scale(1.15)',offset:.6},{transform:'none'}]);
function hrTasi(s,yeni,gelen,giden,isaret,gorunur,H){
  let n=0;const kay=new Map();
  /* İşaretlenince listeden çıkan satır: önce işareti görünür, sonra gider; ötekiler onu bekler */
  const isaretli=!!s.isaret&&s.isaret.on!=='true'&&!isaret&&giden.length===1,bekle=isaretli?140:0;
  for(const [a,x] of yeni){
    const o=s.once.get(a),u=kay.get(x.ust)||[0,0];
    const d=o?[o.r.left-x.r.left,o.r.top-x.r.top]:[0,0];
    /* Uzağa giden parça (büyük panel açıldı, sayfa kaydı) bütün yolu gitmez: öteki parçaların üstünden geçerdi. Kısa bir mesafeden yerine oturur. */
    if(Math.abs(d[1])>240)d[1]=Math.sign(d[1])*40;
    kay.set(a,o?d:u);
    const dx=d[0]-u[0],dy=d[1]-u[1];
    if(!o||Math.abs(dx)+Math.abs(dy)<1||!gorunur(x.r)&&!gorunur(o.r))continue;
    hrOynat(x.e,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{delay:bekle});n++;
  }
  for(const [,x] of gelen)if(!x.kap&&gorunur(x.r)){
    /* Ekranın yarısından büyük parça saydam başlamaz: koyu temada ekran kararıp açılıyor gibi görünür */
    hrOynat(x.e,[Object.assign({transform:'translateY(-10px)'},x.r.height<H/2&&{opacity:0}),{transform:'none',opacity:1}],{delay:bekle});n++;
  }
  /* Silinenler en son: kabı da kayıyorsa görüntü kabın içinde, onunla birlikte yer değiştirir (kayan öğe içindekinin ölçü noktası olur).
     Antrenman kartının görüntüsü kalmaz: cut.js kartları sırasıyla sayar */
  for(const [,x] of giden)if(gorunur(x.r)&&!x.e.matches('.card')){hrGolge(s,yeni,x,isaretli);n++}
  return n;
}
/* Silinen satırın kısa ömürlü görüntüsü: eski yerinde durur, solup gider. Dokunulmaz, ekran okuyucu görmez, kimliği yok.
   Yana kaydırılmaz: ekranın dışına taşınca telefon sayfayı genişletiyor. */
function hrGolge(s,yeni,x,isaretli){
  let u=x.ust;while(u&&!yeni.has(u))u=s.once.get(u).ust;
  const k=u?yeni.get(u).e:s.v,g=x.e.cloneNode(true);
  if(isaretli){
    const i=[g,...g.querySelectorAll(HR_ISARET)].find(y=>JSON.stringify(y.dataset)===s.isaret.ad);
    if(i){i.classList.add('hrt');i.setAttribute('aria-pressed','true')}
  }
  for(const y of [g,...g.querySelectorAll('*')])for(const a of [...y.attributes])if(/^(id|name|for|href|data-)/.test(a.name))y.removeAttribute(a.name);
  g.classList.add('hrg');g.setAttribute('aria-hidden','true');g.setAttribute('inert','');
  /* Araya girer: son ya da ilk satırın çizgisi (:first-child, :last-child) değişmesin */
  k.insertBefore(g,k.children[1]||null);
  const st=g.style;st.left=st.top='0';st.width=x.r.width+'px';st.height=x.r.height+'px';
  const r=g.getBoundingClientRect();st.left=x.r.left-r.left+'px';st.top=x.r.top-r.top+'px';
  const a=hrOynat(g,isaretli?[{opacity:1},{opacity:1,offset:.45},{opacity:0,transform:'scale(.97)'}]:[{opacity:1},{opacity:0,transform:'scale(.97)'}],{duration:isaretli?320:160,fill:'both'});
  a.onfinish=()=>g.remove();a.oncancel=()=>g.remove();
  const i=isaretli&&g.querySelector('.hrt');if(i)hrIsaret(i);
}
for(const t of ['click','submit'])window.addEventListener(t,hrBak,true);
window.addEventListener('hashchange',hrBirak);
/* Ekran değişmeden önce kaydırıldıysa eski yerler artık geçmez (sonrasına hrCiz bakar) */
window.addEventListener('scroll',()=>{if(hr&&!hr.bas)hrBirak()},{passive:true});

/* Açılır bölüm (details) dokununca yüksekliği değişerek açılır ve kapanır. Kodun açtığı bölüm bir anda açılır: ardından o bölüme
   kaydırılırsa sayfanın boyu hazır olmalı. Bölümün kendi boyu canlandırılır: css interpolate-size iPhone'da yok, Chrome'da da içindeki
   listenin dış boşluğu ilk karede birden ekleniyordu. */
const HR_IC=!!window.CSS&&CSS.supports('selector(::details-content)');
function hrBolum(d,o){
  const h0=d.getBoundingClientRect().height;if(d.hrBit)d.hrBit(); /* yarıda dokunulduysa bulunduğu boydan geri döner */
  /* Kapanırken içi görünür kalsın: .hrk kapalı bölümün içini gösterir (css/app.css). Bunu bilmeyen eski tarayıcıda (iOS 18.4, Chrome 131 öncesi)
     sadece açılış yumuşaktır: kapanışı bekletmek, bölümün açık olup olmadığına bakan ekranları yanıltır */
  const kapa=d.open;if(kapa&&!HR_IC)return;
  if(kapa)d.classList.add('hrk');
  let a,z;const bit=()=>{cancelAnimationFrame(k);clearTimeout(z);if(a)a.cancel();d.classList.remove('hrk');d.hrBit=null};
  /* Bölümü tarayıcı dokunuştan sonra açar, kapatır; bu işlev ondan sonra, ekrana çizilmeden önce çalışır */
  const k=requestAnimationFrame(()=>{
    if(d.open===kapa){bit();return}
    const r=d.getBoundingClientRect(),n=(x,...l)=>l.reduce((t,y)=>t+(parseFloat(getComputedStyle(x)[y])||0),0);
    const h1=kapa?o.getBoundingClientRect().bottom-r.top+n(o,'marginBottom')+n(d,'paddingBottom','borderBottomWidth'):r.height;
    d.classList.add('hrk');
    a=d.animate([{height:h0+'px'},{height:h1+'px'}],{duration:HR_MS,easing:HR_EGRI,fill:'both',id:'gecis'});
    z=setTimeout(bit,HR_MS+20);
  });
  d.hrBit=bit;
}
document.addEventListener('click',e=>{
  const o=e.target.closest&&e.target.closest('summary'),d=o&&o.parentElement;
  if(d&&d.tagName==='DETAILS'&&hareketVar())hrBolum(d,o);
},true);
