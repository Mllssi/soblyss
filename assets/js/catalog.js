// Розмітка послуг уже є в index.html (див. _build/build.js). Тут лише поведінка колоди.
(() => {
const { $, $$ }=Core;
const visible=SOBLYSS.services.filter(s=>!s.hidden);
const panel=$('[data-services]'),deck=$('.deck',panel),selection=$('.selection',panel);
const buttons=$$('.choice',panel),papers=$$('.paper',deck);
let active=-1,timer;
function select(i,now=false){
 clearTimeout(timer);
 if(i===active&&!now)return;
 const last=active,duration=now||Core.reduce||document.documentElement.classList.contains('still')?0:.56;
 active=i;
 gsap.to(selection,{y:buttons[i].parentNode.parentNode.offsetTop,height:buttons[i].offsetHeight,duration:duration*.57,ease:'power3.out',overwrite:true});
 buttons.forEach((el,j)=>el.setAttribute('aria-expanded',String(j===i)));
 const stack=[i];
 // Four distinct pigments even when the list wraps at the end.
 for(let n=1;n<papers.length;n++){
   const k=(i+n)%papers.length;
   if(!stack.some(j=>papers[k].dataset.tone===papers[j].dataset.tone))stack.push(k);
 }
 papers.forEach((el,j)=>{
  const depth=stack.indexOf(j);
  el.inert=j!==i;
  el.classList.toggle('active',i===j);
  el.setAttribute('aria-hidden',String(i!==j));
  el.turn?.kill();
  gsap.killTweensOf(el);
  if(depth===-1&&j!==last){gsap.set(el,{visibility:'hidden'});return}
  const pos=Math.max(0,depth);
  const pose={xPercent:[0,3.6,7,11][pos],yPercent:[0,-1,-1.5,-.6][pos],rotation:(i%2?[-3.25,1,4.5,7.6]:[-2.2,2.1,5.6,9])[pos]*(small.matches?.6:1),scale:1-pos*.012,rotationY:0};
  const finish=()=>gsap.set(el,{zIndex:5-pos,visibility:depth===-1?'hidden':'visible',...pose});
  if(!duration){finish();return}
  if(j===last){
    el.turn=gsap.timeline({onComplete:finish}).set(el,{zIndex:6})
     .to(el,{rotation:-11,rotationY:-19,xPercent:-21,yPercent:-6,scale:.98,duration:.21,ease:'power2.in'})
     .set(el,{zIndex:depth<0?0:5-pos}).to(el,{...pose,duration:.38,ease:'power3.out'});
  }else{
    if(el.style.visibility==='hidden')gsap.set(el,{xPercent:13,rotation:12,yPercent:-1,scale:.94});
    gsap.set(el,{visibility:'visible',zIndex:5-pos});
    gsap.to(el,{...pose,duration,delay:pos*.023,ease:'power3.inOut'});
  }
 });
}
buttons.forEach((btn,i)=>{
 btn.onpointerenter=e=>{if(e.pointerType==='mouse'){clearTimeout(timer);timer=setTimeout(()=>select(i),115)}};
 btn.onpointerleave=()=>clearTimeout(timer);
 btn.onfocus=()=>select(i);
 btn.onclick=()=>{select(i);reveal()};
 btn.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  const k=e.key==='End'?buttons.length-1:e.key==='Home'?0:(i+(e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length;
  buttons[k].focus();
 };
});
// На телефоні колода стоїть під списком: показуємо її цілком і гортаємо пальцем.
const small=matchMedia('(max-width:1100px)');
function reveal(){
 if(!small.matches)return;
 const extra=deck.getBoundingClientRect().bottom+24-innerHeight;
 if(extra>0)scrollBy({top:Math.min(extra,deck.getBoundingClientRect().top-84),behavior:Core.reduce?'instant':'smooth'});
}
let grab=null;
deck.addEventListener('touchstart',e=>{grab=e.touches.length===1?e.touches[0]:null},{passive:true});
deck.addEventListener('touchend',e=>{
 const end=e.changedTouches[0];if(!small.matches||!grab||!end)return;
 const dx=end.clientX-grab.clientX,dy=end.clientY-grab.clientY;grab=null;
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4)select((active+(dx<0?1:-1)+buttons.length)%buttons.length);
},{passive:true});
function route(){const k=visible.findIndex(s=>'#svc-'+s.id===location.hash);if(k!==-1)select(k,true)}
select(0,true);route();
addEventListener('hashchange',route);
addEventListener('resize',()=>select(active,true));
document.fonts.ready.then(()=>select(active,true));
})();
