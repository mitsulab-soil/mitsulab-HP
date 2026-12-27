/* 胡蝶島の森と草木（2026-11-30）── Qualia/sight（x/02）の森と同じ作り方で、胡蝶島（左の島）を描く。
   ・木＝幹は先細りの管（枝分かれ）＋樹皮の写真（CC0・x/02/tex）。樹冠は葉の写真の板（葉の房）を枝先に散らし、
     法線を樹冠の中心から外へ向ける（x/02/zen.js の crownHook と同じ考え）＝下から見ても黒い板にならない。
   ・置き方＝最小距離つきの乱数（ポアソン円板）。森は密に、ほかは疎らに。家・館・浜・道・川はあける。
   ・草＝細い葉の板を InstancedMesh で（x/02/nature.js の makeGrass と同じ形）。低木＝葉の房の小さな株。石＝x/02 の rockGeo＋岩の写真。
   ・地面＝森の土・浜の砂・岩の写真（CC0）を、世界の座標で貼る（色は島の色のまま、きめと凹凸だけ）。
   ・軽さ＝最初のこまのあと、40 ms ずつ区切って組む。遠くから見るとき（地図）は草を描かない。
   木の高さは実物の若い雑木（7〜13 m）。島は描き起こした模式。 */
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { rockGeo } from "/x/02/nature.js?v=20261105s";
import * as TOWN from "./town.js?v=27";
import * as GROUND from "./ground.js?v=20261222a";

const TAU = Math.PI * 2, V3 = THREE.Vector3, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R0 = rng(20261130); let RN = 0; const R = () => (RN++, R0()), rr = (a, b) => a + (b - a) * R(), Radv = n => { for (let i = 0; i < n; i++) R0(); RN += n; };
/* 12-10 島を保存しておいて読むだけに：木の置き場所・幹の形・葉の札（乱数の結果）を _dev/bake.py で yume/bake_pc.bin・bake_sp.bin に書き出し、開いたら読む。島が変わると印（sig）が合わず、その場で組む */
const BAKE_V = 7;
function bakeFetch(MOB, Z2) { if (/[?&](bake|nobake)=1/.test(location.search)) return null; return fetch(new URL((Z2 ? "bake_" : "bake1_") + (MOB ? "sp" : "pc") + ".gz?v=" + BAKE_V, import.meta.url)).then(r => r.ok && window.DecompressionStream ? new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : null).then(b => { if (!b) return null; const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); return { h, b: b.slice(4 + n) }; }).catch(() => null); }
function bakeSig(Q, HN, TP, RN) { let s = 0; for (let x = -220; x <= 20; x += 24) for (let z = -170; z <= 150; z += 32) s += HN(x, z) * (1 + (x * 7 + z) % 5); const cr = window.__CRAG ? window.__CRAG(-90, 20) + window.__CRAG(-130, -40) : 0;
  return [BAKE_V, RN, TP.trees.length, TP.lots.length, (window.__ROADS || []).length, (window.__OPEN || []).length, s.toFixed(3), cr.toFixed(3), Q.MOB ? 1 : 0].join("|"); }
function bakeArr(BK, d) { const C = { f: Float32Array, u: Uint32Array, s: Uint16Array, i: Int16Array, I: Int32Array }[d[0]]; return new C(BK.b, d[1], d[2]); }
function bakeWood(BK, forest, bark, CO) { for (const c of BK.h.co) CO.push(c);
  for (const [k, q, pq, uq, ix] of BK.h.wood) { const g = new THREE.BufferGeometry(), pi = bakeArr(BK, pq), ui = bakeArr(BK, uq), n = pi.length / 3, P = new Float32Array(n * 3), UV = new Float32Array(n * 2);
    for (let i = 0; i < n * 3; i++) { const c = i % 3; P[i] = q[c] + (pi[i] + 32768) * q[3 + c]; } for (let i = 0; i < n * 2; i++) UV[i] = ui[i] / 512;
    const di = bakeArr(BK, ix), I = new Uint32Array(di.length); let a = 0; for (let i = 0; i < di.length; i++) { a += di[i]; I[i] = a; }
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(UV, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, bark[k]); m.castShadow = true; m.receiveShadow = true; forest.add(m); } }
/* 12-15 本人「空に葉の切れ端が浮いて見える」：房から離れた一枚の葉の札（地面から 1.5 m より上で、半径 2.5 m に同じ種の札が 2 枚以下）を見つける。枝先から外れて宙に浮いて見えるので描かない */
function loneMask(n, P, hn) { const G = new Map(), key = (a, b, c) => ((a + 2048) * 4096 + b + 2048) * 4096 + c + 2048 /* 12-21 字をつなげず数で引く（同じ結果で速く） */, cl = i => [Math.floor(P[i * 3] / 2), Math.floor(P[i * 3 + 1] / 2), Math.floor(P[i * 3 + 2] / 2)], L = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const k = key(...cl(i)); let g = G.get(k); if (!g) G.set(k, g = []); g.push(i); }
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y - hn(x, z) <= 1.5) continue; const [gx, gy, gz] = cl(i); let m = 0;
    out: for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const g = G.get(key(gx + a, gy + b, gz + c)); if (g) for (const j of g) if (j !== i && (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2 < 6.25 && ++m > 2) break out; }
    if (m <= 2) L[i] = 1; }
  return L; }
function bakeCards(BK, k, geo, mat, shadow, forest, hn) { const [n, pd, sd, bd, cd, td] = BK.h.cardd[k], im = new THREE.InstancedMesh(geo, mat, n), M = im.instanceMatrix.array, p = bakeArr(BK, pd), sc = bakeArr(BK, sd), b = bakeArr(BK, bd), c = bakeArr(BK, cd), C = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const o = i * 16, s = sc[i]; for (let j = 0; j < 3; j++) { M[o + j] = b[i * 9 + j] / 32767 * s; M[o + 4 + j] = b[i * 9 + 3 + j] / 32767 * s; M[o + 8 + j] = b[i * 9 + 6 + j] / 32767 * s; M[o + 12 + j] = p[i * 3 + j]; } M[o + 15] = 1; }
  if (hn) { const L = loneMask(n, p, hn); for (let i = 0; i < n; i++) if (L[i]) for (let j = 0; j < 11; j++) M[i * 16 + j] = 0; }
  for (let i = 0; i < n * 3; i++) C[i] = c[i] / 16384;
  im.instanceColor = new THREE.InstancedBufferAttribute(C, 3); geo.setAttribute("aCtr", new THREE.InstancedBufferAttribute(new Float32Array(bakeArr(BK, td)), 3));
  im.raycast = () => {}; im.castShadow = shadow; im.receiveShadow = false; im.computeBoundingSphere(); forest.add(im); return im; }
function bakeMake(h, WM, CM) { const bufs = []; let off = 0; const put = a => { const t = a instanceof Uint32Array ? "u" : a instanceof Uint16Array ? "s" : a instanceof Int16Array ? "i" : a instanceof Int32Array ? "I" : "f"; const ab = new Uint8Array(a.buffer, a.byteOffset, a.byteLength).slice(); bufs.push(ab); const d = [t, off, a.length]; off += ab.byteLength; off += (4 - off % 4) % 4; if (ab.byteLength % 4) bufs.push(new Uint8Array((4 - ab.byteLength % 4) % 4)); return d; };
  h.wood = WM.map(([k, m]) => { const g = m.geometry.index ? m.geometry : null, P = m.geometry.attributes.position.array, U = m.geometry.attributes.uv.array, n = P.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n * 3; i++) { const c = i % 3; lo[c] = Math.min(lo[c], P[i]); hi[c] = Math.max(hi[c], P[i]); } const st = [0, 1, 2].map(c => (hi[c] - lo[c]) / 65535 || 1), q = [...lo, ...st];
    const pi = new Int16Array(n * 3); for (let i = 0; i < n * 3; i++) { const c = i % 3; pi[i] = Math.round((P[i] - lo[c]) / st[c]) - 32768; } const ui = new Int16Array(n * 2); for (let i = 0; i < n * 2; i++) ui[i] = Math.max(-32768, Math.min(32767, Math.round(U[i] * 512)));
    const I = m.geometry.index.array, di = new Int32Array(I.length); let a = 0; for (let i = 0; i < I.length; i++) { di[i] = I[i] - a; a = I[i]; }
    return [k, q, put(pi), put(ui), put(di)]; });
  h.cards = {}; h.cardd = {}; for (const [k, im] of CM) { const n = im.count, M = im.instanceMatrix.array, IC = im.instanceColor.array, p = new Float32Array(n * 3), sc = new Float32Array(n), b = new Int16Array(n * 9), c = new Uint16Array(n * 3);
    for (let i = 0; i < n; i++) { const o = i * 16, s = Math.hypot(M[o], M[o + 1], M[o + 2]); sc[i] = s; for (let j = 0; j < 3; j++) { b[i * 9 + j] = Math.round(M[o + j] / s * 32767); b[i * 9 + 3 + j] = Math.round(M[o + 4 + j] / s * 32767); b[i * 9 + 6 + j] = Math.round(M[o + 8 + j] / s * 32767); p[i * 3 + j] = M[o + 12 + j]; } for (let j = 0; j < 3; j++) c[i * 3 + j] = Math.min(65535, Math.round(IC[i * 3 + j] * 16384)); }
    h.cards[k] = n; h.cardd[k] = [n, put(p), put(sc), put(b), put(c), put(im.geometry.attributes.aCtr.array)]; }
  return { h, bufs }; }
window.__bakeB64 = async () => { const o = window.__bakeOut; if (!o) return null; const hd = new TextEncoder().encode(JSON.stringify(o.h)), n4 = new Uint8Array(4); new DataView(n4.buffer).setUint32(0, hd.length, true);
  const bl = new Blob([n4, hd, ...o.bufs]), u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(bl); }); return u.slice(u.indexOf(",") + 1); };

const L = new THREE.TextureLoader();
const tex = (url, srgb = true, rep = 1, ready347) => { const t = L.load(url, ready347); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const T02 = "/x/02/tex/", T58 = new URL("../tex/", import.meta.url).href;

/* x/02/forest.js の taperTube と同じ：先細りの管（樹皮の縦の筋が幹にそう UV） */
function taperTube(pts, r0, r1, radial, seg) {
  const c = new THREE.CatmullRomCurve3(pts); c.arcLengthDivisions = seg * 6;
  const g = new THREE.TubeGeometry(c, seg, 1, radial, false), p = g.attributes.position, uv = g.attributes.uv, q = new V3(), v = new V3();
  const Ln = c.getLength(), circ = TAU * (r0 + r1) / 2, PT = new Map();
  for (let i = 0; i < p.count; i++) { const t = uv.getX(i); let qq = PT.get(t); if (!qq) { qq = c.getPointAt(t, new V3()); PT.set(t, qq); } q.copy(qq); v.set(p.getX(i), p.getY(i), p.getZ(i)).sub(q).multiplyScalar(lerp(r0, r1, t)); p.setXYZ(i, q.x + v.x, q.y + v.y, q.z + v.z); uv.setXY(i, uv.getY(i), t * Ln / Math.max(circ, .05) * .5); }
  g.computeVertexNormals(); g.deleteAttribute("uv1"); return g;
}

/* 葉の板の材質：樹冠の中心から外への法線を混ぜる（x/02/zen.js crownHook）＋そよぐ風 */
const U = { uT: { value: 0 } };
function leafMat(map, tint = 0xffffff) {
  const m = new THREE.MeshStandardMaterial({ color: tint, map, alphaTest: .45, side: THREE.DoubleSide, roughness: .78, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = U.uT;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aCtr; varying vec3 vCtr; varying vec3 vWP; uniform float uT;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCtr = aCtr; { float w = sin(uT*1.3 + aCtr.x*.7 + aCtr.z*.5)*.5 + sin(uT*2.9 + aCtr.z)*.25; transformed.x += w * .045 * position.y; transformed.z += w * .03 * position.y; }")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCtr; varying vec3 vWP;")
      .replace("#include <alphatest_fragment>", `#ifdef USE_MAP
{ /* r76 本人「葉が四角い板に見える」：板の縁に向かって葉を間引き、縁をゆらがせて四角い輪郭を崩す */ vec2 q_ = vMapUv - .5; float n_ = sin(vMapUv.x * 23. + vMapUv.y * 7.) * .5 + sin(vMapUv.y * 31. - vMapUv.x * 13.) * .5;
  diffuseColor.a *= 1. - smoothstep(.26, .47, mix(max(abs(q_.x), abs(q_.y)), length(q_) * .8, .55) + n_ * .09); }
#endif
#include <alphatest_fragment>
{ /* 12-10 葉が同じ明るさの板の塊に見えた＝樹冠の内側ほど暗く（自分の影）、上の外側は明るく、房ごとに色をずらす */ vec3 dv_ = vWP - vCtr; float dd_ = length(dv_); float ao_ = mix(.42, 1., smoothstep(.6, 2.6, dd_)) * mix(.82, 1.08, smoothstep(-1.2, 1.6, dv_.y));
  vec3 cl_ = floor(vWP * .9); float hh_ = fract(sin(dot(cl_, vec3(12.99, 78.23, 37.72))) * 43758.5); diffuseColor.rgb *= ao_ * vec3(.9 + hh_ * .2, .94 + hh_ * .1, .86 + (1. - hh_) * .22); }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec3 cn_ = normalize((viewMatrix * vec4(normalize(vWP - vCtr + vec3(0.0, .25, 0.0)), 0.0)).xyz); normal = normalize(mix(normal, cn_, .72)); }`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
{ /* 葉を透かす光（逆光で葉の裏が明るむ＝透過の項） */ vec3 L_ = normalize((viewMatrix * vec4(-.55, .66, .42, 0.)).xyz); vec3 V_ = normalize(vViewPosition);
  float bk_ = pow(clamp(dot(-V_, L_), 0., 1.), 3.) * .9 + clamp(-dot(normal, L_) * .5 + .5, 0., 1.) * .18;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., 1.05, .6) * bk_ * .55; }`);
  };
  return m;
}

window.__yume = window.__yume || { keepClear: TOWN.KEEP, colliders: [], collidersReady: false };
export async function buildYume(Q) {
  const { S, HN, SEA, MOB, cam, TERR } = Q;
  const PLANP = TOWN.planFetch(Q.Z2), BAKEP = bakeFetch(MOB, !!Q.Z2);   /* 12-21 直接ひらいた島（?z2 なし）は印が合わず、毎回その場で組み直していた（約 1 秒）＝専用の保存版を読む */
  /* 着く場所（森）とその後ろのカメラの所には木を立てない＝手前の幹が画面をふさがない（2026-11-30） */
  const SPC = Q.Z2 ? [...Object.values(Q.Z2.SPAWN).flatMap(p => [[p.x, p.z, 3], [p.x + Math.sin(p.yaw) * 3, p.z + Math.cos(p.yaw) * 3, 3], ...[4, 8, 12].map(d => [p.x - Math.sin(p.yaw) * d, p.z - Math.cos(p.yaw) * d, 3.5])]) /* 12-07 降りる所の前 12 m と後ろのカメラの所は木を立てない */, ...["museum", "yose", "lab", "town", "tower", "lh", "port"].map(k => [...Q.Z2.P[k], 7])] : [[9, 4, 7], [-10, 31.5, 2.5], [-30, 2, 3], [-2, 8, 3], [17, -.5, 3], [-32, -5, 2.5], [-30, -1, 2.5], [-35.5, 2.5, 2.5], [-13, 11, 2.5], [-4.2, 12.6, 2.5], [-1, -1, 2.5], [-0.6, -16.4, 2], [0.6, -15.8, 2], [1.2, -17.6, 2], [-8, 31, 3.2], [-8, 35, 3.6], [-2, -13, 6], [2, -17, 4], [7, -15.5, 5.2], [-7.5, -15.5, 4.8], [-.5, -11, 5.5]], ok = (x, z, k) => Q.ok(x, z, k) && (k !== "tree" || SPC.every(([a, b, r]) => Math.hypot(x - a, z - b) > r));
  const forest = new THREE.Group(); forest.name = "yume"; S.add(forest);
  const t0 = performance.now(); let tS = t0;
  const SB = /[?&]sb=(\d+)/.exec(location.search); const BUD = SB ? +SB[1] : (MOB ? 10 : 12); let nW = 0, wT = 0; const PH = {}; let pT = performance.now(); const mk = n => { const t = performance.now(); PH[n] = Math.round(t - pT); pT = t; }; window.__ysl = () => ({ nW, wT, PH });
  const slice = async () => { if (performance.now() - tS > (window.__yume && window.__yume.visible && !window.__FLOAT ? BUD : 40)) { /* 見えるまでは霞の下なので、こまを譲る回数を減らして早く組む */ const w0 = performance.now(); nW++; await (window.__hid && window.__hid() ? new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }) : new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)))); wT += performance.now() - w0; tS = performance.now(); } };
  const K = MOB ? .55 : 1.4;   /* 12-10 樹冠がまばらな葉の札に見えた＝葉の札を増やし、房を枝先に寄せて塊にする */
  const m4 = new THREE.Matrix4(), col = new THREE.Color(), quat = new THREE.Quaternion(), eul = new THREE.Euler();

  /* ---- 材質（CC0 の写真。x/02/tex と x/58/tex） */
  let pending347=null;
  const ready347=()=>pending347?.();
  const spray = tex(T02 + "leaf_spray.webp",true,1,ready347), spray2 = tex(T02 + "leaf_spray2.webp",true,1,ready347), cluster = tex(T02 + "leaf_cluster.webp");
  for (const t of [spray, spray2, cluster]) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const bark = {
    keyaki: new THREE.MeshStandardMaterial({ color: 0xbcc0c4, map: tex(T02 + "bark_zelkova.webp"), normalMap: tex(T02 + "bark_zelkova_n.webp", false), normalScale: new THREE.Vector2(1.5, 1.5), roughnessMap: tex(T02 + "bark_zelkova_orm.webp", false), roughness: 1 }),
    konara: new THREE.MeshStandardMaterial({ color: 0xa4a8ac, map: tex(T02 + "bark_camphor.webp"), normalMap: tex(T02 + "bark_camphor_n.webp", false), normalScale: new THREE.Vector2(1.6, 1.6), roughnessMap: tex(T02 + "bark_camphor_orm.webp", false), roughness: 1 }),
  };
  const SP = {
    konara: { bark: "konara", leaf: leafMat(spray2), card: 1.05, trunkH: [3.2, 4.6], r: [.16, .27], limbs: [3, 4], spread: .85, len: [2.6, 3.8], fork: 2, sub: .7, up: .18, decay: .62, wig: .45, cards: 230, cluster: 1.55, tint: [.82, .9, .72] },
    keyaki: { bark: "keyaki", leaf: leafMat(spray), card: .9, trunkH: [2.2, 3.2], r: [.2, .32], limbs: [5, 6], spread: .42, len: [3.4, 4.8], fork: 2, sub: .5, up: .32, decay: .6, wig: .25, cards: 250, cluster: 1.45, tint: [.86, .93, .78] },
  };
  await slice();

  /* ---- 木の置き場所（ポアソン円板）。森の中は密に、島のほかは疎らに */
  const placed = [], cell = new Map(), CS = 4;
  const farEnough = (x, z, d) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const p of cell.get((Math.floor(x / CS) + i) + "," + (Math.floor(z / CS) + j)) || []) if (Math.hypot(p[0] - x, p[1] - z) < d) return false; return true; };
  const put = (x, z) => { placed.push([x, z]); const k = Math.floor(x / CS) + "," + Math.floor(z / CS); (cell.get(k) || cell.set(k, []).get(k)).push([x, z]); };
  const inForest = Q.Z2 ? Q.Z2.inForest : (x, z) => Math.hypot((x + 48) / 1.2, z + 3) < 13 || Math.hypot((x + 150) / 1.3, (z - 50) / 1.6) < 26 + (Math.sin(x * .11) + Math.sin(z * .13)) * 4 + Math.sin(x * .37 + z * .29) * 3 + ((Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1 + 1) % 1 * 12;/* 12-02 本人：森のゾーン（南西の広げた陸にまとまった樹林） */   /* 12-02 本人「森が大きすぎ」：森を小さく */
  const cop = (x, z) => Math.sin(x * .093 + Math.sin(z * .061) * 2.1) + Math.sin(z * .081 + Math.cos(x * .057) * 1.7) * .9 + Math.sin((x + z) * .17) * .35;   /* 森の外は木立をまばらに（草地・丘・山肌を見せる） */
  /* 2026-11-30 夜：sight（x/02/forest.js）の森の込み具合に近づける＝森の中は約 2.6 m（スマホ 3.3 m）おき。奥は霞に消える */
  const TP = TOWN.plan(Q, await PLANP), CO = []; { const W0 = (x, z) => x < Q.sepX(z) + Q.DX / 2; TP.lots = TP.lots.filter(l => W0(l.x, l.z)); TP.trees = TP.trees.filter(([x, z]) => W0(x, z)); }   /* r38 本人：島は胡蝶島一つ（東の家並み・街路樹は作らない） */
  window.__yume.colliders = CO; /* 2026-11-30：組みながら当たりを足す（スマホで組み上がる前に数えると 42 しかなかった） */
  const inLot = (x, z, pad) => TP.lots.some(l => Math.abs(l.x - x) < l.hx + pad && Math.abs(l.z - z) < l.hz + pad);
  /* 記録の地区の草と低木：家・記録の装置の場所（keepClear）・目印をよけ、浜より上だけ */
  const rok = (x, z, pad) => false && x > Q.sepX(z) + Q.DX / 2 + 1 && HN(x, z) > SEA + 1 && !inLot(x, z, pad) && TOWN.keepD(x, z) > pad && TOWN.landD(x, z) > pad * .5 && TOWN.RR(x - Q.DX, z) < .5;
  /* ---- 町と館（胡蝶島）・家並み（記録の地区）を、木より先に組む。できたらすぐ古い箱の家と館を隠す（2026-11-30 夕：箱の家が残って見えた） */
  mk('mat');
  const tT = performance.now(), TB = await TOWN.build(Q, { tex, T02, T58, slice, group: forest }, TP), townMs = performance.now() - tT; mk('town'); dispatchEvent(new Event('yume-town')); try { (await import('./museum.js')).buildMuseum(Q.museum, forest, MOB); } catch (e) { console.warn('museum', e); }
  for (const o of window.__OLDH || []) o.visible = false;
  for (const c of TB.colliders) CO.push(c); window.__yume.bld = TB.colliders.slice();   /* r38：建物の当たり（印を 6 m 離すのに使う） */
  /* r38 本人：立ち入れない所（道・町・施設のまわりの外）も、前の森と同じ木で森にする。歩ける所（walk.js の REACH と同じ円）は前のまま */
  const RCH = [[-48, -3, 13], [-9, 6, 25], [2, 12, 7], [-4, -19, 12], [-6, 31, 9], [9, 4, 8], [-75, 14, 11], [-62, -2, 2.6], [-107, -3, 9], [-86, -28, 9], [-58, 50, 9], [-50, 66, 7], [-64, 35, 7], [-55, 57, 8]], OPEN = window.__OPEN || [], open_ = (x, z) => OPEN.some(([a, b, r]) => Math.hypot(x - a, z - b) < r), wild = (x, z) => !RCH.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 2) && (window.__ROADS || []).every(rd => rd.every(p => Math.hypot(p[0] - x, p[1] - z) > 6));
  const WLK = new Map(); let BK = BAKEP ? await BAKEP : null; const SIG = bakeSig(Q, HN, TP, RN); if (BK && BK.h.sig !== SIG) { console.warn('bake: 島が変わった＝その場で組む', BK.h.sig, SIG); BK = null; } window.__bakeUsed = !!BK; const RA0 = RN;
  if (BK) { for (const p of BK.h.placed) put(p[0], p[1]); for (const [x, z, v] of BK.h.wlk) WLK.set(x + "," + z, v); Radv(BK.h.rnA); } else {
  for (let i = 0; i < (MOB ? 12000 : 120000); i++) {
    const fo = R() < .4, f2 = !fo && R() < .35, x = fo ? -48 + rr(-17, 17) : f2 ? -150 + rr(-45, 45) : rr(-225, 18), z = fo ? -3 + rr(-14, 14) : f2 ? 50 + rr(-60, 60) : rr(-175, 150);
    if (!ok(x, z, "tree") || inLot(x, z, 2) || open_(x, z) || (window.__CRAG && window.__CRAG(x, z) > 2.2) || (Q.LK && (Q.LK(x, z) < 2.1 || Q.LK(x, z, [-71, 3, 3.8, 2.7, .9]) < 1.8))) continue;   /* 湖と池の岸は開けて見通す */ const f = inForest(x, z), wd = !f && wild(x, z); { const sl = x < -60 && z < 10 && HN(x, z) > 6.5; if (!f && (cop(x, z) < (sl ? .05 : .55) || HN(x, z) > 19 || (HN(x, z) > 14 && R() < .55))) continue; }   /* 12-02 山すそと中腹は木の帯、頂は岩肌 */ if (!f && !wd && R() > .35) continue; if (!f && (x < -46 || Math.abs(z) > 48) && R() < .62) continue;   /* 12-02 r47 広げた陸は木立を間引き、丘・草地・岩場の地面を上から見せる */
    if (!farEnough(x, z, f ? (MOB ? 2.35 : 1.75) : wd ? (MOB ? 3.4 : 2.4) : 6)) continue; put(x, z);
  }

  /* 12-07 本人「草むらが自然に見えない」：遠景の島の写真にならい、斜面・谷・尾根を木立で覆う（一様な草地をやめる）。
     谷と急な斜面は林、尾根と頂はまばらで低い木、なだらかな所だけ草地が残る。境目はゆらぐ。歩ける所・道・建物・湖岸は前のまま。遠くの木（LOD）で描く */
  /* (WLK は上で宣言) */
  { const sl = (x, z) => Math.hypot(HN(x + 1.5, z) - HN(x - 1.5, z), HN(x, z + 1.5) - HN(x, z - 1.5)) / 3, lap = (x, z) => (HN(x + 5, z) + HN(x - 5, z) + HN(x, z + 5) + HN(x, z - 5)) / 4 - HN(x, z),
      fn = (x, z) => Math.sin(x * .41 + Math.sin(z * .37) * 1.6) * .5 + Math.sin(z * .47 - x * .23) * .5;
    let n = 0; const cap = MOB ? 700 : 2000;
    for (let i = 0; i < (MOB ? 130000 : 260000) && n < cap; i++) { if (i % 3000 === 2999) await slice();
      const x = rr(-225, 18), z = rr(-175, 150);
      if (!Q.ok(x, z, "bush") || (Q.RM2 && Q.RM2(x, z) * HN(x, z) > 22 && fn(x * 1.7, z * 1.7) < -.15) || inLot(x, z, 3) || open_(x, z) || !wild(x, z) || (window.__CRAG && window.__CRAG(x, z) > 1.2) || (Q.LK && (Q.LK(x, z) < 1.3 || Q.LK(x, z, [-71, 3, 3.8, 2.7, .9]) < 1.5))) continue;
      const y = HN(x, z), g = sl(x, z), v = Math.max(-1, Math.min(1, lap(x, z) * .6));
      if (y < SEA + 1.6) continue;
      const w = .42 * cop(x, z) / 2.25 + .9 * Math.min(g, .9) + .35 * v + .22 * fn(x, z) - (y > 20 ? .15 : 0);
      if (w < .12) continue;
      if (!farEnough(x, z, w > .5 ? (MOB ? 2.8 : 2.2) : (MOB ? 3.8 : 3.1))) continue;
      put(x, z); n++;
      WLK.set(x + "," + z, Math.max(.45, Math.min(1.35, (.88 + .3 * v + .12 * fn(x * 2, z * 2)) * (y > 15 ? .72 : 1) * rr(.7, 1.25))));
    } }
  }  const RNA = RN - RA0; mk('place');
  /* r38：葉の写真を待つあいだは、軽い樹冠（緑の丸い形）を先に出す＝枯れ枝や空き地に見えない */
  /* 12-10：仮の形を丸い球でなく、幹と枝分かれした葉群の樹形に（地面から立つ・軽い） */
  { const N = Math.min(placed.length, MOB ? 170 : 360), col = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
    const parts = [col(new THREE.CylinderGeometry(.07, .13, 1.0, 5).translate(0, .5, 0), 0x4a3a2c)];
    for (const [bx, bz, a] of [[.6, 0, .9], [-.5, .35, -.8], [-.1, -.55, .7]]) { const b = new THREE.CylinderGeometry(.03, .05, .55, 4); b.rotateZ(-a); b.rotateY(Math.atan2(bz, bx)); b.translate(bx * .4, .78, bz * .4); parts.push(col(b, 0x4a3a2c)); }
    for (const [lx, ly, lz, r, c] of [[0, 1.25, 0, .5, 0x56763f], [.55, .98, .1, .36, 0x5f7f4a], [-.45, 1.0, .35, .34, 0x4f6e3a], [-.1, .95, -.5, .33, 0x5a7a44], [.15, 1.55, .1, .3, 0x64844d]]) { const g = new THREE.IcosahedronGeometry(r, 1); col(g,c);
      const P=g.attributes.position,C=g.attributes.color,N=g.attributes.normal;
      for(let k=0;k<P.count;k++){
        const x=P.getX(k)/r,y=P.getY(k)/r,z=P.getZ(k)/r;
        const a=Math.sin(6*x+3*z+lx*17)*Math.cos(5*y-7*z+ly*8),b=Math.sin(14*z-8*x+6*y+lz*21);
        const f=r*(1+.13*a+.072*b);
        P.setXYZ(k,lx+1.16*x*f+.1*y*r,ly+.79*y*f+.13*a*r,lz+1.1*z*f);
        const brightness=.83+.3*y+.11*a+.07*b+.07*x;
        C.setXYZ(k,C.getX(k)*brightness,C.getY(k)*brightness,C.getZ(k)*brightness);
        const inv=1/Math.hypot(x,y*1.4+.16,z);
        N.setXYZ(k,x*inv,(y*1.4+.16)*inv,z*inv);
      }
      parts.push(g); }
    const g = mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p)), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), im = new THREE.InstancedMesh(g, m, N), o = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const [x, z] = placed[Math.floor(i * placed.length / N)]; const sc = 2.9 + R() * 1.3; o.position.set(x, HN(x, z) - .1, z); o.scale.set(sc * (.9 + R() * .2), sc, sc * (.9 + R() * .2)); o.rotation.y = R() * 6.28; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.name = "yume-lite"; S.add(im); window.__yumeLite = im; }
  /* 12-10：歩く画面の地面（約 2 MB）を、仮の木を出した直後から読み始める＝地図から入ったとき地面が遅れない */
  if(!window.__FLOAT&&!navigator.connection?.saveData){
    GROUND.prefetchTerr(T58).catch(()=>{});
  }else setTimeout(()=>GROUND.prefetchTerr(T58).catch(()=>{}),MOB?900:500);
  /* 12-21 地面の塗り分けと材質は、木を組むより先に始め、木を組むあいだに裏で組み立てる（前は木のあとに約 1.5 秒待っていた） */
  let terrP = null, GMe = null;
  try { GMe = await GROUND.makeMask(Q, placed.map(([x, z]) => [x, z, 1]).concat(TP.trees.map(([x, z]) => [x, z, .8])), TP.lots); window.__yume.gm = GMe; mk('mask'); terrP = GROUND.applyTerrain(Q, GMe, T58).catch(e => console.error(e)); } catch (e) { console.error(e); }
  /* ---- 木を組む */
  const wood = { keyaki: [], konara: [] }, cards = { keyaki: [], konara: [] };
  const near = (x, z) => inForest(x, z);
  function limb(from, dir, len, r0, depth, sp, acc, det) {
    const pts = [from.clone()]; let p = from.clone(); const d = dir.clone(), n = det ? 4 : 3;
    for (let i = 1; i <= n; i++) { d.add(new V3((R() - .5) * sp.wig, .04, (R() - .5) * sp.wig)).normalize(); p = p.clone().addScaledVector(d, len / n); pts.push(p); }
    const r1 = r0 * .55; acc.geos.push(taperTube(pts, r0, r1, det ? 6 : 4, det ? 5 : 3));
    if (depth > 0) { acc.mids.push(p.clone()); for (let j = 0; j < sp.fork; j++) { const a = j / sp.fork * TAU + R() * 2.2; limb(pts[n - (j % 2)], new V3(d.x + Math.cos(a) * sp.sub, d.y + sp.up, d.z + Math.sin(a) * sp.sub).normalize(), len * sp.decay, r1, depth - 1, sp, acc, det); } }
    else acc.tips.push(p);
  }
  function tree(kind, x, z, scale, girth = 1) {
    const sp = SP[kind], det = !MOB || near(x, z), y0 = HN(x, z) - .15, base = new V3(x, y0, z), acc = { geos: [], tips: [], mids: [] };
    const tone = toneAt(x, z, [rr(.8, 1.16), rr(.86, 1.12), rr(.74, 1.16)]);   /* 12-08 写実：木ごとの葉の色の差を少し広げる（一様な緑の塊に見えた） */
    const tH = rr(...sp.trunkH) * scale, r0 = rr(...sp.r) * scale * girth; CO.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: +(r0 * 1.0 + .04).toFixed(2) }); const
      lean = new V3(rr(-.19, .19), 1, rr(-.19, .19)).normalize(), top = base.clone().addScaledVector(lean, tH), bw = r0 * rr(.4, 1.4);   /* 2026-11-30 傾きと曲がりを一本ずつ変える */
    acc.geos.push(taperTube([base.clone().setY(y0 - .3), base.clone().lerp(top, .33).add(new V3(rr(-1, 1) * bw, 0, rr(-1, 1) * bw)), base.clone().lerp(top, .68).add(new V3(rr(-1, 1) * bw, 0, rr(-1, 1) * bw)), top], r0 * rr(1.15, 1.4), r0 * rr(.62, .8), det ? 9 : 6, det ? 6 : 3));
    /* 根張り（幹の根もとから 4〜6 本、外へ下へ）・こぶ・下枝（2026-11-30 夜） */
    if (scale > .45) { const nr = det ? Math.round(rr(4, 6)) : 3, ra = R() * TAU; for (let k = 0; k < nr; k++) { const a = ra + k / nr * TAU + rr(-.3, .3), d = r0 * rr(2.2, 3.4), dx = Math.cos(a), dz = Math.sin(a);
      acc.geos.push(taperTube([new V3(x + dx * r0 * .4, y0 + r0 * rr(1.4, 2.2), z + dz * r0 * .4), new V3(x + dx * r0 * 1.2, y0 + r0 * .45, z + dz * r0 * 1.2), new V3(x + dx * d, HN(x + dx * d, z + dz * d) - .12, z + dz * d)], r0 * .42, r0 * .1, det ? 5 : 3, 2)); }
      if (det && R() < .35) for (let k = 0, nb = R() < .4 ? 2 : 1; k < nb; k++) { const t = rr(.15, .7), a = R() * TAU, s2 = r0 * rr(.2, .34), b = new THREE.SphereGeometry(1, 7, 5); b.scale(s2, s2 * rr(1, 1.5), s2 * .8);
        const c = base.clone().lerp(top, t), p = new V3(Math.cos(a), 0, Math.sin(a)); b.translate(c.x + p.x * r0 * .72 * (1 - t * .3), c.y, c.z + p.z * r0 * .72 * (1 - t * .3)); { const u = b.attributes.uv; for (let q = 0; q < u.count; q++) u.setXY(q, u.getX(q) * 1.5, u.getY(q) * .8); } acc.geos.push(b); }
      if (R() < .45) { const a = R() * TAU, st = base.clone().lerp(top, rr(.45, .75)); limb(st, new V3(Math.cos(a), rr(.15, .45), Math.sin(a)).normalize(), rr(1.2, 2.2) * scale, r0 * .3, 0, sp, acc, det); } }
    const nL = Math.round(rr(...sp.limbs)), a0 = R() * TAU;
    for (let k = 0; k < nL; k++) { const a = a0 + k / nL * TAU + rr(-.3, .3); limb(base.clone().lerp(top, rr(.72, 1)), new V3(Math.cos(a) * sp.spread, 1, Math.sin(a) * sp.spread).normalize(), rr(...sp.len) * scale, r0 * .62, 1, sp, acc, det); }
    const ctr = acc.tips.reduce((s, t) => s.add(t), new V3()).multiplyScalar(1 / acc.tips.length); ctr.y -= .8;
    const n = Math.round(sp.cards * K * Math.max(scale, .3) * (det ? 1 : .85) * rr(.7, 1.25)), ymin = Math.min(...acc.tips.map(t => t.y)), ymax = Math.max(...acc.tips.map(t => t.y));
    const anchors = [...acc.tips, ...acc.tips, ...acc.mids];
    for (let i = 0; i < n; i++) { const t = anchors[i % anchors.length], rd = sp.cluster * scale * (det ? 1 : .9) * (.15 + Math.pow(R(), 1.1) * .6);
      const pos = t.clone().add(new V3(R() - .5, (R() - .5) * .9, R() - .5).normalize().multiplyScalar(rd)), o = pos.clone().sub(ctr).normalize();
      cards[kind].push([pos, o, ctr.clone(), scale * (det ? 1 : 1.15) * (.8 + R() * .4), clamp((pos.y - ymin) / Math.max(1, ymax - ymin), 0, 1), tone]); }
    for (const g of acc.geos) wood[kind].push(g);
  }
  const BKW = BK && BK.h.wood ? BK : null; /* 置き場所だけの版（軽い）と、木の形まで入れた版（重い）。いまは置き場所だけ */ let yc = 0; const RB0 = RN, CO0 = CO.length;
  /* 若木（林のすき間・林縁に 1.5〜4 m）＝個体の大きさをばらす */
  if (!BKW) { const sap = []; for (let i = 0; i < (MOB ? 900 : 2400) && sap.length < (MOB ? 40 : 95); i++) { const x = -48 + rr(-16, 16), z = -3 + rr(-13, 13); if (!ok(x, z, "tree") || inLot(x, z, 2) || !farEnough(x, z, 1.6)) continue; sap.push([x, z]); }
    for (const [x, z] of sap) { tree(R() < .6 ? "konara" : "keyaki", x, z, rr(.22, .4)); if (++yc % 8 === 0) await slice(); } }
  /* 倒木と切り株（林床に。樹皮の写真のまま、先細りの管） */
  if (!BKW) { let nl = 0, ns = 0; for (let i = 0; i < 800 && (nl < (MOB ? 5 : 9) || ns < (MOB ? 6 : 12)); i++) { const x = -48 + rr(-21, 21), z = -3 + rr(-18, 18); if (!ok(x, z, "bush") || inLot(x, z, 1) || !farEnough(x, z, 1.6)) continue; const kind = R() < .55 ? "konara" : "keyaki";
      if (nl < (MOB ? 5 : 9) && R() < .5) { const a = R() * TAU, Ln = rr(2.5, 5.5), r = rr(.1, .2), dx = Math.cos(a) * Ln / 2, dz = Math.sin(a) * Ln / 2, ya = HN(x - dx, z - dz), yb = HN(x + dx, z + dz);
        if (Math.abs(ya - yb) > 1.2 || !ok(x + dx, z + dz, "bush") || !ok(x - dx, z - dz, "bush")) continue; nl++;
        wood[kind].push(taperTube([new V3(x - dx, ya + r * .7, z - dz), new V3(x + rr(-.15, .15), HN(x, z) + r * .75, z + rr(-.15, .15)), new V3(x + dx, yb + r * .6, z + dz)], r, r * .6, 7, 4));
        for (let t = -.4; t <= .4; t += .2) CO.push({ x: +(x + dx * t * 2).toFixed(2), z: +(z + dz * t * 2).toFixed(2), r: +(r + .03).toFixed(2) }); }
      else if (ns < (MOB ? 6 : 12)) { ns++; const r = rr(.16, .32), h = rr(.25, .6), y = HN(x, z); const st = new THREE.CylinderGeometry(r * .92, r * 1.25, h + .2, 9, 1, false); st.translate(x, y + h / 2 - .1, z); const uv = st.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * r * 6.3, uv.getY(k) * h); wood[kind].push(st);
        CO.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: +(r + .03).toFixed(2) }); } } }
  /* 樹齢をばらす（2026-11-30 r13）：若い木は細く低く、古い木は太く高い（胸高直径の幅を広げる） */
  /* 12-02 遠くの木（LOD）：歩ける所から離れた森は、幹 1 本と大きめの葉の房だけ（同じ葉の写真・まとめて描く） */
  const farT = (x, z) => !inForest(x, z) && !RCH.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 14);
  /* 12-15 浜に着いて海の方を見る所では、遠くの木（幹 1 本と大きな葉の房）が葉だけ宙に浮いて見え、問いの字に重なった＝ここだけ立てない（乱数の順は変えない） */
  const atBeach = (x, z) => z > 27 && Math.hypot(x + 10, z - 29) < 30;
  function lite(kind, x, z, scale) { const off = atBeach(x, z), y0 = HN(x, z) - .15, tH = rr(3.2, 5) * scale, top = new V3(x + rr(-.12, .12), y0 + tH, z + rr(-.12, .12)), r0 = rr(.16, .26) * scale, tone = toneAt(x, z, [rr(.86, 1.1), rr(.9, 1.08), rr(.82, 1.1)]);
    { const g = taperTube([new V3(x, y0 - .3, z), new V3(x + rr(-.06, .06), y0 + tH * .5, z + rr(-.06, .06)), top], r0, r0 * .5, 6, 4); if (!off) wood[kind].push(g); }
    const ctr = top.clone().add(new V3(0, rr(.6, 1.4) * scale, 0)), n = Math.round(rr(7, 12));
    for (let i = 0; i < n; i++) { const d = new V3(R() - .5, (R() - .35) * .8, R() - .5).normalize(), pos = ctr.clone().addScaledVector(d, rr(.9, 2.2) * scale);
      cards[kind].push([pos, d, ctr.clone(), scale * rr(1.7, 2.4) * (off ? 1e-4 : 1), clamp((pos.y - ctr.y + 2 * scale) / (4 * scale), 0, 1), tone]); } }
  if (!BKW) for (const [x, z] of placed) { const wk = WLK.get(x + "," + z); if (wk) { const off = atBeach(x, z), n0 = off && Object.keys(cards).map(k => [k, cards[k].length, wood[k].length]); wlite(R() < .5 ? "konara" : "keyaki", x, z, wk); if (off) for (const [k, c, w] of n0) { wood[k].length = w; for (let i = c; i < cards[k].length; i++) cards[k][i][3] *= 1e-4; } if (++yc % 12 === 0) await slice(); continue; } if (farT(x, z)) { const ag = R(); lite(R() < .58 ? "konara" : "keyaki", x, z, ag < .25 ? rr(.6, .8) : ag < .8 ? rr(.85, 1.15) : rr(1.2, 1.5)); continue; } const ag = R(); tree(R() < .58 ? "konara" : "keyaki", x, z, ag < .22 ? rr(.5, .72) : ag < .8 ? rr(.85, 1.15) : rr(1.2, 1.45), ag < .22 ? rr(.65, .85) : ag < .8 ? rr(.9, 1.1) : rr(1.35, 1.8)); if (++yc % 6 === 0) await slice(); }
  /* 12-07 斜面の林の木：遠くから見ると幹はほとんど見えず、樹冠が重なって丸い塊が連なる＝幹は短く、葉の房を多く大きく、樹冠を低めに。色は群ごとに常緑の濃い緑と落葉の明るい緑がまだらに */
  /* r76 本人「東の山が一様な黄緑の毛布」：遠景の木の色を群ごとに分ける＝常緑の濃い緑が主、落葉の明るい緑はまだらに。谷は濃く、尾根は明るい */
  function toneAt(x, z, light) { const lp = clamp(((HN(x + 5, z) + HN(x - 5, z) + HN(x, z + 5) + HN(x, z - 5)) / 4 - HN(x, z)) * .6, -1, 1), pat = Math.sin(x * .13 + Math.sin(z * .11) * 2) + Math.sin(z * .17 - x * .07) * .6 + Math.sin(x * .5 + z * .43) * .35, dk = 1 - .17 * lp + (lp < -.3 ? .06 : 0);
    if (Math.hypot(x + 2, z - 6) < 26 || Math.hypot(x + 48, z + 3) < 22) return light;   /* 町・館のまわりと森（歩く所）の木は前のまま */
    return (pat > -.35 ? [rr(.48, .62), rr(.58, .72), rr(.48, .6)] : light).map(v => v * dk); }
  function wlite(kind, x, z, scale) { const y0 = HN(x, z) - .2, lp = clamp(((HN(x + 5, z) + HN(x - 5, z) + HN(x, z + 5) + HN(x, z - 5)) / 4 - HN(x, z)) * .6, -1, 1),
      pat = Math.sin(x * .13 + Math.sin(z * .11) * 2) + Math.sin(z * .17 - x * .07) * .6 + Math.sin(x * .5 + z * .43) * .35,
      cn = lp > -.5 && Math.sin(x * .19 - z * .08 + Math.sin(z * .23) * 1.5) + Math.sin(z * .15 + x * .11) * .7 > .7,   /* r76 本人：針葉樹（スギ・ヒノキの植林）の濃い緑の群を、谷と斜面の中ほどに混ぜる */
      ev = !cn && pat > -.35, dk = 1 - .17 * lp + (lp < -.3 ? .06 : 0);   /* 谷（lp>0）は濃く暗く、尾根は明るく薄い */
    const tone = (cn ? [rr(.27, .34), rr(.38, .46), rr(.34, .42)] : ev ? [rr(.4, .54), rr(.52, .66), rr(.42, .54)] : [rr(.8, 1), rr(.86, 1.02), rr(.66, .88)]).map(v => v * dk);
    /* forest286 */
    const r286=Math.hypot(x+48,z+3);
    /* limit290 */
    const eligible290=Q.Z2&&Q.Z2.T.lakeU(x,z)>1.45&&BK&&BK.h.sig===SIG&&r286>16&&r286<38&&
      !atBeach(x,z)&&!open_(x,z)&&!inLot(x,z,3)&&y0>SEA+2&&
      Math.abs(lp)<.85&&ok(x,z,"tree")&&(!Q.LK||Q.LK(x,z)>2.1);
    const fringe286=eligible290?clamp((r286-16)/6,0,1)*clamp((38-r286)/8,0,1):0;
    const growth286=1+fringe286*(.045*lp+.050*Math.sin(x*.37+z*.21)+.054*Math.sin(x*2.63-z*1.79));
    if (cn) { const tH = rr(5.5, 8) * scale * growth286, top = new V3(x + rr(-.08, .08), y0 + tH, z + rr(-.08, .08)), r0 = rr(.12, .18) * scale;
      wood[kind].push(taperTube([new V3(x, y0 - .3, z), top], r0, r0 * .25, 5, 2));
      const n = MOB ? 11 : 16, h0 = tH * .3;
      for (let i = 0; i < n; i++) { const h = Math.pow(R(), .8), a = R() * TAU, rad = (1 - h) * rr(1, 1.35) * scale + .12, yy = y0 + h0 + h * (tH - h0) + .3, ax = new V3(x, yy + .25, z), pos = new V3(x + Math.cos(a) * rad, yy, z + Math.sin(a) * rad), d = new V3(Math.cos(a), -.35, Math.sin(a)).normalize();
        cards[kind].push([pos, d, ax, scale * rr(1.2, 1.7) * (1.1 - h * .5), .35 + h * .4, tone]); }
      return; }
    const tH = rr(1.6, 2.6) * scale * growth286, top = new V3(x + rr(-.1, .1), y0 + tH, z + rr(-.1, .1)), r0 = rr(.14, .22) * scale;
    { const ub = tone.map(v => v * .62); for (let i = 0, m = MOB ? 2 : 3; i < m; i++) { const a2 = R() * TAU, rd = rr(.6, 1.6) * scale, p = new V3(x + Math.cos(a2) * rd, y0 + rr(.05, .35), z + Math.sin(a2) * rd); cards[kind].push([p, new V3(Math.cos(a2), .5, Math.sin(a2)).normalize(), new V3(x, y0 + .6, z), scale * rr(.9, 1.3), 0, ub]); } }   /* r76 本人：木の根もとの下草（影の中なので暗い） */
    wood[kind].push(taperTube([new V3(x, y0 - .3, z), top], r0, r0 * .6, 5, 2));
    const ctr = top.clone().add(new V3(0, rr(1.1, 1.8) * scale, 0)), n = Math.round(rr(MOB ? 10 : 13, MOB ? 13 : 18)), rw = rr(1.1, 1.5);
    for (let i = 0; i < n; i++) { const d = new V3(R() - .5, (R() - .3) * .75, R() - .5).normalize(), pos = ctr.clone().add(new V3(d.x * rw, d.y, d.z * rw).multiplyScalar(rr(1, 2.3) * scale));
      cards[kind].push([pos, d, ctr.clone(), scale * rr(2, 2.8), clamp((pos.y - ctr.y + 2 * scale) / (4 * scale), 0, 1), tone]); } }
  /* 記録の地区の街路樹と大宮の参道の並木（欅）。島の外から見る木は葉の房を少なく */
  if (!BKW) for (const [x, z, sd] of TP.trees) { tree(R() < .3 ? "konara" : "keyaki", x, z, sd ? rr(.95, 1.15) : rr(.5, 1.12)); if (++yc % 6 === 0) await slice(); }
  /* 幹：材ごとに一つの形へ */
  mk('treegen');
  const WM = [], CM = []; if (BKW) { bakeWood(BKW, forest, bark, CO); Radv(BKW.h.rnB); } else
  for (const k of Object.keys(wood)) { if (!wood[k].length) continue; const mesh = new THREE.Mesh(mergeGeometries(wood[k]), bark[k]); mesh.castShadow = true; mesh.receiveShadow = true; forest.add(mesh); WM.push([k, mesh]); wood[k].length = 0; await slice(); }
  /* 葉の房 */
  const cardGeo = Ln => { const g = new THREE.PlaneGeometry(Ln, Ln); g.translate(0, Ln / 2, 0); return g; };
  const xA = new V3(), yA = new V3(), zA = new V3(), rv = new V3();
  function cardsIM(list, geo, mat, tint, shadow) {
    const im = new THREE.InstancedMesh(geo, mat, list.length), ctrA = new Float32Array(list.length * 3);
    list.forEach(([pos, o, c, s, h, tn], i) => {
      yA.copy(o).add(new V3((R() - .5) * 1.3, .3 + R() * .5, (R() - .5) * 1.3)).normalize(); rv.set(R() - .5, R() - .5, R() - .5);
      xA.crossVectors(yA, rv).normalize(); zA.crossVectors(xA, yA);
      m4.makeBasis(xA.multiplyScalar(s), yA.multiplyScalar(s), zA.multiplyScalar(s)); m4.setPosition(pos); im.setMatrixAt(i, m4);
      const l = .62 + .3 * h + R() * .18; im.setColorAt(i, col.setRGB(l * tint[0] * tn[0], l * tint[1] * tn[1], l * tint[2] * tn[2])); ctrA.set([c.x, c.y, c.z], i * 3);
    });
    geo.setAttribute("aCtr", new THREE.InstancedBufferAttribute(ctrA, 3)); im.raycast = () => {}; im.castShadow = shadow; im.receiveShadow = false; im.computeBoundingSphere(); forest.add(im); return im;
  }
  const preview343=window.__yumeLite,detail343=[];
  let done343=false;
  function stage343(start){
    if(!preview343)return;
    for(const m of forest.children.slice(start))if(m.isInstancedMesh&&m.count>0){   /* 準備のあいだ見えない印で足される物も数える（数えないと、仮の丸い木が残り続ける） */
      m.visible=false;detail343.push(m);
    }
  }
  function swap343(){
    if(done343)return true;
    if(![spray,spray2].every(t=>t?.image&&t.image.complete!==false&&(t.image.naturalWidth||t.image.width)&&(t.image.naturalHeight||t.image.height)))return false;
    if(preview343){
      if(!detail343.length||preview343!==window.__yumeLite)return false;
      for(const m of detail343)m.visible=true;
      S.remove(preview343);window.__yumeLite=null;
      preview343.geometry.dispose();preview343.material.dispose();preview343.dispose?.();
    }
    pending347=null;
    window.__yume.previewOnly=false;
    done343=true;
    return true;
  }
  if (BKW) { for (const [k, n] of Object.entries(BKW.h.cards)) { const start343=forest.children.length; bakeCards(BKW, k, cardGeo(SP[k].card), SP[k].leaf, !MOB, forest, HN); cards[k] = { length: n }; stage343(start343); await slice(); } } else {
    const lone = L => { const P = new Float32Array(L.length * 3); L.forEach((e, i) => { P[i * 3] = e[0].x; P[i * 3 + 1] = e[0].y; P[i * 3 + 2] = e[0].z; }); const M = loneMask(L.length, P, HN); return L.filter((e, i) => !M[i]); };
  for (const k of Object.keys(cards)) if (cards[k].length) { const start343=forest.children.length; CM.push([k, cardsIM(lone(cards[k]), cardGeo(SP[k].card), SP[k].leaf, SP[k].tint, !MOB)]); stage343(start343); await slice(); }
  if (/[?&]bake=1/.test(location.search)) window.__bakeOut = bakeMake({ sig: SIG, rnA: RNA, rnB: RN - RB0, placed: BK ? null : placed.slice(), wlk: [...WLK].map(([k, v]) => [...k.split(',').map(Number), v]), co: CO.slice(CO0) }, WM, CM); }

  pending347=swap343;swap343();
  /* grow234 */ const bankGrowth=(x,z,y,shrub)=>{
    const lake=Q.Z2?.LAKE;
    if(!lake||Math.abs(x-lake.x)>lake.a*1.8||Math.abs(z-lake.z)>lake.a*1.8)return 1;
    const u=Q.Z2.T.lakeU(x,z);
    if(u>1.45)return 1;
    const a=clamp((y-lake.lvl-(shrub?.10:.025))/(shrub?.50:.22),0,1);
    return Math.max(.004,a*a*(3-2*a));
  };
  /* ---- 低木（葉の房の小さな株）：林の縁と林床 */
  {
    const list = [], nB = Math.round((MOB ? 320 : 600));
    for (let i = 0, b = 0; i < nB * 10 && b < nB; i++) {
      const isl = R() < .28, fo = R() < .7, x = isl ? rr(-124, -40) : fo ? -48 + rr(-24, 24) : rr(-58, 16), z = isl ? rr(-96, 92) : fo ? -3 + rr(-14, 14) : rr(-44, 44);
      if (isl ? (!ok(x, z, "bush") || open_(x, z)) : (!ok(x, z, "bush") || inLot(x, z, .8))) continue; b++; if (false) CO.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: .5 });
      const y = HN(x, z), hh = rr(.5, 1.3), ctr = new V3(x, y + hh * .45, z), tone = [rr(.9, 1.05), rr(.92, 1.06), rr(.85, 1.05)], nC = MOB ? 9 : 14;
      for (let k = 0; k < nC; k++) { const a = R() * TAU, rd = rr(.15, .55) * hh, px = x + Math.cos(a) * rd, pz = z + Math.sin(a) * rd, gy = HN(px, pz), pos = new V3(px, gy + rr(.05, hh * .8), pz), o = pos.clone().sub(ctr).normalize();   /* 12-07 3 巡目：葉は自分の足もとの地面から（斜面の下側で浮いていた） */
        list.push([pos, o, ctr, rr(.55, .8) * hh * bankGrowth(px,pz,gy,true), (pos.y - gy) / hh, tone]); }
    }
    /* 12-07 海沿いの崖と斜面には潮風に低く刈られた低木の帯（入り江の浜はあける＝なだらかな所は置かない） */
    for (let i = 0, b = 0; i < (MOB ? 5000 : 16000) && b < (MOB ? 110 : 320); i++) { const x = rr(-225, 18), z = rr(-175, 150), y = HN(x, z);
      if (y < SEA + 1.2 || y > SEA + 6 || !ok(x, z, "bush") || inLot(x, z, 1.5) || open_(x, z) || !wild(x, z)) continue;
      if (Math.hypot(HN(x + 1.5, z) - HN(x - 1.5, z), HN(x, z + 1.5) - HN(x, z - 1.5)) / 3 < .28) continue; b++;
      const hh = rr(.5, 1.1), ctr = new V3(x, y + hh * .4, z), tone = [rr(.72, .9), rr(.8, .95), rr(.7, .88)], nC = MOB ? 7 : 11, wd = rr(1, 1.8);
      for (let k = 0; k < nC; k++) { const a = R() * TAU, rd = rr(.2, .7) * hh * wd, px = x + Math.cos(a) * rd, pz = z + Math.sin(a) * rd, gy = HN(px, pz), pos = new V3(px, gy + rr(.02, hh * .6), pz), o = pos.clone().sub(ctr).normalize();   /* 12-07 3 巡目：浜の上の崖の低木が宙に浮いていた */
        list.push([pos, o, ctr, rr(.6, .9) * hh, (pos.y - gy) / hh, tone]); } }
    const g = new THREE.PlaneGeometry(1, .56); g.translate(0, .28, 0);
    cardsIM(list, g, leafMat(cluster), [.8, .9, .72], false);
  }
  await slice();

  /* ---- 石（x/02 の rockGeo の形＋岩の写真）。古い角ばった石の場所（Q.rocks）にも置き直す */
  {
    const rockM = new THREE.MeshStandardMaterial({ color: 0xb9b8b2, vertexColors: true, map: tex(T02 + "rock_surface.webp", true, 1), normalMap: tex(T02 + "rock_surface_n.webp", false, 1), roughnessMap: tex(T02 + "rock_surface_orm.webp", false, 1), roughness: 1 });
    const rockG = sd => { /* 12-02 岩を作り直す：多面体の角を消し、大きなうねり・節理の割れ目・小さな凹凸を重ねる（なめらかな法線） */
      const g = new THREE.IcosahedronGeometry(1, MOB ? 3 : 4), P = g.attributes.position, h = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719 + sd * 4.1) * 43758.5; return v - Math.floor(v); };
      const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, s3 = t => t * t * (3 - 2 * t), a = s3(u), b = s3(v), c = s3(w); let r = 0; for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) r += h(i + dx, j + dy, k + dz) * (dx ? a : 1 - a) * (dy ? b : 1 - b) * (dz ? c : 1 - c); return r; };
      const ax = new THREE.Vector3(Math.sin(sd), .35, Math.cos(sd * 1.7)).normalize();
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let k = 1 + (n3(x * 1.3 + sd, y * 1.3, z * 1.3) - .5) * .55 + (n3(x * 3.1, y * 3.1 + sd, z * 3.1) - .5) * .2 + (n3(x * 7, y * 7, z * 7 + sd) - .5) * .06;
        const pl = x * ax.x + y * ax.y + z * ax.z, cr = Math.abs(Math.sin(pl * 4.2 + sd)); k -= .07 * Math.max(0, .18 - cr) / .18;   /* 節理の割れ目 */
        let yy = y * k * (.62 + .1 * Math.sin(sd)); if (yy < -.25) yy = -.25 + (yy + .25) * .3;   /* 底は地面になじむよう平たく */
        P.setXYZ(i, x * k * (1 + .15 * Math.cos(sd)), yy, z * k); }
      { const C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const y = P.getY(i), v = .82 + .18 * n3(P.getX(i) * 2, y * 2, P.getZ(i) * 2) - (y < -.15 ? .12 : 0); C[i * 3] = v; C[i * 3 + 1] = v * .98; C[i * 3 + 2] = v * .94; } g.setAttribute("color", new THREE.BufferAttribute(C, 3)); }   /* 色のむら・根元は湿って暗く */
      g.computeVertexNormals(); return g; };
    const geos = [rockG(1.3), rockG(4.1), rockG(7.7)];
    for (const g of geos) { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i) * .6) * .7; uv[i * 2 + 1] = p.getY(i) * .9 + p.getZ(i) * .4; } g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); }
    const items = (Q.rocks || []).filter(([x, , z], i) => i % 3 === 0 && !inLot(x, z, 2));   /* 12-06 本人：石を大きく減らし、沢筋と崖の下だけに */
    for (let i = 0, c = 0; i < 1500 && c < (MOB ? 8 : 14); i++) { const x = -48 + rr(-22, 22), z = -3 + rr(-19, 19); if (!ok(x, z, "bush")) continue; c++; items.push([x, HN(x, z) - .08, z, rr(.18, .6), R() * 3, R() * 3]); }
    if (Q.Z2 && Q.Z2.P && Q.Z2.P.lh) { const [lx, lz] = Q.Z2.P.lh; let c = 0; for (let i = 0; i < 4000 && c < (MOB ? 26 : 48); i++) { const a = R() * TAU, d = 4 + R() * 22, x = lx + Math.cos(a) * d, z = lz + Math.sin(a) * d, h = HN(x, z); if (h < SEA - .7 || h > SEA + 1.4 || inLot(x, z, 1.5)) continue; c++; const big = R() < .35; items.push([x, h - .05, z, big ? rr(.8, 1.7) : rr(.3, .8), R() * 3, R() * 3]); } }   /* 12-10 本人「岩の多い磯」：灯台の岬の水際に、半ば水につかった岩の群れ */
    /* 12-10 本人「家の近くの波打ち際には石で護岸を」：町に近い水際（浜と港の桟橋を除く）に石張りの護岸。
       根固めの大きな石（満潮の下）→ 法面の張り石（目地を詰めて並べ、勾配に沿う）→ 天端の平たい石。石は大きさと向きをゆらがせ、直線にしない（hash で決め、乱数の列は変えない）。
       色は花崗岩の灰、下ほど濡れて暗く、水ぎわに苔の緑 */
    if (Q.Z2 && Q.Z2.P) { const hs = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
      const BE = Q.Z2.P.beach || [36, 25], PO = Q.Z2.P.port || [1e3, 1e3], SW = []; window.__SEAWALL = SW;
      const da = .0075; for (let a = 0, k = 0; a < TAU; a += da, k++) { const ca = Math.cos(a), sa = Math.sin(a); let r0 = 0; for (let r = 30; r < 72; r += .15) if (HN(ca * r, sa * r) < SEA) { r0 = r; break; } if (!r0) continue;
        const sx = ca * r0, sz = sa * r0; if (Math.hypot(sx - BE[0], sz - BE[1]) < 29 || Math.hypot(sx - PO[0], sz - PO[1]) < 6) continue;
        if (!TP.lots.some(l => Math.hypot(l.x - sx, l.z - sz) < 24)) continue;
        for (let row = 0; row < 9; row++) { if ((k + row) % 2 && row > 1 && row < 8) continue; const j = hs(k, row), d = -1.2 + row * .42 + (j - .5) * .12, x = ca * (r0 - d) + (hs(row, k) - .5) * .12, z = sa * (r0 - d) + (hs(k + 7, row) - .5) * .12, y = HN(x, z);
          const fe = Math.min(1, (Math.hypot(sx - BE[0], sz - BE[1]) - 29) / 6), top = y > SEA + 1.1 || row === 8, toe = row < 2; if (row > 2 + fe * 6) break; const s = (.55 + .45 * fe) * (toe ? .42 + j * .22 : top ? .34 + j * .08 : .3 + j * .1);
          SW.push([x, y, z, s, a + (top ? 0 : (j - .5) * .6), (hs(k, row + 3) - .5) * .3, top ? 2 : toe ? 0 : 1, Math.max(0, Math.min(1, (y - SEA + .6) / 1.8))]); if (top) break; } }
      if (SW.length) { const swM = new THREE.MeshStandardMaterial({ color: 0xa7a59e, vertexColors: true, map: tex(T02 + "rock_surface.webp", true, 1), normalMap: tex(T02 + "rock_surface_n.webp", false, 1), roughnessMap: tex(T02 + "rock_surface_orm.webp", false, 1), roughness: 1 });
        const g = (() => { const b = new THREE.BoxGeometry(1, 1, 1, 3, 2, 3), P = b.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = Math.sin(x * 9.1 + y * 5.3 + z * 7.7) * .05; const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); P.setXYZ(i, x * (1 + n) * (m > .49 && Math.abs(y) > .49 ? .9 : 1), y * (1 + n * .6), z * (1 - n)); } b.deleteAttribute('normal'); const g2 = mergeVertices(b); g2.computeVertexNormals(); const C = new Float32Array(g2.attributes.position.count * 3).fill(1); g2.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g2; })(), p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i) * .6) * .7; uv[i * 2 + 1] = p.getY(i) * .9 + p.getZ(i) * .4; } g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        const im = new THREE.InstancedMesh(g, swM, SW.length), cc = new THREE.Color();
        SW.forEach(([x, y, z, s, ry, rz, kd, wt], i) => { eul.set(0, ry, rz * .2); quat.setFromEuler(eul); const fy = kd === 2 ? .42 : kd === 0 ? .7 : .5; m4.compose(new V3(x, y - s * fy * .2, z), quat, new V3(s * (kd === 2 ? .8 : 1.6), s * fy * 1.1, s * (kd === 2 ? 1.9 : 1.15))); im.setMatrixAt(i, m4);
          const v = .72 + .4 * wt + (hs(i, 9) - .5) * .14; cc.setRGB(v * (wt < .35 ? .86 : 1), v * (wt < .35 ? .95 : .99), v * (wt < .35 ? .82 : .96)); im.setColorAt(i, cc);
          if (kd === 2) CO.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: .35 }); });
        im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); forest.add(im); } }
  const per = [[], [], []]; items.forEach((it, i) => per[i % 3].push(it));
    per.forEach((L2, k) => { if (!L2.length) return; const im = new THREE.InstancedMesh(geos[k], rockM, L2.length);
      L2.forEach(([x, y, z, s, a, b], i) => { if (s > .35 && y > SEA - .3) CO.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: +(s * 1.05).toFixed(2) }); eul.set(0, a, b * .15); quat.setFromEuler(eul); m4.compose(new V3(x, Math.min(y, HN(x, z)) - s * .45, z), quat, new V3(s * 1.1, s, s * .95)); im.setMatrixAt(i, m4); /* 12-01 r26 P2：浜の岩が浮いて見えた＝地面の高さに合わせ、大きさの 3 割ほど埋める */ });
      im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); forest.add(im); });
  }
  await slice();

  /* ---- 竹（町の北）：稈は細い管、葉は葉の写真の房を枝先に */
  if (Q.bamboo && Q.bamboo.length) {
    /* 稈：緑の稈に節（約 30 cm おきの輪・節の下の白い粉）。描いた模様（写真ではない） */
    const bc = document.createElement("canvas"); bc.width = 64; bc.height = 256; { const g = bc.getContext("2d"), gr = g.createLinearGradient(0, 0, 64, 0);
      gr.addColorStop(0, "#56702c"); gr.addColorStop(.35, "#8aa548"); gr.addColorStop(.6, "#7b9a3e"); gr.addColorStop(1, "#4d6626"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${R() < .5 ? "40,60,20" : "170,190,110"},${.05 + R() * .08})`; g.fillRect(R() * 64, R() * 256, 1, 8 + R() * 40); }
      g.fillStyle = "rgba(220,225,200,.35)"; g.fillRect(0, 8, 64, 14); g.fillStyle = "#3f5520"; g.fillRect(0, 0, 64, 4); g.fillStyle = "rgba(200,215,150,.7)"; g.fillRect(0, 4, 64, 2); }
    const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(1, 1.6); bt.anisotropy = 4;
    const culmM = new THREE.MeshStandardMaterial({ map: bt, roughness: .38, metalness: 0 }), gs = [], list = [];
    for (const [x, y, z, h0] of Q.bamboo.filter(([x, , z]) => !(Q.Z2 && Q.Z2.T.lakeU(x, z) < 1.6) /* 2026-12-07 z2：竹が湖の上に立って水面を隠していた */ && !inLot(x, z, .6) && SPC.every(([a, b, r]) => Math.hypot(x - a, z - b) > r) && !(Math.hypot(x + 6, z - 6) < 16 && Math.min(Math.abs(z - 6), Math.abs(x + 5)) < 3.8))) { const h = h0 * 1.8, lx = rr(-.3, .3), lz = rr(-.3, .3), top = new V3(x + lx, y + h, z + lz);
      const tb = taperTube([new V3(x, y - .2, z), new V3(x + lx * .3, y + h * .5, z + lz * .3), top], .065, .03, 7, 4), uv = tb.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * .98 + x * .37); gs.push(tb);
      CO.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: .09 });   /* 12-08 本人「森でかくかく」：当たりは稈の太さだけ */
      const ctr = new V3(x + lx * .8, y + h * .78, z + lz * .8), tone = [rr(.95, 1.1), rr(.95, 1.08), rr(.8, .95)];
      for (let k = 0; k < (MOB ? 6 : 11); k++) { const t = rr(.55, 1), pos = new V3(x + lx * t + rr(-.6, .6), y + h * t, z + lz * t + rr(-.6, .6)), o = pos.clone().sub(ctr).normalize(); list.push([pos, o, ctr, rr(.8, 1.2), t, tone]); } }
    if (gs.length) { const m = new THREE.Mesh(mergeGeometries(gs), culmM); m.castShadow = !MOB; forest.add(m); }
    if (list.length) cardsIM(list, cardGeo(.9), leafMat(spray), [.95, 1, .7], !MOB);
    await slice();
  }
  /* ---- 草原の花：2026-11-30 実在しない五弁の花だったので外した。夏（7 月）の野草は ground.js の実在の種で描く */
  /* ---- 草（x/02/nature.js の makeGrass と同じ板の形）。群落にして、森の林床・林縁・草地へ */
function path350(world,traces){
 const cells=new Map();
 function add(ax,az,bx,bz,r){
  const u=bx-ax,v=bz-az,seg=[ax,az,u,v,1/(u*u+v*v||1),r];
  for(let i=Math.floor((Math.min(ax,bx)-r)/3);i<=Math.floor((Math.max(ax,bx)+r)/3);i++)
   for(let j=Math.floor((Math.min(az,bz)-r)/3);j<=Math.floor((Math.max(az,bz)+r)/3);j++){
    const key=i*65536+j;
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(seg);
   }
 }
 for(const list of [world.PATHS,world.STREETS])for(const route of list)
  for(let i=1;i<route.length;i++)add(route[i-1][0],route[i-1][1],route[i][0],route[i][1],list===world.PATHS ? .91 : 1.32);
 for(const [pts,width] of traces||[])for(let i=1;i<pts.length;i++)add(pts[i-1].x,pts[i-1].z,pts[i].x,pts[i].z,width*.5+.23);
 return (x,z)=>{
  const bucket=cells.get(Math.floor(x/3)*65536+Math.floor(z/3));
  if(!bucket)return 1;
  let d=1;
  for(const [ax,az,u,v,inv,r] of bucket){
   const a=x-ax,b=z-az,t=Math.min(1,Math.max(0,(a*u+b*v)*inv));
   d=Math.min(d,((a-u*t)**2+(b-v*t)**2)/(r*r));
   if(d<.39)return .004;
  }
  const f=(d-.39)/.61;return .004+.996*f*f*(3-2*f);
 };
}
  let grass;
  {
    const n = MOB ? 7000 : 18000, bl = new THREE.BufferGeometry();
    const vertices348=[],vc=[];
    for(const [x,y,z,r,c] of [[0,0,0,.009,.26],[.003,.14,.018,.012,.54],[.017,.266,.077,.007,.81],[.044,.342,.203,0,.96]]){
      for(const side of (r?[-1,1]:[0])){
        vertices348.push(x+side*r,y,z+side*r*y*2.3);
        vc.push(c*.9,c,c*.82);
      }
    }
    bl.setAttribute("position",new THREE.Float32BufferAttribute(vertices348,3));
    bl.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]);
    bl.setAttribute("color",new THREE.Float32BufferAttribute(vc,3));bl.computeVertexNormals();
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 });
    gm.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec4 ip = instanceMatrix[3]; vec2 d349=cameraPosition.xz-ip.xz;float near349=1.-smoothstep(144.,1024.,dot(d349,d349));float scaleY=1.-smoothstep(34.,45.,cameraPosition.y);if(near349>.0){float w=sin(uT*1.7+ip.x*.6+ip.z*.4);transformed.z*=1.+near349*(fract(ip.x*.73+ip.z*.39)*.48-.43);transformed.x+=w*.32*position.y*position.y*near349;}transformed*=scaleY; }"); };
    const drop352=Q.Z2?new Uint8Array(n):null;const gain350=Q.Z2?path350(Q.Z2,Q.TERR?.userData.paths350):()=>1;
    grass = new THREE.InstancedMesh(bl, gm, n); let k = 0;
    for (let c = 0; c < 6000 && k < n; c++) {
      const isl = R() < .45, oc = isl && OPEN.length && R() < .55 ? OPEN[Math.floor(R() * OPEN.length)] : null, oa = R() * 6.283, orr = oc ? Math.sqrt(R()) * oc[2] : 0, x = oc ? oc[0] + Math.cos(oa) * orr : isl ? rr(-124, -40) : rr(-60, 16), z = oc ? oc[1] + Math.sin(oa) * orr : isl ? rr(-96, 92) : rr(-46, 46);   /* 12-02 木立の切れ間は草地に */ const okG = false ? (a, b) => a > Q.sepX(b) + Q.DX / 2 + 1 && HN(a, b) > SEA + 1 && !inLot(a, b, .4) && TOWN.keepD(a, b) > .4 && TOWN.RR(a - Q.DX, b) < .5 && (TOWN.landD(a, b) > .2 || R() < .5) : (a, b) => ok(a, b, "grass") && !inLot(a, b, .3) && !(Math.hypot(a + 6, b - 6) < 16 && Math.min(Math.abs(b - 6), Math.abs(a + 5)) < 3.3);
      if (!okG(x, z)) continue; const f = !isl && inForest(x, z), per = f ? 14 : 26, sd = f ? 1.2 : 2;
      for (let j = 0; j < per && k < n; j++) { const gx = x + (R() - .5) * sd * 2, gz = z + (R() - .5) * sd * 2; if (!okG(gx, gz)) continue; const s = rr(.6, 1.35) * (f ? .8 : 1);
        eul.set((R() - .5) * .5, R() * TAU, (R() - .5) * .5); quat.setFromEuler(eul); const yG=HN(gx,gz),mask352=gain350(gx,gz),sg=s*bankGrowth(gx,gz,yG,false)*mask352;if(drop352)drop352[k]=mask352<=.00401; m4.compose(new V3(gx, yG - .02, gz), quat, new V3(sg, sg, sg)); grass.setMatrixAt(k, m4);
        grass.setColorAt(k, col.setHSL(.22 + R() * .06, .38 + R() * .18, (f ? .2 : .27) + R() * .1)); k++; }
      if (c % 400 === 0) await slice();
    }
    // 生成順と乱数列を保ち、道の中心だけを描画対象から外す。
    if(Q.Z2){
      const m=grass.instanceMatrix.array,c=grass.instanceColor?.array;
      let next352=0;
      for(let i=0;i<k;i++){
        const from=i*16;
        if(drop352[i])continue;
        if(next352!==i){
          m.copyWithin(next352*16,from,from+16);
          if(c)c.copyWithin(next352*3,i*3,i*3+3);
        }
        next352++;
      }
      k=next352;
    }
    grass.castShadow=false; grass.userData.blade353=true; grass.count = k; grass.raycast = () => {}; grass.receiveShadow = true; grass.computeBoundingSphere(); forest.add(grass);
  }

  /* ---- 地面（2026-11-30 夜）：場所ごとに CC0 の写真を混ぜる（ground.js）＋草・野草・小石・落ち葉 */
  let gstat = null, GM0 = null;
  try {
    mk('trees');
    await terrP; mk('terr'); GM0 = GMe;
  } catch (e) { console.error(e); }

  /* ---- 川：x/02 の川と同じ考え（流れの向きに動く細かな波・斜めから見ると空を映す・浅い所は底が透ける） */
// Piecewise-linear shoreline from the same 72 vertices as the lake mesh.
function branch248(lake,shore){
 const tau=Math.PI*2,n=shore.length
 return (x,z)=>{
  const u=x-lake.x,v=z-lake.z
  const slot=Math.floor((Math.atan2(v,u)+tau)*n/tau)%n
  const a=shore[slot],b=shore[(slot+1)%n]
  const ax=a[0]-lake.x,az=a[1]-lake.z,bx=b[0]-lake.x,bz=b[1]-lake.z
  const det=ax*bz-az*bx
  if(Math.abs(det)<1e-7)return 1
  const radius=((bz-az)*u+(ax-bx)*v)/(det*1.04)
  const t=Math.max(0,Math.min(1,(1-radius)/.31))
  return 1-t*t*(3-2*t)
 }
}
  /* water248 */
  const mainShore=Q.Z2&&Q.LK&&Q.LKC&&(!Q.LKS||Q.LKS.some(item=>item[0]===Q.LKC))?TOWN.shore(Q.Z2):null;
  const riverOpacity=mainShore?branch248(Q.Z2.LAKE,mainShore):null;
  let river = null; const inTownW = (x, z) => 1 - Math.min(1, Math.max(0, Math.max(-22 - x, x - 12, -6 - z, z - 17) / 5));
  if (Q.RV) {
    const rm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 } }]),
      vertexShader: "#include <fog_pars_vertex>\nvarying vec2 vUv; varying vec3 vW; attribute float streamMix;attribute vec2 bank328;varying vec2 depth328; varying float riverPart; void main(){depth328=bank328;riverPart=streamMix; vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
      fragmentShader: `#include <fog_pars_fragment>
varying vec2 depth328; uniform float uT; uniform float uNt; uniform vec3 uIllum; uniform float uCloud; uniform sampler2D uRiverEdge; uniform vec2 uLakeCentre; varying vec2 vUv; varying vec3 vW; varying float riverPart;
void main(){ float e = 1. - abs(vUv.x - .5) * 2.; vec2 p = riverPart>1.5?vec2(dot(vW.xz,vec2(.21,-.15)),dot(vW.xz,vec2(.37,.51))):vec2(vUv.x * 3., vUv.y);
  float part=riverPart<.5?texture2D(uRiverEdge,(vW.xz-uLakeCentre)*.03125+.5).r:1.; /* fade262 */
  vec2 footprint=fwidth(vW.xz);
  if(part<.001||e<=.0)discard;
  float detail=1.-smoothstep(.025,.14,length(footprint));
  float r1 = sin(p.y * 2.3 - uT * 2.6 + sin(p.x * 4. + p.y * .7) * 1.2), r2 = sin(p.y * 5.1 - uT * 3.7 + p.x * 2.3 + sin(p.y * 1.3)), r3 = sin(p.y * 11. - uT * 5. - p.x * 6.);
  vec3 n = normalize(vec3((r1 * .5 + r2 * .3 + r3 * .12) * .16, 1., (r2 * .4 - r1 * .2) * .12)); vec3 V = normalize(cameraPosition - vW); float fr=1.-clamp(dot(n,V),0.,1.);fr*=fr;fr*=fr;
  // Resolve the ripples in metres, not just the length of each strip.
  vec2 st=vW.xz;
  float cover=sin(dot(st,vec2(.41,.69))+r1*.15)*sin(dot(st,vec2(-.88,.36))+.37*r2);

  float ripple=0.; if(detail>.001){ ripple=sin(dot(st,vec2(13.7,-8.9))+r2+uT*1.54)*sin(dot(st,vec2(5.3,21.2))+r1-uT*.86);
  n=normalize(n+detail*vec3(ripple*.033,0.,(ripple+r3)*.017)); }
  /* ripple316 */
  float near316=(1.-smoothstep(3.,16.,length(cameraPosition-vW)))*step(1.5,riverPart);
  if(near316>.001){
    vec2 drift316=vW.xz-uLakeCentre;
    vec2 offset316=drift316-vec2(-3.85,1.35);
    float radius316=length(offset316);
    float phase316=fract(.19*uT);
    float edge316=radius316-3.8*phase316;
    float packet316=(1.-smoothstep(.18,.82,abs(edge316)))*smoothstep(.0,.15,phase316)*(1.-smoothstep(.58,1.,phase316));
    float wave316=sin(edge316*23.+cover*.55)*packet316*.063;
    n.xz+=offset316/max(.05,radius316)*wave316*detail*near316;
    n=normalize(n);
    float cos316=1.-clamp(dot(n,V),0.,1.);
    fr=mix(fr,cos316*cos316*cos316*cos316,near316);
  }
  vec3 refl=reflect(-V,n);
  float shore=smoothstep(.0,.65,e);
  vec3 floorTint=mix(vec3(.32,.29,.19),vec3(.088,.21,.195),shore);
  vec3 canopy=mix(vec3(.145,.253,.217),vec3(.52,.68,.77),smoothstep(-.23,.39,refl.y+cover*.22));
  vec3 c=mix(floorTint*(.92+.14*cover+.12*detail*ripple),canopy,.16+.62*fr+near316*(.072*fr-.055));
  vec3 L=normalize(uIllum); float sunGain=(1.-clamp(uNt,0.,1.))*(1.-clamp(uCloud,0.,1.))*smoothstep(.05,.25,L.y);
  c+=vec3(1.,.93,.78)*pow(max(dot(refl,L),0.),82.)*(.21-.075*near316)*sunGain;
  /* lake317 */ float peak317=max(c.r,max(c.g,c.b));
  float over317=max(0.,peak317-.76);
  c*=1.-over317*over317/((over317+.19)*max(.01,peak317));
  c+=vec3(.10,.13,.115)*smoothstep(.83,1.14,r2*.5+r3*.5+.2)*(1.-smoothstep(0.,.34,e));
  c *= mix(vec3(1.),vec3(.14,.18,.24),clamp(uNt,0.,1.));   /* 12-09 夜：川と湖の水面が灰色の帯に見えたので、夜は空の映りを落とす */
  float brush328=(cover*.012+.008*ripple)*detail;
  float contact328=smoothstep(-.02,.135,depth328.x+brush328);
  float lip328=smoothstep(.0,1.45,depth328.y);
  if(riverPart>.5&&riverPart<1.5){
    float stream331=smoothstep(.0,.76,e+.065*cover);
    float slope331=1.-smoothstep(8.22,11.95,vW.y);
    lip328*=smoothstep(.0,2.1,depth328.y)*(.44+.50*stream331)*(1.-.83*slope331);
    c=mix(c,vec3(.20,.27,.235),.36+.26*(1.-stream331));
  }
  c=mix(floorTint*.84,c,.3+.7*contact328);
  gl_FragColor=vec4(c,smoothstep(0.,.31,e)*.88*part*lip328*contact328);
#include <fog_fragment>
}` }); rm.uniforms.uNt = (window.__GU && window.__GU.uNt) || { value: 0 };
function bank250(lake,opacity){
 const n=opacity?128:1,pixels=new Uint8Array(n*n);
 if(!opacity){pixels[0]=255;return pixels;}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)
  pixels[j*n+i]=Math.round(255*opacity(lake.x+((i+.5)/n-.5)*32,lake.z+((j+.5)/n-.5)*32));
 return pixels;
}
  /* water250 */
  const shoreCentre=riverOpacity?Q.Z2.LAKE:{x:0,z:0};
  const bankData=bank250(shoreCentre,riverOpacity),side=Math.sqrt(bankData.length);
  const bankMap=new THREE.DataTexture(bankData,side,side,THREE.RedFormat,THREE.UnsignedByteType);
  bankMap.minFilter=bankMap.magFilter=THREE.LinearFilter;
  bankMap.generateMipmaps=false;bankMap.needsUpdate=true;
  rm.uniforms.uRiverEdge={value:bankMap};
  /* light257 */
  const ocean257=Q.WU||window.__qw?.WU;
  rm.uniforms.uIllum=ocean257?.sd||{value:new THREE.Vector3(-60,90,50).normalize()};
  rm.uniforms.uCloud=ocean257?.wet||{value:0};
  rm.uniforms.uLakeCentre={value:new THREE.Vector2(shoreCentre.x,shoreCentre.z)};
  /* lifecycle259 */
  let dormant259=false;
  function release259(){
    if(dormant259)return;
    dormant259=true;
    bankMap.dispose();
  }
  function resume259(){
    if(!dormant259)return;
    dormant259=false;
    bankMap.needsUpdate=true;
  }
  forest.addEventListener('removed',release259);
  forest.addEventListener('added',resume259);
  rm.addEventListener('dispose',release259);
  if(!forest.parent)release259();
  /* end259 */
    /* seam328 */
    function shoreDepth328(geo,isLake,branch331=false){
      const position=geo.attributes.position;
      const values=new Float32Array(position.count*2);
      /* bank331 */
      const original331=branch331?Float32Array.from({length:position.count},(_,i)=>position.getY(i)):null;
      const attr=new THREE.BufferAttribute(values,2);
      geo.setAttribute('bank328',attr);
      function sample(surface){
        const p=surface?.attributes.position,ix=surface?.index?.array;
        const nx=surface?.parameters?.widthSegments,nz=surface?.parameters?.heightSegments;
        const ok=p&&ix&&nx&&nz&&p.count===(nx+1)*(nz+1);
        const x0=ok?p.getX(0):0,z0=ok?p.getZ(0):0;
        const sx=ok?nx/(p.getX(nx)-x0):1,sz=ok?nz/(p.getZ(nz*(nx+1))-z0):1;
        function height(x,z){
          if(!ok)return HN(x,z);
          const j=Math.floor((z-z0)*sz),i=Math.floor((x-x0)*sx);
          if(i<0||j<0||i>=nx||j>=nz)return HN(x,z);
          const k=(j*nx+i)*6;
          for(let s=k;s<k+6;s+=3){
            const a=ix[s],b=ix[s+1],c=ix[s+2];
            const x1=p.getX(a),z1=p.getZ(a),bx=p.getX(b)-x1,bz=p.getZ(b)-z1,cx=p.getX(c)-x1,cz=p.getZ(c)-z1;
            const det=bx*cz-bz*cx;if(Math.abs(det)<1e-8)continue;
            const u=((x-x1)*cz-(z-z1)*cx)/det,v=((z-z1)*bx-(x-x1)*bz)/det;
            if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return p.getY(a)*(1-u-v)+p.getY(b)*u+p.getY(c)*v;
          }
          return HN(x,z);
        }
        for(let i=0;i<position.count;i++){
          const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
          const end=isLake?2:Math.min(Math.floor(i/5),Math.floor((position.count-1-i)/5))*.8;
          const bed331=height(x,z);
          if(branch331){
            const shoulder331=Math.abs(i%5-2)*.5;
            const rise331=Math.min(.18,Math.max(.056,original331[i]-bed331));
            const depth331=rise331*(1.-shoulder331*shoulder331)-.042*shoulder331*shoulder331;
            position.setY(i,bed331+depth331);
            attr.setXY(i,depth331,end);
          }else attr.setXY(i,Q.Z2?y-bed331:1,Q.Z2?end:2);
        }
        if(branch331){position.needsUpdate=true;geo.computeBoundingSphere()}
        attr.needsUpdate=true;
        if(ok)surface.addEventListener('dispose',function refresh(){
          surface.removeEventListener('dispose',refresh);
          if(TERR.geometry!==surface&&forest.parent)sample(TERR.geometry);
        });
      }
      sample(TERR?.geometry);
    }
    for (const [RVc, W0] of (Q.RVS || [[Q.RV, 2.1]])) {
    let RVk = RVc; if (Q.Z2) { const e = RVc.findIndex(([x, z]) => HN(x, z) < SEA + .15); if (e > 2) RVk = RVc.slice(0, e + 1); }   /* 2026-12-07 z2：河口の先（海の底）に水の帯を描かない＝濁った筋を出さない */
    const cv = new THREE.CatmullRomCurve3(RVk.map(([x, z]) => new V3(x, 0, z))), N = Math.ceil(cv.getLength() / .8), pos = [], uvs = [], idx = [];
    for (let i = 0; i <= N; i++) { const t = i / N, p = cv.getPointAt(t), tg = cv.getTangentAt(t), nx = -tg.z, nz = tg.x, wv = W0 + .3 * Math.sin(t * 17);   /* r50 川を溝の底の細い線でなく、水をたたえた小川に */
      for (const s of [-1, 1]) { const ws = wv * (1 + .22 * Math.sin(t * 53 + s * 1.7) + .12 * Math.sin(t * 131 + s * 4.1)), x = p.x + nx * s * ws, z = p.z + nz * s * ws;   /* r51 岸の線をゆらす（まっすぐな帯にしない） */ let y = Infinity; for (let k = -2; k <= 2; k++) y = Math.min(y, HN(p.x + nx * k * .7, p.z + nz * k * .7)); pos.push(x, Q.Z2 ? Math.max(y + .8 - .4 * inTownW(p.x, p.z), SEA + .03) : y + .8 - .4 * inTownW(p.x, p.z), z); uvs.push(s * .5 + .5, t * cv.getLength()); }
      if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    { /* r56 町の中の小川は石の縁の水路に：両岸に不ぞろいな石を積み、水面を縁より下に（数 cm のゆらぎ・まっすぐな縁にしない） */
      const sp = [], L = cv.getLength(), M = Math.ceil(L / .5);
      for (let i = 0; i <= M; i++) { const t = i / M, p = cv.getPointAt(t); if (inTownW(p.x, p.z) < .5) continue; const tg = cv.getTangentAt(t), nx = -tg.z, nz = tg.x, wv = W0 + .3 * Math.sin(t * 17);
        let y = Infinity; for (let k = -2; k <= 2; k++) y = Math.min(y, HN(p.x + nx * k * .7, p.z + nz * k * .7)); const wy = y + .8 - .4 * inTownW(p.x, p.z);
        for (const s of [-1, 1]) { const ws = wv * (1 + .22 * Math.sin(t * 53 + s * 1.7) + .12 * Math.sin(t * 131 + s * 4.1)) + .12, x = p.x + nx * s * ws, z = p.z + nz * s * ws, top = (v => Q.Z2 ? Math.min(v, HN(x, z) + .12) : v)(Math.max(wy + .1, HN(x, z) + .01 + (Math.sin(i * 7.3 + s) * .025)));   /* z2 縁石を地面から 12 cm 以上出さない（浮き） */ sp.push([x, z, top, Math.min(wy - .2, HN(x, z) - .1), Math.atan2(tg.x, tg.z) + Math.sin(i * 3.1 + s * 2) * .12, i * 2 + (s > 0)]); } }
      if (sp.length) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), (() => { const ld = new THREE.TextureLoader(), tx = ld.load(T58 + "pbr_cobble_512.webp"), tn = ld.load(T58 + "pbr_rock_n_512.webp"); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ color: 0xc8c2b6, roughness: .95, map: tx, normalMap: tn, normalScale: new THREE.Vector2(.8, .8) }); })(), sp.length), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), cc = new THREE.Color();
        sp.forEach(([x, z, top, bot, ry, k], j) => { const h = Math.max(.2, top - bot), r = a => (Math.sin(k * 12.9898 + a * 78.233) * 43758.5453) % 1; qq.setFromEuler(new THREE.Euler(r(1) * .05, ry, r(2) * .05)); m4.compose(new V3(x, bot + h / 2, z), qq, new V3(.34 + Math.abs(r(3)) * .08, h, .5 + Math.abs(r(4)) * .16)); im.setMatrixAt(j, m4); im.setColorAt(j, cc.setHSL(.09, .06 + Math.abs(r(5)) * .05, .42 + Math.abs(r(6)) * .1)); });
        im.castShadow = false; im.receiveShadow = true; im.raycast = () => {}; forest.add(im); } }
    if(Q.Z2){
      const original=g.attributes.position,tex=g.attributes.uv;
      const verts=[],uv328=[],faces328=[];
      for(let j=0;j<original.count;j+=2){
        for(let k=0;k<=4;k++){
          const t=k*.25,x=original.getX(j)*(1-t)+original.getX(j+1)*t,z=original.getZ(j)*(1-t)+original.getZ(j+1)*t;
          verts.push(x,original.getY(j),z);uv328.push(t,tex.getY(j));
          if(k<4&&j+2<original.count){const a=j/2*5+k;faces328.push(a,a+5,a+1,a+1,a+5,a+6)}
        }
      }
      g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
      g.setAttribute("uv",new THREE.Float32BufferAttribute(uv328,2));
      g.deleteAttribute("normal");g.setIndex(faces328);
    }
    shoreDepth328(g,false,!!Q.Z2&&RVc===Q.Z2.STREAM);
    const mask248=new Uint8Array(g.attributes.position.count).fill(1);
    if(riverOpacity&&!river)mask248.fill(0);
    g.setAttribute("streamMix",new THREE.BufferAttribute(mask248,1));
    const rv_ = new THREE.Mesh(g, rm); rv_.renderOrder = 3; rv_.raycast = () => {}; forest.add(rv_); if (!river) river = rv_;
    }
    /* 12-02 湖：岸の形は index.html の LK と同じ（直線にしない）。水面は川と同じ材で、岸へ向けて浅く透ける */
    if (Q.LK) for (const [LC, LWv] of (Q.LKS || [[Q.LKC, Q.LW]])) { const [cx, cz, A, B, ro] = LC, c = Math.cos(ro), sn = Math.sin(ro), NA = 72, NR = 7, pos = [], uvs = [], idx = [];
      const rho = a => { let lo = .2, hi = 2; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2, ex = Math.cos(a) * m, ez = Math.sin(a) * m; (Q.LK(cx + (ex * A) * c - (ez * B) * sn, cz + (ex * A) * sn + (ez * B) * c, LC) < 1.04 ? lo = m : hi = m); } return lo; };
      const SH = Q.Z2 && LC === Q.LKC ? mainShore : null;   /* 2026-12-07 z2：水面の縁を地形の岸線（水面の高さの等高線）に合わせ、湖ぜんたいに水を張る */
      for (let j = 0; j < NA; j++) { const a = j / NA * TAU, r1 = SH ? 0 : rho(a); for (let i = 0; i <= NR; i++) { const f = i / NR; if (SH) { const [sx, sz] = SH[j], k = f * 1.04; pos.push(Q.Z2.LAKE.x + (sx - Q.Z2.LAKE.x) * k, LWv, Q.Z2.LAKE.z + (sz - Q.Z2.LAKE.z) * k); uvs.push(.5 + .5 * f, f * 6 + 40); continue; } const m = r1 * f, ex = Math.cos(a) * m * A, ez = Math.sin(a) * m * B; pos.push(cx + ex * c - ez * sn, LWv, cz + ex * sn + ez * c); uvs.push(.5 + .5 * f, (Math.sin(a) * m * B) * .6 + 40); } }
      for (let j = 0; j < NA; j++) { const j2 = (j + 1) % NA; for (let i = 0; i < NR; i++) { const a = j * (NR + 1) + i, b = j2 * (NR + 1) + i; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
      g.setAttribute("streamMix",new THREE.BufferAttribute(new Uint8Array(pos.length/3).fill(2),1));
      shoreDepth328(g,true);const lk = new THREE.Mesh(g, rm); lk.renderOrder = 3; lk.raycast = () => {}; forest.add(lk); }
  }
  /* 古い箱の家・館・右の島の円錐の木・平たい川は、新しい形ができたら隠す（地図の見え方を保つため、組み終わるまでは残す） */
  for (const o of window.__OLD || []) o.visible = false;
  /* 2026-11-30 起動を 2 秒に：地図の高さで見える形（木・町・地面の色・川）がそろった所で仮の島を消し、知らせる。
     足もとの草・野草・小石・落ち葉（地図の高さでは描かない）は、そのあとで組む */
  window.__yume.visible = true; window.__yume.visMs = performance.now() - t0; dispatchEvent(new CustomEvent("yume-visible"));
  (async () => {
  const tw343=performance.now();
  while(!swap343()&&performance.now()-tw343<8000)await new Promise(r=>setTimeout(r,60));
  if(!swap343())window.__yume.previewOnly=true;
  window.__yume.leaves = true; dispatchEvent(new CustomEvent("yume-leaves"));
  GROUND.prefetchTerr(T58);   /* r38：重い地面の写真（約 2 MB）は葉のあとで読む */
  })();
  /* 12-10 足もとの草・小石は地図の高さでは見えないので、画面が出てから組む（読み込みの詰まりを避ける） */
  if (window.__FLOAT) { const tw = performance.now(); while (!document.documentElement.classList.contains('ready') && performance.now() - tw < 6000) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 400)); }
  if (GM0) try {
    /* grass334 */
    if(Q.Z2&&grass&&GM0.path){
      const m=grass.instanceMatrix.array;
      for(let i=0;i<grass.count;i++){
        const offset=i*16,x=m[offset+12],z=m[offset+14];
        const reach334=Math.max(Math.abs(x+34)-36,Math.abs(z+1.5)-29.5);
        if(reach334>=7)continue;
        const distance334=GM0.path(x,z);
        if(distance334<=.06)continue;
        const u=clamp((distance334-.06)/.46,0,1);
        const gain334=1-.996*(1-clamp(reach334/7,0,1))*u*u*(3-2*u);
        for(const axis of [0,4,8])for(let j=0;j<3;j++)m[offset+axis+j]*=gain334;
      }
      grass.instanceMatrix.needsUpdate=true;
    }
    gstat = await GROUND.scatter(Q, GM0, { group: forest, slice, T02, okL: (x, z) => x < Q.sepX(z) - 1.5 && ok(x, z, "grass") && !inLot(x, z, .3), okR: (x, z, p) => rok(x, z, p), okT: (x, z, p) => false && x > Q.sepX(z) + Q.DX / 2 + 1 && HN(x, z) > SEA + 1 && !inLot(x, z, p) && TOWN.keepD(x, z) > p && TOWN.RR(x - Q.DX, z) < .5 });
  } catch (e) { console.error(e); }
/* root239 */
  const before357=Q.Z2&&river&&!Q.MOB&&Q.TERR.geometry.parameters?.widthSegments===175?new Map():null;
function bank238(group,repair=false,record357=null){
 const bound=[Infinity,-Infinity,Infinity,-Infinity],grid=new Map(),cell=3
 let plants=0,hidden=0,checked=0,triangles=0
 const samples=[]
 const key=(x,z)=>x*65536+z
 for(const o of group.children){
  const g=o.geometry
  if(o!==river||!o.material?.isShaderMaterial||o.renderOrder!==3||!o.material.uniforms?.uNt||!g?.index||g.attributes.position.count!==5*(g.index.count/24+1))continue
  const I=g.index.array,p=g.attributes.position.array
  for(let i=0;i<I.length;i+=3){
   const l=3*I[i],m=3*I[i+1],n=3*I[i+2],x=p[l],z=p[l+2],y=p[l+1]
   const ax=p[m]-x,az=p[m+2]-z,bx=p[n]-x,bz=p[n+2]-z,det=ax*bz-az*bx
   if(Math.abs(det)<1e-7)continue
   bound[0]=Math.min(bound[0],x,x+ax,x+bx);bound[1]=Math.max(bound[1],x,x+ax,x+bx)
   bound[2]=Math.min(bound[2],z,z+az,z+bz);bound[3]=Math.max(bound[3],z,z+az,z+bz)
   const t=[x,z,y,ax,az,bx,bz,p[m+1]-y,p[n+1]-y,1/det];
   const uv=g.attributes.uv?.array,dep=g.attributes.bank328?.array;
   if(uv&&dep)for(const j of [I[i],I[i+1],I[i+2]])t.push(uv[j*2],dep[j*2],dep[j*2+1]);triangles++
   for(let j=Math.floor((x+Math.min(0,ax,bx))/cell);j<=Math.floor((x+Math.max(0,ax,bx))/cell);j++)
    for(let k=Math.floor((z+Math.min(0,az,bz))/cell);k<=Math.floor((z+Math.max(0,az,bz))/cell);k++){
     const id=key(j,k)
     if(!grid.has(id))grid.set(id,[])
     grid.get(id).push(t)
    }
  }
 }
 for(const o of group.children){
  if(!o.isInstancedMesh||!(o.userData?.blade353===true||o.userData?.g===true||o.geometry?.parameters?.width===.03&&o.geometry.parameters.height===.42))continue
  const m=o.instanceMatrix.array
  let changed=false
  if(o.userData?.g&&o.userData?.c){
   const [cx,cz]=o.userData.c;
   if(cx<bound[0]-20||cx>bound[1]+20||cz<bound[2]-20||cz>bound[3]+20)continue
  }
  for(let i=0;i<o.count;i++){
   const k=16*i,x=m[k+12],y=m[k+13],z=m[k+14]
   plants++
   const list=grid.get(key(Math.floor(x/cell),Math.floor(z/cell)));if(!list)continue
   checked++
   let surface=-Infinity
   for(const t of list){
    const dx=x-t[0],dz=z-t[1],u=(dx*t[6]-dz*t[5])*t[9],v=(t[3]*dz-t[4]*dx)*t[9]
    if(u>=0&&v>=0&&u+v<=1){
     if(t.length===19){
      const a=1-u-v,tx=a*t[10]+u*t[13]+v*t[16],bed=a*t[11]+u*t[14]+v*t[17],lip=a*t[12]+u*t[15]+v*t[18];
      if(tx<=.012||tx>=.988||bed<=-.02||lip<=.1)continue;
      if(riverOpacity&&riverOpacity(x,z)<.001)continue;
     }
     surface=Math.max(surface,t[2]+u*t[7]+v*t[8]);
    }
   }
   const depth=surface-y-(o.userData?.g ? .03 : .02)
   if(!(depth>.015))continue
   if(!repair&&samples.length<8)samples.push([x,y,z,depth])
   hidden++
   if(repair){
    const gain=Math.max(.006,1-Math.min(1,(depth-.015)/.105))
    if(record357){
      if(!record357.has(o))record357.set(o,[]);
      record357.get(o).push(k,m.slice(k,k+12));
    }
    for(let j=0;j<3;j++)for(let l=0;l<3;l++)m[k+4*j+l]*=gain
    changed=true
   }
  }
  if(changed)o.instanceMatrix.needsUpdate=true
 }
 return {plants,triangles,checked,hidden,samples}
}

  if(Q.Z2&&river)bank238(forest,true,before357);
  if(before357){
    const surface357=Q.TERR.geometry;
    surface357.addEventListener('dispose',function finish357(){
      surface357.removeEventListener('dispose',finish357);
      if(Q.TERR.geometry!==surface357&&forest.parent){
        // Restore only matrices altered by river masking, retaining the path mask.
        for(const [o,entries] of before357){
          if(o.parent!==forest)continue;
          for(let i=0;i<entries.length;i+=2)o.instanceMatrix.array.set(entries[i+1],entries[i]);
          o.instanceMatrix.needsUpdate=true;
        }
        bank238(forest,true);
      }
      before357.clear();
    });
  }
  mk('scatter');

  /* ---- 動き：風の時間。高い所から見るとき（地図）は草を消して軽く */
  const clk = new THREE.Clock();
  /* 胡蝶島を歩くときは、sight の森のような明るい霞の空気に（地図と記録の地区では元の色） */
  const bg0 = S.background && S.background.isColor ? S.background.clone() : null, fg0 = S.fog ? S.fog.color.clone() : null, HAZE = new THREE.Color(0xaec3c2); let hz = 0;
  (function tick() { requestAnimationFrame(tick); const dt = Math.min(.05, clk.getDelta()) * (window.__tk || 1); U.uT.value += dt; if (river) river.material.uniforms.uT.value = U.uT.value; if (grass) grass.visible = cam.position.y < 45;
    const W = window.__walk, want = 0 /* 12-15 霞は出さない */ && W && W.on && cam.position.x < Q.sepX(cam.position.z) + Q.DX * .5 && Math.hypot((cam.position.x + 48) / 1.2, cam.position.z + 3) < 24 ? 1 : 0;   /* 12-02 霞は森の中だけ（山・湖・谷は遠くまで見通す） */ if (Math.abs(want - hz) > .001 || want) { hz += (want - hz) * Math.min(1, dt * 2.5);
      if (bg0 && S.background && S.background.isColor && !(window.__mirror && S.background === window.__mirror.sky)) S.background.copy(bg0).lerp(HAZE, hz); window.__yumeHaze = hz; if (fg0 && S.fog) S.fog.color.copy((window.__mirror && window.__mirror.fogC) || fg0).lerp(HAZE, hz);
      if (W && W.on && S.fog) { S.fog.near = lerp(W.fogN ?? 25, 9, hz); S.fog.far = lerp(W.fogF ?? (MOB ? 92 : 110), MOB ? 70 : 92, hz); } } })();
  mk('end'); const ms = performance.now() - t0;
  const prev = window.__yume || {};
  window.__yume = Object.assign(prev, { HN: Q.HN, ms, townMs, trees: placed.length, streetTrees: TP.trees.length, houses: TB.houses, cards: Object.values(cards).reduce((a, b) => a + b.length, 0), grass: grass ? grass.count : 0, ground: gstat, group: forest,
    keepClear: TOWN.KEEP, colliders: CO, collidersReady: true, plan: TP, stats: [TOWN.plan.stats, TOWN.plan.statsL] });
  dispatchEvent(new CustomEvent("yume-ready", { detail: window.__yume }));
  return window.__yume;
}
