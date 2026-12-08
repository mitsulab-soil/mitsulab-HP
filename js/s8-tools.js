/* © mitsulab. HP「02 開発 ① 道具」：森の空き地で、碧が道具を選んで試す 3D の場面（2026-12-08 本人「画面上でためすのは面白くない。3d で碧が道具を選択して試せるように」）。
   選ぶ → 碧が手に取って試す → 本物の道具へ、の一手ずつ。見え方の変化は確かめた事実にもとづく模式（誇張しない）。
   画面に入る手前で読みはじめ（碧 2 MB・道具の 3D は各 10〜190 KB）、画面の外では描かない。背景は透過（氷川の 3D の上）。 */
import * as THREE from 'three';
const box = document.getElementById('s8Stage');
if (box) {
  const EN = () => document.documentElement.getAttribute('data-lang') === 'en';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = p => new URL(p, import.meta.url).href;
  /* 道具（公開中の Qualia/sight＝x/02 の道具だけ） */
  const T = [
    { id: 'sight', ja: '視覚', en: 'Sight', s: 'ミツバチの目（紫外・青・緑）の模式。花の中心に、蜜のありかの印が浮かぶ。', se: 'A model of a honeybee’s eye (UV, blue, green): nectar guides appear at the heart of each flower.' },
    { id: 'hear', ja: '聴覚', en: 'Hearing', s: 'コウモリの声を、時間 10 倍・高さ 1/10 にして鳴らす模式。', se: 'A bat’s call played 10× slower and 1/10 the pitch, as a model.' },
    { id: 'time', ja: '時間感覚', en: 'Time sense', s: 'ハエの目の 1 秒の刻み（人の約 4 倍）で見ると、落ち葉がゆっくりになる。', se: 'Through a fly’s slicing of a second (about 4× ours), falling leaves slow down.' },
    { id: 'magnet', ja: '磁力覚', en: 'Magnetoreception', s: '感じない地磁気の向きを重ねる。磁北は真北から西へ約 7.5°、線は地面へ約 49° で沈む。', se: 'The unfelt geomagnetic field: magnetic north about 7.5° west of true north, lines dipping about 49° into the ground.' },
    { id: 'kigo', ja: '季語', en: 'Kigo', s: 'いまの季節の言葉を一つ置くと、目を向ける先が変わる。', se: 'Set one seasonal word, and where your eyes go changes.' },
    { id: 'civil', ja: '工学の目', en: 'Builder’s eye', s: '道や庭をつくる人の目で、等高線と水の流れる向きを浮かびあがらせる。', se: 'With a builder’s eye: contour lines and the way water runs.' }
  ];
  const mo = new Date().getMonth() + 1;
  const KIGO = mo >= 11 || mo <= 2 ? ['落葉', 'おちば', 'Fallen leaves'] : mo <= 5 ? ['木の芽', 'このめ', 'Buds'] : mo <= 8 ? ['緑陰', 'りょくいん', 'Green shade'] : ['木の実', 'このみ', 'Tree nuts'];
  /* 見た目（背景なし・灰の板なし） */
  const css = document.createElement('style');
  css.textContent = `#s8Stage{position:relative;margin:1.2em auto 2.4em;max-width:980px}
#s8Stage .ts-cv{display:block;width:100%;aspect-ratio:16/9;touch-action:pan-y;cursor:default;outline:none;-webkit-mask-image:radial-gradient(ellipse 62% 60% at 50% 52%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 62% 60% at 50% 52%,#000 62%,transparent 100%)}
#s8Stage .ts-row{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 6px;margin:.4em 0 0;padding:0;list-style:none}
#s8Stage .ts-row button{min-height:44px;min-width:44px;padding:0 .8em;background:none;border:0;border-bottom:1px solid transparent;color:rgba(232,244,250,.82);font:inherit;font-size:14px;letter-spacing:.04em;cursor:pointer;text-shadow:0 1px 6px rgba(0,0,0,.7)}
#s8Stage .ts-row button[aria-pressed=true]{color:#fff;border-bottom-color:rgba(196,226,242,.85)}
#s8Stage .ts-row button:focus-visible{outline:1px solid rgba(196,226,242,.8)}
#top #s8Stage .ts-say{text-align:center!important;min-height:4.2em;margin:.8em auto 0;max-width:34em;text-align:center;font-size:15px;line-height:1.9;color:#f2f8fb;text-shadow:0 1px 8px rgba(0,0,0,.8);opacity:0;transition:opacity .5s}
#top #s8Stage .ts-say.on{opacity:1}
#s8Stage .ts-say a{display:inline-block;min-height:44px;line-height:44px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(196,226,242,.7);font-family:"Shippori Mincho",serif;letter-spacing:.06em}
@media(max-width:759px){#s8Stage .ts-cv{aspect-ratio:4/5}#s8Stage .ts-row button{font-size:13px;padding:0 .55em}#s8Stage .ts-say{font-size:14px}}`;
  document.head.appendChild(css);
  const cv = document.createElement('canvas'); cv.className = 'ts-cv'; cv.setAttribute('role', 'img');
  const row = document.createElement('div'); row.className = 'ts-row'; row.setAttribute('role', 'group');
  const say = document.createElement('p'); say.className = 'ts-say'; say.setAttribute('aria-live', 'polite');
  box.append(cv, row, say);
  const btns = T.map(t => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('translate', 'no'); b.textContent = 'Qualia/' + t.id; b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(t.id); row.appendChild(b); return b; });
  const lang = () => { cv.setAttribute('aria-label', EN() ? 'Aoi in a forest clearing with the tools. Choose one and she tries it.' : '森の空き地で、碧が道具を試す 3D。道具を選ぶと碧が試す。'); row.setAttribute('aria-label', EN() ? 'Choose a tool' : '道具を選ぶ'); if (cur) caption(cur); };
  new MutationObserver(lang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  let cur = null, started = false, ready = false, vis = false;
  function caption(t) { const en = EN(); say.innerHTML = ''; say.append(document.createTextNode((en ? t.se : t.s) + ' ')); const a = document.createElement('a'); a.href = 'x/02/?lens=' + t.id; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('translate', 'no'); a.textContent = 'Qualia/' + t.id + (en ? ' — open →' : ' をひらく →'); say.append(a); say.classList.add('on'); }
  lang();

  /* ---- 3D ---- */
  const SP = () => innerWidth < 760;
  let R, S, cam, clock, AV, AVroot, tools = {}, fx = {}, env = [], leaves, grass, bat, rings = [], kigoS, mag, civ, flowerCs = [];
  let tw = 1, actx = null, batT = 0, pickT = -1, picked = null;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function mat(c, uv, o = {}) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o }); m.userData.c = m.color.clone(); m.userData.uv = uv; env.push(m); return m; }
  const wob = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  function build() {
    R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.setClearColor(0, 0); R.outputColorSpace = THREE.SRGBColorSpace;
    S = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 60); clock = new THREE.Clock();
    S.add(new THREE.HemisphereLight(0xdcefff, 0x3a3020, 1.35)); const sun = new THREE.DirectionalLight(0xfff1dc, 1.9); sun.position.set(2.5, 4, 3); S.add(sun);
    const rim = new THREE.DirectionalLight(0x9fd8ee, .7); rim.position.set(-3, 2.5, -2.5); S.add(rim);
    /* 地面：ゆるい斜面（右へ下る 5%）。縁は透けて氷川の景色に溶ける */
    const gg = new THREE.CircleGeometry(4.2, 72, 0, Math.PI * 2); gg.rotateX(-Math.PI / 2);
    const gp = gg.attributes.position, ga = new Float32Array(gp.count);
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z); gp.setY(i, -.05 * x + .015 * Math.sin(x * 2.1 + z * 1.7)); ga[i] = 1 - THREE.MathUtils.smoothstep(r, 2.4, 4.2); }
    gg.setAttribute('aA', new THREE.BufferAttribute(ga, 1)); gg.computeVertexNormals();
    const gm = mat(0x3d4a2a, .03, { transparent: true, depthWrite: false });
    gm.onBeforeCompile = s => { s.vertexShader = 'attribute float aA; varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA;'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= vA;'); };
    const ground = new THREE.Mesh(gg, gm); ground.renderOrder = -1; S.add(ground);
    const gy = (x, z) => -.05 * x + .015 * Math.sin(x * 2.1 + z * 1.7);
    /* 幹：空き地の縁に。まっすぐにしない（傾き・太さの不ぞろい） */
    const bark = mat(0x4a3a2c, .04, { roughness: 1 });
    if (0) [[-2.6, -1.8, .16], [-1.4, -2.9, .12], [.6, -3.2, .2], [2.1, -2.4, .14], [3.1, -.9, .11], [-3.2, -.2, .13], [1.6, -3.6, .1]].forEach(([x, z, r]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r * 1.15, 7, 9, 4), bark); const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + .06 * Math.sin(a * 3 + y * 1.3); p.setX(i, p.getX(i) * k + .03 * Math.sin(y * .9)); p.setZ(i, p.getZ(i) * k); }
      m.geometry.computeVertexNormals(); m.position.set(x, gy(x, z) + 3.4, z); m.rotation.set((wob() - .5) * .06, wob() * 3, (wob() - .5) * .07); S.add(m); });
    /* 草：まとめて一度に描く */
    const N = SP() ? 160 : 300, bl = new THREE.ConeGeometry(.012, .2, 3); bl.translate(0, .1, 0);
    grass = new THREE.InstancedMesh(bl, mat(0x4f6b2c, .05), N); grass.userData.p = [];
    for (let i = 0; i < N; i++) { const a = wob() * 6.283, r = .5 + Math.sqrt(wob()) * 3; const x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - .2; grass.userData.p.push([x, gy(x, z), z, .6 + wob() * .9, wob() * 6]); }
    S.add(grass);
    /* 花：黄の花びらは紫外を返し、中心は紫外を吸う（蜂の目の「蜜標」）。キンポウゲやヒマワリなどで知られる */
    const petG = new THREE.SphereGeometry(.035, 8, 6); petG.scale(1, .25, .55); petG.translate(0, 0, .04);
    const pet = mat(0xf0cf2a, .7, { roughness: .6 }), cen = mat(0xe3b51c, 0, { roughness: .7 }), stem = mat(0x4d6a2a, .05);
    [[-.9, .9], [-.5, 1.5], [.4, 1.25], [1.0, .75], [1.55, 1.6], [-1.5, 1.2], [.05, 1.95], [-1.1, 2.1], [2.0, .5]].forEach(([x, z], k) => {
      const f = new THREE.Group(), h = .16 + (k % 3) * .04; f.position.set(x, gy(x, z), z);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(.005, .007, h, 4), stem); st.position.y = h / 2; f.add(st);
      const hd = new THREE.Group(); hd.position.y = h; hd.rotation.x = -.5; f.add(hd);
      for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(petG, pet); p.rotation.y = i * Math.PI / 4 + (wob() - .5) * .2; hd.add(p); }
      const c = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 6), cen); c.scale.y = .5; hd.add(c); flowerCs.push(c); S.add(f); });
    /* 小石：角を丸めて不ぞろいに */
    const stoneM = mat(0x6d685c, .08, { roughness: .95 });
    [[1.3, 1.9, .09], [-1.9, .6, .12], [2.4, -.3, .07], [-.3, 2.5, .06]].forEach(([x, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (wob() - .5) * .3), p.getY(i) * .55, p.getZ(i) * (1 + (wob() - .5) * .3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, stoneM); m.position.set(x, gy(x, z) + r * .2, z); S.add(m); });
    /* 落ち葉：まとめて描く */
    const LN = SP() ? 26 : 44, lg = new THREE.PlaneGeometry(.05, .035); leaves = new THREE.InstancedMesh(lg, mat(0xb07a2a, .05, { side: THREE.DoubleSide }), LN); leaves.userData.p = [];
    for (let i = 0; i < LN; i++) leaves.userData.p.push({ x: (wob() - .5) * 6, z: -2.6 + wob() * 4, y: wob() * 4, v: .18 + wob() * .14, w: wob() * 6, s: .7 + wob() * .6 });
    S.add(leaves);
    /* コウモリ（聴覚のときだけ）：黒い翼の小さな影 */
    bat = new THREE.Group(); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .14, .01, -.03, .05, 0, .06], 3)); wg.computeVertexNormals();
    const bm = new THREE.MeshBasicMaterial({ color: 0x15110e, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const wl = new THREE.Mesh(wg, bm), wr = new THREE.Mesh(wg, bm); wr.scale.x = -1; const bd = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 5), bm); bd.scale.z = 1.6; bat.add(wl, wr, bd); bat.userData = { wl, wr, bm }; S.add(bat);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 64), new THREE.MeshBasicMaterial({ color: 0xbfe6f5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.userData.t = -1; S.add(r); rings.push(r); }
    /* 磁力覚：磁北の向き（真北＝奥から西へ 7.5°）と、地面へ 49° で沈む線 */
    mag = new THREE.Group(); const lm = new THREE.LineBasicMaterial({ color: 0xa9e3f5, transparent: true, opacity: 0 });
    for (let i = -3; i <= 3; i++) for (const z0 of [-1.6, .4]) { const ze = z0 + (i % 2) * .35, pts = []; for (let k = 0; k <= 10; k++) { const d = k * .08; pts.push(new THREE.Vector3(i * .42, d * Math.tan(49 * Math.PI / 180) + .01, ze + d)); } mag.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
    const ar = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 4), new THREE.MeshBasicMaterial({ color: 0xd8f2fb, transparent: true, opacity: 0 })); ar.rotation.x = -Math.PI / 2; ar.position.set(0, .05, -1.3); mag.add(ar);
    mag.rotation.y = 7.5 * Math.PI / 180; mag.userData = { lm, am: ar.material }; S.add(mag);
    /* 工学の目：等高線（10 cm ごと）と水の向き（斜面を下る） */
    civ = new THREE.Group(); const cm = new THREE.LineBasicMaterial({ color: 0xe9d9a8, transparent: true, opacity: 0 });
    for (let h = -.15; h <= .151; h += .05) { const pts = []; for (let z = -2.4; z <= 2.4; z += .1) { let x = -h / .05; for (let j = 0; j < 3; j++) x = -(h - .015 * Math.sin(x * 2.1 + z * 1.7)) / .05; if (Math.hypot(x, z) < 3.2) pts.push(new THREE.Vector3(x, gy(x, z) + .012, z)); } if (pts.length > 2) civ.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cm)); }
    const am = new THREE.MeshBasicMaterial({ color: 0x9fd6ef, transparent: true, opacity: 0 }); civ.userData = { cm, am, ar: [] };
    for (const [x, z] of [[-1.6, .9], [-.6, 1.7], [.7, 1.5], [1.5, .3], [-1.2, -.6], [.9, -.9]]) { const a = new THREE.Mesh(new THREE.ConeGeometry(.03, .12, 3), am); a.rotation.z = -Math.PI / 2; a.position.set(x, gy(x, z) + .03, z); a.userData.x0 = x; civ.add(a); civ.userData.ar.push(a); }
    S.add(civ);
    /* 季語：景色の上に縦書きで一つ */
    { const c = document.createElement('canvas'); c.width = 128; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = '500 92px "Shippori Mincho", "Hiragino Mincho ProN", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; [...KIGO[0]].forEach((ch, i, a) => g.fillText(ch, 64, 192 + (i - (a.length - 1) / 2) * 104));
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; kigoS = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false })); kigoS.scale.set(.32, .96, 1); kigoS.position.set(-1.25, 1.55, .3); S.add(kigoS); }
    size(); new ResizeObserver(size).observe(cv);
    cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; cv.style.cursor = hit(e) ? 'pointer' : 'default'; });
    cv.addEventListener('click', e => { const t = hit(e); if (t) pick(t); });
  }
  function hit(e) { const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam); const o = Object.values(tools).map(t => t.hitbox); const h = ray.intersectObjects(o, false)[0]; return h && h.object.userData.id; }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; if (w / h < 1) { cam.fov = 34; cam.position.set(0, 1.4, 4.6); cam.lookAt(0, .9, .2); } else { cam.fov = 30; cam.position.set(0, 1.35, 3.7); cam.lookAt(0, .95, 0); } cam.updateProjectionMatrix(); layout(); }
  /* 道具の置き場：碧の前に弧を描いて浮かぶ（スマホは二段） */
  function slot(i) { const n = T.length; if (cam.aspect < 1) { const r = i < 3 ? 0 : 1, c = i % 3; return new THREE.Vector3((c - 1) * .62, r ? .42 : .78, .95 + (r ? .35 : 0)); } const a = (i - (n - 1) / 2) * .3; return new THREE.Vector3(Math.sin(a) * 1.35, .78 + Math.cos(a * 2) * .04, .7 + Math.cos(a) * .45 - .3); }
  function layout() { T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); }); }
  async function load() {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    /* 道具を先に（小さい）。そろったら見せる */
    await Promise.all(T.map(async (t, i) => { try { const g = await L.loadAsync(U('../x/02/qlens/p-tools/' + t.id + '.glb')); const m = g.scene; const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = .34 / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc));
      const grp = new THREE.Group(); grp.add(m); const hb = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hb.userData.id = t.id; grp.add(hb);
      const home = slot(i); grp.position.copy(home); S.add(grp); tools[t.id] = { g: grp, home, hitbox: hb, ph: i * 1.3, k: 0 }; } catch (e) { console.warn('道具の 3D', t.id, e?.message || e); } }));
    ready = true;
    /* 碧（共通の aoi.vrm と AoiMotion） */
    try {
      const [V, { AoiMotion }, buf] = await Promise.all([import('@pixiv/three-vrm'), import(U('../x/02/kit/aoi_motion.js')), fetch(U('../x/02/assets/aoi/aoi.vrm')).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]);
      L.register(p => new V.VRMLoaderPlugin(p)); const g = await L.parseAsync(buf, ''), v = g.userData.vrm;
      V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(v);
      v.scene.traverse(o => { o.frustumCulled = false; }); v.humanoid.resetNormalizedPose(); v.update(0); v.scene.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(v.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; v.scene.scale.setScalar(sc); v.scene.position.y = -bx.min.y * sc;
      AVroot = new THREE.Group(); AVroot.add(v.scene); S.add(AVroot);
      AV = new AoiMotion(v, { root: AVroot, reducedMotion: RM, wind: .3, startCalm: 1, posture: 'natural', uprightWeight: .25, faceLight: .5, groundAt: (x, z) => -.05 * x + .015 * Math.sin(x * 2.1 + z * 1.7) });
      AV.place(-.15, -.35, 0); try { R.compileAsync && await R.compileAsync(S, cam); } catch (e) { }
    } catch (e) { console.warn('碧の姿を読み込めませんでした', e?.message ?? e); }
  }
  /* 選ぶ → 碧が見て、指し、道具が手もとへ → 試す */
  function pick(id) {
    const t = T.find(x => x.id === id); if (!t) return; if (!started) boot();
    btns.forEach((b, i) => b.setAttribute('aria-pressed', T[i].id === id ? 'true' : 'false'));
    cur = t; picked = id; pickT = clock ? clock.getElapsedTime() : 0; say.classList.remove('on');
    const o = tools[id]; if (AV && o) { AV.point(o.g.position, 1.4); AV.lookAt(o.g); AV.express('warm', .7, 3); }
    if (id === 'hear') beep(); else stopBeep();
  }
  /* 聴覚：アブラコウモリの FM の声（約 80→45 kHz・数 ms）を、時間 10 倍・高さ 1/10 で（約 8→4.5 kHz・約 40 ms）。押したときだけ鳴る */
  let beepTimer = 0;
  function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; } clearInterval(beepTimer); let n = 0; const one = () => { if (picked !== 'hear' || n++ > 24) { clearInterval(beepTimer); return; } const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(8000, t0); o.frequency.exponentialRampToValueAtTime(4500, t0 + .04); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .004); g.gain.exponentialRampToValueAtTime(.001, t0 + .05); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + .06); batT = 0; const r = rings.find(r => r.userData.t < 0) || rings[0]; r.userData.t = 0; r.position.copy(bat.position); }; setTimeout(() => { one(); beepTimer = setInterval(one, 1000); }, 1600); }
  function stopBeep() { clearInterval(beepTimer); }
  const tmp = new THREE.Vector3(), HOLD = new THREE.Vector3(.28, 1.12, .12), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  let wt = 0, last = 0;
  function frame() {
    if (!vis || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    const now = clock.getElapsedTime(), dt0 = Math.min(.05, now - last); last = now; const since = now - pickT;
    const on = id => picked === id && since > 1.5 ? 1 : 0;
    for (const t of T) { fx[t.id] = (fx[t.id] || 0) + (on(t.id) - (fx[t.id] || 0)) * Math.min(1, dt0 * 2.2); }
    tw += ((picked === 'time' && since > 1.5 ? .25 : 1) - tw) * Math.min(1, dt0 * 2); const dt = dt0 * tw; wt += dt;
    /* 道具：浮かぶ／選んだものは碧の手もとへ */
    for (const t of T) { const o = tools[t.id]; if (!o) continue; const sel = picked === t.id && since > .55; o.k += ((sel ? 1 : 0) - o.k) * Math.min(1, dt0 * 2.6);
      const hold = tmp.copy(HOLD); if (AV) hold.add(AV.pos);
      const bob = RM ? 0 : Math.sin(wt * 1.1 + o.ph) * .025; o.g.position.lerpVectors(o.home, hold, THREE.MathUtils.smootherstep(o.k, 0, 1)); o.g.position.y += bob * (1 - o.k);
      o.g.rotation.y = RM ? .4 : wt * (.26 - o.k * .2) + o.ph; o.g.scale.setScalar(1 - .15 * o.k); }
    if (AV && picked && since > 1.6 && since < 1.7) { const target = { sight: flowerCs[2], hear: bat, time: leaves, magnet: mag.children[mag.children.length - 1], kigo: kigoS, civil: civ.userData.ar[2] }[picked]; if (target) AV.lookAt(target); }
    /* 視覚（蜂の目の模式）：蜂の三色（紫外・青・緑）を、見える色に移す＝紫外→青、青→緑、緑→赤 */
    const k = fx.sight || 0; for (const m of env) { const c = m.userData.c, u = m.userData.uv; m.color.setRGB(c.r + (c.g * .95 - c.r) * k, c.g + (c.b - c.g) * k, c.b + (u - c.b) * k); }
    for (const c of flowerCs) c.scale.setScalar(1 + .25 * k), c.scale.y = .5;
    /* 草と落ち葉（時間感覚で遅くなる） */
    { const P = grass.userData.p; for (let i = 0; i < P.length; i++) { const [x, y, z, s, ph] = P[i]; e3.set(RM ? 0 : Math.sin(wt * 1.3 + ph) * .08, ph, RM ? 0 : Math.cos(wt * 1.1 + ph) * .05); m4.compose(tmp.set(x, y, z), q.setFromEuler(e3), one.clone().setScalar(s)); grass.setMatrixAt(i, m4); } grass.instanceMatrix.needsUpdate = true; }
    { const P = leaves.userData.p; for (let i = 0; i < P.length; i++) { const p = P[i]; if (!RM) { p.y -= p.v * dt; if (p.y < -.05) { p.y = 3.6 + wob(); p.x = (wob() - .5) * 6; } } const y = Math.max(p.y, -.05 * p.x + .01); e3.set(wt * 2 + p.w, p.w, Math.sin(wt * 1.7 + p.w) * .9); m4.compose(tmp.set(p.x + Math.sin(wt * .9 + p.w) * .18, y, p.z), q.setFromEuler(e3), one.clone().setScalar(p.s * (1 + (fx.kigo || 0) * .35))); leaves.setMatrixAt(i, m4); } leaves.instanceMatrix.needsUpdate = true; }
    /* 聴覚：コウモリと、声の輪 */
    { const a = Math.max(fx.hear || 0, 0); bat.userData.bm.opacity = a; bat.visible = a > .01; batT += dt; bat.position.set(Math.cos(wt * .7) * 1.6 + .3, 2.15 + Math.sin(wt * 1.3) * .15, -1 + Math.sin(wt * .7) * .8); bat.rotation.y = -wt * .7; const f = Math.sin(wt * 18) * .6; bat.userData.wl.rotation.z = f; bat.userData.wr.rotation.z = -f;
      for (const r of rings) { if (r.userData.t < 0) { r.material.opacity = 0; continue; } r.userData.t += dt0; const s = .05 + r.userData.t * 1.6; r.scale.setScalar(s); r.lookAt(cam.position); r.material.opacity = Math.max(0, .55 * (1 - r.userData.t / 1.2)) * a; if (r.userData.t > 1.2) r.userData.t = -1; } }
    mag.userData.lm.opacity = (fx.magnet || 0) * .7; mag.userData.am.opacity = fx.magnet || 0; mag.visible = (fx.magnet || 0) > .01;
    civ.userData.cm.opacity = (fx.civil || 0) * .75; civ.userData.am.opacity = fx.civil || 0; civ.visible = (fx.civil || 0) > .01; for (const a of civ.userData.ar) { const s = (wt * .25 + a.userData.x0) % .3; a.position.x = a.userData.x0 + s; }
    kigoS.material.opacity = fx.kigo || 0; kigoS.visible = (fx.kigo || 0) > .01;
    if (picked && since > 1.8 && !say.classList.contains('on')) caption(cur);
    if (AV) AV.update(Math.min(dt, 1 / 30), cam);
    R.render(S, cam);
  }
  let raf = 0;
  function run() { if (!raf && ready && vis) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } }
  function boot() { if (started) return; started = true; build(); load().then(run).catch(e => console.warn('道具の場面', e)); }
  new IntersectionObserver(x => { x.forEach(k => { vis = k.isIntersecting; if (vis) { boot(); run(); } }); }, { rootMargin: '600px 0px' }).observe(box);
  document.addEventListener('visibilitychange', run);
}
