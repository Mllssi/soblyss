/* SOBLYSS V4.1 — процес «від ескізу до готового сайту»
   Один об'єкт: перший екран справжнього сайту MIRA Wedding.
   P — неперервний прогрес від 0 до 5 (шість етапів); стан сцени є чистою функцією P,
   тож вперед і назад рух однаковий. Перехід між етапами займає 65% відрізка, решта — пауза.
   0 Знайомство   олівцевий ескіз промальовується в реальному часі, щойно секція з'являється
   1 Концепція    нерівні лінії випрямляються у wireframe, з'являється модульна сітка
   2 Дизайн       кожна область wireframe по черзі заповнюється справжнім матеріалом
   3 Погодження   з'являються правки, і дизайн на них відповідає: більше повітря, підписи до фото
   4 Розробка     код набирається, курсор наводиться на кнопку і натискає, відкривається форма заявки
   5 Запуск       десктоп трохи зменшується, звільняючи місце смартфону; адреса сайту — справжнє посилання */
(() => {
  const M = window.SBM; if (!M) return;
  const { ease, seg, lerp, clamp, reduce } = M;
  const sec = document.querySelector('.proc41'); if (!sec) return;
  const track = sec.querySelector('.pr-track'), obj = sec.querySelector('.po');
  const IMG = (window.SB_ROOT || '') + 'assets/images/work/';
  const LIVE = 'https://mira-wedding.netlify.app/';
  /* Тексти етапів беремо зі списку .pr-steps у HTML */
  const steps = [...sec.querySelectorAll('.pr-steps li')];
  const NAMES = steps.map(li => li.querySelector('h3').textContent);
  const TEXTS = steps.map(li => li.querySelector('p').textContent);

  /* ---------- Розмітка об'єкта ---------- */
  const X = v => v * 1.6;                                 /* SVG 160×100 у пропорціях рамки 16:10 */
  const CARDS = [[4, 33.3, 'ceremony', 'Історії'], [35.35, 64.65, 'decor', 'Формати'], [66.7, 96, 'together', 'Команда']];
  const NAV = ['Про нас', 'Історії', 'Формати', 'Контакти'];
  obj.innerHTML = `
    <div class="po-desk">
      <div class="po-frame"><div class="bgc"></div>
        <div class="po-grid">${'<i></i>'.repeat(12)}</div>
        <div class="r r-logo">MIRA</div>
        <div class="r r-nav">${NAV.map(n => `<span>${n}</span>`).join('')}</div>
        <div class="r r-btn"><span>Залишити заявку</span></div>
        <div class="r r-hero"><img src="${IMG}mira-ph-hero.webp" alt="" decoding="async"></div>
        <div class="r r-h1">Створюємо весілля,<br><em>що запам’ятовуються</em></div>
        ${CARDS.map(([a, b, f]) => `<div class="r r-card" style="left:${a}%;width:${(b - a).toFixed(2)}%"><img src="${IMG}mira-ph-${f}.webp" alt="" decoding="async"></div>`).join('')}
        ${CARDS.map(([a, , , c]) => `<div class="r r-cap" style="left:${a}%">${c}</div>`).join('')}
        <div class="r r-form"><b>Розкажіть про ваш день</b><i>Ім’я</i><i>Дата весілля</i><s>Надіслати</s></div>
        <svg class="po-sk" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true"><g class="fills"></g><g class="lines"></g></svg>
        <span class="note">тут буде настрій</span>
        <div class="po-bar"><a class="po-url" href="${LIVE}" target="_blank" rel="noopener" tabindex="-1"><i></i>mira-wedding.netlify.app</a></div>
      </div>
      <span class="pin" style="left:46%;top:36%">1<span>Правка: більше повітря</span></span>
      <span class="pin" style="left:22%;top:80%">2<span>Правка: підписи до фото</span></span>
      <div class="code" aria-hidden="true"><span class="ln"><b>&lt;a</b> class=<em>"btn"</em> href=<em>"#form"</em><b>&gt;</b></span><span class="ln">  Залишити заявку</span><span class="ln"><b>&lt;/a&gt;</b></span><span class="ln"> </span><span class="ln">btn.<em>addEventListener</em>(<em>'click'</em>, () =&gt; {</span><span class="ln">  form.classList.add(<em>'open'</em>)</span><span class="ln">})</span></div>
      <svg class="cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#171714" stroke="#FBF7F1" stroke-width="1.4" stroke-linejoin="round"/></svg>
    </div>
    <span class="tagp" data-t="ok">Макет погоджено</span>
    <span class="tagp" data-t="live">Сайт онлайн</span>
    <div class="phone"><img src="${IMG}mira-m-00-hero.webp" alt="" decoding="async"></div>`;
  const $ = s => obj.querySelector(s), $$ = s => [...obj.querySelectorAll(s)];
  const desk = $('.po-desk'), bgc = $('.bgc'), grid = $('.po-grid'), gF = $('.fills'), gL = $('.lines');
  const R = { logo: $('.r-logo'), nav: $('.r-nav'), btn: $('.r-btn'), hero: $('.r-hero'), h1: $('.r-h1'), cards: $$('.r-card'), caps: $$('.r-cap'), form: $('.r-form') };
  const heroImg = $('.r-hero img'), note = $('.note'), pins = $$('.pin'), tags = $$('.tagp'), code = $('.code'), lines = $$('.code .ln'), cur = $('.cur'), phone = $('.phone'), bar = $('.po-bar'), url = $('.po-url'), urlDot = $('.po-url i');

  /* ---------- Ескіз: прямокутники й рядки, які «випрямляються» ---------- */
  const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (g, cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('pathLength', '1'); if (cls) p.setAttribute('class', cls); g.appendChild(p); return p; };
  /* own — до якого справжнього елемента належить форма (коли він проявляється, лінії зникають) */
  const RECTS = [
    { r: [1.2, 1.5, 98.8, 98.5], seed: 1, frame: true },
    { r: [82, 8.6, 96, 13.6], seed: 2, own: 'btn' },
    { r: [4, 17, 96, 65], seed: 3, cross: true, own: 'hero' },
    ...CARDS.map(([a, b], i) => ({ r: [a, 69, b, 88], seed: 4 + i, cross: true, own: 'card' + i }))
  ].map(o => ({ ...o, p: mk(gL), f: o.cross ? mk(gF) : null }));
  const TL = [
    { x0: 4, x1: 11, y: 11.2, w: 1.5, seed: 11, own: 'logo' },
    ...[[47, 52.4], [54.8, 59.4], [61.8, 67.4], [69.8, 76]].map(([a, b], i) => ({ x0: a, x1: b, y: 11.2, w: .9, seed: 12 + i, own: 'nav' })),
    { x0: 8, x1: 37, y: 42.6, w: 3, seed: 20, light: true, own: 'h1' },
    { x0: 8, x1: 43, y: 50.4, w: 3, seed: 21, light: true, own: 'h1' },
    ...CARDS.map(([a], i) => ({ x0: a, x1: a + 12, y: 91.6, w: 1.4, seed: 30 + i, own: 'cap' + i }))
  ].map(o => ({ ...o, p: mk(gL) }));
  const SHAPES = [...RECTS, ...TL];

  function edge(ax, ay, bx, by, amp, s) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const ov = amp * (.9 + rnd(s) * 1.3), j = amp * .5;
    const sx = ax - ux * ov + (rnd(s + 1) - .5) * j, sy = ay - uy * ov + (rnd(s + 2) - .5) * j;
    const ex = bx + ux * ov * .6 + (rnd(s + 3) - .5) * j, ey = by + uy * ov * .6 + (rnd(s + 4) - .5) * j;
    const bow = amp * (rnd(s + 5) - .5) * 2.2, mx = (sx + ex) / 2 - uy * bow, my = (sy + ey) / 2 + ux * bow;
    return `M${X(sx).toFixed(2)} ${sy.toFixed(2)}Q${X(mx).toFixed(2)} ${my.toFixed(2)} ${X(ex).toFixed(2)} ${ey.toFixed(2)}`;
  }
  function rectPath(o, amp) {
    const [x0, y0, x1, y1] = o.r, s = o.seed * 17;
    let d = edge(x0, y0, x1, y0, amp, s) + edge(x1, y0, x1, y1, amp, s + 7) + edge(x1, y1, x0, y1, amp, s + 13) + edge(x0, y1, x0, y0, amp, s + 19);
    if (o.cross) d += edge(x0, y0, x1, y1, amp * 1.3, s + 23) + edge(x1, y0, x0, y1, amp * 1.3, s + 29);
    return d;
  }
  function linePath(o, amp) {
    let d = '';
    for (let i = 0; i <= 14; i++) {
      const k = i / 14, x = lerp(o.x0, o.x1, k);
      const y = o.y + amp * (Math.sin(k * 11 + o.seed) * .9 + Math.sin(k * 23 + o.seed * 2) * .35) * Math.min(1, o.w * 1.2);
      d += (i ? 'L' : 'M') + X(x).toFixed(2) + ' ' + y.toFixed(2);
    }
    return d;
  }
  const PENCIL = [74, 66, 55], WIRE = [196, 187, 174], LIGHT = [251, 247, 241];
  const mixc = (A, B, k) => `rgb(${A.map((c, i) => Math.round(lerp(c, B[i], k))).join(',')})`;

  /* ---------- Олівець у реальному часі: ескіз малюється сам, коли секція з'являється ---------- */
  let drawn = reduce ? 1 : 0, drawing = false;
  function startDraw() {
    if (drawing || drawn >= 1) return; drawing = true;
    const t0 = performance.now(), DUR = 1900;
    const step = now => { drawn = clamp((now - t0) / DUR); paint(curP); if (drawn < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  M.visible(obj, v => { if (v) startDraw(); }, '0px 0px -15% 0px');

  /* ---------- Кадр сцени ---------- */
  let curP = 0;
  const show = (el, k) => { el.style.opacity = k > 0 ? 1 : 0; };
  const reveal = k => `inset(${(100 * (1 - k)).toFixed(2)}% 0 0 0)`, type = k => `inset(-10% ${(100 * (1 - k)).toFixed(2)}% -20% 0)`;
  function paint(P) {
    const wire = ease.io(seg(P, .35, 1));                  /* 0 → 1: ескіз → wireframe */
    const amp = 1.25 * (1 - wire);

    /* 2. Дизайн: кожна область заповнюється по черзі; лінії саме цієї області відходять разом з появою матеріалу */
    const K = {
      hero: ease.io(seg(P, 1.38, 1.9)), logo: ease.out(seg(P, 1.5, 1.85)), nav: ease.out(seg(P, 1.55, 1.9)),
      btn: ease.out(seg(P, 1.62, 1.98)), h1: ease.out(seg(P, 1.7, 2.05)),
      card0: ease.io(seg(P, 1.48, 1.9)), card1: ease.io(seg(P, 1.56, 1.98)), card2: ease.io(seg(P, 1.64, 2.06)),
      /* 3. підписи до фото з'являються лише як відповідь на правку 2 */
      cap0: ease.out(seg(P, 2.78, 3.02)), cap1: ease.out(seg(P, 2.84, 3.08)), cap2: ease.out(seg(P, 2.9, 3.14))
    };
    const frameFade = ease.io(seg(P, 1.4, 1.95));
    /* після етапу «Дизайн» ескізу вже не видно, тож і перемальовувати його не треба */
    const sketch = P < 2.12; gL.style.visibility = gF.style.visibility = sketch ? '' : 'hidden';
    if (sketch) SHAPES.forEach((o, i) => {
      const own = o.own ? K[o.own] : frameFade;
      if (o.r) {
        o.p.setAttribute('d', rectPath(o, amp));
        o.p.style.stroke = mixc(PENCIL, WIRE, wire);
        o.p.style.strokeWidth = (o.frame ? lerp(.45, .3, wire) : lerp(.4, .28, wire)).toFixed(3);
        o.p.style.strokeDasharray = '1 1';
        const dr = clamp(drawn * 1.35 - i * .05);
        o.p.style.strokeDashoffset = (1 - dr).toFixed(4);
        o.p.style.opacity = dr > .004 ? (o.frame ? 1 - wire : 1 - own).toFixed(3) : '0';
        if (o.f) {
          const [x0, y0, x1, y1] = o.r;
          o.f.setAttribute('d', `M${X(x0)} ${y0}H${X(x1)}V${y1}H${X(x0)}Z`);
          o.f.style.fill = '#E6DFD4'; o.f.style.opacity = (wire * (1 - own)).toFixed(3);
        }
      } else {
        o.p.setAttribute('d', linePath(o, amp));
        o.p.style.stroke = o.light ? mixc(PENCIL, LIGHT, wire) : mixc(PENCIL, WIRE, wire);
        o.p.style.strokeWidth = lerp(.36, o.w, wire).toFixed(3);
        /* смуга-заглушка «відступає» зліва направо рівно там, де з'являється справжній текст */
        const d0 = clamp(drawn * 1.4 - .25 - i * .03);
        const vis = d0 * (1 - own);
        o.p.style.strokeDasharray = `${vis.toFixed(4)} 2`;
        o.p.style.strokeDashoffset = (-own).toFixed(4);
        o.p.style.opacity = vis > .004 ? '1' : '0';          /* без «крапок» від круглих кінців нульової лінії */
      }
    });
    grid.style.opacity = (ease.io(seg(P, .5, 1)) * (1 - ease.io(seg(P, 1.35, 1.8)))).toFixed(3);
    note.style.opacity = (drawn > .85 ? seg(drawn, .85, 1) : 0) * (1 - seg(P, .3, .65));
    bgc.style.opacity = frameFade.toFixed(3);

    show(R.hero, K.hero); R.hero.style.clipPath = reveal(K.hero);
    R.cards.forEach((c, i) => { const k = K['card' + i]; show(c, k); c.style.clipPath = reveal(k); });
    [['logo', R.logo], ['nav', R.nav]].forEach(([k, el]) => { el.style.opacity = K[k].toFixed(3); });
    R.btn.style.opacity = K.btn.toFixed(3); R.btn.style.transform = `scale(${lerp(.9, 1, K.btn).toFixed(4)})`;
    show(R.h1, K.h1); R.h1.style.clipPath = type(K.h1);
    R.caps.forEach((c, i) => { const k = K['cap' + i]; show(c, k); c.style.clipPath = type(k); c.style.transform = `translateY(${(30 * (1 - k)).toFixed(1)}%)`; });

    /* 3. Погодження: правка 1 → заголовок отримує більше повітря; правка 2 → з'являються підписи */
    const z = 1 - .04 * ease.io(seg(P, 2.35, 2.7)) + .04 * ease.io(seg(P, 3.35, 3.75));
    const air = ease.io(seg(P, 2.55, 2.85));
    R.h1.style.top = (39 + 3.2 * air).toFixed(2) + '%';
    R.h1.style.lineHeight = (1.02 + .14 * air).toFixed(3);
    pins.forEach((p, i) => {
      const a = ease.back(seg(P, 2.4 + i * .28, 2.62 + i * .28)), b = ease.io(seg(P, 3.12 + i * .05, 3.3 + i * .05));
      p.style.transform = `scale(${Math.max(0, a * (1 - b)).toFixed(3)})`;
    });
    const tOk = seg(P, 3.1, 3.3) * (1 - seg(P, 3.5, 3.7)), tLive = seg(P, 4.6, 4.9);
    tags[0].style.opacity = tOk.toFixed(3); tags[0].style.transform = `translateY(${(30 * (1 - seg(P, 3.1, 3.3))).toFixed(1)}%)`;
    tags[1].style.opacity = tLive.toFixed(3); tags[1].style.transform = `translateY(${(30 * (1 - tLive)).toFixed(1)}%)`;

    /* 4. Розробка: адресний рядок, код набирається, курсор наводить і натискає, відкривається форма */
    const kbar = ease.io(seg(P, 3.35, 3.8));
    bar.style.transform = `translateY(${(-100 * (1 - kbar)).toFixed(2)}%)`;
    const kc = ease.out(seg(P, 3.42, 3.8)) * (1 - ease.io(seg(P, 4.4, 4.7)));
    code.style.opacity = kc.toFixed(3); code.style.transform = `translate3d(${(8 * (1 - kc)).toFixed(2)}%,0,0)`;
    lines.forEach((l, i) => { const k = seg(P, 3.52 + i * .06, 3.6 + i * .06); l.style.clipPath = `inset(0 ${(100 * (1 - k)).toFixed(1)}% 0 0)`; });
    const km = ease.io(seg(P, 3.62, 3.98));
    const cx = lerp(62, 88.6, km), cy = lerp(84, 11.4, km);
    cur.style.opacity = (seg(P, 3.56, 3.64) * (1 - seg(P, 4.35, 4.5))).toFixed(3);
    const press = Math.sin(Math.PI * seg(P, 4.06, 4.14));
    cur.style.transform = `translate(${(cx / 100 * obj.clientWidth).toFixed(1)}px,${(cy / 100 * obj.clientHeight).toFixed(1)}px) scale(${(1 - .18 * press).toFixed(3)})`;
    const hv = ease.io(seg(P, 3.96, 4.06)) * (1 - seg(P, 4.42, 4.6));
    R.btn.style.setProperty('--hv', hv.toFixed(3));
    R.btn.style.transform = `scale(${(lerp(.9, 1, K.btn) * (1 - .05 * press)).toFixed(4)})`;
    const kf = ease.out(seg(P, 4.12, 4.32)) * (1 - ease.io(seg(P, 4.42, 4.62)));
    R.form.style.opacity = kf.toFixed(3); R.form.style.transform = `translate3d(0,${(10 * (1 - kf)).toFixed(2)}%,0)`;
    heroImg.style.transform = `scale(${(1 + .05 * seg(P, 3.4, 5)).toFixed(4)})`;

    /* 5. Запуск: десктоп зменшується, звільняючи місце смартфону; адреса стає справжнім посиланням */
    const kl = ease.io(seg(P, 4.38, 4.92));
    desk.style.transform = `scale(${(z * (1 - .2 * kl)).toFixed(4)})`;
    urlDot.style.transform = `scale(${ease.back(seg(P, 4.5, 4.75)).toFixed(3)})`;
    url.classList.toggle('live', P > 4.6);
    url.tabIndex = P > 4.6 ? 0 : -1;
    const kp = ease.out(seg(P, 4.5, 4.98));
    phone.style.opacity = kp.toFixed(3); phone.style.transform = `translate3d(0,${(14 * (1 - kp)).toFixed(2)}%,0)`;
  }

  /* ---------- Текст етапу: номер, назва й опис змінюються разом, без накладань ---------- */
  const tNum = sec.querySelector('.pr-num b'), tTtl = sec.querySelector('.pr-ttl b'), tDesc = sec.querySelector('.pr-desc p'), bars = [...sec.querySelectorAll('.pr-bar i')];
  let shown = 0, want = 0, busy = false;
  const setText = i => {
    bars.forEach((b,k)=>k===i?b.parentNode.setAttribute('aria-current','step'):b.parentNode.removeAttribute('aria-current'));
    tNum.textContent = String(i + 1).padStart(2, '0'); tTtl.textContent = NAMES[i]; tDesc.textContent = TEXTS[i]; };
  setText(0);
  function swap() {
    if (busy || want === shown) return;
    const to = want, dir = to > shown ? 1 : -1, els = [tNum, tTtl, tDesc];
    if (reduce || !Element.prototype.animate) { setText(want); shown = want; return; }
    busy = true;
    const outs = els.map((el, k) => el.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-45 * dir}%)`, opacity: 0 }], { duration: 108, delay: k * 12, easing: M.css.io, fill: 'forwards' }));
    Promise.all(outs.map(a => a.finished)).then(() => {
      setText(want); shown = want;
      const ins = els.map((el, k) => el.animate([{ transform: `translateY(${45 * dir}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 210, delay: k * 17, easing: M.css.out, fill: 'both' }));
      outs.forEach(a => a.cancel());
      return Promise.all(ins.map(a => a.finished)).then(() => ins.forEach(a => a.cancel()));
    }).finally(() => { busy = false; swap(); });
  }

  /* ---------- Скрол → P ---------- */
  /* Десктоп: закріплена сцена. Телефон і планшет: етапи йдуть звичайним списком, а сцена зверху
     показує той етап, який зараз читають. Жодного додаткового порожнього гортання. */
  const listed = matchMedia('(max-width:1100px)');
  function target() {
    let P;
    if (listed.matches) {
      const line = document.documentElement.clientHeight * .56, tops = steps.map(li => li.getBoundingClientRect().top);
      let i = 0; while (i < 5 && tops[i + 1] <= line) i++;
      P = i + (i < 5 ? clamp((line - tops[i]) / (tops[i + 1] - tops[i])) : 0);
    } else {
      const r = track.getBoundingClientRect();
      P = 5 * clamp(-r.top / (r.height - innerHeight));
    }
    return reduce ? Math.round(P) : P;
  }
  M.scrub(target, P => {
    curP = P; paint(P);
    want = clamp(Math.floor(P + .325), 0, 5); swap();
    /* останній відрізок доходить до кінця разом із фінальним станом, тож індикатор заповнюється повністю */
    bars.forEach((b, i) => b.style.setProperty('--f', (i < 5 ? clamp(P + .325 - i) : clamp((P - 4.325) / .675)).toFixed(3)));
  }, .08);
})();
