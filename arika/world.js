/* 音のありか ── 秋の夜の森（3D）。座標は sound.js と同じ（m）。形・大きさは実寸 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rng, growTree, plantTrees, leafMaterial, barkMaterial, natureMaterial, poisson, taperTube, WIND } from "./kit/vegetation.js";
const V3 = THREE.Vector3, TAU = Math.PI * 2;
export const WATER_Y = -.34;
export const streamX = z => -4.7 + 1.35 * Math.sin(z * .17 + .4) + .45 * Math.sin(z * .43);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ground(x, z) {
  const d = Math.abs(x - streamX(z)) + .18 * Math.sin(z * 1.9 + x) + .1 * Math.sin(z * 4.3), far = sm(6, 30, Math.hypot(x, z));
  const roll = .07 * Math.sin(x * .7 + z * .3) + .05 * Math.sin(z * .9 - x * .4) + far * (1.1 * Math.sin(x * .09 + 1) * Math.sin(z * .08) + .7);
  return THREE.MathUtils.lerp(-1.5, roll, sm(.55, 2.5, d));
}
const MOON = new V3(26, 25, -40).normalize();

export function buildWorld(canvas, mobile) {
  const R = rng(20261221), renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.AgXToneMapping;   // 夜の暗部に色が転ばないよう、ここだけ AgX（Neutral は暗い色を濃くする）
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, .05, 260), fogC = new THREE.Color(0x10181f);
  scene.fog = new THREE.FogExp2(fogC, .021);
  const hemi = new THREE.HemisphereLight(0x93a3b5, 0x1d1813, 1), moon = new THREE.DirectionalLight(0xccd8e8, 2); moon.position.copy(MOON).multiplyScalar(40);
  { moon.castShadow = true; const n = mobile ? 1024 : 2048; moon.shadow.mapSize.set(n, n); const s = moon.shadow.camera; s.left = s.bottom = -20; s.right = s.top = 20; s.near = 5; s.far = 90; moon.shadow.bias = -.0012; moon.shadow.normalBias = .04; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; }   // 影は一度だけ焼く
  const ear = new THREE.PointLight(0xffe3b8, 0, 9, 1.6); scene.add(hemi, moon, moon.target, ear);

  // 空：月と、月のまわりの明るみ・星
  const skyU = { skyTime:{value:0}, uM: { value: MOON }, uH: { value: fogC }, uK: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform float skyTime; uniform vec3 uM,uH; uniform float uK; varying vec3 v;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+1.,1.)),f.x),f.y); }
      void main(){ vec3 d=normalize(v); float y=max(d.y,0.); vec3 c=mix(uH*(1.15+uK*.5),vec3(.008,.013,.022),pow(y,.5));
        float a=dot(d,uM); c+=vec3(.17,.19,.22)*pow(max(a,0.),26.)*.55; float disc=smoothstep(.99973,.99979,a);
        vec2 q=d.xz/max(.08,d.y+.35)*3.+vec2(skyTime*.012,skyTime*.003); float cl=smoothstep(.45,.85,n(q*1.1)*.6+n(q*2.6)*.28+n(q*6.)*.12); c+=vec3(.05,.056,.066)*cl*(.35+1.4*pow(max(a,0.),6.));
        vec3 g=floor(d*170.); float s=step(.9986,h(g))*smoothstep(.12,.4,d.y)*(1.-cl); c+=s*vec3(.32,.35,.4)*h(g+3.);
        vec2 m=(d-uM*a).xy*140.; c=mix(c,vec3(.93,.92,.86)*(.86+.14*n(m*1.6+4.)),disc); c*=1.-cl*.28;
        c+=(h(vec3(gl_FragCoord.xy,1.))-.5)/255.; gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace("; #include <tone", ";\n#include <tone") })); sky.renderOrder = -1; scene.add(sky);

  const tl = new THREE.TextureLoader(new THREE.LoadingManager(() => { renderer.shadowMap.needsUpdate = true; })), tex = (n, srgb = true, rep) => { const t = tl.load("tex/" + n + ".webp"); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };

  // 地面：落ち葉の写真。水ぎわは湿って暗い
  { const N = mobile ? 140 : 180, S = 120, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv, cs = [];
    const warp = v => Math.sign(v) * Math.pow(Math.abs(v) / (S / 2), 1.75) * (S / 2);          // 近くほど細かい網目
    for (let i = 0; i < p.count; i++) { const x = warp(p.getX(i)), z = warp(p.getZ(i)), y = ground(x, z); p.setXYZ(i, x, y, z); uv.setXY(i, x / 2.3, z / 2.3);
      const wet = 1 - sm(-.35, .02, y), l = .74 + .16 * Math.sin(x * 1.3 + z * .7) * Math.sin(z * 1.1) - wet * .42; cs.push(l, l * .95, l * (.86 + wet * .16)); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cs, 3)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ map: tex("leaves", true, 1), normalMap: tex("leaves_n", false, 1), vertexColors: true, roughness: .92 }); m.normalScale.set(1.5, 1.5);
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh); }

  // 小川：空と月を映す。下から見ると、水面の向こうは真上の円の中だけに見える（約 97 度）
  const wU = { uT: { value: 0 }, uM: { value: MOON }, uF: { value: fogC }, uKoi: { value: new THREE.Vector4(0, 0, -99, 0) }, uK: { value: 0 } };
  { const pos = [], idx = [], seg = 170; for (let i = 0; i <= seg; i++) { const z = -42 + 84 * i / seg, c = streamX(z); for (let j = 0; j <= 6; j++) pos.push(c - 2.5 + 5 * j / 6, WATER_Y, z); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j; idx.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: wU, vertexShader: "varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",
      fragmentShader: `uniform float uT,uK; uniform vec3 uM,uF; uniform vec4 uKoi; varying vec3 w;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
        float H(vec2 p){ vec2 q=p; q.y-=uT*.55; float v=n(q*vec2(3.4,2.1))*.5+n(q*vec2(7.6,5.)+uT*.3)*.26+n(q*vec2(17.,12.)-uT*.5)*.11; float a=uT-uKoi.z,r=distance(p,uKoi.xy); v+=.5*uKoi.w*sin(r*17.-a*13.)*exp(-pow(abs((r-a*.62)*2.6),2.))*exp(-a*.55)*step(0.,a); return v; }
        void main(){ vec2 e=vec2(.025,0.); float c=H(w.xz); vec3 N=normalize(vec3(c-H(w.xz+e),.11,c-H(w.xz+e.yx))); vec3 V=normalize(cameraPosition-w); float D=distance(cameraPosition,w); vec3 col; float al;
          if(cameraPosition.y>w.y){ float f=.03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 r=reflect(-V,N); vec3 s=mix(uF*1.35,vec3(.014,.021,.032),pow(max(r.y,0.),.5)); s+=vec3(.17,.19,.22)*pow(max(dot(r,uM),0.),18.)*.8; s+=vec3(1.,.97,.88)*pow(max(dot(r,uM),0.),420.)*3.2; float canopy=smoothstep(.28,.76,n(r.xz*9.+r.y*2.)*.67+n(r.zx*22.)*.33);
          s*=1.-.72*canopy*(1.-smoothstep(.08,.68,r.y));
          s+=vec3(.45,.65,.76)*pow(max(dot(r,uM),0.),95.)*.12;
          col=mix(vec3(.007,.014,.015),s*1.25,clamp(f*1.7+.1,0.,1.)); al=.9; col=mix(uF,col,exp(-pow(D*.021,2.))); }
          else { float k=max(dot(-V,normalize(N*vec3(.45,1.,.45))),0.); float win=smoothstep(.645,.69,k); vec3 s=vec3(.03,.05,.062)*(.6+.6*c)+vec3(.8,.9,.85)*pow(max(dot(normalize(-V*vec3(1.,1.33,1.)),uM),0.),60.)*.6; col=mix(vec3(.003,.011,.012)*(.5+c*1.6),s,win); float rays=pow(max(0.,1.-abs(sin(w.x*11.+c*6.+w.z*2.))),3.);
          col+=vec3(.009,.032,.029)*rays*win; al=1.; col=mix(vec3(.0025,.0095,.011),col,exp(-D*.16)); }
          gl_FragColor=vec4(col*(1.+uK*.5),al);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const me = new THREE.Mesh(g, m); me.renderOrder = 2; scene.add(me); }

  // 岩：川ぎわに。形は一つずつ崩す
  { const gs = []; for (let i = 0; i < 46; i++) { const z = -24 + 44 * R(), s = R() < .5 ? -1 : 1, x = streamX(z) + s * (1.15 + R() * 1.1), r = .08 + Math.pow(R(), 2.4) * .46, g = new THREE.SphereGeometry(r, 20, 14), p = g.attributes.position, a = R() * 9;
      for (let k = 0; k < p.count; k++) { const v = new V3().fromBufferAttribute(p, k), u = v.clone().normalize(), f = 1 + .2 * Math.sin(u.x * 3 + a) * Math.cos(u.z * 2.6 - a) + .09 * Math.sin(u.y * 7 + a * 2) + .05 * Math.sin(u.x * 13 + u.z * 9); v.multiplyScalar(f); p.setXYZ(k, v.x * 1.25, v.y * .68, v.z); }
      g.rotateY(R() * 6); g.translate(x, ground(x, z) + r * .16, z); g.computeVertexNormals(); gs.push(g); }
    const m = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ map: tex("rock_surface", true, 1), normalMap: tex("rock_surface_n", false, 1), roughness: .82, color: 0xb9c0bd })); m.castShadow = m.receiveShadow = true; scene.add(m); }

  // 木：最小の間隔だけ守って不ぞろいに。頭の上に一本、大きなコナラ（どんぐりの木）
  { const ok = (x, z) => Math.hypot(x, z) > 4.6 && Math.abs(x - streamX(z)) > 3.3 && !(x > 3 && x < 27 && Math.abs(z + .24 * x) < 2.7) && Math.hypot(x - 1, z - 3.7) > 2.2;
    const pts = poisson(R, { x0: -40, x1: 40, z0: -40, z1: 40, d: 4.3, ok, tries: 2600 }).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, mobile ? 54 : 84), kinds = ["konara", "konara", "keyaki", "momiji"];
    const list = pts.map(([x, z]) => { const near = Math.hypot(x, z) < 12; return growTree(kinds[Math.floor(R() * 4)], x, z, R, { det: near, q: mobile ? .6 : .95, scale: .9 + R() * .35 }); });
    list.push(growTree("konara", 2.5, 1.9, R, { det: true, q: 1.25, scale: 1.12 }));
    for (const t of list) { const y = ground(t.trunk[0], t.trunk[1]) - .22; for (const g of t.wood) g.translate(0, y, 0); for (const c of t.cards) { c[0].y += y; c[2].y += y; } }
    const L1 = tex("leaf_spray"), L2 = tex("leaf_spray2"), lm = (t, c) => { const m = leafMaterial(t, { wind: .11, roughness: 1 }); m.color.set(c).multiplyScalar(.8); const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) { f.call(this, s, r); s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular *= .04;"); }; m.customProgramCacheKey = function () { return k.call(this) + "n"; }; return m; };
    plantTrees(scene, list, { barkMat: { default: barkMaterial(tex("bark_zelkova", true, 1), { normalMap: tex("bark_zelkova_n", false, 1), color: 0xb3aca2 }) }, leafMats: { default: lm(L1, 0xd9c07a), keyaki: lm(L2, 0xe0a763), momiji: lm(L2, 0xe07a50) }, R, shadows: true }); }

  // 草：群れで
  { const parts = []; for (let b = 0; b < 4; b++) { const g = new THREE.PlaneGeometry(.014, 1, 1, 5), p = g.attributes.position, cs = [], bend = .16 + b * .11; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5; p.setXYZ(i, p.getX(i) * (1 - y * .9) + .02 * b, y * (1 - bend * .3 * y), bend * y * y); cs.push(.2 + y * .5, .19 + y * .42, .09 + y * .16); } g.rotateY(b * 1.7 + .3); g.setAttribute("color", new THREE.Float32BufferAttribute(cs, 3)); g.deleteAttribute("uv"); parts.push(g); }
    const geo = mergeGeometries(parts), list = [], put = (cx, cz, n, sp) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(-2 * Math.log(R() + 1e-6)) * sp, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = ground(x, z); if (y > -.22 && Math.hypot(x, z) > .9) list.push([x, y, z]); } };
    put(1.75, -2.5, 90, .34); for (let i = 0; i < (mobile ? 26 : 46); i++) { const z = -18 + 34 * R(); put(streamX(z) + (R() < .4 ? -1 : 1) * (2 + R() * .9), z, 34, .4); } for (let i = 0; i < (mobile ? 14 : 26); i++) put((R() - .5) * 26, (R() - .5) * 26, 26, .55);
    const im = new THREE.InstancedMesh(geo, natureMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8, wind: .13, windH: 1 }), list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0);
    list.forEach(([x, y, z], i) => { const k = .22 + R() * .42; q.setFromAxisAngle(up, R() * TAU); m.compose(new V3(x, y - .02, z), q, new V3(1, k, .7 * k + .25)); im.setMatrixAt(i, m); }); im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); }

  // 落ち葉（ひらいた一枚ずつ）
  { const g = new THREE.PlaneGeometry(.05, .1, 2, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .016 * Math.sin(p.getY(i) * 34) + Math.abs(p.getX(i)) * .4); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
    const n = mobile ? 900 : 1900, im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: tex("leaf_one"), alphaTest: .4, side: THREE.DoubleSide, roughness: .85 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); 
    for (let i = 0; i < n; i++) { let x, z, y; do { x = (R() - .5) * 22 * (.3 + R()); z = (R() - .5) * 22 * (.3 + R()); y = ground(x, z); } while (y < -.3); q.setFromEuler(new THREE.Euler((R() - .5) * .8, R() * TAU, (R() - .5) * .8)); const s = .6 + R() * .8; m.compose(new V3(x, y + .012, z), q, new V3(s, s, s)); im.setMatrixAt(i, m); im.setColorAt(i, c.setRGB(.95 + R() * .55, .34 + R() * .36, .3 + R() * .3)); } im.receiveShadow = true; scene.add(im); }

  const mat = (c, r = .9) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), blob = (x, y, z, a, b, c, rx = 0) => { const g = new THREE.SphereGeometry(1, 20, 14); g.scale(a, b, c); g.rotateX(rx); g.translate(x, y, z); return g; }, tube = (pts, a, b, n = 10) => taperTube(pts.map(p => new V3(...p)), a, b, 9, n), join = gs => mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g)),
    paint = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; };
  // 雄ジカ（肩の高さ およそ 85 cm）
  const deer = new THREE.Group(); { const b = [blob(0, .74, 0, .17, .21, .46), blob(0, .8, .3, .15, .2, .22), blob(0, .76, -.33, .165, .2, .23), tube([[0, .84, .4], [0, 1.02, .56], [0, 1.2, .64]], .13, .075), blob(0, 1.25, .73, .066, .072, .125, .32), blob(0, 1.2, .85, .038, .04, .08, .3), tube([[0, .84, -.5], [0, .76, -.58]], .035, .015)];
    for (const s of [-1, 1]) { b.push(tube([[s * .09, .7, .34], [s * .095, .4, .31], [s * .09, .02, .34]], .058, .017), tube([[s * .1, .72, -.36], [s * .115, .47, -.31], [s * .105, .3, -.45], [s * .1, .02, -.4]], .085, .017), tube([[s * .05, 1.29, .68], [s * .13, 1.34, .64]], .03, .008, 4)); }
    const dm = mat(0xffffff); dm.vertexColors = true; const mx = THREE.MathUtils.lerp, body = new THREE.Mesh(paint(join(b), (x, y, z) => { const back = sm(.6, .98, y), rump = sm(-.5, -.56, z) * sm(.6, .68, y), mane = sm(.25, .5, z) * sm(.8, 1, y) * (1 - sm(1.12, 1.2, y)), n = .9 + .1 * Math.sin(x * 60) * Math.sin(y * 47 + z * 53), l = (mx(.13, .075, back) - mane * .025) * n; return [mx(l * 1.18, .55, rump), mx(l * .86, .52, rump), mx(l * .62, .46, rump)]; }), dm), an = []; for (const s of [-1, 1]) { an.push(tube([[s * .035, 1.3, .7], [s * .13, 1.45, .58], [s * .21, 1.62, .56], [s * .19, 1.78, .63]], .016, .005), tube([[s * .075, 1.37, .64], [s * .1, 1.44, .77]], .01, .003, 4), tube([[s * .19, 1.57, .56], [s * .25, 1.64, .67]], .009, .003, 4)); }
    const ant = new THREE.Mesh(join(an), mat(0x9b8a72)); body.castShadow = true; deer.add(body, ant); deer.position.set(18, ground(18, -4.3), -4.3); deer.rotation.y = -2.1; scene.add(deer); }
  // アカネズミ（頭と胴 およそ 10 cm）
  const mouse = new THREE.Group(); { const b = [blob(0, .026, -.01, .02, .022, .038), blob(0, .028, .032, .0135, .014, .021, .2)], e = []; for (const s of [-1, 1]) e.push(blob(s * .011, .043, .026, .008, .01, .003)); const mm = mat(0xffffff, 1); mm.vertexColors = true; const m1 = new THREE.Mesh(paint(join(b), (x, y, z) => { const up = sm(.012, .03, y), n = .72 + .28 * Math.sin(x * 900 + z * 300) * Math.sin(y * 800 - z * 1100), l = (v, w) => w + (v - w) * up; return [l(.15 * n, .42), l(.078 * n, .37), l(.034 * n, .3)]; }), mm), m2 = new THREE.Mesh(join([...e, tube([[0, .02, -.045], [.012, .012, -.09], [-.006, .01, -.14]], .0026, .001, 8)]), mat(0x6b4636)), ey = new THREE.Mesh(join([blob(.0105, .033, .04, .0032, .0032, .0032), blob(-.0105, .033, .04, .0032, .0032, .0032)]), mat(0x050505, .15)); mouse.add(m1, m2, ey); scene.add(mouse); }
  // スズムシ（体長 およそ 1.8 cm。はねを立てて鳴く）
  const suzu = new THREE.Group(), wings = []; { const b = [blob(0, .005, 0, .0032, .003, .0075), blob(0, .0052, .0088, .0023, .0021, .0022)]; for (const s of [-1, 1]) { b.push(tube([[s * .002, .005, .009], [s * .013, .014, .022], [s * .024, .01, .036]], .0003, .00012, 6)); for (const [z, l, h] of [[.004, .009, .006], [0, .01, .006], [-.004, .014, .011]]) b.push(tube([[s * .002, .005, z], [s * l * .6, h, z * 1.6], [s * l, 0, z * 2.4]], .0006, .0002, 5)); }
    suzu.add(new THREE.Mesh(join(b), mat(0x1d1511, .5))); for (const s of [-1, 1]) { const g = new THREE.CircleGeometry(.0085, 22); g.scale(.72, 1, 1); g.translate(0, .0085, 0); const w = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xcfc6ae, transparent: true, opacity: .62, side: THREE.DoubleSide, roughness: .35 })); w.position.set(s * .002, .006, -.003); w.rotation.set(-.35, s * .42, -s * .4); suzu.add(w); wings.push(w); }
    const lf = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(.065, .13, 4, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .065; p.setZ(i, -.006 * y * y); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; })(), new THREE.MeshStandardMaterial({ map: tex("leaf_one"), alphaTest: .4, color: 0xffa070, roughness: .8, side: THREE.DoubleSide })); suzu.add(lf); suzu.position.set(1.32, ground(1.32, -1.98) + .16, -1.98); suzu.rotation.y = .7; scene.add(suzu); }
  const dotTex = () => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(.5, "#fff8"); g.addColorStop(1, "#fff0"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
  // コイ（体長 およそ 45 cm）と、水の中を流れる細かなちり
  const carp = new THREE.Group(), tail = new THREE.Group(); { const m = mat(0x4a4638, .55); m.side = THREE.DoubleSide; const fin = (pts, z = 0) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))); g.rotateY(-Math.PI / 2); g.translate(0, 0, z); return g; }; const J = gs => join(gs.map(g => (g.deleteAttribute("uv"), g)));
    carp.add(new THREE.Mesh(J([blob(0, 0, .01, .037, .053, .165), blob(0, -.006, .13, .03, .038, .08), tube([[0, 0, -.06], [0, .002, -.17]], .036, .014), fin([[.07, .044], [.03, .084], [-.09, .058], [-.09, .035]])]), m)); for (const s of [-1, 1]) { const f = new THREE.Mesh(J([fin([[0, 0], [-.07, .02], [-.085, -.02], [-.02, -.022]])]), m); f.position.set(s * .034, -.035, .08); f.rotation.z = s * 1.1; carp.add(f); }
    tail.add(new THREE.Mesh(J([fin([[.01, 0], [-.05, .062], [-.095, .075], [-.062, 0], [-.095, -.07], [-.05, -.055]])]), m)); tail.position.z = -.165; carp.add(tail); scene.add(carp); }
  const moteN = mobile ? 220 : 420, mg = new THREE.BufferGeometry(), mp = new Float32Array(moteN * 3); for (let i = 0; i < moteN; i++) { const z = -7 + 13 * R(); mp.set([streamX(z) + (R() - .5) * 2.6, WATER_Y - .06 - R() * .85, z], i * 3); } mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: dotTex(), color: 0x9fc4b4, size: .013, transparent: true, opacity: .5, depthWrite: false })); motes.visible = false; scene.add(motes);
  const swim = (t, p, since) => { const z = p[2] - 4.4 + 1 * Math.sin(t * .13), dz = Math.cos(t * .13), x = streamX(z) + .15 + .2 * Math.sin(t * .31), beat = Math.sin(t * 5.2); carp.position.set(x, WATER_Y - .4 + .05 * Math.sin(t * .4), z); carp.rotation.y = (dz > 0 ? 0 : Math.PI) + (Math.abs(dz) < .35 ? (.35 - Math.abs(dz)) * 3.4 * (dz > 0 ? 1 : -1) : 0) + .07 * beat; tail.rotation.y = -.34 * Math.sin(t * 5.2 - .8); motes.position.z = .1 * Math.sin(t * .2); };
  // どんぐり（コナラ・長さ およそ 2 cm）
  const acornG = join([blob(0, 0, 0, .0052, .0095, .0052), blob(0, .0065, 0, .0062, .0045, .0062)]), acorn = new THREE.Mesh(acornG, mat(0x9a6a35, .45)); acorn.visible = false; scene.add(acorn);
  { const im = new THREE.InstancedMesh(acornG, acorn.material, 60), m = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 60; i++) { const x = 1.6 + (R() - .5) * 4.4, z = 1.7 + (R() - .5) * 4.4; q.setFromEuler(new THREE.Euler(1.5 + R() * .3, R() * 6, 0)); m.compose(new V3(x, ground(x, z) + .012, z), q, new V3(1, 1, 1)); im.setMatrixAt(i, m); } scene.add(im); }
  // 蚊の通った道（細い線）
  const trailN = 90, trailP = new Float32Array(trailN * 3), trailG = new THREE.BufferGeometry(); trailG.setAttribute("position", new THREE.BufferAttribute(trailP, 3)); { const c = new Float32Array(trailN * 3); for (let i = 0; i < trailN; i++) { const k = i / trailN; c.set([.6 * k * k, .82 * k * k, .9 * k * k], i * 3); } trailG.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  const trail = new THREE.Line(trailG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); trail.frustumCulled = false; trail.visible = false; scene.add(trail);

  // 音の輪：鳴ったときだけ、音源からひろがる細い線
  const ringPts = []; for (let i = 0; i < 96; i++) ringPts.push(new V3(Math.cos(i / 96 * TAU), Math.sin(i / 96 * TAU), 0));
  const ringG = new THREE.BufferGeometry().setFromPoints(ringPts), rings = []; for (let i = 0; i < 26; i++) { const m = new THREE.LineLoop(ringG, new THREE.LineBasicMaterial({ color: 0xa8f2f6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false })); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; scene.add(m); rings.push({ m, t: 9 }); }
  let ri = 0; const ring = (p, color, size, strong = 1) => { const r = rings[ri = (ri + 1) % rings.length]; r.t = 0; r.size = size; r.k = strong; r.m.position.set(...p); r.m.material.color.set(color); r.m.visible = true; };

  let pr = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5), prMax = pr, ema = 16; const baseFov = () => innerWidth < innerHeight ? 70 : 56;
  const size = () => { renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; size(); addEventListener("resize", size);
  let bright = 0, under = false, zoom = 1;
  // 押したときに止まらないよう、隠れているものの準備も先に済ませる
  const hid = [motes, trail, acorn, ...rings.map(r => r.m)], was = hid.map(o => o.visible); hid.forEach(o => { o.visible = true; }); motes.frustumCulled = trail.frustumCulled = false; renderer.render(scene, camera); hid.forEach((o, i) => { o.visible = was[i]; });
  const api = { swim, renderer, scene, camera, deer, mouse, suzu, wings, acorn, trail, trailP, trailN, trailG, ear, ring, water: wU, wind: WIND, MOON,
    setUnder(v) { under = v; scene.fog.color.set(v ? 0x071a1c : 0x10181f); scene.fog.density = v ? .17 : .021; hemi.color.set(v ? 0x5fa3a0 : 0x93a3b5); sky.visible = !v; motes.visible = v; renderer.setClearColor(0x071a1c); },
    frame(t, dt, ms, light, z) {
      bright += (light - bright) * Math.min(1, dt * 1.6); zoom += (z - zoom) * Math.min(1, dt * 3.2);
      hemi.intensity = .75 + bright * 1.5; moon.intensity = under ? .7 : 1.7 + bright * 1.7; renderer.toneMappingExposure = 1.02 + bright * 1.15; wU.uK.value = skyU.uK.value = bright;
      const f = baseFov() / zoom; if (Math.abs(camera.fov - f) > .01) { camera.fov = f; camera.updateProjectionMatrix(); }
      skyU.skyTime.value = WIND.uTime.value = wU.uT.value = t; sky.position.copy(camera.position);
      for (const r of rings) if (r.m.visible) { r.t += dt; const k = r.t / 2.2; if (k >= 1) { r.m.visible = false; continue; } const s = r.size * (.06 + .94 * (1 - Math.pow(1 - k, 2))); r.m.scale.set(s, s, s); r.m.quaternion.copy(camera.quaternion); r.m.material.opacity = .62 * r.k * (1 - k) * Math.min(1, k * 9); }
      renderer.render(scene, camera);
      ema += (Math.min(ms, 80) - ema) * .05; if (ema > 24 && pr > .75) { pr = Math.max(.75, pr - .15); size(); ema = 17; } }, get pr() { return pr; } };
  return api;
}
