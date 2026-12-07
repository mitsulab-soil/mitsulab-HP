/* 胡蝶島 z2：地形から先に作る（2026-12-07 本人「自然の地形に沿ったゾーニングを三次元で」）
   x＝東、z＝南（北が -z）。単位 m。海面 SEA。 */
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
function ridgeH(x, z) {
  let h = 0; const w = (fbm(x / 9 + 3, z / 9 + 1) - .5) * 4;
  for (const R of RIDGES) for (let i = 0; i < R.length - 1; i++) {
    const [ax, az, ha, wa] = R[i], [bx, bz, hb, wb] = R[i + 1], [d, t] = segD(x + w, z - w * .5, ax, az, bx, bz), hh = ha + (hb - ha) * t, ww = wa + (wb - wa) * t;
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
const FAN0 = [7, 6];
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
const valley = (h, bed, d, W) => { const s = sm(d / W); return bed + (h - bed) * (s * s * .3 + s * .7); };

/* 流路の床：扇頂から下は扇の面から 1 m ほど下。どこでも下流へ必ず下がる */
let CHB = null; function chBed(t) { if (!CHB) { CHB = RVP.map(([x, z], k) => { const tt = k / (RVP.length - 1); return tt < .3 ? BED[k] : Math.max(BED[k], H0(x, z, 1) - 1.05); }); for (let k = 1; k < CHB.length; k++) CHB[k] = Math.min(CHB[k], CHB[k - 1] - .01); } const f = t * (CHB.length - 1), i = Math.min(CHB.length - 2, Math.floor(f)); return CHB[i] + (CHB[i + 1] - CHB[i]) * (f - i); }
const TER = base(15, -15);
const LAB0 = [15, -15];
function H0(x, z, noCh) {
  const u = coastU0(x, z);
  if (u > 1.4) return SEA - 7;
  let h = base(x, z);
  /* 扇状地：扇頂から南東へ、ゆるい円錐の面（勾配 約 5%）。尾根の足もとへは、なめらかにつなぐ */
  { const dx = x - FAN0[0], dz = z - FAN0[1], d = Math.hypot(dx, dz), a = Math.atan2(dz, dx); if (d < 34 && a > -.6 && a < 2.7) { const fanH = 6.9 - d * .062 + (fbm(x / 7 + 2, z / 7 + 5) - .5) * .5, k = sm((34 - d) / 10) * sm((a + .6) / .5) * sm((2.7 - a) / .5) * sm((.9 - coastU0(x, z)) / .32); if (h > fanH || k > .3) h = h * (1 - k) + fanH * k; } }
  /* 谷：川と沢が削った谷。上流は狭く、扇頂から下は広く浅い（扇状地・氾濫原） */
  { const [d0, t0] = plD(RIVER_AXIS, x, z), W = t0 < .35 ? 6 + t0 * 10 : 9.5 - (t0 - .35) * 8, bed0 = bedAt0(t0) + .6; if (d0 < W && h > bed0) h = valley(h, bed0, d0, W) * (1 - sm((t0 - .3) / .12)) + h * sm((t0 - .3) / .12);   /* 扇頂から下は谷を刻まない（扇の面のまま、流路だけ浅く） */
    /* 流路：蛇行の線に沿って浅く刻む。曲がりの外側は深く、内側は砂州で浅い */
    const [d, t] = noCh ? [1e9, 0] : plD(RIVER0, x, z), cw = riverW0(t) * .9 + 1.2; if (d < cw * 2) { const e = .002, [dn] = plD(RIVER0, x + e, z), side = Math.sign(dn - d) || 1, curv = Math.sin(t * 26 + .6) * (t < .3 ? .2 : 1); const deep = .6 + .45 * Math.max(0, curv * side), bed = chBed(t); const k = 1 - sm(d / (cw * 2)); h = Math.min(h, h * (1 - k) + (bed - (deep - .6)) * k + (1 - k) * 0); } }
  { const [d, t] = plD(STREAM0, x, z); if (d < 10) { const f = t * (SBED.length - 1), i = Math.min(SBED.length - 2, Math.floor(f)), bed = SBED[i] + (SBED[i + 1] - SBED[i]) * (f - i); if (h > bed) h = valley(h, bed, d, 5); } }
  /* 湖：窪みに水がたまる（湖底はゆるく深くなる） */
  { const l = lakeU0(x, z); if (l < 1.25) { const k = sm((1.25 - l) / .35); h = h * (1 - k) + Math.min(h, LAKE0.lvl - .25 - 2 * sm((1 - l) / .7)) * k; } }
  /* 段丘：研究所の高台（扇状地の北の、一段高い古い平ら） */
  { const d = Math.hypot((x - 15) / 6, (z + 15) / 5); if (d < 3.2) { const k = sm((3.2 - d) / 2.9) * .7; h = h * (1 - k) + TER * k; } }
  /* 海岸：湾の奥はゆるい砂浜、入り江は深く、北西は岩山の崖（垂直にはしない） */
  const db = Math.hypot(x - BAY0[0], z - BAY0[1]), beach = sm(1 - db / 18), cliff = sm(1 - Math.hypot(x + 22, z + 36) / 22);
  const cw = .2 - cliff * .1 + beach * .12, coast = sm((u - (1 - cw)) / (cw + .06));
  if (coast > 0) { const sea = SEA - 1.5 - Math.max(0, u - 1) * (beach > .3 ? 14 : 30); h = h * (1 - coast) + sea * coast; if (beach > .1) h = Math.min(h, SEA + .3 + (1 - u) * 18 + (1 - beach) * 6); }
  return h;
}

/* ---- 1.2 倍に広げる（約 100×85 m）。高さはそのまま＝勾配はゆるむ */
export const K = 1.2;
const sc = P => P.map(([x, z]) => [x * K, z * K]);
export const H = (x, z) => H0(x / K, z / K);
export const lakeU = (x, z) => lakeU0(x / K, z / K);
export const coastU = (x, z) => coastU0(x / K, z / K);
export const LAKE = { ...LAKE0, x: LAKE0.x * K, z: LAKE0.z * K, a: LAKE0.a * K, b: LAKE0.b * K };
export const RIVER = sc(RIVER0), STREAM = sc(STREAM0), FAN = sc([FAN0])[0], BAY = sc([BAY0])[0], INLET = sc([INLET0])[0], CAPE = sc([CAPE0])[0], PEAK = sc([PEAK0])[0], LAB = sc([LAB0])[0];
export const riverW = t => riverW0(t) * K;
export const bedAt = t => chBed(t);
/* 湖の岸線：水面の高さの等高線をたどる（水面の形を岸に合わせる） */
export function lakeShore(n = 96) { const pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a); let r = 0; for (; r < 25; r += .1) { const x = LAKE.x + dx * r, z = LAKE.z + dz * r; if (H(x, z) > LAKE.lvl || lakeU(x, z) > 1.12) break; } pts.push([LAKE.x + dx * (r - .05), LAKE.z + dz * (r - .05)]); } return pts; }

/* 浅瀬と葦原：湖岸から水深 0.4 m までの帯と、流れの出入り口のまわり（植える所の候補） */
export function reedSpots(step = 1.2) { const o = []; for (let x = LAKE.x - 16; x < LAKE.x + 16; x += step) for (let z = LAKE.z - 12; z < LAKE.z + 12; z += step) { const h = H(x, z), dep = LAKE.lvl - h; if (dep > -.15 && dep < .4 && lakeU(x, z) < 1.25) o.push([x, z, +dep.toFixed(2)]); } return o; }
