/* © mitsulab. 計算する脳を描く（WebGL2）。脳は丸ごと。表面はやわらかく透ける膜で、中の神経の束と神経細胞、走る信号が、外から見える。
   奥の内壁 → 中の神経 → 手前の膜、の順に重ねる。発火の模型（keisan.js の hakka）が光らせた所は、膜の内側から明るむ */
import { HZ, ROWS, MICHI } from './keisan.js?v=3';
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;
const vec3 AQUA=vec3(.16,.66,.84),ICE=vec3(.72,.95,1.),WARM=vec3(1.,.90,.74);
ivec2 at(int i){return ivec2(i&255,i>>8);}
float lum(vec3 c){return dot(c,vec3(.26,.62,.12));}
vec3 tone(vec3 c,float cw){return mix(vec3(lum(c))*vec3(.86,1.02,1.08),c,cw);}
/* 画面で見える明るさ（0〜1）で決めた色と膜のこさを、仕上げ前の値にもどす */
vec3 lin(vec3 d){vec3 y=pow(clamp(d,0.,.97),vec3(2.2)),a=2.51-2.43*y,b=.03-.59*y;return(-b+sqrt(b*b+.56*a*y))/(2.36*a);}
float film(float a){return 1.-pow(1.-a,2.2);}
vec3 fresh(vec4 b,vec4 a,float f){float x=mod(b.y,256.),y=mod(a.y,256.);return vec3(mix(fract(b.x),fract(a.x),f)*4.81-2.4,mix(exp(-x/1.6),exp(-y/1.6),f),mix(exp(-x/6.),exp(-y/6.),f));} /* 膜の値、波の先端、そのあとの短い名残（0.2 秒） */
vec3 phase(vec2 z){vec2 u=z/sqrt(dot(z,z)+1e-9);return mix(mix(vec3(.14,.70,.90),vec3(.74,.90,1.),.5+.5*u.x),vec3(1.,.82,.54),.55*smoothstep(.45,1.,u.y));} /* 位相の色：水色、淡い白、少しの金 */
uniform vec3 sun;uniform float dc,dr;
float far01(float w){return clamp((w-dc)/dr+.5,0.,1.);} /* 手前 0、奥 1 */
float openOf(vec4 a){return floor(a.x)/64.;}
`;
/* ---------- 表面：しわの起伏が光と影で読める、透ける膜。正面ほど透け、縁ほど濃い ---------- */
const VC = HEAD + `layout(location=0) in vec4 P;layout(location=1) in vec3 N;layout(location=2) in vec4 A; /* P.w：小脳のひだの座標 */
uniform mat4 M;uniform float f,back;uniform int n;uniform sampler2D S0,S1,SC;uniform usampler2D TR;uniform vec4 hi[24],rg[8];invariant gl_Position; /* hi：いま発火している神経細胞（場所と強さ） */
out vec3 p,nn;out vec2 at_;out float gw,ow,fo;out vec4 h;out vec3 am; /* rg：いま発火している領域（場所と強さ） */
void masu(int i,float e){ivec2 u=at(i);vec4 a=texelFetch(S0,u,0),b=texelFetch(S1,u,0),k=texelFetch(SC,u,0);vec3 s=fresh(a,b,f);float op=openOf(b);vec2 z=mix(a.zw,b.zw,f);h+=e*vec4(mix(pow(k.rgb,vec3(1.7)),vec3(1.),.22)*(s.y*1.5+s.z*.8)*op,k.a);am+=e*phase(z)*smoothstep(.04,1.,sqrt(min(dot(z,z)*op,1.6)));}
void main(){p=P.xyz*3.2;nn=N;at_=A.xw;fo=P.w*86.2;gw=0.;for(int i=0;i<24;i++){vec3 d=p-hi[i].xyz;float r=dot(d,d);if(hi[i].w>0.&&r<.5){float z=1.-r*2.;gw+=hi[i].w*exp(-sqrt(r)*10.5)*z*z*clamp(dot(N,d)/sqrt(r+1e-5)*1.5,0.,1.);}} /* 細胞から離れるほど静かに落ち、膜を裏から照らす分だけ明るい */ow=0.;for(int i=0;i<8;i++){vec3 d=p-rg[i].xyz;float r=1.-dot(d,d)*2.6;if(rg[i].w>0.&&r>0.)ow+=rg[i].w*r*r;} /* 領域の灯り：31 mm まで */h=vec4(0.);am=vec3(0.);if(back<.5){if(gl_VertexID<n)masu(gl_VertexID,1.);else{int j=gl_VertexID-n;uvec4 t=texelFetch(TR,ivec2(j&511,j>>9),0);masu(int(t.x),.3333);masu(int(t.y),.3333);masu(int(t.z),.3333);}} /* 角の点は、分けあう三つの升の平均 */gl_Position=M*vec4(p,1.);}`;
const FZ = HEAD + `in vec3 p;uniform vec3 E,F;layout(location=0) out vec4 o;void main(){if(dot(p-E,F)<.62)discard;o=vec4(0.);}`;
/* 膜ごしの景色：脳の中では、光がやわらかく散って見える（脳の外の景色は、そのまま） */
const FB = HEAD + `in vec3 p;uniform vec3 E,F,E2;uniform mat3 R2;uniform vec2 tn2,res;uniform float yo,show,cw,deep;uniform sampler2D BG;layout(location=0) out vec4 o;
void main(){float melt=smoothstep(.45,1.25,dot(p-E,F));vec2 q=gl_FragCoord.xy/res*2.-1.;vec3 r=normalize(R2*vec3(q.x*tn2.x,1.,q.y*tn2.y));float a=dot(r.xy,r.xy),h=dot(E2.xy,r.xy),b=(-h+sqrt(max(h*h-a*(dot(E2.xy,E2.xy)-900.),0.)))/max(a,1e-5);b=min(b,60.);if(r.z<0.)b=min(b,(-6.-E2.z)/r.z);vec3 d=normalize(E2+r*b);
 vec2 u=vec2(.5+yo+atan(d.x,d.y)/6.2831853,.5-asin(clamp(d.z,-1.,1.))/3.14159265);float w=float(textureSize(BG,0).x),l=log2(w/420.),k=.75/420.;vec3 c=textureLod(BG,u,l).rgb*.28;for(int i=0;i<6;i++){float t=float(i)*1.0472;c+=textureLod(BG,u+vec2(cos(t),2.*sin(t))*k*1.6,l).rgb*.12;}
 c=mix(c,textureLod(BG,u,log2(w/1500.)).rgb,.46);{float y=lum(c);c=mix(vec3(y),c,.86)*mix(vec3(.66,.80,.82),vec3(.80,.86,.85),smoothstep(.12,.42,y))+vec3(.041,.084,.092)*(1.-.45*smoothstep(.12,.42,y));c*=mix(vec3(1.),vec3(.38,.56,.62),deep*smoothstep(.05,.28,y));} /* 空だけが後ろにあるとき（縦の画面）は、少し深く。中の神経が見えるように */o=vec4(tone(lin(c),cw),1.)*show*melt;}`;
const FC = HEAD + `in vec3 p,nn;in vec2 at_;in float gw,ow,fo;in vec4 h;in vec3 am;layout(location=0) out vec4 o;uniform vec3 E,F,fcol;uniform float wire,cw,dp,show,lod,back,fk,wf,deep; /* fk：働きを選んだ強さ、wf：その働きが動いているか、fcol：その色 */
void main(){vec3 d=p-E;float dep=dot(d,F),melt=smoothstep(.45,1.25,dep);if(melt<.01)discard;vec3 N=normalize(nn);bool ura=back<.5&&!gl_FrontFacing;float nv=ura?.6:abs(dot(N,normalize(d))),nr=1.-.45*far01(dep),x=ura?0.:at_.x,g=min(gw,1.),fa=fwidth(fo);
 if(back>.5){float e=pow(1.-nv,2.);o=vec4(tone(vec3(.015,.038,.046)*(.22+e*.78)*(1.-.45*far01(dep))*(1.-.75*at_.y)+vec3(1.,.66,.30)*g*.10*(.3+.7*x),cw)*show*melt,0.);return;} /* 奥の内壁：とても淡く */
 float L=dot(N,sun),dif=pow(clamp(L*.60+.40,0.,1.),1.5),ao=mix(max(pow(clamp(1.28*x-.06,0.,1.),1.3),.22*deep),.55,at_.y*.7);{float cb=smoothstep(.35,.7,at_.y),y=fo*2.1+.42*sin(p.x*11.+p.y*6.)+.30*sin(p.x*27.-p.z*17.+2.)+.22*sin(p.y*41.+p.x*13.),z=y*.118+.16*sin(p.x*5.+1.),t=abs(fract(y)-.5)*2.,u=abs(fract(z)-.5)*2.,k=.55+.45*sin(p.x*17.+floor(y)*2.4+p.y*9.),fy=fa*2.1;ao*=mix(1.,mix(1.,mix(.52,1.12,smoothstep(1.02,.30-fy,t)),k*smoothstep(.62,.20,fy))*mix(.72,1.02,smoothstep(1.,.62,u)),cb);} /* 小脳のひだ：細い横の溝。一本ごとに濃さが変わり、途中で消える */
 float li=dif*ao,fr=pow(1.-nv,2.3);
 vec3 C=mix(vec3(.045,.150,.190),vec3(.62,.78,.81),li)*nr+WARM*(pow(max(L,0.),2.4)*.24*ao*nr);
 float o1=min(ow,1.),ma=h.a*fk,al=clamp(.03+.27*(1.-ao)*(.35+.65*(1.-dif))+.64*fr+.07*dif*ao,0.,.90)*(1.-.22*deep)*(1.-.72*o1*smoothstep(.02,.30,x))*(1.-.35*g*smoothstep(.02,.30,x))*(1.-.80*wire); /* 正面は薄く、縁と溝だけで形を読ませる。発火の近くは、さらに薄い */
 float A=film(al);vec3 c=lin(min(C,vec3(.94)))*A+lin(ICE*fr*.15*nr)+(h.rgb*.05+am*.055)*nr*(1.-.6*wire)+pow(fcol,vec3(2.2))*ma*wf*o1*.30*(.35+.65*nv)*nr;c=mix(c,vec3(lum(c))*vec3(.80,.90,.94)*.66,.75*ma*(1.-wf)); /* 外した働きの場所は、色と明るさを失って静まる */
 /* 内からの光：山の頂はよく通し、溝の線は暗く残る。障子の向こうの灯り */
 float q=gw*mix(.17,1.,smoothstep(.02,.88,x))*(.16+.84*nv*nv);float qk=q/(1.+.95*q)*(1.-.70*wire);c=c*(1.-.62*qk)+mix(vec3(.36,.78,.60),vec3(1.,.67,.29),smoothstep(.20,.70,qk))*qk*1.18*nr;
 c+=vec3(.62,.86,.62)*o1*mix(.45,1.,smoothstep(.02,.9,x))*(.25+.75*nv)*.125*nr*(1.-.70*wire); /* 発火した領域が、内側から大きくふわっと明るむ */
 o=vec4(max(tone(c,cw),vec3(0.)),A)*show*melt;}`;
/* ---------- 神経の束：髪の毛ほどの線。色は、のびる向き（左右＝金、前後＝青緑、上下＝淡い水色） ---------- */
const WIDE = `vec4 wide(vec4 a,vec4 b,bool e,float s,float w){vec2 d=normalize((b.xy/b.w-a.xy/a.w)*res+1e-5),n=vec2(-d.y,d.x)/res;vec4 q=e?b:a;q.xy+=n*s*w*q.w;return q;}
`;
const VT = HEAD + `layout(location=0) in vec3 P;layout(location=1) in vec4 I;layout(location=2) in vec3 Q;layout(location=3) in vec4 K; /* P→Q。I, K：進み, 種類, 乱数 */
uniform mat4 M;uniform vec2 res;uniform float dp,cw,show,mt,back,wire,fk,deep,yw,yl;uniform int fl;uniform sampler2D LF;uniform vec4 rg[8];out vec3 c;out float s; /* LF：束ごとの、光の先・残り・向き。通った道すじが、しばらく淡く残る */
${WIDE}void main(){bool e=gl_VertexID>1;s=float(gl_VertexID&1)*2.-1.;c=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);if(K.x<=I.x)return;vec4 a=M*vec4(P*3.2,1.),b=M*vec4(Q*3.2,1.);if(min(a.w,b.w)<.15)return;
 vec3 d=normalize(Q-P+1e-6);d*=d;float w=e?b.w:a.w,u=e?K.x:I.x,fr=far01(w);bool in_=(int(I.y*255.+.5)&15)==15;float pf=mix(1.,mix(.50,3.,texelFetch(LF,ivec2(gl_InstanceID/fl,1),0).r),fk);vec3 h=in_?vec3(1.,.84,.58):d.x*vec3(1.,.74,.42)+d.y*vec3(.30,.80,.76)+d.z*vec3(.70,.90,1.);
 vec4 g=texelFetch(LF,ivec2(gl_InstanceID/fl,0),0);float y=g.r*3.-(g.b>.5?1.-u:u),lt=g.g*step(0.,y)*exp(-y*g.a*5.8)*yw,op=0.;for(int i=0;i<8;i++){vec3 q=(e?Q:P)*3.2-rg[i].xyz;float r=1.-dot(q,q)*2.6;if(rg[i].w>0.&&r>0.)op+=rg[i].w*r*r;}h=mix(h,vec3(1.,.95,.84),lt*.6);if(back>.5&&!in_)return;
 c=tone(h*h*((.25+1.3*I.z*I.z)*.108*(1.+1.1*deep)*pf*(1.+2.2*min(op,1.))*yl+lt*.82)*mix(1.5,.10,fr)*smoothstep(0.,in_?.30:.05,u)*smoothstep(1.,.95,u)*mix(1.,.30,wire)*smoothstep(.15,.7,w),cw)*show*mt;gl_Position=wide(a,b,e,s,dp*max(1.05,mix(1.5,.75,fr)));}`;
const FT = `#version 300 es
precision highp float;in vec3 c;in float s;layout(location=0) out vec4 o;void main(){o=vec4(c*exp(-s*s*3.),0.);}`;
/* ---------- 動く線：走る光と、景色から入る線。形は毎こま作る ---------- */
const VS2 = HEAD + `layout(location=0) in vec3 P;layout(location=1) in vec3 Q;layout(location=2) in vec3 C;layout(location=3) in vec4 I; /* I：明るさ（はじめ, 終わり）, 太さ（はじめ, 終わり） */
uniform mat4 M;uniform vec2 res;uniform float dp,cw,show,cover,yw;out vec3 c;out float s,k;
${WIDE}void main(){bool e=gl_VertexID>1;s=float(gl_VertexID&1)*2.-1.;c=vec3(0.);k=0.;gl_Position=vec4(2.,2.,2.,1.);vec4 a=M*vec4(P,1.),b=M*vec4(Q,1.);if(min(a.w,b.w)<.15)return;float w=e?b.w:a.w,fr=far01(w);k=cover*(e?I.y:I.x)*show;
 float wd=(e?I.w:I.z)*mix(1.5,.62,fr);c=tone(C*(e?I.y:I.x)*mix(1.2,.55,fr),cw)*show*min(wd,1.)*yw;gl_Position=wide(a,b,e,s,dp*max(wd,1.));}`;
const FS2 = `#version 300 es
precision highp float;in vec3 c;in float s,k;layout(location=0) out vec4 o;void main(){float g=exp(-s*s*3.);o=vec4(c*g,k*g);}`;
/* ---------- 神経細胞：細胞体、樹状突起、軸索。発火すると、細胞体から軸索の先へ光が走る ---------- */
const VM = HEAD + `layout(location=0) in vec3 P;layout(location=1) in vec3 Q;layout(location=2) in vec4 I;layout(location=3) in vec2 D; /* I：細胞, 種類, 太さ　D：細胞体からの道のり */
uniform mat4 M;uniform vec2 res;uniform float dp,cw,show,mt,yw;uniform vec2 nv[104];out vec3 c;out float s; /* nv：電位、発火してからの秒 */
${WIDE}void main(){bool e=gl_VertexID>1;s=float(gl_VertexID&1)*2.-1.;c=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);vec4 a=M*vec4(P*3.2,1.),b=M*vec4(Q*3.2,1.);if(min(a.w,b.w)<.15)return;
 int i=int(I.x*255.+.5),k=int(I.y*255.+.5);bool H=(k&16)!=0;k&=15;float w=e?b.w:a.w,fr=far01(w),x=(e?D.y:D.x)*327.675,v=clamp(nv[i].x,0.,1.),t=nv[i].y-x/(k==0?150.:75.),pu=t<0.?0.:yw*(k==0?exp(-t*8.):exp(-t*(H?3.:5.)));
 vec3 h=k==0?vec3(.86,.72,.52):vec3(.62,.82,.86);c=tone((h*h*(k==0?.09:.15+.20*v*v)*(H?1.5:1.)+(H&&k>0?mix(vec3(1.,.86,.62),vec3(.62,.94,1.),clamp(x/24.,0.,1.))*2.:vec3(1.,.90,.72)*(k==0?1.5:2.2))*pu)*mix(1.45,.30,fr),cw)*show*mt;float wd=I.z*2.68*mix(1.7,.62,fr)*(H&&k==2?2.4:1.); /* H：表面に近い大きな細胞。細胞体から枝の先へ、光が広がる */c*=min(wd,1.);gl_Position=wide(a,b,e,s,dp*max(wd,1.));}`;
/* ---------- 線：内側へのまとめ（配線を見る） ---------- */
const PAST = `uniform sampler2D HI;uniform float tt;
vec3 past(int c,float d){float t=max(tt-d,0.);int a=int(floor(t));return mix(texelFetch(HI,ivec2(c,a&63),0).rgb,texelFetch(HI,ivec2(c,(a+1)&63),0).rgb,fract(t));}
`;
const VL = HEAD + PAST + `layout(location=0) in vec3 P;layout(location=1) in vec3 Q;layout(location=2) in vec4 I;layout(location=3) in vec4 J; /* I: 端, 進み, 送り出す結び目, 段　J: 重み, 遅れ, －, 乱数 */
uniform mat4 M;uniform vec2 res;uniform float dp,wire,cw,show;out vec3 c;out float s;
void main(){vec4 a=M*vec4(P,1.),b=M*vec4(Q,1.);vec2 d=normalize((b.xy/b.w-a.xy/a.w)*res+1e-5),n=vec2(-d.y,d.x)/res;int ty=int(I.w+.5);s=I.x;float wi=1.,fr=far01(a.w);
 if(ty<4){vec3 v=past(int(I.z+.5),I.y*J.y);float l=float(ty);v=v*v*(1.6-.4*v);vec3 g=mix(vec3(.10,.40,.56),vec3(1.,.72,.38),l/3.);c=(v*mix(vec3(1.),vec3(1.,.80,.50),l/3.)*(.45+.45*l)+g*(.10+.06*l))*pow(J.x,.55);wi=.8+.40*l;}
 else{vec3 v=past(int(I.z+.5),0.);c=(v*v*.55+vec3(.04,.14,.17)*.10)*.6;wi=.6;}
 c=tone(c*mix(2.6,.70,fr)*wire*show,cw);a.xy+=n*I.x*dp*1.25*wi*(1.9/a.w+.55)*a.w;gl_Position=a;}`;
const FL = `#version 300 es
precision highp float;in vec3 c;in float s;layout(location=0) out vec4 o;void main(){o=vec4(c*exp(-s*s*3.2),0.);}`;
const VN = HEAD + PAST + `layout(location=0) in vec4 P;uniform mat4 M;uniform float pxs,wire,cw,show;out vec3 c;
void main(){int i=gl_VertexID;float l=P.w;c=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;if(l<2.5||wire<.02)return;vec3 v=past(i,0.);gl_Position=M*vec4(P.xyz,1.);float m=max(v.r,max(v.g,v.b));
 gl_PointSize=clamp((l<3.5?3.1:4.6)*(.75+.45*m)/50.*pxs/gl_Position.w,1.5,60.);vec3 g=mix(vec3(.12,.46,.62),vec3(1.,.74,.42),l/4.);c=tone((v*v*mix(vec3(1.),vec3(1.,.84,.58),l/4.)*(.6+.3*l)+g*(.10+.09*l))*mix(1.,.45,far01(gl_Position.w))*1.5*wire*show,cw);}`;
const FN_ = `#version 300 es
precision highp float;in vec3 c;layout(location=0) out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(c*(smoothstep(1.,.30,r)*.55+smoothstep(.5,.25,r)*.75),0.);}`;
/* ---------- 決まった一つの升と、そこから一点までの道 ---------- */
const VP = HEAD + `layout(location=0) in vec3 P;layout(location=1) in vec3 Q;layout(location=2) in vec4 I;uniform mat4 M;uniform vec2 res;uniform float dp;out float s,u;void main(){vec4 a=M*vec4(P,1.),b=M*vec4(Q,1.);vec2 d=normalize((b.xy/b.w-a.xy/a.w)*res+1e-5),n=vec2(-d.y,d.x)/res;s=I.x;u=I.y;a.xy+=n*s*dp*1.1*(3.4/a.w+1.)*a.w;gl_Position=a;}`;
const FP = HEAD + `in float s,u;uniform float t,cw,show;layout(location=0) out vec4 o;void main(){float x=t/.55,h=exp(-pow((u-x)*11.,2.)),b=step(u,x)*exp(-(x-u)*.9)*exp(-max(t-.55,0.)*1.5);o=vec4(tone(vec3(1.,.90,.70)*(h*1.5+b*.5)*exp(-s*s*3.),cw)*show,0.);}`;
const VG = HEAD + `uniform vec3 pt;uniform mat4 M;uniform float pxs,cw,t,show;out vec3 c;void main(){gl_Position=M*vec4(pt,1.);gl_PointSize=clamp(3.4/50.*pxs/gl_Position.w,2.,64.);c=tone(vec3(1.,.94,.82)*smoothstep(0.,.10,t)*exp(-max(t-5.2,0.)*1.6),cw)*show;}`;

/* 裏方は、描く準備と同時に動かしはじめる（形を読む時間をかせぐ） */
let early = null; export function pre(s) { try { early = s?.w || new Worker(new URL('./ura.js?v=3', import.meta.url), { type: 'module' }); early.onerror = e => { e.preventDefault?.(); early.bad = e; }; if (s?.bad) early.bad = s.bad; } catch (e) { early = null; } }
const LIGHT = [-.52, .62, .58]; /* 日の向き（右・上・手前）。景色の光とそろえる */
/* 描く側。計算は裏（ura.js）で進み、値だけが届く */
export function nou(gl, url, FN, o) {
  const { program, base } = o, pc = program(VC, FC), pz = program(VC, FZ), pb = program(VC, FB), all = [pc, pz, pb], pf = program(VT, FT), ps = program(VS2, FS2), pm = program(VM, FT), kuwa = [pf, ps, pm]; let pl, pn, pp, pg; const ato = () => { pl ||= program(VL, FL); pn ||= program(VN, FN_); pp ||= program(VP, FP); pg ||= program(VG, FN_); }; /* 配線と、触れたときの式は、あとから */ let made = false, go_ = 0, pf0 = -2, det = null, dv = null, mt = 0, told = null;
  const pv = gl.getExtension('WEBGL_provoking_vertex'); pv?.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL);
  let W = null, n = 0, m = 0, th = 128, S0, S1, SC, HI, TR = null, cc, mask, cen, nor, cells, nIx = 0, lines = null, nodes = null, path = null, spot = null, sel0 = -1, clock = 0, acc = 0, hold = 0, f = 1, pt_ = 99, busy = false, tt = 0, back = null, seen = 0;
  const CF = [[4, gl.SHORT, true, 0], [3, gl.BYTE, true, 8], [4, gl.UNSIGNED_BYTE, true, 12]], FF = [[3, gl.SHORT, true, 0], [4, gl.UNSIGNED_BYTE, true, 6], [3, gl.SHORT, true, 12], [4, gl.UNSIGNED_BYTE, true, 18]], SF = [[3, gl.SHORT, true, 0], [3, gl.SHORT, true, 6], [4, gl.UNSIGNED_BYTE, true, 12], [2, gl.UNSIGNED_SHORT, true, 16]], GF = [[3, gl.FLOAT, false, 0], [3, gl.FLOAT, false, 12], [3, gl.FLOAT, false, 24], [4, gl.FLOAT, false, 36]], unit = { BG: 0, S0: 1, S1: 2, SC: 3, HI: 4, TR: 5, LF: 6 };
  const cueq = []; let live = [], LT = null, LF = null, no = 0, M_ = 0, past_ = null, spk = null, nv0 = null, fires = []; const NC = 104, nv = new Float32Array(NC * 2).fill(99), nq = new Float32Array(NC * 2), HI_ = new Float32Array(96), RG_ = new Float32Array(32), SEG = new Float32Array(13 * 5400); let segA = null, segB = null;
  const tex = (w, h, F) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, F, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; }, up = (t, y, w, h, ty, d) => { gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, h, gl.RGBA, ty, d); };
  const mark = s => { sel0 = s; if (!n) return; for (let i = 0; i < n; i++) cc[i * 4 + 3] = s >= 0 ? mask[i * 6 + s] : 0; up(SC, 0, 256, th, gl.UNSIGNED_BYTE, cc); };
  const buf = (t, d, u) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; }, vao = (d, st, A, div, u) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = buf(gl.ARRAY_BUFFER, d, u); A.forEach(([c, t, nz, of], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, nz, st, of); if (div) gl.vertexAttribDivisor(i, 1); }); return [a, b]; }, F4 = gl.FLOAT, U8 = gl.UNSIGNED_BYTE, I16 = gl.SHORT;
  const strip = q => { const [a, v] = vao(q.F, 56, [[3, F4, false, 0], [3, F4, false, 12], [4, F4, false, 24], [4, F4, false, 40]]); const x = buf(gl.ELEMENT_ARRAY_BUFFER, q.I); gl.bindVertexArray(null); return { a, v, x, n: q.I.byteLength / 4 }; };
  const got = {
    geo(q) {
      n = q.n; m = q.m; th = n / 256; cen = new Float32Array(q.cen); nor = new Float32Array(q.nor); mask = new Uint8Array(n * 6); cc = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { cc[i * 4] = 92; cc[i * 4 + 1] = 189; cc[i * 4 + 2] = 214; }
      cells = vao(q.B, 16, CF)[0]; buf(gl.ELEMENT_ARRAY_BUFFER, q.ix); gl.bindVertexArray(null);
      nIx = q.ix.byteLength / 4; S0 = tex(256, th, gl.RGBA32F); S1 = tex(256, th, gl.RGBA32F); SC = tex(256, th, gl.RGBA8); HI = tex(m, ROWS, gl.RGBA8); A.n = n; A.m = m; { const h = Math.ceil(q.tri.byteLength / 4096), u = new Uint16Array(2048 * h); u.set(new Uint16Array(q.tri)); TR = tex(512, h, gl.RGBA16UI); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, TR); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, h, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, u); gl.bindTexture(gl.TEXTURE_2D, null); } mark(sel0); [segA, segB] = vao(SEG, 52, GF, true, gl.DYNAMIC_DRAW); gl.bindVertexArray(null);
    },
    /* 升ごとの色と、六つの働きへの属し方（形のあとから届く） */
    iro(q) { mask = new Uint8Array(q.mask); const h = new Float32Array(q.hue); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) cc[i * 4 + k] = Math.min(255, h[i * 3 + k] * 255); mark(sel0); },
    s(q) {
      [S0, S1] = [S1, S0]; const X = new Float32Array(q.X); up(S1, 0, 256, th, gl.FLOAT, X); if (!seen++) up(S0, 0, 256, th, gl.FLOAT, X); up(HI, q.t & (ROWS - 1), m, 1, gl.UNSIGNED_BYTE, new Uint8Array(q.row)); tt = q.t; back = q.X; f = q.still ? 1 : 0; if (q.hold) hold = .16; busy = false; A.t = q.t;
      /* 発火の模型から：電位、いま出た信号、発火した細胞 */
      if (q.v && det) { M_ = q.v.length; past_ ||= new Float32Array(128 * M_); spk ||= new Float32Array(M_).fill(99); past_.set(q.v, (q.t & 127) * M_); for (const j of q.sp) { past_[(q.t & 127) * M_ + j] = 1.6; spk[j] = 0; A.heard?.(j); const c = det.H.nd[j >> 1]; if (!c[6]) fires.push({ p: [(j & 1 ? 1 : -1) * c[1] / 50, c[2] / 50, c[3] / 50], t: 0 }); } const p = q.pu; for (let i = 0; i < p.length; i += 5) { const k = p[i], r = Math.random(); for (let s = 0; s < (k < 0 ? 3 : 1); s++) live.push({ k, s, d: p[i + 1], t0: p[i + 2] + s * 2.2, T: p[i + 3], l: 11 + 7 * r, w: 1 + .5 * r }); if (k >= 0) { let j = k, d = p[i + 1]; for (let s = 0; s < (nin(k) ? 3 : 1); s++) { const x = det.nx[j]; if (x < 0) { j = -x - 1; d = -d; } else j = x; if (j === k) break; const e = Math.random(); live.push({ k: j, s: 0, d, t0: p[i + 2] + 1 + 5 * e, T: p[i + 3] * (.96 + .1 * e), l: 10 + 7 * e, w: .8 + .5 * e }); } } } /* 一つの信号を、同じ二つの場所をつなぐ、となりの束でも描く */ nv0 = q.cv; for (let i = 0; i < q.cs.length; i += 2) nv[q.cs[i] * 2 + 1] = 0; }
      ready?.(); ready = null;
    },
    lines(q) { lines = strip(q); nodes = vao(q.N, 0, [[4, F4, false, 0]])[0]; gl.bindVertexArray(null); A.lines = true; },
    path(q) { if (path) { gl.deleteVertexArray(path.a); gl.deleteBuffer(path.v); gl.deleteBuffer(path.x); } path = strip(q); pt_ = 0; A.last = q.c; spot = [0, 1, 2].map(d => cen[q.c * 3 + d] / 50 + nor[q.c * 3 + d] * .014); },
    /* 束・神経細胞・断面のもと：あとから届いて、窓がひらくように現れる */
    more(q) {
      const H = q.H, fn = H.fn * H.fl - 1; H.nc = Math.min(H.nc, H.cell.length); grow(q); det = { H, P: q.P, L: q.L, G: q.G, nx: q.nx, fn, sn: H.sn }; A.nd = H.nd; A.cell = H.cell;
      LT = new Uint8Array(H.fn * 4); LF = tex(H.fn, 2, gl.RGBA8); det.EA = q.EA; det.EB = q.EB; det.fib = vao(q.FB, 12, FF, true)[0]; det.sai = vao(q.SB, 20, SF, true)[0]; dv = vao(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 0, [[2, F4, false, 0]])[0]; gl.bindVertexArray(null);
      A.more = true; ato(); told?.();
    },
    state(q) { A.info = q; }, err(q) { console.error(q.e); fail?.(Error(q.e)); }
  };
  /* 選んだ働きの通り道にあたる束に、印をつける */
  function route(k) { pf0 = k; const n = det.H.fn, d = new Uint8Array(n * 4), S = new Set((MICHI[k] || []).flatMap(([a, b]) => [a * 64 + b, b * 64 + a])); for (let i = 0; i < n; i++) if (S.has((det.EA[i] >> 1) * 64 + (det.EB[i] >> 1)) && det.EA[i] !== 255 && det.EB[i] !== 255) d[i * 4] = 255; up(LF, 1, n, 1, gl.UNSIGNED_BYTE, d); }
  /* 表面に近い所の細胞を、左右 10 個ずつ、枝の形がわかる大きさにする（模式） */
  function grow({ H, SB }) {
    const s = new Int16Array(SB), u = new Uint8Array(SB), d = new Uint16Array(SB), k = 32767 / H.scale, big = new Set(), at = H.cell.map(c => { let b = 1e9, j = 0; H.nd.forEach((q, i) => { if (q[6]) return; const x = Math.hypot(q[1] - Math.abs(c[0]), q[2] - c[1], q[3] - c[2]); if (x < b) { b = x; j = i; } }); return H.nd[j][0]; });
    for (const n of ['一次視覚野', 'V4野', 'MT野', '紡錘状回', '頭頂間溝', '前頭眼野', '一次聴覚野', '下前頭回', '前頭前野', '一次体性感覚野']) for (const g of [-1, 1]) { let b = -1e9, j = -1; H.cell.forEach((c, i) => { const x = n === '一次視覚野' ? -c[1] : c[0] * g; if (at[i] === n && c[0] * g > 0 && x > b) { b = x; j = i; } }); if (j >= 0) big.add(j); }
    for (let i = 0; i < H.sn; i++) { const c = u[i * 20 + 12]; if (!big.has(c)) continue; const ty = u[i * 20 + 13], C = H.cell[c]; if (ty) { for (let q = 0; q < 6; q++) { const o = C[q % 3] * k; s[i * 10 + q] = Math.max(-32767, Math.min(32767, o + (s[i * 10 + q] - o) * 2)); } for (const q of [8, 9]) d[i * 10 + q] = Math.min(65535, d[i * 10 + q] * 1.6); } u[i * 20 + 14] = Math.min(255, u[i * 20 + 14] * 1.6); u[i * 20 + 13] = ty | 16; }
  }
  const nin = k => (det.G[k] & 15) === 15; /* 目と耳から入る束 */
  let ready, fail; const on = q => got[q.k]?.(q); let post = null;
  const local = async () => { const { ura } = await import('./ura.js?v=3'), g = ura(q => on(q)); post = (q) => g(q); };
  /* 走る光の形：束の上の、いまいる所から後ろへ 11〜18 mm。先は丸く、後ろへ細く淡く消える。曲がる所では、道すじに沿って曲がる */
  const NS = 12, HEAD_ = Array.from({ length: 13 }, (_, j) => { const r = j / 12, k = Math.min(1, r / .17), h = Math.sin(k * 1.5708); return [h * Math.pow(1 - r, 1.7) * 1.35, (.30 + .70 * h) * (1 - .66 * r)]; }), ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function light(o, w, soto, cap, calm) {
    const P = det.P, L = det.L, fl = det.H.fl, now = tt - 1 + f; live = live.filter(q => now < q.t0 + q.T + 34); let shown = 0; LT.fill(0);
    const put = (a, b, c, i0, i1, wd, we = wd) => { if (w + 13 > SEG.length) return; SEG[w] = a[0]; SEG[w + 1] = a[1]; SEG[w + 2] = a[2]; SEG[w + 3] = b[0]; SEG[w + 4] = b[1]; SEG[w + 5] = b[2]; SEG[w + 6] = c[0]; SEG[w + 7] = c[1]; SEG[w + 8] = c[2]; SEG[w + 9] = i0; SEG[w + 10] = i1; SEG[w + 11] = wd; SEG[w + 12] = we; w += 13; };
    if (soto) for (let k = 0; k < soto.n; k++) { const c = soto.col[k], g = soto.g[k]; for (let j = 0; j < soto.fl - 1; j++) { const v = (k * soto.fl + j) * 3, u0 = j / (soto.fl - 1), u1 = (j + 1) / (soto.fl - 1), en = u => ease(u / .16) * (.55 + .45 * u) * (1 - .35 * ease((u - .90) / .10)); put([soto.P[v], soto.P[v + 1], soto.P[v + 2]], [soto.P[v + 3], soto.P[v + 4], soto.P[v + 5]], c, g * en(u0) * soto.K[v / 3], g * en(u1) * soto.K[v / 3 + 1], .9); } }
    for (let pass = 0; pass < 2; pass++) { if (pass) no = w / 13; for (let i = live.length - 1; i >= 0; i--) { const q = live[i], out = q.k < 0; /* 新しいものから */ if (now < q.t0 || out === !!pass || (out && (!soto || q.s >= soto.st))) continue; const k = out ? (-q.k - 1) * soto.st + q.s : q.k, N = out ? soto.fl : fl, PP = out ? soto.P : P, LL = out ? soto.L : L, b = k * N, Lk = LL[b + N - 1], sc = out ? 1 : 50, s = (now - q.t0) / q.T * Lk, len = out ? Lk * .24 : q.l, c = out ? soto.lit[k] : null; let pr = null, pi = 0, pw = 0; const W0 = (out ? 2.7 : 2.4) * q.w; if (!out && !LT[k * 4 + 1]) { const v = (now - q.t0) / q.T; LT[k * 4] = Math.min(1, v / 3) * 255; LT[k * 4 + 1] = Math.min(1, v * 6) * 255; LT[k * 4 + 2] = q.d < 0 ? 255 : 0; LT[k * 4 + 3] = Math.min(1, q.T / 64) * 255; } if (s - len > Lk || (!out && ++shown > cap)) continue;
      for (let j = 0; j <= NS; j++) { const r = j / NS, x = s - len * r, y = Math.max(0, Math.min(Lk, x)), en = Lk * .03 + (out ? 0 : 1.5), i0 = HEAD_[j][0] * ease(x / en) * ease((Lk - x) / en), wd = W0 * HEAD_[j][1]; const z = q.d > 0 ? y : Lk - y; let a = 0, e = N - 1; while (e - a > 1) { const h = (a + e) >> 1; if (LL[b + h] <= z) a = h; else e = h; } const u = (z - LL[b + a]) / Math.max(1e-6, LL[b + a + 1] - LL[b + a]), v = (b + a) * 3, i1 = out ? i0 * (soto.K[b + a] * (1 - u) + soto.K[b + a + 1] * u) : i0, v0 = a ? v - 3 : v, v3 = a < N - 2 ? v + 6 : v + 3, u2 = u * u, u3 = u2 * u, w0 = (2 * u2 - u - u3) / 2, w1 = (2 - 5 * u2 + 3 * u3) / 2, w2 = (u + 4 * u2 - 3 * u3) / 2, w3 = (u3 - u2) / 2, p = [0, 1, 2].map(d => (PP[v0 + d] * w0 + PP[v + d] * w1 + PP[v + 3 + d] * w2 + PP[v3 + d] * w3) / sc); if (pr && (i1 > 0 || pi > 0)) { put(pr, p, c || [3.2 - 2.5 * r, 2.7 - 1.0 * r, 1.8 + .4 * r], pi, i1, pw, wd); } pr = p; pi = i1; pw = wd; } } }
    return w;
  }
  /* 脳が画面の上をどれだけ速く動いているか。カメラが動いているあいだは、束の細い線を淡くする（細い線が速く横切って、明滅しないように）。指で回しているときは、そのまま */
  const HK = [[.9, 0, 0], [-.9, 0, 0], [0, 1.2, 0], [0, -1.2, 0], [0, 0, .8], [0, 0, -.8]]; let hk = null, vs = 0; const yure = c => { const M = c.M, q = HK.map(p => { const w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15]; return [(M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]) / w * c.W / c.dp / 2, (M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]) / w * c.H / c.dp / 2]; }), dt = c.dt || .016; if (hk) vs += (Math.sqrt(q.reduce((s, a, i) => s + (a[0] - hk[i][0]) ** 2 + (a[1] - hk[i][1]) ** 2, 0) / 6) / dt - vs) * (1 - Math.exp(-dt * 12)); hk = q; A.vs = vs; return Math.max(.25, 1 / (1 + (vs / 8) ** 2)); };
  /* 描く式を、本番と同じ組み合わせで一度ずつ空描きしておく（はじめて脳を描くとき、画面が止まらないように）。一こまに一つ */
  let ka = null, ki = 0; function warm() {
    if (ki > 8 || !all.every(p => p.ok)) return; if (!ka) { const B = new ArrayBuffer(64), c = vao(B, 16, CF)[0]; buf(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(3)); ka = { c, a: vao(B, 12, FF, true)[0], b: vao(B, 20, SF, true)[0], s: vao(B, 52, GF, true, gl.DYNAMIC_DRAW)[0], t: tex(1, 1, gl.RGBA8), u: tex(1, 1, gl.RGBA16UI) }; gl.bindVertexArray(null); }
    const add = () => gl.blendFunc(gl.ONE, gl.ONE), over = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), z = (p, v) => { gl.useProgram(p.p); const u = p.u; for (const k in unit) if (u[k]) gl.uniform1i(u[k], unit[k]); gl.bindVertexArray(v); if (v === ka.c) gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_INT, 0); else gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); };
    const L = [[pb, () => { over(); z(pb, ka.c); }], [pc, () => { add(); z(pc, ka.c); }], [pz, () => { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.colorMask(false, false, false, false); z(pz, ka.c); gl.colorMask(true, true, true, true); }], [pc, () => { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); over(); z(pc, ka.c); }], [pf, () => { gl.blendFunc(gl.DST_ALPHA, gl.ONE); z(pf, ka.a); }], [pm, () => { gl.blendFunc(gl.DST_ALPHA, gl.ONE); z(pm, ka.b); }], [ps, () => { gl.blendFunc(gl.DST_ALPHA, gl.ONE); z(ps, ka.s); }], [pf, () => { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); add(); z(pf, ka.a); }], [ps, () => { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); over(); z(ps, ka.s); }]][ki];
    if (!L[0].ok) return; ki++; for (let i = 0; i < 7; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, i === 5 ? ka.u : ka.t); } gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); L[1](); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.bindVertexArray(null);
  }
  const A = {
    warm, n: 0, m: 0, t: 0, more: false, lines: false, last: -1, info: null, nd: null, get live() { return live.length; }, get cen() { return cen; }, get nor() { return nor; }, get fires() { return fires; }, get f() { return f; }, get on() { return seen > 0 && (made ||= all.every(p => p.ok)); }, /* 形・最初の値・描く式がそろったか */
    async load(init) { const p = new Promise((r, j) => { ready = r; fail = j; }), b = o.form ? await o.form.catch(() => null) : null, I = { k: 'init', url: new URL(url, base).href, FN, first: !!pv, ...init }; try { W = early || new Worker(new URL('./ura.js?v=3', import.meta.url), { type: 'module' }); if (W.bad) throw W.bad; W.onmessage = e => on(e.data); await new Promise((r, j) => { post = (q, t) => W.postMessage(q, t || []); W.onerror = e => { e.preventDefault?.(); j(e); }; post({ ...I, buf: b }, b ? [b] : []); p.then(r, j); }); } catch (e) { W?.terminate(); W = null; seen = 0; await local(); post(I); await p; } },
    async detail(u, cap, b) { const buf = b ? await b.catch(() => null) : null; return new Promise(r => { told = r; post({ k: 'more', url: u, buf, cap }, buf ? [buf] : []); }); },
    /* 場所ごとの電位と、直前の値（back 刻み前）、発火してからの秒 */
    hist(j, b) { if (!past_) return 0; const x = Math.max(0, tt - b), i = Math.floor(x), u = x - i; return past_[(i & 127) * M_ + j] * (1 - u) + past_[((i + 1) & 127) * M_ + j] * u; }, val(j) { return past_ ? past_[(tt & 127) * M_ + j] : 0; }, since(j) { return spk ? spk[j] : 99; },
    go() { go_ = 1; }, /* 働きを押した合図：次の一こまで、信号が走りだす */
    tick(dt, w, sel, d) { if (d.calm) dt *= .34; /* 動きを減らす設定では、すべてをゆっくり */ if (d.in) cueq.push(...d.in); const mk = d.mark ?? sel; if (mk !== sel0) mark(mk); if (det && mk !== pf0) route(mk); pt_ += dt; clock += dt; if (det) mt = Math.min(1, mt + dt * .8); if (spk) for (let i = 0; i < M_; i++) spk[i] += dt; fires = fires.filter(q => (q.t += dt) < 2); for (let i = 0; i < NC; i++) { nv[i * 2 + 1] = Math.min(99, nv[i * 2 + 1] + dt); if (nv0 && i < nv0.length) nv[i * 2] += (nv0[i] - nv[i * 2]) * Math.min(1, dt * 18); } if (hold > 0) { hold -= dt; f = Math.min(1, 1 - hold / .16); acc = 0; if (hold > 0) return; f = 1; } acc += dt; f = Math.min(1, f + dt * HZ); if (!busy && acc >= 1 / HZ) { acc = Math.min(acc - 1 / HZ, 1 / HZ); busy = true; const X = back; back = null; post({ k: 'step', w: Float32Array.from(w), t: d.t ? Float32Array.from(d.t) : null, foc: sel, go: go_, eye: d.eye, ear: d.ear, in: cueq.splice(0), b: d.b, X }, X ? [X] : []); go_ = 0; } },
    still(w, k) { if (det) mt = 1; if (busy) return; busy = true; post({ k: 'step', n: k, w: Float32Array.from(w), eye: [0, 0], ear: 0 }); }, mark,
    /* 触れると、広がっていた候補が一つに決まり、そこの領域が発火する */
    touch(p) { post?.({ k: 'touch', p }); }, skin(s) { post?.({ k: 'skin', s }); }, ask() { post?.({ k: 'state' }); },
    hit(E, r) { let b = null; for (let i = 0; i < n; i++) { const j = i * 3; if (nor[j] * r[0] + nor[j + 1] * r[1] + nor[j + 2] * r[2] > 0) continue; const a = cen[j], c = cen[j + 1], e = cen[j + 2]; const x = a / 50 - E[0], y = c / 50 - E[1], z = e / 50 - E[2], t = x * r[0] + y * r[1] + z * r[2]; if (t < 0 || b && t > b.t) continue; if (Math.hypot(x - r[0] * t, y - r[1] * t, z - r[2] * t) < .055) b = { t, i, p: [a, c, e] }; } return b; },
    draw(c) {
      if (!seen) return; const fine = !!det && mt > 0 && !c.far && kuwa.every(p => p.ok), R = c.R, li = LIGHT, dc = c.dc ?? Math.hypot(...c.E), one = { f, wire: c.wire, cw: c.cw, pxs: c.pxs, show: c.show, tt: tt - 1 + f, t: pt_, dp: c.dp, back: 0, cover: 0, fk: c.fk || 0, wf: c.wf ?? 1, yw: c.yw ?? 1, yl: yure(c), deep: c.small ? 1 : 0, yo: c.yo || 0, lod: c.lod || 0, mt: ease(mt), dc, dr: Math.max(1.5, Math.min(3.8, dc * 1.5)) }, v3 = { sun: [0, 1, 2].map(i => R[i] * li[0] + R[6 + i] * li[1] - R[3 + i] * li[2]), F: R.slice(3, 6), pt: spot, fcol: c.fcol || [.7, .95, 1] };
      /* 内からの灯り：いま発火している神経細胞。ふっと明るみ、0.4 秒ほどで静まる */
      const sl = 1, am_ = (c.calm ? .45 : 1) * (c.yw ?? 1); /* yw：続けて押したときの弱め */ for (let i = 0; i < NC; i++) { nq[i * 2] = nv[i * 2]; nq[i * 2 + 1] = nv[i * 2 + 1] * sl; } HI_.fill(0); if (fine) { const o = []; for (let i = 0; i < det.H.nc; i++) { const a = nq[i * 2 + 1]; if (a < 2) { const k = (1 - Math.exp(-a / .06)) * Math.exp(-a / .30); if (k > .01) o.push([k, i]); } } o.sort((a, b) => b[0] - a[0]).slice(0, 24).forEach(([k, i], j) => { const c = det.H.cell[i]; HI_.set([c[0] / 50, c[1] / 50, c[2] / 50, k * 8.0 * am_], j * 4); }); }
      RG_.fill(0); if (fine) fires.map(q => [(1 - Math.exp(-q.t * sl / .09)) * Math.exp(-q.t * sl / .40) * 1.7, q]).sort((a, b) => b[0] - a[0]).slice(0, 8).forEach(([k, q], j) => RG_.set([...q.p, k * am_], j * 4));
      let sg = 0; if (fine) { sg = light(c, 0, c.soto, c.small ? 60 : 240, c.calm) / 13; gl.bindBuffer(gl.ARRAY_BUFFER, segB); gl.bufferData(gl.ARRAY_BUFFER, SEG.subarray(0, Math.max(13, sg * 13)), gl.DYNAMIC_DRAW); up(LF, 0, det.H.fn, 1, gl.UNSIGNED_BYTE, LT); }
      [c.A, S0, S1, SC, HI, TR, LF].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
      const use = p => { gl.useProgram(p.p); const u = p.u; gl.uniformMatrix4fv(u.M, false, c.M); if (u.E) gl.uniform3fv(u.E, c.E); if (u.res) gl.uniform2f(u.res, c.W, c.H); if (u.R2) { gl.uniformMatrix3fv(u.R2, false, c.env.R); gl.uniform3fv(u.E2, c.env.E); gl.uniform2fv(u.tn2, c.env.tn); } if (u.nv) gl.uniform2fv(u.nv, nq); if (u.hi) gl.uniform4fv(u.hi, HI_); if (u.rg) gl.uniform4fv(u.rg, RG_); for (const k in one) if (u[k]) gl.uniform1f(u[k], one[k]); for (const k in v3) if (u[k] && v3[k]) gl.uniform3fv(u[k], v3[k]); for (const k in unit) if (u[k]) gl.uniform1i(u[k], unit[k]); if (u.n) gl.uniform1i(u.n, n); if (u.fl) gl.uniform1i(u.fl, det.H.fl); return u; };
      const over = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), add = () => gl.blendFunc(gl.ONE, gl.ONE), inst = (a, k) => { gl.bindVertexArray(a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k); }, tri = (a, k) => { gl.bindVertexArray(a); gl.drawElements(gl.TRIANGLES, k, gl.UNSIGNED_INT, 0); };
      /* 奥の内壁 */
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); if (!c.far) { gl.colorMask(false, false, false, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.colorMask(true, true, true, true); over(); use(pb); tri(cells, nIx); } add(); one.back = 1; use(pc); tri(cells, nIx); one.back = 0; gl.disable(gl.CULL_FACE);
      /* 中の神経：束、神経細胞、走る光 */
      gl.blendFunc(gl.DST_ALPHA, gl.ONE); if (fine) { use(pf); inst(det.fib, det.fn); use(pm); inst(det.sai, det.sn); if (sg > no) { use(ps); inst(segA, sg); } }
      if (!c.far && lines && c.wire > .02 && pl?.ok && pn?.ok) { use(pl); tri(lines.a, lines.n); use(pn); gl.bindVertexArray(nodes); gl.drawArrays(gl.POINTS, 0, m); }
      /* 手前の膜：いちばん手前の一枚だけ */
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gl.colorMask(false, false, false, false); use(pz); tri(cells, nIx); gl.colorMask(true, true, true, true); gl.depthMask(false); gl.enable(gl.BLEND); over(); gl.depthFunc(gl.LEQUAL); use(pc); tri(cells, nIx);
      /* 脳の外を通る線：景色から目と耳へ */
      if (fine) { add(); one.back = 1; use(pf); inst(det.fib, det.fn); one.back = 0; if (no) { one.cover = 1.7; over(); use(ps); inst(segA, no); one.cover = 0; add(); } }
      if (!c.far) { gl.disable(gl.DEPTH_TEST); if (path && pt_ < 3 && pp?.ok) { use(pp); tri(path.a, path.n); } if (spot && pt_ < 8 && pg?.ok) { gl.enable(gl.DEPTH_TEST); use(pg); gl.bindVertexArray(dv || cells); gl.drawArrays(gl.POINTS, 0, 1); } }
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); if (c.clear) gl.clear(gl.DEPTH_BUFFER_BIT);
    }
  };
  return A;
}
