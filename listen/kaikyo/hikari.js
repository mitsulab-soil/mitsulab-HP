/* © mitsulab. 海峡の音の光：空・地・水・灯・桟橋を描く式。kaikyo.js から使う */
// 空の写真（地のぼかし × 絵の残り）、国土地理院の標高と建物から焼いた地の画を、時刻の光で照らす
export const KYO = `precision highp float;precision highp int;precision highp sampler2D;
const float DG=57.29577951;
uniform sampler2D sA,sB,sF,sK,cF,aF,nF,cZ,aZ,nZ;
uniform vec4 uSA,uSB,rF,rZ;uniform vec3 uTA,uTB,uKasumi,uHi,uSun,uSunC;uniform vec3 hA[9],hB[9];uniform vec2 uHas,uLod;uniform vec4 uSoraK;uniform float uMix,uFine,uMoya;
vec3 dec(sampler2D s,float k,vec2 u,float r,float l){return textureLod(sK,vec2(k>1.5?clamp(u.x,.0104167,.9895833):u.x,(clamp(u.y,.0208334,.9791666)+k)/3.),0.).rgb*exp2((textureLod(s,u,l).rgb-.5)*r);}
float taka(float e,vec4 S){return sqrt((e<S.z?e*S.w/S.z:90.-(90.-e)*(90.-S.w)/(90.-S.z))/90.);}
vec3 sora(float az,float el,float l){float e=clamp(el,.02,89.9);vec3 a=dec(sA,0.,vec2((az-uSA.x)/360.+.5,taka(e,uSA)),uSA.y,l)*uTA;
 if(uFine>0.){float q=mod(az-uSA.x+180.,360.)-180.;vec2 w=vec2((q+77.)/112.5,e/45.);float k=smoothstep(0.,.06,w.x)*smoothstep(1.,.94,w.x)*smoothstep(1.,.8,w.y)*uFine;if(k>0.)a=mix(a,dec(sF,2.,w,2.,max(0.,l))*uTA,k);}
 if(uMix>0.)a=mix(a,dec(sB,1.,vec2((az-uSB.x)/360.+.5,taka(e,uSB)),uSB.y,l)*uTB,uMix);
 float y=max(dot(a,vec3(.2126,.7152,.0722)),1e-5);return max(mix(vec3(y),a,uSoraK.w),0.)*pow(y/uSoraK.y,uSoraK.x)*uSoraK.z+vec3(1.,.70,.43)*.0085*uHi.x*uHi.x*exp(-e/6.5)*(.62+.38*cos((az-170.)/DG));}
vec3 poly(vec3 h[9],vec3 n,float s){float c=cos(s/DG),i=sin(s/DG);float x=n.x*c+n.z*i,z=n.z*c-n.x*i,y=n.y;return h[0]+h[1]*y+h[2]*z+h[3]*x+h[4]*x*y+h[5]*y*z+h[6]*(3.*z*z-1.)+h[7]*x*z+h[8]*(x*x-y*y);}
vec3 hika(vec3 n){vec3 a=poly(hA,n,uSA.x)*uTA;if(uMix>0.)a=mix(a,poly(hB,n,uSB.x)*uTB,uMix);return max(a,0.);}
vec3 kasu(float az){return sora(az,1.6,5.)*.94;}
const vec3 ATA=vec3(1.,.585,.255),SHI=vec3(.80,.93,1.);
vec4 chi(float az,float el,vec2 lod,out float dd){dd=1e6;vec2 u=vec2(mod(az-rF.x,360.)*rF.y,(el-rF.z)*rF.w);vec4 g,n,c;
 if(uHas.x>0.&&abs(u.x-.5)<.4984){if(u.y<=0.||u.y>=1.)return vec4(0);g=textureLod(aF,u,lod.x);if(g.r<.004)return vec4(0);n=textureLod(nF,u,lod.x);c=textureLod(cF,u,lod.x);}
 else if(uHas.y>0.){u=vec2(az/360.,(el-rZ.z)*rZ.w);if(u.y<=0.||u.y>=1.)return vec4(0);g=textureLod(aZ,u,lod.y);if(g.r<.004)return vec4(0);n=textureLod(nZ,u,lod.y);c=textureLod(cZ,u,lod.y);}else return vec4(0);
 float t=c.a;vec3 alb=pow(c.rgb,vec3(2.2)),N;N.xz=vec2(n.r,-n.g)*2.-vec2(1.,-1.);N.y=sqrt(max(0.,1.-dot(N.xz,N.xz)));vec2 w=n.ba*n.ba*4.;
 vec3 L=alb*(hika(N)*g.b+uSunC*max(dot(N,uSun),0.)*smoothstep(.15,.6,g.b)+(ATA*w.x+SHI*w.y)*uHi.x);
 float m=g.g*g.g;if(m>.0004){float on=smoothstep(uHi.y+.03,uHi.y-.03,t),ti=floor(t*32.)/32.,p=fract(ti*57.31),q=fract(ti*91.7+.31);vec3 k=p<.42?mix(vec3(1.,.47,.17),vec3(1.,.64,.34),q):p<.80?mix(vec3(1.,.74,.46),vec3(1.,.86,.66),q):vec3(.86,.95,1.);L+=k*m*uHi.z*on*(.26+2.1*q*q*q);}
 dd=8.*exp2(14.*g.a);vec3 T=exp(-dd*uKasumi-smoothstep(600.,1900.,dd)*exp(-max(el-2.2,0.)/2.4)*(.19+.05*sin(az*.27)+.02*sin(az*.61+1.))*uMoya/* 夜は、水ぎわの低い物ほど、水の上の薄いもやに溶ける */-clamp(uHi.x*1.4-1.66,0.,1.)*smoothstep(300.,900.,dd)*exp(-max(el+.04,0.)*14.)*(.25+.06*sin(az*1.7)+.04*sin(az*4.3+2.)));return vec4(L*T+kasu(az)*(1.-T),g.r);}
`;
const V = `in vec3 position;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`;
export const VERT = V;
/* 灰色の積み重ねと色を、三枚の四色へ。b=0：ある割合・窓・空の見える割合・距離／1：東・北・暖かい灯・白い灯／2：色と窓の時刻／3：床の四つ */
export const TOKU = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D p,q;uniform float b;
float h(float x,float y){float e=11./float(textureSize(p,0).x);return texture(p,vec2(clamp(v.x,e,1.-e)*.5+x,(clamp(v.y,.004,.996)+y)*.125)).r;}
/* 奥行き：圧縮の四角い段を、同じ面の近くの値でならす（かすみに段が出ない）。開くときに一度だけ */
float oku(){vec2 z=vec2(textureSize(p,0)),e=vec2(11./z.x,.004);float D=h(.5,2.),s=0.,w=0.;for(int i=0;i<25;i++){vec2 q=clamp(v+(vec2(i%5,i/5)-2.)*4.5*vec2(2./z.x,8./z.y),e,1.-e);float t=texture(p,vec2(q.x*.5+.5,(q.y+2.)*.125)).r,a=(t-D)*102.,k=exp(-a*a);s+=t*k;w+=k;}return s/w+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}
void main(){if(b>2.5){vec2 w=clamp(v,.0006,.9994)*.5;o=vec4(texture(p,w+vec2(0.,.5)).r,texture(p,w+.5).r,texture(p,w).r,texture(p,w+vec2(.5,0.)).r);return;}float y=clamp(v.y,.002,.998);o=b>1.5?vec4(texture(q,v).rgb,h(0.,0.)):b<.5?vec4(texture(p,vec2(v.x,.75+y*.25)).r,texture(p,vec2(v.x,.5+y*.25)).r,h(0.,2.),oku()):vec4(h(0.,3.),h(.5,3.),h(0.,1.),h(.5,1.));}`;
/* 波：向きと速さのちがう 56 の波を足した、つぎ目のない升。傾きと、その二乗（遠くのぼけ）を持つ */
export const NAMI = n => `precision highp float;in vec2 v;out vec4 o;uniform vec4 w[${n}];uniform float f[${n}];uniform int uN;
void main(){vec2 s=vec2(0);for(int i=0;i<uN;i++){float a=dot(w[i].xy,v)*6.28318531+f[i];float c=cos(a)-w[i].w*cos(2.*a);s+=normalize(w[i].xy)*w[i].z*c;}o=vec4(s,s*s);}`;
/* 映りこみのための一枚：横＝見えている方位、縦＝高さ（地平に細かく） */
export const UTSU = KYO + `in vec2 v;out vec4 o;uniform vec4 uE;
void main(){float az=uE.x+(v.x*2.-1.)*uE.y,el=78.*v.y*v.y,d;vec3 c=sora(az,el,1.);vec4 g=chi(az,el,uE.zw,d);o=vec4(mix(c,g.rgb,g.a),g.a>.5?log2(d):20.);}`;
export const TATE = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D p;uniform vec4 s;
void main(){vec4 c=vec4(0);float W=0.;for(int j=-4;j<4;j++){float y=float(j)+.5,w=exp(-y*y*.14);for(int i=-2;i<=2;i++){float x=float(i),q=w*exp(-x*x*.42);c+=textureLod(p,vec2(v.x+x*s.x,(s.y+clamp(v.y*s.z+y,.5,s.z-.5))/s.w),0.)*q;W+=q;}}o=c/W;}`;
/* 遠く：空・地・水 */
export const TOKO = KYO + `in vec2 v;out vec4 o;uniform mat4 uDir;uniform vec4 uE;uniform vec3 uEye,uUmi;uniform sampler2D eA,eB,wA,wB,uMura;uniform vec4 uTama,uRan;uniform vec3 uRanC;uniform float uPx,uNaga,uNami,uKoma,uDip,uKira;uniform vec2 uKumo;
vec3 tama(vec3 d){float q=length(d-uSun)*DG,p=uPx*DG*.75;if(q>uTama.w+p)return vec3(0);vec2 m=(d.xy-uSun.xy)*DG/uTama.w;float s=1.-.42*smoothstep(.45,.62,textureLod(uMura,m*.09+vec2(.31,.62),1.).r)*step(uTama.r,9.);return uTama.rgb*s*smoothstep(uTama.w+p,uTama.w-p,q);}
vec4 e4(vec2 u,float l){float a=clamp(u.y,0.,1.);vec4 p,q;
 if(l<1.){p=textureLod(eA,vec2(u.x,clamp(a*512.,.5,511.5)/560.),0.);q=textureLod(eB,vec2(u.x,clamp(a*128.,.5,127.5)/144.),0.);return mix(p,q,max(l,0.));}
 if(l<2.){p=textureLod(eB,vec2(u.x,clamp(a*128.,.5,127.5)/144.),0.);q=textureLod(eA,vec2(u.x,(520.+clamp(a*32.,.5,31.5))/560.),0.);return mix(p,q,l-1.);}
 p=textureLod(eA,vec2(u.x,(520.+clamp(a*32.,.5,31.5))/560.),0.);q=textureLod(eB,vec2(u.x,(132.+clamp(a*8.,.5,7.5))/144.),0.);return mix(p,q,min(l-2.,1.));}
void nami(sampler2D w,mat2 R,float L,vec2 p,vec2 gx,vec2 gy,float a,inout vec2 S,inout float V){vec4 q=textureGrad(w,R*p/L,R*gx/L,R*gy/L);vec2 z=max(q.zw-q.xy*q.xy,0.);S+=(q.xy*R)*a;V+=a*a*(z.x+z.y)*.5;}
vec3 umi(vec3 d,float az0,float n1){float n0=.5+(n1-.5)*.14;
 float s=max(-d.y-.0004,.0009),t=uEye.y/s;vec2 f=normalize(d.xz),r=vec2(-f.y,f.x),p=uEye.xz+d.xz*t;float w=t*uPx;vec2 gx=r*w,gy=f*w/s;
 float mu=textureGrad(uMura,p/vec2(310.,190.),gx/310.,gy/190.).r*.6+textureGrad(uMura,p.yx/vec2(74.,58.)+.3,gx/74.,gy/58.).g*.4,g=uNami*mix(.42,1.42,smoothstep(.30,.72,mu));
 vec2 S=vec2(0);float V=0.;nami(wA,mat2(.921,.390,-.390,.921),46.,p,gx,gy,g,S,V);nami(wA,mat2(.342,-.940,.940,.342),61.7,p+17.,gx,gy,g*.72,S,V);nami(wB,mat2(.829,.559,-.559,.829),4.3,p,gx,gy,g,S,V);nami(wB,mat2(-.588,.809,-.809,-.588),6.1,p+3.,gx,gy,g*.8,S,V);
 V+=.00022*g*g;float q=1.-.8*uNaga;V+=dot(S,S)*.5*(1.-q*q)+uNaga*.0006;S*=q;
 float sf=dot(S,f),st=dot(S,r),sg=sqrt(V),th=asin(min(s,1.)),W=0.,az1=uE.x;float D=exp2(min(e4(vec2((mod(az0-uE.x+180.,360.)-180.)/uE.y*.5+.5,.085),0.).a,13.)),near=2.*uEye.y/max(D-t,60.)*DG;vec3 c=vec3(0);const int N=11;vec3 ld=uRan.xyz-vec3(p.x,0.,p.y),ub=uUmi+vec3(.013,.021,.016)*uRanC*ld.y/pow(dot(ld,ld),1.5);
 for(int j=0;j<N;j++){float u=(float(j)+n0)/float(N),wd=3.2+3.6*u,x=-3.+(3.2+1.8*u)*u,m=sf+x*sg,a=th+m;if(a<=0.){if(j<N-1||W>0.)continue;a=1e-4;}float k=exp(-.5*x*x)*a*wd,e=(th+2.*m)*DG,F=.02+.98*pow(1.-sin(min(a,1.5)),5.);
  float y=(fract(.21+float(j)*.61803)-.5+(n1-.5)*.07)*2.7,az=az0-DG*2.*(st+y*sg)*(s+m)/max(.35,cos(e/DG)),dim=1.;if(e<.15){dim=.62+.38*smoothstep(-6.,.15,e);e=.15-.35*min(e,0.);}
  e=max(.04,e-near*smoothstep(5.,.6,e)-.25*smoothstep(12.,3.,e));float vv=sqrt(min(e,77.)/78.),dv=2.*sg*DG*wd/float(N)/(156.*max(vv,.04));
  vec4 q4=e4(vec2((mod(az-uE.x+180.,360.)-180.)/uE.y*.5+.5,vv),clamp(log2(max(dv*512.*.9,1.))*.5,0.,3.));c+=k*(q4.rgb*F*dim+ub*(1.-F));W+=k;}
 c/=max(W,1e-6);if(uKira>0.){vec3 H=normalize(uSun-d);vec2 q=-H.xz/H.y-S;float v2=max(V,2e-5),p=exp(-min(dot(q,q)/(2.*v2),40.))/(6.2832*v2),hy=H.y*H.y;c+=min(uSunC*3.1416*uKira*p*(.02+.98*pow(1.-max(dot(uSun,H),0.),5.))/(4.*s*hy*hy),vec3(60.));}
 vec3 T=exp(-t*uKasumi);return c*T+kasu(az0)*(1.-T);}
float kumo(vec3 d){float h=max(d.y,0.)+.13,fp=uPx/(h*h);vec2 p=mat2(.83,.56,-.56,.83)*(d.xz/h)+vec2(uKumo.y,0.),q=p+(textureLod(uMura,p*.026+.2,0.).rg-.5)*vec2(1.2,1.5);float a=textureLod(uMura,q*vec2(.022,.11)+.1,0.).r,b=textureLod(uMura,q*vec2(.055,.39)+.4,max(0.,log2(100.*fp))).g,c=textureLod(uMura,q*vec2(.13,1.35)+.7,max(0.,log2(346.*fp))).r,e=textureLod(uMura,q*vec2(.31,3.9)+.3,max(0.,log2(1000.*fp))).g,k=textureLod(uMura,p*.015+.63,0.).b,f=a*.42+b*.28+c*.18+e*.12;return smoothstep(.45,.82,f+(k-.5)*.8)*(.45+.9*(c-.2)+.4*(e-.5))*smoothstep(.02,.16,d.y);}
void main(){vec3 d=normalize((uDir*vec4(v*2.-1.,1.,1.)).xyz);float el=asin(clamp(d.y,-1.,1.))*DG,az=mod(atan(d.x,-d.z)*DG,360.),dd;vec4 g=chi(az,el,uLod,dd);vec3 c=vec3(0);
 if(g.a<.996){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uKoma*5.588238,vec2(.06711056,.00583715))));if(el<uDip)c=umi(d,az,n);else{c=sora(az,el,0.)+tama(d);if(uKumo.x>.01)c+=uSunC*max(0.,kumo(d))*uKumo.x;}}
 o=vec4(mix(c,g.rgb,g.a),1.);}`;
/* 灯の点（街灯・船の灯）。映りこみの一枚と、見えている景色の両方に置く。a＝方角・高さ・強さ・ひとつずつの番号（強さと色のばらつき） */
export const HI_V = `precision highp float;in vec4 a;uniform mat4 projectionMatrix,viewMatrix;uniform vec4 uE,uOto;uniform vec3 uEye,uIro;uniform float uEnv,uDpr,uT;out vec3 c;out float s;out float w;
void main(){float az=a.x*360.,el=a.y*25.-5.,r=fract(a.w*91.7),z=fract(a.w*417.3),E=exp2(a.z*24.-24.5+(pow(z,1.5)-.50)*6.),o0=abs(mod(az-uOto.x+180.,360.)-180.),o1=abs(mod(az-uOto.z+180.,360.)-180.),ot=1.+uOto.y*(.10+2.2*exp(-o0*o0/150.))+uOto.w*2.2*exp(-o1*o1/150.);
 vec3 k=a.w<.56?(z<.40?mix(vec3(1.,.44,.15),vec3(1.,.57,.25),r):mix(vec3(1.,.62,.33),vec3(1.,.83,.60),r)):(z<.15?mix(vec3(.62,1.,.80),vec3(.82,1.,.92),r):mix(vec3(.82,.93,1.),vec3(1.,.92,.78),r));w=0.;
 if(uEnv>.5){float x=(mod(az-uE.x+180.,360.)-180.)/uE.y,e=max(el,.05),v=sqrt(e/78.);gl_Position=vec4(x,v*2.-1.,abs(x)<1.1?0.:9.,1.);gl_PointSize=3.;float om=(2.*uE.y/2048.)*(156.*v/512.)/3282.8;c=k*E*uIro.x*ot*ot/(om*4.2);s=0.;}
 else{float A=az/57.29578,h=el/57.29578;vec3 d=vec3(sin(A)*cos(h),sin(h),-cos(A)*cos(h));gl_Position=projectionMatrix*viewMatrix*vec4(uEye+d*360.,1.);float q=pow(E*380.*ot,.5);s=clamp(2.+q*2.5,2.,12.)*uDpr;w=s*s*.42/(uDpr*(1.+.6*q));gl_PointSize=s;c=k*uIro.y*min(.07+q*(1.05+2.1*r*r),5.)*(.93+.07*sin(uT*(2.+r*3.)+a.w*90.));}}`;
export const HI_F = `precision highp float;in vec3 c;in float s;in float w;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float g=s==0.?exp(-r*1.9):exp(-r*w)*5.+pow(1.-r,3.)*.045;o=vec4(c*g,1.);}`;
/* 手前の桟橋・係船柱。空の光、街灯ひとつ、ぬれた所の映りこみ */
export const MAE_V = `precision highp float;in vec3 position,normal;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 P,N;out vec2 u;void main(){vec4 q=modelMatrix*vec4(position,1.);P=q.xyz;N=mat3(modelMatrix)*normal;u=uv;gl_Position=projectionMatrix*viewMatrix*q;}`;
export const MAE_F = KYO + `in vec3 P,N;in vec2 u;out vec4 o;uniform sampler2D yC,yN,sabi,uMura,eA,eB,uTsu;uniform vec4 uE,uRan,uAx,uKei[3],uDai,uFuchi;uniform vec3 uEye,uRanC,uHp;uniform float uKind;uniform vec2 uToR;
vec4 e4(vec2 u,float l){float a=clamp(u.y,0.,1.);vec4 p,q;
 if(l<1.){p=textureLod(eA,vec2(u.x,clamp(a*512.,.5,511.5)/560.),0.);q=textureLod(eB,vec2(u.x,clamp(a*128.,.5,127.5)/144.),0.);return mix(p,q,max(l,0.));}
 if(l<2.){p=textureLod(eB,vec2(u.x,clamp(a*128.,.5,127.5)/144.),0.);q=textureLod(eA,vec2(u.x,(520.+clamp(a*32.,.5,31.5))/560.),0.);return mix(p,q,l-1.);}
 p=textureLod(eA,vec2(u.x,(520.+clamp(a*32.,.5,31.5))/560.),0.);q=textureLod(eB,vec2(u.x,(132.+clamp(a*8.,.5,7.5))/144.),0.);return mix(p,q,min(l-2.,1.));}
vec3 utsu(vec3 d,float l){float az=atan(d.x,-d.z)*DG,x=(mod(az-uE.x+180.,360.)-180.)/uE.y,e=max(asin(clamp(d.y,-1.,1.))*DG,.1);if(abs(x)<.98)return e4(vec2(x*.5+.5,sqrt(min(e,77.)/78.)),l).rgb;return sora(az,e,3.);}
void main(){vec3 n=normalize(N),v=normalize(uEye-P),alb,gn=cross(dFdx(P),dFdy(P));if(dot(gn,v)<0.)gn=-gn;if(dot(n,gn)<0.)n=-n;{float nv=dot(n,v);if(nv<.03)n=normalize(n+v*(.03-nv));}float R=.9,wet=0.,ao=1.,kage=1.,hik=1.;
 if(uKind<.5){
  bool top=n.y>.55;vec2 q=u/4.7;vec4 a=vec4(texture(yC,q).rgb,1.),t=texture(yN,q);vec3 b=texture(yC,q.yx*3.1+.37).rgb;vec4 t2=texture(yN,q.yx*3.1+.37);
  float m1=texture(uMura,u/9.3).r,m2=texture(uMura,u/3.1+.4).g,m3=texture(uMura,u/23.+.7).b;
  alb=pow(a.rgb,vec3(2.2))*mix(vec3(1),pow(b,vec3(2.2))/.30,.55);alb*=mix(.72,1.22,smoothstep(.25,.75,m3))*mix(.86,1.12,m2);
  vec2 s=(t.xy-.5)*1.25+(t2.yx-.5)*.75;float px=length(fwidth(u))*.7071;
  vec4 k1=texture(uTsu,u),k2=texture(uTsu,mat2(.8,.6,-.6,.8)*u*.73+.31);float ha=mix(.35,1.,smoothstep(.40,.62,m2*.7+m1*.3));s+=(k1.xy-.5)*1.5*ha+(k2.yx-.5)*1.0;alb*=max(.2,1.+(k1.z-.5)*1.5*ha+(k2.z-.5)*.8);
  // 目地：約五メートルごとと、中ほどに一本。まっすぐにしない
  float w1=(texture(uMura,vec2(u.y*.11,floor(u.x/5.+.5)*.37)).r-.5)*.10,w2=(texture(uMura,vec2(u.x*.09,.61)).g-.5)*.12,j1=abs(mod(u.x+.9+w1,5.)-2.5),j2=abs(u.y+2.35+w2),je=min(2.5-j1,j2),jo=smoothstep(.018,.006,je);alb*=1.-.66*jo;ao*=1.-.35*smoothstep(.07,.0,je);
  // ひび：なめらかな乱れの等しい高さの線を、所々だけ
  vec2 hq=u/7.1+.13;float h0=texture(uMura,hq).b,hx=texture(uMura,hq+vec2(.004,0)).b-h0,hy=texture(uMura,hq+vec2(0,.004)).b-h0,hw=abs(h0-.5-(m2-.5)*.10)/max(length(vec2(hx,hy))/.0284,.02);float cw=.0026+.0046*m2,hb=(1.-smoothstep(cw,cw+px*1.3,hw))*min(1.,cw*1.6/px)*smoothstep(.52,.66,m1)*float(top);alb*=1.-.40*hb;
  float ed=min(uDai.x-u.x,min(uDai.y-u.y,u.y+uDai.z));alb*=mix(1.20,1.,smoothstep(.42,.50,ed+(m2-.5)*.05));alb*=mix(.70,1.,smoothstep(0.,.05,ed));
  for(int i=0;i<3;i++){vec2 q2=u-uKei[i].xy;float d=length(q2);ao*=1.-.82*exp(-pow(max(d-.27,0.)/.15,1.25));alb*=1.-.35*exp(-pow(max(d-.26,0.)/.30,2.))*m2*1.6;vec2 g=uKei[i].zw;float tt=clamp(dot(q2,g)/dot(g,g),0.,1.);kage*=smoothstep(-.02-.05*tt,.05+.13*tt,length(q2-g*tt)-.21);}
  {vec3 q=vec3(uDai.y-uFuchi.x-u.y,u.y+uDai.z-uFuchi.z,uDai.x-uFuchi.x-u.x),h=vec3(uFuchi.y,uFuchi.w,uFuchi.y),f=exp(-max(q-.015,0.)/(.045+.16*h))*step(-.03,q)*step(.01,h);ao*=(1.-.55*f.x)*(1.-.55*f.y)*(1.-.55*f.z);}
  if(top&&uSunC.r+uSunC.b>.002){float hl=max(length(uHp.xy),1e-3),co=hl/max(uHp.z,.02);vec2 hd=uHp.xy/hl;
   for(int i=0;i<3;i++){vec2 q2=u-uKei[i].xy;float L=min(.46*co,16.),tt=clamp(dot(q2,-hd)/L,0.,1.);hik*=smoothstep(-.012-.022*tt*L,.012+.022*tt*L,length(q2+hd*L*tt)-mix(.20,.245,tt));}
   float a1=hd.y>0.?(uDai.y-uFuchi.x-u.y)/hd.y:(u.y+uDai.z-uFuchi.z)/max(-hd.y,1e-3),s1=u.x+hd.x*a1,k1=hd.y>0.&&uDai.w>.5&&s1>2.4&&s1<5.5?9.:a1/co/max(hd.y>0.?uFuchi.y:uFuchi.w,.001),a2=hd.x>0.?(uDai.x-uFuchi.x-u.x)/hd.x/co/uFuchi.y:9.;hik*=smoothstep(.92,1.08,min(k1,a2));
   vec2 q3=u-uToR;float tl=dot(q3,-hd);if(tl>0.&&tl<4.7*co)hik*=smoothstep(.02,.075+.012*tl,length(q3+hd*tl)-.02);}
  if(top){float la=dot(a.rgb,vec3(.333)),lv=m1*.62+m2*.22+.07*(1.-smoothstep(0.,.55,je))+.05*(m3-.5),taka=(la-.56)*.24+(b.g-.56)*.14+(t.a-.5)*.05,em=smoothstep(.36,.62,ed);
   float fu=lv-.560-taka;wet=smoothstep(-.085,.012,fu)*em;float pud=smoothstep(.0,.016,fu)*em;
   alb*=mix(1.,.40,wet);R=mix(mix(.92,.34,wet*wet),.025,pud);s*=(1.-.55*wet)*(1.-pud);n=normalize(n+(s.x*vec3(uAx.x,0.,uAx.y)+s.y*vec3(uAx.z,0.,uAx.w))*.9);
   n=normalize(mix(n,normalize(vec3(uAx.x*(m2-.5)*.010,1.,uAx.y*(m1-.5)*.010)),pud));alb*=mix(1.,.55,pud);}
  else{alb*=mix(.35,1.,smoothstep(-2.9,-1.6,P.y-uRan.w));}
 }else if(uKind<1.5){vec3 r=pow(texture(sabi,u*vec2(2.,1.)).rgb,vec3(2.2));float m=texture(uMura,u*vec2(1.7,.8)).r,m4=texture(uMura,u*vec2(5.,2.3)+.3).g,hh=P.y-uRan.w;alb=mix(r*.62,vec3(dot(r,vec3(.3)))*.9+.02,.35);float pt=smoothstep(.40,.50,m+.14*(m4-.5)-.12*smoothstep(.33,.44,hh));alb=mix(alb,vec3(.135,.130,.122)*(.75+.6*m4),pt*.9);R=mix(.70,.46,pt);n=normalize(n+(vec3(m4,texture(uMura,u*vec2(4.,2.)+.7).r,texture(uMura,u*vec2(5.,2.)+.1).b)-.5)*.16);ao=mix(.30,1.,smoothstep(0.,.18,hh))*mix(1.,.45,smoothstep(.1,-1.,n.y));}
 else if(uKind<2.5){float hd=u.y,m=texture(uMura,u*vec2(.9,.2)).r,m4=texture(uMura,vec2(u.x*3.1,u.y*.7)+.3).g;alb=mix(vec3(.30,.265,.215),vec3(.15,.135,.115),smoothstep(.35,.7,m))*(.72+.5*m4);alb*=.86+.14*sin(u.x*620.+u.y*9.);R=.95;ao=mix(.28,1.,smoothstep(0.,.8,hd))*mix(1.,.5,smoothstep(.2,-1.,n.y));}
 else if(uKind>4.5){float g=smoothstep(.0,.75,-n.y);o=vec4(mix(alb=vec3(.42),uRanC*.42,step(.001,uRanC.r))*(.25+.75*g)*(.35+hika(vec3(0,-1,0))*step(uRanC.r,.001)),1.);return;}
 else if(uKind>3.5){float hh=P.y-uRan.w,m=texture(uMura,u*vec2(1.3,.35)).r,m4=texture(uMura,u*vec2(5.,1.1)+.2).g;vec3 r=pow(texture(sabi,u*vec2(3.,1.5)).rgb,vec3(2.2));alb=vec3(.30,.31,.315)*(.70+.6*m)*(.86+.28*m4);float ru=smoothstep(.60,.78,m*.6+m4*.4+.30*exp(-hh*5.));alb=mix(alb,r*.8,ru*.85);alb*=1.-.35*smoothstep(.55,.7,texture(uMura,vec2(u.x*2.1,u.y*.05)).b)*smoothstep(4.6,.5,hh);R=mix(.52,.85,ru);ao=mix(.4,1.,smoothstep(0.,.12,hh));}
 else{vec3 id=fract(sin(floor(u.x/16.)*vec3(12.9898,78.233,37.719)+1.7)*vec3(43758.5453,22578.1459,19642.3490));vec4 a=texture(yC,u.xy/2.6+.21);vec3 b=texture(yC,u.yx/1.1+.5).rgb;vec4 t=texture(yN,u.xy/2.6+.21);float m=texture(uMura,u*vec2(.23,.9)+.17).g,m1=texture(uMura,u*vec2(.071,.31)).r,m4=texture(uMura,u*vec2(1.9,2.7)).b,hh=P.y-uRan.w;alb=pow(a.rgb,vec3(2.2))*mix(vec3(1),pow(b,vec3(2.2))/.30,.6)*mix(.46,1.08,id.x)*mix(vec3(1.02,1.,.96),vec3(.91,.98,1.06),id.y);vec4 k1=texture(uTsu,u.xy);alb*=1.+(k1.z-.5)*1.3;float ki=step(.66,fract(id.x*7.31+id.y*3.17))*step(0.,u.x),g1=texture(uMura,vec2(u.x*.19,u.y*6.7)+id.xy).r,g2=texture(uMura,vec2(u.x*.83,u.y*21.)+id.yz).g;alb=mix(alb,mix(vec3(.105,.080,.056),vec3(.33,.30,.255),smoothstep(.28,.74,g1*.6+g2*.4))*mix(.62,1.15,id.z)*(1.-.75*smoothstep(.60,.68,g2)*smoothstep(.45,.6,g1)),ki);
  float pt=smoothstep(.46,.56,m*.55+m4*.45+.22*(a.g-.55)+.16*(m1-.5)+mix(-.16,.09,id.z))*step(0.,u.x);alb=mix(alb,mix(vec3(.41,.345,.225),vec3(.47,.45,.40),step(.62,id.y))*(.45+.6*b.g)*mix(1.,.72,id.x),pt*mix(.08,.46,id.z)*(1.-.55*ki));alb*=1.-mix(.15,.72,id.y*id.y)*smoothstep(.44,.66,texture(uMura,u*vec2(.41,1.7)+id.xy).r+.10*smoothstep(.10,.16,hh));alb=mix(alb,vec3(.10,.11,.075),.55*smoothstep(.09,.0,hh)*smoothstep(.4,.6,m1));alb*=mix(.42,1.,smoothstep(0.,.07,hh+(m4-.5)*.05));ao=mix(.35,1.,smoothstep(0.,.10,hh));R=.88;n=normalize(n+vec3(t.x-.5+(k1.x-.5)*1.2,0.,t.y-.5+(k1.y-.5)*1.2)*.6);}
 vec3 l=uRan.xyz-P;float d2=dot(l,l);l*=inversesqrt(d2);float nl=max(dot(n,l),0.);vec3 h=normalize(l+v);float al=max(R*R,.004),nh=max(dot(n,h),0.),dn=nh*nh*(al*al-1.)+1.,F=.028+(max(1.-R,.028)-.028)*pow(1.-max(dot(n,v),0.),5.),Fd=mix(.04,1.,pow(1.-max(dot(v,h),0.),5.));
 vec3 E=uRanC*smoothstep(.12,.42,l.y)/d2*kage,c=alb*(hika(n)*ao+E*nl+uSunC*max(dot(n,uSun),0.)*hik*mix(1.,ao,.5))+E*nl*Fd*min(al*al/(dn*dn)*.08,40.);
 {vec3 h2=normalize(uSun+v);float nh2=max(dot(n,h2),0.),dn2=nh2*nh2*(al*al-1.)+1.;c+=uSunC*max(dot(n,uSun),0.)*hik*mix(.04,1.,pow(1.-max(dot(v,h2),0.),5.))*min(al*al/(dn2*dn2)*.08,40.);}
 vec3 rr=reflect(-v,n);rr.y=abs(rr.y);c+=utsu(normalize(rr),3.*smoothstep(.02,.62,R))*F*mix(1.,.6,smoothstep(.1,.8,R))*mix(1.,ao,.7);
 o=vec4(c,1.);}`;
export const NIJI = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D p;uniform vec3 s;
void main(){vec3 c=vec3(0);float W=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float w=exp(-float(i*i+j*j)*.33);vec3 q=textureLod(p,v+vec2(i,j)*s.xy,0.).rgb;if(s.z>0.)q=min(q,vec3(24.));c+=q*w;W+=w;}o=vec4(c/W,1.);}`;
export const SHIAGE = tone => `precision highp float;in vec2 v;out vec4 o;uniform sampler2D p,g0,g1,g2;uniform vec4 uS;uniform vec3 uK;
${tone}
void main(){vec3 c=texture(p,v).rgb;vec3 b=texture(g0,v).rgb*.45+texture(g1,v).rgb*.33+texture(g2,v).rgb*.22;c=mix(c,b,uS.x);vec2 q=(v-.5)*vec2(1.,.86);c*=1.-uS.y*dot(q,q)*2.;
 c=AgXToneMapping(c*uK.x);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,mix(.82,uK.y,smoothstep(.004,.075,l))),0.);c=clamp((c-.18)*uK.z+.18,0.,1.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uS.z*7.13,vec2(.06711056,.00583715)))),m=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233))+uS.z)*43758.5453);
 c+=(n-.5)/255.+(m-.5)*uS.w*(1.-.6*l);o=vec4(c,1.);}`;

/* 船の通ったあと。夜は、灯を映した水だけが、船の長さ二つ分まで明るく残り、波でちぎれる（空中には筋を引かない）。昼は、白い泡の航跡。陸のかげでは見えない。
   uFu＝船のいまの道のり km・進む向き（1 出る、−1 着く）・明るさ・見えている側（舷灯の色）。m＝船からうしろへの km・岸壁からの m・灯の番号 */
export const FUNE_V=`precision highp float;in vec3 position;in vec4 a;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 uEye;uniform vec4 uE,uFu;uniform float uEnv,uDpr;uniform vec2 uGa,uHiru;out vec3 c;out vec3 q;out vec3 m;
void main(){vec3 d=position-uEye;float D=length(d.xz);d.y-=D*D/14646000.;float az=atan(d.x,-d.z)*57.29578,el=atan(d.y,D)*57.29578,w=a.x;int n=int(a.z+.5);
 c=(n==0?vec3(1.,.80,.52)*1.05:n==1?vec3(1.,.74,.44)*.85:n==2?vec3(1.,.97,.90)*.95:n==3?(uFu.w>0.?vec3(1.,.10,.05):vec3(.06,.85,.42))*.40:vec3(1.,.9,.72)*.30)*uFu.z*min(1.,4500./D);if(n>4)c=vec3(1.,.99,.97)*uHiru.x;
 q=vec3(az,el,D);m=vec3((uFu.x-a.w)*uFu.y,a.w*1000.,a.z);
 if(uEnv>.5){float x=(mod(az-uE.x+180.,360.)-180.)/uE.y,v=sqrt(max(el,.05)/78.);gl_Position=vec4(x,(v+w*.0045)*2.-1.,abs(x)<1.2&&n<5?0.:9.,1.);c*=11.;}
 else if(n<5)gl_Position=vec4(9.,9.,9.,1.);
 else{gl_Position=projectionMatrix*viewMatrix*vec4(uEye+normalize(d)*400.,1.);gl_Position.y+=w*.45*uDpr*2./uGa.y*gl_Position.w;}}`;
const KAGE=`float D=1e6,e=q.y+.02;vec2 u=vec2(mod(q.x-rF.x,360.)*rF.y,(e-rF.z)*rF.w);if(uHas.x>0.&&u.x<1.){if(u.y>0.&&u.y<1.){vec4 g=textureLod(aF,u,0.);if(g.r>.5)D=8.*exp2(14.*g.a);}}else if(uHas.y>0.){u=vec2(q.x/360.,(e-rZ.z)*rZ.w);if(u.y>0.&&u.y<1.){vec4 g=textureLod(aZ,u,0.);if(g.r>.5)D=8.*exp2(14.*g.a);}}if(D<q.z*.985)discard;`;
export const FUNE_F=`precision highp float;precision highp sampler2D;in vec3 c;in vec3 q;in vec3 m;out vec4 o;uniform sampler2D aF,aZ;uniform vec4 rF,rZ;uniform vec2 uHas;
float ra(float x){return fract(sin(x*91.73+3.1)*43758.5453);}float ch(float f){float i=floor(f);return mix(ra(i),ra(i+1.),smoothstep(0.,1.,f-i));}
void main(){float x=m.x;if(x<0.||x>1.5||max(c.r,c.g)<.002)discard;float g=ch(m.y/43.+m.z*17.3)*.6+ch(m.y/16.+m.z*5.1)*.4,I=m.z<4.5?smoothstep(0.,.03,x)*exp(-x/.17)*smoothstep(.29,.13,x)*smoothstep(.30,.64,g):smoothstep(0.,.05,x)*(exp(-x/.20)*.75+exp(-x/.7)*.25)*smoothstep(1.4,.4,x)*(.15+1.05*g);if(I<.004)discard;${KAGE}o=vec4(c*I,0.);}`;
export const HO_F=`precision highp float;precision highp sampler2D;in vec3 c;in vec3 q;out vec4 o;uniform sampler2D aF,aZ;uniform vec4 rF,rZ;uniform vec2 uHas;
void main(){if(max(c.r,c.g)<.002)discard;${KAGE}o=vec4(c,0.);}`;
/* 星：いま在る所の点と、そこまでの短い尾。a＝赤経・赤緯・等級・色、b＝幅の側・尾のどこ（0 がいま）。uHo＝恒星時・緯度・尾の長さ・明るさ */
export const HO_V=`precision highp float;in vec4 a;in vec2 b;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 uEye;uniform vec4 uHo;uniform float uDpr;uniform vec2 uGa;out vec3 c;out vec3 q;
vec3 mu(float H){float sd=sin(a.y),cd=cos(a.y),sl=sin(uHo.y),cl=cos(uHo.y),h=cos(H);return vec3(-cd*sin(H),sl*sd+cl*cd*h,sl*cd*h-cl*sd);}
void main(){float H=uHo.x-a.x-b.y*uHo.z;vec3 d=mu(H),e=mu(H-.012);float el=asin(clamp(d.y,-1.,1.))*57.29578;q=vec3(atan(d.x,-d.z)*57.29578,el,1e6);mat4 m=projectionMatrix*viewMatrix;vec4 p=m*vec4(uEye+d*400.,1.),r=m*vec4(uEye+e*400.,1.);vec2 s=(r.xy/r.w-p.xy/p.w)*uGa,n=dot(s,s)>1e-6?normalize(vec2(-s.y,s.x)):vec2(1.,0.);
 float I=clamp(pow(10.,-.15*(a.z-2.2)),.16,1.7),x=clamp((a.w+.2)/1.8,0.,1.),t=max(b.y,0.);c=mix(vec3(.74,.85,1.),vec3(1.,.77,.52),x)*I*uHo.w*exp(-.15/max(d.y,.03))*smoothstep(.3,3.,el)*(exp(-b.y*b.y/.0009)*2.6+.075*(1.-t)*(1.-t)*smoothstep(-.03,.03,b.y));gl_Position=p;gl_Position.xy+=n*b.x*(.52+.42*min(I,1.7))*(1.-.4*t)*uDpr*2./uGa*p.w;}`;
/* 船のすがた：真横から見た形（舳先が x の＋、高さ y、単位 m）。白い船体・客室の窓・船橋・煙突・マスト。a＝前後・高さ・荷役の灯・見えている側の向き */
export const SUGA_V=`precision highp float;in vec3 position;in vec4 a;uniform mat4 projectionMatrix,viewMatrix;uniform vec3 uEye;uniform vec4 uE;uniform float uEnv;out vec3 q;out vec4 b;
void main(){vec3 d=position-uEye;float D=length(d.xz);d.y-=D*D/14646000.;float az=atan(d.x,-d.z)*57.29578,el=atan(d.y,D)*57.29578;q=vec3(az,el,D);b=a;
 if(uEnv>.5){float x=(mod(az-uE.x+180.,360.)-180.)/uE.y;gl_Position=vec4(x,sqrt(max(el,0.)/78.)*2.-1.,abs(x)<1.2?0.:9.,1.);}else gl_Position=projectionMatrix*viewMatrix*vec4(uEye+normalize(d)*395.,1.);}`;
export const SUGA_F=KYO+`in vec3 q;in vec4 b;out vec4 o;uniform float uEnv;
float ha(vec2 p,vec2 a,vec2 c,vec2 w){vec2 e=smoothstep(a-w,a+w,p)*(1.-smoothstep(c-w,c+w,p));return e.x*e.y;}
void main(){vec2 p=b.xy;if(uEnv>.5)p.y=42.*(p.y/42.)*(p.y/42.);vec2 w=max(fwidth(p)*.55,vec2(.05));float D=1e6;vec2 u=vec2(mod(q.x-rF.x,360.)*rF.y,(q.y+.02-rF.z)*rF.w);if(uHas.x>0.&&u.x<1.){if(u.y>0.&&u.y<1.){vec4 g=textureLod(aF,u,0.);if(g.r>.5)D=8.*exp2(14.*g.a);}}else if(uHas.y>0.){u=vec2(q.x/360.,(q.y+.02-rZ.z)*rZ.w);if(u.y>0.&&u.y<1.){vec4 g=textureLod(aZ,u,0.);if(g.r>.5)D=8.*exp2(14.*g.a);}}if(D<q.z*.985)discard;
 float sheer=12.6+2.6*smoothstep(28.,72.,p.x),bow=71.5-.62*max(0.,sheer-p.y),hu=(1.-smoothstep(sheer-w.y,sheer+w.y,p.y))*smoothstep(-71.5-w.x,-71.5+w.x,p.x)*(1.-smoothstep(bow-w.x,bow+w.x,p.x)),ue=ha(p,vec2(-46.,11.),vec2(49.,20.6),w),kyo=ha(p,vec2(27.,19.),vec2(46.,25.6),w),en=ha(p,vec2(-41.,19.),vec2(-29.,29.6),w),ma=max(ha(p,vec2(36.1,24.),vec2(37.7,33.),w),ha(p,vec2(-31.6,28.),vec2(-30.2,37.),w)),al=max(max(hu,ue),max(max(kyo,en),ma));if(al<.01)discard;
 float sn=b.w/DG;vec3 N=normalize(vec3(sin(sn),.06,-cos(sn)));float ma_=ha(p,vec2(-43.,14.4),vec2(47.,16.3),w)+ha(p,vec2(-40.,17.5),vec2(47.,19.4),w)+ha(p,vec2(28.,22.6),vec2(45.8,24.6),w),mu=.55+.45*sin(p.x*.61)*sin(p.x*.23+1.);
 vec3 al_=vec3(.76,.77,.77);al_=mix(al_,vec3(.05,.07,.10),clamp(ma_*.50,0.,1.));al_=mix(al_,vec3(.10,.14,.22),smoothstep(1.7+w.y,1.7-w.y,p.y));vec3 L=al_*(hika(N)+uSunC*max(dot(N,uSun),0.)+vec3(1.,.93,.82)*uHi.x*(.05+b.z*(.10+.34*smoothstep(9.,20.,p.y))))+vec3(1.,.69,.36)*uHi.x*clamp(ma_,0.,1.)*mu*.62;
 vec3 T=exp(-q.z*uKasumi);o=vec4(L*T+kasu(mod(q.x,360.))*(1.-T),al);}`;
/* 床の近い所の一枚（一メートル四方・つぎ目なし）：すりへった面にのぞく石、砂、気泡の小さな穴。xy＝傾き、z＝明るさ */
export const TSUBU=`precision highp float;in vec2 v;out vec4 o;uniform int uL,uI;
vec3 h3(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float ara(vec2 p,float n){vec2 g=p*n,i=floor(g),f=fract(g);f=f*f*(3.-2.*f);return mix(mix(h3(mod(i,n)).x,h3(mod(i+vec2(1,0),n)).x,f.x),mix(h3(mod(i+vec2(0,1),n)).x,h3(mod(i+vec2(1,1),n)).x,f.x),f.y);}
float taka(vec2 p,out float b){float z=0.;b=0.;
 for(int l=0;l<uL;l++){float n=l==0?25.:l==1?58.:120.,c1=9.;vec2 g=p*n,i=floor(g);vec3 id=vec3(0);
  for(int y=-uI;y<=uI;y++)for(int x=-uI;x<=uI;x++){vec2 c=i+vec2(x,y);vec3 h=h3(mod(c,n)+float(l)*41.7);vec2 d=g-c-.15-h.xy*.7;float a=h.z*6.3;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;float e=length(d*vec2(1.,1.+.8*h.x))/(.20+.32*h.y*h.y);if(e<c1){c1=e;id=h;}}
  float on=step(fract(id.z*7.13+id.x*3.1),.04+(l==0?.42:.62)*smoothstep(.38,.72,ara(p+.13*float(l),7.))),m=on*smoothstep(1.,.70,c1);z+=m*sqrt(max(0.,1.-c1*c1*.8))*(l==0?.045:.075)/n;b+=m*(fract(id.x*5.7+id.y*9.1)-.44)*1.1-on*.35*smoothstep(1.35,1.05,c1)*smoothstep(.85,1.05,c1);}
 {float n=46.;vec2 g=p*n,i=floor(g);for(int y=-uI;y<=uI;y++)for(int x=-uI;x<=uI;x++){vec2 c=i+vec2(x,y);vec3 h=h3(mod(c,n)+191.3);if(h.z<.72)continue;float e=length(g-c-h.xy)/(.05+.13*h.x*h.x+.03);z-=.0016*smoothstep(1.,.5,e);b-=.75*smoothstep(1.1,.6,e);}}
 z+=(ara(p,512.)-.5)*.0007+(ara(p+.37,256.)-.5)*.0010;b+=(ara(p+.7,512.)-.5)*.42+(ara(p+.2,170.)-.5)*.34;return z;}
void main(){float b,q,e=1./1024.,z=taka(v,b),x=taka(v+vec2(e,0.),q),y=taka(v+vec2(0.,e),q);o=vec4(clamp(.5-(x-z)/e*.5,0.,1.),clamp(.5-(y-z)/e*.5,0.,1.),clamp(.5+b*.5,0.,1.),1.);}`;
