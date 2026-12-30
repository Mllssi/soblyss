(() => {
 const {$,$$,reduce}=Core;
 gsap.registerPlugin(ScrollTrigger);
 /* Чотири складки тканини: готові прозорі зображення (джерело _build/silk.js), рухається лише transform */
 $$('.silk').forEach(el=>{
  el.setAttribute('aria-hidden','true');
  const lazy=el.closest('.shot')?'':'loading="lazy" ';
  el.innerHTML=[0,1,2,3].map(i=>'<span><img alt="" decoding="async" '+lazy+'sizes="(max-width:1100px) 60vw, 114vw" srcset="assets/film/silk-'+i+'-860.webp 860w, assets/film/silk-'+i+'.webp 1720w" src="assets/film/silk-'+i+'.webp"></span>').join('');
 });
 const silkObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('rest',!e.isIntersecting)));
 $$('.silk').forEach(el=>silkObserver.observe(el));
 /* ---------- Відео: грає лише той план, який видно; другий вантажиться після першого екрана ---------- */
 const toggle=$('.motion-toggle'), header=$('header'), videos=$$('.plate video');
 let onscreen=true,paused=reduce,exposed=true,active=0,fading=0;
 function playback(){
  const run=onscreen&&exposed&&!document.hidden&&!paused;
  videos.forEach((v,i)=>{
   if(run&&(i===active||fading)){v.muted=true;v.play().catch(()=>{})}else v.pause();
  });
  document.documentElement.classList.toggle('still',paused);
  toggle.textContent=paused?'Відновити автоматичний рух':'Призупинити автоматичний рух';
 }
 function warm(){if(videos[1].preload==='none'&&!paused){videos[1].preload='auto';videos[1].load()}}
 addEventListener('load',()=>setTimeout(warm,1200));
 function toggleMotion(){
   paused=!paused;warm();playback();
   document.dispatchEvent(new CustomEvent('motionchange',{detail:paused}));
 }
 toggle.onclick=toggleMotion;
 document.addEventListener('keydown',e=>{
   if(e.altKey&&e.code==='KeyM'&&!e.repeat){e.preventDefault();toggleMotion()}
 });
 document.addEventListener('visibilitychange',playback);
 new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;playback()}).observe($('.shot'));
 playback();

 /* ---------- Два плани заголовка. Монтаж короткий і оборотний, на саме гортання не впливає ---------- */
 const full='inset(-15% -30% -18% -10%)',out='inset(-15% -30% -18% 125%)',into='inset(-15% 125% -18% -10%)';
 gsap.set('.two',{visibility:'inherit'});
 const edit=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
  .fromTo('.one>span',{clipPath:full},{clipPath:out,stagger:.035,duration:.34},0)
  .fromTo(videos[1],{opacity:0},{opacity:1,duration:.21},.16)
  .fromTo('.two>span',{clipPath:into},{clipPath:full,duration:.4,stagger:.035},.16);
 let wink=null;
 function cut(next,jump){
  if(next===wink)return;
  if(reduce||wink===null||jump)edit.progress(+next).pause();
  else if(next)edit.play();else edit.reverse();
  wink=next;active=+next;
  clearTimeout(fading);fading=setTimeout(()=>{fading=0;playback()},700);
  playback();
 }

 /* ---------- Сцена ----------
    s = скільки висот екрана прогорнуто. Усі відрізки задані в цих самих одиницях і йдуть лінійно,
    тож однаковий рух пальця чи коліщатка завжди дає однаковий рух сцени, вперед і назад.
    Телефон і десктоп мають власні ключі, а не «прискорений» десктоп. */
 const KEYS={
  wide:{cut:.16,close:[.42,.82],word:[.66,.86],up:[.94,1.22],open:[.90,1.28],fly:[.92,1.34],end:1.35},
  tall:{cut:.12,close:[.34,.66],word:[.54,.72],up:[.76,.96],open:[.72,1.0],fly:[.74,1.04],end:1.05}
 };
 const stage=$('.stage'),shot=$('.shot'),lead=$('.lead'),plate=$('.plate'),intro=$('.intertitle'),iris=$('.iris'),exits=$('.exits'),join=$('.join'),first=$('.mira-wedding .window');
 const small=['<div class="window">'+first.innerHTML+'</div>','<img src="assets/images/work/pilates-s01.webp" alt="">','<div class="pile">'+['cr-d1','cr-d3','cr-x-d'].map(s=>'<img src="assets/images/work/'+s+'.webp" alt="">').join('')+'</div>'];
 exits.innerHTML=SOBLYSS.projects.map((p,i)=>'<a href="#work-'+p.id+'" aria-label="'+Core.esc(p.title)+'">'+small[i]+'</a>').join('');
 $$('img',exits).forEach(img=>{img.alt='';img.loading='eager';img.decoding='async';img.decode?.().catch(()=>{})});
 const cards=$$('a',exits),mira=$('.mira-wedding.piece');
 function syncMira(){
   if(iris.style.visibility!=='visible')return;
   $('.desktop img',exits).style.transform=$('.desktop img',first).style.transform;
   const phones=$$('.pocket img',first);
   $$('.pocket img',exits).forEach((img,i)=>img.classList.toggle('shown',phones[i].classList.contains('shown')));
 }
 mira.addEventListener('miramove',syncMira);
 const compact=matchMedia('(max-width:1100px)');
 const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,step=(x,[a,b])=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
 function lid(cx,cy,rx,ry){
  const n=v=>v.toFixed(1),x=n(cx-rx),r=n(cx+rx),u=n(cy-ry*1.33),b=n(cy+ry*1.33),l=n(cx-rx*.47),q=n(cx+rx*.47),y=n(cy);
  return 'path("M '+x+' '+y+' C '+l+' '+u+' '+q+' '+u+' '+r+' '+y+' C '+q+' '+b+' '+l+' '+b+' '+x+' '+y+' Z")';
 }
 const SPOTS={wide:[[.232,.696,-7,.345],[.556,.63,5,.254],[.825,.72,-5,.226]],tall:[[.40,.568,-5,.68],[.61,.722,4,.64],[.41,.873,-4,.62]]};

 /* Розміри знімаємо лише під час refresh і resize; під час гортання сторінка нічого не вимірює */
 let G=null;
 function measure(){
  const w=stage.offsetWidth,h=stage.offsetHeight,tall=compact.matches&&h>w,r=first.getBoundingClientRect();
  const target={x:r.left+r.width/2,y:r.top+scrollY+r.height/2,w:r.width,h:r.height};
  G={w,h,tall,flies:!compact.matches&&!reduce,k:KEYS[tall?'tall':'wide'],target,cards:SPOTS[tall?'tall':'wide'].map(([x,y,a,sw],i)=>{
   const ew=(tall?Math.min(w,h*.47):w)*sw,eh=ew/(i===1?16/9:1.66);
   /* картка, що летить у кейс, має кінцевий розмір, тож зменшуємо її через scale */
   const bw=!i&&!compact.matches&&!reduce?target.w:ew,bh=!i&&!compact.matches&&!reduce?target.h:eh;
   cards[i].style.width=bw+'px';cards[i].style.height=bh+'px';
   return {x:w*x,y:h*y,a,bw,bh,s:ew/bw};
  })};
 }
 let last=null;
 const set=(el,prop,v)=>{if(el['_'+prop]!==v){el['_'+prop]=v;el.style[prop]=v}};
 function render(force){
  if(!G)return;
  const {w,h,tall,flies,k,target}=G,s=Math.max(0,scrollY/h),end=k.end;
  if(!force&&last!==null&&last>end+1.05&&s>end+1.05){last=s;return}
  cut(s>k.cut,last===null||Math.abs(s-last)>.8);last=s;
  const closing=step(s,k.close),word=step(s,k.word),opening=step(s,k.open),fly=step(s,k.fly),up=step(s,k.up);
  const land=flies?step(s,[end,end+.9]):0,off=Math.max(0,s-end)*h,gone=closing===1;
  header.classList.toggle('on-film',s<mix(k.close[0],k.close[1],.55));
  if(exposed===gone){exposed=!gone;playback()}
  set(shot,'visibility',gone?'hidden':'visible');shot.inert=closing>.5;
  set(join,'opacity',step(s,[end-.05,end+.4]).toFixed(3));
  if(reduce)set(shot,'clipPath','none');
  else if(!gone){
   set(shot,'clipPath',closing?lid(w*mix(.5,tall?.5:.625,closing),h*mix(.5,tall?.44:.376,closing),w*mix(1.1,.045,closing**2),h*.79*(1-closing)):'none');
   set(lead,'opacity',(1-step(closing,[0,.7])).toFixed(3));
   set(lead,'translate',(-6*closing).toFixed(2)+'vw 0');
   set(plate,'transform','translate3d('+(tall?0:-7*closing).toFixed(2)+'vw,'+(closing*6).toFixed(2)+'vh,0)');
  }
  set(intro,'opacity',reduce?String(+gone):word.toFixed(3));
  set(intro,'transform','translate3d(0,'+((1-word)*8-up*21).toFixed(2)+'vh,0) scale('+(1-up*.23).toFixed(4)+')');
  const seen=opening>0&&s<end+1.05&&land<1;
  if((iris.style.visibility==='visible')!==seen){iris.style.visibility=seen?'visible':'hidden';iris.style.opacity=+seen;exits.style.display=seen?'':'none';if(seen)syncMira()}
  const canClick=opening>.67&&land<.15;
  iris.inert=!canClick;set(exits,'pointerEvents',canClick?'auto':'none');
  if(flies)set(first,'opacity',land===1?'1':'0');else set(first,'opacity','');
  if(!seen)return;
  set(iris,'clipPath',reduce||opening===1?'none':lid(w*mix(tall?.5:.625,.5,opening),h*mix(.655,.68,opening),w*(.016+.91*opening**1.72),h*(.218*opening+.425*opening**2)));
  G.cards.forEach((c,i)=>{
   const t=reduce?1:fly;let cx=mix(w*(tall?.5:.625),c.x,t),cy=mix(h*.665,c.y,t),scale=c.s*mix(.75,1,t),turn=c.a*t;
   if(flies){
    if(!i){
     cx=mix(cx,target.x,land);cy=mix(cy,target.y-scrollY+off,land);scale=mix(scale,1,land);turn*=1-land;
    }else{cy+=off*.3;set(cards[i],'opacity',(1-step(land,[.1,.6])).toFixed(3))}
    if(!i)set(cards[i],'borderRadius',((1-land)*1.1/scale).toFixed(2)+'vw');
   }
   set(cards[i],'transform','translate3d('+(cx-c.bw/2).toFixed(1)+'px,'+(cy-c.bh/2).toFixed(1)+'px,0) rotate('+turn.toFixed(2)+'deg) scale('+scale.toFixed(4)+')');
  });
 }
 window.Film={inWorks:()=>Boolean(G)&&scrollY/G.h>mix(G.k.close[0],G.k.close[1],.6)};
 const refresh=()=>{measure();render(true)};
 /* Панелі Safari й Chrome на телефоні змінюють висоту вікна під час гортання: сцену це не перебудовує */
 ScrollTrigger.config({ignoreMobileResize:true});
 let width=innerWidth;
 addEventListener('resize',()=>{if(compact.matches&&innerWidth===width)return;width=innerWidth;refresh()});
 /* Один слухач, один кадр: сцена завжди відповідає точному положенню сторінки */
 let frame=0;
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})},{passive:true});
 ScrollTrigger.addEventListener('refresh',refresh);
 refresh();
})();
