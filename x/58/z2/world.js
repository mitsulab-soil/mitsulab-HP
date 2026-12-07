/* 胡蝶島 z2：地形の本体と、島のすべての座標をここ一か所にまとめる（2026-12-07 案 A）。
   index.html・walk.js・yume/*.js は ?z2=1 のとき、座標をここから読む（直に書かない）。
   x＝東、z＝南。単位 m。地形は terrain.js（尾根・流域・扇状地から先に決めた形）。 */
import * as T from "./terrain.js?v=4";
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
/* 降りる所（歩きはじめ）：場所の少し手前の道の上。yaw は見たい物の方へ */
const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const SPN = (id, dx, dz, look) => { const p = P[id], s = [p[0] + dx, p[1] + dz]; return { x: s[0], z: s[1], yaw: yawTo(s, P[look || id]) }; };
export const SPAWN = { port: (() => { const s = SPN("port", -4, 1); s.yaw = Math.atan2(-(44 - s.x), -(-9 - s.z));   /* 灯台と桟橋のあいだ（町の家並みも右に入る） */ return s; })() /* 12-07 灯台の方を本当に向く（歩きの前＝(-sin, -cos)） */, town: SPN("town", 0, 7, "tower") /* 2026-12-07 広場の南から、通りの先の塔へ向く（壁を向かない） */, forest: (() => { const s = SPN("forest", 16, -8.6); s.yaw = Math.atan2(LAKE.x - s.x, -(LAKE.z - s.z)); return s; })() /* 12-07 森の縁の道（開けた所）から北の湖へ（歩きの向きは前＝(sin, -cos)）。幹で目の前がふさがらない */, beach: SPN("beach", -3, -3), lab: SPN("lab", -3, 4), tower: SPN("tower", 2, 4), hall: SPN("museum", 3, 3), yose: SPN("yose", -2, 3), lh: SPN("lh", -4, 3) };

/* SP・PL の一覧の x,z をここの場所に書きかえる（id → 場所） */
const MAP = { forest: "forest", town: "town", hall: "museum", yose: "yose", lab: "lab", beach: "beach", port: "port", lh: "lh", tower: "tower", omiya: "real", kawagoe: "real", shibuya: "real", daily: "daily", real: "real" };
export function place(list) { for (const o of list) { const k = MAP[o.id]; if (k && P[k]) { o.x = P[k][0]; o.z = P[k][1]; } } return list; }

/* 全景の向き（?view=all）：南南東から。港・浜・町が手前、岩山と塔が奥に見える */
export const VIEW_AZ = 0.35, VIEW_K = 1.15, VIEW_T = [4, -2], VIEW_K_SP = 1.08, VIEW_T_SP = [2, -2], VIEW_AZ_SP = 0.85;   /* 向き・引き・見る中心（PC／スマホの縦長） */
/* 地区名（地面に沿う大きな明朝・引いた全景で出す）。位置は地区の重心、向きは等高線に沿う角度 */
export const DISTRICTS = [
  ["岩山", -26, -24], ["森", -32, 12], ["湖", LAKE.x, LAKE.z + 1], ["町", 6, 12], ["段丘", 19, -21], ["尾根", 10, -36], ["浜", 26, 26], ["港", 40, -8], ["岬", 47, -26],
];
/* 森（樹林のまとまり）：森の丘と西の鞍部、尾根の北の斜面 */
export const inForest = (x, z) => Math.hypot((x + 30) / 1.25, z - 6) < 15 + Math.sin(x * .4 + z * .3) * 2 || Math.hypot(x + 12, (z + 36) / .7) < 9;

/* ---- 町：扇状地に、等高線に沿って通りを引き、家は通りに間口を向ける（格子にしない） */
export const STREETS = [];
export function townPlan(Q, RND) {
  const lots = [], trees = [], rd = (x, z) => T.plD(RIVER, x, z)[0];
  const ok = (x, z, r) => { const h = H(x, z); if (h < SEA + 1.1 || h > 11) return false; if (rd(x, z) < r + 1.4) return false; if (lakeU(x, z) < 1.9) return false;   /* 2026-12-07 湖の岸と湖の札から家を離す */
    const sl = Math.hypot(H(x + r, z) - H(x - r, z), H(x, z + r) - H(x, z - r)) / (2 * r); if (sl > .38) return false;   /* 斜面は石積みの擁壁で段をつけて建てる */
    for (const s of Object.values(SPAWN)) { const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw); if (Math.hypot(x - s.x, z - s.z) < 7 + r || Math.hypot(x - s.x - fx * 8, z - s.z - fz * 8) < 6 + r) return false; }   /* 2026-12-07 本人「町をもっと」：降りる所の空きは 14 m から 11 m へ（正面は空けたまま） */   /* 2026-12-07 降りる所の周りと目の前 14 m に家を建てない（港で壁、森で屋根が画面をふさいだ＝P1） */
    for (const k of ["museum", "yose", "town", "lab"]) if (Math.hypot(x - P[k][0], z - P[k][1]) < (k === "town" ? 3.5 : 4.5) + r * .7) return false;
    return !lots.some(l => Math.hypot(l.x - x, l.z - z) < (l.rad + r) * .62 + .2); };
  /* 扇の上のゆるい所に家を置く。向きは等高線に沿わせる（棟は等高線と平行、正面は谷側の道へ）。
     平らな所は通り（STREETS）の向きにそろえる。並びは少しずつ不ぞろい（格子にしない） */
  const cand = [];
  for (let gz = -14; gz < 40; gz += 4.2) for (let gx = -18; gx < 48; gx += 4.2) { const x = gx + (RND() - .5) * 2.2 + (Math.floor(gz / 4.2) % 2) * 2.1, z = gz + (RND() - .5) * 2.2; cand.push([x, z, RND()]); }
  cand.sort((a, b) => Math.hypot(a[0] - 22, a[1] - 6) - Math.hypot(b[0] - 22, b[1] - 6));   /* 広場の近くから埋める */
  let outN = 0;   /* 町（扇状地と扇の端）にまとめ、町の外は数軒だけ（2026-12-07 本人） */
  for (const [x, z] of cand) {
    const inT = Math.hypot((x - 24) / 1.2, z - 4) < 26; if (!inT && outN >= 4) continue;
    const w = 4.6 + RND() * 1.3, d = 5.6 + RND() * 1.5, r = Math.hypot(w, d) / 2 * .8;
    if (!ok(x, z, r)) continue;
    const gx = H(x + 1, z) - H(x - 1, z), gz = H(x, z + 1) - H(x, z - 1), sl = Math.hypot(gx, gz) / 2;
    const down = Math.atan2(-gx, -gz);   /* 谷の向き */
    const ry = sl > .03 ? down : Math.round(Math.atan2(x - T.FAN[0], z - T.FAN[1]) / (Math.PI / 2)) * Math.PI / 2;
    const k = RND(), kind = k < .16 ? "kaya" : k < .3 ? "itakabe" : k < .38 ? "tsuchi" : k < .5 ? "kura" : k < .84 ? "machiya" : "house";
    if (!inT) outN++;
    lots.push({ isle: 0, kind, x, z, ry: ry + (RND() - .5) * .2, w, d, st: RND() < .5 ? 2 : 1, rad: r, hx: r, hz: r, wall: sl > .1 });   /* wall＝石積みの擁壁で段をつける */
  }
  STREETS.length = 0; for (let ring = 0; ring < 4; ring++) { const R0 = 7 + ring * 12, L = []; for (let a = -.55; a <= 2.65; a += .03) { const r = R0 + Math.sin(a * 3 + ring) * 1.2 + Math.sin(a * 7.3 + ring * 2) * .5, x = T.FAN[0] + Math.cos(a) * r, z = T.FAN[1] + Math.sin(a) * r; if (coastU(x, z) < .9 && H(x, z) > SEA + 1) L.push([x, z]); else if (L.length) { STREETS.push(L.splice(0)); } } if (L.length > 1) STREETS.push(L); }
  /* 通りの木（屋敷林・社叢の名残）：家と家のすき間に少し */
  for (let i = 0; i < 260 && trees.length < 60; i++) { const x = -12 + RND() * 50, z = -6 + RND() * 30; if (ok(x, z, 1.6) && H(x, z) > SEA + 1.5) trees.push([x, z]); }
  return { lots, trees };
}
