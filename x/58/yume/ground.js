/* 地面（2026-11-30 夜）── 一枚の写真で塗らず、場所ごとに混ぜる。
   ・層＝草（Poly Haven leafy_grass・aerial_grass_rock）／落ち葉（forest_leaves_02）／土（park_dirt）／砂利（gravel_floor_02）／
     泥（brown_mud_02）／苔まじりの林床（forest_ground_04）／砂（x/02 sand_grit）／岩（x/02 rock_surface）。すべて CC0。
     色・法線・粗さを一枚の帯にまとめた x/58/tex/g_col.webp・g_nr.webp（法線 xy＋粗さ）を、配列のテクスチャにして混ぜる。
   ・混ぜ方＝木の下（樹冠の影）・道の真ん中と縁・水の近く・斜面・町の路地を、1 m 目の地図（mask）に描き、ゆらぎ（noise）で境目を崩す。
   ・その上に、草・野草・小石・落ち葉を、まばらに群れで置く。季節は x/02 の森と同じ夏のはじめ（7 月ごろ）。
     野草は日本の身近な種だけ：オオバコ・カタバミ・シロツメクサ・ヒメジョオン・ススキ（穂はまだ出ない）・ドクダミ・ツユクサ・エノコログサ。
     ハルジオン（花は 4〜6 月）は 7 月には咲き終わるので置かない。絵は種の形（葉のつき方・花の形と色）を描き起こしたもの。
   ・落ち葉は前の秋の葉が林床に残ったもの（茶色）に、少し青い葉。
   ・軽さ＝スマホは数を減らし、近くの群れだけ描く（24 m 四方の区画ごとに、遠い区画を消す）。 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rockGeo } from "/x/02/nature.js?v=20261105s";

const TAU = Math.PI * 2, V3 = THREE.Vector3, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(5150721), rr = (a, b) => a + (b - a) * R();
/* 値のゆらぎ（JS と GLSL で同じ形） */
const hsh = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hsh(i, j) * (1 - u) + hsh(i + 1, j) * u) * (1 - v) + (hsh(i, j + 1) * (1 - u) + hsh(i + 1, j + 1) * u) * v; };
const fb = (x, z) => vn(x, z) * .6 + vn(x * 2.1 + 5, z * 2.1 + 3) * .3 + vn(x * 4.3 + 1, z * 4.3 + 9) * .1;

const X0 = -260, Z0 = -235, MW = 345, MH = 465; /* 1 m 目（12-02 島を広げたので枠も広げた） */
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - ax - dx * t, z - az - dz * t); };

/* ---- 1 m 目の地図：R＝樹冠・G＝踏み跡（道の真ん中ほど 1）・B＝町の路地と砂利・A＝湿り */
export async function makeMask(Q, trees, lots) {
  let tq = performance.now(); const yq = async () => { if (performance.now() - tq > (window.__yume && window.__yume.visible && !window.__FLOAT ? 8 : 40)) { await (window.__hid && window.__hid() ? new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }) : new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)))); tq = performance.now(); } };
  const { HN, SEA, sepX, DX, riverD } = Q, N = MW * MH, can = new Float32Array(N), pth = new Float32Array(N), urb = new Float32Array(N), wet = new Float32Array(N);
  for (const [x, z, s] of trees) { const r = 3.2 * (s || 1), ri = Math.ceil(r * 1.6), ci = Math.round(x - X0), cj = Math.round(z - Z0);
    for (let j = cj - ri; j <= cj + ri; j++) for (let i = ci - ri; i <= ci + ri; i++) { if (i < 0 || j < 0 || i >= MW || j >= MH) continue; const d = Math.hypot(i + X0 - x, j + Z0 - z) / r; if (d < 1.6) can[j * MW + i] += Math.exp(-d * d * 1.3) * .75; } }
  for (const l of lots) { const pad = l.isle ? 4.5 : 2.2, ci = Math.round(l.x - X0), cj = Math.round(l.z - Z0), ri = Math.ceil(Math.max(l.hx, l.hz) + pad + 1);
    for (let j = cj - ri; j <= cj + ri; j++) for (let i = ci - ri; i <= ci + ri; i++) { if (i < 0 || j < 0 || i >= MW || j >= MH) continue; const x = i + X0, z = j + Z0;
      const d = Math.hypot(Math.max(Math.abs(x - l.x) - l.hx, 0), Math.max(Math.abs(z - l.z) - l.hz, 0)); const v = d < .3 ? .0 : sst(pad, pad * .35, d); urb[j * MW + i] = Math.max(urb[j * MW + i], v); } }
  /* 参道（大宮）＝玉砂利。sando の並木の中心の線 */
  const sd = (Q.sando || []), sx0 = 27, sz0 = -14, sx1 = 35, sz1 = -12, sR = sx0 > sepX(sz0) ? DX : 0;
  /* 胡蝶島をめぐる輪の道（index.html の ringP）＝踏まれた土の道として地面に描く */
  const RG = []; if (Q.Z2) { for (const sg of [...Q.Z2.PATHS, ...Q.Z2.STREETS]) for (let q = 0; q + 1 < sg.length; q++) RG.push(sg[q][0], sg[q][1], sg[q + 1][0], sg[q + 1][1]); } else for (const sg of [...(window.__RING || []), ...(window.__ROADS || []).slice(0, 2).filter(r => r.length && r[0][0] < sepX(r[0][1]))]) for (let q = 0; q + 1 < sg.length; q++) RG.push(sg[q][0], sg[q][1], sg[q + 1][0], sg[q + 1][1]);
  const RN = []; if (!Q.Z2) for (const sg of (window.__ROADS || []).slice(2)) for (let q = 0; q + 1 < sg.length; q++) RN.push(sg[q][0], sg[q][1], sg[q + 1][0], sg[q + 1][1]);
  /* 高さと川までの距離は 2 m 目で引いて間をならす（濡れの塗り分けにだけ使う。起動を軽く 2026-12-01） */
  const CW = (MW >> 1) + 2, CH = (MH >> 1) + 2, cY = new Float32Array(CW * CH), cRa = new Float32Array(CW * CH), cRb = new Float32Array(CW * CH);
  for (let b = 0; b < CH; b++) { await yq(); for (let a = 0; a < CW; a++) { const x = a * 2 + X0, z = b * 2 + Z0, q = b * CW + a; cY[q] = HN(x, z); cRa[q] = riverD(x, z); cRb[q] = riverD(x - DX, z); } }
  /* 12-10 起動を速く：道までの距離を、画素ごとに全部の線を調べるのでなく、線ごとにその近くの画素だけ塗る（結果は同じ） */
  const segMin = (S_, lim) => { if (!S_.length) return null; const M_ = new Float32Array(N).fill(9); for (let r = 0; r < S_.length; r += 4) { const ax = S_[r], az = S_[r + 1], bx = S_[r + 2], bz = S_[r + 3];
      const i0 = Math.max(0, Math.floor(Math.min(ax, bx) - lim - X0)), i1 = Math.min(MW - 1, Math.ceil(Math.max(ax, bx) + lim - X0)), j0 = Math.max(0, Math.floor(Math.min(az, bz) - lim - Z0)), j1 = Math.min(MH - 1, Math.ceil(Math.max(az, bz) + lim - Z0));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i + X0, z = j + Z0; if (Math.abs(x - ax) > 6 && Math.abs(x - bx) > 6) continue; const dd = segD(x, z, ax, az, bx, bz), k = j * MW + i; if (dd < M_[k]) M_[k] = dd; } } return M_; };
  const RGm = segMin(RG, 2), RNm = segMin(RN, 1.6);
  const cs = (A, x, z) => { const fx = (x - X0) / 2, fz = (z - Z0) / 2, a = Math.min(CW - 2, fx | 0), b = Math.min(CH - 2, fz | 0), u = fx - a, v = fz - b, q = b * CW + a; return (A[q] * (1 - u) + A[q + 1] * u) * (1 - v) + (A[q + CW] * (1 - u) + A[q + CW + 1] * u) * v; };
  for (let j = 0; j < MH; j++) { await yq(); for (let i = 0; i < MW; i++) {
    const x = i + X0, z = j + Z0, k = j * MW + i, L = x < sepX(z) + DX * .5;
    let p = 0;
    if (L && !Q.Z2) { /* 森の小道（yok と同じ線）・町の二本の通りと広場 */
      if (x > -56 && x < sepX(z) - 1) p = Math.max(p, sst(1.5, .25, Math.abs(z - (-2 + (x + 48) * .2 + Math.sin(x * .83) * .14 + Math.sin(x * 2.3 + 1) * .05))) * sst(-56, -52.5, x));   /* 12-02 r39 本人「道路の形状がおかしい」：まっすぐの線をやめ数 cm〜十数 cm ゆらす・森の端で途切れず薄れて消える */
      if (Math.hypot(x + 6, z - 6) < 32) { p = Math.max(p, sst(2.6, 1, Math.abs(z - 6 - Math.sin(x * 1.1) * .08 - Math.sin(x * .37) * .12)), sst(2.6, 1, Math.abs(x + 5 - Math.sin(z * 1.3) * .08 - Math.sin(z * .41) * .12)), sst(6.5, 4.5, Math.hypot(x + 6, z - 6)), sst(5.2, 3.6, Math.hypot(x + 30 + Math.sin(z * .7) * .3, z - 6))); }   /* 12-02 西の広場 */
    } else if (sd.length) { const d = segD(x, z, sx0 + sR, sz0, sx1 + sR, sz1); if (d < 2.4) urb[k] = Math.max(urb[k], sst(1.9, .9, d)); }
    if (RGm) { const dm = RGm[k]; if (dm < 2) p = Math.max(p, sst(1.15, .2, dm) * .92); }
    if (RNm) { const dm = RNm[k]; if (dm < 1.6) p = Math.max(p, sst(.9, .15, dm) * .38); }   /* 12-02 r47 広げた陸の道は薄い踏み跡（黒い筋に見えた） */
    pth[k] = p;
    const y = cs(cY, x, z), rv = cs(L ? cRa : cRb, x, z);
    wet[k] = Math.max(sst(4.5, 1.2, rv), sst(SEA + 2.2, SEA + 1.1, y) * .6, (Q.Z2 ? 0 : sst(10, 4, Math.hypot((x + 22) / 1.3, z - 26))));
    can[k] = Math.min(1, can[k]);
  } }
  const d = new Uint8Array(N * 4); for (let k = 0; k < N; k++) { d[k * 4] = can[k] * 255; d[k * 4 + 1] = pth[k] * 255; d[k * 4 + 2] = urb[k] * 255; d[k * 4 + 3] = wet[k] * 255; }
  const tx = new THREE.DataTexture(d, MW, MH); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true;
  const at = (A, x, z) => { const fx = clamp(x - X0, 0, MW - 1.001), fz = clamp(z - Z0, 0, MH - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * MW + i;
    return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + MW] * (1 - u) + A[k + MW + 1] * u) * v; };
  return { tx, can: (x, z) => at(can, x, z), path: (x, z) => at(pth, x, z), urb: (x, z) => at(urb, x, z), wet: (x, z) => at(wet, x, z) };
}

/* ---- 配列のテクスチャ（帯の写真を層に分ける） */
async function arrayTex(url, layers, srgb, fast) {
  const img = await createImageBitmap(await (await fetch(url)).blob());   /* 12-16 画をほどくのは裏で（前は最初の一枚を描く時に 0.1 秒ほど画面が止まった） */
  const W = img.width, H = img.height / layers, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true });
  /* 一度に読むと長く止まるので、層ごとに分けて読む */
  const N4 = W * img.height * 4, data = new Uint8Array(N4); for (let l = 0; l < layers; l++) { g.clearRect(0, 0, W, H); g.drawImage(img, 0, l * H, W, H, 0, 0, W, H); data.set(g.getImageData(0, 0, W, H).data, l * W * H * 4); if (!fast) await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); } img.close();
  const t = new THREE.DataArrayTexture(data, W, H, layers); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}

/* ---- 地面の材質：両島に。島の色（頂点の色）は少しだけ残し、写真の色ときめ・凹凸・粗さで描く */
let _pT = null; /* 地面の写真は早めに読みはじめる（起動を軽く 2026-12-01） */
export function prefetchTerr(T58) { const S = window.__FLOAT ? "_s" : ""; /* 12-10 地図（宙に浮かぶ島）では地面の写真は半分の大きさ（2 MB → 0.37 MB）で、層ごとに待たずに読む */ return _pT || (_pT = Promise.all([arrayTex(T58 + "g_col" + S + ".webp?v=1", 9, true, !!S), arrayTex(T58 + "g_nr" + S + ".webp?v=1", 9, false, !!S)])); }
export async function applyTerrain(Q, M, T58) {
  const { TERR, SEA, MOB, sepX, DX } = Q; if (!TERR) return;
  const [gCol, gNr] = await prefetchTerr(T58);
  const P = TERR.geometry.attributes.position, uk = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) uk[i] = clamp((P.getX(i) - sepX(P.getZ(i)) - DX * .5) / 6, 0, 1);
  TERR.geometry.setAttribute("aUtsu", new THREE.BufferAttribute(uk, 1));
  /* 2026-11-30 町の舗装＝CC0 の写真（Poly Haven asphalt_04・concrete_pavers_02 ＝ x/02/tex。台帳 M-1015） */
  const T02 = T58.replace(/\/x\/58\/tex\/$/, "/x/02/tex/"), LD = new THREE.TextureLoader(), lt = (u, srgb) => { const t = LD.load(T02 + u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const tAs = lt("city_asphalt.webp", true), tAsN = lt("city_asphalt_n.webp"), tPv = (() => { const t = LD.load(T58 + "pbr_cobble_512.webp"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t; })(); /* 辻＝石畳（Poly Haven cobblestone_floor_08・CC0・台帳 M-1100） */
  const GU = { tAs: { value: tAs }, tAsN: { value: tAsN }, tPv: { value: tPv }, gCol: { value: gCol }, gNr: { value: gNr }, gMask: { value: M.tx }, uSea: { value: SEA }, uSd: { value: new THREE.Vector4(27 + (27 > sepX(-14) ? DX : 0), -14, 35 + (27 > sepX(-14) ? DX : 0), -12) }, uM0: { value: new THREE.Vector4(X0, Z0, MW, MH) }, uFl: { value: window.__FLOAT ? 1 : 0 }, uNt: { value: 0 }, uT: { value: 0 } }; window.__GU = GU;
  const mt = TERR.material, pre = mt.clone(); pre.onBeforeCompile = mt.onBeforeCompile; pre.customProgramCacheKey = mt.customProgramCacheKey; TERR.material = pre; /* 組み立てがすむまで前の材質で見せる */
  mt.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, GU);
    sh.uniforms.uTide322=window.__qw?.WU?.t||GU.uT;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aUtsu; varying float vUtsu; varying vec3 vGW; varying vec3 vGN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvUtsu = aUtsu; vGW = (modelMatrix * vec4(position,1.)).xyz; vGN = normalize(mat3(modelMatrix) * normal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
precision highp sampler2DArray;
uniform sampler2DArray gCol, gNr; uniform sampler2D gMask, tAs, tAsN, tPv; float rdN_ = 0.; vec2 rdNv_ = vec2(0.); uniform float uTide322; uniform float uSea; uniform vec4 uSd; uniform vec4 uM0; uniform float uFl; uniform float uT; uniform float uNt; varying float vUtsu; varying vec3 vGW; varying vec3 vGN;
float h_(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn_(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3.-2.*f); return mix(mix(h_(i), h_(i+vec2(1,0)), u.x), mix(h_(i+vec2(0,1)), h_(i+vec2(1,1)), u.x), u.y); }
float fb_(vec2 p){ return vn_(p)*.6 + vn_(p*2.1+vec2(5,3))*.3 + vn_(p*4.3+vec2(1,9))*.1; }
vec3 gA_ = vec3(0.); vec3 gN_ = vec3(0.); float gR_ = .9; float gNf_ = 1.; float gB_ = 0.;
/* 層を重ねる：写真の明るさで境目を少し噛ませる（高い所が先に出る） */
void lay_(float L, float sc, vec2 q, float w){ if (w < .004) return; vec2 u = q / sc; vec3 c = texture(gCol, vec3(u, L), gB_).rgb; /* 2026-12-07 本人「幾何学的なもよう」：遠くは写真の細かな格子を溶かし、同じ写真の繰り返しは大きなむらで崩す */ c *= .84 + .32 * fb_(q * (.17 + .013 * L) + L * 7.3); c = mix(c, vec3(dot(c, vec3(.33))), .0); if (L == 3.) c *= vec3(.66, .62, .55); if (L == 6.) c *= vec3(.95, .9, .8); vec3 n = gNf_ > .01 ? texture(gNr, vec3(u, L), gB_ + 1.).rgb : vec3(.5, .5, .88); /* 遠くは凹凸の読みを省く */
  float hh = dot(c, vec3(.3,.59,.11)); float k = clamp((w - .5) * 2.2 + .5 + (hh - .35) * .9 * (1. - abs(w*2.-1.)), 0., 1.);
  gA_ = mix(gA_, c, k); gN_ = mix(gN_, vec3(n.xy * 2. - 1., 0.), k); gR_ = mix(gR_, n.z, k); }`)
      .replace("#include <map_fragment>", `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv ); diffuseColor *= mix(sampledDiffuseColor, vec4(1.), 1.);
#endif
{
  vec2 q = vGW.xz; vec4 mk = texture2D(gMask, (q - uM0.xy + .5) / uM0.zw);
  float n1 = fb_(q * .23), n2 = fb_(q * .9 + 17.), n3 = fb_(q * .06 + 3.);
  float can = smoothstep(.18, .62, mk.r + (n1 - .5) * .45), pth = mk.g, urb = mk.b, wet = mk.a;
  float sl = 1. - vGN.y;
  float dC_ = length(cameraPosition - vGW), nf_ = 1. - smoothstep(55., 105., dC_); /* 遠くは細かな層を省く（霞の中で見えない） */
  gNf_ = 1. - smoothstep(45., 95., dC_); gB_ = smoothstep(14., 70., dC_) * 3.2;
  /* 地：日なたの草（二種の草の写真を大きなゆらぎで入れかえ、回した UV で繰り返しを消す） */
  vec2 qr = mat2(.8, -.6, .6, .8) * q;
  lay_(0., 2.6, q, 1.); lay_(8., 4.2, qr, smoothstep(.4, .7, n3));
  { vec3 c2 = texture(gCol, vec3(qr / 9.5, 0.)).rgb; gA_ = mix(gA_, gA_ * (c2 / max(dot(c2, vec3(.33)), .05)) * .33 * 1.2 + gA_ * .6, .35); }
  /* 日なたの裸地のつぎ（草の切れ目） */
  lay_(2., 2.5, qr, smoothstep(.82, .92, n2) * (1. - can) * .45 * nf_);   /* 12-06 本人：裸地を減らす */
  /* 木の下＝落ち葉、湿って暗い所に苔まじりの林床、ところどころ土 */
  lay_(1., 2.3, q, can);
  lay_(5., 3., qr, can * smoothstep(.5, .72, n2 * .7 + wet * .45 + (n1 - .5) * .3));
  lay_(2., 2.5, q, can * smoothstep(.78, .9, n1) * .4 * nf_);
  /* 道：縁は草が薄くなり（土の地がのぞく）、真ん中は踏まれた土。ところどころ砂利 */
  float trod_ = 0.; float pe = smoothstep(.08, .5, pth + (n2 - .5) * .35), pc = smoothstep(.45, .8, pth + (n1 - .5) * .3);
  lay_(2., 2.4, q, pe * .55 + pc * .5);
  lay_(3., 1.7, q, pc * smoothstep(.4, .95, n2) * .55 * nf_ * (1. - can));   /* 2026-11-30 r18：砂利のかたまりが灰色の染みに見えた＝縁をなだらかに・薄く */
  /* 林の中の道＝踏まれた土に落ち葉と苔が寄る（2026-11-30 r13：明るい板に見えた） */
  lay_(1., 2.1, qr, pe * can * smoothstep(.3, .7, n1 + (n2 - .5) * .5) * .85);
  lay_(5., 2.8, q, pe * can * smoothstep(.55, .8, n2) * .6);
  trod_ = pc * .45 + pe * .2;
  /* 町の路地・参道＝砂利と締まった土（記録の地区は路地が多い） */
  float ub = smoothstep(.1, .6, urb + (n2 - .5) * .3);
  lay_(2., 2.4, qr, ub * (1. - smoothstep(.6, .9, n1)) * .45);
  lay_(3., 1.6, q, ub * smoothstep(.35, .6, urb + (n1 - .5) * .4));
  /* 水の近く＝泥、浜＝砂 */
  lay_(4., 2.6, q, smoothstep(.35, .8, wet + (n1 - .5) * .35) * (1. - (1.-smoothstep(uSea + .7, uSea + 1.2, vGW.y))));
  float snd_ = (1.-smoothstep(uSea + .55, uSea + 1.15, vGW.y + (n2 - .5) * .25)) * (1. - smoothstep(.2, .34, sl)); { float bay_ = 1. - smoothstep(9., 17., length(vGW.xz - vec2(33., 28.)) * .8 + (n1 - .5) * 3.); snd_ = max(snd_, (1.-smoothstep(uSea + 1.8, uSea + 3.4, vGW.y + (n2 - .5) * .4)) * bay_ * (1. - smoothstep(.2, .34, sl))); } lay_(6., 2.6, q, snd_);   /* 12-10 本人「浜をもっと砂地に」：湾の奥の浜は後ろの浜堤まで砂 */   /* 12-08 浜は崖にのぼらない */
  /* 12-01 r25 P2：水際が一直線に見えた＝波が寄せた跡の濡れた帯を、ゆらぐ縁で（暗く・少し艶） */
  { float wv = (n1 - .5) * .32 + sin(vGW.x * .7 + n2 * 5.) * .07 + sin(vGW.z * 1.3 + n1 * 3.) * .05;
    float wb = (1.-smoothstep(uSea + .18 + wv, uSea + .55 + wv, vGW.y)) * (1. - smoothstep(.15, .3, sl)); gA_ *= 1. - .32 * wb;
    float ln = (1.-smoothstep(0., .06, abs(vGW.y - (uSea + .5 + wv)))) * (1. - smoothstep(.15, .3, sl)) * smoothstep(.45, .7, n2); gA_ = mix(gA_, gA_ * .8 + .08, ln * .5); }
  /* 斜面＝崩れた土、急な所＝岩 */
  lay_(2., 2.5, qr, smoothstep(.2, .32, sl + (n1 - .5) * .1) * .5);
  lay_(7., 3., q, smoothstep(.13, .26, sl + (n2 - .5) * .1));   /* 12-08 写実：急な斜面と崖は岩肌が出る（ジオラマの草の斜面に見えた） */
  lay_(7., 1.4, qr, smoothstep(.1, .2, sl + (n1 - .5) * .12) * (1.-smoothstep(uSea + 1., uSea + 4., vGW.y)) * .7);   /* 海ぎわの斜面は波と潮風で岩が露出 */
  /* 2026-11-30 道の写実（実物の踏み分け道・砂利道の写真と見比べ）：細かな砂利の粒の明暗・縁の湿り・轍の筋 */
  { float gr = fb_(q * 14.) , gr2 = fb_(q * 31. + 5.); float onP = max(pc, ub * .8) * nf_;
    gA_ *= 1. + onP * ((gr - .5) * .35 + smoothstep(.72, .9, gr2) * .35 - smoothstep(.1, .28, gr2) * .25);
    gA_ *= 1. - .18 * pe * (1. - pc) * smoothstep(.4, .7, n1);
    float rut = pc * (1. - can) * smoothstep(.45, .5, abs(fract(fb_(q * .5) * 3.) - .5)) * .12 * nf_; gA_ *= 1. - rut; }
  /* 実の明るさ（線形の反射率）にそろえる：土 .15〜.25・林床 .1〜.18。明るすぎる写真の層を抑える */
  { float Lm = dot(gA_, vec3(.2126,.7152,.0722)); float cap = mix(.24, .2, can) * (1. - trod_ * .25) * (1. - .3 * ub); cap = mix(cap, .27, snd_); if (Lm > cap) gA_ *= cap / Lm;
    { /* 12-09 歩く画面も：白っぽい地を写実の草・土・石の色へ（写真のきめは明暗として残す）。 本人：地図の島を裸地だらけにしない＝離れて見たときの植生（草地・低木のやぶ・林の濃淡・岩肌）。強調しない実の反射率 */
      float land = smoothstep(uSea + .75, uSea + 1.35, vGW.y) * (1. - smoothstep(.2, .34, sl)) * (1. - ub * .8) * (1. - pc * .75);
      float pa = fb_(q * .11 + 40.), pb = fb_(q * .42 + 70.), pg = fb_(q * 1.6 + 9.);
      vec3 meadow = mix(vec3(.085, .13, .045), vec3(.13, .15, .065), pb);
      vec3 scrub = mix(vec3(.035, .07, .028), vec3(.055, .085, .035), pb);
      vec3 veg = mix(meadow, scrub, smoothstep(.42, .66, pa + can * .45 + wet * .15));
      veg = mix(veg, vec3(.12, .11, .08), smoothstep(.78, .9, pb) * .5);   /* ところどころ枯れ草 */
      veg *= .82 + .36 * pg;
      float dl_ = clamp(dot(gA_, vec3(.2126,.7152,.0722)) / .14, .55, 1.6); if (uFl < .5) veg *= dl_;
      gA_ = mix(gA_, veg, land * mix(.7, .82, uFl));
      gA_ *= 1. - .2 * smoothstep(.56, .74, fb_(q * .022 + uT * vec2(.011, .005)));   /* 12-09 本人：雲の影がゆっくり島を渡る（昼の光のまま） */
      gA_ = mix(gA_, vec3(.15, .145, .13) * (.78 + .45 * n2), smoothstep(.2, .36, sl + (n1 - .5) * .12) * .55); } gA_ = mix(gA_, vec3(.62, .55, .43) * (.82 + .36 * n2) * (.8 + .4 * fb_(q * 4.7)) * (.9 + .2 * vn_(q * 61.)) * (.94 + .12 * vn_(q * 23. + 7.)), snd_ * .95); gA_ = mix(gA_, vec3(.36, .32, .26) * (.85 + .3 * n1), snd_ * (1.-smoothstep(uSea + .26, uSea + 1.18, vGW.y + (n2-.5)*.23 + (n1-.5)*.16)) * .85); { float sp_ = vn_(q * 17.) * vn_(q * 41. + 3.); gA_ *= 1. + snd_ * (smoothstep(.55, .9, sp_) * .28 - (1.-smoothstep(.05, .35, sp_)) * .18);   /* 12-11 砂の粒：明るい石英と暗い粒のまだら */
    gA_ *= 1. + snd_ * ((vn_(q * 9. + 2.) - .5) * .16 + (vn_(q * vec2(3.1, 7.7) + fb_(q * .8) * 5.) - .5) * .2); }   /* 12-11 風紋のむら */ gA_ = mix(gA_, gA_ * vec3(1.05, .98, .84), snd_ * .8); }
  { /* sand311 */ float sw_ = 1.-smoothstep(uSea - .2, uSea + 1.8 + (n1 - .5) * .6, vGW.y); gA_ = mix(gA_, gA_ * vec3(.5, .55, .56), sw_ * .9); gA_ = mix(gA_, vec3(.05, .11, .11), (1.-smoothstep(uSea - 1.5, uSea + .1, vGW.y)) * .9); }   /* 12-08 水ぎわ：乾いた砂→濡れた砂→浅瀬の色へなじませ、縁の線を消す */   /* 12-08 浜の砂は乾くと明るい（反射率 約 .3〜.4）・やや黄みの灰 */
  /* swash322 */
  {
    float pixels327=max(fwidth(q.x),fwidth(q.y));
    float sharp327=1.-smoothstep(.013,.049,pixels327);
    float near322=1.-smoothstep(5.,19.,length(cameraPosition-vGW));
    float beach322=1.-smoothstep(12.,19.,length(q-vec2(36.,25.)));
    float h322=vGW.y-uSea;
    if(near322*beach322*snd_>.001&&h322>-.12&&h322<1.){
      float t322=uTide322;
      float run322=.05+.04*sin(t322*.45+dot(q,vec2(.05,.04)))+.012*sin(t322*1.1+q.y*.3);
      float reach322=.18+2.65*max(.012,run322)+.13*(n1-.5)+.04*(n2-.5);
      float sand322=near322*beach322*snd_*smoothstep(-.12,.02,h322);
      float film322=(1.-smoothstep(reach322-.08,reach322+.27,h322))*sand322;
      gA_*=mix(vec3(1.),vec3(.77,.83,.86),film322);
      gR_=mix(gR_,.46,film322*.65);
      /* net325: broken lace on the receding side of the wave */
      float advance325=max(.012,run322);
      float wetEdge325=h322-(.019+1.86*advance325+.061*(n2-.5)+.026*(n1-.5));
      float range325=length(cameraPosition-vGW);
      if(abs(wetEdge325)<.146&&range325<11.&&sharp327>.001){
        vec2 unit325=vec2(.78086881,.62469505);
        vec2 uv325=vec2(dot(q,unit325),dot(q,vec2(-unit325.y,unit325.x)));
        float drift325=(advance325-.05)*5.4;
        float cells325=vn_(vec2((uv325.x+drift325)*12.,uv325.y*19.)+n1*1.8);
        float front325=1.-smoothstep(.005,.035,abs(wetEdge325));
        float threads325=1.-smoothstep(.024,.105,abs(cells325-.49));
        float trail325=smoothstep(.0,.024,wetEdge325)*(1.-smoothstep(.055,.146,wetEdge325));
        float tips325=front325*smoothstep(.54,.83,cells325+.21*(n2-.5));
        float foam325=max(tips325,threads325*trail325*.42);
        float weight325=sharp327*foam325*sand322*(1.-smoothstep(.18,.31,sl))*(1.-smoothstep(4.,11.,range325));
        gA_=mix(gA_,vec3(.64,.70,.67),weight325*.64);
      }

    }
  }
  /* 2026-11-30 町の通り＝舗装（実物の写真と見比べ：古いアスファルトの反射率 約 .10〜.12・縁石のコンクリート 約 .3・
     側溝の蓋は濡れて暗い・白線は擦れて .45 ほど・マンホールの鉄蓋 約 .07）。二本の通り（z=6・x=-5）の幅 約 5.4 m（r24 で広げた） */
  if (${Q.Z2 ? "false && " : ""}vUtsu < .5 && length(q - vec2(-6., 6.)) < 19.5) {   /* 12-07 3 巡目：z2 では旧い町の舗装の円を描かない（歩く画面の地面に薄茶色の楕円が出ていた） */
    float dA = abs(q.y - 6.), dB = abs(q.x + 5.), dR = min(dA, dB), al = dA < dB ? q.x : q.y; /* al＝通りにそった距離 */
    float fade = 1. - smoothstep(14.5, 17.5, length(q - vec2(-6., 6.)) + (fb_(q * 1.7) - .5) * 2.4); /* 舗装の終わり：欠けた縁がほどけて土の道へ（r20） */
    float pz = 1. - smoothstep(6.2, 6.6, length(q - vec2(-6., 6.)) + (fb_(q * 1.3) - .5) * .5);                       /* 辻の広場＝敷石 */
    vec2 ua = q / 3.2; vec3 asp = texture2D(tAs, ua).rgb; asp *= .11 / max(dot(asp, vec3(.2126,.7152,.0722)), .02);
    asp *= .9 + .22 * fb_(q * .35) - .1 * smoothstep(.6, .8, fb_(q * 1.3 + 4.));            /* 継ぎはぎ・油じみ・日に焼けたむら */
    asp *= 1. + .12 * smoothstep(.55, .25, abs(dR - 1.35)) * fb_(vec2(al * .7, 3.));            /* 轍＝タイヤの通る筋が少し明るく磨かれる */
    { float pt = step(.62, fb_(q * .18 + 11.)); asp *= mix(1., .72, pt);                                  /* 掘り返しの継ぎはぎ（新しい舗装は暗い） */
      float pe2 = abs(fb_(q * .18 + 11.) - .62); asp *= 1. - .35 * smoothstep(.012, 0., pe2);            /* 継ぎはぎの縁のシール */
      float ck = abs(fb_(q * 1.1 + 2.) - .5); asp *= 1. - .45 * smoothstep(.018, 0., ck) * step(.45, fb_(q * .4)); /* ひび割れ */
      float jt = abs(fract(al / 12.) - .5); asp *= 1. - .25 * smoothstep(.006, 0., jt - .494) ; }
    { float wt = smoothstep(.55, .8, fb_(q * .45 + 30.)) * (1. - smoothstep(1., 2.2, dR)); asp *= 1. - .28 * wt;   /* 水の引いた跡（道の中ほど・暗く） */
      float rz = smoothstep(.45, .1, abs(dR - 1.4)); asp *= 1. - .1 * rz * fb_(q * 3.);                                 /* 轍の凹みにたまる汚れ */
      asp *= .85 + .3 * fb_(q * 6. + 2.); asp = mix(asp, asp * vec3(1.06, 1., .92), smoothstep(.4, .8, fb_(q * .25 + 8.))); } /* 骨材の粒の明暗・色のむら */
    float lw_ = (fb_(vec2(al * .28, 5.)) - .5) * .09 + (fb_(vec2(al * 1.7, 9.)) - .5) * .02; float ln = smoothstep(.1 + .02 * fb_(vec2(al * .9, 2.)), .05, abs(dR + lw_ - 2.4)) * smoothstep(.25, .55, fb_(vec2(al * 2.2, dR * 9.)) + .2) * step(dR, 2.6); /* 外側線：かすれ */
    asp = mix(asp, vec3(.43, .43, .41) * (.8 + .3 * fb_(q * 6.)), ln * .85);
    float cbi_ = floor(al / .6), cbh_ = fract(sin(cbi_ * 12.9898) * 43758.55), cbo_ = (cbh_ - .5) * .05, cbj_ = fract(al / .6); vec3 cb = vec3(.3, .29, .27) * (.85 + .25 * fb_(q * 5.)) * (.88 + .22 * fract(cbh_ * 7.31)) * (1. - .4 * smoothstep(.03, 0., min(cbj_, 1. - cbj_)));   /* r37：縁石は 60 cm ごとに一つずつ、ずれと色むら */ cb *= 1. - .3 * smoothstep(.3, .9, fb_(vec2(al * 3., 7.)));  /* 縁石（汚れ） */
    float gw = fract(al / .5); vec3 gt = vec3(.12, .118, .11) * (.85 + .2 * fb_(q * 4.)) * (1. - .45 * smoothstep(.04, 0., min(gw, 1. - gw)));  /* 側溝の蓋（50 cm ごとの継ぎ目） */
    float dRc_ = dR + cbo_; vec3 rd = dRc_ < 2.7 ? asp : dRc_ < 2.85 + cbo_ * .5 ? cb : dRc_ < 3.2 ? gt : gA_;
    float mh = 0.; { float m0 = mod(al + 3., 14.) - 7.; float dm = length(vec2(m0, dR)); if (dm < .32) { mh = 1.; float rgx = fract(dm * 18.); rd = vec3(.075, .07, .065) * (.8 + .4 * step(.5, rgx)) * (1. - .5 * smoothstep(.29, .32, dm)); } }
    vec3 pv = texture2D(tPv, q / 1.4).rgb; pv *= mix(1., .26 / max(dot(pv, vec3(.2126,.7152,.0722)), .02), .5) * (.9 + .2 * fb_(q * .9)); /* 辻の石畳（r24：写真のきめを残す） */
    float onR = (1. - smoothstep(3.15, 3.25, dR)) * smoothstep(.35, .65, fade); rd = mix(mix(gA_, vec3(.16, .14, .12) * (.8 + .4 * fb_(q * 9.)), .6), rd, smoothstep(.55, .75, fade)); /* 端は砕けた舗装と砂利 */
    rd = mix(rd, pv, pz);
    onR = max(onR, pz);
    gA_ = mix(gA_, rd, onR);
    if (dR < 2.7) { rdN_ = onR * (1. - pz); rdNv_ = texture2D(tAsN, ua).xy * 2. - 1. + texture2D(tAsN, ua * 3.7).xy - .5; float sg = (dR - 1.4); rdNv_ += (dA < dB ? vec2(0., sign(q.y - 6.)) : vec2(sign(q.x + 5.), 0.)) * sg * smoothstep(.45, .1, abs(sg)) * .6; }
    gR_ = mix(gR_, dR < 2.7 ? (mh > 0. ? .75 : .9) : dR < 3.2 ? .8 : gR_, onR);
  }
  /* 2026-11-30 参道＝玉砂利（実物：丸い川砂利 1〜3 cm・淡い灰で反射率 約 .3〜.4・人の通る真ん中は粒が沈み土が見える） */
  if (vUtsu > .5) { vec2 ab = uSd.zw - uSd.xy; float t = clamp(dot(q - uSd.xy, ab) / dot(ab, ab), 0., 1.); float ds = length(q - uSd.xy - ab * t);
    float w = (1. - smoothstep(1.7, 2.1, ds + (n2 - .5) * .3)) * nf_;
    if (w > .01) { vec2 g = q * 22.; vec2 gi = floor(g), gf = fract(g); float md = 9., id = 0.;
      for (int yy = -1; yy <= 1; yy++) for (int xx = -1; xx <= 1; xx++) { vec2 o = vec2(xx, yy); vec2 pp = o + vec2(h_(gi + o), h_(gi + o + 7.)) * .8 + .1; float dd = length(pp - gf); if (dd < md) { md = dd; id = h_(gi + o + 3.); } }
      float pb = smoothstep(.66, .42, md); vec3 st = vec3(.33, .32, .3) * (.75 + .5 * id) * mix(vec3(1.), vec3(1.04, 1., .93), step(.6, id));
      vec3 gap = vec3(.15, .13, .11); vec3 tj = mix(gap, st * (.85 + .3 * (1. - md)), pb);
      float worn = smoothstep(.9, .2, ds) * smoothstep(.45, .75, fb_(q * .8)); tj = mix(tj, gA_ * .9, worn * .55);   /* 真ん中の踏まれた筋 */
      gA_ = mix(gA_, tj, w); gR_ = mix(gR_, .85, w); } }
  /* r76 本人「一様なオリーブ色」：遠くから見ても分かる大きなむら（乾いた所・湿った所・草の濃淡） */
  { float mo = fb_(q * .045 + 3.), mh = fb_(q * .11 + 17.); gA_ *= .8 + .4 * mo; gA_ = mix(gA_, gA_ * vec3(.86, 1.02, .9), smoothstep(.45, .75, mh) * (1. - can)); gA_ = mix(gA_, gA_ * vec3(1.1, 1., .86), smoothstep(.5, .25, mh) * .7 * (1. - can)); }
  vec3 vc = diffuseColor.rgb;
  diffuseColor.rgb = mix(gA_ * 1.05, gA_ * vc / max(dot(vc, vec3(.33)), .05) * .33, .18) * (1. + .4 * can + .9 * smoothstep(17., 9., length(vGW.xz - vec2(-48., -3.))));   /* 12-02 森の地面が黒くつぶれた＝樹冠の下の林床を明るく（落ち葉の色が読める） */
}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(gR_ * 1.05, .45, 1.);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec2 gq_ = mix(gN_.xy, rdNv_ * 1.25, rdN_); vec3 nw = normalize(vGN + vec3(gq_.x, 0., -gq_.y) * .85 * gNf_); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz); }`);
  };
  mt.needsUpdate = true; Object.defineProperty(mt.userData, "warmTex", { value: [gCol, gNr, M.tx], writable: true, configurable: true, enumerable: false });
  /* blend336 */
  const preview336=[];
  const hideRing = () => { if (Q.S) Q.S.traverse(o => { if (o.name === "ringPath" || o.name === "plaza" || (o.userData.road && o.geometry && (o.geometry.computeBoundingBox(), o.geometry.boundingBox.min.x < sepX(0)))) {
      if(o.visible&&o.userData.blend336&&o.material?.transparent)preview336.push(o);
      else o.visible=false;
    } /* 胡蝶島の道は地面の材質で描く（舗装の上に土の帯が重なった） */ }); };
  if (TERR.userData.dm) { mt.map = TERR.userData.dm; } else { /* 12-21 地面のきめが後から来ても材質を組み直さない（同じ形の白い一枚を先に置く） */ const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; mt.map = t; }
  if (window.__warm) { await window.__warm.swap([[TERR, mt]]); } else TERR.material = mt;
  if (TERR.userData.dm && TERR.material.map !== TERR.userData.dm) { { const had = !!TERR.material.map; TERR.material.map = TERR.userData.dm; if (!had) TERR.material.needsUpdate = true; } }
  hideRing();
  // 材質切替直後、同じフレームで仮道を外す。traverseの外で破棄。
  for(const o of preview336){
    if(o.userData.release339)o.userData.release339();
    else o.visible=false;
  }
}

/* ---- 野草の絵（種ごと。描き起こし） */
function weedAtlas() {
  const nectar313={1:[],3:[]};
  const CW = 128, CH = 256, c = document.createElement("canvas"); c.width = CW * 8; c.height = CH; const g = c.getContext("2d");
  const leaf = (x, y, l, w, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * .45, 0, -l); g.quadraticCurveTo(-w, -l * .45, 0, 0); g.fill(); g.strokeStyle = "rgba(220,235,190,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .92); g.stroke(); g.restore(); };
  const stem = (x0, y0, x1, y1, w, col = "#5f7f3c") => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (R() - .5) * 10, (y0 + y1) / 2, x1, y1); g.stroke(); };
  const heart = (x, y, s, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * 1.1, -s * .3, -s * .7, -s * 1.2, 0, -s * .8); g.bezierCurveTo(s * .7, -s * 1.2, s * 1.1, -s * .3, 0, 0); g.fill(); g.restore(); };
  const G = ["#4f7232", "#5d8238", "#466a2c", "#6a8f40"], gc = () => G[Math.floor(R() * G.length)];
  const B = CH; let o;
  /* 0 オオバコ：根もとから広い葉が立ちあがり（平行な脈）、細い穂（花は目立たない淡い緑白） */
  o = 0; for (let k = 0; k < 7; k++) leaf(o + 64 + (k - 3) * 6, B, rr(45, 70), rr(14, 20), (k - 3) * .38, gc());
  for (let k = 0; k < 3; k++) { const x1 = o + 64 + (k - 1) * 18, y1 = B - rr(150, 200); stem(o + 64, B - 10, x1, y1, 2.2); g.fillStyle = "#c9cfa6"; for (let t = 0; t < 22; t++) { g.beginPath(); g.arc(x1 + (R() - .5) * 3, y1 + t * 3.2, 2.2, 0, TAU); g.fill(); } }
  /* 1 カタバミ：三つのハート形の小葉（先がへこむ）と、黄色い五弁の小さな花 */
  o = CW; for (let k = 0; k < 6; k++) { const x = o + 20 + R() * 88, y = B - rr(30, 80); stem(x, B, x, y, 1.4); for (let m = 0; m < 3; m++) heart(x, y, 11, m / 3 * TAU + .3, gc()); }
  for (let k = 0; k < 3; k++) { const x = o + 30 + R() * 70, y = B - rr(80, 110); nectar313[1].push([(x-o)/CW-.5,1-y/CH]); stem(x, B, x, y, 1.2); g.fillStyle = "#f2d230"; for (let m = 0; m < 5; m++) { const a = m / 5 * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 3, a, 0, TAU); g.fill(); } }
  /* 2 シロツメクサ：三つの丸い小葉（淡い V の斑）と、白い球の花（小花が集まる・下の方は茶色く垂れる） */
  o = CW * 2; for (let k = 0; k < 7; k++) { const x = o + 14 + R() * 100, y = B - rr(25, 75); stem(x, B, x, y, 1.6); for (let m = 0; m < 3; m++) { g.save(); g.translate(x, y); g.rotate(m / 3 * TAU - .5); g.fillStyle = gc(); g.beginPath(); g.ellipse(0, -9, 8, 10, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(225,235,210,.55)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5, -6); g.lineTo(0, -10); g.lineTo(5, -6); g.stroke(); g.restore(); } }
  for (let k = 0; k < 3; k++) { const x = o + 25 + R() * 78, y = B - rr(110, 150); stem(x, B, x, y, 1.8); for (let t = 0; t < 40; t++) { const a = R() * TAU, r = R() * 13; g.fillStyle = r > 9 && Math.sin(a) > .2 ? "#c8b38a" : "#f4f2ea"; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 2, a, 0, TAU); g.fill(); } }
  /* 3 ヒメジョオン：まっすぐな茎が上で枝分かれし、白い細い舌状花に黄色い中心の小さな花がたくさん */
  o = CW * 3; stem(o + 64, B, o + 62, 60, 3); for (let k = 0; k < 6; k++) leaf(o + 64, B - 30 - k * 22, rr(24, 34), 6, (k % 2 ? 1 : -1) * rr(.6, .9), gc());
  for (let k = 0; k < 9; k++) { const x = o + 64 + (R() - .5) * 90, y = 18 + R() * 46; nectar313[3].push([(x-o)/CW-.5,1-y/CH]); stem(o + 62, 66, x, y, 1.2); g.fillStyle = "#fbfaf6"; for (let m = 0; m < 22; m++) { const a = m / 22 * TAU; g.fillRect(x + Math.cos(a) * 3, y + Math.sin(a) * 3, Math.cos(a) * 5 + .8, Math.sin(a) * 5 + .8); } g.fillStyle = "#e8c83a"; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); }
  /* 4 ススキ（7 月）：長く弓なりの葉（白い中すじ）の株。穂はまだない */
  o = CW * 4; for (let k = 0; k < 16; k++) { const a = (k - 8) * .09, l = rr(170, 245), x0 = o + 64 + (k - 8) * 1.5, ex = x0 + Math.sin(a) * l * 1.1 + (a > 0 ? 18 : -18), ey = B - l * Math.cos(a);
    g.strokeStyle = k % 3 ? "#5b7d38" : "#6f8f45"; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, B); g.quadraticCurveTo(x0 + Math.sin(a) * l * .4, B - l * .85, ex, ey + 30); g.stroke();
    g.strokeStyle = "rgba(235,240,220,.55)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, B); g.quadraticCurveTo(x0 + Math.sin(a) * l * .4, B - l * .85, ex, ey + 30); g.stroke(); }
  /* 5 ドクダミ：ハート形の葉（やや赤みの縁）と、白い四枚の苞に黄色い穂（7 月のはじめで花の終わりごろ） */
  o = CW * 5; for (let k = 0; k < 8; k++) { const x = o + 18 + R() * 92, y = B - rr(40, 120); stem(x, B, x, y, 2, "#6e5a3c"); heart(x, y + 2, 18, Math.PI + (R() - .5) * .6, k % 2 ? "#3f6a34" : "#47733a"); }
  for (let k = 0; k < 3; k++) { const x = o + 30 + R() * 70, y = B - rr(130, 160); stem(x, B, x, y, 1.6, "#6e5a3c"); g.fillStyle = "#f6f5ee"; for (let m = 0; m < 4; m++) { const a = m / 4 * TAU + .4; g.beginPath(); g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 5.5, a, 0, TAU); g.fill(); } g.fillStyle = "#e0cf5a"; g.fillRect(x - 2, y - 12, 4, 14); }
  /* 6 ツユクサ：這う茎に笹形の葉、青い二枚の花びら（下の白い一枚は小さい） */
  o = CW * 6; for (let k = 0; k < 4; k++) { let x = o + 10 + R() * 30, y = B; for (let s = 0; s < 4; s++) { const nx = x + rr(14, 26), ny = y - rr(18, 34); stem(x, y, nx, ny, 2); leaf(nx, ny, rr(24, 34), 6, rr(.3, 1.1) * (s % 2 ? 1 : -1), gc()); x = nx; y = ny; }
    g.fillStyle = "#3d63d8"; g.beginPath(); g.ellipse(x - 5, y - 6, 6, 7, -.3, 0, TAU); g.ellipse(x + 5, y - 6, 6, 7, .3, 0, TAU); g.fill(); g.fillStyle = "#e9eef8"; g.beginPath(); g.ellipse(x, y + 3, 3, 2, 0, 0, TAU); g.fill(); g.fillStyle = "#f0d040"; g.fillRect(x - 1, y - 2, 2, 3); }
  /* 7 エノコログサ：細い葉と、先がうなだれる緑の円柱の穂（毛が立つ） */
  o = CW * 7; for (let k = 0; k < 6; k++) leaf(o + 64 + (k - 3) * 5, B, rr(60, 100), 5, (k - 2.5) * .25, gc());
  for (let k = 0; k < 4; k++) { const x0 = o + 50 + k * 9, x1 = x0 + (k - 1.5) * 16, y1 = B - rr(150, 210); stem(x0, B, x1, y1, 1.8); g.save(); g.translate(x1, y1); g.rotate((k - 1.5) * .5 + .4);
    g.fillStyle = "#8aa356"; g.fillRect(-4, -2, 8, 40); g.strokeStyle = "rgba(200,215,150,.8)"; g.lineWidth = .8; for (let t = 0; t < 40; t++) { const yy = R() * 40, s = R() < .5 ? -1 : 1; g.beginPath(); g.moveTo(s * 3, yy); g.lineTo(s * 8, yy - 3); g.stroke(); } g.restore(); }
  const t = new THREE.CanvasTexture(c); t.userData.nectar313=nectar313; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* 種ごとの高さ（m）：実物の 7 月の大きさ */
const SPH = [[.12, .22], [.06, .12], [.1, .2], [.5, .9], [.9, 1.4], [.2, .35], [.18, .3], [.3, .55]];

/* ---- 草・野草・小石・落ち葉を、まばらに群れで置く */
/* shore320: two small batches bound to the displayed terrain triangles */
function shore320(Q,group,all,M){
 const {TERR,SEA,MOB}=Q;
 if(!Q.Z2||!TERR?.geometry)return;
 const cap=MOB?110:180,coarse=new THREE.IcosahedronGeometry(1,1);
 const p=coarse.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const d=.96+.13*Math.sin(3*x+4*y)*Math.cos(4*z-1.8*x);
  p.setXYZ(i,x*d+.09*y,y*d,z*d);
 }
 coarse.computeVertexNormals();
 const fine=new THREE.IcosahedronGeometry(1,0);
 const kinds=[coarse,fine].map((g,k)=>{
  const mesh=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:k?.88:.72}),k?(cap>>1):cap);
  mesh.receiveShadow=true;mesh.castShadow=false;mesh.raycast=()=>{};
  mesh.userData.c=[36,25];mesh.userData.shore320=true;mesh.count=0;mesh.visible=false;
  group.add(mesh);all.push(mesh);return mesh;
 });
 const up=new THREE.Vector3(0,1,0),a=up.clone(),b=up.clone(),c=up.clone(),n=up.clone(),p0=up.clone();
 const q=new THREE.Quaternion(),yaw=q.clone(),sz=up.clone(),mat=new THREE.Matrix4(),tint=new THREE.Color();
 function place(g){
  const pos=g.attributes.position,idx=g.index?.array,nx=g.parameters?.widthSegments,nz=g.parameters?.heightSegments;
  if(!idx||!pos||!nx||!nz)return;
  const dx=(pos.getX(nx)-pos.getX(0))/nx,dz=(pos.getZ(nz*(nx+1))-pos.getZ(0))/nz;
  function contact(x,z){
   const col=Math.floor((x-pos.getX(0))/dx),row=Math.floor((z-pos.getZ(0))/dz);
   for(let j=row-1;j<=row+1;j++)for(let i=col-1;i<=col+1;i++){
    if(i<0||i>=nx||j<0||j>=nz)continue;
    for(let l=0;l<6;l+=3){
     const k=(j*nx+i)*6+l;
     a.fromBufferAttribute(pos,idx[k]);b.fromBufferAttribute(pos,idx[k+1]).sub(a);c.fromBufferAttribute(pos,idx[k+2]).sub(a);
     const det=b.x*c.z-b.z*c.x;
     if(Math.abs(det)<1e-7)continue;
     const u=((x-a.x)*c.z-(z-a.z)*c.x)/det,v=(b.x*(z-a.z)-b.z*(x-a.x))/det;
     if(u<-.00001||v<-.00001||u+v>1.00001)continue;
     n.crossVectors(b,c).normalize();if(n.y<0)n.negate();
     p0.set(x,a.y+u*b.y+v*c.y,z);
     return n.y>.91;
    }
   }
   return false;
  }
  const hash=i=>{let h=Math.imul(i^6729,0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296};
  kinds.forEach(mesh=>mesh.count=0);
  for(let i=1;i<=1550;i++){
   const k=i*9,x=28+hash(k)*16,z=16+hash(k+1)*17;
   if(!contact(x,z))continue;
   const h=p0.y-SEA,band=.6+.12*Math.sin(.9*x+.44*z)+.08*Math.sin(2.3*z);
   if(h<.024||h>1.65||Math.abs(h-band)>.13+.72*hash(k+2)**3||M.path(x,z)>.32||M.urb(x,z)>.3)continue;
   const debris=Math.abs(h-band)<.22&&hash(k+3)>.51,mesh=kinds[+debris];
   if(mesh.count>=mesh.instanceMatrix.count)continue;
   const s=.012+.068*hash(k+4)**3;
   sz.set(s*(debris?1.8:1),s*(debris?.14:.42),s*(debris?.22:.62+.32*hash(k+5)));
   p0.addScaledVector(n,-.16*sz.y);
   const along=Math.atan2(n.z,-n.x)+Math.PI*.5;
   yaw.setFromAxisAngle(up,debris?along+.71*(hash(k+6)-.5):hash(k+6)*6.283);
   q.setFromUnitVectors(up,n).multiply(yaw);mat.compose(p0,q,sz);
   const light=(debris?.12:.2)+hash(k+7)*(debris?.09:.29);
   tint.setRGB(light,light*(debris?.72:.91),light*(debris?.3:.79+.28*hash(k+8)));
   mesh.setMatrixAt(mesh.count,mat);mesh.setColorAt(mesh.count++,tint);
  }
  kinds.forEach(m=>{m.userData.full321=m.count;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere()});
  g.addEventListener('dispose',function swap(){g.removeEventListener('dispose',swap);if(group.parent&&TERR.geometry!==g)place(TERR.geometry)});
 }
 place(TERR.geometry);
}

export async function scatter(Q, M, C) {
  const { HN, SEA, MOB, cam } = Q, { group, slice, okL, okR, T02 } = C, okT = C.okT || okR;
  let tq = performance.now(); const tick = async () => { if (performance.now() - tq > 10) { await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }); tq = performance.now(); } };   /* 12-16 回数でなく時間で区切る（一度に 0.1 秒ほど止まっていた） */
  const K = MOB ? .45 : 1, CELL = 24, chunks = new Map(), m4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), col = new THREE.Color();
  const bucket = (kind, x, z) => { const k = kind + ":" + Math.floor(x / CELL) + "," + Math.floor(z / CELL); let b = chunks.get(k); if (!b) chunks.set(k, b = { kind, cx: (Math.floor(x / CELL) + .5) * CELL, cz: (Math.floor(z / CELL) + .5) * CELL, list: [] }); return b.list; };
  const pave = (x, z) => x < Q.sepX(z) && Math.hypot(x + 6, z - 6) < 16 && Math.min(Math.abs(z - 6), Math.abs(x + 5)) < 3.35; /* 舗装の通り（石も草も置かない） */
  const ok = (x, z, pad) => !pave(x, z) && (okL(x, z) || okR(x, z, pad));
  /* 野草：場所ごとの種の候補（重み） */
  const pick = (x, z) => { const c = M.can(x, z), p = M.path(x, z), u = M.urb(x, z), w = M.wet(x, z), n = fb(x * .15 + 40, z * .15), sl = Math.abs(HN(x + .5, z) - HN(x - .5, z)) + Math.abs(HN(x, z + .5) - HN(x, z - .5));
    if (p > .8 || u > .85) return -1; /* 道の真ん中・路地の真ん中は踏まれて生えない */
    const W = [0, 0, 0, 0, 0, 0, 0, 0];
    const edge = Math.max(sst(.1, .45, p) * (1 - sst(.6, .8, p)), sst(.15, .5, u) * (1 - sst(.7, .85, u)));
    W[0] += edge * 3 + u * .8; W[1] += edge * 1.6 + u * 1.2; W[7] += edge * 1.6 + u * .6 * (1 - c);
    const sun = 1 - c; W[2] += sun * (1 - w) * (n > .5 ? 2.2 : .3); W[3] += sun * .7 + u * .3; W[4] += sun * (sl > .5 ? 1.6 : .35) * (1 - u); W[7] += sun * .4;
    W[5] += c * (.6 + w * 1.6) + w * .5; W[6] += w * 2.2 * (1 - c * .5);
    let s = 0; for (const v of W) s += v; if (s < .05) return -1; let r = R() * s; for (let i = 0; i < 8; i++) { r -= W[i]; if (r <= 0) return i; } return 7; };
  /* 群れ：場所を選び、同じ種を数株〜十数株かためる。ゆらぎの低い所には置かない（まばらに） */
  const nPatch = Math.round(1500 * K);   /* 2026-11-30 群れを減らし、地の草（下の一枚ずつの葉）を主に */
  for (let t = 0, made = 0; t < nPatch * 4 && made < nPatch; t++) { if (t % 16 === 0) await tick();
    const x = rr(-62, 92), z = rr(-46, 46); if (!ok(x, z, .4) || HN(x, z) < SEA + 1.1) continue; if (fb(x * .11, z * .11) < .42 && M.path(x, z) < .1 && M.urb(x, z) < .1) continue;
    const sp = pick(x, z); if (sp < 0) continue; made++;
    const nn = sp === 4 ? 1 : sp === 3 ? Math.floor(rr(1, 4)) : Math.floor(rr(3, sp === 2 || sp === 1 ? 12 : 7)), rad = sp === 2 ? 1.1 : sp === 4 ? 0 : .6, L = bucket("w", x, z);
    for (let j = 0; j < nn; j++) { const a = R() * TAU, d = Math.sqrt(R()) * rad, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!ok(px, pz, .3) || M.path(px, pz) > .8) continue;
      L.push([px, HN(px, pz) - .02, pz, sp, rr(...SPH[sp]) * (M.path(px, pz) > .3 ? .7 : 1)]); }
  }
  /* 路地・参道・小道の縁の雑草（7 月は縁にびっしり出る：オオバコ・カタバミ・エノコログサ・シロツメクサ）（2026-11-30 r13） */
  for (let t = 0, made = 0, NE = Math.round(1800 * K); t < NE * 8 && made < NE; t++) { if (t % 16 === 0) await tick();
    const x = rr(-62, 92), z = rr(-46, 46); if (!ok(x, z, .3) || HN(x, z) < SEA + 1.1) continue;
    const p = M.path(x, z), u = M.urb(x, z), e = Math.max(sst(.08, .35, p) * (1 - sst(.55, .75, p)), sst(.1, .35, u) * (1 - sst(.55, .75, u)));
    if (R() > e) continue; made++; const sp = [0, 0, 1, 7, 2, 1][Math.floor(R() * 6)], L = bucket("w", x, z), nn = Math.floor(rr(2, 6));
    for (let j = 0; j < nn; j++) { const px = x + rr(-.35, .35), pz = z + rr(-.35, .35); if (!ok(px, pz, .2)) continue; L.push([px, HN(px, pz) - .02, pz, sp, rr(...SPH[sp]) * .85]); }
  }
  /* 現の島（町）：塀ぎわ・家の裏・空き地に雑草の群れを足す（r14：町の地面が平たく、植物が少ない） */
  for (let t = 0, made = 0, NT = Math.round(1500 * K); t < NT * 6 && made < NT; t++) { if (t % 16 === 0) await tick();
    const x = rr(38, 92), z = rr(-40, 40); if (!okT(x, z, .3) || HN(x, z) < SEA + 1.1) continue;
    const u = M.urb(x, z), p = M.path(x, z); if (p > .75 || u > .8) continue; if (fb(x * .2 + 9, z * .2) < .35) continue; made++;
    const sp = [0, 0, 1, 1, 2, 2, 7, 7, 3, 5, 6][Math.floor(R() * 11)], L = bucket("w", x, z), nn = Math.floor(rr(3, 9)), rad = sp === 2 ? .9 : .5;
    for (let j = 0; j < nn; j++) { const a = R() * TAU, d = Math.sqrt(R()) * rad, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!okT(px, pz, .2)) continue; L.push([px, HN(px, pz) - .02, pz, sp, rr(...SPH[sp]) * (u > .3 ? .8 : 1)]); }
  }
  /* 地の草（2026-11-30 本人「sight の草と同じ雰囲気に」）：x/02 makeGrass と同じ作り＝一枚ずつ曲がる細い葉・根もとが濃い・色のむら・風。
     群れでなく、なだらかな濃淡（ノイズ）で密な所と疎な所を作り、道・林の奥・路地へ向かって薄れて地面になじむ */
  for (let t = 0, n = 0, N = MOB ? 30000 : 44000; t < N * 10 && n < N; t++) { if (t % 16 === 0) await tick();
    const x = rr(-62, 92), z = rr(-46, 46); if (!(ok(x, z, .2) || okT(x, z, .2)) || HN(x, z) < SEA + 1.0) continue;
    const d = (.25 + .75 * sst(.3, .7, fb(x * .09 + 21, z * .09 - 7))) * (1 - sst(.2, .7, M.path(x, z))) * (1 - sst(.15, .7, M.urb(x, z))) * (1 - .75 * sst(.4, .9, M.can(x, z)));
    const r0 = R(); if (r0 > d) continue;   /* 12-16 先に外れを落とす（答えは同じ・まわり 6 か所の調べを省く） */
    let ed = 0; for (const [ox, oz] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [.85, .85], [-.85, -.85]]) ed += (ok(x + ox, z + oz, .2) || okT(x + ox, z + oz, .2)) ? 1 : 0;   /* 縁へ向かって薄れる（帯の縁をぼかす） */
    if (r0 > d * (.15 + .85 * ed / 6)) continue; n++; bucket("g", x, z).push([x, HN(x, z) - .03, z, d]);
 }
  /* 小石：道・路地・川辺・斜面の下に */
  for (let t = 0, n = 0, N = Math.round(5200 * K); t < N * 5 && n < N; t++) { if (t % 16 === 0) await tick(); const x = rr(-62, 92), z = rr(-46, 46); if (!ok(x, z, .2)) continue;
    const w = M.path(x, z) * .9 + M.urb(x, z) * .7 + M.wet(x, z) * .8 + .04; if (R() > w) continue; n++; bucket("p", x, z).push([x, HN(x, z), z, rr(.025, .09) * (R() < .1 ? 2 : 1)]); }
  await slice();
  /* 落ち葉：木の下ほど多く（前の秋の茶色い葉＋少し青い葉）。道の真ん中はまばら */
  for (let t = 0, n = 0, N = Math.round(15000 * K); t < N * 4 && n < N; t++) { if (t % 16 === 0) await tick(); const x = rr(-62, 92), z = rr(-46, 46); const c = M.can(x, z); if (R() > c * (1 - M.path(x, z) * .7) + .01 || !ok(x, z, .2)) continue; n++; bucket("l", x, z).push([x, HN(x, z) + .012, z]); }
  await slice();

  /* 材と形 */
  const wt = weedAtlas();
  const wGeo = (() => { const gs = []; for (const a of [0, Math.PI / 2]) { const g = new THREE.PlaneGeometry(1, 1); g.translate(0, .5, 0); g.rotateY(a); gs.push(g); } const g = mergeGeometries(gs); return g; })();
  const wM = new THREE.MeshStandardMaterial({ map: wt, alphaTest: .45, side: THREE.DoubleSide, roughness: .85 });
  wM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aSp;").replace("#include <uv_vertex>", "#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = vec2((uv.x + aSp) / 8., uv.y);\n#endif"); };
  const lt = new THREE.TextureLoader().load(T02 + "leaf_one.webp"); lt.colorSpace = THREE.SRGBColorSpace;
  const lGeo = new THREE.PlaneGeometry(.07, .1); lGeo.rotateX(-Math.PI / 2);
  const lM = new THREE.MeshStandardMaterial({ map: lt, alphaTest: .5, side: THREE.DoubleSide, roughness: .9 });
  const pGeo = rockGeo(9.3, 1), pM = new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: .85 });
  const gGeo = (() => { const bl = new THREE.PlaneGeometry(.017, .3, 1, 3); bl.translate(0, .15, 0); const p = bl.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / .3; if (t > .99) p.setX(i, 0); p.setZ(i, .07 * t * t); const v = .42 + .68 * t; c.push(v, v, v); }
    bl.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); bl.computeVertexNormals(); const g2 = bl.clone(); g2.rotateY(2.1); g2.scale(.85, .8, .85); const g3 = bl.clone(); g3.rotateY(-1.9); g3.scale(1, 1.15, 1); return mergeGeometries([bl, g2]); })();
  const gM = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 });
  gM.onBeforeCompile = sh => { sh.uniforms.uT = { value: 0 }; gM.userData.sh = sh; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>
{ vec4 w0 = instanceMatrix * vec4(0.,0.,0.,1.); float k = position.y * position.y * 4.; transformed.x += sin(uT * 1.7 + w0.x * .6 + w0.z * .3) * .035 * k * uW; transformed.z += sin(uT * 1.3 + w0.z * .5) * .025 * k * uW; }`); sh.vertexShader = sh.vertexShader.replace("uniform float uT;", "uniform float uT, uW;"); sh.uniforms.uW = { value: 1 }; };
  (function wind() { requestAnimationFrame(wind); if (gM.userData.sh) { const u = gM.userData.sh.uniforms, m = window.__mirror, t = window.__vt ?? performance.now() / 1000; u.uT.value = t * (m ? .8 + Math.min(6, m.wind || 2) * .1 : 1); u.uW.value = m ? Math.max(.35, Math.min(2.6, .4 + (m.wind || 2) * .32)) * (.85 + .15 * Math.sin(t * .37)) : 1; } })();   /* 12-01 ミラーワールド：いまの風の強さで草の揺れの大きさと速さを変える（突風のゆらぎを少し） */
  const all = [];
  let cnt = { w: 0, p: 0, l: 0, g: 0 };
  /* 2026-11-30 今の視点の近くの区画から先に作って置く（歩きにすぐ入っても足もとに草がある） */
  const cp = cam.position, order = [...chunks.values()].sort((a, b) => Math.hypot(a.cx - cp.x, a.cz - cp.z) - Math.hypot(b.cx - cp.x, b.cz - cp.z)); let nb = 0;
  for (const b of order) { if (++nb % 6 === 0) await slice(); const L = b.list; if (!L.length) continue; let im;
    if (b.kind === "g") { im = new THREE.InstancedMesh(gGeo, gM, L.length);
      L.forEach(([x, y, z, d], i) => { eul.set(rr(-.2, .2), R() * TAU, rr(-.2, .2)); quat.setFromEuler(eul); /* edge318 */
      const beach318=x>6&&z>0?1-sst(17,26,Math.hypot(x-33,z-28)):0;
      const ramp318=beach318*(1-sst(2.65,4.9,y-SEA));
      const sc=(.6+R()*.8)*(.7+.5*d)*(1-.64*ramp318);
 m4.compose(new V3(x, y, z), quat, new V3(sc, sc * rr(.8, 1.4), sc)); im.setMatrixAt(i, m4);
        const dry = R() < .12; dry ? col.setHSL(.13 + R() * .04, .35, .34 + R() * .1) : col.setHSL(.2 + R() * .08, .38 + R() * .16, .24 + R() * .12 + d * .04);
      if(ramp318>0){col.r*=1+.24*ramp318;col.g*=1-.06*ramp318;}
      if(x<-20&&M.can(x,z)>.45)col.multiplyScalar(1-.12*sst(.45,.98,M.can(x,z)));
      im.setColorAt(i, col); }); }
    else if (b.kind === "w") { im = new THREE.InstancedMesh(wGeo.clone(), wM, L.length); const sp = new Float32Array(L.length);
      L.forEach(([x, y, z, s, h], i) => { const ws = s === 4 ? h * .9 : s === 3 ? h * .55 : h * .9; eul.set(rr(-.08, .08), R() * TAU, rr(-.08, .08)); quat.setFromEuler(eul); m4.compose(new V3(x, y, z), quat, new V3(ws, h, ws)); im.setMatrixAt(i, m4); sp[i] = s; im.setColorAt(i, col.setRGB(rr(.82, 1), rr(.85, 1), rr(.8, .95))); });
      im.geometry.setAttribute("aSp", new THREE.InstancedBufferAttribute(sp, 1)); }
    else if (b.kind === "p") { im = new THREE.InstancedMesh(pGeo, pM, L.length); L.forEach(([x, y, z, s], i) => { eul.set(R() * 3, R() * 3, R() * 3); quat.setFromEuler(eul); m4.compose(new V3(x, y - s * .35, z), quat, new V3(s, s * .6, s * .85)); im.setMatrixAt(i, m4); const l = rr(.55, 1.05); im.setColorAt(i, col.setRGB(l, l * .97, l * .92)); }); }
    else { im = new THREE.InstancedMesh(lGeo, lM, L.length); L.forEach(([x, y, z], i) => { eul.set(rr(-.15, .15), R() * TAU, rr(-.15, .15)); quat.setFromEuler(eul); const s = rr(.7, 1.5); m4.compose(new V3(x, y, z), quat, new V3(s, 1, s)); im.setMatrixAt(i, m4);
      const u = R(); im.setColorAt(i, u < .12 ? col.setRGB(.55, .7, .4) : col.setRGB(rr(.62, .85), rr(.42, .55), rr(.24, .32))); }); }
    cnt[b.kind] += L.length; im.raycast = () => {}; im.receiveShadow = b.kind !== "w"; im.computeBoundingSphere(); im.userData.c = [b.cx, b.cz]; im.userData.g = b.kind === "g"; group.add(im); all.push(im); }
  /* 近くの区画だけ描く（スマホは近く） */
  shore320(Q,group,all,M);
  const FAR = MOB ? 34 : 48; /* 2026-11-30 PC は 62→48 m（遠くの草の点は霞で見えない） */
  (function tick() { requestAnimationFrame(tick); const px = cam.position.x, pz = cam.position.z, hi = cam.position.y > 45; for (const im of all) if(im.userData.shore320){
    const d321=Math.hypot(36-px,25-pz),full321=im.userData.full321||0;
    im.count=Math.ceil(full321*(1.-sst(10,MOB?19:24,d321)));
    im.visible=!hi&&im.count>0;
  }else im.visible = !hi && Math.hypot(im.userData.c[0] - px, im.userData.c[1] - pz) < (im.userData.shore320 ? (MOB ? 19 : 24) : (im.userData.g ? (MOB ? 14 : 20) : FAR) + CELL * .7); })();
  return cnt;
}
