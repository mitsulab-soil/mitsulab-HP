/* いきものメガネ ── 一枚の沢を、十一の目で。© mitsulab. All rights reserved.
   写真の沢（色）と、距離・声の返り・温度・紫外の地図を一度に描き、最後の一枚で、選んだ目の見え方に変える。three.js は使わない。 */
const Q = new URLSearchParams(location.search), $ = i => document.getElementById(i), BASE = new URL('.', import.meta.url).href, VER = '?v=' + (new URL(import.meta.url).searchParams.get('v') || '0');
const RAD = Math.PI / 180, cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 目：見る向き p（PC）・m（スマホ）＝[経度, 緯度, 縦の画角]。その目にとって大事な物のほうへ、すこし向く。s＝ひとこと、s2＝少しおいてからの一行、s3＝前に a3 の目を試した人への一行（二つの目がつながる） */
export const EYES = [
  { id: 'hito', n: 'ひと', p: [-125.5, -19, 52], m: [-110, -20, 75], s: '人の目。色を受けとる細胞は、ふつう三種類。' },
  { id: 'hachi', n: 'ミツバチ', p: [-126.5, -20, 50], m: [-134, -19.6, 72], s: '葉も岩もしずみ、花だけが立ち上がる。橙の花は、花びらの先だけが光る。' },
  { id: 'chou', n: 'アゲハ', p: [-126.5, -20, 50], m: [-134, -19.6, 72], s: '紫外から赤まで。白い蝶の、片方だけが光る。', a3: 'hachi', s3: '蜂には先だけだった橙の花が、花ぜんたいで明るい。' },
  { id: 'tori', n: '小鳥', p: [-126, -16, 68], m: [-110, -19.5, 79], s: '四つの色の目。緑のかたまりが、一枚ずつの葉にほどける。' },
  { id: 'inu', n: '犬', p: [-126.5, -25, 60], m: [-127, -28, 73], s: 'だれかの足あとが、においで残っている。どちらへ行ったのだろう。', s2: '濃いほうが、新しい。' },
  { id: 'hebi', n: 'マムシ', p: [-149.2, -35, 24], m: [-150.4, -36.2, 26], s: '目と鼻のあいだの穴で、温かさを受けとる。', a3: 'inu', s3: 'うすい跡は、犬がかいだ足あと。その先に、温かい物。' },
  { id: 'koumori', n: 'コウモリ', p: [-125.5, -17, 56], m: [-110, -19, 75], s: '声がはね返ってきた所だけが、形になる。' },
  { id: 'mimizu', n: 'ミミズ', p: [-125.5, -19, 52], m: [-110, -20, 75], s: '目はない。光は、明るいか暗いかだけを、体で感じる。' },
  { id: 'camera', n: 'カメラ', p: [-112, -3, 46], m: [-106, -4.5, 56], s: '日なたは白く飛び、日かげは黒くつぶれる。枝先には、ない色がにじむ。' },
  { id: 'netsu', n: '熱カメラ', p: [-125.5, -19, 52], m: [-110, -20, 75], s: '色は受けない。明るい所ほど、温かい。' },
  { id: 'kikai', n: '機械の目', p: [-125.5, -18.5, 53], m: [-110, -20, 75], s: '名前の付いたものだけが残る。' },
];
/* 英語（?lang=en）は en.js に。日本語のときは読まない */
const EN = Q.get('lang') === 'en' ? await import(BASE + 'en.js' + VER) : null, L = EN ? EN.T : null; if (EN) EN.apply(EYES);
const IX = Object.fromEntries(EYES.map((e, i) => [e.id, i]));
const S = { cur: 0, from: 0, t: 1, cx: 0, cy: 0, yaw: 0, pit: 0, fov: 60, go: null, hold: 0, holdT: 0, foc: [.5, .45, 1], fow: [.5, .45, 1], call: 0, now: 0, touched: 0, ready: 0 };
window.__me = { S, EYES };

/* ---------------- 画面 ---------------- */
const cv = $('gl'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!Q.get('shot') });
if (!gl) { document.body.classList.add('ng'); throw new Error('WebGL2 が使えない'); }
const mob = () => innerWidth < 700 && innerHeight > innerWidth;   /* 横にしたスマホは、PC と同じ見まわし方・一段の窓 */
const VS_P = `#version 300 es
precision highp float; in vec2 p; uniform vec4 box; uniform mat3 R; uniform vec2 F; out vec2 uv;
void main(){ float lo=mix(box.x,box.y,p.x), la=mix(box.z,box.w,p.y); vec3 c=R*vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la)); uv=vec2(p.x,1.-p.y); gl_Position=vec4(c.x*F.x,c.y*F.y,0.,c.z); }`;
const COM = `#version 300 es
precision highp float; precision highp int;
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));} float lin(float c){return pow(max(c,0.),2.2);}
vec3 enc(vec3 c){return pow(max(c,0.),vec3(1./2.2));} float enc(float c){return pow(max(c,0.),1./2.2);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float ih(ivec2 p){uint n=uint(p.x+64)*1597334677u^uint(p.y+64)*3812015801u;n=(n^(n>>15))*2246822519u;n^=n>>13;return float(n&0xffffu)/65535.;}
float vi(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ih(i),ih(i+ivec2(1,0)),f.x),mix(ih(i+ivec2(0,1)),ih(i+ivec2(1,1)),f.x),f.y);}
`;
/* 景色：写真を、葉のゆれと水のゆらぎをわずかに付けて描く */
const FS_K = COM + `in vec2 uv; uniform sampler2D C,D,M; uniform vec4 pk,ck; uniform float t,mv; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){ vec2 g=pk.xy+uv*pk.zw; vec3 k=texture(M,g).rgb; vec2 a=g*vec2(2.,1.);
 float gust=.35+.65*smoothstep(.3,.8,vn(a*5.+vec2(t*.22,t*.05)));
 vec2 w=((vec2(vn(a*40.+vec2(t*.7,0.)),vn(a*40.+vec2(9.,t*.6)))-.5)*.00042+(vec2(vn(a*170.+vec2(t*1.9,3.)),vn(a*170.+vec2(7.,t*1.7)))-.5)*.00022)*k.r*gust*mv; w.x*=.5;
 float rp=k.g*mv; w+=rp*vec2(.5,1.)*.00030*vec2(sin(a.y*900.+t*2.1+vn(a*60.)*7.),sin(a.x*700.-t*1.7+vn(a*70.+3.)*8.));
 vec2 q=ck.xy+(uv+w/pk.zw)*ck.zw; vec3 c=texture(C,q).rgb, m=texture(D,q).rgb;
 c*=1.+k.r*mv*.16*(vn(a*11.+vec2(t*.21,-t*.13))-.5)*smoothstep(.25,.7,c.g); c*=1.+rp*.12*(vn(a*vec2(260.,420.)+vec2(t*.9,-t*.6))-.5);
 vec3 l=lin(c); float L=lum(l), gr=clamp((l.g-max(l.r*.9,l.b))/max(L,.02)*2.2,0.,1.), s=k.b; float u=mix(L*.45,min(l.b,L*1.2),gr)*(1.-s)+s*L*1.25;
 o0=vec4(c,k.r); o1=vec4(m,k.g); o2=vec4(enc(u),0.,0.,k.b); }`;   /* 透明度＝葉・水・空の地図（重ねた物の所は 0 になる） */
/* 重ねる物（花・生き物）。uv の端をゆらす */
const FS_H = COM + `in vec2 uv; uniform sampler2D C,D; uniform float t,sw,ds,kd,al; uniform vec4 fr,box,jl[5]; uniform vec3 jf; uniform vec2 px; uniform int shd; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
float mido(vec4 c){ vec3 l=lin(c.rgb/max(c.a,.02)); return clamp((l.g-max(l.r*.9,l.b))/max(lum(l),.02)*2.2,0.,1.); }
void main(){ float h=1.-uv.y; float b=sin(t*1.15+uv.x*2.)*.6+sin(t*2.3+1.7)*.25+sin(t*.43)*.5; vec2 q=uv+vec2(sw*h*h*b,sw*.18*h*sin(t*1.7+uv.x*9.)); if(q.x<0.||q.x>1.) discard;
 q=fr.xy+q*fr.zw; float w=al; if(jf.z>0.){ vec2 g=gl_FragCoord.xy*px; for(int i=0;i<5;i++){ vec2 j=max(abs(g-jl[i].xy)-jl[i].zw,0.)/jf.xy; w=min(w,al*(1.-.92*jf.z*exp(-dot(j,j)*1.5))); } }   /* 字の行の真うしろに来た茎と葉だけ、薄くする */
 vec4 c=texture(C,q)*w; vec3 d=texture(D,q).rgb; if(c.a<.004) discard; float ha=kd>.75?(1.-sm(.50,.96,min(mido(c),mido(texture(C,q,3.)))))*(1.-sm(.35,.39,uv.y)):abs(kd-.4)<.05?.5:0.;   /* 種類：花びら 1（茎と葉は 0）・虫 .5 */ if(shd>0){ o0=vec4(0.,0.,0.,shd==1?c.a:0.); o1=vec4(0.); o2=vec4(0.,0.,0.,shd==2?c.a*.8:0.); return; }
 if(kd<.25){ vec2 g=vec2(mix(box.x,box.y,uv.x),mix(box.w,box.z,uv.y))*14.897+vec2(80.3,29.9); float m=sm(.40,.66,vi(g)*.66+vi((g-vec2(80.3,29.9))*2.7+7.)*.34); c.rgb=min(c.rgb*mix(vec3(.62,.70,.74),vec3(1.18,1.09,.98),m),c.aaa); d.r*=mix(.88,1.06,m); }   /* 木もれ日 */
 if(abs(kd-.8)<.04) c.rgb=min(c.rgb*vec3(1.10,1.065,1.11),c.aaa);   /* ヤマユリの白 */
 o0=c; o1=vec4(ds,d.g,d.b,1.)*vec4(c.aaa,c.a); o2=vec4(d.r,ha,0.,1.)*c.a; }`;
/* 蝶：四枚の翅。世界の場所から */
const VS_B = `#version 300 es
precision highp float; in vec4 p; uniform mat3 R; uniform vec2 F; uniform vec3 pos; uniform mat3 A; uniform float fl,sc; out vec2 uv; out float si; out vec3 nn;
void main(){ float s=p.x, c=cos(fl), n=sin(fl); vec3 q=vec3(s*c,abs(s)*n,p.y)*sc; vec3 w=pos+A*q; nn=A*vec3(-sign(s)*n,c,0.); vec3 e=R*w; uv=p.zw; si=s; gl_Position=vec4(e.x*F.x,e.y*F.y,0.,e.z); }`;
const FS_B = COM + `in vec2 uv; in float si; in vec3 nn; uniform sampler2D C,U; uniform float ds,uvk; uniform vec3 pos; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){ bool ue=dot(nn,pos)>0.; vec2 q=vec2(uv.x,uv.y*.5+(ue?.5:0.)); vec4 c=texture(C,q); if(c.a<.01) discard; float l=.62+.38*abs(nn.y)+(ue?-.06:.08); float u=texture(U,q).r;
 c.rgb*=min(l,1.06); o0=c; bool kr=uv.y>.80&&uv.x<.40; float m=abs(dot(nn,normalize(pos))); o1=vec4(ds,kr?.5:(.24+.62*m*m)*(.70+.30*smoothstep(.1,.7,lum(c.rgb))),kr?.60:.345,1.)*c.a; o2=vec4(enc(lin(u)*uvk),.5,0.,1.)*c.a; }`;
/* においの道（犬の目だけで見える。模式） */
const VS_N = `#version 300 es
precision highp float; in vec2 p; uniform mat3 R; uniform vec2 F; uniform vec4 q[34]; uniform float gs; out vec2 uv; flat out vec2 id,tv;
void main(){ vec4 a=q[gl_InstanceID], b=q[max(gl_InstanceID-1,0)], e=q[min(gl_InstanceID+1,33)]; tv=normalize(vec2((b.x-e.x)*cos(radians(a.y)),(b.y-e.y)/.56)+vec2(1e-5,0.)); uv=vec2(mix(-8.2,3.2,p.x),mix(-1.5,4.7,p.y)); float r=radians(a.z)*gs, la=radians(a.y), lo=radians(a.x)+uv.x*r/cos(la); la+=uv.y*r; vec3 c=R*vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la)); id=vec2(gl_InstanceID,a.w); gl_Position=vec4(c.x*F.x,c.y*F.y,0.,c.z); }`;
const FS_N = COM + `in vec2 uv; flat in vec2 id,tv; uniform float t; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
float fb(vec2 p){ return vn(p)*.54+vn(p*2.07+3.7)*.30+vn(p*4.2+9.1)*.16; }
float yu(vec2 w,vec2 r,vec2 d){ return 1.-sm(.5,1.5,length(vec2(dot(w,d)/r.x,(w.y*d.x-w.x*d.y)/r.y))); }   /* 指・足のうら、一つぶん */
void main(){ float x=uv.x, y=uv.y, j=id.x, w=id.y, h=max(y,0.), p=0., K=0.; vec2 P=vec2(x,y/.56)*.8, g=vec2(dot(P,tv),P.y*tv.x-P.x*tv.y), G=vec2(g.x,abs(g.y)), O=vec2(1.,0.);
 if(dot(g,g)<1.2){ p=max(max(yu(g+vec2(.10,0.),vec2(.25,.33),O),yu(g+vec2(.42,0.),vec2(.24,.20),O)),max(yu(G-vec2(.32,.52),vec2(.19,.12),vec2(.76,.65)),yu(G-vec2(.62,.19),vec2(.21,.12),vec2(.97,.24)))); p*=.58+.7*vn(vec2(x*3.1+j*2.7,y*4.+j*5.7)); }
 if(abs(x+1.35*h)<1.7+1.3*h){ float n1=fb(vec2(x*.50+j*7.3+h*.10,y*.62-t*.16+j*3.1)), n2=fb(vec2(x*1.5+j*2.7+4.+t*.12,y*1.15-t*.20+j*5.7)), H=.66+1.76*w, z=(x+1.35*h+(n1-.5)*(.7+2.2*h))/(.34+.32*h);
 float a=exp(-x*x*1.7-y*y*6.)*(.8+.6*(n2-.5)), k=exp(-z*z)*(1.-sm(H*.35,H*1.9,h))*sm(-.35,.2,y)*(.22+.78*sm(.36,.62,n2)); K=a*.55+k*(1.-a*.5); }
 if(p+K<.004) discard; float a=clamp((p+K*.55*pow(w,1.6)*(1.-p*.6))*mix(.2,1.15,pow(w,1.6)),0.,1.);   /* ネズミの足の触れた所（p）と、新しい所から風下へ低く流れるけむり（K）。新しいほど濃い。見やすいように、大きく描く */
 o0=vec4(0.); o1=vec4(0.); o2=vec4(0.,0.,a,0.); }`;
const ASHI = [-149.29,-37.51,1.13,1,-145.84,-37.97,1.1,0.97,-142.6,-36.6,.001,0.94,-138.7,-35.05,1.08,0.91,-137.97,-33.23,1.09,0.88,-134.99,-32.15,1.11,0.85,-132.18,-30.92,1.14,0.82,-128.92,-31.22,1.14,0.79,-125.76,-30.59,1.13,0.76,-122.63,-31.13,1.12,0.73,-119.4,-30.98,1.12,0.7,-116.62,-32.27,1.12,0.67,-113.47,-33.08,1.13,0.64,-111,-34.97,1.15,0.61,-107.63,-35.24,1.17,0.58,-104.17,-35.16,1.18,0.55,-101.75,-33.22,1.11,0.52,-98.78,-32.13,1,0.48,-97.25,-30.03,0.95,0.45,-95.02,-28.36,0.94,0.42,-94.3,-26.04,0.93,0.39,-92.51,-24.04,0.91,0.36,-92.8,-21.66,0.84,0.33,-92.02,-19.51,0.76,0.3,-92.51,-17.47,0.7,0.27,-92.96,-15.66,0.63,0.24,-94.76,-14.62,0.58,0.21,-95.64,-13.15,0.53,0.18,-97.1,-12.09,0.48,0.15,-97.88,-10.79,0.44,0.12,-99.12,-9.82,0.39,0.09,-99.72,-8.63,0.36,0.06,-100.69,-7.64,0.33,0.03,-101.12,-6.5,0.31,0];   /* ネズミの足もと（新しい）から、道の奥（古い）へ。経度・緯度・大きさ・新しさ */
const VS_F = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
/* 目。色の置きかえは、これまでのいきものメガネと同じ式 */
const FS_E = COM + `in vec2 uv; uniform sampler2D G0,G1,G2; uniform vec2 px; uniform int A,B; uniform vec3 wp; uniform float t,echo,hr,ulo,ul0,dim,uh; uniform vec4 rg; uniform float disc,asp,da; uniform vec3 tz; uniform vec4 bx[8],tb,tf; uniform int nb; out vec4 o;
vec3 sat(vec3 c,float s){return mix(vec3(lum(c)),c,s);}
vec4 bl(sampler2D g,vec2 q,float l){ float m=max(l-1.,0.); vec2 e=px*exp2(l)*.62*clamp(l,0.,1.); vec4 s=textureLod(g,q,m)*4.; s+=(textureLod(g,q+vec2(e.x,0.),m)+textureLod(g,q-vec2(e.x,0.),m)+textureLod(g,q+vec2(0.,e.y),m)+textureLod(g,q-vec2(0.,e.y),m))*2.; s+=textureLod(g,q+e,m)+textureLod(g,q-e,m)+textureLod(g,q+vec2(e.x,-e.y),m)+textureLod(g,q+vec2(-e.x,e.y),m); return s/16.; }
vec4 b4(sampler2D g,vec2 q,float m){ vec2 z=vec2(textureSize(g,int(m))),p=q*z-.5,f=fract(p),f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,g0=w0+w1,g1=1.-g0,a=(p-f-.5+w1/g0)/z,b=(p-f+1.5+f3/6./g1)/z; return g0.y*(g0.x*textureLod(g,a,m)+g1.x*textureLod(g,vec2(b.x,a.y),m))+g1.y*(g0.x*textureLod(g,vec2(a.x,b.y),m)+g1.x*textureLod(g,b,m)); }
vec4 bs(sampler2D g,vec2 q,float l){ l=clamp(l,0.,7.); float a=floor(l); return mix(b4(g,q,a),b4(g,q,a+1.),l-a); }   /* 沈む所の像。三次の補間で、引きのばしても格子が見えない */
float dist(float v){return .3*exp(v*7.1954);}
/* 字の帯では、手前のぼけた写真のように、景色をやわらげる（bk・ぼけの深さ jb）。字のまわり（tb）は、もう少し。花の茎は、字の行の真うしろだけ薄くする（FS_H の jl）。箱は敷かない */
float lo,l0,bk,jb;
vec4 s0(sampler2D g,vec2 q){ return bk>.004?bl(g,q,jb+min(bk,1.)*ulo):textureLod(g,q,l0); }
/* 深めた目：kh＝開き（0：色が替わっただけ → 1：大事な物だけが立ち上がり、ほかは沈む）。MM＝大事さ（はずしたあとも、ここだけがひと呼吸のこる） */
float kh,MM; uniform vec3 hk; uniform float ato;
float hit(vec4 g,vec4 w){return (1.-sm(.05,.12,abs(g.g-.25)))*sm(.39,.41,w.b);}   /* こびっとの所（kobito.js が .25 を書く）。沈めても、ぼかさない。花びらのふちも .25 を通るので、温かさ（花は .38 まで、こびっとは .42）で分ける */
float yl(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 sizu(vec3 c,float m,float f,float r,vec3 w){ float l=yl(c); return (m+(l-m)*f)*w+(c-l)*r; }
vec3 hc(vec3 l,float u,float bu){ vec3 r=vec3(dot(l,vec3(.18,.85,.10)),dot(l,vec3(0.,.15,.85)),l.b*.02+u*1.2); return enc(r+vec3(.30,.20,.62)*clamp((u-bu*1.5-.05)*3.2,0.,1.)*min(u*2.4,1.)); }
vec3 ac(vec3 l,float u){ l=sat(l,1.35); vec3 k=max(l*vec3(1.12,.84,.84)+vec3(.45,0.,.65)*u*2.1,0.); return enc(k/(1.+.22*max(k.r,max(k.g,k.b)))*1.04); }
vec3 ic(vec3 l){ return enc(vec3(dot(l,vec3(.367322,.860646,-.227968)),dot(l,vec3(.280085,.672501,.047413)),dot(l,vec3(-.01182,.04294,.968881)))*1.1)*.94; }
vec3 eye(int m,vec2 q){ float dk=max(1.,floor(exp2(ulo)+.5)); MM=0.;
 vec3 c=s0(G0,q).rgb;
 if(m==0) return c;
 if(m==1){ vec4 g=bl(G2,q,.9+lo); float bu=lin(bl(G2,q,5.2+lo).r), gu=lin(g.r); vec3 r=hc(lin(bl(G0,q,.9+lo).rgb),gu,bu); MM=max(sm(.55,.95,g.g),sm(.32,.47,g.g)*.7); if(kh<.004) return r;   /* 花と、なかまの蜂と、空のすき間 */
  vec3 b=hc(lin(bs(G0,q,1.75+lo).rgb),lin(bs(G2,q,1.75+lo).r),bu); vec4 w=textureLod(G1,q,1.+lo); float d=dist(w.r), h=hit(g,w), fa=sm(1.5,11.,d); return mix(r,mix(sizu(mix(r,b,mix(.30,.68,fa)*(1.-h)),.45+.11*fa,.76,.15+.10*h,vec3(1.02,1.,.97)),(r*1.10+.55*(r-b))*(1.+.75*clamp((gu-bu)/(gu+bu+.03),-.6,.7)*sm(.04,.11,bu)*sm(.55,.95,g.g)),clamp(max(MM,g.a*.75)+.04,0.,1.)),kh); }
 if(m==2){ vec4 g=bl(G2,q,.9+lo); vec3 r=ac(lin(bl(G0,q,.9+lo).rgb),lin(g.r)); MM=sm(.32,.5,g.g); if(kh<.004) return r;   /* 花と、ほかの蝶。葉の緑は、すこし残す（卵を産む所をさがす） */
  vec3 b=ac(lin(bs(G0,q,1.75+lo).rgb),lin(bs(G2,q,1.75+lo).r)); vec4 w=textureLod(G1,q,1.+lo); float d=dist(w.r), h=hit(g,w), fa=sm(1.5,11.,d); return mix(r,mix(sizu(mix(r,b,mix(.30,.68,fa)*(1.-h)),.44+.11*fa,.76,.36,vec3(1.02,1.,.97)),r*1.08+.5*(r-b),clamp(max(MM,g.a*.5)+.06,0.,1.)),kh); }
 if(m==3){ vec3 l=lin(c); vec4 g=s0(G2,q); float u=lin(g.r), lf=max(textureLod(G0,q,1.+lo).a,sm(.3,.5,g.g)); vec3 b=lin(bl(G0,q,3.4+lo).rgb); float bu=lin(bl(G2,q,3.4+lo).r); const vec3 w=vec3(.40,-.16,.86)*2.2; u=1.3*u/(1.+.9*u); bu=1.3*bu/(1.+.9*bu); vec3 k=sat(l,1.34)+w*max(u-bu*1.05,0.)*mix(.9,3.1,lf), kb=sat(b,1.34)+w*bu*.20; float e=clamp(lum(l)-lum(b),-.25,.25); k+=(k-kb)*.22; k=max(k*(1.+e*.7),0.); k/=1.+.30*max(k.r,max(k.g,k.b)); MM=clamp(max(u-bu*1.05,0.)*lf*9.,0.,1.); return enc(k*1.06); }   /* まわりより紫外を多く返す葉のつやだけが、一枚ずつ光る */
 if(m==4){ vec4 g=bl(G2,q,.4+lo); vec4 w=textureLod(G1,q,1.+lo); vec3 r=ic(lin(bl(G0,q,1.1+lo).rgb)); float n=min(g.b,1.)*(1.-.9*sm(.5,.9,w.a)); if(kh<.004) return r; MM=1.6*sm(.2,.6,n);   /* 足もとの近くだけ、地面のこまかさが残る。主役は、におい（流れる水の上には、残らない）。はずしたあとは、足の形だけが残る（明るい苔の上でも見えるように、花より強く） */
  vec3 b=ic(lin(bs(G0,q,2.05+lo).rgb)); float d=dist(w.r), L=yl(r), h=hit(g,w), fa=sm(1.5,11.,d), k=.50*(1.-sm(1.6,6.5,d))*(1.-g.a)*(1.-.94*sm(.06,.5,g.g)); vec3 x=mix(sizu(mix(r,b,mix(.40,.85,fa)),.37+.10*fa,.80,.44,vec3(1.03,1.,.95)),(.34+(L-.40)*.62)*vec3(1.02,1.,.95)+(r-L)*.48+.5*(r-b),k);
  x=mix(x,(.47+(L-.45)*.82)*vec3(1.02,1.,.96)+(r-L)*.55+.4*(r-b),h*.8);   /* 人のにおいのする人は、犬には大事な相手。はっきり残す */
  return mix(r,mix(x,vec3(1.,.95,.80)*clamp(.92+.2*L,0.,1.04),n),kh); }
 if(m==5){ const vec3 W=vec3(.3,.55,.15);   /* 形は目の像（y）、色は温かさ（hz）。二つを重ねる */
  float y=dot(lin(bl(G0,q,.9+lo).rgb),W), yb=dot(lin(bl(G0,q,3.4+lo).rgb),W), hs=bl(G1,q,.5+lo).b; vec3 a=bl(G1,q,.6+lo).rgb; float d=dist(a.r), hz=a.b*a.b, w=bl(G1,q,4.+lo).b; w*=w;
  float ht=smoothstep(.24,.56,hz)*(1.-smoothstep(hr*.35,hr,d)); MM=ht; float f=mix(.62,clamp(.84+.17*sqrt(clamp((y+.012)/(yb+.012),.05,3.)),.74,1.04),smoothstep(.22,.55,hs*hs));
  vec3 w1=mix(vec3(.55,.06,.32),vec3(1.,.42,.14),smoothstep(.34,.68,hz)); w1=mix(w1,vec3(1.,.92,.63),smoothstep(.62,.98,hz)); vec3 r=mix(vec3(.90,.95,1.04)*enc(y)*.52,w1*f,ht*.96); float nr=1.-smoothstep(4.,9.,d);
  r+=vec3(.34,.07,.09)*smoothstep(.34,.60,w)*(1.-ht)*nr; return ato>.003?mix(r,vec3(1.,.96,.85)*.62,min(bl(G2,q,.4+lo).b,1.)*(1.-ht)*.6*ato):r; }   /* ato：犬の目で見た足あとが、うすく残る。その先に、ネズミがいる */
 if(m==6){ vec4 a=s0(G1,q), z=bl(G1,q,1.9+lo); float zr=max(z.r,a.r-.04), fa=smoothstep(3.6,8.,dist(zr))*(1.-smoothstep(.04,.15,zr-a.r)), d=dist(mix(a.r,zr,fa*.8)), f=mix(a.g,z.g,fa*.55); float bz=clamp((d-echo)/(.32+.03*echo),-9.,9.), band=exp(-bz*bz), tr=step(d,echo)*exp(-max(echo-d,0.)*mix(.42,.17,fa))*.42; float nr=1.-smoothstep(1.5,14.,d), rc=1.-smoothstep(4.8,11.,d), mem=.10+.15*(1.-smoothstep(6.,13.,d))+.42*nr*nr; float k=(band*mix(1.35,.72,fa)+tr+mem)*rc*f; k=1.6*k/(1.+.66*k); MM=min(k,1.)*.75; return vec3(.93,.97,1.)*k; }
 if(m==7){ float L=0.; for(int i=0;i<9;i++){ vec2 e=vec2(float(i%3),float(i/3))*.32+.18; L+=lum(lin(textureLod(G0,e,6.).rgb)); } L/=9.; float s=lum(lin(bl(G0,q,disc>0.?7.:8.5).rgb)); L=max(L+(s-L)*(disc>0.?1.9:1.6),L*.18); return enc(vec3(.98,.90,.80)*L*.75); }
 if(m==8){ vec2 z=1./px, s=floor(q*z/dk/2.); vec3 r; vec2 o1=(s*2.+vec2(.5,.5))*dk/z, o2=(s*2.+vec2(1.5,.5))*dk/z, o3=(s*2.+vec2(.5,1.5))*dk/z, o4=(s*2.+vec2(1.5,1.5))*dk/z; float R=textureLod(G0,o1,0.).r, G=.5*(textureLod(G0,o2,0.).g+textureLod(G0,o3,0.).g), Bb=textureLod(G0,o4,0.).b; vec3 y=vec3(R,G,Bb); float L=lum(y), Lb=lum(c); vec3 ch=y-L; vec3 cb=c-Lb; vec3 r2=vec3(Lb)+mix(cb,ch,1.-bk)*1.04; r2=enc(min(max(lin(max(r2,0.))*1.52-.022,0.)*1.04,vec3(1.))); return clamp(.5+(r2-.5)*1.08,0.,1.); }
 if(m==9){ vec3 a=bl(G1,q,1.3+lo).rgb; float k=1.-exp(-a.b*a.b*3.7); k=pow(k,1.1); MM=smoothstep(.62,.9,k); return vec3(k)+ (h2(floor(q/px/dk/1.5)+floor(t*9.))-.5)*.022; }
 { vec3 b=vec3(lum(c))*.30+.02; float inb=0.; for(int i=0;i<nb;i++){ vec4 v=bx[i]; vec2 w=step(v.xy,q)*step(q,v.zw); inb=max(inb,w.x*w.y); } return mix(b,c,inb); }
}
void main(){ vec2 q=uv; lo=ulo; l0=ul0; bk=jb=0.; kh=1.;
 if(disc>0.){ vec2 d=uv*2.-1.; float r=length(d); if(r>1.) discard; kh=.62; q=rg.xy+d*rg.zw; vec3 c=eye(A,clamp(q,.002,.998)); float a=sm(1.,1.-disc,r); o=vec4(c,a*da); return; }
 bk=tz.y*sm(tz.x+.055,tz.x-.05,uv.y); vec2 jd=max(abs(uv-tb.xy)-tb.zw,0.)/tf.xy; float jk=tf.z*exp(-dot(jd,jd)*1.5); jb=bk*1.1+jk*.9; bk=max(bk,jk); lo+=jb;
 vec3 c=vec3(0.),z=c; float r=length((uv-wp.xy)*vec2(asp,1.)), e=wp.z-r, w=.045, s=smoothstep(-w,w,e), mm=0.;
 if(s<1.||hk.z>.003){ kh=hk.x; z=eye(A,uv); mm=MM*hk.z; }   /* hk：前の目の開き・いまの目の開き・はずしたあとに残る分 */
 if(s>0.){ kh=hk.y; c=eye(B,uv); }
 c=mix(z,mix(c,z,mm),s); if(s>0.&&s<1.) c+=vec3(1.,.97,.90)*.32*exp(-e*e/(w*w*.06));
 if(dim>0.){ vec3 z=lin(bl(G0,uv,4.+ulo).rgb); c=mix(c,enc(z*.10),dim); }
 vec2 v=uv-.5; c*=1.-.22*dot(v,v)*1.4; c*=1.-.24*sm(.26,0.,uv.y)-.10*smoothstep(1.-uh*1.2,1.,uv.y); c*=1.-(B==7?.40:.56)*max(tz.y*sm(tz.x+(B==7?.30:.13),tz.x-.05,uv.y),tz.z*.62*smoothstep(1.-uh*1.9,1.,uv.y))*mix(.42,1.,smoothstep(.08,.62,lum(c))); c*=1.-(B==7?.05:.22)*jk;
 o=vec4(c+(h2(gl_FragCoord.xy)-.5)/255.,1.); }`;
function sh(ty, s) { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o; }
function prog(vs, fs, at) { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  return { p, a, b, u: null, use() { gl.useProgram(p); if (!this.u) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), gl.getShaderInfoLog(a), gl.getShaderInfoLog(b)); this.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; this.u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); } } return this.u; } }; }
const PE = prog(VS_F, FS_E), PK = prog(VS_P, FS_K), PH = prog(VS_P, FS_H), PB = prog(VS_B, FS_B), PN = prog(VS_N, FS_N);
/* 面の形 */
function grid(n) { const v = [], x = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v.push(i / n, j / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; x.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } return mesh(new Float32Array(v), 2, new Uint16Array(x)); }
function mesh(v, k, x) { const o = gl.createVertexArray(); gl.bindVertexArray(o); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, k, gl.FLOAT, false, 0, 0); if (x) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, x, gl.STATIC_DRAW); } gl.bindVertexArray(null); return { o, n: x ? x.length : v.length / k, x: !!x }; }
const draw = m => { gl.bindVertexArray(m.o); m.x ? gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0) : gl.drawArrays(gl.TRIANGLES, 0, m.n); };
const G48 = grid(48), G12 = grid(12), QUAD = mesh(new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]), 2);
/* 絵 */
const AN = gl.getExtension('EXT_texture_filter_anisotropic');
function tex(src, o = {}) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(o.px || [60, 70, 50, 255])); if (src) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, src ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (AN && src) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }
/* 読む：頁の頭で読みはじめた物（index.html の saki）を受けとる。途中で切れたら、少しずつ間をあけて読み直す */
async function yomu(f) { const u = f + VER, k = window.__saki && window.__saki[u]; if (k) { delete window.__saki[u]; try { return await k; } catch (e) { } }
  for (let i = 0; ; i++) try { const r = await fetch(BASE + u); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 200 << i)); } }
async function get(f, o) { const b = await createImageBitmap(await yomu(f), { premultiplyAlpha: o && o.pre ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); const t = tex(b, Object.assign({}, o, { pre: false })); b.close && b.close(); return t; }
/* 値の絵（灰を縦に三つ）を、赤・緑・青の一枚にまとめる */
const PP = prog(VS_F, `#version 300 es
precision highp float; uniform sampler2D S; uniform int h; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=vec4(texelFetch(S,p,0).r,texelFetch(S,p+ivec2(0,h),0).r,texelFetch(S,p+ivec2(0,2*h),0).r,1.); }`); let F2 = null;
async function getD(f) { const b = await createImageBitmap(await yomu(f), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), w = b.width, h = Math.round(b.height / 3); const s = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); b.close && b.close();
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  F2 = F2 || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F2); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); const u = PP.use(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s); gl.uniform1i(u.S, 0); gl.uniform1i(u.h, h); draw(QUAD); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.deleteTexture(s); return t; }
const bind = (i, t, loc) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, i); };
/* 描く先（色・距離ほか・紫外ほか） */
let W = 0, H = 0, dpr = 1, FB = null, GT = [];
function size() { const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt((S.lite ? 1.1e6 : 3.0e6) / (w * h))); W = Math.round(w * dpr); H = Math.round(h * dpr); cv.width = W; cv.height = H; GT.forEach(t => gl.deleteTexture(t)); GT = []; FB = FB || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, FB);
  for (let i = 0; i < 3; i++) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(W, H))) + 1, gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); GT.push(t); }
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); rects(); }
let DR = [], UI = null;
const jiku = () => { const r = document.createRange(), w = innerWidth, h = innerHeight, G = []; for (let n, T = document.createTreeWalker($('say'), 4); (n = T.nextNode());) { r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 2) { const p = G.find(v => Math.abs(v[2] + v[3] - q.top - q.bottom) < q.height); if (p) { p[0] = Math.min(p[0], q.left); p[1] = Math.max(p[1], q.right); } else G.push([q.left, q.right, q.top, q.bottom]); } } if (!G.length) return null; const U = (v, m) => [(v[0] + v[1]) / 2 / w, 1 - (v[2] + v[3]) / 2 / h, (v[1] - v[0]) / 2 / w, Math.max(0, (v[3] - v[2]) / 2 - m) / h]; S.jl = G.slice(0, 5).map(v => U(v, 8)); return U([0, 1, 2, 3].map(i => Math[i % 2 ? 'max' : 'min'](...G.map(v => v[i]))), 6); };   /* 字の行のまわり（画面の下から、0〜1） */
const obi = () => { const r = $('say').getBoundingClientRect(); return 1 - (r.top - 8) / innerHeight; };   /* 字の帯の上の端（画面の下から、0〜1） */
function rects() { S.tz = 0; const top = $('eyes').getBoundingClientRect().top; S.obi = 1 - (top - (mob() ? 74 : 62)) / innerHeight; S.mado = 1 - (top - 10) / innerHeight; DR = [...document.querySelectorAll('#eyes i')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; }); }

/* ---------------- 沢 ---------------- */
const T = { base: tex(null), d: tex(null, { px: [90, 120, 26, 255] }), m: tex(null, { px: [0, 0, 0, 255] }), tile: {}, h: {} };
const LAY = [];   /* 重ねる物：{ c, d, box:[経度0,経度1,緯度0,緯度1], ds, sw, kd, fr(), al() } */
function tiles() { const y = ((S.yaw % 360) + 540) % 360 - 180, L = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { let dx = Math.abs(((-135 + c * 90 - y) % 360 + 540) % 360 - 180), dy = Math.abs((r ? -45 : 45) - S.pit); L.push([dx + dy * .8, r, c]); } return L.sort((a, b) => a[0] - b[0]); }
let busy = 0;
async function stream() { if (busy || !S.ready) return; const mx = mob() ? 4 : 8, L = tiles().slice(0, mx), n = L.find(q => !T.tile['' + q[1] + q[2]]); const keep = new Set(L.map(q => '' + q[1] + q[2])); for (const k in T.tile) if (!keep.has(k) && T.tile[k].c) { gl.deleteTexture(T.tile[k].c); gl.deleteTexture(T.tile[k].d); delete T.tile[k]; } if (!n) return; busy = 1; const k = '' + n[1] + n[2];
  try { const [c, d] = await Promise.all([get('k' + k + '.webp'), getD('d' + k + '.webp')]); T.tile[k] = { c, d, r: n[1], q: n[2], t: S.now }; } catch (e) { console.warn(e); T.tile[k] = {}; } busy = 0; wake(); setTimeout(stream, 60); }
function cam() { const y = S.yaw * RAD, p = S.pit * RAD, sy = Math.sin(y), cy = Math.cos(y), sp = Math.sin(p), cp = Math.cos(p); const r = [cy, 0, -sy], u = [-sp * sy, cp, -sp * cy], f = [sy * cp, sp, cy * cp]; const fy = 1 / Math.tan(S.fov * RAD / 2); return { M: new Float32Array([r[0], u[0], f[0], r[1], u[1], f[1], r[2], u[2], f[2]]), F: [fy * H / W, fy], r, u, f }; }
const dir = (lo, la) => { lo *= RAD; la *= RAD; return [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)]; };
function onScreen(C, lo, la) { const d = dir(lo, la), x = C.r[0] * d[0] + C.r[1] * d[1] + C.r[2] * d[2], y = C.u[0] * d[0] + C.u[1] * d[1] + C.u[2] * d[2], z = C.f[0] * d[0] + C.f[1] * d[1] + C.f[2] * d[2]; return z > .05 ? [x / z * C.F[0] * .5 + .5, y / z * C.F[1] * .5 + .5] : null; }
const sasu = (x, y) => { const C = cam(), a = (x / innerWidth * 2 - 1) / C.F[0], b = (1 - y / innerHeight * 2) / C.F[1], d = [0, 1, 2].map(i => C.f[i] + C.r[i] * a + C.u[i] * b); return [Math.atan2(d[0], d[2]) / RAD, Math.asin(d[1] / Math.hypot(...d)) / RAD]; };
function patch(P, C, b) { gl.uniform4f(P.box, b[0] * RAD, b[1] * RAD, b[2] * RAD, b[3] * RAD); gl.uniformMatrix3fv(P.R, false, C.M); gl.uniform2f(P.F, C.F[0], C.F[1]); }
const seen = (C, b) => { const m = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], d = dir(m[0], m[1]), a = Math.acos(cl(C.f[0] * d[0] + C.f[1] * d[1] + C.f[2] * d[2], -1, 1)) / RAD; return a < S.fov * .5 * Math.hypot(1, W / H) + Math.hypot(b[1] - b[0], b[3] - b[2]) / 2 + 4; };
/* 影の二回目：紫外の層だけを暗くする（しないと、紫外の見える目で影が光る） */
const kage2 = u => { gl.uniform1i(u.shd, 2); gl.colorMask(true, false, false, false); draw(G12); gl.colorMask(true, true, true, true); };
function scene(C, t) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND);
  let u = PK.use(); gl.uniform1f(u.t, t); gl.uniform1f(u.mv, still ? 0 : 1); bind(2, T.m, u.M);
  bind(0, T.base, u.C); bind(1, T.d, u.D); for (let i = 0; i < 4; i++) { const b = [-180 + i * 90, -90 + i * 90, -90, 90]; if (!seen(C, [b[0], b[1], -45, 45])) continue; gl.uniform4f(u.pk, i / 4, 0, .25, 1); gl.uniform4f(u.ck, i / 4, 0, .25, 1); patch(u, C, b); draw(G48); }
  gl.uniform4f(u.ck, 0, 0, 1, 1);
  for (const k in T.tile) { const q = T.tile[k]; if (!q.c) continue; const b = [-180 + q.q * 90, -90 + q.q * 90, q.r ? -90 : 0, q.r ? 0 : 90]; if (!seen(C, b)) continue; bind(0, q.c, u.C); bind(1, q.d, u.D); gl.uniform4f(u.pk, q.q / 4, q.r / 2, .25, .5); patch(u, C, b); draw(G48); }
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
  if (!S.kame && seen(C, [-155, -98, -40, -4])) { u = PN.use(); gl.uniform1f(u.t, still ? 3 : t); gl.uniform4fv(u.q, ASHI); gl.uniform1f(u.gs, mob() ? 1.2 : 1); gl.uniformMatrix3fv(u.R, false, C.M); gl.uniform2f(u.F, C.F[0], C.F[1]); gl.blendEquationSeparate(gl.MAX, gl.FUNC_ADD); gl.bindVertexArray(QUAD.o); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, ASHI.length / 4); gl.blendEquation(gl.FUNC_ADD); }   /* 足あとのにおい：重なっても、濃いほうだけ */
  if (AO && !S.kame) AO.draw(C, t);   /* こびっとは、手前の花の茎より奥 */
  u = PH.use(); gl.uniform1f(u.t, t); gl.uniform2f(u.px, 1 / W, 1 / H); gl.uniform4fv(u.jl, (S.jl || []).concat([0, 1, 2, 3, 4].map(() => [.5, -9, 0, 0])).slice(0, 5).flat());
  for (const o of LAY) { const al = o.al ? o.al(t) : 1; if (al <= .003 || !seen(C, o.box)) continue; const f = o.fr ? o.fr(t) : [0, 0, 1, 1]; bind(0, o.c, u.C); bind(1, o.d, u.D); gl.uniform4f(u.fr, ...f); gl.uniform1f(u.sw, still ? 0 : o.sw || 0); gl.uniform1f(u.ds, Math.log(o.ds / .3) / 7.1954); gl.uniform1f(u.kd, o.kd || .2); gl.uniform3f(u.jf, 16 / innerWidth, 20 / innerHeight, o.kd >= .8 && !S.snap ? S.sy || 0 : 0); gl.uniform1f(u.al, al); gl.uniform1i(u.shd, o.shd || 0); patch(u, C, o.box); draw(G12); if (o.shd) kage2(u); } gl.uniform3f(u.jf, 1, 1, 0);
  FLY.forEach(b => b(C, t));
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, GT[i]); gl.generateMipmap(gl.TEXTURE_2D); }
}
let AO = null; const aoi = async () => { const m = await import(BASE + 'kobito.js' + VER); AO = await m.make({ gl, prog, VS_P, COM, PH, get, getD, tex, patch, seen, bind, draw, G12, still, wake, kage2 }); S.aoi = 1; wake(); };   /* 沢の石に立つこびっと（kobito.js） */
const FLY = [];

/* ---------------- 蝶と蜂 ---------------- */
const nz = (t, k) => Math.sin(t * 1.0 + k) * .5 + Math.sin(t * 1.73 + k * 2.1) * .3 + Math.sin(t * 2.91 + k * 3.7) * .2;
const at3 = (lo, la, d) => { const v = dir(lo, la); return [v[0] * d, v[1] * d, v[2] * d]; };
function wings(q) { const v = []; for (const s of [1, -1]) for (const w of q) { const [x0, x1, y0, y1, u0, u1, v0, v1] = w; if (!u1) { if (s < 0) continue; for (const i of [0, 1, 2, 1, 3, 2]) { const q = [[x0, y0, 404 / 1024, 412 / 512], [x1, y0, 404 / 1024, 508 / 512], [x0, y1, 4 / 1024, 412 / 512], [x1, y1, 4 / 1024, 508 / 512]][i]; v.push(...q); } continue; } const c = [[x0, y0, u0, v1], [x1, y0, u1, v1], [x0, y1, u0, v0], [x1, y1, u1, v0]]; for (const i of [0, 1, 2, 1, 3, 2]) v.push(c[i][0] * s, c[i][1], c[i][2], c[i][3]); } return mesh(new Float32Array(v), 4); }
function cho(o) { let a = null; return (C, t) => { if (!o.c) return; const T2 = t * (o.sp || 1) - (o.lag || 0), k = o.ph, J = o.j || 0; const c = o.at, A = o.am; const P1 = tt => [c[0] + A[0] * nz(tt * .55, k) + J * nz(tt * 2.1, k + 20), c[1] + A[1] * nz(tt * .8, k + 4) + J * nz(tt * 2.6, k + 24) + .012 * Math.sin(tt * 9), c[2] + A[2] * nz(tt * .5, k + 9) + J * nz(tt * 1.9, k + 29)];
    const p = P1(T2), q = P1(T2 + .06); let v = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; const n = Math.hypot(v[0], v[2]) || 1; const yaw = Math.atan2(v[0], v[2]); a = a === null ? yaw : a + (((yaw - a) % 6.2832 + 9.4248) % 6.2832 - 3.1416) * .08;
    const up = .42, cs = Math.cos(a), sn = Math.sin(a), cu = Math.cos(up), su = Math.sin(up); const Z = [sn * cu, su, cs * cu], pl = Math.hypot(...p); let Y = [-sn * su, cu, -cs * su].map((v, i) => v - .62 * p[i] / pl); const yz = Y[0] * Z[0] + Y[1] * Z[1] + Y[2] * Z[2]; Y = Y.map((v, i) => v - yz * Z[i]); const yl = Math.hypot(...Y); Y = Y.map(v => v / yl); const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]];   /* 体を少し見る人のほうへ傾ける（翅の面が見える） */
    const gl0 = Math.sin(t * .9 + k * 5) > .86 ? .25 : 1; const fl = .42 + 1.02 * Math.sin(t * 6.2832 * o.hz * (still ? .15 : 1) + k) * gl0; const d = Math.hypot(...p); const u = PB.use(); if (!seen(C, [Math.atan2(p[0], p[2]) / RAD - 3, Math.atan2(p[0], p[2]) / RAD + 3, Math.asin(p[1] / d) / RAD - 3, Math.asin(p[1] / d) / RAD + 3])) return; bind(0, o.c, u.C); bind(1, o.u, u.U); gl.uniform3f(u.pos, ...p); gl.uniformMatrix3fv(u.A, false, new Float32Array([...X, ...Y, ...Z])); gl.uniformMatrix3fv(u.R, false, C.M); gl.uniform2f(u.F, C.F[0], C.F[1]); gl.uniform1f(u.fl, fl); gl.uniform1f(u.sc, o.sc); gl.uniform1f(u.ds, Math.log(d / .3) / 7.1954); gl.uniform1f(u.uvk, o.uvk); draw(o.mesh); o.now = p; }; }

/* 翅の形（単位 cm）：[外0, 外1, 前0, 前1, 絵の左, 絵の右, 絵の上, 絵の下] */
const AGEHA = [[0, 3.55, -3.15, -.02, .5, .5 + 457 / 1024, 0, 403 / 512], [0, 3.98, -.08, 3.08, 0, .5, 0, 404 / 512], [-.30, .30, -1.75, 1.15, 0, 0, 0, 0]];
const SHIRO = [[-.177, 2.668, -1.867, .372, .5, 1, 0, 403 / 512], [-.033, 2.811, .061, 2.306, 0, .5, 0, 404 / 512], [-.17, .17, -1.18, .62, 0, 0, 0, 0]];
function bee(o) { return (C, t) => { if (!T.bee) return; const k = o.ph, s = t * .8 + k * 7; const c = ((s % 11) + 11) % 11, st = c < 6 ? 1 : 0, j = Math.floor(s / 11) % o.at.length, a = o.at[j], b = o.at[(j + 1) % o.at.length], e = ease(cl((c - 6) / 5, 0, 1)); const lo = mix(a[0], b[0], e) + (.35 + (1 - st) * 1.6) * nz(t * 1.6, k), la = mix(a[1], b[1], e) + (.25 + (1 - st) * 1.5) * nz(t * 2.1, k + 3) + Math.sin(e * 3.14159) * 2.2, d = mix(a[2], b[2], e); const z = .42 * 1.3 / d * 1.05; if (!seen(C, [lo - 1, lo + 1, la - 1, la + 1])) return; const u = PH.use(); gl.uniform1f(u.t, t); bind(0, T.bee, u.C); bind(1, T.beed, u.D); const f = (Math.floor(t * 1.3 + k * 3) + (k * 5 | 0)) % 4; gl.uniform4f(u.fr, f / 4, (Math.floor(t * 34) & 1) / 2, .25, .5); gl.uniform1f(u.sw, 0); gl.uniform1f(u.ds, Math.log(d / .3) / 7.1954); gl.uniform1f(u.kd, .4); gl.uniform1f(u.al, 1); gl.uniform1i(u.shd, 0); patch(u, C, [lo - z, lo + z, la - z, la + z]); draw(G12); }; }

/* 生き物のコマ：同じ息の輪をくり返し、ときどき顔を上げ、耳を向ける。小鳥は、ぱっと向きを替えて止める */
const cell = (q, c, r) => [q % c / c, Math.floor(q / c) / r, 1 / c, 1 / r];
const SEQ = {
  nz(t) { if (still) return cell(0, 4, 4); const c = (t + 2) % 11, k = Math.floor(c * 11) % 8; let q = k; if (c > 4.4 && c < 7.4) { const d = c - 4.4; q = d < .1 ? 11 : d < .2 ? 12 : d > 2.9 ? 11 : d > 2.8 ? 12 : [13, 14, 13, 13, 15, 13, 14, 15][Math.floor(d * 6) % 8]; } else if (c > 9.2 && c < 10.4) { const d = c - 9.2; q = d < .08 || d > 1.12 ? 8 : d < .16 || d > 1.04 ? 9 : 10; } return cell(q, 4, 4); },
  kt(t) { if (still) return cell(0, 4, 2); const T = [[0, 1.3], [1, .7], [0, .5], [2, .9], [5, 1.1], [0, .9], [4, .6], [6, .18], [0, .8], [3, .7], [7, .22], [0, .12], [7, .22], [0, .12], [7, .26], [0, 1.2], [2, .6], [1, .8]]; let c = t % T.reduce((a, b) => a + b[1], 0), i = 0; while (c > T[i][1]) c -= T[i++][1]; return cell(T[i][0], 4, 2); },
};
/* ---------------- 読みこみ ---------------- */
async function things() { const J = JSON.parse(await (await yomu('oki.json')).text()); if (TORI && J.kt) { J.kt.box = J.kts.box = TORI; J.kt.d = 3.6; J.kts.d = 3.61; } const add = async (k, o) => { const j = J[k]; if (!j) return; const [c, d] = await Promise.all([get(j.f + '.webp', { pre: 1 }), j.shd ? T.m : getD(j.f + 'd.webp')]); LAY.push(Object.assign({ k, c, d, box: j.box, ds: j.d, shd: j.shd, fr: SEQ[k] }, o, j.o || {})); LAY.sort((a, b) => b.ds - a.ds); wake(); }; window.__me.J = J;
  await Promise.all([add('k', { sw: .006, kd: .9 }), add('y', { sw: .010, kd: .8 }), aoi()]).catch(console.warn); fly().catch(console.warn); for (const k in J) if (k !== 'k' && k !== 'y' && !J[k].skip) await add(k, {}).catch(console.warn); }

async function shiro() { const [f, fu, m, mu] = await Promise.all([get('shiro_f.webp', { pre: 1 }), get('shiro_fu.webp'), get('shiro_m.webp', { pre: 1 }), get('shiro_mu.webp')]), g = { mesh: wings(SHIRO), at: at3(mob() ? -111 : -124.5, -11.5, 1.06), am: [mob() ? .13 : .17, .10, .13], ph: 4.4, sc: .01, uvk: 1, sp: 1.25 }; FLY.push(cho({ ...g, c: f, u: fu, hz: 9.2 }), cho({ ...g, c: m, u: mu, hz: 10.3, lag: .42, j: .035 })); wake(); }
async function fly() { const [b, bd, a, au] = await Promise.all([get('bee.webp', { pre: 1 }), getD('beed.webp'), get('ageha.webp', { pre: 1 }), get('agehau.webp')]); T.bee = b; T.beed = bd; const A = { c: a, u: au, mesh: wings(AGEHA), at: at3(-139.5, -4.5, 1.40), am: [.17, .11, .15], ph: 1.3, hz: 6.2, sc: .01, uvk: 1, sp: 1.1 }; FLY.push(cho(A)); shiro().catch(console.warn);
  for (let i = 0; i < 3; i++) FLY.push(bee({ ph: i * 1.7 + .4, at: [[[-124.2, -26.6, 1.42], [-117.4, -28.4, 1.40], [-120.6, -31.6, 1.40]], [[-137.8, -8.6, 1.40], [-145.5, -10.2, 1.42], [-143.8, -2.2, 1.45]], [[-118.2, -27.0, 1.40], [-137.0, -7.6, 1.42]]][i] })); wake(); }

/* ---------------- うごき ---------------- */
const E = i => { const e = EYES[i]; return mob() ? e.m : e.p; };
function look(v, ms) { S.go = { a: [S.yaw, S.pit, S.fov], b: v.slice(), t0: performance.now(), ms: still ? 1 : ms }; wake(); }
export function setEye(i, o = {}) { if (i === S.cur && !o.first) return; if (o.first) { S.cur = S.from = i; S.t = 1; [S.yaw, S.pit, S.fov] = E(i); } else { S.from = S.hold > .5 ? 0 : S.cur; S.ka = S.kb ?? 1; S.cur = i; S.t = 0; S.t0 = performance.now(); S.cx = o.x ?? .5; S.cy = o.y ?? .12; S.hold = 0; clearTimeout(S.lk); S.lk = setTimeout(() => { if (!S.mite && performance.now() - S.touched > 1400) look(E(i), 1700); }, 950); }
  S.call = performance.now(); S.tried && S.tried.add(i); S.O && S.O.eye(EYES[i].id); document.querySelectorAll('#eyes button').forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; b.classList.toggle('saso', !!o.first && !i && k === 1); }); $('eyes').classList.toggle('hj', !!o.first && !i); say(i, o.first); try { const u = new URL(location); u.searchParams.set('eye', EYES[i].id); if (!o.first) history.replaceState(null, '', u); } catch (e) { } document.dispatchEvent(new CustomEvent('me:eye', { detail: EYES[i].id })); wake(); }
/* ひとの目に戻ったときの一行：見えなくなった物が、まだそこにあること */
const MODORI = { hachi: '花の先は、いまも紫外の光を返している。人の目が、受けとらないだけ。', chou: '白い蝶が、また同じ二匹にもどった。光っていたのは、どちらだろう。', tori: '葉が、また緑のかたまりにもどった。四つ目の色は、受けとれない。', inu: '足あとは、もう見えない。においは、まだそこにある。', hebi: '温かさは、もう見えない。ネズミは、まだそこにいる。', koumori: '声を出さなくても、見える。光が、はね返ってきている。', mimizu: '色と形が、もどってきた。足の下では、いまも明るいか暗いかだけ。', camera: '日なたも、日かげも見える。人の目は、所ごとに明るさを合わせている。', netsu: '色がもどり、温かさは見えなくなった。手でさわれば、分かる。', kikai: '名前のない物が、もどってきた。ずっと、そこにあった。' };
let sT = 0; function say(i, first) { const e = $('say'); clearTimeout(sT); e.classList.remove('on', 'toi'); const cut = s => EN ? s : s.replace(/([^、。]+[、。])/g, '<span>$1</span>'), invite = first && !i, hint = i && (S.hint = (S.hint || 0) + 1) < 2; sT = setTimeout(() => { e.innerHTML = S.kame ? '<b>' + EYES[i].n + '</b>' + cut(S.ask[EYES[i].id] || '') : invite ? cut(L ? L.invite : 'この橙の花は、蜂にはどう見えるだろう。下のミツバチを、押してみる。') : '<b>' + EYES[i].n + '</b>' + cut(!i && S.from && (EN ? EN.MODORI : MODORI)[EYES[S.from].id] || S.tried.has(IX[EYES[i].a3]) && EYES[i].s3 || EYES[i].s) + (hint ? '<small>' + (L ? L.hint : '景色を押しているあいだは、ひとの目。') + '</small>' : ''); e.classList.remove('nashi'); if (mob() && !S.kame) e.classList.toggle('nashi', e.offsetHeight > 92); e.classList.add('on'); S.tz = 0; const s2 = !S.kame && (EYES[i].s2 || i && EYES[i].s3 && S.tried.has(IX[EYES[i].a3]) && EYES[i].s), kie = ms => { sT = setTimeout(() => e.classList.remove('on'), ms); }; if (s2) sT = setTimeout(() => { e.classList.remove('on'); sT = setTimeout(() => { e.innerHTML = '<b>' + EYES[i].n + '</b>' + cut(s2); e.classList.remove('nashi'); e.classList.add('on'); S.tz = 0; kie(8000); }, 480); }, hint ? 7600 : 6200); else kie(hint ? 11000 : 9500);   /* スマホで 4 行になるときだけ、名前の行をやめる（名前は、押した丸の下に出ている） */ }, first ? 300 : !i && S.from && !S.kame ? 1150 : 620); }   /* はずしたときは、残像が消えてから言葉を出す */
const tell = (h, f) => { const e = $('say'); clearTimeout(sT); e.classList.remove('toi'); e.innerHTML = h; e.classList.add('on'); S.tz = 0; f && f(e); sT = setTimeout(() => e.classList.remove('on'), 14000); };
/* 外へつなぐ問い：三つより多くの目を試して手を止めた人に、一度だけ */
S.ui = 1; S.tried = new Set(); const toi = () => { const e = $('say'); clearTimeout(sT); e.classList.remove('on'); sT = setTimeout(() => { const k = EYES[S.cur].id, b = k === 'inu' ? 2 : k === 'hachi' || k === 'chou' ? 1 : 0; e.innerHTML = L ? L.toi[b] : ['画面を下ろして、近くの葉を一枚。表と裏で、色はどうちがうだろう。', '画面を下ろして、近くの花を一つ。まん中と先は、同じ色だろうか。', '画面を下ろして、いま来た道を見る。いちばん先に通ったのは、だれだろう。'][b].replace(/([^、。]+[、。])/g, '<span>$1</span>'); e.classList.add('on', 'toi'); S.tz = 0; }, 700); }; window.__me.toi = toi;
let raf = 0, last = 0, odd = 0; function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }
function tick(n) { raf = 0; const dt = Math.min(.05, (n - last) / 1000); last = n; S.now += dt; const t = S.now, act = S.go || S.t < 1 || S.kb < 1 || S.nk > 0 || S.drag || S.v || n - S.touched < 2500;
  if (act && !S.lite) { S.sl = (S.sl || 0) * .97 + (dt > .032 ? .03 : 0); if (S.sl > .7) { S.lite = 1; size(); } }   /* 遅い端末では、細かさを落として動きを保つ */
  if (!act && (odd ^= 1) && !Q.get('shot')) return wake();
  if (S.go) { const g = S.go, k = cl((n - g.t0) / g.ms, 0, 1), e = ease(k), dy = ((g.b[0] - g.a[0]) % 360 + 540) % 360 - 180; S.yaw = g.a[0] + dy * e; S.pit = mix(g.a[1], g.b[1], e); S.fov = mix(g.a[2], g.b[2], e); if (k >= 1) S.go = null; }
  if (S.v && !S.drag) { S.yaw += S.v[0] * dt; S.pit = cl(S.pit + S.v[1] * dt, -72, 62); const f = Math.exp(-dt * 4.5); S.v[0] *= f; S.v[1] *= f; if (Math.hypot(...S.v) < .4) S.v = null; }
  if (S.t < 1) S.t = cl((n - S.t0) / (still ? 200 : 900), 0, 1);
  /* 開き：輪が通ったあと 1.6 秒で、大事な物だけが立ち上がる。はずしたあとは、その所だけが、透けた残像になって、ひと呼吸で消える */
  { const a = S.t0 ? (n - S.t0) / 1000 : 99; S.kb = still ? 1 : ease(cl((a - .35) / 1.4, 0, 1)); if (!S.holdT) S.hs = 0; else S.hs ||= n; S.nk = still ? 0 : S.hs ? .58 * (1 - ease(cl(((n - S.hs) / 1000 - .15) / 1.1, 0, 1))) : S.cur || !S.from ? 0 : .58 * (1 - ease(cl((a - .2) / 1.1, 0, 1))); }
  S.hold += ((S.holdT ? 1 : 0) - S.hold) * Math.min(1, dt * 14); if (S.hold < .003) S.hold = 0;
  S.dim = (S.dim || 0) + ((S.panel ? 1 : 0) - (S.dim || 0)) * Math.min(1, dt * 12);
  const q = n - Math.max(S.touched, S.call, S.seenAt || 0), id = !S.panel && mn.hidden && q > 12000 && !Q.get('shot'); if (id !== !!S.idle) { S.idle = id; document.body.classList.toggle('idle', id); if (id && !S.asked && S.tried.size > 2) { S.asked = 1; toi(); } } S.ui += ((S.holdT || S.idle || Q.get('shot') === '2' || !mn.hidden && innerHeight <= 520 && innerWidth > innerHeight ? 0 : 1) - S.ui) * Math.min(1, dt * (S.holdT || S.idle ? 9 : 22));
  { const on = !S.holdT && !S.panel && $('say').classList.contains('on'), g = on ? (S.tz ||= (S.jt = jiku() || S.jt, obi())) : S.mado || .2, k = Math.min(1, dt * 7); S.bh = S.bh ? mix(S.bh, g, k) : g; S.sy = mix(S.sy || 0, on ? 1 : 0, k); S.bs = Math.max(S.ui, S.sy); if (S.jt) S.jb = S.jb && S.sy > .03 ? S.jb.map((v, i) => mix(v, S.jt[i], k)) : S.jt; }   /* 帯は、字のあるあいだだけ字の高さまで。問いだけが残るときも、その後ろをやわらげる */
  const br = still ? 0 : 1, C = cam0(t, br); S.kame ? KM.draw() : scene(C, t); out(C, t, n); boxes(C); hanasu(C, t); if (S.snap) { const f = S.snap; S.snap = null; f(); } if ((S.k = (S.k || 0) + 1) % 40 === 0) stream(); wake(); }
function cam0(t, br) { const y = S.yaw, p = S.pit; S.yaw += br * (.10 * Math.sin(t * .31) + .05 * Math.sin(t * .83)); S.pit += br * .07 * Math.sin(t * .47 + 1); const C = cam(); S.yaw = y; S.pit = p; return C; }
/* こびっとのことば：下の一行が消えたあとに、頭の上から細い線を上げて、短くひとこと。触れると、すぐに話す */
const KOTO = { hito: '目を替えると、わたしも変わる。', hachi: '葉っぱの緑が、どこかへ行ってしまった。', chou: '白い二匹は、おたがいがどう見えているのだろう。', tori: '葉が一枚ずつ、前と後ろに分かれた。', inu: 'だれかが、ここを通っていった。', hebi: 'わたしは、石と同じ温かさ。見つからない。', koumori: 'わたしに当たった声も、帰っていく。', camera: '白く抜けた所にも、枝はある。', netsu: '小鳥の胸が、いちばん明るい。', kikai: '「人形」と、書かれてしまった。' };
S.kt = 0; S.ks = {}; const dare = C => { let b = null; for (const h of AO.hito) { const p = onScreen(C, ...h.atama); if (p && p[0] > .06 && p[0] < .94 && p[1] > .3 && p[1] < .86) { b = p; if (S.kt <= S.now || S.kd === h || !S.kd) S.kd = h; if (S.kd === h) break; b = null; } } if (b) AO.dare(S.kd); return b; };   /* 話すのは、いま画面にいる、いちばん手前の一人。話しているあいだは替わらない */
 function hanasu(C, t) { if (!AO) return; const k = EYES[S.cur].id, x = (EN ? EN.KOTO : KOTO)[k], on = $('say').classList.contains('on'), q = !S.kame && !S.panel && !S.holdT && mn.hidden && x && S.t >= 1 && dare(C); if (S.ki !== S.cur) { S.ki = S.cur; S.kt = 0; } if (!on && q && !S.ks[k] && !S.kt && performance.now() - Math.max(S.t0 || 0, t0) > 3000) S.kt = t + 7; if (S.kt > t && !on) S.ks[k] = 1;
  const y = q && S.kt > t && !on; AO.koto(q ? q[0] * innerWidth : -99, q ? (1 - q[1]) * innerHeight : 0, y ? x : '', ''); }
let BX = [];
function out(C, t, n) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); const u = PE.use(); for (let i = 0; i < 3; i++) bind(i, GT[i], u['G' + i]); gl.uniform2f(u.px, 1 / W, 1 / H); gl.uniform1f(u.t, t); gl.uniform1f(u.hr, 14); gl.uniform1f(u.uh, 58 / innerHeight); const la = Math.log2(dpr); gl.uniform1f(u.ulo, la - (mob() ? .5 : 0)); gl.uniform1f(u.ul0, 0); gl.uniform1f(u.asp, W / H); gl.uniform1f(u.dim, S.dim < .01 ? 0 : S.dim);
  const ec = ((n - S.call) / 1000) % 2.1; if (S.O && S.oto) { if (S.cur === IX.koumori && !S.holdT && ec < (S.ec0 || 0)) S.O.koe(); if (!!S.holdT !== !!S.oh) S.O.eye((S.oh = !!S.holdT) ? 'hito' : EYES[S.cur].id); S.O.muki(S.yaw); } S.ec0 = ec; gl.uniform1f(u.echo, ec * 13 + .3); gl.uniform4fv(u.bx, BX.flat().concat(new Array(32).fill(0)).slice(0, 32)); gl.uniform1i(u.nb, BX.length);
  let A = S.from, B = S.cur, r = 0; const far = Math.hypot(Math.max(S.cx, 1 - S.cx) * W / H, Math.max(S.cy, 1 - S.cy)) + .1; if (S.hold > 0) { A = S.cur; B = 0; r = S.hold >= .985 ? 9 : ease(S.hold) * far; gl.uniform3f(u.wp, S.hx, S.hy, r); } else { r = S.t >= 1 ? 9 : (S.t * S.t * .45 + S.t * .55) * (far + .1) - .05; gl.uniform3f(u.wp, S.cx, S.cy, r); }
  gl.uniform1f(u.ato, S.tried.has(IX.inu) ? S.cur === IX.hebi ? S.kb ?? 1 : S.ka ?? 1 : 0); gl.uniform3f(u.hk, S.hold > 0 ? S.kb : S.ka ?? 1, S.kb ?? 1, S.hold > 0 && !S.holdT ? 0 : S.nk || 0); gl.uniform1i(u.A, A); gl.uniform1i(u.B, B); gl.uniform1f(u.disc, 0); if (S.snap) S.ui = S.bs = 0; gl.uniform3f(u.tz, S.bh || .2, S.bs || 0, S.ui); gl.uniform4f(u.tb, ...(S.jb || [.5, -9, 0, 0])); gl.uniform4f(u.tf, Math.max(64, innerWidth * .16) / innerWidth, 34 / innerHeight, S.snap || !S.jb ? 0 : S.sy || 0, S.mado || .2); draw(QUAD);
  if (S.dim > .5 || S.ui < .01) return; gl.uniform1f(u.da, S.ui); gl.uniform1f(u.ato, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); const kw = S.wn ? 1 - Math.exp(-Math.min(200, n - S.wn) / 95) : 1; S.wn = n; for (const [k, L] of [['foc', MITAI], ['fow', ATA]]) { const f = focus(C, L); for (let j = 0; j < 3; j++) S[k][j] += ((f[j] ?? 1) - S[k][j]) * kw; }
  DR.forEach((d, i) => { if (!d[2]) return; const at = i === IX.hebi || i === IX.netsu, F = at ? S.fow : S.foc, R = d[2] * dpr / 2, reg = (mob() ? 62 : 78) * (at ? .62 : 1) * F[2] * dpr; gl.viewport(Math.round(d[0] * dpr), Math.round(H - (d[1] + d[2]) * dpr), Math.round(2 * R), Math.round(2 * R)); const l = Math.log2(Math.max(1, reg / R)); gl.uniform1f(u.ulo, la + l * .72); gl.uniform1f(u.ul0, l); i === IX.mimizu ? gl.uniform4f(u.rg, .5, .56, .46, .40) : gl.uniform4f(u.rg, cl(F[0], reg / W, 1 - reg / W), cl(F[1], reg / H, 1 - reg / H), reg / W, reg / H); gl.uniform1f(u.disc, 2.2 / R); gl.uniform1i(u.A, i); draw(QUAD); }); gl.disable(gl.BLEND); }
/* 小窓がのぞく所：指している所。なければ、いま画面にある、見くらべたい物 */
const TORI = [-104.004, -100.691, -28.623, -25.911];   /* 小鳥は、道の手前の石の上にとまる（同じ大きさ・遠いぶん小さく）。足あとから離すと、マムシの目では、足あとの先の一匹だけが温かい */
const MITAI = [[-119.5, -27, .05], [-141, -6], [-150.5, -36], [-94.6, -16.6]], ATA = [TORI ? [-102.3, -27.1, 0, .56] : [-129.7, -29.5, 0, .5], [-150.5, -36.5]];   /* 小さな窓は、目を替えたときの差がいちばん分かる橙の花を、少しひいきする。温かい物：小鳥・ネズミ（3 つ目＝ひいき、4 つ目＝窓に入れる広さ） */
function focus(C, M = MITAI) { if (S.ptr && performance.now() - S.ptrT < 6000) return S.ptr; if (S.kame) return [.5, .55]; let b = null, m = 9; for (const q of M) { const p = onScreen(C, q[0], q[1]); if (!p) continue; const d = Math.hypot((p[0] - .5) * W / H, p[1] - .52) - (q[2] || 0); if (p[0] > .08 && p[0] < .92 && p[1] > .2 && p[1] < .92 && d < m) { m = d; b = [p[0], p[1], q[3]]; } } return b || [.5, .52]; }
/* 機械の目：名前と確からしさ（模式） */
const NA = [['花', .94, [-126, -114, -37, -23]], ['花', .97, [-150, -132, -16, 1]], ['岩', .88, [-141, -115, -49, -29.5]], ['岩', .91, [-163, -145, -33.8, -20.5]], ['木', .96, [-181, -160, -30, 34]], ['道', .83, [-110, -92, -19.5, -11.8]], ['人形', .46, [-100.4, -91.6, -20.4, -7.6]], ['鳥', .71, TORI ? [-103.8, -100.9, -28.8, -25.9] : [-131.3, -127.9, -31.6, -27.9]]];
function boxes(C) { const on = S.cur === IX.kikai && !S.holdT && !S.panel && mn.hidden, el = $('tag'); BX = []; el.hidden = !on; for (let i = 0; i < NA.length; i++) { const b = NA[i][2], ps = [[b[0], b[2]], [b[1], b[2]], [b[0], b[3]], [b[1], b[3]]].map(q => onScreen(C, q[0], q[1])); let e = el.children[i]; if (!e) { e = document.createElement('p'); e.innerHTML = '<span>' + (EN ? EN.TAG[NA[i][0]] : NA[i][0]) + '<small>' + NA[i][1].toFixed(2) + '</small></span>'; el.append(e); } if (ps.some(q => !q)) { e.hidden = true; continue; } const x0 = Math.min(...ps.map(q => q[0])), x1 = Math.max(...ps.map(q => q[0])), y0 = Math.max(Math.min(...ps.map(q => q[1])), S.obi || 0), y1 = Math.max(...ps.map(q => q[1])); const UE = 1 - 84 / innerHeight;   /* 札は、上の字より下に。画面の端で大きく切れる物には、付けない */
    if (Math.min(x1, 1) - Math.max(x0, 0) < (x1 - x0) * .3) { e.hidden = true; continue; }
    BX.push([x0, y0, x1, Math.min(y1, UE)]); if (!on) continue; e.hidden = x1 < .02 || x0 > .98 || y1 < y0 + .03 || y0 > UE - .02; const w = innerWidth, h = innerHeight; e.style.cssText = `left:${Math.max(x0, .004) * w}px;top:${(1 - Math.min(y1, UE)) * h}px;width:${(Math.min(x1, .996) - Math.max(x0, .004)) * w}px;height:${(Math.min(y1, UE) - Math.max(y0, .004)) * h}px`; e.className = NA[i][0] === '鳥' ? 'mg st' : x0 > 1 - 88 / w ? 'mg' : ''; } }

/* ---------------- 手 ---------------- */
let P0 = null; const PT = new Map(); let pinch = 0;
cv.addEventListener('pointerdown', e => { if (S.panel) return; cv.setPointerCapture(e.pointerId); PT.set(e.pointerId, [e.clientX, e.clientY]); S.touched = performance.now(); S.go = null; clearTimeout(S.lk); S.v = null; if (PT.size === 2) { const a = [...PT.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); S.holdT = 0; clearTimeout(S.hd); return; } P0 = [e.clientX, e.clientY, S.yaw, S.pit, performance.now(), e.clientX, e.clientY]; S.drag = 0; S.hx = e.clientX / innerWidth; S.hy = 1 - e.clientY / innerHeight; S.ptr = [S.hx, S.hy]; S.ptrT = performance.now(); clearTimeout(S.hd); S.hd = setTimeout(() => { if (P0 && !S.drag && S.cur) { S.holdT = 1; document.body.classList.add('hold'); wake(); } }, 170); wake(); });
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) { S.ptr = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; S.ptrT = performance.now(); return; } if (!PT.has(e.pointerId)) return; PT.set(e.pointerId, [e.clientX, e.clientY]); if (PT.size === 2) { const a = [...PT.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); S.fov = cl(S.fov * pinch / d, 22, 96); pinch = d; S.touched = performance.now(); return; } if (!P0) return; const dx = e.clientX - P0[0], dy = e.clientY - P0[1]; if (!S.drag && !S.kame && Math.hypot(dx, dy) > 7) { S.drag = 1; S.mite = 0; if (!S.holdT) clearTimeout(S.hd); } if (S.drag) { const k = S.fov / innerHeight, c = Math.max(.35, Math.cos(S.pit * RAD)); const ny = P0[2] - dx * k / c, np = cl(P0[3] + dy * k, -72, 62), dt = Math.max(8, performance.now() - P0[4]) / 1000; S.vv = [(ny - S.yaw) / dt * .5 + (S.vv ? S.vv[0] * .5 : 0), (np - S.pit) / dt * .5 + (S.vv ? S.vv[1] * .5 : 0)]; S.yaw = ny; S.pit = np; P0[4] = performance.now(); S.touched = P0[4]; wake(); } });
const kao = (x, y) => { if (!AO || S.kame || S.cur === IX.mimizu) return; const q = sasu(x, y), h = AO.hito.find(h => q[0] > h.box[0] && q[0] < h.box[1] && q[1] > h.box[2] && q[1] < h.box[3]); if (!h) return; S.kd = h; AO.dare(h); AO.unazuku(S.now); S.mite = 1; look([h.lo + (mob() ? 0 : 2), h.la + (h.d < 4 ? 5 : 3.5), Math.min(S.fov, (mob() ? 44 : 32) * (h.d < 4 ? 1.35 : 1))], 1400); clearTimeout(sT); $('say').classList.remove('on'); S.kt = S.now + 7; S.ki = S.cur; };
const up = e => { if (P0 && !S.drag && !S.holdT && e.type === 'pointerup') kao(P0[0], P0[1]); PT.delete(e.pointerId); if (S.drag && S.vv && !S.holdT && performance.now() - (P0 ? P0[4] : 0) < 60) S.v = S.vv.map(v => cl(v, -160, 160)); if (P0 && !S.drag && !S.holdT && S.cur === IX.koumori) S.call = performance.now(); S.vv = null; P0 = null; S.drag = 0; S.holdT = 0; clearTimeout(S.hd); document.body.classList.remove('hold'); S.touched = performance.now(); wake(); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); S.go = null; S.fov = cl(S.fov * Math.exp(e.deltaY * .0012), 22, 96); S.touched = performance.now(); wake(); }, { passive: false });
cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (k) { e.preventDefault(); look([S.yaw + k[0], cl(S.pit + k[1], -72, 62), S.fov], 220); S.touched = performance.now(); } if (e.key === ' ' && !e.repeat) { e.preventDefault(); S.hx = .5; S.hy = .5; S.holdT = 1; wake(); } }); cv.addEventListener('keyup', e => { if (e.key === ' ') { S.holdT = 0; wake(); } });
const bar = $('eyes'); bar.innerHTML = EYES.map((e, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}"><i></i><span>${e.n}</span></button>`).join('');
bar.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { b.dataset.p = 1; pick(b); } }); bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.dataset.p) pick(b); if (b) delete b.dataset.p; });
function pick(b) { const r = b.firstElementChild.getBoundingClientRect(); S.touched = 0; setEye(+b.dataset.i, { x: (r.left + r.width / 2) / innerWidth, y: 1 - (r.top + r.height / 2) / innerHeight }); }
bar.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const b = bar.children[(S.cur + d + EYES.length) % EYES.length]; b.focus(); pick(b); } });
/* カメラの景色で使う（kame.js）。映像は端末の中だけ */
let KM = null; const kame = async () => { if (KM) return KM; const m = await import(BASE + 'kame.js' + VER); S.ask = EN ? EN.ASK : m.ASK; return KM = KM || m.make({ gl, S, EYES, COM, VS_F, prog, draw, QUAD, bind, tex, $, wake, rects, say, tell, setEye, kf: L && L.kame, out: () => [FB, GT, W, H], back() { [S.yaw, S.pit, S.fov] = E(S.cur); rects(); say(S.cur); wake(); } }); };
$('arB').onclick = async () => { mn.hidden = true; mb.setAttribute('aria-expanded', false); if (S.oto) $('otoB').onclick(); (await kame()).start(); };
/* 窓：メニュー・なぜ・この景色について */
const mn = $('menu'), mb = $('menuB'); mb.onclick = () => { mn.hidden = !mn.hidden; mb.setAttribute('aria-expanded', !mn.hidden); if (!mn.hidden && !$('arB').hidden) kame().catch(() => { }); }; addEventListener('pointerdown', e => { if (!mn.hidden && !e.target.closest('#menu,#menuB')) { mn.hidden = true; mb.setAttribute('aria-expanded', false); } }, true);
function panel(id) { document.querySelectorAll('.pan').forEach(p => p.hidden = p.id !== id); S.panel = id || null; mn.hidden = true; mb.setAttribute('aria-expanded', false); document.body.classList.toggle('panel', !!id); if (id) $(id).querySelector('.x').focus({ preventScroll: true }); else cv.focus({ preventScroll: true }); wake(); }
document.querySelectorAll('.pan .x').forEach(b => b.onclick = () => panel()); addEventListener('keydown', e => { if (e.key === 'Escape' && S.panel) panel(); });
$('whyB').onclick = async () => { const w = await import(BASE + 'why.js' + VER); $('whyIn').innerHTML = EN ? EN.html(EYES[S.cur], w.WHY) : w.html(EYES[S.cur]); panel('why'); }; $('aboutB').onclick = () => panel('about');
/* 音：押したときだけ（oto.js） */
$('otoB').onclick = async () => { mn.hidden = true; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; S.ac = S.ac || new C(); S.ac.resume(); S.oto = !S.oto; $('otoB').textContent = S.oto ? (L ? L.off : '音をとめる') : (L ? L.on : '音を出す'); if (!S.O) S.O = (await import(BASE + 'oto.js' + VER)).make(S.ac, BASE); S.O.eye(EYES[S.cur].id); S.O.on(S.oto); wake(); };
/* 地図：どこからでも、胡蝶島の地図を開いて移れる（/x/58/back.js） */
$('mapB').onclick = () => { mn.hidden = true; const go = () => { const b = document.getElementById('qwMapB'); b && b.click(); }; if (document.getElementById('qwMapB')) return go(); const s = document.createElement('script'); s.src = '/x/58/back.js'; s.onload = () => setTimeout(go, 30); document.head.append(s); };
/* 一枚にのこす：いま見ている景色を、手もとに画として */
$('saveB').onclick = () => { mn.hidden = true; S.snap = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); g.drawImage(cv, 0, 0); const p = Math.round(Math.min(W, H) * .036); g.font = `600 ${p}px "Shippori Mincho","Hiragino Mincho ProN",serif`; g.fillStyle = '#fffdf4'; g.shadowColor = 'rgba(6,9,5,.9)'; g.shadowBlur = p * .5; g.fillText(EYES[S.cur].n + (L ? '' : 'の目'), p, H - p * 1.1); const m = L ? L.na : 'mitsulab いきものメガネ'; g.font = `500 ${Math.round(p * .62)}px "Hiragino Sans",sans-serif`; g.fillText(m, W - p - g.measureText(m).width, H - p * 1.1); k.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ikimono-megane-' + EYES[S.cur].id + '.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/jpeg', .92); }; const ui = S.ui; S.ui = 0; wake(); setTimeout(() => { S.ui = ui; }, 60); };
addEventListener('pointermove', () => { if (S.idle) { S.seenAt = performance.now(); wake(); } }); addEventListener('pointerdown', () => { S.seenAt = performance.now(); }, true); addEventListener('keydown', () => { S.seenAt = performance.now(); }, true);
addEventListener('resize', () => { size(); wake(); }); document.addEventListener('visibilitychange', () => { last = performance.now(); if (S.ac) document.hidden ? S.ac.suspend() : S.oto && S.ac.resume(); wake(); });
document.fonts && document.fonts.ready.then(rects);
/* 端末の都合で描く面が失われたら、もどったときに、同じ目でひらき直す（スマホで、しばらく裏にあったとき） */
const hirakinaosu = () => { if (performance.now() > 8000) location.reload(); }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); S.lost = 1; }); cv.addEventListener('webglcontextrestored', hirakinaosu); document.addEventListener('visibilitychange', () => { if (!document.hidden && S.lost) hirakinaosu(); });

/* 『リードタイム・ゼロ』の旅で来た人にだけ、記録の札（/js/nazo.js） */
window.__um = { chapter: 'umwelt', get lens() { return EYES[S.cur].id; }, setLens(id) { if (id in IX) setEye(IX[id]); } };
let tabi = Q.has('nazo'); try { tabi = tabi || !!JSON.parse(localStorage.getItem('nazo.v1') || '{}').tabi; } catch (e) { } if (tabi) { const s = document.createElement('script'); s.src = '/js/nazo.js?v=1221a'; s.dataset.nazo = 'mori'; document.body.append(s); }
if (!matchMedia('(pointer:coarse)').matches || !navigator.mediaDevices) $('arB').hidden = true;

/* ---------------- はじめ ---------------- */
const first = IX[Q.get('eye')] ?? 0; size(); setEye(first, { first: 1 }); if (Q.get('at')) [S.yaw, S.pit, S.fov] = Q.get('at').split(',').map(Number);
const t0 = performance.now(); Promise.all([get('k.webp').then(t => T.base = t), getD('d.webp').then(t => T.d = t), getD('m.webp').then(t => T.m = t)]).then(() => { S.ready = 1; last = performance.now(); wake(); document.body.classList.add('on'); setTimeout(() => { const m = $('mae'); m && m.remove(); }, 900); S.t1 = performance.now() - t0; stream(); things(); }).catch(e => { console.error(e); document.body.classList.add('ng'); });
