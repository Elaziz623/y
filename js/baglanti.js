/* Bağlantı yokken bütün ekranlarda aynı "Çevrimdışı" işareti: başlık bandının sağında (.cevs; alt uygulamalarda kayıt satırı .cevc bu
   görünüme geçer), başlık kayıp görünmez olunca ekranın köşesinde (#cev), not yazarken araç satırının dibinde (.cevn).
   gizlilik.html de kullanır, core.js'e bağlı değildir. */
const cevYok=()=>navigator.onLine===false;
/* Kayıt satırında bağlantıyı söylemeyen durum (hata, "Yazılıyor…") internetsizken bunu da söyler */
const cevEk=m=>cevYok()?T('Çevrimdışı')+' · '+m:m;
(()=>{
  const kose=document.getElementById('cev'),notta=document.querySelector('.cevn'),gorunen=new Set();
  const yaz=()=>{const k=cevYok();document.body.classList.toggle('cev',k);kose.textContent=k?T('Çevrimdışı'):'';yer()};
  /* cevb: başlıktaki işaret görünmüyor, notun araç satırı görünüyor */
  const yer=()=>{
    const satir=notta&&gorunen.has(notta.parentNode),baslik=gorunen.size>(satir?1:0);
    kose.classList.toggle('on',!baslik&&!satir);document.body.classList.toggle('cevb',cevYok()&&!baslik&&!!satir);
  };
  /* Yarısı görünen işaret yeter; kapalı ekranın işareti görünmez sayılır */
  const io=new IntersectionObserver(l=>{for(const x of l)gorunen[x.intersectionRatio>=.5?'add':'delete'](x.target);yer()},{threshold:.5});
  for(const e of document.querySelectorAll('.cevs,.cevc'))io.observe(e);
  if(notta)io.observe(notta.parentNode);
  for(const e of ['online','offline'])window.addEventListener(e,yaz);
  yaz();
})();
