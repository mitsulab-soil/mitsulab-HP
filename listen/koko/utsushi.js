/* © mitsulab. 03 音楽考古学：写す。ピントのぼけ・ひかりのにじみ・フィルムの階調と粒子 */
import { T, SP } from '../kara.js';
import { ichimai, egaku } from './hikari.js';
const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false, ...o });
const PIN = `uniform vec4 uP;float coc(float z){float q=1.-uP.x/max(z,1.);return clamp(sign(q)*max(0.,abs(q)-uP.w)*uP.y,-1.,1.);}`;    // uP＝ピントの距離・ぼけの強さ・大きさ・遊び
const HEN = PIN + `
uniform sampler2D uA;uniform vec2 uE;
void main(){vec4 a=vec4(0.);float w=0.,c=0.,z0=texture(uA,vUv).a;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 s=textureLod(uA,vUv+(vec2(i,j)-.5)*uE,0.);s.rgb=min(s.rgb,vec3(14.));float k=1./(1.+dot(s.rgb,vec3(.3)));a.rgb+=s.rgb*k;w+=k;c+=coc(s.a);}o=vec4(a.rgb/w,c*.25);}`;
const BOKE = `
uniform sampler2D uA;uniform vec2 uE;uniform float uR;
void main(){vec4 c=texture(uA,vUv);float cr=abs(c.a)*uR,near=0.;vec3 q=c.rgb;float n=1.,r=.75;const float S=${SP ? '1.5' : '1.35'};                 // 近くは細かく集める（小さなぼけのふちが、ざらつかない）
 float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
 for(int i=0;i<${SP ? 64 : 135};i++){if(r>uR)break;a+=2.39996323;vec4 s=textureLod(uA,vUv+vec2(cos(a),sin(a))*uE*r,0.);float sr=abs(s.a)*uR;if(s.a>c.a)sr=min(sr,cr*2.);float m=ss(r-.6,r+.6,sr);q+=mix(q/n,s.rgb,m);n+=1.;near+=m*step(s.a,-.04)*step(s.a,c.a-.05);r+=(r<3.4?.55:S)/r;}
 o=vec4(q/n,clamp(max(ss(.25,1.4,cr),near/n*2.6),0.,1.));}`;
const NARASU = `uniform sampler2D uA;uniform vec2 uE;void main(){vec4 a=vec4(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)a+=textureLod(uA,vUv+vec2(i,j)*uE*.75,0.)*(i==0&&j==0?.25:(i==0||j==0?.125:.0625));o=a;}`;
const NIJIMI = `uniform sampler2D uA;uniform vec2 uE;void main(){vec3 a=vec3(0.);float w=0.;for(int j=-3;j<4;j++)for(int i=-3;i<4;i++){float k=exp(-float(i*i+j*j)*.14);vec3 s=textureLod(uA,vUv+vec2(i,j)*uE*2.,0.).rgb;a+=max(s-.55,0.)*k;w+=k;}o=vec4(a/w,1.);}`;
const GENZO = PIN + `
uniform sampler2D uA,uB,uC;uniform float uT,uEx,uKo;uniform vec2 uS,uOo;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec4 a=texture(uA,vUv),b=texture(uB,vUv);float f=max(ss(.35,1.5,abs(coc(a.a))*uP.z),b.a);vec3 c=mix(a.rgb,b.rgb,clamp(f,0.,1.));c+=texture(uC,vUv).rgb*.10;
 vec2 d=(vUv-.5)*vec2(uS.x/uS.y,1.)*min(1.,uS.y/uS.x*1.25);c*=mix(1.,.80,ss(.25,1.05,length(d)*1.35))*(1.-uOo.x*ss(.86,.985,vUv.y))*(1.-uOo.y*ss(.41,.27,vUv.y)*(1.-.65*ss(.20,.04,vUv.y)));
 vec3 x=max(c*uEx,0.)*.62;x=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);float g=dot(x,vec3(.3333));x=g+(x-g)*.97;
 x=mix(x*12.92,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x));
 float n=h(gl_FragCoord.xy+fract(uT)*vec2(91.7,53.3))+h(gl_FragCoord.xy*1.7+fract(uT*1.3)*vec2(37.1,71.9))-1.;x+=n*uKo*(1.-.55*g);o=vec4(x,1.);}`;
export const SHIKI = () => [HEN, BOKE, NARASU, NIJIMI, GENZO].map(s => ichimai(s, {}));
export class Utsushi {
  constructor() { this.oo = new T.Vector2(); this.P = { value: new T.Vector4(90, 1, 1, 0) }; this.boke = SP ? .034 : .040; this.ex = .60; }
  okisa(r) {
    const s = r.getDrawingBufferSize(new T.Vector2()), w = s.x, h = s.y; if (this.w === w && this.hh === h) return; this.w = w; this.hh = h; for (const t of [this.a, this.b, this.c, this.d, this.e]) t?.dispose();
    this.a = rt(w, h, { depthBuffer: true, samples: 4 }); const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2); this.b = rt(hw, hh); this.c = rt(hw, hh); this.d = rt(hw, hh); this.e = rt(Math.ceil(w / 8), Math.ceil(h / 8));
    const E = (x, y) => ({ value: new T.Vector2(1 / x, 1 / y) }), A = t => ({ value: t.texture }); this.R = { value: 1 };
    for (const m of this.ms || []) m.dispose();
    this.m1 = ichimai(HEN, { uA: A(this.a), uE: E(w, h), uP: this.P }); this.m2 = ichimai(BOKE, { uA: A(this.b), uE: E(hw, hh), uR: this.R }); this.m3 = ichimai(NARASU, { uA: A(this.c), uE: E(hw, hh) }); this.m4 = ichimai(NIJIMI, { uA: A(this.d), uE: E(w / 8, h / 8) });
    this.m5 = ichimai(GENZO, { uA: A(this.a), uB: A(this.d), uC: A(this.e), uP: this.P, uT: { value: 0 }, uEx: { value: this.ex }, uKo: { value: SP ? .030 : .034 }, uS: { value: new T.Vector2(w, h) }, uOo: { value: this.oo } }); this.ms = [this.m1, this.m2, this.m3, this.m4, this.m5];
  }
  utsusu(r, scene, cam, pinto, asobi, t, tsuyo = 1) {                     // pinto＝ピントの距離 cm、asobi＝くっきり見える前後の幅、tsuyo＝ぼけの強さ
    this.okisa(r); const R = Math.min(SP ? 15 : 19, this.boke * this.hh / 2 * (SP ? .62 : 1)); this.R.value = R; this.P.value.set(pinto, 1.15 * tsuyo, R * 2, asobi); this.m5.uniforms.uT.value = t; this.m5.uniforms.uEx.value = this.ex;
    r.setRenderTarget(this.a); r.clear(); r.render(scene, cam); egaku(r, this.m1, this.b); egaku(r, this.m2, this.c); egaku(r, this.m3, this.d); egaku(r, this.m4, this.e); egaku(r, this.m5, null);
  }
}
