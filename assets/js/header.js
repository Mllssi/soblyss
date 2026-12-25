/* SOBLYSS V4.1 — плаваюча шапка: м'яке зменшення висоти після початку скролу
   і фірмова крапка під активним розділом. Пункти меню не зсуваються по горизонталі. */
(() => {
  const mast = document.querySelector('.mast'); if (!mast) return;
  const links = [...mast.querySelectorAll('.pnav a[href^="#"]')];
  const secs = links.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  let ticking = false;
  const check = () => {
    ticking = false;
    mast.classList.toggle('compact', scrollY > 40);
    const y = innerHeight * .4;
    let cur = -1;
    secs.forEach((s, i) => { if (s) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = i; } });
    links.forEach((a, i) => { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
  // The first screen has no active navigation item.
  if(location.hash)requestAnimationFrame(check);
  addEventListener('pageshow',e=>{if(e.persisted)check()});
  addEventListener("resize", check);
})();
