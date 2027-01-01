/* © mitsulab. 影。木・灯籠・鳥居の形を、太陽の向きに地面へうつす。太陽は点でなく円なので、遠い枝の影ほど、ふちがぼける。
   画に出る影も、アカリの足もとの判定も、この同じ一枚を読む */
import { GL_BA } from './michi.js?v=0101s';
const N = 1024, HA = [-5, 1, 10]; // うつす範囲：左・手前・はば（m）
const DAN = [.7, 1.8, 4, 8, 14], HM = [.3, 1.2, 2.9, 6, 11, 18]; // 高さの段と、段の代表の高さ（m）
export const GL_KAGE = `
uniform sampler2D uG1,uG2;uniform vec4 uKu;/* 雲：時・あるか・ひと */
float kumo(vec2 p){if(uKu.y<.5)return 0.;float s=sin(6.2832*(uKu.x-(p.x*.8+p.y*.35)*.045)+.35*sin(p.y*1.3+p.x*.7))-.18;return smoothstep(-.12,.42,s)*.93;}
/* 地面の点の、日なたの割合（x）と、影をつくる物の高さ（y）と、動かない影だけの割合（z） */
vec3 kage(vec2 p){vec2 u=(p-vec2(${HA[0]}.,${HA[1]}.))/${HA[2]}.;vec4 a=textureLod(uG1,u,0.),b=textureLod(uG2,u,0.);float fu=smoothstep(.0,.03,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));a*=fu;b*=fu;
 float v=(1.-a.x)*(1.-a.y)*(1.-a.z)*(1.-a.w)*(1.-b.x)*(1.-b.y),w=dot(a,vec4(1))+b.x+b.y+1e-4,h=(dot(a,vec4(${HM.slice(0, 4).map(v => v.toFixed(1))}))+b.x*${HM[4].toFixed(1)}+b.y*${HM[5].toFixed(1)})/w,t=v*(1.-b.z)*(1.-kumo(p));return vec3(t,h,v);}`;
const VQ = `#version 300 es
out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(u*2.-1.,0.,1.);}`;
const VK = `#version 300 es
layout(location=0)in vec4 a;uniform vec3 uL;uniform float uSc,uHm[7];flat out int k;void main(){vec3 p=a.xyz*uSc;k=int(a.w+.5);float y=max(p.y,0.);vec2 q=p.xz-uL.xz/uL.y*y;q=(q-vec2(${HA[0]}.,${HA[1]}.))/${HA[2]}.;gl_Position=vec4(q*2.-1.,0.,1.);}`;
const FK = `#version 300 es
precision mediump float;flat in int k;layout(location=0)out vec4 A;layout(location=1)out vec4 B;void main(){A=vec4(k==0,k==1,k==2,k==3);B=vec4(k==4,k==5,k==6,0);}`;
const FB = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D uA,uB;uniform vec2 uD;/* 一段ぶんの向き（m あたり） */uniform float uR[7];layout(location=0)out vec4 A;layout(location=1)out vec4 B;
void main(){vec4 a=vec4(0),b=vec4(0);float w=0.;for(int i=-5;i<=5;i++){float x=float(i)/5.6,q=sqrt(1.-x*x);w+=q;
 a+=q*vec4(texture(uA,u+uD*x*uR[0]).x,texture(uA,u+uD*x*uR[1]).y,texture(uA,u+uD*x*uR[2]).z,texture(uA,u+uD*x*uR[3]).w);b+=q*vec4(texture(uB,u+uD*x*uR[4]).x,texture(uB,u+uD*x*uR[5]).y,texture(uB,u+uD*x*uR[6]).z,0.);}A=a/w;B=b/w;}`;
/* 立っている物に落ちる影：太陽から見た奥行き */
export const FUKA = { c: [0, .9, 4.6], r: 5.2, d: 70 };
const VD = `#version 300 es
layout(location=0)in vec4 a;uniform mat4 uM;uniform float uSc;void main(){gl_Position=uM*vec4(a.xyz*uSc,1.);}`;
const FD = `#version 300 es
precision mediump float;void main(){}`;
/* 足もと：こびっとの足の大きさで、ならして読む */
const FA = `#version 300 es
precision highp float;in vec2 u;uniform vec4 uAt;out vec4 o;${GL_KAGE}
void main(){vec2 p=uAt.xy+u*uAt.zw;vec3 s=kage(p)*2.;for(int i=0;i<6;i++){float a=float(i)*1.0472;s+=kage(p+vec2(cos(a),sin(a))*.045);}s/=8.;o=vec4(s.x,s.y/20.,s.z,1.);}`;
/* 式は、組み立てを頼むだけ頼んで、できるのを待つ間も止めない */
export const kumu = async (gl, L) => { const x = gl.getExtension('KHR_parallel_shader_compile'); while (x && L.some(k => !gl.getProgramParameter(k.p, x.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 6)); for (const k of L) if (!gl.getProgramParameter(k.p, gl.LINK_STATUS)) throw new Error((k.s || []).map(h => gl.getShaderInfoLog(h)).join() + gl.getProgramInfoLog(k.p)); return L; };
export const mk = (gl, v, f) => { const p = gl.createProgram(), s = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, x]) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); const U = {}; return { p, s, u: k => k in U ? U[k] : U[k] = gl.getUniformLocation(p, k) }; };
const tx = (gl, w, h, f = gl.RGBA8, l = gl.LINEAR) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, l], [gl.TEXTURE_MAG_FILTER, l], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const n1 = n => n - 1.001;
export class Kage {
  constructor(gl) { this.gl = gl; this.mada = true; this.M = new Float32Array(16); this.nul = gl.createVertexArray();
    const fb = L => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); L.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(L.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
    this.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); const s = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); for (let i = 0; i < 2; i++) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, N, N); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.RENDERBUFFER, r); } gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    this.T = [0, 1, 2].map(() => [0, 1].map(() => tx(gl, N, N))); this.F = this.T.map(fb); this.F1 = this.T[0].map(t => fb([t]));
    this.dt = tx(gl, 1536, 1536, gl.DEPTH_COMPONENT24, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); this.df = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.df); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.dt, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    this.mt = tx(gl, 64, 64); this.at = tx(gl, 128, 128); this.af = fb([this.at]); this.hv = gl.createVertexArray(); this.hb = gl.createBuffer(); gl.bindVertexArray(this.hv); gl.bindBuffer(gl.ARRAY_BUFFER, this.hb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); this.hn = 0; gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  /* 影の式と形。hayai：はじめの太陽の、焼いておいた読みとりで先に始めて、あとから そろえる */
  async junbi(url, iki = () => 0) { const gl = this.gl; for (const [n, v, f] of [['k', VK, FK], ['b', VQ, FB], ['d', VD, FD], ['a', VQ, FA]]) { this[n] = mk(gl, v, f); await kumu(gl, [this[n]]); await iki(); } await this.yomu(url); }
  async ashi0(url) { const b = await new Response((await (await (window.SOZAI?.[url] ?? fetch(url))).blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); this.kita = new DataView(b).getFloat64(0, true); this.A0 = new Uint8Array(b, 8); }
  /* 影の式がそろうまで：太陽の道（a〜b 時）を分けて焼いた影。いまの時刻をはさむ二枚と、その割合。はじめの時刻では使わない */
  yakikomi(a, b, t0, n) { this.Y = { a, b, t0, n, T: [], A: null }; }
  futatsu(t = this.toki) { const Y = this.Y; if (!Y || Math.abs(t - Y.t0) < .002) return null; const v = Math.min(n1(Y.n), Math.max(0, (t - Y.a) / (Y.b - Y.a) * (Y.n - 1))), i = v | 0; return [i, v - i]; }
  yoi(t) { const q = this.futatsu(t); return !q || !!(this.Y.A && this.Y.T[q[0]] && this.Y.T[q[0] + 1]); }
  yakiga(i, img) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); this.Y.T[i] = t; }
  katazuke() { if (this.Y) { this.Y.T.forEach(t => this.gl.deleteTexture(t)); this.Y = null; } }
  yomitoruY([m, r], x0, z0, w, n) { const o = new Uint8Array(n * n * 4), N = 64, A = this.Y.A, M = N * N, c = v => Math.min(N - 1.001, Math.max(0, v)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = c((x0 + (i + .5) / n * w + 1.95) / 3.9 * N - .5), z = c((z0 + (j + .5) / n * w - 1.7) / 3.9 * N - .5), a = x | 0, b = z | 0, f = x - a, g = z - b, p = b * N + a, q = (j * n + i) * 4; for (let k = 0; k < 3; k++) { const y = e => { const s = ((m + e) * 3 + k) * M + p; return (A[s] * (1 - f) + A[s + 1] * f) * (1 - g) + (A[s + N] * (1 - f) + A[s + N + 1] * f) * g; }; o[q + k] = y(0) * (1 - r) + y(1) * r + .5; } o[q + 3] = 255; } return o; }
  yomitoru0(x0, z0, w, n) { const y = this.futatsu(); if (y && this.Y.A) return this.yomitoruY(y, x0, z0, w, n); const o = new Uint8Array(n * n * 4), N = 128, A = this.A0, c = v => Math.min(N - 1.001, Math.max(0, v)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = c((x0 + (i + .5) / n * w + 1.95) / 3.9 * N - .5), z = c((z0 + (j + .5) / n * w - 1.7) / 3.9 * N - .5), a = x | 0, b = z | 0, f = x - a, g = z - b, p = (b * N + a) * 3, q = (j * n + i) * 4; for (let k = 0; k < 3; k++) o[q + k] = (A[p + k] * (1 - f) + A[p + 3 + k] * f) * (1 - g) + (A[p + N * 3 + k] * (1 - f) + A[p + N * 3 + 3 + k] * f) * g + .5; o[q + 3] = 255; } return o; }
  async yomu(url) { let b = await (await (window.SOZAI?.[url] ?? fetch(url))).arrayBuffer(); const m = new Uint8Array(b, 0, 2); if (m[0] === 31 && m[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const n = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), F = new Uint32Array(b, 4 + n, h.f * 3), V = new Int16Array(b, 4 + n + h.f * 12, h.v * 3), A = new Int16Array(h.f * 12); this.kita = h.kita;
    for (let i = 0; i < h.f; i++) { let y = 0; for (let j = 0; j < 3; j++) { const v = F[i * 3 + j] * 3, o = i * 12 + j * 4; A[o] = V[v]; A[o + 1] = V[v + 1]; A[o + 2] = V[v + 2]; y += V[v + 1] / 3000; } let k = DAN.findIndex(d => y < d); if (k < 0) k = 5; for (let j = 0; j < 3; j++) A[i * 12 + j * 4 + 3] = k; }
    const gl = this.gl, bu = gl.createBuffer(); this.v = gl.createVertexArray(); gl.bindVertexArray(this.v); gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 0, 0); gl.bindVertexArray(null); this.n = h.f * 3; }
  /* 歩く人の形（三角形の列。x,y,z,6） */
  hito(A) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.hb); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW); this.hn = A.length / 4; }
  utsusu(L) { this.L = L; if (this.mada) return; this.jimen(L); this.fukasa(L); }
  jimen(L) { const gl = this.gl, { k, b } = this; gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(k.p); gl.uniform3fv(k.u('uL'), L); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1f(k.u('uSc'), .001); gl.bindVertexArray(this.v); gl.drawArrays(gl.TRIANGLES, 0, this.n); if (this.hn) { gl.uniform1f(k.u('uSc'), 1); gl.bindVertexArray(this.hv); gl.drawArrays(gl.TRIANGLES, 0, this.hn); } gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms); for (let i = 0; i < 2; i++) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.F1[i]); gl.blitFramebuffer(0, 0, N, N, 0, 0, N, N, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    const h = Math.hypot(L[0], L[2]) || 1, d = [L[0] / h, L[2] / h]; gl.useProgram(b.p); gl.bindVertexArray(this.nul); gl.uniform1i(b.u('uA'), 5); gl.uniform1i(b.u('uB'), 6);
    [[0, 1, d, 1 / L[1]], [1, 2, [-d[1], d[0]], 1]].forEach(([i, o, v, e]) => { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.T[i][0]); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.T[i][1]); gl.bindFramebuffer(gl.FRAMEBUFFER, this.F[o]); gl.uniform2f(b.u('uD'), v[0] / HA[2], v[1] / HA[2]); gl.uniform1fv(b.u('uR[0]'), [...HM, .8].map(m => m / L[1] * .00465 * e + .006)); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  fukasa(L) { const gl = this.gl, { c, r, d } = FUKA, D = this.d, n = Math.hypot(L[0], L[2]) || 1, X = [L[2] / n, 0, -L[0] / n], Y = [L[1] * X[2] - 0, L[2] * X[0] - L[0] * X[2], -L[1] * X[0]], dot = a => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
    const M = this.M = new Float32Array([X[0] / r, Y[0] / r, -L[0] / d, 0, X[1] / r, Y[1] / r, -L[1] / d, 0, X[2] / r, Y[2] / r, -L[2] / d, 0, -dot(X) / r, -dot(Y) / r, dot(L) / d, 1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.df); gl.viewport(0, 0, 1536, 1536); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(D.p); gl.uniformMatrix4fv(D.u('uM'), false, M); gl.uniform1f(D.u('uSc'), .001); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); gl.bindVertexArray(this.v); gl.drawArrays(gl.TRIANGLES, 0, this.n); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  watasu(p, ku) { const gl = this.gl; gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.T[2][0]); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.T[2][1]); gl.uniform1i(p.u('uG1'), 5); gl.uniform1i(p.u('uG2'), 6); gl.uniform4fv(p.u('uKu'), ku); }
  /* 立っている所から、影だけをつたって、どこまで行けるか。64×64 の升で、道のりを数えて、光の広がりに使う。遠い所の道のり（m）を返す（とどかなければ -1） */
  tsunagari(x, z, ku, TATSU, sakai, saki) { const N = 64, w = 3.9, X = -1.95, Z = 1.7, o = this.yomitoru(X, Z, w, N, ku), D = new Int32Array(N * N).fill(1e9), ok = new Uint8Array(N * N), at = (i, j) => [X + (i + .5) * w / N, Z + (j + .5) * w / N];
    for (let c = 0; c < N * N; c++) { const [a, b] = at(c % N, c / N | 0); ok[c] = o[c * 4] / 255 < sakai && Math.abs(a) < Math.min(1.93, .64 * (.3 + .963 * b)) && b < 5.45 && !TATSU.some(([p, q, r]) => Math.hypot(a - p, b - q) < r + .07) ? 1 : 0; }
    let s = -1, e = .3; for (let c = 0; c < N * N; c++) if (ok[c]) { const [a, b] = at(c % N, c / N | 0), d = Math.hypot(a - x, b - z); if (d < e) { e = d; s = c; } }
    const Q = [[]]; if (s >= 0) { D[s] = 0; Q[0].push(s); } for (let q = 0; q < Q.length; q++) for (const c of Q[q] || []) { if (D[c] < q) continue; const i = c % N, j = c / N | 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = i + u, b = j + v, n = b * N + a; if (!u && !v || a < 0 || b < 0 || a >= N || b >= N || !ok[n]) continue; const d = q + (u && v ? 7 : 5); if (d < D[n]) { D[n] = d; (Q[d] ||= []).push(n); } } }
    const g = new Uint8Array(N * N * 4), m = w / N / 5; let r = -1, tooi = 0, tc = -1; for (let c = 0; c < N * N; c++) if (D[c] < 1e9) { const d = D[c] * m, [a, b] = at(c % N, c / N | 0); g[c * 4] = Math.min(255, d / 8 * 255); g[c * 4 + 1] = 255; tooi = Math.max(tooi, d); if (Math.abs(a - saki[0]) < .43 && b > saki[1] - .14 && (r < 0 || d < r)) { r = d; tc = c; } }
    for (let k = 0; k < 2; k++) { const f = g.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) for (let e = 0; e < 2; e++) { let s = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) s += f[((j + v) * N + i + u) * 4 + e]; g[(j * N + i) * 4 + e] = s / 9; } } // 升の角を、なめらかに
    const gl = this.gl; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, this.mt); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, g); this.D = D; this.tc = tc; return { r, tooi }; }
  /* さっき数えた升の中で、(x,z) にいちばん近い、歩いて行ける所までの道。d は、押した所までの残り（m） */
  michi(x, z, tori, yoko = 1) { const N = 64, w = 3.9, D = this.D, at = c => [-1.95 + (c % N + .5) * w / N, 1.7 + ((c / N | 0) + .5) * w / N]; let c = -1, d = 1e9; if (tori && this.tc >= 0) { c = this.tc; [x, z] = at(c); } else for (let k = 0; k < N * N; k++) if (D[k] < 1e9) { const [a, b] = at(k), e = Math.hypot((a - x) * yoko, b - z), f = e < .12 ? e : e + D[k] * w / N / 5 * .18; if (f < d) { d = f; c = k; } } if (c >= 0) { const [a, b] = at(c); d = Math.hypot(a - x, b - z); } if (c < 0) return { P: [], d: 9 };
    const P = [at(c)]; while (D[c] > 0) { let e = c; const i = c % N, j = c / N | 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (i + u >= 0 && i + u < N && j + v >= 0 && j + v < N && D[c + v * N + u] < D[e]) e = c + v * N + u; if (e === c) break; c = e; P.push(at(c)); } P.reverse(); return { P: P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + p[0] + P[i + 1][0]) / 3, (P[i - 1][1] + p[1] + P[i + 1][1]) / 3] : p), d }; }
  /* 足もとを読む。x0,z0 から はば w の、n×n 点。[日なたの割合, 高さ/20, 動かない影だけ, 1]×n×n（0〜255） */
  yomitoru(x0, z0, w, n, ku) { if (this.mada) return this.yomitoru0(x0, z0, w, n); const gl = this.gl, a = this.a, o = new Uint8Array(n * n * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.af); gl.viewport(0, 0, n, n); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.useProgram(a.p); this.watasu(a, ku); gl.uniform4f(a.u('uAt'), x0, z0, w, w); gl.bindVertexArray(this.nul); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return o; }
}
