/* utsutsu.js ── 研究所（胡蝶島の東。2026-12-01 本人「施設は 4 つ」＝計測塔・記録館・点群の広場を一棟に：1 階 工房／2 階 記録館（床下に古い記録の箱・碧の故郷）／屋上 計測台。実際の町への門は港へ移した）（2026-11-30 起）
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
const TOWER = { x: 56, z: -20 }, HALL = { x: 56, z: -20, w: 6, d: 10, h: 4.2 }, PLAZA = { x: 53, z: 13, r: 7 };
const GATES = [
  { id: "omiya", x: 53.5, z: -11.9, url: "/x/09/", label: "実際の町へ　大宮", sub: "氷川参道" },
  { id: "kawagoe", x: 56, z: -11.9, url: "/x/12/", label: "実際の町へ　川越", sub: "蔵の町並み・時の鐘" },
  { id: "shibuya", x: 58.5, z: -11.9, url: "/x/14/", label: "実際の町へ　渋谷", sub: "谷の街" }];
API.gates = [];   /* 12-01：実際の町への出入口は Qualia Port */
API.devices = [
  { id: "tower", x: TOWER.x, z: TOWER.z, n: "屋上の観測台（LiDAR）", d: "LiDAR：レーザーの反射で距離を測り、点の集まり（点群）にする。" },
  { id: "hall", x: HALL.x, z: HALL.z, n: "研究所 2 階 記録室", d: "町の 3D の写しをしまう館。点群・写真測量・3D 都市モデル（PLATEAU など）の考え方を模式にした。" },
  { id: "plaza", x: PLAZA.x, z: PLAZA.z, n: "足もとの点群", d: "測った町を、点と線にして目の高さに浮かべる。" }];

/* 色と材質（2026-11-30 v4：すべて PBR。CC0 の質感＝Poly Haven：metal_plate_02・concrete_floor_worn_001・concrete_pavers／ambientCG：Metal009）
   PC は 1024、スマホは 512 の質感。最初の画のあとで読む（組むのが 0.9 秒後）。近くで繰り返しが見えないよう、同じ質感を別の大きさ・向きで重ねる。 */
const GRAY = new THREE.Color(0xb4b6b2), CY = new THREE.Color(0x8fe8ff), CY2 = new THREE.Color(0x4fc3e8), WARM = new THREE.Color(0xffe2a8);
const TXL = new THREE.TextureLoader(), TXB = new URL("../tex/", import.meta.url).href, TS = MOB ? "" : "_1k";
const TXC = {};
function tex(n, srgb) { const k = n + (srgb ? "#s" : ""); if (TXC[k]) return TXC[k]; const t = TXL.load(TXB + n + TS + ".webp"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MOB ? 2 : 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return TXC[k] = t; }
function wuv(geo, s, ox = 0, oz = 0) { const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i) + ox, y = p.getY(i), z = p.getZ(i) + oz;
    const u = ay >= ax && ay >= az ? [x, z] : ax >= az ? [z, y] : [x, y]; uv[i * 2] = u[0] / s; uv[i * 2 + 1] = u[1] / s; }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return geo; }
/* 繰り返しを崩す：色と粗さを、回した 0.31 倍の大きさでもう一度読んで混ぜ、さらに 0.06 倍のむらを掛ける */
function antiTile(m, k = .38) {
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <map_fragment>", `#ifdef USE_MAP
 vec2 uvB=mat2(.8,-.6,.6,.8)*vMapUv*.31+vec2(.37,.11); vec4 tA=texture2D(map,vMapUv), tB=texture2D(map,uvB); float mott=texture2D(map,vMapUv*.06+.5).g;
 diffuseColor*=mix(tA,tB,${k.toFixed(2)})*vec4(vec3(.86+.28*smoothstep(.2,.8,mott)),1.);
#endif`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
 float rA=texture2D(roughnessMap,vRoughnessMapUv).g, rB=texture2D(roughnessMap,mat2(.8,-.6,.6,.8)*vRoughnessMapUv*.31+vec2(.37,.11)).g; roughnessFactor*=mix(rA,rB,${k.toFixed(2)});
#endif`);
  };
  m.customProgramCacheKey = () => "ut-at" + k; return m;
}
/* r11：コンクリートの風化＝雨だれの縦の筋（上端から下へ薄れる）・地面近くの湿りと汚れ・ところどころの白華。世界の座標で */
function weather(m) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev && prev(sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp_;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWp_=(modelMatrix*vec4(transformed,1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp_;\nfloat wh_(float x){return fract(sin(x*91.7)*43758.5);}")
      .replace("#include <map_fragment>", `#include <map_fragment>
{ float col=floor((vWp_.x+vWp_.z)*7.); float st=wh_(col)*.6+.4*wh_(col+3.1); float y=fract(vWp_.y*.07);
  float streak=smoothstep(.55,.95,st)*(.35+.65*smoothstep(.2,.9,wh_(floor(vWp_.y*1.3)+col)));
  float gnd=1.-smoothstep(.0,.9,vWp_.y-${(SEA + .4).toFixed(2)}-0.); 
  diffuseColor.rgb*=1.-.16*streak-.0*y;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.72,.68),clamp(gnd,0.,1.)*.35);
  float ef=smoothstep(.82,.97,wh_(floor(vWp_.x*3.)+floor(vWp_.z*3.)*7.+floor(vWp_.y*2.)*13.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.9,.88),ef*.12); }`);
  };
  m.customProgramCacheKey = () => "ut-wx"; return m;
}
/* arm＝R:AO・G:粗さ・B:金属。three は aoMap=R・roughnessMap=G・metalnessMap=B を読むので一枚で足りる */
const MYMATS = [];
function pbr(o) {
  const m = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, roughness: o.roughness ?? 1, metalness: o.metalness ?? 0, map: tex(o.map, true), normalMap: tex(o.n), normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1) });
  if (o.arm) { const a = tex(o.arm); m.aoMap = a; m.aoMapIntensity = o.ao ?? 1; m.roughnessMap = a; if (o.armMetal) m.metalnessMap = a; }
  if (o.r) m.roughnessMap = tex(o.r);
  if (m.metalness > .5) m.envMapIntensity = 1.5;
  MYMATS.push(m); return antiTile(m, o.k);
}
// 溶融亜鉛めっきの鋼（塔の格子）：鈍い灰の金属、ところどころ白い亜鉛のむら
const galv = pbr({ map: "ut_galv", n: "ut_galv_n", arm: "ut_galv_arm", armMetal: true, color: 0xf2f4f5, metalness: .85, roughness: 1, ns: .6 });
// ヘアラインの金属（門・館の方立て・笠木）
const brushed = pbr({ map: "ut_brushed", n: "ut_brushed_n", r: "ut_brushed_r", color: 0xf2f4f6, metalness: 1, roughness: .75, ns: .5, k: .2 });
const brushedD = pbr({ map: "ut_brushed", n: "ut_brushed_n", r: "ut_brushed_r", color: 0x8c9196, metalness: 1, roughness: .9, ns: .5, k: .2 });
/* 2026-11-30 使い込んだ金属：角のすり減り（地の金属が明るく出る）・汚れのたまり（下向きの面と下の方）・細い引っかき傷・
   亜鉛めっきは白い錆（白さび）と、ボルトのまわりなどにごく小さな赤さび。ステンレス・アルミ（ヘアライン）は赤さびなし、くすみだけ。世界の座標で */
function wear(m, rust) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev && prev(sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWr_;").replace("#include <project_vertex>", `#include <project_vertex>
{ vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
#endif
 vWr_=(modelMatrix*wq).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vWr_;
float wq_(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.71)))*43758.55);}
float wn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(wq_(i),wq_(i+vec3(1,0,0)),f.x),mix(wq_(i+vec3(0,1,0)),wq_(i+vec3(1,1,0)),f.x),f.y),mix(mix(wq_(i+vec3(0,0,1)),wq_(i+vec3(1,0,1)),f.x),mix(wq_(i+vec3(0,1,1)),wq_(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace("#include <lights_physical_fragment>", `{ vec3 p=vWr_, wn=normalize((vec4(normal,0.)*viewMatrix).xyz);
  float n1=wn_(p*3.1), n2=wn_(p*.55+4.), n3=wn_(p*11.);
  float edge=clamp(length(fwidth(normal))*6.,0.,1.)*(.5+.5*n3);
  float grime=clamp(smoothstep(.45,.85,n2)*.55+max(0.,-wn.y)*.45+smoothstep(.55,.9,n1)*.25*(1.-abs(wn.y)),0.,1.);
  float sc=smoothstep(.985,1.,abs(sin(dot(p,vec3(31.,7.,23.))+n1*5.)))*smoothstep(.4,.7,n2)+smoothstep(.988,1.,abs(sin(dot(p,vec3(-9.,27.,17.))+n2*4.)))*.6;
  diffuseColor.rgb*=1.-.55*grime;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.86,.84),clamp(edge+sc*.6,0.,1.)*.55);
  ${rust ? `float wr=smoothstep(.62,.85,n1*.6+n3*.4)*smoothstep(.35,.7,n2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.78,.74),wr*.45);
  float rr=smoothstep(.72,.9,n3*.55+n1*.45)*smoothstep(.55,.8,n2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.22,.1),rr*.8); metalnessFactor*=1.-rr*.85-wr*.4; roughnessFactor=mix(roughnessFactor,1.,max(rr,wr*.6));` : `roughnessFactor=mix(roughnessFactor,.95,grime*.4);`}
  roughnessFactor=clamp(roughnessFactor+grime*.25-(edge+sc)*.25,.05,1.); metalnessFactor*=1.-grime*.35; }
#include <lights_physical_fragment>`);
  };
  const k0 = m.customProgramCacheKey(); m.customProgramCacheKey = () => k0 + "-wear" + (rust ? 1 : 0); return m;
}
wear(galv, true); wear(brushed, false); wear(brushedD, false);
const metal = brushed, metalD = brushedD;
// コンクリート（基礎・基壇・段）
const concrete = weather(pbr({ map: "ut_concrete", n: "ut_concrete_n", arm: "ut_concrete_arm", color: 0xb4b0a8, roughness: 1, ns: 1.1 }));
// ガラス：環境を映す。斜めほど映り込みが強い（フレネルの近似）
const glass = new THREE.MeshStandardMaterial({ color: 0x9fb8bf, metalness: 0, roughness: .02, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.6 });
glass.onBeforeCompile = sh => {
  sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
{ float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),4.); gl_FragColor.a=clamp(gl_FragColor.a+fr*.62,0.,.78); }`); };
// センサーの筐体：黒い樹脂（粗さは亜鉛めっきの arm を借りて少しむらに）と、暗い色ガラスの窓
const sensorHead = new THREE.MeshStandardMaterial({ color: 0x15181b, metalness: 0, roughness: .45, normalMap: tex("ut_galv_n"), normalScale: new THREE.Vector2(.15, .15) });
const sensorWin = new THREE.MeshStandardMaterial({ color: 0x0c1418, metalness: 0, roughness: .05, envMapIntensity: 1.4 });
const glow = (c, o = .85) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
MYMATS.push(glass, sensorHead, sensorWin);
/* 映り込み：ほかの担当が S.environment（HDRI）を置けばそれを使う。なければ、空と地面の淡い勾配から小さな環境を作って自分の材質にだけ当てる */
let ownEnv = null;
function envFallback() {
  if (S.environment) { for (const m of MYMATS) if (m.envMap === ownEnv) { m.envMap = null; m.needsUpdate = true; } return; }
  if (ownEnv || !Q.R) return;
  try {
    // 64×32 の正距円筒の勾配（空・地平の明るみ・地面）を PMREM にする
    const W = 64, H = 32, d = new Float32Array(W * H * 4), sky = new THREE.Color(0xc8dbe6), hz = new THREE.Color(0xf4f0e6), gr = new THREE.Color(0x6a6656), t = new THREE.Color();
    for (let j = 0; j < H; j++) { const y = 1 - (j + .5) / H * 2; t.copy(y > 0 ? hz.clone().lerp(sky, Math.pow(y, .5)) : hz.clone().lerp(gr, Math.min(1, -y * 3))).convertSRGBToLinear();
      for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, sunb = y > .3 ? Math.max(0, Math.cos((i / W) * TAU + 2.4)) * .25 : 0; d[k] = t.r + sunb; d[k + 1] = t.g + sunb; d[k + 2] = t.b + sunb * .8; d[k + 3] = 1; } }
    const eq = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); eq.mapping = THREE.EquirectangularReflectionMapping; eq.flipY = false; eq.needsUpdate = true;
    const pm = new THREE.PMREMGenerator(Q.R); ownEnv = pm.fromEquirectangular(eq).texture; pm.dispose(); eq.dispose();
    for (const m of MYMATS) { m.envMap = ownEnv; m.needsUpdate = true; }
  } catch (e) { ownEnv = null; }
}

/* 点の材質：生まれた時刻 aT から消えていく（LiDAR の残り点）／消えない点（写し・広場） */
const PU = { uRec: { value: 0 }, uNow: { value: 0 }, uSize: { value: MOB ? 44 : 34 }, uLife: { value: 9 } };
function ptsMat(fade) {
  return new THREE.ShaderMaterial({
    uniforms: PU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 color; attribute float aT; uniform float uNow,uSize,uLife,uRec; varying vec3 vC; varying float vA;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
 float age=${fade ? "uNow-aT" : "0."}; vA=${fade ? "clamp(1.-age/uLife,0.,1.)*step(0.,aT)" : "aT"}; vC=color*uRec;
 gl_PointSize=clamp(uSize*.06/(-mv.z)*30.,1.,7.)*(${fade ? ".6+.4*vA" : "1."}); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d=gl_PointCoord-.5; float r=dot(d,d); if(r>.25)discard; gl_FragColor=vec4(vC,vA*(1.-r*3.)); }`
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

/* 記録の見え方（点群・レーザー・写し・物差し）は「記録」の道具を使っている間だけ出す（2026-11-30 本人「点群は道具を使って表示できる仕様にして」） */
const RECL = [], RECO = []; let recOn = false, rec = 0;
const recLine = o => { o.userData.base = o.material.opacity; o.visible = false; RECL.push(o); return o; };
const recObj = o => { o.visible = false; RECO.push(o); return o; };
API.setRecord = on => { recOn = !!on; };
API.recordOn = () => recOn;
addEventListener("qw-tool", e => { recOn = !!(e.detail && e.detail.id === "record"); });
const root = new THREE.Group(); root.name = "utsutsu"; S.add(root); API.root = root;
const gy = (x, z) => HN(x, z);

/* ---------- 1. 計測塔 */
let head = null, fan = null, lid = null, lidN = 0, lidI = 0, lidPos, lidT, lidCol;
const TH = 3.4;   // 屋上の計測台の高さ（模式）
function buildTower() {
  let y0 = gy(TOWER.x, TOWER.z), ymin = y0; y0 = ymin = (HALL.y || y0) + HALL.h + .28 + UP + .2; TOWER.y = y0;   /* 屋上に載せる */
  const g = new THREE.Group(); g.position.set(TOWER.x, y0, TOWER.z); root.add(g);
  const bh = y0 - ymin + .8, base = new THREE.Mesh(wuv(new THREE.CylinderGeometry(1.5, 1.7, bh, 24), 1.6), concrete); base.position.y = .15 - bh / 2; base.receiveShadow = base.castShadow = true; g.add(base);
  // 三本脚の格子の塔（細い管を一つのインスタンスに）
  const legs = [], tube = new THREE.CylinderGeometry(.045, .045, 1, 6);
  const P = (a, h) => { const r = .9 - h / TH * .55; return new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r); };
  const seg = (a, b) => legs.push([a, b]);
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3, b = a + TAU / 3; for (let s = 0; s < 6; s++) { const h0 = .15 + s * (TH - .6) / 6, h1 = .15 + (s + 1) * (TH - .6) / 6; seg(P(a, h0), P(a, h1)); seg(P(a, h0), P(b, h1)); seg(P(a, h1), P(b, h1)); } }
  const im = new THREE.InstancedMesh(tube, galv, legs.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  legs.forEach(([a, b], i) => { const d = b.clone().sub(a), L = d.length(), main = Math.abs(d.y) / L > .97, k = main ? 1.7 : .72; q.setFromUnitVectors(up, d.normalize()); m.compose(a.clone().add(b).multiplyScalar(.5), q, new THREE.Vector3(k, L, k)); im.setMatrixAt(i, m); });
  im.castShadow = true; g.add(im);
  /* r11：節点の当て板（ガセット）とボルト・脚の継手の帯・梯子・ケーブル・足もとのアンカー（実物の通信・計測の格子塔の部材） */
  { const nodes = []; for (let k = 0; k < 3; k++) { const a = k * TAU / 3; for (let s = 0; s <= 6; s++) nodes.push([a, .15 + s * (TH - .6) / 6, s]); }
    const plate = new THREE.InstancedMesh(new THREE.BoxGeometry(.24, .26, .012), galv, nodes.length), bolt = new THREE.InstancedMesh(new THREE.CylinderGeometry(.016, .016, .05, 6), galv, nodes.length * 6),
      band = new THREE.InstancedMesh(new THREE.CylinderGeometry(.11, .11, .1, 10), galv, nodes.length), o = new THREE.Object3D(); let bi = 0;
    nodes.forEach(([a, h, s], i) => { const p = P(a, h), out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      o.position.copy(p).addScaledVector(out, .085); o.lookAt(p.clone().addScaledVector(out, 2)); o.updateMatrix(); plate.setMatrixAt(i, o.matrix);
      o.position.copy(p); o.rotation.set(0, 0, 0); o.updateMatrix(); band.setMatrixAt(i, o.matrix);
      const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
      for (const [u, v] of [[-.07, -.08], [.07, -.08], [-.07, 0], [.07, 0], [-.07, .08], [.07, .08]]) { const bp = p.clone().addScaledVector(out, .095).addScaledVector(side, u); bp.y += v; o.position.copy(bp); o.quaternion.setFromUnitVectors(up, out); o.updateMatrix(); bolt.setMatrixAt(bi++, o.matrix); } });
    plate.castShadow = true; g.add(plate, bolt, band);
    // 梯子（一本の脚にそう）：二本の縦材と 0.3m ごとの横桟
    const la = 0, lo = new THREE.Vector3(Math.cos(la), 0, Math.sin(la)), ls = new THREE.Vector3(-Math.sin(la), 0, Math.cos(la)), rungs = Math.floor((TH - .8) / .3);
    const rg = new THREE.InstancedMesh(new THREE.CylinderGeometry(.011, .011, .36, 5), galv, rungs), rl = new THREE.InstancedMesh(new THREE.CylinderGeometry(.016, .016, 1, 5), galv, 2);
    for (let r = 0; r < rungs; r++) { const h = .5 + r * .3, p = P(la, h).addScaledVector(lo, .22); o.position.copy(p); o.quaternion.setFromUnitVectors(up, ls); o.updateMatrix(); rg.setMatrixAt(r, o.matrix); }
    [-1, 1].forEach((sg, i) => { const a = P(la, .4).addScaledVector(lo, .22).addScaledVector(ls, sg * .18), b = P(la, TH - .45).addScaledVector(lo, .22).addScaledVector(ls, sg * .18), d = b.clone().sub(a);
      o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); o.scale.set(1, d.length(), 1); o.updateMatrix(); rl.setMatrixAt(i, o.matrix); o.scale.set(1, 1, 1); });
    g.add(rg, rl);
    // ケーブル（黒い被覆。別の脚にそって頭まで）
    const ca = TAU / 3, c0 = P(ca, .2).addScaledVector(new THREE.Vector3(-Math.sin(ca), 0, Math.cos(ca)), .08), c1 = P(ca, TH - .3).addScaledVector(new THREE.Vector3(-Math.sin(ca), 0, Math.cos(ca)), .08);
    const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([c0, c0.clone().lerp(c1, .5), c1, new THREE.Vector3(0, TH + .1, 0)]), 24, .02, 5), sensorHead); g.add(cab);
    // 足もとのベースプレートとアンカーボルト
    const bp = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .03, .42), galv, 3), ab = new THREE.InstancedMesh(new THREE.CylinderGeometry(.022, .022, .12, 6), galv, 12); let ai = 0;
    for (let k = 0; k < 3; k++) { const p = P(k * TAU / 3, .17); o.position.copy(p); o.quaternion.identity(); o.rotation.y = -k * TAU / 3; o.updateMatrix(); bp.setMatrixAt(k, o.matrix);
      for (const [u, v] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) { o.position.set(p.x + u, p.y + .05, p.z + v); o.rotation.set(0, 0, 0); o.updateMatrix(); ab.setMatrixAt(ai++, o.matrix); } }
    bp.receiveShadow = true; g.add(bp, ab); }
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .08, 20), galv); deck.position.y = TH - .4; g.add(deck);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(.75, .02, 4, 32), galv); rail.rotation.x = Math.PI / 2; rail.position.y = TH - .05; g.add(rail);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .5, 12), galv); neck.position.y = TH - .1; g.add(neck);
  // 回る頭（実物の回転式 LiDAR のような円筒。暗い色ガラスの窓の帯）
  head = new THREE.Group(); head.position.y = TH + .35; g.add(head);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .42, 28), sensorHead); head.add(hb);
  const win = new THREE.Mesh(new THREE.CylinderGeometry(.285, .285, .12, 28, 1, true, 0, TAU), sensorWin); head.add(win);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .05, 28), metal); cap.position.y = .23; head.add(cap);
  // レーザーの扇：16 本の細い線（縦に並んだ受光の列＝模式）
  const CH = 16, fp = [];
  for (let c = 0; c < CH; c++) { const el = -(3 + c * 2.1) * Math.PI / 180, L = 40; fp.push(0, 0, 0, Math.sin(.55) * Math.cos(el) * L, Math.sin(el) * L, Math.cos(.55) * Math.cos(el) * L); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3));
  const fc = []; for (let c = 0; c < CH; c++) fc.push(.55, .95, 1, 0, 0, 0); fg.setAttribute("color", new THREE.Float32BufferAttribute(fc, 3));
  fan = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  recLine(fan); head.add(fan);
  // 残る点（輪のバッファ）
  lidN = MOB ? 3000 : 7000; lidPos = new Float32Array(lidN * 3); lidT = new Float32Array(lidN).fill(-1e4); lidCol = new Float32Array(lidN * 3);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lidPos, 3)); lg.setAttribute("aT", new THREE.BufferAttribute(lidT, 1)); lg.setAttribute("color", new THREE.BufferAttribute(lidCol, 3));
  lg.boundingSphere = new THREE.Sphere(new THREE.Vector3(TOWER.x, y0, TOWER.z), 60);
  lid = recObj(new THREE.Points(lg, ptsMat(true))); lid.frustumCulled = false; root.add(lid);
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
  const prev = az; az = (az + dt * spin) % TAU; head.rotation.y = az; if (!gridReady || RM || rec < .01) return;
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
  /* 2026-11-30 継ぎ目とボルト・ケーブル：屋根の板の継ぎ目（はぜ）・方立ての足もとの留め金とボルト・笠木の継ぎ目・塔から館へ地面を這う電線の保護管 */
  { const sm = [], bo = [], o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
    for (let x = -HALL.w / 2 - .8 + .6; x < HALL.w / 2 + .8; x += .6) sm.push([HALL.x + x, y0 + HALL.h + .3, HALL.z + .6, .03, .035, HALL.d + 2]);           // 屋根のはぜ（0.6 m ごと）
    for (const zz of [-HALL.d / 2, HALL.d / 2]) for (let x = -HALL.w / 2; x <= HALL.w / 2 + .01; x += HALL.w / 4) { sm.push([HALL.x + x, y0 + .1, HALL.z + zz, .16, .14, .16]);   // 方立ての足の留め金
      for (const [u, v] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) bo.push([HALL.x + x + u, y0 + .18, HALL.z + zz + v, up]); }
    for (const sd of [-1, 1]) for (let z = -HALL.d / 2; z <= HALL.d / 2 + .01; z += HALL.d / 8) { sm.push([HALL.x + sd * HALL.w / 2, y0 + .1, HALL.z + z, .16, .14, .16]);
      for (const [u, v] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) bo.push([HALL.x + sd * HALL.w / 2 + u, y0 + .18, HALL.z + z + v, up]); }
    for (const zz of [-HALL.d / 2, HALL.d / 2]) for (let x = -HALL.w / 2 + 1.5; x < HALL.w / 2; x += 1.5) sm.push([HALL.x + x, y0 + 1.4, HALL.z + zz, .012, .075, .1]);   // 無目の継ぎ目
    for (const sd of [-1, 1]) for (let z = -HALL.d / 2 + 1.25; z < HALL.d / 2; z += 1.25) sm.push([HALL.x + sd * HALL.w / 2, y0 + 1.4, HALL.z + z, .1, .075, .012]);
    const ims = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), brushedD, sm.length); sm.forEach(([x, y, z, a, b, c], i) => { o.position.set(x, y, z); o.quaternion.identity(); o.scale.set(a, b, c); o.updateMatrix(); ims.setMatrixAt(i, o.matrix); }); ims.castShadow = !MOB; g.add(ims);
    const ib = new THREE.InstancedMesh(new THREE.CylinderGeometry(.014, .014, .03, 6), galv, bo.length); bo.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.quaternion.identity(); o.scale.set(1, 1, 1); o.updateMatrix(); ib.setMatrixAt(i, o.matrix); }); g.add(ib);
    // 電線の保護管：塔の基礎から館の西の角へ、地面の上 3 cm を這う（門の前は通らない）。途中に留め具
    const pts = [[TOWER.x + 1.6, TOWER.z - .6], [50.5, -8.2], [52.2, -10.6], [52.4, HALL.z + HALL.d / 2 - .4], [HALL.x - HALL.w / 2 - .1, HALL.z + HALL.d / 2 - .6]].map(([x, z]) => new THREE.Vector3(x, gy(x, z) + .035, z));
    const cur = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const sp = cur.getSpacedPoints(60); sp.forEach(v => { v.y = Math.max(v.y, gy(v.x, v.z) + .035); });
    const cv = new THREE.CatmullRomCurve3(sp); g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 90, .028, 6), sensorHead));
    const cl = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .05, .03), galv, 16); for (let i = 0; i < 16; i++) { const t = (i + .5) / 16, pp = cv.getPointAt(t), tg = cv.getTangentAt(t); o.position.copy(pp); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); o.scale.set(1, 1, 1); o.updateMatrix(); cl.setMatrixAt(i, o.matrix); } g.add(cl); }
  // ガラス
  const gl = new THREE.Mesh(new THREE.BoxGeometry(HALL.w, HALL.h, HALL.d), glass); gl.position.set(HALL.x, y0 + HALL.h / 2, HALL.z); gl.renderOrder = 2; g.add(gl);
  // 床（暗い石）と天井の光の帯
  const fl = new THREE.Mesh(wuv(new THREE.BoxGeometry(HALL.w - .1, .06, HALL.d - .1), 2, HALL.x, HALL.z), pbr({ map: "ut_concrete", n: "ut_concrete_n", arm: "ut_concrete_arm", color: 0xa09d98, roughness: .6, ns: .4 })); fl.position.set(HALL.x, y0, HALL.z); fl.receiveShadow = true; g.add(fl);
  /* r11：小さな記録の館らしく＝白い天井・吊りの線形照明（器具の筐体と乳白の拡散板）・奥の壁と壁面照明・両脇の収蔵棚と箱。光は器具からだけ */
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(HALL.w - .12, .05, HALL.d - .12), new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: .9 })); ceil.position.set(HALL.x, y0 + HALL.h - .06, HALL.z); g.add(ceil);
  const diff = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1de, emissiveIntensity: 2.2, roughness: .6 }), wire = new THREE.MeshStandardMaterial({ color: 0x202224, roughness: .5 });
  for (const sx of [-1.35, 0, 1.35]) { const fx = HALL.x + sx, fy = y0 + HALL.h - .75, L2 = HALL.d - 2.2;
    const hs = new THREE.Mesh(new THREE.BoxGeometry(.1, .07, L2), brushedD); hs.position.set(fx, fy, HALL.z); g.add(hs);
    const df = new THREE.Mesh(new THREE.BoxGeometry(.075, .015, L2 - .06), diff); df.position.set(fx, fy - .04, HALL.z); g.add(df);
    for (const sz of [-.42, .42]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .7, 4), wire); w.position.set(fx, fy + .38, HALL.z + sz * L2); g.add(w); } }
  // 床に落ちる器具の光（器具の真下の明るみ）
  { const cv = document.createElement("canvas"); cv.width = 16; cv.height = 64; const x = cv.getContext("2d"), gr = x.createLinearGradient(0, 0, 16, 0); gr.addColorStop(0, "rgba(255,236,210,0)"); gr.addColorStop(.5, "rgba(255,236,210,1)"); gr.addColorStop(1, "rgba(255,236,210,0)"); x.fillStyle = gr; x.fillRect(0, 0, 16, 64);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const sx of [-1.35, 0, 1.35]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, HALL.d - 1.6), pm); p.rotation.x = -Math.PI / 2; p.position.set(HALL.x + sx, y0 + .04, HALL.z); g.add(p); } }
  // 奥（北）の壁：漆喰の白、上から壁面照明が当たる
  { const wall = new THREE.Mesh(new THREE.BoxGeometry(HALL.w - .2, HALL.h - .1, .12), new THREE.MeshStandardMaterial({ color: 0xe4ded2, roughness: .95 }));
    wall.position.set(HALL.x, y0 + HALL.h / 2, HALL.z - HALL.d / 2 + .2); g.add(wall);
    const ww = new THREE.Mesh(new THREE.PlaneGeometry(HALL.w - .4, HALL.h - .3), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 u;void main(){float a=pow(u.y,1.6)*.5*(.75+.25*cos((u.x-.5)*18.));gl_FragColor=vec4(vec3(1.,.9,.76)*a,1.);}" }));
    ww.position.set(HALL.x, y0 + HALL.h / 2 - .1, HALL.z - HALL.d / 2 + .27); g.add(ww);
    const wl = new THREE.Mesh(new THREE.BoxGeometry(HALL.w - .6, .06, .1), brushedD); wl.position.set(HALL.x, y0 + HALL.h - .25, HALL.z - HALL.d / 2 + .35); g.add(wl);
    const wd = new THREE.Mesh(new THREE.BoxGeometry(HALL.w - .64, .012, .06), diff); wd.position.set(HALL.x, y0 + HALL.h - .285, HALL.z - HALL.d / 2 + .35); g.add(wd); }
  // 両脇の収蔵棚（金属の枠・棚板）と、記録の箱
  { const sh = [], bx = [], o = new THREE.Object3D(), BC = [0xd9d2c3, 0xc9c0ad, 0xe6e1d6, 0xb8ae99], cc = new THREE.Color();
    for (const sd of [-1, 1]) { const x = HALL.x + sd * (HALL.w / 2 - .38);
      for (let z = HALL.z - HALL.d / 2 + 1.2; z < HALL.z + HALL.d / 2 - .8; z += 1.1) {
        for (const yy of [.12, .7, 1.28, 1.86, 2.44]) { sh.push([x, y0 + yy, z, .42, .025, 1.02]);
          if (yy < 2.4) { let zz = z - .46; while (zz < z + .44) { const w = .12 + Math.random() * .1; if (Math.random() < .86) bx.push([x + (Math.random() - .5) * .04, y0 + yy + .2, zz + w / 2, .34, .36 + Math.random() * .06, w - .01]); zz += w; } } }
        for (const zz of [-.5, .5]) for (const xx of [-.2, .2]) sh.push([x + xx, y0 + 1.3, z + zz, .025, 2.6, .025]); } }
    const im1 = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), brushedD, sh.length), im2 = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .85 }), bx.length);
    sh.forEach(([x, y, z, a, b, c], i) => { o.position.set(x, y, z); o.scale.set(a, b, c); o.updateMatrix(); im1.setMatrixAt(i, o.matrix); });
    bx.forEach(([x, y, z, a, b, c], i) => { o.position.set(x, y, z); o.scale.set(a, b, c); o.updateMatrix(); im2.setMatrixAt(i, o.matrix); im2.setColorAt(i, cc.set(BC[i % 4])); });
    g.add(im1, im2); }
  // 三つの台（写しを置く）
  const COP = [{ id: "omiya", z: HALL.z + 3.3 }, { id: "kawagoe", z: HALL.z }, { id: "shibuya", z: HALL.z - 3.3 }];
  const plinth = new THREE.InstancedMesh(wuv(new THREE.BoxGeometry(2.6, .9, 2.4), 1.2), brushedD, 3);
  COP.forEach((c, i) => { m.compose(V(HALL.x, y0 + .45, c.z), q, V(1, 1, 1)); plinth.setMatrixAt(i, m); }); plinth.castShadow = true; g.add(plinth);
  // 写し：線（輪郭）と点（面の点群）。台の上 0.95 から
  const L = [], P = [], C = [], top = y0 + .95, rnd = Math.random;
  const addPts = (arr, c) => { for (let i = 0; i < arr.length; i += 3) C.push(c.r, c.g, c.b); };
  const LS = [];
  COP.forEach(c => {
    const cx = HALL.x, cz = c.z, P0 = P.length, L0 = L.length; c.p0 = P0 / 3;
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
    addPts(P.slice(P0), GRAY); c.p1 = P.length / 3; LS.push(L.splice(L0));
  });
  /* 2026-12-01 ストーリー：写しは灰色ではじまり、港から荷が届くたびに一つずつ色が戻る（API.restore） */
  const lms = LS.map(a => { const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); const ln = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: GRAY, transparent: true, opacity: .55, depthWrite: false })); g.add(recLine(ln)); return ln; /* 12-01 r37 本人の決まり：点群・光の線はふだん出さない（記録の道具のときだけ） */ });
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); pg.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  pg.setAttribute("aT", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3).fill(.9), 1)); { const hm = ptsMat(false); hm.uniforms = { ...PU, uRec: { value: 1 } }; hm.blending = THREE.NormalBlending; g.add(recObj(new THREE.Points(pg, hm))); }
  const RC = [new THREE.Color(0x9fd89a), new THREE.Color(0xf0b878), new THREE.Color(0x9cc8ff)];
  API.restore = n => { const ca = pg.attributes.color; COP.forEach((c, i) => { const on = i < n, col = on ? RC[i] : GRAY; lms[i].material.color.copy(col); lms[i].material.opacity = on ? .9 : .55; for (let k = c.p0; k < c.p1; k++) ca.setXYZ(k, col.r, col.g, col.b); }); ca.needsUpdate = true; };
  API.restore(API._restoreN || 0);
  API.hallView = { p: [HALL.x - .7, y0 + 2.6, HALL.z + HALL.d / 2 - .4], t: [HALL.x, y0 + .9, HALL.z + 1] }; /* 記録館の中をのぞく視点（入口の上から三つの台へ） */
  // 館の中の明かり（一つだけ）
  const pl2 = new THREE.PointLight(0x9feaff, 6, 12, 2); pl2.position.set(HALL.x, y0 + 3, HALL.z); g.add(pl2);
}

/* ---------- 2 階（記録館）。1 階のガラスの工房の上に、打ち放しの箱と細い横長の窓。床下（1 階の天井裏）に古い記録の箱 */
const UP = 3.2;
function buildUpper() {
  const y = HALL.y + HALL.h + .28, g = new THREE.Group(); root.add(g);
  const box = new THREE.Mesh(wuv(new THREE.BoxGeometry(HALL.w + .6, UP, HALL.d + .6, 6, 3, 8), 1.6, HALL.x, HALL.z), concrete); box.position.set(HALL.x, y + UP / 2, HALL.z); box.castShadow = box.receiveShadow = true; g.add(box);
  const win = new THREE.MeshStandardMaterial({ color: 0x1c2328, roughness: .15, metalness: .4 });
  for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(HALL.w - .6, .7, .05), win); w.position.set(HALL.x, y + UP * .55, HALL.z + sz * (HALL.d / 2 + .31)); g.add(w); }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(HALL.w + .9, .2, HALL.d + .9, 6, 1, 8), metalD); cap.position.set(HALL.x, y + UP + .1, HALL.z); cap.castShadow = true; g.add(cap);
  const bx = new THREE.MeshStandardMaterial({ color: 0x8a7a62, roughness: .85 });
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5 + (i % 3) * .08, .3, .38), bx); b.position.set(HALL.x - 2 + i * .62, y + .17, HALL.z - HALL.d / 2 + 1 + (i % 2) * .5); b.rotation.y = (i % 4 - 1.5) * .06; g.add(b); }
}
/* ---------- 3. 点群の広場 */
function buildPlaza() {
  const y0 = gy(PLAZA.x, PLAZA.z), R = PLAZA.r;
  // 舗装の円盤（地面になじむよう頂点を地形にそわせる）＋方眼のシェーダ
  const dg = new THREE.CircleGeometry(R, 72, 0, TAU); dg.rotateX(-Math.PI / 2); const p = dg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + PLAZA.x, z = p.getZ(i) + PLAZA.z; p.setY(i, Math.max(gy(x, z), y0 - .4) + .07); p.setX(i, x); p.setZ(i, z); }
  dg.computeVertexNormals(); wuv(dg, 2.4);
  const pave = pbr({ map: "ut_pavers", n: "ut_pavers_n", arm: "ut_pavers_arm", color: 0xbdb8b0, roughness: 1, ns: 1.2, k: .3 });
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
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sb, 3)); root.add(recLine(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: .7, depthWrite: false }))));
    API._scaleBar = { x0: xa, x1: xa + 10, z }; }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); const lines = recLine(new THREE.LineSegments(lg, glow(CY, .28))); root.add(lines);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(P.slice(0, maxP * 3), 3)); pg.setAttribute("color", new THREE.Float32BufferAttribute(C.slice(0, maxP * 3), 3));
  pg.setAttribute("aT", new THREE.Float32BufferAttribute(new Float32Array(Math.min(maxP, P.length / 3)).fill(.85), 1)); const pts = recObj(new THREE.Points(pg, ptsMat(false))); pts.frustumCulled = false; root.add(pts);
  API._plaza = { lines, pts, base };
  API._ptsCount = (API._ptsCount || 0) + pg.attributes.position.count;
}

/* ---------- 4. 実際の町への門 */
function buildGates() {
  /* 2026-12-01 白い細い鉄骨の枠はおもちゃに見えた＝打ち放しの角柱（30 cm 角・基礎を 50 cm 埋める）と、暗い鋼の梁（H 形の見付 18 cm） */
  const fr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), concrete, GATES.length * 2), bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x34373a, metalness: .55, roughness: .62 }), GATES.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  let k = 0;
  GATES.forEach((G, i) => {
    const y0 = gy(G.x, G.z), W = 1.7, H = 2.6; G.y = y0;
    for (const sx of [-1, 1]) { const gb = Math.min(gy(G.x + sx * W / 2, G.z), y0) - .5, top = y0 + H; m.compose(V(G.x + sx * W / 2, (gb + top) / 2, G.z), q, V(.3, top - gb, .3)); fr.setMatrixAt(k++, m); }
    m.compose(V(G.x, y0 + H + .09, G.z), q, V(W + .45, .18, .2)); bm.setMatrixAt(i, m);
    // 光の枠・走査線・足もとの光の輪は飾りなので外した（2026-11-30 本人「光の点は不要です」）
  });
  fr.castShadow = fr.receiveShadow = bm.castShadow = true; root.add(fr); root.add(bm);
  // 門の下に、コンクリートの敷石（地面に半分埋める）
  const sill = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), concrete, GATES.length); GATES.forEach((G, i) => { m.compose(V(G.x, G.y - .05, G.z), q, V(1.6, .12, .5)); sill.setMatrixAt(i, m); }); sill.receiveShadow = true; root.add(sill);
}

/* ---------- 名前の札（3D から写した文字。板なし・影だけ） */
const css = document.createElement("style");
css.textContent = `#uTags{position:fixed;inset:0;pointer-events:none;z-index:6}#uTags span{position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:none;color:#e9fbff;font:500 12.5px/1.5 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.14em;text-align:center;text-shadow:0 1px 8px rgba(0,16,24,1),0 0 2px rgba(0,16,24,.9);white-space:nowrap;will-change:transform}
#uTags span small{display:block;font-size:10.5px;letter-spacing:.04em;opacity:.82;max-width:240px;white-space:normal}#uTags span.g{color:#ffe9bd}#uTags span.n{font-size:10px;letter-spacing:.1em;opacity:.7}
body:not(.walk) #uTags,body.wscan #uTags{display:none}@media (max-width:767px){#uTags span{font-size:12px}#uTags span small{max-width:190px;font-size:10px}}`;
document.head.appendChild(css);
const tagBox = Object.assign(document.createElement("div"), { id: "uTags" }); document.body.appendChild(tagBox);
const TAGS = [];
function addTag(html, x, y, z, max, cls, recOnly, inner) { const e = document.createElement("span"); e.innerHTML = html; if (cls) e.className = cls; tagBox.appendChild(e); TAGS.push({ e, x, y, z, max, rec: recOnly, inner }); }
const pv = new THREE.Vector3();
function tagStep() {
  const w = window.__walk; if (!w || !w.on) return; const iw = innerWidth, ih = innerHeight;
  let ax = -1e4, ay = 1e4; if (w._avr) { w._avr.getWorldPosition(pv); pv.y += 1.85; pv.project(cam); if (pv.z < 1) { ax = (pv.x + 1) / 2 * iw; ay = (1 - pv.y) / 2 * ih; } }   /* r33：札を碧の頭に重ねない */
  for (const t of TAGS) {
    if (t.inner) { const cp = cam.position, ins = Math.abs(cp.x - HALL.x) < HALL.w / 2 && Math.abs(cp.z - HALL.z) < HALL.d / 2; if (!ins) { if (t.v) { t.e.style.display = "none"; t.v = 0; } continue; } }   /* r30：館の中の札は、中から見るときだけ（壁越しに浮かせない） */
    const d = Math.hypot(t.x - w.x, t.z - w.z); pv.set(t.x, t.y, t.z).project(cam);
    const sy = (1 - pv.y) / 2 * ih;   /* 上の「地図にもどる」の帯と重ねない・scan の間は札を消す */
    if (w.crossing || document.body.classList.contains("wscan") || sy < (iw < 768 ? 160 : 110) || (t.rec && rec < .02) || d > t.max || pv.z > 1 || Math.abs(pv.x) > 1.05 || Math.abs(pv.y) > 1.05) { if (t.v) { t.e.style.display = "none"; t.v = 0; } continue; }
    if (!t.v) { t.e.style.display = "block"; t.v = 1; }
    const hw = Math.min(t.e.offsetWidth || 0, iw - 32) / 2, sx = Math.max(16 + hw, Math.min(iw - 16 - hw, (pv.x + 1) / 2 * iw)); /* 画面の端で切らない（r19） */
    let ty = sy; if (Math.abs(sx - ax) < hw + 30 && ty > ay - 8) ty = Math.max((iw < 768 ? 160 : 110) + (t.e.offsetHeight || 0), ay - 8);
    t.e.style.transform = `translate(${sx.toFixed(1)}px,${ty.toFixed(1)}px) translate(-50%,-100%)`; t.e.style.opacity = (Math.min(1, (t.max - d) / 6) * (t.rec ? rec : 1)).toFixed(2);
  }
}

/* ---------- 当たり（歩く側が読む円）。塔の脚・館の壁（門の側＝南はあける）・門の柱 */
function buildColliders() {
  const C = [];
  C.push({ x: TOWER.x, z: TOWER.z, r: 2.1 });   /* r30 P1：塔の台（半径 1.7）と鉄骨の中へ入らない */
  const x0 = HALL.x - HALL.w / 2 - 1, x1 = HALL.x + HALL.w / 2 + 1, z0 = HALL.z - HALL.d / 2 - 1, z1 = HALL.z + HALL.d / 2 + 1, r = .8;   /* r30 P1：館の台（壁の 1 m 外）の縁で止める */
  for (let x = x0; x <= x1 + .01; x += 1) C.push({ x, z: z0, r });           // 北の壁
  for (let z = z0 + 1; z <= z1 + .01; z += 1) { C.push({ x: x0, z, r }); C.push({ x: x1, z, r }); }   // 東西の壁
  for (let x = x0 + .5; x <= x1 - .4; x += 1) C.push({ x, z: z1, r });   // 南も閉じる（床が地面より高いので、中へは入らず外から見る）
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
    buildHall, buildUpper, buildTower,
    () => {
      { const F = window.FAC || {}; addTag(`${F.lab || "研究所"}<small>1 階 ${F.f1} ／ 2 階 ${F.f2} ／ 屋上 ${F.roof}</small>`, HALL.x, TOWER.y + TH + 1.2, HALL.z, 60); }
      addTag(`大宮の写し<small>鳥居と参道の並木</small>`, HALL.x, HALL.y + 2.1, HALL.z + 3.3, 11, "", false, true);
      addTag(`川越の写し<small>時の鐘と蔵の並び</small>`, HALL.x, HALL.y + 2.1, HALL.z, 11, "", false, true);
      addTag(`渋谷の写し<small>谷の地形とビル</small>`, HALL.x, HALL.y + 2.1, HALL.z - 3.3, 11, "", false, true);
      buildColliders(); watchKeepClear(); envFallback(); setTimeout(envFallback, 5000);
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
  if (!API._oldR && window.__OLDR) { API._oldR = 1; for (const o of window.__OLDR) o.visible = false; }
  lidarStep(dt, now);
  if (!RM) {
    if (API._plaza) API._plaza.lines.userData.base = .24 + Math.sin(now * .9) * .04;
  }
  rec += ((recOn ? 1 : 0) - rec) * Math.min(1, dt * (RM ? 30 : 2.5)); if (Math.abs(rec - (recOn ? 1 : 0)) < .003) rec = recOn ? 1 : 0;
  PU.uRec.value = rec; const vis = rec > .005;
  for (const o of RECL) { o.visible = vis; o.material.opacity = o.userData.base * rec; }
  for (const o of RECO) o.visible = vis;
  tagStep();
})();
