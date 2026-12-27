/* © mitsulab. 生き物の目で歩く（2026-11-04 本人「環世界に入り込むのは依代でなく、リアルな生物の 3D として、sight のように画面の中央に」
   「環世界を変えたまま、自由に移動できるように。sight と同じ操作感」「木や石の環世界に入り込む体験は削除」）。
   設計＝02_プロジェクト/01_公開中（HP公開）/01_Qualium_大宮/資料/設計_生き物の目と町の依代_2026-11-04.md
   ・生き物の写実の 3D（Qualia/sight の creatures.js の写し＝creatures_sight.js）を画面の中央・少し下に置く（sight と同じ置き方）。
   ・歩く操作はそのまま（押した所へ歩く・なぞって見回す・壁や物は本体の当たり判定で通り抜けない）。目の高さと色の受けとり方だけを変える。
   ・軽さ：色は canvas の CSS フィルタ（色の行列）1 つ。体は一体だけ（切り替えのとき作り、描き方を先に組む）。視点は描く直前にだけ差しかえ、描いたあと戻す。
   ・見え方は受けとる細胞の感度からの模式（主観の再現ではない）。数は出典で確かめた幅だけ。Wikipedia は出典にしない。 */
import * as THREE from "three";
import { LENS } from "./umwelt_lens.js?v=3";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
/* 2026-11-04 写実の 3D（Sketchfab・CC BY・Objaverse 経由）。読み込むまではコードの体を出し、読めたら差しかえる。
   柴犬＝"Animated Dog, Shiba Inu" by quander（出典は CREDITS）。
   蝶は 2026-11-05 本人の指示で北米の種（Papilio cresphontes）の写実モデルをやめ、日本の種＝ナミアゲハ（Papilio xuthus）を mitsulab が自作した体に（creatures_sight.js makeButterfly "ageha"。翅 4・脚 6・こん棒状の触角・尾状突起・後翅の青と橙の斑）。 */
export const CREDITS = [
  "柴犬の 3D：\"Animated Dog, Shiba Inu\" by quander（https://sketchfab.com/3d-models/animated-dog-shiba-inu-9abfce885a834399b2c3ccaed51cd474）CC BY 4.0・mitsulab が軽量化"];
const GLB = { inu: { f: "shiba.glb", clip: "standing", rx: 0, ry: 0, foot: true } };
const M_CHOU_RX = 0;
export const IKIMONO = {
  hachi: { name: "ミツバチ", make: "hachi", lens: "hachi", mix: 1, blur: 3.2, eye: 1.0, fov: 80, back: .5, up: .16, size: .16, bob: .03, fly: true,
    say: "ミツバチの目に寄せた模式。赤は見えず、紫外が見える。色は置きかえの色で、像は粗く、視野は広く。", band: [20, 500],
    sources: [{ claim: "受けとる細胞は紫外・青・緑の三種類（約 340・435・540 nm）", cite: "Peitsch D et al. (1992) J. Comp. Physiol. A 170:23–40" }, { claim: "視力は人よりはるかに低い（像を粗くしたのは模式で、実際よりずっと弱め）", cite: "Caves EM, Brandley NC, Johnsen S (2018) Trends Ecol. Evol. 33:358–372" }, { claim: "空気の音は触角のジョンストン器官で、数百 Hz の低いふるえとして受ける", cite: "Dreller C & Kirchner WH (1993) J. Comp. Physiol. A 173:275–279" }] },
  chou: { name: "ナミアゲハ", make: "chou", lens: "chou", mix: 1, blur: 2.4, eye: 1.3, fov: 74, back: .5, up: .3, size: .155, bob: .06, fly: true,
    say: "ナミアゲハの目の模式。色の差は濃く、紫外の手がかりは紫の置きかえ（量は測っていない）。像は粗く。",
    sources: [{ claim: "ナミアゲハ（アゲハチョウ科）の複眼は紫外から赤まで感じる細胞をもつ", cite: "Koshitaka H, Kinoshita M, Vorobyev M, Arikawa K (2008) Proc. R. Soc. B 275:947–954" }, { claim: "チョウの視力は人よりはるかに低い（像を粗くしたのは模式）", cite: "Caves EM, Brandley NC, Johnsen S (2018) Trends Ecol. Evol. 33:358–372" }] },
  tori: { name: "シジュウカラ", make: "tori", lens: "tori", mix: 1, blur: .7, eye: 1.1, fov: 80, back: .44, up: .12, size: .3, bob: .02, fly: true,
    say: "シジュウカラの目の模式。四色で色の差は細かく、紫外は紫に移し、視野は広く。", band: [300, 8000],
    sources: [{ claim: "多くの鳥は紫外に感じる錐体を含む四色型", cite: "Hart NS (2001) Prog. Retin. Eye Res. 20:675–703" }, { claim: "小鳥の視力は人より低いとされる（猛禽とは異なる）", cite: "Caves EM, Brandley NC, Johnsen S (2018) Trends Ecol. Evol. 33:358–372" }, { claim: "鳥のよく聴こえる帯はおよそ 1〜4 kHz", cite: "Dooling RJ (1982) Acoustic Communication in Birds, Academic Press" }] },
  suzume: { name: "スズメ", make: "suzume", lens: "tori", mix: 1, blur: .7, eye: .9, fov: 80, back: .44, up: .12, size: .32, bob: .02, fly: true,
    say: "スズメの目の模式。目の高さはしげみほど、紫外は紫に移し、視野は広く。", band: [300, 8000],
    note: "見え方・目の高さ（しげみの高さを低く飛ぶ想定）・画角は模式。スズメそのものの見え方の再現ではない。",
    sources: [{ claim: "スズメの仲間（スズメ目）は紫外に感じる錐体（UVS 型）をもつ", cite: "Ödeen A & Håstad O (2003) Mol. Biol. Evol. 20:855–861" }, { claim: "多くの鳥は紫外を含む四色型", cite: "Hart NS (2001) Prog. Retin. Eye Res. 20:675–703" }, { claim: "目が頭の横につく鳥は視野が広い", cite: "Martin GR (2007) J. Ornithol. 148:S547–S562" } ] },
  tanuki: { name: "タヌキ", make: "tanuki", lens: "inu", mix: 1, blur: 1.3, eye: 0, fov: 76, back: 1.0, up: .5, size: .72, bob: .015, fly: false,
    say: "タヌキの目の模式。目の高さは地面から 30 センチほど、青と黄の二色で赤と緑は似て見える。",
    note: "色はイヌ科の多くに共通する二色型の模式。タヌキで測った値ではない。目の高さ（約 30 cm）と画角も模式。体は柴犬の形をもとに毛色・耳・尾を替えた mitsulab の 3D。",
    sources: [{ claim: "イヌ科の多くは二色型の色覚（タヌキでの測定は確かめられていない）", cite: "Jacobs GH (1993) Biol. Rev. 68:413–471" }, { claim: "イヌ科（イヌ）の視力は人の数分の一、視野は人より広い", cite: "Miller PE & Murphy CJ (1995) J. Am. Vet. Med. Assoc. 207:1623–1634" }] },
  inu: { name: "イヌ", make: "inu", lens: "inu", mix: 1, blur: 1.3, eye: 0, fov: 74, back: 1.05, up: .62, size: .55, bob: .015, fly: false,
    say: "イヌの目の模式。青と黄の二色で赤と緑は似て、像はやや粗く、視野は広く。", band: [67, 20000],
    sources: [{ claim: "イヌは二色型の色覚", cite: "Neitz J, Geist T, Jacobs GH (1989) Vis. Neurosci. 3:119–125" }, { claim: "イヌの視力は人の数分の一、視野は人より広い", cite: "Miller PE & Murphy CJ (1995) J. Am. Vet. Med. Assoc. 207:1623–1634" }, { claim: "イヌの聞こえる帯はおよそ 67 Hz〜45 kHz（人より高い音まで。画面では 20 kHz より上は鳴らせない）", cite: "Heffner HE (1983) Behav. Neurosci. 97(2):310–318／Heffner HE & Heffner RS (2007) J. Am. Assoc. Lab. Anim. Sci. 46(1):20–22" }] },
};
/* 2026-11-23 本人「生き物の視点に入るときは sight のように、その生き物の 3D を」：マムシと機械（kikai.js の受けとり方）も体を出す。見え方は kikai.js のまま（only＝体だけ） */
IKIMONO.tori && (IKIMONO.tori.sight = "tori");   /* 2026-11-23 採点「小鳥が後ろから機械の形に見える」→ sight の小鳥の体に */
IKIMONO.hebi = { name: "マムシ", only: true, sight: "hebi", eye: 0, fov: 70, back: .85, up: .42, size: .7, bob: 0, fly: false };
IKIMONO.kikai = { name: "機械", only: true, sight: "camera", eye: 0, fov: 70, back: 1.7, up: .6, size: .72, bob: 0, fly: false };
export function attachIkimono(QW, opt = {}) {
  const { camera, scene } = QW, canvas = opt.canvas || document.getElementById("gl") || QW.renderer?.domElement, speak = opt.speak || (() => { });
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
  svg.innerHTML = '<filter id="ikF" color-interpolation-filters="linearRGB"><feColorMatrix id="ikM" type="matrix"/></filter>';
  document.body.appendChild(svg); const fm = svg.querySelector("#ikM");
  const S = { id: null, body: null, k: 0, t: 0, saved: null }, cache = {};
  // 生き物の選択列に高度操作をまとめる。値は体験用の模式オフセットで、AR/GPSの実測高度ではない。
  const flight = { key: 0, pointer: 0, heldAt: 0, panel: null, up: null, down: null };
  S.flightAltitude = 0;
  function canFly() { return !!(S.id && IKIMONO[S.id]?.fly && QW.mode === "walk"); }
  function clearFlightInput() { flight.key = 0; flight.pointer = 0; flight.up?.classList.remove("is-held"); flight.down?.classList.remove("is-held"); }
  function raiseFlight(amount) { if (canFly()) S.flightAltitude = THREE.MathUtils.clamp(S.flightAltitude + amount, 0, 8); }
  function mountFlightControls() {
    if (flight.panel) return;
    const nav = document.getElementById("qIK"); if (!nav) return;
    const panel = document.createElement("div"); panel.className = "ik-flight"; panel.hidden = true;
    panel.setAttribute("role", "group"); panel.setAttribute("aria-label", "飛ぶ高さ（体験用の模式・R/Fキーでも操作）");
    panel.innerHTML = '<span class="ik-flight-label">飛ぶ高さ</span><button type="button" class="ik-alt-up" aria-label="上へ（長押し・Rキー）" title="長押しで上へ・Rキーでも操作">↑</button><button type="button" class="ik-alt-down" aria-label="下へ（長押し・Fキー）" title="長押しで下へ・Fキーでも操作">↓</button>';
    const style = document.createElement("style"); style.textContent = '#qIK .ik-flight[hidden]{display:none!important}#qIK .ik-flight{display:flex;flex-direction:column;align-items:center;gap:3px;width:52px;padding-top:6px;border-top:1px solid #dce8ee44}#qIK .ik-flight-label{color:#edf5f7;text-shadow:0 1px 3px #000;font:600 12px/1.3 sans-serif;text-align:center}#qIK .ik-flight-label small{display:block;font-size:8px;white-space:nowrap}#qIK .ik-flight button{width:44px;min-width:44px;min-height:44px;height:44px;font:22px/1 sans-serif;touch-action:none;user-select:none}#qIK .ik-flight button:focus-visible{outline:2px solid #d2f6fa;outline-offset:2px}#qIK .ik-flight button.is-held{color:#0b1119;background:#d8e6ec}';
    document.head.appendChild(style); nav.appendChild(panel); flight.panel = panel;
    for (const [selector, dir] of [[".ik-alt-up", 1], [".ik-alt-down", -1]]) {
      const button = panel.querySelector(selector); if (dir > 0) flight.up = button; else flight.down = button;
      button.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (!canFly()) return; clearFlightInput(); flight.pointer = dir; flight.heldAt = performance.now(); button.classList.add("is-held"); button.setPointerCapture?.(e.pointerId); raiseFlight(.25 * dir); });
      const release = e => { e.stopPropagation(); flight.pointer = 0; button.classList.remove("is-held"); };
      button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release); button.addEventListener("lostpointercapture", release);
      button.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); if (e.detail === 0) raiseFlight(.35 * dir); });
    }
    panel.addEventListener("click", e => e.stopPropagation());
    // 選択列の既存paintは全buttonへaria-pressedを付ける。上下は押し分けでなくmomentary操作なので除く。
    new MutationObserver(() => panel.querySelectorAll("button[aria-pressed]").forEach(b => b.removeAttribute("aria-pressed"))).observe(panel, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
  }
  const editable = el => el?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName || "");
  addEventListener("keydown", e => { if (!canFly() || editable(e.target) || e.ctrlKey || e.metaKey || e.altKey) return; const key = e.key.toLowerCase(); if (key !== "r" && key !== "f") return; e.preventDefault(); e.stopImmediatePropagation(); flight.key = key === "r" ? 1 : -1; }, true);
  addEventListener("keyup", e => { if (["r", "f"].includes(e.key.toLowerCase())) { const was = flight.key; flight.key = 0; if (was && canFly()) { e.preventDefault(); e.stopImmediatePropagation(); } } }, true);
  addEventListener("blur", clearFlightInput); document.addEventListener("visibilitychange", () => { if (document.hidden) clearFlightInput(); });
  function updateFlight(dt, now) {
    mountFlightControls(); const active = canFly();
    if (flight.panel) flight.panel.hidden = !active;
    if (!active) { clearFlightInput(); S.flightAltitude = 0; return; }
    const dir = flight.key || (flight.pointer && now - flight.heldAt > 180 ? flight.pointer : 0);
    if (dir) raiseFlight(dir * dt * 1.6);
  }
  let mod = null;
  const pend = {};
  function bodyOf(id) { return cache[id] ? Promise.resolve(cache[id]) : (pend[id] ||= build(id)); }
  async function build(id) {
    const P = IKIMONO[id];
    mod ||= await import("./creatures_sight.js?v=13");
    const c = P.sight ? (await import("./sight/bodies.js?v=20261123a")).makeBody(P.sight) : P.make === "hachi" ? mod.makeBee(undefined, { state: "fly" }) : P.make === "chou" ? mod.makeButterfly("ageha") : P.make === "tori" ? mod.makeTit() : P.make === "suzume" ? mod.makeTit(undefined, { sp: "suzume" }) : P.make === "tanuki" ? mod.makeDog(undefined, { tanuki: true }) : mod.makeDog();
    const g = new THREE.Group(); c.scale.setScalar(P.size); g.add(c); g.userData.c = c;
    g.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = false; o.renderOrder = 5; } });
    g.visible = false;
    { const R = QW.renderer; try { if (R?.compileAsync) { g.visible = true; await R.compileAsync(g, camera, scene); g.visible = false; }   /* 11-05：場面の外で描き方を組み、画像も先に送る（初めて切り替えたときの 0.8〜1.4 秒の止まりをなくす） */
      const ts = new Set(); g.traverse(o => { if (o.material) for (const m of [].concat(o.material)) for (const k in m) if (m[k]?.isTexture) ts.add(m[k]); }); for (const t of ts) { try { R?.initTexture?.(t); } catch { } await new Promise(r => setTimeout(r, 0)); } } catch { } g.visible = false; }
    scene.add(g);
    cache[id] = g; upgrade(id, g); return g;
  }
  let gl = null;
  async function upgrade(id, g) {   // 写実の 3D を遅れて読み、読めたらコードの体と入れかえる（大きさと足もとをそろえる）
    const M = GLB[id]; if (!M) return;
    try {
      gl ||= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const gt = await gl.loadAsync(new URL("./ikimono_glb/" + M.f, import.meta.url).href), c = g.userData.c;
      const m = gt.scene, w = new THREE.Group(), w2 = new THREE.Group(); w2.rotation.order = "YXZ"; w2.rotation.set(M.rx, M.ry, 0); w2.add(m); w.add(w2);
      const gp = g.position.clone(), gr = g.rotation.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true);   /* 2026-11-23：体がもう場所に置かれていると、世界の座標で測って犬が 100 m 先に飛んでいた→体の中の座標で測る */
      const keep = c.scale.x; c.scale.setScalar(1); c.updateMatrixWorld(true); const bc = new THREE.Box3().setFromObject(c); c.scale.setScalar(keep);
      w.updateMatrixWorld(true); const bm = new THREE.Box3().setFromObject(w), sc = bc.getSize(new THREE.Vector3()), sm = bm.getSize(new THREE.Vector3());
      const k = Math.max(sc.x, sc.z) / Math.max(sm.x, sm.z); w2.scale.setScalar(k);
      const cm = bm.getCenter(new THREE.Vector3()).multiplyScalar(k), cc = bc.getCenter(new THREE.Vector3());
      w2.position.set(cc.x - cm.x, M.foot ? bc.min.y - bm.min.y * k : cc.y - cm.y, cc.z - cm.z);
      g.position.copy(gp); g.rotation.copy(gr); g.updateMatrixWorld(true);
      m.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = false; o.renderOrder = 5; } });
      let mixer = null; if (gt.animations.length) { mixer = new THREE.AnimationMixer(m); const a = gt.animations.find(a => a.name.includes(M.clip || "")) || gt.animations[0]; mixer.clipAction(a).play(); }
      try { if (QW.renderer?.compileAsync) await QW.renderer.compileAsync(w, camera, scene); } catch { }
      c.add(w); for (const ch of c.children) if (ch !== w) ch.visible = false;
      g.userData.glb = { mixer, w2, k, flap: M.flap, y0: w2.position.y };
    } catch (e) { console.warn("ikimono glb", id, e); }   // 読めなければコードの体のまま
  }
  function lensMatrix(P, k) {   // 人（単位行列）と生き物の行列のあいだを k で混ぜる
    const m = LENS[P.lens]?.m || [1, 0, 0, 0, 1, 0, 0, 0, 1], I = [1, 0, 0, 0, 1, 0, 0, 0, 1], a = (P.mix ?? 1) * k, r = i => I[i] + (m[i] - I[i]) * a;
    return `${r(0)} ${r(1)} ${r(2)} 0 0 ${r(3)} ${r(4)} ${r(5)} 0 0 ${r(6)} ${r(7)} ${r(8)} 0 0 0 0 0 1 0`;
  }
  /* 11-18 本人「生き物の視点に入っても視野が変わっていない」：CSS の SVG フィルタは iPhone の Safari では WebGL の画面にかからないことがある。
     Qualia/sight と同じく、画面を一度べつの面へ描いて、色（受けとる細胞の感度の模式）・像の粗さ（視力の模式＝描く細かさを下げる）・視野の広さ（ふちを寄せる）・紫外の手がかり（模式）を置きかえる。
     生き物の目のときだけ描く。像を粗くする分、描く画素は減るので重くならない。 */
  const RES = { hachi: .7, chou: .72, tori: .8, suzume: .72, tanuki: .68, inu: .68 };   // 描く細かさ（視力の低さの模式。実際の差よりずっと弱め）
  const WIDE = { hachi: .28, chou: .16, tori: .16, suzume: .34, tanuki: .08, inu: .08 };   // ふちを寄せる強さ（目が頭の横＝視野が広い、の模式）
  const HEX = { hachi: 0, chou: 0 };   /* 2026-12-23 本人「蜂の目で風景を同じ図形の並びにしない」＝ふちの個眼の並びは出さない。粗さは RES のぼけだけで */
  /* 11-18：ミツバチは赤を見ないので、置きかえの色に赤を使わない（緑→黄・青→水色・紫外→青紫。人の赤は暗く）。数は模式 */
  const MOV = { hachi: [.03, .8, .05, .03, .68, .5, 0, .14, .92] };   /* 11-18：暗すぎた→明るく（色の向きは同じ） */
  const UVK = { suzume: 2.4, tori: 1.6 };   /* 11-18：スズメの見え方の違いが弱い→紫外の置きかえ（模式）と視野の広さを強める。量は測っていない */   // 複眼の個眼の並び（ふちだけ・模式）
  const PO = { rt: null, mat: null, sc: null, cam: null, busy: false, sz: new THREE.Vector2() };
  function postSetup() {
    if (PO.mat) return;
    PO.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
    PO.rt.texture.minFilter = PO.rt.texture.magFilter = THREE.LinearFilter; PO.rt.texture.generateMipmaps = false; PO.rt.isXRRenderTarget = true; PO.rt.texture.colorSpace = THREE.SRGBColorSpace;   /* 2026-12-28 画面へ描く時と同じ描き方を使う（前は別の面のために、町じゅうの材質をもう一組組み立てていた） */
    PO.mat = new THREE.ShaderMaterial({
      uniforms: { tD: { value: PO.rt.texture }, uSc: { value: new THREE.Vector2(1, 1) }, uHt: { value: new THREE.Vector2(0, 0) }, uM: { value: new THREE.Matrix3() }, uUV: { value: new THREE.Vector3() }, uK: { value: 0 }, uUk: { value: 1 }, uRd: { value: 0 }, uW: { value: 0 }, uHex: { value: 0 }, uTx: { value: new THREE.Vector2(1, 1) }, res: { value: new THREE.Vector2(1, 1) } },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: `uniform sampler2D tD; uniform vec2 uSc; uniform vec2 uHt;
        vec4 rin(vec4 c){return vec4(mix(c.rgb/12.92,pow(max((c.rgb+.055)/1.055,vec3(0.)),vec3(2.4)),step(vec3(.04045),c.rgb)),c.a);}
        #define TD(p) rin(texture2D(tD, clamp((p) * uSc, uHt, uSc - uHt)))
        uniform mat3 uM; uniform vec3 uUV; uniform float uK; uniform float uUk; uniform float uRd; uniform float uW; uniform float uHex; uniform vec2 uTx; uniform vec2 res; varying vec2 vUv;
        void main(){ vec2 q=vUv-.5; vec2 uv=.5+q*(1.-uW*uK*dot(q,q)*2.);
          vec2 tx=uTx*1.2; vec3 c0=(TD(uv).rgb*4.+TD(uv+vec2(tx.x,0.)).rgb+TD(uv-vec2(tx.x,0.)).rgb+TD(uv+vec2(0.,tx.y)).rgb+TD(uv-vec2(0.,tx.y)).rgb+TD(uv+tx*.7).rgb+TD(uv-tx*.7).rgb)/10.;   /* 粗い像をやわらかく（四角いモザイクにしない） */
          vec3 c=max(vec3(0.),uM*c0);
          float l=dot(c0,vec3(.2126,.7152,.0722));
          float uvk=smoothstep(.0,.2,c0.b-c0.r)*smoothstep(.15,.7,l)*(.4+.6*smoothstep(.4,.9,uv.y));   // 紫外の手がかり（模式）：空・青みの散乱光は紫外をふくむ、を置きかえの色で重ねる。紫外は測っていない
          c+=uUV*uvk*.35*uUk;
          if(uHex>.5){ float rq=length(q*vec2(res.x/res.y,1.)); float cs=res.y/110.; vec2 p=vUv*res/cs; vec2 r=vec2(1.,1.732), h=r*.5; vec2 a=mod(p,r)-h, b=mod(p-h,r)-h; vec2 g=dot(a,a)<dot(b,b)?a:b; float e=smoothstep(.5,.85,rq); c*=1.-.2*e*smoothstep(.34,.5,length(g)); }
          { float mx=max(c0.r,max(c0.g,c0.b)), mn=min(c0.r,min(c0.g,c0.b)), sa=(mx-mn)/max(mx,1e-4); float tl=smoothstep(.18,.38,sa)*smoothstep(.0,.04,min(c0.g,c0.b)-c0.r)*(1.-smoothstep(.0,.15,abs(c0.g-c0.b)-.1)); c=mix(c,c0*1.08,tl); }   /* 11-18：碧の髪と裾の碧色（青緑）は置きかえずに残す＝生き物の目でも碧と分かる */
          c*=1.-uRd*.75*smoothstep(.06,.3,c0.r-max(c0.g,c0.b));   /* 11-18：ミツバチは赤を受けとらない→赤い物（鳥居の朱）は暗く沈める */
          c=mix(c0,c,uK);
          c*=mix(1.,.78+.22*smoothstep(.85,.3,length(q)),uK);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`, depthTest: false, depthWrite: false });
    PO.mat.toneMapped = false;
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PO.mat); quad.frustumCulled = false;
    PO.sc = new THREE.Scene(); PO.sc.add(quad); PO.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  /* 12-15 初めて生き物を選んだときの止まり（PC で 3 回に 1 回 50〜117 ms・その次のこまで 0.1〜2 秒）をなくす：
     描き方は先に組んであったが、GPU 側の描く準備（描く先の面の形式ごと）は初めて描いた瞬間に作られていた。
     押す前の普通のこまの頭で、生き物の目と同じ三つの描き（町→別の面・置きかえ→画面・体→画面）を 1 画素の範囲だけ一度行い、すぐ上から普通のこまで描き直す（画面には出ない）。 */
  const SC0 = new THREE.Vector4();
  function rehearse(orig, sc, cam) {
    const R = QW.renderer; PO.rehearse = false; PO.busy = true; const bodies = Object.values(cache); const st = R.getScissorTest(); R.getScissor(SC0); const bg = sc.background, ac = R.autoClear, vis = [];
    try {
      postSetup(); R.getDrawingBufferSize(PO.sz); if (PO.rt.width !== PO.sz.x || PO.rt.height !== PO.sz.y) PO.rt.setSize(PO.sz.x, PO.sz.y); PO.rt.viewport.set(0, 0, 8, 8);
      R.setRenderTarget(PO.rt); orig(sc, cam); R.setRenderTarget(null);
      R.setScissorTest(true); R.setScissor(0, 0, 1, 1); orig(PO.sc, PO.cam);
      if (bodies.length) { for (const c of sc.children) if (c.visible && !c.isLight && !bodies.includes(c)) { vis.push(c); c.visible = false; } for (const g of bodies) g.visible = true; sc.background = null; R.autoClear = false; R.clearDepth(); orig(sc, cam); }
    } catch (e) { } finally { for (const g of bodies) g.visible = false; for (const c of vis) c.visible = true; sc.background = bg; R.autoClear = ac; R.setScissor(SC0); R.setScissorTest(st); R.setRenderTarget(null); PO.busy = false; }
  }
  { const R = QW.renderer; if (R && !R.__ikPost) { R.__ikPost = true; const orig = R.render.bind(R);
    R.render = function (sc, cam) {
      const id = S.id || S.last;
      if (PO.rehearse && !PO.busy && sc === scene && !S.id && S.k < .01 && QW.mode === "walk" && R.getRenderTarget() === null) rehearse(orig, sc, cam);
      if (PO.busy || sc !== scene || S.k < .01 || !id || IKIMONO[id]?.only || QW.mode !== "walk" || R.getRenderTarget() !== null) return orig(sc, cam);
      PO.busy = true; try {
        postSetup(); R.getDrawingBufferSize(PO.sz); const f = RES[id] ?? 1, k = S.k, kk = 1 + (f - 1) * k, w = Math.max(64, Math.round(PO.sz.x * kk)), h = Math.max(64, Math.round(PO.sz.y * kk));
        if (PO.rt.width !== PO.sz.x || PO.rt.height !== PO.sz.y) PO.rt.setSize(PO.sz.x, PO.sz.y); PO.rt.viewport.set(0, 0, w, h);   /* 12-15 面は画面と同じ大きさで一度だけ用意し、粗く描くときは左下の一部だけに描く（前は移り変わりの間じゅう毎こま面を作り直していた。描く画素の数と見え方は同じ） */
        const P = IKIMONO[id], m = MOV[id] || LENS[P.lens]?.m || [1, 0, 0, 0, 1, 0, 0, 0, 1], u = PO.mat.uniforms;
        u.uM.value.set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8]); const uw = LENS[P.lens]?.uvw || [0, 0, 0]; u.uUV.value.set(uw[0], uw[1], uw[2]);
        u.uK.value = k; u.uUk.value = UVK[id] || 1; u.uRd.value = id === "hachi" ? 1 : 0; u.uW.value = WIDE[id] || 0; u.uHex.value = HEX[id] ? 1 : 0; u.res.value.copy(PO.sz); u.uSc.value.set(w / PO.sz.x, h / PO.sz.y); u.uHt.value.set(.5 / PO.sz.x, .5 / PO.sz.y); u.uTx.value.set(1 / w, 1 / h);
        const keep = [QW.AOI?.root, S.body].filter(o => o && o.visible), hid = keep.map(o => (o.visible = false, o));   /* 2026-11-23 採点 P1「生き物の目で碧が白く透けて見える」：碧と生き物の体は置きかえ（色・粗さ）の外で、あとから重ねて描く（sight と同じく体はそのままの姿） */
        R.setRenderTarget(PO.rt); orig(sc, cam); R.setRenderTarget(null); orig(PO.sc, PO.cam);
        if (hid.length) { const vis = [], bg = sc.background, ac = R.autoClear; const anc = new Set(); for (const o of hid) for (let p = o.parent; p; p = p.parent) anc.add(p); const walk = nd => { for (const c of nd.children) { if (hid.includes(c)) continue; if (anc.has(c)) walk(c); else if (c.visible && !c.isLight) { vis.push(c); c.visible = false; } } }; walk(sc); for (const o of hid) o.visible = true;
          sc.background = null; R.autoClear = false; try { R.clearDepth(); orig(sc, cam); } finally { R.autoClear = ac; sc.background = bg; for (const c of vis) c.visible = true; } }
      } finally { PO.busy = false; }
    }; } }
  function paint() { if (!canvas) return; if (canvas.style.filter.includes("ikF")) canvas.style.filter = ""; }   // 色と像の置きかえは上の描き直しで（CSS のフィルタは使わない）
  async function go(id) {   // id＝生き物（同じものをもう一度＝人の目へ戻る）
    if (!id || id === S.id) { S.id = null; S.flightAltitude = 0; S.cam = null; clearFlightInput(); if (flight.panel) flight.panel.hidden = true; document.body.classList.remove("iki"); QW.sndBand?.(); opt.onChange?.(null); return null; }
    S.only = false; document.body.classList.remove("ikOnly"); const P = IKIMONO[id]; if (!P) return null; const t0 = performance.now();
    { const cr = document.getElementById("credit"); if (cr && !cr.textContent.includes("quander")) cr.textContent += "／" + CREDITS.join("／"); }   // 写実の 3D の出典（CC BY）をクレジットに足す
    if (!P.fly) { S.flightAltitude = 0; S.cam = null; clearFlightInput(); }
    const b = await bodyOf(id); for (const k in cache) cache[k].visible = false;
    S.id = id; S.last = id; S.body = b; document.body.classList.add("iki"); opt.onChange?.(id); paint();   /* 11-04 夜 P1：生き物から生き物へ替えたとき、前の生き物の見え方のまま残っていた */
    QW.sndBand?.(...(P.band || [20, 20000])); navigator.userActivation?.hasBeenActive !== false && navigator.vibrate?.(P.fly ? [6, 40, 6] : 14);   // 音の帯と、体の入れかわりの小さな振動（模式）
    speak([{ t: P.say, tc: P.say }]); QW.ikiT = performance.now() - t0; return id;
  }
  /* 2026-11-04 本人「生き物の目から見る視点はやめ、sight と同じように少し後ろから見る」：
     体は歩く人の足もとの位置（飛ぶものは P.eye の高さ）に置き、カメラは後ろ・少し上からゆるくついていく。
     体は画面の中央の少し下。見回し（向き）は歩く操作の向きをそのまま使う。描く直前にだけ差しかえ、描いたあと戻す。 */
  const F = new THREE.Vector3(), D = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), L = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, "YXZ");
  const AP = new THREE.Vector3(), AT = new THREE.Vector3();
  function restoreRenderState() {
    for (const item of S.renderHidden || []) item.object.visible = item.visible;
    S.renderHidden = null;
    const s = S.saved; if (s) { camera.position.copy(s.p); camera.quaternion.copy(s.q); camera.fov = s.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); S.saved = null; }
  }
  const pb = scene.onBeforeRender, pa = scene.onAfterRender; let lastR = performance.now();
  scene.onBeforeRender = function (...a) {
    restoreRenderState(); // 前の描画が中断された場合も、保存した物理状態を先に戻す。
    pb && pb.apply(this, a);
    const P = IKIMONO[S.id || S.last]; if (!P || S.k < .01 || QW.mode !== "walk") { for (const k in cache) cache[k].visible = false; S.cam = null; return; }
    const now = performance.now(), dt = Math.min(.1, (now - lastR) / 1000); lastR = now;
    S.saved = { p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov };
    const gy = QW.groundAt ? QW.groundAt(camera.position.x, camera.position.z) : camera.position.y - 1.55;
    E.setFromQuaternion(camera.quaternion); camera.getWorldDirection(D); F.set(D.x, 0, D.z).normalize();
    // 体の位置：人の足もと（飛ぶものは少し浮かせて、ゆるく上下）
    B.set(camera.position.x, gy + P.eye + (P.fly ? S.flightAltitude + Math.sin(S.t * 1.7) * P.bob : 0), camera.position.z);
    // 体の向きは進む向きへゆるく回す
    S.yaw = S.yaw == null ? E.y : S.yaw + Math.atan2(Math.sin(E.y - S.yaw), Math.cos(E.y - S.yaw)) * Math.min(1, dt * 6);
    // カメラの行き先：体の後ろ・少し上。見上げ・見下ろしは少しだけ効かせる
    const pm = camera.aspect < 1 ? 1.75 : 1, back = P.back * pm, up = P.up * pm;   // 縦長の画面（スマホ）は少し引いて、体が字幕にかからないように
    const pit = 0;   // 見上げ・見下ろしで体が画面から外れないよう、カメラの高さと向きは一定（sight と同じ）
    C.copy(B).addScaledVector(F, -back * Math.cos(pit * .6)); C.y += up - Math.sin(pit * .6) * back;
    { const gc = QW.groundAt ? QW.groundAt(C.x, C.z) : gy; if (C.y < gc + .12) C.y = gc + .12; }
    S.cam = S.cam ? S.cam.lerp(C, Math.min(1, dt * 7)) : C.clone();
    const k = S.k; camera.position.copy(S.cam);   // 11-04 P1：位置は混ぜない（混ぜている間、体がカメラの真下に隠れて碧だけが見えた）
    L.copy(B).addScaledVector(F, back * .9); L.y += up * .25 - (camera.aspect < 1 ? (P.fly ? .12 : .3) : 0);   /* 11-05：飛ぶものも縦長では少し上に（翅が字幕にかからない）。蝶は翅の模様がぼかしで消えないよう少し大きく */   // 11-04 P2：縦長の画面では、地を歩く体を少し上に見せて下の字幕にかけない   // 少し先を見る＝体は画面の中央の少し下
    S.flightFrame = { offset: P.fly ? S.flightAltitude : 0, groundY: gy, bodyY: B.y, cameraY: camera.position.y };
    camera.lookAt(L);
    camera.fov = S.saved.fov + (P.fov - S.saved.fov) * k; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    // 同じ物理位置の碧を同伴させる。中央の体・進路を塞ぐ近接時だけ、この描画中は避ける。
    // 人物の接地・身長・歩行座標には触れず、影も人物と同じ条件で復元する。
    const A = QW.AOI?.root;
    S.companion = { visible: !!A?.visible, reason: A?.visible ? "in-world" : "not-ready" };
    if (A?.visible && S.id) {
      A.getWorldPosition(AP); const distance = AP.distanceTo(camera.position);
      AT.copy(AP); AT.y += .85; AT.applyMatrix4(camera.matrixWorldInverse);
      const depth = -AT.z; AP.y += .85; AP.project(camera);
      const blocksCenter = depth > 0 && depth < 2.2 && Math.abs(AP.x) < .26 && Math.abs(AP.y) < .8;
      if (distance < .7 || blocksCenter) {
        S.companion = { visible: false, reason: distance < .7 ? "too-close" : "central-occlusion" };
        S.renderHidden = [{ object: A, visible: A.visible }]; A.visible = false;
        const shadow = QW.AOISH; if (shadow?.visible) { S.renderHidden.push({ object: shadow, visible: shadow.visible }); shadow.visible = false; }
      }
    }
    const b = S.body; if (b && S.id) {
      b.position.copy(B); b.rotation.set(0, S.yaw + Math.PI, 0); b.visible = true;
      const mv = S.prevB ? S.prevB.distanceTo(B) / Math.max(dt, 1e-3) > .15 : false; (S.prevB ||= new THREE.Vector3()).copy(B);
      const cu = b.userData.c.userData; cu.animate?.(S.t, P.fly ? true : mv);
      const gb = b.userData.glb; if (gb) { gb.mixer?.update(dt); if (gb.flap) { const ph = S.t * 9, f = .5 + .5 * Math.cos(ph); gb.w2.scale.set(gb.k * (.45 + .55 * f), gb.k * (1 + .5 * (1 - f)), gb.k); gb.w2.rotation.x = M_CHOU_RX + .18 * Math.sin(ph); gb.w2.position.y = gb.y0 + .004 * Math.sin(ph); }   /* 11-04 P2：後ろ・少し上から見て、翅が上がると幅が狭まり厚みが立つ（一枚の形を、上下の打ちと体のしゃくりで模式に） */ }   // 写実の蝶は翅を一枚の形で持つので、横の幅でゆるくはばたかせる（模式）
      else if (P.make === "chou" && cu.wings) { const bd = cu.wings[0].piv.parent; bd.position.multiplyScalar(.25); bd.rotation.x *= .3; bd.rotation.y *= .3; bd.rotation.z *= .3; }   // 後ろから見るとき、アゲハの体のぶれを抑える（翅が片方だけ伸びて見えた・2026-11-04）
      b.updateMatrixWorld(true);
    }
  };
  scene.onAfterRender = function (...a) { try { pa && pa.apply(this, a); } finally { restoreRenderState(); } };
  let tl = performance.now();
  (function loop(t) { const dr = Math.min(.5, (t - tl) / 1000), dt = Math.min(.05, dr); tl = t; S.t += dt; updateFlight(dt, t); const want = S.id && QW.mode === "walk" ? 1 : 0, k0 = S.k;
    S.k += Math.sign(want - S.k) * Math.min(Math.abs(want - S.k), dr / .35);   /* 11-04 P1：こま数でなく時間で 0.35 秒（重い時も 1 秒以内） */ if (S.k !== k0) paint(); requestAnimationFrame(loop); })(tl);
  /* 切り替えを 1 秒以内に：歩きだして手が空いたら、体を一つずつ先に組んでおく（描き方も先に組む） */
  let warmN = -1; const warmPost = () => { const R = QW.renderer; if (!R || S.id || !R.info?.programs || R.info.programs.length === warmN) return; const prev = R.getRenderTarget(); try { postSetup(); R.getDrawingBufferSize(PO.sz); if (PO.rt.width !== PO.sz.x || PO.rt.height !== PO.sz.y) PO.rt.setSize(PO.sz.x, PO.sz.y); R.setRenderTarget(PO.rt); const p = R.compileAsync ? R.compileAsync(scene, camera) : R.compile(scene, camera); R.setRenderTarget(prev); p?.catch?.(() => { }); const q = R.compileAsync ? R.compileAsync(PO.sc, PO.cam) : R.compile(PO.sc, PO.cam); q?.catch?.(() => { }); if (scene.background && warmN < 0) { const hid = [], sm = R.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible) { hid.push(o); o.visible = false; } }); try { sm.autoUpdate = false; sm.needsUpdate = false; R.setRenderTarget(PO.rt); R.render(scene, camera); } finally { R.setRenderTarget(prev); sm.autoUpdate = au; sm.needsUpdate = nu; for (const o of hid) o.visible = true; } } }   /* 空（背景）の描き方は場面の木の外にあるので、物を隠して小さな面へ一度だけ空を描いて組む（影は描き直さない・物は必ず元に戻す） */ catch (e) { } finally { R.setRenderTarget(prev); warmN = R.info.programs.length; PO.rehearse = true; } };   /* 12-15 押した反応を 0.1 秒以内に：生き物の目は画面をいったん別の面へ描くため、初めて押した瞬間に町じゅうの材質の描き方（別の面向け）と置きかえの描き方を組み直して 0.5〜0.6 秒止まっていた。手が空いたときに先に組んでおく（見え方は変えない） */
  const warm = async () => { await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 1500 })); warmPost(); for (const id of ["hachi", "chou", "tori", "inu", "suzume", "tanuki"]) { await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 1500 })); try { await bodyOf(id); } catch (e) { console.warn("ikimono", id, e); } } PO.rehearse = true; setInterval(() => (window.requestIdleCallback || setTimeout)(warmPost, { timeout: 1500 }), 2000); };   /* 町の材質があとから届いたり組み直されたりしたら（描き方の数が増えたら）、そのぶんだけまた先に組む */
  { const w = setInterval(() => { if (QW.mode === "walk") { clearInterval(w); setTimeout(warm, 600); } }, 500); }
  async function show(id) {   // 体だけ出す（マムシ・機械）。null で消す
    if (!id) { if (S.only) { S.id = null; S.only = false; document.body.classList.remove("iki", "ikOnly"); } return; }
    if (S.id && !S.only) return; const b = await bodyOf(id); for (const k in cache) cache[k].visible = false; S.id = id; S.last = id; S.only = true; S.body = b; document.body.classList.add("ikOnly"); S.flightAltitude = 0; S.cam = null;
  }
  QW.ikimono = { go, show, state: S, list: IKIMONO };
  return QW.ikimono;
}
