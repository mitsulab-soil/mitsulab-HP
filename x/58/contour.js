/* 2026-12-08 本人：島の地図を「地形図」の意匠に＝陸に 1 m ごとの細い等高線（5 m ごとは少し濃く）。歩くときは消す */
import * as THREE from "three";
export default function contour(qw, Z) {
  const H = Z.H, SEA = Z.SEA, st = qw.MOB ? 2 : 1.25, N = Math.round(200 / st), X0 = -100;
  const g = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) g[j * (N + 1) + i] = H(X0 + i * st, X0 + j * st);
  const thin = [], bold = [], top = Math.max(...g);
  for (let lv = SEA + .5; lv < top; lv += 1) {
    const out = Math.round(lv - SEA - .5) % 5 === 0 ? bold : thin;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = g[j * (N + 1) + i], b = g[j * (N + 1) + i + 1], c = g[(j + 1) * (N + 1) + i + 1], d = g[(j + 1) * (N + 1) + i];
      const k = (a > lv) | (b > lv) << 1 | (c > lv) << 2 | (d > lv) << 3; if (k === 0 || k === 15) continue;
      const x = X0 + i * st, z = X0 + j * st, P = [];
      const e = (p, q, x1, z1, x2, z2) => { const t = (lv - p) / (q - p); P.push([x1 + (x2 - x1) * t, z1 + (z2 - z1) * t]); };
      if ((a > lv) !== (b > lv)) e(a, b, x, z, x + st, z);
      if ((b > lv) !== (c > lv)) e(b, c, x + st, z, x + st, z + st);
      if ((c > lv) !== (d > lv)) e(c, d, x + st, z + st, x, z + st);
      if ((d > lv) !== (a > lv)) e(d, a, x, z + st, x, z);
      for (let m = 0; m + 1 < P.length; m += 2) out.push(P[m][0], lv + .12, P[m][1], P[m + 1][0], lv + .12, P[m + 1][1]);
    }
  }
  const grp = new THREE.Group(); grp.name = "contour";
  for (const [arr, op] of [[thin, .4], [bold, .72]]) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xeef6f0, transparent: true, opacity: op, depthWrite: false, fog: false }));
    l.renderOrder = 3; grp.add(l);
  }
  qw.S.add(grp);
  const tick = () => { grp.visible = !document.body.classList.contains("walk"); requestAnimationFrame(tick); }; tick();
  return grp;
}
