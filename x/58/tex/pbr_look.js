/* 光と質感（2026-11-30）── 最初のこまのあとに読む。
   ・空の HDRI（Poly Haven・CC0 kloofendal_48d_partly_cloudy_puresky）を小さな PMREM にして、環境の光と映りこみに使う。
   ・館・家の漆喰・杉板・石・砂・瓦に、CC0 の PBR（色・法線・粗さ）を世界の座標で貼る（三方向投影）。
     くり返しの目立ちを消す＝格子ごとに回した二つ目の読みを低い周波数の揺らぎで混ぜる（回転サンプリング）。
     近くは細かな二層目を重ね、遠くは平均の色へ溶かす（距離ブレンド）。
   ・スマホは 512px、PC は 1k。 */
import * as THREE from "three";
import { HDRLoader as RGBELoader } from "./pbr_hdrloader.js"; /* three.js r186 の HDRLoader（MIT）の写し */

const base = new URL("./", import.meta.url).href;
const L = new THREE.TextureLoader();

function load(name, srgb, MOB) {
  return new Promise(res => {
    L.load(base + name + (MOB ? "_512" : "") + ".webp", t => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MOB ? 2 : 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t);
    }, undefined, () => res(null));
  });
}
function avgOf(t) {
  try { const c = document.createElement("canvas"); c.width = c.height = 8; const x = c.getContext("2d"); x.drawImage(t.image, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4 * 255, s = v => Math.pow(v / n, 2.2); return new THREE.Vector3(s(r), s(g), s(b)); } catch (e) { return new THREE.Vector3(.5, .5, .5); }
}


const BGK = .62;
/* 地平の少し上（仰角 2〜8°）の平均を、three の ACESFilmic と同じ式で表示の色（sRGB）に。霧は表示の色の上で混ぜるので、この値をそのまま霧の色に入れる */
function horizon(hdr, expo) {
  const im = hdr.image, W = im.width, H = im.height, d = im.data, half = d instanceof Uint16Array, f = half ? THREE.DataUtils.fromHalfFloat : v => v;
  const ch = d.length / (W * H); let r = 0, g = 0, b = 0, n = 0;
  for (let j = Math.floor(H * .455); j < Math.floor(H * .49); j++) for (let i = 0; i < W; i += 4) { const k = (j * W + i) * ch; r += f(d[k]); g += f(d[k + 1]); b += f(d[k + 2]); n++; }
  let c = [r / n, g / n, b / n].map(v => v * expo / .6);
  const mul = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  c = mul([.59719, .35458, .04823, .07600, .90834, .01566, .02840, .13383, .83777], c);
  c = c.map(v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081));
  c = mul([1.60475, -.53108, -.07367, -.10208, 1.10813, -.00605, -.00327, -.07276, 1.07602], c);
  return c.map(v => { v = Math.min(1, Math.max(0, v)); return v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055; });
}

const GLSL = `
uniform sampler2D tA_, tN_, tR_; uniform vec3 avg_; uniform float sc_, ns_;
varying vec3 vTW_; varying vec3 vTN_;
float h2_(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn_(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2_(i), h2_(i+vec2(1,0)), f.x), mix(h2_(i+vec2(0,1)), h2_(i+vec2(1,1)), f.x), f.y); }
vec4 at_(sampler2D t, vec2 uv){
  vec2 c = floor(uv * .5); float a = h2_(c) * 6.2832;
  mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec4 s1 = texture2D(t, uv), s2 = texture2D(t, r * uv * .83 + h2_(c + 7.) );
  float m = smoothstep(.3, .7, vn_(uv * .9));
  return mix(s1, s2, m);
}
vec3 bw_(vec3 n){ vec3 b = pow(abs(n), vec3(4.)); return b / (b.x + b.y + b.z); }
`;

function patch(m, A, N, Rg, scale) {
  if (!m || m.userData.pbr) return; m.userData.pbr = 1;
  const avg = avgOf(A);
  const old = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (old) old(sh, r);
    Object.assign(sh.uniforms, { tA_: { value: A }, tN_: { value: N }, tR_: { value: Rg }, avg_: { value: avg }, sc_: { value: scale }, ns_: { value: 1 } });
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTW_; varying vec3 vTN_;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
{ vec4 tw_ = vec4(transformed, 1.); vec3 tn_ = objectNormal;
#ifdef USE_INSTANCING
  tw_ = instanceMatrix * tw_; tn_ = mat3(instanceMatrix) * tn_;
#endif
  vTW_ = (modelMatrix * tw_).xyz; vTN_ = normalize(mat3(modelMatrix) * tn_); }`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + GLSL)
      .replace("#include <map_fragment>", `#include <map_fragment>
vec3 wN_ = normalize(vTN_), bw = bw_(wN_), P_ = vTW_ * sc_;
float dd_ = length(cameraPosition - vTW_), near_ = 1. - smoothstep(45., 160., dd_);
vec3 cA_ = at_(tA_, P_.zy).rgb * bw.x + at_(tA_, P_.xz).rgb * bw.y + at_(tA_, P_.xy).rgb * bw.z;
vec3 cD_ = texture2D(tA_, P_.xz * 3.7).rgb * bw.y + texture2D(tA_, P_.zy * 3.7).rgb * bw.x + texture2D(tA_, P_.xy * 3.7).rgb * bw.z;
vec3 k_ = cA_ / max(avg_, vec3(.04));
k_ *= mix(vec3(1.), cD_ / max(avg_, vec3(.04)), .25 * smoothstep(18., 3., dd_));
diffuseColor.rgb *= mix(vec3(1.), clamp(k_, 0., 2.2), .35 + .55 * near_);`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = roughness;
{ float rr_ = at_(tR_, P_.zy).g * bw.x + at_(tR_, P_.xz).g * bw.y + at_(tR_, P_.xy).g * bw.z; roughnessFactor = clamp(mix(roughness, rr_ * 1.05, .7), .05, 1.); }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec3 tX = at_(tN_, P_.zy).xyz * 2. - 1., tY = at_(tN_, P_.xz).xyz * 2. - 1., tZ = at_(tN_, P_.xy).xyz * 2. - 1.;
  tX = vec3(tX.xy + wN_.zy, wN_.x); tY = vec3(tY.xy + wN_.xz, wN_.y); tZ = vec3(tZ.xy + wN_.xy, wN_.z);
  vec3 wn2_ = normalize(tX.zyx * bw.x + tY.xzy * bw.y + tZ.xyz * bw.z);
  normal = normalize(mix(normal, (viewMatrix * vec4(wn2_, 0.)).xyz, .85 * near_ + .15)); }`);
  };
  m.customProgramCacheKey = () => "pbr" + scale + (old ? "o" : "");
  m.needsUpdate = true;
}

/* 12-21 空の光だけを先に読んでおく（島の画が前にあるあいだ）。景色がそろった瞬間に付けるので、暗いこまが挟まらない */
let SKY = null, skySet = 0;
export function preSky(Q) { return SKY || (SKY = new Promise(res => { const pm = new THREE.PMREMGenerator(Q.R); new RGBELoader().load(base + "pbr_sky_1k.hdr", hdr => { hdr.mapping = THREE.EquirectangularReflectionMapping; const env = pm.fromEquirectangular(hdr).texture; pm.dispose(); try { Q.R.initTexture(hdr); } catch (e) {} SKY.got = { hdr, env }; res(SKY.got); }, undefined, () => {}); })); }
export function setSky(Q) { if (skySet || !SKY || !SKY.got) return; skySet = 1; const { S, R } = Q, { hdr, env } = SKY.got, t0 = performance.now(); {
    S.environment = env; requestAnimationFrame(() => { window.__skyOk = 1; dispatchEvent(new Event("yume-sky")); }); if ("environmentIntensity" in S) S.environmentIntensity = .55;
    /* 2026-11-30 r11：空を平らな色でなく HDRI のまま背景に。霞の色は地平の HDRI の色（トーンマップ後）にそろえ、両島で同じ空・同じ霞 */
    S.background = hdr; S.backgroundIntensity = BGK; if ("backgroundRotation" in S) S.backgroundRotation.set(0, 0, 0);
    try { const hz = horizon(hdr, R.toneMappingExposure * BGK); if (S.fog) S.fog.color.setRGB(hz[0], hz[1], hz[2], THREE.LinearSRGBColorSpace); Q.hazeSRGB = hz; } catch (e) {}
    if (Q.WU) { Q.WU.envT.value = hdr; Q.WU.envK.value = BGK; }
    S.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (m.isMeshStandardMaterial && m.envMapIntensity !== undefined && !m.userData.envSet) { m.userData.envSet = 1; m.envMapIntensity = m.metalness > .5 ? 1 : .6; } }); });
    window.__pbr = Object.assign(window.__pbr || {}, { env: performance.now() - t0 });
  } }

export async function apply(Q) {
  const { S, R, MAT, MOB } = Q; const t0 = performance.now();
  /* 1) 空の光（HDRI → PMREM） */
  preSky(Q).then(() => setSky(Q));
  /* 2) 質感（PBR・三方向投影） */
  const [pA, pN, pR, cA, cN, cR, sA, sN, sR, rA, rN, rR, tA, tN] = await Promise.all([
    load("pbr_plaster", 1, MOB), load("pbr_plaster_n", 0, MOB), load("pbr_plaster_r", 0, MOB),
    load("pbr_cedar", 1, MOB), load("pbr_cedar_n", 0, MOB), load("pbr_cedar_r", 0, MOB),
    load("pbr_sand", 1, MOB), load("pbr_sand_n", 0, MOB), load("pbr_sand_r", 0, MOB),
    new Promise(r => L.load(base + "rock_face_03.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; r(t); }, undefined, () => r(null))),
    load("pbr_rock_n", 0, MOB), load("pbr_rock_r", 0, MOB),
    new Promise(r => L.load(base + "roof_tiles.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; r(t); }, undefined, () => r(null))),
    new Promise(r => L.load(base + "roof_tiles_n.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; r(t); }, undefined, () => r(null))),
  ]);
  const ok = (...a) => a.every(Boolean);
  if (ok(pA, pN, pR)) { patch(MAT.plaster, pA, pN, pR, .45); patch(MAT.white, pA, pN, pR, .45); }
  if (ok(cA, cN, cR)) { patch(MAT.wood, cA, cN, cR, .5); patch(MAT.trunk, cA, cN, cR, .5); }
  if (ok(rA, rN, rR)) { patch(MAT.stone, rA, rN, rR, .22); patch(MAT.stoneD, rA, rN, rR, .22); }
  if (ok(sA, sN, sR)) patch(MAT.sand, sA, sN, sR, .3);
  if (ok(tA, tN, rR)) patch(MAT.tile, tA, tN, rR, .55);
  window.__pbr = Object.assign(window.__pbr || {}, { tex: performance.now() - t0 });
}
