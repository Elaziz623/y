'use strict';
/* Y Takvim › Hafta: 7 günün saatleri yan yana. Etkinlikler, Y Ders'in programı, saatli ödev/sınavlar ve saatli anımsatıcılar.
   Sadece okur. takvim.js'ten sonra yüklenir; tkDay, tkHolOf, tkSel, tkEdit… oradan. Gösterilen hafta, seçili günün (tkSel) haftasıdır.
   Kutuya dokununca kaydı açar; boş saate dokununca o saate yeni etkinlik (tkSaat); günün adına dokununca Ay görünümünde o gün. */
const HG_PX=46,HG_EN=20,HG_BOY=34; /* bir saatin yüksekliği (px); kısa kayda yan yana dizerken ayrılan en az süre; altı boşsa kutunun uzayacağı boy (dk) */
const HG_DOK=40,HG_UST=45; /* dokunma alanının en az yüksekliği (px); bu kadar (dk) sonra başlayan kayıt, öncekinin yanına değil üstüne konur */
/* Boş saate dokununca formun başlangıç saati; form açılınca bir kez kullanılır (takvim.js tkOpenForm) */
let tkSaat=null;
const hgGunler=()=>{const b=tkAdd(tkSel,-((tkDate(tkSel).getDay()-tkFirst()+7)%7));return [0,1,2,3,4,5,6].map(i=>tkAdd(b,i))};
/* O günün kayıtları: ust = saatsizler (tatil, tüm gün, çok günlü, saatsiz ödev), kutu = saatliler {s,b dakika} */
function hgGun(d,drD){
  const ust=[],kutu=[],hol=tkHolOf(d);
  if(hol)ust.push({n:hol,t:'hol'});
  for(const {id,e,o} of tkDay(d)){
    const x={n:e.n,c:tkC(e),t:'ev',ac:`data-tke="${esc(id)}" data-tko="${o}"`,yer:e.yer};
    if(!e.s||e.de)ust.push(x);
    else{const s=tkMin(e.s);kutu.push(Object.assign(x,{s,b:e.b&&tkMin(e.b)>s?tkMin(e.b):Math.min(1440,s+60),saat:e.s+(e.b?'–'+e.b:'')}))}
  }
  if(typeof drGunDers==='function')for(const {id,x,s} of drGunDers(d))
    kutu.push({n:x.n,c:drRenkOf(x),t:'hgd',ac:`data-hgd="${esc(id)}" data-hgg="${d}"`,yer:s[3],s:tkMin(s[1]),b:Math.max(tkMin(s[2]),tkMin(s[1])+15),saat:s[1]+'–'+s[2]});
  for(const [id,o] of drD[d]||[]){
    const x={n:(o.k?T('Sınav:')+' ':'')+drOAd(o),c:drRenkOf(DR.d[o.d]),t:'ev',ac:`data-dro="${esc(id)}"`};
    if(o.s)kutu.push(Object.assign(x,{s:tkMin(o.s),b:Math.min(1440,tkMin(o.s)+60),saat:o.s}));else ust.push(x);
  }
  if(typeof anOfDay==='function')for(const [id,a] of anOfDay(d))if(a.s)
    kutu.push({n:a.n,c:anColor(anList(anLid(a))),t:'an',ac:`data-tkan="${esc(id)}"`,s:tkMin(a.s),b:Math.min(1440,tkMin(a.s)+30),saat:a.s});
  return {ust,kutu:hgYerlestir(kutu)};
}
/* Aynı saatte olanlar yan yana (sıra l; sol ve en, sütunun yüzdesi). En fazla 2 sütun: gerisi "+N" kutusu, dokununca o gün açılır.
   Öbürü en az HG_UST dakika sonra başlıyorsa ilk kayıt tam genişlikte kalır, öbürü sağda onun üstüne biner; yaz: adın sığacağı yerin sonu (dk). */
function hgYerlestir(l){
  /* 15 dakikalık kayıtlar üst üste binmesin, gece yarısı kutusu tablodan taşmasın */
  for(const x of l){x.s=Math.min(x.s,1440-HG_EN);x.b=Math.max(x.b,x.s+HG_EN)}
  l.sort((a,b)=>a.s-b.s||b.b-a.b);
  const out=[];let grup=[],son=-1;
  const bitir=()=>{
    const uc=[];
    for(const x of grup){let i=uc.findIndex(u=>u<=x.s);if(i<0)i=uc.length;uc[i]=x.b;x.l=i}
    const cok=grup.filter(x=>x.l>1);
    const k=cok.length?3:uc.length,kesisen=(x,l)=>grup.filter(y=>y.l===l&&y.s<x.b&&y.b>x.s);
    for(const x of grup)if(x.l<2)out.push(Object.assign(x,{sol:x.l/k*100,en:100/k}));
    if(k===2){
      for(const x of grup)if(!x.l){const u=kesisen(x,1);if(u.every(y=>y.s>=x.s+HG_UST)){x.en=100;x.yaz=Math.min(...u.map(y=>y.s))}}
      for(const x of grup)if(x.l&&kesisen(x,0).every(y=>y.yaz))Object.assign(x,{sol:38,en:62});
    }
    if(cok.length)out.push({t:'cok',n:'+'+cok.length,sol:200/3,en:100/3,s:Math.min(...cok.map(x=>x.s)),b:Math.max(...cok.map(x=>x.b))});
    grup=[];
  };
  for(const x of l){if(grup.length&&x.s>=son)bitir();son=grup.length?Math.max(son,x.b):x.b;grup.push(x)}
  if(grup.length)bitir();
  /* Kısa kutu, sonraki kayda kadar yer varsa kolay dokunulacak boya uzar */
  for(const x of out)if(x.b<x.s+HG_BOY)x.b=Math.max(x.b,Math.min(1440,x.s+HG_BOY,...l.filter(y=>y.s>=x.b).map(y=>y.s)));
  return out;
}
/* Kutuların yeri (px): y, boy ve dokunma alanının üste/alta uzaması (du, da). Kısa kutunun görünen boyu değişmez, düğmesi HG_DOK px'e kadar
   çevresindeki boşluğa uzar; komşu kutuyla arasındaki boşluğun yarısını geçmez. Uzun kaydın üstüne binen kutu sadece alta uzar: yukarısı uzun kaydın
   adıdır. h: sütunun boyu */
function hgOlc(kutu,a,h){
  for(const x of kutu){x.y=(x.s-a*60)/60*HG_PX;x.boy=(x.b-x.s)/60*HG_PX-1}
  for(const x of kutu){
    const alt=x.y+x.boy,yan=kutu.filter(o=>o!==x&&o.sol<x.sol+x.en-.1&&x.sol<o.sol+o.en-.1),ac=l=>Math.max(0,Math.min(...l));
    const u=ac([x.y,...yan.filter(o=>o.y<x.y).map(o=>(x.y-o.y-o.boy)/2)]),d=ac([h-alt,...yan.filter(o=>o.y>=x.y).map(o=>(o.y-alt)/2)]),ek=Math.max(0,HG_DOK-x.boy);
    x.du=Math.min(ek/2,u);x.da=Math.min(ek-x.du,d);x.du=Math.min(ek-x.da,u);
  }
  return kutu;
}
function hgRender(){
  if(!$('tk').classList.contains('on')||location.hash!=='#tkhafta')return;
  if(!tkSel){tkSel=today();tkMon=tkSel.slice(0,7)}
  const t=today(),g=hgGunler(),bu=g.includes(t);
  const drD=typeof drByDay==='function'?drByDay():{};
  const v=g.map(d=>hgGun(d,drD)),hep=v.flatMap(x=>x.kutu);
  /* Saat aralığı: en az 8–18, erken ya da geç kayıt varsa genişler */
  const a=Math.min(8,...hep.map(x=>Math.floor(x.s/60))),z=Math.max(18,...hep.map(x=>Math.ceil(x.b/60)));
  $('hgT').textContent=bu?T('Bu hafta'):tkShort(g[0])+' – '+tkShort(g[6]);$('hgBu').hidden=bu;
  $('hgBas').innerHTML='<span></span>'+g.map(d=>`<button type="button" data-hgay="${d}" class="${d===t?'bu':''}${tkHolOf(d)?' red':''}" aria-label="${T`${esc(tkLong(d))}${d===t?T(', bugün'):''}: günü aç`}"><span>${TK_DS[tkDate(d).getDay()]}</span><b class="num">${+d.slice(8)}</b></button>`).join('');
  const ustVar=v.some(x=>x.ust.length);
  $('hgUst').hidden=!ustVar;
  $('hgUst').innerHTML=ustVar?'<span></span>'+v.map((x,i)=>`<div>${x.ust.slice(0,3).map(u=>u.ac?`<button type="button" class="hgu" style="--c:${u.c}" ${u.ac}>${esc(u.n)}</button>`:`<span class="hgu hol">${esc(u.n)}</span>`).join('')}${x.ust.length>3?`<button type="button" class="hgu cok" data-hgay="${g[i]}" aria-label="${T`${x.ust.length-3} kayıt daha`}">+${x.ust.length-3}</button>`:''}</div>`).join(''):'';
  const h=(z-a)*HG_PX;
  $('hgG').style.height=h+'px';
  $('hgG').innerHTML=`<div class="hgs" aria-hidden="true">${Array.from({length:z-a},(_,i)=>`<span style="top:${i*HG_PX}px">${String(a+i).padStart(2,'0')}</span>`).join('')}</div>${v.map((x,i)=>`<div class="hgk${g[i]===t?' bu':''}" data-hgk="${g[i]}">${hgOlc(x.kutu,a,h).map(k=>{
      const yazi=k.yaz?(k.yaz-k.s)/60*HG_PX:k.boy,yer=k.yer&&k.en===100&&!k.yaz&&k.b-k.s>=75,st=`top:${k.y-k.du}px;height:${k.boy+k.du+k.da}px;padding:${k.du}px 0 ${k.da}px;left:${k.sol}%;width:${k.en}%`;
      return k.t==='cok'?`<button type="button" class="hgb cok" data-hgay="${g[i]}" style="${st}" aria-label="${T`${k.n.slice(1)} kayıt daha`}"><span>${k.n}</span></button>`
        :`<button type="button" class="hgb ${k.t}" ${k.ac} style="--c:${k.c};${st}" aria-label="${esc(tkLong(g[i])+' '+k.saat+' '+k.n+(k.t==='hgd'?T(', ders'):k.t==='an'?T(', anımsatıcı'):''))}"><span><b style="-webkit-line-clamp:${Math.max(1,Math.floor((yazi-4-(yer?16:0))/13))}">${esc(k.n)}</b>${yer?`<small>${esc(k.yer)}</small>`:''}</span></button>`}).join('')}${g[i]===t?'<i class="hgn" hidden></i>':''}</div>`).join('')}`;
  $('hgG').dataset.a=a;hgCizgi();
}
/* Şu anki saat çizgisi: ekran açık kaldıkça dakikada bir ve uygulamaya dönünce yerini bulur */
function hgCizgi(){
  const c=$('hgG').querySelector('.hgn');if(!c)return;
  const n=new Date(),y=(n.getHours()+n.getMinutes()/60-$('hgG').dataset.a)*HG_PX;
  c.hidden=y<0||y>parseFloat($('hgG').style.height);c.style.top=y+'px';
}
setInterval(()=>{if(!document.hidden&&location.hash==='#tkhafta')hgCizgi()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&location.hash==='#tkhafta')hgCizgi()});
function hgGit(n){tkSel=tkAdd(tkSel,n);tkMon=tkSel.slice(0,7);hgRender()}
$('hgPrev').addEventListener('click',()=>hgGit(-7));
$('hgNext').addEventListener('click',()=>hgGit(7));
$('hgBu').addEventListener('click',()=>{tkSel=today();tkMon=tkSel.slice(0,7);hgRender()});
$('v-tkhafta').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b){
    if(b.dataset.hgay){tkSel=b.dataset.hgay;tkMon=tkSel.slice(0,7);location.hash='takvim'}
    else if(b.dataset.tke){const k=b.closest('[data-hgk]');if(k){tkSel=k.dataset.hgk;tkMon=tkSel.slice(0,7)}tkOpenEv(b)}
    else if(b.dataset.tkan)tkOpenAn(b);
    else if(b.dataset.dro)drODokun(e);
    else if(b.dataset.hgd){drG=b.dataset.hgg;location.hash='ders'}
    return;
  }
  /* Boş saat: o saat başına yeni etkinlik */
  const k=e.target.closest('[data-hgk]');if(!k)return;
  const h=Math.max(0,Math.min(23,+$('hgG').dataset.a+Math.floor((e.clientY-k.getBoundingClientRect().top)/HG_PX)));
  tkSel=k.dataset.hgk;tkMon=tkSel.slice(0,7);tkSaat=tkHM(h*60);tkEdit=null;location.hash='etkinlik';
});
/* Sağa/sola kaydırarak hafta değiştir */
let hgTouch=null;
$('hgG').addEventListener('touchstart',e=>{const p=e.changedTouches[0];hgTouch=[p.clientX,p.clientY]},{passive:true});
$('hgG').addEventListener('touchend',e=>{
  if(!hgTouch)return;const p=e.changedTouches[0],dx=p.clientX-hgTouch[0],dy=p.clientY-hgTouch[1];hgTouch=null;
  if(Math.abs(dx)>60&&Math.abs(dy)<Math.abs(dx)/2)hgGit(dx<0?7:-7);
},{passive:true});
