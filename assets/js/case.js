/* Сторінки кейсів: скелетони, відео за видимістю та збільшений перегляд. Скрол повністю нативний. */
(() => {
 const {$,$$,reduce}=Core;
 // Скелетон, доки зображення їде
 $$('.ph').forEach(box=>{
  const img=$('img',box);if(!img||img.complete&&img.naturalWidth)return;
  box.classList.add('wait');
  ['load','error'].forEach(t=>img.addEventListener(t,()=>box.classList.remove('wait'),{once:true}));
 });
 // Відео без звуку грає лише на екрані; кнопка зупиняє його
 $$('.clip').forEach(box=>{
  const v=$('video',box),b=$('button',box);let stop=reduce,seen=false;
  const sync=()=>{if(seen&&!stop&&!document.hidden)v.play().catch(()=>{});else v.pause();b.textContent=stop?'Відтворити':'Зупинити'};
  b.onclick=()=>{stop=!stop;sync()};
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()},{threshold:.35}).observe(box);
  document.addEventListener('visibilitychange',sync);sync();
 });
 // Збільшений перегляд. Без JavaScript посилання просто відкриває зображення.
 const links=$$('a.zoom');if(!links.length)return;
 const lb=document.createElement('dialog');lb.className='lb';lb.setAttribute('aria-label','Збільшений перегляд');
 lb.innerHTML='<div class="lb-pic"><img alt=""></div><div class="lb-bar"><span aria-live="polite"></span><div><button type="button" data-d="-1">Назад</button><button type="button" data-d="1">Далі</button><button type="button" data-x>Закрити</button></div></div>';
 document.body.append(lb);
 const pic=$('img',lb),text=$('span',lb);let set=[],at=0,from;
 function show(i){
  at=(i+set.length)%set.length;const img=$('img',set[at]);
  pic.src=set[at].href;pic.alt=img.alt;text.textContent=img.alt;
  const n=set[(at+1)%set.length];new Image().src=n.href;
 }
 links.forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  e.preventDefault();from=a;set=links.filter(x=>x.dataset.set===a.dataset.set);
  $$('[data-d]',lb).forEach(b=>b.hidden=set.length<2);
  show(set.indexOf(a));lb.showModal();document.documentElement.classList.add('menu-lock');$('[data-x]',lb).focus();
 }));
 lb.addEventListener('click',e=>{const d=e.target.dataset.d;if(d)show(at+Number(d));else if('x' in e.target.dataset||e.target.classList.contains('lb-pic'))lb.close()});
 lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(at+(e.key==='ArrowLeft'?-1:1))}});
 let x=null,y=0;
 lb.addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true});
 lb.addEventListener('touchend',e=>{
  if(x===null||visualViewport?.scale>1.05)return;
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)show(at+(dx>0?-1:1));
 });
 lb.addEventListener('close',()=>{document.documentElement.classList.remove('menu-lock');from?.focus({preventScroll:true})});
})();
