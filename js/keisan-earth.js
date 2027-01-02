/* © mitsulab. 計算する地球（2026-12-23 本人「脳も地球も計算機です」「ニューラルネットワークを拡張したイメージ」「量子コンピュータのエッセンスも」）
   考え方（本人）：脳と地球の複雑系に対する超知能の理解を、情報負荷を落として人間の環世界へ翻訳し、人間が理解できる世界を広げる。
   形も光も、すべて動いている計算の値から描く。点は使わず、六角形の線と面だけで見せる（同日 本人「ドットでなく、前の六角形のビジュアルの方がいい」）。
   ・表面の六角形（正二十面体を割ったもの。12 だけ五角形）…波：となりの値から次の値を求める（波動方程式の差分）。波が来た六角形は持ち上がり、線が光る
   ・六角形の線と面の明るさ …量子ウォーク：複素数の振幅をとなりへ広げる計算。明るさ＝見つかる確からしさ（半秒ほどの平均）。observe() で一つの六角形に決まる
   ・まっすぐな線 …値が、二つの土地から六角形を渡っていく道筋
   ・内側の殻 …外の値を重みつきで足してまとめる。内へ行くほど六角形は大きく、数は減り、中心の十二面体に届く
   ・昼と夜 …いまの時刻から求めた太陽の位置 */
export function cells(T, f) {
  const base = new T.IcosahedronGeometry(1, 0).attributes.position, key = new Map(), P = [], tri = [], v = new T.Vector3();
  const add = p => { const k = Math.round(p.x * 1e4) + ',' + Math.round(p.y * 1e4) + ',' + Math.round(p.z * 1e4); let i = key.get(k); if (i === undefined) { key.set(k, i = P.length / 3); P.push(p.x, p.y, p.z); } return i; };
  for (let q = 0; q < base.count; q += 3) { const [a, b, c] = [0, 1, 2].map(i => new T.Vector3().fromBufferAttribute(base, q + i).normalize()), row = [];
    for (let i = 0; i <= f; i++) { row.push([]); for (let j = 0; j <= f - i; j++) row[i].push(add(v.set(0, 0, 0).addScaledVector(a, f - i - j).addScaledVector(b, i).addScaledVector(c, j).normalize())); }
    for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) { tri.push([row[i][j], row[i + 1][j], row[i][j + 1]]); if (j < f - i - 1) tri.push([row[i + 1][j], row[i + 1][j + 1], row[i][j + 1]]); } }
  return { n: P.length / 3, P, tri };
}
function tiles({ n, P, tri }) {
  const next = Array.from({ length: n }, () => new Map()), mid = tri.map(t => { const m = [0, 0, 0]; for (const i of t) for (let k = 0; k < 3; k++) m[k] += P[i * 3 + k]; const s = 1 / Math.hypot(...m); return m.map(x => x * s); });
  tri.forEach((t, k) => { for (let i = 0; i < 3; i++) next[t[i]].set(t[(i + 1) % 3], [k, t[(i + 2) % 3]]); });
  const near = new Uint16Array(n * 6), ring = next.map((m, i) => { const out = []; let a = m.keys().next().value, s = a; do { const [k, b] = m.get(a); out.push(mid[k]); near[i * 6 + out.length - 1] = a; a = b; } while (a !== s && out.length < 6); if (out.length < 6) near[i * 6 + 5] = i; /* 五角形の六つめは自分＝行き来の重みがつり合い、和が保たれる */ return out; });
  return { near, ring };
}
const SRGB = '\n#include <colorspace_fragment>\n';

export async function computeEarth(T, { matsu = () => {}, f = 32, R = 1.98, sdf: url, colors, open = 1 }) {
  const root = new T.Group(), tint = colors.slice(0, 2).map(c => new T.Color(c)), sdf = new T.TextureLoader().load(url); sdf.wrapS = T.RepeatWrapping; sdf.minFilter = T.LinearFilter; sdf.generateMipmaps = false;
  const G = { sdf: { value: sdf }, toLocal: { value: new T.Matrix3() }, gc: { value: new T.Vector3() }, gr: { value: R }, dusk: { value: 0 }, lamp: { value: 0 }, inn: { value: 0 }, grow: { value: open }, pick: { value: new T.Vector4(0, 0, 0, 9) }, site: { value: [new T.Vector3(0, 0, 1), new T.Vector3(0, 0, 1)] }, tint: { value: tint }, t: { value: 0 }, noon: { value: new T.Vector3(0, 0, 1) }, wave: { value: 1 } };
  const PRE = { transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

  // 体：光は曲げず、少しだけ暗くして透かす。岸・経緯線・昼夜の境・波が届く先
  const ball = new T.Mesh(new T.SphereGeometry(R, 128, 80), new T.ShaderMaterial({ uniforms: G, ...PRE, side: T.DoubleSide, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `
precision highp float; varying vec3 w; uniform sampler2D sdf; uniform mat3 toLocal; uniform vec3 gc, site[2], tint[2], noon; uniform float t, gr, dusk, inn, wave; const float PI = 3.14159265;
vec2 ll(vec3 n){ return vec2(atan(n.x, n.z) / 6.2831853 + .5, .5 + asin(clamp(n.y, -1., 1.)) / PI); }
float dist(vec3 n){ return (textureLod(sdf, ll(n), 0.).r - .502) * .15; }   // 岸までの角度（陸が正）
float net(vec3 l, float k){ vec2 g = vec2(atan(l.x, l.z), asin(clamp(l.y, -1., 1.))) * 57.29578 / 15., f = max(fwidth(g), vec2(1e-4)), d = abs(fract(g + .5) - .5) / f; if (f.x > .5) d.x = 9.; return 1. - smoothstep(.2, k, min(d.x, d.y)); }
void main(){
 bool in1 = length(cameraPosition - gc) < gr; if (!gl_FrontFacing && !in1) discard; vec3 rd = normalize(w - cameraPosition), n = normalize(w - gc), l = toLocal * n; float ci = in1 ? .8 : max(0., -dot(rd, n)), d = dist(l), px = clamp(fwidth(acos(clamp(l.y, -1., 1.))) + fwidth(dot(rd, n)) * .35, .0008, .02);
 vec3 bl = toLocal * normalize(n * gr + rd * (2. * gr * ci)); float bd = in1 ? 1. : dist(bl), wd = clamp(fwidth(d), .0009, .012), day = smoothstep(-.10, .16, dot(l, noon));
 vec3 cy = vec3(.20, .78, .86), c = in1 ? vec3(0.) : cy * .20 * (1. - smoothstep(.2, 1.5, abs(bd) / clamp(fwidth(bd), .0009, .02)));
 c += mix(cy, vec3(1., .90, .70), day) * ((1. - smoothstep(.35, 1.35, abs(d) / wd)) * .80 * smoothstep(.0, .25, ci) + exp(-abs(d) * 230.) * .055) + cy * .070 * net(l, 1.3);
 vec3 na = normalize(cross(noon, vec3(0., 1., 0.))); c += cy * .26 * (1. - smoothstep(.0, .008 + px, abs(dot(l, noon)))) * step(.5, fract(atan(dot(l, na), dot(l, cross(noon, na))) * 14.3239));
 for (int i = 0; i < 2; i++) { vec3 s = site[i]; float a = acos(clamp(dot(l, s), -1., 1.)); vec3 sx = normalize(cross(vec3(0., 1., 0.), s)), sy = cross(s, sx); float az = atan(dot(l, sy), dot(l, sx)), o = 0.;
  for (int j = 1; j < 4; j++) o += (1. - smoothstep(.0006, .0016 + px, abs(a - float(j) * .56))) * step(.42, fract(az * 9.5493 * float(j))) * (.60 - .15 * float(j));
  c += tint[i] * wave * (o * .8 + (1. - smoothstep(.0008, .0026 + px, abs(a - .046))) + .24 * exp(-a * a * 700.)); }
 c += cy * exp(-ci * 24.) * .26; float body = mix(.26, .52, smoothstep(0., .6, ci));
 gl_FragColor = vec4(c, 1.);${SRGB} gl_FragColor = vec4(gl_FragColor.rgb * dusk, body * dusk) * smoothstep(0., .03, ci); }` })); ball.renderOrder = -2; root.add(ball);

  // 六角形と、その上の計算（matsu＝支度のあいまに、画面へ手を返す）
  await matsu();
  const C = cells(T, f), N = C.n, { near, ring } = tiles(C), TW = 128, TH = Math.ceil(N / TW), val = new Float32Array(TW * TH * 4), tex = new T.DataTexture(val, TW, TH, T.RGBAFormat, T.FloatType); tex.needsUpdate = true;
  const mk = () => new Float32Array(N); let u0 = [mk(), mk()], u1 = [mk(), mk()], u2 = [mk(), mk()], A = mk(), B = mk(), seen = mk(), clock = 0;
  await matsu(); { const pos = [], cen = [], ed = [], id = [], ix = []; for (let i = 0; i < N; i++) { const c = [C.P[i * 3], C.P[i * 3 + 1], C.P[i * 3 + 2]], q = ring[i], o = pos.length / 3; pos.push(...c); cen.push(...c); ed.push(0); id.push(i); q.forEach((p, k) => { pos.push(...p); cen.push(...c); ed.push(1); id.push(i); ix.push(o, o + 1 + k, o + 1 + (k + 1) % q.length); }); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('cen', new T.Float32BufferAttribute(cen, 3)); g.setAttribute('ed', new T.Float32BufferAttribute(ed, 1)); g.setAttribute('id', new T.Float32BufferAttribute(id, 1)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...G, val: { value: tex } }, ...PRE, side: T.DoubleSide, vertexShader: `
precision highp float; attribute vec3 cen; attribute float ed, id; uniform sampler2D val, sdf; uniform vec3 noon; uniform vec4 pick; uniform float grow; varying float E, land, face, day, sel; varying vec4 u;
void main(){ int i = int(id + .5); u = texelFetch(val, ivec2(i % ${TW}, i / ${TW}), 0); vec2 q = vec2(atan(cen.x, cen.z) / 6.2831853 + .5, .5 + asin(clamp(cen.y, -1., 1.)) / 3.14159265);
 land = smoothstep(-.004, .008, (textureLod(sdf, q, 0.).r - .502) * .15); E = ed; day = smoothstep(-.10, .16, dot(cen, noon)); sel = mix(.26 * step(.9988, dot(cen, pick.xyz)), 1., step(.99990, dot(cen, pick.xyz))) * (.55 * exp(-pick.w * 1.4) + .60 * exp(-pick.w * .07));
 vec3 p = mix(cen, position, .92 * grow) * ${R.toFixed(3)} * (1.005 + .006 * land + .125 * clamp(abs(u.x) + abs(u.y), 0., 1.1) + .05 * sel); vec4 w = modelMatrix * vec4(p, 1.); face = dot(normalize(mat3(modelMatrix) * cen), normalize(cameraPosition - w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `
precision highp float; uniform vec3 tint[2]; uniform float dusk, inn; varying float E, land, face, day, sel; varying vec4 u;
void main(){ float w = max(fwidth(E) * 1.2, .07), line = smoothstep(1. - w, 1. - w * .4, E), pr = min(1.6, u.z * .62);
 vec3 calm = mix(vec3(.10, .62, .78), vec3(1., .84, .56), day * .85), wide = vec3(.26, .78, .88); float front = face > 0. ? smoothstep(.0, .22, face) : mix(.30, 1., inn) * smoothstep(.0, .4, -face);
 vec3 c = calm * land * (.07 + .075 * pr + (.35 + .10 * pr) * line) * (.75 + .35 * day) + wide * (1. - land) * ((.04 + .17 * pr) * line + .030 * pr);
 vec2 v = min(pow(abs(u.xy) * 1.75, vec2(1.7)), vec2(1.5)); c += (tint[0] * v.x + tint[1] * v.y) * (.34 + 1.10 * line) + vec3(1., .96, .86) * min(v.x, v.y) * line * 1.4;
 c += vec3(1., .93, .74) * sel * (.55 + .9 * line);
 gl_FragColor = vec4(c, 1.);${SRGB} gl_FragColor = vec4(gl_FragColor.rgb * mix(gl_FragColor.rgb, vec3(1.), .28) * front * dusk, clamp((v.x + v.y) * .30 + sel * .5, 0., .7) * front * dusk); }` })); m.renderOrder = -1; m.frustumCulled = false; root.add(m); }
  await matsu();
  // 値が渡る道筋：二つの土地から、となりへとなりへ。まっすぐ進めるだけ進むので、六角の格子に沿った線になる
  const hits = Array.from({ length: 12 }, () => new T.Vector2(-1, 0)), wire = new T.LineSegments(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { ...G, hit: { value: hits } }, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: 'attribute vec2 way; varying vec2 q; varying float f; void main(){ q = way; vec4 w = modelMatrix * vec4(position, 1.); f = dot(normalize(mat3(modelMatrix) * position), normalize(cameraPosition - w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `
precision highp float; varying vec2 q; varying float f; uniform vec3 tint[2]; uniform vec2 hit[12]; uniform float dusk, inn; void main(){ float a = .13 * exp(-q.x * .6); for (int i = 0; i < 12; i++) { if (hit[i].x < 0. || abs(hit[i].y - q.y) > .5) continue; float d = hit[i].x * .56 - q.x; a += step(0., d) * exp(-d * 9.) * exp(-q.x * .5) * 1.05; }
 gl_FragColor = vec4(tint[int(q.y + .5)] * a * (f > 0. ? smoothstep(0., .2, f) : mix(.32, 1., inn)) * dusk, 1.); }` })); wire.renderOrder = 0; wire.frustumCulled = false; root.add(wire); let shot = 0;
  const xyz = i => [C.P[i * 3], C.P[i * 3 + 1], C.P[i * 3 + 2]], seek = p => { let b = -2, k = 0; for (let i = 0; i < N; i++) { const d = C.P[i * 3] * p.x + C.P[i * 3 + 1] * p.y + C.P[i * 3 + 2] * p.z; if (d > b) { b = d; k = i; } } return k; };
  const turn = (x, y, w) => (y[0] - x[0]) * (w[0] - y[0]) + (y[1] - x[1]) * (w[1] - y[1]) + (y[2] - x[2]) * (w[2] - y[2]), goals = [0, 1].map(k => Array.from({ length: 150 }, (_, e) => { const y = 1 - 2 * (e + .5) / 150, r = Math.sqrt(1 - y * y), a = (e + k) * 2.399963; return seek({ x: r * Math.cos(a), y, z: r * Math.sin(a) }); }));
  function lay(sites) { const pos = [], way = []; sites.forEach((p, k) => { const s = seek(p), from = new Int32Array(N).fill(-1), step = new Uint16Array(N), order = [s]; from[s] = s;
      for (let h = 0; h < order.length; h++) { const i = order[h]; for (let j = 0; j < 6; j++) { const a = near[i * 6 + j]; if (from[a] < 0) { from[a] = i; step[a] = step[i] + 1; order.push(a); } else if (step[a] === step[i] + 1 && from[a] !== i && from[i] !== i) { const q = from[a], z = xyz(a); if (turn(xyz(from[i]), xyz(i), z) > turn(xyz(from[q]), xyz(q), z) + 1e-6) from[a] = i; } } }
      const used = new Uint8Array(N), H = 1.004 * R; for (let i of goals[k]) { if (step[i] > 62) continue; while (i !== s && !used[i]) { used[i] = 1; const b = from[i], u = xyz(i), v = xyz(b); pos.push(u[0] * H, u[1] * H, u[2] * H, v[0] * H, v[1] * H, v[2] * H); way.push(step[i] * .0365, k, step[b] * .0365, k); i = b; } } });
    wire.geometry.dispose(); wire.geometry = new T.BufferGeometry(); wire.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wire.geometry.setAttribute('way', new T.Float32BufferAttribute(way, 2)); for (const h of hits) h.x = -1; }

  // となりへ広がる波
  const strike = (p, k, amp = 1) => { const s = 1 / Math.hypot(p.x, p.y, p.z), w = 260 * (f / 32) ** 2; for (let i = 0; i < N; i++) { const d = (C.P[i * 3] * p.x + C.P[i * 3 + 1] * p.y + C.P[i * 3 + 2] * p.z) * s; if (d > .9) { const a = Math.acos(Math.min(1, d)), v = .62 * amp * Math.exp(-a * a * w); u1[k][i] += v; u0[k][i] += v; } } if (amp === 1) hits[shot = (shot + 1) % 12].set(0, k); };
  const mean = (b, j) => (b[near[j]] + b[near[j + 1]] + b[near[j + 2]] + b[near[j + 3]] + b[near[j + 4]] + b[near[j + 5]]) / 6;
  // 重なり：振幅 A + iB をとなりへ広げる（全体の確からしさの和は 1 のまま）
  const prepare = ps => { A.fill(0); B.fill(0); let s = 0; const w = 420 * (f / 32) ** 2; for (const p of ps) { const l = 1 / Math.hypot(p.x, p.y, p.z); for (let i = 0; i < N; i++) { const d = (C.P[i * 3] * p.x + C.P[i * 3 + 1] * p.y + C.P[i * 3 + 2] * p.z) * l; if (d > .9) { const a = Math.acos(Math.min(1, d)); A[i] += Math.exp(-a * a * w); } } } for (let i = 0; i < N; i++) s += A[i] * A[i]; s = 1 / Math.sqrt(s); for (let i = 0; i < N; i++) A[i] *= s; };
  const at = i => new T.Vector3(C.P[i * 3], C.P[i * 3 + 1], C.P[i * 3 + 2]);
  const q0 = i => A[i] * A[i] + B[i] * (B[i] - .8 * (mean(A, i * 6) - A[i])), den = i => Math.max(0, q0(i)); // A と B は半歩ずれて進むので、B は前後の積で見る（この和が 1 に保たれる）
  const observe = () => { let s = 0, r, i = 0; for (let k = 0; k < N; k++) s += den(k); r = Math.random() * s; for (; i < N - 1; i++) { r -= den(i); if (r <= 0) break; } const p = at(i); G.pick.value.set(p.x, p.y, p.z, 0); prepare([p]); strike(p, 0, .7); strike(p, 1, .7); return p; };

  // 内側の殻：外の値を重みつきでまとめる。642 → 162 → 42 → 12 → 1
  const LV = [8, 4, 2, 1], rad = [.80, .58, .37, .17], L = LV.map(k => cells(T, k)), off = []; let total = 0; for (const l of L) { off.push(total); total += l.n; } const CORE = total++;
  const act = new Float32Array(total * 4), actT = new T.DataTexture(act, total, 1, T.RGBAFormat, T.FloatType); actT.needsUpdate = true; const now = new Float32Array(total * 2);
  const nearest = (Q, x, y, z, k) => { const o = []; for (let i = 0; i < Q.n; i++) o.push([Q.P[i * 3] * x + Q.P[i * 3 + 1] * y + Q.P[i * 3 + 2] * z, i]); return o.sort((a, b) => b[0] - a[0]).slice(0, k); };
  await matsu(); const home = new Uint16Array(N), count = new Float32Array(L[0].n); for (let i = 0; i < N; i++) { let b = -2, k = 0; const x = C.P[i * 3], y = C.P[i * 3 + 1], z = C.P[i * 3 + 2], Q = L[0]; for (let j = 0; j < Q.n; j++) { const d = Q.P[j * 3] * x + Q.P[j * 3 + 1] * y + Q.P[j * 3 + 2] * z; if (d > b) { b = d; k = j; } } home[i] = k; count[k]++; }
  await matsu(); const links = []; for (let k = 0; k < 3; k++) for (let i = 0; i < L[k].n; i++) { const q = nearest(L[k + 1], L[k].P[i * 3], L[k].P[i * 3 + 1], L[k].P[i * 3 + 2], 3), s = q.reduce((a, b) => a + Math.max(0, b[0] - .3), 0); for (const [d, j] of q) if (d > .3) links.push([off[k] + i, off[k + 1] + j, (d - .3) / s, k]); } for (let i = 0; i < 12; i++) links.push([off[3] + i, CORE, 1 / 3, 3]);
  await matsu(); const where = i => { if (i === CORE) return [0, 0, 0]; let k = 3; while (off[k] > i) k--; const j = i - off[k], r = rad[k] * R; return [L[k].P[j * 3] * r, L[k].P[j * 3 + 1] * r, L[k].P[j * 3 + 2] * r]; };
  { const pos = [], way = [], add = (p, q, i, k) => { pos.push(...p, ...q); way.push(i, 0, k, i, 1, k); }; for (const [a, b, , k] of links) add(where(a), where(b), a, k);
    L.forEach((l, k) => { const { ring: o } = tiles(l), r = rad[k] * R; for (let i = 0; i < l.n; i++) { const c = [l.P[i * 3], l.P[i * 3 + 1], l.P[i * 3 + 2]], z = o[i].map(p => p.map((x, j) => (c[j] + (x - c[j]) * .90) * r)); z.forEach((p, j) => add(p, z[(j + 1) % z.length], off[k] + i, k + 10)); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('way', new T.Float32BufferAttribute(way, 3));
    const e = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: { ...G, act: { value: actT } }, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: 'precision highp float; attribute vec3 way; uniform sampler2D act; uniform float grow; varying vec3 q; varying vec4 a; varying float r, z; void main(){ q = way; a = texelFetch(act, ivec2(int(way.x + .5), 0), 0); r = fract(sin(way.x * 12.9898) * 43758.5453); vec4 p = modelViewMatrix * vec4(position * grow, 1.); z = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: `
precision highp float; varying vec3 q; varying vec4 a; varying float r, z; uniform vec3 tint[2]; uniform float t, dusk, inn; void main(){ float hex = step(9.5, q.z), k = q.z - hex * 10.; vec3 rest = mix(vec3(.14, .56, .74), vec3(.92, .72, .44), k / 3.), glow = tint[0] * a.x + tint[1] * a.y;
 float f = fract(q.y - t * 1.5 - r), sig = exp(-(1. - f) * 7.), out1 = mix(.13, 1., inn) * smoothstep(.25, .9, z); vec3 c = mix(rest * (.010 + .010 * k) + glow * (.05 + .75 * sig), rest * (.075 + .055 * k) + glow * (.55 + .16 * k), hex); gl_FragColor = vec4(c * out1 * dusk, 1.); }` })); e.renderOrder = 0; e.frustumCulled = false; root.add(e); }
  for (let i = 0; i < total; i++) { let k = 3; while (i !== CORE && off[k] > i) k--; act[i * 4 + 2] = i === CORE ? 1 : k / 4.6; }

  let phase = 0; function step() {
    for (let k = 0; k < 2; k++) { const a = u0[k], b = u1[k], c = u2[k]; for (let i = 0, j = 0; i < N; i++, j += 6) { const x = b[i] + (b[i] - a[i]) * .972 + .94 * (mean(b, j) - b[i]); c[i] = x; val[i * 4 + k] = x * 2.1; } u0[k] = b; u1[k] = c; u2[k] = a; }
    for (let i = 0, j = 0; i < N; i++, j += 6) A[i] -= .8 * (mean(B, j) - B[i]); for (let i = 0, j = 0, o = 2; i < N; i++, j += 6, o += 4) { const a = A[i], b = B[i], c = b + .8 * (mean(A, j) - a); B[i] = c; seen[i] += (Math.min(4, Math.max(0, a * a + b * c) * N) - seen[i]) * .07; val[o] = seen[i]; } tex.needsUpdate = true;
    now.fill(0); for (let i = 0; i < N; i++) { const h = home[i] * 2, x = val[i * 4], y = val[i * 4 + 1]; now[h] += x * x; now[h + 1] += y * y; } for (let i = 0; i < L[0].n; i++) { now[i * 2] = Math.min(1.1, Math.sqrt(now[i * 2] / count[i]) * 1.9); now[i * 2 + 1] = Math.min(1.1, Math.sqrt(now[i * 2 + 1] / count[i]) * 1.9); }
    let at0 = 0; for (const [a, b, w, k] of links) { if (k !== at0) at0 = k; now[b * 2] += act[a * 4] * w * .85; now[b * 2 + 1] += act[a * 4 + 1] * w * .85; }
    for (let i = 0; i < total; i++) for (let k = 0; k < 2; k++) { const x = Math.min(1.3, now[i * 2 + k]), y = act[i * 4 + k]; act[i * 4 + k] = y + (x - y) * (x > y ? .55 : .16); } actT.needsUpdate = true;
  }

  // 太陽の位置（赤緯と均時差の近似式。誤差は 1 度に満たない）
  let sunAt = -1e9; const noon = t => { if (t - sunAt < 3e4) return; sunAt = t; const d = new Date, day = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, g = 2 * Math.PI * (day - 1) / 365.24, eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g), lon = (12 - (d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600) - eq / 60) * Math.PI / 12; G.noon.value.set(Math.cos(dec) * Math.sin(lon), Math.sin(dec), Math.cos(dec) * Math.cos(lon)); };
  const q4 = new T.Matrix4(), wq = new T.Quaternion(), ws = new T.Vector3();
  return { root, G, cells: N, nodes: total, strike, observe, prepare, at, loaded: () => !!(sdf.image?.complete || sdf.image?.width),
    sites(a, b) { G.site.value[0].copy(a).normalize(); G.site.value[1].copy(b).normalize(); for (const x of [...u0, ...u1, ...u2]) x.fill(0); prepare([a, b]); lay(G.site.value); G.pick.value.w = 9; },
    update(t, dt, eye) { root.updateWorldMatrix(true, false); root.matrixWorld.decompose(G.gc.value, wq, ws); G.gr.value = R * ws.x; q4.makeRotationFromQuaternion(wq).transpose(); G.toLocal.value.setFromMatrix4(q4); G.t.value = (t * .001) % 3600; noon(t); G.inn.value = 1 - T.MathUtils.smoothstep(eye.distanceTo(G.gc.value) / G.gr.value, .85, 1.25); G.pick.value.w += dt; for (const x of hits) if (x.x >= 0 && (x.x += dt) > 4) x.x = -1;
      clock = Math.min(.12, clock + dt); while (clock > 1 / 31) { clock -= 1 / 31; step(); } },
    state: () => { let p = 0; for (let i = 0; i < N; i++) p += q0(i); return { prob: p, core: [act[CORE * 4], act[CORE * 4 + 1]], links: links.length }; } };
}
