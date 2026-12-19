/* Star cursor + comet tail (54차 별 커서 · 55차 블러 자국 · 56차 혜성 꼬리, 12.18–19)
   - Mouse / trackpad only (fine pointer with hover). Touch and pen keep the system behaviour.
   - The cursor is the symbol's star (Stage=Star), 22px tall; its centre is the click point.
     Drawn white on its own fixed canvas with mix-blend-mode: difference, so it reads white on the
     black sections and black on the light ones.
   - 56차: the tail is a chain that follows the star (each link eases toward the one ahead), so it
     stays attached to the star — long when the star moves fast, short when slow, and it folds back
     into the star when the mouse stops. It is not paint left on the page.
     One colour story, by place on the tail (it does not change over time): blue at the star →
     a faint red at the end. Thick at the star, thin at the end, blurred inside the canvas
     (TAIL.blur) — then the star's own shape is cut out of the glow, so the star sits on its tail
     and still reads clean white / black.
   - When the star moves fast it turns its flight direction (the long head arm) toward where it is
     going and stretches a little along it — the same idea as the hero intro — then eases back to
     its resting angle when it slows down.
   - Over links / buttons the star grows (1.4×), while pressed it shrinks (0.85×).
   - Over text fields the star hides and the normal text cursor shows.
   - Reduced motion: the star only — no tail, no turning or stretching. */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches) return;
  const path = document.querySelector('#slot .srv-s path');
  if (!path || !window.Path2D) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const STAR = new Path2D(path.getAttribute('d'));
  const CX = 50.55, CY = 47.23;            /* star centre in the 100 box (58차: KEEP — the star sits in the middle) */
  const H = 22, K = H / 20.29;             /* the KEEP star is 20.29 units tall → 22px */
  const FLIGHT = -Math.PI / 3;             /* the star's resting flight direction (−60°, up-right) */
  const TAIL = {
    links: 22,        /* points in the chain */
    follow: .42,      /* how far each link moves toward the one ahead per 60fps frame */
    len: 340,         /* px — never drawn longer than this */
    width: 30,        /* px at the star (the blur spreads it) */
    end: 2,           /* px at the end */
    alpha: 1,
    blur: 20,         /* px (was 9 in 55차) */
    near: [42, 107, 235],   /* blue at the star — hero royal blue, a touch brighter */
    far: [237, 92, 51],     /* red at the end — hero rim orange-red #ED5C33, faint */
    start: [10, 30],  /* only if the browser cannot blur inside a canvas: px behind the star where the tail fades in */
    res: .5           /* tail canvas resolution (the blur hides it) */
  };
  const FLY = { from: .35, to: 1.6, stretch: .3 };   /* speed px/ms where turning starts / is full, extra length */
  const HOT = 'a[href],button,[role=button],[role=tab],label,summary,select,.tlr,.wc,.ball,[data-copy],[data-goto],[data-filter]';
  const TEXT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,[contenteditable=""],[contenteditable=true]';

  const sm = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  const mk = cls => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; };
  const tv = RM ? null : mk('star-trail');
  const cv = mk('star-cursor');
  const ctx = cv.getContext('2d'), tctx = tv && tv.getContext('2d');
  const buf = tv && document.createElement('canvas'), bctx = buf && buf.getContext('2d');
  /* blur inside the canvas when we can (then the star can be cut out sharply); otherwise blur the layer in CSS */
  const inBlur = !!(tctx && 'filter' in tctx && (tctx.filter = 'blur(1px)', tctx.filter === 'blur(1px)'));
  if (tctx) tctx.filter = 'none';
  if (tv && !inBlur) tv.style.filter = `blur(${TAIL.blur}px)`;
  const root = document.documentElement;

  let W = 0, Hh = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth || innerWidth; Hh = cv.clientHeight || innerHeight;   /* the viewport without scrollbars — same box as clientX / clientY */
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    if (tv) { tv.width = buf.width = Math.round(W * TAIL.res); tv.height = buf.height = Math.round(Hh * TAIL.res); }
    need();
  }

  let x = -100, y = -100, shown = false, overText = false;
  let scale = 1, target = 1, pressed = false, hot = false;
  let vx = 0, vy = 0, lastMove = 0;        /* smoothed velocity, px/ms */
  let ang = 0, fly = 0, mAng = 0;          /* star turn (rad), how much it flies (0–1), motion direction */
  const chain = [];                        /* the tail: chain[0] follows the star */

  function reset() { chain.length = 0; for (let i = 0; i < TAIL.links; i++) chain.push({ x, y }); }

  function move(e) {
    if (e.pointerType && e.pointerType !== 'mouse') { hide(); return; }
    const now = performance.now();
    const nx = e.clientX, ny = e.clientY;
    if (!shown) { shown = true; root.classList.add('has-star'); x = nx; y = ny; reset(); lastMove = now; }
    const dt = Math.max(8, now - lastMove);
    vx += ((nx - x) / dt - vx) * .35; vy += ((ny - y) / dt - vy) * .35;
    x = nx; y = ny; lastMove = now;
    const t = e.target;
    overText = !!(t.closest && t.closest(TEXT));
    hot = !overText && !!(t.closest && t.closest(HOT));
    need();
  }
  function hide() {
    if (!shown) return;
    shown = false; root.classList.remove('has-star'); need();
  }

  /* the star's matrix — centre on the pointer, stretch along the way it goes, turn, scale */
  function starPath(c, k, s) {
    c.translate(x * k, y * k);
    if (fly > .001) {                      /* stretch along the way it is going, area kept */
      const sx = 1 + FLY.stretch * fly;
      c.rotate(mAng); c.scale(sx, 1 / sx); c.rotate(-mAng);
    }
    c.rotate(ang);
    c.scale(K * s * k, K * s * k);
    c.translate(-CX, -CY);
  }

  /* the tail: one quad per segment, sharing edges (no overlaps, no beads at the joints) */
  function drawTail() {
    const r = TAIL.res;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, tv.width, tv.height);
    if (!shown || overText) return;
    /* the chain, head first, cut at TAIL.len */
    const p = [{ x, y }];
    let total = 0;
    for (const c of chain) {
      const a = p[p.length - 1], d = Math.hypot(c.x - a.x, c.y - a.y);
      if (total + d > TAIL.len) { const k = (TAIL.len - total) / d; p.push({ x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k }); total = TAIL.len; break; }
      p.push(c); total += d;
    }
    const n = p.length;
    if (total < 6) return;
    const dh = [0];
    for (let i = 1; i < n; i++) dh[i] = dh[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    const nx = [], ny = [], hw = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
      nx[i] = -ty / l; ny[i] = tx / l;
      const s = dh[i] / total;
      hw[i] = (TAIL.end + (TAIL.width - TAIL.end) * Math.pow(1 - s, .8)) / 2;
    }
    const g = inBlur ? bctx : tctx;
    if (inBlur) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, buf.width, buf.height); }
    g.setTransform(r, 0, 0, r, 0, 0);
    const N = TAIL.near, F = TAIL.far;
    let x0 = x, y0 = y, x1 = x, y1 = y;
    for (let i = 1; i < n; i++) {
      const a = p[i - 1], b = p[i];
      if (Math.hypot(b.x - a.x, b.y - a.y) < .3) continue;
      const s = (dh[i - 1] + dh[i]) / 2 / total;
      let al = TAIL.alpha * Math.pow(1 - s, .75);   /* stays visible long enough for the red end to show */
      if (!inBlur) al *= sm(TAIL.start[0], TAIL.start[1], (dh[i - 1] + dh[i]) / 2);
      if (al < .01) continue;
      const m = sm(.12, .78, s);           /* blue → red along the tail */
      g.fillStyle = `rgba(${Math.round(N[0] + (F[0] - N[0]) * m)},${Math.round(N[1] + (F[1] - N[1]) * m)},${Math.round(N[2] + (F[2] - N[2]) * m)},${al.toFixed(3)})`;
      g.beginPath();
      g.moveTo(a.x + nx[i - 1] * hw[i - 1], a.y + ny[i - 1] * hw[i - 1]);
      g.lineTo(b.x + nx[i] * hw[i], b.y + ny[i] * hw[i]);
      g.lineTo(b.x - nx[i] * hw[i], b.y - ny[i] * hw[i]);
      g.lineTo(a.x - nx[i - 1] * hw[i - 1], a.y - ny[i - 1] * hw[i - 1]);
      g.closePath(); g.fill();
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x); y1 = Math.max(y1, b.y);
    }
    if (!inBlur) return;
    /* a round head so the tail starts as a soft ball under the star */
    g.fillStyle = `rgba(${N.join(',')},${TAIL.alpha})`;
    g.beginPath(); g.arc(x, y, hw[0], 0, Math.PI * 2); g.fill();
    /* blur only the box the tail is in, then cut the star out of it */
    const pad = TAIL.blur * 2.5 + TAIL.width;
    const bx = Math.max(0, Math.floor((x0 - pad) * r)), by = Math.max(0, Math.floor((y0 - pad) * r));
    const bw = Math.min(buf.width, Math.ceil((x1 + pad) * r)) - bx, bh = Math.min(buf.height, Math.ceil((y1 + pad) * r)) - by;
    if (bw <= 0 || bh <= 0) return;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.filter = `blur(${TAIL.blur * r}px)`;
    tctx.drawImage(buf, bx, by, bw, bh, bx, by, bw, bh);
    tctx.filter = 'none';
    tctx.globalCompositeOperation = 'destination-out';
    tctx.save(); starPath(tctx, r, scale * 1.08); tctx.fill(STAR); tctx.restore();
    tctx.globalCompositeOperation = 'source-over';
  }

  let raf = 0, prev = 0;
  function need() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    const dt = prev ? Math.min(64, now - prev) : 16.7; prev = now;
    const f60 = dt / 16.7;

    target = pressed ? .85 : hot ? 1.4 : 1;
    scale += (target - scale) * (1 - Math.pow(.75, f60));
    if (Math.abs(target - scale) < .002) scale = target;

    let busy = scale !== target;
    if (!RM) {
      /* velocity dies down when the mouse rests */
      if (now - lastMove > 30) { const k = Math.pow(.8, f60); vx *= k; vy *= k; }
      const sp = Math.hypot(vx, vy);
      fly += (sm(FLY.from, FLY.to, sp) - fly) * (1 - Math.pow(.8, f60));
      if (sp > .05) mAng = Math.atan2(vy, vx);
      ang += wrap(fly * wrap(mAng - FLIGHT) - ang) * (1 - Math.pow(.82, f60));
      if (fly < .002 && Math.abs(ang) < .002) { fly = 0; ang = 0; }
      busy = busy || fly > 0 || ang !== 0 || sp > .01;

      /* the chain follows the star */
      if (tv) {
        const k = 1 - Math.pow(1 - TAIL.follow, f60);
        let ax = x, ay = y, spread = 0;
        for (const c of chain) {
          c.x += (ax - c.x) * k; c.y += (ay - c.y) * k;
          spread += Math.abs(ax - c.x) + Math.abs(ay - c.y);
          ax = c.x; ay = c.y;
        }
        if (spread < .5) for (const c of chain) { c.x = x; c.y = y; }
        else busy = true;
        drawTail();
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#fff';
    if (shown && !overText) { ctx.save(); starPath(ctx, dpr, scale); ctx.fill(STAR); ctx.restore(); }

    if (busy) need(); else prev = 0;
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
