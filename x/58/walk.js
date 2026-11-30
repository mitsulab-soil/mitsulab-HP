/* walk.js ── Qualia/world の島の中を歩く（2026-11-30 本人）
   ・地図と同じ 3D の島に降り、目の高さで歩く（押した所へ歩く／ドラッグで見回す／PC は W A S D・矢印も）。
   ・場所に着くと、その道具がひらく（はじまりの森と町では、感覚の道具 P と切り分け直す道具 M のどちらも選べる）。
   ・二つの島のあいだは、船着場のフェリーで渡る（フィジカルの島 → デジタルの島）。
   ・冒険：森で見えない色を三つ → 町で物語を三つ → 現島で町の記憶を三つ → 実際の町で確かめる。
     進み具合はこの端末の中（localStorage）だけ。個人の情報は取らない。区切りごとに、画面から目を上げる問いを一つ置く。
   ・島は描き起こした模式。実在の地形や縮尺ではない。 */
import * as THREE from "three";
const Q = window.__qw, I1 = window.ISLE1 || { n: "夢島", en: "YUMEJIMA" }, I2 = window.ISLE2 || { n: "現島", en: "UTSUTSUJIMA" };
const { S, cam, R, SP, HN, sepX, DX, SEA, TERR, MOB, RM } = Q;
const $ = id => document.getElementById(id);
const byS = id => SP.find(s => s.id === id);
const right = (x, z) => x > sepX(z) + DX / 2;
const EYE = 1.15, SPEED = 4.2;

/* ---- 文字と見た目 */
const css = document.createElement("style");
css.textContent = `
body.walk #pins,body.walk #isle2,body.walk #hint,body.walk #zoom,body.walk #card,body.walk #bHome,body.walk #bWalk,body.walk #tag{display:none!important}
#wHud{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 18px);z-index:30;display:none;max-width:calc(100vw - 340px);padding:8px 16px;border-radius:20px;color:#f1ede2;font:500 13px/1.5 "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 1px 8px rgba(0,20,28,.95);text-align:center}
#wHud b{font-weight:500;color:#ffe2a8;margin-right:6px}#wHud i{font-style:normal;display:inline-block;margin-left:8px;color:#bfeef6;transition:transform .2s}
body.walk #wHud,body.walk #wExit{display:block}
#wExit{position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:31;display:none;min-height:44px;padding:0 14px;border:0;background:none;color:#e8e4da;font:13px "Shippori Mincho",serif;text-shadow:0 1px 8px rgba(0,20,28,.95);cursor:pointer}
#wCard{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translate(-50%,12px);z-index:32;width:min(460px,calc(100vw - 32px));box-sizing:border-box;padding:16px 18px 14px;color:#f3efe4;font:500 14px/1.75 "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 1px 10px rgba(0,16,22,1),0 0 2px rgba(0,16,22,.9);opacity:0;pointer-events:none;transition:opacity .4s,transform .4s}
#wCard.on{opacity:1;transform:translate(-50%,0);pointer-events:none}#wCard.on button,#wCard.on a{pointer-events:auto}
#wCard h3{margin:0 0 4px;font-size:17px;font-weight:500;letter-spacing:.12em}#wCard p{margin:0 0 8px}#wCard small{display:block;opacity:.75;font-size:11.5px}
#wCard .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
#wCard button,#wCard a{min-height:44px;padding:0 16px;border:1px solid rgba(240,228,200,.6);border-radius:22px;background:none;text-shadow:0 1px 3px #000,0 0 10px rgba(0,10,14,.95);font-weight:600;color:#f7f1e2;font:inherit;font-size:13.5px;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}
#wCard .pri{border-color:#ffe2a8;color:#ffe9bd}
#wTags{position:fixed;inset:0;pointer-events:none;z-index:6}
#wTags span{position:absolute;left:0;top:0;transform:translate(-50%,-100%);color:#fff6e2;font:500 12.5px "Shippori Mincho",serif;letter-spacing:.2em;text-shadow:0 1px 8px rgba(0,20,28,1);white-space:nowrap;will-change:transform}
#wTags span small{display:block;text-align:center;font-size:9px;letter-spacing:.38em;opacity:.7;margin-top:2px;font-family:ui-sans-serif,system-ui}#wTags span.d{color:#bff4ff;font-family:ui-monospace,Menlo,monospace;letter-spacing:.12em;font-size:11.5px}
#wVeil{position:fixed;inset:0;z-index:8;pointer-events:none;opacity:0;background:repeating-linear-gradient(0deg,rgba(150,235,255,.10) 0 1px,transparent 1px 4px);mix-blend-mode:screen;transition:opacity .6s}
@media (max-width:767px){#wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 150px)}#wHud{top:calc(env(safe-area-inset-top,0px) + 76px);max-width:calc(100vw - 32px);font-size:12.5px}}
@media (prefers-reduced-motion:reduce){#wCard{transition:none}}`;
document.head.appendChild(css);
const hud = Object.assign(document.createElement("div"), { id: "wHud" }); hud.setAttribute("aria-live", "polite");
const exitB = Object.assign(document.createElement("button"), { id: "wExit", type: "button", textContent: "地図にもどる" });
const card = Object.assign(document.createElement("section"), { id: "wCard" }); card.setAttribute("aria-live", "polite");
const tags = Object.assign(document.createElement("div"), { id: "wTags" });
const veil = Object.assign(document.createElement("div"), { id: "wVeil" });
document.body.append(tags, veil, hud, exitB, card);

/* ---- 質感（Poly Haven の CC0。512px に縮めた写し）：地面・浜・岩・樹皮を、色はそのまま、きめだけ写実に。最初の画のあとで読む */
setTimeout(() => {
  const L = new THREE.TextureLoader(), base = new URL("tex/", import.meta.url).href;
  const detail = (img, k) => { const c = document.createElement("canvas"), n = 256; c.width = c.height = n; const x = c.getContext("2d"); x.drawImage(img, 0, 0, n, n); const d = x.getImageData(0, 0, n, n), a = d.data; let m = 0; for (let i = 0; i < a.length; i += 4) m += a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; m /= a.length / 4; for (let i = 0; i < a.length; i += 4) { const l = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, v = Math.max(0, Math.min(255, 255 * (1 + (l / m - 1) * k) * .94)); a[i] = a[i + 1] = a[i + 2] = v; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const use = (f, k, mats, rep) => L.load(base + f, tx => { const t = detail(tx.image, k); t.repeat.set(rep[0], rep[1]); mats.filter(Boolean).forEach(m => { m.map = t; m.needsUpdate = true; }); });
  use("forest_ground_04.webp", .55, [TERR.material], [90, 72]);
  if (Q.MAT) { use("bark_willow_02.webp", .7, [Q.MAT.trunk, Q.MAT.wood], [1, 2]); use("rock_face_03.webp", .6, [Q.MAT.stone, Q.MAT.stoneD], [1, 1]); }
}, 400);

/* ---- デジタルの島：点群・方眼・走査の輪（町の記録を写した島） */
const RC = { x: 29 + DX, z: -2 };
const dig = new THREE.Group(); S.add(dig);
setTimeout(() => {   /* 起動を待たせない：最初の画のあとで組む */
  const N = MOB ? 7000 : 18000, P = [], Cc = [];
  for (let i = 0, k = 0; i < N * 3 && k < N; i++) {
    const x = RC.x - 50 + Math.random() * 100, z = RC.z - 34 + Math.random() * 64;
    if (!right(x, z)) continue; const y = HN(x, z); if (y < SEA + .25) continue;
    P.push(x, y + .12 + Math.random() * .25, z); const c = .55 + Math.random() * .45; Cc.push(.45 * c, .85 * c, 1 * c); k++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(Cc, 3));
  dig.add(new THREE.Points(g, new THREE.PointsMaterial({ size: MOB ? .07 : .055, vertexColors: true, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending })));
  const L = [], st = 3, seg = 1;
  for (let a = RC.x - 50; a <= RC.x + 50; a += st) for (let z = RC.z - 34; z < RC.z + 30; z += seg) { const z2 = z + seg; if (right(a, z) && right(a, z2) && HN(a, z) > SEA + .2 && HN(a, z2) > SEA + .2) L.push(a, HN(a, z) + .1, z, a, HN(a, z2) + .1, z2); }
  for (let z = RC.z - 34; z <= RC.z + 30; z += st) for (let a = RC.x - 50; a < RC.x + 50; a += seg) { const a2 = a + seg; if (right(a, z) && right(a2, z) && HN(a, z) > SEA + .2 && HN(a2, z) > SEA + .2) L.push(a, HN(a, z) + .1, z, a2, HN(a2, z) + .1, z); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3));
  dig.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })));
}, 600);
const scan = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: 0x9feaff, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
scan.rotation.x = -Math.PI / 2; scan.position.set(RC.x, SEA + 3.2, RC.z); S.add(scan);

/* ---- 船着場とフェリー */
const A0 = { x: -21, z: 1 };
function coast(from, to) { let last = null; for (let u = 0; u <= 1; u += .004) { const x = from.x + (to.x - from.x) * u, z = from.z + (to.z - from.z) * u; if (HN(x, z) > SEA + .35) last = { x, z }; else if (last && u > .05) break; } return last; }
const dirAB = new THREE.Vector2(RC.x - A0.x, RC.z - A0.z).normalize();
const landA = coast(A0, RC), landB = coast(RC, A0);
const PIER = 5.5, pierA = { x: landA.x + dirAB.x * PIER, z: landA.z + dirAB.y * PIER }, pierB = { x: landB.x - dirAB.x * PIER, z: landB.z - dirAB.y * PIER };
const wood = new THREE.MeshStandardMaterial({ color: 0x7a5a3e, roughness: .85 }), dark = new THREE.MeshStandardMaterial({ color: 0x3d3027, roughness: .9 });
function pier(a, b, digi) {
  const g = new THREE.Group(), len = Math.hypot(b.x - a.x, b.z - a.z) + 1.4, ang = Math.atan2(b.x - a.x, b.z - a.z);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.8, .16, len), digi ? new THREE.MeshStandardMaterial({ color: 0x2b3a44, roughness: .4, metalness: .5, emissive: 0x0b3440 }) : wood); deck.position.y = SEA + .8; deck.castShadow = deck.receiveShadow = true; g.add(deck);
  for (let i = 0; i < 6; i++) for (const s of [-.8, .8]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, 2.2, 8), digi ? new THREE.MeshStandardMaterial({ color: 0x9fdcef, emissive: 0x2a8aa8, emissiveIntensity: .6 }) : dark); p.position.set(s, SEA - .1, -len / 2 + .4 + i * (len - .8) / 5); g.add(p); }
  g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); g.rotation.y = ang; S.add(g); return g;
}
pier(landA, pierA, 0); pier(landB, pierB, 1);
const ferry = new THREE.Group();
{
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, .7, 5.2), new THREE.MeshStandardMaterial({ color: 0xe9e3d4, roughness: .55 })); hull.position.y = .25; ferry.add(hull);
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.42, .14, 5.22), new THREE.MeshStandardMaterial({ color: 0x2f5a66, roughness: .5 })); band.position.y = .05; ferry.add(band);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.8, .9, 1.8), new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: .5 })); cab.position.set(0, 1.05, -1.1); ferry.add(cab);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.82, .3, 1.82), new THREE.MeshStandardMaterial({ color: 0x24333a, roughness: .2, metalness: .4 })); win.position.set(0, 1.2, -1.1); ferry.add(win);
  ferry.traverse(o => { if (o.isMesh) o.castShadow = true });
  S.add(ferry);
}
let ferryAt = 0; // 0＝夢島の船着場、1＝現島
function dockFerry() { const p = ferryAt ? pierB : pierA, d = ferryAt ? -1 : 1; ferry.position.set(p.x + dirAB.x * d * 3.4, SEA + .15, p.z + dirAB.y * d * 3.4); ferry.rotation.y = Math.atan2(dirAB.x, dirAB.y); }
dockFerry();
function onPier(x, z) {
  for (const [a, b] of [[landA, pierA], [landB, pierB]]) { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, t = ((x - a.x) * dx + (z - a.z) * dz) / L2; if (t < -.15 || t > 1.08) continue; if (Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < .85) return 1; }
  return 0;
}

/* ---- 冒険（端末の中だけ） */
const QS = [
  { id: "uv", at: "forest", title: "森で、見えない色を三つ", n: "見えない色",
    pts: [[-41, -9, "白い花の真ん中に、ミツバチには見える模様が浮かぶ。蜜のありかを示す模様（紫外の模式）。"], [-26, 7, "ミツバチの目は、紫外・青・緑の三つの色で世界を受けとる。人の三つとは並びがずれている（模式）。"], [-38, 8, "赤い実は、ミツバチには見分けにくい。赤を受けとる受容体がないため（模式）。"]],
    look: "画面から目を上げて。近くに白か黄色の花はありますか。真ん中と花びらの先で、色は同じに見えますか。", mat: 0xb69cff },
  { id: "story", at: "town", title: "町で、物語を三つ", n: "物語",
    pts: [[-13, 11, "通りや坂の名は、昔そこにあった川や地形の名を残していることがある。"], [1, 13, "季語の「小春」は、冬のはじめの暖かな日のこと。冬の言葉なのに、春の字が入る。"], [-1, -1, "七十二候は、およそ五日ごとに名が替わる。一年を七十二の景色で数える暦。"]],
    look: "外の通りや坂の名前を、一つ見つけて。その名は、何を覚えているでしょう。", mat: 0xffd08a },
  { id: "mem", at: "digital", title: I2.n + "で、町の記憶を三つ", n: "町の記憶",
    pts: [["omiya", "大宮の記録：氷川参道は、ケヤキを中心とした約 2 km の並木道。"], ["kawagoe", "川越の記録：一番街には、蔵造りの町並みと時の鐘が残る。"], ["shibuya", "渋谷の記録：渋谷は台地にはさまれた谷。渋谷川の上流は暗渠になっている。"]],
    look: "記録は、町のすべてではありません。あなたのいる所で、記録に残らないものを一つ探して。音、におい、風の向き。", mat: 0x8fe8ff },
  { id: "real", title: "実際の町で、確かめる", n: "" }];
let qs = { s: 0, f: {} }; try { qs = Object.assign(qs, JSON.parse(localStorage.getItem("qw-quest") || "{}")) } catch (e) { }
const qsave = () => { try { localStorage.setItem("qw-quest", JSON.stringify(qs)) } catch (e) { } };
const marks = [];
const flowerTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.3, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t })();
QS.forEach((q, qi) => (q.pts || []).forEach((p, i) => {
  let x, z, txt; if (typeof p[0] === "string") { const s = byS(p[0]); const k = .55; x = s.x + (RC.x - s.x) * .0 + (s.x < RC.x ? 1 : -1) * s.r * k; z = s.z + s.r * k; txt = p[1]; } else { [x, z, txt] = p; }
  const y = HN(x, z), g = new THREE.Group(); g.position.set(x, y, z);
  if (q.id === "uv") { const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .7, 5), new THREE.MeshStandardMaterial({ color: 0x4d7a3a })); st.position.y = .35; g.add(st); const fl = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .7 })); fl.position.y = .75; fl.scale.y = .45; g.add(fl); }
  else if (q.id === "story") { const ps = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.1, .12), wood); ps.position.y = .55; g.add(ps); const bd = new THREE.Mesh(new THREE.BoxGeometry(.9, .55, .06), new THREE.MeshStandardMaterial({ color: 0xd9c9a6, roughness: .9 })); bd.position.y = 1.1; g.add(bd); }
  else { const sh = new THREE.Mesh(new THREE.OctahedronGeometry(.45), new THREE.MeshBasicMaterial({ color: 0x9feeff, wireframe: true, transparent: true, opacity: .85 })); sh.position.y = 1.2; g.add(sh); g.userData.spin = sh; }
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flowerTex, color: q.mat, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.y = 1; gl.scale.set(2.2, 2.2, 1); g.add(gl);
  S.add(g); marks.push({ q: qi, i, x, z, txt, g, gl });
}));
function refreshMarks() { marks.forEach(m => { m.g.visible = !qs.f[m.q + "_" + m.i] && m.q >= qs.s && (m.q === qs.s || m.q < 3); m.gl.visible = false /* 光の点は外した 2026-11-30 */ }); }
refreshMarks();

/* ---- 旅人（三人称で後ろから見る） */
const me = new THREE.Group();
{ const robe = new THREE.Mesh(new THREE.CylinderGeometry(.22, .42, 1.25, 14), new THREE.MeshStandardMaterial({ color: 0xeeeae0, roughness: .8 })); robe.position.y = .62; me.add(robe);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(.42, .44, .16, 14), new THREE.MeshStandardMaterial({ color: 0x2f8a8e, roughness: .7 })); hem.position.y = .08; me.add(hem);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf1dcc8, roughness: .7 })); head.position.y = 1.45; me.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * .62), new THREE.MeshStandardMaterial({ color: 0x1f6f73, roughness: .6 })); hair.position.y = 1.47; hair.rotation.x = .25; me.add(hair);
  me.traverse(o => { if (o.isMesh) o.castShadow = true }); me.visible = false; S.add(me); }
/* ---- 目の高さで歩く場所（森と町） */
const ZONES = [{ id: "forest", x: -34, z: -2, r: 15 }, { id: "town", x: -6, z: 6, r: 11 }];

/* ---- 碧はいつも隣を歩く（言葉は画面の下に小さな字幕で） */
const aoi = me.clone(true); aoi.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); } }); aoi.scale.setScalar(.96); aoi.visible = false; S.add(aoi);
aoi.children[3] && aoi.children[3].material.color.set(0x37b8b0);
const sub = Object.assign(document.createElement("p"), { id: "wSub" }); sub.setAttribute("aria-live", "polite"); document.body.appendChild(sub);
css.textContent += `#wSub{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 58px);z-index:29;margin:0;width:min(520px,calc(100vw - 32px));text-align:center;color:#f4f0e6;font:600 13px/1.6 "Shippori Mincho",serif;text-shadow:0 1px 3px #000,0 0 12px rgba(0,10,14,.95);opacity:0;transition:opacity .5s;pointer-events:none}#wSub.on{opacity:1}body.walk #wSub{display:block}@media (max-width:767px){#wSub{top:calc(env(safe-area-inset-top,0px) + 114px);font-size:12.5px}}`;
let subT = 0; function aoiSay(t, ms = 6000) { sub.textContent = "碧：" + t; sub.classList.add("on"); clearTimeout(subT); subT = setTimeout(() => sub.classList.remove("on"), ms); }
/* 場所ごとの問い（2026-11-30）：近づくと碧が一つだけ置く。一度の訪れで一回まで。目と耳と体を、画面の外の景色へ */
const ASK = {
  forest: "画面から目を上げて。いちばん近い木の幹に、触れられますか。",
  town: "顔を上げて。いま聞こえる音のうち、人が立てている音はいくつ？",
  hall: "あなたの部屋にある物で、百年後も残りそうなものは何ですか。",
  yose: "目を閉じて。きのう聞いただれかの声を、一つ思い出せますか。",
  lab: "身のまわりで、毎日少しずつ変わっているものを一つ探して。",
  beach: "耳をすませて。いちばん遠くの音は、どの方角から来ていますか。",
  pier: "足の裏に気持ちを向けて。いま立っている所は、固い？やわらかい？",
  tower: "顔を上げて。いちばん遠くに見える物まで、何 m くらいだと思いますか。",
  rec: "写真に残らないものを一つ。いまの空気は、どんなにおいですか。",
  plaza: "窓の外の建物の角を、目でゆっくりなぞってみて。"
};
const asked = new Set();
function askStep() {
  if (W.crossing) return; let id = "";
  SP.forEach(s => { if (ASK[s.id] && !right(s.x, s.z) && Math.hypot(W.x - s.x, W.z - s.z) < Math.max(4, s.r * 1.05)) id = s.id; });
  if (!id && (Math.hypot(W.x - pierA.x, W.z - pierA.z) < 4 || Math.hypot(W.x - pierB.x, W.z - pierB.z) < 4)) id = "pier";
  const D = window.__utsutsu && window.__utsutsu.devices; if (!id && Array.isArray(D)) D.forEach(d => { if (d && isFinite(d.x) && Math.hypot(W.x - d.x, W.z - d.z) < 6) id = d.id === "hall" ? "rec" : d.id; });
  if (id && ASK[id] && !asked.has(id)) { asked.add(id); aoiSay(ASK[id], 8000); }
}
/* 本物の碧（x/02 と同じ VRM と動きの部品）を、歩きはじめた最初のこまのあとに読む。読めるまでは仮の姿 */
let AV = null, AVroot = null, avP = null, mapAoi = null;
function loadAoi() {
  if (avP) return avP;
  return avP = (async () => {
    const [{ GLTFLoader }, { MeshoptDecoder }, V, { AoiMotion }, buf] = await Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/libs/meshopt_decoder.module.js"), import("@pixiv/three-vrm"), import("/x/02/kit/aoi_motion.js?v=20261104a"), fetch("/x/02/assets/aoi/aoi.vrm").then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]);
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); l.register(p => new V.VRMLoaderPlugin(p)); const g = await l.parseAsync(buf, ""), v = g.userData.vrm;
    V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(v);
    v.scene.traverse(o => { o.frustumCulled = false; if (o.isMesh) o.castShadow = true }); v.humanoid.resetNormalizedPose(); v.update(0); v.scene.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(v.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; v.scene.scale.setScalar(sc); v.scene.position.y = -bx.min.y * sc;   /* 実寸：身の丈 約 1.6 m */
    AVroot = new THREE.Group(); AVroot.add(v.scene); S.add(AVroot);
    AV = new AoiMotion(v, { root: AVroot, reducedMotion: RM, wind: .3, startCalm: 1, posture: "natural", uprightWeight: .25, faceLight: .5 });
    const rx = Math.cos(W.yaw), rz = -Math.sin(W.yaw); AVroot.position.y = groundY(W.x + rx, W.z + rz); AV.place(W.x + rx, W.z + rz, Math.atan2(-Math.sin(W.yaw), -Math.cos(W.yaw)));
    aoi.visible = false;
  })().catch(e => { console.warn("碧の姿を読み込めませんでした", e?.message ?? e); });
}
/* 地図の上の大きな碧（AS=3）は、歩くあいだ隠す */
function findMapAoi() {
  if (mapAoi) return mapAoi; const g = S.children.find(o => o.isGroup && o !== AVroot && Math.abs(o.scale.x - 3) < 1e-6 && o.children[0] && o.children[0].children[0] && (() => { let k = false; o.traverse(m => { if (m.isSkinnedMesh) k = true }); return k })());
  const h = S.children.find(o => o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.innerRadius === 1.1 && o.geometry.parameters.outerRadius === 1.5);
  if (g) mapAoi = [g, h].filter(Boolean); return mapAoi;
}
function showMapAoi(on) { const m = findMapAoi(); if (m) m.forEach(o => o.visible = on); }
function stepAoi(dt, t, fx, fz) {
  const rx = Math.cos(W.yaw), rz = -Math.sin(W.yaw), nar = innerWidth / innerHeight < .8, sr = nar ? .45 : 1.1, sf = nar ? 4.2 : 2.8; let tx = W.x + rx * sr + fx * sf, tz = W.z + rz * sr + fz * sf;   /* スマホは画角がせまいので、少し前・内側を歩く */
  showMapAoi(false);
  if (AV) {
    AVroot.visible = W.on && !W.crossing;
    const p = AV.pos; ({ x: tx, z: tz } = pushOut(tx, tz, .3)); const d = Math.hypot(tx - p.x, tz - p.z);
    if (W.crossing || d > 9) { AVroot.position.y = groundY(tx, tz); AV.teleport(tx, tz, Math.atan2(fx, fz)); W.av = null; }
    else { /* 歩く人と同じ速さで横を歩く（自分で位置を決めて drive。遅れたら少しだけ速く、近ければゆるめる） */
      const v = W.av || (W.av = { s: 0 }), want = d < .08 ? 0 : Math.min(SPEED * 1.25, d * 3.2), mv = W.dest || W.crossing || Object.values(W.keys).some(Boolean);
      v.s += (want - v.s) * Math.min(1, dt * (mv ? 6 : 3));
      if (v.s > .02 && d > .02) { const st = Math.min(d, v.s * dt); let nx = p.x + (tx - p.x) / d * st, nz = p.z + (tz - p.z) / d * st; ({ x: nx, z: nz } = pushOut(nx, nz, .3)); if (!walkable(nx, nz)) { nx = p.x; nz = p.z } AV.drive(nx, nz); }
      else { AV.drive(p.x, p.z); AV.faceTo(Math.atan2(fx, fz)); }
    }
    AV.pos.y = AVroot.position.y = groundY(AV.pos.x, AV.pos.z); AV.update(dt, cam);
  } else {
    aoi.visible = W.on && !W.crossing;
    ({ x: tx, z: tz } = pushOut(tx, tz, .3)); aoi.position.x += (tx - aoi.position.x) * Math.min(1, dt * 5); aoi.position.z += (tz - aoi.position.z) * Math.min(1, dt * 5);
    aoi.position.y = groundY(aoi.position.x, aoi.position.z) + (W.dest && !RM ? Math.abs(Math.sin(t * 7 + 1)) * .05 : 0); aoi.rotation.y = W.yaw;
  }
  askStep();
}

/* ---- 道具はいつも手元に（画面の下の帯。選ぶとその場で働く。はじまりの森の道具と同じ部品を読む） */
const TOOLS = [["none", "なし"], ["#", "感覚"], ["sight-bee", "ミツバチ"], ["sight-papilio", "アゲハ"], ["hear-bat", "コウモリ"], ["magnet-field", "地磁気"], ["#", "意味づけ"], ["m-frame", "切り分け直す"]];
const strip = Object.assign(document.createElement("nav"), { id: "wTools" }); strip.setAttribute("aria-label", "道具");
css.textContent += `#wTools{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 30px);z-index:31;display:none;gap:4px;max-width:calc(100vw - 80px);overflow-x:auto;scrollbar-width:none}#wTools::-webkit-scrollbar{display:none}body.walk #wTools{display:flex}#wTools button{flex:0 0 auto;min-height:44px;padding:0 10px;border:0;border-bottom:1px solid transparent;background:none;color:#efe9dc;font:600 13px "Shippori Mincho",serif;text-shadow:0 1px 3px #000,0 0 10px rgba(0,10,14,.95);cursor:pointer;white-space:nowrap}#wTools button[aria-pressed=true]{color:#ffe2a8;border-bottom-color:#ffe2a8}#wTools .br{display:none}#wTools .g{flex:0 0 auto;align-self:center;margin:0 0 0 12px;color:#bfeef6;font:500 10.5px "Shippori Mincho",serif;letter-spacing:.14em;text-shadow:0 1px 3px #000,0 0 8px rgba(0,10,14,.95);white-space:nowrap}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 84px)}@media (max-width:767px){body.walk #qlKeep{top:calc(env(safe-area-inset-top,0px) + 168px)!important}#wTools{left:8px;right:72px;transform:none;max-width:none;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);justify-content:flex-start;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 14px,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 14px,#000 calc(100% - 22px),transparent);padding:0 18px 0 6px;scroll-snap-type:x proximity}#wTools button{font-size:12.5px;padding:0 9px;scroll-snap-align:start}#wTools .g{margin-left:10px;font-size:10px;letter-spacing:.08em}body.walk #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 66px)}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 66px)}}body.walk.wcard .qlm{opacity:0!important;pointer-events:none!important;transition:opacity .3s}`;
let qlensP = null;
function qlens() { if (qlensP) return qlensP; window.__um = { renderer: R, camera: cam, scene: S }; return qlensP = new Promise((ok, ng) => { const sc = document.createElement("script"); sc.src = "/x/02/qlens/qlens.js?v=36"; sc.onload = () => { QLens.setBase("/x/02/qlens/"); ok(); }; sc.onerror = ng; document.head.appendChild(sc); }); }
TOOLS.forEach(([id, n]) => { if (id === "#") { const m = n === "意味づけ"; if (m) strip.appendChild(Object.assign(document.createElement("i"), { className: "br" })); strip.appendChild(Object.assign(document.createElement("span"), { className: "g" + (m ? " m" : ""), textContent: n })); return; } const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.dataset.id = id; b.setAttribute("aria-pressed", String(id === "none")); b.onclick = () => { strip.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); qlens().then(() => QLens.use(id, { renderer: R, camera: cam, scene: S })).catch(e => console.warn("tool", id, e)); }; strip.appendChild(b); });
document.body.appendChild(strip);

/* ---- 歩く */
const W = { on: false, x: 0, z: 0, y: 0, yaw: 0, pitch: -.05, dest: null, crossing: null, armed: true, pending: null, near: null, keys: {} };
window.__walk = W; W.piers = [pierA, pierB];
const fov0 = cam.fov, near0 = cam.near, fog0 = [S.fog.near, S.fog.far];
function enter(at) {
  W.on = true; document.body.classList.add("walk"); ["bWalk", "bHome"].forEach(i => { const e = $(i); if (e) e.style.setProperty("display", "none", "important") }); me.visible = true;
  const s = at || { x: -8, z: 31, yaw: 0 };
  asked.clear(); W.x = s.x; W.z = s.z; W.yaw = s.yaw ?? Math.PI; W.y = HN(W.x, W.z); W.dest = null; W.armed = !at || !at.back;
  cam.near = .2; cam.fov = innerWidth / innerHeight < .8 ? 62 : 50; cam.updateProjectionMatrix();
  S.fog.near = 26; S.fog.far = MOB ? 120 : 150;
  requestAnimationFrame(() => setTimeout(loadAoi, 60));
  hudUpdate(); if (!at) say(`<h3>浜辺</h3><p>旅のはじまりの浜。行きたい所を押すと歩く。ドラッグで見回す。</p><small>寄せては返す波の音を、まず自分の耳で。</small>`, 6000);
}
function leave() { W.on = false; showMapAoi(true); if (AVroot) AVroot.visible = false; aoi.visible = false; document.body.classList.remove("walk"); ["bWalk", "bHome"].forEach(i => { const e = $(i); if (e) e.style.removeProperty("display") }); me.visible = false; cam.near = near0; cam.fov = fov0; cam.updateProjectionMatrix(); S.fog.near = fog0[0]; S.fog.far = fog0[1]; card.classList.remove("on"); tags.textContent = ""; try { sessionStorage.removeItem("qw-walk") } catch (e) { } dispatchEvent(new Event("resize")); }
exitB.onclick = leave;
$("bWalk").addEventListener("click", () => enter());
let sayT = 0;
function say(html, ms) { card.innerHTML = html; card.classList.add("on"); document.body.classList.add("wcard"); clearTimeout(sayT); if (ms) sayT = setTimeout(hush, ms); }
function hush() { clearTimeout(sayT); card.classList.remove("on"); document.body.classList.remove("wcard"); }

/* 入力：#v に届く前に受けとる（地図の操作と混ぜない） */
const V = $("v"); let dn = null;
const inV = e => V.contains(e.target);
addEventListener("pointerdown", e => { if (!W.on || !inV(e)) return; e.stopPropagation(); dn = { x: e.clientX, y: e.clientY, yaw: W.yaw, pitch: W.pitch, mv: 0, t: performance.now() }; }, true);
addEventListener("pointermove", e => { if (!W.on || !dn) return; e.stopPropagation(); const dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn.mv = Math.max(dn.mv, Math.abs(dx) + Math.abs(dy)); if (dn.mv > 6) { W.yaw = dn.yaw + dx * .005; W.pitch = Math.max(-.7, Math.min(.5, dn.pitch + dy * .004)); } }, true);
addEventListener("pointerup", e => { if (!W.on || !dn) return; e.stopPropagation(); if (dn.mv < 7 && !W.crossing) tapGo(e.clientX, e.clientY); dn = null; }, true);
["pointercancel", "wheel", "click"].forEach(t => addEventListener(t, e => { if (W.on && inV(e)) e.stopPropagation(); }, true));
addEventListener("keydown", e => { if (!W.on) return; W.keys[e.key.toLowerCase()] = 1; if (e.key === "Escape") leave(); });
addEventListener("keyup", e => { W.keys[e.key.toLowerCase()] = 0; });
const rc = new THREE.Raycaster(), mp = new THREE.Vector2();
function tapGo(cx, cy) {
  mp.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); rc.setFromCamera(mp, cam);
  const h = rc.intersectObject(TERR, false)[0]; let p = h && h.point;
  if (!p) { const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(SEA + .8)), v = new THREE.Vector3(); if (rc.ray.intersectPlane(pl, v)) p = v; }
  if (!p) return; let d = Math.hypot(p.x - W.x, p.z - W.z); if (d > 60) return; if (d < 8 && d > .01) { const k = 8 / d, q = { x: W.x + (p.x - W.x) * k, z: W.z + (p.z - W.z) * k }; if (walkable(q.x, q.z)) { p.x = q.x; p.z = q.z; } }
  W.dest = { x: p.x, z: p.z }; ring.position.set(p.x, Math.max(HN(p.x, p.z), SEA + .85) + .06, p.z); ring.visible = true; ringT = 0;
}
const ring = new THREE.Mesh(new THREE.RingGeometry(.35, .45, 32), new THREE.MeshBasicMaterial({ color: 0xffe9bd, transparent: true, opacity: .8, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; S.add(ring); let ringT = 0;
const walkable = (x, z) => onPier(x, z) || HN(x, z) > SEA + .3;
/* ---- 当たり（幹・岩・家・記録の装置）。__yume / __utsutsu の {x,z,r} を一様な格子に入れて引く */
const CG = { cell: 4, map: new Map(), sig: "" };
function colGrid() {
  const A = [window.__yume && window.__yume.colliders, window.__utsutsu && window.__utsutsu.colliders].map(a => Array.isArray(a) ? a : null);
  const sig = A.map(a => a ? a.length + ":" + (a[0] ? a[0].x : "") : "-").join("|");
  if (sig === CG.sig) return CG; CG.sig = sig; CG.map.clear();
  A.forEach(a => a && a.forEach(c => { if (!c || !isFinite(c.x) || !isFinite(c.z) || !(c.r > 0)) return; const r = c.r, i0 = Math.floor((c.x - r) / CG.cell), i1 = Math.floor((c.x + r) / CG.cell), j0 = Math.floor((c.z - r) / CG.cell), j1 = Math.floor((c.z + r) / CG.cell); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 4096 + j; let L = CG.map.get(k); if (!L) CG.map.set(k, L = []); L.push(c); } }));
  return CG;
}
function nearCols(x, z, rad, out) { const g = colGrid(), i0 = Math.floor((x - rad) / g.cell), i1 = Math.floor((x + rad) / g.cell), j0 = Math.floor((z - rad) / g.cell), j1 = Math.floor((z + rad) / g.cell); out.length = 0; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = g.map.get(i * 4096 + j); if (L) for (const c of L) if (!out.includes(c)) out.push(c); } return out; }
const _nc = [];
/* 押し出し：円の外へ出すので、ぶつかった向きには沿ってすべる */
function pushOut(x, z, rad) { for (let it = 0; it < 3; it++) { let moved = false; for (const c of nearCols(x, z, rad + 2, _nc)) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + rad; if (d < m) { const k = d > 1e-4 ? m / d : 0; if (k) { x = c.x + dx * k; z = c.z + dz * k } else x = c.x + m; moved = true; } } if (!moved) break; } return { x, z }; }
const hitCol = (x, z, rad) => nearCols(x, z, rad + 2, _nc).some(c => Math.hypot(x - c.x, z - c.z) < c.r + rad - .01);
/* 行き先へまっすぐ行くと当たるとき、当たる円の脇へ向きを曲げる（単純な回りこみ） */
function steer(x, z, mx, mz, rad) {
  let best = null, bt = 4; for (const c of nearCols(x + mx * 2, z + mz * 2, 4, _nc)) { const ox = c.x - x, oz = c.z - z, t = ox * mx + oz * mz; if (t < 0 || t > bt) continue; const px = ox - mx * t, pz = oz - mz * t, lat = Math.hypot(px, pz); if (lat < c.r + rad) { bt = t; best = { c, px, pz, lat } } }
  if (!best) return [mx, mz]; const { c, px, pz, lat } = best; let sx = -px, sz = -pz; if (lat < 1e-3) { sx = -mz; sz = mx } const l = Math.hypot(sx, sz); sx /= l; sz /= l;
  const w = Math.min(1, (c.r + rad + .3) / Math.max(.5, Math.hypot(c.x - x, c.z - z))); let nx = mx * (1 - w) + sx * w, nz = mz * (1 - w) + sz * w; const n = Math.hypot(nx, nz); return [nx / n, nz / n];
}
const BODY = .32;
const groundY = (x, z) => onPier(x, z) ? Math.max(HN(x, z), SEA + .88) : HN(x, z);

/* 場所に着く */
const CH = { forest: [["感覚をひらく道具", "/x/02/"], ["切り分け直す道具", "/x/02/?lens=meaning"]], town: [["切り分け直す道具", "/x/02/?lens=meaning"], ["感覚をひらく道具", "/x/02/?lens=sight"]] };
function arrive(s) {
  if (!s.u) { say(`<h3>${s.n}</h3><p>寄せては返す波の音を、まず自分の耳で受けとる。</p><small>画面を伏せて、十秒だけ耳をすませてみて。</small>`, 8000); return; }
  const ch = CH[s.id] || [["ひらく", s.u]];
  say(`<h3>${s.n}</h3><p>道具がひらきます。</p><div class="row">${ch.map((c, i) => `<a href="${c[1]}" data-i="${i}" class="${i ? "" : "pri"}">${c[0]}</a>`).join("")}<button type="button" data-x>まだ歩く</button></div><small>${ch.length > 1 ? "この場所では、どちらの道具も使えます。" : ""}</small><small>${right(s.x, s.z) ? "これは町の記録の写し。本物の町では、記録に残らない音やにおいも一つ探して。" : "道具をとじたら、まず画面から目を上げて、身のまわりで同じものを一つ探して。"}</small>`);
  card.querySelectorAll("a").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); openTool(s, a.getAttribute("href")); }));
  card.querySelector("[data-x]").onclick = () => { clearTimeout(W.pending); W.pending = null; W.armed = false; hush(); };
  clearTimeout(W.pending); W.pending = setTimeout(() => openTool(s, ch[0][1]), 3000);
}
function gateArrive(g) {
  const nm = String(g.label || g.id || "").replace(/[<>&"]/g, "").replace(/^\s*実際の町へ[\s　─―-]*/, "");
  say(`<h3>実際の町へ ── ${nm}</h3><p>記録の島から、本物の町へ出ます。</p><div class="row"><a href="#" class="pri" data-go>町へ</a><button type="button" data-x>まだ歩く</button></div><small>町に着いたら、まず画面から目を上げて、記録にない音やにおいを一つ探して。</small>`);
  const go = () => { clearTimeout(W.pending); W.pending = null; try { sessionStorage.setItem("qw-walk", JSON.stringify({ x: W.x, z: W.z, yaw: W.yaw, t: Date.now() })); } catch (e) { } location.href = new URL(g.url, location.href).href; };
  card.querySelector("[data-go]").addEventListener("click", ev => { ev.preventDefault(); go(); });
  card.querySelector("[data-x]").onclick = () => { clearTimeout(W.pending); W.pending = null; W.gArm = false; hush(); };
  clearTimeout(W.pending); W.pending = setTimeout(go, 3000);
}
function openTool(s, u) {
  clearTimeout(W.pending); W.pending = null;
  try { sessionStorage.setItem("qw-walk", JSON.stringify({ x: W.x, z: W.z, yaw: W.yaw, t: Date.now() })); } catch (e) { }
  const g = Q.got(); g["_" + s.pl] = 1; Q.save(); location.href = new URL(u, location.href).href;
}

/* フェリー */
function board() {
  const from = ferryAt, a = from ? pierB : pierA, b = from ? pierA : pierB, d = from ? -1 : 1;
  W.crossing = { t: 0, dur: RM ? 3 : 10, from, a: { x: a.x + dirAB.x * d * 3.4, z: a.z + dirAB.y * d * 3.4 }, b: { x: b.x - dirAB.x * d * 3.4, z: b.z - dirAB.y * d * 3.4 } };
  W.dest = null; ring.visible = false;
  say(from ? `<h3>フェリー ── ${I2.n}から${I1.n}へ</h3><p>記録の島から、手でふれられる島へ戻る。</p><small>渡るあいだ、画面から目を上げて。いま、あなたのまわりで一番遠くに聞こえる音は何ですか。</small>`
    : `<h3>フェリー ── ${I1.n}から${I2.n}へ</h3><p>夢から現へ。手でふれられる島から、町の記録を写した島へ渡る。点と線になった町。</p><small>渡るあいだ、画面から目を上げて。いま見えている物で、記録に残せないものは何ですか。</small>`, (RM ? 3 : 10) * 1000 + 2500);
}
function crossStep(dt) {
  const C = W.crossing; C.t += dt; const k = Math.min(1, C.t / C.dur), e = k * k * (3 - 2 * k);
  const x = C.a.x + (C.b.x - C.a.x) * e, z = C.a.z + (C.b.z - C.a.z) * e + Math.sin(e * Math.PI) * 7;
  ferry.position.set(x, SEA + .15 + Math.sin(C.t * 1.3) * .06, z); ferry.rotation.y = Math.atan2(C.b.x - C.a.x, C.b.z - C.a.z) + (C.from ? Math.PI : 0) * 0;
  W.x = x; W.z = z; W.y = SEA + .9; const fw = Math.atan2(C.b.x - C.a.x, C.b.z - C.a.z); W.yaw += dA(fw + Math.PI, W.yaw) * Math.min(1, dt * 1.5);
  const dg = C.from ? 1 - e : e; veil.style.opacity = (Math.sin(e * Math.PI) * .9 + dg * .15).toFixed(2);
  if (k >= 1) { ferryAt = 1 - C.from; dockFerry(); const p = ferryAt ? pierB : pierA; W.x = p.x; W.z = p.z; W.crossing = null; veil.style.opacity = ferryAt ? ".12" : "0"; W.ferryArm = false; hudUpdate(); }
}
const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* 冒険の進み */
function found(m) {
  qs.f[m.q + "_" + m.i] = 1; qsave(); refreshMarks();
  const q = QS[m.q], n = marks.filter(x => x.q === m.q && qs.f[x.q + "_" + x.i]).length, all = marks.filter(x => x.q === m.q).length;
  if (n < all) { say(`<h3>${q.n} ${n} / ${all}</h3><p>${m.txt}</p>`, 7000); hudUpdate(); return; }
  qs.s = m.q + 1; qsave(); refreshMarks(); hudUpdate();
  say(`<h3>${q.n} ${n} / ${all}</h3><p>${m.txt}</p><p>── ${q.title}、そろいました。</p><small>${q.look}</small><div class="row"><button type="button" class="pri" data-ok>目を上げた</button></div>`);
  card.querySelector("[data-ok]").onclick = () => { hush(); if (qs.s === 3) realStep(); };
}
function realStep() {
  say(`<h3>実際の町で、確かめる</h3><p>${I2.n}で解いた記憶を、本物の場所で確かめる。参道・蔵の通り・谷の街、あるいはいつもの道で。道具は、町でもそのまま使える。</p><div class="row"><a href="/x/09/" class="pri">氷川参道へ</a><a href="/x/12/">川越へ</a><a href="/x/14/">渋谷へ</a><button type="button" data-ok>外で確かめた</button></div><small>確かめたかどうかは、あなたが決める。記録はこの端末の中だけ。</small>`);
  card.querySelector("[data-ok]").onclick = () => { qs.s = 4; qsave(); hudUpdate(); say(`<h3>旅の記録</h3><p>四つの冒険が、そろいました。島で受けとったものを、本物の町へ持ち帰った。</p><small>あしたの帰り道、いつもの植え込みの前で、少しだけ立ち止まってみて。</small>`, 12000); };
}
function target() {
  const q = qs.s; if (q >= 3) return null;
  const onB = right(W.x, W.z);
  if (q === 2 && !onB) return { x: pierA.x, z: pierA.z, n: "船着場" };
  if (q < 2 && onB) return { x: pierB.x, z: pierB.z, n: "船着場" };
  let b = null, bd = 1e9; marks.forEach(m => { if (m.q !== q || qs.f[m.q + "_" + m.i]) return; const d = Math.hypot(m.x - W.x, m.z - W.z); if (d < bd) { bd = d; b = m } });
  return b && { x: b.x, z: b.z, n: QS[q].n };
}
function hudUpdate() {
  const q = qs.s;
  if (q >= 4) { hud.innerHTML = "<b>旅の記録</b>四つの冒険がそろいました"; return; }
  if (q === 3) { hud.innerHTML = '<b>冒険 4</b>実際の町で確かめる <i>・</i>'; return; }
  const n = marks.filter(x => x.q === q && qs.f[x.q + "_" + x.i]).length;
  hud.innerHTML = `<b>冒険 ${q + 1}</b>${innerWidth < 768 ? QS[q].n : QS[q].title} ${n} / 3<i id="wArr">↑</i>`;
}
const ARR = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];

/* 名前の札 */
const TG = SP.map(s => { const e = document.createElement("span"); e.textContent = s.n; if (right(s.x, s.z)) e.className = "d"; tags.appendChild(e); return { s, e } });
const pierTag = [pierA, pierB].map(p => { const e = document.createElement("span"); e.innerHTML = (p === pierA ? I1.n : I2.n) + "の船着場<small>" + (p === pierA ? I1.en : I2.en) + " PIER・近づくと船が出ます</small>"; tags.appendChild(e); return { p, e } });
const pv = new THREE.Vector3();
function tagStep() {
  if (!tags.isConnected) return; const cr = card.classList.contains("on") ? card.getBoundingClientRect() : null;
  const put = (e, x, y, z, max) => { pv.set(x, y, z); const d = Math.hypot(x - W.x, z - W.z); pv.project(cam); if (pv.z > 1 || d > max || Math.abs(pv.x) > 1.1 || Math.abs(pv.y) > 1.1) { e.style.display = "none"; return } e.style.display = ""; const sx0 = (pv.x + 1) / 2 * innerWidth, sy0 = (1 - pv.y) / 2 * innerHeight; if (sy0 < (innerWidth < 768 ? 160 : 110)) { e.style.display = "none"; return } e.style.transform = `translate(${sx0.toFixed(1)}px,${sy0.toFixed(1)}px) translate(-50%,-100%)`; e.style.opacity = Math.max(.25, 1 - d / max).toFixed(2); if (cr) { const sy = (1 - pv.y) / 2 * innerHeight; if (sy > cr.top - 40) e.style.display = "none"; } };
  TG.forEach(({ s, e }) => { if (!tags.contains(e)) tags.appendChild(e); put(e, s.x, HN(s.x, s.z) + Math.min(s.h, 7) + 2, s.z, 70) });
  pierTag.forEach(({ p, e }) => { if (!tags.contains(e)) tags.appendChild(e); put(e, p.x, SEA + 2.6, p.z, 45) });
}

let scanT = 0;
W.step = function (dt, t) {
  if (W.crossing) crossStep(dt);
  else {
    let mx = 0, mz = 0; const k = W.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), sd = (k.d ? 1 : 0) - (k.a ? 1 : 0);
    if (k.arrowleft) W.yaw += dt * 1.6; if (k.arrowright) W.yaw -= dt * 1.6;
    const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw);
    if (f || sd) { W.dest = null; ring.visible = false; mx = fx * f + Math.cos(W.yaw) * sd; mz = fz * f - Math.sin(W.yaw) * sd; const l = Math.hypot(mx, mz); mx /= l; mz /= l; }
    else if (W.dest) { const dx = W.dest.x - W.x, dz = W.dest.z - W.z, d = Math.hypot(dx, dz); if (d < .25) { W.dest = null; ring.visible = false } else { mx = dx / d; mz = dz / d; W.yaw += dA(Math.atan2(-mx, -mz), W.yaw) * Math.min(1, dt * 3.5); } }
    if ((mx || mz) && W.dest) [mx, mz] = steer(W.x, W.z, mx, mz, BODY);
    if (mx || mz) { const x0 = W.x, z0 = W.z; let nx = W.x + mx * SPEED * dt, nz = W.z + mz * SPEED * dt; ({ x: nx, z: nz } = pushOut(nx, nz, BODY));
      if (walkable(nx, nz)) { W.x = nx; W.z = nz } else if (walkable(nx, W.z) && !hitCol(nx, W.z, BODY)) W.x = nx; else if (walkable(W.x, nz) && !hitCol(W.x, nz, BODY)) W.z = nz; else { W.dest = null; ring.visible = false }
      /* 行き先へ進めないまま時間がたったら、そこで静かに止まる（ぶるぶる震えない） */
      if (W.dest) { const gain = Math.hypot(W.dest.x - x0, W.dest.z - z0) - Math.hypot(W.dest.x - W.x, W.dest.z - W.z); W.stuck = gain < SPEED * dt * .25 ? (W.stuck || 0) + dt : Math.max(0, (W.stuck || 0) - dt); if (W.stuck > .5) { W.dest = null; ring.visible = false; W.stuck = 0; } } }
    else W.stuck = 0;
    W.y += (groundY(W.x, W.z) - W.y) * Math.min(1, dt * 8);
    // フェリーに乗る
    const p = ferryAt ? pierB : pierA, dp = Math.hypot(W.x - p.x, W.z - p.z);
    if (dp > 3) W.ferryArm = true; if (dp < 1.4 && W.ferryArm !== false) board();
    // 場所に着く
    let inS = null; SP.forEach(s => { if (Math.hypot(W.x - s.x, W.z - s.z) < Math.max(2.2, s.r * .45)) inS = s });
    if (!inS) { W.armed = true; if (W.pending && !W.gate) { clearTimeout(W.pending); W.pending = null; hush(); } W.near = null }
    else if (W.armed && W.near !== inS) { W.near = inS; arrive(inS) }
    // 実際の町への門（現島の側で __utsutsu.gates が出ていれば）
    const GT = (window.__utsutsu && Array.isArray(window.__utsutsu.gates)) ? window.__utsutsu.gates : null;
    if (GT && !inS) { let g = null; GT.forEach(q => { if (q && q.url && Math.hypot(W.x - q.x, W.z - q.z) < 2.5) g = q });
      if (!g) { if (W.gate) { W.gate = null; W.gArm = true; if (W.pending) { clearTimeout(W.pending); W.pending = null; hush(); } } else W.gArm = true }
      else if (W.gArm !== false && W.gate !== g) { W.gate = g; gateArrive(g) } }
    // 見つける
    marks.forEach(m => { if (m.q === qs.s && !qs.f[m.q + "_" + m.i] && Math.hypot(W.x - m.x, W.z - m.z) < 1.8) found(m) });
  }
  const moving = !!(W.dest || W.crossing), bob = moving && !RM ? Math.abs(Math.sin(t * 7)) * .06 : 0;
  me.position.set(W.x, W.y + bob, W.z); me.rotation.y = W.yaw;
  const zn = 1;   /* 2026-11-30 本人：歩くときはどこでも目の高さ。引いた目線は上からの地図だけ */
  W.zn = (W.zn ?? zn) + (zn - (W.zn ?? zn)) * Math.min(1, dt * 1.6);   /* 森と町は目の高さ、広い所と移るときは少し引く */
  const back = -.15, up = 1.55, fx2 = -Math.sin(W.yaw), fz2 = -Math.cos(W.yaw); me.visible = false;
  if (!W.crossing) { const q = pushOut(W.x, W.z, BODY); W.x = q.x; W.z = q.z; }
  let cx = W.x - fx2 * (W.crossing ? -2.9 : back), cz = W.z - fz2 * (W.crossing ? -2.9 : back), cy = W.y + up; cy = Math.max(cy, (HN(cx, cz) || 0) + 1.2, SEA + 1.2);
  /* 坂：見る高さを坂の向きへ少しだけ寄せる（目の高さを保つ。下を向きすぎて碧の頭が切れない） */
  const slope = Math.max(-.8, Math.min(.8, ((HN(W.x + fx2 * 5, W.z + fz2 * 5) || W.y) - W.y) / 5)); W.sl = (W.sl ?? slope) + (slope - (W.sl ?? slope)) * Math.min(1, dt * 1.2);
  const lookY = (W.y + 1.55 + W.pitch * 12) + W.sl * 12 * .55 + (cy - (W.y + up));
  cam.position.set(cx, cy, cz); cam.lookAt(W.x + fx2 * 12, lookY + (W.fo || 0), W.z + fz2 * 12);
  /* 碧が横にいるときは頭から足まで画面に入れる（頭が上に切れたら見る高さを少し上げ、余裕があれば戻す） */
  { const ap = AV ? AV.pos : aoi.position, vis = AV ? AVroot.visible : aoi.visible; let want = 0;
    if (vis && !W.crossing && Math.hypot(ap.x - W.x, ap.z - W.z) < 8) { cam.updateMatrixWorld(); pv.set(ap.x, ap.y + 1.75, ap.z).project(cam); const hy = pv.y; pv.set(ap.x, ap.y, ap.z).project(cam); const fy = pv.y;
      if (pv.z < 1 && Math.abs(pv.x) < 1.5) { const ph = innerWidth < 768, top = ph ? .55 : .78, low = ph ? .25 : .45; if (hy > top) want = (hy - top) * 3; else if (!ph && fy < -.85) want = Math.max(-.6, (fy + .85) * 3); else if (hy < low) want = (hy - low) * 3; } }
    W.fo = Math.max(0, Math.min(9, (W.fo || 0) + want * Math.min(1, dt * 5))); } stepAoi(dt, t, fx2, fz2);
  if (ring.visible) { ringT += dt; ring.material.opacity = .5 + Math.sin(ringT * 4) * .3 }
  if (!RM) { scanT = (scanT + dt * .08) % 1; const r = 2 + scanT * 52; scan.scale.set(r, r, 1); scan.material.opacity = .45 * (1 - scanT); marks.forEach(m => { if (m.g.userData.spin) m.g.userData.spin.rotation.y = t * .8; m.gl.material.opacity = .55 + Math.sin(t * 2 + m.i) * .25 }) }
  veil.style.opacity = W.crossing ? veil.style.opacity : (right(W.x, W.z) ? ".12" : "0");
  const tg = target(), ar = $("wArr"); if (ar && tg) { const a = Math.atan2(-(tg.x - W.x), -(tg.z - W.z)), rel = dA(a, W.yaw); ar.textContent = ARR[(Math.round(-rel / (Math.PI / 4)) % 8 + 8) % 8]; ar.title = tg.n; }
  tagStep();
};
/* 地図の画でも走査の輪を回す */
(function idle() { requestAnimationFrame(idle); if (W.on || RM) return; scanT = (scanT + .0012) % 1; const r = 2 + scanT * 52; scan.scale.set(r, r, 1); scan.material.opacity = .4 * (1 - scanT); })();

/* 道具から戻ったら、同じ所から歩き続ける */
try { const b = JSON.parse(sessionStorage.getItem("qw-walk") || "null"); if (b && Date.now() - b.t < 3600e3) enter({ x: b.x, z: b.z, yaw: b.yaw, back: 1 }); } catch (e) { }
if (/[?&]walk=1/.test(location.search) && !W.on) enter();
