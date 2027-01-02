/* © mitsulab. 冬至の氷川参道。光の計算で描いた全周の画と距離を、歩いた位置に合わせて組み直して見せる（WebGL2） */
const $ = s => document.querySelector(s), cv = $('#gl'), base = new URL('.', import.meta.url).href, Q = new URLSearchParams(location.search);
/* 町ごとに変わるもの（画・言葉・太陽・音・手ざわり）は、そのページの window.__place から受けとる。何もなければ氷川参道 */
const dbase = new URL('ph/', document.baseURI).href; let PL = window.__place || {};
/* いくつもの場所を一本の道につなぐ頁（x/74）は、window.__world に場所の表を持つ：{ ring, at: [{ k 印, n 名前, ph 画の置き場, place 言葉と音 }] }。なければ、これまでどおり一つの場所 */
const WD = window.__world || null;
if (Q.get('embed') === '1') document.documentElement.classList.add('embed');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SMALL = Math.min(innerWidth, innerHeight) < 600;
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
const S = window.__ph = { ready: false, i: 0, yaw: 0, pitch: -.06, vy: 0, vp: 0, t: 0, tr: null, hold: 0, fx: [0, 0, 0, 0], frames: 0 };
const SUN0 = [['8:00', 8, 't0'], ['11:00', 11, ''], ['14:30', 14.5, 't1'], ['15:50', 15.83, 't2']]; let SUNT = PL.sunt || SUN0; const HIRU = () => SUNT.find(t => !t[2])[1];   // HIRU＝昼の画の時刻
import { KAN, KLOOK, kasane, egaki } from './kanji_3.js?v=102b';
/* 景色にもこびっとにも同じ式をかける。こびっとの感じ方は kanji_3.js?v=102b */
const COLOR = `uniform vec2 res;uniform float xk;uniform vec4 saki;
/* 受けとり方の広がり：歩くほど、足もとから遠くへ。saki＝x いま広がっている先・y 元に戻っている先（どちらも距離の対数）・z 強さ・w 働いているか */
float sakiW(float d){if(saki.w<.5)return 1.;float l=log(clamp(d,.3,90.));return smoothstep(-.7,.7,saki.x-l)*(1.-smoothstep(-.7,.7,saki.y-l))*saki.z;}
/* 機械の目：距離の等しい所を結ぶ線。1 m ごと、遠くは 5 m・20 m ごと */
float tosen(float d){vec3 s=vec3(1.,5.,20.),q=abs(fract(d/s+.5)-.5)*s,w=vec3(.010)+vec3(.0055,.0050,.0045)*d;vec3 l=exp(-q*q/(w*w));return max(l.x*.85*(1.-smoothstep(5.,13.,d)),max(l.y*(1.-smoothstep(24.,48.,d)),l.z*.7*(1.-smoothstep(60.,130.,d))));}
vec3 kikai(vec3 c,float l,float so){float m=dot(c,vec3(.3,.59,.11));vec3 b=mix(c,vec3(m)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);return b+(vec3(1.,.93,.78)-b)*l*.85;}
/* 物の色 */
const vec3 HIC=vec3(1.05,.735,.42);   /* 炎の色：およそ 2,000 K */
${KLOOK}vec3 look(vec3 c,float dist,vec2 fc){ return kanLook(c,dist);}`;
import { make, hikari, jimen, kotoba } from './kobit_3.js?v=103c';
let AO = null, aP = null, aSp = 0, aY = 0, aW = 0;
/* ---------- 描く ---------- */
/* 二つの地点から描いた面を合わせる：近い面・近くから撮った面を優先し、穴は、もう一方で埋める */
const ZOF = `float zOf(vec4 q){return .005*exp((q.r*256.+q.g)*255./65534.*11.28978);}`;
const BOTH = `${ZOF}
/* まわり 8 点に同じ距離の面がほとんどない小さな切れはしは、もう一方の地点にゆずる */
float isle(sampler2D D,vec2 p,float z){vec2 h=5./vec2(textureSize(D,0));float n=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;n+=step(abs(log(zOf(texture(D,p+h*vec2(cos(a),sin(a))))/z)),.10);}return mix(.03,1.,smoothstep(.5,2.,n));}
float nf(float q,float g){return q>.2?mix(3.+21.*smoothstep(.30,.55,q),(q<.25?.8:8.)/(q*q*q),smoothstep(.5,1.,g)):.02;}
vec3 both(vec2 p,out float dist,out float ww){vec4 a=texture(A,p),b=texture(B,p);float da=zOf(texture(DA,p)),db=zOf(texture(DB,p)),s=smoothstep(.06,.80,k);
 float wa=a.a<.2?1e-4*(1.02-s):(1.01-s)*a.a*a.a*a.a,wb=b.a<.2?1e-4*(s+.02):(s+.01)*b.a*b.a*b.a,g=log(da/db),h=smoothstep(.10,.34,abs(g));if(g<0.)wa*=mix(1.,nf(a.a,abs(g)),h);else wb*=mix(1.,nf(b.a,abs(g)),h);float ea=1.-smoothstep(.70,1.,k),eb=smoothstep(0.,.30,k);ea=ea*ea*ea+1e-5;eb=eb*eb*eb+1e-5;
 /* 地点のすぐそば：両方に写っている所は、その地点の画だけにする（もう一方の画の欠けを混ぜない）。すき間を埋めるときも、もう一方が空なら使わない（軒の裏などに、空の色の点が出ていた） */
 if(a.a>.2&&b.a>.2){if(h>.01){wa*=isle(DA,p,da);wb*=isle(DB,p,db);}wa*=ea;wb*=eb;}else{if(a.a<=.2&&db>300.)wb*=eb;if(b.a<=.2&&da>300.)wa*=ea;}
 float fa=texture(DA,p).a,fb=texture(DB,p).a,kk=smoothstep(.36,.60,k);fa=fa>.01&&a.a>.2?1.-fa:0.;fb=fb>.01&&b.a>.2?1.-fb:0.;if(fa+fb>0.){wa*=max(0.,1.-1.03*fa*step(.5,kk));wb*=max(0.,1.-1.03*fb*step(kk,.5));}ww=smoothstep(.16,.84,wb/(wa+wb+1e-12));if(a.a>.2&&b.a>.2)ww=mix(ww,kk,max(fa,fb));dist=mix(da,db,ww);return mix(a.rgb,b.rgb,ww);}`;
/* ---------- つなぎ目（x/74 だけ） ----------
   道を横切る境目。手前は、いまの世界、奥は、次の世界。遠いうちは道の真ん中だけに狭く開き、近づくほど広がって、足もとで道いっぱいになる。
   境目の線は、石の一つ一つの大きさで、二つの世界が入りまじる。 sm＝[境目までの奥行き, 横へのすぼまり, 遠さ 0〜1, 働いているか]・sn＝境目の向き・so＝境目から見た目の位置と、向きの符号 */
const EDGE = `uniform vec4 sm,so;uniform vec2 sn;
float am(){return .42+.075*min(sm.x,34.);}
float bd(vec3 v){return v.x-sm.x-(sqrt(v.y*v.y+5.)-2.236)*sm.y;}
vec3 seat(vec3 q){return vec3(dot(q.xy,sn),q.x*sn.y-q.y*sn.x,q.z);}
uniform vec4 ob[16];uniform vec4 ow[16];float SD=0.;
float mono(vec3 v){float z=so.z+v.z,n=1e9,w=-1.;if(sm.w>1.5&&SD>.5)return w;if(z<.07)return w;for(int i=0;i<16;i++){vec4 b=ob[i];if(b.z<=0.)break;if(abs(ow[i].y-SD)>.5)continue;float d=length(v.xy-b.xy);if(d<(z>2.6?max(b.w,b.z+.5):b.z+.5)&&d-b.z<n){n=d-b.z;w=ow[i].x;}}return w;}
float gln(vec3 v){return sqrt(1.+sm.y*sm.y*v.y*v.y/(v.y*v.y+5.));}
float gwd(vec3 v){return .20+.022*min(length(v.xy),30.);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec2 o=vec2(0.,1.);return mix(mix(mix(h3(i).x,h3(i+o.yxx).x,f.x),mix(h3(i+o.xyx).x,h3(i+o.yyx).x,f.x),f.y),mix(mix(h3(i+o.xxy).x,h3(i+o.yxy).x,f.x),mix(h3(i+o.xyy).x,h3(i+o.yyy).x,f.x),f.y),f.z);}
/* 地面は石の一つ一つで、立っている物は葉むらのような細かいゆらぎで、入りまじる */
float gnd(vec3 v,vec3 Q,float m,float l){float e=bd(v)/gln(v),a=gwd(v),A=.6*m+.45;if(abs(e)>A+a)return step(0.,e);return smoothstep(-a,a,e+so.w*((vn(Q*.7)-.5)*1.2*m+(vn(Q*3.1)-.5)*.6/(1.+.12*l)+(vn(Q*15.)-.5)*.3/(1.+.3*l)));}
float own(vec3 v,float px){float ob_=mono(v);if(ob_>=0.)return ob_;float e=bd(v),m=am(),l=max(0.,length(v.xy)-3.),M=m*1.2+.4;vec3 sg=vec3(so.w,so.w,1.),Q=so.xyz+v*sg;float up=smoothstep(.16,.34,Q.z);if(up<=0.)return gnd(v,Q,m,l);
 float a=.30+.02*min(sm.x,30.),sf=e>M+.16*l?1.:e<-M-.16*l?0.:smoothstep(-a,a,e+so.w*((vn(Q*vec3(.8,.8,.55))-.5)*(1.2*m+.3*l)+((vn(Q*6.3)-.5)*.30+(vn(Q*19.)-.5)*.12)/(1.+.3*l)));return up>=1.?sf:mix(gnd(v,Q,m,l),sf,up);}`;
const IHK = +(Q.get('ih') ?? { '09': 1 }[(location.pathname.match(/\/x\/(\d+)\//) || [])[1]] ?? 0), JMK = +(Q.get('jm') ?? { '09': 1, 12: .45, 14: .3, 58: .45 }[(location.pathname.match(/\/x\/(\d+)\//) || [])[1]] ?? 0);   /* 路面の粒の強さ（町ごと） */
const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
uniform sampler2D A,B,DA,DB,X;uniform float KJ_f,KJ_d;uniform vec4 KJ_g;uniform mat3 R;uniform vec2 tn,res;uniform float yA,k,xk,time;${COLOR.replace('uniform vec2 res;uniform float xk;','')}
const float PI=3.14159265;
vec2 uvOf(vec3 d,float y){float a=atan(-d.x,d.y)-y;return vec2(fract(.5-a/(2.*PI)),.5-asin(clamp(d.z,-1.,1.))/PI);}
vec2 dOf(sampler2D D,vec2 u){ivec2 s=textureSize(D,0);ivec2 q=ivec2(fract(u.x)*float(s.x),clamp(u.y,0.,.9999)*float(s.y));vec3 c=texelFetch(D,q,0).rgb*255.;float e=(c.r*256.+c.g)/65534.;return vec2(e>1.?4000.:.005*exp(e*11.28978),floor(c.b/16.+.5));}
vec4 smp(sampler2D T,vec2 u,vec2 dx,vec2 dy){return textureGrad(T,u,dx,dy);}
uniform float walk;${ZOF}
#ifdef SEAM
${EDGE}
uniform sampler2D YA,DY,YX,DYX,DX,SK,MK;vec2 sk(vec3 r){vec2 u=uvOf(r,0.);return vec2(u.x,clamp(u.y,1./64.,.5-1./64.));}
/* c・z＝いまの世界の色と距離。T・Z＝向こうの世界。空どうしは広い角度でまぜ、消えた物のうしろの空は、いまの世界の空の色から始める */
vec3 soft(vec3 c,vec3 e[4],float a){const vec3 Y=vec3(.3,.59,.11);vec4 l=vec4(dot(e[0],Y),dot(e[1],Y),dot(e[2],Y),dot(e[3],Y));float m=dot(c,Y),lo=min(m,min(min(l.x,l.y),min(l.z,l.w))),hi=max(m,max(max(l.x,l.y),max(l.z,l.w)));return mix(c,(e[0]+e[1]+e[2]+e[3])*.25,a*smoothstep(.05,.22,hi-lo));}
float own4(sampler2D D,vec2 ua,vec3 r,float px,float fz){vec2 z=vec2(textureSize(D,0)),u=ua*z-.5,i=floor(u),f=u-i;vec4 d,g=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);for(int n=0;n<4;n++){d[n]=dOf(D,(i+vec2(float(n&1),float(n>>1))+.5)/z).x;if(d[n]>390.&&fz<390.)d[n]=fz;}
 float lo=min(min(d.x,d.y),min(d.z,d.w)),hi=max(max(d.x,d.y),max(d.z,d.w));if(hi<lo*1.25)return own(seat(r/dot(g,1./d)),px);float w=0.,a=0.;for(int n=0;n<4;n++)if(d[n]<390.){w+=g[n]*own(seat(r*d[n]),px);a+=g[n];}return smoothstep(.2,.8,w/max(a,1e-4));}
float maskOf(sampler2D Z,sampler2D D,vec3 r,vec2 fc,vec2 ua){vec4 f=texture(Z,fc);if(f.a<.5)return 0.;float fz=zOf(f),z=walk<.5?dOf(D,ua).x:zOf(texture(D,fc));if(z>390.&&fz>390.)return smoothstep(0.,1.,.5+.5*dot(r.xy,sn)-sm.z);vec3 q=r*(z>390.?fz:z);SD=z>390.?1.:0.;float px=max(.010,length(q)*tn.y/res.y*1.6);return walk<.5?own4(D,ua,r,px,fz):own(seat(q),px);}
/* 下絵の、まわり 15 点の平均で決める。地面の石は、もとの形のまま */
float calm(vec2 fc,int n){vec2 h=vec2(tn.y/tn.x,1.)*max(.0062*.5/tn.y,2./res.y);float m=texture(MK,fc)[n]*1.6,a=1.6;for(int i=0;i<14;i++){bool u=i<6;float t=float(i)*(u?1.0472:.7854)+(u?0.:.3),l=u?.75:1.7,g=u?1.:.7;m+=g*texture(MK,fc+h*l*vec2(cos(t),sin(t)))[n];a+=g;}return smoothstep(.27,.73,m/a);}
float comp(inout vec3 c,inout float z,vec3 r,sampler2D T,sampler2D Z,vec2 fc,sampler2D D,vec2 ua,int mk){vec4 f=texture(Z,fc);bool ns=z>390.;if(ns&&r.z>.05){vec2 h=vec2(0.,4.5/res.y);vec4 a=texture(Z,fc+h),b=texture(Z,fc-h);float p=zOf(a);if(a.a>.5&&b.a>.5&&p<390.&&abs(p-zOf(b))<.12*p){vec3 l=texture(T,fc).rgb-max(texture(T,fc+h).rgb,texture(T,fc-h).rgb);if(f.a<.5||zOf(f)>390.||min(l.r,min(l.g,l.b))>.12){fc+=h;f=a;}}}bool has=f.a>.5;float ky=0.,fz=has?zOf(f):0.;bool fs=has&&fz>390.;vec3 S=vec3(0.),Sn=S;float wv_=smoothstep(0.,1.,.5+.5*dot(r.xy,sn)-sm.z)*(sm.w>1.5?1.-smoothstep(.03,.17,sm.z):1.);if(r.z>0.){S=texture(SK,sk(r)+vec2(0.,.5)).rgb;Sn=texture(SK,sk(r)).rgb;if(!(ns&&fs))c+=(S-Sn)*wv_*smoothstep(0.,.03,r.z)*(1.-smoothstep(.12,.35,length(c-Sn)));}if(!has)return 0.;SD=ns?1.:0.;
 vec3 q=r*(ns?fz:z),y=texture(T,fc).rgb,e[4];for(int i=0;i<4;i++)e[i]=texture(T,fc+.8/res*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;y=soft(y,e,.8);if(ns&&!fs&&r.z>.05){float n=0.;vec2 k_=vec2(-1.);for(int i=0;i<8;i++){float a_=float(i)*.7854;vec2 h=fc+vec2(tn.y/tn.x,1.)*(.011/tn.y)*vec2(cos(a_),sin(a_));vec4 g=texture(Z,h);n+=g.a<.5||g.b>.1||zOf(g)>390.?1.:0.;if(g.a>.5&&zOf(g)>390.)k_=h;}vec3 K=c;if(k_.x>=0.){K=min(texture(T,k_).rgb,S+.03);ky=1.-smoothstep(.10,.24,length(y-K));}n=f.b>.1?smoothstep(3.,5.5,n):max(smoothstep(6.2,7.,n),smoothstep(4.5,6.5,n)*smoothstep(9.,14.,fz));if(f.b<.1&&n>0.){float m=0.;for(int i=0;i<4;i++){vec4 g=texture(Z,fc+vec2(tn.y/tn.x,1.)*(.0035/tn.y)*(i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.)));m+=g.a>.5&&zOf(g)<390.?1.:0.;}if(m>2.5)n=0.;}if(f.b>.1){vec3 l=y-c;ky=max(ky,smoothstep(-.10,-.02,min(l.r,min(l.g,l.b))));}ky=max(ky,n);y=mix(y,K,ky);}float ws=wv_,px=max(.010,length(q)*tn.y/res.y*1.6),up=smoothstep(.12,.30,so.z+q.z),wo=ns&&fs||up>=1.?0.:walk<.5&&!ns?own4(D,ua,r,px,fz):own(seat(q),px),w=ns&&fs?ws:up<=0.?wo:calm(fc,mk);if(!(ns&&fs)&&up>0.&&up<1.)w=mix(wo,w,up);
 if(!ns&&!fs&&fz<z*.97){SD=1.;float m=mono(seat(r*fz));if(m>=0.)w=max(w,m);SD=0.;}
 if(ns&&!fs&&sm.w>1.5){vec3 s=seat(q);float M=am()*1.2+.45+.16*max(0.,length(s.xy)-3.);w=smoothstep(-.9*M,.7*M,bd(s));}
 if(ns&&fs){if(r.z>.05)y=min(y,S+.03);float n=z;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);n=min(n,walk<.5?dOf(D,ua+o*vec2(1.6/2048.,1.6/1024.)).x:zOf(texture(D,fc+o*1.5/res)));}SD=0.;if(n<390.&&own(seat(r*n),.05)>.5){ns=false;w=1.;}}
 if(!(fs&&ns)&&r.z>0.&&fz>25.){float g=fs?1.:1.-smoothstep(.07,.20,length(y-S));y+=(Sn-S)*(1.-ws)*(fs?1.:1.-smoothstep(.08,.50,length(y-S)));if(ns&&!fs)w=mix(w,ws,g);}if(ns&&!fs){w=mix(w,ws,ky);if(sm.w>1.1&&sm.w<1.5){float t=mix(1.3,.17,smoothstep(.05,.55,sm.z));w*=1.-smoothstep(t,t+.13,r.z);}}c=mix(c,y,w);if(w>.5)z=fz;return w;}
#endif
/* 歩くあいだの縁を、まわり 4 点でならす */
vec3 even(vec3 c,vec3 e[4]){const vec3 Y=vec3(.3,.59,.11);vec4 l=vec4(dot(e[0],Y),dot(e[1],Y),dot(e[2],Y),dot(e[3],Y));float m=dot(c,Y),lo=min(m,min(min(l.x,l.y),min(l.z,l.w))),hi=max(m,max(max(l.x,l.y),max(l.z,l.w)));return mix(c,(e[0]+e[1]+e[2]+e[3])*.25,.85*smoothstep(.05,.22,hi-lo)*min(1.,min(k,1.-k)*12.));}
/* 空の色か（枝のすきまの空を、画素ごとに見分ける） */
float sorairo(vec3 x){return smoothstep(.42,.58,dot(x,vec3(.3,.59,.11)))*smoothstep(-.03,.03,x.b-x.r);}
/* 感じ方のための、地面の分（kanji_3.js?v=102b の式が使う） */
float kjY(vec3 r,float d){vec3 P=r*min(d,90.);return (1.-smoothstep(.05+.006*d,.14+.022*d,P.z-KJ_g.z-dot(P.xy,KJ_g.xy)))*smoothstep(.0,-.02,r.z);}
/* 足もとの路面の粒：舗装の石（約9mm）・砂・手のひらほどのむら。画素より細かくなる遠くでは消して、ちらつかせない */
uniform vec4 JM;uint jh_(ivec2 i){uvec2 q=uvec2(i)*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;return n*2246822519u;}
float jn_(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);ivec2 q=ivec2(i);vec4 h=vec4(float(jh_(q)>>8),float(jh_(q+ivec2(1,0))>>8),float(jh_(q+ivec2(0,1))>>8),float(jh_(q+ivec2(1,1))>>8))/16777216.;return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;}
float js_(vec2 p){vec2 i=floor(p),f=p-i;float d=9.,e=9.,t=0.;for(int n=0;n<9;n++){ivec2 o=ivec2(n%3-1,n/3-1);uint h=jh_(ivec2(i)+o);vec2 q=vec2(o)+.15+.7*vec2(float(h&1023u),float(h>>10&1023u))/1023.-f;float l=dot(q,q);if(l<d){e=d;d=l;t=float(h>>20)/4095.;}else e=min(e,l);}
 float m=smoothstep(.0,.34,sqrt(e)-sqrt(d)),k=smoothstep(.50,.62,t);return k*mix(-.34,(fract(t*37.)-.42)*1.25,m);}   /* 石は、ところどころに。あいだは砂 */
vec3 jimen_(vec3 c,vec3 r,float d,float g){float f=d*tn.y/res.y*2.,z=f/clamp(-r.z,.1,1.);vec2 p=JM.xy+r.xy*d;float a=sqrt(f*z),w1=1.-smoothstep(.0035,.0085,a),w2=1.-smoothstep(.010,.024,a),w3=1.-smoothstep(.03,.12,z),q=0.;
 if(w1>0.)q+=w1*(.30*js_(p/.0105)+.20*jn_(p/.0052)+.14*jn_(p/.0029+3.));if(w2>0.)q+=w2*(.20*jn_(p/.017)+.16*jn_(p/.041));if(w3>0.)q+=w3*(.16*jn_(p/.13)+.12*jn_(p/.47+7.));
 return max(c*(1.+q*g*JM.w),0.);}
/* 近くの縁石・幹・壁の肌：立体のまだら（4.5cm・1.6cm・6mm）。葉や朱のように色の濃い所と、約12mより先には付けない */
uniform float IH;float jt_(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);ivec3 q=ivec3(i);ivec2 a=q.xy+q.z*ivec2(57,113),b=a+ivec2(57,113);vec4 h=vec4(float(jh_(a)>>8),float(jh_(a+ivec2(1,0))>>8),float(jh_(a+ivec2(0,1))>>8),float(jh_(a+ivec2(1,1))>>8)),k=vec4(float(jh_(b)>>8),float(jh_(b+ivec2(1,0))>>8),float(jh_(b+ivec2(0,1))>>8),float(jh_(b+ivec2(1,1))>>8));h=mix(h,k,f.z)/16777216.;return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;}
vec3 hada_(vec3 c,vec3 r,float d,float g){float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),t=(m-n)/max(m,.02);g*=(1.-smoothstep(.34,.52,t))*(1.-smoothstep(-.01,.03,c.g-max(c.r,c.b)))*(1.-smoothstep(8.,13.,d));if(g<.01)return c;
 float f=d*tn.y/res.y*2.,w1=1.-smoothstep(.0025,.006,f),w2=1.-smoothstep(.006,.015,f),w3=1.-smoothstep(.018,.045,f),q=0.;vec3 p=JM.xyz+r*d;
 if(w3>0.)q+=w3*(.24*jt_(p/.045)+.16*jt_(p/.11+5.));if(w2>0.)q+=w2*.30*jt_(p/.016+2.);if(w1>0.)q+=w1*.30*jt_(p/.006);
 return max(c*(1.+q*g*IH),0.);}
void main(){float kjy_=0.;vec3 r=normalize(R*vec3(v.x*tn.x,1.,v.y*tn.y));
 vec2 dq=vec2(tn.x/res.x*2.,tn.y/res.y*2.)*.5/PI;vec2 gx=vec2(dq.x,0.),gy=vec2(0.,dq.y*2.);
 float dog=1.+2.4*KJ_d;gx*=dog;gy*=dog;vec2 ua=uvOf(r,yA),fc=v*.5+.5;vec3 c;float dist;
#ifdef MASK
 o=vec4(maskOf(DY,DA,r,fc,ua),0.,0.,1.);return;
#endif
 if(walk<.5){c=smp(A,ua,gx,gy).rgb;dist=dOf(DA,ua).x;}
 else{c=texture(A,fc).rgb;dist=zOf(texture(DA,fc));vec2 h=.75/res;vec3 e[4];for(int i=0;i<4;i++)e[i]=texture(A,fc+h*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;
  c=even(c,e);}
#ifdef SEAM
 float fw=0.;if(sm.w>0.)fw=comp(c,dist,r,YA,DY,fc,DA,ua,0);
#endif
 /* 立ち止まっているあいだは、まわり 4 点の距離から、広がりの重みと、続いた面の距離をなめらかに出す */
 float sw_=1.,dc_=dist,so_=step(390.,dist),ho_=1.;if(saki.w>.5||KJ_f>.5||JM.w>0.){sw_=sakiW(dist);if(walk<.5){vec2 z=vec2(textureSize(DA,0)),u=ua*z-.5,i=floor(u),f=u-i;vec4 d,g=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);sw_=so_=0.;for(int n=0;n<4;n++){d[n]=dOf(DA,(i+vec2(float(n&1),float(n>>1))+.5)/z).x;sw_+=g[n]*sakiW(d[n]);so_+=g[n]*step(390.,d[n]);if(KJ_f>.5||JM.w>0.)kjy_+=g[n]*kjY(r,d[n]);}float lo=min(min(d.x,d.y),min(d.z,d.w)),hi_=max(max(d.x,d.y),max(d.z,d.w));if(hi_<lo*1.2)dc_=1./dot(g,1./d);ho_=1.-smoothstep(1.12,1.3,hi_/lo);}else{ho_=1.-smoothstep(.03,.10,fwidth(log(dist)));if(KJ_f>.5||JM.w>0.)kjy_=kjY(r,dist);}float sr=sorairo(c)*smoothstep(-.02,.05,r.z);so_=max(so_,sr);sw_=mix(sw_,sakiW(90.),sr);}
 if(xk>0.){vec3 x=walk<.5?smp(X,uvOf(r,yA),gx,gy).rgb:texture(X,fc).rgb;if(walk>.5){vec2 h=.9/res;vec3 e[4];for(int i=0;i<4;i++)e[i]=texture(X,fc+h*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;x=even(x,e);}
  c=mix(c,x,xk*sw_);}
 if(JM.w>0.&&kjy_>.01&&dist<60.)c=jimen_(c,r,dc_,kjy_);
 vec3 pd_=r*min(dc_,40.),nd_=cross(dFdx(pd_),dFdy(pd_));if(IH>0.&&dist<13.)c=hada_(c,r,dc_,max(1.-kjy_,1.-smoothstep(.45,.75,abs(nd_.z)/max(length(nd_),1e-9)))*ho_);
 if(KJ_f>.5){float e=floor(clamp(log(max(dc_,.005)/.005)/11.28978,0.,1.)*65534.+.5),q=floor(e/256.);o=vec4(c,kjy_);o1=vec4(q/255.,(e-q*256.)/255.,so_,ho_);return;}
 float vg=1.-.13*dot(v,v)*.5;o=vec4(c*vg,1.);}`;
/* ---------- 歩くあいだ：距離から起こした面を、いまの目の位置から描く ----------
   K＝格子の頂点ごとの「手前」と「奥」の距離と、画素ごとの手前・奥の印（_dev/ugoki.py が作る）。F＝物を取りのぞいた景色の色。
   面は 3 枚：手前・奥（印で 1 画素ずつ分ける）・物の裏（F の色で、うすい重み。もう一方の地点から見えていれば、そちらを使う） */
const WV = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D K;uniform vec3 P,E;uniform mat3 R;uniform vec2 tn,nf;uniform float y;uniform ivec4 g;uniform int ly;uniform float ed;out vec3 q;out float cf,gs;flat out vec2 z;
const float PI=3.14159265,C=11.28978/65534.;
vec2 at(ivec2 p){ivec2 i=ivec2((p.x+2048)%512,clamp(p.y,0,255));vec2 a=texelFetch(K,i,0).rg*255.,b=texelFetch(K,i+ivec2(0,256),0).rg*255.;return vec2(a.r*256.+a.g,b.r*256.+b.g);}
void main(){int v=gl_VertexID%6,i=gl_VertexID/6;ivec2 p=g.xy+ivec2(i%g.z,i/g.z)*g.w,o=v==0?ivec2(0):v==1||v==3?ivec2(1,0):v==2||v==5?ivec2(0,1):ivec2(1);z=at(p);
 if(ly==1&&z.y-z.x<60.){gl_Position=vec4(3.,3.,3.,1.);q=vec3(0.);cf=0.;gs=1.;return;}
 /* 角の距離：続いている面のとなりとは平均してつなぎ、離れた面とはつながない（膜だけは全部つなぐ） */
 float sl=0.;float e=ly==0?z.x:z.y,w0=e>65000.?1.25e-6:exp(-e*C),s=w0,n=1.;for(int k=0;k<4;k++){ivec2 d=ivec2(k&1,k>>1)*(o*2-1);if(d==ivec2(0))continue;vec2 h=at(p+d*g.w),u=vec2(h.x>65000.?1.25e-6:exp(-h.x*C),h.y>65000.?1.25e-6:exp(-h.y*C));
  if(ly==2){s+=u.y;n+=1.;}else{float a=abs(u.x-w0),b=abs(u.y-w0),c=a<b?u.x:u.y;if(min(a,b)<max(min(.26*max(c,w0),7.5e-6/nf.x),2e-6)){s+=c;n+=1.;if(k==1)sl=abs(log(c/w0))/(.01227*float(g.w)*2.);}}}
 cf=(n-1.)/3.;gs=.3+.7/(1.+sl*sl);float d=.005*n/s,x=float(p.x+o.x*g.w)/512.,a=(.5-x)*2.*PI+y,f=(.5-clamp(float(p.y+o.y*g.w)/256.,0.,1.))*PI;
 q=vec3(-sin(a)*cos(f),cos(a)*cos(f),sin(f))*d;vec3 w=(q+(P-E)*(ed>0.?1.-.7*ed*mix(smoothstep(-.9,.9,q.z),smoothstep(-1.5,-1.3,q.z),(1.-smoothstep(3.,4.5,d))*step(q.x*cos(y)+q.y*sin(y),0.))*(1.-smoothstep(7.,11.,d)):1.))*R; /* 近い幹と枝は、上ほど動かす量を弱める（大きくずらすと、細い枝が切れる） */gl_Position=vec4(w.x/tn.x,w.z/tn.y,(nf.y+nf.x)/(nf.y-nf.x)*w.y-2.*nf.x*nf.y/(nf.y-nf.x),w.y);}`;
const WF = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D T,X,K,F;uniform vec3 P,E;uniform float y,xx,dog,px;uniform int ly;uniform float ed;in vec3 q;in float cf,gs;flat in vec2 z;layout(location=0)out vec4 o;layout(location=1)out vec4 t;
const float PI=3.14159265;
#ifdef SEAM
${EDGE}
#endif
uniform sampler2D D;uniform vec4 kb,kc;uniform vec3 kp;
/* 形で描く物の中か（kp＝物の場所・kb＝横と奥の半分・高さ・働いているか・kc＝向き） */
bool inb(vec3 v){v-=kp;vec2 g=vec2(kc.x*v.x+kc.y*v.y,-kc.y*v.x+kc.x*v.y);return abs(g.x)<kb.x&&abs(g.y)<kb.y&&v.z<kb.z;}
bool kat(vec2 u,vec3 q){vec3 v=q+P;if(v.z>kp.z+.16&&inb(v))return true;for(int i=0;i<5;i++){vec2 g=u+(i==0?vec2(0.):i==1?vec2(.0013,0.):i==2?vec2(-.0013,0.):i==3?vec2(0.,.0026):vec2(0.,-.0026));vec3 e=texture(D,g).rgb;float k=floor(e.b*15.9375+.5);if(k!=9.&&k!=11.)continue;float a=(.5-g.x)*2.*PI+y,f=(.5-g.y)*PI,r=.005*exp((floor(e.r*255.+.5)*256.+floor(e.g*255.+.5))/65534.*11.28978);vec3 w=P+vec3(-sin(a)*cos(f),cos(a)*cos(f),sin(f))*r;if(w.z>kp.z+.09&&inb(w))return true;}return false;}
float bk(ivec2 p){p=ivec2((p.x+2048)%2048,clamp(p.y,0,1023));ivec2 c=p>>2,c2=c+ivec2(0,256);int i=(p.y&3)*4+(p.x&3);vec3 a=texelFetch(K,c,0).rgb*255.,b=texelFetch(K,c2,0).rgb*255.;float e=((int((i<8?a.b:b.b)+.5)>>(i&7))&1)==1?b.r*256.+b.g:a.r*256.+a.g;return abs(e-z.x)<=abs(e-z.y)?0.:1.;}
void main(){
#ifdef SEAM
 if(sm.w>0.){SD=1.;vec3 s=seat(q+P-E);float m=mono(s);if(m>=0.?m<.02:bd(s)<-max(am()*1.2+.45+.16*max(0.,length(s.xy)-3.),gln(s)*(.6*am()+.5+gwd(s))))discard;}
#endif
 vec3 d=normalize(q);float a=atan(-d.x,d.y)-y;vec2 u=vec2(fract(.5-a/(2.*PI)),.5-asin(clamp(d.z,-1.,1.))/PI);
 if(ly<2&&kb.w>0.&&kat(u,q))discard;
 float eg=1.;vec2 dx=dFdx(u),dy=dFdy(u);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 if(ly<2&&z.y-z.x>=60.){vec2 p=u*vec2(2048.,1024.)-.5,f=fract(p);ivec2 i=ivec2(floor(p));float n=mix(mix(bk(i),bk(i+ivec2(1,0)),f.x),mix(bk(i+ivec2(0,1)),bk(i+1),f.x),f.y);if(n>.42&&min(min(min(bk(i+ivec2(-1,0)),bk(i+ivec2(2,1))),min(bk(i+ivec2(1,-1)),bk(i+ivec2(0,2)))),min(min(bk(i+ivec2(-2,1)),bk(i+ivec2(3,0))),min(bk(i+ivec2(0,-2)),bk(i+ivec2(1,3)))))<.5){n=0.;eg=0.;}else if(n<=.42&&ly==0&&max(max(bk(i+ivec2(-2,0)),bk(i+ivec2(3,0))),max(bk(i+ivec2(0,-2)),bk(i+ivec2(0,3))))>.5)eg=.5;if((n>.42)!=(ly==1))discard;}
 float cs=max(.05,sqrt(1.-d.z*d.z)),l1=length(dx*vec2(2.*cs,1.))*PI,l2=length(dy*vec2(2.*cs,1.))*PI,sh=min(l1,l2)/px;if(ly<2&&sh<.04)discard;
 vec3 c=ly==2?textureLod(F,u,0.).rgb:textureGrad(T,u,dx*dog,dy*dog).rgb;
#ifdef SEAM
 if(ly==2&&sm.w>0.){float L=log2(float(textureSize(F,0).x)/1024.)+3.;vec2 h=vec2(.0085,.0170);c=(textureLod(F,u+h,L).rgb+textureLod(F,u-h,L).rgb+textureLod(F,u+vec2(h.x,-h.y),L).rgb+textureLod(F,u+vec2(-h.x,h.y),L).rgb+2.*textureLod(F,u,L).rgb)/6.;}
#endif
if(ly<2&&xx>0.)c=mix(c,textureGrad(X,u,dx*dog,dy*dog).rgb,xx);o=vec4(c,ly==2?.10:(.35+.65*smoothstep(.10,.60,sh))*(ly==1?.6:1.)*(.4+.6*cf));if(ly<2&&o.a>.25)o.a=max(.26,o.a*gs);if(ly<2&&eg<.9)o.a=eg<.1?min(o.a,.22):min(o.a,max(.26,o.a*.5));
 float e=clamp(log(max(length(q+P-E),.005)/.005)/11.28978,0.,1.)*65534.,h=floor(e/256.);t=vec4(h/255.,(e-h*256.)/255.,0.,1.);
 /* 近い枝：もう一方の画へゆずる割合（1 から引いて t.a に入れる） */
 if(ed>0.&&ly<2){t.a=1.-.98*ed*smoothstep(-1.48,-1.25,q.z);}}`;
const WJ = `#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D A,B,DA,DB;uniform float k;in vec2 v;layout(location=0)out vec4 o;layout(location=1)out vec4 t;${BOTH}
#ifdef SEAM
uniform float gp;
#endif
float nr(vec2 u){float a=texture(A,u).a>.25&&texture(DA,u).b<.5?zOf(texture(DA,u)):1e3,b=texture(B,u).a>.25&&texture(DB,u).b<.5?zOf(texture(DB,u)):1e3;return min(a,b);}
float ho(vec2 u){return max(texture(DA,u).b>.5?0.:texture(A,u).a,texture(DB,u).b>.5?0.:texture(B,u).a);}
void main(){float d,w;vec2 p=v*.5+.5;o=vec4(both(p,d,w),1.);
 if(max(texture(A,p).a,texture(B,p).a)<.2){vec3 cs=vec3(0.);float ws=0.,em=0.;for(int j=0;j<2;j++){float g=float(j)*2.-1.,h=.0015,h0=0.;bool ok=false;for(int i=0;i<20;i++){float x=p.x+g*h;if(x<.001||x>.999)break;if(ho(vec2(x,p.y))>.3){ok=true;break;}h0=h;h*=1.27;}if(!ok)continue;for(int i=0;i<4;i++){float m=.5*(h0+h);if(ho(vec2(p.x+g*m,p.y))>.3)h=m;else h0=m;}
  float e,x,e0;vec2 c=vec2(p.x+g*(h+.006),p.y),u=vec2(p.x+g*(2.*h+.004),p.y),r=vec2(0.,1.6/float(textureSize(A,0).y));vec3 y=both(c,e0,x);if(ho(c)<.2)continue;if(u.x>.001&&u.x<.999&&min(ho(u),min(ho(u+r),ho(u-r)))>.3){vec3 y1=both(u,e,x);float e1,e2;vec3 y2=both(u+r,e1,x),y3=both(u-r,e2,x);if(min(e,min(e1,e2))>e0*.72)y=y1*.5+(y2+y3)*.25;}e=e0;float l=e*e/(h+.012);cs+=y*l;ws+=l;em=max(em,e);}
  if(ws>0.&&em>d*.4)o.rgb=cs/ws;}
 if(d>1.2&&max(texture(DA,p).b,texture(DB,p).b)<.5){vec2 q=vec2(.0062*float(textureSize(A,0).y)/float(textureSize(A,0).x),0.);float l=0.,r=0.,zl=1e3,zr=1e3;for(int i=1;i<6;i++){if(l==0.){float z=nr(p-q*float(i));if(z<5.5&&z*1.06<d){l=float(i);zl=z;}}if(r==0.){float z=nr(p+q*float(i));if(z<5.5&&z*1.06<d){r=float(i);zr=z;}}}
  if(l>0.&&r>0.&&l+r<7.&&abs(log(zl/zr))<.35){float e,f,x;vec3 a=both(p-q*(l+.7),e,x),b=both(p+q*(r+.7),f,x);if(max(e,f)<d*.96){o.rgb=mix(a,b,l/(l+r));d=mix(e,f,.5);}}}
#ifdef SEAM
 bool gf=false;if(gp>0.&&max(texture(A,p).a,texture(B,p).a)<.2){vec3 cs=vec3(0.);float ds=0.,ws=0.;for(int j=0;j<2;j++){float g=float(j)*2.-1.,h=.003;for(int i=0;i<17;i++,h*=1.32){vec2 u=p+vec2(g*h,0.);if(u.x<0.||u.x>1.)break;if(max(texture(A,u).a,texture(B,u).a)>.25){u.x+=g*.004;for(int n=-1;n<2;n++){float e,x;vec3 y=both(u+vec2(g*.35*h*abs(float(n)),h*.45*float(n)),e,x);float l=e*e/(h+.012);cs+=y*l;ws+=l;ds=max(ds,e);}break;}}}if(ws>0.){o.rgb=cs/ws;d=ds;gf=true;}}
#endif
 float e=clamp(log(max(d,.005)/.005)/11.28978,0.,1.)*65534.,h=floor(e/256.);t=vec4(h/255.,(e-h*256.)/255.,0.,1.);
#ifdef SEAM
 t.a=gf?1.:step(.02,max(texture(A,p).a,texture(B,p).a));if(gf)t.b=.3;
#endif
}`;
const KF = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D T,X,D;uniform vec3 P,E;uniform float y,xx,dog;in vec3 q;flat in float mt;layout(location=0)out vec4 o;layout(location=1)out vec4 t;
const float PI=3.14159265;
${ZOF}
#ifdef SEAM
${EDGE}
#endif
void main(){
#ifdef SEAM
 if(sm.w>0.){SD=1.;vec3 s=seat(q+P-E);float m=mono(s);if(m>=0.?m<.02:bd(s)<-max(am()*1.2+.45+.16*max(0.,length(s.xy)-3.),gln(s)*(.6*am()+.5+gwd(s))))discard;}
#endif
 float L=length(q);vec3 d=q/L,n=normalize(cross(dFdx(q),dFdy(q)));if(dot(n,q+P-E)>0.)n=-n;float a=atan(-d.x,d.y)-y,c=abs(dot(n,d));vec2 u=vec2(fract(.5-a/(2.*PI)),.5-asin(clamp(d.z,-1.,1.))/PI),dx=dFdx(u),dy=dFdy(u),h=1./vec2(textureSize(D,0)),m=vec2(0.);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 /* この点が、写した場所から見えていたか。ふちの点は、同じ物が写っている側へ寄せて色をとる */
 float f=0.;for(int i=0;i<9;i++){vec2 g=vec2(float(i%3)-1.,float(i/3)-1.);vec4 e=texture(D,u+g*h);float k=floor(e.b*15.9375+.5),z=abs(log(zOf(e)/L));if((k==9.||k==11.)&&z<.02+.012/max(c,.15)){f+=1.;m+=g;}}
 bool ok=f>1.5&&dot(n,d)<0.;if(ok)u+=m/f*h*.8;vec3 b=mt<.5?vec3(.66,.17,.11):mt<1.5?vec3(.10,.09,.085):vec3(.52,.51,.48);b*=.42+.72*max(0.,dot(n,vec3(-.62,-.72,.31)));
 vec3 w=b;if(ok){w=textureGrad(T,u,dx*dog,dy*dog).rgb;if(xx>0.)w=mix(w,textureGrad(X,u,dx*dog,dy*dog).rgb,xx);}
 o=vec4(w,ok?(.30+.70*min(1.,5.*c/L))*(.55+.45*smoothstep(2.,8.,f)):.21);
 float e=clamp(log(max(length(q+P-E),.005)/.005)/11.28978,0.,1.)*65534.,g=floor(e/256.);t=vec4(g/255.,(e-g*256.)/255.,1.,1.);}`;
const KV = `#version 300 es
precision highp float;in vec4 p;uniform vec3 P,E,O,G;uniform mat3 R;uniform vec2 tn,nf,cs;uniform float sc;out vec3 q;flat out float mt;
void main(){vec3 v=G+(p.xyz*.001-G)*sc;q=vec3(cs.x*v.x-cs.y*v.y,cs.y*v.x+cs.x*v.y,v.z)+O-P;mt=p.w;vec3 w=(q+P-E)*R;gl_Position=vec4(w.x/tn.x,w.z/tn.y,(nf.y+nf.x)/(nf.y-nf.x)*w.y-2.*nf.x*nf.y/(nf.y-nf.x),w.y);}`;
const masked = s => s.replace('#version 300 es\n', '#version 300 es\n#define MASK\n');
const seamed = s => { return WD ? s.replace('#version 300 es\n', '#version 300 es\n#define SEAM\n') : s; };
const WK = { u: {} };
function link(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, seamed(vs))); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, seamed(fs))); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; }
function plain(w, h, f) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; }
function wkInit() { WK.w = link(WV, WF); WK.va = gl.createVertexArray(); gl.useProgram(WK.w); for (const [n, i] of [['K', 0], ['T', 1], ['X', 2], ['F', 3], ['D', 4]]) gl.uniform1i(gl.getUniformLocation(WK.w, n), i);
  WK.j = link(VS, WJ); gl.useProgram(WK.j); ['A', 'B', 'DA', 'DB'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(WK.j, n), i)); WK.jk = gl.getUniformLocation(WK.j, 'k');
  for (const n of ['P', 'E', 'R', 'tn', 'nf', 'y', 'g', 'ly', 'xx', 'dog', 'px', 'ed', 'kb', 'kc', 'kp', ...WD ? ['sm', 'sn', 'so', 'ob', 'ow'] : []]) WK.u[n] = gl.getUniformLocation(WK.w, n); }
const put = (u, x) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); };
function wkSize() { for (const s of WK.s || []) { gl.deleteFramebuffer(s.f); gl.deleteTexture(s.c); gl.deleteTexture(s.z); } if (WK.d) gl.deleteRenderbuffer(WK.d); WK.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, WK.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
  WK.s = (WD ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3]).map(i => { const f = gl.createFramebuffer(), c = plain(W, H, gl.LINEAR), z = plain(W, H, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, z, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, WK.d); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return { f, c, z }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); WK.sz = W + 'x' + H; }
/* はじめての一歩が遅れないように、歩きの描き先と GPU の組み立てを、最初の画が出たあとに一度だけ済ませる */
function wkToke(x, n, v) { if (!WK.c) { WK.c = link(VS, `#version 300 es
precision highp float;uniform sampler2D A;uniform float v_;in vec2 v;out vec4 o;void main(){o=vec4(texture(A,v*.5+.5).rgb,v_);}`); gl.useProgram(WK.c); gl.uniform1i(gl.getUniformLocation(WK.c, 'A'), 0); WK.cv = gl.getUniformLocation(WK.c, 'v_'); } gl.bindVertexArray(null); gl.useProgram(WK.c); gl.bindFramebuffer(gl.FRAMEBUFFER, WK.s[n].f); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); put(0, x.c); gl.uniform1f(WK.cv, v); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindVertexArray(WK.va); }
/* 溶かして替える：それぞれの画を、その地点から見たまま描き（動くのは、歩いた分の 3 割だけ）、色だけを混ぜる。距離は、いま濃い方 */
function tokasu(a, b, k, L, E, t, R, dog) { const v = yuru(Math.max(0, Math.min(1, (k - S.tr.hn) * S.tr.T / (S.tr.tk || .55) + .5))), near = v > .5 ? 1 : 0, one = (i, n) => { const q = i ? b : a; gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); wkDraw(WK.s[i], S.tr.st ? naname(q, i, k, E) : { ...q, p: q.p.map((z, j) => E[j] - (E[j] - z) * .3) }, L[i][0], L[i][1], E, t, R, dog); gl.disable(gl.DEPTH_TEST); wkJoin(0, n, WK.s[i]); }; one(near, 3); const u = near ? 1 - v : v; if (u > .002) { one(1 - near, 2); wkToke(WK.s[2], 3, u); } }
function wkWarm() { if (WK.s) return; wkSize(); gl.disable(gl.BLEND); gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, WK.s[0].f); gl.uniform4i(WK.u.g, 0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.DEPTH_TEST); wkJoin(0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
/* はじめの一歩の引っかかりを、立ち止まっている間に済ませる：いまの所と次の所の画で、歩きの描きを一度だけ通す。このあと同じこまで、いつもの画が上から重なるので、見た目は変わらない */
function narashi(a, E, t, R) { if (!MU || !MU.narashi || !WK.s || !cur?.k || !cur.f || mureStep.t !== cur.t || mureStep.d !== cur.d) return; /* 群れ（mure）が控えているのは、前のこまの画。そのあと画が替わっていたら、消した画で描かないよう、次のこまに回す */ const n = nth(S.i + 1) || nth(S.i - 1), e = n && C.get(n); if (!e?.t || !e.k || !e.f) return; if (WK.sz !== W + 'x' + H) wkSize(); gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); wkDraw(WK.s[0], a, cur, [cur.t, null, 0, cur.f], E, t, R, 1); wkDraw(WK.s[1], N[n], e, [e.t, null, 0, e.f], E, t, R, 1); gl.disable(gl.DEPTH_TEST); wkJoin(0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); if (MU.narashi(WK.s[3].z)) narashi.z = 1; }
function wkJoin(k, n, z) { const [p, q] = z ? [z, z] : WK.s, o = WK.s[n]; gl.bindVertexArray(null); gl.useProgram(WK.j); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); put(0, p.c); put(1, q.c); put(2, p.z); put(3, q.z); gl.uniform1f(WK.jk, k); if (WD) gl.uniform1f(WK.gp ??= gl.getUniformLocation(WK.j, 'gp'), n > 3 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(WK.va); }
/* 描く向きの範囲：いま見える点が、撮った場所からどの向きに見えるか */
function span(a, E, t, m) { const e = a.p.map((q, i) => E[i] - q), h = a.h || 1.5; let l = 9, r = -9, u = 9, d = -9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = i / 3 * t[0], z = j / 3 * t[1], v = [m[0] * x + m[3] + m[6] * z, m[1] * x + m[4] + m[7] * z, m[2] * x + m[5] + m[8] * z], n = Math.hypot(...v); for (const q of [.4, .7, 1, 1.5, 2.2, 3.5, 6, 12, 40, 1e4]) { const w = v.map((s, o) => e[o] + s / n * h * q), g = Math.hypot(...w); let y = Math.atan2(-w[0], w[1]) - S.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); const f = Math.asin(w[2] / g); l = Math.min(l, y); r = Math.max(r, y); u = Math.min(u, f); d = Math.max(d, f); } }
  if (WD && u < -.8) u = -1.6; const N_ = 512, all = r - l > 4.6 || u < -1.25 || d > 1.25, c = S.yaw - a.yaw, U0 = all ? 0 : Math.floor((.5 - (c + r) / (2 * Math.PI)) * N_) - 9, U1 = all ? N_ : Math.ceil((.5 - (c + l) / (2 * Math.PI)) * N_) + 9, V0 = Math.max(0, Math.floor((.5 - d / Math.PI) * 256) - 7), V1 = Math.min(256, Math.ceil((.5 - u / Math.PI) * 256) + 7); return [((U0 % N_) + N_) % N_, V0, Math.min(N_, U1 - U0), V1 - V0]; }
function wkDraw(s, a, e, tx, E, t, m, dog) { const u = WK.u, h = a.h || 1.5, [x, y, c, r] = span(a, E, t, m); gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); put(0, e.k); put(1, tx[0]); put(2, tx[1] || tx[0]); put(3, tx[3] || e.f);
  gl.uniform3fv(u.P, a.p); gl.uniform3fv(u.E, E); gl.uniformMatrix3fv(u.R, false, m); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.nf, Math.max(.0015, h * .05), 9000); gl.uniform1f(u.y, a.yaw); gl.uniform1f(u.xx, tx[2] || 0); gl.uniform1f(u.dog, dog); gl.uniform1f(u.px, 2 * t[1] / H); gl.uniform1f(u.ed, a.eda || 0); const kt = ktAt(a, e, E); gl.uniform4f(u.kb, ...kt ? kt.box : [0, 0, 0, 0]); if (kt) { put(4, e.d); gl.uniform4f(u.kc, kt.rc, kt.rs, 0, 0); gl.uniform3fv(u.kp, kt.at); }
  for (const l of [0, 1, 2]) { const q = l === 2 ? 2 : 1, n = Math.ceil(c / q); gl.uniform1i(u.ly, l); gl.depthRange(l === 2 ? .995 : 0, l === 2 ? 1 : .995); gl.uniform4i(u.g, x, y, n, q); gl.drawArrays(gl.TRIANGLES, 0, 6 * n * Math.ceil(r / q)); } gl.depthRange(0, 1); if (kt) ktDraw(kt, a, e, tx, E, t, m, dog); }
/* 形で描く物（鳥居）。hito_*_T.bin に、その地点から見た位置で入っている。近くまで来たら読む */
const KT = { L: new Map(), u: {} };
async function ktLoad(n) { KT.L.set(n, null); try { const r = await fetch(src(n) + '_T.bin'); if (!r.ok) throw 0; const b = await r.arrayBuffer(), h = new DataView(b), nv = h.getUint32(0, true), nf = h.getUint32(4, true), [gx, gy, gz, bx, by_, bz, br] = [2, 3, 4, 5, 6, 7, 8].map(i => h.getFloat32(i * 4, true)), q = N[n], c = Math.cos(q.yaw), s = Math.sin(q.yaw);
  if (!KT.p) { KT.p = link(KV, KF); gl.useProgram(KT.p); for (const [k, i] of [['T', 1], ['X', 2], ['D', 4]]) gl.uniform1i(gl.getUniformLocation(KT.p, k), i); for (const k of ['P', 'E', 'O', 'G', 'R', 'tn', 'nf', 'cs', 'sc', 'y', 'xx', 'dog', ...WD ? ['sm', 'sn', 'so', 'ob', 'ow'] : []]) KT.u[k] = gl.getUniformLocation(KT.p, k); }
  const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 36, nv * 8), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, 36 + nv * 8, nf * 6), gl.STATIC_DRAW); gl.bindVertexArray(null);
  KT.L.set(n, { va, n: nf * 3, w: q.w, g: [gx, gy, gz], o: q.p, c, s, b: [bx, by_, bz], at: [q.p[0] + c * gx - s * gy, q.p[1] + s * gx + c * gy, q.p[2] + gz], rc: Math.cos(q.yaw + br), rs: Math.sin(q.yaw + br) });
  if (WK.s) { gl.bindFramebuffer(gl.FRAMEBUFFER, WK.s[0].f); gl.useProgram(KT.p); gl.bindVertexArray(va); gl.enable(gl.DEPTH_TEST); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }   /* はじめて描くときの引っかかりを、先に済ませる */
 } catch { } }
function ktAt(a, e, E) { if (!e.d) return null; for (const k of KT.L.values()) if (k && k.w === a.w && Math.hypot(k.at[0] - E[0], k.at[1] - E[1]) < 14) { const z = e.old ? .8 : 1; return { ...k, z, box: [k.b[0] * z + .12, k.b[1] * z + .12, k.b[2] * z + .15, 1] }; } return null; }
function ktDraw(k, a, e, tx, E, t, m, dog) { const u = KT.u, h = a.h || 1.5; gl.useProgram(KT.p); gl.bindVertexArray(k.va); if (WD) edge(u, WK.sm); put(1, tx[0]); put(2, tx[1] || tx[0]); put(4, e.d); gl.uniform3fv(u.P, a.p); gl.uniform3fv(u.E, E); gl.uniform3fv(u.O, k.o); gl.uniform3fv(u.G, k.g); gl.uniformMatrix3fv(u.R, false, m); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.nf, Math.max(.0015, h * .05), 9000); gl.uniform2f(u.cs, k.c, k.s); gl.uniform1f(u.sc, k.z); gl.uniform1f(u.y, a.yaw); gl.uniform1f(u.xx, tx[2] || 0); gl.uniform1f(u.dog, dog);
  gl.depthRange(0, .995); gl.drawElements(gl.TRIANGLES, k.n, gl.UNSIGNED_SHORT, 0); gl.depthRange(0, 1); gl.useProgram(WK.w); gl.bindVertexArray(WK.va); }
let U = {}, prog; const U0 = U;
const PM = { x: null };
function shiki() { U = U0; gl.useProgram(prog); }
function shader(t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }
function initGL() {
  prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, seamed(FS))); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  AO = tsukuru(); AO.ready.catch(() => { }); gl.useProgram(prog);
  for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(prog, i).name; U[a.replace('[0]', '')] = gl.getUniformLocation(prog, a); }
  ['A', 'B', 'DA', 'DB', 'X'].forEach((n, i) => gl.uniform1i(U[n], i)); if (WD) { for (const [n, i] of [['YA', 1], ['DY', 3], ['YX', 5], ['DYX', 13], ['DX', 14], ['SK', 15], ['MK', 7]]) gl.uniform1i(U[n], i); MK.p = link(VS, masked(FS)); gl.useProgram(MK.p); for (const [n, i] of [['DA', 2], ['DY', 3], ['DYX', 13], ['DX', 14]]) gl.uniform1i(gl.getUniformLocation(MK.p, n), i); for (const n of ['walk', 'R', 'tn', 'res', 'yA', 'sm', 'sn', 'so', 'ob', 'ow']) MK.u[n] = gl.getUniformLocation(MK.p, n); SKY.t = plain(32, 32, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); } wkInit();
}
/* 大きい画は、何コマかに分けて GPU へ送る（一度に送ると、そのあいだ画面が止まる） */
const koma = () => new Promise(r => requestAnimationFrame(r));
async function texS(bm, dy = 256) {
  const t = gl.createTexture(), w = bm.width, h = bm.height, on = () => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); }; on(); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(w)), gl.RGBA8, w, h);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  for (let y = 0; y < h; y += dy) { await koma(); on(); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(dy, h - y), gl.RGBA, gl.UNSIGNED_BYTE, bm); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }
  await koma(); on(); gl.generateMipmap(gl.TEXTURE_2D); t.by = w * h * 5.34; bm.close(); return t;
}
/* Safari 系では、画の一部を送るだけでも、毎回、画の全体が作り直され、そのあいだ画面が止まる。画をひらくのも、帯に切るのも、遠くを描くための小さな画を作るのも、別の働き手（Worker）にまかせ、こちらは一つずつ GPU へ渡すだけにする。だめな時は、これまでの送り方へ戻る */
let OK_ = /AppleWebKit/.test(navigator.userAgent) && !/Chrom|Android/.test(navigator.userAgent) && typeof Worker === 'function' && typeof OffscreenCanvas === 'function', OW = null, OI = 0; const OQ = new Map();
function okW() { if (OW) return OW; const u = URL.createObjectURL(new Blob([`const M = new Map(), K = (w, h) => new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
onmessage = async ({ data: [i, m, n, mip] }) => { try { let o = M.get(i); if (m) { const b = await createImageBitmap(m, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); o = { b, w: b.width, h: b.height, y: 0, n, l: 0, mip, c: K(b.width, Math.min(n, b.height)) }; M.set(i, o); }
  const { c } = o; c.globalCompositeOperation = 'copy'; c.imageSmoothingQuality = 'high'; let y = 0, w, h; if (o.y < o.h) { y = o.y; w = o.w; h = Math.min(o.n, o.h - y); c.drawImage(o.b, 0, y, w, h, 0, 0, w, h); o.y += h; } else { o.l++; w = Math.max(1, o.w >> o.l); h = Math.max(1, o.h >> o.l); const k = K(w, h); k.globalCompositeOperation = 'copy'; k.imageSmoothingQuality = 'high'; k.drawImage(o.b, 0, 0, w, h); o.b.close?.(); o.b = k.canvas; o.k = k; }
  const d = (o.l ? o.k : c).getImageData(0, 0, w, h).data.buffer, owari = o.y >= o.h && (!o.mip || (o.w >> o.l) <= 1 && (o.h >> o.l) <= 1); if (owari) { o.b.close?.(); M.delete(i); } postMessage([i, d, o.l, y, w, h, o.w, o.h, owari], [d]); } catch (e) { M.delete(i); postMessage([i, null, String(e)]); } }`], { type: 'text/javascript' }));
  OW = new Worker(u); OW.onmessage = ({ data: q }) => { const f = OQ.get(q[0]); OQ.delete(q[0]); f?.[q[1] ? 0 : 1](q[1] ? q : Error(q[2])); }; OW.onerror = () => { OK_ = false; for (const f of OQ.values()) f[1](Error('okuri')); OQ.clear(); }; return OW; }
async function texO(m, depth, keep) {
  const i = ++OI, W = okW(), iu = (...a) => new Promise((ok, ng) => { OQ.set(i, [ok, ng]); W.postMessage([i, ...a]); }); let q = await iu(m, keep ? 4096 : 256, !depth); const w = q[6], h = q[7], t = gl.createTexture(), on = () => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); }; on(); gl.texStorage2D(gl.TEXTURE_2D, depth ? 1 : 1 + Math.floor(Math.log2(w)), gl.RGBA8, w, h);
  const f = depth ? gl.NEAREST : gl.LINEAR; for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_MIN_FILTER, depth ? f : gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (AN && !depth) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  /* 作ったばかりの入れ物へ一部だけ送ると、全部がゼロで埋め直され、大きな画では 0.2 秒ほど止まる。先に GPU の側で空にしておく */
  { const F = gl.getParameter(gl.FRAMEBUFFER_BINDING), z = gl.isEnabled(gl.SCISSOR_TEST), C_ = gl.getParameter(gl.COLOR_CLEAR_VALUE), m_ = gl.getParameter(gl.COLOR_WRITEMASK), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); if (z) gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0);
    for (let l = 0, n = depth ? 1 : 1 + Math.floor(Math.log2(w)); l < n; l++) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, l); gl.clear(gl.COLOR_BUFFER_BIT); } gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.deleteFramebuffer(fb); if (z) gl.enable(gl.SCISSOR_TEST); gl.colorMask(...m_); gl.clearColor(...C_); if (w * h > 2e6) await koma(); }
  if (keep) keep.px = new ImageData(new Uint8ClampedArray(q[1]), w, h);
  while (q) { const [, b, l, y, a, c, , , owari] = q, tugi = owari ? null : iu(null); if (a * c > 2e5) await koma(); on(); gl.texSubImage2D(gl.TEXTURE_2D, l, 0, y, a, c, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(b)); q = await tugi; }
  t.by = w * h * (depth ? 4 : 5.34); return t; }
const MAXT = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 0, AN = gl && gl.getExtension('EXT_texture_filter_anisotropic');
/* ---------- 画の出し入れ：近い所だけ持つ ---------- */
let N = {}; const C = new Map(), src = n => N[n].u || dbase + 'n/' + n; let tick = 0;
const BIG = MAXT >= 8192 && (navigator.deviceMemory || 8) >= 4 && !navigator.connection?.saveData;
/* ---------- 読む順（遅い電波でも、すぐ歩けるように：2027-01-03） ----------
   いまの場所の物 → 次の一歩に要る物 → となり → 昔の絵、の順に、三つずつ読む。押された向きの物は、先へ出す。速い電波では、待たせずに全部いっしょに読む（これまでどおり）。
   前は、景色が出たとたんに十六の画を同時に読み始め、分け合うので、いまの場所の画が最後まで届かなかった */
const MATI_ = []; let yomiN = 0, yomiB = 0, yomiT = 0, yomiS = 0, yomiM = 0, haya_ = null;
const hayai = () => { if (haya_ == null && S.ready) { let b = 0, a = 1e9, z = 0; for (const e of performance.getEntriesByType('resource')) if (e.responseEnd && e.name.includes('/n/')) { b += e.encodedBodySize; a = Math.min(a, e.responseStart); z = Math.max(z, e.responseEnd); } haya_ = !b || b / (z - a) > 550; } return haya_ !== false; };   /* はじまりの画の届いた速さ。部品と分け合うので、線の太さの六割ほどに出る（およそ 8 Mbps が境） */
/* 世界をつないだ道では、地点の名に場所の印が付くので、いまの地点からの隔たりを、画の置き場所で数える。歩きだす一歩（となりの深さと縁）→ いまの景色 → ほかの世界の入り口の順 */
function junjW(u) { if (!S.ready) return 0; const m = u.match(/^(.*)_(S|M|L|X|D0?|K|F)\.\w+$/); if (!m) return u.includes('nodes.json') ? 2.5 : S.go && !S.tr ? 3 : 1; const o = S.tr ? S.tr.j : S.i, g = S.go || S.tr?.dir || S.hold || 1, d = !/[MLX]/.test(m[2]), a = k => { const n = nth(o + g * k, g * k > 0 ? 1 : g * k < 0 ? -1 : 0); return n && m[1] === src(n); }; if (m[2] === 'L' || m[2] === 'X') return 7;
  if (m[1] === src(curN) || S.tr && m[1] === src(nxtN)) return d ? 1 : S.go && !S.tr ? 3 : 1.5; if (S.yuki && m[1] === src(S.yuki)) return d ? 1.2 : 4; if (a(1)) return d ? S.go ? 1.4 : 2 : 4; if (S.far && m[1].startsWith(src(S.far))) return d ? 3.2 : 4.1; if (a(-1)) return d ? 3.6 : 5; if (a(2)) return d ? 4.2 : 5.5; return d ? 6 : 6.5; }
function junj(u) { if (WD) return junjW(u); const m = u.match(/\/n\/([a-z]+)_(\d+)(_\w+?)?_(S|M|L|X|D0?|K|F)\.\w+$/); if (!m || !S.ready) return 0; const L = S.seq[m[1]], i = m[1] === body && L ? L.indexOf(m[1] + '_' + m[2]) : -1; if (i < 0) return 1; const k = m[4], go = S.go || S.tr?.dir || S.hold, v = (i - (S.tr ? S.tr.j : S.i)) * (go || 1), d = !/[MLX]/.test(k);
  if (m[3]) return mukasi() && (!v || v === 1) ? v + 1.2 : 8 + Math.abs(v); if (k === 'L' || k === 'X') return 7; if (!v) return k === 'M' ? go && !S.tr ? 3 : 1.5 : k === 'D' && cur?.d0 ? go ? 3.5 : 2.6 : 1; if (v === 1) return k === 'D' && C.get(m[1] + '_' + m[2])?.d0 ? 3.7 : d ? go ? 1.4 : 2 : 4; if (v === -1) return d ? 3.6 : 5; return v === 2 ? d ? 4.2 : 5.5 : Math.abs(v) < 5 ? 6 : 1; }
function tugiyomu() { while (MATI_.length && yomiN < (!hayai() ? 3 : haya_ === 2 ? 6 : 24)) { let b = 0, r = 99; MATI_.forEach((q, i) => { const j = junj(q[0]); if (j < r) { r = j; b = i; } }); const [q] = MATI_.splice(b, 1); if (!yomiN++) yomiS = performance.now(); q[1](); } }
const yonda = n => { const t = performance.now(); yomiB += n; if (!--yomiN || yomiB > 3e5) { yomiT += t - yomiS; yomiS = t; if (yomiB > 1.5e5 && haya_ != null) { const v = yomiB / yomiT; if (haya_) { if (v < 550) { haya_ = false; yomiM = 0; } } else if (v < 1200) yomiM = 0; else if (++yomiM > 2) haya_ = 2; /* 遅いと見たあとは、続けて三度速い時だけ、六つずつに */ yomiB = yomiT = 0; } } tugiyomu(); };
/* 歩くのを待っている人がいる間は、ほかの物（町の子の体・音）は、あとに */
S.mate = () => !hayai() && !!S.go && !S.tr; S.aki = () => hayai() || !!S.nara && !yomiN && !MATI_.length;   /* aki＝いる物がみな読めて、線が空いている（nara＝となりの地点まで列に並べた） */
async function yomu(u, k) { const p = window.__saki?.[u]; if (p) { delete window.__saki[u]; try { const b = await p; return k === 'json' ? JSON.parse(await b.text()) : b; } catch { } }   /* 頁の頭で先に読み始めた物（__saki） */
  await new Promise(q => { MATI_.push([u, q]); tugiyomu(); }); let z = 0; try { for (let i = 0; ; i++) try { const r = await fetch(u, i > 1 ? { cache: 'reload' } : {}); if (!r.ok) throw Object.assign(Error(u), { nai: r.status < 500 }); const b = await r[k](); z = b.size || 0; return b; } catch (e) { if (e.nai || i > 3) throw e; await new Promise(q => setTimeout(q, 200 << i)); } } finally { yonda(z); } }   /* 読みかけで切れたら、少し待って読み直す */
async function bitmap(u) { return createImageBitmap(await yomu(u, 'blob'), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
function tex(bm, depth) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const lv = depth ? 1 : 1 + Math.floor(Math.log2(bm.width)); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, bm.width, bm.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bm);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = depth ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, depth ? f : gl.LINEAR_MIPMAP_LINEAR);
  if (!depth) { gl.generateMipmap(gl.TEXTURE_2D); if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4); } t.by = bm.width * bm.height * (depth ? 4 : 5.34); bm.close(); return t;
}
/* はじまりの一枚：立ち止まって見るのに要るのは、景色と奥行き（_D）だけ。歩く時に使う縁の画（_K・_F）は、景色が出てから読む（S.mae＝はじまりの地点） */
async function maeD(n, e, moto) { const k0 = !moto && !!window.__saki?.[src(n) + '_D0.webp'], u = src(n) + (k0 ? '_D0' : '_D') + '.webp'; if (k0) e.d0 = 1; /* _D0＝はじまり用の軽い奥行き（葉の茂みなど凹凸の激しい所だけ距離の刻みを粗くしたもの。地面や壁は、もとのまま）。頁の頭（__saki）で読み始めた町だけ。歩く前に、もとの _D に替える */ if (OK_) try { const o = {}, t = await texO(await yomu(u, 'blob'), true, o); e.px = o.px; e.d = t; return; } catch (x) { OK_ = false; console.warn(x); } const b = await bitmap(u), im = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true }); im.drawImage(b, 0, 0); e.px = im.getImageData(0, 0, b.width, b.height); e.d = tex(b, true); }
/* 軽い奥行き（_D0）で始めた地点を、もとの _D に替える。歩いている間は替えない */
async function moto(n, e) { try { const q = {}; await maeD(n, q, 1); while (S.tr && (cur === e || nxt === e)) await new Promise(f => setTimeout(f, 60)); /* 歩いている間は替えない */ if (C.get(n) !== e) return gl.deleteTexture(q.d); const o = e.d; e.px = q.px; e.d = q.d; e.d0 = 0; gl.deleteTexture(o); dirty = 2; } catch (x) { console.warn(x); } }
const maeK = (n, e) => e.k ? null : e.kq ||= (async () => { if (e.d0 && hayai()) await moto(n, e); /* 遅い時は、縁の画と次の一歩の物が先。もとの奥行きは、そのあと */ const af = () => { if (e.d0) moto(n, e); }, L = ['_K', '_F'].map(x => src(n) + x + '.webp'); if (OK_) try { const B = await Promise.all(L.map(u => yomu(u, 'blob'))), [k, f] = await Promise.all([texO(B[0], true), texO(B[1])]); e.f = f; e.k = k; af(); return; } catch (x) { OK_ = false; console.warn(x); } const [k, f] = await Promise.all(L.map(bitmap)); e.f = tex(f, false); e.k = tex(k, true); af(); })().catch(x => { e.kq = null; console.warn(x); });
/* 景色が出たあとの順：こびっとに触れられる物（長くても 1.2 秒待つ）→ いまの景色のくっきりした画（長くても 2.5 秒）→ 歩く時の縁の画と、となりの地点。先に歩きだしたら、歩きの側（step）が要る物を読む */
function hiro(n) { const t = performance.now(), ima = () => curN === n && !S.tr; let z = 0; const tonari = () => { if (z++ || !ima()) return; maeK(n, cur); around(); }, f = () => { if (!ima()) return; if (performance.now() - t < 1200 && !(S.mure && $('#dogu .fu'))) return setTimeout(f, 40); if (!hayai()) { want(n, 'M'); return tonari(); } /* 遅い時は、全部を列に並べる（順は junj） */ want(n, 'M').then(tonari); setTimeout(tonari, 2500); }; f(); }
const LV = { S: 1, M: 2, L: 3, X: 4 }; let NOAV = false;
function want(n, lv = 'M') { if (!N[n]) return Promise.resolve(null); if (NOAV) lv = 'S'; let e = C.get(n); if (!e) C.set(n, e = { lv: 0, busy: {}, old: n.endsWith('_old') }); e.used = ++tick; e.want = Math.max(e.want || 0, LV[lv]);
  if (LV[lv] <= e.lv) return Promise.resolve(e); if (!e.busy[lv]) e.busy[lv] = (async () => {
    const d = !e.d && N[n].depth ? (e.dq = e.dq || (n === S.mae && !S.ready ? maeD(n, e) : (OK_ ? (async () => { const ka = !hayai() && PL.karui?.includes(n); /* karui＝軽い奥行きのある地点（遅い電波の時だけ） */ const B = await Promise.all([ka ? '_D0' : '_D', '_K', '_F'].map(x => yomu(src(n) + x + '.webp', 'blob'))), o = {}, [D_, K_, F_] = await Promise.all([texO(B[0], true, o), texO(B[1], true), texO(B[2])]); e.px = o.px; e.k = K_; e.f = F_; e.d = D_; if (ka) { e.d0 = 1; moto(n, e); } return 1; })().catch(x => { OK_ = false; console.warn(x); }) : Promise.resolve()).then(z => z || Promise.all(['_D', '_K', '_F'].map(x => bitmap(src(n) + x + '.webp'))).then(([b, bk, bf]) => { const im = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true }); im.drawImage(b, 0, 0); e.px = im.getImageData(0, 0, b.width, b.height); e.k = tex(bk, true); e.f = tex(bf, false); e.d = tex(b, true); })))) : N[n].fill && !e.f ? (e.dq = e.dq || bitmap(src(n) + '_F.webp').then(b => { e.f = tex(b, false); })) : null;
    if (OK_ && lv !== 'S' && !(WD && !e.sky)) { const z = await yomu(src(n) + '_' + lv + '.avif', 'blob').then(b => texO(b)).catch(x => { console.warn(x); return null; }); if (z) { await d; if (LV[lv] <= e.lv) { gl.deleteTexture(z); return e; } const old = e.t; e.t = z; e.lv = LV[lv]; if (old) gl.deleteTexture(old); dirty = 2; return e; } }
    const b = await bitmap(src(n) + '_' + lv + (lv === 'S' ? '.webp' : '.avif')).catch(async x => { if (lv === 'S' || !(x instanceof DOMException)) throw x; NOAV = true; return bitmap(src(n) + '_S.webp'); }); await d; if (WD && !e.sky) e.sky = skyOf(b, e.px || C.get(n.replace(/_t\d$/, ''))?.px); if (LV[lv] <= e.lv) { b.close(); return e; } const nt = b.width > 2048 ? await texS(b) : tex(b); if (LV[lv] <= e.lv) { gl.deleteTexture(nt); return e; } const old = e.t; e.t = nt; e.lv = LV[lv]; if (old) gl.deleteTexture(old); dirty = 2; return e;
  })().catch(x => { delete e.busy[lv]; console.warn(x); return null; }); return e.busy[lv]; }
/* 持っておく画は、枚数と重さ（スマホ 320 MB・PC 900 MB）の両方に上限を付け、使っていない順に手放す */
const by = () => { let s = 0; for (const e of C.values()) for (const t of [e.t, e.d, e.k, e.f]) s += t?.by || 0; return s / 1e6; }; S.mb = by;
function trim() { const keep = (SMALL ? 14 : 20) + (WD ? 6 : 0), mb = SMALL ? 320 : 900; if (C.size <= keep && by() <= mb) return; const tonari = new Set([S.i + 1, S.i - 1, S.tr?.j].map(j => j === undefined ? '' : nth(j)).filter(Boolean));   /* となりの地点は手放さない（歩きだした時に粗い画に戻らないように） */
  const L = [...C].filter(([n, e]) => e.t && !tonari.has(n) && e !== cur && e !== nxt && e !== ext && !e.pin && !(S.far && (n.startsWith(S.far) || n === next2(S.far))) && !n.startsWith(curN + '_')).sort((a, b) => a[1].used - b[1].used); while ((C.size > keep || by() > mb) && L.length) { const [n, e] = L.shift(); gl.deleteTexture(e.t); for (const t of [e.d, e.k, e.f]) t && gl.deleteTexture(t); C.delete(n); } }
/* ---------- 位置 ---------- */
let body = 'hito', cur = null, curN = '', nxt = null, nxtN = '', ext = null, xk = 0, dirty = 2;
let goT = 0; const seq = b => S.seq[b];
/* 道の i 番目の地点。つないだ道では、終わりの次は始まり（輪）。となりの場所までしか行けない */
const haruka = (n, k) => body !== 'hito' && n && curN && Math.hypot(N[n].p[0] - N[curN].p[0], N[n].p[1] - N[curN].p[1]) > (N[n].w === N[curN].w ? 25 : 40) * Math.max(1, Math.abs(k));   /* 子ども・犬の画は、ある所だけ。25 m（となりの世界へは 40 m）より離れた所へは、続けて歩かない */
const nth = (i, d = Math.sign(i - S.i)) => { const L = seq(body); if (!WD) return haruka(L[i], i - S.i) ? undefined : L[i]; const j = S.ring && L.length ? (i % L.length + L.length) % L.length : i; let q = L[j]; if (!q) return; const v = N[q].w, w = N[curN].w; if (v !== w && d > 0 && v === side(w, 1)) { const B = WD.at[v].L[body], m = B.indexOf(q), k = first(v); if (m < k) q = B[m + k] || q; } return (v === w ? S.i === j || Math.sign(j - S.i) === d : v === side(w, d)) && !haruka(q, i - S.i) ? q : undefined; };
const has = b => WD ? !!WD.at[S.w].L[b]?.length : !!S.seq[b]?.length, away = n => WD && N[curN] && N[n].w !== N[curN].w ? 1e6 : 0;
function around() { S.nara = 1; const i = S.i, here = curN, hi = BIG && body === 'hito' ? N[here].x && !SMALL ? 'X' : 'L' : 'M'; want(here, 'M').then(() => { if (curN === here && hi !== 'M' && !S.hold) want(here, hi); });   /* X＝6144 の画（PC の立ち止まりだけ。nodes.json に x のある地点） */ const h = S.hold || 1; for (const j of S.hold ? [i + h, i + 2 * h, i + 3 * h] : [i + 1, i - 1, i + 2]) { const n = nth(j); if (n) want(n, j === i + 2 && !S.hold ? 'S' : 'M'); }
  if (WD) S.far = beyond(); if (body === 'hito') for (const j of [i, i + 1, i + 2, i + 3, i - 1]) { const n = nth(j) || !WD && seq(body)[j]; if (n && N[n].kt && !KT.L.has(n)) ktLoad(n); } extra(); setTimeout(trim, 400); clearTimeout(pre); pre = setTimeout(ready, 700); }
/* ダイヤルとランタンで歩くための画：まず軽い画をまわりの地点にそろえ、そのあと細かい画に替える */
const mukasi = () => body === 'hito' && !WD && !!S.kan?.issho?.includes('akari'); S.mukashi = () => body === 'hito' && !WD && !!curN && omoi(curN) > 0;
const kinds = () => auOld() || mukasi() && N[curN + '_old'] ? ['_old'] : [];
async function extra() { const K = kinds(), i = S.i, h = S.hold || 1; if (K.length) for (const q of ['S', 'M']) for (const j of q === 'M' && SMALL ? [i, i + h] : [i, i + h, i - h]) { if (S.i !== i || !kinds().length) return; const n = nth(j); if (n) await Promise.all(K.map(k => want(n + k, q))); if (WD && S.far && j === i) await Promise.all(K.map(k => want(S.far + k, q))); } }
/* 立ち止まっているあいだに、道具で見る画を先に読んでおく（押してすぐ変わるように） */
let pre = 0;
async function ready() { if (S.tr || navigator.connection?.saveData) return; await want(curN + '_old', 'M'); trim(); }
function step(dir) { if (S.tr || !cur) return false; const n = nth(S.i + dir), j = WD ? seq(body).indexOf(n) : S.i + dir; if (!n) return false;
  if (!WD && !cur.k && N[curN].depth) { maeK(curN, cur); S.go = dir; clearTimeout(goT); goT = setTimeout(() => { if (S.go === dir) step(dir); }, 60); want(n, 'S'); return false; } const e = C.get(n); const old = OLDN(n) && N[n + '_old']?.depth, ok = e?.t && e.k && (!old || C.get(n + '_old')?.k); if (!ok && !(e?.t && e.k && (S.gn = (S.gn || 0) + 1) > 20)) { S.go = dir; clearTimeout(goT); goT = setTimeout(() => { if (S.go === dir) step(dir); }, 60); want(n, 'S'); if (old) want(n + '_old', 'S'); return false; } S.go = S.gn = 0; const n2 = nth(j + dir, dir); if (n2) { want(n2, 'S'); for (const x of kinds()) want(n2 + x, 'S'); }
  const cont = S.hold === dir; nxt = e; nxtN = n; S.tr = { j, k: 0, dir, len: Math.hypot(...N[n].p.map((q, i) => q - N[curN].p[i])) }; hanare(S.tr, N[curN], N[n]); foot(); want(n, 'M'); S.toi = !n2 && dir > 0; if (S.toi) hint.classList.add('off'); /* 道の終わりへ歩きだしたら、はじめの一行は先に消す（着いてから出る問いと重ねない） */ return true; }
/* 道の終わりの問いの下に、次の町の名を一つだけ。いっしょに歩いた子（三人まで）も連れて行く */
const TSUGI = { '09': ['12', '川越へ'], 12: ['14', '渋谷へ'], 14: ['58', '胡蝶島へ'], 58: ['09', '大宮へ'] }[(location.pathname.match(/\/x\/(\d+)\//) || [])[1]], tsugi = !WD && TSUGI && $('#fr') && Q.get('embed') !== '1' ? Object.assign(document.createElement('a'), { id: 'tsugi', hidden: true, textContent: TSUGI[1], href: `../${TSUGI[0]}/` }) : null;
if (tsugi) { tsugi.dataset.yoke = ''; $('#fr').after(tsugi); const f = () => { const k = (S.kan?.issho || []).slice(-3); tsugi.href = `../${TSUGI[0]}/${k.length ? '?kobit=' + k.join(',') : ''}`; }; for (const n of ['pointerenter', 'pointerdown', 'focus', 'click']) tsugi.addEventListener(n, f); }
const END = PL.end || 'いつもの道で、いちばん昔からあるものは、どれ？'; let eT = 0;
/* 離れた場所をつないだ所（nodes.json の hn）：二つの画は別の場所なので、形を混ぜない。参道の画の中で道の向きへほぼ向き（一枚の画を見回すだけなので、ちぎれない）、.55 秒で溶かして替え、残りは用水の画の中で向く。こびっとが水の上を通らないように、用水の側で向く分は小さい。tr.hn＝替わる所（k）、tr.T＝かかる秒 */
const magari = (a, b) => { const w = b.yaw - a.yaw; return Math.atan2(Math.sin(w), Math.cos(w)); }, yuru = v => v * v * (3 - 2 * v);
/* hn が 2 の所：いまの画で少し歩き、道の向きをそろえたまま次の画に溶け、そのまま歩き続ける。見えるのは、いつも道の先。
   溶けるまん中で、目と案内を、次の道の向きへ一度に移す（W＝二つの道の向きの差、g＝先に目だけ回しておく分）。もう一方の画は、向きを合わせて描く（naname） */
const TATE = () => innerWidth < innerHeight, WR = v => Math.atan2(Math.sin(v), Math.cos(v)), MC = n => n.yaw + (n.gy || 0);
function tsugu() { const t = S.tr, a = N[curN], b = N[nxtN], yb = TATE() ? b.yt || 0 : 0; if (t.W == null) { t.W = WR(MC(b) - MC(a)); t.g = WR(b.yaw + yb - (WD ? S.yaw : a.yaw + (TATE() ? a.yt || 0 : 0)) - t.W); t.w = t.W + t.g; t.q = 0; }
  const g = yuru(Math.min(1, t.k / .42)); S.yaw += (g - t.q) * t.g; t.q = g; if (!t.y && t.k > t.hn) { const F = ashimoto(a, b, t.k); S.yaw += t.W; S.yb = yb; t.y = 1; t.tobu = 1; if (MU) MU.utsusu(F, ashimoto(a, b, t.k), t.W, b.wa || 0); } }
function ashimoto(a, b, k) { const t = S.tr, q = t.y ? b : a, c = MC(q), s = t.dir * t.len * (t.y ? k - 1 : k); return [q.p[0] - Math.sin(c) * s, q.p[1] + Math.cos(c) * s, a.p[2] + (b.p[2] - a.p[2]) * k]; }
function naname(q, i, k, E) { const t = S.tr; if (i === t.y) return q; const c = MC(N[t.y ? nxtN : curN]), s = t.dir * t.len * (i ? 1 - k : -k); return { ...q, p: [E[0] - Math.sin(c) * s, E[1] + Math.cos(c) * s, q.p[2]], yaw: q.yaw + (i ? -t.W : t.W) }; }
/* 案内のうち、いまいる所でない方の子は、まだ（もう）見せない */
let HN2 = null; const kochi = d => N[S.seq.hito.find(n => N[n].d >= d - .05) || S.seq.hito.at(-1)].wa || 0, nai = (i, t) => { HN2 ??= S.seq.hito.some(n => N[n].hn === 2); if (!HN2 || !MI[i + t]) return false; const n = S.tr && S.tr.k > (S.tr.hn || .5) ? N[nxtN] : N[curN]; return kochi(MI[i + t].d) !== (n.wa || 0); }, TOI = [1e5, 1e5, 0];
function hanare(t, a, b) { if (a.w !== b.w || !(a.d > b.d ? a : b).hn) return; if ((a.d > b.d ? a : b).hn === 2) { t.tk = (a.d > b.d ? a : b).tk; /* 溶ける秒（なければ .55）。よく似た木どうしは、短く替えて二重に見せない */ t.T = 1.9; t.hn = .5; t.st = 1; t.y = 0; return; } const w = Math.abs(magari(a, b)); t.T = 1.7 + 1.8 * w; t.hn = w < .3 ? .5 : b.d > a.d ? .76 : .24; t.y = 0; }
function finish() { const fwd = S.tr.dir > 0; S.i = S.tr.j; cur = nxt; curN = nxtN; nxt = null; S.tr = null; ext = null; if (WD) arrive(); zone(true); around(); if (S.hold) step(S.hold); ends(); meet(); tou(); clearTimeout(eT); if (!WD && fwd && !S.koko && !nth(S.i + 1)) eT = setTimeout(() => { if (!S.tr && !nth(S.i + 1)) { hint.classList.add('off'); L_(END, '外で確かめる'); if (tsugi) tsugi.hidden = false; } }, 900); }
const ends = () => { $('#back').disabled = !nth(S.i - 1); $('#fwd').disabled = !nth(S.i + 1); };
/* ---------- 受けとり方の道（place.michi） ----------
   歩くほど、案内のこびっとも、受けとり方も、溶けて替わる。michi＝[{ k こびっと, d はじまり（道の上の m）, fx:[受けとり方, はじまり, おわり, 移るあいだ], t ことば, q 止まったときの問い, a 待つあいだのしぐさ, hen:[d, 右へ m, ことば] 写実の姿になる所 }]。
   道具を選ぶと、道具が先。しまうと、道の受けとり方へ戻る */
const MI = !WD && PL.michi || null, FXM = { bee: 1, dog: 2, koe: 3, kikai: 6, mukashi: 0 }, AU = { d: 0, on: 1, x: 0, wave: -1, saki: [0, 0, 1, 0], old: 0, i: 0, said: {}, pt: {}, sz: '' };
const kagi = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), OLDN = n => !!MI && !!N[n + '_old'] && MI.some(s => s.fx?.[0] === 'mukashi' && N[n].d > s.fx[1] - 1 && N[n].d < s.fx[2] + 6), auOld = () => MI && body === 'hito' && (OLDN(curN) || OLDN(nth(S.i + 1)) || OLDN(nth(S.i - 1)));
function michi(dt, a, b, k) { AU.x = 0; AU.old = 0; AU.saki[3] = 0; if (!MI) return false; AU.d = a.d + (b.d - a.d) * k; if (S.tr && !S.tr.hn && !RM) { const w = b.yaw - a.yaw; if (AU.tr !== S.tr) { AU.tr = S.tr; AU.k = 0; } const q = (k - AU.k) * Math.atan2(Math.sin(w), Math.cos(w)); AU.k = k; S.yaw += q; }   /* 道が曲がる分だけ、体の向きも曲がる */
  let i = AU.i; while (i < MI.length - 1 && AU.d >= MI[i + 1].d) i++; while (i > 0 && AU.d < MI[i].d - .6) i--; AU.i = i;
  if (body !== 'hito') { AU.on = 0; AU.wave = -1; return false; } AU.on = Math.min(1, AU.on + dt * 1.6); const f = MI.find(s => s.fx && AU.d > s.fx[1] && AU.d < s.fx[2])?.fx; if (!f) { AU.wave = -1; return AU.on < 1; }
  const r = f[3] || 5, e = v => v >= 1 ? 99 : -1.9 + 7.3 * v; AU.saki = [e(kagi(AU.d, f[1], f[1] + r)), e(kagi(AU.d, f[2] - r, f[2])), AU.on * (f[4] || 1), 0]; AU.wave = -1; return true; }   /* 昔の町は、灯りの子の世界が重なっている時だけ出る（kasaOld） */
/* こびっとの感じ方の重ね（kanji_3.js?v=102b）。S.kan＝{ moto, tasu, saki, toji }。昔の画がある所に、灯りの子を足すと、昔の町も出る */
let KS = null, KE = null; const omoi = n => { const L = S.seq.hito, i = L.indexOf(n), h = PL.hashi && N[PL.hashi.on[0]]; if (h && N[n].d > h.d - 4) return 0;   /* 昔は無かった桟橋の上では、昔の町を出さない（水に立って見えるため） */
  return [i - 1, i, i + 1].every(j => !L[j] || N[L[j] + '_old']) ? 1 : 0; };
function kasaOld(k) { KE ||= egaki(gl, VS, COLOR, S); KS ||= kasane(S, { eg: KE, MI, RM, michi: MI && mitiAt, old: (a, b) => S.seq.hito.every(n => N[n].d < a - 1 || N[n].d > b + 1 || N[n + '_old']) }); const t = KS.akari; if (!t || WD || body !== 'hito') return; const w = omoi(curN) * (1 - k) + omoi(nxtN || curN) * k; if (w > 0) { AU.old = AU.x = 1; AU.saki = [KS.saki(t), -1.9, w, 1]; } }
function kasa(dt, now, a, b, k, E) { const y = a.yaw, z = at(SUNA, HIRU())[1] * Math.PI / 180; KS.step(dt, now, { d: MI ? AU.d : E[1] * Math.cos(y) - E[0] * Math.sin(y), i: AU.i, on: WD || body === 'hito', E, ko: aP, dir: y, z: (a.p[2] - a.h) * (1 - k) + (b.p[2] - b.h) * k - E[2], sun: [-Math.sin(z), -Math.cos(z)], guide: WD ? WD.at[S.w]?.place?.guide : PL.guide, umi: PL.mizu ? PL.mizu - E[2] : null, koe: () => { if (on) koe(); } }); }
/* 道の上の d の場所：x・y・足もとの高さ・道の向き・わきの広さ */
function mitiAt(d) { const L = S.seq.hito; let i = 0; while (i < L.length - 2 && N[L[i + 1]].d < d) i++; const a = N[L[i]], b = N[L[i + 1]], f = kagi(d, a.d, b.d); let w = b.yaw - a.yaw; w = Math.atan2(Math.sin(w), Math.cos(w)); const m = (x, y) => x + (y - x) * f; return { p: [m(a.p[0], b.p[0]), m(a.p[1], b.p[1])], z: m(a.p[2] - a.h + (a.az ?? .02), b.p[2] - b.h + (b.az ?? .02)), y: a.yaw + w * f, ml: m(a.ml ?? 1.95, b.ml ?? 1.95), hr: a.hr ?? b.hr }; }
/* 待つ所（着いたら入れ替わる）と、ゆずって立つ所 */
const tomaru = d => { const q = S.seq.hito.map(n => N[n].d).find(x => x >= d - .05); return q - d < 5 ? q : d; };   /* d から先で、はじめて立ち止まる地点 */
function spot(i, t) { const key = innerWidth + 'x' + innerHeight; if (AU.sz !== key) { AU.sz = key; AU.pt = {}; } return AU.pt[(t ? 't' : 'w') + i] ||= (() => { const tall = innerWidth < innerHeight, D = tall ? 2.85 : innerHeight < 521 ? 4.1 : 3.2, s = MI[i], h = t && s.hen, q = mitiAt(h ? h[0] : t ? tomaru(MI[i + 1].d) + D + .6 : s.d + D + 1), L0 = tall ? .24 : Math.min(q.ml, .27 * tans()[0] * D) * .8, L = h ? (tall ? h[1] * .38 : h[1]) : t && q.hr != null ? q.hr * (tall ? .6 : 1) /* せまい道で、見送る子が次の子と重ならない側（nodes.json の hr） */ : Math.min(q.ml, L0 + (t ? (tall ? .62 : .85) : tall ? -.5 : -.6)), c = Math.cos(q.y), n = Math.sin(q.y); return [q.p[0] + c * L, q.p[1] + n * L, q.z]; })(); }
const MQ = MI && { i: 0, k: MI.map(s => s.k), w: i => nai(i, 0) ? TOI : spot(i, 0), t: i => nai(i, 1) ? TOI : spot(i, 1), hen: i => !!MI[i].hen, fuku: i => MI[i].a || 'tatsu' };
/* 機械としての姿のわきを通る時だけ、ひとこと。ほかの言葉は dogu_3.js の hitokoto */
const annaiOn = () => !!S.kan?.issho?.length && S.kan.issho[0] === S.kan.moto;   /* 案内の世界が重なっている間だけ、案内が話す */
function hanasu() { const i = AO?.gi?.(); if (i == null || body !== 'hito' || !annaiOn()) return; if (i !== AU.gi) { AU.gi = i; AU.gt = performance.now(); if (i !== undefined && AU.said.go) tou_(null); AU.said.go = 1; } for (const j of [i - 1]) if (MI[j]?.hen) { const h = AO.hen(j); if (h >= 1 && !AO.tag && !AU.said['h' + j]) { AU.said['h' + j] = 1; AO.hen(j, MI[j].hen[2]); setTimeout(() => AO.hen(j, null), 6000); } } }
/* ---------- こま ---------- */
const PACE = { hito: 1.1, ko: 1.1, inu: 1.4 };   /* 歩く速さ（毎秒 m） */
let last = 0, W = 0, H = 0, fov = 1; 
/* 炎：こびっとが掲げる灯り（AO.hi＝場所と揺らぎ。揺らぎは 1 秒に 3 回より少なく、±6%）。強さは、押してから 0.8 秒で満ちる。灯りは、指した所（その先の物まで）へ少し強く向く */

function size() { let r = Math.min(devicePixelRatio || 1, SMALL ? 2 : 1.75) * (S.q || 1); W = Math.round(innerWidth * r); H = Math.round(innerHeight * r); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); dirty = 2; }
function tans() { const a = W / H, ty = a > 1 ? Math.tan(.52) : Math.tan(.62); return [ty * a, ty]; }
function rot() { const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch); return [cy, sy, 0, -sy * cp, cy * cp, sp, sy * sp, -cy * sp, cp]; }
function ray(x, y) { const t = tans(), m = rot(), a = (x / innerWidth * 2 - 1) * t[0], b = (1 - y / innerHeight * 2) * t[1]; const r = [m[0] * a + m[3] + m[6] * b, m[1] * a + m[4] + m[7] * b, m[2] * a + m[5] + m[8] * b], l = Math.hypot(...r); return r.map(q => q / l); }
function pick(x, y) { if (!cur?.px) return null; const r = ray(x, y), a = Math.atan2(-r[0], r[1]) - N[curN].yaw, u = ((.5 - a / (2 * Math.PI)) % 1 + 1) % 1, w = .5 - Math.asin(r[2]) / Math.PI, P = cur.px, q = (Math.min(P.height - 1, w * P.height | 0) * P.width + (u * P.width | 0)) * 4, e = (P.data[q] * 256 + P.data[q + 1]) / 65534; return { d: e > 1 ? 1e4 : .005 * Math.exp(e * 11.28978), c: Math.round(P.data[q + 2] / 16), r }; }
let slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); if (last && S.tr) slow = now - last > 30 ? slow + 1 : Math.max(0, slow - .3); last = now; if (slow > 24 && (S.q || 1) > .6) { S.q = (S.q || 1) * .82; slow = 0; size(); }
  if (!cur?.t || S.rest) return; let live = false;
  if (S.tr) { const t = S.tr, L = t.len, goal = PACE[body] ? PACE[body] / L : body === 'tobi' ? .67 : .87; if (!S.v) S.v = goal * (PACE[body] ? .5 : .35); const rem = 1 - t.k, brake = S.hold === t.dir && nth(t.j + t.dir, t.dir) ? goal : Math.min(goal, PACE[body] ? .45 / L + rem * 1.6 : .18 + rem * 2.2); S.v += (brake - S.v) * Math.min(1, dt * (PACE[body] && brake > S.v ? 2 : 7)); if (t.jump) S.v = 1 / .72; else if (t.hn) S.v = 1 / t.T; else if (S.to != null) S.v = Math.max(S.v, 4); t.k += S.v * dt * 1; if (S.fz != null) t.k = S.fz; if (t.k >= 1) finish(); live = true; } else S.v = 0;
  if (!drag && (Math.abs(S.vy) > 1e-4 || Math.abs(S.vp) > 1e-4)) { S.yaw += S.vy * dt; S.pitch += S.vp * dt; const f = Math.exp(-dt * 5); S.vy *= f; S.vp *= f; live = true; } S.pitch = Math.max(-1.35, Math.min(1.35, S.pitch)); if (S.aim != null) { let d = S.aim - S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); S.yaw += d * Math.min(1, dt * 4); if (Math.abs(d) < .004) S.aim = null; live = true; }
  if (keys.ArrowLeft || keys.a) { S.yaw += dt * 1.1; live = true; } if (keys.ArrowRight || keys.d) { S.yaw -= dt * 1.1; live = true; }
  { const p = N[curN], q = S.tr ? N[nxtN] : p, v = (p.pit || 0) + ((q.pit || 0) - (p.pit || 0)) * (S.tr ? S.tr.k : 0); if (v !== (S.pb || 0)) { S.pitch += v - (S.pb || 0); S.pb = v; live = true; } }   /* 川をのぞく地点（nodes.json の pit）では、視線を下げる */
  if (S.tr?.st) tsugu(); else if (S.tr && !S.tr.jump && (S.tr.hn || WD && (N[curN].wa || N[nxtN].wa))) { const k = Math.min(1, S.tr.k), m = S.tr.hn, y = !m ? k : m > .6 ? yuru(Math.min(1, k / .8)) : m < .4 ? 1 - yuru(Math.min(1, (1 - k) / .8)) : yuru(k); if (S.tr.y == null) S.tr.y = 0; S.tr.w ??= WD ? magari({ yaw: S.yaw - (S.yb || 0) }, N[nxtN]) : magari(N[curN], N[nxtN]); S.yaw += (y - S.tr.y) * S.tr.w; S.tr.y = y; }   /* x/74 の道は目の向きを回さないので、用水の所だけ、次の地点の向きへ合わせる */
  if (!S.tr?.st) { const p = N[curN], q = S.tr ? N[nxtN] : p, k = S.tr?.hn ? S.tr.y || 0 : S.tr?.k || 0, v = TATE() ? (p.yt || 0) * (1 - k) + (q.yt || 0) * k : 0; if (v !== (S.yb || 0)) { S.yaw += v - (S.yb || 0); S.yb = v; live = true; } }   /* 縦長の画面で、道と案内が入るように、向きをずらす地点（nodes.json の yt） */
  const au = michi(dt, N[curN], S.tr ? N[nxtN] : N[curN], S.tr ? S.tr.k : 0); if (au) live = true; kasaOld(S.tr ? S.tr.k : 0); const LAN = !!AU.old; if (MI) hanasu();
  /* 重ねる画：昔の並木 */
  let X = null, xx = 0, B0 = cur, X2 = null, B2 = nxt; if (LAN) { const e = C.get(curN + '_old'), e2 = S.tr ? C.get(nxtN + '_old') : e; if (e?.t && (!S.tr || (e.k && e2?.t && e2.k))) { X = e; X2 = e2; xk = Math.min(1, xk + dt * (AU.old ? 1.2 : 6)); xx = xk; if (xk < 1) live = true; } else xk = 0; }
  const a = N[curN], b = S.tr ? N[nxtN] : a, k = S.tr ? S.tr.k : 0, t = tans(), E = S.tr?.st ? ashimoto(a, b, k) : a.p.map((q, i) => q + (b.p[i] - q) * k); const sm = WD && seam(E, a, b), hf = sm && a.w !== b.w ? sm.near : null; if (S.tr && body !== 'tobi' && !RM) E[2] += Math.sin(k * Math.PI * 2 * Math.max(1, Math.round(S.tr.len / .56))) * .006;
  const R = rot(); gl.disable(gl.BLEND); S.last = sm; if (hf === 1) enter(b.w); if (sm) things(sm, E, dt); else if (WD) OB.m.clear(); if (WD) beyondDraw(sm, E, t, R);
  if (!S.tr && !WD && !narashi.z && S.frames > 50) narashi(a, E, t, R);
  if (S.tr) { if (WK.sz !== W + 'x' + H) wkSize(); gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); const dog = 1 + 2.4 * KS.inu; const go = (p, q, x, y, f) => { const o = f > .5 ? y : x.b || []; if (hf !== 1) wkDraw(WK.s[0], a, p, [x.t, y[0]?.t, f, o[0]?.f], E, t, R, dog); else wkOne(WK.s[0], sm.n2, E, t, R, dog, f === 0 && y.length === 0 && x.t === X?.t); if (hf !== 0) wkDraw(WK.s[1], b, q, [x.u, y[1]?.t, f, o[1]?.f], E, t, R, dog); else wkOne(WK.s[1], sm.n2, E, t, R, dog, f === 0 && y.length === 0 && x.t === X?.t); }, lan = LAN && X;
    if (S.tr.hn) { xx = 0; tokasu(a, b, k, [[cur, [B0.t, null, 0, B0.f]], [nxt, [B2.t, null, 0, B2.f]]], E, t, R, dog); } else { if (lan) { go(X, X2, { t: X.t, u: X2.t }, [], 0); gl.disable(gl.DEPTH_TEST); wkJoin(hf == null ? k : hf ? .88 : .12, 2); gl.useProgram(WK.w); gl.enable(gl.DEPTH_TEST); } go(cur, nxt, { t: B0.t, u: B2.t, b: [B0, B2] }, lan ? [] : [X, X2], lan ? 0 : xx); if (!lan) xx = 0; gl.disable(gl.DEPTH_TEST); wkJoin(hf == null ? k : hf ? .88 : .12, 3); } gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const j = WK.s[3]; put(0, j.c); put(1, j.c); put(2, j.z); put(3, j.z); put(4, lan && !S.tr.hn ? WK.s[2].c : j.c); }
  else { put(0, B0.t); put(1, B0.t); put(2, cur.d); put(3, cur.d); put(4, (X || cur).t); }
  if (AU.old && X && !sm && !S.tr?.hn && xx > .98 && AU.saki[0] > 50 && AU.saki[1] < -1.89 && AU.saki[2] > .6) { const z = S.tr ? WK.s[2].z : X.d; if (z) { put(2, z); put(3, z); put(0, S.tr ? WK.s[2].c : X.t); } }   /* 昔の町の中では、昔の画と距離で感じる */
  if (sm) { beyondBind(sm, X); maskDraw(sm, R, t, a.yaw); }
  kasa(dt, now, a, b, k, E); KE.kumu(W, H, KS.iru(MI ? AU.d : 0)); shiki(); const ka_ = KE.mae(U, KS, W, H); if (KS.g) gl.uniform4f(U.KJ_g, ...KS.g); gl.uniform4f(U.JM, E[0], E[1], E[2], KS.g ? (S.jm ?? JMK) * (1 - xx) : 0); gl.uniform1f(U.IH, KS.g ? (S.ih ?? IHK) * (1 - xx) : 0); gl.uniform1f(U.walk, S.tr ? 1 : 0); gl.uniformMatrix3fv(U.R, false, R); gl.uniform2f(U.tn, t[0], t[1]); gl.uniform2f(U.res, W, H); gl.uniform1f(U.yA, a.yaw); gl.uniform1f(U.k, k); gl.uniform1f(U.xk, xx); gl.uniform1f(U.time, now / 1000); gl.uniform4f(U.saki, ...AU.saki); if (WD) { edge(U, sm); }
  gl.drawArrays(gl.TRIANGLES, 0, 3); if (ka_) KE.ato(R, t, W, H, a.yaw, S.tr ? 1 : 0); aoi(now, dt, E, a, b, k, xx, t, sm); if (S.frames++ === 20) wkWarm();
}
/* 案内のこびっとは道の少し先を、同じ速さで歩く。種類は place.guide（無ければ、黄色い雨がっぱの子） */
const MATI = (location.pathname.match(/\/x\/(\d+)\//) || [])[1], tsukuru = () => make(gl, base, COLOR, { guide: PL.guide, no: MATI }), KO = kotoba(cv);
/* 案内のこびっとが、ひとこと問う */
let kT = 0; function tou_(l, ms) { if (!AO) return; clearTimeout(kT); AO.tag = l; if (l) kT = setTimeout(() => { AO.tag = null; }, ms); }
const SA0 = [[8, 11.1, 130], [11, 29.9, 169.4], [14.5, 18.3, 220.8], [15.83, 6.3, 234.9]], TI0 = [[8, .98, .90, .82], [11, .97, .95, .92], [14.5, .98, .92, .84], [15.83, .92, .76, .62]]; let SUNA = PL.suna || SA0, TINT = PL.tint || TI0;
function toki() { SUNT = PL.sunt || SUN0; SUNA = PL.suna || SA0; TINT = PL.tint || TI0; }   // 町ごとの時刻・日の向き・光の色（x/74 で町に入ったとき）
const at = (L, v) => { let i = 0; while (i < L.length - 2 && v > L[i + 1][0]) i++; const f = Math.max(0, Math.min(1, (v - L[i][0]) / (L[i + 1][0] - L[i][0]))); return L[i].slice(1).map((q, j) => q + (L[i + 1][j + 1] - q) * f); };
/* 下り坂では、少し先を歩く。足もとが画面の下（道具の列）に沈まない */
function kudari(D, h, z) { if (!MI || body !== 'hito') return D; return D * Math.min(1.8, 1 + Math.max(0, z - h - mitiAt(AU.d).z - .12) / h * 1.4); }
/* 町を歩く、大勢のこびっと（mure_3.js?v=103c）。はじめの画が出て、案内が歩きだしたあとに、裏で読む */
let MU = null; function mureYomu() { if (MU !== null) return; MU = false; import('./mure_3.js?v=103c').then(m => m.mure(gl, base, COLOR, { hyo: WD ? '' : dbase + 'mure.bin?v=102b', no: WD ? () => NO(WD.at[S.w].ph) || '74' : MATI, N: WD ? null : N, mi: () => MI ? MI.map((q, i) => ({ k: q.k, A: mitiAt(q.d).p, B: MI[i + 1] ? mitiAt(MI[i + 1].d).p : null })) : [] })).then(m => { if (S.araware != null) m.araware(mureStep.a = S.araware); MU = S.mure = m; gl.useProgram(prog); }).catch(e => console.warn('mure', e)); }
/* 色のない世界（返ってくる声・灯りの夕暮れなど）では、こびっとの影の青みも、同じだけ抜く */
function kageIro(L) { let w = 0; for (const [f, y, h, r] of S.kb?.ima || []) w = Math.max(w, ({ 3: .7, 5: .74, 9: .4, 10: .4, 11: .4, 13: 1 }[f] || 0) * y * h * kagi(r, .7, 2.1)); if (!L || L.length < 7 || w < .01) return L; const o = [...L]; for (const i of L.length > 19 ? [4, L.length / 2 + 4] : [4]) { const l = o[i] * .3 + o[i + 1] * .59 + o[i + 2] * .11; for (let j = i; j < i + 3; j++) o[j] += (l - o[j]) * w; } return o; }
/* その場所の向きに見えている景色までの距離（いまの地点の画から）。見えている割合を数える */
function fukasa(x, y, z) { const near = S.tr && S.tr.k > (S.tr.hn || .5) && nxt?.px, G = near ? nxt : cur, n = near ? N[nxtN] : N[curN], p = G?.px; if (!p) return null; const a = x - n.p[0], b = y - n.p[1], c = z - n.p[2], l = Math.hypot(a, b, c) || 1, u = ((.5 - (Math.atan2(-a, b) - n.yaw) / (2 * Math.PI)) % 1 + 1) % 1, v = .5 - Math.asin(c / l) / Math.PI, i = (Math.min(p.height - 1, v * p.height | 0) * p.width + (u * p.width | 0)) * 4, e = (p.data[i] * 256 + p.data[i + 1]) / 65534; /* 地点からの距離を、いまの目からの距離に直す */ return e > 1 ? 1e4 : .005 * Math.exp(e * 11.28978) / l * Math.hypot(x - fukasa.E[0], y - fukasa.E[1], z - fukasa.E[2]); }
function mureStep(q, a, xx) { if (!MU) { if (S.frames > 6 && AO.ok) mureYomu(); return false; } if (S.araware != null && S.araware !== mureStep.a) MU.araware(mureStep.a = S.araware); q.wa = (S.tr && S.tr.k > (S.tr.hn || .5) ? N[nxtN] : N[curN])?.wa || 0; q.nami = mureStep.n; q.ut = S.tr?.hn ? kagi(Math.abs(S.tr.k - S.tr.hn) * S.tr.T, .25, .75) : 1; /* 離れた場所を道の先につないだ所（nodes.json の wa） */ const o = AU.old && xx > .5 && C.get(curN + '_old'); q.old = o ? S.tr ? WK.s[2].z : o.d : null; q.saki = AU.old && AU.saki[3] ? AU.saki.slice(0, 2) : [99, -9]; q.annai = AO.hito?.(); q.hoka = AO.hoka?.() || []; q.dpr = W / innerWidth; q.damaru = q.kuchi || q.walk || !!AO.tag; q.fuka = fukasa; fukasa.E = q.E; q.rm = RM; q.wz = S.tr ? WK.s[3].z : null; q.D = cur.d; q.Dy = a.yaw; q.dg = aP ? Math.hypot(aP[0] - q.E[0], aP[1] - q.E[1]) : 0; const Y = []; for (const h of q.hoka) if (h.P) Y.push([h.P[0], h.P[1], .42]); q.yoke = Y; q.kz = PL.mure || 1; if (S.frames % 6 === 0 || !mureStep.h) { const L = [...document.querySelectorAll('[data-yoke],#cam,#walk button,#koto p,#hint:not(.off),#fr:not([hidden]),#dogu .fu:not(.kakure)')].map(e => e.getBoundingClientRect()).filter(r => r.width > 9 && r.bottom > 0 && r.top < innerHeight).map(r => [r.left - 8, r.top - 6, r.right + 8, r.bottom + 6]), f = aP && !document.querySelector('#koto p')?.offsetWidth && AO.V?.find(v => v.me); if (f) { const m = innerWidth < 761; L.push(m ? [f.x - 190, f.y - 130, f.x, f.y - 46] : [f.x, f.y - 104, f.x + 230, f.y - 14]); } mureStep.h = L; { const r = [...document.querySelectorAll('#dogu .fu:not(.kakure),#mina')].map(e => e.getBoundingClientRect()).filter(r => r.width > 9); mureStep.n = r.length ? [Math.min(...r.map(r => r.left)), Math.min(...r.map(r => r.top)), Math.max(...r.map(r => r.right)), Math.max(...r.map(r => r.bottom))] : null; } mureStep.m = [...document.querySelectorAll('#koto.on p,#hint:not(.off)')].map(e => e.getBoundingClientRect()).filter(r => r.width > 9); } q.hako = mureStep.h; q.moji = mureStep.m; if (WD) { const hy = w => { const u = w.base + (w.mure === 0 ? 'yuka' : 'mure.bin?v=102b'); if (w.mure === 0) MU.yuka(u, w.L.hito.map(n => { const o = N[n]; return [o.p0[0], o.p0[1], o.p0[2] - o.h]; })); return u; }, w = WD.at[S.w]; if (!w?.L) return false;
    for (const d of [1, -1]) { const p = WD.at[side(S.w, d)]; if (p?.L) MU.junbi(hy(p), p.mure === 0 ? null : NO(p.ph)); } w.o ||= [0, 0, 0]; if (!MU.kae(hy(w), w.th || 0, w.o, w.mure === 0 ? null : NO(w.ph))) return false; } MU.step(q); mureStep.t = cur.t; mureStep.d = cur.d; return true; }
function aoi(now, dt, E, a, b, k, xx, t, sm) {
  if (!AO || body === 'tobi' || body === 'shiju') return; if (S.tr?.hn) k = S.tr.y;   /* 離れた場所へ移る時、案内は目の向きと一緒に回る */ let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const y0 = a.yaw + dy * k + (a.gy || 0) * (1 - k) + (b.gy || 0) * k, tall = innerWidth < innerHeight, D = body === 'inu' ? 2.3 : body === 'ko' ? 3 : Math.min(kudari(tall ? 2.85 : innerHeight < 521 ? 4.1 : 3.2, a.h, E[2]), (a.gd || 9) * (1 - k) + (b.gd || 9) * k), wL = S.tr && body !== 'tobi' ? Math.min(1, S.v * S.tr.len / 2) * (S.hold === S.tr.dir && nth(S.tr.j + S.tr.dir, S.tr.dir) ? 1 : Math.min(1, (1 - S.tr.k) * S.tr.len / 2)) : 0, fr = .27, ML = (a.ml ?? 1.95) * (1 - k) + (b.ml ?? 1.95) * k, L = tall ? Math.min(ML, .24) : Math.min(ML, fr * t[0] * D) * (1 - .24 * (aW += (wL - aW) * Math.min(1, dt * 3))), rel = Math.atan2(Math.sin(S.yaw - y0), Math.cos(S.yaw - y0));
  if (S.tr && Math.abs(rel) < 1.1) { const m = Math.atan(L / D) + rel - aY, u = m - Math.max(Math.atan(.05 * t[0]), Math.min(Math.atan(Math.max(.50, fr + .02) * t[0]), m)); aY += Math.max(-.9 * dt, Math.min(.9 * dt, u * Math.min(1, dt * 3))); } else if (S.tr) aY *= Math.exp(-dt);
  if (ML < 1.949) { const r = Math.atan(L / D), q = Math.asin(Math.min(1, ML / Math.hypot(D, L))); aY = Math.max(r - q, Math.min(r + q, aY)); } /* せまい所（桟橋など）では、横を向いて歩いても道の幅から出ない */
  const y = y0 + aY, fw = [-Math.sin(y), Math.cos(y)], rg = [fw[1], -fw[0]], z = (a.p[2] - a.h) * (1 - k) + (b.p[2] - b.h) * k;
  const g = [E[0] + fw[0] * D + rg[0] * L, E[1] + fw[1] * D + rg[1] * L, z + (a.az ?? .02) * (1 - k) + (b.az ?? .02) * k]; const mv = aP ? Math.hypot(g[0] - aP[0], g[1] - aP[1]) : 0; if (mv > 12 || S.tr?.tobu) aP = null; aSp += ((aP ? mv / Math.max(dt, .004) : 0) - aSp) * Math.min(1, dt * 8); aP = g;
  if (S.tr?.hn) k = S.tr.k; const v = [g[0] - E[0], g[1] - E[1]], l = Math.hypot(...v), rt = [v[1] / l, -v[0] / l, 0], h = HIRU(), sn = at(SUNA, h), az = sn[1] * Math.PI / 180, len = Math.min(3.2, 1 / Math.tan(sn[0] * Math.PI / 180)), lit = WD ? stand(sm, fw, D, L, dt, h, k, [-Math.sin(az) * len, -Math.cos(az) * len]) : { sun: [-Math.sin(az) * len, -Math.cos(az) * len], li: hikari(N, SUNT, h, curN, S.tr ? nxtN : '', k) };
  /* 日なたと日かげを読む画（いま見えている景色の画）と、足もとの高さ */
  const T0 = cur, T1 = S.tr ? nxt : T0, near = S.tr && k > (S.tr.hn || .5) && nxt?.px, G = near ? nxt : cur, gn = near ? b : a;
  const st_ = { T: { a: T0.t, b: T1.t, p: a.p, q: b.p, y: a.yaw, z: b.yaw, k }, N, px: n => C.get(n)?.px, gz: (x, y, z) => jimen(G.px, gn.p, gn.yaw, x, y, z), hito: false, ar: D => MU ? MU.arD(D, 1) : S.araware == null || S.araware >= 1 ? 1 : 0, kuchi: !say.f.hidden || !hint.classList.contains('off') && !(now - S.t0 > 16000 && hint.classList.add('off')), E, R: rot(), tn: t, A: g, dt, walk: !!S.tr, sun: lit.sun, mi: MI && body === 'hito' ? (MQ.i = AU.i, MQ) : null, shade: .36, tint: at(TINT, h).map((v, i) => v * (AU.old && C.get(curN + '_old') ? 1 + [.10, 0, -.16][i] * xx : 1)), li: kageIro(lit.li), extra: u => { gl.uniform4f(u.saki, ...AU.saki); gl.uniform2f(u.res, W, H); gl.uniform1f(u.xk, xx); KS.set(gl, u); } }; const mu = mureStep(st_, a, xx); if (mu) MU.draw(0); if (HN2) for (const p of AO.hoka?.() || []) if (nai(p.i, p.i > AU.i ? 0 : 1) !== p.P[0] > 5e4) p.P = null;
  if (S.tr?.tobu) { S.tr.tobu = 0; const K = AO.hito?.(), y = K?.yaw; AO.draw({ ...st_, A: [...TOI], ar: () => 0 }); AO.draw({ ...st_, ar: () => 0 }); if (K) K.o.yaw = y + S.tr.W; }   /* 向きが移ったこまで、案内も同じだけ移す（見た目は動かない） */
  AO.draw(st_); if (mu) MU.draw(1); KO(S.araware < 1 || !annaiOn() ? [] : AO.V);
}
/* ---------- 世界をつなぐ（x/74 だけ） ---------- */
/* 空の色の表：いまの世界の遠い物が消えたあとに見える空は、同じ向きの空の色から始める */
const SKY = { t: null, k: null }, MK = { u: {}, p: null, t: null, f: null, sz: '' };
function maskDraw(sm, R, t, y) { const w = Math.ceil(W / 2), h = Math.ceil(H / 2), u = MK.u; if (MK.sz !== w + 'x' + h) { if (MK.t) { gl.deleteTexture(MK.t); gl.deleteFramebuffer(MK.f); } MK.t = plain(w, h, gl.LINEAR); MK.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, MK.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, MK.t, 0); MK.sz = w + 'x' + h; }
  put(7, null); gl.useProgram(MK.p); gl.bindFramebuffer(gl.FRAMEBUFFER, MK.f); gl.viewport(0, 0, w, h); gl.uniform1f(u.walk, S.tr ? 1 : 0); gl.uniformMatrix3fv(u.R, false, R); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.res, W, H); gl.uniform1f(u.yA, y); edge(u, sm); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); put(7, MK.t); }
const SKR = [.01, 2, 2, 1, 12, 12, 12, 12, 3, 5, 20, 20], SKB = (() => { const F = SKR.map(() => new Float32Array(512)); for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) { const p = (y + .5) / 32 * Math.PI, a = (x + .5) / 16 * Math.PI, X = Math.sin(p) * Math.cos(a), Y = Math.sin(p) * Math.sin(a), Z = Math.cos(p); [1, X, Y, Z, X * Y, X * Z, Y * Z, X * X - Y * Y, 3 * Z * Z - 1, Z * (5 * Z * Z - 3), X * (5 * Z * Z - 1), Y * (5 * Z * Z - 1)].forEach((v, i) => { F[i][y * 32 + x] = v; }); } return F; })();
function skyOf(b, px) { if (!px) return null; const w = 128, h = 64, J = SKR.length, g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0, w, h); const P = g.getImageData(0, 0, w, h).data, o = new Float32Array(32 * 16 * 4), A = [], sky = (x, y) => { const k = (Math.min(px.height - 1, (y + .5) / h * px.height | 0) * px.width + ((x + w + .5) % w / w * px.width | 0)) * 4; return px.data[k] === 255 && px.data[k + 1] === 255; };
  for (let y = 0; y < 32; y++) for (let x = y & 1; x < w; x += 2) if (sky(x, y) && sky(x - 1, y) && sky(x + 1, y) && sky(x, y + 1)) A.push((y >> 1) * 32 + (x >> 2), (y * w + x) * 4); if (A.length < 48) return null;
  /* 見えている空だけから、なめらかな曲面で色をあてはめる（枝の暗さは、はずす）。ふさがれた所も、まわりの空からつながる */
  const v = new Float64Array(J), W_ = J + 3, K = new Float64Array(J * 3); for (let t = 0; t < 4; t++) { const M = new Float64Array(J * W_); for (let i = 0; i < J; i++) M[i * W_ + i] = SKR[i];
    for (let q = 0; q < A.length; q += 2) { const p = A[q + 1]; let e = 0; for (let i = 0; i < J; i++) { v[i] = SKB[i][A[q]]; e -= v[i] * (.3 * K[i * 3] + .59 * K[i * 3 + 1] + .11 * K[i * 3 + 2]); } if (t && e + .3 * P[p] + .59 * P[p + 1] + .11 * P[p + 2] < 3 - 4 * (4 - t)) continue; for (let i = 0; i < J; i++) { for (let j = 0; j < J; j++) M[i * W_ + j] += v[i] * v[j]; for (let c = 0; c < 3; c++) M[i * W_ + J + c] += v[i] * P[p + c]; } }
    for (let i = 0; i < J; i++) for (let r = 0; r < J; r++) if (r !== i) { const f = M[r * W_ + i] / M[i * W_ + i]; for (let j = i; j < W_; j++) M[r * W_ + j] -= f * M[i * W_ + j]; } for (let i = 0; i < J; i++) for (let c = 0; c < 3; c++) K[i * 3 + c] = M[i * W_ + J + c] / M[i * W_ + i]; }
  for (let i = 0; i < 512; i++) { for (let c = 0; c < 3; c++) { let m = 0; for (let j = 0; j < J; j++) m += K[j * 3 + c] * SKB[j][i]; o[i * 4 + c] = Math.max(0, Math.min(255, m)); } o[i * 4 + 3] = 1; }
  return o; }
/* 場所の表を読む。画がまだない場所は、道に入れない */
async function place(i) { const p = WD.at[i]; if (p.L) return p; const u = new URL(p.ph, document.baseURI).href, M = await yomu(u + 'nodes.json?v=103n', 'json'); p.base = u; p.all = []; p.L = { hito: [], ko: [], inu: [], shiju: [], tobi: [] };
  for (const n in M) { const q = p.k + ':' + n, m = n.match(/^([a-z]+)_(\d+)$/); N[q] = { ...M[n], w: i, u: u + 'n/' + n, p0: M[n].p, y0: M[n].yaw }; p.all.push(q); if (m && p.L[m[1]]) p.L[m[1]].push(q); } for (const b in p.L) p.L[b].sort((a, b) => N[a].d - N[b].d); return p; }
/* 読めた場所を、並びの順に一本の道にする */
function weave() { const on = WD.at.map((p, i) => p.L?.hito.length > 1 ? i : -1).filter(i => i >= 0); S.pl = on; S.ring = !!WD.ring && on.length > 2; for (const b of ['hito', 'ko', 'inu', 'shiju']) S.seq[b] = on.flatMap(i => WD.at[i].L[b]);
  if (curN) { if (seq(body).includes(curN)) S.i = seq(body).indexOf(curN); if (S.tr) S.tr.j = seq(body).indexOf(nxtN); if (!S.tr?.jump) tie(N[curN].w); ends(); } marks(); }
/* 場所の始まりの地点（place.start）。となりから歩いて入る時も、名前を押した時も、ここに着く。そこから戻ると、並びの前の道へ続く */
const first = (w, b = body) => { const p = WD.at[w], q = N[p.k + ':' + p.place?.start], L = p.L[b]; return q && L?.length ? Math.max(0, L.findIndex(n => N[n].d > q.d - .1)) : 0; };
const side = (w, d) => { const i = S.pl.indexOf(w) + d, n = S.pl.length; return S.ring ? S.pl[(i + n) % n] : S.pl[i]; };
/* 場所 w を、角 th だけ回して o へ置く */
function pose(w, th, o) { const p = WD.at[w], c = Math.cos(th), s = Math.sin(th); p.th = th; p.o = o; for (const n of p.all) { const q = N[n], [x, y, z] = q.p0; q.p = [c * x - s * y + o[0], s * x + c * y + o[1], z + o[2]]; q.yaw = q.y0 + th; } }
/* となり合う場所を、GAP m あけて、道の向きと地面の高さをそろえてつなぐ。いまいる場所 w は動かさない */
const GAP = 3.6, SEE = 22.5, SH = .7;
function tie(w) { for (const d of [1, -1]) { const v = side(w, d); if (v == null || v === w) continue; const GP = WD.at[d > 0 ? w : v].gap || GAP; const A = WD.at[d > 0 ? w : v].L.hito, B = WD.at[d > 0 ? v : w].L.hito, k0 = d > 0 ? first(v, 'hito') : 0, [l0, l1] = A.slice(-2).map(n => N[n]), [f0, f1] = B.slice(k0, k0 + 2).map(n => N[n]);
    const way = (a, b, k) => { const x = b[k][0] - a[k][0], y = b[k][1] - a[k][1], l = Math.hypot(x, y); return [Math.atan2(-x, y), Math.max(-.12, Math.min(.12, (b[k][2] - b.h - a[k][2] + a.h) / l))]; }, [ta, sa] = way(l0, l1, d > 0 ? 'p' : 'p0'), [tb, sb] = way(f0, f1, d > 0 ? 'p0' : 'p'), up = (sa + sb) * GP / 2;
    const turn = (p, th) => [Math.cos(th) * p[0] - Math.sin(th) * p[1], Math.sin(th) * p[0] + Math.cos(th) * p[1]], y = d > 0 ? ta : tb, n = [-Math.sin(y), Math.cos(y)];
    if (d > 0) { const th = ta - tb, q = turn(f0.p0, th); pose(v, th, [l1.p[0] + n[0] * GP - q[0], l1.p[1] + n[1] * GP - q[1], l1.p[2] - l1.h + up - (f0.p0[2] - f0.h)]); }
    else { const th = tb - ta, q = turn(l1.p0, th); pose(v, th, [f0.p[0] - n[0] * GP - q[0], f0.p[1] - n[1] * GP - q[1], f0.p[2] - f0.h - up - (l1.p0[2] - l1.h)]); }
    const span = L => Math.hypot(...[0, 1].map(i => N[L.at(-1)].p0[i] - N[L[0]].p0[i])); WD.at[d > 0 ? w : v].gate = { m: [0, 1].map(i => l1.p[i] + (f0.p[i] - l1.p[i]) * SH).concat(l1.p[2] - l1.h + (f0.p[2] - f0.h - l1.p[2] + l1.h) * SH), n, st: k0 > 0, r: Math.min(WD.at[d > 0 ? w : v].hiraku || SEE /* hiraku＝次の町を見せはじめる近さ。空の広い所で、遠くの高い建物が切れて見えないように */, (span(A) + GP) / 2 - .8, (span(B) + GP) / 2 - .8) }; } }
/* 境目の向こうに見せる地点（近くに境目がなければ ''）。早めに読んでおく */
function gates() { const w = N[curN].w, h = WD.at[w].place?.wa ? N[S.tr?.hn && S.tr.k > S.tr.hn ? nxtN : curN].wa ? 1 : -1 : 0;   /* 離れた場所は地図の上で参道と重なるので、次の町への境目は用水の側、前の町への境目は参道の側でだけ開く */
  return [1, -1].map(d => { if (h && d !== h || h > 0 && N[S.tr?.hn && S.tr.k > S.tr.hn ? nxtN : curN].wa < N[WD.at[w].L.hito.at(-1)].wa) return null;   /* 離れた所がいくつもある町では、いちばん先の所でだけ */ const v = side(w, d), g = v == null || v === w ? null : WD.at[d > 0 ? w : v].gate; return g && { g, v, d }; }).filter(Boolean); }
const edgeOf = (v, d) => { const L = WD.at[v].L, b = L[body]?.length ? body : 'hito'; return L[b].at(d > 0 ? first(v, b) : -1); };
const next2 = n => { const w = N[n].w, L = WD.at[w].L, c = L[body]?.includes(n) ? body : 'hito', b = L[c], i = b.indexOf(n); return b[i && i !== first(w, c) ? i - 1 : i + 1] || ''; };
function beyond() { if (body === 'tobi') return ''; let o = ''; for (const { g, v, d } of gates()) { const p = N[curN].p, r = Math.abs((g.m[0] - p[0]) * g.n[0] + (g.m[1] - p[1]) * g.n[1]), n = edgeOf(v, d); if (r < g.r + 11) want(n, r < g.r + 1 && !SMALL ? 'M' : 'S'); if (r < g.r + 1) { o = n; if (SMALL) want(n, 'M'); want(next2(n), 'S'); } } return o; }
/* いまの目の位置から見た境目：s＝奥行き・c＝横へのすぼまり・q＝遠さ（0〜1）・near＝いまの世界は a と b のどちらか・f＝向こうの地点 */
function seam(E, a, b) { if (body === 'tobi' || S.pl.length < 2) return null; const J = S.tr?.jump; let r, g, f, near;
  if (J) { g = J; r = (g.q0 - (g.q0 + 1) * S.tr.k) * g.r; near = r > 0 ? 0 : 1; f = near ? curN : nxtN; }
  else { let o = null; for (const x of gates()) { const q = (x.g.m[0] - E[0]) * x.g.n[0] + (x.g.m[1] - E[1]) * x.g.n[1]; if (Math.abs(q) < x.g.r) o = { ...x, r: q }; } if (!o) return null; ({ r, g } = o); const w = N[curN].w, A = o.d > 0 ? w : o.v, B = o.d > 0 ? o.v : w, far = r > 0 ? B : A; near = a.w === far ? 1 : 0; f = S.tr && a.w !== b.w ? (near ? curN : nxtN) : edgeOf(far, r > 0 ? 1 : -1); }
  const e = C.get(f); if (!e?.t || !e.k) { want(f, 'S'); return null; } const u = r > 0 ? 1 : -1, q = Math.min(.9999, Math.abs(r) / g.r), s = J ? 7 * q / (1.004 - q * q) : 1.7 * Math.abs(r) / (1 - q * q), n = [g.n[0] * u, g.n[1] * u], dx = E[0] - g.m[0], dy = E[1] - g.m[1];
  const op = !J && WD.at[N[near ? nxtN : curN].w].sora === (r > 0 ? 'z' : 'a') ? 2 : !J && r > 0 && WD.at[N[near ? nxtN : curN].w].gap ? 1.2 : 1; return { s, op, st: g.st, c: 9 * (1 - Math.exp(-s / 9)) * (op > 1.5 ? .6 : 1), q, n, near, f, nn: near ? nxtN : curN, f2: next2(f), n2: next2(near ? nxtN : curN), o: [dx * g.n[0] + dy * g.n[1], dx * g.n[1] - dy * g.n[0], E[2] - g.m[2], u] }; }
const OB = { p: new Float32Array(64), w: new Float32Array(64), m: new Map(), k: '' };
function things(sm, E, dt) { const u = sm.o[3], f = N[sm.f].w, n = N[sm.nn].w, A0 = S.tr?.jump || sm.st ? 's' : 'a', L = S.tr?.jump ? [[f, A0]] : u > 0 ? [[n, 'z'], [f, A0]] : [[f, 'z'], [n, A0]], M = new Map(); OB.p.fill(0); OB.w.fill(0); let i = 0, k = '';
  for (const [w, e] of L) { const p = WD.at[w], c = Math.cos(p.th || 0), s = Math.sin(p.th || 0), o = p.o || [0, 0, 0], at = (x, y) => { const a = c * x - s * y + o[0] - E[0], b = s * x + c * y + o[1] - E[1]; return [a * sm.n[0] + b * sm.n[1], a * sm.n[1] - b * sm.n[0]]; };
    (p.mono?.[e] || e === 's' && p.mono?.a || []).forEach((q, j) => { if (i > 15) return; const v = at(q[0], q[1]), g = at(q[4], q[5]), d = g[0] - sm.s - (Math.sqrt(g[1] * g[1] + 5) - 2.236) * sm.c, id = w + e + j, z = OB.m.get(id), t = z && Math.abs(d) < .15 ? z[1] : d > 0 ? 1 : 0, x = z ? z[0] + Math.max(-dt * 4, Math.min(dt * 4, t - z[0])) : t; M.set(id, [x, t]); OB.p.set([v[0], v[1], q[2], q[3]], i * 4); OB.w[i * 4] = x; OB.w[i * 4 + 1] = w === f ? 1 : 0; k += x.toFixed(2); i++; }); }
  OB.m = M; OB.k = k; }
function thing(u) { if (u.ob) { gl.uniform4fv(u.ob, OB.p); gl.uniform4fv(u.ow, OB.w); } }
function edge(u, sm) { if (u === WK.u) WK.sm = sm; gl.uniform4f(u.sm, sm ? sm.s : 0, sm ? sm.c : 0, sm ? sm.q : 0, sm ? sm.op : 0); if (sm) { gl.uniform2f(u.sn, sm.n[0], sm.n[1]); gl.uniform4f(u.so, ...sm.o); thing(u); } }
/* 地点 n の景色を、いまの道具の時刻・昔で描く。読めていなければ、空のまま */
function wkOne(s, n, E, t, R, dog, old, soft) { const q = old ? n + '_old' : n, e = n && C.get(q); if (!e?.k || !e.t) { wkVoid(s); return false; } wkDraw(s, N[q], e, [e.t, undefined, 0, e.f], E, t, R, dog); return true; }
function wkVoid(s) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
/* 向こうの世界を、境目より奥だけ描いておく。何も動いていなければ、前のこまの絵を使う */
let bdK = [];
let bdO = null;
function beyondDraw(sm, E, t, R) { if (!sm) { bdK = []; return; } if (WK.sz !== W + 'x' + H) wkSize(); const e = C.get(sm.f), e2 = C.get(sm.f2);
  const K = [sm.f, e.t, e2?.k && e2.t, ...E, S.yaw, S.pitch, W, H, sm.s, sm.c, OB.k]; if (K.length === bdK.length && K.every((v, i) => v === bdK[i])) return; bdK = K;
  const dog = 1, go = (n, a, b) => { gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); edge(WK.u, sm); wkOne(WK.s[0], sm.f, E, t, R, dog, a, true); wkOne(WK.s[1], b ? sm.f2 : '', E, t, R, dog, a, true); gl.uniform4f(WK.u.sm, 0, 0, 0, 0); WK.sm = null; gl.disable(gl.DEPTH_TEST); wkJoin(.12, n); };
  go(4, false, true); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bdO = WK.s[4]; }
function beyondBind(sm, X) { const o = bdO, near = C.get(sm.nn); put(1, WK.s[4].c); put(3, WK.s[4].z); put(5, o.c); put(13, o.z); put(14, S.tr ? WK.s[2].z : X?.d || cur.d);
  const tab = (n, e) => { return [e?.sky, e?.sky, 0]; }, y1 = N[sm.nn].yaw, y2 = N[sm.f].yaw, k = [...tab(sm.nn, near), ...tab(sm.f, C.get(sm.f)), y1, y2]; put(15, SKY.t); if (SKY.k && k.every((v, i) => v === SKY.k[i])) return; SKY.k = k;
  const u = new Uint8Array(4096); [0, 1].forEach(h => { const [p, q, x] = k.slice(h * 3), sh = (h ? y2 : y1) / (2 * Math.PI) * 32; for (let y = 0; y < 16; y++) for (let i = 0; i < 32; i++) { const a = ((i + sh) % 32 + 32) % 32, i0 = a | 0, f = a - i0, i1 = (i0 + 1) % 32; for (let c = 0; c < 3; c++) { const g = T => T[(y * 32 + i0) * 4 + c] * (1 - f) + T[(y * 32 + i1) * 4 + c] * f; u[((h * 16 + y) * 32 + i) * 4 + c] = p && q && k[0] && k[3] ? g(p) + (g(q) - g(p)) * x : 128; } } }); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE, u); }
/* こびっとの光と影は、足もとの世界のものに 1 秒ほどで替わる */
const LP = { p: null, q: null, m: 1 };
function stand(sm, fw, D, L, dt, h, k, sun) { const a = N[curN], b = S.tr ? N[nxtN] : a, wn = sm ? (sm.near ? b : a).w : a.w, u = sm ? sm.n[0] * fw[0] + sm.n[1] * fw[1] : 0, t = sm && u * D - sm.s - (Math.hypot(L, 2.236) - 2.236) * sm.c > 0 ? N[sm.f].w : wn; if (LP.q == null) LP.q = LP.p = t; if (t !== LP.q) { LP.p = LP.q; LP.q = t; LP.m = 0; } LP.m = Math.min(1, LP.m + dt * 1.1);
  const li = w => { const n = [curN, S.tr ? nxtN : curN, sm?.f].filter(n => n && N[n].w === w); return S.tr && n[0] === curN && n[1] === nxtN ? hikari(N, SUNT, h, curN, nxtN, k) : hikari(N, SUNT, h, n[0] || curN, '', 0); }, di = w => { const c = Math.cos(WD.at[w].th || 0), s = Math.sin(WD.at[w].th || 0); return [c * sun[0] - s * sun[1], s * sun[0] + c * sun[1]]; }, m = LP.m * LP.m * (3 - 2 * LP.m), mix = (x, y) => x && y ? x.map((v, i) => v + (y[i] - v) * m) : y || x; return m >= 1 ? { sun: di(LP.q), li: li(LP.q) } : { sun: mix(di(LP.p), di(LP.q)), li: mix(li(LP.p), li(LP.q)) }; }
/* 足もとの世界が替わった：言葉・問い・手ざわり・音・名前 */
function enter(w) { if (S.w === w) return; S.w = w; const p = WD.at[w]; PL = p.place || {}; S.zn = false; toki(); ASK = PL.ask || ASK_; zone(); S.seq.tobi = p.L.tobi; marks(); tune(); }
/* 場所のなかの区切り（place.sub）：d が from より先に入ったら、言葉と問いと手ざわりを、そこのものに */
function zone(say_) { const p = WD ? WD.at[S.w].place || {} : window.__place || {}, z = N[curN].wa && p.wa || p.sub, v = !!z && N[curN].d >= z.from && z; if (v === (S.zn || false)) return; S.zn = v; PL = v ? { ...p, ...z } : p; toki(); ASK = PL.ask || ASK_; }
function arrive() { const w = N[curN].w; enter(w); tie(w); if (S.to != null) { const t = S.to; S.to = null; goTo(t); } }
function tune() { if (!ac) return; WD.at.forEach((p, i) => { if (i === S.w && !p.out) { p.out = ac.createGain(); p.out.gain.value = 0; p.out.connect(master); bed(p.place || {}, p.out, p.base); } p.out?.gain.setTargetAtTime(i === S.w ? 1 : 0, ac.currentTime, .45); }); }
/* 名前を押すと、その世界の境目が向こうから来て、足もとを通りぬける */
const door = w => { const L = WD.at[w].L.hito; return L[first(w, 'hito') || Math.min(1, L.length - 1)]; };
async function goTo(w) { const p = WD.at[w]; if (!p?.L || S.tr?.jump || (w === N[curN].w && !S.tr)) return; mark(w); S.hold = 0; if (S.tr) { S.to = w; return; } const n = door(w); S.yuki = n; const e = await want(n, 'S'); if (S.yuki === n) S.yuki = null; if (!e?.k || S.tr) { mark(S.w); return; } for (const k of kinds()) want(n + k, 'S');
  const y = S.yaw, f = [-Math.sin(y), Math.cos(y)], a = N[curN], th = y - N[n].y0, q = N[n].p0, g = 1.6; pose(w, th, [a.p[0] + f[0] * g - Math.cos(th) * q[0] + Math.sin(th) * q[1], a.p[1] + f[1] * g - Math.sin(th) * q[0] - Math.cos(th) * q[1], a.p[2] - a.h - (q[2] - N[n].h)]);
  const l = S.last, s = l && l.n[0] * f[0] + l.n[1] * f[1] > .5 ? l.s : 0, q0 = s ? (Math.sqrt(49 + 4.016 * s * s) - 7) / (2 * s) : 1;
  nxt = e; nxtN = n; S.tr = { j: seq('hito').indexOf(n), k: 0, dir: 1, len: g, jump: { m: [a.p[0] + f[0] * g / 2, a.p[1] + f[1] * g / 2, a.p[2] - a.h], n: f, r: g / 2, q0 } }; hint.classList.add('off'); }
/* 名前の列 */
function mark(w) { document.querySelectorAll('#ring button').forEach(b => b.setAttribute('aria-current', +b.dataset.w === w)); }
function marks() { const r = $('#ring'); if (!r) return; for (const i of S.pl || []) if (!r.querySelector(`[data-w="${i}"]`)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.w = i; b.textContent = WD.at[i].n; b.onclick = () => goTo(i); r.insertBefore(b, [...r.children].find(x => +x.dataset.w > i) || null); } mark(S.w); }
/* 触れた所：境目の向こうなら、向こうの世界の面を、目から少しずつ進んで探す */
/* ---------- 音 ---------- */
let ac, master, amb, on = false; const buf = {};
function audio() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); WD ? tune() : bed(PL, master, dbase); } ac.resume?.(); }
function bed(p, out, db) { for (const [n, g, lp] of p.amb || [['kaze', .5, 1], ['suzume', .22, 1]]) fetch((n.startsWith('./') ? db + 'snd/' + n.slice(2) : base + 'snd/' + n) + '.m4a').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.loop = true; v.gain.value = g; s.connect(v).connect(out); s.start(); }).catch(() => { }); }
function sound(v) { on = v; audio(); master.gain.linearRampToValueAtTime(v ? 1 : 0, ac.currentTime + .5); $('#snd').setAttribute('aria-pressed', v); }
S.oto = { ac: () => on && ac, out: () => { if (!S.otoG) { S.otoG = ac.createGain(); S.otoG.gain.value = .3; S.otoG.connect(master); } return S.otoG; } }; S.fuka = fukasa;   // 二人の音と響き（onga）が読む
function noise(len) { const k = 'n' + len; if (buf[k]) return buf[k]; const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return buf[k] = b; }
const ASHI = { hito: .5, ko: .42, inu: .25 };   /* 足音の間（秒）。自分の足音 */
const mae = () => window.__oto && !S.fumu, chakuru = () => false;   /* 島の音（oto.js）が板の響きを決まった時刻で鳴らすあいだは、こちらも同じ時刻で。S.fumu(秒, 強さ) を置いた頁では、足の着いた時に呼ぶ */
function foot() { if (!on || S.koko || chakuru()) return; const iv = mae() ? 0 : ASHI[body], T = iv ? S.tr.len / PACE[body] - .1 : 1.9; for (let t = .05; t < T; t += iv || .35) oto1(t, 1); }
S.koashi = m => { if (!on || S.koko) return; for (let i = 0; i < 6; i++) oto1(.03 + i * .15, .3 + .05 * i); };   /* 駆けてくる子の、小さな足音 */
function oto1(t, v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(1); f.type = 'bandpass'; const jari = MI && body === 'hito' && MI[AU.i].ashi === 'jari'; f.frequency.value = body === 'tobi' ? 3000 : jari ? 1500 + Math.random() * 900 : 420 + Math.random() * 160; f.Q.value = jari ? .45 : .7; const a = ac.currentTime + t; g.gain.setValueAtTime(0, a); if (jari) for (let i = 0; i < 9; i++) g.gain.linearRampToValueAtTime((i % 2 ? .02 : .06 + .06 * Math.random()) * v, a + .012 + i * .016); else g.gain.linearRampToValueAtTime(.09 * v, a + .012); g.gain.exponentialRampToValueAtTime(.001, a + (jari ? .2 : .15)); s.connect(f).connect(g).connect(master); s.start(a, Math.random() * .5, .24); }
function koe() { const go = (t, g0) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.frequency.setValueAtTime(7800, a); o.frequency.exponentialRampToValueAtTime(4300, a + .05); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(g0, a + .008); g.gain.exponentialRampToValueAtTime(.0005, a + .07); o.connect(g).connect(master); o.start(a); o.stop(a + .09); }; for (let i = 0; i < 3; i++) { go(i * .5, .16); go(i * .5 + .16, .03); } }
/* ---------- 言葉 ---------- */
const menu = $('#menu') || Object.assign(document.createElement('nav'), { hidden: true }), menuB = $('#menuB') || document.createElement('button');
const say = { f: $('#fr'), t: $('#sayT'), l: $('#sayL'), c: $('#ctl') }, hint = $('#hint'); let qT = 0;
/* 一行の言葉：事実 → しばらくして、外で確かめる問い */
const sweep = (e, ms) => { RM || e.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ms, easing: 'cubic-bezier(.22,.61,.36,1)' }); };
function L_(l, t, q) { clearTimeout(qT); if (tsugi) tsugi.hidden = true; if (t != null) say.t.textContent = t; const w = s => { if (say.l.textContent !== s) { say.l.replaceChildren(...(s ? s.split(/(?<=[。？]) /) : []).flatMap((x, i) => { const e = document.createElement('span'); e.append(...(L => { const m = s => s.replace(/[、。！？…「」 　]/g, '').length; if (L.length > 1 && m(L.at(-1)) < 3 && L.at(-2).length < 10) L.push(L.splice(-2).join('')); return L; })(x.split(/(?<=、)/)).map(c => Object.assign(document.createElement('span'), { textContent: c }))); return i ? [' ', e] : [e]; })); sweep(say.l, 320); } };   /* 折り返すときは、文の切れ目か読点で */
  w(l || q || ''); if (l && q) qT = setTimeout(() => w(q), 3600); say.f.hidden = !(l || q); }
/* 離れた地点へ運ぶときは、道に対する向きを保つ。世界の向きのままだと、道が曲がっている所で、案内や道の先が画面の外へ出る */
const mukeru = (a, b) => { if (!N[a] || N[a].w !== N[b].w || Math.abs(N[a].d - N[b].d) < 3) return; const y = N[b].yaw - N[a].yaw; S.yaw += Math.atan2(Math.sin(y), Math.cos(y)); S.aim = null; };
const ASK_ = ['いま、いちばん遠くに見えるものは？', '足もとの影は、どちらへ伸びている？', '同じ道でも、鳥には別の道。']; let ASK = PL.ask || ASK_, ask = 0;
function meet() { L_('', ''); }
/* 歩いて止まったら、その場所の問いを、一度だけ */
const toi = {}; let aT = 0;
function tou() { clearTimeout(aT); if (MI && body === 'hito') { const f = () => { const i = AO?.gi?.(); if (i == null || S.tr || S.hold || S.koko || toi['m' + i] || !MI[i].m) return; if (AO.tag || !annaiOn() || document.documentElement.classList.contains('dogu-moji') || MI[i - 1]?.hen && AU.d < MI[i - 1].hen[0]) { aT = setTimeout(f, 900); return; } toi['m' + i] = 1; tou_(MI[i].q, 6500); }; aT = setTimeout(f, 700); return; } const w = S.w ?? 0, z = w + (S.zn ? 's' : ''); if (toi[z] || S.hold || S.koko) return; aT = setTimeout(() => { if (S.tr || S.hold || S.koko || (S.w ?? 0) !== w) return; toi[z] = 1; tou_(ASK[ask++ % ASK.length], 6500); }, 700); }
/* ---------- 手 ---------- */
let drag = null; const keys = {}; let holdT = 0;
cv.addEventListener('pointerdown', e => { if (e.button) return; if (!menu.hidden) { menu.hidden = true; menuB.setAttribute('aria-expanded', false); return; } cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mv: 0 }; S.vy = S.vp = 0; S.aim = null; cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => { if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(8, performance.now() - (drag.tm || drag.t)); drag.x = e.clientX; drag.y = e.clientY; drag.tm = performance.now(); drag.mv += Math.abs(dx) + Math.abs(dy);
  const f = 2 * Math.atan(tans()[1]) / innerHeight; S.yaw += dx * f; S.pitch += dy * f; S.vy = dx * f / dt * 700; S.vp = dy * f / dt * 700; dirty = 2; });
const up = e => { if (!drag) return; const d = drag; drag = null; cv.classList.remove('drag'); if (d.mv < 9 && performance.now() - d.t < 500 && e.type === 'pointerup') tap(e.clientX, e.clientY); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function ahead() { let d = S.yaw - N[curN].yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < Math.PI / 2 ? 1 : -1; }
function tap(x, y) { if (S.dogu?.tap(x, y)) return;   /* こびっとに触れたら、こびっとの道具（dogu_3.js?v=102b）がひらく */
  const p = pick(x, y); if (!p) return; const n = N[curN]; if (AO?.hit(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)) { AO.greet(); { hint.classList.add('off'); const m = MI && MI[AO.gi?.() ?? 0]; tou_(m?.m ? m.q : '', 7000); } return; } AO?.lookAt(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2);
  const a = Math.atan2(-p.r[0], p.r[1]); let d = a - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (!S.koko) step(Math.abs(d) < Math.PI / 2 ? 1 : -1); }
function holdBtn(b, dir) { const st = e => { e.preventDefault(); const s = dir * (S.tr ? S.tr.dir * dir : 1); S.hold = dir; step(dir); }, en = () => { if (S.hold === dir) S.hold = 0; }; b.addEventListener('pointerdown', st); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, en)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(dir); } }); b.addEventListener('contextmenu', e => e.preventDefault()); }
holdBtn($('#fwd'), 1); holdBtn($('#back'), -1);
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Escape') { if (!$('#about').hidden) { $('#about').hidden = true; return; } menu.hidden = true; return; } keys[k] = 1; dirty = 2; if (k === 'ArrowUp' || k === 'w') { S.hold = cur ? ahead() : 1; step(S.hold); e.preventDefault(); } if (k === 'ArrowDown' || k === 's') { S.hold = cur ? -ahead() : -1; step(S.hold); e.preventDefault(); } });
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete keys[k]; if (['ArrowUp', 'w', 'ArrowDown', 's'].includes(k)) S.hold = 0; }); addEventListener('blur', () => { S.hold = 0; for (const k in keys) delete keys[k]; });
addEventListener('wheel', e => { if (!$('#about').hidden || Math.abs(e.deltaY) < 8 || !cur || S.koko) return; step(e.deltaY < 0 ? 1 : -1); }, { passive: true });
$('#snd').onclick = () => sound(!on); menuB.onclick = () => { const m = menu; m.hidden = !m.hidden; menuB.setAttribute('aria-expanded', !m.hidden); }; $('#aboutB').onclick = () => { $('#about').hidden = false; menu.hidden = true; $('#aboutX').focus(); }; $('#aboutX').onclick = () => { $('#about').hidden = true; };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
/* ---------- この場所を歩く：本当にその道にいる人の足と向きに合わせる（中身は koko_3.js?v=102b。押したときだけ、位置と向きの許可を求める） ---------- */
async function stand_(n) { const w = N[n].w, L = WD ? WD.at[w].L[body] : seq(body), m = body === 'hito' || !L?.length ? n : L.reduce((a, q) => Math.abs(N[q].d - N[n].d) < Math.abs(N[a].d - N[n].d) ? q : a); S.hold = 0; S.go = 0; S.to = null; const e = await want(m, 'S'); if (!e) return; await Promise.all(kinds().map(k => want(m + k, 'S'))); nxt = null; S.tr = null; ext = null; xk = 0; cur = e; curN = m; if (WD) arrive(); zone(); S.i = seq(body).indexOf(m); around(); ends(); dirty = 2; }
function tock() { if (!on) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = ac.currentTime + .01; s.buffer = noise(1); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 5; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.5, a + .004); g.gain.exponentialRampToValueAtTime(.001, a + .07); s.connect(f).connect(g).connect(master); s.start(a, Math.random() * .5, .1); }
const NO = p => (/\/(\d\d)\/ph\/$/.exec(new URL(p, document.baseURI).href) || [])[1], TOUCH = matchMedia('(pointer: coarse)').matches; let KM = null;
if ('geolocation' in navigator && (WD ? WD.at.map(p => p.ph) : [dbase]).some(p => ['09', '12', '14'].includes(NO(p)))) {
  const lab = `いま、${{ '09': '参道', 12: '一番街', 14: '渋谷' }[WD ? '' : NO(dbase)] || 'この道'}にいる人へ`, B = [$('#menu') ? menu.insertBefore(document.createElement('button'), menu.firstChild) : $('#about nav').insertBefore(document.createElement('button'), $('#about nav').firstChild)], load = () => KM ||= import(base + 'koko_3.js?v=102b').then(m => m.make({ S, cv, at: stand_, say: t => L_(t, t && 'この場所'), step: d => S.tr ? false : step(d), tick: tock, link: (t, u) => { const x = say.c.querySelector('a'); if (!u) { x?.remove(); return; } if (x) return; const a = document.createElement('a'); a.className = 'hud do'; a.href = u; a.textContent = t; say.c.append(a); },
    places: () => (WD ? S.pl : [0]).map(w => ({ w, ph: new URL(WD ? WD.at[w].ph : dbase, document.baseURI).href, no: NO(WD ? WD.at[w].ph : dbase), th: WD && WD.at[w].th || 0, L: (WD ? WD.at[w].L.hito : S.seq.hito).map(n => ({ n, p: N[n].p0 || N[n].p })) })),
    again: () => { }, sync: v => B.forEach(b => { b.textContent = v ? '歩くのをやめる' : lab; b.setAttribute('aria-pressed', v); }) }));
  const ue = () => { const b = document.createElement('button'); b.id = 'koko'; b.className = 'hud'; $('#hint').after(b); B.push(b); oku_(b); setTimeout(load, 2500); };   /* 画面の上の入口は、前に位置を許した端末だけ。ほかの人は「出典」の中から */
  menuB.addEventListener('click', load); $('#aboutB').addEventListener('click', load);
  const oku_ = b => { b.type = 'button'; b.textContent = lab; b.setAttribute('aria-pressed', false); b.onclick = () => { $('#about').hidden = true; menu.hidden = true; menuB.setAttribute('aria-expanded', false); hint.classList.add('off'); $('#koko') || ue();
    const on_ = S.kk?.on; if (!on_) { for (const E of ['DeviceOrientationEvent', 'DeviceMotionEvent']) window[E]?.requestPermission?.().catch(() => { }); sound(true); } load().then(k => { S.kk = k; on_ ? k.stop() : k.start(); }).catch(() => { KM = null; L_('読み込めませんでした。もう一度、押してください。', ''); }); }; }; B.forEach(oku_); if (TOUCH) (WD ? Promise.resolve({ state: 'granted' }) : navigator.permissions?.query({ name: 'geolocation' }) || Promise.reject()).then(q => q.state === 'granted' && ue()).catch(() => { }); }
/* こびっとは、景色の最初の一枚を待たせない。読めた時に、そっと現れる。読みかけで切れたら、作り直す */
async function aoiYomu() { for (let i = 0; i < 4; i++) try { return await AO.ready; } catch (e) { console.warn(e); await new Promise(q => setTimeout(q, 300 << i)); AO = i < 3 ? tsukuru() : null; AO?.ready.catch(() => { }); gl.useProgram(prog); } }
/* ---------- はじまり ---------- */
(async () => {
  if (!gl) { L_('この端末では 3D の景色を開けません。', ''); return; } initGL(); addEventListener('resize', size); size();
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  S.seq = { hito: [], ko: [], inu: [], shiju: [], tobi: [] }; if (WD) { let i = Math.max(0, WD.at.findIndex(p => p.k === Q.get('at'))), p = null; for (let n = 0; n < WD.at.length && !p; n++) p = await place((i + n) % WD.at.length).then(q => q.L.hito.length > 1 ? q : null).catch(() => null); const w = WD.at.indexOf(p); weave(); curN = p.L.hito[Math.max(0, Math.min(p.L.hito.length - 1, +(Q.get('node') || first(w, 'hito'))))]; enter(w); }
  else N = await yomu(dbase + 'nodes.json?v=103n', 'json'); if (!WD) for (const n in N) { const m = n.match(/^([a-z]+)_(\d+)$/); if (m && S.seq[m[1]]) S.seq[m[1]][+m[2]] = n; } for (const k in S.seq) if (!WD) S.seq[k] = S.seq[k].filter(Boolean).sort((a, b) => N[a].d - N[b].d);
  const st = WD ? S.seq.hito.indexOf(curN) : Math.max(0, Math.min(S.seq.hito.length - 1, +(Q.get('node') || S.seq.hito.indexOf(PL.start)))); S.i = st; curN = S.seq.hito[st]; if (!WD) zone(); S.yaw = N[curN].yaw; aoiYomu(); if (!WD && N[curN].depth) { S.mae = curN; AO.ready.then(mureYomu, () => { }); /* こびっとの描く用意は、景色を待つあいだに済ませる */ } cur = await want(curN, 'S'); ends(); requestAnimationFrame(frame); S.ready = true; S.t0 = performance.now(); S.mae ? hiro(curN) : around(); meet();
  if (WD) Promise.allSettled(WD.at.map((p, i) => place(i))).then(async () => { weave(); around(); for (const i of S.pl) { const e = await want(door(i), 'S'); if (e) e.pin = true; } for (const i of S.pl) await want(door(i), 'M'); });
  S.api = { goTo, seam: () => WD && S.last, nodes: () => N, ao: () => AO, step, want, pick, state: () => ({ i: S.i, body, lv: cur?.lv, tr: !!S.tr, n: curN }) };
})();
