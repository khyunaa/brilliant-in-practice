/* Star cursor + glowing trail (54차 별 커서 · 55차 블러 자국, 12.18)
   - Mouse / trackpad only (fine pointer with hover). Touch and pen keep the system behaviour.
   - The cursor is the symbol's star (Stage=Star), 22px tall; its centre is the click point.
     Drawn white on its own fixed canvas with mix-blend-mode: difference, so it reads white on the
     black sections and black on the light ones.
   - The trail is one continuous ribbon along the path the star took — not stamps. It is coloured
     with the hero ring's ramp (orange → cream → sky → blue → navy, the same stops as halftone.js),
     cools and thins as it ages, and fades out over TRAIL.life ms. It sits on a second canvas,
     drawn at half size and softened with a CSS blur, so it reads like the hero's gradient light.
     It starts a little behind the star so the star itself stays clean.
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
  const TRAIL = {
    life: 900,        /* ms a point of the path stays */
    width: 18,        /* px at the head */
    tail: 3,          /* px at the end */
    alpha: .9,
    start: [8, 24],   /* px behind the star where the trail fades in (keeps the star clean) */
    res: .5,          /* trail canvas resolution (the CSS blur hides it) */
    max: 160
  };
  const HOT = 'a[href],button,[role=button],[role=tab],label,summary,select,.tlr,.wc,.ball,[data-copy],[data-goto],[data-filter]';
  const TEXT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,[contenteditable=""],[contenteditable=true]';

  /* hero ring ramp (halftone.js C0–C4), t from 0 (fresh) to 2.6 (gone) */
  const C = [[.93, .36, .20], [.97, .90, .84], [.27, .64, .90], [.13, .33, .80], [.05, .12, .33], [0, 0, 0]];
  const ST = [0, .24, .58, 1, 1.7, 2.6];
  const sm = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
  function ramp(t) {
    let i = 0; while (i < ST.length - 2 && t > ST[i + 1]) i++;
    const k = sm(ST[i], ST[i + 1], t), a = C[i], b = C[i + 1];
    return [0, 1, 2].map(j => Math.round((a[j] + (b[j] - a[j]) * k) * 255));
  }

  const mk = cls => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; };
  const tv = reduce.matches ? null : mk('star-trail');
  const cv = mk('star-cursor');
  const ctx = cv.getContext('2d'), tctx = tv && tv.getContext('2d');
  const root = document.documentElement;

  let W = 0, Hh = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth || innerWidth; Hh = cv.clientHeight || innerHeight;   /* the viewport without scrollbars — same box as clientX / clientY */
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    if (tv) { tv.width = Math.round(W * TRAIL.res); tv.height = Math.round(Hh * TRAIL.res); }
    need();
  }

  let x = -100, y = -100, shown = false, overText = false;
  let scale = 1, target = 1, pressed = false, hot = false;
  const pts = [];                          /* the path: oldest first, {x, y, t} */

  function add(px, py, t) {
    const l = pts[pts.length - 1];
    if (l && Math.hypot(px - l.x, py - l.y) < 3) return;
    pts.push({ x: px, y: py, t });
    if (pts.length > TRAIL.max) pts.shift();
  }
  function move(e) {
    if (e.pointerType && e.pointerType !== 'mouse') { hide(); return; }
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; root.classList.add('has-star'); pts.length = 0; }
    const t = e.target;
    overText = !!(t.closest && t.closest(TEXT));
    hot = !overText && !!(t.closest && t.closest(HOT));
    if (tv && !overText) {
      const now = performance.now();
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (list.length > 1) list.forEach(c => add(c.clientX, c.clientY, now)); else add(x, y, now);
    }
    need();
  }
  function hide() {
    if (!shown) return;
    shown = false; root.classList.remove('has-star'); need();
  }

  function drawStar(px, py, s) {
    ctx.setTransform(dpr * K * s, 0, 0, dpr * K * s, px * dpr - CX * dpr * K * s, py * dpr - CY * dpr * K * s);
    ctx.fill(STAR);
  }

  /* the trail: one quad per segment, sharing edges (no overlaps, no beads at the joints) */
  function drawTrail(now) {
    const r = TRAIL.res;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, tv.width, tv.height);
    while (pts.length && now - pts[0].t > TRAIL.life) pts.shift();
    if (!pts.length) return;
    const p = pts.slice();
    if (shown && !overText) p.push({ x, y, t: now });   /* the head follows the star */
    const n = p.length; if (n < 2) return;
    /* distance from the head, and a normal at each point */
    const dh = new Array(n).fill(0);
    for (let i = n - 2; i >= 0; i--) dh[i] = dh[i + 1] + Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y);
    const nx = [], ny = [], hw = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
      nx[i] = -ty / l; ny[i] = tx / l;
      const u = Math.min(1, (now - p[i].t) / TRAIL.life);
      hw[i] = (TRAIL.tail + (TRAIL.width - TRAIL.tail) * (1 - u)) / 2;
    }
    tctx.setTransform(r, 0, 0, r, 0, 0);
    for (let i = 1; i < n; i++) {
      const a = p[i - 1], b = p[i];
      const u = Math.min(1, (now - (a.t + b.t) / 2) / TRAIL.life);
      const fadeIn = sm(TRAIL.start[0], TRAIL.start[1], (dh[i - 1] + dh[i]) / 2);
      const al = TRAIL.alpha * Math.pow(1 - u, .9) * fadeIn;
      if (al < .01) continue;
      const [R, G, B] = ramp(2.1 * Math.pow(u, 1.1));   /* cream by ~12% of its life, sky ~30%, blue ~50%, navy ~80% */
      tctx.fillStyle = `rgba(${R},${G},${B},${al.toFixed(3)})`;
      tctx.beginPath();
      tctx.moveTo(a.x + nx[i - 1] * hw[i - 1], a.y + ny[i - 1] * hw[i - 1]);
      tctx.lineTo(b.x + nx[i] * hw[i], b.y + ny[i] * hw[i]);
      tctx.lineTo(b.x - nx[i] * hw[i], b.y - ny[i] * hw[i]);
      tctx.lineTo(a.x - nx[i - 1] * hw[i - 1], a.y - ny[i - 1] * hw[i - 1]);
      tctx.closePath(); tctx.fill();
    }
  }

  let raf = 0;
  function need() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    target = pressed ? .85 : hot ? 1.4 : 1;
    scale += (target - scale) * .25;
    if (Math.abs(target - scale) < .002) scale = target;

    if (tv) drawTrail(now);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#fff';
    if (shown && !overText) drawStar(x, y, scale);

    if (pts.length || scale !== target) need();
  }

  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { pressed = true; need(); } }, { passive: true });
  addEventListener('pointerup', () => { pressed = false; need(); }, { passive: true });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) hide(); });   /* left the window */
  addEventListener('blur', hide);
  addEventListener('resize', size);
  fine.addEventListener && fine.addEventListener('change', e => { if (!e.matches) { hide(); cv.remove(); tv && tv.remove(); } });
  size();
})();
