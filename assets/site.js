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
/* Notes open by themselves with the first published note (content/notes.js); until then #notes shows the 'not open yet' page.
   owner(): this browser is signed in to write. Only shows buttons — the server checks every write (api/_lib.js). */
const owner = () => /(?:^|;\s*)bip_owner=1/.test(document.cookie);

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
let dlgAns = null;
const closeDlg = ok => { $('#dlg').classList.remove('on'); $('#dlgNo').hidden = true; $('#dlgOk').textContent = '확인'; const f = dlgAns; dlgAns = null; if (f) f(ok === true); };
/* a question with 취소 and a named action → true / false */
const ask = (title, body, yes) => { closeDlg(); $('#dlgNo').hidden = false; $('#dlgOk').textContent = yes; dialog(title, body); return new Promise(ok => { dlgAns = ok; }); };
$('#dlgOk').addEventListener('click', () => closeDlg(true));
$('#dlgNo').addEventListener('click', () => closeDlg(false));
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
  $$('.htl, .lead', hero).forEach(el => el.getAnimations().forEach(a => { a.cancel(); a.play(); }));   /* the words come in again with it */
  srvKick();
}
if (!RM) hero.classList.add('intro-wait');
function heroSize() { srvOrigin(); }
/* 2026.12.26, 사용자: "홈 버튼 누를때마다 다시 재생되도록" — every arrival at the top of Home plays the intro from the start */
function heroReset() {
  if (RM || !srvPlayed) return;
  srvPlayed = false; INTRO.pending = true;
  hero.classList.remove('intro-go'); hero.classList.add('intro-wait'); burst.classList.remove('go');
  srvPose(0);
}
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
const wImg = w => w.thumb ? `<div class="ph has" style="--x:${w.x};--y:${w.y}"><img src="assets/works/${w.thumb}?v=202612290010" alt="" width="688" height="480" loading="lazy" decoding="async">${w.mini ? '<span class="mini">Mini project</span>' : ''}</div>` : ph(w);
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
const noteRow = n => `<a class="nr" href="#note-${n.id}"><span class="ty">${n.type.toUpperCase()}</span><span class="ti">${esc(n.title)}</span><span class="to">${esc(n.topic)}</span><span class="da">${n.when}</span></a>`;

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
$('#wTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { workFilter = b.dataset.f; sortWork(); } });

/* ================= WORK DETAIL ================= */
let spy = null, railIO = null, vidIO = null;
function renderProject(id) {
  const N = D.works.length, k = Math.max(0, D.works.findIndex(w => w.id === id)), w = D.works[k], prev = D.works[(k + N - 1) % N], next = D.works[(k + 1) % N];
  /* 12.15: only blocks with real content are drawn — no placeholder text or IMAGE boxes. Content per project lives in cases.js
     (context / timeline / team / role / tools, about, links, cover, glance, cs sections with blocks — see the list at the top of cases.js) */
  const facts = [['Context', w.context], ['Timeline', w.timeline], ['Team', w.team], ['Role', w.role], ['Tools', w.tools]].filter(f => f[1]);  /* 12.26: same five, English labels */
  const links = w.links || [], secs = (w.cs || []).filter(c => c.title || c.bare);
  const gl = w.glance ? [['Problem', w.glance.problem], ['Solution', w.glance.solution], ['Result', w.glance.outcome]].filter(g => g[1]) : [];
  const ICO = window.BIP_ICONS;
  const V = '?v=202612290010';
  /* 12.17: a .webm file is a muted looping clip — WebM (VP9) first, the .mp4 beside it for older Safari, the -poster.jpg until it plays.
     Clips play only while on screen (vidIO below) and never autoplay when reduced motion is on — then they show controls instead. */
  /* entry [file, caption, alt, width, height] — width/height give the clip its shape before it loads; .fr is the frame the 'duo' layout draws */
  const vid = (f, cap, alt, w, h, poster) => { const b = `assets/works/${f.replace(/\.webm$/, '')}`; return `<figure class="vid${h > w ? ' tall' : ''}"><div class="fr"><video ${RM ? 'controls' : 'muted loop playsinline data-auto'} preload="none"${w ? ` width="${w}" height="${h}"` : ''} poster="${poster ? `assets/works/${poster}` : `${b}-poster.jpg`}${V}"${poster ? ` style="background:url(assets/works/${poster}${V}) center/100% 100%"` : ''} aria-label="${esc(alt || cap || '')}"><source src="${b}.webm${V}" type="video/webm"><source src="${b}.mp4${V}" type="video/mp4"></video></div>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`; };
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
  /* 12.26 (84차): projects with `bk: true` are a stack of note blocks (blocks.js) plus six work-only ones — Figma page WORK.
     W-1 facts · W-2 section list beside the text (PC) / tabs in the page (tablet, phone) · W-4 four-cell flow · W-5 / W-6 phone clip left / right + steps ·
     W-7 two columns · W-8 numbers · W-9 table · W-10 four pictures · W-11 two pictures with words · W-12 six icons · W-13 caption · W-14 hero shot · W-15 four-picture flow · W-19 problem / solution / outcome · W-20 picture cards · W-21 grouped steps · W-22 pain points.
     The block types are listed at the top of cases.js. */
  const stacked = () => {
    const X = n => B.html({ t: 'X-' + n }), P = t => `<p>${esc(t)}</p>`, still = (f, alt, pos, eager) => `<figure class="b-img"><img src="assets/works/${f}${V}" alt="${esc(alt || '')}"${pos ? ` style="object-position:${pos}"` : ''}${eager ? '' : ' loading="lazy"'} decoding="async"></figure>`;
    /* 12.27 (110차): W-3 text columns are gone — W-19 problem → solution + outcome · W-20 picture cards · W-21 grouped steps · W-22 pain points. --ac is the project colour. */
    const pic20 = k => k[0] === '=' ? `<img class="ph" src="assets/works/${k.slice(1)}${V}" alt="" width="1040" height="650" loading="lazy" decoding="async">` : k[0] === '@' ? `<span class="sc" aria-hidden="true"><svg viewBox="0 0 320 176">${ICO.s[k.slice(1)].replace(/\{(\w)\}/g, (_, c) => ({ A: 'var(--ac)', W: '#F2F2F7', G: '#7C7C82', D: '#3A3A3C' })[c])}</svg></span>` : `<span class="ic" aria-hidden="true"><svg viewBox="0 0 256 256" fill="currentColor">${ICO.i[k]}</svg></span>`;
    const chip = t => `<span class="dg-c">${esc(t)}</span>`;
    const w19 = g => sec('b-w19', 'W-19', g.map(([k, [t, p]]) => `<div>${chip(k)}<h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join(''));
    const w4 = b => `<section class="b b-w4" data-t="W-4">${b.head ? `<p class="b-cap">${esc(b.head)}</p>` : ''}<ol>${b.items.map((x, i) => `<li${i === b.on ? ' class="on"' : ''}>${esc(x)}</li>`).join('')}</ol></section>`;
    let side = 0;
    const w5 = b => { const rev = side++ % 2; return `<section class="b b-w5${rev ? ' is-rev' : ''}${b.w ? ' is-crop' : ''}" data-t="${rev ? 'W-6' : 'W-5'}"><div class="demo"${b.range ? ` data-range="${b.range}"` : ''}><div class="media">${vid(b.video, '', b.alt, b.w || 780, b.h || 1688, b.poster)}</div><div class="b-tx">${b.who ? `<div class="b-hd"><p class="b-cap">${esc(b.who[0])}</p><h3 class="b-sub">${esc(b.who[1])}</h3></div>` : ''}<ol>${b.steps.map(([t0, t, p], i) => `<li><button type="button" data-t="${t0}"><i>${pad(i + 1)}</i><b>${esc(t)}</b><span>${esc(p)}</span></button></li>`).join('')}</ol></div></div></section>`; };
    const hd = b => b.head ? `<p class="b-cap b-top">${esc(b.head)}</p>` : '';
    const words = (k, t, p) => `${k || t ? `<div class="b-hd">${k ? `<p class="b-cap">${esc(k)}</p>` : ''}${t ? `<h3 class="b-sub">${esc(t)}</h3>` : ''}</div>` : ''}${p ? `<p class="b-body">${esc(p)}</p>` : ''}`;
    /* a .webm cover: a muted loop behind the menu bar; the poster (its first frame) alone when reduced motion is on */
    const loopCover = (f, alt) => { const b = `assets/works/${f.replace(/\.webm$/, '')}`; return RM ? still(f.replace(/\.webm$/, '-poster.jpg'), alt, '', true) : `<figure class="b-img"><video muted loop playsinline data-auto preload="auto" width="2160" height="840" poster="${b}-poster.jpg${V}" role="img" aria-label="${esc(alt || '')}"><source src="${b}.webm${V}" type="video/webm"><source src="${b}.mp4${V}" type="video/mp4"></video></figure>`; };
    /* a clip in a picture block: plays only on screen (vidIO), shows controls when reduced motion is on */
    const loopPic = (f, alt, w, h) => { const b = `assets/works/${f.replace(/\.webm$/, '')}`; return `<figure class="b-img"${w ? ` style="aspect-ratio:${w}/${h};background:none"` : ''}><video ${RM ? 'controls' : 'muted loop playsinline data-auto'} preload="none" poster="${b}-poster.jpg${V}" aria-label="${esc(alt || '')}"><source src="${b}.webm${V}" type="video/webm"><source src="${b}.mp4${V}" type="video/mp4"></video></figure>`; };
    const media = (f, alt, mw, mh) => /\.webm$/.test(f) ? vid(f, '', alt, mw, mh) : `<img src="assets/works/${f}${V}" alt="${esc(alt || '')}"${mw ? ` width="${mw}" height="${mh}"` : ''} loading="lazy" decoding="async">`;
    const sec = (cls, t, inner) => `<section class="b ${cls}" data-t="${t}">${inner}</section>`;
    let flip = 0;
    const shot14 = alt => sec('b-w14', 'W-14', ['l', 'r'].map(k => `<img src="assets/works/${dir}/hero-${k}.webp${V}" alt="${k === 'l' ? esc(alt) : ''}" width="1080" height="1236" loading="lazy" decoding="async">`).join(''));
    const W = {
      icards: b => sec(`b-w20 ${/^[@=]/.test(b.items[0][0]) ? 'is-n' + b.items.length : `is-list is-c${b.items.length}`}${b.flow ? ' is-flow' : ''}`, 'W-20', `${hd(b)}<${b.flow ? 'ol' : 'ul'}>${b.items.map(([k, l, t, p]) => `<li${k[0] === '@' ? ' class="has-sc"' : k[0] === '=' ? ' class="has-sc has-ph"' : ''}>${pic20(k)}<div><small>${esc(l)}</small><h3>${esc(t)}</h3><p>${esc(p)}</p></div></li>`).join('')}</${b.flow ? 'ol' : 'ul'}>`),
      phase: b => sec('b-w21', 'W-21', `${hd(b)}<ol>${b.panels.map(([n, it]) => `<li><b>${esc(n)}</b><ol>${it.map(([l, t, p]) => `<li><small>${esc(l)}</small><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></li>`).join('')}</ol>`),
      pain: b => sec('b-w22', 'W-22', `${hd(b)}<ul>${b.items.map(([c, t, p]) => `<li>${chip(c)}<h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('')}</ul>`),
      two: b => sec('b-w7', 'W-7', `${hd(b)}<div class="b-2">${b.items.map(i => `<div>${words(...i)}</div>`).join('')}</div>`),
      nums: b => sec('b-w8', 'W-8', `${hd(b)}${b.items.map(([v, l]) => `<div><strong>${esc(v)}</strong><p class="b-body">${esc(l)}</p></div>`).join('')}`),
      table: b => sec('b-w9', 'W-9', `${hd(b)}<table class="c${b.cols.length}"><thead><tr>${b.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((row, i) => `<tr${i === b.hi ? ' class="on"' : ''}>${row.map((c, j) => j ? `<td data-l="${esc(b.cols[j])}">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>`),
      hero: b => shot14(b.alt),
      shots: b => sec(`b-w10${b.h > b.w ? ' is-ph' : ''}`, 'W-10', `${hd(b)}${b.items.map(([f, c]) => `<figure>${media(f, c, b.w, b.h)}<figcaption>${esc(c)}</figcaption></figure>`).join('')}`),
      picards: b => sec('b-w16', 'W-16', `${hd(b)}${b.items.map(([f, h, d, alt], i) => `<figure><div class="im">${media(f, alt, i ? 720 : 1560, 960)}</div><figcaption><h3>${esc(h)}</h3><p class="b-body">${esc(d)}</p></figcaption></figure>`).join('')}`),
      pair: b => sec(`b-w11 is-${b.mode}`, 'W-11', b.items.map(([f, k, t, p, mw, mh]) => `<div><div class="pn-m${mh > mw ? ' tall' : ''}">${media(f, `${k}: ${t}`, mw, mh)}</div>${words(k, t, p)}</div>`).join('')),
      icons: b => sec('b-w12', 'W-12', `${hd(b)}<ul>${b.items.map(([f, l, note, on]) => `<li${on ? ' class="on"' : ''}><span class="ic"><img src="assets/works/flask/ic-${f}.png${V}" alt="" width="64" height="64" loading="lazy"></span><b>${esc(l)}</b>${note ? `<small>${esc(note)}</small>` : ''}</li>`).join('')}</ul>`),
      /* W-17 — a graphic drawn as one image, laid out per width (PC, tablet ≤ 899 — null uses the PC file — and phone ≤ 640), optional caption */
      art: b => { const u = x => `assets/works/${b.f}${x}.webp${V}`, [p, t, m] = b.size; return sec('b-w17', 'W-17', `<picture><source media="(max-width:640px)" srcset="${u('-m')}" width="${m[0]}" height="${m[1]}">${t ? `<source media="(max-width:899px)" srcset="${u('-t')}" width="${t[0]}" height="${t[1]}">` : ''}<img src="${u('')}" alt="${esc(b.alt)}" width="${p[0]}" height="${p[1]}" loading="lazy" decoding="async"></picture>`) + (b.cap ? sec('b-w13', 'W-13', `<p>${esc(b.cap)}</p>`) : ''); },
      pic: b => sec(`b-g is-g${b.r}${b.clear ? ' is-clear' : ''}`, { 43: 'G-1', 169: 'G-2', 219: 'G-3' }[b.r], (/\.webm$/.test(b.f) ? loopPic(b.f, b.alt || b.cap, b.w, b.h) : still(b.f, b.alt || b.cap, b.pos))) + (b.cap ? sec('b-w13', 'W-13', `<p>${esc(b.cap)}</p>`) : ''),
      side: b => { const rev = flip++ % 2; return sec(`b-e${rev ? ' is-rev' : ''}`, rev ? 'E-4' : 'E-3', `${still(b.f, b.sub, b.pos)}<div class="b-tx">${words(b.cap, b.sub, b.body)}</div>`); },
      quote: b => B.html({ t: 'B-2', cap: b.k, sub: b.q, body: b.s ? P(b.s) : '' }),
      btn: b => B.html({ t: 'A-5', btn: b.label, url: b.url }),
      text: b => B.html({ t: 'A-2', cap: b.cap, body: `<ul>${b.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` })
    };
    const one = b => W[b.t] ? W[b.t](b) : b.t === 'flow' ? w4(b) : b.t === 'demo' ? w5(b) : b.t === 'img' ? b.imgs.map(([f, , alt]) => `<section class="b b-g is-g43" data-t="G-1">${still(f, alt, b.pos)}</section>`).join('') : `<div class="b">${block(b)}</div>`;
    const many = bs => bs.map((b, i) => (i && ((b.t === 'demo' && bs[i - 1].t === 'demo') || (b.t === 'pic' && bs[i - 1].t === 'pic' && !bs[i - 1].cap)) ? X(3) : '') + one(b)).join('');
    const dir = (w.cover || '').split('/')[0];
    return `<div class="bk dk"${w.ac || w.steps ? ` style="--ac:${w.ac || w.steps.ac}"` : ''}>
    ${w.cover ? `<section class="b b-hero${w.coverFit ? ' is-fit' : ''}" data-t="Z-1">${/\.webm$/.test(w.cover) ? loopCover(w.cover, w.coverAlt) : still(w.cover, w.coverAlt, w.coverPos, true)}</section>` : ''}
    <div class="b-meta${w.cover ? '' : ' top'}"><a class="back" href="#work">‹  전체 작업</a><span class="k" lang="en">${D.CAT[w.cat]}</span>${w.year ? `<span class="m">${w.year}</span>` : ''}</div>
    ${B.html({ t: 'Z-2', title: w.name, sum: w.line, en: w.en, body: w.about ? P(w.about) : '' })}
    ${facts.length ? `<dl class="b b-w1" data-t="W-1">${facts.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${w.shot ? shot14(w.shot) : ''}
    ${links.map(([l, u]) => B.html({ t: 'A-5', btn: l, url: u })).join('')}
    ${gl.length ? w19(gl) : ''}
    ${(w.top || []).map(one).join('')}
    ${w.steps ? sec('b-w15', 'W-15', `<ol style="--ac:${w.steps.ac}">${w.steps.items.map((c, i) => `<li><i>${i + 1}</i><img src="assets/works/${dir}/flow-${i + 1}.webp${V}" alt="" width="783" height="960" loading="lazy" decoding="async"><p>${esc(c)}</p></li>`).join('')}</ol>`) : ''}
    ${secs.length > 1 ? `${X(3)}<nav class="stabs" data-t="W-2" aria-label="섹션"><div class="wrap">${secs.map(c => `<button data-sec="${c.key}">${esc(c.label)}</button>`).join('')}</div></nav>${X(3)}` : ''}
    ${secs.map((c, i) => `<section class="bs" id="cs-${c.key}">${c.bare ? '' : B.html({ t: 'A-2', cap: `${pad(i + 1)} · ${c.label}`, sub: c.title, body: c.intro ? P(c.intro) : '' })}${many(c.blocks || [])}</section>`).join(X(2))}
  </div>`;
  };
  el.innerHTML = `${w.bk ? stacked() : `
  <div class="wrap dt-hd">
    <a class="back rv" href="#work">‹  전체 작업</a>
    <p class="t-c rv kick">${D.CAT[w.cat].toUpperCase()}${w.year ? ' · ' + w.year : ''}</p>
    <h1 class="t-t rv d1">${w.name}</h1>
    <p class="lead rv d1">${esc(w.line)}</p>
    ${w.about ? `<p class="about rv d1">${esc(w.about)}</p>` : ''}
    ${facts.length ? `<dl class="facts rv d2">${facts.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${links.length ? `<div class="acts rv d2">${links.map(([l, u]) => `<a class="btn w" href="${u}" target="_blank" rel="noopener noreferrer">${esc(l)} <span aria-hidden="true">↗</span></a>`).join('')}</div>` : ''}
  </div>
  ${w.cover || gl.length ? `<div class="wrap">${w.cover ? `<div class="dt-cover rv">${img(w.cover, '', w.coverAlt)}</div>` : ''}${gl.length ? `<div class="sum rv" aria-label="문제, 해결, 결과">${gl.map(([t, v]) => `<div><b>${t}</b><p>${esc(v[1])}</p></div>`).join('')}</div>` : ''}</div>` : ''}
  ${secs.length > 1 ? `<nav class="stabs" aria-label="섹션"><div class="wrap">${secs.map(c => `<button data-sec="${c.key}">${esc(c.label)}</button>`).join('')}</div></nav>` : ''}
  ${secs.length ? `<div class="wrap">${secs.map((c, i) => `<section class="cs" id="cs-${c.key}"><span class="no rv">${pad(i + 1)} · ${esc(c.label).toUpperCase()}</span><h2 class="t-h rv">${esc(c.title)}</h2>${c.intro ? `<p class="intro rv">${esc(c.intro)}</p>` : ''}${(c.blocks || []).map(block).join('')}${legacy(c)}</section>`).join('')}</div>` : ''}`}
  ${secs.length > 1 ? `<nav class="srail" aria-label="섹션 바로가기">${secs.map(c => `<button type="button" data-rail="${c.key}"><span>${esc(c.label)}</span></button>`).join('')}</nav>` : ''}
  <div class="wrap pn"><a href="#project-${prev.id}"><small>‹ 이전</small><b>${prev.name}</b></a><a href="#project-${next.id}"><small>다음 ›</small><b>${next.name}</b></a></div>
  <div class="wrap c"><a class="btn d" href="#work">전체 작업 보기 →</a></div>`;
  if (spy) { spy.disconnect(); spy = null; }
  if (railIO) { railIO.disconnect(); railIO = null; }
  if (secs.length > 1) {
    const bar = $('.stabs .wrap', el), btns = $$('[data-sec]', el), rail = $('.srail', el), lines = $$('[data-rail]', rail);
    const go = k => $('#cs-' + k).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    bar.addEventListener('click', e => { const b = e.target.closest('[data-sec]'); if (b) go(b.dataset.sec); });
    rail.addEventListener('click', e => { const b = e.target.closest('[data-rail]'); if (b) go(b.dataset.rail); });
    const setOn = s => {
      btns.forEach(b => {
        const on = b.dataset.sec === s; b.classList.toggle('on', on);
        if (on) bar.scrollTo({ left: b.offsetLeft - 24, behavior: RM ? 'auto' : 'smooth' });
      });
      lines.forEach(b => { const on = b.dataset.rail === s; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    };
    /* shown from the first section to the end of the last one; the middle band is taller than the gap between sections */
    const seen = new Set();
    railIO = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); rail.classList.toggle('show', seen.size > 0); }, { rootMargin: '-35% 0px -35% 0px' });
    $$('.cs, .bs', el).forEach(c => railIO.observe(c));
    spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(e.target.id.slice(3)); }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.cs, .bs', el).forEach(c => spy.observe(c));
  }
  observe(el);
  if (vidIO) vidIO.disconnect();
  vidIO = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }), { threshold: .25 });
  $$('video[data-auto]', el).forEach(v => vidIO.observe(v));
  $$('.demo', el).forEach(d => {
    const v = $('video', d), bs = $$('button', d), ts = bs.map(b => +b.dataset.t);
    const sync = () => { let k = 0; ts.forEach((t, i) => { if (v.currentTime >= t - .05) k = i; }); bs.forEach((b, i) => { b.classList.toggle('on', i === k); if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
    /* data-range: one part of a longer clip — start there and loop inside it (with reduced motion the viewer scrubs freely) */
    const [from, to] = (d.dataset.range || '').split(',').map(Number);
    if (to) {
      v.addEventListener('loadedmetadata', () => { if (v.currentTime < from) v.currentTime = from; });
      if (!RM) v.addEventListener('timeupdate', () => { if (v.currentTime >= to || v.currentTime < from - .5) v.currentTime = from; });
    }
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

/* ================= NOTES =================
   Published notes live in content/notes.js (list) and content/notes/<slug>.json (text). The owner's editor writes them through
   api/notes.js as one commit, and Vercel redeploys. Until that deploy lands, the owner's own browser shows the change from PEND. */
const PEND = 'bip-pending-v1', RAW = 'https://raw.githubusercontent.com/khyunaa/brilliant-in-practice/main/';
const readTime = n => `${n.min} min read`;
function getPending() {
  const p = store.get(PEND) || {}, live = Object.fromEntries((window.BIP_NOTES || []).map(n => [n.id, n]));
  Object.keys(p).forEach(id => {
    const x = p[id], l = live[id];
    if (Date.now() - x.t > 15 * 60e3 || (x.deleted ? !l : l && l.updated >= x.note.updated)) delete p[id];
  });
  return p;
}
function setPending(id, x) { const p = getPending(); p[id] = { ...x, t: Date.now() }; store.set(PEND, p); refreshNotes(); }
function catLine(n) { return [n.type, ...n.topics].map(esc).join(' · '); }
let nType = 'All', nTopicV = '';
function refreshNotes() {
  const p = owner() ? getPending() : {}, all = (window.BIP_NOTES || []).filter(n => !p[n.id]).concat(Object.values(p).filter(x => !x.deleted).map(x => x.note));
  D.notes = all.map(D.toNote).sort((a, b) => b.date.localeCompare(a.date) || b.created.localeCompare(a.created));
  $$('[data-own]').forEach(e => { e.hidden = !owner(); });
  $$('[data-guest]').forEach(e => { e.hidden = owner(); });
  /* Home — three latest as cards, only when there are three or more */
  $('#homeNotes').hidden = D.notes.length < 3;
  $('#ncards').innerHTML = D.notes.slice(0, 3).map((n, i) => `<a class="ncd rv d${i}" href="#note-${n.id}"><span class="tg"><b>${n.type.toUpperCase()}</b>${esc(n.topic)}</span><h3>${esc(n.title)}</h3><ul class="tree"><li>${n.when} · ${readTime(n)}</li></ul><span class="nft dash-t"><i class="sq" aria-hidden="true">→</i>Read note</span></a>`).join('');
  if (!D.notes.length) return;
  /* the three latest, side by side (small rows on a phone) */
  const l3 = D.notes.slice(0, 3), f = $('#nFeat');
  f.dataset.n = l3.length;
  f.innerHTML = l3.map(n => `<a class="n3c" href="#note-${n.id}"><div class="ph">${n.cover ? `<img src="${esc(n.cover)}" alt="" decoding="async">` : ''}</div><div class="txt"><h3>${esc(n.title)}</h3><p>${esc(n.sum)}</p><span class="meta">${catLine(n)}<br>${n.when} · ${readTime(n)}</span></div></a>`).join('');
  $('#nTabs').innerHTML = ['All', ...D.TYPES.filter(t => D.notes.some(n => n.type === t))].map(t => `<button class="tab" role="tab" data-t="${t}" aria-selected="false">${t}${t === 'All' ? `<small>${D.notes.length}</small>` : ''}</button>`).join('');
  const tops = [...new Set(D.notes.flatMap(n => n.topics))];
  if (!tops.includes(nTopicV)) nTopicV = '';
  $('#nTopic').innerHTML = '<option value="">Topic: All</option>' + tops.map(t => `<option value="${esc(t)}">Topic: ${esc(t)}</option>`).join('');
  $('#nTopic').value = nTopicV;
  renderNotes(false);
}
function renderNotes(anim) {
  const all = D.notes.filter(n => (nType === 'All' || n.type === nType) && (!nTopicV || n.topics.includes(nTopicV)));
  $('#nList').innerHTML = all.map(noteRow).join('') || '<p class="muted" style="padding:24px 12px">No notes here yet.</p>';
  $('#nCount').textContent = all.length;
  $('#nEmpty').hidden = D.notes.length >= 3;
  $$('#nTabs .tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.t === nType)));
  if (anim) $$('.nr', $('#nList')).forEach((r, k) => fadeIn(r, k * 30));
}
$('#nTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) { nType = b.dataset.t; renderNotes(true); } });
$('#nTopic').addEventListener('change', e => { nTopicV = e.target.value; renderNotes(true); });
/* a picture published a moment ago isn't on the site yet — take it from the repo */
document.addEventListener('error', e => {
  const i = e.target, s = i.nodeName === 'IMG' && i.getAttribute('src');
  if (s && s.startsWith('content/notes/img/')) i.src = RAW + s;
}, true);

/* the only markup a note can hold. Used on the way out (publish) and on the way in (reading) */
const KEEP = { P: 1, H2: 1, H3: 1, STRONG: 1, EM: 1, U: 1, S: 1, A: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1, HR: 1, FIGURE: 1, IMG: 1, FIGCAPTION: 1, BR: 1 };
const SAME = { B: 'STRONG', I: 'EM', STRIKE: 'S', DEL: 'S', DIV: 'P', H1: 'H2' };
const webUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
function clean(html) {
  const doc = new DOMParser().parseFromString('<body>' + html, 'text/html'), out = document.implementation.createHTMLDocument('').body;
  const walk = (from, to) => from.childNodes.forEach(n => {
    if (n.nodeType === 3) { to.append(n.data); return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|TEMPLATE|SVG|BUTTON|INPUT|NOSCRIPT)$/i.test(n.nodeName)) return;
    const tag = SAME[n.nodeName] || n.nodeName;
    if (!KEEP[tag]) { walk(n, to); return; }
    const el = out.ownerDocument.createElement(tag);
    if (tag === 'IMG') {
      const s = n.getAttribute('src') || ''; if (!/^content\/notes\/img\/[a-z0-9-]+\/[0-9a-f]{40}\.(jpg|png|gif|webp)$/.test(s)) return;
      el.setAttribute('src', s); el.setAttribute('alt', n.getAttribute('alt') || '');
      ['width', 'height'].forEach(a => { if (/^\d{1,5}$/.test(n.getAttribute(a) || '')) el.setAttribute(a, n.getAttribute(a)); });
    } else if (tag === 'A') {
      const u = webUrl(n.getAttribute('href') || ''); if (!u) { walk(n, to); return; }
      el.setAttribute('href', u); el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener');
    } else if (tag === 'FIGURE' && n.dataset.url) {
      const u = webUrl(n.dataset.url); if (u) { el.setAttribute('data-url', u); to.append(el); } return;
    }
    if (n.classList.contains('center') && /^(P|H2|H3)$/.test(tag)) el.className = 'center';
    walk(n, el); to.append(el);
  });
  walk(doc.body, out);
  return out.innerHTML;
}
function embedHTML(url) {
  const u = new URL(url), h = u.hostname.replace(/^(www|m)\./, '');
  let m, src = '';
  if (h === 'youtu.be') m = /^\/([\w-]{6,})/.exec(u.pathname);
  else if (h === 'youtube.com') m = u.searchParams.get('v') ? [0, u.searchParams.get('v')] : /^\/(?:shorts|embed|live)\/([\w-]{6,})/.exec(u.pathname);
  if (m && /^[\w-]+$/.test(m[1])) src = 'https://www.youtube-nocookie.com/embed/' + m[1];
  else if (h === 'vimeo.com' && (m = /^\/(\d+)/.exec(u.pathname))) src = 'https://player.vimeo.com/video/' + m[1];
  else if (h === 'figma.com' && /^\/(design|file|proto|board|slides|deck)\//.test(u.pathname)) src = 'https://www.figma.com/embed?embed_host=share&url=' + encodeURIComponent(url);
  return src ? `<div class="fr"><iframe src="${esc(src)}" title="${esc(h)}" loading="lazy" allowfullscreen allow="fullscreen; picture-in-picture; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
    : `<a class="lk" href="${esc(url)}" target="_blank" rel="noopener"><b>${esc(h)}</b><span>${esc(url)}</span></a>`;
}
const PICSRC = /^content\/notes\/img\/[a-z0-9-]+\/[0-9a-f]{40}\.(jpg|png|gif|webp)$/;
const picUrl = p => p.src ? (PICSRC.test(p.src) ? p.src : '') : (pics.get(p.id) || {}).url || '';
const B = window.BIP_BLOCKS({ esc, clean, embedHTML, webUrl, picUrl });
/* { lead, blocks } of a note. Notes from before blocks hold one long text, turned into blocks here */
async function noteDoc(n) {
  const p = owner() && getPending()[n.id]; if (p && p.doc) return p.doc;
  const r = await fetch(`content/notes/${n.id}.json?u=${encodeURIComponent(n.updated)}`);
  if (!r.ok) throw new Error('note ' + r.status);
  const j = await r.json(); return j.blocks ? j : { lead: {}, blocks: B.fromHTML(j.body) };
}
const noteHTML = (hero, over, list, meta) => { const h = B.html(hero); return `${h}<div class="b-meta${h ? '' : ' top'}">${meta}</div>${B.html(over)}<div class="b-all">${list.map(b => B.html(b)).join('')}</div>`; };
function renderNote(id) {
  const k = D.notes.findIndex(n => n.id === id), n = D.notes[k];
  const older = D.notes[k + 1], newer = D.notes[k - 1];
  const more = D.notes.filter(m => m !== n).slice(0, 3);
  const el = $('#nDetail');
  const meta = `<a class="back" href="#notes" lang="en">‹  All notes</a><span class="k">${catLine(n)}</span><span class="m">${n.when} · ${readTime(n)}</span>${owner() ? `<span class="own" lang="ko"><a class="btn w sm" href="#edit-${n.id}">수정</a><button class="btn g sm" data-del="${n.id}">삭제</button></span>` : ''}`;
  const top = [{ t: 'Z-1', img: n.cover ? [{ src: n.cover }] : [] }, { t: 'Z-2', title: n.title, sum: n.sum }];
  el.innerHTML = `
  <article>
    <div class="bk" lang="ko" id="nBody" aria-busy="true">${noteHTML(...top, [], meta)}</div>
    <div class="art">
      <div class="tags"><div class="t">${[...n.topics, n.type].map(t => `<span>#${esc(t)}</span>`).join('')}</div><button class="btn d" data-copylink>Copy link</button></div>
      ${older || newer ? `<div class="pn" style="padding-bottom:0">${older ? `<a href="#note-${older.id}"><small>‹ Previous</small><b>${esc(older.title)}</b></a>` : '<span></span>'}${newer ? `<a href="#note-${newer.id}"><small>Next ›</small><b>${esc(newer.title)}</b></a>` : '<span></span>'}</div>` : ''}
    </div>
  </article>
  ${more.length ? `<div class="wrap more"><h2 class="t-h2">More notes</h2><div class="cards">${more.map(m => `<a href="#note-${m.id}"><small>${catLine(m)}</small><b>${esc(m.title)}</b><span>${m.when}</span></a>`).join('')}</div></div>` : '<div class="more"></div>'}`;
  const box = $('#nBody');
  noteDoc(n).then(d => { box.innerHTML = noteHTML(top[0], { ...d.lead, ...top[1] }, (d.blocks || []).filter(b => b && B.T[b.t]), meta); B.ready(box); }, () => { $('.b-all', box).innerHTML = '<p class="b-lost" lang="en">This note couldn’t be loaded. Please refresh the page.</p>'; }).then(() => { box.removeAttribute('aria-busy'); onScroll(); });
  observe(el);
  document.title = `${n.title} — Hyuna Kim`;
}

/* ================= OWNER (sign-in state, delete, deploy watch) ================= */
const ERR = {
  setup: '로그인 연결이 아직 안 됐어요. Vercel에 GitHub 앱 정보를 넣어야 해요.', permission: 'GitHub 앱에 이 저장소의 쓰기 권한이 없어요. 앱이 저장소에 설치됐는지 확인해 주세요.',
  taken: '같은 주소의 글이 이미 있어요. 오른쪽 설정에서 주소를 바꿔 주세요.', slug: '주소는 영어 소문자, 숫자, 하이픈(-)만 쓸 수 있어요.', date: '발행일은 오늘까지만 고를 수 있어요.',
  title: '제목을 먼저 적어 주세요.', image: '올릴 수 없는 사진이 있어요. JPG, PNG, GIF, WebP만 돼요.', gone: '이미 지워진 글이에요.', moved: '저장소가 방금 바뀌었어요. 잠시 뒤 다시 눌러 주세요.', net: '인터넷 연결을 확인하고 다시 눌러 주세요.'
};
async function api(name, body) {
  let r; try { r = await fetch('/api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { throw new Error('net'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'server');
  return j;
}
async function failed(e, what) {
  if (e.message === 'login') {
    if (await ask('다시 로그인해 주세요', '로그인이 풀렸어요. 쓰던 글은 이 브라우저에 그대로 있어요.', '로그인하기')) { try { sessionStorage.setItem('bip-return', location.hash); } catch (x) { /* ignore */ } location.href = '/api/login'; }
  } else dialog(what, ERR[e.message] || '잠시 뒤 다시 시도해 주세요. 쓰던 글은 이 브라우저에 그대로 있어요.');
}
function watchDeploy(done, msg) {
  const t0 = Date.now();
  const tick = async () => {
    try { const s = await (await fetch('content/notes.js?t=' + Date.now(), { cache: 'no-store' })).text(); if (done(s)) { toast(msg); return; } } catch (e) { /* try again */ }
    if (Date.now() - t0 < 5 * 60e3) setTimeout(tick, 5000); else toast('반영이 늦어지고 있어요. 잠시 뒤 새로고침해 주세요.');
  };
  setTimeout(tick, 8000);
}
document.addEventListener('click', async e => {
  if (e.target.closest('[data-logout]')) { try { await api('logout', {}); refreshNotes(); route(); toast('로그아웃했어요'); } catch (x) { failed(x, '로그아웃하지 못했어요'); } return; }
  const b = e.target.closest('[data-del]'); if (!b || b.disabled) return;
  const n = D.notes.find(x => x.id === b.dataset.del); if (!n) return;
  if (!await ask('이 글을 삭제할까요?', `‘${n.title}’ 글과 사진이 사이트에서 사라져요.`, '삭제')) return;
  b.disabled = true; b.textContent = '삭제 중…';
  try {
    await api('notes', { action: 'delete', slug: n.id });
    setPending(n.id, { deleted: true }); location.hash = '#notes'; toast('삭제했어요. 사이트에는 잠시 뒤 반영돼요.');
    watchDeploy(s => !s.includes(`"id": "${n.id}"`), '삭제가 사이트에 반영됐어요');
  } catch (x) { b.disabled = false; b.textContent = '삭제'; failed(x, '삭제하지 못했어요'); }
});

/* ================= WRITE (the owner's editor) =================
   A note is a stack of blocks (assets/blocks.js). blocks[0] and [1] are the picture on top and the title part — always there. */
const E = { doc: $('#eDoc'), prev: $('#ePrev'), canvas: $('#wCanvas'), stb: $('#stb'), bar: $('#wt'), main: $('#wMain'), panel: $('#wPanel') };
let editing = '', loadedFor = null, topicsOn = new Set(), extraTopics = [], wType = D.TYPES[0], slugTouched = false, saveT = 0, preview = false, busy = false;
let blocks = [], sel = null, insAt = null, trash = [], uid = 0;
const draftKey = () => 'bip-draft-v3:' + (editing || 'new'), oldKey = () => 'bip-draft-v2:' + (editing || 'new');
try { document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); } catch (e) { /* ignore */ }

/* pictures: made smaller here, kept in this browser (IndexedDB) until the note is published */
const pics = new Map();  /* id → { blob, url, w, h, sha, ext } */
const idb = (() => {
  let p; const open = () => p || (p = new Promise((ok, no) => { const r = indexedDB.open('bip-pics', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const run = (mode, f) => open().then(db => new Promise((ok, no) => { const t = db.transaction('p', mode), q = f(t.objectStore('p')); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); })).catch(() => null);
  return { get: id => run('readonly', s => s.get(id)), put: (id, v) => run('readwrite', s => s.put(v, id)), del: id => run('readwrite', s => s.delete(id)) };
})();
async function addPic(file) {
  if (!file || !/^image\//.test(file.type)) { toast('사진 파일만 넣을 수 있어요'); return null; }
  let bmp; try { bmp = await createImageBitmap(file); } catch (e) { toast('이 브라우저에서 열 수 없는 사진이에요. JPG나 PNG로 바꿔 주세요.'); return null; }
  let blob = file, w = bmp.width, h = bmp.height;
  if (file.type === 'image/gif') { if (file.size > 3e6) { toast('GIF는 3MB까지 넣을 수 있어요'); return null; } }
  else for (const [max, q] of [[1920, .86], [1600, .78], [1280, .7]]) {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    w = c.width = Math.max(1, Math.round(bmp.width * k)); h = c.height = Math.max(1, Math.round(bmp.height * k));
    const x = c.getContext('2d'), alpha = /png|webp/.test(file.type), to = t => new Promise(ok => c.toBlob(ok, t, q));
    x.drawImage(bmp, 0, 0, w, h);
    blob = alpha ? await to('image/webp') : null;
    if (!blob || (blob.type !== 'image/webp' && blob.size > 1.5e6)) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); blob = await to('image/jpeg'); }
    if (blob.size < 3e6) break;
  }
  const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  pics.set(id, { blob, w, h, url: URL.createObjectURL(blob) }); idb.put(id, { blob, w, h });
  return id;
}
async function getPic(id) {
  if (pics.has(id)) return pics.get(id);
  const v = await idb.get(id); if (!v || !v.blob) return null;
  const p = { ...v, url: URL.createObjectURL(v.blob) }; pics.set(id, p); return p;
}
async function sendPic(id, slug) {
  const p = await getPic(id); if (!p) throw new Error('image');
  if (!p.sha) {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(p.blob); });
    Object.assign(p, await api('image', { data }));
  }
  return `content/notes/img/${slug}/${p.sha}.${p.ext}`;
}


/* ---------- the stack ---------- */
const newP = () => { const p = document.createElement('p'); p.innerHTML = '<br>'; return p; };
function caret(el, atEnd) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(!atEnd); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
const mk = (t, o = {}) => ({ ...o, t, k: 'b' + ++uid });
const idx = k => blocks.findIndex(b => b.k === k);
const boxOf = k => $(`.eb[data-k="${k}"]`, E.doc);
const blkOf = n => { const e = n && n.closest('.eb'); return e ? blocks[idx(e.dataset.k)] : null; };
const isEmpty = el => !el.textContent.trim() && !$('li,blockquote', el);
function markEmpty(el) { el.classList.toggle('empty', isEmpty(el)); }
function box(b) {
  const t = B.T[b.t], z = t.g === 'z', d = document.createElement('div'), D1 = /^d /.test(t.k);
  d.className = 'eb' + (z ? ' fix' : ''); d.dataset.k = b.k;
  d.innerHTML = (z ? `<span class="eb-tag">${t.name}</span>` : `<div class="eb-bar" role="toolbar" aria-label="${t.name} 블록">
    <span class="grip" draggable="true" title="끌어서 옮기기" aria-hidden="true">⠿</span>
    <select data-swap aria-label="블록 모양 바꾸기">${Object.entries(B.T).filter(([, x]) => x.g === t.g).map(([id, x]) => `<option value="${id}"${id === b.t ? ' selected' : ''}>${id} ${x.name}</option>`).join('')}</select>
    ${D1 ? `<button type="button" data-do="light" title="사진 위 글자색">${b.light ? '흰 글자' : '검은 글자'}</button>` : ''}
    <button type="button" data-do="up" aria-label="위로" title="위로">↑</button><button type="button" data-do="down" aria-label="아래로" title="아래로">↓</button><button type="button" data-do="copy">복제</button><button type="button" data-do="del" aria-label="블록 지우기" title="지우기">✕</button></div>`)
    + B.html(b, true) + (b.t === 'Z-1' ? '' : '<button type="button" class="eb-add" data-ins aria-label="여기에 블록 추가" title="여기에 블록 추가">+</button>');
  $$('[data-f]', d).forEach(el => { if (B.RICH[el.dataset.f] && !el.firstElementChild) el.innerHTML = el.textContent.trim() ? `<p>${el.innerHTML}</p>` : '<p><br></p>'; markEmpty(el); });
  return d;
}
/* put the DOM in the order of `blocks`; only blocks in `dirty` (or new ones) are drawn again */
function draw(...dirty) {
  const old = Object.fromEntries($$('.eb', E.doc).map(e => [e.dataset.k, e])); let prev = null;
  blocks.forEach(b => {
    let e = old[b.k]; delete old[b.k];
    if (!e || dirty.includes(b.k)) { const n = box(b); if (e) e.replaceWith(n); e = n; }
    const want = prev ? prev.nextElementSibling : E.doc.firstElementChild; if (want !== e) E.doc.insertBefore(e, want);
    prev = e;
  });
  Object.values(old).forEach(e => e.remove());
  $('#eNone').hidden = blocks.length > 2; $('#wUndo').disabled = !trash.length;
  B.ready(E.doc); pick(idx(sel) < 0 ? null : sel);
}
function pick(k) { sel = k; $$('.eb', E.doc).forEach(e => e.classList.toggle('sel', e.dataset.k === k)); }
function setIns(i) {
  insAt = i; if (i !== null) getSelection().removeAllRanges(); $$('.eb', E.doc).forEach(e => e.classList.toggle('isat', i !== null && idx(e.dataset.k) === i - 1));
  $('#pbHint').textContent = i !== null ? '파란 선 자리에 들어갈 블록을 고르세요.' : '누르면 고른 블록 아래에 쌓이고, 끌어다 원하는 자리에 놓을 수도 있어요.';
}
function addBlock(t, at, o) {
  if (at == null) at = insAt !== null ? insAt : sel && idx(sel) > 0 ? idx(sel) + 1 : blocks.length;
  const b = mk(t, o); blocks.splice(clamp(at, 2, blocks.length), 0, b);
  setIns(null); sheet(''); sel = b.k; draw(); queueSave();
  const e = boxOf(b.k), f = $('[data-f],[data-v]', e);
  if (f) { f.focus({ preventScroll: true }); if (f.dataset.f && B.RICH[f.dataset.f]) caret(f.firstElementChild, false); }
  e.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
  return b;
}
function moveTo(k, at) {
  const i = idx(k); if (i < 2) return; at = clamp(at, 2, blocks.length);
  const [b] = blocks.splice(i, 1); blocks.splice(at > i ? at - 1 : at, 0, b); draw(); queueSave();
}
function drop(k) { const i = idx(k); if (i < 2) return; trash.push({ i, b: blocks[i] }); blocks.splice(i, 1); sel = null; setIns(null); draw(); queueSave(); }
$('#wUndo').addEventListener('click', () => { const x = trash.pop(); if (!x) return; blocks.splice(clamp(x.i, 2, blocks.length), 0, x.b); sel = x.b.k; draw(); boxOf(x.b.k).scrollIntoView({ block: 'nearest' }); queueSave(); });

/* pictures into slots */
const picIn = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
document.body.appendChild(picIn);
let picTo = null;
picIn.addEventListener('change', () => { const fs = [...picIn.files]; picIn.value = ''; if (picTo) fill(picTo.k, picTo.s, fs); });
async function fill(k, s, files) {
  const max = B.T[(blocks[idx(k)] || {}).t || 'X-1'].n; if (!max) return;
  for (const f of files.slice(0, max[1] - s)) {
    const id = await addPic(f), b = blocks[idx(k)]; if (!id || !b) continue;
    const p = pics.get(id); b.img = [...(b.img || [])]; b.img[s] = { id, alt: '', w: p.w, h: p.h };
    if (/^I-/.test(b.t)) b.img = b.img.filter(Boolean);
    s++;
  }
  if (idx(k) >= 0) { draw(k); const sec = $('.b-i', boxOf(k)); if (sec) B.go(sec, s - 1); queueSave(); }
}

/* everything clicked inside the stack */
E.doc.addEventListener('click', e => {
  const b = blkOf(e.target); if (!b) return;
  const q = s => e.target.closest(s); let x;
  if (q('[data-ins]')) { const at = idx(b.k) + 1; if (insAt === at) { setIns(null); return; } setIns(at); tab('blocks'); sheet('blocks'); return; }
  if ((x = q('[data-pick]'))) { picTo = { k: b.k, s: +x.dataset.pick }; picIn.multiple = B.T[b.t].n[1] > 1; picIn.click(); return; }
  if ((x = q('[data-unpic]'))) { b.img = [...b.img]; if (/^I-/.test(b.t)) b.img.splice(+x.dataset.unpic, 1); else b.img[+x.dataset.unpic] = null; draw(b.k); queueSave(); return; }
  if (q('[data-unvid]')) { b.url = ''; draw(b.k); $('[data-v]', boxOf(b.k)).focus(); queueSave(); return; }
  if (q('[data-vok]')) { putVideo(b); return; }
  if ((x = q('[data-do]'))) {
    const i = idx(b.k), d = x.dataset.do;
    if (d === 'up') { if (i > 2) moveTo(b.k, i - 1); } else if (d === 'down') { if (i < blocks.length - 1) moveTo(b.k, i + 2); }
    else if (d === 'copy') { const n = mk(b.t, structuredClone({ ...b, img: b.img && [...b.img].map(p => p || null) })); n.k = 'b' + ++uid; blocks.splice(i + 1, 0, n); sel = n.k; draw(); queueSave(); }
    else if (d === 'del') drop(b.k);
    else if (d === 'light') { b.light = !b.light; draw(b.k); queueSave(); }
    if (d === 'up' || d === 'down') { const n = $(`[data-do=${d}]`, boxOf(b.k)); n.focus({ preventScroll: true }); boxOf(b.k).scrollIntoView({ block: 'nearest' }); }
    return;
  }
  if (q('a')) e.preventDefault();
});
E.main.addEventListener('pointerdown', e => { const b = blkOf(e.target); if (b) { if (b.k !== sel) pick(b.k); } else { pick(null); setIns(null); } });
E.doc.addEventListener('focusin', e => { const b = blkOf(e.target); if (b && b.k !== sel) pick(b.k); });
function putVideo(b) {
  const v = $('[data-v]', boxOf(b.k)).value.trim(), u = webUrl(/^[\w-]+(\.[\w-]+)+/.test(v) ? 'https://' + v : v);
  if (!B.video(u)) { toast('YouTube나 Vimeo 영상 주소를 넣어 주세요'); return; }
  b.url = u; draw(b.k); queueSave();
}
E.doc.addEventListener('change', e => {
  const b = blkOf(e.target); if (!b || !e.target.matches('[data-swap]')) return;
  b.t = e.target.value; draw(b.k); queueSave();   /* words and pictures the new shape doesn't show stay in the draft, so switching back brings them back */
});
function sync(el) {
  const b = blkOf(el), f = el.dataset.f; if (!b) return;
  b[f] = B.RICH[f] ? el.innerHTML : el.textContent.replace(/\s*\n\s*/g, ' ');
  markEmpty(el); if (f === 'title') syncSlug(); queueSave();
}
E.doc.addEventListener('input', e => {
  const t = e.target, b = blkOf(t); if (!b) return;
  if (t.matches('[data-u]')) { const v = t.value.trim(); b.url = /^[\w-]+(\.[\w-]+)+/.test(v) ? 'https://' + v : v; queueSave(); }
  else if (t.matches('[data-v]')) { b.url = t.value.trim(); queueSave(); }
  else if (t.matches('[data-alt]')) { b.img[+t.dataset.alt].alt = t.value; queueSave(); }
  else if (t.dataset.f) { if (B.RICH[t.dataset.f] && !t.firstElementChild) { const w = t.textContent; t.innerHTML = '<p></p>'; t.firstChild.textContent = w; if (!w) t.firstChild.innerHTML = '<br>'; caret(t.firstChild, true); } sync(t); }
});
E.doc.addEventListener('keydown', e => {
  if (e.isComposing) return;
  const t = e.target, b = blkOf(t); if (!b) return;
  if (t.matches('[data-v]') && e.key === 'Enter') { e.preventDefault(); putVideo(b); return; }
  if (!t.dataset.f || e.key !== 'Enter' || e.shiftKey) return;
  if (!B.RICH[t.dataset.f]) {   /* Enter goes on to the next field; after a lone heading it starts a text block */
    e.preventDefault(); const fs = $$('[data-f],[data-u]', boxOf(b.k)), n = fs[fs.indexOf(t) + 1];
    if (n) { n.focus(); if (n.dataset.f) caret(B.RICH[n.dataset.f] ? n.lastElementChild : n, true); } else if (B.T[b.t].g === 't') addBlock(/^B/.test(b.t) ? 'B-3' : 'A-3', idx(b.k) + 1);
    return;
  }
  const q = closestIn('blockquote', t); if (q) { e.preventDefault(); const p = newP(); q.after(p); caret(p, false); sync(t); }
});
E.doc.addEventListener('paste', e => {
  const el = e.target.closest('[data-f]'); if (!el) return;
  e.preventDefault(); const cd = e.clipboardData, t = cd.getData('text/plain'), fs = [...cd.files].filter(f => /^image\//.test(f.type)), rich = B.RICH[el.dataset.f];
  if (!t && fs.length) { const b = addBlock('G-2', idx(blkOf(el).k) + 1); fill(b.k, 0, fs); return; }
  document.execCommand('insertText', false, rich ? t.replace(/\r/g, '') : t.replace(/\s*\n\s*/g, ' '));
});

/* ---------- block list, drag and drop ---------- */
$('#pbList').innerHTML = B.GROUPS.map(([g, name]) => `<h5>${name}</h5><div class="pbg">${Object.entries(B.T).filter(([, t]) => t.g === g).map(([id, t]) => `<button type="button" draggable="true" data-new="${id}" title="${esc(t.h)}">${B.thumb(id)}<b>${id}</b><span>${t.name}</span></button>`).join('')}</div>`).join('');
$('#pbList').addEventListener('click', e => { const b = e.target.closest('[data-new]'); if (b && !busy) { if (preview) togglePreview(); addBlock(b.dataset.new); } });
let drag = null;
const dropMark = i => $$('.eb', E.doc).forEach(e => e.classList.toggle('dropat', i !== null && idx(e.dataset.k) === i - 1));
const gapAt = y => { const es = $$('.eb', E.doc); for (let i = 2; i < es.length; i++) { const r = es[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return i; } return blocks.length; };
document.addEventListener('dragstart', e => {
  const n = e.target.closest && e.target.closest('[data-new],.grip'); if (!n || current !== 'write') return;
  drag = n.dataset.new ? { t: n.dataset.new } : { k: blkOf(n).k };
  e.dataTransfer.effectAllowed = drag.k ? 'move' : 'copy'; e.dataTransfer.setData('text/plain', '');
  if (drag.k) { e.dataTransfer.setDragImage(boxOf(drag.k), 20, 20); boxOf(drag.k).classList.add('moving'); }
});
document.addEventListener('dragend', () => { drag = null; dropMark(null); $$('.moving', E.doc).forEach(x => x.classList.remove('moving')); });
E.main.addEventListener('dragover', e => {
  const files = [...e.dataTransfer.types].includes('Files'); if ((!drag && !files) || preview) return;
  e.preventDefault(); const slot = files && !drag && e.target.closest('[data-s]');
  $$('.b-img.over', E.doc).forEach(x => x.classList.toggle('over', x === slot)); if (slot) slot.classList.add('over');
  dropMark(slot ? null : gapAt(e.clientY));
});
E.main.addEventListener('dragleave', e => { if (!E.main.contains(e.relatedTarget)) { dropMark(null); $$('.b-img.over', E.doc).forEach(x => x.classList.remove('over')); } });
E.main.addEventListener('drop', e => {
  const fs = [...e.dataTransfer.files].filter(f => /^image\//.test(f.type)); if (!drag && !e.dataTransfer.files.length) return;
  e.preventDefault(); if (preview) return;
  const slot = e.target.closest('[data-s]'), at = gapAt(e.clientY); dropMark(null); $$('.b-img.over', E.doc).forEach(x => x.classList.remove('over'));
  if (drag) { if (drag.k) moveTo(drag.k, at); else addBlock(drag.t, at); drag = null; }
  else if (slot && fs.length) fill(blkOf(slot).k, +slot.dataset.s, fs);
  else if (fs.length) { const n = fs.length, b = addBlock(n === 1 ? 'G-2' : n === 2 ? 'H-1' : n === 3 ? 'H-3' : 'I-1', at); fill(b.k, 0, fs); }
});

/* ---------- words inside a text field ---------- */
const field = () => { const s = getSelection(), n = s.rangeCount && s.anchorNode, e = n && (n.nodeType === 1 ? n : n.parentElement), f = e && e.closest('[data-f]'); return f && E.doc.contains(f) && B.RICH[f.dataset.f] ? f : null; };
const closestIn = (tag, f) => { const n = getSelection().anchorNode, e = n && (n.nodeType === 1 ? n : n.parentElement), x = e && e.closest(tag); return x && f.contains(x) ? x : null; };
/* lists made by the browser can end up inside a paragraph; lift them out, keeping the caret */
function lift(f) {
  const s = getSelection(), a = s.anchorNode, o = s.anchorOffset; let did = false;
  $$(':scope > p > ul, :scope > p > ol', f).forEach(l => { const p = l.parentNode; if (p.parentNode) { p.replaceWith(...p.childNodes); did = true; } });
  if (did && a && f.contains(a)) s.collapse(a, o);
}
function run(c) {
  const f = field(); if (preview || busy) return;
  if (!f) { toast('본문 글을 먼저 눌러 주세요'); return; }
  if (c === 'quote') document.execCommand('formatBlock', false, closestIn('blockquote', f) ? 'p' : 'blockquote');
  else document.execCommand(c === 'list' ? 'insertUnorderedList' : c === 'olist' ? 'insertOrderedList' : c);
  lift(f); sync(f); stbPlace(); barState();
}
E.bar.addEventListener('mousedown', e => { if (e.target.closest('[data-cmd]')) e.preventDefault(); });
E.bar.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { tab(o.dataset.open); sheet(E.panel.classList.contains('open') ? '' : o.dataset.open); return; }
  const v = e.target.closest('[data-vw]'); if (v) { setView(v.dataset.vw); return; }
  const b = e.target.closest('[data-cmd]'); if (!b) return;
  if (b.dataset.cmd !== 'link') { run(b.dataset.cmd); return; }
  if (getSelection().isCollapsed || !field()) toast('본문에서 링크를 걸 글자를 먼저 선택해 주세요'); else { stbPlace(); $('[data-cmd=link]', E.stb).click(); }
});
function isOn(c, f) { if (!f) return false; if (c === 'quote') return !!closestIn('blockquote', f); if (c === 'list') return !!closestIn('ul', f); if (c === 'olist') return !!closestIn('ol', f); if (c === 'link') return !!closestIn('a', f); try { return document.queryCommandState(c); } catch (e) { return false; } }
function barState() { const f = field(); $$('[data-cmd]', E.bar).forEach(x => { x.classList.toggle('on', isOn(x.dataset.cmd, f)); x.classList.toggle('dim', !f); }); }
/* bar on a selection */
const stbHTML = E.stb.innerHTML;
let linkRange = null;
function stbPlace() {
  const s = getSelection();
  if (linkRange) return;
  const f = current === 'write' && !preview && s.rangeCount && !s.isCollapsed && field();
  if (!f || !f.contains(s.focusNode)) { E.stb.classList.remove('on'); return; }
  const r = s.getRangeAt(0).getBoundingClientRect();
  E.stb.classList.add('on');
  const w = E.stb.offsetWidth;
  E.stb.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
  E.stb.style.top = Math.max(116, r.top - 52) + 'px';
  $$('[data-cmd]', E.stb).forEach(b => b.classList.toggle('on', isOn(b.dataset.cmd, f)));
}
document.addEventListener('selectionchange', () => { if (current === 'write') { stbPlace(); barState(); } });
E.stb.addEventListener('mousedown', e => { if (e.target.nodeName !== 'INPUT') e.preventDefault(); });
E.stb.addEventListener('click', e => {
  if (e.target.closest('[data-ok]')) { linkDone(true); return; }
  const b = e.target.closest('[data-cmd]'); if (!b) return;
  if (b.dataset.cmd !== 'link') { run(b.dataset.cmd); return; }
  linkRange = getSelection().getRangeAt(0).cloneRange();
  E.stb.innerHTML = '<input type="url" placeholder="https:// 링크 붙여넣기" aria-label="링크 주소"><button data-ok>적용</button>';
  $('input', E.stb).focus();
});
function linkDone(apply) {
  const v = ($('input', E.stb) || {}).value || '', r = linkRange;
  E.stb.innerHTML = stbHTML; linkRange = null;
  if (!r) return;
  const hf = r.commonAncestorContainer, he = (hf.nodeType === 1 ? hf : hf.parentElement).closest('[data-f]'); if (!he) return;
  he.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  if (apply && webUrl(v.trim())) { document.execCommand('createLink', false, webUrl(v.trim())); sync(he); }
  else if (apply && v.trim()) toast('https:// 로 시작하는 주소를 넣어 주세요');
  stbPlace();
}
E.stb.addEventListener('keydown', e => { if (e.target.nodeName !== 'INPUT') return; if (e.key === 'Enter') { e.preventDefault(); linkDone(true); } if (e.key === 'Escape') { e.preventDefault(); linkDone(false); } });
document.addEventListener('pointerdown', e => { if (linkRange && !E.stb.contains(e.target)) { E.stb.innerHTML = stbHTML; linkRange = null; E.stb.classList.remove('on'); } });


/* ---------- the panel: blocks / publish settings, and the width the note is shown in ---------- */
function tab(n) { $$('[data-tab]', E.panel).forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === n))); $('#pBlocks').hidden = n !== 'blocks'; $('#pSet').hidden = n !== 'set'; }
function sheet(n) { E.panel.classList.toggle('open', !!n); if (!n && insAt !== null && innerWidth <= 980) setIns(null); }   /* small screens: the panel slides up */
E.panel.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); if (e.target.closest('[data-shut]')) sheet(''); });
function setView(v) { E.canvas.dataset.vw = v; $$('[data-vw]', E.bar).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vw === v))); setTimeout(() => { B.ready(E.doc); B.ready(E.prev); }, 60); }

/* side panel */
const allTopics = () => [...new Set([...D.topics, ...D.notes.flatMap(n => n.topics), ...extraTopics])];
function renderTopics() {
  $('#wTopics').innerHTML = allTopics().map(t => `<button type="button" data-t="${esc(t)}" aria-pressed="${topicsOn.has(t)}">${esc(t)}</button>`).join('') + '<button type="button" data-new>+ 새 주제</button>';
}
$('#wTopics').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-new')) {
    const inp = Object.assign(document.createElement('input'), { placeholder: '주제 이름', maxLength: 12 });
    b.replaceWith(inp); inp.focus(); let over = false;
    const done = ok => { if (over) return; over = true; const v = inp.value.trim(); if (ok && v) { if (!allTopics().includes(v)) extraTopics.push(v); topicsOn.add(v); } renderTopics(); queueSave(); };
    inp.addEventListener('keydown', ev => { if (ev.isComposing) return; if (ev.key === 'Enter') { ev.preventDefault(); done(true); } if (ev.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true));
    return;
  }
  const t = b.dataset.t; topicsOn.has(t) ? topicsOn.delete(t) : topicsOn.add(t); b.setAttribute('aria-pressed', String(topicsOn.has(t))); queueSave();
});
$('#wType').innerHTML = D.TYPES.map(t => `<button type="button" aria-pressed="false">${t}</button>`).join('');
const showType = () => $$('#wType button').forEach(x => x.setAttribute('aria-pressed', String(x.textContent === wType)));
$('#wType').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wType = b.textContent; showType(); queueSave(); });
$('#wSlug').addEventListener('input', () => { slugTouched = true; queueSave(); });
$('#wDate').addEventListener('change', () => { syncSlug(); queueSave(); });
function syncSlug() {
  if (slugTouched || editing) return;
  const s = (blocks[1].title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-|-$/g, '');
  /* a mostly Korean title leaves only scraps of Latin letters — use the date instead */
  const base = s.length >= 4 && !/[가-힣]/.test(blocks[1].title || '') ? s : ($('#wDate').value || today()).replace(/-/g, '');
  let v = base, k = 2; while (D.notes.some(n => n.id === v)) v = base + '-' + k++;
  $('#wSlug').value = v;
}

const words = () => blocks.map(b => B.T[b.t].f.map(f => B.RICH[f] ? B.plain(b[f]) : (b[f] || '').trim()).join('')).join('');
const minutes = () => Math.max(1, Math.round(words().length / 500));
function stats() { $('#wStat').textContent = `블록 ${Math.max(0, blocks.length - 2)}개 · ${words().length.toLocaleString('ko-KR')}자 · 약 ${minutes()}분 읽기`; }
const ids = () => [...blocks, ...trash.map(x => x.b)].flatMap(b => (b.img || []).filter(p => p && p.id).map(p => p.id));
function saveNow() {
  clearTimeout(saveT); saveT = 0;
  const ok = store.set(draftKey(), { blocks: blocks.map(({ k, ...b }) => b), type: wType, topics: [...topicsOn], extra: extraTopics, slug: $('#wSlug').value, slugTouched, date: $('#wDate').value, t: Date.now() });
  $('#wSaved').textContent = ok ? `임시저장됨 · ${hhmm(new Date())}` : '이 브라우저에서는 임시저장이 꺼져 있어요';
}
function queueSave() { if (busy) return; stats(); clearTimeout(saveT); saveT = setTimeout(saveNow, 600); }
addEventListener('pagehide', () => { if (saveT) saveNow(); });

/* title, summary, cover and the rest → the stack */
const stack = (v, doc) => [{ t: 'Z-1', img: v.cover ? [{ ...(v.cover.startsWith('content/') ? { src: v.cover } : { id: v.cover }), alt: '' }] : [] }, { ...(doc.lead || {}), t: 'Z-2', title: v.title || '', sum: v.sum || '' }, ...(doc.blocks || [])];
/* open the editor on a new note ('') or on a published one */
async function openEditor(id) {
  if (loadedFor === id) return;
  if (saveT) saveNow();
  loadedFor = id; editing = id; if (preview) togglePreview();
  const n = id && D.notes.find(x => x.id === id), old = store.get(oldKey());
  let d = store.get(draftKey());
  if (!d && old && typeof old === 'object') d = { ...old, blocks: stack(old, { blocks: B.fromHTML(old.body) }) };   /* a draft from before blocks */
  $('#wDate').max = today(); $('#wCrumb').textContent = id ? '글 수정' : '새 글';
  $('#wPublish').textContent = id ? '수정 발행' : '발행하기'; $('#wSlug').readOnly = !!id; $('#wDrop').hidden = !(id && d);
  let v;
  if (d && Array.isArray(d.blocks) && d.blocks.length > 1) { v = d; $('#wSaved').textContent = d.t ? `임시저장됨 · ${hhmm(new Date(d.t))}` : ''; }
  else if (n) {
    v = { type: n.type, topics: n.topics, slug: n.id, date: n.date };
    $('#wSaved').textContent = '글을 불러오는 중…'; $('#wPublish').disabled = true;
    try { v.blocks = stack(n, structuredClone(await noteDoc(n))); } catch (e) { loadedFor = null; dialog('글을 불러오지 못했어요', '새로고침한 뒤 다시 열어 주세요.'); location.hash = '#note-' + id; return; }
    if (loadedFor !== id) return;
    $('#wSaved').textContent = '';
  } else { v = { topics: [], blocks: stack({}, {}) }; $('#wSaved').textContent = ''; }
  const next = v.blocks.filter(b => b && B.T[b.t]).map(b => mk(b.t, b));
  for (const b of next) if (b.img) b.img = await Promise.all(b.img.map(async p => p && p.id && !await getPic(p.id) ? null : p));
  if (loadedFor !== id) return;
  $('#wPublish').disabled = false;
  blocks = next; trash = []; sel = null; E.doc.innerHTML = '';
  wType = D.TYPES.includes(v.type) ? v.type : D.TYPES[0]; topicsOn = new Set(v.topics || []); extraTopics = v.extra || [];
  slugTouched = !!v.slugTouched; $('#wDate').value = v.date && v.date <= today() ? v.date : today(); $('#wSlug').value = v.slug || '';
  setIns(null); draw(); tab('blocks'); sheet('');
  if (!slugTouched) syncSlug();
  showType(); renderTopics(); stats();
  if (!blocks[1].title) $('[data-f=title]', E.doc).focus({ preventScroll: true });
}
function dropDraft() {
  clearTimeout(saveT); saveT = 0;
  ids().forEach(i => idb.del(i));
  try { localStorage.removeItem(draftKey()); localStorage.removeItem(oldKey()); } catch (e) { /* ignore */ }
  loadedFor = null;
}
$('#wDrop').addEventListener('click', async () => { if (await ask('고친 내용을 버릴까요?', '발행되어 있는 글로 되돌려요.', '버리기')) { const id = editing; dropDraft(); openEditor(id); } });
function togglePreview() {
  preview = !preview;
  if (preview) { E.prev.innerHTML = noteHTML(blocks[0], blocks[1], blocks.slice(2).filter(b => B.check(b) !== 'empty'), `<span class="k">${catLine({ type: wType, topics: [...topicsOn] })}</span><span class="m">${D.fmtDate ? D.fmtDate($('#wDate').value || today()) : $('#wDate').value} · ${minutes()} min read</span>`); }
  else E.prev.innerHTML = '';
  E.doc.hidden = preview; E.prev.hidden = !preview; $('#eNone').hidden = preview || blocks.length > 2;
  pages.write.classList.toggle('pv', preview); setIns(null); sheet('');
  $('#wPreview').textContent = preview ? '편집으로 돌아가기' : '미리보기';
  $('#wPreview').setAttribute('aria-pressed', String(preview));
  E.stb.classList.remove('on'); scrollTo(0, 0); B.ready(E.prev);
}
$('#wPreview').addEventListener('click', togglePreview);
$('#wPublish').addEventListener('click', async () => {
  if (busy) return;
  const title = (blocks[1].title || '').trim(), slug = $('#wSlug').value.trim().toLowerCase();
  const show = (k, s) => { if (preview) togglePreview(); pick(k); const e = boxOf(k); e.scrollIntoView({ block: 'center' }); const f = s && $(s, e); if (f) f.focus({ preventScroll: true }); };
  const set = (m, s) => { toast(m); tab('set'); sheet('set'); $(s).focus(); };
  if (!title) { toast('제목을 먼저 적어 주세요'); show(blocks[1].k, '[data-f=title]'); return; }
  const use = blocks.slice(2).filter(b => B.check(b) !== 'empty'), bad = use.find(b => B.check(b));
  if (!use.some(b => B.T[b.t].g !== 'x') && !B.has(blocks[1], 'body')) { toast('블록을 하나 이상 쌓아 주세요'); if (preview) togglePreview(); return; }
  if (bad) { toast(`${bad.t} 블록: ${B.check(bad)}`); show(bad.k); return; }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) { set(ERR.slug, '#wSlug'); return; }
  if ($('#wDate').value > today() || !$('#wDate').value) { set(ERR.date, '#wDate'); return; }
  saveNow(); busy = true; const btn = $('#wPublish'), label = btn.textContent; btn.disabled = true; btn.textContent = '발행 중…'; E.main.inert = E.panel.inert = true;
  try {
    const out = [blocks[0], blocks[1], ...use].map(B.pack), all = out.flatMap(b => b.img || []), todo = all.filter(p => p.id); let k = 0;
    for (const p of todo) { btn.textContent = `사진 ${++k}/${todo.length}`; p.src = await sendPic(p.id, slug); delete p.id; }
    btn.textContent = '발행 중…';
    const [hero, { t, title: ttl, sum = '', ...lead }, ...rest] = out, cov = hero.img[0] ? hero.img[0].src : '', doc = { lead, blocks: rest };
    const { note } = await api('notes', { action: editing ? 'edit' : 'create', slug, title: ttl, sum, type: wType, topics: [...topicsOn], date: $('#wDate').value, min: minutes(), cover: cov, images: [...new Set(all.map(p => p.src))], ...doc });
    dropDraft(); setPending(note.id, { note, doc });
    toast('발행했어요. 1분쯤 뒤면 누구나 볼 수 있어요.'); location.hash = '#note-' + note.id;
    watchDeploy(s => s.includes(note.updated), '이제 누구나 이 글을 볼 수 있어요');
  } catch (e) { failed(e, '발행하지 못했어요'); } finally { busy = false; btn.disabled = false; btn.textContent = label; E.main.inert = E.panel.inert = false; }
});
refreshNotes();

/* ================= ROUTER ================= */
const pages = Object.fromEntries($$('[data-page]').map(p => [p.dataset.page, p]));
const TITLES = { home: 'brilliant.in.practice', work: 'Work — brilliant.in.practice', about: 'About — brilliant.in.practice', self: 'Self — brilliant.in.practice', notes: 'Notes — brilliant.in.practice', 'notes-soon': 'Notes — brilliant.in.practice', write: '글쓰기 — brilliant.in.practice', login: '로그인 — brilliant.in.practice' };
const LOGIN = { none: 'GitHub 계정으로 로그인하면 글을 쓰고 발행할 수 있어요.', failed: '로그인을 마치지 못했어요. 다시 눌러 주세요.', state: '로그인 시간이 지났거나 쿠키가 막혀 있어요. 다시 눌러 주세요.', secret: 'GitHub가 비밀키를 받아주지 않았어요. Vercel의 GITHUB_CLIENT_SECRET 값을 새 비밀키로 바꿔 주세요.', denied: '이 계정으로는 글을 쓸 수 없어요. khyunaa 계정으로 로그인해 주세요.', setup: '로그인 연결이 아직 안 됐어요. Vercel에 GitHub 앱 정보를 넣으면 열려요.' };
let current = null;
function route() {
  const h = location.hash.slice(1);
  let page = 'home', arg = null, m, anchor = null;
  const open = D.notes.length > 0;
  if (/^(write|edit-)/.test(h)) {
    let back = ''; if (h === 'write' && owner()) try { back = sessionStorage.getItem('bip-return') || ''; sessionStorage.removeItem('bip-return'); } catch (e) { /* ignore */ }
    if (/^#edit-/.test(back)) { location.replace(back); return; }
    m = /^edit-([a-z0-9-]+)$/.exec(h);
    if (!owner() || /^write-/.test(h)) { page = 'login'; $('#loginMsg').textContent = LOGIN[h.slice(6)] || LOGIN.none; }
    else if (m && !D.notes.some(n => n.id === m[1])) { page = open ? 'notes' : 'notes-soon'; history.replaceState(null, '', '#notes'); }
    else { page = 'write'; arg = m ? m[1] : ''; }
  }
  else if (h === 'notes' || (!open && /^note(-|$)/.test(h))) { page = open ? 'notes' : 'notes-soon'; if (h !== 'notes') history.replaceState(null, '', '#notes'); }
  else if (h === 'contact') anchor = 'cta';
  else if (pages[h] && h !== 'project' && !/^(note|notes-soon|login)$/.test(h)) page = h;
  else if ((m = /^project-(\d\d)$/.exec(h)) && D.works.some(w => w.id === m[1])) { page = 'project'; arg = m[1]; }
  else if ((m = /^note-([a-z0-9-]+)$/.exec(h)) && D.notes.some(n => n.id === m[1])) { page = 'note'; arg = m[1]; }
  else if ((m = /^self-([a-z0-9-]+)$/.exec(h)) && D.selfs.some(s => s.key === m[1])) { page = 'self'; anchor = h; }
  current = page;
  Object.values(pages).forEach(p => p.classList.toggle('on', p.dataset.page === page));
  document.body.classList.toggle('writing', page === 'write');
  document.body.classList.toggle('reading', /^(note|notes|notes-soon|login)$/.test(page));
  const navKey = { project: 'work', note: 'notes', write: 'notes', login: 'notes', 'notes-soon': 'notes' }[page] || page;
  $$('[data-nav]').forEach(a => a.dataset.nav === navKey ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  E.stb.classList.remove('on');
  if (spy && page !== 'project') { spy.disconnect(); spy = null; }
  scrollTo(0, 0);
  if (TITLES[page]) document.title = TITLES[page];
  if (page === 'home') { heroSize(); if (!anchor && !pendingGoto) heroReset(); heroStart(); }
  if (anchor) requestAnimationFrame(() => $('#' + anchor).scrollIntoView({ behavior: 'auto' }));
  if (page === 'work') applyWork(!vtQuiet);
  if (page === 'project') renderProject(arg);
  if (page === 'note') renderNote(arg);
  if (page === 'write') openEditor(arg); else if (saveT) saveNow();
  if (pendingGoto) { const g = $('#' + pendingGoto); pendingGoto = null; if (g) setTimeout(() => g.scrollIntoView({ behavior: 'auto' }), 80); }
  observe(pages[page]);
  if (window.HTF) { HTF.scan(pages[page]); HTF.scan($('#ft')); }
  onScroll();
}
addEventListener('hashchange', navigate);
$$('a[href="#home"]').forEach(a => a.addEventListener('click', e => {   /* already on #home: the hash doesn't change, so route by hand */
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || location.hash !== '#home') return;
  e.preventDefault(); route();
}));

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
addEventListener('keydown', e => { if (e.key === 'Escape') { closeDlg(); if (menuOn()) { menu(false); $('#mb').focus(); } } });

/* phones: menu button in the bar */
const menuOn = () => document.documentElement.classList.contains('menu');
function menu(on) {
  document.documentElement.classList.toggle('menu', on);
  $('#mb').setAttribute('aria-expanded', String(on)); $('#mb').setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  $('main').inert = $('#ft').inert = on;   /* nothing behind the open menu can be reached */
}
$('#mb').addEventListener('click', () => menu(!menuOn()));
$('#mm').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
$('#hd .wm').addEventListener('click', () => menu(false));
addEventListener('hashchange', () => { if (menuOn()) menu(false); });
matchMedia('(max-width:640px)').addEventListener('change', e => { if (!e.matches) menu(false); });

/* ================= PAGE TRANSITIONS ================= */
/* 124차 (12.28): route() runs inside a view transition; the looks are in transitions.css. Going back returns to where the reader was. */
const root = document.documentElement, NAVS = ['home', 'about', 'work', 'notes', 'self'];
const canVT = () => !RM && !!document.startViewTransition;
const isDetail = p => p === 'project' || p === 'note';
const keyOf = h => { const k = h.replace(/^#/, '') || 'home'; return k === 'contact' ? 'home' : /^project-/.test(k) ? 'project' : /^note-/.test(k) ? 'note' : /^self-/.test(k) ? 'self' : k; };
history.scrollRestoration = 'manual';
let hIdx = 0, lastHash = location.hash, vtNow = null, vtQuiet = false;
const seenY = {}, listY = {};   /* scroll by history entry · by list page */
history.replaceState({ i: 0 }, '');
/* covers start loading as soon as a card is pointed at */
const warmed = new Set(), VQ = new URL($('link[href*="site.css"]').href).search;
const coverSrc = id => { const w = D.works.find(x => x.id === id); return w && w.cover ? 'assets/works/' + w.cover.replace(/\.webm$/, '-poster.jpg') + VQ : ''; };
['pointerover', 'focusin', 'touchstart'].forEach(t => document.addEventListener(t, e => {
  const a = e.target.closest && e.target.closest('a[href^="#project-"]'), s = a && coverSrc(a.hash.slice(9));
  if (s && !warmed.has(s)) { warmed.add(s); new Image().src = s; }
}, { passive: true }));
/* the marker in the menu */
const pill = document.createElement('span'); pill.className = 'pill'; pill.setAttribute('aria-hidden', 'true'); $('.hd .nav').appendChild(pill);
function movePill(jump) {
  const a = $('.hd .nav a[aria-current=page]'), was = pill.style.opacity === '1';
  if (!a || !a.offsetWidth) { pill.style.opacity = 0; return; }
  if (jump || !was) pill.style.transition = 'none';
  pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`; void pill.offsetWidth; pill.style.transition = ''; pill.style.opacity = 1;
}
addEventListener('resize', () => movePill(true));
if (document.fonts) document.fonts.ready.then(() => movePill(true));
/* what is on screen shows at once, without its own scroll reveal */
function showNow() { $$('.rv:not(.in)', pages[current]).forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); }); }
/* inside the rising page the cover trails a little and the words arrive last (the new page is live while it rises) */
function settle() {
  const d = parseFloat(getComputedStyle(root).getPropertyValue('--sh')) || 520, ez = 'cubic-bezier(.4,.2,.1,1)', el = $('#pDetail');
  const m = $('.b-hero img, .b-hero video', el);
  if (m) { const t = getComputedStyle(m).transform, base = t === 'none' ? '' : t + ' '; m.animate([{ transform: base + 'translateY(-7%) scale(1.15)' }, { transform: base + 'translateY(0%) scale(1)' }], { duration: d * 1.35, easing: ez }); }
  [$('.b-meta', el), ...$$('.b-hero ~ .b', el).slice(0, 2)].filter(Boolean).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: d * .85, delay: d * (.26 + i * .08), easing: ez, fill: 'backwards' }));
}
function runVT(kind, change, ready, clean = () => {}) {
  root.dataset.vt = kind;
  const vt = vtNow = document.startViewTransition(async () => { root.classList.add('vt-set'); await change(); });
  const go = () => { root.classList.remove('vt-set'); ready(); };
  vt.ready.then(go, go);
  vt.finished.catch(() => {}).then(() => { if (vtNow === vt) { clean(); delete root.dataset.vt; } });
}
function navigate() {
  const from = lastHash, to = location.hash, fk = keyOf(from), tk = keyOf(to), st = history.state;
  const known = !!st && typeof st.i === 'number', idx = known ? st.i : hIdx + 1;
  seenY[hIdx] = scrollY; if (!isDetail(fk)) listY[fk] = scrollY;
  lastHash = to; hIdx = idx;
  const leaving = isDetail(fk) && !isDetail(tk);
  const y = known ? seenY[idx] : leaving && to === '#' + tk ? listY[tk] : null;   /* "전체 작업" goes back to the same place too */
  const swap = () => {
    vtQuiet = canVT(); route(); vtQuiet = false;
    if (!known) history.replaceState({ i: idx }, '');
    if (y != null) scrollTo(0, y);
    else if (to === '#contact') $('#cta').scrollIntoView();
    else if (/^#self-/.test(to)) { const s = $(to); if (s) s.scrollIntoView(); }
  };
  if (!canVT()) { swap(); movePill(true); return; }
  const fid = fk === 'project' ? from.slice(9) : '', tid = tk === 'project' ? to.slice(9) : '';
  let kind = 'fade', dir = 1;
  if (fid && tid) { const n = D.works.length, a = D.works.findIndex(w => w.id === fid), b = D.works.findIndex(w => w.id === tid); kind = 'next'; dir = (b - a + n) % n <= n / 2 ? 1 : -1; }
  else if (isDetail(tk) && !isDetail(fk)) kind = 'sheet';
  else if (leaving && (tk === 'home' || tk === (fid ? 'work' : 'notes'))) kind = 'sheet-back';
  else if (NAVS.includes(fk) && NAVS.includes(tk) && fk !== tk) { kind = 'tab'; dir = NAVS.indexOf(tk) > NAVS.indexOf(fk) ? 1 : -1; }
  root.style.setProperty('--dir', dir);
  runVT(kind, async () => {
    clearCards(); swap(); showNow();
    /* the cover comes up with the page, not after it — waits 0.3 s at most */
    const s = tid && coverSrc(tid); if (s) { const im = new Image(); im.src = s; await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 300))]); }
  }, () => { movePill(); if (kind === 'sheet' && tid) settle(); });
}
/* Work tabs */
const wCards = $$('#wGrid .wc');
function clearCards() { wCards.forEach(c => { c.style.viewTransitionName = c.style.viewTransitionClass = ''; }); }
function nameCards() { wCards.forEach(c => { const on = !c.classList.contains('out'); c.style.viewTransitionName = on ? 'wc-' + c.hash.slice(9) : ''; c.style.viewTransitionClass = on ? 'wcs' : ''; }); }
function sortWork() {
  if (!canVT()) { applyWork(true); return; }
  nameCards();
  runVT('sort', () => { applyWork(false); wCards.forEach(c => c.classList.add('in')); nameCards(); }, () => {}, clearCards);
}

route();
movePill(true);

}
