(() => {
 const {$,$$,reduce}=Core;
 const cover=$('.cover'),smooth=reduce?'instant':'smooth';
 let arrival=0;
 try{arrival=Number(sessionStorage.getItem('sb-arrival'));sessionStorage.removeItem('sb-arrival')}catch{}
 if(!reduce&&!location.hash&&scrollY<2&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  const back=Date.now()-arrival<10000;
  const opening=gsap.timeline().set(cover,{display:'flex'})
    .from('.cover b',{scale:back?1:80,duration:back?0:.38,ease:'power3.out'})
    .to(cover,{clipPath:'ellipse(90% 0% at 50% 0%)',duration:.56,ease:'power3.inOut'},back?0:.35)
    .set(cover,{display:'none'})
    .from('.lead',{y:24,duration:.48},.55);
  gsap.set(cover,{clipPath:'ellipse(120% 120% at 50% 0%)'});
  // End the intro promptly even when a throttled tab drops its first frames.
  setTimeout(()=>{if(opening.progress()<1)opening.progress(1)},1150);
 }else cover.style.display='none';
 $$('.case-link').forEach(a=>a.addEventListener('click',e=>{
  if(reduce||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  try{sessionStorage.setItem('sb-arrival',String(Date.now()))}catch{}
  gsap.fromTo(cover,{display:'flex',clipPath:'ellipse(80% 0% at 50% 100%)'},{clipPath:'ellipse(120% 120% at 50% 100%)',duration:.5,ease:'power2.inOut',onComplete:()=>location.assign(a.href)});
 }));
 addEventListener('pageshow',e=>{if(e.persisted)cover.style.display='none'});
 const layers=$$('main>section'),mast=$('header');
 // The top edge and keyboard focus can still recall the navigation.
 addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   if(e.clientY<14)mast.classList.add('recalled');
   else if(e.clientY>innerWidth*.065)mast.classList.remove('recalled');
 },{passive:true});
 Core.menu();
 // Поворот планшета з відкритим меню не має заблокувати сторінку.
 matchMedia('(max-width:1100px)').addEventListener('change',e=>{if(!e.matches&&$('.menu.open'))$('.menu-close').click()});
 let current='';
 function activeSection(){
   mast.classList.toggle('finale',$('#contact').getBoundingClientRect().top<innerHeight*.035);
   const section=layers.filter(s=>s.getBoundingClientRect().top<innerHeight*.34).pop();
   const key=(section?.id==='top'&&scrollY>innerHeight*(innerWidth<=1100&&innerHeight>innerWidth?1.6:1.32))?'works':section?.id;
   if(current===key)return;
   current=key;
   // Панелі браузера на телефоні беруть колір поточної секції.
   const tone=key==='contact'?'#21161f':key==='process'?'#d58a9b':key==='works'?'#1b1916':key==='top'?'#322f1c':'#f0e5db';
   $('meta[name=theme-color]').content=tone;
   document.body.style.backgroundColor=innerWidth<=1100?tone:'';
   $$('header nav a,.menu li a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 }
 addEventListener('scroll',activeSection,{passive:true});activeSection();
 $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   const target=$(a.hash);
   if(!target)return;
   e.preventDefault();
   if(location.hash!==a.hash)history.pushState(null,'',a.hash);
   const y=target.getBoundingClientRect().top+scrollY;
   target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
   scrollTo({top:y,behavior:smooth});
 }));
 const bars=$$('.pr-bar button');
 bars.forEach((btn,i)=>{
  btn.title=btn.getAttribute('aria-label');
  btn.onclick=()=>{const track=$('.pr-track');scrollTo({top:track.getBoundingClientRect().top+scrollY+(track.offsetHeight-innerHeight)*i/5,behavior:smooth})};
 });
 const faq=$$('.questions button'),panel=btn=>btn.parentNode.nextElementSibling;
 faq.forEach((btn,i)=>{
  // Відповіді є в HTML відкритими, згортає їх лише скрипт.
  btn.setAttribute('aria-expanded','false');panel(btn).hidden=true;
  btn.onclick=()=>{
   const next=btn.getAttribute('aria-expanded')==='false';
   faq.forEach(b=>{
    const el=panel(b),on=b===btn&&next;
    if(on===(b.getAttribute('aria-expanded')==='true'))return;
    b.setAttribute('aria-expanded',String(on));
    if(reduce){el.hidden=!on;return}
    gsap.killTweensOf(el);
    if(el.hidden){gsap.set(el,{height:0});el.hidden=false}
    gsap.to(el,{height:on?'auto':0,duration:.43,ease:'power3.inOut',onComplete:()=>el.hidden=!on});
   });
  };
  btn.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();faq[(i+(e.key==='ArrowUp'?-1:1)+faq.length)%faq.length].focus()}};
 });
 const word=$('.word');
 $('.word span').innerHTML=Array.from($('.word span').textContent).map(c=>'<i>'+c+'</i>').join('');
 const letters=$$('.word i,.word b');
 function fit(){
  const desired=$('footer').clientWidth*.9;
  const dot=$('.word b');
  const k=(desired-dot.offsetHeight)/($('.word span').offsetWidth+parseFloat(getComputedStyle(dot).marginLeft));
  word.style.transform='scaleX('+k+')';
  $('.word b').style.transformOrigin='left bottom';
  dot.style.width=dot.offsetHeight/k+'px';
 }
 fit();addEventListener('resize',fit);
 if(!reduce){
  const moves=letters.map(el=>['y','rotation'].map(prop=>gsap.quickTo(el,prop,{duration:.46,ease:'power3.out'})));
  $('footer').onpointermove=e=>{
    const positions=letters.map(el=>el.getBoundingClientRect());
    positions.forEach((r,i)=>{
     const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
     const weight=Math.exp(-(dx*dx+dy*dy)/(.013*innerWidth**2));
     moves[i][0](-innerWidth*.014*weight);moves[i][1](weight*dx*.045);
    });
  };
  $('footer').onpointerleave=()=>gsap.to(letters,{rotation:0,y:0,duration:.82,overwrite:'auto',ease:'elastic.out(1,.48)'});
  const scrub=(trigger,end='top 14%')=>({trigger,start:'top bottom',end,scrub:.32});
  gsap.from('.portrait svg',{rotation:-47,scale:.68,scrollTrigger:scrub('#about')});
  gsap.from('.portrait img',{yPercent:12,scrollTrigger:scrub('#about')});
  gsap.from('.pilates .media',{xPercent:22,rotate:5,scale:.46,transformOrigin:'center',scrollTrigger:scrub('.piece.pilates')});
  gsap.from('.creatives .media',{xPercent:14,rotate:-5,scale:.42,transformOrigin:'center',scrollTrigger:scrub('.piece.creatives')});
  gsap.from('.closing h2',{scale:.83,scrollTrigger:scrub('#contact')});
  gsap.fromTo('.proc41',{backgroundColor:'#de96a4'},{backgroundColor:'#c17188',scrollTrigger:{trigger:'.proc41',start:'top top',end:'bottom bottom',scrub:.4}});
  gsap.fromTo('.closing',{clipPath:'ellipse(74% 69% at 50% 69%)'},{clipPath:'ellipse(115% 115% at 50% 65%)',scrollTrigger:scrub('#contact')});
 }
 document.fonts.ready.then(()=>{fit();ScrollTrigger.refresh()});
})();
