/* Görünüm: Sistem / Açık / Koyu. Cihaza özel, hesaba bağlı değil: localStorage 'y-tema' = 'light' | 'dark' (yoksa telefonun ayarı).
   <head>'de yüklenir ki ekran ilk boyanmadan önce doğru renkte olsun. Renkler css/app.css'te :root[data-theme]. */
function temaUygula(t){
  const r=document.documentElement;
  if(t==='light'||t==='dark')r.dataset.theme=t;else delete r.dataset.theme;
}
try{temaUygula(localStorage.getItem('y-tema'))}catch(x){/* localStorage kapalı: sistem ayarı */}
/* gizlilik.html'de core.js yok (temaCubuk): telefonun durum çubuğu orada da başlık bandının renginde olsun */
function gizCubuk(){
  const b=document.querySelector('.giz>.hd');
  if(b)document.querySelector('meta[name=theme-color]').content=getComputedStyle(b).backgroundColor;
}
addEventListener('load',gizCubuk);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',gizCubuk);
