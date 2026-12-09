/* © mitsulab. 道具の形（2026-12-09 本人「近未来的、禅的に。道具が石のような自然なものになる、という一節から。イサム・ノグチのように洗練され、機能の美を」）。
 石（玄武岩の黒・御影の白）の、川で磨かれた丸みの形に、細い光の線を一本だけ通す。HP の碧の場面（s8-tools.js）と道具の一覧（s8-spin.js）で同じ形を使う。 */
import * as THREE from 'three';
/* 石と光の映り込み（柔らかな部屋の光を一度だけ作って共有） */
export function toolEnv(R) { if (!toolEnv.t) { const pm = new THREE.PMREMGenerator(R); const rs = new THREE.Scene(), bm = new THREE.MeshBasicMaterial({ color: 0x3a3f44, side: THREE.BackSide }); rs.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), bm)); [[0, 2.9, 0, 6, .1, 4, 2.2], [-4.9, 1, 0, .1, 2.5, 5, 1.1], [4.9, .5, -1, .1, 1.6, 3, .7]].forEach(([x, y, z, w, h, d, e]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(e, e, e * 1.02) })); m.position.set(x, y, z); rs.add(m); }); toolEnv.t = pm.fromScene(rs, .04).texture; pm.dispose(); } return toolEnv.t; }

const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/* 石の肌：面をわずかにゆらし（完全な幾何にしない）、色に細かな斑を入れる */
function stone(geo, amp = .004, spot = .28) {
  const p = geo.attributes.position, n = geo.attributes.normal, c = [], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const k = Math.sin(v.x * 41 + v.y * 23) * Math.sin(v.z * 37 - v.y * 19) * .6 + (hash(v.x, v.y, v.z) - .5) * .4;
    if (n) { p.setXYZ(i, v.x + n.getX(i) * k * amp, v.y + n.getY(i) * k * amp, v.z + n.getZ(i) * k * amp); }
    const h1 = hash(v.x * 61, v.y * 61, v.z * 61), h2 = hash(v.x * 9, v.y * 9, v.z * 9); let s = 1 - spot * .5 + (h1 * .6 + h2 * .4) * spot; if (h1 > .93) s *= .55; c.push(s, s * .995, s * .985);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals(); return geo;
}
/* 光の線は一つの材質を共有し、ゆっくり呼吸する（息のように明るさが 1.1〜1.9 を行き来する） */
const LIGHT = new THREE.MeshStandardMaterial({ color: 0x9ff3ea, emissive: 0x5fe0d6, emissiveIntensity: 1.6, roughness: .3, toneMapped: false });
export function breathe(t) { LIGHT.emissiveIntensity = 1.5 + Math.sin(t * 1.1) * .4; }
export function makeTool(k) {
  const g = new THREE.Group(),
    black = new THREE.MeshPhysicalMaterial({ color: 0x2a2d2f, roughness: .42, clearcoat: .55, clearcoatRoughness: .35, vertexColors: true }),
    white = new THREE.MeshPhysicalMaterial({ color: 0xe4e2dc, roughness: .62, clearcoat: .18, clearcoatRoughness: .5, vertexColors: true }),
    light = LIGHT,
    glass = new THREE.MeshPhysicalMaterial({ color: 0xd8f6f2, roughness: .03, transmission: .7, transparent: true, opacity: .35, clearcoat: 1 });
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  const pebble = (r, sx, sy, sz, m, x, y, z, rx = 0, ry = 0, rz = 0, a) => { const o = add(stone(new THREE.SphereGeometry(r, 64, 40), a ?? r * .012), m, x, y, z, rx, ry, rz); o.scale.set(sx, sy, sz); return o; };
  if (k === 'glasses') { /* 磨いた黒石の縁に、薄い水晶の板。つるは一本の細い線 */
    for (const x of [-.105, .105]) { add(new THREE.TorusGeometry(.066, .0048, 16, 96), black, x).scale.set(1, .82, 1); add(new THREE.CircleGeometry(.064, 64), glass, x).scale.set(1, .82, 1); add(new THREE.TorusGeometry(.0662, .0011, 6, 96, Math.PI * .5), light, x, 0, .004, 0, 0, Math.PI * .15).scale.set(1, .82, 1); }
    add(new THREE.CylinderGeometry(.0028, .0028, .078, 10), black, 0, .022, 0, 0, 0, Math.PI / 2); for (const x of [-.171, .171]) add(new THREE.CylinderGeometry(.0026, .0026, .17, 8), black, x, .01, -.085, Math.PI / 2); }
  else if (k === 'phones') { /* 二つの白い小石を、黒い一本の弧がつなぐ。耳に当たる面に光の輪 */
    add(new THREE.TorusGeometry(.135, .0045, 12, 96, Math.PI), black);
    for (const x of [-.135, .135]) { pebble(.05, .5, 1.12, .9, white, x, -.024, 0); add(new THREE.TorusGeometry(.03, .0014, 8, 64), light, x + (x > 0 ? .026 : -.026), -.024, 0, 0, Math.PI / 2, 0); } }
  else if (k === 'dial') { /* 川石の円盤。面に刻んだ光の一周と、時を指す一本の線 */
    pebble(.115, 1, 1, .26, white, 0, 0, 0);
    for (const zf of [1, -1]) { add(new THREE.TorusGeometry(.088, .0012, 6, 128), light, 0, 0, .028 * zf); add(new THREE.BoxGeometry(.0018, .07, .0018), black, .014, .032, .03 * zf, 0, 0, -.4); add(new THREE.SphereGeometry(.004, 12, 10), light, 0, 0, .031 * zf); }
    pebble(.012, 1, .8, 1, black, 0, .116, 0); }
  else if (k === 'scoop') { /* 黒石の匙。柄は細く、先に光の一点 */
    const b = add(stone(new THREE.SphereGeometry(.07, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), .002), black, 0, -.13, 0, Math.PI, 0, 0); b.scale.set(1.35, 1.6, .62); b.material = black.clone(); b.material.side = THREE.DoubleSide;
    add(new THREE.CylinderGeometry(.008, .012, .25, 20), white, 0, .06); pebble(.022, 1, 1.25, 1, white, 0, .2, 0); add(new THREE.SphereGeometry(.006, 12, 10), light, 0, .232, 0); }
  else if (k === 'hat') { /* 白い石の笠。縁は黒く薄く、境に光の一線 */
    add(new THREE.CylinderGeometry(.152, .155, .005, 128), black); pebble(.094, 1, .78, 1, white, 0, .03, 0);
    add(new THREE.TorusGeometry(.0935, .0012, 8, 128), light, 0, .032, 0, Math.PI / 2); }
  else if (k === 'mic') { pebble(.055, 1, 1.1, 1, white, 0, .12, 0); add(new THREE.TorusGeometry(.056, .0025, 8, 40), light, 0, .12, 0, Math.PI / 2); add(new THREE.CylinderGeometry(.014, .011, .19, 16), black, 0, -.03); }
  else { /* 手の形の白石。指の付け根に光の帯、手首は黒石 */
    pebble(.066, 1, 1.08, .42, white, 0, 0, 0);
    [[-.045, .092, .16, .05], [-.016, .106, .05, .062], [.014, .106, -.04, .062], [.042, .094, -.14, .052]].forEach(([x, y, rz, h]) => add(stone(new THREE.CapsuleGeometry(.0145, h, 8, 16), .001), white, x, y, 0, 0, 0, rz));
    add(stone(new THREE.CapsuleGeometry(.016, .045, 8, 16), .001), white, .07, -.012, .006, 0, 0, -.95);
    pebble(.064, 1, .3, .5, black, 0, -.078, 0); add(new THREE.TorusGeometry(.06, .002, 8, 64), light, 0, -.06, 0, Math.PI / 2).scale.set(1, .5, 1); }
  return g;
}
