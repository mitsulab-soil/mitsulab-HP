/* utsutsu.js ── 現島（UTSUTSUJIMA）の記録の装置（2026-11-30）
   町の記録を写した島に、記録をとる装置・しまう館・ひらく広場・実際の町への門を置く。すべて描き起こした模式。
   1. 計測塔（LiDAR）：回るセンサーの頭から細いレーザーの扇。当たった所（地面・館）に点が残り、ゆっくり消える。
   2. 記録館：ガラスと金属の館。棚に三つの町の小さな写し（大宮＝鳥居と並木／川越＝時の鐘と蔵／渋谷＝谷とビル）。
   3. 点群の広場：測った町が、点と線で目の高さに浮かぶ。歩いてその中を通れる。
   4. 実際の町へ：大宮・川越・渋谷の門。window.__utsutsu.gates を歩く側が読んで、近づいたときに案内する（ここでは移動しない）。
   軽さ：最初の画のあとで組む。インスタンスと 1 本の点群にまとめ、描く回数を少なく。スマホの点は 2 万以下。 */
import * as THREE from "three";
const Q = window.__qw, { S, cam, HN, SEA, MOB, RM } = Q;
const TAU = Math.PI * 2;
const API = window.__utsutsu = { ready: false, gates: [], devices: [] };

/* 置き場所（DX ずらしたあとの世界の座標） */
const TOWER = { x: 47, z: -6 }, HALL = { x: 56, z: -20, w: 6, d: 10, h: 4.2 }, PLAZA = { x: 53, z: 13, r: 7 };
const GATES = [
  { id: "omiya", x: 53.5, z: -11.9, url: "/x/09/", label: "実際の町へ　大宮", sub: "氷川参道" },
  { id: "kawagoe", x: 56, z: -11.9, url: "/x/12/", label: "実際の町へ　川越", sub: "蔵の町並み・時の鐘" },
  { id: "shibuya", x: 58.5, z: -11.9, url: "/x/14/", label: "実際の町へ　渋谷", sub: "谷の街" }];
API.gates = GATES.map(g => ({ id: g.id, x: g.x, z: g.z, url: g.url, label: g.label, r: .9 }));
API.devices = [
  { id: "tower", x: TOWER.x, z: TOWER.z, n: "計測塔（LiDAR）", d: "LiDAR：レーザーの反射で距離を測り、点の集まり（点群）にする。" },
  { id: "hall", x: HALL.x, z: HALL.z, n: "記録館", d: "町の 3D の写しをしまう館。点群・写真測量・3D 都市モデル（PLATEAU など）の考え方を模式にした。" },
  { id: "plaza", x: PLAZA.x, z: PLAZA.z, n: "点群の広場", d: "測った町を、点と線にして目の高さに浮かべる。" }];

/* 色と材質 */
const CY = new THREE.Color(0x8fe8ff), CY2 = new THREE.Color(0x4fc3e8), WARM = new THREE.Color(0xffe2a8);
const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, metalness: .9, roughness: .28 });
const metalD = new THREE.MeshStandardMaterial({ color: 0x3b4249, metalness: .8, roughness: .4 });
const glass = new THREE.MeshStandardMaterial({ color: 0x9fd8e8, metalness: .9, roughness: .06, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide });
glass.onBeforeCompile = sh => {   // 斜めから見るほど空を映す（フレネルの近似）
  sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
{ float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.); gl_FragColor.rgb+=vec3(.62,.78,.86)*fr*.55; gl_FragColor.a=clamp(gl_FragColor.a+fr*.42,0.,.62); }`); };
/* 質感（CC0・Poly Haven：concrete_floor_worn_001／concrete_pavers）。UV は面の向きから実寸で張る */
const TXL = new THREE.TextureLoader(), TXB = new URL("../tex/", import.meta.url).href;
function tex(n, srgb) { const t = TXL.load(TXB + n + ".webp"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function wuv(geo, s, ox = 0, oz = 0) { const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i) + ox, y = p.getY(i), z = p.getZ(i) + oz;
    const u = ay >= ax && ay >= az ? [x, z] : ax >= az ? [z, y] : [x, y]; uv[i * 2] = u[0] / s; uv[i * 2 + 1] = u[1] / s; }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return geo; }
const concrete = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .92, map: tex("ut_concrete", true), normalMap: tex("ut_concrete_n"), normalScale: new THREE.Vector2(1.1, 1.1) });
const glow = (c, o = .85) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
const sensorHead = new THREE.MeshStandardMaterial({ color: 0x1a1f24, metalness: .6, roughness: .25, emissive: 0x0b3a48, emissiveIntensity: .6 });

/* 点の材質：生まれた時刻 aT から消えていく（LiDAR の残り点）／消えない点（写し・広場） */
const PU = { uNow: { value: 0 }, uSize: { value: MOB ? 44 : 34 }, uLife: { value: 9 } };
function ptsMat(fade) {
  return new THREE.ShaderMaterial({
    uniforms: PU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 color; attribute float aT; uniform float uNow,uSize,uLife; varying vec3 vC; varying float vA;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
 float age=${fade ? "uNow-aT" : "0."}; vA=${fade ? "clamp(1.-age/uLife,0.,1.)*step(0.,aT)" : "aT"}; vC=color;
 gl_PointSize=clamp(uSize*.06/(-mv.z)*30.,1.,7.)*(${fade ? ".6+.4*vA" : "1."}); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d=gl_PointCoord-.5; float r=dot(d,d); if(r>.25)discard; gl_FragColor=vec4(vC*vA*(1.-r*3.),1.); }`
  });
}

/* 地面の高さ：島のまわりだけ格子に覚える（レーザーの当たり判定を軽く） */
const GX0 = 34, GZ0 = -40, GW = 60, GD = 76, GS = 1;
const GH = new Float32Array((GW + 1) * (GD + 1));
function gH(x, z) {
  const u = (x - GX0) / GS, v = (z - GZ0) / GS; if (u < 0 || v < 0 || u >= GW || v >= GD) return SEA - 2;
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * (GW + 1) + i;
  return (GH[k] * (1 - fu) + GH[k + 1] * fu) * (1 - fv) + (GH[k + GW + 1] * (1 - fu) + GH[k + GW + 2] * fu) * fv;
}

const root = new THREE.Group(); root.name = "utsutsu"; S.add(root);
const gy = (x, z) => HN(x, z);

/* ---------- 1. 計測塔 */
let head = null, fan = null, lid = null, lidN = 0, lidI = 0, lidPos, lidT, lidCol;
const TH = 9;   // 塔の高さ（模式）
function buildTower() {
  let y0 = gy(TOWER.x, TOWER.z), ymin = y0; for (let a = 0; a < TAU; a += TAU / 12) { const h = gy(TOWER.x + Math.cos(a) * 1.7, TOWER.z + Math.sin(a) * 1.7); y0 = Math.max(y0, h); ymin = Math.min(ymin, h); } y0 += .1; TOWER.y = y0;
  const g = new THREE.Group(); g.position.set(TOWER.x, y0, TOWER.z); root.add(g);
  const bh = y0 - ymin + .8, base = new THREE.Mesh(wuv(new THREE.CylinderGeometry(1.5, 1.7, bh, 24), 1.6), concrete); base.position.y = .15 - bh / 2; base.receiveShadow = base.castShadow = true; g.add(base);
  // 三本脚の格子の塔（細い管を一つのインスタンスに）
  const legs = [], tube = new THREE.CylinderGeometry(.045, .045, 1, 6);
  const P = (a, h) => { const r = .9 - h / TH * .55; return new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r); };
  const seg = (a, b) => legs.push([a, b]);
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3, b = a + TAU / 3; for (let s = 0; s < 6; s++) { const h0 = .15 + s * (TH - .6) / 6, h1 = .15 + (s + 1) * (TH - .6) / 6; seg(P(a, h0), P(a, h1)); seg(P(a, h0), P(b, h1)); seg(P(a, h1), P(b, h1)); } }
  const im = new THREE.InstancedMesh(tube, metal, legs.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  legs.forEach(([a, b], i) => { const d = b.clone().sub(a), L = d.length(); q.setFromUnitVectors(up, d.normalize()); m.compose(a.clone().add(b).multiplyScalar(.5), q, new THREE.Vector3(1, L, 1)); im.setMatrixAt(i, m); });
  im.castShadow = true; g.add(im);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .08, 20), metalD); deck.position.y = TH - .4; g.add(deck);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(.75, .02, 4, 32), metal); rail.rotation.x = Math.PI / 2; rail.position.y = TH - .05; g.add(rail);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .5, 12), metal); neck.position.y = TH - .1; g.add(neck);
  // 回る頭（実物の回転式 LiDAR のような円筒。窓の帯が光る）
  head = new THREE.Group(); head.position.y = TH + .35; g.add(head);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .42, 28), sensorHead); head.add(hb);
  const win = new THREE.Mesh(new THREE.CylinderGeometry(.285, .285, .12, 28, 1, true, 0, 1.1), new THREE.MeshBasicMaterial({ color: CY, transparent: true, opacity: .9 })); head.add(win);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .05, 28), metal); cap.position.y = .23; head.add(cap);
  // レーザーの扇：16 本の細い線（縦に並んだ受光の列＝模式）
  const CH = 16, fp = [];
  for (let c = 0; c < CH; c++) { const el = -(3 + c * 2.1) * Math.PI / 180, L = 40; fp.push(0, 0, 0, Math.sin(.55) * Math.cos(el) * L, Math.sin(el) * L, Math.cos(.55) * Math.cos(el) * L); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3));
  const fc = []; for (let c = 0; c < CH; c++) fc.push(.55, .95, 1, 0, 0, 0); fg.setAttribute("color", new THREE.Float32BufferAttribute(fc, 3));
  fan = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  head.add(fan);
  // 残る点（輪のバッファ）
  lidN = MOB ? 3000 : 7000; lidPos = new Float32Array(lidN * 3); lidT = new Float32Array(lidN).fill(-1e4); lidCol = new Float32Array(lidN * 3);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lidPos, 3)); lg.setAttribute("aT", new THREE.BufferAttribute(lidT, 1)); lg.setAttribute("color", new THREE.BufferAttribute(lidCol, 3));
  lg.boundingSphere = new THREE.Sphere(new THREE.Vector3(TOWER.x, y0, TOWER.z), 60);
  lid = new THREE.Points(lg, ptsMat(true)); lid.frustumCulled = false; root.add(lid);
  // 足元の銘板の代わりに、細い光の輪（塔の中心）
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.8, 64), new THREE.MeshBasicMaterial({ color: CY, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .17; g.add(ring);
}
/* 館の箱（レーザーが当たる） */
function hitHall(o, d, tMax) {
  const mn = [HALL.x - HALL.w / 2, HALL.y, HALL.z - HALL.d / 2], mx = [HALL.x + HALL.w / 2, HALL.y + HALL.h + .3, HALL.z + HALL.d / 2];
  let t0 = 0, t1 = tMax; for (let a = 0; a < 3; a++) { const inv = 1 / d[a]; let ta = (mn[a] - o[a]) * inv, tb = (mx[a] - o[a]) * inv; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return -1; } return t0;
}
const hv = new THREE.Vector3();
let az = 0, gridReady = false;
function lidarStep(dt, now) {
  if (!head) return; const spin = RM ? 0 : 1.6;   // 一周およそ 4 秒（模式。実物はもっと速い）
  const prev = az; az = (az + dt * spin) % TAU; head.rotation.y = az; if (!gridReady || RM) return;
  head.getWorldPosition(hv); const o = [hv.x, hv.y, hv.z];
  const rays = MOB ? 3 : 6, CH = 16;
  for (let r = 0; r < rays; r++) {
    const a = prev + (az - prev + (az < prev ? TAU : 0)) * (r + Math.random()) / rays + .55;
    for (let c = 0; c < CH; c++) {
      if (Math.random() < .35) continue;
      const el = -(3 + c * 2.1) * Math.PI / 180, d = [Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)];
      let hit = -1, tb = hitHall(o, d, 45);
      for (let t = 1.5; t < 45; t += .7) { const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t; const h = gH(x, z); if (h < SEA) break; if (y < h + .05) { hit = t - .35; break; } }
      if (tb > 0 && (hit < 0 || tb < hit)) hit = tb; if (hit < 0) continue;
      const k = lidI, x = o[0] + d[0] * hit, z = o[2] + d[2] * hit; let y = o[1] + d[1] * hit; if (hit !== tb) y = Math.max(y, gH(x, z) + .06);
      lidPos[k * 3] = x; lidPos[k * 3 + 1] = y; lidPos[k * 3 + 2] = z; lidT[k] = now;
      const ht = Math.min(1, Math.max(0, (y - SEA) / 8)); const col = CY2.clone().lerp(WARM, ht * .6 + (hit === tb ? .35 : 0));   // 高さで色を変える（点群の表示の慣例）
      lidCol[k * 3] = col.r; lidCol[k * 3 + 1] = col.g; lidCol[k * 3 + 2] = col.b; lidI = (lidI + 1) % lidN;
    }
  }
  const g = lid.geometry; g.attributes.position.needsUpdate = g.attributes.aT.needsUpdate = g.attributes.color.needsUpdate = true;
}

/* ---------- 2. 記録館 */
function lineBox(L, cx, cy, cz, w, h, d) { const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy, y1 = cy + h, z0 = cz - d / 2, z1 = cz + d / 2;
  const v = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
  [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => L.push(...v[a], ...v[b])); }
function fillBox(P, n, cx, cy, cz, w, h, d) { for (let i = 0; i < n; i++) { const f = Math.random() * 3 | 0, s = Math.random() < .5 ? -.5 : .5, u = Math.random() - .5, t = Math.random() - .5;
  const p = f === 0 ? [s * w, (u + .5) * h, t * d] : f === 1 ? [u * w, (t + .5) * h, s * d] : [u * w, h, t * d]; P.push(cx + p[0], cy + p[1], cz + p[2]); } }
function buildHall() {
  let y0 = -1e9; for (let i = -1; i <= 1; i += .25) for (let j = -1; j <= 1; j += .25) y0 = Math.max(y0, gy(HALL.x + i * HALL.w / 2, HALL.z + j * HALL.d / 2)); y0 += .12; HALL.y = y0;
  const g = new THREE.Group(); root.add(g);
  // 基壇（地面の下まで）
  const pl = new THREE.Mesh(wuv(new THREE.BoxGeometry(HALL.w + 2, 6, HALL.d + 2), 1.6, HALL.x, HALL.z), concrete); pl.position.set(HALL.x, y0 - 3, HALL.z); pl.receiveShadow = true; g.add(pl);
  // 屋根の板（張り出し）と床
  const rf = new THREE.Mesh(new THREE.BoxGeometry(HALL.w + 1.6, .28, HALL.d + 2), metalD); rf.position.set(HALL.x, y0 + HALL.h + .14, HALL.z + .6); rf.castShadow = true; g.add(rf);
  // 入口の段（南。地面から床へ）
  { const gz = HALL.z + HALL.d / 2 + 1, g0 = gy(HALL.x, gz + .6), rise = y0 - g0, n = Math.max(1, Math.ceil(rise / .28)), dep = 1.05 / n;
    for (let s = 0; s < n; s++) { const top = y0 - rise * s / n, st = new THREE.Mesh(wuv(new THREE.BoxGeometry(2.6, top - g0 + .6, dep + .02), 1.6, 0, s * dep), concrete); st.position.set(HALL.x, (top + g0 - .6) / 2, gz + dep * (s + .5)); st.receiveShadow = true; g.add(st); } }
  // 金属の方立て（一つのインスタンス）
  const ms = [], m = new THREE.Matrix4(), sc = new THREE.Vector3(), q = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (let x = -HALL.w / 2; x <= HALL.w / 2 + .01; x += HALL.w / 4) { ms.push([V(HALL.x + x, y0 + HALL.h / 2, HALL.z + HALL.d / 2), V(.07, HALL.h, .1)]); ms.push([V(HALL.x + x, y0 + HALL.h / 2, HALL.z - HALL.d / 2), V(.07, HALL.h, .1)]); }
  for (let z = -HALL.d / 2; z <= HALL.d / 2 + .01; z += HALL.d / 8) { ms.push([V(HALL.x - HALL.w / 2, y0 + HALL.h / 2, HALL.z + z), V(.1, HALL.h, .07)]); ms.push([V(HALL.x + HALL.w / 2, y0 + HALL.h / 2, HALL.z + z), V(.1, HALL.h, .07)]); }
  for (const yy of [.04, 1.4, HALL.h - .04]) { ms.push([V(HALL.x, y0 + yy, HALL.z + HALL.d / 2), V(HALL.w, .06, .08)]); ms.push([V(HALL.x, y0 + yy, HALL.z - HALL.d / 2), V(HALL.w, .06, .08)]); ms.push([V(HALL.x - HALL.w / 2, y0 + yy, HALL.z), V(.08, .06, HALL.d)]); ms.push([V(HALL.x + HALL.w / 2, y0 + yy, HALL.z), V(.08, .06, HALL.d)]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), metal, ms.length); ms.forEach(([p, s], i) => { m.compose(p, q, s); im.setMatrixAt(i, m); }); im.castShadow = true; g.add(im);
  // ガラス
  const gl = new THREE.Mesh(new THREE.BoxGeometry(HALL.w, HALL.h, HALL.d), glass); gl.position.set(HALL.x, y0 + HALL.h / 2, HALL.z); gl.renderOrder = 2; g.add(gl);
  // 床（暗い石）と天井の光の帯
  const fl = new THREE.Mesh(new THREE.BoxGeometry(HALL.w - .1, .06, HALL.d - .1), new THREE.MeshStandardMaterial({ color: 0x23292e, metalness: .5, roughness: .3 })); fl.position.set(HALL.x, y0, HALL.z); fl.receiveShadow = true; g.add(fl);
  const lt = new THREE.Mesh(new THREE.BoxGeometry(.12, .04, HALL.d - 1), new THREE.MeshBasicMaterial({ color: 0xdff8ff })); lt.position.set(HALL.x, y0 + HALL.h - .1, HALL.z); g.add(lt);
  // 三つの台（写しを置く）
  const COP = [{ id: "omiya", z: HALL.z + 3.3 }, { id: "kawagoe", z: HALL.z }, { id: "shibuya", z: HALL.z - 3.3 }];
  const plinth = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, .9, 2.4), new THREE.MeshStandardMaterial({ color: 0x3a4148, metalness: .85, roughness: .38, normalMap: tex("ut_concrete_n"), normalScale: new THREE.Vector2(.25, .25) }), 3);
  COP.forEach((c, i) => { m.compose(V(HALL.x, y0 + .45, c.z), q, V(1, 1, 1)); plinth.setMatrixAt(i, m); }); plinth.castShadow = true; g.add(plinth);
  // 写し：線（輪郭）と点（面の点群）。台の上 0.95 から
  const L = [], P = [], C = [], top = y0 + .95, rnd = Math.random;
  const addPts = (arr, c) => { for (let i = 0; i < arr.length; i += 3) C.push(c.r, c.g, c.b); };
  COP.forEach(c => {
    const cx = HALL.x, cz = c.z, P0 = P.length;
    lineBox(L, cx, top, cz, 2.2, .02, 2.0);   // 台の上の方眼の縁
    for (let k = -1; k <= 1; k += .25) { L.push(cx + k * 1.1, top + .01, cz - 1, cx + k * 1.1, top + .01, cz + 1); L.push(cx - 1.1, top + .01, cz + k, cx + 1.1, top + .01, cz + k); }
    if (c.id === "omiya") {   // 鳥居と、まっすぐの並木道（参道）
      const s = .32, tx = cx, tz = cz + .75; L.push(tx - .18, top, tz, tx - .16, top + s, tz, tx + .18, top, tz, tx + .16, top + s, tz, tx - .25, top + s, tz, tx + .25, top + s * 1.04, tz, tx - .2, top + s * .82, tz, tx + .2, top + s * .82, tz);
      for (let i = 0; i < 9; i++) for (const sx of [-.32, .32]) { const z = tz - .15 - i * .18, x = tx + sx; L.push(x, top, z, x, top + .14, z); for (let j = 0; j < 14; j++) { const a = rnd() * TAU, r = .04 + rnd() * .07; P.push(x + Math.cos(a) * r, top + .14 + rnd() * .14, z + Math.sin(a) * r * .8); } }
      for (let i = 0; i < 120; i++) P.push(tx + (rnd() - .5) * .3, top + .005, tz - rnd() * 1.6);   // 参道の面
      lineBox(L, tx, top, tz - 1.65, .5, .22, .3);   // 奥の社殿の箱（模式）
    } else if (c.id === "kawagoe") {   // 三層の鐘楼（時の鐘）と蔵の並び
      const bx = cx + .25, bz = cz - .2; let h = 0; [[.34, .22], [.28, .2], [.22, .2]].forEach(([w, hh]) => { lineBox(L, bx, top + h, bz, w, hh, w); fillBox(P, 40, bx, top + h, bz, w, hh, w); h += hh; });
      L.push(bx - .14, top + h, bz - .14, bx, top + h + .14, bz, bx + .14, top + h, bz + .14, bx, top + h + .14, bz, bx - .14, top + h, bz + .14, bx, top + h + .14, bz, bx + .14, top + h, bz - .14, bx, top + h + .14, bz);
      for (let i = 0; i < 6; i++) { const x = cx - .85 + i * .3, z = cz + .55; lineBox(L, x, top, z, .26, .2, .3); L.push(x - .15, top + .2, z, x, top + .3, z, x, top + .3, z, x + .15, top + .2, z); fillBox(P, 30, x, top, z, .26, .2, .3); }
    } else {   // 谷の地形（等高線）と、ビルの群れ
      for (let k = 0; k < 6; k++) { const yy = top + .02 + k * .05; for (let i = 0; i < 24; i++) { const z0 = cz - 1 + i / 24 * 2, z1 = cz - 1 + (i + 1) / 24 * 2, w0 = .2 + k * .14 + Math.sin(z0 * 3) * .05, w1 = .2 + k * .14 + Math.sin(z1 * 3) * .05; L.push(cx - w0, yy, z0, cx - w1, yy, z1, cx + w0 * .9, yy, z0, cx + w1 * .9, yy, z1); } }
      for (let i = 0; i < 14; i++) { const x = cx + (rnd() - .5) * .7, z = cz + (rnd() - .5) * 1.6, w = .1 + rnd() * .12, h = .2 + rnd() * rnd() * .9; lineBox(L, x, top, z, w, h, w); fillBox(P, Math.round(h * 50), x, top, z, w, h, w); }
    }
    addPts(P.slice(P0), CY);
  });
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, glow(CY, .8)));
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); pg.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  pg.setAttribute("aT", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3).fill(.9), 1)); g.add(new THREE.Points(pg, ptsMat(false)));
  // 写しの上を下から上へなでる走査の面（一つ）
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(HALL.w - 1, HALL.d - 1), new THREE.MeshBasicMaterial({ color: CY, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  sweep.rotation.x = -Math.PI / 2; sweep.position.set(HALL.x, top, HALL.z); g.add(sweep); API._sweep = sweep; API._sweepY = top;
  // 館の中の明かり（一つだけ）
  const pl2 = new THREE.PointLight(0x9feaff, 6, 12, 2); pl2.position.set(HALL.x, y0 + 3, HALL.z); g.add(pl2);
}

/* ---------- 3. 点群の広場 */
function buildPlaza() {
  const y0 = gy(PLAZA.x, PLAZA.z), R = PLAZA.r;
  // 舗装の円盤（地面になじむよう頂点を地形にそわせる）＋方眼のシェーダ
  const dg = new THREE.CircleGeometry(R, 72, 0, TAU); dg.rotateX(-Math.PI / 2); const p = dg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + PLAZA.x, z = p.getZ(i) + PLAZA.z; p.setY(i, Math.max(gy(x, z), y0 - .4) + .07); p.setX(i, x); p.setZ(i, z); }
  dg.computeVertexNormals(); wuv(dg, 2.4);
  const pave = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, map: tex("ut_pavers", true), normalMap: tex("ut_pavers_n"), normalScale: new THREE.Vector2(1.2, 1.2) });
  pave.onBeforeCompile = sh => {   // 縁だけ細く光らせる（方眼はやめた）
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <project_vertex>", "#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{ float rr=length(vW.xz-vec2(${PLAZA.x.toFixed(1)},${PLAZA.z.toFixed(1)})); float edge=smoothstep(${(R - .25).toFixed(2)},${(R - .08).toFixed(2)},rr)*(1.-smoothstep(${(R - .06).toFixed(2)},${R.toFixed(2)},rr)); totalEmissiveRadiance+=vec3(.25,.7,.85)*edge*.5; }`);
  };
  const disc = new THREE.Mesh(dg, pave); disc.receiveShadow = true; root.add(disc);
  // 浮かぶ町（測った記録の見え方）：広場の中心に置いた一台の走査器から、壁と屋根と地面に当たった点だけが残る。
  // 点は走査の行（高さ 0.14m ごと）に並び、走査器に背を向けた面と、建物の陰には残らない。色は高さ（点群の表示の慣例：青→緑→黄→赤）
  const L = [], P = [], C = [], rnd = Math.random, base = y0 + .35, maxP = MOB ? 9000 : 18000, SC = [PLAZA.x, base + 1.6, PLAZA.z], B = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const bx = PLAZA.x + i * 2.1, bz = PLAZA.z + j * 2.1; if (Math.hypot(bx - PLAZA.x, bz - PLAZA.z) > R - 1.4) continue; if (i === 0 || j === 0) continue;   // 十字の道はあける
    const w = .9 + rnd() * .5, d = .9 + rnd() * .5, h = .4 + rnd() * rnd() * 2.4 + (Math.abs(i) + Math.abs(j) < 4 ? .6 : 0); B.push({ bx, bz, w, d, h });
    lineBox(L, bx, base, bz, w, h, d);
  }
  const HMAX = 3.6, col = new THREE.Color(), push = (x, y, z) => { const t = Math.min(1, Math.max(0, (y - base + .25) / HMAX)); col.setHSL(.66 * (1 - t), .9, .5); P.push(x, y, z); C.push(col.r * .85, col.g * .85, col.b * .85); };
  const shadowed = (x, y, z, self) => { const dx = x - SC[0], dz = z - SC[2]; for (const o of B) { if (o === self) continue; const x0 = o.bx - o.w / 2, x1 = o.bx + o.w / 2, z0 = o.bz - o.d / 2, z1 = o.bz + o.d / 2;
    let t0 = 0, t1 = .985; for (const [p, dd, a, b2] of [[SC[0], dx, x0, x1], [SC[2], dz, z0, z1]]) { if (Math.abs(dd) < 1e-6) { if (p < a || p > b2) { t0 = 2; break; } continue; } let ta = (a - p) / dd, tb = (b2 - p) / dd; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); }
    if (t0 < t1) { const yy = SC[1] + (y - SC[1]) * t0; if (yy < base + o.h) return true; } } return false; };
  const ROW = .14, STEP = .085;
  for (const o of B) {
    const x0 = o.bx - o.w / 2, x1 = o.bx + o.w / 2, z0 = o.bz - o.d / 2, z1 = o.bz + o.d / 2;
    const faces = [[x0, z0, x1, z0, 0, -1], [x1, z0, x1, z1, 1, 0], [x1, z1, x0, z1, 0, 1], [x0, z1, x0, z0, -1, 0]];
    for (const [ax, az, bx2, bz2, nx, nz] of faces) {
      const mx = (ax + bx2) / 2, mz = (az + bz2) / 2; if ((SC[0] - mx) * nx + (SC[2] - mz) * nz <= 0) continue;   // 背を向けた面は写らない
      const len = Math.hypot(bx2 - ax, bz2 - az), n = Math.max(2, Math.round(len / STEP));
      for (let y = base + .03; y < base + o.h; y += ROW) for (let k = 0; k <= n; k++) { if (rnd() < .12) continue; const f = k / n, x = ax + (bx2 - ax) * f, z = az + (bz2 - az) * f; if (shadowed(x, y, z, o)) continue; push(x + nx * .01, y + (rnd() - .5) * .012, z + nz * .01); }
    }
    if (o.h + base < SC[1] + .2) for (let z = z0 + .05; z < z1; z += ROW) for (let x = x0 + .04; x < x1; x += STEP) { if (rnd() < .12) continue; push(x, base + o.h, z); }   // 目より低い屋根
  }
  // 地面：走査器を中心にした輪（外ほど間が広い＝実際の回転式の走査の跡）。建物の中と陰は抜ける
  for (let k = 0; k < 40; k++) { const rr = .9 + k * k * .0042 + k * .1; if (rr > R - .35) break; const n = Math.round(rr * TAU / .07);
    for (let i = 0; i < n; i++) { if (rnd() < .1) continue; const a = i / n * TAU, x = PLAZA.x + Math.cos(a) * rr, z = PLAZA.z + Math.sin(a) * rr, yy = base - .25 + (rnd() - .5) * .01;
      if (B.some(o => Math.abs(x - o.bx) < o.w / 2 && Math.abs(z - o.bz) < o.d / 2) || shadowed(x, yy, z, null)) continue; push(x, yy, z); } }
  // 点が多すぎるときは、行を保ったまま一様に間引く
  if (P.length / 3 > maxP) { const keep = maxP / (P.length / 3), P2 = [], C2 = []; for (let i = 0; i < P.length; i += 3) if (rnd() < keep) { P2.push(P[i], P[i + 1], P[i + 2]); C2.push(C[i], C[i + 1], C[i + 2]); } P.length = C.length = 0; P.push(...P2.slice(0, maxP * 3)); C.push(...C2.slice(0, maxP * 3)); }
  // 縮尺：地面に 10m の物差し（1m ごとの目盛り）。東西の道の上
  { const yb = base - .23, z = PLAZA.z + .45, xa = PLAZA.x - 5, sb = [];
    sb.push(xa, yb, z, xa + 10, yb, z); for (let m = 0; m <= 10; m++) { const tk = m % 5 === 0 ? .22 : .1; sb.push(xa + m, yb, z - tk, xa + m, yb, z + tk); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sb, 3)); root.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .7, depthWrite: false })));
    API._scaleBar = { x0: xa, x1: xa + 10, z }; }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); const lines = new THREE.LineSegments(lg, glow(CY, .28)); root.add(lines);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(P.slice(0, maxP * 3), 3)); pg.setAttribute("color", new THREE.Float32BufferAttribute(C.slice(0, maxP * 3), 3));
  pg.setAttribute("aT", new THREE.Float32BufferAttribute(new Float32Array(Math.min(maxP, P.length / 3)).fill(.85), 1)); const pts = new THREE.Points(pg, ptsMat(false)); pts.frustumCulled = false; root.add(pts);
  API._plaza = { lines, pts, base };
  API._ptsCount = (API._ptsCount || 0) + pg.attributes.position.count;
}

/* ---------- 4. 実際の町への門 */
function buildGates() {
  const fr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), metal, GATES.length * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const L = []; let k = 0;
  GATES.forEach(G => {
    const y0 = gy(G.x, G.z), W = 1.7, H = 2.6; G.y = y0;
    for (const sx of [-1, 1]) { const gb = gy(G.x + sx * W / 2, G.z) - .5, top = y0 + H; m.compose(V(G.x + sx * W / 2, (gb + top) / 2, G.z), q, V(.12, top - gb, .18)); fr.setMatrixAt(k++, m); }
    m.compose(V(G.x, y0 + H + .06, G.z), q, V(W + .5, .12, .22)); fr.setMatrixAt(k++, m);
    // 内側の光の枠（線）と、くぐる面の走査線
    const x0 = G.x - W / 2 + .1, x1 = G.x + W / 2 - .1, ya = y0 + .02, yb = y0 + H - .08;
    L.push(x0, ya, G.z, x0, yb, G.z, x1, ya, G.z, x1, yb, G.z, x0, yb, G.z, x1, yb, G.z);
    for (let s = 1; s < 12; s++) { const yy = ya + (yb - ya) * s / 12; L.push(x0, yy, G.z, x1, yy, G.z); }
    // 足もとの輪（近づく範囲の目安）
    for (let i = 0; i < 48; i++) { const a0 = i / 48 * TAU, a1 = (i + 1) / 48 * TAU, r = .9; L.push(G.x + Math.cos(a0) * r, gy(G.x + Math.cos(a0) * r, G.z + Math.sin(a0) * r) + .08, G.z + Math.sin(a0) * r, G.x + Math.cos(a1) * r, gy(G.x + Math.cos(a1) * r, G.z + Math.sin(a1) * r) + .08, G.z + Math.sin(a1) * r); }
  });
  fr.castShadow = true; root.add(fr);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); const gl = new THREE.LineSegments(lg, glow(WARM, .55)); root.add(gl); API._gateLines = gl;
}

/* ---------- 名前の札（3D から写した文字。板なし・影だけ） */
const css = document.createElement("style");
css.textContent = `#uTags{position:fixed;inset:0;pointer-events:none;z-index:6}#uTags span{position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:none;color:#e9fbff;font:500 12.5px/1.5 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.14em;text-align:center;text-shadow:0 1px 8px rgba(0,16,24,1),0 0 2px rgba(0,16,24,.9);white-space:nowrap;will-change:transform}
#uTags span small{display:block;font-size:10.5px;letter-spacing:.04em;opacity:.82;max-width:240px;white-space:normal}#uTags span.g{color:#ffe9bd}#uTags span.n{font-size:10px;letter-spacing:.1em;opacity:.7}
body:not(.walk) #uTags{display:none}@media (max-width:767px){#uTags span{font-size:12px}#uTags span small{max-width:190px;font-size:10px}}`;
document.head.appendChild(css);
const tagBox = Object.assign(document.createElement("div"), { id: "uTags" }); document.body.appendChild(tagBox);
const TAGS = [];
function addTag(html, x, y, z, max, cls) { const e = document.createElement("span"); e.innerHTML = html; if (cls) e.className = cls; tagBox.appendChild(e); TAGS.push({ e, x, y, z, max }); }
const pv = new THREE.Vector3();
function tagStep() {
  const w = window.__walk; if (!w || !w.on) return; const iw = innerWidth, ih = innerHeight;
  for (const t of TAGS) {
    const d = Math.hypot(t.x - w.x, t.z - w.z); pv.set(t.x, t.y, t.z).project(cam);
    if (d > t.max || pv.z > 1 || Math.abs(pv.x) > 1.05 || Math.abs(pv.y) > 1.05) { if (t.v) { t.e.style.display = "none"; t.v = 0; } continue; }
    if (!t.v) { t.e.style.display = "block"; t.v = 1; }
    t.e.style.transform = `translate(${((pv.x + 1) / 2 * iw).toFixed(1)}px,${((1 - pv.y) / 2 * ih).toFixed(1)}px) translate(-50%,-100%)`; t.e.style.opacity = Math.min(1, (t.max - d) / 6).toFixed(2);
  }
}

/* ---------- 当たり（歩く側が読む円）。塔の脚・館の壁（門の側＝南はあける）・門の柱 */
function buildColliders() {
  const C = [];
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; C.push({ x: TOWER.x + Math.cos(a) * .9, z: TOWER.z + Math.sin(a) * .9, r: .55 }); }
  C.push({ x: TOWER.x, z: TOWER.z, r: .9 });
  const x0 = HALL.x - HALL.w / 2, x1 = HALL.x + HALL.w / 2, z0 = HALL.z - HALL.d / 2, z1 = HALL.z + HALL.d / 2, r = .6;
  for (let x = x0; x <= x1 + .01; x += 1) C.push({ x, z: z0, r });           // 北の壁
  for (let z = z0 + 1; z <= z1 + .01; z += 1) { C.push({ x: x0, z, r }); C.push({ x: x1, z, r }); }   // 東西の壁
  for (let x = x0 + .6; x <= x1 - .5; x += 1) C.push({ x, z: z1, r });   // 南も閉じる（床が地面より高いので、中へは入らず外から見る）
  for (const G of GATES) for (const sx of [-1, 1]) C.push({ x: G.x + sx * .85, z: G.z, r: .2 });
  API.colliders = C.map(c => ({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), r: c.r }));
}
/* ほかの担当が空けてくれる敷地（window.__yume.keepClear）に、装置が収まっているか確かめる */
const FOOT = [
  { id: "tower", pts: [[TOWER.x, TOWER.z, 1.8]] },
  { id: "hall", pts: [[HALL.x - HALL.w / 2 - 1, HALL.z - HALL.d / 2 - 1, 0], [HALL.x + HALL.w / 2 + 1, HALL.z - HALL.d / 2 - 1, 0], [HALL.x - HALL.w / 2 - 1, HALL.z + HALL.d / 2 + 1, 0], [HALL.x + HALL.w / 2 + 1, HALL.z + HALL.d / 2 + 1, 0]].concat(GATES.map(G => [G.x, G.z, .9])) },
  { id: "plaza", pts: [[PLAZA.x, PLAZA.z, PLAZA.r]] }];
function inKeep(k, x, z, r) {
  if (k.r != null) return Math.hypot(x - k.x, z - k.z) + r <= k.r + .01;
  const xa = k.x0 ?? k.xMin ?? (k.x && k.x[0]), xb = k.x1 ?? k.xMax ?? (k.x && k.x[1]), za = k.z0 ?? k.zMin ?? (k.z && k.z[0]), zb = k.z1 ?? k.zMax ?? (k.z && k.z[1]);
  return xa != null && x - r >= xa - .01 && x + r <= xb + .01 && z - r >= za - .01 && z + r <= zb + .01;
}
function watchKeepClear() {
  let n = 0; (function chk() {
    const K = window.__yume && window.__yume.keepClear;
    if (!K) { if (++n < 60) setTimeout(chk, 1000); return; }
    const list = Array.isArray(K) ? K : Object.entries(K).map(([id, v]) => ({ id, ...v }));
    for (const f of FOOT) for (const [x, z, r] of f.pts) if (!list.some(k => inKeep(k, x, z, r))) console.warn(`utsutsu: ${f.id} の一部 (${x.toFixed(1)},${z.toFixed(1)} r${r}) が keepClear の外`);
    API.keepChecked = true;
  })();
}

/* ---------- 組む（最初の画のあとで、区切って） */
const t0 = performance.now();
function build() {
  const steps = [
    () => { for (let j = 0; j <= GD; j++) for (let i = 0; i <= GW; i++) GH[j * (GW + 1) + i] = HN(GX0 + i * GS, GZ0 + j * GS); },
    () => { gridReady = true; },
    buildHall, buildTower, buildPlaza, buildGates,
    () => {
      addTag(`計測塔　LiDAR<small>${API.devices[0].d}</small>`, TOWER.x, gy(TOWER.x, TOWER.z) + TH + 1.3, TOWER.z, 40);
      addTag(`記録館<small>町の 3D の写し（模式）。点群・写真測量・3D 都市モデル PLATEAU の考え方で</small>`, HALL.x, HALL.y + HALL.h + .9, HALL.z, 34);
      addTag(`大宮の写し<small>鳥居と参道の並木</small>`, HALL.x, HALL.y + 2.1, HALL.z + 3.3, 11);
      addTag(`川越の写し<small>時の鐘と蔵の並び</small>`, HALL.x, HALL.y + 2.1, HALL.z, 11);
      addTag(`渋谷の写し<small>谷の地形とビル</small>`, HALL.x, HALL.y + 2.1, HALL.z - 3.3, 11);
      addTag(`点群の広場<small>${API.devices[2].d}</small>`, PLAZA.x, gy(PLAZA.x, PLAZA.z) + 4.6, PLAZA.z, 36);
      addTag(`模式・PLATEAU にならう`, PLAZA.x + 5, gy(PLAZA.x, PLAZA.z) + .9, PLAZA.z + .45, 16, "n");
      GATES.forEach(G => addTag(`${G.label}<small>${G.sub}</small>`, G.x, G.y + 3.1, G.z, 18, "g"));
      buildColliders(); watchKeepClear();
      API.ready = true; API.buildMs = Math.round(performance.now() - t0);
    }];
  let i = 0; (function next() { const a = performance.now(); while (i < steps.length && performance.now() - a < 12) steps[i++](); if (i < steps.length) setTimeout(next, 0); })();
}
setTimeout(build, 900);

/* ---------- 動き */
let last = performance.now(), now = 0;
(function loop() {
  requestAnimationFrame(loop); const t = performance.now(), dt = Math.min(.05, (t - last) / 1000); last = t; now += dt; PU.uNow.value = now;
  if (!API.ready) return;
  lidarStep(dt, now);
  if (!RM) { const s = API._sweep; if (s) { const k = (now * .18) % 1; s.position.y = API._sweepY + k * 1.4; s.material.opacity = .1 * (1 - k); }
    if (API._plaza) { API._plaza.lines.material.opacity = .24 + Math.sin(now * .9) * .04; }
    if (API._gateLines) API._gateLines.material.opacity = .45 + Math.sin(now * 2) * .15; }
  tagStep();
})();
