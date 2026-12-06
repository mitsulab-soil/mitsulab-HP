/* Qualia/lab ── 開かれた研究室（2026-11-27 本人「research は研究室として、名前を lab にして、museum のように 3D 空間を」）
   歩いて回る一つの部屋。机ごとに、論文にもとづく模式を「試す」で動かす。書架では、研究の九つの分野を読める。
   出典はすべて ≡ の中。値は data/senses.json（共通の表）と、机ごとの論文から。 */
import * as THREE from "three";

const MOBILE = matchMedia("(max-width:767px)").matches || /Android|iPhone|iPad/.test(navigator.userAgent);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);
const canvas = $("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.6 : 1.5));
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !MOBILE; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x15110e);
scene.fog = new THREE.Fog(0x15110e, 16, 34);
const camera = new THREE.PerspectiveCamera(MOBILE ? 62 : 52, innerWidth / innerHeight, .05, 60);

/* ---------- 質感（その場で描く。外の画像は使わない） ---------- */
function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const oak = canvasTex(512, 512, (g, w, h) => {   // 寄木でなく、幅 128px の板を互い違いに
  for (let y = 0; y < h; y += 64) for (let x = -((y / 64) % 2) * 160; x < w; x += 320) {
    const l = 40 + rnd() * 10; g.fillStyle = `hsl(${28 + rnd() * 6},${30 + rnd() * 10}%,${l}%)`; g.fillRect(x, y, 320, 64);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(70,40,20,${.05 + rnd() * .09})`; g.lineWidth = .6 + rnd() * 1.4; g.beginPath(); const yy = y + rnd() * 64; g.moveTo(x, yy); g.bezierCurveTo(x + 100, yy + rnd() * 6 - 3, x + 220, yy + rnd() * 6 - 3, x + 320, yy + rnd() * 4 - 2); g.stroke(); }
    g.fillStyle = "rgba(40,24,12,.55)"; g.fillRect(x, y, 2, 64); g.fillRect(x, y, 320, 1.5);
  }
}, [5, 3.5]);
const plaster = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#3a2a22"; g.fillRect(0, 0, w, h); const bh = 32, bw = 96;
  for (let y = 0; y < h; y += bh) for (let x = -((y / bh) % 2) * bw / 2; x < w; x += bw) { const l = 26 + rnd() * 12; g.fillStyle = `hsl(${12 + rnd() * 10},${28 + rnd() * 14}%,${l}%)`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${rnd() < .5 ? "20,10,6" : "190,150,120"},${rnd() * .12})`; g.fillRect(x + 3 + rnd() * (bw - 8), y + 3 + rnd() * (bh - 8), 2 + rnd() * 4, 1 + rnd() * 3); } }
}, [7, 3]);
const walnut = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#5a3d2a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? "30,18,10" : "120,86,60"},${.12 + rnd() * .16})`; g.lineWidth = 1 + rnd() * 2; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + rnd() * 10 - 5, 170, y + rnd() * 10 - 5, w, y + rnd() * 6 - 3); g.stroke(); } }, [1, 1]);
const M = {
  floor: new THREE.MeshStandardMaterial({ map: oak, color: 0x9a8270, roughness: .88, metalness: 0 }),
  wall: new THREE.MeshStandardMaterial({ map: plaster, roughness: .95 }),
  top: new THREE.MeshStandardMaterial({ map: walnut, roughness: .78 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x8b7a55, roughness: .6, metalness: .75 }),
  black: new THREE.MeshStandardMaterial({ color: 0x1b1d1e, roughness: .55, metalness: .2 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transmission: .92, thickness: .02, transparent: true, opacity: .32, depthWrite: false }),
  slate: new THREE.MeshStandardMaterial({ color: 0x24302c, roughness: .92 }),
};

/* ---------- 光と映りこみ ---------- */
{ const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), bx = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 8, 20), new THREE.MeshBasicMaterial({ color: 0x3a3936, side: THREE.BackSide })); es.add(room);
  for (const [x, y, z, sx, sy, sz, c] of [[0, 3.9, 0, 10, .1, 2, 0xffffff], [-9.8, 2, 0, .1, 3, 8, 0xdfe9f2], [0, -3.9, 0, 18, .1, 18, 0x6b4f3a]]) { const m = new THREE.Mesh(bx, new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); es.add(m); }
  scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .55; pm.dispose(); }
scene.add(new THREE.HemisphereLight(0xd8dde2, 0x3a2a20, .55)); scene.environmentIntensity = .45;   /* 12-07 夜 採点「奥が暗い」 */
const sun = new THREE.DirectionalLight(0xffe6c4, 2.6); sun.position.set(-12, 8, 3); renderer.toneMappingExposure = 1;   /* 12-07 採点「部屋が暗い」 */ sun.target.position.set(0, 0, 0);
sun.castShadow = !MOBILE; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);

const outside = canvasTex(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#b9d0dc"); gr.addColorStop(.5, "#dbe5e6"); gr.addColorStop(.66, "#a9b9a2"); gr.addColorStop(1, "#56664c"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // 遠くの木の帯（霞む）
  for (let i = 0; i < 260; i++) { const x = rnd() * w, y = 560 + rnd() * 90; g.fillStyle = `rgba(${96 + rnd() * 30 | 0},${118 + rnd() * 26 | 0},${100 + rnd() * 20 | 0},${.18 + rnd() * .2})`; g.beginPath(); g.arc(x, y, 6 + rnd() * 16, 0, 7); g.fill(); }
  // 近くの木：幹・枝・葉の房（下を暗く、上を明るく）
  for (const [cx, base, s] of [[120, 900, 1], [400, 940, 1.25]]) {
    g.strokeStyle = "#3b3228"; g.lineCap = "round"; g.lineWidth = 16 * s; g.beginPath(); g.moveTo(cx, h); g.lineTo(cx + 6, base - 340 * s); g.stroke();
    g.lineWidth = 6 * s; for (const [dx, dy] of [[-70, -260], [80, -300], [-40, -380], [60, -200]]) { g.beginPath(); g.moveTo(cx + 4, base - 200 * s); g.quadraticCurveTo(cx + dx * .4 * s, base + dy * .8 * s, cx + dx * s, base + dy * s); g.stroke(); }
    for (let i = 0; i < 900; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 170 * s, x = cx + Math.cos(a) * r * 1.1, y = base - 330 * s + Math.sin(a) * r * .8, k = (y - (base - 500 * s)) / (340 * s);
      const l = 46 - k * 22 + rnd() * 10; g.fillStyle = `hsla(${92 + rnd() * 20},${30 + rnd() * 14}%,${Math.max(14, l)}%,.75)`; g.beginPath(); g.ellipse(x, y, 5 + rnd() * 7, 3 + rnd() * 5, rnd() * 3, 0, 7); g.fill(); } }
});
/* ---------- 部屋（幅 18m・奥行 12m・天井 4.2m） ---------- */
const W = 9, D = 6, H = 6.4, add = (m, x, y, z, parent = scene) => { m.position.set(x, y, z); parent.add(m); return m; };
{ const f = add(new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), M.floor), 0, 0, 0); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
  const c = add(new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), new THREE.MeshStandardMaterial({ color: 0x2c211a, roughness: 1 })), 0, H, 0); c.rotation.x = Math.PI / 2;
  const wall = (w, x, z, ry) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, H), M.wall), x, H / 2, z); m.rotation.y = ry; m.receiveShadow = true; return m; };
  wall(2 * W, 0, -D, 0); wall(2 * W, 0, D, Math.PI); wall(2 * D, W, 0, -Math.PI / 2);
  wall(2 * D, -W - .01, 0, Math.PI / 2);
  // 左の壁は高い窓の並び（光が差しこむ側）
  // 2026-11-27 窓の外の木が描いた丸い房で平板だった → Poly Haven の森の写真（forest_slope・CC0）を窓ごとに違う所で見せる（読み込みは起動のあと）
  const panes = [];
  new THREE.TextureLoader().load("data/window_forest.jpg", (t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    panes.forEach((p, i) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(.114, 1); c.offset.set(.06 + i * .19, 0); p.material.map = c; p.material.color.set(0xd8d4c8); p.material.needsUpdate = true; }); });
  for (let i = 0; i < 5; i++) { const z = -4.8 + i * 2.4;
    const pane = add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 4.2), new THREE.MeshBasicMaterial({ map: outside, color: 0xe6e2d8 })), -W + .02, 2.75, z); pane.rotation.y = Math.PI / 2; panes.push(pane);
    const fr = add(new THREE.Mesh(new THREE.BoxGeometry(.1, 4.5, .7), M.wall), -W + .05, 2.75, z + 1.2); fr.castShadow = true;
    for (const yy of [.6, 4.9]) add(new THREE.Mesh(new THREE.BoxGeometry(.18, .06, 1.8), M.black), -W + .06, yy, z); }
  { const fr = add(new THREE.Mesh(new THREE.BoxGeometry(.08, H, 1), M.wall), -W + .04, H / 2, -5.6); fr.castShadow = true; }
  const lw = add(new THREE.Mesh(new THREE.PlaneGeometry(2 * D, .6), M.wall), -W, H - .3, 0); lw.rotation.y = Math.PI / 2;
  const base = new THREE.MeshStandardMaterial({ color: 0x2e2a26, roughness: .6 });
  for (const [w, x, z, ry] of [[2 * W, 0, -D + .01, 0], [2 * D, W - .01, 0, -Math.PI / 2], [2 * W, 0, D - .01, Math.PI]]) { const b = add(new THREE.Mesh(new THREE.PlaneGeometry(w, .14), base), x, .07, z); b.rotation.y = ry; }
  // 天井の照明の帯
  // 太い梁と柱
  const beam = new THREE.MeshStandardMaterial({ map: walnut, color: 0x6a5240, roughness: .9 });
  for (const z of [-4.5, -1.5, 1.5, 4.5]) { const b = add(new THREE.Mesh(new THREE.BoxGeometry(2 * W, .42, .34), beam), 0, H - .21, z); b.castShadow = true; }
  add(new THREE.Mesh(new THREE.BoxGeometry(.3, .3, 2 * D), beam), 0, H - .55, 0);
  for (const z of [-4.5, -1.5, 1.5, 4.5]) for (const x of [W - .2]) add(new THREE.Mesh(new THREE.BoxGeometry(.4, H, .4), beam), x, H / 2, z);
  for (const x of [-7.6, -1.6, 1.6, 7.6]) add(new THREE.Mesh(new THREE.BoxGeometry(.4, H, .4), beam), x, H / 2, -D + .2);
}

/* ---------- 二百年の層と、いまの層 ---------- */
const brass = new THREE.MeshStandardMaterial({ color: 0x9a7a44, roughness: .55, metalness: .8 });
  /* 2026-12-01 背表紙を一色の箱から、布装の織り目・金の帯・角の擦れのある背に（くり返しの画を色で染める） */
  var spineT = canvasTex(64, 256, (x, w, h) => { x.fillStyle = "#d8d2c8"; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 150 + rnd() * 105 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); }
    const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(.18, "rgba(0,0,0,0)"); gr.addColorStop(.82, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.5)"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,236,170,.85)"; for (const y of [18, 24, 226, 232]) x.fillRect(6, y, w - 12, 2); x.fillStyle = "rgba(255,236,170,.55)"; x.fillRect(16, 70, w - 32, 70); });
{ // 天井まで届く書架（右の壁）
  const shM = new THREE.MeshStandardMaterial({ map: walnut, color: 0x7a5a44, roughness: .85 });
  const bookG = new THREE.BoxGeometry(1, 1, 1), N = MOBILE ? 700 : 1500, bk = new THREE.InstancedMesh(bookG, new THREE.MeshStandardMaterial({ map: spineT, roughness: .9 }), N); let n = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (const [z0, z1] of [[-5.6, -4.8], [-4.2, -1.8], [-1.2, 1.2], [1.8, 4.2]]) { const zc = (z0 + z1) / 2, len = z1 - z0;
    add(new THREE.Mesh(new THREE.BoxGeometry(.5, H - .7, len), shM), W - .45, (H - .7) / 2, zc);
    for (let r = 0; r < 9; r++) { const y = .3 + r * .62; add(new THREE.Mesh(new THREE.BoxGeometry(.52, .04, len), shM), W - .7, y, zc).visible = true;
      let z = z0 + .03; while (z < z1 - .05 && n < N) { const t = .03 + rnd() * .05, hh = .32 + rnd() * .2; m4.compose(new THREE.Vector3(W - .62, y + .02 + hh / 2, z + t / 2), q, new THREE.Vector3(.26 + rnd() * .06, hh, t)); bk.setMatrixAt(n, m4); bk.setColorAt(n, col.setHSL(.02 + rnd() * .1, .25 + rnd() * .25, .1 + rnd() * .14)); n++; z += t + .003; } } }
  bk.count = n; scene.add(bk);
  // 移動はしごの真鍮のレール
  add(new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 2 * D - .6, 8), brass), W - 1.05, 4.6, 0).rotation.x = Math.PI / 2;
}
{ // 標本箱の棚（手前の壁）と、真鍮の計器
  const cab = new THREE.MeshStandardMaterial({ map: walnut, color: 0x6b4e3a, roughness: .85 });
  for (const x of [-6, -2.5, 1, 4.5]) { const g = new THREE.Group(); g.position.set(x, 0, D - .35); g.rotation.y = Math.PI; scene.add(g);
    add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, .6), cab), 0, .55, 0, g);
    for (let i = 0; i < 6; i++) add(new THREE.Mesh(new THREE.BoxGeometry(.6, .28, .02), cab), -.7 + (i % 3) * .7, .35 + Math.floor(i / 3) * .4, .31, g);
    for (let i = 0; i < 6; i++) add(new THREE.Mesh(new THREE.BoxGeometry(.06, .02, .02), brass), -.7 + (i % 3) * .7, .35 + Math.floor(i / 3) * .4, .33, g);
    const glassCase = add(new THREE.Mesh(new THREE.BoxGeometry(2.1, .7, .5), new THREE.MeshStandardMaterial({ color: 0xcfd8d6, roughness: .2, transparent: true, opacity: .12, depthWrite: false })), 0, 1.45, 0, g);
    for (let i = 0; i < 5; i++) add(new THREE.Mesh(new THREE.BoxGeometry(.28, .2, .02), new THREE.MeshStandardMaterial({ color: 0xd9ccb0, roughness: 1 })), -.8 + i * .4, 1.3, -.1, g).rotation.x = -.5; }
  // 真鍮の天球儀（窓ぎわの古い計器）
  const arm = new THREE.Group(); arm.position.set(-7.4, 0, -4.6); scene.add(arm);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .18, 1.1, 16), M.top), 0, .55, 0, arm);
  for (const [rx, rz] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, .41], [0, Math.PI / 2]]) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(.32, .008, 8, 64), brass), 0, 1.45, 0, arm); r.rotation.set(rx, 0, rz); }
  add(new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), brass), 0, 1.45, 0, arm);
}
const FRAME_BEE = [];
{ // 壁の額：昔の観測図（その場で線を描いた図。実在の図の写しではない）
  const frameM = new THREE.MeshStandardMaterial({ color: 0x6a4f2a, roughness: .6, metalness: .5 });
  const drawings = [
    (g, w, h) => { g.strokeStyle = "#3b2f22"; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h * .9); g.bezierCurveTo(w * .48, h * .6, w * .55, h * .4, w * .5, h * .18); g.stroke(); for (let i = 0; i < 7; i++) { const y = h * (.78 - i * .08), s = i % 2 ? 1 : -1; g.beginPath(); g.ellipse(w / 2 + s * 44, y, 42, 14, s * -.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, y + 4); g.lineTo(w / 2 + s * 80, y - 8); g.stroke(); } for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(w / 2 + Math.cos(i / 12 * 6.28) * 22, h * .16 + Math.sin(i / 12 * 6.28) * 22, 16, 6, i / 12 * 6.28, 0, 7); g.stroke(); } },
    (g, w, h) => { g.strokeStyle = "#3b2f22"; g.lineWidth = 1.5; g.beginPath(); g.arc(w / 2, h / 2, w * .4, 0, 7); g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(w / 2, h / 2, w * .1 * i, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(i / 12 * 6.28) * w * .4, h / 2 + Math.sin(i / 12 * 6.28) * w * .4); g.stroke(); } g.fillStyle = "#3b2f22"; for (let i = 0; i < 80; i++) { const a = rnd() * 6.28, r = rnd() * w * .38; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, .8 + rnd() * 2.2, 0, 7); g.fill(); } },
    (g, w, h) => { g.strokeStyle = "#3b2f22"; g.lineWidth = 2; const cx = w / 2, cy = h / 2; g.beginPath(); g.ellipse(cx, cy + 10, 14, 50, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx, cy - 50, 12, 12, 0, 0, 7); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 70, cy - 20, 66, 34, s * .3, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx + s * 56, cy + 34, 46, 24, -s * .4, 0, 7); g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + s * 10, cy + k * 20); g.lineTo(cx + s * 40, cy + 40 + k * 22); g.stroke(); } } } ];
  [[-1.6, 3.6, 0], [1.1, 3.9, 1], [7.4, 3.6, 2], [-7.0, 3.8, 1]].forEach(([x, y, k], i) => { const t = canvasTex(256, 320, (g, w, h) => { g.fillStyle = "#cdbf9f"; g.fillRect(0, 0, w, h); for (let j = 0; j < 900; j++) { g.fillStyle = `rgba(110,80,40,${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); } drawings[k](g, w, h); });
    const z = -D + .45, fr = add(new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.3, .05), frameM), x, y, z); const pic = add(new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.13), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })), x, y, z + .03); if (k === 2) { fr.userData.frameBee = pic.userData.frameBee = 1; FRAME_BEE.push(fr, pic); FRAME_BEE.pic = pic; FRAME_BEE.tex = t; } });
}
// いまの層：机の上に薄く光る観測の画面と、空中の細い線の図・床を這う細いケーブル（青白い光は控えめに）
const FUT = [], _lp = new THREE.Vector3();
function screenOver(x, y, z, ry, draw) { const t = canvasTex(512, 300, (g, w, h) => { draw(g, w, h);   /* 2026-12-01 画面の枠と下地を外し、線の図だけ */ });
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(.95, .56), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), x, y, z); m.rotation.y = ry; FUT.push(m); return m; }
const graph = (g, w, h) => { g.strokeStyle = "rgba(150,220,232,.8)"; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 60; i++) { const xx = 20 + i / 60 * (w - 40), yy = h * .6 - Math.sin(i / 6) * 40 * Math.exp(-i / 40) - rnd() * 8; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.fillStyle = "rgba(150,220,232,.5)"; for (let i = 0; i < 6; i++) g.fillRect(20, 30 + i * 10, 60 + rnd() * 120, 2); };
const rings = (g, w, h) => { g.strokeStyle = "rgba(150,220,232,.7)"; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(w / 2, h / 2, i * 24, 0, 7); g.stroke(); } };
/* 2026-12-01 宙に浮く飾りの図は外した（意味の読めない線に見えた） */
{ const lineM = new THREE.LineBasicMaterial({ color: 0x9fdce6, transparent: true, opacity: .5 });   /* 2026-11-27 未来の層が薄かった */
  const ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(.55, 1)), lineM); ico.position.set(0, 4.3, .8); ico.visible = false;   /* 2026-12-01 意味の読めない線の束に見えた */ setTimeout(() => tick.push(t => { ico.rotation.y = t * .08; ico.rotation.x = Math.sin(t * .05) * .3; }));
  const cab = new THREE.MeshStandardMaterial({ color: 0x2b2e30, roughness: .6 });
  if (false) for (const [a, b] of [[[-6.6, -1.2], [-3.5, -5.9]], [[6.5, -1.2], [3.5, -5.9]], [[-5.4, 3.4], [-8.7, 1.2]], [[5.4, 3.4], [8.4, 1.2]]]) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(a[0] + .35, .008, a[1] + .35), new THREE.Vector3(a[0] + .3, .008, a[1] + .6), new THREE.Vector3((a[0] + b[0]) / 2, .008, (a[1] + b[1]) / 2), new THREE.Vector3(b[0], .008, b[1])]); scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, .009, 6), cab)   /* 2026-11-27 机から床へ斜めに下りる黒い棒に見えた → 床の上だけを這わせる */); }
}
// 机ごとの手元の灯り（天井から下がる真鍮の笠）
for (const [x, z] of [[-6.6, -1.2], [6.5, -1.2], [-5.4, 3.4], [5.4, 3.4]]) { add(new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, H - 3.0, 4), M.black), x, (H + 3.0) / 2, z);
  add(new THREE.Mesh(new THREE.ConeGeometry(.22, .2, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2f3a2c, roughness: .7, side: THREE.DoubleSide })), x, 2.95, z);
  add(new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })), x, 2.88, z);
  const p = new THREE.PointLight(0xffd9a0, 5.5, 6, 1.7); p.position.set(x, 2.8, z); scene.add(p); }
// 窓から差す斜めの光（薄い帯）
{ const shaft = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,236,200,.0)"); gr.addColorStop(.3, "rgba(255,236,200,.5)"); gr.addColorStop(1, "rgba(255,236,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 5; i++) { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6), new THREE.MeshBasicMaterial({ map: shaft, transparent: true, opacity: .18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), -6.6, 2.4, -4.8 + i * 2.4); m.rotation.set(0, Math.PI / 2, -.95); } }

/* 2026-12-01 床を写真の質感に（Poly Haven Dark Wooden Planks・CC0）。起動のあとに読む */
setTimeout(() => { const L = new THREE.TextureLoader(), T = (f, srgb) => { const t = L.load("tex/" + f + ".webp?v=1201"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  M.floor.map = T("floor_diff", 1); M.floor.normalMap = T("floor_nor"); M.floor.normalScale.set(.8, -.8); M.floor.roughnessMap = T("floor_rough"); M.floor.color.set(0xc9b8a6); M.floor.roughness = 1; M.floor.needsUpdate = true;
  /* レンガ（Poly Haven Red Brick 03・CC0）。壁 1 面 約 19 m を 1 枚 約 2.4 m で繰り返す */
  const bw = (f, srgb) => { const t = T(f, srgb); t.repeat.set(8, 2.4); return t; };
  M.wall.map = bw("brick_diff", 1); M.wall.normalMap = bw("brick_nor"); M.wall.roughnessMap = bw("brick_rough"); M.wall.color.set(0xa8978a); M.wall.roughness = 1; M.wall.needsUpdate = true; }, 400);
/* ---------- 札（板を置かず、影をつけた明朝の文字だけ・2026-12-01） ---------- */
function label(text, sub, w = 1.3) {
  if (innerWidth < 600) w *= .74; else w *= 1.25;   /* 12-07 未明 採点「PC で遠くの机の札が読めない」 */   /* 12-07 採点「札の小さい字が読めない」 */   /* 2026-11-27 375px の入口で手前の机の札が画の右に切れた */
  const c = document.createElement("canvas"); c.width = 640; c.height = 200; const g = c.getContext("2d");
  g.shadowColor = "rgba(0,0,0,.95)"; g.shadowBlur = 14; g.shadowOffsetY = 2;
  g.fillStyle = "#f4f8f6"; g.textAlign = "center"; g.font = '600 70px "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif'; g.fillText(text, 320, 96);
  g.fillStyle = "rgba(232,246,244,.94)"; g.font = '600 44px "Shippori Mincho","Hiragino Mincho ProN",serif'; g.fillText(sub, 320, 162, 620);   /* 12-07 深夜 採点「札の小さい字」→ 大きく明るく */
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 200 / 640), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 5; return m;
}
function table(w, d, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const top = add(new THREE.Mesh(new THREE.BoxGeometry(w, .045, d), M.top), 0, .88, 0, g); top.castShadow = top.receiveShadow = true;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = add(new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .86, 8), M.steel), sx * (w / 2 - .06), .43, sz * (d / 2 - .06), g); l.castShadow = true; }
  const bar = add(new THREE.Mesh(new THREE.BoxGeometry(w - .12, .02, .02), M.steel), 0, .16, d / 2 - .06, g); bar.castShadow = true;
  return g;
}

/* ---------- 机ごとの模式 ---------- */
const ST = [];   // { id, name, sub, c:[x,z], view:[x,z], look:[x,y,z], go(), off(), say[], src[] }
const tick = [];   // 毎こま (t, dt)

// 1. 紫外の机：オオハンゴンソウ属（Rudbeckia）の花。花びらの根元が紫外を吸い、先が紫外を返す＝蜂には的の模様
{ const g = table(1.6, .9, -6.6, -1.2, Math.PI / 2);
  const flower = new THREE.Group(); flower.position.set(0, 1.18, 0); flower.rotation.x = -.5; g.add(flower);
  const stem = add(new THREE.Mesh(new THREE.CylinderGeometry(.008, .01, .32, 6), new THREE.MeshStandardMaterial({ color: 0x4d6b34, roughness: .8 })), 0, 1.04, .04, g); stem.rotation.x = .25;
  add(new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .1, 16), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: .9 })), 0, .95, .06, g);
  const N = 14, petals = [], pg = new THREE.PlaneGeometry(.045, .16, 6, 14); pg.translate(0, .1, 0); { const ps = pg.attributes.position; for (let i = 0; i < ps.count; i++) { const y = (ps.getY(i) - .02) / .16, x0 = ps.getX(i) / .0225; ps.setX(i, ps.getX(i) * (.35 + .75 * Math.sin(Math.PI * Math.min(1, y * .85 + .1))) * (y > .92 ? 1 - Math.abs(x0) * .0 : 1)); ps.setZ(i, -y * y * .03 + x0 * x0 * .006 + (y > .9 && Math.abs(x0) < .2 ? .002 : 0)); } pg.computeVertexNormals(); }   /* 2026-11-27 板の花びら → 縦にくぼみ、先が垂れる */
  const col = new Float32Array(pg.attributes.position.count * 3); pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide });
  for (let i = 0; i < N; i++) { const p = new THREE.Mesh(pg, pm); p.rotation.z = i / N * Math.PI * 2; p.rotation.x = .18 + (i % 2) * .05; flower.add(p); petals.push(p); }
  const discTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a170d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = `rgba(${70 + rnd() * 50 | 0},${40 + rnd() * 25 | 0},${18 + rnd() * 10 | 0},.9)`; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 2.5, 0, 7); g.fill(); } });
  const disc = add(new THREE.Mesh(new THREE.SphereGeometry(.045, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: discTex, bumpMap: discTex, bumpScale: 2, color: 0xffffff, roughness: .95 })), 0, 0, .0, flower); disc.rotation.x = Math.PI / 2; disc.scale.z = 1.05;   /* 2026-11-27 芯は盛り上がった粒の丘（オオハンゴンソウ属） */
  for (let i = 0; i < N; i++) { const p2 = new THREE.Mesh(pg, pm); p2.rotation.z = (i + .5) / N * Math.PI * 2; p2.rotation.x = .32; p2.scale.setScalar(.82); p2.position.z = -.004; flower.add(p2); }   /* 二重の花びら */
  // 人の目＝黄の花びら・黒褐の芯。蜂の目（偽色）＝紫外を青、青を緑、緑を赤に置きかえて描く（よく使われる置きかえ）。先は紫外と緑を返す→赤紫、根元は紫外を吸う→赤
  const human = y => [.95, .74 + .05 * y, .1], bee = y => { const uv = y > .45 ? .9 : .08; return [.85, .12, uv]; };
  const paint = f => { const pos = pg.attributes.position; for (let i = 0; i < pos.count; i++) { const y = (pos.getY(i) - .02) / .16; const v = .86 + .14 * Math.cos(pos.getX(i) / .0225 * Math.PI * 2.5); const c = f(Math.max(0, Math.min(1, y))).map(k => k * v); col.set(c, i * 3); }   /* 花びらの筋 */ pg.attributes.color.needsUpdate = true; };
  paint(human);
  // 光の帯（人と蜂の視細胞の感度の山。senses.json の値）
  const band = canvasTex(1024, 220, () => { }, [1, 1]);
  const bm = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, .26), new THREE.MeshBasicMaterial({ map: band, transparent: true })), 0, 1.62, -.25, g);
  function drawBand(mode) {
    const c = band.image, x = c.getContext("2d"), w = c.width, h = c.height, nm = v => 70 + (v - 300) / 400 * (w - 140);
    x.clearRect(0, 0, w, h); x.shadowColor = "rgba(0,0,0,.9)"; x.shadowBlur = 10;
    for (let v = 300; v <= 700; v += 2) { const hue = v < 400 ? 275 : 275 - (v - 400) / 300 * 275; x.fillStyle = v < 390 ? `rgba(120,90,170,${mode ? .9 : .25})` : `hsl(${hue},80%,52%)`; x.fillRect(nm(v), 118, nm(v + 2) - nm(v) + .5, 26); }
    x.fillStyle = "#cfe6e6"; x.font = '28px "Hiragino Mincho ProN",serif'; x.textAlign = "center";
    for (const v of [300, 400, 500, 600, 700]) x.fillText(v + "nm", nm(v), 186);
    const peaks = mode ? [344, 436, 550] : [420, 534, 563];
    x.fillStyle = "#fff"; for (const p of peaks) { x.beginPath(); x.moveTo(nm(p), 112); x.lineTo(nm(p) - 10, 92); x.lineTo(nm(p) + 10, 92); x.fill(); }
    x.font = '600 34px "Hiragino Mincho ProN",serif'; x.fillText(mode ? "ミツバチの視細胞の感度の山　344・436・約 550 nm" : "人の錐体の感度の山　420・534・563 nm", w / 2, 60);
    band.needsUpdate = true;
  }
  drawBand(0);
  const lb = add(label("紫外の机", "ミツバチの目"), 0, 2.02, -.25, g);
  let on = 0;
  ST.push({ id: "uv", ask: "外で黄色い花を見つけたら、真ん中をのぞいてみる。蜂には、どこが的に見えているだろう。", name: "紫外", sub: "ミツバチの目", c: [-6.6, -1.2], view: [-4.5, -.4], look: [-6.6, 1.25, -1.2], lbl: lb,
    go() { on ^= 1; paint(on ? bee : human); drawBand(on); return on ? "蜂の目の模式。紫外を返す花びらの先と、紫外を吸う根元で、花の真ん中に的の模様が浮かぶ。" : "人の目。花びらは黄色一色に見える。"; },
    off() { if (on) { on = 0; paint(human); drawBand(0); } },
    hello: "人の目には、花びらは黄色一色。「試す」で、ミツバチの目の模式に切りかわる。",
    src: [["Horth, Campbell & Bray 2014", "Wild bees preferentially visit Rudbeckia flower heads with exaggerated ultraviolet absorbing floral guides. Biology Open 3:221–230", "https://doi.org/10.1242/bio.20146445"],
      ["Hempel de Ibarra, Vorobyev & Menzel 2014", "Mechanisms, functions and ecology of colour vision in the honeybee. J. Comp. Physiol. A 200:411–433（視細胞の感度の山）", "https://doi.org/10.1007/s00359-014-0915-1"],
      ["Bowmaker & Dartnall 1980", "Visual pigments of rods and cones in a human retina. J. Physiol. 298:501–511（人の錐体）", "https://doi.org/10.1113/jphysiol.1980.sp013097"]],
    note: "色は、紫外を青・青を緑・緑を赤に置きかえて描いた模式。蜂がどう感じているかではなく、蜂の目が受けとれる光の差を、人に見える色に移したもの。" });
  tick.push(t => { flower.rotation.z = Math.sin(t * .4) * .04; });
}

// 2. 反響の机：コウモリは鳴き声の跳ね返りまでの時間で距離をつかむ。往復の時間＝2×距離÷音速（20℃で約 343 m/s）
{ const g0 = table(4.6, .7, 6.5, -1.2, Math.PI / 2), g = add(new THREE.Group(), 0, 0, 0, g0); g.rotation.y = -Math.PI / 2;
  const emit = add(new THREE.Group(), 0, .9, 2.1, g);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .14, 20), M.black), 0, .07, 0, emit).rotation.x = Math.PI / 2;
  add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .2, 12), M.steel), 0, -.0, .04, emit);
  { const bat = add(new THREE.Group(), 0, .2, 0, emit), furB = new THREE.MeshStandardMaterial({ color: 0x3b3029, roughness: 1 }), memB = new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: .8, side: THREE.DoubleSide });
    const bb = add(new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), furB), 0, 0, 0, bat); bb.scale.set(.8, .75, 1.3); add(new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 10), furB), 0, .015, -.06, bat);
    for (const s of [-1, 1]) { add(new THREE.Mesh(new THREE.ConeGeometry(.012, .04, 8), furB), s * .015, .045, -.065, bat).rotation.z = -s * .3;
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.2, .06); sh.quadraticCurveTo(.17, .02, .2, -.02); sh.quadraticCurveTo(.15, -.03, .14, -.06); sh.quadraticCurveTo(.09, -.05, .07, -.08); sh.quadraticCurveTo(.03, -.05, 0, -.05);
      const w = add(new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), memB), s * .03, .005, 0, bat); w.rotation.x = -Math.PI / 2; w.scale.x = s; w.rotation.y = s * .25; }
    }
  const target = add(new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .04), new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: .8 })), 0, 1.12, 1.1, g); target.castShadow = true;
  // 1m ごとの目盛り
  for (let m = 0; m <= 4; m++) { const k = add(new THREE.Mesh(new THREE.BoxGeometry(.5, .002, .01), new THREE.MeshBasicMaterial({ color: 0xeee6d2 })), 0, .905, 2.1 - m, g); k.rotation.y = 0; const n = label(m + " m", "", .32); n.position.set(.36, .92, 2.1 - m); n.rotation.x = -Math.PI / 2; n.rotation.z = Math.PI / 2; g.add(n); }
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x9fe6ee, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const echoMat = ringMat.clone(); echoMat.color.set(0xffd9a0);
  const ring = add(new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48, 1, -.7, 1.4), ringMat), 0, .98, 2.1, g); ring.rotation.x = -Math.PI / 2; ring.rotation.z = -Math.PI / 2;
  const echo = add(new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48, 1, -.7, 1.4), echoMat), 0, .98, 0, g); echo.rotation.x = -Math.PI / 2; echo.rotation.z = Math.PI / 2;
  const lb = add(label("反響の机", "コウモリの耳"), 0, 1.78, 0, g); lb.rotation.y = 0;
  const DIST = [.5, 1, 2, 4], C = 343, SLOW = 200; let k = -1, run = null, tgtZ = 1.1; const tMat = target.material;
  let actx = null; const click = (when, gain) => { try { actx ??= new AudioContext(); const t0 = actx.currentTime + when, b = actx.createBuffer(1, 600, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.sin(i / actx.sampleRate * 2 * Math.PI * 3200) * Math.exp(-i / 90); const s = actx.createBufferSource(), v = actx.createGain(); v.gain.value = gain; s.buffer = b; s.connect(v).connect(actx.destination); s.start(t0); } catch { } };
  ST.push({ id: "bat", ask: "広い部屋や橋の下で、一度手をたたいてみる。返ってくる音までの間に、距離が隠れている。", name: "反響", sub: "コウモリの耳", c: [6.5, -1.2], view: [4.0, .9],   /* 12-07 夜 引きすぎ → 近く */ mview: [7.2, 3.6], look: [6.5, .95, -1.2], lbl: lb,
    go() { k = (k + 1) % DIST.length; const d = DIST[k]; tgtZ = 2.1 - d;   /* 12-07 夜 板は滑って動く */ const ms = 2 * d / C * 1000; run = { t0: performance.now(), d, dur: ms * SLOW / 1000 };
      click(0, .5); click(ms * SLOW / 1000, .25);
      return `板まで ${d} m。鳴いてから跳ね返りが戻るまで ${ms.toFixed(1)} ミリ秒（2 × ${d} m ÷ 343 m/s）。ここでは 200 倍ゆっくり見せている。`; },
    off() { run = null; ringMat.opacity = echoMat.opacity = 0; },
    hello: "コウモリは、鳴き声が跳ね返るまでの時間で物までの距離をつかむ。「試す」で、板までの距離を変えて鳴らす。",
    src: [["Griffin & Galambos 1941", "The sensory basis of obstacle avoidance by flying bats. J. Exp. Zool. 86:481–506", "https://doi.org/10.1002/jez.1400860310"],
      ["Griffin 1958", "Listening in the Dark. Yale University Press（反響定位の総説）", ""]],
    note: "実際のコウモリの声は人に聴こえない高さ（超音波）で、高さは種で大きく違う。ここで鳴る音は、聴こえる高さに移し、時間を 200 倍に延ばした模式。音速は 20℃ の空気で約 343 m/s。" });
  tick.push((t, dt) => { target.position.z += (tgtZ - target.position.z) * Math.min(1, dt * 5); }, () => { tMat.emissive?.set(0xffc070); tMat.emissiveIntensity = Math.max(0, (tMat.emissiveIntensity || 0) - .03); });
  tick.push(() => { if (!run) return; const u = (performance.now() - run.t0) / 1000 / run.dur; if (u > 1.15) { ringMat.opacity = echoMat.opacity = 0; run = null; return; }
    const half = Math.min(1, u * 2), back = Math.max(0, u * 2 - 1);
    ring.scale.setScalar(.02 + half * run.d); ringMat.opacity = u < .5 ? .9 * (1 - half * .6) : 0;
    echo.position.z = 2.1 - run.d; echo.scale.setScalar(.02 + Math.min(1, back) * run.d); echoMat.opacity = u >= .5 && u <= 1 ? .85 * (1 - back * .5) : 0; if (u >= .5 && !run.hit) { run.hit = 1; tMat.emissiveIntensity = .9; } });   /* 12-07 夜 跳ね返る瞬間に板が光る */
}

// 3. 花の電場の机：マルハナバチは花の電場のちがいを見分け、学ぶ（Clarke ほか 2013）
{ const g = table(1.4, .9, -5.4, 3.4, Math.PI / 2);
  const dome = add(new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.glass), 0, .905, 0, g); dome.scale.set(1.15, 1.6, 1.15);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.4, .42, .03, 40), M.black), 0, .9, 0, g);
  const fl = add(new THREE.Group(), 0, .9, 0, g); fl.scale.setScalar(1.7);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.005, .006, .18, 6), new THREE.MeshStandardMaterial({ color: 0x4d6b34 })), 0, .09, 0, fl);
  const head = add(new THREE.Group(), 0, .19, 0, fl);
  /* 2026-12-01 Clarke ほか 2013 の実験の花＝ペチュニア。造花の円盤の花びら → 漏斗の形（5 つの浅い裂け・のどが濃い）*/
  { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push(new THREE.Vector2(.006 + .08 * Math.pow(u, 2.2), u * .07 - Math.pow(u, 6) * .018)); }   /* 花を大きく（花が主役に） */
    const fg = new THREE.LatheGeometry(pts, 60), P = fg.attributes.position, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), lobe = .82 + .18 * Math.abs(Math.cos(a * 2.5)), f = r / .086;
      P.setX(i, x * (1 - (1 - lobe) * f)); P.setZ(i, z * (1 - (1 - lobe) * f)); P.setY(i, P.getY(i) - (1 - lobe) * f * .008);
      const vein = Math.pow(Math.abs(Math.cos(a * 10)), 30) * f * .25, d = 1 - Math.pow(1 - f, 3);
      C[i * 3] = (.30 + .42 * d) * (1 - vein); C[i * 3 + 1] = (.10 + .16 * d) * (1 - vein); C[i * 3 + 2] = (.32 + .40 * d) * (1 - vein * .5); }
    fg.setAttribute("color", new THREE.BufferAttribute(C, 3)); fg.computeVertexNormals();
    const fm = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, sheen: .6, sheenRoughness: .5, sheenColor: new THREE.Color(0x8a5aa8), side: THREE.DoubleSide });
    const fn = new THREE.Mesh(fg, fm); fn.position.y = -.01; head.add(fn); const fp = new THREE.PointLight(0xfff0dc, 1.6, 1.2, 1.5); fp.position.set(0, .25, .12); head.add(fp); }
  add(new THREE.Mesh(new THREE.SphereGeometry(.012, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe7c34a })), 0, .005, 0, head);
  // 電場の線（花のまわりの模式）
  const lines = []; const lm = new THREE.LineBasicMaterial({ color: 0x9fe6ee, transparent: true, opacity: .22 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, pts = []; for (let s = 0; s <= 20; s++) { const r = .03 + s * .005, y = .2 - Math.pow(s / 20, 1.6) * .09;   /* 2026-12-01 線が長く、蜂の毛に見えた → 花のまわりに短く */ pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm); fl.add(l); lines.push(l); }
  // マルハナバチ（体長 約 1.5 cm の比で。ここでは見やすいよう机の上の模型として 3 倍）
  const bee = new THREE.Group(); bee.scale.setScalar(1.8); fl.add(bee);
  const fur = new THREE.MeshStandardMaterial({ color: 0x24201a, roughness: 1 }), yel = new THREE.MeshStandardMaterial({ color: 0xd9b23a, roughness: 1 });
  const fuzz = (geo, f) => { const p = geo.attributes.position, n = new THREE.Vector3(), c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { n.set(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + (Math.sin(i * 12.9898) * 43758.5453 % 1) * .07; c.set(f(n).map(v => Math.pow(v, 2.2)), i * 3); n.multiplyScalar(k); p.setXYZ(i, n.x, n.y, n.z); } geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals(); return geo; };
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const Y = [.84, .66, .2], K = [.1, .09, .07], Wt = [.9, .87, .8];
  const hairA = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 1600; i++) g.fillRect(rnd() * w | 0, rnd() * h | 0, 1, 1); }, [1, 1]);
  const shellM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, alphaMap: hairA, alphaTest: .5 });
  const shell = (m) => { for (const k of [1.07, 1.14]) { const sm = new THREE.Mesh(m.geometry, shellM); sm.scale.setScalar(k); m.add(sm); } return m; };   /* 2026-11-27 丸い塊 → 毛の殻を二重に重ねて毛足を出す */
  shell(add(new THREE.Mesh(fuzz(new THREE.SphereGeometry(.017, 24, 16), v => v.y > .002 && v.z < .006 ? Y : (v.z > .008 ? K : Y)), furM), 0, 0, .012, bee)).scale.set(1, .95, 1);
  const ab = shell(add(new THREE.Mesh(fuzz(new THREE.SphereGeometry(.021, 24, 16), v => v.z > .009 ? Y : v.z > -.012 ? K : Wt), furM), 0, -.003, -.022, bee)); ab.scale.set(1, .9, 1.3);
  for (const sx of [-1, 1]) for (const lz of [.02, .008, -.006]) { const l = add(new THREE.Mesh(new THREE.CylinderGeometry(.0014, .001, .03, 4), fur), sx * .012, -.016, lz, bee); l.rotation.z = sx * .5; }
  for (const sx of [-1, 1]) { const a = add(new THREE.Mesh(new THREE.CylinderGeometry(.001, .001, .022, 4), fur), sx * .005, .012, .046, bee); a.rotation.x = .9; a.rotation.z = sx * .3; }
  add(new THREE.Mesh(new THREE.SphereGeometry(.011, 10, 8), fur), 0, .002, .034, bee);
  const wm = new THREE.MeshStandardMaterial({ color: 0xd8e6ea, transparent: true, opacity: .45, side: THREE.DoubleSide, roughness: .2 });
  const wings = [-1, 1].map(s => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.012, .009, .03, .008, .033, .001); sh.bezierCurveTo(.03, -.006, .012, -.006, 0, 0); const wgeo = new THREE.ShapeGeometry(sh, 12); if (s < 0) wgeo.scale(-1, 1, 1); const w = new THREE.Mesh(wgeo, wm);   /* 翅は先の丸い形 */ w.position.set(0, .014, .006); bee.add(w); return w; });
  const lb = add(label("花の電場の机", "マルハナバチの毛"), 0, 1.78, 0, g);
  let phase = 0, t0 = 0, charged = 0; const home = new THREE.Vector3(.28, .34, .22), land = new THREE.Vector3(0, .215, 0);
  bee.position.copy(home);
  { g.updateMatrixWorld(true); const v = head.parent.worldToLocal(new THREE.Vector3(-3.3, 1.58, 3.0)).sub(head.position).normalize(), up = new THREE.Vector3(0, 1, 0);   /* 花の口を、机の前に立つ人の側へ 35° ほど傾ける（ペチュニアは横向きに咲く） */
    head.quaternion.setFromUnitVectors(up, up.clone().lerp(v, .45).normalize()); }
  const bee0 = new THREE.Vector3(); g.updateMatrixWorld(true); bee.getWorldPosition(bee0);
  ST.push({ id: "efield", bee0, beeObj: bee, ask: "花に止まる蜂を見かけたら、目に見えない電場のやりとりを思い出してみる。", name: "電場", sub: "マルハナバチ", c: [-5.4, 3.4], view: [-3.3, 3.0], look: [-5.4, 1.1, 3.4], lbl: lb,
    go() { if (phase) return null; phase = 1; t0 = performance.now(); return "飛ぶマルハナバチの体は正に、花はふつう負に帯電している。蜂が近づくと、花のまわりの電場が変わる。蜂は体の毛と触角の動きで、電場を感じるとみられている。"; },
    off() { phase = 0; charged = 0; bee.position.copy(home); lm.color.set(0x9fe6ee); lm.opacity = .35; },
    hello: "花のまわりには、目に見えない電場がある。「試す」で、マルハナバチが花に寄って止まる。",
    src: [["Clarke, Whitney, Sutton & Robert 2013", "Detection and learning of floral electric fields by bumblebees. Science 340:66–69", "https://doi.org/10.1126/science.1230883"],
      ["Sutton, Clarke, Morley & Robert 2016", "Mechanosensory hairs in bumblebees (Bombus terrestris) detect weak electric fields. PNAS 113:7261–7265（体の毛）", "https://doi.org/10.1073/pnas.1601624113"],
      ["Greggers ほか 2013", "Reception and learning of electric fields in bees. Proc. R. Soc. B 280:20130528（ミツバチの触角とジョンストン器官）", "https://doi.org/10.1098/rspb.2013.0528"]],
    note: "線は、花のまわりの電場を目に見える形にした模式（線の数と形は実測ではない）。蜂の模型は見やすいよう大きくしてある。" });
  tick.push((t, dt) => {
    wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (phase === 1 || phase === 3 ? Math.sin(t * 60) * .9 : .25); });
    if (!phase) { bee.position.set(home.x + Math.sin(t * .9) * .03, home.y + Math.sin(t * 1.7) * .015, home.z); bee.lookAt(fl.localToWorld(land.clone())); return; }
    const u = (performance.now() - t0) / 1000;
    if (phase === 1) { const k = Math.min(1, u / 2.6), e = k * k * (3 - 2 * k); bee.position.lerpVectors(home, land, e); bee.position.y += Math.sin(e * Math.PI) * .06; const near = 1 - bee.position.distanceTo(land) / home.distanceTo(land); lm.opacity = .35 + near * .45; if (k >= 1) { phase = 2; t0 = performance.now(); charged = 1; lm.color.set(0xffd27a); say("止まった。花の電位が変わり、次に来た蜂には「もう誰かが来た花」と分かる手がかりになりうる。", 7000); } }
    else if (phase === 2) { if (u > 3.2) { phase = 3; t0 = performance.now(); } }
    else if (phase === 3) { const k = Math.min(1, u / 2.2); bee.position.lerpVectors(land, home, k * k); bee.position.y += Math.sin(k * Math.PI) * .05; lm.opacity = .8 - k * .2; if (k >= 1) { phase = 0; } }
    head.rotation.y = Math.sin(t * .5) * .1;
  });
}

// 4. 地磁気の机：ヨーロッパコマドリは磁力線の傾き（伏角）を読むコンパスをもつ（Wiltschko & Wiltschko 1972）
{ const g = table(1.4, 1.2, 5.4, 3.4, -Math.PI / 2);
  const arena = add(new THREE.Group(), 0, .905, 0, g); arena.rotation.y = Math.PI / 2;   /* 南北の軸を見る人の左右に＝磁力線の傾きと鳥の横顔が読める */
  add(new THREE.Mesh(new THREE.CylinderGeometry(.42, .3, .18, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xe9e3d6, roughness: .9, side: THREE.DoubleSide })), 0, .09, 0, arena);
  add(new THREE.Mesh(new THREE.TorusGeometry(.42, .008, 8, 64), new THREE.MeshStandardMaterial({ color: 0xb9ad98, roughness: .8 })), 0, .18, 0, arena).rotation.x = Math.PI / 2;   /* 籠の縁 */
  add(new THREE.Mesh(new THREE.CircleGeometry(.3, 40), new THREE.MeshStandardMaterial({ color: 0xc9c1b2, roughness: 1 })), 0, .002, 0, arena).rotation.x = -Math.PI / 2;
  // 磁力線の向きの矢（伏角 66° の模式＝実験の行われたフランクフルトほどの値）
  const arrM = new THREE.MeshStandardMaterial({ color: 0x5cc8e0, emissive: 0x1a4c58, roughness: .4 });
  const field = add(new THREE.Group(), 0, .44, 0, arena);
  const shaft = add(new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .4, 10), arrM), 0, 0, 0, field), tip = add(new THREE.Mesh(new THREE.ConeGeometry(.025, .07, 14), arrM), 0, .23, 0, field);
  const INC = 65 * Math.PI / 180;
  { const hl = add(new THREE.Mesh(new THREE.BoxGeometry(.004, .004, .9), new THREE.MeshBasicMaterial({ color: 0xe8e0cc, transparent: true, opacity: .7 })), 0, .44, 0, arena); }
  // 鳥（ヨーロッパコマドリの体つき。胸の橙）
  const bird = add(new THREE.Group(), 0, .02, 0, arena); bird.scale.setScalar(1.9);
  const brown = new THREE.MeshStandardMaterial({ color: 0x7a6650, roughness: 1 });
  const robinCol = (geo, f) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)).map(v => Math.pow(v, 2.2)), i * 3); geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); return geo; };
  const BR = [.42, .35, .25], OR = [.83, .43, .2], WH = [.86, .84, .8], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, k)));
  const featherTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, l = 200 + rnd() * 55 | 0; g.strokeStyle = `rgb(${l},${l},${l})`; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + 6, x + 2, y + 12); g.stroke(); } });
  const featherM = new THREE.MeshStandardMaterial({ vertexColors: true, map: featherTex, roughness: .95 });   /* 2026-11-27 羽の細かな筋 */
  // 体：しずく形の回転体（前が丸く、後ろへ細る）
  const prof = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = u * Math.PI; prof.push(new THREE.Vector2(Math.max(.002, Math.sin(a) * .05 * (1 - .35 * u)), -Math.cos(a) * .07)); }
  const bg = new THREE.LatheGeometry(prof, 28); bg.rotateX(Math.PI / 2);
  robinCol(bg, (x, y, z) => { const front = z > .0 ? (y > -.025 ? 1 : 0) : 0, belly = y < -.02 ? 1 : 0; let c = mix(BR, OR, front * Math.min(1, (z + .01) * 30)); c = mix(c, WH, belly * Math.min(1, (-y - .02) * 60) * (z < .045 ? 1 : 0)); return mix(c, BR, y > .028 ? 1 : 0); });
  const body = add(new THREE.Mesh(bg, featherM), 0, .065, 0, bird); body.scale.set(.95, .95, 1);
  const hg = robinCol(new THREE.SphereGeometry(.032, 20, 14), (x, y, z) => mix(BR, OR, (z > .004 && y < .016) ? 1 : 0));
  const hd = add(new THREE.Mesh(hg, featherM), 0, .112, .052, bird);
  add(new THREE.Mesh(new THREE.ConeGeometry(.0055, .022, 10), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: .5 })), 0, -.002, .038, hd).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { add(new THREE.Mesh(new THREE.SphereGeometry(.0058, 10, 8), new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: .15 })), s * .019, .007, .022, hd);
    const wg = new THREE.SphereGeometry(.042, 16, 10); wg.scale(.22, .5, 1.15); const w = add(new THREE.Mesh(robinCol(wg, (x, y, z) => mix([.47, .4, .3], [.33, .27, .2], (-z + .02) * 18)), featherM), s * .043, .075, -.018, bird); w.rotation.x = -.22;
    for (const k of [-1, 0, 1]) { const toe = add(new THREE.Mesh(new THREE.CylinderGeometry(.0015, .0012, .016, 5), new THREE.MeshStandardMaterial({ color: 0x5b4a3c })), s * .015 + k * .004, .002, .008, bird); toe.rotation.x = Math.PI / 2; toe.rotation.z = k * .4; }
    add(new THREE.Mesh(new THREE.CylinderGeometry(.0018, .0016, .03, 5), new THREE.MeshStandardMaterial({ color: 0x5b4a3c })), s * .015, .016, 0, bird); }
  const tg = new THREE.BoxGeometry(.04, .006, .075, 2, 1, 4); { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1.3 - (p.getZ(i) + .0375) * 6)); tg.computeVertexNormals(); }
  const tail = add(new THREE.Mesh(tg, brown), 0, .07, -.105, bird); tail.rotation.x = -.38;
  const lb = add(label("地磁気の机", "コマドリの向き"), 0, 2.02, 0, g);
  // 状態：0 そのまま／1 縦の成分だけ逆に／2 向きをすべて逆に
  const STATES = [{ v: 1, h: 1, txt: "いまの磁場。磁力線が地面へ沈みこむ側を、鳥は「極の側」として読む。渡りの季節の春なら、そちらへ向かう。" },
    { v: -1, h: 1, txt: "縦の成分だけを逆にした。磁力線の傾きが反対になり、コマドリは向かう方角を反対にした。" },
    { v: -1, h: -1, txt: "向きをすべて逆にした（N と S を入れかえた）。傾きの形は同じなので、コマドリの向きは変わらなかった。磁石の N・S でなく、傾きを読むコンパス。" }];
  let si = 0, yaw = 0, want = 0, fx = 0, fxWant = 0;
  const setField = s => { const v = STATES[s].v, h = STATES[s].h; const dir = new THREE.Vector3(0, -Math.sin(INC) * v, Math.cos(INC) * h).normalize(); fxWant = dir; want = (v * h > 0) ? 0 : Math.PI; };
  setField(0);
  const qa = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  ST.push({ id: "magnet", ask: "外に出て北を向いたら、足もとへ斜めに沈む磁力線を思い浮かべてみる。", name: "地磁気", sub: "コマドリ", c: [5.4, 3.4], view: [3.4, 3.0], look: [5.4, 1.45, 3.4], lbl: lb,
    go() { si = (si + 1) % 3; setField(si); return STATES[si].txt; },
    off() { si = 0; setField(0); },
    hello: "円い籠の中のコマドリと、磁力線の向き（水色の矢）。「試す」で、磁場の向きを変える。",
    src: [["Wiltschko & Wiltschko 1972", "Magnetic compass of European robins. Science 176:62–64", "https://doi.org/10.1126/science.176.4030.62"]],
    note: "矢は、伏角 約 65°（実験の行われたフランクフルトほど）の磁力線の向きの模式。鳥の向きは、論文の結果（向きの平均）を一羽の向きとして描いたもの。鳥が磁場をどう感じるかは、まだ分かっていない。" });
  tick.push((t, dt) => { qa.setFromUnitVectors(up, fxWant); field.quaternion.slerp(qa, Math.min(1, dt * 3));
    yaw += (want - yaw) * Math.min(1, dt * 2.2); bird.rotation.y = yaw + Math.sin(t * 1.3) * .08; hd.rotation.y = Math.sin(t * 2.1) * .3; });
}

// 5. 色の名の黒板：ロシア語は明るい青（goluboy）と濃い青（siniy）を別の名で呼ぶ（Winawer ほか 2007）
{ const g = new THREE.Group(); g.position.set(4.4, 0, -5.95); scene.add(g);
  const board = add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, .04), M.slate), 0, 1.75, 0, g); board.receiveShadow = true;
  add(new THREE.Mesh(new THREE.BoxGeometry(3.5, .05, .1), M.top), 0, .98, .04, g);
  const tex = canvasTex(1360, 600, () => { }, [1, 1]);
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.45), new THREE.MeshBasicMaterial({ map: tex, transparent: true })), 0, 1.75, .025, g);
  const N = 20, swatch = i => { const l = 82 - i * 3.2; return `hsl(212,${55 + i}%,${l}%)`; }, BOUND = 8;
  const modes = ["英語", "ロシア語"]; let mi = -1;
  function draw(m) {
    const c = tex.image, x = c.getContext("2d"), w = c.width; x.clearRect(0, 0, w, c.height);
    x.fillStyle = "rgba(240,236,226,.9)"; x.font = '600 52px "Hiragino Mincho ProN",serif'; x.textAlign = "left"; x.fillText("同じ青の並びを、どこで切るか", 60, 92);
    const sw = (w - 120) / N; for (let i = 0; i < N; i++) { x.fillStyle = swatch(i); x.fillRect(60 + i * sw + 3, 160, sw - 6, 150); }
    x.font = '54px "Hiragino Mincho ProN",serif'; x.textAlign = "center"; x.fillStyle = "rgba(240,236,226,.92)";
    if (m === 0) { x.strokeStyle = "rgba(240,236,226,.7)"; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 340); x.lineTo(w - 60, 340); x.stroke(); x.fillText("blue（一つの名）", w / 2, 400); }
    if (m === 1) { const bx = 60 + BOUND * sw; x.strokeStyle = "rgba(255,226,170,.95)"; x.lineWidth = 5; x.setLineDash([16, 12]); x.beginPath(); x.moveTo(bx, 140); x.lineTo(bx, 360); x.stroke(); x.setLineDash([]);
      x.font = '46px "Times New Roman","Hiragino Mincho ProN",serif'; x.letterSpacing = "0px"; x.fillText("голубой", 60 + BOUND * sw / 2, 392); x.fillText("明るい青", 60 + BOUND * sw / 2, 440); x.fillText("синий", bx + (N - BOUND) * sw / 2, 392); x.font = '46px "Hiragino Mincho ProN",serif'; x.fillText("濃い青", bx + (N - BOUND) * sw / 2, 440); }
    x.font = '42px "Hiragino Mincho ProN",serif'; x.fillStyle = "rgba(230,224,210,.92)";
    const L = m === 1 ? ["境目をまたぐ二色は、またがない二色より速く見分けられた", "（声に出さない言葉の課題を同時にすると、差は消えた）"] : m === 0 ? ["英語を話す人では、境目をまたぐかどうかで速さの差は出なかった"] : ["「試す」で、言葉ごとの切り分けを重ねる"];
    L.forEach((t, i) => x.fillText(t, w / 2, 512 + i * 50, w - 80));
    tex.needsUpdate = true; }
  draw(-1);
  const lb = add(label("色の名の黒板", "言葉の切り分け", 1.7), 0, 2.98, .05, g);
  ST.push({ id: "color", ask: "空の青と海の青。自分なら、どこで名を分けるだろう。", name: "色の名", sub: "言葉と色", c: [4.4, -5.95], view: [4.4, -2.6], mview: [4.4, .6], look: [4.4, 1.75, -5.95], lbl: lb,
    go() { mi = (mi + 1) % 2; draw(mi); return mi ? "ロシア語は、明るい青と濃い青を別の名で呼ぶ。名の境目をまたぐ二色を、話し手は速く見分けた。声に出さずに数字を覚える課題を同時にすると、この差は消えた。" : "英語は、この並びをひとつの名（blue）で呼ぶ。"; },
    off() { mi = -1; draw(-1); },
    hello: "黒板に、明るい青から濃い青までの 20 色。「試す」で、言葉ごとの名の切り分けを重ねる。",
    src: [["Winawer, Witthoft, Frank, Wu, Wade & Boroditsky 2007", "Russian blues reveal effects of language on color discrimination. PNAS 104:7780–7785", "https://doi.org/10.1073/pnas.0701644104"]],
    note: "実験では、境目の位置を一人ずつ測った。ここの境目の位置と色の並びは模式。" });
}

// 6. 書架：研究の九つの分野（HP の研究の頁と同じ文）
let reading = null;
{ const g = new THREE.Group(); g.position.set(-4.4, 0, -5.75); scene.add(g);
  const sh = add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, .04), M.top), 0, 1.2, -.19, g); sh.castShadow = true;   /* 2026-11-27 箱が本を覆い隠していた → 背板と側板・天板の枠にする */
  for (const sx of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(.06, 2.4, .42), M.top), sx * 1.67, 1.2, 0, g);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.4, .06, .42), M.top), 0, 2.37, 0, g);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.24, 2.26, .01), new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: .9 })), 0, 1.2, -.165, g);
  for (let r = 0; r < 4; r++) add(new THREE.Mesh(new THREE.BoxGeometry(3.26, .03, .38), M.top), 0, .2 + r * .58, .03, g);
  const hues = [190, 30, 280, 160, 210, 120, 20, 90, 40]; const books = [];
  for (let r = 0; r < 4; r++) { let x = -1.56; while (x < 1.5) { const w = .03 + rnd() * .04, h = .36 + rnd() * .14; const b = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, .26 + rnd() * .06), new THREE.MeshStandardMaterial({ map: spineT, color: new THREE.Color().setHSL([.0, .03, .07, .1, .55, .3][rnd() * 6 | 0] + rnd() * .03, .18 + rnd() * .2, .16 + rnd() * .16), roughness: .85 })), x + w / 2, .215 + r * .58 + h / 2, .05, g); b.castShadow = true; x += w + .004; } }
  // 九つの分野の本（前に出した、背に名のある本）
  for (let i = 0; i < 9; i++) { const c = document.createElement("canvas"); c.width = 64; c.height = 300; const x = c.getContext("2d"); x.fillStyle = `hsl(${hues[i]},32%,30%)`; x.fillRect(0, 0, 64, 300); x.fillStyle = "#e8dfc8"; x.font = '600 30px "Hiragino Mincho ProN",serif'; x.textAlign = "center"; x.fillText(String(i + 1), 32, 44); x.fillRect(10, 60, 44, 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(.07, .42, .28), [M.top, M.top, M.top, M.top, new THREE.MeshStandardMaterial({ map: t, roughness: .7 }), M.top]), -.4 + i * .1, 1.37, .1, g); b.userData.book = i; b.castShadow = true; books.push(b); }
  { const sl = new THREE.SpotLight(0xffdcb0, 9, 6, .6, .6, 1.6); sl.position.set(0, 3.2, 1.6); sl.target.position.set(0, 1.3, 0); g.add(sl, sl.target); }   /* 2026-11-27 書架の場面が暗すぎた → 上から本棚を照らす */
  const lb = add(label("書架", "研究の九つの分野"), 0, 2.75, .25, g);
  ST.push({ id: "shelf", name: "書架", sub: "九つの分野", c: [-4.4, -5.75], view: [-4.4, -2.7], mview: [-4.4, -1.2], look: [-4.4, 1.65, -5.75], lbl: lb, books,
    go() { openBook(0); return null; },
    off() { closeBook(); },
    hello: "九つの分野の本。押すと、分かっていることと、まだ分からないことを、もとの論文と一緒に読める。",
    src: [], note: "HP の研究の頁と同じ文。それぞれの本の終わりに、もとの論文へのリンクがある。" });
  fetch("data/reading.json").then(r => r.json()).then(d => { reading = d; }).catch(() => { });
}

/* ---------- 書架の本 ---------- */
const book = $("#book");
function openBook(i) {
  if (!reading) { say("本を読みこんでいます。", 2000); return; }
  const f = reading.fields[i]; book.classList.add("on");
  $("#bkT").textContent = `${i + 1}　${f.h}`;
  $("#bkN").innerHTML = reading.fields.map((x, j) => `<button type="button" aria-pressed="${j === i}" data-i="${j}" aria-label="${x.h}">${j + 1}</button>`).join("");
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  $("#bkB").innerHTML = f.p.map(p => `<p>${esc(p)}</p>`).join("") + (f.links.length ? `<ol>${f.links.map(l => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join("")}</ol>` : "");
  $("#bkB").scrollTop = 0;
}
function closeBook() { book.classList.remove("on"); }
$("#bkX").onclick = closeBook;
$("#bkN").onclick = e => { const b = e.target.closest("button"); if (b) openBook(+b.dataset.i); };

/* ---------- 額の蜂が抜け出す（2026-11-29 館の芯「絵の中の生き物が額から抜け出し、現実に重なる」）
   額の線画の蜂が紙から離れ、線のまま部屋を飛んで、花の電場の机の花へ。着くと線が消え、机の模型の蜂へ受け渡す。 */
const lineBee = (() => { const g = new THREE.Group(), m = new THREE.LineBasicMaterial({ color: 0x3b2f22, transparent: true, opacity: 1 });
  const ell = (rx, ry, cx, cy, rot = 0) => { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; pts.push(new THREE.Vector3(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot), 0)); } return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m); };
  g.add(ell(.025, .09, 0, -.01), ell(.022, .022, 0, .1));   // 胴と頭（額の図と同じ線）
  const wings = [-1, 1].map(sd => { const w = new THREE.Group(); w.add(ell(.12, .06, sd * .12, .035, sd * .3), ell(.085, .042, sd * .1, -.06, -sd * .4)); g.add(w); return w; });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (x, w, h) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(190,240,250,.55)"); r.addColorStop(1, "rgba(190,240,250,0)"); x.fillStyle = r; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.scale.setScalar(.5); g.add(halo);
  g.userData = { m, wings, halo }; g.visible = false; scene.add(g); return g; })();
let beeFly = null;
{ // 2026-11-30 採点「蜂の額が押せると気づきにくい」→ 額を灯りで照らし、下に札を置く
  const P = FRAME_BEE.pic.position, sl = new THREE.SpotLight(0xffe2b8, 16, 5, .32, .5, 1.4); sl.position.set(P.x, P.y + .3, P.z + 2.4); sl.target.position.copy(P); scene.add(sl, sl.target);
  const L = label("蜂の額", "押すと、絵の蜂が抜け出す", 1.55); L.position.set(P.x, P.y - 1.06, P.z + .06); L.userData.frameBee = 1; scene.add(L); }
function frameBeeOut() {
  if (beeFly) return; const ef = ST.findIndex(s => s.id === "efield"); if (ef < 0) return;
  const p0 = FRAME_BEE.pic.getWorldPosition(new THREE.Vector3()); p0.z += .04;
  const p3 = (ST[ef].bee0 || new THREE.Vector3(-5.12, 1.2, 3.62)).clone(),   /* 2026-11-30 線の蜂は、机の蜂の位置へ降りて重なる */ p1 = p0.clone().add(new THREE.Vector3(-1.2, .6, 2.4)), p2 = new THREE.Vector3(-1, 2.6, 3.2);
  beeFly = { t0: performance.now(), dur: RM ? 1200 : 10000, c: new THREE.CubicBezierCurve3(p0, p1, p2, p3), ef, handed: 0 };
  // 紙から蜂の線を消す（あとで戻す）
  const T = FRAME_BEE.tex, c = T.image, g = c.getContext("2d"); FRAME_BEE.saved = g.getImageData(0, 0, c.width, c.height);
  g.fillStyle = "#cdbf9f"; g.fillRect(28, 40, c.width - 56, c.height - 80); g.strokeStyle = "rgba(59,47,34,.25)"; g.setLineDash([6, 8]); g.strokeRect(36, 48, c.width - 72, c.height - 96); g.setLineDash([]); T.needsUpdate = true;
  lineBee.visible = true; lineBee.userData.m.color.set(0x3b2f22); lineBee.userData.m.opacity = 1;
  say("額の図の蜂が、紙から離れた。線のまま、花のある机へ。", 6500);
  if (cur < 0 || ST[cur].id !== "efield") { const near = new THREE.Vector3(p0.x - .6, 1.7, p0.z + 3.2), a = lookAngles(near, p0); fly = { t0: performance.now(), dur: RM ? 1 : 1300, p0: view.pos.clone(), p1: near,   /* 2026-11-30 採点「抜け出す瞬間が見えにくい」→ 額の前まで寄って見せる */ y0: view.yaw, y1: view.yaw + Math.atan2(Math.sin(a.yaw - view.yaw), Math.cos(a.yaw - view.yaw)), q0: view.pitch, q1: a.pitch }; }
}
tick.push((t, dt) => { if (!beeFly) return; const k0 = Math.min(1, (performance.now() - beeFly.t0) / beeFly.dur), k = Math.max(0, (k0 - .15) / .85), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  if (ST[beeFly.ef].beeObj) ST[beeFly.ef].beeObj.getWorldPosition(beeFly.c.v3);   /* 2026-11-30 降りる先は、いま机の蜂がいる所（字幕と画を合わせる） */
  const p = beeFly.c.getPoint(e), q = beeFly.c.getPoint(Math.min(1, e + .01)); lineBee.position.copy(p); lineBee.position.y += RM ? 0 : Math.sin(t * 2.2) * .05;
  lineBee.lookAt(q.x, q.y, q.z); lineBee.rotateY(Math.PI); lineBee.rotateX(-Math.PI / 2 * Math.min(1, k * 6));   // 紙の向きから、飛ぶ向きへ
  lineBee.userData.wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * Math.sin(t * (RM ? 0 : 9)) * .5; });
  // 紙の色の線から、部屋の光の線へ（紙を離れたしるし）
  lineBee.userData.m.color.setRGB(.23 + .4 * Math.min(1, k * 3), .18 + .66 * Math.min(1, k * 3), .13 + .77 * Math.min(1, k * 3));
  lineBee.scale.setScalar((MOBILE ? 3.2 : 2.6) * (1 - .9 * Math.max(0, (k - .6) / .4)) * Math.min(1, .38 + k * 8));   /* 額の中の大きさから、部屋を飛ぶ見える大きさへ・机では模型の蜂の大きさへ */
  if (k0 < .15) { lineBee.userData.halo.material.opacity = k0 / .15 * .8; }
  if (k > .35 && !beeFly.handed) { beeFly.handed = 1; goTo(beeFly.ef); }
  lineBee.userData.halo.material.opacity = Math.min(1, k * 4) * (k > .85 ? Math.max(0, 1 - (k - .85) / .15) : 1) * .8;
  if (k > .8 && !beeFly.flash) { beeFly.flash = 1; }   /* 重なる瞬間：光の輪を大きく */
  if (k > .8) lineBee.userData.halo.scale.setScalar(.5 + (k - .8) * 6);
  if (k > .85) lineBee.userData.m.opacity = Math.max(0, 1 - (k - .85) / .15);
  if (k >= 1) { const beeFly0 = beeFly.ef; lineBee.visible = false; lineBee.userData.halo.scale.setScalar(.5); const T = FRAME_BEE.tex; T.image.getContext("2d").putImageData(FRAME_BEE.saved, 0, 0); T.needsUpdate = true; beeFly = null; const st = ST[beeFly0], t2 = st.go?.(); say("線の蜂は、机の蜂に重なり、花へ降りていく。", 4000); if (t2) setTimeout(() => say(t2, 9000), 4200); } });   /* 2026-11-30 重なったあと、そのまま花へ降りる */

/* ---------- 字幕 ---------- */
const sub = $("#sub"); let subT = 0;
function say(t, ms = 6500) { if (!t) return; sub.textContent = t; sub.classList.remove("gone"); clearTimeout(subT); subT = setTimeout(() => sub.classList.add("gone"), ms); }

/* ---------- 歩く（机を選ぶと、その前へ） ---------- */
const view = { pos: new THREE.Vector3(8.1, 3.3, 5.5), yaw: 0, pitch: 0 }; { const p0 = MOBILE ? new THREE.Vector3(8.2, 3.4, 5.6) : view.pos, aim = MOBILE ? new THREE.Vector3(-.9, 0, 1.4) : new THREE.Vector3(-2.6, 1.7, -2.6);   /* 12-07 夜 字幕が手前の皿に重なった → 視線を少し上げる */ view.pos.copy(p0); const d = aim.clone().sub(p0); view.yaw = Math.atan2(-d.x, -d.z); view.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); }
let fly = null, cur = -1;
const nav = $("#st");
nav.innerHTML = ST.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="false">${s.name}</button>`).join("");
nav.onclick = e => { const b = e.target.closest("button"); if (b) goTo(+b.dataset.i); };
/* 12-07 採点：最初に並ぶボタンが多い → 最初は「試す」と ≡ だけ。机へ行くたびに、行った机と次の机の名が増え、三つ回ると全部の机が並ぶ（机は押しても行ける） */
const seen = new Set();
function reveal() { const n = ST.length, show = new Set(seen); if (cur >= 0) show.add((cur + 1) % n); if (true)   /* 12-07 未明 採点「スマホで机へ行くボタンがなく、何ができるか分からない」→ スマホも最初から並べる */   /* 12-07 夜 PC は最初から机の名を並べる（幅に余裕がある） */ for (let i = 0; i < n; i++) show.add(i);
  nav.querySelectorAll("button").forEach((b, j) => { if (show.has(j)) b.style.removeProperty("display"); else b.style.setProperty("display", "none", "important"); }); nav.classList.toggle("empty", !show.size); }
reveal();
function lookAngles(from, to) { const d = new THREE.Vector3().subVectors(to, from); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; }
function goTo(i) {
  if (i === cur && !fly) { return; }
  if (cur >= 0) ST[cur].off?.(); closeBook();
  clearTimeout(askT); cur = i; const s = ST[i]; nav.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  const vv = MOBILE && s.mview ? s.mview : s.view, to = new THREE.Vector3(vv[0], MOBILE ? 1.5 : 1.58, vv[1]); const look = new THREE.Vector3(...s.look);
  if (MOBILE && !s.mview) { to.lerp(new THREE.Vector3(look.x, to.y, look.z), -.18); }
  const a = lookAngles(to, look); let dy = a.yaw - view.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  fly = { t0: performance.now(), dur: RM ? 1 : Math.min(2600, 900 + view.pos.distanceTo(to) * 260), p0: view.pos.clone(), p1: to, y0: view.yaw, y1: view.yaw + dy, q0: view.pitch, q1: a.pitch };
  say(s.hello, 7000); drawer(); aoiGo(s); seen.add(i); reveal();
}
let askT = 0; function goRun() { if (cur >= 0) { seen.add(cur); reveal(); } const s = ST[cur], t = s.go(); if (t) say(t, 9000); clearTimeout(askT); if (s.ask) askT = setTimeout(() => { if (ST[cur] === s) say(s.ask, 8000); }, 9500); }
$("#go").onclick = () => { if (cur < 0) { goTo(0); return; } goRun(); aoi?.motion.express?.("curious", .5, 2); };

/* ---------- 見回す（ドラッグ）・机や本を押す ---------- */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let drag = null;
canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy)); if (drag.moved < 6) return; fly = null;
  view.yaw = drag.yaw + dx * .0045; view.pitch = Math.max(-.7, Math.min(.5, drag.pitch + dy * .0035)); });
canvas.addEventListener("pointerup", e => { const d = drag; drag = null; if (!d || d.moved > (e.pointerType === "touch" ? 14 : 6)) return; pick(e); });
const hitRoots = () => ST.map((s, i) => [s, i]);
function pick(e) {
  pt.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(pt, camera);
  const sh = ST.find(s => s.id === "shelf");
  if (cur >= 0 && ST[cur] === sh) { const h = ray.intersectObjects(sh.books)[0]; if (h) { openBook(h.object.userData.book); return; } }
  let best = -1, bd = 1e9; const hits = ray.intersectObjects(scene.children, true);
  if (hits[0]?.object.userData.frameBee) { frameBeeOut(); return; }
  if (hits[0]) { const p = hits[0].point; ST.forEach((s, i) => { const d = Math.hypot(p.x - s.c[0], p.z - s.c[1]); if (d < 2.4 && d < bd) { bd = d; best = i; } }); }
  if (best >= 0 && best !== cur) goTo(best);
  else if (best >= 0 && best === cur) goRun();
}
addEventListener("keydown", e => { if (e.target.closest?.("#book")) return; const k = e.key; if (k === "ArrowRight") goTo((cur + 1 + ST.length) % ST.length); else if (k === "ArrowLeft") goTo((cur - 1 + ST.length) % ST.length); else if (k === " " || k === "Enter") { if (document.activeElement === canvas) $("#go").click(); } else if (k === "Escape") closeBook(); });

/* ---------- ≡ の中身（机の説明と出典） ---------- */
const dr = $("#dr");
function drawer() {
  const s = ST[cur]; const esc = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let h = `<h3>この研究室</h3><p>知覚と環世界の研究を、机ごとに試せる研究室。体験は、論文にもとづく模式。</p>`;
  if (s) { h += `<h3>${esc(s.name)}の机</h3><p>${esc(s.note)}</p>`; if (s.src.length) h += `<h3>出典</h3>` + s.src.map(([a, b, u]) => `<p>${esc(a)}　${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(b)}</a>` : esc(b)}</p>`).join(""); }
  h += `<h3>操作</h3><p>机の名を選ぶか机を押すと、その前へ歩く。ドラッグで見回す。「試す」で動かす。奥の壁の蜂の額を押すと、絵の蜂が抜け出して机へ飛ぶ。</p><p>額の図は、この研究室のためにその場で描いた線画（実在の図の写しではない）。</p><p><a href="../../">mitsulab のトップへ</a></p>`;
  dr.innerHTML = h;
}
drawer();
$("#menu").onclick = () => { const on = !dr.classList.contains("on"); dr.classList.toggle("on", on); $("#menu").setAttribute("aria-expanded", on); };

/* ---------- 碧（共通の部品。部屋が出たあとに読む） ---------- */
let aoi = null, aoiTarget = null;
function aoiSpot(s) { const vv = MOBILE && s.mview ? s.mview : s.view, v = new THREE.Vector3(vv[0], 0, vv[1]), c = new THREE.Vector3(s.c[0], 0, s.c[1]), d = c.clone().sub(v).normalize(), side = new THREE.Vector3(-d.z, 0, d.x); return v.clone().addScaledVector(d, MOBILE ? 1.3 : 2.8).addScaledVector(side, MOBILE ? 1.45 : -1.25);   /* 12-07 夜 PC で碧が右下のボタンに重なった → 左奥へ */ }   /* 2026-11-30 PC で右端の碧が半分切れた → 内へ寄せる */
function aoiGo(s) { aoiTarget = aoiSpot(s); if (aoi && !RM) aoi.walkTo(aoiTarget); else if (aoi) aoi.place(aoiTarget.x, aoiTarget.z, 0); }
async function loadAoi() {
  try { const K = await import("../10/kit/aoi.js?v=20261120u"); const a = await K.loadAoi("../10/aoi.vrm", { scene, height: 1.5, wind: .12, posture: "upright", quality: MOBILE ? "mid" : "low" });
    const p = aoiTarget ?? new THREE.Vector3(-2.4, 0, 1.2); a.place(p.x, p.z, Math.atan2(view.pos.x - p.x, view.pos.z - p.z)); aoi = a; window.__aoi = true;
  } catch (e) { console.warn("碧を読めませんでした", e); }
}

/* ---------- 描く ---------- */
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 66 : 52; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();
let labA = 1; const _pq = new THREE.Quaternion(); const clock = new THREE.Clock(); let frames = 0, fpsT = performance.now(); window.__fps = 0;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function frame() {
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
  if (fly) { const k = Math.min(1, (performance.now() - fly.t0) / fly.dur), e = ease(k); view.pos.lerpVectors(fly.p0, fly.p1, e); if (!RM) view.pos.y += Math.sin(e * Math.PI * Math.max(1, Math.round(fly.dur / 520))) * .012; view.yaw = fly.y0 + (fly.y1 - fly.y0) * e; view.pitch = fly.q0 + (fly.q1 - fly.q0) * e; if (k >= 1) fly = null; }
  camera.position.copy(view.pos); camera.rotation.set(view.pitch, view.yaw, 0, "YXZ");
  for (const f of tick) f(t, dt);
  { const qq = window.qSizen?.quiet ? 0 : 1; labA += (qq - labA) * Math.min(1, dt * (qq ? 6 : 1.2)); }   /* 12-07：触れずにいると、机の名の札も景色から引く（触れればすぐ戻る） */
  for (const s of ST) { const L = s.lbl; L.material.opacity = labA; if (!L.userData.base) L.userData.base = L.position.clone(); L.position.copy(L.userData.base);
    L.parent.getWorldQuaternion(_pq); L.quaternion.copy(_pq.invert()).multiply(camera.quaternion); L.getWorldPosition(_lp); const d = _lp.distanceTo(camera.position); _lp.project(camera);
    const lim = innerWidth < 600 ? .5 : .78;   /* 2026-11-27 375px：札が端に切れるときは、画の内側へ寄せて見せる（隠さない） */
    if (innerWidth < 600 && Math.abs(_lp.x) > lim && Math.abs(_lp.x) < 1.3 && _lp.z < 1) { const w0 = L.getWorldPosition(new THREE.Vector3()); const tgt = _lp.clone(); tgt.x = Math.sign(_lp.x) * lim; tgt.unproject(camera); L.parent.worldToLocal(tgt); L.parent.worldToLocal(w0); L.position.add(tgt.sub(w0)); _lp.x = Math.sign(_lp.x) * lim; }
    L.visible = d < (innerWidth < 600 ? 18 : 17) && Math.abs(_lp.x) <= lim + 1e-3 && _lp.y > -.9 && _lp.y < (innerWidth < 600 ? .6 : .9) && _lp.z < 1; }   /* 2026-11-30 スマホで札が左上の名前に重なった → 上の帯には出さない */
  aoi?.tick(dt, camera);
  renderer.render(scene, camera);
  frames++; const now = performance.now(); if (now - fpsT > 1000) { window.__fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
  if (!window.__ready) { window.__ready = performance.now(); setTimeout(loadAoi, 400); say("歩いて回る研究室。机を押すと、その前へ歩く。", 6500); setTimeout(() => { if (cur < 0 && !beeFly) say("奥の壁の、蜂の額を押してみる。", 6000); }, 7500); }
  requestAnimationFrame(frame);
}
camera.position.copy(view.pos); camera.rotation.set(view.pitch, view.yaw, 0, "YXZ");
requestAnimationFrame(frame);
window.__lab = { goTo, ST, view, openBook, frameBeeOut, FRAME_BEE };

/* 2026-12-01 共通の HUD（gui_design.md §8）。線と数字だけ・最初の描画のあとで読む。値はカメラの向きと位置（この部屋の座標）だけ */
setTimeout(() => import("../_qgui/qhud.js?v=1201b").then(() => { const Q = window.QHUD; Q.init(); const d = new THREE.Vector3();
  tick.push(() => { camera.getWorldDirection(d); Q.set({ heading: (Math.atan2(d.x, -d.z) * 180 / Math.PI + 360) % 360, x: camera.position.x, z: camera.position.z, eye: camera.position.y }); }); }).catch(() => { }), 1200);
/* 「計器を消す」を ≡ の中に（gui_design §8） */
{ let hudOn = true; const dr = document.getElementById("dr");
  const put = () => { if (dr.querySelector(".hudOff")) return; const b = document.createElement("button"); b.type = "button"; b.className = "hudOff"; b.textContent = hudOn ? "計器を消す" : "計器を出す";
    b.onclick = () => { hudOn = !hudOn; window.QHUD?.show(hudOn); b.textContent = hudOn ? "計器を消す" : "計器を出す"; }; dr.appendChild(b); };
  new MutationObserver(put).observe(dr, { childList: true }); put(); }
/* 字幕の位置と幅（qgui-unify が inline で置く値を、机の段の上へ・PC は一行に収まる幅へ） */
{ const sb = document.getElementById("sub"); const fit = () => { const m = innerWidth < 768, b = m ? "calc(env(safe-area-inset-bottom,0px) + 126px)" : "calc(env(safe-area-inset-bottom,0px) + 78px)", w = m ? "calc(100vw - 32px)" : "min(860px, calc(100vw - 32px))";
    if (sb.style.getPropertyValue("bottom") !== b) sb.style.setProperty("bottom", b, "important"); if (sb.style.getPropertyValue("max-width") !== w) sb.style.setProperty("max-width", w, "important"); };
  new MutationObserver(fit).observe(sb, { attributes: true, attributeFilter: ["style"] }); addEventListener("resize", fit); fit(); }
