/* 森の光（2026-11-30 r11）── x/02 の森にならい、樹冠のすき間から落ちる光を「形」で出す（光の点は使わない）。
   1. 光の筋：日の向きに傾けた十字の板（横はぼかし、根元と先は消える）。一つの形にまとめて 1 回で描く。
   2. 木もれ日：森の地面にそわせた薄い膜に、ゆっくり動く斑の明るみを足す（樹冠の葉のすき間の模式）。
   3. 森の奥行き：森の中だけ、低い所に青みの霞の板を数枚重ね、奥ほど霞む。
   歩いていて森の近くにいるときだけ見せる（地図では消す）。最初のこまのあとで組む。 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function buildForestLight(Q) {
  const { S, HN, MOB } = Q, C = { x: -48, z: -3 }, RX = 14, RZ = 12;   /* 12-02 森を小さくした分、光の筋も森の中だけ */
  let sun = null; S.traverse(o => { if (o.isDirectionalLight && !sun) sun = o; });
  const dir = (sun ? sun.position.clone() : new THREE.Vector3(-60, 90, 50)).normalize();
  const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const inF = (x, z) => ((x - C.x) / RX) ** 2 + ((z - C.z) / RZ) ** 2;
  const grp = new THREE.Group(); grp.name = "forestLight"; grp.visible = false; S.add(grp);

  /* 1. 光の筋 */
  {
    const cv = document.createElement("canvas"); cv.width = 32; cv.height = 128; const g = cv.getContext("2d");
    const gx = g.createLinearGradient(0, 0, 32, 0); gx.addColorStop(0, "rgba(255,255,255,0)"); gx.addColorStop(.5, "rgba(255,255,255,1)"); gx.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gx; g.fillRect(0, 0, 32, 128); g.globalCompositeOperation = "destination-in";
    const gy = g.createLinearGradient(0, 0, 0, 128); gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(.3, "rgba(0,0,0,1)"); gy.addColorStop(.88, "rgba(0,0,0,.75)"); gy.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gy; g.fillRect(0, 0, 32, 128);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: t, color: 0xfff0cc, transparent: true, opacity: MOB ? .06 : .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true });
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), gs = [];
    let n = 0;
    for (let i = 0; i < 200 && n < (MOB ? 10 : 16); i++) {
      const a = rnd(i, 3) * Math.PI * 2, r = Math.sqrt(rnd(i, 4)) * .85, x = C.x + Math.cos(a) * r * RX, z = C.z + Math.sin(a) * r * RZ;
      const w = .9 + rnd(i, 5) * 1.8, L = 24; n++;
      for (const ry of [0, Math.PI / 3, Math.PI * 2 / 3]) { const pg = new THREE.PlaneGeometry(w, L); pg.translate(0, L / 2, 0); pg.rotateY(ry + rnd(i, 6)); pg.applyQuaternion(q); pg.translate(x, HN(x, z) - .2, z); gs.push(pg); }
    }
    const sh = new THREE.Mesh(mergeGeometries(gs), m); sh.userData.op = m.opacity; grp.userData.sh = sh; sh.renderOrder = 3; sh.raycast = () => {}; sh.frustumCulled = false; grp.add(sh);
  }

  /* 2. 木もれ日：地面にそわせた膜 */
  const U = { t: { value: 0 }, sd: { value: new THREE.Vector2(dir.x, dir.z) } };
  {
    const N = MOB ? 56 : 90, gg = new THREE.PlaneGeometry(RX * 2.1, RZ * 2.1, N, N); gg.rotateX(-Math.PI / 2);
    const p = gg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + C.x, z = p.getZ(i) + C.z; p.setXYZ(i, x, HN(x, z) + .05, z); }
    const m = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: "varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `uniform float t;uniform vec2 sd;varying vec3 wp;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=wp.xz;
 float e=((q.x+48.)/17.)*((q.x+48.)/17.)+((q.y+3.)/15.)*((q.y+3.)/15.);float edge=smoothstep(1.,.55,e);
 vec2 sw=vec2(sin(t*.23),cos(t*.19))*.18;
 float a=vn(q*1.35+sw+vec2(t*.03,0.)),b=vn(q*3.1-sw*1.7+vec2(0.,t*.05)),c=vn(q*.22+3.);
 float spot=smoothstep(.5,.72,a*.6+b*.4)*(.45+.55*smoothstep(.3,.7,c));
 float cam=length(cameraPosition.xz-q);float nf=smoothstep(60.,8.,cam);
 vec3 col=vec3(1.,.9,.66)*spot*edge*nf*${MOB ? ".13" : ".15"};
 gl_FragColor=vec4(col,1.);}`
    });
    const dm = new THREE.Mesh(gg, m); dm.renderOrder = 1; dm.raycast = () => {}; grp.add(dm);
  }

  /* 3. 森の奥行き：低い霞の板（森の中だけ。ふちは消える） */
  {
    const U2 = { t: U.t };
    const m = new THREE.ShaderMaterial({
      uniforms: U2, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vu;varying vec3 wp;void main(){vu=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `uniform float t;varying vec2 vu;varying vec3 wp;
void main(){float d=length(cameraPosition-wp);float k=smoothstep(9.,30.,d);
 float a=smoothstep(0.,.25,vu.x)*smoothstep(1.,.75,vu.x)*smoothstep(1.,.15,vu.y)*smoothstep(0.,.08,vu.y);
 a*=.55+.45*sin(vu.x*6.+t*.08+wp.z*.1);
 gl_FragColor=vec4(vec3(.56,.64,.62),a*k*.24);}`
    });
    const gs = [];
    for (let i = 0; i < (MOB ? 10 : 18); i++) {
      const a = rnd(i, 21) * Math.PI * 2, r = Math.sqrt(rnd(i, 22)) * .7, x = C.x + Math.cos(a) * r * RX, z = C.z + Math.sin(a) * r * RZ, w = 12 + rnd(i, 23) * 10;
      const pg = new THREE.PlaneGeometry(w, 4.5); pg.translate(0, 2.25, 0); pg.rotateY(rnd(i, 24) * Math.PI); pg.translate(x, HN(x, z) - .3, z); gs.push(pg);
    }
    const hz = new THREE.Mesh(mergeGeometries(gs), m); hz.renderOrder = 2; hz.raycast = () => {}; hz.frustumCulled = false; hz.visible = false; /* 12-15 霞の板は出さない */ grp.add(hz);
  }

  /* 見せる／消す・動き */
  const t0 = performance.now(); let kF = 0, sun0, hem0, fog0, hemi = null; S.traverse(o => { if (o.isHemisphereLight && !hemi) hemi = o; });
  (function tick() {
    const W = window.__walk, on = !!(W && W.on) && inF(W.x ?? 999, W.z ?? 999) < 2.4;
    grp.visible = on; { const sh = grp.userData.sh, wet = (Q.WU && Q.WU.wet && Q.WU.wet.value) || 0; if (sh) { sh.material.opacity = sh.userData.op * .6 * Math.max(0, 1 - wet * 1.6); sh.visible = sh.material.opacity > .004; } }   /* 12-02 r49 光の筋は弱め、雨・くもりでは消す（雨の日に強い筋が直線に見えた） */ if (on && !Q.RM) U.t.value = (performance.now() - t0) / 1000;
    /* 樹冠の下は直射を弱め、空と照り返しを足す（x/02 の森のやわらかい光）。なめらかに移る */
    const tk = on ? Math.max(0, Math.min(1, (1.6 - inF(W.x, W.z)) / .8)) : 0; kF += (tk - kF) * .05;
    if (sun) { sun0 ??= sun.intensity; sun.intensity = sun0 * (1 - .55 * kF); }
    if (hemi) { hem0 ??= hemi.intensity; hemi.intensity = hem0 * (1 + .45 * kF); }
    if (S.fog && W && W.on) { if (kF < .002 || !fog0) fog0 = [S.fog.near, S.fog.far]; else { S.fog.near = fog0[0] * (1 - .7 * kF); S.fog.far = fog0[1] * (1 - .6 * kF); } }
    else if (fog0 && kF > .002) fog0 = null;
    requestAnimationFrame(tick);
  })();
  window.__forestLight = grp;
  return grp;
}
