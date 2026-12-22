/* sidewalk1216 */
/* 谷の街（渋谷） ── 2026-10-26 蔵造りの町（川越）の app.js を写して、渋谷の中身で組み直した（川越・大宮のファイルは触っていない）。未公開。
   町並みは霧と線の地（不透明の壁を立てない）。Qualia の目印・碧・かさねっこが主役。原点＝忠犬ハチ公像 35.65906N 139.70063E。
   以下は川越の版の説明（作りは同じ）：
   3D 地図（上空）から始める場所を選ぶ → 降りて歩く（見回しながら）／鳥になって飛ぶ／生きもの（いきものメガネ）になる。
   左の層の一覧：いきものメガネ・touch・sound（sho を含む）・nature・culture（歴史を含む）の 5 つ。触れると重ねる／外す（既定は全部重ねる）。
   建物は OpenStreetMap の平面を、電脳の HUD のような半透明の薄いグラフィックに（高さは模式）。一番街の店蔵の型と時の鐘だけ写実の 3D。
   座標：x＝東 m・y＝標高 m・z＝南 m（原点＝時の鐘 35.92348N 139.48334E）。
   walk 氷川（web/lite/app.js）の作りを写して、川越の中身で組み直した（氷川のファイルは触っていない）。 */
import * as THREE from "three";
import { sightBob } from "../kit/sight_look.js?v=2qv";   // 11-05 本人「いきものメガネ のような風景の質感に」：sight の霞（近くから淡く）と目の揺れ。木もれ日は木の下にだけ落ちるもので、空のひらけた通りには落とさない
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { QLAYERS, makeMarker, makeLabel, glowTex } from "./layers.js?v=k5qv";
import { makeQMarks, placeLabels } from "./qmarks.js?v=k19s7qv";
import { makeWorldLayers } from "./worldlayers.js?v=w16zqv";   // 10-28 晩：層は世界の中に（関係の線・見下ろす／見上げるでミクロ⇄マクロ）
import { groundFarMat } from "../kit/ground_far.js?v=7qv";
const QM_OPT = { overWalls: true };   // 2026-10-27 夜：Qualiaverse 共通の基準（大宮・川越・渋谷で同じ）
import { kuraMats, kuraGeos, machiGeos, bellGeos, W0, D0 } from "./kura.js?v=k9";
import { BellSynth } from "./bell.js?v=k1";
import { makeHereWalk } from "./herewalk.js?v=2qv";
import { installNav } from "../kit/nav.js?v=n16qv";   // 10-29 操作の設計（3 版共通）
import { makeSoundWalk } from "./soundwalk.js?v=1qv";
import { makeAmbience } from "./ambience.js?v=1";
import { SPOTS } from "./sounds.js?v=s1";
import { makeEarWalk } from "./earwalk.js?v=1";
import { makeAreas } from "./areas.js?v=2m";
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
const QW = window.__qw = { ready: false, mode: "boot", tm: { m0: performance.now() } }; QW.THREE = THREE;
const VER = "20261122p1";
const status = t => { const e = $("#bootStatus"); if (e) e.textContent = t; };

/* ---------- 描画 ---------- */
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: "high-performance" });
const PR_MAX = MOBILE ? Math.min(devicePixelRatio,1.85) : Math.min(devicePixelRatio,1.85);
let pr = PR_MAX; renderer.setPixelRatio(pr);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;   /* 11-03 sight と同じ色の出し方 */
QW.renderer = renderer;
const scene = new THREE.Scene(), world = new THREE.Group(); scene.add(world); QW.scene = scene;
/* 2026-10-26 本人「Qualia がメインで、風景はそのオーバーレイ」（氷川と同じ）：層を重ねているあいだ、風景（トーンマップされる物）だけ一段控えめに。印・碧・かさねっこ・札は除く。層をすべて外すと元へ */
// 2026-11-06 コモングラウンド：情報層を重ねても、物理風景の色と明暗を保つ。
const LANDG = { value: 0 }, LZERO = { value: 0 }; QW.LANDG = LANDG;
THREE.ShaderChunk.tonemapping_pars_fragment = "uniform float uLandG;\n" + THREE.ShaderChunk.tonemapping_pars_fragment;
THREE.ShaderChunk.tonemapping_fragment += `
#if defined( TONE_MAPPING )
{ float lu = dot(gl_FragColor.rgb, vec3(.2126, .7152, .0722)); vec3 lg = mix(vec3(lu), gl_FragColor.rgb, .85) * vec3(.94); gl_FragColor.rgb = mix(gl_FragColor.rgb, lg, uLandG); }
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
const FOG = new THREE.Color("#a9b0b8");   /* 11-26 本人「地面が白すぎ」→ 霞を灰に寄せて暗く */   // 2026-10-29 夜 本人「淡くなりすぎ」→ 少し濃く（#d2d8df→#c6ced8）・歩くときの霞は 300 m から。以前の注記：空の写真の地平の色（#dddfe4 付近）に合わせ、地面の果てと空の継ぎ目を消す（旧 #b9c8d6）
scene.fog = new THREE.Fog(FOG, 900, 3800);
const hemi = new THREE.HemisphereLight("#dbe6f4", "#5a5246", 0.78); scene.add(hemi); scene.environmentIntensity = .62;   /* 2026-12-07 夜：建物の面が平たく見える→空の照り返しを弱め、日の当たる面と陰の面の差を出す */
const sun = new THREE.DirectionalLight("#ffeedd", 3.1); sun.position.set(-420, 380, 160); scene.add(sun, sun.target);
{ const setSun = () => { const d = sunDir(35.65906, 139.70063); sun.position.set(d.x * 600, d.y * 600, d.z * 600); QW.sunAE = [Math.round(d.az), Math.round(d.el)]; }; setSun(); setInterval(setSun, 300000); }   // 11-02 本人決定：太陽の向きは、いまの日時とこの場所から計算（kit/sunpos.js・夜は光の高さだけ 12 度で止める）   // 午後の西日（一番街の東側の店蔵の正面を照らす向き）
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
const MAPV = .2;   /* 2026-10-28 本人：3D 地図は航空写真の地に、淡い線と面を重ねる */
const CYBER = { v: { value: 1 }, scan: { value: 0 } };   // 3D 地図の地面：暗い地に細い格子・等高線・ゆっくり流れる光の走査（1＝地図・0＝歩く）
const TL0 = () => new THREE.TextureLoader();
const DET = { t: { value: null }, k: { value: 0 } };   // 2026-10-27 渋谷：歩くときの地面に、写実の舗装の細部（Poly Haven「Concrete Pavement」CC0）を足もとの座標で重ねる
const cyberize = sh => { sh.uniforms.uCy = CYBER.v; sh.uniforms.uScan = CYBER.scan; sh.uniforms.uDet = DET.t; sh.uniforms.uDetK = DET.k;
  sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\nif(uDetK>.001){ { float l0=dot(diffuseColor.rgb,vec3(.299,.587,.114)); diffuseColor.rgb=mix(diffuseColor.rgb, vec3(l0)*vec3(1.03,1.,.95), .72*min(1.,uDetK/.8)); }   /* 11-16：空中写真の屋根や植え込みの青緑が地面のまだらに見えた＝歩くときは色を抜いて舗装の灰に */ vec3 dt=texture2D(uDet, vCw.xz/2.6).rgb; float lu=dot(diffuseColor.rgb,vec3(.333)); float dk=uDetK*.8*(1.-smoothstep(24.,75.,distance(vCw,cameraPosition))); diffuseColor.rgb=mix(diffuseColor.rgb, mix(vec3(lu*.9+.18), diffuseColor.rgb, .35)*dt*1.9, dk); vec2 tq=vCw.xz/2.6*vec2(3.,6.); float tr=floor(tq.y), tc=floor(tq.x+mod(tr,2.)*.5); float th=fract(sin(dot(vec2(tc,tr),vec2(12.9898,78.233)))*43758.5); diffuseColor.rgb*=mix(1., .9+th*.2, dk/.8); }   /* 2026-10-29 足もと：平板を一枚ずつ明るさ ±10％で揺らす（pave_c は 3 列×6 段の馬目地） */   // 遠くは細部を消す（斜めの縞を出さない）");
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCw;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvCw=(modelMatrix*vec4(transformed,1.)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uCy; uniform float uScan; uniform sampler2D uDet; uniform float uDetK; varying vec3 vCw;\nfloat gridL(vec2 p, float s){ vec2 q=abs(fract(p/s+.5)-.5)*s; vec2 w=fwidth(p)*1.3; vec2 l=1.-smoothstep(vec2(0.),w,q); return max(l.x,l.y); }")
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nif(uCy>.001){ vec2 p=vCw.xz; float fw=length(fwidth(p)); float g1=gridL(p,100.), g2=gridL(p,20.)*(1.-smoothstep(1.5,5.,fw)); float hh=vCw.y; float cq=abs(fract(hh+.5)-.5); float cl=1.-smoothstep(0.,fwidth(hh)*1.3,cq); float sc=exp(-pow((p.y-uScan)/60.,2.)); vec3 ln=vec3(.32,.78,.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01,.025,.045),uCy); totalEmissiveRadiance+=uCy*(ln*(g1*.1+g2*.03+cl*.14)+ln*sc*(.04+g1*.12+cl*.22)); }"); };
TL0().load("web/tex/pave_c.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; DET.t.value = t; });
new THREE.TextureLoader().load("web/tex/sky.webp", t => { t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; QW.skyBg = t; if (PFM.sky) PFM.sky.value = t; if (CYBER.v.value < .5) scene.background = t; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); });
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
  const [rx0, rz0] = ll2(139.6142578125, 35.728677044851686), [rx1, rz1] = ll2(139.74609375, 35.62158189955968);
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
  const [g, c, dem] = await Promise.all([fetch("web/geo/geo.json?v=" + VER).then(r => r.json()), fetch("web/app/content.json?v=20261221a").then(r => r.json()), fetch("web/geo/dem.bin?v=" + VER).then(r => r.arrayBuffer()), loadNet()]);   // 歩ける道（30 KB）も一緒に
  G = g; C = c; DEM = new Int16Array(dem); QW.G = G; QW.C = C; QW.tm.f = performance.now() - T0;
  const d = G.dem, st = MOBILE ? 2 : 1, nx = Math.floor((d.nx - 1) / st) + 1, nz = Math.floor((d.nz - 1) / st) + 1;
  const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), idx = [];
  const ph = G.photo;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = d.x0 + i * st * d.cell, z = d.z0 + j * st * d.cell;
    pos[k * 3] = x; pos[k * 3 + 1] = DEM[(j * st) * d.nx + i * st] / 100; pos[k * 3 + 2] = z; uv[k * 2] = (x - ph.x0) / (ph.x1 - ph.x0); uv[k * 2 + 1] = 1 - (z - ph.z0) / (ph.z1 - ph.z0); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c2 = a + nx, e = c2 + 1; idx.push(a, c2, b, b, c2, e); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, color: "#55534e" });   // 2026-10-23 本人「舗装が白くて眩しい」→ 明度を下げ、少し暖かい灰へ（写真が来たら #9c968c）
  mat._obc = cyberize; desat(mat);
  { const o = mat.onBeforeCompile, E = { value: new THREE.Vector4(d.x0, d.z0, d.x0 + (d.nx - 1) * d.cell, d.z0 + (d.nz - 1) * d.cell) };   // 2026-10-29 遠景：地形の縁（外の地面より高い所で切れて、地平に濃い段が出ていた）を、縁の 260 m で霞の色へ溶かす。歩くときだけ（3D 地図は変えない）
    mat.onBeforeCompile = sh => { o(sh); sh.uniforms.uEdgeB = E; sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uEdgeB;").replace("#include <fog_fragment>", "#include <fog_fragment>\n#ifdef USE_FOG\n{ vec2 ed = min(vCw.xz - uEdgeB.xy, uEdgeB.zw - vCw.xz); float ek = (1. - smoothstep(0., 260., min(ed.x, ed.y))) * (1. - uCy); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ek); }\n#endif"); }; }   // 2026-10-23 夜：空中写真は 3D 地図では使わない（電脳の地図に）。歩くときの地面のためだけに、起動のあとで読む
  setTimeout(() => texP(MOBILE ? "web/geo/photo_1k.webp" : "web/geo/photo_2k.webp").then(photo => { mat.map = photo; mat.color.set("#8d9197");   /* 11-20 採点：駅前の地面が土に見えた → 空中写真の色を冷たい灰へ（舗装に見える色） */ mat.needsUpdate = true; }).catch(() => { }), 1800); const terrain = new THREE.Mesh(geo, mat); terrain.name = "terrain"; world.add(terrain); QW.terrain = terrain;
  { const far = new THREE.Mesh(new THREE.CircleGeometry(12000, 48), new THREE.MeshBasicMaterial({ color: FOG })); far.rotation.x = -Math.PI / 2; far.position.set(0, (DEM ? Math.min(...[d.x0].map(() => 8)) : 8), -500); far.renderOrder = -5; far.name = "farGround"; world.add(far); }   // 地形の外（地平線の下）を霧の色で埋める（空の画像の下半分の黄土色を出さない）
  /* 2026-10-27 本人「デジタルとフィジカルの融合」：写実の地の上に、情報の層を薄く重ねる＝光の等高線（1 m ごと・谷の形が足もとで読める）・地面の光のグリッド（10 m）・
     見る人から広がる走査の輪・データの粒。地形（国土地理院の標高）に沿う。上品に、やりすぎない（歩く・飛ぶ・生きもののときだけ） */
  { const om = new THREE.ShaderMaterial({ uniforms: { t: BLDU.t, k: FUSE.k, cp: { value: camera.position } }, transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending,
      polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
      vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform float t, k; uniform vec3 cp; varying vec3 vW;
        float L(float v, float w){ float f = fwidth(v) * 1.2 + 1e-4; return 1. - smoothstep(w, w + f, abs(fract(v + .5) - .5)); }
        void main(){ if (k < .001) discard; vec2 p = vW.xz; float d = length(p - cp.xz); float near = 1. - smoothstep(25., 140., d); float feet = smoothstep(1.2, 4., d);
          float slope = fwidth(vW.y) / max(1e-4, length(fwidth(p))); float con = L(vW.y, .018) * (.55 + .45 * step(fract(vW.y / 5. + .1), .2)) * smoothstep(.02, .08, slope) * (1. - smoothstep(.6, 1.6, fwidth(vW.y) / .045));   /* 11-16：平らな広場で等高線が大きな青緑のまだらになっていた＝細くし、平らな所と遠くの潰れる所は出さない */   // 平らな谷の底でも等高線を薄く残す（谷の形が読める）   // 平らな所では帯にしない          // 1 m の等高線（5 m ごとを少し強く）
          vec2 g = abs(fract(p / 10. + .5) - .5) * 10.; vec2 gw = fwidth(p) * 1.3; float grid = max(1. - smoothstep(0., gw.x, g.x), 1. - smoothstep(0., gw.y, g.y));
          float cell = step(.82, fract(sin(dot(floor(p / 2.5), vec2(12.9898, 78.233))) * 43758.5)); vec2 cq = fract(p / 2.5) - .5; float grain = cell * (1. - smoothstep(.04, .07, length(cq))) * (.5 + .5 * sin(t * 1.7 + p.x * .3));
          float ring = exp(-pow((d - mod(t * 14., 160.)) / 2.2, 2.)) * (1. - smoothstep(60., 160., d));
          vec3 cA = vec3(.42, .86, .78), cB = vec3(.45, .74, .95);
          vec3 c = cA * con * 1.05 + cB * grid * .1 * smoothstep(15., 45., d) +   /* 11-02 採点 P1：足もとの 10 m の格子は通りを横切る細い線に見える＝近くでは消し、遠くも淡く */  vec3(.8, .95, 1.) * grain * .25 + cB * ring * .4 * (.6 + con * 1.2 + grid * .9);
          gl_FragColor = vec4(c * k * near * feet * .5, 1.); }   /* 11-13 採点：足もとの地面が灰緑の膜に見える＝光の層を半分に */` });
    const ov = new THREE.Mesh(geo, om); ov.position.y = .32; ov.renderOrder = 3; ov.name = "fusion"; ov.frustumCulled = false; world.add(ov); QW.fusion = ov; }
  QW.tm.t = performance.now() - T0; buildRoute(); buildRoads(); buildFarGround(); QW.late = () => { buildMarkings(); buildWater(); };   /* 11-03 起動を軽く：路面の標示と水は、操作できるようになってから */ QW.tm.r = performance.now() - T0;   // 広場の石の面は、地面の舗装の細部とつなぎ目ができたのでやめた（10-27）
  if (G.near) setTimeout(() => texP(MOBILE ? "web/geo/near_lo.webp" : "web/geo/near_hi.webp").then(t => {   // 道筋のまわりだけ、細かい写真（約 0.5 m）を上に重ねる
    const n = G.near, d2 = G.dem, i0 = Math.max(0, Math.floor((n.x0 - d2.x0) / d2.cell)), i1 = Math.min(d2.nx - 1, Math.ceil((n.x1 - d2.x0) / d2.cell)), j0 = Math.max(0, Math.floor((n.z0 - d2.z0) / d2.cell)), j1 = Math.min(d2.nz - 1, Math.ceil((n.z1 - d2.z0) / d2.cell));
    const w = i1 - i0 + 1, h = j1 - j0 + 1, P = new Float32Array(w * h * 3), U = new Float32Array(w * h * 2), I = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, x = d2.x0 + (i0 + i) * d2.cell, z = d2.z0 + (j0 + j) * d2.cell; P[k * 3] = x; P[k * 3 + 1] = DEM[(j0 + j) * d2.nx + i0 + i] / 100 + .02; P[k * 3 + 2] = z; U[k * 2] = (x - n.x0) / (n.x1 - n.x0); U[k * 2 + 1] = 1 - (z - n.z0) / (n.z1 - n.z0); }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(P, 3)); g2.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g2.setIndex(I); g2.computeVertexNormals();
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m2 = new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: "#8f8a82", polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    m2.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n float eg=min(min(vMapUv.x,1.-vMapUv.x),min(vMapUv.y,1.-vMapUv.y)); if(eg<0.) discard;"); };
    m2._obc = m2.onBeforeCompile; desat(m2);
    const near = new THREE.Mesh(g2, m2); near.renderOrder = 1; world.add(near); QW.near = near;
  }).catch(() => { }), 2200);
}
/* 道：OSM の道を地面に沿った帯に（道筋 A は HUD の光る線を重ねる） */
let ASPH = null;
function roadMat() {   // 道の面：Poly Haven「Asphalt 04」（CC0）の色・法線・粗さ。3 m ごとに繰り返し、大きなむら（補修跡・踏まれた筋）を重ねて繰り返しを目立たせない
  if (ASPH) return ASPH;
  const ld = (u, srgb) => { const t = TL.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 12; return t; };
  const m = new THREE.MeshStandardMaterial({ map: ld("web/tex/asphalt_c.webp", true), normalMap: ld("web/tex/asphalt_n.webp"), normalScale: new THREE.Vector2(.9, .9), roughnessMap: ld("web/tex/asphalt_r.webp"), roughness: 1, color: "#6a6763", metalness: 0, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vWxz;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWxz=(modelMatrix*vec4(transformed,1.)).xz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vWxz;\nfloat n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}")
      .replace("#include <map_fragment>", "#include <map_fragment>\n float big=n2(vWxz*.07)*.6+n2(vWxz*.23)*.4; float pch=smoothstep(.62,.66,n2(vWxz*.045+3.1)); diffuseColor.rgb*=mix(.86,1.1,big); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.78,pch*.8); { float ax = fract(vMapUv.x * .86); float trk = smoothstep(.12, .2, ax) * (1. - smoothstep(.3, .38, ax)) + smoothstep(.62, .7, ax) * (1. - smoothstep(.8, .88, ax)); diffuseColor.rgb *= 1. - trk * .12 * (.6 + .4 * n2(vWxz * .4)); float oil = smoothstep(.78, .82, n2(vWxz * .35 + 7.)) * (1. - trk); diffuseColor.rgb *= 1. - oil * .18; float sl = smoothstep(.7, .74, n2(vWxz * .02 + 11.)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.1, 1.06), sl * .6); }   /* 12-01 採点 P2「路面が単調」：轍の筋・油じみ・古い舗装の明るい区画（模式） */");
  };
  return ASPH = m;
}
function ribbon(pts, w, lift = .05, uvScale = 3) {
  const P = [], U = [], I = []; let acc = uvScale===1.2 && pts.length ? ((Math.imul(Math.round(pts[0][0]*10),31)^Math.round(pts[0][1]*10))&127)*.4 : 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const nx = -tz * w / 2, nz = tx * w / 2, p = pts[i];
    P.push(p[0] + nx, groundY(p[0] + nx, p[1] + nz) + lift, p[1] + nz, p[0] - nx, groundY(p[0] - nx, p[1] - nz) + lift, p[1] - nz); U.push(0, acc / uvScale, w / uvScale, acc / uvScale);
    if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function densify(pts, step = 3) { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; }
function buildRoads() {
  const gs = []; const cp = [0, 0];
  for (const r of G.roads) { if (/^(footway|path|steps|cycleway|service|track)$/.test(r.k)) continue;   // 渋谷：横断歩道や歩道の細い線を帯にすると、交差点で縞になった
     const near = r.p.some(p => Math.hypot(p[0] - cp[0], p[1] - cp[1]) < 1400); if (!near) continue; gs.push(ribbon(densify(r.p, 4), r.w, .04 + r.w * .002)); }
  const m = new THREE.Mesh(mergeIdx(gs), roadMat()); m.name = "roads"; world.add(m); QW.roads = m;
  paveStreets(G.roads.filter(r => /大正浪漫|クレアモール/.test(r.nm)).map(r => ({ k: /大正浪漫/.test(r.nm) ? "T" : "M", P: r.p, w: r.w + .4 })));
  // 歩道（模式）：車の通る道の両わきに、コンクリートの舗装の帯を道の下に敷く（Poly Haven「Concrete Pavement」CC0）
  const sw = []; for (const r of G.roads) { if (r.w < 7) continue; if (!r.p.some(p => Math.hypot(p[0], p[1] - 400) < 900)) continue; sw.push(ribbon(densify(r.p, 4), r.w + 4.6, .03, 1.2)); }
  if (sw.length) { const ld = (u, srgb) => { const t = TL.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
    const pm = new THREE.MeshStandardMaterial({ map: ld("web/tex/pave_c.webp", true), normalMap: ld("web/tex/pave_n.webp"), color: "#9c958a", roughness: 1, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5 });
    pm.normalScale.set(1.6, 1.6); pm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n{ vec2 tq = vMapUv * vec2(3., 6.); float tr = floor(tq.y); float tc = floor(tq.x + mod(tr, 2.) * .5); float th = fract(sin(dot(vec2(tc, tr), vec2(12.9898, 78.233))) * 43758.5); float th2 = fract(th * 17.31); diffuseColor.rgb *= .9 + th * .2; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.04, 1., .95), step(.7, th2) * .6); }"); }; pm.customProgramCacheKey = () => "walkTile";   // 2026-10-29 足もと：平板（pave_c は 1 枚に 3 列×6 段の馬目地）を一枚ずつ明るさ ±10％・わずかな黄み（3 割の板）で揺らし、法線を 1.6 倍に。近寄っても同じ板が並ぶ一枚の模様に見えないように
    const pv = new THREE.Mesh(mergeIdx(sw), pm); pv.name = "walkway"; world.add(pv); QW.pave = pv; }
}
/* 2026-10-26 通りごとの舗装（模式）：大正浪漫夢通り＝石の平板（Poly Haven「Stone Tiles 02」CC0）、クレアモール＝御影石の平板（Poly Haven「Granite Tile」CC0）。中央通りはアスファルトのまま */
const PAVE = {};
function buildPlaza() {   // 渋谷：駅前の広場（OSM の歩行者の面）に、写実の石の舗装（Poly Haven「Granite Tile」CC0・模式）。地形に沿わせる。上にデジタルの層（fusion）が重なる
  const gs = [];
  for (const f of G.plaza || []) { const pts = []; for (let i = 0; i + 1 < f.length; i += 2) pts.push(new THREE.Vector2(f[i], f[i + 1])); if (pts.length < 3) continue;
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts)); const p = g.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); p.setXYZ(i, x, groundY(x, z) + .09, z); uv.push(x / 2.4, z / 2.4); }
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.computeVertexNormals(); gs.push(g); }
  if (!gs.length) return; const pm = paveMat("G").clone(); pm.side = THREE.DoubleSide; pm.color.set("#7c7872"); const m = new THREE.Mesh(mergeIdx(gs), pm); m.name = "plaza"; m.renderOrder = 1; world.add(m); QW.plaza = gs.length;
}
function offsetLine(P, d) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; out.push([P[i][0] - tz / l * d, P[i][1] + tx / l * d]); } return out; }
function markMat(kind) {   // 路面標示（白・実寸の模式）：0＝実線、1＝破線（5 m 引いて 5 m あける）、2＝横断歩道の縞（幅 45 cm・間 45 cm）
  const m = new THREE.MeshStandardMaterial({ color: "#f6f5f0", emissive: "#5a5a56", emissiveIntensity: .28, roughness: .86, metalness: 0, fog: true, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -10 });
  m.onBeforeCompile = sh => {
    const stripe = kind===1?'vUv.y / 10.':kind===2?'vUv.x / .9':'0.';
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    {
      float uRoad=${stripe};
      float footprintRoad=max(fwidth(vUv.x),fwidth(vUv.y));
      float stripeWidth=max(.0001,fwidth(uRoad));
      float coverageRoad=1.-smoothstep(.14,.68,footprintRoad);
      float edgeRoad=abs(fract(uRoad+.25)-.5);
      float paintRoad=${kind===0?'1.':'1.-smoothstep(.25-min(.24,stripeWidth*.5),.25+min(.24,stripeWidth*.5),edgeRoad)'};
      vec2 grainRoad=floor(vUv*vec2(71.,57.));
      vec3 aRoad=fract(grainRoad.xyx*vec3(.1031,.1030,.0973));
      aRoad+=dot(aRoad,aRoad.yzx+33.33);
      float chipRoad=fract((aRoad.x+aRoad.y)*aRoad.z);
      float detailRoad=1.-smoothstep(.005,.024,footprintRoad);
      diffuseColor.rgb*=mix(.86,.63+.36*chipRoad,detailRoad)*mix(.48,1.,coverageRoad)*(.48+.52*paintRoad);
      if(paintRoad<.12)discard;
      float dist83=length(vViewPosition);
      float fade83=1.-smoothstep(8.,33.,dist83);
      diffuseColor.rgb=mix(vec3(.085,.081,.078),diffuseColor.rgb,fade83);
      totalEmissiveRadiance*=fade83;
      if(dist83>40.)discard;
    }`);
  };
  m.defines = { USE_UV: "" }; m.customProgramCacheKey = () => "mark1318" + kind; return m;
}
function buildMarkings() {   // 2026-10-27 本人「道路もリアルに」：横断歩道（OSM の crossing）・車道の中央の破線と外側線・縁石（模式・実寸）。店名や字は描かない
  const solid = [], dash = [], zebra = [], curb = [];
  for (const r of G.roads) { if (!/^(trunk|primary|secondary|tertiary|unclassified|residential)$/.test(r.k) || r.p.length < 2) continue; const P = densify(r.p, 3);
    if (r.w >= 7) { dash.push(ribbon(P, .15, .07, 1)); for (const sg of [-1, 1]) { const E = offsetLine(P, sg * (r.w / 2 - .35)); solid.push(ribbon(E, .15, .07, 1)); curb.push(ribbon(offsetLine(P, sg * (r.w / 2 + .12)), .24, .16, 1)); } }
    else if (r.w >= 5) { for (const sg of [-1, 1]) curb.push(ribbon(offsetLine(P, sg * (r.w / 2 + .1)), .2, .14, 1)); } }
  for (const x of G.xing || []) { const P = []; for (let i = 1; i + 1 < x.length; i += 2) P.push([x[i], x[i + 1]]); if (P.length > 1) zebra.push(ribbon(densify(P, 2), x[0], .075, 1)); }
  const add = (gs, mat, nm) => { if (!gs.length) return; const m = new THREE.Mesh(mergeIdx(gs), mat); m.name = nm; m.renderOrder = 1; world.add(m); };
  add(solid, markMat(0), "markSolid"); add(dash, markMat(1), "markDash"); add(zebra, markMat(2), "zebra");
  add(curb, new THREE.MeshStandardMaterial({ color: "#a9a6a0", roughness: .9, map: TL.load("web/tex/pave_c.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; }), polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9 }), "curb");
  QW.marks = { solid: solid.length, dash: dash.length, zebra: zebra.length, curb: curb.length };
}
const PFM = {};
function plateauFacadeMat() {   // 案 1（10-27）：PLATEAU の形に、CC0 の写実の質感をビルごとに振り分ける。外壁＝漆喰（Poly Haven White Plaster）・石（Granite Tile）・ガラスのカーテンウォール・金属パネル。
  if (PFM.m) return PFM.m;   // ビルごとの振り分けは、位置（30 m の区画）の乱数と高さ（高いほどガラス）。屋根は灰の防水面。店名・看板・広告は描かない
  const ld = u => TL.load(u, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 2 : 8; });
  const tP = ld("web/tex/plaster_c.webp"), tG = ld("web/tex/granite_c.webp");
  const m = new THREE.MeshStandardMaterial({ color: "#cfcfca", roughness: .9, metalness: 0, side: THREE.DoubleSide });   /* 11-23 7 周目 P2「地平の白い線が騒がしい」：標示の白を少し落とす */
  const SKYU = PFM.sky = { value: QW.skyBg || null };   // 10-27 P2：ガラスに空を映す（空の写真〔web/tex/sky.webp〕を反射の向きで引く）
  m.onBeforeCompile = sh => { sh.uniforms.tP = { value: tP }; sh.uniforms.tG = { value: tG }; sh.uniforms.tSky = SKYU;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 hb; varying vec2 vHb; flat varying float vBr; varying vec3 vPw; varying vec3 vNw;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nif (abs(objectNormal.y) < .6) objectNormal = normalize(vec3(objectNormal.x, 0., objectNormal.z));   /* 12-07 採点「ビルの面が平板・モザイク」：PLATEAU の壁は細かな三角の面ごとにわずかに傾き、光がモザイクに割れる → 壁の向きだけを残す */").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float wv = 1. - abs(objectNormal.y); transformed += objectNormal * wv * (.022 * sin(position.y * .29 + position.x * .17 + position.z * .11) + .012 * sin(position.x * .93 - position.z * .71 + position.y * .05)); }   /* 12-07 採点「ビルの面が平板」：壁を数 cm だけゆらす（定規で引いた面にしない） */").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvHb = hb; vBr = hb.y; vPw = (modelMatrix * vec4(transformed, 1.)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tP, tG, tSky; varying vec2 vHb; flat varying float vBr; varying vec3 vPw; varying vec3 vNw; float isW = 0.; vec3 emi = vec3(0.);\nvec3 skyR(vec3 R) { vec2 q = vec2(atan(R.z, R.x) / 6.2832 + .5, asin(clamp(R.y, -1., 1.)) / 3.1416 + .5); vec3 c = texture2D(tSky, q).rgb; return R.y < 0. ? mix(c, vec3(.05, .055, .06), smoothstep(0., -.25, R.y)) : c; }").replace("#include <map_fragment>", `#include <map_fragment>
      vec3 Nn = normalize(vNw); float hb0 = vHb.x, br = vBr;   /* 12-07：棟の乱数は面の中で補間すると桁落ちし、乱数が画素ごとに割れて砂嵐のモザイクになった → 補間しない値で渡す */
      if (abs(Nn.y) > .6) {   // 屋上：防水の面（灰・緑灰・砂利）・1 m の継ぎ目・設備の台と影・雨の染み
        vec2 rq = vPw.xz; float g = texture2D(tG, rq / 6.).r, g2 = texture2D(tP, rq / 9.).r;
        float rt = fract(br * 3.7); vec3 base = rt < .45 ? vec3(.15, .155, .16) : rt < .75 ? vec3(.12, .16, .14) : vec3(.19, .18, .165);
        vec2 sm = fract(rq / vec2(1., 1.8)); float seam = max(step(.97, sm.x), step(.985, sm.y)) * (rt < .75 ? 1. : 0.);
        vec2 eq = floor(rq / 5.5); float er = fract(sin(dot(eq + br * 17., vec2(41.3, 289.1))) * 43758.5); vec2 ef = fract(rq / 5.5);
        float unit = step(.78, er) * step(.12, ef.x) * step(ef.x, .78) * step(.15, ef.y) * step(ef.y, .7); float ush = step(.78, er) * step(.78, ef.x) * step(ef.x, .95) * step(.15, ef.y) * step(ef.y, .8);
        vec3 col = base * (.7 + .6 * g) * (1. - .3 * smoothstep(.5, .75, g2)); col *= 1. - seam * .35; col *= .8 + .2 * smoothstep(0., 2., min(fract(rq.x / 23.) , fract(rq.y / 23.)) * 23.);
        col = mix(col, vec3(.3, .31, .31) * (.9 + .15 * g), unit); col *= 1. - ush * .5;
        diffuseColor.rgb = col; isW = -unit * .5; }
      else {
        float hz = abs(Nn.x) > abs(Nn.z) ? vPw.z : vPw.x; vec2 fu = vec2(hz, vPw.y);
        vec2 cell = floor(vPw.xz / 30.); float r = fract(sin(dot(cell, vec2(12.9898, 78.233)) + br * 917.3) * 43758.5); float r2 = fract(r * 7.31);   /* 12-01 x/14 採点 P1「同じ窓格子の箱のくり返し」：区画でなく棟ごと（br）に素材・窓割りを振る */
        float tall = smoothstep(55., 90., vPw.y + 0.);
        float kind = r < .5 + tall * .35 ? 2. : r < .78 ? 1. : 3.;   // 2 ガラス・1 石・0 漆喰・3 金属パネル
        float r3 = fract(r * 5.17), r4 = fract(r * 3.71); float fh = (kind == 2. ? 3.9 : 3.5) * mix(.92, 1.1, r4), bw = (kind == 2. ? 1.5 : kind == 1. ? 1.2 : 3.0) * mix(.8, 1.35, r3);   // 11-05 採点 P2「窓が同じ形の繰り返し」：建物ごとに階高・窓の幅・窓の形を変える
        vec2 c = vec2(fract(fu.x / bw), fract(fu.y / fh)); float fl = floor(fu.y / fh);
        vec3 tint = fract(r2 * 9.1) < .3 ? vec3(.78, .68, .58) : fract(r2 * 9.1) < .5 ? vec3(.9, .88, .82) : mix(vec3(.86, .84, .8), vec3(.66, .68, .7), r2);   /* タイル張りの茶・明るい吹付けを混ぜる */
        float bk = smoothstep(.3, .7, texture2D(tG, fu / 41. + r).r);   /* 11-10 第5周：壁の質感の同じ模様の繰り返しを崩す＝向きと大きさの違う二枚を大きなむらで混ぜ、大きな汚れを重ねる */
        vec3 plaster = mix(texture2D(tP, fu / 7.).rgb, texture2D(tP, vec2(fu.y, -fu.x) / 10.3 + r * 7.).rgb, bk) * tint * (.88 + .2 * texture2D(tP, fu / 57. + r2).r);
        vec3 stone = mix(texture2D(tG, fu / 3.).rgb, texture2D(tG, vec2(-fu.y, fu.x) / 4.7 + r2 * 5.).rgb, bk) * (.9 + .16 * texture2D(tP, fu / 47. + r).r) * mix(vec3(.85, .8, .74), vec3(.6, .6, .62), r2);
        vec3 metal = vec3(.62, .64, .66) * (.85 + .15 * texture2D(tP, fu / 2.).r) * (1. - .25 * max(step(.97, fract(fu.x / 1.5)), step(.96, fract(fu.y / 1.2))));
        vec3 glass = mix(vec3(.12, .16, .2), vec3(.5, .6, .7), smoothstep(.0, 1., c.y) * .5) * (.95 + .08 * fract(sin(dot(floor(fu / vec2(bw, fh)), vec2(12.9, 78.2))) * 43758.5));
        vec2 aw = fwidth(c) * 1.2 + 1e-4; float wx = mix(.12, .28, r3), wy0 = mix(.3, .44, r4), wy1 = mix(.8, .9, r2); float win = smoothstep(wx - aw.x, wx + aw.x, c.x) * (1. - smoothstep(1. - wx - aw.x, 1. - wx + aw.x, c.x)) * smoothstep(wy0 - aw.y, wy0 + aw.y, c.y) * (1. - smoothstep(wy1 - aw.y, wy1 + aw.y, c.y)); win *= 1. - smoothstep(.25, .6, max(aw.x, aw.y));
        { vec2 wid = floor(fu / vec2(bw, fh)); float kc = 3. + floor(r3 * 4.), kf = 5. + floor(r4 * 5.); float pillar = step(kc - .5, mod(wid.x + floor(r * 9.), kc)) * step(.35, r2), mech = step(kf - .5, mod(wid.y + floor(r2 * 7.), kf)) * step(.3, r);   /* 12-07 夜 採点「窓が同じ模様の繰り返し」：棟ごとに数列おきの柱・数階おきの設備階（ガラリ）で格子のリズムを崩す（模式） */
          win *= 1. - pillar; win = mix(win, .55 * step(.5, fract(c.y * 9.)) * step(.08, c.x) * step(c.x, .92) * step(.2, c.y) * step(c.y, .9), mech * (1. - pillar));
          float hw = fract(sin(dot(wid, vec2(19.1, 47.3)) + br * 5.7) * 43758.5); win *= 1. - step(.94, hw) * (1. - mech); }   // 10-28：窓のふちをなめらかに（遠くの段々・ちらつきを消す。遠くでは窓の格子を薄く）
        vec3 wall = kind == 1. ? stone : kind == 3. ? metal : plaster; { float st = texture2D(tP, vec2(fu.x / 9. + r, fu.y / 60.)).r; float drip = smoothstep(.55, .8, st) * (1. - smoothstep(0., 1., fract(fu.y / fh) )) ; wall *= 1. - .16 * smoothstep(.45, .75, texture2D(tG, vec2(fu.x / 2.3, fu.y / 30.) + r2).r) * smoothstep(.2, 1., r3 + .3); wall *= 1. - .1 * drip; }   /* 雨の垂れ・汚れを棟ごとの量で */
        float mull = max(smoothstep(.95 - aw.x, .95 + aw.x, c.x), smoothstep(.96 - aw.y, .96 + aw.y, c.y)) * (1. - smoothstep(.25, .6, max(aw.x, aw.y)));
        float gsty = fract(sin(br * 613.7 + 1.3) * 43758.5); float spand = step(c.y, gsty < .45 ? -1. : gsty < .75 ? .1 : .22); if (gsty < .45) mull = max(smoothstep(.975 - aw.x, .975 + aw.x, c.x), .65 * smoothstep(.988 - aw.y, .988 + aw.y, c.y)) * (1. - smoothstep(.25, .6, max(aw.x, aw.y)));   /* 12-07：全面ガラスにも階ごとの細い横の継ぎ目（面の奥行き） */   /* 12-01 x/14：カーテンウォールは棟ごとに、腰の帯なしの全面ガラス（縦の方立てだけ）・細い帯・太い帯を描き分ける */
        vec3 col = kind == 2. ? mix(mix(glass, vec3(.32, .34, .36), mull), vec3(.2, .21, .22), spand * .85) : mix(wall, glass, win * (kind == 3. ? .8 : 1.));
        isW = kind == 2. ? (1. - mull) * (1. - spand) : win;   // ガラスのビルも階ごとに腰の帯（奥行きと階のリズム）
        if (isW > .01) {   // ガラス：空と向かいの暗がりを映す。板ごとにわずかに傾き（映り込みが一枚ごとにずれる）・室内の明るさは階と区画で違う
          vec2 pid = floor(fu / vec2(bw, fh)); float pr = fract(sin(dot(pid, vec2(91.7, 13.3))) * 43758.5);
          float jit = kind == 2. ? .25 : 1.;   /* 12-07：カーテンウォールは板ごとの傾きのばらつきを小さく（空がモザイクに割れない）、代わりに板の中のたわみで継ぎ目を見せる */
          vec3 Np = normalize(Nn + vec3(0., (pr - .5) * .05 * jit, 0.) + (abs(Nn.x) > abs(Nn.z) ? vec3(0., 0., 1.) : vec3(1., 0., 0.)) * (fract(pr * 13.1) - .5) * .06 * jit);
          { vec3 Tg = abs(Nn.x) > abs(Nn.z) ? vec3(0., 0., 1.) : vec3(1., 0., 0.); vec2 pc = c - .5; Np = normalize(Np + Tg * pc.x * .16 * (.5 + pr) + vec3(0., 1., 0.) * pc.y * .1 * (.5 + fract(pr * 7.3))); }   /* 12-07：ガラスの板は一枚ごとにわずかにたわむ（映り込みが板の中でゆがみ、継ぎ目で途切れる） */
          vec3 V = normalize(vPw - cameraPosition); vec3 R = reflect(V, Np); float fr = .35 + .6 * pow(1. - abs(dot(V, Np)), 3.);
          vec3 inner = col * (.6 + .5 * jit * step(.7, fract(pr * 5.3)) + (1. - jit) * .12) + vec3(.06, .055, .045) * jit * step(.8, fract(pr * 3.1));   /* 12-07：カーテンウォールは室内の明暗の板ごとの差を小さく（灰のモザイクに見せない） */ { float bl = step(.72, fract(pr * 7.7)), bh = mix(.45, .95, fract(pr * 11.3)); inner = mix(inner, vec3(.62, .61, .58) * (.85 + .15 * step(.5, fract(c.y * 24.))), bl * step(1. - bh, c.y) * .8 * jit); }   // 窓ごとに下ろしたブラインドの丈が違う
          col = mix(inner, skyR(R) * (kind == 2. ? 1. : .8), isW * fr * (kind == 2. ? 1. : .7));
          vec2 gid = vec2(floor((pid.x + floor(fract(pid.y * .37) * 7.)) / (2. + floor(fract(pid.y * .71 + br) * 4.))), pid.y); float gr = fract(sin(dot(gid, vec2(41.7, 17.3)) + br * 3.1) * 43758.5);   // 10-28：階ごと・テナントごとに横 2〜5 枚の塊でそろえる
          col *= mix(1., .72 + .56 * fract(gr * 7.7) + .06 * fract(pr * 5.1) + .12 * sin(fl * 1.7 + br * 9.), isW * (kind == 2. ? .3 : .8));   /* 12-01 x/14：カーテンウォールは板ごとのむらを弱め、一枚の連続した映り込みに */
          { float wr = fract(gr * 31.7); vec3 blind = mix(vec3(.78, .74, .66), vec3(.62, .66, .7), fract(pr * 3.3)) * (.9 + .1 * step(.5, fract(c.y * 14.)));   // ブラインドの下りた窓・暗い窓・映り込む窓を混ぜる
            float gk = kind == 2. ? .25 : 1.; col = mix(col, blind, gk * isW * step(.62, wr) * step(wr, .86)); col = mix(col, col * .35, gk * isW * step(.86, wr)); }   // 10-28：窓ごと・階ごとの明るさのばらつき（繰り返しに見せない）
          col += vec3(.9, .78, .55) * step(.93, fract(pr * 17.3)) * .08 * isW;
          if (kind == 2.) col *= mix(vec3(1.), mix(vec3(.93, .99, 1.03), vec3(1.03, 1., .95), fract(br * 13.7)), .8) * (.95 + .1 * fract(pr * 29.1));   /* 12-07：棟ごとのガラスの色味（青み・緑み・銀）と、板ごとの膜のむら */ }
        if (kind == 3.) { vec2 mp = floor(fu / vec2(1.5, 1.2)); float mr = fract(sin(dot(mp, vec2(17.1, 73.7)) + br * 5.) * 43758.5); vec3 Vm = normalize(vPw - cameraPosition); vec3 Nm = normalize(Nn + vec3(0., (mr - .5) * .1, 0.));
          col = mix(col * (.9 + .2 * mr), skyR(reflect(Vm, Nm)) * .62, (1. - clamp(isW, 0., 1.)) * (.12 + .25 * pow(1. - abs(dot(Vm, Nm)), 2.))); }   /* 12-07：金属パネルは板ごとに少し傾いて空を鈍く映す（同じ灰の面にしない） */
        if (kind != 2. && hb0 > 4.4) {   /* 12-01 x/14 用途ごとの外壁（模式）：住宅＝バルコニーの手すり／雑居＝端の外階段と窓下の室外機／商業＝字のない看板の枠。窓の列を所々ふさいで格子のくり返しを崩す。店名・ロゴ・広告は描かない */
          float use = fract(sin(br * 271.3 + 4.1) * 43758.5); float cx = floor(fu.x / bw); float ch = fract(sin(cx * 7.17 + br * 51.3) * 43758.5);
          float blank = step(.8, ch); col = mix(col, wall * .96, blank * isW); isW *= 1. - blank;
          if (use < .34) { float rail = step(.015, c.y) * step(c.y, .3); float bars = step(.75, fract(fu.x / .14)); vec3 rc = mix(vec3(.8, .8, .78), vec3(.34, .35, .36), step(.5, fract(br * 5.9)));
            col = mix(col, rc * (.82 + .18 * bars), rail * .92); col = mix(col, vec3(.17, .17, .18), step(c.y, .015) + step(.3, c.y) * step(c.y, .36) * .45); isW *= 1. - rail; }
          else if (use < .64) { float stc = step(ch, .09); float flip = step(.5, mod(fl, 2.)) * 2. - 1.; float d = abs(fract((c.x * bw * flip + c.y * fh) / 3.2) - .5);
            vec3 sc = mix(vec3(.13, .13, .14), vec3(.52, .5, .47), max(step(.88, fract(c.y * fh / .2)) * .7, 1. - smoothstep(.0, .05, d))); col = mix(col, sc, stc); isW *= 1. - stc;
            float ac = (1. - stc) * step(.35, ch) * step(ch, .72) * step(.1, c.x) * step(c.x, .42) * step(.03, c.y) * step(c.y, .25); vec2 af = vec2((c.x - .26) * bw, (c.y - .14) * fh);
            col = mix(col, vec3(.78, .78, .75) * (1. - .45 * (1. - smoothstep(.13, .16, length(af - vec2(.08, 0.))))), ac); }
          else { float sgn = step(ch, .1) * step(.08, c.x) * step(c.x, .92); float sgh = step(.82, use) * step(hb0, 18.) * step(c.y, .26) * step(.03, c.y); float fr3 = max(step(c.x, .13), step(.87, c.x));
            vec3 pc = mix(vec3(.86, .85, .82), vec3(.3, .31, .33), step(.5, fract(cx * .37 + br))); col = mix(col, mix(pc, vec3(.22, .22, .23), fr3 * sgn), max(sgn, sgh * .85)); isW *= 1. - sgn; }
        }
        if (hb0 < 4.4 && br > 0.) {   // 一階の店先：区画ごとにガラスの店先・シャッター・石の入口。上に字のない日よけの帯。内の明かり（店名・ロゴは描かない）
          float bay = mix(3.6, 6.2, fract(br * 5.1)); float bx = fract(hz / bay); float bi = floor(hz / bay); float rb = fract(sin(bi * 12.7 + br * 91.) * 43758.5);
          float typ = rb < .62 ? 0. : rb < .82 ? 1. : 2.;
          float fr2 = max(step(bx, .04), step(.96, bx)); float glz = step(.3, hb0) * step(hb0, 3.); float band = step(3.05, hb0) * step(hb0, 3.75);
          vec3 lit = mix(vec3(.95, .78, .52), vec3(.82, .88, .95), step(.5, fract(rb * 7.7))) * (.14 + .2 * smoothstep(.3, 2.4, hb0) + .55 * step(2.55, hb0) * step(hb0, 2.75) * step(.5, fract(hz / 1.2)));
          float shelf = step(.88, fract(hb0 / .55)) * step(.5, hb0) * step(hb0, 2.2) * .35;
          vec3 V2 = normalize(vPw - cameraPosition); vec3 Rr = reflect(V2, Nn); float fz = .08 + .45 * pow(1. - abs(dot(V2, Nn)), 4.);
          vec3 shopG = mix(lit * (.75 + .25 * fract(bx * 3.)) * (1. - shelf) + vec3(.03, .028, .025) * step(hb0, 1.1) * step(.5, fract(bx * 4.)), skyR(Rr) * .55, fz);
          vec3 shut = vec3(.4, .41, .41) * (.85 + .15 * step(.5, fract(hb0 / .09)));
          vec3 entry = stone * .8 * mix(1., .25, step(.3, bx) * step(bx, .7) * step(hb0, 2.6));
          vec3 g1 = typ == 0. ? shopG : typ == 1. ? shut : entry;
          vec3 bandc = mix(vec3(.18, .19, .2), vec3(.26, .27, .28), step(.5, fract(rb * 11.)));   /* 12-01 x/14 採点「浮いたオレンジの板」：日よけの帯の赤茶をやめ灰に */
          vec3 sh = mix(g1, vec3(.16, .16, .17), fr2); sh = mix(sh, bandc, band); sh = mix(sh, vec3(.25, .25, .24), step(hb0, .3));
          col = sh; isW = typ == 0. ? glz * (1. - fr2) * .9 : 0.; emi = typ == 0. ? lit * glz * (1. - fr2) * .5 * (1. - fz) : vec3(0.); }
        { // 10-28 写実の陰影：足もとの陰（地面との際）・窓の奥行き（上と左の影）・窓の下の雨だれ・壁の大きなむら
          float ao = mix(.42, 1., smoothstep(0., 4.2, hb0));
          float rec = (kind == 2. ? 0. : win) * (smoothstep(.72, .84, c.y) * .45 + (1. - smoothstep(.2, .27, c.x)) * .3);
          float sx = fract(sin(floor(hz * 1.9) * 12.9 + br * 7.1) * 43758.5);
          float streak = (kind == 2. ? .35 : 1.) * step(.7, sx) * (1. - isW) * smoothstep(.38, 0., c.y) * .22;
          float big = texture2D(tP, vPw.xz / 40. + vPw.y / 55.).r;
          float sunF = dot(Nn, normalize(vec3(.55, 0., .35)));   // 日の当たる面と陰の面の差（面ごとの明るさの違いで、箱に見せない）
          col *= ao * (1. - rec) * (1. - streak) * (.88 + .24 * big) * mix(.66, 1.14, smoothstep(-.6, .7, sunF));
          { vec3 Vw = normalize(vPw - cameraPosition); float fw = pow(1. - abs(dot(Vw, Nn)), 4.); col *= mix(.8, 1.06, smoothstep(0., 45., hb0));   /* 12-07 採点「ビルの面が平板」：谷底の通りに近い階ほど空が狭く暗い・見込みが浅い面ほど空をうっすら映す（石や塗りの面も、見る角度で表情が変わる） */
            col = mix(col, skyR(reflect(Vw, Nn)) * .75, (1. - clamp(isW, 0., 1.)) * fw * (kind == 3. ? .35 : .18)); } float dd = length(vPw - cameraPosition); col = mix(col, vec3(.62, .68, .76), smoothstep(90., 520., dd) * .42);   // 遠いほど青く薄く（大気の遠近）
          /* 11-12 採点「近くの壁が単色の板」：近寄ったときだけ、外装の目地（石とパネル 1.2×.6 m・漆喰は 2.4 m ごとの伸縮目地）・細かな肌理・板ごとの色の差を足す（ガラスには足さない・遠くでは消える） */
          float nd = (1. - smoothstep(14., 48., dd)) * (1. - clamp(isW, 0., 1.)); if (nd > .01) {
            vec2 js = kind == 0. ? vec2(2.4, 3.6) : vec2(1.2, .6); vec2 jf = fract(fu / js); vec2 jw = fwidth(fu / js) * 1.5 + .004;
            float joint = max(1. - smoothstep(0., jw.x + .012, min(jf.x, 1. - jf.x)), 1. - smoothstep(0., jw.y + .02, min(jf.y, 1. - jf.y)));
            float pr2 = fract(sin(dot(floor(fu / js), vec2(27.1, 61.7)) + br * 5.3) * 43758.5);
            float fine = texture2D(tP, fu / 1.3 + r).r * .6 + texture2D(tG, fu / .7 + r2).r * .4;
            vec3 cd = col * (1. + (pr2 - .5) * .1) * (.78 + .44 * fine) * (1. - joint * .5);
            col = mix(col, cd, nd); } }
        diffuseColor.rgb = col; }`).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += emi;").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = isW < 0. ? .55 : mix(roughnessFactor, .1, isW);"); };
  m.customProgramCacheKey = () => "plateauCC0k"; return PFM.m = m;
}
function loadPlateau(PL) {   // 国土交通省 PLATEAU（東京都23区 2020・LOD2）を mitsulab が加工した建物（外壁は航空写真からの質感）。_dev/plateau/build_plateau.py
  const g0 = new THREE.Group(); g0.name = "plateau"; world.add(g0);
  for (const gr of PL.groups) fetch("web/geo/" + gr.f + "?v=" + VER).then(r => r.arrayBuffer()).then(buf => {
    const P = new Float32Array(buf, 0, gr.nv * 3), U = new Float32Array(buf, gr.nv * 12, gr.nv * 2), I = new Uint32Array(buf, gr.nv * 20, gr.ni);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(U, 2)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeVertexNormals();
    if (gr.k === "plain") geo.setAttribute("hb", new THREE.BufferAttribute(U, 2));   // 足もとからの高さ・建物ごとの乱数（build_plateau.py）
    const mat = gr.k === "plain" ? plateauFacadeMat()
      : new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .82, side: THREE.DoubleSide, map: TL.load("web/geo/plateau_" + gr.k + (MOBILE ? "_s" : "") + ".webp?v=" + VER, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 2 : 8; }) });
    if (gr.k !== "plain") { mat.onBeforeCompile = sh => {   // 細部をつぶした写真の上に、階（3.6 m）の帯と柱間（2.4 m）の窓の筋を足す（写真の色・明るさはそのまま）
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPw; varying vec3 vNw;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvPw = (modelMatrix * vec4(transformed, 1.)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPw; varying vec3 vNw;").replace("#include <map_fragment>", `#include <map_fragment>
        if (abs(vNw.y) < .5) { float hz = abs(vNw.x) > abs(vNw.z) ? vPw.z : vPw.x; float fy = fract(vPw.y / 3.6), fx = fract(hz / 2.4);
          float win = step(.32, fy) * step(fy, .88) * step(.1, fx) * step(fx, .9); float lu = dot(diffuseColor.rgb, vec3(.333));
          vec2 cid = floor(vec2(hz / 2.4, vPw.y / 3.6)); float rw = fract(sin(dot(cid, vec2(12.9898, 78.233))) * 43758.5), rf = fract(sin(cid.y * 7.31 + floor(hz / 19.) * 3.7) * 4375.85);   /* 11-23 7 周目 P2「壁の模様の繰り返しが目立つ」：窓ごと・階ごとにガラスの暗さ・ブラインド・明かりを振る */
          vec3 gl = mix(vec3(.10, .13, .16), vec3(.2, .23, .26), rw) + lu * .3; gl = mix(gl, vec3(.62, .6, .55) * (.8 + .3 * lu), step(.74, rw) * step(rw, .9)); diffuseColor.rgb *= .9 + .2 * rf;
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, gl, .38), win);
          { float q = fract(rw * 17.3 + rf * 3.1), wb = step(.06, fx) * step(fx, .94) * step(.28, fy) * step(fy, .9);   /* 12-07 夜 採点「窓が同じ模様の繰り返し」：写真の窓の上に、窓ごとの下りたブラインド・暗い部屋・明かりを重ね、帯ごとの明るさも振る（模式） */
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .78, .72) * (.9 + .1 * step(.5, fract(fy * 18.))), wb * step(.55, q) * step(q, .8) * step(mix(.85, .4, fract(q * 9.1)), fy));
            diffuseColor.rgb *= 1. - wb * step(.88, q) * .5; diffuseColor.rgb += wb * step(q, .05) * vec3(.16, .13, .08);
            diffuseColor.rgb *= .86 + .28 * fract(sin(floor(hz / 7.2) * 3.7 + floor(vPw.y / 10.8) * 1.3) * 43758.5); } }`); };
      mat.customProgramCacheKey = () => "plateauWall3"; }
    const m = new THREE.Mesh(geo, mat); m.name = "plateau_" + gr.k; g0.add(m); landSweep();
    setTimeout(() => plOccAdd(P, I, PL.r), 0);   /* 11-05 採点 P1「ハチ公前で建物の中へ入る」：PLATEAU の屋根の形から足もとの格子を作り、歩いて入らない */
  }).catch(e => console.warn("plateau", e?.message ?? e));
  QW.plateau = PL.groups.length;
}
const FAC = [];
function buildFacades() {   // 駅前の建物：外壁＝Poly Haven「White Plaster」（CC0）の肌理に、階（3.6 m）と柱間（2.4 m）ごとの窓（暗いガラス・空の映り込み）、腰の帯、屋上の縁。店名・看板・ロゴは描かない（模式）
  if (!FAC.length) return; const P = [], U = [], N = [], I = [], RP = [], RI = []; let n = 0, rn = 0;
  for (const { ring, y, top } of FAC) { const m = ring.length; let acc = 2.4 * Math.floor((Math.abs(Math.sin(ring[0].x * 12.9898 + ring[0].y * 78.233)) * 43758.5) % 400);   /* 12-01 採点「窓のくり返し」：建物ごとに窓の並びの始まりをずらす */
    for (let k = 0; k < m; k++) { const p = ring[k], q = ring[(k + 1) % m], L = Math.hypot(q.x - p.x, q.y - p.y); if (L < .3) continue;
      let nx = q.y - p.y, nz = -(q.x - p.x); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; if (THREE.ShapeUtils.area(ring) > 0) { nx = -nx; nz = -nz; }
      P.push(p.x, y, p.y, q.x, y, q.y, q.x, top, q.y, p.x, top, p.y); U.push(acc, 0, acc + L, 0, acc + L, top - y, acc, top - y); for (let j = 0; j < 4; j++) N.push(nx, 0, nz);
      I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; acc += L; }
    const g = new THREE.ShapeGeometry(new THREE.Shape(ring)); const pp = g.attributes.position; for (let i = 0; i < pp.count; i++) RP.push(pp.getX(i), top, pp.getY(i)); for (const ix of g.index.array) RI.push(ix + rn); rn += pp.count; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); geo.setIndex(I);
  const tex = TL.load("web/tex/plaster_c.webp", t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
  const mat = new THREE.MeshStandardMaterial({ color: "#c9c6bf", roughness: .85, metalness: 0, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => { sh.uniforms.tW = { value: tex };
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tW;").replace("#include <map_fragment>", `#include <map_fragment>
      vec2 fu = vUv; float bid = fract(sin(floor(fu.x / 40.) * 7.13 + 3.1) * 43758.5); float bw = mix(1.8, 3.4, fract(bid * 7.31)), fh = mix(3.3, 4.2, fract(bid * 3.77)); float rib = step(.36, bid) * step(bid, .62); float fl = floor(fu.y / fh);   /* 11-10 第5周：同じ窓の格子の繰り返しを崩す＝棟ごとに柱間・階高・横長の連窓を変える（模式） */
      vec3 tw = mix(texture2D(tW, fu / 9.).rgb, texture2D(tW, mat2(.8, -.6, .6, .8) * fu / 23.7 + bid).rgb, .5); float b2 = fract(bid * 23.17); vec3 pal = b2 < .3 ? vec3(.84, .82, .78) : b2 < .5 ? vec3(.58, .6, .62) : b2 < .65 ? vec3(.66, .58, .5) : b2 < .8 ? vec3(.74, .73, .7) : vec3(.42, .43, .45); vec3 wall = mix(tw, vec3(dot(tw, vec3(.333))), .4) * pal * mix(.92, 1.08, fract(bid * 3.3)) * 1.05;   /* 12-01 採点 P2「ビルの面がくり返しの貼り付け」：質感を二つの向きと大きさで重ね、棟ごとの外壁の色を 5 系統に（模式） */
      vec2 c = vec2(fract(fu.x / bw), fract(fu.y / fh)); float wx = mix(.12 + .08 * fract(bid * 5.1), .02, rib); float win = step(wx, c.x) * step(c.x, 1. - wx) * step(mix(.3, .42, rib), c.y) * step(c.y, .86) * step(.5, fl);
      float band = (1. - step(.9, fu.y)) * 0. + step(fl, .5) * .0;
      vec3 glass = mix(vec3(.08, .1, .12), vec3(.42, .52, .6), smoothstep(.3, .86, c.y) * .55) * (.94 + .07 * fract(sin(dot(floor(fu / vec2(bw, fh)), vec2(12.9, 78.2))) * 43758.5));
      vec3 shop = vec3(.16, .17, .17) + vec3(.5, .46, .38) * step(.25, c.y) * step(c.y, .85) * step(.1, c.x) * step(c.x, .9) * .45;
      float curtain = step(.62, bid); float mull = max(step(.94, c.x), step(.95, c.y)); vec3 cw = mix(glass * 1.1, vec3(.3, .32, .33), mull);
      diffuseColor.rgb = fl < .5 ? shop : mix(mix(wall, glass, win), cw, curtain); float isWin = fl < .5 ? .6 : max(win, curtain * (1. - mull));
      { vec2 cid = floor(fu / vec2(bw, fh)); float q = fract(sin(dot(cid, vec2(27.3, 61.7)) + bid * 11.) * 43758.5), q2 = fract(q * 7.7), wm = win * (1. - curtain) * step(.5, fl);   /* 12-07 夜 採点「窓が同じ模様の繰り返し」：窓ごとにブラインドの下り具合・カーテン・室内の明かり・暗い部屋を変える（模式） */
        vec3 bc = mix(vec3(.8, .77, .7), vec3(.66, .7, .74), fract(q * 3.1)) * (.92 + .08 * step(.5, fract(c.y * 16.)));
        diffuseColor.rgb = mix(diffuseColor.rgb, bc, wm * step(.4, q) * step(mix(.86, .36, q2), c.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .48, .42) * (.85 + .15 * sin(c.x * 40.)), wm * step(.2, q) * step(q, .32) * step(abs(c.x - .5), .12 + .2 * q2));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .45, wm * step(.9, q));
        diffuseColor.rgb += wm * step(q, .07) * vec3(.22, .18, .11); }
      // 柱間ごとの窓のビルと、ガラスのカーテンウォールのビル
      { vec3 Nw = inverseTransformDirection(normalize(vNormal), viewMatrix); float sunF = dot(Nw, normalize(vec3(.55, 0., .35)));   // 11-10 第4周：のっぺりした箱に見せない＝面ごとの日向と陰・足もとの陰・窓の奥行き・床の帯・柱型・雨だれ・壁のむら・ガラスの映り込み
        float ao = mix(.5, 1., smoothstep(0., 4., fu.y)); float rec = win * (1. - curtain) * (smoothstep(.74, .86, c.y) * .5 + (1. - smoothstep(.12, .2, c.x)) * .3);
        float slab = (1. - curtain) * (1. - smoothstep(0., .06, c.y)) * step(.5, fl) * .32; float pil = (1. - curtain) * step(.5, fl) * step(.93, fract(fu.x / 7.2)) * .2;
        float sx = fract(sin(floor(fu.x * 1.9) * 12.9 + bid * 7.1) * 43758.5); float streak = step(.72, sx) * (1. - isWin) * (1. - smoothstep(0., .3, c.y)) * .18;
        float big = texture2D(tW, fu / 37.).r; float fr = pow(1. - abs(dot(normalize(vViewPosition), normalize(vNormal))), 3.);
        diffuseColor.rgb *= ao * (1. - rec) * (1. - slab) * (1. - pil) * (1. - streak) * (.86 + .28 * big) * mix(.62, 1.15, smoothstep(-.6, .7, sunF));
        diffuseColor.rgb += isWin * fr * vec3(.25, .3, .36) * .6;
        { vec2 pc = c - .5; float pr = fract(sin(dot(floor(fu / vec2(bw, fh)), vec2(91.7, 13.3)) + bid * 3.) * 43758.5);   /* 12-07 採点「ビルの面が平板」：ガラスの板は一枚ごとにたわみ、映る空の明るさが板の中で上から下へ移る。階ごとの細い横の継ぎ目 */
          float bow = pc.y * (.7 + .6 * pr) + pc.x * (pr - .5) * .8; diffuseColor.rgb += isWin * bow * .11 * vec3(.82, .9, 1.) * (.5 + fr);
          diffuseColor.rgb *= 1. - curtain * step(.5, fl) * (1. - smoothstep(.0, .025, c.y)) * .4; } }`).replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .12, isWin);");
    sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float wv = 1. - abs(objectNormal.y); transformed += objectNormal * wv * (.022 * sin(position.y * .29 + position.x * .17 + position.z * .11) + .012 * sin(position.x * .93 - position.z * .71 + position.y * .05)); }"); };   /* 12-07：壁を数 cm だけゆらす */
  mat.defines = { USE_UV: "" }; mat.customProgramCacheKey = () => "facade6";
  const mesh = new THREE.Mesh(geo, mat); mesh.name = "facade"; world.add(mesh);
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(RP, 3)); rg.setIndex(RI); rg.computeVertexNormals();
  const roof = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: "#6f706e", roughness: .95, side: THREE.DoubleSide })); roof.name = "roof"; world.add(roof);
  for (const { ring } of FAC) regSolidTo(ring, SOLID);   // 歩いて建物の中に入らない
  QW.facades = FAC.length; landSweep();
}
function paveMat(k) {
  if (PAVE[k]) return PAVE[k];
  const ld = (u, srgb) => { const t = TL.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
  const m = k === "T" ? new THREE.MeshStandardMaterial({ map: ld("web/tex/stile_c.webp", true), normalMap: ld("web/tex/stile_n.webp"), color: "#8c8579", roughness: .95, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })
    : new THREE.MeshStandardMaterial({ map: ld("web/tex/granite_c.webp", true), normalMap: ld("web/tex/granite_n.webp"), color: "#8a8784", roughness: .9, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
  return PAVE[k] = m;
}
function paveStreets(list, parent) {   // list＝[{k, P, w}]
  const by = { T: [], M: [] }; for (const r of list) if (by[r.k] && r.P.length > 1) by[r.k].push(ribbon(densify(r.P, 3), r.w, .07 + r.w * .002, r.k === "T" ? 2.4 : 1.6));
  for (const k in by) if (by[k].length) { const m = new THREE.Mesh(mergeIdx(by[k]), paveMat(k)); m.renderOrder = 1; m.name = "pave_" + k; (parent || world).add(m); if (!parent) (QW.paveSt ||= []).push(m); }
}
function mergeIdx(gs) {   // 11-05 起動：配列への push をやめ、はじめに大きさを数えて型つきの配列へ写す（中身は同じ）
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), U = new Float32Array(nv * 2), N = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0;
  for (const g of gs) { const ix = g.index.array; P.set(g.attributes.position.array, v * 3); U.set(g.attributes.uv.array, v * 2); N.set(g.attributes.normal.array, v * 3); for (let i = 0; i < ix.length; i++) I[k + i] = ix[i] + v; k += ix.length; v += g.attributes.position.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; }
const RIVU = { bk: { value: 0 }, ep: { value: camera.position } };
function buildWater() {   // 渋谷：空の下の渋谷川（稲荷橋から下）は水の帯、暗渠（渋谷川・宇田川ほか。OSM の線）は足もとを流れる光の線（自然 の色・模式）
  const open = G.water.filter(w => !/暗渠/.test(w.nm) && w.k === "river").map(w => ribbon(densify(w.p, 3), 6, .2));
  if (open.length) { const rm = new THREE.MeshStandardMaterial({ color: "#22343a", roughness: .45, metalness: 0, envMapIntensity: .3, transparent: true, opacity: .9 });
    rm.onBeforeCompile = sh => { sh.uniforms.rbk = RIVU.bk; sh.uniforms.rep = RIVU.ep;   /* 11-26 採点：手前に来たとき・ふり返ったときは川の帯を淡く（道と碧を覆わない） */
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRW;").replace("#include <project_vertex>", "#include <project_vertex>\nvRW = (modelMatrix * vec4(transformed, 1.)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRW; uniform float rbk; uniform vec3 rep;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.a *= mix(.4, 1., smoothstep(3., 24., distance(vRW.xz, rep.xz))) * (1. - .6 * rbk);"); };
    const m = new THREE.Mesh(mergeIdx(open), rm); m.name = "river"; world.add(m); }
  const ug = G.water.filter(w => /暗渠/.test(w.nm)).map(w => ribbon(densify(w.p, 3), 2.4, .14, 1));
  if (!ug.length) return;
  const mat = new THREE.ShaderMaterial({ uniforms: { t: BLDU.t, c: { value: new THREE.Color("#7fe0b4") } }, transparent: true, depthWrite: false, toneMapped: false, fog: false,
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform float t; uniform vec3 c; varying vec2 vU; void main(){ float x = abs(vU.x / 2.4 - .5) * 2.; float edge = 1. - smoothstep(.55, 1., x); float flow = .35 + .65 * pow(.5 + .5 * sin(vU.y * .55 - t * 2.2), 6.); gl_FragColor = vec4(c, edge * (.45 + .55 * flow) * .95); }   /* 11-26 採点「暗渠の位置がつかみにくい」：光の線をいつも少し見えるように */" });
  const m = new THREE.Mesh(mergeIdx(ug), mat); m.renderOrder = 4; m.name = "ankyo"; world.add(m); QW.ankyo = ug.length;
}
let ROUTE = null;
function buildRoute() {   // 道筋 A：上空では光る線、歩くときは足もとの細い目盛り
  const pts = G.line.map(p => new THREE.Vector3(p[0], groundY(p[0], p[1]) + .35, p[1]));
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  ROUTE = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#7fe3f7", transparent: true, opacity: .95, depthTest: false, fog: false })); ROUTE.renderOrder = 4; world.add(ROUTE);
}

/* ---------- 建物：OSM の平面＋模式の高さ → 半透明の薄いグラフィック（面はごく薄く・輪郭の線・階の線・上へ抜ける走査の帯） ---------- */
const BLDU = { t: { value: 0 } };
const FUSE = { k: { value: 0 } };   // デジタルの層の強さ（歩く・飛ぶ・生きもので 1）
async function buildBuildings() {
  const [buf, PL] = await Promise.all([fetch("web/geo/bld.bin?v=" + VER).then(r => r.arrayBuffer()), fetch("web/geo/plateau.json?v=" + VER).then(r => r.ok ? r.json() : null).catch(() => null), loadNet(), AREAS.load()]), a = new Int16Array(buf); QW.PL = PL;
  const B = NET.box || [0, 0, 0, 0], inBox = (x, z, m) => x > B[0] - m && x < B[2] + m && z > B[1] - m && z < B[3] + m;   // 歩ける道の範囲（とそのまわり）
  const P = [], Y0 = [], E = [], F = [], LIM = MOBILE ? 700 : 1600;
  let i = 0, nb = 0;
  while (i < a.length) {
    const n = a[i], hRaw = a[i + 1], low = (hRaw & 0x4000) !== 0, h = (hRaw & 0x3fff) / 10, y = a[i + 2] / 10; i += 3;
    const ring = []; for (let k = 0; k < n; k++) { ring.push(new THREE.Vector2(a[i] / 10, a[i + 1] / 10)); i += 2; }
    const cx = ring[0].x, cz = ring[0].y, box = inBox(cx, cz, 60); if (Math.hypot(cx, cz + 300) > LIM && !inBox(cx, cz, MOBILE ? 120 : 300)) continue; if (!low && AREAS.owned(cx, cz)) continue; nb++;
    const top = low ? y + .06 : y + h, far = !box && Math.hypot(cx, cz + 300) > 900;   // 型を置いた所は、地面の地割の線だけ
    if (!low && box && NET.pw) { let mx = 0, mz = 0; for (const p of ring) { mx += p.x; mz += p.y; } mx /= n; mz /= n; const A = Math.abs(THREE.ShapeUtils.area(ring));
      if (A > 18 && A < 3000 && (false && NET.pw.some(w => mx > w.x0 && mx < w.x1 && mz > w.z0 && mz < w.z1 && inRing(w.r, mx, mz))) && !netCrosses(ring)) { addTemple(ring, y, A); continue; } }   // 2026-10-26 川越氷川神社の境内（OSM では点だけ）も寺社の型に   // 2026-10-25 寺社の境内の建物＝寺社の建物の型（模式）
    if (PL && !low && Math.hypot(cx, cz) < PL.r - 12) { regSolidTo(ring, SOLID); continue; }   // PLATEAU の建物がある所は、OSM の箱を描かない（歩いて入らないための輪郭だけ）
    if (!low && Math.hypot(cx, cz) < 240 && h > 4 && Math.abs(THREE.ShapeUtils.area(ring)) > 60 && !(NET.segs && netCrosses(ring))) { FAC.push({ ring, y, top }); continue; }   // 2026-10-27 本人「建物をフォトリアルに」：駅前の建物は写実の外壁（窓の割り付け・CC0 の質感の模式）
    if (false && !low && !far && streetSide(ring)) {   // 渋谷：町並みは霧と線の地（不透明の壁にしない）
     addSolid(ring, y, top, SOLID, eraAt(ring)); for (let k = 0; k < n; k++) { const p = ring[k], q = ring[(k + 1) % n]; E.push(p.x, top, p.y, q.x, top, q.y); } continue; }   // 2026-10-24 本人「人が歩くところは透明にしない」＝通りに面した建物は不透明の壁に（入れない）
    if (!low && !(NET.segs && netCrosses(ring)) && !openIn(ring)) regSolidTo(ring, SOLID);   // 11-03 本人「ビルを通り抜けない」：半透明の建物も足もとの多角形でぶつかる（歩ける道が中を通る建物は除く）
    for (let k = 0; k < n; k++) { const p = ring[k], q = ring[(k + 1) % n];
      P.push(p.x, y, p.y, q.x, y, q.y, q.x, top, q.y, p.x, y, p.y, q.x, top, q.y, p.x, top, p.y); for (let m = 0; m < 6; m++) Y0.push(y);
      if (!far || low) { E.push(p.x, top, p.y, q.x, top, q.y); } }   // 渋谷：縦の線は描かない（遠くで縦線の束に見えた）
    if (low) { P.length -= n * 18; Y0.length -= n * 6; }   // 店蔵の型を置いた所は、面を描かず地割の線だけ
    { const tri = THREE.ShapeUtils.triangulateShape(ring, []); for (const [u, v, w] of tri) for (const t of [u, w, v]) { if (!low) { P.push(ring[t].x, top, ring[t].y); Y0.push(y); } if (!far) F.push(ring[t].x, groundY(ring[t].x, ring[t].y) + .05, ring[t].y); } }   // 屋根の面と、足もとの覆い（空中写真の屋根が地面に写るのを隠す）
    if (nb % 600 === 0) await new Promise(r => setTimeout(r, 0));   // 区切って作る（読み込みのあいだも画を止めない）
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("y0", new THREE.Float32BufferAttribute(Y0, 1)); g.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: BLDU.t, amul: { value: 1 }, farCut: { value: 0 }, c: { value: new THREE.Color("#b4c9d4") }, fogColor: { value: scene.fog.color }, fogNear: { value: 0 }, fogFar: { value: 0 } },
    vertexShader: `attribute float y0; varying float vY, vH, vUp; varying float vFogDepth; varying vec3 vN, vV;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vV=mv.xyz; vY=position.y; vH=position.y-y0; vN=normal; vFogDepth=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float t; uniform float amul, farCut; uniform vec3 c; uniform vec3 fogColor; uniform float fogNear, fogFar; varying float vY, vH, vUp; varying float vFogDepth; varying vec3 vN, vV;
      void main(){ if(farCut==1. && dot(vV,vV)>2501.) discard; float side=1.-abs(normalize(vN).y); float a=.03+.06*side;   /* 11-10 本人「建物をもう少し濃く」 */ float near=smoothstep(6.,40.,vFogDepth); a*=mix(.35,1.,near); a*=mix(1.,.3,smoothstep(14.,90.,vH));   // 渋谷：高いビルは上ほど霧へ（町並みは控えめな地）
        float fl=smoothstep(.06,0.,abs(fract(vH/3.2)-.5)*2.-.94); a+=fl*.045*side*near*mix(1.,.4,smoothstep(14.,90.,vH));             // 階の線（3.2 m ごと・模式）
        float sc=exp(-pow((fract(vH*.05-t*.12)-.5)*9.,2.)); a+=sc*.025*side;                     // 上へ抜ける走査の帯
        float f=smoothstep(fogNear,fogFar,vFogDepth); a*=mix(1.,1.-smoothstep(20.,50.,length(vV)),farCut); a+=farCut*side*.16*(1.-smoothstep(3.,16.,length(vV)));   /* 11-03：ぶつかる壁は、近づくと淡いガラスの面として見える（見えない壁にしない） */   /* 11-03 P2：歩く目では遠いビルと高い所の半透明の殻を消す（空と遠景の縦の筋） */ gl_FragColor=vec4(c,a*amul*(1.-f*.9)); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(g, mat); m.renderOrder = 2; m.name = "bld"; world.add(m);
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(E, 3));
  const em = new THREE.LineBasicMaterial({ color: "#b8dbe6", transparent: true, opacity: .24, depthWrite: false });
  const lines = new THREE.LineSegments(eg, em); lines.renderOrder = 3; world.add(lines); QW.bldLines = lines;
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(F, 3)); fg.computeVertexNormals();
  const foot = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: "#45474a", roughness: .96, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); foot.renderOrder = 1; world.add(foot); BLD.foot = foot;
  BLD.mesh = m; BLD.lines = lines; BLD.mat = mat; QW.nBld = nb;
  buildFacades(); if (PL) loadPlateau(PL);
  buildSolids(); buildTemples(); buildShrine();
}
/* 2026-10-26 川越氷川神社の大鳥居と杜（模式）：鳥居は木の明神鳥居の形（二本の柱・貫・笠木と島木）、杜は境内のまわりの木々。位置は OSM の神社の点と参道の向きから。一本ずつの木や、実物の寸法を写したものではない */
function buildShrine() {   // 渋谷：金王八幡宮の鳥居（木の明神鳥居の形の模式・OSM の鳥居の点）と、杜・公園の木（geo.parks の輪郭の中・模式）
  const g = new THREE.Group(); g.name = "shrine";
  const wood = new THREE.MeshStandardMaterial({ color: "#6b5a46", roughness: .85, map: TL.load("web/tex/wood_c.webp", t => { t.colorSpace = THREE.SRGBColorSpace; }) });
  { const tx = 601, tz = 232, y = groundY(tx, tz), H = 6, sp = 4.4, T = new THREE.Group(); T.position.set(tx, y, tz); T.rotation.y = Math.atan2(-89, -67) + Math.PI / 2;
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.24, .3, H, 16), wood); p.position.set(sx * sp / 2, H / 2, 0); T.add(p); }
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(sp + 1.2, .26, .2), wood); nuki.position.y = H - 1.5; T.add(nuki);
    const kasa = new THREE.Mesh(new THREE.BoxGeometry(sp + 2.4, .36, .55), wood); kasa.position.y = H + .15; T.add(kasa);
    g.add(T); }
  const PK = (G.parks || []).map(f => { const r = []; for (let i = 0; i + 1 < f.length; i += 2) r.push({ x: f[i], y: f[i + 1] }); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); } return { r, x0, x1, z0, z1, A: (x1 - x0) * (z1 - z0) }; });
  const tot = PK.reduce((a, p) => a + p.A, 0) || 1, CAP = MOBILE ? 420 : 900;
  const pts = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const p of PK) { const want = Math.max(6, Math.round(CAP * p.A / tot)); for (let i = 0, k = 0; i < want * 6 && k < want; i++) { const x = p.x0 + rnd() * (p.x1 - p.x0), z = p.z0 + rnd() * (p.z1 - p.z0);
    if (!inRing(p.r, x, z) || (NET.segs && onNet(x, z, 2)) || inBld(x, z, 2) || pts.some(q => Math.abs(q[0] - x) < 5 && Math.abs(q[1] - z) < 5)) continue; pts.push([x, z, .8 + rnd() * .7]); k++; } }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.28, .42, 1, 7), new THREE.MeshStandardMaterial({ color: "#4a3d31", roughness: .95 }), pts.length);
  const cg = new THREE.IcosahedronGeometry(1, 1); { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 7.1 + p.getZ(i) * 5.3) * .5 + .5) * .22; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .85, p.getZ(i) * k); } cg.computeVertexNormals(); }
  const crown = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: "#2f4a33", roughness: .92, flatShading: true }), pts.length * 3);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color(); let ci = 0;
  (QW.treePts ||= []).push(...pts.map(p => [p[0], groundY(p[0], p[1]), p[1], ""]));   // 11-02 変身（木）：近くの木の幹のそばへ
  pts.forEach(([x, z, k], i) => { const y = groundY(x, z), h = 7 * k; M.compose(ps.set(x, y + h / 2, z), q, sc.set(k, h, k)); trunk.setMatrixAt(i, M);
    for (let j = 0; j < 3; j++) { const r = (3 + j * .6) * k * (j ? .75 : 1); M.compose(ps.set(x + (j ? (rnd() - .5) * 3 : 0), y + h + (j ? -1.5 + rnd() * 2 : 1.2) * k, z + (j ? (rnd() - .5) * 3 : 0)), q.setFromAxisAngle(sc.set(0, 1, 0), rnd() * 6), sc.set(r, r, r)); crown.setMatrixAt(ci, M); crown.setColorAt(ci, col.setHSL(.33 + rnd() * .06, .28 + rnd() * .12, .16 + rnd() * .07)); ci++; } });
  g.add(trunk, crown); world.add(g); QW.shrine = { trees: pts.length }; landSweep();
}
/* 通りに面した建物（道筋から 24 m 以内に輪郭がかかるもの）：漆喰の不透明の壁と屋根。歩いて中に入らない（足もとの輪郭で止める）。
   道筋が建物の輪郭の中を通るもの（駅の建物など）は、通れなくならないよう、これまでどおり薄いグラフィックに残す */
const SOLID = { P: [], U: [], W: [], C: [], E: [], polys: [], hash: new Map(), cell: 12 };
const SOLID_TONES = [[.24, .19, .14], [.28, .23, .17], [.17, .13, .1], [.11, .1, .09], [.32, .28, .23], [.07, .07, .07]];   // 2026-10-26 採点「白〜ベージュの箱」→ 土壁の茶・焼杉の黒・古い漆喰（色は線形の値）   // 2026-10-26「灰色の面が多い」→ 灰を減らし、土壁の茶と黒漆喰に近い黒を混ぜる   // 2026-10-25 採点「白い張りぼての板に見える」→ 白を抑え、雨に古びた漆喰・タイルの色へ   // 漆喰の白・タイルの砂色・灰・焦げ茶・濃い灰（模式）
function inRing(r, x, z) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a.y > z) !== (b.y > z) && x < (b.x - a.x) * (z - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
function streetSide(ring) {
  const route = nearestOnLine(ring[0].x, ring[0].y, 71).dist < 70;
  if (!route && !NET.segs) return false;
  if (Math.abs(THREE.ShapeUtils.area(ring)) < 25) return false;   // 2026-10-25 採点「白い張りぼての板」＝角の 9 m² ほどの小さな建物（交番や塔のようなもの）は、不透明の箱にせず線のグラフィックのまま
  let near = false; if (route) for (const p of ring) if (nearestOnLine(p.x, p.y).dist < 24) { near = true; break; }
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
  let best = 0, ang = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q.x - p.x, q.y - p.y); if (l > best) { best = l; ang = Math.atan2(q.y - p.y, q.x - p.x); } }
  const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of ring) { const a = p.x * ux + p.y * uz, b = p.x * vx + p.y * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  let mx = 0, mz = 0; for (const p of ring) { mx += p.x; mz += p.y; } mx /= ring.length; mz /= ring.length;
  const kind = "";   // 喜多院の山門（切妻造・本瓦葺の四脚門）／鐘楼門（入母屋造・本瓦葺・下層は袴腰）＝川越市の文化財の説明
  let wh = Math.min(5.2, 2.8 + Math.sqrt(A) * .07); if (kind === "sanmon") wh = 4.2; if (kind === "shoro") wh = 5.8;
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
  const ld = (u, srgb) => { const t = TL.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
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
const OPEN = { h: null };   // 11-03：道・道筋・広場の点（3 m ごと）。この点を含む輪郭は、ぶつかる建物にしない（見えない壁を作らない）
function openIn(ring) {
  if (!OPEN.h) { const h = OPEN.h = new Map(), add = (x, z) => { const k = Math.floor(x / 8) * 4096 + Math.floor(z / 8); let a = h.get(k); if (!a) h.set(k, a = []); a.push(x, z); };
    for (const r of G.roads || []) for (const p of densify(r.p, 3)) add(p[0], p[1]); for (const p of densify(G.line || [], 3)) add(p[0], p[1]);
    for (const f of G.plaza || []) for (let i = 0; i + 1 < f.length; i += 2) add(f[i], f[i + 1]); }
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  for (let i = Math.floor(x0 / 8); i <= Math.floor(x1 / 8); i++) for (let k = Math.floor(z0 / 8); k <= Math.floor(z1 / 8); k++) { const a = OPEN.h.get(i * 4096 + k); if (!a) continue;
    for (let m = 0; m < a.length; m += 2) if (inRing(ring, a[m], a[m + 1])) return true; }
  return false;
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
const ERA_TONES = { 1: [[.07, .26, .19], [.09, .3, .23], [.34, .31, .26], [.22, .14, .1]], 2: [[.3, .26, .21], [.2, .2, .2], [.33, .3, .26], [.24, .2, .17]], 3: [[.34, .34, .33], [.24, .25, .26], [.4, .37, .33]], 5: [[.42, .4, .36]] };   // 1＝緑青の銅板・モルタル・洗い出し・焦げ茶のタイル／2＝タイル・灰・砂色／3＝明るい灰／5＝漆喰（線形の値・模式）
const AWN = [[.1, .17, .12], [.24, .07, .06], [.07, .09, .16], [.3, .26, .18], [.16, .16, .15]];   // 日よけ：深緑・えんじ・紺・生成り・灰（字は入れない）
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
  const T = ERA_TONES[era], b = T ? T[Math.floor(rnd * T.length)] : SOLID_TONES[Math.floor(rnd * SOLID_TONES.length)], j = (hs(1) - .5) * .05;
  if (era === 1) top = y + 7.2 + rnd * 1.6; else if (era === 2) top = y + Math.min(Math.max(top - y, 6.6), 10.4); else if (era === 3) top = y + Math.min(Math.max(top - y, 9.5), 22); else if (era === 5) top = y + Math.min(top - y, 5.8);
  const col = [b[0] + j, b[1] + j, b[2] + j], roofc = era === 5 ? [.15, .16, .18] : [.3, .3, .31];
  let L = 0; const y0 = y - .3, awn = AWN[Math.floor(rnd * 997) % AWN.length];
  for (let k = 0; k < n; k++) { const p = ring[k], q = ring[(k + 1) % n], len = Math.hypot(q.x - p.x, q.y - p.y), u0 = L, u1 = L + len; L += len;
    const fr = era ? frontOf(p, q, ring) : { f: false }, ff = fr.f && len > 2.2 ? 1 : 0, tp = era === 1 && ff ? top + 1.3 : top, H = tp - y;   // 看板建築の正面は、屋根より 1.3 m 高く立ち上げる
    P.push(p.x, y0, p.y, q.x, y0, q.y, q.x, tp, q.y, p.x, y0, p.y, q.x, tp, q.y, p.x, tp, p.y);
    for (const [u, v] of [[u0, -.3], [u1, -.3], [u1, H], [u0, -.3], [u1, H], [u0, H]]) { U.push(u / 2.5, v / 2.5); W.push(u, v, H, len); E.push(era, ff); }
    for (let m = 0; m < 6; m++) C.push(...col);
    if (ff && (era === 2 || era === 1 && rnd > .5)) {   // 日よけ（一階の上・外へ 1.1 m・ゆるく下がる）
      const o = 1.1, a1 = y + 3.0, a2 = y + 2.55, ax = p.x + fr.nx * .05, az = p.y + fr.nz * .05, bx = q.x + fr.nx * .05, bz = q.y + fr.nz * .05, cx = q.x + fr.nx * o, cz = q.y + fr.nz * o, dx = p.x + fr.nx * o, dz = p.y + fr.nz * o;
      for (const [X, Y, Z] of [[ax, a1, az], [cx, a2, cz], [bx, a1, bz], [ax, a1, az], [dx, a2, dz], [cx, a2, cz], [ax, a1, az], [bx, a1, bz], [cx, a2, cz], [ax, a1, az], [cx, a2, cz], [dx, a2, dz]]) { P.push(X, Y, Z); U.push(0, 0); W.push(0, -9, 0, 0); E.push(0, 0); C.push(...awn); } }
    if (ff && era === 3 && k % 2 === 0 && H > 7) {   // 字のない袖の看板（壁から外へ 0.9 m・縦長の板）
      const t = Math.min(.8, 1.2 / len), sx = p.x + (q.x - p.x) * t, sz = p.y + (q.y - p.y) * t, ex = sx + fr.nx * .9, ez = sz + fr.nz * .9, b0 = y + 3.6, b1 = Math.min(tp - .4, y + 3.6 + 5.5), sc = [.3, .29, .27];
      for (const [X, Y, Z] of [[sx, b0, sz], [ex, b0, ez], [ex, b1, ez], [sx, b0, sz], [ex, b1, ez], [sx, b1, sz], [sx, b0, sz], [ex, b1, ez], [ex, b0, ez], [sx, b0, sz], [sx, b1, sz], [ex, b1, ez]]) { P.push(X, Y, Z); U.push(0, 0); W.push(0, -9, 0, 0); E.push(0, 0); C.push(...sc); } } }
  if (era === 5) { const segs = segRoof(ring, top, acc, roofc); if (!segs) hipRoof(ring, top, acc, roofc); }
  else for (const [a, b2, c] of THREE.ShapeUtils.triangulateShape(ring, [])) for (const t of [a, c, b2]) { P.push(ring[t].x, top, ring[t].y); U.push(ring[t].x / 2.5, ring[t].y / 2.5); W.push(0, -9, 0, 0); E.push(0, 0); C.push(...roofc); }
  return regSolidTo(ring, acc);
}
function hipRoof(ring, top, acc, rc, pitch = .32) {   // 寄棟の屋根（長い辺に沿って・外へ 0.9 m 出す。模式）
  let best = 0, ang = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q.x - p.x, q.y - p.y); if (l > best) { best = l; ang = Math.atan2(q.y - p.y, q.x - p.x); } }
  const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of ring) { const a = p.x * ux + p.y * uz, b = p.x * vx + p.y * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  a0 -= .9; a1 += .9; b0 -= .9; b1 += .9; const Wd = b1 - b0, Lg = a1 - a0, rise = Math.min(7.5, Wd * pitch), rr = Math.max(0, (Lg - Wd) / 2), am = (a0 + a1) / 2, bm = (b0 + b1) / 2, ry = top + rise, ey = top - .2;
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
  for (let k = 0; k < n; k++) { const s0 = a0 + k * sl, s1 = s0 + sl, main = k === Math.floor(n / 2), lift = main ? 1.6 : k % 2 ? .7 : 0, w0 = main ? b0 : b0 + W * .08, w1 = main ? b1 : b1 - W * .08;
    const R = [[s0, w0], [s1, w0], [s1, w1], [s0, w1]].map(([a, b]) => new THREE.Vector2(a * ux + b * vx, a * uz + b * vz)); hipRoof(R, top + lift, acc, rc, main ? .38 : .3); }
  return true;
}
function regSolidTo(ring, acc) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of ring) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  const id = SOLID.polys.push({ ring, x0, x1, z0, z1 }) - 1, c = SOLID.cell;
  for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) { const k = i + "," + j; if (!SOLID.hash.has(k)) SOLID.hash.set(k, []); SOLID.hash.get(k).push(id); }
  (acc.ids ||= []).push(id); return id;
}
/* 11-05 PLATEAU の建物の足もと（1 m 格子）。屋根の面（上向き・地面から 2.5 m より上）を格子に塗る。道・道筋の中心から 2 m は空ける（デッキや通路の下を歩けるように） */
const PLO = { g: null, n: 0, o: 0 };
function plOccAdd(P, I, R) {
  const n = PLO.n = Math.ceil(R * 2) + 4, o = PLO.o = n / 2;
  const g0 = new Uint8Array(n * n), STEP = 30000; let t0 = 0;   /* 11-05 採点：一度に全部塗ると長い一こまになる→三角 1 万ずつに小分けし、塗り終えてから入れ替える */
  const slice = () => { const g = g0, tEnd = Math.min(I.length, t0 + STEP);
  for (let t = t0; t < tEnd; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1; if (Math.abs(ny) / nl < .7) continue;
    const cx = (P[a] + P[b] + P[c]) / 3, cz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3; if ((P[a + 1] + P[b + 1] + P[c + 1]) / 3 - groundY(cx, cz) < 2.5) continue;
    const x0 = Math.floor(Math.min(P[a], P[b], P[c]) + o), x1 = Math.floor(Math.max(P[a], P[b], P[c]) + o), z0 = Math.floor(Math.min(P[a + 2], P[b + 2], P[c + 2]) + o), z1 = Math.floor(Math.max(P[a + 2], P[b + 2], P[c + 2]) + o);
    const Ax = P[a] + o, Az = P[a + 2] + o, Bx = P[b] + o, Bz = P[b + 2] + o, Cx = P[c] + o, Cz = P[c + 2] + o, d = (Bz - Cz) * (Ax - Cx) + (Cx - Bx) * (Az - Cz); if (Math.abs(d) < 1e-6) continue;
    for (let i = Math.max(0, x0); i <= Math.min(n - 1, x1); i++) for (let k = Math.max(0, z0); k <= Math.min(n - 1, z1); k++) { const px = i + .5, pz = k + .5, l1 = ((Bz - Cz) * (px - Cx) + (Cx - Bx) * (pz - Cz)) / d, l2 = ((Cz - Az) * (px - Cx) + (Ax - Cx) * (pz - Cz)) / d; if (l1 >= -.02 && l2 >= -.02 && l1 + l2 <= 1.02) g[k * n + i] = 1; } }
  t0 = tEnd; if (t0 < I.length) { setTimeout(slice, 0); return; }
  const clr = (x, z) => { for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) { const gi = Math.floor(x + o) + i, gk = Math.floor(z + o) + k; if (gi >= 0 && gk >= 0 && gi < n && gk < n) g[gk * n + gi] = 0; } };
  for (const r of G.roads || []) for (const p of densify(r.p, 1.5)) clr(p[0], p[1]); for (const p of densify(G.line || [], 1.5)) clr(p[0], p[1]);
  let c = 0; for (let i = 0; i < g.length; i++) c += g[i]; QW.plOcc = c; if (PLO.g) { for (let i = 0; i < g.length; i++) PLO.g[i] |= g[i]; } else PLO.g = g; };
  slice();
}
function plAt(x, z) { const g = PLO.g; if (!g) return false; const i = Math.floor(x + PLO.o), k = Math.floor(z + PLO.o); return i >= 0 && k >= 0 && i < PLO.n && k < PLO.n && g[k * PLO.n + i] === 1; }
function inBld(x, z, r = .35) {   // 建物の中か（体の幅 r を見て）
  if (PLO.g && (plAt(x, z) || plAt(x + r, z) || plAt(x - r, z) || plAt(x, z + r) || plAt(x, z - r))) return true;
  if (!SOLID.polys.length) return false; const c = SOLID.cell, ids = SOLID.hash.get(Math.floor(x / c) + "," + Math.floor(z / c)); if (!ids) return false;
  for (const id of ids) { const b = SOLID.polys[id]; if (x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue;
    if (inRing(b.ring, x, z) || inRing(b.ring, x + r, z) || inRing(b.ring, x - r, z) || inRing(b.ring, x, z + r) || inRing(b.ring, x, z - r)) return true; }
  return false;
}
QW.inBld = inBld; QW.SOLID = SOLID; QW.plAt = plAt;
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
  const TL = new THREE.TextureLoader(), ld = (u, srgb) => { const t = TL.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MOBILE ? 4 : 8; return t; };
  const m = new THREE.MeshStandardMaterial({ map: ld("web/tex/plaster_c.webp", true), normalMap: ld("web/tex/plaster_n.webp"), normalScale: new THREE.Vector2(.6, .6), roughnessMap: ld("web/tex/plaster_r.webp"), vertexColors: true, roughness: .92, metalness: 0 });   // 2026-10-26 採点「近寄ると単色の箱」→ 漆喰の写真の肌理（Poly Haven CC0）を色にも
  const tPlank = ld("web/tex/bplank_c.webp", true);
  // 壁の面に、模式の窓・店先のガラス・階の目地・足もとの汚れを描く（一棟ずつの実際の窓の位置ではない）
  m.onBeforeCompile = sh => {
    sh.uniforms.tPlank = { value: tPlank };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 wuv; varying vec4 vW; attribute vec2 era; varying vec2 vE;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvW = wuv; vE = era;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vW; varying vec2 vE; uniform sampler2D tPlank;\nfloat hS(float x){return fract(sin(x*127.1)*43758.5);}\nfloat nS(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hS(i),hS(i+1.),f);}").replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      if (vW.y > -5.) {
        float u = vW.x, v = vW.y, H = vW.z, L = vW.w, gl = 0., fr = 0.;
        float edge = L < 3.4 ? step(.25, fract(u / 1.7)) * step(fract(u / 1.7), .75) : step(1.2, u) * step(u, L - 1.2);   // 壁の端は窓にしない（2026-10-25 短い面が続く輪郭も、窓のない板にしない）
        if (v < 3.4) { float b = fract(u / 3.2); gl = step(.07, b) * step(b, .93) * step(.25, v) * step(v, 2.7) * edge; fr = step(2.7, v) * step(v, 3.25); }   // 一階：店先のガラスと看板の帯
        else if (v < H - .9) { float fu = fract(u / 2.6), fv = fract((v - 3.4) / 3.1); gl = step(.28, fu) * step(fu, .72) * step(.28, fv) * step(fv, .82) * edge; }   // 二階から上：窓
        float joint = (v > 3.4 && v < H - .4) ? smoothstep(.03, 0., abs(fract((v - 3.4) / 3.1) - .0) ) * .0 + step(fract((v - 3.4) / 3.1), .025) : 0.;
        float base = 1. - smoothstep(0., .9, v);                                // 足もとの汚れ
        float cap = step(H - .35, v);                                           // 屋上の縁
        vec3 glass = mix(vec3(.10, .13, .16), vec3(.36, .44, .52), clamp((v - .3) / max(1., H), 0., 1.) * .6 + .15);
        diffuseColor.rgb *= 1. - base * .35 - joint * .18 - cap * .12;
        // 2026-10-26 近寄っても箱に見えないように：腰板（焼杉の板・模式）・雨だれの筋・軒下の陰
        float koshi = step(v, .95) * step(-.2, v);
        vec3 pk = texture2D(tPlank, vec2(u / 1.4, v / 1.4)).rgb * vec3(.42, .36, .31);
        diffuseColor.rgb = mix(diffuseColor.rgb, pk, koshi * (1. - gl) * (1. - fr));
        float streak = nS(u * 2.3) * nS(u * .61 + 7.) ; float drip = smoothstep(.35, .9, streak) * smoothstep(H, H - 2.6, v) * step(.95, v);
        diffuseColor.rgb *= 1. - drip * .28 * (1. - gl);
        diffuseColor.rgb *= 1. - smoothstep(H - 1.2, H - .1, v) * .22 * (1. - cap);
        diffuseColor.rgb *= .9 + .2 * nS(u * .35 + v * .2 + 3.);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .15, .14), fr * .75);
        diffuseColor.rgb = mix(diffuseColor.rgb, glass, gl);
        roughnessFactor = mix(roughnessFactor, .18, gl);
        // 時代の型（模式）：通りに面した壁（vE.y＝1）だけ、正面の作りを描きかえる
        float era = floor(vE.x + .5), fw = vE.y;
        if (era > .5 && (fw > .5 || era > 4.5)) {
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
        vec2 wp = vMapUv * 2.5; float ln = abs(fract((wp.x + wp.y) / .3) - .5); diffuseColor.rgb *= .62 + .38 * smoothstep(.02, .14, ln); diffuseColor.rgb *= .9 + .2 * fract(sin(floor((wp.x + wp.y) / .3) * 12.7) * 437.5); roughnessFactor = .7;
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
    if (netCrosses(ring)) continue;   /* 11-02 採点 P1：道が中を通る建物の地割の線は、通りを横切る細い線に見えるので描かない */   // 道が中を通る建物（駅の通路など）は地割の線だけ
    const temple = kind > 0 || pw.some(r => inRing(r, mx, mz));
    if (!temple) { for (let k = 0; k < ring.length; k++) { const p = ring[k], q = ring[(k + 1) % ring.length]; E2.push(p.x, y + h, p.y, q.x, y + h, q.y); } continue; }   // 渋谷：線の地
    addSolid(ring, y, y + h, acc, 5);
  }
  if (acc.P.length) { const m = makeSolidMesh(acc); m.name = "areaSolid"; g.add(m); }
  if (E2.length) { const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.Float32BufferAttribute(E2, 3)); g.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: "#9fe6f8", transparent: true, opacity: .18, depthWrite: false }))); }
  AREA_G.add(g); landSweep(); QW.nArea = (QW.nArea || 0) + J.b.length;
  return { g, ids: acc.ids };
}
function dropArea(h) {
  AREA_G.remove(h.g); h.g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== SOLID_MAT && o.material !== ASPH) o.material.dispose?.(); });
  for (const id of h.ids) { const p = SOLID.polys[id]; if (p) { p.x0 = p.z0 = 1e9; p.x1 = p.z1 = -1e9; } }   // ぶつかる判定から外す
}
const AREAS = QW.AREAS = makeAreas({ THREE, world, camera, groundY: (x, z) => groundY(x, z), BASE: "web/", VER, mobile: MOBILE, rm: RM, build: buildArea, drop: dropArea,
  onPick: Z => { const i = C.starts.findIndex(s => s.zone === Z.id); if (i >= 0) { selectStart(i); return; } const [x, z] = Z.label; let bi = 0, bd = 1e9; C.starts.forEach((s, k) => { const a = stAt(s), d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; bi = k; } }); selectStart(bi); } });

/* ---------- 写実の 3D：店蔵の型（模式）と時の鐘 ---------- */
const KURA = { meshes: [] };
function buildKura() {
  const M = kuraMats(TL, MOBILE), byType = {};
  for (const k of G.kura) (byType[k.type] ||= []).push(k);
  for (const t in byType) {
    const { geos } = kuraGeos(t), list = byType[t];
    for (const mk in geos) {
      const mat = mk === "oni" ? M.tile : M[mk]; const im = new THREE.InstancedMesh(geos[mk], mat, list.length);
      const o = new THREE.Object3D();
      list.forEach((k, i) => { o.position.set(k.x, k.y - .05, k.z); o.rotation.set(0, k.yaw, 0); o.scale.set(k.w / W0, 1, k.dp / D0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.computeBoundingSphere(); world.add(im); KURA.meshes.push(im);
    }
  }
  // 町家の型（模式）：型の蔵を置かなかった沿道の低い建物。瓦屋根の連なりと通りの狭さ
  const byM = {}; (G.machi || []).filter(k => !(G.bell && Math.hypot(k.x - G.bell.x, k.z - G.bell.z) < Math.hypot(k.w, k.dp) / 2 + 3.5)).forEach((k, i) => { k.type = "MNGK"[(i * 3 + Math.floor(k.w)) % 4]; (byM[k.type] ||= []).push(k); });   // 4 つの型を混ぜ、同じ並びが続かないように
  for (const t in byM) { const { geos } = machiGeos(t), list = byM[t];
    for (const mk in geos) { const im = new THREE.InstancedMesh(geos[mk], M[mk], list.length), o = new THREE.Object3D();
      list.forEach((k, i) => { o.position.set(k.x, k.y - .05, k.z); o.rotation.set(0, k.yaw, 0); o.scale.set(k.w / W0, 1, k.dp / D0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.computeBoundingSphere(); world.add(im); KURA.meshes.push(im); } }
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
  { const P = LAYER.objs.map(L => L.root.position);   // 2026-10-27 夜：同じ点に二つの印が重なり、二重の玉に見えるのを避ける（7 m より近い印を、横へずらす）
    for (let i = 0; i < P.length; i++) for (let k = 0; k < 8; k++) { let hit = false;
      for (let j = 0; j < i; j++) { const dx = P[i].x - P[j].x, dz = P[i].z - P[j].z; if (dx * dx + dz * dz < 49) { hit = true; break; } }
      if (!hit) break; const a = i * 2.39 + k * 1.3; P[i].x += Math.cos(a) * 7; P[i].z += Math.sin(a) * 7; P[i].y = groundY(P[i].x, P[i].z) + (P[i].y - groundY(P[i].x - Math.cos(a) * 7, P[i].z - Math.sin(a) * 7)); } }
  LAYER.qm = makeQMarks(THREE, world, LAYER.objs.length, MOBILE, QM_OPT); /* 2026-10-27 本人「球が大きすぎる」＝今の 3〜4 割 */ for (const L of LAYER.objs) LAYER.qm.add(L, GL[L.layer].color, top5(L.layer));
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
  { const gT = LAYER.worn.length && QW.mode !== "boot" ? (sky ? .32 : .3) : 0; LANDG.value += (gT - LANDG.value) * Math.min(1, dt * 2.2); }
  stepHere(cp, t, sky || QW.mode === "fly");
  declutter(dt); if (!WL && QW.mode === "walk") startWL(); WL?.update(dt, camera); if (!YO.y && QW.mode === "walk") startYorishiro(); YO.y?.update(dt);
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
  { const rk = ((QH.rkT = (QH.rkT || 0) + 1) % 60 === 1 || !QH.rk) ? (QH.rk = document.getElementById("qIK")?.getBoundingClientRect()) : QH.rk; if (rk && rk.width && X > rk.left - 30 && Y > rk.top - 30 && Y < rk.bottom + 46) X = rk.left - 34; }   /* 11-05 採点 P2：375 で生き物の列のすぐ下に重なって混んでいた→列の左へよける */ QH.dir.hidden = false; QH.dir.style.transform = `translate(${X - 18}px,${Y - 18}px)`; QH.dir.firstElementChild.style.transform = `rotate(${a}rad)`;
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
    // 2026-11-06 本人指定：町に点在する小さな碧（MachiYori）は置かない。主役の碧と自然物の依代は保持。
    QW.yoShow = async kind => {   // 変身の輪から呼ぶ：選んだ一体だけを碧の横へ（木・石・土は動かず、その場に置く）
      YO.y.dispose(); if (!kind || !AOI.m) return; const P = AOI.m.pos, still = /^(ki|ishi|tsuchi|shizuku)$/.test(kind), fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw);   // 碧の左・少し奥（画面の下の GUI と重ならない）
      let yx = P.x + fz * .95 + fx * 1.8, yz = P.z - fx * .95 + fz * 1.8; if (inBld(yx, yz, .4)) { yx = P.x - fz * .95 + fx * 1.8; yz = P.z + fx * .95 + fz * 1.8; } if (inBld(yx, yz, .4)) { yx = (P.x + CAM.pos.x) / 2 + fz * .9; yz = (P.z + CAM.pos.z) / 2 - fx * .9; }   // 11-03：依代を建物の中に置かない（反対側か、碧と見る人のあいだへ）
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
function startWL() { if (WL) return; for (const L of LAYER.objs) L.qSight = !!sightFor(L);   /* 生きものの受けとり方へ入れる印の目印 */ QW.CAM = CAM;   /* 自動の通しのテストプレーで向きを変えるため */ WL = makeWorldLayers(THREE, world, { marks: () => LAYER.objs.filter(L => L.root?.visible && L.kind !== "sound"), pitch: () => CAM.pitch, narrate: (L, k, from) => narrate(L, k, from), color: L => GL[L.layer]?.color || "#bfe3ee", busy: () => !$("#panel").hidden, speaking: () => !!voiceQ, skip: M => THIN.test((M.o.title || "") + (M.o.lines || []).map(l => l.t || "").join("")),   /* 10-29：語りが途中で切りかわると PANEL.cur が残り、問い・ミクロ⇄マクロが止まっていた */ quietFor: () => { const cp = camera.position; let nd = 1e9; for (const M of LAYER.objs) { if (!M.root?.visible || M.qHide) continue; const d = Math.hypot(M.o.x - cp.x, M.o.z - cp.z); if (d > 6 && d < nd) nd = d; } const v = WALK.moving ? (WALK.speed || 1.3) : 1.3; return Math.max(8, Math.min(16, nd / v * .45)); },   /* 近くに印があれば早めに、遠ければゆっくり問う */ ask: () => { if (!WL_HINT.done) { const h = "足もとを見下ろすと小さなものの話を、見上げると土地の大きな形の話をします。"; speakLines([{ t: h, tc: h, hint: true }], null); return; } const q = nextMarkAsk(null) || nextMarkAsk(null, true); if (q) speakLines([{ t: q, tc: q }], null); },   /* 視野の外の印も含めて探す */   /* 10-28 晩：見下ろす／見上げるの知らせは、最初の静かな間に */ active: () => QW.mode === "walk" && !QW.hold, ground: (x, z) => groundY(x, z) }); }
const WL_HINT = { n: 0, done: (() => { try { return sessionStorage.getItem("wl_hint") === "1"; } catch { return false; } })() };
const NARR = { L: null, heard: new Set() };
// 10-30 本人（確定）：空間に漂う Qualia の層。層は 6 つ＝Qualia/x（umwelt・beyond・memory・link・soil・scale）・sound（リズムを含む）・touch・sight・taste・smell。印の出典つきの題と本文の語で振り分ける（作り話は足さない）
const XSUB = { umwelt: "ほかの生き物の受けとり方", beyond: "人にない感覚", memory: "この場所の昔の姿", link: "つながり", soil: "地中", scale: "大きさ" };   // 11-13 採点：英語の小分類名では何の札か分からない
function QAK(L) { const o = L.o; if (!o) return null; const t = top5(L.layer || o.layer || ""), tx = (o.title || "") + " " + (o.lines || []).map(l => l.t || "").join(" "), T = o.title || "";
  if (L.kind === "sound" || t === "sound") return "sound"; if (L.kind === "touch" || t === "touch") return "touch"; if (L.kind === "sho" || t === "sight") return "sight";
  if (/匂い|におい|香り|香る/.test(tx)) return "smell"; if (/団子|菓子|酒|料理|名物|茶屋|米を|醤油|食べ|芋/.test(tx)) return "taste";
  if (/土壌|地中|根が|根は|菌|ミミズ|土の中|腐葉土/.test(tx)) return "x.soil";
  for (const q of [T, tx]) { if (/鳥(?!居)|鳴き|鳴く|さえず|水音|せせらぎ|風の音|足音|鐘の音|太鼓|響き/.test(q)) return "sound"; if (/石畳|砂利|玉砂利|樹皮|舗装|苔|木肌|石の|石を|御影|手ざわり|漆喰|瓦|土壁/.test(q)) return "touch"; if (/色|光|影|朱|紅葉|黄葉|夕日|木漏れ|緑|白い|赤い|黒い/.test(q)) return "sight"; }
  if (/水路|流れ|街道|運ば|行き来|つなが|舟運/.test(tx)) return "x.link";
  return t === "culture" || t === "nature" ? "x.memory" : "x.memory"; }
const QAC = { "x.umwelt": "#7f8cff", "x.beyond": "#a07cff", "x.memory": "#b98be8", "x.link": "#8fb0ff", "x.soil": "#9184c4", "x.scale": "#b0a2ff", sound: COLOR5.sound, touch: COLOR5.touch, sight: COLOR5.sight, taste: "#e3a76c", smell: "#b7d58a" };
function QAN(k) { return k.startsWith("x.") ? XSUB[k.slice(2)] : (({ sound: "音", touch: "触れる", sight: "見る", taste: "味", smell: "におい" })[k] || k); }
let QA = null, QAP = null;
function startQA() { if (QA || QAP) return; QAP = import("./qaurora.js?v=b14hs6").then(({ makeQAurora, sunTimes }) => { QW.sunTimes = sunTimes; QA = QW.QA = makeQAurora(THREE, world, { camera, mobile: MOBILE, marks: () => LAYER.objs.filter(L => L.root?.visible !== false && L.show > .3 && !L.qHide), kind: QAK, color: k => QAC[k], ground: (x, z) => groundY(x, z), say: t => toast(t), hidden: () => true }); }).catch(e => console.warn("qaurora", e));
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
  if (!v.L || v.narr || $("#panel").hidden) CAP_LAY = l.lay ? { n: l.lay, c: l.lc } : null; caption((innerWidth < 640 ? null : l.tc) || l.t, v.talk, l.src, (soundOn && l.f ? (l.dur || l.t.length * .15) : Math.max(3.2, l.t.length * .16 + 1.2)));   // 渋谷：スマホでは決めた改行を使わない（行が割れた）
  const next = gap => setTimeout(() => { if (voiceQ === v) { v.i++; playNext(); } }, gap);
  if (!soundOn || !l.f) { next(Math.max(3200, l.t.length * 160 + 1200))   /* 10-28 晩：読める長さ */; return; }
  audio.src = l.f; audio.currentTime = 0;
  if (AOI.m && v.i === 0) AOI.m.express?.("warm", .5, Math.min(6, (l.dur || 3) + 1));
  audio.play().then(() => { const sp = { timeline: LIP[l.id] || null, text: l.t, dur: l.dur, clock: () => audio.currentTime }; AOI.m?.speak(sp);
    /* 11-20 本人「説明しているようなそぶり」：立ち止まって話すとき、言葉から身ぶりが出なかった行は、二行に一度、手のひらを差し出す身ぶり（共通部品 AoiMotion の present）を添える */
    if (AOI.m && !WALK.moving && !(AOI.m.lastGestures || []).length && (l.dur || 0) > 1.6 && (AOI.gN = (AOI.gN || 0) + 1) % 2 === 1) AOI.m.speak({ ...sp, gesture: [{ t: .3, type: "metaphoric", shape: "present" }] }); }).catch(() => next(1500));
  audio.onended = () => { if (voiceQ !== v) return; AOI.m?.stopSpeaking(); next(420); };
  { const i0 = v.i; setTimeout(() => { if (voiceQ === v && v.i === i0 && !audio.ended && (audio.paused || audio.currentTime < .05)) { AOI.m?.stopSpeaking(); v.i++; playNext(); } }, ((l.dur || 3) + 4) * 1000); }   // 10-29：声の読み込みが止まっても、語りが黙ったまま止まらない
}
let capT = 0;
let capChunkT = 0;
function capSplitLong(L, max) {   /* 11-22：スマホの 1 行に収まらない句は、助詞の後ろで二つに分ける（語の途中で切らない） */
  const out = []; for (let x of L) { while (x.length > max) { let k = 0; for (let i = 3; i < Math.min(x.length - 2, max); i++) if (x.length - i - 1 >= 4 && (/[をにがはでとへも]/.test(x[i]) || /ような$|ように$|ている$|ました$/.test(x.slice(0, i + 1))) && !/[ぁぃぅぇぉっゃゅょ、。！？」』）\sはもの]/.test(x[i + 1] || "")) k = i + 1; { const c = x.lastIndexOf("、", max - 1); if (c >= 8 && x.length - c - 1 >= 6) k = c + 1; }   /* 11-23 5 周目：「…層を／重ねます。」と切れた→読点があればそこで切る */ if (!k) k = max; out.push(x.slice(0, k)); x = x.slice(k); } out.push(x); } return out; }
function capChunks(t) {   // 10-28 午後：字幕は 1〜2 行。長い文は句点・読点で区切って順に出す
  const max = innerWidth < 640 ? 40 : 48;   /* 2026-11-22 2 行に入る文は字幕 1 枚に */   /* 11-22：15 字に分けると一句が 1 秒ほどで次の語りに消された→ 20 字のまま、字を少し小さくして 1 行に収める */   /* 11-10 第4周：PC も一行ずつ */   /* 11-10 第3周：375 は字幕を下の一行ずつ（名乗りの全文を中央に出さない） */ t = String(t).trim(); if (t.length <= max) return [t];
  const parts = t.split(/(?<=[。！？])/); const out = []; let cur = "";
  for (const p of parts) { if ((cur + p).length > max && cur) { out.push(cur); cur = ""; } if (p.length > max * 1.9) {   /* 11-13 採点：読点で切ると文が途中で止まって見える＝一文は 2 行までまとめて出す */ for (const q of p.split(/(?<=、)/)) { if ((cur + q).length > max && cur) { out.push(cur); cur = ""; } cur += q; } } else cur += p; }
  if (cur) out.push(cur); const o2 = []; for (const x of out.map(x => x.trim()).filter(Boolean)) { if (o2.length && ((o2[o2.length - 1].length < 14 || x.length < 8) && (o2[o2.length - 1] + x).length <= max * (innerWidth < 640 ? 1 : 1.35) || innerWidth < 640 && o2[o2.length - 1].length < 10 && (o2[o2.length - 1] + x).length <= 30 || (o2[o2.length - 1] + x).length <= max || o2[o2.length - 1].length < 8 && (o2[o2.length - 1] + x).length <= max + 6)) o2[o2.length - 1] += x; else o2.push(x); }   // 改行だけの区切りを出さない・短すぎる切れ端は隣とつなぐ
  return (innerWidth < 640 ? capSplitLong(o2, 46) : o2)   /* 2026-11-22 字幕の区切り：読点の前の短い句は次とつなぐ（2 行まで）・「は」「も」「の」の前で切らない */.map(x => x.replace(/(\S)(?=[、。，．！？」』）])/g, "$1"));   // 11-05 採点 P2：375 で「、」が行の頭に来た（折り返しの前に語をつなぐ印を入れる）
}
let CAP_LAY = null;
function capLines(s) {   // 11-05 採点 P2：375 で「立ち、」だけの行や語の途中の折り返し→実際の字の幅を測り、読点・句点、なければ助詞の後ろで、一行に収まる長さずつ行を組む
  const e = $("#capText"), c = e.parentElement, cs = getComputedStyle(e), r = c?.getBoundingClientRect(); const ccs = c ? getComputedStyle(c) : null, L = parseFloat(ccs?.left), R = parseFloat(ccs?.right); const w = Math.max(120, (isFinite(L) && isFinite(R) ? innerWidth - L - R : r && r.width > 40 ? r.width : innerWidth * .6) * .9 - 6);   // 字の幅の測りの誤差の分だけ余白
  const X = capLines.x || (capLines.x = document.createElement("canvas").getContext("2d")); X.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const ls = parseFloat(cs.letterSpacing) || 0, W = q => X.measureText(q).width + ls * q.length;
  const cut = q => { const out = []; while (W(q) > w) { let k = 0, k2 = 0; for (let i = 1; i < q.length; i++) { if (W(q.slice(0, i + 1)) > w) break; if (/[をにがはでとへもやの]/.test(q[i]) && !/[ぁぃぅぇぉっゃゅょ、。！？」』）]/.test(q[i + 1] || "、")) { k = i + 1; if (q.length - k >= 4) k2 = k; } } k = k2 || k; if (!k) { k = 1; while (k < q.length && W(q.slice(0, k + 1)) <= w) k++; } out.push(q.slice(0, k)); q = q.slice(k); } out.push(q); return out; };
  const out = []; for (const para of String(s).split("\n")) { let cur = ""; for (const seg0 of para.split(/(?<=[、。！？」』）])/)) { if (!seg0) continue; for (const seg of cut(seg0)) { if (cur && W(cur + seg) > w) { out.push(cur); cur = ""; } cur += seg; } } if (cur) out.push(cur); }
  return out.join("\n"); }
function capSet(s) { const e = $("#capText"); if (innerWidth < 640) { s = String(s).replace(/\s*\n\s*/g, ""); e.style.whiteSpace = s.length <= 19 ? "nowrap" : ""; }   /* 11-22：スマホは 1 行なので改行を入れない（改行が空白に見えていた） */ else e.style.whiteSpace = ""; e.textContent = ""; for (const p of String(s).split(/([^\n、。！？]{2}[、。！？」』）]+)/)) { if (!p) continue; if (/[、。！？」』）]$/.test(p)) { const sp = document.createElement("span"); sp.className = "ph"; sp.style.whiteSpace = "nowrap"; sp.textContent = p; e.append(sp); } else e.append(p); } }   // 11-05 採点 P2：375 で「、」が行の頭に来た→句読点を前の二字と離さない
/* 11-22：句ごとに読める時間を保証する（1 字 0.15 秒・短くても 2 秒）。次の語りは、前の句を出し切ってから順に出す */
const CAPQ = { u: 0, q: [], t: 0 };
for (const k of ["pointerdown", "keydown"]) addEventListener(k, () => { CAPQ.tap = performance.now(); CAPQ.u = 0; CAPQ.q.length = 0; clearTimeout(CAPQ.t); CAPQ.t = 0; }, true);   /* 押した直後（1.5 秒）の語りは待たせずにすぐ出す（押したことへの答えを遅らせない） */
function capHold(t, dur = 0) { const ch = capChunks(t), tot = ch.reduce((a, x) => a + x.length, 0) || 1; return ch.reduce((a, x) => a + Math.max(2200, x.length * 160, (dur || tot * .2) * 1000 * x.length / tot), 0); }   /* 各句の表示の長さは captionNow の句の送りと同じ式 */
function caption(...a) { const now = performance.now(); if (now - (CAPQ.tap || -1e9) > 1500 && (now < CAPQ.u || CAPQ.q.length)) { CAPQ.q.push(a); if (!CAPQ.t) CAPQ.t = setTimeout(capNext, Math.max(0, CAPQ.u - now)); return; } CAPQ.u = now + capHold(a[0], a[3]); captionNow(...a); }
function capNext() { CAPQ.t = 0; const a = CAPQ.q.shift(); if (!a) return; CAPQ.u = performance.now() + capHold(a[0], a[3]); captionNow(...a); if (CAPQ.q.length) CAPQ.t = setTimeout(capNext, CAPQ.u - performance.now()); }
function captionNow(t, talk, src, dur = 0) { QW._capT = performance.now(); const c = $("#caption"); clearTimeout(capChunkT); const ch = capChunks(t); capSet(ch[0]); const tag = $("#capTag");
  if (ch.length > 1) { const tot = ch.reduce((a, x) => a + x.length, 0); let i = 0; const step = () => { i++; if (i >= ch.length) return; capSet(ch[i]); if (i < ch.length - 1) capChunkT = setTimeout(step, Math.max(2200, ch[i].length * 160, (dur || tot * .2) * 1000 * ch[i].length / tot)); }; capChunkT = setTimeout(step, Math.max(2200, ch[0].length * 160, (dur || tot * .2) * 1000 * ch[0].length / tot)); }
  const s0 = src || (talk && talk.o && talk.o.src && talk.o.src[0] && (talk.o.src[0].t || talk.o.src[0])) || "";
  if (s0 || CAP_LAY) { const g = talk ? GL[talk.layer] : null; tag.hidden = false; tag.style.setProperty("--c", CAP_LAY?.c || g?.color || "#9bdcf0"); { const cL = PANEL.cur || NARR.L, ck = cL && cL.o ? QAK(cL) : null, lk = CAP_LAY?.n || talk?.layer || "", k6 = ck || (/sound/.test(lk) ? "sound" : /touch/.test(lk) ? "touch" : /sight/.test(lk) ? "sight" : "x.memory"); tag.style.setProperty("--c", QAC[k6]); tag.textContent = "● " + QAN(k6) + (s0 ? "　出典：" + s0 : ""); } }   /* 10-30：字幕の端も 6 層の名前 */ else { tag.hidden = true; tag.textContent = ""; } tag.style.display = tag.hidden ? "none" : "";   /* 11-12：nav.js の display 指定で hidden が効かず、前の行の出典が知らせに残っていた */   // 10-28 午後：出典は字幕の端に小さく（押して開く窓はなくした）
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
  if (QW.hold || !TALK.on || QW.mode !== "walk" || voiceQ || !$("#panel").hidden || performance.now() < TALK.nextT || !AOI.greeted) return;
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
QW.speak = (lines, done) => speakLines(lines, null, { narr: true, done }); QW.stopSpeak = () => stopVoice();
QW.holdTalk = on => { on = !!on; if (on && !QW.hold && voiceQ) { if (voiceQ.talk) TALK.spoken.delete(voiceQ.talk.o.id); stopVoice(); } if (!on && QW.hold) TALK.nextT = performance.now() + 1500; QW.hold = on; };   // 11-20 本人：時間の層（kit/jidai.js）を見ているあいだは町の語りを止め、閉じたら再開する（途中で切った話は、あとではじめから）
   // 11-02 変身（kit/henshin.js）の碧の語り
function loadAoi() {
  if (AOI.loading) return AOI.loading;
  return AOI.loading = (async () => {
    const [V, buf, Mot, Robe, Fol] = await Promise.all([import("@pixiv/three-vrm"), fetch("web/aoi.vrm").then(r => r.arrayBuffer()), import("../kit/aoi_motion.js?v=20261211a"), import("../kit/aoi_robe.js?v=20261211a").catch(() => null), import("../kit/aoi_follow.js?v=20261211a")]);
    const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); ld.register(p => new V.VRMLoaderPlugin(p));
    const gl = await ld.parseAsync(buf, ""); const v = gl.userData.vrm;
    const Y = Mot.aoiYield || (() => Promise.resolve()); await Y();   /* 11-03 本人「動いている時も 1 秒以内」：重い手順のあいだで一こま譲る */
    V.VRMUtils.removeUnnecessaryVertices(gl.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(gl.scene); V.VRMUtils.rotateVRM0(v);
    v.scene.traverse(o => { o.frustumCulled = false; });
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
    /* 11-21 P2「近くで見ると袖と手の輪郭に点のぎざぎざ」：碧を近くに寄せたので、肌と服の輪郭線（裏返しの殻）が指のすき間・袖口から点で透けていた＝肌・服の輪郭線を外す（髪は残す）。PC は切り抜きの縁を MSAA でなめらかに */
    v.scene.traverse(o => { for (const m of [].concat(o.material || [])) { if (/SKIN|CLOTH/.test(m.name || "")) { if (m.isOutline || /Outline/.test(m.name)) { m.visible = false; } else if (m.outlineWidthFactor != null) m.outlineWidthFactor = 0; } if (!MOBILE && m.alphaTest > 0 && !m.transparent) { m.alphaToCoverage = true; m.needsUpdate = true; } } });
    AOI.F = new Fol.AoiFollow(THREE, AOI.m, { free: (x, z, r) => !inBld(x, z, r) }); try { AOI.m._sceneMatch(); } catch { }   /* 12-11 つきそい歩きは共通部品 aoi_follow・服と髪の光は島と同じく景色に合わせる（シェーダーを組む前に） */
    AOI.root = root; AOI.ready = true;
    try { if (Mot.warmAoi) await Mot.warmAoi(renderer, root, camera, scene); else { root.visible = true; await renderer.compileAsync(root, camera, scene); } } catch { } root.visible = QW.mode === "walk";   /* 11-03：見せないまま、テクスチャ・シェーダー・影を少しずつ組む（碧が出る瞬間に止まらない） */
  })().catch(e => console.warn("碧の姿を読み込めませんでした：", e?.message ?? e));
}
const _vyD = new THREE.Vector3();   /* 12-07 未明 碧の立ち位置は、実際に画面が向いている向きから決める（歩きはじめにカメラが回ると、画面の外に立っていた） */
function aoiSpot(out) {
  const f = MOBILE ? 2.9 : 3.4, s = (MOBILE ? .46 : .95) * (WALK.moving ? .45 : 1),   /* 12-07 未明 歩くあいだは前寄りに（追いつく間に横へ寄り、端で切れた） */   /* 12-07 未明 採点「スマホで碧が右端で切れる」：.62→.46 */   /* 12-01 採点「スマホの碧が景色をふさぐ」：近さは保ち（11-23 本人）、横へ .24→.62 m ずらして通りを見せる */   /* 11-23 4 周目 本人「近く見えるように」に合わせ 2.9 m に戻す（字幕のほうを動かす） */   /* 11-23 P2「スマホで碧が左端で切れる」：横 .36→.24 */   /* 11-22 本人「PC は碧を少し遠ざけ、裾まで全身を」：PC 2.6→3.4 m */   /* 11-20 本人「碧がもっと近く見えるように」：前 3.8/3.6 m・横 .22/1.1 → 近く・少し脇 */   /* 11-18：375px で碧が左端で切れた→横のずらしを小さく */   /* 11-03 本人「碧との距離をもっと近く」：前 3.6/3.0 m・横 1.25 */   /* 10-30 パネル：375px で碧を画面の高さの 4 分の 1 ほどに（少し離す） */   /* 10-30 パネル：375px で碧が前を隠さない（横へ寄せる） */   /* 10-27 P2：375px で裾が右下のボタンに重ならない距離に 4.0→6.8 */   /* 2026-10-26 PC で碧の体が画面の下で切れない距離に 2.4→3.5 */ vy = (camera.getWorldDirection(_vyD), Math.atan2(-_vyD.x, -_vyD.z)), fx = -Math.sin(vy), fz = -Math.cos(vy);   /* 10-28 夜 8：スマホは見ている向きの前に立つ（見回すと右端で切れていた） */
  const n = nearestOnLine(CAM.pos.x, CAM.pos.z), a = atD(n.d), rx = -fz, rz = fx;
  const sd0 = (a.x - CAM.pos.x) * rx + (a.z - CAM.pos.z) * rz, side = !$("#panel").hidden && !MOBILE ? -1 : ((Math.abs(sd0) > .8 && !WALK.moving) || !AOI.side ? (AOI.side = sd0 >= 0 ? 1 : -1) : AOI.side)   /* 11-20：歩いているあいだは左右を入れかえない（近くで目の前を横切らない） */;   /* 10-30：左右がこまごとに入れかわらない */
  out.set(CAM.pos.x + fx * f + rx * s * side, 0, CAM.pos.z + fz * f + rz * s * side);
  if (offRoute(CAM.pos.x, CAM.pos.z)) { corridorClamp(out); if (inBld(out.x, out.z, .3)) { out.x = CAM.pos.x + fx * f; out.z = CAM.pos.z + fz * f; corridorClamp(out); } }   // 裏路地では、道の幅の中に立つ
  if (inBld(out.x, out.z, MOBILE ? .4 : .8)) { for (const [ff, ss] of [[f, -s * side], [f * .75, s * side * 1.4], [f * .75, -s * side * 1.4], [f * .6, 0], [2, s * side * 1.6], [2, -s * side * 1.6], [1, 1.3 * side], [1, -1.3 * side], [.2, 1.2 * side], [.2, -1.2 * side]]) { const x = CAM.pos.x + fx * ff + rx * ss, z = CAM.pos.z + fz * ff + rz * ss; if (!inBld(x, z, MOBILE ? .4 : .8)) { out.x = x; out.z = z; break; } } }   // 11-03 本人「碧が建物を通り抜けない」：立ち位置が建物の中なら、反対側・手前の空いた所へ（近すぎない）
  if (inBld(out.x, out.z, .4)) { let ok = false; for (const r of [1.3, .9, 2.2]) { for (const k of [0, 1, -1, 2, -2]) { if (ok) break; const a = vy + k * Math.PI / 4, x = CAM.pos.x - Math.sin(a) * r, z = CAM.pos.z - Math.cos(a) * r; if (!inBld(x, z, .4)) { out.x = x; out.z = z; ok = true; } } if (ok) break; } }   /* 11-05 採点：それでも壁の中なら、見る人のまわりの空いた所へ */
  if (MOBILE) { const ox = out.x - CAM.pos.x, oz = out.z - CAM.pos.z, fw = ox * fx + oz * fz, lt = ox * rx + oz * rz, lim = .22 * Math.max(fw, 1.5);   /* 11-20：近くに寄せた分、端で袖が切れない幅に（前 .26） */   // 11-13 採点：375px で碧が画面の端で切れない（横のずれを画角の内へ）
    if (Math.abs(lt) > lim) { const l2 = Math.sign(lt) * lim, f2 = Math.max(fw, 2.5), nx = CAM.pos.x + fx * f2 + rx * l2, nz = CAM.pos.z + fz * f2 + rz * l2; if (!inBld(nx, nz, .3)) { out.x = nx; out.z = nz; } } }
  if (Math.hypot(out.x - CAM.pos.x, out.z - CAM.pos.z) < 2.1 || inBld(out.x, out.z, .4)) { const sd = AOI.side || 1; for (const k of [.5, .75, 1, 1.25, 1.5]) for (const sg of [sd, -sd]) { const a = k * sg, ca = Math.cos(a), sa = Math.sin(a), x = CAM.pos.x + (fx * ca + rx * sa) * 2.4, z = CAM.pos.z + (fz * ca + rz * sa) * 2.4; if (!inBld(x, z, .4) && (Math.hypot(out.x - CAM.pos.x, out.z - CAM.pos.z) < 2.1 || inBld(out.x, out.z, .4))) { out.x = x; out.z = z; } } }   /* 11-21：壁に向かって止まったら、前の斜め（2.4 m）の空いた所へ（近くへ寄らない） */
  { const dd = Math.hypot(out.x - CAM.pos.x, out.z - CAM.pos.z), L = AOI.lastOk;   /* 11-21 P2「壁で止まると碧が一瞬 1.7 m まで寄ってから戻る」：近すぎる逃げ場や壁の中になったら、直前の立ち位置（見る人の前 1.6 m より先・2〜5 m・建物の外）に留まる */
    if ((dd < 2.1 || inBld(out.x, out.z, .4)) && L) { const ld = Math.hypot(L.x - CAM.pos.x, L.z - CAM.pos.z); if (ld >= 2 && ld <= 5 && (L.x - CAM.pos.x) * fx + (L.z - CAM.pos.z) * fz > 1.6 && !inBld(L.x, L.z, .4)) { out.x = L.x; out.z = L.z; } }
    else if (dd >= 2.1 && !inBld(out.x, out.z, .4)) (AOI.lastOk ??= { x: 0, z: 0 }, AOI.lastOk.x = out.x, AOI.lastOk.z = out.z); }
  if (!MOBILE) { const ox = out.x - CAM.pos.x, oz = out.z - CAM.pos.z, fw = ox * fx + oz * fz, lt = ox * rx + oz * rz;   /* 12-01 採点「PC で歩いたあと碧が画面に入らない」：画角の内（横は前の距離の 0.45 倍まで）へ寄せる */
    if (fw < 2 || Math.abs(lt) > .45 * fw) { const f2 = Math.max(fw, 3), l2 = Math.sign(lt || 1) * Math.min(Math.abs(lt), .45 * f2); for (const k of [1, .8, .6]) { const nx = CAM.pos.x + fx * f2 * k + rx * l2 * k, nz = CAM.pos.z + fz * f2 * k + rz * l2 * k; if (!inBld(nx, nz, .4)) { out.x = nx; out.z = nz; break; } } } }
  out.y = groundY(out.x, out.z); return out;
}
/* 11-22 本人「碧はあとから現れる・一瞬も透けさせない」：立ち位置の奥（見る人から遠い側）に不透明のまま置き、そこから歩いて立ち位置へ来る */
function aoiFrom(p, ok) { const dx = p.x - CAM.pos.x, dz = p.z - CAM.pos.z, l = Math.hypot(dx, dz) || 1; for (const k of [7, 5.5, 4, 2.5]) { const x = p.x + dx / l * k, z = p.z + dz / l * k; if (!ok || ok(x, z)) return { x, z }; } return { x: p.x, z: p.z }; }
function aoiArrive() {
  loadAoi().then(() => {
    if (!AOI.m || QW.mode !== "walk") return;
    aoiSpot(AOI.pos); window.mitsuSidewalk?.city(AOI,camera,CAM,WALK,AOI.pos,.016,1); { const f = AOI.sidewalk?AOI.pos:aoiFrom(AOI.pos, (x, z) => !inBld(x, z, .3)); AOI.m.teleport(f.x, f.z, AOI.sidewalk?CAM.yaw+Math.PI:Math.atan2(AOI.pos.x - f.x, AOI.pos.z - f.z)); } AOI.v = 0; AOI.root.visible = true;
    if (!AOI.greeted && !AOI.greetPending) {
      AOI.greetPending = true;
      const beginIntro = () => {
        if (QW.mode !== "walk") { AOI.greetPending = false; return; }
        const spot = AOI.sidewalk?{x:AOI.sidewalk.tx,z:AOI.sidewalk.tz}:aoiSpot(new THREE.Vector3());
        // 案内は立ち位置へ着き、正面を向いてから。移動操作は待たせない。
        if (WALK.moving || Math.hypot(spot.x - AOI.m.pos.x, spot.z - AOI.m.pos.z) > (AOI.sidewalk ? 1.35 : .4) || AOI.v > .12) { setTimeout(beginIntro, 200); return; }
        AOI.m.faceTo(Math.atan2(CAM.pos.x - AOI.m.pos.x, CAM.pos.z - AOI.m.pos.z));
        AOI.greetPending = false;
        speakLines([C.intro], null, { done: () => { AOI.greeted = true; TALK.nextT = performance.now() + 2500; } });
      };
      setTimeout(beginIntro, 900);
    }
  });
}
const _ap = new THREE.Vector3();
const _ndc = new THREE.Vector3();
const _rt = new THREE.Vector3();
function aoiEdge(P) {   /* 12-07 未明 碧の体の左右の端（0.35 m）が画面の外へ出たら、立ち位置へ（近いほど体が大きく写るので、中心でなく端で見る） */
  _rt.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize().multiplyScalar(.35);
  for (const k of [1, -1]) { _ndc.copy(P).addScaledVector(_rt, k).setY(P.y + 1).project(camera); if (_ndc.z < 1 && Math.abs(_ndc.x) > .94) return true; }
  return false; }
function stepAoi(dt) {
  if (!AOI.m || !AOI.root.visible) return; const F = AOI.F; F.v = AOI.v || 0;
  aoiSpot(_ap); if (aoiEdge(_ap)) { camera.updateMatrixWorld(); _ndc.set(MOBILE ? .18 : .3, -.35, .5).unproject(camera).sub(camera.position).setY(0).normalize(); const f = MOBILE ? 2.9 : 3.4, x = camera.position.x + _ndc.x * f, z = camera.position.z + _ndc.z * f; if (!inBld(x, z, .4)) _ap.set(x, 0, z); }   /* 12-07 未明 立ち位置が画面の外になったら、いま写っている向きの前に立つ */
  window.mitsuSidewalk?.city(AOI,camera,CAM,WALK,_ap,dt,1);
  const P = AOI.m.pos, dx = _ap.x - P.x, dz = _ap.z - P.z, dist = Math.hypot(dx, dz);
  AOI.bt = QW.mode === "walk" ? F.offscreen(dt, camera) : 0;   // 画面の外にいる時間
  if (inBld(P.x, P.z, 0) && !inBld(_ap.x, _ap.z, .3)) AOI.bt = 9;   // 11-03：建物の中に立っていたら（建物が後から読みこまれたとき）、空いた立ち位置へ
  if (dist > 18 || AOI.bt > 8) { AOI.bt = 0; AOI.m.teleport(_ap.x, _ap.z, CAM.yaw + Math.PI); AOI.v = 0; }
  else if (AOI.bt > (MOBILE ? .2 : .4) || Math.hypot(P.x - CAM.pos.x, P.z - CAM.pos.z) < .95) { AOI.bt = 0; if (!F.reenter(camera, (MOBILE ? 2.9 : 4.2), _ap.x, _ap.z)) { AOI.m.teleport(_ap.x, _ap.z, CAM.yaw + Math.PI); F.v = 0; } AOI.v = F.v; }   /* 12-11 見えている所で瞬間移動しない：視野のすぐ外に置き直し、歩いて入る */
  else {
    const edge = MOBILE && Math.abs(_ndc.copy(P).setY(P.y + 1).project(camera).x) > .55;   /* 11-20：立ち位置そのものが .43 ほど脇になったので、端の判定は .55 から */
    if (MOBILE) { const sx = _ndc.copy(P).setY(P.y + 1).project(camera).x, sd = sx < -.08 ? "l" : sx > .08 ? "r" : null; if (sd && document.body.dataset.aoi !== sd) document.body.dataset.aoi = sd; }   // 11-05 375px：字幕を碧と反対の側へ   // 2026-10-25 375px で碧が画面の端で切れない：端に寄ったら、立ち位置へ歩いて戻る
    const presenting = !!voiceQ && !WALK.moving && dist < (edge ? .12 : .35);   /* 11-20：近くに寄せたので、端で切れているときは話す前に立ち位置へ */ // 案内中もまず安全な立ち位置まで移動し、着いてから見る人へ向く
    F.step(dt, _ap.x, _ap.z, { moving: WALK.moving, viewer: CAM.pos, hurry: edge, speed: WALK.speed, stop: presenting,  far: edge ? .1 : !AOI.greeted ? .35 : 1.3, faceYaw: AOI.sidewalk&&!AOI.m.speaking&&!AOI.focus?AOI.sidewalk.face:Math.atan2(CAM.pos.x - P.x, CAM.pos.z - P.z) }); AOI.v = F.v; if (F.blk > .6) AOI.bt = 9;   /* 12-11 共通部品 aoi_follow：体の向く方へ弧で進む・毎秒 2.6 m まで・ゆるめて止まる */
  }
  AOI.gT = (AOI.gT ?? 5) - dt;
  if (!AOI.focus && AOI.gT <= 0) { if (AOI.glance) { AOI.glance = null; AOI.gT = 5 + Math.random() * 6; } else { AOI.glance = KURA.tower && Math.hypot(KURA.tower.position.x - P.x, KURA.tower.position.z - P.z) < 60 ? new THREE.Vector3(KURA.tower.position.x, KURA.bellY, KURA.tower.position.z) : new THREE.Vector3(P.x - Math.sin(CAM.yaw) * 12, P.y + 6, P.z - Math.cos(CAM.yaw) * 12); AOI.gT = 1.6 + Math.random() * 1.4; } }
  AOI.m.lookAt(voiceQ && !WALK.moving ? camera.position : (AOI.focus || AOI.glance || (AOI.sidewalk&&(WALK.moving||AOI.sidewalk.speed>.25)&&!AOI.m.speaking?(AOI.sideGaze||=camera.position.clone()).set(AOI.m.pos.x-5*Math.sin(AOI.sidewalk.yaw),AOI.m.pos.y+1.45,AOI.m.pos.z-5*Math.cos(AOI.sidewalk.yaw)):null))); // 停止中の案内は視線も見る人へ。歩行・観察中の目配せは維持
  AOI.m.update(dt, camera);
}

/* ---------- カメラと動き ---------- */
const RM_SL = matchMedia("(prefers-reduced-motion: reduce)").matches;
const EYE = 1.55;   // 11-03 本人「視点は sight の方がリアリティ」＝sight の人の目の高さ   // 11-02 大宮と同じ：やや低めの目線
const CAM = { pos: new THREE.Vector3(), yaw: 0, look: 0, pitch: -.05, lastDrag: 0, rest: innerWidth / innerHeight < .8 ? -.2 : -.1 };   /* 11-26 採点：起動の直後に空とビルばかり → 歩くときの目線は少し下（道と交差点が見える）。スマホは縦長なのでもう少し下 */
const SKY = { az: -.35, el: .95, dist: 1100, tAz: -.35, tEl: .95, tDist: 1100, c: new THREE.Vector3(-40, 20, 420) };
const WALK = { speed: 2.4,   // 2026-10-27 本人「移動の速さを 1.5〜2 倍に」（1.35→2.4）
  moving: false, auto: false, hold: false, goal: null, ring: null };
const FLY = { up: false, down: false, v: 21 };   // 10-27 1.75 倍
const KEYS = new Set();
const FOGS = { sky: MOBILE ? { n: 2200, f: 4600 } : { n: 900, f: 3000 }, walk: { n: 320, f: 2200 }, fly: { n: 280, f: 1500 }, sight: { n: 90, f: 800 } };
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
function eyeAt(i) { const s = C.starts[i]; if (!s) return null; const xz = s.x != null, a = xz ? stAt(s) : atD(s.d); return { x: a.x, y: groundY(a.x, a.z) + EYE, z: a.z, yaw: xz ? stYaw(s) : /菓子屋/.test(s.name) ? yawAlong(s.d) + Math.PI : yawAlong(s.d) }; }
function buildStarts() {
  /* 2026-10-28：始める場所は、川越・大宮と同じ共通部品（kit/startpins.js）の 3D の印と明朝の名札。1 回目＝説明と目の高さの眺め、2 回目＝歩く */
  const items = C.starts.map(s => { const a = stAt(s); return { name: s.name, x: a.x, z: a.z, kind: /寺|院|神社|宮/.test(s.name) ? "shrine" : /駅/.test(s.name) ? "area" : "" }; });
  START.sp = makeStartPins({ THREE, parent: world, camera, groundY, mobile: MOBILE, items, goBtn: $("#goDown"), preview: startPreview(eyeAt),
    onSelect: i => { if (i >= 0 && i < C.starts.length) selectStart(i); },
    onGo: i => { unlockAudio(); if (i < C.starts.length) descendTo(i); } });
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
function openYaw() { if (CAM.fixYaw) return;   // 11-13 採点：降りた目の前と右手が壁で埋まらないよう、開けた向きへ（視野の左右 ±0.5 も見る）
  const free = y0 => { let d = 0; for (; d < 30; d += 1.5) if (inBld(CAM.pos.x - Math.sin(y0) * d, CAM.pos.z - Math.cos(y0) * d, .3)) break; return d; }, view = y => Math.min(free(y), free(y - .5) * 1.4, free(y + .5) * 1.4);
  const v0 = view(CAM.yaw); if (v0 >= 20) { if (innerWidth / innerHeight < .8) tallYaw(); return; } let best = CAM.yaw, bd = v0; for (let k = 1; k < 16; k++) { const y1 = CAM.yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, f1 = view(y1); if (f1 > bd + 3) { bd = f1; best = y1; } } CAM.yaw = best; if (innerWidth / innerHeight < .8) tallYaw(); }
function tallYaw() {   /* 11-17 採点 P1：縦長の画面は横の視野が狭く、正面に建物が一つもなかった＝開けた手前（15 m 以上）の先 40〜220 m に建物のある向きへ、±90° の中でいちばん近く回す */
  const hit = y0 => { let d = 0; for (; d < 400; d += 4) if (inBld(CAM.pos.x - Math.sin(y0) * d, CAM.pos.z - Math.cos(y0) * d, .3)) return d; return 1e9; }, ok = y => { const d = hit(y); return d >= 45 && d <= 400 && hit(y - .28) >= 22 && hit(y + .28) >= 22; };   /* 11-22 本人「スマホでビルの壁が画面の上半分をふさぐ」：縦長では、手前 45 m と左右の斜め 22 m が開けた（通りの奥が見える）向きへ */
  if (ok(CAM.yaw)) return; for (let k = 1; k <= 24; k++) for (const sg of [1, -1]) { const y1 = CAM.yaw + sg * k * Math.PI / 24; if (ok(y1) && ok(y1 + sg * Math.PI / 48)) { CAM.yaw = y1 + sg * Math.PI / 48; return; } } }
// 稲荷橋の歩行開始時だけ、既存の歩行線上から通りを望む。地図の印と現在地は保つ。
function walkEntrance(s) {
  if (s.zone === 'river' && s.name === '渋谷川・稲荷橋' && s.x === 212 && s.z === 140)
    return {x:218.9, z:139.1};
  return stAt(s);
}
function descendTo(i, at, dur) {   // at＝現在地（GPS）の位置
  const s = C.starts[i], xz = !at && s.x != null, d = xz ? 0 : Math.min(at ? at.d : s.d, G.lineD[G.lineD.length - 1] - 3), a = at ? { x: at.x, z: at.z } : xz ? walkEntrance(s) : atD(d), y = groundY(a.x, a.z) + EYE;
  const wait = AREAS.ensureAt(a.x, a.z);   // 広げたエリアの中なら、そのエリアの道と建物を読みながら降りる
  hideSkyUI(); exitSight(true); hideFlyUI(); setMode("descend"); hidePanel(); stopVoice();   // 前の場所の語りを、降りた先へ持ちこまない
  CAM.pos.set(a.x, y, a.z); CAM.yaw = xz ? stYaw(s) : /菓子屋/.test(s.name) ? yawAlong(d) + Math.PI : yawAlong(d); CAM.look = 0; CAM.pitch = innerWidth / innerHeight < .8 ? -.27 : -.15; CAM.fixYaw = false; if (!at && /宮益坂上/.test(s.name)) CAM.fixYaw = true;   /* 12-20：道筋の端なので、開けた向き（道の外）へ回すと W で 14 m しか進めなかった。坂の下へ向いたまま始める */ if (!at && /ハチ公/.test(s.name)) { const c = atD(672); CAM.yaw = Math.atan2(-(c.x - a.x), -(c.z - a.z)); CAM.fixYaw = true; }   /* 11-26 採点：起動は渋谷の目印（スクランブル交差点）の見える向きで。開けた向きへ回す処理は通さない */   /* 11-26 採点：起動の直後に空とビルばかり → 目の高さのまま少し下を向け、道が見える */
  if (!at && /時の鐘/.test(s.name) && G.bell) { const b = atD(1196); CAM.pos.set(b.x, groundY(b.x, b.z) + EYE, b.z); CAM.yaw = Math.atan2(-(G.bell.x - b.x), -(G.bell.z - b.z)); CAM.pitch = .12; }   // 鐘つき通りの入口から、鐘を見上げる
  const yB = CAM.yaw; openYaw();
  if (!at && /稲荷橋/.test(s.name)) CAM.yaw = .26;   /* 11-26 採点「渋谷の目印が見えない」：駅（高架のホーム）と明治通りの横断歩道が見える北へ（PC・スマホとも壁でふさがれない） */   /* 11-22 本人「スマホでビルの壁が画面の上半分をふさぐ」：縦長の画面では、稲荷橋から空と通りの奥（約 300 m 開けた向き）が見える向きで始める（建物の読み込みを待たずに決める） */
  tweenTo(CAM.pos, CAM.yaw, CAM.pitch, dur || 2.6, () => (dur && dur < .05 ? Promise.resolve() : wait).then(() => {   /* 11-22 起動 1 秒：最初の目の高さは、広げたエリアの読み込みを待たない */ openYaw(); setMode("walk"); showWalkUI(); aoiArrive(); }));
}
function corridorClamp(p) {   // 道筋 A のまわり 14 m か、歩ける道（裏路地ほか）の幅の中へ
  const n = nearestOnLine(p.x, p.z); if (n.dist <= 14) { solids(p); return; }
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
function solidRings(p, r = 1.1) {
  if (!SOLID.polys.length) return; const c = SOLID.cell, seen = new Set();
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const ids = SOLID.hash.get((Math.floor(p.x / c) + di) + "," + (Math.floor(p.z / c) + dj)); if (!ids) continue;
    for (const id of ids) { if (seen.has(id)) continue; seen.add(id); const b = SOLID.polys[id]; if (p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue;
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
  const WR = MOBILE ? 2.2 : 1.2;   /* 11-22 採点 P1「PC で歩くと画面の半分がビルの角」：PC も壁から 1.2 m 手前で止まる */   /* 11-12：スマホは縦の狭い画角で壁に寄ると画面が壁だけになるので、壁から 2.2 m 手前で止まる */
  if (MOBILE && QW.mode === "walk" && performance.now() - CAM.lastDrag > 2600) {   /* 11-12：スマホで目の前 5 m が壁なら、空いた通りの方へゆっくり向きを変える（画面が壁だけにならない） */
    const h = CAM.yaw + CAM.look, ahead = (a, d) => inBld(CAM.pos.x - Math.sin(a) * d, CAM.pos.z - Math.cos(a) * d, .2);
    if (ahead(h, 5)) for (const k of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) if (!ahead(h + k, 5) && !ahead(h + k, 10)) { CAM.yaw += k * Math.min(1, dt * 1.4); break; } }
  if (inBld(CAM.pos.x, CAM.pos.z, WR) && !inBld(px0, pz0, WR)) {   // 建物の壁の手前で止まる。斜めに当たったときは、壁に沿ってすべる
    if (!inBld(CAM.pos.x, pz0, WR)) CAM.pos.z = pz0; else if (!inBld(px0, CAM.pos.z, WR)) CAM.pos.x = px0; else { CAM.pos.x = px0; CAM.pos.z = pz0; }
    if (WALK.goal && Math.hypot(CAM.pos.x - px0, CAM.pos.z - pz0) < 1e-3) { WALK.goal = null; if (WALK.ring) WALK.ring.visible = false; if (NET.segs) { const q = netNear(CAM.pos.x, CAM.pos.z, 30, {}); if (q.dist < 1e8 && isFinite(q.tx)) { const h = CAM.yaw + CAM.look, a1 = Math.atan2(-q.tx, -q.tz), a2 = a1 + Math.PI; WALK.turnTo = Math.abs(wrap(a1 - h)) < Math.abs(wrap(a2 - h)) ? a1 : a2; } } }   // 11-13 採点：壁で止まったら、通りの向きへ向き直る
    if (performance.now() - (WALK.wallT || 0) > 8000) { WALK.wallT = performance.now(); capNote("建物の中には入れません。通りを歩けます。"); } }
  if (WALK.auto && f) { const mv = Math.hypot(CAM.pos.x - px0, CAM.pos.z - pz0); WALK.stuckT = mv < speed * dt * .25 ? (WALK.stuckT || 0) + dt : 0;   // 10-28 晩：歩きつづけるで壁や道の端に当たって止まったままにならない
    if (WALK.stuckT > .7) { WALK.stuckT = 0; let turned = false; if (NET.segs) { const q = netNear(CAM.pos.x, CAM.pos.z, 30); if (q && isFinite(q.tx)) { const h = CAM.yaw + CAM.look, a1 = Math.atan2(-q.tx, -q.tz), cand = [a1, a1 + Math.PI].sort((u, v) => Math.abs(wrap(u - h - .3)) - Math.abs(wrap(v - h - .3))); for (const c of cand) if (Math.abs(wrap(c - h)) > .35) { CAM.yaw += wrap(c - h); turned = true; break; } } } if (!turned) CAM.yaw += .9; } }
  if (!KURA.blockBell) { }
  if (WALK.moving) { const h = CAM.yaw + CAM.look, rx = Math.cos(h), rz = -Math.sin(h);   // 11-13 採点：建物の脇を歩くとき、壁から 2.5 m ほど離れて歩く（画面の半分が壁で埋まらない）
    let push = 0; for (const d of [1.2, 2.5]) { const R = inBld(CAM.pos.x + rx * d, CAM.pos.z + rz * d, .2), L = inBld(CAM.pos.x - rx * d, CAM.pos.z - rz * d, .2); if (R && !L) push -= 1; else if (L && !R) push += 1; }
    if (push) { const k = Math.min(1, dt * 1.6) * .6 * push, nx = CAM.pos.x + rx * k, nz = CAM.pos.z + rz * k; if (!inBld(nx, nz, WR)) { CAM.pos.x = nx; CAM.pos.z = nz; } } }
  const gy = groundY(CAM.pos.x, CAM.pos.z) + eye + (eye < .5 ? .1 : 0);   // 低い目（ハクセキレイ）は、道の面（地形より約 10 cm 上）から測る CAM.pos.y += (gy - CAM.pos.y) * Math.min(1, dt * 8);
  if (WALK.turnTo != null) { const tgt = WALK.turnTo - CAM.look, dy = wrap(tgt - CAM.yaw); CAM.yaw += dy * Math.min(1, dt * 3); if (Math.abs(dy) < .02) WALK.turnTo = null; }
  if (performance.now() - CAM.lastDrag > 2600 && WALK.moving) CAM.look *= Math.pow(.25, dt);   // 歩きだすと、見回した向きがゆっくり前へ戻る
  camera.position.copy(CAM.pos); if (!RM_SL && eye === EYE) camera.position.y += sightBob(performance.now() / 1000, WALK.moving); camera.quaternion.setFromEuler(new THREE.Euler(CAM.pitch, CAM.yaw + CAM.look, 0, "YXZ"));
  if (!MOBILE) { const h = CAM.yaw + CAM.look, sx = -Math.sin(h), sz = -Math.cos(h); let w = 99; for (let d = 1; d <= 7; d += 1) if (inBld(CAM.pos.x + sx * d, CAM.pos.z + sz * d, .2)) { w = d; break; }   /* 11-26 採点：PC でふり返ると、すぐ前の壁が画面をふさぐ → 壁が近いときは目の位置を後ろへ少し引く（引いた先が建物の中なら引かない） */
    let back = w < 7 ? Math.min(3, 7 - w) : 0; while (back > .3 && inBld(CAM.pos.x - sx * back, CAM.pos.z - sz * back, .3)) back -= .5; back = Math.max(0, back);
    CAM.pull = (CAM.pull || 0) + (back - (CAM.pull || 0)) * .08; if (CAM.pull > .02) { camera.position.x -= sx * CAM.pull; camera.position.z -= sz * CAM.pull; } }
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function safetyNote() { if (WALK.safety) return; if (!AOI.greeted || voiceQ || !$("#caption").hidden) { setTimeout(safetyNote, 1500); return; }   // 2026-10-26 降りた直後は名乗りを先に、案内はそのあと
  WALK.safety = true; capNote("渋谷は人の多い町です。歩くときは画面を見ず、前と周りの人・車・自転車に気をつけて。画面は、立ち止まって見てください。"); }   // 2026-10-25 本人「メインストリートは人が多いので危なく」＝一度だけ
function startFly() {
  hidePanel(); stopVoice(); hideSkyUI(); hideWalkUI();
  const from = QW.mode === "walk" ? CAM.pos.clone() : (() => { const a = stAt(C.starts[Math.max(0, START.sel)]); return new THREE.Vector3(a.x, groundY(a.x, a.z), a.z); })();
  const yaw = QW.mode === "walk" ? CAM.yaw + CAM.look : stYaw(C.starts[Math.max(0, START.sel)]);
  CAM.pos.set(from.x, groundY(from.x, from.z) + 260, from.z); CAM.yaw = yaw; CAM.look = 0; CAM.pitch = -.62;   // 渋谷：高いビルより上から（ビルの壁で画面が埋まらない）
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
  { const seen = (x, z) => { const ex = x - CAM.pos.x, ez = z - CAM.pos.z, L = Math.hypot(ex, ez); for (let m = 1; m < L; m += 1) if (inBld(CAM.pos.x + ex * m / L, CAM.pos.z + ez * m / L, .3)) return false; return true; };   // 11-13 採点：行き先が建物の陰なら、通り沿い（道の中心の線）へ寄せる
    if (!seen(g.x, g.z) && NET.segs) { const q = netNear(g.x, g.z, 30, {}); if (q.dist < 1e8 && !inBld(q.x, q.z, .4) && seen(q.x, q.z)) { g.x = q.x; g.z = q.z; } else { const q2 = netNear(CAM.pos.x, CAM.pos.z, 30, {}); if (q2.dist < 1e8 && isFinite(q2.tx)) { const s0 = Math.sign((g.x - CAM.pos.x) * q2.tx + (g.z - CAM.pos.z) * q2.tz) || 1, dd = Math.min(MAXGO, 12); g.x = q2.x + q2.tx * s0 * dd; g.z = q2.z + q2.tz * s0 * dd; } } } }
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
  if (L) { QA?.touch(L); { const k = QAK(L); if (k) { toast(k === "x.soil" ? QAN(k) + "：足もとの下（根と菌糸の模式）" : k === "sound" && QW.sunTimes ? (r => `${QAN(k)} ── この場所のきょうの日の出 ${r.rise}・日の入り ${r.set}（計算）`)(QW.sunTimes(35.659, 139.700)) : QAN(k));   /* 10-30：リズム＝その場所の周期（日の出・日の入り）を sound の中に */ if (k === "x.soil") QA?.soilOpen(CAM.pos.x, CAM.pos.z); } } const again = LASTM.L === L && performance.now() - LASTM.t < 25000 && !(NARR.L === L && NARR.sp) && L.kind !== "touch" && L.kind !== "sound";   // 10-29 設計：印を 1 回＝碧が語る、もう 1 回＝そちらへ歩く
    LASTM.L = L; LASTM.t = performance.now(); if (again) { L.glyph.getWorldPosition(_v); walkToward(_v); return; } openObj(L); return; }
  const g = goalAt(x, y); if (g) { WALK.goal = g; showGoal(g); }
}
function showGoal(p) { if (!WALK.ring) { WALK.ring = new THREE.Mesh(new THREE.RingGeometry(.28, .36, 40), new THREE.MeshBasicMaterial({ color: "#7fe3f7", transparent: true, opacity: .85, depthWrite: false })); WALK.ring.rotation.x = -Math.PI / 2; world.add(WALK.ring); } WALK.ring.material.opacity = .85; WALK.ring.position.set(p.x, groundY(p.x, p.z) + .06, p.z); WALK.ring.visible = false; /* 2026-12-09 本人：歩くときの光の輪は出さない */ }

/* ---------- かさねっこ（小さな環境エージェント）：層の地点のそばに、その層の色の子がいる（2026-10-23 本人「かさねっこを、川越と氷川にたくさん入れてください」）
   触れると、点の吹き出しで応え、碧がその地点の典拠つきの記録を訳して読む（いまの札と声の仕組み）。蔵や町家の角から覗く・層の地点へ案内する（一度したら、しばらく来ない）。
   歩くのは通りの上だけ（店蔵・町家・時の鐘の中には入らない）。遠くは描かず、起動のあと（降りてから）読む。部品＝web/kit/envAgents/kasane.js */
// 2026-11-07 本人指定の小型の碧を撤去：旧かさねっこの人形群も生成しない。地点・本文・主役の碧は保持。
const SHOW_KASANE_FIGURES = false;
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
  if (!SHOW_KASANE_FIGURES) return;
  if (KASA.p) return KASA.p;
  return KASA.p = (async () => {
    const M = await import("../kit/envAgents/kasane.js?v=b1qv");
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
    const daichi = LAYER.objs.find(L => L.o.id === "n_tani"), endD = G.lineD[G.lineD.length - 1]; let g = 0;
    for (let d = 15; d < endD - 6 && daichi; d += 64) {
      if (herd.agents.some(a => a.d != null && Math.abs(a.d - d) < 36)) continue;
      const c = atD(d), side = (g % 2 ? 1 : -1) * 1.5, p = near(c.x + c.tz * side, c.z - c.tx * side, 4); if (!p) continue; g++;
      const mem = [{ layer: "nature", data: daichi }, { layer: "nature", data: daichi }, { layer: "sight", data: { sightPick: true } }];
      const G2 = herd.addGroup(mem, { x: p[0], z: p[1], radius: 2.6, role: g % 3 === 0 ? "watch" : "" }); for (const a of G2.members) a.d = d;
    }
    // 2026-10-25 裏路地・並行する道にも（本人「裏路地に入っても体験が続くように」）：道筋 A から 30 m より離れた歩ける道に、およそ 90 m に一つの群れ（近くの地点の層の子と、生きものへ誘う子）。多くしすぎない（22 群れまで）
    if (NET.segs) { const S = NET.segs, pts = []; for (let s = 0; s < S.length; s += 5) { const L = Math.hypot(S[s + 2] - S[s], S[s + 3] - S[s + 1]); for (let t = 0; t < L; t += 30) { const x = S[s] + (S[s + 2] - S[s]) * t / L, z = S[s + 1] + (S[s + 3] - S[s + 1]) * t / L; if (x > -590 && x < 660 && z > -540 && z < 500 && nearestOnLine(x, z, 31).dist > 30) pts.push([x, z]); } }
      let ng = 0; for (const [x, z] of pts) { if (ng >= 22) break; if (herd.agents.some(a => Math.hypot(a.anchor.x - x, a.anchor.y - z) < 90)) continue; const p = near(x, z, 3); if (!p) continue;
        let O = null, od = 160; for (const L of LAYER.objs) { const d = Math.hypot(L.o.x - p[0], L.o.z - p[1]); if (d < od && L.kind === "rec") { od = d; O = L; } }
        const mem = [O ? { layer: top5(O.layer), data: O, target: { x: O.o.x, z: O.o.z } } : { layer: "nature", data: daichi }, { layer: "nature", data: daichi }, { layer: "sight", data: { sightPick: true } }];
        const G3 = herd.addGroup(mem, { x: p[0], z: p[1], radius: 2.2, role: ng % 2 ? "watch" : "" }); ng++; } }
    KASA.n = herd.agents.length; QW.KASA = KASA; herd.setLayers(LAYER.worn);
    await herd.load();
  })().catch(e => console.warn("かさねっこ：", e?.message ?? e));
}
function touchKasane(a) {
  KASA.cur = a; KASA.herd.touch(a, () => { if (KASA.cur !== a || QW.mode !== "walk") return; if (a.data?.sightPick) { KASA.herd.release(a); KASA.cur = null; openSightChooser(); return; } openObj(a.data); inviteLayer(a); KASA.cur = a; a.state = "focus"; a.focusTo = new THREE.Vector2(camera.position.x, camera.position.z);
    if (AOI.m) { const p = a.center(new THREE.Vector3()); AOI.focus = p; AOI.m.lookAt(p); setTimeout(() => { if (AOI.focus === p) { AOI.focus = null; AOI.m?.lookAt(camera.position.clone()); } }, 1600); } });
}

/* ---------- 自分の層（環世界 2.0：訪れる人が自分の意思で層を置く・端末の中だけ・手渡し）。部品＝web/kit/mylayer.js（_共通3D/kit/mylayer.js の写し） ---------- */
const MY = QW.MY = { L: null };
function loadMyLayer() { if (MY.L || MY.p) return MY.p; return MY.p = import("../kit/mylayer.js?v=2qv").then(async M => { MY.L = new M.MyLayers({ THREE, scene: world, camera, place: "shibuya", groundAt: (x, z) => groundY(x, z), here: () => { const y = CAM.yaw + CAM.look; return { x: CAM.pos.x - Math.sin(y) * 3.4, z: CAM.pos.z - Math.cos(y) * 3.4 }; }   /* 目の前 3.4 m に置く */, colors: COLOR5, toast }); await MY.L.load(); return MY.L; }).catch(e => { console.warn("自分の層：", e?.message ?? e); MY.p = null; }); }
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
  const it = L.o, g = GL.sound;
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
  const PLACE = { n_aburazemi: "代々木公園", n_konoha: "代々木公園" };
  const far = spots.map(s => ({ s, n: nearestOnLine(s.x, s.z) })).filter(o => o.n.dist > 90 && !(NET.segs && netNear(o.s.x, o.s.z, 60).dist < 45)), CL = [];   // 2026-10-25 裏路地・喜多院への道を歩けるようにした＝歩いて近づける音には札を出さない
  for (const o of far) { const nm = PLACE[o.s.id] || o.s.title; let c = CL.find(c => c.nm === nm && Math.hypot(c.x - o.s.x, c.z - o.s.z) < 150); if (!c) CL.push(c = { nm, x: 0, z: 0, list: [] }); c.list.push(o.s); c.x = c.list.reduce((a, s) => a + s.x, 0) / c.list.length; c.z = c.list.reduce((a, s) => a + s.z, 0) / c.list.length; }
  const DIR = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
  CL.forEach((c, i) => { const n = nearestOnLine(c.x, c.z), a = atD(n.d), dx = c.x - a.x, dz = c.z - a.z, L = Math.hypot(dx, dz), m = Math.round(L / 50) * 50;
    const dir = DIR[Math.round(((Math.atan2(dx, -dz) * 180 / Math.PI) + 360) % 360 / 45) % 8], px = a.x + dx / L * 5, pz = a.z + dz / L * 5;
    C.sound.push({ id: "x_far" + (i + 1), kind: "far", cl: c, title: `${c.nm}の音へ（${dir}へ約 ${m} m）`, x: px, z: pz, ll: ll(px, pz), dir, m, label: "道しるべ（遠くの音の場所）", how: "", lines: [], src: [] }); });
}
function surfAt(x, z) { const n = nearestOnLine(x, z, 15).dist; if (n < 3.2) return "asphalt"; if (n > 14 && NET.segs) { const q = netNear(x, z, 20); return q.hw > 4 && q.dist > q.hw - 2.3 ? "tile" : "asphalt"; } return "tile"; }   // 道の中ほどは車道のアスファルト、端は歩道の平板（模式）
function inKura(x, z) { for (const k of [...G.kura, ...(G.machi || [])]) { if (Math.abs(k.x - x) > 14 || Math.abs(k.z - z) > 14) continue; const c = Math.cos(k.yaw), s = Math.sin(k.yaw), dx = x - k.x, dz = z - k.z; if (Math.abs(dx * c - dz * s) < k.w / 2 && Math.abs(dx * s + dz * c) < k.dp / 2) return true; } return false; }
const WALLD = { t: 0, v: null };
function wallDist(x, z) {   // いちばん近い壁まで（1 m きざみ・7 m まで）
  for (let r = 1; r <= 7; r++) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (inBld(px, pz, 0) || inKura(px, pz)) return r; }
  return null;
}
const SW = makeSoundWalk({ ctx: () => BELL?.ac || null, out: () => BELL.out, on: () => soundOn && LAYER.worn.includes("sound") && (QW.mode === "walk" || QW.mode === "sight"), duck: () => voiceQ ? .5 : 1,
  tag: (id, label, zn) => showTag(zn ? zn.label : `③ 再現音（${label}。その場で組み立てた音）`, 4) });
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
const WAVE = { rings: [], on: false, t0: 0,
  start() { this.stop(); this.on = true; this.t0 = performance.now() / 1000; },
  stop() { this.on = false; for (const r of this.rings) world.remove(r); this.rings.length = 0; },
  step() { if (!this.on || !KURA.tower) return; const t = performance.now() / 1000 - this.t0;
    for (const k of [0, 7, 14]) { const age = t - k; let r = this.rings[k / 7]; if (age < 0) continue;
      if (!r) { r = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 128), new THREE.MeshBasicMaterial({ color: "#8fb6dc", transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); r.rotation.x = -Math.PI / 2; r.position.set(KURA.tower.position.x, KURA.bellY - 2, KURA.tower.position.z); world.add(r); this.rings[k / 7] = r; }
      const R = age * 340 * .25 + 1; r.scale.setScalar(R); r.material.opacity = Math.max(0, .7 * (1 - age / 8)); }
    if (t > 24) this.stop(); } };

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
  if (!C) return;   // 起動直後（中身を読む前）のこまでは何もしない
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
function syncAutoBtn() { const b = $("#autoBtn"); b.setAttribute("aria-pressed", String(WALK.auto)); b.querySelector("span").textContent = WALK.auto ? "■ 止まる" : "▶ 歩きつづける"; }   // 11-13 採点：いまの状態が記号で分かる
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
  name: "渋谷の町の道",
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
QW.open = id => { const L = LAYER.objs.find(l => l.o.id === id); if (L) openObj(L); return !!L; };
QW.sight = id => { const sp = C.sight.find(s => s.id === id); if (sp) enterSight(sp); };
QW.LAYER = LAYER; QW.QAK = QAK; QW.QAC = QAC; QW.groundAt = (x, z) => aoiFootY(x, z);
QW.sndBand = (lo = 20, hi = 20000) => { if (!BELL && lo === 20 && hi === 20000) return; const b = bell(), ac = b.ac; if (!b.hp) { b.hp = ac.createBiquadFilter(); b.hp.type = "highpass"; b.hp.frequency.value = 20; b.lp = ac.createBiquadFilter(); b.lp.type = "lowpass"; b.lp.frequency.value = 20000; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; b.out.disconnect(); b.out.connect(b.hp); b.hp.connect(b.lp); b.lp.connect(cp); cp.connect(ac.destination); } const t = ac.currentTime; b.hp.frequency.setTargetAtTime(lo, t, .25); b.lp.frequency.setTargetAtTime(hi, t, .25); };   // 11-04 生き物の目のときの聞こえる帯の模式（kit/ikimono.js）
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
      el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; show = true; TAG.a = Math.min(1, (16 - bd) / 5); } }
  el.style.opacity = show ? TAG.a.toFixed(2) : "0"; el.hidden = !show;
}

/* ---------- まわす ---------- */
const clock = new THREE.Clock(); let fpsAcc = 0, fpsN = 0, prT = 0; const GEO = { t: 0, last: "" };
function frame() { const _f0 = performance.now(); frame0(); if ((QW._fn = (QW._fn || 0) + 1) <= 4) (QW.tm.fr ||= []).push([Math.round(_f0 - T0), Math.round(performance.now() - _f0)]); }
function meijiTalk() {   /* 11-12：昔の川が浮かんだとき、字幕で三行だけ（出典は端に） */
  const L = ["足もとに、明治13〜19年の迅速測図から、川と低い土地の形を重ねました。", "渋谷川は谷の底を流れ、両岸は田や湿地などの低い土地でした。", "いまは稲荷橋から下流が空の下を流れ、上流と河骨川は暗渠になっています。", "河骨川は「春の小川」のモデルとされています。"];   /* 11-22 本人「明治の地図の語りを、続けて読める文に」：短い句の羅列を、つながる 4 文に（中身と出典は同じ） */
  const SR = ["国土地理院「明治期の低湿地データ」", "国土地理院「明治期の低湿地データ」", "東京都建設局「渋谷川・古川流域とは」", "国土交通省「渋谷川・古川かわまちづくり」"];
  const go = () => { if (QW.hold || voiceQ || !$("#panel").hidden || !$("#caption").hidden || performance.now() - (QW._capT || 0) < 1500) { setTimeout(go, 1200); return; } let k0 = 0; const Q = L.map((t, k) => ({ t, src: SR[k], lay: "x.memory" })); let fin = false; speakLines(Q.slice(k0), null, { narr: true, done: () => { fin = true; } }); const me = voiceQ;
    const watch = () => { if (fin) return; if (voiceQ === me) { k0 = me.i; setTimeout(watch, 500); return; } L.splice(0, k0 + (k0 < L.length ? 0 : 0)); SR.splice(0, k0); if (L.length) setTimeout(go, 1500); }; setTimeout(watch, 500); }; go(); }   /* 割りこまれたら、残りの行をあとで続ける */
function frame0() {
  const dt = Math.min(.05, clock.getDelta());
  QW.nigiwai?.update(dt, QW.mode !== "sky");  QW.meiji?.update(dt); if (QW.meiji) RIVU.bk.value = QW.meiji.mesh.material.uniforms.bk.value;
  if (QW.bldLines) QW.bldLines.visible = QW.mode !== "walk";   // 11-02 採点 P1：歩くときは建物の輪郭の線（地面を横切る細い線に見える）を出さない
  if ((QW.mode === "descend" || QW.mode === "walk") && !QW._pre) { QW._pre = 1; setTimeout(preShaders, 300); }   // 降りる動きのあいだに組む（歩きだしてからは組まない）   // 11-02：歩きはじめに影絵を前もって組み立てる（歩く途中の 100〜300 ms の 1 コマをなくす）
  if (QW.ready) (QW.fliers ||= makeFliers(world, camera, { mobile: MOBILE, groundY, onTouch: touchBird, natural: true })).update(dt, QW.mode === "walk");   // 11-03：鳥は操作できるようになってから
  if (!stepTween(dt)) {
    if (QW.mode === "sky") { SKY.az += (SKY.tAz - SKY.az) * Math.min(1, dt * 5); SKY.el += (SKY.tEl - SKY.el) * Math.min(1, dt * 5); SKY.dist += (SKY.tDist - SKY.dist) * Math.min(1, dt * 5); if (!NAV.drag && !RM) SKY.tAz += dt * .02; skyCam(); }
    else if (QW.mode === "walk") { stepWalk(dt); NAV.update(dt); startQA(); QA?.update(dt); }
    else if (QW.mode === "fly") stepFly(dt);
    else if (QW.mode === "sight") stepSight(dt);
  }
  if (START.sp) { if (QW.mode === "sky") { if (!START.sp.group.visible && !TW) START.sp.show(true); MGUIDE?.update(performance.now() / 1000, camera); { const sk = QW.mode === "sky" ? 1 : 0, gd = QW.farGM?.userData.gf.gfDim; if (gd) gd.value += (sk - gd.value) * .08; } const r = $("#lstack").getBoundingClientRect(); START.sp.update(performance.now() / 1000, r.width ? { x: r.right, y: r.bottom } : null); } else if (START.sp.group.visible && QW.mode !== "descend") START.sp.show(false); }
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
  if (!RM) BLDU.t.value += dt;
  DET.k.value = DET.t.value ? Math.max(0, 1 - CYBER.v.value * 3) : 0;
  FUSE.k.value += ((QW.mode === "walk" || QW.mode === "fly" ? 1 : QW.mode === "sight" ? .5 : 0) - FUSE.k.value) * Math.min(1, dt * 2);
  if (BLD.lines) BLD.lines.material.opacity = QW.mode === "sight" ? .1 : .24;
  if (BLD.mat) BLD.mat.uniforms.farCut.value = QW.mode === "walk" || QW.mode === "sight" ? 1 : 0; if (BLD.mat) BLD.mat.uniforms.amul.value += ((QW.mode === "fly" ? .7 : QW.mode === "sight" ? .06 : QW.mode === "walk" ? .55 : QW.mode === "sky" ? .45 : 1) - BLD.mat.uniforms.amul.value) * Math.min(1, dt * 3); DESAT.value += ((QW.mode === "sight" ? .8 : 0) - DESAT.value) * Math.min(1, dt * 3); if (BLD.lines) BLD.lines.material.opacity += ((QW.mode === "sight" ? .2 : .42) - BLD.lines.material.opacity) * Math.min(1, dt * 3);   // 2026-10-23 公開前：鳥の高さから見ると半透明の面が重なって町の外が水面に見えたので、sight では面をほとんど消し線を薄く   // 上から見ると面が重なって濃くなるので、面を薄く（線は残す）
  { const m = QW.mode, camH = camera.position.y - groundY(camera.position.x, camera.position.z), want = m === "sky" || m === "boot" ? MAPV : m === "descend" ? Math.min(1, Math.max(0, (camH - 70) / 220)) : 0; CYBER.v.value += (want - CYBER.v.value) * Math.min(1, dt * 2.2); if (!QW.mveil && START.sp && QW.farGM && QW.farGM.userData.gf.gfHole.value.z > QW.farGM.userData.gf.gfHole.value.x) { const h = QW.farGM.userData.gf.gfHole.value; QW.mveil = makeMapVeil({ THREE, parent: world, rect: [h.x, h.y, h.z, h.w], y0: groundY((h.x + h.z) / 2, (h.y + h.w) / 2), focus: START.sp.pins.filter(p => p.it.kind !== "here").map(p => [p.it.x, p.it.z]), fog: scene.fog, top: 280 }); } if (QW.mveil) { if (!QW.mveilLift && START.sp) { QW.mveil.lift(START.sp.group); QW.mveilLift = 1; } QW.mveil.update(dt, m === "sky" || m === "boot" || (m === "descend" && camH > 160)); }   /* 11-04 本人「四角い枠が見える＝境界を無くして」：地図の縁を楕円の霞で溶かす（kit/mapveil.js） */ CYBER.scan.value = (performance.now() / 1000 * 70) % 2600 - 900;
    const vt = m === "boot" || m === "sky" ? 1 : 0;   /* 11-09 第2周：入口の地図は紺の地（灰色の霞にしない）。降りると空の写真へ溶ける */ VEIL.k = (VEIL.k ?? 1) + (vt - (VEIL.k ?? 1)) * Math.min(1, dt * 1.8); const kc = VEIL.k, bg = kc > .995 ? NAVY : QW.skyBg; if (scene.background !== bg) scene.background = bg; VEIL.visible = bg !== NAVY && kc > .005; if (VEIL.visible) { VEIL.material.uniforms.opacity.value = kc; VEIL.position.copy(camera.position); VEIL.scale.setScalar(camera.far * .9); } scene.fog.color.copy(FOG).lerp((QW.mapNavy ||= new THREE.Color("#0b1a30")), Math.max(CYBER.v.value, VEIL.k ?? 0)); HAZE.visible = CYBER.v.value < .5 && !VEIL.visible; if (HAZE.visible) { HAZE.position.copy(camera.position); HAZE.position.y = Math.min(camera.position.y, 60); HAZE.scale.setScalar(camera.far * .8); } if (QW.near) QW.near.visible = CYBER.v.value < .5; }   // 3D 地図の電脳の地面（氷川と同じ）
  AREAS.update(dt, QW.mode);
  stepLayer(dt); stepSho(dt); stepTalk(); WAVE.step(); stepSoundWalk(dt); MY.L?.update(dt); KASA.herd?.update(dt, { active: QW.mode === "walk", busy: !$("#panel").hidden || !!voiceQ });   // 碧が話しているあいだは、かさねっこの掛け合いを重ねない
  if (KURA.tags) stepTag();
  if (QW.mode === "walk") { stepAoi(dt); EAR.update(dt); } else if (EAR.on && QW.mode !== "descend") EAR.stop();
  if (QW.mode === "sight") stepBody(dt);
  if (SIGHT.post && QW.mode === "sight") { renderer.setRenderTarget(SIGHT.post.rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(SIGHT.post.ps, SIGHT.post.cam); renderBody(); }
  else { const hA = MOBILE && AOI.root?.visible && document.querySelector("#q3Drawer.on"); if (hA) AOI.root.visible = false; renderer.render(scene, camera); if (hA) AOI.root.visible = true; }   /* 12-01 採点：スマホで ≡ を開いているあいだは碧を描かない（パネルの字と重ならない） */
  if (QW.mode === "sky" || QW.mode === "descend" || QW.mode === "walk" || QW.mode === "fly") renderer.toneMappingExposure += ((QW.mode === "sky" ? .55 : 1.12) - renderer.toneMappingExposure) * Math.min(1, dt * 3);   // 3D 地図は暗めに（白すぎないように）
  fpsAcc += dt; fpsN++; prT += dt;
  if (prT > 1.5) { const avg = fpsAcc / fpsN; fpsAcc = 0; fpsN = 0; prT = 0; const lim = MOBILE ? 1 / 32 : 1 / 52;
    if (avg > lim && pr > (MOBILE ? 1.25 : .9)) { pr = Math.max(MOBILE ? 1.25 : .9, pr - .15); renderer.setPixelRatio(pr); resize(); resizePost(); if (QW.mode !== "sight") renderer.render(scene, camera); }
    else if (avg < lim * .62 && pr < PR_MAX) { pr = Math.min(PR_MAX, pr + .1); renderer.setPixelRatio(pr); resize(); resizePost(); if (QW.mode !== "sight") renderer.render(scene, camera); } }
  QW.fps = 1 / dt;
}
addEventListener("resize", resizePost);
addEventListener("resize", () => { for (const k in SHO.live) SHO.live[k]?.sho.setScale(innerHeight * renderer.getPixelRatio() * .9); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { renderer.setAnimationLoop(null); try { audio.pause(); } catch { } } else { clock.getDelta(); renderer.setAnimationLoop(frame); } });

(async () => {
  try {
    await buildBase();
    QW.tm.b = performance.now() - T0; buildObjs(); loadMore(); fillMenu(); buildTray(); buildStarts(); syncTalkBtn(); QW.tm.o = performance.now() - T0;
    $("#starts").addEventListener("scroll", syncStMeter, { passive: true }); addEventListener("resize", syncStMeter);
    setMode("sky"); selectStart(START.sel); START.sp?.select(-1); requestAnimationFrame(syncStMeter); SKY.dist = SKY.tDist = MOBILE ? 2700 : 1550; SKY.c.set(MOBILE ? 110 : 20, 20, -430);   /* 11-03 P2：スマホの縦の画面でも 8 つの出発点の札がすべて入る（前は 5 つ） */   /* 10-28 夜 7：スマホでは始める印を左の層の一覧から右へ */   // 2026-10-26 JR 川越駅〜川越氷川神社までの六つのエリアが一度に見える高さ skyCam(); showSkyUI();
    /* 11-03 本人「起動 2 秒以内」：最初の 1 こまは地面だけ描いて操作できるようにし、ほかの 3D は 1 つずつ形の準備（シェーダー）を済ませてから順に出す */
    const STAGE = []; for (const o of [...world.children, ...scene.children]) { if (o === world || o === camera || o.isLight || o === QW.terrain || o.name === "farGround") continue; const L = []; o.traverse(c => { L.push([c, c.layers.mask]); c.layers.set(31); }); STAGE.push(L); }
    renderer.setAnimationLoop(frame); QW.tm.l = performance.now() - T0;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    document.body.classList.add("ready"); QW.ready = true; QW.tReady = performance.now() - T0; window.MLLoader?.done();   /* 11-05 起動：読み込み画面は ready のその場で閉じる（index.html の 60 ms ごとの見回りを待つと、あとの組み立てに先を越されて 1 秒あまり遅れていた） */ setTimeout(() => import("../kit/startbirds.js?v=3").then(m => m.startBirds({ THREE, scene, camera, renderer })).catch(() => { }), 500);   // 2026-11-03 起動の鳥（sight と同じ考え方）
    setTimeout(() => QW.late?.(), 30);
    setTimeout(() => import("./nigiwai.js?v=1").then(m => { QW.nigiwai = m.buildNigiwai({ world, camera, groundAt: QW.groundAt, inBld, mobile: MOBILE }); }).catch(e => console.warn("nigiwai", e)), 3200);   /* 12-07 深夜 駅前を歩く人（CC0） */
    setTimeout(() => import("./meiji.js?v=20").then(m => { QW.meiji = m.buildMeiji(THREE, { terrain: QW.terrain, world, camera, mode: () => QW.mode, mobile: MOBILE, onFirst: meijiTalk, aoi: () => AOI.root }); }).catch(e => console.warn("meiji", e)), 2200);   /* 11-12 渋谷川の昔の姿（明治の地図の川と低い湿った土地）を足もとに重ねる */
    (async () => { await new Promise(r => setTimeout(r, 60)); for (const L of STAGE) { try { await renderer.compileAsync(L[0][0], camera, scene); } catch { } for (const [c, m] of L) c.layers.mask = m; await new Promise(r => requestAnimationFrame(r)); } QW.tm.staged = performance.now() - T0; })();
    setTimeout(() => { buildBuildings().catch(e => console.warn("bld", e)); buildKura(); }, 60);   // エリアの輪郭（zones.json・1 KB）は buildBuildings の中で一緒に読む
    setTimeout(loadKasane, 3000); setTimeout(loadMyLayer, 3600);
    setTimeout(() => { loadAoi(); fetch("web/app/lip.json?v=" + VER).then(r => r.json()).then(j => { LIP = j; }).catch(() => { }); }, 0);
    const s0 = Q.get("start") ?? (Q.has("map") ? null : String(C.starts.findIndex(s => s.name === "渋谷川・稲荷橋")));   /* 11-10 第4周：最初から目の高さへ（地図は「ほかの場所」で開く・?map=1 で地図から） */ if (s0 != null && C.starts[+s0]) { selectStart(+s0); descendTo(+s0, null, .01); }
  } catch (e) { console.error(e); status("読み込めませんでした。ページを開きなおしてください。"); }
})();
