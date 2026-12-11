/* © mitsulab. HP「02 開発 ① 道具」の一覧：道具の 3D（碧の場面と同じ形＝tool-shapes.js。2026-12-09）を、枠なしでゆっくり回す（2026-12-08 本人）。
   描く器は一つだけ（WebGL を一つ）で、見えているカードの小さな画にだけ写す。画面の外では止める。読めないときは静止画のまま。 */
import * as THREE from 'three';
import { makeTool, toolEnv, breathe } from './tool-shapes.js?v=1212d';
const SHAPE = { sight: 'glasses', hear: 'phones', time: 'dial', strata: 'lantern', language: 'hat', touch: 'glove' };
const cards = [...document.querySelectorAll('#top .s8-cards .s8-im img[src*="tools3d/"]')];
if (cards.length) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = p => new URL(p, import.meta.url).href;
  let R, scene, cam, loader, started = false;
  const items = [], vis = new Set();
  const io = new IntersectionObserver(es => { for (const e of es) { const it = e.target._it; if (!it) continue; e.isIntersecting ? vis.add(it) : vis.delete(it); } if (vis.size) start(); }, { rootMargin: '200px' });
  async function setup() {
    R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    scene = new THREE.Scene(); try { scene.environment = toolEnv(R); scene.environmentIntensity = .55; } catch (e) {}
    scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x3a3226, 1.6)); const f = new THREE.DirectionalLight(0xdfe8ff, .8); f.position.set(-2, 1, 3); scene.add(f);
    const d = new THREE.DirectionalLight(0xfff3e0, 1.4); d.position.set(2, 3, 2); scene.add(d);
    cam = new THREE.PerspectiveCamera(28, 4 / 3, .01, 100);
  }
  for (const img of cards) {
    const id = (img.getAttribute('src').match(/tools3d\/([a-z]+)_tool/) || [])[1]; if (!id) continue;
    const box = img.parentElement, cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    const it = { id, box, cv, ctx: cv.getContext('2d'), obj: null, a: Math.random() * 6.28, r: 1 };
    box._it = it; items.push(it); io.observe(box);
    /* 12-09：指やマウスを重ねると、その道具だけが少し大きく、速く回って近くで見られる */
    box.addEventListener('pointerenter', () => { it.hot = 1; }); box.addEventListener('pointerleave', () => { it.hot = 0; });
  }
  async function load(it) {
    try {
      const o = makeTool(SHAPE[it.id] || 'glove'), b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
      const piv = new THREE.Group(); o.position.sub(c); piv.add(o); piv.rotation.x = .18;
      it.r = Math.max(sz.x, sz.y, sz.z) * .62; it.obj = piv; it.box.appendChild(it.cv); it.box.classList.add('spin');
    } catch (e) { it.fail = true; }
  }
  async function start() {
    if (started) return; started = true;
    try { await setup(); } catch (e) { return; }
    let last = performance.now();
    const loop = t => {
      const dt = Math.min(.1, (t - last) / 1000); last = t;
      breathe(t / 1000);
      for (const it of vis) {
        if (!it.obj) { if (!it.loading && !it.fail) { it.loading = true; load(it); } continue; }
        const w = it.box.clientWidth, h = it.box.clientHeight; if (!w || !h) continue;
        const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
        if (it.cv.width !== W || it.cv.height !== H) { it.cv.width = W; it.cv.height = H; }
        it.k = (it.k || 0) + ((it.hot ? 1 : 0) - (it.k || 0)) * Math.min(1, dt * 5);
        if (!RM) it.a += dt * (.35 + it.k * .9);
        it.obj.scale.setScalar(1 + it.k * .18);
        it.obj.rotation.y = it.id === 'sight' ? Math.sin(it.a) * .7 : it.id === 'time' ? Math.sin(it.a) * .6 : it.id === 'hear' ? Math.sin(it.a) * .55 : it.a; /* めがねは真横で消えないよう、ダイヤルは目盛りが読めるよう、正面の前で揺らす（12-10） */ scene.add(it.obj);
        cam.aspect = w / h; const dist = it.r / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2)) * (cam.aspect < 1 ? 1 / cam.aspect : 1);
        cam.position.set(0, dist * .22, dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
        R.setPixelRatio(1); R.setSize(W, H, false); R.render(scene, cam); scene.remove(it.obj);
        it.ctx.clearRect(0, 0, W, H); it.ctx.drawImage(R.domElement, 0, 0);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
