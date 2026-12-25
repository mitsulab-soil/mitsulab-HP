/* さわれるグローブの描き手（素の WebGL2・外の部品なし）。長さの単位は mm。
   面＝土台の曲がり（幹・地面・石）に高さの地図を重ねた、ほんとうに出っぱった形。
   光＝ななめの日ざし（木もれ日）＋森の環境光。影は高さの地図の中を日の方へたどって求める。
   © 2026 mitsulab. All rights reserved. */
const V3 = (x, y, z) => [x, y, z];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
// 土台の面：(u,v)＝帯の中の位置（mm・v は下向き）。uC＝見ている中心、uR＝横と縦の曲がりの半径
const MEN = `
uniform sampler2D uM, uDent; uniform vec2 uC, uR, uSz, uHk;
// 地図の外：はしで折り返すだけだと、模様が対称に見えるので、折り返した先を、よこへずらし、のばす（app.js の moto と同じ式）
vec2 ori(vec2 p){ vec2 d=max(p-uSz,0.)+max(-p,0.); return (p-sign(p-uSz*.5)*d*.38+vec2(.46,.34)*d.yx)/uSz; }
float takasa(vec2 uv, float lod){ return (textureLod(uM, ori(uv), lod).r - uHk.y)*uHk.x; }
float hekomi(vec2 uv){ return textureLod(uDent, uv/uSz, 0.).r; }
uniform vec4 uMz; float mizu(vec2 uv){ return uMz.x+uMz.y*uv.x+uMz.z*uv.y; }   // 水面の高さ（mm）。w＝水があるか
void kihon(vec2 uv, out vec3 S, out vec3 T, out vec3 B, out vec3 N){
  float a=(uv.x-uC.x)/uR.x, b=(uC.y-uv.y)/uR.y; float sa=sin(a), ca=cos(a), sb=sin(b), cb=cos(b), ha=sin(a*.5), hb=sin(b*.5);
  S=vec3(uR.x*sa, uR.y*sb, -2.*uR.x*ha*ha-2.*uR.y*hb*hb); T=vec3(ca,0.,-sa); B=vec3(0.,cb,-sb); N=normalize(cross(T,B)); }
`;
const VS_MEN = HEAD + MEN + `
in vec2 a; uniform vec4 uW; uniform float uLod; uniform mat4 uVP; out vec2 vUv; out vec3 vP, vT, vB, vN;
void main(){ vec2 uv=mix(uW.xy,uW.zw,a); vec3 S,T,B,N; kihon(uv,S,T,B,N); float h=takasa(uv,uLod)-hekomi(uv); if(uMz.w>.5) h=max(h,mizu(uv)); vP=S+N*h; vUv=uv; vT=T; vB=B; vN=N; gl_Position=uVP*vec4(vP,1.); }`;

// 手：日ざしの影は、光の側から見た手の深さの画（uKm）から。空のさえぎりはカプセルの列から
const TE = `
#define NC 14
uniform vec4 uCa[NC], uCb[NC]; uniform int uCn; uniform vec3 uL, uGx, uGy, uKc; uniform vec3 uKo; uniform highp sampler2D uKm;
float teKage(vec3 p, float bi){ if(uKo.z<=0.) return 1.; vec3 d=p-uKc, q=vec3(dot(d,uGx),dot(d,uGy),dot(d,uL)); vec2 u=q.xy/uKo.x*.5+.5; if(min(u.x,u.y)<.004||max(u.x,u.y)>.996) return 1.;
  float a=6.28318*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=0., n=0.; vec2 v=vec2(cos(a),sin(a)); mat2 m=mat2(-.7373688,.6754903,-.6754903,-.7373688);
  for(int i=0;i<6;i++){ v=m*v; float z=(.5-textureLod(uKm,u+v*sqrt((float(i)+.5)/6.)*1.15/uKo.x,0.).r)*2.*uKo.y; if(z>q.z+bi){ s+=z-q.z; n+=1.; } } if(n<.5) return 1.;
  float w=(.07+s/n*.0145)/uKo.x, k=0.; for(int i=0;i<KT;i++){ v=m*v; k+=step((.5-textureLod(uKm,u+v*sqrt((float(i)+.5)/float(KT))*w,0.).r)*2.*uKo.y,q.z+bi); } return 1.-uKo.z*(1.-k/float(KT)); }
float teSora(vec3 p, vec3 n){ float v=1.; for(int i=0;i<NC;i++){ if(i>=uCn) break; vec3 A=uCa[i].xyz, ba=uCb[i].xyz-A; float s=clamp(dot(p-A,ba)/dot(ba,ba),0.,1.); vec3 d=A+ba*s-p; float l=length(d), r=mix(uCa[i].w,uCb[i].w,s);
    float c=clamp(dot(n,d/max(l,.01))*.75+.25,0.,1.); v*=1.-.80*c*min(1.,r*r/max(l*l,.01)); } return v; }
`;
const HIKARI = `
uniform sampler2D uGobo, uEnv; uniform vec3 uLc, uSh[9]; uniform vec4 uGk; uniform vec3 uCam, uFwd; uniform vec4 uFo; uniform float uSora;
vec3 sora(vec3 n){ return max(vec3(0.), uSh[0]*.282095+uSh[1]*.488603*n.y+uSh[2]*.488603*n.z+uSh[3]*.488603*n.x+uSh[4]*1.092548*n.x*n.y+uSh[5]*1.092548*n.y*n.z+uSh[6]*.315392*(3.*n.z*n.z-1.)+uSh[7]*1.092548*n.x*n.z+uSh[8]*.546274*(n.x*n.x-n.y*n.y)); }
vec3 utsuri(vec3 r, float ro){ vec2 q=vec2(atan(r.x,r.z)*.1591549+.5, .5-asin(clamp(r.y,-1.,1.))*.3183099); vec3 c=textureLod(uEnv,q,ro*5.5).rgb; return c*c*12.; }
float komorebi(vec3 p){ return mix(uGk.x, 1., texture(uGobo, vec2(dot(p,uGx),dot(p,uGy))*uGk.y+.5).r*uGk.z); }
float ggx(float nh,float a2){ float d=nh*nh*(a2-1.)+1.; return a2/(3.14159*d*d); }
vec3 aoIro(float a, vec3 c){ vec3 x=2.0404*c-.3324, y=-4.7951*c+.6417, z=2.7552*c+.6903; return max(vec3(a),((a*x+y)*a+z)*a); }
float coc(vec3 p){ float z=dot(p-uCam,uFwd), q=(z-uFo.x)/max(z,1.)*uFo.y; return clamp(q<0.?q*NB:q,-1.,1.)*.5+.5; }
`;
// 水：さざ波・底の光・映り込み
const MIZU = `
uniform sampler2D uNami; float nami(vec2 uv){ return textureLod(uNami,uv/uSz,0.).r; }
float ra(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); vec2 w=vec2(1.,0.); return mix(mix(ra(i),ra(i+w),f.x),mix(ra(i+w.yx),ra(i+w.xx),f.x),f.y); }
float zara(vec2 p, float t){ return vn(p/19.+vec2(t*.55,t*.21))*2.6+vn(p/8.3-vec2(-t*.62,t*.37))*.85+vn(p/3.7+vec2(t*.9,-t*.5))*.16; }      // 水面のさざ波（mm）
float sokohi(vec2 p, float t){ vec2 w=vec2(vn(p/17.+t*.21),vn(p/17.+9.7-t*.17)); float a=vn(p/11.+w*2.1+vec2(t*.33,-t*.15)), b=vn(p/11.-w*1.9+vec2(4.1-t*.19,t*.29)); return pow(1.-abs(a-b),11.); }   // 波が集めた、底の光の網
`;
const FS_MEN = HEAD + MEN + TE + HIKARI + MIZU + `
in vec2 vUv; in vec3 vP, vT, vB, vN; out vec4 o;
uniform sampler2D uD, uN, uVis, uAto; uniform float uVk, uYami, uT, uSuna, uHr; uniform vec4 uMt, uWa[4]; uniform vec3 uHi, uHc; // 法線の強さ・苔の透け・ぬれの下限・照り返し／指先の明かり
void main(){
  vec3 T=normalize(vT),B=normalize(vB),N=normalize(vN), V=normalize(uCam-vP); vec2 uv=vUv; float fu=-99., soko=0.; vec3 nW=N;
  if(uMz.w>.5){ fu=mizu(uv)-takasa(uv,0.); vec2 e=vec2(1.6,0.); vec2 gw=vec2(nami(uv+e.xy)-nami(uv-e.xy)+zara(uv+e.xy,uT)-zara(uv-e.xy,uT), -(nami(uv+e.yx)-nami(uv-e.yx)+zara(uv+e.yx,uT)-zara(uv-e.yx,uT)))/(2.*e.x);
    vec2 na=texture(uN,ori(uv)).rg*2.-1.; gw=gw*smoothstep(.1,2.4,fu)-na/sqrt(max(1.-dot(na,na),.2))*exp(-max(fu,0.)/.9)*.55; vec3 w=normalize(vec3(-gw,1.)); nW=normalize(T*w.x+B*w.y+N*w.z);
    if(fu>0.){ vec3 rd=refract(-vec3(dot(V,T),dot(V,B),dot(V,N)),w,.7502); soko=fu; for(int i=0;i<3;i++){ uv=vUv+vec2(rd.x,-rd.y)*soko/max(-rd.z,.35); soko=max(mizu(uv)-takasa(uv,0.),0.); } } }
  vec2 st=ori(uv); vec3 alb=texture(uD,st).rgb; vec4 nt=texture(uN,st), mt=texture(uM,st), vt=texture(uVis,st);
  vec2 nx=(nt.rg*2.-1.)*uMt.x; vec2 e=vec2(.7,0.);
  float dc=hekomi(uv); vec2 dd=vec2(hekomi(uv+e.xy)-hekomi(uv-e.xy), -(hekomi(uv+e.yx)-hekomi(uv-e.yx)))/(2.*e.x); nx+=dd;
  float nz=sqrt(max(1.-dot(nt.rg*2.-1.,nt.rg*2.-1.),.06)); vec3 n=normalize(T*nx.x+B*nx.y+N*nz);
  float ao=nt.b, ro=clamp(mt.g,.2,1.), ishi=uSuna>.5?smoothstep(.3,.7,mt.b):0., koke=uSuna>.5?0.:smoothstep(.62,.9,mt.b); ao*=1.-clamp(dc*.10,0.,.45); alb*=1.-.55*koke*smoothstep(.15,1.5,dc);   // 押された苔は葉がねて、しばらく暗い
  float nu=uMt.z; if(uMz.w>.5) nu=max(nu,smoothstep(-6.5,-1.,fu+(vn(uv/9.)-.5)*3.5+(vn(uv/2.6)-.5)*1.2)); if(uSuna>.5) nu=max(nu,max(smoothstep(.5,1.7,dc+(vn(uv/1.3)-.5)*.6), max(.62*smoothstep(.7,2.2,-dc+(vn(uv/2.1)-.5)*2.6+(vn(uv/.9)-.5)*1.2), .74*smoothstep(.15,.6,-dc)*smoothstep(.1,1.3,-dc+(vn(uv/2.1)-.5)*1.8+(vn(uv/.9)-.5))))*(1.-ishi));    // ぬれた所は色が濃くなる
  alb=mix(alb,pow(alb,vec3(1.28))*.70,nu); if(uSuna>.5) alb*=1.-.22*nu; float hada=nu*(1.-step(0.,fu))*(uSuna>.5?.35:1.); ro=mix(ro,.17,hada*.86); vec3 ns=normalize(mix(n,normalize(N+(n-N)*.55),hada));
  vec3 pb=vP-N*soko; float vis=mix(vt.r,vt.g,uVk), kg=teKage(pb+N*.2,.35), sk=teSora(pb,n), gb=komorebi(vP); kg*=mix(.34,1.,smoothstep(.44,.88,sk));   // 指のきわは暗い（ふちで 0.56、3 mm 先で 0.8、8 mm 先でほぼ元の明るさ）
  if(uCn>0){ vec3 A=uCa[0].xyz, q=uCb[0].xyz-A; float s=clamp(dot(pb-A,q)/dot(q,q),0.,1.), e=mix(.40,1.,smoothstep(1.4,6.4,length(A+q*s-pb)-mix(uCa[0].w,uCb[0].w,s))); kg*=e; sk*=e; }   // 触れている指先のすぐまわりの、細い影
  float ca=1.; if(soko>0.){ float q=smoothstep(0.,9.,soko); float l=nami(uv+vec2(3.,0.))+nami(uv-vec2(3.,0.))+nami(uv+vec2(0.,3.))+nami(uv-vec2(0.,3.))-4.*nami(uv); ca=mix(1.,.62+1.55*sokohi(uv,uT),q)*clamp(1.-l*min(soko,14.)*.42,.35,2.6); }
  float nl=dot(n,uL), ndl=max(nl,0.); float wrap=max((nl+.38)/1.38,0.); ndl=mix(ndl,wrap*wrap,koke*.6);
  vec3 E0=uLc*(gb*kg), E=E0*(vis*ca); vec3 c=alb*E*ndl;
  c+=alb*vec3(.9,1.15,.25)*E*koke*uMt.y*pow(clamp(dot(-V,uL)*.5+.5,0.,1.),2.)*.8;            // 苔の葉を透ける光
  vec2 bl=textureLod(uVis,st,4.6).ba; vec3 ba=textureLod(uD,st,4.6).rgb; c+=alb*ba*uLc*(gb*mix(bl.r,bl.g,uVk)*(1.-ao*.72)*uMt.w*mix(.45,1.,kg)); // 日なたから溝へのはね返り
  c+=alb*sora(n)*uSora*aoIro(ao,alb)*sk;
  if(uHc.r+uHc.g>.001){ vec3 q=uHi-pb; float d2=dot(q,q); q/=sqrt(d2); float g=max(dot(n,q),0.); c+=alb*uHc*g*ao/(1.+d2/uHr); }    // 指先の明かり
  for(int i=0;i<4;i++){ if(uWa[i].w<.004) continue; vec2 d=uv-uWa[i].xy; float l=length(d), q=(l-uWa[i].z)/(1.7+l*.022); c+=alb*vec3(1.,.93,.80)*(exp(-q*q)*uWa[i].w*(.16+1.25*max(dot(n,normalize(-T*d.x+B*d.y+N*l*.42)),0.))*ao); }   // 指から面を広がる、ふるえの輪
  float a2=ro*ro; a2*=a2; vec3 H=normalize(uL+V); float nh=max(dot(ns,H),0.), nv=max(dot(ns,V),.05), vh=max(dot(V,H),0.), k=ro*ro*.5, F=.04+.96*pow(1.-vh,5.), ls=max(dot(ns,uL),0.), kawa=soko>0.?0.:1.;
  c+=kawa*E*ls*ggx(nh,a2)*F/(4.*(ls*(1.-k)+k)*(nv*(1.-k)+k)+1e-3)*3.14159;
  float Fv=.04+max(1.-ro,.0)*.9*pow(1.-nv,5.); c+=kawa*utsuri(reflect(-V,ns),ro)*uSora*Fv*ao*ao*sk*.6;
  if(soko>0.){ c*=exp(-soko*vec3(.013,.0065,.0085)); float cv=max(dot(nW,V),.02), Fw=.02+.98*pow(1.-cv,5.); c=c*(1.-Fw)+utsuri(reflect(-V,nW),.10)*uSora*Fw*2.4*sk; vec3 Hw=normalize(uL+V); float hw=max(dot(nW,Hw),0.); c+=E0*min(ggx(hw,.0022),60.)*.020*.9*smoothstep(.0,.7,fu); }
  if(uYami>.001){ float ato=texture(uAto,st).r; float q=max(dot(n,vec3(-.731,.522,.439)),0.), f=.035+1.30*q*q*(.30+.70*ao*ao); vec3 y=vec3(1.,.88,.70)*ato*f; c=mix(c,y,uYami); }
  o=vec4(c,coc(vP)); }`;

// 手の形（革・石の指先・細い光の線）。面に触れる点が原点、T＝指先から手首、S＝よこ、N＝面の外
const VS_TE = HEAD + `in vec3 a; in vec3 b; in vec4 c; uniform mat4 uVP; uniform vec3 uTp,uTt,uTs,uTn; centroid out vec3 vP,vO,vNo; centroid out vec2 vA;
void main(){ vec3 p=a*.01; vP=uTp+uTt*p.x+uTs*p.y+uTn*p.z; vO=p; vNo=b; vA=vec2(c.x,c.y*3.); gl_Position=uVP*vec4(vP,1.); }`;
const VS_TEK = HEAD + `in vec3 a; uniform vec3 uTp,uTt,uTs,uTn,uL,uGx,uGy,uKc,uKo; void main(){ vec3 p=a*.01, d=uTp+uTt*p.x+uTs*p.y+uTn*p.z-uKc; gl_Position=vec4(dot(d,uGx)/uKo.x,dot(d,uGy)/uKo.x,-dot(d,uL)/uKo.y,1.); }`;
const FS_KARA = HEAD + `out vec4 o; void main(){ o=vec4(1.); }`;
// 革のしぼ（つながる 24×24 の粒）：rg＝傾き、b＝高さ、a＝むら
const FS_KAWA = HEAD + `in vec2 t; out vec4 o; vec2 h2(vec2 p){ p=mod(p,24.); vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float h(vec2 p){ vec2 i=floor(p), f=p-i; float a=9., b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), r=g+h2(i+g)*.86+.07-f; float d=dot(r,r); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return smoothstep(0.,.42,sqrt(b)-sqrt(a)); }
float vn(vec2 p,float n){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); vec2 w=vec2(1.,0.); return mix(mix(h2(mod(i,n)).x,h2(mod(i+w,n)).x,f.x),mix(h2(mod(i+w.yx,n)).x,h2(mod(i+w.xx,n)).x,f.x),f.y); }
void main(){ vec2 p=t*24.; float e=.07, a=h(p), x=h(p+vec2(e,0.)), y=h(p+vec2(0.,e)); vec2 g=(a-vec2(x,y))/e*.16; float m=vn(t*6.,6.)*.5+vn(t*12.,12.)*.3+vn(t*24.,24.)*.2; o=vec4(clamp(g,-1.,1.)*.5+.5,a,m); }`;
const FS_TE = HEAD + TE + HIKARI + `
centroid in vec3 vP,vO,vNo; centroid in vec2 vA; out vec4 o; uniform sampler2D uKw; uniform vec3 uTt,uTs,uTn,uHn; uniform float uYami, uSen;
// 節のしわ（細い三本）と、甲の三本の筋。xyz＝面のかたむき、w＝くぼみの深さ
vec4 fushi(vec3 p, vec3 c, vec3 d, vec3 u, float yure){ vec3 q=p-c; float t=dot(q,d); vec3 e=q-d*t; float r=length(e), m=smoothstep(-.25,.4,dot(e,u)/max(r,.01))*smoothstep(13.8,11.6,r), h=0., s=0.; t+=yure; for(int i=0;i<3;i++){ float x=(t-(float(i)-1.)*2.7+float(i==1)*.3)/.56, g=exp(-x*x); h+=g; s+=x*g; } return vec4(-d*s*1.1,h)*m; }
vec4 suji(vec3 p, float nz){ float m=smoothstep(69.,75.,p.x)*smoothstep(119.,108.,p.x)*smoothstep(.35,.7,nz), k=(p.x-70.)/46., h=0., s=0.; for(int i=0;i<3;i++){ float y=p.y-mix(15.,21.,k)*float(i==0)-mix(35.,31.,k)*float(i==1)-mix(52.,40.,k)*float(i==2); for(int j=0;j<2;j++){ float x=(y+(float(j)*2.-1.)*1.25)/.62, g=exp(-x*x); h+=g; s+=x*g; } } return vec4(0.,-s*1.05,0.,h)*m; }
void main(){ vec3 n0=normalize(vNo), w=pow(abs(n0),vec3(4.)); w/=w.x+w.y+w.z; float saki=dot(vO-vec3(12.6,1.,18.3),vec3(-.656,-.008,-.755)), ma=abs(vO.y-1.)>12.||vO.x>22.||vO.z>30.||saki<8.2?0.:saki<9.1?2.:1.;   // 白いのは、ふれる指先だけ
 
  vec4 a=texture(uKw,vO.yz/23.)*w.x+texture(uKw,vO.xz/23.)*w.y+texture(uKw,vO.xy/23.)*w.z, s2=texture(uKw,vO.xz*vec2(.020,.0042))*w.y+texture(uKw,vO.xy*vec2(.020,.0042))*w.z, b=texture(uKw,vO.yz/92.)*w.x+texture(uKw,vO.xz/92.)*w.y+texture(uKw,vO.xy/92.)*w.z;
  vec2 g=(a.rg*2.-1.)*(ma<.5?.95:.10)+(b.rg*2.-1.)*(ma<.5?.20:.16)+(ma<.5?vec2((s2.r*2.-1.)*(w.y+w.z),0.)*.55*smoothstep(.35,.7,b.a):vec2(0.)); vec3 q=w.x>w.y&&w.x>w.z?vec3(0.,g):w.y>w.z?vec3(g.x,0.,g.y):vec3(g,0.); vec4 fs=vec4(0.); if(ma<.5){ float yu=(a.b-.5)*.5+(b.a-.5)*1.4; fs=fushi(vO,vec3(26.8,1.2,37.),vec3(.729,.048,.681),vec3(-.683,0.,.731),yu)+fushi(vO,vec3(12.6,1.,18.3),vec3(.634,.008,.776),vec3(-.775,0.,.632),yu)*.55+suji(vO,n0.z); } vec3 no=normalize(n0+q+fs.xyz);
  vec3 n=normalize(uTt*no.x+uTs*no.y+uTn*no.z), V=normalize(uCam-vP), nf=normalize(uTt*n0.x+uTs*n0.y+uTn*n0.z); float ura=dot(nf,V); if(ura<.02){ nf=normalize(nf-V*(ura-.02)); } n=normalize(n-V*min(dot(n,V)-.02,0.));
  vec3 al; float ro, sp=.04, ao=vA.x; if(ma<.5){ al=mix(vec3(.0085,.0080,.0084),vec3(.0205,.0193,.0192),a.b*.85+b.a*.2); ro=.45-.09*a.b+.10*(b.a-.5); ao*=mix(.62,1.,a.b)*mix(.80,1.,s2.b)*(1.-.5*min(fs.w,1.)); al*=1.-.35*min(fs.w,1.); } else if(ma<1.5){ float s=b.a*.65+a.a*.35; al=mix(vec3(.18,.166,.152),vec3(.42,.397,.366),smoothstep(.28,.72,s)); ro=.40+.16*a.a; } else { al=vec3(.02,.05,.05); ro=.3; }
  float kg=teKage(vP+nf*1.1,.8)*komorebi(vP), nl=max(dot(n,uL),0.), nv=max(dot(n,V),.04); vec3 E=uLc*kg*smoothstep(-.05,.12,dot(nf,uL)), H=normalize(uL+V); float a2=ro*ro; a2*=a2; float k=ro*ro*.5, F=sp+(1.-sp)*pow(1.-max(dot(V,H),0.),5.);
  vec3 c=al*E*nl+E*nl*ggx(max(dot(n,H),0.),a2)*F/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k)+1e-3)*3.14159; float he=.5+.5*dot(n,uTn); c+=al*sora(n)*uSora*ao*mix(1.,he,exp(-max(vO.z,0.)/90.)); c+=al*uHn*(1.-he)*ao*smoothstep(90.,0.,vO.z)*smoothstep(-2.,9.,vO.z)*mix(.30,1.,smoothstep(-.6,.5,dot(n,uL)));   // 面が下半分の空をさえぎり、かわりに面の色を照り返す（日の当たる側ほど強い）
 
  float Fv=sp+max(1.-ro-sp,0.)*pow(1.-nv,5.); c+=utsuri(reflect(-V,n),ro+.32)*uSora*Fv*ao*1.15; if(ma>1.5) c+=vec3(.16,.62,.58)*uSen*(.55+.45*nv);
  c*=mix(1.,.05,uYami); o=vec4(c,coc(vP)); }`;

// 日ざしの影（帯の上に一度だけ描いておく）。r,g＝二つの見る向きの日の当たり、b,a＝それに面の向きを掛けたもの
const VS_IPPAI = HEAD + `in vec2 a; out vec2 t; void main(){ t=a; gl_Position=vec4(a*2.-1.,0.,1.); }`;
const FS_KAGE = HEAD + MEN + `
in vec2 t; out vec4 o; uniform sampler2D uN; uniform vec3 uLk; uniform vec2 uHm; uniform float uPm;
float r(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec2 uv=t*uSz; vec3 S,T,B,N; kihon(uv,S,T,B,N); vec3 l=vec3(dot(uLk,T),dot(uLk,B),dot(uLk,N)); vec2 nx=texture(uN,t).rg*2.-1.; vec3 n=normalize(vec3(nx,sqrt(max(1.-dot(nx,nx),.06))));
  float h0=takasa(uv,0.)-hekomi(uv)+.18*smoothstep(.42,.04,dot(n,l)), v=1.;   // 光がかすめる面は、少し浮かせてから見る（高さの画の段が、影の筋にならない）
  if(l.z<-.12) v=0.; else { float tm=min(75.,(uHm.y-h0+1.2)/max(l.z,.05)), j=r(gl_FragCoord.xy);
    for(int i=0;i<KN;i++){ float s=(float(i)+j)/float(KN), d=.12+tm*s*s; vec2 q=uv+vec2(l.x,-l.y)*d; float lod=clamp(log2(max(tm*2.*s/float(KN)*uPm,1.))-.6,0.,3.);
      float c=h0+.05+l.z*d+l.x*d*l.x*d/(2.*uR.x)+l.y*d*l.y*d/(2.*uR.y)-(takasa(q,lod)-hekomi(q)); v=min(v,.5+c/(2.*(d*.012+.115))); if(v<=0.) break; } v=clamp(v,0.,1.); }
  float b=v*max(dot(n,l),0.); o=vec4(v,v,b,b); }`;

const FS_GOBO = HEAD + `in vec2 t; out vec4 o; uniform vec4 uG[26]; uniform float uY; void main(){ float s=0.; for(int i=0;i<26;i++){ vec4 g=uG[i]; float d=length(t-g.xy); s+=g.w*smoothstep(g.z*(1.+uY),g.z*(1.-uY),d); } s=1.-exp(-s*1.25); o=vec4(vec3(s*1.06),1.); }`;
const FS_HAI = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uB; uniform vec4 uBk; uniform vec3 uBc; void main(){ vec3 c=texture(uB,vec2(t.x,1.-t.y)*uBk.xy+uBk.zw).rgb; o=vec4(c*uBc*(1.+c*.9),1.); }`;
const FS_BOKE = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS; uniform vec2 uPx; uniform float uMx;
// 手前にある物（手）のぼけは、ふちの外へにじみ出し、ふちの内がわは後ろが透ける。o.a＝にじみ出しの濃さ
void main(){ vec4 c=textureLod(uS,t,0.); float cc=c.a*2.-1., rc=abs(cc)*uMx, R=rc; mat2 G=mat2(-.7373688,.6754903,-.6754903,-.7373688); vec2 d=vec2(1.,0.);
  for(int i=1;i<=BN;i++){ d=G*d; float r=sqrt(float(i)/float(BN))*uMx, rq=(1.-2.*textureLod(uS,t+d*r*uPx,0.).a)*uMx; if(rq>r-2.) R=max(R,rq); }
  if(R<.6){ o=vec4(c.rgb,0.); return; }
  float L=clamp(log2(max(R*.17,1.)),0.,2.); vec3 s=min(textureLod(uS,t,L).rgb,vec3(6.)), ns=vec3(0.); float w=1., nw=0.; d=vec2(1.,0.);
  for(int i=1;i<=30;i++){ d=G*d; float r=sqrt(float(i)/30.)*R; vec4 q=textureLod(uS,t+d*r*uPx,L); float qc=q.a*2.-1., rq=abs(qc)*uMx; vec3 C=min(q.rgb,vec3(6.));
    if(qc<min(cc,0.)-.03){ float m=smoothstep(r-.8,r+.8,rq)*min(R*R/max(rq*rq,.5),16.); ns+=C*m; nw+=m; }
    else { if(qc>cc) rq=cc<0.?rc:min(rq,rc*1.6); s+=mix(s/w,C,smoothstep(r-.8,r+.8,rq)); w+=1.; } }
  float k=min(nw/30.,1.); o=vec4(mix(s/w,ns/max(nw,1e-3),k),k); }`;
const FS_NIJI = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS; uniform vec2 uPx; uniform float uTh; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.); vec3 c=textureLod(uS,t+uPx*float(i)*1.5,0.).rgb; if(uTh>0.){ float l=dot(c,vec3(.3,.6,.1)); c*=smoothstep(uTh,uTh*2.4,l); } s+=min(c,vec3(8.))*g; w+=g; } o=vec4(s/w,1.); }`;
const FS_AGE = HEAD + `in vec2 t; out vec4 o; uniform sampler2D uS,uB,uNj; uniform float uMx,uEx,uT,uYami,uHaji; uniform vec2 uPx;
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec4 a=textureLod(uS,t,0.), b=texture(uB,t); float r=abs(a.a*2.-1.)*uMx; vec3 c=mix(a.rgb,b.rgb,max(smoothstep(.5,1.6,r),min(b.a*6.,1.))); c+=texture(uNj,t).rgb*.16;
  vec2 q=t-.5; c*=1.-dot(q,q)*uHaji; c*=(1.-.36*smoothstep(.44,.02,t.y))*(1.-.22*smoothstep(.84,1.,t.y)); c+=uYami*vec3(.150,.036,.016)*(.42+1.05*exp(-dot(t-vec2(.20,.86),t-vec2(.20,.86))*2.1)); c=film(c*uEx); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.04);
  c=mix(c*vec3(.965,.99,1.05),c*vec3(1.018,1.,.975),smoothstep(.04,.6,l)); c=pow(max(c,0.),vec3(1./2.2));
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT)*64.,vec2(.06711056,.00583715))))-.5; c+=g*(.012*(1.-uYami*.6)); o=vec4(c,1.); }`;
// 触れた所（指の腹が当たった山のてっぺん）を残す
const VS_ATO = HEAD + `in vec2 a; uniform vec4 uQ; uniform vec2 uSz; out vec2 vUv; void main(){ vUv=mix(uQ.xy,uQ.zw,a); gl_Position=vec4(vUv/uSz*2.-1.,0.,1.); }`;
const FS_ATO = HEAD + MEN + `in vec2 vUv; out vec4 o; uniform vec4 uF; uniform vec2 uF2; void main(){ vec2 d=vUv-uF.xy; vec2 m=uF2-uF.xy; float k=dot(m,m)>1e-6?clamp(dot(d,m)/dot(m,m),0.,1.):0.; d-=m*k; float z=uF.z+dot(d,d)/(2.*13.); float c=smoothstep(-.35,.95,takasa(vUv,0.)-z)*smoothstep(uF.w*1.12,uF.w*.42,length(d)); o=vec4(c); }`;

const FS_ICHI = HEAD + `in vec2 t; out vec4 o; uniform vec4 uI; void main(){ o=uI; }`;

const ZERO = new Float32Array(16);
export class Kaku {
  constructor(cv, { res = 0, msaa = 4 } = {}) {
    const gl = this.gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("webgl2"); this.cv = cv; this.res = res; this.sk = 1;
    this.hf = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")); this.par = gl.getExtension("KHR_parallel_shader_compile");
    this.af = gl.getExtension("EXT_texture_filter_anisotropic"); this.msaa = msaa;
    const sp = matchMedia("(max-width:760px)").matches; this.sp = sp;
    this.P = {}; const mk = (n, v, f) => { const p = gl.createProgram(), s = (t, src) => { const q = gl.createShader(t); gl.shaderSource(q, src); gl.compileShader(q); gl.attachShader(p, q); return q; }; const a = s(gl.VERTEX_SHADER, v), b = s(gl.FRAGMENT_SHADER, f); gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "b"); gl.bindAttribLocation(p, 2, "c"); gl.linkProgram(p); this.P[n] = { p, a, b, u: null }; }; this.mk = mk;
    const kt = f => f.replaceAll("KT", sp ? "12" : "18").replaceAll("NB", sp ? ".13" : ".28"); mk("men", VS_MEN, kt(FS_MEN)); mk("te", VS_TE, kt(FS_TE)); mk("tek", VS_TEK, FS_KARA); mk("kawa", VS_IPPAI, FS_KAWA); mk("kage", VS_IPPAI, FS_KAGE.replaceAll("KN", sp ? "56" : "88")); mk("gobo", VS_IPPAI, FS_GOBO); mk("hai", VS_IPPAI, FS_HAI); mk("boke", VS_IPPAI, FS_BOKE.replaceAll("BN", sp ? "1" : "14")); mk("niji", VS_IPPAI, FS_NIJI); mk("age", VS_IPPAI, FS_AGE); mk("ato", VS_ATO, FS_ATO); mk("ichi", VS_IPPAI, FS_ICHI);
    // 格子
    const nx = this.nx = sp ? 240 : 460, ny = this.ny = sp ? 400 : 300, pos = new Float32Array((nx + 1) * (ny + 1) * 2), idx = new Uint32Array(nx * ny * 6); let k = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { pos[k++] = i / nx; pos[k++] = j / ny; } k = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, q = p + nx + 1; idx[k++] = p; idx[k++] = q; idx[k++] = p + 1; idx[k++] = p + 1; idx[k++] = q; idx[k++] = q + 1; }
    const vao = (d, ix) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); if (ix) { const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); } gl.bindVertexArray(null); return v; };
    this.vGrid = vao(pos, idx); this.nIdx = idx.length; this.vQuad = vao(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    this.gobo = this.fbo(160, 160, { fmt: "8" }); this.kuro = this.tex1([0, 0, 0, 255]); this.shiro = this.tex1([255, 255, 255, 255]); this.zero = this.texF(1, 1, new Float32Array(1));
    const kn = this.kn = sp ? 640 : 1152, km = this.km = { f: gl.createFramebuffer(), t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, km.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, kn, kn); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, km.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, km.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); this.te = null;
    const R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    this.gd = [...Array(26)].map((_, i) => i < 2 ? [.40 + i * .13, .54 - i * .09, .135, .95, R() * 6.28, .5] : [R(), R(), .070 + R() * .055, .25 + R() * .75, R() * 6.28, .6 + R()]);
    this.sh = new Float32Array(27); this.men = null;
  }
  // 手の形を入れる（te.bin：頂点の数・番号の数・頂点 12 バイト・番号 2 バイト）
  teIre(buf) { const g = this.gl, h = new Uint32Array(buf, 0, 2), nv = h[0], ni = h[1], v = g.createVertexArray(); g.bindVertexArray(v); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(buf, 8, nv * 12), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.SHORT, false, 12, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.BYTE, true, 12, 6); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 3, g.UNSIGNED_BYTE, true, 12, 9);
    const e = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, 8 + nv * 12, ni * 2), g.STATIC_DRAW); g.bindVertexArray(null); this.kawa = this.fbo(384, 384, { fmt: "8", mip: true, wrap: "repeat" }); g.viewport(0, 0, 384, 384); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); this.use("kawa"); this.quad(); g.bindTexture(g.TEXTURE_2D, this.kawa.t); g.generateMipmap(g.TEXTURE_2D); this.te = { v, ni }; }
  jun() { const g = this.gl; for (const n in this.P) if (this.par && !g.getProgramParameter(this.P[n].p, this.par.COMPLETION_STATUS_KHR)) return false; return true; }
  use(n) { const g = this.gl, P = this.P[n]; if (!P.u) { if (!g.getProgramParameter(P.p, g.LINK_STATUS)) throw new Error(n + ": " + (g.getShaderInfoLog(P.a) || "") + (g.getShaderInfoLog(P.b) || "") + g.getProgramInfoLog(P.p)); P.u = {}; const c = g.getProgramParameter(P.p, g.ACTIVE_UNIFORMS); for (let i = 0; i < c; i++) { const a = g.getActiveUniform(P.p, i), m = a.name.replace("[0]", ""); P.u[m] = { l: g.getUniformLocation(P.p, a.name), t: a.type }; } } g.useProgram(P.p); this.cur = P; this.unit = 0; return this; }
  set(o) { const g = this.gl, U = this.cur.u; for (const k in o) { const u = U[k]; if (!u) continue; const v = o[k]; switch (u.t) {
    case g.SAMPLER_2D: g.activeTexture(g.TEXTURE0 + this.unit); g.bindTexture(g.TEXTURE_2D, v); g.uniform1i(u.l, this.unit++); break;
    case g.FLOAT: v.length ? g.uniform1fv(u.l, v) : g.uniform1f(u.l, v); break; case g.INT: g.uniform1i(u.l, v); break; case g.FLOAT_VEC2: g.uniform2fv(u.l, v); break; case g.FLOAT_VEC3: g.uniform3fv(u.l, v); break; case g.FLOAT_VEC4: g.uniform4fv(u.l, v); break; case g.FLOAT_MAT4: g.uniformMatrix4fv(u.l, false, v); break; } } return this; }
  tex1(c) { const g = this.gl, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(c)); return t; }
  texF(w, h, d) { const g = this.gl, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, w, h, 0, g.RED, g.FLOAT, d); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }
  tex(img, { srgb = false, mip = true, wrap = "mirror" } = {}) { const g = this.gl, t = g.createTexture(), W = { mirror: g.MIRRORED_REPEAT, repeat: g.REPEAT, clamp: g.CLAMP_TO_EDGE }[wrap]; g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.texImage2D(g.TEXTURE_2D, 0, srgb ? g.SRGB8_ALPHA8 : g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, img); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, W); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, W); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (mip) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); if (this.af) g.texParameterf(g.TEXTURE_2D, this.af.TEXTURE_MAX_ANISOTROPY_EXT, this.sp ? 4 : 8); } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); return t; }
  fbo(w, h, { fmt = "16", mip = false, wrap } = {}) { const g = this.gl, f = g.createFramebuffer(), t = g.createTexture(), hf = fmt === "16" && this.hf; g.bindTexture(g.TEXTURE_2D, t); const lv = mip === true ? Math.floor(Math.log2(Math.max(w, h))) + 1 : mip || 1; g.texStorage2D(g.TEXTURE_2D, lv, hf ? g.RGBA16F : g.RGBA8, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); const W = wrap === "mirror" ? g.MIRRORED_REPEAT : wrap === "repeat" ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, W); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, W);
    g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { f, t, w, h, mip }; }
  sute(o) { const g = this.gl; if (!o) return; for (const k of ["f", "fm"]) o[k] && g.deleteFramebuffer(o[k]); for (const k of ["rc", "rd"]) o[k] && g.deleteRenderbuffer(o[k]); o.t && g.deleteTexture(o.t); }
  resize() {
    const g = this.gl, cw = this.cv.clientWidth || innerWidth, ch = this.cv.clientHeight || innerHeight, lim = this.sp ? 1.25e6 : 2.3e6, dpr = this.res || Math.min(devicePixelRatio || 1, 2); let s = dpr * this.sk; if (!this.res && cw * ch * s * s > lim) s = Math.sqrt(lim / (cw * ch)) * Math.min(1, this.sk + .15);
    const w = Math.max(2, Math.round(cw * s)), h = Math.max(2, Math.round(ch * s)); if (this.W === w && this.H === h) return false; this.W = w; this.H = h; this.cv.width = w; this.cv.height = h; this.asp = cw / ch;
    for (const k of ["A", "B", "N1", "N2"]) this.sute(this[k]); const A = this.A = this.fbo(w, h, { mip: 3 }); A.fm = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, A.fm); const hf = this.hf, ms = Math.min(this.msaa, g.getParameter(g.MAX_SAMPLES));
    A.rc = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, A.rc); g.renderbufferStorageMultisample(g.RENDERBUFFER, ms, hf ? g.RGBA16F : g.RGBA8, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, A.rc);
    A.rd = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, A.rd); g.renderbufferStorageMultisample(g.RENDERBUFFER, ms, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, A.rd);
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) { if (this.hf) { this.hf = false; this.W = 0; return this.resize(); } if (this.msaa > 1) { this.msaa = 1; this.W = 0; return this.resize(); } }
    const hw = w >> 1, hh = h >> 1; this.B = this.fbo(hw, hh); this.N1 = this.fbo(w >> 3, h >> 3); this.N2 = this.fbo(w >> 3, h >> 3); return true;
  }
  // 面を入れる。m＝{sz,R,hk,...}、im＝{d,n,m}（画）
  oku(m, im, dan, t) {
    const g = this.gl, o = m.T || (m.T = {}), wrap = m.wrap || "mirror"; t = t || { d: this.tex(im.d, { srgb: true, wrap }), n: this.tex(im.n, { wrap }), m: this.tex(im.m, { wrap }) };
    for (const k of ["d", "n", "m"]) o[k] && g.deleteTexture(o[k]); Object.assign(o, t); m.dan = dan; const vw = Math.min(im.m.width, 2048), vh = Math.round(vw * m.sz[1] / m.sz[0]); m.pm = im.m.width / m.sz[0];
    if (!o.v || o.v.w !== vw) { this.sute(o.v); o.v = this.fbo(vw, vh, { fmt: "8", mip: true, wrap }); }
    if (!o.ato) { const aw = this.sp ? 1024 : 1792; o.ato = this.fbo(aw, Math.round(aw * m.sz[1] / m.sz[0]), { fmt: "8", wrap }); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); const gw = m.gw = Math.round(m.sz[0] / .8), gh = m.gh = Math.round(m.sz[1] / .8); m.dent = m.dent || new Float32Array(gw * gh); o.dent = this.texF(gw, gh, m.dent); }
    if (m.mz && !o.nami) { const w = m.mw = Math.round(m.sz[0] / 2), h = m.mh = Math.round(m.sz[1] / 2); m.nami = new Float32Array(w * h); o.nami = this.texF(w, h, m.nami); }
    if (this.men === m) this.erabu(m);
  }
  // 使う面を選ぶ（画はもう GPU にある）
  erabu(m) { this.men = m; for (let i = 0; i < m.view.length; i++) this.yaku(i); }
  // 大きい画を手放して、小さい画に戻す用意（携帯の記憶を空ける）
  hanasu(m) { const g = this.gl, o = m.T; if (!o) return; for (const k of ["d", "n", "m", "dent", "nami"]) o[k] && g.deleteTexture(o[k]); this.sute(o.v); this.sute(o.ato); m.T = null; m.dan = -1; }
  namiUp() { const g = this.gl, m = this.men; g.bindTexture(g.TEXTURE_2D, m.T.nami); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, m.mw, m.mh, g.RED, g.FLOAT, m.nami); }
  haikei(img, env, sh) { this.bg = this.tex(img, { srgb: true, mip: false, wrap: "mirror" }); this.env = this.tex(env, { wrap: "repeat" }); this.sh.set(sh.flat()); }
  // 日ざしの影を帯に描く。i＝見る向き、kiri＝描き直す所 [u0,v0,u1,v1]（mm・なければ全部）
  yaku(i, kiri) {
    const g = this.gl, m = this.men, o = m.T, v = m.view[i]; if (!v) return; g.bindFramebuffer(g.FRAMEBUFFER, o.v.f); g.viewport(0, 0, o.v.w, o.v.h); g.disable(g.DEPTH_TEST); g.disable(g.BLEND);
    if (kiri) { g.enable(g.SCISSOR_TEST); const kx = o.v.w / m.sz[0], ky = o.v.h / m.sz[1], x0 = Math.max(0, Math.floor(kiri[0] * kx)), y0 = Math.max(0, Math.floor(kiri[1] * ky)); g.scissor(x0, y0, Math.max(1, Math.ceil(kiri[2] * kx) - x0), Math.max(1, Math.ceil(kiri[3] * ky) - y0)); }
    g.colorMask(i === 0, i === 1, i === 0, i === 1); this.use("kage").set({ uM: o.m, uN: o.n, uDent: o.dent, uC: [v.u, v.v], uR: m.R, uSz: m.sz, uHk: m.hk, uLk: nrm(v.L), uHm: [-m.hk[0] * m.hk[1], m.hk[0] * (1 - m.hk[1])], uPm: m.pm, uMz: [0, 0, 0, 0] }); this.quad(); g.colorMask(true, true, true, true); g.disable(g.SCISSOR_TEST);
    g.bindTexture(g.TEXTURE_2D, o.v.t); if (!kiri) g.generateMipmap(g.TEXTURE_2D);
  }
  quad() { const g = this.gl; g.bindVertexArray(this.vQuad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  dentUp(x0, y0, w, h) { const g = this.gl, m = this.men; g.bindTexture(g.TEXTURE_2D, m.T.dent); g.pixelStorei(g.UNPACK_ROW_LENGTH, m.gw); g.pixelStorei(g.UNPACK_SKIP_PIXELS, x0); g.pixelStorei(g.UNPACK_SKIP_ROWS, y0); g.texSubImage2D(g.TEXTURE_2D, 0, x0, y0, w, h, g.RED, g.FLOAT, m.dent); g.pixelStorei(g.UNPACK_ROW_LENGTH, 0); g.pixelStorei(g.UNPACK_SKIP_PIXELS, 0); g.pixelStorei(g.UNPACK_SKIP_ROWS, 0); }
  // 触れた跡：a→b（mm）、z＝指の腹の高さ、r＝腹の半径
  ato(a, b, z, r) { const g = this.gl, m = this.men, o = m.T; g.bindFramebuffer(g.FRAMEBUFFER, o.ato.f); g.viewport(0, 0, o.ato.w, o.ato.h); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE); this.use("ato").set({ uM: o.m, uSz: m.sz, uHk: m.hk, uF: [a[0], a[1], z, r], uF2: b, uQ: [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r] }); this.quad(); g.blendEquation(g.FUNC_ADD); g.disable(g.BLEND); }
  // 跡を少しずつ薄くする（k＝0〜1）
  usure(k) { const g = this.gl, o = this.men.T; g.bindFramebuffer(g.FRAMEBUFFER, o.ato.f); g.viewport(0, 0, o.ato.w, o.ato.h); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendEquation(g.FUNC_REVERSE_SUBTRACT); g.blendFunc(g.ONE, g.ONE); this.use("ichi").set({ uI: [k, k, k, k] }); this.quad(); g.blendEquation(g.FUNC_ADD); g.disable(g.BLEND); }
  // カメラ：s＝{u,v,k(二つの向きのあいだ),haba,D,ox,oy,tilt,...}
  kamera(s) {
    const D = s.D, t = s.tilt || 0, az = s.az || 0, dir = [Math.sin(az), -Math.sin(t) * Math.cos(az), Math.cos(t) * Math.cos(az)], tg = [s.sx || 0, s.sy || 0, s.sz || 0], C = add(add(tg, dir, D), [s.ox || 0, s.oy || 0, 0]), f = nrm(sub(tg, C)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), fx = D / (s.haba / 2), fy = fx * this.asp, n = 20, fa = 4000, d = [-f[0], -f[1], -f[2]];
    const v = [r[0], u[0], d[0], 0, r[1], u[1], d[1], 0, r[2], u[2], d[2], 0, -dot(r, C), -dot(u, C), -dot(d, C), 1], p = [fx, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0], m = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let q = 0; for (let k = 0; k < 4; k++) q += p[k * 4 + j] * v[i * 4 + k]; m[i * 4 + j] = q; } return this.K = { C, f, r, u, fx, fy, m, tg };
  }
  sen(nx, ny) { const K = this.K; return nrm(add(add(K.f, K.r, nx / K.fx), K.u, ny / K.fy)); }   // 画面の点（-1..1）から出る線の向き
  utsusu(p) { const m = this.K.m, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w]; }
  egaku(s, now) {
    const g = this.gl, m = this.men; if (!m || !m.T || !m.T.d) return; const o = m.T; const K = this.kamera(s), L = nrm(s.L), t = now / 1000;
    // 木もれ日（丸い日の像が、枝の揺れでゆっくり動く）
    const G = new Float32Array(104); this.gd.forEach((d, i) => { const q = d[4], w = s.yure ?? 1; G[i * 4] = d[0] + (Math.sin(t * .23 * d[5] + q) * .014 + Math.sin(t * .71 * d[5] + q * 2.3) * .006) * w; G[i * 4 + 1] = d[1] + (Math.cos(t * .19 * d[5] + q * 1.7) * .012 + Math.sin(t * .83 * d[5] + q) * .005) * w; G[i * 4 + 2] = d[2]; G[i * 4 + 3] = d[3] * (.86 + .14 * Math.sin(t * .37 * d[5] + q * 3.1) * w); });
    g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, this.gobo.f); g.viewport(0, 0, 160, 160); this.use("gobo").set({ uG: G, uY: .42 }); this.quad();
    // 光の側から見た手の深さ
    const ex = nrm(cross([0, 1, 0], L)), ey = cross(L, ex), h = s.hand, KO = [132, 190, 0]; let KC = [0, 0, 0]; const hu = h ? { uTp: h.P, uTt: h.T, uTs: h.S, uTn: h.N } : null;
    if (h && this.te && h.ka > .003) { KC = add(add(add(h.P, h.T, 88), h.S, 22), h.N, 48); KO[2] = h.ka; g.bindFramebuffer(g.FRAMEBUFFER, this.km.f); g.viewport(0, 0, this.kn, this.kn); g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.clear(g.DEPTH_BUFFER_BIT); this.use("tek").set({ ...hu, uL: L, uGx: ex, uGy: ey, uKc: KC, uKo: KO }); g.bindVertexArray(this.te.v); g.drawElements(g.TRIANGLES, this.te.ni, g.UNSIGNED_SHORT, 0); g.disable(g.DEPTH_TEST); }
    const A = this.A, kr = 1 - .40 * (s.ku || 0), kt = 1 - .22 * (s.ku || 0); g.bindFramebuffer(g.FRAMEBUFFER, A.fm); g.viewport(0, 0, A.w, A.h); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    if (this.bg && s.hai !== 0) { const ka = 960 / 600, by = Math.min(1, ka / this.asp) * .86, bx = by * this.asp / ka; this.use("hai").set({ uB: this.bg, uBk: [bx, by, (1 - bx) / 2 + (s.bx || 0) - (s.ox || 0) * .0012, (1 - by) / 2 + (s.by || 0) + (s.oy || 0) * .0012], uBc: mul(s.bc || [1, 1, 1], (s.hai ?? 1) * (1 - (s.yami || 0)) * kr) }); this.quad(); }
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.disable(g.CULL_FACE);
    const hik = { uL: L, uLc: mul(s.Lc, s.Li * kr), uSh: this.sh, uGx: ex, uGy: ey, uGk: [s.gmin ?? .1, 1 / (s.gsz || 330), 1, 0], uCam: K.C, uFwd: K.f, uFo: [dot(sub(s.fo || K.tg, K.C), K.f), (s.boke ?? 5) * (1 + .7 * (s.ku || 0)), 0, 0], uSora: s.sora * kr, uYami: s.yami || 0, uKc: KC, uKo: KO }; this.use("men").set({ ...hik, uKm: this.km.t, uM: o.m, uDent: o.dent, uD: o.d, uN: o.n, uVis: o.v.t, uGobo: this.gobo.t, uEnv: this.env || this.kuro, uAto: o.ato.t, uC: [s.u, s.v], uR: m.R, uSz: m.sz, uHk: m.hk, uW: s.W, uLod: Math.max(0, Math.log2((s.W[2] - s.W[0]) / this.nx * m.pm) - .25), uVP: K.m, uVk: s.k || 0, uT: t, uMt: [m.nk ?? 1, s.suke ?? 1, m.nure || 0, s.hane ?? 1.1], uMz: m.mz && !s.nomizu ? [...m.mz, 1] : [0, 0, 0, 0], uNami: o.nami || this.zero, uSuna: m.suna ? 1 : 0, uHi: s.hi || [0, 0, 0], uHc: s.hc || [0, 0, 0], uHr: s.hr || 110, uWa: s.wa || ZERO, uCn: Math.min(14, (h && h.ka > .003 ? h.C : []).length) });
    if (h && h.ka > .003) { const a = new Float32Array(56), b = new Float32Array(56); h.C.slice(0, 14).forEach((c, i) => { a.set([...c[0], c[1] * Math.sqrt(h.ka)], i * 4); b.set([...c[2], c[3] * Math.sqrt(h.ka)], i * 4); }); this.set({ uCa: a, uCb: b }); }
    g.bindVertexArray(this.vGrid); g.drawElements(g.TRIANGLES, this.nIdx, g.UNSIGNED_INT, 0);
    if (h && this.te && h.mi > .01) { this.use("te").set({ ...hik, ...hu, uLc: mul(s.Lc, s.Li * kt), uSora: s.sora * kt, uFo: [dot(sub(s.fo || K.tg, K.C), K.f), (s.boke ?? 5) * .62, 0, 0], uVP: K.m, uKm: this.km.t, uGobo: this.gobo.t, uEnv: this.env || this.kuro, uKw: this.kawa.t, uHn: h.hn || [1.6, 1.1, .7], uSen: h.sen ?? 1 }); g.bindVertexArray(this.te.v); g.drawElements(g.TRIANGLES, this.te.ni, g.UNSIGNED_SHORT, 0); }
    if (s.ato2) s.ato2(this, K);
    g.disable(g.DEPTH_TEST); g.bindFramebuffer(g.READ_FRAMEBUFFER, A.fm); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, A.f); g.blitFramebuffer(0, 0, A.w, A.h, 0, 0, A.w, A.h, g.COLOR_BUFFER_BIT, g.NEAREST); g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.generateMipmap(g.TEXTURE_2D);
    const B = this.B, mx = (s.bmax || 15) * A.h / 900 * (1 + (s.hazushi || 0) * 2.2); g.bindFramebuffer(g.FRAMEBUFFER, B.f); g.viewport(0, 0, B.w, B.h); this.use("boke").set({ uS: A.t, uPx: [1 / A.w, 1 / A.h], uMx: mx }); this.quad();
    for (const [src, dst, px, th] of [[B, this.N1, [1 / B.w * 2, 0], .75], [this.N1, this.N2, [0, 1 / this.N1.h], 0], [this.N2, this.N1, [1 / this.N1.w, 0], 0]]) { g.bindFramebuffer(g.FRAMEBUFFER, dst.f); g.viewport(0, 0, dst.w, dst.h); this.use("niji").set({ uS: src.t, uPx: px, uTh: th }); this.quad(); }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.W, this.H); this.use("age").set({ uS: A.t, uB: B.t, uNj: this.N1.t, uMx: mx, uEx: s.ex ?? 1, uT: t, uYami: s.yami || 0, uHaji: s.haji ?? .55, uPx: [1 / A.w, 1 / A.h] }); this.quad();
  }
}
export { HEAD, MEN as MEN_G };
