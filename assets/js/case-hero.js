/* SOBLYSS V4.1 — перший екран кейсу
   Продовжує те саме живе прев'ю, з якого виросла обкладинка, з того самого кадру.
   «Повернутися до робіт» запам'ятовує кадр, щоб картка в каталозі підхопила його. */
(() => {
  const M = window.SBM, PV = window.SBPreview; if (!M || !PV) return;
  const doc = document.documentElement, hero = document.querySelector('.case-hero'); if (!hero) return;
  const id = hero.dataset.case, grp = hero.querySelector('.grp'), btn = hero.querySelector('.wk-pause');
  const st = M.store.get('sbCase');
  const fromCard = st && st.id === id && Date.now() - st.at < 15000;
  const render = PV.build(grp, id);
  const clock = M.clock(render);
  clock.playing = true; clock.user = !M.reduce;
  clock.seek(fromCard ? st.t : (M.reduce ? 1.6 : 0));
  doc.classList.add('case-enter');
  M.visible(hero, v => clock.set('seen', v));
  if (btn) {
    const sr = btn.querySelector('.sr-only');
    const label = () => { const p = !clock.user; if (sr) sr.textContent = p ? 'Відтворити' : 'Пауза'; btn.classList.toggle('is-paused', p); btn.title = p ? 'Відтворити' : 'Пауза'; btn.setAttribute('aria-pressed', String(p)); };
    btn.addEventListener('click', () => { clock.set('user', !clock.user); label(); }); label();
  }
  document.querySelectorAll('[data-back]').forEach(a => a.addEventListener('click', e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (!st || st.id !== id) M.store.set('sbCase', { id, y: 0, t: clock.t, at: Date.now() });
    M.store.set('sbBack', { id, t: clock.t, at: Date.now() });
    scrollTo({ top: 0, behavior: 'instant' });
    location.href = a.href.split('#')[0] + (M.store.get('sbBack')?.id === id ? '' : '#work-' + id);
  }));
})();
