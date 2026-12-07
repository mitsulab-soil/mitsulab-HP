/* 胡蝶島 z2：地形から先に作る（2026-12-07 本人「自然の地形に沿ったゾーニングを三次元で」）
   x＝東、z＝南（北が -z）。単位 m。海面 SEA。 */
import LAYOUT from "./layout.json?v=4" with { type: "json" };
export const SEA = .7;
const fr = x => x - Math.floor(x);
const h2 = (i, j) => fr(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);
function vn(x, z) { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; }
export function fbm(x, z) { let s = 0, a = .5, f = 1; for (let k = 0; k < 4; k++) { s += a * vn(x * f + k * 17.3, z * f - k * 9.1); a *= .5; f *= 2.03; } return s / .9375; }
const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export function segD(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return [Math.hypot(x - ax - dx * t, z - az - dz * t), t]; }
export function plD(P, x, z) { let b = 1e9, bt = 0, L = 0, acc = 0; const Ls = []; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); Ls.push(l); L += l; } for (let i = 0; i < P.length - 1; i++) { const [d, t] = segD(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]); if (d < b) { b = d; bt = (acc + t * Ls[i]) / L; } acc += Ls[i]; } return [b, bt]; }

/* ---- 海岸：湾（南東＝浜）と入り江（東＝港）を海が削り、岬（北東＝灯台）が残る */
const bay = (a, c, w, k) => k * Math.exp(-(Math.atan2(Math.sin(a - c), Math.cos(a - c)) ** 2) / w);
const BAY0 = [21, 27], INLET0 = [41, -4], CAPE0 = [43, -27];
function coastR(a) {
  return 44 + 4 * Math.sin(2 * a + .7) + 2.5 * Math.sin(3 * a + 2.1) + 1.6 * Math.sin(5 * a + .4) + (fbm(Math.cos(a) * 2.5 + 4, Math.sin(a) * 2.5 + 7) - .5) * 9
    - bay(a, Math.atan2(BAY0[1], BAY0[0]), .05, 9)      /* 南東の湾：波の当たらない奥に浜 */
    - bay(a, Math.atan2(INLET0[1], INLET0[0]), .012, 9)  /* 東の入り江：深く狭い＝港 */
    + bay(a, Math.atan2(CAPE0[1], CAPE0[0]), .02, 8)     /* 北東の岬：尾根の先が海へ突き出す＝灯台 */
    + bay(a, Math.atan2(-30, -20), .08, 4);            /* 北西：岩山の背の崖 */
}
export const coastU0 = (x, z) => Math.hypot(x, z) / coastR(Math.atan2(z, x));

/* ---- 尾根：岩山（北西）から東の岬へ延びる主尾根と、南西の森の丘へ下る支尾根。鞍部が二つ */
const PEAK0 = [-20, -26];
const RIDGES = [ /* 点列：x, z, 高さ, 幅（尾根の肩・鞍部はここで決める） */
  [[-20, -26, 17, 11], [-8, -29, 15, 11], [4, -31, 13.5, 11] /* 尾根の肩：観測の塔 */, [16, -31, 11, 10], [28, -30, 9, 8], [38, -28, 6, 6], [45, -27, 3, 4]],
  [[-20, -26, 17, 11], [-28, -15, 11, 11], [-31, -8, 8.5, 11] /* 西の鞍部 */, [-34, 4, 13, 12], [-30, 18, 9, 12], [-24, 31, 4, 10]],
  [[-20, -26, 17, 11], [-26, -36, 12, 8], [-30, -41, 4, 6]],
  [[4, -31, 13.5, 9], [10, -22, 10, 8], [16, -14, 7.5, 7]] /* 南へ下る支尾根：研究所の高台 */,
  [[-34, 4, 13, 10], [-24, 8, 9, 8], [-16, 14, 5, 7]] /* 森の丘から東へ下る支尾根 */,
  [[47, 5, 4, 5], [45, 11, 7.5, 5], [40, 15, 4.5, 4.5]] /* 2026-12-07 東：港と浜を分ける小さな岬の丘（松林） */,
];
const RWK = +(globalThis.process?.env?.RWK ?? .3), SVW = +(globalThis.process?.env?.SVW ?? 8), RHK = +(globalThis.process?.env?.RHK ?? .25);
function ridgeH(x, z) {
  let h = 0; const w = (fbm(x / 9 + 3, z / 9 + 1) - .5) * 4;
  for (const R of RIDGES) for (let i = 0; i < R.length - 1; i++) {
    const [ax, az, ha, wa] = R[i], [bx, bz, hb, wb] = R[i + 1], [d, t] = segD(x + w, z - w * .5, ax, az, bx, bz), hh0 = ha + (hb - ha) * t, hh = hh0 * (1 - RHK * sm((hh0 - 6) / 9)), ww = (wa + (wb - wa) * t) * (1 + RWK * sm((hh0 - 6) / 9));
    h = Math.max(h, hh * Math.exp(-(d * d) / (2 * ww * ww)));
  }
  return h;
}
/* 岩山：頂の岩肌（崖と割れ目） */
function crag(x, z) { const dx = x - PEAK0[0], dz = z - PEAK0[1], r = Math.hypot(dx, dz); if (r > 9) return 0; const a = Math.atan2(dz, dx), rr = r / (1 + .15 * Math.sin(3 * a + 1) + .08 * Math.sin(7 * a)); return 3.5 * sm(1 - rr / 8) + 1.5 * sm(1 - rr / 3.5); }

/* ---- 流域：岩山の南面に降った水は谷筋に集まり、尾根にはさまれた窪み（谷の途中の平ら）に湖がたまる。
   湖からあふれた川は谷を下り、谷が山から出る所（扇頂）から扇状地を広げて南東の湾へ出る。 */
const LAKE0 = { x: -6, z: -9, a: 8, b: 5, rot: .45, lvl: 8.2 };
const RIVER_AXIS = [[-11, -17], [-9, -13], [-6, -9], [-1, -5], [3, 0], [7, 6], [11, 12], [15, 18], [18, 24], [21, 31]];
/* 蛇行：谷の軸の法線方向にずらす。湖の下流から振れ幅を増やし（上流は谷が狭く小さく）、河口の手前でまた細く直る */
const RIVER0 = (() => { const out = []; const n = RIVER_AXIS.length - 1; for (let k = 0; k <= 72; k++) { const t = k / 72, f = t * n, i = Math.min(n - 1, Math.floor(f)), g = f - i, [ax, az] = RIVER_AXIS[i], [bx, bz] = RIVER_AXIS[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), amp = t < .3 ? .4 : Math.min(2.6, .4 + (t - .3) * 6) * (t > .93 ? (1 - t) / .07 : 1); const o = amp * Math.sin(t * 26 + .6) + (fbm(t * 6, 2) - .5) * amp * .6; out.push([ax + dx * g - dz / L * o, az + dz * g + dx / L * o]); } return out; })();
const STREAM0 = [[-27, -14], [-21, -12], [-15, -10], [-10, -9]];
const FAN0 = [7, 6], FAN_G = .022 /* 1 単位あたり＝世界で約 1/55 */, FAN_H = 1.95;
/* 2026-12-07 川① 渓流：岩山の西の崖の下の湧き水から、湖を通らずに西の海へ落ちる短く急な沢 */
const TORRENT0 = [[-28, -28.5], [-31, -29.5], [-34, -29], [-37, -27.6], [-40, -26.6], [-43, -26.2], [-46.5, -26], [-50, -26]];
/* 川床の設計（2026-12-07）：区間ごとに河床勾配の幅を守る。上流から下流へだんだん緩く、逆向きにしない。
   山の渓流 1/10〜1/50（越える所は滝）→ 扇状地 1/50〜1/200（越える所は落差工）→ 下流 1/200〜1/1000 → 河口はほぼ平ら。
   勾配は世界の長さ（K 倍した m）で測る。落差（滝・落差工）は FALLS に記録する。 */
export const FALLS = { river: [], torrent: [] };
function designBed(P, n, kind) {
  const pts = profile(P, n), g = pts.map(([x, z]) => H0(x, z, 1)), sw = [0];
  for (let k = 1; k < pts.length; k++) sw.push(sw[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) * 1.2);
  const N = pts.length, bed = new Array(N), cls = new Array(N), fl = FALLS[kind]; fl.length = 0;
  const lk = pts.map(([x, z]) => kind === "river" && lakeU0(x, z) < 1), kIn = lk.indexOf(true), kOut = lk.lastIndexOf(true);
  let apex = N, low = N, mouth = N;
  if (kind === "river") { let b = 1e9; for (let k = kOut + 1; k < N; k++) { const d = Math.hypot(pts[k][0] - FAN0[0], pts[k][1] - FAN0[1]); if (d < b) { b = d; apex = k } } for (let k = apex; k < N; k++) if (coastU0(...pts[k]) > .8) { low = k; break } }
  for (let k = 0; k < N; k++) if (kind === "river" ? coastU0(...pts[k]) > .95 : false) { mouth = k; break }
  if (low > mouth) low = mouth;
  const mouthLvl = SEA - .35, L0 = mouthLvl + (sw[mouth] - sw[low]) / 300;
  const step = (k, lo, hi, tgt, lab) => { const ds = sw[k] - sw[k - 1], p = bed[k - 1], cLo = p - lo * ds, cHi = p - hi * ds; if (tgt >= cLo) return cLo; if (tgt >= cHi) return tgt; if (cHi - tgt > 1.2) { fl.push([k, +sw[k].toFixed(1), +(p - tgt).toFixed(2), lab]); return tgt } return cHi; }; /* 滝は 1.2 m を超える段だけ（あいだは 1/10 の瀬と淵） */
  let fan = null; const sShore = (() => { for (let k = 0; k < N; k++) if (coastU0(...pts[k]) >= 1) return sw[k]; return sw[N - 1]; })();
  if (kind === "torrent") for (let k = 0; k < N; k++) if (sw[k] >= sShore - 8) { mouth = low = k; break }
  bed[0] = kind === "river" ? Math.min(g[0] - .8, LAKE0.lvl + +(globalThis.process?.env?.RHEAD ?? 4)) : g[0] - .8; cls[0] = "渓流";   /* 湖へ入る小さな沢の頭は、湖面の少し上から */
  for (let k = 1; k < N; k++) {
    if (k >= kIn && k <= kOut && kIn >= 0) { const t = LAKE0.lvl - .2; if (bed[k - 1] - t > .25) fl.push([k, +sw[k].toFixed(1), +(bed[k - 1] - t).toFixed(2), "滝（湖へ）"]); bed[k] = Math.min(bed[k - 1], t); cls[k] = "湖"; continue; }
    if (k < apex && k < mouth) { const t = kIn >= 0 && k < kIn ? Math.max(g[k] - .8, LAKE0.lvl - .2 + (sw[kIn] - sw[k]) / 50) : kind === "river" && k > kOut ? Math.min(g[k] - .8, LAKE0.lvl - .2 - (LAKE0.lvl - .2 - (g[apex] - .7)) * (sw[k] - sw[kOut]) / (sw[apex] - sw[kOut])) : g[k] - .8; bed[k] = step(k, 1 / 50, 1 / 10, t, "滝"); cls[k] = "渓流"; continue; }
    if (k < low) { /* 扇状地：1/80 の流れに、0.6 m 以下の落差工を等間隔に置いて下流の高さへつなぐ */
      if (!fan) { const b0 = bed[k - 1], Lf = sw[low] - sw[k - 1], E = b0 - L0 - Lf / 80, nn = E > 0 ? Math.ceil(E / .6) : 0; fan = { b0, s0: sw[k - 1], Lf, E, nn, sl: E > 0 ? 1 / 80 : Math.min(1 / 50, Math.max(1 / 200, (b0 - L0) / Lf)), c: 0 }; }
      const q = (sw[k] - fan.s0) / fan.Lf, c = fan.nn ? Math.min(fan.nn, Math.floor(q * fan.nn + .5)) : 0; bed[k] = fan.b0 - (sw[k] - fan.s0) * fan.sl - (fan.nn ? fan.E * c / fan.nn : 0); if (c > fan.c) { fl.push([k, +sw[k].toFixed(1), +(fan.E / fan.nn).toFixed(2), "落差工"]); fan.c = c; } cls[k] = "扇状地"; continue; }
    if (k < mouth) { if (k === low && bed[k - 1] - L0 > .02) { fl.push([k, +sw[k].toFixed(1), +(bed[k - 1] - L0).toFixed(2), "落差工"]); bed[k] = L0; } else bed[k] = bed[k - 1] - (sw[k] - sw[k - 1]) / 300; cls[k] = "下流"; continue; }
    if (kind === "torrent") { const t = SEA - .25 + (sShore - sw[k]) / 10; if (k === mouth && bed[k - 1] - t > .02) fl.push([k, +sw[k].toFixed(1), +(bed[k - 1] - t).toFixed(2), "滝（浜の手前）"]); bed[k] = Math.max(SEA - 1.5, Math.min(k === mouth ? t : bed[k - 1], t)); cls[k] = "河口（礫の浜 1/10）"; continue; }
    if (k === mouth && bed[k - 1] - mouthLvl > .02) { fl.push([k, +sw[k].toFixed(1), +(bed[k - 1] - mouthLvl).toFixed(2), "落差工"]); bed[k] = mouthLvl; } else bed[k] = Math.max(SEA - .6, (k === mouth ? mouthLvl : bed[k - 1]) - (sw[k] - sw[k - 1]) / 2000); cls[k] = "河口";
  }
  return { bed, cls, sw, pts };
}
let RD = null, TD = null, GZ = [2, 2];
const rdz = () => RD || (RD = designBed(RIVER0, 160, "river"), (() => { const c = RD.cls, n = c.length - 1; GZ = [c.lastIndexOf("湖") / n, c.indexOf("扇状地") / n]; })(), RD), tdz = () => TD || (TD = designBed(TORRENT0, 80, "torrent"));
const at = (A, t) => { const f = Math.max(0, Math.min(1, t)) * (A.length - 1), i = Math.min(A.length - 2, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); };
const torW0 = t => .7 + t * .9;
const TSHORE = (() => { const P = profile(TORRENT0, 200); for (const p of P) if (coastU0(...p) >= 1) return p; return P[P.length - 1]; })();   /* 渓流の河口（汀線） */
export const lakeU0 = (x, z) => { const dx = x - LAKE0.x, dz = z - LAKE0.z, c = Math.cos(LAKE0.rot), s = Math.sin(LAKE0.rot), ex = (dx * c + dz * s) / LAKE0.a, ez = (-dx * s + dz * c) / LAKE0.b, a = Math.atan2(ez, ex); return Math.hypot(ex, ez) / (1 + .09 * Math.sin(3 * a + .8) + .06 * Math.sin(5 * a + 2) + .14 * Math.exp(-((Math.atan2(Math.sin(a - 2.4), Math.cos(a - 2.4))) ** 2) / .03) /* 沢の入る入り江 */ - .1 * Math.exp(-((Math.atan2(Math.sin(a + .9), Math.cos(a + .9))) ** 2) / .02) /* 小さな岬 */ + (fbm(Math.cos(a) * 2 + 6, Math.sin(a) * 2 + 3) - .5) * .18); };
function base(x, z) {
  const u = coastU0(x, z);
  return 1.5 + 5 * sm((1 - u) / .7) + (fbm(x / 16 + 3, z / 16) - .5) * 1.6 + ridgeH(x, z) + crag(x, z);
}
/* 川床：谷筋に沿って地面を測り、下流へ必ず下がるように（湖の区間は水平） */
function profile(P, n) { const pts = []; let L = 0; const seg = []; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seg.push(l); L += l; } for (let k = 0; k <= n; k++) { let s = k / n * L, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; } const f = Math.min(1, s / seg[i]); pts.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]); } return pts; }
const RVP = profile(RIVER0, 120), BED = (() => { const b = RVP.map(([x, z]) => base(x, z) - 1.2); for (let k = 1; k < b.length; k++) b[k] = Math.min(b[k], b[k - 1] - .02); for (let k = 0; k < b.length; k++) { const [x, z] = RVP[k]; if (lakeU0(x, z) < 1.15) b[k] = LAKE0.lvl - .2; } for (let k = 1; k < b.length; k++) b[k] = Math.min(b[k], b[k - 1]); const end = b.length - 1; for (let k = 0; k <= end; k++) { const t = k / end; b[k] = Math.max(b[k], SEA - .5 + (1 - t) * 0); } for (let r = 0; r < 4; r++) for (let k = 1; k < end; k++) if (lakeU0(...RVP[k]) >= 1.15) b[k] = Math.min(b[k - 1], (b[k - 1] + b[k] + b[k + 1]) / 3); return b; })();
const bedAt0 = t => { const f = t * (BED.length - 1), i = Math.min(BED.length - 2, Math.floor(f)); return BED[i] + (BED[i + 1] - BED[i]) * (f - i); };
const riverW0 = t => 1.2 + t * 2.6;
const STP = profile(STREAM0, 40), SBED = (() => { const b = STP.map(([x, z]) => base(x, z) - .8); for (let k = 1; k < b.length; k++) b[k] = Math.min(b[k], b[k - 1] - .05); b[b.length - 1] = Math.min(b[b.length - 1], LAKE0.lvl - .2); for (let k = b.length - 2; k >= 0; k--) b[k] = Math.max(b[k], b[k + 1] + .05); return b; })();
/* 源頭の後ろ（流れの始まりより上手）は、離れるほど削りを弱める（直線の縁を作らない） */
const behindW = (P, x, z, L) => { const dx = P[1][0] - P[0][0], dz = P[1][1] - P[0][1], b = -((x - P[0][0]) * dx + (z - P[0][1]) * dz) / Math.hypot(dx, dz); return 1 - sm(b / L); };
const valley = (h, bed, d, W) => { const s = sm(d / W); return bed + (h - bed) * (s * s * .3 + s * .7); };

/* ---- 2026-12-07 2 巡目：岩山の崖・崖錐・沖積錐 */
const SCARP0 = [[-24.6, -31.8], [-25.7, -29.6], [-26.1, -27], [-25.9, -24.4], [-25, -22.2]];
const SC_DROP = 7;   /* 崖の高さ（m、中ほど）。両端は低く */
const SC_TOP = (() => profile(SCARP0, 40).map(([x, z]) => base(x, z)))();
const TALUS0 = [[-26.9, -30.6, .55], [-27.3, -25.9, .5], [-26.4, -23.2, .42]];   /* 錐の頂（x, z, 崖のどこまで石が積もるか＝崖の高さの割合） */
const TAN_T = 1.2 * .62;   /* 崖錐の面：世界で tan 32°（1 単位＝1.2 m） */
function scarpSide(x, z) { let best = 1e9, sg = 1, bt = 0, acc = 0, L = 0; const n = SCARP0.length - 1, Ls = []; for (let i = 0; i < n; i++) { const l = Math.hypot(SCARP0[i + 1][0] - SCARP0[i][0], SCARP0[i + 1][1] - SCARP0[i][1]); Ls.push(l); L += l; } for (let i = 0; i < n; i++) { const [ax, az] = SCARP0[i], [bx, bz] = SCARP0[i + 1], [d, t] = segD(x, z, ax, az, bx, bz); if (d < best) { best = d; bt = (acc + t * Ls[i]) / L; sg = Math.sign((bx - ax) * (z - az) - (bz - az) * (x - ax)) || 1; } acc += Ls[i]; } return [best * sg, bt]; }
function talusApex([cx, cz, f]) { const [, tc] = scarpSide(cx, cz); return at(SC_TOP, tc) - SC_DROP * Math.pow(Math.sin(Math.PI * tc), .6) * (1 - f); }
/* 測る道具のため：崖錐・沖積錐・扇状地の面（世界の座標・m） */
export const landforms = () => ({ talus: TALUS0.map(c => ({ x: c[0] * K, z: c[1] * K, apex: talusApex(c), tan: TAN_T / 1.2 })), alluvial: ({ x: ACONE0[0] * K, z: ACONE0[1] * K, apex: AC_H, tan: ACONE_TAN / 1.2, dir: ACONE_DIR }), fan: { x: FAN0[0] * K, z: FAN0[1] * K, apex: FAN_H, tan: FAN_G / 1.2 } });
/* 岩場（崖・頂の岩肌・海の崖）：測る道具で斜面を分けるため（世界の座標） */
export const rockZone = (x, z) => { const u = x / K, v = z / K; if (Math.hypot(u - PEAK0[0], v - PEAK0[1]) < 8) return "頂の岩肌"; const [sd, t] = scarpSide(u, v); if (sd > -1.6 && sd < 2.6 && t > 0 && t < 1) return "西の崖"; if (coastU0(u, v) > .72) return "海の崖・磯"; return ""; };
function cliffTalus(x, z, h) {
  const [sd, t] = scarpSide(x, z), out = sd + (fbm(x * .9 + 11, z * .9 - 3) - .5) * 1.1;   /* 正＝崖の外（西）。線をゆらす */
  if (out > -2 && t > -.01 && t < 1.01) { const top = at(SC_TOP, t), drop = SC_DROP * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), .6), low = top - drop - Math.max(0, out) * .3, w = sm((out + .4) / 1.4) * sm((t + .02) / .12) * sm((1.02 - t) / .12); h = h * (1 - w) + Math.min(h, low) * w; }
  for (const c of TALUS0) { const [cx, cz] = c, apex = talusApex(c), r = Math.hypot(x - cx, z - cz) * (1 + (fbm(x * 1.3 - 5, z * 1.3 + 2) - .5) * .06); if (r > 14) continue; const [sd2] = scarpSide(x, z); if (sd2 < -.3) continue; const cone = apex - r * TAN_T; if (cone > h) h = h + (cone - h) * sm((sd2 + .3) / .8); }
  return h;
}
/* 沖積錐：研究所の丘（岩山から南へ下る支尾根）の東の肩を刻む小さな急な沢（GULLY）が、扇状地の面へ出る所に積もる錐（5〜15°）。
   錐は積もるだけ（丘は削らない）。沢は錐の上を浅く刻んで扇の面へ消える */
const GULLY0 = [[15.4, -12.2], [16.6, -10.1], [17.9, -8.1], [19.2, -6.0], [20.4, -4.5]];
const ACONE0 = [20.4, -4.5], ACONE_DIR = Math.atan2(4.6, 3.6), ACONE_TAN = 1.2 * .2, AC_H = 4.5;   /* 頂の高さ（m）・面は世界で約 12° */
let GL = null;
function alluvialCone(x, z, h, noCh) {
  if (!GL) { const P = profile(GULLY0, 30); GL = { top: base(...GULLY0[0]) - .6 }; }
  { const [d, t] = plD(GULLY0, x, z); if (d < 5 && t > .0) { const floor = GL.top + (AC_H - .2 - GL.top) * t, v = floor + d * 1.2 * .75 + (fbm(x * 1.5, z * 1.5 + 9) - .5) * .2, wB = behindW(GULLY0, x, z, 1.5) * sm((5 - d) / 1.5); if (v < h) h = h + (v - h) * wB; } }
  const dx = x - ACONE0[0], dz = z - ACONE0[1], r = Math.hypot(dx, dz); if (r > 15) return h;
  const a = Math.atan2(dz, dx) - ACONE_DIR, e = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), w = sm((1.45 - e) / .55) * sm((15 - r) / 3);
  const cone = AC_H - r * ACONE_TAN * (1 + (fbm(x * 1.1 + 4, z * 1.1 - 8) - .5) * .05);
  if (w > 0 && cone > h) h = h + (cone - h) * w;
  if (!noCh && w > 0) { const lx = Math.cos(ACONE_DIR), lz = Math.sin(ACONE_DIR), along = dx * lx + dz * lz, off = Math.abs(-dx * lz + dz * lx + Math.sin(along * .9) * .5); if (along > 0 && off < 1) h -= .25 * sm(1 - off) * sm(1 - along / 10); }
  return h;
}
/* 流路の床（旧）：2026-12-07 から designBed の値を使う */
let CHB = null; function chBedOld(t) { if (!CHB) { CHB = RVP.map(([x, z], k) => { const tt = k / (RVP.length - 1); return tt < .3 ? BED[k] : Math.max(BED[k], H0(x, z, 1) - 1.05); }); for (let k = 1; k < CHB.length; k++) CHB[k] = Math.min(CHB[k], CHB[k - 1] - .01); } const f = t * (CHB.length - 1), i = Math.min(CHB.length - 2, Math.floor(f)); return CHB[i] + (CHB[i + 1] - CHB[i]) * (f - i); }
function chBed(t) { return at(rdz().bed, t); }
const TER = base(15, -15);
const LAB0 = [15, -15];

/* 町の敷地（世界の長さ。x 東・z 南）。二つの楕円の和＝扇の西の面と川の東の平地。川は町の中を流れる */
const TOWN_PADS = [[-8, 20, 26, 16, 0.3], [29, 4, 22, 21, 0]];
export function townW(X, Z) { let k = 0; for (const [cx, cz, a, b, r] of TOWN_PADS) { const c = Math.cos(r), s = Math.sin(r), dx = X - cx, dz = Z - cz, u = Math.hypot((dx * c + dz * s) / a, (-dx * s + dz * c) / b) + (fbm(X / 9 + 4, Z / 9 - 2) - .5) * .25; k = Math.max(k, sm((1.25 - u) / .5)); } return k; }
function townPad(x, z, h) { const X = x * 1.2, Z = z * 1.2, k = townW(X, Z); if (k <= 0) return h; const tp = SEA + 2.3 - Z * .02 - Math.max(0, X - 20) * .012 + (fbm(X / 11 + 7, Z / 11 + 1) - .5) * .35; return h * (1 - k) + tp * k; }
function H0(x, z, noCh) {
  const u = coastU0(x, z);
  if (u > 1.4) return SEA - 7;
  let h = base(x, z);
  /* 2026-12-07 2 巡目 扇状地：谷が山から出る所（扇頂）から、扇の形に広がるゆるい円錐の面（世界の長さで約 1/55）。
     扇頂の高さは汀線から逆算（扇の端で海面＋約 0.5 m）。扇の外へは横の距離でなめらかにつなぐ（角度で切らない） */
  { const dx = x - FAN0[0], dz = z - FAN0[1], d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), e = Math.max(0, -.6 - a, a - 2.7), lat = e > 1.4 ? 1e9 : d * Math.sin(e) + e * 2; if (d < 36) { const fanH = FAN_H - d * FAN_G + (fbm(x / 7 + 2, z / 7 + 5) - .5) * .12, k = sm((36 - d) / 10) * (e > 1.4 ? sm(1 - d / 2.5) : sm(1 - lat / 9)) * sm((.95 - coastU0(x, z)) / .3); if (h > fanH || k > .3) h = h * (1 - k) + fanH * k; } }
  /* 2026-12-07 3 巡目 町の敷地：扇状地の西の面と、川の東の平地を、ゆるい一枚の傾き（南の海へ約 1/50）に造成する。
     段にせず、縁は周りの地形へ広い帯でなだらかにすりつける（本人「町はある程度のエリアに」「段丘状にしない」） */
  h = townPad(x, z, h);
  /* 2026-12-07 2 巡目 沖積錐：研究所の丘の東の小さな沢の出口（扇の面に重ねる） */
  if (!globalThis.process?.env?.NOCONE) h = alluvialCone(x, z, h, noCh);
  /* 谷：川と沢が削った谷。上流は狭く、扇頂から下は広く浅い（扇状地・氾濫原） */
  { const [d0, t0] = plD(RIVER_AXIS, x, z), W = t0 < .35 ? 6 + t0 * 10 : 9.5 - (t0 - .35) * 8, bed0 = bedAt0(t0) + .6; if (d0 < W && h > bed0) h = valley(h, bed0, d0, W) * (1 - sm((t0 - .3) / .12)) + h * sm((t0 - .3) / .12);   /* 扇頂から下は谷を刻まない（扇の面のまま、流路だけ浅く） */
    /* 流路：蛇行の線に沿って浅く刻む。曲がりの外側は深く、内側は砂州で浅い */
    const [d, t] = noCh ? [1e9, 0] : plD(RIVER0, x, z); if (d < 18 && lakeU0(x, z) > 1) { /* 2026-12-07 流路：床は設計の河床（曲がりの外側を少し深く）、岸は 1:2.5（1:2 より緩く）。世界の長さで 1:2.5＝縦 1 に横 2.5 m */ const bw = riverW0(t) * .5 + .25, e = .002, [dn] = plD(RIVER0, x + e, z), side = Math.sign(dn - d) || 1, curv = Math.sin(t * 26 + .6) * (t < .3 ? .2 : 1), bed = chBed(t) - .3 * Math.max(0, curv * side) * sm(1 - d / bw); const bank = bed + Math.max(0, d - bw) * 1.2 / (t > GZ[0] && t < GZ[1] ? 1.6 : 2.5), wB = behindW(RIVER0, x, z, 8) * sm((18 - d) / 5); h = h * (1 - wB) + (d < bw ? bed : Math.min(h, bank)) * wB; } }
  { const [d, t] = plD(STREAM0, x, z); if (d < 14) { const f = t * (SBED.length - 1), i = Math.min(SBED.length - 2, Math.floor(f)), bed = SBED[i] + (SBED[i + 1] - SBED[i]) * (f - i); if (h > bed) { const wB = behindW(STREAM0, x, z, 3); h = h * (1 - wB) + valley(h, bed, d, SVW) * wB; } } }
  /* 2026-12-07 2 巡目 岩山の西の崖（岩場）と崖錐：崖の線より外（西）は一段低く、崖の下に崩れた石が三つの錐を作って重なる（30〜35°） */
  h = cliffTalus(x, z, h);

  /* 2026-12-07 川① 渓流：床は設計の河床、岸は 1:2.2 */
  if (!noCh) { const [d, t] = plD(TORRENT0, x, z); if (d < 11) { const bw = torW0(t) * .5 / 1.2 + .15, bed = at(tdz().bed, t), bank = bed + Math.max(0, d - bw) * 1.2 / 2.2, wB = behindW(TORRENT0, x, z, 2.5) * sm((11 - d) / 4); h = h * (1 - wB) + (d < bw ? Math.min(h, bed) : Math.min(h, bank)) * wB; } }
  /* 湖：窪みに水がたまる（湖底はゆるく深くなる） */
  { const l = lakeU0(x, z); if (l < 1.25) { const k = sm((1.25 - l) / .35); h = h * (1 - k) + Math.min(h, LAKE0.lvl - .25 - 2 * sm((1 - l) / .7)) * k; } }
  /* 段丘：研究所の高台（扇状地の北の、一段高い古い平ら） */
  { const d = Math.hypot((x - 15) / 6, (z + 15) / 5); if (d < 3.2) { const k = sm((3.2 - d) / 2.9) * .4; h = h * (1 - k) + (TER - (z + 15) * .05) * k; } }   /* 2026-12-07 仕上げ：平らな段にせず、ゆるい傾きの肩に */
  /* 海岸：湾の奥はゆるい砂浜、入り江は深く、北西は岩山の崖（垂直にはしない） */
  const db = Math.hypot(x - BAY0[0], z - BAY0[1]), beach = sm(1 - db / 18), cliff = sm(1 - Math.hypot(x + 22, z + 36) / 22);
  const cw = .2 - cliff * .1 + beach * .12, coast = sm((u - (1 - cw)) / (cw + .06));
  if (coast > 0) { const sea = SEA - 1.5 - Math.max(0, u - 1) * (beach > .3 ? 14 : 30); h = h * (1 - coast) + sea * coast; if (beach > .1) h = Math.min(h, SEA + .3 + (1 - u) * 18 + (1 - beach) * 6); }
  /* 2026-12-07 浜の勾配（世界の長さで測る）：湾の奥は前浜 1/35 の細かい砂の浜、渓流の河口は 1/10 の小石まじりの浜。海側も同じ勾配で沖へ下がる */
  { const Rc = coastR(Math.atan2(z, x)) * 1.2;
    const shore = (slope, wgt, back, us) => { if (wgt <= 0) return; const dIn = (us - u) * Rc, /* 汀線（u＝us）から陸側への距離（m） */ tl = SEA + Math.min(dIn, back) * slope + Math.max(0, dIn - back) * .14, tg = dIn > 0 ? (dIn < back ? tl : Math.min(h, tl)) : (dIn > -14 ? SEA + dIn * slope : SEA - 14 * slope + (dIn + 14) * .12); h = h * (1 - wgt) + Math.max(dIn > 0 ? -1e9 : SEA - 6, tg) * wgt; };
    shore(1 / 35, sm((1 - db / 26) * 1.8) * sm((u - .45) / .2), 20, .93);
    const dm = Math.hypot(x - TSHORE[0], z - TSHORE[1]); shore(1 / 10, sm(1 - dm / 13) * sm((u - .5) / .25), 9, 1); }
  return h;
}

/* ---- 1.2 倍に広げる（約 100×85 m）。高さはそのまま＝勾配はゆるむ */
export const K = 1.2;
const sc = P => P.map(([x, z]) => [x * K, z * K]);
export const Hraw = (x, z) => H0(x / K, z / K);   /* 道の切り盛りの前の地形（道を引く道具はこれを使う） */
export const H = (x, z) => roadAdj(x, z, H0(x / K, z / K));
export const lakeU = (x, z) => lakeU0(x / K, z / K);
export const coastU = (x, z) => coastU0(x / K, z / K);
export const LAKE = { ...LAKE0, x: LAKE0.x * K, z: LAKE0.z * K, a: LAKE0.a * K, b: LAKE0.b * K };
export const RIVER = sc(RIVER0), STREAM = sc(STREAM0), FAN = sc([FAN0])[0], BAY = sc([BAY0])[0], INLET = sc([INLET0])[0], CAPE = sc([CAPE0])[0], PEAK = sc([PEAK0])[0], LAB = sc([LAB0])[0];
export const riverW = t => riverW0(t) * K;
export const bedAt = t => chBed(t);
export const TORRENT = sc(TORRENT0), torW = t => torW0(t), torBed = t => at(tdz().bed, t);
export const bedInfo = () => ({ river: rdz(), torrent: tdz() });

/* ---- 2026-12-07 道の縦断：layout.json の道を 1 m ごとの点の網にし、縦断勾配 9% 以内（やむを得ない所は 12%）に均した高さを決め、
   道の幅は平らに、外は盛土 1:1.5・切土 1:1.0 の法面で地形へつなぐ。神社の石段（祠のまわり 11 m）は階段として均さない。橋（川・湖の上）は地形を触らない。 */
const SP_DEV = +(globalThis.process?.env?.SPD ?? 3), ROAD_W = 1.4, G_STD = .088, G_SP = .118;
const wetW = (x, z) => { const [d, t] = plD(RIVER, x, z); if (d < riverW(t) * .5 + 1.2 || lakeU(x, z) < 1.06) return 1; const [d2, t2] = plD(TORRENT, x, z); return d2 < torW(t2) * .5 + 1 ? 1 : 0; };
export const isStair = (x, z) => Math.hypot(x - PEAK[0], z - PEAK[1]) < 11;
const ROAD = (() => {
  const nodes = [], hash = new Map(), key = (i, j) => i + "," + j, cell = .8, adj = [];
  const node = (x, z) => { const i = Math.floor(x / cell), j = Math.floor(z / cell); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = hash.get(key(i + a, j + b)); if (L) for (const n of L) if (Math.hypot(nodes[n].x - x, nodes[n].z - z) < .75) return n; } const n = nodes.length; nodes.push({ x, z }); adj.push([]); const k = key(i, j); (hash.get(k) || hash.set(k, []).get(k)).push(n); return n; };
  const edges = [];
  for (const P of LAYOUT.paths) { let prev = node(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(l / 1)); for (let q = 1; q <= m; q++) { const n = node(ax + (bx - ax) * q / m, az + (bz - az) * q / m); if (n !== prev) { const L = Math.hypot(nodes[n].x - nodes[prev].x, nodes[n].z - nodes[prev].z); adj[n].push([prev, L]); adj[prev].push([n, L]); edges.push([prev, n]); prev = n; } } } }
  for (const o of nodes) { o.raw = Hraw(o.x, o.z); o.wet = wetW(o.x, o.z) || o.raw < SEA + .3; o.st = isStair(o.x, o.z); }
  const solve = gOf => { const run = sgn => { const D = nodes.map(o => o.wet ? 1e9 : sgn * o.raw), done = new Uint8Array(nodes.length), Q = []; const push = (v, n) => { Q.push([v, n]); let i = Q.length - 1; while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= Q[i][0]) break; [Q[p], Q[i]] = [Q[i], Q[p]]; i = p; } }; const pop = () => { const r = Q[0], e = Q.pop(); if (Q.length) { Q[0] = e; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < Q.length && Q[a][0] < Q[m][0]) m = a; if (b < Q.length && Q[b][0] < Q[m][0]) m = b; if (m === i) break; [Q[m], Q[i]] = [Q[i], Q[m]]; i = m; } } return r; }; D.forEach((v, n) => v < 1e8 && push(v, n)); while (Q.length) { const [v, n] = pop(); if (done[n]) continue; done[n] = 1; for (const [m, L] of adj[n]) { const w = v + L * gOf(n, m); if (w < D[m]) { D[m] = w; push(w, m); } } } return D.map(v => sgn * v); }; const U = run(1), Lo = run(-1); return nodes.map((o, n) => (U[n] + Lo[n]) / 2); };
  const sp = new Uint8Array(nodes.length), gOf = (a, b) => nodes[a].st || nodes[b].st ? 5 : sp[a] || sp[b] ? G_SP : G_STD;
  let y = solve(gOf);
  for (let it = 0; it < 2; it++) { let ch = 0; nodes.forEach((o, n) => { if (!o.wet && !sp[n] && Math.abs(y[n] - o.raw) > SP_DEV) { sp[n] = 1; for (const [m] of adj[n]) sp[m] = 1; ch++; } }); if (!ch) break; y = solve(gOf); }
  nodes.forEach((o, n) => { o.y = y[n]; o.sp = sp[n]; });
  const segs = [], grid = new Map(), gc = 3;
  for (const [a, b] of edges) { const A = nodes[a], B = nodes[b]; if (A.wet || B.wet) continue; const dev = Math.max(Math.abs(A.y - A.raw), Math.abs(B.y - B.raw), Math.abs((A.y + B.y) / 2 - Hraw((A.x + B.x) / 2, (A.z + B.z) / 2))), r = ROAD_W + Math.max(3.4, dev * 3.6) + .8, sg = { A, B, r }; segs.push(sg);
    for (let i = Math.floor((Math.min(A.x, B.x) - r) / gc); i <= Math.floor((Math.max(A.x, B.x) + r) / gc); i++) for (let j = Math.floor((Math.min(A.z, B.z) - r) / gc); j <= Math.floor((Math.max(A.z, B.z) + r) / gc); j++) { const k = i + "," + j; (grid.get(k) || grid.set(k, []).get(k)).push(sg); } }
  return { nodes, segs, grid, gc };
})();
export const roadNodes = () => ROAD.nodes;
function roadAdj(x, z, h) {
  const L = ROAD.grid.get(Math.floor(x / ROAD.gc) + "," + Math.floor(z / ROAD.gc)); if (!L || h < SEA - 1) return h;
  const hit = []; for (const s of L) { const [d, t] = segD(x, z, s.A.x, s.A.z, s.B.x, s.B.z); if (d < s.r) hit.push([d, s.A.y + (s.B.y - s.A.y) * t, s.r]); }
  if (!hit.length || wetW(x, z)) return h;
  hit.sort((p, q) => q[0] - p[0]);
  /* 2026-12-07 仕上げ：法面を平らな帯＋直線の斜面にせず、周りの地形へなだらかにすりつける（上は凸・下は凹の S 字）。段々に見えないように。12-07 最後：すりつけの幅を差の 4.5 倍（平均 1:4.5 の草の斜面）にし、届く範囲 r も広げて縁で切れない（切れ目が段の縁に見えていた） */
  /* 道ごとに順に上書きせず、重みで平均する（上書きの継ぎ目が段の縁の線になっていた）。すりつけの幅は届く範囲 r の内側で必ず 0 になる */
  { let bd = ROAD_W, y = null; for (const [d, yy] of hit) if (d <= bd) { bd = d; y = yy; } if (y !== null) return y; }   /* 道の上は道の高さそのもの（勾配を変えない） */
  let ws = 0, num = 0, den = 0; for (const [d, yy, r] of hit) { const R = Math.min(r - ROAD_W - .05, Math.max(3, Math.abs(h - yy) * 3.2)), w = d <= ROAD_W ? 1 : 1 - sm((d - ROAD_W) / R); if (w <= 0) continue; const q = w * w * w; num += yy * q; den += q; ws = Math.max(ws, w); }
  return den ? h * (1 - ws) + (num / den) * ws : h;
}
/* 湖の岸線：水面の高さの等高線をたどる（水面の形を岸に合わせる） */
export function lakeShore(n = 96) { const pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a); let r = 0; for (; r < 25; r += .1) { const x = LAKE.x + dx * r, z = LAKE.z + dz * r; if (H(x, z) > LAKE.lvl || lakeU(x, z) > 1.12) break; } pts.push([LAKE.x + dx * (r - .05), LAKE.z + dz * (r - .05)]); } return pts; }

/* 浅瀬と葦原：湖岸から水深 0.4 m までの帯と、流れの出入り口のまわり（植える所の候補） */
export function reedSpots(step = 1.2) { const o = []; for (let x = LAKE.x - 16; x < LAKE.x + 16; x += step) for (let z = LAKE.z - 12; z < LAKE.z + 12; z += step) { const h = H(x, z), dep = LAKE.lvl - h; if (dep > -.15 && dep < .4 && lakeU(x, z) < 1.25) o.push([x, z, +dep.toFixed(2)]); } return o; }
