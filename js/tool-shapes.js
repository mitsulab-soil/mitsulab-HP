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
const LIGHTS = new Set([LIGHT]);
/* 12-09 本人：光の線の色を、その道具が開く感覚ごとに少しだけ変える（碧の色を芯に、わずかに寄せる） */
const HUE = { glasses: [0xb3c2ff, 0x8a9cff], phones: [0x9ff3ea, 0x5fe0d6], dial: [0xf3ead0, 0xe0cf9a], scoop: [0xd9ecc8, 0xa8d08f], hat: [0xf0d6f2, 0xd9a8e0], glove: [0xa8ecf6, 0x6fd3e6], mic: [0x9ff3ea, 0x5fe0d6] };
function lightFor(k) { const h = HUE[k]; if (!h) return LIGHT; const m = LIGHT.clone(); m.color.setHex(h[0]); m.emissive.setHex(h[1]); LIGHTS.add(m); return m; }
export function breathe(t) { const v = 1.5 + Math.sin(t * 1.1) * .4; LIGHTS.forEach(m => { m.emissiveIntensity = v; }); }
/* 12-10 本人「色と質感を足す」：白い石一色をやめ、道具ごとの材質（真鍮・色ガラス・黒革・鋼・木・鉄・フェルト・革）に。肌のむらは頂点の色で細かく入れる */
function skin(geo, f) { const p = geo.attributes.position, c = [], v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = f(v); c.push(s[0], s[1], s[2]); } geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return geo; }
const mottle = (amt) => v => { const h = hash(v.x * 71, v.y * 71, v.z * 71) * .6 + hash(v.x * 13, v.y * 13, v.z * 13) * .4, s = 1 - amt / 2 + h * amt; return [s, s, s]; };
const grain = v => { const t = Math.sin(v.x * 900 + Math.sin(v.y * 40) * 3 + v.z * 300) * .5 + .5, h = hash(v.x * 50, v.y * 50, v.z * 50); const s = .82 + t * .16 + h * .06; return [s, s * .97, s * .93]; };
const patina = v => { const h = hash(v.x * 37, v.y * 37, v.z * 37), r = h > .8 ? (h - .8) * 2.2 : 0; return [.9 + r * .5 + h * .08, .9 + r * .12 + h * .06, .9 - r * .25 + h * .05]; };
const M = (o) => new THREE.MeshPhysicalMaterial(Object.assign({ vertexColors: true }, o));
export function makeTool(k) {
  const g = new THREE.Group(), light = lightFor(k),
    brass = M({ color: 0xc29a5c, metalness: .55, roughness: .38, clearcoat: .4, clearcoatRoughness: .3 }),
    steel = M({ color: 0xa7abaf, metalness: .65, roughness: .32 }),
    leather = M({ color: 0x2a2421, roughness: .58, sheen: .35, sheenColor: 0x6a5a50, clearcoat: .2, clearcoatRoughness: .6 }),
    wood = M({ color: 0x8a5e38, roughness: .62, clearcoat: .25, clearcoatRoughness: .45 }),
    iron = M({ color: 0x8a847c, metalness: .5, roughness: .5 }),
    glass = new THREE.MeshPhysicalMaterial({ color: 0xb9d4c4, roughness: .04, transmission: .75, transparent: true, opacity: .42, clearcoat: 1, ior: 1.5 });
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  if (k === 'glasses') { /* 磨いた黒石の縁に、薄い水晶の板。つるは一本の細い線 */
    for (const x of [-.105, .105]) { add(skin(new THREE.TorusGeometry(.066, .0048, 16, 96), patina), brass, x).scale.set(1, .82, 1); add(new THREE.CircleGeometry(.064, 64), glass, x).scale.set(1, .82, 1); add(new THREE.TorusGeometry(.0662, .0011, 6, 96, Math.PI * .5), light, x, 0, .004, 0, 0, Math.PI * .15).scale.set(1, .82, 1); }
    add(skin(new THREE.CylinderGeometry(.0028, .0028, .078, 10), patina), brass, 0, .022, 0, 0, 0, Math.PI / 2); for (const x of [-.171, .171]) add(skin(new THREE.CylinderGeometry(.0026, .0026, .17, 8), patina), brass, x, .01, -.085, Math.PI / 2); }
  else if (k === 'phones') { /* 12-10 一目でヘッドホン：太めの頭のアーチ＋左右の丸い耳当て（横を向く石の円盤）。光の線がアーチと耳当ての縁をなぞる */
    add(skin(new THREE.TorusGeometry(.13, .009, 16, 96, Math.PI), mottle(.08)), steel, 0, .02);
    add(new THREE.TorusGeometry(.13, .0016, 8, 96, Math.PI), light, 0, .02, .0095);
    for (const x of [-1, 1]) {
      add(skin(new THREE.CylinderGeometry(.006, .006, .05, 12), mottle(.08)), steel, x * .13, -.005);
      const cup = add(skin(new THREE.CylinderGeometry(.052, .052, .036, 64, 1), mottle(.1)), steel, x * .138, -.05, 0, 0, 0, Math.PI / 2);
      add(skin(new THREE.CapsuleGeometry(.044, .004, 8, 48), mottle(.14)), leather, x * .112, -.05, 0, 0, 0, Math.PI / 2);
      add(new THREE.TorusGeometry(.052, .0016, 8, 96), light, x * .157, -.05, 0, 0, Math.PI / 2, 0); } }
  else if (k === 'dial') { /* 12-10 一目でダイヤル：目盛りの刻まれた石の円盤と、中心のつまみ・指す針。外周を光の線 */
    add(skin(new THREE.CylinderGeometry(.12, .124, .03, 96, 1), patina), brass, 0, 0, 0, Math.PI / 2);
    add(new THREE.TorusGeometry(.121, .0016, 8, 128), light, 0, 0, .016);
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, L = i % 3 ? .014 : .028; add(new THREE.BoxGeometry(.004, L, .003), i % 3 ? iron : light, Math.sin(t) * (.104 - L / 2), Math.cos(t) * (.104 - L / 2), .017, 0, 0, -t); }
    add(skin(new THREE.CylinderGeometry(.03, .034, .034, 32), mottle(.12)), leather, 0, 0, .032, Math.PI / 2);
    add(new THREE.BoxGeometry(.006, .03, .004), light, 0, .014, .05);
    add(skin(new THREE.BoxGeometry(.004, .05, .003), mottle(.1)), iron, .022, .038, .018, 0, 0, -.5); }
  else if (k === 'scoop') { /* 12-10 一目でスコップ：持ち手（横棒）・長い柄・先のとがった平たい刃。刃の縁を光の線 */
    const sh = new THREE.Shape(); sh.moveTo(-.05, .06); sh.lineTo(.05, .06); sh.quadraticCurveTo(.056, -.03, 0, -.085); sh.quadraticCurveTo(-.056, -.03, -.05, .06);
    const blade = add(stone(new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 3, curveSegments: 24 }), .0008), iron, 0, -.1, -.004);
    const pts = sh.getPoints(48).map(p => new THREE.Vector3(p.x * 1.04, p.y * 1.04 - .1, .009));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, .0014, 6, true), light);
    add(skin(new THREE.CylinderGeometry(.009, .011, .2, 20, 8), grain), wood, 0, .06);
    add(skin(new THREE.CylinderGeometry(.009, .009, .07, 16, 4), grain), wood, 0, .165, 0, 0, 0, Math.PI / 2);
    add(new THREE.SphereGeometry(.005, 12, 10), light, 0, .175, .01); }
  else if (k === 'hat') { /* 12-09 一目で帽子と分かる形：つば・山・帽子帯。山は布のやわらかな白、つばと帯は黒、帯の上に光の一線 */
    const felt = M({ color: 0x5d4b3a, roughness: .95, sheen: .8, sheenColor: 0xb59a7c });
    const brim = add(skin(new THREE.CylinderGeometry(.16, .165, .008, 128), mottle(.1)), felt); brim.scale.set(1, 1, .92);
    add(skin(new THREE.TorusGeometry(.161, .006, 10, 128), mottle(.1)), felt, 0, .004, 0, Math.PI / 2).scale.set(1, .92, 1);
    const crown = add(skin(new THREE.CylinderGeometry(.084, .094, .1, 96, 6), mottle(.1)), felt, 0, .054, 0); crown.scale.set(1, 1, .9);
    const top = add(skin(new THREE.SphereGeometry(.084, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2), mottle(.1)), felt, 0, .104, 0); top.scale.set(1, .32, .9);
    const band = add(skin(new THREE.CylinderGeometry(.0945, .0955, .022, 96, 1, true), mottle(.12)), leather, 0, .016, 0); band.scale.set(1, 1, .9); band.material = leather.clone(); band.material.side = THREE.DoubleSide;
    add(new THREE.TorusGeometry(.0955, .0013, 8, 128), light, 0, .028, 0, Math.PI / 2).scale.set(1, .9, 1); }
  else if (k === 'mic') { add(skin(new THREE.SphereGeometry(.055, 48, 32), mottle(.1)), steel, 0, .12, 0); add(new THREE.TorusGeometry(.056, .0025, 8, 40), light, 0, .12, 0, Math.PI / 2); add(skin(new THREE.CylinderGeometry(.014, .011, .19, 16), mottle(.12)), leather, 0, -.03); }
  else { /* 12-09 一目で手袋と分かる形：てのひら・開いた五本の指・袖口。布の白、袖口は黒、指先と袖口に光 */
    const cloth = M({ color: 0xa06c42, roughness: .6, sheen: .4, sheenColor: 0xd8b08a, clearcoat: .15, clearcoatRoughness: .6 }), C = (geo) => skin(geo, mottle(.16));
    const palm = add(C(new THREE.CapsuleGeometry(.048, .05, 12, 24)), cloth, 0, 0, 0); palm.scale.set(1.12, 1, .42);
    [[-.05, .1, .2, .056], [-.018, .116, .06, .07], [.016, .118, -.05, .072], [.048, .104, -.18, .058]].forEach(([x, y, rz, h]) => { add(C(new THREE.CapsuleGeometry(.0135, h, 8, 16)), cloth, x, y, 0, 0, 0, rz); add(new THREE.SphereGeometry(.0042, 10, 8), light, x - Math.sin(rz) * (h / 2 + .011), y + Math.cos(rz) * (h / 2 + .011), 0); });
    add(C(new THREE.CapsuleGeometry(.015, .05, 8, 16)), cloth, .072, .012, .004, 0, 0, -1.0);
    add(skin(new THREE.CylinderGeometry(.062, .056, .05, 48), mottle(.14)), leather, 0, -.082, 0).scale.set(1, 1, .55);
    add(new THREE.TorusGeometry(.059, .0016, 8, 64), light, 0, -.058, 0, Math.PI / 2).scale.set(1, .55, 1); }
  return g;
}
