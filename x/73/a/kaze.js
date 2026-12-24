/* © mitsulab. 計算する地球：風の計算
   空のなかほど（高さおよそ 5 km）の大きな流れを、渦の強さ（渦度）の移り変わりとして解く。
   10,242 の升ごとに渦度を持ち、となりの升とのやりとりだけで進める。
   六角形の升での書き表し方は Sadourny・Arakawa・Mintz (1968) の考え方による（渦度・渦度の二乗・運動エネルギーの合計を増やしも減らしもしない）。
   渦度から流れを求めるときは、升を 10,242 → 2,562 → 642 → 162 → 42 → 12 とまとめて粗く解き、答えを外へ返す（多重格子法）。 */
import { koushi } from './keisan.js';
const A0 = 6.371e6, OM = 7.292e-5;
export function kata(G) { // 升の形：となりとの境目の長さ÷中心どうしの距離、升の面積。球の半径を 1 とする
  const { n, P } = G, tri = Array.from({ length: G.tri.length / 3 }, (_, k) => [G.tri[k * 3], G.tri[k * 3 + 1], G.tri[k * 3 + 2]]), cc = tri.map(([a, b, c]) => { const u = [0, 1, 2].map(k => P[b * 3 + k] - P[a * 3 + k]), v = [0, 1, 2].map(k => P[c * 3 + k] - P[a * 3 + k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = (x[0] * P[a * 3] + x[1] * P[a * 3 + 1] + x[2] * P[a * 3 + 2] < 0 ? -1 : 1) / Math.hypot(...x); return x.map(y => y * s); });
  const nx = Array.from({ length: n }, () => new Map()); tri.forEach((t, k) => { for (let i = 0; i < 3; i++) nx[t[i]].set(t[(i + 1) % 3], [k, t[(i + 2) % 3]]); });
  const Nb = new Uint16Array(n * 6), w = new Float32Array(n * 6), ar = new Float32Array(n), dg = new Float32Array(n), nm = new Float32Array(n * 18), deg = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const m = nx[i], o = [], c = []; let a = m.keys().next().value; const s = a; do { const [k, b] = m.get(a); o.push(a); c.push(cc[k]); a = b; } while (a !== s && o.length < 6);
    const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], K = o.length; deg[i] = K;
    // 球の外から見て左まわりにそろえる
    const e = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], dt = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], q = j => [P[o[j] * 3], P[o[j] * 3 + 1], P[o[j] * 3 + 2]];
    if (dt(e(q(0), q(1)), p) < 0) { o.reverse(); c.reverse(); c.push(c.shift()); }
    let S = 0; for (let j = 0; j < K; j++) { const c0 = c[(j + K - 1) % K], c1 = c[j], l = Math.acos(Math.min(1, dt(c0, c1))), Q = [P[o[j] * 3], P[o[j] * 3 + 1], P[o[j] * 3 + 2]], L = Math.acos(Math.min(1, dt(p, Q))); Nb[i * 6 + j] = o[j]; w[i * 6 + j] = l / L; S += l * L / 4; const t = Q.map((x, k) => x - p[k] * dt(p, Q)), h = Math.hypot(...t); for (let k = 0; k < 3; k++) nm[i * 18 + j * 3 + k] = t[k] / h * l; dg[i] += l / L; }
    if (K < 6) Nb[i * 6 + 5] = i; ar[i] = S; }
  return { n, P, near: Nb, w, ar, dg, nm, deg };
}
export function kaze(f = 32) {
  const LV = []; for (let k = f; k >= 1; k >>= 1) LV.push(kata(koushi(k)));
  // 粗い升 → 細かい升の番号、細かい升 → 両どなりの粗い升
  for (let l = 0; l + 1 < LV.length; l++) { const F = LV[l], C = LV[l + 1], m = new Map(), key = (P, i) => Math.round(P[i * 3] * 5e3) + ',' + Math.round(P[i * 3 + 1] * 5e3) + ',' + Math.round(P[i * 3 + 2] * 5e3); for (let i = 0; i < C.n; i++) m.set(key(C.P, i), i); F.pa = new Int32Array(F.n * 2).fill(-1); const own = new Int32Array(F.n).fill(-1); for (let i = 0; i < F.n; i++) { const c = m.get(key(F.P, i)); if (c !== undefined) own[i] = c; } for (let i = 0; i < F.n; i++) { if (own[i] >= 0) { F.pa[i * 2] = F.pa[i * 2 + 1] = own[i]; continue; } let k = 0; for (let j = 0; j < F.deg[i]; j++) { const o = own[F.near[i * 6 + j]]; if (o >= 0 && k < 2) F.pa[i * 2 + k++] = o; } if (k !== 2) throw Error('升の親が見つからない'); } }
  for (const L of LV) { L.x = new Float32Array(L.n); L.b = new Float32Array(L.n); L.r = new Float32Array(L.n); }
  const G = LV[0], n = G.n, nb = G.near;
  const nade = (L, k) => { const { n, near, w, dg, x, b } = L; while (k--) for (let i = 0, q = 0; i < n; i++, q += 6) { const s = w[q] * x[near[q]] + w[q + 1] * x[near[q + 1]] + w[q + 2] * x[near[q + 2]] + w[q + 3] * x[near[q + 3]] + w[q + 4] * x[near[q + 4]] + w[q + 5] * x[near[q + 5]]; x[i] = (s - b[i]) / dg[i]; } };   // Σ w (x_j − x_i) = b
  function toku(l = 0) { const L = LV[l]; if (l === LV.length - 1) { nade(L, 12); return; } nade(L, 2); const C = LV[l + 1], { n, near, w, dg, x, b, pa } = L; C.b.fill(0); C.x.fill(0);
    for (let i = 0, q = 0; i < n; i++, q += 6) { const r = b[i] - (w[q] * x[near[q]] + w[q + 1] * x[near[q + 1]] + w[q + 2] * x[near[q + 2]] + w[q + 3] * x[near[q + 3]] + w[q + 4] * x[near[q + 4]] + w[q + 5] * x[near[q + 5]] - dg[i] * x[i]); C.b[pa[i * 2]] += r * .5; C.b[pa[i * 2 + 1]] += r * .5; }
    toku(l + 1); for (let i = 0; i < n; i++) x[i] += (C.x[pa[i * 2]] + C.x[pa[i * 2 + 1]]) * .5; nade(L, 2); }
  // 渦度 ze（1/s）、流線関数 ps（球の半径の二乗で割った形：1/s）
  const ze = new Float32Array(n), old = new Float32Array(n), ps = G.x, psO = new Float32Array(n), cor = new Float32Array(n), zs = new Float32Array(n), dz = new Float32Array(n), la = new Float32Array(n), u = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) cor[i] = 2 * OM * G.P[i * 3 + 1];
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function solve() { let s = 0, a = 0; for (let i = 0; i < n; i++) { s += ze[i] * G.ar[i]; a += G.ar[i]; } s /= a; for (let i = 0; i < n; i++) { ze[i] -= s; G.b[i] = ze[i] * G.ar[i]; } toku(); let m = 0; for (let i = 0; i < n; i++) m += ps[i]; m /= n; for (let i = 0; i < n; i++) ps[i] -= m; }
  // 目標の東西の流れ：両半球の中緯度の西風と、熱帯の弱い東風（m/s）
  const U0 = y => { const p = Math.asin(y) * 57.29578, j = (c, w, a) => a * Math.exp(-(((p - c) / w) ** 2)); return j(36, 13, 30) + j(-46, 14, 31) + j(0, 14, -7); };
  { // 渦度 = −(1/cosφ) d(U cosφ)/dφ
    for (let i = 0; i < n; i++) { const y = G.P[i * 3 + 1], ph = Math.asin(y), e = 2e-3, c = p => U0(Math.sin(p)) * Math.cos(p); zs[i] = -(c(ph + e) - c(ph - e)) / (2 * e) / Math.max(.05, Math.cos(ph)) / A0; } }
  // かき混ぜ：中緯度に、低気圧・高気圧の種になる渦を、ゆっくり入れ替えながら置く
  const uzu = Array.from({ length: 26 }, () => ({ p: [0, 0, 0], a: 0, t: 0, d: 1 })), S = { dt: 1800, t: 0, tau: 12 * 86400, nu: 0, sei: 1, maze: 1 };
  const place = v => { const s = rnd() < .56 ? 1 : -1, la = s * (32 + 26 * rnd()) / 57.29578, lo = rnd() * 6.2831853; v.p = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; v.a = (rnd() < .5 ? -1 : 1) * (3.0 + 4 * rnd()) * 1e-11 * 8; v.t = 0; v.d = (1.6 + 2.2 * rnd()) * 86400; v.r = 1 - Math.cos((5.5 + 4.5 * rnd()) / 57.29578); };
  uzu.forEach(v => { place(v); v.t = rnd() * v.d; });
  const lap = (x, o) => { const { near, w, dg, ar } = G; for (let i = 0, q = 0; i < n; i++, q += 6) o[i] = (w[q] * x[near[q]] + w[q + 1] * x[near[q + 1]] + w[q + 2] * x[near[q + 2]] + w[q + 3] * x[near[q + 3]] + w[q + 4] * x[near[q + 4]] + w[q + 5] * x[near[q + 5]] - dg[i] * x[i]) / ar[i]; };
  { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, G.dg[i] / G.ar[i] * 1.5); S.nu = 1 / (.16 * 86400 * m * m); }
  function katamuki(z, o) { // dζ/dt：絶対渦度の移流（六角形の升のやりとり）
    const { ar } = G; for (let i = 0, q = 0; i < n; i++, q += 6) { const a = nb[q], b = nb[q + 1], c = nb[q + 2], d = nb[q + 3], e = nb[q + 4], g = G.deg[i] === 6 ? nb[q + 5] : a, last = G.deg[i] === 6 ? g : e;
      let s = (ps[b] - ps[last]) * (z[a] + cor[a]) + (ps[c] - ps[a]) * (z[b] + cor[b]) + (ps[d] - ps[b]) * (z[c] + cor[c]) + (ps[e] - ps[c]) * (z[d] + cor[d]); s += G.deg[i] === 6 ? (ps[g] - ps[d]) * (z[e] + cor[e]) + (ps[a] - ps[e]) * (z[g] + cor[g]) : (ps[a] - ps[d]) * (z[e] + cor[e]); o[i] = s / (6 * ar[i]); } }
  const tmp = new Float32Array(n); let first = 1;
  function step() {
    const dt = S.dt; katamuki(ze, dz);
    if (S.sei) { // 弱い引き戻し・細かすぎるしわをならす・かき混ぜ
      const z0 = first ? ze : old; lap(z0, la); lap(la, tmp); for (let i = 0; i < n; i++) dz[i] += (zs[i] - z0[i]) / S.tau - S.nu * tmp[i];
      for (const v of uzu) { v.t += dt; if (v.t > v.d) place(v); const k = S.maze * v.a * Math.sin(Math.PI * v.t / v.d) ** 2; for (let i = 0, q = 0; i < n; i++, q += 3) { const c = 1 - (G.P[q] * v.p[0] + G.P[q + 1] * v.p[1] + G.P[q + 2] * v.p[2]); if (c < v.r * 6) dz[i] += k * (1 - c / v.r) * Math.exp(-c / v.r); } } }
    if (first) { old.set(ze); for (let i = 0; i < n; i++) ze[i] += dz[i] * dt; first = 0; }
    else for (let i = 0; i < n; i++) { const z = old[i] + 2 * dt * dz[i], m = ze[i] + .04 * (old[i] - 2 * ze[i] + z); old[i] = m; ze[i] = z; }
    for (let i = 0; i < n; i++) { const p = ps[i]; ps[i] = 2 * p - psO[i]; psO[i] = p; } solve(); S.t += dt;
  }
  /* 升ごとの風（球に沿う向き、m/s）：流線関数の傾きを、外向きの軸のまわりに 90 度まわす */
  function flow() { for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; for (let j = 0; j < G.deg[i]; j++) { const m = (ps[nb[i * 6 + j]] + ps[i]) * .5, q = i * 18 + j * 3; x += m * G.nm[q]; y += m * G.nm[q + 1]; z += m * G.nm[q + 2]; } const s = A0 / G.ar[i], a = G.P[i * 3], b = G.P[i * 3 + 1], c = G.P[i * 3 + 2], d = ps[i]; let sx = 0, sy = 0, sz = 0; for (let j = 0; j < G.deg[i]; j++) { const q = i * 18 + j * 3; sx += G.nm[q]; sy += G.nm[q + 1]; sz += G.nm[q + 2]; } x = (x - d * sx) * s; y = (y - d * sy) * s; z = (z - d * sz) * s; u[i * 3] = b * z - c * y; u[i * 3 + 1] = c * x - a * z; u[i * 3 + 2] = a * y - b * x; } return u; }
  const ener = () => { let e = 0, q = 0, m = 0; for (let i = 0; i < n; i++) { e -= .5 * ps[i] * ze[i] * G.ar[i]; q += .5 * (ze[i] + cor[i]) ** 2 * G.ar[i]; m += ze[i] * G.ar[i]; } return { e: e * A0 * A0 / 12.566, q: q / 12.566, m }; };
  const zan = () => { let a = 0, b = 0; lap(ps, la); for (let i = 0; i < n; i++) { a += (la[i] - ze[i]) ** 2; b += ze[i] ** 2; } return Math.sqrt(a / b); };
  const load = z => { ze.set(z); old.set(z); first = 1; for (let k = 0; k < 6; k++) solve(); psO.set(ps); };
  return { G, LV, ze, old, ps, u, S, zs, step, flow, solve, ener, zan, load, toku };
}
