/* © mitsulab. 03 音楽考古学：光の式。石・台・琴・笛が、同じ窓の光と部屋の光を受ける（長さの単位は cm） */
import { T, SP } from '../kara.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// 部屋の光（全天球 artist_workshop を九つの数にしたもの。_dev/ishi の下見と同じ値）
const SH = [[1.157, 1.147, 1.123], [.352, .375, .386], [-.19, -.201, -.202], [-.576, -.602, -.608], [-.135, -.137, -.138], [-.049, -.049, -.049], [-.022, -.024, -.027], [.081, .086, .088], [.138, .144, .147]];
export const U = {
  uL: { value: v3(-.76, .42, .49) }, uKey: { value: v3(4.0, 3.02, 2.10) }, uAmb: { value: 1.05 }, uSH: { value: SH.map(a => v3(...a)) }, uEye: { value: v3() },
  uSM: { value: null }, uSMm: { value: new T.Matrix4() }, uSMk: { value: v3(130, 230, 1) }, uT: { value: 0 }
};
export const KATA = `
in vec3 position,normal;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vW,vN;out vec2 vUv;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vUv=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const HIKARI = `
precision highp float;precision highp sampler2D;out vec4 o;
uniform vec3 uL,uKey,uSH[9],uEye,uSMk;uniform float uAmb,uT;uniform sampler2D uSM;uniform mat4 uSMm;
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}float jijo(float x){return x*x;}
const float SA=.15;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float area(float n){return n>=SA?n:n<=-SA?0.:(n+SA)*(n+SA)/(4.*SA);}
vec3 irr(vec3 n){return max(vec3(0.),uSH[0]*.282095+.488603*(uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x)+1.092548*(uSH[4]*n.x*n.y+uSH[5]*n.y*n.z+uSH[7]*n.x*n.z)+.315392*uSH[6]*(3.*n.z*n.z-1.)+.546274*uSH[8]*(n.x*n.x-n.y*n.y));}
const vec2 PD[16]=vec2[16](vec2(-.942,-.399),vec2(.946,-.769),vec2(-.094,-.929),vec2(.345,.294),vec2(-.916,.458),vec2(-.815,-.879),vec2(-.382,.277),vec2(.974,.756),vec2(.443,-.975),vec2(.537,-.474),vec2(-.265,-.418),vec2(.792,.191),vec2(-.242,.997),vec2(-.814,.914),vec2(.2,.786),vec2(.143,-.141));
// 影：光の広さに応じて、離れるほどやわらかく
float kage(vec3 p,vec3 n,float far){
  vec3 s=(uSMm*vec4(p+n*.09,1.)).xyz;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;s.z=min(s.z,1.);
  float a=ign(gl_FragCoord.xy)*6.2832,zb=0.,nb=0.,bi=.22/uSMk.y;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  for(int i=0;i<12;i++){float d=textureLod(uSM,s.xy+R*PD[i]*(far/uSMk.x),0.).r;if(d<s.z-bi){zb+=d;nb+=1.;}}
  if(nb<.5)return 1.;float pen=clamp((s.z-zb/nb)*uSMk.y*SA*.8,uSMk.z,far),l=0.;
  for(int i=0;i<16;i++)l+=step(s.z-bi,textureLod(uSM,s.xy+R*PD[i]*(pen/uSMk.x),0.).r);return l/16.;}
float ggx(vec3 n,vec3 v,vec3 l,float r,float f0){vec3 h=normalize(l+v);float a=r*r*r*r,nh=max(0.,dot(n,h)),q=nh*nh*(a-1.)+1.,vh=max(0.,dot(v,h));return a/(3.1416*q*q)*(f0+(1.-f0)*pow(1.-vh,5.))*.25/max(.12,dot(n,v))*3.1416;}
// まわりの部屋の映りこみ：窓だけは、広い明るい面として
vec3 utsuri(vec3 r,float ro){vec3 e=irr(r);float w=dot(r,normalize(vec3(-.93,.27,.05)));return e*(1.-ro*.35)+vec3(1.05,1.02,.95)*ss(.93-ro*.30,.97+ro*.02,w)*(1.-ro)*2.2;}
// ふつうの物の塗り：A＝色、n＝面の向き、ro＝ざらつき、usu＝うすい所を通る光
vec4 nuru(vec3 w,vec3 A,vec3 N,vec3 n,float ro,float f0,float ao,vec3 usu){vec3 V=normalize(uEye-w),L=uL;float S=kage(w,N,3.),nl=dot(n,L),nv=max(.02,dot(n,V));
 vec3 E=uKey*area(nl)*S+uAmb*irr(n)*ao+uKey*vec3(.12,.07,.045)*max(0.,.5-n.y*.5)*ss(26.,0.,w.y)*ao+uKey*usu*max(0.,.35-nl*.65)*mix(.25,1.,S);
 vec3 r=reflect(-V,n);return vec4(A*E+uKey*ggx(n,V,L,ro,f0)*area(nl)*S+utsuri(r,ro)*uAmb*(f0+(1.-f0)*.55*pow(1.-nv,5.))*(1.-ro*.6)*ao,1./gl_FragCoord.w);}
`;
export function zai(vert, frag, uniforms, extra = {}) {                  // 材質をつくる
  return new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'precision highp float;precision highp sampler2D;' + (vert || KATA), fragmentShader: HIKARI + frag, uniforms: { ...U, ...uniforms }, ...extra });
}
/* 影の画：窓の側から見た奥行き */
export class Kage {
  constructor(n) { this.rt = new T.WebGLRenderTarget(n, n, { depthTexture: new T.DepthTexture(n, n, T.UnsignedIntType), generateMipmaps: false }); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cam.layers.set(1); this.n = n; this.m = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }); U.uSM.value = this.rt.depthTexture; }
  ateru(c, w) { this.c = c; this.w = w; }                                  // まん中と幅
  utsusu(r, scene) {
    const { cam, c, w } = this, D = 230, L = U.uL.value; cam.left = cam.bottom = -w / 2; cam.right = cam.top = w / 2; cam.near = 0; cam.far = D; cam.position.copy(L).multiplyScalar(D * .5).add(c); cam.up.set(0, 1, 0); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    U.uSMm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); U.uSMk.value.set(w, D, w / this.n * 1.6);
    const b = scene.background, o = scene.overrideMaterial; scene.background = null; scene.overrideMaterial = this.m; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); r.setRenderTarget(null); scene.overrideMaterial = o; scene.background = b;
  }
}
/* 一枚の画を計算する道具 */
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), osc = new T.Scene(), om = new T.Mesh(tri); om.frustumCulled = false; osc.add(om);
export const ichimai = (frag, uniforms, extra = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;precision highp sampler2D;in vec2 vUv;out vec4 o;\nfloat ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}float jijo(float x){return x*x;}\n' + frag, uniforms, ...extra });
export function egaku(r, mat, target) { om.material = mat; r.setRenderTarget(target); r.render(osc, ocam); r.setRenderTarget(null); }
/* 式の組み立てだけを、画の装置に先に頼んでおく（素材を待つあいだに進む） */
export function atatame(r, L) { const s = new T.Scene(), g = new T.BufferGeometry(); for (const m of L) { const o = new T.Mesh(g, m); o.frustumCulled = false; s.add(o); } r.compile?.(s, ocam); return s; }
/* 決まった並びの乱数（ひらくたびに同じ散らばり。下絵と、はじめの画をそろえる） */
export const ran = n => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* 面の向き（なめらか。面の広さで重みをつける） */
export function housen(p, ix) {
  const n = new Float32Array(p.length); for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z; }
  for (let i = 0; i < n.length; i += 3) { const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } return n;
}
/* 二つの頂点の向きをそろえる（継ぎ目を見えなくする） */
export const soroeru = (n, a, b) => { a *= 3; b *= 3; const x = n[a] + n[b], y = n[a + 1] + n[b + 1], z = n[a + 2] + n[b + 2], l = Math.sqrt(x * x + y * y + z * z) || 1; n[a] = n[b] = x / l; n[a + 1] = n[b + 1] = y / l; n[a + 2] = n[b + 2] = z / l; };
export const bangou = (n, v) => v > 65535 ? new Uint32Array(n) : new Uint16Array(n);
export function katamari(pos, nor, uv, ix, hoka = {}) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2)); for (const n in hoka) g.setAttribute(n, new T.BufferAttribute(...hoka[n])); g.setIndex(new T.BufferAttribute(ix, 1)); return g; }
// 目の並び（たて a・よこ b）の三角の番号
function ami(ix, a, b) { let q = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const c = i * (b + 1) + j, d = c + b + 1; ix[q++] = c; ix[q++] = d; ix[q++] = c + 1; ix[q++] = d; ix[q++] = d + 1; ix[q++] = c + 1; } return q; }
/* 線にそって太さのある形をつくる。p＝点の列、f(u)＝[横の半径, 縦の半径]、uv＝(長さ cm, まわり 0〜1) */
export function kuda(p, f, nu = 60, nr = 12, { ue = null, futa = true, yure = 0 } = {}) {
  const c = new T.CatmullRomCurve3(p, false, 'centripetal'); c.arcLengthDivisions = Math.min(200, Math.max(24, nu * 2)); const L = c.getLength(), V = (nu + 1) * (nr + 1), K = futa ? 2 : 0, pos = new Float32Array((V + K) * 3), uv = new Float32Array((V + K) * 2), ix = bangou(nu * nr * 6 + K * nr * 3, V + K), t = v3(), P = v3(), Q = v3(), N = v3(), up = ue || v3(0, 1, 0), C = [], S = []; for (let j = 0; j <= nr; j++) { C.push(Math.cos(j / nr * Math.PI * 2)); S.push(Math.sin(j / nr * Math.PI * 2)); }
  let o = 0, w = 0; for (let i = 0; i <= nu; i++) { const u = i / nu; c.getPointAt(u, P); c.getTangentAt(u, t); if (!i) N.copy(up).addScaledVector(t, -up.dot(t)).normalize(); else N.addScaledVector(t, -N.dot(t)).normalize(); Q.crossVectors(t, N); const [a, b] = f(u); for (let j = 0; j <= nr; j++) { const e = j / nr * Math.PI * 2, k = yure ? 1 + yure * (Math.sin(e * 2 + u * 9) * .5 + Math.sin(e * 3 - u * 17 + 1) * .5) : 1, x = C[j] * a * k, y = S[j] * b * k; pos[o++] = P.x + Q.x * x + N.x * y; pos[o++] = P.y + Q.y * x + N.y * y; pos[o++] = P.z + Q.z * x + N.z * y; uv[w++] = u * L; uv[w++] = j / nr; } }
  let q = ami(ix, nu, nr); if (futa) for (const e of [0, nu]) { const k = o / 3; c.getPointAt(e / nu, P); pos[o++] = P.x; pos[o++] = P.y; pos[o++] = P.z; uv[w++] = e / nu * L; uv[w++] = 0; for (let j = 0; j < nr; j++) { const a = e * (nr + 1) + j; ix[q++] = k; ix[q++] = e ? a + 1 : a; ix[q++] = e ? a : a + 1; } }
  const n = housen(pos, ix); for (let i = 0; i <= nu; i++) soroeru(n, i * (nr + 1), i * (nr + 1) + nr); return katamari(pos, n, uv, ix);
}
/* 二つの数で決まる面。f(u,v) → [x,y,z]。まわりが閉じる（v=0 と v=1 が同じ）ときは tojiru */
export function men(f, nu, nv, tojiru = false) {
  const V = (nu + 1) * (nv + 1), pos = new Float32Array(V * 3), uv = new Float32Array(V * 2), ix = bangou(nu * nv * 6, V); let o = 0, w = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); pos[o++] = p[0]; pos[o++] = p[1]; pos[o++] = p[2]; uv[w++] = i / nu; uv[w++] = j / nv; } ami(ix, nu, nv);
  const n = housen(pos, ix); if (tojiru) for (let i = 0; i <= nu; i++) soroeru(n, i * (nv + 1), i * (nv + 1) + nv); return katamari(pos, n, uv, ix);
}
/* いくつかの形を一つに */
export function matomeru(gs) { let V = 0, I = 0; for (const g of gs) { V += g.attributes.position.count; I += g.index.count; } const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), uv = new Float32Array(V * 2), ix = bangou(I, V); let v = 0, q = 0; for (const g of gs) { const a = g.attributes, x = g.index.array; pos.set(a.position.array, v * 3); nor.set(a.normal.array, v * 3); uv.set(a.uv.array, v * 2); for (let i = 0; i < x.length; i++) ix[q++] = x[i] + v; v += a.position.count; g.dispose(); } return katamari(pos, nor, uv, ix); }
export { v3 };
