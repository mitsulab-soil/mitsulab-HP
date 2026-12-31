/* © mitsulab. 町の道具（2026-12-15 本人「大宮、川越、渋谷についても、道具の3dグラフィックを入れて、現実世界で道具を使えるようにしてください」）。
   大宮 x/09・川越 x/12・渋谷 x/14 で同じ一つのファイル（web/kit/dougu/）。町ごとの違いは index.html の window.DOUGU だけ。
   ・HP の道具の段と同じ六つの道具（形＝HP の /js/tool-shapes.js を読むだけ。写して直さない）。選ぶと碧が身につけ、町の見え方が変わる。
     いきものメガネ＝ミツバチの色の幅の模式（lens-sight と同じ色の行列・出どころ qfunc/senses.json）／ききみみヘッドホン＝川越は時の鐘（組み立てた鐘の音と色の戻る輪〔WAVE〕）、ほかはコウモリの声のレンズ／
     ときのダイヤル＝今日の日の出から日の入りまで太陽を動かし影の向きを見せる（sunpos.js・NOAA の近似式）／じかんランタン＝渋谷は明治の地図の川と低い土地（meiji.js）、ほかは足もとの高さの 1 m ごとの線（国土地理院 DEM5A・chikei.json）／
     なりきりぼうし＝子どもの目の高さ（およそ 1 m）で町を見る／さわれるグローブ＝景色に触れると手ざわりが振動と音で返るレンズ（lens-touch）。
   ・外で使う（スマホだけ）：押したときにだけカメラ（とききみみはマイク・ランタンは位置・ダイヤルとランタンは向き）の許可を求める。映像・音・位置は端末の中だけで使い、送らない・残さない。
     許可しない人・PC は、この 3D の町で同じ道具を使う。 */
import * as THREE from 'three';
const CFG = Object.assign({ town: '', main: 'glasses', lat: 35.9, lon: 139.6, eye: 1.55 }, window.DOUGU || {});
const BASE = new URL('./', import.meta.url).href, $ = s => document.querySelector(s);
const QW = () => window.__qw || {};
const TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 道具（並びは HP の道具の段と同じ） ---------- */
const T = [
  { k: 'glasses', name: 'いきものメガネ', b: 'head', o: [0, .066, .022], w: .138 },
  { k: 'phones', name: 'ききみみヘッドホン', b: 'head', o: [0, .116, -.005], w: .282 },
  { k: 'dial', name: 'ときのダイヤル', b: 'upperChest', o: [0, -.16, .172], w: .088 },
  { k: 'lantern', name: 'じかんランタン', b: 'rightHand', o: [0, -.113, .004], w: .118, up: 1 },
  { k: 'hat', name: 'なりきりぼうし', b: 'head', o: [0, .16, -.017], w: .382, ry: Math.PI },
  { k: 'glove', name: 'さわれるグローブ', b: 'rightHand', o: [0, -.02, .03], w: .14 }
];
const TK = Object.fromEntries(T.map(t => [t.k, t]));
const HAS_WAVE = () => !!QW().WAVE, HAS_MEIJI = () => !!QW().meiji;
/* 言葉：町で変わること（ln）と、閉じたあと外で確かめる問い（q）。短く、模式は模式と言う */
const LN = {
  glasses: () => 'ミツバチの色の幅を、人の目の色に置きかえた模式。赤は暗く沈む。',
  phones: () => HAS_WAVE() ? '時の鐘を鳴らす（組み立てた鐘の音）。音の届いた所から、町が色をとりもどす。' : 'コウモリの声を、時間を 10 倍にのばして聞く（高さは 10 分の 1 の模式）。',
  dial: () => '今日の日の出から日の入りまで、太陽を動かす。影の向きが回る。',
  lantern: () => HAS_MEIJI() ? '明治 13〜19 年の地図の川と、低く湿った土地が、足もとに光で浮かぶ。' : `足もとの高さを ${S.liv === .25 ? '25 cm' : S.liv === .5 ? '50 cm' : '1 m'} ごとの線で（国土地理院の標高から）。線の詰まった所が坂、青い所が低い。`,
  hat: () => '子どもの目の高さ（およそ 1 m）で町を見る。',
  glove: () => '景色に触れると、手ざわりが振動と音で返る（組み立てた模式）。'
};
const Q = {
  glasses: '外の赤い花や看板は、ミツバチにはどう見えている？',
  phones: () => HAS_WAVE() ? 'いま聞こえるいちばん遠い音は、どこから届いている？' : '夕方の空に、コウモリは飛んでいる？',
  dial: 'いま、自分の影はどちらに伸びている？',
  lantern: () => HAS_MEIJI() ? '足もとの道は、昔の川へ向かって下っている？' : 'この道は、どちらへ下っている？ 足の裏で確かめて。',
  hat: '子どもの目の高さでは、何が見えなくなる？',
  glove: 'いちばんざらざらしていそうな壁に、本当に触れてみて。'
};
/* スマホは一行で：何が起きるか（模式は模式と言う） */
const SH = {
  glasses: 'ミツバチの目の色（模式）。赤は暗く沈む。',
  phones: () => HAS_WAVE() ? '鐘の音が届いた所から、色が戻る。' : 'コウモリの声を 10 倍のばして聞く（模式）。',
  dial: '太陽を、日の出から日の入りまで動かす。',
  lantern: () => HAS_MEIJI() ? '明治の川と低い土地が、足もとに浮かぶ。' : '足もとの高さを、線で（国土地理院の標高）。',
  hat: '子どもの目の高さ（約 1 m）で見る。',
  glove: '触れた手ざわりが、振動と音で返る（模式）。'
};
const setLn = (l, s) => { IN.ln.innerHTML = ''; if (!l) return; const a = document.createElement('span'); a.className = 'l'; a.textContent = l; const b = document.createElement('span'); b.className = 's'; b.textContent = s || l; IN.ln.append(a, b); };
const HINT = { glasses: 'この花の赤は、ミツバチにはどう見える？', phones: '時の鐘は、どこまで届く？', lantern: '谷の底の川は、いまどこを流れている？' };
const say = (v) => typeof v === 'function' ? v() : v;

/* ---------- 見た目（世界観：明朝の札・細い線・44px 以上・板の背景なし） ---------- */
const css = document.createElement('style');
css.textContent = `
#dgShelf{position:fixed;z-index:62;left:calc(20px + env(safe-area-inset-left));bottom:calc(22px + env(safe-area-inset-bottom));display:flex;gap:8px;touch-action:manipulation}
#dgShelf .dg{all:unset;box-sizing:border-box;width:56px;height:56px;border-radius:50%;cursor:pointer;position:relative;display:grid;place-items:center;
 background:rgba(6,16,18,.5);border:1px solid rgba(170,226,236,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:transform .12s,border-color .12s,background .12s}
#dgShelf .dg img{width:48px;height:48px;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
#dgShelf .dg:hover{border-color:rgba(190,236,246,.8)}
#dgShelf .dg:active{transform:scale(.94)}
#dgShelf .dg[aria-pressed=true]{border-color:#9bdcf0;background:rgba(14,52,62,.62);box-shadow:0 0 0 1px #5cc8e0 inset}
#dgShelf .dg.main:not(.used)::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:1px solid rgba(155,220,240,.75);animation:dgB 2.4s ease-in-out infinite}
@keyframes dgB{0%,100%{opacity:.25;transform:scale(.97)}50%{opacity:1;transform:scale(1.02)}}
#dgShelf .dg:focus-visible{outline:2px solid #bfe3f0;outline-offset:2px}
#dgInfo{position:fixed;z-index:62;left:calc(22px + env(safe-area-inset-left));top:calc(54px + env(safe-area-inset-top));max-width:min(480px,calc(100vw - 44px));color:#eef5fb;
 font:500 13.5px/1.7 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif;text-shadow:0 0 2px #000,0 0 5px rgba(0,0,0,.95),0 1px 12px rgba(0,0,0,.8),0 0 22px rgba(0,0,0,.55);pointer-events:none}
#dgInfo b{display:block;font-weight:600;font-size:15px;letter-spacing:.06em}
#dgInfo .ln{display:block}#dgInfo .ln .s{display:none}
/* 音の出典の札も、板を敷かずに字の影で読ませる（どの街でも） */
html body #sndTag#sndTag#sndTag#sndTag#sndTag#sndTag#sndTag{background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important;font-weight:500!important;text-shadow:0 0 2px #000,0 0 5px rgba(0,0,0,.95),0 1px 12px rgba(0,0,0,.8),0 0 22px rgba(0,0,0,.55)!important}
#dgInfo .q{display:block;margin-top:2px;color:#bfe9f4}
#dgInfo .hint{display:block;font-size:13px;color:#cfeaf2}
#dgInfo button{all:unset;pointer-events:auto;box-sizing:border-box;margin-top:8px;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:22px;cursor:pointer;
 border:1px solid rgba(170,226,236,.6);background:rgba(6,24,28,.5);color:#eef5f2;font:500 13px "Shippori Mincho","Hiragino Mincho ProN",serif;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#dgInfo button[hidden]{display:none}
#dgInfo button svg{width:18px;height:18px}
body.dgAR #dgInfo{z-index:72;top:calc(16px + env(safe-area-inset-top));left:calc(16px + env(safe-area-inset-left));max-width:calc(100vw - 96px)}
body.dgAR #dgShelf{z-index:72}
#dgAR{position:fixed;inset:0;z-index:70;background:#000;display:none}
body.dgAR #dgAR{display:block}
#dgAR canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#dgAR video{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
#dgARx{all:unset;position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));width:48px;height:48px;border-radius:50%;display:grid;place-items:center;cursor:pointer;
 border:1px solid rgba(170,226,236,.6);background:rgba(6,24,28,.5);color:#eef5f2;font:300 24px/1 serif;z-index:3}
@media (max-width:640px){
 html body #sndTag#sndTag#sndTag#sndTag#sndTag#sndTag:not([hidden]){margin-left:58px!important}   /* 左の道具の列と音の札が重ならないように */
 #dgShelf{flex-direction:column-reverse;gap:7px;left:calc(10px + env(safe-area-inset-left));bottom:calc(84px + env(safe-area-inset-bottom))}
 #dgShelf .dg{width:48px;height:48px}#dgShelf .dg img{width:42px;height:42px}
 #dgInfo{left:calc(16px + env(safe-area-inset-left));top:calc(46px + env(safe-area-inset-top));max-width:calc(100vw - 32px);font-size:12.5px}
 #dgInfo b{font-size:14px}
 #dgInfo .ln .l{display:none}#dgInfo .ln .s{display:inline}
 body.dgAR #dgShelf{bottom:calc(24px + env(safe-area-inset-bottom))}
}
body.dgHideAll #dgShelf,body.dgHideAll #dgInfo{display:none}
canvas.dgBee{filter:url(#dgBee)!important}
@media print{#dgShelf,#dgInfo,#dgAR{display:none!important}}`;
document.head.appendChild(css);

const shelf = document.createElement('div'); shelf.id = 'dgShelf'; shelf.setAttribute('role', 'toolbar'); shelf.setAttribute('aria-label', '道具');
for (const t of T) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'dg' + (t.k === CFG.main ? ' main' : ''); b.dataset.k = t.k;
  b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', t.name); b.title = t.name;
  b.innerHTML = `<img src="${BASE}${t.k}.webp?v=1" alt="" width="48" height="48" decoding="async">`;
  shelf.appendChild(b);
}
const info = document.createElement('div'); info.id = 'dgInfo'; info.setAttribute('aria-live', 'polite');
const CAMI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 8h3l1.6-2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg>';
info.innerHTML = `<span class="hint"></span><b></b><span class="ln"></span><span class="q"></span><button type="button" id="dgCam" hidden>${CAMI}外の景色で使う</button>`;
const IN = { hint: info.querySelector('.hint'), b: info.querySelector('b'), ln: info.querySelector('.ln'), q: info.querySelector('.q'), cam: info.querySelector('#dgCam') };
document.body.append(shelf, info);
if (HINT[CFG.main]) IN.hint.textContent = HINT[CFG.main];

/* ---------- 状態 ---------- */
const S = { cur: null, worn: {}, wearT: 0, built: false, sweep: null, hat: 0, hatK: 0, lanternK: 0, ar: false };
let makeTool = null, breathe = null, toolsP = null;
let shapeAttempts=0,warm355=null;
function resume355(){
 if(document.hidden)return;
 if(S.cur)recoverWear(S.cur);
 if(makeTool&&warm355){const run=warm355;warm355=null;run().catch(e=>console.warn("dougu warm",e))}
}

function loadShapes(){
 if(toolsP)return toolsP;
 if(shapeAttempts>=2)return Promise.resolve();
 const uri='/js/tool-shapes.js?v=d3172e087d'+(shapeAttempts++?'&retry=1':'');
 return toolsP=import(uri).then(m=>{makeTool=m.makeTool;breathe=m.breathe;queueMicrotask(resume355)})
  .catch(e=>{toolsP=null;console.warn('dougu shapes',e)});
}
addEventListener('online',()=>{
 if(makeTool||shapeAttempts>=2)return;
 loadShapes()
});
const vrmOf = () => { const A = QW().AOI; return A && (A.vrm || A.m?.vrm) || null; };
const rootOf = () => { const A = QW().AOI; return A && (A.root || A.m?.root || vrmOf()?.scene) || null; };

/* 身につける道具を一度だけ作る（透過の屈折は町全体の描き直しを呼ぶので、薄い透けに置きかえる） */
function buildWorn(k) {
  if (S.worn[k] || !makeTool) return S.worn[k];
  const t = TK[k], g = makeTool(k), box = new THREE.Box3().setFromObject(g), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  g.traverse(o => { if (!o.isMesh) return; o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; const ms = [].concat(o.material);
    ms.forEach((m, i) => { if (m && m.transmission > 0) { const n = m.clone(); n.transmission = 0; n.opacity = .3; n.transparent = true; n.depthWrite = false; if (Array.isArray(o.material)) o.material[i] = n; else o.material = n; } }); });
  const holder = new THREE.Group(), inner = new THREE.Group(); inner.add(g); g.position.sub(c); holder.add(inner);
  const s = t.w / Math.max(1e-3, Math.max(sz.x, sz.z)); inner.scale.setScalar(s); if (t.ry) inner.rotation.y = t.ry;
  holder.visible = false; holder.userData = { t, inner, s };
  S.worn[k]=holder;
  window.dispatchEvent(new CustomEvent("ml-tool-built",{detail:{key:k}}));
  return holder;
}
/* 骨につける（2026-12-18 本人「全ての道具を碧の大きさに自然にマッチするように」）：
   頭の道具は頭の骨の向きに合わせ、横を向いてもついてくる。ダイヤルは首から下げ、ランタンは右手で提げ、グローブは両手にはめる */
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3();
const boneOf = (vrm, n) => vrm.humanoid?.getRawBoneNode?.(n) || vrm.humanoid?.getBoneNode?.(n) || null;
/* 手袋：碧の手の面をわずかにふくらませて写し、同じ骨で動かす */
let GLV = null, glvQ = 0;
function gloveSkins(vrm) {
  if (GLV?.vrm === vrm) return GLV; GLV = { vrm, parts: [] }; let src = null, mat = null;
  vrm.scene.traverse(o => { const n = [].concat(o.material || [])[0]?.name || ''; if (o.isSkinnedMesh && /Body/.test(n) && /SKIN/i.test(n)) src = o; });
  S.worn.glove?.traverse(o => { if (!mat && o.isMesh && o.material?.color && !o.material.userData.fl) mat = o.material; }); if (!src || !mat) return GLV;
  const base = mat.clone(); base.vertexColors = false; base.side = THREE.DoubleSide; base.transparent = false; base.opacity = 1;
  const g = src.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, ix = g.index, want = new Set();
  for (const sd of ['right', 'left']) boneOf(vrm, sd + 'Hand')?.traverse(b => want.add(b));
  const on = src.skeleton.bones.map(b => want.has(b)), map = new Map(), p = [], n = [], si = [], sw = [], out = [];
  const ok = i => { let w = 0; for (let k = 0; k < 4; k++) if (on[SI.getComponent(i, k)]) w += SW.getComponent(i, k); return w > .45; };
  const add = i => { if (!map.has(i)) { map.set(i, p.length / 3); p.push(P.getX(i) + N.getX(i) * .0015, P.getY(i) + N.getY(i) * .0015, P.getZ(i) + N.getZ(i) * .0015); n.push(N.getX(i), N.getY(i), N.getZ(i)); for (let k = 0; k < 4; k++) { si.push(SI.getComponent(i, k)); sw.push(SW.getComponent(i, k)); } } return map.get(i); };
  for (let i = 0, c = ix ? ix.count : P.count; i < c; i += 3) { const t = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); if (t.every(ok)) out.push(...t.map(add)); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); G.setIndex(out);
  const k = new THREE.SkinnedMesh(G, base); k.frustumCulled = false; k.position.copy(src.position); k.quaternion.copy(src.quaternion); k.scale.copy(src.scale); src.parent.add(k); k.updateMatrixWorld(true); k.bind(src.skeleton, src.bindMatrix); k.visible = false; GLV.parts.push(k);
  return GLV;
}
/* ダイヤルの首ひも：胸の面に沿って左右から下りる */
function cord(h, s) {
  if (h.userData.cord) return; const m = new THREE.MeshStandardMaterial({ color: 0x1c2226, roughness: .6 }), g = new THREE.Group(), t = h.userData.t;
  for (const x of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[x * .052, .255, -.145], [x * .06, .2, -.075], [x * .045, .12, -.022], [x * .02, .07, -.004], [0, .047, 0]].map(a => new THREE.Vector3(...a))); const o = new THREE.Mesh(new THREE.TubeGeometry(c, 28, .0016, 6), m); o.frustumCulled = false; g.add(o); }
  h.add(g); h.userData.cord = g;
}
function attach(k) {
  const vrm = vrmOf(), root = rootOf(), h = buildWorn(k); if (!vrm || !root || !h) return false;
  const t = h.userData.t, bone = boneOf(vrm, t.b) || boneOf(vrm, 'chest'); if (!bone) return false;
  root.updateWorldMatrix(true, true); const rs = root.getWorldScale(new THREE.Vector3()).y || 1; bone.getWorldScale(_s);
  bone.add(h); h.scale.setScalar(rs / Math.max(1e-3, _s.y)); h.quaternion.identity();
  h.position.set(...t.o).multiplyScalar(h.scale.x);
  if (k === 'glasses') { const l = boneOf(vrm, 'leftEye'), r = boneOf(vrm, 'rightEye'); if (l && r) { l.getWorldPosition(_v).add(r.getWorldPosition(_w0)).multiplyScalar(.5); bone.worldToLocal(_v); h.position.set(0, _v.y - .002 * h.scale.x, _v.z + t.o[2] * h.scale.x); } }
  if (k === 'dial') cord(h);
  if (k === 'glove') { const g = gloveSkins(vrm); h.userData.inner.visible = !g.parts.length; for (const p of g.parts) p.visible = true; }
  h.userData.bone = bone; h.userData.root = root; h.visible = true; S.wearT = 0;
  if (t.up) hang(h);
  return true;
}
const _w0 = new THREE.Vector3(), _w1 = new THREE.Vector3();
/* ランタン：持ち手の木を、右手の指の付け根と中の関節のあいだに置き、いつもまっすぐ下げる */
function hang(h) {
  const { root, t } = h.userData, vrm = vrmOf(), a = vrm && boneOf(vrm, 'rightMiddleProximal'), b = vrm && boneOf(vrm, 'rightMiddleIntermediate'); if (!h.parent) return;
  h.parent.getWorldQuaternion(_pq); root.getWorldQuaternion(_rq); h.quaternion.copy(_pq.invert().multiply(_rq));
  if (!a || !b) return; const rs = root.getWorldScale(_s).y || 1;
  a.getWorldPosition(_w0).lerp(b.getWorldPosition(_w1), .5).add(_w1.set(...t.o).multiplyScalar(rs).applyQuaternion(_rq)); h.position.copy(h.parent.worldToLocal(_w0));
}
function detach(k) { QW().AOI?.m?.tool?.(null); const h = S.worn[k]; if (k === 'glove' && GLV) for (const p of GLV.parts) p.visible = false; if (h) { h.visible = false; h.parent && h.parent.remove(h); } }

/* ---------- 町での見え方 ---------- */
const BEE = '0 .55 0 0 0  0 .2 .8 0 0  .35 .35 .6 0 0  0 0 0 1 0';   /* lens-sight.js と同じ（qfunc/senses.json の honeybee・uv） */
let beeSvg = null;
const canvas = () => QW().renderer?.domElement;
function beeOn() {
  const ik = QW().ikimono; if (ik && ik.state && ik.state.id) try { ik.go(ik.state.id); } catch (e) { }
  if (!beeSvg) { beeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); beeSvg.setAttribute('width', 0); beeSvg.setAttribute('height', 0); beeSvg.style.position = 'absolute';
    beeSvg.innerHTML = '<filter id="dgBee" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + BEE + '"/></filter>'; document.body.appendChild(beeSvg); }
  const c = canvas(); if (c) c.classList.add('dgBee');   /* 生き物の目の部品が毎こま style.filter を消すので、!important の組で掛ける */
}
function beeOff() { const c = canvas(); if (c) c.classList.remove('dgBee'); }
function lensCtx() { const q = QW(); return { renderer: q.renderer, scene: q.scene, camera: q.camera, canvas: q.renderer?.domElement, say: () => { } }; }
let bell = null;
async function ring() {
  const q = QW(); if (!q.WAVE) return;
  try { if (!bell) { const m = await import('../../app/bell.js?v=k1'); bell = new m.BellSynth(); } bell.resume();
    const tw = q.KURA?.tower, cp = q.camera?.position, dist = tw && cp ? Math.hypot(tw.position.x - cp.x, tw.position.z - cp.z) : 0;
    bell.sequence([0, 7, 14], { dist }); } catch (e) { console.warn('dougu bell', e); }
  try { q.WAVE.start(); } catch (e) { }
}
/* 太陽：見る人の町の緯度経度で、今日の日の出から日の入りまで（sunpos.js と同じ式） */
let sunAzEl = null, sunDir = null; import('../sunpos.js?v=1qv').then(m => { sunAzEl = m.sunAzEl; sunDir = m.sunDir; }).catch(() => { });
let sunL = null;
function findSun() { if (sunL && sunL.parent) return sunL; let best = null; QW().scene?.traverse(o => { if (o.isDirectionalLight && (!best || o.intensity > best.intensity)) best = o; }); return sunL = best; }
function dayRange() { const d = new Date(), base = new Date(d.getFullYear(), d.getMonth(), d.getDate()); let a = 6, b = 17; if (sunAzEl) { let up = null, dn = null; for (let m = 240; m <= 1200; m += 5) { const e = sunAzEl(CFG.lat, CFG.lon, new Date(base.getTime() + m * 6e4)).el; if (e > 0 && up === null) up = m; if (e > 0) dn = m; } if (up !== null) { a = up / 60; b = dn / 60; } } return { base, a, b }; }
function dialOn() { const r = dayRange(); S.sweep = { ...r, t0: performance.now(), dur: RM ? 1 : 7000 }; }
const hhmm = h => `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;

/* ランタン（明治の地図のない町）：足もとの高さの線。chikei.json（国土地理院 DEM5A を 25 m 格子に）から */
let GRID = null; fetch(new URL('../../../kit/chikei.json', BASE)).then(r => r.ok ? r.json() : null).then(j => { GRID = j; }).catch(() => { });
function elevAt(x, z) { const G = GRID; if (!G) return null; const fx = (x - G.x0) / G.s, fz = (z - G.z0) / G.s, i = Math.floor(fz), j = Math.floor(fx);
  if (i < 0 || j < 0 || i >= G.nz - 1 || j >= G.nx - 1) return null; const A = G.abs, a = A[i][j], c = A[i][j + 1], e = A[i + 1][j], f = A[i + 1][j + 1]; if (a == null || c == null || e == null || f == null) return null;
  const u = fx - j, v = fz - i; return ((a * (1 - u) + c * u) * (1 - v) + (e * (1 - u) + f * u) * v) / 10; }
let LM = null;
function lanternMesh() {
  if (LM) return LM; const N = 72, R = 90, geo = new THREE.PlaneGeometry(R * 2, R * 2, N, N); geo.rotateX(-Math.PI / 2);
  geo.setAttribute('el', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count), 1));
  const U = { k: { value: 0 }, here: { value: 0 }, c: { value: new THREE.Vector2() }, t: { value: 0 }, iv: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false,
    vertexShader: 'attribute float el; varying float vE; varying vec3 vW; void main(){ vE = el; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float k, here, t, iv; uniform vec2 c; varying float vE; varying vec3 vW;
      void main(){ float d = distance(vW.xz, c); float fade = (1. - smoothstep(30., 86., d)) * k; if (fade < .002) discard;
        float e = vE / iv, fw = max(fwidth(e), 1e-4), cf = fract(e), dl = min(cf, 1. - cf), c1 = 1. - smoothstep(fw * .5, fw * 1.8, dl), h5 = abs(fract(e / 4. + .5) - .5) * 4., c5 = 1. - smoothstep(fw * .8, fw * 2.8, h5);
        float low = clamp((here - vE) / (iv * 6.), 0., 1.); float pool = exp(-d * d / 160.) * .35;
        vec3 col = vec3(1., .8, .55) * max(c1 * .6, c5) + vec3(.45, .72, 1.) * low * .5;
        float a = max(max(c1 * .6, c5 * .95), low * .35) + pool * .3; col += vec3(1., .86, .62) * pool * .6;
        gl_FragColor = vec4(col, clamp(a, 0., 1.) * fade); }` });
  LM = new THREE.Mesh(geo, mat); LM.frustumCulled = false; LM.renderOrder = 8; LM.visible = false; LM.userData = { U, cx: NaN, cz: NaN };
  return LM;
}
function lanternPlace(ax, ay, az) {
  const m = lanternMesh(), U = m.userData; if (Math.hypot(ax - U.cx, az - U.cz) < 18) return; U.cx = ax; U.cz = az;
  const here = elevAt(ax, az); U.ok = here != null; if (here == null) return;
  const P = m.geometry.attributes.position, E = m.geometry.attributes.el, base = m.geometry.userData.b || (m.geometry.userData.b = Float32Array.from(P.array));
  let lo = 1e9, hi = -1e9; for (let i = 0; i < P.count; i++) { const x = base[i * 3] + ax, z = base[i * 3 + 2] + az, e = elevAt(x, z), v = e == null ? here : e; E.array[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; P.array[i * 3 + 1] = ay + .32 + (v - here); }
  const iv = hi - lo < 2.5 ? .25 : hi - lo < 6 ? .5 : 1; U.U.iv.value = iv; if (S.liv !== iv) { S.liv = iv; if (S.cur === 'lantern' && !S.ar) setLn(say(LN.lantern), say(SH.lantern)); }
  P.needsUpdate = true; E.needsUpdate = true; m.position.set(ax, 0, az); U.U.here.value = here; U.U.c.value.set(ax, az);
}

/* ---------- 選ぶ ---------- */
let lensOn = false;
function effectOn(k) {
  const q = QW();
  if (k === 'glasses') beeOn();
  else if (k === 'phones') { if (q.WAVE) ring(); else if (window.QLens) { lensOn = true; QLens.use('hear-bat', lensCtx()); } }
  else if (k === 'dial') dialOn();
  else if (k === 'lantern') { if (!q.meiji) { const m = lanternMesh(); if (!m.parent) q.scene?.add(m); m.userData.cx = NaN; } }
  else if (k === 'glove') { if (window.QLens) { lensOn = true; QLens.use('touch-ground', lensCtx()); } }
}
function effectOff(k) {
  if (k === 'glasses') beeOff();
  if (k === 'phones') { try { QW().WAVE?.stop(); bell?.stop(); } catch (e) { } }
  if (k === 'dial') { S.sweep = null; S.sunBack = 1; }
  if (lensOn && (k === 'phones' || k === 'glove')) { lensOn = false; try { QLens.use('none'); } catch (e) { } }
}
function render() {
  for (const b of shelf.children) b.setAttribute('aria-pressed', String(b.dataset.k === S.cur));
  const k = S.cur; IN.hint.textContent = k ? '' : (shelf.querySelector('.used') ? '' : (HINT[CFG.main] || ''));
  IN.b.textContent = k ? TK[k].name : ''; setLn(k ? say(LN[k]) : '', k ? say(SH[k]) : ''); IN.q.textContent = k ? say(Q[k]) : '';
  IN.cam.hidden = !(k && TOUCH && navigator.mediaDevices?.getUserMedia) || S.ar;
}
let waitingForRig=false;let pendingWear=0,wearSerial=0;
function cancelWear(){waitingForRig=false;clearTimeout(pendingWear);pendingWear=0;wearSerial++}
function recoverWear(k){
 const kob=QW().AOI?.m;if(kob?.tool){cancelWear();kob.tool(k);return}if(!QW().AOI?.m?.vrm){cancelWear();pendingWear=setTimeout(()=>{if(S.cur===k)recoverWear(k)},300);return}   /* 2026-12-28 道具は、道の先のこびっとが頭の上にかかげる */
 cancelWear();
 const serial=wearSerial;
 let attempt=0;
 function tryWear(){
  if(serial!==wearSerial||S.cur!==k||document.hidden)return;
  const h=S.worn[k];
  if(h?.parent&&h.parent===h.userData?.bone&&h.visible)return;
  if(makeTool&&attach(k))return;waitingForRig=!!makeTool&&(!vrmOf()||!rootOf());
  if(attempt++<30)pendingWear=setTimeout(tryWear,Math.min(1000,60*attempt));
 }
 if(makeTool)tryWear();else loadShapes().then(tryWear)
}
addEventListener('pagehide',cancelWear);
addEventListener('pageshow',e=>{if(e.persisted)resume355()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelWear();else resume355()});
function pick(k) {
  cancelWear();
  const prev = S.cur; if (prev) { effectOff(prev); detach(prev); }
  S.cur = prev === k ? null : k;
  shelf.querySelector(`[data-k="${k}"]`)?.classList.add('used'); shelf.querySelectorAll('.dg').forEach(b => b.classList.add('used'));
  if (S.cur) { effectOn(S.cur); recoverWear(S.cur); try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } }
  render(); if (S.ar) AR.mode(S.cur);
}
shelf.addEventListener('click', e => { const b = e.target.closest('.dg'); if (b) pick(b.dataset.k); });
['pointerdown', 'touchstart', 'mousedown', 'wheel'].forEach(t => { shelf.addEventListener(t, e => e.stopPropagation(), { passive: true }); info.addEventListener(t, e => e.stopPropagation(), { passive: true }); });
window.DouguPick = pick; window.__dg = { S, lm: () => LM, grid: () => GRID, elevAt };

/* ---------- 毎こま（描く直前に。町の本体の更新のあとで効かせる） ---------- */
const _w = new THREE.Vector3(), _rq = new THREE.Quaternion(), _pq = new THREE.Quaternion();
let hooked = false, savedCamY = null, last = performance.now();
function hook() {
  const sc = QW().scene; if (!sc || hooked) return; hooked = true;
  const b0 = sc.onBeforeRender, a0 = sc.onAfterRender;
  sc.onBeforeRender = function (r, s, cam) { try { b0 && b0.apply(this, arguments); } catch (e) { } try { before(cam); } catch (e) { console.warn('dougu', e); } };
  sc.onAfterRender = function (r, s, cam) { if (savedCamY !== null && cam) { cam.position.y = savedCamY; cam.updateMatrixWorld(); savedCamY = null; } try { a0 && a0.apply(this, arguments); } catch (e) { } };
}
function before(cam) {
  const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; const q = QW(), k = S.cur;
  if(waitingForRig&&k&&k===S.cur&&!document.hidden&&vrmOf()&&rootOf())recoverWear(k);
  if (breathe && k && S.worn[k]?.visible) breathe(now / 1000);
  if (!GLV && !glvQ && S.worn.glove && vrmOf()) { glvQ = 1; idle(() => { const g = gloveSkins(vrmOf()); if (g.parts[0]) q.renderer.compileAsync?.(g.parts[0], q.camera, q.scene)?.catch?.(() => { }); }, 1500); }   /* 手袋は押す前に用意する */
  const h = k && S.worn[k]; if (h && h.visible) { S.wearT = Math.min(1, S.wearT + dt / .28); const e = 1 - Math.pow(1 - S.wearT, 3); h.userData.inner.scale.setScalar(h.userData.s * (.4 + .6 * e)); h.userData.inner.position.y = (1 - e) * .06;
    if (h.userData.t.up && h.parent) hang(h); }
  /* ダイヤル：太陽を動かす */
  const L = (k === 'dial' || S.sunBack) && findSun();
  if (L && sunDir) {
    if (!S.sunOff) S.sunOff = L.position.clone().sub(L.target.position);
    if (k === 'dial' && S.sweep) { const w = S.sweep, p = Math.min(1, (now - w.t0) / w.dur), hr = w.a + (w.b - w.a) * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
      const d = sunDir(CFG.lat, CFG.lon, new Date(w.base.getTime() + hr * 36e5), 3); const len = S.sunOff.length(); L.position.copy(L.target.position).addScaledVector(_w.set(d.x, d.y, d.z).normalize(), len);
      if (Math.floor(now / 120) !== S.lastClk) { S.lastClk = Math.floor(now / 120); IN.ln.textContent = `今日の ${hhmm(hr)}。${p < 1 ? '太陽が動き、影の向きが回る。' : '日の入り。影は東へ長く伸びた。'}`; } }
    else if (S.sunBack) { L.position.copy(L.target.position).add(S.sunOff); S.sunOff = null; S.sunBack = 0; }
  }
  /* ぼうし：子どもの目の高さ（歩いているときだけ） */
  S.hatK += ((k === 'hat' && q.mode === 'walk' ? 1 : 0) - S.hatK) * Math.min(1, dt * 5);
  if (S.hatK > .002 && cam) { savedCamY = cam.position.y; cam.position.y -= (CFG.eye - 1.0) * S.hatK; cam.updateMatrixWorld(); }
  /* ランタン */
  if (q.meiji) { const U = q.meiji.mesh?.material?.uniforms; S.lanternK += ((k === 'lantern' ? 1 : 0) - S.lanternK) * Math.min(1, dt * 3); if (U) U.k.value = S.lanternK > .002 ? Math.max(U.k.value * S.lanternK, S.lanternK * .9) : 0; }   /* 渋谷：明治の川は、ランタンを手にしたときだけ（HP「じかんランタンを手に立ち止まると」） */
  else if (LM) { const U = LM.userData.U; U.k.value += ((k === 'lantern' ? 1 : 0) - U.k.value) * Math.min(1, dt * 3); U.t.value += dt;
    if (k === 'lantern') { const r = rootOf(); if (r) { r.getWorldPosition(_w); lanternPlace(_w.x, _w.y, _w.z); } } LM.visible = U.k.value > .003 && !!LM.userData.ok; }
}

/* ---------- 起動：町が出てから、手のすいた間に道具の形と描き方を用意する（押した瞬間に組まない） ---------- */
const idle = (f, t) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: t }) : setTimeout(f, Math.min(t, 600)));
/* 町は出てから数秒、建物や木を読み込んで重い。その間に道具の用意を重ねると、さらに重くなる。
   こまの間が 0.05 秒より短い状態が 0.2 秒続いたら（落ちついたら）用意を始める。安定しない場合は1.2秒経過後の次の描画で始める */
const settled = () => new Promise(res => { let ok = 0, last = 0; const t0 = performance.now();
  const f = t => { if (last) ok = (t - last < 50) ? ok + (t - last) : 0; last = t; const sora = QW().mode === 'sky'; if (ok >= (sora ? 600 : 200) || t - t0 >= (sora ? 15000 : 1200)) res();   // 12-31：空の地図では道具は使わないので、町の組み立てが落ちつくまで待つ（シェーダの組み立ての列を取り合わない）
    else requestAnimationFrame(f); }; requestAnimationFrame(f); });
const turn374=async()=>{
  if(document.hidden)await new Promise(ok=>requestAnimationFrame(ok));
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
  else await new Promise(ok=>setTimeout(ok,0));
  while(document.hidden)await new Promise(ok=>requestAnimationFrame(ok));
};
/* 12-31：音の器を作るあいだ主の処理が止まる（混んだ端末で 1〜3 秒）。地図を見ているあいだは作らず、町に降りて落ちついてから作る */
const aruku = f => { const m = QW().mode; if (m && !/^(boot|sky|descend)$/.test(m)) setTimeout(f, 2500); else setTimeout(() => aruku(f), 500); };
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
(function wait() {
  const q = QW(); if (!q.ready || !q.scene || !q.renderer) { setTimeout(wait, 250); return; }
  hook(); render();
  const resumeWarm355=async()=>{
    if (!makeTool) return;
    const tmp = new THREE.Scene();
    let deadline374=0;
    for(const t of T){
      if(!S.worn[t.k]&&(document.hidden||t.k==='glove'||performance.now()>=deadline374)){
        await turn374();
        deadline374=performance.now()+8;
      }
      const h=buildWorn(t.k); if(!h.parent){h.visible = true; tmp.add(h);} } if (!q.meiji) { await nextFrame(); const m = lanternMesh(); if(!m.parent){m.visible=true;tmp.add(m);} }
    try { await q.renderer.compileAsync(tmp, q.camera, q.scene); } catch (e) { }
    for (const t of T) { const h = S.worn[t.k]; if(h.parent===tmp){tmp.remove(h);h.visible=false;} } if(LM&&LM.parent===tmp){tmp.remove(LM);LM.visible=false;if(S.cur==="lantern"){q.scene.add(LM);}}
    if (S.cur) recoverWear(S.cur);
    // Optional warmup only after all six drawings, in an idle visible tab.
    const optional377=()=>{
      if(document.hidden||window.__dgAC||S.cur||window.__mlEquipment?.models!==6||navigator.scheduling?.isInputPending?.())return;
    /* 音の道具（ききみみ・さわれる）は押したときに音の器を作る。ページで最初の一つは作るのが重い（0.2〜0.6 秒）ので、鳴らさない器を一つ先に作っておく */
    try { if (!window.__dgAC) { const A = window.AudioContext || window.webkitAudioContext; if (A) window.__dgAC = new A(); } } catch (e) { }
    };
    if(window.requestIdleCallback)aruku(()=>setTimeout(()=>window.requestIdleCallback(optional377),1200));
    /* 川越：鐘の色の戻りの描き方も先に組む（WAVE の材質の差しかえを、押す前に一度だけ） */
    /* 川越：鐘の音の器（AudioContext）は作るのに 0.1 秒ほどかかるので、手のすいた間に先に作っておく（鳴らすのは押したときだけ） */
    if (q.WAVE && !bell) aruku(() => idle(async () => { try { const m = await import('../../app/bell.js?v=k1'); if (!bell) bell = new m.BellSynth(); } catch (e) { } }, 800));
    if (q.WAVE && !q.WAVE._dg) { q.WAVE._dg = 1; idle(async () => { try { if(!q.WAVE.on&&S.cur!=="phones"){q.WAVE.start(); q.WAVE.stop();} const r = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 8), new THREE.MeshBasicMaterial({ color: '#8fb6dc', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); r.position.y = -999; const parent=q.scene;
      const cleanup=()=>{parent.remove(r);r.geometry.dispose();r.material.dispose()};
      let compiled=false;
      try{parent.add(r);await q.renderer.compileAsync(parent,q.camera);compiled=true}
      finally{if(compiled)setTimeout(cleanup,1500);else cleanup()} } catch (e) { } }, 800); }
    /* レンズの中身は先に読んでおく（キャッシュに） */
    ['touch', 'hear'].forEach(n => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = new URL('../../qlens/lens-' + n + '.js?v=14', BASE).href; document.head.appendChild(l); });
    if (TOUCH) { const s = document.createElement('script'); s.src = BASE + 'qgui.js?v=20261126a'; document.head.appendChild(s); }
  };
  loadShapes().then(settled).then(()=>{warm355=resumeWarm355;if(makeTool)resume355();else if(navigator.onLine!==false)loadShapes()});
})();
/* 生き物の目・空・飛ぶ・パネルのあいだは道具を隠さない（押せば戻れるように）。ただし 3D 地図（空）では見え方の道具を外す */
let lastMode = '';
/* 左上の小さな地図（渋谷ほか）と説明が重ならないよう、地図があればその下へ */
let infoTop = -1;
function placeInfo() { if (S.ar) { if (infoTop !== -1) { info.style.top = ''; infoTop = -1; } return; }
  const mm = document.getElementById('qMini'); let y = 0;
  if (mm && mm.offsetParent !== null) { const r = mm.getBoundingClientRect(); if (r.width > 0 && r.left < 320 && r.top < 260) y = Math.round(r.bottom + 30); }
  if (y !== infoTop) { infoTop = y; info.style.top = y ? y + 'px' : ''; } }
setInterval(() => { placeInfo(); const m = QW().mode || ''; if (m !== lastMode) { lastMode = m; document.body.classList.toggle('dgHideAll', m === 'sky' || m === 'descend' || m === 'boot'); } }, 400);

/* ---------- 外の景色で使う（カメラ）。押したときだけ許可を求める。映像・音・位置は端末の中だけ（送らない・残さない） ---------- */
const AR = (() => {
  const box = document.createElement('div'); box.id = 'dgAR'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '外の景色で使う');
  box.innerHTML = '<video playsinline muted autoplay></video><canvas class="v"></canvas><canvas class="o"></canvas><button id="dgARx" type="button" aria-label="町へもどる">×</button>';
  document.body.appendChild(box);
  const video = box.querySelector('video'), cv = box.querySelector('canvas.v'), ov = box.querySelector('canvas.o'), o2 = ov.getContext('2d');
  let gl = null, prog = null, tex = null, U = {}, stream = null, mic = null, an = null, buf = null, raf = 0, mode = null, t0 = 0, geoId = null, here = null, head = null, pitch = null, rings = [], lastOn = 0, base = 0, touches = [], tAc = null;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 sc,of,res;uniform int m;uniform vec4 R[6];uniform float time;
   vec3 S(vec2 u){return texture2D(t,u*sc+of).rgb;}
   void main(){vec2 u=v;vec3 c;
    if(m==1){vec2 d=vec2(1./res.x,1./res.y)*res.y/520.;c=vec3(0.);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)c+=S(u+vec2(float(i),float(j))*d);c/=25.;
      c=vec3(.55*c.g,.2*c.g+.8*c.b,.35*c.r+.35*c.g+.6*c.b);}
    else{c=S(u);}
    if(m==2){float l=dot(c,vec3(.299,.587,.114));vec3 gy=vec3(l)*vec3(.6,.64,.72);float ins=0.;vec2 a=vec2(res.x/res.y,1.);
      for(int i=0;i<6;i++){vec4 r=R[i];if(r.w<=0.)continue;float d=distance(u*a,r.xy*a);ins=max(ins,(1.-smoothstep(r.z-.04,r.z+.01,d))*r.w);}
      c=mix(gy,c*1.08,ins);}
    if(m==4){c*=.78;}
    gl_FragColor=vec4(c,1.);}`;
  function initGL() {
    if (gl) return true; gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false }); if (!gl) return false;
    const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    ['t', 'sc', 'of', 'res', 'm', 'R', 'time'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return true;
  }
  function size() { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; cv.width = Math.round(w * d * .75); cv.height = Math.round(h * d * .75); ov.width = Math.round(w * d); ov.height = Math.round(h * d); o2.setTransform(d, 0, 0, d, 0, 0); }
  /* 町の描画は止める（カメラのあいだ、電池と熱を守る） */
  let r0 = null; function pauseTown(on) { const R = QW().renderer; if (!R) return; if (on && !r0) { r0 = R.render; R.render = function () { }; } else if (!on && r0) { R.render = r0; r0 = null; } }
  function needs(m) { return { mic: m === 'phones', geo: m === 'lantern', ori: m === 'dial' || m === 'lantern' }; }
  function askOri() { try { const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') return D.requestPermission().catch(() => 'denied'); } catch (e) { } return Promise.resolve('granted'); }
  function onOri(e) { const h = typeof e.webkitCompassHeading === 'number' ? e.webkitCompassHeading : (e.absolute && e.alpha != null ? (360 - e.alpha) % 360 : null); if (h != null) head = h; if (e.beta != null) pitch = e.beta; }
  let oriOn = false; function startOri() { if (oriOn) return; oriOn = true; addEventListener('deviceorientationabsolute', onOri); addEventListener('deviceorientation', onOri); }
  function stopOri() { oriOn = false; removeEventListener('deviceorientationabsolute', onOri); removeEventListener('deviceorientation', onOri); head = pitch = null; }
  async function startMic() { if (mic) return; const g = window.qg; const s = g ? await g.mic() : await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).catch(() => null); if (!s) return; mic = s;
    tAc = tAc || new (window.AudioContext || window.webkitAudioContext)(); tAc.resume && tAc.resume(); const src = tAc.createMediaStreamSource(s); an = tAc.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .2; src.connect(an); buf = new Float32Array(an.fftSize); base = 0; }
  function stopMic() { if (mic) { mic.getTracks().forEach(t => t.stop()); mic = null; } an = null; }
  function startGeo() { if (geoId != null || !navigator.geolocation) return; geoId = navigator.geolocation.watchPosition(p => { const c = p.coords, kx = 111320 * Math.cos(CFG.lat0 * Math.PI / 180);
      here = { x: (c.longitude - CFG.lon0) * kx, z: -(c.latitude - CFG.lat0) * 110980 }; drawMap.key = ''; }, () => { here = null; }, { enableHighAccuracy: true, maximumAge: 4000, timeout: 15000 }); }
  function stopGeo() { if (geoId != null) navigator.geolocation.clearWatch(geoId); geoId = null; here = null; }
  async function open() {
    if (S.ar) return; const m = S.cur; const nd = needs(m); const oriP = nd.ori ? askOri() : null;   /* 向きの許可は押した手の中で */
    const g = window.qg; const s = g ? await g.cam() : await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).catch(() => null);
    if (!s) { IN.ln.textContent = 'カメラを使わないときは、この町で同じ道具を。'; return; }
    if (!initGL()) { s.getTracks().forEach(t => t.stop()); return; }
    stream = s; video.srcObject = s; try { await video.play(); } catch (e) { }
    S.ar = true; document.body.classList.add('dgAR'); pauseTown(true); size(); t0 = performance.now(); render();
    if (oriP) oriP.then(r => { if (r === 'granted') startOri(); });
    mode = null; AR.mode(m); loop();
  }
  function close() { if (!S.ar) return; S.ar = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; stopMic(); stopGeo(); stopOri(); rings = []; touches = [];
    document.body.classList.remove('dgAR'); pauseTown(false); render(); }
  box.querySelector('#dgARx').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });
  addEventListener('resize', () => { if (S.ar) size(); });
  /* さわれるグローブ：触れた所の明るさの細かさ（ざらつき）を、音と振動に */
  const smp = document.createElement('canvas'); smp.width = 96; smp.height = 96; const sx = smp.getContext('2d', { willReadFrequently: true });
  function rough(px, py) { try { const vw = video.videoWidth, vh = video.videoHeight; if (!vw) return .5; const W = innerWidth, H = innerHeight, s = Math.max(W / vw, H / vh), ox = (W - vw * s) / 2, oy = (H - vh * s) / 2;
      const vx = (px - ox) / s, vy = (py - oy) / s; sx.drawImage(video, vx - 24, vy - 24, 48, 48, 0, 0, 96, 96); const d = sx.getImageData(0, 0, 96, 96).data; let sum = 0, n = 0;
      for (let y = 1; y < 95; y += 2) for (let x = 1; x < 95; x += 2) { const i = (y * 96 + x) * 4, l = d[i] + d[i + 1] + d[i + 2], r = d[i + 4] + d[i + 5] + d[i + 6], b = d[i + 384] + d[i + 385] + d[i + 386]; sum += Math.abs(l - r) + Math.abs(l - b); n++; }
      return Math.min(1, sum / n / 90); } catch (e) { return .5; } }
  let lastTap = 0;
  function feel(e) { if (mode !== 'glove') { if (mode === 'phones' && !an) rings.push({ x: e.clientX / innerWidth, y: e.clientY / innerHeight, t: performance.now(), c: '#9bdcf0' }); return; }
    const now = performance.now(); if (now - lastTap < 60) return; lastTap = now; const r = rough(e.clientX, e.clientY); touches.push({ x: e.clientX, y: e.clientY, t: now, r });
    try { navigator.vibrate && navigator.vibrate(Math.round(4 + r * 22)); } catch (x) { }
    try { tAc = tAc || new (window.AudioContext || window.webkitAudioContext)(); tAc.resume && tAc.resume(); const n = tAc.createBufferSource(), L = Math.floor(tAc.sampleRate * .09), b = tAc.createBuffer(1, L, tAc.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2) * (i % Math.max(2, Math.round(40 - r * 36)) < 3 ? 1 : .25 + r * .5);
      const f = tAc.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + r * 3400; f.Q.value = 1.1; const gn = tAc.createGain(); gn.gain.value = .35; n.buffer = b; n.connect(f).connect(gn).connect(tAc.destination); n.start(); } catch (x) { } }
  ov.addEventListener('pointerdown', e => { ov.setPointerCapture(e.pointerId); feel(e); });
  ov.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') feel(e); });
  /* 音を聞く：音が立つたびに、画面の下（自分の耳の位置）から輪が広がる。速さは遅く見せた模式。高い音ほど青く、低い音ほど琥珀に */
  const fbin = new Uint8Array(512);
  function listen(now) { if (!an) return; an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; const rms = Math.sqrt(s / buf.length);
    base = base ? base * .985 + rms * .015 : rms; if (rms > Math.max(.012, base * 2.2) && now - lastOn > 260) { lastOn = now; an.getByteFrequencyData(fbin); let lo = 0, hi = 0; for (let i = 2; i < 24; i++) lo += fbin[i]; for (let i = 60; i < 300; i++) hi += fbin[i] / 12;
      rings.push({ x: .5, y: .98, t: now, c: hi > lo ? '#9bdcf0' : '#f2cf8c', a: Math.min(1, rms * 9) }); if (rings.length > 6) rings.shift(); } }
  /* ランタン：足もとの円に、高さの線（と渋谷は明治の川と低い土地）。北は向きのセンサーがあれば向きに合わせる */
  let MEI = null; function meijiPix() { if (MEI !== null) return MEI; MEI = false; const q = QW(); if (!q.meiji) return MEI; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); MEI = { d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, map: q.meiji.GU?.map?.value }; drawMap.key = ''; }; im.src = new URL('../../geo/meiji_lowland.webp?v=1', BASE).href; return MEI; }
  const drawMap = { key: '', segs: [], cells: [] };
  function buildMap() { if (!here) return; const key = Math.round(here.x / 3) + ',' + Math.round(here.z / 3) + (MEI ? 'm' : ''); if (key === drawMap.key) return; drawMap.key = key; const R = 70, st = 3.5, n = Math.round(R * 2 / st) + 1, E = [], segs = [], cells = [];
    for (let i = 0; i < n; i++) { E[i] = []; for (let j = 0; j < n; j++) E[i][j] = elevAt(here.x - R + j * st, here.z - R + i * st); }
    const h0 = elevAt(here.x, here.z); drawMap.h0 = h0; let mn = 1e9, mx = -1e9; for (const r of E) for (const v of r) if (v != null) { mn = Math.min(mn, v); mx = Math.max(mx, v); } const iv = mx - mn < 2.5 ? .25 : mx - mn < 6 ? .5 : 1;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) { const a = E[i][j], b = E[i][j + 1], c = E[i + 1][j + 1], d = E[i + 1][j]; if (a == null || b == null || c == null || d == null) continue;
      const lo = Math.ceil(Math.min(a, b, c, d) / iv), hi = Math.floor(Math.max(a, b, c, d) / iv); const P = [[j, i, a], [j + 1, i, b], [j + 1, i + 1, c], [j, i + 1, d]];
      for (let li = lo; li <= hi; li++) { const lv = li * iv; const pts = []; for (let e = 0; e < 4; e++) { const p = P[e], q2 = P[(e + 1) % 4]; if ((p[2] - lv) * (q2[2] - lv) < 0) { const f = (lv - p[2]) / (q2[2] - p[2]); pts.push([(p[0] + (q2[0] - p[0]) * f) * st - R, (p[1] + (q2[1] - p[1]) * f) * st - R]); } } if (pts.length >= 2) segs.push([pts[0], pts[1], li % 4 === 0]); }
      if (h0 != null && (a + c) / 2 < h0 - iv) cells.push([j * st - R, i * st - R, Math.min(1, (h0 - (a + c) / 2) / (iv * 6)), 0]); }
    if (MEI && MEI.map) { const M = MEI.map; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = here.x - R + j * st, z = here.z - R + i * st, u = M.x * x + M.y, v = M.z * z + M.w; if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const px = Math.floor(u * (MEI.w - 1)), py = Math.floor((1 - v) * (MEI.h - 1)), k = (py * MEI.w + px) * 4, r = MEI.d[k] / 255, g = MEI.d[k + 1] / 255; if (r > .45) cells.push([j * st - R, i * st - R, r, 2]); else if (g > .2) cells.push([j * st - R, i * st - R, g * .6, 1]); } }
    drawMap.segs = segs; drawMap.cells = cells; }
  function lanternDraw(W, H, now) { const cx = W / 2, cy = H * .74, rx = W * .48, ry = rx * .42, R = 70; o2.save();
    const g = o2.createRadialGradient(cx, cy, 0, cx, cy, rx); g.addColorStop(0, 'rgba(255,214,150,.3)'); g.addColorStop(.7, 'rgba(60,40,20,.18)'); g.addColorStop(1, 'rgba(255,214,150,0)'); o2.fillStyle = g; o2.beginPath(); o2.ellipse(cx, cy, rx, ry, 0, 0, 7); o2.fill();
    if (!here || drawMap.h0 == null) { o2.restore(); return false; }
    const hd = (head == null ? 0 : head) * Math.PI / 180, cs = Math.cos(hd), sn = Math.sin(hd);
    const P = (e, s) => { const n = -s, rt = e * cs - n * sn, fw = e * sn + n * cs; return [cx + rt / R * rx, cy - fw / R * ry]; };   /* e＝東 m・s＝南 m → 画面 */
    o2.beginPath(); o2.ellipse(cx, cy, rx, ry, 0, 0, 7); o2.clip();
    for (const c of drawMap.cells) { const [x, y] = P(c[0], c[1]); o2.fillStyle = c[3] === 2 ? `rgba(140,205,255,${.25 + .5 * c[2]})` : c[3] === 1 ? `rgba(130,170,235,${.18 * c[2] + .06})` : `rgba(115,175,255,${.16 * c[2]})`; o2.fillRect(x - 2.2, y - 1.4, 4.4, 2.8); }
    for (const s of drawMap.segs) { const a = P(s[0][0], s[0][1]), b = P(s[1][0], s[1][1]); o2.strokeStyle = s[2] ? 'rgba(255,220,160,1)' : 'rgba(255,214,150,.7)'; o2.lineWidth = s[2] ? 2.2 : 1.2; o2.beginPath(); o2.moveTo(a[0], a[1]); o2.lineTo(b[0], b[1]); o2.stroke(); }
    o2.restore(); o2.fillStyle = '#fff2dc'; o2.beginPath(); o2.arc(cx, cy, 3.5, 0, 7); o2.fill();
    const nn = P(0, -R * .94); o2.font = '600 13px "Shippori Mincho",serif'; o2.textAlign = 'center'; o2.fillStyle = 'rgba(238,245,251,.9)'; o2.fillText('北', nn[0], nn[1]);
    return true; }
  function dialDraw(W, H) { if (!sunAzEl) return; const s = sunAzEl(CFG.lat, CFG.lon, new Date()); o2.save(); o2.textAlign = 'center'; o2.font = '500 13px "Shippori Mincho",serif';
    if (head != null && pitch != null) { const fovH = 52, fovV = fovH * H / W; let da = ((s.az - head + 540) % 360) - 180; const camEl = pitch - 90; const x = W / 2 + da / fovH * W, y = H / 2 - (s.el - camEl) / fovV * H;
      const inV = x > 16 && x < W - 16 && y > 16 && y < H - 16; if (inV) { o2.strokeStyle = 'rgba(255,226,170,.95)'; o2.lineWidth = 1.4; o2.beginPath(); o2.arc(x, y, 26, 0, 7); o2.stroke(); o2.fillStyle = 'rgba(255,240,210,.95)'; o2.fillText(`太陽 高さ ${Math.round(s.el)}°`, x, y + 46); }
      else { const ex = Math.max(28, Math.min(W - 28, x)), ey = Math.max(90, Math.min(H - 150, y)); o2.fillStyle = 'rgba(255,226,170,.95)'; o2.beginPath(); o2.arc(ex, ey, 5, 0, 7); o2.fill(); o2.fillText(da > 0 ? '太陽は右' : '太陽は左', ex + (ex > W / 2 ? -40 : 40), ey + 4); }
      const sh = ((s.az + 180 - head + 540) % 360) - 180, ax = W / 2 + Math.sin(sh * Math.PI / 180) * 70, ay = H * .8 - Math.cos(sh * Math.PI / 180) * 30; o2.strokeStyle = 'rgba(238,245,251,.85)'; o2.lineWidth = 2; o2.beginPath(); o2.moveTo(W / 2, H * .8); o2.lineTo(ax, ay); o2.stroke(); o2.fillStyle = 'rgba(238,245,251,.9)'; o2.fillText('影の向き', W / 2, H * .8 + 24); }
    else { const dirs = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], nm = dirs[Math.round(s.az / 45) % 8]; o2.fillStyle = 'rgba(255,240,210,.95)'; o2.font = '500 15px "Shippori Mincho",serif'; o2.fillText(s.el > 0 ? `太陽はいま ${nm}・高さ ${Math.round(s.el)}°` : `太陽はいま 地平線の下（${nm}）`, W / 2, H * .78); }
    o2.restore(); }
  function loop() { raf = requestAnimationFrame(loop); const now = performance.now(), W = innerWidth, H = innerHeight;
    if (video.readyState >= 2 && video.videoWidth) { gl.viewport(0, 0, cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, tex);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); } catch (e) { }
      const va = video.videoWidth / video.videoHeight, ca = cv.width / cv.height; let sx = 1, sy = 1; if (va > ca) sx = ca / va; else sy = va / ca;
      gl.uniform2f(U.sc, sx, sy); gl.uniform2f(U.of, (1 - sx) / 2, (1 - sy) / 2); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.time, (now - t0) / 1000);
      gl.uniform1i(U.m, mode === 'glasses' ? 1 : mode === 'phones' ? 2 : mode === 'lantern' ? 4 : 0);
      if (mode === 'phones') { listen(now); const a = new Float32Array(24); rings = rings.filter(r => now - r.t < 7000); rings.slice(-6).forEach((r, i) => { const age = (now - r.t) / 1000; a.set([r.x, r.y, age * .22, Math.max(0, 1 - Math.max(0, age - 4) / 3)], i * 4); }); gl.uniform4fv(U.R, a); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    o2.clearRect(0, 0, W, H); /* 上の字は影で読ませる（帯や板は敷かない） */
    if (mode === 'phones') { const a = W / H; for (const r of rings) { const age = (now - r.t) / 1000, rad = age * .22 * H; if (age > 6) continue; o2.strokeStyle = r.c; o2.globalAlpha = Math.max(0, .8 - age / 7.5); o2.lineWidth = 1.2; o2.beginPath(); o2.arc(r.x * W, r.y * H, rad, 0, 7); o2.stroke(); } o2.globalAlpha = 1; }
    if (mode === 'glove') { touches = touches.filter(t => now - t.t < 900); for (const t of touches) { const age = (now - t.t) / 900; o2.strokeStyle = `rgba(155,220,240,${.9 * (1 - age)})`; o2.lineWidth = 1 + t.r * 2; o2.beginPath(); o2.arc(t.x, t.y, 10 + age * (20 + t.r * 40), 0, 7); o2.stroke(); } }
    if (mode === 'lantern') { meijiPix(); buildMap(); if (!lanternDraw(W, H, now) && now - t0 > 2500 && !drawMap.told) { drawMap.told = 1; IN.ln.textContent = here ? 'いまいる所は、この町の地図の外。町を歩くと、足もとに線が浮かぶ。' : '位置を使わないときは、この町の 3D で同じランタンを。'; } }
    if (mode === 'dial') dialDraw(W, H);
    if (mode === 'hat') { const y = H * .5; o2.strokeStyle = 'rgba(238,245,251,.55)'; o2.setLineDash([6, 8]); o2.lineWidth = 1; o2.beginPath(); o2.moveTo(24, y); o2.lineTo(W - 24, y); o2.stroke(); o2.setLineDash([]);
      o2.fillStyle = 'rgba(238,245,251,.92)'; o2.textAlign = 'center'; o2.font = '500 14px "Shippori Mincho",serif'; o2.fillText('スマホを胸の下、およそ 1 m の高さまで下げてみて', W / 2, y - 14); }
  }
  return {
    open, close,
    mode(m) { if (!S.ar) return; mode = m; const nd = needs(m); rings = []; touches = []; drawMap.told = 0; drawMap.key = '';
      if (nd.mic) startMic(); else stopMic(); if (nd.geo) startGeo(); else stopGeo(); if (nd.ori) { askOri().then(r => { if (r === 'granted') startOri(); }); } else stopOri();
      if (m) { const al = ({ glasses: 'ミツバチの色の幅の模式。赤い物は暗く沈み、細かい所はぼやける。', phones: '音が立つたび、輪が広がり、届いた所から色が戻る（速さは遅く見せた模式）。', dial: '今日のこの町の太陽の高さと向き。', lantern: here ? '' : '足もとの円に、高さの線が浮かぶ。', hat: '子どもの目の高さは、およそ 1 m。', glove: '景色に触れると、ざらつきが振動と音で返る（模式）。' })[m] || ''; const as = ({ glasses: 'ミツバチの目の色（模式）。赤は沈み、細部はぼやける。', phones: '音が立つと輪が広がり、色が戻る（模式）。', lantern: here ? '' : '足もとの円に、高さの線。' })[m]; setLn(al, as || al); }
    }
  };
})();
IN.cam.addEventListener('click', () => AR.open());
