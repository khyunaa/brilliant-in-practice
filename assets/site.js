{
const D = window.BIP;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const br = s => esc(s).replace(/\n/g, '<br>');
const pad = D.pad;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eout = t => 1 - Math.pow(1 - t, 3);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const hhmm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
/* Notes aren't open until there is something written (12.15). The menu and footer keep Notes; while this is false, #notes,
   #note-xx and #write show the 'not open yet' page and the Home Notes section stays hidden. Set to true to open the real pages. */
const NOTES_OPEN = false;
if (NOTES_OPEN) $$('[data-notes]').forEach(e => { e.hidden = false; });

/* ---------- symbol ---------- */
const DEG = Math.PI / 180, TAU = Math.PI * 2;
/* the default symbol (12.15) — one source: the hero SVG's orbit and star paths (Figma Symbol Stage=Final, 100 box).
   Header / footer wordmark, About marks and the What I do star tiles all use it */
const SYM_O = $('#slot .srv-o').getAttribute('d'), SYM_S = $('#slot .srv-s path').getAttribute('d');
const SYM = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SYM_O}" fill="currentColor" fill-rule="evenodd"/><path d="${SYM_S}" fill="currentColor"/></svg>`;
const STAR = `<svg viewBox="39.28 35.96 22.54 22.54" aria-hidden="true"><path d="${SYM_S}" fill="currentColor"/></svg>`;  /* Stage=Star: the star alone, long side 90% (58차: KEEP — the star sits in the middle) */
$$('[data-sym]').forEach(el => { el.innerHTML = SYM; });

/* ---------- shared bits ---------- */
const ph = (o, label = '', no = '', cls = '') =>  /* empty image box — no 'IMAGE' word (12.15) */
  `<div class="ph ${cls}" style="--x:${o.x};--y:${o.y}">${label ? `<span>${esc(label)}</span>` : ''}${no ? `<b class="no">${esc(no)}</b>` : ''}</div>`;
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }
function dialog(title, body) { $('#dlgT').textContent = title; $('#dlgP').textContent = body; $('#dlg').classList.add('on'); $('#dlgOk').focus(); }
const closeDlg = () => $('#dlg').classList.remove('on');
$('#dlgOk').addEventListener('click', closeDlg);
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') closeDlg(); });
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { toast('Copy is blocked · ' + text); }
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-copy]'); if (c) { copy(c.dataset.copy, 'Email address copied'); return; }
  const s = e.target.closest('[data-scroll]'); if (s) { e.preventDefault(); $('#' + s.dataset.scroll).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); return; }
  if (e.target.closest('[data-soon]')) { toast('No link yet — it will be added with the project'); return; }
  if (e.target.closest('[data-copylink]')) { copy(location.href, 'Link copied'); return; }
  const f = e.target.closest('[data-filter]'); if (f) workFilter = f.dataset.filter;
  const g = e.target.closest('[data-goto]'); if (g) pendingGoto = g.dataset.goto;
  if (e.target.closest('a[href="#contact"]') && current === 'home') { e.preventDefault(); $('#cta').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
});
$('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
document.addEventListener('pointermove', e => {
  const s = e.target.closest && e.target.closest('.spot'); if (!s) return;
  const r = s.getBoundingClientRect();
  s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .06 });
function observe(root = document) { $$('.rv:not(.in)', root).forEach(el => RM ? el.classList.add('in') : io.observe(el)); }

function fadeIn(el, delay = 0) {
  if (RM || !el.animate) return;
  el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
}

/* ---------- capsule (interview balls with simple circle physics) ---------- */
class Capsule {
  constructor(el, onPick) {
    this.el = el; this.onPick = onPick; this.active = -1; this.seen = new Set();
    this.balls = D.interviews.map((iv, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ball'; b.textContent = iv.k.toUpperCase();
      b.setAttribute('aria-label', `Open the ${iv.k} story`);
      el.appendChild(b);
      return { i, el: b, x: 0, y: 0, vx: 0, vy: 0 };
    });
    this.R = 0; this.run = false; this.vis = false; this.drag = null;
    new ResizeObserver(() => this.resize()).observe(el);
    new IntersectionObserver(es => { this.vis = es[0].isIntersecting; this.kick(); }).observe(el);
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('click', e => { const b = e.target.closest('.ball'); if (b && e.detail === 0) this.pick(this.balls.findIndex(x => x.el === b)); });
  }
  resize() {
    const w = this.el.clientWidth; if (!w) return;
    const old = this.R; this.R = w / 2; this.br = w * .135;
    this.el.style.setProperty('--bd', (this.br * 2) + 'px');
    if (!old) {
      const pos = [[-.46, .42], [0, .56], [.46, .42], [-.24, .02], [.24, .02], [0, -.4]];
      this.balls.forEach((b, k) => { b.x = this.R + pos[k][0] * this.R; b.y = this.R + pos[k][1] * this.R; });
      for (let k = 0; k < 240; k++) this.step(1 / 60);
      this.balls.forEach(b => { b.vx = 0; b.vy = 0; });
    } else { const s = this.R / old; this.balls.forEach(b => { b.x *= s; b.y *= s; }); }
    this.draw(); this.kick();
  }
  step(dt) {
    const { R, br: r } = this, lim = R - r - 2, g = 2.6 * R, dragB = this.drag && this.drag.b;
    for (const b of this.balls) {
      if (b === dragB) continue;
      b.vy += g * dt; b.vx *= .996; b.vy *= .996; b.x += b.vx * dt; b.y += b.vy * dt;
    }
    for (let it = 0; it < 4; it++) {
      for (let a = 0; a < 6; a++) for (let c = a + 1; c < 6; c++) {
        const A = this.balls[a], B = this.balls[c];
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || .01, min = r * 2;
        if (d >= min) continue;
        const nx = dx / d, ny = dy / d, aw = A === dragB ? 0 : 1, bw = B === dragB ? 0 : 1, s = (aw + bw) || 1, o = min - d;
        A.x -= nx * o * aw / s; A.y -= ny * o * aw / s; B.x += nx * o * bw / s; B.y += ny * o * bw / s;
        const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
        if (rv < 0) { const j = -1.35 * rv / 2; A.vx -= j * nx * aw; A.vy -= j * ny * aw; B.vx += j * nx * bw; B.vy += j * ny * bw; }
      }
      for (const b of this.balls) {
        const dx = b.x - R, dy = b.y - R, d = Math.hypot(dx, dy);
        if (d <= lim) continue;
        const nx = dx / d, ny = dy / d; b.x = R + nx * lim; b.y = R + ny * lim;
        const vn = b.vx * nx + b.vy * ny;
        if (vn > 0) { b.vx = (b.vx - 1.4 * vn * nx) * .97; b.vy = (b.vy - 1.4 * vn * ny) * .97; }
      }
    }
  }
  draw() { const r = this.br; this.balls.forEach(b => { b.el.style.transform = `translate(${(b.x - r).toFixed(1)}px,${(b.y - r).toFixed(1)}px)`; }); }
  kick() {
    if (this.run || !this.vis || !this.R || !this.el.offsetParent || RM) return;
    this.run = true; let last = performance.now();
    const f = t => {
      if (!this.vis || !this.el.offsetParent) { this.run = false; return; }
      const dt = Math.min(.033, (t - last) / 1000); last = t;
      this.step(dt); this.draw(); requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  down(e) {
    const bEl = e.target.closest('.ball'); if (!bEl || e.button > 0) return;
    e.preventDefault();
    const b = this.balls.find(x => x.el === bEl), r = this.el.getBoundingClientRect();
    const d = this.drag = { b, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), r, moved: false };
    try { bEl.setPointerCapture(e.pointerId); } catch (err) { /* capture unsupported */ }
    bEl.classList.add('drag');
    const mv = ev => {
      const now = performance.now(), dt = Math.max(8, now - d.lt) / 1000;
      if (Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 6) { d.moved = true; this.el.classList.add('dragging'); }
      b.vx = (ev.clientX - d.lx) / dt; b.vy = (ev.clientY - d.ly) / dt;
      d.lx = ev.clientX; d.ly = ev.clientY; d.lt = now;
      b.x = ev.clientX - d.r.left; b.y = ev.clientY - d.r.top;
      if (!this.run) { this.step(0); this.draw(); }
    };
    const up = ev => {
      bEl.removeEventListener('pointermove', mv); bEl.removeEventListener('pointerup', up); bEl.removeEventListener('pointercancel', up);
      bEl.classList.remove('drag'); this.el.classList.remove('dragging'); this.drag = null;
      b.vx = clamp(b.vx, -1200, 1200); b.vy = clamp(b.vy, -1200, 1200);
      if (ev.type === 'pointerup') this.pick(b.i);
    };
    bEl.addEventListener('pointermove', mv); bEl.addEventListener('pointerup', up); bEl.addEventListener('pointercancel', up);
  }
  pick(i) {
    if (i < 0) return;
    this.active = i; this.seen.add(i); this.mark();
    this.balls[i].vy -= this.R * 1.4; this.kick();
    if (this.onPick) this.onPick(i);
  }
  mark() { this.balls.forEach(b => { b.el.classList.toggle('on', b.i === this.active); b.el.classList.toggle('seen', this.seen.has(b.i) && b.i !== this.active); }); }
  shake() { this.balls.forEach(b => { b.vx += (Math.random() - .5) * this.R * 5; b.vy -= (.4 + Math.random()) * this.R * 2.4; }); this.kick(); }
  reset() { this.seen.clear(); this.active = -1; this.mark(); this.shake(); }
  draw1(done) {
    if (this.busy) return; this.busy = true; this.shake();
    setTimeout(() => {
      this.busy = false;
      let pool = [0, 1, 2, 3, 4, 5].filter(k => !this.seen.has(k));
      if (!pool.length) pool = [0, 1, 2, 3, 4, 5].filter(k => k !== this.active);
      const k = pool[Math.floor(Math.random() * pool.length)];
      this.pick(k); if (done) done(k);
    }, RM ? 0 : 750);
  }
}

/* ---------- carousel (feature card + tile rail) ---------- */
function carousel({ rail, feat, ctrl, items, tile, render, auto = 0, start = 0, onSet }) {
  let i = -1, timer = 0, hover = false, vis = false;
  rail.innerHTML = items.map((it, k) => `<button class="tile" role="tab" aria-selected="false" data-k="${k}">${tile(it, k)}</button>`).join('');
  const tiles = $$('.tile', rail);
  function center(k, smooth) {
    const t = tiles[k]; if (!rail.clientWidth) return;
    rail.scrollTo({ left: t.offsetLeft - (rail.clientWidth - t.offsetWidth) / 2, behavior: smooth && !RM ? 'smooth' : 'auto' });
  }
  function set(k) {
    k = (k + items.length) % items.length; if (k === i) return;
    const first = i < 0; i = k;
    tiles.forEach((t, j) => t.setAttribute('aria-selected', String(j === k)));
    center(k, !first);
    if (onSet) onSet(k);
    if (first || RM) { render(items[k], k); return; }
    feat.classList.add('swap');
    setTimeout(() => { render(items[k], k); feat.classList.remove('swap'); }, 260);
  }
  function restart() { clearInterval(timer); if (auto && vis && !hover && !RM) timer = setInterval(() => set(i + 1), auto); }
  rail.addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) { set(+b.dataset.k); restart(); } });
  $$('[data-dir]', ctrl).forEach(b => b.addEventListener('click', () => { set(i + +b.dataset.dir); restart(); }));
  rail.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); set(i + (e.key === 'ArrowRight' ? 1 : -1)); tiles[i].focus({ preventScroll: true }); restart();
  });
  if (auto) {
    new IntersectionObserver(es => { vis = es[0].isIntersecting; restart(); }, { threshold: .35 }).observe(feat);
    [feat, rail].forEach(el => {
      el.addEventListener('pointerenter', () => { hover = true; restart(); });
      el.addEventListener('pointerleave', () => { hover = false; restart(); });
    });
  }
  new ResizeObserver(() => center(i, false)).observe(rail);
  set(start);
  return { set, recenter: () => center(i, false) };
}

/* ================= HOME ================= */
/* hero — one start for everything (12차), now with the KEEP symbol as a key visual (58차).
   A flash at the centre of the symbol; the gradient ring (halftone.js) and the star field (stars.js) burst outward from that same
   point while the symbol builds itself — the KEEP base motion v3: construction lines → the first loop is drawn from the star's
   place → the star is born in the middle → the second loop turns out of the first by 90° → the crossings open and the loops lock.
   Shared clock: window.HERO_INTRO.t0 (ms, performance.now) and the origin ox / oy (fractions of the hero box). */
const hero = $('#hero'), slot = $('#slot'), burst = $('.burst', hero);
const SLOW = 1.3;                                   /* 12.15 아침: whole intro ×1.3 slower (symbol, ring, stars, flash, haze, text all scaled together) */
const SRV = { dur: 3.2 * SLOW, origin: [50, 50] };  /* symbol units (viewBox 100): the loops' centre O */
const INTRO = window.HERO_INTRO = { t0: 0, ox: .5, oy: .47, pending: !RM, slow: SLOW };
/* The key visual (58차) — the KEEP symbol drawn as light (reference: Plus X × Channel A, the Core Value cards: shapes made of
   light — a white-hot core, a coloured rim and a wide soft bloom on a dark sky, light heads with streaks). Blue family only
   (58차-3, 사용자: "푸른 계열로"): cool white → the hero's sky #45A3E6 → royal #2154CC.
   58차-5 (사용자: 도는 빛의 앞머리는 둥근 혜성처럼 · 지나가는 곳 말고는 훨씬 흐리게) and 58차-6 (사용자: "시작할 때 너무 까딱거리게
   하지는 말아줄래? 2-3번 합쳐서 아웃라인이 천천히 생겨난다던지"): the intro is calm — a face-on ring's outline (both edges, from the
   thinnest point, clockwise) is drawn slowly by a light pen while the ring tilts into place, and the second ring turns out of it
   as a copy (outline and all) at the same time; then the bands fill with light, the star appears in the middle and the crossings
   open and lock. No pops, overshoots or ticks (58차-5's snappy beat after daveholloway.uk is gone). Then the light gathers into
   two comets — a round white head and a sky-blue tail — that run clockwise round the loops, each from its thinnest point (58차-4:
   you can see where each loop is heading), and the rest of the loops stays faint. The intro starts 2.6× big and shrinks into place. The SVG in the slot stays the source of the site's flat logo (SYM) and
   the fallback. */
const kv2d = () => {   /* since 80차 the fallback only: the hero symbol is real 3D (keep3d.js); this draws it without WebGL2 */
  const cv = $('.keyv', slot), c = cv && cv.getContext('2d');
  if (!c || typeof Path2D === 'undefined' || typeof DOMMatrix === 'undefined') return null;
  slot.classList.add('kv');
  const TILT = new DOMMatrix([0.9, 0, -0.45, 0.779423, 0, 0]);       /* plan → symbol: the 60° rhombus ×0.9 */
  const LOOP = 'M42 0A42 42 0 1 0 -42 0A42 42 0 1 0 42 0ZM35 -5A35 35 0 1 1 -35 -5A35 35 0 1 1 35 -5Z';  /* outer 7s − inner 35/6 s moved 5/6 s toward the star */
  const P_LOOP = new Path2D(LOOP), P_WOVEN = new Path2D(SYM_O), P_STAR = new Path2D(SYM_S), STAR_C = [50.55, 47.23];
  /* a loop's pose, plan → symbol: k 0 = a face-on ring (×0.8), 1 = tilted (may overshoot); rot: degrees round O; sc: size */
  const pose = (k, rot = 0, sc = 1) => new DOMMatrix().translate(50, 50).rotate(rot).scale(sc).multiply(new DOMMatrix([.8 + .1 * k, 0, -.45 * k, .8 - .020577 * k, 0, 0]));
  const loopPath = mat => { const p = new Path2D(); p.addPath(P_LOOP, mat); return p; };
  const LOOP_A = loopPath(pose(1)), LOOP_B = loopPath(pose(1, 90));
  const XB = [[56.24, 19.69, 4.7], [41.05, 77.12, 9.1]];           /* crossings where loop B lies on top in the woven logo (measured: the A strand has the gap there) */
  const P_XB = new Path2D(); for (const [x, y, r] of XB) { P_XB.moveTo(x + r, y); P_XB.arc(x, y, r, 0, TAU); }
  const mk = () => document.createElement('canvas');
  const M = mk(), T = mk(), TB = mk(), RA = mk(), MA = mk(), MB = mk(), H = mk(), BASE = mk();
  const m = M.getContext('2d'), tb = T.getContext('2d'), tbb = TB.getContext('2d'), ra = RA.getContext('2d'), ma = MA.getContext('2d'), mb = MB.getContext('2d'), hx = H.getContext('2d'), bx = BASE.getContext('2d');
  const DIR = !!c.createConicGradient;
  let W = 0, dpr = 1, u = 1, o = 0, cw = 0, res = 0, builtKey = '', regKey = '', tbKey = '';
  /* the intro draws 2.6× bigger (CSS scale on the canvas), so it renders at a higher resolution until it has shrunk into place */
  const LO = Math.min(devicePixelRatio || 1, 2), HI = Math.min(3, Math.max(2, devicePixelRatio || 1) * 1.5), BIG = 2.6;
  /* the beat (seconds of the base motion; the whole intro runs ×SLOW) */
  const TL = { draw: [.05, 1.35], tilt: [.15, 1.35], turn: [.45, 1.55], fill: [1.2, 1.85], star: [1.7, 2.15], lock: [2.0, 2.35], ign: [2.35, 3.05] };
  const SHRINK = 2.35;                                               /* the size settles as the loops lock */
  const COMET_T = 6, COMET_L = .42, LAUNCH = .9;                     /* comets: seconds per turn, tail length (turns), seconds to reach speed */
  const BASE_A = .32, BASE_TINT = '#80B8F4';                         /* where no comet is passing the loops stay faint — sky-blue glass */
  const E3 = t => 1 - (1 - t) ** 3, EIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  function size() {
    W = slot.clientWidth; if (!W) return false;
    dpr = res || LO; cw = Math.round(W * 1.6 * dpr); u = W / 100 * dpr; o = W * .3 * dpr;
    for (const k of [cv, M, T, TB, RA, MA, MB, H, BASE]) { k.width = k.height = cw; }
    builtKey = regKey = tbKey = ''; return true;
  }
  const clear = k => { k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.filter = 'none'; k.shadowColor = 'transparent'; k.clearRect(0, 0, cw, cw); };
  /* a blurred copy in one colour, drawn with a shadow (works where canvas filters do not): the shape itself is kept off-canvas */
  function glow(ctx, src, col, blur, alpha = 1) {
    const off = cw * 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.shadowOffsetX = off;
    ctx.drawImage(src, -off, 0); ctx.restore();
  }
  const px = v => v * W / 184 * dpr;                                 /* sizes are tuned at 184px */
  const toCv = mat => new DOMMatrix([u, 0, 0, u, o, o]).multiply(mat);
  /* the tube from the mask M: sky rim, white core where the band is wide (blurred copy, clipped to the shape), in one tint */
  function tube(tint) {
    clear(tb); tb.drawImage(M, 0, 0); tb.globalCompositeOperation = 'source-in'; tb.fillStyle = '#3F8FE0'; tb.fillRect(0, 0, cw, cw);
    tb.globalCompositeOperation = 'source-atop';
    glow(tb, M, 'rgba(170,215,255,1)', px(2.2));
    glow(tb, M, 'rgba(236,246,255,1)', px(3.6));
    glow(tb, M, 'rgba(248,252,255,1)', px(5.2), .9);
    if (tint && tint !== '#FFFFFF') { tb.globalCompositeOperation = 'multiply'; tb.fillStyle = tint; tb.fillRect(0, 0, cw, cw); tb.globalCompositeOperation = 'destination-in'; tb.drawImage(M, 0, 0); }
    tb.globalCompositeOperation = 'source-over';
  }
  /* bloom behind the tube, then the bright tube (alpha a) and the faint sky-blue one (alpha b) */
  function compose(ctx, flash, a, b = 0) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, M, 'rgba(33,84,204,1)', px(44), .8 * flash);
    glow(ctx, M, 'rgba(69,163,230,1)', px(15), .9 * flash);
    glow(ctx, M, 'rgba(150,205,255,1)', px(4), .7 * flash);
    ctx.globalCompositeOperation = 'source-over';
    if (a > 0) { ctx.globalAlpha = a; ctx.drawImage(T, 0, 0); }
    if (b > 0) { ctx.globalAlpha = b; ctx.drawImage(TB, 0, 0); }
    ctx.globalAlpha = 1;
  }
  /* which loop owns each pixel of the woven logo: MA = loop A's part, MB = loop B's (crossings go to the strand on top) */
  function regions() {
    clear(ra); ra.setTransform(u, 0, 0, u, o, o); ra.fillStyle = ra.strokeStyle = '#fff'; ra.lineWidth = .6;
    ra.fill(LOOP_A, 'evenodd'); ra.stroke(LOOP_A);
    ra.globalCompositeOperation = 'destination-out'; ra.save(); ra.clip(P_XB); ra.fill(LOOP_B, 'evenodd'); ra.stroke(LOOP_B); ra.restore();
    clear(ma); ma.drawImage(M, 0, 0); ma.globalCompositeOperation = 'destination-in'; ma.drawImage(RA, 0, 0);
    clear(mb); mb.drawImage(M, 0, 0); mb.globalCompositeOperation = 'destination-out'; mb.drawImage(RA, 0, 0);
    regKey = cw + '';
  }
  /* a point on a loop's centre line (phi: turns clockwise from its thinnest point) and the band's half width there, in canvas px */
  function onLoop(rot, phi) {
    const t = -Math.PI / 2 + phi * TAU, dx = Math.cos(t), dy = Math.sin(t), sn = 2.5 * dy;
    const rOut = sn + Math.sqrt(sn * sn - 6.25 + 1764), rIn = -sn + Math.sqrt(sn * sn - 6.25 + 1225);
    const mat = toCv(pose(1, rot));
    const p = mat.transformPoint({ x: 38.5 * dx, y: -2.5 + 38.5 * dy });
    const q1 = mat.transformPoint({ x: rOut * dx, y: -2.5 + rOut * dy }), q2 = mat.transformPoint({ x: rIn * dx, y: -2.5 + rIn * dy });
    return { x: p.x, y: p.y, h: Math.hypot(q1.x - q2.x, q1.y - q2.y) / 2 };
  }
  /* the intro's light pen: both edges of a posed loop (outer 7s, inner 35/6 s), drawn clockwise from the thinnest point to fraction p */
  function outline(mat, p, a) {
    if (p <= 0 || a <= 0) return;
    const cm = toCv(mat), N = 160;
    for (const [r, cy] of [[42, 0], [35, -5]]) {
      const pts = [], lens = [0];
      for (let i = 0; i <= N; i++) { const t = -Math.PI / 2 + i / N * TAU; pts.push(cm.transformPoint({ x: r * Math.cos(t), y: cy + r * Math.sin(t) })); if (i) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); }
      const d = lens[N] * Math.min(1, p); let hd = pts[N];
      c.save(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = px(1.6); c.strokeStyle = `rgba(226,241,255,${a})`; c.shadowColor = 'rgba(110,185,255,.95)'; c.shadowBlur = px(7);
      c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i <= N; i++) {
        if (lens[i] <= d) { c.lineTo(pts[i].x, pts[i].y); continue; }
        const f = (d - lens[i - 1]) / (lens[i] - lens[i - 1]); hd = { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f };
        c.lineTo(hd.x, hd.y); break;
      }
      c.stroke(); c.restore();
      const ha = a * clamp((1 - p) / .08);                               /* the pen's point, gone once the edge closes */
      if (ha > 0) {
        const R = px(7), g = c.createRadialGradient(hd.x, hd.y, 0, hd.x, hd.y, R);
        g.addColorStop(0, `rgba(255,255,255,${ha})`); g.addColorStop(.35, `rgba(200,228,255,${.6 * ha})`); g.addColorStop(1, 'rgba(69,163,230,0)');
        c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(hd.x - R, hd.y - R, R * 2, R * 2); c.globalCompositeOperation = 'source-over';
      }
    }
  }
  function conic(ctx, stops, ph) { const g = ctx.createConicGradient(-Math.PI / 2 + ph * TAU, 0, -2.5); for (const [q, col] of stops) g.addColorStop(q, col); return g; }
  /* one comet: the bright tube shown along the tail (sky at its end → white at the head) with a round white head, cut to its loop */
  function comet(rot, R, phi, L, a) {
    L = Math.max(.004, L);
    clear(hx); hx.drawImage(T, 0, 0);
    hx.setTransform(toCv(pose(1, rot)));
    hx.globalCompositeOperation = 'multiply';
    hx.fillStyle = conic(hx, [[0, '#5FA6F0'], [L * .55, '#93C8FA'], [L * .85, '#DDEEFF'], [L, '#FFFFFF'], [1, '#FFFFFF']], phi - L); hx.fillRect(-160, -160, 320, 320);
    hx.globalCompositeOperation = 'destination-in';
    hx.fillStyle = conic(hx, [[0, 'rgba(0,0,0,0)'], [L * .5, `rgba(0,0,0,${.35 * a})`], [L * .85, `rgba(0,0,0,${.8 * a})`], [L, `rgba(0,0,0,${a})`], [Math.min(1, L + .002), 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']], phi - L);
    hx.fillRect(-160, -160, 320, 320);
    const p = onLoop(rot, phi), r = p.h * 1.12 + px(.6);
    hx.setTransform(1, 0, 0, 1, 0, 0); hx.globalCompositeOperation = 'source-over';
    let g = hx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.6, `rgba(250,253,255,${.95 * a})`); g.addColorStop(1, 'rgba(200,228,255,0)');
    hx.fillStyle = g; hx.beginPath(); hx.arc(p.x, p.y, r, 0, TAU); hx.fill();
    hx.globalCompositeOperation = 'destination-in'; hx.drawImage(R, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.drawImage(H, 0, 0);
    c.globalCompositeOperation = 'lighter';
    glow(c, H, 'rgba(110,185,255,1)', px(9), .85 * a);
    const R2 = Math.max(px(20), p.h * 3);
    g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R2);
    g.addColorStop(0, `rgba(255,255,255,${.75 * a})`); g.addColorStop(.18, `rgba(205,232,255,${.5 * a})`); g.addColorStop(.5, `rgba(69,163,230,${.18 * a})`); g.addColorStop(1, 'rgba(33,84,204,0)');
    c.fillStyle = g; c.fillRect(p.x - R2, p.y - R2, R2 * 2, R2 * 2);
    c.globalCompositeOperation = 'source-over';
  }
  /* s: seconds of the base motion (intro time ÷ SLOW); a large s = built */
  function draw(s, now) {
    const intro = !RM && s >= 0 && s < SHRINK + .1, want = intro ? HI : LO;
    if (want !== res) { res = want; cw = 0; }
    if (!cw && !size()) return;
    const e = (a, b) => clamp((s - a) / (b - a));
    const k = s < 0 ? BIG : 1 + (BIG - 1) * (1 - E3(e(0, SHRINK)));
    cv.style.transform = k > 1.0005 ? `scale(${k.toFixed(4)})` : '';
    const lock = EIO(e(...TL.lock)), ign = RM ? 1 : e(...TL.ign), starP = RM ? 1 : e(...TL.star);
    const breathe = RM ? 1 : .9 + .1 * Math.sin(now / 1000 * TAU / 6);
    clear(c);
    if (ign >= 1 && builtKey === cw + '') { c.globalAlpha = breathe; c.drawImage(BASE, 0, 0); c.globalAlpha = 1; }
    else {
      /* the outline is drawn slowly while the ring tilts and its copy turns out 90° → the bands fill with light → (star) → lock */
      const drawP = EIO(e(...TL.draw)), aK = EIO(e(...TL.tilt)), bOn = s >= TL.turn[0], bR = 90 * EIO(e(...TL.turn)), fillP = EIO(e(...TL.fill));
      const pa = pose(aK, 0), pb = pose(aK, bR);
      clear(m); m.setTransform(u, 0, 0, u, o, o); m.fillStyle = '#fff';
      if (lock > 0) m.fill(P_WOVEN, 'evenodd');
      if (lock < 1 && fillP > 0) {
        m.globalAlpha = fillP * (1 - lock);
        m.fill(loopPath(pa), 'evenodd');
        if (bOn) m.fill(loopPath(pb), 'evenodd');
        m.globalAlpha = 1;
      }
      tube('#FFFFFF');
      /* after the lock the light gathers into the comets: the loops fade to BASE_A, the bloom softens */
      const g = DIR ? E3(ign) : 0, flash = 1 - .55 * g;
      if (g > 0 && tbKey !== cw + '') { clear(tbb); tbb.drawImage(T, 0, 0); tbb.globalCompositeOperation = 'multiply'; tbb.fillStyle = BASE_TINT; tbb.fillRect(0, 0, cw, cw); tbb.globalCompositeOperation = 'destination-in'; tbb.drawImage(M, 0, 0); tbKey = cw + ''; }
      compose(c, flash, 1 - g, BASE_A * g);
      if (ign >= 1) { clear(bx); compose(bx, flash, DIR ? 0 : 1, DIR ? BASE_A : 0); builtKey = cw + ''; }
      const oa = 1 - fillP;                                          /* the outline gives way to the filled bands */
      if (oa > 0) { outline(pa, drawP, oa); if (bOn) outline(pb, drawP, oa * clamp((s - TL.turn[0]) / .2)); }
    }
    /* the comets, one per loop, from each loop's thinnest point, clockwise; they launch as the loops lock */
    if (DIR && ign > 0) {
      if (regKey !== cw + '') regions();
      const tau = (s - TL.ign[0]) * SLOW;
      const phi = RM ? .72 : (tau < LAUNCH ? tau * tau / (2 * LAUNCH) : tau - LAUNCH / 2) / COMET_T;
      const L = Math.min(COMET_L, phi * 1.6), a = RM ? 1 : E3(clamp(tau / .5));
      comet(0, MA, phi, L, a); comet(90, MB, phi, L, a);
    }
    /* the star: grows in the middle out of a soft flare (no spin, no overshoot), then stays white with an ice-blue bloom */
    if (starP > 0) {
      const sk = E3(starP), rot = 0, flash = RM ? 0 : clamp(1 - (s - TL.star[0]) / .6);
      const sx = o + STAR_C[0] * u, sy = o + STAR_C[1] * u, R = px(30 + 70 * flash);
      const g = c.createRadialGradient(sx, sy, 0, sx, sy, R);
      g.addColorStop(0, `rgba(244,250,255,${.55 + .45 * flash})`); g.addColorStop(.25, `rgba(150,205,255,${.25 + .35 * flash})`); g.addColorStop(1, 'rgba(33,84,204,0)');
      c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(sx - R, sy - R, R * 2, R * 2); c.globalCompositeOperation = 'source-over';
      c.setTransform(u, 0, 0, u, o, o); c.translate(STAR_C[0], STAR_C[1]); c.rotate(rot * Math.PI / 180); c.scale(sk, sk); c.translate(-STAR_C[0], -STAR_C[1]);
      c.fillStyle = '#fff';
      c.save(); c.shadowColor = 'rgba(200,228,255,1)'; c.shadowBlur = px(10 + 18 * flash); c.fill(P_STAR); c.restore();
      c.fill(P_STAR);
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  new ResizeObserver(() => { cw = 0; if (size()) draw(RM ? 1e6 : INTRO.pending ? -1 : Math.max(0, (performance.now() - INTRO.t0) / 1000 / SLOW), performance.now()); }).observe(slot);
  return { draw };
};
/* 80차 (2026.12.23, 사용자: "회전이 제일 낫긴 하다 … 시작하는 고리가 좀 더 크게 시작하면 좋겠어"): the rings turn into place in 3D */
let KV = (window.KEEP3D && KEEP3D({ slot, hero, star: SYM_S, reduce: RM, onLost: () => { KV = kv2d(); srvKick(); if (RM && KV) KV.draw(1e6, 0); } })) || kv2d();
if (KV && KV.draw.length === 1) {
  const k3 = KV.draw; KV.draw = s => k3(s < 0 ? -1 : s * SLOW);     /* keep3d.js counts real seconds */
  new ResizeObserver(() => { if (RM || INTRO.pending || !srvRaf) KV.draw(RM ? 1e6 : INTRO.pending ? -1 : (performance.now() - INTRO.t0) / 1000 / SLOW); }).observe(slot);
}
function srvPose(T) { if (KV) KV.draw(INTRO.pending ? -1 : T / SLOW, performance.now()); }   /* T: seconds since the intro started */
function srvOrigin() {
  const h = hero.getBoundingClientRect(), r = slot.getBoundingClientRect();
  if (!h.width) return;
  INTRO.ox = (r.left - h.left + r.width * SRV.origin[0] / 100) / h.width;
  INTRO.oy = (r.top - h.top + r.height * SRV.origin[1] / 100) / h.height;
  hero.style.setProperty('--ox', (INTRO.ox * 100).toFixed(2) + '%'); hero.style.setProperty('--oy', (INTRO.oy * 100).toFixed(2) + '%');
}
let srvRaf = 0, srvPlayed = false, heroVis = true, kvFrame = 0;
function srvLoop(now) {
  srvRaf = 0;
  if (!heroVis || current !== 'home' || document.hidden) return;   /* resumes from heroStart / visibilitychange */
  const T = Math.max(0, (now - INTRO.t0) / 1000);
  srvPose(T);                                                      /* built: the comets run on every frame (58차-5) */
  if (!RM) srvRaf = requestAnimationFrame(srvLoop);
}
function srvKick() { if (!srvRaf && !RM) srvRaf = requestAnimationFrame(srvLoop); }
function srvPlay(delay = .25) {
  srvPlayed = true; srvOrigin();
  if (RM) { INTRO.pending = false; INTRO.t0 = -1e9; srvPose(1e6); return; }
  INTRO.t0 = performance.now() + delay * 1000; INTRO.pending = false;
  burst.classList.remove('go'); hero.classList.remove('intro-go'); void burst.offsetWidth;
  burst.style.animationDelay = delay + 's'; hero.style.setProperty('--intro-delay', delay + 's');
  burst.classList.add('go'); hero.classList.replace('intro-wait', 'intro-go') || hero.classList.add('intro-go');
  if (window.HTF) HTF.kick();
  srvKick();
}
if (!RM) hero.classList.add('intro-wait');
function heroSize() { srvOrigin(); }
function heroStart() { if (!srvPlayed && heroVis) srvPlay(); else srvKick(); }
new IntersectionObserver(es => { heroVis = es[0].isIntersecting; if (heroVis && current === 'home') heroStart(); }).observe(hero);
new ResizeObserver(srvOrigin).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden && current === 'home') srvKick(); });
slot.addEventListener('click', () => srvPlay(0));
hero.addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect();
  hero.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
  hero.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
});
hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });

/* what I do — field rows with automatic counts */
const FIELD_LINE = { product: 'Designing tangible systems, from robots to hardware.', uxui: 'Finding where people get stuck in apps and on the web — and fixing it.', research: 'Reframing problems through interviews and analysis.' };
$('#prows').innerHTML = D.CAT_ORDER.map(c => { const n = D.works.filter(w => w.cat === c).length; return `<a class="prow dash-b rv" href="#work" data-filter="${c}"><b>${D.CAT[c]}</b><span class="pd">${FIELD_LINE[c]}</span>${n ? `<span class="pcount">${n} project${n === 1 ? '' : 's'} →</span>` : ''}<span class="sq" aria-hidden="true"><span class="st">${STAR}</span></span></a>`; }).join('');

/* selected work — every project as a row of cards that keeps looping (pauses on hover/focus) */
const wTrack = $('#wtrack');
const wImg = w => w.thumb ? `<div class="ph has" style="--x:${w.x};--y:${w.y}"><img src="assets/works/${w.thumb}?v=202612231540" alt="" width="688" height="480" loading="lazy" decoding="async">${w.mini ? '<span class="mini">Mini project</span>' : ''}</div>` : ph(w);
const wCard = (w, dup) => `<a class="wc" href="#project-${w.id}"${dup ? ' aria-hidden="true" tabindex="-1"' : ''}>${wImg(w)}<div lang="ko"><h3>${w.name}</h3><p class="ln">${esc(w.line)}</p><p>${D.meta(w)}</p></div></a>`;
let wReps = 0;
function buildMarquee() {
  const step = Math.min(320, Math.max(240, innerWidth * .22)) + 24;
  const band = D.works.filter(w => w.band !== false);  /* 12.15: band: false keeps a work on the Work page only */
  const reps = Math.max(1, Math.ceil((innerWidth + step) / (step * band.length)));
  if (reps === wReps) return; wReps = reps;
  const set = Array.from({ length: reps }, () => band).flat();
  wTrack.innerHTML = set.map((w, i) => wCard(w, i >= band.length)).join('') + set.map(w => wCard(w, true)).join('');
  wTrack.style.setProperty('--dur', (set.length * 6) + 's');
}
buildMarquee();
let wRT = 0; addEventListener('resize', () => { clearTimeout(wRT); wRT = setTimeout(buildMarquee, 250); });

/* experience timeline (shared by Home and About) */
const TL_M0 = 2021 * 12, NOWD = new Date(), TL_NOW = NOWD.getFullYear() * 12 + NOWD.getMonth();
const TL_END = Math.max(2026 * 12 + 11, TL_NOW), TL_N = TL_END - TL_M0 + 1;
const tlPct = ([y, m]) => ((y * 12 + m - 1) - TL_M0) / TL_N * 100;
const tlNowPct = (TL_NOW - TL_M0 + .5) / TL_N * 100;
function tlAxis() {
  const years = []; for (let y = 2021; y * 12 <= TL_END; y++) years.push(y);
  return `<div class="tg" aria-hidden="true">${years.map(y => `<i style="left:${tlPct([y, 1])}%"><span>${y}</span></i>`).join('')}<i class="now" style="left:${tlNowPct}%"><span>NOW</span></i></div>`;
}
/* links — each site's own icon + name; the row grows a little on hover to show them */
const TL_KIND = { web: 'Website', news: 'Article', ig: 'Instagram', fb: 'Facebook', yt: 'YouTube' };
const tlLinks = t => (t.links || []).length ? `<div class="tlkw"><div class="tlk">${t.links.map(([k, u, ic, lb], j) => `<a href="${u}" target="_blank" rel="noopener noreferrer" style="--j:${j}" aria-label="${esc(t.org)} — ${lb || TL_KIND[k]} (opens in a new tab)"><img src="assets/icons/${ic || k}.png" alt="" width="16" height="16" loading="lazy" decoding="async"><span>${lb || TL_KIND[k]}</span></a>`).join('')}</div></div>` : '';
const tlMo = d => d[0] * 12 + d[1] - 1;
function tlRow(t, i, open) {
  const L = tlPct(t.s), R = t.e ? Math.min(tlPct(t.e) + 100 / TL_N, tlNowPct) : tlNowPct, /* an end month that hasn't finished yet stops at the NOW line */ more = open && t.desc;
  const label = `<b>${esc(t.org)}</b><span>${esc(t.role)}<span class="tpd"><i> · </i>${D.period(t)}</span></span>${tlLinks(t)}`;
  return `<div class="tlr${more ? ' xp' : ''}" data-cat="${t.cat}" data-s="${tlMo(t.s)}" data-e="${t.e ? tlMo(t.e) : TL_NOW}" style="--d:${i * 60}ms"><div class="tll">${label}${more ? `<button class="tlx" aria-expanded="false" aria-controls="tld${i}" aria-label="More about ${esc(t.org)}">+</button>` : ''}</div><div class="trk" aria-hidden="true"><i class="bar" style="left:${L}%;width:${Math.max(.8, R - L)}%;--l:${L};--w:${Math.max(.8, R - L)}"></i></div>${more ? `<div class="tld" id="tld${i}" hidden><p>${esc(t.desc)}</p>${t.rel ? `<p class="rel"><span>RELATED</span>${t.rel.map(([l, h]) => h ? `<a href="${h}">${l} →</a>` : `<span class="r">${l}</span>`).join('')}</p>` : ''}</div>` : ''}</div>`;
}
/* scrubber — move the pointer across the years: a hairline follows it, and the rows that were active that month light up */
const MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function tlScrub(root) {
  const off = () => { root.classList.remove('scrub'); root.querySelectorAll('.tlr.on').forEach(r => r.classList.remove('on')); };
  root.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const tg = root.querySelector('.tg'); if (!tg) return;
    const r = tg.getBoundingClientRect(), x = e.clientX - r.left;
    if (x < 0 || x > r.width || getComputedStyle(tg).display === 'none') return off();
    const m = Math.min(TL_N - 1, Math.max(0, Math.floor(x / r.width * TL_N))), abs = TL_M0 + m;
    let cur = tg.querySelector('.cur');
    if (!cur) { cur = document.createElement('i'); cur.className = 'cur'; cur.innerHTML = '<span></span>'; tg.appendChild(cur); }
    cur.style.left = ((m + .5) / TL_N * 100) + '%';
    cur.firstChild.textContent = `${MONS[abs % 12]} ${Math.floor(abs / 12)}`;
    root.classList.add('scrub');
    root.querySelectorAll('.tlr').forEach(row => row.classList.toggle('on', +row.dataset.s <= abs && abs <= +row.dataset.e));
  });
  root.addEventListener('pointerleave', off);
}
$('#tlHome').innerHTML = tlAxis() + D.timeline.filter(t => t.home).map((t, i) => tlRow(t, i, false)).join('');  /* data is already in start order */
tlScrub($('#tlHome'));

/* notes — three latest as cards, only when there are three or more */
if (!NOTES_OPEN || D.notes.length < 3) $('#homeNotes').hidden = true;
$('#ncards').innerHTML = D.notes.slice(0, 3).map((n, i) => `<a class="ncd rv d${i}" href="#note-${n.id}"><span class="tg"><b>${n.type.toUpperCase()}</b>${n.topic}</span><h3>${esc(n.title)}</h3><ul class="tree"><li>${n.when} · ${n.min} min read</li></ul><span class="nft dash-t"><i class="sq" aria-hidden="true">→</i>Read note</span></a>`).join('');

/* Self (57차) — Home stack: one card per piece in the Self tab. Each card comes in from the right as you scroll; with two or more
   the section pins (sticky) and every further card slides in from beyond the right edge over the one before, which keeps a
   strip on the left (its number) and dims. One card: no pin, it only slides in while the section comes up. */
let pendingGoto = null;
const SBALL = [[12, 65.5], [36.5, 69], [61, 65], [24, 42], [49, 43], [36.5, 20]];  /* Thought · Habit · Root · Real · Me · Grow — % of the capsule, as in Figma */
const selfVis = s => s.vis === 'capsule'
  ? `<span class="cap still">${D.interviews.map((iv, k) => `<span class="ball" style="--x:${SBALL[k][0]}%;--y:${SBALL[k][1]}%">${iv.k.toUpperCase()}</span>`).join('')}</span>`
  : '';
const selfCard = (s, i) => `<a class="scard" href="#self-${s.key}" style="--i:${i}">
  <div class="st"><div class="stop">
    <span class="smeta"><span class="sidx">${pad(i + 1)}</span><span class="lab r">${esc(s.label).toUpperCase()}</span></span>
    <h3>${esc(s.title)}</h3><p>${esc(s.sum)}</p>
    ${s.tags ? `<span class="stags">${s.tags.map(t => `<i>${esc(t)}</i>`).join('')}</span>` : ''}
  </div><span class="btn w">Open <span aria-hidden="true">→</span></span></div>
  <div class="sv" aria-hidden="true"><i class="cn"></i><i class="cn"></i><i class="cn"></i><i class="cn"></i>${selfVis(s)}${s.count ? `<span class="scnt">${esc(s.count)}</span>` : ''}</div>
</a>`;
const sStack = $('#sstack'), sDeck = $('#sDeck'), sCount = $('#sCount');
sDeck.innerHTML = D.selfs.map(selfCard).join('');
const sCards = $$('.scard', sDeck), sN = sCards.length;
sStack.style.setProperty('--n', sN);
sStack.classList.toggle('multi', sN > 1);
sCount.hidden = sN < 2;
const easeOut3 = t => 1 - (1 - t) ** 3, easeIO3 = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let sHd = 78;
function sMeasure() { sHd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hd')) || 78; }
function sRun(r) { return Math.max(1, r.height - (innerHeight - sHd)); }  /* scroll distance while the stage is pinned */
function sLayout() {
  if (RM || current !== 'home' || !sN) return;
  const vh = innerHeight, vw = innerWidth, r = sStack.getBoundingClientRect();
  if (r.bottom < -40 || r.top > vh + 40) return;
  /* first card: slides in from the right while the section rises (stack top: viewport bottom → under the header) */
  const e = clamp((vh - r.top) / Math.max(1, vh - sHd));
  sCards[0].style.setProperty('--tx', ((1 - easeOut3(e)) * Math.min(vw * .5, 640)).toFixed(1) + 'px');
  if (sN < 2) return;
  const p = clamp((sHd - r.top) / sRun(r)) * (sN - 1), peek = parseFloat(getComputedStyle(sStack).getPropertyValue('--peek')) || 40;
  const deckL = sDeck.getBoundingClientRect().left;
  let top = 0;
  sCards.forEach((c, i) => {
    if (i > 0) {
      const f = clamp(p - (i - 1));
      c.style.setProperty('--tx', ((1 - easeIO3(f)) * (vw - deckL - i * peek + 48)).toFixed(1) + 'px');
      if (f >= .5) top = i;
    }
    c.style.setProperty('--dim', i < sN - 1 ? easeIO3(clamp(p - i)).toFixed(3) : 0);
  });
  sCount.textContent = `${pad(top + 1)} / ${pad(sN)}`;
}
/* keyboard: a card that is still off to the right scrolls the page to where it has come in */
sDeck.addEventListener('focusin', e => {
  const c = e.target.closest('.scard'), i = sCards.indexOf(c);
  if (RM || sN < 2 || i < 0) return;
  const r = sStack.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top - sHd + sRun(r) * i / (sN - 1), behavior: 'instant' });
});
sMeasure();
addEventListener('resize', () => { sMeasure(); sLayout(); }, { passive: true });

/* notes list */
const noteRow = n => `<a class="nr" href="#note-${n.id}"><span class="ty">${n.type.toUpperCase()}</span><span class="ti">${esc(n.title)}</span><span class="to">${n.topic}</span><span class="da">${n.when}</span></a>`;

/* ================= WORK ================= */
let workFilter = 'all';
const wcats = [['all', 'All'], ...D.CAT_ORDER.filter(c => D.works.some(w => w.cat === c)).map(c => [c, D.CAT[c]])];
$('#wTabs').innerHTML = wcats.map(([k, l]) => `<button class="tab" role="tab" data-f="${k}" aria-selected="false">${l}<small>${k === 'all' ? D.works.length : D.works.filter(w => w.cat === k).length}</small></button>`).join('');
/* a field with no projects yet: footer link hidden, other links open All */
$$('[data-filter]').forEach(a => { const f = a.dataset.filter; if (f === 'all' || D.works.some(w => w.cat === f)) return; const li = a.closest('.tree li'); if (li) li.remove(); else a.dataset.filter = 'all'; });
$('#wGrid').innerHTML = D.works.map(w => `<a class="wc rv" href="#project-${w.id}" data-cat="${w.cat}">${wImg(w)}<div lang="ko"><h3>${w.name}</h3><p class="ln">${esc(w.line)}</p><p>${D.meta(w)}</p></div></a>`).join('');
function applyWork(anim) {
  $$('#wTabs .tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.f === workFilter)));
  let n = 0;
  $$('#wGrid .wc').forEach(c => {
    const show = workFilter === 'all' || c.dataset.cat === workFilter;
    c.classList.toggle('out', !show);
    if (show && anim) { c.classList.add('in'); fadeIn(c, n++ * 50); }
  });
}
$('#wTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { workFilter = b.dataset.f; applyWork(true); } });

/* ================= WORK DETAIL ================= */
let spy = null, vidIO = null;
function renderProject(id) {
  const N = D.works.length, k = Math.max(0, D.works.findIndex(w => w.id === id)), w = D.works[k], prev = D.works[(k + N - 1) % N], next = D.works[(k + 1) % N];
  /* 12.15: only blocks with real content are drawn — no placeholder text or IMAGE boxes. Content per project lives in cases.js
     (timeline / team / role / tools, about, did, links, cover, glance, cs sections with blocks — see the list at the top of cases.js) */
  const facts = [['기간', w.timeline], ['팀', w.team], ['역할', w.role], ['도구', w.tools]].filter(f => f[1]);
  const did = w.did || [], links = w.links || [], secs = (w.cs || []).filter(c => c.title);
  const gl = w.glance ? [['문제', w.glance.problem], ['해결', w.glance.solution], ['결과', w.glance.outcome]].filter(g => g[1]) : [];
  const V = '?v=202612231540';
  /* 12.17: a .webm file is a muted looping clip — WebM (VP9) first, the .mp4 beside it for older Safari, the -poster.jpg until it plays.
     Clips play only while on screen (vidIO below) and never autoplay when reduced motion is on — then they show controls instead. */
  /* entry [file, caption, alt, width, height] — width/height give the clip its shape before it loads; .fr is the frame the 'duo' layout draws */
  const vid = (f, cap, alt, w, h) => { const b = `assets/works/${f.replace(/\.webm$/, '')}`; return `<figure class="vid${h > w ? ' tall' : ''}"><div class="fr"><video ${RM ? 'controls' : 'muted loop playsinline data-auto'} preload="none"${w ? ` width="${w}" height="${h}"` : ''} poster="${b}-poster.jpg${V}" aria-label="${esc(alt || cap || '')}"><source src="${b}.webm${V}" type="video/webm"><source src="${b}.mp4${V}" type="video/mp4"></video></div>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`; };
  const img = (f, cap, alt, w, h) => /\.webm$/.test(f) ? vid(f, cap, alt, w, h) : `<figure><img src="assets/works/${f}${V}" alt="${esc(alt || cap || '')}" loading="lazy" decoding="async">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
  const head = b => b.head ? `<p class="bh">${esc(b.head)}</p>` : '';
  const arrow = '<span class="ar" aria-hidden="true">→</span>';
  const BL = {
    chain: b => `<ol class="chain">${b.items.map(([kk, t], i) => `<li${i === b.items.length - 1 ? ' class="on"' : ''}><b>${esc(kk)}</b><p>${esc(t)}</p></li>`).join('')}</ol>`,
    cards: b => `${head(b)}<div class="cards c${b.cols || 3}">${b.items.map(([kk, t, p]) => `<div>${kk ? `<i>${esc(kk)}</i>` : ''}<h3>${esc(t)}</h3>${p ? `<p>${esc(p)}</p>` : ''}</div>`).join('')}</div>`,
    steps: b => `${head(b)}<ol class="steps${b.items.length === 3 ? ' three' : b.items.length === 5 ? ' five' : ''}">${b.items.map(([t, p, tag], i) => `<li><i>${pad(i + 1)}${tag ? `<em>${esc(tag)}</em>` : ''}</i><b>${esc(t)}</b><p>${esc(p)}</p></li>`).join('')}</ol>`,
    ins: b => `<div class="ins"><b>${esc(b.k || '핵심 인사이트')}</b><blockquote>${esc(b.q)}</blockquote>${b.s ? `<small>${esc(b.s)}</small>` : ''}</div>`,
    stats: b => `${head(b)}<div class="stats">${b.items.map(([v, l]) => `<div><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join('')}</div>`,
    compare: b => `${head(b)}<div class="cmp2">${b.items.map(c => `<div${c.on ? ' class="on"' : ''}><small>${esc(c.k)}</small><h3>${esc(c.title)}</h3>${c.flow ? `<p class="fl">${c.flow.map(x => `<span>${esc(x)}</span>`).join(arrow)}</p>` : ''}<ul>${c.pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join(`<span class="ar big" aria-hidden="true">→</span>`)}</div>`,
    table: b => `<div class="tbl ${b.cls || ''}"><table><thead><tr>${b.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r, i) => `<tr${i === b.hi ? ' class="on"' : ''}>${r.map((c, j) => j === 0 ? `<th scope="row">${esc(c)}</th>` : `<td data-l="${esc(b.head[j])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    trade: b => {
      const [l, c, r] = b.nodes, [a1, a2] = b.links;
      const node = (n, on) => `<div class="nd${on ? ' on' : ''}"><b>${esc(n[0])}</b>${n[1] ? `<small>${esc(n[1])}</small>` : ''}</div>`;
      const lane = (to, back, dir) => `<div class="ln ${dir}"><span class="give">${esc(to)}</span><span class="bk">${esc(back)}</span></div>`;
      return `<div class="trade">${node(l)}${lane(a1[0], a1[1], 'r')}${node(c, true)}${lane(a2[0], a2[1], 'l')}${node(r)}</div>`;
    },
    flow: b => `${head(b)}<p class="flow">${b.items.map((x, i) => `<span${i === (b.on ?? b.items.length - 1) ? ' class="on"' : ''}>${esc(x)}</span>`).join(arrow)}</p>`,
    /* phone clip beside its steps — syncDemo() below lights the step on screen */
    demo: b => `${b.who ? `<p class="bh">${esc(b.who)}</p>` : ''}<div class="demo"><div class="media">${vid(b.video, '', b.alt, 780, 1688)}</div><ol>${b.steps.map(([s, t, p], i) => `<li><button type="button" data-t="${s}"><i>${pad(i + 1)}</i><b>${esc(t)}</b><span>${esc(p)}</span></button></li>`).join('')}</ol></div>`,
    img: b => `${head(b)}<div class="media${b.fit ? ' ' + b.fit : (b.cols || b.imgs.length) === 2 ? ' h' : (b.cols || b.imgs.length) > 2 ? ' t' : ''}">${b.imgs.map(([f, cap, alt, w, h]) => img(f, cap, alt, w, h)).join('')}</div>`,
    track: b => `${head(b)}<ol class="track">${b.items.map(([t, sub, done]) => `<li${done ? ' class="done"' : ''}><i aria-hidden="true"></i><b>${esc(t)}</b><span>${esc(sub)}</span><small>${done ? '완료' : '계획'}</small></li>`).join('')}</ol>`,
    icons: b => `<div class="icons">${b.rows.map(r => `<div><p class="bh">${esc(r.k)}</p><ul>${r.items.map(([f, l]) => `<li><img src="assets/works/flask/ic-${f}.png${V}" alt="" width="80" height="80" loading="lazy"><span>${esc(l)}</span></li>`).join('')}</ul></div>`).join('')}</div>`,
    qmenu: b => `<div class="qmenu"><ul>${b.items.map(([f, l, note], i) => `<li${i >= b.fixed ? ' class="tr"' : ''}>${i >= b.fixed ? '<em>HOT</em>' : ''}<img src="assets/works/flask/ic-${f}.png${V}" alt="" width="72" height="72" loading="lazy"><span>${esc(l)}</span>${note ? `<small>${esc(note)}</small>` : ''}</li>`).join('')}</ul><p class="lg"><span>고정 · 위치가 바뀌지 않음</span><span>트렌드 · 하루 한 번 바뀜</span></p></div>`,
    list: b => `${head(b)}<ul class="blist">${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
  };
  const block = b => BL[b.t] ? `<div class="blk rv">${BL[b.t](b)}</div>` : '';
  const legacy = c => (c.imgs || []).length ? `<div class="media${c.imgs.length === 2 ? ' h' : c.imgs.length > 2 ? ' t' : ''} rv">${c.imgs.map(([f, cap]) => img(f, cap)).join('')}</div>` : '';
  const el = $('#pDetail');
  el.innerHTML = `
  <div class="wrap dt-hd">
    <a class="back rv" href="#work">‹  전체 작업</a>
    <p class="t-c rv kick">${D.CAT[w.cat].toUpperCase()}${w.year ? ' · ' + w.year : ''}</p>
    <h1 class="t-t rv d1">${w.name}</h1>
    <p class="lead rv d1">${esc(w.line)}</p>
    ${w.about ? `<p class="about rv d1">${esc(w.about)}</p>` : ''}
    ${facts.length ? `<dl class="facts rv d2">${facts.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${did.length ? `<div class="did rv d2"><b>What I did</b><ul>${did.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>` : ''}
    ${links.length ? `<div class="acts rv d2">${links.map(([l, u]) => `<a class="btn w" href="${u}" target="_blank" rel="noopener noreferrer">${esc(l)} <span aria-hidden="true">↗</span></a>`).join('')}</div>` : ''}
  </div>
  ${w.cover || gl.length ? `<div class="wrap">${w.cover ? `<div class="dt-cover rv">${img(w.cover, '', w.coverAlt)}</div>` : ''}${gl.length ? `<div class="sum rv" aria-label="문제, 해결, 결과">${gl.map(([t, v]) => `<div><b>${t}</b><p>${esc(v)}</p></div>`).join('')}</div>` : ''}</div>` : ''}
  ${secs.length > 1 ? `<nav class="stabs" aria-label="섹션"><div class="wrap">${secs.map(c => `<button data-sec="${c.key}">${esc(c.label)}</button>`).join('')}</div></nav>` : ''}
  ${secs.length ? `<div class="wrap">${secs.map((c, i) => `<section class="cs" id="cs-${c.key}"><span class="no rv">${pad(i + 1)} · ${esc(c.label).toUpperCase()}</span><h2 class="t-h rv">${esc(c.title)}</h2>${c.intro ? `<p class="intro rv">${esc(c.intro)}</p>` : ''}${(c.blocks || []).map(block).join('')}${legacy(c)}</section>`).join('')}</div>` : ''}
  <div class="wrap pn"><a href="#project-${prev.id}"><small>‹ 이전</small><b>${prev.name}</b></a><a href="#project-${next.id}"><small>다음 ›</small><b>${next.name}</b></a></div>
  <div class="wrap c"><a class="btn d" href="#work">전체 작업 보기 →</a></div>`;
  if (spy) { spy.disconnect(); spy = null; }
  if (secs.length > 1) {
    const bar = $('.stabs .wrap', el), btns = $$('[data-sec]', el);
    bar.addEventListener('click', e => { const b = e.target.closest('[data-sec]'); if (b) $('#cs-' + b.dataset.sec).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });
    const setOn = s => btns.forEach(b => {
      const on = b.dataset.sec === s; b.classList.toggle('on', on);
      if (on) bar.scrollTo({ left: b.offsetLeft - 24, behavior: RM ? 'auto' : 'smooth' });
    });
    spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(e.target.id.slice(3)); }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.cs', el).forEach(c => spy.observe(c));
  }
  observe(el);
  if (vidIO) vidIO.disconnect();
  vidIO = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }), { threshold: .25 });
  $$('video[data-auto]', el).forEach(v => vidIO.observe(v));
  $$('.demo', el).forEach(d => {
    const v = $('video', d), bs = $$('button', d), ts = bs.map(b => +b.dataset.t);
    const sync = () => { let k = 0; ts.forEach((t, i) => { if (v.currentTime >= t - .05) k = i; }); bs.forEach((b, i) => { b.classList.toggle('on', i === k); if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
    v.addEventListener('timeupdate', sync); v.addEventListener('seeked', sync); sync();
    bs.forEach((b, i) => b.addEventListener('click', () => {
      const go = () => { v.currentTime = ts[i] + (i ? 0 : .3); sync(); if (!RM) v.play().catch(() => {}); };
      if (v.readyState >= 1) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.preload = 'auto'; v.load(); }
    }));
  });
  if (window.HTF) HTF.scan(el);
  document.title = `${w.name} — Hyuna Kim`;
}

/* ================= SELF — interview (moved from About, 57차) ================= */
const ivText = $('#ivText');
function swapIv(html) {
  if (RM || !ivText.innerHTML) { ivText.innerHTML = html; return; }
  ivText.classList.add('swap');
  setTimeout(() => { ivText.innerHTML = html; ivText.classList.remove('swap'); }, 230);
}
const ivEmpty = `<p class="meta">INTERVIEWS · ${D.ivDate.toUpperCase()}</p><h3>Six words.</h3><p class="empty">Tap a ball in the capsule, or drag one and let go. A short interview on that keyword opens here.</p><div class="actions"><button class="btn w" data-act="draw">Draw a story</button></div>`;
function openIv(i) {
  const iv = D.interviews[i];
  swapIv(`<p class="meta">INTERVIEW ${pad(i + 1)} · ${D.ivDate.toUpperCase()}</p><h3>${iv.k}</h3><p class="q">${esc(iv.q)}</p><div class="a" lang="ko">${iv.a.map(p => `<p>${esc(p)}</p>`).join('')}</div>`);
  syncIv(); $('#ivStatus').textContent = `Opened ${iv.k}. ${ivCap.seen.size} of 6 seen.`;
}
function syncIv() {
  $('#ivCnt').textContent = `${ivCap.seen.size} / 6`;
  $$('#ivChips .chip').forEach((c, k) => { c.setAttribute('aria-pressed', String(k === ivCap.active)); c.classList.toggle('seen', ivCap.seen.has(k)); });
}
const ivCap = new Capsule($('#ivCap'), openIv);
$('#ivChips').innerHTML = D.interviews.map((iv, i) => `<button class="chip" data-i="${i}" aria-pressed="false">${iv.k}</button>`).join('');
$('#ivChips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) ivCap.pick(+c.dataset.i); });
$('#ivDraw').addEventListener('click', () => ivCap.draw1());
$('#ivReset').addEventListener('click', () => { ivCap.reset(); swapIv(ivEmpty); syncIv(); $('#ivStatus').textContent = 'You can draw from the start again.'; });
ivText.addEventListener('click', e => { if (e.target.closest('[data-act=draw]')) ivCap.draw1(); });
ivText.innerHTML = ivEmpty;

/* experience — full timeline with filters and expandable rows */
let tlCat = 'all';
$('#tlTabs').innerHTML = [['all', 'All'], ...D.TL_CATS].map(([k, l]) => `<button class="tab" role="tab" data-c="${k}" aria-selected="${k === 'all'}">${l}</button>`).join('');
function renderTl() {
  /* one list in start order; the tabs only filter it */
  $('#tlFull').innerHTML = tlAxis() + D.timeline.filter(t => tlCat === 'all' || t.cat === tlCat).map((t, i) => tlRow(t, i, true)).join('');
  $$('#tlTabs .tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.c === tlCat)));
}
renderTl();
/* Around the web — Notion-style bookmark cards (data.js press) */
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
$('#pressList').innerHTML = (D.press || []).map(p => `<a class="emb rv" href="${p.u}" target="_blank" rel="noopener noreferrer">${p.img ? `<span class="emb-i"><img src="${p.img}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></span>` : ''}<span class="emb-t"><span class="emb-h" lang="ko">${esc(p.t)}</span>${p.d && p.d !== p.t ? `<span class="emb-d" lang="ko">${esc(p.d)}</span>` : ''}<span class="emb-s"><img src="assets/icons/${p.ic || 'web'}.png" alt="" width="16" height="16" loading="lazy" decoding="async"><span>${host(p.u)}${p.act ? ` · ${esc(p.act)}` : ''}</span><span class="sr"> (opens in a new tab)</span></span></span></a>`).join('');
$('#tlTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { tlCat = b.dataset.c; renderTl(); $('#tlFull').classList.add('in'); } });
tlScrub($('#tlFull'));
$('#tlFull').addEventListener('click', e => {
  if (e.target.closest('.tlk a, .tld')) return;
  const row = e.target.closest('.tlr.xp'); if (!row) return;
  const b = row.querySelector('.tlx'), d = $('#' + b.getAttribute('aria-controls')), open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', String(open)); d.hidden = !open;
});

/* ================= NOTES ================= */
const nf = D.notes[0];
$('#nFeat').href = '#note-' + nf.id;
$('#nFeat').innerHTML = `<canvas class="ht" data-ht="planet" data-glow="2.4" aria-hidden="true"></canvas><div class="txt"><h3 class="t-h">${esc(nf.title)}</h3><p>${esc(nf.sum)}</p><span class="meta">${nf.type} · ${nf.topic} · ${nf.when} · ${nf.min} min read</span></div>${ph(nf)}`;
let nType = 'All', nTopicV = '';
$('#nTabs').innerHTML = ['All', ...D.TYPES].map(t => `<button class="tab" role="tab" data-t="${t}" aria-selected="false">${t}${t === 'All' ? `<small>${D.notes.length}</small>` : ''}</button>`).join('');
$('#nTopic').insertAdjacentHTML('beforeend', D.topics.map(t => `<option value="${t}">Topic: ${t}</option>`).join(''));
function renderNotes(anim) {
  const all = D.notes.slice(1).filter(n => (nType === 'All' || n.type === nType) && (!nTopicV || n.topic === nTopicV));
  $('#nList').innerHTML = all.map(noteRow).join('') || '<p class="muted" style="padding:24px 12px">No notes here yet.</p>';
  $('#nCount').textContent = all.length;
  $('#nEmpty').hidden = D.notes.length >= 3 + 1;
  $$('#nTabs .tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.t === nType)));
  if (anim) $$('.nr', $('#nList')).forEach((r, k) => fadeIn(r, k * 30));
}
$('#nTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { nType = b.dataset.t; renderNotes(true); } });
$('#nTopic').addEventListener('change', e => { nTopicV = e.target.value; renderNotes(true); });
renderNotes(false);

function renderNote(id) {
  const k = D.notes.findIndex(n => n.id === id), n = D.notes[k], N = D.notes.length;
  const older = D.notes[(k + 1) % N], newer = D.notes[(k - 1 + N) % N];
  const more = [1, 2, 3].map(j => D.notes[(k + j) % N]).filter(m => m !== n);
  const el = $('#nDetail');
  el.innerHTML = `
  <article>
    <header class="art art-hd"><a class="back rv" href="#notes">‹  All notes</a><span class="k rv">${n.topic} · ${n.type}</span><h1 class="t-t rv d1">${esc(n.title)}</h1><p class="m rv d1">${n.when} · ${n.min} min read</p></header>
    <div class="rv d2">${ph(n, '', '', 'art-cover')}</div>
    <div class="art">
      <div class="prose rv" lang="ko">
        <p>본문 첫 문단이 들어가는 자리예요. 한 문단은 3–5문장 정도로, 줄 길이는 720px을 넘지 않게 해서 읽기 편하게 만들어요.</p>
        <p>두 번째 문단. 노트는 길게 쓰지 않아도 돼요. 배운 것 하나, 생각 하나를 분명하게 남기는 게 목표예요.</p>
        <h2>소제목이 들어가는 자리</h2>
        <p>소제목 아래 문단. 필요하면 이미지와 캡션, 인용, 목록을 섞어 써요.</p>
        <figure>${ph(n)}<figcaption>이미지 설명 한 줄</figcaption></figure>
        <blockquote>인용이나 강조하고 싶은 한 문장이 들어가는 자리.</blockquote>
        <ul><li>목록 항목 하나</li><li>목록 항목 둘</li><li>목록 항목 셋</li></ul>
        <p>마무리 문단. 이 노트에서 남기고 싶은 생각을 한두 문장으로 정리해요.</p>
      </div>
      <div class="tags"><div class="t"><span>#${n.topic}</span><span>#${n.type}</span></div><button class="btn d" data-copylink>Copy link</button></div>
      <div class="pn" style="padding-bottom:0"><a href="#note-${older.id}"><small>‹ Previous</small><b>${esc(older.title)}</b></a><a href="#note-${newer.id}"><small>Next ›</small><b>${esc(newer.title)}</b></a></div>
    </div>
  </article>
  <div class="wrap more"><h2 class="t-h2">More notes</h2><div class="cards">${more.map(m => `<a href="#note-${m.id}"><small>${m.type} · ${m.topic}</small><b>${esc(m.title)}</b><span>${m.when}</span></a>`).join('')}</div></div>`;
  observe(el);
  document.title = `${n.title} — Hyuna Kim`;
}

/* ================= WRITE (editor demo) ================= */
const E = { title: $('#eTitle'), sum: $('#eSum'), body: $('#eBody'), bm: $('#bm'), stb: $('#stb'), main: $('#wMain') };
const DRAFT = 'bip-draft-v1';
const BLOCKS = [['T', '텍스트', '일반 문단', 'p'], ['H', '소제목', '섹션 나누기', 'h2'], ['▣', '이미지', '사진·GIF + 캡션', 'img'], ['❝', '인용', '강조하고 싶은 문장', 'quote'], ['•', '목록', '글머리 기호 목록', 'ul'], ['—', '구분선', '내용 사이 쉼표', 'hr'], ['▶', '임베드', '영상·링크·Figma', 'embed']];
const BODY0 = '<p>문단을 입력하세요. 단어를 선택하면 서식 도구가 떠요.</p><h2>소제목</h2><p>소제목 아래 문단이에요. 엔터를 치면 새 문단, \'/\'를 치면 블록 메뉴가 열려요.</p><p><br></p>';
const figHTML = () => `<figure contenteditable="false"><div class="ph" style="--x:30%;--y:80%" data-pick><span>IMAGE · 눌러서 올리기</span></div><figcaption contenteditable="true" data-ph="캡션을 입력하세요"></figcaption></figure>`;
let topicsOn = new Set(['Typography']), extraTopics = [], wType = '노트', slugTouched = false, saveT = 0, preview = false;
const imgIn = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
document.body.appendChild(imgIn);
let imgTarget = null;
try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* ignore */ }

function caret(el, atEnd) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(!atEnd); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function curBlock() {
  const s = getSelection(); if (!s.rangeCount) return null;
  let n = s.anchorNode; if (!n || !E.body.contains(n) || n === E.body) return null;
  while (n && n.parentNode !== E.body) n = n.parentNode;
  return n;
}
function ensureBody() { if (!E.body.firstElementChild) E.body.innerHTML = '<p><br></p>'; }
function markEmpty() {
  $$('p.empty', E.body).forEach(p => p.classList.remove('empty'));
  const b = curBlock(); if (b && b.nodeName === 'P' && !b.textContent && document.activeElement === E.body) b.classList.add('empty');
  E.title.classList.toggle('empty', !E.title.textContent);
  E.sum.classList.toggle('empty', !E.sum.textContent);
}
/* slash menu */
let bmOpen = false, bmSel = 0, bmItems = [], bmBlock = null;
function bmShow(q) {
  bmItems = BLOCKS.filter(b => !q || b[1].includes(q) || b[3].startsWith(q.toLowerCase()));
  bmSel = clamp(bmSel, 0, Math.max(0, bmItems.length - 1));
  E.bm.innerHTML = '<h5>블록 추가</h5>' + (bmItems.length ? bmItems.map((b, k) => `<button role="option" data-k="${k}" class="${k === bmSel ? 'on' : ''}" aria-selected="${k === bmSel}"><i>${b[0]}</i><span><b>${b[1]}</b><small>${b[2]}</small></span></button>`).join('') : '<p class="none">맞는 블록이 없어요</p>');
  const s = getSelection(); let r = s.rangeCount ? s.getRangeAt(0).getBoundingClientRect() : null;
  if (!r || (!r.width && !r.height && !r.top)) r = bmBlock.getBoundingClientRect();
  const top = r.bottom + 8 + 360 > innerHeight ? Math.max(8, r.top - 368) : r.bottom + 8;
  E.bm.style.top = top + 'px'; E.bm.style.left = clamp(r.left, 8, innerWidth - 288) + 'px';
  E.bm.classList.add('on'); bmOpen = true;
}
function bmHide() { E.bm.classList.remove('on'); bmOpen = false; bmSel = 0; }
function bmChoose(k) {
  const b = bmItems[k], blk = bmBlock; bmHide(); if (!b || !blk) return;
  const after = () => { const p = document.createElement('p'); p.innerHTML = '<br>'; return p; };
  let node, focus;
  if (b[3] === 'p') { blk.innerHTML = '<br>'; focus = blk; }
  else if (b[3] === 'h2' || b[3] === 'quote') { node = document.createElement(b[3] === 'h2' ? 'h2' : 'blockquote'); node.innerHTML = '<br>'; blk.replaceWith(node); focus = node; }
  else if (b[3] === 'ul') { node = document.createElement('ul'); node.innerHTML = '<li><br></li>'; blk.replaceWith(node); focus = node.firstChild; }
  else {
    const tmp = document.createElement('div');
    tmp.innerHTML = b[3] === 'hr' ? '<hr contenteditable="false">' : b[3] === 'img' ? figHTML() : '<div class="embed" contenteditable="false">▶  임베드 자리 — 영상·Figma·웹페이지 링크가 이 카드로 보여요 (데모)</div>';
    node = tmp.firstChild; blk.replaceWith(node); const p = after(); node.after(p);
    focus = b[3] === 'img' ? $('figcaption', node) : p;
  }
  E.body.focus(); caret(focus, true); markEmpty(); queueSave();
}
E.bm.addEventListener('mousedown', e => e.preventDefault());
E.bm.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) bmChoose(+b.dataset.k); });
E.body.addEventListener('input', () => {
  ensureBody();
  const b = curBlock();
  if (b && b.nodeName === 'P' && /^\/\S*$/.test(b.textContent)) { bmBlock = b; bmShow(b.textContent.slice(1)); } else if (bmOpen) bmHide();
  markEmpty(); queueSave();
});
E.body.addEventListener('keydown', e => {
  if (!bmOpen) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); bmSel = (bmSel + (e.key === 'ArrowDown' ? 1 : -1) + bmItems.length) % Math.max(1, bmItems.length); bmShow(bmBlock.textContent.slice(1)); }
  else if (e.key === 'Enter') { e.preventDefault(); bmChoose(bmSel); }
  else if (e.key === 'Escape') { e.preventDefault(); bmHide(); }
});
E.body.addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) { imgTarget = p; imgIn.click(); } });
imgIn.addEventListener('change', () => {
  const f = imgIn.files[0]; if (!f || !imgTarget) return;
  const img = new Image(); img.src = URL.createObjectURL(f); img.alt = '';
  imgTarget.innerHTML = ''; imgTarget.appendChild(img); imgIn.value = ''; queueSave();
});
[E.title, E.sum].forEach((el, k) => {
  el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const nx = k ? E.body : E.sum; nx.focus(); caret(nx.firstElementChild || nx, false); } });
  el.addEventListener('input', () => { markEmpty(); if (!k) syncSlug(); queueSave(); });
});
[E.title, E.sum, E.body].forEach(el => el.addEventListener('paste', e => {
  e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain');
  document.execCommand('insertText', false, el === E.body ? t : t.replace(/\s*\n\s*/g, ' '));
}));
E.body.addEventListener('focus', markEmpty); E.body.addEventListener('blur', () => { setTimeout(() => { if (!E.bm.matches(':hover')) bmHide(); markEmpty(); }, 120); });

/* selection toolbar */
const stbHTML = E.stb.innerHTML;
let linkRange = null;
function stbPlace() {
  const s = getSelection();
  if (linkRange) return;
  if (current !== 'write' || preview || !s.rangeCount || s.isCollapsed || !E.body.contains(s.anchorNode) || !E.body.contains(s.focusNode)) { E.stb.classList.remove('on'); return; }
  const r = s.getRangeAt(0).getBoundingClientRect();
  E.stb.classList.add('on');
  const w = E.stb.offsetWidth;
  E.stb.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
  E.stb.style.top = Math.max(68, r.top - 52) + 'px';
  $$('[data-cmd]', E.stb).forEach(b => { try { b.classList.toggle('on', ['bold', 'italic', 'underline', 'strikeThrough'].includes(b.dataset.cmd) && document.queryCommandState(b.dataset.cmd)); } catch (e) { /* ignore */ } });
}
document.addEventListener('selectionchange', () => { if (current === 'write') { stbPlace(); } });
E.stb.addEventListener('mousedown', e => { if (e.target.nodeName !== 'INPUT') e.preventDefault(); });
E.stb.addEventListener('click', e => {
  const b = e.target.closest('[data-cmd]'); if (!b) return;
  const c = b.dataset.cmd, blk = curBlock();
  if (c === 'link') {
    linkRange = getSelection().getRangeAt(0).cloneRange();
    E.stb.innerHTML = '<input type="url" placeholder="https:// 링크 붙여넣기" aria-label="링크 주소"><button data-ok>적용</button>';
    $('input', E.stb).focus(); return;
  }
  if (c === 'h2') document.execCommand('formatBlock', false, blk && blk.nodeName === 'H2' ? 'p' : 'h2');
  else if (c === 'quote') document.execCommand('formatBlock', false, blk && blk.nodeName === 'BLOCKQUOTE' ? 'p' : 'blockquote');
  else if (c === 'list') document.execCommand('insertUnorderedList');
  else document.execCommand(c);
  stbPlace(); queueSave();
});
function linkDone(apply) {
  const v = ($('input', E.stb) || {}).value || '';
  E.stb.innerHTML = stbHTML;
  const r = linkRange; linkRange = null;
  if (!r) return;
  E.body.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  if (apply && /^https?:\/\/\S+$/.test(v.trim())) { document.execCommand('createLink', false, v.trim()); queueSave(); }
  else if (apply && v.trim()) toast('https:// 로 시작하는 주소를 넣어 주세요');
  stbPlace();
}
E.stb.addEventListener('keydown', e => { if (e.target.nodeName !== 'INPUT') return; if (e.key === 'Enter') { e.preventDefault(); linkDone(true); } if (e.key === 'Escape') { e.preventDefault(); linkDone(false); } });
E.stb.addEventListener('click', e => { if (e.target.closest('[data-ok]')) linkDone(true); });

/* cover */
const cover = $('#wCover'), coverIn = $('#wCoverIn'), coverHTML = cover.innerHTML;
function setCover(file) {
  if (!file || !file.type.startsWith('image/')) return;
  cover.classList.add('has');
  cover.innerHTML = `<img alt="커버 이미지 미리보기" src="${URL.createObjectURL(file)}"><button class="btn d rm" type="button">커버 지우기</button>`;
  toast('커버는 이 화면에서만 미리 보여요 (임시저장에는 포함되지 않아요)');
}
cover.addEventListener('change', e => { if (e.target.id === 'wCoverIn') setCover(e.target.files[0]); });
cover.addEventListener('click', e => { if (e.target.closest('.rm')) { e.preventDefault(); cover.classList.remove('has'); cover.innerHTML = coverHTML; } else if (cover.classList.contains('has')) e.preventDefault(); });
cover.addEventListener('dragover', e => { e.preventDefault(); cover.classList.add('over'); });
cover.addEventListener('dragleave', () => cover.classList.remove('over'));
cover.addEventListener('drop', e => { e.preventDefault(); cover.classList.remove('over'); setCover(e.dataTransfer.files[0]); });

/* side panel */
function renderTopics() {
  $('#wTopics').innerHTML = [...D.topics, ...extraTopics].map(t => `<button type="button" data-t="${esc(t)}" aria-pressed="${topicsOn.has(t)}">${esc(t)}</button>`).join('') + '<button type="button" data-new>+ 새 주제</button>';
}
$('#wTopics').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-new')) {
    const inp = Object.assign(document.createElement('input'), { placeholder: '주제 이름', maxLength: 12 });
    b.replaceWith(inp); inp.focus();
    const done = ok => { const v = inp.value.trim(); if (ok && v && ![...D.topics, ...extraTopics].includes(v)) { extraTopics.push(v); topicsOn.add(v); } renderTopics(); queueSave(); };
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); done(true); } if (ev.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true));
    return;
  }
  const t = b.dataset.t; topicsOn.has(t) ? topicsOn.delete(t) : topicsOn.add(t); b.setAttribute('aria-pressed', String(topicsOn.has(t))); queueSave();
});
$('#wType').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wType = b.textContent; $$('#wType button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); queueSave(); });
$('#wSum').addEventListener('input', () => { $('#wSumCnt').textContent = `${$('#wSum').value.length} / 120`; queueSave(); });
$('#wSlug').addEventListener('input', () => { slugTouched = true; queueSave(); });
$('#wDate').addEventListener('change', queueSave);
$$('input[name=vis]').forEach(r => r.addEventListener('change', queueSave));
function syncSlug() {
  if (slugTouched) return;
  const s = E.title.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  $('#wSlug').value = s || 'note-' + ($('#wDate').value || today()).replace(/-/g, '');
}
function stats() {
  const n = (E.title.textContent + E.sum.textContent + E.body.textContent).length;
  $('#wStat').textContent = `${n.toLocaleString('ko-KR')}자 · 약 ${Math.max(1, Math.round(n / 500))}분 읽기 · 자동 저장 켜짐`;
}
function queueSave() {
  stats(); clearTimeout(saveT);
  saveT = setTimeout(() => {
    const ok = store.set(DRAFT, {
      title: E.title.textContent, sum: E.sum.textContent, body: E.body.innerHTML, type: wType, topics: [...topicsOn], extra: extraTopics,
      summary: $('#wSum').value, slug: $('#wSlug').value, slugTouched, date: $('#wDate').value, vis: ($('input[name=vis]:checked') || {}).value, t: Date.now()
    });
    $('#wSaved').textContent = ok ? `임시저장됨 · ${hhmm(new Date())}` : '이 브라우저에서는 임시저장이 꺼져 있어요';
  }, 600);
}
function loadDraft() {
  const d = store.get(DRAFT);
  $('#wDate').value = today();
  if (d && typeof d === 'object') {
    E.title.textContent = d.title || ''; E.sum.textContent = d.sum || '';
    E.body.innerHTML = d.body || BODY0;
    $$('img', E.body).forEach(img => { if (/^blob:/.test(img.getAttribute('src') || '')) { const p = img.parentNode; p.innerHTML = '<span>IMAGE · 눌러서 다시 올리기</span>'; } });
    wType = d.type === '에세이' ? '에세이' : '노트';
    topicsOn = new Set(Array.isArray(d.topics) ? d.topics : []); extraTopics = Array.isArray(d.extra) ? d.extra : [];
    $('#wSum').value = d.summary || ''; $('#wSlug').value = d.slug || 'note-title'; slugTouched = !!d.slugTouched;
    if (d.date) $('#wDate').value = d.date;
    const v = $(`input[name=vis][value="${d.vis}"]`); if (v) v.checked = true;
    if (d.t) $('#wSaved').textContent = `임시저장됨 · ${hhmm(new Date(d.t))}`;
  } else { E.body.innerHTML = BODY0; syncSlug(); }
  $$('#wType button').forEach(x => x.setAttribute('aria-pressed', String(x.textContent === wType)));
  $('#wSumCnt').textContent = `${$('#wSum').value.length} / 120`;
  renderTopics(); markEmpty(); stats();
}
$('#wPreview').addEventListener('click', () => {
  preview = !preview; E.main.classList.toggle('pv', preview);
  [E.title, E.sum, E.body].forEach(el => el.setAttribute('contenteditable', String(!preview)));
  $$('figcaption', E.body).forEach(el => el.setAttribute('contenteditable', String(!preview)));
  $('#wPreview').textContent = preview ? '편집으로 돌아가기' : '미리보기';
  $('#wPreview').setAttribute('aria-pressed', String(preview));
  bmHide(); E.stb.classList.remove('on');
});
$('#wPublish').addEventListener('click', () => {
  if (!E.title.textContent.trim()) { toast('제목을 먼저 적어 주세요'); E.title.focus(); return; }
  dialog('아직 발행할 곳이 연결되지 않았어요', '이 화면은 글쓰기 흐름을 확인하는 데모예요. 쓴 내용은 이 브라우저에만 임시저장되고, 사이트에 실제로 올라가지는 않아요.');
});
loadDraft();

/* ================= ROUTER ================= */
const pages = Object.fromEntries($$('[data-page]').map(p => [p.dataset.page, p]));
const TITLES = { home: 'brilliant.in.practice', work: 'Work — brilliant.in.practice', about: 'About — brilliant.in.practice', self: 'Self — brilliant.in.practice', notes: 'Notes — brilliant.in.practice', 'notes-soon': 'Notes — brilliant.in.practice', write: '새 글 — brilliant.in.practice' };
let current = null;
function route() {
  const h = location.hash.slice(1);
  let page = 'home', arg = null, m, anchor = null;
  if (!NOTES_OPEN && (h === 'notes' || h === 'note' || h === 'write' || /^note-\d\d$/.test(h))) { page = 'notes-soon'; if (h !== 'notes') history.replaceState(null, '', '#notes'); }
  else if (h === 'contact') anchor = 'cta';
  else if (pages[h] && h !== 'project' && h !== 'note' && h !== 'notes-soon') page = h;
  else if ((m = /^project-(\d\d)$/.exec(h)) && D.works.some(w => w.id === m[1])) { page = 'project'; arg = m[1]; }
  else if ((m = /^note-(\d\d)$/.exec(h)) && D.notes.some(n => n.id === m[1])) { page = 'note'; arg = m[1]; }
  else if ((m = /^self-([a-z0-9-]+)$/.exec(h)) && D.selfs.some(s => s.key === m[1])) { page = 'self'; anchor = h; }
  current = page;
  Object.values(pages).forEach(p => p.classList.toggle('on', p.dataset.page === page));
  document.body.classList.toggle('writing', page === 'write');
  const navKey = { project: 'work', note: 'notes', write: 'notes', 'notes-soon': 'notes' }[page] || page;
  $$('[data-nav]').forEach(a => a.dataset.nav === navKey ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  bmHide(); E.stb.classList.remove('on');
  if (spy && page !== 'project') { spy.disconnect(); spy = null; }
  scrollTo(0, 0);
  if (TITLES[page]) document.title = TITLES[page];
  if (page === 'home') { heroSize(); heroStart(); }
  if (anchor) requestAnimationFrame(() => $('#' + anchor).scrollIntoView({ behavior: 'auto' }));
  if (page === 'work') applyWork(true);
  if (page === 'project') renderProject(arg);
  if (page === 'note') renderNote(arg);
  if (page === 'write' && !E.title.textContent) setTimeout(() => E.title.focus(), 60);
  if (pendingGoto) { const g = $('#' + pendingGoto); pendingGoto = null; if (g) setTimeout(() => g.scrollIntoView({ behavior: 'auto' }), 80); }
  observe(pages[page]);
  if (window.HTF) { HTF.scan(pages[page]); HTF.scan($('#ft')); }
  onScroll();
}
addEventListener('hashchange', route);

/* header + reading progress */
const hd = $('#hd'), prog = $('#prog');
let ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY;
  hd.classList.toggle('solid', y > 24);
  if (current === 'home') { hero.style.setProperty('--sp', clamp(y / Math.max(1, hero.offsetHeight)).toFixed(4)); sLayout(); }  /* hero scroll progress 0 → 1 · Self stack */
  if (current === 'project' || current === 'note') {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.setProperty('--p', max > 0 ? clamp(y / max).toFixed(4) : 0);
  } else prog.style.setProperty('--p', 0);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape') closeDlg(); });

route();
}
