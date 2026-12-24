/* © mitsulab. 04 音楽の遺伝子解析：板・ひも・カメラの置き方（計算だけ。z が上、y が庭の向き、単位は m） */
import { tsutaeru, habasa, kurabe, rng } from './uta.js';
export const NM = 14, NR = 6, NB = NM * NR, deg = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const L0 = .215, KI = [2, 0, 1, 5, 4, 3];               // KI＝列ごとの木（材料の並びの番号）
export const nagasa = (n, l0 = L0) => l0 * 2 ** (-n / 24);    // 板の長さ：両端が自由な棒の決まり（高さは長さの二乗に反比例）どおり
/* 画面の形に合わせた寸法。tate＝列を縦に置く（スマホ）。w・h を渡すと、丈の短い画面や細い窓でも、板が題とボタンのあいだに収まるように置き直す */
export function sunpo(tate, w, h) {
  const M = tate ? { ZURE: .017, UKI: .0050, HANE: [.036, .23], NOBI: .012, YURE: 2.3, HABA: .034, TAKASA: .070, tate: 1, HW: .041, THICK: .022, LIFT: .0062, PITCH: .270, WIDE: 2.45, DMIN: .172, fov: 14, pitch: 59, yaw: 92, box: [12, 363, 142, 575], bati: [.098, .025, .178], MUKI: [.96, .28, .048], ZT: .0354, W: 375, H: 812, lens: .05, lip: .115, gar: [3.47, -20, 184.5, .62], mise: { uEave: [-1, 0, -2.6], uL1: [.402, .309, .70, .96], uL2: [.966, .824, .60, 1], uL3: [.590, .637, .50, .9] }, sun: { el: 31, az: -130 } }
    : { ZURE: .015, UKI: .0040, HANE: [.0125, .21], NOBI: .0045, YURE: 1, HABA: .015, TAKASA: .042, HW: .0195, THICK: .0170, LIFT: .0062, PITCH: .246, WIDE: 1.16, DMIN: .0465, fov: 28, pitch: 26.5, yaw: 9, box: [190, 1250, 205, 688], bati: [.068, .0155, .190], MUKI: [-.20, -.98, .055], ZT: .0292, W: 1440, H: 900, lens: .0105, lip: .21, gar: [1.5, -13, 22, 1.9], mise: { uKon: .56, uL1: [.251, .688, .64, .96], uL2: [.645, .361, .52, 1], uL3: [.640, .916, .44, .92] }, sun: { el: 28, az: -46 } }; Object.assign(M, { NAKA: .11, obi: 1, oku: L0, gaku: M.fov, tate });   // TAKASA＝板を置く高さ、HANE＝変わった板が弾む高さと秒、NOBI・YURE・HABA＝たたかれた板の動き、NAKA＝列のまん中、ZURE・UKI＝変わった板が、列のそろう端からはみ出す分と、浮く分
  if (!w) return M; const a = w / h; M.gaku = 2 * Math.atan(Math.tan(M.fov * deg / 2) * Math.min(1, M.W / M.H / a)) / deg;
  if (tate && (a > .485 || a < .44)) { const m = Math.max(12, w * .05), b = [m, w - m, w > 620 ? 148 : 128, h - 229], P = M.PITCH; let k = 1; Object.assign(M, { W: w, H: h, box: b, fov: M.gaku, DMIN: .182, naosu: 1 }); M.mise.uEave = [-1, 0, -5]; for (let i = 0; i < 6; i++) { Object.assign(M, { PITCH: P * k, NAKA: .11 * k, obi: k, oku: L0 * k }); const e = kamae(M).bb; k = clamp(k * (b[1] - b[0]) / (e[1] - e[0]), .8, 1.75); } }
  else if (!tate) { const s = Math.max(w / M.W, h / M.H), y = v => h / 2 + (v - M.H / 2) * s, [e, f] = h < 500 ? [86, h - 62] : [158, h - 212]; if (a < 1.25 || y(M.box[2]) < e - 4 || y(M.box[3]) > f + 4) Object.assign(M, { W: w, H: h, fov: M.gaku, box: [w * .06, w * .95, a < 1.25 ? Math.max(e, h * .2) : e, a < 1.25 ? Math.min(f, h * .75) : f], naosu: 1 }); }   // e・f＝題の下の端と、下の一行の上の端
  return M;
}
export const DH = 6, DLEN = NB * DH * 4;                       // 板の数字を絵に載せる表（NB×6、一つに四つの数）
/* 板とばちを並べる */
export function naraberu(M, song, seed, D, o) {
  const P = tsutaeru(song, seed, o), X = habasa(P.rows, M.WIDE - M.HW * 2, M.DMIN), R = rng(seed * 31 + song + 5), bars = Array(NB).fill(null), rows = [], hi = taiyo(M).L, sg = M.tate ? 1 : -1;   // sg＝板のそろう端：PC は向こう、スマホは左
  const l0 = M.tate ? M.PITCH * .90 / 2 ** (-Math.min(...P.rows.flatMap(q => q.notes.map(m => m.n + q.key))) / 24) : L0;
  P.rows.forEach((q, r) => {
    const yb = r * M.PITCH + (sg < 0 ? L0 * .985 : 0), kind = KI[r], lane = R(), chigai = kurabe(P, r); let y0 = 9, y1 = -9;
    q.notes.forEach((m, i) => {
      const kawa = chigai.get(m.p) || '', n = m.n + q.key, L = nagasa(n, l0) * (1 + (R() - .5) * .006), w = M.HW * (1 + (R() - .5) * .07), j = r * NM + i;
      const b = bars[j] = { j, r, i, n, b: m.b, p: m.p, x: X[Math.min(m.p, X.length - 1)] - (M.WIDE / 2 - M.HW) + (R() - .5) * .0022, yb: yb + (R() - .5) * .003, L, w, yaw: (R() - .5) * 1.9 * deg, tx: (R() - .5) * .030, ty: (R() - .5) * .022, z: M.LIFT + (R() - .5) * .0008, t: M.THICK * (1 + (R() - .5) * .07), tone: .86 + R() * .26, kawa, ki: kind, dz: 0, rx: 0, ry: 0, hit: -9, on: true, id: m.id };
      b.u = kind === 3 ? (Math.floor(R() * 3) + .5) / 3 + (R() - .5) * .06 : .1 + ((lane + i * .381) % 1) * .8; b.v = clamp(.28 + R() * .44, L, 1 - L); b.fu = R() < .5 ? -1 : 1; b.fv = R() < .5 ? -1 : 1; b.nf = 1; b.sg = sg; b.zure = 0; if (kawa) { b.tone = 1; b.zure = -sg * M.ZURE * (.9 + .2 * (m.id * .618 % 1)); b.z += M.UKI; b.tx = hi[0] * .09; b.ty = hi[1] * .09; } const y = yb + b.zure; y0 = Math.min(y0, y, y + sg * L); y1 = Math.max(y1, y, y + sg * L);   // 変わった板だけ、少しはみ出し、少し浮いて、日のほうへ傾く。高い声の人の板は、同じ節なので変わった板に数えない
    });
    const mean = bars.slice(r * NM, r * NM + q.notes.length).reduce((a, b) => a + b.L, 0) / q.notes.length; for (const b of bars.slice(r * NM, r * NM + q.notes.length)) { b.mL = mean; put(D, b); }
    const [gx, rad, len] = M.bati, Q = rng(r * 71 + 9), th = M.tate ? .12 + Q() * .22 : .30 + Q() * .26, hx = -M.WIDE / 2 - gx + (Q() - .5) * .008, hy = yb - .046 * M.obi + (Q() - .5) * .012 + (sg > 0 ? .235 * M.obi : 0), m = { r, x: hx, y: hy, rad: rad * (.96 + Q() * .08), ex: hx - Math.sin(th) * len, ey: hy - Math.cos(th) * len, ez: .0042, ki: kind }; m.z = m.rad; m.ne = [m.x, m.y, m.z, m.ex, m.ey, m.ez];   // ne＝床に寝ているときの場所
    rows.push({ y0: y0 - .012, y1: y1 + .012, n: q.notes.length, yb, bati: m }); putm(D, m);
  });
  return { P, bars, rows };
}
export function put(D, b, on = b.on) {
  const cy = b.cy = b.yb + b.zure + b.sg * b.L / 2, c = Math.cos(b.yaw), s = Math.sin(b.yaw), o = b.j * 4, W = NB * 4, z = b.z + b.dz;
  D.set([b.x, cy, on ? b.w : -1, b.L / 2], o); D.set([c, s, z, z + b.t], W + o); D.set([b.u, b.v, b.fu, b.fv], W * 2 + o); D.set([b.tx + b.rx, b.ty + b.ry, b.tone, b.ki + (b.usu || 0) * .97], W * 3 + o);   // usu＝消えていく分（0＝ある、1＝ない）
  const f = b.nf, L = mix(b.mL, b.L, f), yb = b.yb; D.set([b.x, yb + (b.sg < 0 ? -L * .224 : L * .776), yb + (b.sg < 0 ? -L * .776 : L * .224), b.kawa ? 1 : 0], W * 4 + o);
}
export function putm(D, m) { const o = NB * 5 * 4 + m.r * 8; D.set([m.x, m.y, m.z, m.rad], o); D.set([m.ex, m.ey, m.ez, m.ki], o + 4); }
/* ばちが一人で歌う：床から起きて、板を一枚ずつたたき、終わると元の場所へ寝る。uchi＝たたく所 {t,x,y,z}。時の値だけで形が決まる */
/* 変わった板は、たたかれると一度沈んでから、小さく二度弾む。s＝たたいてからの秒 */
export const TOMARU = .034;                                    // ばちが当たって、板といっしょに沈んでいる間
export function haneru(M, s) { const [H, T] = M.HANE, u = (s - TOMARU) / T, w = (u - 1) / .45; return u <= 0 ? 0 : u < 1 ? 4 * H * u * (1 - u) : w < 1 ? .9 * H * w * (1 - w) : 0; }
/* たたかれた板の沈みとはね返り（m）。s＝たたいてからの秒、pw＝強さ */
export const shizumu = (M, s, pw = 1) => s <= 0 || s > .5 ? 0 : -.0066 * M.YURE * pw * Math.exp(-s / .105) * Math.min(1, s / .014) * Math.cos(s * 34);
/* たたかれた板が、日のほうへ傾いて明るくなる分。当たった瞬間が一番明るく、響きの続くあいだ少し残る */
export const akaruku = (M, s, pw = 1) => s <= 0 || s > .42 ? 0 : pw * Math.min(1, s / .010) * Math.min(1, (.42 - s) / .1) * (.32 * Math.exp(-s / .085) + .14 * Math.exp(-s / .28));
export const uchidokoro = (M, b, t) => ({ t, x: b.x, y: b.cy + (b.i % 2 - .5) * .012, z: b.z + b.t + M.bati[1] });
// MUKI＝たたくときの棒の向き（横の二つ）と、手もとの高さ。スマホは、棒の影がとなりの板をまっすぐ横切って、割れ目に見えない向きにしてある
export function odoru(M, m, uchi, t) {
  const a = uchi[0], z = uchi[uchi.length - 1], [rx, ry, rz, rex, rey, rez] = m.ne, len = M.bati[2], s3 = u => u * u * (3 - 2 * u), up = Math.min(.34, Math.max(.05, a.t)), down = .62, hane = (u, k) => u < k ? 1 - Math.pow(1 - u / k, 2.3) : 1 - Math.pow((u - k) / (1 - k), 2.6); let p, q = 1, h = 0;   // hane＝はね上がって、次の板の真上から落ちる
  if (t <= a.t - up || t >= z.t + down) { [m.x, m.y, m.z, m.ex, m.ey, m.ez] = m.ne; return false; }
  if (t < a.t) { const u = 1 - (a.t - t) / up; q = s3(clamp(u / .74, 0, 1)); h = .060 * hane(u, .45); p = [mix(rx, a.x, q), mix(ry, a.y, q), mix(rz, a.z, q) + h]; }
  else if (t >= z.t) { const e = t - z.t, u = clamp((e - TOMARU) / (down - TOMARU), 0, 1), s = s3(clamp((u - .12) / .88, 0, 1)); q = 1 - s; h = u ? .050 * Math.pow(Math.sin(Math.PI * u), .8) : shizumu(M, e); p = [mix(z.x, rx, s), mix(z.y, ry, s), mix(z.z, rz, s) + h]; }
  else { let i = 0; while (uchi[i + 1].t <= t) i++; const b = uchi[i], c = uchi[i + 1], d = c.t - b.t, e = t - b.t, f = Math.min(TOMARU, d * .16), u = clamp((e - f) / (d - f), 0, 1), s = s3(clamp(u / .72, 0, 1)); h = u ? Math.min(.085, .018 + .13 * d) * hane(u, .44) : shizumu(M, e); p = [mix(b.x, c.x, s), mix(b.y, c.y, s), mix(b.z, c.z, s) + h]; }
  const dz = M.MUKI[2] - h * .62, w = Math.sqrt(len * len - dz * dz), g = [w * M.MUKI[0], w * M.MUKI[1]], v = [mix(rex - rx, g[0], q), mix(rey - ry, g[1], q), mix(rez - rz, dz, q)], l = len / Math.hypot(...v); [m.x, m.y, m.z] = p; m.ex = p[0] + v[0] * l; m.ey = p[1] + v[1] * l; m.ez = Math.max(.0042, p[2] + v[2] * l); return true;
}
/* 画の上で、板やばちと、その影・暗がりが届く四角（0〜1）。px＝場所から画の上の位置へ、L＝太陽の向き、m＝暗がりの広さ */
export function kakomu(px, f) { const a = [9, 9, -9, -9]; f((x, y, z) => { const p = px(x, y, z); a[0] = Math.min(a[0], p[0]); a[1] = Math.min(a[1], p[1]); a[2] = Math.max(a[2], p[0]); a[3] = Math.max(a[3], p[1]); }); return a; }
export function itaE(px, L, b, m) { const h = b.z + (b.dz || 0) + b.t + .004; return kakomu(px, add => { for (const x of [-1, 1]) for (const y of [-1, 1]) { const X = b.x + x * b.w, Y = b.cy + y * b.L / 2; for (const z of [0, .03]) add(X + x * m, Y + y * m, z); add(X + x * .004, Y + y * .004, h); add(X + x * .004 - L[0] / L[2] * h, Y + y * .004 - L[1] / L[2] * h, 0); } }); }
export function batiE(px, L, M, m) { const w = .012 + M.lens * .5; return kakomu(px, add => { for (const [x, y, z, r] of [[m.x, m.y, m.z, m.rad], [m.ex, m.ey, m.ez, .004]]) for (const i of [-1, 1]) for (const j of [-1, 1]) { const q = r + w; add(x + i * q, y + j * q, z + q); add(x + i * q, y + j * q, Math.max(0, z - q)); add(x + i * q * 1.6 - L[0] / L[2] * z, y + j * q * 1.6 - L[1] / L[2] * z, 0); } }); }
/* カメラ：六列が、題とボタンのあいだにちょうど収まる場所を計算する */
export function kamae(v) {
  const th = v.pitch * deg, ya = v.yaw * deg, f = v.H / 2 / Math.tan(v.fov * deg / 2), Z = [Math.sin(-ya) * Math.cos(th), Math.cos(ya) * Math.cos(th), -Math.sin(th)], X = [Math.cos(ya), Math.sin(ya), 0], Y = [X[1] * Z[2] - X[2] * Z[1], X[2] * Z[0] - X[0] * Z[2], X[0] * Z[1] - X[1] * Z[0]];
  const pts = []; for (const y of [0, .5, 1]) for (const x of [-v.WIDE / 2 - v.bati[0] - v.bati[1], v.WIDE / 2]) pts.push([x, mix(.035, 5 * v.PITCH + v.oku, y), .02]);
  let d = 3.6, tx = 0, ty = 1, bb; const at = p => { const q = [p[0] - tx + Z[0] * d, p[1] - ty + Z[1] * d, p[2] + Z[2] * d], z = q[0] * Z[0] + q[1] * Z[1] + q[2] * Z[2]; return [v.W / 2 + f * (q[0] * X[0] + q[1] * X[1]) / z, v.H / 2 - f * (q[0] * Y[0] + q[1] * Y[1] + q[2] * Y[2]) / z, z]; };
  for (let n = 0; n < 80; n++) {
    const s = pts.map(at), xs = s.map(p => p[0]), ys = s.map(p => p[1]); bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; const g = Math.max((bb[1] - bb[0]) / (v.box[1] - v.box[0]), (bb[3] - bb[2]) / (v.box[3] - v.box[2])); d *= mix(1, g, .6);
    const ex = (bb[0] + bb[1] - v.box[0] - v.box[1]) / 2 * d / f, ey = (bb[2] + bb[3] - v.box[2] - v.box[3]) / 2 * d / f / Math.sin(th) * .8; tx += ex * X[0] + ey * Math.sin(ya); ty += ex * X[1] - ey * Math.cos(ya);
  }
  return { C: [tx - Z[0] * d, ty - Z[1] * d, -Z[2] * d], at0: [tx, ty, 0], X, Y, Z, d, bb: bb.map(Math.round), at, focus: at([0, 2.1 * v.PITCH, 0])[2], edge: v.tate ? [-1, 0, v.WIDE / 2 + v.bati[0] + v.lip, .043] : [0, 1, 5 * v.PITCH + L0 + v.lip, 5 * v.PITCH + L0 + v.lip] };
}
export function taiyo(v) { const el = v.sun.el * deg, az = v.sun.az * deg, L = [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el)], si = [Math.cos(az), -Math.sin(az), 0], up = [si[1] * L[2] - si[2] * L[1], si[2] * L[0] - si[0] * L[2], si[0] * L[1] - si[1] * L[0]]; return { L, si, up }; }
// 光の強さと色（二つの描き方で同じ数字を使う）
export const HIKARI = { uE: [8.9, 7.35, 5.3], uAmb: [.52, .50, .44], uFloor: [.134, .079, .041], uLeaf: .5 };
export const MISE = { uWind: 1, uSunny: 1, uExp: 1.2, uEave: [0, 1, -.9], uL1: [.12, .31, 1 / 2.4, .9], uL2: [.43, .77, 1 / 2.4, 1], uL3: [.71, .15, 1 / 2.4, .9], uHi: [0, 0, 0, 0], uKae: 0, uKon: .36 };
