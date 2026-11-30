/* 町並みと館（2026-11-30）── 夢島のはじまりの町・館（博物館・寄席・研究所）と、現島の町の記録の家並み。
   ・家は実寸に近い町家（間口 5〜7 m・奥行 7〜9 m・一階 3 m・二階まで約 5.5 m・屋根の勾配 約 4.5 寸・軒の出 0.6〜0.9 m）。
   ・材は CC0 の写真：漆喰（x/02/tex/plaster）・杉板（x/02/tex/planks_cedar）・瓦（Poly Haven grey_roof_tiles_02 → x/58/tex/roof_tiles）・石（x/02/tex/rock_surface）。
   ・材ごとに一つの形へまとめる（家が何十軒でも、描く回数は材の数だけ）。色の違いは頂点の色で。
   ・現島（右の島）は町の記録の島：古い町家と今の住宅・低い集合住宅の街区＋街路樹。記録の装置の場所（keepClear）はあける。
   島は描き起こした模式。 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2, V3 = THREE.Vector3;
const RND = (() => { let sd = 77123; return () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

/* 記録の装置の場所（ほかの担当が置く。ここには何も置かない）。ワールド座標（DX のずらしのあと） */
export const KEEP = [
  { id: "tower", type: "circle", x: 47, z: -6, r: 6 },
  { id: "hall", type: "rect", x0: 44, x1: 60, z0: -27, z1: -11 },
  { id: "plaza", type: "circle", x: 53, z: 13, r: 9 },
  { id: "pier", type: "circle", x: 36, z: -1, r: 6 },
];
const keepD = (x, z) => Math.min(...KEEP.map(k => k.type === "circle" ? Math.hypot(x - k.x, z - k.z) - k.r : Math.hypot(Math.max(k.x0 - x, 0, x - k.x1), Math.max(k.z0 - z, 0, z - k.z1))));
/* 現島の目印（大宮の鳥居と社・参道・川越の時の鐘・渋谷の谷・網の柱・いつもの街の灯）。ワールド座標 */
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const landD = (x, z) => Math.min(Math.hypot(x - 60, z - 15 * -1) - 7, Math.hypot(x - 63.5, z + 13.5) - 5, segD(x, z, 59, -15, 70, -12) - 4.5, Math.hypot(x - 80, z + 24) - 5,
  Math.hypot(Math.max(63 - x, 0, x - 82), Math.max(1 - z, 0, z - 19)), ...[[56, 6], [61, 11], [56, 12], [62, 4], [59, 15]].map(([a, b]) => Math.hypot(x - a, z - b) - 2.5), Math.hypot(x - 46, z - 27) - 6.5);

/* 箱の UV を実寸（m）に：T m で写真が一枚 */
function boxM(w, h, d, T) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * S[f][0] / T, uv.getY(i) * S[f][1] / T); }
  return g;
}
const tri = (w, h, T) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }); g.translate(0, 0, -.06); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / T, uv.getY(i) / T); return g; };

/* 現島の岩（右の島の決まり。index.html の RM2R と同じ） */
const RR = (x, z) => { const v = Math.max(0, Math.min(1, (x - 48) / 7)) * Math.max(0, Math.min(1, (-z + 8) / 14)); return v * v * (3 - 2 * v); };
export { keepD, landD, RR };
export function plan(Q) {
  const { HN, SEA, sepX, DX, riverD, RM2 } = Q;
  const lots = [], trees = [];
  const flat = (x, z, r) => { const ys = [HN(x - r, z - r), HN(x + r, z - r), HN(x - r, z + r), HN(x + r, z + r), HN(x, z)]; return Math.max(...ys) - Math.min(...ys); };
  const BX = (ry, w, d) => Math.abs(Math.sin(ry)) > .7 ? [d / 2, w / 2] : [w / 2, d / 2]; let CUR = null;
  const hit = (x, z, r) => lots.some(l => { const a = CUR || [r, r]; return Math.abs(l.x - x) < l.hx + a[0] + .6 && Math.abs(l.z - z) < l.hz + a[1] + .6; });
  const add = o => { [o.hx, o.hz] = BX(o.ry, o.w, o.d); lots.push(o); };
  /* ---- 夢島 はじまりの町：東西の通り（z≈6）と南北の通り（x≈-5）にそって、間口を通りへ向けた町家 */
  const TOWN = [-6, 6];
  const SL = plan.statsL = {}, whyL = k => (SL[k] = (SL[k] || 0) + 1, false);
  const leftOK0 = (x, z, r) => (x < sepX(z) - 3 || whyL("side")) && (HN(x, z) > SEA + 1.3 || whyL("sea")) && (riverD(x, z) > r * .6 + 1.8 || whyL("river")) && (Math.hypot(x - TOWN[0], z - TOWN[1]) < 18 || whyL("far")) && (flat(x, z, r * .7) < 1.6 || whyL("slope"));
  const leftOK = (x, z, r) => leftOK0(x, z, r) && (Math.hypot(x - TOWN[0], z - TOWN[1]) > 5.6 + r * .4 || whyL("plaza")) && (!(x > -19.5 - r * .6 && x < -8.5 + r * .6 && z > 13.5 - r * .6 && z < 23 + r * .6) || whyL("paddy")) && (!hit(x, z, r) || whyL("hit"));
  for (const side of [-1, 1]) for (const xo of [-1, 1]) for (let k = 0; k < 3; k++) {
    const w = 5.4 + RND() * .7, d = 7 + RND() * 1.4, x = -5 + xo * (1.9 + w / 2 + k * 6.3), z = 6 + side * (2.2 + d / 2), r = Math.hypot(w, d) / 2;
    CUR = BX(0, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: "machiya", x, z, ry: side < 0 ? 0 : Math.PI, w, d, st: RND() < .6 ? 2 : 1, rad: r * .8 });
  }
  for (const side of [-1, 1]) for (const zo of [-1, 1]) for (let k = 0; k < 3; k++) {
    const w = 5.4 + RND() * .7, d = 7 + RND() * 1.4, z = 6 + zo * (1.9 + w / 2 + k * 6.3), x = -5 + side * (2.2 + d / 2), r = Math.hypot(w, d) / 2;
    CUR = BX(Math.PI / 2, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: "machiya", x, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, st: RND() < .5 ? 2 : 1, rad: r * .8 });
  }
  /* ---- 現島：通りで区切った街区（間口を南北の通りへ）。町家・住宅・低い集合住宅をまぜる */
  const ST = plan.stats = {};
  const why = (k) => (ST[k] = (ST[k] || 0) + 1, false);
  const rightOK = (x, z, r) => (x > sepX(z) + DX / 2 + 2 || why("side")) && (HN(x, z) > SEA + 1.2 || why("sea")) && (keepD(x, z) > r + 1 || why("keep")) && (landD(x, z) > r * .75 || why("land")) && (RR(x - DX, z) < .2 || why("rock")) && (flat(x, z, r * .7) < 1.9 || why("slope")) && (!hit(x, z, r) || why("hit"));
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) {
    const x = 38 + i * 6.6 + Math.floor(i / 2) * 3.4, z = -36 + j * 7 + Math.floor(j / 2) * 3.8, face = j % 2 ? Math.PI : 0, u = RND();
    const kind = x < 62 && z > -2 ? (u < .5 ? "house" : u < .75 ? "apart" : "machiya") : (u < .45 ? "machiya" : u < .85 ? "house" : "apart");
    const w = kind === "apart" ? 9.6 : kind === "house" ? 6.6 + RND() * .8 : 5.4 + RND() * .6, d = kind === "apart" ? 6.8 : kind === "house" ? 6.6 + RND() * .6 : 6.8, r = Math.hypot(w, d) / 2;
    CUR = BX(face, w, d); if (rightOK(x, z, r * .85)) add({ isle: 1, kind, x, z, ry: face, w, d, st: kind === "apart" ? 3 + (RND() < .4 ? 1 : 0) : 2, rad: r * .85 });
  }
  /* すき間を埋める：向きを通りにそろえた家を、島の空いた所へ（街区の外の路地ぞい） */
  for (let t = 0, n = 0; t < 3200 && n < 75; t++) {
    const x = 40 + RND() * 48, z = -34 + RND() * 66, face = [0, Math.PI / 2, Math.PI, -Math.PI / 2][Math.floor(RND() * 4)], u = RND();
    const kind = u < .45 ? "house" : u < .8 ? "machiya" : "apart", w = kind === "apart" ? 9.2 : kind === "house" ? 6.4 + RND() * .8 : 5.4 + RND() * .6, d = kind === "apart" ? 6.6 : kind === "house" ? 6.4 + RND() * .6 : 6.8, r = Math.hypot(w, d) / 2;
    CUR = BX(face, w, d); if (rightOK(x, z, r * .85)) { add({ isle: 1, kind, x, z, ry: face, w, d, st: kind === "apart" ? 3 : 2, rad: r * .85 }); n++; }
  }
  /* 川越の蔵（黒漆喰・厚い屋根）を時の鐘の西に一列 */
  for (let k = 0; k < 4; k++) { const x = 64 + k * 6.4, z = -30.5 + k * .5; if (HN(x, z) > SEA + 1.2 && keepD(x, z) > 6 && (CUR = [2.7, 3.3], !hit(x, z, 3.5))) add({ isle: 1, kind: "kura", x, z, ry: -.17 + Math.PI, w: 5.4, d: 6.6, st: 2, rad: 3.6 }); }
  /* 街路樹：現島の東西の通り（街区のあいだ）に 10 m ごと */
  for (let j = 1; j < 12; j += 2) { const z = -36 + j * 7 + Math.floor(j / 2) * 3.8 + 3.5 + 1.9; if (j >= 10) break; for (let x = 38; x < 92; x += 8) { const xx = x + RND() * 2; CUR = null; if (rightOK(xx, z, 1.8) && !lots.some(l => Math.hypot(l.x - xx, l.z - z) < l.rad + 2.5)) trees.push([xx, z]); } }
  CUR = null;
  /* 大宮の参道の並木（index.html の sando と同じ所＝ずらしのあと） */
  for (const [x, z] of Q.sando || []) { const X = x > sepX(z) ? x + DX : x; trees.push([X, z, 1]); }
  return { lots, trees };
}

export async function build(Q, C, P) {
  const { HN, MOB } = Q, { tex, T02, T58, slice, group } = C;
  const mk = (map, n, orm, o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, map: tex(map), normalMap: n ? tex(n, false) : null, roughnessMap: orm ? tex(orm, false) : null, roughness: 1, metalness: 0 }, o));
  const MAT = {
    plaster: mk(T02 + "plaster.webp", T02 + "plaster_n.webp", T02 + "plaster_orm.webp"),
    cedar: mk(T02 + "planks_cedar.webp", T02 + "planks_cedar_n.webp", T02 + "planks_cedar_orm.webp"),
    tile: mk(T58 + "roof_tiles.webp", T58 + "roof_tiles_n.webp", null, { roughness: .6, metalness: .12 }),
    stone: mk(T02 + "rock_surface.webp", T02 + "rock_surface_n.webp", T02 + "rock_surface_orm.webp"),
    glass: new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x7d929c, metalness: .55, roughness: .18 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x9aa1a7, metalness: .85, roughness: .3 }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
  };
  if (MAT.tile.normalScale) MAT.tile.normalScale.set(1.2, 1.2);
  const GAIN = { plaster: [2.55, 2.55, 2.65], cedar: [.46, .6, 2.3], stone: [1.18, 1.32, 1.52], tile: [1.05, 1.05, 1.08] };
  const G = { plaster: [], cedar: [], tile: [], stone: [], glass: [], metal: [], glow: [] };
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  /* 一つの部品を置く：g（ローカル）を家の向き・位置へ、頂点に色 */
  const put = (k, g, c, x, y, z, ry, lx = 0, ly = 0, lz = 0, rx = 0, rly = 0) => {
    g = g.index ? g.toNonIndexed() : g; e.set(rx, rly, 0); q.setFromEuler(e); m4.compose(new V3(lx, ly, lz), q, new V3(1, 1, 1)); g.applyMatrix4(m4);
    e.set(0, ry, 0); q.setFromEuler(e); m4.compose(new V3(x, y, z), q, new V3(1, 1, 1)); g.applyMatrix4(m4);
    col.set(c); const gn = GAIN[k]; if (gn) { col.r *= gn[0]; col.g *= gn[1]; col.b *= gn[2]; } const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    for (const nm of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(nm)) g.deleteAttribute(nm);
    G[k].push(g);
  };
  /* 切妻の屋根：棟は x（間口）にそう＝平入り。勾配 θ・軒の出 ov・けらばの出 og */
  const gable = (x, y, z, ry, w, d, th, ov, og, c, ridge = 0x3a3d40) => {
    const half = d / 2 + ov, L = half / Math.cos(th), rise = (d / 2) * Math.tan(th);
    for (const s of [-1, 1]) { const g = boxM(w + og * 2, .16, L, 2.2); put("tile", g, c, x, y, z, ry, 0, rise - Math.tan(th) * (half / 2) - .02 + .0, s * half / 2, s * th, 0); }
    put("tile", boxM(w + og * 2 + .1, .26, .34, 2), ridge, x, y, z, ry, 0, rise + .1, 0);
    put("tile", boxM(w + og * 2 + .2, .14, .5, 2), ridge, x, y, z, ry, 0, rise + .27, 0);   // 棟の冠瓦（二段）
    for (const e of [-1, 1]) { put("tile", boxM(.34, .5, .2, 1), 0x34373a, x, y, z, ry, e * (w / 2 + og + .02), rise + .18, 0);   // 棟の端の鬼瓦（簡略）
      for (const s of [-1, 1]) put("cedar", boxM(.1, .3, L + .05, 1.6), 0x2f2620, x, y, z, ry, e * (w / 2 + og + .03), rise - Math.tan(th) * (half / 2) - .1, s * half / 2, s * th, 0); }   // 破風板
    for (const s of [-1, 1]) put("cedar", boxM(w + og * 2 - .1, .04, ov, 1.6), 0x221b16, x, y, z, ry, 0, -.12, s * (d / 2 + ov / 2));   // 軒裏（影）
    put("cedar", boxM(w + .1, .22, d + .1, 1.6), 0x3b2f26, x, y, z, ry, 0, -.11, 0);   // 軒桁
    put("plaster", tri(d, rise, 2.5), 0xe4ddcc, x, y, z, ry, w / 2 - .05, 0, 0, 0, Math.PI / 2); put("plaster", tri(d, rise, 2.5), 0xe4ddcc, x, y, z, ry, -w / 2 + .05, 0, 0, 0, Math.PI / 2);
    return rise;
  };
  const cols = [];
  const ground = (l) => Math.min(HN(l.x - l.w / 2, l.z - l.d / 2), HN(l.x + l.w / 2, l.z - l.d / 2), HN(l.x - l.w / 2, l.z + l.d / 2), HN(l.x + l.w / 2, l.z + l.d / 2), HN(l.x, l.z)) - .05;
  const footprint = (x, z, ry, w, d) => { const long = Math.max(w, d), short = Math.min(w, d), r = short / 2 + .15, n = Math.max(1, Math.ceil(long / short)), ax = w >= d ? [Math.cos(ry), -Math.sin(ry)] : [Math.sin(ry), Math.cos(ry)];
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) - .5) * (long - short); cols.push({ x: +(x + ax[0] * t).toFixed(2), z: +(z + ax[1] * t).toFixed(2), r: +r.toFixed(2) }); } };
  const WALL = { machiya: [0xe8e1d0, 0xded4bf, 0xd8ccb3, 0xe9e4d8], house: [0xeeece6, 0xd9d4ca, 0xc9c2b4, 0xe2d6c0, 0xb9b3a8], apart: [0xe7e4dc, 0xd2d0ca, 0xcfc6b6] };
  const TILE = [0x8c9096, 0x6f747a, 0x9a9590, 0x5f6266];
  let nh = 0;
  for (const l of P.lots) {
    const { x, z, ry, w, d } = l, y = ground(l), wc = (WALL[l.kind] || WALL.machiya)[Math.floor(RND() * 5) % (WALL[l.kind] || WALL.machiya).length], tc = TILE[Math.floor(RND() * 4)];
    put("stone", boxM(w + .2, 1.3, d + .2, 2), 0x9c978e, x, y - 1, z, ry, 0, .65 - .0, 0);   // 基礎（地面の下まで）
    if (l.kind === "machiya" || l.kind === "kura") {
      const kura = l.kind === "kura", h1 = kura ? 3.4 : 3, h2 = l.st === 2 ? (kura ? 2.6 : 2.3) : 0, H = h1 + h2, wcol = kura ? 0x2e2b29 : wc;
      put("plaster", boxM(w, H, d, 2.4), wcol, x, y + .3, z, ry, 0, H / 2, 0);
      if (!kura) {
        put("cedar", boxM(w + .04, h1 - .2, .1, 1.6), 0x8a7060, x, y + .3, z, ry, 0, (h1 - .2) / 2, d / 2);            // 一階の表は杉板
        put("cedar", boxM(w * .3, 2.1, .14, 1.6), 0x4a3a2e, x, y + .3, z, ry, -w * .25, 1.05, d / 2 + .02);              // 戸口
        for (let k = 0; k < 11; k++) put("cedar", boxM(.05, 1.7, .06, 1.6), 0x5a4636, x, y + .3, z, ry, w * .02 + k * w * .043, 1.2, d / 2 + .1);   // 格子
        put("cedar", boxM(w + .04, .7, .12, 1.6), 0x7d6655, x, y + .3, z, ry, 0, .35, -d / 2); for (const s of [-1, 1]) put("cedar", boxM(.12, .7, d, 1.6), 0x7d6655, x, y + .3, z, ry, s * w / 2, .35, 0);  // 腰板
        /* 真壁：柱と胴差・窓（妻側と背面にも） */
        const PC = 0x4e3d30;
        for (const s of [-1, 1]) { const n = Math.max(2, Math.round(d / 1.8)); for (let k = 0; k <= n; k++) put("cedar", boxM(.08, H, .16, 1.6), PC, x, y + .3, z, ry, s * (w / 2 + .03), H / 2, -d / 2 + k * d / n);
          for (const hh of h2 ? [h1, H - .05] : [H - .05]) put("cedar", boxM(.07, .18, d + .1, 1.6), PC, x, y + .3, z, ry, s * (w / 2 + .03), hh, 0);
          put("cedar", boxM(.07, 1, 1.4, 1.6), 0x3d3027, x, y + .3, z, ry, s * (w / 2 + .03), 1.7, -d * .18); for (let k = 0; k < 6; k++) put("cedar", boxM(.06, .96, .05, 1), 0x6a5444, x, y + .3, z, ry, s * (w / 2 + .07), 1.7, -d * .18 - .6 + k * .24); }
        { const n = Math.max(2, Math.round(w / 1.8)); for (let k = 0; k <= n; k++) put("cedar", boxM(.16, H, .08, 1.6), PC, x, y + .3, z, ry, -w / 2 + k * w / n, H / 2, -d / 2 - .03);
          for (const hh of h2 ? [h1, H - .05] : [H - .05]) put("cedar", boxM(w + .1, .18, .07, 1.6), PC, x, y + .3, z, ry, 0, hh, -d / 2 - .03);
          put("cedar", boxM(1.6, 1, .07, 1.6), 0x3d3027, x, y + .3, z, ry, w * .2, 1.7, -d / 2 - .04); for (let k = 0; k < 7; k++) put("cedar", boxM(.05, .96, .06, 1), 0x6a5444, x, y + .3, z, ry, w * .2 - .72 + k * .24, 1.7, -d / 2 - .08);
          if (h2) put("cedar", boxM(1.4, .6, .07, 1.2), 0x3d3027, x, y + .3, z, ry, -w * .18, h1 + h2 * .55, -d / 2 - .04); }
        put("cedar", boxM(w + .06, .18, .1, 1.6), PC, x, y + .3, z, ry, 0, h1 - .1, d / 2 + .04);   // 表の胴差
      } else {
        put("plaster", boxM(w + .1, .5, d + .1, 2.4), 0xe8e2d4, x, y + .3, z, ry, 0, H - .6, 0);
        put("cedar", boxM(1.6, 2.2, .2, 1.6), 0x3a2e26, x, y + .3, z, ry, 0, 1.1, d / 2 + .02);
      }
      if (h2) { put("tile", boxM(w + .2, .12, 1.1, 2.2), tc, x, y + .3, z, ry, 0, h1 + .15, d / 2 + .45, .38);   // 一階の庇
        put("cedar", boxM(w * .55, .7, .1, 1.2), 0x4b3b2e, x, y + .3, z, ry, 0, h1 + h2 * .5, d / 2 + .02); }     // 二階の窓（虫籠窓の板）
      gable(x, y + .3 + H, z, ry, w, d, kura ? .5 : .42, kura ? .5 : .85, .55, kura ? 0x55585c : tc);
    } else if (l.kind === "house") {
      const H = 5.6; put("plaster", boxM(w, H, d, 2.2), wc, x, y + .3, z, ry, 0, H / 2, 0);
      for (const fl of [1.6, 4.3]) for (const s of [-1, 1]) put("glass", boxM(1.5, 1.2, .08, 1), 0xffffff, x, y + .3, z, ry, s * w * .25, fl, d / 2 + .02);
      put("cedar", boxM(1, 2.1, .1, 1.6), 0x6b5242, x, y + .3, z, ry, w * .38 - .6, 1.05, d / 2 + .04);
      for (const s of [-1, 1]) for (const fl of [1.6, 4.3]) { put("glass", boxM(.08, 1.1, 1.3, 1), 0xffffff, x, y + .3, z, ry, s * (w / 2 + .02), fl, -d * .15); put("plaster", boxM(.14, .08, 1.5, 1), 0xbab4a8, x, y + .3, z, ry, s * (w / 2 + .03), fl - .6, -d * .15); }
      for (const fl of [1.6, 4.3]) put("glass", boxM(1.6, 1.1, .08, 1), 0xffffff, x, y + .3, z, ry, 0, fl, -d / 2 - .02);
      put("plaster", boxM(w + .06, .14, d + .06, 2), 0xa8a196, x, y + .3, z, ry, 0, 2.95, 0);   // 一階と二階の境の水切り
      gable(x, y + .3 + H, z, ry, w, d, .4, .6, .45, tc);

      /* 2026-11-30 暮らしの細部：雨どい・竪どい・エアコンの室外機・電気のメーター（一つの塊にまとめて軽く） */
      if (l.isle) { const GH = l.kind === "apart" ? H + .2 : H - .02;
        if (l.kind !== "apart") for (const s of [-1, 1]) put("metal", boxM(w + .9, .13, .14, 1), 0x8e9397, x, y + .3, z, ry, 0, GH, s * (d / 2 + .62));
        for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.05, .05, GH + .1, 8); put("metal", g, 0x8e9397, x, y + .3, z, ry, s * (w / 2 - .12), GH / 2, d / 2 + (l.kind === "apart" ? .08 : .6)); }
        const ac = l.kind === "apart" ? l.st : 1 + (RND() < .5 ? 1 : 0);
        for (let a = 0; a < ac; a++) { const ly = l.kind === "apart" ? a * 2.9 + .55 + .5 : .35 + a * 2.7, lz = l.kind === "apart" ? d / 2 + .5 : -d * .25 + a * 1.2, lx = l.kind === "apart" ? w * .3 : w / 2 + .22;
          put("plaster", boxM(.78, .58, .3, 1), 0xe9e8e3, x, y + .3, z, ry, lx, ly, lz, 0, l.kind === "apart" ? 0 : Math.PI / 2);
          put("cedar", new THREE.CircleGeometry(.2, 16), 0x26282a, x, y + .3, z, ry, lx + (l.kind === "apart" ? -.12 : .16), ly, lz + (l.kind === "apart" ? .16 : -.12), 0, l.kind === "apart" ? 0 : Math.PI / 2); }
        put("metal", boxM(.26, .36, .12, 1), 0xb9bcbc, x, y + .3, z, ry, -w * .42, 1.5, d / 2 + .07);
        put("glass", boxM(.16, .12, .02, 1), 0xffffff, x, y + .3, z, ry, -w * .42, 1.56, d / 2 + .14);
      }
    } else {   /* 低い集合住宅（陸屋根・各階のバルコニー） */
      const fh = 2.9, H = fh * l.st + .4; put("plaster", boxM(w, H, d, 2.4), wc, x, y + .3, z, ry, 0, H / 2, 0);
      for (let f = 0; f < l.st; f++) { put("glass", boxM(w * .86, 1.5, .06, 1), 0xffffff, x, y + .3, z, ry, 0, f * fh + 1.5, d / 2 + .02);
        put("plaster", boxM(w * .92, 1, .9, 2), 0xd9d6cf, x, y + .3, z, ry, 0, f * fh + .5 + (f ? 0 : 9e-3), d / 2 + .45 + .02); }
      put("plaster", boxM(w + .3, .5, d + .3, 2.4), 0xbfbab0, x, y + .3, z, ry, 0, H + .1, 0);

      /* 2026-11-30 暮らしの細部：雨どい・竪どい・エアコンの室外機・電気のメーター（一つの塊にまとめて軽く） */
      if (l.isle) { const GH = l.kind === "apart" ? H + .2 : H - .02;
        if (l.kind !== "apart") for (const s of [-1, 1]) put("metal", boxM(w + .9, .13, .14, 1), 0x8e9397, x, y + .3, z, ry, 0, GH, s * (d / 2 + .62));
        for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.05, .05, GH + .1, 8); put("metal", g, 0x8e9397, x, y + .3, z, ry, s * (w / 2 - .12), GH / 2, d / 2 + (l.kind === "apart" ? .08 : .6)); }
        const ac = l.kind === "apart" ? l.st : 1 + (RND() < .5 ? 1 : 0);
        for (let a = 0; a < ac; a++) { const ly = l.kind === "apart" ? a * 2.9 + .55 + .5 : .35 + a * 2.7, lz = l.kind === "apart" ? d / 2 + .5 : -d * .25 + a * 1.2, lx = l.kind === "apart" ? w * .3 : w / 2 + .22;
          put("plaster", boxM(.78, .58, .3, 1), 0xe9e8e3, x, y + .3, z, ry, lx, ly, lz, 0, l.kind === "apart" ? 0 : Math.PI / 2);
          put("cedar", new THREE.CircleGeometry(.2, 16), 0x26282a, x, y + .3, z, ry, lx + (l.kind === "apart" ? -.12 : .16), ly, lz + (l.kind === "apart" ? .16 : -.12), 0, l.kind === "apart" ? 0 : Math.PI / 2); }
        put("metal", boxM(.26, .36, .12, 1), 0xb9bcbc, x, y + .3, z, ry, -w * .42, 1.5, d / 2 + .07);
        put("glass", boxM(.16, .12, .02, 1), 0xffffff, x, y + .3, z, ry, -w * .42, 1.56, d / 2 + .14);
      }
    }
    footprint(x, z, ry, w + .4, d + .4); nh++;
    if (nh % 8 === 0) await slice();
  }
  /* ---- 館（博物館・寄席・研究所）：index.html の古い箱と同じ所に、同じ大きさの見当で */
  const HALLS = [];
  {   /* 博物館：石の基壇・列柱・漆喰の本体・寄棟の瓦 */
    const x = -6, z = -25, y = HN(x, z) - .1;
    put("plaster", boxM(10, 1, 7.5, 2), 0x9d9a94, x, y - .5, z, 0, 0, .5, 0); put("plaster", boxM(9, .4, 6.6, 2), 0xa8a59e, x, y + .5, z, 0, 0, .2, 0);
    put("plaster", boxM(7.4, 4.2, 4.4, 2.4), 0xe9e4d8, x, y + .9, z, 0, 0, 2.1, -.6);
    for (let i = 0; i < 6; i++) { const g = new THREE.CylinderGeometry(.26, .3, 4.2, 14); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * .8, uv.getY(k) * 1.6); put("plaster", g, 0xf2efe7, x, y + .9, z, 0, -3.1 + i * 1.24, 2.1, 2.3); }
    put("plaster", boxM(8.4, .6, 5.8, 2), 0xc9c6bf, x, y + 5.1, z, 0, 0, .3, 0);
    gable(x, y + 5.7, z, 0, 8, 5.4, .3, .5, .4, 0x6f747a);
    put("cedar", boxM(1.4, 2.4, .1, 1.4), 0x4a3a2e, x, y + .9, z, 0, 0, 1.2, 1.63);
    HALLS.push([x, z, 0, 10, 7.5]);
  }
  {   /* 寄席：杉板の小屋・大きな切妻・のれん・提灯 */
    const x = 3, z = -27.5, y = HN(x, z) - .1, w = 7, d = 6;
    put("stone", boxM(w + .3, 1.2, d + .3, 2), 0x8f8a82, x, y - .9, z, 0, 0, .6, 0);
    put("plaster", boxM(w, 3.6, d, 2.4), 0xe2dac8, x, y + .3, z, 0, 0, 1.8, 0);
    put("cedar", boxM(w + .06, 3.2, .12, 1.6), 0x80634f, x, y + .3, z, 0, 0, 1.6, d / 2); for (const s of [-1, 1]) put("cedar", boxM(.12, 1.1, d, 1.6), 0x7a5f4c, x, y + .3, z, 0, s * w / 2, .55, 0);
    put("cedar", boxM(3.2, 1.1, .05, 1), 0x9d2b26, x, y + .3, z, 0, 0, 2.05, d / 2 + .12);
    put("tile", boxM(w + .3, .12, 1.2, 2.2), 0x6f747a, x, y + .3, z, 0, 0, 3.2, d / 2 + .5, .4);
    gable(x, y + 3.9, z, 0, w, d, .5, .9, .6, 0x5f6266);
    for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(.32, 14, 10); g.scale(1, 1.4, 1); put("glow", g, 0xffffff, x, y + .3, z, 0, s * 2.7, 2.5, d / 2 + .5); }
    HALLS.push([x, z, 0, w + .6, d + 1]);
  }
  {   /* 研究所：石の本体・塔・銀の丸屋根・時計 */
    const x = 9, z = -23, y = HN(x, z) - .1;
    put("plaster", boxM(5.8, 5.4, 5.2, 2), 0x8e8d8a, x, y - 1, z, 0, 0, 2.7, 0); put("plaster", boxM(6.2, .4, 5.6, 2), 0xb0aea9, x, y + 4.4, z, 0, 0, .2, 0);
    put("plaster", boxM(2.4, 5.6, 2.4, 2), 0x8e8d8a, x, y + 4.8, z, 0, -1.4, 2.8, -1.2);
    put("metal", new THREE.SphereGeometry(2.1, 32, 14, 0, TAU, 0, Math.PI / 2), 0xffffff, x, y + 4.8, z, 0, 1.1, 0, .6);
    put("metal", new THREE.CylinderGeometry(.16, .22, 2.2, 12), 0xd8b47a, x, y + 4.8, z, 0, 1.6, 1.4, .9, 0, 0);
    put("metal", new THREE.CircleGeometry(.7, 32), 0xd8b47a, x, y + 4.8, z, 0, -1.4, 3.8, 0 + .01 - 1.2 + 1.21);
    gable(x, y + 10.4, z, 0, 2.6, 2.6, .55, .3, .3, 0x5f6266);
    put("cedar", boxM(1.2, 2.3, .1, 1.4), 0x3e3128, x, y + .2, z, 0, 0, 1.15, 2.62);
    HALLS.push([x, z, 0, 6.2, 5.6]);
  }
  for (const [x, z, ry, w, d] of HALLS) footprint(x, z, ry, w, d);
  await slice();
  for (const k of Object.keys(G)) { if (!G[k].length) continue; const mesh = new THREE.Mesh(mergeGeometries(G[k]), MAT[k]); mesh.castShadow = k !== "glow"; mesh.receiveShadow = true; mesh.name = "town-" + k; group.add(mesh); G[k].length = 0; await slice(); }
  return { colliders: cols, houses: nh };
}
