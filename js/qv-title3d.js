// © mitsulab. TOP の題字 Qualiaverse の 3D（2026-12-03）。
// Qualia＝小さな立方体（ビット）の集合が組み上がる塗りの字。verse＝一つひとつ別の向きと速さで動く小さな主体（アクター）が集まってなす輪郭線。
// 集まって字になり、静まったら描画を止める。WebGL が使えないときは何もしない（文字の題字のまま）。動きを減らす設定では組み上がった形を一枚だけ描く。
import * as THREE from 'three';

const PAL = {
  brass: { q: 0xead2a0, v: 0xf0d394, qm: 0.45, qr: 0.38 },
  ivory: { q: 0xe9e4d9, v: 0xf0d394, qm: 0.0, qr: 0.42 },
};

function sample(h1, cw, ch, ox, oy, step, mode) {
  // 題字の各 span を同じ書体・同じ位置で 2D に描き、Qualia は塗り、verse は縁の点と向きを取る
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d', { willReadFrequently: true });
  const hr = h1.getBoundingClientRect();
  const span = h1.querySelector(mode === 'q' ? '.qv-a' : '.qv-b');
  const r = span.getBoundingClientRect(); const cs = getComputedStyle(span);
  g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
  const m = g.measureText('Qualiaverse');
  const asc = m.fontBoundingBoxAscent, des = m.fontBoundingBoxDescent;
  const x = r.left - hr.left + ox;
  const y = r.top - hr.top + oy + (r.height - (asc + des)) / 2 + asc;
  g.fillText(span.textContent, x, y);
  const d = g.getImageData(0, 0, cw, ch).data;
  const A = (i, j) => (i < 0 || j < 0 || i >= cw || j >= ch) ? 0 : d[(j * cw + i) * 4 + 3];
  const out = [];
  if (mode === 'q') {
    // 区画の中に字が少しでもかかれば立方体を置く（細い線も途切れないように）
    for (let j = 0; j < ch; j += step) for (let i = 0; i < cw; i += step) {
      let m = 0, n = 0;
      for (let y = j | 0; y < Math.min(ch, j + step); y++) for (let x = i | 0; x < Math.min(cw, i + step); x++) { const a = A(x, y); if (a > m) m = a; n += a; }
      if (m > 150 && n > 255 * step * step * 0.12) out.push([i + step / 2, j + step / 2]);
    }
  } else {
    for (let j = 1; j < ch - 1; j++) for (let i = 1; i < cw - 1; i++) {
      if (A(i, j) <= 127) continue;
      if (A(i - 1, j) > 127 && A(i + 1, j) > 127 && A(i, j - 1) > 127 && A(i, j + 1) > 127) continue;
      const gx = A(i + 1, j - 1) + 2 * A(i + 1, j) + A(i + 1, j + 1) - A(i - 1, j - 1) - 2 * A(i - 1, j) - A(i - 1, j + 1);
      const gy = A(i - 1, j + 1) + 2 * A(i, j + 1) + A(i + 1, j + 1) - A(i - 1, j - 1) - 2 * A(i, j - 1) - A(i + 1, j - 1);
      out.push([i, j, Math.atan2(gy, gx) + Math.PI / 2]);
    }
    // 縁の点を間引いて、ほぼ等間隔にする
    const keep = []; const cell = new Map();
    for (const p of out) { const k = ((p[0] / step) | 0) + ',' + ((p[1] / step) | 0); if (!cell.has(k)) { cell.set(k, 1); keep.push(p); } }
    return keep;
  }
  return out;
}

function envMap(renderer) {
  // 道具の 3D と同じく、柔らかい部屋の光で金物と陶を見せる（光る粒は使わない）
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x2a2f36, side: THREE.BackSide }));
  s.add(room);
  const panel = (w, h, x, y, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; m.lookAt(0, 0, 0); s.add(m); };
  panel(4, 2, -3, 2.4, 2, 0, 0xfff2dc); panel(3, 3, 4, 1, -1, 0, 0x9fb2c4); panel(6, 1, 0, -2.6, 3, 0, 0x6a5a48);
  const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(s, 0.03).texture; pm.dispose(); return t;
}

export function start(h1, opt = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = innerWidth < 760;
  const pal = PAL[opt.pal || 'brass'];
  const cv = document.createElement('canvas');
  let gl; try { gl = cv.getContext('webgl2', { alpha: true, antialias: true }) || cv.getContext('webgl', { alpha: true, antialias: true }); } catch (e) { gl = null; }
  if (!gl) return;
  const vb = h1.querySelector('.qv-b'); if (vb) vb.style.setProperty('animation', 'none', 'important');
  const hr = h1.getBoundingClientRect();
  const fs = parseFloat(getComputedStyle(h1).fontSize);
  const padX = fs * 0.5, padY = fs * 0.55;
  const cw = Math.ceil(hr.width + padX * 2), ch = Math.ceil(hr.height + padY * 2);
  Object.assign(cv.style, { position: 'absolute', left: -padX + 'px', top: -padY + 'px', width: cw + 'px', height: ch + 'px', pointerEvents: 'none', opacity: '0', transition: 'opacity .5s ease' });
  cv.setAttribute('aria-hidden', 'true'); cv.className = 'qv3d';
  if (getComputedStyle(h1).position === 'static') h1.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setSize(cw, ch, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = mobile ? 1.4 : 1.05;
  const scene = new THREE.Scene(); scene.environment = envMap(renderer);
  const key = new THREE.DirectionalLight(0xfff1dc, 1.4); key.position.set(-0.6, 1, 1.2); scene.add(key);
  const fov = 18, dist = (ch / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const cam = new THREE.PerspectiveCamera(fov, cw / ch, dist * 0.3, dist * 3); cam.position.set(0, 0, dist);
  const root = new THREE.Group(); scene.add(root);
  const P = (x, y) => [x - cw / 2, ch / 2 - y];

  // Qualia：立方体（ビット）
  const step = Math.max(1.2, fs * (mobile ? 0.021 : 0.015));
  const qs = sample(h1, cw, ch, padX, padY, step, 'q');
  const layers = 2, nq = qs.length * layers;
  const qGeo = new THREE.BoxGeometry(step * 0.94, step * 0.94, step * 0.94);
  const qMat = new THREE.MeshStandardMaterial({ color: mobile ? 0xf6e7c4 : pal.q, metalness: mobile ? 0.25 : pal.qm, roughness: pal.qr });
  const qi = new THREE.InstancedMesh(qGeo, qMat, nq); root.add(qi);
  // verse：小さな主体（アクター）。細長い三角の錐が、自分の向きと速さで集まる
  const vs = sample(h1, cw, ch, padX, padY, mobile ? 2.3 : 3.0, 'v');
  const as = Math.max(mobile ? 2.1 : 1.6, fs * 0.022);
  const vGeo = new THREE.ConeGeometry(as * 0.55, as * 2.4, 3); vGeo.rotateZ(-Math.PI / 2);
  const vMat = new THREE.MeshStandardMaterial({ color: mobile ? 0xfae6b4 : pal.v, metalness: mobile ? 0.3 : 0.55, roughness: 0.32 });
  const vi = new THREE.InstancedMesh(vGeo, vMat, vs.length); root.add(vi);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const qd = []; for (let l = 0; l < layers; l++) for (const [x, y] of qs) {
    const [X, Y] = P(x, y); const z = (l - (layers - 1) / 2) * step;
    qd.push({ X, Y, z, sx: X + rnd(-1, 1) * fs * 0.04, sy: Y + rnd(-1, 1) * fs * 0.03, sz: rnd(0.2, 1) * fs * 0.9, d: (x / cw) * 0.5 + rnd(0, 0.25), t: rnd(0.9, 1.3), r: rnd(-1, 1) });
  }
  const vd = vs.map(([x, y, a]) => {
    const [X, Y] = P(x, y); const h = rnd(0, Math.PI * 2), R = fs * rnd(0.15, 0.45);
    return { X, Y, a: -a, sx: X + Math.cos(h) * R, sy: Y + Math.sin(h) * R * 0.6, sz: rnd(-1, 1) * fs * 0.8, h, d: 0.3 + (x / cw) * 0.5 + rnd(0, 0.3), t: rnd(1.0, 1.6), w: rnd(0.5, 1.2) * fs * 0.12, f: rnd(2, 4) };
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), T = new THREE.Vector3();
  const ease = (k) => 1 - Math.pow(1 - k, 3);
  const T_END = 2.8;
  function pose(t) {
    for (let i = 0; i < qd.length; i++) {
      const o = qd[i]; let k = Math.min(1, Math.max(0, (t - o.d) / o.t)); const e = ease(k);
      T.set(o.sx + (o.X - o.sx) * e, o.sy + (o.Y - o.sy) * e, o.sz + (o.z - o.sz) * e);
      E.set(o.r * (1 - e) * 1.2, o.r * (1 - e) * 2, 0); Q.setFromEuler(E);
      const s = k <= 0 ? 0.0001 : 0.35 + 0.65 * e; S.set(s, s, s);
      M.compose(T, Q, S); qi.setMatrixAt(i, M);
    }
    for (let i = 0; i < vd.length; i++) {
      const o = vd[i]; let k = Math.min(1, Math.max(0, (t - o.d) / o.t)); const e = ease(k);
      // 自分の向きで寄ってくる。近づくほど揺れが静まり、最後は輪郭の向きにそろう
      const wob = Math.sin(k * o.f * Math.PI) * o.w * (1 - e);
      T.set(o.sx + (o.X - o.sx) * e - Math.sin(o.h) * wob, o.sy + (o.Y - o.sy) * e + Math.cos(o.h) * wob, o.sz * (1 - e));
      const ang = o.h + (o.a - o.h) * e; E.set(0, 0, ang); Q.setFromEuler(E);
      const s = k <= 0 ? 0.0001 : 1; S.set(s, s, s);
      M.compose(T, Q, S); vi.setMatrixAt(i, M);
    }
    qi.instanceMatrix.needsUpdate = true; vi.instanceMatrix.needsUpdate = true;
    const g = ease(Math.min(1, t / T_END));
    root.rotation.set(0.08 * (1 - g), -0.2 * (1 - g), 0);
  }
  h1.appendChild(cv);
  const on = () => { cv.style.opacity = '1'; };
  const hide = () => h1.classList.add('qv3d-on');
  if (reduce) { pose(99); renderer.render(scene, cam); on(); hide(); return; }
  pose(0); renderer.render(scene, cam); on();
  const t0 = performance.now();
  const loop = () => {
    const t = (performance.now() - t0) / 1000; pose(t); renderer.render(scene, cam); if (t > 1.1 && !h1.classList.contains('qv3d-on')) hide();
    if (t < T_END + 0.2) requestAnimationFrame(loop); else { pose(99); renderer.render(scene, cam); }
  };
  requestAnimationFrame(loop);
}
