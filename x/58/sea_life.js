/* 海峡のクジラとイルカ（2026-12-01）。モデルは使わず、実寸の形をその場で組む。遠くで、ときどき背を見せるだけ。
   ミンククジラ：体長 8 m・背びれは体の後ろ 2/3 あたり、鎌形で高さ約 0.3 m。息つぎは数回つづけて（30〜60 秒おき）、そのあと数分潜る。噴気は低くほとんど見えないので描かない。
   ハンドウイルカ：体長 2.8 m・背びれは鎌形で高さ約 0.25 m。2〜3 頭で、20〜40 秒おきに背を丸めて息つぎ。
   参考に見た写真の形に合わせた模式。誇張しない（実寸のまま、遠くに置く）。 */
import * as THREE from "three";

function fin(h, base, th) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(base, 0);
  s.bezierCurveTo(base * .75, h * .25, base * .2, h * .7, -base * .15, h); /* 後ろの縁はくぼむ（鎌形） */
  s.bezierCurveTo(-base * .05, h * .6, -base * .1, h * .25, 0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 8 }); g.translate(-base / 2, 0, -th / 2); g.rotateY(Math.PI / 2); return g;
}
function animal(L, W, H, finH, finB, finAt, color) {
  const g = new THREE.Group();
  const body = new THREE.SphereGeometry(1, 24, 12); body.scale(W / 2, H / 2, L / 2);
  /* 頭は細く、尾の付け根へ向かって細く絞る */
  const p = body.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / (L / 2), k = z < 0 ? 1 - .35 * z * z : 1 - .15 * z * z; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * (z < 0 ? 1 - .25 * z * z : 1)); }
  body.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color, roughness: .32, metalness: 0 }); /* 濡れた肌のつや */
  g.add(new THREE.Mesh(body, m));
  const f = new THREE.Mesh(fin(finH, finB, Math.max(.025, finB * .1)), m); f.position.set(0, H / 2 * .92, -L / 2 + L * (1 - finAt)); f.rotation.y = Math.PI; g.add(f);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); g.visible = false; g.userData = { L, H }; return g;
}

export function seaLife(Q, deepAt) {
  const { S, SEA } = Q, rnd = (a, b) => a + Math.random() * (b - a);
  const minke = animal(8, 1.7, 1.5, .3, .45, .66, 0x2b3034);
  const dol = [0, 1, 2].map(() => animal(2.8, .62, .58, .25, .3, .55, 0x535b61));
  [minke, ...dol].forEach(o => S.add(o));
  const pick = () => { for (let i = 0; i < 40; i++) { const p = deepAt(); if (p) return p; } return null; };
  /* 状態：next＝次に背を見せる時刻・left＝この回の残りの息つぎ */
  const W = { o: [minke], L: 8, dur: 3.2, rise: .32, gap: [30, 60], dive: [180, 360], bout: [3, 5], next: rnd(20, 60), left: 0, t: -1, p: null, yaw: 0 };
  const D = { o: dol, L: 2.8, dur: 1.4, rise: .28, gap: [20, 40], dive: [90, 200], bout: [3, 6], next: rnd(8, 30), left: 0, t: -1, p: null, yaw: 0 };
  function run(A, now, dt) {
    if (A.t < 0) {
      if (now < A.next) return;
      if (A.left <= 0) { A.p = pick(); if (!A.p) { A.next = now + 30; return; } A.yaw = Math.random() * Math.PI * 2; A.left = Math.round(rnd(...A.bout)); }
      A.t = 0; A.o.forEach((o, i) => { o.userData.off = [(i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.2, -i * 1.1, i * .25]; o.visible = true; });
    }
    A.t += dt; const u = A.t / A.dur;
    const fx = Math.sin(A.yaw), fz = Math.cos(A.yaw), sx = Math.cos(A.yaw), sz = -Math.sin(A.yaw);
    A.o.forEach(o => {
      const [side, back, lag] = o.userData.off, v = (A.t - lag) / A.dur;
      if (v < 0 || v > 1) { o.visible = false; return; } o.visible = true;
      const { L, H } = o.userData, adv = (v - .5) * L * 1.1; /* 背を丸めて前へ進みながら、また沈む */
      o.position.set(A.p.x + fx * (adv + back) + sx * side, SEA - H / 2 + A.rise + (Math.sin(Math.PI * v) - 1) * H * 1.1, A.p.z + fz * (adv + back) + sz * side);
      o.rotation.set(0, A.yaw, 0); o.rotateX(-(v - .5) * .5);
    });
    if (u > 1 + .4) { A.t = -1; A.o.forEach(o => o.visible = false); A.left--; A.next = now + (A.left > 0 ? rnd(...A.gap) : rnd(...A.dive)); if (A.left <= 0) A.left = 0; }
  }
  /* 進む向きの片寄り：ほんの少しずつ移動して次の息つぎの場所へ */
  return { step(now, dt) { run(W, now, dt); run(D, now, dt); }, force() { W.next = D.next = 0; }, W, D };
}
