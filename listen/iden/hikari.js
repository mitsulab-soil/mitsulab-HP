/* © mitsulab. 04 音楽の遺伝子解析：縁側の光。
   動かない物（床・ひも・置かれた板）は、光の線を少しずつ足して一枚に焼く。A＝空と庭の光と照り返し、S＝太陽の直の光（葉はまだ）、S の四つめ＝高さ。
   動く物（ばち・落ちてくる板・たたかれた板）は、毎コマ式だけで描いて重ねる。乱数を使わないので、粒は出ない。
   置かれた板は、その式の画を下地にして焼いた画へ移し（NOSE）、あとから光を足してなじませる。葉の影は毎コマ掛けるので、いつもなめらかに揺れる。 */
import { NM, NR } from './narabi.js';
const COM = `precision highp float;precision highp int;precision highp sampler2D;
#define PI 3.14159265
`;
export const VERT = `precision highp float;in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}`;
/* どの式も使う所：板の形と木目、まわりの光。D＝板の数字の表、Q＝列の範囲、Z＝一番高い物の高さ。F＝もう一組（gS が true のあいだ、そちらを見る） */
const KYO = (D, Q, Z, F) => `
uniform sampler2D ${D},tI,tE;uniform vec4 ${Q}[${NR}];uniform float ${Z},uLeaf;${F ? `uniform sampler2D ${F[0]};uniform vec4 ${F[1]}[${NR}];uniform float ${F[2]};bool gS=false;` : ''}uniform vec4 uEdge;uniform vec3 uC,uX,uY,uZ,uSun,uE,uAmb,uFloor;uniform vec2 uLens;   // カメラ：場所・右・上・前、レンズの半径とピントの遠さ。uEdge＝縁側の端（向き・遠さ）と床板のそろう所
const float RC=.0042,RE=.0022;
// 木の色：日なたでも木目が見える濃さ。どれも色のある木にして、変わった板の白木だけを白くする
const vec3 WOOD[6]=vec3[6](vec3(.242,.135,.083),vec3(.300,.180,.084),vec3(.352,.192,.094),vec3(.405,.215,.109),vec3(.354,.191,.081),vec3(.336,.214,.106));
vec4 B(int j,int k){return ${F ? `gS?texelFetch(${F[0]},ivec2(j,k),0):` : ''}texelFetch(${D},ivec2(j,k),0);}
// 一枚の板：平面で角の丸い箱
bool ita1(int j,vec4 a,vec3 ro,vec3 rd,float tmax,out float t,out vec3 n,out vec3 q){
  vec4 b=B(j,1);vec2 o=ro.xy-a.xy;vec3 oo=vec3(b.x*o.x+b.y*o.y,b.x*o.y-b.y*o.x,ro.z),dd=vec3(b.x*rd.x+b.y*rd.y,b.x*rd.y-b.y*rd.x,rd.z);
  vec3 iv=1./dd,t0=(vec3(-a.zw,b.z)-oo)*iv,t1=(vec3(a.zw,b.w)-oo)*iv,mn=min(t0,t1),mx=max(t0,t1);
  float tn=max(max(mn.x,mn.y),mn.z),tf=min(min(mx.x,mx.y),mx.z);if(tn>=tf||tn<=0.||tn>=tmax)return false;
  q=oo+dd*tn;n=tn==mn.z?vec3(0,0,-sign(dd.z)):tn==mn.x?vec3(-sign(dd.x),0,0):vec3(0,-sign(dd.y),0);
  vec2 k=abs(q.xy)-(a.zw-RC);
  if(k.x>0.&&k.y>0.&&dot(k,k)>RC*RC*1.0001){vec2 c=sign(q.xy)*(a.zw-RC),w=oo.xy-c;float A=dot(dd.xy,dd.xy),H=dot(w,dd.xy),D=H*H-A*(dot(w,w)-RC*RC);if(D<0.)return false;tn=(-H-sqrt(D))/A;q=oo+dd*tn;if(q.z<b.z||q.z>b.w||tn<=0.||tn>=tmax)return false;n=vec3((q.xy-c)/RC,0.);}
  t=tn;return true;
}
int trace(vec3 ro,vec3 rd,inout float tb,out vec3 n,out vec3 q,bool any){
  int id=-1;float iz=1./rd.z,a=(${F ? `(gS?${F[2]}:${Z})` : Z}-ro.z)*iz,b=-ro.z*iz,z0=max(min(a,b),0.),z1=min(max(a,b),tb);if(z0>=z1)return -1;float iy=1./rd.y;
  for(int r=0;r<${NR};r++){vec4 w=${F ? `gS?${F[1]}[r]:` : ''}${Q}[r];if(w.z<.5)continue;a=(w.x-ro.y)*iy;b=(w.y-ro.y)*iy;float s0=max(z0,min(a,b)),s1=min(z1,max(a,b));if(s0>=s1)continue;
    float xa=ro.x+rd.x*s0,xb=ro.x+rd.x*s1,lo=min(xa,xb)-.006,hi=max(xa,xb)+.006;int e=r*${NM}+int(w.z);
    for(int j=r*${NM};j<e;j++){vec4 c=B(j,0);if(c.z<=0.||c.x+c.z<lo||c.x-c.z>hi)continue;float t;vec3 m,p;if(ita1(j,c,ro,rd,tb,t,m,p)){tb=t;n=m;q=p;id=j;z1=min(z1,tb);if(any)return id;}}
  }return id;
}
bool occ(vec3 ro,vec3 rd){float t=9.;vec3 n,q;return trace(ro,rd,t,n,q,true)>=0;}
vec3 mawasu(int j,vec3 n){vec4 b=B(j,1);return vec3(b.x*n.x-b.y*n.y,b.y*n.x+b.x*n.y,n.z);}
void ita(int j,vec3 q,vec3 n0,float lod,out vec3 al,out vec3 n,out float rg){
  vec4 a=B(j,0),b=B(j,1),c=B(j,2),d=B(j,3);vec2 uv=n0.z>.5?q.xy:abs(n0.x)>.6?vec2(a.z+b.w-q.z,q.y):vec2(q.x,a.w+(b.w-q.z)*.15);int k=int(d.w);float kd=float(k);
  vec2 f=vec2(k==3?.62:1.,1.);vec3 t=textureLod(tI,vec2((kd+clamp(c.x+c.z*uv.x*f.x/.25,.012,.988))/6.,c.y+c.w*uv.y/.5),lod).rgb*2.;float l=dot(t,vec3(.3,.6,.1));
  vec2 z=abs(q.xy)-(a.zw-RC);float e=-(length(max(z,0.))+min(max(z.x,z.y),0.)-RC);vec2 g=(z.x>0.&&z.y>0.?normalize(z):z.x>z.y?vec2(1,0):vec2(0,1))*sign(q.xy);
  al=WOOD[k]*t*d.z;float fr=B(j,4).w,re=RE*(1.+.8*fr);al=mix(al,vec3(.290,.230,.150)*d.z*mix(vec3(1),t,1.5),fr*.92);   // fr＝変わった板：削りたての白木。まわりの木の一倍半ほど明るく、日なたで白く飛ばない濃さ。面取りが広い
  float wear=exp(-q.y*q.y/.0032)*exp(-q.x*q.x/.00022);rg=mix(.46,.33,clamp(l*.6,0.,1.))-.07*wear;rg=mix(rg,.62,fr);
  if(n0.z>.5){float s=smoothstep(re,0.,e);n=vec3(g*s*.95+d.xy,1.);al*=mix(1.,.86,s);al*=1.-.10*wear*(1.-fr);}
  else{float s=smoothstep(re,0.,b.w-q.z),u=smoothstep(RE*.6,0.,q.z-b.z);n=n0+vec3(0,0,s-u*.6);if(abs(n0.y)>.5){float R=length(vec2(q.x+(c.x-.5)*.05,q.z+.016+.02*c.y));al*=.63+.10*sin(R*1500.);}else al*=.86;}
  n=normalize(n);n.xy=vec2(b.x*n.x-b.y*n.y,b.y*n.x+b.x*n.y);
}
vec3 mu(vec3 d){return vec3(d.x*uEdge.y-d.y*uEdge.x,dot(d.xy,uEdge.xy),d.z);}
vec3 sora(vec3 d,float l){d=mu(d);vec3 c=textureLod(tE,vec2(atan(d.x,d.y)/(2.*PI)+.5,.5+asin(clamp(d.z,-1.,1.))/PI),l).rgb;return c*c*vec3(9.6,9.7,10.6);}
`;
/* 式だけの明るさ：空と庭の光は、向きごとの明るさをなめらかな式にしておく（焼いた空から求めた係数） */
const SHIKI = `
vec3 yukaL(){return uFloor*(uAmb*.75+uE*uSun.z*uLeaf);}
vec3 kuki(vec3 n){vec3 m=mu(n);return max(vec3(.2766,.2830,.1980)+vec3(.0802,.1268,.0508)*m.y+vec3(.2371,.2329,.1727)*m.z+vec3(-.0128,-.0033,-.0047)*m.x+vec3(-.0095,-.0023,.0015)*m.x*m.y+vec3(.0511,.0796,.0353)*m.y*m.z+vec3(-.0230,-.0286,-.0159)*(3.*m.z*m.z-1.)+vec3(-.0075,-.0011,-.0037)*m.x*m.z+vec3(.0039,-.0006,.0022)*(m.x*m.x-m.y*m.y),0.)+yukaL()*(.5-.5*n.z);}
void hada(vec3 V,vec3 al,vec3 n,float rg,out vec3 a,out vec3 s){
  float nv=dot(n,V);if(nv<.03){n=normalize(n+V*(.03-nv));nv=.03;}float nl=dot(n,uSun),q=rg*rg,a2=q*q,fr=.04+.96*pow(1.-nv,5.)*(1.-rg*.55);s=vec3(0);
  if(nl>0.){vec3 H=normalize(uSun+V);float nh=max(dot(n,H),0.),lh=max(dot(uSun,H),0.),dd=nh*nh*(a2-1.)+1.,D=a2/(PI*dd*dd),G=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)),f=.04+.96*pow(1.-lh,5.);s=min(nl*uE*(al*(1.-fr)+PI*D*G*f),vec3(24.));}
  vec3 R=reflect(-V,n);a=al*(1.-fr)*kuki(n)+fr*.9*(R.z>0.?sora(R,3.):yukaL());
}
// 箱がふさぐ空の割合（まわりの暗がり）。p＝箱のまん中から見た場所、n＝面の向き、r＝箱の半分の大きさ
float hen(vec3 n,vec3 a,vec3 b){vec3 c=cross(b,a);return dot(n,c/max(length(c),1e-7))*acos(clamp(dot(a,b),-1.,1.));}
float hako(vec3 p,vec3 n,vec3 r){
  vec3 v0=normalize(vec3(-r.x,-r.y,-r.z)-p),v1=normalize(vec3(r.x,-r.y,-r.z)-p),v2=normalize(vec3(-r.x,r.y,-r.z)-p),v3=normalize(vec3(r.x,r.y,-r.z)-p),v4=normalize(vec3(-r.x,-r.y,r.z)-p),v5=normalize(vec3(r.x,-r.y,r.z)-p),v6=normalize(vec3(-r.x,r.y,r.z)-p),v7=normalize(r-p);
  float a=hen(n,v0,v2),b=hen(n,v2,v3),c=hen(n,v3,v1),d=hen(n,v1,v0),e=hen(n,v4,v5),f=hen(n,v5,v7),g=hen(n,v7,v6),h=hen(n,v6,v4),i=hen(n,v5,v1),j=hen(n,v3,v7),k=hen(n,v0,v4),l=hen(n,v2,v6),o=0.;
  if(v0.z>0.)o+=a+b+c+d;if(v4.z<0.)o+=e+f+g+h;if(v5.x<0.)o+=i-c+j-f;if(v0.x>0.)o+=k-h+l-a;if(v6.y<0.)o+=-g-j-b-l;if(v0.y>0.)o+=-d-i-e-k;
  return clamp(o/(2.*PI),0.,1.);
}
// 板 j が、場所 p（面の向き n）の空をどれだけふさぐか。遠い所はなめらかに 0 へ
float fusagu(int j,vec3 p,vec3 n){vec4 a=B(j,0),b=B(j,1);vec2 w=p.xy-a.xy;vec3 r=vec3(a.zw,(b.w-b.z)*.5),l=vec3(b.x*w.x+b.y*w.y,b.x*w.y-b.y*w.x,p.z-(b.w+b.z)*.5);float f=max(abs(l.x)-r.x,abs(l.y)-r.y);if(f>.06)return 0.;
  return hako(l,vec3(b.x*n.x+b.y*n.y,b.x*n.y-b.y*n.x,n.z),r)*smoothstep(.06,.03,f);}
float omomi(vec3 c){return 1./(1.+1.3*dot(c,vec3(.3,.6,.1)));}
`;
export const TRACE = COM + `
layout(location=0) out vec4 oA;layout(location=1) out vec4 oS;
uniform vec2 uRes;uniform int uN0,uN;uniform uint uSeed;uniform vec4 uGar,uMado;uniform float uFuchi;uniform sampler2D tY,tN;   // uMado＝光を足す四角、uFuchi＝その縁をなじませる幅
const float RP=.0035;
` + KYO('tB', 'uR', 'uZt') + `uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(uvec3 v){return vec3(pcg(v)>>8u)/16777216.;}
vec3 hf(float a,float b){return h3(uvec3(uint(int(a)+4096),uint(int(b)+4096),7u));}
// 麻ひも：板を載せる二本。節の場所を通るなめらかな線
float himo(vec2 p,out vec2 dir,out float run){
  dir=vec2(1,0);run=p.x;for(int r=0;r<${NR};r++){vec4 w=uR[r];if(p.y<w.x-.01||p.y>w.y+.01)continue;int c=int(w.w),o=r*${NM};float best=1.;vec4 f=B(o,4),l=B(o+c-1,4);if(p.x<f.x-.09||p.x>l.x+.09)return 1.;
    int j=0;for(int i=0;i<c-1;i++){if(p.x<B(o+i+1,4).x)break;j=min(i+1,c-2);}
    vec4 a=B(o+max(j-1,0),4),b=B(o+j,4),d=B(o+j+1,4),e=B(o+min(j+2,c-1),4);float h=d.x-b.x,s=(p.x-b.x)/h;
    vec2 m0=(d.yz-a.yz)/max(d.x-a.x,1e-3)*h,m1=(e.yz-b.yz)/max(e.x-b.x,1e-3)*h,y,g;
    if(s<0.){y=b.yz+vec2(.0012,-.0009)*sin(s*h*70.);g=vec2(0);}else if(s>1.){y=d.yz+vec2(-.0010,.0013)*sin((s-1.)*h*64.);g=vec2(0);}else{float s2=s*s,s3=s2*s;y=(2.*s3-3.*s2+1.)*b.yz+(s3-2.*s2+s)*m0+(3.*s2-2.*s3)*d.yz+(s3-s2)*m1;g=((6.*s2-6.*s)*b.yz+(3.*s2-4.*s+1.)*m0+(6.*s-6.*s2)*d.yz+(3.*s2-2.*s)*m1)/h;}
    vec2 q=(vec2(p.y)-y)/sqrt(1.+g*g);float k=1.;                       // 端の結び目
    vec2 en=vec2(f.x-.052,l.x+.055);float u=min(abs(p.x-en.x),abs(p.x-en.y));if(p.x<en.x-.004||p.x>en.y+.004)return 1.;k=1.+.75*smoothstep(.007,.002,u);
    if(abs(q.x)<abs(q.y)){best=q.x/k;dir=normalize(vec2(1,g.x));}else{best=q.y/k;dir=normalize(vec2(1,g.y));}return best;}
  return 1.;
}
float bd(float j){return j*.112+(hf(j,3.).x-.5)*.013;}
// 床板の番号 j と、その板の中の場所 v（0〜1）・幅 w
void ban(vec2 p,out float j,out float v,out float w){float y=p.y-uEdge.w+.0015*sin(p.x*2.1+p.y*3.7)+.0008*sin(p.x*5.3-p.y*9.1+1.3);j=floor(y/.112);float b0=bd(j),b1=bd(j+1.);if(y<b0){j-=1.;b1=b0;b0=bd(j);}else if(y>b1){j+=1.;b0=b1;b1=bd(j+1.);}w=b1-b0;v=(y-b0)/w;}
// 奥の縁までの残り（m。正＝台の上）。tu＝その板の端・継ぎ目までの遠さ、sa＝継いだ木の番号。PC は最後の一枚の長い側で、継いだ木ごとに反りと段がある。スマホは床板の木口で、一枚ごとに長さと切り口の傾きがちがう
float tsugi(float i){return (i+(hf(i,88.).x-.5)*.5)*.92;}
float hashi(vec2 p,out float tu,out float sa){
  float e=uEdge.z-dot(p,uEdge.xy),r=.008;tu=1.;sa=0.;if(e>.13)return e;vec3 h;
  if(uEdge.y>.5){float x=p.x+.52,i=floor(x/.92),b0=tsugi(i),b1=tsugi(i+1.);if(x<b0){i-=1.;b1=b0;b0=tsugi(i);}else if(x>b1){i+=1.;b0=b1;b1=tsugi(i+1.);}float u=(x-b0)/(b1-b0);tu=min(x-b0,b1-x);sa=i;h=hf(i,90.);
    e+=(h.x-.5)*.040+(h.y-.5)*.044*(u-.5)+(h.z-.4)*.066*u*(1.-u)*2.+.0026*sin(x*6.3+h.x*6.)+.0013*sin(x*19.+h.y*9.);}
  else{float j,v,w;ban(p,j,v,w);tu=min(v,1.-v)*w;h=hf(j,73.);e+=(h.x-.5)*.021+(h.y-.5)*.016*(v-.5)+.0009*sin(v*8.+h.z*6.);r=.006+.007*h.z;}
  vec2 q=vec2(r-tu,r-e);if(q.x>0.&&q.y>0.)e=r-length(q);return e;   // 角の丸み
}
void yuka(vec3 p,float lod,bool fine,out vec3 al,out vec3 n,out float rg){
  float j,v,w;ban(p.xy,j,v,w);float e=min(v,1.-v)*w;vec3 h=hf(j,11.),g=hf(j,29.);float s=h.z>.5?1.:-1.;
  vec3 c=textureLod(tY,vec2(s*p.x/1.52+h.y,(floor(h.x*10.)+mix(.03,.97,g.x>.5?v:1.-v))/10.),lod).rgb*2.;
  float l=dot(c,vec3(.3,.6,.1));al=uFloor*c*(.80+.40*g.y)*mix(vec3(1),vec3(1.06,1.,.90),g.z);
  rg=mix(.36,.23,clamp(l*.7,0.,1.));n=vec3((h.x-.5)*.006,(h.z-.5)*.022+(v-.5)*.030,1.);
  float up=v<.5?-1.:1.;n.y+=up*.40*smoothstep(.0034,.0006,e);al*=mix(.07,1.,smoothstep(.0003,.0017,e))*mix(.72,1.,smoothstep(.0,.011,e));rg=mix(1.3,rg,smoothstep(.0008,.0036,e));
  if(fine){float f=textureLod(tY,vec2(s*(p.x+.0021)/1.52+h.y,(floor(h.x*10.)+mix(.03,.97,g.x>.5?v:1.-v))/10.),lod).g*2.;n.x+=(f-c.g)*.05;}
  n=normalize(n);
}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hf(i.x,i.y).x,hf(i.x+1.,i.y).x,f.x),mix(hf(i.x,i.y+1.).x,hf(i.x+1.,i.y+1.).x,f.x),f.y);}
vec3 sya(vec2 u){vec3 c=textureLod(tN,u,0.).rgb;return c*c*6.;}
vec2 ori(vec2 x){return 1.-abs(fract(x*.5)*2.-1.);}   // 0〜1 を行き来する
// 縁の先：45 cm 下の庭。木もれ日の落ちた土と苔、縁から uGar.w m の所に下草、その奥が木立。どれも同じ写真の、土・茂み・木立の所から取る。ピントの外なので、レンズを大きくしてぼかす
vec3 niwa(vec3 ro,vec3 rd){
  float k=uGar.x/1.5;vec3 d=mu(rd),o,pf=ro+rd*(uLens.y/dot(rd,uZ));float az=degrees(atan(d.x,d.y)),el=degrees(asin(d.z));vec3 c=sya(vec2(.5+(az*uGar.x+uGar.y)/160.,(el*uGar.x+uGar.z+20.)/35.));if(d.z>-.02)return c;
  ro=uC+(ro-uC)*4.*k;d=mu(normalize(pf-ro));o=mu(ro);
  float s=(uEdge.z+uGar.w-o.y)/d.y,x=(o.x+d.x*s)*k,h=(o.z+d.z*s+.45)*k,H=.05+.26*vn(vec2(x*1.3,3.))*vn(vec2(x*3.1,5.))+.08*vn(vec2(x*6.7,8.));
  float m=smoothstep(H+.02,H-.02,h);if(m>0.){vec3 g=sya(vec2(.56,.05)+vec2(.20,.36)*ori(vec2(x*1.1+.3,h*2.6+x*.4)))*.42;c=mix(c,g*(.45+.75*clamp(h/H,0.,1.)),m);}
  if(h<.03){vec2 q=vec2(o.x-d.x*(o.z+.45)/d.z,o.y-d.y*(o.z+.45)/d.z-uEdge.z)*k,r=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34);
    vec3 g=sya(vec2(.02,.02)+vec2(.18,.28)*ori(r*vec2(.50,.75)+vec2(.2,.55)));float a=smoothstep(.40,.70,vn(q*vec2(1.3,1.9)+7.)*.65+vn(q*vec2(3.7,4.9)+31.)*.35);
    g=mix(g,g*g*1.15,.6)*mix(vec3(.245,.255,.205),vec3(.185,.290,.125),a);g*=1.-.60*smoothstep(uGar.w*k-.45,uGar.w*k,q.y);c=mix(c,g,smoothstep(.03,-.01,h));}
  return c;
}
// 二つめに当たった所の明るさ
vec3 sora2(vec3 ro,vec3 rd,float l){
  float t=9.;vec3 n,q,al;float rg;int id=trace(ro,rd,t,n,q,false);vec3 p;
  if(id>=0){p=ro+rd*t;ita(id,q,n,4.,al,n,rg);}else{if(rd.z>=0.)return sora(rd,l);p=ro-rd*(ro.z/rd.z);if(dot(p.xy,uEdge.xy)>uEdge.z)return sora(rd,l);yuka(p,4.,false,al,n,rg);}
  float nl=dot(n,uSun);vec3 c=uAmb*.75;if(nl>0.&&!occ(p+n*2e-4,uSun))c+=uE*nl*uLeaf;return al*c;
}
// 一本の線：a＝空と庭の光（つやと、散る光の二つを毎回両方）、s＝太陽の直の光、z＝高さ
void ippon(vec3 ro,vec3 rd,vec2 r1,vec2 r2,out vec3 a,out vec3 s,out float z){
  a=vec3(0);s=vec3(0);z=0.;float t=99.,rg,F=uRes.y*.5/length(uY);vec3 n0,q,P,al,n,ng;int id=trace(ro,rd,t,n0,q,false);
  if(id>=0){P=ro+rd*t;ita(id,q,n0,max(0.,log2(t/F/.00065)),al,n,rg);ng=mawasu(id,n0);}
  else{if(rd.z>=-1e-4){a=niwa(ro,rd);return;}t=-ro.z/rd.z;P=ro+rd*t;float tu,sa,ha=hashi(P.xy,tu,sa);if(ha<0.){a=niwa(ro,rd);return;}
    yuka(P+vec3(sa*.37,0,0),max(0.,log2(t/F/.00099*1.3)),true,al,n,rg);ng=vec3(0,0,1);
    if(ha<.13){float m=smoothstep(.0085,.0005,ha),k=smoothstep(.034,0.,ha+.012*sin(dot(P.xy,uEdge.yx)*9.+sa*2.)*sin(dot(P.xy,uEdge.yx)*3.1));n=normalize(n+vec3(uEdge.xy,0)*m*.95);al*=(1.-.42*k)*mix(.10,1.,uEdge.y>.5?smoothstep(.0004,.0022,tu):1.);rg=mix(rg,.7,k);}   // 縁：角の丸みに日が当たり、その手前は雨と日に焼けて暗い
    vec2 dr;float run,h=himo(P.xy,dr,run);if(abs(h)<RP){float w=h/RP,y=sqrt(1.-w*w);vec2 pe=vec2(-dr.y,dr.x);float tw=sin((run*900.+w*1.9));n=normalize(vec3(pe*w*.95+dr*tw*.28*y,y+.12));al=vec3(.46,.34,.20)*(.78+.22*tw)*mix(.55,1.,y);rg=.8;P.z=RP*(1.+y);}
    else{float ao=smoothstep(RP,RP*2.6,abs(h));al*=mix(.45,1.,ao);}
  }
  z=P.z*32.;vec3 V=-rd;float nv=max(dot(n,V),.03);if(dot(n,V)<0.)n=normalize(n+V*(.03-dot(n,V)));
  float nl=dot(n,uSun),b=rg*rg,a2=b*b,fr=.04+.96*pow(1.-nv,5.)*(1.-rg*.55);vec3 po=P+ng*2.5e-4;
  if(nl>0.&&dot(ng,uSun)>0.){float vis=1.;if(occ(po,uSun))vis=0.;
    else if(ng.z>.9&&P.z<RP*.5){vec2 dr;float ru,h=himo(P.xy+uSun.xy/uSun.z*RP*1.1,dr,ru);vis=smoothstep(RP*.75,RP*1.15,abs(h));}
    if(vis>0.){vec3 H=normalize(uSun+V);float nh=max(dot(n,H),0.),lh=max(dot(uSun,H),0.),dd=nh*nh*(a2-1.)+1.,D=a2/(PI*dd*dd),G=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)),f=.04+.96*pow(1.-lh,5.);s=min(vis*nl*uE*(al*(1.-fr)+PI*D*G*f),vec3(24.));}}
  vec3 tx=normalize(abs(n.z)<.9?cross(n,vec3(0,0,1)):cross(n,vec3(1,0,0))),ty=cross(n,tx),L;
  float ph=2.*PI*r2.x,ct=sqrt((1.-r2.y)/(1.+(a2-1.)*r2.y)),st=sqrt(max(0.,1.-ct*ct));vec3 H=normalize(tx*cos(ph)*st+ty*sin(ph)*st+n*ct);L=reflect(-V,H);float l=dot(n,L);
  if(l>0.&&dot(L,ng)>0.){float vh=max(dot(V,H),1e-3),G=2.*nv*l/(l*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(l*l*(1.-a2)+a2));a+=min((.04+.96*pow(1.-vh,5.))*G*vh/(nv*max(ct,1e-3))*sora2(po,L,1.6),vec3(5.));}
  ph=2.*PI*r1.x;float r=sqrt(r1.y);L=normalize(tx*cos(ph)*r+ty*sin(ph)*r+n*sqrt(1.-r1.y));if(dot(L,ng)>0.)a+=al*(1.-fr)*sora2(po,L,3.);
}
void main(){
  uvec3 u=uvec3(uvec2(gl_FragCoord.xy),uSeed);vec3 h0=h3(u),h1=h3(u+uvec3(0,0,77)),h2=h3(u+uvec3(0,0,191));vec4 A=vec4(0),S=vec4(0);vec3 ux=normalize(uX),uy=normalize(uY);vec2 fc=gl_FragCoord.xy;
  float ma=1.;if(uFuchi>0.)ma=smoothstep(0.,uFuchi,min(min(fc.x-uMado.x,uMado.z-fc.x),min(fc.y-uMado.y,uMado.w-fc.y)));
  for(int k=0;k<uN;k++){float N=float(uN0+k);
    vec2 jp=fract(h0.xy+N*vec2(.7548776662,.5698402910)),jl=fract(vec2(h0.z,h1.x)+N*vec2(.4142135624,.7320508076)),js=fract(h1.yz+N*vec2(.2360679775,.6457513111)),jh=fract(h2.yz+N*vec2(.6055512755,.1231056256));
    vec2 tp=vec2(jp.x<.5?sqrt(2.*jp.x)-1.:1.-sqrt(2.-2.*jp.x),jp.y<.5?sqrt(2.*jp.y)-1.:1.-sqrt(2.-2.*jp.y))*.78,nd=(fc+tp)/uRes*2.-1.;
    vec3 d0=uZ+uX*nd.x+uY*nd.y;float an=2.*PI*jl.x,rr=sqrt(jl.y)*uLens.x;vec3 off=(ux*cos(an)+uy*sin(an))*rr,a,s;float z;ippon(uC+off,normalize(d0*uLens.y-off),js,jh,a,s,z);
    float w=ma/(1.+1.3*dot(a+s,vec3(.3,.6,.1)));A+=vec4(a,1.)*w;S+=vec4(s,z)*w;   // 明るい線だけが勝たないように軽くして足す（縁が欠けない）
  }
  oA=A;oS=S;
}`;
/* 置かれた板 uJ を、焼いた画へ移す。uMo＝0：まわりを、影と暗がりの分だけ掛けて暗くする。1：板そのものを足す */
export const NOSE = COM + `
layout(location=0) out vec4 oA;layout(location=1) out vec4 oS;
uniform vec2 uRes;uniform int uJ,uMo;uniform float uK;
` + KYO('tB', 'uR', 'uZt') + SHIKI + `
void main(){
  vec4 a0=B(uJ,0),A=vec4(0),S=vec4(0);float co=0.,vi=0.,ao=0.,ct=0.,F=uRes.y*.5/length(uY);
  for(int k=0;k<8;k++){vec2 o=vec2(float(k)+.5,fract(float(k)*.618034+.31)*8.)/8.-.5,nd=(gl_FragCoord.xy+o*1.3)/uRes*2.-1.;vec3 rd=normalize(uZ+uX*nd.x+uY*nd.y),n0,q,p,n;float t=99.;int id=trace(uC,rd,t,n0,q,false);
    if(id==uJ){p=uC+rd*t;vec3 al,a,s;float rg;ita(id,q,n0,max(0.,log2(t/F/.00065)),al,n,rg);hada(-rd,al,n,rg,a,s);if(occ(p+mawasu(id,n0)*3e-4,uSun))s=vec3(0);float w=omomi(a+s);A+=vec4(a,1.)*w;S+=vec4(s,p.z*32.)*w;co+=1.;}
    else{ct+=1.;if(id<0){p=uC-rd*(uC.z/min(rd.z,-1e-4));n=vec3(0,0,1);if(rd.z>=-1e-4||dot(p.xy,uEdge.xy)>uEdge.z){vi+=1.;ao+=1.;continue;}}else{p=uC+rd*t;n=mawasu(id,n0);}
      float t2;vec3 m,q2;vi+=ita1(uJ,a0,p+n*3e-4,uSun,9.,t2,m,q2)?0.:1.;ao+=1.-.85*fusagu(uJ,p,n);}
  }
  float c=co/8.,v=ct>0.?vi/ct:1.,u=ct>0.?ao/ct:1.,k=mix(1.,uK,clamp(max(c,max(1.-v,(1.-u)*4.)),0.,1.));
  if(uMo==0){k*=1.-c;oA=vec4(vec3(u*k),k);oS=vec4(vec3(v*k),k);}else{oA=A*uK*16.;oS=S*uK*16.;}
}`;
export const SHOW = COM + `
out vec4 o;uniform sampler2D tA,tS,tA2,tS2,tK;uniform vec4 uHi,uL1,uL2,uL3,uDr,uMr[${NR}],uVa[12],uVb[12];uniform vec2 uOut,uPx;uniform vec3 uUp,uSi,uEave;uniform float uKae,uT,uWind,uSunny,uExp,uKon,uObi,uHaba;uniform int uNv,uNd,uSub;
` + KYO('tD', 'uQ', 'uZq', ['tB', 'uR', 'uZt']) + SHIKI + `float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// 葉の影：太陽に向いた面の上で、近い枝・中ほど・遠い木を、別べつに揺らして重ねる
vec3 ha3(vec3 P){vec2 s=vec2(dot(P,uSi),dot(P,uUp));float t=uT,g=uWind;
  vec2 w1=vec2(sin(t*.83+s.y*1.7)+.45*sin(t*1.9+s.x*5.),cos(t*.61+s.x*2.1)*.6)*.013*g,w2=vec2(sin(t*.47+s.y*2.3+1.)+.4*sin(t*1.33+s.x*7.),.5*cos(t*.52+s.x*1.9))*.015*g,w3=vec2(sin(t*.31+s.x*1.1+2.),.6*sin(t*.27+s.y*1.3))*.020*g;
  vec2 f=vec2(sin(s.y*38.+t*2.3),sin(s.x*41.-t*2.7))*.0016*g;
  float a=texture(tK,(s+w1+f)*uL1.z+uL1.xy).r,b=texture(tK,(s+w2+f)*uL2.z+uL2.xy).g,c=texture(tK,(s+w3)*uL3.z+uL3.xy).b;a=mix(1.,a,uL1.w);b=mix(1.,b,uL2.w);c=mix(1.,c,uL3.w);
  float m=a*b*c,e=dot(uEave.xy,P.xy-P.z*uSun.xy/uSun.z),ho=max(uHi.y,uHi.w),hi=max(uHi.y*smoothstep(.20,.10,abs(P.y-uHi.x)/uObi),uHi.w*smoothstep(.20,.10,abs(P.y-uHi.z)/uObi));m=mix(m,max(m,.60+.40*sqrt(m)),hi)*(1.+.04*hi-.46*(ho-hi));m*=smoothstep(uEave.z-.09,uEave.z+.09,e+.03*sin(dot(P.xy,uEave.yx)*5.3+1.)+.012*sin(dot(P.xy,uEave.yx)*17.));
  return mix(vec3(.030,.042,.012)*step(-9.,m),vec3(1),m);}
// ばちが太陽をさえぎる分と、下の床に落とす暗がり
float kageB(vec3 p,vec4 m,vec4 k){
  vec3 q=p-m.xyz;float b=-dot(q,uSun),v=1.;if(b>0.){float e=.0009+.005*b;v=smoothstep(m.w-e,m.w+e,length(q+uSun*b));}
  vec3 u=k.xyz-m.xyz,w=m.xyz-p;float a=dot(u,u),c=dot(u,uSun),f=dot(u,w),g=dot(uSun,w),s=clamp((c*g-f)/(a-c*c),0.,1.),t=c*s+g;if(t>0.){float e=.0009+.005*t;v=min(v,smoothstep(.0039-e,.0039+e,length(w+u*s-uSun*t)));}return v;
}
float kuraB(vec3 p,vec4 m,vec4 k){vec3 q=m.xyz-p;float l=dot(q,q),v=1.-.85*clamp(q.z*m.w*m.w/(l*sqrt(l)),0.,1.);vec3 u=k.xyz-m.xyz,w=-q;float s=clamp(dot(w,u)/dot(u,u),0.,1.);vec3 d=q+u*s;float r=dot(d,d);return v*(1.-.8*clamp(.0039*d.z/max(r,1e-7),0.,1.));}
// ばちそのもの：玉と柄。縁は、画素とぼけの幅でなめらかに
vec4 bachi1(vec3 rd,vec4 m,vec4 k){
  vec3 q=uC-m.xyz;float b=-dot(q,rd),px=b*2.*length(uY)/uOut.y,e=.34*px+.6*uLens.x*abs(b-uLens.y)/uLens.y,cb,cs,tb=9e9,ts=9e9;vec3 cp=q+rd*b,nb=vec3(0,0,1),ns=nb;float db=length(cp);cb=1.-smoothstep(m.w-e,m.w+e,db);
  if(cb>0.){float h=sqrt(max(m.w*m.w-db*db,0.));nb=normalize(cp-rd*h);tb=b-h;}
  vec3 u=k.xyz-m.xyz;float a=dot(u,u),f=dot(u,rd),g=-dot(u,q),h=b,s=clamp((f*h-g)/(a-f*f),0.,1.),t=f*s+h;vec3 c2=q+rd*t-u*s;float ds=length(c2);cs=1.-smoothstep(.0039-e,.0039+e,ds);
  if(cs>0.){float y=sqrt(max(.0000152-ds*ds,0.));ns=normalize(c2-rd*y);ts=t-y;}
  if(cb+cs<=0.)return vec4(0);vec3 A,S,al,cc=vec3(0),sc=vec3(0);int w=int(k.w);
  if(cs>0.){float x=s*sqrt(a);al=vec3(.56,.395,.220)*(.92+.08*sin(x*260.+ns.x*5.))*mix(.72,1.,smoothstep(.004,.02,abs(x-m.w)));hada(-rd,al,ns,.42,A,S);vec3 p=m.xyz+u*s+ns*.0045;sc=A*(1.-.45*max(-ns.z,0.))+S*ha3(p)*uSunny;}
  if(cb>0.){vec3 r=nb*m.w;vec3 tx=textureLod(tI,vec2((k.w+.5+r.x*1.9+.12*r.z)/6.,.42+r.y*1.7+r.z*.8),1.).rgb*2.;al=WOOD[w]*tx;hada(-rd,al,nb,.36,A,S);vec3 p=m.xyz+nb*(m.w+.0006);cc=A*(1.-.5*max(-nb.z,0.)*smoothstep(.05,.0,m.z-m.w))+S*ha3(p)*uSunny;}
  if(ts<tb)return vec4(mix(cc*cb,sc,cs),1.-(1.-cb)*(1.-cs));return vec4(mix(sc*cs,cc,cb),1.-(1.-cb)*(1.-cs));
}
vec4 bachi(vec3 d,vec4 m,vec4 k){vec2 g=.5/uOut;vec3 x=uX*g.x,y=uY*g.y;return .25*(bachi1(normalize(d+x*.5+y*1.5),m,k)+bachi1(normalize(d+x*1.5-y*.5),m,k)+bachi1(normalize(d-x*.5-y*1.5),m,k)+bachi1(normalize(d-x*1.5+y*.5),m,k));}
float taka(vec2 u){return texture(tS,u).a/max(texture(tA,u).a,1e-3)/32.;}   // 焼いた画の高さ
void main(){
  vec2 fc=gl_FragCoord.xy,uv=fc/uOut,nd=uv*2.-1.,uw=uv;vec3 d=uZ+uX*nd.x+uY*nd.y;float kr=0.;
  // たたかれた板：焼いた画を、板が沈んで震えた分だけずらす
  if(d.z<0.)for(int i=0;i<uNv;i++){vec4 a=uVa[i],b=uVb[i];float s=(b.w-uC.z)/d.z;vec2 q=uC.xy+d.xy*s-a.xy;float e=max(abs(q.x)-a.z,abs(q.y)-a.w),m=smoothstep(uHaba,.001,e);if(m<=0.)continue;
    float h=(b.x+b.z*q.y/a.w)*m;uw-=.5*h/s*vec2(uX.z/dot(uX,uX)-nd.x*uZ.z,uY.z/dot(uY,uY)-nd.y*uZ.z);kr+=b.y*smoothstep(.001,-.001,e);}
  vec4 A=texture(tA,uw),S=texture(tS,uw);float q=max(A.a,1e-3);A/=q;S/=q;if(uKae>0.){vec4 a=texture(tA2,uw),s=texture(tS2,uw);q=max(a.a,1e-3);A=mix(A,a/q,uKae);S=mix(S,s/q,uKae);}
  float z=S.a/32.,sh=1.+kr,ao=1.;vec3 rd=normalize(d),P=uC+d*((z-uC.z)/min(d.z,-1e-3)),Dp=vec3(0),Da=vec3(0),Ds=vec3(0);float Dh=0.;bool ue=d.z<0.&&dot(P.xy,uEdge.xy)<uEdge.z+.03,ug=uNd>0&&fc.x>uDr.x&&fc.y>uDr.y&&fc.x<uDr.z&&fc.y<uDr.w,ub=ug;for(int r=0;r<${NR};r++){vec4 w=uMr[r];ub=ub||(fc.x>w.x&&fc.y>w.y&&fc.x<w.z&&fc.y<w.w);}
  // 板の縁の画素は、板の上・側面・床の高さが混ざっている。混ざった高さのままばちの影を見ると、縁だけが影に入って点線になる。
  // そこで、縁の画素だけ、置かれた板の形をもう一度たどり、焼いた画の一画素ごとに八本の線が当たった場所（Pk）と日の量（Lk）で影を見る。焼いた画を引きのばす画面（PC 二倍）では、となりあう四画素ぶんを重みどおりに
  vec3 Pk[32];float Lk[32],Wk[32];int nk=1;Pk[0]=P;Lk[0]=1.;Wk[0]=1.;   // Wk は、その場所が画素に占める割合（暗がりは、この割合で平均する）
  if(ue&&ub){float z0=z,z1=z;for(int i=0;i<4;i++){float h=taka(uw+uPx*1.5*vec2(float((i&1)*2-1),float((i&2)-1)));z0=min(z0,h);z1=max(z1,h);}
    bool so=false;if(z1-z0>.003){so=ug;for(int r=0;r<${NR}&&!so;r++){vec4 w=uMr[r];if(fc.x<w.x||fc.y<w.y||fc.x>w.z||fc.y>w.w)continue;vec4 m=B(r*2,5),k=B(r*2+1,5);for(int i=0;i<40;i++){int j=i%5;vec3 e=d;if(j>0)e+=uX*uPx.x*(float(j&1)*12.-6.)+uY*uPx.y*(float(j&2)*6.-6.);if(kageB(uC+e*((mix(z0,z1+.008,float(i/5)/7.)-uC.z)/min(e.z,-1e-3)),m,k)<.995){so=true;break;}}}}   // その画素と、まわり 3 画素の、八つの高さ（となりの画素は高さが混ざって低めに出るので、8 mm 上まで）のどこにも影が届かない所は、調べない
    if(so){gS=true;vec2 q0=uw/uPx-.5,b0=floor(q0+1e-3),f0=max(q0-b0,0.);int nc=f0.x+f0.y>.01?4:1;nk=nc*8;vec3 ux=normalize(uX),uy=normalize(uY),LW=vec3(.3,.6,.1);
      for(int m=0;m<nc;m++){vec2 cc=vec2(float(m&1),float(m>>1)),tc=(b0+cc+.5)*uPx,wc=mix(1.-f0,f0,cc);float at=max(texture(tA,tc).a,1e-3),wq=wc.x*wc.y*at;vec4 St=texture(tS,tc)/at;float T=dot(St.rgb,LW),zt=St.a/32.,W=0.,F=0.,G=0.,Wf=0.,Mz=0.;int c=0,o=m*8;float Fl=0.,F0=dot(uFloor*uE,LW)*uSun.z;z0=z1=zt;for(int i=0;i<4;i++){vec2 g=tc+uPx*vec2(float((i&1)*2-1),float((i&2)-1));vec4 s=texture(tS,g)/max(texture(tA,g).a,1e-3);float h=s.a/32.;z0=min(z0,h);z1=max(z1,h);if(h<.0012)Fl=max(Fl,dot(s.rgb,LW));}
        for(int k=0;k<8;k++){vec2 j=fract(vec2(.31,.57)+float(k)*vec2(.7548776662,.5698402910)),l=fract(vec2(.13,.42)+float(k)*vec2(.4142135624,.7320508076)),g=(tc+uPx*.78*vec2(j.x<.5?sqrt(2.*j.x)-1.:1.-sqrt(2.-2.*j.x),j.y<.5?sqrt(2.*j.y)-1.:1.-sqrt(2.-2.*j.y)))*2.-1.;
          vec3 of=(ux*cos(2.*PI*l.x)+uy*sin(2.*PI*l.x))*sqrt(l.y)*uLens.x,ro=uC+of,e=normalize((uZ+uX*g.x+uY*g.y)*uLens.y-of),n0,q3,p,n=vec3(0,0,1),al,a,s;float t=99.,rg;int id=trace(ro,e,t,n0,q3,false);
          if(id<0){p=ro-e*(ro.z/min(e.z,-1e-3));a=uFloor*uAmb*.75;s=uFloor*uE*uSun.z;}else{p=ro+e*t;ita(id,q3,n0,1.,al,n,rg);hada(-e,al,n,rg,a,s);n=mawasu(id,n0);c++;}if(occ(p+n*3e-4,uSun))s=vec3(0);float w=omomi(a+s),y=dot(s,LW)*w;W+=w;if(id<0){F+=y;Wf+=w;}else{G+=y;Mz+=w*p.z;}Pk[o+k]=p;Lk[o+k]=y;Wk[o+k]=wq;}
        // 床の木目の濃さは、となりの床の画素から取る
        bool hi=Fl>.35*F0;Fl=hi?clamp(Fl/F0,.6,1.8):1.;
        // 八本だけでは、板と床の割合が 1/8 刻みで粗い。焼いた画の高さの平均から、床の割合を細かく出す
        vec3 e0=uZ+uX*(tc.x*2.-1.)+uY*(tc.y*2.-1.);float fr=c>0?clamp(1.-zt*(W-Wf)/max(Mz,1e-6),0.,.95):0.,y0=Fl;
        if(c==8&&hi&&fr>.015){G-=Lk[o];Pk[o]=uC-e0*(uC.z/min(e0.z,-1e-3));Lk[o]=F=fr*F0*W;c=7;}else if(c>0&&F>0.)y0*=clamp(fr*W/Wf,.2,2.5);
        F*=y0;for(int k=o;k<o+8;k++)if(Pk[k].z<=1e-4)Lk[k]*=y0;
        // 板の分の明るさは、焼いた画の明るさから床の分を引いて決める（角の細い照り返しまで合う）。どの線も板に当たらない所（ひも・縁のすぐ外）は、上と床の二つの高さで
        if(c==0){if(zt>.0042&&zt<.0072)z1=min(z1,.0068);else for(int i=0;i<4;i++)z1=max(z1,taka(tc+uPx*2.2*vec2(float((i&1)*2-1),float((i&2)-1))));vec3 e=e0;float k1=clamp((zt-z0)/max(z1-z0,1e-4),0.,1.),u=max(-e.z,1e-3),y=max(T-clamp(T-(1.-k1)*F/max(W,1e-4),1e-4,k1*12.+1e-4),1e-4);for(int k=0;k<8;k++){   // 板の分は、板が占める割合（k1）の十二倍の明るさまで。床の木目の明るい所を、板と取りちがえない
          bool f=(k&2)!=0;Pk[o+k]=uC+e*((uC.z-(f?z0:z1))/u);Lk[o+k]=f?y:max(T-y,1e-4);Wk[o+k]=wq*2.*(f?1.-k1:k1);}}
        else{float y=T*W-F,g=G>0.?clamp(y/G,.4,8.):1.;y=max(y-G*g,0.);for(int k=o;k<o+8;k++)if(Pk[k].z>1e-4)Lk[k]*=g;   // 板でも床でも足りない明るさは、ひもの分。ひもの高さで見る
          if(y>.1*T*W){Pk[o]=uC+e0*((uC.z-.0063)/max(-e0.z,1e-3));Lk[o]=y;}}
        float su=0.;for(int k=o;k<o+8;k++)su+=Lk[k];su=max(T,1e-4)*wq/max(su,1e-6);for(int k=o;k<o+8;k++)Lk[k]*=su;}
      gS=false;}}
  // 落ちてくる板・持ち上がる板
  if(ug){float da=0.,wd=0.,F=uOut.y*.5/length(uY);
    for(int k=0;k<uSub;k++){vec2 g=uSub==1?vec2(0):vec2(k==0?.125:k==1?.375:k==2?-.125:-.375,k==0?.375:k==1?-.125:k==2?-.375:.125)*2.6/uOut;vec3 e=d+uX*g.x+uY*g.y,n0,q3;float l=length(e),t=99.;int id=trace(uC,e/l,t,n0,q3,false);
      if(id>=0&&(!ue||t/l<(z-uC.z)/e.z+.004)){vec3 al,n,a,s;float rg,w=1.-fract(B(id,3).w)*1.02;ita(id,q3,n0,max(0.,log2(t/F/.00065)),al,n,rg);hada(-e/l,al,n,rg,a,s);Da+=a*w;Ds+=s*w;Dp+=(uC+e*(t/l))*w;Dh+=w;}
      if(ue){vec3 p=uC+e*((z-uC.z)/min(e.z,-1e-3));float y=1.;if(nk>1){p=Pk[k*2+(nk>8?k*8:0)];y=Lk[k*2+(nk>8?k*8:0)];}wd+=y;t=9.;if(y>0.){id=trace(p+vec3(0,0,3e-4),uSun,t,n0,q3,true);if(id>=0)da+=y*(1.-fract(B(id,3).w)*1.02);}}}
    float f=1./float(uSub);sh*=1.-da/max(wd,1e-4);if(Dh>0.){Dp/=Dh;Da/=Dh;Ds/=Dh;}Dh*=f;
    if(ue&&uNd<9)for(int r=0;r<${NR};r++){int n=int(uQ[r].z);for(int j=r*${NM};j<r*${NM}+n;j++)if(B(j,0).z>0.)ao*=1.-.85*fusagu(j,P,vec3(0,0,1));}
  }
  vec4 M=vec4(0);float shD=1.;
  for(int r=0;r<${NR};r++){vec4 w=uMr[r];if(fc.x<w.x||fc.y<w.y||fc.x>w.z||fc.y>w.w)continue;vec4 m=B(r*2,5),k=B(r*2+1,5);if(ue){float g=0.,h=0.,s=0.,q=0.;for(int i=0;i<nk;i++){s+=Lk[i];q+=Wk[i];if(Lk[i]>0.)g+=Lk[i]*kageB(Pk[i],m,k);if(Wk[i]>0.)h+=Wk[i]*kuraB(Pk[i],m,k);}h=q>0.?h/q:1.;g=s>0.?g/s:1.;sh*=g;ao*=h;}if(Dh>0.)shD*=kageB(Dp,m,k);vec4 b=bachi(d,m,k);M=M*(1.-b.a)+b;}
  vec3 c=A.rgb*ao*(1.+kr*.5);if(ue)c+=S.rgb*sh*ha3(P)*uSunny;if(Dh>0.)c=mix(c,Da+Ds*shD*ha3(Dp)*uSunny,min(Dh,1.));c=c*(1.-M.a)+M.rgb;
  c*=uExp;float v=dot(nd*vec2(.62,.70),nd*vec2(.62,.70));c*=1.-.30*v*v-.10*v;
  c=1.-exp(-c*1.12);c=mix(c,c*c*(3.-2.*c),uKon);c=pow(max(c,0.),vec3(1./2.2));
  c+=(ha(fc+fract(uT*.37)*91.)-.5)*.010;o=vec4(c,1.);}`;
