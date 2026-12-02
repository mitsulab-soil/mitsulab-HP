/* 形と質感の写実（2026-11-30）── pbr_look.js のあとに読む。
   ・夢島の館の後ろの岩山＝凹凸を頂点で彫った岩塊（InstancedMesh）に、CC0 の岩の写真・法線・粗さ。
   ・遠くの小島（まだ地図にない場所）＝円柱をやめ、岩の小島＋上に草の肌。光る芯は外す（光の点は不要）。
   ・舟＝船体に杉板の写真・法線・粗さ（板張り）。
   ・道＝土の小道の写真、広場＝石畳（Poly Haven cobblestone_floor_08・CC0）。
   ・霞（空気遠近）を少し青みの明るい色へ、画面の色を写真らしい落ち着きに。
   ・スマホは 512px。 */
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const base = new URL("./", import.meta.url).href;
const L = new THREE.TextureLoader();
const tx = (name, srgb, rep = 1) => new Promise(res => L.load(base + name, t => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(rep, rep);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t);
}, undefined, () => res(null)));

function h3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vn(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t, c = (a, b, cc) => h3(ix + a, iy + b, iz + cc);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
const fbm = (x, y, z) => { let a = 0, f = 1, s = .5; for (let i = 0; i < 5; i++) { a += vn(x * f, y * f, z * f) * s; f *= 2.03; s *= .5; } return a; };

/* 箱の向きで貼る UV（法線の大きい軸で投影）。非インデックスの面ごと */
function boxUV(g, k) {
  /* 12-02 岩の面が角ばって見えた＝頂点をまとめてなめらかな法線を求めてから面に分ける */ { const gp = new THREE.BufferGeometry(); gp.setAttribute("position", g.attributes.position.clone()); const mg = mergeVertices(gp, 1e-4); mg.computeVertexNormals(); g = mg.toNonIndexed(); }
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    let nx = 0, ny = 0, nz = 0; for (let j = 0; j < 3; j++) { nx += Math.abs(n.getX(i + j)); ny += Math.abs(n.getY(i + j)); nz += Math.abs(n.getZ(i + j)); }
    for (let j = 0; j < 3; j++) { const x = p.getX(i + j), y = p.getY(i + j), z = p.getZ(i + j);
      const [a, b] = ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y]; uv[(i + j) * 2] = a * k; uv[(i + j) * 2 + 1] = b * k; }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}
/* 岩の塊：正二十面体を細かく割り、層理のある凹凸で彫る */
function rockGeo(seed, det, strata) {
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    let d = .78 + .5 * fbm(n.x * 1.6 + seed, n.y * 1.6, n.z * 1.6 - seed) + .12 * fbm(n.x * 6 + seed, n.y * 6, n.z * 6);
    if (strata) d += .05 * Math.sin(n.y * 22 + fbm(n.x * 3, seed, n.z * 3) * 4);   // 層理
    v.copy(n).multiplyScalar(d); if (v.y < -.2) v.y = -.2 + (v.y + .2) * .3; p.setXYZ(i, v.x, v.y, v.z);
  }
  return boxUV(g, .55);
}

export async function apply(Q, X) {
  const { S, R, MOB, PL } = Q, t0 = performance.now(), sfx = MOB ? "_512" : "";
  const H = Q.HN, sepX = Q.sepX, SEA = Q.SEA;
  /* 写真らしい色：彩度を少し落とし、締まりを少し足す。霞は明るい青みの灰へ */
  try { R.domElement.style.filter = "saturate(.93) contrast(1.05)"; } catch (e) { }
  if (S.fog && S.fog.color) { S.fog.color.lerp(new THREE.Color(0xa9bac0), .45); }
  const [rA, rN, rR, cA, cN, cR, gA, kA, kN, kR] = await Promise.all([
    tx("rock_face_03.webp", 1), tx("pbr_rock_n" + sfx + ".webp", 0), tx("pbr_rock_r" + sfx + ".webp", 0),
    tx("pbr_cedar" + sfx + ".webp", 1), tx("pbr_cedar_n" + sfx + ".webp", 0), tx("pbr_cedar_r" + sfx + ".webp", 0),
    tx("forest_ground_04.webp", 1), tx("pbr_cobble" + sfx + ".webp", 1), tx("pbr_cobble_n" + sfx + ".webp", 0), tx("pbr_cobble_r" + sfx + ".webp", 0),
  ]);
  const rockM = new THREE.MeshStandardMaterial({ color: 0xc9c4ba, map: rA, normalMap: rN, roughnessMap: rR, roughness: 1, normalScale: new THREE.Vector2(1.4, 1.4) });
  const st = {};
  /* 1) 岩山：館の後ろ（北）と岩の丘の岩がちな所に、層の見える岩塊を重ねる */
  const RM2 = X && X.RM2;
  if (RM2) {
    const geos = [rockGeo(1.3, MOB ? 3 : 4, 1), rockGeo(4.7, MOB ? 3 : 4, 1), rockGeo(8.1, MOB ? 2 : 3, 0)];
    const per = MOB ? 8 : 14, ims = geos.map(g => new THREE.InstancedMesh(g, rockM, per)), cnt = [0, 0, 0];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
    for (let i = 0; i < 4000 && k < per * 3; i++) {
      const x = -48 + h3(i, 1, 2) * 64, z = -52 + h3(i, 3, 4) * 50, y = H(x, z);
      if (x >= sepX(z) - 2 || RM2(x, z) < .5 || y < SEA + 1.2) continue;
      if (x > -13 && x < 15 && z > -33 && z < -17) continue;   // 館の敷地
      if (PL && PL.some(p => !p.far && Math.hypot(x - p.x, z - p.z) < p.r + 3)) continue;
      const s = .9 + h3(i, 5, 6) * 1.4; { const sl = Math.abs(H(x + 1, z) - H(x - 1, z)) + Math.abs(H(x, z + 1) - H(x, z - 1)); if (sl < 1.1) continue; } const j = k % 3; if (cnt[j] >= per) { k++; continue; }
      e.set((h3(i, 7, 1) - .5) * .25, h3(i, 8, 2) * 6.28, (h3(i, 9, 3) - .5) * .25); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, y - s * .35, z), q, new THREE.Vector3(s * (1 + h3(i, 2, 9) * .5), s * (.7 + h3(i, 4, 9) * .7), s));
      ims[j].setMatrixAt(cnt[j]++, m4); k++;
    }
    ims.forEach((im, j) => { im.count = cnt[j]; im.castShadow = im.receiveShadow = true; im.name = "rock-massif"; S.add(im); });
    st.massif = cnt.reduce((a, b) => a + b, 0);
  }
  /* 12-02 本人「中央に岩山」：岩山の斜面に層理のある岩塊を埋めて、岩肌の崖と岩棚にする（地面に半分以上埋める＝浮かせない・石段の踏み跡はあける） */
  if (window.__CRAG) {
    const CG = window.__CRAG, geos = [rockGeo(2.2, MOB ? 3 : 4, 1), rockGeo(6.4, MOB ? 3 : 4, 1)], per = MOB ? 14 : 26, ims = geos.map(g => new THREE.InstancedMesh(g, rockM, per)), cnt = [0, 0];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), STP = window.__STP || [];
    const near = (x, z) => STP.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.4);
    for (let i = 0, k = 0; i < 3000 && k < per * 2; i++) {
      const a = h3(i, 11, 3) * 6.283, r = 1.5 + h3(i, 12, 4) * 9.5, x = -62 + Math.cos(a) * r, z = -2 + Math.sin(a) * r, cg = CG(x, z);
      if (cg < 2 || near(x, z) || Math.hypot(x + 62, z + 2) < 2.6) continue;
      const j = k % 2; if (cnt[j] >= per) { k++; continue; } const s = 1.6 + h3(i, 13, 5) * 2.2, y = H(x, z);
      e.set((h3(i, 14, 1) - .5) * .3, h3(i, 15, 2) * 6.28, (h3(i, 16, 3) - .5) * .3); q.setFromEuler(e);
      const sy = s * (.8 + h3(i, 18, 9) * .5), mc = Math.min(H(x + s * .8, z + s * .8), H(x - s * .8, z + s * .8), H(x + s * .8, z - s * .8), H(x - s * .8, z - s * .8), y); if (y - mc > s * 1.3) continue;   /* 崖が急すぎる所には置かない */
      m4.compose(new THREE.Vector3(x, mc - .35 + .2 * sy, z), q, new THREE.Vector3(s * (1 + h3(i, 17, 9) * .4), sy, s));   /* いちばん低い角に底を合わせる＝浮かない */ ims[j].setMatrixAt(cnt[j]++, m4); k++;
    }
    ims.forEach(im => { im.count = cnt[geos.length > 1 ? ims.indexOf(im) : 0]; im.castShadow = im.receiveShadow = true; im.name = "rock-crag"; S.add(im); }); st.crag = cnt[0] + cnt[1];
  }
  /* 2) 遠くの小島：岩の小島＋草の肌。光る芯と輪は外す */
  const far = X && X.far;
  if (far) {
    const old = far.getObjectByName("farRock"), top = far.getObjectByName("farTop");
    far.children.slice().forEach(o => { if (o !== old && o !== top && o.isMesh && o.geometry && (o.geometry.type === "SphereGeometry" || o.geometry.type === "TorusGeometry")) o.visible = false; });
    if (old) old.visible = false; if (top) top.visible = false;
    const g = rockGeo(2.9, MOB ? 3 : 4, 1); g.scale(8.5, 5.5, 7.2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i), t = Math.min(1, Math.max(0, (yy - 2.2) / 1.6)), n = fbm(p.getX(i) * .3, yy * .3, p.getZ(i) * .3);
      const r0 = .78 + n * .2; c.set([r0 * (1 - t) + .42 * t, r0 * (1 - t) + .5 * t, r0 * (1 - t) + .3 * t], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const im = new THREE.Mesh(g, rockM.clone()); im.material.vertexColors = true; im.position.y = -1.2; im.castShadow = im.receiveShadow = true; im.name = "islet"; far.add(im);
    const g2 = rockGeo(6.2, 2, 0); g2.scale(3.2, 2.4, 2.6); const sm = new THREE.Mesh(g2, rockM); sm.position.set(7.5, -1.4, 3); far.add(sm);
    st.islet = 1;
  }
  /* 3) 舟：杉板の船体 */
  if (X && X.boats && cA) {
    X.boats.forEach(o => { const h = o.b.getObjectByName("hull"); if (!h) return; const c0 = h.material.color.clone();
      const a = cA.clone(); a.repeat.set(.45, 1.8); a.needsUpdate = true; const n = cN.clone(); n.repeat.copy(a.repeat); n.needsUpdate = true; const r = cR.clone(); r.repeat.copy(a.repeat); r.needsUpdate = true;
      h.material = new THREE.MeshStandardMaterial({ color: c0.lerp(new THREE.Color(0xffffff), .35), map: a, normalMap: n, roughnessMap: r, roughness: .85 }); });
    st.boats = X.boats.length;
  }
  /* 4) 道（土の小道）と広場（石畳）：世界の座標で UV */
  let roads = 0;
  S.traverse(o => {
    if (o.isMesh && o.userData.road && gA) { const p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * .25; uv[i * 2 + 1] = p.getZ(i) * .25; }
      o.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      const m = o.material; m.map = gA; m.color.setRGB(1.45, 1.38, 1.26);   /* 12-02 林床の小道が黒くつぶれた＝土と落ち葉の色が読める明るさに */ m.normalMap = rN; m.normalScale = new THREE.Vector2(.5, .5); m.needsUpdate = true; roads++; }
    if (o.isMesh && o.name === "plaza" && kA) { const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * .32, p.getZ(i) * .32); uv.needsUpdate = true;
      o.material = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, map: kA, normalMap: kN, roughnessMap: kR, roughness: 1 }); o.receiveShadow = true; }
  });
  /* 5) 角ばった磯の岩（正二十面体のまま）を、彫った岩の形と写真へ */
  { const rg = rockGeo(3.3, MOB ? 2 : 3, 0); let n = 0;
    S.children.forEach(o => { if (o.isInstancedMesh && o.geometry.type === "IcosahedronGeometry" && o.geometry.parameters.detail === 0 && o.material.flatShading) {
      o.geometry = rg; const c = o.material.color; o.material = rockM.clone(); o.material.color.set(0xffffff); n++; } });
    st.shore = n; }
  st.roads = roads; st.ms = Math.round(performance.now() - t0);
  window.__pbr = Object.assign(window.__pbr || {}, { real: st });
}
