/* 2026-12-02 本人「フォトリアルな鳥を何羽か飛ばす」：島の上空を数羽のヒヨドリがゆっくり、ときどき羽を止めて滑空しながら巡る。
   3D と羽ばたきは mitsulab の Qualia/sight の生き物（x/09 の sightModels.js・自前の素材）。実寸のまま（大きくしない）。光らせない。 */
import * as THREE from "three";
export async function buildBirds(Q) {
  const { S, MOB, RM } = Q; if (RM) return;
  const { loadSight } = await import("/x/09/web/lite/sight/sightModels.js");
  const N = MOB ? 3 : 5, B = [];
  for (let i = 0; i < N; i++) {
    const m = await loadSight("hiyo", { lod: i % 2 ? "far" : undefined, shadow: false });
    S.add(m.object);
    const k = { m, cx: -40 + Math.sin(i * 2.3) * 30, cz: Math.cos(i * 1.7) * 35, rx: 26 + i * 5, rz: 18 + i * 4, h: 13 + i * 2.6, w: (i % 2 ? -1 : 1) * (.05 + i * .006), ph: i * 1.9, g: 0, gt: 3 + i };
    m.play("fly", 0, .9 + i * .05); B.push(k);
  }
  const clk = new THREE.Clock(), p = new THREE.Vector3(), q = new THREE.Vector3();
  (function tick() {
    requestAnimationFrame(tick); const dt = Math.min(.05, clk.getDelta()) * (window.__tk || 1), t = (B.t = (B.t || 0) + dt);
    for (const b of B) {
      const a = b.ph + t * b.w, f = (a2) => p.set(b.cx + Math.cos(a2) * b.rx + Math.sin(a2 * 2.3) * 4, b.h + Math.sin(a2 * 1.7) * 2.2, b.cz + Math.sin(a2) * b.rz + Math.cos(a2 * 1.4) * 3);
      f(a); q.copy(p); f(a + .01 * Math.sign(b.w)); b.m.object.position.copy(q); b.m.object.lookAt(p);
      b.gt -= dt; if (b.gt < 0) { b.g = !b.g; b.gt = b.g ? 1.6 + Math.random() * 1.6 : 4 + Math.random() * 5; b.m.play(b.g ? "glide" : "fly", .5); }
      b.m.update(dt);
    }
  })();
  window.__birds = B;
}
