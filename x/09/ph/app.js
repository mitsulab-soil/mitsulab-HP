/* © mitsulab. 冬至の氷川参道。光の計算で描いた全周の画と距離を、歩いた位置に合わせて組み直して見せる（WebGL2） */
const $ = s => document.querySelector(s), cv = $('#gl'), base = new URL('.', import.meta.url).href, Q = new URLSearchParams(location.search);
/* 町ごとに変わるもの（画・言葉・太陽・音・手ざわり）は、そのページの window.__place から受けとる。何もなければ氷川参道 */
const dbase = new URL('ph/', document.baseURI).href; let PL = window.__place || {};
/* いくつもの場所を一本の道につなぐ頁（x/74）は、window.__world に場所の表を持つ：{ ring, at: [{ k 印, n 名前, ph 画の置き場, place 言葉と音 }] }。なければ、これまでどおり一つの場所 */
const WD = window.__world || null;
if (Q.get('embed') === '1') document.documentElement.classList.add('embed');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SMALL = Math.min(innerWidth, innerHeight) < 600;
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
const S = window.__ph = { ready: false, i: 0, yaw: 0, pitch: -.06, vy: 0, vp: 0, tool: null, t: 0, tr: null, hold: 0, fx: [0, 0, 0, 0], frames: 0 };
const TOOLS = [
  ['glasses', 'いきものメガネ'], ['phones', 'ききみみヘッドホン'], ['dial', 'ときのダイヤル'],
  ['lantern', 'じかんランタン'], ['hat', 'なりきりぼうし'], ['glove', 'さわれるグローブ']];
const SUN0 = [['8:00', 8, 't0'], ['11:00', 11, ''], ['14:30', 14.5, 't1'], ['15:50', 15.83, 't2']]; let SUNT = PL.sunt || SUN0; const HIRU = () => SUNT.find(t => !t[2])[1];   // HIRU＝昼の画の時刻
const BODY = { ko: ['子ども', ''], inu: ['犬', '', 'ひざの高さで、いちばん近くにあるものは？'], shiju: ['シジュウカラ', '', '頭の上の枝から見ると、自分はどこ？'], tobi: ['トビムシ', '', '落ち葉を一枚めくると、下に何がある？'] };
const EYE = { bee: ['ミツバチ', '赤が、暗く沈む。', '外の赤い花や看板は、どう見えている？'], dog: ['犬', '赤と緑が、よく似て見える。', '赤信号は、犬にはどう見えている？'] };
const FEEL = { 1: ['舗装', '細かい粒が、指の腹に並ぶ。', 420, .5, 26], 2: ['砂の道', 'さらさらと崩れて、形が残らない。', 1500, .9, 60], 3: ['木の根もと', '湿った土と、砕けた葉。', 520, .8, 34], 4: ['御影石', '冷たい。磨かれた面に、小さなざらつき。', 900, .3, 18], 5: ['割石', '角と、くぼみ。面ごとに向きが違う。', 300, .75, 14], 6: ['木の幹', '縦の溝。指が、溝ごとに止まる。', 240, .95, 9], 7: ['落ち葉', '乾いて、軽い。押すと割れる音。', 3200, 1, 40], 8: ['常緑の葉', '厚く、つるりとしている。', 2100, .35, 20], 9: ['鳥居と灯籠', '塗られた面。なめらかで、継ぎ目がある。', 700, .2, 8], 11: ['草むら', '細い葉が、次々に触れる。', 2600, .7, 48], };
const LINE = {
  phones: ['10 倍にのばした、コウモリの声。', 'いちばん遠い音は、どこから届いている？'],
  dial: ['', '自分の影は、どちらへ伸びている？'],
  lantern: ['大正から昭和の初めの、杉並木。', 'いつもの道で、いちばん古い木はどれ？'],
  glove: ['', '近くの壁に、本当に触れてみて。'],
  glasses: ['', '外の赤い花や看板は、どう見えている？'],
  hat: ['', 'しゃがむと、何が大きく見えてくる？']
};
/* 画面に出す言葉は、いちどに一行だけ。町ごとの言葉からは、昔の景色の一文と、外で確かめる問いだけを使う */
const one = s => (/^.*?[。？]/.exec(s) || [s])[0], ORG = (WD || PL.sub) && structuredClone([BODY, FEEL, LINE]);
function lay() { if (ORG) [BODY, FEEL, LINE].forEach((a, i) => { for (const k in a) delete a[k]; Object.assign(a, structuredClone(ORG[i])); });
  for (const [a, b] of [[BODY, PL.body], [FEEL, PL.feel]]) if (b) { if (a === BODY) for (const k in a) delete a[k]; Object.assign(a, b); }
  for (const k in PL.line || {}) LINE[k] = [k === 'lantern' ? one(PL.line[k][0]).replace(/^灯りの中に、/, '') : LINE[k][0], PL.line[k][1]]; }
lay();
/* 道具ごとの受けとり方の色。景色にもこびっとにも同じ式をかける */
const COLOR = `uniform int mode;uniform vec3 wv;uniform vec4 lamp,hb;uniform vec2 res;uniform float xk;uniform vec4 saki;
/* 受けとり方の広がり：歩くほど、足もとから遠くへ。saki＝x いま広がっている先・y 元に戻っている先（どちらも距離の対数）・z 強さ・w 働いているか */
float sakiW(float d){if(saki.w<.5)return 1.;float l=log(clamp(d,.3,90.));return smoothstep(-.7,.7,saki.x-l)*(1.-smoothstep(-.7,.7,saki.y-l))*saki.z;}
/* 機械の目：距離の等しい所を結ぶ線。1 m ごと、遠くは 5 m・20 m ごと */
float tosen(float d){vec3 s=vec3(1.,5.,20.),q=abs(fract(d/s+.5)-.5)*s,w=vec3(.010)+vec3(.0055,.0050,.0045)*d;vec3 l=exp(-q*q/(w*w));return max(l.x*.85*(1.-smoothstep(5.,13.,d)),max(l.y*(1.-smoothstep(24.,48.,d)),l.z*.7*(1.-smoothstep(60.,130.,d))));}
vec3 kikai(vec3 c,float l,float so){float m=dot(c,vec3(.3,.59,.11));vec3 b=mix(c,vec3(m)*vec3(.94,1.,1.02),.5)*mix(.66,.92,so);return b+(vec3(1.,.93,.78)-b)*l*.85;}
/* じかんランタンの灯り。e＝その点から炎へ（m・上が z）、n＝面の向き。akari＝距離の 2 乗で弱まる強さ、muki＝面が炎を向いている分。
   lamp.w＝炎の強さ（0〜1・揺らぎ込み）、hb＝灯りを向けている方（xyz）と、その先での明るさ、lamp.z＝その先までの距離の 2 乗。真下は、灯りの底の影 */
float akari(vec3 e){float d=dot(e,e)+.02;vec3 l=e/sqrt(d);float k=max(0.,-dot(l,hb.xyz)),k2=k*k;return lamp.w*(1.-.70*smoothstep(.70,.90,l.z))*(4.6/d+hb.w*k*k2*k2*k2*1.3*lamp.z/(d+.3*lamp.z));}
float muki(vec3 e,vec3 n){return .16+.84*max(0.,dot(n,normalize(e)));}
vec3 kure(vec3 c){return lamp.z<0.?pow(max(c,vec3(0.)),vec3(.62))*.46:pow(max(c,vec3(0.)),vec3(.68))*vec3(.44,.47,.52);}   /* 夕暮れ：空の光だけ */
const vec3 HIC=vec3(1.05,.735,.42);   /* 炎の色：およそ 2,000 K */
vec3 look(vec3 c,float dist,vec2 fc){vec2 v=fc/res*2.-1.;
 if(mode==4){if(lamp.z<0.){vec2 q=(v-lamp.xy)*vec2(res.x/res.y,1.);float l=length(q),w=max(.62,1.-smoothstep(-lamp.z*.8,-lamp.z,l));c=mix(mix(c,kure(c),xk),c*vec3(1.16,.98,.76),w*xk);}else c=mix(c,kure(c),xk);}
 float fw_=wv.y*sakiW(dist);if(mode==6)c=mix(c,kikai(c,.55*exp(-pow((fract(dist*16.)-.5)/.13,2.)),0.),fw_);
 if(mode==1){vec3 b=vec3(.55*c.g,.2*c.g+.8*c.b,.35*c.r+.35*c.g+.6*c.b);c=mix(c,b*1.06,fw_);}
 if(mode==2){float m=.42*c.r+.58*c.g;c=mix(c,vec3(m*1.04,m*.98,mix(m,c.b,.92)),fw_);}
 if(mode==3){float l=dot(c,vec3(.3,.59,.11));vec3 n=vec3(.03,.045,.055)+l*vec3(.27,.33,.36);float s=dist-wv.x;float ring=exp(-s*s/.20)*1.2+(s<0.?exp(s*.17)*.62:0.)+(s<0.?.06/(1.+dist*.05):0.);c=mix(c,n+vec3(1.,.83,.55)*ring*clamp(l*1.5+.05,0.,1.),fw_);}
 return c;}`;
import { make, hikari, jimen, kotoba } from './kobit.js?v=1229a';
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
 ww=smoothstep(.16,.84,wb/(wa+wb));dist=mix(da,db,ww);return mix(a.rgb,b.rgb,ww);}`;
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
const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
uniform sampler2D A,B,DA,DB,X;uniform mat3 R;uniform vec2 tn,res;uniform float yA,k,xk,time;uniform vec3 wv;uniform vec4 touch,hi;uniform vec3 ao;uniform float ev;${COLOR.replace('uniform int mode;uniform vec3 wv;','uniform int mode;').replace('uniform vec2 res;uniform float xk;','')}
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
/* じかんランタン：昔の景色の距離の絵（立ち止まっているときは全周、歩くあいだは画面の大きさ） */
#ifdef SEAM
#define OD DX
#else
#define OD DB
#endif
float dep(vec3 q){float l=length(q);if(walk<.5){vec2 d=dOf(OD,uvOf(q/l,yA));return d.y==11.||d.y==8.||d.y==2.?1e4:d.x;}vec3 w=q*R;if(w.y<.05)return 1e4;vec2 p=vec2(w.x/tn.x,w.z/tn.y)/w.y;if(max(abs(p.x),abs(p.y))>.99)return 1e4;return zOf(texture(OD,p*.5+.5));}
vec3 miru(sampler2D T,vec2 p,float l){return walk<.5?textureLod(T,p,l).rgb:texture(T,p).rgb;}
/* 昼の絵から、日なたと日かげの差（明るさ・色み）だけを消す。似た明るさの所どうしで平らにするので、物の形と手ざわりは残る。
   大宮・川越・胡蝶島の昔の地面を測ると、日かげ＝明るさ .15〜.35・青み（.92,1.02,1.09）〜（.80,1.06,1.22）、日なた＝.56〜.72・赤み（1.07,.99,.90）〜（1.17,.96,.78）。
   色みはどこも q＝赤−青 の一本の線（1+.47q, 1−.11q, 1−.53q）に乗るので、それで割る */
const vec2 UZU[7]=vec2[7](vec2(0.316,0.000),vec2(-0.363,0.333),vec2(0.054,-0.619),vec2(0.442,0.577),vec2(-0.807,-0.143),vec2(0.761,-0.484),vec2(-0.254,0.945));
vec3 nara(sampler2D T,vec3 x,vec2 p){const vec3 Y=vec3(.3,.59,.11);float L=max(dot(x,Y),.01),l0=log(max(L,.02)),g1=l0,g2=l0*l0;vec4 s=vec4(x,1.)*.6;vec2 h=walk<.5?vec2(.5,1.)*.045/PI:.045*vec2(.5/tn.x,.5/tn.y);
 for(int i=0;i<7;i++){vec3 t=miru(T,p+h*UZU[i],3.);float g=log(max(dot(t,Y),.02)),d=(g-l0)/.42;g1+=g;g2+=g*g;s+=vec4(t,1.)*exp(-d*d);}g1/=8.;g2=max(g2/8.-g1*g1,0.);
 vec3 b=s.rgb/s.a;float l1=max(dot(b,Y),.01),m=max(exp(mix(l0,log(l1),.05/(.05+g2))),.035)/* 影のふちでは、ならさない（ふちに線を出さない） */,f=m<.15?.50*pow(m/.15,.6):.50+.03*(m-.15)+.15*max(0.,m-.65);b/=l1;
 vec3 c=mix(x/L,b,.8*(1.-smoothstep(.15,.40,L)));float q0=c.r-c.b,qb=b.r-b.b,q=clamp(q0,-.42,.40);
 /* 小さな木もれ日：まわりより赤みが強い所は、日なたの分だけ明るさも引く（空の映った水は除く） */
 m*=exp(clamp(1.05*(q-clamp(qb,-.42,.40)),-.12,.30)*(1.-smoothstep(.42,.60,-min(q0,qb))));
 return c/vec3(1.+.47*q,1.-.11*q,1.-.53*q)*(L/m)*f;}
/* 空の色か（枝のすきまの空を、画素ごとに見分ける） */
float sorairo(vec3 x){return smoothstep(.42,.58,dot(x,vec3(.3,.59,.11)))*smoothstep(-.03,.03,x.b-x.r);}
/* 遠い所の分（x）・そこまでの距離（y）・空の分（z）を、まわり 4 点からなめらかに出す。距離の絵は粗いので、そのまま分けると遠い海や空が四角い段になる。n＝いまの画素の距離（隣の世界の物が入っている所と、歩くあいだは、それだけを使う） */
vec3 tooi(sampler2D T,vec2 p,float n){vec3 s=vec3(step(60.,n),n,step(390.,n));if(walk>.5||abs(dOf(T,p).x-n)>.01*n)return s;
 vec2 z=vec2(textureSize(T,0)),q=p*z-.5,i=floor(q),t=q-i;s=vec3(0.);float f=0.;for(int k=0;k<4;k++){vec2 o=vec2(float(k&1),float(k>>1)),h=mix(1.-t,t,o);float d=dOf(T,(i+o+.5)/z).x,w=h.x*h.y;if(d<=60.)continue;s.x+=w;f+=w/min(d,400.);if(d>390.)s.z+=w;}
 s.y=s.x/max(f,1e-6);return s;}
vec3 tomosu(vec3 c,vec3 x,vec3 r,vec2 ua,vec2 fc,float dist){const vec3 Y=vec3(.3,.59,.11);
 vec2 p=walk<.5?ua:fc,z=walk<.5?vec2(textureSize(OD,0)):res/2.5,q=p*z,i0=floor(q)+.5,t=q-i0;vec3 bx=vec3(.5*(.5-t.x)*(.5-t.x),.75-t.x*t.x,.5*(.5+t.x)*(.5+t.x)),by=vec3(.5*(.5-t.y)*(.5-t.y),.75-t.y*t.y,.5*(.5+t.y)*(.5+t.y));
 /* いまの景色の夕暮れ。空はそのまま、ほかは日なた・日かげを消して暗く */
 vec3 to=tooi(DA,p,dist);float so1=max(sorairo(c)*max(step(-.01,r.z),to.x*smoothstep(60.,120.,to.y)),to.z*smoothstep(.25,.45,dot(c,Y))),g=acos(clamp(dot(r,normalize(hi.xyz)),-1.,1.)),E=0.,w=0.,sora=1.;
 /* 炎のまわりの、空気の中のにじみ */vec3 ni=HIC*(.24*exp(-g*g/.0022)+.05/(1.+g*g*260.))*lamp.w*step(length(hi.xyz)*.9,dist+.6),l=vec3(0.);
 /* 灯りを向けている方の空と遠く（と、その手前のいまの枝）は、昔の景色へ */float ws=.34*lamp.w*pow(max(0.,dot(normalize(r*40.-hi.xyz),hb.xyz)),15.)*(hi.w>0.?mix(smoothstep(.05,.22,r.z),1.,smoothstep(hi.w,hi.w*2.4,dist)):1.);ws/=ws+.085;/* hi.w＝場所ごとの値（place.temae、m）。地平線の近くで、これより手前のいまの物は消さない。0＝なし */
 /* まわり 9 点の距離から、強さ・面の向きをなめらかに出す。色の近い点を重く見て、物のふちを合わせる */
 vec3 Q[9],M=vec3(0.),P=r;float W[9],e9[9],l1=0.,l2=0.,sa=0.,so=0.,mx=0.,D=1e4,Fs=0.,Fw=0.,Gr=0.,gr[9];/* Fs・Fw＝遠さの分（空とみなす・昔へ替える）。色の近い点を重く見た平均 */vec2 mo=vec2(0.);vec3 A3=(.5-(vec3(-1.,0.,1.)+i0.x)/z.x)*2.*PI+yA,F3=(.5-(vec3(-1.,0.,1.)+i0.y)/z.y)*PI,sA=sin(A3),cA=cos(A3),sF=sin(F3),cF=cos(F3);
 for(int i=0;i<9;i++){vec2 u=(i0+vec2(float(i%3),float(i/3))-1.)/z;vec2 d_=walk<.5?dOf(OD,u):vec2(zOf(texture(OD,u)),0.);float d=d_.x,a=log(min(d,60.));gr[i]=d_.y==11.||d_.y==8.||d_.y==2.?1.:0.;W[i]=bx[i%3]*by[i/3];l1+=W[i]*a;l2+=W[i]*a*a;e9[i]=-1.;if(d>390.)continue;Q[i]=(walk<.5?vec3(-sA[i%3]*cF[i/3],cA[i%3]*cF[i/3],sF[i/3]):normalize(R*vec3((u.x*2.-1.)*tn.x,1.,(u.y*2.-1.)*tn.y)))*d;e9[i]=akari(hi.xyz-Q[i]);mx=max(mx,e9[i]);}
 if(mx<.009&&ws<.09)return kure(mix(mix(c*.6,nara(A,c,p)*.5,.85),c,so1))+ni;   /* 灯りの届かない所 */
 mx=0.;for(int i=0;i<9;i++){vec3 k=miru(X,(i0+vec2(float(i%3),float(i/3))-1.)/z,1.6)-x;W[i]*=exp(-dot(k,k)*16.)+.03;sa+=W[i];if(e9[i]<0.){W[i]=0.;continue;}{float d=length(Q[i]);E+=W[i]*e9[i]*(1.-smoothstep(32.,70.,d));Fs+=W[i]*smoothstep(60.,120.,d);Fw+=W[i]*smoothstep(20.,60.,d);Gr+=W[i]*gr[i];}so+=W[i];if(W[i]>mx){mx=W[i];P=Q[i];D=length(P);}}
 float sd=sqrt(max(l2-l1*l1,0.)),ar=smoothstep(.16,.38,sd);sora=1.-so/sa;/* sora＝空の分、ar＝葉や枝のように、こまかく入り組んだ所 */if(so>0.){E/=so;Fs/=so;Fw/=so;Gr/=so;}
 float so2=max(sorairo(x)*max(max(smoothstep(.02,.2,sora),ar*step(0.,r.z)),Fs),smoothstep(.6,1.,sora)*smoothstep(.25,.45,dot(x,Y)));
 /* 葉や草のすきまの空：粗い距離の絵では見分けられないので、まわりの本当の空の色とくらべて、画素ごとに決める */
 float cv=0.,na=max(max(smoothstep(.015,.045,sd),smoothstep(.02,.2,sora))*step(-.03,r.z),walk*smoothstep(-.01,.04,r.z))*step(1e-5,so);
 if(na>.01){vec4 y=vec4(0.);float st=walk<.5?3.:7.5;vec2 G=(q-.5)/st,g0=floor(G),h=G-g0;vec4 wx=vec4((1.-h.x)*(1.-h.x)*(1.-h.x),4.-6.*h.x*h.x+3.*h.x*h.x*h.x,1.+3.*h.x+3.*h.x*h.x-3.*h.x*h.x*h.x,h.x*h.x*h.x)/6.,wy=vec4((1.-h.y)*(1.-h.y)*(1.-h.y),4.-6.*h.y*h.y+3.*h.y*h.y*h.y,1.+3.*h.y+3.*h.y*h.y-3.*h.y*h.y*h.y,h.y*h.y*h.y)/6.;/* 粗い格子 16 点の、なめらかな重み（点の数をそのまま数えると、さかいが四角い段になる） */for(int i=0;i<16;i++){vec2 u=((g0+vec2(float(i&3),float(i>>2))-1.)*st+.5)/z;if((walk<.5?dOf(OD,u).x:zOf(texture(OD,u)))>390.)y+=vec4(miru(X,u,1.),1.)*wx[i&3]*wy[i>>2]*8.;}
  cv=smoothstep(.34,.66,.5*so/sa+.5-y.w/16.);/* cv＝葉の茂りぐあい。まばらな葉のまわりには、昔の空を出さない */y.rgb/=max(y.w,1.);na*=min(1.,y.w*.5);float k=clamp((dot(x,Y)-.28)/max(dot(y.rgb,Y)-.40,.08),0.,1.)*(1.-smoothstep(.10,.30,abs(x.b-x.r-y.b+y.r)));so2=mix(so2,k,na);sora=mix(sora,k,na);}
 float E0=E;if(E>.009){float f=1e-6;for(int i=0;i<9;i++){if(W[i]<=0.)continue;float d=log(length(Q[i])/D)/(.05+.007*D);W[i]*=exp(-d*d);f+=W[i];M+=W[i]*Q[i];mo+=W[i]*(vec2(float(i%3),float(i/3))-1.);}M/=f;mo/=f;
  vec3 Tx=vec3(0.),Ty=Tx;for(int i=0;i<9;i++){if(W[i]<=0.)continue;vec2 k=vec2(float(i%3),float(i/3))-1.-mo;Tx+=W[i]*k.x*(Q[i]-M);Ty+=W[i]*k.y*(Q[i]-M);}
  vec3 n=cross(Tx,Ty),e=hi.xyz-P;float nl=length(n);n=nl>1e-9*D*D?n/nl:-r;
  /* 草むらのように細かくでこぼこした所は、粗い距離の絵からの向きや影を使わない（面からの外れの大きさで見分ける） */
  float ra=0.;for(int i=0;i<9;i++)if(W[i]>0.)ra+=W[i]*abs(dot(Q[i]-M,n));ar=max(ar,smoothstep(.0012,.0045,ra/(f*(1.+.10*D))));if(walk>.5){float rb=0.,nb=1e-4;for(int i=0;i<8;i++){float a=float(i)*.7854+.39;vec2 u=(q+vec2(cos(a),sin(a))*(i%2==0?4.:7.))/z;float d=zOf(texture(OD,u));if(d>390.||d<.2)continue;rb+=min(abs(dot(normalize(R*vec3((u.x*2.-1.)*tn.x,1.,(u.y*2.-1.)*tn.y))*d-M,n)),.1*D);nb+=1.;}ar=max(ar,smoothstep(.004,.014,rb/(nb*(1.+.10*D))));}if(dot(n,P)>0.)n=-n;n=normalize(mix(mix(n,vec3(0.,0.,1.),smoothstep(.72,.93,n.z)),-r,smoothstep(14.,45.,D)*.6));ar=max(ar,smoothstep(.10,.45,Gr));E0=E*.64;E*=mix(muki(e,n),.36+.40*max(0.,normalize(e).z),ar);
  /* 影：炎までの道を、昔の景色の距離の絵でたどる。案内のこびっとの影は、うしろへ淡く */
  if(E>.012){float sh=1.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(ar<.8){for(int i=0;i<7;i++){float s=(float(i)+.35+j*.65)/7.;s=.03+.90*s*s;vec3 k=P+n*.03+e*s;float y=dep(k),a=length(k);if(y<a*.985-.04&&a-y<.35+.10*a){sh*=.42;if(sh<.2)break;}}sh=mix(sh,.8,ar);}
   vec2 s=ao.xy-P.xy,m=e.xy;float a=clamp(dot(s,m)/max(dot(m,m),1e-4),0.,1.),y=P.z+e.z*a-ao.z;sh*=1.-.55*(1.-smoothstep(.04,.16,length(s-m*a)))*(1.-smoothstep(.34,.50,y))*step(.02,a);E*=sh;}}
 w=1.-(1.-E0/(E0+.085)*(1.-so2*(1.-na*cv)))*(1.-ws*max(Fw,smoothstep(.55,1.,sora)));/* 大きいほうを取ると、近い木と遠い空のさかいで両方が半分になり、いまの空が細い線で透ける */float m=smoothstep(.10,.52,w);sora=max(sora,so2);
 vec3 k0=m>.995?c:kure(mix(mix(c*.6,nara(A,c,p)*.5,.85),c,so1))*(1.+HIC*min(1.,E*1.3)*.5*(1.-sora));if(m<.005)return k0+ni;
 vec3 yo=nara(X,x,p);l=kure(mix(yo*.5,x,so2))*(1.-.45*w*(1.-sora))+yo*HIC*1.08*(1.-exp(-E*1.9))*(1.-sora);l=mix(l,vec3(1.)-exp(-l*1.55),smoothstep(.72,1.15,max(l.r,l.g)));return mix(k0,l,m)+ni;}
#ifdef MIZU
/* 水のある町（胡蝶島）のじかんランタン。灯りのある側は、昔の浜が夕方の光で見え、反対側の家は、一軒まるごと、今のまま暗く残る（家や舟を途中で切ると、切れ端や故障に見えるため）。
   灯りをまわすと、照らした家から、まるごと消える。空は昔も今も同じなので、さかいは家の輪郭だけになる */
uniform float mz;/* 水面の高さ（目から、m）。-1e4＝水のない所 */
uniform vec4 hk[6],hj[6],hl[6];uniform int hn;/* 残す家と電柱：hk＝まん中（目から）と向き、hj＝横の半分・奥の半分・床の高さ・残す分、hl＝軒の高さ・屋根の勾配・軒先までの奥。電柱は hl.y＜0 で、hj＝太さ・高さ・足もと・残す分 */
uniform vec4 sb[4],sl,sc;uniform vec3 ku[16];uniform float kt;/* 桟橋：sb＝線の一区切りずつの、はじめの点（目から）と向き、sl＝その長さ、sc＝x 使わない・y 幅の半分・z 床の高さ（目から）・w 桟橋の上にいるか（0〜1）、ku＝杭（目からの x・y、z は 1＝ある・0＝おわり）、kt＝杭のてっぺんの高さ（目から） */
float akariN(vec3 e){float d=dot(e,e)+.02;return lamp.w*(1.-.70*smoothstep(.70,.90,e.z/sqrt(d)))*4.6/d*(1.-smoothstep(60.,150.,d));}/* 灯り：近くだけを照らす */
/* 水面か（300 m より遠くて地平線より下なら、海） */
float suimen(float y,float d){return d>300.&&y<0.?1.:1.-smoothstep(.03+.001*d,.09+(.003+.007*walk)*d,y-mz);}
/* 水に映る灯り：水面で折り返した炎の方へ、波で縦にのびる筋 */
float utsuri(vec3 r,float b){vec3 g=normalize(vec3(hi.xy,2.*mz-hi.z));vec2 a=normalize(r.xy),q=normalize(g.xy);float x=a.x*q.y-a.y*q.x,y=r.z-g.z;return step(0.,dot(a,q))*exp(-x*x/(.0008+.012*max(0.,y))-y*y/(y>0.?.09:.012))*(.30+1.5*b)*lamp.w;}
/* 桟橋の残る所：x＝板の床、y＝杭。目からの筋と、床の面・杭の丸い柱との交わりで決める。n＝その面の向きと、目からの距離 */
vec2 hashi(vec3 r,inout vec4 n){vec2 o=vec2(0.);if(sc.w<=0.||r.z>-.02)return o;
 float px=2.*tn.x/res.x,t=sc.z/r.z,l=length(r.xy);vec2 g=r.xy*t,h=r.xy/max(l,1e-4);float e=max(.0035,px*t);
 for(int i=0;i<4;i++){vec2 q=g-sb[i].xy;float y=dot(q,sb[i].zw),x=abs(q.x*sb[i].w-q.y*sb[i].z);o.x=max(o.x,(1.-smoothstep(sc.y-2.*e,sc.y,x))*step(-.02,y)*step(y,sl[i]+.02));}if(o.x>0.)n=vec4(0.,0.,1.,t);
 for(int i=0;i<16;i++){vec3 k=ku[i];if(k.z<=0.)break;float s=dot(k.xy,h),d=abs(k.x*h.y-k.y*h.x);if(s<.1||d>.11)continue;float w=sqrt(max(.0098-d*d,0.)),a=r.z/l,f=px*s,v=k.z*(1.-smoothstep(.099-1.6*f,.099,d))*smoothstep(-f,f,kt-a*(s+w))*step(sc.z,a*(s-w));if(v>o.y){o.y=v;n=a*(s-w)>kt?vec4(0.,0.,1.,kt/r.z):vec4(normalize(vec3(h*(s-w)-k.xy,1e-4)),(s-w)/l);}}
 return o*sc.w;}
/* この向きにかかりそうな家と電柱（番号の印） */
int chikai(vec3 r){int B=0;float l=max(length(r.xy),1e-4),s=r.z/l;vec2 h=r.xy/l;for(int i=0;i<hn;i++){bool e=hl[i].y<0.;vec2 c=hk[i].xy;float w=e?1.1:length(hj[i].xy)+1.7,x=dot(c,h),y=abs(c.x*h.y-c.y*h.x),u=max(x-w,0.)*s;
  if(y<w&&x>-w&&u<(e?hj[i].z+hj[i].y+.6:hl[i].x+hl[i].y*hl[i].z+1.)&&u>hj[i].z-1.2)B|=1<<i;}return B;}
/* 目からの筋を、面で切っていく */
void kiru(float o,float d,float c,inout vec2 t){float n=c-o;if(d>1e-6)t.y=min(t.y,n/d);else if(d<-1e-6)t.x=max(t.x,n/d);else if(n<0.)t.y=-1.;}
/* その点が、残す家か電柱の物か（x、0〜1）。r＝向き、d＝そこまでの距離。y＝そのうち、うしろに空が見えうる所（電柱・軒より上・手前の枝）の分 */
vec2 nokosu(vec3 r,float d,int B){vec2 K=vec2(0.);vec3 P=r*d;for(int i=0;i<hn;i++){if((B>>i&1)==0)continue;vec4 a=hk[i],b=hj[i],h=hl[i];float k=0.,s=1.;
  if(h.y<0.){float z=P.z-b.z;k=step(length(P.xy-a.xy),z>b.y-1.05?.75:.36)/* 街灯の腕は細くて途切れるので、残さない */*step(-.3,z)*step(z,b.y+.4);}
  else{vec2 o=-vec2(dot(a.xy,a.zw),a.y*a.z-a.x*a.w),w=vec2(dot(r.xy,a.zw),r.y*a.z-r.x*a.w),p=o+w*d,t=vec2(.05,1e4);float e=max(abs(p.x)-b.x,abs(p.y)-b.y),c=h.x+h.y*h.z+.26;
   /* 家の形（ひさしの先まで・屋根の二つの面）に、目からの筋が当たる間＝t */
   kiru(o.x,w.x,b.x+.55,t);kiru(-o.x,-w.x,b.x+.55,t);kiru(o.y,w.y,h.z+.12,t);kiru(-o.y,-w.y,h.z+.12,t);kiru(0.,-r.z,-b.z,t);kiru(h.y*o.y,r.z+h.y*w.y,c,t);kiru(-h.y*o.y,r.z-h.y*w.y,c,t);
   /* 床より下＝足もとの地面、腰の高さまで＝縁側や鉢、その上＝壁とひさし、3 m より上＝屋根の形の中だけ（うしろの空や枝を巻きこまない） */
   if(d<300.)k=P.z<b.z+.04?(1.-smoothstep(.35,1.1,e))*step(b.z-1.4,P.z):step(e,P.z<b.z+1.2?1.15:walk>.5?.75:1.)*(P.z<b.z+3.1||t.x<t.y?1.:0.);
   /* 家の手前にある物（電柱・枝・草）は、家にかかる所だけ、家といっしょに残す（うしろの家の色が分からないので） */
   s=step(h.x-.35,P.z);if(t.x<t.y&&d<t.x+.25){k=1.;s=1.;}else if(r.z<-.01){float g=b.z/r.z;if(d<g-.2){p=o+w*g;k=max(k,1.-smoothstep(.35,1.1,max(abs(p.x)-b.x,abs(p.y)-b.y)));}}}
  K=max(K,vec2(k,k*s)*b.w);}return K;}
/* 夕方の光。t＝灯りのある側（1）から、はなれた空（0）へ。日の当たった葉は、夕方の色まで落とす */
vec3 yuu(vec3 b,float t){float g=smoothstep(.03,.14,b.g-b.b)*smoothstep(-.03,.05,b.g-b.r)*smoothstep(.20,.55,b.g);b=mix(b,(b*.78+dot(b,vec3(.3,.59,.11))*.22)*.66,g);return pow(max(b,vec3(0.)),vec3(1.18))*mix(vec3(.44,.485,.56),vec3(.91,.75,.57),t);}
vec3 tomosuM(vec3 c,vec3 x,vec3 r,vec2 ua,vec2 fc,float dist){const vec3 Y=vec3(.3,.59,.11);vec3 xm=x;
 vec2 p=walk<.5?ua:fc,z=walk<.5?vec2(textureSize(OD,0)):res/2.5,q=p*z,i0=floor(q)+.5,t=q-i0;vec3 bx=vec3(.5*(.5-t.x)*(.5-t.x),.75-t.x*t.x,.5*(.5+t.x)*(.5+t.x)),by=vec3(.5*(.5-t.y)*(.5-t.y),.75-t.y*t.y,.5*(.5+t.y)*(.5+t.y));
 vec3 A3=(.5-(vec3(-1.,0.,1.)+i0.x)/z.x)*2.*PI+yA,F3=(.5-(vec3(-1.,0.,1.)+i0.y)/z.y)*PI,sA=sin(A3),cA=cos(A3),sF=sin(F3),cF=cos(F3);
#define MUKI(i,u) (walk<.5?vec3(-sA[i%3]*cF[i/3],cA[i%3]*cF[i/3],sF[i/3]):normalize(R*vec3((u.x*2.-1.)*tn.x,1.,(u.y*2.-1.)*tn.y)))
 /* 今のまま残す分。距離の絵は粗いので、まわり 9 点を、色の近い点を重く見て混ぜ、家の輪郭に合わせる */
 float K=0.;int B=hn>0?chikai(r):0;if(B>0){float s=0.;vec2 N=vec2(0.);for(int i=0;i<9;i++){vec2 u=(i0+vec2(float(i%3),float(i/3))-1.)/z;vec3 k=miru(A,u,1.6)-c;float w=bx[i%3]*by[i/3]*(exp(-dot(k,k)*16.)+.03);N+=w*nokosu(MUKI(i,u),walk<.5?dOf(DA,u).x:zOf(texture(DA,u)),B);s+=w;}N/=s;K=smoothstep(.25,.75,N.x)*(1.-sorairo(c)*smoothstep(.2,.6,N.y));/* 空の色の所は残さない（空は昔も今も同じ） */}
 vec4 hv=vec4(0.,0.,1.,dist);vec2 hs=hashi(r,hv);float nk=max(hs.x,hs.y),dz=walk<.5?dOf(OD,p).x:zOf(texture(OD,p));K*=1.-nk;
 /* 炎のまわりの、空気の中のにじみ */float g=acos(clamp(dot(r,normalize(hi.xyz)),-1.,1.));vec3 ni=HIC*(.24*exp(-g*g/.0022)+.05/(1.+g*g*260.))*lamp.w*step(length(hi.xyz)*.9,(nk>.5?hv.w:K>.5?dist:dz)+.6);
 vec2 v=fc*2.-1.;v=(v-vec2(tn.x<.6?.22:.34,0.))*tn/vec2(tn.x<.6?.46:.80,.55);float hiro=exp(-dot(v,v))*min(1.,lamp.w*1.1);
 vec3 kA=vec3(0.);if(K>.004){/* 今のまま残る家：夕暮れの影の中。灯りが届く壁は、ほのかに照る */vec3 n=nara(A,c,p);float E=dist<60.?akariN(hi.xyz-r*dist)*.34:0.;kA=pow(max(mix(c,n*.55,.45),vec3(0.)),vec3(1.05))*vec3(.375,.42,.50)+n*HIC*1.08*(1.-exp(-E*1.4));if(K>.996)return kA+ni;}
 /* 昔の景色。近くの地面は、昼の日なたと日かげの差を消して、灯りの光で見せる */
 float tg=r.z<-.02?min(ao.z,-.3)/r.z:99.,chi=0.,E=0.,wm=r.z<0.&&dz>5.?suimen(r.z*dz,dz):0.,dn=dz,lx=dot(x,Y),so=smoothstep(.52,.70,lx)*smoothstep(-.012,-.002,r.z);
 /* 日なたの砂の白さは、夕方の明るさまで落とす（海は、空とそろえて、そのまま。色で見分ける：赤−青が、海は .03 まで、砂は .05 から） */x*=mix(1.,(.58+(lx-.58)*.5)/max(lx,.1),step(r.z,-.01)*smoothstep(.02,.06,x.r-x.b)*smoothstep(.50,.66,lx));
 if(dz>=15.)for(int i=0;i<9;i++){vec2 u=(i0+vec2(float(i%3),float(i/3))-1.)/z;dn=min(dn,walk<.5?dOf(OD,u).x:zOf(texture(OD,u)));}/* まわりの升のどれかが近ければ、近い物のふちとして、なめらかに分ける */
 if(nk<.99&&dn<15.){float Lg=0.;vec3 Q[9],M=vec3(0.),P=r*dz;float W[9],e9[9],s=0.,mx=0.,D=dz,Gr=0.;vec2 mo=vec2(0.);
  for(int i=0;i<9;i++){vec2 u=(i0+vec2(float(i%3),float(i/3))-1.)/z,d=walk<.5?dOf(OD,u):vec2(zOf(texture(OD,u)),0.);W[i]=0.;vec3 k=miru(X,u,1.6)-xm;float w=bx[i%3]*by[i/3]*(exp(-dot(k,k)*16.)+.03);s+=w;Lg+=w*log(min(d.x,400.));if(d.x>390.)continue;W[i]=w;Q[i]=MUKI(i,u)*d.x;e9[i]=akariN(hi.xyz-Q[i]);E+=W[i]*e9[i];Gr+=W[i]*(d.y==11.||d.y==8.||d.y==2.?1.:0.);if(W[i]>mx){mx=W[i];P=Q[i];D=length(P);}}
  E/=s;Gr/=s;chi=1.-smoothstep(2.2,6.5,max(tg,exp(Lg/s)*.92));/* ならすのは、足もとの近くだけ。その先は、木の影と草を夕方の光のまま残す（遠くまでならすと、土手のふちが、つるりとした弧の線に見える） */
  if(Gr>.1&&E>.004){/* 葉と草は、粗い距離の絵の四角いむらを出さないように、広いまわりの強さを使う（粗い格子 16 点の、なめらかな重み） */float Eg=0.,Wg=0.,st=walk<.5?3.:7.5;vec2 G=(q-.5)/st,g0=floor(G),h=G-g0,j=1.-h;vec4 wx=vec4(j.x*j.x*j.x,4.-6.*h.x*h.x+3.*h.x*h.x*h.x,1.+3.*h.x+3.*h.x*h.x-3.*h.x*h.x*h.x,h.x*h.x*h.x)/6.,wy=vec4(j.y*j.y*j.y,4.-6.*h.y*h.y+3.*h.y*h.y*h.y,1.+3.*h.y+3.*h.y*h.y-3.*h.y*h.y*h.y,h.y*h.y*h.y)/6.;
   for(int i=0;i<16;i++){vec2 u=((g0+vec2(float(i&3),float(i>>2))-1.)*st+.5)/z;float d=walk<.5?dOf(OD,u).x:zOf(texture(OD,u)),w=wx[i&3]*wy[i>>2];if(d>390.||d<.2)continue;vec2 a=vec2((.5-u.x)*2.*PI+yA,(.5-u.y)*PI);Eg+=w*akariN(hi.xyz-d*(walk<.5?vec3(-sin(a.x)*cos(a.y),cos(a.x)*cos(a.y),sin(a.y)):normalize(R*vec3((u.x*2.-1.)*tn.x,1.,(u.y*2.-1.)*tn.y))));Wg+=w;}
   if(Wg>.05)E=mix(E,Eg/Wg,smoothstep(.1,.5,Gr));}
  if(E>.004){float f=1e-6;for(int i=0;i<9;i++){if(W[i]<=0.)continue;float d=log(length(Q[i])/D)/(.05+.007*D);W[i]*=exp(-d*d);f+=W[i];M+=W[i]*Q[i];mo+=W[i]*(vec2(float(i%3),float(i/3))-1.);}M/=f;mo/=f;
   vec3 Tx=vec3(0.),Ty=Tx;for(int i=0;i<9;i++){if(W[i]<=0.)continue;vec2 k=vec2(float(i%3),float(i/3))-1.-mo;Tx+=W[i]*k.x*(Q[i]-M);Ty+=W[i]*k.y*(Q[i]-M);}
   vec3 n=cross(Tx,Ty),e=hi.xyz-P;float nl=length(n),ra=0.,ar=0.;n=nl>1e-9*D*D?n/nl:-r;
   /* 草むらのように細かくでこぼこした所は、粗い距離の絵からの向きや影を使わない（面からの外れの大きさで見分ける） */
   for(int i=0;i<9;i++)if(W[i]>0.)ra+=W[i]*abs(dot(Q[i]-M,n));ar=smoothstep(.0012,.0045,ra/(f*(1.+.10*D)));
   if(walk>.5){vec3 b8[8],C=vec3(0.),Ux=C,Uy=C;vec2 b[8],bm=vec2(0.);float rb=0.,nb=1e-4,nn=1e-4;for(int i=0;i<8;i++){float a=float(i)*.7854+.39;b[i]=vec2(cos(a),sin(a))*(i%2==0?4.:7.);vec2 u=(q+b[i])/z;float d=zOf(texture(OD,u));b8[i]=vec3(1e6);if(d>390.||d<.2)continue;nb+=1.;if(abs(log(d/D))>.12+.02*D){rb+=.1*D;continue;}b8[i]=normalize(R*vec3((u.x*2.-1.)*tn.x,1.,(u.y*2.-1.)*tn.y))*d;C+=b8[i];bm+=b[i];nn+=1.;}
    C/=nn;bm/=nn;for(int i=0;i<8;i++)if(b8[i].x<1e5){Ux+=(b[i].x-bm.x)*(b8[i]-C);Uy+=(b[i].y-bm.y)*(b8[i]-C);}vec3 m=cross(Ux,Uy);float gn=length(m);m=gn>1e-9*D*D?m/gn:n;for(int i=0;i<8;i++)if(b8[i].x<1e5)rb+=min(abs(dot(b8[i]-C,m)),.1*D);rb/=nb*(1.+.10*D);ar=max(ar,smoothstep(.006,.020,rb));if(nn>4.5){if(dot(m,n)<0.)m=-m;n=normalize(mix(n,m,1.-smoothstep(.006,.020,rb)));}}
   if(dot(n,P)>0.)n=-n;n=normalize(mix(mix(n,vec3(0.,0.,1.),smoothstep(.72,.93,n.z)),-r,smoothstep(14.,45.,D)*.6));ar=max(ar,smoothstep(.10,.45,Gr));E*=mix(muki(e,n),.36+.40*max(0.,normalize(e).z),ar);
   /* 影：炎までの道を、昔の景色の距離の絵でたどる。案内のこびっとの影は、うしろへ淡く */
   if(E>.012){float sh=1.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(ar<.8){for(int i=0;i<7;i++){float s=(float(i)+.35+j*.65)/7.;s=.03+.90*s*s;vec3 k=P+n*.03+e*s;float y=dep(k),a=length(k);if(y<a*.985-.04&&a-y<.35+.10*a){sh*=.42;if(sh<.2)break;}}sh=mix(sh,1.,ar*1.25);}
    vec2 s=ao.xy-P.xy,m=e.xy;float a=clamp(dot(s,m)/max(dot(m,m),1e-4),0.,1.),y=P.z+e.z*a-ao.z;sh*=1.-.55*(1.-smoothstep(.04,.16,length(s-m*a)))*(1.-smoothstep(.34,.50,y))*step(.02,a)*(1.-smoothstep(.1,.5,Gr)*smoothstep(.0,.4,-e.z));E*=sh;}}}
 vec3 nr=chi>.001||E>.003?nara(X,x,p):x;if(chi>.001)nr*=pow(clamp(.5/max(dot(nr,Y),.05),.6,1.7),.6*chi);/* 足もとの、昼の木もれ日と影のなごりを、平らに */
 nr*=1.-.62*smoothstep(.10,.28,nr.g-nr.b)*smoothstep(0.,.10,nr.g-nr.r);/* 緑の葉は、砂よりずっと光を返さない */
 float qi=(1.-exp(-E*1.4))*(1.-so);vec3 o=yuu(mix(x,mix(x*.75,nr*.62,.85),chi*.9),hiro)*(1.-.55*qi*chi)+nr*HIC*1.08*qi;
 if(wm>0.)ni+=HIC*utsuri(r,smoothstep(-.01,.05,dot(xm-miru(X,p,3.),Y)))*wm*.5*(1.-nk)*(1.-K);
 if(nk>.004){/* 桟橋：灯りの強さと向きを、板と杭の形の式から出す（粗い距離の絵を使わないので、歩くあいだも段が出ない）。床の上の、昼の杭の影は、日なたの板の色へ */
  float b=c.b-c.r;c=mix(c,min(dot(c,Y)*1.9,.8)*vec3(1.04,1.,.9),smoothstep(-.02,.06,b)*hs.x*(1.-hs.y));vec3 n=nara(A,c,p),P=r*hv.w,e=hi.xyz-P;float F=akariN(e)*muki(e,hv.xyz);vec2 s=ao.xy-P.xy,m=e.xy;float a=clamp(dot(s,m)/max(dot(m,m),1e-4),0.,1.),y=P.z+e.z*a-ao.z;F*=1.-.55*(1.-smoothstep(.04,.16,length(s-m*a)))*(1.-smoothstep(.34,.50,y))*step(.02,a);
  qi=1.-exp(-F*1.4);o=mix(o,yuu(mix(c*.75,n*.62,.8),hiro)*(1.-.45*qi)+n*HIC*1.08*qi,nk);}
 o=mix(o,vec3(1.)-exp(-o*1.55),smoothstep(.72,1.15,max(o.r,o.g)));return mix(o,kA,K)+ni;}
#endif
void main(){vec3 r=normalize(R*vec3(v.x*tn.x,1.,v.y*tn.y));
 vec2 dq=vec2(tn.x/res.x*2.,tn.y/res.y*2.)*.5/PI;vec2 gx=vec2(dq.x,0.),gy=vec2(0.,dq.y*2.);
 float dog=mode==2?3.4:1.;gx*=dog;gy*=dog;vec2 ua=uvOf(r,yA),fc=v*.5+.5;vec3 c;float dist;
#ifdef MASK
 o=vec4(maskOf(DY,DA,r,fc,ua),xk>0.&&mode==4?maskOf(DYX,DX,r,fc,ua):0.,0.,1.);return;
#endif
 if(walk<.5){c=smp(A,ua,gx,gy).rgb;dist=dOf(DA,ua).x;}
 else{c=texture(A,fc).rgb;dist=zOf(texture(DA,fc));vec2 h=.75/res;vec3 e[4];for(int i=0;i<4;i++)e[i]=texture(A,fc+h*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;
  c=even(c,e);}
#ifdef SEAM
 float fw=0.;if(sm.w>0.&&mode!=5)fw=comp(c,dist,r,YA,DY,fc,DA,ua,0);
#endif
 /* 立ち止まっているあいだは、まわり 4 点の距離から、広がりの重みと、続いた面の距離をなめらかに出す */
 float sw_=1.,dc_=dist,so_=step(390.,dist),ho_=1.;if(saki.w>.5){sw_=sakiW(dist);if(walk<.5){vec2 z=vec2(textureSize(DA,0)),u=ua*z-.5,i=floor(u),f=u-i;vec4 d,g=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);sw_=so_=0.;for(int n=0;n<4;n++){d[n]=dOf(DA,(i+vec2(float(n&1),float(n>>1))+.5)/z).x;sw_+=g[n]*sakiW(d[n]);so_+=g[n]*step(390.,d[n]);}float lo=min(min(d.x,d.y),min(d.z,d.w)),hi_=max(max(d.x,d.y),max(d.z,d.w));if(hi_<lo*1.2)dc_=1./dot(g,1./d);ho_=1.-smoothstep(1.12,1.3,hi_/lo);}else ho_=1.-smoothstep(.03,.10,fwidth(log(dist)));float sr=sorairo(c)*smoothstep(-.02,.05,r.z);so_=max(so_,sr);sw_=mix(sw_,sakiW(90.),sr);}
 if(xk>0.){vec3 x=walk<.5?smp(X,uvOf(r,yA),gx,gy).rgb:texture(X,fc).rgb;if(walk>.5){vec2 h=.9/res;vec3 e[4];for(int i=0;i<4;i++)e[i]=texture(X,fc+h*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;x=even(x,e);}
#ifdef SEAM
  if(sm.w>0.&&mode==4){float z=walk<.5?dOf(DX,ua).x:zOf(texture(DX,fc));comp(x,z,r,YX,DYX,fc,DX,ua,1);}
#endif
  if(mode==4&&lamp.z<0.){/* 丸い光（place.maru の所だけ） */float z=-lamp.z;vec2 q=(v-lamp.xy)*vec2(res.x/res.y,1.);float a=atan(q.y,q.x),l=length(q)*(1.+.018*sin(a*3.+time*1.7)+.012*sin(a*5.-time*2.3)),w=1.-smoothstep(z*.915,z*.985,l),s=1.-smoothstep(z*.80,z,l),g=1.-smoothstep(0.,z*1.5,l),e=(l-z*.93)/(z*.05);
   c=mix(c,kure(c),xk);vec3 m=x*vec3(1.22,1.03,.80)*(1.15-.35*smoothstep(0.,z,l));c=mix(c,mix(kure(x),m,s),w*xk);c+=vec3(1.,.62,.24)*(.16*exp(-e*e)+.05*g)*xk;}
  else if(mode==4)c=mix(c,
#ifdef MIZU
   mz>-1e3?tomosuM(c,x,r,ua,fc,dist):
#endif
   tomosu(c,x,r,ua,fc,dist),xk);
  else c=mix(c,x,xk*sw_);}
 float yw_=wv.y*sw_;
#ifdef SEAM
 if(sm.w>0.&&mode==5)fw=comp(c,dist,r,YA,DY,fc,DA,ua,0);
#endif
 if(mode==1){float a=yw_;vec3 b=vec3(.55*c.g,.2*c.g+.8*c.b,.35*c.r+.35*c.g+.6*c.b);c=mix(c,b*1.06,a);}
 if(mode==2){float m=.42*c.r+.58*c.g;c=mix(c,vec3(m*1.04,m*.98,mix(m,c.b,.92)),yw_);}
 if(mode==6&&yw_>.002){float l;l=dc_>390.?0.:tosen(dc_)*ho_*(1.-smoothstep(-.075,-.03,r.z));c=mix(c,kikai(c,l,so_),yw_);}
 if(mode==3){float l=dot(c,vec3(.3,.59,.11));vec3 n=vec3(.012,.022,.03)+l*vec3(.07,.10,.12);float f=wv.x,e=clamp(l*1.9+.10,0.,1.);vec2 sz=vec2(textureSize(DA,0)),un=ua*sz-.5,q0=floor(un+.5);vec3 sum=vec3(0.),ato=vec3(0.);float sw=0.,so=0.;
  for(int i=0;i<9;i++){vec2 t=q0+vec2(float(i%3)-1.,float(i/3)-1.),of=t-un;float dd=walk<.5
#ifdef SEAM
   &&fw<.5
#endif
   ?dOf(DA,(t+.5)/sz).x:dist,w=exp(-dot(of,of)*1.5),s=dd-f;sw+=w;if(dd>900.){so+=w;continue;}
   float ring=exp(-s*s/.20)*1.2+(s<0.?exp(s*.17)*.62:0.);ato+=mix(vec3(.62,.55,.42),vec3(.34,.50,.54),smoothstep(3.,26.,dd))*smoothstep(0.,3.,f-min(dd,72.))/(1.+dd*.012)*w;sum+=mix(vec3(1.,.83,.55),vec3(.42,.86,.92),smoothstep(3.,26.,dd))*ring*w;}
  c=mix(c,n+(sum/sw*e+ato/sw*sqrt(l+.004)*.40)*(1.-smoothstep(0.,.15,so/sw)*smoothstep(-.01,.06,c.b-c.r)),yw_);}
 if(touch.w>0.){vec2 q=(v-touch.xy)*vec2(res.x/res.y,1.);float l=length(q),tw=min(touch.w,1.),w=(1.-smoothstep(touch.z*.80,touch.z,l))*tw*(1.-smoothstep(14.,40.,dist));
  if(w>.004){vec3 Y=vec3(.3,.59,.11);vec2 h=max(1.3/vec2(textureSize(A,0)),vec2(gx.x,gy.y)*1.5);vec2 hx=vec2(h.x*PI/tn.x,0.),hy=vec2(0.,-h.y*PI*.5/tn.y);
#ifdef SEAM
#define NB(o,p) (fw>.5?texture(YA,fc+p).rgb:walk<.5?smp(A,ua+o,gx,gy).rgb:texture(A,fc+p).rgb)
#else
#define NB(o,p) (walk<.5?smp(A,ua+o,gx,gy).rgb:texture(A,fc+p).rgb)
#endif
   float a=dot(NB(vec2(h.x,0.),hx)-NB(-vec2(h.x,0.),-hx),Y),b=dot(NB(vec2(0.,h.y),hy)-NB(-vec2(0.,h.y),-hy),Y);
   vec2 dir=normalize(vec2(-.62,.78)+q*.9);float m=dot(c,Y),e=(a*dir.x-b*dir.y)/(m+.09);e=.20*e/(.20+abs(e));c=mix(c,vec3(.90,.83,.72)*clamp(mix(.60,.34,smoothstep(1.5,16.,dist))+e*3.1,.03,1.3),w);}
  c+=vec3(1.,.86,.6)*tw*(exp(-pow((l-touch.z)/.010,2.))*.42+exp(-l*l/.004)*.12);}
 float vg=1.-.13*dot(v,v)*.5;o=vec4(c*vg,1.);}`;
/* ---------- 歩くあいだ：距離から起こした面を、いまの目の位置から描く ----------
   K＝格子の頂点ごとの「手前」と「奥」の距離と、画素ごとの手前・奥の印（_dev/ugoki.py が作る）。F＝物を取りのぞいた景色の色。
   面は 3 枚：手前・奥（印で 1 画素ずつ分ける）・物の裏（F の色で、うすい重み。もう一方の地点から見えていれば、そちらを使う） */
const WV = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D K;uniform vec3 P,E;uniform mat3 R;uniform vec2 tn,nf;uniform float y;uniform ivec4 g;uniform int ly;out vec3 q;out float cf,gs;flat out vec2 z;
const float PI=3.14159265,C=11.28978/65534.;
vec2 at(ivec2 p){ivec2 i=ivec2((p.x+2048)%512,clamp(p.y,0,255));vec2 a=texelFetch(K,i,0).rg*255.,b=texelFetch(K,i+ivec2(0,256),0).rg*255.;return vec2(a.r*256.+a.g,b.r*256.+b.g);}
void main(){int v=gl_VertexID%6,i=gl_VertexID/6;ivec2 p=g.xy+ivec2(i%g.z,i/g.z)*g.w,o=v==0?ivec2(0):v==1||v==3?ivec2(1,0):v==2||v==5?ivec2(0,1):ivec2(1);z=at(p);
 if(ly==1&&z.y-z.x<60.){gl_Position=vec4(3.,3.,3.,1.);q=vec3(0.);cf=0.;gs=1.;return;}
 /* 角の距離：続いている面のとなりとは平均してつなぎ、離れた面とはつながない（膜だけは全部つなぐ） */
 float sl=0.;float e=ly==0?z.x:z.y,w0=e>65000.?1.25e-6:exp(-e*C),s=w0,n=1.;for(int k=0;k<4;k++){ivec2 d=ivec2(k&1,k>>1)*(o*2-1);if(d==ivec2(0))continue;vec2 h=at(p+d*g.w),u=vec2(h.x>65000.?1.25e-6:exp(-h.x*C),h.y>65000.?1.25e-6:exp(-h.y*C));
  if(ly==2){s+=u.y;n+=1.;}else{float a=abs(u.x-w0),b=abs(u.y-w0),c=a<b?u.x:u.y;if(min(a,b)<max(min(.26*max(c,w0),7.5e-6/nf.x),2e-6)){s+=c;n+=1.;if(k==1)sl=abs(log(c/w0))/(.01227*float(g.w)*2.);}}}
 cf=(n-1.)/3.;gs=.3+.7/(1.+sl*sl);float d=.005*n/s,x=float(p.x+o.x*g.w)/512.,a=(.5-x)*2.*PI+y,f=(.5-clamp(float(p.y+o.y*g.w)/256.,0.,1.))*PI;
 q=vec3(-sin(a)*cos(f),cos(a)*cos(f),sin(f))*d;vec3 w=(q+P-E)*R;gl_Position=vec4(w.x/tn.x,w.z/tn.y,(nf.y+nf.x)/(nf.y-nf.x)*w.y-2.*nf.x*nf.y/(nf.y-nf.x),w.y);}`;
const WF = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D T,X,K,F;uniform vec3 P,E;uniform float y,xx,dog,px;uniform int ly;in vec3 q;in float cf,gs;flat in vec2 z;layout(location=0)out vec4 o;layout(location=1)out vec4 t;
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
 float e=clamp(log(max(length(q+P-E),.005)/.005)/11.28978,0.,1.)*65534.,h=floor(e/256.);t=vec4(h/255.,(e-h*256.)/255.,0.,1.);}`;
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
const MIZU = WD ? WD.at?.some?.(w => w.place?.mizu) : PL.mizu, seamed = (s, m) => { if (m) s = s.replace('#version 300 es\n', '#version 300 es\n#define MIZU\n'); return WD ? s.replace('#version 300 es\n', '#version 300 es\n#define SEAM\n') : s; };
const WK = { u: {} };
function link(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, seamed(vs))); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, seamed(fs))); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; }
function plain(w, h, f) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; }
function wkInit() { WK.w = link(WV, WF); WK.va = gl.createVertexArray(); gl.useProgram(WK.w); for (const [n, i] of [['K', 0], ['T', 1], ['X', 2], ['F', 3], ['D', 4]]) gl.uniform1i(gl.getUniformLocation(WK.w, n), i);
  WK.j = link(VS, WJ); gl.useProgram(WK.j); ['A', 'B', 'DA', 'DB'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(WK.j, n), i)); WK.jk = gl.getUniformLocation(WK.j, 'k');
  for (const n of ['P', 'E', 'R', 'tn', 'nf', 'y', 'g', 'ly', 'xx', 'dog', 'px', 'kb', 'kc', 'kp', ...WD ? ['sm', 'sn', 'so', 'ob', 'ow'] : []]) WK.u[n] = gl.getUniformLocation(WK.w, n); }
const put = (u, x) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); };
function wkSize() { for (const s of WK.s || []) { gl.deleteFramebuffer(s.f); gl.deleteTexture(s.c); gl.deleteTexture(s.z); } if (WK.d) gl.deleteRenderbuffer(WK.d); WK.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, WK.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
  WK.s = (WD ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3]).map(i => { const f = gl.createFramebuffer(), c = plain(W, H, gl.LINEAR), z = plain(W, H, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, z, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, WK.d); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return { f, c, z }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); WK.sz = W + 'x' + H; }
/* はじめての一歩が遅れないように、歩きの描き先と GPU の組み立てを、最初の画が出たあとに一度だけ済ませる */
function wkWarm() { if (WK.s) return; wkSize(); gl.disable(gl.BLEND); gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, WK.s[0].f); gl.uniform4i(WK.u.g, 0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.DEPTH_TEST); wkJoin(0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
function wkJoin(k, n) { const [p, q] = WK.s, o = WK.s[n]; gl.bindVertexArray(null); gl.useProgram(WK.j); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); put(0, p.c); put(1, q.c); put(2, p.z); put(3, q.z); gl.uniform1f(WK.jk, k); if (WD) gl.uniform1f(WK.gp ??= gl.getUniformLocation(WK.j, 'gp'), n > 3 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(WK.va); }
/* 描く向きの範囲：いま見える点が、撮った場所からどの向きに見えるか */
function span(a, E, t, m) { const e = a.p.map((q, i) => E[i] - q), h = a.h || 1.5; let l = 9, r = -9, u = 9, d = -9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = i / 3 * t[0], z = j / 3 * t[1], v = [m[0] * x + m[3] + m[6] * z, m[1] * x + m[4] + m[7] * z, m[2] * x + m[5] + m[8] * z], n = Math.hypot(...v); for (const q of [.4, .7, 1, 1.5, 2.2, 3.5, 6, 12, 40, 1e4]) { const w = v.map((s, o) => e[o] + s / n * h * q), g = Math.hypot(...w); let y = Math.atan2(-w[0], w[1]) - S.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); const f = Math.asin(w[2] / g); l = Math.min(l, y); r = Math.max(r, y); u = Math.min(u, f); d = Math.max(d, f); } }
  if (WD && u < -.8) u = -1.6; const N_ = 512, all = r - l > 4.6 || u < -1.25 || d > 1.25, c = S.yaw - a.yaw, U0 = all ? 0 : Math.floor((.5 - (c + r) / (2 * Math.PI)) * N_) - 9, U1 = all ? N_ : Math.ceil((.5 - (c + l) / (2 * Math.PI)) * N_) + 9, V0 = Math.max(0, Math.floor((.5 - d / Math.PI) * 256) - 7), V1 = Math.min(256, Math.ceil((.5 - u / Math.PI) * 256) + 7); return [((U0 % N_) + N_) % N_, V0, Math.min(N_, U1 - U0), V1 - V0]; }
function wkDraw(s, a, e, tx, E, t, m, dog) { const u = WK.u, h = a.h || 1.5, [x, y, c, r] = span(a, E, t, m); gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); put(0, e.k); put(1, tx[0]); put(2, tx[1] || tx[0]); put(3, tx[3] || e.f);
  gl.uniform3fv(u.P, a.p); gl.uniform3fv(u.E, E); gl.uniformMatrix3fv(u.R, false, m); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.nf, Math.max(.0015, h * .05), 9000); gl.uniform1f(u.y, a.yaw); gl.uniform1f(u.xx, tx[2] || 0); gl.uniform1f(u.dog, dog); gl.uniform1f(u.px, 2 * t[1] / H); const kt = ktAt(a, e, E); gl.uniform4f(u.kb, ...kt ? kt.box : [0, 0, 0, 0]); if (kt) { put(4, e.d); gl.uniform4f(u.kc, kt.rc, kt.rs, 0, 0); gl.uniform3fv(u.kp, kt.at); }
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
/* 水のある町の灯りの式（重い）：始まりの画が出たあとに裏で組み、その町で灯りをともした時だけ使う。ima＝いますぐ要る（まだなら、ここで仕上げる）。組めない端末では、ほかの町と同じ灯りで続ける */
const PM = { p: null, u: {}, s: [], x: null, ok: 0 };
function mizuGL(ima) { if (PM.ok) return PM.ok > 0;
  if (!PM.p) { PM.x = gl.getExtension('KHR_parallel_shader_compile'); PM.p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, seamed(FS, 1)]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(PM.p, q); PM.s.push(q); } gl.bindAttribLocation(PM.p, gl.getAttribLocation(prog, 'p'), 'p'); gl.linkProgram(PM.p); if (!ima) return false; }
  if (!ima && PM.x && !gl.getProgramParameter(PM.p, PM.x.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(PM.p, gl.LINK_STATUS)) { console.warn(PM.s.map(q => gl.getShaderInfoLog(q)).join('') + gl.getProgramInfoLog(PM.p)); PM.ok = -1; return false; }
  gl.useProgram(PM.p); for (let i = 0, n = gl.getProgramParameter(PM.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name: a, type: y } = gl.getActiveUniform(PM.p, i), k = a.replace('[0]', ''), l = PM.u[k] = gl.getUniformLocation(PM.p, a); if (y === gl.SAMPLER_2D && U0[k]) gl.uniform1i(l, gl.getUniform(prog, U0[k])); }   /* 画の割り当ては、もとの式と同じに */
  PM.ok = 1; return true; }
/* この一こまで使う式を選ぶ。組み上がったあとのはじめのこまで、すみの一点だけ描いて GPU の準備を済ませておく（すぐ上から塗るので見えない） */
function shiki(mo) { if (PM.ok === 1) { PM.ok = 2; gl.useProgram(PM.p); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); }
  const m = PL.mizu && mo === 4 && mizuGL(true); U = m ? PM.u : U0; gl.useProgram(m ? PM.p : prog); }
function shader(t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }
function initGL() {
  prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, seamed(FS))); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  AO = tsukuru(); AO.ready.catch(() => { }); gl.useProgram(prog);
  for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(prog, i).name; U[a.replace('[0]', '')] = gl.getUniformLocation(prog, a); }
  ['A', 'B', 'DA', 'DB', 'X'].forEach((n, i) => gl.uniform1i(U[n], i)); if (WD) { for (const [n, i] of [['YA', 1], ['DY', 3], ['YX', 5], ['DYX', 13], ['DX', 14], ['SK', 15], ['MK', 7]]) gl.uniform1i(U[n], i); MK.p = link(VS, masked(FS)); gl.useProgram(MK.p); for (const [n, i] of [['DA', 2], ['DY', 3], ['DYX', 13], ['DX', 14]]) gl.uniform1i(gl.getUniformLocation(MK.p, n), i); for (const n of ['walk', 'R', 'tn', 'res', 'yA', 'mode', 'xk', 'sm', 'sn', 'so', 'ob', 'ow']) MK.u[n] = gl.getUniformLocation(MK.p, n); SKY.t = plain(32, 32, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); } wkInit();
}
/* 大きい画は、何コマかに分けて GPU へ送る（一度に送ると、そのあいだ画面が止まる） */
const koma = () => new Promise(r => requestAnimationFrame(r));
async function texS(bm, dy = 256) {
  const t = gl.createTexture(), w = bm.width, h = bm.height, on = () => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); }; on(); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(w)), gl.RGBA8, w, h);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  for (let y = 0; y < h; y += dy) { await koma(); on(); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(dy, h - y), gl.RGBA, gl.UNSIGNED_BYTE, bm); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }
  await koma(); on(); gl.generateMipmap(gl.TEXTURE_2D); t.by = w * h * 5.34; bm.close(); return t;
}
const MAXT = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 0, AN = gl && gl.getExtension('EXT_texture_filter_anisotropic');
/* ---------- 画の出し入れ：近い所だけ持つ ---------- */
let N = {}; const C = new Map(), src = n => N[n].u || dbase + 'n/' + n; let tick = 0;
const BIG = MAXT >= 8192 && (navigator.deviceMemory || 8) >= 4 && !navigator.connection?.saveData;
async function yomu(u, k) { const p = window.__saki?.[u]; if (p) { delete window.__saki[u]; try { const b = await p; return k === 'json' ? JSON.parse(await b.text()) : b; } catch { } }   /* 頁の頭で先に読み始めた物（__saki） */
  for (let i = 0; ; i++) try { const r = await fetch(u, i > 1 ? { cache: 'reload' } : {}); if (!r.ok) throw Object.assign(Error(u), { nai: r.status < 500 }); return await r[k](); } catch (e) { if (e.nai || i > 3) throw e; await new Promise(q => setTimeout(q, 200 << i)); } }   /* 読みかけで切れたら、少し待って読み直す */
async function bitmap(u) { return createImageBitmap(await yomu(u, 'blob'), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
function tex(bm, depth) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const lv = depth ? 1 : 1 + Math.floor(Math.log2(bm.width)); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, bm.width, bm.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bm);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = depth ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, depth ? f : gl.LINEAR_MIPMAP_LINEAR);
  if (!depth) { gl.generateMipmap(gl.TEXTURE_2D); if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4); } t.by = bm.width * bm.height * (depth ? 4 : 5.34); bm.close(); return t;
}
const LV = { S: 1, M: 2, L: 3, X: 4 }; let NOAV = false;
function want(n, lv = 'M') { if (!N[n]) return Promise.resolve(null); if (NOAV) lv = 'S'; let e = C.get(n); if (!e) C.set(n, e = { lv: 0, busy: {}, old: n.endsWith('_old') }); e.used = ++tick; e.want = Math.max(e.want || 0, LV[lv]);
  if (LV[lv] <= e.lv) return Promise.resolve(e); if (!e.busy[lv]) e.busy[lv] = (async () => {
    const d = !e.d && N[n].depth ? (e.dq = e.dq || Promise.all(['_D', '_K', '_F'].map(x => bitmap(src(n) + x + '.webp'))).then(([b, bk, bf]) => { const im = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true }); im.drawImage(b, 0, 0); e.px = im.getImageData(0, 0, b.width, b.height); e.k = tex(bk, true); e.f = tex(bf, false); e.d = tex(b, true); })) : N[n].fill && !e.f ? (e.dq = e.dq || bitmap(src(n) + '_F.webp').then(b => { e.f = tex(b, false); })) : null;
    const b = await bitmap(src(n) + '_' + lv + (lv === 'S' ? '.webp' : '.avif')).catch(async x => { if (lv === 'S' || !(x instanceof DOMException)) throw x; NOAV = true; return bitmap(src(n) + '_S.webp'); }); await d; if (WD && !e.sky) e.sky = skyOf(b, e.px || C.get(n.replace(/_t\d$/, ''))?.px); if (LV[lv] <= e.lv) { b.close(); return e; } const nt = b.width > 2048 ? await texS(b) : tex(b); if (LV[lv] <= e.lv) { gl.deleteTexture(nt); return e; } const old = e.t; e.t = nt; e.lv = LV[lv]; if (old) gl.deleteTexture(old); dirty = 2; return e;
  })().catch(x => { delete e.busy[lv]; console.warn(x); return null; }); return e.busy[lv]; }
/* 持っておく画は、枚数と重さ（スマホ 320 MB・PC 900 MB）の両方に上限を付け、使っていない順に手放す */
const by = () => { let s = 0; for (const e of C.values()) for (const t of [e.t, e.d, e.k, e.f]) s += t?.by || 0; return s / 1e6; }; S.mb = by;
function trim() { const keep = (SMALL ? 14 : 20) + (WD ? 6 : 0), mb = SMALL ? 320 : 900; if (C.size <= keep && by() <= mb) return; const tonari = new Set([S.i + 1, S.i - 1, S.tr?.j].map(j => j === undefined ? '' : nth(j)).filter(Boolean));   /* となりの地点は手放さない（歩きだした時に粗い画に戻らないように） */
  const L = [...C].filter(([n, e]) => e.t && !tonari.has(n) && e !== cur && e !== nxt && e !== ext && e !== S.hu && !e.pin && !(S.far && (n.startsWith(S.far) || n === next2(S.far))) && !n.startsWith(curN + '_')).sort((a, b) => a[1].used - b[1].used); while ((C.size > keep || by() > mb) && L.length) { const [n, e] = L.shift(); gl.deleteTexture(e.t); for (const t of [e.d, e.k, e.f]) t && gl.deleteTexture(t); C.delete(n); } }
/* ---------- 位置 ---------- */
let body = 'hito', cur = null, curN = '', nxt = null, nxtN = '', ext = null, extN = '', xk = 0, dirty = 2;
let goT = 0; const seq = b => S.seq[b];
/* 道の i 番目の地点。つないだ道では、終わりの次は始まり（輪）。となりの場所までしか行けない */
const haruka = (n, k) => body !== 'hito' && n && curN && Math.hypot(N[n].p[0] - N[curN].p[0], N[n].p[1] - N[curN].p[1]) > (N[n].w === N[curN].w ? 25 : 40) * Math.max(1, Math.abs(k));   /* 子ども・犬の画は、ある所だけ。25 m（となりの世界へは 40 m）より離れた所へは、続けて歩かない */
const nth = (i, d = Math.sign(i - S.i)) => { const L = seq(body); if (!WD) return haruka(L[i], i - S.i) ? undefined : L[i]; const j = S.ring && L.length ? (i % L.length + L.length) % L.length : i; let q = L[j]; if (!q) return; const v = N[q].w, w = N[curN].w; if (v !== w && d > 0 && v === side(w, 1)) { const B = WD.at[v].L[body], m = B.indexOf(q), k = first(v); if (m < k) q = B[m + k] || q; } return (v === w ? S.i === j || Math.sign(j - S.i) === d : v === side(w, d)) && !haruka(q, i - S.i) ? q : undefined; };
const has = b => WD ? !!WD.at[S.w].L[b]?.length : !!S.seq[b]?.length, away = n => WD && N[curN] && N[n].w !== N[curN].w ? 1e6 : 0;
function around() { const i = S.i, here = curN, hi = BIG && body === 'hito' ? N[here].x && !SMALL ? 'X' : 'L' : 'M'; want(here, 'M').then(() => { if (curN === here && hi !== 'M' && !S.hold) want(here, hi); });   /* X＝6144 の画（PC の立ち止まりだけ。nodes.json に x のある地点） */ const h = S.hold || 1; for (const j of S.hold ? [i + h, i + 2 * h, i + 3 * h] : [i + 1, i - 1, i + 2]) { const n = nth(j); if (n) want(n, j === i + 2 && !S.hold ? 'S' : 'M'); }
  if (WD) S.far = beyond(); if (body === 'hito') for (const j of [i, i + 1, i + 2, i + 3, i - 1]) { const n = nth(j) || !WD && seq(body)[j]; if (n && N[n].kt && !KT.L.has(n)) ktLoad(n); } extra(); setTimeout(trim, 400); clearTimeout(pre); pre = setTimeout(ready, S.tool ? 250 : 700); }
/* ダイヤルとランタンで歩くための画：まず軽い画をまわりの地点にそろえ、そのあと細かい画に替える */
const kinds = () => S.tool === 'dial' ? SUNT.filter(t => t[2]).map(t => '_' + t[2]) : S.tool === 'lantern' || auOld() ? ['_old'] : [];
async function extra() { const K = kinds(), i = S.i, h = S.hold || 1; if (K.length) for (const q of ['S', 'M']) for (const j of q === 'M' && SMALL ? [i, i + h] : [i, i + h, i - h]) { if (S.i !== i || !kinds().length) return; const n = nth(j); if (n) await Promise.all(K.map(k => want(n + k, q))); if (WD && S.far && j === i) await Promise.all(K.map(k => want(S.far + k, q))); } }
/* 立ち止まっているあいだに、道具で見る画を先に読んでおく（押してすぐ変わるように） */
let pre = 0; const nearest = b => { const d = N[curN]?.d ?? 0; return (seq(b) || []).reduce((a, n) => !a || Math.abs(N[n].d - d) + away(n) < Math.abs(N[a].d - d) + away(a) ? n : a, ''); };
async function ready() { if (S.tr || navigator.connection?.saveData) return; const at = curN, B = Object.keys(BODY).filter(b => b !== body && has(b)); for (const n of body !== 'hito' ? [...B, 'hito'].map(nearest) : [curN + '_old', ...B.map(nearest), ...SUNT.filter(t => t[2]).map(t => curN + '_' + t[2])]) { if (curN !== at || S.tr) return; await want(n, 'M'); } trim(); }
/* ダイヤルの時刻をはさむ 2 枚と、まぜる割合 */
function pair(n, e) { let a = 0; while (a < SUNT.length - 2 && sun > SUNT[a + 1][1]) a++; const s0 = SUNT[a], s1 = SUNT[a + 1], f = Math.max(0, Math.min(1, (sun - s0[1]) / (s1[1] - s0[1]))), has_ = s => s[2] && N[n + '_' + s[2]], e0 = has_(s0) ? C.get(n + '_' + s0[2]) : e, e1 = has_(s1) ? C.get(n + '_' + s1[2]) : e; if (e0?.t && e1?.t) return [e0, e1, f * f * (3 - 2 * f)]; for (const s of [s0, s1]) if (s[2]) want(n + '_' + s[2], 'S'); return null; }
function step(dir) { if (S.tr || !cur) return false; const n = nth(S.i + dir), j = WD ? seq(body).indexOf(n) : S.i + dir; if (!n) return false; if (S.tool === 'lantern' && N[curN + '_old'] && !N[n + '_old']) equip(null);   /* 昔の画がまだない地点へ歩くときは、灯りをしまう */
  const e = C.get(n); const old = (S.tool === 'lantern' || !S.tool && body === 'hito' && OLDN(n)) && N[n + '_old']?.depth, ok = e?.t && e.k && (S.tool !== 'dial' || pair(n, e)) && (!old || C.get(n + '_old')?.k); if (!ok && !(e?.t && e.k && (S.gn = (S.gn || 0) + 1) > 20)) { S.go = dir; clearTimeout(goT); goT = setTimeout(() => { if (S.go === dir) step(dir); }, 60); want(n, 'S'); if (old) want(n + '_old', 'S'); return false; } S.go = S.gn = 0; const n2 = nth(j + dir, dir); if (n2) { want(n2, 'S'); for (const x of kinds()) want(n2 + x, 'S'); }
  const cont = S.hold === dir; nxt = e; nxtN = n; S.tr = { j, k: 0, dir, len: Math.hypot(...N[n].p.map((q, i) => q - N[curN].p[i])) }; foot(); hint.classList.add('off'); want(n, 'M'); return true; }
const END = PL.end || 'いつもの道で、いちばん昔からあるものは、どれ？'; let eT = 0;
function finish() { const fwd = S.tr.dir > 0; S.i = S.tr.j; cur = nxt; curN = nxtN; nxt = null; S.tr = null; ext = null; if (WD) arrive(); zone(true); around(); if (S.hold) step(S.hold); ends(); meet(); tou(); na(!S.tr); clearTimeout(eT); if (!WD && fwd && !S.koko && !nth(S.i + 1)) eT = setTimeout(() => { if (!S.tr && !S.tool && !nth(S.i + 1)) L_(END, '外で確かめる'); }, 900); }
const ends = () => { $('#back').disabled = !nth(S.i - 1); $('#fwd').disabled = !nth(S.i + 1); };
async function setBody(b, line) { const old = body; const L = seq(b); if (!L?.length) return; const d = N[curN]?.d ?? 1840; let i = 0; L.forEach((n, j) => { if (Math.abs(N[n].d - d) + away(n) < Math.abs(N[L[i]].d - d) + away(L[i])) i = j; }); const e = await want(L[i], 'S'); if (!e || S.want !== b) return; if (old === 'hito') S.hu = cur; body = b; S.i = i; mukeru(curN, L[i]); S.fade = 1; cur = e; curN = L[i]; nxt = null; S.tr = null; ext = null; xk = 0; if (b === 'tobi') S.pitch = .12; else if (b === 'inu' && innerWidth < innerHeight) S.pitch = .05; else if (old === 'tobi' || old === 'inu') S.pitch = -.06; around(); dirty = 2; ends(); if (WD && N[curN].w !== S.w) enter(N[curN].w); }
/* ---------- 受けとり方の道（place.michi） ----------
   歩くほど、案内のこびっとも、受けとり方も、溶けて替わる。michi＝[{ k こびっと, d はじまり（道の上の m）, fx:[受けとり方, はじまり, おわり, 移るあいだ], t ことば, q 止まったときの問い, a 待つあいだのしぐさ, hen:[d, 右へ m, ことば] 写実の姿になる所 }]。
   道具を選ぶと、道具が先。しまうと、道の受けとり方へ戻る */
const MI = !WD && PL.michi || null, FXM = { bee: 1, dog: 2, koe: 3, kikai: 6, mukashi: 0 }, AU = { d: 0, on: 1, mo: 0, x: 0, wave: -1, saki: [0, 0, 1, 0], old: 0, i: 0, said: {}, pt: {}, sz: '' };
const kagi = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), OLDN = n => !!MI && !!N[n + '_old'] && MI.some(s => s.fx?.[0] === 'mukashi' && N[n].d > s.fx[1] - 1 && N[n].d < s.fx[2] + 6), auOld = () => MI && !S.tool && body === 'hito' && (OLDN(curN) || OLDN(nth(S.i + 1)) || OLDN(nth(S.i - 1)));
function michi(dt, a, b, k) { AU.mo = 0; AU.x = 0; AU.old = 0; AU.saki[3] = 0; if (!MI) return false; AU.d = a.d + (b.d - a.d) * k; if (S.tr && !RM) { const w = b.yaw - a.yaw; if (AU.tr !== S.tr) { AU.tr = S.tr; AU.k = 0; } const q = (k - AU.k) * Math.atan2(Math.sin(w), Math.cos(w)); AU.k = k; S.yaw += q; }   /* 道が曲がる分だけ、体の向きも曲がる */
  let i = AU.i; while (i < MI.length - 1 && AU.d >= MI[i + 1].d) i++; while (i > 0 && AU.d < MI[i].d - .6) i--; AU.i = i;
  if (S.tool || body !== 'hito') { AU.on = 0; AU.wave = -1; return false; } AU.on = Math.min(1, AU.on + dt * 1.6); const f = MI.find(s => s.fx && AU.d > s.fx[1] && AU.d < s.fx[2])?.fx; if (!f) { AU.wave = -1; return AU.on < 1; }
  const r = f[3] || 5, e = v => v >= 1 ? 99 : -1.9 + 7.3 * v; AU.saki = [e(kagi(AU.d, f[1], f[1] + r)), e(kagi(AU.d, f[2] - r, f[2])), AU.on * (f[4] || 1), 1]; AU.mo = FXM[f[0]]; AU.x = 1; AU.old = f[0] === 'mukashi' ? 1 : 0; if (AU.mo === 3) { if (AU.wave < 0) { AU.wave = 0; if (on) koe(); } AU.wave += dt * 15; if (AU.wave > 110) AU.wave = 0; } else AU.wave = -1; return true; }
/* 道の上の d の場所：x・y・足もとの高さ・道の向き・わきの広さ */
function mitiAt(d) { const L = S.seq.hito; let i = 0; while (i < L.length - 2 && N[L[i + 1]].d < d) i++; const a = N[L[i]], b = N[L[i + 1]], f = kagi(d, a.d, b.d); let w = b.yaw - a.yaw; w = Math.atan2(Math.sin(w), Math.cos(w)); const m = (x, y) => x + (y - x) * f; return { p: [m(a.p[0], b.p[0]), m(a.p[1], b.p[1])], z: m(a.p[2] - a.h + (a.az ?? .02), b.p[2] - b.h + (b.az ?? .02)), y: a.yaw + w * f, ml: m(a.ml ?? 1.95, b.ml ?? 1.95) }; }
/* 待つ所（着いたら入れ替わる）と、ゆずって立つ所 */
function spot(i, t) { const key = innerWidth + 'x' + innerHeight; if (AU.sz !== key) { AU.sz = key; AU.pt = {}; } return AU.pt[(t ? 't' : 'w') + i] ||= (() => { const tall = innerWidth < innerHeight, D = tall ? 2.85 : innerHeight < 521 ? 4.1 : 3.2, s = MI[i], h = t && s.hen, q = mitiAt(h ? h[0] : t ? MI[i + 1].d + D + .3 : s.d + D + 1), L0 = tall ? .24 : Math.min(q.ml, .27 * tans()[0] * D) * .8, L = h ? (tall ? h[1] * .38 : h[1]) : Math.min(q.ml, L0 + (t ? (tall ? .62 : .85) : tall ? -.5 : -.6)), c = Math.cos(q.y), n = Math.sin(q.y); return [q.p[0] + c * L, q.p[1] + n * L, q.z]; })(); }
const MQ = MI && { i: 0, k: MI.map(s => s.k), w: i => spot(i, 0), t: i => spot(i, 1), hen: i => !!MI[i].hen, fuku: i => MI[i].a || 'tatsu' };
/* 入れ替わったら、その一人が、受けとったことを一度だけことばにする */
function hanasu() { const i = AO?.gi?.(); if (i == null || S.tool || body !== 'hito') return; if (i !== AU.gi) { AU.gi = i; AU.gt = performance.now(); if (i !== undefined && AU.said.go) tou_(null); AU.said.go = 1; } if (!AU.said[i] && performance.now() - AU.gt > (i ? 900 : 2200)) { AU.said[i] = 1; tou_(MI[i].t, 5600); } for (const j of [i - 1]) if (MI[j]?.hen) { const h = AO.hen(j); if (h >= 1 && !AO.tag && !AU.said['h' + j]) { AU.said['h' + j] = 1; AO.hen(j, MI[j].hen[2]); setTimeout(() => AO.hen(j, null), 6000); } } }
/* ---------- こま ---------- */
const PACE = { hito: 1.1, ko: 1.1, inu: 1.4 };   /* 歩く速さ（毎秒 m） */
let last = 0, W = 0, H = 0, fov = 1; const lamp = [.12, .05, .62], HI = [0, 0, 1, 0], HB = [0, 1, 0, 0]; let HM = 100;
/* 炎：こびっとが掲げる灯り（AO.hi＝場所と揺らぎ。揺らぎは 1 秒に 3 回より少なく、±6%）。強さは、押してから 0.8 秒で満ちる。灯りは、指した所（その先の物まで）へ少し強く向く */
function hinote(dt, E, t) { const h = AO?.hi, e = lampK * lampK * (3 - 2 * lampK), f = RM ? 1 : h?.[3] ?? 1; if (h) { HI[0] = h[0]; HI[1] = h[1]; HI[2] = h[2]; } else if (aP) { HI[0] = aP[0]; HI[1] = aP[1]; HI[2] = aP[2] + .6; }
  HI[3] = e * f; const R = rot(), x = lamp[0] * t[0], z = lamp[1] * t[1]; let d = [0, 1, 2].map(i => R[i] * x + R[3 + i] + R[6 + i] * z), l = Math.hypot(...d); d = d.map(v => v / l); const px = (C.get(curN + '_old')?.px || cur.px); let D = 14;
  if (px) { const a = Math.atan2(-d[0], d[1]) - N[curN].yaw, u = ((.5 - a / (2 * Math.PI)) % 1 + 1) % 1, w = .5 - Math.asin(d[2]) / Math.PI, i = (Math.min(px.height - 1, w * px.height | 0) * px.width + (u * px.width | 0)) * 4, k = (px.data[i] * 256 + px.data[i + 1]) / 65534; D = k > 1 ? 30 : Math.min(30, .005 * Math.exp(k * 11.28978)); }
  const b = [0, 1, 2].map(i => E[i] + d[i] * D - HI[i]), m = Math.hypot(...b) || 1, q = Math.min(1, dt * 10); let n = 0; for (let i = 0; i < 3; i++) { HB[i] += (b[i] / m - HB[i]) * q; n += HB[i] ** 2; } n = Math.sqrt(n) || 1; for (let i = 0; i < 3; i++) HB[i] /= n; HB[3] = .60 * Math.min(1, 24 / m); HM += (m * m - HM) * q; } let lampT = [.12, .05], lampK = 1, wave = -1, fx = 0, fxT = 0, touch = [0, 0, 0, 0], sun = HIRU();
function size() { let r = Math.min(devicePixelRatio || 1, SMALL ? 2 : 1.75) * (S.q || 1); W = Math.round(innerWidth * r); H = Math.round(innerHeight * r); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); dirty = 2; }
function tans() { const a = W / H, ty = a > 1 ? Math.tan(.52) : Math.tan(.62); return [ty * a, ty]; }
function rot() { const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch); return [cy, sy, 0, -sy * cp, cy * cp, sp, sy * sp, -cy * sp, cp]; }
function ray(x, y) { const t = tans(), m = rot(), a = (x / innerWidth * 2 - 1) * t[0], b = (1 - y / innerHeight * 2) * t[1]; const r = [m[0] * a + m[3] + m[6] * b, m[1] * a + m[4] + m[7] * b, m[2] * a + m[5] + m[8] * b], l = Math.hypot(...r); return r.map(q => q / l); }
function pick(x, y) { if (!cur?.px) return null; const r = ray(x, y), a = Math.atan2(-r[0], r[1]) - N[curN].yaw, u = ((.5 - a / (2 * Math.PI)) % 1 + 1) % 1, w = .5 - Math.asin(r[2]) / Math.PI, P = cur.px, q = (Math.min(P.height - 1, w * P.height | 0) * P.width + (u * P.width | 0)) * 4, e = (P.data[q] * 256 + P.data[q + 1]) / 65534; return { d: e > 1 ? 1e4 : .005 * Math.exp(e * 11.28978), c: Math.round(P.data[q + 2] / 16), r }; }
let slow = 0;
/* 水のある町の桟橋：place.hashi＝{on:[はじめの地点, おわりの地点], p:まん中の線, w:幅の半分, z:床の高さ, t:杭の高さ, k:杭の位置}。桟橋の上にいるあいだだけ、足もとのいまの物を残す */
const HUT = { b: new Float32Array(16), l: new Float32Array(4), k: new Float32Array(48), i: [0, 1, 2].map(() => new Float32Array(24)), w: [], t: 0 }, toW = v => { const w = WD?.at[S.w], c = Math.cos(w?.th || 0), s = Math.sin(w?.th || 0), o = w?.o || [0, 0, 0]; return [c * v[0] - s * v[1] + o[0], s * v[0] + c * v[1] + o[1]]; };
function hashiU(E, a, b, k) { const q = PL.hashi, f = s => N[s] || N[curN.split(':')[0] + ':' + s], m = q && f(q.on[0]), n = q && f(q.on[1]), is = v => v.d > m.d - .1 && v.d < n.d + .1 ? 1 : 0, on = m && n ? is(a) * (1 - k) + is(b) * k : 0; if (!on) { gl.uniform4f(U.sc, 0, 0, 0, 0); return; }
  const h = (WD?.at[S.w]?.o?.[2] || 0) - E[2], T = v => { const p = toW(v); return [p[0] - E[0], p[1] - E[1]]; }, L = q.p.map(T), K = q.k.map(v => { const p = T(v); return [...p, 1, Math.hypot(...p)]; }).sort((x, y) => x[3] - y[3]);
  for (let i = 0; i < 4; i++) { const v = L[i], e = L[i + 1], x = e[0] - v[0], y = e[1] - v[1], l = Math.hypot(x, y); HUT.b.set([v[0], v[1], x / l, y / l], i * 4); HUT.l[i] = l; } for (let i = 0; i < 16; i++) HUT.k.set(K[i] ? K[i].slice(0, 3) : [0, 0, 0], i * 3);
  gl.uniform4fv(U.sb, HUT.b); gl.uniform4fv(U.sl, HUT.l); gl.uniform3fv(U.ku, HUT.k); gl.uniform4f(U.sc, 0, q.w, q.z + h, on); gl.uniform1f(U.kt, q.z + q.t + h); }
/* 灯りのある側の家は、近い順に一軒ずつ、まるごと昔へ。反対側（画面の左）の家と電柱は、今のまま残す。place.ie＝家の表、place.den＝電柱の表 */
function ieU(E, xx, dt) { const h = (WD?.at[S.w]?.o?.[2] || 0) - E[2], th = WD?.at[S.w]?.th || 0, L = [...(PL.ie || []), ...(PL.den || [])], V = HUT.w, out = [], kage = [], tx = tans()[0], e = x => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x), lim = tx < .6 ? .105 : .21; if (xx < .02 || V.length !== L.length) { V.length = L.length; V.fill(1); HUT.t = 0; } HUT.t += dt;
  L.forEach((q, i) => { const p = toW(q), x = p[0] - E[0], y = p[1] - E[1], l = Math.hypot(x, y), den = q.length < 6, m = Math.atan2(-x, y) - S.yaw, az = -Math.atan2(Math.sin(m), Math.cos(m)), R = den ? .3 : 3.2;
    const keep = den ? Math.max(0, ...kage.map(k => l < k[2] + 1 && Math.abs(az - k[0]) < k[1] ? k[3] : 0)) : l > 30 || az > 0 ? 0 : e((-az - lim) / .09); /* 電柱は、残す家にかかる物だけ */ V[i] += ((HUT.t > .06 + Math.hypot(p[0] - HI[0], p[1] - HI[1]) / 45 ? keep : 1) - V[i]) * (1 - Math.exp(-dt / .14)); if (!den && V[i] > .004) { const c = Math.cos(q[2] + th), s = Math.sin(q[2] + th); let a = 9, b = -9; for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + c * u * (q[3] + .6) - s * v * (q[4] + .8), Y = y + s * u * (q[3] + .6) + c * v * (q[4] + .8), d = -Math.atan2(X * y - x * Y, X * x + Y * y); a = Math.min(a, d); b = Math.max(b, d); } kage.push([az + (a + b) / 2, (b - a) / 2, l, V[i]]); } if (V[i] < .004 || Math.abs(az) > Math.atan(tx) + (l < 6 ? 1.6 : Math.asin(Math.min(1, R * 1.5 / l)) + .06)) return;
    out.push([l, den ? [x, y, 1, 0, .12, q[3], q[2] + h, V[i], 0, -1, 0, 0] : [x, y, Math.cos(q[2] + th), Math.sin(q[2] + th), q[3], q[4], q[5] + h, V[i], q[6] + h, q[7], q[8], 0]]); });
  out.sort((a, b) => a[0] - b[0]); const n = Math.min(6, out.length); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) HUT.i[j].set(out[i][1].slice(j * 4, j * 4 + 4), i * 4); gl.uniform4fv(U.hk, HUT.i[0]); gl.uniform4fv(U.hj, HUT.i[1]); gl.uniform4fv(U.hl, HUT.i[2]); gl.uniform1i(U.hn, n); }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); if (last && S.tr) slow = now - last > 30 ? slow + 1 : Math.max(0, slow - .3); last = now; if (slow > 24 && (S.q || 1) > .6) { S.q = (S.q || 1) * .82; slow = 0; size(); }
  if (!cur?.t || S.rest) return; let live = false;
  if (S.tr) { const t = S.tr, L = t.len, goal = PACE[body] ? PACE[body] / L : body === 'tobi' ? .67 : .87; if (!S.v) S.v = goal * (PACE[body] ? .5 : .35); const rem = 1 - t.k, brake = S.hold === t.dir && nth(t.j + t.dir, t.dir) ? goal : Math.min(goal, PACE[body] ? .45 / L + rem * 1.6 : .18 + rem * 2.2); S.v += (brake - S.v) * Math.min(1, dt * (PACE[body] && brake > S.v ? 2 : 7)); if (t.jump) S.v = 1 / .72; else if (S.to != null) S.v = Math.max(S.v, 4); t.k += S.v * dt * 1; if (S.fz != null) t.k = S.fz; if (t.k >= 1) finish(); live = true; } else S.v = 0;
  if (!drag && (Math.abs(S.vy) > 1e-4 || Math.abs(S.vp) > 1e-4)) { S.yaw += S.vy * dt; S.pitch += S.vp * dt; const f = Math.exp(-dt * 5); S.vy *= f; S.vp *= f; live = true; } S.pitch = Math.max(-1.35, Math.min(1.35, S.pitch)); if (S.aim != null) { let d = S.aim - S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); S.yaw += d * Math.min(1, dt * 4); if (Math.abs(d) < .004) S.aim = null; live = true; }
  if (keys.ArrowLeft || keys.a) { S.yaw += dt * 1.1; live = true; } if (keys.ArrowRight || keys.d) { S.yaw -= dt * 1.1; live = true; }
  if (fx !== fxT) { fx += Math.sign(fxT - fx) * Math.min(Math.abs(fxT - fx), dt * 7); live = true; if (!fx && !fxT) mode = 0; }
  let mo = mode; const au = michi(dt, N[curN], S.tr ? N[nxtN] : N[curN], S.tr ? S.tr.k : 0); if (au) { live = true; if (AU.x && !mo) mo = AU.mo; } const LAN = S.tool === 'lantern' || !!AU.old; if (MI) hanasu(); if (pR) pinAt(); if (mode === 3) { if (wave >= 0) { if (wave < 900) wave += dt * 17; if (wave > 75) wave = 999; const o = say.c.querySelector('output'); if (o) o.textContent = wave > 75 ? '' : Math.round(wave) + ' m'; } live = true; } if (mode === 4) { const R = innerWidth < innerHeight ? .52 : .66, f = AO?.s.scr?.f, e = x => x * x * (3 - 2 * x); live = true;
    if (lampK < 1 && f) { lampK = Math.min(1, lampK + dt * 1.25); const q = e(Math.max(0, lampK * 1.5 - .5)); lamp[0] = f[0] + (lampT[0] - f[0]) * q; lamp[1] = f[1] + (lampT[1] - f[1]) * q; lamp[2] = R * (.16 + .84 * (1 - (1 - lampK) ** 3)); }   /* 灯りの輪は、こびっとの灯りから開く */
    else { lampK = 1; lamp[0] += (lampT[0] - lamp[0]) * Math.min(1, dt * 14); lamp[1] += (lampT[1] - lamp[1]) * Math.min(1, dt * 14); lamp[2] = R; } }
  if (touch[3] > 0) { touch[2] += ((SMALL ? .30 : .36) - touch[2]) * Math.min(1, dt * 7); if (!(drag && S.tool === 'glove')) touch[3] = Math.max(0, (S.tool === 'glove' ? touch[3] : Math.min(1, touch[3])) - dt * (S.tool === 'glove' ? .8 : 6)); live = true; }
  /* 重ねる画：昔の並木・太陽の時刻 */
  let X = null, xx = 0, B0 = cur, X2 = null, B2 = nxt; if (LAN) { const e = C.get(curN + '_old'), e2 = S.tr ? C.get(nxtN + '_old') : e; if (e?.t && (!S.tr || (e.k && e2?.t && e2.k))) { X = e; X2 = e2; xk = Math.min(1, xk + dt * (AU.old ? 1.2 : 6)); xx = xk; if (xk < 1) live = true; } else xk = 0; }
  if (S.tool === 'dial') { const p = pair(curN, cur), q = S.tr ? pair(nxtN, nxt) : p; if (p && q) { [B0, X, xx] = p; [B2, X2] = q; } mo = 5; }
  const a = N[curN], b = S.tr ? N[nxtN] : a, k = S.tr ? S.tr.k : 0, t = tans(), E = a.p.map((q, i) => q + (b.p[i] - q) * k); const sm = WD && seam(E, a, b), hf = sm && a.w !== b.w ? sm.near : null; if (S.tr && body !== 'tobi' && !RM) E[2] += Math.sin(k * Math.PI * 2 * Math.max(1, Math.round(S.tr.len / .56))) * .006;
  const R = rot(); gl.disable(gl.BLEND); S.last = sm; if (hf === 1) enter(b.w); if (sm) things(sm, E, dt); else if (WD) OB.m.clear(); if (WD) beyondDraw(sm, E, t, R, mo, X);
  if (S.tr) { if (WK.sz !== W + 'x' + H) wkSize(); gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); const dog = mo === 2 ? 3.4 : 1; const go = (p, q, x, y, f) => { const o = f > .5 ? y : x.b || []; if (hf !== 1) wkDraw(WK.s[0], a, p, [x.t, y[0]?.t, f, o[0]?.f], E, t, R, dog); else wkOne(WK.s[0], sm.n2, E, t, R, dog, f === 0 && y.length === 0 && x.t === X?.t); if (hf !== 0) wkDraw(WK.s[1], b, q, [x.u, y[1]?.t, f, o[1]?.f], E, t, R, dog); else wkOne(WK.s[1], sm.n2, E, t, R, dog, f === 0 && y.length === 0 && x.t === X?.t); }, lan = LAN && X;
    if (lan) { go(X, X2, { t: X.t, u: X2.t }, [], 0); gl.disable(gl.DEPTH_TEST); wkJoin(hf == null ? k : hf ? .88 : .12, 2); gl.useProgram(WK.w); gl.enable(gl.DEPTH_TEST); } go(cur, nxt, { t: B0.t, u: B2.t, b: [B0, B2] }, lan ? [] : [X, X2], lan ? 0 : xx); if (!lan) xx = 0; gl.disable(gl.DEPTH_TEST); wkJoin(hf == null ? k : hf ? .88 : .12, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const j = WK.s[3]; put(0, j.c); put(1, j.c); put(2, j.z); put(3, j.z); put(4, lan ? WK.s[2].c : j.c); }
  else { put(0, B0.t); put(1, B0.t); put(2, cur.d); put(3, cur.d); put(4, (X || cur).t); }
  if (sm) { beyondBind(sm, X); maskDraw(sm, R, t, a.yaw, mo, xx); }
  if (mo === 4) { hinote(dt, E, t); if (!sm) put(WD ? 14 : 3, S.tr ? WK.s[2].z : X?.d || cur.d); }
  shiki(mo); gl.uniform1f(U.walk, S.tr ? 1 : 0); gl.uniformMatrix3fv(U.R, false, R); gl.uniform2f(U.tn, t[0], t[1]); gl.uniform2f(U.res, W, H); gl.uniform1f(U.yA, a.yaw); gl.uniform1f(U.k, k); gl.uniform1f(U.xk, xx); gl.uniform1f(U.time, now / 1000); gl.uniform1i(U.mode, mo); gl.uniform4f(U.lamp, lamp[0], lamp[1], PL.maru ? -Math.max(.01, lamp[2]) : HM, HI[3]); gl.uniform1f(U.mz, PL.mizu ? PL.mizu + (WD?.at[S.w]?.o?.[2] || 0) - E[2] : -1e4); if (PL.mizu && mo === 4) { hashiU(E, a, b, k); ieU(E, xx, dt); } gl.uniform4f(U.hb, ...HB); gl.uniform4f(U.hi, HI[0] - E[0], HI[1] - E[1], HI[2] - E[2], PL.temae || 0); gl.uniform3f(U.ao, (aP ? aP[0] : HI[0]) - E[0], (aP ? aP[1] : HI[1]) - E[1], (aP ? aP[2] : 0) - E[2]); const wv_ = AU.x ? [AU.wave, 1] : [wave, fx]; gl.uniform3f(U.wv, ...wv_, 0); gl.uniform4f(U.saki, ...AU.saki); gl.uniform4f(U.touch, ...touch); if (WD) { edge(U, sm); }
  gl.drawArrays(gl.TRIANGLES, 0, 3); aoi(now, dt, E, a, b, k, mo, xx, t, sm); if (S.frames++ === 20) wkWarm(); else if (MIZU && !PM.ok && S.frames > (PM.p ? 12 : 2) && !S.tr) mizuGL();
}
/* 案内のこびっとは道の少し先を、同じ速さで歩く。種類は place.guide（無ければ、黄色い雨がっぱの子） */
const MATI = (location.pathname.match(/\/x\/(\d+)\//) || [])[1], tsukuru = () => make(gl, base, COLOR, { guide: PL.guide, no: MATI }), KO = kotoba(cv);
/* 案内のこびっとが、ひとこと問う */
let kT = 0; function tou_(l, ms) { if (!AO) return; clearTimeout(kT); AO.tag = l; if (l) kT = setTimeout(() => { AO.tag = null; }, ms); }
const SA0 = [[8, 11.1, 130], [11, 29.9, 169.4], [14.5, 18.3, 220.8], [15.83, 6.3, 234.9]], TI0 = [[8, .98, .90, .82], [11, .97, .95, .92], [14.5, .98, .92, .84], [15.83, .92, .76, .62]]; let SUNA = PL.suna || SA0, TINT = PL.tint || TI0;
function toki() { SUNT = PL.sunt || SUN0; SUNA = PL.suna || SA0; TINT = PL.tint || TI0; if (S.tool !== 'dial') sun = HIRU(); }   // 町ごとの時刻・日の向き・光の色（x/74 で町に入ったとき）
const at = (L, v) => { let i = 0; while (i < L.length - 2 && v > L[i + 1][0]) i++; const f = Math.max(0, Math.min(1, (v - L[i][0]) / (L[i + 1][0] - L[i][0]))); return L[i].slice(1).map((q, j) => q + (L[i + 1][j + 1] - q) * f); };
/* 下り坂では、少し先を歩く。足もとが画面の下（道具の列）に沈まない */
function kudari(D, h, z) { if (!MI || body !== 'hito') return D; return D * Math.min(1.8, 1 + Math.max(0, z - h - mitiAt(AU.d).z - .12) / h * 1.4); }
/* 町を歩く、大勢のこびっと（mure.js）。はじめの画が出て、案内が歩きだしたあとに、裏で読む */
let MU = null; function mureYomu() { if (MU !== null || MATI === '14') return; MU = false; import('./mure.js?v=1229a').then(m => m.mure(gl, base, COLOR, { hyo: WD ? '' : dbase + 'mure.bin?v=1229a', iru: new Set(WD ? ['ame', 'nae', 'koke', 'kaze', ...WD.at.map(w => w.place?.guide)] : [PL.guide, ...(PL.michi || []).map(q => q.k), ...(MATI === '14' ? ['nae', 'koke', 'konomi'] : MATI === '58' ? ['megane', 'mimi', 'akari', 'konomi'] : ['nae', 'koke', 'kaze'])]) })).then(m => { MU = S.mure = m; gl.useProgram(prog); }).catch(e => console.warn('mure', e)); }
function mureStep(q, a, xx) { if (!MU) { if (S.frames > 40 && AO.ok) mureYomu(); return false; } const o = LANT() && xx > .5 && C.get(curN + '_old'); q.old = !!o; q.rm = RM; q.akari = S.tool === 'lantern'; q.hi = q.akari ? [HI[0] - q.E[0], HI[2] - q.E[2], q.E[1] - HI[1], lampK] : null; q.wz = S.tr ? WK.s[3].z : null; q.D = o?.d || cur.d; q.Dy = a.yaw; q.dg = aP ? Math.hypot(aP[0] - q.E[0], aP[1] - q.E[1]) : 0; const Y = aP ? [[aP[0], aP[1], .5]] : []; if (AO.mura?.al > 0) for (const p of AO.mura.L) if (p.X != null) Y.push([p.X, p.Y, .42]); if (q.mi) for (const i of [AU.i + 1, AU.i - 1]) if (i >= 0 && i < MI.length) { const w = i > AU.i ? MQ.w(i) : MQ.t(i); if (w) Y.push([w[0], w[1], .45]); } q.yoke = Y; q.kz = PL.mure || 1; if (S.frames % 6 === 0 || !mureStep.h) { const L = [...document.querySelectorAll('#koto p,#hint:not(.off),#fr:not([hidden]),#pin:not([hidden]) p,#tools')].map(e => e.getBoundingClientRect()).filter(r => r.width > 9 && r.bottom > 0 && r.top < innerHeight).map(r => [r.left - 8, r.top - 6, r.right + 8, r.bottom + 6]), f = aP && !document.querySelector('#koto p')?.offsetWidth && AO.V?.find(v => v.me); if (f) { const m = innerWidth < 761; L.push(m ? [f.x - 190, f.y - 130, f.x, f.y - 46] : [f.x, f.y - 104, f.x + 230, f.y - 14]); } mureStep.h = L; mureStep.m = [...document.querySelectorAll('#koto.on p,#hint:not(.off)')].map(e => e.getBoundingClientRect()).filter(r => r.width > 9); } q.hako = mureStep.h; q.moji = mureStep.m; q.ha = AO.mura?.al > .3 ? AO.mura.L.slice(0, 2) : null; if (WD) { const w = WD.at[S.w]; if (!w?.L || w.mure === 0 || /\/14\//.test(w.base) || !MU.kae(w.base + 'mure.bin?v=1229a')) return false; q = utsu(q, w.th || 0, w.o || [0, 0, 0]); } MU.step(q); return true; }
/* つないだ頁では、町ごとに向きと場所が回してある。群れは、その町のもとの向きで動かす */
function utsu(q, th, o) { const c = Math.cos(th), s = Math.sin(th), v = p => [c * p[0] + s * p[1], c * p[1] - s * p[0], p[2]], g = p => v([p[0] - o[0], p[1] - o[1], p[2] - o[2]]), R = q.R, T = q.T, r = { ...q, E: g(q.E), R: [0, 3, 6].flatMap(i => v([R[i], R[i + 1], R[i + 2]])), T: { ...T, p: g(T.p), q: g(T.q), y: T.y - th, z: T.z - th }, Dy: q.Dy - th, sun: v([...q.sun, 0]).slice(0, 2), yoke: q.yoke.map(y => { const p = g([y[0], y[1], 0]); return [p[0], p[1], y[2]]; }) }; if (q.hi) { const h = v([q.hi[0], -q.hi[2], q.hi[1]]); r.hi = [h[0], h[2], -h[1], q.hi[3]]; } return r; }
const LANT = () => S.tool === 'lantern' || !!AU.old;
function aoi(now, dt, E, a, b, k, mo, xx, t, sm) {
  if (!AO || body === 'tobi' || body === 'shiju') return; let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const y0 = a.yaw + dy * k, tall = innerWidth < innerHeight, D = body === 'inu' ? 2.3 : body === 'ko' ? 3 : kudari(tall ? 2.85 : innerHeight < 521 ? 4.1 : 3.2, a.h, E[2]), wL = S.tr && body !== 'tobi' ? Math.min(1, S.v * S.tr.len / 2) * (S.hold === S.tr.dir && nth(S.tr.j + S.tr.dir, S.tr.dir) ? 1 : Math.min(1, (1 - S.tr.k) * S.tr.len / 2)) : 0, fr = .27, ML = (a.ml ?? 1.95) * (1 - k) + (b.ml ?? 1.95) * k, L = tall ? Math.min(ML, .24) : Math.min(ML, fr * t[0] * D) * (1 - .24 * (aW += (wL - aW) * Math.min(1, dt * 3))), rel = Math.atan2(Math.sin(S.yaw - y0), Math.cos(S.yaw - y0));
  if (S.tr && Math.abs(rel) < 1.1) { const m = Math.atan(L / D) + rel - aY, u = m - Math.max(Math.atan(.05 * t[0]), Math.min(Math.atan(Math.max(.50, fr + .02) * t[0]), m)); aY += Math.max(-.9 * dt, Math.min(.9 * dt, u * Math.min(1, dt * 3))); } else if (S.tr) aY *= Math.exp(-dt);
  if (ML < 1.949) { const r = Math.atan(L / D), q = Math.asin(Math.min(1, ML / Math.hypot(D, L))); aY = Math.max(r - q, Math.min(r + q, aY)); } /* せまい所（桟橋など）では、横を向いて歩いても道の幅から出ない */
  const y = y0 + aY, fw = [-Math.sin(y), Math.cos(y)], rg = [fw[1], -fw[0]], z = (a.p[2] - a.h) * (1 - k) + (b.p[2] - b.h) * k;
  const g = [E[0] + fw[0] * D + rg[0] * L, E[1] + fw[1] * D + rg[1] * L, z + (a.az ?? .02) * (1 - k) + (b.az ?? .02) * k]; const mv = aP ? Math.hypot(g[0] - aP[0], g[1] - aP[1]) : 0; if (mv > 12) aP = null; aSp += ((aP ? mv / Math.max(dt, .004) : 0) - aSp) * Math.min(1, dt * 8); aP = g;
  const v = [g[0] - E[0], g[1] - E[1]], l = Math.hypot(...v), rt = [v[1] / l, -v[0] / l, 0], h = S.tool === 'dial' ? sun : HIRU(), sn = at(SUNA, h), az = sn[1] * Math.PI / 180, len = Math.min(3.2, 1 / Math.tan(sn[0] * Math.PI / 180)), lit = WD ? stand(sm, fw, D, L, dt, h, k, [-Math.sin(az) * len, -Math.cos(az) * len]) : { sun: [-Math.sin(az) * len, -Math.cos(az) * len], li: hikari(N, SUNT, h, curN, S.tr ? nxtN : '', k) };
  /* 日なたと日かげを読む画（いま見えている景色の画）と、足もとの高さ */
  const B = S.tool === 'dial' ? pair(curN, cur) : null, Bn = B && S.tr ? pair(nxtN, nxt) : null, hv = e => e && (e[2] > .5 ? e[1] : e[0]), T0 = hv(B) || cur, T1 = S.tr ? hv(Bn) || nxt : T0, near = S.tr && k > .5 && nxt?.px, G = near ? nxt : cur, gn = near ? b : a;
  const st_ = { T: { a: T0.t, b: T1.t, p: a.p, q: b.p, y: a.yaw, z: b.yaw, k }, N, px: n => C.get(n)?.px, gz: (x, y, z) => jimen(G.px, gn.p, gn.yaw, x, y, z), hito: body === 'hito' && !WD, kuchi: !say.f.hidden || !pin.hidden || !hint.classList.contains('off') && !(now - S.t0 > 7000 && hint.classList.add('off')), E, R: rot(), tn: t, A: g, dt, walk: !!S.tr, sun: lit.sun, mi: MI && body === 'hito' ? (MQ.i = AU.i, MQ) : null, shade: mo === 3 && !AU.x ? 0 : .36, tint: at(TINT, h).map((v, i) => v * (LANT() && C.get(curN + '_old') ? 1 + [.10, 0, -.16][i] * xx : 1)), li: lit.li, extra: u => { gl.uniform1i(u.mode, mo); gl.uniform4f(u.saki, ...AU.saki); gl.uniform3f(u.wv, AU.x ? AU.wave : wave, AU.x ? 1 : fx, 0); gl.uniform4f(u.lamp, lamp[0], lamp[1], PL.maru ? -Math.max(.01, lamp[2]) : HM, HI[3]); gl.uniform4f(u.hb, ...HB); gl.uniform2f(u.res, W, H); gl.uniform1f(u.xk, xx); } }; const mu = mureStep(st_, a, xx); if (mu) MU.draw(0); AO.draw(st_); if (mu) MU.draw(1); KO(AO.V);
}
/* ---------- 世界をつなぐ（x/74 だけ） ---------- */
/* 空の色の表：いまの世界の遠い物が消えたあとに見える空は、同じ向きの空の色から始める */
const SKY = { t: null, k: null }, MK = { u: {}, p: null, t: null, f: null, sz: '' };
function maskDraw(sm, R, t, y, mo, xx) { const w = Math.ceil(W / 2), h = Math.ceil(H / 2), u = MK.u; if (MK.sz !== w + 'x' + h) { if (MK.t) { gl.deleteTexture(MK.t); gl.deleteFramebuffer(MK.f); } MK.t = plain(w, h, gl.LINEAR); MK.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, MK.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, MK.t, 0); MK.sz = w + 'x' + h; }
  put(7, null); gl.useProgram(MK.p); gl.bindFramebuffer(gl.FRAMEBUFFER, MK.f); gl.viewport(0, 0, w, h); gl.uniform1f(u.walk, S.tr ? 1 : 0); gl.uniformMatrix3fv(u.R, false, R); gl.uniform2f(u.tn, t[0], t[1]); gl.uniform2f(u.res, W, H); gl.uniform1f(u.yA, y); gl.uniform1i(u.mode, mo); gl.uniform1f(u.xk, xx); edge(u, sm); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); put(7, MK.t); }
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
async function place(i) { const p = WD.at[i]; if (p.L) return p; const u = new URL(p.ph, document.baseURI).href, M = await yomu(u + 'nodes.json', 'json'); p.base = u; p.all = []; p.L = { hito: [], ko: [], inu: [], shiju: [], tobi: [] };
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
    const span = L => Math.hypot(...[0, 1].map(i => N[L.at(-1)].p0[i] - N[L[0]].p0[i])); WD.at[d > 0 ? w : v].gate = { m: [0, 1].map(i => l1.p[i] + (f0.p[i] - l1.p[i]) * SH).concat(l1.p[2] - l1.h + (f0.p[2] - f0.h - l1.p[2] + l1.h) * SH), n, st: k0 > 0, r: Math.min(SEE, (span(A) + GP) / 2 - .8, (span(B) + GP) / 2 - .8) }; } }
/* 境目の向こうに見せる地点（近くに境目がなければ ''）。早めに読んでおく */
function gates() { const w = N[curN].w; return [1, -1].map(d => { const v = side(w, d), g = v == null || v === w ? null : WD.at[d > 0 ? w : v].gate; return g && { g, v, d }; }).filter(Boolean); }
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
function wkOne(s, n, E, t, R, dog, old, soft) { const q = old ? n + '_old' : n, e = n && C.get(q); let T = e, T2 = null, f = 0; if (e?.k && !old && S.tool === 'dial') { const p = pair(n, e); if (p) [T, T2, f] = p; else if (!soft) T = null; } if (!e?.k || !T?.t) { wkVoid(s); return false; } wkDraw(s, N[q], e, [T.t, T2?.t, f, (f > .5 ? T2 : T).f], E, t, R, dog); return true; }
function wkVoid(s) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
/* 向こうの世界を、境目より奥だけ描いておく。何も動いていなければ、前のこまの絵を使う */
let bdK = [];
let bdO = null;
function beyondDraw(sm, E, t, R, mo, X) { if (!sm) { bdK = []; return; } if (WK.sz !== W + 'x' + H) wkSize(); const e = C.get(sm.f), e2 = C.get(sm.f2), lan = S.tool === 'lantern' && X, p = S.tool === 'dial' ? pair(sm.f, e) : null, old = lan ? C.get(sm.f + '_old') : null; if (lan && !old?.k) want(sm.f + '_old', 'S');
  const K = [sm.f, e.t, e2?.k && e2.t, p?.[0].t, p?.[1].t, p?.[2], old?.k && old.t, ...E, S.yaw, S.pitch, W, H, mo === 2, sm.s, sm.c, OB.k]; if (K.length === bdK.length && K.every((v, i) => v === bdK[i])) return; bdK = K;
  const dog = mo === 2 ? 3.4 : 1, go = (n, a, b) => { gl.useProgram(WK.w); gl.bindVertexArray(WK.va); gl.enable(gl.DEPTH_TEST); edge(WK.u, sm); wkOne(WK.s[0], sm.f, E, t, R, dog, a, true); wkOne(WK.s[1], b ? sm.f2 : '', E, t, R, dog, a, true); gl.uniform4f(WK.u.sm, 0, 0, 0, 0); WK.sm = null; gl.disable(gl.DEPTH_TEST); wkJoin(.12, n); };
  go(4, false, !lan); if (old?.k) go(5, true, false); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bdO = old?.k ? WK.s[5] : WK.s[4]; }
function beyondBind(sm, X) { const o = bdO, near = C.get(sm.nn); put(1, WK.s[4].c); put(3, WK.s[4].z); put(5, o.c); put(13, o.z); put(14, S.tr ? WK.s[2].z : X?.d || cur.d);
  const tab = (n, e) => { const r = S.tool === 'dial' && pair(n, e); return r ? [r[0].sky || e?.sky, r[1].sky || r[0].sky || e?.sky, r[2]] : [e?.sky, e?.sky, 0]; }, y1 = N[sm.nn].yaw, y2 = N[sm.f].yaw, k = [...tab(sm.nn, near), ...tab(sm.f, C.get(sm.f)), y1, y2]; put(15, SKY.t); if (SKY.k && k.every((v, i) => v === SKY.k[i])) return; SKY.k = k;
  const u = new Uint8Array(4096); [0, 1].forEach(h => { const [p, q, x] = k.slice(h * 3), sh = (h ? y2 : y1) / (2 * Math.PI) * 32; for (let y = 0; y < 16; y++) for (let i = 0; i < 32; i++) { const a = ((i + sh) % 32 + 32) % 32, i0 = a | 0, f = a - i0, i1 = (i0 + 1) % 32; for (let c = 0; c < 3; c++) { const g = T => T[(y * 32 + i0) * 4 + c] * (1 - f) + T[(y * 32 + i1) * 4 + c] * f; u[((h * 16 + y) * 32 + i) * 4 + c] = p && q && k[0] && k[3] ? g(p) + (g(q) - g(p)) * x : 128; } } }); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE, u); }
/* こびっとの光と影は、足もとの世界のものに 1 秒ほどで替わる */
const LP = { p: null, q: null, m: 1 };
function stand(sm, fw, D, L, dt, h, k, sun) { const a = N[curN], b = S.tr ? N[nxtN] : a, wn = sm ? (sm.near ? b : a).w : a.w, u = sm ? sm.n[0] * fw[0] + sm.n[1] * fw[1] : 0, t = sm && u * D - sm.s - (Math.hypot(L, 2.236) - 2.236) * sm.c > 0 ? N[sm.f].w : wn; if (LP.q == null) LP.q = LP.p = t; if (t !== LP.q) { LP.p = LP.q; LP.q = t; LP.m = 0; } LP.m = Math.min(1, LP.m + dt * 1.1);
  const li = w => { const n = [curN, S.tr ? nxtN : curN, sm?.f].filter(n => n && N[n].w === w); return S.tr && n[0] === curN && n[1] === nxtN ? hikari(N, SUNT, h, curN, nxtN, k) : hikari(N, SUNT, h, n[0] || curN, '', 0); }, di = w => { const c = Math.cos(WD.at[w].th || 0), s = Math.sin(WD.at[w].th || 0); return [c * sun[0] - s * sun[1], s * sun[0] + c * sun[1]]; }, m = LP.m * LP.m * (3 - 2 * LP.m), mix = (x, y) => x && y ? x.map((v, i) => v + (y[i] - v) * m) : y || x; return m >= 1 ? { sun: di(LP.q), li: li(LP.q) } : { sun: mix(di(LP.p), di(LP.q)), li: mix(li(LP.p), li(LP.q)) }; }
/* 足もとの世界が替わった：言葉・問い・手ざわり・音・名前 */
function enter(w) { if (S.w === w) return; const was = S.w; S.w = w; const p = WD.at[w]; PL = p.place || {}; S.zn = false; lay(); toki(); ASK = PL.ask || ASK_; zone(); S.seq.tobi = p.L.tobi; marks(); tune(); if (S.tool === 'hat') { say.c.textContent = ''; hats(body); } else if (was != null && S.tool && !S.hp) L_('', null, S.tool === 'glasses' && mode === 2 ? (PL.eye?.dog || EYE.dog)[2] : LINE[S.tool][1]); }
/* 場所のなかの区切り（place.sub）：d が from より先に入ったら、言葉と問いと手ざわりを、そこのものに */
function zone(say_) { const p = WD ? WD.at[S.w].place || {} : window.__place || {}, z = p.sub, v = !!z && N[curN].d >= z.from; if (v === !!S.zn) return; S.zn = v; PL = v ? { ...p, ...z } : p; lay(); ASK = PL.ask || ASK_; if (say_ && S.tool && !S.hp && S.tool !== 'hat') { const l = LINE[S.tool]; L_(S.tool === 'lantern' ? l[0] : '', null, l[1]); } }
function arrive() { const w = N[curN].w; enter(w); tie(w); if (S.to != null) { const t = S.to; S.to = null; goTo(t); } else if (S.hp) carried(); }
function tune() { if (!ac) return; WD.at.forEach((p, i) => { if (i === S.w && !p.out) { p.out = ac.createGain(); p.out.gain.value = 0; p.out.connect(master); bed(p.place || {}, p.out, p.base); } p.out?.gain.setTargetAtTime(i === S.w ? 1 : 0, ac.currentTime, .45); }); }
/* 名前を押すと、その世界の境目が向こうから来て、足もとを通りぬける */
const door = w => { const L = WD.at[w].L.hito; return L[first(w, 'hito') || Math.min(1, L.length - 1)]; };
async function goTo(w) { const p = WD.at[w]; if (!p?.L || S.tr?.jump || (w === N[curN].w && !S.tr)) return; mark(w); S.hold = 0; if (S.tr) { S.to = w; return; } if (body !== 'hito') { if (S.tool === 'hat') equip(null); S.want = 'hito'; await setBody('hito'); } const n = door(w), e = await want(n, 'S'); if (!e?.k || S.tr) { mark(S.w); return; } for (const k of kinds()) want(n + k, 'S');
  const y = S.yaw, f = [-Math.sin(y), Math.cos(y)], a = N[curN], th = y - N[n].y0, q = N[n].p0, g = 1.6; pose(w, th, [a.p[0] + f[0] * g - Math.cos(th) * q[0] + Math.sin(th) * q[1], a.p[1] + f[1] * g - Math.sin(th) * q[0] - Math.cos(th) * q[1], a.p[2] - a.h - (q[2] - N[n].h)]);
  const l = S.last, s = l && l.n[0] * f[0] + l.n[1] * f[1] > .5 ? l.s : 0, q0 = s ? (Math.sqrt(49 + 4.016 * s * s) - 7) / (2 * s) : 1;
  nxt = e; nxtN = n; S.tr = { j: seq('hito').indexOf(n), k: 0, dir: 1, len: g, jump: { m: [a.p[0] + f[0] * g / 2, a.p[1] + f[1] * g / 2, a.p[2] - a.h], n: f, r: g / 2, q0 } }; hint.classList.add('off'); }
/* 名前の列 */
function mark(w) { document.querySelectorAll('#ring button').forEach(b => b.setAttribute('aria-current', +b.dataset.w === w)); }
function marks() { const r = $('#ring'); if (!r) return; for (const i of S.pl || []) if (!r.querySelector(`[data-w="${i}"]`)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.w = i; b.textContent = WD.at[i].n; b.onclick = () => goTo(i); r.insertBefore(b, [...r.children].find(x => +x.dataset.w > i) || null); } mark(S.w); }
/* 触れた所：境目の向こうなら、向こうの世界の面を、目から少しずつ進んで探す */
function reach(x, y) { const p = pick(x, y), E = N[curN].p, sm = p && seam(E, N[curN], N[curN]); if (!sm) return p; const h = p.r[0] * sm.n[0] + p.r[1] * sm.n[1], v = p.r[0] * sm.n[1] - p.r[1] * sm.n[0]; let z = .5; while (z < 301 && h * z - sm.s - (Math.hypot(v * z, 2.236) - 2.236) * sm.c < 0) z *= 1.03; if (p.d < z || z > 300) return p; const n = N[sm.f], P = C.get(sm.f).px; if (!P) return p;
  for (let d = z; d < 300; d *= 1.02) { const q = [0, 1, 2].map(i => E[i] + p.r[i] * d - n.p[i]), l = Math.hypot(...q), a = Math.atan2(-q[0], q[1]) - n.yaw, u = ((.5 - a / (2 * Math.PI)) % 1 + 1) % 1, w = .5 - Math.asin(q[2] / l) / Math.PI, k = (Math.min(P.height - 1, w * P.height | 0) * P.width + (u * P.width | 0)) * 4, e = (P.data[k] * 256 + P.data[k + 1]) / 65534, D = e > 1 ? 1e4 : .005 * Math.exp(e * 11.28978); if (D < l * 1.02 && D > l * .8) return { d, c: Math.round(P.data[k + 2] / 16), r: p.r }; } return { ...p, d: 1e4 }; }
/* ---------- 音 ---------- */
let ac, master, amb, on = false; const buf = {};
function audio() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); WD ? tune() : bed(PL, master, dbase); } ac.resume?.(); }
function bed(p, out, db) { for (const [n, g, lp] of p.amb || [['kaze', .5, 1], ['suzume', .22, 1]]) fetch((n.startsWith('./') ? db + 'snd/' + n.slice(2) : base + 'snd/' + n) + '.m4a').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.loop = true; v.gain.value = g; s.connect(v).connect(out); s.start(); }).catch(() => { }); }
function sound(v) { on = v; audio(); master.gain.linearRampToValueAtTime(v ? 1 : 0, ac.currentTime + .5); $('#snd').setAttribute('aria-pressed', v); }
function noise(len) { const k = 'n' + len; if (buf[k]) return buf[k]; const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return buf[k] = b; }
const ASHI = { hito: .5, ko: .42, inu: .25 };   /* 足音の間（秒）。自分の足音 */
const mae = () => window.__oto && !S.fumu, chakuru = () => false;   /* 島の音（oto.js）が板の響きを決まった時刻で鳴らすあいだは、こちらも同じ時刻で。S.fumu(秒, 強さ) を置いた頁では、足の着いた時に呼ぶ */
function foot() { if (!on || S.koko || chakuru()) return; const iv = mae() ? 0 : ASHI[body], T = iv ? S.tr.len / PACE[body] - .1 : 1.9; for (let t = .05; t < T; t += iv || .35) oto1(t, 1); }
function oto1(t, v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(1); f.type = 'bandpass'; const jari = MI && body === 'hito' && MI[AU.i].ashi === 'jari'; f.frequency.value = body === 'tobi' ? 3000 : jari ? 1500 + Math.random() * 900 : 420 + Math.random() * 160; f.Q.value = jari ? .45 : .7; const a = ac.currentTime + t; g.gain.setValueAtTime(0, a); if (jari) for (let i = 0; i < 9; i++) g.gain.linearRampToValueAtTime((i % 2 ? .02 : .06 + .06 * Math.random()) * v, a + .012 + i * .016); else g.gain.linearRampToValueAtTime(.09 * v, a + .012); g.gain.exponentialRampToValueAtTime(.001, a + (jari ? .2 : .15)); s.connect(f).connect(g).connect(master); s.start(a, Math.random() * .5, .24); }
function call() { AO?.react(); wave = 0; dirty = 2; setTimeout(cry, ac ? 0 : 60); }
function cry() { if (!ac) audio(); sound(true); koe(); }
function koe() { const go = (t, g0) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.frequency.setValueAtTime(7800, a); o.frequency.exponentialRampToValueAtTime(4300, a + .05); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(g0, a + .008); g.gain.exponentialRampToValueAtTime(.0005, a + .07); o.connect(g).connect(master); o.start(a); o.stop(a + .09); }; for (let i = 0; i < 3; i++) { go(i * .5, .16); go(i * .5 + .16, .03); } }
function feel(x, y) { const p = WD ? reach(x, y) : pick(x, y); if (!p) return; AO?.reach(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); const f = FEEL[p.c]; touch = [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .13, 2.6]; dirty = 2; if (!f || p.d > 400) { pinTo(x, y, p.d > 400 ? '空' : '壁', '手が、とどかない。'); return; } pinTo(x, y, f[0], one(f[1]));
  audio(); if (!on) sound(true); const a = ac.currentTime + .005, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(1); s.loop = true; b.type = 'bandpass'; b.frequency.value = f[2]; b.Q.value = 1.1; g.gain.setValueAtTime(0, a); const n = Math.round(f[4] * .6); for (let i = 0; i < n; i++) { const t = a + i / n * .6 + Math.random() * .008; g.gain.setValueAtTime(.32 * (1 - f[3] * Math.random()), t); g.gain.linearRampToValueAtTime(.32 * (1 - f[3]), t + .3 / f[4]); } g.gain.linearRampToValueAtTime(0, a + .66); s.connect(b).connect(g).connect(master); s.start(a); s.stop(a + .7); navigator.vibrate?.(Array.from({ length: Math.min(18, n) }, (_, i) => i % 2 ? Math.round(500 / f[4]) : Math.round(6 + 14 * f[3]))); }
/* ---------- 道具と言葉 ---------- */
let mode = 0; const say = { f: $('#fr'), t: $('#sayT'), l: $('#sayL'), c: $('#ctl') }, hint = $('#hint'), pin = $('#pin'); let qT = 0, pT = 0, pR = null;
/* 一行の言葉：事実 → しばらくして、外で確かめる問い */
const sweep = (e, ms) => { RM || e.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ms, easing: 'cubic-bezier(.22,.61,.36,1)' }); };
function L_(l, t, q) { clearTimeout(qT); if (t != null) say.t.textContent = t; const w = s => { if (say.l.textContent !== s) { say.l.replaceChildren(...(s ? s.split(/(?<=[。？]) /) : []).flatMap((x, i) => { const e = document.createElement('span'); e.append(...x.split(/(?<=、)/).map(c => Object.assign(document.createElement('span'), { textContent: c }))); return i ? [' ', e] : [e]; })); sweep(say.l, 320); } };   /* 折り返すときは、文の切れ目か読点で */
  w(l || q || ''); if (l && q) qT = setTimeout(() => w(q), 3600); say.f.hidden = !(l || q); }
/* 触れた所に付く札。景色を見回しても、その所を指したまま */
function pinTo(x, y, n, l) { clearTimeout(pT); pR = ray(x, y); pin.hidden = false; pin.className = (x > innerWidth * .56 ? 'l' : '') + (y < innerHeight * .26 ? ' d' : ''); pin.querySelector('b').textContent = n; pin.querySelector('span').textContent = l; pinAt(); say.f.style.visibility = 'hidden'; sweep(pin.querySelector('p'), 220); pT = setTimeout(pinOff, 2800); }
function pinOff() { pR = null; pin.hidden = true; say.f.style.visibility = ''; }
function pinAt() { const m = rot(), t = tans(), d = i => pR[0] * m[i] + pR[1] * m[i + 1] + pR[2] * m[i + 2], f = d(3); if (f < .1 || S.tr) { pinOff(); return; } const sp = innerWidth <= 760 && innerHeight > 520; pin.style.translate = pin.firstElementChild.style.translate = ''; (sp ? pin.firstElementChild : pin).style.translate = `${((d(0) / f / t[0] + 1) / 2 * innerWidth).toFixed(1)}px ${((1 - d(6) / f / t[1]) / 2 * innerHeight).toFixed(1)}px`; }
const chip = (t, p, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', p); b.onclick = () => { [...say.c.querySelectorAll('button')].forEach(x => x.setAttribute('aria-pressed', x === b)); f(); }; say.c.append(b); return b; };
function eye(k) { mode = k === 'bee' ? 1 : 2; fxT = 1; fx = 1; const e = PL.eye?.[k] || EYE[k]; L_(e[1], null, e[2]); dirty = 2; }
function bodyTo(b) { S.want = b; L_('', null, BODY[b][2] || LINE.hat[1]); setBody(b); }
const high = b => { const h = N[S.seq[b][0]].h; return h < .1 ? Math.round(h * 100) + ' cm' : h.toFixed(1) + ' m'; };
function clock(v) { sun = v; const m = Math.round(v * 12) * 5; say.c.querySelector('output').textContent = (m / 60 | 0) + ':' + String(m % 60).padStart(2, '0'); say.c.style.setProperty('--p', (v - SUNT[0][1]) / (SUNT.at(-1)[1] - SUNT[0][1])); dirty = 2; }
function mukou() { const a = N[curN], m = WD && !S.tr && seam(a.p, a, a); if (!m || m.s > 14 || m.n[1] * Math.cos(S.yaw) - m.n[0] * Math.sin(S.yaw) < .6) return null; const l = N[curN + '_old'] && WD.at[N[m.f].w].place?.line?.lantern; return l ? [one(l[0]).replace(/^灯りの中に、/, ''), l[1]] : N[curN + '_old'] ? ORG[2].lantern : null; }
/* 画のない道具は、境目を通って次の世界へ持っていき、着いてから働かせる */
const tm = n => SUNT.some(t => t[2] && N[n + '_' + t[2]]);
/* 画がまだない地点でダイヤル（時刻）やランタン（昔）を選んだら、いちばん近い、画のある地点へ */
const ARI = { dial: tm, lantern: n => !!N[n + '_old'] };
/* 離れた地点へ運ぶときは、道に対する向きを保つ。世界の向きのままだと、道が曲がっている所で、案内や道の先が画面の外へ出る */
const mukeru = (a, b) => { if (!N[a] || N[a].w !== N[b].w || Math.abs(N[a].d - N[b].d) < 3) return; const y = N[b].yaw - N[a].yaw; S.yaw += Math.atan2(Math.sin(y), Math.cos(y)); S.aim = null; };
async function hop() { const k = S.tool, ok = ARI[k], d = N[curN].d, w = N[curN].w, L = seq('hito').filter(n => N[n].w === w && ok(n)); if (!L.length || S.tr) return; const n = L.reduce((a, b) => Math.abs(N[b].d - d) < Math.abs(N[a].d - d) ? b : a), e = await want(n, 'S'); if (!e || S.tool !== k || S.tr || ok(curN)) return; S.i = seq('hito').indexOf(n); mukeru(curN, n); S.fade = 1; cur = e; curN = n; nxt = null; ext = null; xk = 0; zone(); around(); dirty = 2; ends(); }
const can = (k, w) => { const L = WD.at[w].L; return k === 'hat' ? !!L.ko?.length : k === 'lantern' ? L.hito.some(n => N[n + '_old']) : k === 'dial' ? L.hito.some(tm) : true; }, next = k => { for (let i = 1; i < WD.at.length; i++) { const w = (S.w + i) % WD.at.length; if (WD.at[w].L && can(k, w)) return w; } return -1; };
function carried() { const k = S.hp; S.hp = null; if (!k || k !== S.tool) return; if (k === 'hat') { say.c.textContent = ''; hats('ko'); bodyTo('ko'); return; } const l = k === 'lantern' && mukou() || LINE[k]; L_(l[0], null, l[1]); if (ARI[k]?.(curN) === false) hop(); }
function equip(k) {
  S.hp = null; if (k === S.tool) k = null; const was = S.tool; S.tool = k; AO?.use(k); tou_(null); say.c.textContent = ''; pinOff(); xk = 0; extN = ''; wave = -1; if (was === 'hat' || body !== 'hito') { S.want = 'hito'; setBody('hito'); }
  if (!['glasses', 'phones'].includes(k)) { fxT = 0; fx = 0; mode = 0; } document.querySelectorAll('#tools button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); cv.classList.toggle('go', !k); $('#tools').classList.toggle('on', !!k); if (k) $('#tools').style.setProperty('--x', (TOOLS.findIndex(t => t[0] === k) + .5) / TOOLS.length);
  if (!k) { L_('', ''); dirty = 2; return; } document.documentElement.classList.add('used'); S.used = 1; na(0); if (!RM) say.f.animate([{ transform: 'scale(1.05)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' }); hint.classList.add('off'); const ln = k === 'lantern' && mukou() || LINE[k]; L_(ln[0], TOOLS.find(t => t[0] === k)[1], ln[1]);
  if (k === 'glasses') { chip('ミツバチ', true, () => eye('bee')); chip('犬', false, () => eye('dog')); eye('bee'); }
  if (k === 'phones') { mode = 3; fx = fxT = 1; chip('声を出す', false, call).className = 'hud do'; say.c.append(document.createElement('output')); call(); }
  if (WD && k && !can(k, S.w)) { const w = next(k); if (w >= 0) { S.hp = k; L_(WD.at[w].n + 'へ', null, ''); goTo(w).then(() => { if (!S.tr && S.hp) carried(); }); } }
  if (k === 'dial') { sun = HIRU(); const r = document.createElement('input'), o = document.createElement('output'); r.type = 'range'; r.min = SUNT[0][1]; r.max = SUNT.at(-1)[1]; r.step = .01; r.value = sun; r.setAttribute('aria-label', '時刻'); say.c.append(o, r); r.oninput = () => { clock(+r.value); AO?.time(); }; clock(sun); around(); }
  if (k === 'glove') touch = [AO?.s.scr?.x < -.12 ? .42 : -.42, innerWidth < innerHeight ? -.22 : -.16, .13, 3];   /* 手をかざした所が、浮き彫りになって四秒ほど見える（案内に重ならない側に） */
  if (k === 'lantern') { mode = 4; lampK = 0; lampT = [.12, .05]; around(); }
  if (!S.hp && ARI[k]?.(curN) === false) hop();
  if (k === 'hat' && S.hp !== 'hat') { hats('ko'); bodyTo('ko'); }
  dirty = 2;
}
function hats(now) { for (const b in BODY) if (has(b)) chip(BODY[b][0], b === now, () => bodyTo(b)).append(Object.assign(document.createElement('small'), { textContent: high(b) })); }
const ASK_ = ['いま、いちばん遠くに見えるものは？', '足もとの影は、どちらへ伸びている？', '同じ道でも、鳥には別の道。']; let ASK = PL.ask || ASK_, ask = 0;
function meet() { if (!S.tool) L_('', ''); }
/* 歩いて止まったら、その場所の問いを、一度だけ */
const toi = {}; let aT = 0;
function tou() { clearTimeout(aT); if (MI && body === 'hito') { const f = () => { const i = AO?.gi?.(); if (i == null || S.tr || S.tool || S.hold || S.koko || toi['m' + i]) return; if (AO.tag || !AU.said[i] || MI[i - 1]?.hen && AU.d < MI[i - 1].hen[0]) { aT = setTimeout(f, 900); return; } toi['m' + i] = 1; tou_(MI[i].q, 6500); }; aT = setTimeout(f, 700); return; } const w = S.w ?? 0, z = w + (S.zn ? 's' : ''); if (toi[z] || S.tool || S.hold || S.koko) return; aT = setTimeout(() => { if (S.tr || S.tool || S.hold || S.koko || (S.w ?? 0) !== w) return; toi[z] = 1; tou_(ASK[ask++ % ASK.length], 6500); }, 700); }
/* ---------- 手 ---------- */
let drag = null; const keys = {}; let holdT = 0;
cv.addEventListener('pointerdown', e => { if (e.button) return; if (!$('#menu').hidden) { $('#menu').hidden = true; $('#menuB').setAttribute('aria-expanded', false); return; } cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mv: 0, lamp: false }; S.vy = S.vp = 0; S.aim = null; cv.classList.add('drag');
  if (S.tool === 'lantern') { const lx = (lamp[0] + 1) / 2 * innerWidth, ly = (1 - lamp[1]) / 2 * innerHeight; if (Math.hypot(e.clientX - lx, e.clientY - ly) < lamp[2] * innerHeight / 2 * .95) drag.lamp = [lx - e.clientX, ly - e.clientY]; }
  if (S.tool === 'glove') feel(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => { if (!drag) { if (S.tool === 'lantern' && e.pointerType === 'mouse') { lampT = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; AO?.lookAt(...lampT); } return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(8, performance.now() - (drag.tm || drag.t)); drag.x = e.clientX; drag.y = e.clientY; drag.tm = performance.now(); drag.mv += Math.abs(dx) + Math.abs(dy);
  if (drag.lamp && e.pointerType !== 'mouse') { lampT = [(e.clientX + drag.lamp[0]) / innerWidth * 2 - 1, 1 - (e.clientY + drag.lamp[1]) / innerHeight * 2]; AO?.lookAt(...lampT); return; }
  const f = 2 * Math.atan(tans()[1]) / innerHeight; S.yaw += dx * f; S.pitch += dy * f; S.vy = dx * f / dt * 700; S.vp = dy * f / dt * 700; if (S.tool === 'glove') { touch[0] = e.clientX / innerWidth * 2 - 1; touch[1] = 1 - e.clientY / innerHeight * 2; } dirty = 2; });
const up = e => { if (!drag) return; const d = drag; drag = null; cv.classList.remove('drag'); if (d.mv < 9 && performance.now() - d.t < 500 && e.type === 'pointerup') tap(e.clientX, e.clientY); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function ahead() { let d = S.yaw - N[curN].yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < Math.PI / 2 ? 1 : -1; }
function tap(x, y) { if (S.tool === 'glove') return; const p = pick(x, y); if (!p) return; const n = N[curN]; if (AO?.hit(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)) { AO.greet(); if (!S.tool) { hint.classList.add('off'); const m = MI && MI[AO.gi?.() ?? 0]; tou_(m ? (ask++ % 2 ? m.t : m.q) : ASK[ask++ % ASK.length], 7000); } return; } AO?.lookAt(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); if (S.tool === 'phones') { call(); return; }
  const a = Math.atan2(-p.r[0], p.r[1]); let d = a - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (!S.koko) step(Math.abs(d) < Math.PI / 2 ? 1 : -1); }
function holdBtn(b, dir) { const st = e => { e.preventDefault(); const s = dir * (S.tr ? S.tr.dir * dir : 1); S.hold = dir; step(dir); }, en = () => { if (S.hold === dir) S.hold = 0; }; b.addEventListener('pointerdown', st); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, en)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(dir); } }); b.addEventListener('contextmenu', e => e.preventDefault()); }
holdBtn($('#fwd'), 1); holdBtn($('#back'), -1);
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Escape') { if (!$('#about').hidden) { $('#about').hidden = true; return; } $('#menu').hidden = true; if (S.tool) equip(null); return; } if (/^[1-6]$/.test(k)) { equip(TOOLS[k - 1][0]); return; } keys[k] = 1; dirty = 2; if (k === 'ArrowUp' || k === 'w') { S.hold = cur ? ahead() : 1; step(S.hold); e.preventDefault(); } if (k === 'ArrowDown' || k === 's') { S.hold = cur ? -ahead() : -1; step(S.hold); e.preventDefault(); } });
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete keys[k]; if (['ArrowUp', 'w', 'ArrowDown', 's'].includes(k)) S.hold = 0; }); addEventListener('blur', () => { S.hold = 0; for (const k in keys) delete keys[k]; });
addEventListener('wheel', e => { if (!$('#about').hidden || Math.abs(e.deltaY) < 8 || !cur || S.koko) return; step(e.deltaY < 0 ? 1 : -1); }, { passive: true });
$('#snd').onclick = () => sound(!on); $('#menuB').onclick = () => { const m = $('#menu'); m.hidden = !m.hidden; $('#menuB').setAttribute('aria-expanded', !m.hidden); }; $('#aboutB').onclick = () => { $('#about').hidden = false; $('#menu').hidden = true; $('#aboutX').focus(); }; $('#aboutX').onclick = () => { $('#about').hidden = true; };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
for (const [k, n] of TOOLS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', 'false'); b.className = 'hud'; b.innerHTML = `<img src="${base}tool/${k}.webp" alt="" draggable="false"><span>${n.replace(/(メガネ|ヘッドホン|ダイヤル|ランタン|ぼうし|グローブ)$/, '<br>$1')}</span>`; b.setAttribute('aria-label', n); b.firstChild.onerror = e => { e.target.onerror = null; setTimeout(() => { e.target.src += '?2'; }, 700); }; b.onclick = () => equip(k); $('#tools').append(b); }
let nT = 0; function na(v) { clearTimeout(nT); nT = setTimeout(() => $('#tools').classList.toggle('na', v && !S.used), v ? 600 : 0); } $('#tools').classList.add('na');   /* 道具の名：一つ使うまでは、立ち止まっているあいだ出しておく */
/* ---------- この場所を歩く：本当にその道にいる人の足と向きに合わせる（中身は koko.js。押したときだけ、位置と向きの許可を求める） ---------- */
async function stand_(n) { const w = N[n].w, L = WD ? WD.at[w].L[body] : seq(body), m = body === 'hito' || !L?.length ? n : L.reduce((a, q) => Math.abs(N[q].d - N[n].d) < Math.abs(N[a].d - N[n].d) ? q : a); if (body !== 'hito' && m === n) { equip(null); S.want = null; body = 'hito'; } S.hold = 0; S.go = 0; S.to = null; const e = await want(m, 'S'); if (!e) return; await Promise.all(kinds().map(k => want(m + k, 'S'))); nxt = null; S.tr = null; ext = null; xk = 0; cur = e; curN = m; if (WD) arrive(); zone(); S.i = seq(body).indexOf(m); around(); ends(); dirty = 2; }
function tock() { if (!on) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = ac.currentTime + .01; s.buffer = noise(1); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 5; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.5, a + .004); g.gain.exponentialRampToValueAtTime(.001, a + .07); s.connect(f).connect(g).connect(master); s.start(a, Math.random() * .5, .1); }
const NO = p => (/\/(\d\d)\/ph\/$/.exec(new URL(p, document.baseURI).href) || [])[1], TOUCH = matchMedia('(pointer: coarse)').matches; let KM = null;
if ('geolocation' in navigator && (WD ? WD.at.map(p => p.ph) : [dbase]).some(p => ['09', '12', '14'].includes(NO(p)))) {
  const lab = 'この場所を歩く', B = [$('#menu').insertBefore(document.createElement('button'), $('#menu').firstChild)], load = () => KM ||= import(base + 'koko.js?v=3').then(m => m.make({ S, cv, at: stand_, say: t => L_(t, t && 'この場所'), step: d => S.tr ? false : step(d), tick: tock, link: (t, u) => { const x = say.c.querySelector('a'); if (!u) { x?.remove(); return; } if (x || S.tool) return; const a = document.createElement('a'); a.className = 'hud do'; a.href = u; a.textContent = t; say.c.append(a); },
    places: () => (WD ? S.pl : [0]).map(w => ({ w, ph: new URL(WD ? WD.at[w].ph : dbase, document.baseURI).href, no: NO(WD ? WD.at[w].ph : dbase), th: WD && WD.at[w].th || 0, L: (WD ? WD.at[w].L.hito : S.seq.hito).map(n => ({ n, p: N[n].p0 || N[n].p })) })),
    again: () => { if (S.tool === 'lantern') lampK = 0; else if (S.tool === 'phones') call(); }, sync: v => B.forEach(b => { b.textContent = v ? '歩くのをやめる' : lab; b.setAttribute('aria-pressed', v); }) }));
  if (TOUCH) { const b = document.createElement('button'); b.id = 'koko'; b.className = 'hud'; $('#hint').after(b); B.push(b); setTimeout(load, 2500); } $('#menuB').addEventListener('click', load);
  B.forEach(b => { b.type = 'button'; b.textContent = lab; b.setAttribute('aria-pressed', false); b.onclick = () => { $('#menu').hidden = true; $('#menuB').setAttribute('aria-expanded', false); hint.classList.add('off');
    const on_ = S.kk?.on; if (!on_) { for (const E of ['DeviceOrientationEvent', 'DeviceMotionEvent']) window[E]?.requestPermission?.().catch(() => { }); sound(true); } load().then(k => { S.kk = k; on_ ? k.stop() : k.start(); }).catch(() => { KM = null; L_('読み込めませんでした。もう一度、押してください。', ''); }); }; }); }
/* こびっとは、景色の最初の一枚を待たせない。読めた時に、そっと現れる。読みかけで切れたら、作り直す */
async function aoiYomu() { for (let i = 0; i < 4; i++) try { return await AO.ready; } catch (e) { console.warn(e); await new Promise(q => setTimeout(q, 300 << i)); AO = i < 3 ? tsukuru() : null; AO?.ready.catch(() => { }); gl.useProgram(prog); } }
/* ---------- はじまり ---------- */
(async () => {
  if (!gl) { L_('この端末では 3D の景色を開けません。', ''); return; } initGL(); addEventListener('resize', size); size();
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  S.seq = { hito: [], ko: [], inu: [], shiju: [], tobi: [] }; if (WD) { let i = Math.max(0, WD.at.findIndex(p => p.k === Q.get('at'))), p = null; for (let n = 0; n < WD.at.length && !p; n++) p = await place((i + n) % WD.at.length).then(q => q.L.hito.length > 1 ? q : null).catch(() => null); const w = WD.at.indexOf(p); weave(); curN = p.L.hito[Math.max(0, Math.min(p.L.hito.length - 1, +(Q.get('node') || first(w, 'hito'))))]; enter(w); }
  else N = await yomu(dbase + 'nodes.json', 'json'); if (!WD) for (const n in N) { const m = n.match(/^([a-z]+)_(\d+)$/); if (m && S.seq[m[1]]) S.seq[m[1]][+m[2]] = n; } for (const k in S.seq) if (!WD) S.seq[k] = S.seq[k].filter(Boolean).sort((a, b) => N[a].d - N[b].d);
  const st = WD ? S.seq.hito.indexOf(curN) : Math.max(0, Math.min(S.seq.hito.length - 1, +(Q.get('node') || S.seq.hito.indexOf(PL.start)))); S.i = st; curN = S.seq.hito[st]; if (!WD) zone(); S.yaw = N[curN].yaw; aoiYomu(); cur = await want(curN, 'S'); ends(); requestAnimationFrame(frame); S.ready = true; S.t0 = performance.now(); around(); meet();
  if (WD) Promise.allSettled(WD.at.map((p, i) => place(i))).then(async () => { weave(); around(); for (const i of S.pl) { const e = await want(door(i), 'S'); if (e) e.pin = true; } for (const i of S.pl) await want(door(i), 'M'); });
  const tk = { see: 'glasses', listen: 'phones', clock: 'dial', record: 'lantern', words: 'hat', feel: 'glove' }, t = Q.get('tool'); if (t) { const k = tk[t] || t; if (TOOLS.some(x => x[0] === k)) equip(k); }
  S.api = { goTo, seam: () => WD && S.last, nodes: () => N, ao: () => AO, equip, step, want, pick, clock, setSun: clock, lampTo: (x, y) => { lampT = [x, y]; }, state: () => ({ i: S.i, body, tool: S.tool, lv: cur?.lv, tr: !!S.tr, n: curN }) };
})();
