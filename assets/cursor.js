/* Star cursor + fading trail (54차, 12.18)
   - Mouse / trackpad only (fine pointer with hover). Touch and pen keep the system behaviour.
   - The cursor is the symbol's star (Stage=Star), 22px tall; its centre is the click point.
   - Drawn white on one fixed canvas with mix-blend-mode: difference, so it reads white on the
     black sections and black on the light ones — the UI stays black and white.
   - Moving leaves a small star every TRAIL.gap px; each one shrinks and fades over TRAIL.life ms.
   - Over links / buttons the star grows (1.4×), while pressed it shrinks (0.85×).
   - Over text fields the star hides and the normal text cursor shows.
   - Reduced motion: the star only, no trail. */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches) return;
  const path = document.querySelector('#slot .srv-s path');
  if (!path || !window.Path2D) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const STAR = new Path2D(path.getAttribute('d'));
  const CX = 68.903, CY = 25.114;          /* star centre S in the 100 box */
  const H = 22, K = H / 33.98;             /* star is 33.98 units tall → 22px */
  const TRAIL = { gap: 9, life: 800, size: .55, alpha: .55, max: 90 };
  const HOT = 'a[href],button,[role=button],[role=tab],label,summary,select,.tlr,.wc,.ball,[data-copy],[data-goto],[data-filter]';
  const TEXT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,[contenteditable=""],[contenteditable=true]';

  const cv = document.createElement('canvas');
  cv.className = 'star-cursor';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const root = document.documentElement;

  let W = 0, Hh = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth || innerWidth; Hh = cv.clientHeight || innerHeight;   /* the viewport without scrollbars — same box as clientX / clientY */
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    need();
  }

  let x = -100, y = -100, shown = false, overText = false;
  let scale = 1, target = 1, pressed = false, hot = false;
  let lx = null, ly = null;                /* where the last trail star was left */
  const trail = [];

  function stamp(px, py, now) {
    trail.push({ x: px, y: py, t: now });
    if (trail.length > TRAIL.max) trail.shift();
  }
  function move(e) {
    if (e.pointerType && e.pointerType !== 'mouse') { hide(); return; }
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; root.classList.add('has-star'); lx = x; ly = y; }
    const t = e.target;
    overText = !!(t.closest && t.closest(TEXT));
    hot = !overText && !!(t.closest && t.closest(HOT));
    if (!reduce.matches && !overText) {
      const now = performance.now();
      let dx = x - lx, dy = y - ly, dist = Math.hypot(dx, dy);
      if (dist >= TRAIL.gap) {               /* even spacing, even on fast moves */
        const n = Math.min(Math.floor(dist / TRAIL.gap), 8);
        for (let i = 1; i <= n; i++) stamp(lx + dx * i / n, ly + dy * i / n, now);
        lx = x; ly = y;
      }
    } else { lx = x; ly = y; }
    need();
  }
  function hide() {
    if (!shown) return;
    shown = false; root.classList.remove('has-star'); need();
  }

  const ease = u => 1 - Math.pow(1 - u, 3);
  function draw(px, py, s, a) {
    ctx.globalAlpha = a;
    ctx.setTransform(dpr * K * s, 0, 0, dpr * K * s, px * dpr - CX * dpr * K * s, py * dpr - CY * dpr * K * s);
    ctx.fill(STAR);
  }

  let raf = 0;
  function need() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    target = pressed ? .85 : hot ? 1.4 : 1;
    scale += (target - scale) * .25;
    if (Math.abs(target - scale) < .002) scale = target;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#fff';

    while (trail.length && now - trail[0].t > TRAIL.life) trail.shift();
    for (const p of trail) {
      const u = Math.min(1, (now - p.t) / TRAIL.life);
      draw(p.x, p.y, TRAIL.size * (1 - .7 * ease(u)), TRAIL.alpha * (1 - u) * (1 - u));
    }
    if (shown && !overText) draw(x, y, scale, 1);
    ctx.globalAlpha = 1;

    if (trail.length || scale !== target) need();
  }

  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { pressed = true; need(); } }, { passive: true });
  addEventListener('pointerup', () => { pressed = false; need(); }, { passive: true });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) hide(); });   /* left the window */
  addEventListener('blur', hide);
  addEventListener('resize', size);
  fine.addEventListener && fine.addEventListener('change', e => { if (!e.matches) { hide(); cv.remove(); } });
  size();
})();
