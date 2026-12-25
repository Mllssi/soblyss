/* SOBLYSS — сторінки кейсів: живі прев'ю, галерея, наступний кейс */
(() => {
const { $, $$, esc } = Core;
const ALT = {
 "mira-desktop": "Головна сторінка концепту MIRA Wedding: наречені у вечірньому світлі та заголовок «Створюємо весілля, що запам'ятовуються»",
 "mira-m-00-hero": "Перший екран мобільної версії MIRA Wedding",
 "mira-m-02-stories": "Весільні історії в мобільній версії MIRA Wedding",
 "mira-m-04-process": "Етапи організації весілля в мобільній версії MIRA Wedding",
 "pilates-s01": "Обкладинка презентації Pilates is the New Luxury",
 "pilates-s02": "Слайд «Це вже не просто тренування, ритуал»",
 "pilates-s03": "Слайд «Три тренди. Одна нова культура»: Care, Slow, Share",
 "pilates-s04": "Слайд «Від реабілітації до культури» з трьома етапами історії методу",
 "pilates-s05": "Слайд Reformer зі схемою тренажера",
 "pilates-s06": "Слайд «Ранок для себе» з розкладом від 08:00 до 10:00",
 "pilates-s07": "Слайд «Простір, який хочеться зберегти в кадрі»",
 "pilates-s08": "Слайд «Обирають ті, хто цінує час»",
 "pilates-s09": "Слайд «Так росте культура» з великою типографікою",
 "pilates-s10": "Слайд «Той самий метод, інше місце в житті»",
 "pilates-s11": "Фінальний слайд «Стиль життя»"
};

Core.init();

/* Живі прев'ю: сайт у справжньому розмірі (1440 або 390 px), масштабований під рамку */
const frames = $$('.viewport[data-w]');
function scaleFrames() {
  frames.forEach(v => {
    const f = $('iframe', v); if (!f) return;
    const w = +v.dataset.w, h = +v.dataset.h, k = v.clientWidth / w;
    f.style.width = w + 'px'; f.style.height = (v.clientHeight / k) + 'px';
    f.style.transform = `scale(${k})`;
  });
}
if (frames.length) {
  scaleFrames(); addEventListener('resize', scaleFrames);
  // The first view works entirely offline. The external site loads on request.
  const live=$('.live');
  const toggle=document.createElement('button');
  toggle.className='btn btn--sm live-toggle';toggle.type='button';
  live.before(toggle);
  const originals=[];
  frames.forEach(v=>{
    const original=$('iframe',v);
    originals.push(original);
    original.remove();
    const holder=document.createElement('div');
    holder.className='proof';
    holder.tabIndex=0; holder.setAttribute('role','region');
    holder.setAttribute('aria-label',original.title);
    v.append(holder);
    const img=name=>'<img loading="lazy" src="../assets/images/work/'+name+'.webp" alt="'+esc(ALT[name])+'">';
    if(v.closest('.deck')){
      let n=0;
      holder.innerHTML='<div class="slide-local"></div><div class="proof-nav"><button aria-label="Попередній слайд"></button><span aria-live="polite"></span><button aria-label="Наступний слайд"></button></div>';
      function change(d){
        n=(n+d+11)%11;
        $('.slide-local',holder).innerHTML=img('pilates-s'+String(n+1).padStart(2,'0'));
        $('.proof-nav span',holder).textContent=(n+1)+' / 11';
      }
      change(0);
      $$('button',holder).forEach((button,i)=>button.onclick=()=>change(i?1:-1));
      holder.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}};
    }else{
      holder.innerHTML=v.closest('.phone')?['00-hero','02-stories','04-process'].map(x=>img('mira-m-'+x)).join(''):img('mira-desktop');
    }
  });
  function toggleMode(online){
    toggle.textContent=online?'Повернутися до макетів':'Увімкнути живе прев’ю';
    toggle.setAttribute('aria-pressed',String(online));
    frames.forEach((v,i)=>{
      const f=originals[i];
      $('.proof',v).hidden=online;
      if(online){f.src=f.dataset.src;v.append(f)}else f.remove();
    });
    scaleFrames();
  }
  toggle.onclick=()=>toggleMode(toggle.getAttribute('aria-pressed')!=='true');
  toggleMode(false);
}

/* Обкладинка: легкий паралакс */
const cover = $('.c-cover img');
if (cover && !Core.reduce) {
  let raf = 0;
  const upd = () => { raf = 0; const r = cover.parentElement.getBoundingClientRect(); const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; cover.style.transform = `translate3d(0,${(p * -6).toFixed(2)}%,0)`; };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
}

/* Галерея: перетягування мишею, кнопки, клавіатура, індикатор */
$$('.gal').forEach(g => {
  const t = $('.gal-track', g), bar = $('.gal-bar', g), prev = $('[data-prev]', g), next = $('[data-next-slide]', g);
  if (!t) return;
  const upd = () => {
    const max = t.scrollWidth - t.clientWidth;
    const vis = t.clientWidth / t.scrollWidth;
    if (bar) bar.style.setProperty('--gp', Math.min(1, vis + (max > 0 ? t.scrollLeft / max : 1) * (1 - vis)).toFixed(3));
    if (prev) prev.disabled = t.scrollLeft < 4;
    if (next) next.disabled = t.scrollLeft > max - 4;
  };
  const step = d => { const f = $('figure', t); t.scrollBy({ left: d * ((f ? f.offsetWidth : 600) + 24), behavior: Core.reduce ? 'auto' : 'smooth' }); };
  prev && prev.addEventListener('click', () => step(-1));
  next && next.addEventListener('click', () => step(1));
  t.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  t.tabIndex = 0;
  t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  let down = false, sx = 0, sl = 0, moved = 0;
  t.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = t.scrollLeft; t.setPointerCapture(e.pointerId); });
  t.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.abs(dx); if (moved > 3) t.classList.add('drag'); t.scrollLeft = sl - dx; });
  const end = () => { if (!down) return; down = false; t.classList.remove('drag'); };
  t.addEventListener('pointerup', end); t.addEventListener('pointercancel', end);
});
})();
