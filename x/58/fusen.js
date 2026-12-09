/* 付箋の 3D（2026-12-09 本人「道具を使うと景色の中に現れる小さな 3D」）
   記録室の謎（case.js）の手がかり五つ。各館の近くの杭に結ばれた荷札で、その場所で手がかりに合う道具を持つと、景色の中にすっと現れる。
   実寸のまま（杭の高さ約 1.7 m・紙垂のような紙の短冊 13×39 cm が風にゆれる）。強調する光や印は付けない。見つけたあとは、そこに残る。
   初代の筆跡の気配＝かすれた墨の筆あと（字としては読めない程度）。 */
import * as THREE from "three";

export function fusen(Q, W, SPN, CASE) {   /* SPN は使わない（降りる位置は館ごとに違う） */
  const S = Q.S, HN = Q.HN, CL = CASE.CL;
  const SITE = { hall: SPN.hall, yose: SPN.yose, lab: SPN.lab, port: SPN.port, town: SPN.town };
  const occ = (x, z) => { try { const o = W.occ(x, z); return !!(o && (o[0] || o[1])); } catch (e) { return false; } };
  const tex = (seed) => {
    const c = document.createElement("canvas"); c.width = 96; c.height = 288; const g = c.getContext("2d");
    g.fillStyle = "#e6dbc0"; g.fillRect(0, 0, 96, 288);
    let s = seed * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${120 + r() * 40},${100 + r() * 30},${70 + r() * 30},${0.05 + r() * 0.07})`; g.fillRect(r() * 96, r() * 288, 1 + r() * 2, 1 + r() * 7); }
    g.strokeStyle = "rgba(40,30,22,.5)"; g.lineCap = "round";
    for (let i = 0; i < 4; i++) { g.lineWidth = 3 + r() * 4; g.globalAlpha = 0.28 + r() * 0.2; g.beginPath(); const x0 = 28 + r() * 40, y0 = 50 + i * 62 + r() * 10; g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (r() - .5) * 40, y0 + 14 + r() * 8, x0 + (r() - .5) * 50, y0 + 26 + r() * 10); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = "#cfc3a4"; g.beginPath(); g.arc(48, 14, 6, 0, 7); g.fill(); g.fillStyle = "#6a5a42"; g.beginPath(); g.arc(48, 14, 2.5, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; return t;
  };
  const woodBase = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.92, transparent: true, opacity: 0 });
  const strM = new THREE.LineBasicMaterial({ color: 0x8a7a5a, transparent: true });
  const items = [];
  const mkItem = (c, i) => {
    const wood = woodBase.clone();
    const g = new THREE.Group(); g.visible = false; g.position.set(0, -50, 0);
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(.022, .03, 1.7, 7), wood); stake.position.y = .85; stake.rotation.z = (i % 2 ? .04 : -.05); g.add(stake);
    const tm = new THREE.MeshStandardMaterial({ map: tex(i + 3), roughness: .95, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .34, 6), wood); bar.rotation.z = Math.PI / 2; bar.position.set(.12, 1.58, 0); g.add(bar);
    const pv = new THREE.Group(); pv.position.set(.12, 1.57, 0); g.add(pv); pv.rotation.y = (i % 2 ? .5 : -.4);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(.13, .39), tm); tag.position.y = -.195; pv.add(tag); g.userData.pv = pv;
    const str = { material: { opacity: 0 } };
    S.add(g); items.push({ c, g, tm, wood, tag, str, ph: Math.random() * 6, v: 0, placed: 0, i });
  };
  CL.forEach(mkItem);
  /* 置き場所：道具を持ったとき、そこに立つ人の目の前（約 5 m・少し横）。人や建物や木に重ならない所。いちど置いたら動かさない */
  const place = it => {
    const dv = new THREE.Vector3(); Q.cam.getWorldDirection(dv); const dl = Math.hypot(dv.x, dv.z) || 1, fx = dv.x / dl, fz = dv.z / dl, lx = fz, lz = -fx;   /* いまの画面の向き */
    for (const d of [4.5, 5.5, 6.5, 3.8, 7.5, 8.5]) for (const l of (it.i % 2 ? [-.8, .8, -1.6, 1.6, 0] : [.8, -.8, 1.6, -1.6, 0])) {
      const x = W.x + fx * d + lx * l, z = W.z + fz * d + lz * l;
      if (occ(x, z) || occ(x + .4, z) || occ(x - .4, z) || occ(x, z + .4) || occ(x, z - .4) || HN(x, z) < Q.SEA + .4) continue;
      const pj = new THREE.Vector3(x, HN(x, z) + 1.2, z).project(Q.cam); if (pj.z > 1 || Math.abs(pj.x) > .5 || pj.y < -.42 || pj.y > .06) continue;   /* 画面の中ほど（下の釦と上の字の間）に見える所だけ */
      it.g.position.set(x, HN(x, z), z); it.placed = 1; return true;
    }
    return false;
  };
  let tool = "none"; addEventListener("qw-tool", e => { tool = (e.detail && e.detail.id) || "none"; });
  let last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (window.__qwHold || now - last < 90) return; const dt = Math.min(.3, (now - last) / 1000); last = now;
    const on = W && W.on;
    for (const it of items) {
      const found = !!CASE.st.f[it.c.id];
      const near = on && Math.hypot(W.x - it.c.cx, W.z - it.c.cz) < it.c.r + 2;
      const want = (near && it.c.tools.includes(tool)) || (found && near) ? 1 : 0;
      it.v += (want - it.v) * Math.min(1, dt * 1.6);
      if (want && !it.placed && !place(it)) continue;
      const vis = it.v > .02 && it.placed; it.g.visible = vis;
      if (vis) { it.tm.opacity = it.v; it.wood.opacity = it.v; it.g.userData.pv.rotation.z = Math.sin(now / 1100 + it.ph) * .12 + Math.sin(now / 430 + it.ph) * .03; it.g.traverse(o => { o.matrixAutoUpdate = true; o.matrixWorldAutoUpdate = true; o.updateMatrix(); }); it.g.matrixWorldNeedsUpdate = true; it.g.updateMatrixWorld(true); }   /* この世界は行列を自動で更新しない */
    }
  }
  requestAnimationFrame(tick);
  window.__fusen = items;
}
