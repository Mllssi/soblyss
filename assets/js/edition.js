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
    .from('.lead>*',{y:24,duration:.48,stagger:.04,clearProps:'transform'},.5);
  gsap.set(cover,{clipPath:'ellipse(120% 120% at 50% 0%)'});
  // End the intro promptly even when a throttled tab drops its first frames.
  setTimeout(()=>{if(opening.progress()<1)opening.progress(1)},1150);
 }else cover.style.display='none';
 $$('.case-link').forEach(a=>a.addEventListener('click',e=>{
  if(reduce||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  try{sessionStorage.setItem('sb-arrival',String(Date.now()))}catch{}
  gsap.fromTo(cover,{display:'flex',clipPath:'ellipse(80% 0% at 50% 100%)'},{clipPath:'ellipse(120% 120% at 50% 100%)',duration:.36,ease:'power2.inOut',onComplete:()=>location.assign(a.href)});
 }));
 addEventListener('pageshow',e=>{if(e.persisted)cover.style.display='none'});
 const layers=$$('main>section'),mast=$('header');
 // The top edge and keyboard focus can still recall the navigation.
 addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   if(e.clientY<14)mast.classList.add('recalled');
   else if(e.clientY>innerWidth*.065)mast.classList.remove('recalled');
 },{passive:true});
 let current='';
 function activeSection(){
   mast.classList.toggle('finale',$('#contact').getBoundingClientRect().top<innerHeight*.035);
   const section=layers.filter(s=>s.getBoundingClientRect().top<innerHeight*.34).pop();
   const key=(section?.id==='top'&&Film.inWorks())?'works':section?.id;
   if(current===key)return;
   current=key;
   // Панелі браузера на телефоні беруть колір поточної секції.
   const tone=key==='contact'?'#21161f':key==='process'?'#de96a4':key==='works'?'#1b1916':key==='top'?'#322f1c':'#f0e5db';
   $('meta[name=theme-color]').content=tone;
   document.body.style.backgroundColor=innerWidth<=1100?tone:'';
   $$('header nav a,.menu li a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 }
 let queued=0;
 addEventListener('scroll',()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;activeSection()})},{passive:true});activeSection();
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
 if(!reduce)gsap.matchMedia().add('(min-width:1101px)',()=>{
  // Лише десктоп і лише transform: роботи доїжджають на місце, але не зникають і не лишають порожнечі.
  const scrub=trigger=>({trigger,start:'top bottom',end:'top 20%',scrub:.2});
  gsap.from('.portrait svg',{rotation:-47,scale:.8,scrollTrigger:scrub('#about')});
  gsap.from('.pilates .media',{xPercent:9,rotate:2,scale:.88,scrollTrigger:scrub('.piece.pilates')});
  gsap.from('.creatives .media',{xPercent:7,rotate:-2,scale:.88,scrollTrigger:scrub('.piece.creatives')});
 });
 document.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
