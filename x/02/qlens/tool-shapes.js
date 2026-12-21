/* © mitsulab. 道具の形（2026-12-09 本人「禅的に。道具が石のような自然なものになる、という一節から。イサム・ノグチのように洗練され、機能の美を」）。
 石（玄武岩の黒・御影の白）の、川で磨かれた丸みの形に、削り出した溝に金属を象嵌する。HP の碧の場面（s8-tools.js）と道具の一覧（s8-spin.js）で同じ形を使う。 */
import * as THREE from 'three';
/* 石と光の映り込み（柔らかな部屋の光を一度だけ作って共有） */
export function toolEnv(R) { if (!toolEnv.t) { const pm = new THREE.PMREMGenerator(R); const rs = new THREE.Scene(), bm = new THREE.MeshBasicMaterial({ color: 0x3a3f44, side: THREE.BackSide }); rs.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), bm)); [[0, 2.9, 0, 6, .1, 4, 2.2], [-4.9, 1, 0, .1, 2.5, 5, 1.1], [4.9, .5, -1, .1, 1.6, 3, .7], [-4.9, 2.2, -2, .1, .18, 6, 3.2], [4.9, 1.8, 2, .1, .12, 5, 2.6], [0, 1.2, -4.9, 7, .1, .1, 1.6], [0, -2.9, 0, 8, .1, 8, .25]].forEach(([x, y, z, w, h, d, e]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(e, e, e * 1.02) })); m.position.set(x, y, z); rs.add(m); }); toolEnv.t = pm.fromScene(rs, .04).texture; pm.dispose(); } return toolEnv.t; }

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

// Inlaid satin bronze. Keep the shared API, with no animated light.
const LIGHT = new THREE.MeshStandardMaterial({color:0xd9b878,metalness:.9,roughness:.2});
function lightFor(){return LIGHT}
const FLOW={value:0};
export function breathe(t){FLOW.value=t||0}
function skin(geo, f) { const p = geo.attributes.position, c = [], v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = f(v); c.push(s[0], s[1], s[2]); } geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return geo; }
/* 12-10 本人「ききみみヘッドホンの意匠を基準に」「グレーとダークの中間」「大理石の面のような」＝六つの道具を一つの磨いた石（大理石）の素材にそろえ、形で見分ける。
   筋（ベイン）は頂点の色で細く入れ、面は磨いた艶（クリアコート）。濃淡二つ（地＝灰黒の中間、当て物＝一段暗い）だけ */
const vein = v => { const n = Math.sin(v.x * 34 + Math.sin(v.y * 21 + v.z * 9) * 2.4 + v.z * 17) , w = Math.pow(1 - Math.abs(n), 18), h = hash(v.x * 80, v.y * 80, v.z * 80) * .05; const d = Math.pow(1 - Math.abs(Math.sin(v.y * 29 - v.x * 13 + Math.sin(v.z * 19) * 1.8)), 26); const s = .92 + h + w * .3 - d * .24 - Math.pow(1 - Math.abs(Math.sin(v.y * 57 + v.x * 23)), 40) * .08; return [s, s, s * 1.01]; };
const mottle = () => vein, grain = vein, patina = vein;
/* 2026-12-17 本人「道具の色が地味すぎます。黒で光沢があり、環世界宣言の石碑のようなデザインが良い」＝磨いた黒い石に、石碑と同じ細い鉱脈。鉱脈の中を水色の光がゆっくり流れる。画は一度だけ焼き、六つの道具で共有 */
let MTEX = null, VTEX = null;
function bake() {
  const N = (typeof innerWidth !== 'undefined' && innerWidth < 761) ? 256 : 512, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const a = mk(), b = mk(), ga = a.getContext('2d'), gb = b.getContext('2d'), A = ga.createImageData(N, N), B = gb.createImageData(N, N), da = A.data, db = B.data;
  // つなぎ目のない起伏（格子を端で巻く）
  const lat = []; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let o = 0, f = 4; o < 5; o++, f *= 2) { const t = new Float32Array(f * f); for (let i = 0; i < t.length; i++) t[i] = rnd(); lat.push([t, f, .5 ** (o + 1)]); }
  const fb = (u, v) => { let s = 0; for (const [t, f, w] of lat) { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); let p = x - i, q = y - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const i0 = ((i % f) + f) % f, i1 = (i0 + 1) % f, j0 = ((j % f) + f) % f * f, j1 = (j0 / f + 1) % f * f; s += w * ((t[j0 + i0] * (1 - p) + t[j0 + i1] * p) * (1 - q) + (t[j1 + i0] * (1 - p) + t[j1 + i1] * p) * q); } return s; };
  const W = 1.1 / N;
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) {
    const u = x / N, v = y / N, h = fb(u, v), gx = fb(u + W, v) - h, gy = fb(u, v + W) - h, gr = Math.hypot(gx, gy) + 1e-5;
    const d = Math.abs(h - .47) / gr, d2 = Math.abs(h - .57) / gr, seam = Math.max(0, 1 - d / SEAM), halo = Math.max(0, 1 - d / 9) ** 2, gold = Math.max(0, 1 - d2 / 1.1) * (h > .5 ? 1 : 0);
    const fl = rnd() > .9965 ? 46 : 0, g0 = 15 + h * 26 + (rnd() - .5) * 5;
    da[k] = g0 + fl + gold * 92 + seam * 40; da[k + 1] = g0 + 4 + fl + gold * 70 + seam * 92; da[k + 2] = g0 + 8 + fl * .8 + gold * 34 + seam * 96; da[k + 3] = 255;
    const e = Math.min(1, seam + halo * .22); db[k] = 92 * e; db[k + 1] = 226 * e; db[k + 2] = 232 * e; db[k + 3] = 255;
  }
  ga.putImageData(A, 0, 0); gb.putImageData(B, 0, 0);
  const tx = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  MTEX = tx(a); VTEX = tx(b);
}
const SEAM = 1.5;
const mtex = () => (MTEX || bake(), MTEX), vtex = () => (VTEX || bake(), VTEX);
/* 鉱脈の光の流れと、縁の淡い光（暗い景色の中でも形が立つ） */
const RIM = 'float rk=1.-saturate(dot((isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition)),normal));totalEmissiveRadiance+=vec3(.30,.52,.58)*(rk*rk*rk*rk)*.75;';
export function glaze(m) {
  m.onBeforeCompile = sh => { sh.uniforms.uFlow = FLOW;
    sh.fragmentShader = 'uniform float uFlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (m.emissiveMap ? 'float fw=fract(vEmissiveMapUv.y*.55+vEmissiveMapUv.x*.23-uFlow*.085);totalEmissiveRadiance*=.42+1.5*(1.-smoothstep(.0,.22,abs(fw-.5)));' : '') + RIM); };
  m.customProgramCacheKey = () => 'sekihi' + (m.emissiveMap ? 1 : 0); return m;
}
/* 12-10 本人「mitsulab のロゴを水色のライトで小さく」：製品の刻印のように、面に淡く光るロゴ（HP の見出しのロゴと同じ形） */
let LOGO = null; const logoMat = () => { if (LOGO) return LOGO; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  LOGO = new THREE.MeshStandardMaterial({ color: 0xe1cc9b, map: t, metalness:.56, roughness:.46, transparent: false, alphaTest: .45, depthWrite: true, toneMapped: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const im = new Image(); im.onload = () => { const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 3, a = p[i + 3] > 128 && l > 140 ? 255 : 0; p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = a; } g.putImageData(d, 0, 0); t.needsUpdate = true; }; im.src = new URL('../../../img/brand/qualium_glyph.webp', import.meta.url).href; return LOGO; };
const MARBLE = { color: 0xffffff, roughness: .17, metalness: .12, clearcoat: 1, clearcoatRoughness: .045 };
/* 12-10 本人「真鍮を少し入れる」：大理石の灰を主に、縁・金具・つまみ・ヒンジ・目盛りの小さな部分だけ艶のある真鍮（金属の PBR）。六つの道具で同じ差し方 */
/* 12-10 本人「ベースはグレー、差し色は水色のライト」：真鍮をやめ、継ぎ目の金具はつや消しの明るい灰の金属に */
const BRASS = glaze(new THREE.MeshPhysicalMaterial({ color: 0x3a4448, metalness: .95, roughness: .16, clearcoat: .6, clearcoatRoughness: .05 }));
/* 12-10 本人「ヨウジヤマモトのようなモダンファッションと SF の統合」：墨〜灰の濃淡の布と革、光は線でなく隙間からにじむ */


const LEATHER = new THREE.MeshPhysicalMaterial({ color: 0x151a1d, roughness: .27, clearcoat: .85, clearcoatRoughness: .14, sheen: .5, sheenColor: 0x4d7078, vertexColors: true });
const DARK = glaze(new THREE.MeshPhysicalMaterial({ color: 0x20282c, metalness: .85, roughness: .18, clearcoat: .7, clearcoatRoughness: .05, vertexColors: false }));
const SOFT = new THREE.MeshStandardMaterial({color:0xe0bf80,metalness:.9,roughness:.2});
const INLAY = new THREE.MeshStandardMaterial({color:0x7fb9bd,metalness:.7,roughness:.25});
const FACE = glaze(new THREE.MeshPhysicalMaterial({ color: 0x0f1518, roughness: .14, clearcoat: 1, clearcoatRoughness: .04 }));
const DARKV = glaze(DARK.clone()); DARKV.vertexColors = true;
const M = (o) => { const p = Object.assign({ vertexColors: true, map: mtex(), emissive: 0xffffff, emissiveMap: vtex(), emissiveIntensity: 1 }, MARBLE, o);
  p.color = new THREE.Color(p.color).lerp(new THREE.Color(0xffffff), .6); p.roughness = Math.min(p.roughness, .24); p.clearcoat = 1; p.clearcoatRoughness = .045; return glaze(new THREE.MeshPhysicalMaterial(p)); };
const FAB = M({ vertexColors: false, roughness: .2 }), FAB2 = M({ vertexColors: false, side: THREE.DoubleSide });
export function makeTool(k) { if (k !== 'glove') return makeOne(k);
  /* 12-11 本人「グローブは両手・道具もペアで」：左手用と、その鏡の右手用を少し重ねて並べる */
  const g = new THREE.Group(), L = makeOne(k), R0 = makeOne(k), R = new THREE.Group(), LL = new THREE.Group(); R0.scale.x = -1; R0.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.visible = false; }); R.add(R0); LL.add(L); LL.position.set(-.058, .012, 0); LL.rotation.z = .16; R.position.set(.058, -.012, .02); R.rotation.z = -.16; g.add(LL, R); g.userData.pair = { left: LL, right: R }; g.userData.fl = L.userData.fl; return g; }
function makeOne(k) {
  const g = new THREE.Group(), light = lightFor(k),
    brass = M({}), steel = M({}), iron = M({ color: 0x8e939a,vertexColors:false }), wood = M({}),
    leather = M({ color: 0x6e7278, roughness: .3, clearcoatRoughness: .2 });
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (m && m.map === MTEX && geo.attributes.position) { const p = geo.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z; u[i * 2] = (X * .8 + Z * .6) * 5; u[i * 2 + 1] = (Y + X * .3) * 5; } geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); } const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  if (k === 'glasses') { /* 12-11 本人「道具を空間に」と同時に：一枚の帯（バイザー）をやめ、左右二枚の丸みのあるレンズ・鼻の橋・つるの、ひと目でメガネと分かる形に。レンズは透けて目が見える */
    /* 12-11 本人：レンズはうすい青緑（目は透ける）・縁に近い所にだけ、その生き物の受けとり方の細い線。フレームは太め */
    const gl = new THREE.MeshPhysicalMaterial({ color: 0xc6dad2, roughness: .11, metalness: 0, transparent: true, opacity: .23, depthWrite: false, clearcoat: .65, clearcoatRoughness: .15, side: THREE.DoubleSide });
    gl.forceSinglePass=true;
    const rim326 = M({}); rim326.emissiveIntensity *= 1.9;
    const CX = .052, A = .043, B = .037, zc = x => -Math.abs(x) * Math.abs(x) * 1.6, P = (sg, t, f = 1) => { const c = Math.cos(t), n = Math.sin(t), q = 2 / 2.5, x = sg * CX + Math.sign(c) * Math.pow(Math.abs(c), q) * A * f, y = Math.sign(n) * Math.pow(Math.abs(n), q) * B * f * (n < 0 ? 1 : .96); return new THREE.Vector3(x, y, zc(x)); };
    const TX = {}, gfx = new THREE.MeshStandardMaterial({ color:0xc2b69d, roughness:.42, transparent: true, opacity: .58, depthWrite: false, side: THREE.DoubleSide });
    const draw = id => TX[id] || (TX[id] = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), L = (a, r0, r1) => { x.beginPath(); x.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); x.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); x.stroke(); }, O = (r, a0 = 0, a1 = 6.2832) => { x.beginPath(); x.arc(128, 128, r, a0, a1); x.stroke(); };
      x.lineWidth = 1.8; x.lineCap = 'round';
      if (id === 'dog') { x.strokeStyle = 'rgba(245,214,120,.75)'; O(112, .5, 2.64); x.strokeStyle = 'rgba(130,178,255,.8)'; O(112, 3.64, 5.78); O(104, 3.9, 5.5); }
      else if (id === 'pit') { for (let i = 0; i < 46; i++) { const a = i / 46 * 6.2832; for (let k = 0; k < 2; k++) { x.fillStyle = `rgba(255,${186 - k * 50},${120 - k * 40},${.8 - k * .3})`; x.beginPath(); x.arc(128 + Math.cos(a + k * .07) * (113 - k * 11), 128 + Math.sin(a + k * .07) * (113 - k * 11), 2 - k * .5, 0, 7); x.fill(); } } }
      else if (id === 'batsee') { [0, 1, 2, 3].forEach(k => { x.strokeStyle = `rgba(200,240,255,${.85 - k * .18})`; x.beginPath(); x.arc(128, 262, 62 + k * 22, 3.5 + k * .02, 5.92 - k * .02); x.stroke(); }); }
      else { x.strokeStyle = 'rgba(226,206,255,.8)'; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832; L(a, i % 2 ? 98 : 88, 116); } }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
    ['dog', 'pit', 'batsee', 'sight'].forEach(draw); gfx.map = draw('sight'); g.userData.lens = id => { const t = draw(id); if (gfx.map !== t) gfx.map = t; };
    for (const sg of [-1, 1]) { const ring = []; for (let i = 0; i < 48; i++) ring.push(P(sg, i / 48 * Math.PI * 2)); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 120, .00555, 14, true), rim326);
      const v = [sg * CX, 0, zc(CX)], ix = [], N = 64; for (let i = 0; i < N; i++) { const p = P(sg, i / N * Math.PI * 2, .97); v.push(p.x, p.y, p.z); ix.push(0, i + 1, (i + 1) % N + 1); } const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g0.setIndex(ix); const uv = [.5, .5]; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; uv.push(.5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a)); } g0.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g0.computeVertexNormals(); add(g0, gl); const ov = add(g0, gfx, 0, 0, .0012); ov.renderOrder = 3;
      const arc = []; for (let i = 0; i <= 14; i++) { const p = P(sg, Math.PI * (.2 + .6 * i / 14), .93); p.z += .001; arc.push(p); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 40, .0009, 6), SOFT);
      const e = sg * (CX + A), z = zc(e); add(new THREE.CylinderGeometry(.0032,.0032,.015,12),BRASS,e,.011,z-.004); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(e, .012, z), new THREE.Vector3(e * 1.06, .013, z - .012), new THREE.Vector3(e * 1.08, .01, z - .07), new THREE.Vector3(e * 1.07, .002, z - .125), new THREE.Vector3(e * 1.04, -.018, z - .155)]), 60, .003, 10), DARK); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-CX + A, .01, 0), new THREE.Vector3(0, .017, .003), new THREE.Vector3(CX - A, .01, 0)]), 24, .0032, 10), DARK);
    add(new THREE.PlaneGeometry(.012, .012), logoMat(), (CX + A) * 1.08 + .0035, .011, zc(CX + A) - .045, 0, Math.PI / 2, 0); }
  else if (k === 'phones') { /* 12-10 一目でヘッドホン：太めの頭のアーチ＋左右の丸い耳当て（横を向く石の円盤）。光の線がアーチと耳当ての縁をなぞる */
    add(skin(new THREE.TorusGeometry(.13, .009, 24, 160, Math.PI), mottle(.08)), DARKV, 0, .02).scale.y = 1.32;
    
    for (const x of [-1, 1]) {
      add(new THREE.CylinderGeometry(.006, .006, .05, 16), DARK, x * .13, .006); add(new THREE.SphereGeometry(.0085, 16, 12), DARK, x * .13, .02);
      /* 12-10 本人「曲線を美しく」：耳当ては角のない一体の曲面（回転体）に。縁と外面に水色の光 */
      const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI; prof.push(new THREE.Vector2(.074 * Math.sin(t) + .0001, -.022 * Math.cos(t) * (1 - .25 * Math.sin(t)))); }
      const cupG = skin(new THREE.LatheGeometry(prof, 96), mottle(.1)); { const cu = add(cupG, steel, x * .14, .005, 0, 0, 0, Math.PI / 2 * x); cu.scale.setScalar(.78); } if (0) add(cupG, steel, x * .14, -.05, 0, 0, 0, Math.PI / 2 * x);
      add(skin(new THREE.SphereGeometry(.062, 64, 32), mottle(.14)), FAB2, x * .118, .005, 0, 0, 0, 0).scale.set(.28, .78, .78);
      add(new THREE.TorusGeometry(.0715, .0012, 10, 128), SOFT, x * .126, .005, 0, 0, Math.PI / 2, 0).scale.set(.78, .78, 1);
      add(new THREE.PlaneGeometry(0.031, 0.031), logoMat(), x * .1578, .005, 0, 0, Math.PI / 2 * x, 0); } }
  else if (k === 'dial') { /* 12-10 本人「もっと作り込む」：段のある縁・60 の刻み（5 ごとに長く）・二十四節気の 24 の点・中心のつまみと二本の針・横の竜頭・裏蓋とねじ。すべて同じ石 */
    add(skin(new THREE.CylinderGeometry(.126, .13, .03, 128, 1), vein), steel, 0, 0, 0, Math.PI / 2); { const dv = g.children[g.children.length - 1]; } /* 12-11 本人「指が透過しています」：外側の半透明の膜は手の前に描かれて指が透けて見えるので、ダイヤルには重ねない。二色は文字盤の面で出す */ add(new THREE.CircleGeometry(.1085, 72, -Math.PI / 2, Math.PI), FACE, 0, 0, .0178);
    add(new THREE.TorusGeometry(.124, .007, 16, 128), DARK, 0, 0, .015); add(new THREE.TorusGeometry(.1305, .0011, 8, 192), SOFT, 0, 0, .006);  add(new THREE.PlaneGeometry(0.036, 0.036), logoMat(), 0, -.05, .0195);
    add(skin(new THREE.TorusGeometry(.112, .0035, 12, 128), vein), DARKV, 0, 0, .016);
    
    add(skin(new THREE.CylinderGeometry(.109, .109, .004, 128), vein), DARKV, 0, 0, .0155, Math.PI / 2);
    for (let i = 0; i < 60; i++) { const t = i / 60 * Math.PI * 2, L = i % 5 ? .008 : .018, r = .104 - L / 2; add(new THREE.BoxGeometry(i % 5 ? .0016 : .0032, L, .002), i % 5 ? INLAY : SOFT, Math.sin(t) * r, Math.cos(t) * r, .0185, 0, 0, -t); }
    for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; add(new THREE.SphereGeometry(.0022, 8, 6), DARK, Math.sin(t) * .074, Math.cos(t) * .074, .0185); }
    add(skin(new THREE.TorusGeometry(.064, .0018, 8, 96), vein), DARKV, 0, 0, .018);
    add(skin(new THREE.CylinderGeometry(.022, .026, .02, 48), vein), BRASS, 0, 0, .028, Math.PI / 2);
    for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; add(new THREE.BoxGeometry(.0024, .0024, .018), iron, Math.sin(t) * .0245, Math.cos(t) * .0245, .028); }
    add(new THREE.CylinderGeometry(.012, .012, .006, 32), DARK, 0, 0, .04, Math.PI / 2);
    const nd = add(new THREE.BoxGeometry(.0034, .082, .0018), SOFT, 0, .036, .036); nd.rotation.z = 0;
    /* 12-11 縁の輪：指でつまむ溝のある輪だけが回り、針も一緒に動く */ { const bz = new THREE.Group(), gg = new THREE.BoxGeometry(.005, .004, .026); for (let i = 0; i < 48; i++) { const t = i / 48 * Math.PI * 2, o = new THREE.Mesh(gg, DARK); o.position.set(Math.cos(t) * .1315, Math.sin(t) * .1315, 0); o.rotation.z = t; bz.add(o); } bz.add(nd); const mk = new THREE.Mesh(new THREE.SphereGeometry(.004, 12, 8), SOFT); mk.position.set(0, .124, .022); bz.add(mk); g.add(bz); g.userData.bez = bz; }
    /* 12-11 本人「首からかけるようなデザイン」：上の小さな輪（ひもは s8-tools.js が首に沿わせて描く） */ add(new THREE.CylinderGeometry(.008, .0105, .02, 24), DARK, 0, .139, 0); add(new THREE.TorusGeometry(.0125, .0032, 12, 40), DARK, 0, .158, 0, 0, Math.PI / 2 * 0);
    add(skin(new THREE.BoxGeometry(.005, .055, .002), vein), DARKV, 0, .024, .033, 0, 0, .9).position.set(-.022, .017, .033);
    const crown = add(new THREE.CylinderGeometry(.011, .011, .022, 24), DARK, .14, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; add(new THREE.BoxGeometry(.02, .0018, .0018), DARK, .14, Math.sin(t) * .0112, Math.cos(t) * .0112); }
    add(skin(new THREE.CylinderGeometry(.006, .006, .012, 16), vein), DARKV, .128, 0, 0, 0, 0, Math.PI / 2);
    add(skin(new THREE.CylinderGeometry(.115, .12, .012, 96), vein), LEATHER, 0, 0, -.02, Math.PI / 2);
    for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + .26; add(new THREE.CylinderGeometry(.004, .004, .003, 12), DARK, Math.sin(t) * .1, Math.cos(t) * .1, -.027, Math.PI / 2); } }
  else if (k === 'lantern') { /* 手に提げるランタン（自作）：高さ 28 cm。木の持ち手・細い弦・葉脈のような細い枠・色のうすいガラス・時代の層の台・つまみ */
    const LA = (p, n = 72) => new THREE.LatheGeometry((p[0][1] > p[p.length - 1][1] ? p.slice().reverse() : p).map(v => new THREE.Vector2(v[0], v[1])), n), tube = (p, r, seg = 40, m = DARK) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v => new THREE.Vector3(...v))), seg, r, 8), m);
    const WOOD = new THREE.MeshPhysicalMaterial({ color: 0x2b201a, roughness: .26, clearcoat: 1, clearcoatRoughness: .06, vertexColors: true });
    /* 木の持ち手：まん中が少しふくらみ、年輪の筋が流れる */
    { const pf = []; for (let i = 0; i <= 36; i++) { const t = i / 36, x = (t - .5) * .104; pf.push([Math.max(.0008, (.0098 + .0022 * Math.sin(Math.PI * t)) * Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t - .5) * 2, 14))))), x]); }
      const h = LA(pf, 40); skin(h, v => { const n = .78 + .2 * Math.sin(v.x * 900 + Math.sin(v.y * 60) * 2.2 + v.z * 500) * .5 + hash(v.x * 300, v.y * 40, v.z * 300) * .12; return [n, n * .97, n * .93]; }); add(h, WOOD, 0, .128, 0, 0, 0, Math.PI / 2); }
    for (const q of [-1, 1]) add(LA([[.001, -.004], [.0088, -.0038], [.0098, 0], [.0088, .0038], [.001, .004]], 28), DARK, q * .0535, .128, 0, 0, 0, Math.PI / 2);
    /* 弦：持ち手の端から肩へ。左右でわずかに曲がりが違う */
    tube([[-.056, .128, 0], [-.064, .112, .001], [-.0665, .085, .002], [-.063, .058, .001], [-.056, .041, 0]], .0014); tube([[.056, .128, 0], [.0645, .111, -.001], [.067, .084, -.002], [.0628, .057, -.001], [.056, .041, 0]], .0014);
    for (const q of [-1, 1]) add(new THREE.TorusGeometry(.0042, .0013, 8, 20), DARK, q * .0555, .038, 0, 0, Math.PI / 2, 0);
    /* 笠：低い丸みの二段と、熱の抜けるすき間 */
    add(skin(LA([[.0008, .0715], [.006, .071], [.0075, .067], [.0062, .063], [.016, .0605], [.026, .055], [.031, .0505], [.0305, .0485], [.001, .0485]]), vein), DARKV);
    add(skin(LA([[.022, .0455], [.033, .0445], [.046, .0395], [.0545, .0325], [.0565, .0285], [.0555, .0262], [.047, .026], [.02, .026]]), vein), DARKV); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(new THREE.CylinderGeometry(.0011, .0011, .006, 8), DARK, Math.cos(a) * .025, .0472, Math.sin(a) * .025); }
    /* 枠：六本の細い柱が、上で葉脈のように枝分かれして笠を受ける。完全な等分にしない */
    const gr = y => .0465 + .0055 * Math.sin(Math.PI * Math.min(1, Math.max(0, (y + .078) / .104)));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .26 + Math.sin(i * 5.1) * .035, P = (b, y, e = .0026) => [Math.cos(b) * (gr(y) + e), y, Math.sin(b) * (gr(y) + e)]; tube([P(a, -.08), P(a + .015, -.045), P(a - .012, -.008), P(a, .012), P(a + .02, .027)], .00115); for (const q of [-1, 1]) { tube([P(a - .006, -.012 + q * .003), P(a + q * .13, .004), P(a + q * .27, .014), P(a + q * .36, .027)], .00075, 24); tube([P(a, -.058 + q * .002), P(a + q * .1, -.066), P(a + q * .2, -.08)], .0007, 18); } }
    add(new THREE.TorusGeometry(gr(-.078) + .002, .0012, 8, 90), DARK, 0, -.079, 0, Math.PI / 2);
    /* ガラス：うすい碧色。奥に灯 */
    const gl = new THREE.MeshPhysicalMaterial({ color: 0xd7e0d9, roughness: .09, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide, depthWrite: false }); gl.forceSinglePass=true; { const p = []; for (let i = 0; i <= 24; i++) { const y = -.079 + i / 24 * .105; p.push([gr(y), y]); } const m = add(LA(p, 80), gl); m.renderOrder = 3; }
    add(LA([[.0008, -.06], [.004, -.0602], [.0045, -.066], [.011, -.069], [.014, -.079], [.0008, -.079]], 32), DARK);
    const flame = new THREE.MeshStandardMaterial({ color: 0xbb9056, metalness:.56, roughness: .48 }), fl = add(new THREE.LatheGeometry(new THREE.SplineCurve([[.0006, -.061], [.0046, -.0565], [.0068, -.048], [.0062, -.038], [.0038, -.025], [.0016, -.014], [.0004, -.006]].map(v => new THREE.Vector2(v[0], v[1]))).getPoints(40), 32), flame);
    /* 台：時代の層。下ほど古く、色も粗さも違う。あいだの細い輪が、見ている時代だけ静かに光る */
    const ST = [[.054, .0075, 0x9b9a96, .65], [.0565, .0095, 0x8d7558, .75], [.0592, .0085, 0x6a4f3b, .85], [.0612, .0115, 0x54473e, .9], [.0634, .0095, 0x3c3d42, .7]], rings = []; let y = -.0805; ST.forEach(([r, h, c, ro], j) => { const p = LA([[.001, y], [r - .0016, y], [r, y - .0016], [r + .0003, y - h + .0014], [r - .0012, y - h], [.001, y - h]], 96), pp = p.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), a = Math.atan2(z, x), k = 1 + .0045 * Math.sin(a * 5 + j * 2) + .003 * Math.sin(a * 11 + j); pp.setX(i, x * k); pp.setZ(i, z * k); } p.computeVertexNormals(); p.rotateY(Math.PI); skin(p, v => { const n = .84 + hash(v.x * 500, v.y * 900, v.z * 500) * .26 + .06 * Math.sin(v.y * 2600 + v.x * 70); return [n, n, n]; }); add(p, M({ color: c, roughness: ro, clearcoat: .04 })); const m = new THREE.MeshStandardMaterial({ color: 0x625640, metalness:.48, roughness: .5 }); add(new THREE.TorusGeometry(r + .0004, .00115, 8, 110), m, 0, y - h + .0002, 0, Math.PI / 2); rings.push(m); y -= h + .0004; });
    add(LA([[.001, y], [.06, y], [.061, y - .0025], [.056, y - .004], [.001, y - .004]], 80), DARK);
    /* つまみ：右手と反対の側に、小さなぎざのある丸。白い印が一つ */
    const kn = new THREE.Group(); kn.position.set(.0615, -.104, 0); { const c = new THREE.CylinderGeometry(.0098, .0105, .0115, 160, 1), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .004) { const k = 1 + .035 * Math.cos(Math.atan2(z, x) * 16); p.setX(i, x * k); p.setZ(i, z * k); } } c.computeVertexNormals(); const b = new THREE.Mesh(c, DARK); b.rotation.z = Math.PI / 2; b.position.x = .0095; kn.add(b); const ax = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, .008, 20), DARK); ax.rotation.z = Math.PI / 2; kn.add(ax); const mk = new THREE.Mesh(new THREE.BoxGeometry(.0075, .0013, .0013), new THREE.MeshStandardMaterial({ color: 0xe8f4f6, roughness: .6 })); mk.position.set(.0105, .0101, 0); kn.add(mk); } g.add(kn);
    g.userData.lan = { flame, fl, rings, kn, gl }; }
  else if (k === 'scoop') { /* 12-10 移植ごての比率：刃 約 15 cm・幅 約 7 cm・浅い樋の反り・厚み 2 mm、柄 約 12 cm。縁に水色の光 */
    const sh = new THREE.Shape(); sh.moveTo(-.036, 0); sh.bezierCurveTo(-.046, -.05, -.042, -.11, -.012, -.142); sh.quadraticCurveTo(0, -.152, .012, -.142); sh.bezierCurveTo(.042, -.11, .046, -.05, .036, 0); sh.lineTo(-.036, 0);
    const bg = new THREE.ExtrudeGeometry(sh, { depth: .002, bevelEnabled: true, bevelThickness: .001, bevelSize: .001, bevelSegments: 2, curveSegments: 32 }); const bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); bp.setZ(i, bp.getZ(i) + x * x * 7 - (y + .15) * .03); } bg.computeVertexNormals();
    { const bl = add(skin(bg, vein), DARKV, 0, -.015, 0);  }
    const pts = sh.getPoints(64).map(p => new THREE.Vector3(p.x, p.y - .015, p.x * p.x * 7 - (p.y + .15) * .03 + .0035));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(1, -1)), 96, .0009, 6), SOFT);
    add(skin(new THREE.CylinderGeometry(.0112, .0095, .046, 32), vein), DARKV, 0, .005, .004);
    { const pf = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = .022 + t * .122; const r = .0105 + .0035 * Math.sin(t * Math.PI * .85) - .0016 * Math.sin(t * Math.PI * 3) * (1 - t) - (t > .93 ? (t - .93) * .14 : 0); pf.push(new THREE.Vector2(Math.max(.001, r), y)); } add(skin(new THREE.LatheGeometry(pf, 64), vein), LEATHER, 0, 0, .004).scale.set(1, 1, .84); }
        add(new THREE.PlaneGeometry(0.019, 0.019), logoMat(), 0, .0, .0165);
        add(new THREE.TorusGeometry(.0042, .0011, 6, 24), SOFT, 0, .14, .004); }
  else if (k === 'hat') { /* 12-10 本人「検査具でなく、ファッションとして洗練」：布の量感のあるつば広の帽子。つばは非対称に片側だけ落ち、内側の縁から水色がにじむ */
    const cp = []; for (let i = 0; i <= 20; i++) { const t = i / 20; cp.push(new THREE.Vector2(.098 - .012 * t * t + .0001, t * .085 - .02 * t * t * t)); } cp.push(new THREE.Vector2(.0001, .07));
    // Recess a pair of grooves into the turned stone just above its metal band.
    for (let i=0;i<cp.length;i++){const p=cp[i];p.x-=.0018*Math.exp(-(((p.y-.020)/.0025)**2))+.0012*Math.exp(-(((p.y-.028)/.0025)**2))}
    const crown = add(new THREE.LatheGeometry(cp, 96), M({vertexColors:false, color:0x687371}), 0, 0, 0); crown.scale.set(1, 1, 1.12);
    const bp = []; for (let i = 0; i <= 14; i++) { const t = i / 14; bp.push(new THREE.Vector2(.096 + t * .07, -t * t * .014 + (i === 14 ? -.002 : 0))); }
    const bg = new THREE.LatheGeometry(bp, 160), p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), f = Math.max(0, (r - .096) / .07), a = Math.atan2(z, x); p.setY(i, p.getY(i) - f * f * (.028 * Math.max(0, Math.cos(a - 2.4)) + .006 * Math.sin(a * 3))); } bg.computeVertexNormals();
    const brim = g.userData.brim = add(bg, FAB2, 0, 0, 0, .05, 0, -.04); brim.scale.set(1, 1, 1.1);
    add(new THREE.TorusGeometry(.0985, .0016, 8, 160), SOFT, 0, -.004, 0, Math.PI / 2).scale.set(1, 1.12, 1);
    add(skin(new THREE.CylinderGeometry(.0995, .0995, .012, 96, 1, true), () => [.7, .7, .72]), DARK, 0, .008, 0).scale.set(1, 1, 1.12);
    add(new THREE.PlaneGeometry(0.02, 0.02), logoMat(), .1, .01, 0, 0, Math.PI / 2, 0); }
  else if (k === 'mic') { add(skin(new THREE.SphereGeometry(.055, 48, 32), mottle(.1)), steel, 0, .12, 0); add(new THREE.TorusGeometry(.056, .0025, 8, 40), light, 0, .12, 0, Math.PI / 2); add(skin(new THREE.CylinderGeometry(.014, .011, .19, 16), mottle(.12)), leather, 0, -.03); add(new THREE.CylinderGeometry(.016, .016, .012, 24), BRASS, 0, .063); }
  else { /* 12-10 本人「手袋をスタイリッシュに」：細身で手に沿う一体の面、指先から甲・袖口へ流れる水色の線、余計な凹凸なし */
    const cloth = LEATHER, C = (geo) => skin(geo, () => [1, 1, 1]); const FLM = new THREE.MeshStandardMaterial({ color: 0xb99e72, metalness:.36, roughness:.57 }); FLM.userData.fl = 1; g.userData.fl = FLM;
    const palm = add(C(new THREE.SphereGeometry(.05, 64, 48)), cloth, 0, -.006, 0); palm.scale.set(.88, 1.2, .3);
    const flow = [];
    [[-.03, .038, .1, .066, .0092], [-.01, .046, .03, .08, .0108], [.011, .047, -.03, .084, .0112], [.031, .041, -.1, .072, .0105]].forEach(([x, y, rz, h, r0], fi) => {
      let px = x, py = y, pz = 0, a = rz, b = 0; const sw = (fi - 1.5) * .0035, line = [new THREE.Vector3(x * .55 + sw, -.05, .0135), new THREE.Vector3(x * .62 - sw, -.032, .0158), new THREE.Vector3(x * .8 + sw * .6, -.012, .0165), new THREE.Vector3(x * .95, .012, .0158), new THREE.Vector3(x, y - .004, .011)];
      [.44, .32, .24].forEach((f, n) => { const L = h * f, r = r0 * (1 - n * .12); b += n ? .26 : .08; const dx = -Math.sin(a) * L, dy = Math.cos(a) * Math.cos(b) * L, dz = Math.sin(b) * L;
        const s1 = add(C(new THREE.CapsuleGeometry(r, L, 12, 32)), cloth, px + dx / 2, py + dy / 2, pz + dz / 2); s1.lookAt(s1.position.clone().add(new THREE.Vector3(dx, dy, dz))); s1.rotateX(Math.PI / 2); /* 12-10 本人「指に水色の線状のライト」：指の背に沿う細い光。関節で途切れる */ const ln = add(new THREE.CylinderGeometry(.0009, .0009, L * .7, 6), FLM, px + dx / 2, py + dy / 2, pz + dz / 2); ln.quaternion.copy(s1.quaternion); ln.translateZ(-r * .98); ln.renderOrder = 2; if (n === 2) { /* 12-15 本人「指先に水色の細い線を通して」：指の背の線が、指先を回って腹へ入る */ const tip = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, .0007, 5, 20, Math.PI * .9), FLM); tip.rotation.y = Math.PI / 2; tip.position.y = L / 2; tip.renderOrder = 2; s1.add(tip); }
        line.push(new THREE.Vector3(px + dx / 2 + Math.sin(n * 2 + fi) * r * .18, py + dy / 2, pz + dz / 2 + r * .97)); px += dx; py += dy; pz += dz; });
      line.length = 0; });
    add(C(new THREE.CapsuleGeometry(.0112, .03, 12, 32)), cloth, .044, -.012, .006, .3, 0, -.8); add(C(new THREE.CapsuleGeometry(.0098, .026, 12, 32)), cloth, .064, .008, .016, .6, 0, -1.05); add(new THREE.PlaneGeometry(0.024, 0.024), logoMat(), 0, -.03, .0155);
    const cuff = add(C(new THREE.CylinderGeometry(.043, .04, .034, 96, 1, true)), cloth, 0, -.058, 0); cuff.scale.set(1, 1, .58); cuff.material = cloth.clone(); cuff.material.side = THREE.DoubleSide;
    /* 12-10 本人「指に線は不要」：甲から手首へ非対称に重なる一枚の布。その端だけがわずかに光る */
    const fl = new THREE.SphereGeometry(.056, 64, 32, -.2, 2.2, .9, 1.5), fp = fl.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, fp.getY(i) * 1.05); fl.computeVertexNormals();
    const flap = add(fl, M({vertexColors:false}), -.004, -.03, .0, 0, -.9, .35); flap.scale.set(.95, 1.1, .38); flap.material.side = THREE.DoubleSide;
    const ed = []; for (let i = 0; i <= 24; i++) { const t = i / 24; ed.push(new THREE.Vector3(-.044 + t * .09, -.064 + Math.sin(t * Math.PI) * .03 + t * .045, .019 + Math.sin(t * Math.PI) * .002)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ed), 64, .0008, 6), SOFT); }
  return g;
}
