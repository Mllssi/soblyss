/* SOBLYSS V4.1 — живі прев'ю робіт
   Кожне прев'ю — це група шарів зі справжніх матеріалів і функція render(t),
   яка малює кадр для моменту t (секунди). Та сама функція працює в картці каталогу,
   у «летючій» обкладинці під час переходу і на першому екрані кейсу,
   тож кадр не перескакує, коли картка перетворюється на сторінку. */
window.SBPreview = (() => {
  const M = window.SBM;
  const { ease, seg, lerp, clamp } = M;
  const IMG = (window.SB_ROOT || '') + 'assets/images/work/';

  /* ---------- Дані: лише справжні роботи ---------- */
  const WORKS = {
    'mira-wedding': {
      tone: 'sand2', ar: 2.05,
      /* зупинки на реальних секціях сторінки (px у файлі 1200×8185): перший екран, про нас, історії, формати, процес, відгуки, цитата, заклик */
      stops: [0, 750, 2378, 3495, 4245, 5375, 6314, 7435], pageH: 8185, screen: 750,
      phone: ['mira-m-00-hero', 'mira-m-02-stories', 'mira-m-04-process'],
      preload: ['mira-desktop.webp', 'mira-m-00-hero.webp', 'mira-m-02-stories.webp', 'mira-m-04-process.webp']
    },
    pilates: {
      tone: 'ink', ar: 1.6,
      slides: ['s01', 's02', 's03', 's04', 's06', 's08', 's10', 's11'],
      preload: ['pilates-s01.webp', 'pilates-s02.webp', 'pilates-s03.webp']
    },
    creatives: {
      tone: 'sand', ar: 1.6,
      /* одна кампанія = три адаптації під різні формати */
      sets: [
        [{ f: 'cr-d1', ar: 9 / 16, k: 'Сторіз 9:16' }, { f: 'cr-d3', ar: 4 / 5, k: 'Пост 4:5' }, { f: 'cr-x-d', ar: 1, k: 'Квадрат 1:1' }],
        [{ f: 'cr-p1', ar: 4 / 5, k: 'Пост 4:5' }, { f: 'cr-p2', ar: 970 / 1280, k: 'Пост 3:4' }, { f: 'cr-p3-banner-16x9', ar: 16 / 9, k: 'Банер 16:9' }],
        [{ f: 'cr-b1', ar: 9 / 16, k: 'Сторіз 9:16' }, { f: 'cr-b2', ar: 3 / 4, k: 'Пост 3:4' }, { f: 'cr-t-b', ar: 4 / 3, k: 'Банер 4:3' }]
      ],
      preload: ['cr-d1.webp', 'cr-d3.webp', 'cr-x-d.webp']
    }
  };

  /* ---------- MIRA: десктоп сам гортає справжній сайт, поруч з'являється смартфон ---------- */
  function mira(g, W) {
    g.innerHTML = `<div class="pv-desk"><div class="scr"><img src="${IMG}mira-desktop.webp" width="1200" height="${W.pageH}" alt="" decoding="async"></div></div>
      <div class="pv-phone"><div class="scr">${W.phone.map(f => `<img src="${IMG}${f}.webp" width="480" height="1039" alt="" decoding="async">`).join('')}</div></div>`;
    const page = g.querySelector('.pv-desk img'), phone = g.querySelector('.pv-phone'), shots = [...phone.querySelectorAll('img')];
    const HOLD = 2.3, GLIDE = 1.9, BACK = 2.1, n = W.stops.length;   /* спокійне гортання: секція встигає прочитатися */
    const cycle = (n - 1) * (HOLD + GLIDE) + HOLD + BACK;
    return t => {
      const u = t % cycle;
      let y;
      const k = Math.floor(u / (HOLD + GLIDE));
      if (k >= n - 1) { const b = seg(u - (n - 1) * (HOLD + GLIDE), HOLD, HOLD + BACK); y = lerp(W.stops[n - 1], 0, ease.io(b)); }
      else { const r = u - k * (HOLD + GLIDE); y = lerp(W.stops[k], W.stops[k + 1], ease.io(seg(r, HOLD, HOLD + GLIDE))); }
      page.style.transform = `translate3d(0,${(-100 * y / W.pageH).toFixed(4)}%,0)`;
      /* смартфон «підходить» лише першого разу, далі стоїть і гортає свої екрани */
      const e = ease.out(seg(t, .5, 1.6));
      phone.style.transform = `translate3d(0,${(18 * (1 - e)).toFixed(3)}%,0)`;
      phone.style.opacity = e.toFixed(3);
      const P = 4.2, idx = Math.floor(t / P), f = ease.io(seg(t % P, P - 1, P));
      shots.forEach((s, i) => {
        const a = idx % shots.length, b = (idx + 1) % shots.length;
        const x = i === a ? -100 * f : i === b ? 100 * (1 - f) : 100;
        s.style.transform = `translate3d(${x.toFixed(3)}%,0,0)`;
      });
    };
  }

  /* ---------- Pilates: слайди справжньої презентації рухаються в просторі ---------- */
  function pilates(g, W) {
    g.innerHTML = `<div class="pv-deck">${W.slides.map(s => `<div class="sl"><img src="${IMG}pilates-${s}.webp" width="1280" height="720" alt="" decoding="async"></div>`).join('')}</div>`;
    const els = [...g.querySelectorAll('.sl')], N = els.length;
    /* «місця» у просторі: -1 пішов, 0 перед глядачем, 1–3 чекають позаду */
    /* активний слайд великий, рівний і без затемнення; наступні чекають позаду, глибина задана масштабом і тоном */
    const SL = [
      { r: -1, x: 30, y: 72, s: .9, a: -5, o: 0, d: 0 },
      { r: 0, x: 45, y: 55, s: 1, a: 0, o: 1, d: 0 },
      { r: 1, x: 60, y: 36, s: .78, a: 3, o: 1, d: .5 },
      { r: 2, x: 71, y: 25, s: .62, a: 5, o: 1, d: .72 },
      { r: 3, x: 79, y: 17, s: .5, a: 7, o: 0, d: .85 }
    ];
    const at = r => {
      if (r <= -1) return SL[0]; if (r >= 3) return SL[4];
      const i = Math.floor(r) + 1, k = r - Math.floor(r), A = SL[i], B = SL[i + 1];
      const o = {}; for (const key of ['x', 'y', 's', 'a', 'o', 'd']) o[key] = lerp(A[key], B[key], k); return o;
    };
    const P = 3.3, MOVE = 1.35;
    return t => {
      const step = Math.floor(t / P), m = ease.io(seg(t % P, P - MOVE, P));
      const head = step + m;
      els.forEach((el, i) => {
        let r = ((i - head) % N + N) % N; if (r > N - 1.5) r -= N;
        const q = at(r);
        el.style.transform = `translate(-50%,-50%) translate3d(${(q.x - 50).toFixed(3)}cqw,${((q.y - 50) / 1.6).toFixed(3)}cqw,0) rotate(${q.a.toFixed(3)}deg) scale(${q.s.toFixed(4)})`;
        el.style.opacity = q.o.toFixed(3);
        el.style.setProperty('--dim', q.d.toFixed(3));
        el.style.zIndex = String(10 - Math.round(r * 2));
      });
    };
  }

  /* ---------- Creatives: кампанії змінюються, кожна у трьох форматах ---------- */
  function creatives(g, W) {
    /* розкладка без перекриттів: пробуємо «ряд» і «висока ліворуч + дві праворуч», беремо ту, де креативи найбільші */
    const H = 100 / 1.6, PAD = 4, SP = 3, AW = 100 - 2 * PAD, AH = H - 2 * PAD * .9;
    const place = set => {
      const ar = set.map(x => x.ar);
      let best = null;
      /* найбільша площа, але без «крихітного» формату поруч із великим: штраф за різницю висот у колонці */
      const keep = (boxes, pair) => { let area = boxes.reduce((a, b) => a + b.w * b.h, 0); if (pair) { const [a, b] = pair.map(i => boxes[i].h); area *= Math.sqrt(Math.min(a, b) / Math.max(a, b)); } if (!best || area > best.area) best = { boxes, area }; };
      /* ряд: однакова висота */
      { const h = Math.min(AH, (AW - 2 * SP) / ar.reduce((a, b) => a + b, 0)); let x = 0; const bx = ar.map(a => { const b = { l: x, t: 0, w: h * a, h }; x += h * a + SP; return b; }); keep(bx); }
      /* одна висока ліворуч, дві інші стовпчиком праворуч */
      /* ліворуч завжди найвужчий формат (сторіз або вертикальний пост), щоб він не губився */
      const narrowest = ar.indexOf(Math.min(...ar));
      for (let L = narrowest; L === narrowest; L++) {
        const rest = [0, 1, 2].filter(i => i !== L);
        for (let k = .3; k <= .71; k += .05) {
          const hl = AH, wl = Math.min(hl * ar[L], AW * .55), hl2 = wl / ar[L];
          const wr = AW - wl - SP, h1 = (hl2 - SP) * k, h2 = hl2 - SP - h1;
          const w1 = Math.min(wr, h1 * ar[rest[0]]), w2 = Math.min(wr, h2 * ar[rest[1]]);
          const bx = []; bx[L] = { l: 0, t: 0, w: wl, h: hl2 };
          bx[rest[0]] = { l: wl + SP, t: 0, w: w1, h: w1 / ar[rest[0]] };
          bx[rest[1]] = { l: wl + SP, t: bx[rest[0]].h + SP, w: w2, h: w2 / ar[rest[1]] };
          keep(bx, rest);
        }
      }
      /* центруємо групу в кадрі */
      const R = Math.max(...best.boxes.map(b => b.l + b.w)), B = Math.max(...best.boxes.map(b => b.t + b.h));
      const ox = (100 - R) / 2, oy = (H - B) / 2;
      return best.boxes.map(b => ({ l: b.l + ox, t: b.t + oy, w: b.w, h: b.h }));
    };
    g.innerHTML = `<div class="pv-cr">${W.sets.map((set, si) => place(set).map((p, i) =>
      `<figure class="cr" data-s="${si}" data-i="${i}" style="left:${p.l.toFixed(3)}%;top:${(p.t * 1.6).toFixed(3)}%;width:${p.w.toFixed(3)}%;height:${(p.h * 1.6).toFixed(3)}%"><img src="${IMG}${set[i].f}.webp" alt="" decoding="async"><figcaption>${set[i].k}</figcaption></figure>`).join('')).join('')}</div>`;
    const figs = [...g.querySelectorAll('.cr')], S = W.sets.length;
    const P = 3.8, OUT = .45, IN = .8, GAP = .09;
    return t => {
      const cur = Math.floor(t / P) % S, nxt = (cur + 1) % S, r = t % P, sw = P - OUT - 2 * GAP - IN, IN0 = sw + OUT * .6;
      figs.forEach(f => {
        const s = +f.dataset.s, i = +f.dataset.i;
        let y = 14, o = 0;
        if (s === cur) {
          const inT = t < P ? ease.out(seg(r, i * GAP, i * GAP + IN)) : 1;
          const out = ease.io(seg(r, sw + i * GAP, sw + i * GAP + OUT));
          y = 14 * (1 - inT) - 10 * out; o = Math.min(inT, 1 - out);
        } else if (s === nxt && r > IN0) {
          const inT = ease.out(seg(r, IN0 + i * GAP, IN0 + i * GAP + IN));
          y = 14 * (1 - inT); o = inT;
        }
        f.style.transform = `translate3d(0,${y.toFixed(3)}%,0)`;
        f.style.opacity = o.toFixed(3);
        f.style.visibility = o < .002 ? 'hidden' : '';
      });
    };
  }

  const BUILD = { 'mira-wedding': mira, pilates, creatives };

  /* Збирає прев'ю в контейнері .grp і повертає render(t) */
  function build(grp, id) {
    const W = WORKS[id]; if (!W || !BUILD[id]) return () => {};
    grp.style.setProperty('--ar', W.ar);
    grp.dataset.pv = id;
    return BUILD[id](grp, W);
  }
  const preload = id => M.decode((WORKS[id] ? WORKS[id].preload : []).map(f => IMG + f));
  return { build, preload, WORKS };
})();
