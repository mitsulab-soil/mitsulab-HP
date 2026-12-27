/* 音のありか ── 秋の夜の森（3D）。座標は sound.js と同じ（m）。形・大きさは実寸 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rng, poisson, taperTube, WIND } from "./kit/vegetation.js";
import { sm, plant, barkMat, leafMat, litter, litterMat, heightMat, heightMatPlain, TINY, TINYUSE, clump, grassMat, twigs, kuzu, shape, rock, rockMat, pebble, shoots, CAUS, TUBU } from "./kit/mori.js?v=1225a";
const V3 = THREE.Vector3, TAU = Math.PI * 2;
export const WATER_Y = -.34;
export const streamX = z => -4.7 + 1.35 * Math.sin(z * .17 + .4) + .45 * Math.sin(z * .43);
// 早瀬：流れの中ほどに、川原の石がたまって浅い所
const RZ = -2.8, RX = streamX(RZ) + .30, bar = (x, z) => 1.02 * Math.exp(-(((x - RX) / 1.35) ** 2) - ((z - RZ) / 1.10) ** 2);
export const DON = [.9, 1.5];   // どんぐりの落ちる所
export function ground(x, z) {
  const d = Math.abs(x - streamX(z)) + .18 * Math.sin(z * 1.9 + x) + .1 * Math.sin(z * 4.3), far = sm(6, 30, Math.hypot(x, z));
  const roll = .07 * Math.sin(x * .7 + z * .3) + .05 * Math.sin(z * .9 - x * .4) + far * (1.1 * Math.sin(x * .09 + 1) * Math.sin(z * .08) + .7);
  return THREE.MathUtils.lerp(-1.5 + bar(x, z), roll, sm(.55, 2.5, d));
}
const MOON = new V3(26, 25, -40).normalize();
export const SUZU = [1.32, -1.98];   // スズムシのいる所

export function buildWorld(canvas, mobile) {
  const R = rng(20261221), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); renderer.debug.checkShaderErrors = false;
  renderer.toneMapping = THREE.AgXToneMapping;   // 夜の暗部に色が転ばないよう、ここだけ AgX（Neutral は暗い色を濃くする）
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, .05, 260), fogC = new THREE.Color(0x293945);
  scene.fog = new THREE.FogExp2(fogC, .021);
  const hemi = new THREE.HemisphereLight(0x8499b6, 0x352c25, 1), moon = new THREE.DirectionalLight(0xc3d3ec, 2); moon.position.copy(MOON).multiplyScalar(40); hemi.position.set(-.38, 1, .62);
  { moon.castShadow = true; const n = mobile ? 1024 : 2048; moon.shadow.mapSize.set(n, n); const s = moon.shadow.camera; s.left = s.bottom = -20; s.right = s.top = 20; s.near = 5; s.far = 90; moon.shadow.bias = -.0012; moon.shadow.normalBias = .04; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; }   // 影は一度だけ焼く
  const ear = new THREE.PointLight(0xffe3b8, 0, 9, 1.6); scene.add(hemi, moon, moon.target, ear); scene.userData.moon = moon;

  // 空：月と、月のまわりの明るみ・星
  const skyU = { skyTime:{value:0}, uM: { value: MOON }, uH: { value: fogC }, uK: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform float skyTime; uniform vec3 uM,uH; uniform float uK; varying vec3 v;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+1.,1.)),f.x),f.y); }
      void main(){ vec3 d=normalize(v); float y=max(d.y,0.); vec3 c=mix(uH*(1.15+uK*.5),vec3(.0165,.0262,.0415),pow(y,.6));
        float a=dot(d,uM); c+=vec3(.17,.19,.22)*pow(max(a,0.),26.)*.55; float disc=smoothstep(.99973,.99979,a);
        vec2 q=d.xz/max(.08,d.y+.35)*3.+vec2(skyTime*.012,skyTime*.003); float cl=smoothstep(.45,.85,n(q*1.1)*.6+n(q*2.6)*.28+n(q*6.)*.12); c+=vec3(.05,.056,.066)*cl*(.35+1.4*pow(max(a,0.),6.));
        vec3 g=floor(d*170.); float s=step(.9986,h(g))*smoothstep(.12,.4,d.y)*(1.-cl); c+=s*vec3(.32,.35,.4)*h(g+3.);
        vec2 m=(d-uM*a).xy*140.; c=mix(c,vec3(.93,.92,.86)*(.86+.14*n(m*1.6+4.)),disc); c*=1.-cl*.28;
        c+=(h(vec3(gl_FragCoord.xy,1.))-.5)/255.; gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace("; #include <tone", ";\n#include <tone") })); sky.renderOrder = -1; scene.add(sky);

  const aoTex = []; let bakeNear, nearC, texOK; const texReady = new Promise(r => { texOK = r; });
  const lm = new THREE.LoadingManager(() => texOK()), tl = new THREE.TextureLoader(lm), ua = navigator.userAgent, BM = typeof createImageBitmap === "function" && !(/^((?!chrome|android).)*safari/i.test(ua) && +(ua.match(/Version\/(\d+)/)?.[1] || 0) < 17);
  // 画は、描く手を止めずに裏でほどく（古い Safari はこれまでの読み方）
  const tex = (n, srgb = true, rep) => { const u = "tex/" + n + ".webp"; let t; if (BM) { t = new THREE.Texture(); t.flipY = false; lm.itemStart(u); fetch(u).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" })).then(b => { t.image = b; t.needsUpdate = true; lm.itemEnd(u); }).catch(() => { const q = tl.load(u, () => { t.image = q.image; t.flipY = true; t.needsUpdate = true; }); lm.itemEnd(u); }); } else t = tl.load(u); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };

  // 近い所の高さの画（スズムシのまわり 1.1 m）と、幹・草・葉の根もとの暗がり
  const HF = .56, HN = mobile ? 384 : 512, y0 = ground(...SUZU) - .03, y1 = ground(...DON) - .03, uUn = { value: new V3() }, deep = new THREE.Color(0x0e3437), rt = new THREE.WebGLRenderTarget(HN * 2, HN, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }), tiny = { uHf: { value: rt.texture }, uHr: { value: [new THREE.Vector4(SUZU[0], SUZU[1], HF, y0), new THREE.Vector4(DON[0], DON[1], HF, y1)] }, uAc: { value: new THREE.Vector4(0, -9, 0, 0) }, uMo: { value: new V3(MOON.x, MOON.y, MOON.z).divideScalar(Math.hypot(MOON.x, MOON.z)) } };
  const AN = 1024, AS = 26, aoA = new Uint8Array(AN * AN).fill(255), BN = 512, BS = 84, aoB = new Uint8Array(BN * BN).fill(255);
  const dim = (big, x, z, r, k) => { const [a, n, S] = big ? [aoB, BN, BS] : [aoA, AN, AS], c = n / S, cx = (x + S / 2) * c, cz = (z + S / 2) * c, q = Math.ceil(r * c); for (let j = Math.max(0, Math.floor(cz - q)); j <= Math.min(n - 1, cz + q); j++) for (let i = Math.max(0, Math.floor(cx - q)); i <= Math.min(n - 1, cx + q); i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cz) / (r * c); if (d < 1) { const o = j * n + i; a[o] *= 1 - k * (1 - d) * (1 - d); } } };
  // 地面：落ち葉の写真。大きさと向きのちがう同じ画を混ぜてくり返しを消し、近くでは細かい画を重ねる。水ぎわは湿って暗い
  { const N = mobile ? 140 : 180, S = 120, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv, cs = [];
    const warp = v => Math.sign(v) * Math.pow(Math.abs(v) / (S / 2), 1.75) * (S / 2);          // 近くほど細かい網目
    for (let i = 0; i < p.count; i++) { const x = warp(p.getX(i)), z = warp(p.getZ(i)), y = ground(x, z); p.setXYZ(i, x, y, z); uv.setXY(i, x / 2.3, z / 2.3);
      const wet = (1 - sm(-.35, .02, y)) * (1 - .55 * sm(-.42, -.72, y)), l = .74 + .16 * Math.sin(x * 1.3 + z * .7) * Math.sin(z * 1.1) - wet * .42; cs.push(l, l * .95, l * (.86 + wet * .16)); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cs, 3)); g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ map: tex("leaves", true, 1), normalMap: tex("leaves_n", false, 1), vertexColors: true }); m.normalScale.set(1.5, 1.5); const jari = tex("jari", true, 1); jari.anisotropy = 8;
    const tA = new THREE.DataTexture(aoA, AN, AN, THREE.RedFormat), tB = new THREE.DataTexture(aoB, BN, BN, THREE.RedFormat); for (const t of [tA, tB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; } aoTex.push(tA, tB);
    m.onBeforeCompile = s => { Object.assign(s.uniforms, tiny, { uA: { value: tA }, uB: { value: tB }, uG: { value: jari } }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; uniform sampler2D uA,uB,uG; float gao_;\nfloat gh_(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); } float gn_(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh_(i),gh_(i+vec2(1,0)),f.x),mix(gh_(i+vec2(0,1)),gh_(i+1.),f.x),f.y); }\n" + TUBU + "\n" + TINY)
        .replace("#include <map_fragment>", `{ vec2 p_=vWP.xz; vec3 a_=texture2D(map,vMapUv).rgb, b_=texture2D(map,mat2(.80,.60,-.60,.80)*p_/3.4+.31).rgb; float m_=smoothstep(.40,.60,gn_(p_*.42)*.65+gn_(p_*1.7)*.35); vec3 c_=mix(a_,b_,m_);
          float w_=length(fwidth(p_))*1000., k_=1.-smoothstep(.9,3.4,w_); if(k_>0.){ float n1_=gn_(p_*310.), n2_=gn_(p_*21.)*.6+gn_(p_*55.)*.4, n3_=gn_(p_*900.); vec2 q_=p_+vec2(n1_,gn_(p_*290.+7.))*.0026; vec4 A_=tubu_(q_*215.), B_=tubu_(q_*520.+3.); vec2 L_=vec2(-.5,-.75); float ka_=tk_(A_.x,.55,.95), kb_=tk_(B_.x,.62,1.12), a_k=step(A_.y,.36)*ka_;
            float t_=mix(mix(.86,kb_*(.62+.70*B_.y)*(1.+.45*dot(B_.zw,L_))+.10,.75),(.66+.70*A_.y*2.2)*(1.+.50*dot(A_.zw,L_))*(1.-.35*A_.x),a_k); t_=mix(t_,.80+.36*n1_,smoothstep(.50,.72,n2_)*.72)*(.82+.36*n3_); vec3 lo_=textureLod(map,vMapUv,5.2).rgb; lo_=mix(vec3(dot(lo_,vec3(.33))),lo_,.35); c_=mix(c_,mix(lo_,vec3(.185,.122,.074),.7)*t_*(.62+.78*n2_),k_*.9); }
          float g_=dot(c_,vec3(.3,.55,.15)); c_=mix(vec3(g_),c_,.72)*vec3(.94,.97,1.02);
          vec2 u_=p_/${AS.toFixed(1)}+.5, v_=p_/${BS.toFixed(1)}+.5; gao_=(all(greaterThan(u_,vec2(0.)))&&all(lessThan(u_,vec2(1.)))?texture2D(uA,u_).r:1.)*texture2D(uB,v_).r; float R_=length(p_), da_=smoothstep(.36,.66,gn_(p_*vec2(.55,.42))*.6+gn_(p_*1.55+7.)*.4); c_*=mix(1.,.30+.62*da_,smoothstep(11.,19.,R_)); float s_=min(distance(p_,uHr[0].xy),distance(p_,uHr[1].xy)); c_*=mix(.80,1.,smoothstep(.25,1.6,s_)); c_*=.78+.22*gn_(p_*.9+3.); c_*=vec3(.80,.70,.58); float gv_=smoothstep(-.22,-.33,vWP.y+.07*(gn_(p_*6.)-.5)); if(gv_>0.){ vec4 A_=tubu_((p_+.034*vec2(gn_(p_*9.),gn_(p_*9.+4.)))*9.2), B_=tubu_((p_+.015*vec2(gn_(p_*21.),gn_(p_*21.+4.)))*21.+5.), C_=tubu_(p_*52.+9.); vec2 L_=vec2(.42,-.62); float s1_=smoothstep(.026,.014,w_*.001), s2_=smoothstep(.011,.006,w_*.001), oA_=step(.44,A_.y), oB_=step(.26,B_.y)*s1_, kA_=tk_(A_.x,.44,.58)*oA_, kB_=tk_(B_.x,.46,.64)*oB_, kC_=tk_(C_.x,.5,.85)*step(.2,C_.y)*s2_;
            vec3 sd_=pow(mix(texture2D(uG,p_*1.6).rgb,texture2D(uG,mat2(.80,.60,-.60,.80)*p_*.7+.3).rgb,.45),vec3(1.2))*vec3(.58,.72,.84), j_=mix(sd_,(.36+.95*C_.y)*vec3(.24,.215,.185)*(1.+.9*dot(C_.zw,L_))*(1.-.5*C_.x),kC_);
            j_*=1.-.50*oB_*tk_(B_.x,.50,1.05)*(1.-kB_); j_=mix(j_,(.42+1.15*fract(B_.y*13.1)*fract(B_.y*13.1))*mix(vec3(.25,.205,.155),vec3(.20,.215,.21),fract(B_.y*7.3))*(1.+.95*dot(B_.zw,L_))*(1.-.55*B_.x)*(.86+.28*gn_(p_*150.)),kB_);
            j_*=1.-.58*oA_*tk_(A_.x,.50,1.10)*(1.-kA_); j_=mix(j_,(.44+1.0*fract(A_.y*11.3)*fract(A_.y*11.3))*mix(vec3(.24,.20,.155),vec3(.20,.21,.20),fract(A_.y*9.1))*(1.+.95*dot(A_.zw,L_))*(1.-.60*A_.x)*(.74+.30*gn_(p_*60.)+.22*gn_(p_*170.)),kA_); j_*=1.25*(.72+.5*gn_(p_*2.7+9.)); c_=mix(c_,j_,gv_); } diffuseColor.rgb*=c_*(.40+.60*gao_); }`).replace("#include <aomap_fragment>", TINYUSE.replace("vec2 t_=tiny_(vWP);", "vec2 t_=tiny_(vWP); t_.x*=.35+.65*gao_;")); }; m.customProgramCacheKey = () => "moriE";
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh); }

  // 小川：空と月を映す。下から見ると、水面の向こうは真上の円の中だけに見える（約 97 度）
  const wU = { uRs: { value: Array.from({ length: 7 }, () => new THREE.Vector4(0, -999, 1, 1)) }, uE: { value: null }, uW: { value: new V3() }, uWk: { value: 0 }, uT: { value: 0 }, uM: { value: MOON }, uF: { value: fogC }, uKoi: { value: new THREE.Vector4(0, 0, -99, 0) }, uK: { value: 0 } };
  { const pos = [], idx = [], seg = 170; for (let i = 0; i <= seg; i++) { const z = -42 + 84 * i / seg, c = streamX(z); for (let j = 0; j <= 6; j++) pos.push(c - 2.5 + 5 * j / 6, WATER_Y, z); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j; idx.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: wU, vertexShader: "varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",
      fragmentShader: `uniform float uT,uK; uniform vec3 uM,uF; uniform vec4 uKoi; varying vec3 w;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
        float sx(float z){ return -4.7+1.35*sin(z*.17+.4)+.45*sin(z*.43); }
        float bed(vec2 p){ float d=abs(p.x-sx(p.y))+.18*sin(p.y*1.9+p.x)+.1*sin(p.y*4.3), k=clamp((d-.55)/1.95,0.,1.); k=k*k*(3.-2.*k); vec2 b_=(p-vec2(${RX.toFixed(3)},${RZ.toFixed(2)}))/vec2(1.35,1.10); return mix(-1.5+1.02*exp(-dot(b_,b_)),.07*sin(p.x*.7+p.y*.3)+.05*sin(p.y*.9-p.x*.4),k); }
        float rif(vec2 p){ vec2 q=(p-vec2(${RX.toFixed(3)},${(RZ + .1).toFixed(2)}))/vec2(1.3,1.5); return exp(-dot(q,q)); }
        ${CAUS}
        uniform vec4 uRs[7]; float Dc,Fp,Em=9.; float wk(vec2 p){ float v=0.; for(int i=0;i<7;i++){ vec2 d=(p-uRs[i].xy)/uRs[i].zw; if(d.y>9.||d.y<-2.||abs(d.x)>5.) continue; float l=abs(d.x),s=max(d.y,0.),e=length(d),fi=float(i); Em=min(Em,e);
          v+=.34*exp(-pow((e-1.04)*4.2,2.))*(.62+.38*sin(d.x*7.+d.y*5.-uT*4.+fi*2.))+step(0.,d.y)*.46*exp(-s*.48)*exp(-pow((l-.72-s*.27)*2.6,2.))*(.66+.34*sin(s*7.5-uT*7.+fi*1.7)); } return v; }
        float H(vec2 p){ float rf=rif(p); vec2 q=p; q.x-=sx(p.y); q.y-=uT*(.42+.25*rf); float v=n(q*vec2(2.6,1.15))*.52+n(q*vec2(6.1,2.9)+uT*.22)*.25*(1.-smoothstep(.10,.32,Fp))+n(q*vec2(13.,7.)-uT*.4)*(.07+.13*rf)*(1.-smoothstep(.04,.14,Fp))+n(q*vec2(27.,17.)+uT*.9)*(.02+.08*rf)*(1.-smoothstep(.015,.06,Fp)); float a=uT-uKoi.z,r=distance(p,uKoi.xy); if(rf>.02) v+=wk(p)*(1.-smoothstep(.05,.16,Fp)); v+=.5*uKoi.w*sin(r*17.-a*13.)*exp(-pow(abs((r-a*.62)*2.6),2.))*exp(-a*.55)*step(0.,a); return v; }
        uniform sampler2D uE; uniform vec3 uW; uniform float uWk;
        vec3 envL(vec3 r,float l){ r.y=max(r.y,.02); vec3 a=abs(r); float m=max(a.x,a.z); float f=a.x>=a.z?(r.x>0.?1.:3.):(r.z<0.?0.:2.); float u=f<.5?r.x:f<1.5?r.z:f<2.5?-r.x:-r.z; vec2 q=vec2((u/m*.5+.5),clamp((r.y/m+.10)/2.1,0.,1.)); q.x=clamp(q.x,.002,.998); vec3 c=textureLod(uE,vec2((q.x+f)*.25,q.y),l).rgb; return c*c*(.6+.4*c); }
        vec3 envm(vec3 r){ return envL(r,.6); } vec3 envr(vec3 r,float s,float l){ return envL(r,l)*.30+(envL(r+vec3(0.,s,0.),l)+envL(r-vec3(0.,s,0.),l))*.23+(envL(r+vec3(0.,s*2.2,0.),l)+envL(r-vec3(0.,s*2.2,0.),l))*.12; }
        void main(){ float D=distance(cameraPosition,w); Fp=max(length(dFdx(w.xz)),length(dFdy(w.xz))); if(cameraPosition.y<w.y) Fp=max(Fp,.10); float ee=.012+.004*D; vec2 e=vec2(ee,0.); float c=H(w.xz); vec3 N=normalize(vec3((c-H(w.xz+e))*.021/ee,cameraPosition.y>w.y?.185+.008*D:.115+.006*(D+13.),(c-H(w.xz+e.yx))*.021/ee)); vec3 V=normalize(cameraPosition-w); vec3 col; float al;
          if(cameraPosition.y>w.y){ float f=.025+.975*pow(1.-max(dot(N,V),0.),5.); vec3 r=reflect(-V,N); float dep=max(0.,w.y-bed(w.xz)), rf=rif(w.xz); float ro=smoothstep(.02,.30,Fp); vec3 s=envr(r,.045+.035*ro,1.3+1.3*ro)*(.55+uK*.9)*.74; float g=max(dot(r,uM),0.); s+=vec3(.80,.86,.92)*(pow(g,900.)*7.+pow(g,120.)*.42+pow(g,22.)*.035);
          vec3 b=vec3(.0050,.0085,.0080)*(1.+uK); col=mix(b,s,clamp(f*1.55+.045,0.,1.)); al=mix(.16,.965,1.-exp(-dep*4.2)); al=max(al,clamp(f*1.3,0.,1.));
          float fo=smoothstep(.60,.86,n((w.xz-vec2(sx(w.z),uT*.7))*vec2(15.,7.))*.55+n((w.xz-vec2(sx(w.z),uT*.7))*vec2(37.,21.))*.45)*(rf*.26+.45*smoothstep(.10,.0,dep)*step(.001,dep)); fo+=.34*smoothstep(1.13,1.0,Em)*smoothstep(.40,.86,n(w.xz*vec2(41.,12.)-vec2(0.,uT*1.1))*.6+n(w.xz*vec2(83.,31.)-vec2(0.,uT*1.6))*.4); col+=vec3(.10,.115,.125)*fo*(.5+uK); al=max(al,fo*.75);
          float wd=distance(w,uW), lp=1.-smoothstep(.0,1.6,abs(fract(c*2.6+.2)-.5)/max(fwidth(c*2.6),1e-4)); col+=vec3(.30,.56,.64)*uWk*lp*exp(-wd*1.15)*.085;
          col=mix(uF,col,exp(-pow(D*.021,2.))); }
          else {   // 下から：真上の円の中だけに、岸の木と空がゆれて見え、そのまわりは川底の色をはね返す
            vec3 d=-V, m_=-normalize(vec3(N.x*.55,N.y,N.z*.55)); float ci=clamp(dot(-d,m_),0.,1.), k2=1.-1.7769*(1.-ci*ci), fr=1.; vec3 up=vec3(0.); float ne=n(w.xz*2.3+N.xz*7.); vec3 inr=mix(vec3(.012,.036,.034),vec3(.040,.078,.060),ne)*(.75+.5*uK)+vec3(.10,.19,.155)*caus_(w.xz*.9+N.xz*1.6,uT*.8)*.42;
            if(k2>0.){ float ct=sqrt(k2), rs=(1.333*ci-ct)/(1.333*ci+ct), rp=(1.333*ct-ci)/(1.333*ct+ci); fr=clamp(.5*(rs*rs+rp*rp),0.,1.); vec3 rf=normalize(1.333*d+(1.333*ci-ct)*m_); float e_=rf.y/max(abs(rf.x),abs(rf.z)); vec2 q=rf.xz/max(rf.y,.2); float lf=smoothstep(.42,.60,n(q*4.+3.)*.6+n(q*11.)*.4); vec3 z_=mix(vec3(.020,.034,.036),vec3(.105,.140,.150),lf); up=mix(envm(rf)*(1.9+uK*1.5)+vec3(.006,.012,.013),z_*(.7+uK*.6),smoothstep(1.1,1.9,e_)); float g=max(dot(rf,uM),0.); up+=vec3(.86,.92,.88)*(pow(g,260.)*4.+pow(g,30.)*.22); }
            col=mix(up,inr,fr); al=1.; col=mix(vec3(.0044,.0345,.0382)*.55,col,exp(-D*.13)); }
          gl_FragColor=vec4(col*(1.+uK*.5),al);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const me = new THREE.Mesh(g, m); me.renderOrder = 2; me.userData.water = 1; scene.add(me); }

  { const t = wU.uE.value = tex("mizu", false); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 1; }

  // 岩と川原の石：水ぎわの帯だけぬれて暗く、水の中は藻のうすい緑、上はこけ
  { const gs = [], TI = [[.60, .72, .84], [.86, .93, .98], [.40, .45, .50], [.60, .71, .55], [.82, .76, .67], [.70, .78, .82]], put = (g, x, y, z, yaw, tilt = 0, q = [1, 1, 1]) => { if (tilt) g.rotateX(tilt); g.rotateY(yaw); g.translate(x, y, z); g.computeVertexNormals(); const p = g.attributes.position, c = g.attributes.color, n = g.attributes.normal; for (let k = 0; k < p.count; k++) { const h = p.getY(k) - WATER_Y, wet = (1 - sm(.012, .07, h)) * (.30 + .70 * sm(-.16, -.02, h)), al = 1 - sm(-.26, -.02, h), mo = sm(.35, .85, n.getY(k)) * sm(.05, .16, h) * (.5 + .5 * Math.sin(p.getX(k) * 13 + p.getZ(k) * 17)), v = (1 - .58 * wet) * (1 + .5 * al); c.setXYZ(k, c.getX(k) * v * q[0] * (1 - .45 * mo - .07 * al), c.getY(k) * v * q[1] * (1 - .12 * mo), c.getZ(k) * v * q[2] * (1 - .62 * mo - .14 * al)); } gs.push(g); };
    for (let i = 0; i < 52; i++) { const z = -24 + 44 * R(), s = R() < .5 ? -1 : 1, x = streamX(z) + s * (1.45 + R() * .95), r = .07 + Math.pow(R(), 2.2) * .36, y = ground(x, z); dim(false, x, z, r * 1.7, .7); put(rock(R, r, r > .16 ? 36 : 14, 10), x, y + r * .15, z, R() * 6, 0, TI[(i * 7 + (i >> 2)) % 6]); }
    // 流れの中の石：浅い所に寝て、いくつかだけが水の上に出る
    for (let i = 0; i < 546; i++) R();   /* ほかの並び（木・草）を変えない */ for (const [dx, z, r, top] of [[.16, -2.22, .14, -.17], [-.78, -2.20, .17, -.27], [1.38, -2.02, .20, -.13], [.72, -2.16, .11, -.20], [-1.05, -1.70, .21, -.32], [1.22, -1.25, .19, -.42]]) { const x = streamX(z) + dx, y = ground(x, z), g = rock(R, r, 40, 7); g.computeBoundingBox(); const { max: { y: hi }, min: { y: lo } } = g.boundingBox.clone(), k = Math.max(1, (WATER_Y + top - y + .05) / (hi - lo)), ky = Math.min(1.42, k), kx = Math.max(1, k / 1.42); g.scale(kx, ky, kx); put(g, x, WATER_Y + top - hi * ky, z, R() * 6); dim(false, x, z, r * kx * 1.8, .7); }
    // 水の上に頭を出す石：大きいのが二つ、寄りそう中くらい、上に乗った小石。[芯からの横, z, 半径, 頭の高さ, 横, 高さ, 角ばり, 傾き, 色, 下の石の高さ]
    { const R1 = rng(4219); let n = 0; for (const [dx, z, r, top, ax, ay, k, tl, ci, on] of [[-.20, -3.32, .33, .19, 1.10, .98, 13, .20, 0], [.31, -3.00, .165, .080, 1.30, .84, 17, -.28, 1], [.62, -3.46, .20, .055, 1.45, .74, 10, .10, 2], [.02, -2.66, .25, .022, 1.50, .74, 9, .08, 2], [1.24, -2.80, .31, .145, 1.22, .86, 12, -.14, 5], [.96, -2.44, .17, .070, 1.25, .90, 15, .30, 4], [-.76, -2.52, .23, .050, 1.25, .80, 11, -.20, 3], [.26, -2.60, .070, .058, 1.20, 1, 14, .40, 1, -.035], [-.17, -2.80, .050, .036, 1.30, .9, 12, -.30, 4, -.030], [.98, -3.12, .10, .040, 1.15, 1, 14, .20, 5, -.10], [-.62, -3.02, .12, .015, 1.40, .8, 10, .10, 0, -.15], [.66, -2.78, .085, .020, 1.2, .9, 13, .5, 2, -.12]]) { const x = streamX(z) + dx, y = on ? WATER_Y + on : ground(x, z), g = rock(R1, r, r > .2 ? 60 : r > .1 ? 40 : 22, k); g.scale(ax, ay, 1); g.rotateX(tl); g.rotateZ(tl * (R1() - .5) * 1.6); g.rotateY((R1() - .5) * 1.1); g.computeBoundingBox(); const { max: { y: hi }, min: { y: lo } } = g.boundingBox.clone(), q = Math.min(1.35, Math.max(1, (WATER_Y + top - y + .03) / (hi - lo))); g.scale(q, q, q); put(g, x, WATER_Y + top - hi * q, z, 0, 0, TI[ci]); dim(false, x, z, r * q * ax * 1.6, .7); if (n < 7) wU.uRs.value[n++].set(x, z, r * q * ax * (top < .04 ? .62 : .90), r * q * (top < .04 ? .62 : .90)); } }
    const kx = streamX(-.6), NS = mobile ? 300 : 620; for (let i = 0; i < NS; i++) { const u = R(), z = u < .64 ? RZ + .2 + (R() + R() + R() - 1.5) * 2.5 : -10 + 17 * R(), x = streamX(z) + (u < .64 ? .15 + (R() + R() - 1) * 1.75 : (R() < .5 ? -1 : 1) * (1.35 + .95 * R())), r = .016 + .088 * Math.pow(R(), 2.4), y = ground(x, z); if (y > WATER_Y + .15 || Math.hypot(x - kx, z + .6) < .30 + r) continue; put(pebble(R, r, r > .05 ? 14 : 8), x, y + r * .08, z, R() * 6, (R() - .5) * .4); if (r > .035) dim(false, x, z, r * 1.5, .5); }
    const rm = rockMat(tex("rock_surface", true, 1)); const m = new THREE.Mesh(mergeGeometries(gs), rm); m.castShadow = m.receiveShadow = true; scene.add(m); }

  const bkm = barkMat(tex("bark_kusu", true, 1), tex("bark_kusu_n", false, 1));
  // 木：最小の間隔だけ守って不ぞろいに。頭の上に一本、大きなコナラ（どんぐりの木）
  const clear = (x, z) => Math.abs(x - streamX(z)) > 3 && !(x > 3 && x < 27 && Math.abs(z + .24 * x) < 2.7) && Math.hypot(x - 1, z - 3.7) > 2.2;
  { const ok = (x, z) => Math.hypot(x, z) > 4.6 && Math.abs(x - streamX(z)) > 3.3 && clear(x, z) && Math.hypot(x - SUZU[0] - 1.6, z - SUZU[1] + 2.4) > 2.1;
    const pts = poisson(R, { x0: -40, x1: 40, z0: -40, z1: 40, d: 4.2, ok, tries: 2600 }).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, mobile ? 58 : 98), kinds = ["konara", "futago", "konara", "keyaki", "momiji", "konara", "shii"]; scene.userData.miki = pts;
    const front = (x, z, r) => z < 3 && Math.abs(x) < 7 && Math.hypot(x, z) < r, spots = pts.map(([x, z]) => [x, z, front(x, z, 12) ? ["konara", "futago", "konara", "momiji"][Math.floor(R() * 4)] : kinds[Math.floor(R() * kinds.length)], Math.hypot(x, z) < (mobile ? 8.5 : 13), .9 + R() * .22]); spots.push([2.5, 1.9, "konara", true, 1.08]);
    // 下生え：若い常緑の木
    for (let i = 0, k = 0; i < 900 && k < (mobile ? 18 : 40); i++) { const a = R() * TAU, r = 7 + 25 * R(), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!clear(x, z) || front(x, z, 13) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.1)) continue; spots.push([x, z, "shii", r < 11, .24 + .2 * R()]); k++; }
    for (const [x, z, k] of [[24.5, -1.2, "konara"], [25.5, -9.6, "momiji"], [28.4, -4.4, "futago"], [29.5, -10.8, "konara"], [30.2, -.8, "keyaki"], [32.5, -7.2, "konara"], [23.2, -11.8, "shii"], [34.5, -3.2, "shii"], [27.0, -7.4, "shii"]]) spots.push([x, z, k, false, k === "shii" ? .42 + .3 * R() : .92 + R() * .2]);
    for (const [x, z, , , s] of spots) { dim(false, x, z, .85 * s + .25, .9); dim(true, x, z, 1.5 * s + .4, .55); }
    const lfm = leafMat(tex("edasaki")); plant(scene, R, spots, ground, { bark: bkm, leaf: lfm, dense: mobile ? .7 : 1 });
    // 下草：若い枝の低いしげみ
    const N = mobile ? 90 : 230, M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0), c = new THREE.Color(); for (const cells of [[3], [3, 3, 1]]) { const im = new THREE.InstancedMesh(shoots(R, mobile ? 7 : 10, cells), lfm, N / 2 | 0); let n = 0; for (let i = 0; i < 3000 && n < im.count; i++) { const a = R() * TAU, r = 3.4 + 24 * Math.pow(R(), .8), x = Math.cos(a) * r, z = Math.sin(a) * r, s = .16 + .34 * R() * R() + .1 * R(); if (Math.abs(x - streamX(z)) < 2.3 || Math.sin(x * .8 + 1) * Math.sin(z * .7) < -.15 || (x > 3 && x < 21 && Math.abs(z + .24 * x) < 1.1 + .4 * s) || Math.hypot(x - 1, z - 3.7) < 1.6 || Math.hypot(x - SUZU[0], z - SUZU[1]) < 1.6) continue; q.setFromAxisAngle(up, R() * TAU); M.compose(new V3(x, ground(x, z), z), q, new V3(s, s * (.8 + .5 * R()), s)); im.setMatrixAt(n, M); const l = .7 + .4 * R(); im.setColorAt(n, c.setRGB(l, l, l)); dim(false, x, z, s * 1.1, .7); n++; } im.count = n; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); } }

  // 草：群れで。細く、先ほど細い葉を株ごとに
  let gm_; { const list = [[], []], put = (cx, cz, n, sp, k0 = .5, k1 = .6) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(-2 * Math.log(R() + 1e-6)) * sp, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = ground(x, z), ds = Math.hypot(x - SUZU[0], z - SUZU[1]); if (y < -.2 || Math.hypot(x, z) < .9) continue;
      // スズムシと見る人のあいだは空けておく
      const L = Math.hypot(...SUZU), u = (SUZU[0] * (SUZU[0] - x) + SUZU[1] * (SUZU[1] - z)) / L, v = Math.abs(SUZU[0] * (SUZU[1] - z) - SUZU[1] * (SUZU[0] - x)) / L; if (u > -.10 && u < 1.6 && v < .24 + .16 * Math.min(1, Math.max(0, u))) continue; if (ds < .15 || Math.hypot(x - DON[0], z - DON[1]) < .30) continue;
      list[Math.hypot(x, z) < (mobile ? 3.6 : 6) ? 0 : 1].push([x, y, z, (k0 + R() * k1) * (ds < .7 ? .30 + .75 * ds : 1)]); } };
    put(1.72, -2.62, 40, .30); put(SUZU[0], SUZU[1], 18, .5, .26, .3); for (let i = 0; i < (mobile ? 26 : 50); i++) { const z = -18 + 34 * R(); put(streamX(z) + (R() < .4 ? -1 : 1) * (1.9 + R() * 1), z, mobile ? 16 : 24, .42); } for (let i = 0; i < (mobile ? 16 : 34); i++) put((R() - .5) * 28, (R() - .5) * 28, mobile ? 10 : 16, .6);
    const gm = gm_ = grassMat(tiny), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0), c = new THREE.Color();
    for (const [k, geo] of [clump(R, mobile ? 11 : 15, mobile ? 11 : 13), clump(R, mobile ? 7 : 9, 3, { w: [.0036, .0064] })].entries()) { const L = list[k], im = new THREE.InstancedMesh(geo, gm, L.length); L.forEach(([x, y, z, h], i) => { q.setFromAxisAngle(up, R() * TAU); M.compose(new V3(x, y - .012, z), q, new V3(.55 + .55 * h, h * .72, .55 + .55 * h)); im.setMatrixAt(i, M); const l = .82 + .36 * R(), w = R(); im.setColorAt(i, c.setRGB(l * (.92 + .3 * w), l, l * (1 - .1 * w))); if (Math.hypot(x, z) < 12) dim(false, x, z, .16, .5); }); im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); } }

  { const k = mobile ? .6 : 1, im = new THREE.InstancedMesh(kuzu(R, [[...SUZU, .54, 620 * k, 1500 * k], [...DON, .54, 620 * k, 1500 * k]], ground), gm_, 1); im.setMatrixAt(0, new THREE.Matrix4()); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.frustumCulled = false; im.receiveShadow = true; scene.add(im); }

  // 落ち葉（一枚ずつ反りのちがう葉を、地面に寝かせて重ねる）と小枝
  { const nQ = mobile ? 420 : 760, nP = nQ + (mobile ? 300 : 460), nD = nP + (mobile ? 330 : 640), nE = mobile ? 420 : 1100, n = mobile ? 3200 : 7600, [sx, sz] = SUZU, place = i => { if (!i) return [sx, sz, .0115, .098, 1.15, 1];
      if (i < nP) { const old = i < nQ, a = R() * TAU, r = .02 + (old ? .62 : .60) * Math.pow(R(), old ? .52 : .60); return [sx + Math.cos(a) * r, sz + Math.sin(a) * r, old ? .001 * R() : r < .06 ? .003 : .004 + .014 * Math.pow(R(), 1.4), .052 + .034 * R(), undefined, old ? 2 : 0]; }
      if (i < nD) { const old = i < nP + (nD - nP) * .74, a = R() * TAU, r = .02 + .56 * Math.pow(R(), .55); return [DON[0] + Math.cos(a) * r, DON[1] + Math.sin(a) * r, old ? .001 * R() : .003 + .005 * R(), .050 + .034 * R(), undefined, old ? 2 : 1]; }
      if (i < nD + nE) { const o = i % 2 ? DON : SUZU, a = R() * TAU, r = .52 + 1.7 * Math.pow(R(), 1.5), x = o[0] + Math.cos(a) * r, z = o[1] + Math.sin(a) * r; if (ground(x, z) < -.2) return null; dim(false, x, z, .055, .30); return [x, z, .007 * R(), .050 + .040 * R()]; }
      const a = R() * TAU, r = .8 + 12.5 * Math.pow(R(), 1.3), x = Math.cos(a) * r, z = Math.sin(a) * r; if (ground(x, z) < -.26 || Math.hypot(x - sx, z - sz) < .5) return null; if (r < 9) dim(false, x, z, .055, .34); return [x, z, .006 * R(), .054 + .040 * R()]; };
    const g = litter(R, n, place, ground, mobile ? [4, 5] : [4, 6]), lt = tex("ochiba"), m = litterMat(lt, tex("ochiba_n", false), tiny), me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; scene.add(me);
    const tg = twigs(R, mobile ? 90 : 190, i => { if (i < 34) { const a = R() * TAU, r = .09 + .45 * R(), o = i % 2 ? DON : SUZU; return [o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r, .05 + .13 * R(), .0011 + .0016 * R(), .004]; } const a = R() * TAU, r = 1 + 10 * R(), x = Math.cos(a) * r, z = Math.sin(a) * r; return ground(x, z) < -.2 ? null : [x, z, .1 + .42 * R(), .002 + .0045 * R() ** 2]; }, ground), te = new THREE.InstancedMesh(tg, bkm, 1); te.setMatrixAt(0, new THREE.Matrix4()); te.frustumCulled = false; te.receiveShadow = true; scene.add(te);
    const hm = heightMat(lt), hp = heightMatPlain(), near2 = [SUZU, DON].map(([cx, cz], k) => { const s2 = new THREE.Scene(), cam = new THREE.OrthographicCamera(-HF, HF, HF, -HF, .05, 1), gp = new THREE.PlaneGeometry(HF * 2.2, HF * 2.2, 30, 30).rotateX(-Math.PI / 2), p = gp.attributes.position, y = [y0, y1][k]; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, ground(x, z), z); }
      cam.position.set(cx, y + .5, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, y, cz); const a = new THREE.Mesh(g, hm); a.frustumCulled = false; s2.add(a, new THREE.Mesh(tg, hp), new THREE.Mesh(gp, hp)); return [s2, cam, y]; });
    nearC = () => { renderer.setRenderTarget(rt); const q = renderer.compileAsync(near2[0][0], near2[0][1]); renderer.setRenderTarget(null); return q; };
    bakeNear = () => { const au = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.setClearColor(0, 1); near2.forEach(([s2, cam, y], k) => { hm.uniforms.y0.value = hp.uniforms.y0.value = y; rt.viewport.set(k * HN, 0, HN, HN); rt.scissor.set(k * HN, 0, HN, HN); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s2, cam); }); renderer.setRenderTarget(null); renderer.setClearColor(deep); renderer.shadowMap.needsUpdate = au; hm.dispose(); hp.dispose(); }; }

  for (const t of aoTex) t.needsUpdate = true;

  const mat = (c, r = .9) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), blob = (x, y, z, a, b, c, rx = 0) => { const g = new THREE.SphereGeometry(1, 20, 14); g.scale(a, b, c); g.rotateX(rx); g.translate(x, y, z); return g; }, tube = (pts, a, b, n = 10) => taperTube(pts.map(p => new V3(...p)), a, b, 9, n), join = gs => mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g)),
    paint = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; };
  // うしろからの月の光がすける材質（はね・耳）
  const thru = (m, tint, key) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
    #if NUM_DIR_LIGHTS > 0
    { vec3 l_=directionalLights[0].direction; float b_=dot(normal,l_); if(b_<0.){ normal=normalize(normal-2.*b_*l_); diffuseColor.rgb*=vec3(${tint}); } }
    #endif`); }; m.customProgramCacheKey = () => key; return m; };
  // 毛並み：毛の向きにそった細かな濃淡と、ふちの明るさ
  const skinMat = kind => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), U = m.userData.U = { uSk: { value: new THREE.Vector4(kind, 0, 0, 0) }, uSq: { value: new THREE.Vector4(0, 0, 0, 1) } }; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec4 uSk,uSq; varying vec3 vFu;").replace("#include <begin_vertex>", `#include <begin_vertex>
vFu=position; if(uSk.x>.5){ vFu=position*uSq.w+uSq.xyz; float u_=clamp((.205-vFu.z)/.455,0.,1.); transformed.x+=(.002+.044*u_*u_)*sin(u_*4.2-uSk.y)/uSq.w; }`); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uSk; varying vec3 vFu; float fh_(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); } float fn_(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(fh_(i),fh_(i+vec3(1,0,0)),f.x),mix(fh_(i+vec3(0,1,0)),fh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh_(i+vec3(0,0,1)),fh_(i+vec3(1,0,1)),f.x),mix(fh_(i+vec3(0,1,1)),fh_(i+1.),f.x),f.y),f.z); }")
    .replace("#include <color_fragment>", `#include <color_fragment>
    if(uSk.x<.5){ vec3 q_=vFu*240.; float n_=fn_(q_*vec3(1.,.55,.22))*.6+fn_(q_*vec3(2.3,1.2,.5))*.4; diffuseColor.rgb*=.66+.68*n_; }
    else {   // うろこ：頭の側ほど上に重なる。後ろの縁が暗い
      vec3 q_=vFu; float py_=.0560*sqrt(max(1e-4,1.-pow((q_.z-.020)/.200,2.)))+.002, yy_=clamp((q_.y-.001)/py_,-1.,1.), g_=length(vec2((q_.z-.128)/.042,(q_.y+.002)/.040));
      float in_=max(smoothstep(1.02,1.10,g_)*step(q_.z,.128),0.)*smoothstep(-.181,-.168,q_.z)*(1.-smoothstep(.93,1.,abs(q_.y-.001)/py_))*step(abs(q_.x),.0360*sqrt(max(0.,1.-yy_*yy_))+.0035);
      if(in_>0.){ vec2 p_=vec2(q_.z/.0088,asin(yy_)*py_/.0076), c_=vec2(-99.); for(int k=-1;k<2;k++){ float r_=floor(p_.y)+float(k), o_=.5*mod(r_,2.), d_=p_.y-r_-.5, w_=sqrt(max(0.,.86-d_*d_)), x_=floor(p_.x+w_-o_)+o_; if(abs(d_)<.92&&x_>=p_.x-w_&&x_>c_.x) c_=vec2(x_,r_+.5); }
        float e_=length(p_-c_)/.927, h_=fh_(vec3(c_,3.)); float aa_=clamp(1.6-length(fwidth(p_))*1.5,0.,1.); diffuseColor.rgb*=mix(1.,(.86+.34*h_)*mix(1.20,.40,smoothstep(.66,1.,e_)),in_*aa_); }
      diffuseColor.rgb*=.86+.28*fn_(q_*vec3(300.,300.,140.)); }`).replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n{ float r_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); reflectedLight.indirectDiffuse+=diffuseColor.rgb*r_*.5*hemisphereLights[0].skyColor; }"); }; m.customProgramCacheKey = () => "fur"; return m; }, furMat = skinMat(0), koiMat = skinMat(1);
  // 雄ジカ（肩の高さ およそ 88 cm）。鳴くときの、首をのばして口先を上げた姿
  const deer = new THREE.Group(); deer.position.set(18, ground(18, -4.3) - .012, -4.3); deer.rotation.y = -2.35; scene.add(deer); const deerMouth = [18 + .93 * Math.sin(-2.35), ground(18, -4.3) + 1.32, -4.3 + .93 * Math.cos(-2.35)]; shape("tex/shika.bin", furMat).then(m => { m.castShadow = m.receiveShadow = true; deer.add(m); patch(m.material); renderer.shadowMap.needsUpdate = true; });
  // アカネズミ（頭と胴 およそ 10 cm）
  const mouse = new THREE.Group(); scene.add(mouse); shape("tex/nezumi.bin", furMat).then(m => { mouse.add(m); patch(m.material); });
  // スズムシ（体長 およそ 1.8 cm。広いはねを立てて鳴く。触角の中ほどは白い）
  let suzuMat; const suzu = new THREE.Group(), wings = []; { const bm = suzuMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .42 }); shape("tex/suzu.bin", bm).then(m => { suzu.add(m); patch(bm); }); const hold = new THREE.Group(); hold.position.set(0, .0062, .0026); hold.rotation.x = -.42; suzu.add(hold); const wm = thru(new THREE.MeshLambertMaterial({ map: tex("hane"), transparent: true, forceSinglePass: true, side: THREE.DoubleSide, depthWrite: false }), "1.25,1.05,.72", "hane");
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(1, 1, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) + .5, b = p.getY(i) + .5; p.setXYZ(i, s * (-.0017 + a * .0102), b * .0142, -.0022 * (2 * a - 1) ** 2 - .0010 * b * b + s * .0002); } g.computeVertexNormals(); const w = new THREE.Mesh(g, wm); w.renderOrder = 3; hold.add(w); wings.push(w); }
    suzu.position.set(SUZU[0], ground(...SUZU) + .0185, SUZU[1]); suzu.rotation.y = .25; scene.add(suzu); }
  const dotTex = () => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(.5, "#fff8"); g.addColorStop(1, "#fff0"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
  // コイ（全長 およそ 45 cm）と、水の中を流れる細かなちり
  const carp = new THREE.Group(); scene.add(carp); shape("tex/koi.bin", koiMat).then(m => { koiMat.userData.U.uSq.value.set(m.position.x, m.position.y, m.position.z, m.scale.x); m.frustumCulled = false; carp.add(m); patch(koiMat); });
  const moteN = mobile ? 70 : 120, mg = new THREE.BufferGeometry(), mp = new Float32Array(moteN * 3); for (let i = 0; i < moteN; i++) { const z = -7 + 13 * R(); mp.set([streamX(z) + (R() - .5) * 2.6, WATER_Y - .06 - R() * .85, z], i * 3); } mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: dotTex(), color: 0x9fc4b4, size: .013, transparent: true, opacity: .5, depthWrite: false })); motes.visible = false; scene.add(motes);
  const swim = t => { const f = t * .21, x = streamX(-1.85) + .04 + .50 * Math.cos(f), z = -1.86 + .36 * Math.sin(f); carp.position.set(x, Math.max(ground(x, z) + .13, WATER_Y - .31) + .015 * Math.sin(t * .7), z); carp.rotation.set(.05 * Math.sin(t * .37), Math.atan2(-.50 * Math.sin(f), .36 * Math.cos(f)), .05); koiMat.userData.U.uSk.value.y = t * 3.4; motes.position.z = .1 * Math.sin(t * .2); };
  // どんぐり（コナラ・長さ およそ 2 cm）。実と、うろこの重なったおわん
  const acornG = (() => { const L = (pts, f) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 14), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; };
    return mergeGeometries([L([[.0002, -.0112], [.0010, -.0102], [.0030, -.0086], [.0046, -.0050], [.0052, -.0005], [.0050, .0040], [.0042, .0062]], (x, y, z) => { const n = .85 + .15 * Math.sin(Math.atan2(z, x) * 9), t = .7 + .5 * sm(.006, -.009, y); return [.30 * n * t, .135 * n * t, .040 * n * t]; }), L([[.0050, .0030], [.0063, .0034], [.0066, .0052], [.0060, .0076], [.0040, .0094], [.0012, .0101], [.0009, .0125], [.0003, .0127]], (x, y, z) => { const n = .40 + .75 * Math.abs(Math.sin(Math.atan2(z, x) * 7 + y * 2600)); return [.105 * n, .070 * n, .040 * n]; })]); })(), acorn = new THREE.InstancedMesh(acornG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, side: THREE.DoubleSide }), 1), acorns = [acorn, new THREE.InstancedMesh(acornG, acorn.material, 1), new THREE.InstancedMesh(acornG, acorn.material, 1)]; for (const a of acorns) { a.setMatrixAt(0, new THREE.Matrix4()); a.frustumCulled = false; a.visible = false; scene.add(a); }
  { const im = new THREE.InstancedMesh(acornG, acorn.material, 60), m = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 60; i++) { const x = 1.6 + (R() - .5) * 4.4, z = 1.7 + (R() - .5) * 4.4; q.setFromEuler(new THREE.Euler(1.5 + R() * .3, R() * 6, 0)); m.compose(new V3(x, ground(x, z) + .012, z), q, new V3(1, 1, 1)); im.setMatrixAt(i, m); } scene.add(im); }
  // 蚊の通った道（細い線）
  const trailN = 90, trailP = new Float32Array(trailN * 3), trailG = new THREE.BufferGeometry(); trailG.setAttribute("position", new THREE.BufferAttribute(trailP, 3)); { const c = new Float32Array(trailN * 3); for (let i = 0; i < trailN; i++) { const k = i / trailN; c.set([.6 * k * k, .82 * k * k, .9 * k * k], i * 3); } trailG.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  const trail = new THREE.Line(trailG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); trail.frustumCulled = false; trail.visible = false; scene.add(trail);

  // 遠くの森：近くの木と同じ作りの木を並べて焼いた帯（tex/far.webp。上の段＝まばら、下の段＝密。明るさと抜け）。三重に立て、奥ほど、下ほど霧に沈める
  { const far = tex("far", false); far.wrapS = THREE.RepeatWrapping; far.anisotropy = 8;
    for (const [i, [r, h, rep, row, mist, turn]] of [[84, 17, 4, 1, .74, 5], [62, 15.5, 3, 1, .5, 8.3], [46, 14.5, 2, 0, .26, 3]].entries()) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: far }, F: { value: fogC }, k: { value: new V3(rep, row, mist) }, uK: skyU.uK },
        vertexShader: "varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: `uniform sampler2D map; uniform vec3 F,k; uniform float uK; varying vec2 q;
          void main(){ vec4 t=texture2D(map,vec2(q.x*k.x,(q.y*.985+.0075+1.-k.y)*.5)); float a=smoothstep(.12,.88,t.a)*smoothstep(1.,.97,q.y); if(a<.004) discard;
            vec3 c=mix(vec3(.0016,.0030,.0045),vec3(.0165,.0215,.0235),t.r*t.r)*(1.+uK*.8); float low=1.-smoothstep(.02,.62,q.y);
            gl_FragColor=vec4(mix(c,F*(1.1+uK*.5),clamp(k.z+(1.-k.z)*low*.72,0.,1.)),a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` })); m.position.y = h / 2 - 1; m.rotation.y = turn; m.renderOrder = i * .1 - .9; m.userData.far = 1; scene.add(m); } }

  // 低いもや：川ぞいとくぼ地に。地面の近くにうすく、ゆっくり流れる
  { const N = mobile ? 9 : 20, p = [], o = [], ix = []; for (let i = 0; i < N; i++) { const z = -26 + 46 * (i + R()) / N, st = R() < .62, x = st ? streamX(z) + (R() - .5) * 3 : 4 + 20 * R(), zz = st ? z : -.24 * x - 5 + 9 * R(), w_ = 3.2 + 4.5 * R(), h_ = .8 + .9 * R(), y = (st ? WATER_Y : ground(x, zz)) + h_ * .34; for (let k = 0; k < 4; k++) { p.push(x, y, zz); o.push((k % 2 - .5) * w_, ((k >> 1) - .5) * h_, R() * 0 + i * 3.7, 0); } const b = i * 4; ix.push(b, b + 1, b + 3, b, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aO", new THREE.Float32BufferAttribute(o, 4)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { uT: WIND.uTime, uK: skyU.uK },
      vertexShader: "attribute vec4 aO; uniform float uT; varying vec3 q; varying float a; void main(){ vec3 p=position; p.x+=sin(uT*.03+aO.z)*.8; p.z+=cos(uT*.023+aO.z*1.7)*.8; vec3 d=cameraPosition-p; vec2 r=normalize(vec2(d.z,-d.x)); p+=vec3(r.x*aO.x,aO.y,r.y*aO.x); q=vec3(sign(aO.x),sign(aO.y),aO.z); float D=length(d.xz); a=smoothstep(3.2,8.,D)*(1.-smoothstep(26.,40.,D)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
      fragmentShader: `varying vec3 q; varying float a; uniform float uT,uK; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
        void main(){ vec2 e=1.-q.xy*q.xy; float v=n(vec2(q.x*2.1+q.z+uT*.035,q.y*1.3+q.z*2.))*.6+n(vec2(q.x*5.+q.z*3.-uT*.05,q.y*3.))*.4; float k=a*e.x*e.x*e.y*e.y*smoothstep(.22,.85,v)*.30; if(k<.003) discard; gl_FragColor=vec4(vec3(.060,.076,.094)*(.8+uK*.9),k);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.renderOrder = 3; m.frustumCulled = false; m.userData.far = 1; scene.add(m); }

  // 音の波：音源からひろがる音が通ると、葉の縁と脈・樹皮のうね・草の脈が、その音の色に光る（実際の音速よりゆっくり描く）
  const WN = 6, waves = Array.from({ length: WN }, () => ({ p: new V3(), c: new THREE.Color(), t: 99, k: 0, v: 7, r0: 0 })), uWv = { value: waves.map(() => new THREE.Vector4(0, 0, 0, -99)) }, uWc = { value: waves.map(() => new V3()) }; let wi = 0;
  const wave = (p, color, k = 1, r0 = 0, v = 7) => { const q = waves[wi = (wi + 1) % WN]; q.p.set(...p); q.c.set(color); q.t = 0; q.k = k; q.r0 = r0; q.v = v; };
  const seen = new Set(), patch = m => { if (!m || seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return; seen.add(m); const key = m.customProgramCacheKey(), f = m.onBeforeCompile;
    m.onBeforeCompile = function (s, r) { f.call(this, s, r); s.uniforms.uWv = uWv; s.uniforms.uWc = uWc; s.uniforms.uUn = uUn; const a = "#include <opaque_fragment>"; if (!s.fragmentShader.includes(a)) return;
      s.fragmentShader = `uniform vec3 uUn; ${CAUS}\nuniform vec4 uWv[${WN}]; uniform vec3 uWc[${WN}]; ${s.fragmentShader.includes("float lin_") ? "" : "float lin_=0.;"}\n` + s.fragmentShader.replace(a, a + `
        gl_FragColor.rgb+=vec3(.0030,.0050,.0074);
        if(uUn.x>.5){ vec3 u_=cameraPosition-vViewPosition*mat3(viewMatrix); float h_=${(-WATER_Y).toFixed(2)}+u_.y; if(h_<0.){ float n_=.18+.82*max(0.,dot(normal,(viewMatrix*vec4(.25,.93,-.27,0.)).xyz)); gl_FragColor.rgb+=(diffuseColor.rgb+.012)*vec3(.62,1.,.84)*(.04+3.3*pow(caus_(u_.xz+h_*vec2(.27,-.29),uUn.y*.8),1.2))*n_*exp(h_*.8); } }
        { vec3 w_=cameraPosition-vViewPosition*mat3(viewMatrix), e_=vec3(0.); float on_=0.; for(int i=0;i<${WN};i++){ if(uWv[i].w<0.) continue; vec3 D_=uWv[i].xyz-w_; float d=length(D_), q=d-uWv[i].w; float b=smoothstep(1.9,0.,abs(q+.5))+.22*exp(min(q,0.)*.9)*step(q,0.); b*=(.16+1.05*max(0.,dot(normal,(viewMatrix*vec4(D_/max(d,1e-3),0.)).xyz)))*(.30+.70*smoothstep(.15,2.2,d)); e_+=uWc[i]*b; on_+=b; }
  if(on_>.003){ float l_=lin_;
          #ifdef USE_NORMALMAP
          l_+=smoothstep(.012,.15,1.-dot(normal,nonPerturbedNormal))*.85;
          #endif
          gl_FragColor.rgb+=e_*((diffuseColor.rgb*1.2+.002)*.36+(.055+.95*diffuseColor.rgb)*l_*1.35); } }`); const L0 = "#include <lights_fragment_begin>", ch = THREE.ShaderChunk.lights_fragment_begin; if (s.fragmentShader.includes(L0) && ch.includes("directionalLightShadow.shadowIntensity")) s.fragmentShader = s.fragmentShader.replace(L0, "float shK_; { vec2 s_=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz; shK_=min(smoothstep(.35,1.4,distance(s_,vec2(" + SUZU.map(v => v.toFixed(2)).join() + "))),.35+.65*smoothstep(1.2,3.6,distance(s_,vec2(18.,-4.4)))); }\n" + ch.replaceAll("directionalLightShadow.shadowIntensity", "directionalLightShadow.shadowIntensity*shK_")); };
    m.customProgramCacheKey = () => key + "wave"; m.needsUpdate = true; };

  scene.traverse(o => patch(o.material));

  let pr = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5), prMax = pr, ema = 16; const baseFov = () => innerWidth < innerHeight ? 70 : 56;
  const size = () => { renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; size(); addEventListener("resize", size);
  let bright = .5, under = false, zoom = 1;
  // 押したときに止まらないよう、隠れているものの準備も先に済ませる
  for (const x of [furMat, koiMat, suzuMat]) { const g = new THREE.BufferGeometry(); for (const k of ["position", "normal", "color"]) g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(9), 3)); patch(x); const d = new THREE.Mesh(g, x); d.castShadow = d.receiveShadow = true; d.position.y = -90; d.frustumCulled = false; scene.add(d); }
  const hid = [motes, trail, ...acorns], was = hid.map(o => o.visible); hid.forEach(o => { o.visible = true; }); motes.frustumCulled = trail.frustumCulled = false;
  const lit = [renderer.compileAsync(scene, camera), nearC()]; {   // 影の材質も同じように先に
    const sd = new THREE.Scene(), t4 = new THREE.WebGLRenderTarget(4, 4), has = new Set(), fg = scene.fog; scene.traverse(o => { if (!o.isMesh || !o.castShadow) return; const a = o.material, side = a.shadowSide ?? { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }[a.side], key = [a.uuid, !!o.isInstancedMesh, !!o.instanceColor].join(); if (has.has(key)) return; has.add(key); const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: a.map, alphaTest: a.alphaTest, side }), e = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, d, 1) : new THREE.Mesh(o.geometry, d); if (o.isInstancedMesh) e.instanceColor = o.instanceColor; sd.add(e); });
    scene.fog = null; renderer.setRenderTarget(t4); lit.push(renderer.compileAsync(sd, camera, scene)); renderer.setRenderTarget(null); scene.fog = fg; }

  let ov = 0; const gpu = () => new Promise(r => { const gl = renderer.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const f = () => { if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) return setTimeout(f, 6); gl.deleteSync(s); r(); }; setTimeout(f, 4); });
  const ready = Promise.all([texReady, ...lit]).then(async () => { for (const p of renderer.info.programs) { p.getUniforms(); p.getAttributes(); } renderer.shadowMap.needsUpdate = true; bakeNear(); size(); sky.position.copy(camera.position); const cu = []; scene.traverse(o => { if (o.frustumCulled) { cu.push(o); o.frustumCulled = false; } }); renderer.render(scene, camera); for (const o of cu) o.frustumCulled = true; hid.forEach((o, i) => { o.visible = was[i]; }); await gpu(); api.ok = true; }); const api = { ok: false, ready, tiny, wave, over(v) { if (v === ov) return; ov = v; scene.traverse(o => { if (o.userData.far) o.visible = !under && v < .15; }); if (!under) scene.fog.density = .021 - .014 * v; }, swim, renderer, scene, camera, deer, deerMouth, mouse, suzu, wings, acorns, trail, trailP, trailN, trailG, ear, water: wU, wind: WIND, MOON,
    setUnder(v) { under = v; scene.fog.color.copy(v ? deep : fogC); scene.fog.density = v ? .15 : .021; hemi.color.set(v ? 0x9fd6cc : 0x93a3b5); hemi.position.set(...(v ? [0, 1, .25] : [-.38, 1, .62])); uUn.value.x = v ? 1 : 0; sky.visible = !v; scene.traverse(o => { if (o.userData.far) o.visible = !v; }); motes.visible = v; renderer.setClearColor(deep); },
    frame(t, dt, ms, light, z) {
      bright += (light - bright) * Math.min(1, dt * 1.6); zoom += (z - zoom) * Math.min(1, dt * 3.2);
      hemi.intensity = (1.74 + bright * 1.20) * (under ? 1.34 : 1); moon.intensity = under ? 1.5 : 2.15 + bright * 1.5; renderer.toneMappingExposure = ((under ? 1.22 : 1.40) + bright * 1.0) * (1 - .46 * ov); uUn.value.y = t; wU.uK.value = skyU.uK.value = bright;
      const f = baseFov() / zoom; if (Math.abs(camera.fov - f) > .01) { camera.fov = f; camera.updateProjectionMatrix(); }
      skyU.skyTime.value = WIND.uTime.value = wU.uT.value = t; sky.position.copy(camera.position);
      camera.updateMatrixWorld(); waves.forEach((q, i) => { q.t += dt; const r = q.r0 + q.t * q.v, a = q.k * Math.max(0, 1 - q.t / 3.4) * Math.min(1, q.t * 6) / (1 + (r - q.r0) * .07); if (a <= .004) { uWv.value[i].w = -99; return; } uWv.value[i].set(q.p.x, q.p.y, q.p.z, r); uWc.value[i].set(q.c.r, q.c.g, q.c.b).multiplyScalar(a * (1.15 + 4.2 * ov)); });
      renderer.render(scene, camera);
      ema += (Math.min(ms, 80) - ema) * .05; if (ema > 24 && pr > .75) { pr = Math.max(.75, pr - .15); size(); ema = 17; } }, get pr() { return pr; } };
  return api;
}
