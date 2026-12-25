(() => {
 const {$,$$,reduce}=Core;
 gsap.registerPlugin(ScrollTrigger);
 // Families of cubic curves, drawn from a shared hem to a second, offset fold.
 const ribbons=[
  ['#edc281',.21,[230,1050,620,767,511,466,965,660,1200,739,1300,236,1630,182],[198,1076,750,738,552,775,970,910,1334,1033,1200,505,1630,608]],
  ['#fd76ad',.83,[220,1120,620,970,667,690,955,822,1347,995,1390,525,1620,533],[215,1150,746,1070,720,1050,985,985,1400,898,1337,1220,1620,880]],
  ['#ec679b',.67,[390,1100,750,765,815,1008,1158,833,1330,740,1320,254,1590,473],[380,1090,726,1030,1050,1180,1239,1036,1518,815,1510,770,1590,585]],
  ['#ffafd0',.4,[564,1056,856,760,1110,951,1287,747,1396,618,1451,760,1602,550],[569,1120,944,900,1158,1000,1400,936,1500,892,1584,736,1640,710]]
 ];
 function draw(el,idx){
  const path=a=>'M'+a.slice(0,2).join(' ')+'C'+a.slice(2).join(' ');
  const shapes=ribbons.map(([colour,strength,a,b],k)=>{
   const name='fold'+idx+k;
   const poly=path(a)+'L'+b.slice(-2).join(' ')+'C'+[10,8,6,4,2,0].map(i=>b.slice(i,i+2).join(' ')).join(' ')+'Z';
   let weave='';
   for(let i=0;i<58;i++){
    const f=i/58;
    const d=path(a.map((p,j)=>(p+(b[j]-p)*f).toFixed(1)));
    weave+='<path d="'+d+'" stroke-width="'+(i===0?1.9:.66)+'" opacity="'+(i===0?.74:(.035+.24*Math.pow(1-f,6)+.095*Math.pow(Math.sin(4*f),8)).toFixed(3))+'"/>';
   }
   return '<defs><linearGradient id="'+name+'" x1="0" y1=".45" x2="1" y2=".66"><stop stop-color="'+colour+'" stop-opacity="0"/><stop offset=".3" stop-color="'+colour+'" stop-opacity=".6"/><stop offset=".51" stop-color="'+colour+'" stop-opacity=".25"/><stop offset=".77" stop-color="'+colour+'" stop-opacity=".8"/><stop offset="1" stop-color="'+colour+'" stop-opacity=".45"/></linearGradient></defs><g fill="none" opacity="'+strength+'"><path fill="url(#'+name+')" d="'+poly+'"/><g stroke="#ffe1df">'+weave+'</g></g>';
  });
  el.setAttribute('aria-hidden','true');
  el.innerHTML=shapes.map(shape=>'<svg viewBox="0 0 1512 945" preserveAspectRatio="none">'+shape+'</svg>').join('');
 }
 $$('.silk').forEach(draw);
 const silkObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('rest',!e.isIntersecting)));
 $$('.silk').forEach(el=>silkObserver.observe(el));
 const toggle=$('.motion-toggle'), header=$('header'), videos=$$('.plate video');
 let onscreen=true,paused=reduce,exposed=true;
 function playback(){
  const run=onscreen&&exposed&&!document.hidden&&!paused;
  videos.forEach(v=>{if(run){v.muted=true;v.play().catch(()=>{})}else v.pause()});
  document.documentElement.classList.toggle('still',paused);
  toggle.textContent=paused?'Відновити автоматичний рух':'Призупинити автоматичний рух';
 }
 function toggleMotion(){
   paused=!paused;playback();
   document.dispatchEvent(new CustomEvent('motionchange',{detail:paused}));
 }
 toggle.onclick=toggleMotion;
 document.addEventListener('keydown',e=>{
   if(e.altKey&&e.code==='KeyM'&&!e.repeat){e.preventDefault();toggleMotion()}
 });
 document.addEventListener('visibilitychange',playback);
 new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;playback()}).observe($('.shot'));
 playback();
 // Keep the two takes registered. Once the cut starts, finish it even on a partial wheel step.
 const full='inset(-15% -30% -18% -10%)',out='inset(-15% -30% -18% 125%)',into='inset(-15% 125% -18% -10%)';
 gsap.set('.two',{visibility:'visible'});
 const edit=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
  .fromTo('.craft',{clipPath:full},{clipPath:out,duration:.39},0)
  .fromTo('.one>span',{clipPath:full},{clipPath:out,stagger:.044,duration:.39},0)
  .fromTo(videos[1],{opacity:0},{opacity:1,duration:.21},.23)
  .fromTo('.two>span',{clipPath:into},{clipPath:full,duration:.46,stagger:.044},.23)
  .fromTo('.two',{xPercent:-5},{xPercent:0,duration:.6},.23);
 let wink=null;
 function cut(p){
  const next=p>(wink ? .265 : .295);
  if(next!==wink){
   if(reduce||wink===null||p>1)edit.progress(+next).pause();
   else if(next)edit.play();else edit.reverse();
   wink=next;
  }
 }
 const top=$('#top'),shot=$('.shot'),intro=$('.intertitle'),iris=$('.iris'),exits=$('.exits'),first=$('.mira-wedding .window');
 const small=['<div class="window">'+first.innerHTML+'</div>','<img src="assets/images/work/pilates-s01.webp" alt="">','<div class="pile">'+['cr-d1','cr-d3','cr-x-d'].map(s=>'<img src="assets/images/work/'+s+'.webp" alt="">').join('')+'</div>'];
 exits.innerHTML=SOBLYSS.projects.map((p,i)=>'<a href="#work-'+p.id+'" aria-label="'+Core.esc(p.title)+'">'+small[i]+'</a>').join('');
 $$('img',exits).forEach(img=>{
   img.loading='eager';
   img.decoding='sync';
   img.decode?.().catch(()=>{});
 });
 const cards=$$('a',exits);
 // Match the current gallery state on the return journey, too.
 const mira=$('.mira-wedding.piece');
 function syncMira(){
   $('.desktop img',exits).style.transform=$('.desktop img',first).style.transform;
   const phones=$$('.pocket img',first);
   $$('.pocket img',exits).forEach((img,i)=>img.classList.toggle('shown',phones[i].classList.contains('shown')));
 }
 mira.addEventListener('miramove',syncMira);
 syncMira();
 const compact=matchMedia('(max-width:1100px)'),stage=$('.stage');
 const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,step=(x,a,b)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
 function lid(w,h,cx,cy,rx,ry){
  const x=cx-rx,r=cx+rx,u=cy-ry*1.33,b=cy+ry*1.33;
  return 'path("M '+x+' '+cy+' C '+(cx-rx*.47)+' '+u+' '+(cx+rx*.47)+' '+u+' '+r+' '+cy+' C '+(cx+rx*.47)+' '+b+' '+(cx-rx*.47)+' '+b+' '+x+' '+cy+' Z")';
 }
 const spots=[[.232,.696,-7,.345],[.556,.63,5,.254],[.825,.72,-5,.226]];
 // На телефоні картки стоять драбинкою під заголовком.
 const ladder=[[.40,.568,-5,.68],[.61,.722,4,.64],[.41,.873,-4,.62]];
 // Телефон: перший і другий стани тримаються довше, а шлях до кейсів коротший.
 const path=[[0,0],[.55,.28],[1.1,.75],[1.5,1.34],[2,2.34]];
 function pace(r){
  for(let i=1;i<path.length;i++)if(r<=path[i][0]){
   const [a,b]=path[i-1],[c,d]=path[i];return b+(d-b)*(r-a)/(c-a);
  }
  return r+.34;
 }
 let ratio=0;
 function render(){
  const w=innerWidth,h=stage.offsetHeight,tall=compact.matches&&h>w,p=tall?pace(scrollY/h):scrollY/h,end=tall?2.34:(top.offsetHeight-h)/h;
  edit.timeScale(tall?.72:1);
  if(p>end+1.25&&ratio>end+1.25)return;
  ratio=p;cut(p);
  const closing=step(p,.75,1.34),reveal=tall?step(p,1.24,1.38):step(p,1.157,1.47),opening=step(p,1.60,2.22),fly=step(p,1.66,2.30),land=step(p,end,end+.95);
  $('.stage').style.setProperty('--join',step(p,end-.07,end+.44));
  const introUp=reduce?+(p>=1.6):step(p,1.47,1.94);
  const gone=p>1.34;
  header.classList.toggle('on-film',p<.96);
  if(exposed===gone){exposed=!gone;playback()}
  shot.style.visibility=gone?'hidden':'visible';shot.inert=p>1.02;
  shot.style.clipPath=reduce||!closing?'none':lid(w,h,w*mix(.5,tall?.5:.625,closing),h*mix(.5,tall?.44:.376,closing),w*mix(1.1,.045,closing**2),h*.79*(1-closing));
  if(!reduce){
   $('.lead').style.opacity=1-step(p,.75,1.08);
   $('.lead').style.marginLeft=(-step(p,.75,1.10)*6)+'vw';
   $('.plate').style.transform='translate('+(tall?0:-7*closing)+'vw,'+(closing*6)+'vh)';
  }
  intro.style.opacity=reduce?+gone:reveal;
  intro.style.transform='translateY('+((1-reveal)*8-introUp*21)+'vh) scale('+(1-introUp*.23)+')';
  iris.style.opacity=p<1.60||p>end+1.1?0:1;
  const canClick=opening>.67&&land<.15;
  iris.inert=!canClick;exits.style.pointerEvents=canClick?'auto':'none';
  const irisCx=w*mix(tall?.5:.625,.5,opening),irisCy=h*mix(.655,.68,opening);
  iris.style.clipPath=reduce||opening===1?'none':lid(w,h,irisCx,irisCy,w*(.016+.91*opening**1.72),h*(.218*opening+.425*opening**2));
  const target=(first.hidden?$('.mira-wedding .recording'):first).getBoundingClientRect();
  const offset=Math.min(1.25,Math.max(0,p-end))*h;
  const dock=land>=.999;
  if(!reduce)first.style.opacity=dock?1:0;
  cards.forEach((el,i)=>{
    const [x,y,a,sw]=(tall?ladder:spots)[i],t=reduce?1:fly;
    let ew=(tall?Math.min(w,h*.47):w)*sw,eh=ew/(i===1?16/9:1.66);
    let cx=mix(w*(tall?.5:.625),w*x,t),cy=mix(h*.665,h*y,t);
    if(i===0&&!reduce){
     ew=mix(ew,target.width,land);eh=mix(eh,target.height,land);
     cx=mix(cx,target.left+target.width/2,land);cy=mix(cy,target.top+target.height/2+offset,land);
    }else if(!reduce){cy+=offset*2.1}
    el.style.width=ew+'px';el.style.height=eh+'px';
    el.style.transform='translate3d('+(cx-ew/2)+'px,'+(cy-eh/2)+'px,0) rotate('+(a*t*(1-land))+'deg) scale('+(reduce?1:mix(.75,1,t))+')';
    el.style.opacity=i===0?(dock||reduce&&land>.2?0:1):1-step(land,.02,.46);
    el.style.borderRadius=(1-land)*(tall?2.6:1.1)+'vw';
  });
  if(!reduce){
   $('.mira-wedding .caption').style.opacity=step(land,.17,.86);
   $('.mira-wedding .transport').style.opacity=step(land,.62,1);
  }
 }
 ScrollTrigger.create({trigger:'#top',start:'top top',end:'bottom top',onUpdate:render,onRefresh:render});
 addEventListener('resize',()=>{ratio=0;render()});
 render();
})();
