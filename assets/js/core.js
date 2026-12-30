/* SOBLYSS: спільні дрібниці для всіх сторінок і меню */
window.Core = (() => {
  const doc = document.documentElement;
  const mq = q => matchMedia(q).matches;
  const reduce = mq('(prefers-reduced-motion: reduce)');
  const fine = mq('(hover: hover) and (pointer: fine)');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  doc.classList.add('js');
  if (!reduce) doc.classList.add('motion');

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Меню: Escape, клавіатура, повернення фокусу ---------- */
  function menu() {
    const m = $('#menu'), openBtn = $('[aria-controls="menu"]');
    if (!m || !openBtn) return;
    const closeBtn = $('.menu-close', m);
    const outside = $$('body > header, body > main, body > footer');
    let last = null;
    const focusables = () => $$('a[href],button:not([disabled])', m).filter(el => el.offsetParent !== null);
    const set = on => {
      if (on === m.classList.contains('open')) return;
      document.body.classList.toggle('menu-open', on);
      m.classList.toggle('open', on);
      m.setAttribute('aria-hidden', String(!on));
      openBtn.setAttribute('aria-expanded', String(on));
      doc.classList.toggle('menu-lock', on);
      outside.forEach(el => { el.inert = on; });
      if (on) { last = document.activeElement; setTimeout(() => closeBtn.focus(), 60); }
      else { (last && document.contains(last) ? last : openBtn).focus(); }
    };
    openBtn.addEventListener('click', () => set(true));
    closeBtn.addEventListener('click', () => set(false));
    $$('a', m).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => {
      if (!m.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); set(false); }
      if (e.key === 'Tab') {
        const f = focusables(), i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  return { menu, $, $$, esc, reduce, fine };
})();
