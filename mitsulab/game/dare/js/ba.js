/* © mitsulab. 場（ba）。氷川参道の、位置・面・光・空・音の当たり方など、量だけを置く。だれの見え方でもない。
   それぞれの量は、GPU 側の式と、触れた一点を読む JS 側の式を、並べて書く（同じ計算）。 */
export const CAM = { pc: { f: 1.0625, hx: .502, hy: .515, as: 1.6 }, sp: { f: .98, hx: .502, hy: .508, as: .5 } };
export const ME = 1.542;                                  // 目の高さ（m）
export const HI = [.3766, .4195, -.826];                  // 太陽の向き（右・上・奥）。冬の午前、高さ約25度
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/* 光の色：赤・緑・青・紫外。紫外の量は目安（空の光に多く、低い日の光に少ない） */
const NI = [2.728, 2.117, 1.462, .80], SO = [.235, .285, .375, .44], TEN = [.86, 1.13, 1.62, 1.32];
/* 物ごとの、紫外の返し方の目安（青の返しに対する比）。葉・樹皮・朱は低く、石は中くらい */
const KUV = [1, .84, .55, .46, .90, .72, .50, .42, .46, .30, .85, .50];
/* 空の光。見上げる角度 t（縦÷奥行き）の式。画には焼かない */
const SORA = [[9.4796, -4.6604, -1.3926, .9203], [12.5054, -7.6206, -.7913, 1.0564], [8.8429, -6.3857, -.0407, .8823]];
const sora = (c, t) => { const x = cl(t, 0, .46), f = k => ((k[0] * x + k[1]) * x + k[2]) * x + k[3]; return c === 3 ? TEN[3] * (.45 + .55 * f(SORA[2])) : TEN[c] * f(SORA[c]); };
/* 菜の花のひとかたまり。立体から描き出した、返し方・光の届き方（nanohana.py）。b＝場の中の四角 */
export const HANA = { pc: null, sp: null };
export const rui = g => g >= 32 ? 9 : g >= 16 ? 6 : g;      // 番号 → 物の類
export const RUI = ['空', '石だたみ', '土の道', '植えこみの土', '縁の石', '石垣', '木', '落ち葉', '葉', '灯籠', '遠くの町', '草'];

/* 足あと。だれが、どこを、どちらへ。x か z に沿って、歩幅ごとに一つ。muki＝進んだ向き、owari＝いちばん新しい所 */
export const ASHI = [
  { yoko: 0, c: -.72, a: .22, k: .33, f: 1.0, ho: .68, r: .09, muki: 1, owari: 26 },   // ひとり目：鳥居のほうへ
  { yoko: 0, c: .62, a: .16, k: .28, f: .2, ho: .66, r: .09, muki: -1, owari: 2.6 },    // ふたり目：こちらへ
  { yoko: 1, c: 6.4, a: .45, k: .75, f: .6, ho: .30, r: .055, muki: 1, owari: 3.4 },     // いぬ：道を横ぎって、右の灯籠へ
];
const KAZE = [.80, .60];                                  // 風の向き（右・奥へ）
const NIOI = [0, .10, .45, .75, .12, .12, .55, .9, .5, .25, 0, .6];   // 物そのものの匂いの強さ（目安）
/* なだらかなゆらぎ（GPU の hh・nn・no2 と同じ計算） */
const fr = x => x - Math.floor(x), hh = (x, y) => { let a = fr(x * .1031), b = fr(y * .1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
export const nn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), f = s(x - i), g = s(y - j); return (hh(i, j) * (1 - f) + hh(i + 1, j) * f) * (1 - g) + (hh(i, j + 1) * (1 - f) + hh(i + 1, j + 1) * f) * g; };
const no2 = (x, y) => { let a = (x * .8 + y * .6) * .55, b = -x * .6 + y * .8; const p = nn(a * 1.3 + 7, b * 1.3 + 7), q = nn(a * 1.3 + 31, b * 1.3 + 31); a += .6 * p; b += .6 * q; const t = cl((nn(a * 2.1, b * 2.1) * .62 + nn(a * 5.3, b * 5.3) * .38 - .3) / .48); return t * t * (3 - 2 * t); };
const ashi = (n, p, T) => { const A = ASHI[n], y = A.yoko, s = y ? p[0] : p[2], o = y ? p[2] : p[0], mi = x => A.c + A.a * Math.sin(A.k * x + A.f), i = Math.floor(s / A.ho + .5), si = i * A.ho, q = mi(si) + (Math.abs(i) % 2 ? A.r : -A.r), k = (A.owari - s) * A.muki, w = k > -.3 ? Math.exp(-Math.max(0, k) / 11) : 0, na = nn(p[0] * 16 + i * 3, p[2] * 11 + i * 3), e = Math.exp(-((((s - si) / (y ? .062 : .155)) ** 2 + ((o - q) / (y ? .052 : .078)) ** 2) ** 1.35)) * (.45 + .8 * na) + .22 * Math.exp(-(((s - si) / .24) ** 2) - ((o - q) / .17) ** 2), d = (o - mi(s)) * (y ? KAZE[1] : KAZE[0]); return { i, ato: w ? e * (.35 + .65 * w) : 0, tada: (d > 0 ? Math.exp(-d / .8) : Math.exp(-((d / .12) ** 2))) * w * (.18 + 1.15 * no2(p[0] - KAZE[0] * T * .22, p[2] - KAZE[1] * T * .22)) * .9 }; };
/* 虫。目の前を、三びきが飛ぶ。[x, y, z] */
export const mushi = (i, T) => { const a = T * .42 + i * 2.1; return [Math.sin(a * 1.3 + i) * .55 - .12 + (i - 1) * .3, ME - .02 + .20 * Math.sin(a * 1.9 + i * 2), 1.75 + i * .22 + .3 * Math.cos(a)]; };

export const GLBA = `
uniform sampler2D uK,uH,uM;uniform vec4 uC;/* f,hx,hy,as */uniform sampler2D uJ1,uJ2;uniform vec4 uJb;uniform vec2 uJz;/* 花の奥行き・近づき */uniform vec3 uHi;uniform float uT;uniform vec4 uFu;/* 触れた所 x,y,z と番号 */
const float KUV[12]=float[12](${KUV.map(v => v.toFixed(2)).join(',')});
const float NIOI[12]=float[12](${NIOI.map(v => v.toFixed(2)).join(',')});
uniform float uTa;uniform vec4 uFk,uFkA,uKuA[4],uKuB[4];uniform sampler2D uKoA,uKoB,uKo2A,uKo2B;vec2 gQ_;float gT;vec4 gFk;bool gKo;
/* その子だけの画と数（model/名前.js の ga と ku） */
vec4 ko(vec2 u){return gKo?textureLod(uKoB,u,0.):textureLod(uKoA,u,0.);}vec4 ko2(vec2 u){return gKo?textureLod(uKo2B,u,0.):textureLod(uKo2A,u,0.);}vec4 ku(int i){return gKo?uKuB[i]:uKuA[i];}
vec2 gM;vec2 mus(vec2 u);vec2 gQ0;
uniform vec3 uCm;/* 目の場所：右・上・奥（元の目から何 m） */uniform vec4 uAk;/* 動きの名ごり・声からの秒・前の声からの秒・強さ */uniform vec4 uGz;/* 見ている所 u,v・中心だけくっきり見る度合い */
vec3 gR,gRn,gRw,gP;float gH,gA,gS,gE,gHw,gAw,gSw,gZ,gG,gD,gU,gUw,gF;int gB;
float q2(float v){return v*v;}
float yama(float a,float b,float c){return exp(-q2((a-b)/c)*.5);}
vec4 hik(vec2 u,float l){vec2 e=vec2(.0006);vec2 a=clamp(u,e,1.-e)*.5;return vec4(q2(textureLod(uH,a,l).r)*1.5,q2(textureLod(uH,a+vec2(.5,0),l).r)*2.,textureLod(uH,a+vec2(0,.5),l).r,q2(textureLod(uH,a+vec2(.5),l).r)*1.8);}
int rui(float g){return g>31.5?9:g>15.5?6:int(g+.5);}
float bango(vec2 u){return floor(texelFetch(uM,ivec2(clamp(u,0.,.9999)*vec2(textureSize(uM,0))),0).r*255.+.5);}
vec3 basho(vec2 u,float z){return vec3((u.x-uC.y)*uC.w/uC.x*z,(uC.z-u.y)/uC.x*z+${ME},z);}
uniform sampler2D uKt;float okuZ(vec2 u){return 2.*exp2(textureLod(uKt,clamp(u,.0006,.9994),2.6).g*8.2288);}
/* 歩いた目から見た点を、場の点にもどす。地面は式で、ほかは奥行きをたどる */
vec2 aruku(vec2 u){if(dot(uCm,uCm)<1e-7)return u;vec2 r=vec2((u.x-uC.y)*uC.w,uC.z-u.y)/uC.x;float te=r.y<-.004?(${ME}+uCm.y)/-r.y:260.,t=.9,a=t,b=te;vec2 q=u;bool hit=false;float k=pow(te/t,1./20.);
 /* 人の目：まわりがぼけるので、奥行きの段で空や枝が切れて見える。地面は式で、14m より先はひとつづきの幕として動かす */
 if(uGz.z>0.){te=min(te,14.);vec3 P=vec3(uCm.x+r.x*te,uCm.y+r.y*te,uCm.z+te);return vec2(uC.y+P.x/P.z*uC.x/uC.w,uC.z-P.y/P.z*uC.x);}
 for(int i=0;i<20;i++){float n=min(t*k,te);vec3 P=vec3(uCm.x+r.x*n,uCm.y+r.y*n,uCm.z+n);q=vec2(uC.y+P.x/P.z*uC.x/uC.w,uC.z-P.y/P.z*uC.x);float z=okuZ(q);if(z<P.z&&n<te*.93){a=t;b=n;hit=true;break;}t=n;}
 if(!hit){vec3 P=vec3(uCm.x+r.x*te,uCm.y+r.y*te,uCm.z+te);return vec2(uC.y+P.x/P.z*uC.x/uC.w,uC.z-P.y/P.z*uC.x);}
 for(int i=0;i<5;i++){float n=(a+b)*.5;vec3 P=vec3(uCm.x+r.x*n,uCm.y+r.y*n,uCm.z+n);q=vec2(uC.y+P.x/P.z*uC.x/uC.w,uC.z-P.y/P.z*uC.x);if(okuZ(q)<P.z)b=n;else a=n;}return q;}
void yomi(vec2 u0){gQ0=u0;vec2 u=aruku(u0);gQ_=u;float bo=max(0.,log2(uJz.y)*.95-.25);if(uGz.z>0.){float e=length((u0-uGz.xy)*vec2(uC.w,1.))/uC.x*57.3;bo+=uGz.z*max(0.,log2((1.+e/2.3)/2.2));}vec3 k=textureLod(uK,u,bo).rgb;gR=k*k*1.2;{vec3 n=textureLod(uK,u,2.3+bo).rgb;gRn=n*n*1.2;}vec4 h=hik(u,bo);gH=h.x;gA=h.y;gS=smoothstep(.07,.93,h.z);gE=h.w;vec4 m=texture(uM,u);gG=bango(u);gB=rui(gG);
 float y=(u.y-uC.z)/uC.x;gM=mus(u0);gZ=2.*exp2(texelFetch(uM,ivec2(clamp(u,0.,.9999)*vec2(textureSize(uM,0))),0).g*8.2288);
 if(gB<5&&gB>0&&y>.012)gZ=${ME}/y;gP=basho(u,gZ);gD=length(gP-vec3(0,${ME},0));
 float wl=max(3.6,bo);k=textureLod(uK,u,wl).rgb;gRw=k*k*1.2;h=hik(u,wl);gHw=h.x;gAw=h.y;gSw=gS;
 float ku=KUV[gB];if(uJz.y>1.2){vec2 e=vec2(.0022,.0035)*.6;ku=.25*(KUV[rui(bango(u+e))]+KUV[rui(bango(u-e))]+KUV[rui(bango(u+vec2(e.x,-e.y)))]+KUV[rui(bango(u+vec2(-e.x,e.y)))]);}gU=gR.b*ku;gUw=gRw.b*ku;
 /* 菜の花 */gF=0.;vec2 q=(u-uJb.xy)/(uJb.zw-uJb.xy);if(uJb.z>0.&&all(greaterThan(q,vec2(0)))&&all(lessThan(q,vec2(1)))){vec4 a=texture(uJ1,q),b=texture(uJ2,q);vec2 ed=smoothstep(vec2(0),vec2(.12),q)*smoothstep(vec2(1),vec2(.88),q);b.a=mix(1.,b.a,ed.x*smoothstep(.45,.6,q.y)*smoothstep(1.,.88,q.y));a.a*=smoothstep(0.,.03,q.x)*smoothstep(1.,.95,q.x)*smoothstep(0.,.02,q.y);gH*=b.a;gHw*=b.a;float f=a.a;if(f>.003){vec3 R=a.rgb*a.rgb*1.2;gR=mix(gR,R,f);gH=mix(gH,q2(b.r)*1.5,f);gA=mix(gA,q2(b.g)*2.,f);gU=mix(gU,q2(b.b),f);gS*=1.-f;gE=mix(gE,.5,f);if(f>.5){gZ=uJz.x;gP=basho(u,gZ);gD=length(gP-vec3(0,${ME},0));gB=11;gG=12.;gF=1.;}}
  float l=max(1.2,3.6-log2(uJz.y)*.9);vec4 aw=textureLod(uJ1,q,l),bw=textureLod(uJ2,q,l);float w=f*smoothstep(0.,.4,aw.a);if(w>0.){k=aw.rgb;gRw=mix(gRw,k*k*1.2,w);gHw=mix(gHw,q2(bw.r)*1.5,w);gAw=mix(gAw,q2(bw.g)*2.,w);gUw=mix(gUw,q2(bw.b),w);}gSw=gS;}}
float sora(int c,float t){float x=clamp(t,0.,.46);vec3 f=((vec3(${SORA.map(k => k[0]).join(',')})*x+vec3(${SORA.map(k => k[1]).join(',')}))*x+vec3(${SORA.map(k => k[2]).join(',')}))*x+vec3(${SORA.map(k => k[3]).join(',')});return c==0?${TEN[0]}*f.r:c==1?${TEN[1]}*f.g:c==2?${TEN[2]}*f.b:${TEN[3]}*(.45+.55*f.b);}
float hikari(int c,float R,float hi,float ao,float s){float n=c==0?${NI[0]}:c==1?${NI[1]}:c==2?${NI[2]}:${NI[3].toFixed(3)},o=c==0?${SO[0]}:c==1?${SO[1]}:c==2?${SO[2]}:${SO[3]};return mix(R*(hi*n+ao*o),sora(c,(gP.y-${ME})/gP.z),s);}
/* なめらかな形：小さな葉や小枝を、ひとまとまりにならした物。R 音の返り G 距離 B 物のある度合い A 匂い */
vec4 kt(){return textureLod(uKt,gQ_,0.);}
vec3 ktP(){float z=2.*exp2(kt().g*8.2288),y=(gQ_.y-uC.z)/uC.x;if(y>.004){float g=${ME}/y;z=mix(z,g,smoothstep(.34,.10,abs(log2(z/g))));}return basho(gQ_,z);}
float ktD(){return length(ktP()-vec3(0,${ME},0));}
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float no2(vec2 p){vec2 q=vec2(p.x*.80+p.y*.60,-p.x*.60+p.y*.80);q.x*=.55;q+=.6*vec2(nn(q*1.3+7.),nn(q*1.3+31.));return smoothstep(.30,.78,nn(q*2.1)*.62+nn(q*5.3)*.38);}
/* 足あと：x＝踏んだ所、y＝風に流れる匂い、z＝何歩目 */
vec3 ashi(int n,vec3 p){${ASHI.map((A, n) => `${n ? 'else ' : ''}if(n==${n}){float s=p.${A.yoko ? 'x' : 'z'},o=p.${A.yoko ? 'z' : 'x'},i=floor(s/${A.ho}+.5),si=i*${A.ho},q=${A.c}+${A.a}*sin(${A.k}*si+${A.f.toFixed(2)})+(mod(i,2.)>.5?${A.r}:-${A.r}),k=(${A.owari.toFixed(2)}-s)*${A.muki.toFixed(1)},w=exp(-max(0.,k)/11.)*step(-.3,k),na=nn(p.xz*vec2(16.,11.)+i*3.),e=exp(-pow(q2((s-si)/${A.yoko ? .062 : .155})+q2((o-q)/${A.yoko ? .052 : .078}),1.35))*(.45+.8*na)+.22*exp(-q2((s-si)/.24)-q2((o-q)/.17)),d=(o-(${A.c}+${A.a}*sin(${A.k}*s+${A.f.toFixed(2)})))*${A.yoko ? KAZE[1] : KAZE[0]};return vec3(e*(.35+.65*w)*step(1e-5,w),(d>0.?exp(-d/.8):exp(-q2(d/.12)))*w*(.18+1.15*no2(p.xz-vec2(${KAZE})*gT*.22))*.9,i);}`).join('')}return vec3(0);}
/* 流れる匂いだけ（薄すぎる所は、計算しない） */
float ashY(int n,vec3 p){${ASHI.map((A, n) => `${n ? 'else ' : ''}if(n==${n}){float s=p.${A.yoko ? 'x' : 'z'},o=p.${A.yoko ? 'z' : 'x'},k=(${A.owari.toFixed(2)}-s)*${A.muki.toFixed(1)},w=exp(-max(0.,k)/11.)*step(-.3,k),d=(o-(${A.c}+${A.a}*sin(${A.k}*s+${A.f.toFixed(2)})))*${A.yoko ? KAZE[1] : KAZE[0]},y=(d>0.?exp(-d/.8):exp(-q2(d/.12)))*w;if(y<.004)return 0.;return y*(.18+1.15*no2(p.xz-vec2(${KAZE})*gT*.22))*.9;}`).join('')}return 0.;}
float ato(int n){return gB>0&&gP.y<.12?ashi(n,vec3(gP.x,0.,gP.z)).x*(1.-gS):0.;}
/* 目から、いま見ている所までのあいだに、低くただよう匂いを集める */
float tada(int n){vec3 e=vec3(0,${ME},0),d=gP-e;float t0=clamp((.55-e.y)/min(d.y,-1e-3),0.,1.);if(d.y>-1e-3||t0>=1.)return 0.;float a=0.;for(int i=0;i<6;i++){float t=mix(t0,1.,(float(i)+.5)/6.);vec3 p=e+d*t;a+=ashY(n,p+vec3(p.y*.9,0.,p.y*.5))*exp(-p.y/.2);}return a/6.*2.3;}
/* 植えこみの落ち葉と土から、低く流れ出す匂い */
float ochi(){vec3 e=vec3(0,${ME},0),d=ktP();d=(d-e)*min(1.,15./d.z);d*=mix(1.,15./min(15.,d.z),smoothstep(.4,.9,gS));float a=0.,j=.35;for(int i=0;i<9;i++){float t=(float(i)+.3+j)/9.;t*=t;vec3 p=e+d*t;float z=d.z*(2.*sqrt(t))/9.;if(abs(p.x-.2)<2.1||p.y>2.6)continue;vec2 q=p.xz-vec2(${KAZE})*gT*.3;a+=smoothstep(2.6,4.8,abs(p.x-.2)+.5*nn(q*.7))*exp(-max(p.y,0.)/(.22+.5*nn(q*.5+9.)))*smoothstep(.25,.9,no2(q*.55+p.y*.8))*z;}return 1.-exp(-a*.34);}
/* つなぎ：R 日をさえぎった物の番号・G 根もとからの道のり・B さえぎった枝までの距離 */
uniform sampler2D uTs;/* gFk：触れた木（組）の番号・触れてからの秒・根もと（触れた所）x,z */uniform vec4 uHm;uniform float uHs;/* 光の道：はじめとおわり（場の点）・進み */
vec4 tsn(vec2 u){return texelFetch(uTs,ivec2(clamp(u,0.,.9999)*vec2(textureSize(uTs,0))),0);}
/* となりの四つを、同じ組どうしだけでならす。x 道のり y 枝までの距離 z 確かさ */
vec3 tsl(vec2 u){vec2 S=vec2(textureSize(uTs,0)),p=clamp(u,0.,.9999)*S-.5,f=fract(p);ivec2 i=ivec2(floor(p)),M=ivec2(S)-1;float g=tsn(u).r;vec3 a=vec3(0);float w=0.;for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1);vec4 t=texelFetch(uTs,clamp(i+o,ivec2(0),M),0);float q=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y);bool s=abs(t.r-g)<.002;if(s){a.xy+=t.gb*q;w+=q;}a.z+=(s?t.a:0.)*q;}return vec3(a.xy/max(w,1e-3)*vec2(20.,40.),a.z);}
#define gQ gQ_

float kumi(){return floor(tsn(gQ).r*255.+.5);}
float taiki(){return gG>15.5&&gG<31.5?1.:0.;}
float onaji(){float k=abs(kumi()-gFk.x)<.5?1.:0.;return k*tsl(gQ).z*(abs(gG-gFk.x)<.5||gS>.02||gB==8||gP.y>.6?1.:0.);}
float nemoto(){vec3 p=ktP();float d=length((p.xz-gFk.zw)*vec2(1.,.8))+.3*nn(p.xz*2.);return exp(-q2(d/1.7))*smoothstep(.5,.1,p.y)*(gB==6?0.:1.)*(1.-smoothstep(.3,.7,gS));}
float hmichi(){if(uHs<=0.)return 0.;vec2 a=vec2(uHm.x*uC.w,uHm.y),b=vec2(uHm.z*uC.w,uHm.w),p=vec2(gQ.x*uC.w,gQ.y),d=b-a;float t=dot(p-a,d)/dot(d,d),q=length(p-a-d*clamp(t,0.,1.)),w=.0011+.004*clamp(t,0.,1.);return (exp(-q2(q/w))*.8+exp(-q/(w*5.))*.28)*smoothstep(uHs,uHs-.12,t)*smoothstep(1.02,.55,t)+.8*exp(-q2(length(p-a)/.006));}
uniform vec4 uTd;/* だれの・はじめの一歩・いくつ・向き */
float tdr(){int n=int(uTd.x)-1;if(n<0||gP.y>.12||gB==0)return 0.;vec3 a=ashi(n,vec3(gP.x,0.,gP.z));float k=(a.z-uTd.y)*uTd.w;return k>-.5&&k<uTd.z-.5&&k<4.5?smoothstep(.05,.6,a.x):0.;}
float nagare(){int n=int(uTd.x)-1;if(n<0)return 0.;float s=n==2?gP.x:gP.z;return .5+.5*sin((s*uTd.w)*2.4-gT*3.4);}
uniform vec3 uMs[3];vec2 mus(vec2 u){vec2 r=vec2(0,99);for(int i=0;i<3;i++){vec3 c=uMs[i];vec2 q=vec2((u.x-uC.y)*uC.w,uC.z-u.y)/uC.x*c.z-vec2(c.x,c.y-${ME});float b=abs(sin(uT*7.+float(i)*2.));vec2 a=vec2(abs(q.x)-.012*(.35+.65*b),q.y-.006*b);a=mat2(.86,-.5,.5,.86)*a;float w=smoothstep(1.35,.55,length(a/vec2(.013*(.35+.65*b),.0075))),k=smoothstep(1.2,.7,length(q/vec2(.0028,.0095)));w=max(w*.85,k);if(w>.01&&c.z<r.y)r=vec2(max(r.x,w),c.z);}return r;}
float hen(){vec3 d=normalize(gP-vec3(0,${ME},0));float c=dot(d,uHi);return (1.-c*c)/(1.+c*c);}
`;
/* 名 : [GPU の式, 触れた所の値, 何の量か] */
export const RYO = {
  赤: ['hikari(0,gR.r,gH,gA,gS)', s => s.hikari(0), '赤い光'],
  緑: ['hikari(1,gR.g,gH,gA,gS)', s => s.hikari(1), '緑の光'],
  青: ['hikari(2,gR.b,gH,gA,gS)', s => s.hikari(2), '青い光'],
  紫外: ['hikari(3,gU,gH,gA,gS)', s => s.hikari(3), '紫外の光'],
  広い青: ['hikari(2,gRw.b,gHw,gAw,gSw)', s => s.hikari(2, 1), '青い光（まわりとならした量）'],
  広い紫外: ['hikari(3,gUw,gHw,gAw,gSw)', s => s.hikari(3, 1), '紫外の光（まわりとならした量）'],
  日なた: ['gH', s => s.hi, '日の光の当たり方'],
  空: ['gS', s => s.so, '空のあき'],
  偏り: ['hen()', s => s.hen, '空の光のかたより'],
  距離: ['gD', s => s.d, 'ここまでの距離'],
  高さ: ['gP.y', s => s.p[1], '地面からの高さ'],
  番号: ['gG', s => s.g, '何がそこにあるか'],
  うごき: ['uAk.x', s => s.ak[0], '自分が動いたばかりか'], 声からの秒: ['uAk.y', s => s.ak[1], '声を出してからの時間'], 前の声からの秒: ['uAk.z', s => s.ak[2], '前の声からの時間'], 声の強さ: ['uAk.w', s => s.ak[3], '声の大きさ'],
  秒: ['gT', s => s.T, '世界が生まれてからの時間'],
  虫: ['gM.x', s => s.mushi.w, '飛ぶ虫の形'],
  虫の距離: ['gM.y', s => s.mushi.d, '虫までの距離'],
  足あと1: ['ato(0)', s => s.ashi(0).ato, 'ひとり目の足あとの匂い'], 足あと2: ['ato(1)', s => s.ashi(1).ato, 'ふたり目の足あとの匂い'], 足あと3: ['ato(2)', s => s.ashi(2).ato, 'いぬの足あとの匂い'],
  漂い1: ['tada(0)', s => s.ashi(0).tada, 'ひとり目の、流れる匂い'], 漂い2: ['tada(1)', s => s.ashi(1).tada, 'ふたり目の、流れる匂い'], 漂い3: ['tada(2)', s => s.ashi(2).tada, 'いぬの、流れる匂い'],
  肌理: ['clamp(dot(gRn,vec3(.3,.6,.1))*1.9,0.,1.4)', s => cl((s.R[0] * .3 + s.R[1] * .6 + s.R[2] * .1) * 1.9, 0, 1.4), '表面のこまかなちがい'],
  形の返り: ['q2(kt().r)*1.8', s => s.e, '音の返り方（こまかな枝葉をならした量）'],
  形の距離: ['ktD()', s => s.d, 'ここまでの距離（こまかな枝葉をならした量）'],
  形の高さ: ['ktP().y', s => s.p[1], '地面からの高さ'],
  形のあき: ['1.-kt().b', s => s.so, '物の無い所'],
  物の匂い: ['(gF>.5?.6:kt().a)', s => NIOI[s.ru], 'その物の匂い'],
  落ち葉の漂い: ['ochi()', s => s.ru === 7 || s.ru === 3 ? .6 : Math.abs(s.p[0]) > 3.5 && s.p[1] < .8 ? .4 : 0, '落ち葉と土から流れる匂い'],
  触れてからの秒: ['gFk.y', s => s.fk[1], '触れてからの時間'],
  おなじ木: ['onaji()', s => +(s.g === s.fk[0] && s.g > 15), '触れた木と、つながっているか'],
  道のり: ['tsl(gQ).x', s => s.ts[1] / 255 * 20, '根もとから、枝をたどった長さ'],
  根もとの土: ['nemoto()', s => s.ru > 0 && s.ru < 8 && s.ru !== 6 && s.p[1] < .25 ? Math.exp(-(((s.p[0] - s.fk[2]) ** 2 + (s.p[2] - s.fk[3]) ** 2) / 1.56)) : 0, '木の根もとに近い土'],
  空の光: ['gA', s => s.ao, '空の光の当たり方'],
  組: ['kumi()', s => s.ts[0], 'どの木の体か、どの木の影か'],
  組の確かさ: ['tsl(gQ).z', s => s.ts[3] / 255, 'まわりも、同じ組か'],
  影の主: ['(gG>15.5&&gG<31.5&&gS<.5?0.:kumi())', s => s.g > 15 && s.g < 32 ? 0 : s.ts[0], '日をさえぎった物の番号'],
  枝までの距離: ['tsl(gQ).y', s => s.ts[2] / 255 * 40, 'さえぎった枝までの距離'],
  木の番号: ['((gG>15.5&&gG<31.5&&gS<.5)?gG:0.)', s => s.g > 15 && s.g < 32 ? s.g : 0, '木の番号'],
  触れた番号: ['gFk.x', s => s.fk[0], '触れた所の番号'],
  触れた組: ['gFk.x', s => s.fk[0], '触れた木の番号'],
  光の道: ['hmichi()', s => 0, '影から太陽へ、さかのぼった線'],
  たどった数: ['uTd.z', s => s.td[2], 'つづけてたどった足あとの数'],
  たどった所: ['tdr()', s => 0, 'たどった足あと'],
  向きの流れ: ['nagare()', s => 1, '足あとの並ぶ向き'],
  返り: ['gE', s => s.e, '音の返り方'],
};

export class Ba {
  constructor(sp) { this.sp = sp; this.cam = CAM[sp ? 'sp' : 'pc']; this.kiku = []; }
  async yomu(ne, v = '') {
    const t = this.sp ? 'sp' : 'pc', g = async n => createImageBitmap(await (await saki(`${ne}ba/${n}_${t}.webp?v=${v}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    this.im = await Promise.all(['kaesu', 'hikari', 'mono', 'tsunagi', 'katachi'].map(g)); return this; }
  /* 菜の花は、はじまったあとで読む */
  async hana(ne, v = '') { const t = this.sp ? 'sp' : 'pc', J = await (await fetch(`${ne}ba/nanohana.json?v=${v}`)).json(), j = J[t], c = this.cam, g = async n => createImageBitmap(await (await fetch(`${ne}ba/nanohana_${n}_${t}.webp?v=${v}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); this.jm = await Promise.all(['kaesu', 'hikari'].map(g)); this.jb = [c.hx + j.x0 * c.f / c.as, c.hy - j.y1 * c.f, c.hx + j.x1 * c.f / c.as, c.hy - j.y0 * c.f]; this.jz = j.Z; this.jd = null; }
  /* 触れた一点を読むための、小さな写し */
  tame() { while (!this.dt) this.tame1(); }
  /* 一枚ずつ。目が開く間に、分けて済ませておける */
  tame1() { if (this.dt) return false; const [k, h, m, ts] = this.im, w = this.w = k.width >> 1, y = this.h = k.height >> 1, L = this.dl ||= [], r = (im, W, H, s) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = s; x.drawImage(im, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
    L.push([() => r(k, w, y, true), () => r(h, w * 2, y * 2, true), () => r(m, w, y, false), () => r(ts, this.tw = ts.width, this.th = ts.height, false)][L.length]()); if (L.length === 4) this.dt = L; return !this.dt; }
  /* 木の根もと（場の位置）。いちばん下の点から */
  nemoto(g) { this.tame(); const { w, h, cam } = this, M = this.dt[2]; for (let y = h - 1; y > 0; y--) { let a = 0, c = 0; for (let x = 0; x < w; x++) if (M[(y * w + x) * 4] === g) { a += x; c++; } if (c > 3) { const z = ME / ((y / h - cam.hy) / cam.f); return [(a / c / w - cam.hx) * cam.as / cam.f * z, z + .3]; } } return [0, 5]; }
  /* 花の写し（半分の大きさ） */
  hanaD() { if (!this.jm) return null; return this.jd ||= (() => { const w = this.jm[0].width >> 1, h = this.jm[0].height >> 1, D = this.jm.map(im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }); return { w, h, D }; })(); }
  hanaKoko(u, v, n = 0) { const J = this.hanaD(); if (!J) return null; const b = this.jb, x = Math.floor((u - b[0]) / (b[2] - b[0]) * J.w), y = Math.floor((v - b[1]) / (b[3] - b[1]) * J.h); if (x < 0 || y < 0 || x >= J.w || y >= J.h) return null; const s = [0, 0, 0, 0, 0, 0]; let k = 0, c = 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= J.w || Y >= J.h) continue; const q = (Y * J.w + X) * 4, f = J.D[0][q + 3] / 255; c++; k += f; for (let z = 0; z < 3; z++) { s[z] += J.D[0][q + z] / 255 * f; s[3 + z] += J.D[1][q + z] / 255 * f; } } return { f: k / c, R: [0, 1, 2].map(i => (s[i] / (k || 1)) ** 2 * 1.2), hi: (s[3] / (k || 1)) ** 2 * 1.5, ao: (s[4] / (k || 1)) ** 2 * 2, U: (s[5] / (k || 1)) ** 2 }; }
  koko(u, v, chika = 1) { this.tame(); const { w, h, dt, cam } = this, [K, H, M, S4] = dt, x = Math.floor(cl(u, 0, .9999) * w), y = Math.floor(cl(v, 0, .9999) * h);
    const yo = n => { const a = [0, 0, 0, 0, 0, 0, 0]; let c = 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = cl(x + i, 0, w - 1), Y = cl(y + j, 0, h - 1), q = (Y * w + X) * 4; for (let z = 0; z < 3; z++) a[z] += K[q + z]; for (let z = 0; z < 4; z++) a[3 + z] += H[((Y + (z >> 1) * h) * w * 2 + X + (z & 1) * w) * 4]; c++; } const b = a.map(v => v / c / 255); return { R: [0, 1, 2].map(i => b[i] ** 2 * 1.2), hi: b[3] ** 2 * 1.5, ao: b[4] ** 2 * 2, so: b[5], e: b[6] ** 2 * 1.8 }; };
    const A = yo(1), B = yo(4), g = M[(y * w + x) * 4], ru = A.so > .5 ? 0 : rui(g); let z = 2 * 2 ** (M[(y * w + x) * 4 + 1] / 255 * 8.2288); const dy = (v - cam.hy) / cam.f; if (ru > 0 && ru < 5 && dy > .012) z = ME / dy;
    const p = [(u - cam.hx) * cam.as / cam.f * z, (cam.hy - v) / cam.f * z + ME, z], q = [p[0], p[1] - ME, z], d = Math.hypot(...q), c = (q[0] * HI[0] + q[1] * HI[1] + q[2] * HI[2]) / d;
    const F = this.hanaKoko(u, v, 1), hana = !!F && F.f > .4; let ku = KUV[ru || rui(g)]; const te = S => ({ R: S.R, U: S.R[2] * ku, hi: S.hi, ao: S.ao, so: cl((S.so - .07) / .86) }); let a = te(A), b = te(B); b.so = a.so;
    if (hana) { const n = this.hanaKoko(u, v, Math.max(1, Math.round(5 / Math.sqrt(chika)))), k = this.jz / z; a = { ...F, so: 0 }; b = { ...n, so: 0 }; p[0] *= k; p[1] = (cam.hy - v) / cam.f * this.jz + ME; p[2] = this.jz; }
    const s = { u, v, g: hana ? 12 : ru ? g : 0, ru: hana ? 11 : ru, hana, p, d: hana ? Math.hypot(p[0], p[1] - ME, p[2]) : d, hi: a.hi, ao: a.ao, so: a.so, e: hana ? .5 : A.e, hen: (1 - c * c) / (1 + c * c), hikari: (c, hiroi) => { const S = hiroi ? b : a; return (c === 3 ? S.U : S.R[c]) * (S.hi * NI[c] + S.ao * SO[c]) * (1 - S.so) + sora(c, q[1] / q[2]) * S.so; } };
    s.ak = this.ak || [0, 9, 9, 1]; s.R = a.R; const T = s.T = this.T || 0; s.fk = this.fk || [-1, 0, 0, 5]; s.ku = this.ku || new Float32Array(16); s.ko = (a, b) => { const J = this.koD?.(); if (!J) return [0, 0, 0, 0]; const q = (Math.floor(cl(b, 0, .9999) * J.h) * J.w + Math.floor(cl(a, 0, .9999) * J.w)) * 4; return [0, 1, 2, 3].map(i => J.d[q + i] / 255); }; { const q = (Math.floor(cl(v, 0, .9999) * this.th) * this.tw + Math.floor(cl(u, 0, .9999) * this.tw)) * 4; s.ts = [S4[q], S4[q + 1], S4[q + 2], S4[q + 3]]; } s.td = this.td || [0, 0, 0, 1]; s.ashi = n => ru && !hana && p[1] < .12 ? ashi(n, p, T) : { ato: 0, tada: 0, i: 0 };
    s.mushi = [0, 1, 2].map(i => { const c = mushi(i, T), x = (u - cam.hx) * cam.as / cam.f * c[2] - c[0], y = (cam.hy - v) / cam.f * c[2] + ME - c[1]; return { d: c[2], w: Math.hypot(x / .10, y / .10) < 1 ? 1 : 0, r: Math.hypot(x, y) }; }).sort((a, b) => b.w - a.w || a.r - b.r)[0];
    const o = { _: s }; for (const n in RYO) Object.defineProperty(o, n, { enumerable: true, get: () => RYO[n][1](s) }); return o; }
  umareru(model) { this.ima = model; this.kiku.forEach(f => f(model)); }
}
/* 頁が先に取りに行った景色があれば、それを使う（一度だけ） */
function saki(u) { u = new URL(u, location.href).href; const p = window.__saki?.[u]; if (!p) return fetch(u); delete window.__saki[u]; return p.then(r => r.ok ? r : fetch(u), () => fetch(u)); }
