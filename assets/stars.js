/* Hero star field — a 2D canvas of stars at different depths.
   · Stars drift very slowly toward the viewer and some of them twinkle.
   · Moving the mouse shifts them by depth (near stars move more than far ones), so the field reads as space, not a flat pattern.
   · Scrolling adds parallax (far stars hold still while the page moves) and a small push forward, so the field opens up.
   · With "reduce motion" the stars are drawn once and stay put. Drawing pauses while the hero is off screen or the tab is hidden. */
(() => {
  const cv = document.querySelector('.hero canvas.stars');
  if (!cv) return;
  const hero = cv.closest('.hero');
  const ctx = cv.getContext('2d');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Z0 = .14, SPEED = .014;               // nearest depth, depth units per second
  let W = 0, H = 0, F = 1, dpr = 1, stars = [];
  let mx = 0, my = 0, tx = 0, ty = 0;         // smoothed / target pointer (-1…1)
  let sp = 0, spT = 0, scrollY0 = 0;          // smoothed / target scroll progress
  let live = true, raf = 0, last = 0;

  let seed = 20261214;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // a star's x/y are kept in screen units at depth 1, so a new star at the back can land anywhere on screen
  const place = (s, z) => {
    s.z = z;
    s.x = (rnd() * 2 - 1) * (W / 2 + 60) * z / F;
    s.y = (rnd() * 2 - 1) * (H / 2 + 60) * z / F;
  };
  function build() {
    const n = Math.round(Math.min(420, Math.max(120, W * H / 4600)));
    stars = Array.from({ length: n }, () => {
      const s = { tw: rnd() < .4 ? 1.2 + rnd() * 2.4 : 0, ph: rnd() * 6.28, b: .55 + rnd() * .45,
        tint: rnd() < .12 ? '207,224,255' : '255,255,255' };
      place(s, Z0 + Math.pow(rnd(), .7) * (1 - Z0));   // more far stars than near ones
      return s;
    });
  }
  function size() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; F = Math.min(W, H) * .5;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build(); draw(performance.now(), 0);
  }

  /* hero intro (site.js): the field bursts out of the symbol's starting point — every star is pulled in to that point and
     released with an expo-out, drawn as a short streak while it moves fast */
  const ex = u => u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.pow(2, -10 * u)) / (1 - Math.pow(2, -10));
  const WARP = 1.4;
  function intro() {
    const I = window.HERO_INTRO;
    if (!I || RM) return { w: 1 };
    if (I.pending) return { w: 0 };
    const u = (performance.now() - I.t0) / 1000 / (WARP * (I.slow || 1));
    return { w: ex(u), wp: ex(u - .11), ox: I.ox * W, oy: I.oy * H };   /* 58차: tail .045 → .11 s — longer warp streaks */
  }
  function draw(t, dt) {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * .46, sec = t / 1000;
    const I = intro();
    if (I.w <= 0) return;
    for (const s of stars) {
      if (!RM && dt) { s.z -= SPEED * dt; if (s.z < Z0) place(s, 1); }
      const z = Math.max(.06, s.z - sp * .22);                        // scroll pushes the camera forward a little
      const k = F / z, near = 1 / z;                                  // 1 (far) … ~7 (near)
      const par = 1 - (z - Z0) / (1 - Z0);                            // 0 far … 1 near
      let x = cx + s.x * k + mx * 6 * near;
      let y = cy + s.y * k + my * 5 * near + scrollY0 * (1 - par) * .55;   // far stars hold still while the page scrolls
      let px = 0, py = 0;
      if (I.w < 1) { px = I.ox + (x - I.ox) * I.wp; py = I.oy + (y - I.oy) * I.wp; x = I.ox + (x - I.ox) * I.w; y = I.oy + (y - I.oy) * I.w; }
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      const r = Math.min(2.4, .35 + .32 * near);
      let a = s.b * Math.min(1, .25 + par * 1.1);
      a *= Math.min(1, (1 - s.z) / .08);                              // fade in at the back
      if (s.tw && !RM) a *= .72 + .28 * Math.sin(sec * s.tw + s.ph);
      if (I.w < 1) a *= Math.min(1, I.w * 1.4);
      if (a <= .02) continue;
      if (I.w < 1 && Math.hypot(x - px, y - py) > r * 2) {                // streak while it flies out — 58차: longer, fading tail, bright head (warp light)
        const g = ctx.createLinearGradient(px, py, x, y);
        g.addColorStop(0, `rgba(${s.tint},0)`); g.addColorStop(1, `rgba(${s.tint},${Math.min(1, a * 1.15)})`);
        ctx.strokeStyle = g; ctx.lineWidth = r * 1.25; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
      }
      if (r > 1.5) {                                                  // soft light around the nearest stars
        ctx.fillStyle = `rgba(${s.tint},${a * .12})`;
        ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 6.2832); ctx.fill();
      }
      ctx.fillStyle = `rgba(${s.tint},${a})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
  }

  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    mx += (tx - mx) * .06; my += (ty - my) * .06; sp += (spT - sp) * .12;
    draw(t, dt);
    if (live && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  const start = () => { if (!RM && live && !document.hidden && !raf) raf = requestAnimationFrame(frame); };

  function onScroll() {
    if (RM) return;
    const r = hero.getBoundingClientRect();
    scrollY0 = Math.max(0, -r.top);
    spT = Math.min(1, scrollY0 / Math.max(1, r.height));
  }
  addEventListener('scroll', onScroll, { passive: true });
  if (!RM) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  }
  new IntersectionObserver(es => { live = es[0].isIntersecting; if (live) start(); }, { rootMargin: '80px' }).observe(hero);
  document.addEventListener('visibilitychange', start);
  new ResizeObserver(() => size()).observe(cv);
  onScroll(); size(); start();
})();
