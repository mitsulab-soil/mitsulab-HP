/* © mitsulab. 計算する地球：風・水・季節の計算を、画面とは別に進める（画面の動きを止めないため）
   風の一歩は 30 分、水は二歩に一度。一秒に 10 歩＝画面の一秒が、計算の中の 5 時間（水を足しているあいだは、5 歩＝2 時間半）。
   線は、いまの流れに沿って前後およそ 1 日ぶんずつ進んだ道のり。長いほど速い。 */
import { kaze } from './kaze.js';
import { koushi } from './keisan.js';
import { mizu } from './mizu.js';
import { basho } from './basho.js';
let K, M, riku, u, n, P, near, run = 0, timer = 0, here = 0, ho = 0; const LN = 29, S0 = koushi(8), RE = 6.371e6, TAU = 6200; const at0 = new Uint16Array(S0.n), v = [0, 0, 0]; let cell = 0;
function kazeAt(x, y, z) { // その地点の風：いちばん近い升と、まわりの升の値を、近さの重みで混ぜる
  let d = P[cell * 3] * x + P[cell * 3 + 1] * y + P[cell * 3 + 2] * z; for (let go = 1, g = 0; go && g < 60; g++) { go = 0; const c = cell * 6; for (let j = 0; j < 6; j++) { const a = near[c + j], e = P[a * 3] * x + P[a * 3 + 1] * y + P[a * 3 + 2] * z; if (e > d) { d = e; cell = a; go = 1; } } }
  let s = 0, a = 0, b = 0, c = 0; for (let j = -1; j < 6; j++) { const i = j < 0 ? cell : near[cell * 6 + j]; let w = 1 - (1 - (P[i * 3] * x + P[i * 3 + 1] * y + P[i * 3 + 2] * z)) * 595; if (w <= 0) continue; w *= w; s += w; a += w * u[i * 3]; b += w * u[i * 3 + 1]; c += w * u[i * 3 + 2]; } v[0] = a / s; v[1] = b / s; v[2] = c / s; }
function trace(p, o, q, half, tau) { // 前へ・後ろへ
  for (const s of [1, -1]) { let x = p[0], y = p[1], z = p[2]; const c0 = cell; for (let k = s > 0 ? 0 : 1; k <= half; k++) { kazeAt(x, y, z); const i = q + (half + s * k) * 4; o[i] = x; o[i + 1] = y; o[i + 2] = z; o[i + 3] = Math.hypot(v[0], v[1], v[2]); const h = s * tau / RE; let a = x + v[0] * h * .5, b = y + v[1] * h * .5, c = z + v[2] * h * .5, l = 1 / Math.hypot(a, b, c); kazeAt(a * l, b * l, c * l); x += v[0] * h; y += v[1] * h; z += v[2] * h; l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l; } cell = c0; } }
/* ここの水は、どの海から上がったか：流れをさかのぼり、途中で雨になって減る分を引きながら、海から上がった量を場所ごとに足す */
function moto() { const s = new Map(); let x = P[here * 3], y = P[here * 3 + 1], z = P[here * 3 + 2], nokori = 1, best = null; cell = here; for (let k = 0; k < 168; k++) { kazeAt(x, y, z); const i = cell; if (riku[i] < .5 && k) { const b = basho(x, y, z, 1), e = s.get(b.ja) || { v: 0, b, p: [x, y, z] }; e.v += nokori * M.ev[i]; s.set(b.ja, e); if (!best || e.v > best.v) best = e; } nokori *= 1 - Math.min(.5, M.ame[i] / Math.max(1, M.q[i])); const h = -3600 * .62 / RE; x += v[0] * h; y += v[1] * h; z += v[2] * h; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l; } return best; }
const susumu = () => { K.step(); if (++ho & 1) M.step(3600); };
const pool = []; function send() {
  K.flow(); const o = pool.pop() || new Float32Array(S0.n * LN * 4), sp = new Float32Array(n), mi = new Float32Array(61 * 4); for (let i = 0; i < S0.n; i++) { cell = at0[i]; const p = [S0.P[i * 3], S0.P[i * 3 + 1], S0.P[i * 3 + 2]]; trace(p, o, i * LN * 4, 14, TAU); }
  for (let i = 0; i < n; i++) sp[i] = Math.hypot(u[i * 3], u[i * 3 + 1], u[i * 3 + 2]); cell = here; { let x = P[here * 3], y = P[here * 3 + 1], z = P[here * 3 + 2]; for (let k = 0; k <= 60; k++) { kazeAt(x, y, z); mi.set([x, y, z, Math.hypot(...v)], k * 4); const h = -4320 / RE; x += v[0] * h; y += v[1] * h; z += v[2] * h; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l; } }
  const am = new Float32Array(n); for (let i = 0; i < n; i++) { const h = Math.max(0, Math.min(1, (M.q[i] / M.Ws[i] - .62) / .35)); am[i] = .16 * h * h * (3 - 2 * h) + 1.05 * Math.min(1, M.ame[i] / .42) ** .9; } let ks = M.kumo[here] * 2, as = M.ame[here] * 2; for (let j = 0; j < 6; j++) { const a = near[here * 6 + j]; ks += M.kumo[a]; as += M.ame[a]; } const m = moto();
  postMessage({ lines: o, sp, michi: mi, u: [u[here * 3], u[here * 3 + 1], u[here * 3 + 2]], t: K.S.t, am, koko: { q: M.q[here], ame: as / 8, kumo: ks / 8 }, moto: m && { ja: m.b.ja, en: m.b.en, p: m.p } }, [o.buffer, sp.buffer, mi.buffer, am.buffer]); }
onmessage = async ({ data: d }) => {
  if (d.back) pool.push(d.back);
  if (d.buf) { // はじめの姿：風の渦度・空の水・陸の割合（升ごと）
    K = kaze(32); n = K.G.n; P = K.G.P; near = K.G.near; u = K.u; K.S.maze = 3; const z = new Int16Array(d.buf, 0, n), q = new Uint16Array(d.buf, n * 2, n); K.load(Float32Array.from(z, x => x * d.scale)); riku = Float32Array.from(new Uint8Array(d.buf, n * 4, n), x => x / 255); M = mizu(K, riku, d.si ?? 1); for (let i = 0; i < n; i++) M.q[i] = q[i] / 800 * M.hi[i]; M.step(1); here = d.here;
    for (let i = 0; i < S0.n; i++) { let b = -2; for (let j = 0; j < n; j++) { const e = P[j * 3] * S0.P[i * 3] + P[j * 3 + 1] * S0.P[i * 3 + 1] + P[j * 3 + 2] * S0.P[i * 3 + 2]; if (e > b) { b = e; at0[i] = j; } } } for (let k = 0; k < (d.go || 0); k++) susumu(); send(); if (d.oto) { const { zatsuon, hibiki, amatsubu } = await import('./oto.js'), z = zatsuon(9, 77).map(x => x.slice()), ame = amatsubu(), ir = { 48000: hibiki(48000), 44100: hibiki(44100) }; postMessage({ oto: z, yoi: { ame, ir } }, [z, ame, ir[48000], ir[44100]].flat().map(x => x.buffer)); }
    // 季節の寒暖の波：2,562 の升で解き、10,242 の升へ配る
    const { kisetsu } = await import('./kisetsu.js'), C = K.LV[1], pa = K.G.pa, r = new Float32Array(C.n), w = new Float32Array(C.n); for (let i = 0; i < n; i++) for (const p of [pa[i * 2], pa[i * 2 + 1]]) { r[p] += riku[i]; w[p]++; } for (let i = 0; i < C.n; i++) r[i] /= w[i]; const { okure, haba } = kisetsu(C, r), x = new Float32Array(n), y = new Float32Array(n); for (let i = 0; i < n; i++) for (const p of [pa[i * 2], pa[i * 2 + 1]]) { x[i] += haba[p] * Math.cos(okure[p]) * .5; y[i] += haba[p] * Math.sin(okure[p]) * .5; } postMessage({ ks: [x, y] }, [x.buffer, y.buffer]); }
  if (d.one) { susumu(); send(); }
  if (d.run !== undefined && d.run !== run) { run = d.run; clearInterval(timer); if (run) timer = setInterval(() => { susumu(); send(); }, 100 * run); }
};
