/* © mitsulab. 03 音楽考古学：石（セイキロスの墓碑）。字の彫り・傷・土の厚みを高さの画にし、斜めの光で浮かべる（cm） */
import { T, SP } from '../kara.js';
import { zai, ichimai, egaku, housen, soroeru, katamari, v3 } from './hikari.js';
const D2 = Math.PI / 180, PH0 = -114 * D2, PH1 = 114 * D2, YH = 62, RR = 11.9, XW = (PH1 - PH0) * RR, TAKA = 76;
export const hankei = y => 12.78 - .0405 * y;
const W = SP ? 1280 : 2048, H = SP ? 1680 : 2688, MW = 512, MH = 672, PX = W / XW, PY = H / YH;
const half = (w, h, format, mips, min) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format, depthBuffer: false, generateMipmaps: mips, minFilter: min || (mips ? T.LinearMipmapLinearFilter : T.LinearFilter), magFilter: T.LinearFilter });
const KATACHI = `
#define TS 12.8
const float PH0=${PH0.toFixed(6)},PH1=${PH1.toFixed(6)},RR=11.9,XW=${XW.toFixed(5)},YH=62.;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
float fine(sampler2D t,vec2 p){return (texture(t,p).r-.5)/.44;}
float clod(sampler2D t,vec2 p){return (texture(t,p).a-.4)/.18;}
float midh(sampler2D t,vec2 p){return (texture(t,p).b-.5)/.16;}
float clol(sampler2D t,vec2 p,float l){return (textureLod(t,p,l).a-.4)/.18;}
float midl(sampler2D t,vec2 p,float l){return (textureLod(t,p,l).b-.5)/.16;}
float finl(sampler2D t,vec2 p,float l){return (textureLod(t,p,l).r-.5)/.44;}
`;
// 固まった土：響きでは落ちず、指ではらうまで字をおおう音節（句の途中に散らす。句の終わりは入れない）
export const KATAI = [6, 9, 13, 17, 21, 24, 26];
// 音の符号の角度（音節ごと。二つ以上の音で歌う音節は、左から順に）
const SHIRUSHI = [[-84.4], [-52], [-9.1], [23.8, 34.8, 45.9], [76], [-80], [-47.2], [-17.2], [22, 31.8], [61], [-75.2], [-37, -29.6], [24.3], [63.5], [81], [-79], [-42.7, -36.9], [-4.9], [28.9], [56.4, 64.4], [-73.6], [-45], [-17.8], [13.2], [49.5], [-70.9], [-38.1], [-2.6], [41.1, 48.6, 56.8]];
// くり返しの凹凸：結晶の粒と小さな穴はここで計算し、うねりと土のかたまりは画から
const TILE = `
uniform sampler2D uMid,uClod;
vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.103,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
vec2 saibo(vec2 u,float n,float s){u*=n;vec2 c=floor(u);float a=9.,b=9.,h=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=c+vec2(i,j);vec4 r=h4(mod(g,n)+s);vec2 e=g+r.xy-u;float d=dot(e,e);if(d<a){b=a;a=d;h=dot(r.zw-.5,e)*2.;}else b=min(b,d);}return vec2(h,sqrt(b)-sqrt(a));}
float vn(vec2 u,float n,float s){u*=n;vec2 c=floor(u),f=fract(u);f=f*f*(3.-2.*f);return mix(mix(h4(mod(c,n)+s).x,h4(mod(c+vec2(1,0),n)+s).x,f.x),mix(h4(mod(c+vec2(0,1),n)+s).x,h4(mod(c+1.,n)+s).x,f.x),f.y)*2.-1.;}
float ana(vec2 u,float n,float s,float p){vec2 w=vec2(vn(u,n*3.,s+7.),vn(u,n*3.,s+19.))*.16/n;u=(u+w)*n;vec2 c=floor(u);float m=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=c+vec2(i,j);vec4 r=h4(mod(g,n)+s);if(r.w>p)continue;vec2 e=g+.2+r.xy*.6-u;float z=mix(.06,.26,r.z*r.z);m=max(m,exp(-pow(dot(e,e)/(z*z),1.4))*mix(.45,1.,r.z));}return m;}
void main(){vec2 u=vUv;vec2 a=saibo(u,150.,3.),b=saibo(u,62.,71.);
 float f=a.x*.55+b.x*.75-.10*exp(-a.y*9.)+.10*vn(u,220.,5.)+.12*vn(u,90.,8.)+.1*vn(u,400.,31.);
 o=vec4(clamp(f*.44+.5,0.,1.),max(ana(u,17.,3.,.34),ana(u,40.,57.,.22)*.7),texture(uMid,u).r,texture(uClod,u).r);}`;
const BASE = KATACHI + `
uniform sampler2D uG,uT1;uniform vec4 uKake[12];
void main(){vec2 p=vec2(vUv.x*XW,vUv.y*YH),t=p/TS;
 float G=texture(uG,vUv).r,f1=fine(uT1,t),f2=fine(uT1,rot(p,.6)/TS/1.7+vec2(.3,.1)),pi=texture(uT1,rot(p,.4)/TS/1.35).g,m1=midh(uT1,t/1.6),m2=midh(uT1,rot(p,1.1)/TS/4.1+vec2(.2,.4)),c1=clod(uT1,t),c2=clod(uT1,rot(p,.8)/TS/2.3+vec2(.5,.2));
 float h=-G*clamp(1.+.10*m1+.05*f2,.6,1.25)-pi*.045+m1*.006+m2*.012+f1*.0026+f2*.002,w=0.;
 for(int i=0;i<12;i++){vec4 k=uKake[i];vec2 r=vec2(floor(k.z)/100.,fract(k.z)*10.);float q=length((p-k.xy)/r)+.16*m1+.07*c1,a=ss(1.12,.72,q),d=k.w*a*(1.-.35*clamp(q,0.,1.))+a*.03*(.8*c2+.6*f2);if(a>0.){h=min(h,h*(1.-a)-d);w=max(w,a);}}
 o=vec4(h,max(ss(.018,.062,G)*.9,pi*.7),w,G);}`;
const AWASE = KATACHI + `
uniform sampler2D uS,uM,uT1;uniform vec4 uK[${KATAI.length}],uKf[${KATAI.length}];                 // uK＝固まった所（まん中と幅）、uKf＝まわりが落ちて塊だけが残ったか・塊の残り
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=vec2(vUv.x*XW,vUv.y*YH),t=p/TS;vec4 s=texture(uS,vUv);float M=texture(uM,vUv).r*1.2,c1=clod(uT1,t),c2=clod(uT1,rot(p,.8)/TS/2.3+vec2(.5,.2)),c3=clod(uT1,rot(p,2.2)/TS/5.6+vec2(.7,.1)),f1=fine(uT1,t),f2=fine(uT1,rot(p,1.7)/TS/2.7),
 ar=ss(-.9,1.1,midh(uT1,p/TS/6.3+vec2(.13,.71))+.5*midh(uT1,p/TS/2.9+.4)),is=ss(.25,.9,texture(uT1,rot(p,.9)/TS/2.1+vec2(.2,.6)).g),
 Mb=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472+.4;Mb+=texture(uM,vUv+vec2(cos(a),sin(a))*(.55+.12*float(i))/vec2(XW,YH)).r*.2;}                              // Mb＝まわり 1 cm の土の残り。塊は、まん中ほど厚い。厚みは所ごとにちがう（4〜8 mm）
 float tk=ss(-1.3,1.6,midh(uT1,p/TS/9.5+vec2(.41,.27))+.6*c3),e=M*1.55-.62+.10*c1+.07*c2+.10*f1+.10*f2,k=clamp(e,0.,1.),hs=e>0.?.003+.105*pow(k,1.25)+.15*ss(.34,1.04,M)*min(M,1.2)+ss(.38,1.17,Mb)*(.05+.48*tk+.24*tk*ss(24.,4.,p.y))-.55*s.a*(1.-.75*k)+(.040*c1*mix(.30,1.35,ar)+.036*c2*mix(.55,1.25,ar)+.050*c3+.030*f2*ar+.008*f1+.075*is)*ss(0.,.62,e):-9.;
 float h=s.r;if(s.a>.02)h=max(h,-.058+.006*c1);float so=hs>h?ss(0.,.02,hs-h):0.;so=max(so,.46*ss(.06,.80,Mb)*ss(-.35,1.35,f1+.5*f2+.6*c1+.4*c2));                                     // ふちのまわりは、粒まじりにうすく
 // 響きのあとに残った塊：厚みは半分以下。ふちは、石の色が透ける膜から粉へほどけ、まわりに小さな粒が散る
 float hi=max(h,hs),ko=0.,kz=0.;for(int i=0;i<${KATAI.length};i++){vec4 a=uK[i];if(uKf[i].x<=0.||a.z<=0.)continue;float u=fract(float(i)*.618+.2)*.6-.3;vec2 d=p-a.xy;float l=length(vec2(d.x+u*d.y,d.y-.35*u*d.x)/a.zw);ko=max(ko,uKf[i].x*ss(1.65,1.05,l)*ss(3.0,6.0,p.y));kz=max(kz,uKf[i].y*ss(1.5,.45,l+.10*c2));}
 if(ko>0.){vec2 wq=vec2(midh(uT1,p/TS/1.15+vec2(.17,.61)),midh(uT1,rot(p,1.2)/TS/1.15+vec2(.53,.09)))*.42+vec2(c1,c2)*.13;float Mq=texture(uM,vUv+wq/vec2(XW,YH)).r*1.2,Mw=0.;for(int i=0;i<8;i++){float a=float(i)*.7854+.2;Mw+=texture(uM,vUv+(vec2(cos(a),sin(a))*(1.25+.13*float(i))+vec2(0.,.35))/vec2(XW,YH)).r*.15;}
  float n=.17*c1+.13*c2+.11*f1+.09*f2,cv=ss(.10,.86,Mq+1.25*n-.03)*ss(.0,.14,Mq)*mix(.50,1.,ss(-.75,.55,c2+.8*c1+1.5*(Mq-.75))),ht=.004+.150*pow(ss(.30,1.08,Mq+.10*c3),1.35)*(.70+.6*tk)+(.024*c1+.022*c2+.015*c3+.018*f2+.010*f1+.050*is)*ss(.18,.78,Mq),h1=mix(h+.010*cv,max(h,ht),ss(.22,.66,Mq+.7*n)),
   ko1=ss(.02,.62,Mw)*ss(.62-.75*Mw,1.30-.75*Mw,f1+.55*f2+.35*c1);cv=max(cv,.62*ko1);                                        // 膜と粉
  float pk=kz*(.05+.42*ss(.02,.45,Mw))*ss(-1.3,1.,c2+.5*c1);vec2 g=p/.30,gi=floor(g);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c=gi+vec2(i,j);if(h21(c+41.9)>pk)continue;float r1=h21(c),r2=h21(c+17.3),r3=h21(c+73.1),ra=.026+.085*r3*r3*r3;vec2 e=((c+.5+.75*(vec2(r1,r2)-.5))*.30-p)*vec2(1.,mix(.8,1.25,r2));float w=1.-dot(e,e)/(ra*ra);if(w>0.){h1=max(h1,h+ra*1.1*sqrt(w));cv=max(cv,ss(0.,.4,w));}}          // 粒
  hi=mix(hi,h1,ko);so=mix(so,cv,ko);}
 o=vec4(hi,so,0.,1.);}`;
// はらう：線に沿って土の厚みを減らす。響きで落ちるとき（uKb）は、固まった所（uK＝まん中と幅）を残す
const HARAU = KATACHI + `
uniform vec4 uA,uK[${KATAI.length}];uniform vec2 uR;uniform vec3 uKb;uniform sampler2D uT1;
float mamori(vec2 p,float n){float m=0.;vec2 a=rot(p,1.9)/TS/2.2,b=rot(p,.7)/TS/.9;p+=1.1*vec2(midh(uT1,p/TS/2.2+vec2(.31,.07)),midh(uT1,a+vec2(.71,.55)))+.45*vec2(midh(uT1,b+vec2(.13,.4)),midh(uT1,b.yx+vec2(.63,.2)));
 for(int i=0;i<${KATAI.length};i++){vec4 k=uK[i];if(k.z<=0.)continue;float t=fract(float(i)*.618+.2)*.6-.3;vec2 d=p-k.xy;m=max(m,ss(uKb.y,uKb.z,length(vec2(d.x+t*d.y,d.y-.35*t*d.x)/k.zw)+n));}return m;}
void main(){vec2 p=vec2(vUv.x*XW,vUv.y*YH),d=uA.zw-uA.xy;float q=clamp(dot(p-uA.xy,d)/(dot(d,d)+1e-5),0.,1.),c=clod(uT1,p/TS),c2=clod(uT1,rot(p,.8)/TS/2.3+vec2(.5,.2)),m1=midh(uT1,p/TS/1.6),r=length(p-uA.xy-d*q)+.34*m1+.24*c2+.08*c;
 o=vec4(uR.y*ss(1.,3.2,min(p.x,XW-p.x)+.5*m1+.35*c2)*ss(uR.x*1.04,uR.x*.60,r)*clamp(1.-.13*c-.08*c2,.55,1.6)*(1.-uKb.x*mamori(p,.10*c2+.05*c)));}`;
const SENV = `precision highp float;in vec3 position;in vec4 aA,aB;out vec2 vp;flat out vec4 vA,vB;void main(){float m=max(aB.x,aB.y)*1.9;vec2 d=aA.zw-aA.xy;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x),c=(aA.xy+aA.zw)*.5;vp=c+d*position.x*(l*.5+m)+n*position.y*m;vA=aA;vB=aB;gl_Position=vec4(vp/vec2(${XW.toFixed(5)},62.)*2.-1.,0.,1.);}`,
  SENF = `precision highp float;in vec2 vp;flat in vec4 vA,vB;out vec4 o;void main(){vec2 d=vA.zw-vA.xy;float t=clamp(dot(vp-vA.xy,d)/(dot(d,d)+1e-9),0.,1.),w=mix(vB.x,vB.y,t),D=mix(vB.z,vB.w,t),q=sqrt(dot(vp-vA.xy-d*t,vp-vA.xy-d*t)+w*w*.0256)/w,v=1.08-q;o=vec4(max(0.,D*.5*(v+sqrt(v*v+.022))-D*.012));}`;
const HAJIME = KATACHI + `
uniform sampler2D uT1;uniform vec4 uP[7];
void main(){vec2 p=vec2(vUv.x*XW,vUv.y*YH),t=p/TS;float m1=midh(uT1,t/1.6),m2=midh(uT1,rot(p,1.1)/TS/4.1+vec2(.2,.4)),c2=clod(uT1,rot(p,.8)/TS/2.3+vec2(.5,.2)),m3=midh(uT1,rot(p,2.6)/TS/2.3+vec2(.15,.63)),
 m=ss(39.2,36.6,p.y+.9*m2+.5*m1);m=max(m,.42*ss(.2,1.3,m2+.5*m1)*ss(62.,40.,p.y));
 for(int i=0;i<7;i++){vec2 a=uP[i].xy,d=uP[i].zw-a;float w=i<4?2.5:1.75;if(uP[i].w==0.)continue;float q=clamp(dot(p-a,d)/(dot(d,d)+1e-5),0.,1.);m*=ss(w*.62,w*1.18,length(p-a-d*q)+.28*m1+.10*c2);}
 m*=mix(1.,clamp(.30+.85*ss(-.4,1.1,midh(uT1,p/TS/3.3+vec2(.44,.12))+.55*m1),0.,1.),ss(35.5,36.7,p.y));m*=1.-.50*ss(.55,1.9,m3+.35*m1);      // 上のふちの残りは、薄く、切れぎれに
o=vec4(clamp(m+.06*m1,0.,1.15)/1.2);}`;
const VERT = `
in vec3 position,normal;in vec2 aP;in float aK;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform sampler2D uH;out vec3 vW,vN;out vec2 vP;out float vK;
void main(){vP=aP;vK=aK;vec3 q=position;vec2 u=vec2((aP.x-(${PH0.toFixed(6)}))/${(PH1 - PH0).toFixed(6)},aP.y/62.);
 float h=.38*(1.-smoothstep(37.6,39.4,aP.y));if(u.x>0.&&u.x<1.&&u.y<1.)h=mix(h,textureLod(uH,u,2.5).r*(1.-smoothstep(.985,1.,u.y)),smoothstep(0.,.02,u.x)*(1.-smoothstep(.98,1.,u.x)));q.xz+=normalize(position.xz+1e-5)*h;
 vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = KATACHI + `
in vec3 vW,vN;in vec2 vP;in float vK;uniform sampler2D uH,uS,uM,uT1,uAlb,uLum;uniform vec4 uSpot;uniform vec2 uKm,uMu;uniform float uKura,uNn;uniform vec4 uKami,uJi[4],uFu[6];
// uKami＝画の上はしで、石が影へ沈む高さ（始まりと終わり）と強さ。uJi・uFu＝いま鳴っている字と符号（左右の端・行の高さ・明るさ）、uNn＝鳴っているか
vec2 ktm(vec2 u,float b,float l){return vec2(finl(uT1,u+vec2(b,0.),l)-finl(uT1,u-vec2(b,0.),l),finl(uT1,u+vec2(0.,b),l)-finl(uT1,u-vec2(0.,b),l))/(2.*b*TS);}
vec2 ktb(vec2 u,float b,float l){return vec2(midl(uT1,u+vec2(b,0.),l)-midl(uT1,u-vec2(b,0.),l),midl(uT1,u+vec2(0.,b),l)-midl(uT1,u-vec2(0.,b),l))/(2.*b*TS);}
// 割れ口の粒：砂糖のような結晶の、ひとつずつ向きのちがう小さな面（xy＝かたむき、z＝明るさ）
vec3 tsubu(vec2 p){vec2 i=floor(p),f=p-i,b=i;float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y),r=c-i+vec2(h21(c),h21(c+37.7))-f;float e=dot(r,r);if(e<d){d=e;b=c;}}return vec3(h21(b+11.3),h21(b+71.9),h21(b+5.1))-.5;}
// 灰色の細い筋：石の中を通る面なので、割れ口にもそのままつづく。x＝細い線、y＝まわりのにじみ
vec2 suji(vec3 a,float l){float w=midl(uT1,a.xy/23.+vec2(.1,.3),l),u=midl(uT1,vec2(a.z,a.y)/8.3+vec2(.6,.2),l),v=midl(uT1,a.xz/19.+vec2(.4,.8),l),s=dot(a,vec3(.50,.66,.56))+1.7*w+.45*u,q=abs(fract(s/5.9+.31)-.5)*5.9,s2=dot(a,vec3(-.71,.55,.44))+1.3*v+.40*u,q2=abs(fract(s2/7.7+.12)-.5)*7.7;
 float k=ss(-.7,.9,v+.4*u),k2=ss(-.3,1.1,w-.3*u);return vec2(max(exp(-jijo(q/(.055+.075*k)))*k,.8*exp(-jijo(q2/(.045+.05*k2)))*k2),max(exp(-jijo(q/.62))*k,.7*exp(-jijo(q2/.45))*k2));}
void main(){
 vec2 q=vec2((vP.x-PH0)/(PH1-PH0),vP.y/YH),p=vec2(q.x*XW,vP.y),t=p/TS,dq=fwidth(vP)*vec2(RR,1.);if(dq.x>1.)dq.x=dq.y;float px=max(dq.x,dq.y),R=length(vW.xz);
 bool ue=vP.y>80.;vec3 N=normalize(vN),Tn=ue?vec3(uMu.x,0.,-uMu.y):normalize(vec3(N.z,0.,-N.x)),Bn=ue?vec3(uMu.y,0.,uMu.x):vec3(0.,1.,0.),V=normalize(uEye-vW);   // 上の面は、平らな置き方で
 float dR=fwidth(R),fu=ue?0.:ss(67.,75.,vP.y);p.y+=fu*max(0.,12.3-R);t=p/TS;px=max(px,dR*fu);                                     // 頭のふちと欠けは、面にそって測る（のびた縞を出さない）
 float in1=step(0.,q.x)*step(q.x,1.)*step(q.y,1.)*ss(0.,.015,q.x)*ss(1.,.985,q.x)*ss(1.,.985,q.y);
 // 高さの傾き。離れて見るときは、細かさを画の目に合わせる
 float e=max(1./uKm.x,px*.75);vec2 ex=vec2(e/XW,0.),ey=vec2(0.,e/YH),gx=vec2(0.);float lod=max(0.,log2(e*uKm.x));vec4 hc=textureLod(uH,q,lod);float h0=hc.r,so=hc.g,soto=0.,mb=midh(uT1,t/1.6),mc=midh(uT1,rot(p,1.1)/TS/4.1+vec2(.2,.4));
 vec2 g=vec2(textureLod(uH,q+ex,lod).r-textureLod(uH,q-ex,lod).r,textureLod(uH,q+ey,lod).r-textureLod(uH,q-ey,lod).r)/(2.*e)*in1;
 float f=.012;vec2 k=t*2.6;float fd=ss(.05,.012,px);g+=vec2(fine(uT1,k+vec2(f,0.))-fine(uT1,k-vec2(f,0.)),fine(uT1,k+vec2(0.,f))-fine(uT1,k-vec2(0.,f)))*mix(.018,.007,in1)*fd;
 float l1=max(0.,log2(px*80.)),l2=max(0.,l1-1.2),bk=max(.0014,px*.55/TS),hd=ss(60.5,63.5,vP.y);
 if(in1<.99){vec2 b=vec2(.004,0.),t2=rot(p,.8)/TS/2.3+vec2(.5,.2);soto=ss(38.6,37.7,vP.y+.9*mc+.5*mb);so=mix(soto,so,in1);
  g+=(vec2(midl(uT1,t+b,l1)-midl(uT1,t-b,l1),midl(uT1,t+b.yx,l1)-midl(uT1,t-b.yx,l1))*mix(.35,.13,hd)*(1.-soto)+vec2(clol(uT1,t+b,l1)-clol(uT1,t-b,l1),clol(uT1,t+b.yx,l1)-clol(uT1,t-b.yx,l1))*.34*soto+soto*rot(vec2(clol(uT1,t2+b,l2)-clol(uT1,t2-b,l2),clol(uT1,t2+b.yx,l2)-clol(uT1,t2-b.yx,l2)),-.8)*.24)*(1.-in1);}
 // 結晶の粒：割れ口ではざくざくと、地の面ではごく浅く
 vec3 tb=vec3(0.);g+=ktm(t,bk,max(0.,l1-.4))*.010*(1.-so);if(vK>.01){tb=tsubu(p/.135)*ss(.16,.05,px);g+=(ktb(t+.31,max(bk,.003),l1)*.13+rot(ktb(rot(p,.9)/TS/.42+vec2(.33,.17),max(bk*1.6,.003),l1+1.2),-.9)*.058+tb.xy*.52)*vK;}
 float rr=ue?1.:RR/R;vec3 n=normalize(N-Tn*g.x*rr-Bn*g.y),nb=normalize(n+(Tn*tb.x*rr+Bn*tb.y)*.31*vK);                                     // nb＝割れ口の粒のかげは、石にしみた光でやわらぐ（きらめきだけが粒どおり）
 // 光の方へ高さの画をたどる
 vec2 sd=(vP-uSpot.xy)*vec2(RR,1.);float dama=uSpot.w*ss(2.05,.25,length(sd*vec2(1.,.80))/uSpot.z+.07*midh(uT1,t/2.4));vec3 L=normalize(mix(uL,N*.40-Tn*.78+vec3(0.,.48,0.),dama));
 float Lt=dot(L,Tn),Ln=dot(L,N),Lc=max(Ln,.02),sh=1.,jit=ign(gl_FragCoord.xy);
 if(in1>0.&&Ln>-.15){vec2 st=vec2(Lt*RR/R/XW,L.y/YH);for(int i=0;i<${SP ? 9 : 12};i++){float d=.020*pow(${SP ? '1.60' : '1.44'},float(i)+jit),l=max(lod,log2(d*uKm.x*SA*.9));sh=min(sh,(h0+Lc*d+d*d*Lt*Lt/(2.*R)-textureLod(uH,q+st*d,l).r)/(d*SA)*.5+.62);}sh=ss(0.,1.,sh);sh=mix(1.,sh,in1);}
 if(vP.y>60.&&dot(N,uL)>-.2)sh=min(sh,mix(1.,kage(vW,N,2.2),ss(60.,62.,vP.y)));          // 柱頭の張り出しが、くびに落とす影
 vec2 h5=textureLod(uH,q,5.4).xy;float mz=exp(-jijo((vP.y-70.45)/.55))+.5*exp(-jijo((vP.y-67.1)/.85)),ao=mix(1.-.5*soto*ss(.5,-1.3,clod(uT1,t)),1./(1.+(13.+17.*ss(.03,.30,h5.y)*(1.-so))*max(0.,textureLod(uH,q,3.6).r-h0)+5.*max(0.,h5.r-h0)),in1)*(1.-.50*mz*(1.-.6*vK)),cont=1.-.55*exp(-vW.y/3.2);
 // 色：石・ほこり・土
 vec4 s=texture(uS,q);float m1=mb,M=mix(max(soto,.42*ss(.2,1.3,mc+.5*m1)*ss(62.,40.,vP.y)),texture(uM,q).r*1.2,in1),c1=clod(uT1,t),lum=texture(uLum,t).r*2.,qx=1.-abs(1.-abs(q.x));vec3 A=texture(uAlb,clamp(vec2(qx,(ue?vP.y-32.:vP.y)/76.),vec2(.004),vec2(.996,.997))).rgb;A*=A;A*=1.+.07*fine(uT1,t*1.3)*fd;
 vec3 a3=ue?vec3(vP.x*RR,76.,vP.y-94.):vec3(sin(vP.x)*R,vP.y,cos(vP.x)*R);float l4=max(0.,l1-1.);
 if(vP.y>62.){float wr=clol(uT1,rot(p,1.9)/TS/1.7+vec2(.2,.9),l1);A=mix(A,vec3(.545,.520,.482)*(1.+.08*c1+.06*wr),vK*.55)*(1.+.18*tb.z*vK);                                     // 割れ口は、白く粗い
  A=mix(A,vec3(.455,.335,.210),.34*ss(.0,1.6,midl(uT1,rot(p,2.)/TS/2.9+vec2(.3,.6),l4)+.35*c1+.4*mz));}                                                           // 土の中でついた黄土色
 vec2 sj=suji(a3,l4)*mix(.42,1.,hd);A=mix(A,vec3(.285,.285,.315),clamp(sj.x*.62+sj.y*.20,0.,.8));
 if(vP.y>56.){float ue1=ue?1.:ss(74.4,75.9,vP.y),am=ss(56.,66.,vP.y)*ss(76.,71.,vP.y)*ss(-.1,1.5,midl(uT1,vec2(p.x/5.3+.2,vP.y/71.+.4),l4)+.35*mb),                 // 雨の筋・くぼみ・上むきの面に、黒ずみ
  yo=clamp(.62*mz+.46*ue1+.46*am,0.,1.)*ss(-1.2,1.0,.8*c1+.7*mb+.35)*(1.-.55*vK),tn=textureLod(uT1,rot(p,.5)/TS/1.7+vec2(.3,.7),l1).g;
  A=mix(A,vec3(.175,.160,.142),yo*.66);A=mix(A,vec3(.105,.097,.086),ss(.26,.72,tn)*mix(.34,.66,ss(-.3,1.1,mc+.6*mb+.8*ue1))*ss(58.,64.,vP.y)*(1.-.5*vK));}
 float moto=ss(39.6,36.4,vP.y+.9*mc+.5*mb),hk=midh(uT1,vec2(p.x/31.,p.y/3.7)+.2),film=clamp(.05+.80*sqrt(clamp(M,0.,1.))+.10*m1,0.,1.)*ss(-.9,1.,c1+.8*m1)*.58;film=max(film,moto*clamp(.27+.14*hk+.11*c1+.09*mb+.13*midl(uT1,vec2(p.x/28.,p.y/2.1)+vec2(.7,.1),l1+2.4),0.,.60));film=max(film,in1*ss(.0,.38,h5.g+.04*c1)*clamp(.60+.16*hk+.16*c1+.12*mb,0.,.88));     // はらったあとも、石の目に、こすれた薄い汚れが残る
 if(in1>0.){float yu=.12*midl(uT1,vec2(p.y/3.1,p.x/9.)+.3,l1),ko=0.;for(int i=0;i<3;i++){float d=i==0?.40:i==1?1.1:2.3;ko+=(i==0?.85:i==1?.66:.46)*textureLod(uH,q+vec2(yu*d/XW,d/YH),i==0?3.2:i==1?4.:4.8).g;}ko*=(1.-so)*in1;film=max(film,min(.78,ko*1.2*ss(-1.2,1.,clol(uT1,vec2(p.x/3.4,p.y/11.)+.17,l1)+.5*c1)));film=max(film,min(.95,ko*2.6)*ss(.55,1.25,clol(uT1,t*1.9+.37,l1)+.25*c1));}     // 塊の下に、こぼれた粉のすじと粒
 A=mix(A,vec3(.385,.278,.178)*(.8+.2*lum),film);A=mix(A,vec3(.215,.147,.092)*(.75+.25*lum),s.g*in1*.94*(1.-.55*uKami.z*ss(uKami.x,uKami.y,vP.y)));                                                     // 彫りの溝には、濃い土
 // 土：厚い所は湿って濃く、ふちとむき出しの所は乾いて淡い。小石がまじる
 float sm=clamp(.46+.40*midh(uT1,rot(p,1.3)/TS/7.3+vec2(.6,.2))+.24*mc+.34*(M-.85)+.10*c1,0.,1.),is=ss(.30,.8,textureLod(uT1,rot(p,.9)/TS/2.1+vec2(.2,.6),l1).g);vec3 D=mix(vec3(.306,.230,.157),vec3(.150,.098,.060),sm)*(.42+.58*lum)*(1.+.10*c1);D=mix(D,vec3(.40,.345,.28)*(.8+.35*lum),is*.75*(1.-.4*sm));A=mix(A,D,so);
 vec3 key=uKey*mix(1.,2.2*mix(.42,1.,ss(.25,.85,dot(N,V)))*mix(.60,1.,ss(-.35,.45,dot(N,uL))),dama);if(ue)A*=mix(1.,.16,ss(120.,170.,vP.y));
 float km=uKami.z*ss(uKami.x,uKami.y,vP.y+.13*vW.x+.5*sin(vW.x*.55+.5)+.45*mc),kl=1.-.70*km;key*=kl*kl;                 // 窓の光が、上の方までは届かない
 float ro=mix(mix(mix(.46,.36,vK),.62,hd*(1.-vK)),mix(1.,.74,sm*so),max(so,film*.8));vec3 kk=vec3(.44,.34,.25)*(1.-so)*mix(1.,.55,max(hd,vK)),E;for(int c=0;c<3;c++){vec3 a=normalize(mix(nb,N,kk[c]));float S=so<.5?pow(sh,c==0?.62:c==1?.76:.90):sh;
  E[c]=key[c]*area(dot(a,L))*S+uAmb*irr(a)[c]*ao*cont+uKey[c]*vec3(.13,.062,.03)[c]*max(0.,.5-a.y*.5)*exp(-vW.y/24.)*(.45+.55*max(0.,-N.x));}
 float nv=max(0.,dot(n,V)),sp=ggx(n,V,L,ro,.045)*(1.-so*(1.-.30*sm))*(1.-film*.7);vec3 rf=reflect(-V,n);
 vec3 c=A*E+key*sp*area(dot(n,L))*sh+utsuri(rf,ro)*uAmb*(.035+.5*pow(1.-nv,5.))*(1.-so)*(1.-ro*.6)*ao;
 c*=1.-.46*km;
 // 鳴っているあいだ、低い日の光が、その字と符号の溝にだけ届く
 if(uNn>0.&&in1>.5){float q1=0.;for(int i=0;i<4;i++){vec4 a=uJi[i];if(a.w>0.&&p.y>a.z-.5&&p.y<a.z+2.98)q1=max(q1,a.w*ss(-.10,.10,p.x-a.x)*ss(-.10,.10,a.y-p.x));}
  for(int i=0;i<6;i++){vec4 a=uFu[i];if(a.w>0.&&p.y>=a.z+2.98&&p.y<a.z+4.98)q1=max(q1,a.w*ss(-.05,.05,p.x-a.x)*ss(-.05,.05,a.y-p.x));}
  if(q1>0.){vec3 La=normalize(N*.32-Tn*.86+vec3(0.,.40,0.));float hi=area(dot(n,La));c+=q1*(1.-so)*ss(.004,.030,s.a)*mix(A,vec3(.58,.42,.27),.48)*vec3(5.5,3.75,2.35)*(.10+1.12*hi)*mix(.55,1.,ao);}}
 o=vec4(c*uKura,1./gl_FragCoord.w);}`;

// 画の一部の四角（cm）だけに書く
const shikaku = (rt, w, h, X0, X1, Y0, Y1) => { const a = Math.max(0, Math.floor(X0 / XW * w)), b = Math.max(0, Math.floor(Y0 / YH * h)), c = Math.min(w, Math.ceil(X1 / XW * w)), d = Math.min(h, Math.ceil(Y1 / YH * h)); if (c <= a || d <= b) return false; rt.scissor.set(a, b, c - a, d - b); rt.scissorTest = true; return true; };
export const SHIKI = () => [ichimai(TILE, {}), ichimai(BASE, {}), ichimai(HAJIME, {}), ichimai(AWASE, {}), zai(VERT, FRAG, {}), ichimai(HARAU, {}), new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: SENV, fragmentShader: SENF })];
export class Ishi {
  constructor(on) { this.on = on; this.yaw = 0; this.aA = new T.Vector4(); this.bA = new T.Vector2(); }
  async yomu(k, url) {                                                    // 素材
    const [sen, mid, clod, lum, alb] = await Promise.all([k.json(url('sen.json')), k.tex(url('mid.webp'), { srgb: false, repeat: true }), k.tex(url('clod.webp'), { srgb: false, repeat: true }), k.tex(url('lum.webp'), { srgb: false, repeat: true, aniso: 8 }), k.tex(url('alb.webp'), { srgb: false, aniso: 8 })]);
    this.sen = sen; this.t = { mid, clod, lum, alb };
  }
  tsukuru(k, T1, geo) {                                                   // T1＝くり返しの画の入れもの（琴・笛と共通）
    const r = k.r, S = new Float32Array(this.sen.S), n = S.length / 8, t = this.t;
    // くり返しの画
    this.t1 = new T.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 });
    egaku(r, ichimai(TILE, { uMid: { value: t.mid }, uClod: { value: t.clod } }), this.t1); T1.value = this.t1.texture;
    // 彫り：線ごとの四角を、深い方をとって重ねる
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const ib = new T.InstancedInterleavedBuffer(S, 8); g.setAttribute('aA', new T.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('aB', new T.InterleavedBufferAttribute(ib, 4, 4)); g.instanceCount = n;
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
      vertexShader: SENV, fragmentShader: SENF });
    const G = half(W, H, T.RedFormat, false), sc = new T.Scene(), ms = new T.Mesh(g, m), cam = new T.Camera(); ms.frustumCulled = false; sc.add(ms); r.setRenderTarget(G); r.clear(); r.render(sc, cam); r.setRenderTarget(null);
    // 石の面（動かない）
    const X = ph => (ph * D2 - PH0) * RR, K = [[-2, 50.6, 1.5, 1.7, .16], [16, 46.2, 1.8, 1.7, .2], [25, 43.4, 1, .9, .1], [-19, 32.4, .9, .8, .1], [-13, 30.8, .7, .5, .07], [-33, 33.6, .45, .8, .06], [-22, .2, 3.4, 1.5, .5], [18, .1, 5.2, .9, .4], [52, .3, 2.6, 1.6, .5], [-64, .1, 3, 1.1, .4], [3, 0, 2.2, .7, .3], [34, 1, .8, .7, .1]].map(a => new T.Vector4(X(a[0]), a[1], Math.floor(a[2] * 100) + a[3] / 10, a[4]));
    this.s = half(W, H, T.RGBAFormat, false); egaku(r, ichimai(BASE, { uG: { value: G.texture }, uT1: T1, uKake: { value: K } }), this.s); G.dispose();
    // 土の厚み
    this.m = new T.WebGLRenderTarget(MW, MH, { depthBuffer: false, generateMipmaps: false }); const P = [[-95, 34.5, -30, 35], [-30, 35, 8, 34.4], [8, 34.4, 40, 35.2], [0, 0, 0, 0], [-20, 33.6, -4, 30], [-4, 30, 14, 27.6], [14, 27.6, 22, 24.6]].map(a => new T.Vector4(X(a[0]), a[1], X(a[2]), a[3]));
    egaku(r, ichimai(HAJIME, { uT1: T1, uP: { value: P } }), this.m);
    this.kata = KATAI.map(() => new T.Vector4()); this.kf = KATAI.map(() => new T.Vector4()); this.h = half(W, H, T.RGFormat, true); this.awase = ichimai(AWASE, { uS: { value: this.s.texture }, uM: { value: this.m.texture }, uT1: T1, uK: { value: this.kata }, uKf: { value: this.kf } }); egaku(r, this.awase, this.h);
    this.hake = ichimai(HARAU, { uA: { value: this.aA }, uR: { value: this.bA }, uK: { value: this.kata }, uKb: { value: new T.Vector3(0, 1.3, 1.2) }, uT1: T1 }, { blending: T.CustomBlending, blendEquation: T.ReverseSubtractEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor });
    this.r = r;
    // 形
    this.mat = zai(VERT, FRAG, { uH: { value: this.h.texture }, uS: { value: this.s.texture }, uM: { value: this.m.texture }, uT1: T1, uAlb: { value: t.alb }, uLum: { value: t.lum }, uSpot: { value: this.spot = new T.Vector4(0, 34, 2.9, 0) }, uMu: { value: this.mu = new T.Vector2(1, 0) }, uKura: { value: 1 }, uKami: { value: this.kami = new T.Vector4(90, 98, 0, 0) }, uNn: this.nn = { value: 0 }, uJi: { value: this.ji = [0, 1, 2, 3].map(() => new T.Vector4()) }, uFu: { value: this.fu = [0, 1, 2, 3, 4, 5].map(() => new T.Vector4()) }, uKm: { value: new T.Vector2(PX, PY) } });
    this.mesh = new T.Mesh(geo, this.mat); this.mesh.layers.enable(1); this.mesh.frustumCulled = false; k.scene.add(this.mesh);
  }
  katachi() {                                                             // 回転体。上は繰形が欠けた形
    const nu = SP ? 220 : 300, n0 = SP ? 108 : 180, nv = SP ? 174 : 262, s3 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const H = new Float64Array(2048); for (let i = 0; i < 2048; i++) { const s = Math.sin((i - 1024) * 127.1 + 3.7) * 43758.5453; H[i] = s - Math.floor(s); } const g1 = q => { const f = Math.floor(q), u = q - f, a = H[(f + 1024) & 2047]; return a + (H[(f + 1025) & 2047] - a) * u * u * (3 - 2 * u) - .5; };
    const nz = (a, y, m, s) => g1(a * m + s + 1.7 * g1(y * .7 * m / 12 + s * 3)) * .6 + g1(y * m / 12 + a * m * .35 + s * 7) * .6;                          // ふぞろいなうねり（一周で m 個ほど）
    // 上の端：ゆるく開くくび → 細い帯 → 丸いふち → 平らな上の面。右の手前だけ、大きく欠けて割れ口が出る（写真で測った形）
    const SOTO = [[60, 0], [64.2, .06], [66, .28], [67.3, .60], [67.9, .80], [68.15, 1.10], [69.2, 1.16], [69.95, 1.12], [70.2, .82], [70.7, .84], [71.25, 1.34], [72.4, 1.66], [73.6, 1.74], [74.7, 1.62], [75.35, 1.32], [75.8, .84], [76, .30]], soto = y => { let i = 1; while (i < SOTO.length - 1 && SOTO[i][0] < y) i++; const [a, p] = SOTO[i - 1], [b, q] = SOTO[i], u = Math.min(1, Math.max(0, (y - a) / (b - a))); return p + (q - p) * u; };
    const WARE = [[-.02, 70, .13, 10.86], [.44, 72.6, .30, 11.05], [.20, 73.5, .22, 10.55], [.98, 74.5, 1.2, 11.25], [-.60, 75.3, 1.5, 11.2], [2.2, 74.9, 1.3, 11.2], [-2.35, 75, 1.4, 11.3], [-1.02, 73.1, -.12, 11.72], [.80, 75.0, 1.05, 11.42], [-1.45, 72.2, -.6, 11.70], [1.52, 73.7, .35, 11.66], [-.30, 69.1, .15, 11.24], [.95, 68.9, -.2, 11.20], [-.78, 75.6, 2.2, 11.15], [2.95, 73, .1, 11.6]], NW = WARE.length;                 // 割れ面：角度・高さ・かたむき・そこでの半径（はじめの七つは大きな欠け、あとは縁の小さな欠け）
    const rr = (a, y, w) => { let r = hankei(Math.min(y, 61)) + .035 * Math.sin(a * 2 + y * .05 + .6) + .025 * Math.sin(a * 5 - y * .11), k = 0; if (y > 60) { r += soto(y); const m = s3(67, 69, y); if (m > 0) r += m * (.07 * nz(a, y, 5, 2) + .05 * nz(a, y, 14, 5)); for (let i = 0; i < NW; i++) { const [b, y0, t, r0] = WARE[i], c = Math.cos(a - b); if (c < .2) continue; const q0 = (r0 - (y - y0) * t) / c + (i > 6 ? .2 * (y - y0) ** 2 : 0); if (q0 > r + .5) continue; const q = q0 + .34 * nz(a, y, 9, i + 11) + .20 * nz(a, y, 26, i + 21) + (i < 3 ? -.30 * Math.exp(-(((a + .06) / .25) ** 2) - ((y - 70.6) / 1.5) ** 2) : 0); const d = r - q, h = Math.min(1, Math.max(0, .5 + d / .36)); if (h > 0) { k = Math.max(k, Math.min(i > 6 ? .4 : 1, Math.max(0, d) / .20)); r -= d * h + .18 * h * (1 - h); } } } if (w) w.k = k; return r; };
    // 上の面：ふちと同じ所から始め、まん中の小さな穴へ
    const UE = [[1, 0], [.88, 0], [.70, 0], [.50, 0], [.30, 0], [.095, 0], [.086, -1.1], [.082, -2.6], [0, -2.7]], V = (nv + 1 + UE.length) * (nu + 1), pos = new Float32Array(V * 3), ap = new Float32Array(V * 2), nw = new Float32Array(V), ix = new Uint32Array((nv + UE.length) * nu * 6), w = {}; let o = 0, e = 0, v = 0, q = 0;
    const LS = [0], PS = [[62, 0], ...SOTO.filter(q => q[0] > 62)], YS = []; for (let i = 1; i < PS.length; i++) LS.push(LS[i - 1] + Math.hypot(PS[i][0] - PS[i - 1][0], PS[i][1] - PS[i - 1][1])); for (let j = 0, i = 1; j <= nv - n0; j++) { const l = LS[LS.length - 1] * j / (nv - n0); while (i < LS.length - 1 && LS[i] < l) i++; YS.push(PS[i - 1][0] + (PS[i][0] - PS[i - 1][0]) * Math.min(1, (l - LS[i - 1]) / (LS[i] - LS[i - 1]))); }
    const oku = (x, y, z, a, b, k) => { pos[o++] = x; pos[o++] = y; pos[o++] = z; ap[e++] = a; ap[e++] = b; nw[v++] = k; }, A = [...Array(nu + 1).keys()].map(i => { const a = -Math.PI + 2 * Math.PI * (i % nu) / nu; return [a, Math.sin(a), Math.cos(a), .40 * nz(a, 3, 7, 9) - .55 * Math.exp(-(((a - .24) / .30) ** 2)) - .34 * Math.exp(-(((a + .86) / .11) ** 2)) - .28 * Math.exp(-(((a - 1.30) / .15) ** 2))]; });
    for (let j = 0; j <= nv; j++) { const y = j < n0 ? 62 * j / n0 : YS[j - n0]; for (let i = 0; i <= nu; i++) { const [a, s, c, u] = A[i], r = rr(a, y, w); oku(s * r, y > 75 ? y + u * (y - 75) : y, c * r, i === nu ? Math.PI : a, y, w.k); } }
    for (const [f, h] of UE) for (let i = 0; i <= nu; i++) { const [a, s, c, u] = A[i], r = rr(a, 76) * f, x = s * r, z = c * r, n = 1 - f ** 4; oku(x, 76 + h + u * f ** 4 + n * (.07 * Math.sin(x * .55 + 1) * Math.sin(z * .48 + 2.2) + .025 * Math.sin(x * 1.7 + z * .9)), z, x / RR, h ? 200 : 94 + z, .18); }
    for (let j = 0; j < nv + UE.length; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1, K = (m, n) => (pos[m * 3] - pos[n * 3]) ** 2 + (pos[m * 3 + 1] - pos[n * 3 + 1]) ** 2 + (pos[m * 3 + 2] - pos[n * 3 + 2]) ** 2, h = j >= n0 && K(a, b + 1) < K(a + 1, b);   // 柱頭は、折り目が短くなる向きで三角に分ける（割れ口のふちが、のこぎりの歯にならない）
      ix[q++] = a; ix[q++] = a + 1; ix[q++] = h ? b + 1 : b; ix[q++] = h ? a : b; ix[q++] = h ? b + 1 : a + 1; ix[q++] = h ? b : b + 1; }
    const N = housen(pos, ix); for (let j = 0; j <= nv + UE.length; j++) soroeru(N, j * (nu + 1), j * (nu + 1) + nu); for (let i = 0; i <= nu; i++) soroeru(N, nv * (nu + 1) + i, (nv + 1) * (nu + 1) + i);
    return katamari(pos, N, null, ix, { aP: [ap, 2], aK: [nw, 1] });
  }
  // 音節ごとの、字のある所（cm の面の上）。どれだけ現れたかを、手元の粗い写しで数える
  tanomu(r) { const b = new Uint8Array(MW * MH * 4); r.readRenderTargetPixelsAsync?.(this.m, 0, 0, MW, MH, b).then(() => { if (b.some(v => v > 40)) this.kubaru(r, b); }, () => { }); }     // 土の厚みの読みもどしを、待たずに頼んでおく（先に使うときは、kubaru がその場で読む）
  kubaru(r = this.r, b = null) {
    if (this.g) return;
    if (!b) { b = new Uint8Array(MW * MH * 4); const gl = r.getContext(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);   // 待たずに頼んだ読みもどしの途中でも、読めるように
      r.readRenderTargetPixels(this.m, 0, 0, MW, MH, b); } this.gw = 128; this.gh = 168; const g = this.g = new Float32Array(this.gw * this.gh);
    for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++) { let s = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) s += b[((j * 4 + v) * MW + i * 4 + u) * 4]; g[j * this.gw + i] = s / 16 / 255 * 1.2; }
    for (const s of this.on) { s.x0 = (s.a * D2 - PH0) * RR; s.x1 = (s.b * D2 - PH0) * RR; s.mieta = this.arawa(s) > .62; }
    // 鳴るときに光のさす所（cm）：字は、となりの音節とのまん中まで。符号は、となりの符号とのまん中まで
    const X = a => (a * D2 - PH0) * RR, F = this.on.flatMap((s, i) => SHIRUSHI[i].map(a => [s, X(a)])); this.on.forEach((s, i) => { const a = this.on[i - 1], b = this.on[i + 1]; s.ji = [a && a.y === s.y ? (a.x1 + s.x0) / 2 : s.x0 - .6, b && b.y === s.y ? (s.x1 + b.x0) / 2 : s.x1 + .6]; s.tomo = s.o.map(() => 0); s.fu = []; });
    F.forEach(([s, x], i) => { const a = F[i - 1], b = F[i + 1]; s.fu.push([Math.max(x - 1, a && a[0].y === s.y ? (a[1] + x) / 2 : -9), Math.min(x + 1, b && b[0].y === s.y ? (x + b[1]) / 2 : 99)]); });
  }
  arawa(s) { this.kubaru(); let n = 0, q = 0; const cx = this.gw / XW, cy = this.gh / YH; for (let j = Math.floor((s.y + .3) * cy); j <= (s.y + 2.7) * cy; j++) for (let i = Math.floor(s.x0 * cx); i <= s.x1 * cx; i++) { n++; if (this.g[j * this.gw + i] < .37) q++; } return q / Math.max(1, n); }
  // 鳴っている字と符号に、日の光をともす（0.05 秒でともり、鳴り終わると 0.4 秒で消える）。ima(音節, 何音め)＝いま鳴っているか。土に隠れた所には、式の方で出さない
  tomosu(dt, ima) {
    if (!this.g) return; this.kf.forEach((f, j) => { if (f.x > 0 && f.x < 1 && (f.z += dt) > .045) { f.z = 0; f.x = Math.min(1, f.x + .2); this.naori(this.r, j); } });
    const J = this.ji, F = this.fu; let a = 0, b = 0; for (const s of this.on) { let m = 0; for (let j = 0; j < s.fu.length; j++) { const v = s.tomo[j] = Math.min(1, Math.max(0, s.tomo[j] + (ima(s, j) ? dt / .05 : -dt / .4))), w = v * v * (3 - 2 * v); if (w > 0 && b < 6) F[b++].set(s.fu[j][0], s.fu[j][1], s.y, w); m = Math.max(m, w); } if (m > 0 && a < 4) J[a++].set(s.ji[0], s.ji[1], s.y, m); }
    this.nn.value = a; for (; a < 4; a++) J[a].w = 0; for (; b < 6; b++) F[b].w = 0;
  }
  atsusa(ph, y) { this.kubaru(); const i = Math.floor((ph - PH0) * RR / XW * this.gw), j = Math.floor(y / YH * this.gh); return i < 0 || j < 0 || i >= this.gw || j >= this.gh ? 0 : this.g[j * this.gw + i]; }
  // 画面の線と石の面の交わり
  ataru(o, d) {
    const a = 12.78, b = .0405, oy = a - b * o.y, A = d.x * d.x + d.z * d.z - b * b * d.y * d.y, B = o.x * d.x + o.z * d.z + b * d.y * oy, C = o.x * o.x + o.z * o.z - oy * oy, D = B * B - A * C; if (D <= 0) return null;
    const t = (-B - Math.sqrt(D)) / A, y = o.y + d.y * t; if (t < 0 || y < 0 || y > 75) return null; const x = o.x + d.x * t, z = o.z + d.z * t; let ph = Math.atan2(x, z) - this.yaw; if (ph > Math.PI) ph -= 2 * Math.PI; if (ph < -Math.PI) ph += 2 * Math.PI; return { ph, y, x, z, t };
  }
  narasu(r) { this.aA.set(0, 1, 0, 1); this.bA.set(.01, 0); if (!shikaku(this.m, MW, MH, 0, .5, .8, 1.2)) return; const ac = r.autoClear; r.autoClear = false; egaku(r, this.hake, this.m); r.autoClear = ac; }     // 筆を、力 0 で一度だけ使って慣らす（はじめてなぞったときに止まらない）
  harau(r, p0, p1, rad, tsuyo, hibiki = 0) {                               // p＝{ph,y}。hibiki＝響きで落ちるとき（1＝固まった所には触れない、2＝固まった所のふちを薄くけずる）。減った量を返す
    this.kubaru(); const E0 = hibiki === 2 ? 1.2 : 1.3, E1 = hibiki === 2 ? .2 : 1.2; this.hake.uniforms.uKb.value.set(hibiki ? 1 : 0, E0, E1);
    const x0 = (p0.ph - PH0) * RR, x1 = (p1.ph - PH0) * RR; this.aA.set(x0, p0.y, x1, p1.y); this.bA.set(rad, tsuyo / 1.2);
    const m = rad * 1.25 + .7, chikai = j => { const f = this.kf[j], c = this.kata[j]; return f.x > 0 && c.z > 0 && X1 > c.x - c.z * 1.7 && X0 < c.x + c.z * 1.7 && Y1 > c.y - c.w * 1.7 && Y0 < c.y + c.w * 1.7; }, X0 = Math.min(x0, x1) - m, X1 = Math.max(x0, x1) + m, Y0 = Math.min(p0.y, p1.y) - m, Y1 = Math.max(p0.y, p1.y) + m, KT = KATAI.map((_, j) => j).filter(chikai), M = KT.length ? 1.8 : 0;
    if (!shikaku(this.m, MW, MH, X0, X1, Y0, Y1)) return 0; const ac = r.autoClear; r.autoClear = false; egaku(r, this.hake, this.m); r.autoClear = ac; this.nuri(r, X0 - M, X1 + M, Y0 - M, Y1 + M);          // 残った塊のそばでは、まわりの粉と粒も書き直す
    let q = 0; const cx = this.gw / XW, cy = this.gh / YH, dx = x1 - x0, dy = p1.y - p0.y, l = dx * dx + dy * dy + 1e-5;
    for (let j = Math.max(0, Math.floor(Y0 * cy)); j <= Math.min(this.gh - 1, Y1 * cy); j++) for (let i = Math.max(0, Math.floor(X0 * cx)); i <= Math.min(this.gw - 1, X1 * cx); i++) { const x = (i + .5) / cx - x0, y = (j + .5) / cy - p0.y, t = Math.min(1, Math.max(0, (x * dx + y * dy) / l)), d = Math.hypot(x - dx * t, y - dy * t); let f = Math.min(1, Math.max(0, (rad * 1.04 - d) / (rad * .44))); f *= f * (3 - 2 * f); f *= Math.min(1, Math.max(0, (Math.min(x + x0, XW - x - x0) - 1) / 2.2)); if (hibiki) for (let n = 0; n < this.kata.length; n++) { const k = this.kata[n]; if (k.z <= 0) continue; const gx = x + x0 - k.x, gy = y + p0.y - k.y, u = (n * .618 + .2) % 1 * .6 - .3, e = Math.hypot((gx + u * gy) / k.z, (gy - .35 * u * gx) / k.w), m = Math.min(1, Math.max(0, (E0 - e) / (E0 - E1))); f *= 1 - m * m * (3 - 2 * m); } const o = this.g[j * this.gw + i], n = Math.max(0, o - tsuyo * f); q += o - n; this.g[j * this.gw + i] = n; }
    if (!hibiki) for (const j of KT) { const c = this.kata[j], f = this.kf[j], a = Math.round(c.x * cx), b = Math.round(c.y * cy); let s = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) s += this.g[Math.min(this.gh - 1, Math.max(0, b + v)) * this.gw + Math.min(this.gw - 1, Math.max(0, a + u))]; s = Math.min(1, s / 5.4); if (s < .05) s = 0; if (Math.abs(s - f.y) > .25 || (!s && f.y)) { f.y = s; this.naori(r, j); } }          // 塊を指ではらうと、まわりの粒も落ちる
    return q;
  }
  // 高さの画を、その四角だけ書き直す。naori＝残った塊ひとつぶん
  nuri(r, X0, X1, Y0, Y1) { if (!shikaku(this.h, W, H, X0, X1, Y0, Y1)) return; const ac = r.autoClear; r.autoClear = false; egaku(r, this.awase, this.h); r.autoClear = ac; }
  naori(r, j) { const c = this.kata[j], a = c.z * 1.7 + .5, b = c.w * 1.7 + .5; this.nuri(r, c.x - a, c.x + a, c.y - b, c.y + b); }
  // 響きで土が落ちる：u＝0〜1 はあちこちからぱらぱらと、1 で字のまわりを落としきる。落ちた所 [角度, 高さ, 量] を返す
  kuzusu(r, s, u, R) {
    this.kubaru(); KATAI.forEach((i, j) => { const q = this.on[i], a = this.on[i - 1], b = this.on[i + 1], u = n => { const s = Math.sin(i * 12.99 + n * 78.23) * 437.58; return s - Math.floor(s); }, A = a.y === q.y ? (a.x1 + q.x0) / 2 : q.x0 - .5, B = b.y === q.y ? (q.x1 + b.x0) / 2 : q.x1 + .5; this.kata[j].set((A + B) / 2 - (j ? 0 : .95), q.y + 1.8 + .5 * u(2), q.mieta ? 0 : (B - A) / 2 + (j ? 2.3 : 1.5), 3.9 + .6 * u(4)); });   // ふちは、となりの字とのすき間に来るように。はじめの一つは、字の縦の線と重ならないよう左へ
    const P = (x, y) => ({ ph: x / RR + PH0, y }), a = s.x0 - .4, w = s.x1 - s.x0 + .8, o = [], kt = KATAI.includes(s.i), e = kt ? .3 : .9; if (kt && u < 1) return o;          // 固まった土は、角だけが落ちて、丸く残る
    if (u < 1) { const x = a + R() * w, y = s.y - .3 + R() * 5, p = P(x, y); o.push([p.ph, y, this.harau(r, p, P(x + 1.6 * R() - .8, y - .5), 1 + R() * 1.2, .6, 1)]); }
    else for (const d of kt ? [.6, 4.3] : [1.2, 3.7]) { const p = P(a + e, s.y + d); o.push([s.p * D2, s.y + d, this.harau(r, p, P(a + w - e, s.y + d), 2.3, 1.35, 2)]); }
    if (kt && u >= 1) { const j = KATAI.indexOf(s.i); if (this.kata[j].z > 0) { this.kf[j].set(.2, 1, 0, 0); this.naori(r, j); } }          // まわりが落ちて、塊だけが薄く残る（つづきは tomosu で、0.25 秒ほどかけて）
    return o;
  }
}
