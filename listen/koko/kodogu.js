/* © mitsulab. 03 音楽考古学：小道具。笛の下の麻布と、土をはらう刷毛（cm） */
import { T, SP } from '../kara.js';
import { zai, kuda, men, matomeru, ran, v3 } from './hikari.js';
import { G0, KI, KANE, NUNO } from './zairyo.js';
const KE = G0 + `// 刷毛の毛：たての筋と、ふぞろいの先
void main(){vec3 N=omote();float a=vUv.y*150.,i=floor(a+.6*mid(vec2(vUv.x*.02,vUv.y*.5))),r=h21(vec2(i,3.)),l=vUv.x;if(l>.86+.14*r)discard;float f=fract(a+.6*mid(vec2(vUv.x*.02,vUv.y*.5)));vec3 A=mix(vec3(.50,.40,.27),vec3(.23,.15,.09),r*r)*(.62+.5*sin(3.14159*f));A=mix(A,vec3(.30,.21,.135),.55*ss(.55,1.,l));
 vec3 n=yuragi(N,katamuki(.02*f)*.6);o=nuru(vW,A,N,n,.55,.045,.55+.45*sin(3.14159*f),vec3(.10,.07,.04));}`;
// 麻布のほつれた糸
const ITO = G0 + `void main(){vec3 N=normalize(vN);float r=vUv.y,y=sin(vUv.x*70.+r*40.)*.5+.5;vec3 A=mix(vec3(.665,.610,.500),vec3(.520,.450,.340),r*r)*(.84+.22*y);o=nuru(vW,A,N,N,.95,.03,.80+.20*ss(0.,.25,vW.y),vec3(.10,.09,.065));}`;
const NW = 27, NH = 13, nx = (x, z) => x + .16 * Math.sin(z * .9 + 1) + .10 * Math.sin(z * 2.3), nz = (x, z) => z + .18 * Math.sin(x * .42 + 2) + .09 * Math.sin(x * 1.31);
const ny = (x, z) => { const q = Math.min(1, Math.max(0, (Math.abs(z - .2) - 1.2) / 3)), e = Math.max(0, Math.abs(z) - 5.2); return .13 + q * (.13 + .13 * Math.sin(x * .55 + z * .35) + .09 * Math.sin(x * 1.13 - z * .8 + 2) + .05 * Math.sin(x * 2.1 + z * 1.4)) + .02 * Math.sin(x * 1.7 + z) - .06 * e; };
function fusa(kan) {                                                     // 糸のたば：ふちから外へ、少しずつ曲がって台にねる
  const pos = [], nor = [], uv = [], ix = []; let n = 0; const R = ran(5), hen = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [ex, ez] of hen) { const L = ex ? NH : NW; for (let s = -L / 2 + .05; s < L / 2 - .05; s += kan * (.55 + .9 * R())) {
    const x0 = ex ? ex * (NW / 2 - .12) : s, z0 = ex ? s : ez * (NH / 2 - .12), a = (R() + R() - 1) * .62, c = Math.cos(a), d = Math.sin(a), ox = ex ? ex * c : d, oz = ex ? d : ez * c, nagasa = .16 + .30 * R() + (R() < .30 ? .55 * R() : 0), mage = (R() - .5) * 1.3 * nagasa, r = .013 + .012 * R(), t = R(), y0 = ny(x0, z0) + .012, q0 = pos.length / 3, N = 5;
    for (let i = 0; i <= N; i++) { const u = i / N, l = .10 * -(1 - u) + u * nagasa, m = mage * u * u, px = nx(x0, z0) + ox * l - oz * m, pz = nz(x0, z0) + oz * l + ox * m, py = Math.max(.022 + .05 * t * u, y0 * (1 - u * u) + .02), w = r * (1 - .45 * u), sx = -oz, sz = ox; for (const [k, h, vx, vy] of [[-1, 0, -.8, .6], [0, 1, 0, 1], [1, 0, .8, .6]]) { pos.push(px + sx * k * w, py + h * w * 1.1, pz + sz * k * w); nor.push(sx * vx, vy, sz * vx); uv.push(l, t); } }
    for (let i = 0; i < N; i++) for (const j of [0, 1]) { const a0 = q0 + i * 3 + j, b0 = a0 + 3; ix.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); } n++; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
export const SHIKI = () => [zai(null, KE, {}), zai(null, ITO, {})];
export class Kodogu {
  tsukuru(k, T1, nu, fue, hake) {
    const D = { side: T.DoubleSide }, ki = (c, h) => zai(null, KI, { ...T1, uIro: { value: v3(...c) }, uHaba: { value: h } }, D);
    // 麻布：笛の下は平ら、まわりはゆるく波うつ
    const g = men((u, v) => { const x = (u - .5) * NW, z = (v - .5) * NH; return [nx(x, z), ny(x, z), nz(x, z)]; }, 90, 44); { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 27, uv.getY(i) * 13); }
    const a = fue.jiku[0], b = fue.jiku[1], m = this.nuno = new T.Mesh(g, zai(null, NUNO, { ...T1, uNu: nu, uIro: { value: v3(.56, .505, .41) }, uFu: { value: new T.Vector4(a.x, a.z, b.x, b.z) }, uHe: { value: 1 } }, D)); m.position.set(fue.p.x, .02, fue.p.z); m.rotation.y = fue.y + .07; m.frustumCulled = false; k.scene.add(m);
    const f = new T.Mesh(fusa(SP ? .15 : .105), zai(null, ITO, T1, D)); f.position.copy(m.position); f.rotation.y = m.rotation.y; f.frustumCulled = false; k.scene.add(f);
    // 刷毛：柄・口金・毛
    const h = this.hake = new T.Group(), add = (ge, ma) => { const q = new T.Mesh(ge, ma); q.layers.enable(1); q.frustumCulled = false; h.add(q); };
    add(kuda([v3(-15.5, .62, .25), v3(-10, .60, .05), v3(-5, .64, -.05), v3(-1.6, .70, 0), v3(-.1, .72, 0)], u => { const w = u < .12 ? .32 + .42 * Math.sqrt(u / .12) : .74 + .10 * Math.sin((u - .12) * 5) + 1.02 * Math.pow(Math.max(0, (u - .62) / .38), 1.8); return [w, .40 + .06 * Math.sin(u * 6)]; }, 70, 18, { yure: .03 }), ki([.62, .40, .20], .2));
    add(kuda([v3(-.7, .72, 0), v3(.4, .72, 0), v3(1.5, .72, 0)], u => [1.92 + .03 * Math.sin(u * 30), .52 + .02 * Math.sin(u * 24)], 24, 28, { yure: .015 }), zai(null, KANE, T1, D));
    const ke = [0, 1, 2].map(q => men((u, v) => { const w = v * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), r = 1 - q * .22, x = 1.4 + u * (5.0 - q * .5), W = (1.80 + .36 * u * u + .05 * Math.sin(w * 9)) * r, H = (.46 + .10 * u - .30 * u * u) * r; return [x, .72 - .42 * u * u + s * H + .02 * Math.sin(w * 13 + q), c * W + .06 * Math.sin(u * 5 + w * 7)]; }, 16, 60, true)); add(matomeru(ke), zai(null, KE, T1, D));
    h.position.copy(hake.p); h.rotation.y = hake.y; k.scene.add(h);
  }
}
