/* © mitsulab. 依代を置く ── 碧が姿を変えたもの（しずく・石 …）を、Qualiaverse の 3D 空間に置く小さな部品（v2・2026-10-29 姿ごとの自然な動き）。
   本人「8 体が 80 点以上になったら、Qualiaverse や HP などに入れてください。依代として、碧が姿かたちを変えたものです。」
   本人「碧以外の依代にも自然な動きをつけて、Qualiaverse に入れてください」→ v2：姿ごとの動き（下の MOTION）。
   決まり（CLAUDE.md）：依代は Qualiaverse の中だけ／触れても 3D の大きな演出は出さない（字幕・声・小さな動きで応える）／色は碧の髪の色 1 色・白い体・マット。
   動きの考え方（碧の AoiMotion と同じ）：止まりきらない小さな揺れ・周期はそろえず重ねる（ばらつき）・瞬きは不規則な間（ときどき二度）・動きは小さく、速く跳ねない。
     しずく：表面の小さなゆらぎ（頂点を GPU でずらす）・体の小さな揺れ・ゆっくり向きを変える・泡が上下にただよう・瞬き。
     石：体はほぼ動かない・葉と苔の先だけ小さく揺れる・ときどき瞬き。
     新しい姿：材質の名で動きが付く（eye/hl＝瞬き、lf/leaf/tuft＝葉の揺れ、water/bub＝ただよい、ほかの大きな部品＝体）。KIND_MOTION に姿ごとの強さを足すだけ。
   重さ：頂点の動きは材質のシェーダーで（CPU の頂点書き換えなし）。毎こまの仕事は数個の数の更新だけ。
   形：_dev/envAgents/sugata_ref/最良/{しずく,石}.py（Blender の Python・自作・外の素材なし）→ glb（gltfpack の meshopt・アプリの importmap と同じ解凍器）。

   使い方（各 app.js から数行・v1 と同じ）：
     const Y = await import("../kit/envAgents/yorishiro/yorishiro.js");
     const yo = new Y.Yorishiro({ scene: world, camera, groundAt: groundY });
     await yo.add("shizuku", { x, z, yaw: 0, scale: .5, onTouch: () => 碧の字幕と声で一言 });
     毎こま：yo.update(dt)
     触れる：if (yo.pick(clientX, clientY)) return;   // 当たったら onTouch を呼んで true
*/
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export const YORISHIRO_KINDS = { shizuku: "しずく", ishi: "石", kitsune: "狐", cho: "蝶", hitsuji: "羊", tori: "鳥", ki: "木", tsuchi: "土", tanuki: "タヌキ", suzume: "スズメ", mitsubachi: "ミツバチ" };
/* 11-02 本人「大宮にもミツバチいます。あとタヌキもいます。あと小鳥（すずめ）も入れてください。」（本人の観察 2026-11-02）→ 形＝_dev/envAgents/sugata_ref/最良/new3_タヌキ_スズメ_ミツバチ.py（自作）。
   本人「木が歩くのはおかしいです。」→ 動かない物（木・石・土・しずく）は向きも変えず跳ねもしない。碧が来たら葉がわずかにそよぐだけ。歩く＝狐・タヌキ・羊、飛ぶ＝鳥・スズメ・蝶・ミツバチ。 */
export const YORISHIRO_STILL = new Set(["ki", "ishi", "tsuchi", "shizuku"]);
/* 11-02 本人「碧以外の依代を Qualiaverse に自然な動作で導入してください。碧と仲良くしてください。」→ v3：8 体すべて。
   形＝_dev/envAgents/sugata_ref/最良/{羊,鳥,蝶,狐,木,土}.py（自作）→ gltfpack（-cc -si 0.2）。
   仲良く（setCompanion で碧の位置・向き・話しているかを渡す）：
     狐＝碧のそばを歩く（横・少し後ろ。歩くと小さく弾む）。蝶＝碧の肩の高さをゆっくり回る（はばたき）。
     置いた姿（しずく・石・羊・鳥・木・土）＝碧が 9 m 以内に来ると碧へ向き、一度だけ小さく弾む（onGreet で碧が目をやる）。
     碧が話すあいだ＝近くの依代は碧へ向く。問いの一行（react("ask")）＝首をかしげるように小さく傾く。
     見る人が 4 m 以内で碧が黙っているとき＝見る人へ向く。
   重さ：60 m より遠い・画面の外の依代は動かさない（70 m より遠いものは描かない）。毎こまの仕事は数の更新だけ。 */
// 姿ごとの動きの強さ（m は形の単位＝scale を掛ける前）。ripple＝表面のゆらぎ、sway＝体の揺れ（rad）、turn＝向きの変化（rad）、leaf＝葉の揺れ、float＝泡のただよい、blink＝瞬きの間（秒）
const KIND_MOTION = {
  shizuku: { ripple: .006, sway: .045, turn: 0, leaf: 0, float: .02, blink: [2.8, 6.5], breathe: .012 },
  ishi:    { ripple: 0,    sway: .004, turn: 0,   leaf: .012, float: 0, blink: [6, 13], breathe: .002 },
  kitsune: { ripple: 0,   sway: .012, turn: .05, leaf: .02,  float: 0, blink: [3, 7], breathe: .01, h: .46 },
  cho:     { ripple: 0,   sway: .03,  turn: 0,   leaf: .01,  float: 0, blink: [4, 9], breathe: 0, wing: .9, h: .3 },
  hitsuji: { ripple: 0,   sway: .008, turn: .12, leaf: .01,  float: 0, blink: [3.5, 8], breathe: .012, h: .5 },
  tori:    { ripple: 0,   sway: .01,  turn: .35, leaf: .008, float: 0, blink: [2.5, 6], breathe: .015, wing: .08, h: .4 },
  ki:      { ripple: 0,   sway: .006, turn: 0,   leaf: .02,  float: 0, blink: [4, 10], breathe: .004, h: .8 },
  tsuchi:  { ripple: 0,   sway: .002, turn: 0,   leaf: .015, float: 0, blink: [5, 11], breathe: .004, h: .42 },
  tanuki:  { ripple: 0,   sway: .01,  turn: .15, leaf: .015, float: 0, blink: [3, 7], breathe: .012, h: .4 },
  suzume:  { ripple: 0,   sway: .012, turn: .5,  leaf: .01,  float: 0, blink: [2, 5], breathe: .018, wing: .1, h: .2 },
  mitsubachi: { ripple: 0, sway: .04, turn: 0,  leaf: .008, float: 0, blink: [4, 9], breathe: 0, wing: .7, h: .11, hover: .9 },
  _:       { ripple: 0,    sway: .02,  turn: .1,  leaf: .012, float: .015, blink: [3.5, 8], breathe: .008 },
};
/* 11-02 本人「依代について、必ずしも白にしなくてもいいです。木のみきは白でなく、リアルな茶色系にしてください。ほかも同様に自然な色合いに」
   → 姿ごとに素材らしい落ち着いた色（材質の名で塗る）。葉の房（tuft・lf・lv）と点の目（eye）はそのまま＝碧と並んで浮かないチャーム。 */
/* 11-02 本人（改め 2）「色は自然の色にしつつ、何か依代の目印のものをつけるイメージにしたいです。」
   → 体は素材らしい自然な色。依代の目印＝碧の髪の色の葉の房（tuft）・点の目・碧の衣の色の小さな印（mark＝首元の細い帯。無い形は葉の房と目）。目印の材質は塗りかえない。 */
const NATURAL = {
  ki:      [[/^trunk/, "#6e5643", .95], [/^pb/, "#8c8478", .9], [/^mo/, "#6f8a52", .95]],
  tsuchi:  [[/^s0/, "#5b4532", .95], [/^s1/, "#7a5b3d", .95], [/^s2/, "#4c3a2a", .95], [/^s3/, "#86664a", .95], [/^s4/, "#5f4a36", .95], [/^s5/, "#3f3124", .95], [/^sl/, "#6b5440", .95], [/^root/, "#cdbb9c", .9], [/^sprout/, "#7c9f4c", .8], [/^pb/, "#8c8478", .9]],
  kitsune: [[/^body/, "#a8805e", .9], [/^tail/, "#b08b68", .9], [/^paw/, "#4a3a30", .9], [/^ear/, "#8a5a38", .9], [/^nose/, "#2b2420", .7]],
  hitsuji: [[/^w\d/, "#e6ddcc", .95], [/^m\d/, "#d9cfbc", .95], [/^face/, "#4a423b", .9], [/^legm/, "#4a423b", .9], [/^hoof/, "#2f2925", .85], [/^(horn|hg)/, "#b3a283", .85]],
  tori:    [[/^body/, "#8e7c64", .9], [/^ch/, "#ddd3bf", .9], [/^fe/, "#6c5c48", .9], [/^bl/, "#5a4c3c", .9], [/^branch/, "#6a5240", .95]],
  cho:     [[/^w-?1/, "#5f9a8e", .8], [/^wl/, "#3f7f76", .85], [/^pan/, "#e9e4d6", .85], [/^vn/, "#e8f3ef", .85], [/^bfly/, "#6a6558", .85]],
  ishi:    [[/^Icosphere/, "#8b8578", .95], [/^peb/, "#9a9284", .95]],
  shizuku: [[/^(drop|body|water)/, "#cfe6ea", .2]],
};
/* 2026-11-23 本人「もっと大きくして、もっと可愛いデザインに。前に 3D で碧のデザインの一部を使った感じで（写真のイメージで前に作ったもの）」
   → 参考画（05_本人の素材/10_参考画像_2026-11-23/依代の参考_8体.webp）の色に戻す：白い体・碧の色の葉と羽・先が若葉色・土は茶の層・しずくは水色。
   glb には Blender の色の移り（グラデーション）が入っていないので、材質の名ごとに頂点の色で塗る（形の単位の高さ・横で色を移す）。look:"ref" のときだけ（ほかのアプリは前のまま）。
   [材質の名, 色の段（下→上）, 向き（y＝高さ・x＝横の広がり・r＝中心からの距離）, 透け] */
const TEAL = "#2f6b66", TEAL2 = "#5f9a8e", MINT = "#cfe9e2", LEAF = "#a8dc5a", WHITE = "#f6f4ee";
const REF = {
  kitsune: [[/^tail/, [WHITE, MINT, "#7fbfb0", LEAF], "y"], [/^ear/, [WHITE, TEAL2, TEAL], "y"], [/^tuft/, [TEAL2, LEAF], "y"], [/^body/, [WHITE]], [/^paw/, [TEAL]]],
  hitsuji: [[/^(horn|hg)/, [TEAL, TEAL2, LEAF], "r"], [/^w\d/, [WHITE]], [/^m\d/, ["#f1f5f2"]]],
  tori:    [[/^tuft/, [TEAL2, LEAF], "y"], [/^fe0/, [TEAL]], [/^fe1/, [TEAL2]], [/^fe2/, ["#7fbfb0"]], [/^fe3/, [MINT]], [/^body/, [WHITE]], [/^ch/, [WHITE]]],
  cho:     [[/^w-?1/, [MINT, TEAL2, TEAL, LEAF], "r"], [/^pan/, [WHITE, MINT], "r"], [/^wl/, [TEAL]], [/^vn/, ["#e8f3ef"]]],
  ki:      [[/^trunk/, [WHITE]], [/^lv38/, [LEAF]]],
  ishi:    [[/^Icosphere/, ["#ebe7dd"]], [/^lf$/, [TEAL2, LEAF], "y"]],
  tsuchi:  [[/^s0/, ["#6b5440", "#8c7258", "#4c3a2a", "#9a7f62", "#5b4532", "#86664a"], "band"], [/^sprout/, ["#7fb04e", LEAF], "y"], [/^root/, ["#efe9dc"]]],
  shizuku: [[/^(drop|water)/, ["#bfe3ea", "#a9dbe4", "#cfeee6", LEAF], "y", .55]],
};
const REF_GROW = {};   // 11-23 夜：狐の耳は refineFox で作り直す（前は耳と房を 1.75 倍にしていた）
/* 2026-11-23 夜 本人の参考画（依代の参考_8体）の狐の顔へ：
   耳＝丸い団扇の形（柄の先に円）をやめ、参考画の大きくとがった木の葉の形に作り直す（白い縁・内側が碧の色・先が若葉色・外へ少し開く）。
   額の房＝耳のあいだに立つ若葉の三枚を小さくし、碧の色の羽のような房として額に寝かせる。点の目＝少し大きく、まるく。 */
function leafEar(H, R, sgn) {
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(R * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .9) * (1 - .15 * t), t * H)); }
  const g = new THREE.LatheGeometry(pts, 18), P = g.attributes.position, C = new Float32Array(P.count * 3), cw = new THREE.Color(WHITE), ct = new THREE.Color(TEAL), c2 = new THREE.Color(TEAL2), cl = new THREE.Color(LEAF);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), u = y / H, rr = R * Math.max(.05, Math.sin(Math.PI * Math.pow(Math.max(u, .001), .62)));
    const front = z > 0 ? 1 : 0, edge = Math.min(1, Math.abs(x) / rr);   // 前の面＝内側（碧の色）・縁と後ろ＝白
    _c.copy(cw); if (front) _c.lerp(_d.copy(u < .55 ? c2 : ct), Math.max(0, 1 - edge * .95) * Math.min(1, u * 2.4)); _c.lerp(cl, Math.max(0, (u - .72) / .28));
    C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.rotateZ(-sgn * .32); g.computeVertexNormals(); return g;
}
function refineFox(body) {
  const ears = [], tufts = []; body.traverse(o => { if (!o.isMesh) return; const n = o.material?.name || ""; if (/^ear/.test(n)) ears.push(o); else if (/^tuft/.test(n)) tufts.push(o); });
  if (ears.length === 2) { const mid = ears[0].position.clone().add(ears[1].position).multiplyScalar(.5);
    for (const o of ears) { const lx = new THREE.Vector3(1, 0, 0).applyQuaternion(o.quaternion), sgn = Math.sign(o.position.clone().sub(mid).dot(lx)) || 1;
      o.geometry = leafEar(.38 / o.scale.y, .125 / o.scale.x, sgn); o.geometry.translate(0, -.07 / o.scale.y, 0); o.material = o.material.clone(); o.material.vertexColors = true; o.material.color.set("#ffffff"); o.material.side = THREE.DoubleSide; o.material.needsUpdate = true; } }
  // 11-24：頭・口先・脚・胴は形（_dev/envAgents/sugata_ref/最良/狐_2026-11-24.py）で作り直した＝ここで頂点を寄せない。背の葉（mo）は若葉色で見せる
  body.traverse(o => { if (!o.isMesh || !/^mo/.test(o.material?.name || "")) return; o.material = o.material.clone(); o.material.vertexColors = false; o.material.color.set("#9cc95a"); o.material.needsUpdate = true; });
  for (const o of tufts) { o.scale.multiplyScalar(.75); o.rotation.x += .35; o.material = o.material.clone(); o.material.vertexColors = false; o.material.color.set(TEAL2); o.material.needsUpdate = true; }
}
/* 2026-11-26 本人「依代をもっと可愛くして」→ 顔だけを足す（形の glb は変えない・頂点は増やさない）：
   点の目を姿ごとに少し大きく（小さな姿ほど）、目に小さな光（白い点）、目の下に淡い頬（碧の衣に合う薄い桃色・半透明）。
   正面＝形の +z。目は瞬きの軸（pv）の子に光を置く＝一緒に閉じる。光と頬は共有の形と材質 2 つだけ（重さはほぼ増えない）。 */
const EYE_GROW = { ki: 1.45, ishi: 3.4, tsuchi: 1.5, shizuku: 1.35, tori: 1.1, cho: .85, tanuki: 1.2, suzume: 1.15, mitsubachi: 1.15, hitsuji: 1.2 };
const NO_CHEEK = new Set(["cho", "mitsubachi"]);
let _hlG, _hlM, _ckG, _ckM;
function cuteFace(body, eyes, kind) {
  const main = eyes.filter(e => !/^hl/.test(e.material?.name || "")); if (!main.length || main.length > 2) return;
  const hasHl = eyes.length > main.length, g = EYE_GROW[kind] || 1;
  _hlG ||= new THREE.SphereGeometry(1, 10, 8); _hlM ||= new THREE.MeshBasicMaterial({ color: "#ffffff" });
  _ckG ||= new THREE.CircleGeometry(1, 20); _ckM ||= new THREE.MeshBasicMaterial({ color: "#f1a9a0", transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const e of (main.length === 1 ? eyes : main)) { e.parent.scale.multiplyScalar(main.length === 1 ? Math.sqrt(g) : g); }
  for (const e of main) { if (e.material) { e.material = e.material.clone(); e.material.color.set("#231f1c"); e.material.roughness = .35; e.material.needsUpdate = true; } }
  body.updateMatrixWorld(true);
  let W = main.map(e => { const b = new THREE.Box3().setFromObject(e); return { e, c: b.getCenter(new THREE.Vector3()), r: Math.max(1e-4, (b.max.x - b.min.x) / 2) }; });
  if (W.length === 1) { const b = new THREE.Box3().setFromObject(main[0]), r = Math.max(1e-4, (b.max.y - b.min.y) / 2), cy = (b.min.y + b.max.y) / 2, z = b.max.z - r;   // 両目が一つの形のとき：左右の端を目とみなす（頬だけ・光は hl がある）
    W = [{ e: main[0], c: new THREE.Vector3(b.min.x + r, cy, z), r, one: 1 }, { e: main[0], c: new THREE.Vector3(b.max.x - r, cy, z), r, one: 1 }]; }
  const mid = W[0].c.clone().add(W[1].c).multiplyScalar(.5);
  for (const w of W) {
    const pv = w.e.parent;
    if (!hasHl && !w.one) { const h = new THREE.Mesh(_hlG, _hlM), p = w.c.clone().add(new THREE.Vector3(.3 * w.r, .35 * w.r, .75 * w.r)); pv.worldToLocal(p); h.position.copy(p);
      const s = .3 * w.r / pv.getWorldScale(new THREE.Vector3()).x; h.scale.setScalar(s); h.raycast = () => {}; pv.add(h); }
    if (!NO_CHEEK.has(kind)) { const out = Math.sign(w.c.x - mid.x) || 1, ck = new THREE.Mesh(_ckG, _ckM), par = pv.parent, p = w.c.clone().add(new THREE.Vector3(out * .95 * w.r, -1.15 * w.r, .3 * w.r));
      par.worldToLocal(p); ck.position.copy(p); const sc = par.getWorldScale(new THREE.Vector3()).x; ck.scale.set(.95 * w.r / sc, .5 * w.r / sc, 1); ck.raycast = () => {}; ck.renderOrder = 2; par.add(ck); }
  }
}
const _c = new THREE.Color(), _d = new THREE.Color();
function paintRef(o, stops, axis) {
  const g = o.geometry = o.geometry.clone(), P = g.attributes.position; if (!P) return; g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
  const rmax = Math.max(1e-6, Math.hypot(b.max.x - cx, b.max.z - cz, (b.max.y - b.min.y) / 2)), cy = (b.min.y + b.max.y) / 2, C = new Float32Array(P.count * 3), cs = stops.map(s => new THREE.Color(s));
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i); let u;
    if (axis === "band") { const k = Math.min(cs.length - 1, Math.floor((y - b.min.y) / Math.max(1e-6, b.max.y - b.min.y) * cs.length)); _c.copy(cs[Math.max(0, k)]); }
    else { u = axis === "r" ? Math.hypot(P.getX(i) - cx, P.getZ(i) - cz, y - cy) / rmax : axis === "x" ? Math.abs(P.getX(i) - cx) / Math.max(1e-6, b.max.x - cx) : (y - b.min.y) / Math.max(1e-6, b.max.y - b.min.y);
      u = Math.min(.999, Math.max(0, u)) * (cs.length - 1); const k = Math.floor(u), f = u - k; _c.copy(cs[k]).lerp(_d.copy(cs[Math.min(cs.length - 1, k + 1)]), f * f * (3 - 2 * f)); }
    C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(C, 3));
}
const RM = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const role = (name, kind) => /^(eye|ey|hl)/.test(name) ? "eye" : (kind === "cho" && /^(w|wl|pan|bfly)/.test(name)) || (kind === "tori" && /^fe/.test(name)) || (kind === "suzume" && /^fe/.test(name)) || (kind === "mitsubachi" && /^w1/.test(name)) ? "wing" : /^(lf|leaf|tuft|mo|lv|sprout|tail|berry)/.test(name) ? "leaf" : /^(water|bub)/.test(name) ? "float" : "body";

// 材質に、時間で頂点を小さくずらす処理を足す（形の単位の座標で。地面に近い所ほど動かない）
function patch(mat, U, kind) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U.t; sh.uniforms.uA = U[kind]; sh.uniforms.uPh = U.ph; if (kind === "wing") sh.uniforms.uW = U.wa;
    sh.vertexShader = "uniform float uT; uniform float uA; uniform float uPh;" + (kind === "wing" ? " uniform float uW;" : "") + "\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      { float h = max(0.0, position.y);
        ${kind === "body" ? `float w = sin(position.y * 23.0 + uT * 1.7 + uPh) * sin(position.x * 19.0 - uT * 1.3) + .6 * sin(position.z * 29.0 + uT * 2.3 + uPh * .7);
        transformed += normal * w * uA * smoothstep(.0, .25, h);` : ""}
        ${kind === "leaf" ? `float s = sin(uT * 1.9 + position.x * 9.0 + uPh) + .5 * sin(uT * 3.1 + position.z * 13.0);
        transformed.x += s * uA * smoothstep(.0, .3, h); transformed.z += .6 * cos(uT * 1.5 + position.y * 11.0 + uPh) * uA;` : ""}
        ${kind === "float" ? `float k = smoothstep(.04, .12, h);
        transformed.y += sin(uT * .9 + position.x * 7.0 + position.z * 5.0 + uPh) * uA * k; transformed.x += sin(uT * .6 + position.y * 9.0) * uA * .4 * k;` : ""}
        ${kind === "wing" ? `float a = uW * uA; float ax = abs(transformed.x); transformed.z -= ax * sin(a); transformed.x = sign(transformed.x) * ax * cos(a);` : ""}
      }`);
  };
  mat.customProgramCacheKey = () => "yo_" + kind;
  mat.needsUpdate = true;
}

export class Yorishiro {
  constructor({ scene, camera, groundAt = () => 0, look = "" } = {}) {
    this.look = look; this.scene = scene; this.camera = camera; this.groundAt = groundAt; this.items = []; this.t = 0;
    this.loader = new GLTFLoader(); this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.ray = new THREE.Raycaster(); this.v2 = new THREE.Vector2();
    this.co = null; this.ask = 0; this.v3 = new THREE.Vector3(); this.fr = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sp = new THREE.Sphere();
  }
  // 碧と仲良く：aoi()＝{x,y,z,yaw}|null、speaking()＝話しているか、viewer()＝見る人の位置、onGreet(it)＝依代が碧へ向いて弾んだとき（碧が目をやる）
  setCompanion(o) { this.co = o; }
  react(what) { if (what === "ask") this.ask = 1.6; }
  async add(kind, { x = 0, z = 0, y = null, yaw = 0, scale = .5, height = 0, follow = false, onTouch = null, hide = null } = {}) {
    if (!YORISHIRO_KINDS[kind]) throw new Error("unknown yorishiro: " + kind);
    const g = await this.loader.loadAsync(new URL(`./${kind}.glb${new URL(import.meta.url).search || ""}`, import.meta.url).href);
    const M = KIND_MOTION[kind] || KIND_MOTION._, ph = Math.random() * 6.28;
    const U = { t: { value: 0 }, ph: { value: ph }, body: { value: RM ? 0 : M.ripple }, leaf: { value: RM ? 0 : M.leaf }, float: { value: RM ? 0 : M.float }, wing: { value: RM ? .15 : (M.wing || 0) }, wa: { value: 0 } };
    const root = new THREE.Group(), sway = new THREE.Group(), body = g.scene; sway.add(body); root.add(sway);
    const eyes = [];
    const eyeM = [];
    body.traverse(o => {
      if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true;
      if (hide && hide.test(o.material?.name || "")) { o.visible = false; return; }   // 11-23：飛ぶ鳥は止まり木（枝）を描かない
      let m = o.material; const r = role(m?.name || "", kind);
      if (m && this.look === "ref") { const nm = m.name || ""; let cl = false; const G = REF_GROW[kind];
        if (G && G[0].test(nm)) { const g = o.geometry = o.geometry.clone(); g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2; g.translate(-cx, -b.min.y, -cz); g.scale(G[1], G[1], G[1]); g.translate(cx, b.min.y, cz); } for (const [re, st, ax, op] of REF[kind] || []) if (re.test(nm)) { o.material = o.material.clone(); const mm = o.material; mm.name = nm;
          if (st.length > 1) { paintRef(o, st, ax || "y"); mm.vertexColors = true; mm.color.set("#ffffff"); } else mm.color.set(st[0]);
          if (op) { mm.transmission = 0; mm.transparent = true; mm.opacity = op; mm.depthWrite = false; } mm.needsUpdate = true; m = mm; cl = true; break; }
        if (r === "wing" && !RM) { if (!cl) { o.material = m.clone(); m = o.material; } patch(m, U, "wing"); } }   // 11-23：羽ばたき（前は掛かっていなかった）
      else if (m) { const nm = m.name || "", P = NATURAL[kind] || []; for (const [re, col, rough] of P) if (re.test(nm)) { m.color.set(col); if (rough) m.roughness = rough; if (kind === "shizuku" && re.source.startsWith("^(drop")) { m.transparent = true; m.opacity = .45; m.depthWrite = false; } break; } }   // 11-02 本人「必ずしも白にしなくてもいい・自然な色合いに」
      if (m && m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity ?? 1, .62); m.depthWrite = false; m.needsUpdate = true; }   // 11-02：透過（transmission）は画面全体をもう一度描く（初めて見えたとき全部の影絵を組み直して 350 ms 止まり、以後も毎コマ重い）＝半透明に置きかえる
      if (m && m.roughness !== undefined && !(m.transmission > 0)) m.roughness = Math.max(m.roughness, .65);   // マットに
      if (r === "eye") eyeM.push(o);   // 瞬き：あとで目の中心に軸を置く（走査中に木の組みを変えない） else if (m && (r !== "body" || M.ripple)) { o.material = m.clone(); patch(o.material, U, r); }
    });
    for (const o of eyeM) {   // 目の中心を軸に縦につぶす（形を写してから＝左右の目で形を共有していても崩れない・節の回転と大きさを保つ）
      o.geometry = o.geometry.clone(); o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new THREE.Vector3());
      o.geometry.translate(-c.x, -c.y, -c.z); const pv = new THREE.Group(), par = o.parent;
      pv.position.copy(o.position).add(c.clone().multiply(o.scale).applyQuaternion(o.quaternion)); pv.quaternion.copy(o.quaternion); pv.scale.copy(o.scale);
      par.add(pv); pv.add(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); eyes.push(o);
    }
    if (this.look === "ref" && kind === "kitsune") { refineFox(body); for (const e of eyes) e.parent.scale.multiplyScalar(e.material?.name?.startsWith("hl") ? 1.1 : 1.12); }
    if (this.look === "ref") cuteFace(body, eyes, kind);
    if (height) { body.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(body), hh = bb.max.y - bb.min.y; if (hh > 1e-4) scale = height / hh; body.position.y -= bb.min.y; }   // 高さ（m）で大きさを決め、足を地面に
    root.position.set(x, y ?? this.groundAt(x, z), z); root.rotation.y = yaw; root.scale.setScalar(scale);
    root.userData.yorishiro = kind; this.scene.add(root);
    const it = { kind, root, sway, body, eyes, U, M, yaw0: yaw, yaw, onTouch, hop: 0, ph, blinkAt: M.blink[0] * Math.random(), blinkT: -1, twice: false, follow, near: false, greetT: 0, v: 0, by: body.position.y, home: { x, z }, side: Math.random() < .5 ? 1 : -1 };
    this.items.push(it); return it;
  }
  update(dt) {
    dt = Math.min(dt, .1); this.t += dt; const t = this.t, co = this.co;
    const A = co?.aoi?.() || null, speaking = !!co?.speaking?.(), V = co?.viewer?.() || this.camera?.position; this.ask = Math.max(0, this.ask - dt);
    if (this.camera) { this.camera.updateMatrixWorld(); this.pm.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm); }
    for (const it of this.items) {
      const M = it.M, p = it.ph, R = it.root; it.U.t.value = t;
      if (it.follow && A) this.follow(it, A, V, dt, speaking);
      const cd = V ? Math.hypot(R.position.x - V.x, R.position.z - V.z) : 0;
      R.visible = cd < 70; if (!R.visible) continue;
      this.sp.center.copy(R.position); this.sp.radius = 1.2; if (cd > 60 || (this.camera && !this.fr.intersectsSphere(this.sp))) continue;   // 遠い・画面の外は動かさない
      // 碧へ・見る人へ向く（置いた姿）
      let want = null;
      if (!it.follow && A) {
        const da = Math.hypot(A.x - R.position.x, A.z - R.position.z), near = da < 9;
        if (near && !it.near && t - it.greetT > 25) { it.greetT = t; if (YORISHIRO_STILL.has(it.kind)) it.rustle = 1.6; else it.hop = 1; it.blinkAt = .3; co?.onGreet?.(it); }   // 動かない物は葉がそよぐだけ   // 碧が来た：一度だけ小さく弾む
        it.near = near;
        if (near || (speaking && da < 15)) want = Math.atan2(A.x - R.position.x, A.z - R.position.z);
        else if (V && cd < 4) want = Math.atan2(V.x - R.position.x, V.z - R.position.z);
      }
      if (YORISHIRO_STILL.has(it.kind)) want = null;
      it.rustle = Math.max(0, (it.rustle || 0) - dt); it.U.leaf.value = RM ? 0 : M.leaf * (1 + 1.5 * Math.min(1, it.rustle));   // 碧が来た・触れた：葉がわずかにそよぐ
      if (M.hover && !RM) R.position.y = (it.gy ?? (it.gy = R.position.y)) + M.hover + .06 * Math.sin(t * 1.3 + p) + .03 * Math.sin(t * 3.1);   // ミツバチ：花の高さでただよう
      if (it.kind === "suzume" && !RM && Math.sin(t * .9 + p * 3) > .985) it.hop = Math.max(it.hop, .6);   // スズメ：ときどき小さく跳ねる
      if (want !== null && M.turn > 0) { const d = Math.atan2(Math.sin(want - it.yaw0), Math.cos(want - it.yaw0)); it.yaw0 += d * Math.min(1, dt * 1.6); }
      if (!RM) {
        // 体：ゆっくりした揺れ（周期をそろえない二つの波を重ねる）と、向きのゆっくりした変化
        it.sway.rotation.z = M.sway * (Math.sin(t * .53 + p) * .7 + Math.sin(t * .31 + p * 1.7) * .3) + (this.ask > 0 && it.near ? .12 * Math.sin(Math.min(1, this.ask / 1.6) * Math.PI) * it.side : 0);   // 問いの一行：首をかしげるように
        it.sway.rotation.x = M.sway * .6 * Math.sin(t * .41 + p * .5) + (it.trot || 0);
        if (!it.follow) R.rotation.y = it.yaw0 + M.turn * (want !== null ? .15 : 1) * (Math.sin(t * .11 + p) * .75 + Math.sin(t * .067 + p * 2.1) * .25);
        if (M.wing) it.U.wa.value = it.kind === "cho" ? (Math.sin(t * 7.5 + p) * .5 + .5) * (.55 + .45 * Math.sin(t * .7 + p)) : Math.max(0, Math.sin(t * 9) ) * (Math.sin(t * .23 + p) > .93 ? 1 : 0);   // 蝶ははばたき・鳥はときどき羽をふるわせる
      }
      const b = RM ? 0 : Math.sin(t * 1.25 + p) * M.breathe;
      it.hop = Math.max(0, it.hop - dt * 2.2); const h = RM ? 0 : Math.sin(it.hop * Math.PI) * .06 + (it.bob || 0);   // 触れた・碧が来たときの小さな弾み
      it.body.scale.set(1 - b * .5, 1 + b + h * .4, 1 - b * .5); it.body.position.y = it.by + h * .5;
      // 瞬き：不規則な間・ときどき二度・0.16 秒で閉じて開く
      if (it.eyes.length) {
        it.blinkAt -= dt;
        if (it.blinkT < 0 && it.blinkAt <= 0) { it.blinkT = 0; }
        let s = 1;
        if (it.blinkT >= 0) {
          it.blinkT += dt; const u = it.blinkT / .16; s = u < 1 ? 1 - .9 * Math.sin(u * Math.PI) : 1;
          if (u >= 1) { it.blinkT = -1; const twice = !it.twice && Math.random() < .2; it.twice = twice; it.blinkAt = twice ? .12 : M.blink[0] + Math.random() * (M.blink[1] - M.blink[0]); }
        }
        for (const e of it.eyes) e.scale.y = s;
      }
    }
  }
  // 碧のそばにいる姿（狐＝横を歩く・蝶＝肩の高さを回る）
  follow(it, A, V, dt, speaking) {
    const s0 = (l, cur) => Math.abs(l) < .3 ? cur : Math.sign(l);
    const R = it.root, t = this.t, s = it.side, cy = Math.cos(A.yaw || 0), sy = Math.sin(A.yaw || 0);
    let ox, oz, oy = 0;
    if (it.kind === "cho") { const a = t * .45 + it.ph; ox = Math.cos(a) * .75 + s * .2; oz = Math.sin(a * .8) * .55 - .1; oy = 1.25 + .18 * Math.sin(t * .9 + it.ph) + .06 * Math.sin(t * 2.3); }
    else {   // 碧の横（見る人から見て画面の内側になる方へ。3 秒ごとに見直す）・碧の陰にならないよう少し手前
      if (this.camera && t - (it.sideT || -9) > 3) { it.sideT = t; const q = sd => this.v3.set(A.x + sd * .85 * cy + .2 * sy, A.y + .2, A.z - sd * .85 * sy + .2 * cy).project(this.camera).x, l = Math.abs(q(-1)) - Math.abs(q(1)); it.side = s0(l * 4, it.side); }
      ox = it.side * .85; oz = .2; }
    const tx = A.x + ox * cy + oz * sy, tz = A.z - ox * sy + oz * cy, dx = tx - R.position.x, dz = tz - R.position.z, d = Math.hypot(dx, dz);
    if (d > 10) { R.position.x = tx; R.position.z = tz; it.v = 0; }   // 碧が立ち位置を移したら一緒に
    else if (it.kind === "cho") { const k = Math.min(1, dt * 1.4); R.position.x += dx * k; R.position.z += dz * k; }
    else { const want = d > .35 ? Math.min(2.6, d * 1.6) : 0; it.v += Math.max(-2.5 * dt, Math.min(1.6 * dt, want - it.v)); if (d > .01) { const st = Math.min(d, it.v * dt); R.position.x += dx / d * st; R.position.z += dz / d * st; } }
    const gy = (this.co?.ground || this.groundAt)(R.position.x, R.position.z);
    if (it.kind === "cho") { const ty = A.y + oy; R.position.y += (ty - R.position.y) * Math.min(1, dt * 2); if (R.position.y < gy + .5) R.position.y = gy + .5; }
    else R.position.y = gy;
    // 向き：動いていれば進む向き、止まれば（話している碧・近い見る人）へ
    let yaw;
    if (it.kind === "cho") yaw = Math.atan2(dx, dz) + .6 * Math.sin(t * .6);
    else if (it.v > .15) yaw = Math.atan2(dx, dz);
    else if (speaking || !V || Math.hypot(V.x - R.position.x, V.z - R.position.z) > 4) yaw = Math.atan2(A.x - R.position.x, A.z - R.position.z);
    else yaw = Math.atan2(V.x - R.position.x, V.z - R.position.z);
    const dy = Math.atan2(Math.sin(yaw - R.rotation.y), Math.cos(yaw - R.rotation.y)); R.rotation.y += dy * Math.min(1, dt * (it.kind === "cho" ? 2 : 3));
    it.near = true;
    // 歩くと小さく弾む（狐）
    if (it.kind !== "cho" && !RM) { it.ph2 = (it.ph2 || 0) + dt * (4 + it.v * 5); it.bob = it.v > .1 ? Math.abs(Math.sin(it.ph2)) * .035 * Math.min(1, it.v) : 0; it.trot = it.v > .1 ? .04 * Math.min(1, it.v) : 0; }
  }
  pick(cx, cy, el = document.body) {
    if (!this.items.length) return false;
    const r = el.getBoundingClientRect(); this.v2.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
    this.ray.setFromCamera(this.v2, this.camera);
    const hit = this.ray.intersectObjects(this.items.map(i => i.root), true)[0]; if (!hit) return false;
    let o = hit.object; while (o && !o.userData.yorishiro) o = o.parent;
    const it = this.items.find(i => i.root === o); if (!it) return false;
    if (YORISHIRO_STILL.has(it.kind)) it.rustle = 1.6; else it.hop = 1; it.blinkAt = .25; it.onTouch?.(it); return true;
  }
  dispose() { for (const it of this.items) this.scene.remove(it.root); this.items.length = 0; }
}
