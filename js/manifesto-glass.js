/* © mitsulab. 環世界宣言の板：厚みのある一枚のガラス（WebGL2・部品なし）。2026-12-15 本人「半透明のタブレット状でフォトンが流れる」「もっと洗練・3D グラフィックに・背景はもっと透過」
   手前の面（z=0）は文字の段とぴったり重ねて動かさない。奥（z>0）だけが目の位置（スクロール・指し示す位置）でずれる＝厚みが見える。見えている間だけ描く */
(() => {
  const host = document.getElementById('mfPanel'); if (!host || !window.IntersectionObserver) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl, cv, on = false, raf = 0, W = 0, H = 0, w = 0, h = 0, M = 44, T = 54, R = 28, D = 1000, dpr = 1, geo, ex = 0, tx = 0, t0 = 0;
  const VS0 = `#version 300 es
in vec2 p;in vec2 n;in vec3 q;in float s;uniform vec2 S;uniform vec3 E;out vec3 N,V;out float s_,z_;
void main(){vec2 a=p-n*q.x;float k=E.z/(E.z+q.y);vec2 c=E.xy+(a-E.xy)*k;N=vec3(n*cos(q.z),sin(q.z));V=vec3(a-E.xy,-(E.z+q.y));s_=s;z_=q.y;gl_Position=vec4(c.x/S.x*2.-1.,1.-c.y/S.y*2.,0,1);}`;
  const FS0 = `#version 300 es
precision highp float;in vec3 N,V;in float s_,z_;uniform float t,T;out vec4 o;
vec3 env(vec3 r){float u=r.y*-.5+.5;vec3 c=mix(vec3(.02,.07,.1),vec3(.42,.66,.74),smoothstep(.35,1.,u));
 float a=atan(r.x,-r.y);c+=vec3(.95,1.,1.)*(smoothstep(.16,.02,abs(a+.75))*.9+smoothstep(.3,.05,abs(a-1.9))*.35+smoothstep(.12,.02,abs(a+2.5))*.4);return c;}
void main(){vec3 n=normalize(N),v=normalize(V);float c=abs(dot(n,v));float F=.05+.95*pow(1.-c,4.);vec3 r=reflect(v,n);
 float m=sin(s_*.0062-t*.55)*.5+.5,m2=sin(s_*.0021+t*.23)*.5+.5;float g=.035+.17*pow(m,8.)+.07*pow(m2,4.);
 vec3 col=env(r)*(F*.72+.06)+vec3(.46,.84,.92)*g*(.35+.65*smoothstep(0.,T,z_));o=vec4(col*.8,clamp(F*.28,0.,.3));}`;
  const VS1 = `#version 300 es
in vec3 p;in vec4 f;in vec4 c;uniform vec2 S;uniform vec3 E;out vec4 C;out vec2 U;flat out float K;
void main(){float k=E.z/(E.z+p.z);vec2 a=E.xy+(p.xy-E.xy)*k+f.xy*k;C=c;U=vec2(f.z,f.w<2.?f.w:f.w-10.);K=f.w<2.?0.:1.;gl_Position=vec4(a.x/S.x*2.-1.,1.-a.y/S.y*2.,0,1);}`;
  const FS1 = `#version 300 es
precision highp float;in vec4 C;in vec2 U;flat in float K;out vec4 o;
void main(){float g=K<.5?exp(-U.x*U.x*5.):0.;if(K>.5){float d=dot(U,U);g=exp(-d*26.)*1.4+exp(-d*5.)*.22*(1.-d);g=max(g,0.);}o=vec4(C.rgb*C.a*g,0.);}`;
  const VS2 = `#version 300 es
in vec2 p;uniform vec2 S;out vec2 x;void main(){x=p;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}`;
  const FS2 = `#version 300 es
precision highp float;in vec2 x;uniform vec4 B;uniform vec3 E;uniform float R;out vec4 o;
void main(){vec2 c=B.xy+B.zw*.5,q=abs(x-c)-B.zw*.5+R;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-R;if(d>0.)discard;
 float a=(x.x*.82+(x.y-E.y)*.57-E.x*.5)/B.z;float g=smoothstep(.0,.16,a+.02)*smoothstep(.3,.18,a)*.5+smoothstep(.34,.36,a)*smoothstep(.41,.38,a)*.35;
 float e=exp(d/26.);o=vec4(vec3(.62,.88,.95)*(g*.05+e*.085),0.);}`;
  const prog = (a, b) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); return p; };
  const vao = (p, buf, list, stride) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let o = 0; for (const [n, c] of list) { const l = gl.getAttribLocation(p, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, stride * 4, o * 4); } o += c; } return v; };
  let P0, P1, P2, b0, b1, bd, b2, v0, v1, vd, v2, n0 = 0, n1 = 0, paths = [], ph = [], dyn;
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261215);
  function outline() {   // 角の丸い縁を一周（位置・外向き・道のり）
    const o = [], c = 14; let s = 0, px, py;
    const add = (x, y, a) => { if (px !== undefined) s += Math.hypot(x - px, y - py); o.push([x, y, Math.cos(a), Math.sin(a), s]); px = x; py = y; };
    const L = M, Tt = M, Rr = M + w, B = M + h;
    for (const [cx, cy, a0] of [[Rr - R, Tt + R, -Math.PI / 2], [Rr - R, B - R, 0], [L + R, B - R, Math.PI / 2], [L + R, Tt + R, Math.PI]]) for (let i = 0; i <= c; i++) { const a = a0 + i / c * Math.PI / 2; add(cx + Math.cos(a) * R, cy + Math.sin(a) * R, a); }
    const f = o[0]; add(f[0], f[1], -Math.PI / 2); return o;
  }
  const strip = (A, pts, z, wd, col, al) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * wd, ny = (b[0] - a[0]) / d * wd, aa = typeof al === 'number' ? al : al[i], ab = typeof al === 'number' ? al : al[i + 1];
    const v = (q, sg, e) => A.push(q[0], q[1], z, nx * sg, ny * sg, sg, 0, ...col, e); v(a, -1, aa); v(a, 1, aa); v(b, -1, ab); v(b, -1, ab); v(a, 1, aa); v(b, 1, ab); } };
  const glow = (A, x, y, z, r, col, al) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) A.push(x, y, z, a * r, b * r, a, 10 + b + (b === -1 ? 0 : 0), ...col, al); };
  function build() {
    w = host.clientWidth; h = host.clientHeight; const sp = w < 600; T = sp ? 30 : 58; R = sp ? 20 : 28; D = sp ? 620 : 1000; dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = w + M * 2; H = h + M * 2; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const O = outline(), c = sp ? 3 : 4.5, h4 = Math.PI / 4;
    // 縁の断面：手前の面取り → 側面 → 奥の面取り。[内へ, 奥へ, 法線の向き]
    const prof = [[[c, 0, Math.PI / 2.2], [c * .3, c * .3, h4]], [[c * .3, c * .3, h4], [0, c, 0]], [[0, c, 0], [0, T - c, 0]], [[0, T - c, 0], [c, T, -h4]]], A = [];
    for (const [a, b] of prof) for (let i = 0; i + 1 < O.length; i++) { const p = O[i], q = O[i + 1], v = (o, k) => A.push(o[0], o[1], o[2], o[3], ...k, o[4]); v(p, a); v(q, a); v(p, b); v(p, b); v(q, a); v(q, b); }
    n0 = A.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.STATIC_DRAW);
    const F = [], cy = [.5, .9, .97], wt = [.92, 1, 1]; paths = [];
    const ol = k => O.map(o => [o[0] - o[2] * k, o[1] - o[3] * k]);
    strip(F, ol(c * .5), 0, 1.1, wt, .34); strip(F, ol(c), T, 1, cy, .3); strip(F, ol(c), T, 7, cy, .07);
    // 奥の面に刻んだ光の道（左右の余白だけ。文字の段は通らない）
    const lanes = sp ? [9, 14] : [30, 44, 62], zs = sp ? [T * .95, T * .5] : [T * .96, T * .6, T * .25];
    for (const side of [0, 1]) lanes.forEach((l, i) => { let x = l, y = M + R * .6 + rnd() * 40; const pt = [[0, y]], j = sp ? 2.5 : 9, X = x0 => side ? M + w - x0 : M + x0; pt[0][0] = X(x);
      while (y < M + h - R) { y += 70 + rnd() * (sp ? 320 : 210); pt.push([X(x), Math.min(y, M + h - R)]); if (y < M + h - R - 40) { const nx = Math.max(lanes[0] - 2, Math.min(lanes[lanes.length - 1] + 6, l + (rnd() - .5) * 2 * j)); y += Math.abs(nx - x); x = nx; pt.push([X(x), y]); } }
      strip(F, pt, zs[i], .7, cy, sp ? .13 : .15); for (let k = 1; k < pt.length; k += 5) glow(F, pt[k][0], pt[k][1], zs[i], 5, cy, .35); paths.push({ pt, z: zs[i], a: 1 }); });
    paths.push({ pt: ol(0), z: T * .5, a: 1.1, loop: 1 }, { pt: ol(c), z: T, a: .8, loop: 1 });
    for (const p of paths) { p.s = [0]; for (let i = 1; i < p.pt.length; i++) p.s.push(p.s[i - 1] + Math.hypot(p.pt[i][0] - p.pt[i - 1][0], p.pt[i][1] - p.pt[i - 1][1])); p.L = p.s[p.s.length - 1]; }
    ph = []; paths.forEach((p, i) => { const n = p.loop ? (sp ? 3 : 4) : 2; for (let k = 0; k < n; k++) ph.push({ p, o: (k + rnd() * .7) / n * p.L, v: (p.loop ? 120 : 60 + rnd() * 70) * (i % 3 === 1 ? -1 : 1), l: p.loop ? 240 : 80 + rnd() * 90, b: .65 + rnd() * .35 }); });
    n1 = F.length / 11; gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, W, 0, 0, H, 0, H, W, 0, W, H]), gl.STATIC_DRAW); geo = 1;
  }
  const at = (p, s) => { if (p.loop) s = ((s % p.L) + p.L) % p.L; else s = Math.max(0, Math.min(p.L, s)); let a = 0, b = p.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; p.s[m] <= s ? a = m : b = m; } const k = (s - p.s[a]) / ((p.s[b] - p.s[a]) || 1); return [p.pt[a][0] + (p.pt[b][0] - p.pt[a][0]) * k, p.pt[a][1] + (p.pt[b][1] - p.pt[a][1]) * k]; };
  function draw(now) {
    raf = 0; if (!on || !geo) return; const t = still ? 3 : (now - t0) / 1000, r = cv.getBoundingClientRect(); ex += (tx - ex) * .06;
    const E = [W / 2 + ex * W * .3, innerHeight / 2 - r.top, D], y0 = -r.top - 160, y1 = y0 + innerHeight + 320, A = [];
    for (const q of ph) { const p = q.p; let s = q.o + q.v * t; const len = p.L + (p.loop ? 0 : 160); s = ((s % len) + len) % len; const hd = at(p, s); if (hd[1] < y0 || hd[1] > y1) continue;
      const g = q.v > 0 ? 1 : -1, pts = [], al = [], n = 12, fade = p.loop ? 1 : Math.min(1, s / 60, Math.max(0, (p.L - s) / 60)); if (fade <= 0) continue;
      for (let i = 0; i <= n; i++) { pts.push(at(p, s - g * q.l * (1 - i / n))); al.push(Math.pow(i / n, 2.2) * .85 * q.b * p.a * fade); }
      strip(A, pts, p.z, 1.25, [.45, .9, .98], al); glow(A, hd[0], hd[1], p.z, p.loop ? 12 : 10, [.78, .98, 1], q.b * p.a * fade); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = (p, f) => { gl.useProgram(p); gl.uniform2f(gl.getUniformLocation(p, 'S'), W, H); gl.uniform3f(gl.getUniformLocation(p, 'E'), ...E); f && f(n => gl.getUniformLocation(p, n)); };
    u(P1); gl.bindVertexArray(v1); gl.drawArrays(gl.TRIANGLES, 0, n1);
    u(P0, l => { gl.uniform1f(l('t'), t); gl.uniform1f(l('T'), T); }); gl.bindVertexArray(v0); gl.drawArrays(gl.TRIANGLES, 0, n0);
    if (A.length) { u(P1); gl.bindVertexArray(vd); gl.bindBuffer(gl.ARRAY_BUFFER, bd); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, A.length / 11); }
    u(P2, l => { gl.uniform4f(l('B'), M, M, w, h); gl.uniform1f(l('R'), R); }); gl.bindVertexArray(v2); gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!still) raf = requestAnimationFrame(draw);
  }
  const kick = () => { if (on && geo && !raf) raf = requestAnimationFrame(draw); };
  function init() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!gl) return false;
    P0 = prog(VS0, FS0); P1 = prog(VS1, FS1); P2 = prog(VS2, FS2); [b0, b1, bd, b2] = [0, 0, 0, 0].map(() => gl.createBuffer());
    v0 = vao(P0, b0, [['p', 2], ['n', 2], ['q', 3], ['s', 1]], 8); const L = [['p', 3], ['f', 4], ['c', 4]]; v1 = vao(P1, b1, L, 11); vd = vao(P1, bd, L, 11); v2 = vao(P2, b2, [['p', 2]], 2);
    cv.style.left = cv.style.top = -M + 'px'; host.appendChild(cv); host.classList.add('gl'); t0 = performance.now();
    new ResizeObserver(() => { if (host.clientWidth !== w || host.clientHeight !== h) { build(); kick(); } }).observe(host); build();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; geo = 0; host.classList.remove('gl'); cv.remove(); });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tx = e.clientX / innerWidth - .5; }, { passive: true });
    if (still) addEventListener('scroll', kick, { passive: true }); return true;
  }
  let made = null;
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && made === null) { try { made = init(); } catch (x) { made = false; console.warn('manifesto-glass', x); } } on = v && !!made; kick(); }, { rootMargin: '500px' }).observe(host);
})();
