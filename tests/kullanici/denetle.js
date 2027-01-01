// Her adımdan sonra ekranda bir insanın "bozuk" diyeceği şeyler. Tarayıcıda çalışır (page.evaluate); dönen liste boş olmalı.
module.exports = () => {
  if (document.readyState === 'loading') return []; // dil değişti ya da sayfa yenilendi: daha yükleniyor
  const out = [], W = document.documentElement.clientWidth;
  const gorunur = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const ad = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '');
  const ekran = [...document.querySelectorAll('.screen')].filter(gorunur);
  if (ekran.length !== 1) out.push('açık ekran sayısı ' + ekran.length);
  else {
    const g = [...ekran[0].querySelectorAll('.view')];
    if (g.length && g.filter(gorunur).length !== 1) out.push('açık görünüm sayısı ' + g.filter(gorunur).length + ' (' + location.hash + ')');
  }
  const kayar = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true; return false; };
  // Ekran geçişi sürerken görünüm bilerek kayıktır. "finished" da sayılır: yavaş telefonda WebKit geçiş bittikten sonraki kareye kadar öğeyi hâlâ kayık ölçer
  const geciste = document.getAnimations().some(a => a.id === 'gecis');
  if (!geciste) for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    if ((r.right > W + 1 || r.left < -1) && gorunur(e) && !kayar(e)) { out.push('ekrandan taşıyor: ' + ad(e)); break; }
  }
  // Kullanıcının kendi yazdığı metin değil, uygulamanın ürettiği bozuk değerler
  const bozuk = /.{0,30}(\bNaN\b|\bundefined\b|\bnull\b|\[object |Invalid Date|\bInfinity\b).{0,30}/;
  if (bozuk.test(document.body.innerText)) {
    // Y Kelime'deki Almanca "null" sayılmaz: sıfır demek
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const e = w.currentNode.parentElement, m = w.currentNode.data.match(bozuk);
      if (m && gorunur(e) && !e.closest('script,style') && !(m[1] === 'null' && e.closest('#kw') && e.closest('[lang]').lang === 'de')) { out.push('bozuk yazı: ' + m[0]); break; }
    }
  }
  return out;
};
