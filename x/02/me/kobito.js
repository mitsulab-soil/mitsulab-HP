/* © mitsulab. 沢の石に立つこびっと。形と動きは町のこびっと（x/09/ph/kobit/*.bin・kobit_guide.js の Ko）と同じもの。
   見る人の目の位置から、小さな画に立体で描き（色・紫外・声の返り・温かさ）、花や生き物と同じ場所へ重ねる。目を替えると、こびっとも同じ式で変わる。
   温かさは、立っている石と同じ。だから、マムシの目では見つからない（模式）。 */
import { Ko, kotoba } from '../../12/web/kit/kobit_guide.js?v=1228i';
const RAD = Math.PI / 180, { sin, cos, tan, atan, atan2, hypot, min, max, log, exp, ceil } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const BIN = new URL('../../09/ph/kobit/', import.meta.url).href;
/* 立つ所：経度・足もとの緯度・距離（m）。むき＝見る人のほうを 0 とした向き（度） */
const HITO = [
  { n: 'mimi', lo: -98.0, la: -15.35, d: 5.5, muki: 38, a: 'tatsu' },
  { n: 'megane', lo: -94.5, la: -19.3, d: 4.35, muki: 12, a: 'tatsu' },
];
const SZ = 512;
const VS = `#version 300 es
precision highp float; in vec3 p; in vec3 n; in float k; in vec3 c; uniform vec4 M[21]; uniform mat3 B; uniform vec3 at; uniform float hf; out vec3 N,V,Q; out vec3 col;
void main(){ int i=int(k+.5)*3; vec4 q=vec4(p,1.); vec3 w=vec3(dot(M[i],q),dot(M[i+1],q),dot(M[i+2],q)); N=vec3(dot(M[i].xyz,n),dot(M[i+1].xyz,n),dot(M[i+2].xyz,n)); Q=w; w+=at; V=w; col=c; vec3 e=B*w; gl_Position=vec4(e.x/hf,-e.y/hf,e.z*.0-(.0)+e.z*1.002-.02,e.z); }`;
/* 森の光：上の木の間から来る空の明るさ、うしろの日なたからの暖かい光、苔の照り返し */
const FS = `in vec3 N,V,Q; in vec3 col; uniform vec3 key; uniform float hi; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ vec3 n=normalize(N), v=normalize(-V); float y=clamp(Q.y/hi,0.,1.); float up=.5+.5*n.y; vec3 a=pow(col,vec3(2.2)); a=mix(vec3(lum(a)),a,.80)*.92;   /* 森の中の色：日かげで見る木と布 */
 vec3 g=Q*vec3(34.,34.,34.); float md=vn(g.xy*vec2(1.,3.2)+g.z*1.7)*.6+vn(g.zy*vec2(2.3,7.)+g.x)*.4; a*=.80+.40*md;   /* 木の肌のむら */
 a=mix(a,vec3(.030,.040,.018),(1.-sm(.02,.20,y))*.42);   /* 足もとの湿りと土 */
 vec3 l=mix(vec3(.10,.115,.055),vec3(.60,.66,.56),up*up*.8+up*.2)*mix(.48,1.,sm(0.,.42,y)); float k=max(dot(n,key),0.); { vec2 e=(V.xz+V.y*.7)*vec2(5.3,6.1); k*=.35+1.0*sm(.38,.66,vn(e+3.)); } l+=vec3(.86,.68,.42)*k;   /* 木もれ日 */ float r=pow(1.-max(dot(n,v),0.),3.)*max(dot(n,key)*.5+.5,0.); l+=vec3(.34,.27,.17)*r;
 float f=(ih(ivec2(floor(Q*vec3(900.)).xy)+ivec2(int(Q.z*900.)))-.5)*.06;
 vec3 c=enc(a*l*1.02)+f*.4; o0=vec4(clamp(c,0.,1.),1.); float L=lum(a);
 o1=vec4(enc(L*.16*(.5+.5*up)), .10+.62*pow(abs(dot(n,normalize(v+vec3(.25,.55,.0)))),2.5)*mix(.45,1.,sm(0.,.5,y))*(.86+.28*md), .42, 1.); }`;
const FD = `in vec2 uv; uniform sampler2D C,D; uniform float ds; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){ vec4 c=texture(C,uv,-.35); vec3 d=texture(D,uv,-.35).rgb/max(c.a,.02); if(c.a<.01) discard; o0=c; o1=vec4(ds,d.g,d.b,1.)*c.a; o2=vec4(d.r,.25,0.,1.)*c.a; }`;
async function yomu(n) {
  let b; for (let i = 0; ; i++) try { const r = await fetch(BIN + n + '.bin?v=1'); if (!r.ok) throw Error(n); b = await r.arrayBuffer(); break; } catch (e) { if (i > 2) throw e; await new Promise(q => setTimeout(q, 300 << i)); }
  const h = new Uint8Array(b, 0, 2); if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const k = new DataView(b).getUint32(0, true); return { J: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))), b, o: 4 + k };
}
export async function make({ gl, prog, VS_P, COM, PH, tex, patch, seen, bind, draw, G12, still, wake, kage2 }) {
  const PQ = prog(VS_P, COM + FD);
  const P = (() => { const p = gl.createProgram(), s = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); gl.attachShader(p, o); return o; }, a = s(gl.VERTEX_SHADER, VS), b = s(gl.FRAGMENT_SHADER, COM + FS); ['p', 'n', 'k', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); let u; return { use() { gl.useProgram(p); if (!u) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), gl.getShaderInfoLog(a), gl.getShaderInfoLog(b)); u = {}; for (const k of ['M', 'B', 'at', 'hf', 'key', 'hi']) u[k] = gl.getUniformLocation(p, k); } return u; } }; })();
  const lv = Math.floor(Math.log2(SZ)) + 1, tx = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, SZ, SZ); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const zb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, zb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, SZ, SZ);
  /* 足もとの影：空の光が体にさえぎられる、やわらかい影 */
  const e = document.createElement('canvas'); e.width = 128; e.height = 64; const x = e.getContext('2d'); for (const [rx, ry, k] of [[63, 31, .72], [40, 18, .80]]) { x.save(); x.translate(64, 32); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${(k * (1 - ss(0, 1, i / 8))).toFixed(3)})`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } const ks = tex(e);
  const A = { hito: [], last: 0, nodT: -9 };
  await Promise.all(HITO.map(async (h, no) => { const D = await yomu(h.n), J = D.J, [s, c] = J.g.ko, n = c * 4, dv = new DataView(D.b, D.o + s * 56, n * 14), f = new Float32Array(n * 10), I = new Uint16Array(c * 6);
    for (let i = 0; i < n; i++) { const o = i * 14, q = i * 10; for (let j = 0; j < 3; j++) { f[q + j] = dv.getInt16(o + j * 2, true) * .01; f[q + 3 + j] = dv.getInt8(o + 6 + j) / 127; f[q + 7 + j] = dv.getUint8(o + 10 + j) / 255; } f[q + 6] = dv.getInt8(o + 9); } for (let i = 0, q = 0; q < n; i += 6, q += 4) I.set([q, q + 1, q + 2, q, q + 2, q + 3], i);
    const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); [[3, 0], [3, 3], [1, 6], [3, 7]].forEach(([k, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 40, o * 4); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindVertexArray(null);
    const K = new Ko(J, J.hy < 9 ? .36 : .45), hi = (J.hy + 13) * K.u, ft = [sin(h.lo * RAD) * cos(h.la * RAD), sin(h.la * RAD), cos(h.lo * RAD) * cos(h.la * RAD)].map(v => v * h.d), mid = [ft[0], ft[1] + hi * .46, ft[2]], dm = hypot(...mid), F = mid.map(v => v / dm), rl = hypot(F[2], F[0]), R = [F[2] / rl, 0, -F[0] / rl], U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
    K.a = h.a; K.t = no * 2.7; K.yaw = atan2(-ft[0], -ft[2]) + h.muki * RAD; const half = hi * .66 / dm, a = atan(half) / RAD, lo = atan2(mid[0], mid[2]) / RAD, la = Math.asin(mid[1] / dm) / RAD, b = a / cos(la * RAD), kr = hi * .60, kd = kr * .62;
    const fr = hypot(ft[0], ft[2]), kla = r => atan2(ft[1], fr + r) / RAD, kw = atan(kr * .72 / fr) / RAD;
    A.hito[no] = Object.assign(h, { K, va, n: c * 6, hi, at: ft, B: new Float32Array([R[0], U[0], F[0], R[1], U[1], F[1], R[2], U[2], F[2]]), half, box: [lo - b, lo + b, la - a, la + a], kage: [h.lo - kw, h.lo + kw, kla(-kd), kla(kd)], ds: log(dm / .3) / 7.1954, c: tx(), dd: tx(), fb: gl.createFramebuffer(), y0: K.yaw, dm, atama: [h.lo, atan2(ft[1] + hi * 1.03, fr) / RAD] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, h.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, h.c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, h.dd, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, zb); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }));
  const H = A.hito; let M = H[0]; A.dare = h => { M = h; };
  /* 声をかけられたら、手をふる */
  A.unazuku = t => { A.nodT = t; wake(); };
  const key = (() => { const v = [-.62, .55, .2], l = hypot(...v); return v.map(q => q / l); })();
  function kaku(h) { const u = P.use(); gl.bindFramebuffer(gl.FRAMEBUFFER, h.fb); gl.viewport(0, 0, SZ, SZ); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4fv(u.M, h.K.M); gl.uniformMatrix3fv(u.B, false, h.B); gl.uniform3f(u.at, ...h.at); gl.uniform1f(u.hf, h.half); gl.uniform3f(u.key, ...key); gl.uniform1f(u.hi, h.hi); gl.bindVertexArray(h.va); gl.drawElements(gl.TRIANGLES, h.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST);
    for (const t of [h.c, h.dd]) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); } }
  A.draw = (C, t) => { const dt = cl(t - A.last, 0, .1), L = H.filter(h => seen(C, h.box)).sort((a, b) => b.d - a.d); A.last = t; if (!L.length) return; const fb = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT);
    for (const h of L) { const K = h.K; if (h === M) { const q = t - A.nodT; K.a = q < 2.2 ? 'tefuri' : h.a; } const g = sin(t * .37 + h.ds * 40), w = still ? 0 : ss(.25, .75, g) - ss(-.25, -.75, g); K.look = w * .5; K.nod = still ? 0 : .06 * sin(t * .5 + h.lo); if (!still || !h.zumi) { K.step(still ? .5 : dt, 0); kaku(h); h.zumi = 1; } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(...vp); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
    let u = PH.use(); gl.uniform1f(u.t, t); bind(0, ks, u.C); bind(1, ks, u.D); gl.uniform4f(u.fr, 0, 0, 1, 1); gl.uniform1f(u.sw, 0); gl.uniform1f(u.al, 1); for (const h of L) { gl.uniform1i(u.shd, 1); patch(u, C, h.kage); draw(G12); kage2(u); }
    u = PQ.use(); for (const h of L) { bind(0, h.c, u.C); bind(1, h.dd, u.D); gl.uniform1f(u.ds, h.ds); patch(u, C, h.box); draw(G12); } };
  A.koto = kotoba(); return A;
}
