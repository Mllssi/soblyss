/* SOBLYSS — спільна поведінка для всіх сторінок
   меню · курсор · магнітні кнопки · зміна фону секцій · появи · переходи між сторінками · контакти з data.js */
window.Core = (() => {
  const doc = document.documentElement;
  const mq = q => matchMedia(q).matches;
  const reduce = mq('(prefers-reduced-motion: reduce)');
  const fine = mq('(hover: hover) and (pointer: fine)');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = doc.dataset.root || '';
  const D = window.SOBLYSS || {};
  doc.classList.add('js');
  if (!reduce) doc.classList.add('motion');

  const arrow = '';   /* стрілок-іконок немає: на кнопках лише фірмова крапка */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* у посиланнях з data.js дозволені лише https:, mailto:, tel: і внутрішні шляхи */
  const safeUrl = u => /^(https:|mailto:|tel:|[a-z0-9./#-])/i.test(String(u).trim()) && !/^\s*(javascript|data|vbscript):/i.test(u) ? u : '#';

  /* ---------- Рік у футері. Контакти записує в HTML _build/build.js ---------- */
  function contacts() {
    $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- Меню: Escape, клавіатура, повернення фокусу ---------- */
  function menu() {
    const m = $('#menu'), openBtn = $('[aria-controls="menu"]');
    if (!m || !openBtn) return;
    const closeBtn = $('.menu-close', m);
    const outside = $$('body > header, body > main, body > footer, .sticky-cta');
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

  /* ---------- Курсор: рожева крапка бренду ---------- */
  function cursor() {
    const c = $('.cursor');
    if (!c || !fine || reduce) { if (c) c.remove(); return; }
    const b = $('b', c);
    let x = -100, y = -100, tx = x, ty = y, raf = 0;
    const loop = () => {
      x += (tx - x) * .3; y += (ty - y) * .3;
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY; c.classList.add('on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', () => c.classList.remove('on'));
    /* стани: [data-cursor="текст"] — велика «печатка», посилання й кнопки — кільце, .btn — крапка ховається (у кнопки своя анімація) */
    document.addEventListener('pointerover', e => {
      const big = e.target.closest('[data-cursor]');
      const btn = e.target.closest('.btn,input,textarea,iframe');
      const link = e.target.closest('a,button,summary,[role=button]');
      c.classList.toggle('big', !!big);
      c.classList.toggle('hide', !big && !!btn);
      c.classList.toggle('link', !big && !btn && !!link);
      if (big) b.textContent = big.dataset.cursor;
    });
  }

  /* ---------- Магнітні елементи ---------- */
  function magnetic() {
    if (!fine || reduce) return;
    $$('[data-magnetic]').forEach(el => {
      const k = parseFloat(el.dataset.magnetic) || .25;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * k).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * k * 1.3).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform .7s cubic-bezier(.2,.7,.1,1)'; el.style.transform = '';
        setTimeout(() => { el.style.transition = ''; }, 700);
      });
    });
  }

  /* ---------- Кольори секцій: фон «перетікає», шапка підлаштовується ---------- */
  const theme = { override: null };
  function themes() {
    const secs = $$('[data-theme]').filter(s => !s.closest('.mast,.menu') && s !== document.body);
    const mast = $('.mast'), sticky = $('.sticky-cta'), heroCta = $('[data-hero-cta]'), final = $('.final');
    let ticking = false;
    /* V4.2: фон змінюється не на межі секцій, а посередині порожнього проміжку між контентом сусідніх секцій
       (нижній відступ попередньої + верхній відступ наступної), тож новий колір приходить разом із контентом */
    const top = secs.filter(s => s.parentElement === document.body || s.parentElement.tagName === 'MAIN');
    const at = y => {
      let cur = null, prevEnd = -1e9;
      for (const s of top) {
        const r = s.getBoundingClientRect(), cs = getComputedStyle(s);
        const cTop = r.top + parseFloat(cs.paddingTop);
        const start = prevEnd > -1e9 ? (Math.min(prevEnd, r.top) + cTop) / 2 : r.top;
        /* кінець контенту: для секцій із закріпленою сценою (процес) — низ самої сцени, а не порожній хвіст треку */
        const endSel = s.dataset.themeEnd;
        prevEnd = endSel ? Math.max(...$$(endSel, s).map(e => e.getBoundingClientRect().bottom)) : r.bottom - parseFloat(cs.paddingBottom);
        if (start <= y) cur = s.dataset.theme; else break;
      }
      return cur;
    };
    const check = () => {
      ticking = false;
      const H = innerHeight;
      const t = (theme.override && theme.override('body')) || at(H * .55);
      if (t && document.body.dataset.theme !== t) document.body.dataset.theme = t;
      const th = t;   /* фон видно крізь прозорі секції, тож шапка завжди в кольорі body */
      if (mast && th && mast.dataset.theme !== th) mast.dataset.theme = th;
      if (mast) mast.classList.toggle('solid', scrollY > 40 && !doc.classList.contains('hero-pinned'));
      if (sticky) {
        const past = heroCta ? heroCta.getBoundingClientRect().bottom < 0 : scrollY > H * .6;
        const atEnd = final && final.getBoundingClientRect().top < H * .9;
        sticky.classList.toggle('show', past && !atEnd && !document.body.classList.contains('menu-open'));
      }
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    check();
    theme.refresh = check;
  }

  /* ---------- Появи ---------- */
  function reveals() {
    const els = $$('[data-rv]');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    /* елемент із clip-path не «перетинається» для IntersectionObserver, тому для рядків стежимо за батьком */
    const map = new Map();
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      (map.get(e.target) || []).forEach(el => el.classList.add('in'));
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    els.forEach(el => {
      const t = el.dataset.rv === 'line' ? el.parentElement : el;
      if (!map.has(t)) { map.set(t, []); io.observe(t); }
      map.get(t).push(el);
    });
  }

  /* ---------- Акордеони на <details>: плавне розкриття ---------- */
  function accordions(scope = document) {
    $$('details.acc', scope).forEach(d => {
      if (d.dataset.ready) return; d.dataset.ready = 1;
      const s = $('summary', d), body = $('.acc-b', d);
      if (!s || !body || reduce) return;
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.dataset.anim) return;
        const open = !d.open;
        d.dataset.anim = 1;
        if (open) { d.open = true; d.classList.add('is-open'); }
        else d.classList.remove('is-open');
        const h = body.scrollHeight;
        const a = body.animate(open ? [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }] : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: open ? 520 : 380, easing: 'cubic-bezier(.2,.7,.1,1)' });
        a.onfinish = () => { if (!open) d.open = false; delete d.dataset.anim; };
      });
      if (d.open) d.classList.add('is-open');
    });
  }

  /* ---------- Переходи між сторінками: рожева шторка ---------- */
  function transitions() {
    doc.classList.remove('pt-cover');
    if (reduce) return;
    const key='sb-arrival';
    try {
      const stamp=Number(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (Date.now()-stamp<8000 && performance.getEntriesByType('navigation')[0]?.type!=='back_forward') {
        const name=document.querySelector('.case-hero')?'enter-case':'enter-home';
        doc.classList.add(name);
        const clear=()=>doc.classList.remove(name);
        $('.pt')?.addEventListener('animationend',clear,{once:true});
        addEventListener('pagehide',clear,{once:true});
      }
    } catch { /* The ordinary links still work. */ }
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]');
      if(!a || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target==='_blank')return;
      const url=new URL(a.href,location.href);
      if(url.origin!==location.origin || url.pathname===location.pathname)return;
      try {sessionStorage.setItem(key,String(Date.now()))}catch{}
    },true);
  }

  /* ---------- Кнопка «нагору» ---------- */
  function toTop() {
    $$('[data-top]').forEach(b => b.addEventListener('click', () => {
      scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      const t = $('#top'); if (t) setTimeout(() => t.focus({ preventScroll: true }), reduce ? 0 : 700);
    }));
  }

  /* ---------- Крапка у фінальному заголовку стежить за курсором ---------- */
  function finalDot() {
    const dot = $('.final .fdot'), sec = $('.final');
    if (!dot || !fine || reduce) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const loop = () => { x += (tx - x) * .12; y += (ty - y) * .12; dot.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleY(${1 / 1.12})`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; };
    sec.addEventListener('pointermove', e => {
      const r = dot.getBoundingClientRect(), cx = r.left + r.width / 2 - x, cy = r.top + r.height / 2 - y;
      const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, 260 / d);
      tx = dx / d * Math.min(d * .08, 26) * k + (dx / d) * 4; ty = dy / d * Math.min(d * .08, 26) * k;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    sec.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  /* ---------- Скелетони для фото ---------- */
  function skeletons() {
    $$('.shot img, .pic img, .frame img, .c-cover img, .about-dot img').forEach(img => {
      if (img.complete && img.naturalWidth) return;
      const box = img.closest('.shot,.pic,figure,.c-cover,.about-dot') || img.parentElement;
      box.classList.add('sk', 'sk-done');
      const done = () => box.classList.remove('sk');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function init() {
    skeletons();
    contacts(); menu(); if(doc.querySelector('.cursor')) cursor(); magnetic(); if(document.body.dataset.page !== 'home') themes(); reveals(); accordions(); transitions(); toTop(); finalDot();
  }
  return { init, menu, $, $$, esc, safeUrl, arrow, reduce, fine, root, theme, accordions, reveals, D };
})();
