/* Açılış logosu (#splash) telefonun kendi açılış ekranıyla üst üste gelsin. Kurulu Y açılırken önce Android simgeyi kendisi çizer, sonra
   Y'nin ilk ekranı onun üstünde belirir; ikisi farklıysa logo açılırken değişiyor görünür. <head>'de yüklenir ki ilk boyamadan önce hazır
   olsun; css/app.css bunları sadece kuruluyken kullanır. Bilgiler cihazda kalır (localStorage), hiçbir yere gönderilmez. */
if(/Android/.test(navigator.userAgent)){
  const kok=document.documentElement,oku=k=>{try{return localStorage.getItem(k)}catch(x){return null}},yaz=(k,v)=>{try{localStorage.setItem(k,v)}catch(x){/* kapalı */}};
  /* Samsung simgeyi büyük ve yuvarlak köşeli çizer (index.html .sml). Android 12'den önce açılış ekranı başkaydı; tabletler ve diğer
     markalar ölçülmedi: onlarda logo eskisi gibi. Chrome modeli sonradan söyler, bu yüzden sonraki açılışlar için saklanır; ekran çoktan
     çizildiyse logo göz önünde değişmesin diye bu açılışta dokunulmaz */
  const samsung=()=>{kok.classList.add('samsung')},ud=navigator.userAgentData;
  if(oku('y-samsung')==='1')samsung();
  else if(ud&&ud.mobile&&ud.getHighEntropyValues)
    ud.getHighEntropyValues(['model','platformVersion']).then(d=>{
      if(!/^SM-/.test(d.model)||!(parseInt(d.platformVersion)>=12))return;
      yaz('y-samsung','1');if(!performance.getEntriesByType('paint').length)samsung();
    }).catch(()=>{/* izin yok */});
  /* Android simgeyi bütün ekranın ortasına koyar, sayfa ise üst ve alt çubukların arasındadır. Boylar vw ile verilir: Chrome'un sayfa
     yakınlaştırması (büyük yazı ayarı) sayfanın pikselini değiştirir, telefonun çizdiği simgeyi değiştirmez. CUBUK: iki çubuğun toplamı en çok
     bu kadar olur; sayfa ekrandan daha kısaysa bölünmüş ekrandadır */
  const CUBUK=120,vw=100/screen.width,ust=parseFloat(oku('y-ust'));
  kok.style.setProperty('--dp',vw+'vw');
  if(ust>=0){kok.style.setProperty('--orta',(screen.height/2-ust)*vw+'vw');kok.style.setProperty('--tam',(screen.height-CUBUK)*vw+'vw')}
  /* Üst çubuğun boyunu sayfa bilemez: dokunulan yerin ekrandaki ve sayfadaki yeri arasındaki farktan öğrenilir, sonraki açılışta kullanılır.
     Bölünmüş ekranda, küçük pencerede ya da klavye sayfayı kaydırmışken yanlış çıkar: ekranın iki ayrı yerinde aynı bulunmadan saklanmaz */
  let son=null;
  addEventListener('pointerdown',e=>{
    const v=window.visualViewport,z=screen.width/innerWidth,cubuk=screen.height-innerHeight*z,u=Math.round((e.screenY-e.clientY*z)*10)/10;
    if(e.pointerType!=='touch'||!matchMedia('(display-mode: standalone)').matches||!v||Math.abs(v.scale-1)>.01||v.offsetTop>1||cubuk>CUBUK||u<0||u>cubuk+1)return;
    if(son&&Math.abs(son.u-u)<=1&&Math.abs(son.y-e.clientY)>100&&String(u)!==oku('y-ust'))yaz('y-ust',u);
    son={u,y:e.clientY};
  },{capture:true,passive:true});
}
