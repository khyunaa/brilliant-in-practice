/* Interactive RGB-halftone "planet" gradient.
   One shared WebGL renderer draws every visible <canvas class="ht"> (copied over with drawImage),
   so the page never holds more than one GL context.
   Kinds (data-ht): horizon · planet · ring · halo · portal. Since 12.15 every field is drawn smooth — the same gradient as a soft glow,
   without the dot screen (no halftone left on the site). data-dots brings the halftone back for one canvas.
   Interaction: cursor pulls the planet rim toward it, the cursor trail swells the dots,
   a click sends a ripple, scrolling lifts the horizon / opens the portal, and the field drifts like an aurora. */
window.HTF = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glc = document.createElement('canvas');
  let gl = null;
  try { gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); } catch (e) { gl = null; }
  if (!gl) { document.documentElement.classList.add('no-gl'); return { scan() {} }; }

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime, uDpr, uCell, uBand, uWarp, uOn, uPullR, uPull, uStars, uGlow, uGlowK, uSmooth;
uniform vec3 uPlanet;
uniform vec2 uMouse;
uniform vec3 uTrail[12];
uniform vec3 uRip[4];

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }

const vec3 C0 = vec3(.93, .36, .20); // rim orange-red
const vec3 C1 = vec3(.97, .90, .84); // cream
const vec3 C2 = vec3(.27, .64, .90); // sky
const vec3 C3 = vec3(.13, .33, .80); // royal blue
const vec3 C4 = vec3(.05, .12, .33); // deep navy

vec3 ramp(float d){
  if (d > 0.) return C0 * exp(-d * uGlowK) * uGlow;
  float t = -d;
  if (t < .24) return mix(C0, C1, smoothstep(0., .24, t));
  if (t < .58) return mix(C1, C2, smoothstep(.24, .58, t));
  if (t < 1.0) return mix(C2, C3, smoothstep(.58, 1., t));
  if (t < 1.7) return mix(C3, C4, smoothstep(1., 1.7, t));
  return mix(C4, vec3(0.), smoothstep(1.7, 2.6, t));
}

float ripple(vec2 p){
  float s = 0.;
  for (int i = 0; i < 4; i++) {
    vec3 c = uRip[i];
    if (c.z < 0.) continue;
    float age = uTime - c.z;
    if (age < 0. || age > 2.4) continue;
    float rad = age * 380. * uDpr;
    float dd = length(p - c.xy) - rad;
    s += exp(-dd * dd / (1400. * uDpr * uDpr)) * (1. - age / 2.4);
  }
  return s;
}

float trail(vec2 p){
  float s = 0., r = 70. * uDpr;
  for (int i = 0; i < 12; i++) {
    vec3 t = uTrail[i];
    if (t.z <= 0.) continue;
    vec2 q = p - t.xy;
    s += t.z * exp(-dot(q, q) / (r * r));
  }
  return min(s, 1.4);
}

vec3 field(vec2 p, float rp){
  vec2 np = p / uDpr;
  float n = .65 * vn(np * .0045 + vec2(uTime * .045, 0.)) + .35 * vn(np * .011 + vec2(17., 3. - uTime * .07));
  vec2 m = p - uMouse;
  float pull = uOn * uPull * exp(-dot(m, m) / (uPullR * uPullR));
  float d = (length(p - uPlanet.xy) - uPlanet.z) / uBand + (n - .5) * uWarp - pull - rp * .32;
  return ramp(d);
}

float dots(vec2 p, float ang, vec3 sel, float rp, float tr){
  float c = cos(ang), s = sin(ang);
  vec2 q = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  vec2 cell = floor(q / uCell);
  vec2 cc = (cell + .5) * uCell;
  vec2 pc = vec2(c * cc.x - s * cc.y, s * cc.x + c * cc.y);
  float cov = dot(field(pc, rp), sel);
  cov += (hash(cell + sel.xy * 31.7) - .5) * .12 * min(1., cov * 5.);
  cov += rp * .45 * step(.02, cov) + tr * .18 * step(.02, cov);
  cov += sin(uTime * 1.3 + (pc.x + pc.y) / uDpr * .012) * .035 * step(.05, cov);
  if (cov <= .01) return 0.;
  float rad = uCell * .54 * sqrt(min(cov, 1.)) * (1. + tr * .45);
  return clamp((rad - length(q - cc)) / (1.1 * uDpr) + .5, 0., 1.);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float rp = ripple(p), tr = trail(p);
  if (uSmooth > .5) {
    // the same colour field without the dot screen: a soft glowing ring (cursor trail and ripples brighten it)
    vec3 g = field(p, rp) * (1. + tr * .35 + rp * .25);
    g += (hash(p + fract(uTime)) - .5) * (1.5 / 255.);   // dither against banding
    g = clamp(g, 0., 1.);
    float ga = max(g.r, max(g.g, g.b));
    gl_FragColor = vec4(g * .94, ga * .94);
    return;
  }
  vec3 col = vec3(
    dots(p, .2618, vec3(1., 0., 0.), rp, tr),
    dots(p, .7854, vec3(0., 1., 0.), rp, tr),
    dots(p, 1.309, vec3(0., 0., 1.), rp, tr));
  if (uStars > 0.) {
    vec2 sc = floor(p / (4. * uDpr));
    float h = hash(sc + 7.3);
    if (h > .9965) {
      vec3 f = field((sc + .5) * 4. * uDpr, 0.);
      if (f.r + f.g + f.b < .06) {
        float tw = .55 + .45 * sin(uTime * 1.7 + h * 60.);
        float dd = length(p - (sc + .5) * 4. * uDpr);
        col += vec3(clamp((1.2 * uDpr - dd) / uDpr, 0., 1.) * tw * .9);
      }
    }
  }
  col = min(col, vec3(1.));
  float a = max(col.r, max(col.g, col.b));
  gl_FragColor = vec4(col * .94, a * .94);
}`;

  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('halftone shader unavailable:', e.message);
    document.documentElement.classList.add('no-gl');
    return { scan() {} };
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['uRes', 'uTime', 'uDpr', 'uCell', 'uBand', 'uWarp', 'uOn', 'uPullR', 'uPull', 'uStars', 'uGlow', 'uGlowK', 'uSmooth', 'uPlanet', 'uMouse', 'uTrail', 'uRip'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  gl.clearColor(0, 0, 0, 0);

  const T0 = performance.now();
  const now = () => (performance.now() - T0) / 1000;
  const fields = new Set();
  const trailBuf = new Float32Array(36), ripBuf = new Float32Array(12);
  let raf = 0;

  const io = new IntersectionObserver(es => { es.forEach(e => { const f = e.target._ht; if (f) { f.vis = e.isIntersecting; f.dirty = true; } }); kick(); }, { rootMargin: '120px' });
  const ro = new ResizeObserver(es => { es.forEach(e => { const f = e.target._ht; if (f) f.dirty = true; }); kick(); });

  function local(f, e) { const r = f.cv.getBoundingClientRect(); return [(e.clientX - r.left) * f.dpr, (e.clientY - r.top) * f.dpr]; }
  function add(cv) {
    if (cv._ht) return;
    const host = cv.closest('[data-ht-host]') || cv.parentElement;
    const f = { cv, ctx: cv.getContext('2d'), host, kind: cv.dataset.ht || 'planet', vis: false, dirty: true, dpr: 1, w: 0, h: 0,
      mouse: [-1e5, -1e5], on: 0, onT: 0, trail: [], rip: [], last: null };
    cv._ht = f; fields.add(f); io.observe(cv); ro.observe(cv);
    host.addEventListener('pointermove', e => {
      const p = local(f, e); f.mouse = p; f.onT = 1;
      if (!f.last || Math.hypot(p[0] - f.last[0], p[1] - f.last[1]) > 14 * f.dpr) { f.trail.push([p[0], p[1], now()]); if (f.trail.length > 12) f.trail.shift(); f.last = p; }
      kick();
    }, { passive: true });
    host.addEventListener('pointerleave', () => { f.onT = 0; kick(); });
    host.addEventListener('pointerdown', e => { const p = local(f, e); f.rip.push([p[0], p[1], now()]); if (f.rip.length > 4) f.rip.shift(); kick(); }, { passive: true });
  }
  function scan(root = document) { root.querySelectorAll('canvas.ht').forEach(add); kick(); }

  /* progress of the shared hero intro (0 before it starts … 1 when done), expo-out over `dur` seconds */
  function introK(dur) {
    const I = window.HERO_INTRO;
    if (!I || RM) return 1;
    if (I.pending) return 0;
    const u = (performance.now() - I.t0) / 1000 / dur;
    return u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.pow(2, -10 * u)) / (1 - Math.pow(2, -10));
  }
  function geom(f, W, H) {
    const d = f.cv.dataset, m = Math.min(W, H), dpr = f.dpr;
    if (f.kind === 'horizon') {
      const R = Math.max(parseFloat(d.r || 1.05) * W, 1.7 * H);
      let top = H * parseFloat(d.top || .7);
      if (d.lift) top -= Math.min(scrollY, H) * .32 * dpr;
      return { cx: W * parseFloat(d.cx || .5), cy: top + R, R, band: H * parseFloat(d.band || .36), warp: .55, pullR: 230 * dpr, pull: .4, stars: 1, glow: 1, gk: parseFloat(d.glow || 4.2) };
    }
    if (f.kind === 'portal') {
      /* scroll (data-scroll="zoom"): the ring opens past the screen edges as you scroll, its colour band thickens and the glow spreads —
         like falling through the portal into the next section */
      const hh = Math.hypot(W, H) / 2, s = f.sc || 0, e = s * s * (3 - 2 * s);
      const g = { cx: W / 2, cy: H * (.52 - e * .1), R: hh * parseFloat(d.r || .755) * (1 + f.on * .012) * (1 + e * .55), band: hh * parseFloat(d.band || .097) * (1 + e * 1.6), warp: .5 + e * .35, pullR: 230 * dpr, pull: .4, stars: 1 - e, glow: 1 + e * .25, gk: parseFloat(d.glow || 5.2) * (1 - e * .4) };
      /* hero intro (site.js): the ring bursts out of the symbol's starting point — radius, band and centre open with an expo-out,
         and the glow is stronger while it is small, like a shockwave */
      const k = introK(1.6 * ((window.HERO_INTRO || {}).slow || 1));
      if (k < 1) {
        const I = window.HERO_INTRO;
        g.R *= Math.max(.002, k); g.band *= .16 + .84 * k;
        g.cx = I.ox * W + (g.cx - I.ox * W) * k; g.cy = I.oy * H + (g.cy - I.oy * H) * k;
        g.glow *= 1 + (1 - k) * 1.4;
      }
      return g;
    }
    if (f.kind === 'ring') return { cx: W / 2, cy: H / 2, R: m / 3 * 1.03 * (1 + f.on * .03), band: m * .17, warp: .45, pullR: m * .28, pull: .9, stars: 0, glow: 1.15 };
    if (f.kind === 'halo') return { cx: W / 2, cy: H / 2, R: m * parseFloat(d.r || .3) * (1 + f.on * .05), band: m * parseFloat(d.band || .27), warp: .45, pullR: m * .35, pull: .8, stars: 0, glow: 1, gk: parseFloat(d.glow || 4.2) };
    return { cx: W / 2, cy: H / 2, R: m * .33 * (1 + f.on * .06), band: m * .3, warp: .5, pullR: m * .38, pull: .8, stars: 0, glow: 1 };
  }

  function draw(f, t) {
    const r = f.cv.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, (f.kind === 'horizon' || f.kind === 'portal') ? 1.25 : 1.5); f.dpr = dpr;
    const W = Math.max(2, Math.round(r.width * dpr)), H = Math.max(2, Math.round(r.height * dpr));
    if (f.cv.width !== W || f.cv.height !== H) { f.cv.width = W; f.cv.height = H; }
    if (glc.width < W || glc.height < H) { glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, H); }
    f.on += (f.onT - f.on) * (RM ? 1 : .07);
    if (f.cv.dataset.scroll && !RM) { f.st = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height))); f.sc = (f.sc || 0) + (f.st - (f.sc || 0)) * .16; }
    if (f.kind === 'portal' && introK(1.6 * ((window.HERO_INTRO || {}).slow || 1)) <= 0) { f.ctx.clearRect(0, 0, W, H); f.dirty = false; return true; } /* hero intro not started yet */
    const g = geom(f, W, H);
    gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uTime, RM ? 0 : t); gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uCell, 6 * dpr); gl.uniform1f(U.uBand, g.band); gl.uniform1f(U.uWarp, g.warp);
    gl.uniform1f(U.uOn, f.on); gl.uniform1f(U.uPullR, g.pullR); gl.uniform1f(U.uPull, g.pull);
    const smooth = !('dots' in f.cv.dataset);
    gl.uniform1f(U.uSmooth, smooth ? 1 : 0);
    gl.uniform1f(U.uStars, smooth ? 0 : g.stars); gl.uniform1f(U.uGlow, g.glow); gl.uniform1f(U.uGlowK, g.gk || 4.2);
    gl.uniform3f(U.uPlanet, g.cx, g.cy, g.R); gl.uniform2f(U.uMouse, f.mouse[0], f.mouse[1]);
    trailBuf.fill(0);
    f.trail = f.trail.filter(p => t - p[2] < 1.8);
    f.trail.forEach((p, i) => { const a = t - p[2]; trailBuf[i * 3] = p[0]; trailBuf[i * 3 + 1] = p[1]; trailBuf[i * 3 + 2] = RM ? 0 : .9 * Math.exp(-a / .55); });
    gl.uniform3fv(U.uTrail, trailBuf);
    for (let i = 0; i < 4; i++) { const c = f.rip[i]; ripBuf[i * 3] = c ? c[0] : 0; ripBuf[i * 3 + 1] = c ? c[1] : 0; ripBuf[i * 3 + 2] = c && !RM ? c[2] : -1; }
    gl.uniform3fv(U.uRip, ripBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    f.ctx.clearRect(0, 0, W, H);
    f.ctx.drawImage(glc, 0, glc.height - H, W, H, 0, 0, W, H);
    f.dirty = false;
    return f.trail.length || f.rip.some(c => t - c[2] < 2.4) || Math.abs(f.onT - f.on) > .01 || Math.abs((f.st || 0) - (f.sc || 0)) > .002 || (f.kind === 'portal' && introK(1.6 * ((window.HERO_INTRO || {}).slow || 1)) < 1);
  }

  function frame() {
    raf = 0;
    const t = now(); let busy = false;
    for (const f of fields) {
      if (!f.cv.isConnected) { io.unobserve(f.cv); ro.unobserve(f.cv); fields.delete(f); continue; }
      if (!f.vis || document.hidden) continue;
      if (RM && !f.dirty) continue;
      busy = true;
      if (!RM && !f.dirty && !f.live && t - (f.drawn || 0) < .033) continue;
      f.live = draw(f, t); f.drawn = t;
      if (RM) busy = false;
    }
    if (busy) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', () => { for (const f of fields) if (f.cv.dataset.lift || f.cv.dataset.scroll) f.dirty = true; kick(); }, { passive: true });
  document.addEventListener('visibilitychange', kick);
  setInterval(() => { for (const f of fields) if (f.vis) { kick(); break; } }, 500);
  return { scan, kick };
})();
