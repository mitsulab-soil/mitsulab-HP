/* © mitsulab. 03 音楽考古学：骨。ハゲワシの橈骨の笛（ホーレ・フェルス洞窟）。残る長さ 21.8cm・太さ およそ 8mm・指の穴 五つ・片方の端に V 字の切りこみ二つ（cm。典拠.md） */
import { T, SP } from '../kara.js';
import { zai, katamari, bangou, ran, v3 } from './hikari.js';
const NAGA = 21.8, ATSU = .105, PI = Math.PI;
// 指の穴：切りこみの端からの長さ・まわりの角度・縦と横の半径。五つめは、折れ口にかかる
export const ANA = [[3.0, 0, .275, .215], [7.3, .03, .29, .225], [10.9, -.04, .27, .22], [15.9, .03, .285, .22], [20.62, 0, .30, .235]];
const KIRE = [[.12, 1.42, .30], [3.05, 1.18, .27]];                         // 二つの切りこみ：角度・深さ・開き
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const owari = a => { a = Math.atan2(Math.sin(a), Math.cos(a)); return 20.50 + .24 * Math.exp(-(((a - 1) / .9) ** 2)) + .96 * Math.exp(-(((a - 1.12) / .40) ** 2)) + .055 * Math.sin(a * 7 + .4) + .035 * Math.sin(a * 17 + 1); };
const R0 = (s, a) => .405 + .021 * Math.cos(2 * (a - .5 - .05 * s)) + .011 * Math.cos(3 * a + .3 * s) + .030 * Math.exp(-s * s / 5) + .012 * Math.sin(s * .9);
const jiku = s => [s - NAGA / 2, .10 * Math.sin(PI * s / NAGA), .42 * Math.sin(PI * s / NAGA) - .2];
const ten = (s, a, d, o) => { const [x, y, z] = jiku(s), c = Math.cos(PI * s / NAGA) * PI / NAGA, r = R0(s, a) + d, ca = Math.cos(a) * r, sa = Math.sin(a) * r; o.push(x - ca * .10 * c - sa * .42 * c, y + ca, z + sa); };
const f3 = x => (+x).toFixed(4);
const KIRU = `
uniform vec4 uAna[5];
float mawa(float a){return mod(a+3.14159265,6.2831853)-3.14159265;}
float owari(float a){a=mawa(a);return 20.50+.24*exp(-jijo((a-1.)/.9))+.96*exp(-jijo((a-1.12)/.40))+.055*sin(a*7.+.4)+.035*sin(a*17.+1.);}
// 切り口までの近さ（cm）。負なら、そこに骨はない
float kiru(vec2 p){float d=min(p.x,owari(p.y)-p.x);for(int i=0;i<5;i++){vec2 q=vec2(p.x-uAna[i].x,mawa(p.y-uAna[i].y)*.405);if(i==4)q.x=min(q.x,0.);d=min(d,(length(q/uAna[i].zw)-1.)*uAna[i].w);}
 d=min(d,abs(mawa(p.y-${f3(KIRE[0][0])}))*.405-${f3(KIRE[0][2])}*(1.-p.x/${f3(KIRE[0][1])}));return min(d,abs(mawa(p.y-${f3(KIRE[1][0])}))*.405-${f3(KIRE[1][2])}*(1.-p.x/${f3(KIRE[1][1])}));}`;
const VERT = `in vec3 position,normal;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vW,vN,vT;out vec2 vUv;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;float c=cos(3.14159*uv.x/21.8)*.1441;vT=mat3(modelMatrix)*vec3(1.,.10*c,.42*c);vUv=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HONE = `
in vec3 vW,vN,vT;in vec2 vUv;uniform sampler2D uT1;uniform vec4 uIki;uniform float uUra;${KIRU}
float fin(vec2 p){return (texture(uT1,p).r-.5)/.44;}float mid(vec2 p){return (texture(uT1,p).b-.5)/.16;}float clo(vec2 p){return (texture(uT1,p).a-.4)/.18;}
// 十二のかけらの継ぎ目
float tsugi(vec2 p,out float ban){float d=9.;ban=0.;vec2 q=vec2(p.x,p.y*.405);for(int i=0;i<9;i++){float f=float(i),c=1.75+f*2.21+.62*sin(f*2.4+1.),k=.75*sin(f*1.7+.4),e=q.x-c-k*sin(p.y+f*2.1)-.12*mid(vec2(p.y*.09+f*.31,f*.17))-.020*clo(vec2(p.y*.15,f*.23));d=min(d,abs(e)*.8);ban+=step(0.,e);}return d;}
// 骨の、縦にはしる細い筋
float suji(vec2 p){return ss(.30,1.5,fin(vec2(p.x/44.+.02*p.y,p.y*.405/5.0)))*ss(-1.3,.9,mid(vec2(p.x/11.+.1,p.y*.405/3.)));}
float take(vec2 p){float h=0.,b;for(int i=0;i<4;i++){vec2 q=vec2(p.x-uAna[i].x,mawa(p.y-uAna[i].y)*.405);h-=.036*ss(1.,.42,length(q/vec2(.82,.36)));}
 vec2 t=vec2(p.x/19.,p.y*.405/2.1);h+=.0034*mid(t)+.0014*fin(vec2(p.x/26.,p.y*.405/3.1))+.0022*clo(vec2(p.x/9.,p.y*.405/7.))-.0034*suji(p)-.013*texture(uT1,vec2(p.x/5.5,p.y*.405/3.6)).g;
 h-=.016*ss(.030,.006,tsugi(p,b));float x=min(fract((p.x-2.35)/.13),9.),k=0.;
 for(int i=0;i<4;i++){float s0=uAna[i].x+(i==1?-.62:.58)+.02*sin(float(i)*3.);for(int j=0;j<3;j++){float e=abs(p.x-s0-float(j)*.105-.04*p.y),y=mawa(p.y-uAna[i].y-.62)*.405;k=max(k,ss(.014,.004,e)*ss(.16,.11,abs(y)));}}
 return h-.007*k-.022*exp(-max(0.,kiru(p))/.030);}
void main(){vec2 p=vUv;float d=kiru(p);if(d<0.)discard;float ban,tj=tsugi(p,ban);vec3 Nr=normalize(vN),Tt=normalize(vT-Nr*dot(Nr,vT)),Ta=cross(Tt,Nr);vec2 t=vec2(p.x/19.,p.y*.405/2.1);
 float m=mid(t),m2=mid(vec2(p.x/7.+.3,p.y*.405/2.6)),f=fin(vec2(p.x/26.,p.y*.405/3.1)),c=clo(vec2(p.x/9.,p.y*.405/7.)),su=ss(1.35,.55,abs(m2+.4*m)),te=0.;for(int i=0;i<5;i++){vec2 q=vec2(p.x-uAna[i].x,mawa(p.y-uAna[i].y)*.405);te=max(te,ss(1.35,.65,length(q/vec2(.82,.40))));}
 float sj=suji(p),po=texture(uT1,vec2(p.x/5.5,p.y*.405/3.6)).g;vec3 A=mix(vec3(.500,.405,.280),vec3(.690,.605,.465),ss(-1.2,1.4,m2+.5*c));A=mix(A,vec3(.300,.215,.130),.50*ss(.60,2.2,m+.7*c+.35*sin(p.x*.8+p.y)));A*=1.+.07*f;A*=.92+.16*fract(sin(ban*4.7+1.)*43.7);A=mix(A,vec3(.715,.630,.490),te*.40);A*=1.-.26*sj;A*=1.-.55*po;
 float ha=ss(.030,.006,tj);A*=1.-.55*ha;A=mix(A,vec3(.72,.63,.47),.45*ss(.05,.0,d));
 float L0=uIki.x,x=p.x/max(L0,.1),ima=x<1.?sin(3.14159*x):0.,wa=uIki.y*(.62+.38*sin(uIki.z)),sen=(.74+.34*ss(-1.6,1.8,f+.6*m)-.36*ha)*(1.-.45*ss(.55,2.1,m+.7*c)),oku=ss(1.3,.9,x);vec3 hi=vec3(1.,.50,.17);
 if(uUra>.5){vec3 n=-Nr;float ao=.26+.30*ss(.7,.0,d);vec3 E=uAmb*irr(n)*ao*.5+uKey*vec3(.030,.017,.008);o=vec4(vec3(.34,.25,.155)*(1.+.12*f)*E+hi*wa*(ima*.85+.10)*oku*.55,1./gl_FragCoord.w);return;}
 const float e=.012;float h0=take(p),hs=take(p+vec2(e,0.)),ha2=take(p+vec2(0.,e/.405));vec3 n=normalize(Nr-Tt*(hs-h0)/e-Ta*(ha2-h0)/e);vec3 V=normalize(uEye-vW);float nv=max(0.,dot(n,V));
 vec4 q=nuru(vW,A,Nr,n,mix(.66,.50,max(te,su*.45)),.032,mix(.45,1.,ss(-.6,.7,Nr.y))*(1.-.5*exp(-max(0.,vW.y-.18)/.20)),vec3(.20,.115,.055));
 q.rgb+=hi*wa*(ima+.07)*oku*sen*mix(.42,1.,nv)*1.15;o=q;}`;
// 切り口の厚み
const KUCHI = `
in vec3 vW,vN,vT;in vec2 vUv;uniform sampler2D uT1;uniform vec4 uIki;${KIRU}
void main(){vec3 n=normalize(vN),V=normalize(uEye-vW);if(dot(n,V)<0.)n=-n;float f=(texture(uT1,vec2(vUv.x*.21,vUv.y*.13)).r-.5)/.44,g=(texture(uT1,vec2(vUv.x*.11,vUv.y*.4)).a-.4)/.18;vec3 A=mix(vec3(.68,.58,.42),vec3(.42,.31,.19),.45+.3*g)*(1.+.14*f);float x=vUv.x/max(uIki.x,.1),wa=uIki.y*(.62+.38*sin(uIki.z));
 vec4 q=nuru(vW,A,n,n,.62,.04,mix(.40,.95,vUv.y),vec3(.30,.15,.06));q.rgb+=vec3(1.,.50,.17)*wa*(x<1.?sin(3.14159*x)*.8+.25:.0)*.6;o=q;}`;
// 息：開いた穴と吹き口で、こまかいほこりが行き来する
const HOKOV = `in vec3 position;in vec4 aR;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec4 uP[2],uD[2];uniform vec4 uIki;uniform float uPx,uKi;out float vA;out vec3 vW;
void main(){int i=aR.w<.62?0:1;float t=fract(aR.x+uKi*(.22+.25*aR.y)),r=.05+.30*t*(.4+aR.z);vec3 d=normalize(uD[i].xyz),u=normalize(cross(d,vec3(.3,.1,1.))),v=cross(d,u);float a=aR.y*6.283+t*2.;vec3 p=uP[i].xyz+d*(.05+t*1.5+.13*sin(uIki.z+aR.z*.8)*(1.-t))+(u*cos(a)+v*sin(a))*r;p.y+=.25*t*t;
 vec4 w=modelMatrix*vec4(p,1.),c=viewMatrix*w;vW=w.xyz;vA=uIki.w*ss2(0.,.08,t)*(1.-t)*(1.-t);gl_Position=projectionMatrix*c;gl_PointSize=max(1.5,(.016+.022*aR.z*aR.z)*uPx/-c.z);}`.replace('void main', 'float ss2(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}\nvoid main');
const HOKOF = `in float vA;in vec3 vW;void main(){vec2 u=gl_PointCoord*2.-1.;float d=dot(u,u);if(d>1.)discard;o=vec4((uKey*.34*kage(vW,vec3(0.),2.)+uAmb*.25)*1.1,vA*(1.-d)*.85);}`;
export const HIBIKI = [0, 1, 2, 3, 4].map(i => { const l = ANA[i][0] + .80 + .92; return { l: ANA[i][0], f: 34500 / 2 / l }; });   // 空気の柱の長さ（穴と吹き口の、はみ出す分を足す）→ 高さ Hz

export const SHIKI = () => [zai(VERT, HONE, {}), zai(VERT, KUCHI, {}), zai(HOKOV, HOKOF, {})];
export class Fue {
  tsukuru(k, T1, ba) {
    const g = this.g = new T.Group(), U1 = { uT1: T1.uT1, uAna: { value: ANA.map(a => new T.Vector4(...a)) }, uIki: { value: this.iki = new T.Vector4(6, 0, 0, 0) } }, D = { side: T.DoubleSide }, add = (ge, m, sh) => { const q = new T.Mesh(ge, m); if (sh) q.layers.enable(1); q.frustumCulled = false; g.add(q); return q; };
    // たての目：穴と端のまわりだけ細かく
    const ss = [0]; while (ss[ss.length - 1] < 21.86) { const s = ss[ss.length - 1]; let d = .20; for (const a of ANA) if (Math.abs(s - a[0]) < 1.0) d = SP ? .06 : .042; if (s < 1.5 || s > 20) d = Math.min(d, SP ? .08 : .055); ss.push(s + d); }
    const nr = SP ? 48 : 72, kara = (dr, ura) => { const V = ss.length * (nr + 1), pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), uv = new Float32Array(V * 2), ix = bangou((ss.length - 1) * nr * 6, V), p = []; let o = 0, w = 0, q = 0; for (const s of ss) for (let j = 0; j <= nr; j++) { const a = j / nr * 2 * PI - PI; p.length = 0; ten(s, a, dr, p); nor[o + 1] = Math.cos(a); nor[o + 2] = Math.sin(a); pos[o++] = p[0]; pos[o++] = p[1]; pos[o++] = p[2]; uv[w++] = s; uv[w++] = a; } for (let i = 0; i < ss.length - 1; i++) for (let j = 0; j < nr; j++) { const a = i * (nr + 1) + j, b = a + nr + 1; ix[q++] = a; ix[q++] = ura ? b : a + 1; ix[q++] = ura ? a + 1 : b; ix[q++] = b; ix[q++] = ura ? b + 1 : a + 1; ix[q++] = ura ? a + 1 : b + 1; } return katamari(pos, nor, uv, ix); };
    this.soto = add(kara(0, false), zai(VERT, HONE, { ...U1, uUra: { value: 0 } }, { side: T.FrontSide }), true); this.uchi = add(kara(-ATSU, true), zai(VERT, HONE, { ...U1, uUra: { value: 1 } }, { side: T.FrontSide }));
    // 切り口の帯：線（s,a の列）にそって、外の面と内の面をつなぐ。五つめの穴は、向こうがわの縁が折れ口で欠けている
    const pos = [], nor = [], uv = [], ix = [], obi = (l, wa) => { const o = pos.length / 3, n = l.length; for (let i = 0; i < n; i++) { const [s, a] = l[i], p = l[wa ? (i + n - 1) % n : Math.max(0, i - 1)], q = l[wa ? (i + 1) % n : Math.min(n - 1, i + 1)], ds = q[0] - p[0], da = (q[1] - p[1]) * .405, m = Math.hypot(ds, da) || 1, ns = da / m, na = -ds / m; for (const e of [0, 1]) { ten(s, a, e ? 0 : -ATSU, pos); nor.push(ns, -Math.sin(a) * na, Math.cos(a) * na); uv.push(s, e); } } for (let i = 0; i < (wa ? n : n - 1); i++) { const a = o + i * 2, b = o + ((i + 1) % n) * 2; ix.push(a, b, a + 1, b, b + 1, a + 1); } };
    ANA.forEach(([s, a, rs, ra], i) => { const l = []; if (i < 4) { for (let j = 0; j < 40; j++) { const w = j / 40 * 2 * PI; l.push([s + Math.cos(w) * rs, a + Math.sin(w) * ra / .405]); } obi(l, true); } else { const e = ra / .405; for (let j = 0; j <= 60; j++) { const w = PI * 1.5 - j / 60 * PI, x = s + Math.cos(w) * rs, q = a + Math.sin(w) * e; if (x < owari(q) - .004) { if (!l.length) l.push([owari(q), q]); if (j % 2 === 0 || !l[1]) l.push([x, q]); } } this.kado = l[0][1]; for (let x = s + .08; x < owari(a + e); x += .08) l.push([x, a + e]); obi(l, false); } });
    for (const [a, f, h] of KIRE) obi([...Array(17).keys()].map(j => { const q = (j - 8) / 8; return [f * (1 - Math.abs(q)), a + q * h / .405]; }), false);
    { const l = []; const p0 = ANA[4][1] + ANA[4][3] / .405, p1 = 2 * PI + this.kado; for (let j = 0; j <= 90; j++) { const a = p0 + (p1 - p0) * j / 90; l.push([owari(a), a]); } obi(l, false); const [a0, , h0] = KIRE[0], [a1, , h1] = KIRE[1], w0 = h0 / .405, w1 = h1 / .405; for (const [p, q] of [[a0 + w0, a1 - w1], [a1 + w1, a0 - w0 + 2 * PI]]) obi([...Array(20).keys()].map(j => [0, p + (q - p) * j / 19]), false); }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); this.kuchi = add(ge, zai(VERT, KUCHI, U1, D));
    // ほこり
    const n = SP ? 46 : 80, r = new Float32Array(n * 4).map(ran(7)), hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); hg.setAttribute('aR', new T.BufferAttribute(r, 4)); this.hP = [new T.Vector4(), new T.Vector4(-NAGA / 2 + .3, .3, -.1, 0)]; this.hD = [new T.Vector4(0, 1, 0, 0), new T.Vector4(-.8, .6, 0, 0)];
    this.hm = zai(HOKOV, HOKOF, { uP: { value: this.hP }, uD: { value: this.hD }, uIki: U1.uIki, uPx: { value: 1000 }, uKi: { value: 0 } }, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); this.hoko = new T.Points(hg, this.hm); this.hoko.frustumCulled = false; this.hoko.renderOrder = 4; g.add(this.hoko);
    g.position.copy(ba.p); g.rotation.y = ba.y; k.scene.add(g); g.updateMatrixWorld(true);
    this.ana = ANA.map(([s, a]) => { const q = []; ten(s, a, .02, q); return v3(...q).applyMatrix4(g.matrixWorld); }); this.kuchiba = v3(-NAGA / 2, .1, -.2).applyMatrix4(g.matrixWorld); this.tsuyo = 0; this.nerai = 0; this.naga = 8; this.ima = -1; this.haya = 2;
  }
  fuku(i) { const q = []; ten(ANA[i][0], ANA[i][1], 0, q); this.hP[0].set(q[0], q[1], q[2], 0); this.ima = i; this.nerai = 1; if (this.tsuyo < .05) this.naga = ANA[i][0]; }           // i 番の穴から息がぬける
  yamu() { this.nerai = 0; }
  ugoku(dt, px) { const k = 1 - Math.exp(-dt * (this.nerai > this.tsuyo ? 16 : 5)); this.tsuyo += (this.nerai - this.tsuyo) * k; if (this.ima >= 0) this.naga += (ANA[this.ima][0] - this.naga) * (1 - Math.exp(-dt * 20)); this.iki.x = this.naga; this.iki.y = this.tsuyo; if (this.ima >= 0) this.iki.z = (this.iki.z + dt * HIBIKI[this.ima].f / 150) % 6283.1853; this.iki.w = this.tsuyo; this.hm.uniforms.uKi.value += dt * (.4 + this.tsuyo); this.hm.uniforms.uPx.value = px; this.hoko.visible = this.tsuyo > .01; }
}
