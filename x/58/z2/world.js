/* 胡蝶島 z2：地形の本体と、島のすべての座標をここ一か所にまとめる（2026-12-07 案 A）。
   index.html・walk.js・yume/*.js は ?z2=1 のとき、座標をここから読む（直に書かない）。
   x＝東、z＝南。単位 m。地形は terrain.js（尾根・流域・扇状地から先に決めた形）。 */
import * as T from "./terrain.js?v=5";
import LAYOUT from "./layout.json?v=4" with { type: "json" };   /* 配置（道・川・湖岸・葦）。plan.mjs が書き出す。ほかの 3D 環境もこの JSON を読む */
export { LAYOUT };
export const PATHS = LAYOUT.paths;
export { T };
export const SEA = T.SEA;
export const H = T.H, coastU = T.coastU, lakeU = T.lakeU;
export const RIVER = T.RIVER, STREAM = T.STREAM, LAKE = T.LAKE, PEAK = T.PEAK;
/* index.html の湖の式（中心・長径・短径・向き）に合わせた形。岸の細かい形は terrain.js の lakeU */
export const LKC = [LAKE.x, LAKE.z, LAKE.a, LAKE.b, LAKE.rot];
export const LW = LAKE.lvl;

/* ---- 場所（地形の理由で決めた所。ゾーニングの表＝資料/胡蝶島のゾーニング_2026-12-07.md） */
export const P = {
  town:   [1, 9],      /* 扇状地の西岸の広場（標高 約 6 m） */
  museum: [-7, 15],    /* 町の中の広場の北西 */
  yose:   [21, 9],     /* 川を渡った東岸の通り */
  lab:    [18, -18],   /* 町はずれの段丘（約 13 m） */
  tower:  [4.8, -37.2],/* 主尾根の肩（約 14 m）＝島じゅうから見える */
  shrine: PEAK,        /* 岩山の頂 */
  lh:     [48, -28.8], /* 北東の岬の先 */
  port:   [39, -5],    /* 東の入り江 */
  beach:  [36, 25],/* 湾の奥 */
  forest: [-29, 9.6],  /* 森の丘 */
  lake:   [LAKE.x, LAKE.z],
  daily:  [12, 2],     /* 町の通り（いつもの街） */
  real:   [36, -2],    /* 実際の町への門＝港 */
};
/* 2026-12-10 B1：博物館の前の広場（正面＝南の +z 側。幅 15 m・奥行 11 m、勾配 約 5%＝歩く広場の目安）。家はここに建てない */
export const PLAZA = { museum: { x0: P.museum[0] - 6, x1: P.museum[0] + 9, z0: P.museum[1] + 4, z1: P.museum[1] + 15 } };
const inPlaza = (x, z, m = 0) => Object.values(PLAZA).some(q => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m);
/* 降りる所（歩きはじめ）：場所の少し手前の道の上。yaw は見たい物の方へ */
const yawTo = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));   /* 歩きの前＝(-sin, -cos)。12-07 3 巡目：前は逆を向いていた（町で壁、浜で家並みを向いた） */
const SPN = (id, dx, dz, look) => { const p = P[id], s = [p[0] + dx, p[1] + dz]; return { x: s[0], z: s[1], yaw: yawTo(s, P[look || id]) }; };
export const SPAWN = { port: (() => { const s = SPN("port", -4, 1); s.yaw = Math.atan2(-(44 - s.x), -(-9 - s.z));   /* 灯台と桟橋のあいだ（町の家並みも右に入る） */ return s; })() /* 12-07 灯台の方を本当に向く（歩きの前＝(-sin, -cos)） */, town: { x: 3.5, z: 20, yaw: 1.6 } /* 12-08 手前右の日陰の板壁を画面から外す */ /* 2026-12-07 3 巡目：西の本通りの東の端（橋のたもと）から、通りの家並みを西へ見通す */, forest: (() => { const s = SPN("forest", 16, -8.6); s.yaw = Math.atan2(LAKE.x - s.x, -(LAKE.z - s.z)); return s; })() /* 12-07 森の縁の道（開けた所）から北の湖へ（歩きの向きは前＝(sin, -cos)）。幹で目の前がふさがらない */, beach: SPN("beach", -5.5, -5.5) /* 12-16：波打ちぎわから 3 m 上がった所に。前は碧の立つ所が水に近く、スマホでは碧が見る人の真うしろに回って映らなかった */, lab: SPN("lab", -3, 4), tower: SPN("tower", 2, 4), hall: (() => { const s = SPN("museum", -1, 13); s.yaw = yawTo([s.x, s.z], [P.museum[0] + 1.5, P.museum[1]]); return s; })() /* 12-10 B1：広場の南の端から、碧と博物館の正面をいっしょに見る */, yose: SPN("yose", -2, 3), lh: SPN("lh", -4, 3), lake: { x: -14, z: -4, yaw: yawTo([-14, -4], [-7.2, -10.8]) } /* 12-08 HP の写真から入る：湖の南の岸 */, iwaya: { x: -37.6, z: -33.4, yaw: yawTo([-37.6, -33.4], [-31.3, -32.6]) } /* 12-08 岩山の西の崖の岩屋の前 */ };

/* SP・PL の一覧の x,z をここの場所に書きかえる（id → 場所） */
const MAP = { forest: "forest", town: "town", hall: "museum", yose: "yose", lab: "lab", beach: "beach", port: "port", lh: "lh", tower: "tower", omiya: "real", kawagoe: "real", shibuya: "real", daily: "daily", real: "real" };
export function place(list) { for (const o of list) { const k = MAP[o.id]; if (k && P[k]) { o.x = P[k][0]; o.z = P[k][1]; } } return list; }

/* 全景の向き（?view=all）：南南東から。港・浜・町が手前、岩山と塔が奥に見える */
export const VIEW_AZ = 0.35, VIEW_K = 1.15, VIEW_T = [4, -2], VIEW_K_SP = 1.25, VIEW_T_SP = [2, -2], VIEW_AZ_SP = 0.3;   /* 向き・引き・見る中心（PC／スマホの縦長） */
/* 地区名（地面に沿う大きな明朝・引いた全景で出す）。位置は地区の重心、向きは等高線に沿う角度 */
export const DISTRICTS = [
  ["岩山", -26, -24], ["森", -32, 12], ["湖", LAKE.x, LAKE.z + 1], ["町", 6, 12], ["段丘", 19, -21], ["尾根", 10, -36], ["浜", 26, 26], ["港", 40, -8], ["岬", 47, -26],
];
/* 森（樹林のまとまり）：森の丘と西の鞍部、尾根の北の斜面 */
export const inForest = (x, z) => Math.hypot((x + 30) / 1.25, z - 6) < 15 + Math.sin(x * .4 + z * .3) * 2 || Math.hypot(x + 12, (z + 36) / .7) < 9;

/* ---- 町：扇状地に、等高線に沿って通りを引き、家は通りに間口を向ける（格子にしない） */
export const STREETS = [];
export function townPlan(Q, RND) {
  /* 2026-12-07 3 巡目 本人「町を作り直す」：町の敷地（terrain.js の townW＝扇の西の面と川の東の平地をゆるい一枚の面に造成）に、
     通り・路地・坂を先に引き、家・蔵・店を通りに間口を向けて並べる。川は町の中を流れる。施設（館・寄席・研究所・塔・灯台・港）は別に置く */
  const lots = [], trees = [], rd = (x, z) => T.plD(RIVER, x, z)[0], tw = T.townW;
  const ROUTES = [
    [[-18, 13], [-11, 16.5], [-4, 18.6], [3, 19.8], [10.5, 19.2]],            /* 西の本通り（等高線に沿う） */
    [[18, 17.5], [22.5, 13.5], [27, 10.5], [33, 7.5], [40, 5]],              /* 東の本通り（橋のたもとから港の方へ） */
    [[23.5, -7], [25.2, -.5], [26.4, 5.5], [27, 10.5], [28.2, 16.5], [29.5, 21]], /* 東の坂（研究所の段丘から浜へ下る） */
    [[-7, 7.5], [-5.6, 13], [-4, 18.6], [-2.6, 24.5], [-.5, 30]],            /* 西の横町 */
    [[-17, 30], [-9, 31.2], [-2, 30.4], [4, 31.5]],                          /* 西の裏路地（浜へ下る手前） */
    [[23, -1.5], [30, -2.5], [37, -3.5]],                                   /* 東の上の通り（段丘の裾） */
  ];
  const dens = L => { const o = []; for (let i = 0; i < L.length - 1; i++) { const [x0, z0] = L[i], [x1, z1] = L[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0)); for (let k = 0; k < n; k++) { const t = k / n; o.push([x0 + (x1 - x0) * t + Math.sin((z0 + t * (z1 - z0)) * .9) * .12, z0 + (z1 - z0) * t + Math.sin((x0 + t * (x1 - x0)) * .8) * .12]); } } o.push(L[L.length - 1]); return o; };
  STREETS.length = 0;
  for (const R of ROUTES) { let cur = []; for (const p of dens(R)) { if (rd(p[0], p[1]) < 3.2 || H(p[0], p[1]) < SEA + .6) { if (cur.length > 2) STREETS.push(cur); cur = []; } else cur.push(p); } if (cur.length > 2) STREETS.push(cur); }
  const SEG = []; for (const L of STREETS) for (let i = 0; i < L.length - 1; i++) SEG.push(L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]);
  const stD = (x, z) => { let b = 1e9; for (let i = 0; i < SEG.length; i += 4) { const ax = SEG[i], az = SEG[i + 1], dx = SEG[i + 2] - ax, dz = SEG[i + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
  /* 家どうしの重なり：向きつきの長方形で確かめる（town.js が間口・奥行を最大 1.14 倍にするので、その大きさで） */
  const corners = (x, z, ry, w, d) => { const c = Math.cos(ry), s = Math.sin(ry), W = w * 1.06 / 2 + .06, D = d * 1.06 / 2 + .06; return [[-W, -D], [W, -D], [W, D], [-W, D]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]); };
  const sepAx = (A, B) => { for (const P of [A, B]) for (let i = 0; i < 4; i++) { const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % 4], nx = z1 - z0, nz = x0 - x1; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of A) { const v = x * nx + z * nz; a0 = Math.min(a0, v); a1 = Math.max(a1, v); } for (const [x, z] of B) { const v = x * nx + z * nz; b0 = Math.min(b0, v); b1 = Math.max(b1, v); } if (a1 < b0 || b1 < a0) return true; } return false; };
  const clash = (x, z, ry, w, d) => { const A = corners(x, z, ry, w, d); return lots.some(l => Math.hypot(l.x - x, l.z - z) < 9 && !sepAx(A, l.cn)); };
  const add = o => { if (clash(o.x, o.z, o.ry, o.w, o.d)) return false; o.cn = corners(o.x, o.z, o.ry, o.w, o.d); lots.push(o); return true; };
  const spawnBad = (x, z, r) => { for (const [id, s] of Object.entries(SPAWN)) { const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw); if (id === "beach" && Math.hypot(x - s.x, z - s.z) < 8 + r) return true;   /* 浜に降りた所は家並みの外 */
    if (Math.hypot(x - s.x, z - s.z) < 2.2 + r * .6 || Math.hypot(x - s.x - fx * 6, z - s.z - fz * 6) < 2.6 + r * .6) return true; } return false; };
  const ok = (x, z, r, st) => {   /* 軽い確かめから先に（同じ結果で、起動を軽く） */
    if (lots.some(l => Math.hypot(l.x - x, l.z - z) < (l.rad + r) * .45)) return false;
    for (const k of ["museum", "yose", "town", "lab", "port", "beach"]) if (Math.hypot(x - P[k][0], z - P[k][1]) < (k === "town" ? 3 : 3.4) + r * .5) return false;
    if (spawnBad(x, z, r)) return false;
    if (inPlaza(x, z, r * .8)) return false;
    if (rd(x, z) < r + 1.1) return false; if (lakeU(x, z) < 1.9) return false;
    if (stD(x, z) < (st || r * .75 + 1.3)) return false;
    const h = H(x, z); if (h < SEA + .75 || h > 12) return false;
    if (Math.hypot(x - 33, z - 28) * .8 < 16 + r) return false;   /* 12-10 湾の奥の浜（砂地）には家を建てない */
    { const D = 11 + r; for (let q = 0; q < 12; q++) { const c = Math.cos(q * .5236), sn = Math.sin(q * .5236); if (H(x + c * D, z + sn * D) < SEA || H(x + c * D * .55, z + sn * D * .55) < SEA) return false; } }   /* 12-10 本人「海際から家が近すぎる」：水際から 11 m＋家の半径は空け、護岸の上に道と緑地を挟む */
    const sl = Math.hypot(H(x + r, z) - H(x - r, z), H(x, z + r) - H(x, z - r)) / (2 * r); return sl <= .28; };
  const kindOf = (main) => { const k = RND(); return main ? (k < .55 ? "machiya" : k < .7 ? "kura" : k < .82 ? "itakabe" : k < .9 ? "tsuchi" : "house") : (k < .14 ? "kaya" : k < .3 ? "itakabe" : k < .4 ? "tsuchi" : k < .5 ? "kura" : k < .85 ? "machiya" : "house"); };
  /* 通りの両側：間口を通りへ。ところどころ空き地・庭・小さな畑を残す */
  for (let pass = 0; pass < 4; pass++) STREETS.forEach((L, si) => { const main = si < 3; for (const side of [-1, 1]) for (const row of [0, 1]) { for (let i = 1 + RND() * 3; i < L.length - 1; ) {
      const w = (main ? 3.6 : 3.9) + RND() * 1, d = 4.5 + RND() * 1.2, r = Math.hypot(w, d) / 2 * .8;
      const k = Math.max(1, Math.min(L.length - 1, Math.round(i))), [x0, z0] = L[k - 1], [x1, z1] = L[k], len = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / len * side, nz = (x1 - x0) / len * side;
      const off = 2.6 + d / 2 + row * (d + 1.2 + RND() * .9) + (RND() - .5) * .4, x = x1 + nx * off, z = z1 + nz * off;
      i += w * 1.06 + .8 + RND() * 1.7 + (RND() < .22 ? 3 + RND() * 4.5 : 0);   /* 12-08 本人「密集してジオラマっぽい」：家の間に庭・路地・空き地を、間隔にゆらぎ */   /* 間口と、ときどき空き地 */
      if (row === 1 && RND() < .38) continue;
      if (!ok(x, z, r, row === 0 ? off - 1.6 : 1.6 + d * .3)) continue;
      const face = Math.atan2(-nx, -nz);   /* 正面（+z の面）を通りへ */
      add({ isle: 0, kind: kindOf(main && row === 0), x, z, ry: face + (RND() - .5) * .3, w, d, st: main && row === 0 ? (RND() < .65 ? 2 : 1) : (RND() < .35 ? 2 : 1), rad: r, hx: r, hz: r, wall: false });
    } } });
  /* 通りから一本入った所（路地の奥）：敷地の中のすき間を埋める。向きはいちばん近い通りへ */
  const near = (x, z) => { let b = 1e9, q = null; for (const L of STREETS) for (const p of L) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < b) { b = d; q = p; } } return q; };
  const fill = []; for (let gz = -14; gz < 36; gz += 1.2) for (let gx = -26; gx < 48; gx += 1.2) { const x = gx + (RND() - .5) * 1.6, z = gz + (RND() - .5) * 1.6, k = tw(x, z); if (k > .5) fill.push([x, z, k + RND() * .3]); }
  fill.sort((a, b) => b[2] - a[2]);
  for (const [x, z] of fill) { if (lots.length >= 54) break; const small = RND() < .35, w = small ? 3 + RND() * .6 : 3.7 + RND() * 1, d = small ? 3.6 + RND() * .8 : 4.4 + RND() * 1.2, r = Math.hypot(w, d) / 2 * .8; if (!ok(x, z, r, d / 2 + .9) || lots.some(l => Math.hypot(l.x - x, l.z - z) < l.rad + r + 1.4)) continue; const q = near(x, z), face = q ? Math.atan2(q[0] - x, q[1] - z) : 0;   /* small＝裏の蔵・納屋 */
    add({ isle: 0, kind: small ? (RND() < .6 ? "kura" : "itakabe") : kindOf(false), x, z, ry: face + (RND() - .5) * .55, w, d, st: RND() < .3 ? 2 : 1, rad: r, hx: r, hz: r, wall: false }); }
  /* 町の縁：敷地のなだらかな所に数軒（農家・茅葺き）。向きは谷へ */
  let outN = 0;
  for (let i = 0; i < 1500 && outN < 18; i++) { const x = -30 + RND() * 80, z = -16 + RND() * 52; if (tw(x, z) < .05 || tw(x, z) > .9) continue; const w = 5 + RND() * 1.5, d = 6 + RND() * 1.6, r = Math.hypot(w, d) / 2 * .8; if (!ok(x, z, r)) continue;
    const gx = H(x + 1, z) - H(x - 1, z), gz = H(x, z + 1) - H(x, z - 1); add({ isle: 0, kind: RND() < .5 ? "kaya" : "tsuchi", x, z, ry: Math.atan2(-gx, -gz) + (RND() - .5) * .3, w, d, st: 1, rad: r, hx: r, hz: r, wall: Math.hypot(gx, gz) / 2 > .1 }); outN++; }
  /* 屋敷林・庭木：家と家のすき間、町の縁で自然へつなぐ */
  for (let i = 0; i < 900 && trees.length < 120; i++) { const x = -24 + RND() * 70, z = -12 + RND() * 46, k = tw(x, z); if (k < .04 || (k > .8 && RND() < .25)) continue;   /* 12-08 庭木・屋敷林を増やし、町と森の境をあいまいに */ if (H(x, z) > SEA + 1.2 && rd(x, z) > 2.5 && lakeU(x, z) > 1.6 && stD(x, z) > 1.8 && !spawnBad(x, z, 0) && !inPlaza(x, z, .8) && !lots.some(l => Math.hypot(l.x - x, l.z - z) < l.rad + 1.2)) trees.push([x, z]); }
  return { lots, trees };
}

