'use strict';
/* Sürüm: elle değiştirme; birleştirmeden sonra npm run surum artırır (bkz. degisiklikler/README.md). */
const APP_VERSION='1.163.4';
/* Y çekirdeği: ayarlar, yardımcılar, uygulama rafı, yönlendirme, Firebase, giriş/kayıt, doğrulama, hesap silme. Yüklenme sırası: core.js → ai.js → alt uygulamalar (apps/*) → main.js */
/* Firebase web ayarları: Firebase konsolu → Project settings → Your apps → firebaseConfig */
const FIREBASE_CONFIG={
 apiKey:"AIzaSyD0i1JEOQ6mk3FEtj9Tp6x-KzoiIzZfrB4",
 authDomain:"y623-1a1c9.firebaseapp.com",
 projectId:"y623-1a1c9",
 storageBucket:"y623-1a1c9.firebasestorage.app",
 messagingSenderId:"201048886516",
 appId:"1:201048886516:web:d843bad6928d021c5b62a1"
};

/* Başka bir sitenin içinde (iframe) açılırsa gösterme: tıklama tuzağına (clickjacking) karşı */
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location.href=location.href}catch(e){}}
const $=id=>document.getElementById(id);
/* Türkçe alfabetik karşılaştırma; tek Collator (localeCompare(x,'tr') her çağrıda yenisini kurar, uzun listelerde yavaş) */
const trCmp=new Intl.Collator('tr').compare;
/* Aramada büyük/küçük harf: "IKEA" hem "ikea" hem "ıkea" yazınca bulunur (her dilde) */
const araKucuk=s=>String(s).toLocaleLowerCase('tr-TR').replace(/ı/g,'i');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* index.html'deki yazılar seçilen dile çevrilir (js/dil.js); ekranlar kurulmadan önce */
dilSayfa();

/* ---------- Uygulama rafı: yeni uygulamalar buraya eklenir ---------- */
const APPS=[
 {id:'cut',doc:'cutplan',subs:['ay'],read:r=>cutRead(r),name:T('Y Fit'),desc:T('Antrenman, kilo ve menü'),open:'#bugun',color:'#6d28d9',icon:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>'},
 {id:'takvim',doc:'takvim',read:r=>tkRead(r),name:T('Y Takvim'),desc:T('Etkinlikler ve Y Fit günlerin'),open:'#takvim',color:'#0b7269',icon:'<rect x="4" y="5" width="16" height="15" rx="2.5" stroke="#fff" stroke-width="2" fill="none"/><path d="M4 10h16M9 3v4M15 3v4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>'},
 {id:'animsatici',doc:'animsatici',read:r=>anRead(r),name:T('Y Anımsatıcı'),desc:T('Yapılacaklar ve hatırlatıcılar'),open:'#animsatici',color:'#c2410c',icon:'<circle cx="6" cy="7" r="2" stroke="#fff" stroke-width="2" fill="none"/><path d="M5 17l1.2 1.2L8.5 16M11 7h9M11 17h9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
 {id:'butce',doc:'butce',subs:['ay'],read:r=>btRead(r),name:T('Y Bütçe'),desc:T('Harcamalar ve aylık sınır'),open:'#butce',color:'#1d4ed8',icon:'<path d="M4 8a2 2 0 0 1 2-2h11v3M4 8v9a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-1z" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="16" cy="14" r="1.4" fill="#fff"/>'},
 {id:'ders',doc:'ders',read:r=>drRead(r),name:T('Y Ders'),desc:T('Program, ödev, devamsızlık, not'),open:'#ders',color:'#be185d',icon:'<path d="M3 9l9-4 9 4-9 4zM7 11v5c2.6 2.3 7.4 2.3 10 0v-5M21 9v6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
 {id:'aliskanlik',doc:'aliskanlik',subs:['ay'],read:r=>alRead(r),name:T('Y Alışkanlık'),desc:T('Günlük alışkanlık takibi'),open:'#aliskanlik',color:'#4d7c0f',icon:'<circle cx="12" cy="12" r="8" stroke="#fff" stroke-width="2" fill="none"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
 {id:'notlar',doc:'notlar',subs:['bolum'],read:r=>ynRead(r),name:T('Y Notlar'),desc:T('Hızlı notlar, arama ve renkler'),open:'#notlar',color:'#8a5a06',icon:'<path d="M6 4h12v11l-5 5H6zM18 15h-5v5M9 8.5h6M9 12h4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
 {id:'kelime',doc:'kelime',subs:['dil'],read:r=>kwRead(r),name:T('Y Kelime'),desc:T('Almanca, İngilizce ve diğer diller'),open:'#kelime',color:'#0369a1',icon:'<path d="M4 5h9v7H8l-4 3zM13 10h7v9l-4-3h-6v-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}
];
$('apps').innerHTML=APPS.map(a=>`<a class="tile" style="--c:${a.color}" href="${a.open}"><span class="ic"><svg viewBox="0 0 24 24" width="30" height="30">${a.icon}</svg></span><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></a>`).join('');

/* Giriş ekranı: Y'yi ilk kez açan içinde ne olduğunu görsün */
$('aApps').innerHTML=APPS.map(a=>`<li style="--c:${a.color}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${a.icon}</svg></span>${esc(T(a.name).replace(/^Y /,''))}</li>`).join('');

/* Boş ekran kartlarının (.bosk) üstüne uygulamanın simgesi */
const bosSimge=id=>`<span class="boski" aria-hidden="true"><svg viewBox="0 0 24 24">${APPS.find(a=>a.id===id).icon}</svg></span>`;
for(const a of APPS){const k=$('v-'+a.open.slice(1)).querySelector('.bosk');if(k)k.insertAdjacentHTML('afterbegin',bosSimge(a.id))}

/* ---------- Ekranlar ve yönlendirme ----------
   Her alt uygulama kendi dosyasında SUBS.push({screen, views, open(h), start(uid), stop()}) ile kaydolur:
   screen = .screen kimliği, views = adres (#görünüm) listesi; görünüm öğeleri #v-<ad>. start/stop oturum açılınca/kapanınca çağrılır.
   İsteğe bağlı kalan(): sunucunun reddettiği kaydı telefonda tutan uygulama, çıkışta kaybolacak bir şey varsa uyarı metnini verir. */
const SUBS=[];
const subOf=h=>SUBS.find(s=>s.views.includes(h));
const subsStop=()=>{for(const s of SUBS)if(s.stop)s.stop()};
let user=null,ready=false;
/* Açık ekranın renkli başlık bandı (giriş ve doğrulama öncesi yok) */
const bant=()=>document.querySelector('.screen.on>header,.screen.on>.hd,.screen.on .htop');
let bantDegisti=false; /* bantlı bir ekrandan başka ekrana geçildi: yeni ekranın bandı da geçişe katılır */
function show(id){
  const degisti=!$(id).classList.contains('on');
  bantDegisti=degisti&&!!bant();
  for(const s of document.querySelectorAll('.screen'))s.classList.toggle('on',s.id===id);
  temaCubuk();return degisti;
}
/* Telefonun durum çubuğu açık ekranın başlık bandıyla aynı renkte olsun. Kuruluyken alttaki şerit (hareket çubuğunun yeri) buradan
   değişmez, rengi manifest theme_color'dır. */
function temaCubuk(){
  const b=bant();
  document.querySelector('meta[name=theme-color]').content=b?getComputedStyle(b).backgroundColor:$('splash').classList.contains('on')?'#7c3aed':'#6d28d9';
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',temaCubuk);
let lastView='ana';
function route(){
  if(!ready){show('splash');return}
  if(!user){show('auth');return}
  if(!user.emailVerified&&!user.isAnonymous){$('vMail').textContent=user.email;show('verify');return}
  const h=location.hash.slice(1);
  if(h!=='hesap')lastView=h||'ana';
  const sub=subOf(h);
  kulSay('e',sub||h==='hesap'?h:'ana');
  if(sub){
    const v=$('v-'+h),yeni=show(sub.screen)||!v.classList.contains('on');
    for(const id of sub.views)$('v-'+id).classList.toggle('on',id===h);
    sub.open(h);
    if(yeni)gecis(v);
  }else if(h==='hesap'){const yeni=show('s-hesap');kulRender();if(yeni)gecis($('s-hesap'))}
  else{const yeni=show('home');homeToday();if(yeni)gecis($('home'))}
  const y=donusY;donusY=0;
  window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y));
  if(taslakBek)taslakKoy();
}
/* ---------- Telefon uygulaması gibi gezinme ----------
   Navigation API (Chrome 102+, Safari 26+) geçmişte nerede olduğumuzu söyler. Yoksa (eski telefon) bağlantılar eskisi gibi çalışır,
   sadece geri dönüşte ekranın kaldığı yer hatırlanmaz ve geçiş yönsüz olur. */
const navKayit=()=>window.navigation&&navigation.currentEntry||null;
const navEkran=x=>x.sameDocument?new URL(x.url).hash.slice(1)||'ana':null; /* başka sayfa ya da önceki yüklenme: null */
/* Kayıt nesnesi değil sırası ve anahtarı saklanır: replace ile değişen kaydın index'i -1 olur */
const navAl=k=>k&&{i:k.index,key:k.key};
let navSon=navAl(navKayit()),navYon=0,donusY=0,gecisVar=false;
const navY=new Map(); /* geçmiş kaydı → ekranın kaldığı yer */
window.addEventListener('hashchange',()=>{
  const k=navKayit();gecisVar=true;navYon=0;donusY=0;
  if(!k)return;
  if(navSon){
    navY.set(navSon.key,window.scrollY);
    navYon=Math.sign(k.index-navSon.i);
    if(navYon<0)donusY=navY.get(k.key)||0;
  }
  navSon=navAl(k);
});
/* Ekran geçişi: yeni ekran kısa bir mesafeden kayarak yerine oturur. İleride sağdan, geri dönüşte soldan, sekmede dokunulan sekmenin
   olduğu yandan, yönü belli değilse aşağıdan. İçerik saydam başlamaz: koyu zeminde saydam başlayınca ekran bir an kararıp açılıyordu. Açılışta yok.
   Ekran (uygulama) değişince başlık bandı ve alt menü de geçişe katılır: bandın içindekiler sayfayla birlikte kayar, alt menü aşağıdan
   gelir. Bandın zemini yeni renge hemen geçer: durum çubuğunun rengi de bir anda değişiyor, yavaş geçse arada iki renk görünür.
   Aynı uygulamanın sekmeleri arasında bant ve menü yerinde durur. */
const sekmeYon=h=>{const l=[...document.querySelectorAll('.screen.on nav a')].map(a=>a.getAttribute('href').slice(1)),a=l.indexOf(navFrom),b=l.indexOf(h);return a<0||b<0?0:Math.sign(b-a)};
/* Geri kaydırma hareketinin görüntüsünü telefon kendisi çizdiyse bizimki üstüne binmesin */
let telGecis=0;
window.addEventListener('popstate',e=>{telGecis=e.hasUAVisualTransition?Date.now():0});
function gecis(el){
  if(!gecisVar||Date.now()-telGecis<500||!hareketVar())return;
  const b=bantDegisti&&bant(),alt=b&&b.parentElement.querySelector(':scope>nav');
  const yon=!b&&sekmeYon(location.hash.slice(1))||navYon,sure={duration:240,easing:HR_EGRI,id:'gecis'};
  const kayan=x=>x.animate([{transform:yon?`translateX(${yon*28}px)`:'translateY(14px)'},{transform:'none'}],sure);
  /* transform, içindeki sabit çubuğu (dinlenme sayacı) yerinden oynatır: o görünürken görünümün kendisi değil öteki parçaları kayar */
  const sayfa=x=>{const r=x.querySelector(':scope>.restt:not([hidden])');for(const y of r?x.children:[x])if(y!==r)kayan(y)};
  if(!b){sayfa(el);return}
  /* Bant ekranın içindeyse (ana menü, Hesap) ekranın bütünü değil, banttan başka parçaları kayar */
  for(const x of b.children)kayan(x);
  for(const x of el.contains(b)?b.parentElement.children:[el])if(x!==b)sayfa(x);
  if(alt)alt.animate([{transform:'translateY(100%)'},{transform:'none'}],sure);
}
/* Geçmişte n. kayda dön; ekran h değilse o kaydı h ile değiştir. Dönüş bitene kadar yeni dokunuş yok sayılır (çift dokunma iki kez dönmesin). */
let navBek=false;
function navDon(n,h){
  const x=navigation.entries()[n];
  const bitti=()=>{window.removeEventListener('popstate',bitti);navBek=false;if((location.hash.slice(1)||'ana')!==h)location.replace('#'+h)};
  const vazgec=()=>{window.removeEventListener('popstate',bitti);navBek=false};
  navBek=true;window.addEventListener('popstate',bitti);
  const r=navigation.traverseTo(x.key);r.committed.catch(vazgec);r.finished.catch(()=>{});
}
/* Geri tuşu telefon uygulamalarındaki gibi: ana menüye dönünce arkada ekran kalmaz (geri tuşu uygulamadan çıkar), az önceki
   ekrana götüren bağlantı (ok, Vazgeç) geçmişe yenisini eklemez, sekmeler arasında gezmek geri tuşunda tek tek geri alınmaz. */
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest&&e.target.closest('a[href^="#"]'),k=navKayit();if(!a||!k)return;
  if(navBek){e.preventDefault();return}
  const h=a.getAttribute('href').slice(1),su=location.hash.slice(1)||'ana';
  if(h===su||su==='ana')return;
  /* n = dönülecek kayıt; inis: koşul sürdükçe en alttaki kayda iner */
  const l=navigation.entries().map(navEkran),inis=ok=>{let i=k.index;while(i>0&&ok(l[i-1]))i--;return i};
  let n=-1;
  if(h==='ana'){n=l.lastIndexOf('ana',k.index);if(n<0)n=inis(x=>x!==null)}
  else if(a.closest('nav')){const s=subOf(su);n=inis(x=>x!==null&&subOf(x)===s)}
  else if(l[k.index-1]===h)n=k.index-1;
  if(n<0)return;
  e.preventDefault();
  if(n===k.index)location.replace('#'+h);else navDon(n,h);
});
/* Önceki ekran (navFrom) route'tan önce güncellenir; böylece ekranlar open() içinde nereden gelindiğini bilir */
let navFrom='';
window.addEventListener('hashchange',e=>{try{navFrom=new URL(e.oldURL).hash.slice(1)}catch(x){navFrom=''}});
window.addEventListener('hashchange',()=>{kat=null;katBek=false});
window.addEventListener('hashchange',()=>{if(taslakBek&&location.hash!=='#'+taslakBek.h){taslakKilit(taslakBek.h,false);taslakBek=null}if(!taslakBek)taslakSil()});
window.addEventListener('hashchange',route);
/* Panel kapandıysa geriye kalan boş kayıtta durma: geri tuşu bir kez boşa basılmış olmasın */
window.addEventListener('hashchange',()=>{if(history.state&&history.state.kat&&!kat)history.back()});
/* Alt menüde ya da görünüm sekmesinde zaten açık olana dokununca ekranın başına çık (adres değişmediği için route çalışmaz) */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('nav a[href^="#"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();window.scrollTo(0,0)}});
/* Ana menüde "Bugün" kartı: alt uygulamalar SUBS kaydında isteğe bağlı today() ile satır verir:
   [{k:'Antrenman', v:'Lower A · 3 / 12 set', go:'bugun', on?:()=>{…dokununca önce çalışır}}]. Sadece okur.
   bos() isteğe bağlı: veri yüklendi ve o uygulamada hiç kayıt yok. Hepsi boşsa kartın yerine "Hoş geldin" görünür. */
/* Ana menü selamı saate göre */
const hiText=h=>h>=5&&h<11?T('Günaydın'):h>=11&&h<18?T('İyi günler'):h>=18&&h<22?T('İyi akşamlar'):T('İyi geceler');
function homeToday(){
  if(!$('home').classList.contains('on'))return;
  $('hHi').textContent=hiText(new Date().getHours());
  const rows=user?SUBS.flatMap(s=>{const a=APPS.find(x=>s.views.includes(x.open.slice(1)));return typeof s.today==='function'?(s.today()||[]).map(r=>({...r,a})):[]}):[];
  homeRows=rows;
  $('hToday').hidden=!rows.length;
  $('hIlk').hidden=!user||!!rows.length||!SUBS.every(s=>typeof s.bos!=='function'||s.bos());
  /* Yeni kullanıcı büyük ve açıklamalı kartları görür; kayıt eklemiş olan (ya da veri yüklenirken) kısa olanları */
  $('apps').classList.toggle('kisa',$('hIlk').hidden);
  $('hTodayL').innerHTML=rows.map((r,i)=>{
    /* "Asıl bilgi · ayrıntı": ilk parça büyük, kalanı altında küçük */
    const [v,...alt]=r.v.split(' · '),sekme=document.querySelector(`nav a[href="#${r.go}"] svg`); /* Y Fit satırları alt menüdeki sekmelerinin simgesiyle */
    return `<button type="button" class="htr" style="--c:${r.a.color}" data-htr="${i}"><span class="hta"><svg viewBox="0 0 24 24" aria-hidden="true">${sekme?sekme.innerHTML:r.a.icon}</svg>${esc(r.k)}</span> <b>${esc(v)}${alt.length?`<small><span class="ara"> · </span>${esc(alt.join(' · '))}</small>`:''}</b></button>`}).join('');
}
let homeRows=[];
$('hTodayL').addEventListener('click',e=>{
  const b=e.target.closest('[data-htr]'),r=b&&homeRows[+b.dataset.htr];if(!r)return;
  if(typeof r.on==='function')r.on();
  location.hash=r.go;
});
/* Kaydet/uygula sonrası dönüş: geldiğimiz ekran hedeflerden biriyse geri gidilir (telefonun geri tuşu formu yeniden açmasın),
   değilse form adresi geçmişte hedefle değiştirilir. */
/* Kaydet'e çift dokununca iki kayıt oluşmasın ve iki ekran geri gidilmesin: ekran değişene kadar dokunuş yok sayılır.
   Ekran hızlı değiştiyse ikinci dokunuş yeni ekranda aynı noktaya gelir ve oradaki satırı açardı: kısa süre o nokta da yok sayılır. */
let navBitti=0,navTik=null,navCift=null;
const navBittiSil=()=>{clearTimeout(navBitti);navBitti=0};
window.addEventListener('hashchange',()=>{if(!navBitti)return;navBittiSil();navCift=navTik;setTimeout(()=>{navCift=null},400)});
for(const tur of ['click','submit'])window.addEventListener(tur,e=>{
  const p=tur==='click'&&e.detail?[e.clientX,e.clientY]:null;
  if(navBitti||p&&navCift&&Math.hypot(p[0]-navCift[0],p[1]-navCift[1])<30){e.preventDefault();e.stopImmediatePropagation();return}
  if(tur==='click'){navTik=p;navCift=null} /* arada başka yere dokunulduysa çift dokunma değildir */
},true);
function navDone(to,from){
  if(navBitti)return;
  if((location.hash.slice(1)||'ana')!==to)navBitti=setTimeout(navBittiSil,1000);
  /* navFrom geri dönüşten sonra bir üstteki ekranı gösterir; geçmiş okunabiliyorsa gerçekten altta ne olduğuna bakılır */
  const k=navKayit(),x=k&&navigation.entries()[k.index-1],alt=k?x&&navEkran(x):history.length>1&&navFrom;
  if((from||[to]).includes(alt))history.back();else location.replace('#'+to);
}
/* Kayıt silinince bir üst ekrana: geçmişte zaten varsa oraya dönülür, geri tuşu silinen kaydın ekranına götürmesin */
function navUst(to){
  const k=navKayit(),l=k?navigation.entries().map(navEkran):[],n=k&&k.index?l.lastIndexOf(to,k.index-1):-1,s=subOf(to);
  if(n>=0&&l.slice(n,k.index).every(x=>x!==null&&subOf(x)===s))navDon(n,to);else location.replace('#'+to);
}

/* ---------- Geri tuşu önce açık olanı kapatır ----------
   Ekranın üstünde açılan şey (yemek paneli, fotoğraf, harita) katAc(kapat) ile geçmişe aynı adresli bir kayıt ekler: telefonun geri tuşu
   ekrandan çıkmaz, onu kapatır. Düğmesiyle kapanınca katBirak() kaydı geri alır. */
let kat=null,katH='',katBek=false; /* katBek: katBirak'ın geri dönüşü sürüyor */
function katYaz(){if(!(history.state&&history.state.kat))history.pushState({kat:1},'');katH=location.hash;navSon=navAl(navKayit())}
function katAc(kapat){const yeni=!kat;kat=kapat;if(yeni&&!katBek)katYaz()}
function katBirak(){if(!kat)return;kat=null;katBek=true;history.back()}
window.addEventListener('popstate',()=>{
  if(katBek){katBek=false;navSon=navAl(navKayit());if(kat)katYaz();return}
  if(!kat)return;
  const f=kat;kat=null;
  /* Başka ekrana gidiliyorsa panel açık kalır (yazılan silinmesin), dönünce ekran onu yeniden kaydeder */
  if(navBek||location.hash!==katH)return;
  navSon=navAl(navKayit());f();
});
/* Panel açıkken sayfa yeniden yüklendi: panel artık yok, kaydı da kalmasın */
if(history.state&&history.state.kat){katBek=true;history.back()}

/* ---------- Yarım kalan form ----------
   Başka uygulamaya geçince telefon Y'yi arkada kapatıp dönüşte sayfayı baştan yükleyebilir. Y arkaya geçerken açık form
   yazılır, yeniden yüklenince aynı kayıtla geri gelir; formdan çıkınca silinir. Oturum deposu sekmeye özeldir ama Android Chrome'u tümden
   kapatınca silinir; o zaman localStorage'daki kopya (en fazla 3 saatlik) okunur.
   O kopya bütün sekmelerin ortağıdır:
   sadece formda bir şey değiştiyse yazılır, sadece sahibi olan sekme (s) siler. Kimliği olan alanlar kendiliğinden saklanır.
   TASLAK[görünüm]={hazir(): veri geldi mi, al(): kalan durum (açık kayıt, renk…), koy(x): form açılmadan durumu geri ver (kayıt artık yoksa
   false: form boş açılır), ui?(x): alanlar dolunca görünümü tazele, sart?: kayıt olmadan ekran gösterilemez}. */
const TASLAK={},TASLAK_KEY='y-taslak';
let taslakBek=null,taslakNo=Math.random().toString(36).slice(2),taslakDeg=false;
function taslakSil(hep){
  taslakDeg=false;
  try{
    sessionStorage.removeItem(TASLAK_KEY);
    const b=JSON.parse(localStorage.getItem(TASLAK_KEY));if(b&&(hep===true||b.s===taslakNo))localStorage.removeItem(TASLAK_KEY);
  }catch(e){/* kapalı ya da bozuk */}
}
try{taslakBek=JSON.parse(sessionStorage.getItem(TASLAK_KEY))}catch(e){/* kapalı ya da bozuk */}
if(!taslakBek)try{
  const b=JSON.parse(localStorage.getItem(TASLAK_KEY)),eski=b&&Math.abs(Date.now()-b.t)>3*36e5;
  if(b&&!eski&&location.hash==='#'+b.h)taslakBek=b
  if(eski)localStorage.removeItem(TASLAK_KEY);
}catch(e){/* kapalı ya da bozuk */}
if(taslakBek){taslakNo=taslakBek.s||taslakNo;taslakDeg=!!taslakBek.g}
/* Başka uygulamadan paylaşınca (?pm=…, notlar.js) yarım form silinmez: geri dönünce yine açılır */
if(taslakBek&&location.hash!=='#'+taslakBek.h){taslakBek=null;if(!location.search)taslakSil()}
const taslakAlan=h=>[...$('v-'+h).querySelectorAll('input[id],select[id],textarea[id],details[id]')].filter(e=>e.type!=='file');
const taslakOz=e=>e.tagName==='DETAILS'?'open':e.type==='checkbox'?'checked':'value';
function taslakYaz(){
  const h=location.hash.slice(1),t=TASLAK[h];
  if(!t||taslakBek||!user||!$('v-'+h).classList.contains('on')||!t.hazir())return;
  const f={};for(const e of taslakAlan(h))f[e.id]=e[taslakOz(e)];
  const b=JSON.stringify({u:user.uid,h,f,x:t.al(),t:Date.now(),s:taslakNo,g:taslakDeg});
  for(const d of taslakDeg?['sessionStorage','localStorage']:['sessionStorage'])try{window[d].setItem(TASLAK_KEY,b)}catch(e){/* kapalı ya da dolu */}
}
for(const o of ['input','change','click'])document.addEventListener(o,e=>{const h=location.hash.slice(1);if(TASLAK[h]&&$('v-'+h).contains(e.target))taslakDeg=true},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')taslakYaz()});
window.addEventListener('pagehide',taslakYaz);
/* route ekranı açtıktan sonra çağrılır; veri gelmediyse gelene kadar bekler. O sırada form kilitli durur (yeni yazılanın üstüne
   taslak gelmesin); 5 saniyede gelmezse kilit açılır, kullanıcı yazmaya başlarsa taslak bırakılır. */
let taslakT=0,taslakN=0;
const taslakKilit=(h,on)=>{$('v-'+h).inert=on};
document.addEventListener('input',e=>{if(taslakBek&&$('v-'+taslakBek.h).contains(e.target))taslakBek=null});
function taslakKoy(){
  clearTimeout(taslakT);
  const b=taslakBek,t=b&&TASLAK[b.h];if(!b)return;
  if(!t||!user||b.u!==user.uid){taslakBek=null;taslakSil();return}
  if(!t.hazir()){
    const gec=++taslakN>80;taslakKilit(b.h,!gec);
    if(gec&&t.sart){taslakBek=null;subOf(b.h).open(b.h);return} /* açık kayıt olmadan gösterilemeyen ekran */
    taslakT=setTimeout(taslakKoy,60);return;
  }
  taslakBek=null;taslakKilit(b.h,false);
  const x=b.x||{},ok=t.koy(x)!==false;
  subOf(b.h).open(b.h);
  if(!ok)return;
  /* İki kez: bazı seçenek listeleri başka alanlara göre kurulur */
  for(let i=0;i<2;i++){for(const e of taslakAlan(b.h))if(e.id in b.f)e[taslakOz(e)]=b.f[e.id];if(t.ui)t.ui(x)}
}

/* ---------- Form hatası ----------
   formHata(kutu, yazı, alan, …): yazı kırmızı satırda çıkar (kutu: role="alert" paragrafının kimliği). Alan verilirse satır o alanın hemen
   altına gelir, alan kırmızı çerçeveyle işaretlenir ve imleç oraya gider; uzun formda hatanın nerede olduğu aranmasın. Alan düğme grubu da olabilir.
   Yan yana kutularda satır sıranın altına iner: HATA_SATIR sıranın kutusudur; ızgaranın içinde data-hy="n" kaç kutu atlanacağını söyler.
   Alanlardan biri değişince (hatayı iki kutu birlikte yapıyorsa ikisi de verilir), alan gizlenince ya da formHata(kutu,'') ile yazı silinir, satır yerine döner. */
const hataAcik=new Map(); /* kutu → {p, y: satırın asıl yerindeki işaret, l: izlenen alanlar, v: hatadaki değerleri} */
const HATA_SATIR='.tk2,.f2,.ai4,.pair,.hnum,.tkinl,.btsl,.btsy,.wform',HATA_ALAN='input,select,textarea';
const hataDeger=l=>l.map(x=>x.value).join('\n'),hataYok=a=>!a.isConnected||!!a.closest('[hidden]');
function formHata(id,s,...l){
  const o=hataAcik.get(id),a=l[0];
  if(o){hataAcik.delete(id);o.y.replaceWith(o.p);o.p.classList.remove('fhata');for(const k of ['aria-invalid','aria-describedby'])o.l[0].removeAttribute(k)}
  const p=$(id);if(!p)return; /* içinde olduğu panel kapandı */
  p.textContent=s||'';
  if(!s||!a||hataYok(a))return; /* gizli kutunun yanında yazı da görünmezdi: satır yerinde kalır */
  const y=document.createComment('');
  /* Altta sabit duran çubuktaki satır (Y Fit plan ayarları) zaten hep görünür: yerinde kalır */
  if(!p.closest('.sbar')){
    let k=a.closest(HATA_SATIR)||a.closest('label')||a;for(let n=+a.dataset.hy||0;n--;)k=k.nextElementSibling;
    p.before(y);k.after(p);p.classList.add('fhata');
  }
  hataAcik.set(id,{p,y,l,v:hataDeger(l)});
  a.setAttribute('aria-describedby',id);if(a.matches(HATA_ALAN))a.setAttribute('aria-invalid','true');
  for(let b=a.closest('details');b;b=b.parentElement.closest('details'))b.open=true;
  (a.matches(HATA_ALAN)?a:a.querySelector('button')||a).focus({preventScroll:true});a.scrollIntoView({block:'center'});
}
/* Uygulamaların kendi dinleyicilerinden sonra çalışır: hızlı gün düğmesi gibi kutuyu kendisi dolduran dokunuş da sayılır.
   composedPath: dokunulan düğme o sırada yeniden çizilmiş olabilir */
for(const o of ['input','change','click'])document.addEventListener(o,e=>{
  for(const [id,h] of hataAcik)if(hataYok(h.l[0])||hataDeger(h.l)!==h.v||o==='click'&&h.l.some(x=>!x.matches(HATA_ALAN)&&e.composedPath().includes(x)))formHata(id,'');
});
/* Yeni kayıt formu açılınca imleç ilk kutuya gelir. Kullanıcı o arada formda başka bir alana dokunduysa oradan alınmaz
   (yoksa not için yazılan metin başlığa karışır). */
function formOdak(h,id){setTimeout(()=>{const i=$(id);if(location.hash==='#'+h&&!i.form.contains(document.activeElement))i.focus()},50)}

/* ---------- Uygulamayı yükle ve paylaş ----------
   Android/Chrome: tarayıcı kurulabilir sayfada beforeinstallprompt verir; saklayıp düğmeye basınca tek dokunuşla kurulum açılır.
   iPhone/iPad: bu olay yok; "Paylaş → Ana Ekrana Ekle" adımları gösterilir. Uygulama zaten kuruluysa (standalone) kartlar gizli.
   "Şimdi değil" giriş ve ana ekrandaki kartları kapatır; Hesap ekranındaki kart hep kalır. */
const SITE_URL='https://elaziz623.github.io/y/';
let instEvt=null,instDone=false;
const isStandalone=()=>instDone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const instOff=()=>{try{return localStorage.getItem('y-inst-off')==='1'}catch(e){return false}};
function instUI(){
  const sa=isStandalone(),ios=!sa&&isIOS(),can=!sa&&!!instEvt;
  for(const c of document.querySelectorAll('.inst')){
    const banner=!!c.querySelector('.instOff');
    c.hidden=sa||(banner&&(instOff()||!(can||ios)));
    c.querySelector('.instGo').hidden=!can;
    c.querySelector('.instIos').hidden=!ios;
    c.querySelector('.instAlt').hidden=can||ios;
  }
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;instUI()});
/* Kuruluyken bağlantı ve düğmeye uzun basınca tarayıcının menüsü ("yeni sekmede aç") çıkmasın; yazı kutuları ve dış bağlantılar hariç */
document.addEventListener('contextmenu',e=>{if(isStandalone()&&e.target.closest&&e.target.closest('a[href^="#"],button,summary'))e.preventDefault()});
window.addEventListener('appinstalled',()=>{instEvt=null;instDone=true;instUI()});
for(const b of document.querySelectorAll('.instGo'))b.addEventListener('click',async()=>{
  const e=instEvt;if(!e)return;
  instEvt=null;
  try{await e.prompt();const r=await e.userChoice;if(r&&r.outcome==='accepted')instDone=true}catch(x){}
  instUI();
});
for(const b of document.querySelectorAll('.instOff'))b.addEventListener('click',()=>{try{localStorage.setItem('y-inst-off','1')}catch(e){}instUI()});
instUI();
$('shareBtn').addEventListener('click',async()=>{
  const m=$('shareMsg');m.textContent='';
  if(navigator.share){
    try{await navigator.share({title:'Y',text:T('Y: antrenman, takvim, bütçe, ders, kelime ve alışkanlıkların tek uygulamada.'),url:SITE_URL});return}
    catch(x){if(x&&x.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(SITE_URL);m.textContent=T('Bağlantı kopyalandı.')}
  catch(x){m.textContent=T`Bağlantı: ${SITE_URL}`}
});

/* ---------- Firebase ---------- */
let auth=null,db=null;
const hasCfg=FIREBASE_CONFIG&&FIREBASE_CONFIG.apiKey;
if(hasCfg&&window.firebase){
  firebase.initializeApp(FIREBASE_CONFIG);
  auth=firebase.auth();db=firebase.firestore();auth.languageCode=DIL;
  db.enablePersistence({synchronizeTabs:true}).catch(()=>{});
}

/* ---------- Giriş / kayıt ---------- */
let mode='in';
const ERR={'auth/invalid-credential':T('E-posta ya da şifre hatalı.'),'auth/wrong-password':T('E-posta ya da şifre hatalı.'),'auth/user-not-found':T('Bu e-postayla bir hesap yok.'),'auth/email-already-in-use':T('Bu e-postayla zaten bir hesap var. Giriş yapmayı dene.'),'auth/weak-password':T('Şifre en az 8 karakter olmalı.'),'auth/password-does-not-meet-requirements':T('Şifre en az 8 karakter olmalı.'),'auth/invalid-email':T('Geçerli bir e-posta adresi yaz.'),'auth/too-many-requests':T('Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.'),'auth/network-request-failed':T('İnternet bağlantısı yok gibi görünüyor.'),'auth/missing-password':T('Şifreni yaz.'),'auth/requires-recent-login':T('Güvenlik için çıkış yapıp tekrar giriş yap, sonra yeniden dene.'),'auth/credential-already-in-use':T('Bu e-postayla zaten bir hesap var. Başka bir e-posta dene.'),'auth/operation-not-allowed':T('Misafir girişi şu an kapalı. E-postayla hesap oluşturabilirsin.'),'auth/admin-restricted-operation':T('Misafir girişi şu an kapalı. E-postayla hesap oluşturabilirsin.')};
const errMsg=e=>ERR[e&&e.code]||T('Bir sorun oluştu. Tekrar dene.');
function setMode(m){
  mode=m;$('tIn').classList.toggle('on',m==='in');$('tUp').classList.toggle('on',m==='up');
  $('tIn').setAttribute('aria-selected',m==='in');$('tUp').setAttribute('aria-selected',m==='up');
  $('aPass2W').hidden=m!=='up';$('aPassL').textContent=m==='up'?T('Şifre (en az 8 karakter)'):T('Şifre');$('aBtn').textContent=m==='in'?T('Giriş yap'):T('Hesap oluştur');
  $('aPass').autocomplete=m==='in'?'current-password':'new-password';$('aErr').textContent='';$('aMsg').textContent='';
}
$('tIn').addEventListener('click',()=>setMode('in'));
$('tUp').addEventListener('click',()=>setMode('up'));
$('aForm').addEventListener('submit',async e=>{
  e.preventDefault();$('aErr').textContent='';$('aMsg').textContent='';
  if(!auth){$('aErr').textContent=T('Bağlantı kurulamadı. İnternetini kontrol edip uygulamayı yeniden aç.');return}
  const mail=$('aMail').value.trim(),pw=$('aPass').value;
  if(mode==='up'&&pw!==$('aPass2').value){$('aErr').textContent=T('Şifreler aynı değil.');return}
  /* Firebase şifre kuralıyla aynı: yeni hesapta en az 8 karakter. Eski hesaplar 6 karakterle girebilir. */
  if(mode==='up'&&pw.length<8){$('aErr').textContent=T('Şifre en az 8 karakter olmalı.');return}
  $('aBtn').disabled=true;
  try{
    if(mode==='in')await auth.signInWithEmailAndPassword(mail,pw);
    else{const c=await auth.createUserWithEmailAndPassword(mail,pw);await c.user.sendEmailVerification().catch(()=>{})}
    $('aPass').value='';$('aPass2').value='';
    if(!subOf(location.hash.slice(1)))location.hash='ana';
  }catch(x){$('aErr').textContent=errMsg(x)}
  $('aBtn').disabled=false;
});
/* ---------- Misafir (hesapsız) kullanım ----------
   Firebase anonim girişi: veri yine buluta, misafirin kendi uid'i altına yazılır. Misafir sonra e-posta + şifre
   ekleyerek hesaba dönüşür (linkWithCredential: uid aynı kalır, veri kaybolmaz). Misafir oturumu kapanırsa
   (çıkış, uygulama/tarayıcı verisini silme, başka cihaz) o veriye bir daha ulaşılamaz.
   Yapay zeka sadece hesaplılara açık (ücretsiz kota için). */
const isGuest=()=>!!(user&&user.isAnonymous);
function accUI(){
  const g=isGuest(),mail=g?T('Misafir'):(user&&user.email)||'';
  $('hMail').textContent=mail;$('accMail').textContent=mail;
  $('gCard').hidden=!g;$('accReset').hidden=g;$('repMis').hidden=!g;$('repHes').hidden=g;$('delPassW').hidden=$('dataHes').hidden=g;
  $('accMailL').textContent=g?T('Oturum'):T('E-posta');
  $('accOut').textContent=g?T('Misafir oturumunu kapat'):T('Çıkış yap');
  repKoy();
}
$('aGuest').addEventListener('click',async()=>{
  $('aGErr').textContent='';
  if(!auth){$('aGErr').textContent=T('Bağlantı kurulamadı. İnternetini kontrol edip uygulamayı yeniden aç.');return}
  $('aGuest').disabled=true;
  try{await auth.signInAnonymously();if(!subOf(location.hash.slice(1)))location.hash='ana'}
  catch(x){$('aGErr').textContent=errMsg(x)}
  $('aGuest').disabled=false;
});
$('gForm').addEventListener('submit',async e=>{
  e.preventDefault();$('gMsg').textContent='';
  if(!isGuest())return;
  const mail=$('gMail').value.trim(),pw=$('gPass').value;
  if(!mail){$('gMsg').textContent=T('Geçerli bir e-posta adresi yaz.');return}
  if(pw.length<8){$('gMsg').textContent=T('Şifre en az 8 karakter olmalı.');return}
  if(pw!==$('gPass2').value){$('gMsg').textContent=T('Şifreler aynı değil.');return}
  $('gGo').disabled=true;
  try{
    const c=await user.linkWithCredential(firebase.auth.EmailAuthProvider.credential(mail,pw));
    user=c.user||auth.currentUser;
    await user.sendEmailVerification().catch(()=>{});
    $('gPass').value='';$('gPass2').value='';
    accUI();if(location.hash==='#ana')route();else location.hash='ana';
  }catch(x){$('gMsg').textContent=errMsg(x)}
  $('gGo').disabled=false;
});

$('aForgot').addEventListener('click',async()=>{
  $('aErr').textContent='';const mail=$('aMail').value.trim();
  if(!mail){$('aErr').textContent=T('Önce e-posta adresini yaz.');return}
  if(!auth)return;
  try{await auth.sendPasswordResetEmail(mail);$('aMsg').textContent=T`Şifre sıfırlama bağlantısını ${mail} adresine gönderdik. Gereksiz (spam) klasörüne de bak.`}
  catch(x){$('aErr').textContent=errMsg(x)}
});
/* Çıkış: önce bekleyen kayıtlar gönderilir. Gönderilemeyen ya da kaydedilemeyen bir şey varsa çıkmaz, uyarı metnini döner
   (gordu: ekranda duran uyarı; hâlâ aynıysa kullanıcı bilerek çıkıyordur). Beklerken Hesap'tan ayrılmak vazgeçmektir. force: sormadan.
   Sonra telefondaki Firestore kopyası (IndexedDB) silinir; ortak telefonda sonraki kişi eski veriyi göremez. Çıkıldıysa true döner. */
let hesapCik=0; /* Hesap ekranından kaç kez ayrılındı */
async function signOutClean(force,gordu){
  if(!auth)return '';
  const cik=hesapCik;
  if(db&&!force){
    const ok=await Promise.race([db.waitForPendingWrites().then(()=>true,()=>true),new Promise(r=>setTimeout(()=>r(false),4000))]);
    await new Promise(r=>setTimeout(r)); /* beklerken reddedilen yazma kalan()'da sayılsın */
    const uyari=SUBS.map(s=>s.kalan?s.kalan():'').concat(ok?'':T('Bazı değişiklikler henüz gönderilmedi (internet yok). İnternete bağlanınca tekrar dene ya da yine de çıkmak için tekrar dokun; gönderilmeyenler kaybolur.')).filter(Boolean).join(' ');
    if(cik!==hesapCik||uyari&&uyari!==gordu)return uyari;
  }
  subsStop();
  try{await auth.signOut()}catch(x){}
  try{await db.terminate();await db.clearPersistence()}catch(x){}
  taslakSil(true);
  try{localStorage.removeItem('cutplan-v1');localStorage.removeItem('y-migrated');localStorage.removeItem('y-rep-last');for(const k of Object.keys(localStorage))if(k.startsWith('y-hedef-')||k.startsWith('y-tk-'))localStorage.removeItem(k)}catch(x){}
  location.hash='';location.reload();
  return true;
}
/* Hesap ekranından ayrılınca uyarı baştan başlar: sonradan kaydedilemeyen bir şey sorulmadan silinmesin */
window.addEventListener('hashchange',()=>{hesapCik++;$('accMsg').textContent=''});
/* Uyarı okunmadan çift dokunuşla geçilmesin */
function cikisUyar(t){$('accMsg').textContent=t;$('accOut').disabled=true;setTimeout(()=>{$('accOut').disabled=false},1000)}
$('accOut').addEventListener('click',async()=>{
  const gordu=$('accMsg').textContent;
  if(isGuest()){
    const soru=T('Misafir oturumunu kapatırsan tüm verilerin kalıcı olarak silinir. Korumak için yukarıdan hesap oluştur. Yine de kapatmak için tekrar dokun.');
    if(gordu!==soru)return cikisUyar(soru);
    $('accOut').disabled=true;$('accMsg').textContent=T('Kapatılıyor…');
    try{await wipeAccount();await signOutClean(true)}
    catch(x){await signOutClean(true)}
    return;
  }
  $('accOut').disabled=true;$('accMsg').textContent=T('Çıkış yapılıyor…');
  const r=await signOutClean(false,gordu);
  if(r===true)$('accOut').disabled=false;else cikisUyar(r);
});
/* Görünüm: Sistem / Açık / Koyu (js/tema.js uygular, cihaza özel) */
function temaRender(){
  let t='';try{t=localStorage.getItem('y-tema')||''}catch(x){/* kapalı */}
  for(const b of $('temaSeg').querySelectorAll('[data-tema]')){const on=b.dataset.tema===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
}
$('temaSeg').addEventListener('click',e=>{
  const b=e.target.closest('[data-tema]');if(!b)return;const t=b.dataset.tema;
  try{if(t)localStorage.setItem('y-tema',t);else localStorage.removeItem('y-tema')}catch(x){/* kapalı: sadece bu açılışta */}
  temaUygula(t);temaRender();temaCubuk();
});
temaRender();
/* Dil: cihaza özel (js/dil.js). Tek dil açıkken seçim görünmez. */
$('dilCard').hidden=DIL_ACIK.length<2&&DIL==='tr';
$('dilSec').innerHTML=$('aDil').innerHTML=Object.entries(DILLER).filter(([d])=>DIL_ACIK.includes(d)||d===DIL).map(([d,ad])=>`<option value="${d}" lang="${d}">${ad}</option>`).join('');
for(const id of ['dilSec','aDil']){$(id).value=DIL;$(id).addEventListener('change',e=>dilSec(e.target.value))}
/* ---------- Kullanım sayacı: hangi ekran ve düğme ne kadar kullanılıyor ----------
   Sadece bu cihazda (localStorage 'y-kullanim'), hiçbir yere gönderilmez. Hesap ekranında gösterilir;
   kullanıcı isterse metin olarak kopyalayıp geliştiriciye verir. Biçim: {since, e:{'#görünüm':sayı}, b:{'#düğmeId':sayı}}
   (anahtarın başındaki # adres çubuğundan gelen adın __proto__ gibi özel bir özelliğe yazmasını engeller) */
const KUL_KEY='y-kullanim';
function kulOku(){
  try{const o=JSON.parse(localStorage.getItem(KUL_KEY)||'null');if(o&&typeof o==='object'&&o.e&&o.b)return o}catch(x){/* bozuk ya da kapalı */}
  return {since:Date.now(),e:{},b:{}};
}
function kulSay(tur,ad){
  if(!ad)return;
  try{const o=kulOku(),k='#'+ad;o[tur][k]=(+o[tur][k]||0)+1;localStorage.setItem(KUL_KEY,JSON.stringify(o))}catch(x){/* kapalı: sayma */}
}
/* Kimliği olan düğmeler (sabit arayüz düğmeleri; kullanıcı yazısı taşımaz) sayılır */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[id]');if(b)kulSay('b',b.id)},true);
/* Görünüm adı: "Y Fit · Plan" gibi; bilinmeyen ad olduğu gibi */
function kulAd(h){
  if(h==='ana')return T('Ana menü');if(h==='hesap')return T('Hesap');
  const el=$('v-'+h),sub=subOf(h),app=sub&&APPS.find(a=>sub.views.includes(a.open.slice(1)));
  return (app?app.name+' · ':'')+(el&&el.getAttribute('aria-label')||h);
}
function kulBtnAd(id){
  const el=$(id);const t=el?(el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,40):'';
  return t||id;
}
function kulListe(){
  const o=kulOku(),top=(m,f,n)=>Object.entries(m).filter(([k])=>k[0]==='#').sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>[f(k.slice(1)),v]);
  return {since:o.since,e:top(o.e,kulAd,15),b:top(o.b,kulBtnAd,10)};
}
function kulMetin(){
  const l=kulListe(),d=new Date(l.since).toLocaleDateString(YEREL);
  return T`Y kullanım (${d} tarihinden beri, sürüm ${APP_VERSION})
Ekranlar:
${l.e.map(([k,v])=>'- '+k+': '+v).join('\n')}
Düğmeler:
${l.b.map(([k,v])=>'- '+k+': '+v).join('\n')}`;
}
function kulRender(){
  const l=kulListe(),row=([k,v])=>'<li><span>'+esc(k)+'</span><b>'+esc(v)+'</b></li>';
  $('kulSince').textContent=T`${new Date(l.since).toLocaleDateString(YEREL)} tarihinden beri`;
  $('kulEkran').innerHTML=l.e.length?l.e.map(row).join(''):`<li class="mute">${T('Henüz kayıt yok.')}</li>`;
  $('kulBtn').innerHTML=l.b.length?l.b.map(row).join(''):`<li class="mute">${T('Henüz kayıt yok.')}</li>`;
}
$('kulKopya').addEventListener('click',async()=>{
  const m=$('kulMsg');
  try{await navigator.clipboard.writeText(kulMetin());m.textContent=T('Kopyalandı.')}
  catch(x){m.textContent=T('Kopyalanamadı.')}
});
let kulSilSor=false;
$('kulSil').addEventListener('click',()=>{
  if(!kulSilSor){kulSilSor=true;$('kulMsg').textContent=T('Sayaç sıfırlansın mı? Onaylamak için tekrar dokun.');return}
  kulSilSor=false;try{localStorage.removeItem(KUL_KEY)}catch(x){/* kapalı */}
  $('kulMsg').textContent=T('Sayaç sıfırlandı.');kulRender();
});
$('accReset').addEventListener('click',async()=>{
  if(!auth||!user)return;
  try{await auth.sendPasswordResetEmail(user.email);$('accMsg').textContent=T`Şifreni değiştirmen için ${user.email} adresine bir bağlantı gönderdik. Gereksiz (spam) klasörüne de bak.`}catch(x){$('accMsg').textContent=errMsg(x)}
});

/* ---------- E-posta doğrulama ---------- */
$('vDone').addEventListener('click',async()=>{
  if(!user)return;$('vMsg').textContent=T('Kontrol ediliyor…');
  try{await user.reload();user=auth.currentUser;
    if(user.emailVerified){await user.getIdToken(true);$('vMsg').textContent='';db.collection('users').doc(user.uid).set({email:user.email,created:Date.now()},{merge:true}).catch(()=>{});start(user);route()}
    else $('vMsg').textContent=T('Henüz doğrulanmamış görünüyor. E-postadaki bağlantıya dokunduğundan emin ol.')}
  catch(x){$('vMsg').textContent=errMsg(x)}
});
$('vResend').addEventListener('click',async()=>{
  if(!user)return;
  try{await user.sendEmailVerification();$('vMsg').textContent=T('Bağlantıyı tekrar gönderdik.')}catch(x){$('vMsg').textContent=errMsg(x)}
});
$('vOut').addEventListener('click',()=>signOutClean(true));

/* ---------- Hesap silme ---------- */
/* Tüm uygulama verisini ve Firebase hesabını siler (misafir oturumu kapatılırken de kullanılır). */
async function wipeAccount(){
  subsStop();
  const u=db.collection('users').doc(user.uid);
  for(const a of APPS){
    if(!a.doc)continue;
    const d=u.collection('apps').doc(a.doc);
    for(const c of a.subs||[]){const q=await d.collection(c).get();for(const x of q.docs)await x.ref.delete()}
    await d.delete();
  }
  await u.delete();
  /* Bu cihazdaki ilerleme fotoğrafları (sadece IndexedDB'de, bkz. apps/cut-plani/vucut.js) */
  if(typeof fotoWipe==='function')await fotoWipe(user.uid).catch(()=>{});
  await user.delete();
}
$('delOpen').addEventListener('click',()=>{$('delForm').hidden=false;$('delOpen').hidden=true;$('delMsg').textContent=''});
$('delCancel').addEventListener('click',()=>{$('delForm').hidden=true;$('delOpen').hidden=false;$('delPass').value='';$('delWord').value='';$('delMsg').textContent=''});
$('delForm').addEventListener('submit',async e=>{
  e.preventDefault();$('delMsg').textContent='';
  if(!user)return;
  if($('delWord').value.trim().toLocaleUpperCase(DIL==='tr'?'tr-TR':'en')!==T('SİL')){$('delMsg').textContent=T('Onay kutusuna SİL yaz.');return}
  $('delGo').disabled=true;$('delMsg').textContent=T('Siliniyor…');
  let wiping=false;
  try{
    if(!isGuest())await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email,$('delPass').value));
    wiping=true;await wipeAccount();
    await signOutClean(true);
  }catch(x){
    $('delMsg').textContent=errMsg(x);
    /* Silme yarıda kaldıysa (ör. internet koptu) uygulamalar yeniden dinlemeye başlar; ekran boş kalmaz */
    if(wiping&&auth.currentUser)start(auth.currentUser);
  }
  $('delGo').disabled=false;
});

/* ---------- Verilerimi indir ---------- */
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
$('expBtn').addEventListener('click',async()=>{
  if(!user||!db)return;
  $('expBtn').disabled=true;$('expMsg').textContent=T('Hazırlanıyor…');
  try{
    const u=db.collection('users').doc(user.uid),veriler={};
    for(const a of APPS){
      if(!a.doc)continue;
      const r=u.collection('apps').doc(a.doc);
      if(a.read){const v=await a.read(r);if(v)veriler[a.doc]=v;continue}
      const s=await r.get();
      if(s.exists){const d=s.data();try{veriler[a.doc]=JSON.parse(d.data)}catch(x){veriler[a.doc]=d}}
    }
    const out={uygulama:'Y',surum:APP_VERSION,indirilme:new Date().toISOString(),eposta:user.email||null,veriler};
    const url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='y-verilerim-'+ymd(new Date())+'.json';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
    $('expMsg').textContent=T('Dosya indirildi. Telefonunda İndirilenler klasörüne bak.');
  }catch(x){$('expMsg').textContent=T('İndirilemedi. İnternet bağlantını kontrol edip tekrar dene.')}
  $('expBtn').disabled=false;
});

/* ---------- Bize yaz (reports/) ----------
   Yazılan mesaj gönderilene kadar oturumda durur: Gizlilik sayfasına bakıp dönünce ya da telefon Y'yi arkada kapatınca kaybolmaz.
   Başkası giriş yaparsa silinir. */
const REP_KEY='y-mesaj';
function repSakla(){
  const t=$('repText').value;
  try{if(t&&user)sessionStorage.setItem(REP_KEY,JSON.stringify({u:user.uid,t}));else sessionStorage.removeItem(REP_KEY)}catch(e){/* kapalı */}
}
function repKoy(){
  if(!user)return;
  let r=null;try{r=JSON.parse(sessionStorage.getItem(REP_KEY))}catch(e){/* kapalı ya da bozuk */}
  const t=r&&r.u===user.uid&&typeof r.t==='string'?r.t:'';
  $('repText').value=t;if(t)$('repCard').open=true;else repSakla();
}
$('repText').addEventListener('input',repSakla);
$('repForm').addEventListener('submit',async e=>{
  e.preventDefault();formHata('repMsg','');
  if(!user||!db)return;
  const text=$('repText').value.trim();
  if(text.length<5)return formHata('repMsg',T('Mesajını birkaç kelimeyle yaz.'),$('repText'));
  let last=0;try{last=+localStorage.getItem('y-rep-last')||0}catch(x){}
  if(Math.floor(Date.now()/600000)===Math.floor(last/600000)){$('repMsg').textContent=T('Az önce bir mesaj gönderdin. 10 dakika sonra tekrar dene.');return}
  $('repGo').disabled=true;$('repMsg').textContent=T('Gönderiliyor…');
  const rep={uid:user.uid,email:user.email||'',text:text.slice(0,1000),version:APP_VERSION,view:String(lastView).slice(0,30),ua:navigator.userAgent.slice(0,300),screen:innerWidth+'x'+innerHeight,created:Date.now()};
  try{
    /* Belge adı uid_10dakika: kurallar kullanıcı başına 10 dakikada en fazla 1 bildirime izin verir */
    const sent=db.collection('reports').doc(user.uid+'_'+Math.floor(rep.created/600000)).set(rep);
    const r=await Promise.race([sent.then(()=>'ok'),new Promise(res=>setTimeout(()=>res('bekliyor'),8000))]);
    try{localStorage.setItem('y-rep-last',String(Date.now()))}catch(x){}
    $('repText').value='';repSakla();
    $('repMsg').textContent=r==='ok'?T('Teşekkürler, mesajın gönderildi.'):T('Mesajın kaydedildi, internet bağlantısı gelince gönderilecek.');
  }catch(x){$('repMsg').textContent=T('Gönderilemedi. Birkaç dakika sonra tekrar dene.')}
  $('repGo').disabled=false;
});

/* Veri gelmeden ekranda duran yazı: internet yoksa boşuna beklenmesin */
const yukYazi=()=>navigator.onLine?T('Yükleniyor…'):T('İnternet yok. Kayıtların bağlantı gelince görünür.');

/* ---------- Geri al çubuğu: silme işlemlerinden sonra birkaç saniye görünür ---------- */
let undoFn=null,undoTimer=null;
function undoBar(text,fn){
  undoFn=fn;$('undoT').textContent=text;$('undo').hidden=false;
  clearTimeout(undoTimer);undoTimer=setTimeout(()=>{$('undo').hidden=true;undoFn=null},6000);
}
$('undoB').addEventListener('click',()=>{const f=undoFn;undoFn=null;$('undo').hidden=true;clearTimeout(undoTimer);if(f)f()});
window.addEventListener('hashchange',()=>{$('undo').hidden=true;undoFn=null});

document.getElementById('appVer').textContent=T`Sürüm ${APP_VERSION}`;
