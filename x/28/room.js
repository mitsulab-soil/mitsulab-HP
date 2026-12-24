// 音の間 ── 月夜の板の間（2026-12-23 写実化）。© mitsulab. All rights reserved.
// 形は hallgeo.js（反りと太さのむらのある木組み・一枚ずつ傾いた床板・引き違いの障子）。部屋を満たす光は、光の道すじを追う計算（hall/pt/pt.c・自作）で先に求め、月と行灯を分けて持つ（data/hall/lf・lc・lw・light.bin）。
// 動くものは画面で計算する：障子に落ちる枝の影・桟の奥行き・床の映り（障子・柱・書・鳴っている音の光）・行灯の火・すきまから入る月の光。
// 質感の元：Poly Haven（CC0）Dark Wooden Planks・Rough Wood・Japanese Cedar Planks・White Plaster 02・Ninomaru Teien・Misty Pines。障子紙は自作。
import * as THREE from 'three';
import * as G from './hallgeo.js?v=1224a';
import { yomu } from './boot.js?v=1225a';
const { HW, H, Y, SH, COLS, ROWS } = G, A4 = 1 / 4;

// 床に映す書（近い三つ）と、鳴っている音の光（四つ）。app.js が毎こま入れる
export const FLOOR_U = { uWk: { value: [0, 1, 2].map(() => new THREE.Matrix4()) }, uWw: { value: new THREE.Vector3() }, uWl: { value: new THREE.Vector3() }, uW0: { value: null }, uW1: { value: null }, uW2: { value: null }, uAo: { value: new THREE.Vector4(0, 0, 0, 1.5) },
  uGp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 1.6, 0, .9)) }, uGc: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) } };
const px = (r, g, b, a = 255) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
for (const k of ['uW0', 'uW1', 'uW2']) FLOOR_U[k].value = px(0, 0, 0, 0);
export function setRoomHalf() { } export function setHallNiches() { }

const f = (x, n = 4) => Number(x).toFixed(n), v3 = a => `vec3(${a.map(x => f(x)).join(',')})`;
const MD = new THREE.Vector3(.86, .46, -.22).normalize(), pans = G.panels(), gp = pans.filter(p => p.s === G.GAP.wall && p.k === G.GAP.bay && !p.up);
const GAPZ = [gp[1].x1 - .012, gp[2].x0 + .012], OVER = gp[3].x0;   // 引いて開いた所（東の壁の沿う向き＝z）・奥の一枚と重なる所
export const MOON_DIR = MD;

// ---- どの材質でも使う式
const COMMON = /* glsl */`
#define HW ${f(HW, 1)}
#define HH ${f(H, 2)}
precision highp float; precision highp int;
uniform float uT, uMK, uAK, uOrtho; uniform vec3 uMoon, uAnd, uView; uniform sampler2D tShade, tAtlas, tLC; uniform vec2 uSway; uniform float uFl[8]; uniform sampler2D tCell; uniform float uCell; uniform vec2 uNg; uniform vec4 uCS;
float sat(float x){ return clamp(x,0.,1.); }
vec2 dl(vec2 a){ return a*a*vec2(1.,2.); }   // 先に計算した光（月・行灯）の詰め方をほどく
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), q=fract(p); q=q*q*(3.-2.*q); return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),q.x),q.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.1+3.7)*.125+vn(p*8.3+1.9)*.0625+.03; }
vec3 vdir(vec3 p){ return uOrtho>.5?uView:normalize(p-cameraPosition); }
float cov(float a,float b,float x,float w){ return max(0.,min(b,x+.5*w)-max(a,x-.5*w))/w; }
// 障子紙に外から届く月の光（遠い木の影・近い枝の影・軒の陰）。hall/paper.py と同じ式
float moonAt(int s,float S,float y){ float u=(S+HW)/25., v=clamp(y/HH,.004,.996); float r=float(3-s);
  float n=texture2D(tShade,vec2(u+uSway.x+.0006*sin(uT*.9+S*1.3+y*2.),(r+clamp(v+uSway.y,.004,.996))/3.)).g, w=texture2D(tShade,vec2(u+uSway.x*.25,(r+v)/3.)).r;
  float eave=1.-.62*smoothstep(5.4,7.,y+.12*sin(S*.4)), low=.66+.34*smoothstep(-.2,1.5,y);
  float side=s==1?.78*(.80+.20*smoothstep(-12.5,9.,S)):s==2?1.-.16*(S/HW)*(S/HW):.55*(1.-.22*smoothstep(-9.,12.,S));
  return side*eave*low*(.07+.93*(.34+.66*w)*(.20+.80*n)); }
// 部屋の壁の明るさを一度だけ描いた地図（4 段：西・北・東・南）を、鏡の向きへ延ばした線が当たる所で読む
vec3 ceilC(vec2 q){ vec2 l=texture2D(tLC,(q+HW)/25.).rg; l=dl(l); return ${v3([.21, .165, .125])}*(uMoon*uMK*l.r+uAnd*uAK*l.g); }
// 鳴っている音：障子紙ににじむ明かり（縦＝音の高さ。広がり＝音の強さと低さ。表は 96×20 点×四方で持ち、なめらかに読む）
vec3 cellC(float v){ return mix(mix(vec3(1.,.44,.13),vec3(1.,.70,.35),smoothstep(1.,9.,v)),vec3(.95,.92,.58),smoothstep(9.,18.,v)); }
vec3 cellR(float s,float u,float y){ float v=y<3.55?clamp((y-.515)/2.803,.05,1.)*9.:9.+clamp((y-3.826)/3.052,0.,.955)*11.; return cellC(v)*texture2D(tCell,vec2((u+HW)/25.,(s*20.+v)/80.)).r*1.15; }
vec3 cellE(vec3 p){ vec4 d=vec4(p.x+HW,p.z+HW,HW-p.x,HW-p.z),w=uCS/(1.+d*d*.10); return vec3(1.,.68,.40)*(w.x+w.y+w.z+w.w); }
vec3 wallR(float s,float u,float y,float lod){ float m=.6*exp2(lod)/320.; vec3 c=textureLod(tAtlas,vec2((u+HW)/25.,(s+clamp(y/HH,m,1.-m))*.25),lod).rgb; if(uCell>.5) c+=cellR(s,u,y); return c; }
vec3 roomR(vec3 p,vec3 r,float lod){ float sx=r.x<0.?-1.:1., sz=r.z<0.?-1.:1.; float tx=(sx*HW-p.x)/(sx*max(abs(r.x),1e-4)), tz=(sz*HW-p.z)/(sz*max(abs(r.z),1e-4)), t=min(tx,tz); vec3 h=p+r*t;
  if(h.y>HH-.05){ float k=(HH-.05-p.y)/max(r.y,1e-4); return ceilC((p+r*k).xz)*.8; } if(h.y<0.) return vec3(.006);
  float hx=clamp(p.x+r.x*tz,-60.,60.), hz=clamp(p.z+r.z*tx,-60.,60.), b=.02*exp2(lod)+.012, q=HW-abs(hx), w=smoothstep(-b,b,q);   // w：奥（z）の壁に当たる割合。角では、ぼけの幅だけ、となりの壁と混ぜる
  hx=clamp(hx,-HW+.03,HW-.03); hz=clamp(hz,-HW+.03,HW-.03); vec3 c=vec3(0.);
  if(w>0.) c+=w*wallR(r.z<0.?1.:3.,r.z<0.?hx:-hx,h.y,lod); if(w<1.) c+=(1.-w)*wallR(r.x<0.?0.:2.,r.x<0.?-hz:hz,h.y,lod); return c; }
float roomT(vec3 p,vec3 r){ return min((sign(r.x)*HW-p.x)/(sign(r.x)*max(abs(r.x),1e-4)),(sign(r.z)*HW-p.z)/(sign(r.z)*max(abs(r.z),1e-4))); }
// 障子のすきまから入る月の光（ふちは、月の大きさのぶんだけ、遠いほどやわらかい）
float beam(vec3 p){ float k=(HW-p.x)/${f(MD.x)}; vec3 q=p+${v3(MD.toArray())}*k; float e=.010+k*.011; float g=(smoothstep(${f(GAPZ[0])}-e,${f(GAPZ[0])}+e,q.z)-smoothstep(${f(GAPZ[1])}-e,${f(GAPZ[1])}+e,q.z))*(smoothstep(${f(Y.sill)}-e,${f(Y.sill)}+e,q.y)-smoothstep(${f(Y.kamoi)}-e,${f(Y.kamoi)}+e,q.y));
  if(g<.001) return 0.; vec2 o=vec2(q.z*.9+k*.13,q.y*.8-k*.10); float lf=smoothstep(.34,.62,fbm(o*2.6+uSway*30.)*1.05); return g*mix(1.,lf,.72); }
`;
const VTX = 'varying vec3 vWp; varying vec3 vN; varying vec2 vUv; void main(){ vWp=(modelMatrix*vec4(position,1.)).xyz; vN=normalize(mat3(modelMatrix)*normal); vUv=uv; gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.); }';
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const LAMP = /* glsl */`uniform vec4 uLp[8]; vec3 lampDir(vec3 p){ vec3 a=vec3(0.,1e-4,0.); for(int i=0;i<8;i++){ vec3 d=uLp[i].xyz-p; float r=dot(d,d); a+=d/(r*r+.02); } return normalize(a); }
float lampF(vec3 p){ float a=1e-4,b=1e-4; for(int i=0;i<8;i++){ vec3 d=uLp[i].xyz-p; float r=1./(dot(d,d)*dot(d,d)+.02); a+=r*uFl[i]; b+=r; } return a/b; }`;
const PERT = `vec3 pert(vec3 N,vec3 p,vec2 uv,vec2 m){ vec3 a=dFdx(p),b=dFdy(p); vec2 c=dFdx(uv),d=dFdy(uv); vec3 q=cross(b,N),r=cross(N,a); vec3 T=q*c.x+r*d.x,B=q*c.y+r*d.y; float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); return normalize(N+(T*m.x+B*m.y)*k); }`;

let ROOM = null;
export async function loadRoomTextures(R, mobile) {
  const D = './data/hall/', U = ROOM?.U, aniso = Math.min(mobile ? 4 : 12, R.capabilities.getMaxAnisotropy());
  const ua = navigator.userAgent, BM = typeof createImageBitmap === 'function' && !(/^((?!chrome|android).)*safari/i.test(ua) && +(ua.match(/Version\/(\d+)/)?.[1] || 0) < 17), tl = new THREE.TextureLoader();   // 古い iPhone（iOS 16 まで）では、画の上下を先に返せないので、ふつうの読み方で
  const one = async (name, key, { srgb = false, wrap = true, an = 1, mip = true } = {}) => {
    let t; try { if (!BM) throw 0; const r = await fetch(D + name); if (!r.ok) throw r.status; t = new THREE.Texture(await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; } catch { t = await tl.loadAsync(D + name); }
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; t.generateMipmaps = mip; if (!mip) t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return [key, t];
  };
  const s = mobile ? '1k' : '', L = await Promise.all([one('lf.webp', 'tLF', { wrap: false, mip: false }), one('lc.webp', 'tLC', { wrap: false, mip: false }), one('lw.webp', 'tLW', { wrap: false, mip: false }), one(`shade${s}.webp`, 'tShade', { wrap: false }),
    one(`floor_c${s}.webp`, 'tFc', { srgb: true, an: aniso }), one(`floor_n${s}.webp`, 'tFn', { an: aniso }), one('wood_c.webp', 'tWd', { srgb: true, an: 4 }), one('wood_n.webp', 'tWn', { an: 4 }), one('cedar_c.webp', 'tCd', { srgb: true, an: 4 }), one('plaster_c.webp', 'tPl', { srgb: true, an: 4 }), one('plaster_n.webp', 'tPn', { an: 4 }), one('washi.webp', 'tWs', { an: 2 }), one('garden.webp', 'tGd', { srgb: true, wrap: false }),
    yomu(D + 'light.bin', 'arrayBuffer').then(b => ['light', new Uint8Array(b)])]);
  return Object.fromEntries(L);
}

export function buildRoom(id, { mobile, tex, renderer }) {
  if (ROOM && !tex) return ROOM; if (ROOM && tex) { ROOM.dress(tex); return ROOM; }
  const g = new THREE.Group(); g.name = 'room-hall'; const bk = px(0, 0, 0), wh = px(255, 255, 255), md = px(128, 128, 200), lm = px(120, 60, 0);
  const lamp = G.ANDON.map(([x, z]) => new THREE.Vector4(x, .36, z, 1));
  const atlas = new THREE.WebGLRenderTarget(mobile ? 512 : 1024, mobile ? 640 : 1280, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  const cells = new Uint8Array(96 * 80), cellF = new Float32Array(96 * 80), cellOn = new Uint8Array(96 * 80), cellT = new THREE.DataTexture(cells, 96, 80, THREE.RedFormat); cellT.minFilter = cellT.magFilter = THREE.LinearFilter; cellT.needsUpdate = true;   // 障子紙の明かり（96 列×20 段×四方）
  const U = { tCell: { value: cellT }, uCell: { value: 0 }, uNg: { value: new THREE.Vector2(2, .4) }, uCS: { value: new THREE.Vector4() }, uT: { value: 0 }, uMK: { value: 1.12 }, uAK: { value: 1 }, uOrtho: { value: 0 }, uView: { value: new THREE.Vector3(0, 0, -1) }, uMoon: { value: new THREE.Vector3(.60, .79, 1) }, uAnd: { value: new THREE.Vector3(1, .56, .235) }, uSway: { value: new THREE.Vector2() }, uFl: { value: new Float32Array(8).fill(1) }, uLp: { value: lamp },
    tShade: { value: wh }, tAtlas: { value: atlas.texture }, tLF: { value: lm }, tLC: { value: lm }, tLW: { value: lm }, tFc: { value: px(70, 58, 48) }, tFn: { value: md }, tWd: { value: px(90, 84, 78) }, tWn: { value: md }, tCd: { value: px(150, 120, 100) }, tPl: { value: px(190, 184, 172) }, tPn: { value: md }, tWs: { value: px(188, 188, 188) }, tGd: { value: px(20, 26, 34) } };
  const mat = (vs, fs, extra = {}, opt = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...extra }, vertexShader: vs, fragmentShader: COMMON + fs, ...opt });
  const geo = (d, at = {}) => { const q = new THREE.BufferGeometry(); q.setIndex(new THREE.BufferAttribute(d.idx, 1)); q.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); q.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3)); q.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2)); for (const k in at) q.setAttribute(k, at[k]); return q; };
  const add = (m, atl = true) => { m.frustumCulled = false; m.matrixAutoUpdate = false; if (atl) m.layers.enable(1); g.add(m); return m; };

  // ---- 木組みと障子の枠
  const M = G.members(), F = G.frames(false), lightA = (n, k) => { const a = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = k[0]; a[i * 2 + 1] = k[1]; } return new THREE.BufferAttribute(a, 2, true); };
  const VW = `attribute vec2 aL; attribute float aT; varying vec3 vWp,vN,vD; varying vec2 vUv,vL; varying float vT,vF; uniform float uFl[8]; ${LAMP.replace('uniform vec4', 'uniform vec4')} void main(){ vWp=position; vN=normal; vUv=uv; vL=aL; vT=aT; vD=lampDir(position); vF=lampF(position); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
  const wood = (tint, sc, rlo, rhi, bump) => mat(VW, /* glsl */`uniform sampler2D tWd,tWn; varying vec3 vWp,vN,vD; varying vec2 vUv,vL; varying float vT,vF; ${PERT}
    void main(){ vec2 uv=vec2(vUv.y,vUv.x)*${f(sc)}; vec3 V=vdir(vWp), N=normalize(vN); vec3 c=texture2D(tWd,uv).rgb*${v3(tint)}*(.78+.44*vT); vec3 nr=texture2D(tWn,uv).rgb; vec3 n=pert(N,vWp,uv,(nr.xy*2.-1.)*${f(bump)});
      float soot=.62+.38*smoothstep(.34,.66,fbm(vUv*vec2(.8,2.)+vT*9.)); c*=soot*mix(1.,1.45,smoothstep(3.6,7.4,vWp.y));
      vec2 L=dl(vL); L.r+=.010*smoothstep(3.,7.,vWp.y); vec3 dm=normalize(vec3(0.,4.6,0.)-vWp); float bm=1.+.9*(dot(n,dm)-dot(N,dm)), ba=1.+1.1*(dot(n,vD)-dot(N,vD)); vec3 E=uMoon*uMK*L.r*max(bm,.2)+uAnd*uAK*vF*L.g*max(ba,.15);
      float ro=clamp(mix(${f(rlo)},${f(rhi)},smoothstep(.45,.95,nr.b))+.10*(fbm(vUv*vec2(1.7,6.))-.5),.18,.95); float nv=sat(-dot(n,V)); vec3 r=reflect(V,n); vec3 rf=roomR(vWp+N*.02,r,clamp(1.5+5.*ro,0.,6.)); float occ=sat(max(L.r,L.g)*3.4+.10);
      float Fr=.04+.96*pow(1.-nv,5.)*(1.-ro)*(1.-ro*.5); vec3 o=c*E+rf*Fr*occ;
      { vec3 hv=normalize(vD-V); float a=ro*ro, nh=sat(dot(n,hv)), d=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)); o+=uAnd*uAK*vF*L.g*d*.05*sat(dot(n,vD)); }
      gl_FragColor=vec4(o,1.); ${END} }`, {});
  const mg = geo(M, { aL: lightA(M.pos.length / 3, [120, 60]), aT: new THREE.BufferAttribute(M.tone, 1) }), fg = geo(F, { aL: lightA(F.pos.length / 3, [120, 60]), aT: new THREE.BufferAttribute(F.tone, 1) });
  add(new THREE.Mesh(mg, wood([.44, .37, .31], 1 / 1.15, .42, .78, .55))); add(new THREE.Mesh(fg, wood([.43, .345, .275], 1 / .7, .45, .7, .3)));

  // ---- 壁ごとの板を一つの形にまとめる
  const quads = () => { const P = [], N = [], T = [], X = [], I = []; return { P, N, T, X, I, put(s, x0, x1, y0, y1, d, ex = () => [0, 0, 0, 0], lean = 0, y00 = y0) { const b = P.length / 3; for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { P.push(...G.toWorld[s](x + lean * (y - y00), y, d)); N.push(...G.dirWorld[s][1]); T.push(x + lean * (y - y00), y); X.push(...ex(x, y)); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }, geo(n) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); q.setAttribute('aX', new THREE.Float32BufferAttribute(X, 4)); q.setIndex(I); return q; } }; };
  // 漆喰
  { const q = quads(); for (let s = 0; s < 4; s++) { const e = [-HW, ...G.PILLARS[s], HW]; q.put(s, -HW, HW, Y.top1 - .02, Y.crown + .02, 0, () => [s, 0, 0, 0]); if (!s) q.put(0, -HW, HW, Y.up0 - .02, Y.up1 + .02, 0, () => [0, 0, 0, 0]); for (const k of G.PLASTER[s]) q.put(s, e[k], e[k + 1], 0, Y.kamoi + .02, 0, () => [s, 0, 0, 0]); }
    add(new THREE.Mesh(q.geo(), mat('attribute vec4 aX; varying vec3 vWp,vN; varying vec2 vUv; varying float vS; void main(){ vWp=position; vN=normal; vUv=uv; vS=aX.x; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`uniform sampler2D tPl,tPn,tLW; varying vec3 vWp,vN; varying vec2 vUv; varying float vS; ${LAMP} ${PERT}
      void main(){ vec2 uv=(vUv+vec2(vS*3.7,0.))/2.6; vec3 N=vN, c=texture2D(tPl,uv).rgb; c*=mix(1.,.80,smoothstep(.36,.70,fbm(vUv*.55+vS*5.)))*vec3(1.,.985,.955); float wear=1.-.22*smoothstep(1.1,.0,vUv.y)*fbm(vUv*vec2(2.2,3.)); c*=wear;
        vec2 L=texture2D(tLW,vec2((vUv.x+HW)/25.,(vS+clamp(vUv.y/HH,.002,.998))*.25)).rg; L=dl(L); vec3 n=pert(N,vWp,uv,(texture2D(tPn,uv).rg*2.-1.)*.55); float und=.004*(sin(vUv.x*2.1+vUv.y*.7)+.6*sin(vUv.x*4.7+vUv.y*3.1));
        vec3 dm=normalize(vec3(0.,5.,0.)-vWp), da=lampDir(vWp); float bm=1.+.8*(dot(n,dm)-dot(N,dm)), ba=1.+.95*(dot(n,da)-dot(N,da))/max(.25,dot(N,da)+.2);
        gl_FragColor=vec4(c*(uMoon*uMK*L.r*max(bm,.2)+uAnd*uAK*lampF(vWp)*L.g*clamp(ba,.35,1.9)+cellE(vWp)*.6),1.); ${END} }`))); }
  // 障子紙と桟（桟は式で描く：手前の面と、光を受ける側面の奥行きまで）
  { const q = quads(), q2 = [], q3 = []; for (const p of pans) { const w = p.x1 - p.x0, x0 = p.x0 + SH.st, x1 = p.x1 - SH.st, y0 = p.y0 + (p.up ? SH.bot : SH.koshi), y1 = p.y1 - SH.top, over = p === gp[2] ? 1 : 0; q.put(p.s, x0, x1, y0, y1, p.d + .001, (x, y) => [x - x0, y - y0, x1 - x0, y1 - y0], p.lean, p.y0); const ny = p.up ? SH.nyU : SH.nyL, c0 = Math.min(92, Math.round((x0 + HW) / 25 * 96)), r0 = p.up ? 9 : 0; for (let i = 0; i < 4; i++) { q2.push(p.s, p.tone, ny, over); q3.push(c0, r0); } for (let i = 0; i < 4; i++) for (let j = 0; j < ny; j++) cellOn[(p.s * 20 + r0 + j) * 96 + c0 + i] = 1; }
    const a = q.geo(); a.setAttribute('aP', new THREE.Float32BufferAttribute(q2, 4)); a.setAttribute('aC', new THREE.Float32BufferAttribute(q3, 2));
    add(new THREE.Mesh(a, mat('attribute vec4 aX,aP; attribute vec2 aC; varying vec3 vWp,vN; varying vec2 vUv,vC; varying vec4 vX,vP; void main(){ vWp=position; vN=normal; vUv=uv; vX=aX; vP=aP; vC=aC; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`uniform sampler2D tWs,tLW,tWd; varying vec3 vWp,vN; varying vec2 vUv,vC; varying vec4 vX,vP; ${LAMP}
      void main(){ vec3 V=vdir(vWp), I=vN; int s=int(vP.x+.5); vec3 al=s==1?vec3(1,0,0):s==2?vec3(0,0,1):s==3?vec3(-1,0,0):vec3(0,0,-1); float vn_=max(-dot(V,I),.06); vec2 q=vX.xy, fw=max(fwidth(q),vec2(1e-5)), cell=vec2(vX.z/${f(SH.nx, 1)},vX.w/vP.z);
        vec2 par=vec2(dot(V,al),V.y)/vn_*${f(SH.kd)}; par=clamp(par,-cell*.42,cell*.42); vec2 z=mod(q+cell*.5,cell)-cell*.5, h=vec2(${f(SH.kw / 2, 5)});
        vec2 hi=h+max(par,0.), lo=-h+min(par,0.), fh=h+par, fl=-h+par; vec2 all=vec2(cov(lo.x,hi.x,z.x,fw.x),cov(lo.y,hi.y,z.y,fw.y)), fr=vec2(cov(fl.x,fh.x,z.x,fw.x),cov(fl.y,fh.y,z.y,fw.y)); all=min(all,1.); float C=1.-(1.-all.x)*(1.-all.y), Fr=1.-(1.-min(fr.x,1.))*(1.-min(fr.y,1.));
        vec2 id=floor(q/cell); float sheet=.965+.07*hash(vec2(floor(id.y*.5),vP.y*91.)); float ws=texture2D(tWs,vUv/vec2(1.55,1.55)+vP.y*7.).r; ws=1.+(ws/.503-1.)*.55; float age=.93+.12*fbm(vUv*vec2(.7,.9)+float(s)*4.);
        float m=moonAt(s,vUv.x,vUv.y)*vP.y*sheet*ws*age; vec3 pap=uMoon*uMK*m;
        if(vP.w>.5){ float k=smoothstep(${f(OVER)}-.02,${f(OVER)}+.05,vWp.z); vec2 z2=abs(mod(q+vec2(.21,.02)+cell*.5,cell)-cell*.5); float b=max(smoothstep(.030,.0,z2.x),smoothstep(.030,.0,z2.y)); pap*=mix(1.,.46*(1.-.55*b),k); }
        vec2 L=texture2D(tLW,vec2((vUv.x+HW)/25.,(vP.x+clamp(vUv.y/HH,.002,.998))*.25)).rg; L=dl(L); float lf=lampF(vWp); pap+=vec3(.70,.69,.66)*(uMoon*uMK*L.r+uAnd*uAK*lf*L.g)*ws; vec2 ed=min(q,vX.zw-q); pap*=1.-.20*exp(-min(ed.x,ed.y)/.014);
        if(uCell>.5){ float row=clamp(vC.y+q.y/cell.y,.6,19.4); vec2 cu=vec2(vC.x+q.x/cell.x,float(s)*20.+row); float e=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*vec2(1.6,1.); e+=texture2D(tCell,vec2(cu.x+o.x,clamp(cu.y+o.y,float(s)*20.+.5,float(s)*20.+19.5))/vec2(96.,80.)).r*.25; }
          e*=.72+.56*fbm(vUv*1.7+vec2(float(s)*5.,uT*.05)); pap=pap*(1.-uNg.y*min(e,1.))+(cellC(row)*e*uNg.x+vec3(1.,.72,.46)*uCS[s]*.35)*(.5+.5*sheet)*ws; }
        vec3 wd=texture2D(tWd,vUv.yx*1.6).rgb*vec3(.40,.325,.26); vec3 front=wd*(uMoon*uMK*L.r+uAnd*uAK*lf*L.g), side=wd*(uMoon*uMK*m*.55+uAnd*uAK*lf*L.g*.6); if(uCell>.5){ front+=wd*cellE(vWp)*.5; side+=wd*cellR(float(s),vUv.x,vUv.y)*.7; }
        vec3 o=mix(pap,mix(side,front,C>1e-4?sat(Fr/C):0.),C); gl_FragColor=vec4(o,1.); ${END} }`))); }
  // すきまの向こうの夜の庭（遠いので、見る向きだけで読む）
  { const q = quads(); q.put(2, GAPZ[0] - .06, GAPZ[1] + .06, Y.sill - .02, Y.kamoi + .02, .004); add(new THREE.Mesh(q.geo(), mat(VTX, /* glsl */`uniform sampler2D tGd; varying vec3 vWp,vN; varying vec2 vUv; void main(){ vec3 V=vdir(vWp); vec2 u=vec2(.5+atan(V.z,max(V.x,1e-3))/1.688+uSway.x*.6,(asin(clamp(V.y,-1.,1.))+.562)/1.181); vec3 c=texture2D(tGd,vec2(clamp(1.-abs(1.-mod(u.x,2.)),.002,.998),clamp(u.y,.002,.998))).rgb; gl_FragColor=vec4(c*uMK*1.15,1.); ${END} }`))); }

  // ---- 床：一枚ずつ傾きのちがう古い板。映りは、障子・柱・天井（部屋の地図）と、墨の書・鳴っている音の光
  const b = G.boards(), dt = (a, w, h) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const swap = a => { const o = new Float32Array(a.length); for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) o.set(a.subarray((c * ROWS + r) * 4, (c * ROWS + r) * 4 + 4), (r * COLS + c) * 4); return o; };
  const floorM = mat(VTX, /* glsl */`uniform sampler2D tC,tA,tQ,tFc,tFn,tLF; uniform mat4 uWk[3]; uniform vec3 uWw,uWl; uniform sampler2D uW0,uW1,uW2; uniform vec4 uGp[4],uAo; uniform vec3 uGc[4]; varying vec3 vWp,vN; varying vec2 vUv; ${LAMP}
    float inkR(sampler2D m,mat4 M,vec3 p,vec3 r,float ld,out float d){ vec3 o=(M*vec4(p,1.)).xyz,q=(M*vec4(r,0.)).xyz; d=-o.z/(abs(q.z)<1e-5?1e-5:q.z); if(d<0.) return 0.; vec2 uv=o.xy+q.xy*d; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return 0.; float l=ld+log2(1.+d*1.6); return smoothstep(.22,.62,textureLod(m,uv,l).r); }
    void main(){ vec3 V=vdir(vWp); vec2 X=vWp.xz,gX=dFdx(X),gY=dFdy(X); int c=int(clamp(floor((X.x+HW)/${f(25 / COLS, 6)}),0.,${COLS - 1}.)); vec4 C=texelFetch(tC,ivec2(c,0),0); if(X.x<C.x&&c>0){ c--; C=texelFetch(tC,ivec2(c,0),0); } else if(X.x>C.y&&c<${COLS - 1}){ c++; C=texelFetch(tC,ivec2(c,0),0); }
      float Ln=C.z,zz=X.y+HW+C.w,ri=floor(zz/Ln),lz=zz-ri*Ln; ivec2 id=ivec2(c,int(min(ri,${ROWS - 1}.))); vec4 A=texelFetch(tA,id,0),Q=texelFetch(tQ,id,0); float w=C.y-C.x,u=(X.x-C.x)/w,sg=A.w>.5?1.:-1.,vv=A.w>.5?u:1.-u;
      vec2 uf=vec2(lz/2.+Q.y,1.-(Q.z+clamp(vv,0.,1.)*.96+.02)/6.),ga=vec2(gX.y/2.,-sg*gX.x/w*.16),gb=vec2(gY.y/2.,-sg*gY.x/w*.16); vec3 al=textureGrad(tFc,uf,ga,gb).rgb*${v3([1.32 / 1.63, 1.08 / 1.63, .86 / 1.63])}*Q.x; vec3 nr=textureGrad(tFn,uf,ga,gb).rgb;
      float dirt=smoothstep(.36,.68,fbm(X*.33+3.)); al*=mix(1.,.60,dirt); float dist=length(vWp-cameraPosition),q=2.*u-1.; vec2 fw=max(fwidth(X),vec2(1e-4)); float gd=min(u,1.-u)*w,ge=min(lz,Ln-lz); float gap=max(cov(-.0019,.0019,gd,fw.x),cov(-.0017,.0017,ge,fw.y)),bev=max(cov(-.010,.010,gd,fw.x),cov(-.009,.009,ge,fw.y));
      vec3 n=normalize(vec3(-(A.x+.2*A.z*q)-.0035*(vn(X*vec2(2.3,.8))-.5)*2.+sg*(nr.y-.5)*.16+sign(u-.5)*bev*.10,1.,-A.y-.0030*(vn(X.yx*vec2(.9,2.1)+9.)-.5)*2.-(nr.x-.5)*.12+sign(lz-Ln*.5)*bev*.06));
      float ro=mix(.17,.44,smoothstep(.35,.85,nr.b))+.10*(fbm(X*1.1)-.45)+.05*(Q.w-.5)+.08*dirt; ro=clamp(ro,.10,.7); float ct=sat(-dot(V,n)); vec2 L=texture2D(tLF,vec2((X.x+HW)/25.,1.-(X.y+HW)/25.)).rg; L=dl(L); float lf=lampF(vWp+vec3(0.,.1,0.));
      vec3 E=uMoon*uMK*L.r+uAnd*uAK*lf*L.g; float bmL=beam(vWp); E+=vec3(.50,.80,1.30)*uMK*bmL*${f(2.5)}; if(uCell>.5) E+=cellE(vWp); vec3 o=al*E;
      // 映り：板の面の荒れのぶん、縦に長くのびる
      vec3 hd=normalize(vec3(V.x,1e-5,V.z)); float al2=ro*ro; vec3 rf=vec3(0.),R1; float ws=0.; vec3 n1=normalize(mix(vec3(0,1,0),n,.8)); for(int i=0;i<${mobile ? 3 : 5};i++){ float k=float(i)-${mobile ? '1.' : '2.'}, e=k*${mobile ? '.95' : '.62'}; vec3 m=normalize(n1+hd*e*al2*.95); vec3 r=reflect(V,m); r.y=max(r.y,.004); r=normalize(r); float wt=exp(-e*e*.9),t=roomT(vWp,r); rf+=roomR(vWp,r,clamp(log2(max(1.,t*al2*${mobile ? '10.' : '20.'})),0.,5.5))*wt; ws+=wt; if(i==${mobile ? 1 : 2}) R1=r; } rf/=ws;
      vec3 gl=vec3(0.); for(int i=0;i<4;i++){ vec3 g_=uGp[i].xyz-vWp; float tt=max(dot(g_,R1),0.),qq=length(g_-R1*tt),s_=uGp[i].w; gl+=uGc[i]*(exp(-qq*qq/(s_*s_))*.5+.05*exp(-qq*.8)); float e=length(vWp.xz-uGp[i].xz); o+=al*uGc[i]*.40*exp(-e*e*.3); }
      { float a=1.; for(int i=0;i<8;i++){ vec3 g_=uLp[i].xyz-vWp; if(abs(g_.x)+abs(g_.z)>9.) continue; float tt=max(dot(g_,R1),0.); vec3 d_=g_-R1*tt; float hs=.10+tt*al2*.35, vs=.17+tt*al2*1.3; float hq=length(d_.xz)/hs, vq=d_.y/vs; gl+=uAnd*uAK*uFl[i]*exp(-hq*hq-vq*vq)*1.5*(.10*.17)/(hs*vs)*step(.0,tt); } }
      rf+=gl; float d0,a; a=inkR(uW0,uWk[0],vWp,R1,uWl.x,d0)*uWw.x; rf*=1.-.90*a; a=inkR(uW1,uWk[1],vWp,R1,uWl.y,d0)*uWw.y; rf*=1.-.90*a; a=inkR(uW2,uWk[2],vWp,R1,uWl.z,d0)*uWw.z; rf*=1.-.90*a;
      if(uAo.z>.01){   // 碧：足もとの陰と、板に映る姿（服の幅と色をなぞり、上ほどぼける）
        vec2 e=uAo.xy-X; float r2=dot(e,e); o*=1.-uAo.z*(.55*exp(-r2/.022)+.30*exp(-r2/.20)); float hl=max(length(R1.xz),1e-4), tt=dot(e,R1.xz/hl), h=tt*R1.y/hl/uAo.w, b_=.012+max(tt,0.)*al2*.55;
        if(tt>0.&&h<1.4){ float sd=length(e-R1.xz/hl*tt), wd=h<.13?.075:h<.70?mix(.235,.125,(h-.13)/.57):h<.80?mix(.125,.06,(h-.70)/.10):.105, k=(1.-smoothstep(wd-b_,wd+b_,sd))*(1.-smoothstep(1.-b_*2.,1.+b_*2.,h))*uAo.z;
          vec2 L0=dl(texture2D(tLF,vec2((uAo.x+HW)/25.,1.-(uAo.y+HW)/25.)).rg); vec3 co=mix(vec3(.015),mix(vec3(.02,.20,.19),vec3(.62,.62,.60),smoothstep(.18,.36,h)),smoothstep(.10,.15,h)); co=mix(co,vec3(.012,.085,.085),smoothstep(.69,.73,h)); co=mix(co,vec3(.03,.24,.20),smoothstep(.83,.87,h)); rf=mix(rf,co*(uMoon*uMK*L0.r*1.2+uAnd*uAK*L0.g),k*.92); } }
      float Fr=.045+.955*pow(1.-ct,5.)*(1.-ro*.75); o=o*(1.-Fr)+rf*Fr*1.0; o*=1.-.86*gap; gl_FragColor=vec4(o,1.); ${END} }`, { ...FLOOR_U, tC: { value: dt(b.C, COLS, 1) }, tA: { value: dt(swap(b.A), COLS, ROWS) }, tQ: { value: dt(swap(b.Q), COLS, ROWS) } });
  { const q = new THREE.PlaneGeometry(25, 25); q.rotateX(-Math.PI / 2); add(new THREE.Mesh(q, floorM), false); }
  // ---- 天井板：梁から梁へ渡した杉。幅・木目・色・すすけ方を、一枚ずつ変える
  { const q = new THREE.PlaneGeometry(25, 25), bz = [-HW, ...G.BEAMS.map(b => b[0]), HW]; q.rotateX(Math.PI / 2); q.translate(0, H - .004, 0); add(new THREE.Mesh(q, mat(VTX, /* glsl */`uniform sampler2D tCd; varying vec3 vWp,vN; varying vec2 vUv;
      float seam(float i,float b){ return i*.36+(hash(vec2(i,b*3.1+1.7))-.5)*.20; }
      void main(){ vec2 X=vWp.xz+HW,gX=dFdx(X),gY=dFdy(X); float b=${bz.slice(1, -1).map(z => `step(${f(z)},vWp.z)`).join('+')}; float i=floor(X.x/.36); if(X.x<seam(i,b)) i-=1.; else if(X.x>=seam(i+1.,b)) i+=1.;
        float s0=seam(i,b),w=seam(i+1.,b)-s0,x=X.x-s0,h=hash(vec2(i,b)+.5),h2=hash(vec2(i+31.,b*7.)+.5),h3=hash(vec2(b*5.+2.,i)+.5),sg=h3<.5?-1.:1.; float d=min(x,w-x),fw=max(abs(gX.x)+abs(gY.x),1e-5);
        vec2 kk=vec2(.86/14./.42,sg/5.1),uv=vec2((floor(h*14.)+.07)/14.,h2)+vec2(x,X.y)*kk; vec3 al=textureGrad(tCd,uv,gX*kk,gY*kk).rgb*vec3(.69,.605,.52); float lm=dot(al,vec3(.33)); al=mix(vec3(lm)*vec3(1.05,.99,.93),al,.65+.7*h3);
        al*=(.72+.56*h2)*mix(.74,1.06,smoothstep(.30,.66,fbm(vec2(X.x*1.3+h*20.,X.y*.32+h2*9.))))*(.78+.22*smoothstep(.34,.68,fbm(X*.45)));
        float gap=1.-smoothstep(.0025,.0025+max(fw,.004),d); al*=1.-.80*gap*min(1.,.006/fw); al*=.86+.14*smoothstep(0.,.045,d);
        vec2 L=texture2D(tLC,X/25.).rg; L=dl(L); L.r+=.006; gl_FragColor=vec4(al*(uMoon*uMK*L.r+uAnd*uAK*L.g+cellE(vWp)*.7),1.); ${END} }`)), false); }

  // ---- 行灯：黒い漆の枠と紙。火は、わずかに揺れる
  { const P = [], N = [], I = [], P2 = [], N2 = [], I2 = [], K = [], box = (PP, NN, II, c, h, i) => { const [x, z, r] = G.ANDON[i], cs = Math.cos(r), sn = Math.sin(r); for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const b0 = PP.length / 3, u = (ax + 1) % 3, v = (ax + 2) % 3; for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [...c]; p[ax] += sg * h[ax]; p[u] += a * h[u]; p[v] += d * h[v]; PP.push(x + p[0] * cs + p[2] * sn, p[1], z - p[0] * sn + p[2] * cs); const n = [0, 0, 0]; n[ax] = sg; NN.push(n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs); if (II === I2) K.push(i, p[1], a * h[u], d); } if (sg > 0) II.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); else II.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2); } };
    const w = .125, h = .60; G.ANDON.forEach((_, i) => { for (const x of [-w, w]) for (const z of [-w, w]) box(P, N, I, [x, h / 2, z], [.008, h / 2, .008], i); for (const y of [.10, h - .006]) for (const s of [-w, w]) { box(P, N, I, [0, y, s], [w, .007, .007], i); box(P, N, I, [s, y, 0], [.007, .007, w], i); } box(P, N, I, [0, .035, 0], [w + .02, .012, w + .02], i); for (const y of [.27, .435]) for (const s of [-w, w]) { box(P, N, I, [0, y, s], [w, .003, .003], i); box(P, N, I, [s, y, 0], [.003, .003, w], i); } box(P2, N2, I2, [0, .345, 0], [w - .004, .24, w - .004], i); });
    const mk = (P, N, I) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); q.setIndex(I); return q; };
    add(new THREE.Mesh(mk(P, N, I), mat(VTX, /* glsl */`varying vec3 vWp,vN; varying vec2 vUv; void main(){ vec3 V=vdir(vWp),N=normalize(vN),r=reflect(V,N); float F=.05+.95*pow(1.-sat(-dot(V,N)),5.); gl_FragColor=vec4(vec3(.010,.008,.007)*uMK+roomR(vWp,r,3.)*F*.8+uAnd*uAK*.012,1.); ${END} }`)));
    const q = mk(P2, N2, I2); q.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); add(new THREE.Mesh(q, mat('attribute vec4 aK; varying vec4 vK; varying vec3 vWp,vN; void main(){ vWp=position; vN=normal; vK=aK; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`uniform sampler2D tWs; varying vec4 vK; varying vec3 vWp,vN; void main(){ int i=int(vK.x+.5); float f_=1.; for(int k=0;k<8;k++) if(k==i) f_=uFl[k]; float y=(vK.y-.30-.02*(f_-1.))/.13, g_=.30+1.25*exp(-y*y); float ws=texture2D(tWs,vWp.xy*.9+vWp.zz*.9).r/.503; vec3 c=uAnd*g_*mix(vec3(1.),vec3(1.,1.12,1.35),smoothstep(.6,1.5,g_)*.5)*(1.+(ws-1.)*.5); float t=abs(vN.y)>.5?.5:1.; gl_FragColor=vec4(c*uAK*3.6*f_*t,1.); ${END} }`))); }

  // ---- すきまから入る月の光の筋（空気の中でほのかに見える。箱を通る長さを式で求める）
  { const s1 = 3.36 / MD.y * 1.02, P = []; for (const s of [0, s1]) for (const y of [Y.sill, Y.kamoi]) for (const z of GAPZ) P.push(HW - MD.x * s, y - MD.y * s, z - MD.z * s); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex([0, 3, 1, 0, 2, 3, 4, 5, 7, 4, 7, 6, 0, 1, 5, 0, 5, 4, 2, 7, 3, 2, 6, 7, 0, 6, 2, 0, 4, 6, 1, 3, 7, 1, 7, 5]);
    const m = new THREE.Mesh(q, mat('varying vec3 vWp; void main(){ vWp=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', /* glsl */`varying vec3 vWp; void main(){ vec3 o=cameraPosition,d=normalize(vWp-o); vec3 md=${v3(MD.toArray())}; float so=(HW-o.x)/md.x,sd=-d.x/md.x; vec3 a=vec3(so,o.y+md.y*so,o.z+md.z*so),b=vec3(sd,d.y+md.y*sd,d.z+md.z*sd); b+=vec3(lessThan(abs(b),vec3(1e-5)))*1e-5;
      vec3 lo=vec3(0.,${f(Y.sill)},${f(GAPZ[0])}),hi=vec3(${f(s1)},${f(Y.kamoi)},${f(GAPZ[1])}),t0=(lo-a)/b,t1=(hi-a)/b,mn=min(t0,t1),mx=max(t0,t1); float ta=max(max(mn.x,mn.y),max(mn.z,0.)),tb=min(min(mx.x,mx.y),mx.z); if(d.y<0.) tb=min(tb,-o.y/d.y); float L=max(tb-ta,0.); if(L<=0.) discard; float k=0.; for(int i=0;i<3;i++) k+=beam(o+d*mix(ta,tb,(float(i)+.5+.3*(hash(gl_FragCoord.xy)-.5))/3.)); float s=so+sd*(ta+tb)*.5;
      gl_FragColor=vec4(vec3(.70,.85,1.)*uMK*(1.-exp(-L*k/3.*.075))*exp(-s*.10)*.62,1.); }`, {}, { side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); m.renderOrder = 5; add(m, false); }
  // ---- 月の光の筋の中の塵
  { const n = mobile ? 90 : 220, p = new Float32Array(n * 3), r = G.rng(3); for (let i = 0; i < n; i++) { const k = r() * 6.6, zz = GAPZ[0] + (GAPZ[1] - GAPZ[0]) * r(), y = Y.sill + (Y.kamoi - Y.sill) * r(); p.set([HW - MD.x * k, y - MD.y * k, zz - MD.z * k], i * 3); if (p[i * 3 + 1] < .05) p[i * 3 + 1] = .05 + r() * .8; }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(q, mat(`${COMMON} uniform float uPx; varying float vA; void main(){ vec3 p=position+vec3(sin(uT*.11+position.y*3.),sin(uT*.07+position.x*2.)*.6,cos(uT*.09+position.z*2.5))*.16; vA=beam(p); vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*clamp(9./max(1.,-mv.z),1.2,3.4); }`, 'varying float vA; void main(){ vec2 c=gl_PointCoord-.5; float a=exp(-dot(c,c)*16.)*vA; if(a<.01) discard; gl_FragColor=vec4(uMoon*uMK*a*.55,a); }', { uPx: { value: Math.min(devicePixelRatio, 2) } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = 4; add(m, false); }

  // 壁に掛けた紙の原本：壁に届いている光をそのまま受ける
  const wallMat = (s, color, map = null, gloss = 0) => mat(VTX, `uniform sampler2D tM,tLW; uniform vec3 uC; varying vec3 vWp,vN; varying vec2 vUv; ${LAMP} void main(){ float S=${['-vWp.z', 'vWp.x', 'vWp.z', '-vWp.x'][s]}; vec2 L=dl(texture2D(tLW,vec2((S+HW)/25.,(${s}.+clamp(vWp.y/HH,.002,.998))*.25)).rg); vec3 V=vdir(vWp),N=normalize(vN),E=uMoon*uMK*L.r+uAnd*uAK*lampF(vWp)*L.g; vec3 c=uC${map ? '*texture2D(tM,vUv).rgb' : ''}; gl_FragColor=vec4(c*E*(.55+.45*sat(abs(dot(N,vec3(${G.dirWorld[s][1].join('.,')}.)))))${gloss ? '+roomR(vWp,reflect(V,N),4.)*(.04+.9*pow(1.-sat(-dot(V,N)),5.))*.4' : ''},1.); ${END} }`, { uC: { value: new THREE.Color(...color) }, tM: { value: map } });

  // 立っている物に届く光（9×9 の点・六つの向き。hall/bake_pt.py が計算した表）
  let PB = null; yomu('./data/hall/probe.json').then(a => { PB = a; ROOM.probed?.(); }).catch(() => { });
  const cubeAt = (x, z, o = new Float32Array(12)) => { if (!PB) return o.fill(.12); const u = Math.min(7.999, Math.max(0, (x + 11) / 2.75)), v = Math.min(7.999, Math.max(0, (z + 11) / 2.75)), i = u | 0, j = v | 0, a = u - i, b = v - j; for (let k = 0; k < 12; k++) { const g = (p, q) => PB[(q * 9 + p) * 12 + k]; o[k] = (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; } return o; };
  const props = [], propMat = (x, z, color, map = null, gain = 1) => { const c = { value: Array.from({ length: 6 }, () => new THREE.Vector2(.12, .02)) }, m = mat(VTX, `uniform sampler2D tM,tWs; uniform vec3 uC; uniform vec2 uQ[6]; varying vec3 vWp,vN; varying vec2 vUv; void main(){ vec3 N=normalize(gl_FrontFacing?vN:-vN),a=N*N; vec2 L=(N.x>0.?uQ[0]:uQ[1])*a.x+(N.y>0.?uQ[2]:uQ[3])*a.y+(N.z>0.?uQ[4]:uQ[5])*a.z; vec3 c=uC${map?.washi ? `*(1.+(texture2D(tWs,vUv*vec2(${f(map.washi[0], 3)},${f(map.washi[1], 3)})).r/.732-1.)*1.3)` : map ? '*texture2D(tM,vUv).rgb' : ''}; gl_FragColor=vec4(c*(uMoon*uMK*L.r+uAnd*uAK*L.g)*${f(gain, 2)},1.); ${END} }`, { uC: { value: new THREE.Color(...color) }, tM: { value: map?.washi ? null : map }, uQ: c }, { side: THREE.DoubleSide }), set = () => { const q = cubeAt(x, z); for (let i = 0; i < 6; i++) c.value[i].set(q[i * 2], q[i * 2 + 1]); }; set(); props.push(set); return m; };
  const kd = new THREE.Vector3(), kw = new THREE.Vector3(), cb = new Float32Array(12);
  function lightFor(x, z) {   // 碧のいる所の光に、ふつうの光源を合わせる
    const q = cubeAt(x, z, cb), av = k => (q[k] + q[2 + k] + q[8 + k] + q[10 + k]) / 4; const m = av(0), a = av(1), pi = Math.PI, K = .85;
    hemi.color.setRGB(.74 * (q[4] * .5 + m * .5) + (q[5] * .5 + a * .5), .87 * (q[4] * .5 + m * .5) + .56 * (q[5] * .5 + a * .5), q[4] * .5 + m * .5 + .235 * (q[5] * .5 + a * .5)); hemi.groundColor.setRGB(.74 * q[6] * .5 + q[7] + .02, .87 * q[6] * .5 + .56 * q[7] + .016, q[6] * .5 + .235 * q[7] + .012); hemi.intensity = pi * K;
    kd.set(q[0] - q[2], .55 * Math.max(q[0], q[2], q[8], q[10]), q[8] - q[10]); key.intensity = pi * .9 * kd.length(); key.position.set(x, 0, z).addScaledVector(kd.normalize(), 8); key.target.position.set(x, 0, z); key.target.updateMatrixWorld(); kw.set(q[1] - q[3], .18 * Math.max(q[1], q[3], q[9], q[11]), q[9] - q[11]); warm.intensity = pi * 1.1 * kw.length(); warm.position.set(x, .5, z).addScaledVector(kw.normalize(), 8); warm.target.position.set(x, .5, z); warm.target.updateMatrixWorld();
  }

  // ---- 碧など、ふつうの材質のための光（部屋の光と同じ色）
  const hemi = new THREE.HemisphereLight(0xc8dcf0, 0x4a3a2c, 1.0), key = new THREE.DirectionalLight(0xffffff, .7), warm = new THREE.DirectionalLight(0xffffff, .25); key.color.setRGB(.74, .87, 1); warm.color.setRGB(1, .56, .235); g.add(hemi, key, key.target, warm, warm.target); lightFor(-2.6, 4.6);

  // ---- 壁の地図を描く（四方の壁を正面から一度ずつ）と、墨に映す全景
  const oc = new THREE.OrthographicCamera(-HW, HW, H, 0, 0, 1.6); oc.layers.set(1);
  const pano = new THREE.WebGLRenderTarget(mobile ? 512 : 1024, mobile ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, wrapS: THREE.RepeatWrapping });
  const pm = mat('varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', /* glsl */`varying vec2 vUv; uniform sampler2D tLF; void main(){ float az=(vUv.x-.5)*6.28318,el=(vUv.y-.5)*3.14159; vec3 r=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)),p=vec3(0.,2.7,0.); vec3 c; float t=roomT(p,r); if(p.y+r.y*t<0.){ vec3 h=p-r*(p.y/r.y); vec2 L=texture2D(tLF,vec2((h.x+HW)/25.,1.-(h.z+HW)/25.)).rg; L=dl(L); c=vec3(.075,.056,.042)*(uMoon*uMK*L.r+uAnd*uAK*L.g); vec3 r2=vec3(r.x,-r.y,r.z); c+=roomR(h,r2,3.5)*(.05+.5*pow(1.-abs(r.y),4.)); } else c=roomR(p,r,0.); gl_FragColor=vec4(c,1.); }`, {}, { depthTest: false, depthWrite: false });
  const ps = new THREE.Scene(); ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pm)); ps.children[0].frustumCulled = false; ps.children[0].layers.enable(1);   /* oc は層 1 だけを描く */
  function bakeAtlas(R, scene) {
    const was = R.getRenderTarget(), ac = R.autoClear, bg = scene.background, fo = scene.fog; scene.background = null; scene.fog = null; R.autoClear = false; U.uOrtho.value = 1; U.tAtlas.value = bk; const W = atlas.width, h = atlas.height / 4;
    for (let s = 0; s < 4; s++) { const [al, inn] = G.dirWorld[s]; oc.position.set(inn[0] ? -inn[0] * (HW - 1.2) : 0, 0, inn[2] ? -inn[2] * (HW - 1.2) : 0); oc.up.set(0, 1, 0); oc.lookAt(oc.position.x - inn[0], 0, oc.position.z - inn[2]); oc.updateMatrixWorld(); U.uView.value.set(-inn[0], 0, -inn[2]); atlas.viewport.set(0, s * h, W, h); atlas.scissor.set(0, s * h, W, h); atlas.scissorTest = true; R.setRenderTarget(atlas); R.clear(); R.render(scene, oc); }
    U.uOrtho.value = 0; U.tAtlas.value = atlas.texture; R.setRenderTarget(pano); R.render(ps, oc); R.setRenderTarget(was); R.autoClear = ac; scene.background = bg; scene.fog = fo; return pano.texture;
  }
  function dress(t) {
    for (const k in t) if (k !== 'light' && U[k]) { const o = U[k].value; U[k].value = t[k]; if (o !== t[k] && o?.isDataTexture) o.dispose(); }
    if (t.light) { const n = M.pos.length / 3 * 2; mg.getAttribute('aL').array.set(t.light.subarray(0, n)); mg.getAttribute('aL').needsUpdate = true; fg.getAttribute('aL').array.set(t.light.subarray(n, n + F.pos.length / 3 * 2)); fg.getAttribute('aL').needsUpdate = true; }
  }
  const fire = (t, i) => { const a = i * 7.13; return 1 + .045 * Math.sin(t * 2.1 + a) + .03 * Math.sin(t * 5.3 + a * 2.1) + .022 * Math.sin(t * 11.7 + a * 3.7) - .05 * Math.pow(Math.max(0, Math.sin(t * .37 + a)), 24); };
  ROOM = { group: g, U, cfg: {}, sun: new THREE.Vector3(.12, 1, -.18).normalize(), half: HW, height: H, fog: .012, expo: 1, dress, bakeAtlas, wallMat, hemi, key, warm, atlas, pano,
    update(t) { U.uT.value = t; const b = .5 + .5 * Math.sin(t * .11) * Math.sin(t * .047 + 1.3); U.uSway.value.set((.0011 * Math.sin(t * .62) + .0007 * Math.sin(t * 1.31 + 1.)) * (.35 + b), .0014 * Math.sin(t * .47 + .6) * (.35 + b)); for (let i = 0; i < 8; i++) U.uFl.value[i] = fire(t, i); },
    dispose() { } };
  // ---- いま鳴っている音を、障子紙ににじむ明かりにする。縦＝音の高さ（下ほど低い）、広がり＝強い音ほど・低い音ほど大きい。band＝oto/forms.js の耳が測った 96 の帯（40 Hz〜16 kHz）
  // 明るくなるのに 0.22 秒、消えるのに 2 秒かける（音が毎秒何回鳴っても、明かりの明滅は毎秒 2 回を超えない）
  const nijimi = [], now = () => performance.now() / 1000; let lit = false, tC = 0, MURA = null;
  const near = (s, c) => Array.from({ length: 20 }, (_, i) => { const on = x => x >= 0 && x < 96 && cellOn[(s * 20 + i) * 96 + x], a = Math.max(0, Math.min(95, Math.round(c))); for (let d = 0; d < 60; d++) for (const g of [1, -1]) if (on(a + d * g)) return s * 96 + (d ? a + (d + 2) * g : c); return s * 96 + c; });   // 音のすぐうしろが土壁なら、いちばん近い障子へ
  ROOM.sing = (band, p, key, cam) => {
    const T = now(); let o = nijimi.find(o => o.key === key && T - o.t < 1.6);
    if (!o) { const r = [p.x - cam.position.x, p.z - cam.position.z], tx = r[0] ? ((r[0] > 0 ? HW : -HW) - cam.position.x) / r[0] : 1e9, tz = r[1] ? ((r[1] > 0 ? HW : -HW) - cam.position.z) / r[1] : 1e9, k = Math.min(tx, tz), x = cam.position.x + r[0] * k, z = cam.position.z + r[1] * k, [s, u] = tx < tz ? (r[0] < 0 ? [0, -z] : [2, z]) : (r[1] < 0 ? [1, x] : [3, -x]); o = { key, C: near(s, (u + HW) / 25 * 96), G: new Float32Array(20), E: new Float32Array(20), t0: T, t: T, m: 1 }; nijimi.unshift(o); if (nijimi.length > 6) nijimi.splice(nijimi.reduce((a, b, i) => i && b.m < nijimi[a].m ? i : a, 1), 1); }
    o.t = T; for (let i = 0; i < 20; i++) { let v = 0; const a = Math.floor(6 + i * 4.1); for (let k = a; k < a + 5; k++) if (band[k] > v) v = band[k]; v = Math.min(1, Math.max(0, (v - .40) / .46)); o.G[i] = v * v; }
  };
  const drawCells = () => {
    const T = now(), dt = Math.min(.1, T - tC); tC = T; if (!nijimi.length && !lit) return; cellF.fill(0);
    MURA ||= Float32Array.from({ length: 7680 }, (_, k) => { const G = k % 384, i = k / 384 | 0; return 1 / (1 + .17 * Math.sin(G * .23 + i * .8) + .11 * Math.sin(G * .51 - i * 1.6 + 2)); });   // 紙ごとの、にじみ方のむら
    const sum = [0, 0, 0, 0];
    for (let n = nijimi.length - 1; n >= 0; n--) { const o = nijimi[n], on = T - o.t < .25, gr = .42 + .58 * (1 - Math.exp(-(T - o.t0) / .9)); o.m = 0;
      for (let i = 0; i < 20; i++) { const h = d => o.G[Math.max(0, Math.min(19, i + d))], g = on ? .36 * o.G[i] + .22 * (h(1) + h(-1)) + .1 * (h(2) + h(-2)) : 0; o.E[i] += (g - o.E[i]) * (1 - Math.exp(-dt / (g > o.E[i] ? .22 : 2))); const e = o.E[i]; if (e > o.m) o.m = e; if (e < .003) continue;
        const W = (16 - 10 * i / 19) * (.30 + .85 * Math.sqrt(e)) * gr, cc = o.C[i], c0 = Math.round(cc), N = Math.min(64, Math.ceil(W * 2.7)), iw = 1 / W;
        for (let q = c0 - N; q <= c0 + N; q++) { const G = (q + 768) % 384, s = G / 96 | 0, c = G % 96; if (!s) continue; const k = (s * 20 + i) * 96 + c; if (!cellOn[k]) continue; const x = (q - cc) * iw * MURA[i * 384 + G], v = e * Math.exp(-.5 * x * x) * (1 - cellF[k]); cellF[k] += v; sum[s] += v; } }
      if (o.m < .003 && T - o.t > .4) nijimi.splice(n, 1); }
    for (let k = 1920; k < 7680; k++) cells[k] = cellF[k] * 255 + .5; cellT.needsUpdate = true; lit = nijimi.length > 0; U.uCell.value = lit ? 1 : 0; for (let s = 0; s < 4; s++) U.uCS.value.setComponent(s, sum[s] / 1920 * 2.4);
  };
  { const up = ROOM.update; ROOM.update = t => { up(t); drawCells(); }; }
  ROOM.propMat = propMat; ROOM.lightFor = lightFor; ROOM.probed = () => { props.forEach(s => s()); lightFor(-2.6, 4.6); }; ROOM.update(0); return ROOM;
}
