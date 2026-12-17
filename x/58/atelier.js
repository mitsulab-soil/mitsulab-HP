/* 工房（Qualiaverse 研究所 1 階）の 3D の部屋（2026-12-14 本人「工房に 6 つの道具を置き、手にとれるように」）
   作業台に 6 つの道具（形は HP と同じ /js/tool-shapes.js を読むだけ）。道具を押すか、下の名前を押すと手にとれて、
   その場で見え方が変わる（walk.js の W.useTool＝島のどこでも使うときと同じ道具）。もう一度押すと台に戻る。
   作り：record_room.js（2 階の記録室）と同じく、島の上空に閉じた部屋を置き、入るときだけ見せる。
   光：点の光を足さない（島の光の数が変わると、すべての材質を組み直して止まる）。壁と床は自分で淡く光る材質、道具は映り込みで見せる。
   日本の基準：天井高 2.7 m・扉幅 0.9 m・作業台の高さ 0.85 m（JIS の作業台の高さの目安 0.7〜0.9 m の内）。直線は数 mm ゆらす。 */
import * as THREE from "three";
import { makeTool, toolEnv } from "/js/tool-shapes.js?v=d3172e087d";

export function atelier(Q, W) {
  const S = Q.S, cam = Q.cam, R = Q.R;
  const RX = 0, RZ = 34, FY = 70, HW = 4.0, HD = 4.2, HH = 2.7;
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, jit = a => (rnd() - .5) * a;
  const cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  /* 床：幅 90 mm ほどの板。壁：漆喰。台：使いこんだ栗の厚板 */
  const fT = cv(512, 512, (g, w, h) => { g.fillStyle = "#6e5238"; g.fillRect(0, 0, w, h); const n = 8, bw = h / n; for (let i = 0; i < n; i++) { const y = i * bw, s = (rnd() - .5) * 24; g.fillStyle = `rgb(${110 + s},${82 + s * .8},${56 + s * .6})`; g.fillRect(0, y, w, bw - 2); for (let k = 0; k < 80; k++) { g.fillStyle = `rgba(50,32,18,${.05 + rnd() * .08})`; g.fillRect(rnd() * w, y + rnd() * bw, 20 + rnd() * 90, 1); } g.fillStyle = "rgba(28,16,8,.55)"; g.fillRect(0, y + bw - 2, w, 2); g.fillRect(rnd() * w, y, 2, bw); } });
  const wT = cv(256, 256, (g, w, h) => { g.fillStyle = "#d6cdb8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { const v = 188 + rnd() * 40; g.fillStyle = `rgba(${v},${v - 6},${v - 22},${.05 + rnd() * .09})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } });
  const bT = cv(512, 128, (g, w, h) => { g.fillStyle = "#5a3e26"; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${24 + rnd() * 30},${14 + rnd() * 16},6,${.18 + rnd() * .3})`; g.fillRect(0, rnd() * h, w, 1 + rnd() * 2); } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(230,210,180,${.03 + rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 30, 1); } });
  fT.repeat.set(1, 1); wT.repeat.set(3, 1.4); bT.repeat.set(1, 1);
  const L = (o) => new THREE.MeshLambertMaterial(o);   /* 点の光がないので、地の色を淡く自分で光らせる */
  const floorM = L({ map: fT, emissive: 0x3a2a1c, emissiveMap: fT, emissiveIntensity: .55 }), wallM = L({ map: wT, color: 0xe2d8c2, emissive: 0x6a6252, emissiveMap: wT, emissiveIntensity: .55 }),
    benchM = L({ map: bT, color: 0xa07a56, emissive: 0x3a2818, emissiveMap: bT, emissiveIntensity: .6 }), darkM = L({ color: 0x4a3626, emissive: 0x20160e, emissiveIntensity: .6 }),
    winM = new THREE.MeshBasicMaterial({ color: 0xf2ead6 }), clothM = L({ color: 0x2c3a40, emissive: 0x141c20, emissiveIntensity: .8 });
  const g = new THREE.Group(); g.position.set(RX, FY, RZ); g.visible = false;
  const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  /* 床・壁・天井・梁 */
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW, 2 * HD), floorM); f.rotation.x = -Math.PI / 2; g.add(f); }
  box(2 * HW + .4, HH, .2, wallM, 0, HH / 2, -HD - .1); box(.2, HH, 2 * HD, wallM, -HW - .1, HH / 2, 0); box(.2, HH, 2 * HD, wallM, HW + .1, HH / 2, 0);
  box(HW - .45, HH, .2, wallM, -(HW + .45) / 2, HH / 2, HD + .1); box(HW - .45, HH, .2, wallM, (HW + .45) / 2, HH / 2, HD + .1); box(.9, HH - 2.1, .2, wallM, 0, 2.1 + (HH - 2.1) / 2, HD + .1);
  box(2 * HW + .4, .15, 2 * HD + .4, L({ map: wT, color: 0xd8cdb4, emissive: 0x8a8070, emissiveMap: wT, emissiveIntensity: .95 }), 0, HH + .075, 0);   /* 天井：下向きで光が当たらないので、少し明るく */ for (let i = -2; i <= 2; i++) box(.16, .22, 2 * HD, darkM, i * 1.6 + jit(.02), HH - .11, 0);
  box(.9, 2.1, .06, darkM, 0, 1.05, HD - .02); box(.06, 2.1, .24, darkM, -.5, 1.05, HD); box(.06, 2.1, .24, darkM, .5, 1.05, HD); box(1.0, .06, .24, darkM, 0, 2.13, HD);
  box(2 * HW, .1, .05, darkM, 0, .05, -HD + .02); box(.05, .1, 2 * HD, darkM, -HW + .02, .05, 0); box(.05, .1, 2 * HD, darkM, HW - .02, .05, 0);
  /* 北の高窓（擦りガラスの白い光）と、西の壁の道具掛け（板と木の釘） */
  for (const wx of [-1.9, 1.9]) { box(1.3, .7, .04, winM, wx, 2.05, -HD + .01); box(1.36, .05, .08, darkM, wx, 2.42, -HD + .03); box(1.36, .05, .08, darkM, wx, 1.68, -HD + .03); }
  box(.04, .9, 2.6, benchM, -HW + .03, 1.55, -.4); for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .1, 6), darkM); p.rotation.z = Math.PI / 2; p.position.set(-HW + .1, 1.75 + jit(.04), -1.5 + i * .37); g.add(p); }
  /* 作業台（北の壁ぎわ。長さ 3.2 m・奥行 0.75 m・高さ 0.85 m）と、道具を置く紺の布 */
  const BENCH = { x: 0, z: -HD + .62, w: 3.2, d: .75, y: .85 };
  box(BENCH.w, .07, BENCH.d, benchM, BENCH.x, BENCH.y - .035, BENCH.z, jit(.004));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.08, BENCH.y - .07, .08, darkM, BENCH.x + sx * (BENCH.w / 2 - .1), (BENCH.y - .07) / 2, BENCH.z + sz * (BENCH.d / 2 - .1));
  box(BENCH.w - .25, .05, .05, darkM, BENCH.x, .18, BENCH.z);
  box(BENCH.w - .3, .006, .46, clothM, BENCH.x, BENCH.y + .003, BENCH.z + .05);
  /* 12-14 夜：部屋が平板だった（質感・光・奥行き）。点の光は足さずに、光と陰を焼きこむ。
     ①壁と床のすみの陰（床ぎわ・天井ぎわ・部屋の角を暗く）②高窓から台の前へ落ちる淡い光だまり（加算）
     ③東の壁の棚（瓶・本・木箱・巻いた紙）と台の上の吊り灯（光る笠）④床の敷物と腰掛け。どれも日本の寸法で、直線は数 mm ゆらす */
  {
    const grad = (w, h, f) => { const t = cv(w, h, f); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
    const shadeT = grad(8, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "rgba(0,0,0,.42)"); q.addColorStop(.12, "rgba(0,0,0,.12)"); q.addColorStop(.45, "rgba(0,0,0,0)"); q.addColorStop(.78, "rgba(0,0,0,.08)"); q.addColorStop(.93, "rgba(0,0,0,.3)"); q.addColorStop(1, "rgba(0,0,0,.55)"); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const sideT = grad(256, 8, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, "rgba(0,0,0,.4)"); q.addColorStop(.16, "rgba(0,0,0,.05)"); q.addColorStop(.84, "rgba(0,0,0,.05)"); q.addColorStop(1, "rgba(0,0,0,.4)"); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const ov = (t, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, o));
    const shM = ov(shadeT), sdM = ov(sideT);
    const wallOv = (len, x, z, ry) => { for (const [m, y] of [[shM, 0], [sdM, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(len, HH), m); p.position.set(x, HH / 2, z); p.rotation.y = ry; p.renderOrder = 2; g.add(p); } };
    wallOv(2 * HW, 0, -HD + .012, 0); wallOv(2 * HD, -HW + .012, 0, Math.PI / 2); wallOv(2 * HD, HW - .012, 0, -Math.PI / 2); wallOv(2 * HW, 0, HD - .012, Math.PI);
    /* 床：へりと角を暗く、台の前に窓の光だまり */
    const fAO = grad(256, 256, (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, w * .18, w / 2, h / 2, w * .72); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,.5)"); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW, 2 * HD), ov(fAO)); p.rotation.x = -Math.PI / 2; p.position.y = .004; p.renderOrder = 2; g.add(p); }
    const poolT = grad(256, 256, (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, "rgba(255,236,200,.28)"); q.addColorStop(.55, "rgba(255,226,180,.1)"); q.addColorStop(1, "rgba(255,220,170,0)"); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const addM = t => ov(t, { blending: THREE.AdditiveBlending, opacity: 1 });
    for (const wx of [-1.9, 1.9]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), addM(poolT)); p.rotation.x = -Math.PI / 2; p.rotation.z = jit(.1); p.position.set(wx * .92, .008, -HD + 1.75); p.renderOrder = 3; g.add(p); }
    /* 東の壁の棚：板 3 段（奥行 0.3 m）と持ち送り。瓶・本・木箱・巻いた紙 */
    const shelfM = L({ map: bT, color: 0x9a7650, emissive: 0x34241a, emissiveMap: bT, emissiveIntensity: .6 });
    const SX = HW - .17, SZ0 = -.2;
    for (const [i, y] of [[0, .95], [1, 1.45], [2, 1.95]].map(a => a)) { box(.3, .035, 2.4, shelfM, SX, y + jit(.006), SZ0 + jit(.01), jit(.004)); for (const sz of [-1.05, 0, 1.05]) box(.025, .14, .2, darkM, HW - .14, y - .08, SZ0 + sz); }
    const bookCol = [0x6b2f2a, 0x2f4a52, 0x7a6a44, 0x3c3a2e, 0x8a5a36, 0x4a5a3a, 0x5c3a46, 0xb8a68a];
    let zz = SZ0 - 1.12; while (zz < SZ0 - .1) { const t = .025 + rnd() * .03, hh = .2 + rnd() * .09, d = .17 + rnd() * .06; const b = box(d, hh, t, L({ color: bookCol[(rnd() * bookCol.length) | 0], emissive: 0x161210, emissiveIntensity: .5 }), SX - .02, 1.45 + .018 + hh / 2, zz + t / 2, 0); if (rnd() < .12) b.rotation.x = .18; zz += t + .004; }
    const glassM = new THREE.MeshLambertMaterial({ color: 0xbcd4cc, transparent: true, opacity: .42, emissive: 0x24302c, emissiveIntensity: .6, depthWrite: false });
    const corkM = L({ color: 0x8a6a48, emissive: 0x2a2014, emissiveIntensity: .5 }), seedM = L({ color: 0x6a5a3a, emissive: 0x1c160c, emissiveIntensity: .5 });
    for (let j = 0; j < 6; j++) { const r = .045 + rnd() * .025, hh = .12 + rnd() * .1, z = SZ0 + .15 + j * .17 + jit(.03), y = .95 + .018; const jar = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, hh, 14), glassM); jar.position.set(SX + jit(.04), y + hh / 2, z); jar.renderOrder = 1; g.add(jar); const fill = new THREE.Mesh(new THREE.CylinderGeometry(r * .9, r * .9, hh * (.3 + rnd() * .5), 12), j % 2 ? seedM : L({ color: 0x8e9a6a, emissive: 0x22281a, emissiveIntensity: .5 })); fill.position.set(jar.position.x, y + fill.geometry.parameters.height / 2 + .004, z); g.add(fill); const ck = new THREE.Mesh(new THREE.CylinderGeometry(r * .7, r * .62, .03, 10), corkM); ck.position.set(jar.position.x, y + hh + .012, z); g.add(ck); }
    for (const [z, w] of [[SZ0 + .25, .34], [SZ0 + .75, .28]]) { box(.26, .16, w, L({ map: bT, color: 0xb08a5c, emissive: 0x3a2a1a, emissiveMap: bT, emissiveIntensity: .55 }), SX, 1.95 + .018 + .08, z, jit(.06)); }
    for (let j = 0; j < 4; j++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .26, 10), L({ color: 0xe8dcc0, emissive: 0x5a5446, emissiveIntensity: .6 })); r.rotation.x = Math.PI / 2; r.rotation.y = jit(.3); r.position.set(SX - .02 + jit(.04), 1.95 + .05 + (j > 2 ? .06 : 0), SZ0 - .9 + j * .07); g.add(r); }
    /* 台の上の吊り灯（光る笠・点の光は足さない）と、笠の下のにじみ */
    const glowT = grad(128, 128, (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, "rgba(255,214,150,.55)"); q.addColorStop(.35, "rgba(255,200,130,.16)"); q.addColorStop(1, "rgba(255,190,120,0)"); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const shadeM = L({ color: 0x2e2a24, emissive: 0x18140e, emissiveIntensity: .6, side: THREE.DoubleSide }), bulbM = new THREE.MeshBasicMaterial({ color: 0xffe6b8 });
    for (const lx of [-.85, .85]) { const top = HH, cy = 1.78; const cord = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, top - cy - .1, 4), darkM); cord.position.set(lx, (top + cy + .1) / 2, BENCH.z + .05); g.add(cord); const sh = new THREE.Mesh(new THREE.ConeGeometry(.19, .16, 24, 1, true), shadeM); sh.position.set(lx, cy + .02, BENCH.z + .05); g.add(sh); const bl = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), bulbM); bl.position.set(lx, cy - .05, BENCH.z + .05); g.add(bl); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), addM(glowT)); gl.rotation.x = -Math.PI / 2; gl.position.set(lx, BENCH.y + .012, BENCH.z + .05); gl.renderOrder = 3; g.add(gl); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 })); halo.position.set(lx, cy - .07, BENCH.z + .05); halo.scale.set(.55, .55, 1); g.add(halo); }
    /* 敷物（藍の刺し子・角はわずかに丸める）と、腰掛け */
    const rugT = cv(256, 256, (c, w, h) => { c.fillStyle = "#24343e"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(226,222,206,.32)"; c.lineWidth = 1.2; for (let i = 8; i < w; i += 16) for (let j = 8; j < h; j += 16) { c.beginPath(); c.moveTo(i - 4, j); c.lineTo(i + 4, j); c.moveTo(i, j - 4); c.lineTo(i, j + 4); c.stroke(); } c.strokeStyle = "rgba(226,222,206,.4)"; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(0,0,0,${rnd() * .12})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); } });
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), L({ map: rugT, emissive: 0x101820, emissiveMap: rugT, emissiveIntensity: .5 })); p.rotation.x = -Math.PI / 2; p.rotation.z = .06; p.position.set(-.2, .006, .9); g.add(p); }
    { const sx = -1.35, sz = BENCH.z + .75; const seat = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .045, 20), benchM); seat.position.set(sx, .45, sz); g.add(seat); for (let k = 0; k < 3; k++) { const a = k * 2.094 + .3, leg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, .44, 6), darkM); leg.position.set(sx + Math.cos(a) * .11, .22, sz + Math.sin(a) * .11); leg.rotation.set(Math.sin(a) * .1, 0, -Math.cos(a) * .1); g.add(leg); } }
  }
  g.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); }); S.add(g);

  /* ---- 6 つの道具を台に並べる（形は HP と同じ。島で使う道具の表は tools.js の __itool.modes から読む） */
  const ev = toolEnv(R), items = []; let SZ_UP = 0;   /* 上に置く名札は一つの高さにそろえる */
  function lay() {
    const IT = window.__itool; if (!IT || !IT.modes || items.length) return !!items.length;
    const T = []; for (const t of Object.values(IT.modes)) if (!T.includes(t)) T.push(t);
    const n = T.length, NAR = innerWidth < innerHeight, COLS = n, gap = NAR ? .3 : (BENCH.w - .5) / Math.max(1, n - 1), SZ = NAR ? .2 : .26;   /* 縦長の画面は台のまん中に寄せ、名札を上と下に互い違いに置く（名は略さず正式名で） */
    T.forEach((t, i) => {
      const m = makeTool(t.shape); m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; if (o.material && !o.material.emissiveIntensity && !(o.material.userData && o.material.userData.fl)) { o.material.envMap = ev; o.material.envMapIntensity = 2.0; } });
      const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), k = SZ / Math.max(sz.x, sz.y, sz.z, .01);
      const hold = new THREE.Group(); hold.add(m); m.scale.setScalar(k); m.position.y = -bb.min.y * k + .006; const row = Math.floor(i / COLS), col = i % COLS, nr = Math.ceil(n / COLS); hold.position.set(BENCH.x - gap * (COLS - 1) / 2 + col * gap, BENCH.y, BENCH.z + (nr > 1 ? (row ? .2 : -.13) : .06)); hold.rotation.y = jit(.25);
      g.add(hold); g.updateMatrixWorld(true);
      const b = document.createElement("button"); b.type = "button"; b.className = "wkT"; b.textContent = t.ja; b.setAttribute("aria-label", t.ja + "を手にとる");
      b.addEventListener("click", e => { e.stopPropagation(); take(t); }); box2.appendChild(b);
      items.push({ t, hold, b, up: NAR && i % 2 === 0, h: sz.y * k }); SZ_UP = Math.max(SZ_UP, sz.y * k + .05);
    });
    return true;
  }
  /* 12-14 夜 ⑤：工房で手にとった道具ごとに、受けとり手と「ずれの一言」と典拠を台の上に浮かべる（板なし・字の影）。数は典拠の幅のまま。
     典拠と言い方の正＝01_経営/01_経営/03_資料/道具の中身の案_2026-12-14.md */
  const DEEP = {   /* 道具の受けとり方（mode）ごと */
    "sight-bee": ["ミツバチの目", "紫外・青・緑の三色（山は約 340・440・540 nm）。赤の受容体がないので、赤は暗く沈む。", "赤い鳥居は、蜂には目立たない。", "Peitsch et al. 1992"],
    "sight-dog": ["犬の目", "色の細胞は 2 種（約 429・555 nm）。赤と緑が近い色に寄る。", "赤いボールは、芝の上で目立たない。", "Neitz, Geist & Jacobs 1989"],
    "hear-bat": ["アブラコウモリの耳", "声は約 90→45 kHz へ下がり、1 声は約 10 ms。人の耳は約 20 kHz まで。", "人には静かな路地が、コウモリには声でいっぱい。", "Fujioka et al. 2011"],
    "time-fly": ["ハエの時間", "ちらつきを、人（毎秒約 60 回）の数倍細かく見分ける。体が小さいほど細かい傾向。", "同じ一枚の落ち葉が、ハエにはゆっくり落ちる。", "Healy et al. 2013"],
    "sun-arc": ["太陽の道", "さいたま（北緯 約 36°）の南中の高さは、夏至 約 78°・冬至 約 31°。", "同じ窓の光が、冬は床の奥まで届く。", "天文の計算"],
    "dig-strata": ["足もとの時間", "地層は、ふつう上ほど新しい（盛土などで乱れた所は別）。", "足もとの土は、下へ行くほど古い時間。", "地層累重の法則"],
    "role-child": ["子どもの目", "同じ景色でも、立場によって目が止まる所がちがうことがある。", "同じ木に、庭師は枝を、子どもは落ち葉を見る。", ""],
    "role-painter": ["絵師の目", "同じ景色でも、立場によって目が止まる所がちがうことがある。", "同じ木に、庭師は枝を、子どもは落ち葉を見る。", ""],
    "touch-ground": ["手ざわり", "幹が太ると、外の皮が縦に割れる。苔には水を吸う根がなく、表面から水を吸う。", "目に平らな所も、指にはでこぼこがある。", ""],
    "magnet-field": ["渡り鳥の向き", "関東の地磁気は、北から約 7.5° 西へずれ、約 49° 下へ傾く。コマドリは傾きで向きを知る。", "人は感じない北を、鳥は体で知っている。", "Wiltschko & Wiltschko 1972／国土地理院"],
  };
  const deep = document.createElement("div"); deep.id = "wkDeep"; deep.setAttribute("aria-live", "polite"); document.body.appendChild(deep);
  { const st = document.createElement("style"); st.textContent = `#wkDeep{position:fixed;left:50%;transform:translateX(-50%);top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 232px);z-index:32;width:min(560px,calc(100vw - 40px));text-align:center;color:#f7f1e2;font:500 14px/1.75 "Shippori Mincho",serif;letter-spacing:.06em;text-shadow:0 0 3px #000,0 1px 10px rgba(0,0,0,.85);opacity:0;transition:opacity .25s;pointer-events:none}#wkDeep.on{opacity:1}#wkDeep b{display:block;font-size:17px;letter-spacing:.16em;color:#ffe2a8}#wkDeep i{display:block;font-style:normal;font-size:16px;margin-top:4px;color:#fff}#wkDeep small{display:block;font-size:11.5px;opacity:.78;margin-top:2px}body:not(.wk) #wkDeep{display:none}@media (max-width:767px){#wkDeep{bottom:calc(env(safe-area-inset-bottom,0px) + 246px);font-size:12.5px;line-height:1.6;width:calc(100vw - 32px)}#wkDeep i{font-size:14px;margin-top:2px}#wkDeep b{font-size:15.5px}#wkDeep i{font-size:14.5px}}`; document.head.appendChild(st); }
  function showDeep(on) { const IT = window.__itool, d = on && IT && DEEP[IT.mode]; if (!d) { deep.classList.remove("on"); return; } deep.innerHTML = `${d[1]}<i>${d[2]}</i>${d[3] ? `<small>出典　${d[3]}</small>` : ""}`; deep.classList.add("on"); }
  function take(t) { const IT = window.__itool, cur = IT && IT.modes[IT.mode]; W.useTool(cur === t ? "none" : t.m[0][0]); sync(); showDeep(cur !== t); }
  function sync() { const IT = window.__itool, cur = IT && IT.modes[IT.mode]; items.forEach(it => { const on = cur === it.t; it.hold.visible = !on; it.b.setAttribute("aria-pressed", String(on)); }); }

  /* ---- 画面（入る・出る・道具の名札） */
  const css = document.createElement("style");
  css.textContent = `#wkAct,#wkOut{position:fixed;z-index:34;min-height:44px;padding:0 22px;border:1px solid rgba(240,228,200,.7);border-radius:22px;background:rgba(8,18,22,.35);color:#f7f1e2;font:600 14px "Shippori Mincho",serif;letter-spacing:.14em;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;text-shadow:0 1px 6px rgba(0,0,0,.7);display:none}
#wkAct{left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 306px)}#wkAct.on{display:block}
#wkOut{left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);padding:0 16px;font-size:13.5px}body.wk #wkOut{display:block}
#wkName{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 74px);z-index:31;text-align:center;color:#f6f0e2;font:500 16px/1.8 "Shippori Mincho",serif;letter-spacing:.3em;text-shadow:0 0 12px rgba(0,0,0,.8);opacity:0;transition:opacity .8s;pointer-events:none}#wkName.on{opacity:1}#wkName small{display:block;font-size:12.5px;letter-spacing:.2em;opacity:.8}
#wkTs{position:fixed;inset:0;z-index:30;pointer-events:none;display:none}body.wk #wkTs{display:block}
.wkT{position:absolute;left:0;top:0;min-height:44px;min-width:44px;padding:0 6px;border:0;border-bottom:1px solid transparent;background:none;color:#fff6e2;font:600 13px "Shippori Mincho",serif;letter-spacing:.04em;white-space:nowrap;cursor:pointer;pointer-events:auto;-webkit-text-stroke:3px rgba(10,8,4,.8);paint-order:stroke fill;text-shadow:0 0 2px #000,0 1px 6px rgba(0,0,0,.9);will-change:transform}
.wkT[aria-pressed=true]{color:#ffe2a8;border-bottom-color:#ffe2a8}
body.wk #iT,body.wk #csHud,body.wk #csGo,body.wk #csToast,body.wk #qsGo,body.wk #wHud,body.wk #rmAct{display:none!important}
@media (max-width:767px){#wkAct{bottom:calc(env(safe-area-inset-bottom,0px) + 288px);font-size:13.5px}#wkOut{left:12px;transform:none;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 196px);font-size:13px}.wkT{font-size:12.5px;letter-spacing:0;padding:0 4px}}`;
  document.head.appendChild(css);
  const mk = (t, id, txt) => { const e = Object.assign(document.createElement(t), { id }); if (txt) e.textContent = txt; document.body.appendChild(e); return e; };
  const act = mk("button", "wkAct", "一階の工房へ"), out = mk("button", "wkOut", "外へ出る"), nameEl = mk("div", "wkName"), box2 = mk("div", "wkTs");
  act.type = out.type = "button"; nameEl.innerHTML = "工房<small>Qualiaverse 研究所 1 階</small>";
  const fade = mk("div", "wkFade"); fade.style.cssText = "position:fixed;inset:0;z-index:70;background:#050a0c;opacity:0;pointer-events:none;transition:opacity .15s ease";   /* 暗転は短く（入るまで 1 秒以内） */
  const fadeOn = v => { fade.style.opacity = v ? 1 : 0; };

  const Rr = { x0: RX - HW + .6, x1: RX + HW - .6, z0: RZ - HD + .6, z1: RZ + HD - .6, y: FY, blocks: [[RX + BENCH.x - BENCH.w / 2 - .25, RX + BENCH.x + BENCH.w / 2 + .25, RZ + BENCH.z - BENCH.d / 2 - .3, RZ + BENCH.z + BENCH.d / 2 + .25]] };
  const floorRect = { x0: RX - HW - 2, x1: RX + HW + 2, z0: RZ - HD - 2, z1: RZ + HD + 2, y: FY };
  let inside = 0;
  function enter() {
    if (inside || (window.__room && window.__room.inside)) return;
    /* 押したその場で部屋へ（暗転を待たない）。黒は一瞬だけかけて、次のこまで晴らす */
    fade.style.transition = "none"; fade.style.opacity = 1; void fade.offsetWidth; fade.style.transition = "opacity .25s ease";
    {
      inside = 1; W.room = Rr; (window.__floors = window.__floors || []).push(floorRect); lay(); sync();
      g.visible = true; g.updateMatrixWorld(true);
      W.x = RX; W.z = RZ + .6; W.yaw = 0; W.pitch = -.12; W.y = FY; W.dest = null; W.path = null; W.turnTo = null; W.lockYaw = performance.now() + 1500;   /* 台の前に立ち、少し見下ろす */
      document.body.classList.add("wk"); act.classList.remove("on"); nameEl.classList.add("on"); setTimeout(() => nameEl.classList.remove("on"), 3000);
      requestAnimationFrame(() => requestAnimationFrame(() => fadeOn(false))); tick();
    }
  }
  function leave(instant) {
    if (!inside) return; const done = () => {
      inside = 0; W.room = null; const i = (window.__floors || []).indexOf(floorRect); if (i >= 0) window.__floors.splice(i, 1);
      g.visible = false; document.body.classList.remove("wk"); nameEl.classList.remove("on");
      if (W.on && window.__walkEnter) window.__walkEnter("lab");
      setTimeout(() => fadeOn(false), 150);
    };
    if (instant) { done(); return; } fade.style.transition = "none"; fade.style.opacity = 1; void fade.offsetWidth; fade.style.transition = "opacity .25s ease"; done();
  }
  act.addEventListener("click", e => { e.stopPropagation(); enter(); });
  out.addEventListener("click", e => { e.stopPropagation(); leave(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && inside) leave(); }, true);
  /* 道具を 3D の上で押しても手にとれる */
  const rc = new THREE.Raycaster(), nd = new THREE.Vector2();
  R.domElement.addEventListener("pointerup", e => { if (!inside || !items.length) return; const r = R.domElement.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(nd, cam);
    const hit = rc.intersectObjects(items.filter(i => i.hold.visible).map(i => i.hold), true)[0]; if (!hit) return; const it = items.find(i => { let o = hit.object; while (o) { if (o === i.hold) return true; o = o.parent; } return false; }); if (it) take(it.t); });
  addEventListener("qw-tool", () => { if (inside) { sync(); const IT = window.__itool; showDeep(!!(IT && IT.modes[IT.mode])); } });

  /* 名札を道具の真下に置く（部屋にいるあいだだけ動かす） */
  const pv = new THREE.Vector3();
  function tick() {
    if (!inside) return; requestAnimationFrame(tick);
    if (!items.length && lay()) sync();
    const w = innerWidth, h = innerHeight;
    items.forEach(it => { pv.copy(it.hold.position).add(g.position); if (it.up) pv.y += SZ_UP; else pv.z += .2; pv.project(cam); const ok = pv.z < 1 && Math.abs(pv.x) < 1.05 && Math.abs(pv.y) < 1.05;
      it.b.style.display = ok ? "" : "none"; if (ok) { const x = (pv.x + 1) / 2 * w, y = (1 - pv.y) / 2 * h; const bw = it.b.offsetWidth, lx = Math.max(4, Math.min(w - bw - 4, x - bw / 2)); it.b.style.transform = `translate(${Math.round(lx)}px,${Math.round(it.up ? y - it.b.offsetHeight : y + 4)}px)`; } });
  }
  /* 研究所の前で「一階の工房へ」。部屋の中では、扉の近くに来たら外へ */
  setInterval(() => {
    if (!inside) { const on = W.on && W.atId === "lab" && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 9 && !(window.__room && window.__room.inside) && !document.body.classList.contains("cs"); act.classList.toggle("on", !!on); return; }
    if (!W.on) { leave(true); return; }
    if (W.z - RZ > HD - 1.1 && Math.abs(W.x - RX) < 1.2) leave();
  }, 250);
  /* 12-14 本人「表示をもっと早く」：道具が組めたら、入る前に台の道具を並べ、描く準備（シェーダ）まで済ませておく */
  { const pre = () => { if (items.length || !(window.__itool && window.__itool.ready)) return false; lay(); try { g.visible = true; g.updateMatrixWorld(true); R.compile(g, cam, S); } catch (e) { } g.visible = inside ? true : false; return true; };
    const iv = setInterval(() => { if (pre() || items.length) clearInterval(iv); }, 700); }
  window.__atelier = { enter, leave, get inside() { return inside; }, items, g };
}
