// 百の橋の景色 ── 空・川・橋・影。WebGL2 だけで描く（ライブラリなし）　© mitsulab
import {N,L,RIV,tsukuru,taiyo,sp} from './hashi.js?v=2';
const S18=taiyo(18),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nz=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const AZ=S18.az;
const C=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D uSky;uniform vec3 uSun,uEye;uniform float uT,uKu;
const float AZ=${AZ.toFixed(6)};
vec3 iten(vec3 c){return -log(1.-min(pow(c,vec3(2.2)),vec3(.985)));}
vec3 ten(vec3 x){return pow(1.-exp(-max(x,0.)),vec3(.4545));}
vec3 shi(vec3 x){vec3 c=ten(x);c=mix(c,c*c*(3.-2.*c),.56);float l=dot(c,vec3(.3,.6,.1));c=clamp(l+(c-l)*1.17,0.,1.);l=dot(c,vec3(.3,.6,.1));return mix(c,(l*.80+c*.20)*mix(vec3(.66,.75,.79),vec3(.88,.94,.965),smoothstep(.50,.90,l)),uKu);}
float az(vec3 d){return mod(atan(d.x,d.z)-AZ+3.14159265,6.2831853)-3.14159265;}
vec3 tx(float a,float e,float l){return textureLod(uSky,vec2((a+1.309)/2.0944,(1.0821-e)/1.1170),l).rgb;}
float hi(vec3 d){return acos(clamp(dot(d,uSun),-1.,1.));}
vec3 kasumi(vec3 d){d.y=max(d.y,0.);d=normalize(d);return iten(tx(az(d),.17,5.5))*vec3(.66,.62,.66)+vec3(1.,.58,.28)*.50*(1.-uKu)*exp(-hi(d)*4.);}
float moya(float D,float s){return 1.-exp(-pow(D/s,1.35));}
vec3 sora(vec3 d,float l){float a=az(d),e=asin(clamp(d.y,-1.,1.)),q=hi(d);vec3 c=iten(tx(a,e+.0611,l))*.80;
 c+=vec3(1.,.66,.34)*(2.4*exp(-q*30.)+.34*exp(-q*5.))*(1.-uKu);
 if(e<.125){vec3 k=tx(a,max(e,-.02),min(l,3.));float g=dot(k,vec3(.3,.6,.1)),m=(1.-smoothstep(.42,.64,g))*(1.-smoothstep(.10,.12,e));c=mix(c,mix(iten(k)*.42,kasumi(d),.34+.62*(1.-smoothstep(-.004,.045,e))),m);}
 return c;}
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3)*.08;}
uniform vec3 uSr,uSu;uniform vec4 uMk;uniform sampler2D uMa;uniform float uOn;
float kage(vec3 p){vec2 q=(vec2(dot(p,uSr),dot(p,uSu))-uMk.xy)/uMk.zw;return any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?0.:textureLod(uMa,q,0.).r;}
#define HI (vec3(1.,.68,.38)*10.*(1.-.96*uKu))
`;
// 橋の箱（日の向きから見た型・水に映る姿・本体が同じ形を使う）
const HV=`layout(location=0) in vec3 aC;layout(location=1) in vec3 aN;layout(location=2) in vec3 a0;layout(location=3) in vec3 a1;layout(location=4) in vec4 a2;
void katachi(out vec3 p,out vec3 n,out vec3 l){vec3 f=a1-a0;float le=length(f);f/=le;vec3 s=abs(f.y)>.999?vec3(1,0,0):normalize(vec3(-f.z,0,f.x)),u=vec3(s.y*f.z-s.z*f.y,s.z*f.x-s.x*f.z,s.x*f.y-s.y*f.x);
 p=mix(a0,a1,aC.z+.5)+s*aC.x*a2.x+u*aC.y*a2.y;n=s*aN.x+u*aN.y+f*aN.z;l=vec3(aC.xy*a2.xy,(aC.z+.5)*le);}`;
const TOKE=`uniform float uDi;bool kieru(vec3 p){return uDi<1.&&(1.-abs(p.z)/47.)*.8+h1(floor(p.zy*vec2(5.,5.))+floor(p.x*3.))*.2>uDi;}`;
const WA=`uniform sampler2D uWa;
void W(vec2 p,float T,float c,float s,vec2 d,float A,inout vec2 m,inout float v){mat2 R=mat2(c,s,-s,c);vec4 k=texture(uWa,R*p/T+d*uT);vec2 q=(k.xy*2.-1.);m+=A*(q*R);v+=A*A*max(k.z*2.-dot(q,q),0.);}
vec3 nami(vec2 p){vec2 m=vec2(0);float v=0.;W(p,43.,.98,.199,vec2(.013,.004),.20,m,v);W(p,14.3,.921,-.389,vec2(.034,-.009),.24,m,v);W(p,4.1,.825,.565,vec2(-.05,.045),.27,m,v);return vec3(m,v);}`;
const HAB=`uniform vec3 uHa;// 高さ・幅・橋があるか
float nagare(float x){float t=max(-x-90.,0.);return t*t*.00052;}
float kishi(float x,float s){return ${RIV}.+sin(x*.041+s*2.)*1.1+sin(x*.117+s*5.)*.7+sin(x*.33+s)*.28;}
float taka(float d,float x,float s){float h=d<0.?d*.34:smoothstep(0.,4.,d)*.9+smoothstep(4.,9.,d)*.6+smoothstep(9.,15.5,d)*4.6-smoothstep(20.,31.,d)*3.4;h+=(n2(vec2(x,d)*.35+s*9.)-.5)*.35*smoothstep(0.,3.,d);
 float k=smoothstep(uHa.y*.5+9.,uHa.y*.5+.8,abs(x))*smoothstep(11.,12.6,d)*uHa.z;return mix(h,max(uHa.x-max(0.,d-22.)*.055,2.6),k);}`;
const P={
sora:[C+`in vec2 vQ;uniform vec3 uR,uU,uF;out vec4 o;void main(){vec3 d=normalize(uF+uR*vQ.x+uU*vQ.y);vec3 c=d.y<-.004?kasumi(d):sora(d,0.);c+=smoothstep(.0056,.0044,hi(d))*vec3(30.,20.,11.)*(1.-uKu);o=vec4(shi(c),1);}`,
`out vec2 vQ;uniform vec2 uTn;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vQ=p*uTn;gl_Position=vec4(p,.9999995,1);}`],
hashi:[C+TOKE+`in vec3 vP,vN,vL;flat in vec2 vM;out vec4 o;uniform vec3 uCo;uniform float uIs,uRe;uniform sampler2D uWa;
void main(){float fz=fwidth(vL.z);if(kieru(vP)||(uRe>0.&&vP.y<.02))discard;vec3 n=normalize(vN),v=uEye-vP;float D=length(v);v/=D;float te=1.;
 if(vM.x>3.5){if(dot(n,v)<0.||abs(n.y)>.5||abs(vL.x)<.0001)discard;vec2 pb=vM.x<4.5?vec2(0.150,0.020):vM.x<5.5?vec2(0.120,0.012):vec2(0.160,0.045);vec3 fx=vec3(-n.z,0.,n.x);float be=min(pb.x*.92,pb.y*(1.+abs(dot(v,fx))/max(abs(dot(v,n)),.02))),z=vL.z,w=max(fz,.002),a=z-w*.5,b=z+w*.5;te=(floor(b/pb.x)*be+min(mod(b,pb.x),be)-floor(a/pb.x)*be-min(mod(a,pb.x),be))/w;te=clamp(te,0.,1.);}
 if(dot(n,v)<0.)n=-n;
 vec2 g=abs(n.y)>.7?vP.xz:abs(n.x)>abs(n.z)?vP.zy:vP.xy;float f=fb(g*vec2(1.6,1.1)),st=n2(vec2(g.x*5.,g.y*.35)),s=0.;vec3 al;
 if(vM.x<.5||vM.x>3.5&&vM.x<5.5){al=uCo*(.72+.5*f);s=.5;}
 else if(vM.x<1.5){al=vec3(.34,.35,.35);s=.5;}
 else if(vM.x>1.5&&vM.x<2.5){al=mix(vec3(.40,.385,.35),vec3(.25,.235,.205),smoothstep(.35,.8,f)*.7+st*.3*step(abs(n.y),.5));
  if(uIs>0.&&abs(n.y)<.6){vec2 q=g/vec2(1.05,.52);q.x+=.5*mod(floor(q.y),2.)+h1(vec2(floor(q.y),3.))*.4;vec2 r=fract(q);float j=min(min(r.x,1.-r.x)*1.05,min(r.y,1.-r.y)*.52);al*=(.72+.5*h1(floor(q)+5.))*mix(.5,1.,smoothstep(.01,.05,j));}
  if(vP.y<1.6)al*=mix(vec3(.42,.50,.36),vec3(1.),smoothstep(.15,1.6,vP.y+f*.5));}
 else{float w=n2(vec2(dot(vL.xy,vec2(23.,31.)),vL.z*.9))*.6+n2(vec2(dot(vL.xy,vec2(61.,47.)),vL.z*2.))*.4;al=mix(vec3(.30,.205,.135),vec3(.17,.12,.085),w);}
 if(n.y>.7&&vM.y<.5&&vM.x<2.5&&uIs<.5)al=vec3(.20,.195,.19)*(.8+.4*f);
 float nl=max(dot(n,uSun),0.);
 vec3 am=mix(vec3(.24,.27,.32),vec3(.74,.76,.82),n.y*.5+.5)+vec3(.85,.60,.38)*max(dot(n,normalize(vec3(uSun.x,0.,uSun.z))),0.)*.8;
 if(n.y<.3){float c=texture(uWa,vP.xz/vec2(5.,4.)+vec2(uT*.05,-uT*.03)).z*texture(uWa,vP.zx/6.3+vec2(-uT*.04,uT*.035)).z;am+=vec3(1.,.70,.42)*(.18+c*2.6)*max(-n.y+.25,0.)*exp(-max(vP.y-2.,0.)*.12);}
 vec3 c=al*(am+HI*.32*nl*(n.y>.7?1.:.85));
 float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);c+=s*fr*sora(normalize(reflect(-v,n)+vec3(0,.02,0)),5.)*.7;
 c=mix(c,kasumi(-v),moya(D,1300.));o=vec4((uRe>0.?ten(c):shi(c))*te,te);}`,
C+HV+`uniform mat4 uVP;out vec3 vP,vN,vL;flat out vec2 vM;void main(){katachi(vP,vN,vL);vM=a2.zw;gl_Position=uVP*vec4(vP,1);}`],
kata:[C+TOKE+`in vec3 vP;out vec4 o;void main(){if(kieru(vP)||vP.y<0.)discard;o=vec4(1);}`,
C+HV+`out vec3 vP;void main(){vec3 n,l;katachi(vP,n,l);gl_Position=vec4((vec2(dot(vP,uSr),dot(vP,uSu))-uMk.xy)/uMk.zw*2.-1.,0,1);}`],
boke:[C+`in vec2 vQ;uniform vec2 uD;out vec4 o;void main(){vec2 q=vQ*.5+.5;float t=uMk.y+q.y*uMk.w,r=max(t,.3)*.00465/max(uSun.y,.03);vec2 d=uD/uMk.zw*r*.25;float s=0.,w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)*.125);s+=g*textureLod(uMa,q+d*float(i),0.).r;w+=g;}o=vec4(s/w);}`,
`out vec2 vQ;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vQ=p;gl_Position=vec4(p,0,1);}`],
kawa:[C+WA+`in vec3 vP;uniform sampler2D uRf;uniform vec2 uPx;uniform float uKo;uniform vec3 uR,uF;out vec4 o;
void main(){vec3 v=uEye-vP;float D=length(v);v/=D;vec3 w=nami(vP.xz);vec2 m=w.xy;float s2=w.z*.5+.0022;vec3 n=normalize(vec3(-m.x,1.,-m.y));
 float k0=kage(vP),sh=k0*uOn;
 vec3 h=normalize(v+uSun);vec2 t=-h.xz/h.y-m;float p=exp(-dot(t,t)/(2.*s2))/(6.2832*s2),fh=.02+.98*pow(1.-max(dot(v,h),0.),5.),gl=fh*p/(4.*pow(h.y,4.)*max(v.y,.05));
 float f=.02+.98*pow(1.-max(dot(n,v),.02),5.)/(1.+4.*sqrt(s2));
 vec3 r=reflect(-v,n);r.y=abs(r.y)+.015+sqrt(s2)*.5;r=normalize(r);vec3 sk=sora(r,clamp(log2(sqrt(s2)*900.),0.,6.));
 vec2 q=gl_FragCoord.xy*uPx;float mr=dot(m,uR.xz),mf=-dot(m,normalize(uF.xz)),sg=sqrt(s2);vec4 rf=vec4(0);for(int i=-3;i<=3;i++){float a=exp(-float(i*i)*.22);rf+=a*textureLod(uRf,q+vec2(mr*.05,mf*.20+float(i)*sg*.10),0.);}rf/=1.+2.*(.8025+.4148+.1381);
 vec3 rr=mix(sk,iten(rf.a>.001?rf.rgb/rf.a:vec3(0)),rf.a);
 vec3 bo=vec3(.036,.058,.046)*(.8+2.9*(1.-sh))*(.94+.12*fb(vP.xz*.05));vec3 gk=vec3(10.,6.2,2.5)*gl*(1.-.985*uKu);gk/=1.+max(gk.r,0.)*.36;
 vec3 c=bo*(1.-f)+rr*f*(1.-.42*sh)+gk*(1.-sh);
 c=mix(c,kasumi(-v),moya(D,1000.));vec3 e=shi(c);
 if(uKo>0.){float g=fwidth(k0),l=(1.-smoothstep(.5,1.5,abs(k0-.5)/max(g,.004)))*step(.02,k0)*uKo;e=mix(e,vec3(1.,.93,.74),l*.85);}
 o=vec4(e,1);}`,
C+`layout(location=0) in vec2 aQ;uniform mat4 uVP;out vec3 vP;void main(){vP=vec3(aQ.x,0,aQ.y);gl_Position=uVP*vec4(vP,1);}`],
tsuchi:[C+HAB+`in vec3 vP;in vec2 vD;uniform float uRe;uniform sampler2D uGr;out vec4 o;void main(){if(uRe>0.&&vP.y<0.)discard;vec3 v=uEye-vP;float D=length(v);v/=D;vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(n.y<0.)n=-n;float d=vD.x;
 vec2 g=vP.xz;float f=fb(g*.22),b=fb(g*1.9),s=n2(g*vec2(7.,5.));vec3 t0=pow(texture(uGr,g/27.,-.8).rgb,vec3(2.2)),t1=pow(texture(uGr,mat2(.8,.6,-.6,.8)*g/8.3+.3,-.8).rgb,vec3(2.2));vec3 al=(t0*.6+t1*.75)*mix(vec3(.34,.80,1.25),vec3(.62,1.02,1.5),smoothstep(.3,.74,f*.8+b*.25))*(.55+.9*b)*mix(1.,.42+1.5*n2(g*vec2(8.3,6.1))*(.4+n2(g*3.1+5.)),exp(-D/110.));
 float mi=smoothstep(15.6,16.2,d)*smoothstep(19.4,18.8,d);al=mix(al,vec3(.24,.225,.20)*(.85+.3*b),mi*.9);
 float ka=smoothstep(uHa.y*.5+.9,uHa.y*.5-.2,abs(vP.x))*smoothstep(11.8,12.4,d)*uHa.z;al=mix(al,vec3(.17,.165,.16)*(.85+.3*b),ka);
 float nm=smoothstep(1.4,-.2,d);al=mix(al,vec3(.13,.115,.085)*(.7+.5*b),nm);
 float sh=vP.x>0.?kage(vP)*uOn:0.;float nl=max(dot(n,uSun),0.),bk=pow(max(dot(-v,uSun),0.),3.)*(1.-ka)*(1.-mi)*(1.-nm);
 vec3 c=al*(mix(vec3(.30,.33,.38),vec3(.80,.82,.86),n.y*.5+.5)+HI*.32*nl*(1.-sh)*.75+vec3(1.,.84,.44)*(.62-.55*uKu)*bk*(1.-sh)*(.35+1.1*b));
 c=mix(c,kasumi(-v),moya(D,800.));o=vec4(uRe>0.?ten(c):shi(c),1);}`,
C+HAB+`layout(location=0) in vec3 aQ;uniform mat4 uVP;out vec3 vP;out vec2 vD;void main(){float x=aQ.x,d=aQ.y,s=aQ.z;vP=vec3(x,taka(d,x,s),s*(kishi(x,s)+d)+nagare(x));vD=vec2(d,s);gl_Position=uVP*vec4(vP,1);}`],
ki:[C+`in vec2 vQ,vK;in vec3 vP;flat in vec4 vI;uniform sampler2D uAs,uKi;uniform float uRe;out vec4 o;void main(){if(uRe>0.&&vP.y<0.)discard;vec3 v=vP-uEye;float D=length(v);v/=D;float a;vec3 c;
 if(vI.x<.5){vec3 k=texture(uSky,vQ).rgb;float g=dot(k,vec3(.3,.6,.1));a=1.-smoothstep(.42,.60,g);vec2 z=vK;float r=h1(vI.zw)*9.,u=abs(z.x-.5)*2.+(fb(z*vec2(9.,7.)+r)-.5)*.9,w=sqrt(max(1.-pow(abs(z.y-.40)/.64,2.),0.));a*=1.-smoothstep(w-.20,w,u);c=iten(k)*vI.y*(.7+.6*z.y);c+=vec3(1.,.62,.30)*.16*pow(max(dot(v,uSun),0.),10.)*(1.-a*.4);}
 else if(vI.x>2.5){vec4 k=texture(uAs,vQ);a=k.a*vI.y;c=pow(k.rgb,vec3(2.2))*1.05;}
 else if(vI.x>1.5){vec4 k=texture(uKi,vQ);a=k.a;c=(vec3(.030,.046,.020)*(.4+k.g*1.5)+vec3(.20,.225,.050)*k.r*(.20+1.7*pow(max(dot(v,uSun),0.),6.)))*vI.y;}
 else if(vI.x>1.2){vec4 k=texture(uAs,vQ);a=k.a;c=mix(vec3(.020,.040,.012),vec3(.105,.135,.036),k.r*(.25+.75*vK.y))*vI.y*(1.+2.6*pow(max(dot(v,uSun),0.),4.)*k.r*vK.y*(1.-uKu));}
 else{vec4 k=texture(uAs,vQ);a=k.a;c=mix(vec3(.016,.032,.012),vec3(.085,.098,.034),k.r*k.r)*vI.y*(1.+4.5*pow(max(dot(v,uSun),0.),6.)*k.r);}
 if(a<.02)discard;c=mix(c,kasumi(v),moya(D,820.));o=vec4(uRe>0.?ten(c):shi(c),a);}`,
C+`layout(location=0) in vec2 aC;layout(location=1) in vec3 aP;layout(location=2) in vec2 aS;layout(location=3) in vec4 aU;layout(location=4) in vec2 aK;uniform mat4 uVP;uniform vec3 uR;out vec2 vQ,vK;out vec3 vP;flat out vec4 vI;
void main(){float w=aK.x>.5?sin(uT*1.3+aP.x*.35+aP.z)*.05*aC.y*aS.y:sin(uT*.7+aP.x)*.006*aC.y*aS.y;vP=aP+normalize(vec3(uR.x,0,uR.z))*((aC.x-.5)*aS.x+w)+vec3(0,aC.y*aS.y,0);vQ=vec2(mix(aU.x,aU.y,aC.x),mix(aU.w,aU.z,aC.y));vI=vec4(aK,aP.xz);vK=aC;gl_Position=uVP*vec4(vP,1);}`],
sen:[C+`in float vE,vA,vS;in vec3 vP;uniform float uWd,uDa;uniform vec4 uCl;out vec4 o;void main(){float a=vA*(1.-smoothstep(uWd-.5,uWd+.5,abs(vE)));if(uDa>0.){float d=fract((uT*uDa-vS)/14.);a*=.16+.84*smoothstep(.0,.03,d)*smoothstep(.5,.05,d);}
 vec3 d=normalize(vP-uEye);vec3 c=uCl.a>0.?uCl.rgb:mix(vec3(.74,.98,.95),vec3(.02,.27,.34),smoothstep(.055,.10,d.y));o=vec4(c*a,a);}`,
C+`layout(location=0) in vec2 aC;layout(location=1) in vec3 a0;layout(location=2) in vec3 a1;layout(location=3) in vec2 aI;uniform mat4 uVP;uniform vec2 uRes;uniform float uWd,uDa,uAl[${N+1}];out float vE,vA,vS;out vec3 vP;
void main(){vA=uAl[int(aI.x)]*(uDa<0.?aI.y:1.);if(vA<.004){gl_Position=vec4(2,2,2,1);return;}vec4 p=uVP*vec4(a0,1),q=uVP*vec4(a1,1);if(p.w<.5||q.w<.5){gl_Position=vec4(2,2,2,1);return;}vec2 d=(q.xy/q.w-p.xy/p.w)*uRes;d=length(d)>1e-4?normalize(d):vec2(1,0);vec4 r=mix(p,q,aC.x);vE=aC.y*(uWd+1.);r.xy+=vec2(-d.y,d.x)*vE*2./uRes*r.w;vP=mix(a0,a1,aC.x);vS=aI.y+aC.x*length(a1-a0);gl_Position=r;}`],
mabu:[C+`in vec2 vQ;uniform vec3 uR,uU,uF;uniform float uMb;out vec4 o;void main(){vec3 d=normalize(uF+uR*vQ.x+uU*vQ.y);float q=hi(d);o=vec4(vec3(1.,.70,.40)*(.56*exp(-q*19.)+.095*exp(-q*5.))*uMb*(1.-uKu),1);}`,0]
};P.mabu[1]=P.sora[1];
const ES=(m)=>m.startsWith('#version')?m:'#version 300 es\nprecision highp float;\n'+m;
export function hajime(cv,o={}){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.nokosu});if(!gl)return null;
 const sm=o.sp,an=gl.getExtension('EXT_texture_filter_anisotropic'),pr={};
 const tsu=(k)=>{const p=gl.createProgram(),s=(t,c)=>{const x=gl.createShader(t);gl.shaderSource(x,ES(c));gl.compileShader(x);gl.attachShader(p,x);return x};const f=s(gl.FRAGMENT_SHADER,P[k][0]),v=s(gl.VERTEX_SHADER,P[k][1]);gl.linkProgram(p);return pr[k]={p,f,v,u:{}}};
 for(const k in P)tsu(k);
 let ima=null;const tsukau=k=>{const q=ima=pr[k];if(!q.ok){if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw Error(k+': '+gl.getShaderInfoLog(q.f)+gl.getShaderInfoLog(q.v)+gl.getProgramInfoLog(q.p));q.ok=1}gl.useProgram(q.p)},
  U=n=>{const u=ima.u;return n in u?u[n]:u[n]=gl.getUniformLocation(ima.p,n)},f1=(n,x)=>gl.uniform1f(U(n),x),f2=(n,x,y)=>gl.uniform2f(U(n),x,y),f3=(n,v)=>gl.uniform3f(U(n),v[0],v[1],v[2]),f4=(n,v)=>gl.uniform4f(U(n),v[0],v[1],v[2],v[3]),
  tex=(n,i,t)=>{const l=U(n);if(l===null)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l,i)};
 const buf=(d,t=gl.ARRAY_BUFFER,m=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,m);return b},at=(i,n,st,of,dv=0)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,of*4);gl.vertexAttribDivisor(i,dv)};
 // ── 面と形
 const hako=[];for(const[n,u,v]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,1,0]],[[0,1,0],[1,0,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,1]],[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,1]]])for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])hako.push(...[0,1,2].map(i=>(n[i]+u[i]*a+v[i]*b)/2),...n);
 const bH=buf(new Float32Array(hako)),bHi=buf(1723*40,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),vH=gl.createVertexArray();gl.bindVertexArray(vH);gl.bindBuffer(gl.ARRAY_BUFFER,bH);at(0,3,6,0);at(1,3,6,3);gl.bindBuffer(gl.ARRAY_BUFFER,bHi);at(2,3,10,0,1);at(3,3,10,3,1);at(4,4,10,6,1);
 // 高欄の縦の桟は、面にして透かして重ねる（細い棒を遠くで描くと、ちらつくため）
 const vP2=gl.createVertexArray();gl.bindVertexArray(vP2);gl.bindBuffer(gl.ARRAY_BUFFER,bH);at(0,3,6,0);at(1,3,6,3);
 // 水面（遠くまで一枚。近くは細かく分けなくてよい）
 const vW=gl.createVertexArray();gl.bindVertexArray(vW);buf(new Float32Array([420,-90,420,90,-1500,-90,-1500,1100]));at(0,2,2,0);
 // 土手
 const gx=[];for(let i=0,x=300,d=2.4;x>-1300;i++){gx.push(x);if(x<-90)d*=1.05;x-=d}const gd=[-3,-1.2,-.3,.4,1.2,2.2,3.4,5,7,9,10,11,11.8,12.6,13.6,14.8,15.6,16.2,17.5,18.8,19.4,20.5,23,26,29,32,37,46,62,90,140,240,460,1000],gv=[],gi=[];
 for(const s of[-1,1]){const b=gv.length/3;for(const x of gx)for(const d of gd)gv.push(x,d,s);for(let i=0;i<gx.length-1;i++)for(let j=0;j<gd.length-1;j++){const a=b+i*gd.length+j,c=a+gd.length;gi.push(a,a+1,c,c,a+1,c+1)}}
 const vT=gl.createVertexArray();gl.bindVertexArray(vT);buf(new Float32Array(gv));at(0,3,3,0);buf(new Uint32Array(gi),gl.ELEMENT_ARRAY_BUFFER);
 // 木立ちと葦
 const kd=[],r=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(20),vv=e=>(1.0821-e*PI/180)/1.117,uu=u=>(u-.63+75/360)/(120/360);
 const nag=x=>{const t=Math.max(-x-90,0);return t*t*.00052},kis=(x,s)=>RIV+Math.sin(x*.041+s*2)*1.1+Math.sin(x*.117+s*5)*.7+Math.sin(x*.33+s)*.28;
 // 写真の中の木：左・右（方位の割合）、上の高さ（度）、丈（m）
 const KI=[[.7095,.7262,7.3,13.5],[.6515,.6640,5.0,9.5],[.6630,.6785,5.6,11],[.6185,.6315,4.4,9],[.6315,.6455,4.6,9.5],[.6035,.6165,4.6,8.5],[.6800,.6955,4.6,9.5],[.5375,.5450,3.6,8],[.6940,.7090,5.2,10]];
 const ue3=(x,s,d,h)=>{const i=r()*3|0,fl=r()<.5,w=h*.98/.945;kd.push([x,(d<9?1:d<15?3:d<21?5.6:2.4)-.25,s*(kis(x,s)+d)+nag(x),w,h/.945,fl?(i+1)/3:i/3,fl?i/3:(i+1)/3,.004,.965,2,.8+r()*.5])};
 const ue4=(x,s,d,h)=>{const i=r()*3|0,fl=r()<.5,w=h*1.55;kd.push([x,(d<9?1:d<15?3:d<21?5.6:2.4)-h*.18,s*(kis(x,s)+d)+nag(x),w,h,fl?(i+.97)/3:(i+.03)/3,fl?(i+.03)/3:(i+.97)/3,0,.62,2,.62+r()*.4])};
 const ueru=(x,s,d,k,q)=>{const[t0,t1,e,h]=KI[k],hh=h*q,w=(t1-t0)*360/(e+.6)*hh*1.05,fl=r()<.5;kd.push([x,d<9?1:d<15?3:d<21?5.6:2.4,s*(kis(x,s)+d)+nag(x),w,hh,fl?uu(t1):uu(t0),fl?uu(t0):uu(t1),vv(e),vv(-.6),0,.30+r()*.16])};
 for(const s of[-1,1]){for(let x=70;x>-1000;x-=26+r()*r()*70+(x<-300?18:0)){if(Math.abs(x)<30)continue;const d=30+r()*r()*34,R=5+r()*9,k=5+r()*8|0,b=.75+r()*.5;for(let q=0;q<k;q++){const a=r()*6.283,m=Math.sqrt(r())*R;ue3(x+Math.cos(a)*m*1.5,s,d+Math.sin(a)*m,(7.5+r()*6.5)*b*(1.15-m/R*.35))}for(let q=0;q<k*1.4;q++){const a=r()*6.283,m=(.5+r()*.6)*R;ue4(x+Math.cos(a)*m*1.6,s,Math.max(21,d+Math.sin(a)*m),1.8+r()*2.2)}}
  for(let x=20;x>-1000;x-=30+r()*40){const d=95+r()*r()*420,k=2+r()*4|0;for(let q=0;q<k;q++){ue3(x+r()*26,s,d+r()*12,9+r()*7);ue4(x+r()*26,s,d+r()*12,3+r()*2)}if(x<-260)ueru(x-r()*20,s,d+60+r()*300,r()*KI.length|0,.9+r()*.6)}for(let x=-34;x>-520;x-=30+r()*60){const d=5+r()*3;ue4(x,s,d,2+r()*1.4);ue4(x+4,s,d-1,1.5+r());ue3(x+r()*3,s,d,5+r()*2.5);ue3(x-2+r()*3,s,d+1,4+r()*2.5)}}
 for(const s of[-1,1])for(let x=190;x>-420;x-=x>-60?.55+r()*.7:1.6+r()*2){if(Math.abs(x)<9&&r()<.6)continue;const q=n1(x*.05+s*7),d=-.5+r()*r()*5;if(r()>q*1.9)continue;const k=r()*4|0,h=(1.1+r()*1.35)*(.6+q*.7);kd.push([x,d<0?-.1:Math.min(d*.22,.8)-.05,s*(kis(x,s)+d)+nag(x),h*1.5,h,(k+.01)/4,(k+.99)/4,.004,.496,1,.75+r()*.5])}
 function n1(x){const i=Math.floor(x),f=x-i,h=k=>{const v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)};return h(i)*(1-f)+h(i+1)*f}
 // 土手の草むら
 {const hy=d=>ss(0,4,d)*.9+ss(4,9,d)*.6+ss(9,15.5,d)*4.6-ss(20,31,d)*3.4;for(let i=0,n=sm?5200:15000;i<n;i++){const s=r()<.62?-1:1,x=i%4<3?26+r()*122:-80+r()*106,d=1.2+r()*37;if(d>15.2&&d<19.7||Math.abs(x)<17&&d>8.5)continue;const h=(.42+r()*.62)*(d<4?1.25:1),k=r()*4|0;kd.push([x,hy(d)-.1,s*(kis(x,s)+d)+nag(x),h*2.1,h,(k+.01)/4,(k+.99)/4,.004,.496,1.4,.62+r()*.62])}}
 kd.sort((a,b)=>b[0]-a[0]);const bK=new Float32Array(kd.flat()),vK=gl.createVertexArray();gl.bindVertexArray(vK);buf(new Float32Array([0,0,1,0,0,1,1,1]));at(0,2,2,0);buf(bK);at(1,3,11,0,1);at(2,2,11,3,1);at(3,4,11,5,1);at(4,2,11,9,1);
 const ashi=document.createElement('canvas');ashi.width=1024;ashi.height=512;{const g=ashi.getContext('2d');for(let k=0;k<4;k++)for(let i=0;i<120;i++){const x=k*256+128+(r()+r()+r()-1.5)*82,h=(.35+.62*r())*250*(1-Math.abs(x-k*256-128)/170),b=(r()-.5)*70,c=60+r()*195|0;g.strokeStyle=`rgba(${c},${c},${c},1)`;g.lineCap='round';const n=5;let px=x,py=256;for(let j=1;j<=n;j++){const t=j/n,qx=x+b*t*t,qy=256-h*t;g.lineWidth=Math.max(.6,3.4*(1-t*.85));g.beginPath();g.moveTo(px,py);g.lineTo(qx,qy);g.stroke();px=qx;py=qy}
   if(r()<.28){g.lineWidth=5;g.strokeStyle=`rgba(255,255,255,.8)`;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+b*.12,py-9,px+b*.3,py+3);g.stroke()}if(i%3==0){const t=.4+r()*.4,qx=x+b*t*t,qy=256-h*t,s=r()<.5?-1:1;g.lineWidth=2;g.beginPath();g.moveTo(qx,qy);g.quadraticCurveTo(qx+s*16,qy-16,qx+s*34,qy+4);g.stroke()}}
  // 人（大人・子ども・もう一人）と、イワツバメ（羽を上げた姿・下げた姿）
  const hito=(x,h,ka,fu,k)=>{const y=510,u=h/8;g.save();g.translate(x,y);g.scale(k,1);const f=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))};
   f('#2b3338',`M${-u*.95},0 L${-u*.72},${-u*3.9} L${u*.72},${-u*3.9} L${u*.85},0 L${u*.18},0 L${u*.02},${-u*3.1} L${-u*.25},0 Z`);f(fu,`M${-u*1.0},${-u*3.5} Q${-u*1.25},${-u*6.2} ${-u*.5},${-u*6.65} L${u*.5},${-u*6.65} Q${u*1.25},${-u*6.2} ${u*1.0},${-u*3.5} Z`);f(fu,`M${u*.6},${-u*6.3} Q${u*1.9},${-u*5.4} ${u*2.15},${-u*4.5} L${u*1.8},${-u*4.25} Q${u*1.3},${-u*5.} ${u*.4},${-u*5.3} Z`);
   g.fillStyle='#a07a62';g.beginPath();g.ellipse(0,-u*7.25,u*.52,u*.66,0,0,7);g.fill();g.fillStyle=ka;g.beginPath();g.ellipse(-u*.05,-u*7.42,u*.62,u*.62,0,0,7);g.fill();g.restore()};
  hito(128,236,'#2a211d','#6d7f86',1);hito(384,158,'#2b201b','#c2a35c',1);hito(640,228,'#35302c','#94665a',-1);
  g.lineJoin='round';const tsu=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))};
   // 右へ飛ぶ姿：細長い翼、白い腹、白い腰、浅い切れこみの尾
   tsu('#1b2430','M902,392 C888,366 862,338 826,322 C842,344 856,366 868,392 C874,402 890,404 902,392Z');tsu('#1d2734','M836,404 L804,392 L818,404 L802,414 L838,412 C852,420 874,424 894,418 C908,414 920,406 926,398 L934,394 L925,391 C918,384 906,384 896,388 C876,392 854,396 836,404Z');
   tsu('#ece8df','M846,412 C862,420 880,423 896,417 C908,413 916,407 920,400 C906,404 884,406 846,412Z');tsu('#e4e0d6','M838,404 C846,399 854,397 862,396 L858,405 C850,406 844,407 838,408Z');tsu('#243142','M898,398 C894,424 878,456 846,480 C856,454 860,430 866,404 C876,394 892,390 898,398Z')}
 const bN=buf(new Float32Array(24*11),gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),vN=gl.createVertexArray();gl.bindVertexArray(vN);buf(new Float32Array([0,0,1,0,0,1,1,1]));at(0,2,2,0);gl.bindBuffer(gl.ARRAY_BUFFER,bN);at(1,3,11,0,1);at(2,2,11,3,1);at(3,4,11,5,1);at(4,2,11,9,1);let nN=0;
 const te=(w)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const p=gl.texParameteri.bind(gl,gl.TEXTURE_2D);p(gl.TEXTURE_MIN_FILTER,w.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);p(gl.TEXTURE_MAG_FILTER,gl.LINEAR);p(gl.TEXTURE_WRAP_S,w.s||gl.CLAMP_TO_EDGE);p(gl.TEXTURE_WRAP_T,w.t||gl.CLAMP_TO_EDGE);if(w.an&&an)p(an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 const tA=te({mip:1});gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ashi);gl.generateMipmap(gl.TEXTURE_2D);
 const tS=te({mip:1,s:gl.MIRRORED_REPEAT,an:0});gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([214,196,184,255]));gl.generateMipmap(gl.TEXTURE_2D);
 const iro=(m,c)=>{const t=te({mip:1,s:m,t:m,an:1});gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(c));gl.generateMipmap(gl.TEXTURE_2D);return t},tG=iro(gl.REPEAT,[108,98,70,255]),tK=iro(gl.CLAMP_TO_EDGE,[0,0,0,0]);
 // 波の傾き（つなぎ目のない一枚。縮めた段ごとに、平均と二乗を計算し直す）
 const tW=te({mip:1,s:gl.REPEAT,t:gl.REPEAT,an:1});{const M=256,sx=new Float32Array(M*M),sz=new Float32Array(M*M),tb=[];for(let k=0;k<96;k++){const c=new Float32Array(M),s=new Float32Array(M);for(let i=0;i<M;i++){const a=2*PI*k*i/M;c[i]=Math.cos(a);s[i]=Math.sin(a)}tb.push([c,s])}
  let e=0;const wv=[];for(let i=0;i<54;i++){const k=2*Math.pow(24,i/53),a=(r()+r()-1)*1.25+(i%5==0?PI/2:0),kx=Math.round(k*Math.cos(a)),kz=Math.round(k*Math.sin(a)),l=Math.hypot(kx,kz)||1,A=Math.pow(l,-.12)*(.6+.8*r());wv.push([kx,kz,l,A,r()*2*PI]);e+=A*A/2}
  const g=.30*Math.SQRT2/Math.sqrt(e);for(const[kx,kz,l,A,ph]of wv){const[cx,tx]=tb[Math.abs(kx)],[cz,tz]=tb[Math.abs(kz)],qx=Math.sign(kx),qz=Math.sign(kz),c0=Math.cos(ph),s0=Math.sin(ph),ax=g*A*kx/l,az=g*A*kz/l;for(let j=0;j<M;j++){const C=cz[j],S=tz[j]*qz;for(let i=0;i<M;i++){const c=cx[i],s=tx[i]*qx,cc=c*C-s*S,sn=s*C+c*S,v=cc*c0-sn*s0;sx[j*M+i]+=ax*v;sz[j*M+i]+=az*v}}}
  let a=sx,b=sz,q=new Float32Array(M*M);for(let i=0;i<q.length;i++)q[i]=a[i]*a[i]+b[i]*b[i];for(let m=M,l=0;m>=1;m>>=1,l++){const d=new Uint8Array(m*m*4);for(let i=0;i<m*m;i++){d[i*4]=cl(a[i]*.5+.5)*255+.5;d[i*4+1]=cl(b[i]*.5+.5)*255+.5;d[i*4+2]=cl(q[i]*.5)*255+.5;d[i*4+3]=255}gl.texImage2D(gl.TEXTURE_2D,l,gl.RGBA,m,m,0,gl.RGBA,gl.UNSIGNED_BYTE,d);if(m==1)break;const h=m/2,z=[a,b,q].map(s=>{const t=new Float32Array(h*h);for(let j=0;j<h;j++)for(let i=0;i<h;i++)t[j*h+i]=(s[2*j*m+2*i]+s[2*j*m+2*i+1]+s[(2*j+1)*m+2*i]+s[(2*j+1)*m+2*i+1])/4;return t});[a,b,q]=z}}
 // ── 影の型
 const MW=sm?1296:2160,MH=sm?528:880,MK=[-54,-3,108,44],mrb=gl.createRenderbuffer(),mf=gl.createFramebuffer(),mt=[0,1].map(()=>{const t=te({});gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,MW,MH,0,gl.RED,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f}});
 gl.bindRenderbuffer(gl.RENDERBUFFER,mrb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.R8,MW,MH);gl.bindFramebuffer(gl.FRAMEBUFFER,mf);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,mrb);
 // ── 水に映る姿
 let RW=0,RH=0;const rt=te({}),rf=gl.createFramebuffer(),rm=gl.createFramebuffer(),rc=gl.createRenderbuffer(),rd=gl.createRenderbuffer();
 const hirogeru=()=>{const w=Math.max(2,cv.width>>1),h=Math.max(2,cv.height>>1);if(w==RW&&h==RH)return;RW=w;RH=h;gl.bindTexture(gl.TEXTURE_2D,rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,rf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,rm);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd)};
 // ── 百の案の線
 const HA=[],SEN=52000,bS=buf(SEN*32,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),kaku=buf(new Float32Array([0,-1,1,-1,0,1,1,1])),vS=gl.createVertexArray();let sN=0;const sen4=b=>{gl.bindBuffer(gl.ARRAY_BUFFER,kaku);at(0,2,2,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);at(1,3,8,0,1);at(2,3,8,3,1);at(3,2,8,6,1)};gl.bindVertexArray(vS);sen4(bS);
 const bM=buf(4000*32,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),vM=gl.createVertexArray();gl.bindVertexArray(vM);sen4(bM);let mN=0;
 const narabe=n=>{const h=tsukuru(n),k=h.se.length/6,d=new Float32Array(k*8);for(let i=0;i<k;i++){d.set(h.se.slice(i*6,i*6+6),i*8);d[i*8+6]=n;d[i*8+7]=h.wt[i]}const f=h.bo.filter(b=>b[8]<4),g=h.bo.filter(b=>b[8]>3);HA[n]={bo:new Float32Array([...f,...g].flat()),nf:f.length,h};gl.bindBuffer(gl.ARRAY_BUFFER,bS);gl.bufferSubData(gl.ARRAY_BUFFER,sN*32,d);sN+=k};
 const al=new Float32Array(N+1);al[N]=1;
 let hN=0,pN=0,hn=-1;const CO={keta:[.2,.22,.22],torasu:[.115,.20,.205],toru2:[.21,.13,.10],ue:[.24,.105,.075],shita:[.13,.19,.23],shacho:[.30,.30,.29],tsuri:[.115,.19,.155],kyoku:[.3,.3,.29]};
 const okeru=n=>{if(n==hn)return;hn=n;const a=HA[n].bo;hN=HA[n].nf;pN=a.length/10-hN;gl.bindBuffer(gl.ARRAY_BUFFER,bHi);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);gl.bindVertexArray(vP2);const q=hN*10;at(2,3,10,q,1);at(3,3,10,q+3,1);at(4,4,10,q+6,1);gl.bindVertexArray(null);katano=1};
 let katano=1;
 const E={gl,cv,HA,N,al,sm,t:0,cam:{e:[150,22,-20],a:[0,9.5,0],f:33},ji:18,ku:0,di:0,on:0,ko:0,mb:1,wd:.55,haN:7,haW:8,hz:0,rv:1,narabe,okeru,ok:0,
  sora(im){gl.bindTexture(gl.TEXTURE_2D,tS);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);E.ok=1},
  kusa(im){gl.bindTexture(gl.TEXTURE_2D,tG);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D)},
  ki(im){gl.bindTexture(gl.TEXTURE_2D,tK);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D)},
  // 橋の上の人と鳥：[x,y,z, 幅,高さ, 絵の番号, 濃さ]
  iru(l){nN=l.length;const d=new Float32Array(nN*11);l.forEach((p,i)=>{const k=p[5],f=p[7]?1:0;d.set([p[0],p[1],p[2],p[3],p[4],(k+(f?.98:.02))/4,(k+(f?.02:.98))/4,k==3?.62:.504,k==3?.885:.997,3,p[6]],i*11)});if(nN){gl.bindBuffer(gl.ARRAY_BUFFER,bN);gl.bufferSubData(gl.ARRAY_BUFFER,0,d)}},
  me(d){mN=d.length/8;gl.bindBuffer(gl.ARRAY_BUFFER,bM);gl.bufferSubData(gl.ARRAY_BUFFER,0,d)},mCl:[1,.9,.62,1],mDa:0,mAl:0,
  katachiKawaru(){katano=1},
  // 世界の点が、画面のどこに見えるか（0〜1）
  doko(p){const c=B.cam,v=[0,1,2].map(i=>p[i]-c.e[i]),z=dot(v,c.F);return[.5+dot(v,c.R)/z/c.tx/2,.5-dot(v,c.U)/z/c.ty/2,z]},
  egaku};
 const B={};E.B=B;
 function egaku(){
  const W=cv.width,H=cv.height,as=W/H,c=E.cam,ty=Math.tan(c.f*PI/360),tx=ty*as,F=nz([0,1,2].map(i=>c.a[i]-c.e[i])),R=nz(cr([0,1,0],F)),Uv=cr(F,R),nr=1,fa=2600,A=(fa+nr)/(fa-nr),Z=-2*fa*nr/(fa-nr),e=c.e;
  const vp=new Float32Array(16),ro=(i,v,k,w)=>{vp[i]=v[0]*k;vp[4+i]=v[1]*k;vp[8+i]=v[2]*k;vp[12+i]=-dot(v,e)*k+w};ro(0,R,1/tx,0);ro(1,Uv,1/ty,0);ro(2,F,A,Z);ro(3,F,1,0);const vm=vp.slice();for(let i=4;i<8;i++)vm[i]=-vm[i];
  B.cam={e,F,R,U:Uv,tx,ty};
  const S=taiyo(E.ji),sr=[Math.cos(S.az),0,-Math.sin(S.az)],su=[-Math.sin(S.az)*Math.sin(S.el),Math.cos(S.el),-Math.cos(S.az)*Math.sin(S.el)];B.S=S;
  const kyo=(re)=>{tex('uSky',0,tS);tex('uMa',1,mt[0].t);f3('uSun',S.v);f3('uEye',re?[e[0],-e[1],e[2]]:e);f1('uT',E.t);f1('uKu',E.ku);f3('uSr',sr);f3('uSu',su);f4('uMk',MK);f1('uOn',E.on*(1-E.ku));f3('uR',R);f3('uU',Uv);f3('uF',F);f2('uTn',tx,ty);tex('uWa',2,tW);gl.uniformMatrix4fv(U('uVP'),false,re?vm:vp)};
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  if((katano||E.di<1&&E.di>0||B.ji!=E.ji)&&hn>=0){katano=0;B.ji=E.ji;gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,MW,MH);gl.bindFramebuffer(gl.FRAMEBUFFER,mf);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   tsukau('kata');f3('uSun',S.v);f3('uSr',sr);f3('uSu',su);f4('uMk',MK);f1('uDi',E.di);gl.bindVertexArray(vH);gl.drawArraysInstanced(gl.TRIANGLES,0,36,hN);
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,mf);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,mt[0].f);gl.blitFramebuffer(0,0,MW,MH,0,0,MW,MH,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   tsukau('boke');f3('uSun',S.v);f4('uMk',MK);for(const[i,d]of[[0,[1,0]],[1,[0,1]]]){gl.bindFramebuffer(gl.FRAMEBUFFER,mt[1-i].f);tex('uMa',1,mt[i].t);f2('uD',d[0],d[1]);gl.drawArrays(gl.TRIANGLES,0,3)}}
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const mono=re=>{
   tsukau('tsuchi');kyo(re);tex('uGr',3,tG);f1('uRe',re);f3('uHa',[E.haN,E.haW,E.hz]);gl.bindVertexArray(vT);gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_INT,0);
   if(hn>=0&&E.di>0){tsukau('hashi');kyo(re);f1('uRe',re);f1('uDi',E.di);const k=sp(hn).k;f3('uCo',CO[k]||[.2,.2,.2]);f1('uIs',k=='ishi'?1:0);gl.bindVertexArray(vH);gl.drawArraysInstanced(gl.TRIANGLES,0,36,hN)}
   gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);tsukau('ki');kyo(re);f1('uRe',re);tex('uAs',3,tA);tex('uKi',4,tK);gl.bindVertexArray(vK);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,kd.length);if(nN){gl.bindVertexArray(vN);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nN)}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)};
  hirogeru();gl.bindFramebuffer(gl.FRAMEBUFFER,rm);gl.viewport(0,0,RW,RH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);mono(1);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,rm);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rf);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);
  mono(0);
  tsukau('kawa');kyo(0);tex('uRf',4,rt);f2('uPx',1/W,1/H);f1('uKo',E.ko);gl.bindVertexArray(vW);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  tsukau('sora');kyo(0);gl.drawArrays(gl.TRIANGLES,0,3);
  if(hn>=0&&E.di>0&&pN){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);tsukau('hashi');kyo(0);f1('uRe',0);f1('uDi',E.di);f3('uCo',CO[sp(hn).k]||[.2,.2,.2]);f1('uIs',0);gl.bindVertexArray(vP2);gl.drawArraysInstanced(gl.TRIANGLES,0,36,pN);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(vW)}
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);tsukau('mabu');kyo(0);f1('uMb',E.mb);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const sen=(v,n,cl4,da)=>{tsukau('sen');kyo(0);f2('uRes',W,H);f1('uWd',E.wd*E.rv);f1('uDa',da);f4('uCl',cl4);gl.uniform1fv(U('uAl[0]'),al);gl.bindVertexArray(v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)};
  if(sN)sen(vS,sN,[0,0,0,0],-1);if(mN&&E.mAl>0){al[N]=E.mAl;sen(vM,mN,E.mCl,E.mDa)}
  gl.bindVertexArray(null)}
 return E}
