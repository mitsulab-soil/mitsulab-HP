/* sidewalk1216 */
/* walk.js ── Qualia/world の島の中を歩く（2026-11-30 本人）
   ・地図と同じ 3D の島に降り、目の高さで歩く（押した所へ歩く／ドラッグで見回す／PC は W A S D・矢印も）。
   ・場所に着くと、その道具がひらく（森と町では、感覚の道具 P と切り分け直す道具 M のどちらも選べる）。
   ・島は一つ（胡蝶島）。記録の地区（碧の故郷）へは陸続きの道を歩いて行く。Qualia Port は、ほかの環世界へ渡る入口＝船に乗ると沖へ出て、生き物の見え方に切りかわる（2026-12-01 本人）。
   ・冒険：森で見えない色を三つ → 町で物語を三つ → 館で目を借りる → 港から出航 → 記録の地区で町の記憶を三つ → 実際の町で確かめる。
     進み具合はこの端末の中（localStorage）だけ。個人の情報は取らない。区切りごとに、画面から目を上げる問いを一つ置く。
   ・島は描き起こした模式。実在の地形や縮尺ではない。 */
import * as THREE from "three";
const Q = window.__qw, I1 = window.ISLE1 || { n: "胡蝶島", en: "KOCHOJIMA ISLAND" }, I2 = window.ISLE2 || { n: "研究所", en: "LAB" };
const { S, cam, R, SP, HN, sepX, DX, SEA, TERR, MOB, RM } = Q;
const $ = id => document.getElementById(id);
const byS = id => SP.find(s => s.id === id);
const right = (x, z) => x > sepX(z) + DX / 2;
const EYE = 1.15, SPEED = 4.2;
let HF = null; import("./hama_face.js?v=6").then(m => { HF = m; }).catch(() => { });   /* 12-15 B22・B9：浜の問いと、話すときの碧の顔（hama_face.js） */

/* ---- 文字と見た目 */
const css = document.createElement("style");
css.textContent = `
body.walk #pins,body.walk #isle2,body.walk #hint,body.walk #zoom,body.walk #card,body.walk #bHome,body.walk #bWalk,body.walk #tag{display:none!important}
#wHud{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 18px);z-index:30;display:none;max-width:calc(100vw - 340px);padding:8px 16px;border-radius:20px;color:#f1ede2;font:500 14px/1.5 "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 1px 3px rgba(0,10,14,.95),0 0 10px rgba(0,20,28,.9);-webkit-text-stroke:3px rgba(0,10,14,.78);paint-order:stroke fill;text-align:center}
#wHud b{font-weight:500;color:#ffe2a8;margin-right:6px}#wHud i{font-style:normal;display:inline-block;margin-left:8px;color:#bfeef6;transition:transform .2s}
body.walk #wHud,body.walk #wExit{display:block}
#wExit{position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:31;display:none;min-height:44px;padding:0 14px;border:0;background:none;color:#e8e4da;font:13px "Shippori Mincho",serif;text-shadow:0 1px 8px rgba(0,20,28,.95);cursor:pointer}
#wCard{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translate(-50%,12px);z-index:32;width:min(460px,calc(100vw - 32px));box-sizing:border-box;padding:16px 18px 14px;color:#f3efe4;font:500 14px/1.75 "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 1px 10px rgba(0,16,22,1),0 0 2px rgba(0,16,22,.9);opacity:0;pointer-events:none;transition:opacity .15s,transform .15s}
#wCard.on{opacity:1;transform:translate(-50%,0);pointer-events:none}#wCard.on button,#wCard.on a{pointer-events:auto}
#wCard h3{margin:0 0 4px;font-size:17px;font-weight:500;letter-spacing:.12em}#wCard p{margin:0 0 8px}#wCard small{display:block;opacity:.75;font-size:12px}
#wCard .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
#wCard button,#wCard a{min-height:44px;padding:0 16px;border:1px solid rgba(240,228,200,.6);border-radius:22px;background:none;text-shadow:0 1px 3px #000,0 0 10px rgba(0,10,14,.95);font-weight:600;color:#f7f1e2;font:inherit;font-size:13.5px;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}
#wCard .pri{border-color:#ffe2a8;color:#ffe9bd}
#wTags{position:fixed;inset:0;pointer-events:none;z-index:6}
body:not(.walk) #wTags{display:none}
#wTags span{-webkit-text-stroke:3px rgba(0,8,12,.85);paint-order:stroke fill;position:absolute;left:0;top:0;transform:translate(-50%,-100%);color:#fff6e2;font:500 12.5px "Shippori Mincho",serif;letter-spacing:.2em;text-shadow:0 1px 8px rgba(0,20,28,1);white-space:nowrap;will-change:transform}
#wTags span small{display:block;text-align:center;font-size:12px;letter-spacing:.38em;opacity:.7;margin-top:2px;font-family:ui-sans-serif,system-ui}#wTags span.d{color:#bff4ff;font-family:ui-monospace,Menlo,monospace;letter-spacing:.12em;font-size:12px}
#wVeil{display:none}body.walk #say{background:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
@media (max-width:767px){#wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 150px)}#wHud{top:calc(env(safe-area-inset-top,0px) + 108px);max-width:calc(100vw - 32px);font-size:12.5px}}
@media (prefers-reduced-motion:reduce){#wCard{transition:none}}
body.wmf #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 200px)}@media (max-width:767px){body.wmf #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 250px)}}`;
document.head.appendChild(css);
const hud = Object.assign(document.createElement("div"), { id: "wHud" }); hud.setAttribute("aria-live", "polite");
const exitB = Object.assign(document.createElement("button"), { id: "wExit", type: "button", textContent: "地図にもどる", ariaLabel: "地図にもどる" });
const card = Object.assign(document.createElement("section"), { id: "wCard" }); card.setAttribute("aria-live", "polite");
const tags = Object.assign(document.createElement("div"), { id: "wTags" });
const veil = Object.assign(document.createElement("div"), { id: "wVeil" });
document.body.append(tags, veil, hud, exitB, card);

/* ---- 質感（Poly Haven の CC0。512px に縮めた写し）：地面・浜・岩・樹皮を、色はそのまま、きめだけ写実に。最初の画のあとで読む */
setTimeout(() => {
  const L = new THREE.TextureLoader(), base = new URL("tex/", import.meta.url).href;
  const detail = (img, k) => { const c = document.createElement("canvas"), n = 256; c.width = c.height = n; const x = c.getContext("2d"); x.drawImage(img, 0, 0, n, n); const d = x.getImageData(0, 0, n, n), a = d.data; let m = 0; for (let i = 0; i < a.length; i += 4) m += a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; m /= a.length / 4; for (let i = 0; i < a.length; i += 4) { const l = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, v = Math.max(0, Math.min(255, 255 * (1 + (l / m - 1) * k) * .94)); a[i] = a[i + 1] = a[i + 2] = v; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const use = (f, k, mats, rep) => L.load(base + f, tx => { const t = detail(tx.image, k); t.repeat.set(rep[0], rep[1]); mats.filter(Boolean).forEach(m => { m.map = t; m.needsUpdate = true; }); });
  L.load(base + "forest_ground_04.webp", tx => { const t = detail(tx.image, .55); t.repeat.set(90, 72); TERR.userData.dm = t; TERR.material.map = t; if (!window.__GU && TERR.material.color) TERR.material.color.setHex(0x8f9a6e); /* 12-09 本人「歩く画面の地面が白っぽい」：写真の地面がそろうまでの仮の地も、草と土の色に */ TERR.material.needsUpdate = true; });   /* 12-02 地面のきめは、地面の材質が入れかわっても必ず付ける（順番しだいで付かず、白っぽく見えることがあった） */
  if (Q.MAT) { use("bark_willow_02.webp", .7, [Q.MAT.trunk, Q.MAT.wood], [1, 2]); use("rock_face_03.webp", .6, [Q.MAT.stone, Q.MAT.stoneD], [1, 1]); }
}, 400);

/* ---- 記録の地区の基準点（2026-11-30 本人「点群は道具を使って表示できる仕様にして」＝ふだんは点群・方眼・走査の輪を出さない。「Qualia/scan」を選んだときだけ） */
const RC = { x: 29 + DX, z: -2 };
const scan = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: 0x9feaff, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
scan.rotation.x = -Math.PI / 2; scan.position.set(RC.x, SEA + 3.2, RC.z); scan.visible = false; S.add(scan);

/* ---- 船着場とフェリー */
const A0 = { x: -21, z: 1 };
function coast(from, to) { let last = null; for (let u = 0; u <= 1; u += .004) { const x = from.x + (to.x - from.x) * u, z = from.z + (to.z - from.z) * u; if (HN(x, z) > SEA + .35) last = { x, z }; else if (last && u > .05) break; } return last; }
const dirAB = new THREE.Vector2(RC.x - A0.x, RC.z - A0.z).normalize();
const landA = coast(A0, RC), landB = coast(RC, A0);
const PIER = 5.5, pierA = { x: landA.x + dirAB.x * PIER, z: landA.z + dirAB.y * PIER }, pierB = { x: landB.x - dirAB.x * PIER, z: landB.z - dirAB.y * PIER };
const wood = new THREE.MeshStandardMaterial({ color: 0x7a5a3e, roughness: .85 }), dark = new THREE.MeshStandardMaterial({ color: 0x3d3027, roughness: .9 });
const PL = (() => { const L = new THREE.TextureLoader(), base = new URL("tex/", import.meta.url).href, t = (f, c, r) => { const x = L.load(base + f); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(r[0], r[1]); if (c) x.colorSpace = THREE.SRGBColorSpace; return x; };
  return { deck: new THREE.MeshStandardMaterial({ map: t("pbr_cedar_512.webp", 1, [.25, 2.2]), normalMap: t("pbr_cedar_n_512.webp", 0, [.25, 2.2]), roughnessMap: t("pbr_cedar_r_512.webp", 0, [.25, 2.2]), color: 0xc9b08f, roughness: 1 }),
    post: new THREE.MeshStandardMaterial({ map: t("ut_concrete_1k.webp", 1, [.3, 1]), normalMap: t("ut_concrete_n_1k.webp", 0, [.3, 1]), color: 0xd8d4cc, roughness: .95 }) }; })();
/* 12-01 r26 P2：板の色が単調＝板ごとに日焼け・湿り・新しい板の差（色と木目の位置をずらす） */
PL.dv = [0xc9b08f, 0xa8916f, 0xd6c3a2, 0x9c8366, 0xbfa785, 0x8f7a60].map((c, k) => { const m = PL.deck.clone(); m.color.setHex(c); m.map = PL.deck.map.clone(); m.map.offset.set(k * .37, k * .61); m.map.needsUpdate = true; return m; });
function pier(a, b, digi) {
  const g = new THREE.Group(), len = Math.hypot(b.x - a.x, b.z - a.z) + 1.4, ang = Math.atan2(b.x - a.x, b.z - a.z);
  /* 2026-11-30 r12：板を並べた桟橋（Poly Haven CC0 の板の質感）。記録の地区は打ちっぱなしの杭と梁（CC0 のコンクリート） */
  const NP = 9, pw = 1.9 / NP;
  /* 12-10 板に見えた＝床板は幅 0.2 m の横板を 2〜3 cm の隙間で並べ、一枚ずつ長さ・高さ・向きを数 cm ずつ不ぞろいに（反り・浮き） */
  const NB = Math.floor(len / .235), rr = k => { const v = Math.sin(k * 127.1 + (digi ? 3 : 0)) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < NB; i++) { const L2 = 1.9 + (rr(i) - .5) * .16, pl = new THREE.Mesh(new THREE.BoxGeometry(L2, .06, .2), PL.dv[(i * 7 + (digi ? 1 : 0)) % PL.dv.length]); const zz = -len / 2 + .12 + i * .235;
    pl.position.set((rr(i + 50) - .5) * .06, SEA + .86 + (rr(i + 90) - .5) * .025 - Math.sin(zz / len * Math.PI + Math.PI / 2) * .03, zz); pl.rotation.set((rr(i + 7) - .5) * .03, (rr(i + 13) - .5) * .05, (rr(i + 21) - .5) * .025); pl.castShadow = pl.receiveShadow = true; g.add(pl); }
  for (const s of [-.9, .9]) { const bm = new THREE.Mesh(new THREE.BoxGeometry(.14, .2, len), digi ? PL.post : dark); bm.position.set(s, SEA + .72, 0); g.add(bm); }
  /* 12-01 r25 P2：杭は径 0.26 m（木）・0.3 m 角（コンクリート）、頭は梁の下で止め、二本ずつ横の繋ぎ材と斜めの筋かいで組む */
  for (let i = 0; i < 6; i++) { const zz = -len / 2 + .4 + i * (len - .8) / 5;
    for (const s of [-.9, .9]) { const p = new THREE.Mesh(digi ? new THREE.BoxGeometry(.3, 2.6, .3) : new THREE.CylinderGeometry(.13, .14, 2.6, 10), digi ? PL.post : dark); p.position.set(s, SEA - .68, zz); p.castShadow = true; g.add(p); }
    if (!digi) { const tie = new THREE.Mesh(new THREE.BoxGeometry(1.9, .14, .08), dark); tie.position.set(0, SEA + .25, zz + .15); g.add(tie);
      const br = new THREE.Mesh(new THREE.BoxGeometry(2.05, .1, .06), dark); br.position.set(0, SEA - .05, zz - .15); br.rotation.z = (i % 2 ? 1 : -1) * .33; g.add(br); } }
  g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); g.rotation.y = ang; S.add(g); return g;
}
pier(landA, pierA, 0);   /* 12-01：記録の地区の側の桟橋は置かない（陸続き） */
const ferry = new THREE.Group();
{
  /* 船体（12-01 r26 P1）：箱をやめ、平面形（丸い艫・細る舳先）を押し出し、角を丸める。喫水の帯・防舷の黒い縁・白い舷墻 */
  const hullShape = (w, sb) => { const h = w / 2, sh = new THREE.Shape(); sh.moveTo(-h + sb, -2.6); sh.lineTo(h - sb, -2.6); sh.quadraticCurveTo(h, -2.6, h, -2.6 + sb); sh.lineTo(h, 1.0); sh.bezierCurveTo(h, 2.6, h * .45, 3.7, 0, 4.2); sh.bezierCurveTo(-h * .45, 3.7, -h, 2.6, -h, 1.0); sh.lineTo(-h, -2.6 + sb); sh.quadraticCurveTo(-h, -2.6, -h + sb, -2.6); return sh; };
  const xg = (w, d, bev) => { const g = new THREE.ExtrudeGeometry(hullShape(w, .5), { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 16 }); g.rotateX(Math.PI / 2); g.translate(0, d, 0); return g; };
  const hull = new THREE.Mesh(xg(2.3, .62, .08), new THREE.MeshStandardMaterial({ color: 0xe9e5da, roughness: .45 })); hull.position.y = -.05; ferry.add(hull);
  const band = new THREE.Mesh(xg(2.36, .2, .05), new THREE.MeshStandardMaterial({ color: 0x23414d, roughness: .5 })); band.position.y = -.12; ferry.add(band);
  const fend = new THREE.Mesh(xg(2.4, .06, .03), new THREE.MeshStandardMaterial({ color: 0x2a2c2d, roughness: .9 })); fend.position.y = .52; ferry.add(fend);
  /* 船室（2026-11-30）：腰壁・四隅の柱・内へ引いた窓ガラス・張り出した屋根・扉。白い箱に見えないように */
  { const wm = new THREE.MeshStandardMaterial({ color: 0xeeeae0, roughness: .6 }), gm = new THREE.MeshStandardMaterial({ color: 0x3d5560, roughness: .12, metalness: .3 }), fm = new THREE.MeshStandardMaterial({ color: 0x5d6466, roughness: .45, metalness: .5 }), tm = new THREE.MeshStandardMaterial({ color: 0xdcd8ce, roughness: .6 });
    const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z - 1.1); ferry.add(o); return o; };
    add(new THREE.BoxGeometry(1.8, .55, 1.8), wm, 0, .9, 0);
    add(new THREE.BoxGeometry(1.7, .5, 1.7), gm, 0, 1.42, 0);
    for (const cx of [-.87, .87]) for (const cz of [-.87, .87]) add(new THREE.BoxGeometry(.07, .52, .07), fm, cx, 1.42, cz);
    for (const cx of [-.29, .29]) { add(new THREE.BoxGeometry(.04, .5, .04), fm, cx, 1.42, .86); add(new THREE.BoxGeometry(.04, .5, .04), fm, cx, 1.42, -.86); }
    add(new THREE.BoxGeometry(1.8, .06, 1.8), fm, 0, 1.69, 0);
    add(new THREE.BoxGeometry(2.0, .05, 2.1), tm, 0, 1.73, -.05); add(new THREE.BoxGeometry(1.82, .04, 1.82), fm, 0, 1.17, 0);
    add(new THREE.BoxGeometry(.55, .9, .03), wm, .45, 1.08, -.92); add(new THREE.BoxGeometry(.32, .3, .035), gm, .45, 1.3, -.925); }
  /* 舳先・手すり（2026-11-30 r11：渡るあいだ、船に乗っているのが見えるように） */
  const hm = new THREE.MeshStandardMaterial({ color: 0xe9e3d4, roughness: .55 }), rm = new THREE.MeshStandardMaterial({ color: 0x8b9497, roughness: .4, metalness: .6 });
  const deck = new THREE.Mesh(xg(2.18, .03, 0), new THREE.MeshStandardMaterial({ color: 0x8f7a5e, roughness: .85 })); deck.position.y = .6; ferry.add(deck);
  { const pts = hullShape(2.16, .45).getSpacedPoints(60).map(v => new THREE.Vector3(v.x, 1.0, v.y)); const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, .025, 6, true), rm); ferry.add(rail);
    const pg = new THREE.CylinderGeometry(.018, .018, .42, 6); for (let k = 0; k < 60; k += 3) { const v = pts[k]; const p = new THREE.Mesh(pg, rm); p.position.set(v.x, .8, v.z); ferry.add(p); } }
  ferry.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false } });
  /* 引き波（船尾から V 字に開く泡の筋）と舳先のしぶき：面と式で描く（光の点は使わない）。渡るあいだだけ */
  const wakeU = { uT: { value: 0 }, uA: { value: 0 } };
  const wakeM = new THREE.ShaderMaterial({ uniforms: wakeU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vU;uniform float uT,uA;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float y=vU.y,x=abs(vU.x-.5)*2.;float edge=smoothstep(.5,.92,x)*smoothstep(1.,.9,x);float mid=smoothstep(.35,0.,x)*(1.-y)*.9;float fo=n(vec2(vU.x*18.,y*26.+uT*3.))*.6+n(vec2(vU.x*40.,y*60.+uT*5.))*.4;float a=(edge*.9+mid)*smoothstep(.45,.75,fo)*(1.-y)*uA;gl_FragColor=vec4(vec3(.94,.97,.97),a*.85);}` });
  const wg = new THREE.BufferGeometry(); { const P = [], U = [], I = [], NY = 24; for (let j = 0; j <= NY; j++) { const t = j / NY, w = .25 + t * 8, zz = 3.6 - t * 20; for (let i = 0; i <= 1; i++) { P.push((i - .5) * 2 * w, .02, zz); U.push(i, t); } if (j) { const b = (j - 1) * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } wg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); wg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); wg.setIndex(I); }
  const wake = new THREE.Mesh(wg, wakeM); wake.renderOrder = 2; ferry.add(wake);
  const sprayM = wakeM.clone(); sprayM.uniforms = wakeU; sprayM.fragmentShader = `varying vec2 vU;uniform float uT,uA;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float fo=n(vec2(vU.x*14.+uT*.7,vU.y*9.-uT*6.));float a=smoothstep(.42,.8,fo)*sin(vU.y*3.1416)*smoothstep(0.,.25,vU.x)*smoothstep(1.,.6,vU.x)*uA;gl_FragColor=vec4(vec3(.96,.98,1.),min(1.,a*1.3));}`;
  const spray = []; for (const sx of [-1, 1]) { const sg = new THREE.PlaneGeometry(2.2, .9, 1, 1); sg.translate(1.1, .45, 0); const m = new THREE.Mesh(sg, sprayM); m.position.set(sx * .3, .2, 3.5); m.rotation.y = sx > 0 ? -Math.PI / 2 + .55 : Math.PI / 2 - .55; m.rotation.z = sx * .0; ferry.add(m); spray.push(m); }
  ferry.userData.fx = { wakeU, wake, spray }; wake.visible = false; spray.forEach(m => m.visible = false);
  S.add(ferry);
}
const ferryAt = 0;
function dockFerry() { const p = pierA, d = 1; ferry.position.set(p.x + dirAB.x * d * 3.4, SEA + .15, p.z + dirAB.y * d * 3.4); ferry.rotation.y = Math.atan2(dirAB.x, dirAB.y); }
dockFerry(); ferry.visible = false;   /* 12-01 出航の場面を外した＝桟橋の先で船室が画面をふさいだ（採点 P1） */
function onPier(x, z) {
  for (const [a, b] of [[landA, pierA]]) { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, t = ((x - a.x) * dx + (z - a.z) * dz) / L2; if (t < -.15 || t > 1.08) continue; if (Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < .85) return 1; }
  return 0;
}

/* 物語の立て札の面（2026-11-30 r19：無地で何の札か分からなかった）＝墨の字「町の物語」と、古びた板の木目 */
let _sm = null; function storyMats() { if (_sm) return _sm; const c = document.createElement("canvas"); c.width = 384; c.height = 234; const g = c.getContext("2d");
  g.fillStyle = "#cdbb94"; g.fillRect(0, 0, 384, 234); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(110,85,50,${.05 + Math.random() * .08})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * 234; g.moveTo(0, y); g.bezierCurveTo(120, y + 6, 260, y - 6, 384, y + 3); g.stroke(); }
  g.fillStyle = "#2b2520"; g.font = '700 64px "Shippori Mincho", serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("町の物語", 192, 100); g.font = '600 26px "Shippori Mincho", serif'; g.fillText("近づいて、読む", 192, 180);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const side = new THREE.MeshStandardMaterial({ color: 0xb9a57e, roughness: .9 }), face = new THREE.MeshStandardMaterial({ map: t, roughness: .9 });
  return _sm = [side, side, side, side, face, face]; }
/* ---- 冒険（端末の中だけ） */
/* 2026-12-01 島のストーリー（01_経営/01_経営/03_資料/島のストーリー展開_2026-12-01.md）：序→一→二→三→四→五→終。碧は一言の字幕で行き先を示し、章の終わりに目を上げる問いを一つ */
const CHN = ["序", "一", "二", "三", "四", "五", "終"], PORT = "胡蝶島港 Qualia Port";
const QS = [
  { id: "wake", at: "beach", title: "浜で目を覚ます", n: "目を覚ます", pts: [[-10, 31.5, "足もとの砂。波が寄せるたびに、粒が少し動く。"]], aoi: "ここは胡蝶島（こちょうじま）。手でふれられる島です。まず、足もとの砂の音を聞いてみて。", look: "いま、あなたの足もとには何がありますか。", mat: 0xffe3b0 },
  { id: "uv", at: "forest", title: "森で、見えない色を三つ", n: "見えない色",
    pts: [[-32, -5, "白い花の真ん中に、ミツバチには見える模様が浮かぶ。蜜のありかを示す模様（紫外の模式）。"], [-30, -1, "ミツバチの目は、紫外・青・緑の三つの色で世界を受けとる。人の三つとは並びがずれている（模式）。"], [-35.5, 2.5, "赤い実は、ミツバチには見分けにくい。赤を受けとる受容体がないため（模式）。"]],
    look: "画面を下ろして。いちばん近い花は、何色に見えますか。", aoi: "同じ花でも、ミツバチには模様が見える。三つ、探してみましょう。", cargo: "見えない色", mat: 0xb69cff },
  { id: "story", at: "town", title: "町で、物語を三つ", n: "物語",
    pts: [[-13, 11, "通りや坂の名は、昔そこにあった川や地形の名を残していることがある。"], [-4.2, 12.6, "季語の「小春」は、冬のはじめの暖かな日のこと。冬の言葉なのに、春の字が入る。"], [-1, -1, "七十二候は、およそ五日ごとに名が替わる。一年を七十二の景色で数える暦。"]],
    look: "いま見えている道に、昔の名前はあると思いますか。", aoi: "名前を知ると、同じ道が違って見えます。町の人の言葉を集めて。", cargo: "町の物語", mat: 0xffd08a },
  { id: "eyes", at: "hall", title: "館で、生き物の目をひとつ借りる", n: "借りた目", aoi: "三つの館は、生き物の見方の入口。どれか一つ、借りてみて。", look: "目を上げて。いま一番速く動いているものは何ですか。", cargo: "借りた目" },
  { id: "port", at: "port", title: PORT + " で、積み荷の地図を見る", n: "港", aoi: "胡蝶島港へ案内します。桟橋の先に、積み荷の地図と灯台があります。", look: "画面から目を上げて。波の音は、どこから聞こえますか。" },
  { id: "mem", at: "hall", title: "Qualiaverse 研究所で、町の記憶を三つ", n: "町の記憶",
    pts: [[-0.6, -16.4, "大宮の記録：氷川参道は、ケヤキを中心とした約 2 km の並木道。"], [0.6, -15.8, "川越の記録：一番街には、蔵造りの町並みと時の鐘が残る。"], [1.2, -17.6, "渋谷の記録：渋谷は台地にはさまれた谷。渋谷川の上流は暗渠になっている。"]],
    look: "記録に残らないものを、一つ思い浮かべて。音、におい、温度。", aoi: "館の広場の西、Qualiaverse 研究所へ。2 階が記録室、わたしが生まれた所です。床下には古い記録の箱がある。荷が届くと、記録に色が戻ります。", mat: 0x8fe8ff },
  { id: "real", title: "実際の町で、確かめる", n: "", aoi: "胡蝶島港へ戻りましょう。港から、ほんとうの町へ出られます。同じ道具を持って。", look: "明日、いつもの道で、何を探しますか。" }];
let qs = { s: 0, f: {}, cargo: [], col: 0 }; try { qs = Object.assign(qs, JSON.parse(localStorage.getItem("qw-quest2") || "{}")) } catch (e) { }
const qsave = () => { try { localStorage.setItem("qw-quest2", JSON.stringify(qs)) } catch (e) { } };
const marks = [];
const FLM = { sg: new THREE.CylinderGeometry(.004, .006, 1, 4).translate(0, 0, 0), pg: (() => { const g = new THREE.SphereGeometry(.03, 7, 4); g.scale(1.25, .18, .6); g.translate(.03, 0, 0); return g })(), cg: new THREE.IcosahedronGeometry(.0125, 0).scale(1, .4, 1) /* 12-20 丸い玉が目鼻に見えた＝低く角のある葯のかたまりに */, st: new THREE.MeshStandardMaterial({ color: 0x55703c, roughness: .9 }), pe: new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: .75, side: THREE.DoubleSide }), ce: new THREE.MeshStandardMaterial({ color: 0xd9b23a, roughness: .8 }) };
// meadow362: one unmarked, physical flower clump by the path.
if(window.__Z2){
 const bunch=new THREE.Group(),stem=new THREE.InstancedMesh(FLM.sg,FLM.st,12),
 petal=new THREE.InstancedMesh(FLM.pg,FLM.pe,60),core=new THREE.InstancedMesh(FLM.cg,FLM.ce,12);
 const tmp=new THREE.Object3D(),local=new THREE.Object3D(),heads=[];
 // Keep the inner petal on the corolla and cup the free end.
 petal.geometry=petal.geometry.clone();
 const petal379=petal.geometry.attributes.position;
 for(let i=0;i<petal379.count;i++){
  const x=petal379.getX(i),z=petal379.getZ(i),u=Math.max(0,(x-.009)/.059);
  petal379.setY(i,petal379.getY(i)+u*u*.007+u*z*z*7);
 }
 petal.geometry.computeVertexNormals();
 bunch.name='forest-bloom362';bunch.add(stem,petal,core);
 for(let k=0;k<12;k++){
  const a=k*2.4,r=k?.08+k%3*.07:0,h=k<7?.22+(k*37%23)/100:.51+.024*(k-7),lean=(k*13%7-3)*.03;
  const x=(k<7?-15.75:-19.75)+Math.cos(a)*r*.91,z=(k<7?-4.45:-10.75)+Math.sin(a)*r*.47;
  const hd=new THREE.Group();hd.userData.corolla313=true;
  // Tilt each flower toward the opening, with a fixed world direction.
  hd.rotation.set(.43+.19*Math.cos(a),.37+.53*Math.sin(a),0,"YXZ");
  bunch.add(hd);heads.push({hd,x,z,h,lean});
 }
 function place362(g){
  const p=g.attributes.position,n=g.parameters.widthSegments,m=g.parameters.heightSegments;
  for(let k=0;k<heads.length;k++){
   const {hd,x,z,h,lean}=heads[k];
   const u=(x-p.getX(0))*n/(p.getX(n)-p.getX(0)),v=(z-p.getZ(0))*m/(p.getZ(m*(n+1))-p.getZ(0));
   const i=Math.floor(u),j=Math.floor(v),a=j*(n+1)+i,b=a+n+1,U=u-i,V=v-j;
   const y=(U+V<=1?p.getY(a)*(1-U-V)+p.getY(a+1)*U+p.getY(b)*V:p.getY(b+1)*(U+V-1)+p.getY(a+1)*(1-V)+p.getY(b)*(1-U))-.012;
   tmp.position.set(x+lean*(h+.003)/2,y+(h+.003)/2,z);tmp.rotation.z=-Math.atan(lean);tmp.scale.y=(h+.003)*Math.hypot(1,lean);tmp.updateMatrix();stem.setMatrixAt(k,tmp.matrix);
   hd.position.set(x+lean*h,y+h,z);hd.updateMatrix();
   local.position.set(0,.008,0);local.rotation.set(0,0,0);local.updateMatrix();core.setMatrixAt(k,local.matrix.premultiply(hd.matrix));
   for(let f=0;f<5;f++){
    const angle=f*1.256637;local.position.set(Math.cos(angle)*.007,.003,-Math.sin(angle)*.007);local.rotation.set(0,angle,.048*Math.sin(4.2*k+1.7*f),"YXZ");local.updateMatrix();
    petal.setMatrixAt(5*k+f,local.matrix.premultiply(hd.matrix));
   }
  }
  for(const im of [stem,petal,core]){im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere()}
  g.addEventListener('dispose',function swap(){g.removeEventListener('dispose',swap);if(TERR.geometry!==g&&bunch.parent)place362(TERR.geometry)});
 }
 S.add(bunch);place362(TERR.geometry);
}
const flowerTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.3, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t })();
QS.forEach((q, qi) => (q.pts || []).forEach((p, i) => {
  let x, z, txt; if (typeof p[0] === "string") { const s = byS(p[0]); const k = .55; x = s.x + (RC.x - s.x) * .0 + (s.x < RC.x ? 1 : -1) * s.r * k; z = s.z + s.r * k; txt = p[1]; } else { [x, z, txt] = p; if (window.__Z2) { const P = window.__Z2.P; if (q.id === "wake") { x = P.beach[0] - 1.7; z = P.beach[1] - 1.7; } if (q.id === "mem") { x += P.lab[0] - 3.4; z += P.lab[1] + 20.6; } } }   /* 12-16：z2 では、浜の砂と研究所の印もその場所へ */
  const y = HN(x, z), g = new THREE.Group(); g.position.set(x, y, z);
  if (q.id === "uv") { /* 12-02 r40：白い傘の模型をやめ、地面から生える白い野の花の株に（実寸 20〜45 cm・花びら 5 枚・黄色い芯） */
    const stM = FLM.st, peM = FLM.pe, ceM = FLM.ce; for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, r = k ? .08 + (k % 3) * .07 : 0, h = .22 + ((k * 37 + i * 11) % 23) / 100, bx = Math.cos(a) * r, bz = Math.sin(a) * r, lean = ((k * 13) % 7 - 3) * .03;
      const st = new THREE.Mesh(FLM.sg, stM); st.scale.y = h; st.position.set(bx + lean * h / 2, h / 2, bz); st.rotation.z = -lean; g.add(st);
      const hd = new THREE.Group(); hd.position.set(bx + lean * h, h, bz); hd.rotation.set(-.5 + ((k * 7) % 5) * .15, a, 0); for (let p = 0; p < 5; p++) { const pe = new THREE.Mesh(FLM.pg, peM); pe.rotation.y = p * 1.2566 + k * .3; pe.position.set(Math.cos(p * 1.2566) * .028, 0, Math.sin(p * 1.2566) * .028); hd.add(pe); } const ce = new THREE.Mesh(FLM.cg, ceM); ce.position.y = .008; ce.userData.corolla313=true; hd.add(ce); g.add(hd); } }
  else if (q.id === "story") { const ps = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.1, .12), wood); ps.position.y = .55; ps.position.z = .1; /* 札の向き：見る側＝-z の面。柱はその裏へ */ g.add(ps); const bd = new THREE.Mesh(new THREE.BoxGeometry(.9, .55, .06), storyMats()); bd.position.y = 1.1; g.add(bd); }
  else if (q.id === "wake") { }
  else { const sh = new THREE.Mesh(new THREE.OctahedronGeometry(.32), new THREE.MeshStandardMaterial({ color: 0x8aa6ad, roughness: .35, metalness: .6 })   /* 12-01 周 14：光る印は光の点に見えた＝光らない金属の印に */); sh.position.y = 1.2; g.add(sh); g.userData.spin = sh; }
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flowerTex, color: q.mat, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.y = 1; gl.scale.set(2.2, 2.2, 1); g.add(gl); gl.visible = false;   /* r40：光の点に見える足すだけの光は出さない */
  S.add(g); marks.push({ q: qi, i, x, z, txt, g, gl });
}));
/* 12-01 周 1：見どころが家・幹の当たりの中にあると、そこへ歩いて届かず章が進まない（町の 2 つが家の中だった）＝当たりの外 1 m へ出す */
function clearMarks() { const C = W.colliders ? W.colliders() : []; if (!C.length) return false; const B = (window.__yume && window.__yume.bld) || [];
  /* r38：印・カードの出る所は建物から 6 m 以上離れた、歩ける広い所だけ（起動のたびに自動で確かめ、足りなければ近くの開けた所へ移す） */
  const okAt = (x, z) => walkable(x, z) && HN(x, z) > SEA + .95 && [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => Math.abs(HN(x + a, z + b) - HN(x, z)) < .7) && B.every(c => Math.hypot(x - c.x, z - c.z) >= (c.r || 1) + 3.5) && C.every(c => Math.hypot(x - c.x, z - c.z) >= c.r + 1.2);
  marks.forEach(m => { if (okAt(m.x, m.z)) return; let best = null; for (let r = 1; r <= 14 && !best; r += 1) for (let a = 0; a < 6.283 && !best; a += .4) { const x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; if (okAt(x, z)) best = [x, z]; } if (best) { m.x = best[0]; m.z = best[1]; m.moved = 1; } }); marks.forEach(m => { for (let k = 0; k < 4; k++) C.forEach(c => { const dx = m.x - c.x, dz = m.z - c.z, d = Math.hypot(dx, dz) || .01, need = c.r + 1; if (d < need) { m.x = c.x + dx / d * need; m.z = c.z + dz / d * need; } }); m.g.position.set(m.x, HN(m.x, m.z), m.z); }); return true; }
{ let n = 0; const iv = setInterval(() => { if ((window.__yume && window.__yume.colliders && window.__utsutsu && window.__utsutsu.colliders && clearMarks() && ++n > 6) || n > 240) clearInterval(iv); n++; }, 500); }
function refreshMarks() { marks.forEach(m => { m.g.visible = !qs.f[m.q + "_" + m.i] && m.q >= qs.s; m.gl.visible = false /* 光の点は外した 2026-11-30 */ }); }
refreshMarks();

/* ---- 旅人（三人称で後ろから見る） */
const me = new THREE.Group();
{ const robe = new THREE.Mesh(new THREE.CylinderGeometry(.22, .42, 1.25, 14), new THREE.MeshStandardMaterial({ color: 0xeeeae0, roughness: .8 })); robe.position.y = .62; me.add(robe);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(.42, .44, .16, 14), new THREE.MeshStandardMaterial({ color: 0x2f8a8e, roughness: .7 })); hem.position.y = .08; me.add(hem);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf1dcc8, roughness: .7 })); head.position.y = 1.45; me.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * .62), new THREE.MeshStandardMaterial({ color: 0x1f6f73, roughness: .6 })); hair.position.y = 1.47; hair.rotation.x = .25; me.add(hair);
  me.traverse(o => { if (o.isMesh) o.castShadow = true }); me.visible = false; S.add(me); }
/* ---- 目の高さで歩く場所（森と町） */
/* 12-16：z2 の島では、場所の表を z2/world.js の実際の場所から作る（前は古い島の座標のままで、浜に着いても「浜の問い」が出なかった）。n＝その館の名 */
const Z2Z = window.__Z2 ? [["forest", "forest", 17], ["town", "town", 17], ["hall", "museum", 10], ["hall", "yose", 8], ["hall", "lab", 14], ["beach", "beach", 8], ["port", "port", 9]].map(([id, k, r]) => ({ id, k, x: window.__Z2.P[k][0], z: window.__Z2.P[k][1], r, get n() { return id === "hall" ? (window.FAC || {})[k] : ""; } })) : null;
function walkZone() {
  if (!Z2Z) return ZONES.find(z => Math.hypot(W.x - z.x, W.z - z.z) < z.r);
  if (W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 8) { const k = W.atId === "hall" ? "museum" : W.atId; return Z2Z.find(z => z.k === k); }   /* 降りた場所のそばは、その場所（湖・岬・塔はどの区でもない） */
  const L = window.__Z2.LAKE; let b, bk = 1; for (const z of Z2Z) { const q = Math.hypot(W.x - z.x, W.z - z.z) / z.r; if (q < bk) { bk = q; b = z; } }
  return b && b.k !== "lab" && Math.hypot(W.x - L.x, W.z - L.z) < Math.max(L.a, L.b) + 5 ? undefined : b;
}
const ZONES = [{ id: "forest", x: -48, z: -3, r: 11 }, { id: "town", x: -7, z: 6, r: 21 }, { id: "hall", x: -3.2, z: -21, r: 7 }, { id: "beach", x: -9, z: 34, r: 7 }];/* 12-02 r59 浜に着いたら案内を「浜 ここで」に */

/* ---- 碧はいつも隣を歩く（言葉は画面の下に小さな字幕で） */
const aoi = me.clone(true); aoi.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); } }); aoi.scale.setScalar(.96); aoi.visible = false; S.add(aoi);
aoi.children[3] && aoi.children[3].material.color.set(0x37b8b0);
const sub = Object.assign(document.createElement("p"), { id: "wSub" }); sub.setAttribute("aria-live", "polite"); document.body.appendChild(sub); const subPos = () => { const h = document.getElementById("wHud"); if (!h || !document.body.classList.contains("walk")) return; const r = h.getBoundingClientRect(); if (r.height) sub.style.setProperty("top", Math.round(r.bottom + 12) + "px", "important"); }; setInterval(subPos, 100); new MutationObserver(subPos).observe(sub, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] }); addEventListener("resize", subPos);   /* 12-07 仕上げ：字幕が出る瞬間にも「次：…」の下へ（言葉は変えない） */   /* 2026-12-07 P1：碧の字幕はいつも上の「次：…」の下に置く（PC で重なった） */
css.textContent += `#wSub{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 58px);z-index:29;margin:0;width:min(520px,calc(100vw - 32px));text-align:center;color:#f4f0e6;font:600 13px/1.6 "Shippori Mincho",serif;text-shadow:0 1px 3px #000,0 0 12px rgba(0,10,14,.95);opacity:0;transition:opacity .5s;pointer-events:none}#wSub.on{opacity:1}body.walk #wSub{display:block}@media (max-width:767px){#wSub{top:calc(env(safe-area-inset-top,0px) + 114px);font-size:12.5px}}`;
let subT = 0, subHold = 0; function aoiSay(t, ms = 6000, hold) { if (/[？?]|か。/.test(t) && card.classList.contains("on") && card.querySelector("small")) return; const now = performance.now(); if (!hold && now < subHold) return; if (hold) subHold = now + ms; sub.innerHTML = ("碧：" + t).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/「[^」]{1,14}」/g, m => `<span style="white-space:nowrap">${m}</span>`);   /* 12-20 道具の名を途中で折らない */ sub.classList.add("on"); if (HF && AV) HF.say(AV, W, t); clearTimeout(subT); subT = setTimeout(() => sub.classList.remove("on"), Math.max(ms, 9000)); }
/* 場所ごとの問い（2026-11-30）：近づくと碧が一つだけ置く。一度の訪れで一回まで。目と耳と体を、画面の外の景色へ */
const ASK = {
  forest: "画面から目を上げてみてください。いちばん近い木の幹に、触れられますか。",
  town: "顔を上げてみてください。いま聞こえる音のうち、人が立てている音はいくつありますか。",
  hall: "あなたの部屋にある物で、百年後も残りそうなものは何ですか。",
  yose: "目を閉じてみてください。きのう聞いただれかの声を、一つ思い出せますか。",
  lab: "身のまわりで、毎日少しずつ変わっているものを、一つ探してみてください。",
  beach: "耳をすませて。いちばん遠くの音は、どの方角から来ていますか。",
  pier: "足の裏に気持ちを向けてみてください。いま立っている所は、固いですか、やわらかいですか。",
  tower: "この塔は光で距離を測ります。いま、いちばん近い壁まで、何歩くらいだと思いますか。",   /* r30：壁に囲まれた所で「遠く」を聞かない */
  rec: "写真に残らないものを一つ。いまの空気は、どんなにおいですか。",
  plaza: "窓の外の建物の角を、目でゆっくりなぞってみてください。"
};
const asked = new Set();
function askStep() {
  if (HF) HF.step(W, AV, Q);
  if (W.crossing) return; let id = "";
  SP.forEach(s => { if (ASK[s.id] && !right(s.x, s.z) && Math.hypot(W.x - s.x, W.z - s.z) < Math.max(4, s.r * 1.05)) id = s.id; });
  if (!id && (Math.hypot(W.x - pierA.x, W.z - pierA.z) < 4)) id = "pier";
  const D = window.__utsutsu && window.__utsutsu.devices; if (!id && Array.isArray(D)) { let bd = 1e9; D.forEach(d => { if (!d || !isFinite(d.x)) return; const dd = Math.hypot(W.x - d.x, W.z - d.z); if (dd < (d.id === "hall" ? 9 : 4) && dd < bd) { bd = dd; id = d.id === "hall" ? "rec" : d.id; } }); }   /* r31：いちばん近い装置の問いだけ（館の前で塔の問いを出さない） */
  const curAt = QS[qs.s] && QS[qs.s].at; if ((id === "forest" || id === "town") && curAt && curAt !== id) return; /* 冒険の題と問いをそろえる（r19） */
  if ((HF && W._hama) || (id === "beach" && !asked.has("hama"))) return;   /* 12-16：問いは一度に一つ。「浜の問い」が終わってから、耳の問いを出す（スマホで字が重なった） */
  if (id && ASK[id] && !asked.has(id) && !(card.classList.contains("on") && card.querySelector("small"))) { asked.add(id); aoiSay(ASK[id], 8000); }   /* r37 P2：カードに問いがあるあいだは、碧の問いを重ねない */
}
/* 本物の碧（x/02 と同じ VRM と動きの部品）を、歩きはじめた最初のこまのあとに読む。読めるまでは仮の姿 */
let AV = null, AVroot = null, avP = null, mapAoi = null;
const _avlp = new THREE.Vector3(); function avLightSync() { const L = AV && AV.faceLight; if (!L || !AVroot) return; if (L.parent !== S) { L.userData.lp = L.position.clone(); L.userData.i0 = L.intensity; S.add(L); } let vis = AVroot.visible && !!AVroot.parent; for (let o = AVroot.parent; vis && o; o = o.parent) if (!o.visible) vis = false; L.intensity = vis ? L.userData.i0 : 0; if (vis) { AVroot.updateMatrixWorld(); L.position.copy(_avlp.copy(L.userData.lp).applyMatrix4(AVroot.matrixWorld)); } }
let _vrm = null; const vrmGet = () => _vrm || (_vrm = fetch("/x/02/assets/aoi/aoi.vrm").then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)));
function loadAoi() {
  if (avP) return avP;
  return avP = (async () => {
    const [{ GLTFLoader }, { MeshoptDecoder }, V, { AoiMotion }, buf] = await Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/libs/meshopt_decoder.module.js"), import("@pixiv/three-vrm"), import("/x/02/kit/aoi_motion90.js?v=1216r"), vrmGet()]);
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); l.register(p => new V.VRMLoaderPlugin(p)); const g = await l.parseAsync(buf, ""), v = g.userData.vrm;
    V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(v);
    v.scene.traverse(o => { o.frustumCulled = false; if (o.isMesh) o.castShadow = true }); v.humanoid.resetNormalizedPose(); v.update(0); v.scene.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(v.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; v.scene.scale.setScalar(sc); v.scene.position.y = -bx.min.y * sc;   /* 実寸：身の丈 約 1.6 m */
    AVroot = new THREE.Group(); AVroot.visible = !!W.on && !W.crossing; AVroot.add(v.scene); S.add(AVroot); W._avr = AVroot; { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const cx = cv.getContext("2d"), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(.5, "rgba(0,0,0,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64); const sh = new THREE.Mesh(new THREE.PlaneGeometry(.95, .8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, opacity: .7 })); sh.rotation.x = -Math.PI / 2; sh.position.y = .025; sh.renderOrder = 1; AVroot.add(sh); }   /* 12-10 採点：碧が浮いて見える＝足もとにやわらかい接地の影 */
    { const M = []; v.scene.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m && !M.some(x => x.m === m)) M.push({ m, t: m.transparent, o: m.opacity, d: m.depthWrite }); }); }); W._avFade = { M, f: 0, t0: 0 }; M.forEach(x => { x.m.transparent = true; x.m.opacity = 0; x.m.needsUpdate = true; }); }   /* 12-08 本人：碧は読み込めたら、ふわっと現れる */
    window.__aoiReady = 1; AV = new AoiMotion(v, { root: AVroot, reducedMotion: RM, wind: .3, startCalm: 1, posture: "natural", uprightWeight: .30, faceLight: .5, groundAt: (x, z) => groundY(x, z) });   /* 12-02 r39 本人「足が変な風に伸びる」：sight と同じく足ごとに地面の高さで踏み、腰は低いほうの足に合わせる */
    const rx = Math.cos(W.yaw), rz = -Math.sin(W.yaw); AVroot.position.y = groundY(W.x + rx, W.z + rz); AV.place(W.x + rx, W.z + rz, Math.atan2(-Math.sin(W.yaw), -Math.cos(W.yaw)));
    aoi.visible = false;
  })().catch(e => { console.warn("碧の姿を読み込めませんでした", e?.message ?? e); });
}
/* 地図の上の大きな碧（AS=3）は、歩くあいだ隠す */
function findMapAoi() {
  if (mapAoi) return mapAoi; const g = S.children.find(o => o.userData?.islandMapAoi===true) || S.children.find(o => o.isGroup && o !== AVroot && Math.abs(o.scale.x - 3) < 1e-6 && o.children[0] && o.children[0].children[0] && (() => { let k = false; o.traverse(m => { if (m.isSkinnedMesh) k = true }); return k })());
  const h = S.children.find(o => o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.innerRadius === 1.1 && o.geometry.parameters.outerRadius === 1.5);
  if (g) mapAoi = [g, h].filter(Boolean); return mapAoi;
}
function showMapAoi(on) { const m = findMapAoi(); if (m) m.forEach(o => o.visible = on); }
// 靴や裾が岸に掛からないよう中心と周囲を確認。桟橋上は既存の判定を優先する。
function sideFootDry(x,z) {
 if(!dry(x,z))return false;
 if(onPier(x,z))return true;
 const r=.22;
 return dry(x+r,z)&&dry(x-r,z)&&dry(x,z+r)&&dry(x,z-r);
}
function bankFactor(x,z,ux,uz){
 // Incline over a stride, with equal care on descent. Piers and floors use groundY.
 const h0=groundY(x-.12*ux,z-.12*uz),h1=groundY(x+.68*ux,z+.68*uz);
 const slope=Math.abs(h1-h0)/.8;
 if(!Number.isFinite(slope)||slope<=.25)return 1;
 const blend=Math.min(1,(slope-.25)/.31);
 return 1-.60*blend*blend*(3-2*blend);
}
function stepAoi(dt, t, fx, fz) {
  let rx = Math.cos(W.yaw), rz = -Math.sin(W.yaw), nar = innerWidth / innerHeight < .8, atH = W.atId === "hall" && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 2.5 && !(window.__Z2 && Math.hypot(W.x - window.__Z2.P.museum[0], W.z - window.__Z2.P.museum[1]) > 9) /* 12-10 B1：広場（館から 9 m より先）では碧を横へ寄せない＝館の正面と碧をいっしょに見せる */, sr = nar ? (atH ? 1.1 : .5) : (atH ? 2.2 : 1.1), sf = nar ? 6.5 : 2.8; const plz = W.atId === "hall" && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 2.5 && window.__Z2 && Math.hypot(W.x - window.__Z2.P.museum[0], W.z - window.__Z2.P.museum[1]) > 9; if (plz) { sr = nar ? -.4 : -.9; sf = nar ? 6.5 : 4.2; }   /* 12-10 B1：博物館の前の広場では碧を左寄りの前に＝館の正面といっしょに見せる */   if (W.nearAv && nar) { sf = 3.3; sr = .35; }   /* 12-11 地層：切り通しの手前に立つ */ /* r76b：博物館の前では碧を横へ寄せて展示を隠さない */   /* r38：スマホは碧を少し先に＝字幕の段より上に見える */ const lane = window.mitsuSidewalk?.island(W,cam,dt,(x,z,r)=>sideFootDry(x,z)&&!hitCol(x,z,r)&&Math.abs(groundY(x,z)-groundY(W.x,W.z))<.85);
  if(lane){sr=lane.s;sf=lane.f}
  let tx = lane ? lane.tx : W.x + rx * sr + fx * sf, tz = lane ? lane.tz : W.z + rz * sr + fz * sf;   /* スマホは画角がせまいので、少し前・内側を歩く */
  showMapAoi(false);
  /* 2026-11-30：碧の立つ所は地面の上だけ（水面・崖を避ける）。だめなら反対の横・うしろ・自分の足もとへ */
  if (!dry(tx, tz)) { const C = [[W.x - rx * sr + fx * sf, W.z - rz * sr + fz * sf], [W.x + rx * sr, W.z + rz * sr], [W.x - rx * sr, W.z - rz * sr], [W.x - fx * 1.2, W.z - fz * 1.2], [W.x, W.z]]; for (const [a, b] of C) if (dry(a, b)) { tx = a; tz = b; break; } }
  { const g0 = groundY(W.x, W.z), bad = (x, z) => groundY(x, z) - g0 > .9 || !dry(x, z) || (typeof hitCol === "function" && hitCol(x, z, .3)) || Math.hypot(x - W.x, z - W.z) < 2;
    if (bad(tx, tz)) { const C = [[.7, sr], [.5, sr], [0, 0, 3.2, sr], [0, 0, 2.6, -sr], [0, 0, 2.4, nar ? .35 : 1.4], [0, 0, 2.4, nar ? -.35 : -1.4], [0, 0, 3.4, 0], [0, 0, 2.2, 0]]; for (const c of C) { const f = c[0] ? sf * c[0] : c[2], s = c[0] ? c[1] : c[3], a = W.x + fx * f + rx * s, b = W.z + fz * f + rz * s; if (!bad(a, b)) { tx = a; tz = b; break; } } } }   /* r76 P1：碧の立つ所が屋根・壁・水・近すぎなら、目の前の別の所を順に探す（縮めて足もとまで寄せると、碧が近すぎて隠れた） */   /* r74 P1：碧の立つ所が屋根や斜面の上（自分の足もとより 0.9 m 以上高い）なら手前へ寄せる（館の前で碧が消えた） */
  if (AV) {
    AVroot.visible = W.on && !W.crossing && Math.hypot(AV.pos.x - cam.position.x, AV.pos.z - cam.position.z) > 1.4; { const F = W._avFade; if (F && AVroot.visible) { const n9 = performance.now(); F.t0 = F.t0 || n9; F.f = Math.min(1, (n9 - F.t0) / 350 + .12);   /* 12-15 こまが遅いと半透明のまま何秒も残った＝実の時間で 0.3 秒 */ const e = F.f * F.f * (3 - 2 * F.f); F.M.forEach(x => { x.m.opacity = x.o * e; }); if (F.f >= 1) { F.M.forEach(x => { x.m.transparent = x.t; x.m.opacity = x.o; x.m.needsUpdate = true; }); W._avFade = null; } } }   /* r30 P1：近すぎる碧（髪が画面をふさぐ）は見せない */
    const p = AV.pos; ({ x: tx, z: tz } = pushOut(tx, tz, .3)); const d = Math.hypot(tx - p.x, tz - p.z);
    const oov = (() => { const ax = p.x - W.x, az = p.z - W.z, l = Math.hypot(ax, az) || 1; return (ax * fx + az * fz) / l < .8; })(), idle = !W.dest && !Object.values(W.keys).some(Boolean);
    if (W.crossing || d > 9 || !dry(p.x, p.z) || (idle && d > 2.5 && oov)) {   /* r31：止まっているのに碧が画面の外で取り残されたら、見えない所で横へ戻す */ AVroot.position.y = groundY(tx, tz); AV.teleport(tx, tz, Math.atan2(fx, fz)); W.av = null; }
    else { /* 歩く人と同じ速さで横を歩く（自分で位置を決めて drive。遅れたら少しだけ速く、近ければゆるめる） */
      const v = W.av || (W.av = { s: 0 }), want = lane ? Math.min(4.9, (d < .1 ? 0 : d * 2.6) + lane.speed*.88) : d < .08 ? 0 : Math.min(2.6, d * 3.2)   /* 12-10 本人「大股で歩く」：碧は速歩きまで（毎秒 2.6 m）。遠く離れたら見えない所で横へ戻す（下の d > 9） */, mv = W.dest || W.crossing || Object.values(W.keys).some(Boolean);
      const bankLimit=d>.02&&v.s+want>.02 ? 4.9*bankFactor(p.x,p.z,(tx-p.x)/d,(tz-p.z)/d) : 4.9;
      v.s += (Math.min(want,bankLimit) - v.s) * Math.min(1, dt * (mv ? 6 : 3));
      v.s=Math.min(v.s,bankLimit);
      if (v.s > .02 && d > .02) { const st = Math.min(d, v.s * Math.min(dt, lane ? .055 : 1 / 30));   /* 12-10：碧の更新と同じ刻み（こまが遅いとき、進む量だけ大きくなり大股に見えた） */ let nx = p.x + (tx - p.x) / d * st, nz = p.z + (tz - p.z) / d * st; ({ x: nx, z: nz } = pushOut(nx, nz, .3)); if (!walkable(nx, nz) || (lane && (!sideFootDry(nx,nz) || hitCol(nx,nz,.25)))) { nx = p.x; nz = p.z } AV.drive(nx, nz); }
      else { AV.drive(p.x, p.z); AV.faceTo(Math.atan2(fx, fz)); }
    }
    { const g0 = groundY(AV.pos.x, AV.pos.z); if (!(Math.abs(AV.pos.y - g0) < .45)) AV.pos.y = AVroot.position.y = g0; }   /* r39：腰の高さは AoiMotion（groundAt）が決める。飛んだときだけ地面へ */   /* r38：斜面で足が地面にめり込まない（足もとのいちばん高い所に立つ） */ { const lp = W._avLast, jump = !lp || Math.hypot(AV.pos.x - lp.x, AV.pos.z - lp.z) > 2.5; W._avLast = { x: AV.pos.x, z: AV.pos.z }; const sbm = AV.vrm && AV.vrm.springBoneManager; if (jump && sbm && sbm.reset) { AVroot.updateMatrixWorld(true); AV.resetSprings();   /* 12-10 本人「髪の毛が変」：setInitState は揺れた形を休みの形に焼きこみ髪型が変わる。読み込んだときの形へ戻す */ } } if (AV.feet) for (const k of ["L", "R"]) { const f = AV.feet[k]; if (!f || f.swing) continue; const gy = groundY(f.p.x, f.p.z) + (AV.ankleH || 0) * (AV.sc || 1); if (Math.abs(f.p.y - gy) > .12) f.p.y = gy; }   /* r41：置いた足が地面から 12 cm 以上ずれたら地面へ戻す（入った直後に足が地中に残って脚が伸びた） */ { const d1 = Math.min(dt, 1 / 30), IT = window.__itool; if (W.faceT > performance.now() && !W.dest && !Object.values(W.keys).some(Boolean)) AV.faceTo(Math.atan2(W.x - AV.pos.x, W.z - AV.pos.z)); AV.update(d1, cam, { vrmUpdate: false }); if (IT) IT.pose(AV, d1); if (HF) HF.face(AV, d1); AV.vrm.update(d1); AV.afterVrmUpdate(d1); } avLightSync();   /* 12-15 顔の光を場面に置き、碧が隠れたら明るさ 0（光の数が変わると島じゅうの材質を組み直して止まる） */ { const gy0 = groundY(AV.pos.x, AV.pos.z); if (AVroot.position.y < gy0 - .15) { AV.teleport(AV.pos.x, AV.pos.z, AV.yaw); AV.pos.y = AVroot.position.y = gy0; } }   /* r41：腰が地面より 15 cm 以上沈んだら、その場で足を置き直す（森で膝を折ったまま歩いた） */   /* r37 P1：場所を飛んだあと・遅いこまで髪（揺れもの）が頭から浮いた＝飛んだら揺れを初めに戻し、dt を抑える */
  } else {
    aoi.visible = false;   /* 12-08 本人：碧の姿が読み込まれる前の仮の形（箱に見えた）は出さない */
    ({ x: tx, z: tz } = pushOut(tx, tz, .3)); aoi.position.x += (tx - aoi.position.x) * Math.min(1, dt * 5); aoi.position.z += (tz - aoi.position.z) * Math.min(1, dt * 5);
    aoi.position.y = groundY(aoi.position.x, aoi.position.z) + (W.dest && !RM ? Math.abs(Math.sin(t * 7 + 1)) * .05 : 0); aoi.rotation.y = W.yaw;
  }
  askStep();
  { const zn = W.room ? null : walkZone(), k = right(W.x, W.z) ? "R" : zn ? zn.id : ""; const kn = zn && zn.n || ""; if (k !== W._zone || kn !== W._zn) { const was = W._zone; W._zone = k; W._zn = kn;   /* 館から館へ移ったときも、その館の名で */ if (k === "beach" && !asked.has("hama")) { asked.add("hama"); W._hama = performance.now(); sub.classList.remove("on"); } { const FIRST = { forest: "視覚", beach: "聴覚", town: "意味付け", hall: "意味付け", R: "磁力覚" }[k]; strip.querySelectorAll("button.sn").forEach(b => { b.style.order = b.dataset.n === FIRST ? "-1" : ""; }); }/* 12-06 本人：場所に合った道具を先に出す */ hudUpdate(); if (was !== undefined && k) { const F = window.FAC || {}, nm = (W.atId && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 7 && { hall: F.museum, yose: F.yose, lab: F.lab }[W.atId]) || (k === "R" ? F.lab : zn && zn.n || { forest: "森", town: "町", hall: "三つの館" }[k]); /* r74 P2：館に降りたときは、その館の名で着いたと言う */ if (nm) aoiSay(`${nm}に着きました。`, 3500); } }   /* 12-01 本人：碧は水先案内＝着いたら一言迎える */ }
}

/* ---- 道具はいつも手元に（画面の下の帯。選ぶとその場で働く。森の道具と同じ部品を読む） */
/* 帯の並び：PC は一列（なし・感覚・意味づけ・記録）。スマホは二段（上＝感覚の四つ、下＝なし・意味づけ・記録）で、隠れた横スクロールを作らない */
const TOOLS = [["a", [["none", "なし"]]], ["p", [["#", "視覚"], ["sight-bee", "ミツバチ"], ["sight-papilio", "アゲハ"], ["#", "聴覚"], ["hear-bat", "コウモリ"], ["#", "磁力覚"], ["magnet-field", "地磁気"], ["#", "時間感覚"], ["time-fly", "ハエ"], ["time-turtle", "オサガメ"]]], ["m", [["#", "意味付け"], ["m-frame", "切り分け直す"]]]];   /* 12-01 本人：Qualia/scan は非公開（帯から外す） */
const strip = Object.assign(document.createElement("nav"), { id: "wTools" }); strip.setAttribute("aria-label", "道具");
css.textContent += `#wTools{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 30px);z-index:31;display:none;align-items:center;gap:4px;max-width:calc(100vw - 120px);flex-wrap:nowrap}body.walk #wTools{display:flex}#wTools .r{display:flex;align-items:center;gap:4px}#wTools button{flex:0 0 auto;min-height:44px;min-width:44px;padding:0 10px;border:0;border-bottom:1px solid transparent;background:none;color:#efe9dc;font:600 15px "Shippori Mincho",serif;text-shadow:0 0 2px #000,0 0 3px #000,0 1px 4px #000,0 0 12px rgba(0,8,12,1),0 0 22px rgba(0,8,12,.85);cursor:pointer;white-space:nowrap}#wTools button[aria-pressed=true]{color:#ffe2a8;border-bottom-color:#ffe2a8}#wTools .g{flex:0 0 auto;align-self:center;margin:0 0 0 18px;padding-left:12px;border-left:1px solid rgba(191,238,246,.45);color:#bfeef6;font:500 11.5px "Shippori Mincho",serif;letter-spacing:.14em;text-shadow:0 1px 3px #000,0 0 8px rgba(0,10,14,.95);white-space:nowrap}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 84px)}
#wTL,#wTR{display:none}@media (max-width:767px){body.walk #qlKeep{top:calc(env(safe-area-inset-top,0px) + 196px)!important}#wTL,#wTR{display:none}body.walk #wTL,body.walk #wTR{display:block;position:fixed;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);z-index:32;width:36px;height:44px;border:0;background:none;color:#fff6e6;font:600 26px/44px serif;text-shadow:0 0 2px #000,0 0 8px #000;cursor:pointer}#wTL{left:0}#wTR{right:62px}body.walk #wTL[data-off='1'],body.walk #wTR[data-off='1']{opacity:.18;pointer-events:none}#wTools{left:36px;right:98px;transform:none;max-width:none;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);flex-wrap:nowrap;gap:0 2px;justify-content:flex-start;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:0 8px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 4%,#000 94%,transparent)}#wTools::-webkit-scrollbar{display:none}#wTools .r{gap:0;flex-wrap:nowrap}#wTools button{font-size:12.5px;padding:0 7px}#wTools .g{margin-left:6px;margin-right:1px;font-size:12px;letter-spacing:.04em}body.walk #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 62px)}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 58px)}}body.walk.wcard .qlm{opacity:0!important;pointer-events:none!important;transition:opacity .3s}`;
let qlensP = null;
function qlens() { if (qlensP) return qlensP; window.__um = { renderer: R, camera: cam, scene: S }; return qlensP = new Promise((ok, ng) => { const sc = document.createElement("script"); sc.src = "/x/02/qlens/qlens.js?v=38"; sc.onload = () => { QLens.setBase("/x/02/qlens/"); ok(); }; sc.onerror = ng; document.head.appendChild(sc); }); }
let toolNow = "none";
const PROG = Object.assign(document.createElement("div"), { id: "wProg" }); document.body.appendChild(PROG);
css.textContent += `#wProg{position:fixed;left:16px;top:calc(env(safe-area-inset-top,0px) + 52px);z-index:30;display:none;color:#efe9dc;font:600 12px/1.4 "Shippori Mincho",serif;letter-spacing:.08em;text-shadow:0 0 2px #000,0 1px 3px rgba(0,0,0,.9),0 0 10px rgba(0,8,12,.8);pointer-events:none}body.walk #wProg{display:block}#wProg b{color:#e8cf96;font-weight:600}@media (max-width:767px){#wProg{top:calc(env(safe-area-inset-top,0px) + 34px);font-size:12px}}`;
const BORROW = ["sight-bee", "sight-papilio", "sight-dog", "hear-bat", "time-fly", "time-turtle", "sun-arc", "dig-strata", "dig-water", "role-child", "role-painter", "m-frame", "touch-ground", "magnet-field"];   /* 12-11 六つの道具の切りかえ */ let borrowed = []; try { borrowed = JSON.parse(localStorage.getItem("qw-borrow") || "[]").filter(v => BORROW.includes(v)); } catch (e) { }
css.textContent += `body.walk #wHud,body.walk #wExit,body.walk #wProg,body.walk #wSub,#wxl{-webkit-text-stroke:3px rgba(0,10,14,.78);paint-order:stroke fill;text-shadow:0 0 2px #000,0 1px 4px rgba(0,0,0,.95),0 0 12px rgba(0,8,12,.95),0 0 22px rgba(0,8,12,.7)!important}#wTools button.sn{min-height:48px}`;   /* 12-02 r41：明るい葉の上でも上の段の字が読めるように（板は使わず縁と影で） */
function progUp() { PROG.innerHTML = `借りた受けとり方 <b>${borrowed.length}</b> / ${BORROW.length}`; } progUp();   /* 12-02 r40 UX：進み具合をいつも見える所に */
const OUTQ = { sight: "画面を閉じたら、外の花のまん中をのぞいてみて。花びらと同じ色ですか。", hear: "耳をすませて。いま聞こえるいちばん高い音は、何の音ですか。", time: "今日の正午、あなたの影は、背たけより長いですか。短いですか。", dig: "いま立っている場所の下には、何が重なっていると思いますか。", role: "いつもの道の名前は、何からついたと思いますか。", touch: "いま、北はどちらですか。指をさしてから、確かめてみて。" }, outAsked = new Set();
const OUTG = id => /^sight-/.test(id) ? "sight" : id === "hear-bat" ? "hear" : /^(time-|sun-)/.test(id) ? "time" : /^dig-/.test(id) ? "dig" : /^(role-|m-frame)/.test(id) ? "role" : /^(touch-|magnet-)/.test(id) ? "touch" : "";
function useTool(id) {
  if (BORROW.includes(id) && !borrowed.includes(id)) { borrowed.push(id); progUp(); try { localStorage.setItem("qw-borrow", JSON.stringify(borrowed)); } catch (e) { } }
  { const g = OUTG(toolNow); if (id === "none" && g && !outAsked.has(g)) { outAsked.add(g); setTimeout(() => { if (W.on && toolNow === "none") aoiSay(OUTQ[g], 9000); }, 500); } }   /* 12-20 道具を外したら、外で確かめる問いを一つ（道具ごとに一度） */
  toolNow = id; const IT = window.__itool; if (IT) IT.apply(id); document.body.classList.toggle("wmf", !IT && id === "m-frame");   /* 12-01 周 12：切り分けの下の欄と字幕が重なった＝字幕を上へ */
  strip.querySelectorAll("button").forEach(x => { const on = (x.dataset.ids || "").split(",").includes(id); x.setAttribute("aria-pressed", String(on)); const it = (x._it || []).find(v => v[0] === id); const sm = x.querySelector("small"); if (sm) sm.innerHTML = (x._it || []).map((v, j) => v[0] === id ? `<em>${v[1]}</em>` : `<span class="${on || j ? "o" : ""}">${v[1]}</span>`).join("<span class=o>・</span>");   /* スマホは、選んでいない生き物の名を畳む（いま借りている名、なければ最初の名を出す） */ });
  recSet(id === "record");
  /* r22：ミツバチ・アゲハの目は霞と色の写しで暗く沈んだ＝この世界の中でだけ露出を上げる（x/02 の部品は変えない） */
  if (W._exp0 == null) W._exp0 = R.toneMappingExposure; if (!IT) R.toneMappingExposure = W._exp0 * (id === "sight-bee" ? 1.0 : id === "sight-papilio" ? 1.3 : 1);
  const lensId = id === "record" || IT ? "none" : id;   /* 12-11 見え方は tools.js が作る */
  if (lensId !== "none" || qlensP) qlens().then(() => /^time-/.test(lensId) && !window.QTime ? new Promise(ok => { const sc = document.createElement("script"); sc.src = new URL("lens-time.js?v=1", import.meta.url).href; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }) : 0).then(() => QLens.use(lensId, { renderer: R, camera: cam, scene: S })).catch(e => console.warn("tool", id, e));
  if (!IT && id === "sight-bee") { const fl = [[-32, -5], [-30, -1], [-35.5, 2.5]].map(([x, z]) => [x, z, Math.hypot(x - W.x, z - W.z)]).sort((a, b) => a[2] - b[2])[0]; !card.classList.contains("on") && aoiSay(`ミツバチの目の色の模式です。紫外・青・緑で受けとります。いちばん近い見どころの花は、約 ${Math.round(fl[2])} m 先です。白い花を探してみてください。画面を閉じたら、外の白い花の真ん中も、のぞいてみてください。`, 9000); }
  if (!IT && id === "time-fly" && !card.classList.contains("on")) aoiSay("ハエの目は、人よりずっとこまかく時間を刻むとされます（模式）。まわりの動きが、ゆっくりに見えます。歩いて、確かめてみてください。", 7000);
  if (!IT && id === "time-turtle") aoiSay("オサガメの目は、1 秒を人の約 4 分の 1 に粗く刻みます（模式）。動きが、とびとびに見えます。歩いて、確かめてみてください。", 7000);
  try { dispatchEvent(new CustomEvent("qw-tool", { detail: { id } })); } catch (e) { }
}
/* 12-02 r39 UX：帯は感覚の名前だけ（視覚・聴覚・磁力覚・時間感覚・意味付け）。押すたびに借りる生き物が替わり、最後のあとは「なし」に戻る */
const SENSE = [["p", "視覚", [["sight-bee", "ミツバチ"], ["sight-papilio", "アゲハ"]]], ["p", "聴覚", [["hear-bat", "コウモリ"]]], ["p", "磁力覚", [["magnet-field", "地磁気"]]], ["p", "時間感覚", [["time-fly", "ハエ"], ["time-turtle", "オサガメ"]]], ["m", "意味付け", [["m-frame", "切り分け直す"]]]];
{ const box = Object.assign(document.createElement("div"), { className: "r" });
  SENSE.forEach(([grp, n, it]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.n = n; b.className = "sn " + grp; b.innerHTML = `<span>${n}</span><small>${it.map((v, j) => `<span class="${j ? "o" : ""}">${v[1]}</span>`).join("<span class=o>・</span>")}</small>`;   /* 12-02 本人「統合しすぎず複雑なまま」：借りられる生き物はいつも見せ、押すたびに次へ */ b._it = it; b.dataset.ids = it.map(v => v[0]).join(","); b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", n + "（" + it.map(v => v[1]).join("・") + "）"); b.onclick = () => { const k = it.findIndex(v => v[0] === toolNow); useTool(k < 0 ? it[0][0] : k + 1 < it.length ? it[k + 1][0] : "none"); }; box.appendChild(b); });
  strip.appendChild(box); }
css.textContent += `#wTools button.sn{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;padding:0 12px;min-width:64px}#wTools button.sn small{font-size:12px;font-weight:600;letter-spacing:.04em;color:rgba(239,233,220,.72)}#wTools button.sn small em{font-style:normal;color:#e8cf96}#wTools button.sn[aria-pressed=true]{border-bottom-color:#e8cf96}#wTools button.sn.m{margin-left:10px}@media (max-width:767px){#wTools button.sn{min-width:0;padding:0 2px;font-size:12px;letter-spacing:0}#wTools button.sn small{font-size:12px;letter-spacing:-.04em;white-space:nowrap}#wTools button.sn{min-width:54px}#wTools button.sn:last-of-type small{font-size:12px;letter-spacing:-.1em}body.walk #wTools{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.3fr);gap:0 3px!important}#wTools button.sn.m{margin-left:0}#wTools .r button.sn{width:100%;overflow:hidden;white-space:nowrap}#wTools button.sn small span.o{display:none}body.walk #wTools{left:6px!important;right:auto!important;width:calc(100vw - 96px)!important;max-width:none!important;transform:none!important;overflow:hidden!important;padding:0!important;-webkit-mask-image:none!important;mask-image:none!important}#wTools .r{width:100%;justify-content:space-between}body.walk #wTL,body.walk #wTR{display:none!important}}`;
document.body.appendChild(strip);
css.textContent += `@media (max-width:767px){body.walk #wTools{display:block!important}body.walk #wTools .r{display:flex!important;justify-content:space-between;align-items:stretch;gap:2px;width:100%}body.walk #wTools .r button.sn{flex:0 1 auto!important;width:auto!important;min-width:0!important;padding:0 1px!important;overflow:visible!important}body.walk #wTools .r button.sn small{letter-spacing:-.06em!important}}`;   /* 2026-12-07 P1：スマホで先頭に来た「意味付け／切り分け直す」が欠けた＝列の幅を中身に合わせる */
/* 12-01 r27 P1：スマホで帯の端の道具が切れて見えた＝左右に ‹ › を置き、続きがある側だけ出す */
const arrL = Object.assign(document.createElement("button"), { id: "wTL", type: "button", textContent: "‹" }), arrR = Object.assign(document.createElement("button"), { id: "wTR", type: "button", textContent: "›" });
arrL.setAttribute("aria-label", "前の道具"); arrR.setAttribute("aria-label", "次の道具");
arrL.onclick = () => strip.scrollBy({ left: -strip.clientWidth * .7, behavior: "smooth" }); arrR.onclick = () => strip.scrollBy({ left: strip.clientWidth * .7, behavior: "smooth" });
const arrUp = () => { const m = strip.scrollWidth - strip.clientWidth; arrL.dataset.off = strip.scrollLeft < 4 ? "1" : ""; arrR.dataset.off = strip.scrollLeft > m - 4 ? "1" : ""; };
strip.addEventListener("scroll", arrUp, { passive: true }); addEventListener("resize", arrUp); setTimeout(arrUp, 500);
document.body.append(arrL, arrR);

addEventListener("qlens-noflower", ev => { if (!W.on || W.crossing) return; const d = ev.detail || {};
  if (d.d != null && right(W.x, W.z) && right(d.x, d.z) === false) { aoiSay(`この近くに花は見あたりません。花は西の森と浜にあります。陸の道を歩いて行って、使ってみてください。`, 8000, 1); return; }
  if (d.d != null && d.d < 200 && right(d.x, d.z) === right(W.x, W.z)) { const rel = dA(Math.atan2(-(d.x - W.x), -(d.z - W.z)), W.yaw), k = (Math.round(-rel / (Math.PI / 4)) % 8 + 8) % 8, dir = ["前", "右前", "右", "右うしろ", "うしろ", "左うしろ", "左", "左前"][k];
    aoiSay(`いちばん近い花は、${dir}へ約 ${Math.max(1, Math.round(d.d))} m です。花のある所で、使ってみてください。`, 8000, 1); }
  else aoiSay("近くに花が見あたりません。花のある所で、使ってみてください。", 7000, 1); });
/* ---- Qualia/scan（点群）：選んだときだけ、まわりを測った点の集まり（LiDAR の点群の模式）で見せる。
   点は、地形（HN）と、近くの木・家・装置の実際の面から、面積に比例して拾う。色は高さ（LiDAR の表示の慣わし：低い青 → 緑 → 黄 → 高い赤）。
   PC は半径 40 m・3 万点まで、スマホは 25 m・1.2 万点まで。少しずつ組む（1 こまで数 ms まで）。記録の地区では計測塔から、胡蝶島では自分から走査の輪が広がる。 */
const REC = { on: false, f: 0, R: MOB ? 25 : 40, MAX: MOB ? 12000 : 30000, job: null, cx: 1e9, cz: 1e9, sw: 0, pulse: 0, o: new THREE.Vector3() };
const recMat = new THREE.ShaderMaterial({
  uniforms: { uO: { value: REC.o }, uR: { value: 0 }, uP: { value: -10 }, uA: { value: 0 }, uS: { value: (MOB ? 3.1 : 2.7) * Math.min(2, R.getPixelRatio()) } },
  vertexShader: `attribute vec3 aCol;varying vec3 vC;varying float vA;uniform vec3 uO;uniform float uR,uP,uS;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);mv.xyz-=normalize(mv.xyz)*.3;gl_Position=projectionMatrix*mv;float d=distance(position.xz,uO.xz);vA=step(d,uR);float fr=smoothstep(2.2,0.,abs(d-uP));vC=aCol*(.95+fr*1.3)+vec3(.55,.75,.8)*fr*.35;gl_PointSize=clamp(uS*11./max(.5,-mv.z),uS*.95,uS*3.2);}`,
  fragmentShader: `varying vec3 vC;varying float vA;uniform float uA;void main(){if(vA<.5)discard;vec2 c=gl_PointCoord-.5;float r=dot(c,c);if(r>.25)discard;gl_FragColor=vec4(vC*(1.-r*1.2),uA);}`,
  transparent: true, depthWrite: true, depthTest: true, blending: THREE.NormalBlending, toneMapped: false, fog: false });   /* 2026-11-30 r11：奥行きで隠れる（透けない）点にして、立体に読めるように */
function recBuf() { const g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(REC.MAX * 3), 3), c = new THREE.BufferAttribute(new Float32Array(REC.MAX * 3), 3); p.setUsage(THREE.DynamicDrawUsage); c.setUsage(THREE.DynamicDrawUsage); g.setAttribute("position", p); g.setAttribute("aCol", c); g.setDrawRange(0, 0); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const o = new THREE.Points(g, recMat); o.frustumCulled = false; o.visible = false; o.renderOrder = 5; o.userData.rec = 1; S.add(o); return { o, g, p, c, n: 0 }; }
const RB = [recBuf(), recBuf()]; let rbFront = 0;
/* 高さの色（低 → 高）：青・水色・緑・黄・赤 */
const RAMP = [[0, .16, .28, 1], [.25, .1, .8, 1], [.5, .2, 1, .45], [.75, 1, .9, .15], [1, 1, .28, .12]];
function hcol(t, out) { t = Math.max(0, Math.min(1, t)); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], k = (t - a[0]) / (b[0] - a[0]); out[0] = a[1] + (b[1] - a[1]) * k; out[1] = a[2] + (b[2] - a[2]) * k; out[2] = a[3] + (b[3] - a[3]) * k; return out; } return out; }
/* 三角形を面積で引くための表（形ごとに一度だけ） */
const triCache = new WeakMap();
function triTable(geo) {
  let T = triCache.get(geo); if (T) return T;
  const P = geo.attributes.position, I = geo.index, nt = I ? I.count / 3 : P.count / 3, cum = new Float32Array(nt); let tot = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < nt; t++) { const i0 = I ? I.getX(t * 3) : t * 3, i1 = I ? I.getX(t * 3 + 1) : t * 3 + 1, i2 = I ? I.getX(t * 3 + 2) : t * 3 + 2; a.fromBufferAttribute(P, i0); b.fromBufferAttribute(P, i1); c.fromBufferAttribute(P, i2); tot += b.sub(a).cross(c.sub(a)).length() / 2; cum[t] = tot; }
  T = { cum, tot, nt, P, I }; triCache.set(geo, T); return T;
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4(), _im = new THREE.Matrix4(), _col = [0, 0, 0];
function samplePt(T, out) {
  const r = Math.random() * T.tot; let lo = 0, hi = T.nt - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (T.cum[md] < r) lo = md + 1; else hi = md; }
  if (T.W) { const k = lo * 9, W = T.W; let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v; return out.set(W[k] * w + W[k + 3] * u + W[k + 6] * v, W[k + 1] * w + W[k + 4] * u + W[k + 7] * v, W[k + 2] * w + W[k + 5] * u + W[k + 8] * v); }
  const t = lo, I = T.I, i0 = I ? I.getX(t * 3) : t * 3, i1 = I ? I.getX(t * 3 + 1) : t * 3 + 1, i2 = I ? I.getX(t * 3 + 2) : t * 3 + 2;
  let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
  _a.fromBufferAttribute(T.P, i0); _b.fromBufferAttribute(T.P, i1); _c.fromBufferAttribute(T.P, i2);
  return out.copy(_a).multiplyScalar(1 - u - v).addScaledVector(_b, u).addScaledVector(_c, v);
}
const wvis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const SOLIDMAT = /Standard|Physical|Lambert|Phong|Toon/;
const IDM = new THREE.Matrix4();
/* 世界の座標で、中心から半径の中にある三角形だけの表 */
function* localTable(o, cx, cz, Rr, out) {
  const g = o.geometry, P = g.attributes.position, I = g.index, nt = I ? I.count / 3 : P.count / 3, M = o.matrixWorld, sel = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), R2 = (Rr + 1) * (Rr + 1);
  for (let t = 0; t < nt; t++) { const i0 = I ? I.getX(t * 3) : t * 3, i1 = I ? I.getX(t * 3 + 1) : t * 3 + 1, i2 = I ? I.getX(t * 3 + 2) : t * 3 + 2; a.fromBufferAttribute(P, i0).applyMatrix4(M); const dx = a.x - cx, dz = a.z - cz; if (dx * dx + dz * dz > R2) { if ((t & 4095) === 4095) yield; continue; } b.fromBufferAttribute(P, i1).applyMatrix4(M); c.fromBufferAttribute(P, i2).applyMatrix4(M); sel.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); if ((t & 4095) === 4095) yield; }
  const W = new Float32Array(sel), n = W.length / 9, cum = new Float32Array(n); let tot = 0;
  for (let t = 0; t < n; t++) { const k = t * 9; a.set(W[k], W[k + 1], W[k + 2]); b.set(W[k + 3], W[k + 4], W[k + 5]).sub(a); c.set(W[k + 6], W[k + 7], W[k + 8]).sub(a); tot += b.cross(c).length() / 2; cum[t] = tot; }
  out.T = { cum, tot, nt: n, W }; out.area = tot;
}
function recTargets(cx, cz, Rr) {
  const L = [], bs = new THREE.Sphere(); S.updateMatrixWorld();
  S.traverse(o => {
    if (!o.isMesh || o === TERR || o.isSkinnedMesh || o.userData.rec || !o.geometry || !o.geometry.attributes.position) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m) return;
    const inst = o.isInstancedMesh;
    if (!SOLIDMAT.test(m.type) && !(inst && m.type === "ShaderMaterial")) return;
    if (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < .9)) return;
    if (!wvis(o)) return;
    const geo = o.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere(); if (!geo.boundingSphere) return;
    if (!inst) {
      bs.copy(geo.boundingSphere).applyMatrix4(o.matrixWorld); if (bs.radius > 90 || Math.hypot(bs.center.x - cx, bs.center.z - cz) > Rr + bs.radius) return;
      L.push({ o, local: 1, mats: [IDM], area: 0, att: 1 });   /* まとめて一つにした形（森・町）は、半径の中の三角形だけで表を作る（recJob の中で） */
    } else {
      const T = triTable(geo), ms = []; let area = 0, br = geo.boundingSphere.radius;
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _im); const M = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, _im); const e = M.elements; if (Math.hypot(e[12] - cx, e[14] - cz) > Rr + br * 2) continue; ms.push(M); area += T.tot * Math.pow(Math.abs(M.determinant()), 2 / 3); }
      if (ms.length) L.push({ o, T, mats: ms, area, att: 1 });
    }
  });
  return L;
}
function* recJob(B, cx, cz) {
  const Rr = REC.R, MAX = REC.MAX, y0 = HN(cx, cz) - 2.5, span = 15, pp = B.p.array, cc = B.c.array; B.n = 0;
  const add = (x, y, z) => { if (B.n >= MAX) return false; const i = B.n * 3; pp[i] = x; pp[i + 1] = y; pp[i + 2] = z; hcol((y - y0) / span, _col); const j = .86 + Math.random() * .14; cc[i] = _col[0] * j; cc[i + 1] = _col[1] * j; cc[i + 2] = _col[2] * j; B.n++; return true; };
  /* 1. 地面：測る人の近くほど密に（LiDAR の点は、距離が開くほど疎になる）。海の面は返りが弱いので拾わない */
  /* 地面は方眼（地形に沿う）。近くは細かく、遠くは粗く＝LiDAR の走査線のように読める */
  { const tb = Math.floor(MAX * .36); let q = 0; const s0 = Math.sqrt(Math.PI * Rr * Rr / tb) * .62;
    for (let ring = 0; q < tb; ring++) { const r0 = ring * s0 * .9 + .5; if (r0 > Rr) break; const sp = s0 * (.55 + .9 * r0 / Rr), n = Math.max(6, Math.round(Math.PI * 2 * r0 / sp)), off = ring * .37;
      for (let i = 0; i < n && q < tb; i++) { const a = (i + off) / n * Math.PI * 2, px = cx + Math.cos(a) * r0, pz = cz + Math.sin(a) * r0, y = HN(px, pz); if (y < SEA + .05) continue; add(px, y + .03, pz); q++; }
      yield; } }
  /* 1b. 幹：当たりの円（木の幹）ごとに、円柱の面を縦横の目で拾う（近い木から）。幹が点の柱として読めるように */
  { const CO = [window.__yume && window.__yume.colliders, window.__utsutsu && window.__utsutsu.colliders].flatMap(a => Array.isArray(a) ? a : []).filter(c => c && c.r > .08 && c.r < 1.2 && Math.hypot(c.x - cx, c.z - cz) < Rr).sort((p, q) => Math.hypot(p.x - cx, p.z - cz) - Math.hypot(q.x - cx, q.z - cz));
    const tb = Math.floor(MAX * .12); let q = 0;
    for (const c of CO) { if (q >= tb) break; const g = HN(c.x, c.z), d = Math.hypot(c.x - cx, c.z - cz), nA = d < Rr * .4 ? 10 : 7, dh = d < Rr * .4 ? .22 : .34, rr = c.r * .9 + .03;
      for (let h = .1; h < 3.6 && q < tb; h += dh) { const tw = h * 1.7; for (let i = 0; i < nA; i++) { const a = i / nA * Math.PI * 2 + tw; if (add(c.x + Math.cos(a) * rr, g + h, c.z + Math.sin(a) * rr)) q++; } }
      if ((q & 63) < 12) yield; } }
  /* 2. 木・家・装置・桟橋・船：実際の面から拾う */
  const L0 = recTargets(cx, cz, Rr); yield;
  for (const t of L0) if (t.local) { yield* localTable(t.o, cx, cz, Rr, t); yield; }
  const L = L0.filter(t => t.T && t.T.nt && t.area > 0);
  /* 配分：形（まとまり）ごとに、半径の中の面積の 0.6 乗で分ける。面積そのままだと葉や草の面が点をほとんど取ってしまうため（幹・壁・装置にも点が残る）。1 m² あたりの上限つき。
     一つのまとまりの中では、近い物から面積に比例して拾う */
  let ws = 0; L.forEach(t => { t.w = Math.pow(Math.max(t.area, .01), .6) * (t.local ? 4 : t.o.geometry.attributes.position.count <= 8 ? .6 : 1); ws += t.w; });   /* まとめた形（森の幹と枝・町の家）は重く、葉の板は軽く配る */ if (!ws) return;
  const left = MAX - B.n, cap = MOB ? 30 : 40, v = new THREE.Vector3();
  L.sort((p, q) => q.w - p.w);
  for (const t of L) {
    const kt = Math.min(left * t.w / ws, t.area * cap), each = t.area / t.mats.length;
    const ms = t.mats.length > 1 ? t.mats.slice().sort((p, q) => Math.hypot(p.elements[12] - cx, p.elements[14] - cz) - Math.hypot(q.elements[12] - cx, q.elements[14] - cz)) : t.mats;
    let acc = 0;
    for (const M of ms) {
      acc += kt * each / t.area; let k = Math.floor(acc); acc -= k; k = Math.min(60000, k);
      for (let q = 0; q < k; q++) { samplePt(t.T, v).applyMatrix4(M); if (Math.hypot(v.x - cx, v.z - cz) > Rr) continue; if (!add(v.x, v.y, v.z)) return; if ((q & 255) === 255) yield; }
      if (ms.length < 400 || (Math.random() < .05)) yield;
    }
  }
}
/* 景色を沈める（2026-11-30 r11）：描いた景色の上に、灰青の薄い幕を一枚（画面いっぱいの面・奥行きは書かない）。点はそのあとに奥行きつきで描く。
   真っ暗にはしない（景色は灰色がかって見え、点が前に出る） */
const dimM = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: `uniform float uA;void main(){gl_FragColor=vec4(.018,.024,.03,uA);}`, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
const dim = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dimM); dim.frustumCulled = false; dim.renderOrder = 4; dim.visible = false; dim.userData.rec = 1; S.add(dim);
/* 測った点（2026-11-30 r11 の P1）：小さな奥行きの画（PC 208 列・スマホ 74 列の格子）を一枚描き、その格子の目ごとに、いちばん手前の面の位置へ点を置く。
   走査線（横の列）として並ぶので、LiDAR の読み取りのように見え、幹・樹冠・家の壁・地面に必ず乗り、手前の物が奥を隠す。色は高さ（低い青 → 高い赤）。
   点は PC 約 2.7 万・スマホ約 1.2 万。描くのは「Qualia/scan」のときだけ */
const SSP = (() => {
  const NX = MOB ? 74 : 208; let NY = 0, rt = null, pts = null;
  const U = { uD: { value: null }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uY0: { value: 0 }, uMax: { value: REC.R }, uO: REC.o === undefined ? { value: new THREE.Vector3() } : { value: REC.o }, uR: { value: 0 }, uP: { value: -10 }, uNear: { value: MOB ? 12 : 7 }, uA: { value: 0 }, uS: { value: (MOB ? 3.4 : 2.8) * Math.min(2, R.getPixelRatio()) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false,
    vertexShader: `attribute vec2 aUV;attribute float aR;uniform sampler2D uD;uniform mat4 uPI,uCW;uniform float uY0,uMax,uR,uP,uS,uNear;uniform vec3 uO;varying vec3 vC;varying float vK;
vec3 ramp(float t){t=clamp(t,0.,1.);vec3 a=vec3(.16,.28,1.),b=vec3(.1,.8,1.),c=vec3(.2,1.,.45),d=vec3(1.,.9,.15),e=vec3(1.,.28,.12);return t<.25?mix(a,b,t*4.):t<.5?mix(b,c,(t-.25)*4.):t<.75?mix(c,d,(t-.5)*4.):mix(d,e,(t-.75)*4.);}
void main(){float d=texture2D(uD,aUV).x;vK=0.;gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;if(d>=.9999)return;if(fract(sin(floor(aUV.y*720.)*12.9898)*43758.5453)>.45)return;/* 12-01 r28：列を半分に間引く */
vec4 v=uPI*vec4(aUV*2.-1.,d*2.-1.,1.);v/=v.w;float z=-v.z;if(z>uMax||z<.3)return;vec3 w=(uCW*v).xyz;if(w.y>uY0+22.)return;float r=distance(w.xz,uO.xz);if(r>uR)return;
float q=.12+z*.009;vec3 ws=floor(w/q+.5)*q;
float fr=smoothstep(2.2,0.,abs(r-uP));float sh=1.-smoothstep(4.,uMax,z)*.45;vC=ramp((ws.y-uY0)/15.)*sh*(.9+fr*1.2)+vec3(.5,.7,.8)*fr*.3;vK=(1.-smoothstep(uMax*.75,uMax,z))*mix(.25,1.,smoothstep(1.,uNear,z));
vec4 vv=viewMatrix*vec4(ws,1.);vv.xyz-=normalize(vv.xyz)*min(.25,z*.02);gl_Position=projectionMatrix*vv;gl_PointSize=uS*3.2;}`,
    fragmentShader: `uniform float uA;varying vec3 vC;varying float vK;void main(){if(vK<=0.)discard;vec2 c=gl_PointCoord-.5;if(abs(c.y)>.06)discard;gl_FragColor=vec4(vC,uA*vK*(1.-abs(c.y)*8.));}` });
  function build() {
    const ny = Math.max(40, Math.round(NX * innerHeight / Math.max(1, innerWidth))); if (ny === NY && pts) return; NY = ny;
    if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(NX, NY, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    rt.depthTexture = new THREE.DepthTexture(NX, NY); rt.depthTexture.type = THREE.UnsignedIntType; rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter;
    const a = new Float32Array(NX * NY * 2), rr = new Float32Array(NX * NY); let k = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { rr[k >> 1] = Math.random(); a[k++] = (i + .5) / NX; a[k++] = (j + .5) / NY; }   /* 12-01 r27 P1：点の格子をやめ、横の走査線に＝列をそろえ、各点を横長の短い線分として描き、隣とつなぐ */
    const g = new THREE.BufferGeometry(); g.setAttribute("aUV", new THREE.BufferAttribute(a, 2)); g.setAttribute("aR", new THREE.BufferAttribute(rr, 1)); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NX * NY * 3), 3));
    if (pts) { pts.geometry.dispose(); pts.geometry = g; } else { pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5; pts.userData.rec = 1; pts.visible = false; S.add(pts); }
    U.uD.value = rt.depthTexture;
  }
  const hide = []; let fc = 0;
  return {
    U, step(vis) {
      if (!vis) { if (pts) pts.visible = false; return; }
      build(); if ((fc++ & 1) && pts.visible) return;   /* 奥行きの画は 1 こまおき（点は描いたときの目の位置で世界へ戻すので、ずれない） */
      cam.updateMatrixWorld(); U.uPI.value.copy(cam.projectionMatrixInverse); U.uCW.value.copy(cam.matrixWorld);
      hide.length = 0; S.traverse(o => { if (o.userData.rec && o.visible) { hide.push(o); o.visible = false; } }); const sv = scan.visible; scan.visible = false; const ar = aoi.visible, av = AVroot && AVroot.visible; aoi.visible = false; if (AVroot) AVroot.visible = false;
      const prev = R.getRenderTarget(); R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(prev);
      hide.forEach(o => o.visible = true); scan.visible = sv; aoi.visible = ar; if (AVroot) AVroot.visible = av; pts.visible = true;
    }, count: () => NX * NY
  };
})();
function recSet(on) {
  REC.on = !!on; document.body.classList.toggle("wscan", REC.on); if (on) { REC.cx = REC.cz = 1e9; REC.sw = 0; RB.forEach(b => { b.n = 0; b.g.setDrawRange(0, 0); }); REC.job = null; }
}
function recStep(dt) {
  REC.f += ((REC.on ? 1 : 0) - REC.f) * Math.min(1, dt * (REC.on ? 2.2 : 3.5)); if (REC.f < .002) REC.f = 0;
  const vis = REC.f > 0; dim.visible = vis; dimM.uniforms.uA.value = .62 * REC.f; recMat.uniforms.uA.value = Math.min(1, REC.f * 1.15) * .95; RB.forEach(b => b.o.visible = false); SSP.U.uA.value = Math.min(1, REC.f * 1.15) * .95;
  scan.visible = vis && !RM;
  if (REC.birds === undefined) { REC.birds = null; S.traverse(o => { if (!REC.birds && o.isMesh && o.parent === S && o.geometry.type === "BufferGeometry" && o.material.isMeshBasicMaterial && o.material.color && o.material.color.getHex() === 0x3a3f44) REC.birds = o; }); }
  if (REC.birds) { if (vis) { if (REC.bv === undefined) REC.bv = REC.birds.visible; REC.birds.visible = false; } else if (REC.bv !== undefined) { REC.birds.visible = REC.bv; REC.bv = undefined; } }
  if (!REC.on && !REC.f) { REC.job = null; return; }
  if (REC.on) {
    /* 歩いて離れたら、うしろの箱に組み直してから入れかえる */
    if (!REC.job && REC.cx > 1e8) { const first = REC.cx > 1e8; REC.cx = W.x; REC.cz = W.z; const back = first ? rbFront : 1 - rbFront; REC.jb = back; REC.job = recJob(RB[back], W.x, W.z); if (first) { REC.sw = 0; const onB = right(W.x, W.z), tw = window.__utsutsu && window.__utsutsu.devices && window.__utsutsu.devices[0]; if (onB && tw && isFinite(tw.x)) REC.o.set(tw.x, 0, tw.z); else REC.o.set(W.x, 0, W.z); } }
    REC.job = null; if (REC.job) { const t0 = performance.now(), lim = MOB ? 4 : 6; let done = false; while (performance.now() - t0 < lim) { if (REC.job.next().done) { done = true; break; } }
      const B = RB[REC.jb]; B.p.needsUpdate = true; B.c.needsUpdate = true;
      if (REC.jb === rbFront) B.g.setDrawRange(0, B.n);
      if (done) { REC.job = null; if (REC.jb !== rbFront) { B.g.setDrawRange(0, B.n); RB[rbFront].g.setDrawRange(0, 0); rbFront = REC.jb; } } }
  }
  /* 走査：はじめは輪が広がりながら点が現れ、そのあとは輪だけが繰り返しめぐる */
  const far = REC.R + Math.hypot(REC.o.x - REC.cx, REC.o.z - REC.cz) + 4;
  REC.sw = Math.min(far, REC.sw + dt * far / (RM ? .01 : 2.4)); recMat.uniforms.uR.value = REC.sw;
  REC.pulse = RM ? -10 : (REC.sw < far ? REC.sw : (REC.pulse + dt * 14) % far);
  recMat.uniforms.uP.value = REC.pulse;
  SSP.U.uR.value = REC.sw >= far - .01 ? 1e4 : REC.sw; SSP.U.uP.value = REC.pulse; SSP.U.uO.value.copy(REC.o); SSP.U.uY0.value = HN(W.x, W.z) - 2.5; SSP.U.uMax.value = REC.R; SSP.step(vis);
  if (scan.visible) { const r = Math.max(.5, REC.pulse); scan.position.set(REC.o.x, groundY(REC.o.x, REC.o.z) + .15, REC.o.z); scan.scale.set(r, r, 1); scan.material.opacity = .55 * REC.f * (1 - Math.min(1, REC.pulse / far) * .7); }
}

/* 上の冒険の行と碧の問い：木の重なる明るい景色の上でも読めるように、板は置かず、字の縁取りと影を濃くする（2026-11-30） */
css.textContent += `@media (max-width:767px){#wHud{font-weight:700;color:#fff8ea;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95),0 0 22px rgba(0,8,12,.8)}#wHud b{font-weight:700}body.walk #wSub{font-weight:700;color:#fff8ea;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95),0 0 22px rgba(0,8,12,.8)}}`;
/* 2026-11-30 r11：上の冒険の行は小さく一番上に、碧の言葉はその下に間をあけて（重ねない）。道具の帯の組の名（感覚・意味づけ・記録）は板なしで読める大きさと明るさに */
css.textContent += `#wHud{top:calc(env(safe-area-inset-top,0px) + 12px);padding:4px 12px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#wHud i{margin-left:6px;font-size:12px}body.walk #wSub{top:calc(env(safe-area-inset-top,0px) + 50px)}
#wTools .g{font-size:12px;font-weight:700;color:#d8f6fb;letter-spacing:.1em;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95)}
@media (max-width:767px){#wHud{top:calc(env(safe-area-inset-top,0px) + 58px);font-size:12px;max-width:calc(100vw - 32px)}body.walk #wSub{top:calc(env(safe-area-inset-top,0px) + 92px)}#wTools .g{font-size:12px;letter-spacing:.04em;margin-left:8px}}`;
/* ---- 歩く */
const W = { on: false, x: 0, z: 0, y: 0, yaw: 0, pitch: -.05, dest: null, crossing: null, armed: true, pending: null, near: null, keys: {} };
window.__walk = W; W.useTool = id => useTool(id); W.groundY = (x, z) => groundY(x, z); W.hitCol = (x, z, r) => hitCol(x, z, r); W.onPier = (x, z) => onPier(x, z); W.av3 = () => AV;   /* 12-11 tools.js（島の道具）へ */ W.piers = [pierA]; W.occ = (x, z) => [occupied(x, z), hitCol(x, z, .3), (solids().find(e => x > e.b.min.x && x < e.b.max.x && z > e.b.min.z && z < e.b.max.z) || {}).o?.name || '']; W.marks = () => marks.map(m => ({ q: m.q, i: m.i, x: m.x, z: m.z })); W.qs = () => qs; W.gates = () => (window.__utsutsu && __utsutsu.gates || []).map(g => ({ x: g.x, z: g.z, n: g.label })); W.recCount = () => SSP.count();
/* 当たりの一覧（2026-11-30 r13）：胡蝶島と記録の地区の幹・岩・家・装置の円 {x,z,r} をまとめて見せる。testBlock＝いちばん近い幹へ向かって実際に歩き、止まるかを確かめる */
W.colliders = () => [window.__yume && window.__yume.colliders, window.__utsutsu && window.__utsutsu.colliders].flatMap(a => Array.isArray(a) ? a : []).filter(c => c && isFinite(c.x) && isFinite(c.z) && c.r > 0).map(c => ({ x: c.x, z: c.z, r: c.r }));
W.testBlock = (ms = 2600) => new Promise(res => {
  if (!W.on) enter(); const L = W.colliders().filter(c => c.r > .08 && c.r < 1.2); if (!L.length) { res({ blocked: false, reason: "no colliders" }); return; }
  let c = null, bd = 1e9; for (const q of L) { const d = Math.hypot(q.x - W.x, q.z - W.z); if (d < bd) { bd = d; c = q; } }
  let sx = 0, sz = 0, ok = false; for (let a = 0; a < 16 && !ok; a++) { const an = a / 16 * Math.PI * 2; sx = c.x + Math.cos(an) * (c.r + 3); sz = c.z + Math.sin(an) * (c.r + 3); ok = walkable(sx, sz) && !hitCol(sx, sz, BODY); }
  W.dest = null; W.x = sx; W.z = sz; W.keepYaw = true; W._px = sx; W._pz = sz; W.yaw = Math.atan2(-(c.x - sx), -(c.z - sz)); W.keys.w = true; let md = 1e9;
  const iv = setInterval(() => { W.yaw = Math.atan2(-(c.x - W.x), -(c.z - W.z)); md = Math.min(md, Math.hypot(W.x - c.x, W.z - c.z)); }, 30);
  setTimeout(() => { clearInterval(iv); W.keys.w = false; const dist = +Math.min(md, Math.hypot(W.x - c.x, W.z - c.z)).toFixed(3); res({ blocked: dist >= c.r + BODY - .05, dist, trunk: c, need: +(c.r + BODY).toFixed(3), start: { x: +sx.toFixed(2), z: +sz.toFixed(2) }, n: L.length }); }, ms);
});
/* 持ち物の窓が開いていたら、その札をもう一度押して閉じる（歩きはじめ・フェリー） */
function closeBag() { const b = document.getElementById("bag"), t = document.getElementById("bBag"); if (b && t && b.classList.contains("show")) t.click(); }
/* scan の間は、桟橋と場所の名の札を出さない */
css.textContent += `body.wscan #wTags{display:none!important}
#wTools button{font-size:15px;font-weight:700;color:#fff6e6;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95),0 0 20px rgba(0,8,12,.8)}#wTools .g{font-size:13px;color:#e6fbff}
body.walk #qlKeep,body.walk .qfr,body.walk .qfr-l,body.walk .qfr-l button,body.walk .qlm-row button,body.walk .qlm-sub{background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;font-weight:700;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95)!important}
#wTools button,#wTools .g{-webkit-text-stroke:3px rgba(0,10,14,.8);paint-order:stroke fill}
@media (max-width:767px){#wTools button{font-size:14px;padding:0 2px;letter-spacing:0!important}#wTools .g{font-size:12px;letter-spacing:0!important;color:#f2fbff;white-space:nowrap}#wTools{max-width:calc(100vw - 84px)!important;gap:0!important}}/* r76b：スマホの道具の下の一行を読める大きさに */
/* r29：切り分け方の札が計器（PC は座標・スマホは方位の帯）に重なっていた＝その下へ */
body.walk .qfr{top:calc(env(safe-area-inset-top,0px) + 168px)!important}body.walk .qfr-l{top:calc(env(safe-area-inset-top,0px) + 212px)!important}
@media (max-width:767px){body.walk .qfr{top:calc(env(safe-area-inset-top,0px) + 190px)!important}body.walk .qfr-l{top:calc(env(safe-area-inset-top,0px) + 234px)!important}}`;
const fov0 = cam.fov, near0 = cam.near, far0 = cam.far, fog0 = [S.fog.near, S.fog.far];
function resizeWalkFov(){
 if(!W.on||!innerWidth||!innerHeight||cam.isArrayCamera)return;
 const fov=innerWidth/innerHeight<.8?62:50;
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}
addEventListener('resize',resizeWalkFov);
function enter(at) {
  closeBag(); W.on = true; document.body.classList.add("walk"); setTimeout(arrUp, 300); ["bWalk", "bHome"].forEach(i => { const e = $(i); if (e) e.style.setProperty("display", "none", "important") }); me.visible = true;
  const s = at || (window.__Z2 ? window.__walkSpawn.forest : { x: -8, z: 31, yaw: 0 });
  asked.clear(); W.x = s.x; W.z = s.z; W.yaw = s.yaw ?? Math.PI; W.keepYaw = s.yaw != null && !!s.back; W.y = HN(W.x, W.z); W.dest = null; W.path = null; W.turnTo = null; W.armed = !at || !at.back;
  cam.near = .65; cam.fov = innerWidth / innerHeight < .8 ? 62 : 50; cam.updateProjectionMatrix();
  S.fog.near = 60; S.fog.far = MOB ? 260 : 320;/* 12-02 島を広げたので、遠くの山が霧で白い板に見えないよう霧を遠くへ */ W.fogN = W.fogF = undefined;
  { const after = f => { if (window.__hid && window.__hid()) setTimeout(() => after(f), 50); else f(); }; if (window.__hid && window.__hid()) { vrmGet(); import("@pixiv/three-vrm"); import("/x/02/kit/aoi_motion90.js?v=1216r"); }   /* 12-21 森と町を組むのと取り合わない：碧と道具は、景色が見えてから組む（読み込みだけ先に） */
    after(() => { requestAnimationFrame(() => setTimeout(loadAoi, 60)); if (!W._it) W._it = import("./tools.js?v=20261220i").catch(e => console.warn("道具", e?.message ?? e)); }); }
  const greetingEpoch=W._spawnEpoch;hudUpdate(); if (at && at.x === window.__walkSpawn.forest.x && at.z === window.__walkSpawn.forest.z) setTimeout(() => W.on && greetingEpoch===W._spawnEpoch && aoiSay("森です。道の先の白い花を押すと、そばでのぞけます。下の「いきものメガネ」をミツバチに合わせてみて。", 7000), 900); if (!at) say(`<h3>森</h3><p>目を覚ます森。行きたい所を押すと歩く。ドラッグで見回す。</p><small>まず、足もとの土の感じを自分の足で。</small>`, 6000);
}
function endWalkInput(){for(const key of Object.keys(W.keys))W.keys[key]=0}
addEventListener('blur',endWalkInput)
document.addEventListener('visibilitychange',()=>{if(document.hidden)endWalkInput()})
function leave() { endWalkInput(); if (toolNow !== "none") useTool("none"); REC.f = 0; recStep(0); W._spawnEpoch=(W._spawnEpoch||0)+1; W.faceT=0; W.on = false; showMapAoi(true); if (AVroot) AVroot.visible = false; aoi.visible = false; document.body.classList.remove("walk"); ["bWalk", "bHome"].forEach(i => { const e = $(i); if (e) e.style.removeProperty("display") }); me.visible = false; cam.near = near0; cam.far = far0; cam.fov = fov0; cam.updateProjectionMatrix(); S.fog.near = fog0[0]; S.fog.far = fog0[1]; card.classList.remove("on"); tags.textContent = ""; try { sessionStorage.removeItem("qw-walk") } catch (e) { } dispatchEvent(new Event("resize")); }
exitB.onclick = leave;
$("bWalk").addEventListener("click", () => { const id = window.__selSpot; if (id && window.__walkSpawn && window.__walkSpawn[id]) window.__walkEnter(id); else enter(); }); /* r21：選んでいる場所から歩きはじめる */
/* 地図の場所から歩きはじめる所と向き（2026-11-30 r20：着いたとき、町なら家並みと通りが目に入るように） */
window.__walkSpawn = { port: { x: 17, z: -.5, yaw: 2.173 } /* r38：灯台と船着場の方を向く */   /* r31 P2：船室が画面をふさがない */, town: { x: -2, z: 8, yaw: 1.736 } /* r38：家並みと木が映る向き（画で選んだ） */, forest: { x: -39, z: .25, yaw: 1.33 } /* 12-02 r39 UX：森の小道の上（z = -2 + (x+34)/4）に降り、道の先の花の方を向く */ /* r38：森の木が映る所（画で選んだ） */   /* r33：森の入口（fspawn の候補のうち建物・木に埋まらない所） */, hall: { x: -6, z: -19.5, yaw: 0 }, yose: { x: -2.6, z: -14, yaw: -1.75 }, lab: { x: .3, z: -23.3, yaw: 2.356 } /* r76 P2：寄席は正面の開けた所、研究所は館の前の平らな所に降りる（斜面と草で画面がふさがれていた） */ /* r74 P1：館の前の道から館を見る・寄席と研究所にも降りる所 */, beach: { x: -10, z: 29, yaw: 4.0 } /* r76：海が見える向き */ /* r74 P1：浜から入り江の海を向く */ };
if (window.__Z2) Object.assign(window.__walkSpawn, window.__Z2.SPAWN);
/* 12-22 研究所・寄席・岩屋：もとの降り口が家や崖に重なり、当たりができる順番で押し出される先が変わっていた＝落ち着く位置と向きに、はじめから降りる */
const FIXED = window.__Z2 ? { lh: { x: 36, z: -22, yaw: -1.2 }, lab: { x: 7.7, z: -4.8, yaw: .53 }, yose: { x: 16.6, z: 16.4, yaw: 0 }, iwaya: { x: -37.6, z: -33.4, yaw: -1.7 } } : {}; Object.assign(window.__walkSpawn, FIXED);   /* 胡蝶島 z2：降りる所は z2/world.js */
/* r37 P2：森と町は、出発の向きを「目の前がいちばん開けた向き」に寄せる（壁の真正面を写さない） */
function openYaw(x, z, y0) { let best = y0, bd = -1; for (const da of [0, .25, -.25, .5, -.5, .8, -.8, 1.1, -1.1, 1.5, -1.5]) { const y = y0 + da, fx = -Math.sin(y), fz = -Math.cos(y); let d = 0; for (; d < 14; d += .5) { const px = x + fx * d, pz = z + fz * d; if (occupied(px, pz) || (typeof hitCol === "function" && hitCol(px, pz, .3))) break; } const sc = d - Math.abs(da) * 1.2; if (sc > bd) { bd = sc; best = y; } } return best; }
window.__walkEnter = id => { W.pitch = 0; W.lockYaw = performance.now() + 4000;   /* r76b：はじめて降りたときも決めた向きのまま（館の正面が写らなかった） */ W.atId = id; W.atP = window.__walkSpawn[id]; { const generation = W._spawnEpoch = (W._spawnEpoch || 0) + 1; W.faceT=0; W.sidewalk=null; let tries = 0; const putAoi = () => { if (!W.on || generation!==W._spawnEpoch) return; if (!AV) { if (++tries < 40) setTimeout(putAoi, 300); return; } const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw), rx = Math.cos(W.yaw), rz = -Math.sin(W.yaw), g0 = groundY(W.x, W.z); const lo_ = innerWidth / innerHeight < .8 ? .2 : .8; let tx = W.sidewalk?.tx ?? (W.x + fx * 2.6 + rx * lo_), tz = W.sidewalk?.tz ?? (W.z + fz * 2.6 + rz * lo_);   /* r76 P2：スマホは横の幅が狭いので碧を真ん中寄りに（港で右端に切れた） */ for (let k = 0; k < 5 && (groundY(tx, tz) - g0 > .9 || (typeof hitCol === "function" && hitCol(tx, tz, .3)) || (window.__Z2 && (window.__Z2.H(tx, tz) < window.__Z2.SEA + .5 || window.__Z2.lakeU(tx, tz) < .8 || lakeWet(tx, tz) || window.__Z2.T.plD(window.__Z2.RIVER, tx, tz)[0] < 1.6)))   /* 2026-12-07 P1：水の上・屋根の上に立たせない */; k++) { tx = W.x + (tx - W.x) * .7; tz = W.z + (tz - W.z) * .7; } AVroot.position.y = groundY(tx, tz); AV.teleport(tx, tz, Math.atan2(fx, fz)); AVroot.visible = true; }; setTimeout(putAoi, 250); } /* r74 P1：降りたら碧を目の前（少し右）に立たせる（館の前で屋根の上に立って見えなくなっていた） */ if (id === "port") setTimeout(() => { W.pitch = .14; }, 50); if (id === "iwaya") setTimeout(() => { W.pitch = .14; }, 50);   /* 12-08 岩屋と磨崖の観音を見上げる */ let sp = window.__walkSpawn[id]; if (false && sp) { try { sp = Object.assign({}, sp, { yaw: openYaw(sp.x, sp.z, sp.yaw) }); } catch (e) { } } if (sp) { if (W.on) { W.x = sp.x; W.z = sp.z; W.yaw = sp.yaw; W._px = undefined; W.keepYaw = true; } else enter(Object.assign({ back: 1 }, sp)); W.armed = true; setTimeout(hudUpdate, 60); } };
setInterval(() => { if (W.on) hudUpdate(); }, 2000);   /* 12-02 歩いて景色が変わったら、案内の問いもその場所に合わせる */
let sayT = 0;
/* r38：カードが出るとき、目の前 6 m に壁・屋根があれば、いちばん開けた向きへ向き直る（光線で確かめる） */
function faceOpen() { try { if (W.fpk) return; const L = camSolids(); if (!L.length) return; const free = y => { const fx = -Math.sin(y), fz = -Math.cos(y); let m = 9; for (const h of [1.0, 1.7]) { _cr.set(_o2.set(W.x, (W.y || groundY(W.x, W.z)) + h, W.z), _fw.set(fx, 0, fz)); _cr.far = 9; const hit = rayHit(_cr, L); if (hit) m = Math.min(m, hit.distance); } const ey = (W.y || groundY(W.x, W.z)) + 1.4; for (let d = .5; d < m; d += .5) if (HN(W.x + fx * d, W.z + fz * d) > ey) { m = d; break; } return m; };   /* r38：斜面・地面が目の前をふさぐ向きも避ける */
  if (free(W.yaw) >= 6) return; let by = W.yaw, bd = -1; for (let k = 1; k <= 16; k++) { const y = W.yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .39, d = free(y); if (d > bd + .3) { bd = d; by = y; } if (d >= 9) break; } W.dest = null; W.path = []; W.turnTo = by; W.pitch = 0; } catch (e) { } }
function say(html, ms) { if (/data-ok/.test(html)) { setTimeout(faceOpen, 0); setTimeout(() => { if (!W.dest) faceOpen(); }, 600); } if (/<small>/.test(html) && /[？?]|か。/.test(sub.textContent)) { sub.classList.remove("on"); subHold = 0; }   /* r37：問いは一度に一つ（カードの問いが出たら碧の問いを下げる） */ card.innerHTML = html; card.classList.add("on"); document.body.classList.add("wcard"); clearTimeout(sayT); if (ms) sayT = setTimeout(hush, ms); }
function hush() { clearTimeout(sayT); card.classList.remove("on"); document.body.classList.remove("wcard"); }

/* 入力：#v に届く前に受けとる（地図の操作と混ぜない） */
const V = $("v"); let dn = null;
const inV = e => V.contains(e.target);
addEventListener("pointerdown", e => { if (!W.on || !inV(e)) return; e.stopPropagation(); dn = { pointerId:e.pointerId, x: e.clientX, y: e.clientY, yaw: W.yaw, pitch: W.pitch, mv: 0, t: performance.now() }; }, true);
addEventListener("pointermove", e => { if (!W.on || !dn || dn.pointerId !== e.pointerId) return; e.stopPropagation(); const dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn.mv = Math.max(dn.mv, Math.abs(dx) + Math.abs(dy)); if (dn.mv > 6) { W.yaw = dn.yaw + dx * .005; W.pitch = Math.max(-.7, Math.min(.5, dn.pitch + dy * .004)); } }, true);
addEventListener("pointerup", e => { if (!W.on || !dn || dn.pointerId !== e.pointerId) return; e.stopPropagation(); if (inV(e) && dn.mv < 7 && !W.crossing && !(window.__itool && window.__itool.tap(e.clientX, e.clientY)) && !(window.__hibariHit && window.__hibariHit(e.clientX, e.clientY)) && !flowerTap(e.clientX, e.clientY)) tapGo(e.clientX, e.clientY); dn = null; }, true);
["pointercancel", "wheel", "click"].forEach(t => addEventListener(t, e => { if (W.on && inV(e)) e.stopPropagation(); }, true));
function clearWalkPointer(){dn=null}
for(const name of ["resize","orientationchange","pagehide","blur"])addEventListener(name,clearWalkPointer);
addEventListener("pointercancel",e=>{if(dn?.pointerId===e.pointerId)clearWalkPointer()},true);
addEventListener("keydown", e => { if (!W.on) return; W.keys[e.key.toLowerCase()] = 1; if (e.key === "Escape") leave(); });
addEventListener("keyup", e => { W.keys[e.key.toLowerCase()] = 0; });
const rc = new THREE.Raycaster(), mp = new THREE.Vector2();
/* 12-20 花を押すと、そばまで歩いてしゃがみ、のぞきこむ（HP の案内「道ばたに花を見つけたら」。これまでは押した先へ 8 m 歩いて花を通りすぎた）。大きさは変えず、視点だけ寄せる */
let _buds = null; const _bv = new THREE.Vector3(), _bn = new THREE.Vector3();
function flowerTap(cx, cy) {
  if (!_buds || !_buds.length) { _buds = []; S.traverse(o => { if (o.userData && o.userData.corolla313) _buds.push(o); }); }
  let f = null, bd = matchMedia("(pointer:coarse)").matches ? 44 : 34;
  for (const b of _buds) { if (!b.parent) continue; b.getWorldPosition(_bv); const wx = _bv.x, wy = _bv.y, wz = _bv.z; if (Math.hypot(wx - W.x, wz - W.z) > 30) continue; _bv.project(cam); if (_bv.z > 1 || _bv.z < -1) continue; const d = Math.hypot((_bv.x + 1) / 2 * innerWidth - cx, (1 - _bv.y) / 2 * innerHeight - cy); if (d < bd) { bd = d; f = { b, x: wx, y: wy, z: wz }; } }
  if (!f) return false;
  _bn.set(0, 1, 0).transformDirection(f.b.matrixWorld); const ax = W.x - f.x, az = W.z - f.z, al = Math.hypot(ax, az) || 1;
  for (const [dx, dz] of [[_bn.x + ax / al * .6, _bn.z + az / al * .6], [ax / al, az / al], [_bn.x, _bn.z]]) { const l = Math.hypot(dx, dz); if (l < .05) continue; const sx = f.x + dx / l * .9, sz = f.z + dz / l * .9; if (walkable(sx, sz) && !hitCol(sx, sz, .2)) { W.go(sx, sz); W.fpk = { x: f.x, y: f.y, z: f.z, sx, sz, on: 0, t: 0 }; return true; } }
  return false;
}
function tapGo(cx, cy) {
  W.fpk = null;
  mp.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); rc.setFromCamera(mp, cam);
  const h = rc.intersectObject(TERR, false)[0]; let p = h && h.point;
  if (!p) { const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(SEA + .8)), v = new THREE.Vector3(); if (rc.ray.intersectPlane(pl, v)) p = v; }
  if (!p) return; let d = Math.hypot(p.x - W.x, p.z - W.z); if (d > 60) return; if (d < 8 && d > .01) { const k = 8 / d, q = { x: W.x + (p.x - W.x) * k, z: W.z + (p.z - W.z) * k }; if (walkable(q.x, q.z)) { p.x = q.x; p.z = q.z; } }
  W.go(p.x, p.z); ring.position.set(p.x, Math.max(HN(p.x, p.z), SEA + .85) + .06, p.z); ring.visible = false; ringT = 0; /* 12-09 本人：歩くとき足もと・行き先に輪を出さない */
}
const ring = new THREE.Mesh(new THREE.RingGeometry(.35, .45, 32), new THREE.MeshBasicMaterial({ color: 0x3c3a34, transparent: true, opacity: .55, depthWrite: false })); /* r38：行き先の輪は光らせない（地面に落ちた影の色） */ ring.rotation.x = -Math.PI / 2; ring.visible = false; S.add(ring); let ringT = 0;
/* r38 本人：島の土地を全部は使わない＝歩けるのは道・町・施設のまわりと浜・港だけ。ほかは森・崖・岩場・湿地として遠くに見える */
const REACH_C = [[-48, -3, 13], [-9, 6, 25], [2, 12, 7], [-4, -19, 12], [-6, 31, 9], [9, 4, 8], [-75, 14, 11], [-62, -2, 2.6], [-107, -3, 9], [-86, -28, 9], [-58, 50, 9], [-50, 66, 7], [-64, 35, 7], [-55, 57, 8], [-36, -33, 3.2]];   /* 12-08 岩屋の下の足場 */   /* 12-02 広げた陸：草原・西の浜・北西の丘・南の草地・河口 */
const segDst = (x, z, a, b, c, d) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(x - a - vx * t, z - b - vz * t); };
const REACH_S = () => { const L = [[-6, 28, -6, 14], [-1, 4, pierA.x, pierA.z], [6, 6, 9, 5], [0, -12, 9, 3], [-3, -10, -2, 0]]; (window.__ROADS || []).forEach(r => { for (let i = 0; i + 1 < r.length; i++) L.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
/* z2の浜だけを町からの浜道に接続。水深・勾配・建物・樹木の判定はそのまま。 */
if (window.__Z2) {
  const path = window.__Z2.PATHS.find(p => p[0][0] === 11 && p[0][1] === 10 && p.at(-1)[0] === 26 && p.at(-1)[1] === 22);
  if (path) {
    const beach = window.__walkSpawn.beach;
    const route = [...path, [beach.x, beach.z]];
    for (let i = 1; i < route.length; i++) L.push([...route[i - 1], ...route[i]]);
  }
}
return L; };
let _rs = null; const inReach = (x, z) => REACH_C.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || (_rs || (_rs = REACH_S())).some(l => segDst(x, z, ...l) < 3.4);
const walkable = (x, z) => W.room ? (x > W.room.x0 && x < W.room.x1 && z > W.room.z0 && z < W.room.z1) : onPier(x, z) || (HN(x, z) > SEA + .3 && inReach(x, z));
const lakeWet = (x, z) => { const Z = window.__Z2; return !!(Z && Z.lakeU(x, z) < 1.35 && Z.H(x, z) < Z.LW + .15); };   /* 12-14 夜：湖の岸の水の中（地面が湖面より低い所）に碧を立たせない。スマホの湖で碧が沈んで見えた */
const dry = (x, z) => walkable(x, z) && !lakeWet(x, z) && (onPier(x, z) || !Q.riverD || x > Q.sepX(z) || Q.riverD(x, z) > 1.5); /* 碧の足もと：川の中に立たない */
/* 12-01 周 4：押した所へ、家や写しの間を回りこんで行く（まっすぐ行けないと止まって詰まった）。0.8 m の格子で道を探し、見通せる点だけ残す */
W.path = null; W.bad = [];
/* 道の途中でさえぎられたら、その所を避けてもう一度探す（3 回まで） */
function replan(bx, bz) { if (!W.goal || !W.path || W.replan >= 3) return false; W.replan++; W.bad.push({ x: bx, z: bz }); W.go(W.goal.x, W.goal.z, true); return true; }
W.go = (gx, gz, again) => {
  if (onPier(W.x, W.z) && !onPier(gx, gz)) { const L = { x: landA.x - dirAB.x * 1.5, z: landA.z - dirAB.y * 1.5 }, x0 = W.x, z0 = W.z; W.x = L.x; W.z = L.z; W.go(gx, gz, again); W.x = x0; W.z = z0; W.path = [W.dest, ...(W.path || [])].filter(Boolean); W.dest = L; return; }   /* 12-01：桟橋の先からは、まず岸へ戻ってから道をさがす */
  if (!again) { W.bad = []; W.replan = 0; } W.goal = { x: gx, z: gz }; W.path = null; W.dest = { x: gx, z: gz };
  const pass = (x, z) => !W.bad.some(b => Math.hypot(b.x - x, b.z - z) < .9) && walkable(x, z) && (onPier(x, z) || (HN(x, z) > SEA + .95 && !occupied(x, z))) && !hitCol(x, z, BODY);   /* 12-01：道さがしは水ぎわから少し離す（岸の縁で止まった） */
  const see = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .4); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (!pass(x, z)) return false; } return true; };
  if (see(W.x, W.z, gx, gz)) return;
  const C = .8, x0 = Math.min(W.x, gx) - 20, z0 = Math.min(W.z, gz) - 20, nx = Math.ceil((Math.max(W.x, gx) + 20 - x0) / C), nz = Math.ceil((Math.max(W.z, gz) + 20 - z0) / C);
  if (nx * nz > 40000) return;
  const id = (i, j) => j * nx + i, si = Math.round((W.x - x0) / C), sj = Math.round((W.z - z0) / C), ti = Math.round((gx - x0) / C), tj = Math.round((gz - z0) / C);
  const ok = new Int8Array(nx * nz).fill(-1), P = (i, j) => { const k = id(i, j); if (ok[k] < 0) ok[k] = pass(x0 + i * C, z0 + j * C) ? 1 : 0; return ok[k] === 1; };
  const prev = new Int32Array(nx * nz).fill(-1), g = new Float32Array(nx * nz).fill(1e9), open = [[0, si, sj]]; g[id(si, sj)] = 0; let hit = -1, best = -1, bh = 1e9;
  for (let it = 0; open.length && it < 30000; it++) { let bi = 0; for (let q = 1; q < open.length; q++) if (open[q][0] < open[bi][0]) bi = q; const [, i, j] = open.splice(bi, 1)[0], k = id(i, j);
    const h = Math.hypot(ti - i, tj - j); if (h < bh) { bh = h; best = k; } if (h < 1.5) { hit = k; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz || !P(a, b)) continue; const kk = id(a, b), ng = g[k] + Math.hypot(di, dj); if (ng < g[kk]) { g[kk] = ng; prev[kk] = k; open.push([ng + Math.hypot(ti - a, tj - b), a, b]); } } }
  let k = hit >= 0 ? hit : best; if (k < 0) return; const pts = []; while (k >= 0 && k !== id(si, sj)) { pts.unshift({ x: x0 + (k % nx) * C, z: z0 + Math.floor(k / nx) * C }); k = prev[k]; }
  if (hit >= 0) pts.push({ x: gx, z: gz }); if (!pts.length) return;
  const out = []; let cx = W.x, cz = W.z, i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !see(cx, cz, pts[j].x, pts[j].z)) j--; out.push(pts[j]); cx = pts[j].x; cz = pts[j].z; i = j + 1; }
  W.dest = out.shift(); W.path = out;
};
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
/* 12-08：ふさがれたら、向きを少しずつ曲げて面に沿ってすべる（軸ごとに試すとがくがくした） */
function slide(mx, mz, dt) { const st = SPEED * dt; for (const a of [.3, -.3, .6, -.6, .9, -.9, 1.2, -1.2, 1.5, -1.5]) { const c = Math.cos(a), s = Math.sin(a), ux = mx * c - mz * s, uz = mx * s + mz * c, k = st * Math.max(.35, c); let { x, z } = pushOut(W.x + ux * k, W.z + uz * k, BODY); if (walkable(x, z) && (onPier(x, z) || HN(x, z) > SEA + .7) && (onPier(x, z) || !occupied(x, z)) && slopeOK(x, z) && !hitCol(x, z, BODY)) { W.x = x; W.z = z; return true; } } return false; }
function slopeOK(x, z) { const dx = x - W.x, dz = z - W.z, l = Math.hypot(dx, dz); if (l < 1e-4) return true; const ux = dx / l, uz = dz / l, g0 = groundY(W.x, W.z); let mx = 0, mn = 0; for (const t of [.4, .8]) { const s = (groundY(W.x + ux * t, W.z + uz * t) - g0) / t; mx = Math.max(mx, s); mn = Math.min(mn, s); } return mx <= 1.0 && mn >= -1.0; }
function pushOut(x, z, rad) { for (let it = 0; it < 6; it++) { let moved = false; for (const c of nearCols(x, z, rad + 2, _nc)) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + rad; if (d < m) { const k = d > 1e-4 ? m / d : 0; if (k) { x = c.x + dx * k; z = c.z + dz * k } else x = c.x + m; moved = true; } } if (!moved) break; } return { x, z }; }
const hitCol = (x, z, rad) => W.room ? W.room.blocks.some(k => x > k[0] - rad && x < k[1] + rad && z > k[2] - rad && z < k[3] + rad) : nearCols(x, z, rad + 2, _nc).some(c => Math.hypot(x - c.x, z - c.z) < c.r + rad - .01);
/* 行き先へまっすぐ行くと当たるとき、当たる円の脇へ向きを曲げる（単純な回りこみ） */
function steer(x, z, mx, mz, rad) {
  let best = null, bt = 4; for (const c of nearCols(x + mx * 2, z + mz * 2, 4, _nc)) { const ox = c.x - x, oz = c.z - z, t = ox * mx + oz * mz; if (t < 0 || t > bt) continue; const px = ox - mx * t, pz = oz - mz * t, lat = Math.hypot(px, pz); if (lat < c.r + rad) { bt = t; best = { c, px, pz, lat } } }
  if (!best) return [mx, mz]; const { c, px, pz, lat } = best; let sx = -px, sz = -pz; if (lat < 1e-3) { sx = -mz; sz = mx } const l = Math.hypot(sx, sz); sx /= l; sz /= l;
  const w = Math.min(1, (c.r + rad + .3) / Math.max(.5, Math.hypot(c.x - x, c.z - z))); let nx = mx * (1 - w) + sx * w, nz = mz * (1 - w) + sz * w; const n = Math.hypot(nx, nz); return [nx / n, nz / n];
}
const BODY = .24;   /* 12-08 本人「森の中を歩くと色々なものと干渉してかくかく」：体の幅を細く（当たりは幹だけ） */
/* 12-15 毎こま、町の壁と屋根の三角形を一枚ずつ全部調べていて、歩く計算の 8 割を占めていた（押した反応も遅れる）。
   三角形を 64 枚ごとの箱にまとめ、光線が通る箱の中だけ調べる。答え（いちばん近い距離）は前と同じ */
const _rm = new THREE.Matrix4(), _ro = new THREE.Vector3(), _rd = new THREE.Vector3(), _ra = [];
function rayBoxes(g) {
  const p = g.attributes.position; let c = g.__rb; if (c && c.v === p.version) return c; const ix = g.index, n = Math.floor((ix ? ix.count : p.count) / 3), K = 64, m = Math.ceil(n / K), b = new Float32Array(m * 6);
  const a = p.isInterleavedBufferAttribute || p.normalized || p.itemSize !== 3 ? Float32Array.from({ length: p.count * 3 }, (_, i) => p.getComponent(i / 3 | 0, i % 3)) : p.array, I = ix && ix.array;
  for (let k = 0; k < m; k++) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = k * K * 3, e = Math.min(n, (k + 1) * K) * 3; i < e; i++) { const v = (I ? I[i] : i) * 3, x = a[v], y = a[v + 1], z = a[v + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } b.set([x0, y0, z0, x1, y1, z1], k * 6); }
  return g.__rb = { a, I, b, m, n, K, v: p.version };
}
function rayMesh(rc, o, near, best) {
  if (o.isInstancedMesh || o.isSkinnedMesh || !o.geometry.attributes.position) { _ra.length = 0; o.raycast(rc, _ra); for (const h of _ra) if (h.distance > near && h.distance < best) best = h.distance; return best; }
  if (o.raycast !== THREE.Mesh.prototype.raycast || !o.material) return best;
  const { a, I, b, m, n, K } = rayBoxes(o.geometry), sd = (Array.isArray(o.material) ? o.material[0] : o.material).side; _rm.copy(o.matrixWorld).invert(); _ro.copy(rc.ray.origin).applyMatrix4(_rm); _rd.copy(rc.ray.origin).add(rc.ray.direction).applyMatrix4(_rm).sub(_ro);   /* 長さをそろえない＝t がそのまま島の上の距離 */
  const ox = _ro.x, oy = _ro.y, oz = _ro.z, dx = _rd.x, dy = _rd.y, dz = _rd.z, ux = 1 / (dx || 1e-12), uy = 1 / (dy || 1e-12), uz = 1 / (dz || 1e-12);
  for (let k = 0, q = 0; k < m; k++, q += 6) {
    let t0 = near, t1 = best, p = (b[q] - ox) * ux, r = (b[q + 3] - ox) * ux; if (p > r) { const s = p; p = r; r = s; } if (p > t0) t0 = p; if (r < t1) t1 = r; if (t0 > t1 + 1e-4) continue;
    p = (b[q + 1] - oy) * uy; r = (b[q + 4] - oy) * uy; if (p > r) { const s = p; p = r; r = s; } if (p > t0) t0 = p; if (r < t1) t1 = r; if (t0 > t1 + 1e-4) continue;
    p = (b[q + 2] - oz) * uz; r = (b[q + 5] - oz) * uz; if (p > r) { const s = p; p = r; r = s; } if (p > t0) t0 = p; if (r < t1) t1 = r; if (t0 > t1 + 1e-4) continue;
    for (let i = k * K * 3, e = Math.min(n, (k + 1) * K) * 3; i < e; i += 3) {
      const A = (I ? I[i] : i) * 3, B = (I ? I[i + 1] : i + 1) * 3, C = (I ? I[i + 2] : i + 2) * 3, ax = a[A], ay = a[A + 1], az = a[A + 2], ex = a[B] - ax, ey = a[B + 1] - ay, ez = a[B + 2] - az, fx = a[C] - ax, fy = a[C + 1] - ay, fz = a[C + 2] - az;
      const hx = dy * fz - dz * fy, hy = dz * fx - dx * fz, hz = dx * fy - dy * fx, det = ex * hx + ey * hy + ez * hz; if (sd === 0 ? det <= 1e-12 : sd === 1 ? det >= -1e-12 : Math.abs(det) < 1e-12) continue;
      const iv = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * hx + sy * hy + sz * hz) * iv; if (u < 0 || u > 1) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (dx * qx + dy * qy + dz * qz) * iv; if (v < 0 || u + v > 1) continue;
      const t = (fx * qx + fy * qy + fz * qz) * iv; if (t > near && t < best) best = t; } }
  return best;
}
function rayHit(rc, L, near = 0) { let d = rc.far; const f0 = d; for (const o of L) d = rayMesh(rc, o, near, d); return d < f0 ? { distance: d } : undefined; }
/* 札をさえぎる形の一覧（4 秒ごとに作り直す） */
let _tl = null, _tlt = -1e9; function tagSolids() { const n = performance.now(); if (_tl && n - _tlt < 4000) return _tl; _tlt = n; _tl = []; S.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o !== TERR && !(o.material && o.material.transparent) && !(o.raycast !== THREE.Mesh.prototype.raycast && !o.isInstancedMesh)) _tl.push(o); }); return _tl; }
window.__ray58 = { rayHit, camSolids: () => camSolids(), tagSolids };
const _cr = new THREE.Raycaster(), _o2 = new THREE.Vector3(), _fw = new THREE.Vector3(); let _cs = null, _cst = -1e9;
function camSolids() { const now = performance.now(); if (_cs && now - _cst < 5000) return _cs; _cst = now; _cs = []; const R = window.__utsutsu && window.__utsutsu.root; if (R) R.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.visible && !(o.material && o.material.transparent)) _cs.push(o); }); S.traverse(o => { if (o.isMesh && /^town-(plaster|cedar|tile|stone|sign)/.test(o.name || "")) _cs.push(o); }); return _cs; }   /* r38：胡蝶島の家・館の壁と屋根もカメラを押し戻す */
const floorAt = (x, z) => { let y = -1e3; for (const f of window.__floors || []) if (x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1 && f.y > y) y = f.y; return y; };   /* 2026-12-01 博物館の床・石段 */
const groundY = (x, z) => Math.max(onPier(x, z) ? Math.max(HN(x, z), SEA + .88) : HN(x, z), floorAt(x, z));
/* ---- 胡蝶島の建物・岩などの「中」に入らない（2026-11-30 採点 r10 の P1）。
   当たりの円がない形（館・寄席・研究所の台や床、岩）を、上から下へ一本の線で調べる：体の高さ（地面 +0.25〜1.9 m）に面があれば、そこは入れない。結果は 0.5 m の升ごとに覚える */
const SOL = { list: null, t: -1e9, cache: new Map() };
const _rc = new THREE.Raycaster(), _dn = new THREE.Vector3(0, -1, 0), _o = new THREE.Vector3();
function solids() {
  const now = performance.now(); if (SOL.list && now - SOL.t < 4000) return SOL.list;
  const L = [], bx = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  S.traverse(o => { if (!o.isMesh || o === TERR || o.isSkinnedMesh || o.isInstancedMesh || o.userData.rec) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || !SOLIDMAT.test(m.type) || m.transparent) return; if (!wvis(o)) return;
    bx.setFromObject(o); if (bx.isEmpty()) return; bx.getCenter(c); bx.getSize(sz); if (right(c.x, c.z) || sz.x > 24 || sz.z > 24 || sz.y < .5 || o.parent === ferry) return; L.push({ o, b: bx.clone() }); });
  if (L.length !== (SOL.list ? SOL.list.length : -1)) SOL.cache.clear(); SOL.list = L; SOL.t = now; return L;
}
function occupied(x, z) {
  if (W.room) return false; if (right(x, z)) return false; const k = Math.round(x * 2) * 8192 + Math.round(z * 2); if (SOL.cache.has(k)) return SOL.cache.get(k);
  const g = HN(x, z), C = solids().filter(e => x > e.b.min.x - .3 && x < e.b.max.x + .3 && z > e.b.min.z - .3 && z < e.b.max.z + .3 && e.b.max.y > g + .25 && e.b.min.y < g + 1.9).map(e => e.o);
  let hit = false; if (C.length) { _rc.set(_o.set(x, g + 40, z), _dn); _rc.far = 40 - .25; hit = _rc.intersectObjects(C, false).some(h => h.point.y < g + 1.9); }
  if (SOL.cache.size > 20000) SOL.cache.clear(); SOL.cache.set(k, hit); return hit;
}
const openAt = (x, z) => walkable(x, z) && !hitCol(x, z, BODY) && !occupied(x, z) && !occupied(x + .3, z) && !occupied(x - .3, z) && !occupied(x, z + .3) && !occupied(x, z - .3);
/* いまいる所がふさがっていたら（瞬間移動のあとなど）、いちばん近い歩ける所へ出す */
/* 急な斜面の底（谷・崖の下）：まわり 1.2 m の地面が 1 m 以上高い所は、立つ所にしない（瞬間移動のあとだけ見る） */
const flatAt = (x, z) => { if (W.room) return true; const g = HN(x, z); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (HN(x + Math.cos(a) * 1.2, z + Math.sin(a) * 1.2) - g > 1) return false; } return true; };
function unstick(jump) { const good = (x, z) => openAt(x, z) && (!jump || flatAt(x, z)); if (good(W.x, W.z)) return false; for (let r = .5; r <= 16; r += .5) { const n = Math.max(8, Math.round(r * 8)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = W.x + Math.cos(a) * r, z = W.z + Math.sin(a) * r; if (good(x, z)) { W.x = x; W.z = z; W.y = groundY(x, z); W.dest = null; ring.visible = false; return true; } } } return false; }

/* 場所に着く */
const CH = { forest: [["感覚をひらく道具", "/x/02/"], ["切り分け直す道具", "/x/02/?lens=meaning"]], town: [["切り分け直す道具", "/x/02/?lens=meaning"], ["感覚をひらく道具", "/x/02/?lens=sight"]] };
function arrive(s) {
  if (!s.u) { say(`<h3>${s.n}</h3><p>寄せては返す波の音を、まず自分の耳で受けとる。</p><small>画面を伏せて、十秒だけ耳をすませてみて。</small>`, 8000); return; }
  const ch = CH[s.id] || [["ひらく", s.u]];
  say(`<h3>${s.n}</h3><p>道具をえらぶ。</p><div class="row">${ch.map((c, i) => `<a href="${c[1]}" data-i="${i}" class="${i ? "" : "pri"}">${c[0]}</a>`).join("")}<button type="button" data-x>まだ歩く</button></div><small>${ch.length > 1 ? "この場所では、どちらの道具も使えます。" : ""}</small><small>${right(s.x, s.z) ? "これは町の記録の写し。本物の町では、記録に残らない音やにおいも一つ探して。" : "道具をとじたら、まず画面から目を上げて、身のまわりで同じものを一つ探して。"}</small>`);
  card.querySelectorAll("a").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); openTool(s, a.getAttribute("href")); }));
  card.querySelector("[data-x]").onclick = () => { clearTimeout(W.pending); W.pending = null; W.armed = false; hush(); };
  clearTimeout(W.pending); W.pending = null;   /* 2026-11-30：ひとりでには開かない。道具の名を押したときだけ */
}
function gateArrive(g) {
  const nm = String(g.label || g.id || "").replace(/[<>&"]/g, "").replace(/^\s*実際の町へ[\s　─―-]*/, "");
  say(`<h3>${nm}への門</h3><p>この門をくぐると、胡蝶島を出て、本物の${nm}の町を歩く道具（実際の町の画面）へ移ります。</p><div class="row"><a href="#" class="pri" data-go>町へ</a><button type="button" data-x>まだ歩く</button></div><small>町に着いたら、まず画面から目を上げて、記録にない音やにおいを一つ探して。</small>`);
  const go = () => { clearTimeout(W.pending); W.pending = null; try { sessionStorage.setItem("qw-walk", JSON.stringify({ x: W.x, z: W.z, yaw: W.yaw, t: Date.now() })); } catch (e) { } location.href = new URL(g.url, location.href).href; };
  card.querySelector("[data-go]").addEventListener("click", ev => { ev.preventDefault(); go(); });
  card.querySelector("[data-x]").onclick = () => { clearTimeout(W.pending); W.pending = null; W.gArm = false; hush(); };
  clearTimeout(W.pending); W.pending = null;   /* 2026-11-30：ひとりでには町へ出ない。「町へ」を押したときだけ */
}
function openTool(s, u) {
  clearTimeout(W.pending); W.pending = null;
  try { sessionStorage.setItem("qw-walk", JSON.stringify({ x: W.x, z: W.z, yaw: W.yaw, t: Date.now() })); } catch (e) { }
  const g = Q.got(); g["_" + s.pl] = 1; Q.save(); location.href = window.__placeUrl(new URL(u, location.href).href);
}
/* 12-06：意味付けの道具（x/63）へは、いまいる場所の種類を渡す（古い建物＝old・水辺＝water・森＝forest） */
window.__placeOf = (x, z) => { try { if (x == null) { if (W.on) { x = W.x; z = W.z; } else { const sp = window.__walkSpawn && window.__walkSpawn[window.__selSpot]; if (!sp) return window.__selSpot === "forest" ? "forest" : "old"; x = sp.x; z = sp.z; } } if ((Q.riverD && Q.riverD(x, z) < 5) || Q.HN(x, z) < Q.SEA + 1.6) return "water"; if (x < -30) return "forest"; return "old"; } catch (e) { return "old"; } };
window.__placeUrl = h => { try { const v = new URL(h, location.href); if (/\/x\/63\/?$/.test(v.pathname) && !v.searchParams.has("place")) { v.searchParams.set("place", window.__placeOf()); return v.href; } } catch (e) { } return h; };
addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (a && /\/x\/63\//.test(a.getAttribute("href"))) a.href = window.__placeUrl(a.href); }, true);

/* Qualia Port の出航（2026-12-01 本人「港は、ほかの環世界へ渡る入口」）：桟橋の先で行き先（生き物の受けとり方）を選ぶ → 船が沖へ出る → 沖でその見え方に切りかわる → 港へ戻る */
const VOY = [["sight-bee", "ミツバチの目", "紫外・青・緑で受けとる色（模式）"], ["hear-bat", "コウモリの耳", "人には高すぎる音（模式）"], ["time-fly", "ハエの時間", "1 秒をこまかく刻む（模式）"]];
function portAsk() {   /* 12-01 本人：出航の場面は外す。港＝ほかの島と実際の町への出入口・積み荷の地図・灯台 */
  const F = window.FAC || {}, pi = QS.findIndex(q => q.id === "port"), now = qs.s === pi;
  say(`<h3>${PORT}</h3><p>ほかの島と、実際の町への出入口。</p><div class="row"><a href="/x/09/" class="pri">大宮へ</a><a href="/x/12/">川越へ</a><a href="/x/14/">渋谷へ</a>${now ? `<button type="button" data-ok>目を上げた</button>` : `<button type="button" data-x>まだ歩く</button>`}</div><small>積み荷の地図：${qs.cargo.length ? qs.cargo.join("・") : qs.col ? `荷は${F.lab || "研究所"}の記録室へ届けた（戻った色 ${qs.col}）` : "まだ何もない"}。${F.light || "灯台"}の光は Qualia Tide の満ち引きを映す（模式）。</small>${now ? `<small>${QS[pi].look}</small>` : ""}`);
  const x = card.querySelector("[data-x]"); if (x) x.onclick = () => { hush(); W.ferryArm = false; };
  const ok = card.querySelector("[data-ok]"); if (ok) ok.onclick = () => { hush(); doneCh(pi); nextAoi(); };
}
function board(vi) {
  const v = VOY[vi || 0], o = { x: ferry.position.x, z: ferry.position.z }, P = [[0, 0], [5, -5], [11, -14], [10, -25], [2, -30], [-4, -22], [-3, -10], [0, 0]].map(([dx, dz], k) => new THREE.Vector3(o.x + dx + (k && k < 7 ? Math.sin(k * 2.3) * .8 : 0), 0, o.z + dz));
  W.crossing = { t: 0, dur: RM ? 6 : 22, v, curve: new THREE.CatmullRomCurve3(P, false, "centripetal") };
  W.dest = null; ring.visible = false; closeBag();
  say(`<h3>${PORT} ── ${v[1]}へ</h3><p>${v[2]}</p><small>沖へ出るあいだ、目を上げて。風は、どちらから吹いていますか。</small>`, 6500);
}
function crossStep(dt) {
  const C = W.crossing; C.t += dt; const k = Math.min(1, C.t / C.dur), e = k * k * (3 - 2 * k);
  const p = C.curve.getPointAt(e), p2 = C.curve.getPointAt(Math.min(1, e + .01));
  ferry.position.set(p.x, SEA + .15 + Math.sin(C.t * 1.3) * .06, p.z); ferry.rotation.y = Math.atan2(p2.x - p.x, p2.z - p.z) || ferry.rotation.y;
  W.x = p.x; W.z = p.z; W.y = SEA + .9; const fw = ferry.rotation.y; W.yaw += dA(fw + Math.PI, W.yaw) * Math.min(1, dt * 1.5);
  { const fx = ferry.userData.fx; fx.wakeU.uT.value = C.t; fx.wakeU.uA.value = Math.min(1, C.t / 1.2, (C.dur - C.t) / 1.2) * .9; fx.wake.visible = true; fx.spray.forEach(m => m.visible = true); }
  if (!C.on && k > .3) { C.on = 1; useTool(C.v[0]); aoiSay(`沖に出ました。いまは${C.v[1]}で見ています。同じ海が、どう変わりましたか。`, 7000, 1); }
  if (C.on === 1 && k > .82) { C.on = 2; useTool("none"); aoiSay("港が近づいてきました。人の目に戻ります。", 4000, 1); }
  if (k >= 1) { dockFerry(); ferry.userData.fx.wake.visible = false; ferry.userData.fx.spray.forEach(m => m.visible = false); W.x = pierA.x + (landA.x - pierA.x) * .55; W.z = pierA.z + (landA.z - pierA.z) * .55; W.yaw = Math.atan2(-(30 - W.x), -(14 - W.z)); W.keepYaw = true; W.crossing = null;   /* 戻ったら陸の道と記録の地区の方を向く */ veil.style.opacity = "0"; W.ferryArm = false;
    const pi = QS.findIndex(q => q.id === "port"); if (qs.s === pi) { doneCh(pi); say(`<h3>${CHN[pi]}　${QS[pi].n}</h3><p>── ${C.v[1]}の海から、港へ戻った。</p><small>${QS[pi].look}</small><div class="row"><button type="button" class="pri" data-ok>目を上げた</button></div>`); card.querySelector("[data-ok]").onclick = () => { hush(); nextAoi(); }; }
    hudUpdate(); }
}
/* 着いた所・置かれた所で、いちばん遠くまで開けた向きを見る（壁や幹の目の前で始まらない）。2026-11-30 r11 */
function landYaw(x, z) { let best = W.yaw, bs = -1; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, fx = -Math.sin(a), fz = -Math.cos(a); let n = 0; for (let t = 2; t <= 30; t += 2) if (HN(x + fx * t, z + fz * t) > SEA + .5) n++; if (n > bs) { bs = n; best = a; } } return best; }   /* 陸がいちばん多く見える向き */
function bestYaw(x, z) {
  const g0 = HN(x, z), N = 32; let best = W.yaw, bs = -1; const L = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, fx = -Math.sin(a), fz = -Math.cos(a); let d = 0;
    for (let t = .6; t <= 30; t += .6) { const px = x + fx * t, pz = z + fz * t; if (hitCol(px, pz, .15) || occupied(px, pz) || HN(px, pz) > g0 + 1.3 + t * .12) break; d = t; }
    L.push(d); }
  const hv = window.__utsutsu && __utsutsu.hallView, ha = hv && x > sepX(z) && Math.hypot(hv.t[0] - x, hv.t[2] - z) < 40 ? Math.atan2(-(hv.t[0] - x), -(hv.t[2] - z)) : null;   /* r32：記録の地区では館が斜め（約 30°）に入る向きを選ぶ */
  for (let i = 0; i < N; i++) { let sc = L[i] * 2 + L[(i + 1) % N] + L[(i + N - 1) % N]; if (ha !== null) { sc = L[i] < 3 ? -1 : sc * .3 + 40 - 60 * Math.abs(Math.abs(dA(i / N * Math.PI * 2, ha)) - (innerWidth < innerHeight ? .22 : .5)); } if (sc > bs) { bs = sc; best = i / N * Math.PI * 2; } }
  return best;
}
const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* 冒険の進み */
function found(m) {
  qs.f[m.q + "_" + m.i] = 1; qsave(); refreshMarks();
  const q = QS[m.q], n = marks.filter(x => x.q === m.q && qs.f[x.q + "_" + x.i]).length, all = marks.filter(x => x.q === m.q).length;
  if (q.id === "mem") deliver();
  if (n < all) { say(`<h3>${CHN[m.q]}　${q.n} ${n} / ${all}</h3><p>${m.txt}</p>${q.id === "mem" ? `<small>荷が届き、記録の色が ${qs.col} つ戻った。</small>` : ""}`, 7000); hudUpdate(); return; }
  doneCh(m.q); if (toolNow !== "none" && toolNow !== "record") useTool("none");   /* 12-01 周 9：章の終わりの問いは、道具を外して素の景色で（札がボタンに重ならない） */
  say(`<h3>${CHN[m.q]}　${q.n} ${n} / ${all}</h3><p>${m.txt}</p><p>── 「${q.title}」、ここまで。${q.cargo ? `荷に「${q.cargo}」を積んだ。` : ""}</p><small>${q.look}</small><div class="row"><button type="button" class="pri" data-ok>目を上げた</button></div>`);
  card.querySelector("[data-ok]").onclick = () => { hush(); nextAoi(); };
}
/* 章を閉じる：荷を積み、次の章へ */
function doneCh(qi) { const q = QS[qi]; if (q.cargo && !qs.cargo.includes(q.cargo)) qs.cargo.push(q.cargo); if (qs.s <= qi) qs.s = qi + 1; qsave(); refreshMarks(); hudUpdate(); cargoUI(); }
/* 碧の一言（字幕）：次の章の行き先 */
function nextAoi() { const q = QS[qs.s]; if (!q) return; if (q.id === "real") { realStep(); return; } say(`<p class="aoi">${q.aoi}</p>`, 6500); }
/* 記録館に荷を届ける：一つ届くと写しの色が一つ戻る */
function deliver() { if (qs.col >= 3) return; if (qs.cargo.length) qs.cargo.shift(); qs.col++; qsave(); cargoUI(); const U = window.__utsutsu; if (U) { U._restoreN = qs.col - 1; U.restore && U.restore(qs.col - 1); W.fpk = { t: RM ? 3 : 5 }; setTimeout(() => { U._restoreN = qs.col; U.restore && U.restore(qs.col); }, 1400); } }
/* 積み荷の欄（≡ の中・この端末の中だけ） */
function cargoUI() { const bg = document.getElementById("bag"); if (!bg) return; let el = document.getElementById("cargo"); if (!el) { el = document.createElement("div"); el.id = "cargo"; el.style.cssText = "margin:14px 0 0;font-size:13px;line-height:1.7"; bg.appendChild(el); }
  el.innerHTML = `<b>集めた荷</b><br>${qs.cargo.length ? qs.cargo.map(c => "・" + c).join("<br>") : "まだ何も積んでいない"}<br><small>${I2.n}の記録に戻った色 ${qs.col} / 3</small>`; }
setTimeout(() => { cargoUI(); window.__utsutsu && (window.__utsutsu._restoreN = qs.col, window.__utsutsu.restore && window.__utsutsu.restore(qs.col)); }, 0);
/* 三章：館の広場で、時間感覚・聴覚・磁力覚の目を借りる */
addEventListener("qw-tool", e => { const id = e.detail && e.detail.id || ""; const qi = QS.findIndex(q => q.id === "eyes"); if (qs.s === qi && /^(hear|magnet|time)/.test(id)) { doneCh(qi); setTimeout(() => { say(`<h3>${QS[qi].n}</h3><p>── ${QS[qi].title}、そろいました。荷に「${QS[qi].cargo}」を積んだ。</p><small>${QS[qi].look}</small><div class="row"><button type="button" class="pri" data-ok>目を上げた</button></div>`); card.querySelector("[data-ok]").onclick = () => { hush(); nextAoi(); }; }, 2500); } });
function realStep() {
  say(`<h3>実際の町で、確かめる</h3><p>Qualiaverse 研究所の記録で解いた記憶を、本物の場所で確かめる。胡蝶島港から出られます。参道・蔵の通り・谷の街、あるいはいつもの道で。道具は、町でもそのまま使える。</p><div class="row"><a href="/x/09/" class="pri">氷川参道へ</a><a href="/x/12/">川越へ</a><a href="/x/14/">渋谷へ</a><button type="button" data-ok>外で確かめた</button></div><small>確かめたかどうかは、あなたが決める。記録はこの端末の中だけ。</small>`);
  card.querySelector("[data-ok]").onclick = () => { qs.s = QS.length; qsave(); hudUpdate(); cargoUI(); say(`<h3>旅の記録</h3><p>あなたが受けとり直した景色が、記録の色になりました。続きは、いつもの町で。</p><small>${QS[QS.length - 1].look}</small>`, 12000); };
}
function target() {
  const q = qs.s, Q0 = QS[q]; if (!Q0) return null;
  const onB = right(W.x, W.z), sea = Q0.id === "port" || Q0.id === "mem";
  if (Q0.id === "port") return { x: pierA.x, z: pierA.z, n: PORT };
  if (Q0.id === "real") return { x: pierA.x, z: pierA.z, n: PORT };
  if (Q0.id === "eyes") { const h = window.__Z2 && window.__walkSpawn.hall; return h ? { x: h.x, z: h.z, n: "森羅博物館" } : { x: -.5, z: -13, n: "館の広場" }; }
  let b = null, bd = 1e9; marks.forEach(m => { if (m.q !== q || qs.f[m.q + "_" + m.i]) return; const d = Math.hypot(m.x - W.x, m.z - W.z); if (d < bd) { bd = d; b = m } });
  return b && { x: b.x, z: b.z, n: QS[q].n };
}

/* 12-02 r39 UX：次の行き先へ、道そのものを少し明るくして導く（光の点は使わない。道がないときは何も描かない） */
const GUIDE = (() => { const N = 48, pos = new Float32Array(N * 2 * 3), al = new Float32Array(N * 2), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("al", new THREE.BufferAttribute(al, 1)); g.setIndex(idx); g.setDrawRange(0, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { op: { value: 0 } }, vertexShader: "attribute float al;varying float vA;void main(){vA=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float op;varying float vA;void main(){gl_FragColor=vec4(1.,.95,.84,vA*op);}" });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; o.raycast = () => { }; S.add(o); return { o, g, m, pos, al, N, t: 0, want: 0 }; })();
function guideStep(tg) {
  const G = GUIDE; G.m.uniforms.op.value += ((W.on && G.want ? .2 : 0) - G.m.uniforms.op.value) * .06; G.o.visible = G.m.uniforms.op.value > .005;
  const now = performance.now(); if (now - G.t < 400) return; G.t = now; G.want = 0; if (!W.on || !tg || Math.hypot(tg.x - W.x, tg.z - W.z) < 5) return;
  const L = [...(window.__RING || []), ...(window.__ROADS || [])]; let best = null;
  L.forEach((r, ri) => { for (let i = 0; i + 1 < r.length; i++) { const [ax, az] = r[i], [bx, bz] = r[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((W.x - ax) * dx + (W.z - az) * dz) / l2)), px = ax + dx * u, pz = az + dz * u, d = Math.hypot(W.x - px, W.z - pz); if (!best || d < best.d) best = { d, ri, i, px, pz }; } });
  if (!best || best.d > 5) return;
  const r = L[best.ri], dT = (x, z) => Math.hypot(tg.x - x, tg.z - z), fw = dT(...r[Math.min(r.length - 1, best.i + 1)]) < dT(...r[best.i]), pts = [[best.px, best.pz]];
  let k = fw ? best.i + 1 : best.i, len = 0; while (k >= 0 && k < r.length && len < 22) { const p = pts[pts.length - 1], q = r[k], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > .6) { const n = Math.ceil(d / .6); for (let j = 1; j <= n; j++) pts.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); } else pts.push(q); len += d; k += fw ? 1 : -1; }
  const n = Math.min(G.N, pts.length); if (n < 3) return; let acc = 0;
  for (let i = 0; i < n; i++) { const [x, z] = pts[i], [x2, z2] = pts[Math.min(n - 1, i + 1)], [x0, z0] = pts[Math.max(0, i - 1)], dx = x2 - x0, dz = z2 - z0, dl = Math.hypot(dx, dz) || 1, w = .5 + Math.sin(i * 1.7) * .04, nx = -dz / dl * w, nz = dx / dl * w; if (i) acc += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
    const f = Math.min(1, acc / 2.5) * Math.min(1, (len - acc) / 6 + .05); for (let s = 0; s < 2; s++) { const sx = x + (s ? -nx : nx), sz = z + (s ? -nz : nz); G.pos.set([sx, HN(sx, sz) + .05, sz], (i * 2 + s) * 3); G.al[i * 2 + s] = Math.max(0, f); } }
  G.g.attributes.position.needsUpdate = true; G.g.attributes.al.needsUpdate = true; G.g.setDrawRange(0, (n - 1) * 6); G.want = 1;
}
function hudUpdate() { if (W.on && W.atId && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 7) { const F = window.FAC || {}, AT = { hall: [F.museum || "森羅博物館", "額の中の生き物は、どちらを向いている？"], yose: [F.yose || "寄席 胡蝶亭", "この景色は、どんな噺になる？"], lab: [F.lab || "Qualiaverse 研究所", "記録の棚には、だれの受けとり方が並んでいる？"] }[W.atId]; if (AT) { hud.innerHTML = `<b>${AT[0]}</b>${AT[1]}`; return; } } /* r74 P1：館に降りた直後は、その館の名と問いを見出しに */
  const q = qs.s;
  if (q >= QS.length) { hud.innerHTML = "<b>旅の記録</b>記録に色が戻りました"; return; }
  if (QS[q].id === "real") { hud.innerHTML = `<b>${CHN[q]}</b>実際の町で確かめる <i>・</i>`; return; }
  const n = marks.filter(x => x.q === q && qs.f[x.q + "_" + x.i]).length;
  /* いる場所に合わせる（r21）：冒険の場所と違う所にいるときは、いまの場所の名と、冒険の場所へ向かう印 */
  if (W.on && right(W.x, W.z) && QS[q].id !== "mem") { { const F = window.FAC || {}; hud.innerHTML = `<b>${F.lab || I2.n}</b>1 階 ${F.f1}・2 階 ${F.f2}・屋上 ${F.roof}`; } return; }   /* r30 P1：記録の地区にいるのに胡蝶島の章を出さない */
  const zn = W.on && !right(W.x, W.z) ? walkZone() : null, ZN = { forest: "森", town: "町", beach: "浜", hall: "三つの館", port: PORT }; if (zn && zn.n) ZN.hall = zn.n;   /* r32 P2：森・町にいるとき、別の場所の章を見出しにしない */
  if (false && zn && QS[q].at !== zn.id && ZN[QS[q].at]) { hud.innerHTML = `<b>${ZN[zn.id]}</b>次：${QS[q].title}<i id="wArr">↑</i>`; return; }   /* 12-02 r39 UX：「序の場所：浜」でなく、次にすること */
  const all = marks.filter(x => x.q === q).length; { /* 12-02 案内を場所ごとの問いに：いる場所の景色へ目を向ける一行を先に、次の行き先は小さく */
    const LK0 = window.__LKC || [-64, -26], dL = Math.hypot(W.x - LK0[0], W.z - LK0[1]), hN = HN(W.x, W.z),
      zq = zn && { forest: "葉のすき間の光は、どこに落ちている？", town: "水路の音は、どちらから聞こえる？", beach: "波は、何秒ごとに寄せてくる？", hall: "館の壁の向こうに、何の気配がある？", port: "潮のにおいは、風上と風下でちがう？" }[zn.id],
      Z2 = window.__Z2, pp = Z2 ? Z2.P.port : [12.5, -.5], pc = Z2 ? Z2.P.shrine : [-62, -2], dP = Math.hypot(W.x - pp[0], W.z - pp[1]), dC = Math.hypot(W.x - pc[0], W.z - pc[1]), dV = (!Z2 && W.x < -85 && W.z > -20 && W.z < 10),
      [pn, pq] = zq ? [ZN[zn.id], zq] : dP < 14 ? ["港", "潮のにおいは、風上と風下でちがう？"] : dC < 22 ? ["岩山", "岩肌の割れ目は、どの向きに走っている？"] : dL < 30 ? ["湖", "水面の揺れは、風の向きを映している？"] : dV ? ["谷", "谷川の音は、上流と下流でちがう？"] : hN > 10 ? ["山", "尾根の向こうの空は、どんな色？"] : ["野", "足もとの草は、どちらへなびいている？"], tq = pq;
    if (QS[q].at !== (zn && zn.id)) { hud.innerHTML = `<b>${pn}</b>${tq}<br><small style="opacity:.8">次：${QS[q].title}</small><i id="wArr">↑</i>`; return; } }
  hud.innerHTML = (zn && ZN[zn.id] ? (QS[q].at === zn.id ? `<b>${ZN[zn.id]}</b>ここで：` : `<b>${ZN[zn.id]}</b>次：`) : `<b>次</b>`)/* 12-02 r59 着いた場所では「ここで」 */ + `${QS[q].title}${all > 1 ? ` ${n} / ${all}` : ""}<i id="wArr">↑</i>`;
}
const ARR = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];

/* 名前の札 */
const TG = SP.filter(s => s.id !== "port" && (s.u || s.id === "beach")).map(s => { const e = document.createElement("span"); e.textContent = s.n; if (right(s.x, s.z)) e.className = "d"; tags.appendChild(e); return { s, e } });
window.__TG = TG; const pierTag = [pierA].map(p => { const e = document.createElement("span"); e.innerHTML = PORT + "<small>桟橋の先から、ほかの環世界へ</small>"; tags.appendChild(e); return { p, e } });
const pv = new THREE.Vector3();
function tagStep() {
  if (!tags.isConnected) return; const cr = card.classList.contains("on") ? card.getBoundingClientRect() : null;
  const put = (e, x, y, z, max) => { pv.set(x, y, z); const d = Math.hypot(x - W.x, z - W.z); pv.project(cam); if (pv.z > 1 || d > max || Math.abs(pv.x) > 1.1 || Math.abs(pv.y) > 1.1) { e.style.display = "none"; return } e.style.display = ""; const sx0 = (pv.x + 1) / 2 * innerWidth, sy0 = (1 - pv.y) / 2 * innerHeight; if (sy0 < (innerWidth < 768 ? 160 : 110) || sy0 > innerHeight - (innerWidth < 768 ? 140 : 112) || W.room) { e.style.display = "none"; return }   /* 12-09 札を下の道具の帯に重ねない・記録室では出さない */ const hw = (e.offsetWidth || 0) / 2 + 8; const sxC = Math.min(innerWidth - hw, Math.max(hw, sx0)); e.style.transform = `translate(${sxC.toFixed(1)}px,${sy0.toFixed(1)}px) translate(-50%,-100%)`; e.style.opacity = Math.max(.25, 1 - d / max).toFixed(2); if (cr) { const sy = (1 - pv.y) / 2 * innerHeight; if (sy > cr.top - 40) e.style.display = "none"; } };
  /* 12-01 r28：遠い場所の札が手前の建物（井戸の屋根など）の上に出た＝地面と建物にさえぎられる札は出さない（0.3 秒ごとに調べる） */
  if (performance.now() - (W._occT || 0) > 100) { W._occT = performance.now(); const ey = W.y + 1.5, L = [1]; W._occI = ((W._occI || 0) + 1) % TG.length; [TG[W._occI]].forEach(t => { if (t.hid !== undefined && Math.hypot(W.x - t.ox, W.z - t.oz) < .4 && performance.now() - t.ot < 8000) return; if (Math.hypot(t.s.x - W.x, t.s.z - W.z) > 72) { t.hid = undefined; return; } t.ox = W.x; t.oz = W.z; t.ot = performance.now();   /* 1 回に札 1 枚だけ調べる（重さを抑える） */ const s = t.s, ty = HN(s.x, s.z) + Math.min(s.h, 7) + 2, dx = s.x - W.x, dz = s.z - W.z, D = Math.hypot(dx, dz); let hid = false; if (D > 6) { for (let k = 1; k < 12 && !hid; k++) { const f = k / 12; if (HN(W.x + dx * f, W.z + dz * f) > ey + (ty - ey) * f + .3) hid = true } if (!hid && L.length) { _o.set(W.x, ey, W.z); const dir = new THREE.Vector3(dx, ty - ey, dz); const len = dir.length(); dir.normalize(); _rc.set(_o, dir); _rc.camera = cam; _rc.far = len - 4; try { hid = !!rayHit(_rc, tagSolids().filter(wvis), 2); } catch (er) { hid = false } _rc.far = Infinity; } } t.hid = hid; }); }
  TG.forEach(({ s, e, hid }) => { if (!tags.contains(e)) tags.appendChild(e); if (hid) { e.style.display = "none"; return } put(e, s.x, HN(s.x, s.z) + Math.min(s.h, 7) + 2, s.z, 70) });
  pierTag.forEach(({ p, e }) => { if (!tags.contains(e)) tags.appendChild(e); put(e, p.x, SEA + 2.6, p.z, 15) });
}

W.step = function (dt, t) {
  /* 海峡のクジラとイルカ（sea_life.js）：島が見えたあとで組む。遠く（25 m 以上）の深い所だけ */
  if (!window.__fusL && window.__case && window.__walkSpawn && (W._fusT = (W._fusT || 0) + dt) > 1.2) { window.__fusL = 1; import("./fusen.js?v=10").then(m => m.fusen(Q, W, window.__walkSpawn, window.__case)).catch(e => console.warn("fusen", e)); setTimeout(() => import("./record_room.js?v=1").then(m => m.room(Q, W, window.__case)).catch(e => console.warn("room", e)), 1500); setTimeout(() => import("./atelier.js?v=7110c7cb6b").then(m => m.atelier(Q, W)).catch(e => console.warn("atelier", e)), 600);   /* 12-14 工房（6 つの道具を手にとる） */   /* 12-09 記録室 */ }   /* 12-09 付箋の 3D */
  if (!window.__seaL && (W._seaT = (W._seaT || 0) + dt) > .5) { window.__seaL = 1; const mz = (pierA.z + pierB.z) / 2; import("./sea_life.js?v=1").then(m => { window.__sea = m.seaLife(Q, () => { const z = mz + (Math.random() < .5 ? -1 : 1) * (25 + Math.random() * 35), x = Q.sepX(z) + (Math.random() - .5) * 8; return HN(x, z) < SEA - 6 && Math.hypot(x - W.x, z - W.z) > 45 ? { x, z } : null; }); }); }
  if (window.__sea) window.__sea.step(window.__vt ?? performance.now() / 1000, Math.min(dt, .1));
  /* 共通の HUD（gui_design.md §8）：歩いている間だけ。最初の描画のあとで読む */
  if (W.on && !window.__qhudL) { window.__qhudL = 1; import("./qhud.js?v=4").then(m => { m.default.init(); let off = true; try { off = localStorage.getItem("qhudOn2") !== "1" } catch (e) {} /* r30：座標と方位は「計器」をオンにしたときだけ */ m.default.show(!off); const bg = document.getElementById("bag"); if (bg) { const k = document.createElement("button"); k.type = "button"; k.className = "qg-u"; k.style.cssText = "display:block;margin:14px 0 0;background:none;border:0;border-bottom:1px solid currentColor;color:inherit;font:inherit;cursor:pointer"; const lb = () => k.textContent = off ? "計器（座標・方位）：オフ" : "計器（座標・方位）：オン"; lb(); k.onclick = () => { off = !off; m.default.show(!off); lb(); try { localStorage.setItem("qhudOn2", off ? "0" : "1") } catch (e) {} }; bg.appendChild(k); } }); }
  if (window.QHUD) { window.QHUD.dim(!W.on || W.crossing || document.body.classList.contains("map")); if (W.on) { const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw); window.QHUD.set({ heading: Math.atan2(fx, -fz) * 180 / Math.PI, x: W.x, z: W.z, eye: EYE }); } }
  { /* 2026-11-30 森の中は sight のように霞が近い（奥の木が重なって淡く消える）。森から出るとなめらかに戻る */
    const inF = Math.max(0, Math.min(1, (16 - Math.hypot((W.x + 48) / 1.2, W.z + 3)) / 7)), k = Math.min(1, dt * 1.5), wOp = Math.max(0, Math.min(1, (-36 - W.x) / 14)) * (1 - inF);   /* 12-02 森を小さくした：森の霞は森の中だけ。西の山・湖・谷は遠くまで見通す */
    W.fz = (W.fz || 0) + (inF - (W.fz || 0)) * k;
    /* 12-01 本人：近くははっきり、遠くは霧で空気の色に溶かす（足もとから約 25 m は澄ませ、その先で少しずつ霞む）。場所ごとの濃さ：船の上は海の広がりを少し遠くまで、記録の地区は少し近く */
    /* 12-01 本人「霧は一様にしない」：水ぎわ・海峡は濃く低く溜まる／高台は薄く／森は木の間にうっすら（下の W.fz）／記録の地区は淡い霞（色は mirror.js）。天気・湿度・朝夕の倍率も mirror.js から */
    W.isB = right(W.x, W.z); const gh = (W.crossing ? 0 : HN(W.x, W.z)) - SEA, lowW = Math.max(0, Math.min(1, (3.2 - gh) / 2.6)), hi = Math.max(0, Math.min(1, (gh - 6) / 6)), mk = window.__mirror ? window.__mirror.fogK : 1;
    const tn = (W.crossing ? 16 : W.isB ? 22 : 25) * (1 + 1.2 * wOp) * (1 - .45 * lowW) * (1 + .25 * hi) * Math.min(1, .4 + .6 * mk), tf = (W.crossing ? (MOB ? 82 : 96) : W.isB ? (MOB ? 85 : 100) : (MOB ? 180 : 220)) * (1 - .3 * lowW) * (1 + .25 * hi) * mk * (1 + 1.1 * wOp);
    W.fogN = (W.fogN ?? tn) + (tn - (W.fogN ?? tn)) * k; W.fogF = (W.fogF ?? tf) + (tf - (W.fogF ?? tf)) * k;
    S.fog.near = W.fogN - (W.fogN - 3) * W.fz; S.fog.far = W.fogF - (W.fogF - (MOB ? 110 : 130)) * W.fz;/* 12-02 島を広げた：森の中でも遠くの山が霧の白い影にならない距離まで */
    const cf = MOB ? 600 : 800; /* 12-15 霧を消したので、見える遠さは固定（島と海の端まで） */ if (Math.abs(cam.far - cf) > 4) { cam.far = cf; cam.updateProjectionMatrix(); } }   /* 霧の先は描かない（軽く） */
  if (W.crossing) crossStep(dt);
  else {
    if (W._px !== W.x || W._pz !== W.z) { const jump = W._px === undefined || Math.hypot(W.x - W._px, W.z - W._pz) > SPEED * dt * 2 + .05; unstick(jump); if (jump && !W.keepYaw && !(performance.now() < (W.lockYaw || 0)) && Math.hypot(W.x - (W._px ?? 1e9), W.z - (W._pz ?? 1e9)) > 3) { W.yaw = bestYaw(W.x, W.z); W.pitch = -.05; } W.keepYaw = false; }   /* 歩く速さで届かない動き＝瞬間移動・戻り */
    let mx = 0, mz = 0; const k = W.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), sd = (k.d ? 1 : 0) - (k.a ? 1 : 0);
    if (k.arrowleft) W.yaw += dt * 1.6; if (k.arrowright) W.yaw -= dt * 1.6;
    const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw);
    if (f || sd) { W.dest = null; ring.visible = false; mx = fx * f + Math.cos(W.yaw) * sd; mz = fz * f - Math.sin(W.yaw) * sd; const l = Math.hypot(mx, mz); mx /= l; mz /= l; }
    else if (W.dest) { { const st = W._st || (W._st = { x: W.x, z: W.z, t: 0, n: 0 }); st.t += dt; if (Math.hypot(W.x - st.x, W.z - st.z) > .35) { st.x = W.x; st.z = W.z; st.t = 0; st.n = 0; } else if (st.t > 1.4) { st.t = 0; st.n++; const ox = W.dest.x, oz = W.dest.z, ang = Math.atan2(oz - W.z, ox - W.x) + (st.n % 2 ? 1.7 : -1.7) * (1 + .25 * Math.min(3, st.n)), r = 2.2 + .6 * Math.min(4, st.n); (W.path || (W.path = [])).unshift({ x: ox, z: oz }); W.dest = { x: W.x + Math.cos(ang) * r, z: W.z + Math.sin(ang) * r }; if (st.n > 6) { W.dest = null; W.path = []; st.n = 0; } } }   /* r37：壁や幹に押しつけられて止まったら、横へ一歩よけてから元の行き先へ */
      if (W.dest) { const dx = W.dest.x - W.x, dz = W.dest.z - W.z, d = Math.hypot(dx, dz); if (d < .25) { if (W.path && W.path.length) W.dest = W.path.shift(); else { W.dest = null; ring.visible = false; const sp = Object.values(window.__walkSpawn || {}).find(o => Math.hypot(o.x - W.x, o.z - W.z) < 3); if (sp) W.turnTo = sp.yaw; else { const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw); for (let t = 1; t <= 3.5; t += .5) if (occupied(W.x + fx * t, W.z + fz * t) || hitCol(W.x + fx * t, W.z + fz * t, .1)) { W.turnTo = bestYaw(W.x, W.z); break; } } } }   /* 着いた所が入口（館・森・町）なら、その入口の向き。12-01 周 9：着いた所で壁の目の前を向いていたら、ひらけた向きへ */ else { mx = dx / d; mz = dz / d; W.yaw += dA(Math.atan2(-mx, -mz), W.yaw) * Math.min(1, dt * 3.5); } } }
    if ((mx || mz) && W.dest) [mx, mz] = steer(W.x, W.z, mx, mz, BODY);
    /* r32 P1：記録の地区で歩いている途中、館・棚の 4 m 手前で止まり、ひらけた向きへ（カメラが棚にめり込まない） */
    if ((mx || mz) && W.dest && right(W.x, W.z)) { const L = camSolids(); if (L.length) { let near = 9; for (const da of [-.45, 0, .45]) { const c = Math.cos(da), sn = Math.sin(da); _cr.set(_o2.set(W.x, (W.y || 0) + 1.1, W.z), _fw.set(mx * c - mz * sn, 0, mx * sn + mz * c)); _cr.far = 4; const h = rayHit(_cr, L); if (h) near = Math.min(near, h.distance); } if (near < 4) { let alt = null; for (const da of [.7, -.7, 1.2, -1.2, 1.6, -1.6]) { const c = Math.cos(da), sn = Math.sin(da), ax = mx * c - mz * sn, az = mx * sn + mz * c; _cr.set(_o2.set(W.x, (W.y || 0) + 1.1, W.z), _fw.set(ax, 0, az)); _cr.far = 4; if (!rayHit(_cr, L) && walkable(W.x + ax * 1.5, W.z + az * 1.5) && !hitCol(W.x + ax * 1.2, W.z + az * 1.2, BODY)) { alt = steer(W.x, W.z, ax, az, BODY); break; } }
          if (alt) { [mx, mz] = alt; W.yaw += dA(Math.atan2(-mx, -mz), W.yaw) * Math.min(1, dt * 3); }   /* 12-01 周 2：館の向こうの見どころへ届かなかった＝止まらず、ひらけた向きへ回りこむ */
          else { W.dest = null; ring.visible = false; mx = mz = 0; W.turnTo = bestYaw(W.x, W.z); } } } }
    if (mx || mz) { const x0 = W.x, z0 = W.z, stepDt=dt*bankFactor(W.x,W.z,mx,mz); let nx = W.x + mx * SPEED * stepDt, nz = W.z + mz * SPEED * stepDt; ({ x: nx, z: nz } = pushOut(nx, nz, BODY));
      const ok = (x, z) => walkable(x, z) && (onPier(x, z) || HN(x, z) > SEA + .7) && (onPier(x, z) || !occupied(x, z)) && slopeOK(x, z);   /* 12-08 本人「森でかくかく」：一歩ごとの細かい凹凸で止めない。0.8 m 先までの勾配で見る（上り下りとも 45° まで） */   /* 12-01 r28：桟橋の上は板の高さで比べる（海の底の高さで比べて x14.4 で止まっていた） */
      if (ok(nx, nz)) { W.x = nx; W.z = nz } else if (slide(mx, mz, stepDt)) { } else if (W.dest && replan(nx, nz)) { } else { if (W.dest && !onPier(nx, nz) && HN(nx, nz) <= SEA + .7) W.turnTo = landYaw(W.x, W.z); else if (W.dest && W.x > sepX(W.z)) W.turnTo = bestYaw(W.x, W.z); W.dest = null; ring.visible = false }   /* r31 P1：水ぎわで止まったら陸の方へ向き直る（海だけの画面にしない） */
      /* 行き先へ進めないまま時間がたったら、そこで静かに止まる（ぶるぶる震えない） */
      if (W.dest) { const gain = Math.hypot(W.dest.x - x0, W.dest.z - z0) - Math.hypot(W.dest.x - W.x, W.dest.z - W.z); W.stuck = gain < SPEED * stepDt * .25 ? (W.stuck || 0) + dt : Math.max(0, (W.stuck || 0) - dt); if (W.stuck > .5 && replan(W.x + mx * .8, W.z + mz * .8)) W.stuck = 0; else if (W.stuck > .5) { if (HN(W.x + mx * 2, W.z + mz * 2) <= SEA + .7) W.turnTo = landYaw(W.x, W.z); else if (W.x > sepX(W.z)) W.turnTo = bestYaw(W.x, W.z);   /* r31：記録の地区の館・棚の前で止まったら、ひらけた向きへ（碧が写るように） */ W.dest = null; ring.visible = false; W.stuck = 0; } } }
    else W.stuck = 0;
    if (W.turnTo != null) { if (W.dest || f || sd) W.turnTo = null; else { const dd = dA(W.turnTo, W.yaw); W.yaw += dd * Math.min(1, dt * 1.6); if (Math.abs(dd) < .02) W.turnTo = null; } }
    { const gy0 = groundY(W.x, W.z); W.y = Math.abs(gy0 - W.y) > 1.2 ? gy0 : W.y + (gy0 - W.y) * Math.min(1, dt * 8); }
    // フェリーに乗る
    const p = pierA, dp = Math.hypot(W.x - p.x, W.z - p.z);
    if (dp > 3) W.ferryArm = true; if (dp < 1.4 && W.ferryArm !== false) { W.ferryArm = false; W.dest = null; W.turnTo = Math.atan2(-(9 - W.x), -(5 - W.z)); W.pitch = .14; portAsk();   /* r38：灯台の上まで入るよう少し見上げる */   /* r37 P2：港の問いでは、灯台と桟橋の付け根（港）の方を向く */ }   /* 船室でなく沖を向いて選ぶ */
    // 場所に着く
    let inS = null; SP.forEach(s => { if (!s.u && s.id !== "beach") return; if (Math.hypot(W.x - s.x, W.z - s.z) < Math.max(2.2, s.r * .45)) inS = s });
    if (!inS) { W.armed = true; if (W.near && !W.gate) hush(); W.near = null }
    else if (W.armed && W.near !== inS) { W.near = inS; arrive(inS) }
    // 実際の町への門（記録の地区の側で __utsutsu.gates が出ていれば）
    const GT = (window.__utsutsu && Array.isArray(window.__utsutsu.gates)) ? window.__utsutsu.gates : null;
    if (inS && W.gate) { W.gate = null; hush(); }
    if (GT && !inS) { let g = null; GT.forEach(q => { if (q && q.url && Math.hypot(W.x - q.x, W.z - q.z) < 2.5) g = q });
      if (!g) { if (W.gate) { W.gate = null; W.gArm = true; hush(); } else W.gArm = true }
      else if (W.gArm !== false && W.gate !== g) { W.gate = g; gateArrive(g) } }
    // 見つける
    marks.forEach(m => { if (m.q === qs.s && !qs.f[m.q + "_" + m.i] && Math.hypot(W.x - m.x, W.z - m.z) < 1.8) found(m) });
  }
  const moving = !!(W.dest || W.crossing), bob = moving && !RM ? Math.abs(Math.sin(t * 7)) * .06 : 0;
  me.position.set(W.x, W.y + bob, W.z); me.rotation.y = W.yaw;
  const zn = 1;   /* 2026-11-30 本人：歩くときはどこでも目の高さ。引いた目線は上からの地図だけ */
  W.zn = (W.zn ?? zn) + (zn - (W.zn ?? zn)) * Math.min(1, dt * 1.6);   /* 森と町は目の高さ、広い所と移るときは少し引く */
  /* 12-02 P1：立ち止まって 0.7 秒たっても目の前を壁・屋根がふさいでいたら、いちばん開けた向きへ向き直る（光線で確かめる faceOpen を使う・止まるたびに一度） */
  if (W.fpk) { const P = W.fpk; if (Object.values(W.keys).some(Boolean) || W.crossing) W.fpk = null; else if (!W.dest) { if (Math.hypot(P.sx - W.x, P.sz - W.z) > 1.3) W.fpk = null; else { P.on = 1; P.t += dt; W.turnTo = null; if (P.t < 2.2) { const hd = Math.hypot(P.x - cam.position.x, P.z - cam.position.z) || .5; W.yaw += dA(Math.atan2(-(P.x - W.x), -(P.z - W.z)), W.yaw) * Math.min(1, dt * 5); W.pitch += (Math.max(-.7, Math.min(.2, (P.y - .08 - cam.position.y) / hd - (W.sl || 0) * .55)) - W.pitch) * Math.min(1, dt * 5); } } } }
  W.cr = (W.cr || 0) + ((W.fpk && W.fpk.on ? 1 : 0) - (W.cr || 0)) * Math.min(1, dt * 4); if (W.cr < .002) W.cr = 0;   /* しゃがむ（目の高さ 約 0.6 m） */
  if (W.cr > 0 || W._crN) { const nr = .65 - .47 * W.cr; if (Math.abs(cam.near - nr) > .004) { cam.near = nr; cam.updateProjectionMatrix(); } W._crN = W.cr > 0; }   /* しゃがむと足もとの地面が手前で切れて空が見えた＝近い所まで描く */
  if (W.dest || W.crossing) W._open = 0; else if (!W._open) { W._open = 1; setTimeout(() => { if (!W.dest && W.turnTo == null && !W.crossing && !W.fpk && !Object.values(FIXED).some(o => Math.hypot(o.x - W.x, o.z - W.z) < .5)) faceOpen(); }, 300); }
  W.eu = (W.eu || 0) + ((W.eyeUp || 0) - (W.eu || 0)) * Math.min(1, dt * 9);   /* なりきりぼうし（子ども）：目の高さ 約 1 m */ const back = -.15, up = (1.55 - .55 * W.eu) * (1 - W.cr) + .6 * W.cr, fx2 = -Math.sin(W.yaw), fz2 = -Math.cos(W.yaw); me.visible = false;
  if (!W.crossing) { const q = W.room ? { x: W.x, z: W.z } : pushOut(W.x, W.z, BODY); if (walkable(q.x, q.z)) { W.x = q.x; W.z = q.z; } else if (W._px !== undefined && walkable(W._px, W._pz)) { W.x = W._px; W.z = W._pz; W.dest = null; } }   /* r31 P1：押し出しで海へ出さない */
  let cx = W.x - fx2 * (W.crossing ? -2.9 : back), cz = W.z - fz2 * (W.crossing ? -2.9 : back), cy = W.y + up; cy = Math.max(cy, (HN(cx, cz) || 0) + 1.2 - .65 * W.cr, SEA + 1.2 - .65 * W.cr);
  /* 目が地形や形の中に入らない：目のまわり 0.7 m の地面より 0.6 m 上に保ち、目の所がふさがっていれば頭の真上へ寄せる */
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cy = Math.max(cy, HN(cx + Math.cos(a) * .7, cz + Math.sin(a) * .7) + .6 - .25 * W.cr); }
  if (!W.crossing && occupied(cx, cz)) { cx = W.x; cz = W.z; }
  /* r30 P1：目の前 1.8 m に館・塔などの形があれば、カメラを後ろへ寄せる（壁や鉄骨にめり込まない） */
  { let want = 0; if (!W.crossing) { const L = camSolids(); if (L.length) { for (const da of [-.6, -.3, 0, .3, .6]) { const c = Math.cos(da), sn = Math.sin(da); for (const yy of [cy, cy - 1.2]) { _cr.set(_o2.set(W.x, yy, W.z), _fw.set(fx2 * c - fz2 * sn, 0, fx2 * sn + fz2 * c)); _cr.far = 3.5; const h = rayHit(_cr, L); if (h) want = Math.max(want, (3.5 - h.distance) * (da ? .8 : 1)); } } } }
    W.cb = (W.cb || 0) + (want - (W.cb || 0)) * Math.min(1, dt * 4); if (W.cb > .02) { { const L = camSolids(); if (L.length) { _cr.set(_o2.set(cx, cy, cz), _fw.set(-fx2, 0, -fz2)); _cr.far = W.cb + .4; const h = rayHit(_cr, L); if (h) W.cb = Math.max(0, h.distance - .4); else { _cr.set(_o2.set(cx - fx2 * (W.cb + .4), cy, cz - fz2 * (W.cb + .4)), _fw.set(fx2, 0, fz2)); _cr.far = W.cb + .4; const h2 = rayHit(_cr, L); if (h2) W.cb = Math.max(0, W.cb + .4 - h2.distance - .4); } } }   /* 12-02 P1：後ろへ寄せるとき、後ろの壁を越えない（光線で確かめる） */ const bx = cx - fx2 * W.cb, bz = cz - fz2 * W.cb; if (!hitCol(bx, bz, .1)) { cx = bx; cz = bz; } } }
  /* 坂：見る高さを坂の向きへ少しだけ寄せる（目の高さを保つ。下を向きすぎて碧の頭が切れない） */
  const slope = Math.max(-.8, Math.min(.8, ((HN(W.x + fx2 * 5, W.z + fz2 * 5) || W.y) - W.y) / 5)); W.sl = (W.sl ?? slope) + (slope - (W.sl ?? slope)) * Math.min(1, dt * 1.2);
  const lookY = (W.y + up + W.pitch * 12) + W.sl * 12 * .55 + (cy - (W.y + up));
  cam.position.set(cx, cy, cz); cam.lookAt(W.x + fx2 * 12, lookY + (W.fo || 0) * (1 - W.cr) /* 花をのぞくあいだは、碧を画面に入れるための見上げを止める */, W.z + fz2 * 12);
  if (W.crossing) { /* 船の上：船尾寄りの右舷から、舳先と手すり越しに向こうの島を見る（少し斜め） */
    ferry.updateMatrixWorld(); const ph = innerWidth / innerHeight < .8; pv.set(ph ? .55 : .7, ph ? 2.25 : 1.72, ph ? -.6 : -.3).applyMatrix4(ferry.matrixWorld); cam.position.copy(pv);   /* 12-01 周 2：スマホは甲板と土手が下半分をふさいだ＝目を上げ、遠くを見る */
    pv.set(-.9, ph ? 1.6 : .35, 16).applyMatrix4(ferry.matrixWorld); cam.lookAt(pv); }
  /* 荷が届いた瞬間：記録館の中を数秒のぞく（写しに色が戻るのを見せる） */
  if (W.peek) { const hv = window.__utsutsu && window.__utsutsu.hallView; if (hv) { cam.position.set(...hv.p); cam.lookAt(...hv.t); } W.peek.t -= dt; if (W.peek.t <= 0) { W.peek = null; if (toolNow !== "record") recSet(false); } }
  /* 碧が横にいるときは頭から足まで画面に入れる（頭が上に切れたら見る高さを少し上げ、余裕があれば戻す） */
  { const ap = AV ? AV.pos : aoi.position, vis = AV ? AVroot.visible : aoi.visible; let want = 0;
    if (vis && !W.crossing && Math.hypot(ap.x - W.x, ap.z - W.z) < 8) { cam.updateMatrixWorld(); pv.set(ap.x, ap.y + 1.75, ap.z).project(cam); const hy = pv.y; pv.set(ap.x, ap.y, ap.z).project(cam); const fy = pv.y;
      if (pv.z < 1 && Math.abs(pv.x) < 1.5) { const ph = innerWidth < 768, top = ph ? .55 : .78, low = ph ? .25 : .45; if (hy > top) want = (hy - top) * 3; else if (!ph && fy < -.85) want = Math.max(-.6, (fy + .85) * 3); else if (hy < low) want = (hy - low) * 3; } }
    W.fo = Math.max(0, Math.min(9, (W.fo || 0) + want * Math.min(1, dt * 5))); } stepAoi(dt, t, fx2, fz2);
  if (ring.visible) { ringT += dt; ring.material.opacity = .5 + Math.sin(ringT * 4) * .3 }
  if (!RM) { marks.forEach(m => { if (m.g.userData.spin) m.g.userData.spin.rotation.y = t * .8; m.gl.material.opacity = .55 + Math.sin(t * 2 + m.i) * .25 }) }
  veil.style.opacity = W.crossing ? veil.style.opacity : "0";
  const tg = target(), ar = $("wArr"); if (ar && tg) { const a = Math.atan2(-(tg.x - W.x), -(tg.z - W.z)), rel = dA(a, W.yaw); ar.textContent = ARR[(Math.round(-rel / (Math.PI / 4)) % 8 + 8) % 8]; ar.title = tg.n; }
  guideStep(tg);
  recStep(dt); W._px = W.x; W._pz = W.z;
  tagStep();
};
/* 地図の画では点群も走査の輪も出さない（2026-11-30 本人：点群は「Qualia/scan」を選んだときだけ） */

/* 道具から戻ったら、同じ所から歩き続ける */
try { const b = JSON.parse(sessionStorage.getItem("qw-walk") || "null"); if (b && Date.now() - b.t < 3600e3) enter({ x: b.x, z: b.z, yaw: b.yaw, back: 1 }); } catch (e) { }
if (/[?&]walk=1/.test(location.search) && !W.on) enter();
/* 12-06 本人：島のどこを押しても、その場所へ降りて体験を始める（建物の中なら、すぐ外の空いた所へ） */
window.__walkAt = (x, z) => { { const S_ = Object.values(window.__walkSpawn || {}).find(q => Math.hypot(q.x - x, q.z - z) < 3); if (S_) { /* 12-10 博物館の前から歩くと壁が画面をふさいだ＝場所の降り口の近くなら、その降り口の位置と向きで降りる */ const sp = { x: S_.x, z: S_.z, yaw: S_.yaw, back: 1 }; if (W.on) { W.x = sp.x; W.z = sp.z; W.yaw = sp.yaw; W._px = undefined; W.keepYaw = true; W.dest = null; W.path = null; } else enter(sp); W.armed = true; return; } } let px = x, pz = z; try { if (occupied(px, pz) || hitCol(px, pz, .3)) { let ok = 0; for (let r = 1; r < 9 && !ok; r += 1) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r; if (HN(qx, qz) > SEA + .6 && !occupied(qx, qz) && !hitCol(qx, qz, .3)) { px = qx; pz = qz; ok = 1; break; } } } } catch (e) { } let yaw = Math.atan2(px - 0, pz - 0); try { yaw = openYaw(px, pz, yaw); } catch (e) { } const sp = { x: px, z: pz, yaw, back: 1 }; if (W.on) { W.x = px; W.z = pz; W.yaw = yaw; W._px = undefined; W.keepYaw = true; W.dest = null; W.path = null; } else enter(sp); W.armed = true; setTimeout(() => { try { faceOpen(); } catch (e) { } }, 500); };
{ const m = /[?&]wx=(-?[\d.]+)&wz=(-?[\d.]+)/.exec(location.search); if (m) setTimeout(() => window.__walkAt(+m[1], +m[2]), 0); }
/* 2026-12-07 P1：降りた向きの 6 m 以内に壁があれば、家の形がそろった所で、いちばん開けた向きへ向け直す（スマホで壁・屋根しか写らなかった） */
{ const E0 = window.__walkEnter; window.__walkEnter = id => { E0(id); if (FIXED[id]) { W.keepYaw = true; return; } if (id === "iwaya" || id === "hall") return;   /* 12-10 B1：博物館は前の広場から正面を見る所なので向け直さない */   /* 12-08 岩屋は崖を見上げる場所なので、崖を壁と見て向け直さない */ const t0 = performance.now(); const fix = () => { if (!W.on) return; const Y = window.__yume; if (!(Y && Y.collidersReady) && performance.now() - t0 < 30000) return setTimeout(fix, 300);
  const blk = (x, z) => occupied(x, z) || (typeof hitCol === "function" && hitCol(x, z, .35)) || (HN(x, z) || 0) - W.y > 1.6; const free = a => { let d = .5; for (; d < 14; d += .5) if (blk(W.x - Math.sin(a) * d, W.z - Math.cos(a) * d)) break; return d; };
  const side = (x, z) => { let m = 9; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let d = .5; d < m; d += .5) if (blk(x + Math.cos(a) * d, z + Math.sin(a) * d)) { m = d; break; } } return m; };
  if (free(W.yaw) >= 8 && side(W.x, W.z) >= 2.5) return; const x0 = W.x, z0 = W.z; let B = null;
  for (let r = 0; r <= 7; r += 1) for (let k = 0; k < Math.max(1, r * 6); k++) { const t = k / Math.max(1, r * 6) * Math.PI * 2, x = x0 + Math.cos(t) * r, z = z0 + Math.sin(t) * r; if (blk(x, z) || (typeof walkable === "function" && !walkable(x, z))) continue; W.x = x; W.z = z; const sd = Math.min(3, side(x, z));
    for (let j = 0; j < 32; j++) { const a = W.yaw + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * Math.PI / 16, d = Math.min(12, free(a)), sc = d + sd * 2 - r * .6 - Math.ceil(j / 2) * .12; if (!B || sc > B[3]) B = [x, z, a, sc]; } }
  W.x = x0; W.z = z0; if (B) { W.x = B[0]; W.z = B[1]; W.yaw = B[2]; W.y = HN(W.x, W.z); W.dest = null; W.path = null; W.turnTo = null; W.lockYaw = performance.now() + 3000; } }; setTimeout(fix, 0); }; }
{ const m = /[?&]at=(\w+)/.exec(location.search); if (m && window.__walkSpawn[m[1]]) { if (m[1] === "lake" && !(window.__yume && window.__yume.visible)) { let d = 0; const go = () => { if (d) return; d = 1; window.__walkEnter(m[1]); }; addEventListener("yume-visible", go, { once: true }); setTimeout(go, 15000); /* 12-21 水面は yume-visible の前にできている。それまでは画が前にあり 3D を描かないので、草や石の配りおわり（約 5 秒あと）まで待たない */ } else setTimeout(() => window.__walkEnter(m[1]), 0); } }   /* 12-08 湖：地図から歩くときと同じく、島が組み上がって（水面ができて）から降りる。先に降りると歩きの描画に押されて水面が 15 秒ほど遅れた */ /* 持ち歩く地図（back.js）から来たとき */
/* 2026-12-01 r28 P1：PC で帯・字幕・上の行・札の字が小さく空に溶けた＝PC だけ字を大きく、濃い縁取り（板は使わない） */
{ const st = document.createElement("style"); const K = "-webkit-text-stroke:3.5px rgba(0,8,12,.85);paint-order:stroke fill;text-shadow:0 0 2px #000,0 1px 4px rgba(0,0,0,.95),0 0 14px rgba(0,8,12,.9)";
  st.textContent = `@media (min-width:768px){#wTools button{font-size:17px!important;${K}}#wTools .g{font-size:14.5px!important;${K}}body.walk #wSub{font-size:17px!important;font-weight:700;width:min(640px,calc(100vw - 48px));color:#fff8ea;${K}}#wHud{font-size:14.5px!important;font-weight:700;color:#fff8ea;${K}}#wTags span{font-size:15px!important;font-weight:700;${K}}#wTags span small{font-size:12.5px!important}#wCard{font-size:15.5px;${K}}#wExit{font-size:15px;font-weight:700;${K}}}`;
  st.textContent += `body.walk #wSub,#wCard{${K}}#wTags span small{font-size:12px}body.walk #wSub{color:#fff!important;font-weight:700!important;text-wrap:balance;word-break:auto-phrase}@media (max-width:767px){body.walk #wSub{font-size:13.5px!important}}`;   /* 12-20 採点：碧の一言は白・太め・影つき、不自然な所で折り返さない */   /* r31 P2：字幕と札の小さい字 */ document.head.appendChild(st); }
/* r30 P2：スマホの道具の帯＝横スクロールで 3 つしか見えなかった。2 段に並べて全部見せる（群れの名は畳む） */
{ const st = document.createElement("style"); st.textContent = `@media (max-width:767px){body.walk #wTools{left:6px!important;right:68px!important;flex-wrap:nowrap!important;justify-content:flex-start!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-mask-image:none!important;mask-image:none!important;padding:0!important}body.walk #wCard p,body.walk #wCard small,body.walk #wCard h3{-webkit-text-stroke:3px rgba(0,10,14,.75);paint-order:stroke fill}/* r38：帯は端で切れて続きが見える・磁力覚の線が字に重ならないよう字に縁 */#wTools .r{display:contents!important}#wTools .g{display:none!important}#wTools button{min-height:44px!important;font-size:13.5px!important;padding:0 7px!important;white-space:nowrap}@media (max-width:767px){#wTools button.sn{font-size:12px!important;padding:0!important;letter-spacing:-.01em}}body.walk #wTL,body.walk #wTR{display:none!important}body.walk #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 70px)!important;padding-left:18px!important;padding-right:18px!important}body.walk #wCard p,body.walk #wCard small{text-align:justify;text-justify:inter-character}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 66px)!important}/* r37 P2：帯は一段（横に送る） */}`; document.head.appendChild(st); }

/* r38：スマホの道具の帯は右へ送れると分かる印（押すと送る）。帯が収まっているとき・右端まで送ったときは出さない */
{ const b = document.createElement("button"); b.type = "button"; b.id = "wMore"; b.setAttribute("aria-label", "道具の続きを見る"); b.textContent = "›"; document.body.appendChild(b);
  const st = document.createElement("style"); st.textContent = `#wMore{display:none}@media (max-width:767px){body.walk #wMore.on{display:flex;position:fixed;right:64px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);z-index:33;width:44px;height:44px;align-items:center;justify-content:center;border:0;background:none;color:#ffe2a8;font:700 24px/1 serif;text-shadow:0 0 3px #000,0 1px 4px #000}}`; document.head.appendChild(st);
  const T = () => document.getElementById("wTools"); b.onclick = () => { const t = T(); if (t) t.scrollBy({ left: 140, behavior: "smooth" }); };
  setInterval(() => { const t = T(); b.classList.toggle("on", !!t && t.offsetParent !== null && t.scrollWidth > t.clientWidth + 4 && t.scrollLeft + t.clientWidth < t.scrollWidth - 6); }, 400); }

/* 12-02 r59 P1：案内の字の後ろの大きなぼかしが板に見えた＝ぼかしを小さく。道具の帯の字は葉に重なっても読めるよう縁どる */
{ const st = document.createElement("style"); st.textContent = `body.walk #wHud{text-shadow:0 0 1px #000,0 1px 3px rgba(0,0,0,.9)!important}#wTools button.sn,#wTools button.sn small{-webkit-text-stroke:3px rgba(0,10,14,.8);paint-order:stroke fill;text-shadow:0 0 1px #000,0 1px 3px rgba(0,0,0,.95)}`; document.head.appendChild(st); }

/* 2026-12-07 z2 P1：PC は「道具をえらぶ」の札を道具の帯の上へ。スマホの道具の帯は左右に 12px 以上あける */
{ const st = document.createElement("style"); st.textContent = `@media (min-width:768px){body.walk #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 128px)!important}}@media (max-width:767px){body.walk #wTools{left:14px!important;right:auto!important;width:calc(100vw - 98px)!important}}`; document.head.appendChild(st); }
