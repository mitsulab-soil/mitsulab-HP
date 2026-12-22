/* sidewalk1216 */
/* 蔵造りの町（川越）（旧 Qualia/walk 川越）── （2026-10-22 初版・10-23 公開）
   3D 地図（上空）から始める場所を選ぶ → 降りて歩く（見回しながら）／鳥になって飛ぶ／生きもの（いきものメガネ）になる。
   左の層の一覧：いきものメガネ・touch・sound（sho を含む）・nature・culture（歴史を含む）の 5 つ。触れると重ねる／外す（既定は全部重ねる）。
   建物は OpenStreetMap の平面を、電脳の HUD のような半透明の薄いグラフィックに（高さは模式）。一番街の店蔵の型と時の鐘だけ写実の 3D。
   座標：x＝東 m・y＝標高 m・z＝南 m（原点＝時の鐘 35.92348N 139.48334E）。
   walk 氷川（web/lite/app.js）の作りを写して、川越の中身で組み直した（氷川のファイルは触っていない）。 */
import * as THREE from "three";
import { sightBob } from "../kit/sight_look.js?v=2qv";   // 11-05 本人「いきものメガネ のような風景の質感に」：sight の霞（近くから淡く）と目の揺れ。木もれ日は木の下にだけ落ちるもので、空のひらけた通りには落とさない
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { QLAYERS, makeMarker, makeLabel, glowTex } from "./layers.js?v=k4qv";
import { makeQMarks, placeLabels } from "./qmarks.js?v=k19s7qv";
import { makeWorldLayers } from "./worldlayers.js?v=w16zqv";   // 10-28 晩：層は世界の中に（関係の線・見下ろす／見上げるでミクロ⇄マクロ）
import { groundFarMat } from "../kit/ground_far.js?v=7qv";
const QM_OPT = { overWalls: true };   // 2026-10-27 夜：Qualiaverse 共通の基準（大宮・川越・渋谷で同じ）
import { kuraMats, kuraGeos, machiGeos, bellGeos, W0, D0 } from "./kura.js?v=k33";
import { BellSynth } from "./bell.js?v=k1";
import { makeHereWalk } from "./herewalk.js?v=2qv";
import { installNav } from "../kit/nav.js?v=n12qv";   // 10-29 操作の設計（3 版共通）
import { makeSoundWalk } from "./soundwalk.js?v=1qv";
import { makeAmbience } from "./ambience.js?v=1";
import { SPOTS } from "./sounds.js?v=4";
import { makeEarWalk } from "./earwalk.js?v=1";
import { makeAreas } from "./areas.js?v=5n";
import { makeStartPins } from "../kit/startpins.js?v=sp13qv";
import { makeMapVeil } from "../kit/mapveil.js?v=r3qv";
import { makeMapGuide, makeEyeView } from "../kit/mapguide.js?v=mg2";
import { sunDir } from "../kit/sunpos.js?v=1qv";   // 11-02：太陽の位置
import { makeFliers } from "../kit/fliers.js?v=6qv";   // 10-30 本人「風景に鳥や虫などをとばして」：シジュウカラ（一年じゅういる鳥・iNaturalist の研究用の質の記録あり）を数羽

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const MOBILE = matchMedia("(pointer:coarse)").matches || innerWidth < 820;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const T0 = performance.now();
const QW = window.__qw = { ready: false, mode: "boot" }; QW.THREE = THREE;
const VER = "20261112k5";
const status = t => { const e = $("#bootStatus"); if (e) e.textContent = t; };

/* ---------- 描画 ---------- */
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !/[?&]aa=0/.test(location.search),   /* 2026-11-02 スマホの輪郭のギザギザ：375・CPU 4 倍の前後比較で fps の差は測れる幅に出なかった（無 11〜34／有 26〜33）ので、スマホも有りに。重い端末は画素の比を自動で下げる */ powerPreference: "high-performance" });
const PR_MAX = MOBILE ? Math.min(devicePixelRatio,1.85) : Math.min(devicePixelRatio,1.85);
let pr = PR_MAX; renderer.setPixelRatio(pr);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;   /* 11-03 sight と同じ色の出し方 */
QW.renderer = renderer; renderer.debug.checkShaderErrors = /[?&]dbg/.test(location.search);   /* 11-03 起動 2 秒：影の検査（シェーダの都度の同期待ち）を本番では外す */
const scene = new THREE.Scene(), world = new THREE.Group(); scene.add(world); QW.scene = scene;
/* 2026-10-26 本人「Qualia がメインで、風景はそのオーバーレイ」（氷川と同じ）：層を重ねているあいだ、風景（トーンマップされる物）だけ一段控えめに。印・碧・かさねっこ・札は除く。層をすべて外すと元へ */
const LANDG = { value: 0 }, LZERO = { value: 0 }; QW.LANDG = LANDG;
THREE.ShaderChunk.tonemapping_pars_fragment = "uniform float uLandG;\n" + THREE.ShaderChunk.tonemapping_pars_fragment;
THREE.ShaderChunk.tonemapping_fragment += `
#if defined( TONE_MAPPING )
{ float lu = dot(gl_FragColor.rgb, vec3(.2126, .7152, .0722)); vec3 lg = mix(vec3(lu), gl_FragColor.rgb, .85) * vec3(.94);   /* 11-10 第8周：層を重ねても風景の明るさを保つ */ gl_FragColor.rgb = mix(gl_FragColor.rgb, lg, uLandG); }
#endif
`;
THREE.Material.prototype.onBeforeCompile = function (sh) { sh.uniforms.uLandG = this.userData.land ? LANDG : LZERO; };
function landSweep() {
  const skip = new Set(), ex = o => o?.traverse(c => skip.add(c)); ex(AOI.root); ex(KASA.herd?.group);
  world.traverse(o => {
    if (!o.isMesh || skip.has(o)) return;
    for (const m of [].concat(o.material)) {
      if (!m || m.userData.land !== undefined) continue;
      if ((m.isShaderMaterial || m.isSpriteMaterial) && !m.toneMapped) { m.userData.land = false; continue; }
      if (!m.toneMapped) { m.userData.land = false; continue; }
      m.userData.land = true;
      if (Object.prototype.hasOwnProperty.call(m, "onBeforeCompile")) {
        const f = m.onBeforeCompile, ck = m.customProgramCacheKey, own = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey");
        m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.uniforms.uLandG = LANDG; };
        m.customProgramCacheKey = own ? () => ck.call(m) + "|land" : () => f.toString() + "|land";
      }
      m.needsUpdate = true;
    }
  });
}
const camera = new THREE.PerspectiveCamera(66 /* 11-03 sight と同じ画角 */, innerWidth / innerHeight, .08, 7000); scene.add(camera); QW.camera = camera;
const FOG = new THREE.Color("#c6ced8");   // 2026-10-29 夜 本人「淡くなりすぎ」→ 少し濃く（#d2d8df→#c6ced8）・歩くときの霞は 300 m から。以前の注記：空の写真の地平の色（#dddfe4 付近）に合わせ、地面の果てと空の継ぎ目を消す（旧 #b9c8d6）
scene.fog = new THREE.Fog(FOG, 900, 3800);
const hemi = new THREE.HemisphereLight("#dbe6f4", "#857c6e", 1.05); scene.environmentIntensity = .62;   /* 2026-12-07 夜：建物の面が平たく見える→空の照り返しを弱め、日の当たる面と陰の面の差を出す */   /* 2026-10-29：日の当たらない側の壁が黒く沈み、空との差で浮いていた→空と地面の照り返しを少し強く（旧 #5a5246・1.1） */ scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffeedd", 3.1); sun.position.set(-420, 380, 160); scene.add(sun, sun.target);
{ const setSun = () => { const d = sunDir(35.92348, 139.48334); sun.position.set(d.x * 600, d.y * 600, d.z * 600); QW.sunAE = [Math.round(d.az), Math.round(d.el)]; }; setSun(); setInterval(setSun, 300000); }   // 11-02 本人決定：太陽の向きは、いまの日時とこの場所から計算（kit/sunpos.js・夜は光の高さだけ 12 度で止める）   // 午後の西日（一番街の東側の店蔵の正面を照らす向き）
function skyTex() { const c = document.createElement("canvas"); c.width = 4; c.height = 256; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#6f8fb4"); g.addColorStop(.42, "#a9bfd4"); g.addColorStop(.5, "#c3cdd6"); g.addColorStop(1, "#c8ccc9"); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t; }
scene.background = skyTex();
{ const pm = new THREE.PMREMGenerator(renderer); const e = new THREE.Scene(); e.background = scene.background; scene.environment = pm.fromScene(e, .04).texture; pm.dispose(); }
// 雲のある空（walk 氷川と同じ写し：Poly Haven「Kloofendal 48d Partly Cloudy (Pure Sky)」CC0）。読めたら差し替える
const NAVY = new THREE.Color("#03060f"); QW.skyBg = scene.background;
// 2026-10-29 遠景：地平の霞。地面の果てから空へ、霧の色で薄くつなぐ帯（カメラについて回る・地面より遠くに置くので手前は隠さない）
const HAZE = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ uniforms: { uC: { value: FOG } }, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: "varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "uniform vec3 uC; varying float vY; void main(){ float a = (1. - smoothstep(-.01, .13, vY)) * .92; gl_FragColor = vec4(uC, a); \n#include <colorspace_fragment>\n}" })); HAZE.renderOrder = -9; HAZE.frustumCulled = false; scene.add(HAZE); QW.haze = HAZE;   // 2026-10-23 夜：3D 地図は暗い地（電脳の地図・氷川と同じ）
// 2026-10-23 深夜：降りる途中の空を途切れなく。暗い地（電脳の地図）から写真の空へ、高さに合わせて少しずつ（空を一度に切りかえると、真っ黒な空のこまが出た）
const VEIL = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ uniforms: { opacity: { value: 0 }, uC: { value: NAVY } }, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: "varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "uniform float opacity; uniform vec3 uC; varying float vY; void main(){ gl_FragColor = vec4(uC, opacity * mix(1., .22, smoothstep(-.16, .05, vY))); \n#include <colorspace_fragment>\n}" })); VEIL.renderOrder = -10; VEIL.visible = false; VEIL.frustumCulled = false; scene.add(VEIL);
const MAPV = .2;   /* 2026-10-28 本人：3D 地図は航空写真の地に、淡い線と面を重ねる（暗い電脳の地にしない） */
const CYBER = { v: { value: 1 }, scan: { value: 0 } };   // 3D 地図の地面：暗い地に細い格子・等高線・ゆっくり流れる光の走査（1＝地図・0＝歩く）
const cyberize = sh => { sh.uniforms.uCy = CYBER.v; sh.uniforms.uScan = CYBER.scan;
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCw;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvCw=(modelMatrix*vec4(transformed,1.)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uCy; uniform float uScan; varying vec3 vCw;\nfloat gridL(vec2 p, float s){ vec2 q=abs(fract(p/s+.5)-.5)*s; vec2 w=fwidth(p)*1.3; vec2 l=1.-smoothstep(vec2(0.),w,q); return max(l.x,l.y); }")
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nif(uCy>.001){ vec2 p=vCw.xz; float fw=length(fwidth(p)); float g1=gridL(p,100.), g2=gridL(p,20.)*(1.-smoothstep(1.5,5.,fw)); float hh=vCw.y; float cq=abs(fract(hh+.5)-.5); float cl=1.-smoothstep(0.,fwidth(hh)*1.3,cq); float sc=exp(-pow((p.y-uScan)/60.,2.)); vec3 ln=vec3(.32,.78,.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01,.025,.045),uCy); totalEmissiveRadiance+=uCy*(ln*(g1*.32+g2*.1+cl*.18)+ln*sc*(.05+g1*.4+cl*.3)); }"); };
new THREE.TextureLoader().load("web/tex/sky.webp", t => { t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; QW.skyBg = t; if (CYBER.v.value < .5) scene.background = t; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); });
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

/* ---------- データ ---------- */
let G = null, C = null, DEM = null;
const groundY = (x, z) => {
  if (!DEM) return 19.6; const g = G.dem;
  const c = Math.min(Math.max((x - g.x0) / g.cell, 0), g.nx - 1.001), r = Math.min(Math.max((z - g.z0) / g.cell, 0), g.nz - 1.001);
  const i = c | 0, j = r | 0, fx = c - i, fz = r - j, k = j * g.nx + i;
  return (DEM[k] * (1 - fx) * (1 - fz) + DEM[k + 1] * fx * (1 - fz) + DEM[k + g.nx] * (1 - fx) * fz + DEM[k + g.nx + 1] * fx * fz) / 100;
};
function atD(d) { const L = G.lineD, P = G.line; d = Math.max(0, Math.min(L[L.length - 1], d)); let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= d) lo = m; else hi = m; }
  const t = (d - L[lo]) / Math.max(1e-6, L[hi] - L[lo]), a = P[lo], b = P[hi], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / len, tz: (b[1] - a[1]) / len }; }
const _NL = { P: null, h: null, C: 25 };   // 2026-11-03 速さ：道筋の線を格子に分けて、近い区間だけ調べる（起動直後の建物の選り分けで 0.2 秒かかっていた）
function _nlGrid(P) { const C = _NL.C, h = new Map(); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1];
    for (let gx = Math.floor(Math.min(a[0], b[0]) / C); gx <= Math.floor(Math.max(a[0], b[0]) / C); gx++) for (let gz = Math.floor(Math.min(a[1], b[1]) / C); gz <= Math.floor(Math.max(a[1], b[1]) / C); gz++) { const k = gx * 65536 + gz; let l = h.get(k); if (!l) h.set(k, l = []); l.push(i); } }
  _NL.P = P; _NL.h = h; }
function nearestOnLine(x, z, maxR = 1e9) { const P = G.line, L = G.lineD; let best = 1e18, bd = 0, bs = 0, bi = 1e9;   // 2026-11-03 速さ：maxR より遠い点は全部を見ずに「遠い」と返す（起動後の群れの配置で 1 秒を超えて止まっていた）・Set を使わない
  if (_NL.P !== P) { _nlGrid(P); _NL.st = new Uint32Array(P.length); _NL.k = 0; }
  const C = _NL.C, cx = Math.floor(x / C), cz = Math.floor(z / C), st = _NL.st, tag = ++_NL.k;
  const R = Math.min(24, Math.ceil(maxR / C) + 1);
  for (let r = 0; r <= R; r++) { for (let gx = cx - r; gx <= cx + r; gx++) { const edge = gx === cx - r || gx === cx + r; for (let gz = cz - r; gz <= cz + r; gz += (edge ? 1 : 2 * r || 1)) { const l = _NL.h.get(gx * 65536 + gz); if (l) for (const i of l) if (st[i] !== tag) { st[i] = tag;
      const a = P[i], b = P[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1e-9; let t = ((x - a[0]) * vx + (z - a[1]) * vz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = a[0] + vx * t, pz = a[1] + vz * t, dd = (x - px) ** 2 + (z - pz) ** 2; if (dd < best || (dd === best && i < bi)) { best = dd; bi = i; bd = L[i] + t * Math.sqrt(l2); bs = (vx * (z - a[1]) - vz * (x - a[0])) / Math.sqrt(l2); } } } }
    if (best < 1e18 && Math.sqrt(best) <= r * C) return { d: bd, s: bs, dist: Math.sqrt(best) };
    if (r * C > maxR) return best < 1e18 ? { d: bd, s: bs, dist: Math.sqrt(best) } : { d: 0, s: 0, dist: 1e9 }; }
  best = 1e18;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1e-9; let t = ((x - a[0]) * vx + (z - a[1]) * vz) / l2; t = Math.max(0, Math.min(1, t));
    const px = a[0] + vx * t, pz = a[1] + vz * t, dd = (x - px) ** 2 + (z - pz) ** 2; if (dd < best) { best = dd; bd = L[i] + t * Math.sqrt(l2); bs = (vx * (z - a[1]) - vz * (x - a[0])) / Math.sqrt(l2); } }
  return { d: bd, s: bs, dist: Math.sqrt(best) }; }
/* 歩ける道（2026-10-25 本人「裏路地に入っても体験が続くように範囲をもう少し広げて」）：一番街の両側の裏路地・並行する道・喜多院／川越氷川神社／新河岸川への道。
   OSM の公道と一般に通れる道だけ（_dev/build_data.py の build_walk）。起動のあとに読む（読むまでは道筋 A のまわり 14 m だけ） */
const NET = { segs: null, hash: new Map(), cell: 20, box: null, p: null };
function loadNet() {
  return NET.p ||= fetch("web/geo/walk.json?v=" + VER).then(r => r.json()).then(j => {
    const S = []; for (const w of j.w) { const hw = w[0]; for (let i = 1; i + 3 < w.length; i += 2) S.push(w[i], w[i + 1], w[i + 2], w[i + 3], hw); }
    const segs = new Float32Array(S), c = NET.cell;
    for (let s = 0; s < segs.length; s += 5) { const x0 = Math.min(segs[s], segs[s + 2]) - 12, x1 = Math.max(segs[s], segs[s + 2]) + 12, z0 = Math.min(segs[s + 1], segs[s + 3]) - 12, z1 = Math.max(segs[s + 1], segs[s + 3]) + 12;
      for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let k = Math.floor(z0 / c); k <= Math.floor(z1 / c); k++) { const key = i * 4096 + k; let a = NET.hash.get(key); if (!a) NET.hash.set(key, a = []); a.push(s); } }
    NET.segs = segs; NET.box = j.box; NET.pw = (j.pw || []).map(f => { const r = []; for (let i = 0; i + 1 < f.length; i += 2) r.push({ x: f[i], y: f[i + 1] }); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); } return { r, x0, x1, z0, z1 }; }); QW.NET = NET; return NET;
  }).catch(e => { console.warn("歩ける道を読み込めませんでした", e?.message ?? e); return null; });
}
const _nn = { dist: 1e9, x: 0, z: 0, hw: 0, tx: 0, tz: 1 };
function netNear(x, z, R = 24, out = _nn) {   // いちばん近い歩ける道（中心の線までの距離と、その点・半幅・向き）
  out.dist = 1e9; out.hw = 0; const S = NET.segs; if (!S) return out; const c = NET.cell, r = Math.ceil(R / c), ci = Math.floor(x / c), ck = Math.floor(z / c);
  for (let i = ci - r; i <= ci + r; i++) for (let k = ck - r; k <= ck + r; k++) { const a = NET.hash.get(i * 4096 + k); if (!a) continue;
    for (const s of a) { const ax = S[s], az = S[s + 1], vx = S[s + 2] - ax, vz = S[s + 3] - az, l2 = vx * vx + vz * vz || 1e-9; let t = ((x - ax) * vx + (z - az) * vz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = ax + vx * t, pz = az + vz * t, d = Math.hypot(x - px, z - pz); if (d - S[s + 4] < out.dist - out.hw) { const l = Math.sqrt(l2); out.dist = d; out.x = px; out.z = pz; out.hw = S[s + 4]; out.tx = vx / l; out.tz = vz / l; } } }
  return out;
}
function netFar(x, z) {   // 範囲の外から：いちばん近い歩ける道まで（全部を見る・現在地の判定にだけ使う）
  const S = NET.segs; let best = 1e9, bx = 0, bz = 0; if (!S) return { dist: best };
  for (let s = 0; s < S.length; s += 5) { const ax = S[s], az = S[s + 1], vx = S[s + 2] - ax, vz = S[s + 3] - az, l2 = vx * vx + vz * vz || 1e-9; let t = ((x - ax) * vx + (z - az) * vz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + vx * t, pz = az + vz * t, d = Math.hypot(x - px, z - pz); if (d < best) { best = d; bx = px; bz = pz; } }
  return { dist: best, x: bx, z: bz };
}
const onNet = (x, z, m = 0) => { const n = netNear(x, z, 20); return n.dist <= n.hw + m; };
const stAt = s => s.x != null ? { x: s.x, z: s.z, tx: 0, tz: -1 } : atD(s.d);   // 2026-10-26 広げたエリアの始める所は x・z で
const stYaw = s => s.yaw != null ? s.yaw : yawAlong(s.d);
const yawAlong = d => { const a = atD(d); return Math.atan2(-a.tx, -a.tz); };   // 道のりの増える向き（北へ）を向く

const TL = new THREE.TextureLoader();
const texP = (u, srgb = true) => new Promise((res, rej) => TL.load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 2 : 8; res(t); }, undefined, rej));

/* ---------- 地形（標高 5 m 格子・空中写真） ---------- */
const DESAT = { value: 0 };   // 2026-10-23 公開前：鳥の高さで見ると、空中写真の粗い所が青緑の水面のように見えたので、sight では写真の色みを抜いて灰にする
const desat = m => { m.onBeforeCompile = (sh => { const prev = m._obc; return s => { prev && prev(s); s.uniforms.uDesat = DESAT; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDesat;").replace("#include <map_fragment>", "#include <map_fragment>\n { float lu=dot(diffuseColor.rgb,vec3(.299,.587,.114)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lu*1.03,lu,lu*.95),uDesat); }"); }; })(); return m; };
/* 2026-10-27 夜：地形の外の地面に、国土地理院 シームレス空中写真 z14（tex/far_photo.webp）を貼る（共通部品 kit/ground_far.js。灰色の無地にしない・作った模様は描かない） */
function buildFarGround() {
  const d = G.dem, x0 = d.x0, z0 = d.z0, x1 = d.x0 + (d.nx - 1) * d.cell, z1 = d.z0 + (d.nz - 1) * d.cell, R = 26000;
  const ll2 = (lon, lat) => [(lon - G.origin[1]) * G.kx, -(lat - G.origin[0]) * G.ky];
  const [rx0, rz0] = ll2(139.41650390625, 35.978006180855665), [rx1, rz1] = ll2(139.54833984375, 35.87124685002796);
  const sh = new THREE.Shape([new THREE.Vector2(-R, -R), new THREE.Vector2(R, -R), new THREE.Vector2(R, R), new THREE.Vector2(-R, R)]);
  sh.holes.push(new THREE.Path([new THREE.Vector2(x0 + 2, -z0 - 2), new THREE.Vector2(x0 + 2, -z1 + 2), new THREE.Vector2(x1 - 2, -z1 + 2), new THREE.Vector2(x1 - 2, -z0 - 2)]));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
  const gm = groundFarMat(THREE, { hole: [x0, z0, x1, z1], base: "#7d7a74", rect: [rx0, rz0, rx1, rz1] }); QW.farGM = gm;
  setTimeout(() => TL.load("web/tex/far_photo.webp?v=1", t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 2 : 4; gm.userData.gf.gfMap.value = t; gm.userData.gf.gfOn.value = 1; }), 2600);
  const m = new THREE.Mesh(g, gm); m.name = "farPhoto"; m.position.y = d.min - .6; m.renderOrder = -2; world.add(m); QW.farPhoto = m;
  setTimeout(() => { const o = world.getObjectByName("farGround"); if (o) o.visible = false; }, 0);   // 前からある無地の遠い地面は隠す（重なってちらつくため）
}

async function buildBase() {
  status("地形を読み込んでいます");
  const [g, c, dem] = await Promise.all([fetch("web/geo/geo.json?v=" + VER).then(r => r.json()), fetch("web/app/content.json?v=" + VER + "p1").then(r => r.json()), fetch("web/geo/demd.bin?v=" + VER).then(r => r.arrayBuffer()), loadNet()]);   // 歩ける道（30 KB）も一緒に
  QW.tFetch = performance.now() - T0; G = g; C = c; DEM = (u => { const n = u.length >> 1, nx = g.dem.nx, o = new Int16Array(n); for (let k = 0; k < n; k++) { const v = (u[k] | (u[n + k] << 8)) << 16 >> 16; o[k] = (k % nx ? o[k - 1] : 0) + v; } return o; })(new Uint8Array(dem));   /* 11-12 地形は横の差分＋上下の桁を分けて送る（gzip で約 389→279 KB・中身は同じ） */ QW.G = G; QW.C = C;
  const d = G.dem, st = MOBILE ? 2 : 1, nx = Math.floor((d.nx - 1) / st) + 1, nz = Math.floor((d.nz - 1) / st) + 1;
  const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), idx = [];
  const ph = G.photo;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = d.x0 + i * st * d.cell, z = d.z0 + j * st * d.cell;
    pos[k * 3] = x; pos[k * 3 + 1] = DEM[(j * st) * d.nx + i * st] / 100; pos[k * 3 + 2] = z; uv[k * 2] = (x - ph.x0) / (ph.x1 - ph.x0); uv[k * 2 + 1] = 1 - (z - ph.z0) / (ph.z1 - ph.z0); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c2 = a + nx, e = c2 + 1; idx.push(a, c2, b, b, c2, e); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const PH0 = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); PH0.colorSpace = THREE.SRGBColorSpace; PH0.needsUpdate = true;   /* 11-05 起動 2 秒：写真が来たときに材質を組み直さない（はじめから「絵あり」の形で組む＝375 で 2 度目の組み立てが起動に重なっていた） */
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, color: "#55534e", map: PH0 });   // 2026-10-23 本人「舗装が白くて眩しい」→ 明度を下げ、少し暖かい灰へ（写真が来たら #9c968c）
  mat._obc = cyberize; desat(mat);
  { const o = mat.onBeforeCompile, E = { value: new THREE.Vector4(d.x0, d.z0, d.x0 + (d.nx - 1) * d.cell, d.z0 + (d.nz - 1) * d.cell) };   // 2026-10-29 遠景：地形の縁（外の地面より高い所で切れて、地平に濃い段が出ていた）を、縁の 260 m で霞の色へ溶かす。歩くときだけ（3D 地図は変えない）
    mat.onBeforeCompile = sh => { o(sh); sh.uniforms.uEdgeB = E; sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uEdgeB;").replace("#include <fog_fragment>", "#include <fog_fragment>\n#ifdef USE_FOG\n{ vec2 ed = min(vCw.xz - uEdgeB.xy, uEdgeB.zw - vCw.xz); float ek = (1. - smoothstep(0., 260., min(ed.x, ed.y))) * (1. - uCy); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ek); }\n#endif"); }; }   // 2026-10-23 夜：空中写真は 3D 地図では使わない（電脳の地図に）。歩くときの地面のためだけに、起動のあとで読む
  setTimeout(() => texP(MOBILE ? "web/geo/photo_1k.webp" : "web/geo/photo_2k.webp").then(photo => { mat.map = photo; mat.color.set("#9c968c"); }).catch(() => { }), 1800); const terrain = new THREE.Mesh(geo, mat); terrain.name = "terrain"; world.add(terrain); QW.terrain = terrain; buildDigi(geo);
  buildRoute(); buildWater(); buildFarGround(); QW.late = () => { const n0 = world.children.length; buildRoads(); buildMarkings(); const A = world.children.slice(n0); for (const o of A) o.layers.set(5); const on = () => { for (const o of A) o.layers.set(0); }; try { Promise.all(A.map(o => renderer.compileAsync(o, camera, scene))).then(on, on); } catch { on(); } };   /* 11-05 起動：道の帯と路面の標示は上空では出していない（low のときだけ）ので、操作できるようになってから（渋谷と同じ） */
  if (G.near) setTimeout(() => texP(MOBILE ? "web/geo/near_lo.webp" : "web/geo/near_hi.webp").then(t => {   // 道筋のまわりだけ、細かい写真（約 0.5 m）を上に重ねる
    const n = G.near, d2 = G.dem, i0 = Math.max(0, Math.floor((n.x0 - d2.x0) / d2.cell)), i1 = Math.min(d2.nx - 1, Math.ceil((n.x1 - d2.x0) / d2.cell)), j0 = Math.max(0, Math.floor((n.z0 - d2.z0) / d2.cell)), j1 = Math.min(d2.nz - 1, Math.ceil((n.z1 - d2.z0) / d2.cell));
    const w = i1 - i0 + 1, h = j1 - j0 + 1, P = new Float32Array(w * h * 3), U = new Float32Array(w * h * 2), I = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, x = d2.x0 + (i0 + i) * d2.cell, z = d2.z0 + (j0 + j) * d2.cell; P[k * 3] = x; P[k * 3 + 1] = DEM[(j0 + j) * d2.nx + i0 + i] / 100 + .02; P[k * 3 + 2] = z; U[k * 2] = (x - n.x0) / (n.x1 - n.x0); U[k * 2 + 1] = 1 - (z - n.z0) / (n.z1 - n.z0); }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(P, 3)); g2.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g2.setIndex(I); g2.computeVertexNormals();
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m2 = new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: "#8f8a82", polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const det = texLate("web/tex/pave_c.webp"); det.wrapS = det.wrapT = THREE.RepeatWrapping; det.colorSpace = THREE.SRGBColorSpace; det.anisotropy = MOBILE ? 4 : 8;
    m2.onBeforeCompile = sh => { sh.uniforms.uDet = { value: det };   /* 11-02 採点 P1「右手の地面が水面のよう」：空中写真（約 0.5 m）は目の高さでは流れて見えるので、近くは CC0 の石と土の地肌（pave_c）に置きかえ、遠くだけ写真の色に */
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uDet; varying vec3 vWp;").replace("#include <map_fragment>", "#include <map_fragment>\n float eg=min(min(vMapUv.x,1.-vMapUv.x),min(vMapUv.y,1.-vMapUv.y)); if(eg<0.) discard;\n { vec3 dc=texture2D(uDet, vWp.xz/2.4).rgb; float gB=texture2D(uDet, vWp.xz/13.+.37).g, gF=texture2D(uDet, vWp.xz/.75).r; float gM=texture2D(uDet, vWp.xz/4.1+.71).b, gF2=texture2D(uDet, vWp.xz/.31+.13).r; dc*=(.62+gB*.8)*(.78+gF*.44)*(.9+gM*.2)*(.93+gF2*.14); dc=mix(dc, dc*vec3(1.08,.98,.84), smoothstep(.45,.7,gB));   /* 11-10 第9周：無地に見えないよう、大きなむら（13 m）と足もとの粒（0.75 m）を重ねる */ float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)); float k=1.-smoothstep(60.,150.,distance(vWp,cameraPosition)); diffuseColor.rgb=mix(diffuseColor.rgb, dc*vec3(.78,.76,.73)*(.75+lum*.6), k*.85); }"); };
    m2._obc = m2.onBeforeCompile; desat(m2);
    const near = new THREE.Mesh(g2, m2); near.renderOrder = 1; world.add(near); QW.near = near;
  }).catch(() => { }), 2200);
}
/* 道：OSM の道を地面に沿った帯に（道筋 A は HUD の光る線を重ねる） */
let ASPH = null;
function texLate(u) {   // 2026-10-28 深夜 3D：道・建物の質感は、操作できるようになってから読む（起動 5 秒の決まり。それまでは色だけ）
  const t = new THREE.Texture(); const go = () => TL.load(u, im => { t.image = im.image; t.needsUpdate = true; });
  if (QW.ready) go(); else { const w = () => QW.ready ? setTimeout(go, 300) : setTimeout(w, 200); w(); } return t;
}
function roadMat() {   // 道の面：Poly Haven「Asphalt 04」（CC0）の色・法線・粗さ。3 m ごとに繰り返し、大きなむら（補修跡・踏まれた筋）を重ねて繰り返しを目立たせない
  if (ASPH) return ASPH;
  const ld = (u, srgb) => { const t = texLate(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 12; return t; };
  const m = new THREE.MeshStandardMaterial({ map: ld("web/tex/asphalt_c.webp", true), normalMap: ld("web/tex/asphalt_n.webp"), normalScale: new THREE.Vector2(1.5, 1.5), roughnessMap: ld("web/tex/asphalt_r.webp"), roughness: 1, color: "#7b7974", metalness: 0, envMapIntensity: .35, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vWxz;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWxz=(modelMatrix*vec4(transformed,1.)).xz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vWxz;\nfloat n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}")
      .replace("#include <map_fragment>", "#include <map_fragment>\n float big=n2(vWxz*.07)*.6+n2(vWxz*.23)*.4; float pch=smoothstep(.62,.66,n2(vWxz*.045+3.1)); diffuseColor.rgb*=mix(.76,1.18,big); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.74,pch*.85); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.03,1.02,1.),smoothstep(.42,.78,n2(vWxz*.13+7.3)));\n float trk=n2(vec2(vMapUv.x*7.,vMapUv.y*.35)); float lane=smoothstep(.55,.8,trk); diffuseColor.rgb*=1.-lane*.12; float fine=n2(vWxz*1.7)*.5+n2(vWxz*4.3)*.5; diffuseColor.rgb*=.84+fine*.3; float agg=step(.82,fract(sin(dot(floor(vWxz*22.),vec2(12.9898,78.233)))*43758.5)); diffuseColor.rgb*=1.+agg*.22-step(.9,fract(sin(dot(floor(vWxz*17.+.5),vec2(39.3,11.7)))*43758.5))*.18;   /* 11-10 第6周 採点「道が無地の灰色」：骨材の粒の明暗を足す */ float crk=1.-smoothstep(.0,.025,abs(n2(vWxz*.5+7.3)-.5)); diffuseColor.rgb*=1.-crk*.08*step(.5,n2(vWxz*.11));   /* 11-02 採点「舗装の黒い曲線」→ 補修跡はごく淡く */ diffuseColor.rgb*=vec3(1.,1.,.985); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.03,1.02,.98),smoothstep(.45,.75,n2(vWxz*.03+1.7))*.6);   /* 11-10 第7周 採点「路面の体温」：日に温められた砂色を淡く */")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor - lane*.06 - pch*.04, .78, 1.);   /* 11-02 採点 P1「右手の地面が水面のよう」→ 照りを抑える */");   // 10-27 夜：踏まれた轍の筋（少し暗くつやが出る）・細かな粒のむら・細いひびと補修跡
  };
  return ASPH = m;
}
function ribbon(pts, w, lift = .05, uvScale = 3, wRef = 0) {   /* 11-22：wRef＝歩道の帯の幅。車道の高さを歩道の帯の両端の地面の高さから同じ割合で決め、歩道の帯の面より必ず上に置く（車道と歩道の面が交差して、土の面の縁が四角いギザギザに見えていた） */
  const P = [], U = [], I = []; let acc = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const nx = -tz * w / 2, nz = tx * w / 2, p = pts[i];
    if (wRef > w) { const f = w / wRef, rx = -tz * wRef / 2, rz = tx * wRef / 2, ya = groundY(p[0] + rx, p[1] + rz), yb = groundY(p[0] - rx, p[1] - rz), ym = (ya + yb) / 2; P.push(p[0] + nx, ym + (ya - ym) * f + lift, p[1] + nz, p[0] - nx, ym + (yb - ym) * f + lift, p[1] - nz); } else
    P.push(p[0] + nx, groundY(p[0] + nx, p[1] + nz) + lift, p[1] + nz, p[0] - nx, groundY(p[0] - nx, p[1] - nz) + lift, p[1] - nz); U.push(0, acc / uvScale, w / uvScale, acc / uvScale);
    if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function densify(pts, step = 3) { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; }
function buildRoads() {
  const gs = []; const cp = [0, 0];
  for (const r of G.roads) { if (r.w < 2.5 && !MOBILE) { } const near = r.p.some(p => Math.hypot(p[0] - cp[0], p[1] - cp[1]) < 1400); if (!near) continue; gs.push(ribbon(densify(r.p, 4), r.w, .04 + r.w * .002, 3, r.w >= 7 && r.p.some(p => Math.hypot(p[0], p[1] - 400) < 900) ? r.w + 4.6 : 0)); }
  const m = new THREE.Mesh(mergeIdx(gs), roadMat()); m.name = "roads"; world.add(m); QW.roads = m;
  paveStreets(G.roads.filter(r => /大正浪漫|クレアモール/.test(r.nm)).map(r => ({ k: /大正浪漫/.test(r.nm) ? "T" : "M", P: r.p, w: r.w + .4 })));
  // 歩道（模式）：車の通る道の両わきに、コンクリートの舗装の帯を道の下に敷く（Poly Haven「Concrete Pavement」CC0）
  const sw = []; for (const r of G.roads) { if (r.w < 7) continue; if (!r.p.some(p => Math.hypot(p[0], p[1] - 400) < 900)) continue; sw.push(ribbon(densify(r.p, 4), r.w + 4.6, .03, 1.2)); }
  if (sw.length) { const ld = (u, srgb) => { const t = texLate(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
    const pm = new THREE.MeshStandardMaterial({ map: ld("web/tex/pave_c.webp", true), normalMap: ld("web/tex/pave_n.webp"), color: "#b6b0a6" /* 12-01 採点「車道と歩道の差がない」：歩道を明るい石の色に */, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5 });
    pm.normalScale.set(1.6, 1.6); pm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n{ vec2 tq = vMapUv * vec2(3., 6.); float tr = floor(tq.y); float tc = floor(tq.x + mod(tr, 2.) * .5); float th = fract(sin(dot(vec2(tc, tr), vec2(12.9898, 78.233))) * 43758.5); float th2 = fract(th * 17.31); diffuseColor.rgb *= .9 + th * .2; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.04, 1., .95), step(.7, th2) * .6); }"); }; pm.customProgramCacheKey = () => "walkTile";   // 2026-10-29 足もと：平板（pave_c は 1 枚に 3 列×6 段の馬目地）を一枚ずつ明るさ ±10％・わずかな黄み（3 割の板）で揺らし、法線を 1.6 倍に。近寄っても同じ板が並ぶ一枚の模様に見えないように
    const pv = new THREE.Mesh(mergeIdx(sw), pm); pv.name = "walkway"; world.add(pv); QW.pave = pv; }
}
/* 2026-10-26 通りごとの舗装（模式）：大正浪漫夢通り＝石の平板（Poly Haven「Stone Tiles 02」CC0）、クレアモール＝御影石の平板（Poly Haven「Granite Tile」CC0）。中央通りはアスファルトのまま */
const PAVE = {};
function paveMat(k) {
  if (PAVE[k]) return PAVE[k];
  const ld = (u, srgb) => { const t = texLate(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
  const m = k === "T" ? new THREE.MeshStandardMaterial({ map: ld("web/tex/stile_c.webp", true), normalMap: ld("web/tex/stile_n.webp"), color: "#8c8579", roughness: .95, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })
    : new THREE.MeshStandardMaterial({ map: ld("web/tex/granite_c.webp", true), normalMap: ld("web/tex/granite_n.webp"), color: "#8a8784", roughness: .9, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
  return PAVE[k] = m;
}
function paveStreets(list, parent) {   // list＝[{k, P, w}]
  const by = { T: [], M: [] }; for (const r of list) if (by[r.k] && r.P.length > 1) by[r.k].push(ribbon(densify(r.P, 3), r.w, .07 + r.w * .002, r.k === "T" ? 2.4 : 1.6));
  for (const k in by) if (by[k].length) { const m = new THREE.Mesh(mergeIdx(by[k]), paveMat(k)); m.renderOrder = 1; m.name = "pave_" + k; (parent || world).add(m); if (!parent) (QW.paveSt ||= []).push(m); }
}
function offsetLine(P, d) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; out.push([P[i][0] - tz / l * d, P[i][1] + tx / l * d]); } return out; }
function markMat(kind) {   // 路面標示（白・実寸の模式）：0＝実線、1＝破線（5 m 引いて 5 m あける）、2＝横断歩道の縞（幅 45 cm・間 45 cm）
  const m = new THREE.MeshStandardMaterial({ color: "#d9d8d2", roughness: .7, metalness: 0, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -10 });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n" + (kind === 1 ? "if (fract(vUv.y / 10.) > .5) discard;" : kind === 2 ? "if (fract(vUv.x / .9) > .5) discard;" : "") + "\nfloat wear = fract(sin(dot(floor(vUv * vec2(9., 3.)), vec2(12.9898, 78.233))) * 43758.5); diffuseColor.rgb *= .86 + .14 * wear;"); };
  m.defines = { USE_UV: "" }; m.customProgramCacheKey = () => "mark" + kind; return m;
}
function buildMarkings() {   // 川越：渋谷・大宮と同じ作り（2026-10-27）
    // 2026-10-27 本人「道路もリアルに」：横断歩道（OSM の crossing）・車道の中央の破線と外側線・縁石（模式・実寸）。店名や字は描かない
  const solid = [], dash = [], zebra = [], curb = [], side = [];
  const ICH = G.roads.filter(r => /中央通り|一番街/.test(r.nm || "")).flatMap(r => densify(r.p, 6));
  for (const r of G.roads) { if (!/^(trunk|primary|secondary|tertiary|unclassified|residential)$/.test(r.k) || r.p.length < 2 || /大正浪漫|クレアモール|菓子屋/.test(r.nm || "")) continue;   /* 川越：歩行者の通りには線も縁石も引かない */ const P = densify(r.p, 3);
    if (r.w >= 7 && (/中央通り|一番街/.test(r.nm || "") || r.p.some(p => ICH.some(q => Math.abs(p[0] - q[0]) < 8 && Math.abs(p[1] - q[1]) < 8)))) {   /* 名のない同じ通りの切れ端も */ for (const sg of [-1, 1]) side.push(ribbon(offsetLine(P, sg * (r.w / 2 - 1.05)), 2.1, .1, 1)); continue; }   /* 2026-11-02 採点「白線入りの広い車道」→ 一番街は白線も縁石も引かず、両脇を石の色の歩く帯（約 2 m）にして、歩く道の幅に見せる（模式） */
    if (r.w >= 7) { if (!/中央通り|一番街/.test(r.nm || "")) dash.push(ribbon(P, .15, .07, 1));   /* 2026-10-27 一番街（中央通り）は中央線の有無を典拠で確かめられないので引かない（控えめに） */ for (const sg of [-1, 1]) { const E = offsetLine(P, sg * (r.w / 2 - .35)); solid.push(ribbon(E, .15, .07, 1)); curb.push(ribbon(offsetLine(P, sg * (r.w / 2 + .12)), .24, .16, 1)); } }
    else if (r.w >= 5) { for (const sg of [-1, 1]) curb.push(ribbon(offsetLine(P, sg * (r.w / 2 + .1)), .2, .14, 1)); } }
  for (const x of G.xing || []) { const P = []; for (let i = 1; i + 1 < x.length; i += 2) P.push([x[i], x[i + 1]]); if (P.length > 1) zebra.push(ribbon(densify(P, 2), x[0], .075, 1)); }
  const add = (gs, mat, nm) => { if (!gs.length) return; const m = new THREE.Mesh(mergeIdx(gs), mat); m.name = nm; m.renderOrder = 1; world.add(m); };
  add(solid, markMat(0), "markSolid"); add(dash, markMat(1), "markDash"); add(zebra, markMat(2), "zebra");
  add(curb, new THREE.MeshStandardMaterial({ color: "#a9a6a0", roughness: .9, map: (t => (t.wrapS = t.wrapT = THREE.RepeatWrapping, t.colorSpace = THREE.SRGBColorSpace, t))(texLate("web/tex/pave_c.webp")), polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9 }), "curb");
  add(side, new THREE.MeshStandardMaterial({ color: "#b3aa9c", roughness: .88, map: (t => (t.wrapS = t.wrapT = THREE.RepeatWrapping, t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = MOBILE ? 4 : 8, t))(texLate("web/tex/pave_c.webp")), polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, onBeforeCompile: sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n{ vec2 q = vMapUv; float u = q.x; float eL = u, eR = 2.1 - u; float ed = min(eL, eR); float kerb = 1. - step(.2, ed); float gap = (1. - smoothstep(.0, .025, abs(ed - .2))); float row = floor(q.y / .9); vec2 sl = vec2((u - .2) / .85 + mod(row, 2.) * .5, q.y / .9); vec2 cf = fract(sl); vec2 ci = floor(sl); float jn = (1. - smoothstep(.0, .035, min(min(cf.x, 1. - cf.x) * .85, min(cf.y, 1. - cf.y) * .9))) * (1. - kerb); float rnd = fract(sin(dot(ci, vec2(12.9898, 78.233))) * 43758.5); diffuseColor.rgb *= (1. - kerb) * (.9 + rnd * .16) + kerb * 1.12; diffuseColor.rgb *= 1. - jn * .3 - gap * .45; }   /* 11-11 採点「路面が単調」：石の板（約 0.85×0.9 m・半枚ずらし）の継ぎ目と、車道との際の縁石（幅 20 cm・模式） */"); } }), "sideWalk");
  QW.marks = { side: side.length, solid: solid.length, dash: dash.length, zebra: zebra.length, curb: curb.length };
}
function mergeIdx(gs) {   // 11-05 起動：配列への push をやめ、はじめに大きさを数えて型つきの配列へ写す（中身は同じ）
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), U = new Float32Array(nv * 2), N = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0;
  for (const g of gs) { const ix = g.index.array; P.set(g.attributes.position.array, v * 3); U.set(g.attributes.uv.array, v * 2); N.set(g.attributes.normal.array, v * 3); for (let i = 0; i < ix.length; i++) I[k + i] = ix[i] + v; k += ix.length; v += g.attributes.position.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; }
function buildWater() {
  const gs = G.water.filter(w => w.k === "river").map(w => ribbon(densify(w.p, 4), 14, .3));
  if (!gs.length) return; const m = new THREE.Mesh(mergeIdx(gs), new THREE.MeshStandardMaterial({ color: "#3d5560", roughness: .15, metalness: .1, transparent: true, opacity: .9 })); world.add(m);
}
let ROUTE = null;
function buildRoute() {   // 道筋 A：上空では光る線、歩くときは足もとの細い目盛り
  const pts = G.line.map(p => new THREE.Vector3(p[0], groundY(p[0], p[1]) + .35, p[1]));
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  ROUTE = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#7fe3f7", transparent: true, opacity: .95, depthTest: false, fog: false })); ROUTE.renderOrder = 4; world.add(ROUTE);
}

/* ---------- 建物：OSM の平面＋模式の高さ → 半透明の薄いグラフィック（面はごく薄く・輪郭の線・階の線・上へ抜ける走査の帯） ---------- */
const BLDU = { t: { value: 0 } };
async function buildBuildings() {
  const [buf] = await Promise.all([fetch("web/geo/bld.bin?v=" + VER).then(r => r.arrayBuffer()), loadNet(), AREAS.load()]), a = new Int16Array(buf);
  const B = NET.box || [0, 0, 0, 0], inBox = (x, z, m) => x > B[0] - m && x < B[2] + m && z > B[1] - m && z < B[3] + m;   // 歩ける道の範囲（とそのまわり）
  const P = [], Y0 = [], E = [], F = [], MC = [], LIM = MOBILE ? 700 : 1600;   // MC＝上空と歩くときの不透明の町並みの色（11-02 P1「上から透けた箱」）
  let i = 0, nb = 0;
  while (i < a.length) {
    const n = a[i], hRaw = a[i + 1], low = (hRaw & 0x4000) !== 0, h = (hRaw & 0x3fff) / 10, y = a[i + 2] / 10; i += 3;
    const cx = a[i]/10, cz = a[i+1]/10, box = inBox(cx, cz, 60); if (Math.hypot(cx, cz - 400) > LIM && !inBox(cx, cz, MOBILE ? 120 : 300)) {i+=2*n;continue;} if (!low && AREAS.owned(cx, cz)) {i+=2*n;continue;} nb++;const ring = []; for (let k = 0; k < n; k++) { ring.push(new THREE.Vector2(a[i] / 10, a[i + 1] / 10)); i += 2; }

    const top = low ? y + .06 : y + (Math.abs(THREE.ShapeUtils.area(ring)) < 25 ? Math.min(h, 2.6) : h),   /* 11-10 第6周：25 m² 未満（物置ほど）は高さを 2.6 m まで */ far = !box && Math.hypot(cx, cz - 400) > 600;   // 型を置いた所は、地面の地割の線だけ
    if (!low && box && NET.pw) { let mx = 0, mz = 0; for (const p of ring) { mx += p.x; mz += p.y; } mx /= n; mz /= n; const A = Math.abs(THREE.ShapeUtils.area(ring));
      if (A > 18 && A < 3000 && (Math.hypot(mx - 465, mz + 440) < 62 || NET.pw.some(w => mx > w.x0 && mx < w.x1 && mz > w.z0 && mz < w.z1 && inRing(w.r, mx, mz))) && !netCrosses(ring)) { addTemple(ring, y, A); continue; } }   // 2026-10-26 川越氷川神社の境内（OSM では点だけ）も寺社の型に   // 2026-10-25 寺社の境内の建物＝寺社の建物の型（模式）
    if (!low && !far && streetSide(ring)) { addSolid(ring, y, top, SOLID, eraAt(ring)); for (let k = 0; k < n; k++) { const p = ring[k], q = ring[(k + 1) % n]; E.push(p.x, top, p.y, q.x, top, q.y); } continue; }   // 2026-10-24 本人「人が歩くところは透明にしない」＝通りに面した建物は不透明の壁に（入れない）
    if (!low && box && Math.abs(THREE.ShapeUtils.area(ring)) < 12) { QW.nMassSkip = (QW.nMassSkip || 0) + 1; continue; }   /* 11-10 第6周 採点「通りの真ん中の黒い直方体」：高さのデータのない 12 m² 未満の塊は 5.5 m の黒い柱になっていた（仲町の交差点）→ 描かない */
    if (!low && box) { SOLID.polys[regSolidTo(ring, SOLID)].far = 1; QW.nMassSolid = (QW.nMassSolid || 0) + 1; }   /* 11-05 採点 P1「本川越駅から駅舎へ歩くと建物の中へ入り、画面が壁一色」：歩くときは不透明に描く町並みの建物（道が中を通るもの・通りから離れたもの）も、足もとの輪郭でぶつかる */
    const hr = Math.abs(Math.sin(cx * 12.9898 + cz * 78.233) * 43758.5453) % 1, wc = MASS_WALL[Math.floor(hr * MASS_WALL.length)], rc0 = (h < 9 ? TILE_ROOF : FLAT_ROOF)[Math.floor(((hr * 7) % 1) * (h < 9 ? TILE_ROOF.length : FLAT_ROOF.length))];
    for (let k = 0; k < n; k++) { const p = ring[k], q = ring[(k + 1) % n]; if (!low) for (let m = 0; m < 6; m++) MC.push(...(m === 2 || m === 4 || m === 5 ? wc : [wc[0] * .8, wc[1] * .8, wc[2] * .8]));
      P.push(p.x, y, p.y, q.x, y, q.y, q.x, top, q.y, p.x, y, p.y, q.x, top, q.y, p.x, top, p.y); for (let m = 0; m < 6; m++) Y0.push(y);
      if (!far || low) { E.push(p.x, top, p.y, q.x, top, q.y); if (!low) E.push(p.x, y, p.y, p.x, top, p.y); } }
    if (low) { P.length -= n * 18; Y0.length -= n * 6; }   // 店蔵の型を置いた所は、面を描かず地割の線だけ
    { const tri = THREE.ShapeUtils.triangulateShape(ring, []); for (const [u, v, w] of tri) for (const t of [u, w, v]) { if (!low) { P.push(ring[t].x, top, ring[t].y); Y0.push(y); MC.push(...rc0); } if (!far) F.push(ring[t].x, groundY(ring[t].x, ring[t].y) + .05, ring[t].y); } }   // 屋根の面と、足もとの覆い（空中写真の屋根が地面に写るのを隠す）
    if (nb % 600 === 0) await new Promise(r => setTimeout(r, 0));   // 区切って作る（読み込みのあいだも画を止めない）
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("y0", new THREE.Float32BufferAttribute(Y0, 1)); g.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: BLDU.t, amul: { value: 1 }, c: { value: new THREE.Color("#9ad8ea") }, fogColor: { value: scene.fog.color }, fogNear: { value: 0 }, fogFar: { value: 0 } },
    vertexShader: `attribute float y0; varying float vY, vH, vUp; varying float vFogDepth; varying vec3 vN;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vY=position.y; vH=position.y-y0; vN=normal; vFogDepth=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float t; uniform float amul; uniform vec3 c; uniform vec3 fogColor; uniform float fogNear, fogFar; varying float vY, vH, vUp; varying float vFogDepth; varying vec3 vN;
      void main(){ float side=1.-abs(normalize(vN).y); float a=.012+.028*side; float near=smoothstep(10.,60.,vFogDepth); a*=mix(.15,1.,near);   // 10-27 夜：箱を控えめに（印より目立たない）
        float fl=smoothstep(.06,0.,abs(fract(vH/3.2)-.5)*2.-.94); a+=fl*.045*side*near;             // 階の線（3.2 m ごと・模式）
        float sc=exp(-pow((fract(vH*.05-t*.12)-.5)*9.,2.)); a+=sc*.025*side*near;                     // 上へ抜ける走査の帯
        float f=smoothstep(fogNear,fogFar,vFogDepth); gl_FragColor=vec4(c,a*amul*(1.-f*.9)); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(g, mat); m.renderOrder = 2; m.name = "bld"; world.add(m);
  { const mg = new THREE.BufferGeometry(); mg.setAttribute("position", g.attributes.position); mg.setAttribute("normal", g.attributes.normal); mg.setAttribute("y0", g.attributes.y0); mg.setAttribute("color", new THREE.Float32BufferAttribute(MC, 3));   /* 11-02 P1「上空から屋根が同じ・透けた箱」→ 歩く・飛ぶときは、通りから外れた建物も不透明の壁と屋根（色は棟ごと・模式）。地図のときは今までの HUD の箱 */
    const mmat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mmat.onBeforeCompile = sh => {   /* 11-10 第5周：箱の壁に、石の土台・階の庇の影・板目の縦の揺らぎ・上へ明るむ陰影（シェーダーの数行・三角形は増やさない） */
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float y0; varying float vH; varying vec3 vWp; varying float vSide;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH = position.y - y0; vWp = position; vSide = 1. - abs(normal.y);");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH; varying vec3 vWp; varying float vSide;").replace("#include <color_fragment>", "#include <color_fragment>\nif (vSide > .5) { float u = vWp.x + vWp.z; float n = fract(sin(floor(u * 3.) * 12.9898) * 43758.5453); diffuseColor.rgb *= .8 + .26 * n * step(.5, fract(u * 3.)) + .1; diffuseColor.rgb *= mix(.55, 1., smoothstep(.0, .9, vH)) * mix(1., .62, step(.0, vH - .9) * (1. - step(.0, vH - 1.05))); float fl = fract(vH / 3.4); diffuseColor.rgb *= 1. - .55 * smoothstep(.0, .06, fl) * (1. - smoothstep(.06, .16, fl)) * step(2.5, vH); diffuseColor.rgb *= .86 + .14 * smoothstep(0., 9., vH); }");
    };
    const mm = new THREE.Mesh(mg, mmat); mm.name = "bldMass"; mm.visible = false; world.add(mm); BLD.mass = mm; }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(E, 3));
  const em = new THREE.LineBasicMaterial({ color: "#9fe6f8", transparent: true, opacity: .12, depthWrite: false });   /* 11-02 採点「上空で水色の透けた箱が目立つ」→ 輪郭の線を淡く */
  const lines = new THREE.LineSegments(eg, em); lines.renderOrder = 3; world.add(lines); QW.bldLines = lines;
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(F, 3)); fg.computeVertexNormals();
  const foot = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: "#45474a", roughness: .96, transparent: true, opacity: .28, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })   /* 10-27 夜：足もとの暗い影を薄く */); foot.renderOrder = 1; world.add(foot); BLD.foot = foot;
  BLD.mesh = m; BLD.lines = lines; BLD.mat = mat; QW.nBld = nb;
  buildSolids(); buildTemples(); buildShrine();
}
/* 2026-10-26 川越氷川神社の大鳥居と杜（模式）：鳥居は木の明神鳥居の形（二本の柱・貫・笠木と島木）、杜は境内のまわりの木々。位置は OSM の神社の点と参道の向きから。一本ずつの木や、実物の寸法を写したものではない */
function buildShrine() {
  const C0 = { x: 470, z: -453 }, g = new THREE.Group(); g.name = "shrine";
  const wood = new THREE.MeshStandardMaterial({ color: "#9a8266", roughness: .85, map: TL.load("web/tex/wood_c.webp", t => { t.colorSpace = THREE.SRGBColorSpace; }) });
  { const ax = .22, az = -.975, TD = MOBILE ? 36 : 22, tx = 457.8 + ax * TD, tz = -399.5 + az * TD, y = groundY(tx, tz), H = 11, sp = 8, T = new THREE.Group(); T.position.set(tx, y, tz); T.rotation.y = Math.atan2(ax, az);   // 降りる所（川越氷川神社）から本殿へ向かう軸の上、22 m 先
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .62, H, 20), wood); p.position.set(sx * sp / 2, H / 2, 0); T.add(p); const k = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .9, 20), new THREE.MeshStandardMaterial({ color: "#2b2a28", roughness: .6 })); k.position.set(sx * sp / 2, .45, 0); T.add(k); }
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(sp + 2.4, .5, .36), wood); nuki.position.y = H - 3.1; T.add(nuki);
    const shim = new THREE.Mesh(new THREE.BoxGeometry(sp + 3.6, .55, .7), wood); shim.position.y = H - .35; T.add(shim);
    const kasa = new THREE.Mesh(new THREE.BoxGeometry(sp + 5, .7, 1.05), wood); kasa.position.y = H + .3; const pa = kasa.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setY(i, pa.getY(i) + Math.pow(Math.abs(x) / ((sp + 5) / 2), 3) * .9); } kasa.geometry.computeVertexNormals(); T.add(kasa);   // 笠木の両端の反り
    const gaku = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.7, .2), new THREE.MeshStandardMaterial({ color: "#3a3128", roughness: .8 })); gaku.position.y = H - 1.75; T.add(gaku);   // 額束（字は描かない）
    g.add(T); for (const sx of [-1, 1]) { const cx = tx + sx * sp / 2 * .975, cz = tz + sx * sp / 2 * .22; regSolidTo([new THREE.Vector2(cx - .7, cz - .7), new THREE.Vector2(cx + .7, cz - .7), new THREE.Vector2(cx + .7, cz + .7), new THREE.Vector2(cx - .7, cz + .7)], { ids: [] }); } }
  world.add(g); forestAt(C0.x, C0.z, 22, 80, MOBILE ? 70 : 130, 7, { x: 457.8, z: -399.5, ax: .22, az: -.975 });
  forestAt(530, 660, 45, 125, MOBILE ? 45 : 80, 11, null);   // 喜多院の境内のまわりの木々（模式）
  try { buildScenes(); } catch (e) { console.info("scenes", e); }
  QW.shrine = { ok: true }; landSweep();
}
function kitainClear(x, z) {   // 2026-10-27 喜多院の本堂の前と参道（山門まで）には木を置かない（主題が見えるように）
  if (Math.hypot(x - 493, z - 612) < 34 || Math.hypot(x - 549, z - 585.6) < 16) return true;   // 本堂のまわりと、始める所（参道の上）のまわり
  { const ax = 549, az = 585.6, bx = 506, bz = 607, L = Math.hypot(bx - ax, bz - az), t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L))); if (Math.hypot(x - (ax + (bx - ax) * t), z - (az + (bz - az) * t)) < 10) return true; }   // 始める所から本堂の正面への見通し const ax = 493, az = 612, bx = 606, bz = 624, L = Math.hypot(bx - ax, bz - az), t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L)));
  const ax = 493, az = 612, bx = 606, bz = 624, L = Math.hypot(bx - ax, bz - az), t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L)));   // 参道（本堂〜山門）
  return Math.hypot(x - (ax + (bx - ax) * t), z - (az + (bz - az) * t)) < 14;
}
function forestAt(cx, cz, r0, r1, N, sd, axis) {
  const C0 = { x: cx, z: cz }, g = new THREE.Group(); g.name = "forest";
  const pts = []; let seed = sd; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900 && pts.length < N; i++) { const a = rnd() * Math.PI * 2, r = r0 + rnd() * (r1 - r0), x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r;
    if (axis) { const dx = x - axis.x, dz = z - axis.z, along = dx * axis.ax + dz * axis.az, off = Math.abs(dx * -axis.az + dz * axis.ax); if (along > -10 && along < 60 && off < 9) continue; }   /* 参道の軸は空ける */ if ((NET.segs && onNet(x, z, 2.5)) || inBld(x, z, 2.5) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 5.2) || kitainClear(x, z) || (C.starts || []).some(t => t.x != null && Math.hypot(t.x - x, t.z - z) < 22)) continue; pts.push([x, z, .8 + rnd() * .6]); }
  /* 2026-10-27 木を作り直した（採点「玩具のような薄緑の塊」）：幹は樹皮の質感と二股の枝、葉は自作の葉の房の切り抜き（canvas で描いた模式・外の素材なし）を
     球の殻に重ね、常緑の暗い緑に。法線は樹冠の中心から外へ向け、柔らかく光を受ける。風で梢ほど揺れる（動きを減らす設定では止まる） */
  const bark = TL.load("web/tex/bplank_c.webp", t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); });
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .46, 1, 9, 1, true), new THREE.MeshStandardMaterial({ color: "#6e5d4d", roughness: .97 }), pts.length * 3);
  const crown = new THREE.InstancedMesh(leafClusterGeo(), leafMat(), pts.length * 5);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color(), e = new THREE.Euler(); let ci = 0, ti = 0;
  (QW.treePts ||= []).push(...pts.map(p => [p[0], groundY(p[0], p[1]), p[1], ""]));   // 11-02 変身（木）：近くの木の幹のそばへ
  pts.forEach(([x, z, k]) => { const y = groundY(x, z), h = 6.5 * k;
    M.compose(ps.set(x, y + h / 2, z), q.identity(), sc.set(k, h, k)); trunk.setMatrixAt(ti++, M);
    for (let b = 0; b < 2; b++) { const a = rnd() * 6.28, L = 3.2 * k; e.set(Math.cos(a) * .7, 0, Math.sin(a) * .7); q.setFromEuler(e); M.compose(ps.set(x - Math.sin(a) * .9 * k, y + h * .72 + L * .4, z + Math.cos(a) * .9 * k), q, sc.set(k * .45, L, k * .45)); trunk.setMatrixAt(ti++, M); }
    const hue = .25 + rnd() * .06, nC = 5;
    for (let j = 0; j < nC; j++) { const a = rnd() * 6.28, rr = j ? 1.6 + rnd() * 1.4 : 0, r = (j ? 2.2 + rnd() * .9 : 3.1) * k;
      M.compose(ps.set(x + Math.cos(a) * rr * k, y + h + (j ? -1.2 + rnd() * 2.2 : .9) * k, z + Math.sin(a) * rr * k), q.setFromAxisAngle(sc.set(0, 1, 0), rnd() * 6.28), sc.set(r, r * .82, r)); crown.setMatrixAt(ci, M);
      crown.setColorAt(ci, col.setHSL(hue + rnd() * .03, .28 + rnd() * .12, .13 + rnd() * .07 + (j ? 0 : .02))); ci++; } });
  trunk.count = ti; crown.count = ci; trunk.castShadow = crown.castShadow = false;
  if (MOBILE) for (const im of [trunk, crown]) { const A = im.instanceMatrix.array; im.userData.xz = Array.from({ length: im.count }, (_, i) => [A[i * 16 + 12], A[i * 16 + 14]]); KURA.meshes.push(im); }   /* 11-05 375 の fps：遠くの木も蔵と同じく描かない（kuraCull） */
  g.add(trunk, crown); world.add(g); return pts.length;
}
let LEAF_GEO = null, LEAF_MAT = null;
function leafTex() {   // 葉の房（自作の模式）：小さな楕円の葉を明暗をつけて重ねる。白に近い灰で描き、木ごとの色で染める
  const N = 256, cv = document.createElement("canvas"); cv.width = cv.height = N; const c = cv.getContext("2d"); let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * N * .42, x = N / 2 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d, L = 9 + r() * 9, l = 120 + r() * 135 - d * .25;
    c.save(); c.translate(x, y); c.rotate(r() * 6.28); c.fillStyle = `rgb(${l * .92 | 0},${l | 0},${l * .86 | 0})`; c.beginPath(); c.ellipse(0, 0, L, L * .42, 0, 0, 6.28); c.fill();
    c.strokeStyle = `rgba(40,50,35,.35)`; c.lineWidth = .8; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke(); c.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function leafClusterGeo() {
  if (LEAF_GEO) return LEAF_GEO; const P = [], N = [], U = [], I = []; let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const n = MOBILE ? 16 : 26, v = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.set(r() * 2 - 1, r() * 1.6 - .6, r() * 2 - 1).normalize().multiplyScalar(.55 + r() * .4); a1.set(r() - .5, r() - .5, r() - .5).normalize(); a2.crossVectors(v.clone().normalize(), a1).normalize(); a1.crossVectors(a2, v.clone().normalize()).normalize();
    const s = .55 + r() * .25, b = P.length / 3;
    for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = v.x + (a1.x * du + a2.x * dv) * s, py = v.y + (a1.y * du + a2.y * dv) * s, pz = v.z + (a1.z * du + a2.z * dv) * s; P.push(px, py, pz); const l = Math.hypot(px, py + .2, pz) || 1; N.push(px / l, (py + .2) / l, pz / l); U.push((du + 1) / 2, (dv + 1) / 2); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const core = new THREE.IcosahedronGeometry(.62, 1); core.deleteAttribute("uv"); const cu = new Float32Array(core.attributes.position.count * 2).fill(.5); core.setAttribute("uv", new THREE.BufferAttribute(cu, 2));   // 透けて空が見えすぎないよう、中に暗い芯
  const cn = core;
  const all = new THREE.BufferGeometry(), cp = cn.attributes.position.array, cnn = cn.attributes.normal.array, cuv = new Float32Array(cp.length / 3 * 2).fill(.5), base = P.length / 3, I2 = I.slice(); for (let i = 0; i < cp.length / 3; i++) I2.push(base + i);
  all.setAttribute("position", new THREE.Float32BufferAttribute([...P, ...cp], 3)); all.setAttribute("normal", new THREE.Float32BufferAttribute([...N, ...cnn], 3)); all.setAttribute("uv", new THREE.Float32BufferAttribute([...U, ...cuv], 2)); all.setIndex(I2);
  return LEAF_GEO = all;
}
function leafMat() {
  if (LEAF_MAT) return LEAF_MAT; const m = new THREE.MeshStandardMaterial({ color: "#ffffff", map: leafTex(), alphaTest: .42, side: THREE.DoubleSide, roughness: .88 });
  m.onBeforeCompile = sh => { sh.uniforms.uT = BLDU.t; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>
      vec4 wq = instanceMatrix * vec4(0.,0.,0.,1.); float sw = sin(uT*1.4 + wq.x*.21 + wq.z*.17) + .5*sin(uT*2.3 + wq.z*.4); float up = clamp(position.y + .6, 0., 1.6);
      transformed.x += sw * .035 * up; transformed.z += cos(uT*1.1 + wq.x*.13) * .03 * up;`); };
  m.customProgramCacheKey = () => "leaf85"; return LEAF_MAT = m;
}
/* 通りに面した建物（道筋から 24 m 以内に輪郭がかかるもの）：漆喰の不透明の壁と屋根。歩いて中に入らない（足もとの輪郭で止める）。
   道筋が建物の輪郭の中を通るもの（駅の建物など）は、通れなくならないよう、これまでどおり薄いグラフィックに残す */
const SOLID = { P: [], U: [], W: [], C: [], E: [], polys: [], hash: new Map(), cell: 12 };
const SOLID_TONES = [[.35, .29, .22], [.4, .34, .26], [.27, .22, .17], [.19, .17, .15], [.45, .4, .33], [.13, .13, .13]];   // 2026-10-29 遠景：土壁の茶と黒の並びはそのまま、明るさだけ約 1.5 倍（暗い茶の箱が空との差で浮いていた）   // 2026-10-26 採点「白〜ベージュの箱」→ 土壁の茶・焼杉の黒・古い漆喰（色は線形の値）   // 2026-10-26「灰色の面が多い」→ 灰を減らし、土壁の茶と黒漆喰に近い黒を混ぜる   // 2026-10-25 採点「白い張りぼての板に見える」→ 白を抑え、雨に古びた漆喰・タイルの色へ   // 漆喰の白・タイルの砂色・灰・焦げ茶・濃い灰（模式）
function inRing(r, x, z) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a.y > z) !== (b.y > z) && x < (b.x - a.x) * (z - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
function streetSide(ring) {
  const route = nearestOnLine(ring[0].x, ring[0].y, 71).dist < 70;
  if (!route && !NET.segs) return false;
  if (Math.abs(THREE.ShapeUtils.area(ring)) < 25) return false;   // 2026-10-25 採点「白い張りぼての板」＝角の 9 m² ほどの小さな建物（交番や塔のようなもの）は、不透明の箱にせず線のグラフィックのまま
  let near = false; if (route) for (const p of ring) if (nearestOnLine(p.x, p.y, 41).dist < 40) { near = true; break; }   /* 11-02 採点 P1「一番街の右手で建物が浮く・水色の透けた箱」→ 道筋から 40 m までの建物は不透明に */
  if (!near && NET.segs) for (const p of ring) { const q = netNear(p.x, p.y, 20); if (q.dist < q.hw + 8) { near = true; break; } }   // 裏路地・並行する道に面した建物も（2026-10-25）
  if (!near) return false;
  if (NET.segs && netCrosses(ring)) return false;   // 歩ける道がこの建物の輪郭の中を通る（境内の道・駅の通路など）＝通れなくならないよう、薄いグラフィックのまま
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  for (const q of G.line) if (q[0] > x0 && q[0] < x1 && q[1] > z0 && q[1] < z1 && inRing(ring, q[0], q[1])) return false;
  const n = nearestOnLine((x0 + x1) / 2, (z0 + z1) / 2), a = atD(n.d); if (inRing(ring, a.x, a.z)) return false;   // 道筋がこの建物の中を通る
  return true;
}
/* 寺社の建物の型（模式・2026-10-25）：境内の建物を、窓のある箱でなく、低い板壁と大きな瓦の寄棟の屋根に。
   喜多院の山門＝切妻造・本瓦葺、鐘楼門＝入母屋造・本瓦葺、川越氷川神社の本殿＝入母屋造・銅瓦葺（川越市の文化財の説明）。ここでは一つの寄棟の形で近づけた模式で、一棟ずつの姿ではない */
const TEMPLE = { wP: [], wU: [], rP: [], rU: [], tags: [] };
function addTemple(ring, y, A) {
  { let cx = 0, cz = 0; for (const p of ring) { cx += p.x; cz += p.y; } cx /= ring.length; cz /= ring.length; if (Math.hypot(cx - 549, cz - 585.6) < 22 && Math.hypot(cx - 493, cz - 609) > 25) return; }   // 2026-10-27 喜多院の始める所のすぐ脇の小さな棟は、本堂への見通しのため置かない（模式）
  let best = 0, ang = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q.x - p.x, q.y - p.y); if (l > best) { best = l; ang = Math.atan2(q.y - p.y, q.x - p.x); } }
  const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of ring) { const a = p.x * ux + p.y * uz, b = p.x * vx + p.y * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  let mx = 0, mz = 0; for (const p of ring) { mx += p.x; mz += p.y; } mx /= ring.length; mz /= ring.length;
  const kind = Math.hypot(mx - 607, mz - 631) < 8 ? "sanmon" : Math.hypot(mx - 615, mz - 683) < 8 ? "shoro" : "";   // 喜多院の山門（切妻造・本瓦葺の四脚門）／鐘楼門（入母屋造・本瓦葺・下層は袴腰）＝川越市の文化財の説明
  let wh = Math.min(5.2, 2.8 + Math.sqrt(A) * .07); if (kind === "sanmon") wh = 4.2; if (kind === "shoro") wh = 5.8; if (!kind && A > 500 && Math.hypot(mx - 493, mz - 609) < 25) wh = 7.6;   // 喜多院の本堂（慈恵堂）は背を高く（模式）
  const top = y + wh, ov = kind === "shoro" ? 1.6 : kind ? 1.2 : Math.min(1.4, .6 + Math.sqrt(A) * .03);
  // 壁：OSM の輪郭のまま、板壁
  let L = 0; for (let k = 0; k < ring.length; k++) { const p = ring[k], q = ring[(k + 1) % ring.length], len = Math.hypot(q.x - p.x, q.y - p.y);
    if (kind === "shoro") { const k = .86, k2 = .66, k3 = 1.0, hy = y + 3.1, I = (t, c) => [mx + (t.x - mx) * c, mz + (t.y - mz) * c], [px2, pz2] = I(p, k), [qx2, qz2] = I(q, k), [px3, pz3] = I(p, k2), [qx3, qz3] = I(q, k2), [px4, pz4] = I(p, k3), [qx4, qz4] = I(q, k3);   // 下層は裾の広がる袴腰、その上に縁（腰組）、上層は一回り小さい鐘の間
      TEMPLE.wP.push(p.x, y - .3, p.y, q.x, y - .3, q.y, qx2, hy, qz2, p.x, y - .3, p.y, qx2, hy, qz2, px2, hy, pz2);
      TEMPLE.wP.push(px4, hy, pz4, qx4, hy, qz4, qx4, hy + .25, qz4, px4, hy, pz4, qx4, hy + .25, qz4, px4, hy + .25, pz4);   // 縁の板
      TEMPLE.wP.push(px3, hy + .25, pz3, qx3, hy + .25, qz3, qx3, top, qz3, px3, hy + .25, pz3, qx3, top, qz3, px3, top, pz3);
      for (const [u, v] of [[L, 0], [L + len, 0], [L + len, 3.1], [L, 0], [L + len, 3.1], [L, 3.1], [L, 0], [L + len, 0], [L + len, .25], [L, 0], [L + len, .25], [L, .25], [L, 3.4], [L + len * .66, 3.4], [L + len * .66, wh], [L, 3.4], [L + len * .66, wh], [L, wh]]) TEMPLE.wU.push(u / 2, v / 2);
      TEMPLE.rP.push(px4, hy + .25, pz4, qx4, hy + .25, qz4, qx3, hy + .25, qz3, px4, hy + .25, pz4, qx3, hy + .25, qz3, px3, hy + .25, pz3); for (let m = 0; m < 6; m++) TEMPLE.rU.push(0, 0);   // 縁の床
      L += len; continue; }
    TEMPLE.wP.push(p.x, y - .3, p.y, q.x, y - .3, q.y, q.x, top, q.y, p.x, y - .3, p.y, q.x, top, q.y, p.x, top, p.y); for (const [u, v] of [[L, 0], [L + len, 0], [L + len, wh], [L, 0], [L + len, wh], [L, wh]]) TEMPLE.wU.push(u / 2, v / 2); L += len; }
  // 屋根：外へ ov m 出した長方形に寄棟（長い辺の両側は台形、短い辺は三角）
  a0 -= ov; a1 += ov; b0 -= ov; b1 += ov; const W = b1 - b0, Lg = a1 - a0, rise = kind === "sanmon" ? W * .45 : Math.min(7, W * .3), rr = kind === "sanmon" ? Lg / 2 : Math.max(0, (Lg - W) / 2), am = (a0 + a1) / 2, bm = (b0 + b1) / 2, ry = top + rise, ey = top - .15;
  const P = (a, b, h) => [a * ux + b * vx, h, a * uz + b * vz], e1 = P(a0, b0, ey), e2 = P(a1, b0, ey), e3 = P(a1, b1, ey), e4 = P(a0, b1, ey), r1 = P(am - rr, bm, ry), r2 = P(am + rr, bm, ry), sl = Math.hypot(W / 2, rise);
  const tri = (A_, B_, C_, ua, ub, uc) => { TEMPLE.rP.push(...A_, ...B_, ...C_); TEMPLE.rU.push(...ua, ...ub, ...uc); };
  tri(e1, e2, r2, [0, 0], [Lg / 2, 0], [(Lg + 2 * rr) / 4, sl / 2]); tri(e1, r2, r1, [0, 0], [(Lg + 2 * rr) / 4, sl / 2], [(Lg - 2 * rr) / 4, sl / 2]);
  tri(e3, e4, r1, [0, 0], [Lg / 2, 0], [(Lg + 2 * rr) / 4, sl / 2]); tri(e3, r1, r2, [0, 0], [(Lg + 2 * rr) / 4, sl / 2], [(Lg - 2 * rr) / 4, sl / 2]);
  tri(e2, e3, r2, [0, 0], [W / 2, 0], [W / 4, sl / 2]); tri(e4, e1, r1, [0, 0], [W / 2, 0], [W / 4, sl / 2]);
  (TEMPLE.list || (TEMPLE.list = [])).push({ x: am * ux + bm * vx, z: am * uz + bm * vz, ux, uz, vx, vz, W, Lg, y, top, kind });
  regSolid(ring); TEMPLE.tags.push({ k: { x: am * ux + bm * vx, z: am * uz + bm * vz, yaw: Math.atan2(vx, vz), dp: W, y }, code: "TEMPLE FORM", name: "寺社の建物の型" });
}
function buildTemples() {
  if (!TEMPLE.rP.length) return; const M = kuraMats(TL, MOBILE);
  const g1 = new THREE.BufferGeometry(); g1.setAttribute("position", new THREE.Float32BufferAttribute(TEMPLE.wP, 3)); g1.setAttribute("uv", new THREE.Float32BufferAttribute(TEMPLE.wU, 2)); g1.computeVertexNormals();
  const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(TEMPLE.rP, 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute(TEMPLE.rU, 2)); g2.computeVertexNormals();
  const wm = M.wood.clone(); wm.color.set("#8a6e52"); const w = new THREE.Mesh(g1, wm), r = new THREE.Mesh(g2, M.tile); w.name = "templeWall"; r.name = "templeRoof"; world.add(w, r); BLD.temple = [w, r]; QW.nTemple = TEMPLE.tags.length;
  if (KURA.tags) KURA.tags.push(...TEMPLE.tags); else KURA.ttags = TEMPLE.tags;
  buildPrecinct();
}
/* 2026-10-26 喜多院の一帯が「草原に建物が点在」して見えた：堂の並ぶ所の地面を、境内の玉砂利（明るい灰の砂利の模式）に。地形に沿わせる */
function buildPrecinct() {
  const K = { x: 590, z: 690 }, ts = TEMPLE.tags.filter(t => Math.hypot(t.k.x - K.x, t.k.z - K.z) < 230); if (ts.length < 2) return;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const t of ts) { x0 = Math.min(x0, t.k.x); x1 = Math.max(x1, t.k.x); z0 = Math.min(z0, t.k.z); z1 = Math.max(z1, t.k.z); }
  x0 -= 22; x1 += 22; z0 -= 22; z1 += 22; const st = 4, nx = Math.ceil((x1 - x0) / st) + 1, nz = Math.ceil((z1 - z0) / st) + 1;
  const P = new Float32Array(nx * nz * 3), U = new Float32Array(nx * nz * 2), A = new Float32Array(nx * nz), I = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = x0 + i * st, z = z0 + j * st; P[k * 3] = x; P[k * 3 + 1] = groundY(x, z) + .05; P[k * 3 + 2] = z; U[k * 2] = x / 3; U[k * 2 + 1] = z / 3;
    let dm = 1e9; for (const t of ts) dm = Math.min(dm, Math.hypot(t.k.x - x, t.k.z - z)); A[k] = 1 - Math.min(1, Math.max(0, (dm - 26) / 14)); }   // 堂から 26 m までが境内、40 m で地へ溶ける
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; I.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setAttribute("aA", new THREE.BufferAttribute(A, 1)); g.setIndex(I); g.computeVertexNormals();
  const ld = (u, srgb) => { const t = texLate(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
  const m = new THREE.MeshStandardMaterial({ color: "#d6d0c4", map: ld("web/tex/granite_c.webp", true), normalMap: ld("web/tex/granite_n.webp"), normalScale: new THREE.Vector2(1.2, 1.2), roughness: .95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aA; varying float vA;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvA = aA;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vA;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.a *= vA;"); };
  m.customProgramCacheKey = () => "precinct";
  const mesh = new THREE.Mesh(g, m); mesh.name = "precinct"; mesh.renderOrder = 1; world.add(mesh); BLD.precinct = mesh;
}
function regSolid(ring) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  const id = SOLID.polys.push({ ring, x0, x1, z0, z1 }) - 1, c = SOLID.cell;
  for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) { const k = i + "," + j; if (!SOLID.hash.has(k)) SOLID.hash.set(k, []); SOLID.hash.get(k).push(id); }
}
function netCrosses(ring) {   // 歩ける道の中心の線が、この輪郭の中を通るか（1.5 m ごとに見る）
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  const S = NET.segs, c = NET.cell, seen = new Set();
  for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let k = Math.floor(z0 / c); k <= Math.floor(z1 / c); k++) { const a = NET.hash.get(i * 4096 + k); if (!a) continue;
    for (const s of a) { if (seen.has(s)) continue; seen.add(s); const ax = S[s], az = S[s + 1], bx = S[s + 2], bz = S[s + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5));
      for (let m = 0; m <= n; m++) { const x = ax + (bx - ax) * m / n, z = az + (bz - az) * m / n; if (x > x0 && x < x1 && z > z0 && z < z1 && inRing(ring, x, z)) return true; } } }
  return false;
}
/* 2026-10-26 本人「昭和通り・大正浪漫夢通りなどの通りと、歴史的な建物にこだわる」：通りごとに建物の時代の型（模式・一棟ずつの姿ではない）
   1＝大正〜昭和初めの洋風の看板建築（正面だけを高く立ち上げた平らな面・銅板やモルタル・軒の蛇腹・縦長の窓）
   2＝昭和の商店（一階のシャッターと店先・日よけ・字のない看板の帯・タイルの面・アルミの窓）
   3＝いまの商店街（ガラスの店先・横に連なる窓・字のない袖の看板）　5＝寺社・御殿（板と漆喰の真壁・寄棟の瓦屋根）
   どの通りに何を置くかは、OSM の通りの名と位置で決める（大正浪漫夢通り＝1 が多め／中央通りの仲町より南＝2 と 1／クレアモール＝3 と 2）。店名・ロゴ・字は描かない */
const STREETS = { list: [] };
function addStreets(arr) { for (const r of arr) { const nm = r.nm ?? r[0], p = r.p ?? null; let P = p; if (!P) { P = []; for (let i = 1; i + 1 < r.length; i += 2) P.push([r[i], r[i + 1]]); }
  const k = /大正浪漫/.test(nm) ? "T" : /^中央通り$/.test(nm) ? "S" : /クレアモール|八幡通り|アカシア通り/.test(nm) ? "M" : null; if (k && P.length > 1) STREETS.list.push({ k, P }); } }
function eraAt(ring) {
  if (!STREETS.ready && G) { STREETS.ready = true; addStreets(G.roads); }
  let mx = 0, mz = 0; for (const p of ring) { mx += p.x; mz += p.y; } mx /= ring.length; mz /= ring.length;
  let best = null, bd = 24;
  for (const S of STREETS.list) for (let i = 0; i + 1 < S.P.length; i++) { const a = S.P[i], b = S.P[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1e-9; let t = ((mx - a[0]) * vx + (mz - a[1]) * vz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(mx - a[0] - vx * t, mz - a[1] - vz * t); if (d < bd) { bd = d; best = S.k; } }
  if (best === "S" && !(mz > 240 && mz < 1000)) best = null;   // 中央通りの仲町交差点より南（昭和の街）。北の一番街は蔵造りの型
  const h = Math.abs(Math.sin(mx * 12.9898 + mz * 78.233) * 43758.5453) % 1;
  if (best === "T") return h < .72 ? 1 : h < .88 ? 2 : 0;
  if (best === "S") return h < .45 ? 2 : h < .78 ? 1 : 0;
  if (best === "M") return h < .7 ? 3 : 2;
  return 0;
}
const ERA_TONES = { 4: [[.6, .58, .53], [.07, .07, .08], [.44, .35, .26], [.55, .52, .46], [.09, .085, .09]], 1: [[.07, .26, .19], [.09, .3, .23], [.34, .31, .26], [.22, .14, .1]], 2: [[.3, .26, .21], [.2, .2, .2], [.33, .3, .26], [.24, .2, .17]], 3: [[.34, .34, .33], [.24, .25, .26], [.4, .37, .33]], 5: [[.42, .4, .36]] };   // 1＝緑青の銅板・モルタル・洗い出し・焦げ茶のタイル／2＝タイル・灰・砂色／3＝明るい灰／5＝漆喰（線形の値・模式）
const AWN = [[.1, .17, .12], [.24, .07, .06], [.07, .09, .16], [.3, .26, .18], [.16, .16, .15]];   // 日よけ：深緑・えんじ・紺・生成り・灰（字は入れない）   // 日よけ：深緑・えんじ・紺・生成り・灰（字は入れない）
function frontOf(p, q, ring) {   // この壁が、歩ける道か道筋に面しているか（外向きの法線の先 3 m）
  const ex = q.x - p.x, ez = q.y - p.y, L = Math.hypot(ex, ez) || 1; let nx = ez / L, nz = -ex / L; const mx = (p.x + q.x) / 2, mz = (p.y + q.y) / 2;
  if (inRing(ring, mx + nx * .3, mz + nz * .3)) { nx = -nx; nz = -nz; }
  const x = mx + nx * 3, z = mz + nz * 3; let f = false;
  if (NET.segs) { const n = netNear(x, z, 12); f = n.dist < n.hw + 3.2; }
  if (!f && G) f = nearestOnLine(x, z, 10).dist < 9;
  return { f, nx, nz };
}
function addSolid(ring, y, top, acc = SOLID, era = 0) {
  const P = acc.P, U = acc.U, W = acc.W, C = acc.C, E = acc.E, n = ring.length, hs = k => { const v = Math.sin(ring[0].x * 12.9898 + ring[0].y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); }, rnd = hs(0);   /* 色と高さの揺らぎは場所で決める（開くたびに変わらない） */
  let T = ERA_TONES[era], b = T ? T[Math.floor(rnd * T.length)] : SOLID_TONES[Math.floor(rnd * SOLID_TONES.length)], j = (hs(1) - .5) * .05;
  if (era === 1) top = y + 7.2 + rnd * 1.6; else if (era === 2) top = y + Math.min(Math.max(top - y, 6.6), 10.4); else if (era === 3) top = y + Math.min(Math.max(top - y, 9.5), 22); else if (era === 5) top = y + Math.min(top - y, 5.8);
  if (era === 0 && top - y < 12.5 && top - y > 2.5) { const A0 = Math.abs(THREE.ShapeUtils.area(ring)); if (A0 > 16 && A0 < 260) { era = 4; top = y + 5.4 + rnd * 1.6; } }   /* 11-11 採点「開始地点の大きな屋根」：OSM の平面が 260 m² を超える建物は町家の型にせず陸屋根のまま（町家の平面は大きくても 200 m² ほど）。11-02 町並みの作り直し：低い建物は町家・蔵の外観（格子・出し桁・漆喰・瓦の寄棟）。一棟ずつの姿ではない模式 */
  const T4 = era === 4 ? ERA_TONES[4] : null;
  if (T4) b = T4[Math.floor(rnd * T4.length)];
  const col = [b[0] + j, b[1] + j, b[2] + j], roofc = era === 5 ? [.15, .16, .18] : FLAT_ROOF[Math.floor(hs(3) * FLAT_ROOF.length)];   /* 11-02 P1「上から屋根が同じ色」→ 陸屋根は打ち放し・防水の灰・明るい砂色を棟ごとに */
  let L = 0; const y0 = y - .3, awn = AWN[Math.floor(rnd * 997) % AWN.length], wr = THREE.ShapeUtils.area(ring) > 0 ? ring.slice().reverse() : ring;   /* 11-11 第6周：OSM の輪郭の回り順のせいで壁が内向きに張られ、外から見ると手前の壁が抜けて奥の壁の裏が「茶色の箱」に見えていた → 壁は外向きの回り順で張る（屋根・当たり判定・平面と高さはそのまま） */
  for (let k = 0; k < n; k++) { const p = wr[k], q = wr[(k + 1) % n], len = Math.hypot(q.x - p.x, q.y - p.y), u0 = L, u1 = L + len; L += len;
    const fr = (era || top - y > 4.5) ? frontOf(p, q, ring) : { f: false }, ff = fr.f && len > 2.2 ? 1 : 0, tp = era === 1 && ff ? top + 1.3 : top, H = tp - y;   // 看板建築の正面は、屋根より 1.3 m 高く立ち上げる
    P.push(p.x, y0, p.y, q.x, y0, q.y, q.x, tp, q.y, p.x, y0, p.y, q.x, tp, q.y, p.x, tp, p.y);
    for (const [u, v] of [[u0, -.3], [u1, -.3], [u1, H], [u0, -.3], [u1, H], [u0, H]]) { U.push(u / 2.5, v / 2.5); W.push(u - u0, v, H, len);   /* 11-11 第7周：窓の割り付けは壁ごとの長さ（以前は輪郭の周りの通し長さで、二枚目からの壁は端の判定で窓が消えていた） */ E.push(era, ff); }
    for (let m = 0; m < 6; m++) C.push(...col);
    if (ff && (era === 2 || era === 1 && rnd > .5)) {   // 日よけ（一階の上・外へ 1.1 m・ゆるく下がる）
      const o = 1.1, a1 = y + 3.0, a2 = y + 2.55, ax = p.x + fr.nx * .05, az = p.y + fr.nz * .05, bx = q.x + fr.nx * .05, bz = q.y + fr.nz * .05, cx = q.x + fr.nx * o, cz = q.y + fr.nz * o, dx = p.x + fr.nx * o, dz = p.y + fr.nz * o;
      for (const [X, Y, Z] of [[ax, a1, az], [cx, a2, cz], [bx, a1, bz], [ax, a1, az], [dx, a2, dz], [cx, a2, cz], [ax, a1, az], [bx, a1, bz], [cx, a2, cz], [ax, a1, az], [cx, a2, cz], [dx, a2, dz]]) { P.push(X, Y, Z); U.push(0, 0); W.push(0, -9, 0, 0); E.push(0, 0); C.push(...awn); } }
    if (ff && era === 3 && k % 2 === 0 && H > 7) {   // 字のない袖の看板（壁から外へ 0.9 m・縦長の板）
      const t = Math.min(.8, 1.2 / len), sx = p.x + (q.x - p.x) * t, sz = p.y + (q.y - p.y) * t, ex = sx + fr.nx * .9, ez = sz + fr.nz * .9, b0 = y + 3.6, b1 = Math.min(tp - .4, y + 3.6 + 5.5), sc = [.3, .29, .27];
      for (const [X, Y, Z] of [[sx, b0, sz], [ex, b0, ez], [ex, b1, ez], [sx, b0, sz], [ex, b1, ez], [sx, b1, sz], [sx, b0, sz], [ex, b1, ez], [ex, b0, ez], [sx, b0, sz], [sx, b1, sz], [ex, b1, ez]]) { P.push(X, Y, Z); U.push(0, 0); W.push(0, -9, 0, 0); E.push(0, 0); C.push(...sc); } }
    if (era === 0 && H > 4.5 && len > 1.2) massWall(p, q, fr, y, tp, ff, col, acc);   /* 11-11 第6周 採点「開始地点の箱がのっぺり」：建物の形そのもの（階の帯の出・一階の庇・屋上の笠木の出・角の付け柱）を幾何で。OSM の平面と高さは変えない。看板の字は作らない（模式） */
  }
  if (era === 5) { const segs = segRoof(ring, top, acc, roofc); if (!segs) hipRoof(ring, top, acc, roofc); }
  else if (era === 4) { const rt = TILE_ROOF[Math.floor(hs(2) * TILE_ROOF.length)], d = (hs(4) - .5) * .05; hipRoof(ring, top, acc, [rt[0] + d, rt[1] + d, rt[2] + d], .24 + hs(5) * .18, hs(6) < .45, 3.2); }   /* 11-11 町家の屋根の立ち上がりは 3.2 m まで（奥行きの深い平面で屋根が壁より高く立つのを止める） */   /* 11-02 P1「上から屋根が同じ形と色」→ 瓦の色（いぶし銀・黒・茶・青み）と勾配を棟ごとに、切妻と寄棟を混ぜる */
  else for (const [a, b2, c] of THREE.ShapeUtils.triangulateShape(ring, [])) for (const t of [a, c, b2]) { P.push(ring[t].x, top, ring[t].y); U.push(ring[t].x / 2.5, ring[t].y / 2.5); W.push(0, -9, 0, 0); E.push(0, 0); C.push(...roofc); }
  return regSolidTo(ring, acc);
}
/* 壁から外へ出る帯（箱の形）：p→q の壁の外へ o m、高さ y0〜y1。前・下・上・両端の面（法線は外向き） */
function wallBand(p, q, nx, nz, y0, y1, o, c, acc, s0 = 0, s1 = 1) {
  const ax = p.x + (q.x - p.x) * s0, az = p.y + (q.y - p.y) * s0, bx = p.x + (q.x - p.x) * s1, bz = p.y + (q.y - p.y) * s1, Ax = ax + nx * o, Az = az + nz * o, Bx = bx + nx * o, Bz = bz + nz * o;
  const quad = (a, b, c2, d, k) => { for (const V of [a, b, c2, a, c2, d]) { acc.P.push(...V); acc.U.push(0, 0); acc.W.push(0, -9, 0, 0); acc.E.push(0, 0); acc.C.push(c[0] * k, c[1] * k, c[2] * k); } };
  quad([Ax, y0, Az], [Bx, y0, Bz], [Bx, y1, Bz], [Ax, y1, Az], 1);          // 前
  quad([ax, y1, az], [Ax, y1, Az], [Bx, y1, Bz], [bx, y1, bz], 1.12);       // 上
  quad([ax, y0, az], [bx, y0, bz], [Bx, y0, Bz], [Ax, y0, Az], .55);        // 下（陰）
  quad([ax, y0, az], [Ax, y0, Az], [Ax, y1, Az], [ax, y1, az], .8);         // 端
  quad([bx, y0, bz], [bx, y1, bz], [Bx, y1, Bz], [Bx, y0, Bz], .8);
}
function massWall(p, q, fr, y, tp, ff, col, acc) {
  const H = tp - y, len = Math.hypot(q.x - p.x, q.y - p.y), nx = fr.nx, nz = fr.nz, lt = [Math.min(1, col[0] * 1.25 + .05), Math.min(1, col[1] * 1.25 + .05), Math.min(1, col[2] * 1.25 + .05)], dk = [col[0] * .62, col[1] * .62, col[2] * .62];
  wallBand(p, q, nx, nz, tp - .55, tp + .12, .32, lt, acc, -.012 * 0, 1);                      // 屋上の笠木と軒の蛇腹（出 0.32 m）
  wallBand(p, q, nx, nz, tp - .85, tp - .55, .14, col, acc);
  if (!ff) return;
  for (let v = 3.4 + 3.1; v < H - 1.2; v += 3.1) wallBand(p, q, nx, nz, y + v - .06, y + v + .16, .16, lt, acc);   // 階の床の帯（窓の段と同じ 3.1 m ごと）
  wallBand(p, q, nx, nz, y + 3.18, y + 3.3, .6, dk, acc);                                    // 一階の庇（出 1.05 m）
  wallBand(p, q, nx, nz, y + 3.34, y + 3.9, .1, lt, acc);                                       // 庇の上の幕板（字なし）
  if (len > 4) for (const s of [0, 1]) { const t = .22 / len, a = s ? 1 - t : 0, b = s ? 1 : t; wallBand(p, q, nx, nz, y - .3, tp - .85, .2, col, acc, a, b); }   // 角の付け柱
  wallBand(p, q, nx, nz, y - .3, y + .35, .08, dk, acc);                                        // 足もとの基礎の出
  /* 窓と店先の形（壁の窓の絵と同じ割り付け：2 階から上は 2.6 m ごと、一階は 3.2 m ごとの柱）。窓の上下に枠の出、一階は柱の出 */
  const wn = Math.floor(len / 2.6); if (len > 3.4 && wn > 0) for (let v = 3.4; v < H - .9 - 1.5; v += 3.1) for (let i = 0; i < wn; i++) { const u0 = (i * 2.6 + 2.6 * .25) / len, u1 = (i * 2.6 + 2.6 * .75) / len; if (u0 * len < 1.2 || u1 * len > len - 1.2) continue;
    wallBand(p, q, nx, nz, y + v + 3.1 * .22, y + v + 3.1 * .27, .12, lt, acc, u0, u1); wallBand(p, q, nx, nz, y + v + 3.1 * .83, y + v + 3.1 * .87, .08, dk, acc, u0, u1); }
  if (len > 3.4) for (let u = 3.2; u < len - .4; u += 3.2) { const a = (u - .14) / len, b = (u + .14) / len; wallBand(p, q, nx, nz, y + .35, y + 3.18, .14, dk, acc, a, b); }
}
const TILE_ROOF = [[.27, .28, .31], [.15, .16, .18], [.29, .23, .19], [.21, .25, .3], [.34, .34, .35], [.2, .19, .18]], FLAT_ROOF = [[.42, .41, .39], [.3, .31, .32], [.5, .47, .42], [.36, .34, .31], [.24, .25, .27]];
const MASS_WALL = [[.36, .33, .3], [.46, .36, .27], [.74, .7, .62], [.4, .31, .23], [.58, .52, .44], [.66, .62, .56]];   /* 11-10 第5周：無地の灰色の箱をやめ、川越の町並みの色（黒漆喰・板張り・土壁・漆喰）に寄せる（模式） */
function hipRoof(ring, top, acc, rc, pitch = .32, gable = false, maxRise = 7.5) {   // 寄棟の屋根（長い辺に沿って・外へ 0.9 m 出す。模式）
  let best = 0, ang = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q.x - p.x, q.y - p.y); if (l > best) { best = l; ang = Math.atan2(q.y - p.y, q.x - p.x); } }
  const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of ring) { const a = p.x * ux + p.y * uz, b = p.x * vx + p.y * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  a0 -= .9; a1 += .9; b0 -= .9; b1 += .9; const Wd = b1 - b0, Lg = a1 - a0, rise = Math.min(maxRise, Wd * pitch), rr = gable ? Lg / 2 - .9 : Math.max(0, (Lg - Wd) / 2), am = (a0 + a1) / 2, bm = (b0 + b1) / 2, ry = top + rise, ey = top - .2;
  const Pt = (a, b, h) => [a * ux + b * vx, h, a * uz + b * vz], e1 = Pt(a0, b0, ey), e2 = Pt(a1, b0, ey), e3 = Pt(a1, b1, ey), e4 = Pt(a0, b1, ey), r1 = Pt(am - rr, bm, ry), r2 = Pt(am + rr, bm, ry);
  const tri = (A_, B_, C_) => { for (const V of [A_, B_, C_]) { acc.P.push(...V); acc.U.push(V[0] / 2.5, V[2] / 2.5); acc.W.push(0, -9, 0, 0); acc.E.push(6, 0); acc.C.push(...rc); } };
  for (const [A_, B_, C_] of [[e1, r2, e2], [e1, r1, r2], [e3, r1, e4], [e3, r2, r1], [e2, r2, e3], [e4, r1, e1]]) { tri(A_, B_, C_); tri(A_, C_, B_); }   // 両面（下からも見える軒）
}
/* 長い寺社・御殿の屋根を、棟ごとに分けた寄棟（模式）。本丸御殿は玄関と大広間の部分が残る（埼玉県景観資源データベース）＝低い玄関の棟・高い大広間の棟の並びに近づける。一棟ずつの姿ではない */
function segRoof(ring, top, acc, rc) {
  let best = 0, ang = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q.x - p.x, q.y - p.y); if (l > best) { best = l; ang = Math.atan2(q.y - p.y, q.x - p.x); } }
  const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of ring) { const a = p.x * ux + p.y * uz, b = p.x * vx + p.y * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  const L = a1 - a0, W = b1 - b0; if (L < 26 || W < 8) return false;
  const n = Math.min(4, Math.max(2, Math.round(L / 16))), sl = L / n;
  for (let k = 0; k < n; k++) { const s0 = a0 + k * sl, s1 = s0 + sl, main = k === Math.floor(n / 2), lift = main ? 3.0 : k % 2 ? 1.1 : 0, w0 = main ? b0 : b0 + W * .16, w1 = main ? b1 : b1 - W * .16;
    const R = [[s0, w0], [s1, w0], [s1, w1], [s0, w1]].map(([a, b]) => new THREE.Vector2(a * ux + b * vx, a * uz + b * vz)); hipRoof(R, top + lift, acc, rc, main ? .42 : .3); }
  return true;
}
function regSolidTo(ring, acc) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  const id = SOLID.polys.push({ ring, x0, x1, z0, z1 }) - 1, c = SOLID.cell;
  for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) { const k = i + "," + j; if (!SOLID.hash.has(k)) SOLID.hash.set(k, []); SOLID.hash.get(k).push(id); }
  (acc.ids ||= []).push(id); return id;
}
function inBld(x, z, r = .35) {   // 建物の中か（体の幅 r を見て）
  if (!SOLID.polys.length) return false; const c = SOLID.cell, ids = SOLID.hash.get(Math.floor(x / c) + "," + Math.floor(z / c)); if (!ids) return false;
  for (const id of ids) { const b = SOLID.polys[id]; if (x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue;
    if (inRing(b.ring, x, z) || inRing(b.ring, x + r, z) || inRing(b.ring, x - r, z) || inRing(b.ring, x, z + r) || inRing(b.ring, x, z - r)) return true; }
  return false;
}
QW.inBld = inBld;
function buildSolids() {
  if (!SOLID.P.length) return;
  const mesh = makeSolidMesh(SOLID); mesh.name = "bldSolid"; world.add(mesh); BLD.solid = mesh; QW.nSolid = SOLID.polys.length;
}
let SOLID_MAT = null;
function makeSolidMesh(acc) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(acc.P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(acc.U, 2)); g.setAttribute("wuv", new THREE.Float32BufferAttribute(acc.W, 4)); g.setAttribute("color", new THREE.Float32BufferAttribute(acc.C, 3)); g.setAttribute("era", new THREE.Float32BufferAttribute(acc.E, 2)); g.computeVertexNormals();
  return new THREE.Mesh(g, SOLID_MAT ||= solidMat());
}
function solidMat() {
  const TL = new THREE.TextureLoader(), ld = (u, srgb) => { const t = texLate(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
  const m = new THREE.MeshStandardMaterial({ map: ld("web/tex/plaster_c.webp", true), normalMap: ld("web/tex/plaster_n.webp"), normalScale: new THREE.Vector2(.6, .6), roughnessMap: ld("web/tex/plaster_r.webp"), vertexColors: true, roughness: .92, metalness: 0 });   // 2026-10-26 採点「近寄ると単色の箱」→ 漆喰の写真の肌理（Poly Haven CC0）を色にも
  const tPlank = ld("web/tex/bplank_c.webp", true), tRoof = ld("web/tex/roof_c.webp", true);   // 11-02 瓦の写真の肌理（Poly Haven CC0 grey_roof_tiles_02）
  // 壁の面に、模式の窓・店先のガラス・階の目地・足もとの汚れを描く（一棟ずつの実際の窓の位置ではない）
  m.onBeforeCompile = sh => {
    sh.uniforms.tPlank = { value: tPlank }; sh.uniforms.tRoof = { value: tRoof };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 wuv; varying vec4 vW; attribute vec2 era; varying vec2 vE; varying vec3 vWp;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvW = wuv; vE = era;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vW; varying vec2 vE; varying vec3 vWp; uniform sampler2D tPlank; uniform sampler2D tRoof;\nfloat hS(float x){return fract(sin(x*127.1)*43758.5);}\nfloat nS(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hS(i),hS(i+1.),f);}").replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      if (vW.y > -5.) {
        float u = vW.x, v = vW.y, H = vW.z, L = vW.w, gl = 0., fr = 0.;
        float edge = L < 3.4 ? step(.25, fract(u / 1.7)) * step(fract(u / 1.7), .75) : step(1.2, u) * step(u, L - 1.2);   // 壁の端は窓にしない（2026-10-25 短い面が続く輪郭も、窓のない板にしない）
        if (v < 3.4) { float b = fract(u / 3.2); gl = step(.07, b) * step(b, .93) * step(.25, v) * step(v, 2.7) * edge; fr = step(2.7, v) * step(v, 3.25); }   // 一階：店先のガラスと看板の帯
        else if (v < H - .9) { float fu = fract(u / 2.6), fv = fract((v - 3.4) / 3.1); gl = step(.28, fu) * step(fu, .72) * step(.28, fv) * step(fv, .82) * edge; }   // 二階から上：窓
        float joint = (v > 3.4 && v < H - .4) ? smoothstep(.03, 0., abs(fract((v - 3.4) / 3.1) - .0) ) * .0 + step(fract((v - 3.4) / 3.1), .025) : 0.;
        float base = 1. - smoothstep(0., .9, v);                                // 足もとの汚れ
        float cap = step(H - .35, v);                                           // 屋上の縁
        vec3 glass = mix(vec3(.07, .09, .11), vec3(.22, .27, .32), clamp((v - .3) / max(1., H), 0., 1.) * .6 + .15);
        diffuseColor.rgb *= 1. - base * .35 - joint * .18 - cap * .12;
        // 2026-10-26 近寄っても箱に見えないように：腰板（焼杉の板・模式）・雨だれの筋・軒下の陰
        float koshi = step(v, .95) * step(-.2, v);
        vec3 pk = texture2D(tPlank, vec2(u / 1.4, v / 1.4)).rgb * vec3(.42, .36, .31);
        diffuseColor.rgb = mix(diffuseColor.rgb, pk, koshi * (1. - gl) * (1. - fr));
        float streak = nS(u * 2.3) * nS(u * .61 + 7.) ; float drip = smoothstep(.35, .9, streak) * smoothstep(H, H - 2.6, v) * step(.95, v);
        diffuseColor.rgb *= 1. - drip * .28 * (1. - gl);
        diffuseColor.rgb *= 1. - smoothstep(H - 1.2, H - .1, v) * .22 * (1. - cap);
        diffuseColor.rgb *= .9 + .2 * nS(u * .35 + v * .2 + 3.);
        { float fu = fract(u / 2.6), fv = fract((v - 3.4) / 3.1); float up = step(3.4, v) * step(v, H - .9) * edge * step(vE.x, .5);
          float frm = up * (1. - gl) * step(.24, fu) * step(fu, .76) * step(.22, fv) * step(fv, .86);   // 窓の枠（10 cm ほど）
          float sill = up * step(.24 - .02, fu) * step(fu, .76 + .02) * step(.2, fv) * step(fv, .24);   // 窓の下の水切り
          float sillSh = up * step(.24, fu) * step(fu, .76) * step(.15, fv) * step(fv, .2);            // 水切りの下の陰
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.1, frm * .7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .355, .34), sill * .7); diffuseColor.rgb *= 1. - sillSh * .3;
          float sb = step(v, 3.4) * edge * step(vE.x, .5); float sgF = sb * (step(2.66, v) * step(v, 2.74) + step(3.21, v) * step(v, 3.29)); float hisa = sb * smoothstep(2.1, 2.66, v) * step(v, 2.66) * (1. - gl * .3);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.4, .39, .36), sgF * .7); diffuseColor.rgb *= 1. - hisa * .35; }   // 11-11 第4 採点「開始地点がどこの町か分からない箱」：一階の看板の枠（文字は描かない）・その下の庇の陰（模式）
        if (vE.x < .5 || vE.x > 1.5) { float sl = (v > 3.4 && v < H - .4) ? smoothstep(0., .45, fract((v - 3.4) / 3.1)) : 1.; diffuseColor.rgb *= mix(.8, 1., sl); diffuseColor.rgb *= 1. - step(fract(u / 1.8), .014) * .14 * (1. - gl); diffuseColor.rgb *= .86 + .26 * nS(u * .11 + v * .07 + 11.) * nS(v * .33 + u * .03 + 5.); }   // 11-11 採点「開始地点の箱がのっぺり」：階の床の下の陰・パネルの縦の目地（1.8 m）・大きな汚れのむら（模式）
        { vec3 Nw = normalize(cross(dFdx(vWp), dFdy(vWp))); float sunF = dot(Nw, normalize(vec3(.55, 0., .35))); diffuseColor.rgb *= mix(.74, 1.1, smoothstep(-.6, .7, sunF)); float dd = length(vWp - cameraPosition); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .66, .74), smoothstep(90., 520., dd) * .4); }   // 遠いほど青く薄く（大気の遠近）   // 10-28：日の当たる面と陰の面の差（箱に見せない）
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .15, .14), fr * .75);
        diffuseColor.rgb = mix(diffuseColor.rgb, glass, gl);
        roughnessFactor = mix(roughnessFactor, .18, gl);
        // 時代の型（模式）：通りに面した壁（vE.y＝1）だけ、正面の作りを描きかえる
        float era = floor(vE.x + .5), fw = vE.y;
        if (era > .5 && (fw > .5 || era > 3.5)) {
          vec3 base = vColor.rgb * texture2D(map, vMapUv).rgb * 1.6; float g2 = 0., dark = 0., lite = 0.;
          if (era < 1.5) {   // 1 大正〜昭和初めの看板建築：平らな正面・軒の蛇腹・縦長の窓・付け柱
            float cop = step(vColor.g, vColor.r) < .5 ? 1. : 0.;                       // 緑青の銅板の面は、細かい板の目地
            float pan = cop * (step(fract(u / .45), .05) + step(fract(v / .6), .05)) ;
            float cor = step(H - 1.95, v) * step(v, H - 1.35) + step(H - .45, v) + step(3.0, v) * step(v, 3.45);   // 軒の蛇腹・笠木・一階の上の帯（遠目にも読める太さ）
            float bayW = max(1.3, L / max(1., floor(L / 1.6)));
            float bu = fract(u / bayW), pil = step(bu, .07) + step(.93, bu);              // 付け柱
            float w2 = step(.3, bu) * step(bu, .7) * step(4.0, v) * step(v, H - 2.3);      // 二階の縦長の窓
            float shop = step(v, 2.75) * step(.2, v) * step(.06, fract(u / 1.8)) * step(fract(u / 1.8), .94) * step(1., u) * step(u, L - 1.);
            g2 = max(w2, shop); dark = pan * .22 + pil * .1; lite = min(cor, 1.) * .9;
            diffuseColor.rgb = mix(base * (1. - dark), vec3(.5, .48, .42), lite);   // 蛇腹はモルタルの明るい帯
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .11, .07), (step(.24, bu) * step(bu, .76) * step(3.85, v) * step(v, H - 2.15) - w2) * .9);   // 窓の木の枠
          } else if (era < 2.5) {   // 2 昭和の商店：シャッターか店先・字のない看板の帯・タイル・アルミの窓
            float bay = fract(u / 3.6), id = floor(u / 3.6), shut = step(.5, fract(sin(id * 91.7 + L) * 437.5));
            float g1 = step(v, 2.55) * step(.15, v) * step(.05, bay) * step(bay, .95);
            float rib = step(.5, fract(v / .12));
            float band = step(2.6, v) * step(v, 3.45);
            float tile = step(3.45, v) * (step(fract(u / .22), .08) + step(fract(v / .11), .1)) * .5;
            float fu = fract(u / 3.0), fv = fract((v - 3.45) / 2.9), w2 = step(3.45, v) * step(v, H - .7) * step(.12, fu) * step(fu, .88) * step(.3, fv) * step(fv, .78);
            float fr2 = step(3.45, v) * step(v, H - .7) * (step(.09, fu) * step(fu, .91) * step(.26, fv) * step(fv, .82) - w2);
            diffuseColor.rgb = base * (1. - tile * .2);
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.30, .30, .29), vec3(.22, .22, .21), rib), g1 * shut);
            g2 = max(g1 * (1. - shut), w2);
            diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * 1.5 + .04, band);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .56, .57), fr2);          // アルミの枠
          } else if (era < 3.5) {   // 3 いまの商店街：ガラスの店先・横に連なる窓
            float g1 = step(v, 3.2) * step(.15, v) * step(.04, fract(u / 4.)) * step(fract(u / 4.), .96);
            float fv = fract((v - 3.6) / 3.1), w2 = step(3.6, v) * step(v, H - .8) * step(.25, fv) * step(fv, .8) * step(.6, u) * step(u, L - .6);
            float jn = step(fract(u / 1.2), .03) * step(3.6, v);
            diffuseColor.rgb = base * (1. - jn * .15); g2 = max(g1, w2);
          } else if (era < 4.5) {   // 4 町家・蔵の外観（模式）：一階＝木の格子と柱・出し桁、二階＝漆喰か黒漆喰に虫籠窓、腰は焼杉の板。側面は漆喰と腰板だけ
            vec3 pk = texture2D(tPlank, vec2(u / 1.4, v / 1.4)).rgb;
            vec3 wd = pk * vec3(.36, .27, .2);
            float g1 = step(v, 2.75);
            float ken = fract(u / 1.82), pil = step(ken, .06) + step(.94, ken);
            float lat = smoothstep(.38, .46, abs(fract(u / .11) - .5) * 2.);          // 格子の桟（幅 4〜5 cm・間 6 cm）
            float beam = step(2.75, v) * step(v, 3.1);                                // 出し桁・一階の軒の帯
            float kos = step(v, .9);
            vec3 up = base * 1.1;
            if (fw > .5) {
              vec3 low = mix(wd * .35, wd, lat);                                     // 格子の奥は暗い
              low = mix(low, wd * .8, pil);
              float door = step(.4, fract(u / 5.46)) * step(fract(u / 5.46), .6) * step(v, 2.3);   // 間口ごとの出入りの口（暗い土間）
              low = mix(low, vec3(.05, .04, .035), door * (1. - lat * .3));
              float mu = fract(u / 3.64), mv = (v - 3.5) / max(.6, H - 4.4);
              float mw = step(.22, mu) * step(mu, .78) * step(0., mv) * step(mv, 1.) * step(4.8, H);
              float bars = smoothstep(.3, .5, abs(fract(u / .16) - .5) * 2.);
              vec3 upc = mix(up, mix(up * .25, up * .9, bars), mw);
              float sign = step(3.15, v) * step(v, 3.5) * step(.3, fract(u / 7.28)) * step(fract(u / 7.28), .7);   // 字のない看板の板
              diffuseColor.rgb = mix(upc, low, g1);
              diffuseColor.rgb = mix(diffuseColor.rgb, wd * .7, beam);
              diffuseColor.rgb = mix(diffuseColor.rgb, wd * 1.15, sign);
              roughnessFactor = mix(.9, .6, g1 * (1. - lat));
            } else {
              diffuseColor.rgb = mix(up, wd, kos);
              roughnessFactor = .9;
            }
            if (base.r < .1) roughnessFactor = mix(roughnessFactor, .35, 1. - g1);     // 黒漆喰は磨かれてつやがある
            diffuseColor.rgb *= 1. - smoothstep(H - .9, H - .05, v) * .35;           // 軒下の陰
          } else {   // 5 寺社・御殿：腰の板と、漆喰の壁に柱の真壁
            float ks = step(v, 1.1);
            float pst = step(fract(u / 1.8), .1) + step(H - .45, v);
            vec3 pk = texture2D(tPlank, vec2(u / 1.4, v / 1.4)).rgb * vec3(.34, .25, .18);
            diffuseColor.rgb = mix(base, pk, max(ks, pst));
          }
          vec3 gl2 = mix(vec3(.08, .1, .12), vec3(.3, .37, .43), clamp(v / max(1., H), 0., 1.) * .6 + .1);
          diffuseColor.rgb = mix(diffuseColor.rgb, gl2, g2); roughnessFactor = mix(.86, .16, g2);
          diffuseColor.rgb *= 1. - (1. - smoothstep(0., .9, v)) * .3;
        }
      } else if (vE.x > 5.5) {   // 寺社・御殿の屋根：いぶし瓦の列（模式）
        vec2 wp = vMapUv * 2.5; diffuseColor.rgb = vColor.rgb * mix(vec3(1.), texture2D(tRoof, wp / 1.8).rgb * 2.3, .75); float ln = abs(fract((wp.x + wp.y) / .3) - .5); diffuseColor.rgb *= .62 + .38 * smoothstep(.02, .14, ln); diffuseColor.rgb *= .9 + .2 * fract(sin(floor((wp.x + wp.y) / .3) * 12.7) * 437.5); roughnessFactor = .7;
      }`);
  };
  return m;
}
const BLD = {}; QW.BLD = BLD;

/* ---------- 広げたエリア（2026-10-26）：JR 川越駅・クレアモール／喜多院・成田山／本丸御殿・三芳野神社／川越氷川神社の、元の範囲の外の道と建物 ---------- */
function netAdd(ways) {   // 歩ける道に足す（足した道は捨てない＝小さい）
  const S = []; for (const w of ways) { const hw = w[0]; for (let i = 1; i + 3 < w.length; i += 2) S.push(w[i], w[i + 1], w[i + 2], w[i + 3], hw); }
  if (!S.length) return; const old = NET.segs || new Float32Array(0), base = old.length, segs = new Float32Array(base + S.length); segs.set(old); segs.set(S, base); const c = NET.cell;
  for (let s = base; s < segs.length; s += 5) { const x0 = Math.min(segs[s], segs[s + 2]) - 12, x1 = Math.max(segs[s], segs[s + 2]) + 12, z0 = Math.min(segs[s + 1], segs[s + 3]) - 12, z1 = Math.max(segs[s + 1], segs[s + 3]) + 12;
    for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let k = Math.floor(z0 / c); k <= Math.floor(z1 / c); k++) { const key = i * 4096 + k; let a = NET.hash.get(key); if (!a) NET.hash.set(key, a = []); a.push(s); } }
  NET.segs = segs;
}
const AREA_G = new THREE.Group(); AREA_G.name = "areas"; world.add(AREA_G);
function buildArea(Z, J) {
  if (!NET.zones) NET.zones = new Set(); if (!NET.zones.has(Z.id)) { NET.zones.add(Z.id); netAdd(J.w); }
  addStreets(J.nr || []);
  const g = new THREE.Group(); g.name = "area_" + Z.id;
  const rg = []; for (const r of J.roads) { const P = []; for (let i = 1; i + 1 < r.length; i += 2) P.push([r[i], r[i + 1]]); if (P.length > 1) rg.push(ribbon(densify(P, 4), r[0], .04 + r[0] * .002)); }
  if (rg.length) { const m = new THREE.Mesh(mergeIdx(rg), roadMat()); m.renderOrder = 1; g.add(m); }
  paveStreets((J.nr || []).filter(r => /クレアモール|大正浪漫/.test(r[0])).map(r => { const P = []; for (let i = 1; i + 1 < r.length; i += 2) P.push([r[i], r[i + 1]]); return { k: /大正浪漫/.test(r[0]) ? "T" : "M", P, w: 5.4 }; }), g);
  const pw = (J.pw || []).map(f => { const r = []; for (let i = 0; i + 1 < f.length; i += 2) r.push({ x: f[i], y: f[i + 1] }); return r; });
  const acc = { P: [], U: [], W: [], C: [], E: [], ids: [] }, E2 = [];
  for (const b of J.b) {
    const kind = b[0], h = b[1], y = b[2], ring = []; for (let i = 3; i + 1 < b.length; i += 2) ring.push(new THREE.Vector2(b[i], b[i + 1]));
    if (ring.length < 3) continue; let mx = 0, mz = 0; for (const p of ring) { mx += p.x; mz += p.y; } mx /= ring.length; mz /= ring.length;
    if (Z.id === "clea" && h < 13 && ((mx > -70 && mx < -6 && mz > 1583 && mz < 1621) || (mx > 33 && mx < 122 && mz > 1606 && mz < 1736) || (mx > -30 && mx < 122 && mz > 1606 && mz < 1641))) continue;   // 2026-10-27 駅前の広場とデッキの下（模式の場面）にかかる小さな建物は置かない
    if (netCrosses(ring)) continue;   /* 11-02 採点 P1：道が中を通る建物の地割の線は、通りを横切る細い線に見えるので描かない */   // 道が中を通る建物（駅の通路など）は地割の線だけ
    const temple = kind > 0 || pw.some(r => inRing(r, mx, mz));
    addSolid(ring, y, y + h, acc, temple ? 5 : eraAt(ring));
  }
  if (acc.P.length) { const m = makeSolidMesh(acc); m.name = "areaSolid"; g.add(m); }
  if (E2.length) { const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(E2, 3)); g.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: "#9fe6f8", transparent: true, opacity: .4, depthWrite: false }))); }
  /* 11-02 町並み：区画の影絵を場面に入れる前に組み立てる（歩く途中のつかえをなくす） */ const addG = () => { if (!g.userData.dropped) AREA_G.add(g); }; if (renderer.compileAsync) renderer.compileAsync(g, camera, scene).then(addG, addG); else addG(); landSweep(); QW.nArea = (QW.nArea || 0) + J.b.length;
  return { g, ids: acc.ids };
}
function dropArea(h) {
  h.g.userData.dropped = true; AREA_G.remove(h.g); h.g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== SOLID_MAT && o.material !== ASPH) o.material.dispose?.(); });
  for (const id of h.ids) { const p = SOLID.polys[id]; if (p) { p.x0 = p.z0 = 1e9; p.x1 = p.z1 = -1e9; } }   // ぶつかる判定から外す
}
const AREAS = QW.AREAS = makeAreas({ THREE, world, camera, groundY: (x, z) => groundY(x, z), BASE: "web/", VER, mobile: MOBILE, rm: RM, build: buildArea, drop: dropArea,
  onPick: Z => { const i = C.starts.findIndex(s => s.zone === Z.id); if (i >= 0) { selectStart(i); return; } const [x, z] = Z.label; let bi = 0, bd = 1e9; C.starts.forEach((s, k) => { const a = stAt(s), d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; bi = k; } }); selectStart(bi); } });

/* ---------- 写実の 3D：店蔵の型（模式）と時の鐘 ---------- */
const KURA = { meshes: [] }; QW.KURA = KURA;
/* 11-05 375 の fps：スマホでは、遠くの蔵・町家の写し（instance）を描かない（0.4 秒ごとに近い順に詰め直す。PC は今までどおり） */
function kuraCull(dt) { if (!MOBILE || !KURA.meshes.length) return; const movedFar = KURA.lastMode !== QW.mode || KURA.lastCount !== KURA.meshes.length ||
    (QW.mode === "walk" && (camera.position.x - KURA.lastX) ** 2 + (camera.position.z - KURA.lastZ) ** 2 > 16);
  if ((KURA.ct = (KURA.ct || 0) - dt) > 0 && !movedFar) return;
  KURA.ct = .4; KURA.lastMode = QW.mode; KURA.lastCount = KURA.meshes.length; KURA.lastX = camera.position.x; KURA.lastZ = camera.position.z;
  const cx = camera.position.x, cz = camera.position.z, Rr = QW.mode === "walk" ? 120 : 1e9, R2 = Rr * Rr;
  for (const im of KURA.meshes) { const u = im.userData, xz = u.xz; if (!xz) continue; if (!u.M0) { u.M0 = im.instanceMatrix.array.slice(); u.C0 = im.instanceColor ? im.instanceColor.array.slice() : null; u.sel = null; }
    const keep = []; for (let i = 0; i < xz.length; i++) { const dx = xz[i][0] - cx, dz = xz[i][1] - cz; if (dx * dx + dz * dz < R2) keep.push(i); } const key = keep.join(","); if (key === u.sel) continue; u.sel = key;
    const A = im.instanceMatrix.array; keep.forEach((i, j) => A.set(u.M0.subarray(i * 16, i * 16 + 16), j * 16)); im.instanceMatrix.needsUpdate = true;
    if (u.C0) { const Cc = im.instanceColor.array; keep.forEach((i, j) => Cc.set(u.C0.subarray(i * 3, i * 3 + 3), j * 3)); im.instanceColor.needsUpdate = true; }
    im.count = keep.length; } }
/* 2026-10-27 一番街の店蔵は、Blender で 1 棟作り込んだ型（_dev/blender/kura_master.py → web/app/kura_master.glb・本瓦の丸瓦を一枚ずつ・箱棟の熨斗瓦・三重の鬼瓦と経の巻・観音扉の三段・袖壁・置き屋根）を町に広げる。読めなければ従来の型 */
let KURA_GLB = null;
function loadKuraMaster() {
  return KURA_GLB ||= new Promise(res => { const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
    ld.load("web/app/kura_master.glb?v=18", g => { g.scene.updateMatrixWorld(true); const out = {};
      g.scene.traverse(o => { if (o.isMesh) { const k = (/^[ABC]_/.test(o.name) ? o.name : (o.parent?.name || o.name)).replace(/[._]\d+$/, "");   /* 11-10 第2：gltfpack の量子化で名前が親の節に移る */ const geo = o.geometry.clone(); for (const nm of ["position", "normal"]) { const at = geo.attributes[nm]; if (at && !(at.array instanceof Float32Array)) { const f = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { f[i * 3] = at.getX(i); f[i * 3 + 1] = at.getY(i); f[i * 3 + 2] = at.getZ(i); } geo.setAttribute(nm, new THREE.BufferAttribute(f, 3)); } } geo.applyMatrix4(o.matrixWorld);   /* 10-28：量子化した glb（meshopt）を小数に戻す */ for (const n of Object.keys(geo.attributes)) if (!["position", "normal", "uv"].includes(n)) geo.deleteAttribute(n); const v = /^([ABC])_(.+)$/.exec(k); if (v) (out[v[1]] ||= {})[v[2]] = geo; else (out.A ||= {})[k] = geo; } });
      res(kuraTune(out)); }, undefined, () => res(null)); }); }
/* 11-11 採点「屋根の反りが弱い」「鬼瓦の段が角張り、彫りの陰が弱い」：型（glb）を読んだあとで、
   ①屋根の面（棟から軒まで）を流れの中ほどで少し沈め、凹の反りを深くする（棟と軒先の位置は動かさない）
   ②鬼瓦の頂点の法線を近い向きどうしでならし（段の角を丸く見せる）、正面を向かない面と奥の段を暗くする（彫りの陰・cav） */
function kuraTune(out) {
  try { for (const v in out) { const G = out[v], tl = G.tile; if (!tl) continue;
    { /* 11-22 本人「奥の店蔵の鬼瓦が浮いて見える」：鬼瓦（棟の両端で箱棟の上へ出る部分）を、形はそのまま 0.72 倍に縮め、箱棟の上端に据える（ほかの屋根より上に大きく突き出さない） */
      const tp0 = tl.attributes.position; let rt = -1e9; for (let i = 0; i < tp0.count; i++) if (Math.abs(tp0.getX(i)) < 2 && Math.abs(tp0.getZ(i)) < 1.6) rt = Math.max(rt, tp0.getY(i));
      if (rt > 5) for (const k of ["tile", "shikkui", "dark", "wood"]) { const g = G[k]; if (!g) continue; const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.abs(x) < 2.4 || Math.abs(z) > 1.6 || y <= rt + .02) continue; const cx = Math.sign(x) * 4.3, K = .72; p.setXYZ(i, cx + (x - cx) * K, rt - .1 + (y - rt + .1) * K, z * K); }
        p.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox?.(); } }
    const tp = tl.attributes.position; let n = 0, sz = 0, sy = 0, szz = 0, szy = 0;
    for (let i = 0; i < tp.count; i++) { const x = Math.abs(tp.getX(i)), z = Math.abs(tp.getZ(i)), y = tp.getY(i); if (x < 4.95 && z > 1.6 && z < 5.4 && y > 6.4) { n++; sz += z; sy += y; szz += z * z; szy += z * y; } }
    if (n < 8) continue; const b = (n * szy - sz * sy) / (n * szz - sz * sz), a = (sy - b * sz) / n;   // 屋根の面 y ≈ a + b|z|
    const z1 = Math.max(4.6, (6.55 - a) / b);   // 軒先
    for (const k in G) { const g = G[k], p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const z = Math.abs(p.getZ(i)), y = p.getY(i), t = Math.min(1, Math.max(0, (z - .7) / (z1 - .7))), yl = a + b * z;
        if (y < 6.4 || t <= 0 || t >= 1) continue; const w = Math.min(1, Math.max(0, (y - (yl - .7)) / .4)); if (w > 0) p.setY(i, y - .42 * Math.sin(Math.PI * t) * Math.pow(t, .35) * w); }
      p.needsUpdate = true; g.computeBoundingSphere(); }
    // 鬼瓦：棟の両端の高い所（|x| が大きく、屋根の面より上）
    const nr = tl.attributes.normal, cav = new Float32Array(tp.count).fill(1), oni = [];
    let xmin = 9, xmax = 0;
    for (let i = 0; i < tp.count; i++) { const x = Math.abs(tp.getX(i)), z = Math.abs(tp.getZ(i)), y = tp.getY(i); if (x > 3.6 && z < 1.6 && y > a + b * z + .25) { oni.push(i); xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); } }
    if (nr && oni.length) { const grp = new Map(), q = i => Math.round(tp.getX(i) * 400) + "," + Math.round(tp.getY(i) * 400) + "," + Math.round(tp.getZ(i) * 400);
      for (const i of oni) { const kk = q(i); (grp.get(kk) || grp.set(kk, []).get(kk)).push(i); }
      const nn = new Float32Array(tp.count * 3);
      for (const ids of grp.values()) for (const i of ids) { let sx = 0, sy2 = 0, sz2 = 0; const ax = nr.getX(i), ay = nr.getY(i), az = nr.getZ(i);
        for (const j of ids) { const bx = nr.getX(j), by = nr.getY(j), bz = nr.getZ(j); if (ax * bx + ay * by + az * bz > .45) { sx += bx; sy2 += by; sz2 += bz; } }
        const l = Math.hypot(sx, sy2, sz2) || 1; nn[i * 3] = sx / l; nn[i * 3 + 1] = sy2 / l; nn[i * 3 + 2] = sz2 / l; }
      for (const i of oni) { nr.setXYZ(i, nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]);
        const face = Math.abs(nn[i * 3]), d = xmax > xmin ? (Math.abs(tp.getX(i)) - xmin) / (xmax - xmin) : 1;
        cav[i] = (.5 + .5 * Math.min(1, Math.max(0, (face - .25) / .6))) * (.72 + .28 * Math.min(1, d * 1.4)); }
      nr.needsUpdate = true; }
    tl.setAttribute("cav", new THREE.BufferAttribute(cav, 1));
    for (const k of ["tile", "shikkui"]) { const g = G[k]; if (!g) continue; const p = g.attributes.position, c = new Float32Array(p.count);   // 11-11 棟の上（箱棟・熨斗瓦・冠瓦・鬼瓦・影盛）＝焼き物の瓦の材質に
      for (let i = 0; i < p.count; i++) { const z = Math.abs(p.getZ(i)), y = p.getY(i); c[i] = z < 1.7 && y > a + b * Math.min(z, 1.7) + (k === "tile" ? .12 : -.15) ? 1 : 0; }
      g.setAttribute("cer", new THREE.BufferAttribute(c, 1)); } } } catch (e) { console.warn("kuraTune", e); }
  return out;
}
function buildKura() {
  loadKuraMaster().then(gm => buildKura2(gm));
}
/* 2026-10-27 蔵の陰影（AO）：型の店蔵（kura_master.glb・下屋 3.5 m・軒 6.6 m・原点＝地面）の形から、
   地面との際・下屋と軒の下の壁・下を向いた面（軒裏・庇の裏）・屋根の谷と窓のくぼみをかげらせる。光の当たり方を真似た近似で、焼き込みではない */
const KAO = {};
function kuraAO(m0, mk, full = true) {
  if (!m0) { console.warn("kuraAO: no material " + mk); m0 = kuraMats(TL, MOBILE).dark; }
  const ck = mk + (full ? "" : "-m"); if (KAO[ck]) return KAO[ck];
  const m = m0.clone(), prev = m0.onBeforeCompile, key = "kura-" + mk + (full ? "-ao" : "-aom") + (m0.isMeshPhysicalMaterial ? "p" : "");
  m.onBeforeCompile = (sh, r) => { if (prev && prev !== THREE.Material.prototype.onBeforeCompile) prev(sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAoP; varying vec3 vAoN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAoP = position; vAoN = normal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vAoP; varying vec3 vAoN;")
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>
        { float y = vAoP.y, ny = vAoN.y, wall = 1. - smoothstep(.35, .7, abs(ny));
          float ao = 1.;
          ao *= mix(.42, 1., smoothstep(0., 1.6, y));   // 11-11 接地の影を濃く                                  // 地面との際
          ${full ? "" : "/*"} ao *= 1. - .32 * wall * smoothstep(2.1, 3.42, y) * (1. - smoothstep(3.42, 3.6, y));   // 下屋の下の壁
          ao *= 1. - .3 * wall * smoothstep(5.3, 6.5, y) * (1. - smoothstep(6.5, 6.7, y));     // 軒の下の壁
          ao *= mix(1., .22, smoothstep(.3, .8, -ny));                                  // 軒裏・庇の裏
          ao *= 1. - .18 * smoothstep(.55, .95, ny) * smoothstep(6.4, 6.9, y) * (1. - smoothstep(7.4, 8.4, y));   // 屋根の谷（下の方）
          ${full ? "" : "*/"}
          reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= mix(1., ao, .8);
          reflectedLight.directDiffuse *= mix(1., ao, .85); reflectedLight.directSpecular *= mix(1., ao, .6); }`);
  };
  m.customProgramCacheKey = () => key;
  return KAO[ck] = m;
}
const KVAR = t => "ABC"[(String(t).charCodeAt(0) || 0) % 3];
function buildKura2(GM) {
  const M = kuraMats(TL, MOBILE), byType = {};
  for (const k of G.kura) (byType[k.type] ||= []).push(k);
  for (const t in byType) {
    const geos = GM ? (GM[KVAR(t)] || GM.A) : kuraGeos(t).geos, list = byType[t];   /* 2026-11-02 型 3 通り（A 二つ窓・B 大きな一つ窓と高い箱棟・C 袖壁なし）を型の記号で振り分け */
    for (const mk in geos) {
      const mat = mk === "oni" ? M.tile : (GM && mk === "shikkui") ? (M.shikkuiG ||= (() => { const m = M.shikkui.clone(); m.clearcoatRoughness = .04; m.clearcoat = 1; m.roughness = .14; m.envMapIntensity = MOBILE ? 2.0 : 2.4;   /* 11-10 第2：近くで分かる黒漆喰の映り込み */ m.color.set("#141518");   /* 11-02 P1「壁・柱・屋根が一様な暗い灰」→ 黒漆喰は磨いた面に空が映る黒（木の茶・瓦の銀鼠・石の灰と分かれる） */   /* 2026-11-02 採点「蔵造りに見えない（灰の壁）」→ 空の映りを一面に広げず、黒漆喰の深い黒に細い照りだけ */   /* 10-28：磨いた黒漆喰に空と町が映る */ if (MOBILE) { m.roughness = .2; } m.customProgramCacheKey = () => "kura-shikkui-g4"; { const ob = M.shikkui.onBeforeCompile; m.onBeforeCompile = (sh, r) => { ob?.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float cer; varying float vCer; varying vec3 vRP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCer = cer; vRP = position;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vCer; varying vec3 vRP;\nfloat cH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}\nfloat cN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z);}").replace("#include <color_fragment>", "#include <color_fragment>\n{ float gr = cN(vRP * 30.) * .5 + cN(vRP * 7.) * .5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.11, .115, .125) * (.85 + .3 * gr) * mix(.8, 1.05, cN(vRP * 1.3 + 2.)), vCer); }").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .68, vCer);").replace("#include <aomap_fragment>", "#include <aomap_fragment>\n{ float kc = 1. - vCer * .92; reflectedLight.directSpecular *= mix(1., .65, vCer); reflectedLight.indirectSpecular *= mix(1., .5, vCer);\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect *= kc; clearcoatSpecularIndirect *= kc;\n#endif\n }\n{ float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); reflectedLight.indirectSpecular *= mix(.38, 1., smoothstep(.05, .55, nv)); reflectedLight.indirectSpecular = min(reflectedLight.indirectSpecular, vec3(.5)); }   /* 11-11 採点「PC の左の蔵の壁の白いにじみ」：浅い角度で空が白く広がる映りを抑える（正面の照りは残す） */"); }; } return m; })()) : (GM && mk === "tile") ? (M.tileG ||= new THREE.MeshPhysicalMaterial({ color: "#6f7379", roughness: .8, metalness: 0, clearcoat: 0, clearcoatRoughness: .35, envMapIntensity: .35,   /* 第5：鬼瓦を焼き物のマットに（青光りを消す） */   /* 第3：軒先の白い縞を抑える */ side: THREE.DoubleSide }), M.tileG.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float cav; varying float vCav; attribute float cer; varying float vCer; varying vec3 vRP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCav = cav; vCer = cer; vRP = position;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vCav; varying float vCer; varying vec3 vRP;\nfloat cH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}\nfloat cN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z);}").replace("#include <color_fragment>", "#include <color_fragment>\n{ float gr = cN(vRP * 38.) * .5 + cN(vRP * 9.) * .5, st = cN(vRP * 1.7 + 4.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.155, .16, .17) * (.82 + .3 * gr) * mix(.78, 1.05, st), vCer);   /* 11-11 採点「黒く光る機械の部品」→ 鬼瓦・熨斗・冠瓦はいぶし銀の焼き物（細かな粒と、雨の汚れのむら） */ float sw = vRP.x * 3.333, crs = fract((abs(vRP.z) + vRP.y * .3) * 3.7); float roofF = (1. - vCer) * step(6.4, vRP.y); diffuseColor.rgb *= 1. - roofF * (.16 * smoothstep(.35, .5, abs(fract(sw) - .5)) + .22 * (1. - smoothstep(.0, .12, crs)) - .05 * (cN(vec3(floor(sw), floor((abs(vRP.z) + vRP.y * .3) * 3.7), 1.)) - .5));   /* 11-11 採点「瓦屋根に陰がない」：桟瓦の山と谷（30 cm）・段ごとの重なりの陰（約 27 cm）・一枚ずつの焼きむら（模式） */ }").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .66, vCer);").replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.directSpecular *= mix(1., .7, vCer); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, reflectedLight.indirectSpecular * .55 * vec3(.92, .95, 1.), vCer);   /* 11-11 第4：いぶしの銀黒にわずかな照り */").replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.directDiffuse *= vCav; reflectedLight.indirectDiffuse *= vCav * vCav; reflectedLight.indirectSpecular *= vCav;   /* 11-11 鬼瓦の彫りの陰 */").replace("#include <opaque_fragment>", "{ float rim = pow(1. - clamp(dot(normalize(vViewPosition), -normal), 0., 1.), 4.); outgoingLight += vec3(.5, .53, .58) * rim * .11; }\n#include <opaque_fragment>"); }, M.tileG.customProgramCacheKey = () => "kura-tileG-rim3", M.tileG)   /* 11-11：鬼瓦の縁に空の明るさ（リム）を入れ、スマホでも形が読めるように */ : M[mk];   /* いぶし瓦：銀鼠の鈍い照り（型の丸瓦は形で凹凸を出すので、平らな屋根用の波の絵は貼らない）。型の細かい段の縁で照りがちらつかないよう、照りを少しやわらげる */ const im = new THREE.InstancedMesh(geos[mk], GM ? kuraAO(mat, mk) : mat, list.length);
      const o = new THREE.Object3D();
      const tint = new THREE.Color();
      list.forEach((k, i) => { const r1 = (Math.sin(k.x * 12.9898 + k.z * 78.233) * 43758.5) % 1, r = Math.abs(r1);   // 棟ごとの違い（高さ・瓦の焼きむら・漆喰の黒の深さ）：同じ型の繰り返しに見せない
        o.position.set(k.x, k.y - .05, k.z); o.rotation.set(0, k.yaw, 0); o.scale.set(k.w / W0, GM ? .9 + r * .22 : 1, k.dp / D0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
        if (GM) { const v = mk === "tile" || mk === "hon" ? .72 + r * .5 : mk === "wood" ? .8 + ((r * 7) % 1) * .4 : mk === "shikkui" ? .9 + ((r * 13) % 1) * .2 : 1; const hb = mk === "tile" || mk === "hon" ? ((r * 29) % 1 - .5) * .12 : 0; tint.setRGB(v * (1 + hb), v * (mk === "wood" ? .97 : 1), v * (mk === "tile" || mk === "hon" ? 1.03 - hb : 1));   /* 11-02 P1「上から屋根が同じ色」→ 棟ごとに瓦の焼きの濃さと、青み・茶みを振る */ im.setColorAt(i, tint); } });
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere(); world.add(im); KURA.meshes.push(im); im.userData.xz = list.map(k => [k.x, k.z]);
    }
  }
  // 町家の型（模式）：型の蔵を置かなかった沿道の低い建物。瓦屋根の連なりと通りの狭さ
  /* 11-11 第9周 採点「店先のガラスの奥の白い箱」＝隣の店蔵の袖壁（海鼠壁と漆喰）が町家の型に食い込み、ガラスの奥に見えていた → 町家の幅を、重なる店蔵の手前で詰める（OSM の位置は変えず、型の幅だけ） */
  if (!G.machiFit) { G.machiFit = 1; for (const m of (G.machi || [])) { m.wT = m.w; } for (const m of (G.machi || [])) for (const c of G.kura) { const ux = Math.cos(m.yaw), uz = -Math.sin(m.yaw), dx = c.x - m.x, dz = c.z - m.z; if (Math.abs(dx) > 20 || Math.abs(dz) > 20) continue;
    const lx = dx * ux + dz * uz, lz = -dx * uz + dz * ux; if (Math.abs(lz) > (m.dp + c.dp) / 2 - .5) continue; const ov = m.w / 2 + c.w / 2 + .15 - Math.abs(lx); if (ov <= 0 || ov > m.w * .45) continue;
    m.w -= ov; const sg = Math.sign(lx) || 1; m.x -= sg * ov / 2 * ux; m.z -= sg * ov / 2 * uz; } }
  const byM = {}; (G.machi || []).filter(k => !(G.bell && Math.hypot(k.x - G.bell.x, k.z - G.bell.z) < Math.hypot(k.w, k.dp) / 2 + 3.5)).forEach((k, i) => { k.type = "MNGK"[(i * 3 + Math.floor(k.wT ?? k.w)) % 4]; (byM[k.type] ||= []).push(k); });   // 4 つの型を混ぜ、同じ並びが続かないように
  for (const t in byM) { const { geos } = machiGeos(t), list = byM[t];
    for (const mk in geos) { const im = new THREE.InstancedMesh(geos[mk], M[mk] === M.glass ? M[mk] : kuraAO(M[mk], mk, false), list.length), o = new THREE.Object3D();
      list.forEach((k, i) => { o.position.set(k.x, k.y - .05, k.z); o.rotation.set(0, k.yaw, 0); o.scale.set(k.w / W0, 1, k.dp / D0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.computeBoundingSphere(); world.add(im); KURA.meshes.push(im); im.userData.xz = list.map(k => [k.x, k.z]); } }
  // 型の札（HUD の流儀・画面の部品）：近づくと「KURA TYPE A ／店蔵の型・模式」。どの建物が蔵造りかを写したものではないことを、画面の中で示す。層の一覧には重ねない
  KURA.tags = [...G.kura.map(k => ({ k, code: "KURA TYPE " + k.type, name: "店蔵の型 " + k.type })), ...(G.machi || []).map(k => ({ k, code: "MACHIYA TYPE " + k.type, name: "町家の型 " + k.type }))];
  // 時の鐘：OSM の輪郭の中心に、輪郭のいちばん長い辺の向きで
  const b = G.bell; if (!b) return;
  let best = 0, ang = 0; for (let i = 0; i < b.ring.length; i++) { const p = b.ring[i], q = b.ring[(i + 1) % b.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) { best = l; ang = Math.atan2(q[0] - p[0], q[1] - p[1]); } }
  const { geos, bellY } = bellGeos(), grp = new THREE.Group();
  for (const mk in geos) { const m = new THREE.Mesh(geos[mk], M[mk]); grp.add(m); if (mk === "bronze") KURA.bell = m; }
  grp.position.set(b.x, b.y - .05, b.z); grp.rotation.y = ang; world.add(grp); KURA.tower = grp; KURA.bellY = b.y + bellY;
}

/* ---------- Qualia Layer：記録の 3 層と、いきものメガネ・sound・sho・touch ---------- */
let ALL = [], GL = {};
const LAYER = { worn: [], objs: [] };
/* 2026-10-23 本人「sight, touch, sound, nature, culture です」→ 層は 5 つ。書 は sound の中、歴史は culture の中（中身はそのまま・どの層で重ねるかだけを付け替える） */
const PARENT = { sho: "sound", history: "culture" }, SUBNAME = { sho: "sho", history: "history" };
const top5 = id => PARENT[id] || id;
const COLOR5 = { sight: "#c9abe0", touch: "#f0d19d", sound: "#8fb6dc", nature: "#88b68f", culture: "#e79592" };   // 2026-10-23 本人「案１０で採用」：層の 5 色＝案 10（体の色：藤鼠 #a59fc3・砥粉 #d6c09b・藍鉄 #3a4360・老竹 #6c8d71・小豆 #864e4c）の、夜の地の HUD の線と字の列。sight と sound は夜の地で色相が近かったので、HUD の色だけ紫と青へ少し離した（体の色は変えない）
function layerNo(id) { return ALL.findIndex(l => l.id === top5(id)) + 1; }
function LB0() { const o = new THREE.Object3D(); o.material = {}; Object.defineProperty(o, "visible", { get: () => false, set() { } }); return o; }
function buildObjs() {
  const rec = Object.fromEntries(C.layers.map(l => [l.id, l])), q = Object.fromEntries(QLAYERS.map(l => [l.id, { ...l, lead: C.ql[l.id] || l.lead }]));
  // 下から 01：記録の層（culture・nature）の上に、五感の層（sound・touch・sight）を重ねる。上から読むと sight・touch・sound・nature・culture
  ALL = [rec.culture, rec.nature, q.sound, q.touch, q.sight].map(l => ({ ...l, color: COLOR5[l.id] || l.color })); GL = Object.fromEntries(ALL.map(l => [l.id, l]));
  for (const [sub, par] of Object.entries(PARENT)) { const b = rec[sub] || q[sub] || { id: sub }; GL[sub] = { ...b, color: GL[par].color, name: `${GL[par].name} ／ ${SUBNAME[sub]}` }; }
  const add = (o, layer, kind) => {
    const L = GL[layer], m = makeMarker(layer, L.color, o.h || 1.8, MOBILE), y = o.bell ? groundY(o.x, o.z) : groundY(o.x, o.z);
    m.root.position.set(o.x, y, o.z); world.add(m.root);
    const k6 = QAK({ o, layer, kind }), lb = LB0();   /* 11-05 起動：名札の絵（512×128 の canvas を地点の数だけ）は画面に足していなかった（下の注記に world.add が入っていた）ので作らない。本人 11-02「札・カードは無くす」 */   // 10-30：札も 6 層の名前 lb.position.set(o.x + .45, y + (o.h || 1.8) + .75, o.z); lb.userData.by = lb.position.y; world.add(lb);
    for (const c of m.glyph.children) c.visible = false; m.beam.visible = false; m.base.visible = false; m.glyph.clear(); m.root.remove(m.beam, m.base);   /* 11-05 軽さ：描かない線の印は木から外す（毎こまの位置の計算〔updateMatrixWorld〕を地点の数×10 減らす） */   // 2026-10-23 夜：線の印は描かず、かさねっこの形の結晶（qmarks.js）で描く
    LAYER.objs.push({ ...m, o, layer, kind, lb, show: 0 });
  };
  LAYER.add = add;   // 11-04 夜：あとから読む地点（loadMore）も同じ形で足す
  for (const o of C.objs) add(o, o.layer, "rec");
  extraSounds(); for (const s of C.sound) add({ ...s, h: 2.2 }, "sound", "sound");
  for (const t of C.touch) add({ ...t, h: 1.3 }, "touch", "touch");
  for (const s of C.sho) add({ ...s, h: .7, title: "《" + s.title + "》" }, "sho", "sho");
  LAYER.worn = ALL.map(l => l.id);   // 既定は全部重ねる
  LAYER.qm = makeQMarks(THREE, world, LAYER.objs.length, MOBILE, QM_OPT);   /* 2026-10-27 本人「球が大きすぎる」＝今の 4 割ほどに（同日 夜：この注記が行の終わりまで続き、印を一つも足していなかったのを直す） */ for (const L of LAYER.objs) LAYER.qm.add(L, GL[L.layer].color, top5(L.layer));
}
/* 2026-11-04 夜 本人「情報量を格段に増やして」：content_more.json（典拠つきの地点・声なし）を起動のあとに読み、近づいた所（220 m 以内）だけ印を作る。起動と毎こまを重くしない */
const MORE = { q: null };
function loadMore() {
  const go = () => fetch("web/app/content_more.json?v=qv" + VER + "m1").then(r => r.ok ? r.json() : null).then(M => { if (!M || !LAYER.add) return; MORE.q = M.objs.filter(o => o && o.x != null && GL[o.layer]); C.objs.push(...MORE.q);
    setInterval(() => { if (!MORE.q.length) return; const cp = camera.position; let n = 0;
      for (let i = MORE.q.length - 1; i >= 0 && n < 12; i--) { const o = MORE.q[i]; if (Math.hypot(o.x - cp.x, o.z - cp.z) > 220) continue; MORE.q.splice(i, 1); n++;
        LAYER.add(o, o.layer, "rec"); const L = LAYER.objs[LAYER.objs.length - 1]; L.root.visible = false; LAYER.qm?.add(L, GL[L.layer].color, top5(L.layer)); } }, 900); }).catch(e => console.warn("more", e));
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(go, { timeout: 4000 });
}
function wearLayer(id) { if (id === null) LAYER.worn = []; else if (LAYER.worn.includes(id)) LAYER.worn = LAYER.worn.filter(x => x !== id); else LAYER.worn.push(id); syncTray(); KASA.herd?.setLayers(LAYER.worn); }
const _v = new THREE.Vector3();
function stepLayer(dt) {
  const cp = camera.position, t = performance.now() / 1000, sky = QW.mode === "sky" || QW.mode === "descend";
  for (const L of LAYER.objs) {
    const on = LAYER.worn.includes(top5(L.layer)) && QW.mode !== "sight", d = Math.hypot(L.o.x - cp.x, L.o.z - cp.z);
    const want = on ? (sky ? 1 : d < 140 ? 1 : 0) : 0; L.show += (want - L.show) * Math.min(1, dt * 4);
    const vis = L.show > .02; L.root.visible = vis; if (L.root.matrixAutoUpdate !== vis) { if (!vis) { L.root.updateMatrix(); L.glyph.updateMatrix(); } L.root.matrixAutoUpdate = L.glyph.matrixAutoUpdate = vis; }   /* 11-05 軽さ：見えない印は毎こまの位置の計算をしない */ L.lb.visible = vis && !L.qHide && (sky ? false : d < 90);   /* 10-28：札は見せている印と同じものだけ */   // 2026-10-26 遠くの目印も名を読めるように 34→58 m
    if (!vis) continue;
    const k = sky ? Math.min(14, Math.max(2.5, camera.position.distanceTo(L.root.position) / 60)) : 1;
    L.root.scale.setScalar(k * (.4 + .6 * L.show)); L.glyph.rotation.y = t * .6; L.glyph.position.y = (L.o.h || 1.8) + Math.sin(t * 1.4 + L.o.x) * .05;
    for (const m of L.mats) m.opacity = (m === L.fm ? .1 : m === L.bm ? .55 : .9) * L.show;
    if (L.lb.visible) { L.lb.material.depthTest = d > 60; L.lb.material.opacity = Math.min(1, (90 - d) / 8) * L.show;   /* 10-28 夜 5：60 m より近い札は屋根や庇に欠けないよう手前に描く */ const ls = Math.max(1, d / 9) * (MOBILE ? 1 : .75); L.lb.scale.set(1.6 * ls, .4 * ls, 1); }   /* 10-29 本人「印が目立ちすぎ」：PC の札を 3/4 に */   // 遠くても字が小さくなりすぎない
  }
  LAYER.qm?.update(camera, { t, sky, focus: !$("#panel").hidden ? PANEL.cur : null });
  if (!(LAYER.sweepT > t)) { LAYER.sweepT = t + 1.5; landSweep(); }
  { const gT = LAYER.worn.length && QW.mode !== "boot" ? (sky ? .32 : .62) : 0; LANDG.value += (gT - LANDG.value) * Math.min(1, dt * 2.2); }
  stepHere(cp, t, sky || QW.mode === "fly");
  { const nL = NARR.L; if (nL && nL.o && nL.o.x != null && voiceQ && voiceQ.L === nL && Math.hypot(cp.x - nL.o.x, cp.z - nL.o.z) > 45) stopVoice(); }   // 11-10 夜：語っている印から 45 m 離れたら語りを止める（離れた建物の前で別の建物の字幕が続かない）
  declutter(dt); if (!WL && QW.mode === "walk") startWL(); WL?.update(dt, camera); if (!YO.y && QW.mode === "walk") startYorishiro(); YO.my?.update(dt); YO.y?.update(dt);
}
/* 2026-10-26（氷川と同じ）：いまいる場所の重なり（半径 30 m の Qualia の数と層）と、画面の外のいちばん近い Qualia の方角 */
const QH = { t: 0, el: null, dir: null };
function stepHere(cp, t, off) {
  if (!QH.el) { QH.el = $("#qHere"); QH.dir = $("#qDir"); if (!QH.el) return; }
  const walk = !off && (QW.mode === "walk" || QW.mode === "sight") && $("#panel").hidden;
  if (!walk || !LAYER.worn.length) { QH.el.hidden = true; QH.dir.hidden = true; return; }
  const on = L => LAYER.worn.includes(top5(L.layer));
  if (t - QH.t > .5) {
    QH.t = t; const cnt = {}; let n = 0, best = null, bd = 1e9; const v = new THREE.Vector3();
    for (const L of LAYER.objs) { if (!on(L)) continue; const d = Math.hypot(L.o.x - cp.x, L.o.z - cp.z);
      if (d < 30) { const k = (QAK(L) || "x").split(".")[0]; cnt[k] = (cnt[k] || 0) + 1; n++; }
      if (d > 4 && d < 70 && d < bd) { v.set(L.o.x, L.root.position.y + (L.o.h || 1.8), L.o.z).project(camera); if (v.z > 1 || Math.abs(v.x) > .92 || Math.abs(v.y) > .92) { bd = d; best = L; } } }
    const ks = ["x", "sound", "touch", "sight", "taste", "smell"].filter(k => cnt[k]).map(k => ({ id: k, name: ({ x: "この場所の記録", sound: "音", touch: "触れる", sight: "見る", taste: "味", smell: "におい" })[k] || k, color: QAC[k === "x" ? "x.memory" : k] }));   // 10-30：6 層
    QH.el.innerHTML = n ? `<b>${n}</b><span class="t">まわり半径 30 m の Qualia（前後左右すべて）</span>` + ks.map(l => `<i style="--c:${l.color}" title="${l.name}">${l.id}<em>${cnt[l.id]}</em></i>`).join("") : `<span class="t">この近くの Qualia は、少し先にあります</span>`;
    QH.el.hidden = false; QH.best = best;
  }
  const L = QH.best;
  if (!L || !on(L) || Math.hypot(L.o.x - cp.x, L.o.z - cp.z) < 8) { QH.dir.hidden = true; return; }
  const v = new THREE.Vector3(L.o.x, L.root.position.y + (L.o.h || 1.8), L.o.z).applyMatrix4(camera.matrixWorldInverse);
  if (v.z < 0 && Math.abs(v.x / -v.z) < 1 && Math.abs(v.y / -v.z) < .8) { QH.dir.hidden = true; return; }
  const a = Math.atan2(v.x, -v.z), W = innerWidth, H = innerHeight, x = Math.max(MOBILE ? 30 : 270, Math.min(W - 30, W / 2 + Math.sin(a) * (W / 2 - 40))), y = Math.max(MOBILE ? 340 : 140, Math.min(H - (MOBILE ? 300 : 150), H * .55 - Math.cos(a) * (H * .55 - 150)));
  let X = x, Y = y; { const cap = $("#caption"); if (cap && !cap.hidden) { const r = cap.getBoundingClientRect(); if (X > r.left - 50 && X < r.right + 50 && Y > r.top - 60 && Y < r.bottom + 60) Y = r.top - 60; } Y = Math.max(MOBILE ? 150 : 120, Y); }   // 上のタブに重ねない   // 2026-10-26 字幕・碧に重ねない
  if (AOI.root?.visible) { const w = new THREE.Vector3(); AOI.root.getWorldPosition(w); w.project(camera); const ax = (w.x + 1) / 2 * innerWidth; if (w.z < 1 && Math.abs(X - ax) < 130 && Y > innerHeight * .35) X = ax + (X < ax ? -150 : 150); X = Math.max(30, Math.min(innerWidth - 30, X)); }
  { const rk = ((QH.rkT = (QH.rkT || 0) + 1) % 60 === 1 || !QH.rk) ? (QH.rk = document.getElementById("qIK")?.getBoundingClientRect()) : QH.rk; if (rk && rk.width && X > rk.left - 30 && Y > rk.top - 30 && Y < rk.bottom + 46) X = rk.left - 34; }   /* 11-05 採点 P2：375 で生き物の列のすぐ下に重なって混んでいた→列の左へよける */ { const cap = $("#caption"); if (cap && !cap.hidden) { const r = cap.getBoundingClientRect(); if (r.height && X > r.left - 40 && X < r.right + 40 && Y + 52 > r.top - 8 && Y - 20 < r.bottom + 8) Y = Math.max(MOBILE ? 110 : 120, r.top - 64); } }   /* 11-24 夕 本人：スマホで「44 m」の札が字幕に重なる→碧と生き物の列をよけたあとにもう一度、札（距離の字まで）が字幕の上に出るように */ QH.dir.hidden = false; QH.dir.style.transform = `translate(${X - 18}px,${Y - 18}px)`; QH.dir.firstElementChild.style.transform = `rotate(${a}rad)`;
  QH.dir.style.setProperty("--c", GL[L.layer].color); QH.dir.lastElementChild.textContent = `${Math.round(Math.hypot(L.o.x - cp.x, L.o.z - cp.z))} m`;
}
/* 札どうし・札と結晶を重ねない（2026-10-23 深夜）：近い札から置き、重なる札は上へ一段ずつ逃がす（3 段まで）。それでも重なる遠い札はうすく消す。層の一覧の上にも出さない */
const DC = { t: 0, ls: null };
function declutter(dt) {
  const now = performance.now(); if (!DC.ls || now - DC.t > 500) { DC.t = now; DC.ls = $("#lstack").getBoundingClientRect(); }   // 画面の部品の位置は 0.5 秒ごとに読む（毎こま読むと重い）
  const ls = DC.ls, avoid = MOBILE ? [] : [...(LAYER.qm?.rects || [])];   /* 10-28：スマホでは印の当たりの四角を札の邪魔にしない（札が一枚も出なかった） */ if (ls.width) avoid.push({ x0: 0, x1: ls.right + 14, y0: 0, y1: ls.bottom + 14 }); for (const id of ["sndTag", "caption", "qHere"]) { const e = document.getElementById(id); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (r.width && r.height) avoid.push({ x0: r.left - 4, x1: r.right + 4, y0: r.top - 4, y1: r.bottom + 4 }); }   /* 10-28 夜 3：右上の音の説明・字幕・まわりの数の板に札を重ねない（渋谷で札が音の説明に隠れていた） */
  if (AOI.root?.visible) { const p0 = AOI.root.getWorldPosition(new THREE.Vector3()), p1 = p0.clone(); p1.y += 1.75; p0.project(camera); p1.project(camera); if (p0.z < 1) { const y0 = (1 - p1.y) / 2 * innerHeight, y1 = (1 - p0.y) / 2 * innerHeight, cx = (p0.x + 1) / 2 * innerWidth, hw = (y1 - y0) * .2; avoid.push({ x0: cx - hw, x1: cx + hw, y0: y0 - 6, y1 }); } }   // 10-28：札を碧に重ねない
  const cp = camera.position, list = []; for (const L of LAYER.objs) if (L.lb.visible && !L.qHide && (Math.hypot(L.o.x - cp.x, L.o.z - cp.z) < 20 || PANEL.cur === L || (L.lb.visible = false))) list.push({ sp: L.lb, L, d: Math.hypot(L.o.x - cp.x, L.o.z - cp.z), pri: !$("#panel").hidden && PANEL.cur === L ? 1 : 0 });
  if (list.length) placeLabels(THREE, camera, list, avoid, dt, MOBILE ? 18 : 20);   /* 10-28 午後 本人「印が目立ちすぎ」：札は 20 m 以内の近い印だけ・小さく */   /* 10-28 夜 3：札が小さく読みにくかった（大宮の札の大きさに近づける） */   // 2026-10-26 採点「遠くの目印が読み取れない」→ 札の字の高さに下限
}
function pickObj(x, y) {
  const r = new THREE.Raycaster(), p = new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); r.setFromCamera(p, camera);
  let best = null, bd = 1e9; const tol = MOBILE ? 50 : 42;   // 10-28 午後：印を小さくしたので当たりは広めに
  for (const L of LAYER.objs) { if (!L.root.visible || L.qHide) continue; L.glyph.getWorldPosition(_v); if (_v.distanceTo(camera.position) > (MOBILE ? 45 : 55)) continue; const s = _v.clone().project(camera); if (s.z > 1) continue;   // 10-29 本人「遠くの印に触れてしまう」：遠い印には触れない
    const sx = (s.x + 1) / 2 * innerWidth, sy = (1 - s.y) / 2 * innerHeight, dpx = Math.hypot(sx - x, sy - y); if (dpx < tol && dpx < bd) { bd = dpx; best = L; } }
  return best;
}

/* ---------- 開いた中身 ---------- */
const PANEL = { cur: null };
/* 10-28 午後：音・触覚・書などの印も、歩いているあいだは重ね窓を出さない。碧が一行で語り、音は自動で鳴らす（「鳴らす」「聴く」の操作だけ自動で行う。空へ飛ぶ・身体に入るなどの大きな切りかえは自動ではしない） */
const NARR_FORCE = { on: false };
function panelAsNarr({ title, lines = [], more = [], src = [], buttons = [] }) {
  let ls = (lines || []).filter(l => l && l.t).slice(0, 2).map(l => ({ ...l }));
  if (!ls.length && more && more[0]) ls = [{ t: String(more[0]) }];
  if (!ls.length) ls = [{ t: title }];
  const s0 = (src || [])[0], s0t = s0 ? (typeof s0 === "string" ? s0 : (s0.t || "")).trim() : ""; if (s0t) for (const l of ls) l.src = s0t;
  const L = PANEL.cur || null; if (!$("#panel").hidden) { $("#panel").hidden = true; document.body.classList.remove("pOpen"); }
  const play = (buttons || []).find(b => /鳴らす|聴く|再生|流す/.test(b.label || ""));
  pastTint(ls);
  speakLines(ls, L, { narr: true, done: () => { if (play && PANEL.cur === L) { try { play.run(); } catch (e) { console.warn(e); } } if (PANEL.cur === L && $("#panel").hidden) PANEL.cur = null; } });   // 語り終えてから音を鳴らす（鳴らす操作は語りを止めるため）
}
function openPanel({ color, layer, title, lines = [], more = [], how, note, src = [], ll, buttons = [], pad = null }) {
  if (!NARR_FORCE.on) { panelAsNarr({ title, lines, more, src, buttons }); return; }   // 2026-10-28 午後 本人「オーバーレイで説明が出るのではなく、碧が解説するように」＝歩いているあいだは重ね窓を出さず、碧の語りと下の小さな字幕に
  const p = $("#panel"); p.style.setProperty("--lc", color); $("#pLayer").textContent = layer; $("#pTitle").textContent = title;
  const b = $("#pBody"); b.innerHTML = "";
  lines.forEach((l, i) => { const e = document.createElement("p"); e.className = "line"; e.dataset.i = i; e.textContent = l.t; b.appendChild(e); });
  const mo = $("#pMore"); mo.innerHTML = ""; for (const m of more) { const e = document.createElement("p"); e.className = "more"; e.textContent = m; mo.appendChild(e); }   // くわしい文は畳む（表には題と、いま話している一行だけ）
  const ex = $("#pExp"); ex.innerHTML = ""; ex.hidden = !pad && !buttons.length;
  if (pad) ex.appendChild(pad);
  for (const bt of buttons) { const e = document.createElement("button"); e.className = "ml-btn" + (bt.primary ? " ml-btn--primary" : ""); e.textContent = bt.label; e.addEventListener("click", bt.run); ex.appendChild(e); }
  $("#pHow").textContent = how ? "確かさ：" + how : ""; $("#pNote").textContent = note || "";
  const ul = $("#pSrc"); ul.innerHTML = ""; for (const s of src) { const li = document.createElement("li"); if (s.u) { const a = document.createElement("a"); a.href = s.u; a.target = "_blank"; a.rel = "noopener"; a.textContent = s.t; li.appendChild(a); } else li.textContent = s.t; ul.appendChild(li); }
  $("#pPos").textContent = ll ? `位置：${ll[1].toFixed(5)}N ${ll[0].toFixed(5)}E` : "";
  $("#pFold").open = false; $("#pFold").hidden = !src.length && !note && !how && !more.length;
  p.hidden = false; document.body.classList.add("pOpen");
  p.classList.remove("pulse"); void p.offsetWidth; p.classList.add("pulse"); qChime(color);   // 層の色の線と光がひらき、短い音と振動
}
function qChime(color) {   // 触れたときの短い音（その場で組み立てる合成音）と振動
  try { navigator.vibrate?.([14, 40, 10]); } catch { }
  if (!soundOn) return; const B = bell(), ac = B.ac, h = parseInt((color || "#9bdcf0").slice(1), 16), f0 = 520 + ((h >> 16) % 7) * 60, t = ac.currentTime + .01;
  for (const [k, f] of [[0, f0], [.07, f0 * 1.5]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t + k); g.gain.linearRampToValueAtTime(.09, t + k + .015); g.gain.exponentialRampToValueAtTime(.0005, t + k + 1.1); o.connect(g); g.connect(B.out); o.start(t + k); o.stop(t + k + 1.2); }
}
function hidePanel() { if (KASA.cur) { KASA.herd?.release(KASA.cur); KASA.cur = null; } if ($("#panel").hidden) return; $("#panel").hidden = true; document.body.classList.remove("pOpen"); PANEL.cur = null; stopVoice(); TOUCH.stop?.(); }
$("#pClose").addEventListener("click", hidePanel);
function openObj(L) {
  if (NARR.L === L && !NARR.sp && voiceQ && L.kind !== "touch" && L.kind !== "sound") return;   // 10-29：語っている印にもう一度触れても、はじめから言いなおさない
  if (NARR.L === L && NARR.sp) { const sp = NARR.sp; NARR.L = null; NARR.sp = null; PANEL.cur = null; stopVoice(); SIGHT.from = L; return enterSight(sp); }   // 語りの最中にもう一度触れる＝その生きものの受けとり方へ
  PANEL.cur = L; const g = GL[L.layer], no = `${String(layerNo(L.layer)).padStart(2, "0")}　${g.name}`;
  if (L.kind === "sound") return openSound(L, no);
  if (L.kind === "touch") return openTouch(L, no);
  if (L.kind === "sho") return openSho(L, no);
  narrate(L);
}
/* 2026-10-28 午後 本人「オーバーレイで説明が出るのではなく、碧が解説するように。オーバーレイ中は移動できず操作感が悪い。下に小さくナレーションで文字を」
   → 印に触れても重ね窓を出さない。碧がその場で語り、画面の下に小さな字幕（出典は字幕の端に小さく）。語っているあいだも歩く・見回す・ほかの印に触れるがそのまま効く。
   語りの終わりに、答えでなく次の印への問いを置く（歩くと分かる）。表面的な話（舗装・割合・催しなど）は一言に縮める（データは消さず、出し方で）。大宮と同じ（共通の基準）。 */
/* 10-28 晩 本人「Qualia のレイヤーを画面左に配置するのではなく、世界自体にレイヤーとして重ね合わせて」→ 共通部品 kit/worldlayers.js（左の層の一覧は歩くときに出さない） */
/* 10-28 晩：碧の足もとは、地形の高さでなく、実際に描いている舗装・縁石・石段などの面に合わせる（川越の始める地点 4 で裾から下が舗装に埋まっていた）。
   地形の 1 m 上から下へ 1.6 m だけ光線を当て、いちばん上の面に立つ。0.5 m 四方ごとに覚えて、毎こまは当てない。 */
const _sr = new THREE.Raycaster(), _sd = new THREE.Vector3(0, -1, 0), _so = new THREE.Vector3(), SURF = { k: "", y: 0, list: null, t: 0 };
function surfaceY(x, z) {
  const g = groundY(x, z), k = Math.round(x * 2) + "," + Math.round(z * 2); if (k === SURF.k) return SURF.y;
  const now = performance.now();
  if (!SURF.list || now - SURF.t > 4000) { SURF.t = now; SURF.list = []; const skip = AOI.root || null;
    (function walk(o) { if (o === skip || o.visible === false) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !(o.material && (o.material.transparent || o.material.depthWrite === false))) SURF.list.push(o); for (const c of o.children) walk(c); })(world); }
  _so.set(x, g + 1, z); _sr.set(_so, _sd); _sr.far = 1.6;
  let y = g; for (const h of _sr.intersectObjects(SURF.list, false)) { if (h.point.y > g - .3 && h.point.y < g + .9) { y = Math.max(g, h.point.y); break; } }
  SURF.k = k; SURF.y = y; return y;
}
/* 10-29 本人の決定：依代（碧が姿を変えたもの）のしずくと石を置く（共通部品 kit/envAgents/yorishiro）。
   しずく＝水に関わる印のそば、石＝石に関わる印のそば。歩く道すじから見える所に 1 体ずつ、さりげなく。
   触れると碧の声で短く一言、その印の出典つきの一行につなぐ（大きな演出は出さない・擬人の断定はしない）。 */
const YO = { y: null, busy: false };
const YO_RE = { shizuku: /湧水|湧き水|湧き|神池|池の水|用水|清水|渋谷川|新河岸川|水が流れ|川の水/, ishi: /石畳|標石|石垣|石段|石碑|敷石|石の鳥居|道標/,
  ki: /欅|ケヤキ|巨木|大木|樹齢|神木/, tsuchi: /関東ローム|ローム層|赤土|黒土|土壌|腐葉土/, tori: /シジュウカラ|野鳥|カワセミ|メジロ|ヒヨドリ|鳥の声/, hitsuji: /芝生|広場|草地|原っぱ/,
  tanuki: /雑木林|林の中|森の中|社叢|夜行性/, suzume: /スズメ|雀|小鳥|ムクドリ/, mitsubachi: /ミツバチ|蜂|花粉|蜜|花が咲/ };   /* 11-02 本人「大宮にもミツバチいます。あとタヌキもいます。あと小鳥（すずめ）も」（本人の観察） */
/* 11-02 本人「碧以外の依代を Qualiaverse に自然な動作で導入してください。碧と仲良くしてください。」
   置く姿＝しずく・石・木・土・鳥・羊（話の印のそば）、碧のそばにいる姿＝狐（横を歩く）・蝶（肩の高さを回る）。
   碧が近づくと依代は碧へ向いて小さく弾み、碧はそちらへ目をやる。碧が話すと近くの依代は碧へ向き、問いの一行では小さく傾く。 */
const YO_NM = { shizuku: "しずく", ishi: "石", ki: "木", tsuchi: "土", tori: "鳥", hitsuji: "羊", kitsune: "狐", cho: "蝶", tanuki: "タヌキ", suzume: "スズメ", mitsubachi: "ミツバチ" }, YO_H = { tanuki: .4, suzume: .2, mitsubachi: .16, ki: .8, tsuchi: .42, tori: .36, hitsuji: .5, kitsune: .46, cho: .26 };
async function startYorishiro() {
  /* 2026-11-27 本人「omiyaなど依代は全て表示しないで」＝依代・かさねっこは読まない（碧は残す） */ return; 
  if (YO.y || YO.busy) return; YO.busy = true; QW.YO = YO;
  try {
    const Y = await import("../kit/envAgents/yorishiro/yorishiro.js?v=y15qv");
    YO.y = new Y.Yorishiro({ scene: world, camera, groundAt: (x, z) => surfaceY(x, z) });
    YO.y.setCompanion({ aoi: () => AOI.m && AOI.root?.visible ? { x: AOI.m.pos.x, y: AOI.m.pos.y, z: AOI.m.pos.z, yaw: AOI.m.yaw || 0 } : null, speaking: () => !!voiceQ, viewer: () => camera.position, ground: (x, z) => aoiFootY(x, z, true),
      onGreet: it => { if (!AOI.m || AOI.focus || voiceQ || !AOI.root?.visible) return; AOI.glance = it.root.position.clone().setY(it.root.position.y + .3); AOI.gT = 1.1 + Math.random() * .4; } });   // 依代が碧へ向いて弾んだら、碧もそちらへ目をやる
    /* 11-04 本人：碧のデザインを受けつぐ町の依代（変身の対象ではない）。大宮と同じ kit/machiyori.js。近づいて触れると碧が、その印の出典つきの一行を感じ方の入口として話す */
    { const TOWN = { shizuku: "しずくのそばで、水の音に耳をすませてみます。", ishi: "石のそばで、石の肌に触れてみます。", ki: "木のそばで、幹を見上げてみます。", tsuchi: "土のそばで、足もとを確かめてみます。" };
      const MY = YO.my = new (await import("../kit/machiyori.js?v=5")).MachiYori({ scene: world, camera, dom: renderer.domElement, groundAt: (x, z) => aoiFootY(x, z, true), active: () => QW.mode === "walk", aoi: () => AOI.m && AOI.root?.visible ? AOI.m.pos : null, onGreet: it => { if (!AOI.m || AOI.focus || voiceQ || !AOI.root?.visible) return; AOI.glance = it.root.position.clone().setY(it.root.position.y + .35); AOI.gT = 1.2 + Math.random() * .5; } });   // 11-05 依代が碧へ弾んだら、碧もそちらへ目をやる
      const used = new Set(), TX = L => (L.o.title || "") + " " + (L.o.lines || []).map(l => l.t || "").join(" "), ANC = [...C.starts.filter(s => /時の鐘|菓子屋|川越氷川|喜多院|札の辻/.test(s.name || "")), C.starts[0]].map(stAt);
      for (const kind of Object.keys(TOWN)) { let n = 0;
        for (const L of ANC.flatMap(A => LAYER.objs.filter(L => L.o && L.o.x != null).map(L => [L, Math.hypot(L.o.x - A.x, L.o.z - A.z)]).filter(e => e[1] < 300).sort((p, q) => p[1] - q[1]).slice(0, 60).map(e => e[0]))) { if (n >= 3) break; if (used.has(L) || !YO_RE[kind].test(TX(L))) continue; const ln = (L.o.lines || []).find(l => l.t); if (!ln) continue;
          let ok = null; for (let k = 0; k < 8 && !ok; k++) { const a = k * .785, x = L.o.x + Math.cos(a) * 1.3, z = L.o.z + Math.sin(a) * 1.3; if (!solidAt(x, z, .3)) ok = [x, z]; } if (!ok) continue;
          used.add(L); n++; const pre = TOWN[kind];
          MY.add(kind, { x: ok[0], z: ok[1], yaw: Math.random() * 6.28, onTouch: () => { speakLines([{ t: pre, tc: pre }, ln], L, { narr: true }); } }); } }
      /* 11-05 本人：調べた候補の場所に町の依代を置く（出典＝資料/町の依代の候補_2026-11-05.md）。木・石・土はその場で揺れるだけ。話すのは碧（下に小さく字幕） */
      for (const P of [{"k": "ki", "ll": [35.9175, 139.485], "t": "市の指定記念物のイチョウ。二本が指定されている。", "s": "川越市「記念物」一覧（出世稲荷神社のイチョウ）"}, {"k": "tsuchi", "ll": [35.9251, 139.4831], "t": "台地はここで下がる。東へ 1 キロで、地面は約 8 メートル低い。", "s": "国土地理院の標高（5 m 格子）から計算"}, {"k": "tsuchi", "ll": [35.9237, 139.483], "pre": "蔵のそばで、黒い壁の肌を見てみます。", "t": "いまの町並みの蔵造りの町家の多くは、明治 26 年の大火のあとに建てられた。壁は黒漆喰の塗り。", "s": "文化庁「保存地区の概要 川越市川越」"}, {"k": "ishi", "ll": [35.91823, 139.48983], "pre": "石のそばで、奥の羅漢の方を見てみます。", "t": "この奥に、喜多院の五百羅漢。北田島の志誠が造り始め、文政 6 年（1823）に開眼供養が行われた。羅漢像は 530 体以上。", "s": "広報川越 1183 号（平成 20 年 9 月 25 日）p.32「喜多院の五百羅漢」"}]) { try { const [bx, bz] = [(P.ll[1] - G.origin[1]) * G.kx, -(P.ll[0] - G.origin[0]) * G.ky]; if (!isFinite(bx + bz)) continue; let ok = null;
        for (let k = 0; k < 40 && !ok; k++) { const a = k * .785, r = [1.4, 3, 5, 8, 12][k >> 3], x = bx + Math.cos(a) * r, z = bz + Math.sin(a) * r; if (!solidAt(x, z, .3)) ok = [x, z]; }   // 11-05：建物の中しかないときは少し外へ（1.4→12 m）
        if (!ok) continue; const pre = P.pre || TOWN[P.k], ln = { t: P.t, tc: P.t, src: P.s }; MY.add(P.k, { x: ok[0], z: ok[1], yaw: Math.atan2(bx - ok[0], bz - ok[1]) + Math.PI, scale: 1.5, onTouch: () => speakLines([{ t: pre, tc: pre, src: P.s }, ln], null, { narr: true }) }); /* 11-05 採点：誘いの一言の下にも、その一行の出典を（前の話の出典が残らないように） */ } catch (e) { console.warn("machiyori", e); } } }
    QW.yoShow = async kind => {   // 変身の輪から呼ぶ：選んだ一体だけを碧の横へ（木・石・土は動かず、その場に置く）
      YO.y.dispose(); if (!kind || !AOI.m) return; const P = AOI.m.pos, still = /^(ki|ishi|tsuchi|shizuku)$/.test(kind), fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw);   // 碧の左・少し奥（画面の下の GUI と重ならない）
      const sd = (() => { const v = new THREE.Vector3(), sx = g => { v.set(P.x + fz * .95 * g + fx * 1.8, P.y + .3, P.z - fx * .95 * g + fz * 1.8).project(camera); return Math.abs(v.x); }; return sx(1) <= .8 || sx(-1) > sx(1) ? 1 : -1; })();   /* 11-03 375 でタヌキが画面の端で切れた：左が画面の外へはみ出すときは碧の右（画面の内側）へ */
      let yx = P.x + fz * .95 * sd + fx * 1.8, yz = P.z - fx * .95 * sd + fz * 1.8; if (solidAt(yx, yz, .3)) { const ox = P.x - fz * .95 * sd + fx * 1.8, oz = P.z + fx * .95 * sd + fz * 1.8; if (!solidAt(ox, oz, .3)) { yx = ox; yz = oz; } else { yx = (P.x + CAM.pos.x) / 2; yz = (P.z + CAM.pos.z) / 2; } }   /* 11-03 依代を壁の中に出さない */
      await YO.y.add(kind, { x: yx, z: yz, height: YO_H[kind] || 0, follow: false, onTouch: () => { if (QW.onYoTouch?.(kind)) return; const a1 = `${YO_NM[kind] || ""}の姿の碧です。`; speakLines([{ t: a1, tc: a1 }], null, { narr: true }); } }); };
  } catch (e) { console.warn("yorishiro", e); }
}
const FOOTIX = new Map();   // 面ごとの 4 m 升目の索引（一度だけ・一度に一つずつ作る）
function footHit(m, x, z, y0, y1) {
  let ix = FOOTIX.get(m);
  if (!ix) { FOOTIX.skip = true; if (FOOTIX.building || performance.now() - (FOOTIX.t || 0) < 150) return null; FOOTIX.building = true; FOOTIX.t = performance.now();   /* 11-05 索引づくりは 0.15 秒に一つまで（一こまに重ねない） */ try { ix = footIndex(m); } finally { FOOTIX.building = false; } FOOTIX.set(m, ix); return null; }
  const L = ix.c.get(Math.floor(x / 4) * 100003 + Math.floor(z / 4)); if (!L) return null; const P = ix.p; let best = null;
  for (const t of L) { const i = t * 9, ax = P[i], az = P[i + 2], bx = P[i + 3], bz = P[i + 5], cx = P[i + 6], cz = P[i + 8];
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
    const yy = u * P[i + 1] + v * P[i + 4] + w * P[i + 7]; if (yy > y0 && yy < y1 && (best == null || yy > best)) best = yy; }
  return best;
}
function footIndex(m) {   // 11-05 軽さ：配列を直に読み、行列が単位のときは掛けない（歩きだしの数百 ms の 1 こまをなくす。中身は同じ）
  const g = m.geometry, pos = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length / 3 : pos.count / 3, P = new Float32Array(n * 9), c = new Map(); m.updateWorldMatrix(true, false);
  const e = m.matrixWorld.elements, id = m.matrixWorld.equals(_I4), A = pos.isInterleavedBufferAttribute || pos.normalized ? null : pos.array, v = new THREE.Vector3();
  for (let t = 0; t < n; t++) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const o = t * 9;
    for (let k = 0; k < 3; k++) { const vi = ix ? ix[t * 3 + k] : t * 3 + k; let x, y, z;
      if (A) { x = A[vi * 3]; y = A[vi * 3 + 1]; z = A[vi * 3 + 2]; if (!id) { const X = x, Y = y, Z = z, w = 1 / (e[3] * X + e[7] * Y + e[11] * Z + e[15]); x = (e[0] * X + e[4] * Y + e[8] * Z + e[12]) * w; y = (e[1] * X + e[5] * Y + e[9] * Z + e[13]) * w; z = (e[2] * X + e[6] * Y + e[10] * Z + e[14]) * w; } }
      else { v.fromBufferAttribute(pos, vi).applyMatrix4(m.matrixWorld); x = v.x; y = v.y; z = v.z; }
      P[o + k * 3] = x; P[o + k * 3 + 1] = y; P[o + k * 3 + 2] = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    if (x1 - x0 > 60 || z1 - z0 > 60) continue;   // 立った壁・大きすぎる面は足もとにしない
    for (let cx = Math.floor(x0 / 4); cx <= Math.floor(x1 / 4); cx++) for (let cz = Math.floor(z0 / 4); cz <= Math.floor(z1 / 4); cz++) { const k = cx * 100003 + cz; let L = c.get(k); if (!L) c.set(k, L = []); L.push(t); } }
  return { p: P, c };
}
const _I4 = new THREE.Matrix4();
function aoiFootY(x, z) {   /* 12-11 足もと＝描いている面の高さ。0.25 m 四方で覚え、足ごとにその場で引く（前は 1 m 四方・0.3 秒に一度で、左右の足に同じ差を使い、縁石や段で足が 6〜25 cm 沈む・浮くことがあった）。面は 4 m の升目の索引で引くので軽い */
  const g = groundY(x, z), k = Math.round(x * 4) * 1000003 + Math.round(z * 4), c = FOOT.m.get(k); if (c !== undefined) return g + c;
  const now = performance.now();
  if (!FOOT.list || now - FOOT.t > 5000) { FOOT.t = now; const n0 = FOOT.list ? FOOT.list.length : -1; FOOT.list = []; const skip = AOI.root || null, bb = new THREE.Box3();
    (function walk(o) { if (o === skip || o.visible === false) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !(o.material && (o.material.transparent || o.material.depthWrite === false))) { const ge = o.geometry; if (!ge.boundingBox) ge.computeBoundingBox(); bb.copy(ge.boundingBox).applyMatrix4(o.matrixWorld); FOOT.list.push({ o, x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z, y1: bb.max.y }); } for (const ch of o.children) walk(ch); })(world); if (FOOT.list.length !== n0) FOOT.m.clear(); }
  FOOTIX.skip = false; let y = g, n = 0;
  for (const e of FOOT.list) { if (x < e.x0 || x > e.x1 || z < e.z0 || z > e.z1 || e.y1 < g - .3) continue; const m = e.o; if (m === QW.terrain || m.name === "terrain" || m.name === "digiGround") continue; const h = footHit(m, x, z, g - .3, g + .45); if (h != null) y = Math.max(y, h); }   /* 上に乗る面は 45 cm まで（車止めや植え込みの上に乗らない） */
  const off = y - g; if (FOOTIX.skip) { const p = FOOT.m1.get(Math.round(x) + "," + Math.round(z)); return g + Math.max(off, p ?? 0); }   // 索引がまだの面があるあいだは覚えない
  if (FOOT.m.size > 12000) { FOOT.m.clear(); FOOT.m1.clear(); } FOOT.m.set(k, off); FOOT.m1.set(Math.round(x) + "," + Math.round(z), off); return y;
}
const FOOT = { m1: new Map(), m: new Map(), list: null, t: 0, last: 0, off: 0 }, _fr = new THREE.Raycaster(), _fd = new THREE.Vector3(0, -1, 0), _fo = new THREE.Vector3();
let WL = null;
function startWL() { if (WL) return; for (const L of LAYER.objs) L.qSight = !!sightFor(L);   /* 生きものの受けとり方へ入れる印の目印 */ QW.CAM = CAM;   /* 自動の通しのテストプレーで向きを変えるため */ WL = makeWorldLayers(THREE, world, { marks: () => LAYER.objs.filter(L => L.root?.visible && L.kind !== "sound"), pitch: () => CAM.pitch, narrate: (L, k, from) => narrate(L, k, from), color: L => GL[L.layer]?.color || "#bfe3ee", busy: () => !$("#panel").hidden, speaking: () => !!voiceQ, skip: M => THIN.test((M.o.title || "") + (M.o.lines || []).map(l => l.t || "").join("")),   /* 10-29：語りが途中で切りかわると PANEL.cur が残り、問い・ミクロ⇄マクロが止まっていた */ quietFor: () => { const cp = camera.position; let nd = 1e9; for (const M of LAYER.objs) { if (!M.root?.visible || M.qHide) continue; const d = Math.hypot(M.o.x - cp.x, M.o.z - cp.z); if (d > 6 && d < nd) nd = d; } const v = WALK.moving ? (WALK.speed || 1.3) : 1.3; return Math.max(8, Math.min(16, nd / v * .45)); },   /* 近くに印があれば早めに、遠ければゆっくり問う */ ask: () => { if (!WL_HINT.done) { const h = "足もとを見下ろすと小さなものの話を、見上げると土地の大きな形の話をします。"; speakLines([{ t: h, tc: h, hint: true }], null); return; } const q = nextMarkAsk(null) || nextMarkAsk(null, true); if (q) speakLines([{ t: q, tc: q }], null); },   /* 視野の外の印も含めて探す */   /* 10-28 晩：見下ろす／見上げるの知らせは、最初の静かな間に */ active: () => QW.mode === "walk", ground: (x, z) => groundY(x, z) }); }
const WL_HINT = { n: 0, done: (() => { try { return sessionStorage.getItem("wl_hint") === "1"; } catch { return false; } })() };
const NARR = { L: null, heard: new Set() };
// 10-30 本人（確定）：空間に漂う Qualia の層。層は 6 つ＝Qualia/x（umwelt・beyond・memory・link・soil・scale）・sound（リズムを含む）・touch・sight・taste・smell。印の出典つきの題と本文の語で振り分ける（作り話は足さない）
const XSUB = { umwelt: "umwelt", beyond: "beyond", memory: "memory", link: "link", soil: "soil", scale: "scale" };
function QAK(L) { const o = L.o; if (!o) return null; const t = top5(L.layer || o.layer || ""), tx = (o.title || "") + " " + (o.lines || []).map(l => l.t || "").join(" "), T = o.title || "";
  if (L.kind === "sound" || t === "sound") return "sound"; if (L.kind === "touch" || t === "touch") return "touch"; if (L.kind === "sho" || t === "sight") return "sight";
  if (/匂い|におい|香り|香る/.test(tx)) return "smell"; if (/団子|菓子|酒|料理|名物|茶屋|米を|醤油|食べ|芋/.test(tx)) return "taste";
  if (/土壌|地中|根が|根は|菌|ミミズ|土の中|腐葉土/.test(tx)) return "x.soil";
  for (const q of [T, tx]) { if (/鳥(?!居)|鳴き|鳴く|さえず|水音|せせらぎ|風の音|足音|鐘の音|太鼓|響き/.test(q)) return "sound"; if (/石畳|砂利|玉砂利|樹皮|舗装|苔|木肌|石の|石を|御影|手ざわり|漆喰|瓦|土壁/.test(q)) return "touch"; if (/色|光|影|朱|紅葉|黄葉|夕日|木漏れ|緑|白い|赤い|黒い/.test(q)) return "sight"; }
  if (/水路|流れ|街道|運ば|行き来|つなが|舟運/.test(tx)) return "x.link";
  return t === "culture" || t === "nature" ? "x.memory" : "x.memory"; }
const QAC = { "x.umwelt": "#7f8cff", "x.beyond": "#a07cff", "x.memory": "#b98be8", "x.link": "#8fb0ff", "x.soil": "#9184c4", "x.scale": "#b0a2ff", sound: COLOR5.sound, touch: COLOR5.touch, sight: COLOR5.sight, taste: "#e3a76c", smell: "#b7d58a" };
const QJA = { "x.umwelt": "ほかの生き物の受けとり方", "x.beyond": "人に届かない感覚", "x.memory": "この場所の記憶", "x.link": "つながり", "x.soil": "足もとの下", "x.scale": "大きさのちがい", sound: "音", touch: "触れる", sight: "見る", taste: "味", smell: "におい" };   /* 11-10 第9周：内部の層の名前（Qualia/x ── memory）は一般の人に見せない */
function QAN(k) { return QJA[k] || k; }
function capTagSet(tag, k, s0) { tag.textContent = "● " + QAN(k); tag.title = s0 ? "出典：" + s0 : ""; if (s0) { const b = document.createElement("span"); b.className = "capSrc"; b.textContent = "　＋ 出典"; b.onclick = e => { e.stopPropagation(); b.textContent = b.textContent.startsWith("　＋") ? "　出典：" + s0 : "　＋ 出典"; }; tag.appendChild(b); } }   /* 11-10 第9周：出典は ＋ を押して開く（字幕と重ねない） */

let QA = null, QAP = null;
function startQA() { if (QA || QAP) return; QAP = import("./qaurora.js?v=b16hs6").then(({ makeQAurora, sunTimes }) => { QW.sunTimes = sunTimes; QA = QW.QA = makeQAurora(THREE, world, { camera, mobile: MOBILE, marks: () => LAYER.objs.filter(L => L.root?.visible !== false && L.show > .3 && !L.qHide), kind: QAK, color: k => QAC[k], ground: (x, z) => groundY(x, z), say: t => toast(t), hidden: () => true }); }).catch(e => console.warn("qaurora", e));
  setTimeout(() => { try { if (sessionStorage.getItem("q.h.qa")) return; sessionStorage.setItem("q.h.qa", "1"); } catch { } }, 9000);   /* 10-30 パネル：誘いの一言は qaurora.js の一つだけにする（二つ重ねない） */ }
const THIN = /舗装|アスファルト|割合|本数|樹種の内訳|観察会|見る会|催し|イベント|募集|駐車|約\s*[0-9０-９]+\s*割|[0-9０-９]+\s*本、|[0-9０-９]+\s*種の|樹種|調査では/;   // 10-28 晩：数や割合の豆知識は一言に
let ASKN = -1;
function nextMarkAsk(L, wide) {
  const cp = camera.position, fw = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); let best = null, bd = 1e9;
  for (const M of LAYER.objs) { if (M === L || (!wide && M.qHide) || !M.root?.visible) continue; const dx = M.o.x - cp.x, dz = M.o.z - cp.z, d = Math.hypot(dx, dz); if (!(d >= 12 && d <= (wide ? 220 : 120))) continue; const fr = (dx * fw.x + dz * fw.z) / d, sc = d - fr * 25; if (sc < bd) { bd = sc; best = { d, dx, dz, fr }; } }
  if (!best) return null; const side = best.dx * -fw.z + best.dz * fw.x;
  const dir = best.fr > .7 ? "この先" : best.fr < -.5 ? "うしろ" : side > 0 ? "右手" : "左手";
  const m = Math.round(best.d / 5) * 5, Q = [`${dir}、${m} m ほどの所には、何が重なっているでしょう。`, `${dir} ${m} m ほど。そこでは、何が見えてくるでしょう。`, `${dir}の、${m} m ほど先。足を止めてみたくなる所があります。`, `${dir}、${m} m ほど。そこに、何が残っているでしょう。`];
  ASKN = (ASKN + 1) % Q.length; return Q[ASKN];   // 10-28 晩：同じ言い方が続かないように（答えは言わない）
}
/* 10-28 午後 本人承認「歩きながら時間が重なる」：昔の姿を語るあいだ（年号・時代の語がある記録だけ）、景色の色をゆっくり古い写真の色へ寄せ、語り終えると戻す。形は足さない（典拠のない昔の形を作らない） */
const PAST_RE = /江戸|明治|大正|昭和|享保|元禄|宝暦|寛永|天保|慶長|中世|縄文|弥生|古墳|[0-9０-９]+\s*年(前|ごろ|に)|かつて|昔は|むかし/;
function pastTint(lines) { const on = lines.some(l => PAST_RE.test(l.t || "")); queueMicrotask(() => document.body.classList.toggle("pastOn", on)); }   // 語りを始める処理（stopVoice が色を戻す）のあとで付ける
/* 10-28 晩：触覚の印は、歩いたまま触れる小さな板を画面の左下に出す（重ね窓にしない・ほかの操作をふさがない）。触れた所から 8 m 離れるか、ほかの印に触れると消える */
const TFL = { el: null, L: null, iv: 0 };
function floatPad(pad, L) {
  clearInterval(TFL.iv); if (!pad) return; let box = document.getElementById("tfloat"); if (!box) { box = document.createElement("div"); box.id = "tfloat"; document.body.appendChild(box); for (const ev of ["pointerdown", "pointermove", "pointerup", "mousedown", "mousemove", "touchstart", "touchmove", "click", "wheel"]) box.addEventListener(ev, e => e.stopPropagation()); }   // なでても景色が回らない・歩き出さない
  box.innerHTML = ""; pad.style.height = "100%"; pad.style.margin = "0"; box.appendChild(pad); box.hidden = false; TFL.el = box; TFL.L = L;
  const o0 = L?.o, lim = o0 ? Math.max(18, Math.hypot(o0.x - camera.position.x, o0.z - camera.position.z) + 8) : 18;   // 触れた所から 8 m 以上離れたら消す（遠くの印に触れてもすぐ消えない）
  TFL.iv = setInterval(() => { const o = TFL.L?.o; if (!o || QW.mode !== "walk" || Math.hypot(o.x - camera.position.x, o.z - camera.position.z) > lim) clearFloatPad(); }, 500);
}
function clearFloatPad() { clearInterval(TFL.iv); if (TFL.el) { TFL.el.hidden = true; TFL.el.innerHTML = ""; } TFL.L = null; try { TOUCH?.stop?.(); } catch { } }
/* 10-28 晩 本人承認①：自然の印では、出典のある生きもの（content.json の sight＝イソヒヨドリ・ハクセキレイ）の受けとり方へ誘う。高い所・屋根・空の話はイソヒヨドリ、地面・道の話はハクセキレイ */
function sightFor(L) {   // 10-29：出典の中身がその生きものの受けとり方に関わる印だけ（名前が出てくる・鳥の記録の印）。地面や高さの話からは誘わない
  const S = (C && C.sight) || []; if (!S.length) return null; const t = (L.o.title || "") + (L.o.lines || []).map(l => l.t).join("");
  for (const sp of S) if (t.includes(sp.name)) return sp;
  return null; }
function narrate(L, how, from) { if (TFL.L && TFL.L !== L) clearFloatPad();
  const o = L.o; if (!$("#panel").hidden) { $("#panel").hidden = true; document.body.classList.remove("pOpen"); TOUCH.stop?.(); } PANEL.cur = L; NARR.L = L;
  let lines = (o.lines || []).filter(l => l && l.t); const thin = THIN.test(o.title + " " + lines.map(l => l.t).join(""));
  const again = NARR.heard.has(o.id); NARR.heard.add(o.id);
  lines = thin || again ? lines.slice(0, 1) : lines.slice(0, 3); if (!lines.length) lines = [{ t: o.title }];   // 一度聞いた印は一言だけ
  lines = lines.map(l => ({ ...l }));
  const s0 = (o.src || [])[0], s0t = s0 ? (typeof s0 === "string" ? s0 : (s0.t || "")).trim() : ""; if (s0t) for (const l of lines) l.src = s0t; { const G0 = GL[L.layer]; if (G0) for (const l of lines) { l.lay = G0.name; l.lc = G0.color; } }   // 10-28 晩：字幕の端に層の名と色（左の一覧をなくしたので、どの層の話かをここで示す）   /* 10-28 晩：出典はどの行にも（data の出典の欄から） */
  const sp = sightFor(L); NARR.sp = sp;
  startWL(); const rel = how === "cont" ? null : WL?.related(L); WL?.focus(L); WL?.follow(L, rel?.M || null);   // 線の先へ歩くと、続きを語る
  if (how === "micro" || how === "micro-far") { const t0 = how === "micro" ? "足もとの、小さなものの話です。" : "少し先の、小さなものの話です。"; lines.unshift({ t: t0, tc: t0 }); } else if (how === "cont" && from) { const t0 = `さっきの「${from.o.title}」と、同じ資料に書かれた話です。`; lines.unshift({ t: t0, tc: t0 }); } else if (how === "macro") lines.unshift({ t: "見上げた先の、土地の大きな形の話です。", tc: "見上げた先の、土地の大きな形の話です。" });
  let tail = sp ? `${sp.name}は、ここをどう受けとっているでしょう。もう一度触れると、その受けとり方へ。` : rel ? `この話は、${Math.round(rel.d / 5) * 5} m ほど先の「${rel.M.o.title}」と、同じ資料でつながっています。景色の中の細い線が、その道すじです。` : nextMarkAsk(L);

  if (tail) lines.push({ t: tail, tc: tail });
  if (!WL_HINT.done && ++WL_HINT.n === 1) { const h = "足もとを見下ろすと小さなものの話を、見上げると土地の大きな形の話をします。"; lines.push({ t: h, tc: h, hint: true }); }   /* 静かな間を待たず、最初の語りの終わりに知らせる（静かな間が来れば、そこで） */
  pastTint(lines);
  speakLines(lines, L, { narr: true, done: () => { WL?.focus(null); if (NARR.L === L) { NARR.L = null; if (PANEL.cur === L && $("#panel").hidden) PANEL.cur = null; } } });
}

/* 11-02 本人「鳥（シジュウカラ）に触れたとき、碧が一次出典つきで一言」：声は VOICEVOX:冥鳴ひまり で前もって作った 2 行（かなは全行確かめた）。擬人の断定はしない。 */
const BIRD_SRC = "Suzuki, Wheatcroft & Griesser (2016) Nature Communications 7:10986";
const BIRD_LINES = [{ t: "いま目の前を横切ったのは、シジュウカラです。", f: "web/voice/9618e77411e5.m4a", dur: 2.93, id: "9618e77411e5" },
  { t: "シジュウカラは、二つの鳴き声を決まった順につなげて使います。順を入れかえると、聞いた仲間の反応が弱まることが、野外の実験で確かめられています。", f: "web/voice/bc242fd4536f.m4a", dur: 10.71, id: "bc242fd4536f", src: BIRD_SRC }];
function preShaders() { try { const hid = []; scene.traverse(o => { if (!o.visible && !o.isLight) { hid.push(o); o.visible = true; } }); const p = renderer.compileAsync ? renderer.compileAsync(scene, camera) : (renderer.compile(scene, camera), null); for (const o of hid) o.visible = false; p?.catch?.(() => { }); } catch (e) { console.warn("pre", e); } }
let BIRD_T = -1e9;
function touchBird() { const n = performance.now(); if (n - BIRD_T < 20000 && voiceQ) return; BIRD_T = n; NARR.L = null; speakLines(BIRD_LINES.map(l => ({ ...l, tc: l.t, lay: "sound" })), null, { narr: true }); }
/* ---------- 声（碧） ---------- */
const audio = $("#voice"); let soundOn = true, voiceQ = null, LIP = {};
let VOICE_END = 0;
function stopVoice() { CAPQ.q.length = 0; clearTimeout(CAPQ.t); CAPQ.t = 0; if (voiceQ) VOICE_END = performance.now(); document.body.classList.remove("pastOn"); voiceQ = null; try { audio.pause(); } catch { } AOI.m?.stopSpeaking(); document.querySelectorAll("#pBody .line.now").forEach(e => e.classList.remove("now")); hideCaption(); }
function speakLines(lines, L, opt = {}) {
  stopVoice(); voiceQ = { q: lines, i: 0, L, talk: opt.talk || null, done: opt.done || null, narr: !!opt.narr };
  if (L && AOI.m) { const p = L.glyph.getWorldPosition(new THREE.Vector3()); AOI.m.lookAt(p); AOI.focus = p; }
  playNext();
}
function playNext() {
  const v = voiceQ; if (!v) return; const l = v.q[v.i];
  if (l && l.hint && WL_HINT.done) { v.i++; return playNext(); }   // 10-29：知らせがすでに出ていたら、並んでいたもう一つは飛ばす
  if (l && l.hint) { WL_HINT.done = true; try { sessionStorage.setItem("wl_hint", "1"); } catch { } }   // 知らせは、実際に出たときにだけ済みにする（触れて切りかわったら、次の静かな間に一言）
  if (!l) { VOICE_END = performance.now(); voiceQ = null; AOI.focus = null; hideCaption(1200); v.done?.(); return; }
  document.querySelectorAll("#pBody .line").forEach(e => e.classList.toggle("now", +e.dataset.i === v.i && !!v.L));
  if (!v.L || v.narr || $("#panel").hidden) CAP_LAY = l.lay ? { n: l.lay, c: l.lc } : null; caption(MOBILE ? l.t : (l.tc || l.t), v.talk, l.src, (soundOn && l.f ? (l.dur || l.t.length * .15) : Math.max(3.2, l.t.length * .16 + 1.2)));
  const next = gap => setTimeout(() => { if (voiceQ === v) { v.i++; playNext(); } }, gap);
  if (!soundOn || !l.f) { next(Math.max(3200, l.t.length * 160 + 1200))   /* 10-28 晩：読める長さ */; return; }
  audio.src = l.f; audio.currentTime = 0;
  if (AOI.m && v.i === 0) AOI.m.express?.("warm", .5, Math.min(6, (l.dur || 3) + 1));
  audio.play().then(() => { AOI.m?.speak({ timeline: LIP[l.id] || null, text: l.t, dur: l.dur, clock: () => audio.currentTime, gesture: l.id && l.id === C.intro?.id ? [{ t: 3.4, type: "metaphoric", shape: "contrast", hold: 1.6 }, { t: 6.7, type: "metaphoric", shape: "present", hold: 1.2 }] : null   /* 11-20 本人「説明しているそぶり」：はじめの名乗りは、見る人へ正面を向き、「この場所の…」で両手をひらいて話す（共通部品 AoiMotion の身ぶり） */ }); }).catch(() => next(1500));
  audio.onended = () => { if (voiceQ !== v) return; AOI.m?.stopSpeaking(); next(420); };
  { const i0 = v.i; setTimeout(() => { if (voiceQ === v && v.i === i0 && !audio.ended && (audio.paused || audio.currentTime < .05)) { AOI.m?.stopSpeaking(); v.i++; playNext(); } }, ((l.dur || 3) + 4) * 1000); }   // 10-29：声の読み込みが止まっても、語りが黙ったまま止まらない
}
let capT = 0;
let capChunkT = 0;
function capSplitLong(L, max) {   /* 11-22：スマホの 1 行に収まらない句は、助詞の後ろで二つに分ける（語の途中で切らない） */
  const out = []; for (let x of L) { while (x.length > max) { let k = 0; for (let i = 3; i < Math.min(x.length - 2, max); i++) if (x.length - i - 1 >= 4 && (/[をにがはでとへも]/.test(x[i]) || /ような$|ように$|ている$|ました$/.test(x.slice(0, i + 1))) && !/[ぁぃぅぇぉっゃゅょ、。！？」』）\s]/.test(x[i + 1] || "")) k = i + 1; if (!k) k = max; out.push(x.slice(0, k)); x = x.slice(k); } out.push(x); } return out; }
function capChunks(t) {   // 10-28 午後：字幕は 1〜2 行。長い文は句点・読点で区切って順に出す
  const max = innerWidth < 640 ? 40 : 48;   /* 2026-11-22 2 行に入る文は字幕 1 枚に */   /* 11-22：15 字に分けると一句が 1 秒ほどで次の語りに消された→ 20 字のまま、字を少し小さくして 1 行に収める */   /* 11-10 第4周：PC も一行ずつ */   /* 11-10 第3周：375 は字幕を下の一行ずつ（名乗りの全文を中央に出さない） */ t = String(t).trim(); if (t.length <= max) return [t];
  const parts = t.split(/(?<=[。！？])/); const out = []; let cur = "";
  for (const p of parts) { if ((cur + p).length > max && cur) { out.push(cur); cur = ""; } if (p.length > max) { for (const q of p.split(/(?<=、)/)) { if ((cur + q).length > max && cur) { out.push(cur); cur = ""; } cur += q; } } else cur += p; }
  if (cur) out.push(cur); const o2 = []; for (const x of out.map(x => x.trim()).filter(Boolean)) { if (o2.length && (o2[o2.length - 1].length < 14 || x.length < 8) && (o2[o2.length - 1] + x).length <= max * (innerWidth < 640 ? 1 : 1.35)) o2[o2.length - 1] += x; else o2.push(x); }   // 改行だけの区切りを出さない・短すぎる切れ端は隣とつなぐ
  return (innerWidth < 640 ? capSplitLong(o2, max) : o2).map(x => x.replace(/(\S)(?=[、。，．！？」』）])/g, "$1"));   // 11-05 採点 P2：375 で「、」が行の頭に来た（折り返しの前に語をつなぐ印を入れる）
}
let CAP_LAY = null;
function capLines(s) {   // 11-05 採点 P2：375 で「立ち、」だけの行や語の途中の折り返し→実際の字の幅を測り、読点・句点、なければ助詞の後ろで、一行に収まる長さずつ行を組む
  const e = $("#capText"), c = e.parentElement, cs = getComputedStyle(e), r = c?.getBoundingClientRect(); const ccs = c ? getComputedStyle(c) : null, L = parseFloat(ccs?.left), R = parseFloat(ccs?.right); const w = Math.max(120, (isFinite(L) && isFinite(R) ? innerWidth - L - R : r && r.width > 40 ? r.width : innerWidth * .6) * .9 - 6);   // 字の幅の測りの誤差の分だけ余白
  const X = capLines.x || (capLines.x = document.createElement("canvas").getContext("2d")); X.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const ls = parseFloat(cs.letterSpacing) || 0, W = q => X.measureText(q).width + ls * q.length;
  const cut = q => { const out = []; while (W(q) > w) { let k = 0, k2 = 0; for (let i = 1; i < q.length; i++) { if (W(q.slice(0, i + 1)) > w) break; if (/[をにがはでとへもやの]/.test(q[i]) && !/[ぁぃぅぇぉっゃゅょ、。！？」』）]/.test(q[i + 1] || "、")) { k = i + 1; if (q.length - k >= 4) k2 = k; } } k = k2 || k; if (!k) { k = 1; while (k < q.length && W(q.slice(0, k + 1)) <= w) k++; } out.push(q.slice(0, k)); q = q.slice(k); } out.push(q); return out; };
  const out = []; for (const para of String(s).split("\n")) { let cur = ""; for (const seg0 of para.split(/(?<=[、。！？」』]|[^\d０-９]）)/)) { if (!seg0) continue; for (const seg of cut(seg0)) { if (cur && W(cur + seg) > w) { out.push(cur); cur = ""; } cur += seg; } } if (cur) out.push(cur); }
  for (let i = 1; i < out.length; i++) { const m = /((?:明治|大正|昭和|平成|令和|西暦)?[\d０-９]+)$/.exec(out[i - 1]); if (m && /^[年月日（]/.test(out[i]) && m[1].length < out[i - 1].length) { out[i - 1] = out[i - 1].slice(0, -m[1].length); out[i] = m[1] + out[i]; } }   // 11-10 夜：年号の途中（昭和2／年）で折り返さない
  for (let i = out.length - 1; i > 0; i--) if (out[i].length <= 2 && W(out[i - 1] + out[i]) <= w * 1.08) { out[i - 1] += out[i]; out.splice(i, 1); }   // 一、二字だけの行は前の行へ
  return out.join("\n"); }
function capSet(s) { const e = $("#capText"); s = String(s).replace(/((?:明治|大正|昭和|平成|令和)?[\d０-９]+年(?:（[\d０-９]+）)?)/g, "$1"); if (innerWidth < 640) { s = String(s).replace(/\s*\n\s*/g, ""); e.style.whiteSpace = "nowrap"; }   /* 11-22：スマホは 1 行なので改行を入れない（改行が空白に見えていた） */ else e.style.whiteSpace = ""; e.textContent = ""; for (const p of String(s).split(/((?:明治|大正|昭和|平成|令和)?[\d０-９]+年(?:（[\d０-９]+）)?[、。]?|[^\n、。！？]{2}[、。！？」』）]+)/)) { if (!p) continue; if (/[、。！？」』）]$/.test(p) || /[\d０-９]年/.test(p)) { const sp = document.createElement("span"); sp.className = "ph"; sp.style.whiteSpace = "nowrap"; sp.textContent = p; e.append(sp); } else e.append(p); } }   // 11-05 採点 P2：375 で「、」が行の頭に来た→句読点を前の二字と離さない
/* 11-22：句ごとに読める時間を保証する（1 字 0.15 秒・短くても 2 秒）。次の語りは、前の句を出し切ってから順に出す */
const CAPQ = { u: 0, q: [], t: 0 };
for (const k of ["pointerdown", "keydown"]) addEventListener(k, () => { CAPQ.tap = performance.now(); CAPQ.u = 0; CAPQ.q.length = 0; clearTimeout(CAPQ.t); CAPQ.t = 0; }, true);   /* 押した直後（1.5 秒）の語りは待たせずにすぐ出す（押したことへの答えを遅らせない） */
function capHold(t, dur = 0) { const ch = capChunks(t), tot = ch.reduce((a, x) => a + x.length, 0) || 1; return ch.reduce((a, x) => a + Math.max(2200, x.length * 160, (dur || tot * .2) * 1000 * x.length / tot), 0); }   /* 各句の表示の長さは captionNow の句の送りと同じ式 */
function caption(...a) { const now = performance.now(); if (now - (CAPQ.tap || -1e9) > 1500 && (now < CAPQ.u || CAPQ.q.length)) { CAPQ.q.push(a); if (!CAPQ.t) CAPQ.t = setTimeout(capNext, Math.max(0, CAPQ.u - now)); return; } CAPQ.u = now + capHold(a[0], a[3]); captionNow(...a); }
function capNext() { CAPQ.t = 0; const a = CAPQ.q.shift(); if (!a) return; CAPQ.u = performance.now() + capHold(a[0], a[3]); captionNow(...a); if (CAPQ.q.length) CAPQ.t = setTimeout(capNext, CAPQ.u - performance.now()); }
function captionNow(t, talk, src, dur = 0) { const c = $("#caption"); clearTimeout(capChunkT); const ch = capChunks(t); capSet(ch[0]); const tag = $("#capTag");
  if (ch.length > 1) { const tot = ch.reduce((a, x) => a + x.length, 0); let i = 0; const step = () => { i++; if (i >= ch.length) return; capSet(ch[i]); if (i < ch.length - 1) capChunkT = setTimeout(step, Math.max(2200, ch[i].length * 160, (dur || tot * .2) * 1000 * ch[i].length / tot)); }; capChunkT = setTimeout(step, Math.max(2200, ch[0].length * 160, (dur || tot * .2) * 1000 * ch[0].length / tot)); }
  const s0 = src || (talk && talk.o && talk.o.src && talk.o.src[0] && (talk.o.src[0].t || talk.o.src[0])) || "";
  if (s0 || CAP_LAY) { const g = talk ? GL[talk.layer] : null; tag.hidden = false; tag.style.setProperty("--c", CAP_LAY?.c || g?.color || "#9bdcf0"); { const cL = PANEL.cur || NARR.L, ck = cL && cL.o ? QAK(cL) : null, lk = CAP_LAY?.n || talk?.layer || "", k6 = ck || (/sound/.test(lk) ? "sound" : /touch/.test(lk) ? "touch" : /sight/.test(lk) ? "sight" : "x.memory"); tag.style.setProperty("--c", QAC[k6]); capTagSet(tag, k6, s0); } }   /* 10-30：字幕の端も 6 層の名前 */ else tag.hidden = true;   // 10-28 午後：出典は字幕の端に小さく（押して開く窓はなくした）
  delete c.dataset.talk;
  c.hidden = false; clearTimeout(capT); }
function capNote(t) { if (voiceQ || !$("#caption").hidden) return; CAP_LAY = null; caption(t); hideCaption(Math.max(4500, t.length * 140)); }   /* 11-05 本人の決まり「説明書き（枠）は無くす」：注意の一言は、枠の知らせでなく画面下の字幕の一行に */
function hideCaption(after = 0) { clearTimeout(capT); capT = setTimeout(() => { $("#caption").hidden = true; }, after); }
$("#caption").addEventListener("click", () => { return; /* 10-28 午後：重ね窓は出さない */ const id = $("#caption").dataset.talk, L = LAYER.objs.find(x => x.o.id === id); if (!L) return; const keep = voiceQ; const g = GL[L.layer];
  openPanel({ color: g.color, layer: `${String(layerNo(L.layer)).padStart(2, "0")}　${g.name}`, title: L.o.title, lines: L.o.lines, more: L.o.more || [], how: L.o.how, src: L.o.src, ll: L.o.ll }); voiceQ = keep; });

/* ---------- 碧の語り：いまいる所の近くの記録を、とぎれずに（同じ話はくり返さない） ---------- */
const TALK = { on: true, spoken: new Set(), nextT: 0 };
function stepTalk() {
  if (performance.now() - VOICE_END < 4500) return;   // 10-29：語りのあとは 4.5 秒あける（途中で切りかわっても詰まらない）
  if (!TALK.on || QW.mode !== "walk" || voiceQ || !$("#panel").hidden || performance.now() < TALK.nextT || !AOI.greeted) return;
  const cp = camera.position; let best = null, bd = 30;
  for (const L of LAYER.objs) { if (L.kind !== "rec" || TALK.spoken.has(L.o.id) || !LAYER.worn.includes(L.layer)) continue; const d = Math.hypot(L.o.x - cp.x, L.o.z - cp.z); if (d < bd) { bd = d; best = L; } }
  if (!best) return; TALK.spoken.add(best.o.id); TALK.nextT = performance.now() + 2500;
  speakLines(best.o.lines, null, { talk: best, done: () => { TALK.nextT = performance.now() + 4500 + Math.random() * 2500; }   /* 10-29：語りと語りのあいだに息つぎ（4.5〜7 秒） */ });
}
function syncTalkBtn() { const b = $("#talkBtn"); b.setAttribute("aria-pressed", String(TALK.on)); b.querySelector("span").textContent = TALK.on ? "碧の話：止める" : "碧の話：続ける"; }
$("#talkBtn").addEventListener("click", () => { TALK.on = !TALK.on; if (!TALK.on) stopVoice(); syncTalkBtn(); });

/* ---------- 碧（共通部品 AoiMotion） ---------- */
const AOI = { root: null, m: null, ready: false, pos: new THREE.Vector3(), focus: null, greeted: false, loading: null, v: 0 };
QW.AOI = AOI;
QW.speak = (lines, done) => speakLines(lines, null, { narr: true, done }); QW.stopSpeak = () => stopVoice();   // 11-02 変身（kit/henshin.js）の碧の語り
/* 11-21 本人「川越の碧が変な顔」：大宮と同じ目の守り（まばたきの途中で止まったらひらく・まばたきの外ではまぶたの閉じを 2 割まで・下まぶたと頬は 0.35 まで）。目が線になった顔で止まらない */
function aoiEyes() {
  const M = AOI.m, em = M?.vrm?.expressionManager; if (!em) return; const B = M.blink;
  if (B && B.t >= 0 && B.t > .45) { B.t = -1; B.v = 0; B.next = 2 + Math.random() * 2; }
  if (B && B.t < 0 && !(M.eyesClosed > 0)) { const v = em.getValue("blink") || 0; if (v > .2) em.setValue("blink", .2); }
  for (const ch of ["lidLow", "cheek"]) { if (em.getExpression?.(ch)) { const v = em.getValue(ch) || 0; if (v > .35) em.setValue(ch, .35); } }
}
function loadAoi() {
  if (AOI.loading) return AOI.loading;
  return AOI.loading = (async () => {
    const [V, buf, Mot, Robe, Fol] = await Promise.all([import("@pixiv/three-vrm"), fetch("web/aoi.vrm").then(r => r.arrayBuffer()), import("../kit/aoi_motion.js?v=20261216r9"), import("../kit/aoi_robe.js?v=20261216r9").catch(() => null), import("../kit/aoi_follow.js?v=20261211a")]);
    const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); ld.register(p => new V.VRMLoaderPlugin(p));
    const gl = await ld.parseAsync(buf, ""); const v = gl.userData.vrm;
    const Y = Mot.aoiYield || (() => Promise.resolve()); await Y();   /* 11-03 本人「動いている時も 1 秒以内」：重い手順のあいだで一こま譲る */
    V.VRMUtils.removeUnnecessaryVertices(gl.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(gl.scene); V.VRMUtils.rotateVRM0(v);
    v.scene.traverse(o => { o.frustumCulled = false; });
    /* 11-21 本人「川越の碧が変な顔をしている」：大宮と同じ扱いにそろえる。原因＝顔のほか（髪・体・衣・髪飾り）の輪郭線（裏返しの殻）が顔の前に出て、額の髪飾りが前髪の上に浮き、顔と首の中央に細い線が出ていた。
       顔・目・眉のほかは輪郭線を描かない。PC は抜き（alphaTest）の縁をなめらかに（alphaToCoverage）。 */
    v.scene.traverse(o => { for (const m of [].concat(o.material || [])) { if (!m?.isMToonMaterial) continue; if (!/face|eye|brow/i.test(m.name + o.name) && "outlineWidthMode" in m) { m.outlineWidthMode = "none"; m.outlineWidthFactor = 0; m.needsUpdate = true; } if (m.alphaTest > 0 && !MOBILE) { m.alphaToCoverage = true; m.needsUpdate = true; } } });
    /* 11-21 本人「川越の碧が変な顔」の芯の原因：壁越しに見せる層の印（qmarks の overWalls＝depthTest なし・透明の列 renderOrder 3〜7）が、不透明の列で先に描いた碧の上に重ねて描かれ、
       額に印の輪・顔と首の中央に印の縦線・胸に横線が浮いていた。碧の不透明の部品を透明の列へ移し（深さは書く・見え方は同じ）、renderOrder 12 で印のあとに描く（目・眉・まつ毛 16〜20 はそのまま）。 */
    v.scene.traverse(o => { const ms = [].concat(o.material || []); if (!ms.length || ms.some(m => m.transparent)) return; for (const m of ms) { m.transparent = true; m.depthWrite = true; m.needsUpdate = true; } o.renderOrder = 12; });
    const root = new THREE.Group(); root.add(v.scene); root.visible = false; world.add(root);
    for (const j of v.springBoneManager?.joints ?? []) j.center = root;
    await Y();
    v.humanoid.resetNormalizedPose(); v.update(0); v.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(v.scene), h = box.max.y - box.min.y, sc = h > .5 && Math.abs(h - 1.67) / 1.67 > .02 ? 1.67 / h : 1;
    v.scene.scale.setScalar(sc); v.scene.position.y = -box.min.y * sc;
    try { Robe?.hideCoveredLegs?.(v, { keep: .12 }); } catch { }
    await Y();
    AOI.m = new Mot.AoiMotion(v, { root, posture: "natural", startCalm:1, uprightWeight:.30, reducedMotion: RM, wind: .3, match: 1, groundAt: (x, z) => aoiFootY(x, z), quality: MOBILE ? "mid" : "auto" }); if (MOBILE && AOI.m.q) { AOI.m.q.tier = "mid"; AOI.m.q.auto = true; }   /* 11-05 375 の fps：スマホは mid から始め、遅ければ low へ自動で下げる（髪・揺れものも一こまおき） */
    if (AOI.m.robe) AOI.m.robe.wind = .2;
    AOI.F = new Fol.AoiFollow(THREE, AOI.m, { free: (x, z, r) => !solidAt(x, z, r) }); try { AOI.m._sceneMatch(); } catch { }   /* 12-11 つきそい歩きは共通部品 aoi_follow・服と髪の光は島と同じく景色に合わせる（シェーダーを組む前に） */
    AOI.root = root; AOI.ready = true;
    try { if (Mot.warmAoi) await Mot.warmAoi(renderer, root, camera, scene); else { root.visible = true; await renderer.compileAsync(root, camera, scene); } } catch { } root.visible = QW.mode === "walk";   /* 11-03：見せないまま、テクスチャ・シェーダー・影を少しずつ組む（碧が出る瞬間に止まらない） */
  })().catch(e => console.warn("碧の姿を読み込めませんでした：", e?.message ?? e));
}
function aoiSpot(out) {
  const f = MOBILE ? 3.0 : 3.4, s = MOBILE ? .7 : 1.4,   /* 12-01 採点「スマホで碧が中央をふさぐ」：近さは保ち（11-20 本人）、横へ 0.25→0.7 m ずらして通りを見せる */   /* 11-22 本人「PC は碧を少し遠ざけ、裾まで全身を」：PC 2.3→3.4 m */   /* 11-20 本人「碧がもっと近く見えるように」：375 は前 4.1→3.0 m（全身が画面の高さの約 4 割・話すとき 4.5 割強。2.6 m は左の札と重なり採点で下がった） */   /* 11-10 第7周 採点「375 で碧が左下を大きく塞ぐ」：前 3.0→4.1 m */   /* 11-10 第6周 採点「375 で碧が左端で切れる」：横 .5→.2 */   /* 11-03 本人「碧との距離をもっと近く」：前 3.6/3.0 m・横 1.25 */   /* 10-30 パネル：375px で碧を真ん中から外す */   /* 2026-10-27 375px で足もとが右下のボタンに重なる→少し遠く・左寄りに */   /* 2026-10-26 PC で碧の体が画面の下で切れない距離に 2.4→3.5 */ vy = CAM.yaw + (MOBILE ? (CAM.look || 0) : 0), fx = -Math.sin(vy), fz = -Math.cos(vy);   /* 10-28 夜 8：スマホは見ている向きの前に立つ（見回すと右端で切れていた） */
  const n = nearestOnLine(CAM.pos.x, CAM.pos.z), a = atD(n.d), rx = -fz, rz = fx;
  const sd0 = (a.x - CAM.pos.x) * rx + (a.z - CAM.pos.z) * rz, side = MOBILE ? 1   /* 11-20：近くに立つぶん、375 は右寄りに（左は生き物の札の列・足もとの高さの札と重なる。右は写真の札だけ） */ : !$("#panel").hidden ? -1 : (Math.abs(sd0) > .8 || !AOI.side ? (AOI.side = sd0 >= 0 ? 1 : -1) : AOI.side);   /* 10-30：左右がこまごとに入れかわらない */
  out.set(CAM.pos.x + fx * f + rx * s * side, 0, CAM.pos.z + fz * f + rz * s * side);
  if (offRoute(CAM.pos.x, CAM.pos.z) && n.dist < 40) { corridorClamp(out); if (inBld(out.x, out.z, .3)) { out.x = CAM.pos.x + fx * f; out.z = CAM.pos.z + fz * f; corridorClamp(out); } }   // 裏路地では、道の幅の中に立つ
  if (solidAt(out.x, out.z, .3)) { for (const [a, b] of (MOBILE ? [[f, 0], [2.05, 0], [f, -s * side], [1.75, 0]] : [[f, 0], [f * .6, 0], [f, -s * side], [1.4, 0]])   /* 11-20：375 は壁ぎわでも 1.75 m より寄せない（顔が画面を塞がない・置き直しをくり返さない） */) { const x = CAM.pos.x + fx * a + rx * b, z = CAM.pos.z + fz * a + rz * b; if (!solidAt(x, z, .3)) { out.x = x; out.z = z; break; } } }   /* 11-03 立ち位置が壁の中なら、通りの側へ */
  if (solidAt(out.x, out.z, .3)) { let ok = false; for (const r of [1.3, .9, 2.2]) { for (const k of [0, 1, -1, 2, -2]) { if (ok) break; const a = vy + k * Math.PI / 4, x = CAM.pos.x - Math.sin(a) * r, z = CAM.pos.z - Math.cos(a) * r; if (!solidAt(x, z, .3)) { out.x = x; out.z = z; ok = true; } } if (ok) break; } }   /* 11-05 採点：それでも壁の中なら、見る人のまわりの空いた所へ */
  out.y = groundY(out.x, out.z); return out;
}
/* 11-22 本人「碧はあとから現れる・一瞬も透けさせない」：立ち位置の奥（見る人から遠い側）に不透明のまま置き、そこから歩いて立ち位置へ来る */
function aoiFrom(p, ok) { const dx = p.x - CAM.pos.x, dz = p.z - CAM.pos.z, l = Math.hypot(dx, dz) || 1; for (const k of [7, 5.5, 4, 2.5]) { const x = p.x + dx / l * k, z = p.z + dz / l * k; if (!ok || ok(x, z)) return { x, z }; } return { x: p.x, z: p.z }; }
function aoiArrive() {
  loadAoi().then(() => {
    if (!AOI.m || QW.mode !== "walk") return;
    aoiSpot(AOI.pos); window.mitsuSidewalk?.city(AOI,camera,CAM,WALK,AOI.pos,.016,1); { const f = AOI.sidewalk?AOI.pos:aoiFrom(AOI.pos, (x, z) => !solidAt(x, z, .3)); AOI.m.teleport(f.x, f.z, AOI.sidewalk?CAM.yaw+Math.PI:Math.atan2(AOI.pos.x - f.x, AOI.pos.z - f.z)); } AOI.v = 0; AOI.root.visible = true;
    { const tg = [QW.kitain && { x: QW.kitain.fx, z: QW.kitain.fz, y: 3 }, QW.station && { x: 32, z: 1685, y: 8 }].filter(Boolean).find(t => Math.hypot(t.x - CAM.pos.x, t.z - CAM.pos.z) < 90);   // 2026-10-27 始める所では、碧が本堂・駅舎を指して見せる
      if (tg) setTimeout(() => { if (QW.mode === "walk" && AOI.m) { const p = new THREE.Vector3(tg.x, groundY(tg.x, tg.z) + tg.y, tg.z); const yw = Math.atan2(p.x - AOI.m.pos.x, p.z - AOI.m.pos.z); AOI.m.faceTo(yw); AOI.m.lookAt(p); setTimeout(() => { AOI.m?.faceTo(Math.atan2(CAM.pos.x - AOI.m.pos.x, CAM.pos.z - AOI.m.pos.z)); AOI.m?.lookAt(null); }, 3600); } }, 1800); }   // 対象へ体を向けてから指す
    if (!AOI.greeted) { setTimeout(() => { if (QW.mode === "walk") speakLines([C.intro], null, { done: () => { AOI.greeted = true; TALK.nextT = performance.now() + 2500; } }); else AOI.greeted = true; }, 900); }
  });
}
const _ap = new THREE.Vector3();
const _ndc = new THREE.Vector3();
const _aq = new THREE.Vector3();
/* 11-20 本人「碧がもっと近く見えるように」：碧が話しているあいだ、視野をゆっくり少し寄せて顔が見えるようにする（画角は変えず camera.zoom。歩く場面だけ・碧が視野の内にいるときだけ・動きを減らす設定では寄せない） */
const AOIZ = { k: 0 }, _az = new THREE.Vector3();
function aoiZoom(dt) {
  let t = 0;
  if (QW.mode === "walk" && !RM && voiceQ && AOI.m && AOI.root?.visible && !WALK.moving) { const P = AOI.m.pos; _az.set(P.x, P.y + 1.4, P.z).project(camera); if (_az.z < 1 && Math.abs(_az.x) < (AOIZ.k > .05 ? .7 : .5) && Math.abs(_az.y) < .8) AOIZ.h = 2.6; }   /* 行と行の間（2.6 秒まで）は寄せたまま：寄り引きをくり返さない */
  AOIZ.h = Math.max(0, (AOIZ.h || 0) - dt); if (WALK.moving || QW.mode !== "walk") AOIZ.h = 0; t = AOIZ.h > 0 ? 1 : 0;
  if (QW.mode !== "walk") AOIZ.k = 0; else AOIZ.k += (t - AOIZ.k) * (1 - Math.exp(-dt * (t ? 1.5 : 1.3)));
  const z = 1 + .14 * AOIZ.k * AOIZ.k * (3 - 2 * AOIZ.k); if (Math.abs(camera.zoom - z) > 5e-4) { camera.zoom = z; camera.updateProjectionMatrix(); }
}
function stepAoi(dt) {
  if (!AOI.m || !AOI.root.visible) return; const F = AOI.F; F.v = AOI.v || 0;
  aoiSpot(_ap); if (MOBILE) { _ndc.copy(_ap).setY(camera.position.y).project(camera); if (_ndc.z < 1 && Math.abs(_ndc.x) > .45) { _ndc.set(.2, -.35, .5).unproject(camera).sub(camera.position).setY(0).normalize(); const x = camera.position.x + _ndc.x * 3, z = camera.position.z + _ndc.z * 3; if (!solidAt(x, z, .35)) _ap.set(x, 0, z); } }   /* 12-11 スマホで袖が画面の端で切れない（渋谷と同じ） */
  window.mitsuSidewalk?.city(AOI,camera,CAM,WALK,_ap,dt,1);
  const P = AOI.m.pos, dx = _ap.x - P.x, dz = _ap.z - P.z, dist = Math.hypot(dx, dz);
  AOI.bt = QW.mode === "walk" ? F.offscreen(dt, camera) : 0;   // 画面の外にいる時間
  if (solidAt(P.x, P.z, .1) && !solidAt(_ap.x, _ap.z, .3)) AOI.bt = 9;   // 11-05 採点「碧が建物の壁の中に立つ」：中に立っていたら、空いた立ち位置へ
  if (dist > 18 || AOI.bt > 8) { AOI.bt = 0; AOI.m.teleport(_ap.x, _ap.z, CAM.yaw + Math.PI); AOI.v = 0; }
  else if (AOI.bt > (MOBILE ? .2 : .4) || Math.hypot(P.x - CAM.pos.x, P.z - CAM.pos.z) < .95) { AOI.bt = 0; if (!F.reenter(camera, (MOBILE ? 3 : 4.2), _ap.x, _ap.z)) { AOI.m.teleport(_ap.x, _ap.z, CAM.yaw + Math.PI); F.v = 0; } AOI.v = F.v; }   /* 12-11 見えている所で瞬間移動しない：視野のすぐ外に置き直し、歩いて入る */
  else {
    const edge = MOBILE && Math.abs(_ndc.copy(P).setY(P.y + 1).project(camera).x) > .4;
    if (MOBILE) { const sx = _ndc.copy(P).setY(P.y + 1).project(camera).x, sd = sx < -.08 ? "l" : sx > .08 ? "r" : null; if (sd && document.body.dataset.aoi !== sd) document.body.dataset.aoi = sd; }   // 11-05 375px：字幕を碧と反対の側へ   // 2026-10-25 375px で碧が画面の端で切れない：端に寄ったら、立ち位置へ歩いて戻る
    F.step(dt, _ap.x, _ap.z, { moving: WALK.moving, viewer: CAM.pos, hurry: edge, speed: WALK.speed * (WALK.vk || 1), far: edge ? .2 : 1.3, faceYaw: AOI.sidewalk&&!AOI.m.speaking&&!AOI.focus?AOI.sidewalk.face:Math.atan2(CAM.pos.x - P.x, CAM.pos.z - P.z) }); AOI.v = F.v; if (F.blk > .8) AOI.bt = 9;   /* 12-11 共通部品 aoi_follow：体の向く方へ弧で進む・毎秒 2.6 m まで・ゆるめて止まる */
  }
  AOI.gT = (AOI.gT ?? 5) - dt;
  if (!AOI.focus && AOI.gT <= 0) { if (AOI.glance) { AOI.glance = null; AOI.gT = 5 + Math.random() * 6; } else { AOI.glance = KURA.tower && Math.hypot(KURA.tower.position.x - P.x, KURA.tower.position.z - P.z) < 60 ? new THREE.Vector3(KURA.tower.position.x, KURA.bellY, KURA.tower.position.z) : new THREE.Vector3(P.x - Math.sin(CAM.yaw) * 12, P.y + 6, P.z - Math.cos(CAM.yaw) * 12); AOI.gT = 1.6 + Math.random() * 1.4; } }
  AOI.m.lookAt(AOI.focus || AOI.glance || (AOI.sidewalk&&(WALK.moving||AOI.sidewalk.speed>.25)&&!AOI.m.speaking?(AOI.sideGaze||=camera.position.clone()).set(AOI.m.pos.x-5*Math.sin(AOI.sidewalk.yaw),AOI.m.pos.y+1.45,AOI.m.pos.z-5*Math.cos(AOI.sidewalk.yaw)):null));
  AOI.m.update(dt, camera, { vrmUpdate: false }); aoiEyes(); AOI.m.vrm.update(dt); AOI.m.afterVrmUpdate?.(dt);   // 11-21：目の守りを vrm の更新の前に（大宮と同じ順）
}

/* ---------- カメラと動き ---------- */
const RM_SL = matchMedia("(prefers-reduced-motion: reduce)").matches;
const EYE = 1.55;   // 11-03 本人「視点は sight の方がリアリティ」＝sight の人の目の高さ   // 11-02 大宮と同じ：やや低めの目線
const CAM = { pos: new THREE.Vector3(), yaw: 0, look: 0, pitch: -.05, lastDrag: 0 };
const SKY = { az: -.35, el: .95, dist: 1100, tAz: -.35, tEl: .95, tDist: 1100, c: new THREE.Vector3(-40, 20, 420) };
const WALK = { speed: 2.43, moving: false, auto: false, hold: false, goal: null, ring: null };
const FLY = { up: false, down: false, v: 12 };
const KEYS = new Set();
const FOGS = { sky: { n: 900, f: 3000 }, walk: { n: 110, f: 1500 }, fly: { n: 500, f: 3200 }, sight: { n: 90, f: 800 } };
function applyFog(f) { scene.fog.near = f.n; scene.fog.far = f.f; if (BLD.mat) { BLD.mat.uniforms.fogNear.value = f.n * .4; BLD.mat.uniforms.fogFar.value = f.f; } }
function setMode(m) { if (m === "walk" && !QW.tWalk) QW.tWalk = performance.now(); const pm = QW.mode; QW.mode = m; document.body.dataset.mode = m; if (m === "walk" && pm !== "walk") window.__qnav?.firstWalk(); if (m === "sky") window.__qnav?.leaveAR?.();
  if ((m === "sky" || m === "fly" || m === "sight") && QW.HERE?.on) QW.HERE.stop();   // 現在地で歩くのは、歩いているあいだだけ
  $("#modeSky").setAttribute("aria-pressed", String(m === "sky" || m === "descend")); $("#modeWalk").setAttribute("aria-pressed", String(m === "walk" || m === "sight")); $("#modeFly").setAttribute("aria-pressed", String(m === "fly"));
  applyFog(FOGS[m === "descend" ? "sky" : m] || FOGS.walk);
  MGUIDE?.show(m === "sky"); if (QW.farGM) QW.farGM.userData.gf.gfDim.value = m === "sky" ? 1 : 0;   /* 地図の案内は 3D 地図のときだけ */
  if (ROUTE) { ROUTE.material.opacity = m === "fly" ? .7 : .0; ROUTE.visible = ROUTE.material.opacity > 0; }
  if (AOI.root) AOI.root.visible = m === "walk";
}
function skyCam() { const c = SKY.c, x = c.x + Math.sin(SKY.az) * Math.cos(SKY.el) * SKY.dist, z = c.z + Math.cos(SKY.az) * Math.cos(SKY.el) * SKY.dist, y = c.y + Math.sin(SKY.el) * SKY.dist; camera.position.set(x, y, z); camera.lookAt(c); }
let TW = null;
function tweenTo(pos, yaw, pitch, dur, done) { TW = { p0: camera.position.clone(), q0: camera.quaternion.clone(), p1: pos.clone(), q1: new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ")), t: 0, dur, done }; }
function stepTween(dt) { if (!TW) return false; TW.t = Math.max(TW.t + Math.min(dt, .05) / TW.dur, (performance.now() - (TW.s ??= performance.now())) / 1000 / TW.dur);   /* 10-28 夜 7：こまが遅い端末でも、降りる時間を実時間で決める（スマホでなかなか着かなかった） */ const k = Math.min(1, TW.t), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  if (TW.p0.y - TW.p1.y > 60) { const eh = Math.min(1, e * 1.35); camera.position.set(TW.p0.x + (TW.p1.x - TW.p0.x) * eh, TW.p0.y + (TW.p1.y - TW.p0.y) * e, TW.p0.z + (TW.p1.z - TW.p0.z) * eh); } else camera.position.lerpVectors(TW.p0, TW.p1, e);   /* 10-28 夜 4：先に真上へ寄せ、最後は道へまっすぐ降りる（高い建物の中を通り抜けていた） */ const arc = Math.sin(e * Math.PI) * TW.p0.distanceTo(TW.p1) * .12; camera.position.y += arc; if (TW.p0.y - TW.p1.y > 60) {   /* 10-28 夜 3：上空から降りるときは、降りる先を見つめたまま下り、最後に前を向く（途中で地平線と地図の外を向いていた） */
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(TW.q1); f.y = 0; f.normalize(); const tg = TW.p1.clone().addScaledVector(f, 25);
    TW._m ||= new THREE.Matrix4(); TW._q ||= new THREE.Quaternion(); TW._m.lookAt(camera.position, tg, camera.up); TW._q.setFromRotationMatrix(TW._m);
    const qa = TW.q0.clone().slerp(TW._q, Math.min(1, e * 2.5)); camera.quaternion.copy(qa).slerp(TW.q1, Math.max(0, Math.min(1, (e - .86) / .14)));
  } else camera.quaternion.slerpQuaternions(TW.q0, TW.q1, e);
  if (k >= 1) { const d = TW.done; TW = null; d?.(); } return true; }
/* 始める場所（道筋 A の 7 地点） */
const PICK = "#ffb648";   // 選んでいる場所の色（地図のしるし・ボタンと同じ）
const START = { sel: 4, pins: [], labels: [] }; QW.START = START;   /* 11-10 第3周：入口の目の高さの画から選べるように */   // 2026-10-23 はじめは蔵造りの一番街（仲町交差点）から
/* 2026-10-28 本人：3D 地図の案内（共通部品 kit/mapguide.js）＝透けた細い線と淡い面で道筋と主な場所を示す。エリア分けは描かない。
   始める場所は、1 回目に押す＝その場所の説明と、アプリ自身の 3D を目の高さで描いた眺め／同じ所をもう 1 回＝そこから歩く */
let MGUIDE = null, EYEV = null;
const escH = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function startInfo(x, z, name) {   /* その場所の説明＝いちばん近い Qualia の語り（典拠つき）の初めの 2 文 */
  const nm = String(name).replace(/（.*?）|\s/g, ""); let b = null, bd = 1e9;
  for (const L of LAYER.objs) { const o = L.o; if (!o || o.x == null || !(o.lines || []).length) continue; const s0 = (o.src || []).find(q => !/OpenStreetMap/i.test(q.t || "")); if (!s0) continue;   /* 地図の点（OSM）だけを典拠にした語りは、説明に使わない */ let d = Math.hypot(o.x - x, o.z - z); const t = String(o.title || "").replace(/（.*?）|\s/g, ""); if (t && (nm.includes(t) || t.includes(nm))) d -= 150; if (d < bd) { bd = d; b = o; } }
  if (!b || bd > 110) return {};
  const text = b.lines.slice(0, 2).map(l => l.t).join(""), ss = (b.src || []).filter((q, k, A) => !/OpenStreetMap/i.test(q.t || "") && A.findIndex(r => r.t === q.t) === k);
  return { text, lines: b.lines.slice(0, 2), src: ss.map(q => q.u ? `<a href="${escH(q.u)}" target="_blank" rel="noopener">${escH(q.t)}</a>` : escH(q.t)).join("／") };
}
function startPreview(eyeAt) {
  return { info: i => { const p = START.sp?.pins[i]; if (!p) return {}; return startInfo(p.it.x, p.it.z, p.it.name); },
    say: (i, inf, name) => speakLines(inf.lines?.length ? inf.lines.map(l => ({ ...l, tc: l.tc || l.t })) : [{ t: name, tc: name }], null, { narr: true }),   /* 典拠つきの語りが近くにないときは、名前と眺めだけ（作った説明は出さない） */
    draw: (cv, i) => { const e = eyeAt(i); if (!e) return; EYEV ||= makeEyeView({ THREE, renderer, scene, camera, hide: eyeHide, prep: eyePrep }); EYEV.draw(cv, e);
      eyeLoad?.(e); for (const ms of [1200, 3500]) setTimeout(() => { if (START.sp?.sel === i && cv.isConnected) EYEV.draw(cv, e); }, ms); } };   /* 近くの木や道が届いたら描き直す */
}
const yawTo = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));
function eyeHide() { return [MGUIDE?.group, START.sp?.group, ROUTE, ...world.children.filter(o => o.isInstancedMesh && o.material?.isShaderMaterial && o.material.uniforms?.uT)]; }   /* 地図の大きさの Qualia の印は、眺めには描かない */
const eyeLoad = e => AREAS.ensureAt?.(e.x, e.z);   /* その場所のエリアの道と建物を読んでから描き直す */
function eyePrep() {   /* 歩くときと同じ見え方に：電脳の地を外し、空と霧を歩くときに */
  const cv = CYBER.v.value, bg = scene.background, vv = VEIL.visible, fn = scene.fog.near, ff = scene.fog.far, fc = scene.fog.color.clone(), nv = QW.near?.visible;
  CYBER.v.value = 0; scene.background = QW.skyBg; VEIL.visible = false; scene.fog.color.copy(FOG); applyFog(FOGS.walk); if (QW.near) QW.near.visible = true;
  const low = [QW.roads, QW.pave, BLD.foot, BLD.solid, typeof AREA_G !== "undefined" ? AREA_G : null, ...(QW.paveSt || [])].filter(Boolean), lv = low.map(o => o.visible); for (const o of low) o.visible = true;   /* 地上の近くだけ見せる道・建物の面も出す */
  return () => { low.forEach((o, k) => o.visible = lv[k]); CYBER.v.value = cv; scene.background = bg; VEIL.visible = vv; scene.fog.color.copy(fc); applyFog({ n: fn, f: ff }); if (QW.near) QW.near.visible = nv; }; }
function eyeAt(i) { const s = C.starts[i]; if (!s) return null; if (/時の鐘/.test(s.name) && G.bell) { const b = atD(1196); return { x: b.x, y: groundY(b.x, b.z) + EYE, z: b.z, yaw: Math.atan2(-(G.bell.x - b.x), -(G.bell.z - b.z)), pitch: .12 }; } const xz = s.x != null, a = xz ? stAt(s) : atD(s.d); return { x: a.x, y: groundY(a.x, a.z) + EYE, z: a.z, yaw: xz ? stYaw(s) : /菓子屋/.test(s.name) ? yawAlong(s.d) + Math.PI : yawAlong(s.d) }; }
function buildStarts() {
  /* 2026-10-27 本人：始める場所は GUI の一覧でなく、地図の上の 3D の印と明朝の名札（共通部品 startpins.js・大宮と同じ） */
  const items = C.starts.map(s => { const a = stAt(s); return { name: s.name, x: a.x, z: a.z, kind: /寺|院|神社|宮/.test(s.name) ? "shrine" : /駅/.test(s.name) ? "area" : "" }; });
  START.sp = makeStartPins({ THREE, parent: world, camera, groundY, mobile: MOBILE, items: [...items, { name: "現在地から歩く", x: 600, z: 1500, kind: "here" }], goBtn: $("#goDown"), preview: startPreview(eyeAt),
    onSelect: i => { if (i < 0) return; if (i < C.starts.length) { selectStart(i); } else if ($("#skyHere")?.getAttribute("aria-pressed") !== "true") { unlockAudio(); HERE.toggle(); } },
    onGo: i => { unlockAudio(); if (i < C.starts.length) descendTo(i); else if ($("#skyHere")?.getAttribute("aria-pressed") !== "true") HERE.toggle(); } });
  MGUIDE = makeMapGuide({ THREE, parent: world, groundY, routes: [G.line.map(p => [p[0], p[1]])], places: C.starts.map(s => { const a = stAt(s); return { x: a.x, z: a.z, r: 22 }; }) }); MGUIDE.show(false);
  START.sp.show(false);
}
function buildStartsOld() {
  const box = $("#starts"); box.innerHTML = ""; const pl = $("#pinLabels");
  C.starts.forEach((s, i) => {
    const b = document.createElement("button"); b.className = "stBtn"; b.type = "button"; b.setAttribute("aria-pressed", "false"); b.innerHTML = `<span class="no">${String(i + 1).padStart(2, "0")}</span><span class="nm">${s.name}</span>`;
    b.addEventListener("click", () => selectStart(i)); box.appendChild(b);
    const a = stAt(s), y = groundY(a.x, a.z), g = new THREE.Group(); g.position.set(a.x, y, a.z);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6.4, 48), new THREE.MeshBasicMaterial({ color: "#7fe3f7", transparent: true, opacity: .9, depthTest: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .6; ring.renderOrder = 5;
    const head = new THREE.Object3D(); head.position.y = 26; g.add(ring, head);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 26, 6, 1, true), new THREE.MeshBasicMaterial({ color: "#7fe3f7", transparent: true, opacity: .35, depthTest: false, fog: false, toneMapped: false })); beam.position.y = 13; beam.renderOrder = 5; g.add(beam);
    world.add(g); START.pins.push({ g, ring, head, beam });
    const l = document.createElement("button"); l.className = "pinLabel"; l.type = "button"; l.dataset.full = `${String(i + 1).padStart(2, "0")} ${s.name}`; l.dataset.short = String(i + 1).padStart(2, "0"); l.textContent = MOBILE ? l.dataset.short : l.dataset.full; l.addEventListener("click", () => selectStart(i)); pl.appendChild(l); START.labels.push(l);
  });
}
/* 始める場所の列：横にずらせることを、目盛りと「ほかの n 地点」で示す（列が全部見えるときは出さない） */
function syncStMeter() {
  const box = $("#starts"), m = $("#stMeter"); if (!box || !m) return;
  const W = box.scrollWidth, V = box.clientWidth; if (W <= V + 4) { m.classList.add("all"); return; } m.classList.remove("all");
  const th = m.querySelector("i"); th.style.width = (V / W * 100).toFixed(1) + "%"; th.style.left = (box.scrollLeft / W * 100).toFixed(1) + "%";
  let hid = 0; const r = box.getBoundingClientRect(); box.querySelectorAll(".stBtn").forEach(b => { const q = b.getBoundingClientRect(); if (q.right > r.right - 20 || q.left < r.left - 4) hid++; });
  $("#stHint").textContent = hid ? `横にずらすと、ほかに ${hid} 地点` : `全 ${C.starts.length} 地点`;
}
function selectStart(i) { START.sel = i; /* 印の選択（札と 2 回目で歩く）は、人が印を押したときだけ（startpins）。ここでは動かさない */ document.querySelectorAll(".stBtn").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); START.labels.forEach((l, k) => { l.classList.toggle("on", k === i); if (MOBILE) l.textContent = k === i ? l.dataset.full.replace(/（.*）/, "") : l.dataset.short; }); $("#goDown").disabled = false;
  START.pins.forEach((p, k) => { const on = k === i; p.ring.material.color.set(on ? PICK : "#7fe3f7"); p.ring.material.opacity = on ? 1 : .4; p.ring.scale.setScalar(on ? 1.8 : .8); p.beam.material.color.set(on ? PICK : "#7fe3f7"); p.beam.material.opacity = on ? .9 : .18; p.beam.scale.set(on ? 1.8 : 1, 1, on ? 1.8 : 1); });   // 選んでいる所は濃く、ほかは薄く
  setTimeout(() => { const box = $("#starts"), bb = box?.querySelectorAll(".stBtn")[i]; if (bb && START.sel === i) { box.scrollLeft = Math.max(0, bb.offsetLeft - box.offsetLeft - 8); syncStMeter(); } }, 400);   // 選んだ場所のボタンを列の中に見せる
  const a = stAt(C.starts[i]); SKY.c.set(a.x, groundY(a.x, a.z), a.z); SKY.tDist = MOBILE ? 520 : 420; }
function descendTo(i, at, dur) {   // at＝現在地（GPS）の位置
  const s = C.starts[i], xz = !at && s.x != null, d = xz ? 0 : Math.min(at ? at.d : s.d, G.lineD[G.lineD.length - 1] - 3), a = at ? { x: at.x, z: at.z } : xz ? stAt(s) : atD(d), y = groundY(a.x, a.z) + EYE;
  const wait = AREAS.ensureAt(a.x, a.z);   // 広げたエリアの中なら、そのエリアの道と建物を読みながら降りる
  hideSkyUI(); exitSight(true); hideFlyUI(); setMode("descend"); hidePanel(); stopVoice();   // 前の場所の語りを、降りた先へ持ちこまない
  CAM.pos.set(a.x, y, a.z); CAM.yaw = xz ? stYaw(s) : /菓子屋/.test(s.name) ? yawAlong(d) + Math.PI : yawAlong(d); CAM.look = 0; CAM.pitch = -.04;
  if (!at && /時の鐘/.test(s.name) && G.bell) { const b = atD(1196); CAM.pos.set(b.x, groundY(b.x, b.z) + EYE, b.z); CAM.yaw = Math.atan2(-(G.bell.x - b.x), -(G.bell.z - b.z)); CAM.pitch = .12; }   // 鐘つき通りの入口から、鐘を見上げる
  tweenTo(CAM.pos, CAM.yaw, CAM.pitch, dur || 2.6, () => (dur && dur < .05 ? Promise.resolve() : wait).then(() => {   /* 11-22 起動 1 秒：最初の目の高さは、広げたエリアの読み込みを待たない */ setMode("walk"); showWalkUI(); aoiArrive(); }));
}
function corridorClamp(p) {   // 道筋 A のまわり 14 m か、歩ける道（裏路地ほか）の幅の中へ
  const n = nearestOnLine(p.x, p.z); if (n.dist <= 14) { solids(p); return; }
  { const ax = 506, az = 607, ex = 100, ez = 17, u = Math.max(0, Math.min(1, ((p.x - ax) * ex + (p.z - az) * ez) / (ex * ex + ez * ez))); if (Math.hypot(p.x - ax - ex * u, p.z - az - ez * u) < 31) { solids(p); return; } }   // 11-05 採点：喜多院の境内（本堂の前〜山門）は広場なので、道の幅に戻さない（「歩きつづける」で進まなかった）
  const a = atD(n.d), k = 14 / n.dist, rx = a.x + (p.x - a.x) * k, rz = a.z + (p.z - a.z) * k;
  if (NET.segs) { const q = netNear(p.x, p.z, 40); if (q.dist <= q.hw) { solids(p); return; }
    if (q.dist < 1e8) { const m = q.hw / (q.dist || 1), nx = q.x + (p.x - q.x) * m, nz = q.z + (p.z - q.z) * m; if (Math.hypot(nx - p.x, nz - p.z) < Math.hypot(rx - p.x, rz - p.z)) { p.x = nx; p.z = nz; solids(p); return; } } }
  p.x = rx; p.z = rz; solids(p); }
const offRoute = (x, z) => nearestOnLine(x, z, 15).dist > 14;
function solids(p, r = .35) {   // 店蔵の型と時の鐘には入らない（向きのある箱から押し出す）
  const push = (cx, cz, yaw, hw, hd) => { const c = Math.cos(yaw), s = Math.sin(yaw), dx = p.x - cx, dz = p.z - cz, lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx) < hw + r && Math.abs(lz) < hd + r) { const ox = hw + r - Math.abs(lx), oz = hd + r - Math.abs(lz); let nx = lx, nz = lz; if (ox < oz) nx = Math.sign(lx || 1) * (hw + r); else nz = Math.sign(lz || 1) * (hd + r); p.x = cx + nx * c + nz * s; p.z = cz - nx * s + nz * c; } };
  for (const k of G.kura) if (Math.abs(k.x - p.x) < 12 && Math.abs(k.z - p.z) < 12) push(k.x, k.z, k.yaw, k.w / 2, k.dp / 2 + 1.8);   // 2026-10-26 採点「壁の手前で画面いっぱいが縦じま」→ 蔵の正面から約 2.2 m で止める
  for (const k of G.machi || []) if (Math.abs(k.x - p.x) < 12 && Math.abs(k.z - p.z) < 12) push(k.x, k.z, k.yaw, k.w / 2, k.dp / 2 + .6);
  if (KURA.tower) push(KURA.tower.position.x, KURA.tower.position.z, KURA.tower.rotation.y, 2.4, 2.4);
  solidRings(p);
}
/* 2026-10-26 壁に近づくと視点が壁に入っていた：通りの不透明の建物（SOLID）の壁から 0.6 m 手前で止める */
function solidRings(p, r0 = 1.1) {
  if (!SOLID.polys.length) return; const c = SOLID.cell, seen = new Set();
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const ids = SOLID.hash.get((Math.floor(p.x / c) + di) + "," + (Math.floor(p.z / c) + dj)); if (!ids) continue;
    for (const id of ids) { if (seen.has(id)) continue; seen.add(id); const b = SOLID.polys[id]; const r = b.far ? 2.6 : r0 > 1 && (b.x1 - b.x0) * (b.z1 - b.z0) > 60 ? 2 : r0; if (p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue;   // 11-05 採点「駅舎の壁に寄りすぎて壁一色」：町並みの奥の建物は 2.6 m 手前で止める
      const R = b.ring, n = R.length; let bd = 1e9, qx = 0, qz = 0;
      for (let i = 0; i < n; i++) { const A = R[i], B = R[(i + 1) % n], ex = B.x - A.x, ez = B.y - A.y, L2 = ex * ex + ez * ez || 1e-9; let t = ((p.x - A.x) * ex + (p.z - A.y) * ez) / L2; t = Math.max(0, Math.min(1, t));
        const x = A.x + ex * t, z = A.y + ez * t, d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; qx = x; qz = z; } }
      const inside = inRing(R, p.x, p.z); if (!inside && bd >= r) continue;
      let nx = p.x - qx, nz = p.z - qz; const l = Math.hypot(nx, nz) || 1e-9; nx /= l; nz /= l; if (inside) { nx = -nx; nz = -nz; }
      p.x = qx + nx * r; p.z = qz + nz * r; } }
}
function stepWalk(dt, eye = EYE, speed = WALK.speed) {
  const ST = window.__qnav?.stick || { f: 0, s: 0 };
  const f = KEYS.has("w") || KEYS.has("arrowup") || WALK.auto || WALK.hold ? 1 : KEYS.has("s") || KEYS.has("arrowdown") ? -1 : Math.abs(ST.f) > .15 ? ST.f : 0;
  const side = (KEYS.has("d") ? 1 : 0) - (KEYS.has("a") ? 1 : 0) + (Math.abs(ST.s) > .15 ? ST.s * .7 : 0);   // 10-29：A・D は横歩き
  const turn = (KEYS.has("arrowleft") || KEYS.has("q") ? 1 : 0) - (KEYS.has("arrowright") || KEYS.has("e") ? 1 : 0);   // ←→（Q・E）で向きを変える
  CAM.yaw += turn * dt * 1.3; if (KEYS.has("shift")) speed *= 1.5; if (f || side) { if (WALK.goal) { WALK.goal = null; if (WALK.ring) WALK.ring.visible = false; } }
  const off = offRoute(CAM.pos.x, CAM.pos.z);
  if (off && WALK.auto && NET.segs) { const q = netNear(CAM.pos.x, CAM.pos.z, 12); if (q.dist < q.hw + 1) { const h = CAM.yaw + CAM.look, a1 = Math.atan2(-q.tx, -q.tz), a = Math.abs(wrap(a1 - h)) < Math.PI / 2 ? a1 : a1 + Math.PI; CAM.yaw += wrap(a - h) * Math.min(1, dt * 1.6); } }   // 歩きつづける：裏路地では道の向きに沿う
  if (off && !WALK.offSeen && QW.mode === "walk") { WALK.offSeen = true; setTimeout(() => safetyNote(), 600); }
  let mx = 0, mz = 0;
  if (f || side) { const yaw = CAM.yaw + CAM.look; mx = (-Math.sin(yaw) * f + Math.cos(yaw) * side) * speed * dt; mz = (-Math.cos(yaw) * f - Math.sin(yaw) * side) * speed * dt; }
  else if (WALK.goal) { const dx = WALK.goal.x - CAM.pos.x, dz = WALK.goal.z - CAM.pos.z, dd = Math.hypot(dx, dz); if (dd < .4) { WALK.goal = null; if (WALK.ring) WALK.ring.visible = false; } else { mx = dx / dd * Math.min(dd, speed * dt); mz = dz / dd * Math.min(dd, speed * dt); const ty = Math.atan2(-dx, -dz); CAM.yaw += wrap(ty - CAM.yaw - CAM.look) * Math.min(1, dt * 2.2); } }
  WALK.moving = Math.abs(mx) + Math.abs(mz) > 1e-5;
  const px0 = CAM.pos.x, pz0 = CAM.pos.z; CAM.pos.x += mx; CAM.pos.z += mz; corridorClamp(CAM.pos);
  if (slideOut(CAM.pos, px0, pz0, .35)) {   // 建物・蔵・時の鐘の壁の手前で止まる。斜めに当たったときは、壁に沿ってすべる
    if (WALK.goal && Math.hypot(CAM.pos.x - px0, CAM.pos.z - pz0) < 1e-3) { WALK.goal = null; if (WALK.ring) WALK.ring.visible = false; }
    if (performance.now() - (WALK.wallT || 0) > 8000) { WALK.wallT = performance.now(); capNote("建物の中には入れません。通りを歩けます。"); } }
  if (WALK.auto && f) { const mv = Math.hypot(CAM.pos.x - px0, CAM.pos.z - pz0); WALK.stuckT = mv < speed * dt * .25 ? (WALK.stuckT || 0) + dt : 0;   // 10-28 晩：歩きつづけるで壁や道の端に当たって止まったままにならない
    if (WALK.stuckT > .7) { WALK.stuckT = 0; let turned = false; if (NET.segs) { const q = netNear(CAM.pos.x, CAM.pos.z, 30); if (q && isFinite(q.tx)) { const h = CAM.yaw + CAM.look, a1 = Math.atan2(-q.tx, -q.tz), cand = [a1, a1 + Math.PI].sort((u, v) => Math.abs(wrap(u - h - .3)) - Math.abs(wrap(v - h - .3))); for (const c of cand) if (Math.abs(wrap(c - h)) > .35) { CAM.yaw += wrap(c - h); turned = true; break; } } } if (!turned) CAM.yaw += .9; } }
  if (!KURA.blockBell) { }
  const gy = groundY(CAM.pos.x, CAM.pos.z) + eye + (eye < .5 ? .1 : 0);   // 低い目（ハクセキレイ）は、道の面（地形より約 10 cm 上）から測る CAM.pos.y += (gy - CAM.pos.y) * Math.min(1, dt * 8);
  if (performance.now() - CAM.lastDrag > 2600 && WALK.moving) CAM.look *= Math.pow(.25, dt);   // 歩きだすと、見回した向きがゆっくり前へ戻る
  camera.position.copy(CAM.pos); if (!RM_SL && eye === EYE) camera.position.y += sightBob(performance.now() / 1000, WALK.moving); camera.quaternion.setFromEuler(new THREE.Euler(CAM.pitch, CAM.yaw + CAM.look, 0, "YXZ"));
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function safetyNote() { if (WALK.safety) return; if (!AOI.greeted || voiceQ || !$("#caption").hidden) { setTimeout(safetyNote, 1500); return; }   // 2026-10-26 降りた直後は名乗りを先に、案内はそのあと
  WALK.safety = true; capNote("裏の道も歩けます。歩くときは、前と周りの人・車・自転車に気をつけて。画面は立ち止まって見てください。"); }   // 2026-10-25 本人「メインストリートは人が多いので危なく」＝一度だけ
function startFly() {
  hidePanel(); stopVoice(); hideSkyUI(); hideWalkUI();
  const from = QW.mode === "walk" ? CAM.pos.clone() : (() => { const a = stAt(C.starts[Math.max(0, START.sel)]); return new THREE.Vector3(a.x, groundY(a.x, a.z), a.z); })();
  const yaw = QW.mode === "walk" ? CAM.yaw + CAM.look : stYaw(C.starts[Math.max(0, START.sel)]);
  CAM.pos.set(from.x, groundY(from.x, from.z) + 38, from.z); CAM.yaw = yaw; CAM.look = 0; CAM.pitch = -.22;
  setMode("descend"); tweenTo(CAM.pos, CAM.yaw, CAM.pitch, 1.8, () => { setMode("fly"); showFlyUI(); });
}
function stepFly(dt) {
  const f = KEYS.has("w") || KEYS.has("arrowup") ? 1 : KEYS.has("s") || KEYS.has("arrowdown") ? -.4 : .35;
  const turn = (KEYS.has("a") || KEYS.has("arrowleft") ? 1 : 0) - (KEYS.has("d") || KEYS.has("arrowright") ? 1 : 0); CAM.yaw += turn * dt * .9;
  const yaw = CAM.yaw + CAM.look; CAM.pos.x += -Math.sin(yaw) * f * FLY.v * dt; CAM.pos.z += -Math.cos(yaw) * f * FLY.v * dt;
  const up = (FLY.up || KEYS.has("r") ? 1 : 0) - (FLY.down || KEYS.has("f") ? 1 : 0); CAM.pos.y += up * 8 * dt;
  const g = groundY(CAM.pos.x, CAM.pos.z); CAM.pos.y = Math.max(g + 8, Math.min(g + 260, CAM.pos.y));
  const bx = G.dem, lim = 30; CAM.pos.x = Math.max(bx.x0 + lim, Math.min(bx.x0 + bx.cell * (bx.nx - 1) - lim, CAM.pos.x)); CAM.pos.z = Math.max(bx.z0 + lim, Math.min(bx.z0 + bx.cell * (bx.nz - 1) - lim, CAM.pos.z));
  camera.position.copy(CAM.pos); camera.quaternion.setFromEuler(new THREE.Euler(CAM.pitch, yaw, 0, "YXZ"));
}
function flyOver(c) {   // 遠くの音の場所へ、低く（地面から約 10 m）空から近づく。手前 30 m から、その場所へ向いて
  hidePanel(); stopVoice(); hideSkyUI(); hideWalkUI(); unlockAudio();
  const n = nearestOnLine(c.x, c.z), a = atD(n.d), dx = c.x - a.x, dz = c.z - a.z, L = Math.hypot(dx, dz) || 1, x = c.x - dx / L * 30, z = c.z - dz / L * 30;
  CAM.pos.set(x, groundY(x, z) + 10, z); CAM.yaw = Math.atan2(-dx, -dz); CAM.look = 0; CAM.pitch = -.18;
  setMode("descend"); tweenTo(CAM.pos, CAM.yaw, CAM.pitch, 2.4, () => { setMode("fly"); showFlyUI(); toast(`${c.nm}の上です。近くを飛ぶと、その場所の音が聞こえます`); });
}
function landFromFly() { const n = nearestOnLine(CAM.pos.x, CAM.pos.z); let a = atD(n.d); if (NET.segs && n.dist > 14) { const q = netFar(CAM.pos.x, CAM.pos.z); if (q.dist < n.dist) a = { x: q.x, z: q.z }; }  /* 裏路地や喜多院の上からは、いちばん近い歩ける道へ */ hideFlyUI(); setMode("descend"); const y = CAM.yaw + CAM.look; CAM.pos.set(a.x, groundY(a.x, a.z) + EYE, a.z); CAM.yaw = y; CAM.look = 0; CAM.pitch = -.04; tweenTo(CAM.pos, CAM.yaw, CAM.pitch, 2.0, () => { setMode("walk"); showWalkUI(); aoiArrive(); }); }
function toSky() { hidePanel(); stopVoice(); exitSight(true); hideWalkUI(); hideFlyUI(); setMode("descend");
  const tmp = new THREE.PerspectiveCamera(); const keep = camera.position.clone(); const kq = camera.quaternion.clone(); skyCam(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.copy(keep); camera.quaternion.copy(kq);
  TW = { p0: keep, q0: kq, p1: p, q1: q, t: 0, dur: 2.2, done: () => { setMode("sky"); showSkyUI(); } }; }

/* ---------- 入力（10-29：kit/nav.js に一つに。押す 1 回の意味・行き先の円・見回しの速さと慣性・ホイール/ピンチ・札 4 つ・AR） ---------- */
let drag = null;
const MAXGO = 45;   // 一度に歩く上限（m）。超えた所を押したら、その方向の上限まで
function goalAt(x, y) {
  if (QW.mode !== "walk") return null;
  const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera); r.far = 900;
  const hit = r.intersectObject(QW.terrain, false)[0];
  let dx, dz; if (hit) { dx = hit.point.x - CAM.pos.x; dz = hit.point.z - CAM.pos.z; } else { dx = r.ray.direction.x; dz = r.ray.direction.z; }
  const l = Math.hypot(dx, dz); if (l < .3) return null; const d = Math.min(MAXGO, hit ? l : MAXGO);
  const g = new THREE.Vector3(CAM.pos.x + dx / l * d, 0, CAM.pos.z + dz / l * d); corridorClamp(g);
  for (let k = 0; k < 40 && inBld(g.x, g.z); k++) { g.x -= dx / l * .8; g.z -= dz / l * .8; }
  if (Math.hypot(g.x - CAM.pos.x, g.z - CAM.pos.z) < .3) return null; g.y = groundY(g.x, g.z); return g;
}
function navStop() { const was = WALK.auto || !!WALK.goal; WALK.auto = false; WALK.goal = null; if (WALK.ring) WALK.ring.visible = false; syncAutoBtn(); return was; }
function nearMarks() { const out = []; for (const L of LAYER.objs) { if (!L.root.visible || L.qHide) continue; L.glyph.getWorldPosition(_v); const d = _v.distanceTo(camera.position); if (d > (MOBILE ? 45 : 55)) continue; const s = _v.clone().project(camera); if (s.z > 1 || Math.abs(s.x) > 1 || Math.abs(s.y) > 1) continue; out.push({ L, d }); } return out.sort((a, b) => a.d - b.d).map(a => a.L); }
const TABM = { i: -1, L: null };
const NAV = installNav({ THREE, canvas, camera, cam: CAM, mobile: MOBILE, mode: () => QW.mode,
  isMoving: () => QW.mode === "walk" && (WALK.auto || !!WALK.goal || !!(window.__qnav?.stick.f || window.__qnav?.stick.s)), isStuck: () => WALK.auto && (WALK.stuckT || 0) > .3,
  stop: navStop, tap: (x, y) => tap(x, y), goalAt, markAt: (x, y) => QW.fliers?.pick(x, y, renderer.domElement, true) ? { bird: true } : (pickObj(x, y) || QA?.pick(x, y, true))   /* 11-02：鳥が重なるときは鳥を先に（札より） */, noSenseMenu: true,
  ring: p => { if (p) { showGoal(p); WALK.ring.material.opacity = .45; } else if (WALK.ring && !WALK.goal) WALK.ring.visible = false; },
  skyDrag: (dx, dy) => { SKY.tAz -= dx * .005; SKY.tEl = Math.max(.25, Math.min(1.45, SKY.tEl + dy * .004)); }, skyZoom: f => { SKY.tDist = Math.max(160, Math.min(2600, SKY.tDist * f)); },
  hush: () => { stopVoice(); hidePanel(); }, say: t => { if (document.body.classList.contains("iki")) return; speakLines([{ t, tc: t }], null, { narr: true }); },   /* 11-04：操作の知らせは碧の短い字幕に */
  tabMark: k => { const M = nearMarks(); if (!M.length) return; TABM.i = (Math.max(-1, M.indexOf(TABM.L)) + k + M.length) % M.length; TABM.L = M[TABM.i]; TABM.L.glyph.getWorldPosition(_v); toast(TABM.L.o?.title || TABM.L.title || TABM.L.data?.title || "印"); },
  enterMark: () => { if (!TABM.L) return false; LASTM.L = TABM.L; LASTM.t = performance.now(); openObj(TABM.L); return true; },
  here: () => ({ on: $("#hereBtn")?.getAttribute("aria-pressed") === "true" }), hereToggle: () => $("#hereBtn")?.click() });
const LASTM = { L: null, t: 0 };
function walkToward(p) { const dx = p.x - CAM.pos.x, dz = p.z - CAM.pos.z, l = Math.hypot(dx, dz); if (l < 2) return; const d = Math.min(MAXGO, l - 1.5), g = new THREE.Vector3(CAM.pos.x + dx / l * d, 0, CAM.pos.z + dz / l * d); corridorClamp(g); for (let k = 0; k < 40 && inBld(g.x, g.z); k++) { g.x -= dx / l * .8; g.z -= dz / l * .8; } WALK.goal = g; showGoal(g); }
addEventListener("keydown", e => { if (e.target.closest?.("input,textarea")) return; const k = e.key.toLowerCase(); KEYS.add(k); if (k === "escape") hidePanel(); });
addEventListener("keyup", e => KEYS.delete(e.key.toLowerCase()));
addEventListener("blur", () => KEYS.clear());
function tap(x, y) {
  if (QW.mode === "sky") { const k = START.sp?.pick(x, y) ?? -1; if (k >= 0) { START.sp.select(k); return; } let bi = -1, bd = 60; START.pins.forEach((p, i) => { p.head.getWorldPosition(_v); _v.project(camera); const sx = (_v.x + 1) / 2 * innerWidth, sy = (1 - _v.y) / 2 * innerHeight, d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) selectStart(bi); return; }
  if (QW.mode !== "walk") return;
  if (KASA.herd?.pickView(x, y)) return;   // 空中の 3D の窓に触れたら閉じる
  if (MY.L?.pick(x, y)) return;   // 自分の層（手渡された層を含む）に触れる
  if (KASA.herd) { const k = KASA.herd.pick(x, y); if (k) { touchKasane(k); return; } }   // かさねっこに触れる
  if (QW.mode === "walk" && QW.fliers?.pick(x, y, renderer.domElement)) return;   // 11-02：鳥に触れる
  if (QW.mode === "walk" && YO.y && YO.y.pick(x, y, renderer.domElement)) return;   // 依代に触れる
  const L = pickObj(x, y) || QA?.pick(x, y);
  if (L) { QA?.touch(L); { const k = QAK(L); if (k) { toast(k === "x.soil" ? "足もとの下（根と菌糸の模式）" : k === "sound" && QW.sunTimes ? (r => `この場所のきょうの日の出 ${r.rise}・日の入り ${r.set}（計算）`)(QW.sunTimes(35.918, 139.483)) : QAN(k));   /* 10-30：リズム＝その場所の周期（日の出・日の入り）を sound の中に */ if (k === "x.soil") QA?.soilOpen(CAM.pos.x, CAM.pos.z); } } const again = LASTM.L === L && performance.now() - LASTM.t < 25000 && !(NARR.L === L && NARR.sp) && L.kind !== "touch" && L.kind !== "sound";   // 10-29 設計：印を 1 回＝碧が語る、もう 1 回＝そちらへ歩く
    LASTM.L = L; LASTM.t = performance.now(); if (again) { L.glyph.getWorldPosition(_v); walkToward(_v); return; } openObj(L); return; }
  const g = goalAt(x, y); if (g) { WALK.goal = g; showGoal(g); }
}
function showGoal(p) { if (!WALK.ring) { WALK.ring = new THREE.Mesh(new THREE.RingGeometry(.28, .36, 40), new THREE.MeshBasicMaterial({ color: "#7fe3f7", transparent: true, opacity: .85, depthWrite: false })); WALK.ring.rotation.x = -Math.PI / 2; world.add(WALK.ring); } WALK.ring.material.opacity = .85; WALK.ring.position.set(p.x, groundY(p.x, p.z) + .06, p.z); WALK.ring.visible = false; /* 2026-12-09 本人：歩くときの光の輪は出さない */ }

/* ---------- かさねっこ（小さな環境エージェント）：層の地点のそばに、その層の色の子がいる（2026-10-23 本人「かさねっこを、川越と氷川にたくさん入れてください」）
   触れると、点の吹き出しで応え、碧がその地点の典拠つきの記録を訳して読む（いまの札と声の仕組み）。蔵や町家の角から覗く・層の地点へ案内する（一度したら、しばらく来ない）。
   歩くのは通りの上だけ（店蔵・町家・時の鐘の中には入らない）。遠くは描かず、起動のあと（降りてから）読む。部品＝web/kit/envAgents/kasane.js */
const KASA = { herd: null, p: null, cur: null, n: 0 };
function kasaBox(x, z, r = .25) {   // 店蔵・町家・時の鐘の箱の中か
  const inb = (cx, cz, yaw, hw, hd) => { const c = Math.cos(yaw), s = Math.sin(yaw), dx = x - cx, dz = z - cz, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < hw + r && Math.abs(lz) < hd + r; };
  for (const k of G.kura) if (Math.abs(k.x - x) < 14 && Math.abs(k.z - z) < 14 && inb(k.x, k.z, k.yaw, k.w / 2, k.dp / 2 + .9)) return true;
  for (const k of G.machi || []) if (Math.abs(k.x - x) < 14 && Math.abs(k.z - z) < 14 && inb(k.x, k.z, k.yaw, k.w / 2, k.dp / 2 + .6)) return true;
  if (KURA.tower && inb(KURA.tower.position.x, KURA.tower.position.z, KURA.tower.rotation.y, 2.4, 2.4)) return true;
  return false;
}
function kasaOk(x, z) { return (nearestOnLine(x, z, 6).dist < 5 || onNet(x, z, -.4)) && !kasaBox(x, z) && !inBld(x, z, .2); }   // 通りの中ほど（両側の建物の前まで出ない）
function kasaPeek(x, z) { return (nearestOnLine(x, z, 12).dist < 11 || onNet(x, z, 1.5)) && !kasaBox(x, z, .02); }   // 覗く所：建物の角のすぐ脇
function loadKasane() {
  /* 2026-11-27 本人「omiyaなど依代は全て表示しないで」＝依代・かさねっこは読まない（碧は残す） */ return; 
  if (KASA.p) return KASA.p;
  return KASA.p = (async () => {
    const M = await import("../kit/envAgents/kasane.js?v=b3qv");
    const herd = KASA.herd = new M.KasaneHerd({ scene: world, camera, groundAt: (x, z) => groundY(x, z) + .06, walkable: kasaOk, walkSurface: kasaPeek, hud: COLOR5, avoid: () => AOI.root?.visible ? AOI.root.position : null, scale: MOBILE ? 3.2 : 2.9, mobile: MOBILE, maxDist: MOBILE ? 32 : 40, max: 24,
      muted: () => !soundOn, minCamDist: MOBILE ? 2.4 : 2.6, viewTitle: a => a.data?.o?.title || a.data?.title || "", viewSafe: () => ({ left: MOBILE ? 118 : 250, top: MOBILE ? 176 : 80 }) });   // v3（2026-10-23 夜）：大きさは部品で前の 0.75 倍・鳴き声は「声と音」に従う・目の前に入りすぎない・窓は層の一覧にかけない
    const near = (x, z, Rm = 9) => { if (kasaOk(x, z)) return [x, z]; for (let r = .5; r <= Rm; r += .5) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (kasaOk(px, pz)) return [px, pz]; } return null; };
    // 物陰：通りに面した店蔵・町家の角（角から 0.35 m 内側を物陰の中心とみなす）
    const covers = [];
    for (const k of [...G.kura, ...(G.machi || [])]) { const c = Math.cos(k.yaw), s = Math.sin(k.yaw), hw = k.w / 2 - .35, hd = k.dp / 2 - .35;
      for (const [lx, lz] of [[hw, hd], [-hw, hd], [hw, -hd], [-hw, -hd]]) { const x = k.x + lx * c + lz * s, z = k.z - lx * s + lz * c; if (nearestOnLine(x, z, 11).dist < 10) covers.push({ x, z, r: .38 }); } }
    const coverNear = (x, z) => { let best = null, bd = 16; for (const c of covers) { const d = Math.hypot(c.x - x, c.z - z); if (d < bd && d > 2 && [0, 1, 2, 3, 4, 5, 6, 7].filter(i => kasaPeek(c.x + Math.cos(i * .785) * (c.r + .1), c.z + Math.sin(i * .785) * (c.r + .1))).length >= 2) { bd = d; best = c; } } return best; };
    const usedC = new Set(); let k = 0; const crowd = (x, z) => herd.agents.filter(a => Math.hypot(a.anchor.x - x, a.anchor.y - z) < 11).length >= 5;   // 時の鐘のまわりのように地点が集まる所は、5 体まで
    const objs = LAYER.objs.filter(L => L.kind !== "sho" || true).map(L => ({ L, d: nearestOnLine(L.o.x, L.o.z).d })).sort((a, b) => a.d - b.d);
    // 2026-10-23 本人「一人より、群れでわちゃわちゃしている方が可愛い」＝地点ごとに 3〜5 体の群れ（近くの地点の層の子も混ざる）。地点が集まる所は 12 m に一つの群れまで
    const centers = [];
    for (const { L } of objs) {
      // 2026-10-23 夜 本人「数が多すぎます」＝群れは 24 m に一つ・2〜3 体（全部で 70〜90 体）。本人「多少混ざって…メインとなるレイヤーが多く」＝およそ 7 割はその地点の層の色
      k++; const p = near(L.o.x, L.o.z); if (!p || centers.some(c => Math.hypot(c[0] - p[0], c[1] - p[1]) < 24)) continue; centers.push(p);
      const main = top5(L.layer), n = [2, 3, 2, 3, 3][k % 5], others = objs.map(o => o.L).filter(o => o !== L && Math.hypot(o.o.x - L.o.x, o.o.z - L.o.z) < 30), mem = [{ layer: main, data: L, target: { x: L.o.x, z: L.o.z } }];
      const lays = M.kasaneMix(main, n, { mix: .3, rnd: Math.random });
      for (let m = 1; m < n; m++) { const ly = lays[m], O = ly === main ? (others.find(X => top5(X.layer) === main && !mem.some(q => q.data === X)) || L) : others.find(X => top5(X.layer) === ly && !mem.some(q => q.data === X)); if (O) mem.push({ layer: top5(O.layer), data: O, target: { x: O.o.x, z: O.o.z } }); else mem.push({ layer: main, data: L, target: { x: L.o.x, z: L.o.z } }); }
      const G = herd.addGroup(mem, { x: p[0], z: p[1], radius: 2.6, role: k % 3 === 0 ? "watch" : "" }); for (const a of G.members) a.d = nearestOnLine(p[0], p[1]).d;
    }
    // 地点のない区間（本川越駅から夢通りなど）にも：通り全体の記録（台地の上の通り）の子と、生きもの（いきものメガネ）へ誘う子の群れを 34 m ごとに
    const daichi = LAYER.objs.find(L => L.o.id === "n_daichi"), endD = G.lineD[G.lineD.length - 1]; let g = 0;
    for (let d = 15; d < endD - 6 && daichi; d += 64) {
      if (herd.agents.some(a => a.d != null && Math.abs(a.d - d) < 36)) continue;
      const c = atD(d), side = (g % 2 ? 1 : -1) * 1.5, p = near(c.x + c.tz * side, c.z - c.tx * side, 4); if (!p) continue; g++;
      const mem = [{ layer: "nature", data: daichi }, { layer: "nature", data: daichi }, { layer: "sight", data: { sightPick: true } }];
      const G2 = herd.addGroup(mem, { x: p[0], z: p[1], radius: 2.6, role: g % 3 === 0 ? "watch" : "" }); for (const a of G2.members) a.d = d;
    }
    // 2026-10-25 裏路地・並行する道にも（本人「裏路地に入っても体験が続くように」）：道筋 A から 30 m より離れた歩ける道に、およそ 90 m に一つの群れ（近くの地点の層の子と、生きものへ誘う子）。多くしすぎない（22 群れまで）
    if (NET.segs) { const S = NET.segs, pts = []; for (let s = 0; s < S.length; s += 5) { const L = Math.hypot(S[s + 2] - S[s], S[s + 3] - S[s + 1]); for (let t = 0; t < L; t += 30) { const x = S[s] + (S[s + 2] - S[s]) * t / L, z = S[s + 1] + (S[s + 3] - S[s + 1]) * t / L; if (x > -330 && x < 640 && z > -470 && z < 700 && nearestOnLine(x, z, 31).dist > 30) pts.push([x, z]); } }
      let ng = 0; for (const [x, z] of pts) { if (ng >= 22) break; if (herd.agents.some(a => Math.hypot(a.anchor.x - x, a.anchor.y - z) < 90)) continue; const p = near(x, z, 3); if (!p) continue;
        let O = null, od = 160; for (const L of LAYER.objs) { const d = Math.hypot(L.o.x - p[0], L.o.z - p[1]); if (d < od && L.kind === "rec") { od = d; O = L; } }
        const mem = [O ? { layer: top5(O.layer), data: O, target: { x: O.o.x, z: O.o.z } } : { layer: "nature", data: daichi }, { layer: "nature", data: daichi }, { layer: "sight", data: { sightPick: true } }];
        const G3 = herd.addGroup(mem, { x: p[0], z: p[1], radius: 2.2, role: ng % 2 ? "watch" : "" }); ng++; } }
    KASA.n = herd.agents.length; QW.KASA = KASA; herd.setLayers(LAYER.worn);
    await herd.load();
  })().catch(e => console.warn("かさねっこ：", e?.message ?? e));
}
function touchKasane(a) {
  KASA.herd.openView = () => { };   // 2026-10-27 本人「依代に触れたときの 3D の表示はやめる」＝字幕と碧の声・短い音と小さな動きだけで応える
  KASA.cur = a; KASA.herd.touch(a, () => { if (KASA.cur !== a || QW.mode !== "walk") return; if (a.data?.sightPick) { KASA.herd.release(a); KASA.cur = null; openSightChooser(); return; } openObj(a.data); inviteLayer(a); KASA.cur = a; a.state = "focus"; a.focusTo = new THREE.Vector2(camera.position.x, camera.position.z);
    if (AOI.m) { const p = a.center(new THREE.Vector3()); AOI.focus = p; AOI.m.lookAt(p); setTimeout(() => { if (AOI.focus === p) { AOI.focus = null; AOI.m?.lookAt(camera.position.clone()); } }, 1600); } });
}

/* ---------- 自分の層（環世界 2.0：訪れる人が自分の意思で層を置く・端末の中だけ・手渡し）。部品＝web/kit/mylayer.js（_共通3D/kit/mylayer.js の写し） ---------- */
const MY = QW.MY = { L: null };
function loadMyLayer() { if (MY.L || MY.p) return MY.p; return MY.p = import("../kit/mylayer.js?v=2qv").then(async M => { MY.L = new M.MyLayers({ THREE, scene: world, camera, place: "kawagoe", groundAt: (x, z) => groundY(x, z), here: () => { const y = CAM.yaw + CAM.look; return { x: CAM.pos.x - Math.sin(y) * 3.4, z: CAM.pos.z - Math.cos(y) * 3.4 }; }   /* 目の前 3.4 m に置く */, colors: COLOR5, toast }); await MY.L.load(); return MY.L; }).catch(e => { console.warn("自分の層：", e?.message ?? e); MY.p = null; }); }
function inviteLayer(a) {   // 触れたかさねっこが「この場所に層を置く？」と誘う
  const ex = $("#pExp"); if (!ex) return; ex.hidden = false; const b = document.createElement("button"); b.className = "ml-btn"; b.textContent = "この場所に、あなたの層を置く？"; b.style.borderColor = COLOR5[top5(a.layer)] || ""; 
  b.addEventListener("click", async () => { const L = await loadMyLayer(); if (!L) return; const c = { center: v => a.center(v) }; hidePanel(); L.offer(c); }); ex.appendChild(b);
}
$("#myBtn")?.addEventListener("click", async () => { unlockAudio(); hidePanel(); const L = await loadMyLayer(); L?.openPlace(); });

/* ---------- いきものメガネ：いまいる所で、生きものの身体に入れ替わる（動くのは見る人の操作だけ） ---------- */
const SIGHT = { sp: null, post: null, fwd: false };
function openSightChooser() {
  const box = $("#sightList"); box.innerHTML = "";
  for (const sp of C.sight) { const b = document.createElement("button"); b.className = "spBtn"; b.type = "button"; b.innerHTML = `<span class="sk">${sp.en}</span><span class="sn">${sp.name}</span><span class="sl">${sp.lead}</span>`; b.addEventListener("click", () => { $("#sightBox").hidden = true; enterSight(sp); }); box.appendChild(b); }
  $("#sightBox").hidden = false;
}
function enterSight(sp) {
  if (QW.mode === "sky" || QW.mode === "descend") { const a = stAt(C.starts[Math.max(0, START.sel)]); CAM.pos.set(a.x, groundY(a.x, a.z) + EYE, a.z); CAM.yaw = stYaw(C.starts[Math.max(0, START.sel)]); hideSkyUI(); }
  hidePanel(); stopVoice(); hideWalkUI(); hideFlyUI(); exitSight(true);
  SIGHT.sp = sp; const p = CAM.pos.clone(); p.y = groundY(p.x, p.z) + sp.eye + (sp.eye < .5 ? .1 : 0); CAM.look = 0; CAM.pitch = sp.move === "fly" ? -.25 : .05;
  setMode("descend"); tweenTo(p, CAM.yaw, CAM.pitch, 1.6, () => { CAM.pos.copy(p); setMode("sight"); setupSightLook(sp); showSightUI(sp); showBody(sp); camera.fov = sp.fov; camera.updateProjectionMatrix(); speakLines(sp.lines, null); });
}
/* 生きものの後ろ姿（walk 氷川と同じ見せ方）：肩越しに、斜め後ろの少し上から。見え方の置きかえ（色の差）の外に、くっきり重ねる。
   3D は mitsulab の自作（_dev/sight_models/：形と色は図鑑の記録で確かめた・遠く用の形） */
const BODY = QW.BODY = { id: null, m: null, scene: null, mixer: null, acts: {}, cur: null, last: new THREE.Vector3(), spd: 0 };
const BODY_D = { isohiyo: { f: "isohiyodori", dd: .5, dn: .26, dy: .8, main: "fly" }, hakusekirei: { f: "hakusekirei", dd: .34, dn: .08, dy: .65, main: "walk", idle: "perch" } };
function showBody(sp) {
  hideBody(); const D = BODY_D[sp.id]; if (!D) return; BODY.id = sp.id; const id = sp.id;
  fetch(`web/sight/${D.f}_far.glb?v=2`).then(r => r.arrayBuffer()).then(buf => { const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); return ld.parseAsync(buf, "web/sight/"); }).then(g => {
    if (BODY.id !== id) return;
    if (!BODY.scene) { BODY.scene = new THREE.Scene(); BODY.scene.add(new THREE.HemisphereLight("#dfe9ff", "#4d4636", 1.4)); const s = new THREE.DirectionalLight("#fff1dc", 2.4); s.position.set(-.6, 1, .3); BODY.scene.add(s); }
    BODY.scene.environment = scene.environment;
    const o = g.scene; o.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); BODY.scene.add(o); BODY.m = o;
    BODY.mixer = new THREE.AnimationMixer(o); BODY.acts = {}; for (const c of g.animations) BODY.acts[c.name] = BODY.mixer.clipAction(c);
    BODY.cur = null; playBody(D.main, 0); BODY.last.copy(camera.position);
  }).catch(e => console.warn("body", e));
}
function playBody(n, fade = .35) { const a = BODY.acts[n]; if (!a || BODY.cur === a) return; a.reset().play(); if (BODY.cur) BODY.cur.crossFadeTo(a, fade, false); BODY.cur = a; }
function hideBody() { BODY.id = null; if (BODY.m) { BODY.mixer?.stopAllAction(); BODY.m.traverse(m => { if (m.isMesh) { m.geometry.dispose(); for (const mt of [].concat(m.material)) { for (const k in mt) if (mt[k]?.isTexture) mt[k].dispose(); mt.dispose(); } } }); BODY.m.removeFromParent(); BODY.m = null; } }
function stepBody(dt) {
  const sp = SIGHT.sp, D = sp && BODY_D[sp.id]; if (!BODY.m || !D || QW.mode !== "sight") return;
  const vyaw = CAM.yaw + CAM.look, cp = camera.position, o = BODY.m, fx = -Math.sin(vyaw), fz = -Math.cos(vyaw);
  o.position.set(cp.x + fx * D.dd, cp.y - D.dn, cp.z + fz * D.dd);
  if (sp.move === "walk") o.position.y = groundY(o.position.x, o.position.z) + .1;   // 道の面（地形より少し上）に立つ
  o.rotation.set(0, vyaw + Math.PI + D.dy, 0);
  const spd = cp.distanceTo(BODY.last) / Math.max(dt, 1e-3); BODY.last.copy(cp); BODY.spd += (spd - BODY.spd) * Math.min(1, dt * 4);
  playBody(D.idle && BODY.spd < .12 ? D.idle : D.main); BODY.mixer.update(dt);
}
function renderBody() { if (!BODY.m || !BODY.scene || QW.mode !== "sight") return; const ac = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); renderer.render(BODY.scene, camera); renderer.autoClear = ac; }
function exitSight(quiet = false) {
  if (!SIGHT.sp) return; teardownSightLook(); hideBody(); SIGHT.sp = null; camera.fov = 66 /* 11-03 sight と同じ画角 */; camera.updateProjectionMatrix(); $("#sightUI").hidden = true; $("#sUpDn").hidden = true;
  if (quiet) return; stopVoice(); setMode("descend"); const p = CAM.pos.clone(); p.y = groundY(p.x, p.z) + EYE; corridorClamp(p);
  tweenTo(p, CAM.yaw + CAM.look, -.04, 1.4, () => { CAM.pos.copy(p); CAM.yaw += CAM.look; CAM.look = 0; CAM.pitch = -.04; setMode("walk"); showWalkUI(); aoiArrive(); const fr = SIGHT.from; SIGHT.from = null; const t2 = fr ? `いま見た「${fr.o.title}」のあたりを、人の目でもう一度見てみましょう。` : null; speakLines(t2 ? [C.back, { t: t2, tc: t2 }] : [C.back], null); });   /* 10-29：生きものの目から戻ったら、同じ場所を人の目で見なおす一言 */
}
function setupSightLook(sp) {
  const s = renderer.getDrawingBufferSize(new THREE.Vector2()), rt = new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples: MOBILE ? 0 : 4 });
  const mat = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: rt.texture }, mode: { value: sp.mode } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform int mode; varying vec2 vUv;
      void main(){ vec2 uv=vUv; vec3 c;
        if(mode==1){ vec2 q=uv-.5; uv=.5+q*(1.-.06*dot(q,q)); c=texture2D(tDiffuse,uv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c=max(vec3(0.),mix(vec3(l),c,1.+.35*smoothstep(.06,.22,sat))); float sk=smoothstep(.45,.9,uv.y)*smoothstep(.0,.18,c.b-c.r)*smoothstep(.25,.75,l); c+=vec3(.42,.1,.62)*sk*.45; }   // 2026-10-24 紫外の手がかり（模式）：空の散乱光は紫外を多くふくむ、を紫で重ねる。紫外は測っていない   // 色の差の広げ方：色みのある所だけ（灰色の屋根を青緑にしない）   // 鳥：色どうしの差を広げる（四種類の単錐体の模式＝人の目への置きかえ）
        else c=texture2D(tDiffuse,uv).rgb;
        float v=smoothstep(.95,.35,length(vUv-.5)); c*=mix(.74,1.,v); gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, depthTest: false, depthWrite: false });
  mat.toneMapped = true; const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; const ps = new THREE.Scene(); ps.add(quad);
  SIGHT.post = { rt, mat, ps, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}
function teardownSightLook() { if (SIGHT.post) { SIGHT.post.rt.dispose(); SIGHT.post.mat.dispose(); SIGHT.post = null; } }
function resizePost() { if (!SIGHT.post) return; const s = renderer.getDrawingBufferSize(new THREE.Vector2()); SIGHT.post.rt.setSize(s.x, s.y); }
function stepSight(dt) {
  const sp = SIGHT.sp; if (!sp) return;
  if (sp.move === "fly") {
    const f = SIGHT.fwd || KEYS.has("w") || KEYS.has("arrowup") ? 1 : 0, turn = (KEYS.has("a") || KEYS.has("arrowleft") ? 1 : 0) - (KEYS.has("d") || KEYS.has("arrowright") ? 1 : 0); CAM.yaw += turn * dt * 1.1;
    const yaw = CAM.yaw + CAM.look; CAM.pos.x += -Math.sin(yaw) * f * sp.speed * dt; CAM.pos.z += -Math.cos(yaw) * f * sp.speed * dt;
    const up = (FLY.up || KEYS.has("r") ? 1 : 0) - (FLY.down || KEYS.has("f") ? 1 : 0); const g = groundY(CAM.pos.x, CAM.pos.z); CAM.pos.y = Math.max(g + 3, Math.min(g + 40, CAM.pos.y + up * 4 * dt));
    const n = nearestOnLine(CAM.pos.x, CAM.pos.z); if (n.dist > 90 && !(NET.segs && netNear(CAM.pos.x, CAM.pos.z, 60).dist < 60)) { const a = atD(n.d), k = 90 / n.dist; CAM.pos.x = a.x + (CAM.pos.x - a.x) * k; CAM.pos.z = a.z + (CAM.pos.z - a.z) * k; }
    camera.position.copy(CAM.pos); camera.quaternion.setFromEuler(new THREE.Euler(CAM.pitch, yaw, 0, "YXZ"));
  } else { WALK.hold = SIGHT.fwd; stepWalk(dt, sp.eye, sp.speed); }
}
function showSightUI(sp) { $("#sEn").textContent = sp.en; $("#sName").textContent = sp.name; $("#sLead").textContent = sp.lead; if (sp.mode === 1) $("#sLead").insertAdjacentHTML("beforeend", '<br><span class="smodel">紫は紫外の手がかりの模式（紫外は測っていません）</span>'); $("#sightUI").hidden = false; $("#sUpDn").hidden = false; $("#sUp").hidden = $("#sDown").hidden = sp.move !== "fly"; }
$("#sWhy").addEventListener("click", () => { const sp = SIGHT.sp; if (!sp) return; openPanel({ color: GL.sight.color, layer: `${String(layerNo("sight")).padStart(2, "0")}　いきものメガネ`, title: sp.name + "の手がかり", lines: (sp.body || []).map(t => ({ t: String(t) })), more: sp.body,   /* 10-29：「手がかりと出典」は、入るときの一言でなく手がかりの本文を碧が語る */ note: sp.note, src: sp.src, how: "研究の一般論と記録（模式）" }); });
$("#sBack").addEventListener("click", () => exitSight());

/* ---------- ききみみヘッドホン：記録から組み立てた時の鐘（③ 再現音・④ 詩の音） ---------- */
let BELL = null;
function bell() { if (!BELL) BELL = new BellSynth(); BELL.resume(); return BELL; }
function openSound(L, no) {
  const it = L.o, g = GL.sound; setTimeout(wvPatch, 30);
  if (it.kind === "far") {   // 遠くの音の道しるべ
    const c = it.cl; openPanel({ color: g.color, layer: no, title: it.title, lines: [{ t: `${c.nm}の音は、ここから${it.dir}へ約 ${it.m} m。歩く道からは遠くて届かないので、空から近づくと聞こえます。` }], more: ["その場所の音：" + c.list.map(s => s.title).join("・")], how: "", buttons: [{ label: "空から近づく", primary: true, run: () => flyOver(c) }] });
    return;
  }
  const run = () => { if (!soundOn) { toast("声と音がオフです（メニュー）"); return; } stopVoice(); const b = bell(); const dist = KURA.tower ? Math.hypot(KURA.tower.position.x - camera.position.x, KURA.tower.position.z - camera.position.z) : 0;
    if (it.kind === "kokonotsu") b.sequence(Array.from({ length: 9 }, (_, i) => i * 5), { dist });
    else if (it.kind === "hayagane") b.sequence([0, 1.1, 2.2, 4.4, 5.5, 6.6, 8.8, 11, 11.6, 12.2, 12.8, 13.4, 14, 14.6, 15.2, 15.8], { dist, hard: true });
    else if (it.kind === "cars") { SW.play("cars"); showTag(it.label, 13); return; }
    else if (it.kind === "amb") { AMB.play(it.spot); return; }
    else { b.sequence([0, 7, 14], { dist }); WAVE.start(); }
    showTag(it.label, it.kind === "kokonotsu" ? 44 : it.kind === "hayagane" ? 20 : 22); };
  if (it.kind === "amb") {   // 町に置いた音：声では読まず、触れたらすぐ鳴らす。題と出どころを小さく添える
    const sp = it.spot, ses = sp.amb && (sp.amb.months || sp.amb.hours) ? [`近づくと鳴る季節と時刻：${sp.amb.months ? sp.amb.months.join("・") + " 月" : "通年"}${sp.amb.hours ? `・${sp.amb.hours[0]} 時〜${sp.amb.hours[1]} 時` : ""}（それ以外は触れたときだけ）`] : [];
    openPanel({ color: g.color, layer: no, title: it.title, lines: [{ t: sp.how }], more: [...ses], src: sp.src, ll: it.ll, how: sp.label.split("（")[0], buttons: [{ label: "鳴らす", primary: true, run }, { label: "止める", run: () => AMB.stop() }] });
    const e = document.createElement("p"); e.className = "sndSrc"; e.textContent = `${sp.label}　音：${sp.who}`; $("#pBody").appendChild(e);
    run(); return;
  }
  openPanel({ color: g.color, layer: no, title: it.title, lines: it.lines, more: [it.label, it.how], src: it.src, ll: it.ll, how: it.label.split("（")[0], buttons: [{ label: "鳴らす", primary: true, run }, { label: "止める", run: () => { BELL?.stop(); WAVE.stop(); } }] });
  speakLines(it.lines, L, { done: run });
}
/* 2026-10-24 本人「ききみみヘッドホン を増やす・音の体験を増やす」
   ・歩くと足音が変わる（車道のアスファルト／歩道の平板。壁の近くでは壁から返る音）・通りの車の地点（近づくと鳴る）。どちらも録音ではなく、その場で組み立てる模式 */
function extraSounds() {
  if (C.sound.some(s => s.id === "x_car1")) return;
  const ll = (x, z) => [+(G.origin[1] + x / G.kx).toFixed(7), +(G.origin[0] - z / G.ky).toFixed(7)];
  const side = (d, off) => { const a = atD(d); return { x: a.x - a.tz * off, z: a.z + a.tx * off }; };
  [[990, "仲町交差点"], [1330, "一番街"], [1440, "札の辻"]].forEach(([d, nm], i) => { const p = side(d, 6);
    C.sound.push({ id: "x_car" + (i + 1), kind: "cars", r: 0, ar: 46, every: 8, title: `${nm}の車`, x: p.x, z: p.z, ll: ll(p.x, p.z),
      label: "③ 再現音（通りを行き交う車を、風を切る音から組み立てた模式。台数とタイミングは模式）", how: `${nm}を通る車が、近づいて遠ざかる音を、その場で組み立てています。実際の台数ではありません。`, lines: [], src: [] }); });
  SW.zones = C.sound.filter(s => s.kind === "cars").map(s => ({ id: s.id, x: s.x, z: s.z, r: s.ar, every: s.every, label: s.label, it: s }));
  // 2026-10-24 本人「歴史や文化、自然などに関連する音をたくさん配置してください」→ 町に置いた音（sounds.js）
  const spots = SPOTS.map(s => { const a = s.at; let x, z;
    if (a.ll) { x = (a.ll[1] - G.origin[1]) * G.kx + (a.dx || 0); z = -(a.ll[0] - G.origin[0]) * G.ky + (a.dz || 0); }
    else if (a.d != null) ({ x, z } = side(a.d, a.s || 0)); else ({ x, z } = a);
    return { ...s, x: +x.toFixed(2), z: +z.toFixed(2) }; });
  for (const s of spots) C.sound.push({ id: s.id, kind: "amb", spot: s, title: s.title, x: s.x, z: s.z, ll: ll(s.x, s.z), label: s.label, how: s.how, lines: [], src: s.src });
  AMB.setSpots(spots);
  // 2026-10-25 歩く道から遠い音（喜多院・川越氷川神社・新河岸川。約 500 m 先）：道のいちばん近い所に「その音へ」の札を置き、触れると空から近づける（遠すぎて歩く道からは聞こえない、をそのまま言う）
  const PLACE = { h_kitain: "喜多院", n_aburazemi: "喜多院", n_kogera: "喜多院", c_furin: "川越氷川神社", c_suzu: "川越氷川神社", n_sagi: "新河岸川", n_ogawa: "新河岸川" };
  const far = spots.map(s => ({ s, n: nearestOnLine(s.x, s.z) })).filter(o => o.n.dist > 90 && !(NET.segs && netNear(o.s.x, o.s.z, 60).dist < 45)), CL = [];   // 2026-10-25 裏路地・喜多院への道を歩けるようにした＝歩いて近づける音には札を出さない
  for (const o of far) { const nm = PLACE[o.s.id] || o.s.title; let c = CL.find(c => c.nm === nm && Math.hypot(c.x - o.s.x, c.z - o.s.z) < 150); if (!c) CL.push(c = { nm, x: 0, z: 0, list: [] }); c.list.push(o.s); c.x = c.list.reduce((a, s) => a + s.x, 0) / c.list.length; c.z = c.list.reduce((a, s) => a + s.z, 0) / c.list.length; }
  const DIR = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
  CL.forEach((c, i) => { const n = nearestOnLine(c.x, c.z), a = atD(n.d), dx = c.x - a.x, dz = c.z - a.z, L = Math.hypot(dx, dz), m = Math.round(L / 50) * 50;
    const dir = DIR[Math.round(((Math.atan2(dx, -dz) * 180 / Math.PI) + 360) % 360 / 45) % 8], px = a.x + dx / L * 5, pz = a.z + dz / L * 5;
    C.sound.push({ id: "x_far" + (i + 1), kind: "far", cl: c, title: `${c.nm}の音へ（${dir}へ約 ${m} m）`, x: px, z: pz, ll: ll(px, pz), dir, m, label: "道しるべ（遠くの音の場所）", how: "", lines: [], src: [] }); });
}
function surfAt(x, z) { const n = nearestOnLine(x, z, 15).dist; if (n < 3.2) return "asphalt"; if (n > 14 && NET.segs) { const q = netNear(x, z, 20); return q.hw > 4 && q.dist > q.hw - 2.3 ? "tile" : "asphalt"; } return "tile"; }   // 道の中ほどは車道のアスファルト、端は歩道の平板（模式）
function inKura(x, z) { for (const k of [...G.kura, ...(G.machi || [])]) { if (Math.abs(k.x - x) > 14 || Math.abs(k.z - z) > 14) continue; const c = Math.cos(k.yaw), s = Math.sin(k.yaw), dx = x - k.x, dz = z - k.z; if (Math.abs(dx * c - dz * s) < k.w / 2 && Math.abs(dx * s + dz * c) < k.dp / 2) return true; } return false; }
function inPolyA(R, x, z) { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function inKuraR(x, z, r) { for (const k of [...G.kura, ...(G.machi || [])]) { if (Math.abs(k.x - x) > 14 || Math.abs(k.z - z) > 14) continue; const c = Math.cos(k.yaw), s = Math.sin(k.yaw), dx = x - k.x, dz = z - k.z; if (Math.abs(dx * c - dz * s) < k.w / 2 + r && Math.abs(dx * s + dz * c) < k.dp / 2 + r) return true; } return false; }
function solidAt(x, z, r = .35) {   /* 11-03 当たり判定（軽い簡易コライダー）：建物の輪郭・蔵と町家の箱・時の鐘の足もと。碧・依代・見る人（カメラ）が通り抜けない */
  if (inBld(x, z, r)) return true; if (G?.kura && inKuraR(x, z, r)) return true;
  const b = G?.bell; if (b?.ring && Math.abs(b.x - x) < 12 && Math.abs(b.z - z) < 12) { if (inPolyA(b.ring, x, z) || inPolyA(b.ring, x + r, z) || inPolyA(b.ring, x - r, z) || inPolyA(b.ring, x, z + r) || inPolyA(b.ring, x, z - r)) return true; }
  return false;
}
QW.solidAt = solidAt;
function slideOut(p, px, pz, r) { if (!solidAt(p.x, p.z, r) || solidAt(px, pz, r)) return false; if (!solidAt(p.x, pz, r)) p.z = pz; else if (!solidAt(px, p.z, r)) p.x = px; else { p.x = px; p.z = pz; } return true; }   // 壁に当たったら、壁に沿ってすべる
const WALLD = { t: 0, v: null };
function wallDist(x, z) {   // いちばん近い壁まで（1 m きざみ・7 m まで）
  for (let r = 1; r <= 7; r++) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (inBld(px, pz, 0) || inKura(px, pz)) return r; }
  return null;
}
const SW = makeSoundWalk({ ctx: () => BELL?.ac || null, out: () => BELL.out, on: () => soundOn && LAYER.worn.includes("sound") && (QW.mode === "walk" || QW.mode === "sight"), duck: () => voiceQ ? .5 : 1,
  tag: (id, label, zn) => showTag(zn ? zn.label : `再現音（${label}）`, 4) });
QW.SW = SW; QW.surfAt = () => surfAt(CAM.pos.x, CAM.pos.z);
const AMB = makeAmbience({ ctx: () => BELL?.ac || null, out: () => BELL.out, ver: VER, get bell() { return G?.bell; },
  on: cat => soundOn && LAYER.worn.includes("sound") && LAYER.worn.includes(cat === "nature" ? "nature" : "culture"), duck: () => voiceQ ? .35 : 1,
  tag: (sp, opt = {}) => showTag(opt.clock ? `${opt.clock} 時。時の鐘が鳴る時刻です` : sp.title, opt.clock ? 22 : 6, `${sp.label}　音：${sp.who}`) });
QW.AMB = AMB;
function stepSoundWalk(dt) {
  if ((WALDT.t -= dt) < 0 && QW.mode === "walk") { WALDT.t = .3; WALLD.v = wallDist(CAM.pos.x, CAM.pos.z); }
  const cp = camera.position; SW.update(dt, { x: cp.x, z: cp.z, yaw: CAM.yaw + CAM.look, moving: WALK.moving && QW.mode === "walk", surface: QW.mode === "walk" ? surfAt(CAM.pos.x, CAM.pos.z) : null, wall: WALLD.v });
  AMB.update(dt, { x: cp.x, z: cp.z, h: QW.mode === "fly" ? Math.max(0, cp.y - groundY(cp.x, cp.z) - EYE) : 0, yaw: CAM.yaw + CAM.look, active: QW.mode === "walk" || QW.mode === "sight" || QW.mode === "fly" });   // 空を飛んでいるときは、川や杜の上を通ると聞こえる
}
const WALDT = { t: 0 };
function showTag(t, sec, sub) { const e = $("#sndTag"), k = sub || t; e.textContent = String(t).replace(/^[①-④]\s*/, "");   /* 11-05 番号の札をやめ、ふつうの一行に */ if (sub) { const s = document.createElement("small"); s.textContent = String(sub).replace(/^[①-④]\s*/, ""); e.appendChild(s); }
  e.dataset.k = k.startsWith("④") ? "poem" : k.startsWith("③") ? "re" : k.startsWith("②") ? "else" : "rec"; e.hidden = false; clearTimeout(e._t); const capOn = () => { const c = document.getElementById("caption"); return c && !c.hidden; }; let late = false; const end = () => { if (capOn()) { late = true; e._t = setTimeout(end, 400); return; } if (late) { late = false; e._t = setTimeout(end, 4000); return; } e.hidden = true; }; e._t = setTimeout(end, sec * 1000); }   /* 11-05 採点：字幕が出ているあいだ札は隠れる→字幕が消えたあと 4 秒出し直す */
/* 12-12 ききみみヘッドホン：鐘が鳴ると町の色が沈み、音の届いた所から蔵の壁と道が色をとりもどして立ちあがる（音の広がりの模式・遅く見せている）。
   町の材質に、鐘からの距離で色を沈める数行を足す（鐘の札をひらいたときに一度だけ。押してからの遅れを作らない）。 */
const WV = { c: { value: new THREE.Vector3() }, r: { value: -1 }, on: { value: 0 }, done: false };
function wvPatch() { if (WV.done) return; WV.done = true; const seen = new Set();
  world.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; for (const m of [].concat(o.material)) { if (!m || seen.has(m) || m.isShaderMaterial || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshPhongMaterial)) continue; seen.add(m);
    const ob = m.onBeforeCompile, ok = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) { ob && ob.call(this, sh, r); sh.uniforms.wvC = WV.c; sh.uniforms.wvR = WV.r; sh.uniforms.wvOn = WV.on;
      sh.vertexShader = "varying vec3 vWv;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvWv = (modelMatrix * q).xyz; }");
      sh.fragmentShader = "uniform vec3 wvC; uniform float wvR, wvOn; varying vec3 vWv;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", "if (wvOn > .001) { float dd = distance(vWv.xz, wvC.xz), lum = dot(gl_FragColor.rgb, vec3(.299, .587, .114)), ins = 1. - smoothstep(wvR - 3., wvR + .5, dd); vec3 sunk = vec3(lum) * vec3(.84, .88, .97) + vec3(.035, .04, .05); vec3 c = mix(sunk, gl_FragColor.rgb * 1.12 + vec3(.02, .015, .0), ins); float bd = (exp(-pow((dd - wvR) / 1.3, 2.)) + .4 * exp(-pow((dd - wvR + 7.) / 1.1, 2.)) + .18 * exp(-pow((dd - wvR + 14.) / 1., 2.))) * (1. - smoothstep(4., 22., vWv.y - wvC.y + 10.)); c += vec3(1., .86, .6) * bd * .85; gl_FragColor.rgb = mix(gl_FragColor.rgb, c, wvOn); }\n#include <dithering_fragment>"); };
    m.customProgramCacheKey = function () { return (ok ? ok.call(this) : "") + "|wv"; }; m.needsUpdate = true; } }); }
const WAVE = { rings: [], on: false, t0: 0,
  start() { this.stop(); wvPatch(); this.on = true; this.t0 = performance.now() / 1000; },
  stop() { this.on = false; WV.on.value = 0; for (const r of this.rings) world.remove(r); this.rings.length = 0; },
  step() { if (!this.on || !KURA.tower) return; const t = performance.now() / 1000 - this.t0;
    for (const k of [0, 7, 14]) { const age = t - k; let r = this.rings[k / 7]; if (age < 0) continue;
      if (!r) { r = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 128), new THREE.MeshBasicMaterial({ color: "#8fb6dc", transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); r.rotation.x = -Math.PI / 2; r.position.set(KURA.tower.position.x, KURA.bellY - 2, KURA.tower.position.z); world.add(r); this.rings[k / 7] = r; }
      const R = age * 340 * .25 + 1; r.scale.setScalar(R); r.material.opacity = Math.max(0, .7 * (1 - age / 8)); WV.r.value = R; }
    WV.c.value.set(KURA.tower.position.x, KURA.bellY ?? KURA.tower.position.y, KURA.tower.position.z); WV.on.value = Math.min(1, t / .25) * (1 - Math.min(1, Math.max(0, (t - 21) / 3)));
    if (t > 24) this.stop(); } }; QW.WAVE = WAVE;

/* ---------- さわれるグローブ：触れると、振動と音で手ざわり（iPhone は震えないので、光の輪と音） ---------- */
const TOUCH = { stop: null };
function openTouch(L, no) {
  const it = L.o, g = GL.touch, M = kuraMats(TL, MOBILE);
  const pad = document.createElement("div"); pad.className = "tpad"; pad.style.cssText = "position:relative;height:180px;border:1px solid var(--ml-line-2);margin:8px 0;touch-action:none;overflow:hidden;background-size:cover";
  const img = it.tex === "kawara" ? M.tileCanvas.toDataURL() : `web/tex/${it.tex === "plaster" ? "plaster_c" : it.tex === "bronze" ? "bronze_c" : "wood_c"}.webp`;
  pad.style.backgroundImage = `url(${img})`; if (it.tex === "plaster") pad.style.filter = "brightness(.28) contrast(1.4)";
  pad.innerHTML = `<span style="position:absolute;left:10px;bottom:8px;font-size:12px;color:#d4edf4;text-shadow:0 1px 3px #000">指でなぞる</span>`;
  let ac = null, src = null, flt = null, gn = null, last = null;
  const start = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (src) return; const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    src = ac.createBufferSource(); src.buffer = b; src.loop = true; flt = ac.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = { plaster: 2600, kawara: 900, bronze: 3800, wood: 1300 }[it.tex]; flt.Q.value = it.tex === "bronze" ? 6 : 1.2; gn = ac.createGain(); gn.gain.value = 0; src.connect(flt).connect(gn).connect(ac.destination); src.start(); };
  const move = e => { if (!soundOn) return; start(); const r = pad.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const sp = last ? Math.hypot(x - last[0], y - last[1]) : 0; last = [x, y];
    const bump = it.tex === "kawara" ? Math.abs(Math.sin(x / r.width * Math.PI * 2 * 4)) : it.tex === "wood" ? Math.abs(Math.sin(y / r.height * Math.PI * 8)) : .5;
    gn.gain.setTargetAtTime(Math.min(.5, sp * .02) * (it.tex === "plaster" ? .5 : 1) * (.5 + bump * .5), ac.currentTime, .02);
    if (sp > 3) try { navigator.vibrate?.(it.tex === "plaster" ? 4 : it.tex === "bronze" ? 2 : Math.round(4 + bump * 10)); } catch { } };
  const up = () => { last = null; if (gn) gn.gain.setTargetAtTime(0, ac.currentTime, .05); if (it.tex === "bronze" && soundOn) { stopVoice(); bell().strike(0, { gain: .5 }); } };
  pad.addEventListener("pointerdown", e => { pad.setPointerCapture(e.pointerId); move(e); }); pad.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") move(e); }); pad.addEventListener("pointerup", up); pad.addEventListener("pointercancel", up);
  TOUCH.stop = () => { try { src?.stop(); ac?.close(); } catch { } src = null; TOUCH.stop = null; };
  openPanel({ color: g.color, layer: no, title: it.title, lines: it.lines, more: (it.more || []).concat(it.tex === "bronze" ? ["指を離すと、組み立てた鐘の音が一つ鳴ります（③ 再現音。録音ではありません）。"] : []), src: it.src, ll: it.ll, how: "記録と模式（手ざわりと音は、その場で組み立てたもの）", pad });
  if (QW.mode === "walk") floatPad(pad, L);   // 10-28 晩：歩いたまま触れる板
  speakLines(it.lines, L, { narr: true });
}

/* ---------- 書：上原光瑛の書を通りに浮かべる（共通部品 sho3d.js）。近づくと粒にほどけ、音が鳴る ---------- */
let PAPER = null;
function paperTex() {   // 書の後ろの、和紙のような淡い光（中ほどは明るく、ふちへ消える）
  if (PAPER) return PAPER; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(250,246,236,.95)"); g.addColorStop(.55, "rgba(246,240,226,.72)"); g.addColorStop(1, "rgba(246,240,226,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  PAPER = new THREE.CanvasTexture(c); PAPER.colorSpace = THREE.SRGBColorSpace; return PAPER;
}
const SHO = { mod: null, loading: null, live: {} }, SHO_W = 5.2;   // 書の幅 m（2026-10-24 本人「sho をもっと大きく、目立つように」2.2 → 5.2）
function loadShoMod() { return SHO.loading ||= import("../sho/sho3d.js").then(m => { SHO.mod = m; return m; }).catch(e => console.warn("sho", e)); }
function stepSho(dt) {
  const on = LAYER.worn.includes("sound") && (QW.mode === "walk" || QW.mode === "fly"), cp = camera.position, t = performance.now() / 1000;
  for (const it of C.sho) {
    const dist = Math.hypot(it.x - cp.x, it.z - cp.z), want = on && dist < 120, S = SHO.live[it.id];
    if (want && !S) { if (!SHO.mod) { loadShoMod(); continue; }
      if (SHO.live[it.id] === undefined) { SHO.live[it.id] = null; SHO.mod.loadShoMap(it.src).then(map => {
        const sho = SHO.mod.createSho(THREE, map, { width: Math.min(SHO_W, 6.6 * map.w / map.h), particleMode: "ink", mobile: MOBILE }); const n = nearestOnLine(it.x, it.z), a = atD(n.d);
        sho.group.position.set(it.x, groundY(it.x, it.z) + sho.height / 2 + .3, it.z);
        const halo = new THREE.Mesh(new THREE.PlaneGeometry(sho.width * 1.9, sho.height * 1.7), new THREE.MeshBasicMaterial({ map: paperTex(), color: "#ffffff", transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); halo.position.set(0, 0, -.3); halo.renderOrder = -1; sho.group.add(halo);   // 書の後ろに、和紙のような淡い光（墨が木々に沈まず、遠くから読める） sho.group.rotation.y = Math.atan2(a.x - it.x, a.z - it.z) || 0; sho.setScale(innerHeight * renderer.getPixelRatio() * .9); world.add(sho.group);
        SHO.live[it.id] = { sho, snd: null, it, hold: 0 }; }).catch(e => console.warn("sho map", e)); }
      continue; }
    if (!S) continue;
    S.sho.group.visible = want; if (!want) { S.snd?.stop(); continue; }
    if (!S.snd && BELL?.ac && soundOn) S.snd = SHO.mod.createShoSound(it.preset, { context: BELL.ac, destination: BELL.ac.destination, volume: .4 });
    if (S.snd && soundOn && !S.snd.running && BELL.ac.state === "running") S.snd.start();
    if (S.snd && !soundOn && S.snd.running) S.snd.stop();
    { const ry = Math.atan2(cp.x - it.x, cp.z - it.z), g = S.sho.group; g.rotation.y += Math.atan2(Math.sin(ry - g.rotation.y), Math.cos(ry - g.rotation.y)) * Math.min(1, dt * 2); }   // 書はいつも見る人の方へ正面を向ける
    S.hold = Math.max(0, S.hold - dt); S.sho.target = S.hold > 0 ? 1 : dist < 10 ? .85 : 0;
    S.sho.update(dt, t); if (S.snd) { S.snd.update(S.sho.state, dt); S.sho.setLevel(S.snd.level); S.snd.gain(Math.max(0, 1 - dist / 40) * (voiceQ ? .4 : 1)); }
  }
}
function openSho(L, no) {
  const it = L.o, g = GL.sho; bell();
  openPanel({ color: g.color, layer: no, title: `《${it.title}》`, more: ["上原光瑛の書。墨の形を 3D の起伏にし、近づくと筆の向きに沿って粒にほどけ、また集まります。音は、ほどける速さに合わせて、その場で組み立てています。", "置いた場所：" + it.why + "（題と場所の結びつけは、mitsulab の解釈です。事実の説明ではありません）"],
    src: [{ t: "書：上原光瑛（© mitsulab. All rights reserved.）" }], ll: it.ll, how: "作品（mitsulab）", buttons: [{ label: "ほどく・集める", primary: true, run: () => { const S = SHO.live[it.id]; try { navigator.vibrate?.([18, 50, 30, 60, 14]); } catch { } if (S) S.hold = S.hold > 0 ? 0 : 4.5; } }] });
  const S = SHO.live[it.id]; if (S) S.hold = 4.5;
}

/* ---------- 画面の部品 ---------- */
function toast(t) { const e = $("#toast"); e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => { e.hidden = true; }, 5200); }
const showSkyUI = () => { $("#skyUI").hidden = false; $("#pinLabels").hidden = false; START.sp?.show(true); requestAnimationFrame(syncStMeter); };
const hideSkyUI = () => { $("#skyUI").hidden = true; $("#pinLabels").hidden = true; START.sp?.show(false); };
const showWalkUI = () => { $("#walkUI").hidden = false; syncAutoBtn(); };
const hideWalkUI = () => { $("#walkUI").hidden = true; };
const showFlyUI = () => { $("#flyUI").hidden = false; };
const hideFlyUI = () => { $("#flyUI").hidden = true; };
function syncAutoBtn() { const b = $("#autoBtn"); b.setAttribute("aria-pressed", String(WALK.auto)); b.querySelector("span").textContent = WALK.auto ? "止まる" : "歩きつづける"; }
$("#autoBtn").addEventListener("click", () => { WALK.auto = !WALK.auto; WALK.goal = null; if (WALK.ring) WALK.ring.visible = false; syncAutoBtn(); });
$("#sightX").addEventListener("click", () => { $("#sightBox").hidden = true; });
$("#lsHead").addEventListener("click", () => { const c = $("#lstack").classList.toggle("closed"); $("#lsHead").setAttribute("aria-expanded", String(!c)); });
$("#lsAll").addEventListener("click", () => { LAYER.worn = ALL.map(l => l.id); syncTray(); KASA.herd?.setLayers(LAYER.worn); });
$("#lsNone").addEventListener("click", () => wearLayer(null));
if (innerWidth < 640) { $("#lstack").classList.add("closed"); $("#lsHead").setAttribute("aria-expanded", "false"); }
let unlocked = false;
function unlockAudio() { if (unlocked || !C) return; unlocked = true; try { bell(); audio.muted = true; audio.src = C.intro.f; const p = audio.play(); p?.then(() => { audio.pause(); audio.currentTime = 0; audio.muted = false; }).catch(() => { audio.muted = false; unlocked = false; }); } catch { audio.muted = false; } }
addEventListener("pointerup", () => unlockAudio(), true);
$("#goDown").addEventListener("click", () => { unlockAudio(); descendTo(Math.max(0, START.sel)); });
$("#skyFly").addEventListener("click", () => { unlockAudio(); startFly(); });
/* 現在地で歩く（GPS・2026-10-24）：いまいる所から、その場の Qualiaverse を歩く。位置はこの端末の中だけで使い、送らず、残さない */
function hereMove(x, z, f, jump) {
  if (QW.mode !== "walk") return;
  WALK.auto = false; syncAutoBtn(); if (WALK.ring) WALK.ring.visible = false;
  let blocked = false; { const dx = x - CAM.pos.x, dz = z - CAM.pos.z, L = Math.hypot(dx, dz); for (let m = 1; m < L; m += 1) if (inBld(CAM.pos.x + dx * m / L, CAM.pos.z + dz * m / L, .2)) { blocked = true; break; } }   // 角を曲がった（あいだに建物がある）ときは、歩かずにその場へ
  if (jump || blocked || Math.hypot(x - CAM.pos.x, z - CAM.pos.z) > 30) { CAM.pos.x = x; CAM.pos.z = z; WALK.goal = null; return; }   // 遠くへ跳んだときは、その場へ
  WALK.goal = new THREE.Vector3(x, 0, z);
}
const HERE = QW.HERE = makeHereWalk({
  name: "川越の町の道",
  toXZ: (lat, lon) => [(lon - G.origin[1]) * G.kx, -(lat - G.origin[0]) * G.ky],
  place(x, z) {
    // 2026-10-25 本人「裏路地に入ったら範囲外になり残念」＝道筋 A から 250 m ではなく、歩ける道（裏路地・並行する道・喜多院への道ほか）から 60 m までを範囲に
    const g = G.dem, n = nearestOnLine(x, z), in_ = x > g.x0 && x < g.x0 + g.cell * (g.nx - 1) && z > g.z0 && z < g.z0 + g.cell * (g.nz - 1);
    const q = NET.segs ? netFar(x, z) : { dist: 1e9 }, dn = Math.min(q.dist, n.dist);
    const zn = AREAS.ready && AREAS.zoneAt(x, z); if (zn && zn.chunk) AREAS.ensureAt(x, z);   // 2026-10-26 広げたエリア（駅・喜多院・本丸御殿・氷川神社）の中は範囲内。道は読みながら
    if (!in_ || (NET.segs ? q.dist > 60 && n.dist > 60 && !zn : n.dist > 250)) return { ok: false, dist: dn };
    const p = { x, z }; corridorClamp(p);
    if (inBld(p.x, p.z)) { if (q.dist < n.dist) { p.x = q.x; p.z = q.z; } else { const a = atD(n.d); p.x = a.x; p.z = a.z; } }   // 建物の中なら、道の上へ
    return { ok: true, dist: dn, d: n.d, x: p.x, z: p.z, off: dn > 16 };
  },
  first(x, z, f) {
    if (f.off) toast(`道から ${Math.round(f.dist)} m ほど離れています。いちばん近い道の上から歩きます。`);
    else setTimeout(() => safetyNote(), 4200);
    if (QW.mode === "walk") { hereMove(x, z, f, true); return; }
    const i = C.starts.reduce((b, t, k) => t.d != null && Math.abs(t.d - f.d) < Math.abs(C.starts[b].d - f.d) ? k : b, 0);
    descendTo(i, { x, z, d: f.d });
  },
  move: (x, z, f) => hereMove(x, z, f),
  toast: t => toast(t),
  sync(on) { for (const id of ["#hereBtn", "#skyHere"]) { const b = $(id); if (b) { b.setAttribute("aria-pressed", String(on)); b.textContent = on ? (id === "#hereBtn" ? "現在地で歩く：入" : "現在地を探しています…") : (id === "#hereBtn" ? "現在地で歩く" : "現在地から歩く"); } } }
});
$("#hereBtn").addEventListener("click", () => { unlockAudio(); HERE.toggle(); });
/* 耳で歩く（2026-10-26 本人）：画面は暗く、次の地点の方からかさねっこの声。止まると窓がひらく（部品 earwalk.js） */
const EAR = QW.EAR = makeEarWalk({ ctx: () => bell().ac, out: () => BELL.out, soundOn: () => soundOn, busy: () => false, toast: t => toast(t), colors: Object.values(COLOR5),
  pos: () => ({ x: CAM.pos.x, z: CAM.pos.z, yaw: CAM.yaw + CAM.look }),
  targets: () => LAYER.objs.filter(L => LAYER.worn.includes(top5(L.layer)) && L.kind !== "far" && !/^x_/.test(L.o.id || "")).map(L => ({ id: L.o.id || L.o.title, x: L.o.x, z: L.o.z, layer: top5(L.layer), L })),
  arrive: T => { if (T.L.kind === "rec" || T.L.kind === "sound" || T.L.kind === "touch") openObj(T.L); },
  sync: on => { const b = $("#earBtn"); if (b) { b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "耳で歩く：入" : "耳で歩く"; } } });
$("#earBtn")?.addEventListener("click", () => { unlockAudio(); EAR.toggle(); if (EAR.on && !HERE.on && window.isSecureContext && "geolocation" in navigator && !QW.noGeo) HERE.start(); });
$("#skyHere").addEventListener("click", () => { unlockAudio(); HERE.toggle(); });
$("#skySight").addEventListener("click", () => { unlockAudio(); openSightChooser(); });
$("#modeSky").addEventListener("click", () => { if (QW.mode !== "sky") toSky(); });
$("#modeWalk").addEventListener("click", () => { if (QW.mode === "fly") landFromFly(); else if (QW.mode === "sky") descendTo(Math.max(0, START.sel)); else if (QW.mode === "sight") exitSight(); });
$("#modeFly").addEventListener("click", () => { if (QW.mode !== "fly") { exitSight(true); startFly(); } });
const holdBtn = (el, on, off) => { el.addEventListener("pointerdown", e => { e.preventDefault(); on(); el.setPointerCapture(e.pointerId); }); for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(ev, off); };
holdBtn($("#flyUp"), () => FLY.up = true, () => FLY.up = false); holdBtn($("#flyDown"), () => FLY.down = true, () => FLY.down = false);
holdBtn($("#sUp"), () => FLY.up = true, () => FLY.up = false); holdBtn($("#sDown"), () => FLY.down = true, () => FLY.down = false);
holdBtn($("#sFwd"), () => { SIGHT.fwd = true; }, () => { SIGHT.fwd = false; });
$("#land").addEventListener("click", landFromFly);
$("#menuBtn").addEventListener("click", () => { const m = $("#menu"); m.hidden = !m.hidden; $("#menuBtn").setAttribute("aria-expanded", String(!m.hidden)); });
$("#menuX").addEventListener("click", () => { $("#menu").hidden = true; $("#menuBtn").setAttribute("aria-expanded", "false"); });
/* 11-02 本人決定「鳥の声の認識を本番に入れる」：メニューの「鳥の声を聞く」を押し、端末のマイクの許可を出したあとだけ聞く（kit/birdear・音は端末の中で聞き分けて残さない） */
let BEAR = null;
$("#earBtn")?.addEventListener("click", async () => { const b = $("#earBtn");
  if (!BEAR) { const { makeBirdEar } = await import("../kit/birdear/birdear.js?v=1qv"); BEAR = QW.BIRDEAR = makeBirdEar({ base: "web/kit/birdear/", model: "https://mitsulab-soil.github.io/aoi-walk-hikawa/web/kit/birdear/model/", busy: () => !!voiceQ,
    say: v => speakLines([{ t: v.t, tc: v.t, f: v.f, dur: v.dur, id: v.id }], null, { narr: true }),
    onState: s => { b.setAttribute("aria-pressed", String(s === "on" || s === "load")); b.textContent = s === "load" ? "鳥の声を聞いています" : s === "on" ? "鳥の声を聞いています" : s === "denied" ? "マイクが許可されていません" : s === "error" ? "鳥の声を聞けませんでした" : "鳥の声を聞く"; } }); }
  BEAR.toggle(); });
$("#sndBtn").addEventListener("click", () => { soundOn = !soundOn; $("#sndBtn").setAttribute("aria-pressed", String(soundOn)); $("#sndBtn").textContent = soundOn ? "声と音 オン" : "声と音 オフ"; if (!soundOn) { try { audio.pause(); } catch { } BELL?.stop(); AMB.stop(); } });
function fillMenu() { $("#about").textContent = C.about; $("#credit").textContent = C.credit; }
function buildTray() {
  const a = $("#layersAll"); a.innerHTML = "";
  const mk = (L, i) => {
    const n = L.id === "sight" ? C.sight.length : L.id === "sound" ? C.sound.length + C.sho.length : L.id === "touch" ? C.touch.length : C.objs.filter(o => top5(o.layer) === L.id).length;
    const li = document.createElement("li"); li.className = "ly"; const b = document.createElement("button"); b.type = "button"; b.className = "lyBtn" + (L.q ? " q" : ""); b.dataset.id = L.id; b.style.setProperty("--gc", L.color); b.title = L.lead; b.setAttribute("aria-label", `${L.name}（${L.lead}）`);
    b.innerHTML = `<span class="tk" aria-hidden="true"></span><span class="no">L${String(i + 1).padStart(2, "0")}</span><span class="sh">${L.id}</span><span class="nm"><b>${L.name}</b><small>${L.en}</small></span><span class="ct">${String(n).padStart(2, "0")}</span>`;
    b.addEventListener("click", () => wearLayer(L.id)); li.appendChild(b);
    if (L.id === "sight") { const g = document.createElement("button"); g.type = "button"; g.className = "lyGo hb"; g.style.setProperty("--gc", L.color); g.textContent = "入る"; g.setAttribute("aria-label", "生きものの身体に入る"); g.addEventListener("click", e => { e.stopPropagation(); openSightChooser(); }); li.appendChild(g); }
    a.appendChild(li); };
  ALL.slice(0, 2).forEach((L, i) => mk(L, i));
  const sep = document.createElement("li"); sep.className = "lySep"; sep.setAttribute("aria-hidden", "true"); sep.textContent = "五感 · SENSES"; a.appendChild(sep);
  ALL.slice(2).forEach((L, i) => mk(L, 2 + i));
  syncTray();
}
function syncTray() { document.querySelectorAll(".lyBtn").forEach(b => b.setAttribute("aria-pressed", LAYER.worn.includes(b.dataset.id) ? "true" : "false")); const c = $("#lsCount"); if (c) c.textContent = `${LAYER.worn.length} / ${ALL.length}`; }
QW.dbg = () => ({ areas: AREAS.info(), nArea: QW.nArea || 0, mode: QW.mode, cam: [CAM.pos.x, CAM.pos.y, CAM.pos.z], worn: [...LAYER.worn], aoi: !!AOI.root?.visible, talk: voiceQ?.talk?.o?.id || null, spoken: TALK.spoken.size, nBld: QW.nBld, sight: SIGHT.sp?.id || null });
QW.goto = d => { const a = atD(d); CAM.pos.set(a.x, groundY(a.x, a.z) + EYE, a.z); CAM.yaw = yawAlong(d + 5); CAM.look = 0; if (AOI.m) { aoiSpot(AOI.pos); AOI.m.teleport(AOI.pos.x, AOI.pos.z, CAM.yaw + Math.PI); } };
QW.place = (x, z, tx, tz, p = -.08) => { CAM.pos.set(x, groundY(x, z) + EYE, z); CAM.yaw = Math.atan2(-(tx - x), -(tz - z)); CAM.look = 0; CAM.pitch = p; };
QW.LAYER = LAYER; QW.QAK = QAK; QW.QAC = QAC; QW.groundAt = (x, z) => aoiFootY(x, z);
QW.sndBand = (lo = 20, hi = 20000) => { if (!BELL && lo === 20 && hi === 20000) return; const b = bell(), ac = b.ac; if (!b.hp) { b.hp = ac.createBiquadFilter(); b.hp.type = "highpass"; b.hp.frequency.value = 20; b.lp = ac.createBiquadFilter(); b.lp.type = "lowpass"; b.lp.frequency.value = 20000; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; b.out.disconnect(); b.out.connect(b.hp); b.hp.connect(b.lp); b.lp.connect(cp); cp.connect(ac.destination); } const t = ac.currentTime; b.hp.frequency.setTargetAtTime(lo, t, .25); b.lp.frequency.setTargetAtTime(hi, t, .25); };   // 11-04 生き物の目のときの聞こえる帯の模式（kit/ikimono.js）
 QW.open = id => { const L = LAYER.objs.find(l => l.o.id === id); if (L) openObj(L); return !!L; };
QW.sight = id => { const sp = C.sight.find(s => s.id === id); if (sp) enterSight(sp); };
QW.wear = wearLayer; QW.sky = SKY; QW.descend = i => descendTo(i); QW.fly = () => startFly();
QW.autoWalk = on => { WALK.auto = !!on; syncAutoBtn(); };

/* 型の札：いちばん近い一棟の正面の上に、画面の部品として。層の一覧・字幕・右の札の上には出さない */
const TAG = { el: null, cur: null, a: 0, avT: 0, av: null };
const _tp = new THREE.Vector3();
function stepTag() {
  const el = TAG.el || (TAG.el = $("#kuraTag")); if (!el) return;
  const cp = camera.position, on = QW.mode === "walk" && $("#panel").hidden; let best = null, bd = 16;
  if (on) for (const T of KURA.tags) { const d = Math.hypot(T.k.x - cp.x, T.k.z - cp.z); if (d < bd) { bd = d; best = T; } }
  let show = false;
  if (best) { const k = best.k, fx = Math.sin(k.yaw), fz = Math.cos(k.yaw); _tp.set(k.x + fx * (k.dp / 2 + .8), k.y + 3.4, k.z + fz * (k.dp / 2 + .8)).project(camera);
    if (_tp.z < 1 && Math.abs(_tp.x) < 1.1 && Math.abs(_tp.y) < 1.1) {
      const now = performance.now(); if (!TAG.av || now - TAG.avT > 400) { TAG.avT = now; const l = $("#lstack").getBoundingClientRect(), c = $("#caption"), cr = c.hidden ? null : c.getBoundingClientRect(), top = cr && cr.top < innerHeight / 2;
        TAG.av = { lx: l.width ? l.right + 14 : 16, ly: l.height ? l.bottom : 0, cy: cr && !top ? cr.top - 8 : innerHeight - 90, ty: top ? cr.bottom + 10 : 70 }; }   // 字幕が上にあるとき（スマホ）は、その下に
      if (TAG.cur !== best) { TAG.cur = best; el.querySelector(".c").textContent = best.code + "  //  MODEL"; el.querySelector(".n").textContent = best.name; }
      const w = el.offsetWidth || 260, h = el.offsetHeight || 52; let x = (_tp.x + 1) / 2 * innerWidth - w / 2, y = (1 - _tp.y) / 2 * innerHeight - h;
      x = Math.max(TAG.av.lx, Math.min(innerWidth - w - 16, x)); y = Math.max(TAG.av.ty, Math.min(TAG.av.cy - h, y));
      if (x < TAG.av.lx + 1 && y < TAG.av.ly) x = TAG.av.lx;
      el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; show = true; TAG.a = Math.min(1, .6 + (16 - bd) / 6);   /* 11-11 第8周 採点「町家 G の札の字が壁に溶ける」：近づく途中も字が読める濃さに（下地は字の影で・灰の網かけにしない） */ } }
  el.style.opacity = show ? TAG.a.toFixed(2) : "0"; el.hidden = !show;
}

/* ---------- まわす ---------- */
const clock = new THREE.Clock(); let fpsAcc = 0, fpsN = 0, prT = 0; const GEO = { t: 0, last: "" };
function frame() {
  const _f0 = performance.now(), dt = Math.min(.05, clock.getDelta());
  if (QW.bldLines) QW.bldLines.visible = QW.mode !== "walk";   // 11-02 採点 P1：歩くときは建物の輪郭の線（地面を横切る細い線に見える）を出さない
  if ((QW.mode === "descend" || QW.mode === "walk") && !QW._pre) { QW._pre = 1; setTimeout(preShaders, 300); }   // 降りる動きのあいだに組む（歩きだしてからは組まない）   // 11-02：歩きはじめに影絵を前もって組み立てる（歩く途中の 100〜300 ms の 1 コマをなくす）
  if (QW.tLate) (QW.fliers ||= makeFliers(world, camera, { mobile: MOBILE, groundY, onTouch: touchBird, natural: true })).update(dt, QW.mode === "walk");   // 11-05 起動：鳥は町並みを出したあとに作る（はじめのこまを重くしない）
  if (!stepTween(dt)) {
    if (QW.mode === "sky") { SKY.az += (SKY.tAz - SKY.az) * Math.min(1, dt * 5); SKY.el += (SKY.tEl - SKY.el) * Math.min(1, dt * 5); SKY.dist += (SKY.tDist - SKY.dist) * Math.min(1, dt * 5); if (!NAV.drag && !RM) SKY.tAz += dt * .02; skyCam(); }
    else if (QW.mode === "walk") { stepWalk(dt); NAV.update(dt); startQA(); QA?.update(dt); }
    else if (QW.mode === "fly") stepFly(dt);
    else if (QW.mode === "sight") stepSight(dt);
  }
  if (START.sp) { if (QW.mode === "sky") { if (!START.sp.group.visible && !TW) START.sp.show(true); const r = $("#lstack").getBoundingClientRect(); MGUIDE?.update(performance.now() / 1000, camera); { const sk = QW.mode === "sky" ? 1 : 0, gd = QW.farGM?.userData.gf.gfDim; if (gd) gd.value += (sk - gd.value) * .08; } START.sp.update(performance.now() / 1000, r.width ? { x: r.right, y: r.bottom } : null); } else if (START.sp.group.visible && QW.mode !== "descend") START.sp.show(false); }
  if (QW.mode === "sky") { const nw = performance.now(); if (!DC.sk || nw - DC.skT > 500) { DC.skT = nw; DC.sk = [$("#skyUI .card").getBoundingClientRect(), $("#lstack").getBoundingClientRect()]; } const [card, ls] = DC.sk, put = [];
    const order = START.pins.map((p, i) => i).sort((a, b) => (b === START.sel) - (a === START.sel));   // 選んだ点の札を先に置く
    for (const i of order) { const p = START.pins[i]; p.head.getWorldPosition(_v); _v.project(camera); const l = START.labels[i]; if (_v.z > 1) { l.style.display = "none"; continue; }
      const w = l.offsetWidth || 60, h = l.offsetHeight || 22; let x = Math.min(innerWidth - w - 8, Math.max(8, (_v.x + 1) / 2 * innerWidth)), y = (1 - _v.y) / 2 * innerHeight;
      for (let k = 0; k < 4; k++) { const r = { x0: x + 10, x1: x + 10 + w, y0: y - 34, y1: y - 34 + h }; const hit = put.find(q => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0); if (!hit) break; y = hit.y1 + 34 + 3; }   // 重なるときは下へずらす
      const r = { x0: x + 10, x1: x + 10 + w, y0: y - 34, y1: y - 34 + h };
      const under = (c) => c.width && r.x0 < c.right && r.x1 > c.left && r.y0 < c.bottom && r.y1 > c.top;
      if (under(card) || under(ls)) { l.style.display = "none"; continue; }   // 始める場所の欄・層の一覧の下には出さない
      l.style.display = ""; put.push(r); l.style.transform = `translate(${x}px,${y}px)`; }
    START.pins.forEach((p, i) => { const s = Math.max(1, SKY.dist / 300); p.ring.scale.setScalar((i === START.sel ? 1.5 : 1) * s); p.beam.scale.set(s, 1, s); }); }
  for (const p of START.pins) p.g.visible = QW.mode === "sky" || (QW.mode === "descend" && camera.position.y - groundY(camera.position.x, camera.position.z) > 90);   // 降りきる前に、大きくなった輪と柱を消す
  { const low = camera.position.y - groundY(camera.position.x, camera.position.z) < 160; if (QW.roads) QW.roads.visible = low; if (QW.pave) QW.pave.visible = low; if (BLD.foot) BLD.foot.visible = low; if (BLD.solid) BLD.solid.visible = low; AREA_G.visible = low; for (const m of QW.paveSt || []) m.visible = low; }   // 上空では写真の道を見せる（帯は地上の近くだけ）
  if ((GEO.t -= dt) < 0 && QW.mode !== "boot") { GEO.t = .25; const g = GEO.el || (GEO.el = $("#lsGeo")), cp = camera.position, la = G.origin[0] - cp.z / G.ky, lo = G.origin[1] + cp.x / G.kx, h = Math.max(0, cp.y - groundY(cp.x, cp.z));
    const txt = `POS <b>${la.toFixed(4)}N ${lo.toFixed(4)}E</b>\nALT ${Math.round(h)}m  ${QW.mode.toUpperCase()}`; if (g && txt !== GEO.last) { g.innerHTML = txt; GEO.last = txt; } }
  if (!RM) BLDU.t.value += dt; digiTick(dt);
  { const hud = !(QW.mode === "walk" || QW.mode === "fly"); if (BLD.mass) BLD.mass.visible = !hud; if (BLD.mesh) BLD.mesh.visible = hud; if (BLD.lines) BLD.lines.visible = hud; }   // 11-02：歩く・飛ぶときは不透明の町並み、地図のときは HUD の箱と線
  if (BLD.lines) BLD.lines.material.opacity = QW.mode === "sight" ? .16 : .42;
  if (BLD.mat) BLD.mat.uniforms.amul.value += ((QW.mode === "fly" ? .7 : QW.mode === "sight" ? .06 : QW.mode === "sky" ? .45 : 1) - BLD.mat.uniforms.amul.value) * Math.min(1, dt * 3); DESAT.value += ((QW.mode === "sight" ? .8 : 0) - DESAT.value) * Math.min(1, dt * 3); if (BLD.lines) BLD.lines.material.opacity += ((QW.mode === "sight" ? .2 : .42) - BLD.lines.material.opacity) * Math.min(1, dt * 3);   // 2026-10-23 公開前：鳥の高さから見ると半透明の面が重なって町の外が水面に見えたので、sight では面をほとんど消し線を薄く   // 上から見ると面が重なって濃くなるので、面を薄く（線は残す）
  { const m = QW.mode, camH = camera.position.y - groundY(camera.position.x, camera.position.z), want = m === "sky" || m === "boot" ? MAPV : m === "descend" ? Math.min(1, Math.max(0, (camH - 70) / 220)) : 0; CYBER.v.value += (want - CYBER.v.value) * Math.min(1, dt * 2.2); if (!QW.mveil && START.sp && QW.farGM && QW.farGM.userData.gf.gfHole.value.z > QW.farGM.userData.gf.gfHole.value.x) { const h = QW.farGM.userData.gf.gfHole.value; QW.mveil = makeMapVeil({ THREE, parent: world, rect: [h.x, h.y, h.z, h.w], y0: groundY((h.x + h.z) / 2, (h.y + h.w) / 2), focus: START.sp.pins.filter(p => p.it.kind !== "here").map(p => [p.it.x, p.it.z]), fog: scene.fog }); } if (QW.mveil) { if (!QW.mveilLift && START.sp) { QW.mveil.lift(START.sp.group); QW.mveilLift = 1; } QW.mveil.update(dt, m === "sky" || m === "boot" || (m === "descend" && camH > 160)); }   /* 11-04 本人「四角い枠が見える＝境界を無くして」：地図の縁を楕円の霞で溶かす（kit/mapveil.js） */ CYBER.scan.value = (performance.now() / 1000 * 70) % 2600 - 900;
    const vt = m === "boot" || m === "sky" ? 1 : 0;   /* 11-09 第2周：入口の地図は紺の地（灰色の霞にしない）。降りると空の写真へ溶ける */ VEIL.k = (VEIL.k ?? 1) + (vt - (VEIL.k ?? 1)) * Math.min(1, dt * 1.8); const kc = VEIL.k, bg = kc > .995 ? NAVY : QW.skyBg; if (scene.background !== bg) scene.background = bg; VEIL.visible = bg !== NAVY && kc > .005; if (VEIL.visible) { VEIL.material.uniforms.opacity.value = kc; VEIL.position.copy(camera.position); VEIL.scale.setScalar(camera.far * .9); } scene.fog.color.copy(FOG).lerp((QW.mapNavy ||= new THREE.Color("#0b1a30")), Math.max(CYBER.v.value, VEIL.k ?? 0)); HAZE.visible = CYBER.v.value < .5 && !VEIL.visible; if (HAZE.visible) { HAZE.position.copy(camera.position); HAZE.position.y = Math.min(camera.position.y, 60); HAZE.scale.setScalar(camera.far * .8); } if (QW.near) QW.near.visible = CYBER.v.value < .5; }   // 3D 地図の電脳の地面（氷川と同じ）
  AREAS.update(dt, QW.mode);
  stepLayer(dt); stepSho(dt); stepTalk(); WAVE.step(); stepSoundWalk(dt); MY.L?.update(dt); KASA.herd?.update(dt, { active: QW.mode === "walk", busy: !$("#panel").hidden || !!voiceQ });   // 碧が話しているあいだは、かさねっこの掛け合いを重ねない
  kuraCull(dt);
  if (KURA.tags) stepTag();
  aoiZoom(dt); if (QW.mode === "walk") { stepAoi(dt); EAR.update(dt); } else if (EAR.on && QW.mode !== "descend") EAR.stop();
  if (QW.mode === "sight") stepBody(dt);
  fpsAcc += dt; fpsN++; prT += dt;
  if (prT > 1.5) { const avg = fpsAcc / fpsN; fpsAcc = 0; fpsN = 0; prT = 0; const lim = MOBILE ? 1 / 32 : 1 / 52;
    if (avg > lim && pr > .9) { pr = Math.max(.9, pr - .15); renderer.setPixelRatio(pr); resize(); resizePost(); }
    else if (avg < lim * .62 && pr < PR_MAX) { pr = Math.min(PR_MAX, pr + .1); renderer.setPixelRatio(pr); resize(); resizePost(); } }
  if (SIGHT.post && QW.mode === "sight") { renderer.setRenderTarget(SIGHT.post.rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(SIGHT.post.ps, SIGHT.post.cam); renderBody(); }
  else { const _r0 = performance.now(); renderer.render(scene, camera); if ((QW.tm?.fr?.length ?? 9) < 4) QW.tm.fr.push(Math.round(performance.now() - _r0)); }
  if (QW.mode === "sky" || QW.mode === "descend" || QW.mode === "walk" || QW.mode === "fly") renderer.toneMappingExposure += ((QW.mode === "sky" ? .55 : 1.12) - renderer.toneMappingExposure) * Math.min(1, dt * 3);   // 3D 地図は暗めに（白すぎないように）
  QW.fps = 1 / dt; if ((QW.tm?.ff?.length ?? 9) < 4) QW.tm.ff.push(Math.round(performance.now() - _f0));
}
addEventListener("resize", resizePost);
addEventListener("resize", () => { for (const k in SHO.live) SHO.live[k]?.sho.setScale(innerHeight * renderer.getPixelRatio() * .9); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { renderer.setAnimationLoop(null); try { audio.pause(); } catch { } } else { clock.getDelta(); renderer.setAnimationLoop(frame); } });

(async () => {
  try {
    await buildBase(); QW.tm = { T0: Math.round(T0), base: performance.now() - T0 }; const PRE = (() => { try { return Promise.all([QW.terrain, ...scene.children.filter(o => o !== world)].map(o => renderer.compileAsync(o, camera, scene))).catch(() => { }); } catch { return null; } })();   /* 地面と空の影の組み立てを、印を作るあいだに裏で進める */
    buildObjs(); loadMore(); QW.tm.objs = performance.now() - T0; fillMenu(); buildTray(); buildStarts(); syncTalkBtn(); QW.tm.ui = performance.now() - T0;
    $("#starts").addEventListener("scroll", syncStMeter, { passive: true }); addEventListener("resize", syncStMeter);
    setMode("sky"); selectStart(START.sel); START.sp?.select(-1); requestAnimationFrame(syncStMeter);   /* はじめは何も選ばず、「ここから歩く」は押した印のそばに出す */ SKY.dist = SKY.tDist = MOBILE ? 1750 : 1550; SKY.c.set(140, 20, 540); { const P = (START.sp?.pins || []).filter(p => p.it.kind !== "here"); if (P.length > 1) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.it.x); x1 = Math.max(x1, p.it.x); z0 = Math.min(z0, p.it.z); z1 = Math.max(z1, p.it.z); } SKY.c.set((x0 + x1) / 2 - (innerWidth < 640 ? 170 : 40), 20, z0 + (z1 - z0) * .36);   /* 左の層の一覧にかからないよう、印を少し右へ */ SKY.dist = SKY.tDist = Math.min(MOBILE ? 1750 : 1550, Math.max(900, Math.max(x1 - x0, z1 - z0) * (innerWidth < innerHeight ? 1.3 : 1.08))); } }   /* 10-28 夜：始める印が全部、見出しの下・画面の中ほどに入る高さへ（北の印の名札が下へずれ、長い線が地図を横切っていた） */   // 2026-10-26 JR 川越駅〜川越氷川神社までの六つのエリアが一度に見える高さ skyCam(); showSkyUI();
    if (PRE) await Promise.race([PRE, new Promise(r => setTimeout(r, 120))]);
    /* 11-05 375 の起動 2 秒：本番の地形の材質がまだ組めていなければ、はじめは軽い材質（同じ色の単色）で出し、組めたら差し替える（見た目は 3D 地図の上空で、ほぼ変わらない） */
    const LATE = []; for (const o of world.children) if (o !== QW.terrain) o.traverse(c => { if (c.layers.mask === 1) { c.layers.set(5); LATE.push(c); } });   /* 11-03 起動 2 秒：はじめの 1 こまは地面と GUI だけ描き（影の組み立てを待たない）、ほかは操作できるようになってから裏で組み立てて出す */
    renderer.setAnimationLoop(frame); QW.tm.loop = performance.now() - T0; QW.tm.fr = []; QW.tm.ff = [];
    await new Promise(r => requestAnimationFrame(() => { QW.tm.f1 = performance.now() - T0; QW.tm.np = renderer.info.programs.length; QW.tm.sc = scene.children.length; requestAnimationFrame(r); }));
    document.body.classList.add("ready"); QW.ready = true; QW.tReady = performance.now() - T0; window.MLLoader?.done();   /* 11-05 起動：読み込み画面は ready のその場で閉じる（index.html の 60 ms ごとの見回りを待つと、あとの組み立てに先を越されて 1 秒あまり遅れていた） */ setTimeout(() => import("../kit/startbirds.js?v=3").then(m => m.startBirds({ THREE, scene, camera, renderer })).catch(() => { }), 500);   // 2026-11-03 起動の鳥（sight と同じ考え方）
    setTimeout(() => { const show = () => { for (const c of LATE) c.layers.set(0); QW.tLate = performance.now() - T0; }; try { renderer.compileAsync(world, camera, scene).then(show, show); } catch { show(); } setTimeout(show, 2500); }, 40);   // 11-05 起動：組み立ての同期の部分を、読み込み画面を閉じたあとへ（渋谷と同じ）
    setTimeout(() => { buildBuildings().catch(e => console.warn("bld", e)); buildKura(); }, 60); setTimeout(() => QW.late?.(), 30);   // エリアの輪郭（zones.json・1 KB）は buildBuildings の中で一緒に読む
    setTimeout(loadKasane, 3000); setTimeout(loadMyLayer, 3600);
    setTimeout(() => { loadAoi(); fetch("web/app/lip.json?v=" + VER).then(r => r.json()).then(j => { LIP = j; }).catch(() => { }); }, 500);
    const s0 = Q.get("start") ?? (Q.has("map") ? null : String(C.starts.findIndex(s => s.name === "仲町交差点（一番街の南端）")));   /* 11-10 第4周：最初から目の高さへ（地図は「ほかの場所」で開く・?map=1 で地図から） */ if (s0 != null && C.starts[+s0]) { selectStart(+s0); descendTo(+s0, null, .01); }
  } catch (e) { console.error(e); status("読み込めませんでした。ページを開きなおしてください。"); }
})();

/* ---------- 2026-10-27 場面の作り込み（地図の輪郭をもとにした模式。写真は写さない） ---------- */
function stdMat(c, tex, rep = 1, rough = .9, extra = {}) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, ...extra }); if (tex) { m.map = TL.load(tex, t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); }); } return m; }
function flatPatch(x0, z0, x1, z1, mat, lift = .06, st = 3, uk = 3) {   // 地形に沿う長方形の舗装
  const nx = Math.max(2, Math.ceil((x1 - x0) / st) + 1), nz = Math.max(2, Math.ceil((z1 - z0) / st) + 1), P = [], U = [], I = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (x1 - x0) * i / (nx - 1), z = z0 + (z1 - z0) * j / (nz - 1); P.push(x, groundY(x, z) + lift, z); U.push(x / uk, z / uk); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; I.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.renderOrder = 1; return m;
}
function buildScenes() {
  // JR 川越駅（東口）：駅ビルの輪郭（OSM の最も大きい建物・x −79〜32／z 1635〜1737）の東の面に、ガラスの正面と庇、駅前の石の広場と、歩行者デッキの模式
  { const g = new THREE.Group(); g.name = "station"; const gx = 32, z0 = 1640, z1 = 1730, y0 = groundY(gx + 4, 1680);
    const glass = new THREE.MeshStandardMaterial({ color: "#6f8794", roughness: .06, metalness: .8, envMapIntensity: 1.4 }), white = stdMat("#d9d6cf", "web/tex/plaster_c.webp", 2, .7), steel = new THREE.MeshStandardMaterial({ color: "#8b9096", roughness: .4, metalness: .7 });
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15, z1 - z0), glass); face.position.set(gx, y0 + 7.5, (z0 + z1) / 2); g.add(face);
    for (let z = z0; z <= z1; z += 3) { const mu = new THREE.Mesh(new THREE.BoxGeometry(.5, 15, .16), steel); mu.position.set(gx + .7, y0 + 7.5, z); g.add(mu); }   // ガラスの方立
    { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 160; const c = cv.getContext("2d"); c.fillStyle = "#1d2a33"; c.fillRect(0, 0, 1024, 160); c.fillStyle = "#f2f4f5"; c.font = "600 92px 'Shippori Mincho', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("川越駅", 512, 84);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.5), new THREE.MeshBasicMaterial({ map: tx })); sg.position.set(gx + 1.3, y0 + 12.6, 1685); sg.rotation.y = Math.PI / 2; g.add(sg); }   // 駅名の札（字は駅名だけ・形は模式）
    for (const h of [5, 10]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(.6, .35, z1 - z0), steel); tr.position.set(gx + .7, y0 + h, (z0 + z1) / 2); g.add(tr); }
    
    // 歩行者デッキ（駅の二階から東へ張り出す床・柱・ガラスの手すり。広さは模式）
    const dk = { x0: gx + 1, x1: gx + 34, z0: 1652, z1: 1700, y: y0 + 6.4 }, slab = null; for (const [za, zb] of [[dk.z0, dk.z1]]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(dk.x1 - dk.x0, .38, zb - za), white); sl.position.set((dk.x0 + dk.x1) / 2, dk.y, (za + zb) / 2); g.add(sl); const bm = new THREE.Mesh(new THREE.BoxGeometry(dk.x1 - dk.x0, .55, .4), steel); bm.position.set((dk.x0 + dk.x1) / 2, dk.y - .45, (za + zb) / 2); g.add(bm); }   // 二本の床のあいだを空け、光が落ちる（天井で画面が覆われない）

    for (let x = dk.x0 + 6; x < dk.x1; x += 9) for (const z of [dk.z0 + 3, dk.z1 - 3]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 6.1, 16), white); c.position.set(x, groundY(x, z) + 3.05, z); g.add(c); }
    const rail = new THREE.MeshStandardMaterial({ color: "#a9c4cc", roughness: .1, metalness: .2, transparent: true, opacity: .35, depthWrite: false });
    for (const [x, z, w, d] of [[(dk.x0 + dk.x1) / 2, dk.z0, dk.x1 - dk.x0, .08], [(dk.x0 + dk.x1) / 2, dk.z1, dk.x1 - dk.x0, .08], [dk.x1, (dk.z0 + dk.z1) / 2, .08, dk.z1 - dk.z0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, d), rail); r.position.set(x, dk.y + .9, z); g.add(r); }
       // デッキの屋根
    const plaza = stdMat("#b8b2a8", "web/tex/stile_c.webp", 1, .85); plaza.normalMap = TL.load("web/tex/stile_n.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
    g.add(flatPatch(-30, 1608, gx + 40, 1640, plaza, .07, 3, 1.1), flatPatch(gx + .6, 1640, gx + 88, 1734, plaza, .07, 3, 1.1));   // 細かい平板（1.1 m で一枚）
    world.add(g); QW.station = g; }
  // 喜多院：山門から本堂（慈恵堂）の正面までの石畳の参道・石灯籠・本堂の向拝（張り出した屋根と四本の柱・石段）。位置は境内の建物の輪郭から（模式）
  const L = TEMPLE.list || [], sm = L.find(t => t.kind === "sanmon"); const hd = L.filter(t => t !== sm && Math.hypot(t.x - 590, t.z - 680) < 160 && !t.kind).sort((a, b) => b.W * b.Lg - a.W * a.Lg)[0];
  if (sm && hd) { const g = new THREE.Group(); g.name = "kitainSando";
    // 本堂の正面＝山門を向く長い辺
    const tsx = sm.x - hd.x, tsz = sm.z - hd.z, cand = [[hd.vx, hd.vz, hd.W, hd.Lg], [-hd.vx, -hd.vz, hd.W, hd.Lg], [hd.ux, hd.uz, hd.Lg, hd.W], [-hd.ux, -hd.uz, hd.Lg, hd.W]].sort((p, q) => (q[0] * tsx + q[1] * tsz) - (p[0] * tsx + p[1] * tsz))[0];   // 山門を向く面を正面に
    const nx = cand[0], nz = cand[1], FW = cand[3] - 2.4; hd.FW = FW;
    const fx = hd.x + nx * (cand[2] / 2 - 1.2), fz = hd.z + nz * (cand[2] / 2 - 1.2), ex = sm.x, ez = sm.z, Lp = Math.hypot(ex - fx, ez - fz), dx = (ex - fx) / Lp, dz = (ez - fz) / Lp, px = -dz, pz = dx;
    const stone = stdMat("#a9a39a", "web/tex/granite_c.webp", 1, .9); stone.normalMap = TL.load("web/tex/granite_n.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
    const P = [], U = [], I = [], w = 2.6, n = Math.ceil(Lp / 1.2);
    for (let i = 0; i <= n; i++) { const t = i / n, cx = fx + (ex - fx) * t, cz = fz + (ez - fz) * t; for (const s of [-1, 1]) { const x = cx + px * w * s, z = cz + pz * w * s; P.push(x, groundY(x, z) + .1, z); U.push((s + 1) * 1.3, t * Lp / 1.2); } }   // 石の継ぎ目＝1.2 m ごと（テクスチャの一枚）
    for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); pg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); pg.setIndex(I); pg.computeVertexNormals(); const path = new THREE.Mesh(pg, stone); path.renderOrder = 2; g.add(path);
    const lan = stdMat("#8f8a80", "web/tex/granite_c.webp", 1, .95);
    for (let d = 10; d < Lp - 8; d += 16) for (const s of [-1, 1]) { const x = fx + dx * d + px * 4.2 * s, z = fz + dz * d + pz * 4.2 * s, y = groundY(x, z), T = new THREE.Group(); T.position.set(x, y, z);
      const parts = [[new THREE.CylinderGeometry(.5, .6, .35, 6), .17], [new THREE.CylinderGeometry(.16, .2, 1.1, 8), .9], [new THREE.BoxGeometry(.8, .25, .8), 1.55], [new THREE.BoxGeometry(.62, .55, .62), 1.95], [new THREE.ConeGeometry(.66, .45, 6), 2.45], [new THREE.SphereGeometry(.12, 8, 6), 2.75]];
      for (const [gg, hy] of parts) { const m = new THREE.Mesh(gg, lan); m.position.y = hy; T.add(m); } const fire = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .64), new THREE.MeshBasicMaterial({ color: "#2b2620" })); fire.position.y = 1.95; T.add(fire); g.add(T); }   // 石灯籠（春日形の模式）
    // 向拝：本堂の正面中央に張り出す屋根（銅板の模式）・四本の柱・三段の石段
    const wood = stdMat("#6e5440", "web/tex/wood_c.webp", 1, .8), roofM = stdMat("#4b4f4d", null, 1, .55, { metalness: .35 }), ang = Math.atan2(nx, nz), V = new THREE.Group(); V.position.set(fx, hd.y, fz); V.rotation.y = ang;
    const H = Math.max(4.5, hd.top - hd.y - .2), sp = 6;
    for (const sx of [-1, 1]) for (const d of [.4, 3.4]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, H, 12), wood); c.position.set(sx * sp / 2, H / 2, d); V.add(c); }   // 向きの軸：+z＝本堂の外
    const beam = new THREE.Mesh(new THREE.BoxGeometry(sp + 1.4, .5, .45), wood); beam.position.set(0, H - .2, 3.4); V.add(beam);
    const rg = new THREE.BufferGeometry(); { const W2 = sp / 2 + 1.6, y1 = H + .25, y2 = H + 2.2; const v = [-W2, y1, 4.8, W2, y1, 4.8, W2, y2, -.2, -W2, y1, 4.8, W2, y2, -.2, -W2, y2, -.2]; rg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); rg.computeVertexNormals(); }
    const rf = new THREE.Mesh(rg, roofM); rf.material.side = THREE.DoubleSide; V.add(rf);
    const tile = new THREE.Mesh(new THREE.BoxGeometry(sp + 3.4, .3, .5), roofM); tile.position.set(0, H + .25, 4.9); V.add(tile);
    for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(sp + .6 - i * .3, .22, 1.2), lan); st.position.set(0, .11 + i * .22, 4.6 + 1.1 - i * .4); V.add(st); }
    // 本堂の正面の柱間：木の柱・白い漆喰の小壁・格子の建具・縁（えん）と石の基壇（模式。茶色の箱の正面を覆う）
    { const FL = Math.max(10, hd.FW - 1), n = Math.max(4, Math.round(FL / 2.6)), bay = FL / n, Hh = Math.max(3.8, hd.top - hd.y - .3), lat = new THREE.MeshStandardMaterial({ color: "#2f2a25", roughness: .8 }), plas = stdMat("#e4ded2", "web/tex/plaster_c.webp", 1, .9), F = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(FL + 3, .7, 2.6), lan); base.position.set(0, .35, .6); F.add(base);
      const en = new THREE.Mesh(new THREE.BoxGeometry(FL + 1, .16, 1.6), wood); en.position.set(0, .95, 1); F.add(en);
      for (let i = 0; i <= n; i++) { const x = -FL / 2 + i * bay, c = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, Hh, 10), wood); c.position.set(x, Hh / 2 + .5, .12); F.add(c); }
      for (let i = 0; i < n; i++) { const x = -FL / 2 + (i + .5) * bay, d = new THREE.Mesh(new THREE.BoxGeometry(bay - .5, Hh * .62, .1), lat); d.position.set(x, .9 + Hh * .31, .08); F.add(d);
        for (let k = 1; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.05, Hh * .62, .14), wood); b.position.set(x - (bay - .5) / 2 + k * (bay - .5) / 6, .9 + Hh * .31, .12); F.add(b); }
        const kw = new THREE.Mesh(new THREE.BoxGeometry(bay - .4, Hh * .25, .1), plas); kw.position.set(x, .9 + Hh * .62 + Hh * .14, .08); F.add(kw); }
      const nk = new THREE.Mesh(new THREE.BoxGeometry(FL + .6, .35, .3), wood); nk.position.set(0, .9 + Hh * .62, .16); F.add(nk);
      F.position.set(fx + nx * .08, hd.y, fz + nz * .08); F.rotation.y = ang; g.add(F); }
        g.add(V); world.add(g); QW.kitain = { Lp: Math.round(Lp), fx, fz, nx, nz, hx: hd.x, hz: hd.z, W: hd.W, Lg: hd.Lg, sm: [sm.x, sm.z], n: L.length }; }
}
/* ---------- 2026-10-27 本人「デジタルとフィジカルが融合した空間に」：写実の地の上に、光の等高線・地面のグリッド・走査の輪・データの粒を薄く重ねる（上品に・やりすぎない） ---------- */
var DIGI = { u: null };
function buildDigi(geo) {
  const u = DIGI.u = { uT: BLDU.t, uCam: { value: new THREE.Vector3() }, uK: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uT; uniform vec3 uCam; uniform float uK; varying vec3 vW;
      float ln(float v,float w){ float f=fwidth(v); return 1.-smoothstep(w*.5,w*.5+f*1.2,abs(fract(v)-.5)*1.); }
      void main(){ float d=distance(vW.xz,uCam.xz); if(d>90.) discard;
        float fade=smoothstep(2.5,8.,d)*(1.-smoothstep(45.,88.,d));
        float g=max(ln(vW.x/8.+.5,.035),ln(vW.z/8.+.5,.035))*.55;                 // 8 m の光のグリッド
        float c=ln(vW.y/.5+.5,.06)*.9;                                             // 0.5 m ごとの光の等高線（地形の起伏）
        float r=fract(d/34.-uT*.12); float ring=exp(-pow((r-.98)*60.,2.))*1.4;     // 見る人から広がる走査の輪
        float dots=step(.93,fract(vW.x*.5))*step(.93,fract(vW.z*.5))*.6;           // 2 m ごとの点（点群のような格子）
        vec3 col=vec3(.42,.86,.96); float a=(g+c+dots)*.11+ring*.12*(1.-smoothstep(20.,80.,d));
        gl_FragColor=vec4(col*a*fade*uK,1.); }` });
  const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 3; mesh.name = "digiGround"; mesh.frustumCulled = false; world.add(mesh); DIGI.mesh = mesh;
  // データの粒：見る人のまわり 60 m を巡る小さな光の粒が、地面からゆっくり昇る
  const N = MOBILE ? 500 : 1100, P = new Float32Array(N * 3); let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { P[i * 3] = r() * 120 - 60; P[i * 3 + 1] = r(); P[i * 3 + 2] = r() * 120 - 60; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(P, 3));
  const pm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `uniform float uT; uniform vec3 uCam; varying float vA; void main(){ vec3 p=position; p.xz=mod(p.xz-uCam.xz+60.,120.)-60.+uCam.xz; float ph=fract(p.y+uT*.035); p.y=uCam.y-1.6+ph*9.;
        float d=distance(p.xz,uCam.xz); vA=sin(ph*3.1416)*(1.-smoothstep(25.,58.,d))*smoothstep(3.,8.,d); vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(90./-mv.z,1.,3.5); }`,
    fragmentShader: `uniform float uK; varying float vA; void main(){ vec2 q=gl_PointCoord-.5; float a=1.-smoothstep(.2,.5,length(q)); gl_FragColor=vec4(vec3(.55,.92,1.)*a*vA*.55*uK,1.); }` });
  const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 9; pts.visible = false; /* 12-01 本人の決まり：光の点は使わない */ world.add(pts); DIGI.pts = pts;
}
function digiTick(dt) { if (!DIGI.u) return; DIGI.u.uCam.value.copy(camera.position); const want = QW.mode === "walk" || QW.mode === "descend" ? 1 : QW.mode === "fly" ? .5 : 0; DIGI.u.uK.value += (want - DIGI.u.uK.value) * Math.min(1, dt * 2); const on = DIGI.u.uK.value > .01; DIGI.mesh.visible = DIGI.pts.visible = false; }
