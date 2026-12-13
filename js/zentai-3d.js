// © mitsulab. 全体を見渡す 3D（2026-12-13）。Qualiaverse の式と、道具・執筆とアート・胡蝶島と実際の街のつながり。
// 使い方：<section id="zentai" data-links='{"p":"#ch-tools","m":"#ch-art","e":"#ch-island"}'></section> と
// <script type="module">import {mountZentai} from './js/zentai-3d.js'; mountZentai(document.getElementById('zentai'));</script>
// 背景は氷川の 3D のまま（canvas は透明・板や箱なし）。碧は光の像として一つだけ。重い読み込みなし。
import * as THREE from './three-fast.js';

const NODES = [
  // k: 項, g: 群, t: 名, r: 役割の一語, d: 押したときの一行
  { k: 'p', t: '知覚', r: '道具', d: '六つの道具で、ほかの生き物や機械の受けとり方を借りる。蜂には、この参道の花がどう見えている？', g: 0 },
  { k: 'm', t: '意味付け', r: '執筆とアート', d: '物語と作品で、受けとったものに意味を与えなおす。同じ石段が、昔の人には何の道だった？', g: 1 },
  { k: 'e', t: '環境', r: '胡蝶島と実際の街', d: '島と街で、受けとり方を景色の中で確かめる。帰り道、いつもの景色のどこが変わって見える？', g: 2 },
];
const RECV = [
  { n: '人', col: new THREE.Color(0x8fc6ff), ring: 'smooth', l: '人：およそ 400〜700 nm の光で、色と形を見る。', q: '' },
  { n: 'ミツバチ', col: new THREE.Color(0xc9a0ff), ring: 'smooth', l: 'ミツバチ：紫外線も見え、赤は見えにくい。花に、人には見えない模様が浮かぶ。', q: '同じ花なのに、なぜ蜂には模様が見える？' },
  { n: 'コウモリ', col: new THREE.Color(0x9fffe0), ring: 'echo', l: '多くのコウモリ：自分の出す超音波のこだまで、形と動きを聞きとる。', q: '暗い参道で、コウモリには何が「見えて」いる？' },
  { n: 'AI', col: new THREE.Color(0xffd38a), ring: 'grid', l: 'AI：画素の数の並びから、花の名前の札を当てる。', q: 'AI は、花を「見て」いるといえる？' },
];
const SUBS = [
  ['p', 'いきものメガネ'], ['p', 'ききみみヘッドホン'], ['p', 'ときのダイヤル'],
  ['p', 'じかんランタン'], ['p', 'なりきりぼうし'], ['p', 'さわれるグローブ'],
];

// ゆらぎのある輪（完璧な円にしない）
function wobblyRing(r, seed, n = 160) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.012 * Math.sin(a * 3 + seed) + 0.008 * Math.sin(a * 7 + seed * 2.3);
    pts.push(new THREE.Vector3(Math.cos(a) * r * w, Math.sin(a * 5 + seed) * 0.02, Math.sin(a) * r * w));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}
function curve(a, b, lift, seed) {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += lift; mid.x += Math.sin(seed) * 0.08;
  return new THREE.QuadraticBezierCurve3(a, mid, b);
}

export function mountZentai(root) {
  if (!root || root.__zentai) return; root.__zentai = 1;
  const links = (() => { try { return JSON.parse(root.dataset.links || '{}'); } catch { return {}; } })();
  root.classList.add('zt');
  const css = document.createElement('style');
  css.textContent = `
.zt{position:relative;height:100svh!important;min-height:560px;max-height:none;padding:0!important;margin:0!important;box-sizing:border-box;width:100%;overflow:hidden;color:#f4efe4;font-family:var(--mincho,"Shippori Mincho","Hiragino Mincho ProN",serif)}
.zt canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.zt .zf{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:clamp(20px,3.2vw,38px);letter-spacing:.06em;text-shadow:0 0 12px rgba(150,200,255,.55),0 1px 3px #000;transition:opacity .4s;pointer-events:none}
.zt .zf sub{font-size:.55em;vertical-align:-.25em;line-height:0;font-style:italic}
.zt .zf.q{top:calc(7% + 40px)}.zt .zf.a{top:auto;bottom:26%;left:auto;right:7%;transform:none;font-size:clamp(18px,2.4vw,28px);opacity:0;text-shadow:0 0 12px rgba(255,210,150,.6),0 1px 3px #000}
.zt .zh{position:absolute;left:50%;transform:translateX(-50%);top:calc(7% + 40px + clamp(34px,4.6vw,60px));font-size:clamp(13px,3.6vw,15px);letter-spacing:.08em;white-space:nowrap;text-shadow:0 0 8px #000,0 1px 2px #000;pointer-events:none}
@keyframes ztp{0%,100%{text-shadow:0 0 8px #000}50%{text-shadow:0 0 14px #bfe3ff,0 0 4px #000}}.zt .zl.hint b{animation:ztp 2.4s ease-in-out infinite}
.zt .zl{position:absolute;transform:translate(-50%,-50%);text-align:center;white-space:nowrap;cursor:pointer;min-width:44px;min-height:44px;padding:6px 8px;border:0;background:none;color:inherit;font:inherit;text-shadow:0 0 8px rgba(0,0,0,.9),0 1px 2px #000;transition:opacity .35s,color .1s;opacity:0;-webkit-tap-highlight-color:transparent}
.zt .zl b{display:inline-block;border-bottom:1px solid rgba(191,227,255,.7);padding-bottom:2px;font-size:clamp(17px,1.8vw,22px);font-weight:600}
.zt .zl span{display:block;font-size:15px;opacity:.85}
.zt .zl i{display:block;white-space:normal;font-style:normal;font-size:15px;width:min(15em,80vw);line-height:1.6;margin-top:4px;opacity:0;max-height:0;overflow:hidden;transition:opacity .1s}
.zt .zl.on{color:#bfe3ff}.zt .zl.on i{opacity:1;max-height:6em}
.zt .zr{position:absolute;left:50%;transform:translateX(-50%);bottom:3%;width:min(38em,92%);text-align:center;transition:opacity .4s}
.zt .zrb{display:flex;justify-content:center;gap:4px}
.zt .zrb button{min-height:44px;min-width:44px;padding:0 12px;border:0;text-decoration:underline dotted rgba(216,230,238,.5);text-underline-offset:6px;background:none;color:#d8e6ee;font:inherit;font-size:15px;cursor:pointer;text-shadow:0 0 8px #000;border-bottom:1px solid transparent;-webkit-tap-highlight-color:transparent}
.zt .zrb button.on{color:#fff;border-bottom-color:rgba(255,255,255,.75)}
.zt .zrc p{text-wrap:pretty;margin:.15em 0;font-size:15px;line-height:1.6;text-shadow:0 0 8px #000,0 1px 2px #000}
.zt .zrc p.o{color:#e6d4ff}.zt .zrc p.q{font-size:16px;color:#ffe2b0;margin-top:.4em}
@media (max-aspect-ratio:9/10){.zt .zr{bottom:1.5%}.zt .zrc p{font-size:14px}.zt .zf.a{bottom:auto;top:calc(7% + 96px);bottom:auto;left:50%;right:auto;transform:translateX(-50%);font-size:18px}}
.zt .zs{position:absolute;transform:translate(-50%,-50%);font-size:15px;color:#d8e6ee;white-space:nowrap;opacity:0;pointer-events:none;text-shadow:0 0 6px #000,0 1px 2px #000;transition:opacity .4s}
.zt .za{position:absolute;transform:translate(-50%,-50%);font-size:15px;pointer-events:none;text-shadow:0 0 8px #000;letter-spacing:.2em}`;
  document.head.appendChild(css);

  const W = () => root.clientWidth, H = () => root.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H()); renderer.setClearColor(0, 0);
  root.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 50);

  const glow = (c, o = 1) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });

  // 碧（光で投影された像・一体だけ）：縦の光の柱と、頭・肩の光の点
  const aoi = new THREE.Group(); scene.add(aoi);
  const fig = new THREE.BufferGeometry();
  const fp = [];
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * 1.6; // 0〜1.6（およそ身長の比）
    let r = y > 1.42 ? Math.sqrt(Math.max(0, 0.012 - (y - 1.5) ** 2)) : y > 1.25 ? 0.2 - (y - 1.25) * 0.6 : 0.12 + (1.25 - y) * 0.11;
    const a = Math.random() * Math.PI * 2, rr = r * Math.sqrt(Math.random());
    fp.push(Math.cos(a) * rr, y - 0.8, Math.sin(a) * rr * 0.6);
  }
  fig.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  const figPts = new THREE.Points(fig, new THREE.PointsMaterial({ color: 0x9fd4ff, size: 0.018, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  aoi.add(figPts);
  // 共通の碧（img/hero/aoi.vrm・HP の物語の段と同じ読み込みを共用）を光の像で。読めるまでは光の粒の像
  const HU = { uA: { value: 0 }, uT: { value: 0 }, uTint: { value: new THREE.Color(0x80f2ff) } };
  let vrm = null, mot = null, vrmLoading = false;
  async function loadAoi() {
    if (vrmLoading) return; vrmLoading = true;
    try {
      const [V, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('@pixiv/three-vrm'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); L.register(p => new V.VRMLoaderPlugin(p));
      const base = new URL('../img/hero/aoi.vrm', import.meta.url).href;
      const buf = await (window.__aoiBuf || (window.__aoiBuf = fetch(base).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })));
      const g = await L.parseAsync(buf.slice(0), ''); const v = g.userData.vrm; V.VRMUtils.removeUnnecessaryVertices(g.scene); V.VRMUtils.rotateVRM0(v);
      v.scene.traverse(o => { if (o.isMesh) { o.frustumCulled = false; const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        m.onBeforeCompile = sh => { Object.assign(sh.uniforms, HU); sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
          sh.fragmentShader = 'uniform float uA; uniform float uT; uniform vec3 uTint; varying vec3 vWp;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
            'float fr = 1. - abs(dot(normalize(normal), normalize(vViewPosition))); float sc = .8 + .2 * sin(vWp.y * 240. - uT * 4.); vec3 c = uTint * (pow(fr, 2.2) * 1.3 + .14) * sc + vec3(.9, 1., 1.) * pow(fr, 8.) * .5; vec3 oC = c * uA; gl_FragColor = vec4(oC, clamp(max(oC.r, max(oC.g, oC.b)), 0., 1.));'); };
        if (o.skeleton) m.skinning = true; if (o.morphTargetInfluences) m.morphTargets = true; o.material = m; } });
      v.scene.position.y = -0.8; v.scene.scale.setScalar(1.6 / 1.58); aoi.add(v.scene); v.update(0); vrm = v;
      try { const { AoiMotion } = await import('./aoi_motion.js?v=20261026-v61'); mot = new AoiMotion(v, { root: v.scene, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, wind: 0, faceViewer: true, startCalm: 0, posture: 'upright', uprightWeight: .9 }); } catch (e) { }
    } catch (e) { }
  }

  // 世界の輪：はじめは一つ、広がるといくつも
  const rings = [];
  for (let i = 0; i < 7; i++) {
    const l = new THREE.Line(wobblyRing(0.9, i * 1.7), glow(i ? 0x8fc6ff : 0xcfe8ff, 0));
    l.position.y = -0.78; scene.add(l); rings.push(l);
  }

  // 三つの項の位置（PC は横、スマホは縦）
  const pos = { p: new THREE.Vector3(), m: new THREE.Vector3(), e: new THREE.Vector3() };
  const center = new THREE.Vector3(0, 0.1, 0);
  const links3 = NODES.map((n, i) => { const l = new THREE.Line(new THREE.BufferGeometry(), glow(0x9fd4ff, 0)); scene.add(l); return l; });
  const back = new THREE.Line(new THREE.BufferGeometry(), glow(0xffd9a0, 0)); scene.add(back);
  // めぐる光の粒（e → Q へ戻る）
  const dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffe2b0, size: 0.05, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  dots.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(24 * 3), 3)); scene.add(dots);
  let backCurve = null, fwd = [];

  // 文字
  const fq = Object.assign(document.createElement('div'), { className: 'zf q', innerHTML: 'Q<sub>i</sub> = f( p<sub>i</sub>, m<sub>i</sub>, e<sub>i</sub> )' });
  const fa = Object.assign(document.createElement('div'), { className: 'zf a', innerHTML: 'e<sub>i</sub>′ = a( e<sub>i</sub>, Q<sub>i</sub> )' });
  let cur = 0;
  const zr = document.createElement('div'); zr.className = 'zr';
  const zb = document.createElement('div'); zb.className = 'zrb';
  const zc = document.createElement('div'); zc.className = 'zrc';
  const setR = i => { cur = i; [...zb.children].forEach((b, j) => b.classList.toggle('on', j === i)); HU.uTint.value.copy(RECV[i].col);
    zc.innerHTML = i ? `<p>${RECV[0].l}</p><p class="o">${RECV[i].l}</p><p class="q">${RECV[i].q}</p>` : `<p>${RECV[0].l}</p><p class="q">ほかの受けとり手と、並べて比べる</p>`; };
  RECV.forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.n; b.addEventListener('pointerdown', e => { e.preventDefault(); setR(i); }); zb.appendChild(b); });
  zr.append(zb, zc); setR(0);
  const fz = Object.assign(document.createElement('div'), { className: 'za', textContent: '碧' });
  const fh = Object.assign(document.createElement('div'), { className: 'zh', textContent: '受けとり方は、知覚と意味付けと環境で決まる' });
  root.append(fq, fh, fa, fz, zr);
  const labels = NODES.map(n => {
    const b = document.createElement('button'); b.className = 'zl'; b.type = 'button';
    b.innerHTML = `<b>${n.k} ${n.t}</b><span>${n.r}</span><i>${n.d}</i>`;
    b.addEventListener('pointerdown', e => e.preventDefault());
    b.addEventListener('click', () => {
      labels.forEach(x => x.classList.remove('hint'));
      if (b.classList.contains('on')) { const h = links[n.k]; const t = h && document.querySelector(h); if (t) t.scrollIntoView({ behavior: 'smooth' }); return; }
      labels.forEach(x => x.classList.remove('on')); b.classList.add('on'); hi = n.k;
    });
    root.appendChild(b); return b;
  });
  labels[0].classList.add('hint');
  let hi = null;
  const subs = SUBS.map(([k, t]) => { const s = Object.assign(document.createElement('div'), { className: 'zs', textContent: t }); root.appendChild(s); return { k, s, v: new THREE.Vector3() }; });

  function layout() {
    const w = W(), h = H(), port = w / h < 0.9;
    renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (port) { // スマホ：縦に p（上）・碧（中）・m と e（下の左右）
      cam.position.set(0, 0.3, 11.5); pos.p.set(0, 1.62, 0); pos.m.set(-0.95, -1.25, 0.2); pos.e.set(0.95, -1.25, 0.2);
    } else { // PC：横に p（左）・碧・e（右）、m は上
      cam.position.set(0, 0.9, 7.6); pos.p.set(-2.7, 0.1, 0); pos.m.set(0, 1.35, -0.3); pos.e.set(2.7, 0.1, 0);
    }
    cam.lookAt(0, port ? 0.05 : 0.15, 0);
    fwd = NODES.map((n, i) => { const c = curve(n.k === 'm' ? new THREE.Vector3(0, 0.95, 0) : center, pos[n.k], n.k === 'm' ? 0.05 : 0.25, i); links3[i].geometry.setFromPoints(c.getPoints(48)); return c; });
    backCurve = curve(pos.e, center.clone().add(new THREE.Vector3(0, -0.6, 0.3)), -0.7, 4);
    back.geometry.setFromPoints(backCurve.getPoints(48));
    // 小さな項目の位置
    const per = { p: [], m: [], e: [] }; SUBS.forEach((s, i) => per[s[0]].push(i));
    for (const k in per) per[k].forEach((idx, j, arr) => {
      const n = arr.length, a = (j - (n - 1) / 2);
      const off = port ? (k === 'p' ? new THREE.Vector3((j % 2 - 0.5) * 2.1, -0.05 - Math.floor(j / 2) * 0.3, 0) : new THREE.Vector3(0, -0.55 - j * 0.3, 0))
                       : (k === 'p' ? new THREE.Vector3(0, -0.42 - j * 0.24, 0) : (k === 'm' ? new THREE.Vector3(a * 1.6, -0.05, 0) : new THREE.Vector3(0, -0.42 - j * 0.24, 0)));
      subs[idx].v.copy(pos[k]).add(off);
    });
  }
  layout();
  addEventListener('resize', layout);

  // スクロールで 式 → つながり → 広がり
  let prog = 0, vis = false;
  const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { loadAoi(); loop(); } }, { rootMargin: '600px' });
  io.observe(root);
  function readScroll() {
    const r = root.getBoundingClientRect(); const vh = innerHeight;
    prog = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll();

  const v = new THREE.Vector3(); const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const place = (el, p) => { v.copy(p).project(cam); el.style.left = ((v.x + 1) / 2 * W()) + 'px'; el.style.top = ((1 - v.y) / 2 * H()) + 'px'; };
  let raf = 0, lastT = 0;
  function loop() {
    if (raf) return;
    const tick = t => {
      raf = 0; if (!vis) return;
      const s = t * 0.001; const dt = Math.min(0.05, lastT ? s - lastT : 0.016); lastT = s;
      if (vrm) { HU.uT.value = s; HU.uA.value = Math.min(1, HU.uA.value + dt * 1.5); figPts.material.opacity = 0.8 * (1 - HU.uA.value); if (mot) { try { mot.update(dt, cam); } catch (e) { } } vrm.update(dt); }
      const rk = RECV[cur].ring;
      const c1 = sm(0.30, 0.55, prog), c2 = sm(0.55, 0.85, prog);
      if (!vrm) aoi.rotation.y = Math.sin(s * 0.3) * 0.25;
      fq.style.opacity = 0.35 + 0.65 * sm(0.05, 0.3, prog);
      links3.forEach((l, i) => { l.material.opacity = c1 * (hi && hi !== NODES[i].k ? 0.25 : 0.75); });
      labels.forEach((b, i) => { b.style.opacity = c1; b.style.pointerEvents = c1 > 0.5 ? 'auto' : 'none'; place(b, pos[NODES[i].k]); });
      subs.forEach(o => { o.s.style.opacity = c1 * (hi ? 0 : 0.9); place(o.s, o.v); });
      rings.forEach((r, i) => {
        let sc = i ? 1 + c2 * (0.25 + i * 0.2) : 1;
        if (rk === 'echo') sc *= 1 + 0.06 * Math.sin(s * 3 - i * 0.9);
        if (rk === 'grid') sc = Math.round(sc * 6) / 6;
        r.material.color.copy(RECV[cur].col);
        r.scale.setScalar(sc); r.rotation.y = s * 0.02 * (i % 2 ? 1 : -1) + i;
        r.material.opacity = i ? c2 * (0.55 - i * 0.06) : 0.7;
      });
      zr.style.opacity = c1; zr.style.pointerEvents = c1 > 0.5 ? 'auto' : 'none';
      back.material.opacity = c2 * 0.6; fa.style.opacity = c2;
      dots.material.opacity = c2;
      const arr = dots.geometry.attributes.position.array;
      for (let i = 0; i < 24; i++) {
        const k = i % 3, u = (s * 0.12 + i / 24) % 1;
        const p = k === 2 ? backCurve.getPoint(u) : fwd[k * 2 % 3].getPoint(u);
        arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z;
      }
      dots.geometry.attributes.position.needsUpdate = true;
      place(fz, new THREE.Vector3(0, -1.0, 0));
      renderer.render(scene, cam);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  return { layout };
}
