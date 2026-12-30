// Розмітка послуг уже є в index.html (див. _build/build.js). Тут лише точка, де кожна картка зупиняється в стосі.
// На телефоні й планшеті картки йдуть звичайним списком, без стосу.
(() => {
const papers=Core.$$('.deck .paper'),wide=matchMedia('(min-width:1101px)');
function arrange(){
 if(!wide.matches)return;
 const room=document.documentElement.clientHeight,heights=papers.map(el=>el.offsetHeight);
 papers.forEach((el,i)=>el.style.setProperty('--stick',Math.min(room*.1+i*14,room-heights[i]-16)+'px'));
}
arrange();
addEventListener('resize',arrange);
document.fonts.ready.then(arrange);
})();
