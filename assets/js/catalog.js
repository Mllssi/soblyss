// Розмітка послуг уже є в index.html (див. _build/build.js). Тут лише точка, де кожна картка зупиняється в стосі.
(() => {
const papers=Core.$$('.deck .paper');
function arrange(){
 // Висока картка спершу показується до низу і лише тоді зупиняється.
 const room=document.documentElement.clientHeight,wide=innerWidth>1100;
 const top=wide?room*.1:76,step=wide?14:8;
 papers.forEach((el,i)=>el.style.setProperty('--stick',Math.min(top+i*step,room-el.offsetHeight-16)+'px'));
}
arrange();
addEventListener('resize',arrange);
document.fonts.ready.then(arrange);
})();
