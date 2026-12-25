/* SOBLYSS V4.1 — дрібні зв'язки сторінки
   · великий soblyss. у футері точно від лівого до правого краю екрана
   · «Про мене»: справжні дитячі фото підхоплюються, щойно файли з'являться в assets/images/,
     поки їх немає, стоять акуратні плейсхолдери; фото виглядають з-за літер, коли блок входить у кадр */
(() => {
  const M = window.SBM;

  /* ---------- Тест кольору процесу: ?pc=pink|sand|olive (основний — рожевий) ---------- */
  const pc = new URLSearchParams(location.search).get('pc'), proc = document.querySelector('.proc41');
  if (proc && /^(pink|sand|olive)$/.test(pc || '')) proc.dataset.theme = pc;
  /* ---------- Тест контактної секції: ?fin=a (4 рядки) | ?fin=b («Час створити ваш.» одним рядком на широких) ---------- */
  const fin = new URLSearchParams(location.search).get('fin');
  if (fin === 'a' || fin === 'b') document.documentElement.dataset.fin = fin;

  /* ---------- Футер: напис на всю ширину ----------
     V4.2: розміри беремо з розкладки (offsetLeft/offsetWidth), а не з getBoundingClientRect,
     тож фаза появи літер (translate/scale) не впливає на розрахунок. Межі гліфів — з самого шрифту:
     ліва бокова відстань «s» віднімається, права межа — край рожевої крапки. Ширина — без смуги прокрутки.
     На дуже широких і низьких екранах кегль обмежено висотою, напис тоді стоїть по центру. */
  const fw = document.querySelector('.foot-word');
  const FONT = '"Sofia Sans Extra Condensed"';
  function fitFoot() {
    if (!fw) return;
    fw.style.setProperty('--fw-size', '100px');
    fw.style.marginLeft = '0';
    const kids = [...fw.children], first = kids[0], last = kids[kids.length - 1];
    const left = first.offsetLeft, right = last.offsetLeft + last.offsetWidth;
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '900 100px ' + FONT;
    const m = ctx.measureText('s'), mb = ctx.measureText('b');
    const lsb = m.actualBoundingBoxLeft !== undefined ? Math.max(0, -m.actualBoundingBoxLeft) : 0;
    const width = right - left - lsb;
    const W = document.documentElement.clientWidth;
    const edge = Math.max(10, W * .014);
    let size = 100 * (W - 2 * edge) / width;
    /* висота: від верху «b» до базової лінії не більше ~56% висоти вікна */
    const asc = (mb.actualBoundingBoxAscent || 69) / 100;
    size = Math.min(size, innerHeight * .56 / asc);
    const used = width * size / 100;
    fw.style.setProperty('--fw-size', size.toFixed(2) + 'px');
    fw.style.marginLeft = ((W - used) / 2 - left * size / 100 - lsb * size / 100).toFixed(2) + 'px';
  }
  if (fw) {
    fitFoot();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fitFoot, 120); });
    if (document.fonts) {
      document.fonts.load('900 100px ' + FONT).then(fitFoot, () => {});
      document.fonts.ready.then(fitFoot);
    }
  }

  /* ---------- Послуги: усі картки однієї висоти (за найвищою), щоб стопка лягала рівно ---------- */
  function fitSvc() {
    const cs = [...document.querySelectorAll('.svc-card')]; if (!cs.length) return;
    const st = cs[0].parentElement; st.style.removeProperty('--svc-h');
    if (innerWidth <= 760) return;
    const h = Math.max(...cs.map(c => c.offsetHeight));
    st.style.setProperty('--svc-h', h + 'px');
  }
  fitSvc();
  addEventListener('load', fitSvc);
  let t3; addEventListener('resize', () => { clearTimeout(t3); t3 = setTimeout(fitSvc, 140); });
  if (document.fonts) document.fonts.ready.then(fitSvc);

  /* ---------- Про мене: ім'я на всю ширину сцени, портрет сидить на верхньому краї літер ---------- */
  const about = document.querySelector('.about41');
  const word = about && about.querySelector('.ab-word'), scene = about && about.querySelector('.ab-scene');
  function fitName() {
    if (!word) return;
    scene.style.setProperty('--abw', '100px');
    const w = word.scrollWidth || word.getBoundingClientRect().width;
    const target = scene.clientWidth * .98;
    scene.style.setProperty('--abw', Math.min(320, 100 * target / Math.max(1, w)).toFixed(2) + 'px');
  }
  if (word) {
    fitName();
    let t2; addEventListener('resize', () => { clearTimeout(t2); t2 = setTimeout(fitName, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  }
  /* ---------- Про мене: дитячі фото ---------- */
  if (about) {
    about.querySelectorAll('.ab-kid[data-src]').forEach(f => {
      const img = new Image();
      img.alt = f.dataset.alt || '';
      img.decoding = 'async';
      img.onload = () => { f.prepend(img); f.classList.add('has-photo'); };
      img.src = f.dataset.src;
    });
    if (M && !M.reduce) M.visible(about.querySelector('.ab-scene'), v => { if (v) about.classList.add('in-view'); }, '0px 0px -20% 0px');
    else about.classList.add('in-view');
  }
})();
