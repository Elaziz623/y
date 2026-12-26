'use strict';
/* Y Fit › Beslenme › Haftalık plan (#v-hafta): yapay zekâ (Gemini) hedeflere göre 7 günlük menü ve market listesi hazırlar.
   Ücretsiz kotayı korumak için plan saklanır ve 7 gün boyunca tekrar gösterilir; bu sürede en fazla 1 kez yeniden hazırlanabilir.
   Misafirler kullanamaz (aiGen reddeder). Planın bugünkü öğünleri "Bugün ne yesem?" panelinde de çıkar.
   Veri: S.hplan = {d:"YYYY-AA-GG" başlangıç, t, n:1|2 (bu dönemde kaçıncı plan), u:ülke (BA, TR… ya da yazılan ad), og:3|4|5,
                    o:{mt,bz,dis[],bt,sr,sev} yaşam koşulları, fav:bool, nt:not,
                    g:[[{o,n,i,kcal,p,c,f,x?:1 dışarıda}] ×7], l:[{n,bs,m,g,a?}], not}. Ana belgede "hplan" alanında JSON olarak durur. */

/* Ülke: market listesi ve ürünler buna göre seçilir. Varsayılan telefonun saat diliminden/dilinden tahmin edilir. */
const HP_UL=[['BA',T('Bosna-Hersek'),'Bingo, Konzum, Amko','Boşnakça'],['TR',T('Türkiye'),'BİM, A101, Şok, Migros',''],['DE',T('Almanya'),'Aldi, Lidl, Rewe, Edeka','Almanca'],
  ['AT',T('Avusturya'),'Billa, Spar, Hofer, Lidl','Almanca'],['NL',T('Hollanda'),'Albert Heijn, Jumbo, Lidl','Hollandaca'],['FR',T('Fransa'),'Carrefour, Leclerc, Lidl','Fransızca'],
  ['GB',T('Birleşik Krallık'),'Tesco, Sainsbury\'s, Aldi, Lidl','İngilizce'],['US',T('ABD'),'Walmart, Costco, Kroger','İngilizce']];
const HP_TZ={'Europe/Sarajevo':'BA','Europe/Istanbul':'TR','Europe/Berlin':'DE','Europe/Vienna':'AT','Europe/Amsterdam':'NL','Europe/Paris':'FR','Europe/London':'GB'};
function hpGuessUl(){
  try{const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;if(HP_TZ[tz])return HP_TZ[tz];if(/^America\//.test(tz))return 'US'}catch(e){}
  const r=String(navigator.language||'').split('-')[1];
  return HP_UL.some(u=>u[0]===r)?r:'TR';
}
const hpUlName=u=>{const x=HP_UL.find(k=>k[0]===u);return x?x[1]:String(u||'')};
const HP_OG=[[3,T('3 öğün')],[4,T('3 öğün + 1 ara öğün')],[5,T('3 öğün + 2 ara öğün')]];
/* Yaşam koşulları (planla birlikte saklanır, bir dahaki sefere hazır gelir): mutfak, buzdolabı, dışarıda yenen öğünler, bütçe, hazırlık süresi, yenmeyenler */
const HP_MT=[['tam',T('Tam mutfak (ocak ya da fırın)')],['mikro',T('Sadece mikrodalga ya da su ısıtıcısı')],['yok',T('Mutfak yok, hazır yenebilenler')]];
const HP_BZ=[['var',T('Var')],['kucuk',T('Küçük ya da ortak')],['yok',T('Yok')]];
const HP_BT=[['dusuk',T('Düşük')],['orta',T('Orta')],['rahat',T('Rahat')]];
const HP_SR=[[10,T('En fazla 10 dk')],[20,T('20 dk kadar')],[45,T('45 dk ya da daha fazla')]];
const HP_DIS=['Kahvaltı','Öğle','Akşam'];
const HP_O0={mt:'tam',bz:'var',dis:[],bt:'orta',sr:20,sev:''};
const hpLbl=(L,v)=>{const x=L.find(k=>k[0]===v);return x?x[1]:''};
const hpSelH=(id,label,L,v)=>`<label class="fld">${label}<select id="${id}" class="fsel" style="display:block;width:100%;margin-top:4px">${L.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${l}</option>`).join('')}</select></label>`;
/* Kapalı "Yaşam koşulların" başlığının özeti */
const hpKosTxt=O=>[({tam:T('Tam mutfak'),mikro:T('Mikrodalga ya da su ısıtıcısı'),yok:T('Mutfak yok')})[O.mt],({var:T('buzdolabı var'),kucuk:T('küçük buzdolabı'),yok:T('buzdolabı yok')})[O.bz],O.mt==='yok'?'':T`${O.sr} dk`,O.dis.length?T`dışarıda: ${O.dis.map(m=>T(m)).join(', ').toLocaleLowerCase(YEREL)}`:'',T`bütçe ${hpLbl(HP_BT,O.bt).toLocaleLowerCase(YEREL)}`].filter(Boolean).join(' · ');
/* hpSel: seçili gün 0–6; null = bugün (sayfa açılırken plan henüz gelmemiş olabilir) */
let hpSel=null,hpForm=false,hpBusy=false,hpMsg='',hpDraft=null;

const hpAdd=(d,n)=>{const [y,m,x]=d.split('-').map(Number);return fmt(new Date(y,m-1,x+n))};
const hpDays=(a,b)=>{const p=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((p(b)-p(a))/864e5)};
const hpWd=(d,i)=>{const [y,m,x]=d.split('-').map(Number);return new Date(y,m-1,x+i).getDay()};
/* Bugünün plandaki sırası (0–6); plan yoksa ya da süresi geçtiyse -1 */
function hpIdx(){
  const P=S.hplan;
  if(!P||typeof P.d!=='string'||!Array.isArray(P.g))return -1;
  const i=hpDays(P.d,today());
  return i>=0&&i<7&&i<P.g.length?i:-1;
}
/* Planda öğün adı Türkçe saklanır (Kahvaltı, Öğle, Akşam, Ara öğün) */
const HP_OGUN=['Kahvaltı','Öğle','Akşam','Ara öğün'],hpOgun=o=>HP_OGUN.indexOf(o),hpOgAd=o=>HP_OGUN.includes(o)?T(o):o;
/* Planın bugünkü öğünlerinden henüz günlüğe eklenmemiş olanlar */
function hpTodayLeft(){
  const i=hpIdx();if(i<0)return [];
  const done=new Set(dayLog(today()).filter(e=>e.src==='plan').map(e=>e.n));
  return (S.hplan.g[i]||[]).map((m,k)=>({m,k})).filter(x=>!done.has(x.m.n));
}
function hpAddMeal(m){
  fDate=today();
  addEntries([{n:m.n,q:1,kcal:m.kcal,p:m.p,c:m.c,f:m.f}],'plan',hpOgun(m.o));
}
const hpVals=m=>`${T`${nk(m.kcal)} kcal · ${nk(m.p)} g protein${m.c!=null?` · ${T`${nk(m.c)} g karb.`}`:''}${m.f!=null?` · ${T`${nk(m.f)} g yağ`}`:''}`}`;
function hpGoals(c){
  const r=(a,b)=>nk(a)+'–'+nk(b);
  return [`${r(c.kcalLo,c.kcalHi)} kcal`,T`${r(c.protLo,c.protHi)} g protein`].concat(hasRange(c,'carb')?[T`${r(c.carbLo,c.carbHi)} g karb.`]:[],hasRange(c,'fat')?[T`${r(c.fatLo,c.fatHi)} g yağ`]:[]).join(' · ');
}
/* Yapay zekâya gidecek bilgi: hedefler, günler (antrenman günü mü), öğün sayısı, isteğe bağlı sevdiği yemekler ve not */
function hpInfo(c,start,og,fav,note,ul,O){
  const m=MODE(c);
  const o={hedef:{cut:'yağ vermek (kalori açığı)',koru:'kilosunu korumak',bulk:'kas kazanmak (az kalori fazlası)'}[m],
    gunluk_kalori:`${nk(c.kcalLo)}–${nk(c.kcalHi)} kcal`,gunluk_protein:nk(c.protLo)+'–'+nk(c.protHi)+' g'};
  if(hasRange(c,'carb'))o.gunluk_karbonhidrat=nk(c.carbLo)+'–'+nk(c.carbHi)+' g';
  if(hasRange(c,'fat'))o.gunluk_yag=nk(c.fatLo)+'–'+nk(c.fatHi)+' g';
  const x=HP_UL.find(k=>k[0]===ul);
  o.ulke=x?x[1]:ul;if(x){o.yaygin_marketler=x[2];if(x[3])o.yerel_dil=x[3]}
  o.ogun_sayisi=(HP_OG.find(x=>x[0]===og)||HP_OG[1])[1];
  o.gunler=[0,1,2,3,4,5,6].map(i=>{const wd=hpWd(start,i);return {gun:FULL[wd],antrenman:!!PLAN_OF(wd)}});
  if(fav){const f=foodsList().map(x=>x.n).slice(0,25);if(f.length)o.sevdigi_yemekler=f}
  O=Object.assign({},HP_O0,O||{});
  o.mutfak=hpLbl(HP_MT,O.mt);o.buzdolabi=hpLbl(HP_BZ,O.bz);
  if(O.mt!=='yok')o.ogun_hazirlama_suresi=hpLbl(HP_SR,O.sr);
  o.disarida_yenen_ogunler=O.dis.length?O.dis:'yok';
  o.butce=hpLbl(HP_BT,O.bt);
  if(O.sev)o.yemedikleri_ve_alerjileri=O.sev;
  if(note)o.not=note;
  return o;
}

function openHafta(){hpForm=false;hpMsg='';hpDraft=null;hpSel=null;renderHafta()}
function renderHafta(){
  const el=$('hpBody');if(!el||!$('v-hafta').classList.contains('on'))return;
  /* Form açıkken kayıt/yenileme olursa yazılanlar kaybolmasın */
  if($('hpNot'))hpDraft=hpFormVals();
  const c=C(),P=S.hplan,i=hpIdx(),back=`<a class="ghost flink" href="#menu" style="margin-top:14px">${T('Beslenmeye dön')}</a>`;
  if(typeof isGuest==='function'&&isGuest()){
    el.innerHTML=`<div class="card"><p style="margin:0 0 10px" id="hpGuest">${T('Haftalık plan yapay zekâ ile hazırlanır; bunun için hesap gerekiyor. Hesap ekranından ücretsiz hesap oluşturabilirsin, verilerin korunur.')}</p><a class="btn flink" href="#hesap">${T('Hesap oluştur')}</a></div>`+back;
    return;
  }
  if(c.hy&&!cpHedefSor()){el.innerHTML='<p class="mute">'+esc(yukYazi())+'</p>'+back;return}
  if(c.hy&&(i<0||hpForm)){
    el.innerHTML=`<div class="card"><p style="margin:0 0 10px" id="hpHy">${T('Plan, kalori ve protein hedefine göre hazırlanır. Önce birkaç soruyla hedefini hesaplayalım.')}</p><a class="btn flink" href="#hedef">${T('Hedefimi hesapla')}</a></div>${back}`;
    return;
  }
  if(i<0||hpForm){
    const redo=i>=0,d=hpDraft||{ul:P&&P.u||hpGuessUl(),og:P&&P.og||4,fav:P?P.fav!==false:true,nt:P&&P.nt||'',o:Object.assign({},HP_O0,P&&P.o||{})},hasFav=foodsList().length>0,O=d.o;
    el.innerHTML=`<div class="card">
      <p style="margin:0 0 8px">${redo?T('Yeni bir plan hazırlanınca şimdiki plan ve market listesi silinir. Bu dönemde son yeniden hazırlama hakkın bu.'):(P&&P.g?T('Önceki planının süresi doldu.')+' ':'')+T('Hedeflerine göre 7 günlük menü ve market listesi hazırlayalım. Ürünler seçtiğin ülkenin marketlerinde bulunanlardan seçilir.')}</p>
      <p class="fcalc num" id="hpGoal">${T`Hedef: ${esc(hpGoals(c))}`}</p>
      <a class="lk" href="#ayarlar">${T('Hedefleri değiştir')}</a>
      <label class="fld" style="margin-top:12px">${T('Hangi ülkede alışveriş yapıyorsun?')}<select id="hpUl" class="fsel" style="display:block;width:100%;margin-top:4px">${HP_UL.map(([k,l])=>`<option value="${k}"${k===d.ul?' selected':''}>${l}</option>`).join('')}<option value="x"${HP_UL.some(u=>u[0]===d.ul)?'':' selected'}>${T('Başka ülke…')}</option></select></label>
      <label class="fld" id="hpUlX"${HP_UL.some(u=>u[0]===d.ul)?' hidden':''}>${T('Ülke adı')}<input id="hpUlT" maxlength="40" autocomplete="off" value="${HP_UL.some(u=>u[0]===d.ul)?'':esc(d.ul)}" placeholder="${T('Örn. İsviçre')}"></label>
      <label class="fld">${T('Yemediğin ya da alerjin olanlar (isteğe bağlı)')}<input id="hpSev" maxlength="150" autocomplete="off" value="${esc(O.sev)}" placeholder="${T('Örn. balık, mantar, laktoz')}"></label>
      <label class="fld">${T('Günde kaç öğün?')}<select id="hpOg" class="fsel" style="display:block;width:100%;margin-top:4px">${HP_OG.map(([v,l])=>`<option value="${v}"${v===d.og?' selected':''}>${l}</option>`).join('')}</select></label>
      <details class="acl hpkos" id="hpKos"${d.ac?' open':''}><summary><b>${T('Yaşam koşulların')}</b><span class="mute" id="hpKosS">${esc(hpKosTxt(O))}</span></summary><div class="aclb">
      ${hpSelH('hpMt',T('Mutfağın nasıl?'),HP_MT,O.mt)}
      ${hpSelH('hpBz',T('Buzdolabın var mı?'),HP_BZ,O.bz)}
      <div id="hpSrW"${O.mt==='yok'?' hidden':''}>${hpSelH('hpSr',T('Bir öğünü hazırlamaya ne kadar ayırabilirsin?'),HP_SR,O.sr)}</div>
      <div class="fld">${T('Dışarıda yediğin öğünler')} <span class="mute">${T('(yemekhane, kantin, restoran)')}</span><div class="hpdis">${HP_DIS.map(m=>`<label class="ck2"><input type="checkbox" data-hpdis="${m}"${O.dis.includes(m)?' checked':''}> ${T(m)}</label>`).join('')}</div></div>
      ${hpSelH('hpBt',T('Bütçen'),HP_BT,O.bt)}
      </div></details>
      ${hasFav?`<label class="ck2" style="margin-bottom:8px"><input type="checkbox" id="hpFav"${d.fav?' checked':''}> <span>${T('Yemeklerimden uygun olanları plana kat')}<br><span class="mute fsm">${T('Hedefine uyanlardan birkaçı seçilir.')}</span></span></label>`:''}
      <label class="fld">${T('Not (isteğe bağlı)')}<textarea id="hpNot" rows="3" maxlength="300" placeholder="${T('Örn. sabahları çok aç olmam, akşam antrenmandan sonra yerim')}">${esc(d.nt)}</textarea></label>
      <div class="${redo?'f2':''}"><button class="btn" type="button" style="width:100%" id="hpGo"${hpBusy?' disabled':''}>${hpBusy?T('Hazırlanıyor…'):T('Planı hazırla')}</button>${redo?`<button class="ghost" type="button" id="hpCancel">${T('Vazgeç')}</button>`:''}</div>
      <p id="hpMsg" class="ferr" role="status">${esc(hpMsg)}</p>
      <p class="mute fsm" style="margin:8px 0 0">${T('Hedeflerin, notun ve yemek adların plan için Google\'ın Gemini servisine gönderilir. Plan 7 gün saklanır; bu sürede 1 kez yeniden hazırlayabilirsin. Değerler tahmindir.')}</p>
    </div>`+back;
    return;
  }
  hpSel=Math.min(6,Math.max(0,hpSel==null?i:hpSel));
  const day=P.g[hpSel]||[],wd=hpWd(P.d,hpSel),s=sums(day);
  const done=new Set(dayLog(today()).filter(e=>e.src==='plan').map(e=>e.n));
  const chips=P.g.slice(0,7).map((_,k)=>{const dd=hpAdd(P.d,k);return `<button type="button" class="pday${k===hpSel?' on':''}" data-hpd="${k}" aria-pressed="${k===hpSel}"><b>${SHORT[hpWd(P.d,k)]}</b>${k===i?T('Bugün'):+dd.slice(8)}</button>`}).join('');
  const off=c.hy?'':s.kcal<c.kcalLo-150?T('Günün toplamı hedefin biraz altında; bir ara öğün ekleyebilirsin.'):s.kcal>c.kcalHi+150?T('Günün toplamı hedefin biraz üstünde; porsiyonları küçültebilirsin.'):'';
  /* Günlüğe ekleme sadece bugünün sekmesinde: başka günün öğünü yanlışlıkla bugüne yazılmasın */
  const isT=hpSel===i;
  const meals=day.map((m,k)=>{const added=isT&&done.has(m.n);return `<li data-hpm="${k}"><div class="fl"><span class="mute fsm">${esc(hpOgAd(m.o))}${m.x?' · '+T('Dışarıda'):''}</span><br><b>${esc(m.n)}</b>${m.i?`<div class="fsm">${esc(m.i)}</div>`:''}<div class="mute fsm">${hpVals(m)}</div></div>${isT?`<div class="favc"><button class="lk" type="button" data-hpadd aria-label="${esc(m.n)}: ${added?T('eklendi'):T('günlüğe ekle')}"${added?' disabled':''}>${added?T('Eklendi'):T('Ekle')}</button></div>`:''}</li>`}).join('');
  const L=Array.isArray(P.l)?P.l:[],got=L.filter(x=>x.a).length;
  const groups=HAFTA_GRUP.map(g=>[g,L.map((x,k)=>({x,k})).filter(o=>o.x.g===g)]).filter(([,a])=>a.length);
  const list=groups.map(([g,a])=>`<h4 class="hpg">${esc(T(g))}</h4><ul class="hpl">${a.map(({x,k})=>`<li><label class="ck2${x.a?' got':''}"><input type="checkbox" data-hpl="${k}"${x.a?' checked':''}><span><b>${esc(x.n)}</b> <span class="num">${esc(x.m)}</span>${x.bs?` <span class="mute fsm">· ${esc(x.bs)}</span>`:''}</span></label></li>`).join('')}</ul>`).join('');
  const end=hpAdd(P.d,7),lac=!!($('hpLD')&&$('hpLD').open); /* market listesi açıksa yeniden çizince de açık kalır */
  el.innerHTML=`<p class="mute fsm" style="margin:0 0 10px">${esc(pretty(P.d))} – ${esc(pretty(hpAdd(P.d,6)))}${P.u?' · '+esc(hpUlName(P.u)):''}${P.not?' · '+esc(P.not):''}</p>
    <div class="pdays" role="group" aria-label="${T('Plan günleri')}">${chips}</div>
    <div class="card"><h3>${FULL[wd]}${hpSel===i?' '+T('(bugün)'):''}</h3>${PLAN_OF(wd)?`<p class="mute fsm" style="margin:2px 0 0">${T('Antrenman günü')}</p>`:''}
      <ul class="favl favr" id="hpMeals">${meals}</ul>
      <p class="fcalc num" id="hpTot" style="margin-top:10px">${T`Toplam: ${hpVals(s)}`}</p>${off?`<p class="mute fsm" style="margin:0">${off}</p>`:''}
      <p class="mute fsm" style="margin:6px 0 0" id="hpAddHint">${isT?T('Yediğin öğünü günlüğe ekle; porsiyonu sonra değiştirebilirsin.'):T('Bu günün öğünlerini o gün günlüğe ekleyebilirsin.')}</p></div>
    <div class="card aclk"><details class="acl" id="hpLD"${lac?' open':''}><summary><b>${T('Market listesi')}</b><span class="mute"><span id="hpGot">${got} / ${L.length}</span> ${T('alındı')}</span></summary><div class="aclb">
      ${L.length?list:`<p class="mute">${T('Liste boş.')}</p>`}
      ${L.length?`<button class="ghost" type="button" id="hpShare" style="margin-top:10px;width:100%">${T('Listeyi paylaş')}</button>`:''}<p class="mute fsm" id="hpShareMsg" role="status" style="margin:6px 0 0"></p></div></details></div>
    <div style="margin-top:14px">${(P.n||1)<2?`<button class="ghost" type="button" id="hpRedo" style="width:100%">${T('Planı yeniden hazırla')}</button>`:`<p class="mute fsm" style="margin:0">${T`Yeni planı ${esc(pretty(end))} tarihinde hazırlayabilirsin.`}</p>`}</div>`+back;
}

$('hpBody').addEventListener('click',async e=>{
  const t=e.target;
  const dc=t.closest('[data-hpd]');if(dc){hpSel=+dc.dataset.hpd;renderHafta();return}
  const ad=t.closest('[data-hpadd]');
  if(ad){const m=(S.hplan.g[hpSel]||[])[+ad.closest('[data-hpm]').dataset.hpm];if(m)hpAddMeal(m);return}
  if(t.id==='hpRedo'){hpForm=true;hpMsg='';renderHafta();return}
  if(t.id==='hpCancel'){hpForm=false;hpMsg='';hpDraft=null;renderHafta();return}
  if(t.id==='hpShare'){
    const P=S.hplan,txt=`${T('Market listesi')}
${HAFTA_GRUP.map(g=>{const a=P.l.filter(x=>x.g===g&&!x.a);return a.length?'\n'+T(g)+'\n'+a.map(x=>'- '+x.n+(x.bs?' ('+x.bs+')':'')+(x.m?': '+x.m:'')).join('\n'):''}).join('')}`;
    try{
      if(navigator.share){await navigator.share({title:T('Market listesi'),text:txt});return}
      await navigator.clipboard.writeText(txt);$('hpShareMsg').textContent=T('Liste kopyalandı.');
    }catch(x){if(!(x&&x.name==='AbortError')&&$('hpShareMsg'))$('hpShareMsg').textContent=T('Paylaşılamadı.')}
    return;
  }
  if(t.id!=='hpGo'||hpBusy)return;
  const ul=hpUlVal();
  if(!ul){hpMsg=T('Ülke adını yaz.');renderHafta();return}
  const F=hpFormVals(),og=F.og,fav=F.fav,nt=F.nt.trim().slice(0,300),O=F.o;
  const redo=hpIdx()>=0,start=today();
  hpBusy=true;hpMsg=T('Plan hazırlanıyor, 30 saniye kadar sürebilir…');renderHafta();
  try{
    const r=await aiHafta(hpInfo(C(),start,og,fav,nt,ul,O));
    if(!r){hpMsg=T('Plan hazırlanamadı. Tekrar dene.');return}
    S.hplan={d:start,t:Date.now(),n:redo?(S.hplan.n||1)+1:1,u:ul,og,fav,nt,o:O,g:r.g,l:r.l,not:r.not};
    hpForm=false;hpMsg='';hpDraft=null;hpSel=0;
    save();
  }catch(x){hpMsg=aiErrMsg(x,T('Plan hazırlanamadı. Tekrar dene.'))}
  finally{hpBusy=false;renderHafta()}
});
/* Seçili ülke: kod (BA, TR…) ya da "Başka ülke" için yazılan ad */
function hpFormVals(){
  return {ul:hpUlVal(),og:+$('hpOg').value||4,fav:$('hpFav')?$('hpFav').checked:false,ac:$('hpKos').open,nt:$('hpNot').value,
    o:{mt:$('hpMt').value,bz:$('hpBz').value,sr:+$('hpSr').value||20,bt:$('hpBt').value,sev:$('hpSev').value.trim().slice(0,150),
      dis:HP_DIS.filter(m=>{const c=document.querySelector(`[data-hpdis="${m}"]`);return c&&c.checked})}};
}
function hpUlVal(){const v=$('hpUl')?$('hpUl').value:'';return v==='x'?String($('hpUlT').value||'').trim().slice(0,40):v}
$('hpBody').addEventListener('change',e=>{
  if(e.target.closest('#hpKos'))$('hpKosS').textContent=hpKosTxt(hpFormVals().o);
  if(e.target.id==='hpMt'){$('hpSrW').hidden=e.target.value==='yok';return}
  if(e.target.id==='hpUl'){$('hpUlX').hidden=e.target.value!=='x';if(e.target.value==='x')$('hpUlT').focus();return}
  const c=e.target.closest('[data-hpl]');if(!c||!S.hplan||!Array.isArray(S.hplan.l))return;
  const x=S.hplan.l[+c.dataset.hpl];if(!x)return;
  if(c.checked)x.a=1;else delete x.a;
  save();
});
