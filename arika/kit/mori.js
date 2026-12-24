/* 森をつくる部品（音のありか・2026-12-23）。木・枝先の葉・草・落ち葉・小枝。形は mitsulab の自作、写真は CC0
   - 木：幹→太枝→枝→小枝。一節ごとに向きをゆらし、先へ細らせ、枝先に葉のかたまりをつける。型をいくつか作り、向きと大きさを変えて立てる
   - 落ち葉：一枚ずつ反り・ねじれ・折れ目のちがう板。地面に寝かせ、近い所は高さの画から重なりの影を計算する
   - 草：まん中の脈で折れた細い葉。先を細らせ、裏は明るく */
import * as THREE from "three";
import { WIND } from "./vegetation.js";
const TAU = Math.PI * 2, { sqrt, sin, cos, min, max, abs, exp, floor } = Math;
export const sm = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 種ごとの形。H 高さ、r 幹の半径、tl 幹の長さの割合、first 枝の出はじめ、nl 太枝の数、ang 枝の角度（下・上）、ll 太枝の長さ、up 上へ向く強さ、wob ゆらぎ
const SP = {
  konara: { H: [12.5, 16], r: [.16, .24], tl: .82, end: .22, first: .33, nl: [10, 13], ang: [1.12, .52], ll: .33, up: [.012, .05, .03, .0], wob: [.09, .34, .5, .6], n2: [6, 8], l2: .5, l3: .5, cells: [0, 1], card: [.72, .98], cy: .62 },
  futago: { H: [11.5, 14.5], r: [.12, .17], tl: .82, end: .2, first: .38, nl: [7, 9], ang: [1.0, .5], ll: .30, up: [.02, .05, .03, .0], wob: [.10, .34, .5, .6], n2: [6, 7], l2: .5, l3: .5, cells: [1, 0], card: [.72, .95], cy: .62, stems: 2, lean: .13 },
  keyaki: { H: [15, 18], r: [.24, .33], tl: .27, end: .74, first: .8, nl: [5, 6], ang: [.56, .34], ll: .56, up: [.012, .03, .02, -.02], wob: [.07, .26, .42, .6], n2: [8, 9], l2: .38, l3: .5, cells: [0, 1], card: [.66, .9], cy: .66 },
  momiji: { H: [5, 7], r: [.06, .10], tl: .46, end: .5, first: .42, nl: [6, 7], ang: [1.12, .62], ll: .5, up: [.02, .025, -.02, -.03], wob: [.16, .42, .5, .6], n2: [5, 7], l2: .5, l3: .55, cells: [2], card: [.52, .74], cy: .7, flat: 1 },
  shii: { H: [5, 8], r: [.06, .10], tl: .9, end: .18, first: .14, nl: [13, 16], ang: [1.18, .6], ll: .3, up: [.012, .045, .03, .0], wob: [.12, .36, .5, .6], n2: [5, 6], l2: .5, l3: .5, cells: [3], card: [.6, .82], cy: .52 },
};
const SEG = [[17, 9, 6, 4], [8, 5, 3, 2]], SIDE = [[14, 7, 5, 3], [7, 4, 3, 3]];

// 管を一本足す。P 点の並び、Q 半径、root＝根もとの張り
function tube(o, P, Q, k, rep, lv, root, H, first) {
  const n = Q.length, b0 = o.p.length / 3; let L = 0, ux = 0, uy = 0, uz = 0;
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 1) * 3, b = min(n - 1, i + 1) * 3, c = i * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], l = 1 / (sqrt(tx * tx + ty * ty + tz * tz) || 1); tx *= l; ty *= l; tz *= l;
    if (!i) { if (abs(ty) > .9) { ux = 1; uy = 0; uz = 0; } else { ux = 0; uy = 1; uz = 0; } }
    let d = ux * tx + uy * ty + uz * tz; ux -= tx * d; uy -= ty * d; uz -= tz * d; l = 1 / (sqrt(ux * ux + uy * uy + uz * uz) || 1); ux *= l; uy *= l; uz *= l;
    const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux, y = P[c + 1]; if (i) L += Math.hypot(P[c] - P[c - 3], P[c + 1] - P[c - 2], P[c + 2] - P[c - 1]);
    const fl = root ? exp(-max(0, y + .05) / .40) : 0, sh = lv ? .50 + .16 * (1 - i / n) : (.36 + .64 * sm(-.05, .75, y)) * (1 - .26 * sm(first * H, H, y)), mo = root ? exp(-max(0, y) / .95) : 0;
    for (let j = 0; j <= k; j++) { const t = j / k * TAU, cs = cos(t), sn = sin(t), nx = ux * cs + wx * sn, ny = uy * cs + wy * sn, nz = uz * cs + wz * sn; let r = Q[i]; if (root) r *= 1 + fl * (.40 + .30 * (cos(5 * t + root) + .6 * cos(3 * t + root * 2))) + .045 * cos(4 * t + y * .8 + root) + .03 * sin(7 * t + y * 1.9);
      o.p.push(P[c] + nx * r, P[c + 1] + ny * r, P[c + 2] + nz * r); o.n.push(nx, ny, nz); o.u.push(j / k * rep, L / 1.05); const m = mo * max(0, .35 + .65 * cos(t + root)) * .75; o.c.push(sh * (1 - .42 * m), sh * (1 - .10 * m), sh * (1 - .52 * m)); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const a = b0 + i * (k + 1) + j, b = a + k + 1; o.i.push(a, a + 1, b, a + 1, b + 1, b); }
}
// 一本の木の型。lod 0＝近く（小枝まで）、1＝遠く
export function makeTree(R, kind, lod = 0, dense = 1) {
  const sp = SP[kind], rr = (a, b) => a + (b - a) * R(), H = rr(...sp.H), o = { p: [], n: [], u: [], c: [], i: [] }, lf = [], stems = sp.stems || 1;
  const walk = (x, y, z, dx, dy, dz, L, r, lv, end) => { const n = SEG[lod][lv], P = [x, y, z], Q = [r], st = L / n, wb = sp.wob[lv] * (lod ? 1.4 : 1), up = sp.up[lv] * (lod ? 1.9 : 1);
    for (let i = 1; i <= n; i++) { dx += (R() - .5) * wb; dy += (R() - .5) * wb + up; dz += (R() - .5) * wb; const l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; x += dx * st; y += dy * st; z += dz * st; P.push(x, y, z); Q.push(r * (1 - (1 - end) * (i / n) ** .9)); } return { P, Q, n, L }; };
  const at = (b, f) => { const g = min(.9999, max(0, f)) * b.n, i = floor(g), u = g - i, c = i * 3, P = b.P; let dx = P[c + 3] - P[c], dy = P[c + 4] - P[c + 1], dz = P[c + 5] - P[c + 2]; const x = P[c] + dx * u, y = P[c + 1] + dy * u, z = P[c + 2] + dz * u, l = 1 / Math.hypot(dx, dy, dz); return [x, y, z, dx * l, dy * l, dz * l, b.Q[i] + (b.Q[i + 1] - b.Q[i]) * u]; };
  // 親の向きから ang だけ開き、まわりに az だけ回した向き
  const turn = (d, ang, az) => { let ax = 0, ay = 1, az_ = 0; if (abs(d[4]) > .92) { ax = 1; ay = 0; } let ux = d[4] * az_ - d[5] * ay, uy = d[5] * ax - d[3] * az_, uz = d[3] * ay - d[4] * ax; let l = 1 / Math.hypot(ux, uy, uz); ux *= l; uy *= l; uz *= l; const wx = d[4] * uz - d[5] * uy, wy = d[5] * ux - d[3] * uz, wz = d[3] * uy - d[4] * ux, c = cos(ang), s = sin(ang), ca = cos(az), sa = sin(az); return [d[3] * c + (ux * ca + wx * sa) * s, d[4] * c + (uy * ca + wy * sa) * s, d[5] * c + (uz * ca + wz * sa) * s]; };
  const leaf = (q, s) => lf.push([q[0], q[1], q[2], q[3], q[4], q[5], s]);
  for (let st = 0; st < stems; st++) {
    const r0 = rr(...sp.r), h = H * (st ? rr(.82, .97) : 1), a = R() * TAU + st * TAU / stems, le = (sp.lean || 0) * (stems > 1 ? 1 : 0) + R() * .05, off = stems > 1 ? r0 * 1.25 : 0, tr = walk(cos(a) * off, -.3, sin(a) * off, cos(a) * le, 1, sin(a) * le, h * sp.tl + .3, r0, 0, sp.end); tube(o, tr.P, tr.Q, SIDE[lod][0], 1, 0, 1 + R() * 6, h, sp.first);
    const nl = Math.round(rr(...sp.nl)); let az = R() * TAU;
    for (let k = 0; k < nl; k++) {
      const f = k === nl - 1 ? 1 : sp.first + (1 - sp.first) * min(1, (k + R() * .6) / nl), x = (f - sp.first) / (1 - sp.first), d = at(tr, f); az += 2.4 + (R() - .5) * .8; const v = turn(d, (k === nl - 1 ? .16 : sp.ang[0] + (sp.ang[1] - sp.ang[0]) * x) * rr(.82, 1.16), az), L1 = h * sp.ll * (1.18 - .72 * x) * rr(.78, 1.16) * (sp.tl < .5 ? 1.25 - .2 * x : 1), r1 = min(d[6] * .82, max(.018, d[6] * rr(.42, .62) + .008)); if (k === nl - 1) d[6] *= 1;
      const s0 = -d[6] * .55, b1 = walk(d[0] + v[0] * s0, d[1] + v[1] * s0, d[2] + v[2] * s0, ...v, L1, r1, 1, .24); b1.Q[0] *= 1.28; tube(o, b1.P, b1.Q, SIDE[lod][1], 1, 1, 0, h, sp.first);
      const n2 = Math.round(rr(...sp.n2)); let a2 = R() * TAU;
      for (let j = 0; j <= n2; j++) {
        const f2 = j === n2 ? 1 : .24 + .74 * (j + R() * .5) / n2, d2 = at(b1, f2); a2 += 2.5 + (R() - .5) * .9; const v2 = turn(d2, j === n2 ? .2 : rr(.62, 1.05), a2); if (sp.flat) v2[1] *= .45; const L2 = L1 * sp.l2 * (1.2 - .6 * f2) * rr(.75, 1.2), r2 = max(.007, d2[6] * rr(.45, .65)), b2 = walk(d2[0], d2[1], d2[2], ...v2, L2, r2, 2, .3); tube(o, b2.P, b2.Q, SIDE[lod][2], 1, 2, 0, h, sp.first);
        const cs = () => rr(...sp.card) * (lod ? 1.14 : 1); leaf(at(b2, 1), cs());
        if (lod) { for (const f3 of [.36, .62, .84]) if (R() < dense) { const d3 = at(b2, f3), v3 = turn(d3, rr(.5, 1.1), R() * TAU); d3[3] = v3[0]; d3[4] = v3[1]; d3[5] = v3[2]; leaf(d3, cs()); } }
        else { const n3 = 5; let a3 = R() * TAU; for (let m = 0; m < n3; m++) { const f3 = .22 + .72 * (m + R() * .5) / n3, d3 = at(b2, f3); a3 += 2.5 + (R() - .5); const v3 = turn(d3, rr(.6, 1.1), a3), b3 = walk(d3[0], d3[1], d3[2], ...v3, max(.22, L2 * sp.l3 * (1.15 - .6 * f3)) * rr(.7, 1.2), max(.0042, d3[6] * .55), 3, .45); tube(o, b3.P, b3.Q, 3, 1, 3, 0, h, sp.first); leaf(at(b3, .96), cs()); if (R() < .55 * dense) { const e = at(b3, .4), v4 = turn(e, rr(.5, 1), R() * TAU); e[3] = v4[0]; e[4] = v4[1]; e[5] = v4[2]; leaf(e, cs() * .9); } } }
      }
      if (sp.flat || lod === 0) for (const f2 of [.7, .9]) leaf(at(b1, f2), rr(...sp.card));
    }
  }
  // 葉のかたまり：枝の向きにのび、面は上を向きがち。少したれる
  let cx = 0, cy = 0, cz = 0, rm = 0; for (const l of lf) { cx += l[0]; cy += l[1]; cz += l[2]; } cx /= lf.length; cy = cy / lf.length * .86; cz /= lf.length; for (const l of lf) rm = max(rm, Math.hypot(l[0] - cx, l[1] - cy, l[2] - cz));
  const n = lf.length, p = new Float32Array(n * 18), N = new Float32Array(n * 18), u = new Float32Array(n * 12), O = new Float32Array(n * 24), ix = new Uint32Array(n * 12);
  lf.forEach((l, i) => { let [x, y, z, dx, dy, dz, s] = l; dx += (R() - .5) * .5; dy += (R() - .5) * .4 - .12; dz += (R() - .5) * .5; let q = 1 / Math.hypot(dx, dy, dz); dx *= q; dy *= q; dz *= q; const w = sp.flat ? .5 : 1.15; let nx = (R() - .5) * w * 1.6, ny = .75, nz = (R() - .5) * w * 1.6; q = nx * dx + ny * dy + nz * dz; nx -= dx * q; ny -= dy * q; nz -= dz * q; q = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= q; ny *= q; nz *= q; const xx = dy * nz - dz * ny, xy = dz * nx - dx * nz, xz = dx * ny - dy * nx;
    let ox = x - cx, oy = y - cy + .3, oz = z - cz; const ol = Math.hypot(ox, oy, oz) || 1; ox /= ol; oy /= ol; oz /= ol; const tone = (.42 + .58 * sm(.25, .95, ol / rm)) * (.72 + .28 * sm(-.4, .7, oy)) * (.84 + .32 * R()), c = sp.cells[floor(R() * sp.cells.length)], cu = c % 2 * .5, cv = c < 2 ? .5 : 0, ph = R();
    for (let r = 0; r < 3; r++) for (let h = 0; h < 2; h++) { const k = i * 6 + r * 2 + h, v = r / 2, e = (h - .5) * s, lift = (r === 1 ? .055 : r === 2 ? -.075 : 0) * s; p[k * 3] = x + dx * v * s + xx * e + nx * lift; p[k * 3 + 1] = y + dy * v * s + xy * e + ny * lift; p[k * 3 + 2] = z + dz * v * s + xz * e + nz * lift; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz; u[k * 2] = cu + h * .5; u[k * 2 + 1] = cv + v * .5; O.set([ox, oy, oz, tone + (ph < .5 ? 0 : 2)], k * 4); }
    const b = i * 6; ix.set([b, b + 1, b + 3, b, b + 3, b + 2, b + 2, b + 3, b + 5, b + 2, b + 5, b + 4], i * 12); });
  const wood = new THREE.BufferGeometry(); wood.setAttribute("position", new THREE.BufferAttribute(new Float32Array(o.p), 3)); wood.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(o.n), 3)); wood.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(o.u), 2)); wood.setAttribute("color", new THREE.BufferAttribute(new Float32Array(o.c), 3)); wood.setIndex(new THREE.BufferAttribute(new Uint32Array(o.i), 1));
  const leafG = new THREE.BufferGeometry(); leafG.setAttribute("position", new THREE.BufferAttribute(p, 3)); leafG.setAttribute("normal", new THREE.BufferAttribute(N, 3)); leafG.setAttribute("uv", new THREE.BufferAttribute(u, 2)); leafG.setAttribute("aOut", new THREE.BufferAttribute(O, 4)); leafG.setIndex(new THREE.BufferAttribute(ix, 1));
  return { wood, leaf: leafG, H, kind };
}
// 風：木ごとに位相をずらし、上ほど大きく。葉は、枝先ほど細かくふるえる
const windGLSL = (amp, H, leaf) => `vec4 mvPosition=vec4(transformed,1.); vec2 o_=vec2(0.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition; o_=instanceMatrix[3].xz;
#endif
vec4 wq_=modelMatrix*mvPosition; float hh_=clamp(wq_.y/${H.toFixed(1)},0.,1.3); hh_*=hh_; float ph_=dot(o_,vec2(.37,.61)), sw_=${amp.toFixed(3)}*uGust*hh_;
wq_.x+=sw_*(sin(uTime*1.1+ph_)*.6+sin(uTime*2.7+ph_*1.7)*.22); wq_.z+=sw_*cos(uTime*.9+ph_*1.3)*.45;
${leaf ? "{ float f_=uGust*.016*(aOut.w>1.7?1.:.7), a_=dot(position,vec3(3.1,4.7,2.3)); wq_.xyz+=f_*vec3(sin(uTime*3.3+a_),.7*sin(uTime*4.1+a_*1.3),cos(uTime*2.9+a_*.8)); }" : ""}
mvPosition=viewMatrix*wq_; gl_Position=projectionMatrix*mvPosition;`;
export function windy(m, amp, H, leaf, key, more) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, WIND); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime,uGust;" + (leaf ? "attribute vec4 aOut; varying vec4 vOut;" : "")).replace("#include <project_vertex>", windGLSL(amp, H, leaf) + (leaf ? `
#ifdef USE_INSTANCING
vOut=vec4(mat3(instanceMatrix)*aOut.xyz,mod(aOut.w,2.));
#else
vOut=vec4(aOut.xyz,mod(aOut.w,2.));
#endif` : "")); more?.(s); }; m.customProgramCacheKey = () => "mori" + key; return m;
}
export const barkMat = (map, normalMap) => { const m = new THREE.MeshLambertMaterial({ map, normalMap, vertexColors: true, color: 0xe2d8cc, shadowSide: THREE.DoubleSide }); m.normalScale.set(1.5, 1.5); return windy(m, .15, 14, false, "b", s => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWB;").replace("mvPosition=viewMatrix*wq_;", "vWB=wq_.xyz; mvPosition=viewMatrix*wq_;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWB; float bh_(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); } float bn_(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(bh_(i),bh_(i+vec3(1,0,0)),f.x),mix(bh_(i+vec3(0,1,0)),bh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh_(i+vec3(0,0,1)),bh_(i+vec3(1,0,1)),f.x),mix(bh_(i+vec3(0,1,1)),bh_(i+1.),f.x),f.y),f.z); }")
    .replace("#include <map_fragment>", `#include <map_fragment>
{ float a_=bn_(vWB*vec3(2.1,.55,2.1)), b_=bn_(vWB*vec3(9.,3.2,9.)+7.), l_=smoothstep(.60,.78,a_*.55+b_*.45); float t_=dot(texture2D(map,vMapUv).rgb,vec3(.38,.38,.24)); vec3 c_=diffuseColor.rgb*(.68+.76*a_)*clamp(pow(t_/.215,1.15),.16,2.2); c_=mix(c_,dot(c_,vec3(.34))*vec3(1.30,1.44,1.26)+.006,l_*.40); c_*=1.-.38*smoothstep(.52,.30,b_)*smoothstep(3.,.2,vWB.y); diffuseColor.rgb=c_; }`); }); };
export const leafMat = (map, size = 1024) => windy(new THREE.MeshLambertMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, color: new THREE.Color(2.02, 2.02, 2.02) }), .15, 14, true, "l", s => {
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vOut; float lin_=0.;")
    .replace("#include <map_fragment>", `#include <map_fragment>
{ vec2 a_=dFdx(vMapUv)*${size.toFixed(1)},b_=dFdy(vMapUv)*${size.toFixed(1)}; float l_=.5*log2(max(max(dot(a_,a_),dot(b_,b_)),1e-6)); diffuseColor.a*=1.+max(0.,l_)*.42; lin_=smoothstep(.95,.62,diffuseColor.a)*exp(-max(0.,l_)*.55); diffuseColor.rgb*=vOut.w; }`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec3 c_=normalize((viewMatrix*vec4(vOut.xyz,0.)).xyz); normal=normalize(mix(normal,c_,.58)+.42*(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
#if NUM_DIR_LIGHTS > 0
 vec3 l_=directionalLights[0].direction; float b_=dot(normal,l_); if(b_<0.){ normal=normalize(normal-2.*b_*l_); diffuseColor.rgb*=vec3(.86,.80,.42); }   // うしろから照らされた葉は、すける
#endif
}`);
});
// 木を立てる：spots＝[x, z, 種, 近いか, 大きさ]
export function plant(scene, R, spots, ground, { bark, leaf, dense = 1, variants = 2 }) {
  const by = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), out = [];
  spots.forEach((s, i) => { const v = i % variants, k = s[2] + "|" + (s[3] ? 0 : 1) + "|" + v; (by.get(k) || by.set(k, []).get(k)).push(s); });
  for (const [k, list] of by) { const [kind, lod] = k.split("|"), t = makeTree(R, kind, +lod, dense), a = new THREE.InstancedMesh(t.wood, bark, list.length), b = new THREE.InstancedMesh(t.leaf, leaf, list.length);
    list.forEach(([x, z, , , s], i) => { q.setFromAxisAngle(up, R() * TAU); M.compose(pos.set(x, ground(x, z), z), q, sc.setScalar(s)); a.setMatrixAt(i, M); b.setMatrixAt(i, M); const w = R(), l = .86 + .3 * R(); b.setColorAt(i, kind === "shii" ? col.setRGB(l, l * 1.02, l * .98) : kind === "momiji" ? col.setRGB(l, l * (.8 + .7 * w), l * .9) : col.setRGB(l * (.9 + .36 * w), l * (.98 + .02 * w), l * (1 - .2 * w))); });
    for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); out.push(m); } }
  return out;
}
// ---- 落ち葉 ----
const CELL = [[.0566, .0059, .2188, .4883], [.3965, .0059, .2061, .4883], [.7227, .0059, .2188, .4883], [.0273, .5059, .2773, .4883], [.375, .5059, .248, .4883], [.7217, .5059, .2217, .4883]];
const LEAF = `attribute vec4 iA,iB,iC,iD; varying vec4 vL;
vec3 lf_(vec2 q){ float ax=abs(q.x)*2., yy=q.y*2.; float w=iD.x, l=iD.y;
  float z=iC.x*ax*ax*.42+iC.w*ax*.20+iC.y*yy*yy*.42+iC.z*q.x*yy+.035*sin(q.y*19.+iB.w*40.)*ax*ax+.022*sin(q.y*37.+q.x*9.+iB.w*70.)*ax;
  vec3 p=vec3(q.x*w*(1.-.20*iC.x*iC.x*ax*ax),z*w,-q.y*l*(1.-.08*iC.y*iC.y*yy*yy)); float c=cos(iB.x),s=sin(iB.x); p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z); c=cos(iB.y); s=sin(iB.y); p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y); c=cos(iA.w); s=sin(iA.w); p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z); return p+iA.xyz; }
vec3 lfN_(vec2 q){ vec3 a=lf_(q+vec2(.04,0.))-lf_(q-vec2(.04,0.)), b=lf_(q+vec2(0.,.04))-lf_(q-vec2(0.,.04)); return normalize(cross(a,b)); }`;
export function litter(R, n, place, ground, grid = [4, 7]) {   // place(i) → [x, z, 重なりの高さ, 大きさ, 向き?]
  const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1, ...grid); g.setIndex(pl.index); g.setAttribute("position", pl.attributes.position); g.setAttribute("uv", pl.attributes.uv); g.setAttribute("normal", pl.attributes.normal); const A = [], B = [], C = [], D = [], E = []; let m = 0;
  for (let i = 0; i < n; i++) { const q = place(i); if (!q) continue; const [x, z, h, L, yaw = R() * TAU, flat = 0] = q, e = .03, gx = (ground(x + e, z) - ground(x - e, z)) / (2 * e), gz = (ground(x, z + e) - ground(x, z - e)) / (2 * e), k = flat ? .3 : 1, tx = (R() - .5) * .34 * k, tz = (R() - .5) * .34 * k, cs = cos(yaw), sn = sin(yaw), cu = (R() < .72 ? R() * 1.0 : -R() * .55) * k, be = (R() - .42) * 1.0 * k, tw = (R() - .5) * .5 * k, fo = (R() < .5 ? .9 : -.5) * R() * k, c = floor(R() * 6), r = CELL[c], w = L * r[2] / r[3] * (.94 + .12 * R()), lo = (max(0, -cu) * .42 + max(0, -be) * .42 + max(0, -fo) * .2 + abs(tw) * .12 + abs(tx) * .5 * L / w * .7 + abs(tz) * .35) * w;
    // 地面の傾きに沿わせる
    const sx = cs * gx + sn * gz, sz = -sn * gx + cs * gz; A.push(x, ground(x, z) + .0015 + lo * .8 + h, z, yaw); B.push(tx + sz, tz + sx, flat === 2 ? .24 + .24 * R() : .46 + .80 * R() ** .8, R()); C.push(cu, be, tw, fo); D.push(w, L, 0, 0); E.push(r[0], 1 - r[1] - r[3], r[2], r[3]); m++; }
  for (const [k, v] of [["iA", A], ["iB", B], ["iC", C], ["iD", D], ["iE", E]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(v), 4)); g.instanceCount = m; return g;
}
export const litterMat = (map, normalMap, tiny) => { const m = new THREE.MeshLambertMaterial({ map, normalMap, alphaTest: .45, side: THREE.DoubleSide }); m.normalScale.set(1.3, 1.3); m.onBeforeCompile = s => { Object.assign(s.uniforms, tiny);
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 iE; varying vec3 vWP;\n" + LEAF).replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv=iE.xy+uv*iE.zw; vNormalMapUv=vMapUv;").replace("#include <beginnormal_vertex>", "vec3 objectNormal=lfN_(position.xy);\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif").replace("#include <begin_vertex>", "vec3 transformed=lf_(position.xy); vWP=transformed; vL=vec4(iB.z,iB.w,abs(position.x)*2.,transformed.y-iA.y);");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vL; varying vec3 vWP; float lin_=0.;\n" + TINY).replace("#include <map_fragment>", `#include <map_fragment>
{ vec3 c_=diffuseColor.rgb; float g_=dot(c_,vec3(.33)), h1_=fract(vL.y*7.3), h2_=fract(vL.y*13.7); c_=mix(c_*vec3(.90,.89,.66),vec3(g_)*vec3(1.02,.96,.84),h1_*h1_*.8); c_=mix(c_,g_*vec3(1.75,1.22,.34),step(.86,h2_)*.8); c_=mix(c_,g_*vec3(1.50,.52,.30),step(h2_,.08)*.7); c_=mix(c_,g_*vec3(.96,1.10,.42),step(abs(h2_-.5),.035)*.7); diffuseColor.rgb=c_*vL.x*(gl_FrontFacing?1.:1.22); lin_=smoothstep(.92,.55,diffuseColor.a)*.8; diffuseColor.a*=1.+.35*max(0.,.5*log2(max(dot(dFdx(vMapUv),dFdx(vMapUv)),dot(dFdy(vMapUv),dFdy(vMapUv)))*1048576.+1e-6)); }`).replace("#include <aomap_fragment>", TINYUSE); }; m.customProgramCacheKey = () => "moriL"; return m; };
export const heightMat = map => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, y0: { value: 0 } }, vertexShader: `attribute vec4 iE; varying vec2 u_; varying float h_;\n${LEAF}\nvoid main(){ vec3 p=lf_(position.xy); vL=vec4(0.); u_=iE.xy+uv*iE.zw; h_=p.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: HOUT("if(texture2D(map,u_).a<.45) discard;", "varying vec2 u_;") });
export const heightMatPlain = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: null }, y0: { value: 0 } }, vertexShader: "varying float h_; void main(){ vec4 w=modelMatrix*vec4(position,1.); h_=w.y; gl_Position=projectionMatrix*viewMatrix*w; }", fragmentShader: HOUT("", "") });
function HOUT(t, d) { return `uniform sampler2D map; uniform float y0; ${d} varying float h_; void main(){ ${t} gl_FragColor=vec4(h_-y0,0.,0.,1.); }`; }
// 近い所だけ：高さの画から、重なりの陰（すき間の暗さ）と、低い月の影を計算する
export const TINY = `uniform sampler2D uHf; uniform vec4 uHr[2]; uniform vec3 uMo; uniform vec4 uAc; vec4 hR_; float hO_;
float hf_(vec2 p){ vec2 q=(p-hR_.xy)/(2.*hR_.z)+.5; return texture2D(uHf,vec2((q.x+hO_)*.5,1.-q.y)).r; }
vec2 tiny_(vec3 P){ hO_=step(-.24,P.z); hR_=hO_<.5?uHr[0]:uHr[1]; float e=max(abs(P.x-hR_.x),abs(P.z-hR_.y))/hR_.z; if(e>=.98) return vec2(1.); float y=P.y-hR_.w, o=0., s=0., g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<16;i++){ float f=(float(i)+.5)/16., r=.0016+.036*f*f, a=float(i)*2.39996+g*.9; float h=hf_(P.xz+r*vec2(cos(a),sin(a)))-y-.0009; o+=clamp(h/(r*.95),0.,1.2); }
  for(int i=0;i<12;i++){ float d=.0018+.0047*(float(i)+g*.8); float h=hf_(P.xz+uMo.xz*d)-(y+uMo.y*d)-.0008; s=max(s,smoothstep(0.,.0034+.05*d,h)*(1.-float(i)*.045)); }
  float k=1.-smoothstep(.72,.98,e); float q_=uAc.w*smoothstep(.030,.002,distance(P.xz,uAc.xz))*step(P.y,uAc.y+.002); return mix(vec2(1.),vec2((1.-min(.66,o/16.*1.30))*(1.-.5*q_),(1.-.64*s)*(1.-.45*q_)),k); }`;
export const TINYUSE = `#include <aomap_fragment>
{ vec2 t_=tiny_(vWP); reflectedLight.indirectDiffuse*=t_.x; reflectedLight.directDiffuse*=(.45+.55*t_.x)*t_.y; }`;
export const CAUS = `vec2 vh_(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); }
float vo_(vec2 p,float t){ vec2 i=floor(p); float d=9.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 c=i+vec2(float(a),float(b)), q=c+.5+.42*sin(t*vec2(1.,1.1)+6.283*vh_(c))-p; d=min(d,dot(q,q)); } return d; }
float caus_(vec2 p,float t){ p+=.05*sin(p.yx*vec2(7.,6.3)+t*vec2(1.,-.8))+.03*sin(p*vec2(13.,12.)+t*vec2(-.7,1.)); return min(1.7,vo_(p*3.2,t)*vo_(p*4.06+vec2(3.1+t*.05,1.7),t*1.13+2.)*3.4); }`;
// まるい粒の重なり：x＝粒のまん中からの遠さ（1 で縁）、y＝粒ごとの値、zw＝面の傾き
export const TUBU = `vec4 tubu_(vec2 p){ vec2 i=floor(p),f=p-i,o=vec2(0.),id=i; float m=9.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 g=vec2(float(a),float(b)),h=vh_(i+g),c=(g+.12+.76*h-f)/(.44+.40*fract(h.x*57.3+h.y*13.7)); float e=dot(c,c); if(e<m){ m=e; o=c; id=i+g; } } return vec4(m,vh_(id+3.7).x,-o); } float tk_(float e,float a,float b){ return 1.-smoothstep(a,b,e); }`;
// ---- 草 ----  まん中の脈で折れた細い葉。先を細らせ、重みでしなる
export function clump(R, n, rows, { h = [.45, 1], w = [.0026, .0046], sag = [.25, .95], spread = .035, lean = .42 } = {}) {
  const p = [], N = [], c = [], g = [], ix = []; const rr = (a, b) => a + (b - a) * R();
  for (let b = 0; b < n; b++) { const a = R() * TAU, r = sqrt(R()) * spread, x0 = cos(a) * r, z0 = sin(a) * r, d = a + (R() - .5) * 1.6, dx = cos(d), dz = sin(d), H = rr(...h), W = rr(...w) * (.7 + .3 * H), sg = rr(...sag) * (.55 + .45 * H), le = lean * R(), tw = (R() - .5) * 1.4, dry = R() < .3 ? 1 : R() * .35, tone = .72 + .5 * R(), base = p.length / 3;
    for (let i = 0; i <= rows; i++) { const t = i / rows, f = H * (le * t + sg * t * t * .62), y = H * (t - sg * .52 * t * t * t), dy = H * (1 - sg * 1.56 * t * t), df = H * (le + sg * t * 1.24), l = 1 / Math.hypot(dy, df), ty = dy * l, tf = df * l, wd = W * (.5 + .5 * sm(0, .22, t)) * (1 - t ** 2.2) + .00012, an = tw * t, sx = -dz * cos(an) - dx * ty * sin(an) * .6, sz = dx * cos(an) - dz * ty * sin(an) * .6, sy = tf * sin(an) * .6, nx = -dx * ty, ny = tf, nz = -dz * ty, x = x0 + dx * f, z = z0 + dz * f;
      for (const s of [-1, 0, 1]) { p.push(x + sx * wd * s + nx * (s ? -wd * .42 : 0), y + sy * wd * s + ny * (s ? -wd * .42 : 0), z + sz * wd * s + nz * (s ? -wd * .42 : 0)); const k = s * .55; let mx = nx + sx * k, my = ny + sy * k, mz = nz + sz * k; const q = 1 / Math.hypot(mx, my, mz); N.push(mx * q, my * q, mz * q);
        const lo = .34 + .66 * sm(0, .34, t), dr = min(1, dry + .7 * sm(.72, 1, t)), cr = (.115 + (.36 - .115) * dr) * tone * lo, cg = (.150 + (.275 - .150) * dr) * tone * lo, cb = (.052 + (.125 - .052) * dr) * tone * lo; c.push(cr, cg, cb); g.push(s, t); } }
    for (let i = 0; i < rows; i++) for (const s of [0, 1]) { const q = base + i * 3 + s; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); G.setAttribute("aG", new THREE.Float32BufferAttribute(g, 2)); G.setIndex(ix); return G;
}
export const grassMat = tiny => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, WIND, tiny);
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime,uGust; attribute vec2 aG; varying vec2 vG; varying vec3 vWP;").replace("#include <project_vertex>", `vG=aG; vec4 mvPosition=instanceMatrix*vec4(transformed,1.); vec2 o_=instanceMatrix[3].xz; vec4 wq_=modelMatrix*mvPosition; float a_=dot(o_,vec2(1.7,2.3)), k_=aG.y*aG.y*.055*uGust*length(instanceMatrix[1].xyz); wq_.x+=k_*(sin(uTime*1.6+a_)*.7+sin(uTime*3.7+a_*2.1+position.x*30.)*.25); wq_.z+=k_*cos(uTime*1.3+a_*1.4)*.5; vWP=wq_.xyz; mvPosition=viewMatrix*wq_; gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vG; varying vec3 vWP; float lin_=0.;\n" + TINY).replace("#include <aomap_fragment>", TINYUSE).replace("#include <color_fragment>", `#include <color_fragment>
{ float x_=abs(vG.x), w_=fwidth(vG.x); float v_=.5+.5*cos(vG.x*22.); diffuseColor.rgb*=mix(1.,.86+.24*v_,clamp(.32/max(w_,1e-4)-.6,0.,1.)); diffuseColor.rgb*=1.+.55*exp(-x_*x_*60.)*clamp(.6/max(w_,1e-4)-.5,0.,1.); lin_=(exp(-x_*x_*26.)+smoothstep(.72,.98,x_))*.75; if(!gl_FrontFacing) diffuseColor.rgb*=vec3(1.30,1.34,1.40); }`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
#if NUM_DIR_LIGHTS > 0
{ vec3 l_=directionalLights[0].direction; float b_=dot(normal,l_); if(b_<0.){ normal=normalize(normal-2.*b_*l_); diffuseColor.rgb*=vec3(.78,.84,.40); } }
#endif`); }; m.customProgramCacheKey = () => "moriG"; return m; };
// ---- 葉の下のもの ---- 細かい枯れ草と、土の粒。spots＝[x, z, 半径, 枯れ草の数, 粒の数]
export function kuzu(R, spots, ground) { const p = [], N = [], c = [], g = [], ix = [], O = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], T8 = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  for (const [cx, cz, r0, nS, nG] of spots) {
    for (let k = 0; k < nS; k++) { const a = R() * TAU, r = .02 + r0 * sqrt(R()); let x = cx + cos(a) * r, z = cz + sin(a) * r, d = R() * TAU; const L = .010 + .050 * R() * R(), w = .00035 + .0008 * R(), h = .0006 + .0036 * R(), l = .45 + .75 * R(), dry = R(), C = [(.27 + .09 * dry) * l, (.19 + .07 * dry) * l, (.095 + .045 * dry) * l], n = 4, b = p.length / 3, cu = (R() - .5) * 1.5, up = .004 * R();
      for (let i = 0; i <= n; i++) { const t = i / n, W = w * (1 - .7 * t * t), sx = -sin(d) * W, sz = cos(d) * W, y = ground(x, z) + h + up * sin(t * Math.PI); p.push(x - sx, y, z - sz, x + sx, y + W * .5, z + sz); N.push(sx / W * .5, .86, sz / W * .5, -sx / W * .4, .9, -sz / W * .4); c.push(...C, ...C); g.push(-.62, 0, .62, 0); d += cu / n; x += cos(d) * L / n; z += sin(d) * L / n; }
      for (let i = 0; i < n; i++) { const q = b + i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    for (let k = 0; k < nG; k++) { const a = R() * TAU, r = .012 + r0 * sqrt(R()), x = cx + cos(a) * r, z = cz + sin(a) * r, s = .0006 + .0030 * R() ** 3.2, y = ground(x, z) + s * .45, b = p.length / 3, q = R() * TAU, cs = cos(q), sn = sin(q), l = (.55 + .7 * R()) * (R() < .06 ? 2.1 : 1), w = R();
      for (const o of O) { const e = s * (.72 + .5 * R()), X = o[0] * cs - o[2] * sn, Z = o[0] * sn + o[2] * cs; p.push(x + X * e, y + o[1] * e * .75, z + Z * e); N.push(X, o[1], Z); c.push((.125 + .035 * w) * l, (.088 + .022 * w) * l, (.058 + .012 * w) * l); g.push(.62, 0); }
      for (const t of T8) ix.push(b + t[0], b + t[1], b + t[2]); } }
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); G.setAttribute("aG", new THREE.Float32BufferAttribute(g, 2)); G.setIndex(ix); return G; }
// ---- 川原の石 ---- 流れに丸められた、平たい石
export function pebble(R, r, seg = 12) { const g = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * .7))), p = g.attributes.position, c = [], n = 2.1 + .8 * R(), ax = 1 + .5 * R(), ay = .44 + .24 * R(), az = .78 + .3 * R(), s = R() * 9, t = .48 + 1.0 * R() * R() + .2 * R(), w = R() - .5;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let q = Math.pow(abs(x) ** n + abs(y) ** n + abs(z) ** n, -1 / n); q *= 1 + .07 * sin(x * 2.3 + s) * sin(z * 2.7 - s) + .05 * sin(y * 3.1 + x * 2 + s) + .012 * sin(x * 11 + s) * sin(z * 13 + y * 7); p.setXYZ(i, x * q * ax * r, y * q * ay * r, z * q * az * r); const v = t * (.92 + .16 * sin(x * 5 + s * 3) * sin(z * 4 + y * 3) + .10 * sin(x * 17 + s) * sin(z * 19 + y * 13)); c.push(v * (1.02 + .22 * w), v, v * (.98 - .26 * w)); } const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6 + s, uv.getY(i) * .8 + s * .7);
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; }
// ---- 小枝 ----
export function twigs(R, n, place, ground) { const o = { p: [], n: [], u: [], c: [], i: [] }; for (let k = 0; k < n; k++) { const q = place(k); if (!q) continue; const [x, z, L, r, h = 0] = q; let a = R() * TAU, px = x, pz = z; const m = 6, P = [], Q = []; for (let i = 0; i <= m; i++) { P.push(px, ground(px, pz) + r * .8 + h + .004 * sin(i * 1.7 + k) * (L / .2), pz); Q.push(r * (1 - .62 * i / m)); a += (R() - .5) * .5; px += cos(a) * L / m; pz += sin(a) * L / m; } tube(o, P, Q, 5, 1, 2, 0, 1, 1); if (R() < .6) { const i = 2 + floor(R() * 2), b = a + (R() < .5 ? 1 : -1) * .7, P2 = [], Q2 = []; let x2 = P[i * 3], z2 = P[i * 3 + 2]; for (let j = 0; j <= 3; j++) { P2.push(x2, ground(x2, z2) + r * .7 + h + .003 * j, z2); Q2.push(r * .5 * (1 - .6 * j / 3)); x2 += cos(b) * L * .12; z2 += sin(b) * L * .12; } tube(o, P2, Q2, 4, 1, 2, 0, 1, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(o.c, 3)); g.setIndex(o.i); return g; }
// 読むとちゅうで切れることがある（電波の切れ目など）。少しずつ間をあけて、五回まで読み直す
export async function yomu(u, k = "json") { let er; for (const ms of [0, 200, 400, 800, 1600]) { if (ms) await new Promise(r => setTimeout(r, ms)); try { const r = await fetch(u); if (r.ok) return await r[k](); er = Error(`${r.status} ${u}`); if (r.status < 500) break; } catch (e) { er = e; } } throw er; }
// ---- 生きものの形（katachi.py で作った肌） ----
export async function shape(url, mat) { const b = await yomu(url, "arrayBuffer"), h = new DataView(b), n = h.getUint32(4, true), f = h.getUint32(8, true), lo = [12, 16, 20].map(k => h.getFloat32(k, true)), sc = h.getFloat32(24, true), g = new THREE.BufferGeometry(); let o = 28; const P = new Uint16Array(b, o, n * 3); o += n * 6; const N = new Int8Array(b, o, n * 3); o += n * 3; const c8 = new Uint8Array(b, o, n * 3); o += n * 3; o += o % 2; const C = new Uint16Array(n * 3); for (let i = 0; i < n * 3; i++) C[i] = Math.pow(c8[i] / 255, 2.2) * 65535;
  g.setAttribute("position", new THREE.BufferAttribute(P, 3, true)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3, true)); g.setAttribute("color", new THREE.BufferAttribute(C, 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o, f * 3), 1)); const m = new THREE.Mesh(g, mat); m.position.set(...lo); m.scale.setScalar(sc); return m; }

// ---- 岩 ---- いくつもの面で割れた石の角を丸め、細かな凹凸をのせる
export function rock(R, r, seg = 26, k = 15) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .72)), p = g.attributes.position, F = [], c = []; for (let i = 0; i < 24; i++) { const y = 1 - 2 * (i + .5) / 24 + (R() - .5) * .1, a = i * 2.4 + R() * .6, q = sqrt(max(0, 1 - y * y)); F.push([cos(a) * q, y, sin(a) * q, .78 + .26 * R()]); } const s1 = R() * 9, sy = .58 + .22 * R(), sx = 1 + .5 * R();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let e = 0; for (const f of F) { const d = x * f[0] + y * f[1] + z * f[2]; if (d > .05) e += exp(-k * f[3] / d); } let q = min(1.2, (-Math.log(e + 1e-7) + (k < 12 ? 1.1 : 0)) / k); q *= 1 + .035 * sin(x * 7 + s1) * sin(z * 6 - s1) + .022 * sin(y * 15 + x * 9 + s1) + .014 * sin(z * 27 + y * 21) * sin(x * 23 - s1) + .008 * sin(x * 51 + y * 37 + z * 43); p.setXYZ(i, x * q * r * sx, y * q * r * sy, z * q * r); const v = .80 + .22 * sin(x * 5 + s1 * 3) * sin(y * 4 + z * 3) + .14 * sin(x * 17 + s1) * sin(y * 13 + z * 19) + .10 * sin(x * 41 + z * 37) * sin(y * 33); c.push(v, v, v); }
  { const uv = g.attributes.uv, a = R(), b = R(); for (let i = 0; i < uv.count; i++) { const x = uv.getX(i), y = uv.getY(i); uv.setXY(i, x * 2 + a + .10 * sin(y * 9 + s1), y * 1.1 + b + .06 * sin(x * TAU * 2 + s1)); } }
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; }
export const rockMat = map => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, color: new THREE.Color(.98, 1.16, 1.40), shadowSide: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uRk = { value: map };
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWR,vWN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWR=position; vWN=normal;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWR,vWN; uniform sampler2D uRk; float lin_=0.,rh_=0.; float bh_(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); } float bn_(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(bh_(i),bh_(i+vec3(1,0,0)),f.x),mix(bh_(i+vec3(0,1,0)),bh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh_(i+vec3(0,0,1)),bh_(i+vec3(1,0,1)),f.x),mix(bh_(i+vec3(0,1,1)),bh_(i+1.),f.x),f.y),f.z); }")
    .replace("#include <map_fragment>", `{ vec3 q_=vWR+vec3(7.3,0.,3.1), n_=abs(normalize(vWN)); n_=n_*n_*n_; n_/=n_.x+n_.y+n_.z; float w_=length(fwidth(vWR)), f1_=1.-smoothstep(.0016,.006,w_), f2_=1.-smoothstep(.006,.02,w_);
      vec3 c_=texture2D(uRk,q_.zy*1.7).rgb*n_.x+texture2D(uRk,q_.xz*1.7).rgb*n_.y+texture2D(uRk,q_.xy*1.7).rgb*n_.z; float a_=bn_(q_*4.5)*.6+bn_(q_*12.)*.4, g1_=bn_(q_*190.), g2_=bn_(q_*430.+5.), b_=bn_(q_*34.)*.6+bn_(q_*77.)*.4;
      c_*=(.58+.80*a_)*mix(1.,.70+.60*b_,f2_)*mix(1.,.66+.44*g1_+.28*g2_,f1_); c_*=1.-.42*f1_*smoothstep(.70,.80,bn_(q_*260.+11.)); c_=mix(c_,vec3(dot(c_,vec3(.36))),.45*smoothstep(.35,.7,a_)); diffuseColor.rgb*=c_; rh_=(b_*.0050+a_*.012)*f2_+g1_*.0009*f1_; lin_=smoothstep(.60,.72,b_)*f2_*.7; }`)
    .replace("#include <normal_fragment_maps>", "{ vec3 p_=-vViewPosition,dx_=dFdx(p_),dy_=dFdy(p_),r1_=cross(dy_,normal),r2_=cross(normal,dx_); float d_=dot(dx_,r1_); normal=normalize(abs(d_)*normal-sign(d_)*(dFdx(rh_)*r1_+dFdy(rh_)*r2_)); }"); }; m.customProgramCacheKey = () => "iwa"; return m; };
// ---- 下草 ---- 地面から出る若い枝を、低く何本か
export function shoots(R, n, cells = [3]) { const p = [], N = [], u = [], O = [], ix = []; for (let k = 0; k < n; k++) { const a = k * 2.4 + R(), le = .35 + .6 * R(), s = .62 + .5 * R(), dx = cos(a) * le, dz = sin(a) * le, l = 1 / Math.hypot(dx, 1, dz), d = [dx * l, l, dz * l], c = cells[floor(R() * cells.length)], cu = c % 2 * .5, cv = c < 2 ? .5 : 0, w = [-sin(a + R() - .5), 0, cos(a + R() - .5)], nn = [d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]], b = p.length / 3, x0 = cos(a) * .06, z0 = sin(a) * .06, sg = nn[1] < 0 ? -1 : 1;
    for (let r = 0; r < 3; r++) for (let h = 0; h < 2; h++) { const v = r / 2, e = (h - .5) * s, lf = (r === 1 ? .10 : r === 2 ? -.10 : 0) * s * sg; p.push(x0 + d[0] * v * s + w[0] * e + nn[0] * lf, d[1] * v * s + w[1] * e + nn[1] * lf - .02, z0 + d[2] * v * s + w[2] * e + nn[2] * lf); N.push(nn[0] * sg, nn[1] * sg, nn[2] * sg); u.push(cu + h * .5, cv + v * .5); O.push(cos(a) * .4, .9, sin(a) * .4, .35 + .75 * v * (.8 + .4 * R())); }
    ix.push(b, b + 1, b + 3, b, b + 3, b + 2, b + 2, b + 3, b + 5, b + 2, b + 5, b + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setAttribute("aOut", new THREE.Float32BufferAttribute(O, 4)); g.setIndex(ix); return g; }
