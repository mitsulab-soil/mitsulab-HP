/* 2026-12-09 本人「胡蝶島を普通の島でなく、テクノロジーが融合した世界観に」
   写実の地に、島を測り記録する道具を上品に重ねる：センサーの柱・観測の塔へ張った細い計測線（たわむ）・
   段丘と尾根のソーラー・港から沖へのびる海底ケーブル・沖の観測ブイ。
   光るのは柱とブイの先の小さな表示灯だけ（飾りの光の点はばらまかない）。まっすぐな線は使わず、傾き・たわみを入れる。 */
import * as THREE from "three";

export function buildTech(Q) {
  if (!Q || !Q.S || !Q.HN) return;
  const { S, HN, SEA } = Q, Z2 = window.__Z2, ok = window.__yok || (() => true);
  const G = new THREE.Group(); G.name = "tech"; S.add(G);
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const metal = new THREE.MeshStandardMaterial({ color: 0x8d9296, roughness: .45, metalness: .7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b3034, roughness: .6, metalness: .4 });
  const led = new THREE.MeshStandardMaterial({ color: 0x0c1a1c, emissive: 0x7fe6ee, emissiveIntensity: .9, roughness: .4 });
  const noRay = o => { o.raycast = () => {}; return o; };

  /* 観測の塔の上（計測線をここへ集める） */
  let top = null; const tw = S.getObjectByName("tower");
  if (tw) { const b = new THREE.Box3().setFromObject(tw); top = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y - 1.5, (b.min.z + b.max.z) / 2); }

  /* センサーの柱（島じゅうに 10 本ほど。道・家・水辺は避ける） */
  const poles = [], cand = [[-26, -18], [-34, 4], [-20, 22], [-8, -8], [12, -28], [28, -14], [30, 18], [16, 30], [-4, 36], [44, -20], [-38, -10], [6, -2]];
  cand.forEach(([cx, cz], i) => {
    for (let k = 0; k < 14; k++) {
      const x = cx + (rnd(i, k) - .5) * 8, z = cz + (rnd(i, k + 40) - .5) * 8, y = HN(x, z);
      if (y < SEA + 1.4 || !ok(x, z, "bush")) continue;
      const h = 2.6 + rnd(i, 7) * .8, g = new THREE.Group();
      { const p = noRay(new THREE.Mesh(new THREE.CylinderGeometry(.045, .065, h, 6), metal)); p.position.y = h / 2; g.add(p); }   /* 12-15 柱が半分地面に埋まり、箱と板が宙に浮いていた（add が返すのは組のほう） */
      const box = noRay(new THREE.Mesh(new THREE.BoxGeometry(.28, .2, .18), dark)); box.position.set(0, h * .62, .1); g.add(box);
      const pan = noRay(new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .3), dark)); pan.position.set(0, h + .02, 0); pan.rotation.x = -.5; g.add(pan);
      const l = noRay(new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), led)); l.position.set(0, h * .62 + .02, .2); g.add(l);
      g.position.set(x, y - .1, z); g.rotation.set((rnd(i, 3) - .5) * .05, rnd(i, 4) * 6.28, (rnd(i, 5) - .5) * .05);
      G.add(g); poles.push(new THREE.Vector3(x, y + h - .1, z)); break;
    }
  });

  /* ソーラー：研究所の段丘と尾根の肩に、南へ傾けた小さな列（一枚ずつ少しずつ不ぞろい） */
  const pv = new THREE.MeshStandardMaterial({ color: 0x0e1826, roughness: .22, metalness: .35 });
  const fr = new THREE.MeshStandardMaterial({ color: 0xa8adb0, roughness: .4, metalness: .8 });
  const lab = Z2 && Z2.P ? Z2.P.lab : [18, -18], tp = Z2 && Z2.P ? Z2.P.tower : [4.8, -37.2];
  [[lab[0] + 6, lab[1] - 4], [tp[0] - 7, tp[1] + 5]].forEach(([cx, cz], a) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = cx + (c - 1.5) * 1.75 + (rnd(a * 9 + c, r) - .5) * .06, z = cz + r * 2.1, y = HN(x, z);
      if (y < SEA + 1.5 || !ok(x, z, "bush")) continue;
      const g = new THREE.Group();
      const p = noRay(new THREE.Mesh(new THREE.BoxGeometry(1.6, .04, 1), pv)); p.position.y = .75; p.rotation.x = -.52 + (rnd(c, r + a) - .5) * .03; g.add(p);
      const f = noRay(new THREE.Mesh(new THREE.BoxGeometry(1.66, .03, 1.06), fr)); f.position.y = .73; f.rotation.x = p.rotation.x; g.add(f);
      [-.6, .6].forEach(dx => { const l = noRay(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .8, 5), fr)); l.position.set(dx, .4, 0); g.add(l); });
      g.position.set(x, y, z); g.rotation.y = (rnd(c, a) - .5) * .04; G.add(g);
    }
  });

  /* 海底ケーブル：港から沖へ（海の底を這う。少し蛇行） */
  const port = Z2 && Z2.P ? Z2.P.port : [39, -5];
  const cp = []; for (let i = 0; i <= 12; i++) { const u = i / 12; cp.push(new THREE.Vector3(port[0] + 4 + u * 70, SEA - .9 - u * 2.2, port[1] + Math.sin(u * 4.2) * 3 + u * 6)); }
  const cab = noRay(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp), 60, .14, 5, false),
    new THREE.MeshStandardMaterial({ color: 0x1d2a2e, emissive: 0x2a8f98, emissiveIntensity: .35, roughness: .7 })));
  G.add(cab);

  /* 12-09 本人：島の人「ひばり」が町に立つ（成人・落ち着いた服装。胡蝶記＝港の帳面をつける人・低くゆっくり話す）。押すと島の話を一言（字幕） */
  { const tp0 = Z2 && Z2.P ? Z2.P.port : [12.5, -.5]; let hx = tp0[0] - 1.5, hz = tp0[1] + 2.5;   /* 12-09 港の帳面をつける人なので、港の開けた岸に（地図でも木や屋根に隠れない） */   /* 12-09 本人：地図でも姿が分かるよう、町の広場の開けた所に */
    for (let k = 0; k < 20 && !ok(hx, hz, "grass"); k++) { hx = tp0[0] + (rnd(k, 61) - .5) * 8; hz = tp0[1] + (rnd(k, 62) - .5) * 8; }
    { /* 12-09 建物の屋根や木に隠れない、港の岸の開けた所を、地図のカメラから見通せるかで選ぶ */
      const rc0 = new THREE.Raycaster(), vis = o => o.visible && !(o.material && o.material.colorWrite === false) && !o.isLine && !o.isPoints;
      const objs = S.children.filter(o => o !== G && o.visible && !o.isSprite);
      let best = null;
      const t0r = performance.now(); for (let k = 0; k < 28 && !best && window.__FLOAT && performance.now() - t0r < 400; k++) { const a = k * 2.399, r = 4 + (k % 7) * 1.6, x = tp0[0] + Math.cos(a) * r, z = tp0[1] + Math.sin(a) * r, y = HN(x, z);
        if (y < SEA + .6 || y > SEA + 4) continue; const p = new THREE.Vector3(x, y + 1.2, z), d = p.clone().sub(Q.cam.position), L = d.length();
        rc0.set(Q.cam.position, d.normalize()); rc0.camera = Q.cam; rc0.far = L - .8; let hits = []; try { hits = rc0.intersectObjects(objs, true).filter(i => vis(i.object) && !i.object.isSprite); } catch (e) { hits = [1]; }
        if (!hits.length) best = [x, z]; }
      if (best) { hx = best[0]; hz = best[1]; } { /* 12-09 陸の側から桟橋の付け根の岸へ */ const pc = [36, -1]; let pv = null; for (let u = 0; u <= 1; u += .03) { const x = tp0[0] + (pc[0] - tp0[0]) * u, z = tp0[1] + (pc[1] - tp0[1]) * u; if (HN(x, z) < SEA + .35) break; pv = [x, z]; } if (pv) { hx = pv[0]; hz = pv[1]; best = pv; } } window.__hibariPick = [best, Math.round(performance.now() - t0r)]; }
    hx = 47.4; hz = -10.2;   /* 12-09 夜：港の桟橋の付け根の、開けた岸に直接置く（探索は Z2 の port の中心が陸の上にあったため外れた） */
    const hy = HN(hx, hz), H1 = new THREE.Group(); H1.name = "hibari";
    const coat = new THREE.MeshStandardMaterial({ color: 0x3a4152, roughness: .85 }), inner = new THREE.MeshStandardMaterial({ color: 0xd9d3c4, roughness: .9 }),
      skin = new THREE.MeshStandardMaterial({ color: 0xd8b49a, roughness: .7 }), hair = new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: .6 }), paper = new THREE.MeshStandardMaterial({ color: 0x8a6a46, roughness: .8 });
    const prof = [[.0, 0], [.2, 0], [.235, .2], [.22, .7], [.19, 1.05], [.2, 1.22], [.17, 1.36], [.07, 1.42], [0, 1.42]].map(([r, y]) => new THREE.Vector2(r, y));
    const body = noRay(new THREE.Mesh(new THREE.LatheGeometry(prof, 18), coat)); H1.add(body);   /* 足首までの長い上着 */
    const col = noRay(new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .1, 10), inner)); col.position.y = 1.44; H1.add(col);   /* 高い襟 */
    const hd = noRay(new THREE.Mesh(new THREE.SphereGeometry(.105, 16, 12), skin)); hd.scale.set(.92, 1.08, .95); hd.position.y = 1.57; H1.add(hd);
    const hr = noRay(new THREE.Mesh(new THREE.SphereGeometry(.113, 16, 12, 0, Math.PI * 2, 0, Math.PI * .58), hair)); hr.position.set(0, 1.585, -.01); hr.rotation.x = -.25; H1.add(hr);
    const bun = noRay(new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), hair)); bun.position.set(0, 1.62, -.11); H1.add(bun);   /* まとめた髪 */
    [-1, 1].forEach(sd => { const arm = noRay(new THREE.Mesh(new THREE.CapsuleGeometry(.045, .5, 4, 8), coat)); arm.position.set(sd * .23, 1.08, .04); arm.rotation.set(sd < 0 ? -.55 : -.1, 0, sd * .1); H1.add(arm); });
    const nb = noRay(new THREE.Mesh(new THREE.BoxGeometry(.2, .26, .025), paper)); nb.position.set(-.16, 1.0, .2); nb.rotation.set(-.5, .3, .05); H1.add(nb);   /* 港の帳面 */
    H1.position.set(hx, hy - .02, hz); H1.rotation.y = .35; if (window.__FLOAT) H1.scale.setScalar(2.5);   /* 地図の引きでは少しだけ大きく（誇張しすぎない） */ G.add(H1);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4, 10), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); hit.position.set(hx, hy + 1.5, hz); G.add(hit);
    const LINES = ["港の帳面をつけています。今日も、受けとり方がいくつか届きました。", "はじめてなら、博物館に寄ってから海に出るといいですよ。", "海には、いろいろな受けとり方が流れています。いまは満ち潮です。", "研究所の屋上から見ると、島をつなぐ線がよく見えます。", "柳の下で耳をすますと、水の音が二つに分かれて聞こえます。"];
    let li = 0; const rc = new THREE.Raycaster(), mp = new THREE.Vector2();
    window.__hibariHit = (cx, cy) => { const cv = Q.R && Q.R.domElement, r = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
      mp.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); rc.setFromCamera(mp, Q.cam); if (!rc.intersectObject(hit, false).length) return false;
      let c = document.getElementById("hcap"); if (!c) { c = document.createElement("div"); c.id = "hcap"; document.body.appendChild(c); }
      c.innerHTML = "<b>ひばり</b>" + LINES[li++ % LINES.length]; c.classList.add("on"); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove("on"), 6000); return true; };
    const st = document.createElement("style"); st.textContent = '#hcap{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:31;max-width:min(88vw,560px);text-align:center;color:#f4f1e8;font:14px/1.7 "Shippori Mincho",serif;letter-spacing:.06em;text-shadow:0 0 3px rgba(0,8,12,.95),0 1px 8px rgba(0,8,12,.9);opacity:0;transition:opacity .5s;pointer-events:none}#hcap.on{opacity:1}html.float #hcap{bottom:auto;top:9%}#hcap b{display:block;font-size:12px;letter-spacing:.3em;color:#9fe6ee}';
    document.head.appendChild(st); }
  /* 沖の観測ブイ（3 基・ゆっくり揺れる） */
  const buoys = [], bm = new THREE.MeshStandardMaterial({ color: 0xd9a63a, roughness: .55 });
  [[58, 6], [-70, 10], [20, 58]].forEach(([x, z], i) => { if (window.__FLOAT && x < -60) return;   /* 12-10 HP の地図：島から離れた西のブイが黄色い点で目立った＝地図では置かない */
    const g = new THREE.Group();
    g.add(noRay(new THREE.Mesh(new THREE.CylinderGeometry(.5, .65, .7, 10), bm)));
    const m = noRay(new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 1.6, 5), metal)); m.position.y = 1; g.add(m);
    const l = noRay(new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), led)); l.position.y = 1.85; g.add(l);
    g.position.set(x, SEA + .15, z); G.add(g); buoys.push(g);
  });
  /* 12-09 本人：引きの地図でも分かるように、HP の道具と同じ細い碧の光の線（髪の毛ほど・地面から少し浮かせ・たわむ）で
     観測の塔・研究所・港・灯台・沖のブイ・センサーの柱をつなぐ。光はゆっくり線を流れる（点はばらまかない） */
  const P0 = Z2 && Z2.P || {}, node = (k, d) => P0[k] ? new THREE.Vector3(P0[k][0], 0, P0[k][1]) : d;
  const NT = top ? top.clone() : node("tower"), NL = node("lab"), NP = node("port"), NH = node("lh"), NM = node("museum"), NW = node("town");
  const fu = { t: { value: 0 } };
  const fm = new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float u; varying float vU; void main(){ vU = u; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: "uniform float t; varying float vU; void main(){ float k = fract(vU * .06 - t * .05); float p = smoothstep(.0, .5, k) * smoothstep(1., .55, k); gl_FragColor = vec4(vec3(.56,.92,.96) * (.38 + .9 * p * p), 1.); }" });
  const lift = (x, z) => Math.max(HN(x, z), SEA) + .55;
  const link = (a, b, k) => { if (!a || !b) return; const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(12, Math.ceil(L / 1.2)), nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L, pos = [], us = []; let acc = 0, px, py, pz;
    for (let i = 0; i <= n; i++) { const f = i / n, w = Math.sin(f * Math.PI) * (L * .08) * Math.sin(k * 1.7 + 1) + Math.sin(f * 9 + k) * .4 * Math.sin(f * Math.PI), x = a.x + (b.x - a.x) * f + nx * w, z = a.z + (b.z - a.z) * f + nz * w;
      const ya = a.y && i < 3 ? a.y + (lift(x, z) - a.y) * (i / 3) : lift(x, z), y = ya;
      if (i) acc += Math.hypot(x - px, y - py, z - pz); px = x; py = y; pz = z; pos.push(x, y, z); us.push(acc); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("u", new THREE.Float32BufferAttribute(us, 1));
    const l = noRay(new THREE.Line(g, fm)); l.renderOrder = 5; G.add(l); };
  let k = 0; if (window.__FLOAT) { [[NT, NL], [NL, NW], [NW, NP], [NP, NH], [NW, NM], [NT, NH]].forEach(([a, b]) => link(a, b, k++));
  poles.forEach(p => { const c = [NT, NL, NW, NP, NM].filter(Boolean).sort((m, n) => m.distanceTo(p) - n.distanceTo(p))[0]; link(new THREE.Vector3(p.x, p.y - .4, p.z), c, k++); });
  /* 港・灯台から沖のブイへ（海の上を少し浮いて） */
  [[NP, 0], [NM, 2]].forEach(([a, i]) => { const b = [[58, 6], [-70, 10], [20, 58]][i]; link(a, new THREE.Vector3(b[0], 0, b[1]), k++); });
  }   /* 光の線は地図の引きの画角だけ（歩く画面では目の高さを横切るので出さない） */
  /* 塔の上の小さな観測の器具（写実の地に上品に） */
  if (top) { const ins = new THREE.Group(); ins.position.copy(top).add(new THREE.Vector3(0, 1.8, 0));
    ins.add(noRay(new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 2.2, 5), metal))).position.y = 1.1;
    [0, 1, 2].forEach(i => { const c = noRay(new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), metal)); const a = i / 3 * 6.28; c.position.set(Math.cos(a) * .35, 2, Math.sin(a) * .35); c.rotation.z = Math.PI / 2; ins.add(c); });
    const l = noRay(new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), led)); l.position.y = 2.3; ins.add(l); G.add(ins); }
  /* 12-09 本人：測る船が 1 隻、沖をゆっくり行き来する（写実・テクノロジーの層） */
  const boat = new THREE.Group(); boat.name = "survey-boat";
  { const hullM = new THREE.MeshStandardMaterial({ color: 0x2d3a46, roughness: .6, metalness: .2 }), wht = new THREE.MeshStandardMaterial({ color: 0xe8e6df, roughness: .55 });
    const hs = new THREE.Shape(); hs.moveTo(-3.2, -.9); hs.lineTo(2.6, -.9); hs.quadraticCurveTo(4.2, 0, 2.6, .9); hs.lineTo(-3.2, .9); hs.quadraticCurveTo(-3.5, 0, -3.2, -.9);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: .9, bevelEnabled: true, bevelThickness: .15, bevelSize: .12, bevelSegments: 2 }); hg.rotateX(-Math.PI / 2); hg.translate(0, -.55, 0);
    boat.add(noRay(new THREE.Mesh(hg, hullM)));
    const cab = noRay(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.4), wht)); cab.position.set(-.6, .9, 0); boat.add(cab);
    const ms = noRay(new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 2, 5), metal)); ms.position.set(-.4, 2.4, 0); boat.add(ms);
    const dm = noRay(new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), wht)); dm.position.set(-.4, 3.45, 0); boat.add(dm);
    const fr2 = noRay(new THREE.Mesh(new THREE.BoxGeometry(.1, .9, .1), metal)); fr2.position.set(-2.8, .7, 0); fr2.rotation.z = .5; boat.add(fr2);   /* 船尾の測る腕（ソナーを吊る） */
    boat.scale.setScalar(.9); G.add(boat); }
  const BP = t => { const a = t * .012, rx = 64, rz = 56; return [Math.cos(a) * rx + 4, Math.sin(a) * rz - 2, Math.atan2(Math.cos(a) * rz, -Math.sin(a) * rx)]; };
  { const [bx, bz, br] = BP(40); boat.position.set(bx, SEA + .2, bz); boat.rotation.y = br; }
  /* 12-09 本人：夜の版（月・港の灯り・研究所の窓）を地図の上の小さな切りかえで。既定は昼 */
  const NIGHT = { on: false, saved: null, extra: new THREE.Group() }; NIGHT.extra.visible = false; G.add(NIGHT.extra);
  { const warm = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false }), moon = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 14), new THREE.MeshBasicMaterial({ color: 0xf2efe4, fog: false, toneMapped: false }));
    moon.position.set(-140, 120, -260); NIGHT.extra.add(noRay(moon));
    const lamp = (x, z, h) => { const y = HN(x, z); const l = noRay(new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), warm)); l.position.set(x, y + h, z); NIGHT.extra.add(l); };
    const pp = Z2 && Z2.P ? Z2.P : {}; if (pp.port) for (let i = 0; i < 4; i++) lamp(pp.port[0] - 2 + i * 1.6, pp.port[1] + (i % 2) * 1.2, 3.2);
    if (pp.lab) for (let i = 0; i < 3; i++) { const w = noRay(new THREE.Mesh(new THREE.PlaneGeometry(.7, .9), warm)); w.position.set(pp.lab[0] - 1 + i, HN(pp.lab[0], pp.lab[1]) + 3 + (i % 2) * 1.6, pp.lab[1] + 2.3); NIGHT.extra.add(w); }
    if (pp.town) for (let i = 0; i < 5; i++) lamp(pp.town[0] + (rnd(i, 81) - .5) * 14, pp.town[1] + (rnd(i, 82) - .5) * 12, 2.6); }
  /* 夜：研究所と港に暖かい明かり（窓からこぼれる光。地図でも分かる程度・2 灯だけ） */
  { const sp = (Q.SP || []).find(o => o.id === "lab"); const pp = Z2 && Z2.P ? Z2.P : {}; const L = sp ? [sp.x, sp.z] : pp.lab;
    if (L) { const pl = new THREE.PointLight(0xffc488, 60, 22, 1.6); pl.position.set(L[0], HN(L[0], L[1]) + 4, L[1]); pl.userData.nI = 320; pl.intensity = 0; G.add(pl);
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .4, rr = 3.6, w = noRay(new THREE.Mesh(new THREE.SphereGeometry(.42, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd49a, toneMapped: false }))); w.position.set(L[0] + Math.cos(a) * rr, HN(L[0], L[1]) + 3.4 + (i % 2) * 1.8, L[1] + Math.sin(a) * rr); NIGHT.extra.add(w); } }
    if (pp.port) { const pl = new THREE.PointLight(0xffc488, 40, 18, 1.6); pl.position.set(pp.port[0], HN(pp.port[0], pp.port[1]) + 4, pp.port[1]); pl.userData.nI = 200; pl.intensity = 0; G.add(pl); } }
  /* 夜：湖と川の水面を夜の暗さに（同じ形の薄い影を重ねる） */
  const wDM = new THREE.MeshBasicMaterial({ color: 0x01040a, transparent: true, opacity: .66, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: false });
  let wOv = null; const mkOv = () => { const wDim = []; S.traverse(o => { if (o.isMesh && o.renderOrder === 3 && o.geometry && o.parent && o.material !== wDM) wDim.push(o); });
  wOv = wDim.map(o => { const m = noRay(new THREE.Mesh(o.geometry, wDM)); m.position.copy(o.position); m.position.y += .12; m.rotation.copy(o.rotation); m.scale.copy(o.scale); m.renderOrder = 4; m.visible = false; o.parent.add(m); return m; }); };
  NIGHT.set = v => { const k = Math.max(0, Math.min(1, +v)), L_ = (a, b) => a + (b - a) * k, on = k > .5; NIGHT.k = k; NIGHT.on = on; if (window.__GU && window.__GU.uNt) window.__GU.uNt.value = k;   /* 12-10 本人「スライダーで時間を操作」：昼(0)〜夜(1)をなめらかに混ぜる */ if (!NIGHT.rd) { NIGHT.rd = []; S.traverse(o => { if (o.isMesh && o.userData.road && o.material && o.material.color && !NIGHT.rd.some(e => e[0] === o.material)) NIGHT.rd.push([o.material, o.material.color.clone()]); }); } NIGHT.rd.forEach(([m, c]) => m.color.copy(c).multiplyScalar(L_(1, .3)));   /* 12-09 夜：湖の北西と南の川筋の灰色の帯＝道の面が夜も明るいままだった */ NIGHT.extra.visible = on; if (!wOv) mkOv(); wDM.opacity = .66 * k; wOv.forEach(m => m.visible = k > .02); G.children.forEach(o => { if (o.isLight && o.userData.nI != null) o.intensity = o.userData.nI * k; });
    if (!NIGHT.saved) { NIGHT.saved = []; S.traverse(o => { if (o.isLight && o.userData.nI == null) NIGHT.saved.push([o, o.intensity, o.color.clone()]); }); NIGHT.exp = Q.R ? Q.R.toneMappingExposure : 1; NIGHT.env = S.environmentIntensity ?? 1; }
    NIGHT.saved.forEach(([o, i, c]) => { o.intensity = i * L_(1, o.isAmbientLight || o.isHemisphereLight ? .3 : .12); o.color.copy(c).lerp(NIGHT.blue || (NIGHT.blue = new THREE.Color(0x8ea6d8)), .6 * k); });
    if (!NIGHT.mats) { NIGHT.mats = []; S.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m && m.envMapIntensity != null && !NIGHT.mats.some(e => e[0] === m)) NIGHT.mats.push([m, m.envMapIntensity, m.roughness]); }); }); } NIGHT.mats.forEach(([m, e, r]) => { m.envMapIntensity = e * L_(1, .15); });   /* 夜は空の映りこみを抑える（湖のまわりの濡れた地面が白く光っていた） */ if (Q.R) Q.R.toneMappingExposure = NIGHT.exp * L_(1, .42); S.environmentIntensity = NIGHT.env * L_(1, .3); document.documentElement.classList.toggle("night", on); document.documentElement.style.setProperty("--nk", k.toFixed(3)); };
  if (window.__FLOAT) { const w = document.createElement("label"); w.id = "tNight"; w.innerHTML = '<span>朝</span><input type="range" min="0" max="1" step="0.005" value="0.333" aria-label="島の時間（朝・昼・夕・夜）"><span>夜</span>'; const r = w.querySelector("input"); let raf = 0;
    /* 12-10 本人：朝(0)〜昼(1/3・初め)〜夕(2/3)〜夜(1)。暗さは NIGHT の混ぜ、朝夕の色は --wk の暖かさ */ const ap = () => { raf = 0; const t = +r.value, cl = x => Math.max(0, Math.min(1, x)), nk = t > .667 ? cl((t - .667) / .333) : t < .333 ? cl((.333 - t) / .333) * .2 : 0, wk = t < .333 ? cl((.333 - t) / .333) : t < .667 ? cl((t - .4) / .267) : cl(1 - (t - .667) / .333 * 1.4); NIGHT.set(nk); document.documentElement.style.setProperty("--wk", wk.toFixed(3)); r.style.setProperty("--p", (t * 100) + "%"); }; r.style.setProperty("--p", "33.3%"); r.addEventListener("input", e => { e.stopPropagation(); if (!raf) raf = requestAnimationFrame(ap); }); ["pointerdown", "click"].forEach(t => w.addEventListener(t, e => e.stopPropagation()));
    const st = document.createElement("style"); st.textContent = '#tNight{position:fixed;top:14px;right:14px;z-index:32;display:flex;align-items:center;gap:10px;color:#eef6f8;font:13px "Shippori Mincho",serif;letter-spacing:.12em;text-shadow:0 0 3px rgba(0,8,12,.95);opacity:0;transition:opacity 1.4s;user-select:none}html.ready #tNight{opacity:1}#tNight input{-webkit-appearance:none;appearance:none;width:120px;height:44px;margin:0;background:transparent;cursor:pointer;--p:0%}#tNight input::-webkit-slider-runnable-track{height:2px;border-radius:1px;background:linear-gradient(90deg,rgba(238,246,248,.95) var(--p),rgba(200,236,246,.35) var(--p))}#tNight input::-moz-range-track{height:2px;background:rgba(200,236,246,.35)}#tNight input::-moz-range-progress{height:2px;background:rgba(238,246,248,.95)}#tNight input::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-6px;border-radius:50%;background:#eef6f8;box-shadow:0 0 0 4px rgba(200,236,246,.18),0 0 8px rgba(0,8,12,.6)}#tNight input::-moz-range-thumb{width:14px;height:14px;border:0;border-radius:50%;background:#eef6f8}#tNight input:focus-visible{outline:1px solid rgba(200,236,246,.8);outline-offset:2px}@media (max-width:420px){#tNight input{width:96px}}#moon{position:fixed;top:7%;left:13%;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 42% 40%,#f6f2e6 0,#e9e3d2 55%,#d6cfbd 100%);box-shadow:0 0 18px 4px rgba(230,226,210,.22);opacity:max(0,calc((var(--nk,0) - .5) * 1.7));pointer-events:none;z-index:2}html.float #c{filter:brightness(calc(.92 - .26 * var(--nk,0))) saturate(calc(.92 - .28 * var(--nk,0) + .12 * var(--wk,0))) sepia(calc(.28 * var(--wk,0))) hue-rotate(calc(-8deg * var(--wk,0)))!important}';
    document.head.appendChild(st); document.body.appendChild(w); const mo = document.createElement("div"); mo.id = "moon"; mo.setAttribute("aria-hidden", "true"); document.body.appendChild(mo); }
  /* 12-09 夜の湖：蛍が一匹ずつ、少しずつずれて光る（控えめ・小さな点・水辺の低い所だけ） */
  { const LK = window.__Z2 && window.__Z2.LAKE; if (LK) { const FF = []; const fm = () => new THREE.MeshBasicMaterial({ color: 0xd8f08a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + (rnd(i, 771) - .5) * .5, r = 1.02 + rnd(i, 772) * .22, ex = Math.cos(a) * LK.a * r, ez = Math.sin(a) * LK.b * r, c = Math.cos(LK.rot), sn = Math.sin(LK.rot);
        const x = LK.x + ex * c - ez * sn, z = LK.z + ex * sn + ez * c, y = Math.max(HN(x, z), LK.lvl) + .4 + rnd(i, 773) * .9;
        const m = noRay(new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 4), fm())); m.position.set(x, y, z); m.userData.ff = [rnd(i, 774) * 9, 3.5 + rnd(i, 775) * 3, x, y, z]; NIGHT.extra.add(m); FF.push(m); }
      const t0 = performance.now(); (function ffTick() { requestAnimationFrame(ffTick); if (!NIGHT.on) return; const t = (performance.now() - t0) / 1000;
        FF.forEach(m => { const [ph, per, x, y, z] = m.userData.ff, u = ((t + ph) % per) / per, f = u < .18 ? Math.sin(u / .18 * Math.PI) : 0; m.material.opacity = f * .85; m.position.set(x + Math.sin(t * .3 + ph) * .25, y + Math.sin(t * .4 + ph * 2) * .12, z + Math.cos(t * .27 + ph) * .25); }); })(); } }
  /* 12-09 夜明け前（夜の版）の柳の水辺：記録にない微かな音が鳴る。音は合成（自然の音を名のらない）。押すと消える */
  { let ac = null, nd = null, done = new Set();
    const stop = () => { if (!nd) return; const t = ac.currentTime; nd.g.gain.cancelScheduledValues(t); nd.g.gain.setValueAtTime(nd.g.gain.value, t); nd.g.gain.linearRampToValueAtTime(0, t + .6); const o = nd; nd = null; setTimeout(() => { try { o.s.forEach(x => x.stop()); } catch (e) {} }, 800); };
    const play = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { return; } const t = ac.currentTime, g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
      const s = [196, 293.7, 392.4].map((f, i) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = "sine"; o.frequency.value = f; o.detune.value = (i - 1) * 7; og.gain.value = [.5, .25, .12][i]; o.connect(og).connect(g); o.start(t); return o; });
      g.gain.linearRampToValueAtTime(.035, t + 4); g.gain.linearRampToValueAtTime(.02, t + 12); g.gain.linearRampToValueAtTime(0, t + 18); nd = { g, s }; setTimeout(() => { if (nd && nd.g === g) stop(); }, 18500); };
    addEventListener("pointerdown", stop, true);
    setInterval(() => { const W = window.__walk, WL = window.__willows; if (!NIGHT.on || !W || !W.on || !WL || nd) return; const p = Q.cam.position;
      WL.forEach((w, i) => { if (done.has(i)) return; if (Math.hypot(p.x - w[0], p.z - w[2]) < 7) { done.add(i); play(); } }); }, 700); }
  window.__night = NIGHT;
  if (!Q.RM) { const t0 = performance.now() / 1000; const step = () => { const t = (window.__vt ?? performance.now() / 1000) - t0; { const [bx, bz, br] = BP(t + 40); boat.position.set(bx, SEA + .2 + Math.sin(t * .8) * .08, bz); boat.rotation.set(Math.sin(t * .9) * .03, br, Math.sin(t * .7) * .04); } buoys.forEach((b, i) => { b.position.y = SEA + .15 + Math.sin(t * .9 + i * 2) * .12; b.rotation.set(Math.sin(t * .7 + i) * .06, 0, Math.cos(t * .8 + i) * .06); }); fu.t.value = t; if (window.__GU) window.__GU.uT.value = t; led.emissiveIntensity = .6 + .3 * (Math.sin(t * 1.3) * .5 + .5); requestAnimationFrame(step); }; step(); }
}
