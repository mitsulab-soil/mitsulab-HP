/* © mitsulab. 氷川参道の背景。一つの景色を、人・ミツバチ・コウモリ・計算機の見え方で描き分ける（WebGL2・四角一枚）。見え方はどれも模式。
   画と奥行きは mitsulab が自分の 3D から描いたもの。材料は、距離（対数）・輪郭の線・等距離の線・面の向き・升の縁までの近さ・升ごとの値の六枚。
   升＝景色の面を、世界の座標で覆った六角形。足もとの升からとなりへとなりへ値を渡し、届く順と道筋の太さを、先に計算してある */
(() => {
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes,uPg; uniform vec4 uR,uCam,uGap,uKo; uniform vec3 uMv,uLk,uYo; uniform float uPiv,uT,uW,uB,uEx,uLod,uLe,uPx,uSh,uDay,uN,uCol; uniform int uA,uV; uniform sampler2D sD,sE,sI,sK,sR,sV,sM,sA,sH,sY; out vec4 o;
const vec3 LW=vec3(.2126,.7152,.0722),AO=vec3(.24,.92,.82),KIN=vec3(1.,.80,.46);
/* 画の外へわずかに出た所は、折り返して読む（端に帯を出さない） */
vec2 mi(vec2 p){return clamp(1.-abs(1.-abs(p)),vec2(.0006),vec2(.9994));}
float zof(float l){return 2.*exp2(l*8.22881869);}
float D(vec2 p){return textureLod(sD,mi(p),0.).r;}
/* 文字のある所の地図（ページ全体）。0＝何もない、1＝文字のそば */
float moji(vec2 p){return textureLod(sM,vec2(p.x/uRes.x,(p.y+uPg.x)/uPg.y),0.).r;}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 oetf(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
vec2 uvOf(vec2 a){return vec2(a.x*uCam.x/uCam.w+uCam.y,uCam.z-a.y*uCam.x);}
vec2 rayOf(vec2 u){return vec2((u.x-uCam.y)*uCam.w,uCam.z-u.y)/uCam.x;}
vec3 look(vec2 u,float d){vec3 c=vec3(0.);if(uLk.x>.002)c+=uLk.x*textureLod(sA,u,uLod+d).rgb;if(uLk.y>.002)c+=uLk.y*textureLod(sH,u,uLod+d).rgb;if(uLk.z>.002)c+=uLk.z*textureLod(sY,u,uLod+d).rgb;return c;}
vec3 day(vec2 u,float d){return mix(textureLod(sA,u,uLod+d).rgb,textureLod(sH,u,uLod+d).rgb,uDay);}
/* 升：縁までの近さ、縁の線、値の届く順、道筋の太さ、明るさ、種類（0 地面・1 空・2 葉・3〜5 立っている物）、文字のそばの静けさ */
float gH=1.,gW=.02,gL=0.,gT=0.,gF=0.,gB=0.,gQ=1.;int gC=0;
void masu(vec2 u){float r=textureLod(sR,mi(u),0.).r;vec2 g=vec2(dFdx(r),-dFdy(r)),z=vec2(textureSize(sV,0));vec3 m=texelFetch(sV,ivec2(mi(u+normalize(g+1e-6)*.8/z)*z),0).rgb;float k=floor(m.g*255.+.5),n=floor(m.b*255.+.5),t=uR.z/z.x,
 h=1.5*pow(1.5,mod(n,16.)*.5),d=r<.6?r*8.3333:5.+(r-.6)*2.5*max(h-5.,0.),b=.30+.36*uPx;   /* d＝縁までの画素、h＝まん中までの画素 */
 gT=m.r;gF=floor(k/36.)/6.;gC=int(mod(k,36.)/6.+.5);gB=floor(n/16.)/15.;gH=min(d/h,1.);gW=1./(h*t);gL=(1.-smoothstep(b-.5,b+.5,d*t))*(1.-smoothstep(.26,.58,gW));}
/* 人 */
vec3 hito(vec2 u){return look(u,0.)*uEx;}
/* ミツバチ：六角の個眼。緑・青・紫外の三つの受け口を、黄緑・青緑・深い青に置きかえた模式。赤は沈む */
vec4 hx(vec2 x){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(x,x-vec2(.5,.8660254))/s.xyxy)+.5;vec4 h=vec4(x-c.xy*s,x-(c.zw*s+vec2(.5,.8660254)));return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,c.zw*s+vec2(.5,.8660254));}
vec3 hachiIro(vec3 c,float sky){float r=c.r-max(c.g,c.b);c=max(c-vec3(.62)*max(r,0.)*smoothstep(.25,.6,r/max(c.r,.001)),min(c,vec3(.012,.015,.020)));
 float l=dot(c,LW);vec3 g=vec3(.50*c.g,.42*c.g+.52*c.b,.16*c.g+.62*c.b);g=mix(vec3(dot(g,vec3(.33))),g,1.3);
 vec3 s=l/(l+.30)*vec3(.024,.112,.205)+vec3(0.,.004,.010);return max(mix(g,s,sky),0.);}
vec3 hachi(vec2 u){float N=uN;vec2 c0=vec2(uCam.y*uCam.w,uCam.z),x=(vec2(u.x*uCam.w,u.y)-c0);float k=1.+.16*dot(x,x);vec4 h=hx(x*k*N);vec2 cx=h.zw/N;for(int i=0;i<3;i++)cx=h.zw/N/(1.+.16*dot(cx,cx));vec2 cu=(cx+c0)/vec2(uCam.w,1.);
 float px=uR.w/N,ld=log2(max(px*.5,1.));vec3 c=day(cu,ld);float sky=smoothstep(.015,.11,c.b-c.r)*smoothstep(-.02,.12,uCam.z-cu.y);c=hachiIro(c,sky);
 vec2 q=abs(h.xy);float ed=.5-max(dot(q,vec2(.5,.8660254)),q.x),aa=1./px;
 float rr=h21(h.zw+3.);c*=.90+.20*rr;c*=(1.10-.42*dot(h.xy,h.xy)*2.)*mix(.58,1.,smoothstep(.0,.08+aa,ed));return c*uEx*1.15;}
/* コウモリ：自分の声が返ってきた所だけ。同じ距離をつなぐ細い線と、物の縁の線で形がわかる */
vec3 koumori(vec2 u,float l){vec2 a=rayOf(u),p=mi(u);float d=zof(l)*sqrt(1.+dot(a,a)),K=textureLod(sK,p,0.).r,e1=textureLod(sE,p,uLe).r,i1=textureLod(sI,p,uLe).r,sky=smoothstep(.95,.985,l),e=0.,f=0.;
 for(int i=0;i<2;i++){float t=mod(uT+float(i)*3.1,6.2),r=1.6+13.*t,w=.35+r*.045,x=(d-r)/w;f+=exp(-x*x);e+=x<0.?exp((d-r)/(2.2+r*.34)):0.;}
 float at=1./(1.+d*.030);e*=at;f*=at;
 float ha=gC==1?.46:gC==2?.40:1.;   /* 枝先と葉のかたまりは、線を控えて静かに */
 return (vec3(.0026,.0066,.0084)+vec3(.50,.84,.82)*(e1*ha*(.05+e*.44+f*2.1)+i1*(.018+e*.36+f*1.8)+(gC>2||gC==0?K*K*(e*.012+f*.045):0.))*(1.-sky*.6)*gQ)*uSh;}
/* 計算機：面を覆う升の一つ一つが、その場の明るさを一つずつ持つ。足もとから枝先へ、枝先から足もとへ、値がとなりへ渡っていく */
vec3 keisanki(vec2 u,float l){float q=1.-(1.-gQ)*1.306,e=smoothstep(.10,.60,textureLod(sE,mi(u),uLe).r),on=gC==1?0.:gC==2?.40:1.,li=gB*gB,a=0.;vec3 ao=mix(AO,vec3(.34,.76,.86),smoothstep(.08,.6,l));
 for(int i=0;i<3;i++){float x=fract(uT*.052+float(i)*.3333)*1.5-.1-gT;a+=smoothstep(0.,.012,x)*exp(-max(x,0.)*15.);}
 float y=gT-1.2+fract(uT*.043+.31)*1.5,b=smoothstep(0.,.012,y)*exp(-max(y,0.)*17.),fl=.08+.92*gF*gF,men=smoothstep(.02,.16,gH);
 vec3 c=mix(vec3(.0022,.0072,.0096),vec3(.0032,.0084,.0130),l);
 vec3 hk=mix(ao,vec3(1.,.84,.56),smoothstep(.62,1.,gB)*.62);   /* 光のあたる升は淡い金、影は青緑 */
 c+=hk*on*(men*li*.034+gL*(.085+.42*li))*q;c+=(ao*a+KIN*b)*fl*on*(gL*1.5+men*.20)*q;
 c+=mix(ao,vec3(.86,1.,.98),.25)*e*mix(.40,.20,smoothstep(.12,.8,l))*mix(1.,q,.7);return c*uSh;}
/* 景色の露出を下げる：一面はわずかに、文字のそばだけは深く。章のあいだの間（uGap）では元の明るさに戻す */
vec2 yomu(vec2 px){float b=.17*uRes.y;
 float g=max(smoothstep(uGap.x,uGap.x+b,px.y)*(1.-smoothstep(uGap.y-b,uGap.y,px.y)),smoothstep(uGap.z,uGap.z+b,px.y)*(1.-smoothstep(uGap.w-b,uGap.w,px.y)));return uCol*vec2(1.-g,moji(px));}
float kotoba(vec2 px){vec2 d=(px-uKo.xy)/vec2(uKo.z+.16*uRes.y,.17*uRes.y);float r=dot(d*d,d*d);return uKo.w*(1.-smoothstep(.0,1.15,sqrt(r)));}
void main(){vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),u0=(px-uR.xy)/uR.zw,q=rayOf(u0),p=q;float z=10.,l=0.;
 for(int i=0;i<4;i++){l=D(uvOf(p));z=zof(l);p=q+(uMv.xy-q*uMv.z)/z-uMv.xy/uPiv;}
 vec2 u=uvOf(p),y=yomu(px);l=D(u);bool nami=uW>0.&&uW<1.;float m=uW<=0.?1.:0.;vec3 hi=vec3(0.);gQ=1.-.62*y.y;if(nami||uA>1||uV>1)masu(u);
 if(nami){ /* 波：値の届いた升から順に、縁が光り、まん中からひらいて、次の見え方に変わる */
  float x=(mix(-.8*uB,1.+1.8*uB,uW)-gT)/uB,k=smoothstep(0.,1.,x),w=min(gW,.3),ed=mix(1.+w,-w,k);m=1.-smoothstep(ed-w*.8,ed+w*.8,gH);
  float en=smoothstep(-.8,.1,x)*(1.-smoothstep(.7,1.8,x)),ri=(1.-smoothstep(w*.4,w*1.6+.02,abs(gH-ed)))*step(.02,k)*step(k,.98);
  hi=(mix(AO,KIN,smoothstep(.1,.9,x)*.7)*gL*.50+KIN*ri*.45)*en*gQ*(.45+.85*gF)*(1.-.88*smoothstep(.03,.12,gW));}
 vec3 c=vec3(0.);   /* 見え方の計算は一か所にまとめる（準備を短くするため） */
 for(int i=0;i<2;i++){float w=i==0?m:1.-m;if(w<=0.)continue;int v=i==0?uA:uV;if(v>3){v=gC==0||gC==5?3:gC==1?1:gC==4?2:0;if(v==0){vec3 s=look(u,0.);if(s.b-s.r>.045&&s.b>.10)v=1;}}   /* 葉のすきまの空は、空の受け持ちに */
  vec3 t;if(v==0)t=hito(u);else if(v==1)t=hachi(u);else if(v==2)t=koumori(u,l);else t=keisanki(u,l);c+=w*t;}
 c+=hi;c*=mix(1.,uYo.x,y.x)*mix(1.,uYo.y,y.y);c*=mix(1.,1./(1.+dot(c,LW)*uYo.z),y.y);float kt=kotoba(px);c*=mix(1.,.60,kt);c*=mix(1.,1./(1.+dot(c,LW)*2.4),kt);
 c=oetf(c);o=vec4(c+(h21(px+fract(uT)*61.)-.5)/255.,1.);}`;

const KEY = 'DEIKRVMAHY';   /* D＝距離、E＝輪郭、I＝等距離、K＝面の向き、R＝升の縁までの近さ、V＝升ごとの値、M＝文字の地図、A・H・Y＝朝・昼・夜の色 */
class Umwelt {
  constructor(cv, meta) {
    this.cv = cv; this.m = meta; const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!meta.keep });
    if (!gl) throw new Error('webgl2');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = this.p = gl.createProgram();
    this._s = [sh(gl.VERTEX_SHADER, VS), sh(gl.FRAGMENT_SHADER, FS)]; for (const x of this._s) gl.attachShader(p, x); gl.linkProgram(p); this.tex = {}; gl.bindVertexArray(gl.createVertexArray()); gl.disable(gl.DITHER);
  }
  ready() { const gl = this.gl, ext = this.ext || (this.ext = gl.getExtension('KHR_parallel_shader_compile')); return !ext || gl.getProgramParameter(this.p, ext.COMPLETION_STATUS_KHR); }
  link() { const gl = this.gl, p = this.p, u = this.u = {}; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(this._s.map(x => gl.getShaderInfoLog(x) || '').join('') + gl.getProgramInfoLog(p)); const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } gl.useProgram(p); [...KEY].forEach((k, i) => gl.uniform1i(u['s' + k], i)); }
  /* 文字のある所の地図（1 バイトの升） */
  map(w, h, a) { const gl = this.gl, t = this.tex.M || (this.tex.M = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, a); this.wrap(gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE); }
  wrap(a, b, c) { const gl = this.gl; [['MIN_FILTER', a], ['MAG_FILTER', b], ['WRAP_S', c], ['WRAP_T', c]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], v)); }
  put(k, bmp) { const gl = this.gl, t = this.tex[k] || (this.tex[k] = gl.createTexture()), d = 'DEIKR'.includes(k); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (d) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, bmp); else if (k === 'V') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, bmp); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp); this.tw = bmp.width; } if (k === 'E') this.ew = bmp.width;
    const mip = 'EIAHY'.includes(k); if (mip) gl.generateMipmap(gl.TEXTURE_2D); if (k === 'V') this.wrap(gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE); else this.wrap(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, d ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT); }
  /* s = {a,b,w（0〜1）,lk:[朝,昼,夜],day,ex,sh,mv:[x,y,z],t,rect:[x,y,w,h],col:文字を読ませる強さ（0〜1）,pg:[画面の上端のページでの位置,ページの高さ],gap:[上,下,上,下]（css px）,W,H,dpr} */
  draw(s) {
    const gl = this.gl, c = this.cv, W = Math.round(s.W * s.dpr), H = Math.round(s.H * s.dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H); const m = this.m, u = this.u, sc = v => v * s.dpr, r = s.rect.map(sc), pg = s.pg || [0, 1], gp = s.gap || [-9, -8, -9, -8], ko = s.ko || [0, 0, 1, 0], f = (k, ...v) => u[k] !== undefined && gl['uniform' + v.length + 'f'](u[k], ...v);
    f('uRes', W, H); f('uR', ...r); f('uCam', m.f, m.hx, m.hy, m.asp); f('uMv', ...s.mv); f('uPiv', m.piv || 4); f('uT', s.t); f('uW', s.a === s.b ? 0 : s.w); f('uB', s.band || .16); f('uLk', ...s.lk); f('uEx', s.ex); f('uSh', s.sh ?? 1); f('uDay', s.day ?? 1); f('uN', s.n || 60); f('uPx', Math.max(1, s.dpr)); f('uLod', Math.max(0, Math.log2((this.tw || 1440) / r[2]))); f('uLe', Math.max(0, Math.log2((this.ew || 1440) / r[2])));
    f('uCol', s.col || 0); f('uPg', sc(pg[0]), sc(pg[1])); f('uGap', ...gp.map(sc)); f('uYo', ...(s.yo || [.86, 1, 7])); f('uKo', sc(ko[0]), sc(ko[1]), sc(ko[2]), ko[3]); gl.uniform1i(u.uA, s.a); gl.uniform1i(u.uV, s.b);
    if (!this.tex.M) this.map(1, 1, new Uint8Array(1));
    [...KEY].forEach((k, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, this.tex[k] || this.tex.A || null); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
window.UmweltView = Umwelt;
})();

/* ══ HP の TOP：章ごとに見え方を割り当て、スクロールの位置で移す。章のあいだの間（.uv-ma）を波が一つ通る。
   回線が遅い・動きを減らす設定・WebGL が使えないときは、写実の一枚だけで成り立つ */
(() => {
  const top = document.getElementById('top'), stick = top && top.querySelector('#sdHero .sd-stick'), img = stick && stick.querySelector('.sd-poster'); if (!img) return;
  const V = window.UmweltView, B = 'img/view/', K = '?v=1', en = () => document.documentElement.lang.startsWith('en');
  const SP = matchMedia('(max-width:760px)'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches, net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '') || (net.effectiveType === '3g' && net.downlink < 1);
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
  const NAME = [['人の目', 'Human eyes'], ['ミツバチの目（模式）', 'Honeybee eyes (model)'], ['コウモリの耳（模式）', 'Bat ears (model)'], ['計算機（模式）', 'Computer (model)'], ['四つの見え方（模式）', 'Four views (model)']];
  const LT = { a: [1, 0, 0], h: [0, 1, 0], y: [0, 0, 1] };
  let view = null, rq = 0, tags = null;
  /* 左下の札：想定の時刻と、いまの受けとり手 */
  const clock = document.createElement('div'); clock.id = 'clock23'; clock.setAttribute('aria-hidden', 'true'); clock.innerHTML = '<time></time><span></span>'; document.body.append(clock);
  const marks = [...top.querySelectorAll('.uv-ma')], stage = document.getElementById('s8Stage');
  let CH = [], KO = [], YK = [], GA = [], H = innerHeight, W = innerWidth, pageH = 1, label = '';
  function measure() { if (!top.offsetHeight) return; H = innerHeight; W = innerWidth; pageH = top.offsetHeight; const y0 = scrollY, box = e => { const r = e.getBoundingClientRect(); return [r.top + y0, r.bottom + y0, r.left, r.width]; };
    CH = [{ v: 0, l: 'a', h: [7.3, 7.6], t: -9e4, b: H * .97 }, ...marks.map(e => { const r = box(e), p = e.querySelector('.uv-kotoba'), k = p && box(p); return { k, v: +e.dataset.uv, l: e.dataset.l, h: e.dataset.h.split(',').map(Number), t: r[0], b: r[1], p, c: p ? [1.36, .78] : [.98, .86] }; })];
    YK = [...top.querySelectorAll('#topAoi :is(.ta-t,[data-verse206],a.ent1222),#s8Stage .ts-wrap')].map(box);
    GA = tags ? [...top.querySelectorAll('#s8 :is(img,figure,canvas)')].map(box).filter(r => r[1] > r[0] && r[3] > 30) : [];
    KO = [...top.querySelectorAll('button.path18[data-chapter],.s8-hd,.qmap,.s8-stage,#mfPanel,#qv23,#qv23c,#ctForm,.ft2,#s8 :is(h3,p,li,dt,dd,td,th,time,img,figure,canvas,a,label):not(.uv-kotoba)')].map(box).filter(r => r[1] > r[0] && r[2] < (SP.matches ? 999 : 215)); }
  const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 500 });
  /* 文字のある所の地図：ページ全体を小さな升に分け、文字のまわりを広くぼかしておく。景色は、ここだけ静かになる */
  let MJ = null, mt = 0, sig = '';
  function moji() { mt = 0; if (!top.offsetHeight) return; const sg = [W, pageH, document.documentElement.lang, document.fonts && document.fonts.status].join(); if (MJ && sg === sig) return; sig = sg; const t0 = performance.now(), s = SP.matches ? 8 : 14, w = Math.ceil(W / s), h = Math.min(4096, Math.ceil(pageH / s)), sy = pageH / h, P = SP.matches ? 15 : 30, Q = SP.matches ? 34 : 30, y0 = scrollY, g = document.createRange(), wk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT); let a = new Float32Array(w * h), b = new Float32Array(w * h), n;
    while ((n = wk.nextNode())) { if (!n.data.trim()) continue; const e = n.parentElement; if (e.closest('style,script,#sdHero,.mf-sec,.uv-ma,#s8Stage')) continue; g.selectNodeContents(n); for (const r of g.getClientRects()) { if (r.width < 4 || r.height < 4) continue; const x0 = Math.max(0, Math.round((r.left - Q) / s)), x1 = Math.min(w, Math.round((r.right + Q) / s)), ya = Math.max(0, Math.round((r.top + y0 - P) / sy)), yb = Math.min(h, Math.round((r.bottom + y0 + P) / sy)); for (let y = ya; y < yb; y++) a.fill(1, y * w + x0, y * w + x1); } }
    const box = (p, q, N, M, st, dn, R) => { for (let j = 0; j < M; j++) { const o = j * dn; let v = 0; for (let i = -R; i <= R; i++) v += p[o + cl(i, 0, N - 1) * st]; for (let i = 0; i < N; i++) { q[o + i * st] = v / (2 * R + 1); v += p[o + Math.min(N - 1, i + R + 1) * st] - p[o + Math.max(0, i - R) * st]; } } };
    for (let k = 0; k < 2; k++) { box(a, b, w, h, 1, w, 2); box(b, a, h, w, w, 1, 2); } const m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = a[i] * 255; MJ = { w, h, m, s, sy, ms: performance.now() - t0 }; if (view) { view.map(w, h, m); kick(); } }
  const chizu = (x, y) => MJ ? MJ.m[cl(Math.floor((y + scrollY) / MJ.sy), 0, MJ.h - 1) * MJ.w + cl(Math.floor(x / MJ.s), 0, MJ.w - 1)] / 255 : 0, fusagu = (x, y) => { const Y = y + scrollY; return YK.some(r => Y > r[0] - 26 && Y < r[1] + 26 && x > r[2] - 26 && x < r[2] + r[3] + 26) ? 1 : chizu(x, y); }, mojiLater = () => { clearTimeout(mt); mt = setTimeout(() => idle(moji), 220); };
  /* 写真や札までの近さ（距離の数字が、写真の下に半分かくれないように） */
  const gaku = (x0, x1, y) => { let d = 99; for (const r of GA) d = Math.min(d, Math.hypot(Math.max(r[2] - x1, x0 - r[2] - r[3], 0), Math.max(r[0] - y - scrollY, y - 38 + scrollY - r[1], 0))); return d; };
  const mid = i => (CH[i].t + CH[i].b) / 2;
  /* 場所 y での見え方：間が画面の下から上へ通るあいだに、波が一つ通る */
  function at(y) { let i = 0, q = 1; for (let n = 1; n < CH.length; n++) { const c = CH[n].c, k = cl((c[0] * H - (mid(n) - y)) / (c[1] * H)); if (k <= 0) break; i = n; q = k; }
    const A = CH[Math.max(0, i - 1)], Z = CH[i], pick = stage && stage.classList.contains('ts-picked'), v = c => c.v === 1 && pick ? 0 : c.v, a = v(A), b = v(Z), y0 = i ? mid(i) - (Z.c[0] - Z.c[1]) * H : 0, y1 = i < CH.length - 1 ? mid(i + 1) - CH[i + 1].c[0] * H : pageH - H;
    const h = q < 1 ? mix(A.h[1], Z.h[0], ss(0, 1, q)) : mix(Z.h[0], Z.h[1], cl((y - y0) / Math.max(1, y1 - y0))), eye = k => k === 0 || k === 4, la = LT[A.l], lb = LT[Z.l], m = q >= 1 ? 1 : eye(a) && !eye(b) ? 0 : eye(b) && !eye(a) ? 1 : ss(.1, .9, q);
    return { a: q >= 1 ? b : a, b, w: a === b ? 0 : q >= 1 ? 0 : q, h, l: la.map((x, n) => mix(x, lb[n], m)) }; }
  function gaps(y) { const g = CH.filter(c => c.b - c.t > H * .2).map(c => [c.t - y, c.b - y]).filter(r => r[1] > -120 && r[0] < H + 120).slice(0, 2); while (g.length < 2) g.push([-900, -800]); return g[0].concat(g[1]); }
  function paintClock(v, h) { const m = Math.round(h * 60), t = (en() ? 'Hikawa · model ' : '氷川参道　想定 ') + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), s = t + NAME[v][+en()]; if (s !== label) { label = s; clock.children[0].textContent = t; clock.children[1].textContent = NAME[v][+en()]; }
    const y = scrollY + H - 62, hit = KO.some(r => r[1] > y - 6 && r[0] < y + 58), op = hit || !top.offsetHeight ? 0 : cl((scrollY / H - .3) * 5); if (clock._o !== op) { clock._o = op; clock.style.opacity = op; clock.style.visibility = op ? 'visible' : 'hidden'; } }
  /* 一枚だけのとき：文字の来る所で、画を少し落とす */
  const still = () => { for (const q of CH) if (q.p && q.p._o !== 1) { q.p._o = 1; q.p.style.opacity = 1; } paintClock(0, 7.3); stick.style.setProperty('--uv', (1 - .58 * ss(.3, .85, scrollY / H)).toFixed(3)); };
  const watch = f => { const m = () => { measure(); mojiLater(); f(); }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', m); new ResizeObserver(m).observe(top); new MutationObserver(() => { f(); setTimeout(m, 80); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); document.addEventListener('visibilitychange', f); document.fonts && document.fonts.ready.then(mojiLater); m(); };
  window.__uv = { fusagu, ji: chizu };
  if (!V || RM || slow) return watch(still);

  /* ── WebGL の用意は、冒頭の碧が出てから（なぞったらすぐ） */
  const dev = () => SP.matches ? 'sp' : 'pc', META = { pc: { f: 1.0625, hx: .502, hy: .515, asp: 1.6, piv: 3.5 }, sp: { f: .98, hx: .502, hy: .508, asp: .5, piv: 3.2 } };
  const D = { k: dev(), dpr: Math.min(devicePixelRatio || 1, 1.5), cur: { a: 0, b: 0, w: 0 }, h: 7.3, L: [1, 0, 0], got: { H: 0, Y: 0 }, has: {}, mv: [0, 0, 0], ms: [0, 0], t: 0, last: 0, drawn: 0, slow: 0, n: 0, act: 0 };
  const bmp = async (u, raw) => { const r = await fetch(u); if (!r.ok) throw new Error(u); const b = await r.blob(); if (!raw) return createImageBitmap(b); try { return await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { return createImageBitmap(b); } };
  const look = async n => { const p = B + n + '_' + D.k + '_', s = (/_(\d+)\.\w+(\?|$)/.exec(img.currentSrc) || [0, D.k === 'sp' ? '600' : '1440'])[1]; try { return await bmp(p + s + '.avif'); } catch (e) { return bmp(p + (D.k === 'sp' ? '600' : '1440') + '.webp'); } };
  async function open() {
    const cv = document.createElement('canvas'); cv.className = 'uv-cv'; cv.setAttribute('aria-hidden', 'true'); const k = D.k, u = new V(cv, META[k]), dat = Promise.all(['oku_#.avif', 'sen_#.avif', 'kyo_#.avif', 'men_#.avif', 'roku_#.avif', 'masu_#.webp'].map(n => bmp(B + n.replace('#', k) + K, 1)));
    if (!img.complete || !img.naturalWidth) await img.decode(); const asa = await bmp(img.currentSrc);
    const tc = performance.now(); await new Promise(r => { const f = () => u.ready() ? r() : setTimeout(f, 30); f(); }); u.link(); D.T = [Math.round(tc), Math.round(performance.now())]; const m6 = await dat; for (let i = 0; i < 6; i++) { u.put('DEIKRV'[i], m6[i]); await new Promise(idle); } u.put('A', asa); if (k !== D.k) return;
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); cv.remove(); view = null; still(); }); img.parentNode.after(cv); view = u; if (MJ) u.map(MJ.w, MJ.h, MJ.m); else moji(); stick.style.removeProperty('--uv'); draw(performance.now()); D.T.push(Math.round(performance.now())); requestAnimationFrame(() => { cv.style.opacity = 1; }); kick();
    fetch(B + 'suji.json' + K).then(r => r.json()).then(j => { tags = j[k].map(q => { const el = document.createElement('span'); el.className = 'uv-n'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><b></b>'; stick.append(el); return Object.assign(q, { el }); }); measure(); kick(); }).catch(() => { });
    for (const [t, n] of [['H', 'hiru'], ['Y', 'yoru']]) { const m = await look(n); await new Promise(idle); if (view !== u) return; u.put(t, m); m.close && m.close(); D.has[t] = 1; kick(); }
  }
  /* 表に出ている見え方（cur）を、目標（T）へ途切れずに近づける。速く動かしたときは、いまの波を終えてから次へ */
  function follow(T, dt) { const c = D.cur, st = c.w <= 0 || c.w >= 1, v = c.w >= 1 ? c.b : c.a, dom = T.w < .5 ? T.a : T.b; let goal = 0;
    if (c.a === T.a && c.b === T.b) goal = T.w;
    else if (st) { if (T.a === T.b) { if (v === T.a) { c.a = c.b = v; c.w = 0; } else { c.a = v; c.b = T.a; c.w = .001; goal = 1; } } else if (v === T.a) { c.a = T.a; c.b = T.b; c.w = 0; goal = T.w; } else if (v === T.b) { c.a = T.a; c.b = T.b; c.w = 1; goal = T.w; } else { c.a = v; c.b = dom; c.w = .001; goal = 1; } }
    else goal = dom === c.a ? 0 : dom === c.b ? 1 : c.w < .5 ? 0 : 1;
    const d = goal - c.w, s = Math.min(Math.abs(d), Math.max(Math.abs(d) * (1 - Math.exp(-dt * 9)), dt * .04), dt * 1.9); c.w += Math.sign(d) * s; if (Math.abs(goal - c.w) < .0008) c.w = goal; return Math.abs(goal - c.w) > 0; }
  const EX = [1, .92, 1, 1, .95], YO = { a: [.74, .42, 3.8], h: [.64, .38, 4], hs: [.60, .38, 4], y: [1, .36, 4.2], 1: [.80, .55, 3.6], 2: [1, .40, 3.4], 3: [1, .42, 3.4], 4: [.88, .40, 3.8] };
  /* 露出：一面・文字のそば・そのそばの明るい所のおさえ（人の目は朝・昼・夜で変える） */
  const yo = v => v ? YO[v] : [0, 1, 2].map(n => YO.a[n] * D.L[0] + YO[D.k === 'sp' ? 'hs' : 'h'][n] * D.L[1] + YO.y[n] * D.L[2]);
  /* 言葉のある所（まん中・半幅・出ている濃さ） */
  const ko = () => { const q = CH.find(c => c.k && c.p._o > 0); return q && [q.k[2] + q.k[3] / 2, (q.k[0] + q.k[1]) / 2 - scrollY, q.k[3] / 2, q.p._o]; };
  function draw(now) { const dt = Math.min(.1, (now - (D.last || now - 16)) / 1000); D.last = now; D.t += dt; const T = at(scrollY); let mv = follow(T, dt); const e = r => 1 - Math.exp(-dt * r), c = D.cur, near = (a, b, z) => Math.abs(b - a) < z ? b : (mv = true, a);
    D.h = near(mix(D.h, T.h, e(7)), T.h, .006); for (let i = 0; i < 3; i++) D.L[i] = near(mix(D.L[i], T.l[i], e(6)), T.l[i], .004); for (const k in D.got) if (D.has[k] && D.got[k] < 1) { D.got[k] = Math.min(1, D.got[k] + dt * 1.6); mv = true; }
    const ph = scrollY / H, k0 = ss(.3, .95, ph), g = [D.ms[0] * .055 + Math.sin(ph * 1.15) * .055 * k0, D.ms[1] * -.020 + Math.sin(ph * .83 + 1) * .020 * k0, k0 * (.10 + .15 * Math.sin(ph * .71))]; for (let i = 0; i < 3; i++) D.mv[i] = near(mix(D.mv[i], g[i], e(7)), g[i], .0005);
    const m = META[D.k], hh = stick.clientHeight || H, dpr = Math.min(D.dpr, Math.sqrt(3.4e6 / (W * hh))), k = Math.max(W / m.asp, hh), iw = k * m.asp, x0 = (W - iw) / 2, y0 = (hh - k) / 2, v = c.w < .5 ? c.a : c.b, gh = D.got.H, gy = D.got.Y, gp = gaps(scrollY), lk = [D.L[0] + D.L[1] * (1 - gh) + D.L[2] * (1 - gy), D.L[1] * gh, D.L[2] * gy]; if (D.v !== v) { D.v = v; stick.dataset.v = v; }
    for (const q of CH) if (q.p) { const o = cl(c.a === q.v && c.b === q.v ? 1 : c.b === q.v ? (c.w - .72) / .22 : c.a === q.v ? 1 - c.w * 4 : 0); if (q.p._o !== o) { q.p._o = o; q.p.style.opacity = o; } }
    view.draw({ a: c.a, b: c.b, w: c.w, lk, day: gh, ex: mix(EX[c.a], EX[c.b], ss(.2, .8, c.w)), sh: 1, yo: (p => p.map((x, n) => mix(x, yo(c.b)[n], ss(.2, .8, c.w))))(yo(c.a)), mv: D.mv, t: D.t, rect: [x0, y0, iw, k], W, H: hh, dpr, col: k0, pg: [scrollY, pageH], gap: gp, ko: ko(), n: D.k === 'pc' ? 74 : 84 });
    if (tags) { const al = c.a === 3 && c.b === 3 ? 1 : c.b === 3 ? ss(.84, .98, c.w) : c.a === 3 ? 1 - ss(0, .14, c.w) : 0; for (const n of tags) { let X = (n.u - m.hx) * m.asp / m.f, Y = (m.hy - n.v) / m.f; const px = X * n.z - D.mv[0], py = Y * n.z - D.mv[1], pz = n.z - D.mv[2]; X -= (D.mv[0] - X * D.mv[2]) / n.z - D.mv[0] / m.piv; Y -= (D.mv[1] - Y * D.mv[2]) / n.z - D.mv[1] / m.piv; const sx = x0 + (X * m.f / m.asp + m.hx) * iw, sy = y0 + (m.hy - Y * m.f) * k, lf = sx > W - 104 ? -1 : 1, o = al * (1 - ss(.05, .4, Math.max(chizu(sx + 20 * lf, sy - 18), chizu(sx + 90 * lf, sy - 18)))) * ss(4, 40, gaku(Math.min(sx, sx + 104 * lf), Math.max(sx, sx + 104 * lf), sy)); if (n.lf !== lf) { n.lf = lf; n.el.classList.toggle('r', lf < 0); }
      if (o < .02) { if (n.on) { n.el.style.opacity = 0; n.on = 0; } continue; } n.on = 1; n.el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`; n.el.style.opacity = o.toFixed(2); const tx = (en() ? n.en : n.ja) + '　' + Math.hypot(px, py, pz).toFixed(1) + ' m'; if (n.tx !== tx) { n.tx = tx; n.el.lastChild.textContent = tx; } } }
    paintClock(v, D.h); D.live = v > 1 && now - D.act < 2e4; return mv || (c.w > 0 && c.w < 1) || D.live; }
  function frame(now) { rq = 0; if (!view || document.hidden || !top.offsetHeight) { D.last = 0; return; }
    const gap = D.last ? now - D.last : 0; if (D.calm && gap < 26) return kick();   /* 音の殻や升の値だけが動くときは、半分の回数で描く。20 秒さわらなければ休む */
    const y = scrollY, more = draw(now); D.calm = D.live && y === D.y && D.cur.w % 1 === 0; D.y = y;
    if (!D.calm && gap > 0 && gap < 120) { D.slow += ((gap > 21 ? 1 : 0) - D.slow) * .05; if (++D.n > 50 && D.slow > .5) { D.n = 0; D.slow = 0; D.dpr = Math.max(.75, D.dpr * .82); } }
    if (more) kick(); else D.last = 0; }
  function kick() { if (!rq && view) rq = requestAnimationFrame(frame); }
  watch(() => { D.act = performance.now(); if (view) { D.calm = 0; kick(); } else still(); });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; D.ms = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; D.act = performance.now(); kick(); }, { passive: true });
  if (SP.matches && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') addEventListener('deviceorientation', e => { if (e.gamma == null) return; D.g0 = D.g0 || [e.gamma, e.beta]; const x = cl((e.gamma - D.g0[0]) / 22, -1, 1), y = cl((e.beta - D.g0[1]) / 26, -1, 1); if (Math.abs(x - D.ms[0]) + Math.abs(y - D.ms[1]) > .03) { D.ms = [x, y]; kick(); } }, { passive: true });
  SP.addEventListener('change', () => { D.k = dev(); const c = stick.querySelector('.uv-cv'); if (c) c.remove(); if (tags) tags.forEach(n => n.el.remove()); tags = view = null; D.has = {}; D.got = { H: 0, Y: 0 }; setTimeout(() => open().catch(still), 300); });
  if (stage) new MutationObserver(kick).observe(stage, { attributes: true, attributeFilter: ['class'] });
  let gone = 0; const go = () => { if (gone) return; gone = 1; removeEventListener('scroll', near); open().catch(e => { view = null; still(); console.warn('背景', e); }); }, near = () => { if (scrollY > 24) go(); }; addEventListener('scroll', near, { passive: true });
  const t0 = performance.now(), wait = () => { if (gone) return; const a = document.querySelector('#topAoi .aoi18'); if ((a && !a.hidden && a.getBoundingClientRect().height > 50) || performance.now() - t0 > 5000 || scrollY > 24) idle(go); else setTimeout(wait, 150); }; wait();
  Object.assign(window.__uv, { D, at, measure }); Object.defineProperties(window.__uv, Object.getOwnPropertyDescriptors({ get CH() { return CH; }, get view() { return view; }, get MJ() { return MJ; } }));
})();
