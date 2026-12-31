/* Bağlantı yokken bütün ekranlarda aynı "Çevrimdışı" işareti: başlık bandının sağında (.cevs; alt uygulamalarda kayıt satırı .cevc bu
   görünüme geçer), başlık kayıp görünmez olunca ekranın köşesinde (#cev). gizlilik.html de kullanır, core.js'e bağlı değildir. */
const cevYok=()=>navigator.onLine===false;
/* Kayıt satırında bağlantıyı söylemeyen durum (hata, "Yazılıyor…") internetsizken bunu da söyler */
const cevEk=m=>cevYok()?T('Çevrimdışı')+' · '+m:m;
(()=>{
  const kose=document.getElementById('cev'),gorunen=new Set();
  const yaz=()=>{const k=cevYok();document.body.classList.toggle('cev',k);kose.textContent=k?T('Çevrimdışı'):''};
  /* Yarısı görünen işaret yeter; kapalı ekranın işareti görünmez sayılır */
  const io=new IntersectionObserver(l=>{
    for(const x of l)gorunen[x.intersectionRatio>=.5?'add':'delete'](x.target);
    kose.classList.toggle('on',!gorunen.size);
  },{threshold:.5});
  for(const e of document.querySelectorAll('.cevs,.cevc'))io.observe(e);
  for(const e of ['online','offline'])window.addEventListener(e,yaz);
  yaz();
})();
