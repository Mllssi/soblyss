/* Спільне для головної та кейсів: меню, якорі всередині сторінки, підпис у футері */
(() => {
 const {$,$$,reduce}=Core,smooth=reduce?'instant':'smooth';
 Core.menu();
 // Поворот планшета з відкритим меню не має заблокувати сторінку.
 matchMedia('(max-width:1100px)').addEventListener('change',e=>{if(!e.matches&&$('.menu.open'))$('.menu-close').click()});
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
 fit();addEventListener('resize',fit);document.fonts.ready.then(fit);
 if(!reduce&&Core.fine&&window.gsap){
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
 }
})();
