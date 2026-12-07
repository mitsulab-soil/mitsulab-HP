/* 胡蝶島の博物館の中（2026-12-01 r25 P1）── 展示「古今東西の生き物の見方」。
   どれも出典で確かめた事実にもとづく模式（形は単純化し、数は幅で言う）：
   ・色の感度の山（ヒトの錐体 約 420・530・560 nm／ミツバチの視細胞 約 340・430・540 nm。Peitsch ほか 1992 など）
   ・ミツバチの複眼（働き蜂の片目に小さな眼 約 4,000〜6,000 個）
   ・マダニ（ユクスキュル『生物から見た世界』1934：酪酸のにおい・温かさ・毛の手ざわり）
   ・コウモリの反響定位（人に聞こえない 2 万 Hz より高い声の返り）
   ・マムシのピット器官（目と鼻のあいだの穴で、温かいものの赤外線を感じる）
   板の背景は使わない。字は透明の地に直接。 */
import * as THREE from "three";

const FONT = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
function label(lines, w, mob) {
  const cv = document.createElement("canvas"), sc = 2, W = 1024, lh = 46, H = lh * lines.length + 24; cv.width = W; cv.height = H;
  const c = cv.getContext("2d"); c.textBaseline = "top";
  lines.forEach((t, i) => { c.font = (i ? "400 " : "600 ") + (i ? 32 : 38) + "px " + FONT; c.fillStyle = i ? "#3b3630" : "#1f1b17"; c.fillText(t, 8, 8 + i * lh); });
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * H / W), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false }));
  m.renderOrder = 2; return m;
}
const gauss = (l, p, s) => Math.exp(-.5 * ((l - p) / s) ** 2);

export function buildMuseum(M, group, MOB) {
  if (!M) return null;
  const { x, z, fy } = M, G = new THREE.Group(); G.name = "museum-exhibits"; G.position.set(x, fy, z); group.add(G);
  const TL = new THREE.TextureLoader(), tx = (u, srgb = true) => { const t = TL.load("/x/02/tex/" + u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.7, .7); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const stoneM = new THREE.MeshStandardMaterial({ color: 0xd8d2c8, map: tx("rock_surface.webp"), normalMap: tx("rock_surface_n.webp", false), roughness: .8 }), darkM = new THREE.MeshStandardMaterial({ color: 0x2c2a27, roughness: .7 });
  const plinth = (px, pz, h = .95) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.7, h, .7), stoneM); b.position.set(px, h / 2, pz); b.castShadow = b.receiveShadow = true; G.add(b); return h; };

  /* 1. 奥の壁：見える光の帯と、感度の山（ヒトとミツバチ） */
  { const W = 4.2, y0 = 1.25, zW = -3.83, l0 = 300, l1 = 700, X = l => -W / 2 + (l - l0) / (l1 - l0) * W;
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 8; const c = cv.getContext("2d");
    for (let i = 0; i < 1024; i++) { const l = l0 + i / 1024 * (l1 - l0); let col;
      if (l < 380) col = "rgb(70,62,82)"; else { const h = 270 - (l - 380) / (700 - 380) * 270; col = `hsl(${h},70%,${l > 660 ? 40 : 50}%)`; } c.fillStyle = col; c.fillRect(i, 0, 1, 8); }
    const bt = new THREE.CanvasTexture(cv); bt.colorSpace = THREE.SRGBColorSpace;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W, .12, .03), new THREE.MeshStandardMaterial({ map: bt, roughness: .6 })); bar.position.set(0, y0, zW); G.add(bar);
    const curve = (peaks, col, yb, amp) => { for (const p of peaks) { const pts = []; for (let l = l0; l <= l1; l += 4) pts.push(new THREE.Vector3(X(l), yb + amp * gauss(l, p, p < 400 ? 28 : 45), zW + .02)); const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .012, 5), new THREE.MeshStandardMaterial({ color: col, roughness: .5 })); G.add(tb); } };
    curve([420, 530, 560], 0x3a3530, y0 + .12, .62);      // ヒト
    curve([340, 430, 540], 0x9a6a20, y0 + .85, .62);      // ミツバチ
    const a = label(["ヒトの目　感じる色の山は三つ（約 420・530・560 nm）"], 1.9); a.position.set(-W / 2 + .95, y0 + .66, zW + .03); G.add(a);
    const b = label(["ミツバチの目　山は紫外・青・緑（約 340・430・540 nm）", "人には見えない紫外（左の暗い帯）が見える"], 1.9); b.position.set(-W / 2 + .95, y0 + 1.6, zW + .03); G.add(b);
    const t = label(["同じ花を、ちがう色で見る", "古今東西の生き物の見方"], 1.6); t.position.set(1.15, y0 + 1.95, zW + .03); G.add(t);
    const s = label(["300 nm", ""], .3); s.position.set(-W / 2 + .15, y0 - .14, zW + .03); G.add(s);
    const e = label(["700 nm", ""], .3); e.position.set(W / 2 - .15, y0 - .14, zW + .03); G.add(e); }

  /* 2. ミツバチの複眼：小さな眼のならび（六角の面） */
  { const px = -2.55, pz = -1.9, h = plinth(px, pz);
    const g = new THREE.IcosahedronGeometry(.26, MOB ? 3 : 4); g.scale(.75, 1, .55);
    const eye = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: .28, metalness: .15, flatShading: true })); eye.position.set(px, h + .3, pz); eye.rotation.y = .6; G.add(eye);
    const l = label(["ミツバチの複眼", "小さな眼が、片目に約 4,000〜6,000 個", "一つ一つが、像のひと粒を受けもつ（模式）"], 1.1); l.position.set(px, h + .02, pz + .4); l.rotation.x = -.5; G.add(l); }

  /* 3. マダニ（ユクスキュル 1934） */
  { const px = -2.55, pz = -.1, h = plinth(px, pz);
    const tk = new THREE.Group(); tk.position.set(px, h + .06, pz); tk.scale.setScalar(.9); G.add(tk);
    const body = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), new THREE.MeshStandardMaterial({ color: 0x4a2c1e, roughness: .5 })); body.scale.set(1, .42, 1.3); body.position.y = .07; tk.add(body);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), darkM); cap.scale.set(1, .5, 1.1); cap.position.set(0, .1, .09); tk.add(cap);
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const a = -.7 + i * .45, pts = [new THREE.Vector3(sd * .08, .07, Math.sin(a) * .1), new THREE.Vector3(sd * .2, .12, Math.sin(a) * .16), new THREE.Vector3(sd * .29, 0, Math.sin(a) * .22)];
      tk.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, .008, 4), darkM)); }
    const l = label(["マダニ　ユクスキュル『生物から見た世界』1934", "待つあいだに受けとるのは三つだけ", "酪酸のにおい・体の温かさ・毛の手ざわり"], 1.1); l.position.set(px, h + .02, pz + .4); l.rotation.x = -.5; G.add(l); }

  /* 4. コウモリの反響定位：声の輪と、返る輪 */
  { const px = 2.55, pz = -1.9, h = plinth(px, pz);
    const bt = new THREE.Group(); bt.position.set(px, h + .35, pz); G.add(bt);
    const bd = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), darkM); bd.scale.set(1, .8, 1.6); bt.add(bd);
    for (const sd of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.12, .07, .26, .03); sh.lineTo(.2, -.02); sh.lineTo(.14, .0); sh.lineTo(.08, -.03); sh.closePath();
      const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0x2a2522, roughness: .8, side: THREE.DoubleSide })); w.rotation.x = -Math.PI / 2; w.scale.x = sd; bt.add(w); }
    const ringM = new THREE.LineBasicMaterial({ color: 0x5a7f8f, transparent: true, opacity: .8 });
    for (let k = 1; k <= 4; k++) { const r = k * .07, pts = []; for (let a = -.6; a <= .6; a += .06) pts.push(new THREE.Vector3(Math.sin(a) * r, 0, -Math.cos(a) * r - .05)); bt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringM)); }
    const fly = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), darkM); fly.position.set(0, 0, -.38); bt.add(fly);
    const l = label(["コウモリ", "人に聞こえない高い声（2 万 Hz より上）を出し", "返ってくる音で、虫の位置と動きを知る（模式）"], 1.1); l.position.set(px, h + .02, pz + .4); l.rotation.x = -.5; G.add(l); }

  /* 5. マムシのピット器官 */
  { const px = 2.55, pz = -.1, h = plinth(px, pz);
    const sn = new THREE.Group(); sn.position.set(px, h + .05, pz); G.add(sn);
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 3.2, r = .2 - t * .1; pts.push(new THREE.Vector3(Math.cos(a) * r, .03 + t * .06, Math.sin(a) * r)); }
    const skin = new THREE.MeshStandardMaterial({ color: 0x6b5a45, roughness: .55 });
    sn.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .028, 8), skin));
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10), skin); hd.scale.set(.8, .55, 1.4); const e = pts[pts.length - 1]; hd.position.set(e.x, e.y + .01, e.z + .04); sn.add(hd);
    for (const sd of [-1, 1]) { const pit = new THREE.Mesh(new THREE.SphereGeometry(.007, 8, 6), darkM); pit.position.set(e.x + sd * .03, e.y + .012, e.z + .085); sn.add(pit); }
    const l = label(["マムシ", "目と鼻のあいだの小さな穴（ピット器官）で", "温かいものが出す赤外線を感じる"], 1.1); l.position.set(px, h + .02, pz + .4); l.rotation.x = -.5; G.add(l); }

  /* 入口の上の名 */
  { const n = label(["博物館　生き物の見方"], 2.2); n.position.set(0, 4.5, 3.24); G.add(n); }

  /* 明かり：天井の一つだけ（影は落とさない） */
  const L = new THREE.PointLight(0xfff0dc, MOB ? 10 : 14, 9, 2); L.position.set(0, 3.6, -1.6); G.add(L);
  const pan = new THREE.Mesh(new THREE.BoxGeometry(2.4, .04, .5), new THREE.MeshBasicMaterial({ color: 0xfff6e8 })); pan.position.set(0, 4.07, -1.6); G.add(pan);
  return G;
}
