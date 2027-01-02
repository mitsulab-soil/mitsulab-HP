/* © mitsulab. 世界音楽地図：実写の夕暮れの草地と、計算する地球（2026-12-23）
   景色＝草地の全天球写真（Poly Haven「evening_meadow」CC0）を地面と空に投影し、歩くと奥行きどおりにずれる。
   地球＝../js/keisan-earth.js（六角形の波・量子ウォーク・内側へまとめる殻）。ここでは二つの旋律を波として与える。 */
import * as T from '../vendor/three/build/three.module.js';
import { computeEarth } from '../js/keisan-earth.js?v=4';
import { ma, koma, hakobu } from './ma.js';
const H = 2.55, R = 1.98, SUN = new T.Vector3(.36, .17, -.92).normalize();
const common = `
precision highp float;
uniform sampler2D pano, fine; uniform vec3 gc; uniform float gr, dusk, lamp, sharp; uniform vec3 sun;
const float PI = 3.14159265;
vec3 grade(vec3 c, vec3 d){
 float l = dot(c, vec3(.25, .65, .1)), s = max(0., dot(d, sun)), sky = smoothstep(.13, .40, l) * smoothstep(-.02, .04, d.y), y = max(0., d.y);
 vec3 land = pow(mix(vec3(l), c, .62), vec3(1.12)) * vec3(.200, .275, .370) * (1. + .8 * exp(-abs(d.y + .02) * 9.));
 vec3 air = mix(vec3(.165, .212, .310), vec3(.020, .045, .125), smoothstep(.02, .62, y)) + vec3(.92, .46, .21) * exp(-y * 11.) * (.11 + .52 * pow(s, 3.)) + vec3(.42, .24, .20) * exp(-y * 3.8) * .10;
 air *= (.26 + .52 * l) * vec3(.62, .68, .84); vec3 e = mix(land, air, sky);
 return e * dusk;
}
vec3 look(vec3 d){ vec2 q = vec2(atan(d.x, -d.z) / 6.2831853 + .515, 1. - acos(clamp(d.y, -1., 1.)) / PI); vec3 c = sharp < 1. ? textureLod(pano, q, 0.).rgb : vec3(0.); if (sharp > 0.) c = mix(c, textureLod(fine, q, 0.).rgb, sharp); return grade(c, d); }
// 目の場所 o から d の向きに見える景色。下は高さ -H の地面、上は半径 44 の空に写真を貼った形で求める
vec3 env(vec3 o, vec3 d){
 float b = dot(o, d), t = -b + sqrt(max(0., b * b + 1936. - dot(o, o))), g = 0.;
 if (d.y < 0.) { float k = (-${H.toFixed(2)} - o.y) / d.y; if (k > 0. && k < t) { t = k; g = 1.; } }
 vec3 p = o + d * t, c = look(normalize(p));
 if (g > 0.) { vec2 q = (p.xz - gc.xz - vec2(-.25, .35)) / gr; float r = length(q);
  c *= 1. - .18 * exp(-r * r * 1.5); c += vec3(.2, .62, .60) * (.020 + .035 * lamp) * dusk * exp(-r * r * .7); }
 return c;
}
vec3 film(vec3 c){ c = max(vec3(0.), c); return clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.); }`;
const vert = 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', SRGB = '\n#include <colorspace_fragment>\n';

export async function earth(scene, colors, r) {
  // 景色は小さな画（44 KB）を先に出し、大きな画が届いたら、ゆっくり入れかえる
  const mk = () => { const t = new T.Texture(); t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; }, pano = mk(), fine = mk(), put = async (t, f) => { const i = new Image(); i.src = f; await i.decode(); t.image = i; t.needsUpdate = true; };
  // 大きな画は、荷ほどきを裏で済ませ、帯に分けて装置へ渡す。向きの決めごとを受けとらない古い端末では、これまでどおりに読む
  const okina = async () => {
    let n = 0; const o = {}; for (const [a, b] of [['imageOrientation', 'flipY'], ['premultiplyAlpha', 'none'], ['colorSpaceConversion', 'none']]) Object.defineProperty(o, a, { enumerable: true, get() { n++; return b; } });
    const a = await fetch('./meadow.webp'); if (!a.ok) throw Error(a.status); const b = await createImageBitmap(await a.blob(), o).catch(() => null);
    if (!b || n < 3) return put(fine, './meadow.webp'); const t = mk(); t.flipY = false; t.image = b; t.needsUpdate = true; await hakobu(r, t, koma, 8e5); U.fine.value = t;
  };
  let ready = false; const first = put(pano, './meadow_s.webp').catch(() => {}).then(() => ready = true); first.then(() => new Promise(r => setTimeout(r, 350))).then(okina).catch(() => {});
  const E = await computeEarth(T, { matsu: ma, f: 32, R, sdf: './land_sdf.png?v=1', colors }), G = E.G, U = { pano: { value: pano }, fine: { value: fine }, sharp: { value: 0 }, gc: G.gc, gr: G.gr, dusk: G.dusk, lamp: G.lamp, sun: { value: SUN } }; scene.add(E.root);
  const dome = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: vert, fragmentShader: common + `
varying vec3 w; void main(){ gl_FragColor = vec4(film(env(cameraPosition, normalize(w - cameraPosition)) * 1.45), 1.);${SRGB}}` })); dome.renderOrder = -4; dome.frustumCulled = false; scene.add(dome);
  // 二つの土地を結ぶ、流れる光
  const arc = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { t: G.t, a: { value: G.tint.value[0] }, b: { value: G.tint.value[1] }, lamp: G.lamp, dusk: G.dusk }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform float t, lamp, dusk; uniform vec3 a, b; void main(){ float f = fract(q.x * 3. - t * .22), k = .30 + (.75 + lamp) * pow(f, 9.); gl_FragColor = vec4(mix(a, b, q.x), dusk * k * smoothstep(0., .04, q.x) * smoothstep(1., .96, q.x)); }' })); arc.renderOrder = 2; E.root.add(arc);
  let shown = 0, ends = [];
  return {
    ...E, loaded: () => ready && E.loaded(),
    pair(a, b, pts) { ends = [a.clone(), b.clone()]; E.sites(a, b); arc.geometry.dispose(); arc.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, .0085, 6); },
    again() { E.prepare(ends); },
    update(world, t, dt, playing, eye) { E.root.position.copy(world.position); E.root.quaternion.copy(world.quaternion); E.root.scale.copy(world.scale); if (this.loaded()) shown = Math.min(1, shown + dt * 3.4); G.dusk.value = shown; if (U.fine.value.image) U.sharp.value = Math.min(1, U.sharp.value + dt * 1.6); G.lamp.value += ((playing ? 1 : 0) - G.lamp.value) * Math.min(1, dt * 5); E.update(t, dt, eye); }
  };
}
