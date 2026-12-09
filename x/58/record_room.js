/* 記録室（Qualiaverse 研究所 2 階）の 3D の部屋（2026-12-09 本人「歩いて入れる記録室」）
   島の設定（島の世界設定 §5-6）：棚・床下の古い記録（舟の中の初代の野帳と札の束）・『氷川参道の頁』が実物として置かれた部屋。
   作り：島の上空の高い所（xz は沖）に、閉じた部屋を一つ置く。入るときだけ見せ、W.room（歩ける四角と、ふさぐ四角）で歩きを部屋の中に限る。
   日本の基準（胡蝶島の設計の決まり）：天井高 2.7 m（建築基準法施行令 第 21 条の居室 2.1 m 以上）・扉幅 0.9 m・床板は 90 mm 幅ほど。直線は数 mm ゆらす。
   手がかりの状態は case.js（localStorage qw-case1）を読むだけ。頁の白い六つ目は、島の外（実際の参道）で確かめる。 */
import * as THREE from "three";

export function room(Q, W, CASE) {
  const S = Q.S, cam = Q.cam;
  const RX = 0, RZ = 0, FY = 70;                    /* 部屋の中心（島の上空）と床の高さ */
  const HW = 4.2, HD = 5.2, HH = 2.7;                /* 半幅・半奥行・天井高 */
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const jit = (a) => (rnd() - .5) * a;
  const tx = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };

  /* ---- 材質（canvas の質感。外から借りた画像は使わない） ---- */
  const floorC = cv(512, 512, (g, w, h) => {
    g.fillStyle = "#7a5a3c"; g.fillRect(0, 0, w, h);
    const n = 8, bw = h / n;
    for (let i = 0; i < n; i++) { const y = i * bw, sh = (rnd() - .5) * 26; g.fillStyle = `rgb(${122 + sh},${90 + sh * .8},${60 + sh * .6})`; g.fillRect(0, y, w, bw - 2);
      for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(60,38,20,${.05 + rnd() * .08})`; g.fillRect(rnd() * w, y + rnd() * bw, 20 + rnd() * 90, 1); }
      g.fillStyle = "rgba(30,18,10,.55)"; g.fillRect(0, y + bw - 2, w, 2); const jx = rnd() * w; g.fillRect(jx, y, 2, bw);
    }
  });
  const wallC = cv(256, 256, (g, w, h) => { g.fillStyle = "#d8d0bd"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 190 + rnd() * 40; g.fillStyle = `rgba(${v},${v - 6},${v - 22},${.05 + rnd() * .09})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } });
  const woodC = cv(256, 256, (g, w, h) => { g.fillStyle = "#4a3422"; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${20 + rnd() * 30},${12 + rnd() * 18},6,${.25 + rnd() * .3})`; g.fillRect(0, rnd() * h, w, 1 + rnd() * 2); } });
  const fT = tx(floorC); fT.repeat.set(1, 1);
  const wT = tx(wallC); wT.repeat.set(3, 1.4);
  const dT = tx(woodC); dT.repeat.set(2, 2);
  const M = (o) => new THREE.MeshStandardMaterial(o);
  const floorM = M({ map: fT, roughness: .82 }), wallM = M({ map: wT, roughness: .95, color: 0xe6dcc6 }), woodM = M({ map: dT, roughness: .8, color: 0x8a6a4a }), darkM = M({ map: dT, roughness: .85, color: 0x5a4430 });
  const brassM = M({ color: 0xb08a4a, roughness: .4, metalness: .8 });

  const g = new THREE.Group(); g.position.set(RX, FY, RZ); g.visible = false;
  const add = (m, o = g) => { o.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry = 0, o = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; return add(m, o); };

  /* 床（床下の穴あき） */
  const PIT = { x: -1.9, z: 2.0, w: 1.9, d: 1.35 };
  { const s = new THREE.Shape(), nz = (z) => -z;   /* ShapeGeometry を寝かすと y が -z になるので、z の符号を入れかえて作る */
    s.moveTo(-HW, -HD); s.lineTo(HW, -HD); s.lineTo(HW, HD); s.lineTo(-HW, HD); s.lineTo(-HW, -HD);
    const h = new THREE.Path(), x0 = PIT.x - PIT.w / 2, x1 = PIT.x + PIT.w / 2, z0 = nz(PIT.z - PIT.d / 2), z1 = nz(PIT.z + PIT.d / 2);
    h.moveTo(x0, z0); h.lineTo(x0, z1); h.lineTo(x1, z1); h.lineTo(x1, z0); h.lineTo(x0, z0); s.holes.push(h);
    const gm = new THREE.ShapeGeometry(s); gm.rotateX(-Math.PI / 2); const uv = gm.attributes.uv, p = gm.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.1, p.getZ(i) / 1.1);
    add(new THREE.Mesh(gm, floorM)); }
  /* 穴の中：壁・底・舟・野帳・札の束 */
  { const dp = .72;
    box(PIT.w, dp, .06, woodM, PIT.x, -dp / 2, PIT.z - PIT.d / 2); box(PIT.w, dp, .06, woodM, PIT.x, -dp / 2, PIT.z + PIT.d / 2);
    box(.06, dp, PIT.d, woodM, PIT.x - PIT.w / 2, -dp / 2, PIT.z); box(.06, dp, PIT.d, woodM, PIT.x + PIT.w / 2, -dp / 2, PIT.z);
    box(PIT.w, .05, PIT.d, M({ color: 0x4a3626, roughness: 1 }), PIT.x, -dp, PIT.z);
    /* 舟（細長い殻。板を合わせた古い舟。長さ約 1.6 m・幅約 0.5 m の小舟） */
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M({ map: dT, color: 0xc4a07a, roughness: .8, side: THREE.DoubleSide, emissive: 0x2a1c10, emissiveIntensity: .6 }));
    hull.scale.set(.25, .22, .8); hull.position.set(PIT.x, -.28, PIT.z); hull.rotation.x = Math.PI; add(hull);
    for (let i = 0; i < 4; i++) box(.5, .02, .03, darkM, PIT.x, -.12 - i * .0, PIT.z - .5 + i * .33, jit(.03));
    /* 野帳（閉じた帳面）と札の束 */
    const nb = box(.2, .028, .28, M({ color: 0x3d4a52, roughness: .9 }), PIT.x + .05, -.13, PIT.z - .08, .35); nb.rotation.z = .03;
    box(.205, .03, .01, M({ color: 0xcdbf9a, roughness: .95 }), PIT.x + .05, -.13, PIT.z + .06, .35);
    for (let i = 0; i < 9; i++) box(.045, .003, .09, M({ color: 0xd9ccaa, roughness: 1 }), PIT.x - .28 + jit(.05), -.115 + i * .004, PIT.z + .1 + jit(.04), jit(.8)); }
  /* 外した床板（穴のそばに 2 枚） */
  box(1.4, .035, .18, floorM, PIT.x + 1.45, .02, PIT.z - .2, .1); box(1.3, .035, .18, floorM, PIT.x + 1.55, .02, PIT.z + .1, -.06);

  /* 壁・天井・梁 */
  const wall = (w, h, d, x, y, z) => box(w, h, d, wallM, x, y, z);
  wall(2 * HW + .4, HH, .2, 0, HH / 2, -HD - .1); wall(.2, HH, 2 * HD, -HW - .1, HH / 2, 0); wall(.2, HH, 2 * HD, HW + .1, HH / 2, 0);
  wall(HW - .45, HH, .2, -(HW + .45) / 2, HH / 2, HD + .1); wall(HW - .45, HH, .2, (HW + .45) / 2, HH / 2, HD + .1); wall(.9, HH - 2.1, .2, 0, 2.1 + (HH - 2.1) / 2, HD + .1);
  box(2 * HW + .4, .15, 2 * HD + .4, M({ map: wT, roughness: 1, color: 0xcfc6b0 }), 0, HH + .075, 0);
  for (let i = -3; i <= 3; i++) box(.16, .22, 2 * HD, darkM, i * 1.35, HH - .11, 0);
  for (let i = -1; i <= 1; i++) box(2 * HW, .18, .2, darkM, 0, HH - .09, i * 3.2);
  box(2 * HW, .1, .05, darkM, 0, .05, -HD + .02); box(.05, .1, 2 * HD, darkM, -HW + .02, .05, 0); box(.05, .1, 2 * HD, darkM, HW - .02, .05, 0);   /* 幅木 */
  /* 扉（南）：幅 0.9 m・高さ 2.1 m */
  box(.9, 2.1, .06, M({ map: dT, color: 0x6a4a30, roughness: .8 }), 0, 1.05, HD - .02); box(.04, .04, .1, brassM, .32, 1.0, HD - .08); box(1.0, .06, .24, darkM, 0, 2.13, HD + .0); box(.06, 2.1, .24, darkM, -.5, 1.05, HD); box(.06, 2.1, .24, darkM, .5, 1.05, HD);
  /* 窓（北の壁に二つ。擦りガラスの白い光）：外は何も見えない＝島の上の空の中 */
  const winM = M({ color: 0xf2ead6, emissive: 0xf2ead6, emissiveIntensity: .55, roughness: 1 });
  for (const wx of [-2.0, 2.0]) { box(.9, 1.2, .04, winM, wx, 1.6, -HD + .01); box(.96, .06, .08, darkM, wx, 2.22, -HD + .03); box(.96, .06, .08, darkM, wx, .98, -HD + .03); box(.06, 1.2, .08, darkM, wx - .48, 1.6, -HD + .03); box(.06, 1.2, .08, darkM, wx + .48, 1.6, -HD + .03); box(.04, 1.2, .06, darkM, wx, 1.6, -HD + .03); }

  /* 棚：西・東の壁ぎわ（奥行き 0.32 m・五段）と、背に並ぶ記録（帳面・巻物・札の束）。instanced で一まとめ */
  const rows = [.28, .78, 1.28, 1.78, 2.26];
  const bookGeo = new THREE.BoxGeometry(1, 1, 1), bookM = M({ roughness: .9 });
  const cols = [0x4a3a2c, 0x5c4630, 0x3c4650, 0x6a5a40, 0x2e3a40, 0x7a6a4c, 0x4a4036, 0x8a7a58, 0x3a2e28];
  const books = [];
  for (const side of [-1, 1]) {
    const bx = side * (HW - .2);
    box(.34, .05, 2 * HD - .8, darkM, bx, .06, 0);
    for (const ry of rows) box(.34, .035, 2 * HD - .8, woodM, bx, ry - .02, jit(.002));
    for (const zz of [-HD + .5, -1.7, 1.7, HD - .5]) box(.34, HH - .1, .06, darkM, bx, HH / 2 - .02, zz);
    for (const ry of rows) { let z = -HD + .62; const zEnd = HD - .62;
      while (z < zEnd) { if (rnd() < .06) { z += .18 + rnd() * .3; continue; }
        const w = .025 + rnd() * .05, h = .2 + rnd() * .14, d = .2 + rnd() * .08; books.push([bx + jit(.03), ry + h / 2, z + w / 2, d, h, w, jit(.06), cols[(rnd() * cols.length) | 0]]); z += w + .003; } } }
  { const im = new THREE.InstancedMesh(bookGeo, bookM, books.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    books.forEach((b, i) => { e.set(0, b[6], 0); q.setFromEuler(e); p.set(b[0], b[1], b[2]); s.set(b[3], b[4], b[5]); m4.compose(p, q, s); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHex(b[7])); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; g.add(im); }

  /* 机と『氷川参道の頁』 */
  const DESK = { x: 1.4, z: -2.4, w: 1.9, d: 1.1 };
  box(DESK.w, .06, DESK.d, woodM, DESK.x, .88, DESK.z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.07, .86, .07, darkM, DESK.x + sx * (DESK.w / 2 - .08), .43, DESK.z + sz * (DESK.d / 2 - .08));
  box(DESK.w - .2, .05, .05, darkM, DESK.x, .45, DESK.z - DESK.d / 2 + .1); box(DESK.w - .2, .05, .05, darkM, DESK.x, .45, DESK.z + DESK.d / 2 - .1);
  const pageC = cv(1024, 720, () => { });
  const pageT = new THREE.CanvasTexture(pageC); pageT.colorSpace = THREE.SRGBColorSpace; pageT.anisotropy = 4;
  const PTS = [[.14, .78], [.30, .56], [.47, .66], [.62, .40], [.78, .52], [.88, .22]];   /* 参道の地点（一の鳥居から三の鳥居へ。六つ目だけ白いまま） */
  let lastN = -1;
  function drawPage() {
    const n = CASE.CL.filter(c => CASE.st.f[c.id]).length; if (n === lastN) return; lastN = n;
    const c = pageC.getContext("2d"), w = 1024, h = 720; seed = 31;
    c.fillStyle = "#eadfc4"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${150 + rnd() * 50},${130 + rnd() * 40},${90 + rnd() * 30},${.04 + rnd() * .08})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 5); }
    c.strokeStyle = "rgba(60,44,30,.5)"; c.lineWidth = 3; c.strokeRect(24, 24, w - 48, h - 48);
    c.fillStyle = "#2a1c12"; c.textAlign = "left"; c.font = "600 40px 'Shippori Mincho', 'Hiragino Mincho ProN', serif"; c.fillText("氷川参道の頁", 56, 90);
    c.font = "500 20px 'Shippori Mincho', serif"; c.fillStyle = "rgba(42,28,18,.7)"; c.fillText("人の目だけで書かれた頁", 58, 124);
    /* 参道の線（ゆるい一本の道） */
    c.strokeStyle = "rgba(60,44,30,.55)"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); PTS.forEach((p, i) => { const x = 90 + p[0] * 840, y = 100 + p[1] * 560; i ? c.lineTo(x + (i % 2 ? 6 : -6), y) : c.moveTo(x, y); }); c.stroke();
    PTS.forEach((p, i) => { const x = 90 + p[0] * 840, y = 100 + p[1] * 560, cl = CASE.CL[i], found = cl && CASE.st.f[cl.id], last = i === 5;
      c.beginPath(); c.arc(x, y, last ? 46 : 38, 0, 7); c.fillStyle = last ? "#fbf7ea" : found ? "rgba(255,244,214,.95)" : "#fbf7ea"; c.fill(); c.lineWidth = last ? 4 : 3; c.strokeStyle = last ? "rgba(60,44,30,.45)" : "rgba(60,44,30,.7)"; c.stroke();
      if (found) { c.fillStyle = "#3a2616"; c.textAlign = "center"; c.font = "700 34px 'Shippori Mincho', serif"; c.fillText(cl.n, x, y + 12); c.textAlign = "left"; } });
    c.fillStyle = "rgba(42,28,18,.6)"; c.font = "500 22px 'Shippori Mincho', serif"; c.fillText(`白い所　六つのうち、${n} つに書き込みがある`, 56, h - 50);
    pageT.needsUpdate = true;
  }
  const sheetM = new THREE.MeshStandardMaterial({ map: pageT, roughness: .95, emissive: 0xffeed0, emissiveMap: pageT, emissiveIntensity: .18 });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), sheetM); sheet.rotation.x = -Math.PI / 2 + .04; sheet.rotation.z = .06; sheet.position.set(DESK.x, .915, DESK.z); g.add(sheet);
  /* 机の上の洋灯（小さな灯り） */
  { const l = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, .16, 14), M({ color: 0xe8d7a8, emissive: 0xffc070, emissiveIntensity: 1.2 })); l.position.set(DESK.x + .75, 1.0, DESK.z - .3); g.add(l); box(.14, .03, .14, brassM, DESK.x + .75, .925, DESK.z - .3); }

  /* 灯り（暖色の点光を三つ） */
  const L1 = new THREE.PointLight(0xffd29a, 2.4, 14, 2); L1.position.set(DESK.x + .3, 1.7, DESK.z + .4); g.add(L1);   /* 点の光は二つまで（島の光の数を変えない） */
  const L2 = new THREE.PointLight(0xffe2b8, 1.8, 14, 2); L2.position.set(-1.2, 2.3, 0.5); g.add(L2);

  g.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); }); S.add(g);

  /* ---- 歩ける四角と、ふさぐ四角（絶対座標） ---- */
  const R = { x0: RX - HW + .75, x1: RX + HW - .75, z0: RZ - HD + .8, z1: RZ + HD - .65, y: FY,
    blocks: [[RX + DESK.x - DESK.w / 2 - .3, RX + DESK.x + DESK.w / 2 + .3, RZ + DESK.z - DESK.d / 2 - .3, RZ + DESK.z + DESK.d / 2 + .3], [RX + PIT.x - PIT.w / 2 - .15, RX + PIT.x + PIT.w / 2 + .15, RZ + PIT.z - PIT.d / 2 - .15, RZ + PIT.z + PIT.d / 2 + .15]] };
  const floorRect = { x0: RX - HW - 2, x1: RX + HW + 2, z0: RZ - HD - 2, z1: RZ + HD + 2, y: FY };

  /* ---- 画面（ボタン・札・暗転） ---- */
  const css = document.createElement("style");
  css.textContent = `
#rmFade{position:fixed;inset:0;z-index:70;background:#050a0c;opacity:0;pointer-events:none;transition:opacity .38s ease}#rmFade.on{opacity:1}
#rmName{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 74px);z-index:31;text-align:center;color:#f6f0e2;font:500 16px/1.8 "Shippori Mincho",serif;letter-spacing:.3em;text-shadow:0 0 12px rgba(0,0,0,.8);opacity:0;transition:opacity .8s;pointer-events:none}#rmName.on{opacity:1}#rmName small{display:block;font-size:12.5px;letter-spacing:.2em;opacity:.8}
#rmAct,#rmOut{position:fixed;z-index:34;min-height:44px;padding:0 22px;border:1px solid rgba(240,228,200,.7);border-radius:22px;background:rgba(8,18,22,.35);color:#f7f1e2;font:600 14px "Shippori Mincho",serif;letter-spacing:.14em;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;text-shadow:0 1px 6px rgba(0,0,0,.7);display:none;opacity:0;transition:opacity .35s}
#rmAct{left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);transform:translateX(-50%)}body:not(.rm) #rmAct{bottom:calc(env(safe-area-inset-bottom,0px) + 250px)}
#rmOut{left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);padding:0 16px;font-size:13.5px}
body.rm #rmOut{display:block;opacity:1}#rmAct.on{display:block;opacity:1}
@media (max-width:767px){#rmAct{bottom:calc(env(safe-area-inset-bottom,0px) + 112px);font-size:13.5px}body:not(.rm) #rmAct{bottom:calc(env(safe-area-inset-bottom,0px) + 232px)}#rmOut{left:12px;transform:none;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 196px);padding:0 16px;font-size:13px}}
#rmNote{position:fixed;inset:0;z-index:58;display:none;background:rgba(5,14,18,.88);color:#f1ede2;font:500 15px/2 "Shippori Mincho","Hiragino Mincho ProN",serif;overflow-y:auto;opacity:0;transition:opacity .4s}#rmNote.show{display:block}#rmNote.on{opacity:1}
#rmNote .in{width:min(480px,calc(100vw - 48px));margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 80px) 0 56px;box-sizing:border-box}
#rmNote h2{margin:0 0 6px;font-size:19px;font-weight:500;letter-spacing:.18em;color:#ffe9bd}#rmNote .sub{margin:0 0 20px;color:#bfeef6;font-size:13px;letter-spacing:.12em}
#rmNote ul{margin:0 0 18px;padding:0;list-style:none}#rmNote li{padding:7px 0;border-bottom:1px solid rgba(240,228,200,.16)}
#rmNote .last{margin-top:22px;font-size:17px;letter-spacing:.2em;color:#ffe2a8}
#rmNote button{margin-top:30px;min-height:44px;padding:0 24px;border:1px solid rgba(240,228,200,.7);border-radius:22px;background:none;color:#f7f1e2;font:600 14px "Shippori Mincho",serif;letter-spacing:.14em;cursor:pointer}
body.rm #csHud,body.rm #csGo,body.rm #csToast,body.rm #qsGo,body.rm #wHud{display:none!important}
@media (prefers-reduced-motion:reduce){#rmFade,#rmName,#rmAct,#rmOut,#rmNote{transition:none}}`;
  document.head.appendChild(css);
  const $ = (t, id, txt) => { const e = Object.assign(document.createElement(t), { id }); if (txt) e.textContent = txt; document.body.appendChild(e); return e; };
  const fade = $("div", "rmFade"), nameEl = $("div", "rmName"), act = $("button", "rmAct"), out = $("button", "rmOut", "外へ出る");
  act.type = out.type = "button"; nameEl.innerHTML = "記録室<small>Qualiaverse 研究所 2 階</small>";
  const note = $("div", "rmNote"); note.innerHTML = `<div class="in"><h2>初代の野帳</h2><p class="sub">床下の舟の中。札の束と一緒に。</p><ul><li>紫外の写し（花の中心の模様）</li><li>聴こえない声の高さ</li><li>磁石の向き</li><li>……手探りで測った行が、ずっと続いている。</li></ul><p>索引の最後の行だけ、墨が濃い。</p><p class="last">舟、沖へ。</p><p style="opacity:.75">帰りの行は、ない。</p><button type="button">閉じる</button></div>`;
  let noteOpen = 0;
  const openNote = () => { if (noteOpen) return; noteOpen = 1; note.classList.add("show"); requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add("on"))); window.__qwHold = 1; };
  const closeNote = () => { if (!noteOpen) return; noteOpen = 0; note.classList.remove("on"); if (!document.body.classList.contains("cs")) window.__qwHold = 0; setTimeout(() => { if (!noteOpen) note.classList.remove("show"); }, 420); };
  note.addEventListener("click", closeNote);

  let inside = 0, prev = null, mode = "";
  function enter() {
    if (inside) return; fade.classList.add("on");
    setTimeout(() => {
      prev = { x: W.x, z: W.z, yaw: W.yaw }; inside = 1; W.room = R; (window.__floors = window.__floors || []).push(floorRect);
      g.visible = true; g.matrixWorldAutoUpdate = true; g.updateMatrixWorld(true); drawPage();
      W.x = RX + .3; W.z = RZ + HD - 2.7; W.yaw = 0; W.pitch = .08; W.y = FY; W.dest = null; W.path = null; W.turnTo = null; W.lockYaw = performance.now() + 1500;
      document.body.classList.add("rm"); nameEl.classList.add("on"); setTimeout(() => nameEl.classList.remove("on"), 3200);
      setTimeout(() => fade.classList.remove("on"), 120);
    }, 400);
  }
  function leave(instant) {
    if (!inside) return; const done = () => {
      inside = 0; W.room = null; const i = (window.__floors || []).indexOf(floorRect); if (i >= 0) window.__floors.splice(i, 1);
      g.visible = false; document.body.classList.remove("rm"); act.classList.remove("on"); closeNote(); nameEl.classList.remove("on");
      if (W.on && window.__walkEnter) window.__walkEnter("lab");
      setTimeout(() => fade.classList.remove("on"), 150);
    };
    if (instant) { done(); return; } fade.classList.add("on"); setTimeout(done, 400);
  }
  out.addEventListener("click", e => { e.stopPropagation(); leave(); });
  act.addEventListener("click", e => { e.stopPropagation(); if (mode === "page") CASE.open(); else if (mode === "note") openNote(); else if (mode === "door") leave(); else if (mode === "enter") enter(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && inside) { if (noteOpen) closeNote(); else if (!document.body.classList.contains("cs")) leave(); } }, true);

  setInterval(() => {
    if (!inside) { let m = "", t = ""; if (W.on && W.atId === "lab" && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 9 && !document.body.classList.contains("cs")) { m = "enter"; t = "二階の記録室へ"; } mode = m; act.textContent = t; act.classList.toggle("on", !!m); return; }
    if (!W.on) { leave(true); return; }
    drawPage();
    const x = W.x - RX, z = W.z - RZ; let m = "", t = "";
    if (Math.hypot(x - DESK.x, z - DESK.z) < 1.9) { m = "page"; t = "頁に触れる"; }
    else if (Math.hypot(x - PIT.x, z - PIT.z) < 1.7) { m = "note"; t = "野帳を見る"; }
    else if (z > HD - 1.8 && Math.abs(x) < 1.6) { m = "door"; t = "扉から外へ"; }
    if (document.body.classList.contains("cs") || noteOpen) m = "";
    mode = m; act.textContent = t; act.classList.toggle("on", !!m);
  }, 200);

  window.__room = { enter, leave, get inside() { return inside; }, R, g, openNote };
}
