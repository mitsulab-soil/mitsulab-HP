/* © mitsulab. 計算する地球：地球の描き方
   公開中の「世界を聴く。」の地球（js/keisan-earth.js）と同じ式・同じ色。六角形の線と面、岸の線、経緯線、升から升への道筋、内側の殻。
   値の入れ方だけを、このアプリのはたらき（光・風など）に合わせている。 */
import { koushi } from './keisan.js';
export const SRGB = `vec4 srgb(vec3 v){ return vec4(mix(pow(max(v, 0.), vec3(.41666)) * 1.055 - .055, v * 12.92, vec3(lessThanEqual(v, vec3(.0031308)))), 1.); }`;
const LAND = `uniform sampler2D sdf; vec2 ll(vec3 n){ return vec2(atan(n.x, n.z) / 6.2831853 + .5, .5 - asin(clamp(n.y, -1., 1.)) / 3.14159265); } float dist(vec3 n){ return (textureLod(sdf, ll(n), 0.).r - .502) * .15; }`;

export function chikyu(K, C) {
  const { gl, prog, use, f1, f2, f3, m3, bind, texture, vbo, CAM } = K, N = C.n, { near, ring } = C, TW = 128, TH = Math.ceil(N / TW);
  // 体：光は曲げず、少しだけ暗くして透かす。岸・経緯線・昼夜の境
  const ballP = prog(`out vec3 w; ${CAM} uniform vec3 gc; uniform float gr; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec3 f = normalize(gc - eye), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f); float D = length(gc - eye), k = gr / sqrt(1. - gr * gr / D / D) * 1.004; w = gc + (r * q.x + u * q.y) * k; gl_Position = proj(w); }`, `
in vec3 w; out vec4 o; ${LAND} ${SRGB} uniform mat3 M; uniform vec3 gc, eye, noon; uniform float gr, dusk, front, hik, aka;
float net(vec3 l, float k){ vec2 g = vec2(atan(l.x, l.z), asin(clamp(l.y, -1., 1.))) * 57.29578 / 15., f = max(fwidth(g), vec2(1e-4)), d = abs(fract(g + .5) - .5) / f; if (f.x > .5) d.x = 9.; return 1. - smoothstep(.2, k, min(d.x, d.y)); }
void main(){
 vec3 rd = normalize(w - eye), oc = gc - eye; float b = dot(rd, oc), h = b * b - dot(oc, oc) + gr * gr; vec3 n = normalize(eye + rd * (b - sqrt(max(h, 0.))) - gc), l = n * M; float ci = max(0., -dot(rd, n)), d = dist(l), px = clamp(fwidth(acos(clamp(l.y, -1., 1.))) + fwidth(dot(rd, n)) * .35, .0008, .02);
 vec3 bl = normalize(n * gr + rd * (2. * gr * ci)) * M; float bd = dist(bl), wd = clamp(fwidth(d), .0009, .012), sz = dot(l, noon), a0 = acos(clamp(sz, -1., 1.)), g0 = smoothstep(front + .03, front - .03, a0), got = mix(1. - g0, g0, hik), day = smoothstep(-.10, .16, sz) * got;
 vec3 cy = vec3(.20, .78, .86), c = cy * .20 * (1. - smoothstep(.2, 1.5, abs(bd) / clamp(fwidth(bd), .0009, .02)));
 c += mix(cy, vec3(1., .90, .70), day) * ((1. - smoothstep(.35, 1.35, abs(d) / wd)) * .80 * smoothstep(.0, .25, ci) + exp(-abs(d) * 230.) * .055) + cy * .070 * net(l, 1.3);
 vec3 na = normalize(cross(noon, vec3(0., 1., 0.))); c += cy * .26 * got * (1. - smoothstep(.0, .008 + px, abs(sz))) * step(.5, fract(atan(dot(l, na), dot(l, cross(noon, na))) * 14.3239));
 c += cy * exp(-ci * 24.) * .26; float body = mix(.26, .52, smoothstep(0., .6, ci));
 o = vec4(srgb(c).rgb * dusk, body * dusk) * smoothstep(0., .03, ci) * step(0., h) * aka; }`);
  // 六角形
  const hexP = prog(`layout(location=0) in vec3 position; layout(location=1) in vec3 cen; layout(location=2) in vec2 at; ${CAM} ${LAND} uniform sampler2D val, val2; uniform mat3 M; uniform vec3 gc, pick; uniform float gr, picks; out float E, land, face, day, sel; out vec4 u, u2;
void main(){ int i = int(at.y + .5); u = texelFetch(val, ivec2(i % ${TW}, i / ${TW}), 0); u2 = texelFetch(val2, ivec2(i % ${TW}, i / ${TW}), 0); land = smoothstep(-.004, .008, dist(cen)); E = at.x; day = u.w; sel = mix(.26 * step(.9988, dot(cen, pick)), 1., step(.99990, dot(cen, pick))) * picks;
 vec3 p = mix(cen, position, .92) * gr * (1.005 + .006 * land + .125 * clamp(abs(u.x) + abs(u.y), 0., 1.1) + .05 * sel), w = gc + M * p; face = dot(M * cen, normalize(eye - w)); gl_Position = proj(w); }`, `
in float E, land, face, day, sel; in vec4 u, u2; out vec4 o; ${SRGB} uniform vec3 tint0, tint1; uniform float dusk, aka;
void main(){ float w = max(fwidth(E) * 1.2, .07), line = smoothstep(1. - w, 1. - w * .4, E), pr = min(1.6, u.z * .62);
 vec3 calm = mix(vec3(.10, .62, .78), vec3(1., .84, .56), day * .85), wide = vec3(.26, .78, .88); float front = face > 0. ? smoothstep(.0, .22, face) : .30 * smoothstep(.0, .4, -face);
 vec3 c = calm * land * (.07 + .075 * pr + (.35 + .10 * pr) * line) * (.75 + .35 * day) + wide * (1. - land) * ((.04 + .17 * pr) * line + .030 * pr);
 vec2 v = min(pow(abs(u.xy) * 1.75, vec2(1.7)), vec2(1.5)); c += (tint0 * v.x + tint1 * v.y) * (.34 + 1.10 * line) + vec3(1., .96, .86) * min(v.x, v.y) * line * 1.4;
 c += vec3(.60, .82, 1.) * u2.x * (.085 + .15 * line) + vec3(.80, .92, 1.) * u2.y * (.065 + .13 * line) + (u2.z > 0. ? vec3(1., .58, .24) : vec3(.40, .74, 1.)) * abs(u2.z) * (.10 + .20 * line);   // 水・潮・寒暖の値（何も足していないときは 0）
 c += vec3(1., .93, .74) * sel * (.55 + .9 * line); vec3 s = srgb(c).rgb;
 o = vec4(s * mix(s, vec3(1.), .28) * front * dusk, clamp((v.x + v.y) * .30 + sel * .5, 0., .7) * front * dusk) * aka; }`);
  const hexV = gl.createVertexArray(); let hexN;
  { const pos = [], cen = [], at = [], ix = []; for (let i = 0; i < N; i++) { const c = [C.P[i * 3], C.P[i * 3 + 1], C.P[i * 3 + 2]], q = ring[i], o = at.length / 2; pos.push(...c); cen.push(...c); at.push(0, i); q.forEach((p, k) => { pos.push(...p); cen.push(...c); at.push(1, i); ix.push(o, o + 1 + k, o + 1 + (k + 1) % q.length); }); }
    gl.bindVertexArray(hexV); vbo(new Float32Array(pos), 0, 3); vbo(new Float32Array(cen), 1, 3); vbo(new Float32Array(at), 2, 2); const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); hexN = ix.length; }
  const val = new Float32Array(TW * TH * 4), valT = texture({ min: gl.NEAREST, mag: gl.NEAREST }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TW, TH, 0, gl.RGBA, gl.FLOAT, val);
  const val2 = new Float32Array(TW * TH * 4), val2T = texture({ min: gl.NEAREST, mag: gl.NEAREST }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TW, TH, 0, gl.RGBA, gl.FLOAT, val2);
  // 値が渡る道筋：いま立っている升から、となりへとなりへ。六角の格子に沿ってまっすぐ
  const wireP = prog(`layout(location=0) in vec3 position; layout(location=1) in float way; ${CAM} uniform mat3 M; uniform vec3 gc; uniform float gr; out float q, f; void main(){ q = way; vec3 w = gc + M * position * gr; f = dot(M * normalize(position), normalize(eye - w)); gl_Position = proj(w); }`, `
in float q, f; out vec4 o; uniform vec3 tint0; uniform float dusk, aka, hit[4]; void main(){ float a = .13 * exp(-q * .6); for (int i = 0; i < 4; i++) { float d = q - hit[i]; a += step(0., d) * exp(-d * 9.) * exp(-q * .5) * 1.05; }
 o = vec4(tint0 * a * (f > 0. ? smoothstep(0., .2, f) : .32) * dusk * aka, 0.); }`);
  const wireV = gl.createVertexArray(); let wireN = 0, wireB;
  const xyz = i => [C.P[i * 3], C.P[i * 3 + 1], C.P[i * 3 + 2]], seek = p => { let b = -2, k = 0; for (let i = 0; i < N; i++) { const d = C.P[i * 3] * p[0] + C.P[i * 3 + 1] * p[1] + C.P[i * 3 + 2] * p[2]; if (d > b) { b = d; k = i; } } return k; };
  const turn = (x, y, w) => (y[0] - x[0]) * (w[0] - y[0]) + (y[1] - x[1]) * (w[1] - y[1]) + (y[2] - x[2]) * (w[2] - y[2]), goals = Array.from({ length: 150 }, (_, e) => { const y = 1 - 2 * (e + .5) / 150, r = Math.sqrt(1 - y * y), a = e * 2.399963; return seek([r * Math.cos(a), y, r * Math.sin(a)]); });
  let pick = [0, 0, 1];
  function lay(s) { pick = xyz(s); const pos = [], way = [], from = new Int32Array(N).fill(-1), step = new Uint16Array(N), order = [s]; from[s] = s;
    for (let h = 0; h < order.length; h++) { const i = order[h]; for (let j = 0; j < 6; j++) { const a = near[i * 6 + j]; if (from[a] < 0) { from[a] = i; step[a] = step[i] + 1; order.push(a); } else if (step[a] === step[i] + 1 && from[a] !== i && from[i] !== i) { const q = from[a], z = xyz(a); if (turn(xyz(from[i]), xyz(i), z) > turn(xyz(from[q]), xyz(q), z) + 1e-6) from[a] = i; } } }
    const used = new Uint8Array(N), H = 1.004; for (let i of goals) { if (step[i] > 62) continue; while (i !== s && !used[i]) { used[i] = 1; const b = from[i], u = xyz(i), v = xyz(b); pos.push(u[0] * H, u[1] * H, u[2] * H, v[0] * H, v[1] * H, v[2] * H); way.push(step[i] * .0365, step[b] * .0365); i = b; } }
    gl.bindVertexArray(wireV); wireB?.forEach(b => gl.deleteBuffer(b)); wireB = [vbo(new Float32Array(pos), 0, 3), vbo(new Float32Array(way), 1, 1)]; wireN = way.length; }

  // となりへ広がる波（波動方程式の差分）
  const mk = () => new Float32Array(N); let u0 = [mk(), mk()], u1 = [mk(), mk()], u2 = [mk(), mk()];
  const strike = (p, k, amp = 1) => { for (let i = 0; i < N; i++) { const d = C.P[i * 3] * p[0] + C.P[i * 3 + 1] * p[1] + C.P[i * 3 + 2] * p[2]; if (d > .9) { const a = Math.acos(Math.min(1, d)), v = .62 * amp * Math.exp(-a * a * 260); u1[k][i] += v; u0[k][i] += v; } } };
  const mean = (b, j) => (b[near[j]] + b[near[j + 1]] + b[near[j + 2]] + b[near[j + 3]] + b[near[j + 4]] + b[near[j + 5]]) / 6;
  // 内側の殻：外の値を重みつきでまとめる。642 → 162 → 42 → 12 → 1
  const LV = [8, 4, 2, 1], rad = [.80, .58, .37, .17], L = LV.map(koushi), off = []; let total = 0; for (const l of L) { off.push(total); total += l.n; } const CORE = total++;
  const act = new Float32Array(total * 4), actT = texture({ min: gl.NEAREST, mag: gl.NEAREST }), now = new Float32Array(total * 2);
  const nearest = (Q, x, y, z, k) => { const o = []; for (let i = 0; i < Q.n; i++) o.push([Q.P[i * 3] * x + Q.P[i * 3 + 1] * y + Q.P[i * 3 + 2] * z, i]); return o.sort((a, b) => b[0] - a[0]).slice(0, k); };
  const home = new Uint16Array(N), count = new Float32Array(L[0].n); for (let i = 0; i < N; i++) { const x = C.P[i * 3], y = C.P[i * 3 + 1], z = C.P[i * 3 + 2], Q = L[0], q = j => Q.P[j * 3] * x + Q.P[j * 3 + 1] * y + Q.P[j * 3 + 2] * z; let k = i ? home[i - 1] : 0, b = q(k); for (let go = 1; go;) { go = 0; const c = k * 6; for (let j = 0; j < 6; j++) { const a = Q.near[c + j], d = q(a); if (d > b) { b = d; k = a; go = 1; } } } home[i] = k; count[k]++; }
  const links = []; for (let k = 0; k < 3; k++) for (let i = 0; i < L[k].n; i++) { const q = nearest(L[k + 1], L[k].P[i * 3], L[k].P[i * 3 + 1], L[k].P[i * 3 + 2], 3), s = q.reduce((a, b) => a + Math.max(0, b[0] - .3), 0); for (const [d, j] of q) if (d > .3) links.push([off[k] + i, off[k + 1] + j, (d - .3) / s, k]); } for (let i = 0; i < 12; i++) links.push([off[3] + i, CORE, 1 / 3, 3]);
  const where = i => { if (i === CORE) return [0, 0, 0]; let k = 3; while (off[k] > i) k--; const j = i - off[k], r = rad[k]; return [L[k].P[j * 3] * r, L[k].P[j * 3 + 1] * r, L[k].P[j * 3 + 2] * r]; };
  const inP = prog(`precision highp float; layout(location=0) in vec3 position; layout(location=1) in vec3 way; ${CAM} uniform mat3 M; uniform vec3 gc; uniform float gr; uniform sampler2D act; out vec3 q; out vec4 a; out float r; void main(){ q = way; a = texelFetch(act, ivec2(int(way.x + .5), 0), 0); r = fract(sin(way.x * 12.9898) * 43758.5453); gl_Position = proj(gc + M * position * gr); }`, `
in vec3 q; in vec4 a; in float r; out vec4 o; uniform vec3 tint0, tint1; uniform float t, dusk, aka; void main(){ float hex = step(9.5, q.z), k = q.z - hex * 10.; vec3 rest = mix(vec3(.14, .56, .74), vec3(.92, .72, .44), k / 3.), glow = tint0 * a.x + tint1 * a.y;
 float f = fract(q.y - t * 1.5 - r), sig = exp(-(1. - f) * 7.); vec3 c = mix(rest * (.010 + .010 * k) + glow * (.05 + .75 * sig), rest * (.075 + .055 * k) + glow * (.55 + .16 * k), hex); o = vec4(c * .13 * dusk * aka, 0.); }`);
  const inV = gl.createVertexArray(); let inN;
  { const pos = [], way = [], add = (p, q, i, k) => { pos.push(...p, ...q); way.push(i, 0, k, i, 1, k); }; for (const [a, b, , k] of links) add(where(a), where(b), a, k);
    L.forEach((l, k) => { const r = rad[k]; for (let i = 0; i < l.n; i++) { const c = [l.P[i * 3], l.P[i * 3 + 1], l.P[i * 3 + 2]], z = l.ring[i].map(p => p.map((x, j) => (c[j] + (x - c[j]) * .90) * r)); z.forEach((p, j) => add(p, z[(j + 1) % z.length], off[k] + i, k + 10)); } });
    gl.bindVertexArray(inV); vbo(new Float32Array(pos), 0, 3); vbo(new Float32Array(way), 1, 3); inN = way.length / 3; }

  /* 一歩：波を進め、内側へまとめる。z（明るさのもと）と w（昼らしさ）は、はたらきの側が入れる */
  function step() {
    for (let k = 0; k < 2; k++) { const a = u0[k], b = u1[k], c = u2[k]; for (let i = 0, j = 0; i < N; i++, j += 6) { const x = b[i] + (b[i] - a[i]) * .972 + .94 * (mean(b, j) - b[i]); c[i] = x; val[i * 4 + k] = x * 2.1; } u0[k] = b; u1[k] = c; u2[k] = a; }
  }
  function gather() {
    now.fill(0); for (let i = 0; i < N; i++) { const h = home[i] * 2, x = val[i * 4], y = val[i * 4 + 1]; now[h] += x * x; now[h + 1] += y * y; } for (let i = 0; i < L[0].n; i++) { now[i * 2] = Math.min(1.1, Math.sqrt(now[i * 2] / count[i]) * 1.9); now[i * 2 + 1] = Math.min(1.1, Math.sqrt(now[i * 2 + 1] / count[i]) * 1.9); }
    for (const [a, b, w] of links) { now[b * 2] += act[a * 4] * w * .85; now[b * 2 + 1] += act[a * 4 + 1] * w * .85; }
    for (let i = 0; i < total; i++) for (let k = 0; k < 2; k++) { const x = Math.min(1.3, now[i * 2 + k]), y = act[i * 4 + k]; act[i * 4 + k] = y + (x - y) * (x > y ? .55 : .16); }
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindTexture(gl.TEXTURE_2D, actT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, total, 1, 0, gl.RGBA, gl.FLOAT, act); }
  const oku = (t, v) => { gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, TH, gl.RGBA, gl.FLOAT, v); }, upload = () => oku(valT, val), upload2 = () => oku(val2T, val2);
  gather();
  const hits = new Float32Array(4).fill(-9);
  /* 描く：画面の色のまま重ねる（公開中の版と同じ重ね方） */
  function draw(o, camU) {
    const com = p => { use(p); camU(); m3('M', o.M); f3('gc', o.c); f1('gr', o.r); f1('dusk', o.dusk); f1('aka', o.aka ?? 1); };
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    com(ballP); bind('sdf', 0, o.sdf); f3('noon', o.noon); f1('front', o.front); f1('hik', o.ura); gl.bindVertexArray(o.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    com(hexP); bind('sdf', 0, o.sdf); bind('val', 1, valT); bind('val2', 2, val2T); f3('pick', pick); f1('picks', o.pick); f3('tint0', o.tint[0]); f3('tint1', o.tint[1]); gl.bindVertexArray(hexV); gl.drawElements(gl.TRIANGLES, hexN, gl.UNSIGNED_INT, 0);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    com(wireP); f3('tint0', o.tint[2] || o.tint[1]); gl.uniform1fv(K.uni('hit'), hits); gl.bindVertexArray(wireV); gl.drawArrays(gl.LINES, 0, wireN);
    com(inP); bind('act', 1, actT); f1('t', o.t); f3('tint0', o.tint[0]); f3('tint1', o.tint[1]); gl.bindVertexArray(inV); gl.drawArrays(gl.LINES, 0, inN);
  }
  return { N, val, val2, xyz, seek, lay, strike, step, gather, upload, upload2, draw, hits, act, CORE, L };
}
