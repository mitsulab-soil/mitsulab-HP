/* 町並みと館（2026-11-30）── 胡蝶島の町・館（博物館・寄席・研究所）と、記録の地区の町の記録の家並み。
   ・家は実寸に近い町家（間口 5〜7 m・奥行 7〜9 m・一階 3 m・二階まで約 5.5 m・屋根の勾配 約 4.5 寸・軒の出 0.6〜0.9 m）。
   ・材は CC0 の写真：漆喰（x/02/tex/plaster）・杉板（x/02/tex/planks_cedar）・瓦（Poly Haven grey_roof_tiles_02 → x/58/tex/roof_tiles）・石（x/02/tex/rock_surface）。
   ・材ごとに一つの形へまとめる（家が何十軒でも、描く回数は材の数だけ）。色の違いは頂点の色で。
   ・記録の地区（右の島）は町の記録の島：古い町家と今の住宅・低い集合住宅の街区＋街路樹。記録の装置の場所（keepClear）はあける。
   島は描き起こした模式。 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2, V3 = THREE.Vector3;
const RND = (() => { let sd = 77123; return () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

/* 記録の装置の場所（ほかの担当が置く。ここには何も置かない）。ワールド座標（DX のずらしのあと） */
export const KEEP = [
  { id: "tower", type: "circle", x: 47, z: -6, r: 6 },
  { id: "hall", type: "rect", x0: 44, x1: 61, z0: -27, z1: -5 },   /* 12-01 門の前（南へ 6 m）を空ける。町家が門をふさいだ */
  { id: "plaza", type: "circle", x: 53, z: 13, r: 9 },
  { id: "pier", type: "circle", x: 36, z: -1, r: 6 },
];
const keepD = (x, z) => Math.min(...KEEP.map(k => k.type === "circle" ? Math.hypot(x - k.x, z - k.z) - k.r : Math.hypot(Math.max(k.x0 - x, 0, x - k.x1), Math.max(k.z0 - z, 0, z - k.z1))));
/* 記録の地区の目印（大宮の鳥居と社・参道・川越の時の鐘・渋谷の谷・網の柱・いつもの街の灯）。ワールド座標 */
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

/* 記録の地区の岩（右の島の決まり。index.html の RM2R と同じ） */
const RR = (x, z) => { const v = Math.max(0, Math.min(1, (x - 48) / 7)) * Math.max(0, Math.min(1, (-z + 8) / 14)); return v * v * (3 - 2 * v); };
export { keepD, landD, RR };
/* 12-21 町の並び（z2）と湖の岸線の計算（約 0.8 秒）を書き出して読む：地形・敷地・計算の中身が変わると印が合わず、その場で計算する。書き出し＝?planbake=1 の window.__planOut を yume/plan_z2.json へ */
export const planFetch = Z2 => !Z2 || /[?&](planbake|nobake)=1/.test(location.search) ? Promise.resolve(null) : fetch(new URL("plan_z2.json?v=1", import.meta.url)).then(r => r.ok ? r.json() : null).catch(() => null);
function planSig(Z) { let h = 7; const s = Z.townPlan.toString() + Z.T.lakeShore.toString() + JSON.stringify([Z.P, Z.SPAWN, Z.LAKE || 0, Z.SEA || 0]); for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; for (let i = 0; i < 160; i++) { const x = -32 + (i * 37 % 83), z = -20 + (i * 23 % 59); h = Math.imul(h, 31) + Math.round(Z.T.H(x, z) * 1000) | 0; } return h; }
let SHORE = null; export const shore = Z => SHORE || Z.T.lakeShore(72);
export function plan(Q, B) {
  if (Q.Z2) { const Z = Q.Z2, sg = planSig(Z);
    if (B && B.sig === sg) { for (let i = 0; i < B.n; i++) RND(); Z.STREETS.length = 0; Z.STREETS.push(...B.streets); SHORE = B.shore; window.__planUsed = 1; return { lots: B.lots, trees: B.trees }; }
    let n = 0; const o = Z.townPlan(Q, () => { n++; return RND(); }); if (/[?&]planbake=1/.test(location.search)) window.__planOut = JSON.stringify({ sig: sg, n, streets: Z.STREETS, shore: Z.T.lakeShore(72), lots: o.lots, trees: o.trees }); else if (B) console.warn("plan: 島が変わった＝その場で計算"); return o; }   /* 胡蝶島 z2：町は扇状地の等高線に沿って（座標は z2/world.js） */
  const { HN, SEA, sepX, DX, riverD, RM2 } = Q;
  const lots = [], trees = [];
  const flat = (x, z, r) => { const ys = [HN(x - r, z - r), HN(x + r, z - r), HN(x - r, z + r), HN(x + r, z + r), HN(x, z)]; return Math.max(...ys) - Math.min(...ys); };
  const BX = (ry, w, d) => Math.abs(Math.sin(ry)) > .7 ? [d / 2, w / 2] : [w / 2, d / 2]; let CUR = null;
  const hit = (x, z, r) => lots.some(l => { const a = CUR || [r, r]; return Math.abs(l.x - x) < l.hx + a[0] + .6 && Math.abs(l.z - z) < l.hz + a[1] + .6; });
  /* 12-06 本人：向きはそろえず、歴史的な集落のように地形に沿って（斜面では谷側・平地では南を基調に、ばらつき）。種類も古民家の変化（茅葺き・板壁・土壁） */
  const add = o => { if (o.isle === 0 && o.kind !== "apart") {
      const gx = HN(o.x + 2, o.z) - HN(o.x - 2, o.z), gz = HN(o.x, o.z + 2) - HN(o.x, o.z - 2), sl = Math.hypot(gx, gz), down = Math.atan2(-gx, -gz), u = RND();
      const base = sl > .35 ? down : u < .45 ? Math.PI / 2 : o.ry;   /* 南（+x）か、通りへ向く */
      o.ry = base + (RND() - .5) * .6; const k = RND(); o.kind = k < .28 ? "kaya" : k < .52 ? "itakabe" : k < .74 ? "tsuchi" : o.kind;   /* 12-10 土壁の家を増やす */
      const r = Math.max(o.w, o.d) / 2 + .2; o.hx = o.hz = r; lots.push(o); return; }
    [o.hx, o.hz] = BX(o.ry, o.w, o.d); lots.push(o); };
  /* ---- 胡蝶島 町：東西の通り（z≈6）と南北の通り（x≈-5）にそって、間口を通りへ向けた町家 */
  const TOWN = [-6, 6];
  const LK0 = (x, z) => !Q.LK || (Q.LK(x, z) > 1.3 && Q.LK(x, z, [-71, 3, 3.8, 2.7, .9]) > 1.5), SL = plan.statsL = {}, whyL = k => (SL[k] = (SL[k] || 0) + 1, (window.__tw && window.__tw.push(k)), false);
  const leftOK0 = (x, z, r) => (x < sepX(z) - 3 || whyL("side")) && (HN(x, z) > SEA + 1.3 || whyL("sea")) && (riverD(x, z) > r * .45 + 1.2 || whyL("river")) && (Math.hypot(x + 20, z - 14) < 56 || whyL("far")) && (Math.hypot(x - 2, z + 24) > 16 || whyL("hall")) && (Math.hypot(x + 44, z + 1) > 9 || whyL("forest")) && (Math.hypot(x + 8, z - 37) > 10 || whyL("beach")) && (Math.hypot(x + 30, z - 6) > 5.5 || whyL("plaza2")) && (Math.hypot(x + 2, z - 8) > 8 && Math.hypot(x + 10, z - 4) > 6.5 || whyL("view")) && (LK0(x, z) || whyL("pond")) && (x > -38 || Math.abs(z - (-2 + (x + 48) * .2)) > 3.2 || whyL("path")) && (flat(x, z, r * .7) < 1.6 || whyL("slope"));
  const leftOK = (x, z, r) => leftOK0(x, z, r) && (Math.hypot(x - TOWN[0], z - TOWN[1]) > 3.2 + r * .2 || whyL("plaza")) && (!(x > -19.5 - r * .6 && x < -8.5 + r * .6 && z > 13.5 - r * .6 && z < 23 + r * .6) || whyL("paddy")) && (!hit(x, z, r) || whyL("hit"));
  for (const row of [0, 1, 2]) for (const side of [-1, 1]) for (const xo of [-1, 1]) for (let k = 0; k < 6; k++) {   /* 12-02 本人「まちをもう少し大きく」：通りを延ばし、裏にもう一列 */   /* r24：通りを広げ、裏にもう一列（屋根が連なって奥へ続く） */
    const w = 5.4 + RND() * .7, d = 7 + RND() * 1.4, x = -5 + xo * (3.6 + w / 2 + k * 6.3) + row * (RND() - .5) * 2, z = 6 + side * (3.4 + d / 2 + row * (d + 1.6)), r = Math.hypot(w, d) / 2;
    CUR = BX(0, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: "machiya", x, z, ry: side < 0 ? 0 : Math.PI, w, d, st: RND() < .6 ? 2 : 1, rad: r * .8 });
  }
  for (const row of [0, 1, 2]) for (const side of [-1, 1]) for (const zo of [-1, 1]) for (let k = 0; k < 6; k++) {
    const w = 5.4 + RND() * .7, d = 7 + RND() * 1.4, z = 6 + zo * (3.6 + w / 2 + k * 6.3) + row * (RND() - .5) * 2, x = -5 + side * (3.4 + d / 2 + row * (d + 1.6)), r = Math.hypot(w, d) / 2;
    CUR = BX(Math.PI / 2, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: "machiya", x, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, st: RND() < .5 ? 2 : 1, rad: r * .8 });
  }
  window.__tw = [];
  /* 12-02 本人「まちをもう少し大きく」：西の新しい町並み＝東西の通り（z≈6 の延長）と、南北の通り（x≈-28）。間口を通りへ向け、裏にもう一列 */
  for (let i = 0; i < 5; i++) for (const side of [-1, 1]) for (const row of [0, 1]) {
    const w = 5.3 + RND() * .8, d = 6.8 + RND() * 1.4, x = -13 - i * 7.3 + (RND() - .5) * .5, z = 6 + side * (3.4 + d / 2 + row * (d + 1.4)) + (RND() - .5) * .4, r = Math.hypot(w, d) / 2;
    window.__tw && window.__tw.push([x|0,z|0]); CUR = BX(0, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: RND() < .25 ? "house" : "machiya", x, z, ry: (side < 0 ? 0 : Math.PI) + (RND() - .5) * .03, w, d, st: RND() < .55 ? 2 : 1, rad: r * .8 });
  }
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
    const w = 5.3 + RND() * .8, d = 6.8 + RND() * 1.4, z = -14 + i * 7.3 + (RND() - .5) * .5, x = -28 + side * (3.2 + d / 2) + (RND() - .5) * .4, r = Math.hypot(w, d) / 2;
    if (Math.abs(z - 6) < 6) continue;
    CUR = BX(Math.PI / 2, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: RND() < .3 ? "house" : "machiya", x, z, ry: (side < 0 ? Math.PI / 2 : -Math.PI / 2) + (RND() - .5) * .03, w, d, st: RND() < .5 ? 2 : 1, rad: r * .8 });
  }
  /* 町の裏の家並み：通りから一本入った所にも家を（向きは通りへ、少しずつ不ぞろい） */
  for (const [gx, gz] of [...Array(5 * 6)].map((_, i) => [-44 + (i % 5) * 7.4, -18 + Math.floor(i / 5) * 8.6])) {   /* 12-02 本人「町をもっと広く」：西の裏町と、東の通りの先にも */
    const w = 5.2 + RND() * .9, d = 6.6 + RND() * 1.3, x = gx + (RND() - .5) * 1.6, z = gz + (RND() - .5) * 1.4, r = Math.hypot(w, d) / 2, face = z < 6 ? 0 : Math.PI;
    CUR = BX(face, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: RND() < .35 ? "house" : "machiya", x, z, ry: face + (RND() - .5) * .06, w, d, st: RND() < .5 ? 2 : 1, rad: r * .8 });
  }
  /* 12-06 本人「町を広く」：通りの格子（14 m ごと）に沿って街区を足す。間口は通りへ、少しずつ不ぞろいに */
  for (let gx = -66; gx <= 10; gx += 6.8) for (let gz = -18; gz <= 58; gz += 24) for (const [oz, f] of [[-7, 0], [7, Math.PI]]) for (const ox of [0]) {
    const w = 5.0 + RND() * 1.8, d = 6.2 + RND() * 1.8, x = gx + ox + (RND() - .5) * .8, z = gz + oz + (RND() - .5) * .8, r = Math.hypot(w, d) / 2;
    CUR = BX(f, w, d); if (leftOK(x, z, r * .8)) add({ isle: 0, kind: RND() < .35 ? "house" : "machiya", x, z, ry: f + (RND() - .5) * .05, w, d, st: RND() < .5 ? 2 : 1, rad: r * .8 });
  }
  window.__tw2 = window.__tw; window.__tw = null;
  /* r22：町ごとの違い＝大宮（参道の近く）は戸建ての住宅、川越（時の鐘の近く）は蔵と町家、渋谷（谷）は 4〜6 階の集合住宅とビル */
  const DC = { omiya: [27 + DX, -14], kawagoe: [45 + DX, -25], shibuya: [40 + DX, 11] };
  const DN = (x, z) => Object.entries(DC).reduce((b, [k, [a, c]]) => { const d = Math.hypot(x - a, z - c); return d < b[1] ? [k, d] : b; }, ["", 1e9])[0];
  const DIST = (x, z, u) => { const n = DN(x, z); return n === "kawagoe" ? (u < .55 ? "kura" : "machiya") : n === "shibuya" ? (u < .75 ? "apart" : "house") : (u < .75 ? "house" : u < .9 ? "machiya" : "apart"); };
  /* ---- 記録の地区：通りで区切った街区（間口を南北の通りへ）。町家・住宅・低い集合住宅をまぜる */
  const ST = plan.stats = {};
  const why = (k) => (ST[k] = (ST[k] || 0) + 1, false);
  const rightOK = (x, z, r) => (x > sepX(z) + DX / 2 + 2 || why("side")) && (HN(x, z) > SEA + 1.2 || why("sea")) && (keepD(x, z) > r + 1 || why("keep")) && (landD(x, z) > r * .75 || why("land")) && (RR(x - DX, z) < .2 || why("rock")) && (flat(x, z, r * .7) < 1.9 || why("slope")) && (!hit(x, z, r) || why("hit")) && (segD(x, z, 27 + DX, -14, 35 + DX, -12) > r + 2.2 || why("sando"));
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) {
    const x = 38 + i * 6.6 + Math.floor(i / 2) * 3.4, z = -36 + j * 7 + Math.floor(j / 2) * 3.8, face = j % 2 ? Math.PI : 0, u = RND();
    const kind = DIST(x, z, u);
    const w = kind === "apart" ? 9.6 : kind === "house" ? 6.6 + RND() * .8 : 5.4 + RND() * .6, d = kind === "apart" ? 6.8 : kind === "house" ? 6.6 + RND() * .6 : 6.8, r = Math.hypot(w, d) / 2;
    CUR = BX(face, w, d); if (rightOK(x, z, r * .85)) add({ isle: 1, kind, x, z, ry: face, w, d, st: kind === "apart" ? (DN(x, z) === "shibuya" ? 4 + Math.floor(RND() * 3) : 3) : 2, rad: r * .85 });
  }
  /* すき間を埋める：向きを通りにそろえた家を、島の空いた所へ（街区の外の路地ぞい） */
  for (let t = 0, n = 0; t < 3200 && n < 75; t++) {
    const x = 40 + RND() * 48, z = -34 + RND() * 66, face = [0, Math.PI / 2, Math.PI, -Math.PI / 2][Math.floor(RND() * 4)], u = RND();
    const kind = DIST(x, z, u), w = kind === "apart" ? 9.2 : kind === "house" ? 6.4 + RND() * .8 : 5.4 + RND() * .6, d = kind === "apart" ? 6.6 : kind === "house" ? 6.4 + RND() * .6 : 6.8, r = Math.hypot(w, d) / 2;
    CUR = BX(face, w, d); if (rightOK(x, z, r * .85)) { add({ isle: 1, kind, x, z, ry: face, w, d, st: kind === "apart" ? (DN(x, z) === "shibuya" ? 4 + Math.floor(RND() * 3) : 3) : 2, rad: r * .85 }); n++; }
  }
  /* 川越の蔵（黒漆喰・厚い屋根）を時の鐘の西に一列 */
  for (let k = 0; k < 4; k++) { const x = 64 + k * 6.4, z = -30.5 + k * .5; if (HN(x, z) > SEA + 1.2 && keepD(x, z) > 6 && (CUR = [2.7, 3.3], !hit(x, z, 3.5))) add({ isle: 1, kind: "kura", x, z, ry: -.17 + Math.PI, w: 5.4, d: 6.6, st: 2, rad: 3.6 }); }
  /* 街路樹：記録の地区の東西の通り（街区のあいだ）に 10 m ごと */
  for (let j = 1; j < 12; j += 2) { const z = -36 + j * 7 + Math.floor(j / 2) * 3.8 + 3.5 + 1.9; if (j >= 10) break; for (let x = 38; x < 92; x += 8) { const xx = x + RND() * 2; CUR = null; if (rightOK(xx, z, 1.8) && !lots.some(l => Math.hypot(l.x - xx, l.z - z) < l.rad + 2.5)) trees.push([xx, z]); } }
  CUR = null;
  /* 大宮の参道の並木（index.html の sando と同じ所＝ずらしのあと） */
  for (const [x, z] of Q.sando || []) { const X = x > sepX(z) ? x + DX : x; trees.push([X, z, 1]); }
  return { lots, trees };
}

export async function build(Q, C, P) {
  const { HN, MOB } = Q, { tex, T02, T58, slice, group } = C;
  const mk = (map, n, orm, o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, map: tex(map), normalMap: n ? tex(n, false) : null, roughnessMap: orm ? tex(orm, false) : null, roughness: 1, metalness: 0 }, o));
  /* 2026-11-30 風化：壁の汚れ・軒下からの雨だれの筋・日に焼けた退色・足もとの泥はねと苔。
     頂点の wx＝（家の地面からの高さ, 軒からの深さ）を使う（家ごとに違う高さでも、同じ材のまま一回で描く） */
  const WX = (m, kind) => { m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 wx; varying vec2 vWx; varying vec3 vWq;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWx=wx; vWq=(modelMatrix*vec4(transformed,1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec2 vWx; varying vec3 vWq;
float hq_(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.71)))*43758.55);}
float vn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hq_(i),hq_(i+vec3(1,0,0)),f.x),mix(hq_(i+vec3(0,1,0)),hq_(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq_(i+vec3(0,0,1)),hq_(i+vec3(1,0,1)),f.x),mix(hq_(i+vec3(0,1,1)),hq_(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
{ float hb=vWx.x, et=vWx.y; vec3 c=diffuseColor.rgb; float a=vWq.x+vWq.z;
  float col=vn_(vec3(a*4.2,0.,0.))*.65+vn_(vec3(a*11.,3.,0.))*.35;
  float st=et>0.?smoothstep(.5,.85,col)*exp(-et*(.28+.35*vn_(vec3(a*.7,9.,0.))))*(.7+.3*vn_(vec3(a*6.,vWq.y*1.4,1.))):0.;
  c*=1.-${kind === "cedar" ? ".3" : ".45"}*st;                                 /* 雨だれの筋 */
  c*=1.-.1*smoothstep(1.,0.,et)*step(0.,et);                                   /* 軒の下のくすみ */
  float fd=vn_(vWq*.45+7.); c=mix(c,vec3(dot(c,vec3(.3,.45,.25)))*1.04,${kind === "cedar" ? ".35" : ".18"}*fd);   /* 日に焼けた退色 */
  c*=.9+.16*vn_(vWq*1.7);                                                      /* 壁のむら・汚れ */
  ${kind === "plaster" ? `c*=.9+.14*vn_(vWq*vec3(.6,.25,.6)+2.)+.06*vn_(vWq*6.3);   /* 12-08 本人：漆喰の大きなむらと細かな汚れ */
  { float ck=abs(vn_(vec3(a*3.1,vWq.y*2.2,4.))-.5); c*=1.-.1*smoothstep(.012,.0,ck)*step(.8,vn_(vec3(a*.9,vWq.y*.5,8.))); }   /* 細いひび（ところどころ） */
  c*=1.-.12*smoothstep(.55,.9,vn_(vec3(a*7.,vWq.y*.35,6.)))*smoothstep(1.6,.2,hb);   /* 腰のあたりの雨じみ */` : ""}
  float sp=(1.-smoothstep(.08,.5+.3*vn_(vec3(a*2.,0.,5.)),hb))*(.55+.45*vn_(vWq*18.));
  c=mix(c,c*vec3(.55,.47,.37),clamp(sp,0.,1.)*.85);                             /* 泥はね */
  float ms=(1.-smoothstep(-.1,.28+.22*vn_(vec3(a*1.3,0.,2.)),hb))*smoothstep(.45,.75,vn_(vWq*2.3+3.));
  c=mix(c,vec3(.16,.21,.1)*(.75+.5*vn_(vWq*9.)),ms*.7);                        /* 苔 */
  diffuseColor.rgb=c; }`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*${kind === "cedar" ? ".4" : ".08"};`);   /* 12-08 本人：日陰の家が黒く沈んだ＝空からの回り込みの光を少し足す（模式でなく昼の見え方に寄せる） */
  }; m.customProgramCacheKey = () => "town-wx-" + kind; return m; };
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
  WX(MAT.plaster, "plaster"); WX(MAT.cedar, "cedar"); WX(MAT.stone, "stone");
  let CY0 = -1e3, CTOP = -1e3;   // 今の家の地面の高さと軒の高さ（wx のもと）
  const GAIN = { plaster: [2.55, 2.55, 2.65], cedar: [.46, .6, 2.3], stone: [1.18, 1.32, 1.52], tile: [1.05, 1.05, 1.08] };
  const G = { plaster: [], cedar: [], tile: [], stone: [], glass: [], metal: [], glow: [] };
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  /* 一つの部品を置く：g（ローカル）を家の向き・位置へ、頂点に色 */
  let HLX = 0, HLZ = 0;   /* 12-06 本人：家ごとに数 cm のゆらぎ（部材の傾き） */
  const put = (k, g, c, x, y, z, ry, lx = 0, ly = 0, lz = 0, rx = 0, rly = 0) => {
    g = g.index ? g.toNonIndexed() : g; e.set(rx + HLX, rly, HLZ); q.setFromEuler(e); m4.compose(new V3(lx, ly, lz), q, new V3(1, 1, 1)); g.applyMatrix4(m4);
    e.set(0, ry, 0); q.setFromEuler(e); m4.compose(new V3(x, y, z), q, new V3(1, 1, 1)); g.applyMatrix4(m4);
    col.set(c); const gn = GAIN[k]; if (gn) { col.r *= gn[0]; col.g *= gn[1]; col.b *= gn[2]; } if (k === "cedar") col.multiplyScalar(1.15);   /* 12-08 本人：日陰の板壁が黒く沈んだ＝杉の地の色を昼の明るさに */ const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    { const p = g.attributes.position, w = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const yy = p.getY(i); w[i * 2] = yy - CY0; w[i * 2 + 1] = CTOP - yy; } g.setAttribute("wx", new THREE.BufferAttribute(w, 2)); }
    for (const nm of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color", "wx"].includes(nm)) g.deleteAttribute(nm);
    G[k].push(g);
  };
  /* 切妻の屋根：棟は x（間口）にそう＝平入り。勾配 θ・軒の出 ov・けらばの出 og */
  const gable = (x, y, z, ry, w, d, th, ov, og, c, ridge = 0x3a3d40) => {
    const half = d / 2 + ov, L = half / Math.cos(th), rise = (d / 2) * Math.tan(th);
    /* 瓦の段：一段ずつ少しずれ・傾き・色むら（実物の瓦の列のように不ぞろい） */
    { const RW = MOB ? .62 : .34, nr = Math.max(2, Math.ceil(L / RW)), rl = L / nr, cy = rise - Math.tan(th) * (half / 2) - .02, tc = new THREE.Color();
      for (const s of [-1, 1]) for (let r = 0; r < nr; r++) {
        const t = -L / 2 + rl * (r + .5), a = s * th + (RND() - .5) * .035, jx = (RND() - .5) * .06, jy = (RND() - .5) * .025;
        const cz = s * half / 2 + Math.cos(th) * t, cyy = cy - Math.sin(s * th) * t + jy;
        tc.set(c).multiplyScalar(.9 + RND() * .18); put("tile", boxM(w + og * 2 + (RND() - .5) * .05, .15, rl + .05, 2.2), tc.getHex(), x, y, z, ry, jx, cyy, cz, a, (RND() - .5) * .012); } }
    put("tile", boxM(w + og * 2 + .1, .26, .34, 2), ridge, x, y, z, ry, 0, rise + .1, 0);
    put("tile", boxM(w + og * 2 + .2, .14, .5, 2), ridge, x, y, z, ry, 0, rise + .27, 0);   // 棟の冠瓦（二段）
    for (const e of [-1, 1]) { put("tile", boxM(.34, .5, .2, 1), 0x34373a, x, y, z, ry, e * (w / 2 + og + .02), rise + .18, 0);   // 棟の端の鬼瓦（簡略）
      for (const s of [-1, 1]) put("cedar", boxM(.1, .3, L + .05, 1.6), 0x2f2620, x, y, z, ry, e * (w / 2 + og + .03), rise - Math.tan(th) * (half / 2) - .1, s * half / 2, s * th, 0); }   // 破風板
    for (const s of [-1, 1]) put("cedar", boxM(w + og * 2 - .1, .04, ov, 1.6), 0x221b16, x, y, z, ry, 0, -.12, s * (d / 2 + ov / 2));   // 軒裏（影）
    put("cedar", boxM(w + .1, .22, d + .1, 1.6), 0x3b2f26, x, y, z, ry, 0, -.11, 0);   // 軒桁
    put("plaster", tri(d, rise, 2.5), 0xe4ddcc, x, y, z, ry, w / 2 - .05, 0, 0, 0, Math.PI / 2); put("plaster", tri(d, rise, 2.5), 0xe4ddcc, x, y, z, ry, -w / 2 + .05, 0, 0, 0, Math.PI / 2);
    return rise;
  };
  /* 12-08 本人：屋根の形のばらつき＝寄棟（よせむね）。四方へ流れる瓦の面、棟は間口にそう */
  const hip = (x, y, z, ry, w, d, th, ov, c, ridge = 0x3a3d40) => {
    const A = w / 2 + ov * .8, B = d / 2 + ov, rise = (d / 2) * Math.tan(th), r = Math.max(.2, A - B), y0 = -Math.tan(th) * ov;
    const P = [[-A, y0, B], [A, y0, B], [r, rise, 0], [-r, rise, 0], [A, y0, -B], [-A, y0, -B]];
    const F = [[0, 1, 2], [0, 2, 3], [4, 5, 3], [4, 3, 2], [1, 4, 2], [5, 0, 3]], pos = [], uv = [];
    for (const f of F) for (const i of f) { const p = P[i]; pos.push(p[0], p[1], p[2]); uv.push(p[0] / 2.2, (p[2] + p[1]) / 2.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const tc = new THREE.Color(c).multiplyScalar(.92 + RND() * .14); put("tile", g, tc.getHex(), x, y, z, ry, 0, .02, 0);
    put("tile", boxM(r * 2 + .3, .24, .32, 2), ridge, x, y, z, ry, 0, rise + .08, 0);
    put("cedar", boxM(w + .1, .22, d + .1, 1.6), 0x3b2f26, x, y, z, ry, 0, -.11, 0);
    return rise;
  };
  const cols = [];
  const ground = (l) => { const ys = [HN(l.x - l.w / 2, l.z - l.d / 2), HN(l.x + l.w / 2, l.z - l.d / 2), HN(l.x - l.w / 2, l.z + l.d / 2), HN(l.x + l.w / 2, l.z + l.d / 2), HN(l.x, l.z)], mn = Math.min(...ys); return (Q.Z2 ? mn + (ys.reduce((a, b) => a + b) / 5 - mn) * .6 : mn) - .05; };   /* 12-07 3 巡目 z2：斜面の家は低い角に合わせず少し埋める（基礎の石が通りから高く見えていた） */
  const footprint = (x, z, ry, w, d) => { const long = Math.max(w, d), short = Math.min(w, d), r = short / 2 + .15, n = Math.max(1, Math.ceil(long / short)), ax = w >= d ? [Math.cos(ry), -Math.sin(ry)] : [Math.sin(ry), Math.cos(ry)];
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) - .5) * (long - short); cols.push({ x: +(x + ax[0] * t).toFixed(2), z: +(z + ax[1] * t).toFixed(2), r: +r.toFixed(2) }); } };
  const WALL = { machiya: [0xe2d8c2, 0xc9b28c, 0xd6c6a6, 0xb79e78], house: [0xd8cbb0, 0xc2aa84, 0xcdbb98, 0xb59c78, 0xa98f6c], apart: [0xd4c6aa, 0xc4ae8a, 0xcdbd9e] };   /* 12-10 本人「石・古木・土の伝統的な風合いに」：白い壁を減らし土壁の色に */
  const TILE = [0x8c9096, 0x6f747a, 0x9a9590, 0x5f6266, 0x7a6252, 0x58524c, 0x8a7a68];
  let nh = 0; const DET = [];
  for (const l of P.lots) {
    const { x, z } = l, ry = l.ry + (RND() - .5) * .07, w = l.w * (Q.Z2 ? .94 + RND() * .12 : .9 + RND() * .24), d = l.d * (Q.Z2 ? .94 + RND() * .12 : .92 + RND() * .2), y = ground(l);   /* 12-07 HP 85 点の指摘：箱を並べたように見えた＝間口・奥行・向きを家ごとに少しずつ不ぞろいに */ CY0 = y; CTOP = -1e3; const wc = (WALL[l.kind] || WALL.machiya)[Math.floor(RND() * 5) % (WALL[l.kind] || WALL.machiya).length], tc = TILE[Math.floor(RND() * TILE.length)], PV = (RND() - .5) * .14, HV = (RND() - .5) * .8; HLX = (RND() - .5) * .008; HLZ = (RND() - .5) * .008;
    put("stone", boxM(w + .2, 1.3, d + .2, 2), 0x8f8676, x, y - 1, z, ry, 0, .65 - .0, 0);   // 基礎（地面の下まで）
    if (l.kind === "kaya") {   /* 12-06 本人「古民家のように」：茅葺きの寄棟・土壁・平屋（色と傷みに差） */
      const H = 2.7 + RND() * .3, wall = [0xb59c78, 0xa98f6c, 0xc2ab88][Math.floor(RND() * 3)]; CTOP = y + .3 + H + 3.6;
      put("plaster", boxM(w, H, d, 2.4), wall, x, y + .3, z, ry, 0, H / 2, 0);
      put("cedar", boxM(w + .04, .9, d + .04, 1.6), 0x5e4a38, x, y + .3, z, ry, 0, .45, 0);   // 腰板
      put("cedar", boxM(w * .3, 2, .12, 1.6), 0x3b2e24, x, y + .3, z, ry, -w * .2, 1, d / 2 + .02);   // 戸口
      for (const s2 of [-1, 1]) put("cedar", boxM(.14, H, .14, 1.6), 0x4a3a2c, x, y + .3, z, ry, s2 * w / 2, H / 2, d / 2 + .03);
      const rise = 2.6 + RND() * .7, thc = [0xc2a46a, 0xb39660, 0xcbb07a, 0xa88d5c][Math.floor(RND() * 4)];   /* 明るい藁色（古いものほど灰がかる） */
      const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w + 1.9, rise, d + 1.9); g.translate(0, rise / 2, 0);
      { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (RND() - .5) * .08); }   // 茅のたわみ
      put("plaster", g, thc, x, y + .3 + H - .35, z, ry, 0, 0, 0);
      put("cedar", boxM(w * .45, .45, .9, 1.6), 0x4f4436, x, y + .3 + H - .35, z, ry, 0, rise - .05, 0);   // 棟（押さえ）
      put("plaster", boxM(w + 1.95, .62, d + 1.95, 1.2), 0x8e7548, x, y + .3 + H - .62, z, ry, 0, 0, 0);   // 軒の茅の厚み（切り口は暗い藁色）
    } else if (l.kind === "machiya" || l.kind === "kura" || l.kind === "itakabe" || l.kind === "tsuchi") {
      const kura = l.kind === "kura", h1 = kura ? 3.4 : 2.7 + RND() * .7, h2 = l.st === 2 ? (kura ? 2.6 : 2.3) : 0, H = h1 + h2, wcol = kura ? 0x2e2b29 : l.kind === "itakabe" ? [0x5a4636, 0x6a5240, 0x4e3e30][Math.floor(RND() * 3)] : l.kind === "tsuchi" ? [0xb59c78, 0xa88e6a][Math.floor(RND() * 2)] : wc; CTOP = y + .3 + H;
      put(l.kind === "itakabe" ? "cedar" : "plaster", boxM(w, H, d, l.kind === "itakabe" ? 1.6 : 2.4), wcol, x, y + .3, z, ry, 0, H / 2, 0);
      if (!kura) {
        put("cedar", boxM(w + .04, h1 - .2, .1, 1.6), 0x8a7060, x, y + .3, z, ry, 0, (h1 - .2) / 2, d / 2);            // 一階の表は杉板
        put("cedar", boxM(w * .3, 2.1, .14, 1.6), 0x4a3a2e, x, y + .3, z, ry, -w * .25, 1.05, d / 2 + .02);              // 戸口
        for (let k = 0; k < 11; k++) put("cedar", boxM(.05, 1.7, .06, 1.6), 0x5a4636, x, y + .3, z, ry, w * .02 + k * w * .043, 1.2, d / 2 + .1);   // 格子
        put("cedar", boxM(w + .04, .7, .12, 1.6), 0x7d6655, x, y + .3, z, ry, 0, .35, -d / 2); for (const s of [-1, 1]) put("cedar", boxM(.12, .7, d, 1.6), 0x7d6655, x, y + .3, z, ry, s * w / 2, .35, 0);  // 腰板
        /* 真壁：柱と胴差・窓（妻側と背面にも） */
        const PC = 0x4e3d30;
        for (const s of [-1, 1]) { const n = Math.max(2, Math.round(d / 1.8)); for (let k = 0; k <= n; k++) put("cedar", boxM(.08, H, .16, 1.6), PC, x, y + .3, z, ry, s * (w / 2 + .03), H / 2, -d / 2 + k * d / n);
          for (const hh of h2 ? [h1, H - .05] : [H - .05]) put("cedar", boxM(.07, .18, d + .1, 1.6), PC, x, y + .3, z, ry, s * (w / 2 + .03), hh, 0);
          put("plaster", boxM(.05, .96, 1.36, 1), 0xd8d0bc, x, y + .3, z, ry, s * (w / 2 + .02), 1.7, -d * .18);   /* 12-08 本人：窓が板に見えた＝奥に障子の白、手前に格子と枠 */ for (const t of [-1, 1]) { put("cedar", boxM(.09, 1.08, .07, 1.6), 0x4a3a2d, x, y + .3, z, ry, s * (w / 2 + .07), 1.7, -d * .18 + t * .72); put("cedar", boxM(.09, .07, 1.5, 1.6), 0x4a3a2d, x, y + .3, z, ry, s * (w / 2 + .07), 1.7 + t * .52, -d * .18); } for (let k = 0; k < 6; k++) put("cedar", boxM(.06, .96, .04, 1), 0x5e4a3b, x, y + .3, z, ry, s * (w / 2 + .08), 1.7, -d * .18 - .6 + k * .24); }
        { const n = Math.max(2, Math.round(w / 1.8)); for (let k = 0; k <= n; k++) put("cedar", boxM(.16, H, .08, 1.6), PC, x, y + .3, z, ry, -w / 2 + k * w / n, H / 2, -d / 2 - .03);
          for (const hh of h2 ? [h1, H - .05] : [H - .05]) put("cedar", boxM(w + .1, .18, .07, 1.6), PC, x, y + .3, z, ry, 0, hh, -d / 2 - .03);
          put("cedar", boxM(1.6, 1, .07, 1.6), 0x3d3027, x, y + .3, z, ry, w * .2, 1.7, -d / 2 - .04); for (let k = 0; k < 7; k++) put("cedar", boxM(.05, .96, .06, 1), 0x6a5444, x, y + .3, z, ry, w * .2 - .72 + k * .24, 1.7, -d / 2 - .08);
          if (h2) put("cedar", boxM(1.4, .6, .07, 1.2), 0x3d3027, x, y + .3, z, ry, -w * .18, h1 + h2 * .55, -d / 2 - .04); }
        put("cedar", boxM(w + .06, .18, .1, 1.6), PC, x, y + .3, z, ry, 0, h1 - .1, d / 2 + .04);   // 表の胴差
      } else {
        put("plaster", boxM(w + .1, .5, d + .1, 2.4), 0xe8e2d4, x, y + .3, z, ry, 0, H - .6, 0);
        put("cedar", boxM(1.6, 2.2, .2, 1.6), 0x3a2e26, x, y + .3, z, ry, 0, 1.1, d / 2 + .02);
      }
      if (!kura) { put("tile", boxM(2.1, .05, .45, 1.4), 0x4f5256, x, y + .3, z, ry, w * .2, 2.4, -d / 2 - .22, -.16);   // 背の窓の霧除け
        put("cedar", boxM(w + .1, .06, .16, 1.6), 0x3b2f26, x, y + .3, z, ry, 0, .62, d / 2 + .1); }   // 格子の下の敷居（影の線）
      if (h2) { put("tile", boxM(w + .2, .12, 1.1, 2.2), tc, x, y + .3, z, ry, 0, h1 + .15, d / 2 + .45, .38);   // 一階の庇
        put("plaster", boxM(w * .55, .7, .1, 1.2), 0xb9b1a1, x, y + .3, z, ry, 0, h1 + h2 * .5, d / 2 + .02); { const nn = Math.max(4, Math.round(w * .55 / .22)); for (let k = 0; k < nn; k++) put("cedar", boxM(.06, .5, .04, 1), 0x2e261f, x, y + .3, z, ry, -w * .275 + (k + .5) * w * .55 / nn, h1 + h2 * .5, d / 2 + .08); } }   /* 12-08 虫籠窓＝漆喰に縦の細い穴（板一枚に見えた） */     // 二階の窓（虫籠窓の板）
      { const rf = kura ? 0 : RND(); if (rf < .58) gable(x, y + .3 + H, z, ry, w, d, (kura ? .42 : .42) + PV /* 12-07 蔵も 5 寸以内（tan(.46)=.496） */, (kura ? .5 : .85) + PV, .55, kura ? 0x55585c : tc);
        else if (rf < .84) hip(x, y + .3 + H, z, ry, w, d, .44 + PV, .85, tc);   /* 寄棟 */
        else { const rs = hip(x, y + .3 + H, z, ry, w, d, .4 + PV, .85, tc); gable(x, y + .3 + H + rs * .45, z, ry, w * .55, d * .5, .5, .25, .2, tc); } }   /* 入母屋：寄棟の上に小さな切妻 */
    } else if (l.kind === "house") {
      const H = 5.6 + HV; CTOP = y + .3 + H; put("plaster", boxM(w, H, d, 2.2), wc, x, y + .3, z, ry, 0, H / 2, 0);
      for (const fl of [1.6, 4.3]) for (const s of [-1, 1]) put("glass", boxM(1.5, 1.2, .08, 1), 0xffffff, x, y + .3, z, ry, s * w * .25, fl, d / 2 + .02);
      put("cedar", boxM(1, 2.1, .1, 1.6), 0x6b5242, x, y + .3, z, ry, w * .38 - .6, 1.05, d / 2 + .04);
      for (const s of [-1, 1]) for (const fl of [1.6, 4.3]) { put("glass", boxM(.08, 1.1, 1.3, 1), 0xffffff, x, y + .3, z, ry, s * (w / 2 + .02), fl, -d * .15); put("plaster", boxM(.14, .08, 1.5, 1), 0xbab4a8, x, y + .3, z, ry, s * (w / 2 + .03), fl - .6, -d * .15); }
      for (const fl of [1.6, 4.3]) put("glass", boxM(1.6, 1.1, .08, 1), 0xffffff, x, y + .3, z, ry, 0, fl, -d / 2 - .02);
      put("plaster", boxM(w + .06, .14, d + .06, 2), 0xa8a196, x, y + .3, z, ry, 0, 2.95, 0);   // 一階と二階の境の水切り
      /* 2026-11-30 壁の奥行き：窓の枠・窓台・霧除けの小庇・二階の雨戸の戸袋・玄関の庇 */
      for (const zs of [1, -1]) for (const fl of [1.6, 4.3]) for (const s of zs > 0 ? [-1, 1] : [0]) {
        const ww = zs > 0 ? 1.5 : 1.6, cx = zs > 0 ? s * w * .25 : 0, fz = zs * (d / 2 + .06);
        for (const t of [-1, 1]) { put("metal", boxM(.06, 1.3, .1, 1), 0x6d6a64, x, y + .3, z, ry, cx + t * (ww / 2 + .02), fl, fz); put("metal", boxM(ww + .1, .06, .1, 1), 0x6d6a64, x, y + .3, z, ry, cx, fl + t * .63, fz); }
        put("plaster", boxM(ww + .3, .07, .2, 1), 0xb0a99c, x, y + .3, z, ry, cx, fl - .7, zs * (d / 2 + .1));          // 窓台
        put("tile", boxM(ww + .5, .05, .42, 1.4), 0x5c5f63, x, y + .3, z, ry, cx, fl + .82, zs * (d / 2 + .2), zs * .16);   // 霧除けの小庇
        if (fl > 3 && zs > 0) put("metal", boxM(.75, 1.35, .16, 1), 0xa39d92, x, y + .3, z, ry, cx + s * (ww / 2 + .45), fl, d / 2 + .09);   // 雨戸の戸袋
      }
      put("tile", boxM(1.6, .08, .9, 1.4), 0x4f5256, x, y + .3, z, ry, w * .38 - .6, 2.4, d / 2 + .45, .12);   // 玄関の庇
      for (const t of [-1, 1]) put("metal", boxM(.04, .04, .9, 1), 0x3a3a3a, x, y + .3, z, ry, w * .38 - .6 + t * .7, 2.32, d / 2 + .45);
      gable(x, y + .3 + H, z, ry, w, d, .4 + PV, .6, .45, tc);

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
      const fh = 2.9, H = fh * l.st + .4; CTOP = y + .3 + H; put("plaster", boxM(w, H, d, 2.4), wc, x, y + .3, z, ry, 0, H / 2, 0);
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
    /* 縁側（平屋の町家の裏の庭側）：杉の床・束・沓石 */
    if ((l.kind === "machiya" || l.kind === "itakabe" || l.kind === "tsuchi") && l.st === 1 && RND() < .8) { const ew = w * .72, ed = .82;
      put("cedar", boxM(ew, .07, ed, 1.6), 0x7c6450, x, y + .3, z, ry, 0, .42, -d / 2 - ed / 2);
      put("cedar", boxM(ew, .12, .1, 1.6), 0x4e3d30, x, y + .3, z, ry, 0, .32, -d / 2 - ed + .05);
      for (let k = 0; k < 4; k++) { const lx = -ew / 2 + .1 + k * (ew - .2) / 3; put("cedar", boxM(.1, .5, .1, 1), 0x4e3d30, x, y + .3, z, ry, lx, .1, -d / 2 - ed + .08); put("stone", boxM(.22, .16, .22, 1), 0x8f8a82, x, y + .3, z, ry, lx, -.18, -d / 2 - ed + .08); }
      put("stone", boxM(.7, .2, .4, 1), 0x9a958c, x, y + .3, z, ry, 0, -.12, -d / 2 - ed - .3);   // 沓脱ぎ石
      footprint(x + Math.sin(ry) * -(d / 2 + .45), z + Math.cos(ry) * -(d / 2 + .45), ry, ew, 1.1); }
    DET.push({ l, y });
    footprint(x, z, ry, w + .4, d + .4); nh++;
    if (nh % 8 === 0) await slice();
  }
  /* ---- 館（博物館・寄席・研究所）：index.html の古い箱と同じ所に、同じ大きさの見当で */
  const HALLS = []; CTOP = -1e3;
  {   /* 博物館：石の基壇・列柱・漆喰の本体・寄棟の瓦 */
    const [x, z] = Q.Z2 ? Q.Z2.P.museum : [-6, -25], mcs = [[-5, -3.8], [5, -3.8], [-5, 3.8], [5, 3.8], [0, 0], [0, 3.8], [0, -3.8], [-5, 0], [5, 0]].map(([a, b]) => HN(x + a, z + b)), mlo = Math.min(...mcs), y = Q.Z2 ? Math.max(...mcs) + .15 : HN(x, z) - .1; CY0 = y;
    /* 2026-12-07 z2：土台が浮かないよう、いちばん高い角に据え、石の基壇をいちばん低い角の下まで下ろす */
    { const bh = Math.max(1, y - mlo + .5); put("plaster", boxM(10, bh, 7.5, 2), 0x9d9a94, x, y - bh / 2, z, 0, 0, .5, 0); } put("plaster", boxM(9, .4, 6.6, 2), 0xa8a59e, x, y + .5, z, 0, 0, .2, 0);
    /* 2026-12-01 r25 P1：中に入れる博物館に。壁・天井は中空、床は杉の板、展示は「古今東西の生き物の見方」（museum.js） */
    { const fy = y + .9, H = 4.1, ty = fy + H / 2, x0 = -3.6, x1 = 3.6, z0 = -3.95, z1 = .75, T = .2;
      put("plaster", boxM(7.4, H, T, 2.4), 0xe9e4d8, x, ty, z, 0, 0, 0, z0);                       // 奥の壁
      put("plaster", boxM(T, H, z1 - z0, 2.4), 0xe9e4d8, x, ty, z, 0, x0, 0, (z0 + z1) / 2);       // 左の壁
      put("plaster", boxM(T, H, z1 - z0, 2.4), 0xe9e4d8, x, ty, z, 0, x1, 0, (z0 + z1) / 2);       // 右の壁
      put("plaster", boxM(2.75, H, T, 2.4), 0xe9e4d8, x, ty, z, 0, -2.225, 0, z1);                 // 表の壁（入口の左右）
      put("plaster", boxM(2.75, H, T, 2.4), 0xe9e4d8, x, ty, z, 0, 2.225, 0, z1);
      put("plaster", boxM(1.7, H - 2.7, T, 2.4), 0xe9e4d8, x, ty, z, 0, 0, 1.35, z1);              // 入口の上（高さ 2.7 m）
      put("plaster", boxM(7.4, .2, z1 - z0 + .2, 2.4), 0xdcd6c8, x, fy + H, z, 0, 0, 0, (z0 + z1) / 2);   // 天井
      put("cedar", boxM(7.2, .06, z1 - z0, 1.1), 0x9a7856, x, fy + .03, z, 0, 0, 0, (z0 + z1) / 2);       // 床：杉の板
      /* 12-01 r26 P2：一枚の板に見えた石段を、蹴上げ 22 cm・踏面 26 cm の 4 段に（段ごとに石の色むら） */
      [[.68, 3.42], [.46, 3.68], [.24, 3.94], [.02, 4.2]].forEach(([t, zz], k) => { const h = t + .6; put("stone", boxM(2.6, h, .27, 1.2), [0xb4b0a8, 0xaba79e, 0xb9b5ac, 0xa9a49b][k], x, y + t - h / 2, z, 0, 0, 0, zz); put("stone", boxM(2.64, .03, .02, 1), 0x8f8b84, x, y + t - .02, z, 0, 0, 0, zz + .135); });
      Q.museum = { x, z, fy, y };
      /* 歩ける床（walk.js の groundY が見る） */
      (window.__floors = window.__floors || []).push({ x0: x - 4.9, x1: x + 4.9, z0: z - 3.6, z1: z + 3.3, y: fy }, { x0: x - 1.3, x1: x + 1.3, z0: z + 3.3, z1: z + 3.55, y: y + .68 }, { x0: x - 1.3, x1: x + 1.3, z0: z + 3.55, z1: z + 3.81, y: y + .46 }, { x0: x - 1.3, x1: x + 1.3, z0: z + 3.81, z1: z + 4.07, y: y + .24 }, { x0: x - 1.3, x1: x + 1.3, z0: z + 4.07, z1: z + 4.34, y: y + .02 });
      /* 当たり：壁（入口 1.7 m をあける）と基壇のへり（石段の幅をあける） */
      const ring = (ax, az, bx, bz, r, gap) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / .4); for (let i = 0; i <= n; i++) { const px = ax + (bx - ax) * i / n, pz = az + (bz - az) * i / n; if (gap && gap(px, pz)) continue; cols.push({ x: +(x + px).toFixed(2), z: +(z + pz).toFixed(2), r }); } };
      ring(x0, z0, x1, z0, .25); ring(x0, z0, x0, z1, .25); ring(x1, z0, x1, z1, .25); ring(x0, z1, x1, z1, .25, px => Math.abs(px) < 1.1);
      ring(-5, -3.75, 5, -3.75, .3); ring(-5, -3.75, -5, 3.75, .3); ring(5, -3.75, 5, 3.75, .3); ring(-5, 3.75, 5, 3.75, .3, px => Math.abs(px) < 1.6);
      for (let i = 0; i < 6; i++) cols.push({ x: +(x - 3.1 + i * 1.24).toFixed(2), z: +(z + 2.3).toFixed(2), r: .2 });
    }
    /* 12-01 r26 P2：神殿風の白い列柱をやめ、和の町に合う蔵造りの館に＝焦げ茶の角柱・杉の腰板・黒い軒・いぶし瓦 */
    for (let i = 0; i < 6; i++) put("cedar", boxM(.24, 4.2, .24, 1.2), 0x7a5a3e, x, y + .9, z, 0, -3.1 + i * 1.24, 2.1, 2.3);
    { const fy = y + .9; for (const sx of [-1, 1]) put("cedar", boxM(2.8, 1.4, .06, 1.1), 0x8d6c4c, x, fy + .7, z, 0, sx * 2.27, 0, .86); put("cedar", boxM(.06, 1.4, 4.8, 1.1), 0x8d6c4c, x, fy + .7, z, 0, -3.73, 0, -1.6); put("cedar", boxM(.06, 1.4, 4.8, 1.1), 0x8d6c4c, x, fy + .7, z, 0, 3.73, 0, -1.6); for (const sx of [-1, 1]) put("cedar", boxM(2.8, .12, .1, 1.1), 0x5a4330, x, fy + 1.45, z, 0, sx * 2.27, 0, .88); }
    put("cedar", boxM(8.4, .5, 5.8, 1.2), 0x5e4632, x, y + 5.1, z, 0, 0, .3, 0);
    gable(x, y + 5.6, z, 0, 8.6, 6.0, .4, .5, .4, 0x45494d);

  }
  {   /* 寄席：杉板の小屋・大きな切妻・のれん・提灯 */
    /* 2026-12-01 一点の高さで建てると斜面で浮いた・埋もれた＝床は敷地の四隅のいちばん高い所、石の基壇はいちばん低い所まで下ろす */
    /* 12-01 水ぎわの低地 (3,-27.5) から、博物館の前の台地（高さ 6 m 前後）の東の辺へ移し、西（広場）を向ける。博物館・寄席・研究所が広場を囲む */
    const [x, z] = Q.Z2 ? Q.Z2.P.yose : [7, -15.5], R = -Math.PI / 2, w = 7, d = 6, hs = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1.25]].map(([a, b]) => HN(x + (a * w / 2) * Math.cos(R) + (b * d / 2) * Math.sin(R), z - (a * w / 2) * Math.sin(R) + (b * d / 2) * Math.cos(R))), y = Math.max(...hs) + .02, lo = Math.min(...hs) - .25; CY0 = y; CTOP = y + .3 + 3.6;
    put("stone", boxM(w + .3, y + .3 - lo, d + .3, 2), 0x8f8a82, x, lo, z, R, 0, (y + .3 - lo) / 2, 0);
    put("plaster", boxM(w, 3.6, d, 2.4), 0xe2dac8, x, y + .3, z, R, 0, 1.8, 0);
    put("cedar", boxM(w + .06, 3.2, .12, 1.6), 0x80634f, x, y + .3, z, R, 0, 1.6, d / 2); for (const s of [-1, 1]) put("cedar", boxM(.12, 1.1, d, 1.6), 0x7a5f4c, x, y + .3, z, R, s * w / 2, .55, 0);
    put("cedar", boxM(3.2, 1.1, .05, 1), 0x9d2b26, x, y + .3, z, R, 0, 2.05, d / 2 + .12);
    put("tile", boxM(w + .3, .12, 1.2, 2.2), 0x6f747a, x, y + .3, z, R, 0, 3.2, d / 2 + .5, .4);
    gable(x, y + 3.9, z, R, w, d, .45, .9, .6, 0x5f6266);
    for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.2, .2, .5, 16); put("glow", g, 0xd9c7a2, x, y + .3, z, R, s * 2.7, 2.45, d / 2 + .5); /* 12-01 提灯を細長い筒（径 40 cm・高さ 50 cm）に。大きな玉は作りものに見えた */ }
    {   /* 12-01 本人「寄席 胡蝶亭」：入口の横に、めくり（演目の札）と屋号の看板。墨の字・木の板 */
      const tx = (t, w, h, fs, vert) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g2 = c.getContext("2d"); g2.fillStyle = "#e9dfc6"; g2.fillRect(0, 0, w, h); g2.fillStyle = "#1f1a16"; g2.font = `700 ${fs}px "Shippori Mincho", serif`; g2.textAlign = "center"; g2.textBaseline = "middle"; if (vert) [...t].forEach((ch, i) => g2.fillText(ch, w / 2, fs * (i + .8))); else g2.fillText(t, w / 2, h / 2); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; return T; };
      const side = new THREE.MeshStandardMaterial({ color: 0x6a5240, roughness: .9 });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(.06, .7, 2.6), [side, new THREE.MeshStandardMaterial({ map: tx("寄席 胡蝶亭", 520, 140, 92), roughness: .9 }), side, side, side, side]);
      sign.position.set(x - d / 2 - .45, y + .3 + 3.45, z);   /* 入口は西（広場）向き */ group.add(sign);
      const mk = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.5, .5), [side, new THREE.MeshStandardMaterial({ map: tx("本日の演目", 120, 360, 62, 1), roughness: .9 }), side, side, side, side]);
      mk.position.set(x - d / 2 - .06, y + .3 + 1.1, z + 2.1); mk.scale.setScalar(.8);   /* 12-02 P2：札は壁に掛け、通る人の視界をふさがない */ mk.name = "town-sign"; group.add(mk);
    }
    HALLS.push([x, z, R, w + .6, d + 1]);
  }
  {   /* r38 本人：研究所は胡蝶島の館の広場の西（前の胡蝶島の建物を活かす）：1 階 工房・2 階 記録室・屋上 観測台 */
    /* 12-01 広場の西の辺へ移し、東（広場）を向ける。床は敷地のいちばん高い所、基壇は低い所まで */
    const [x, z] = Q.Z2 ? Q.Z2.P.lab : [-7.5, -15.5], R = Math.PI / 2, hs = [[1, -1], [1, 1], [1, 0]].map(([a, b]) => HN(x + a * 2.9, z + b * 2.6)), y = Math.max(...hs) + .02, lo = Math.min(...hs) - .25;   /* 西の斜面に切りこんで建てる：床は広場の側（東の辺）の高さ */ CY0 = y; CTOP = -1e3;
    put("stone", boxM(6.4, y - lo + .1, 6, 2), 0x8f8a82, x, lo, z, R, 0, (y - lo + .1) / 2, 0);
    put("plaster", boxM(5.8, 5.4, 5.2, 2), 0x8e8d8a, x, y - 1, z, R, 0, 2.7, 0); put("plaster", boxM(6.2, .4, 5.6, 2), 0xb0aea9, x, y + 4.4, z, R, 0, .2, 0);
    put("plaster", boxM(2.4, 5.6, 2.4, 2), 0x8e8d8a, x, y + 4.8, z, R, -1.4, 2.8, -1.2);
    put("metal", new THREE.SphereGeometry(2.1, 32, 14, 0, TAU, 0, Math.PI / 2), 0xffffff, x, y + 4.8, z, R, 1.1, 0, .6);
    put("metal", new THREE.CylinderGeometry(.16, .22, 2.2, 12), 0xd8b47a, x, y + 4.8, z, R, 1.6, 1.4, .9, 0, 0);
    put("metal", new THREE.CircleGeometry(.7, 32), 0xd8b47a, x, y + 4.8, z, R, -1.4, 3.8, 0 + .01 - 1.2 + 1.21);
    gable(x, y + 10.4, z, R, 2.6, 2.6, .46, .3, .3, 0x5f6266);
    put("cedar", boxM(1.2, 2.3, .1, 1.4), 0x3e3128, x, y + .2, z, R, 0, 1.15, 2.62);
    HALLS.push([x, z, R, 6.4, 6]);
  }
  for (const [x, z, ry, w, d] of HALLS) footprint(x, z, ry, w, d);
  await slice();
  /* 2026-12-07 z2 歴史の断片（一つの通りに明治〜平成を重ねる。寸法は実寸の見当・出典表＝資料/胡蝶島の歴史の断片_出典.md）。
     道標・地蔵と小祠・石積み・煉瓦の倉・ほうろう看板（字なしの自作の色面）・舗装の継ぎはぎ。どれも数 cm 傾けて直線にしない */
  if (Q.Z2 && Q.Z2.STREETS.length) {
    const st = Q.Z2.STREETS.reduce((a, b) => b.length > a.length ? b : a), at = f => { const i = Math.min(st.length - 2, Math.floor(f * (st.length - 1))), [x0, z0] = st[i], [x1, z1] = st[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1; return { x: x0, z: z0, tx: (x1 - x0) / L, tz: (z1 - z0) / L, ry: Math.atan2(x1 - x0, z1 - z0) }; };
    const side = (p, d) => [p.x - p.tz * d, p.z + p.tx * d];
    { const p = at(.18), [x, z] = side(p, 1.7), y = HN(x, z); put("stone", boxM(.21, 1.25, .21, 1), 0x8f8b83, x, y + .55, z, p.ry, 0, 0, 0, .025); }   /* 道標（花崗岩の角柱 約 21 cm 角・地上 約 1.2 m） */
    { const p = at(.33), [x, z] = side(p, -1.8), y = HN(x, z);   /* 地蔵と小さな祠 */
      put("stone", boxM(.9, .35, .7, 1), 0x7e7a72, x, y + .1, z, p.ry, 0, 0, 0, 0); put("cedar", boxM(.66, .72, .5, 1), 0x4b3a2b, x, y + .64, z, p.ry, 0, 0, 0, 0);
      gable(x, y + 1.0, z, p.ry, .95, .78, .22, .12, .06, 0x3f4245);
      const [jx, jz] = side(p, -.6 - 1.8); const jy = HN(jx, jz); put("stone", new THREE.CylinderGeometry(.13, .17, .5, 10), 0x9a958b, jx, jy + .25, jz, 0, 0, 0, 0, .03); put("stone", new THREE.SphereGeometry(.1, 10, 8), 0x9a958b, jx, jy + .58, jz, 0, 0, 0, 0); put("plaster", new THREE.CylinderGeometry(.15, .16, .1, 10), 0x9b3a30, jx, jy + .42, jz, 0, 0, 0, 0); }   /* 赤い前掛け */
    CY0 = -1e3; CTOP = -1e3;   /* 12-08 家の足もとの泥はね・苔を、通りの石には載せない（黒く沈んだ） */
    for (let k = 0; k < 9; k++) { const p = at(.45 + k * .012), [x, z] = side(p, 2.2), y = HN(x, z);   /* 明治の石積み擁壁（不ぞろいの間知石） */
      for (let r = 0; r < 3; r++) put("plaster", boxM(.55 + (k * 7 + r * 3) % 5 * .05, .3, .4, 1), [0x5f5c55, 0x58554f, 0x625e56][r], x, y - .3 + r * .31, z, p.ry + (r % 2 ? .04 : -.03), 0, 0, 0, .02); }
    const KF = (() => { for (const f of [.62, .55, .7, .48, .78, .4, .86, .3]) for (const sd of [4.6]) { const p = at(f), [x, z] = side(p, sd), ys = [[-2, -2.5], [2, -2.5], [-2, 2.5], [2, 2.5]].map(([a, b]) => HN(x + a, z + b)); if (Math.max(...ys) - Math.min(...ys) < .7 && !Object.values(Q.Z2.PLAZA || {}).some(q => x > q.x0 - 3.5 && x < q.x1 + 3.5 && z > q.z0 - 3.5 && z < q.z1 + 3.5) /* 12-10 B1：博物館の前の広場に倉を建てない */ && !P.lots.some(l => Math.hypot(l.x - x, l.z - z) < 3.4 + Math.max(l.w, l.d) * .55)) return [f, sd]; } return null; })();   /* 12-07 3 巡目：町の家と重ならない所に（前は家に重なり、基礎が通りに高く出ていた） */
    if (KF) { const p = at(KF[0]), [x, z] = side(p, KF[1]), ys = [[-2, -2.5], [2, -2.5], [-2, 2.5], [2, 2.5]].map(([a, b]) => HN(x + a, z + b)), y = Math.max(...ys);   /* 煉瓦の倉（間口 4 m・奥行 5 m）と、昭和に足した看板建築の正面 */
      put("stone", boxM(4, Math.max(.4, y - Math.min(...ys) + .3), 5, 2), 0x6f6a62, x, y - .1 - Math.max(.4, y - Math.min(...ys) + .3) / 2 + .15, z, p.ry, 0, 0, 0, 0);
      put("plaster", boxM(4, 3.6, 5, 1.2), 0x8a4a36, x, y + 1.85, z, p.ry, 0, 0, 0, 0); gable(x, y + 3.65, z, p.ry, 4.5, 5.4, .42, .25, .2, 0x4a4e52);
      put("metal", boxM(4.1, 1.1, .08, 1), 0x6e7b75, x, y + 3.9, z, p.ry, 0, 0, -2.56, 0);   /* 看板建築の銅板の正面（緑青） */
      put("metal", boxM(.45, .9, .02, 1), 0x1f3d6b, x, y + 1.6, z, p.ry, 1.3, 0, -2.55, 0); put("metal", boxM(.37, .1, .021, 1), 0xe9e4d6, x, y + 1.85, z, p.ry, 1.3, 0, -2.55, 0); }   /* ほうろう看板（字なし） */
    /* 2026-12-07 歴史の断片の続き（出典表＝資料/胡蝶島の歴史の断片_出典.md）：大正の洋風の窓・昭和の用水路・棚田・松林・防波堤・港の倉庫。
       地形に沿って置き、どれも数 cm 傾ける。令和の物（太陽光の板・点字ブロック）は置かない */
    if (KF) { const p = at(KF[0]), [x, z] = side(p, KF[1]), y = HN(x, z) + .1;   /* 大正の洋風の窓（縦長の上げ下げ窓・白い枠・桟）＝倉の正面の左 */
      for (const lx of [-1.25, -.35]) { put("plaster", boxM(.66, 1.3, .07, 1), 0xd8d4c8, x, y + 1.95, z, p.ry, lx, 0, -2.57, .01);
        put("glass", boxM(.52, 1.14, .075, 1), 0x56656c, x, y + 1.95, z, p.ry, lx, 0, -2.575, 0);
        put("plaster", boxM(.54, .05, .08, 1), 0xd8d4c8, x, y + 1.95, z, p.ry, lx, 0, -2.58, 0); put("plaster", boxM(.05, 1.14, .08, 1), 0xd8d4c8, x, y + 1.95, z, p.ry, lx, 0, -2.58, 0);
        put("stone", boxM(.78, .08, .14, 1), 0x8d887e, x, y + 1.26, z, p.ry, lx, 0, -2.6, .02); } }
    for (let k = 0; k < 14; k++) { const p = at(.68 + k * .018), [x, z] = side(p, -1.95), y = HN(x, z);   /* 昭和の用水路（幅 0.6 m・深さ 0.4 m のコンクリートの溝。水は細い帯） */
      if (y < Q.SEA + .8) continue; const ln = 1.7, j = Math.sin(k * 2.1) * .015;
      put("stone", boxM(.12, .45, ln, 1), 0x8c8a84, x, y - .1, z, p.ry + j, -.36, 0, 0); put("stone", boxM(.12, .45, ln, 1), 0x87857f, x, y - .1, z, p.ry - j, .36, 0, 0);
      put("glass", boxM(.6, .02, ln, 1), 0x3d4c48, x, y - .26, z, p.ry + j, 0, 0, 0); }
    const gw = (x, z) => [(HN(x + .5, z) - HN(x - .5, z)), (HN(x, z + .5) - HN(x, z - .5))];
    const pick = (cx, cz, R, ok) => { let b = null; for (let dx = -R; dx <= R; dx += 1.5) for (let dz = -R; dz <= R; dz += 1.5) { const x = cx + dx, z = cz + dz, v = ok(x, z); if (v !== false && (!b || v < b[2])) b = [x, z, v]; } return b; };
    { const c = pick(Q.Z2.P.forest[0] + 8, Q.Z2.P.forest[1] + 8, 14, (x, z) => { const y = HN(x, z), [gx, gz] = gw(x, z), s = Math.hypot(gx, gz); if (y < Q.SEA + 2 || y > 12 || s < .1 || s > .3 || keepD(x, z) < 6 || (Q.Z2.T.lakeU && Q.Z2.T.lakeU(x, z) < 2)) return false; return Math.abs(s - .18); });
      if (c) { const [x0, z0] = c, [gx, gz] = gw(x0, z0), L = Math.hypot(gx, gz), ux = -gx / L, uz = -gz / L, ry = Math.atan2(ux, uz);   /* 棚田（4 枚・1 枚の奥行 2.4 m・石の畦） */
        for (let i = -2; i < 2; i++) { const x = x0 + ux * i * 2.4, z = z0 + uz * i * 2.4, w = 6.5 - Math.abs(i + .5) * .9, hs = [-1, 1].map(s => HN(x + uz * s * w / 2, z - ux * s * w / 2)).concat([HN(x, z)]), top = Math.max(...hs) + .08, lo = Math.min(...hs) - .6;
          put("stone", boxM(w, top - lo, 2.4, 2), 0x6e6a5e, x, (top + lo) / 2 - .06, z, ry, 0, 0, 0, .012);
          put("glass", boxM(w - .5, .03, 2.0, 1), 0x56664a, x, top + .02, z, ry, 0, 0, -.05, .01);
          put("plaster", boxM(w - .2, .14, .26, 1), 0x2c3a20, x, top + .05, z, ry, 0, 0, 1.08, .02); } } }
    { const bx = Q.Z2.P.beach[0], bz = Q.Z2.P.beach[1];   /* 松林（クロマツ。幹は傾き、樹冠は平たく段になる。高さ 6〜9 m） */
      for (let k = 0, n = 0; k < 80 && n < (MOB ? 7 : 12); k++) { const a = k * 2.399, r = 7 + (k % 9) * 1.3, x = bx - 6 + Math.cos(a) * r, z = bz - 7 + Math.sin(a) * r * .7, y = HN(x, z);
        if (y < Q.SEA + .9 || y > Q.SEA + 5 || keepD(x, z) < 2.5) continue; n++;
        const h = 6 + (k % 4) * .8, lean = .12 + (k % 3) * .06, la = a + 1.2, tx = Math.sin(la) * lean * h, tz = Math.cos(la) * lean * h;
        put("cedar", new THREE.CylinderGeometry(.12, .22, h, 7), 0x4a3a2c, x + tx / 2, y + h / 2 - .1, z + tz / 2, 0, 0, 0, 0, Math.cos(la) * lean, 0);
        for (let t = 0; t < 5; t++) { const s = 1 - t * .14, g = new THREE.IcosahedronGeometry(1, 1); g.scale(2.2 * s + (k % 2) * .3, .5, 1.8 * s);
          put("plaster", g, 0x1d2c17, x + tx * (.75 + t * .06) + Math.sin(k + t * 2.3) * 1.1, y + h * (.7 + t * .07), z + tz * (.75 + t * .06) + Math.cos(k * 3 + t * 1.9) * 1.1, a, 0, 0, 0, .05); } } }
    { const [px, pz] = Q.Z2.P.port; let dx = 0, dz = 0, best = 0;   /* 防波堤（昭和のコンクリート。幅 2.2 m・海面から 1.3 m。少しずつ折れる） */
      for (let a = 0; a < 6.28; a += .2) { let d = 0; for (; d < 12; d += .5) if (HN(px + Math.cos(a) * d, pz + Math.sin(a) * d) < Q.SEA - .4) break; const sc = d < 12 ? -d : -99; if (!best || sc > best) { best = sc; dx = Math.cos(a); dz = Math.sin(a); } }
      if (best > -12) { let x = px + dx * (-best + 2) + dz * 6, z = pz + dz * (-best + 2) - dx * 6, ang = Math.atan2(dx, dz) + .5;
        for (let i = 0; i < 8; i++) { const ry = ang + Math.sin(i * 1.7) * .03 + (i > 4 ? -.25 : 0), ux = Math.sin(ry), uz = Math.cos(ry), bot = Math.min(HN(x, z), Q.SEA - 1.5);
          put("stone", boxM(2.2, Q.SEA + 1.3 - bot, 2.05, 2), 0x9b9890, x, (Q.SEA + 1.3 + bot) / 2, z, ry, 0, 0, 0, .008 * (i % 3 - 1)); x += ux * 2; z += uz * 2; } } }
    { const [px, pz] = Q.Z2.P.port, c = pick(px - 6, pz + 2, 9, (x, z) => { const ys = [[-3.5, -5.5], [3.5, -5.5], [-3.5, 5.5], [3.5, 5.5]].map(([a, b]) => HN(x + a, z + b)); if (Math.min(...ys) < Q.SEA + .6 || keepD(x, z) < 6.5) return false; return Math.max(...ys) - Math.min(...ys); });
      if (c && c[2] < 2.2) { const [x, z] = c, ys = [[-3.5, -5.5], [3.5, -5.5], [-3.5, 5.5], [3.5, 5.5]].map(([a, b]) => HN(x + a, z + b)), y = Math.max(...ys), lo = Math.min(...ys), ry = Math.atan2(px - x, pz - z);   /* 港の倉庫（昭和の波板の倉庫・間口 6 m・奥行 10 m・軒高 4.5 m） */
        put("stone", boxM(6.4, y - lo + .4, 10.4, 2), 0x77746c, x, (y + lo) / 2 - .1, z, ry, 0, 0, 0, 0);
        put("metal", boxM(6, 4.5, 10, 1), 0x6f7d80, x, y + 2.35, z, ry, 0, 0, 0, 0); gable(x, y + 4.6, z, ry + Math.PI / 2, 10.4, 6.4, .4, .3, .25, 0x5c6266);
        put("metal", boxM(3.2, 3.4, .06, 1), 0x4f5658, x, y + 1.8, z, ry, 0, 0, 5.03, 0); } }
    /* 2026-12-07 仕上げ：水辺の柳（シダレヤナギ・高さ 8〜15 m）。湖の出口・川沿いの道・橋のたもと・水路沿いに数本ずつ。幹は傾き、枝は垂れて揺れる髪のように */
    { const RV = Q.Z2.RIVER, lu = Q.Z2.T.lakeU, ws = []; let iOut = RV.findIndex(([x, z]) => lu(x, z) > 1.08); if (iOut < 0) iOut = 0;
      const n = RV.length, want = [iOut + 1, iOut + 3, Math.round(n * .45), Math.round(n * .5), Math.round(n * .62), Math.round(n * .7), Math.round(n * .78), Math.round(n * .84)];
      want.forEach((i, k) => { i = Math.min(n - 2, Math.max(1, i)); const [x0, z0] = RV[i], [x1, z1] = RV[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1, s = k % 2 ? 1 : -1;
        for (const off of [3.2, 4.2, 5.4]) { const x = x0 - (z1 - z0) / L * off * s, z = z0 + (x1 - x0) / L * off * s, y = HN(x, z); if (y < Q.SEA + .5 || lu(x, z) < 1.15 || keepD(x, z) < 1.6 || P.lots.some(l => Math.abs(l.x - x) < l.hx + 1 && Math.abs(l.z - z) < l.hz + 1)) continue; ws.push([x, y, z, k]); break; } });
      window.__willows = ws.slice(0, MOB ? 5 : 8).map(([x, y, z]) => [x, y, z]);

      // 12-14 柳の葉を板から、垂れる小枝ごとの葉の帯へ（Codex 12-13 の 6e40d1a の柳の部分だけを取り込み）。
      // 柳。芯から伸びる枝ごとに下垂する小枝を分け、葉のない隙間を残す。
      // 島の配置乱数には触れない。葉は全て一つの描画にまとめる。
      const leafPos=[],leafUV=[],leafCol=[],leafIdx=[],drop=[];
      const nearWillows=ws.slice(0,MOB?5:8);
      nearWillows.forEach(([x,y,z,k])=>{
        let seed=10483+k*771;
        const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        const h=8+k*37%50/10, bend=k*2.1+.4;
        const at=(r,a,dy)=>new V3(x+Math.sin(a)*r,y+dy,z+Math.cos(a)*r);
        const stem=[at(0,0,-.46),at(.12,bend,.6),at(.33,bend,h*.27),at(.82,bend,h*.45),at(.68,bend,h*.72)];
        function limb(points,r,segments){
          const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),segments,r,r>.15?8:4,false);
          const p=g.attributes.position;
          for(let i=0;i<p.count;i++){
            const u=g.attributes.uv.getX(i),v=new V3().fromBufferAttribute(p,i),m=g.parameters.path.getPointAt(u);
            v.sub(m).multiplyScalar(1.1-.85*u).add(m);p.setXYZ(i,v.x,v.y,v.z)
          }
          g.computeVertexNormals();put('cedar',g,0x837565,0,0,0,0);
        }
        limb(stem,.34,9);
        for(let l=0;l<5;l++){const a=l*1.256+k,v=at(.89,a,0);v.y=HN(v.x,v.z)-.13;limb([stem[1],at(.36,a,.14),v],.16,3)}
        const count=MOB?10:15;
        for(let j=0;j<count;j++){
          const a=j*2.399+k,r=1.15+rnd()*2.6,H=h-.38-r*.5+rnd()*.78;
          const from=stem[j%3===0?3:4],knuckle=at(r*.58,a+.18,H-.32),tip=at(r,a,H-.78);
          limb([from,knuckle,at(r*.85,a,H),tip],.084,6);
          for(let l=0;l<(MOB?7:10);l++){
            const u=.52+rnd()*.48,az=a+(rnd()-.5)*.56;
            const start=at(r*u,az,H-.21-Math.abs(u-.85)*1.5);
            const len=1.9+rnd()*Math.min(4.1,H-2.3),phase=rnd()*6.28;
            const tint=.64+rnd()*.46;
            let last=start;
            for(let m=0;m<6;m++){
              const f=(m+1)/6,v=start.clone();v.y-=len*f;
              v.x+=Math.sin(az)*.36*f+Math.sin(f*4+phase)*.065;
              v.z+=Math.cos(az)*.36*f+Math.cos(f*5+phase)*.075;
              const size=(.18+.24*(1-f))*(.7+rnd()*.45),dx=Math.sin(phase)*size,dz=Math.cos(phase)*size;
              const i=leafPos.length/3;
              for(const [c,w] of [[last,-1],[last,1],[v,-.83],[v,.83]]){
                leafPos.push(c.x+w*dx,c.y,c.z+w*dz);leafCol.push(.36*tint,.53*tint,.18*tint);drop.push(f-(c===last?1/6:0))
              }
              leafUV.push(0,1,1,1,0,0,1,0);leafIdx.push(i,i+2,i+1,i+1,i+2,i+3);last=v
            }
          }
        }
      });
      if(leafIdx.length){
        const g=new THREE.BufferGeometry();
        for(const [key,data,n] of [['position',leafPos,3],['uv',leafUV,2],['color',leafCol,3],['fall',drop,1]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
        g.setIndex(leafIdx);g.computeVertexNormals();
        const mat=new THREE.MeshLambertMaterial({map:tex(T02+'leaf_spray2.webp'),side:THREE.DoubleSide,alphaTest:.39,vertexColors:true});
        const clock={value:0},still=matchMedia('(prefers-reduced-motion: reduce)').matches;
        mat.onBeforeCompile=sh=>{sh.uniforms.breeze=clock;sh.vertexShader='uniform float breeze;attribute float fall;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        transformed.x+=fall*fall*(.13*sin(breeze+position.z*.72)+.055*sin(breeze*1.8+position.x*.83));`)};
        const tree=new THREE.Mesh(g,mat);tree.name='willow-leaves';tree.receiveShadow=true;
        tree.onBeforeRender=()=>{clock.value=still?0:(window.__vt||0)*1.15};group.add(tree)
      }
    }
    /* 2026-12-07 仕上げ：岩屋と磨崖の観音（岩山の西の崖の中腹、崖錐の上）。小さく、苔に覆われ、顔はすり減って目鼻が分からない。実在の像は写さず mitsulab で起こした形 */
    CY0 = -1e3; CTOP = -1e3;   /* 12-14 岩屋の石段・足場が黒い箱に見えていた（泥はねの色を外し、石の地の色を明るく） */
    { const K = 1.2, sx = -26.05 * K, sz = -27.2 * K, ry = -Math.PI / 2 + .12;   /* 崖の線の中ほど（西向きの面） */
      let x = sx - .6, z = sz; for (let i = 0; i < 10; i++) { if (HN(x, z) < HN(sx + .8, sz) - 1.2) break; x -= .3; }   /* 崖の足もとの外（崖錐の上） */
      const yb = HN(x, z), fx = x + .55, fz = z;   /* 崖の面（彫る所） */
      put("stone", boxM(1.6, 1.5, .9, 1.4), 0x161512, fx + .15, yb + .95, fz, ry, 0, 0, 0, .02);   /* 岩屋の口（奥は暗い） */
      put("stone", boxM(2.1, .35, 1.1, 1.4), 0x6d685c, fx - .05, yb + 1.85, fz, ry, 0, 0, 0, -.04);   /* 口の上の庇の岩 */
      /* 2026-12-08 本人：崖の下に小さな踏み跡と平らな足場（石段 3 段・苔）。崖錐の斜面は削らず、石を置くだけ */
      { const sx0 = fx - 4.2, zs = fz - .4; for (let k = 0; k < 3; k++) { const px = sx0 - 2.2 + k * .75, pz = zs + Math.sin(k * 2.1) * .06, top = Math.max(HN(px - .3, pz), HN(px + .3, pz), HN(px, pz - .5), HN(px, pz + .5)) + .04; put("stone", boxM(.62, .5, 1.15, 1.3), 0x9a9584, px, top - .5, pz, ry + .05 * Math.sin(k * 5.3), 0, .25, 0, .02 * Math.sin(k * 3.7)); }
        const top2 = Math.max(HN(sx0 - .7, zs - .7), HN(sx0 + .7, zs - .7), HN(sx0 - .7, zs + .7), HN(sx0 + .7, zs + .7), HN(sx0, zs)) + .05; put("stone", boxM(1.7, .45, 1.9, 1.2), 0x8a9468, sx0, top2 - .45, zs, ry + .04, 0, .22, 0, .015);   /* 平らな足場（苔の色） */
        window.__IWAYA = { x: sx0, z: zs, y: top2, gx: fx, gz: fz, gy: yb + 1 }; }
      const kx = fx - .05, kz = fz + 1.9, kb = HN(kx - .4, kz);
      put("stone", boxM(.95, 1.55, .35, 1.4), 0x77726a, kx, kb + 1.05, kz, ry, 0, 0, 0, .03);   /* 磨崖の龕（浅く彫った面） */
      put("stone", new THREE.CylinderGeometry(.16, .3, .82, 9), 0x8a857a, kx - .12, kb + .98, kz, ry, 0, 0, 0, 0);   /* 像の体（浮彫り・すり減った輪郭） */
      put("stone", new THREE.IcosahedronGeometry(.15, 1), 0x8a857a, kx - .14, kb + 1.5, kz, 0, 0, 0, 0, 0);   /* 顔（目鼻はすり減って見えない） */
      put("stone", new THREE.TorusGeometry(.26, .025, 5, 14), 0x6f6a60, kx - .17, kb + 1.5, kz, ry + Math.PI / 2, 0, 0, 0, 0);   /* 光背の名残 */
      for (let m = 0; m < 9; m++) { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(.35 + (m % 3) * .15, .1, .3 + (m % 2) * .15); put("plaster", g, [0x3f5a2c, 0x4c6833, 0x35502a][m % 3], fx - .3 + (m % 3) * .2, yb + .3 + (m * .37 % 1.7), fz - .9 + m * .38, m, 0, 0, 0, 1.3); }   /* 苔（面に貼りつく） */
      put("stone", boxM(.5, .3, .35, 1.2), 0x6a665e, kx - .45, kb + .1, kz, ry, 0, 0, 0, .05); }   /* 小さな花立ての石 */
    CY0 = -1e3; CTOP = -1e3;   /* 12-08 家の足もとの泥はね・苔を、通りの石には載せない（黒く沈んだ） */
    for (let k = 0; k < 5; k++) { const p = at(.2 + k * .13), [x, z] = side(p, (k % 2 ? .4 : -.3)), y = HN(x, z); }   /* 12-08 本人：黒い平らな板に見えた＝舗装の継ぎの板は置かない（通りは地面の石畳のまま） */   /* 舗装の継ぎはぎ */
  }
  /* 12-01 r26 P2：町の広場の真ん中の石の筒を、井戸と分かる形に＝木の柱二本・梁・滑車・釣瓶・小さな切妻の屋根・つるべ縄・木の蓋の半分 */
  { const [x, z] = Q.Z2 ? Q.Z2.P.town : [-6, 6], y = HN(x, z) + .65;
    for (const s of [-1, 1]) put("cedar", boxM(.14, 2.1, .14, 1), 0x5a4532, x, y + 1.05, z, 0, s * 1.0, 0, 0);
    put("cedar", boxM(2.3, .14, .16, 1), 0x4d3a2a, x, y + 2.05, z, 0, 0, 0, 0);
    put("metal", new THREE.CylinderGeometry(.13, .13, .06, 16).rotateX(Math.PI / 2), 0x6b6560, x, y + 1.85, z, 0, 0, 0, 0);
    put("cedar", new THREE.CylinderGeometry(.18, .15, .26, 12), 0x7a5c3e, x, y + .13, z, 0, .55, 0, .55);
    put("metal", boxM(.02, 1.6, .02, 1), 0xb7a888, x, y + 1.05, z, 0, .14, 0, 0);
    put("cedar", boxM(1.0, .06, 2.0, 1), 0x6a5038, x, y + .03, z, 0, -.5, 0, 0);
    gable(x, y + 2.15, z, 0, 2.6, 1.4, .35, .2, .15, 0x4a4e52); }
  /* r38 本人「完璧な直線を使わない」：壁・屋根・柱の頂点を、位置で決まる 1〜2.5 cm の揺らぎで動かす（同じ位置は同じだけ動くので継ぎ目は割れない） */
  { const h = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v) - .5; };
    for (const k of ["plaster", "cedar", "tile", "stone"]) for (const g of G[k] || []) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), qx = Math.round(x * 50) / 50, qy = Math.round(y * 50) / 50, qz = Math.round(z * 50) / 50; p.setXYZ(i, x + h(qx, qy, qz) * .045, y + h(qz, qx, qy) * .025, z + h(qy, qz, qx) * .045); } p.needsUpdate = true; g.computeVertexNormals(); } }
  for (const k of Object.keys(G)) { if (!G[k].length) continue; const mesh = new THREE.Mesh(mergeGeometries(G[k]), MAT[k]); mesh.castShadow = k !== "glow"; mesh.receiveShadow = true; mesh.name = "town-" + k; group.add(mesh); G[k].length = 0; await slice(); }
  const dt = await details(Q, C, P, DET, cols, slice);
  return { colliders: cols, houses: nh, details: dt };
}

/* ---- 2026-11-30 暮らしの細部：鉢植え・自転車・電柱と電線・塀（ブロック／板）・生け垣。
   くり返すものはインスタンス（一種類で一回の描画）。スマホは数を減らし、近く（35 m）だけに出す。実寸：
   電柱 地上 約 10 m・太さ 根元 0.33 m／末口 0.19 m・腕木 1.5 m・径間 約 30 m／自転車 車輪 26 型（径 0.66 m）・全長 約 1.8 m／
   ブロック塀 1.2 m／板塀 1.6 m／生け垣 1.0〜1.2 m／鉢 径 0.3〜0.4 m。 */
async function details(Q, C, P, DET, cols, slice) {
  const { HN, SEA, MOB } = Q, group = C.group, R = RND, FAR = MOB ? 35 : 75, K = MOB ? .5 : 1;
  const lots = P.lots;
  const W = (l, lx, lz) => [l.x + lx * Math.cos(l.ry) + lz * Math.sin(l.ry), l.z - lx * Math.sin(l.ry) + lz * Math.cos(l.ry)];
  const free = (x, z, pad, own) => HN(x, z) > SEA + .5 && keepD(x, z) > pad && !lots.some(o => o !== own && Math.abs(o.x - x) < o.hx + pad && Math.abs(o.z - z) < o.hz + pad);
  /* 遠くの細部はつぶす（頂点で画面外へ）＝スマホの負担を減らす */
  const cull = m => { m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
 if(-mvPosition.z>${FAR.toFixed(1)}) gl_Position=vec4(2.,2.,2.,1.);`); }; m.customProgramCacheKey = () => "town-cull" + FAR; return m; };
  const vc = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), cc = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([cc.r, cc.g, cc.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k); return g; };
  const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; };
  const IM = (geo, mat, list, shadow) => { if (!list.length) return null; const im = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), cc = new THREE.Color();
    list.forEach((t, i) => { o.position.set(t[0], t[1], t[2]); o.rotation.set(0, t[3], 0); o.scale.setScalar(t[4] || 1); if (t[5] !== undefined) o.scale.set(t[5], t[6], t[7]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (t[8] !== undefined) im.setColorAt(i, cc.set(t[8]).multiplyScalar(t[9] || 1)); });
    im.castShadow = !!shadow && !MOB; im.receiveShadow = true; im.computeBoundingSphere(); group.add(im); return im; };

  /* 形 */
  const potG = mergeGeometries([vc(new THREE.CylinderGeometry(.17, .12, .3, 12), 0x9a5a3c), vc(at(new THREE.CylinderGeometry(.18, .18, .04, 12), 0, .15, 0), 0x8a4e33), vc(at(new THREE.SphereGeometry(.17, 6, 4), 0, .16, 0), 0x2f4a24)]);
  potG.translate(0, .15, 0);
  const bike = (() => { const gs = [], T = 0x1b1b1b, F = 0xffffff, tube = (a, b, r, c) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(.5); g.translate(m.x, m.y, m.z); gs.push(vc(g, c)); };
    for (const x of [-.53, .53]) { const t = new THREE.TorusGeometry(.31, .022, 5, 20); t.translate(x, .33, 0); gs.push(vc(t, T)); const rim = new THREE.TorusGeometry(.29, .008, 3, 20); rim.translate(x, .33, 0); gs.push(vc(rim, 0x9a9da0)); }
    const rw = new V3(-.53, .33, 0), fw = new V3(.53, .33, 0), bb = new V3(-.05, .3, 0), st = new V3(-.2, .82, 0), hd = new V3(.38, .85, 0);
    tube(rw, bb, .014, F); tube(bb, st, .018, F); tube(st, hd, .016, F); tube(bb, hd, .02, F); tube(rw, st, .012, F); tube(hd, fw, .016, F);
    tube(st, new V3(-.24, .95, 0), .012, 0x9a9da0); gs.push(vc(at(new THREE.BoxGeometry(.24, .05, .1), -.25, .98, 0), T));   // サドル
    tube(new V3(.36, 1, -.26), new V3(.36, 1, .26), .012, 0x9a9da0); tube(hd, new V3(.36, 1, 0), .014, 0x9a9da0);   // ハンドル
    gs.push(vc(at(new THREE.BoxGeometry(.3, .2, .32), .62, .9, 0), 0x3a3c3e));   // 前かご
    tube(new V3(-.75, .55, 0), new V3(-.3, .55, 0), .01, 0x9a9da0);   // 荷台
    return mergeGeometries(gs); })();
  const poleG = (() => { const gs = [vc(at(new THREE.CylinderGeometry(.095, .165, 10, 10), 0, 5, 0), 0xb3afa6)];
    for (const [h, L] of [[9.6, 1.5], [8.9, 1.2]]) { gs.push(vc(at(new THREE.BoxGeometry(L, .09, .09), 0, h, 0), 0x6f7377)); for (const u of [-L / 2 + .1, 0, L / 2 - .1]) gs.push(vc(at(new THREE.CylinderGeometry(.04, .05, .14, 6), u, h + .11, 0), 0xd8d6cf)); }
    for (let k = 0; k < 14; k++) gs.push(vc(at(new THREE.CylinderGeometry(.012, .012, .3, 4), 0, 2 + k * .4, 0, 0, 0, Math.PI / 2), 0x55585b));   // 足場ボルト
    gs.push(vc(at(new THREE.BoxGeometry(.22, 1.1, .03), 0, 2.4, .17), 0xd8c27a));   // 巻き付けの標識
    return mergeGeometries(gs); })();
  const trG = mergeGeometries([vc(at(new THREE.CylinderGeometry(.22, .22, .75, 12), 0, 7.9, .32), 0x8e9396), vc(at(new THREE.BoxGeometry(.06, .5, .2), 0, 7.9, .18), 0x6f7377)]);   // 柱上の変圧器
  const blobG = new THREE.IcosahedronGeometry(.5, 1);
  const vmat = o => cull(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .85, metalness: 0 }, o)));

  const pots = [], bikes = [], hedge = [], poles = [], WG = [], WL = [];
  const wallM = { block: C.tex(C.T02 + "rock_surface.webp"), board: C.tex(C.T02 + "planks_cedar.webp") };
  const boxW = (w, h, d, T) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * S[f][0] / T, uv.getY(i) * S[f][1] / T); } return g; };
  const wallPut = (arr, g, c, x, y, z, ry) => { g = g.toNonIndexed(); g.rotateY(ry); g.translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3), cc = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([cc.r, cc.g, cc.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); arr.push(g); };
  const BLK = [], BRD = [];
  let ni = 0;
  for (const { l, y } of DET) {
    const { w, d, ry } = l, door = l.kind === "house" ? w * .38 - .6 : l.kind === "machiya" ? -w * .25 : 0;
    /* 鉢植え：戸口の両脇・軒下（町家・住宅） */
    if (l.kind !== "kura" && R() < .8 * (MOB ? .7 : 1)) { const n = 1 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) { const lx = door + (k % 2 ? 1 : -1) * (.75 + Math.floor(k / 2) * .42) + (R() - .5) * .1, lz = d / 2 + .28 + R() * .1, [px, pz] = W(l, lx, lz);
        if (free(px, pz, .1, l)) pots.push([px, HN(px, pz) - .02, pz, R() * 6, .8 + R() * .5, undefined, 0, 0, [0xffffff, 0xd9c6b0, 0xc8d0c4][k % 3], .85 + R() * .2]); } }
    /* 自転車：家の脇か表に、壁にそって停める（記録の地区に多め） */
    if (l.kind !== "kura" && R() < (l.isle ? .45 : .2) * (MOB ? .6 : 1)) { const lx = l.kind === "apart" ? -w * .3 + R() * .6 : (door > 0 ? -w * .28 : w * .3), lz = d / 2 + .45, [bx, bz] = W(l, lx, lz);
      if (free(bx, bz, .5, l)) { bikes.push([bx, HN(bx, bz) - .02, bz, ry + (R() - .5) * .25, 1, undefined, 0, 0, [0xe8e6e0, 0x2c3e5a, 0x7a2a24, 0x3b3d3f, 0x6c7f63][Math.floor(R() * 5)], 1]); cols.push({ x: +bx.toFixed(2), z: +bz.toFixed(2), r: .5 }); } }
    /* 塀・生け垣：住宅の表（戸口の前はあける）と脇の返し */
    if (l.kind === "house" && R() < .85) { const t = R(), kind = t < .45 ? "block" : t < .75 ? "hedge" : "board", fz = d / 2 + 1.15, ext = w / 2 + .35, gap = [door - .55, door + .55], H = kind === "block" ? 1.2 : kind === "board" ? 1.6 : 1.1;
      const runs = [[-ext, gap[0]], [gap[1], ext]].filter(([a, b]) => b - a > .4);
      const seg = (ax, az, bx, bz) => { const [x0, z0] = W(l, ax, az), [x1, z1] = W(l, bx, bz), L = Math.hypot(x1 - x0, z1 - z0); if (L < .3) return;
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (!free(x0, z0, .15, l) || !free(x1, z1, .15, l) || !free(mx, mz, .15, l)) return; const yaw = Math.atan2(-(z1 - z0), x1 - x0), gy0 = Math.min(HN(x0, z0), HN(x1, z1), HN(mx, mz)) - .1;
        if (kind === "hedge") { const n = Math.max(2, Math.round(L / .5)); for (let k = 0; k <= n; k++) { const f = k / n, hx = x0 + (x1 - x0) * f, hz = z0 + (z1 - z0) * f; for (const hy of [.35, .8]) hedge.push([hx + (R() - .5) * .1, HN(hx, hz) + hy, hz + (R() - .5) * .1, R() * 6, 1, .62 + R() * .15, .5 + R() * .12, .62 + R() * .15, [0x3e5a2c, 0x4a6634, 0x35502a][Math.floor(R() * 3)], .8 + R() * .35]); } }
        else if (kind === "block") { wallPut(BLK, boxW(L, H + .3, .12, 1.6), 0x9f9b93, mx, gy0 + (H + .3) / 2, mz, yaw); wallPut(BLK, boxW(L + .02, .06, .16, 1.6), 0x8d8a83, mx, gy0 + H + .33, mz, yaw);
          for (let k = 0; k <= Math.floor(L / 2); k++) { const f = Math.min(1, k * 2 / L), px = x0 + (x1 - x0) * f, pz = z0 + (z1 - z0) * f; wallPut(BLK, boxW(.2, H + .3, .2, 1.6), 0x96928a, px, gy0 + (H + .3) / 2, pz, yaw); } }
        else { wallPut(BRD, boxW(L, H + .25, .05, 1.6), 0x4c4a47, mx, gy0 + (H + .25) / 2, mz, yaw); wallPut(BRD, boxW(L + .04, .08, .14, 1.6), 0x3e3128, mx, gy0 + H + .29, mz, yaw);
          for (let k = 0; k <= Math.floor(L / 1.8); k++) { const f = Math.min(1, k * 1.8 / L), px = x0 + (x1 - x0) * f, pz = z0 + (z1 - z0) * f; wallPut(BRD, boxW(.1, H + .25, .1, 1.6), 0x3e3128, px, gy0 + (H + .25) / 2, pz, yaw); } }
        for (let k = 0; k <= Math.ceil(L / .6); k++) { const f = Math.min(1, k * .6 / L); cols.push({ x: +(x0 + (x1 - x0) * f).toFixed(2), z: +(z0 + (z1 - z0) * f).toFixed(2), r: .18 }); } };
      for (const [a, b] of runs) seg(a, fz, b, fz);
      for (const s of [-1, 1]) seg(s * ext, fz, s * ext, d / 2 - .6); }
    /* 電柱の候補：表の角の外 */
    if (l.kind !== "kura") { const s = R() < .5 ? -1 : 1, [px, pz] = W(l, s * (w / 2 + .6), d / 2 + 1.7); if (free(px, pz, .4, null) && !poles.some(p => Math.hypot(p[0] - px, p[2] - pz) < (l.isle ? 26 : 30))) poles.push([px, HN(px, pz) - .1, pz, ry, 1, undefined, 0, 0, undefined, undefined, l]); }
    if (++ni % 30 === 0) await slice();
  }
  /* 電線：近い柱どうし（42 m まで）を、三本の線でたるませて結ぶ。各柱から一番近い家へ引込線 */
  const sag = (a, b, s) => { const n = 10; for (let k = 0; k < n; k++) { const f0 = k / n, f1 = (k + 1) / n, y = f => a[1] + (b[1] - a[1]) * f - s * 4 * f * (1 - f); WL.push(a[0] + (b[0] - a[0]) * f0, y(f0), a[2] + (b[2] - a[2]) * f0, a[0] + (b[0] - a[0]) * f1, y(f1), a[2] + (b[2] - a[2]) * f1); } };
  const armP = (p, h, u) => { const c = Math.cos(p[3]), s = Math.sin(p[3]); return [p[0] + u * c, p[1] + h, p[2] - u * s]; };
  const done = new Set();
  poles.forEach((p, i) => { const nb = poles.map((q, j) => [Math.hypot(q[0] - p[0], q[2] - p[2]), j]).filter(([dd, j]) => j !== i && dd < 34 && !lots.some(l => l !== p[10] && l !== poles[j][10] && segD(l.x, l.z, p[0], p[2], poles[j][0], poles[j][2]) < Math.max(l.hx, l.hz) + .5)).sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [dd, j] of nb) { const key = Math.min(i, j) + "-" + Math.max(i, j); if (done.has(key)) continue; done.add(key); const q = poles[j];
      for (const u of [-.65, 0, .65]) sag(armP(p, 9.71, u), armP(q, 9.71, u), .25 + dd * .012); sag(armP(p, 9.0, -.5), armP(q, 9.0, -.5), .3 + dd * .012); }
    const l = p[10]; if (l) { const [hx, hz] = W(l, 0, l.d / 2), hy = HN(l.x, l.z) + (l.kind === "machiya" ? 3.4 : 5); sag(armP(p, 9.0, .5), [hx, hy, hz], .2); }
    cols.push({ x: +p[0].toFixed(2), z: +p[2].toFixed(2), r: .28 }); });
  await slice();
  /* 描く */
  const pm = vmat({ roughness: .9 }); IM(potG, pm, pots.slice(0, Math.round(pots.length * (MOB ? .7 : 1))), true);
  const bm = vmat({ roughness: .45, metalness: .35 }); IM(bike, bm, bikes, true);
  const hm = vmat({ roughness: .95, flatShading: true, vertexColors: false }); IM(blobG, hm, hedge.filter((_, i) => !MOB || i % 2 === 0), true);
  const plm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: .05, map: C.tex(C.T02 + "plaster.webp") }); IM(poleG, plm, poles, true);
  IM(trG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .5 }), poles.filter((_, i) => i % 3 === 0), true);
  if (WL.length) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(WL, 3)); const ln = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x1d1f21 })); ln.name = "town-wires"; group.add(ln); }
  for (const [arr, map, nm] of [[BLK, wallM.block, "block"], [BRD, wallM.board, "board"]]) if (arr.length) { const m = new THREE.Mesh(mergeGeometries(arr), cull(new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: 1 }))); m.castShadow = !MOB; m.receiveShadow = true; m.name = "town-" + nm; group.add(m); }
  return { pots: pots.length, bikes: bikes.length, hedge: hedge.length, poles: poles.length, wires: WL.length / 6 };
}
