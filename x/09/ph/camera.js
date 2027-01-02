/* © mitsulab. こびっとカメラ（共通の部品）。カメラの景色の地面に、こびっとが立ち、いっしょに写る。
   四つの町・一本の道・カメラだけの頁が、同じこの一つを読む。町ごとに違う物は、すべて渡す値にする。

     const C = make({
       mono,            こびっとの体の置き場の URL（末尾 /）。`${mono}kobit/ame.bin` のように読む
       dare: () => [],  はじめに写る子（四人まで。空なら、この部品が一人を選ぶ）
       erabu: [],       下の顔に並べる子。無ければ、カメラで見え方の変わる七人
       machi,           町の値（無ければ null）。使うのは machi.genchi?.o＝[緯度, 経度]（太陽の向き）だけ
       keshiki,         無くてもよい。{ src 全天の画, h 目の高さ m, muki 正面の向き rad, taiyo [正面から右まわりの太陽の向き, 高さ] rad }
       tojita() {}      閉じた時に呼ぶ
     })
     C.mise()                    カメラをひらく前の姿（紙の上に一人）。操作は出さない
     await C.hiraku({ cam })     押した手の中で呼ぶ。cam:false なら、はじめから keshiki の中で。true＝使える状態で開いた
     C.tojiru()                  カメラを止め、足した要素と聞き耳を全部片づける
     C.on                        開いているか

   映像も写真も、この端末の中だけで扱う。送らない・残さない。
   位置の追従（6 自由度）は使わない：傾きと方角から地面を出し、歩いて離れた分は、こびっとが自分で追いつく。 */
import { OO } from './kobit_3.js?v=103c';
import { tsukuru, AYUMI } from './ikimono_3.js?v=103c';
import { KAN, KLOOK } from './kanji_3.js?v=1230i';

const { sin, cos, tan, abs, min, max, hypot, atan2, asin, sqrt, exp, log2, floor, ceil, round, PI, random } = Math, RAD = PI / 180;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a)), now = () => performance.now();
const TSUBU = .012625 * OO, OKU = 4;   /* 一粒の大きさ（m。町とおなじ）・いっしょに写る人数 */
const ME = 1.45, UDE = .30;            /* 地面から端末までの高さ・体のまん中から端末まで（体ごと回すと、端末も少し動く） */
/* 奥ゆきの画がなくても成り立つ見え方だけ。番号は下の GLSL の SEKAI */
const MIE = { fumi: 1, hachi: 2, inu: 3, megane: 4, konomi: 5, kaeru: 6, aoi: 7 };
const HITO = { fumi: '町が、墨の絵になるよ。', konomi: '日なたと影を、見わけるよ。', inu: '赤と緑は、似て見えるよ。' };   /* カメラの景色に合う一言。ほかの子は、感じ方の表（KAN）の一言のまま */

/* ---------- 画の式 ---------- */
const IRO = KLOOK.slice(KLOOK.indexOf('float kjL('), KLOOK.indexOf('float kjW('));   /* 町とおなじ、ブンとクンの色の式 */
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;`;
const QV = HEAD + `out vec2 p;void main(){p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}`;
const GA = `uniform sampler2D V;uniform int md;uniform vec4 um;uniform mat3 R;uniform vec2 tn;uniform float ky,pv;
vec3 muki(vec2 q){return R*vec3(q*tn,-1.);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec3 kami(vec2 q){return vec3(.918,.893,.838);}
/* 画面の点 q（-1〜1）の色。e＝ならす幅（角度 rad。0 はそのまま） */
vec3 ga(vec2 q,float e){if(md==0)return kami(q);if(md==1)return textureLod(V,q*um.xy+um.zw,e>0.?max(0.,log2(e/pv)):0.).rgb;vec3 d=muki(q);d/=length(d);return textureLod(V,vec2(fract(.5+(atan(d.x,-d.z)+ky)/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.14159265),e>0.?max(0.,log2(e/pv)):0.).rgb;}`;
const SF = HEAD + `in vec2 p;out vec4 o;${GA}void main(){vec2 e=vec2(.0019);o=vec4((ga(p+e*vec2(1.,.4),0.)+ga(p+e*vec2(-.4,1.),0.)+ga(p-e*vec2(1.,.4),0.)+ga(p-e*vec2(-.4,1.),0.))*.25,1.);}`;
/* 動いた所：前の画を、端末の回った分だけずらしてから、くらべる。r＝ならした明るさ、g＝動き */
const UF = HEAD + `in vec2 p;out vec4 o;uniform sampler2D S,Z;uniform mat3 D;uniform vec2 tn;uniform float hj;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){float l=L(textureLod(S,p*.5+.5,1.).rgb);vec3 d=D*vec3(p*tn,-1.);vec2 q=d.xy/-d.z/tn;if(hj<.5||abs(q.x)>.99||abs(q.y)>.99){o=vec4(l,0.,0.,1.);return;}vec2 u=q*.5+.5,e=vec2(1.2/256.);vec4 z=texture(Z,u);float m=abs(l-z.r);for(int i=0;i<8;i++){float t=float(i)*.785;m=min(m,abs(l-texture(Z,u+vec2(cos(t),sin(t))*e).r));}o=vec4(mix(z.r,l,.14),max(z.g*.93-.004,smoothstep(.035,.11,m/(l*.6+.25))),0.,1.);}`;
/* 見え方ごとに別の式にして、ふだんは軽い式だけを使う。F＝見え方の番号 */
const BF = F => HEAD + `
#define F ${F}
in vec2 p;out vec4 o;uniform sampler2D S,Z;uniform vec4 fo;uniform float fk,ak,T,H,asp;${GA}${F ? IRO + `
float hi_(vec3 a){return smoothstep(0.,1.,(kjL(a)-.38)*3.2+(a.r-a.b)*2.+.5);}
float ha_(vec3 a){return smoothstep(.022,.085,a.g-a.b)*smoothstep(.92,1.05,a.g/(a.r+.012))*smoothstep(.02,.10,a.g);}
vec3 SEKAI(vec3 a,vec2 q){vec3 d=normalize(muki(q));vec2 i=1./tn;float l=kjL(a),ha=ha_(a),so=smoothstep(-.02,.10,d.y)*smoothstep(.34,.52,l)*smoothstep(-.10,.03,a.b-a.r)*(1.-ha);
#if F==2
 return kjBee(a,so,ha);
#endif
#if F==3
 return kjInu(a)*1.06;
#endif
#if F==1
 {/* 墨：明るさの変わり目を太い細いのある線で、暗い所をうす墨で。紙は地のまま */
  float fu=.0017+.0019*ns(q*tn*5.+3.);vec3 c=ga(q,.0024)*4.,m=vec3(0.),b=vec3(0.);vec2 g=vec2(0.);for(int j=0;j<8;j++){float t=float(j)*.785;vec2 u=vec2(cos(t),sin(t));vec3 v=ga(q+u*fu*(j%2==0?.7:1.1)*i,.0028);c+=v;g+=u*kjL(v);}for(int j=0;j<7;j++){float t=float(j)*.898+.3;m+=ga(q+vec2(cos(t),sin(t))*.0085*i,.009);}for(int j=0;j<9;j++){float t=float(j)*2.4;b+=ga(q+vec2(cos(t),sin(t))*.0085*sqrt(float(j)+1.)*i,.016);}
  float q1=kjL(c)/12.,qm=kjL(m)/7.,q2=kjL(b)/9.,ri=smoothstep(.085,.26,length(g)*.25/(q2+.12))*smoothstep(1.35,.75,q1/(q2+.02)),su=smoothstep(.07,.26,(q2-q1)/(q2+.08));
  float s=1.-(1.-su*.92)*(1.-ri*.90),nk=ns(q*tn*vec2(26.,30.)),t=mix(1.,.87,smoothstep(.46,.32,qm));s*=.84+.16*smoothstep(.2,.55,nk);t*=mix(1.,.79,smoothstep(.29,.17,qm));t*=mix(1.,.66,smoothstep(.15,.06,qm));t*=1.-.20*smoothstep(.30,.75,d.y)*so;
  float ka=1.+.05*(ns(vec2(d.x*38.,d.y*210.))-.5)+.045*(ns(vec2(d.x*230.+d.z*170.,d.y*46.))-.5)+.05*(ns(d.xy*9.+d.z*5.)-.5);vec3 k=mix(vec3(.905,.862,.760)*t*ka,vec3(.125,.112,.105),s);
  vec3 v=(c/12.+a)*.5;float sy=smoothstep(.09,.20,v.r-v.g)*smoothstep(1.55,2.1,v.r/(v.g+.02))*smoothstep(2.,1.4,v.g/(v.b+.02));return mix(k,vec3(.80,.265,.150)*(.62+.55*smoothstep(.05,.45,q1))*ka*(1.-s*.3),sy*.94);}
#endif
#if F==4
 {/* 似た色の差を、広げる。明るさは、元の画のまま */vec3 s=vec3(0.),z=vec3(0.);for(int j=0;j<6;j++){float t=float(j)*1.047+.3;s+=ga(q+vec2(cos(t),sin(t))*(j%2==0?.006:.012)*i,.008);vec3 v=ga(q+vec2(cos(t+.5),sin(t+.5))*(j%2==0?.075:.15)*i,.05);z+=(v-kjL(v))/(kjL(v)+.10);}s/=6.;z/=6.;float u=kjL(s);vec3 v=(s-u)/(u+.10)-z*.72;v*=9.*smoothstep(.018,.075,length(v));v/=1.+length(v)*1.15;v-=kjL(v);return clamp(vec3(.13+l*.90)*(1.+v*mix(.80,.30,so)),0.,1.1);}
#endif
#if F==5
 {float s=hi_(ga(q,.004));vec3 k=mix(mix(vec3(l),a,.55)*vec3(.50,.60,.92),a*vec3(1.12,1.02,.84)+vec3(.035,.022,0.),s);return mix(k,a*vec3(.86,.93,1.02),so);}
#endif
#if F==6
 {/* 止まっている物は、しずむ。動いている物だけ、色がのこる */vec3 s=vec3(0.);for(int j=0;j<8;j++){float t=float(j)*2.4;s+=ga(q+vec2(cos(t),sin(t))*.0070*sqrt(float(j)+.5)*i,.010);}s/=8.;float u=kjL(s),m=0.;for(int j=0;j<6;j++){float t=float(j)*1.047;m=max(m,texture(Z,q*.5+.5+vec2(cos(t),sin(t))*.012).g*.9);}m=max(m,texture(Z,q*.5+.5).g);return mix(mix(vec3(u),s,.28)*.42+vec3(.330,.350,.300),(vec3(l)+(a-l)*1.3)*1.08,smoothstep(.10,.55,m));}
#endif
#if F==7
 {/* 目の高さと傾きから出した、平らな地面の上の物さし。1 m ごと */vec3 k=mix(a,vec3(l)*vec3(.98,1.,.98),.55)*mix(.66,.9,so);if(d.y<-.02){vec2 g=d.xz*(H/-d.y);float D=length(g),w=fwidth(D),e=abs(fract(D+.5)-.5)/max(w,1e-4),x=smoothstep(2.1,.9,e)*smoothstep(.45,.12,w),o_=smoothstep(4.2,.9,e)*.22*smoothstep(.45,.12,w);k+=(1.-k)*vec3(1.,.87,.62)*(x*.95+o_)*smoothstep(22.,9.,D);}return k;}
#endif
 return a;}` : ""}
void main(){vec3 a=ga(p,0.),c=a;
#if F>0
 if(fk>0.){vec2 q=(p-fo.xy)*vec2(asp,1.);float s=length(q*vec2(1.,.8))+.10*(ns(p*vec2(asp,1.)*7.+3.)-.5)+.05*(ns(p*vec2(asp,1.)*23.)-.5),r=fk*3.1,w=smoothstep(r,r-.16,s);if(w>.003)c=mix(a,SEKAI(a,p),w);}
#endif
 if(ak<1.){/* かっこがひらいて、むこうに景色が見える */vec2 q=p*vec2(asp,1.);float e=ak*ak*(3.-2.*ak),h=mix(.30,2.6,e),W=mix(.0,1.,smoothstep(0.,.12,e))*mix(.10,2.3,e),x=W*(1.-q.y*q.y/(h*h)),u=abs(q.x)-x,f=fwidth(q.x)*1.4;vec3 k=kami(p);float n=smoothstep(f,-f,u)*step(abs(q.y),h);c=mix(k,c,n);float b=smoothstep(f,-f,abs(u)-.020*(1.-pow(abs(q.y)/h,2.))*mix(1.,2.4,e))*step(abs(q.y),h);c=mix(c,vec3(.17,.155,.14),b*(1.-smoothstep(.75,1.,e))*step(.001,ak));}
 o=vec4(c,1.);}`;
/* こびっとの体（町とおなじ粒の見え方）。光は、景色の画から出した明るさと色 */
const KV = HEAD + `layout(location=0)in vec3 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;uniform vec4 m[24];uniform mat4 VP;uniform vec4 em;uniform float hr,gy;uniform vec3 hd;out vec3 vc,vn,vw,va;flat out float pt;
void main(){int i=int(b.w+.5)*3;vec4 q=vec4(a*.01,1.);vec3 n=b.xyz/127.;vw=vec3(dot(m[i],q),dot(m[i+1],q),dot(m[i+2],q));vn=vec3(dot(m[i].xyz,n),dot(m[i+1].xyz,n),dot(m[i+2].xyz,n));vc=pow(c.rgb/255.,vec3(2.2));va=a*.01;pt=c.a>1.5?9.:b.w;gl_Position=VP*vec4(vw,1.);}`;
const KOMO = `uniform sampler2D S;uniform vec4 ko;/* 中ほどの明るさ・日なたと日かげの差・日の強さ・読むか */float hinata(vec2 u){float l=dot(textureLod(S,u,1.).rgb,vec3(.3,.59,.11));return ko.z*mix(.55,smoothstep(ko.x*.80,ko.x*1.14,l),ko.y);}`;
const KF = HEAD + `in vec3 vc,vn,vw,va;flat in float pt;uniform vec3 eye,Ls,sk,am,gr,hd;uniform float hi,ex,gy,ta,ku,hr,sh;uniform vec4 em;uniform int fx;uniform mat4 VP;out vec4 o;${IRO}${KOMO}
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){if(vw.y<gy)discard;vec3 N=normalize(vn),V=normalize(eye-vw),c=pt>8.5&&abs(va.y-em.z)>hr?hd:vc,f=abs(fract(va+.0005)-.5),fw=fwidth(va);float g=1e3,x=max(fw.x,max(fw.y,fw.z)),h=(vw.y-max(gy,0.))/ta;
 c*=.955+.09*h1(floor(va+vec3(.002))+7.);vec3 e=.5-f;if(fw.x>.0006)g=min(g,e.x);if(fw.y>.0006)g=min(g,e.y);if(fw.z>.0006)g=min(g,e.z);c*=1.-.20*(1.-smoothstep(.02,.13,g))*(1.-smoothstep(.10,.34,x));
 float d=max(dot(N,Ls),0.),y=N.y*.5+.5,ne=smoothstep(-.02,.30,h)*.46+.54,s=sh>.5?1.:mix(.42,1.,smoothstep(0.,.26,abs(h-.50)));if(pt>.5&&pt<5.5)s*=mix(1.,.62,smoothstep(.50,.36,h)*smoothstep(.0,.6,Ls.y));
 float H=hi;if(ko.w>.5){/* この点を通る日の光が、着くはずだった地面。そこが日なたなら、この点にも日が当たる */vec4 g=VP*vec4(vw-Ls*(max(0.,vw.y)/Ls.y),1.);vec2 q=g.xy/g.w;if(g.w>.05)H=mix(hinata(clamp(q,-.98,.98)*.5+.5),hi,smoothstep(.8,1.05,max(abs(q.x),abs(q.y))));}
 vec3 v=c*(sk*d*s*H+(am*(.42+.58*y)+gr*(1.-y)*.75)*ne);v+=am*pow(1.-max(0.,dot(N,V)),4.)*.10;v*=ex;v=v/(1.+max(vec3(0.),v-.75)*.55);
 c=pow(max(v,vec3(0.)),vec3(.4545));c=c*(1.-ku)+ku;if(fx==2)c=kjBee(c,0.,0.);else if(fx==3)c=kjInu(c)*1.06;o=vec4(c,1.);}`;
/* 地面の影：形をそのまま、日の向きに地面へ倒す（赤）。足もとの、空の光がとどかない分（緑） */
const GV = HEAD + `layout(location=0)in vec3 a;layout(location=1)in vec4 b;uniform vec4 m[24];uniform mat4 VP;uniform vec3 Ls;void main(){int i=int(b.w+.5)*3;vec4 q=vec4(a*.01,1.);vec3 w=vec3(dot(m[i],q),dot(m[i+1],q),dot(m[i+2],q));w-=Ls*(max(0.,w.y)/Ls.y);w.y=.002;gl_Position=VP*vec4(w,1.);}`;
const GF = HEAD + `uniform float hi;out vec4 o;void main(){o=vec4(hi,0.,0.,1.);}`;
const AV = HEAD + `uniform mat4 VP;uniform vec4 at;out vec2 q;void main(){q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*2.3;gl_Position=VP*vec4(at.x+q.x*at.z,.002,at.y+q.y*at.z,1.);}`;
const AF = HEAD + `in vec2 q;uniform vec4 at;out vec4 o;void main(){o=vec4(0.,max(0.,exp(-dot(q,q))-.006)*at.w,0.,1.);}`;
const CF = HEAD + `${KOMO}uniform sampler2D K;uniform vec2 og,sz;uniform vec3 kK;out vec4 o;void main(){vec2 u=(gl_FragCoord.xy-og)/sz,e=1.1/vec2(textureSize(K,0));vec2 a=texture(K,u).rg*.28;for(int i=0;i<8;i++){float t=float(i)*.785;a+=.09*texture(K,u+vec2(cos(t),sin(t))*e*(i%2==0?1.:1.7)).rg;}float h=max(hinata(u),.42*ko.z);/* もう日かげの所は、うすく */o=vec4(mix(vec3(1.),kK,min(1.,a.r)*h)*(1.-min(.80,a.g)*vec3(1.,.985,.955)),1.);}`;
/* 体を、景色にのせる。映像の細かさに合わせて少しならし、映像のざらつきを足す */
const PF = HEAD + `uniform sampler2D K;uniform vec2 og;uniform float br,zz,T;out vec4 o;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 s=vec2(textureSize(K,0)),u=(gl_FragCoord.xy-og)/s;vec4 c=texture(K,u);if(br>.05){vec2 e=br/s;c=c*.36+.16*(texture(K,u+vec2(e.x,0.))+texture(K,u-vec2(e.x,0.))+texture(K,u+vec2(0.,e.y))+texture(K,u-vec2(0.,e.y)));}vec2 n=floor(gl_FragCoord.xy/max(1.,br*1.4));c.rgb+=(h2(n+fract(T)*91.)+h2(n*1.7+fract(T*1.3)*57.)-1.)*zz*c.a;o=c;}`;

/* ---------- 形を読む（置き場は町とおなじ） ---------- */
const KATA = new Map();
async function yomu(mono, n) {
  let b; for (let i = 0; ; i++) try { const r = await fetch(mono + 'kobit/' + n + '.bin?v=1'); if (!r.ok) throw Error(n + ' ' + r.status); b = await r.arrayBuffer(); break; } catch (e) { if (i > 2) throw e; await new Promise(q => setTimeout(q, 300 << i)); }
  const h = new Uint8Array(b, 0, 2); if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const k = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))), [s, c] = J.g.ko, B = new Uint8Array(b.slice(4 + k + s * 56, 4 + k + (s + c) * 56)); for (let i = 13; i < B.length; i += 14) B[i] = 0;
  return { J, B, n: c * 6, me: hitomi(B, c), se: J.se || J.hy + 13 };
}
/* 目の粒（こい紺の、前を向いた面）に印をつけ、まわりの肌の色を覚える。まばたきに使う */
function hitomi(B, n) {
  const V = new DataView(B.buffer), E = [], H = []; for (let q = 0; q < n; q++) { const a = q * 56; if (V.getInt8(a + 9) > 1 || V.getInt8(a + 8) < 100) continue; let x = 0, y = 0; for (let i = 0; i < 4; i++) { x += V.getInt16(a + i * 14, true) / 400; y += V.getInt16(a + i * 14 + 2, true) / 400; } const c = [10, 11, 12].map(i => B[a + i]); (abs(c[0] - 30) < 5 && abs(c[1] - 42) < 5 && abs(c[2] - 48) < 5 ? E : H).push({ q, x, y, c }); }
  if (E.length < 2 || E.length > 8) return null; const y = E.reduce((a, e) => a + e.y, 0) / E.length; for (const e of E) for (let i = 0; i < 4; i++) B[e.q * 56 + i * 14 + 13] = 2;
  const h = H.filter(p => max(...p.c) > 95).sort((a, b) => min(...E.map(e => hypot(a.x - e.x, a.y - e.y))) - min(...E.map(e => hypot(b.x - e.x, b.y - e.y))))[0]; return h ? { y, hd: h.c.map(v => (v / 255) ** 2.2) } : null;
}

/* ---------- 向きと太陽 ---------- */
const kakeQ = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
/* 端末の傾き（度）→ 背のカメラの向き。x＝東、y＝上、-z＝北（方角が分からない端末では、はじめの向きから） */
const muku = (al, be, ga, or) => { const x = be * RAD / 2, y = al * RAD / 2, z = -ga * RAD / 2, a = cos(x), b = cos(y), c = cos(z), d = sin(x), e = sin(y), f = sin(z), h = sqrt(.5), o = -or * RAD / 2; return kakeQ(kakeQ([d * b * c + a * e * f, a * e * c - d * b * f, a * b * f - d * e * c, a * b * c + d * e * f], [-h, 0, 0, h]), [0, 0, sin(o), cos(o)]); };
const yawQ = (yw, pt) => { const a = yw / 2, b = pt / 2; return [cos(a) * sin(b), sin(a) * cos(b), -sin(a) * sin(b), cos(a) * cos(b)]; };
const aida = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1, o = a.map((v, i) => mix(v, b[i] * s, t)), l = hypot(...o) || 1; return o.map(v => v / l); };
/* 3×3（列の順）：右・上・うしろ */
const gyo = q => { const [x, y, z, w] = q; return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; };
/* 太陽の方角（北から右まわり）と高さ。rad */
function taiyo(t, la, lo) { const d = t / 864e5 + 2440587.5 - 2451545, g = (357.529 + .98560028 * d) * RAD, L = (280.459 + .98564736 * d + 1.915 * sin(g) + .02 * sin(2 * g)) * RAD, e = 23.439 * RAD, ra = atan2(cos(e) * sin(L), cos(L)), de = asin(sin(e) * sin(L)), H = ((280.46061837 + 360.98564737 * d + lo) % 360) * RAD - ra, p = la * RAD; return [atan2(-cos(de) * sin(H), sin(de) * cos(p) - cos(de) * sin(p) * cos(H)), asin(sin(p) * sin(de) + cos(p) * cos(de) * cos(H))]; }

export function make(op = {}) {
  const mono = op.mono || new URL('.', import.meta.url).href, C = { on: false }, KK = op.keshiki || null, [LA, LO] = op.machi?.genchi?.o || [35.9, 139.63];
  const ERABU = (op.erabu?.length ? op.erabu : Object.keys(MIE)).filter(k => KAN[k]);
  let el = null, gl = null, G = null, raf = 0, stream = null, kiku = [], miseru = false;
  const kata = k => { const u = mono + k; let p = KATA.get(u); if (!p) { p = yomu(mono, k); KATA.set(u, p); p.catch(() => KATA.delete(u)); } return p; };
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); kiku.push(() => t.removeEventListener(e, f, o)); };

  /* ---------- 画面の部品 ---------- */
  const E = (t, c, p, o = {}) => { const e = document.createElement(t); if (c) e.className = c; const { aria, ...r } = o; Object.assign(e, r); if (aria) e.setAttribute('aria-label', aria); p?.append(e); return e; };
  const SVG = d => `<svg viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
  function kumu() {
    const u = new URL('camera.css?v=103d', import.meta.url).href; if (![...document.styleSheets].some(s => s.href === u) && !document.querySelector(`link[href="${u}"]`)) E('link', '', document.head, { rel: 'stylesheet', href: u });
    const r = E('div', 'kbc', null, { tabIndex: -1 }); r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'こびっとカメラ'); el = { r };
    el.v = E('video', 'kbc-v', r, { muted: true, playsInline: true, autoplay: true }); el.v.setAttribute('playsinline', ''); el.v.setAttribute('muted', '');
    el.c = E('canvas', 'kbc-c', r); el.ba = E('div', 'kbc-ba', r); el.sha = E('img', 'kbc-sha', r, { hidden: true, alt: 'こびっとと写った写真' });
    el.na = E('div', 'kbc-na', el.ba); E('i', '', el.na); el.naB = E('p', '', el.na); el.hi = E('p', 'kbc-hi', el.ba); el.hi.setAttribute('aria-live', 'polite'); el.ya = E('p', 'kbc-ya', el.ba, { innerHTML: '<i></i><span></span>' });
    el.x = E('button', 'kbc-x', r, { type: 'button', aria: 'カメラを閉じる', innerHTML: SVG('<path d="M8 8l16 16M24 8L8 24"/>') });
    const s = el.s = E('div', 'kbc-s', r); el.kao = E('div', 'kbc-kao', s); el.te = E('div', 'kbc-te', s);
    el.mo = E('button', 'kbc-mo', el.te, { type: 'button', aria: 'さっきの写真を見る', hidden: true }); el.moI = E('img', '', el.mo, { alt: '' });
    el.sh = E('button', 'kbc-sh', el.te, { type: 'button', aria: '写真をとる', innerHTML: '<svg viewBox="0 0 120 84" aria-hidden="true"><path class="k" d="M26 9Q5 42 26 75"/><path class="k" d="M94 9Q115 42 94 75"/><circle cx="60" cy="42" r="28"/></svg>' });
    el.fl = E('button', 'kbc-fl', el.te, { type: 'button', aria: '自分もいっしょに写る（前のカメラ）', hidden: true, innerHTML: SVG('<path d="M7 13a10 10 0 0 1 17-3M25 19a10 10 0 0 1-17 3"/><path d="M24 4v6h-6M8 28v-6h6"/>') });
    const k = el.ho = E('div', 'kbc-ho', r); k.hidden = true; el.hoB = E('button', 'kbc-osu', k, { type: 'button', innerHTML: SVG('<path d="M16 5v15M9 14l7 7 7-7M6 27h20"/>') + '<span>保存する</span>' }); el.hoM = E('button', 'kbc-mou', k, { type: 'button', textContent: 'もう一枚' }); el.hoP = E('p', '', k);
    for (const n of ERABU) { const b = E('button', '', el.kao, { type: 'button' }); b.dataset.k = n; b.setAttribute('aria-pressed', 'false'); E('span', '', b, { textContent: KAN[n].na }); b.setAttribute('aria-label', KAN[n].na + 'を呼ぶ'); }
    document.body.append(r); return r;
  }

  /* ---------- 描く道具 ---------- */
  function kaku() {
    const g = gl = el.c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) return null;
    const P = (v, f) => { const p = g.createProgram(), q = [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].map(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); return o; }); g.linkProgram(p); return { p, q }; }, U = u => { if (!g.getProgramParameter(u.p, g.LINK_STATUS)) throw Error('camera ' + u.q.map(o => g.getShaderInfoLog(o)).join('') + g.getProgramInfoLog(u.p)); for (let i = 0, n = g.getProgramParameter(u.p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(u.p, i).name; u[a.replace('[0]', '')] = g.getUniformLocation(u.p, a); } return u; };
    g.getExtension('KHR_parallel_shader_compile'); const L = { b0: P(QV, BF(0)), s: P(QV, SF), k: P(KV, KF), g: P(GV, GF), a: P(AV, AF), c: P(QV, CF), p: P(QV, PF) }; for (const k in L) U(L[k]);
    /* ほかの見え方の式は、手の空いた時に先に組んでおく */ const sikumi = k => L[k] || (L[k] = k === 'u' ? P(QV, UF) : P(QV, BF(+k[1]))), tsukau = k => { const l = sikumi(k); if (!l.ok) { U(l); l.ok = 1; } return l; };
    const tx = (w, h, f, m) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (w) g.texStorage2D(g.TEXTURE_2D, m || 1, f || g.RGBA8, w, h); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, m ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
    const fb = (t, l = 0) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, l); g.bindFramebuffer(g.FRAMEBUFFER, null); return f; };
    const V = tx(), S = tx(256, 256, g.RGBA8, 9), Z = [tx(256, 256), tx(256, 256)], IX = g.createBuffer(), I = new Uint16Array(16200); for (let i = 0, q = 0; i < I.length; i += 6, q += 4) I.set([q, q + 1, q + 2, q, q + 2, q + 3], i); g.bindVertexArray(null); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, IX); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW);
    g.bindTexture(g.TEXTURE_2D, V); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([20, 20, 20, 255]));
    return { L, sikumi, tsukau, V, S, Sf: fb(S), S3: fb(S, 3), Z, Zf: Z.map(t => fb(t)), zi: 0, IX, tx, fb, kt: new Map(), V0: g.createVertexArray(), pb: g.createBuffer(), ms: { w: 0, h: 0 }, kg: { w: 0, h: 0 }, mip: false, hj: 0 };
  }
  /* 体を GPU へ */
  const oku = T => { let v = G.kt.get(T); if (v) return v; const g = gl; v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, T.B, g.STATIC_DRAW); for (const [i, n, t, o] of [[0, 3, g.SHORT, 0], [1, 4, g.BYTE, 6], [2, 4, g.UNSIGNED_BYTE, 10]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, false, 14, o); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, G.IX); g.bindVertexArray(null); G.kt.set(T, v); return v; };
  /* 四角のふちをなめらかに描く台（大きさは、こびっとのいる所の分だけ） */
  function dai(w, h) { const M = G.ms, g = gl; if (w <= M.w && h <= M.h) return M; w = M.w = ceil(max(w, M.w) / 64) * 64; h = M.h = ceil(max(h, M.h) / 64) * 64; for (const k of ['c', 'd']) M[k] && g.deleteRenderbuffer(M[k]); M.t && g.deleteTexture(M.t); M.f ||= g.createFramebuffer(); M.t = G.tx(w, h); M.g && g.deleteFramebuffer(M.g); M.g = G.fb(M.t); const n = min(4, g.getParameter(g.MAX_SAMPLES)); g.bindFramebuffer(g.FRAMEBUFFER, M.f); const rb = (f, a) => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, f, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, a, g.RENDERBUFFER, r); return r; }; M.c = rb(g.RGBA8, g.COLOR_ATTACHMENT0); M.d = rb(g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT); g.bindFramebuffer(g.FRAMEBUFFER, null); return M; }
  function kagedai(w, h) { const K = G.kg, g = gl; if (K.w === w && K.h === h) return K; K.t && g.deleteTexture(K.t); K.f && g.deleteFramebuffer(K.f); K.w = w; K.h = h; K.t = G.tx(w, h); K.f = G.fb(K.t); return K; }
  const hame = (u, t, n) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(n, u); };

  /* ---------- いまの目 ---------- */
  const S = { md: 0, front: false, vw: 0, vh: 0, q: yawQ(0, -.24), R: gyo(yawQ(0, -.24)), Rp: null, H: ME, cx: 0, cz: 0, px: 0, pz: 0, tn: [.5, .6], um: [.5, -.5, .5, .5], pv: .001, ky: 0, arasa: 2, st: null, dpr: 1, W: 0, Hh: 0, ak: 0, ookisa: 1, T: 0, sun: [0, .6, .8], sunK: 1, off: null, grav: false };
  const RI = [];   /* 向きの記録。映像は、向きより少しおくれて届くので、その時の向きで描く */
  let oriOK = false, yaw = 0, pit = -.24, abso = false, tilt0 = 0, sel = 0, wOm = 0;
  function onOri(e) {
    if (e.alpha == null) return; if (e.type === 'deviceorientationabsolute') abso = true; else if (abso) return; const or = screen.orientation?.angle ?? (typeof window.orientation === 'number' ? window.orientation : 0); let q = muku(e.alpha, e.beta, e.gamma, or); const R = gyo(q);
    /* 方角：背のカメラと上の向きから。関東では、磁石の北は本当の北より 7 度半ほど西 */
    const r = atan2(-(-R[6] + R[3]), -(-R[8] + R[5])), D = 7.5 * RAD; let n = null; if (e.webkitCompassHeading >= 0 && !(e.webkitCompassAccuracy < 0) && !or) n = wrap(-e.webkitCompassHeading * RAD + D - r); else if (e.absolute || abso) n = D; if (n != null && R[7] > .12 && R[7] < .97) /* 上を向いた時・真下の時の方角は、あてにならない */ S.off = S.off == null ? n : S.off + wrap(n - S.off) * .02;
    if (S.front) q = kakeQ(q, [0, 1, 0, 0]); if (!oriOK) { oriOK = true; RI.length = 0; if (S.md === 1 && !S.front) { S.q = q; me(); kokoe(true); } } RI.push([now(), q]); if (RI.length > 40) RI.shift();
  }
  const toki = t => { let i = RI.length - 1; if (i < 0) return null; while (i > 0 && RI[i][0] > t) i--; const a = RI[i], b = RI[i + 1]; return b && t > a[0] ? aida(a[1], b[1], cl((t - a[0]) / (b[0] - a[0]))) : a[1]; };
  /* 歩いているか：体のゆれの、山の間で数える。歩いた分だけ、目も前へ進める */
  const AR = { g: 9.8, a: 0, up: false, t: 0, n: 0, v: 0, pk: 0 };
  function onMo(e) { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; const m = hypot(a.x, a.y, a.z), t = now(); AR.g += (m - AR.g) * .015; AR.a += (m - AR.g - AR.a) * .35; if (!AR.up && AR.a > .95) { AR.up = true; const d = t - AR.t; if (d > 280 && d < 1100) AR.n++; else if (d >= 1100) AR.n = 1; if (d > 280) { AR.t = t; AR.pk = d; } } else if (AR.up && AR.a < .1) AR.up = false; }

  /* 画面の大きさと、写る幅（長い辺の角度）から、目の開きを決める */
  function hakaru() {
    const b = el.ba.getBoundingClientRect(), w = el.r.clientWidth, h = el.r.clientHeight, d = min(devicePixelRatio || 1, S.arasa); if (!b.width || !b.height) return; S.dpr = d; S.W = w; S.Hh = h; S.st = { x: b.left - el.r.getBoundingClientRect().left, y: b.top - el.r.getBoundingClientRect().top, w: b.width, h: b.height }; const W = round(w * d), H = round(h * d); if (el.c.width !== W || el.c.height !== H) { el.c.width = W; el.c.height = H; } manako();
    KAO.forEach(k => { k.r = null; });
  }
  function manako() {
    const { w, h } = S.st; if (S.md === 1 && S.vw) { const k = max(w / S.vw, h / S.vh), lo = max(S.vw, S.vh), si = min(S.vw, S.vh), t = tan((S.front ? 68 : lo / si > 1.55 ? 67 : 70) * RAD / 2) / (lo / 2) * (S.gk || 1); S.cw = w / k; S.ch = h / k; S.tn = [t * S.cw / 2, t * S.ch / 2]; S.um = [S.cw / S.vw / 2 * (S.front ? -1 : 1), -S.ch / S.vh / 2, .5, .5]; S.pv = t; S.br = min(1.4, .62 * k * S.dpr + .36); S.H = ME; }
    else { const y = w > h ? tan(29 * RAD) : tan(33 * RAD); S.tn = [y * w / h, y]; S.pv = S.md === 2 ? 2 * PI / (S.vw || 4096) : .002; S.br = S.md === 2 ? .8 : .3; S.H = S.md === 2 ? KK.h || 1.55 : .86; }
  }
  let VP = new Float32Array(16), Cm = [0, ME, 0];
  function me() {
    const R = S.R = gyo(S.q), fx = -R[6], fz = -R[8], l = hypot(fx, fz) || 1e-3, k = min(1, l * 1.6), u = S.md === 1 && !S.front ? C.ude ?? UDE : 0; Cm = [S.px + fx / l * u * k, S.H, S.pz + fz / l * u * k]; VP = mado(false);
  }
  const mado = ura => { const R = S.R, n = .08, f = 60, [tx, ty] = S.tn, V = [[R[0], R[1], R[2]], [R[3], R[4], R[5]], [R[6], R[7], R[8]]].map(r => [...r, -(r[0] * Cm[0] + r[1] * Cm[1] + r[2] * Cm[2])]), s = ura ? -1 : 1, M = [V[0].map(v => s * v / tx), V[1].map(v => v / ty), V[2].map((v, i) => v * -(f + n) / (f - n) - (i === 3 ? 2 * f * n / (f - n) : 0)), V[2].map(v => -v)], o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = M[i][j]; return o; };
  const utsu = (x, y, z) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return w < .05 ? null : [(VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w, (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w, w]; };
  const mukiN = (x, y) => { const R = S.R, a = x * S.tn[0], b = y * S.tn[1]; return [R[0] * a + R[3] * b - R[6], R[1] * a + R[4] * b - R[7], R[2] * a + R[5] * b - R[8]]; };
  /* 画面の点 → 地面の点。遠すぎる所・空は、その向きの far m 先へ */
  const jimen = (x, y, far = 7) => { const d = mukiN(x, y), l = hypot(d[0], d[2]) || 1e-3, D = d[1] < -.01 ? min(far, S.H / -d[1] * l) : far; return [Cm[0] + d[0] / l * D, Cm[2] + d[2] / l * D, D]; };

  /* ---------- こびっとたち ---------- */
  let KO = [], sekai = null, hi1 = 0, KAO = [];
  const kage = { ku: .02, ex: 1, am: [.36, .38, .42], gr: [.16, .14, .11], sk: [1.3, 1.14, .95], kK: [.42, .46, .54], zz: .012 };
  const HAYA = k => AYUMI[k] ? AYUMI[k].max || (k === 'kaeru' ? .8 : 1.0) : 1.45;
  async function yobu(k, o = {}) {
    let q = KO.find(e => e.k === k && !e.saru); if (q || !gl) return q; const T = await kata(k); if (!gl || !el) return null; q = KO.find(e => e.k === k); if (q) { q.saru = false; narabu(); return q; }
    const ima = KO.filter(e => !e.saru); if (ima.length >= OKU) kaeru(ima[0]);
    const u = tsukuru(T.J, TSUBU * T.se, k); if (AYUMI[k]) u.u = TSUBU; q = { k, o: u, T, u0: u.u, x: 0, z: 0, tx: 0, tz: 0, v: 0, yaw: 0, y: 0, te: 1.5 + random() * 3, act: 'tatsu', tA: 0, mb: 1 + random() * 3, me: 1, hi: .7, kita: false, saru: false, sx: 0, sy: -1.7, nx: 0, ny: 0, hik: 0, mi: 0, n: 0, og: 0, vis: 0, lk: 0 };
    KO.push(q); if (S.front) jidori(); else if (o.koko) { q.x = q.tx = o.koko[0]; q.z = q.tz = o.koko[1]; q.kita = true; q.yaw = atan2(Cm[0] - q.x, Cm[2] - q.z); }
    else { /* 画面の外から、駆けてくる */ const s = random() < .5 ? -1 : 1; q.nx = s * 1.5; narabu(); const p = jimen(s * 1.25, -.05, 4.2), d = max(p[2], 2.6), r = mukiN(s * 1.25, 0), l = hypot(r[0], r[2]); q.x = Cm[0] + r[0] / l * d; q.z = Cm[2] + r[2] / l * d; q.yaw = atan2(q.tx - q.x, q.tz - q.z); q.v = .8; }
    narabu(); shirusu(); return q;
  }
  const kaeru = q => { if (!q || q.saru) return; q.saru = true; q.tA = 1.1; q.act = 'tewofuru'; if (sekai?.q === q) sekai.off = 1; const r = mukiN(q.nx > 0 ? 1.5 : -1.5, 0), l = hypot(r[0], r[2]); q.tx = Cm[0] + r[0] / l * 4; q.tz = Cm[2] + r[2] / l * 4; shirusu(); };
  const ima = () => KO.filter(q => !q.saru);
  /* 立つ所：いちばん手前にいてほしい所（画面の下寄り）。足もとが写らない向きなら、少し先の地面 */
  const tachi = () => { const p = jimen(0, S.md === 0 ? -.52 : S.md === 2 && S.st.w > S.st.h ? -.72 : -.65, 3.4); let D = cl(p[2], S.md === 0 ? .8 : 1, 3.4); const f = mukiN(0, 0), l = hypot(f[0], f[2]) || 1; return [Cm[0] + f[0] / l * D, Cm[2] + f[2] / l * D]; };
  /* みんなで並ぶ。まん中は c（無ければ、はじめの子の所） */
  function narabu(c, kyu) {
    const L = ima(); if (!L.length || S.front) return; const A = L.filter(q => q.oki); let b = c || (A.length ? [A.reduce((s, q) => s + q.tx, 0) / A.length, A.reduce((s, q) => s + q.tz, 0) / A.length] : tachi());
    const dx = Cm[0] - b[0], dz = Cm[2] - b[1], l = hypot(dx, dz) || 1, rx = dz / l, rz = -dx / l, n = L.length, w = .30 * OO / 1.4 * S.ookisa * (S.yoru ? .82 : 1) * 1.12; const J = [...L].sort((p, q) => (p.nx || 0) - (q.nx || 0) || p.n - q.n);
    if (!c && n > 1) { const h = (n - 1) / 2 * w + .13 * S.ookisa, p = utsu(b[0] + rx * h, 0, b[1] + rz * h), q = utsu(b[0] - rx * h, 0, b[1] - rz * h); if (p && q) { const a = min(p[0], q[0]), z = max(p[0], q[0]), m = .84, s = z - a > 2 * m ? -(a + z) / 2 : a < -m ? -m - a : z > m ? m - z : 0; if (s) { const k = s * S.tn[0] * (p[2] + q[2]) / 2 * (p[0] < q[0] ? -1 : 1); b = [b[0] + rx * k, b[1] + rz * k]; } } } J.forEach((q, i) => { const e = (i - (n - 1) / 2) * w, f = n > 2 ? (i % 2 ? -.07 : .05) * S.ookisa : 0; q.tx = b[0] + rx * e + dx / l * f; q.tz = b[1] + rz * e + dz / l * f; q.oki = 1; });
  }
  const kokoe = kyu => { if (S.front) return; const p = tachi(); if (kyu) for (const q of KO) { const dx = p[0] - q.tx, dz = p[1] - q.tz; q.x += dx; q.z += dz; } narabu(p); };
  /* 前のカメラ：人の顔のわきに、下から顔を出す */
  const SUMI = [[-.60, -.40], [.62, -.46], [-.88, -.66], [.90, -.70]]; function jidori() { ima().forEach((q, i) => { [q.fx, q.fy] = SUMI[i % 4]; }); }
  function koma_(q, dt) {
    const o = q.o; q.sc = 1 + ((q.sc || 1) - 1) * exp(-dt * 6); const oo = S.ookisa * q.sc; o.u = q.u0 * oo; const ta = q.ta = q.T.se * TSUBU * oo; let v = 0;
    if (S.front) {
      const D = 1.06, kx = q.saru ? q.sx : q.fx, ky = q.saru ? -2 : q.fy; q.sx += (kx - q.sx) * min(1, dt * 7); q.sy += (ky - q.sy) * min(1, dt * 6); if (q.saru && q.sy < -1.7) q.kie = true; const R = S.R, a = q.sx * S.tn[0] * D, b = q.sy * S.tn[1] * D, w = [0, 1, 2].map(i => R[i] * a + R[3 + i] * b - R[6 + i] * D); q.x = Cm[0] + w[0]; q.y = Cm[1] + w[1] - ta; q.z = Cm[2] + w[2]; q.kita = true; q.v = 0;
    } else {
      q.y = 0; const dx = q.tx - q.x, dz = q.tz - q.z, L = hypot(dx, dz), vm = HAYA(q.k) * mix(1, S.ookisa, .5) * (L > 2.5 ? 1.25 : 1);
      if (q.hik) { v = min(1.6, q.hv || 0); q.hv = (q.hv || 0) * exp(-dt * 8); } else { const to = L < .03 || q.saru && q.tA > 0 ? 0 : min(vm, L * 3.2 + .06); q.v += (to - q.v) * min(1, dt * (to > q.v ? 7 : 12)); v = q.v; const k = min(L, v * (o.nori ? o.nori(dt, v) : 1) * dt); if (L > 1e-4) { q.x += dx / L * k; q.z += dz / L * k; } if (L < .05 && !q.kita && !q.saru) { q.kita = true; q.act = q.n ? 'tefuri' : 'yorokobu'; q.tA = 1.7; q.n++; kitaKo(q); if (q.n === 1 && ima().length > 1) narabu(); } if (q.saru && L < .2) q.kie = true; if (L > .3) q.kita = q.kita && L < .6; }
      /* となりの子と、重ならない */ for (const p of KO) if (p !== q && !p.saru && !q.saru) { const a = q.x - p.x, b = q.z - p.z, l = hypot(a, b) || 1e-3, m = .235 * OO / 1.4 * S.ookisa; if (l < m) { const e = (m - l) * min(1, dt * 6) * .5; q.x += a / l * e; q.z += b / l * e; } }
    }
    const cy = atan2(Cm[0] - q.x, Cm[2] - q.z), D = hypot(Cm[0] - q.x, Cm[2] - q.z), go = v > .14 && !S.front, dy = go ? (q.hik ? q.yaw : atan2(q.tx - q.x, q.tz - q.z)) : cy + (q.n % 2 ? .16 : -.14) * (S.yoru ? .3 : 1); q.yaw += cl(wrap(dy - q.yaw) * min(1, dt * (go ? 9 : 6)), -9 * dt, 9 * dt); if (S.front) q.yaw = cy + q.sx * -.12;
    /* しぐさ：ふだんは、こちらを見る。ときどき、となりの子や、まわりを見る */
    q.tA -= dt; q.te -= dt; if (q.tA < 0) q.act = 'tatsu'; if (q.te < 0 && !go && !S.yoru) { q.te = 4.5 + random() * 5; const t = ima().filter(p => p !== q), r = random(); if (t.length && r < .5) { q.tm = t[random() * t.length | 0]; q.tmT = 1.5; if (r < .16) { q.act = 'warau'; q.tA = 1.8; } } else if (!S.front) { q.act = ['kubi', 'aogu', 'unazuku', 'miru', 'tefuri'][random() * 5 | 0]; q.tA = 2.1; } }
    let lk = wrap(cy - q.yaw), nd = -atan2(Cm[1] - q.y - ta * .72, D) * .86; q.tmT = (q.tmT || 0) - dt; if (q.tmT > 0 && q.tm && !S.yoru) { lk = wrap(atan2(q.tm.x - q.x, q.tm.z - q.z) - q.yaw); nd = 0; } if (go) { lk *= .25; nd *= .3; } if (S.yoru) { q.act = 'tatsu'; } o.look = cl(lk, -1.05, 1.05); o.nod = cl(nd, -.62, .3); if (q.act === 'aogu') o.nod *= .4;
    o.a = q.hik ? 'nobi' : q.act; o.x = q.x; o.y = q.y; o.z = q.z; o.yaw = q.yaw; if (o.h === 0 && v > .02 && o.nori) o.h = 1e-6; /* 跳ねる子の位相が、ちょうど 0 に着くと、歩幅の無い歩き方に入って姿が消える。それをさける */ o.step(dt, S.front ? 0 : v);
    q.mb -= dt; if (q.mb < -.16) q.mb = 1.8 + random() * 3.6; q.me = S.yoru || q.mb > 0 ? 1 : cl(abs(q.mb + .08) / .06); q.og = max(0, q.og - dt);
    const a = utsu(q.x, q.y, q.z), b = utsu(q.x, q.y + ta, q.z); q.a = a; q.b = b; if (a && b) { q.nx = a[0]; q.ny = (a[1] + b[1]) / 2; } q.mie = !!(b && abs(b[0]) < 1.02 && b[1] > -1 && a && a[1] < .98);
  }
  /* 紙・景色・カメラの画から、光を読む（32×32 を、0.16 秒に一度。描くのを待たせない読み方で） */
  let yT = 0, yS = null, yB = null; const Yb = new Uint8Array(4096);
  function hikari(t, dt) {
    const g = gl; if (yS) { const r = g.clientWaitSync(yS, 0, 0); if (r === g.ALREADY_SIGNALED || r === g.CONDITION_SATISFIED) { g.deleteSync(yS); yS = null; g.bindBuffer(g.PIXEL_PACK_BUFFER, G.pb); g.getBufferSubData(g.PIXEL_PACK_BUFFER, 0, Yb); g.bindBuffer(g.PIXEL_PACK_BUFFER, null); yB = Yb; yomitoru(); } }
    else if (t - yT > 160) { yT = t; g.bindFramebuffer(g.FRAMEBUFFER, G.S3); g.bindBuffer(g.PIXEL_PACK_BUFFER, G.pb); g.bufferData(g.PIXEL_PACK_BUFFER, 4096, g.STREAM_READ); g.readPixels(0, 0, 32, 32, g.RGBA, g.UNSIGNED_BYTE, 0); g.bindBuffer(g.PIXEL_PACK_BUFFER, null); g.bindFramebuffer(g.FRAMEBUFFER, null); yS = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); }
    if (ME_) { const k = 1 - exp(-dt * (t - ME_.t0 < 900 ? 9 : 2.2)); for (const n of ['ku', 'ex', 'zz']) kage[n] += (ME_[n] - kage[n]) * k; for (const n of ['am', 'gr', 'sk', 'kK']) for (let i = 0; i < 3; i++) kage[n][i] += (ME_[n][i] - kage[n][i]) * k; }
  }
  let ME_ = null; const lin = v => (v / 255) ** 2.2;
  function yomitoru() {
    if (S.md === 0) { S.con = 0; S.mid = .5; ME_ = { t0: 0, ku: .015, ex: 1.12, zz: 0, am: [.52, .52, .52], gr: [.34, .32, .29], sk: [.98, .92, .82], kK: [.70, .68, .66] }; for (const q of KO) q.hm = 1; return; }
    const L = [], J = [], m = [0, 0, 0], j = [0, 0, 0]; let jn = 0; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4, r = yB[i], g = yB[i + 1], b = yB[i + 2], l = (.3 * r + .59 * g + .11 * b) / 255; L.push(l); m[0] += lin(r); m[1] += lin(g); m[2] += lin(b); if (mukiN(x / 15.5 - 1, y / 15.5 - 1)[1] < -.12) { J.push(l); j[0] += lin(r); j[1] += lin(g); j[2] += lin(b); jn++; } }
    const s = L.slice().sort((a, b) => a - b), G_ = (jn > 60 ? J : L).slice().sort((a, b) => a - b), P = (A, f) => A[min(A.length - 1, A.length * f | 0)], a = P(G_, .15), b = P(G_, .85), mean = m.map(v => v / 1024), jm = jn > 60 ? j.map(v => v / jn) : mean, ml = .3 * mean[0] + .59 * mean[1] + .11 * mean[2], jl = .3 * jm[0] + .59 * jm[1] + .11 * jm[2] + 1e-4;
    /* 光の色：画の平均のかたよりを、ひかえめに */ const wb = mean.map(v => cl((v / (ml + 1e-4)) ** .42, .72, 1.35)), con = ss(1.2, 1.95, b / (a + .02)) * S.sunK, el_ = asin(S.sun[1]), w = ss(.05, .5, el_);
    const lb = lin(P(G_, .9) * 255), lu = cl(ml / .17, .10, 2.6) ** .52 * .40 + cl(lb / .20, .10, 2.6) ** .5 * .60; S.con = con; S.mid = sqrt(a * b);
    ME_ = { t0: ME_?.md === S.md ? ME_.t0 : now(), md: S.md, ku: cl(P(s, .03) * .55, 0, .10), ex: cl(lu, .28, 1.45), zz: S.md === 1 ? mix(.030, .011, ss(.05, .35, ml ** .45)) : .008, am: [.40, .43, .49].map((v, i) => v * wb[i]), gr: jm.map((v, i) => .24 * v / jl * wb[i] ** .2), sk: [1.34, 1.12 + .06 * w, .74 + .26 * w].map((v, i) => v * mix(1, wb[i], .5)), kK: [.96, 1, 1.09].map(v => cl(mix(.60, max(.34, (a + .02) / (b + .02)), con) * v, .30, .8)) };
    for (const q of KO) { if (!q.a) { q.hm = .7; continue; } const x = cl(round((q.a[0] + 1) * 15.5), 1, 30), y = cl(round((q.a[1] + 1) * 15.5), 1, 30); let l = 0; for (let i = -1; i < 2; i++) for (let k = -1; k < 2; k++) { const n = ((y + i) * 32 + x + k) * 4; l += (.3 * yB[n] + .59 * yB[n + 1] + .11 * yB[n + 2]) / 2295; } q.hm = S.sunK * mix(.55, ss(S.mid * .80, S.mid * 1.12, l), con); }
  }

  /* ---------- 一枚を描く（画面も、写真も、おなじ式） ---------- */
  function egaku(f, X, Y, W, H, sha) {
    const g = gl, { L } = G, ura = S.front && !sha, vp = S.front && !sha ? mado(true) : VP; g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.enable(g.SCISSOR_TEST); g.bindVertexArray(G.V0); g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(X, Y, W, H); g.scissor(X, Y, W, H);
    const fx = sekai ? MIE[sekai.q.k] || 0 : 0, fk = fx ? sekai.e : 0, b = fx ? G.tsukau('b' + fx) : L.b0; g.useProgram(b.p); keshiki_(b, ura); hame(1, G.S, b.S); hame(2, G.Z[G.zi], b.Z); g.uniform1f(b.fk, fk); const p = sekai?.q.a || [0, -.6]; g.uniform4f(b.fo, ura ? -p[0] : p[0], p[1] + .04, 0, 0); g.uniform1f(b.ak, sha ? 1 : S.ak); g.uniform1f(b.T, S.T); g.uniform1f(b.H, S.H); g.uniform1f(b.asp, W / H); g.drawArrays(g.TRIANGLES, 0, 3);
    const Q = KO.filter(q => q.a && q.b && q.b[2] < 14); if (!Q.length) { g.disable(g.SCISSOR_TEST); return; }
    /* いる所の四角 */ const bx = (q, y0, y1) => { let c = [9, 9, -9, -9]; for (const [x, y, z] of y1) { const v = utsuV(vp, q.x + x, q.y + y, q.z + z); if (!v) return [-1, -1, 1, 1]; c = [min(c[0], v[0]), min(c[1], v[1]), max(c[2], v[0]), max(c[3], v[1])]; } return c; }, awa = A => A.reduce((c, v) => [min(c[0], v[0]), min(c[1], v[1]), max(c[2], v[2]), max(c[3], v[3])], [9, 9, -9, -9]), px = (c, m) => { const x0 = floor(cl((c[0] + 1) / 2) * W) - m, y0 = floor(cl((c[1] + 1) / 2) * H) - m, x1 = ceil(cl((c[2] + 1) / 2) * W) + m, y1 = ceil(cl((c[3] + 1) / 2) * H) + m; return [max(0, x0), max(0, y0), min(W, x1), min(H, y1)]; };
    const Ls = S.sun, kx = -Ls[0] / Ls[1], kz = -Ls[2] / Ls[1];
    if (!S.front) { /* 影 */
      const B = px(awa(Q.map(q => { const r = q.o.u * 36, t = q.ta * 1.1; return bx(q, 0, [[-r, 0, -r], [r, 0, -r], [-r, 0, r], [r, 0, r], [kx * t - r, 0, kz * t - r], [kx * t + r, 0, kz * t + r], [kx * t - r, 0, kz * t + r], [kx * t + r, 0, kz * t - r]]); })), 4);
      if (B[2] - B[0] > 2 && B[3] - B[1] > 2) { const k2 = .5, w = ceil(W * k2), h = ceil(H * k2), K = kagedai(w, h); g.bindFramebuffer(g.FRAMEBUFFER, K.f); g.viewport(0, 0, w, h); g.scissor(floor(B[0] * k2), floor(B[1] * k2), ceil((B[2] - B[0]) * k2) + 2, ceil((B[3] - B[1]) * k2) + 2); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE); g.useProgram(L.g.p); g.uniformMatrix4fv(L.g.VP, false, vp); g.uniform3fv(L.g.Ls, Ls); for (const q of Q) { g.uniform1f(L.g.hi, 1); g.uniform4fv(L.g.m, taba(q)); g.bindVertexArray(oku(q.T)); g.drawElements(g.TRIANGLES, q.T.n, g.UNSIGNED_SHORT, 0); }
        g.bindVertexArray(G.V0); g.blendEquation(g.FUNC_ADD); g.useProgram(L.a.p); g.uniformMatrix4fv(L.a.VP, false, vp); for (const q of Q) { const s = q.o.u; let u = 9; for (const i of [0, 1]) { const p = q.o.asi(i), h_ = max(0, p[1] - q.y); u = min(u, h_); g.uniform4f(L.a.at, p[0], p[2], s * 2.7, .50 * exp(-h_ / (.02 * S.ookisa))); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } g.uniform4f(L.a.at, q.x, q.z, s * 7.5, .30 * exp(-u / .07)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.uniform4f(L.a.at, q.x + kx * .02, q.z + kz * .02, s * 15, .13 * (1.25 - q.hi * .6)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
        g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(X, Y, W, H); g.scissor(X + B[0], Y + B[1], B[2] - B[0], B[3] - B[1]); g.blendFunc(g.ZERO, g.SRC_COLOR); g.useProgram(L.c.p); hame(3, K.t, L.c.K); hame(1, G.S, L.c.S); g.uniform4f(L.c.ko, S.mid || .4, S.con || 0, S.sunK, 1); g.uniform2f(L.c.og, X, Y); g.uniform2f(L.c.sz, W, H); g.uniform3fv(L.c.kK, kage.kK); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); } }
    /* 体 */
    const B = px(awa(Q.map(q => { const r = q.ta * .62, t = q.ta * 1.22; return bx(q, 0, [[-r, 0, -r], [r, 0, r], [-r, t, -r], [r, t, r], [r, 0, -r], [-r, 0, r], [r, t, -r], [-r, t, r]]); })), 3), w = B[2] - B[0], h = B[3] - B[1]; if (w < 2 || h < 2) { g.disable(g.SCISSOR_TEST); return; }
    karada(f, X, Y, B, W, H, () => { const k = L.k; g.uniformMatrix4fv(k.VP, false, vp); g.uniform3fv(k.eye, Cm); g.uniform3fv(k.Ls, Ls); g.uniform3fv(k.sk, kage.sk); g.uniform3fv(k.am, kage.am); g.uniform3fv(k.gr, kage.gr); g.uniform1f(k.ex, kage.ex); g.uniform1f(k.ku, kage.ku); g.uniform1f(k.sh, 0); g.uniform1i(k.fx, fk > .4 && (fx === 2 || fx === 3) ? fx : 0); g.uniform1f(k.gy, -99); hame(1, G.S, k.S); g.uniform4f(k.ko, S.mid || .4, S.con || 0, S.sunK, S.front || S.md === 0 ? 0 : 1); for (const q of Q) { g.uniform1f(k.hi, S.front ? .55 : q.hi); g.uniform1f(k.ta, q.ta); hito(k, q.T, taba(q), q.me); } }, S.br * (sha ? W / (S.st.w * S.dpr) : 1), kage.zz);
    g.disable(g.SCISSOR_TEST);
  }
  const utsuV = (M, x, y, z) => { const w = M[3] * x + M[7] * y + M[11] * z + M[15]; return w < .05 ? null : [(M[0] * x + M[4] * y + M[8] * z + M[12]) / w, (M[1] * x + M[5] * y + M[9] * z + M[13]) / w]; };
  const T24 = new Float32Array(96), taba = q => { T24.fill(0); T24.set(q.o.M.length > 96 ? q.o.M.subarray(0, 96) : q.o.M); return T24; };
  function hito(k, T, m, me) { const g = gl, e = T.me; g.uniform4fv(k.m, m); g.uniform4f(k.em, 0, 0, e?.y || 0, 0); g.uniform1f(k.hr, e && me < 1 ? .13 + me : 9); g.uniform3fv(k.hd, e?.hd || [0, 0, 0]); g.bindVertexArray(oku(T)); g.drawElements(g.TRIANGLES, T.n, g.UNSIGNED_SHORT, 0); }
  function karada(f, X, Y, B, W, H, e, br, zz) {
    const g = gl, w = B[2] - B[0], h = B[3] - B[1], M = dai(w, h), p = G.L.p; g.bindFramebuffer(g.FRAMEBUFFER, M.f); g.viewport(-B[0], -B[1], W, H); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.useProgram(G.L.k.p); e(); g.disable(g.DEPTH_TEST);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, M.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, M.g); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); g.bindFramebuffer(g.FRAMEBUFFER, f); g.bindVertexArray(G.V0); g.viewport(X, Y, W, H); g.scissor(X + B[0], Y + B[1], w, h); g.enable(g.BLEND); g.blendEquation(g.FUNC_ADD); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(p.p); hame(3, M.t, p.K); g.uniform2f(p.og, X + B[0], Y + B[1]); g.uniform1f(p.br, br); g.uniform1f(p.zz, zz); g.uniform1f(p.T, S.T); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
  }
  function keshiki_(u, ura) { const g = gl; hame(0, G.V, u.V); g.uniform1i(u.md, S.md); g.uniform4f(u.um, S.um[0] * (S.front && !ura ? -1 : 1), S.um[1], S.um[2], S.um[3]); g.uniformMatrix3fv(u.R, false, S.R); g.uniform2f(u.tn, ...S.tn); g.uniform1f(u.ky, S.ky); g.uniform1f(u.pv, S.pv); }
  /* 下の顔：その子の、いつもの大きさと向きで */
  function kaoKaku(dt) {
    const g = gl, d = S.dpr, H = el.c.height, r0 = el.r.getBoundingClientRect(), b = el.kao.getBoundingClientRect(), x0 = max(0, floor((b.left - r0.left) * d)), x1 = min(el.c.width, ceil((b.right - r0.left) * d)), y1 = H - floor((b.top - r0.top - 10) * d), y0 = max(0, H - ceil((b.bottom - r0.top) * d)); if (x1 - x0 < 4) return;
    const N = KAO.filter(k => k.T).map(k => { const r = k.b.getBoundingClientRect(), q = KO.find(e => e.k === k.k && !e.saru), o = k.o; k.t += dt; o.x = o.y = o.z = 0; o.yaw = q ? .12 : .42; o.look = q ? -.1 : .12 * sin(k.t * .5); o.nod = 0; o.a = k.osu > 0 ? 'yorokobu' : q && q.act !== 'tatsu' && q.act !== 'aogu' ? q.act : 'tatsu'; k.osu = max(0, k.osu - dt); o.step(dt, 0); k.mb -= dt; if (k.mb < -.16) k.mb = 2 + random() * 4; k.q = q; return { k, r, w: r.width * d, h: (r.height - 21) * d, x: (r.left - r0.left) * d, y: H - (r.top - r0.top + r.height - 21) * d }; }).filter(n => n.x + n.w > x0 && n.x < x1); if (!N.length) return;
    karada(null, 0, 0, [x0, y0, x1, y1], el.c.width, H, () => { const k = G.L.k; g.uniform3f(k.eye, 0, .3, 9); g.uniform3f(k.Ls, .56, .62, .55); g.uniform3f(k.sk, 1.02, .90, .74); g.uniform3f(k.am, .52, .54, .58); g.uniform3f(k.gr, .22, .19, .15); g.uniform1f(k.ex, 1.05); g.uniform1f(k.ku, 0); hame(1, G.S, k.S); g.uniform4f(k.ko, 1, 0, 1, 0); g.uniform1f(k.sh, 1); g.uniform1i(k.fx, 0); g.uniform1f(k.hi, 1);
      for (const n of N) { const { k: K, w, h, x, y } = n, T = K.T, u = K.o.u, gg = h / 23 / u * (K.osu > 0 ? .95 : 1), s0 = max(-.4, T.se - 16.5) * u, W = el.c.width, sx = 2 * gg / W, sy = 2 * gg / H, ox = 2 * (x + w / 2) / W - 1, oy = 2 * y / H - 1; g.uniform1f(k.gy, s0); g.uniform1f(k.ta, T.se * u); g.uniformMatrix4fv(k.VP, false, new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, -.5, 0, ox, oy - s0 * sy, 0, 1])); g.uniform1f(k.ex, K.q ? 1.10 : .58); hito(k, T, taba(K), K.mb > 0 ? 1 : cl(abs(K.mb + .08) / .06)); } }, .25, 0);
    g.disable(g.SCISSOR_TEST);
  }

  /* ---------- 毎こま ---------- */
  let t0 = 0, atarashii = false, vt = 0, nai = 0, te0 = 0, Rs = null, HAK = { n: 0, t: 0 };
  function koma(t) {
    raf = requestAnimationFrame(koma); if (!C.on || el.r.dataset.sha || document.hidden) { t0 = t; return; } const g = gl, dt = cl((t - t0) / 1000, .001, .05); if (!S.st) hakaru(); if (!S.st) return; HAK.n++; HAK.g = (HAK.g ?? 16) + (min(t - t0, 120) - (HAK.g ?? 16)) * .02; /* 遅い端末では、画面だけ少し粗くする（写真は元の細かさのまま） */ if (HAK.g > 31 && t - HAK.t > 2500 && S.arasa > 1.2 && S.ak >= 1) { S.arasa = S.arasa > 1.5 ? 1.5 : 1.2; HAK.t = t; HAK.g = 22; hakaru(); } t0 = t; S.T += dt;
    if (el.v.requestVideoFrameCallback ? atarashii : stream && el.v.readyState >= 2) { atarashii = false; utsushi(); }
    /* 向き */
    const q0 = S.q; if (oriOK && S.md !== 0) { const n = toki(S.md === 1 ? vt || t - 60 : t); if (n) { S.q = tilt0 || pit0 ? kakeQ(yawQ(tilt0, 0), n) : n; } } else { S.q = yawQ(yaw, pit); } const om = 2 * Math.acos(min(1, abs(q0[0] * S.q[0] + q0[1] * S.q[1] + q0[2] * S.q[2] + q0[3] * S.q[3]))) / dt; wOm += (om - wOm) * min(1, dt * 5);
    /* 歩いた分 */
    const aruku = S.md === 1 && !S.front && AR.n > 2 && t - AR.t < 850; AR.v += ((aruku ? cl(620 / AR.pk, .7, 1.6) : 0) - AR.v) * min(1, dt * 4); me(); if (AR.v > .02) { const l = hypot(S.R[6], S.R[8]) || 1; S.px -= S.R[6] / l * AR.v * dt; S.pz -= S.R[8] / l * AR.v * dt; me(); }
    hizashi(); oikakeru(t, dt, aruku);
    KO.sort((a, b) => b.o.x === a.o.x ? 0 : 0); for (const q of KO) koma_(q, dt); if (KO.some(q => q.kie)) { KO = KO.filter(q => !q.kie); shirusu(); }
    for (const q of KO) q.hi += ((q.hm ?? .7) - q.hi) * min(1, dt * 3);
    /* 小さな画（光を読む・動きを見る） */
    g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.bindVertexArray(G.V0); g.bindFramebuffer(g.FRAMEBUFFER, G.Sf); g.viewport(0, 0, 256, 256); g.useProgram(G.L.s.p); keshiki_(G.L.s, S.front); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, G.S); g.generateMipmap(g.TEXTURE_2D);
    if (KO.some(q => q.k === 'kaeru')) { const u = G.tsukau('u'), z = 1 - G.zi, R = S.R, P = Rs || R, D = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) D.push(P[r * 3] * R[c * 3] + P[r * 3 + 1] * R[c * 3 + 1] + P[r * 3 + 2] * R[c * 3 + 2]); g.bindFramebuffer(g.FRAMEBUFFER, G.Zf[z]); g.useProgram(u.p); hame(1, G.S, u.S); hame(2, G.Z[G.zi], u.Z); g.uniformMatrix3fv(u.D, false, D); g.uniform2f(u.tn, ...S.tn); g.uniform1f(u.hj, G.hj); g.drawArrays(g.TRIANGLES, 0, 3); G.zi = z; G.hj = 1; Rs = R.slice(); } else G.hj = 0;
    hikari(t, dt);
    if (sekai) { const s = sekai; s.t += dt; if (s.hold) s.t = 0; else if (s.t > s.n) s.off = 1; s.e = cl(s.e + dt * (s.off ? -3.4 : 1.9) * (s.off ? 1 : 1)); if (s.e > 0 && !s.mip && MIE[s.q.k]) { s.mip = true; mip(); } if (s.off && s.e <= 0) { sekai = null; shirusu(); } }
    if (S.ak < 1 && S.md !== 0) S.ak = min(1, S.ak + dt / 1.05); const W = el.c.width, H = el.c.height, d = S.dpr, s = S.st;
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.disable(g.SCISSOR_TEST); { const e = ss(0, .5, S.ak); g.clearColor(mix(.918, .043, e), mix(.893, .047, e), mix(.838, .043, e), 1); } g.clear(g.COLOR_BUFFER_BIT); const X = round(s.x * d), Y = H - round((s.y + s.h) * d); egaku(null, X, Y, round(s.w * d), round(s.h * d), false); if (S.ak > .12) kaoKaku(dt); ji();
  }
  const pit0 = 0;
  function utsushi() { const g = gl, v = el.v; if (!v.videoWidth) return; if (v.videoWidth !== S.vw || v.videoHeight !== S.vh) { S.vw = v.videoWidth; S.vh = v.videoHeight; manako(); } g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, G.V); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, v); if (sekai && MIE[sekai.q.k]) mip(); else if (G.mip) { G.mip = false; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); } }
  /* ならした画がいる見え方の時だけ、段を作る */
  function mip() { const g = gl, k = MIE[sekai.q.k]; if (S.md === 2 || S.md === 0 || k === 2 || k === 3 || k === 7) return; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, G.V); g.generateMipmap(g.TEXTURE_2D); if (!G.mip) { G.mip = true; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } }
  let hiT = 0; function hizashi() {
    if (S.md === 0) { S.sun = nor([-.62, .74, .52]); S.sunK = 1; return; } if (S.md === 2 && KK?.taiyo) { const [a, e] = KK.taiyo; S.sun = [sin(a) * cos(e), sin(e), -cos(a) * cos(e)]; S.sunK = 1; return; }
    if (now() - hiT < 500 && S.sunA) { } else { hiT = now(); S.sunA = taiyo(Date.now(), LA, LO); } const [A, e] = S.sunA, h = max(e, 13 * RAD); S.sunK = ss(1 * RAD, 6 * RAD, e); let x, n; if (S.off != null) { const a = sin(A), b = cos(A), c = cos(S.off), s = sin(S.off); x = a * c + b * s; n = -a * s + b * c; } else { S.y0 ??= atan2(S.R[6], S.R[8]); const a = S.y0 + 2.3; x = -sin(a); n = cos(a); } S.sun = [x * cos(h), sin(h), -n * cos(h)];
  }
  const nor = v => { const l = hypot(...v); return v.map(e => e / l); };
  /* 見失わない：歩いて離れたら追いつく。しばらく別の方を見ていたら、そこへ来る。ふり返れば、同じ所にいる */
  function oikakeru(t, dt, aruku) {
    const L = ima(); if (!L.length || S.front || S.md === 0) { nai = 0; return; } const f = L[0], D = hypot(f.tx - Cm[0], f.tz - Cm[2]); if (L.some(q => q.hik)) return;
    if (aruku) { te0 -= dt; if (te0 < 0) { te0 = .35; const l = hypot(S.R[6], S.R[8]) || 1, d = 2.3 + AR.v * .5; narabu([Cm[0] - S.R[6] / l * d, Cm[2] - S.R[8] / l * d]); } nai = 0; return; }
    const mieru = L.some(q => q.mie); nai = mieru || !L.some(q => q.kita) ? 0 : nai + dt; if (D > 7.5 || D < .55 * S.ookisa || nai > 3.2 && wOm < .35 && mukiN(0, -.9)[1] < -.22) { nai = 0; const p = tachi(); if (L.length === 1 && !mieru) { /* 画面のすぐ外から入ってくる */ } narabu(p); }
  }

  /* ---------- 字：頭の上の一言・はじめの案内・いる方 ---------- */
  const ANNAI = { jimen: 0, sekai: 0, yubi: 0 }; let anT = 0, anK = null;
  function kitaKo(q) { if (!miseru && S.md !== 0 && !ANNAI.jimen) setTimeout(() => annai('jimen', '地面に触れると、そこへ来る'), 900); }
  function annai(k, s) { if (!el || miseru || ANNAI[k]) return; if (sekai || anK || el.r.dataset.sha) { setTimeout(() => annai(k, s), 1500); return; } ANNAI[k] = 1; anK = k; anT = now() + 5200; el.hi.textContent = s; el.hi.classList.add('on'); }
  let naK = '', naW = 0, yaK = '';
  function ji() {
    const t = now(), s = S.st; if (anK && (t > anT || sekai)) { el.hi.classList.remove('on'); const k = anK; anK = null; if (k === 'jimen') setTimeout(() => annai('sekai', 'こびっとに触れると、その子の見え方になる'), 1800); if (k === 'sekai') setTimeout(() => annai('yubi', matchMedia('(pointer:coarse)').matches ? '二本の指で、大きくも小さくも' : 'ホイールで、大きくも小さくも'), 6000); }
    const q = sekai && !sekai.off ? sekai.q : null, b = q?.b, m = S.front ? -1 : 1; if (b && !q.hik) { const w = q.k; if (w !== naK) { naK = w; el.naB.replaceChildren(E('b', '', null, { textContent: KAN[w].na }), HITO[w] || KAN[w].hito); naW = el.naB.offsetWidth; } let x = (b[0] * m + 1) / 2 * s.w, y = max(104, (1 - b[1]) / 2 * s.h - 6); x = cl(x, 8, s.w - 8); el.naB.style.translate = `${cl(-naW / 2, 12 - x, s.w - 12 - naW - x).toFixed(0)}px`; el.na.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; el.na.classList.add('on'); } else if (naK) { naK = ''; el.na.classList.remove('on'); }
    /* だれも写っていない時だけ、いる方を短く */
    let y = ''; const L = ima(); if (!miseru && S.md !== 0 && !S.front && L.length && L.every(p => p.kita) && !L.some(p => p.mie) && nai > .7) { const p = L[0], a = wrap(atan2(p.x - Cm[0], -(p.z - Cm[2])) - atan2(-S.R[6], S.R[8])); y = abs(a) < .55 ? (-S.R[7] > -.2 ? 'shita' : -S.R[7] < -.9 ? 'ue' : '') : a > 0 ? 'migi' : 'hidari'; } if (y !== yaK) { yaK = y; if (y) { el.ya.dataset.m = y; el.ya.lastChild.textContent = y === 'shita' ? '足もとにいるよ' : 'こっちにいるよ'; } el.ya.classList.toggle('on', !!y); }
  }
  function shirusu() { if (!el) return; for (const k of KAO) { const q = KO.find(e => e.k === k.k && !e.saru), s = !!q && sekai?.q === q && !sekai.off; k.b.setAttribute('aria-pressed', !!q); k.b.classList.toggle('iru', !!q); k.b.classList.toggle('mi', s); k.b.setAttribute('aria-label', KAN[k.k].na + (s || q && !MIE[k.k] ? 'を見送る' : q ? 'の見え方で見る' : 'を呼ぶ')); } }

  /* ---------- 手 ---------- */
  const ookiku = r => { S.ookisa = cl(r, .45, 3.2); };
  function sekaiE(q, hold) { if (!MIE[q.k]) { q.act = 'yorokobu'; q.tA = 1.4; return; } /* カメラでは見え方の変わらない子は、よろこぶだけ */ if (sekai && sekai.q === q) { sekai.off = 0; sekai.hold = hold; sekai.t = 0; } else sekai = { q, e: .10, t: 0, n: 9, hold, off: 0 }; q.act = 'hakken'; q.tA = .9; q.tmT = 0; if (sekai) sekai.mip = false; shirusu(); }
  function te() {
    const P = new Map(); let pin = null, hk = null, mi = null; const b = el.ba, ndc = e => { const r = b.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 2 - 1) * (S.front ? -1 : 1), 1 - (e.clientY - r.top) / r.height * 2]; };
    /* 触れた所の子。小さく見える時も、指で触れられる大きさをとる */
    const atari = p => { let m = null, d = 1; const s = S.st; for (const q of ima()) { if (!q.a || !q.b) continue; const h = max(abs(q.b[1] - q.a[1]) / 2 * s.h, 1), cy = (q.a[1] + q.b[1]) / 2, w = max(h * .36, 24), v = max(h * .56, 26), x = abs(p[0] - (q.a[0] + q.b[0]) / 2) / 2 * s.w / w, y = abs(p[1] - cy) / 2 * s.h / v, e = max(x, y); if (e < d) { d = e; m = q; } } return m; };
    on(b, 'pointerdown', e => { if (e.button > 0 || miseru) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, c] = [...P.values()]; pin = { d: hypot(a[0] - c[0], a[1] - c[1]) || 1, o: S.ookisa }; if (hk) { hk.q.hik = 0; if (sekai) sekai.off = 1; hk = null; } mi = null; return; } if (P.size > 2) return; const p = ndc(e), q = atari(p); if (q) { const mae = !!MIE[q.k] && sekai?.q === q && !sekai.off; hk = { q, x: e.clientX, y: e.clientY, t: now(), mae }; sekaiE(q, true); } else mi = { x: e.clientX, y: e.clientY, p, yw: yaw, pt: pit, u: 0 }; });
    on(b, 'pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (pin && P.size > 1) { const [a, c] = [...P.values()]; ookiku(pin.o * hypot(a[0] - c[0], a[1] - c[1]) / pin.d); if (!S.front) narabu(); return; }
      if (hk) { const q = hk.q; if (!q.hik && hypot(e.clientX - hk.x, e.clientY - hk.y) > 14) { q.hik = 1; if (sekai && !hk.mae) sekai.off = 1; hk.o = ndc({ clientX: hk.x, clientY: hk.y }); hk.d = [q.a[0] - hk.o[0], q.a[1] - hk.o[1]]; hk.f = [q.fx, q.fy]; } if (q.hik) { const p = ndc(e); if (S.front) { q.fx = cl(hk.f[0] + p[0] - hk.o[0], -1, 1); q.fy = cl(hk.f[1] + p[1] - hk.o[1], -.95, .7); q.sx = q.fx; q.sy = q.fy; } else { const g = jimen(p[0] + hk.d[0], min(p[1] + hk.d[1], .9), 9), D = hypot(g[0] - q.x, g[1] - q.z); q.hv = min(1.5, (q.hv || 0) + D * 2); if (D > .02) q.yaw += wrap(atan2(g[0] - q.x, g[1] - q.z) - q.yaw) * .25; q.x = q.tx = g[0]; q.z = q.tz = g[1]; } hk.p = p; } }
      else if (mi) { const x = e.clientX - mi.x, y = e.clientY - mi.y; mi.u = max(mi.u, hypot(x, y)); if (mi.u > 8 && !oriOK && S.md === 2) { const k = 2 * S.tn[1] / S.st.h; yaw = mi.yw + x * k; pit = cl(mi.pt + y * k, -1.3, .6); } } });
    const owari = e => { if (!P.delete(e.pointerId)) return; if (pin) { if (!P.size) { pin = null; narabu(); } return; } if (hk) { const q = hk.q, t = now() - hk.t; if (q.hik) { q.hik = 0; const p = hk.p; if (p && (abs(p[0]) > .97 || p[1] < -.97)) kaeru(q); } else if (sekai) { sekai.hold = false; if (t < 320) { if (hk.mae) sekai.off = 1; } else sekai.off = 1; } shirusu(); hk = null; } else if (mi) { if (mi.u < 12 && e.type === 'pointerup') kitte(mi.p); mi = null; } };
    on(b, 'pointerup', owari); on(b, 'pointercancel', owari); on(b, 'wheel', e => { e.preventDefault(); ookiku(S.ookisa * exp(-e.deltaY * .0016)); narabu(); }, { passive: false }); on(b, 'contextmenu', e => e.preventDefault());
    on(el.r, 'touchmove', e => { if (!e.target.closest('.kbc-kao,.kbc-sha')) e.preventDefault(); }, { passive: false }); on(el.r, 'gesturestart', e => e.preventDefault());
    /* 顔：いない子は来る。いる子は、触れている間その子の見え方に。もう一度触れると、手をふって帰る */
    for (const k of KAO) { let t = 0, m = 0, h = false; on(k.b, 'pointerdown', () => { const q = KO.find(e => e.k === k.k && !e.saru); k.osu = .5; h = false; t = now(); m = q ? (!MIE[k.k] || sekai?.q === q && !sekai.off ? 2 : 1) : 0; if (m === 1) { h = true; sekaiE(q, true); } }); const ha = () => { if (h && sekai) { sekai.hold = false; if (now() - t > 420) sekai.off = 1; h = false; shirusu(); } }; on(k.b, 'pointerup', ha); on(k.b, 'pointercancel', () => { h = h && (ha(), false); }); on(k.b, 'pointerleave', ha); on(k.b, 'contextmenu', e => e.preventDefault());
      on(k.b, 'click', e => { const q = KO.find(e => e.k === k.k && !e.saru); if (!q) yobu(k.k).then(q => { if (q && !S.front) narabu(); }).catch(() => { }); else if (e.detail === 0) sekai?.q === q && !sekai.off ? kaeru(q) : sekaiE(q, false); else if (m === 2) kaeru(q); }); }
    on(el.sh, 'pointerdown', () => { S.yoru = 1; narabu(); }); on(el.sh, 'click', () => toru()); const yo = () => { setTimeout(() => { S.yoru = 0; }, 500); }; on(el.sh, 'pointerup', yo); on(el.sh, 'pointercancel', yo); on(el.sh, 'pointerleave', yo);
    on(el.x, 'click', () => el.r.dataset.sha ? mouichimai() : C.tojiru()); on(el.fl, 'click', () => ura()); on(el.hoB, 'click', hozon); on(el.hoM, 'click', mouichimai); on(el.mo, 'click', () => misete());
    on(document, 'keydown', e => { if (!C.on || miseru) return; if (e.key === 'Escape') { e.preventDefault(); el.r.dataset.sha ? mouichimai() : C.tojiru(); } else if ((e.key === ' ' || e.key === 'Enter') && !el.r.dataset.sha && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); toru(); } });
  }
  /* 地面に触れた：いちばん近い子が、そこへ。ほかの子は、離れすぎたらついて行く */
  function kitte(p) {
    if (S.front) { const L = ima(); if (!L.length) return; const q = L.reduce((a, b) => hypot(a.sx - p[0], a.sy - p[1]) < hypot(b.sx - p[0], b.sy - p[1]) ? a : b); q.fx = p[0]; q.fy = cl(p[1] + .1, -.95, .6); return; }
    const g = jimen(p[0], p[1], 6), L = ima(); if (!L.length) { yobu(ERABU[0]); return; } if (sekai && !sekai.hold) sekai.off = 1; const q = L.reduce((a, b) => hypot(a.x - g[0], a.z - g[1]) < hypot(b.x - g[0], b.z - g[1]) ? a : b); q.tx = g[0]; q.tz = g[1]; q.kita = false; q.v = max(q.v, .35); q.act = 'hakken'; q.tA = .5; const T = L.filter(o => o !== q && hypot(o.tx - g[0], o.tz - g[1]) > 1.1); if (T.length) { const dx = Cm[0] - g[0], dz = Cm[2] - g[1], l = hypot(dx, dz) || 1; T.forEach((o, i) => { const e = (i % 2 ? -1 : 1) * (.36 + .3 * (i >> 1)) * S.ookisa; o.tx = g[0] + dz / l * e; o.tz = g[1] - dx / l * e; o.kita = false; }); } if (anK === 'jimen') anT = 0;
  }

  /* ---------- 撮る ---------- */
  let sha = null, osuT = 0;
  /* 押したら、まず一こまで光らせてから、画を作る */
  function toru() { if (osuT || !gl || el.r.dataset.sha || S.md === 0) return; osuT = 1; S.yoru = 1; el.r.classList.add('pika'); requestAnimationFrame(() => setTimeout(() => { osuT = 0; el?.r.classList.remove('pika'); utsusu(); }, 0)); }
  function utsusu() {
    if (!gl || el.r.dataset.sha || S.md === 0) return; const t_ = now(), g = gl, s = S.st; S.yoru = 1; for (const q of KO) q.me = 1; let W, H; if (S.md === 1 && S.cw) { W = round(S.cw); H = round(S.ch); const k = min(1, 2880 / max(W, H)) * max(1, 1080 / min(W, H)); W = round(W * k); H = round(H * k); } else { const k = min(3, 2400 / max(s.w, s.h)); W = round(s.w * k); H = round(s.h * k); }
    const t = G.tx(W, H), f = G.fb(t), t2 = G.tx(W, H), f2 = G.fb(t2); egaku(f, 0, 0, W, H, true); const B = new Uint8ClampedArray(W * H * 4); g.bindFramebuffer(g.READ_FRAMEBUFFER, f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, f2); g.blitFramebuffer(0, 0, W, H, 0, H, W, 0, g.COLOR_BUFFER_BIT, g.NEAREST); /* 上下を入れかえる */ g.bindFramebuffer(g.FRAMEBUFFER, f2); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(B.buffer)); g.bindFramebuffer(g.FRAMEBUFFER, null); for (const o of [f, f2]) g.deleteFramebuffer(o); for (const o of [t, t2]) g.deleteTexture(o);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(B, W, H), 0, 0); S.yoru = 0; try { navigator.vibrate?.(18); } catch { }
    if (sha?.url) URL.revokeObjectURL(sha.url); const h = sha = { c, w: W, h: H }; misete(); h.ms = now() - t_; const d = new Date(), z = n => String(n).padStart(2, '0'), na = `kobit_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.jpg`;
    /* 渡すファイルは、押される前に作っておく（押したその場で、共有の画面を出すため） */
    c.toBlob(b => { if (!b || h !== sha || !el) return; h.f = new File([b], na, { type: 'image/jpeg' }); h.url = URL.createObjectURL(b); el.sha.onload = () => { el?.r.querySelector('.kbc-kari')?.remove(); }; el.sha.src = h.url; el.moI.src = h.url; el.mo.hidden = false; el.hoB.disabled = false; }, 'image/jpeg', .93);
  }
  const kubaru = () => { try { return !!(sha?.f && navigator.canShare?.({ files: [sha.f] })) && matchMedia('(pointer:coarse)').matches; } catch { return false; } };
  function misete() { if (!sha) return; el.r.dataset.sha = '1'; el.r.querySelector('.kbc-kari')?.remove(); if (!sha.url) { sha.c.className = 'kbc-kari'; el.r.insertBefore(sha.c, el.sha); el.sha.removeAttribute('src'); el.hoB.disabled = true; } el.sha.hidden = false; el.ho.hidden = false; el.s.inert = true; kotoba_('写真も映像も、', 'この端末の中だけ。'); }
  const kotoba_ = (...a) => { el.hoP.replaceChildren(...a.map(t => E('span', '', null, { textContent: t }))); };
  function mouichimai() { delete el.r.dataset.sha; el.r.querySelector('.kbc-kari')?.remove(); el.sha.hidden = true; el.ho.hidden = true; el.s.inert = false; t0 = now(); }
  async function hozon() {
    const f = sha?.f; if (!f) return; if (kubaru()) { try { await navigator.share({ files: [f] }); kotoba_('写真も映像も、', 'この端末の中だけ。'); } catch (e) { if (e.name !== 'AbortError') { el.hoP.textContent = '写真を長く押すと、保存できます。'; } } return; }
    const a = document.createElement('a'); a.href = sha.url; a.download = f.name; document.body.append(a); a.click(); a.remove(); el.hoP.textContent = matchMedia('(pointer:coarse)').matches ? '保存されない時は、写真を長く押す。' : '保存しました。';
  }

  /* ---------- ひらく・閉じる ---------- */
  async function camera(front) {
    const md = navigator.mediaDevices; if (!md?.getUserMedia) return false; tomeru(); const w = matchMedia('(pointer:coarse)').matches; let s = null;
    try { s = await md.getUserMedia({ audio: false, video: { facingMode: { ideal: front ? 'user' : 'environment' }, width: { ideal: 1920 }, height: { ideal: w ? 1440 : 1080 }, frameRate: { ideal: 30 } } }); } catch (e) { C.wake = e.name; return false; }
    if (!C.on || !el) { s.getTracks().forEach(t => t.stop()); return false; } stream = s; const v = el.v; v.srcObject = s; try { await v.play(); } catch { } if (!v.videoWidth) await new Promise(r => { const f = () => r(); v.addEventListener('loadeddata', f, { once: true }); setTimeout(f, 4000); }); if (!C.on || !el) return false;
    const kao = s.getVideoTracks()[0].getSettings?.().facingMode; S.front = kao ? kao === 'user' : front || !w; s.getVideoTracks()[0].addEventListener('ended', () => { if (stream === s) modoru(); }); S.vw = 0; S.md = 1; S.y0 = null; utsushi(); hakaru();
    if (v.requestVideoFrameCallback) { const f = (t, m) => { if (stream !== s || !el) return; atarashii = true; const c = m?.captureTime; vt = c && now() - c > 0 && now() - c < 260 ? c : now() - 62; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
    md.enumerateDevices?.().then(L => { if (el) el.fl.hidden = L.filter(d => d.kind === 'videoinput').length < 2 && !w; }).catch(() => { }); return true;
  }
  const tomeru = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; if (el) el.v.srcObject = null; };
  let modT = 0; async function modoru() { if (!C.on || S.md !== 1 || now() - modT < 800 || document.hidden) return; modT = now(); if (stream && stream.getVideoTracks()[0]?.readyState === 'live') { el.v.play().catch(() => { }); return; } if (!await camera(S.front)) await koko(); }
  async function ura() { if (el.fl.disabled) return; el.fl.disabled = true; const f = !S.front; oriOK = false; if (await camera(f) || await camera(!f)) { oriOK = false; for (const q of KO) { q.sy = -1.7; } S.front ? jidori() : (S.y0 = null, me(), KO.forEach(q => { const p = tachi(); q.x = p[0]; q.z = p[1]; }), kokoe(false)); el.fl.setAttribute('aria-label', S.front ? '外の景色を写す（背のカメラ）' : '自分もいっしょに写る（前のカメラ）'); } el.fl.disabled = false; }
  /* カメラを使えない時：渡された景色の中へ。それも無ければ、紙の上で */
  async function koko() {
    tomeru(); S.front = false; if (!KK?.src || !gl) return false; const g = gl, nuru = async u => { const r = await fetch(u); if (!r.ok) throw Error(r.status); const b = await createImageBitmap(await r.blob()); if (!gl) return; g.activeTexture(g.TEXTURE0); g.deleteTexture(G.V); G.V = g.createTexture(); g.bindTexture(g.TEXTURE_2D, G.V); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); S.vw = b.width; b.close(); };
    try { await nuru(KK.src); } catch (e) { return false; } S.md = 2; S.ky = KK.muki || 0; yaw = 0; pit = S.st.w > S.st.h ? -.20 : -.27; S.off = null; hakaru(); return true;
  }
  /* 傾きと、体のゆれ。押した手の中で求める */
  const katamuki = () => { const A = [window.DeviceOrientationEvent, window.DeviceMotionEvent].filter(e => typeof e?.requestPermission === 'function'); return A.length ? Promise.all(A.map(e => e.requestPermission().catch(() => 'mada'))).then(r => r[0]) : Promise.resolve('granted'); };
  function kikimimi() { on(window, 'deviceorientationabsolute', onOri); on(window, 'deviceorientation', onOri); on(window, 'devicemotion', onMo); okite(); }
  /* 開いている間は、画面を暗くしない */
  let oki = null; const okite = async () => { try { oki = await navigator.wakeLock?.request('screen'); if (!C.on) oki?.release(); } catch { } };
  function hajime() {
    if (el) return true; kumu(); try { G = kaku(); } catch (e) { console.error(e); G = null; } if (!G) { el.r.remove(); el = null; gl = null; return false; }
    KAO = [...el.kao.children].map(b => ({ b, k: b.dataset.k, t: random() * 9, mb: random() * 4, osu: 0, T: null, o: null })); te(); on(window, 'resize', () => { S.st = null; requestAnimationFrame(() => el && hakaru()); }); on(window, 'orientationchange', () => setTimeout(() => el && hakaru(), 250)); on(document, 'visibilitychange', () => { if (!document.hidden) { t0 = now(); modoru(); if (!miseru) okite(); } }); on(window, 'pageshow', modoru);
    on(el.c, 'webglcontextlost', e => { e.preventDefault(); C.tojiru(); }); C.on = true; hakaru(); raf = requestAnimationFrame(koma); return true;
  }
  const kaoYomu = () => { (async () => { for (const k of KAO) if (MIE[k.k]) { await new Promise(r => setTimeout(r, 40)); if (!G) return; G.sikumi('b' + MIE[k.k]); if (k.k === 'kaeru') G.sikumi('u'); } })(); (async () => { for (const k of KAO) { if (!el) return; if (k.T) continue; try { const T = await kata(k.k); k.o = tsukuru(T.J, TSUBU * T.se, k.k); if (AYUMI[k.k]) k.o.u = TSUBU; k.T = T; } catch { } } })(); };
  const hajimeno = () => { const d = (typeof op.dare === 'function' ? op.dare() : op.dare) || [], L = [...new Set(d)].filter(k => KAN[k]).slice(0, OKU); return L.length ? L : [ERABU[0]]; };

  /* 見た目の紙（camera.css）が、この部品よりおくれて届くことがある。窓の大きさが決まるまで待つ（決まる前に立つ所を計算すると、数にならず、その子がずっと写らない） */
  const matsuMado = async () => { hakaru(); while (el && !S.st) await new Promise(r => setTimeout(r, 30)); return !!el; };
  C.mise = async (k) => { if (el) return false; kata(k || hajimeno()[0]).catch(() => { }); if (!hajime()) return false; miseru = true; el.r.classList.add('mise'); if (!await matsuMado()) return false; if (!miseru) return true; S.md = 0; manako(); me(); const p = tachi(), n = k || hajimeno()[0]; await yobu(n, { koko: p }); const q = KO[0]; if (q) { q.act = 'tefuri'; q.tA = 2.4; } return true; };
  C.hiraku = async ({ cam = true } = {}) => {
    if (C.on && !miseru) return true; const kt = cam ? katamuki() : null; if (!hajime()) return false; const mae = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; kiku.push(() => { document.documentElement.style.overflow = mae; }); el.r.focus?.({ preventScroll: true });
    miseru = false; const kami = KO[0]?.a && KO[0].b ? [KO[0].a[0], KO[0].a[1], KO[0].b[1] - KO[0].a[1]] : null; el.r.classList.remove('mise'); el.r.classList.add('matsu'); kikimimi(); hakaru(); kaoYomu(); const r = await kt; if (!el || !S.st && !await matsuMado()) return false;
    if (r === 'mada') { /* 押した手の中でなかった：次に触れた時に、もう一度だけ求める */ const f = () => { katamuki(); }; on(el.r, 'click', f, { once: true }); }
    let ok = cam && await camera(false); if (!el) return false; const kot = cam && !ok; if (!ok) ok = await koko(); if (!el) return false; el.r.classList.remove('matsu'); el.r.dataset.md = S.md;
    if (!ok) { S.md = 0; S.ak = 1; manako(); } S.px = S.pz = 0; if (oriOK && S.md === 1) S.q = toki(now()) || S.q; me(); const L = hajimeno(); if (S.md === 1 && !oriOK && !S.front) { /* 傾きが届くまでの、仮の構え */ yaw = 0; pit = -.40; me(); }
    if (S.front) { for (const q of KO) q.sy = -1.7; jidori(); } else for (const q of KO) { /* 紙の上にいた子は、そのまま同じ画面の所に立つ */ const p = tachi(), g = kami ? jimen(kami[0], kami[1], 4) : p; q.tx = p[0]; q.tz = p[1]; q.x = g[0]; q.z = g[1]; q.kita = false; const a = utsu(q.x, 0, q.z), b = utsu(q.x, q.T.se * TSUBU, q.z); if (kami && a && b) q.sc = cl(kami[2] / (b[1] - a[1]), .5, 3); }
    if (kot) { el.hi.textContent = ok ? 'カメラを使えないので、この景色の中で' : 'ブラウザの設定で、カメラを「許可」にすると写せます'; el.hi.classList.add('on'); anK = 'kot'; anT = now() + (ok ? 5200 : 9000); }
    setTimeout(async () => { for (const k of L) { if (!el) return; await yobu(k).catch(() => { }); await new Promise(r => setTimeout(r, 350)); } if (el) shirusu(); }, KO.length ? 60 : 420); shirusu(); return ok || S.md !== 0;
  };
  C.tojiru = () => { if (!el) return; C.on = false; oki?.release().catch(() => { }); oki = null; cancelAnimationFrame(raf); tomeru(); kiku.forEach(f => f()); kiku = []; if (sha?.url) URL.revokeObjectURL(sha.url); sha = null; gl?.getExtension('WEBGL_lose_context')?.loseContext(); el.r.remove(); el = gl = G = null; KO = []; KAO = []; sekai = null; ME_ = null; yS = null; oriOK = false; abso = false; RI.length = 0; miseru = false; Object.assign(S, { md: 0, front: false, st: null, ak: 0, off: null, ookisa: 1, y0: null, vw: 0, vh: 0 }); try { op.tojita?.(); } catch (e) { console.error(e); } };
  /* 確かめ用（画には出ない） */
  C.ima = () => ({ md: S.md, front: S.front, n: HAK.n, ko: KO.map(q => ({ k: q.k, x: q.x, z: q.z, a: q.a, b: q.b, hi: q.hi, kita: q.kita, mie: q.mie, v: q.v, act: q.act })), sekai: sekai && { k: sekai.q.k, e: sekai.e }, kage, con: S.con, tn: S.tn, H: S.H, cam: Cm, R: S.R, sun: S.sun, off: S.off, vw: S.vw, vh: S.vh, aruku: AR.v, sha: sha && { w: sha.w, h: sha.h, f: sha.f?.size, ms: sha.ms }, oo: S.ookisa });
  C.sha = () => sha; C.karada = () => KO.map(q => ({ k: q.k, M: [...q.o.M], u: q.o.u, y: q.o.y, ta: q.ta, asi: [q.o.asi(0), q.o.asi(1)], act: q.o.a, yaw: q.yaw }));
  return C;
}
