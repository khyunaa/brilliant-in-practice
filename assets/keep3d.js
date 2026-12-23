/* Hero symbol in real 3D (WebGL2, no library). The KEEP logo's two loops are circles tilted by the 60° rhombus, so adding depth gives true rings:
   they start large, turn once while a light draws their outline, slow down and lock face-on as the exact flat logo; then the comets run.
   Used by site.js: KEEP3D({ slot, hero, star, reduce, onLost }) → { draw(T) } with T = seconds since the intro started, or null without WebGL2
   (site.js then falls back to its 2D key visual). Numbers to tune are in CFG. */
window.KEEP3D = ({ slot, hero, star, reduce, onLost }) => {
  const CFG = {
    total: 6,              // seconds for the whole intro (사용자 2026.12.23); the times below are written for a 4.7 s intro and stretched to this
    start: .92,            // the ring's size at the start: share of the first screen's height (at most `wide` × the hero's width)
    wide: 1.25,
    turn: 330,             // degrees turned on the way in
    spin: 4.2,             // seconds until it stands still
    shrink: [.25, 3.9],    // seconds: from the big ring to its place
    draw: [.05, 1.6], fill: [1.6, 2.8], star: [2.8, 3.5], ign: [3.6, 4.7],
    tilt: [7, 6],          // degrees it leans toward the pointer (x, y)
    comet: 6               // seconds per turn
  };
  const TAU = Math.PI * 2, D2R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const eio = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  /* 3×3, column-major: x right, y down, z toward the viewer */
  const mul = (a, b) => { const r = []; for (let c = 0; c < 3; c++) for (let i = 0; i < 3; i++) r.push(a[i] * b[c * 3] + a[3 + i] * b[c * 3 + 1] + a[6 + i] * b[c * 3 + 2]); return r; };
  const vec = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[3 + i] * v[1] + m[6 + i] * v[2]);
  const rot = (ax, a) => { const l = Math.hypot(...ax), [x, y, z] = ax.map(v => v / l), c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]; };
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  /* the logo's flat tilt (a, b, c, d) plus the depth that makes both columns equally long and square to each other */
  const Z = Math.sqrt(.405), lift = (a, b, c, d, z) => { const u = [a, b, z], v = [c, d, z]; return [...u, ...v, ...cross(u, v).map(x => x / Math.sqrt(1.215))]; };
  const PA = lift(.9, 0, -.45, .779423, Z), PB = lift(0, .9, -.779423, -.45, -Z);
  const LINE = norm(cross(PA.slice(6), PB.slice(6)));                  // the line both ring planes share
  const AXIS = [.35, 1, .18], I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  const VS = `#version 300 es
precision highp float;
in vec2 q; uniform mat3 P, P0; uniform vec3 off; uniform vec2 sc; uniform float bk, K, g, side;
out float s, hw, t, nz;
const float PI = 3.14159265;
vec3 mid(float t, out float a){ float an=-PI/2.+t*2.*PI, sn=2.5*sin(an);          // outer circle r 42, inner r 35 moved by 5
  float ro=sn+sqrt(sn*sn+1757.75), ri=-sn+sqrt(sn*sn+1218.75); a=(ro-ri)/2.; float m=(ro+ri)/2.; return vec3(m*cos(an),-2.5+m*sin(an),0.); }
void main(){
  t=q.x; float a,a2; vec3 c=mid(t,a), c2=mid(t+.002,a2); float an=-PI/2.+t*2.*PI; vec3 rad=vec3(cos(an),sin(an),0.);
  float b=a*bk; vec2 tg=(P*(c2-c)).xy, e=normalize(vec2(-tg.y,tg.x)+1e-6);
  float er=dot((P*rad).xy,e)*a, en=dot((P*vec3(0,0,1)).xy,e)*b; hw=sqrt(er*er+en*en)+1e-4; s=(cos(q.y)*er+sin(q.y)*en)/hw;
  nz=normalize(P*(rad*cos(q.y)*b+vec3(0,0,sin(q.y)*a)+1e-5)).z;
  vec3 p=P*(c+rad*a*cos(q.y)+vec3(0,0,b*sin(q.y)))+off; p.xy+=e*s*g;
  vec2 r=(P0*c).xy; float z=p.z+side*K*cos(2.*(atan(r.y,r.x)+75.*PI/180.));        // near the front pose: the logo's over / under order
  gl_Position=vec4(p.x*sc.x,-p.y*sc.y,-z/900.,1.);
}`;
  const FS = `#version 300 es
precision highp float;
in float s, hw, t, nz; uniform float g, draw, fill, ign, ph, L, ca, lw; out vec4 o;
void main(){
  if(g>0.){ if(t>draw) discard; o=vec4(0.); return; } if(nz<-.002) discard;
  float de=hw*(1.-abs(s)); vec3 tube=mix(vec3(.247,.561,.878),vec3(.955,.98,1.),smoothstep(.1,2.4,de));
  float ln=(1.-smoothstep(lw*.65,lw*1.35,de))*step(t,draw);
  float br=fract(ph-t), x=br*242., cap=hw-sqrt(max(0.,hw*hw*(1.-s*s)));
  float k=br<L?pow(1.-br/L,1.25):0.; k*=smoothstep(cap-.3,cap+.5,x)*ca;            // a comet: round head, fading tail
  vec3 cm=mix(vec3(.37,.65,.94),vec3(1.),smoothstep(.25,.95,k))*mix(.82,1.,smoothstep(0.,2.,de));
  vec3 col=mix(tube*fill,tube*vec3(.50,.72,.957)*.34,ign)+vec3(.88,.945,1.)*ln*(1.-fill);
  col=mix(col,cm,k*ign);
  o=vec4(col,max(max(mix(fill,.34,ign),ln*(1.-fill)),k*ign));
}`;
  const VSS = `#version 300 es
in vec2 q; uniform vec2 sc; uniform float k; void main(){ vec2 p=vec2(.55,-2.77)+q*k; gl_Position=vec4(p.x*sc.x,-p.y*sc.y,0.,1.); }`;
  const FSS = `#version 300 es
precision highp float; out vec4 o; void main(){ o=vec4(1.); }`;

  const mk = c => { const k = document.createElement('canvas'); k.className = 'k3 ' + c; k.setAttribute('aria-hidden', 'true'); return k; };
  const cv = mk('k3-gl'), g1 = mk('k3-g1'), g2 = mk('k3-g2');
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [k, t] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, t); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const RP = prog(VS, FS), SP = prog(VSS, FSS); if (!RP || !SP) return null;
  const mesh = v => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return a; };
  const N = 320, M = 28, v = [], ix = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { v.push(i / N, j / M * TAU); if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
  const ringV = mesh(v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', star);
  const len = path.getTotalLength(), fan = [0, 0]; for (let i = 0; i <= 360; i++) { const p = path.getPointAtLength(i / 360 * len); fan.push(p.x - 50.55, p.y - 47.23); }
  const starV = mesh(fan);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  slot.classList.add('kv'); slot.append(g1, g2, cv);

  let dead = false, key = '', yaw = 0, pit = 0, ty = 0, tp = 0, last = 0;
  cv.addEventListener('webglcontextlost', () => { dead = true; for (const k of [cv, g1, g2]) k.remove(); if (onLost) onLost(); });
  if (!reduce) {
    hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = hero.getBoundingClientRect(); ty = ((e.clientX - r.left) / r.width * 2 - 1) * CFG.tilt[0] * D2R; tp = -((e.clientY - r.top) / r.height * 2 - 1) * CFG.tilt[1] * D2R; });
    hero.addEventListener('pointerleave', () => { ty = tp = 0; });
  }
  /* the canvases are as large as the hero while the ring is big, and only a little larger than the symbol once it is in place */
  function fit(big) {
    const S = slot.clientWidth, H = hero.clientHeight, W = hero.clientWidth, b = big > 1.02 ? [Math.ceil(W * 1.02), Math.ceil(Math.min(H, innerHeight) * 1.3)] : [Math.round(S * 1.9), Math.round(S * 1.9)];
    const d = Math.min(devicePixelRatio || 1, 2), k = [...b, S, d].join();
    if (k !== key) {
      key = k;
      for (const [c, q] of [[cv, d], [g1, d / 4], [g2, d / 4]]) { c.width = Math.round(b[0] * q); c.height = Math.round(b[1] * q); c.style.width = b[0] + 'px'; c.style.height = b[1] + 'px'; }
    }
    return { S, W, b };
  }
  function draw(T) {
    if (dead || !slot.clientWidth) return;
    const pace = CFG.total / CFG.ign[1]; T /= pace;
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000), e = (a, b) => clamp((T - a) / (b - a)); last = now;
    let R = I3, big = 1; const st = { draw: 1, fill: 1, star: 1, ign: 1, ph: .72, ca: 1 };
    if (!reduce) {
      const unit = slot.clientWidth / 100, B = clamp(Math.min(innerHeight * CFG.start, hero.clientWidth * CFG.wide) / (92 * unit), 2.6, 6.5);
      const x = e(...CFG.shrink), tau = Math.max(0, T - CFG.ign[0]) * pace;
      big = T < 0 ? B : B ** (1 - x * x * (3 - 2 * x));
      R = rot(AXIS, -CFG.turn * D2R * (1 - e(0, CFG.spin)) ** 3);
      st.draw = 1 - (1 - e(...CFG.draw)) ** 1.7; st.fill = eio(e(...CFG.fill)); st.star = 1 - (1 - e(...CFG.star)) ** 3; st.ign = eio(e(...CFG.ign));
      st.ph = ((tau < .9 ? tau * tau / 1.8 : tau - .45) / CFG.comet) % 1; st.ca = clamp(tau / .6);
      const f = 1 - Math.exp(-dt * 3.2); yaw += (ty - yaw) * f; pit += (tp - pit) * f;
      R = mul(rot([1, 0, 0], pit), mul(rot([0, 1, 0], yaw), R));
    }
    const { S, b } = fit(big), uc = S / 100 * big, w = cv.width, h = cv.height;
    const lock = 1 - ss(15, 46, Math.acos(clamp((R[0] + R[4] + R[8] - 1) / 2, -1, 1)) / D2R), off = vec(R, LINE.map(x => x * 5 * (1 - lock)));
    const sc = [2 * uc / b[0], 2 * uc / b[1]], u = RP.u;
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (T >= 0) {
      gl.useProgram(RP.p); gl.bindVertexArray(ringV);
      gl.uniform2f(u.sc, ...sc); gl.uniform1f(u.bk, .55 * (1 - lock)); gl.uniform1f(u.K, 90 * lock); gl.uniform1f(u.L, .42); gl.uniform1f(u.lw, 1.7 / uc);
      for (const k of ['draw', 'fill', 'ign', 'ph', 'ca']) gl.uniform1f(u[k], st[k]);
      const ring = (sd, g) => {
        const P = sd < 0 ? PA : PB;
        gl.uniform1f(u.g, g); gl.uniformMatrix3fv(u.P, false, mul(R, P)); gl.uniformMatrix3fv(u.P0, false, P);
        gl.uniform3f(u.off, ...off.map(x => x * sd)); gl.uniform1f(u.side, sd); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      };
      const mask = m => gl.colorMask(m, m, m, m);
      /* each ring is cut only by the other: a slightly wider, invisible copy goes into the depth buffer first (= the logo's gap) */
      for (const sd of [-1, 1]) { gl.clear(gl.DEPTH_BUFFER_BIT); mask(false); ring(-sd, 2); mask(true); ring(sd, 0); }
      if (st.star > 0) { mask(false); ring(-1, 0); mask(true); gl.useProgram(SP.p); gl.bindVertexArray(starV); gl.uniform2f(SP.u.sc, ...sc); gl.uniform1f(SP.u.k, st.star); gl.drawArrays(gl.TRIANGLE_FAN, 0, fan.length / 2); }
    }
    for (const [c, col] of [[g1, '#2154CC'], [g2, '#45A3E6']]) { const k = c.getContext('2d'); k.globalCompositeOperation = 'copy'; k.drawImage(cv, 0, 0, c.width, c.height); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, c.width, c.height); }
  }
  return { draw };
};
