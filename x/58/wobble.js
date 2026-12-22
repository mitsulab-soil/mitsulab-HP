/* wobble.js ── 完璧な直線をなくす（2026-12-01 本人「建物や石、道路などに完璧な直線を使わないで」）
   ・建物・石・塀・杭・板など（箱や円柱で組んだ形）の頂点を、位置で決まる小さな揺らぎ（1〜2.5 cm）で動かす。
     同じ位置の頂点は同じだけ動くので、面の継ぎ目は割れない。形ごとに一度だけ（共有の形も一度）。
   ・並べて置いた物（InstancedMesh：杭・石・瓦・板）は、一本ずつ傾き（±0.7°）・向き（±2°）・大きさ（±3%）を散らす。
   ・地形・水・草・碧・点群・線・文字の札は触らない。誇張しない。読み込みのあとで一度だけ動く（毎こまの負担なし）。
   ・確かめ用：?wob=0 で切る。 */
import * as THREE from "three";
const Q = window.__qw; const { S, TERR } = Q;
const OFF = /[?&]wob=0/.test(location.search);
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y, z) => {   /* なめらかな値の揺らぎ（-1〜1） */
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t, c = (i, j, k) => h3(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
};
const done = new WeakSet(), skipNames = /aoi|vrm|ferry|water|sea|grass|leaf|tag|label|scan|ring/i;
function skip(o) {
  if (o === TERR || o.isSkinnedMesh || o.isPoints || o.isLine || o.isSprite || !o.geometry || !o.geometry.attributes.position) return true;
  const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.isShaderMaterial || m.isMeshBasicMaterial || m.transparent || m.alphaTest > 0) return true;
  for (let p = o; p; p = p.parent) if (skipNames.test(p.name || "")) return true;
  return false;
}
/* 12-01：角だけの箱（頂点が少ない形）は、頂点を動かしても辺がまっすぐのまま＝三角形を 0.6 m 以下まで 4 つに割ってから揺らす（館の柱・壁・瓦の箱） */
function subdiv(o, sc) {
  let g = o.geometry; if (g.attributes.position.count > 120 || Array.isArray(o.material) || (g.groups && g.groups.length > 1)) return g;   /* 面ごとに材質の違う形は割らない */
  g = g.index ? g.toNonIndexed() : g.clone(); const names = Object.keys(g.attributes), A = names.map(n => g.attributes[n]);
  let tri = []; for (let i = 0; i < g.attributes.position.count; i += 3) tri.push([i, i + 1, i + 2].map(k => A.map(a => Array.from({ length: a.itemSize }, (_, c) => a.array[k * a.itemSize + c]))));
  const P = 0, mid = (u, v) => u.map((at, ai) => at.map((x, c) => (x + v[ai][c]) / 2)), len = (u, v) => Math.hypot((u[P][0] - v[P][0]) * sc.x, (u[P][1] - v[P][1]) * sc.y, (u[P][2] - v[P][2]) * sc.z);
  for (let lv = 0; lv < 4; lv++) { const out = []; let any = false; for (const [a, b, c] of tri) { if (Math.max(len(a, b), len(b, c), len(c, a)) < .6 || tri.length > 6000) { out.push([a, b, c]); continue; } any = true; const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]); } tri = out; if (!any) break; }
  const ng = new THREE.BufferGeometry(); A.forEach((a, ai) => { const arr = new Float32Array(tri.length * 3 * a.itemSize); let k = 0; for (const t of tri) for (const v of t) for (const x of v[ai]) arr[k++] = x; ng.setAttribute(names[ai], new THREE.BufferAttribute(arr, a.itemSize)); });
  return ng;
}
const v = new THREE.Vector3(), sc = new THREE.Vector3();
const SUB = new Map();
function bend(o) {
  if (SUB.has(o.geometry)) { o.geometry = SUB.get(o.geometry); return; }   /* 同じ形を使う物は、割って揺らした同じ形に差しかえる */
  const g = o.geometry; if (done.has(g)) return; const pa = g.attributes.position, n = pa.count; if (n > 40000) return;
  g.computeBoundingBox(); const bb = g.boundingBox; o.getWorldScale(sc); const span = Math.max((bb.max.x - bb.min.x) * sc.x, (bb.max.y - bb.min.y) * sc.y, (bb.max.z - bb.min.z) * sc.z);
  if (span < .25 || span > 60) return;   /* 小さすぎる物・地面のような大きな面は触らない */
  done.add(g);
  if (g.attributes.position.count <= 120) { const ng = subdiv(o, sc); if (ng !== g) { o.geometry = ng; SUB.set(g, ng); done.add(ng); return bendGeo(ng, sc, bb, span); } }
  return bendGeo(g, sc, bb, span);
}
function bendGeo(g, sc, bb, span) { const pa = g.attributes.position, n = pa.count; if (!g.attributes.normal) g.computeVertexNormals();
  const amp = Math.min(.05, .008 + span * .006), f = .9;   /* r52 建物の角が直線に見えたので 5 cm まで（古い木造の柱・軒のたわみ程度） */   /* 揺らぎの幅（m）。大きい物ほど少しだけ大きく、2.5 cm まで */
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pa, i); const x = v.x * sc.x, y = v.y * sc.y, z = v.z * sc.z;
    const dx = noise(x * f, y * f + 3.1, z * f) * amp, dy = noise(x * f + 7.7, y * f, z * f) * amp * .5, dz = noise(x * f, y * f + 11.3, z * f + 5.2) * amp;
    /* 上へ行くほど少し傾く（柱・壁のわずかな倒れ）：高さに比例する横ずれ */
    const lean = (y - bb.min.y * sc.y) * .004;
    pa.setXYZ(i, v.x + (dx + noise(.3, .7, x * .2 + z * .2) * lean) / sc.x, v.y + dy / sc.y, v.z + (dz + noise(z * .2, .1, x * .2) * lean) / sc.z);
  }
  pa.needsUpdate = true; g.computeBoundingSphere();
}
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), s0 = new THREE.Vector3();
function scatter(o) {
  if (done.has(o) || o.count > 6000 || o.geometry.attributes.position.count > 2000) return; done.add(o);
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, m4); m4.decompose(p0, q0, s0); const r = k => (h3(i * 1.7 + k, p0.x, p0.z) - .5) * 2;
    q.setFromEuler(e.set(r(1) * .012, r(2) * .035, r(3) * .012)); q0.multiply(q); s0.multiplyScalar(1 + r(4) * .03);
    m4.compose(p0, q0, s0); o.setMatrixAt(i, m4);
  }
  o.instanceMatrix.needsUpdate = true;
}
let busy = 0;
function run() {   /* 12-22 一度に全部動かすと 0.2 秒ほど止まり、押した見え方がおくれた＝8 ms ずつ区切る */
  if (OFF || busy) return; busy = 1; const L = []; S.traverse(o => { if (o.isMesh && !skip(o)) L.push(o); }); let i = 0, nb = 0, ni = 0;
  const step = () => { const t0 = performance.now(); while (i < L.length && performance.now() - t0 < 8) { const o = L[i++]; if (o.isInstancedMesh) { scatter(o); ni++; } else { bend(o); nb++; } }
    if (i < L.length) setTimeout(step, 0); else { busy = 0; window.__wobble = { meshes: nb, instanced: ni }; } };
  step();
}
/* 質感の差しかえ（pbr）と記録の地区の町ができたあとに一度、遅れて足された物のためにもう一度 */
setTimeout(run, 3500); setTimeout(run, 9000);
