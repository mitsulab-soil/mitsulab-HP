/* Qualia/shibuya ── 駅前のにぎわい（2026-12-07 深夜 採点「人がいない・まちのにぎわいがない」）
   人の 3D は Quaternius「Man」（CC0 1.0・poly.pizza）。服の色は落ち着いた色に塗り替え、遠くを歩く人として置く。
   見る人から 14〜60 m の地面を、ゆるく曲がりながら歩く。建物の中へは入らない。近づきすぎると向きを変える。
   重さ：一体ずつ、こまの合間に組む（止まりを作らない）。スマホは 7 人・PC は 12 人。 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const CLOTH = [[0x2b3442, 0x2a2a2e], [0xcfc6b4, 0x3b3b40], [0x3e3f44, 0x22252b], [0xe9e6de, 0x4a5260], [0x5b6248, 0x2d2c2a], [0x1c1d22, 0x1c1d22], [0x8a5a44, 0x2e3036], [0x6d7f92, 0x3a3631], [0xb7aa92, 0x5a4b3c], [0x403a4c, 0x26262a]];
const HAIR = [0x16120f, 0x231a14, 0x2e2620, 0x4a4038, 0x0f0d0c];
const SKIN = [0xd8b49a, 0xc9a084, 0xe2c2a8, 0xb88a6c];

export function buildNigiwai({ world, camera, groundAt, inBld, mobile }) {
  const N = mobile ? 7 : 12, people = [], ray = new THREE.Raycaster();
  let center = null, alive = true, buf = null;
  const ok = (x, z) => !inBld(x, z, .5) && Number.isFinite(groundAt(x, z));
  const spot = (c) => { for (let k = 0; k < 30; k++) { const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 46, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (ok(x, z)) return new THREE.Vector3(x, groundAt(x, z), z); } return null; };
  async function one(i) {
    const g = await new GLTFLoader().parseAsync(buf.slice(0), ""), root = g.scene, [shirt, pants] = CLOTH[i % CLOTH.length];
    root.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = !mobile; const n = o.material.name || "";
      const c = /Shirt/.test(n) ? shirt : /Pants/.test(n) ? pants : /Hair/.test(n) ? HAIR[i % HAIR.length] : /Skin/.test(n) ? SKIN[i % SKIN.length] : /Socks/.test(n) ? 0x1e1e20 : /Eyes/.test(n) ? 0x111111 : 0x888888;
      o.material = new THREE.MeshStandardMaterial({ color: c, roughness: /Hair/.test(n) ? .7 : .92 }); });
    const box = new THREE.Box3().setFromObject(root), h = box.max.y - box.min.y, s = (1.58 + Math.random() * .22) / (h || 1); root.scale.setScalar(s);
    const holder = new THREE.Group(); holder.add(root); world.add(holder);
    const mixer = new THREE.AnimationMixer(root), clip = g.animations.find(a => /Walk/.test(a.name)) || g.animations[0], act = mixer.clipAction(clip); act.play(); act.time = Math.random() * clip.duration;
    const speed = .95 + Math.random() * .45; act.timeScale = speed / 1.15;
    const p = { holder, mixer, speed, yaw: Math.random() * Math.PI * 2, turn: (Math.random() - .5) * .25, pos: null };
    people.push(p); place(p);
  }
  function place(p) { const c = center || camera.position, s = spot(c); if (!s) { p.holder.visible = false; return; } p.pos = s; p.holder.visible = true; p.holder.position.copy(s); }
  (async () => {
    try { buf = await (await fetch("web/kit/people_cc0.glb")).arrayBuffer(); } catch (e) { console.warn("nigiwai", e); return; }
    center = camera.position.clone();
    for (let i = 0; i < N && alive; i++) { await one(i); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); }
  })();
  const tmp = new THREE.Vector3();
  return {
    update(dt, on = true) {
      if (!people.length) return; dt = Math.min(dt, .1);
      if (center && camera.position.distanceTo(center) > 90) { center.copy(camera.position); for (const p of people) place(p); }   // 遠くへ行ったら、その近くへ人を移す
      for (const p of people) { p.holder.visible = on && !!p.pos; if (!p.holder.visible) continue;
        p.mixer.update(dt);
        p.yaw += p.turn * dt; if (Math.random() < dt * .08) p.turn = (Math.random() - .5) * .35;   // ゆるく曲がる
        const nx = p.pos.x + Math.sin(p.yaw) * p.speed * dt, nz = p.pos.z + Math.cos(p.yaw) * p.speed * dt, dc = Math.hypot(nx - camera.position.x, nz - camera.position.z), dk = Math.hypot(nx - center.x, nz - center.z);
        if (!ok(nx, nz) || dc < 7 || dk > 70) { p.yaw += Math.PI * (.6 + Math.random() * .5); continue; }   // 壁・見る人・遠すぎ → 向きを変える
        const y = groundAt(nx, nz); p.pos.set(nx, Number.isFinite(y) ? y : p.pos.y, nz); p.holder.position.copy(p.pos); p.holder.rotation.y = p.yaw; }
    },
    dispose() { alive = false; }
  };
}
