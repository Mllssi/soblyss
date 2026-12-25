/* SOBLYSS V4.1 — єдина motion-система
   Одне джерело для всіх анімацій сайту: криві, тривалості, «наздоганяння» скролу,
   годинник для автопрезентацій і спостерігач видимості.
   Без бібліотек: GSAP, Lenis і Flip тут не потрібні, бо скрол лишається нативним,
   а всі сцени описані як чиста функція прогресу (однаково вперед і назад). */
window.SBM = (() => {
  const mq = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const reduce = mq('(prefers-reduced-motion: reduce)');
  const fine = mq('(hover: hover) and (pointer: fine)');

  /* ---------- Криві: ті самі, що в CSS-токенах --ease і --ease-io ---------- */
  const cb = (x1, y1, x2, y2) => {            /* cubic-bezier як у CSS */
    const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = a => 3 * a;
    const f = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
    const d = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
    return x => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 6; i++) { const s = d(t, x1, x2); if (Math.abs(s) < 1e-6) break; t -= (f(t, x1, x2) - x) / s; }
      return f(t, y1, y2);
    };
  };
  const ease = {
    out: cb(.2, .7, .1, 1),          /* --ease: появи, реакції, приземлення */
    io: cb(.65, 0, .25, 1),          /* --ease-io: переміщення між двома станами, шторки, переходи */
    soft: t => -(Math.cos(Math.PI * t) - 1) / 2,   /* рівномірне «перо» для промальовування */
    back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };
  const css = { out: 'cubic-bezier(.2,.7,.1,1)', io: 'cubic-bezier(.65,0,.25,1)' };

  /* ---------- Тривалості (мс) ---------- */
  const dur = { fast: 240, base: 600, slow: 900, page: 720, stagger: 55 };

  /* ---------- Скрол: м'яке «наздоганяння», τ = 0,14 с (≈ scrub 0,8 с) ---------- */
  const SCROLL_TAU = .14;

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Один requestAnimationFrame на всю сторінку; кожна сцена — функція (dt, now) → чи ще рухається */
  const jobs = new Set();
  let raf = 0, prev = 0;
  function frame(now) {
    const dt = Math.min(.05, prev ? (now - prev) / 1000 : 0); prev = now;
    let busy = false;
    jobs.forEach(j => { if (j(dt, now) !== false) busy = true; });
    raf = busy ? requestAnimationFrame(frame) : 0;
    if (!raf) prev = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const add = fn => { jobs.add(fn); kick(); return () => jobs.delete(fn); };

  /* Сцена, прив'язана до скролу: get() повертає цільовий прогрес, apply(p) малює стан.
     Прогрес наздоганяє ціль експоненційно, тож рух плавний і на коліщатку, і на тачпаді. */
  function scrub(get, apply, tau = SCROLL_TAU) {
    let p = get(), last = NaN;
    const job = dt => {
      const target = get();
      p = reduce ? target : p + (target - p) * (1 - Math.exp(-dt / tau));
      if (Math.abs(target - p) < 1e-4) p = target;
      if (p !== last) { apply(p); last = p; }
      return p !== target;
    };
    const wake = () => { jobs.add(job); kick(); };
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', () => { last = NaN; wake(); });
    apply(p); last = p;
    return { wake, set: v => { p = v; last = NaN; wake(); } };
  }

  /* Видимість: колбек отримує true/false; автопрезентації грають лише у видимій області */
  function visible(el, cb, margin = '0px') {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    const io = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { rootMargin: margin, threshold: .15 });
    io.observe(el);
    return io;
  }

  /* Годинник автопрезентації: час іде лише коли грає і видно; зовні можна поставити паузу */
  function clock(render) {
    const c = { t: 0, playing: !reduce, seen: false, user: true };
    const job = dt => {
      if (!(c.playing && c.seen && c.user && !document.hidden)) return false;
      c.t += dt; render(c.t); return true;
    };
    c.set = (k, v) => { c[k] = v; if (c.playing && c.seen && c.user) { jobs.add(job); kick(); } };
    c.seek = t => { c.t = t; render(t); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) c.set('seen', c.seen); });
    render(0);
    return c;
  }

  /* Попереднє завантаження й декодування зображень, щоб перші кадри не «блимали» */
  const decode = srcs => Promise.all(srcs.map(s => new Promise(r => {
    const i = new Image(); i.decoding = 'async'; i.src = s;
    (i.decode ? i.decode() : Promise.reject()).then(r, () => { i.onload = i.onerror = r; if (i.complete) r(); });
  })));

  const store = {
    get: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: k => { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  return { reduce, fine, ease, css, dur, clamp, seg, lerp, add, kick, scrub, visible, clock, decode, store };
})();
