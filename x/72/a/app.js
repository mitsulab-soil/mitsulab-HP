/* © mitsulab. 脳と、その脳が組み立てる世界（WebGL2）。
   脳の形＝MNI ICBM152 の平均脳。表面の升の上で計算が動き、その値が光になる（nou.js・ura.js・keisan.js）。 */
import { Sound } from './sound.js?v=3';
import { nou, pre } from './nou.js?v=3';
import { TRY } from './try.js?v=3';
import { na } from './na.js?v=3';
const $ = s => document.querySelector(s), base = new URL('.', import.meta.url).href, Q = new URLSearchParams(location.search), cv = $('#gl');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SMALL = Math.min(innerWidth, innerHeight) < 600;
const FORM = 'masu_' + (SMALL ? 's' : 'l') + '.bin.gz', SK = window.__saki?.k === (SMALL ? 's' : 'l') ? window.__saki : {}; if (window.__saki && !SK.k) window.__saki.w?.terminate(); pre(SK); const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
/* 働き：位置は MNI（mm）。場所は「関わりが深い所」の目安 */
export const FN = [
  { k: 'edge', n: '輪郭', p: [[-9, -94, 6], [12, -91, 6]], cam: [1.74, .14], c: [.62, .86, 1], off: '線と境目が、ほどけていく。', on: '光の差から、境目が立ち上がる。', area: '一次視覚野' },
  { k: 'color', n: '色', p: [[-30, -85, -8], [33, -84, -8]], cam: [1.58, -.02], c: [1, .62, .42], off: '光は届いている。色だけが、ない。', on: '波長の違いが、色になる。', area: '後ろ下の視覚野' },
  { k: 'move', n: '動き', p: [[-46, -76, 5], [49, -72, 4]], cam: [1.62, .10], c: [.55, 1, .78], off: '落ち葉が、こま切れに止まる。', on: '位置の変化が、ひとつの動きになる。', area: '側頭の後ろ（MT野）' },
  { k: 'thing', n: 'まとまり', p: [[-39, -74, -12], [39, -70, -12]], cam: [1.46, -.05], c: [1, .84, .5], off: '線も面もある。一つの物に、まとまらない。', on: 'かけらが集まって、木になり、鳥居になる。', area: '耳の後ろ、下のあたり' },
  { k: 'focus', n: '注意', p: [[-27, -55, 60], [33, -50, 58], [-27, -5, 54], [31, -5, 52]], cam: [1.24, .40], c: [.96, .95, .86], off: 'どこも同じ強さで、どこも選べない。', on: '見たい所が、前へ出る。', area: '頭頂と前頭' },
  { k: 'sound', n: '音', p: [[-60, -12, 2], [60, -14, 0]], e: [[-47, -21, 8], [47, -21, 8]], cam: [1.48, .05], c: [.5, .92, 1], off: '鳴っている。どこで鳴るかは、消えた。', on: '空気の揺れが、風と鳥になり、方向をもつ。', area: '耳の上のあたり' }];
const NOTE = [[1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 2, 4, 6], [20, 19, 7, 3], [11, 12, 13, 14]]; /* 選んだ働きで、音を鳴らす場所 */
/* 名札を出す場所（領域の番号）：信号が通る順に */
const GATE = [[2], [4], [5], [6], [7, 19], [13, 14]], FUDA = [[1, 2], [1, 2, 4], [1, 2, 5], [2, 4, 6], [20, 19, 7], [12, 13, 14]];
const Y0 = 1.36, P0 = SMALL ? .05 : .17; /* はじめの向き：右の横、少し前と上から。脳は、右の鳥居のほうを向く。後ろ（左）から前（右）へ、信号が伝わるのが見える */
const R0 = SMALL ? 6.6 : 4.9, S = window.__in = { ready: false, yaw: Y0 - .06, pitch: P0, r: 5.9, ty: Y0, tp: P0, tr: R0, w: [1, 1, 1, 1, 1, 1], t: [1, 1, 1, 1, 1, 1], sel: -1, lastSel: -1, glow: 0, wire: 0, wt: 0, frames: 0, at: 0, q: 1, c: [0, 0, 0], nk: 0, near: null, tl: [0, 0], mouse: false, cue: 0, ci: 0, hold: -1, ht: 0, pu: 0, ol: [0, 0, 0], end: 0, ek: 0, og: 0, yu: 1 };
/* 音のする所（画の中の横・高さ・広さ）：木の鳥、奥の木の葉、道の落ち葉 */
const OTO = [[.454, .160, .080], [.490, .115, .080], [.468, -.085, .085]];
/* ---------- 景色 ---------- */
const VS0 = `#version 300 es
layout(location=0) in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.99999,1.);}`;
const YO = SMALL ? -.262 : -.331, TI = SMALL ? .52 : .40, SX = SMALL ? 0 : -.33; /* 景色の向き・見上げ・脳を左へ寄せる量 */
const COMMON = `
precision highp float;precision highp sampler2D;
const float PI=3.14159265;
vec2 uvOf(vec3 d){return vec2(fract(.5+atan(d.x,d.y)/(2.*PI)),.5-asin(clamp(d.z,-1.,1.))/PI);}
vec2 uvH(vec3 d){return uvOf(d)+vec2(${YO.toFixed(3)},0.);} /* 横顔のうしろに木立、右に鳥居が来る向き */
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const FSW = `#version 300 es
${COMMON}
in vec2 v;layout(location=0) out vec4 o;
uniform sampler2D A,PA;uniform vec4 pr,shade;uniform mat3 R;uniform vec3 E;uniform vec2 tn,res,at;uniform float w[6],time;uniform int small;
/* 全周の画の上に、正面だけ細かい画を重ねる。pr：左, 右, 上, 下（全周の画の中の割合） */
vec3 pano(vec2 u,vec2 gx,vec2 gy){vec3 c=textureGrad(A,u,gx,gy).rgb;if(pr.y>pr.x){vec2 z=pr.yw-pr.xz,q=(vec2(fract(u.x),u.y)-pr.xz)/z;float e=min(min(q.x,1.-q.x)*z.x,min(q.y,1.-q.y)*z.y);if(e>0.)c=mix(c,textureGrad(PA,q,gx/z,gy/z).rgb,smoothstep(0.,.012,e));}return c;}
/* 仕上げの調子の逆：撮った画の明るさのまま、画面に出す */
vec3 asis(vec3 y){y=clamp(y,0.,.98);vec3 a=2.51-2.43*y,b=.03-.59*y;return(-b+sqrt(b*b+.56*a*y))/(2.36*a);}
/* 六つの働きがそろっているときは、撮った画のまま。外すと、その働きのぶんだけ景色が変わる */
uniform float bornW,dim,atn,pu;uniform int sk;uniform vec4 oto[3];const float KK=5.4; /* pu：選んだ働きの場所が発火した強さ、sk：その働き、oto：音のする所（画の中の横・高さ・大きさ） */
const vec3 LU=vec3(.26,.62,.12);float ha(vec3 q){return smoothstep(.02,.10,q.g-q.b)*(1.-smoothstep(.02,.10,q.r-q.g));} /* 葉の所 */
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
/* まとまりを外した景色：かけらの一つ一つは確かなまま、場所と向きが合わない。k が 0 へ向かうと、すべり寄って元の景色になる */
vec3 kakera(vec2 q,vec2 c,vec2 i,float k,vec2 gx,vec2 gy){vec2 r=h2(i+17.3)-.5,s=h2(i+5.1)-.5;float a=r.x*1.8*k,z=1.+r.y*.6*k;q-=c;q=(vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*z+c+s*vec2(2.3,1.1)*k)/KK;return pano(vec2(fract(.5+q.x/(2.*PI)+${YO.toFixed(3)}),.5-q.y/PI),gx*z,gy*z);}
vec3 kake(vec3 d,float k,vec2 gx,vec2 gy){vec2 q=vec2(atan(d.x,d.y),asin(clamp(d.z,-1.,1.)))*KK,p=q+.16*vec2(sin(q.y*3.1+1.),sin(q.x*2.7)),i0=floor(p),ca=vec2(0.),cb=ca,ia=ca,ib=ca;float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=i0+vec2(x,y),c=i+.15+.7*h2(i);float e=dot(p-c,p-c);if(e<a){b=a;cb=ca;ib=ia;a=e;ca=c;ia=i;}else if(e<b){b=e;cb=c;ib=i;}}
 return mix(kakera(q,cb,ib,k,gx,gy),kakera(q,ca,ia,k,gx,gy),.5+.5*smoothstep(0.,.10,sqrt(b)-sqrt(a)));}
vec3 human(vec3 d,vec2 px,vec2 scr,float foc){vec2 u=uvH(d),gx=vec2(px.x,0.),gy=vec2(0.,px.y);float wE=w[0],wC=w[1],wM=w[2],wT=w[3],wA=w[4];
 /* 風に揺れるのは葉だけ。動きを外すと、こま切れになる */
 float mq=mix(.8,24.,wM*wM),mo=wM>.996?time:floor(time*mq)/mq,ki=0.;vec3 q0=textureLod(A,u,2.2).rgb;float fo=ha(q0);if(sk==5)for(int i=0;i<3;i++){vec2 e=vec2((fract(u.x-oto[i].x+.5)-.5)*6.2832,asin(clamp(d.z,-1.,1.))-oto[i].y);ki+=oto[i].z*exp(-dot(e,e)/(oto[i].w*oto[i].w));}
 vec2 us=u+(vec2(sin(mo*1.1+d.y*9.+d.z*14.),cos(mo*.9+d.x*11.))*.0008+vec2(sin(mo*3.1+u.x*700.),sin(mo*2.7+u.y*520.))*.0003)*fo*(sk==2?1.6:1.+3.*ki);vec3 c;
 if(wT>.996){c=pano(us,gx,gy);c=max(c+(c-textureLod(A,us,1.7).rgb)*.30,vec3(0.));}else c=kake(d,(1.-wT)*(1.-wT)*(1.+2.*wT),gx,gy);
 c=pow(c,vec3(2.1));
 /* 輪郭を外した景色：境目がほどけ、色が流れあう */
 if(wE<.996){float k=1.-wE,l=(small==1?3.4:4.2)*sqrt(k);vec2 z=exp2(l)/vec2(textureSize(A,0)),f=.012*k*vec2(sin(d.z*23.+time*.35+sin(d.x*17.)),.6*sin(d.x*19.-time*.28+sin(d.z*13.)));vec3 s=textureLod(A,us+f,l).rgb*.25;for(int i=0;i<6;i++){float a=float(i)*1.0472+.4;s+=textureLod(A,us+f+vec2(cos(a),sin(a))*z*1.5,l).rgb*.125;}c=mix(c,pow(s,vec3(2.1)),smoothstep(0.,.35,k));}
 float l=dot(c,LU);c=mix(vec3(l)*vec3(.95,1.,1.03),mix(vec3(l),c,1.12+(sk==1?.55*pu:0.)),wC)*.90;
 if(pu>.004){if(sk==0){vec2 e=vec2(2.4)/vec2(textureSize(A,0));float a=dot(textureLod(A,us+vec2(e.x,0.),1.4).rgb-textureLod(A,us-vec2(e.x,0.),1.4).rgb,LU),b=dot(textureLod(A,us+vec2(0.,e.y),1.4).rgb-textureLod(A,us-vec2(0.,e.y),1.4).rgb,LU);c+=vec3(.50,.82,1.)*smoothstep(.07,.34,length(vec2(a,b)))*(1.-.75*fo)*pu*.42;} /* 境目が立ち上がる */
  else if(sk==3)c*=1.+.30*pu*smoothstep(.10,.30,q0.r-q0.g);} /* 鳥居が、一つの物として浮かぶ */
 if(sk==5)c*=1.+ki*(.45+2.4*fo*smoothstep(.35,.9,h1(floor(u*vec2(1500.,750.))+floor(time*7.)))); /* 音のする所の葉が、ちらちらと光る */
 c*=mix(1.,mix(1.04,.84,smoothstep(.1,.95,foc)),wA*(1.-atn));
 /* 注意の体験：見たい所が前へ出る。外すと、どこも同じ強さになる */
 if(atn>.004){float q=smoothstep(.16,.66,foc),m=dot(c,vec3(.26,.62,.12));vec3 a=mix(c*(1.06+.16*pu),mix(vec3(m),c,.60)*.36,q),b=mix(mix(vec3(m),c,.70),vec3(.105,.118,.126),.52);c=mix(c,mix(b,a,wA),atn);}
 c*=1.-.42*dim;
 /* 撮った画の調子のまま。空だけ少し深く。地面には、脳のごく淡い影 */
 c=max(c,vec3(0.))*1.02;c*=mix(1.,.90,smoothstep(.02,.30,d.z)*smoothstep(.16,.42,dot(c,vec3(.26,.62,.12))));c=asis(c);if(shade.z>0.&&d.z<0.){vec2 q=(scr-shade.xy)/shade.zw;c*=1.-.20*bornW*exp(-dot(q,q)*1.3)*smoothstep(0.,-.05,d.z);}
 return c;}
void main(){vec3 r=normalize(R*vec3(v.x*tn.x,1.,v.y*tn.y));vec2 px=vec2(tn.x/res.x,tn.y/res.y)*vec2(1.,2.)/PI;
 /* 地面は平ら（目の高さ 1.55 m を 6 とみる）、遠くは筒 */
 float a=dot(r.xy,r.xy),h=dot(E.xy,r.xy),b=min((-h+sqrt(max(h*h-a*(dot(E.xy,E.xy)-900.),0.)))/max(a,1e-5),60.);if(r.z<0.)b=min(b,(-6.-E.z)/r.z);vec3 q=E+r*b;float l=length(q);
 o=vec4(human(q/l,px*clamp(b/l,.5,1.6),v,length((v-at)*vec2(tn.x/tn.y,1.))),1.);}`;
/* ---------- 落ち葉 ---------- */
/* i 番目の葉が、b 秒前にいた所。風に流されながら落ち、消えたら次の一枚になる */
const LEAF = `float h(float n){return fract(sin(n*91.7)*4371.3);}
vec3 ochi(float i,float b){float v=.045+.03*h(i),T=time*v+h(i+3.),g=floor(T),f=max(0.,T-g-b*v),a=h(i+g*7.)*6.283,r=4.2+7.*h(i*3.+g);return vec3(sin(a)*r+sin(f*19.+i)*.7+sin(f*71.+i*3.)*.20,cos(a)*r+cos(f*15.+i)*.6+cos(f*83.+i*5.)*.17,7.-13.*f+sin(f*142.+i)*.05);}
`;
const VSL = `#version 300 es
precision highp float;layout(location=0) in vec2 q;uniform mat4 M;uniform float time,cut,side;out vec2 t;out float sh,fd;
uniform vec4 ji[8];uniform float asp;float usu(vec4 g){vec2 n=g.xy/g.w;float k=1.;for(int i=0;i<8;i++){vec2 d=max(max(ji[i].xy-n,n-ji[i].zw),0.)*vec2(asp,1.);k=min(k,length(d));}return smoothstep(.01,.10,k);} /* 字のある所では、うすくする */
${LEAF}void main(){float i=float(gl_InstanceID);vec3 c=ochi(i,0.);float T=time*(.045+.03*h(i))+h(i+3.),f=fract(T);float A=f*22.+i,Bq=f*17.+i*2.;vec3 X=vec3(cos(A),sin(A),sin(Bq)*.6),Y=normalize(cross(X,vec3(sin(Bq),cos(Bq),.5)));X=normalize(X);float s=.11+.09*h(i+9.);sh=.35+.65*abs(normalize(cross(X,Y)).z);t=q;fd=usu(M*vec4(c,1.));gl_Position=M*vec4(c+(X*q.x+Y*q.y*.62)*s,1.);if(fd<.02||gl_Position.w<3.4||(gl_Position.w-cut)*side<0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FSL = `#version 300 es
precision highp float;in vec2 t;in float sh,fd;layout(location=0) out vec4 o;uniform float a,colr;void main(){float w=.62*sqrt(max(1.-t.x*t.x,0.))*(1.-.35*t.x);float y=abs(t.y);if(y>w)discard;float v=smoothstep(.05,.0,abs(y-fract(t.x*3.)*w)*.6)*.25+smoothstep(.05,0.,y)*.4;vec3 c=mix(vec3(.33,.12,.035),vec3(.55,.25,.07),t.x*.5+.5)*(1.-v*.5)*sh;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,colr);o=vec4(c*a,a)*fd;}`;
/* 動きの筋：落ち葉が通ってきた、直前 1.1 秒の道 */
const VSD = `#version 300 es
precision highp float;uniform mat4 M;uniform vec2 res;uniform float time,cut,side,dp,a;out float al,s;
uniform vec4 ji[8];uniform float asp;float usu(vec4 g){vec2 n=g.xy/g.w;float k=1.;for(int i=0;i<8;i++){vec2 d=max(max(ji[i].xy-n,n-ji[i].zw),0.)*vec2(asp,1.);k=min(k,length(d));}return smoothstep(.01,.10,k);}
${LEAF}void main(){float i=float(gl_InstanceID);int k=gl_VertexID>>1;s=float(gl_VertexID&1)*2.-1.;float x=float(k)/18.;vec4 p=M*vec4(ochi(i,x*1.1),1.),q=M*vec4(ochi(i,x*1.1+.06),1.);al=0.;gl_Position=vec4(2.,2.,2.,1.);if(p.w<3.4||q.w<3.4||(p.w-cut)*side<0.)return;vec2 d=(p.xy/p.w-q.xy/q.w)*res;float l=length(d);if(l<.01)return;al=usu(p)*pow(max(1.-x,0.),1.4)*smoothstep(0.,.10,x)*a*smoothstep(.0,.3,l);p.xy+=vec2(-d.y,d.x)/l/res*s*dp*(1.5-.8*x)*2.*p.w;gl_Position=p;}`;
const FSD = `#version 300 es
precision highp float;in float al,s;layout(location=0) out vec4 o;uniform vec3 col;void main(){o=vec4(col*al*exp(-s*s*2.6),0.);}`;
/* ---------- 仕上げ ---------- */
const FSP = `#version 300 es
${COMMON}
in vec2 v;out vec4 o;uniform sampler2D A;uniform vec2 px;uniform int m;uniform sampler2D B1,B2;uniform float time,fade;
void main(){vec2 u=v*.5+.5;if(m==0){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=clamp(texture(A,u+px*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(0.),vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.85,2.2,l);}o=vec4(c*.25,1.);return;}
 if(m==3){o=texture(A,u);return;}
 if(m==1){vec3 c=vec3(0.);float t=0.;for(int i=-5;i<=5;i++){float w=exp(-float(i*i)*.09);c+=texture(A,u+px*float(i)).rgb*w;t+=w;}o=vec4(c/t,1.);return;}
 vec3 c=texture(A,u).rgb+texture(B1,u).rgb*.42+texture(B2,u).rgb*.34;c*=1.-.10*dot(v,v)*.5;c*=1.-.46*smoothstep(-.30,-.95,v.y)-.14*smoothstep(.70,1.,v.y);{float l=dot(c,vec3(.3333));c*=mix(1.,.5/max(l,.5),smoothstep(-.2,-.6,v.y));}c*=1.18;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(time)*91.)-.5)*.014;o=vec4(c*fade,1.);}`;
/* ---------- 準備 ---------- */
/* 描く式の翻訳は、先に全部はじめておき（同時に進む）、使うときに仕上げる */
const PAR = gl && gl.getExtension('KHR_parallel_shader_compile');
function program(v, f) { const p = gl.createProgram(), s = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, x]) => { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); gl.attachShader(p, q); return q; }); gl.linkProgram(p); let u; return { p, get ok() { return !!u || !PAR || gl.getProgramParameter(p, PAR.COMPLETION_STATUS_KHR); }, get u() { if (!u) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(s.map(q => gl.getShaderInfoLog(q)).join('') + gl.getProgramInfoLog(p)); u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } } return u; } }; }
const bitmap = async (u, b) => { const d = b && await b.catch(() => null), get = async () => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.blob(); }; return createImageBitmap(d ? new Blob([d]) : await get(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
function texture(b, near) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, t); const lv = near ? 1 : 1 + Math.floor(Math.log2(b.width)); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, b.width, b.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); if (!near) gl.generateMipmap(gl.TEXTURE_2D); return t; }
let PW, PL, PD, PP, quad, leafQ, black, brain; const TX = {};
const FBO = {}; const HF = gl && gl.getExtension('EXT_color_buffer_float'); function target(n, w, h, ms) { const o = FBO[n] || (FBO[n] = {}); if (o.f) { gl.deleteFramebuffer(o.f); o.t && gl.deleteTexture(o.t); o.r && gl.deleteRenderbuffer(o.r); o.d && gl.deleteRenderbuffer(o.d); } o.w = w; o.h = h; o.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); const F = HF ? gl.RGBA16F : gl.RGBA8; if (ms) { o.r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o.r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, F, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, o.r); o.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.d); } else { o.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texStorage2D(gl.TEXTURE_2D, 1, F, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); } }
let W = 1, H = 1; function size() { const r = Math.min(devicePixelRatio || 1, SMALL ? 1.75 : 1.5) * S.q; W = Math.max(2, Math.round(innerWidth * r)); H = Math.max(2, Math.round(innerHeight * r)); cv.width = W; cv.height = H; target('ms', W, H, 4); target('c', W, H); const w = W >> 1, h = H >> 1; target('b0', w, h); target('b1', w, h); target('d0', w >> 2, h >> 2); target('d1', w >> 2, h >> 2); }
/* ---------- こま ---------- */
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k)); let last = 0, T = 0, slow = 0, fade = 0, drag = null, own = 0; const aim = [0, 0];
let mv = null, cam = null, env = null;
/* 遠近：脳にはぐっと寄り、そのぶん広く見る。手前は大きく、奥は小さい */
const dist = r => r < 5.9 ? 4.307 - (5.9 - r) * .55 : r * .73;
function camera(pi = S.pitch, ya = S.yaw, d = S.r) { const cp = Math.cos(pi), f = [Math.sin(ya) * cp, Math.cos(ya) * cp, Math.sin(pi)], o = [S.c[0], S.c[1] - .34, S.c[2] + .12], up = innerWidth < innerHeight ? -.155 * Math.min(S.r, 9) : -.075 * Math.min(S.r, 9); return { d, E: [o[0] + f[0] * d, o[1] + f[1] * d, o[2] + f[2] * d + up * cp], f: f.map(x => -x) }; }
function mats(E, f, sx = 0, k = 1) { const l = Math.hypot(f[0], f[1]), x = [f[1] / l, -f[0] / l, 0], z = [x[1] * f[2], -x[0] * f[2], x[0] * f[1] - x[1] * f[0]], a = W / H, ty = (a > 1 ? .46 : .46 / Math.min(1, Math.max(.52, a)) * .80) * k, tx = ty * a, n = .1, F = 400; const d = v => v[0] * E[0] + v[1] * E[1] + v[2] * E[2], A = (F + n) / (F - n), B = -2 * F * n / (F - n); return { R: [...x, ...f, ...z], tn: [tx, ty], sx, M: [x[0] / tx + sx * f[0], z[0] / ty, f[0] * A, f[0], x[1] / tx + sx * f[1], z[1] / ty, f[1] * A, f[1], x[2] / tx + sx * f[2], z[2] / ty, f[2] * A, f[2], -d(x) / tx - sx * d(f), -d(z) / ty, -d(f) * A + B, -d(f)] }; }
/* 景色のほうは、少し見上げて見る。脳は手の中で回すように回り、まわりの景色はその分だけ少し動く */
function around() { const a = S.yaw - Y0, dw = Math.atan2(Math.sin(a), Math.cos(a)), e = camera(S.pitch + (P0 - S.pitch) * .65 - P0 + .16 - TI, S.ey = (y => { const g = (.503 - .5 - YO) * 6.2831853 - Math.PI - y; return y + (S.ek || 0) * Math.atan2(Math.sin(g), Math.cos(g)); })(S.yaw - (dw - .30 * Math.sin(dw) + Y0 + 1.57))); e.E[2] = Math.max(e.E[2], -5.2); return { ...mats(e.E, e.f), E: e.E }; }
const side = () => SX * (1 - .8 * S.nk);
function views() { const d = dist(S.r); cam = camera(S.pitch, S.yaw, d); mv = mats(cam.E, cam.f, side(), S.r / d); mv.E = cam.E; env = around(); }
/* 向き終わったときの姿：名札の席は、これに合わせて決める */
function goal() { const k = [S.yaw, S.pitch, S.r, S.nk, S.c], a = [cam, mv, env]; [S.yaw, S.pitch, S.r, S.nk, S.c] = [S.gy, S.gp, S.tr, S.near ? 1 : 0, S.near || [0, 0, 0]]; views(); const g = { M: mv.M, E: cam.E, env, av: gate() }; [S.yaw, S.pitch, S.r, S.nk, S.c] = k; [cam, mv, env] = a; return g; }
/* 画面の中の場所（たて・よことも −1〜1）と、脳の空間の行き来 */
const shot = (M, c) => { const w = M[3] * c[0] + M[7] * c[1] + M[11] * c[2] + M[15]; return [(M[0] * c[0] + M[4] * c[1] + M[8] * c[2] + M[12]) / w, (M[1] * c[0] + M[5] * c[1] + M[9] * c[2] + M[13]) / w, w]; }, spot = (a, b, d) => { const R = mv.R, x = (a - mv.sx) * mv.tn[0], y = b * mv.tn[1]; return [0, 1, 2].map(i => cam.E[i] + (R[i] * x + R[3 + i] + R[6 + i] * y) * d); };
/* 向きと寄りの一歩：出だしも止まりぎわもなめらかに（行きすぎないばね。BK：働きを押したとき、BN：触れた所へ寄るとき）。脳が画面を速く横切ると、細い線や山と谷で画面が明滅するので、速さに上限をおく（VM：脳の奥ゆきの半分ほどを 1 として、1 秒に動く幅）。指で動かしているとき（te）は、指のとおりに */
const SV = { yaw: 0, pitch: 0, r: 0, nk: 0, c: [0, 0, 0] }, BK = 1.2, BN = 1.5, VM = SMALL ? .6 : .22, KADO = [[.9, 0, 0], [-.9, 0, 0], [0, 1.2, 0], [0, -1.2, 0], [0, 0, .8], [0, 0, -.8]]; let ato = null;
const ban = (o, v, k, g, w, dt) => { const e = Math.exp(-w * dt), d = o[k] - g, c = v[k] + w * d; o[k] = g + (d + c * dt) * e; v[k] = (v[k] - w * c * dt) * e; };
function ugoku(dt, yubi) {
  const fumu = t => { const w = S.te ? 3.2 : (S.near ? BN : BK) * S.yu; if (!yubi) { ban(S, SV, 'yaw', S.my, w, t); ban(S, SV, 'pitch', S.mp, w, t); } for (let i = 0; i < 3; i++) ban(S.c, SV.c, i, S.near ? S.near[i] : 0, w, t); ban(S, SV, 'nk', S.near ? 1 : 0, w, t); ban(S, SV, 'r', S.tr, S.te ? 4.5 : w, t); };
  const kado = () => { views(); return KADO.map(p => shot(mv.M, p)); }, a = [S.yaw, S.pitch, S.r, S.nk, ...S.c, SV.yaw, SV.pitch, SV.r, SV.nk, ...SV.c]; fumu(dt); let b = kado();
  if (ato && !S.te) { const s = Math.sqrt(b.reduce((q, p, i) => q + ((p[0] - ato[i][0]) * mv.tn[0]) ** 2 + ((p[1] - ato[i][1]) * mv.tn[1]) ** 2, 0) / 6) * cam.d / dt; if (s > VM) { [S.yaw, S.pitch, S.r, S.nk, S.c[0], S.c[1], S.c[2], SV.yaw, SV.pitch, SV.r, SV.nk, SV.c[0], SV.c[1], SV.c[2]] = a; fumu(dt * VM / s); b = kado(); } } ato = b;
}
/* 地面の、ごく淡い影：脳の真下 */
const shade = () => { const [x, y, w] = shot(mv.M, [0, -.34, -2.75]); return w > .5 ? [x, y, 1.75 / w / mv.tn[0], .26 / w / mv.tn[1]] : [0, 0, 0, 0]; };
/* 景色から入る線：鳥居の赤、木の葉、道の音が、空間を通って目と耳へ。はじめは景色の中のその場所、終わりは脳の目・耳の場所 */
const KS = SMALL ? 2 : 3, KF = SMALL ? 26 : 40, WAY = [[.476, .24, 0, 0, 0], [.528, .25, 0, 0, 1], [.485, .03, 0, 0, 0], [.523, .06, 0, 0, 1], [.585, .13, 1, 0, 1], [.458, .10, 1, 0, 0], [.560, .10, 1, 0, 0], [.505, -.15, 2, 1, 0], [.500, -.20, 2, 1, 1], [.470, -.12, 2, 1, 0]], TINT = [[.80, .20, .10], [.34, .50, .22], [.66, .56, .40]], GLOW = [[5.6, 1.25, .46], [1.2, 2.3, .70], [2.9, 1.8, .70]], SOT = { n: WAY.length * KS, st: KS, fl: KF, P: new Float32Array(WAY.length * KS * KF * 3), L: new Float32Array(WAY.length * KS * KF), K: new Float32Array(WAY.length * KS * KF).fill(1), col: [], lit: [], g: [] }; WAY.forEach(q => { for (let s = 0; s < KS; s++) { SOT.col.push(TINT[q[2]]); SOT.lit.push(GLOW[q[2]]); SOT.g.push(q[2] === 2 ? .32 : .44); } });
function soto(t, dc) {
  const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  WAY.forEach(([u, e, k, to, s], i) => { if (to && S.og > .001) { const o = OTO[i - 7]; u += (o[0] - u) * S.og; e += (o[1] - e) * S.og; } const z = (u - YO - .5) * 6.2831853, S_ = shot(env.M, [Math.sin(z) * 30, Math.cos(z) * 30, Math.tan(e) * 30]), sg = s ? 1 : -1; for (let j = 0; j < KS; j++) { const id = i * KS + j, r = q => hh(id + 1, q), w = q => .5 * Math.sin(t * (.23 + .05 * r(q)) + r(q + 9) * 3), far = S_[2] > 0 ? S_ : [1.4, .1];
    const a = spot(far[0] + r(1) * .035, far[1] + r(2) * .05, dc + 5), d = to ? [sg * 1.32, -.44 + r(3) * .03, -.64 + r(4) * .03] : [sg * .66 + r(3) * .05, 1.17, -.72 + r(4) * .05], c = to ? [d[0] + sg * (1.2 + .3 * r(5)), d[1] + .5 + .2 * r(6), d[2] - .25 + .2 * w(7)] : [d[0] + sg * (.10 + .15 * r(5)), d[1] + 1.35 + .35 * r(6), d[2] - .05 + .26 * r(7) + .16 * w(8)], b = to ? spot(sg > 0 ? .30 + .16 * r(8) : -.1, -.58 + .12 * r(9) + .08 * w(1), sg > 0 ? dc * .72 : dc + 1.6) : spot(.66 + .20 * r(8) + .06 * w(2), -.30 + .34 * r(9) + .08 * w(3), dc * (.58 + .10 * r(10)));
    let l = 0; for (let q = 0; q < KF; q++) { const x = q / (KF - 1), y = 1 - x, v = (id * KF + q) * 3; for (let o = 0; o < 3; o++) SOT.P[v + o] = y * y * y * a[o] + 3 * y * y * x * b[o] + 3 * y * x * x * c[o] + x * x * x * d[o]; if (q) l += Math.hypot(SOT.P[v] - SOT.P[v - 3], SOT.P[v + 1] - SOT.P[v - 2], SOT.P[v + 2] - SOT.P[v - 1]); SOT.L[id * KF + q] = l; const h = shot(mv.M, [SOT.P[v], SOT.P[v + 1], SOT.P[v + 2]]); SOT.K[id * KF + q] = .16 + .84 * usu(h[0], h[1]); } } }); return SOT;
}
/* 字のある所（画面を −1〜1 とした四角、八つまで）。ここでは、落ち葉と、景色から入る線をうすくする */
const JI = new Float32Array(32).fill(9); function jiba() { JI.fill(9); [...ui, ...names.R].slice(0, 8).forEach((r, i) => JI.set([r[0] / innerWidth * 2 - 1, 1 - r[3] / innerHeight * 2, r[2] / innerWidth * 2 - 1, 1 - r[1] / innerHeight * 2], i * 4)); }
function usu(x, y) { let k = 1; const a = W / H; for (let i = 0; i < 32; i += 4) { const u = Math.max(JI[i] - x, x - JI[i + 2], 0) * a, v = Math.max(JI[i + 1] - y, y - JI[i + 3], 0), d = u * u + v * v; if (d < k) k = d; } k = Math.max(0, Math.min(1, (Math.sqrt(k) - .01) / .09)); return k * k * (3 - 2 * k); }
const bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t || black); };
function tri(p) { gl.useProgram(p.p); gl.bindVertexArray(quad); }
/* 脳の中の場所を、耳のまわりの向きになおす（見えている所から聞こえるように） */
const ear3 = p => { const q = p.map((x, i) => x - cam.E[i]), R = mv.R, G = env.R, v = [0, 3, 6].map(k => R[k] * q[0] + R[k + 1] * q[1] + R[k + 2] * q[2]); return [0, 1, 2].map(i => G[i] * v[0] + G[3 + i] * v[1] + G[6 + i] * v[2]); };
/* 音のする所と、いまの大きさ。鳴りはじめたら、そこから耳へ信号を送る。音を切っているときは、間をおいた合図だけ */
const ot = [0, 0, 0]; let on_ = 1.2, ok_ = 0, og_ = 0; function hear(dt) { const lv = Sound.levels(), o = []; on_ -= dt; if (!lv && on_ < 0) { on_ = .7 + Math.random() * 1.1; ok_ = (ok_ + 1 + (Math.random() * 2 | 0)) % 3; ot[ok_] = .22; } for (let i = 0; i < 3; i++) { ot[i] -= dt; const a = lv ? lv[i] : ot[i] > 0 ? .9 : 0, b = S.ol[i]; if (a > .45 && b < .22 && T - og_ > (S.sel === 5 ? .35 : 1.8) && (lv || S.sel === 5)) { o.push(7 + i); og_ = T; } S.ol[i] += (a - b) * Math.min(1, dt * (a > b ? 26 : 4.5)); } return o.length ? o : null; }
/* 目に入る明るさ：いま見えている景色の、左半分と右半分。変わるほど、信号が多く届く */
let LM = null; const eye = [0, 0], was = [-1, -1]; function sight(b) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, 128, 64); const d = x.getImageData(0, 0, 128, 64).data; LM = new Float32Array(8192); for (let i = 0; i < 8192; i++) LM[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .6 + d[i * 4 + 2] * .1) / 255; }
function look(dt) { if (!LM) return eye; for (let h = 0; h < 2; h++) { let s = 0; for (let i = 0; i < 9; i++) { const u = (S.ey + Math.PI + (h ? -1 : 1) * (.10 + .15 * (i % 3))) / 6.2831853 + .5 + YO, v = .5 + (S.pitch + .14 * ((i / 3 | 0) - 1)) / Math.PI; s += LM[(Math.min(63, Math.max(0, v * 64 | 0)) * 128) + ((u - Math.floor(u)) * 128 | 0)]; } s /= 9; if (was[h] >= 0) eye[h] += (Math.abs(s - was[h]) / Math.max(dt, .008) * 1.6 - eye[h]) * Math.min(1, dt * 6); was[h] = s; } return eye; }
/* 何も押していないときの筋：鳥居の赤が目へ、道の音が耳へ、木の色が目へ。脳じゅうに広がって静まるまで、7.2 秒で一めぐり */
const SUJI = [[0, [0, 1, 2, 3]], [1.7, [7, 8, 9]], [2.4, [4, 5, 6]]]; function meguri() { if (!brain.more || S.born < .7 || S.sel >= 0) { S.cue = 0; return null; } if (!S.cue || T - S.cue > 7.2) { S.cue = T; S.ci = 0; } const q = SUJI[S.ci]; return q && T - S.cue >= q[0] ? (S.ci++, q[1]) : null; }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); if (last && now - last > 27) slow++; else slow = Math.max(0, slow - .5); last = now; if (slow > 45 && S.q > .5 && !document.hidden) { S.q *= .82; slow = 0; size(); } if (!S.ready || document.hidden) return;
  if (S.paused) return; T += dt; yurumu(dt); fade = Math.min(1, fade + dt * 2.2); const fk = k => Math.min(...GATE[k].flatMap(r => [brain.since(r * 2), brain.since(r * 2 + 1)]));
  /* 戻すときは、押した瞬間に戻りはじめ、信号がその場所に届いて発火したとき、すっかり戻る */
  if (S.hold >= 0 && (RM || !brain.more || T - S.ht > 2.4 || fk(S.hold) < T - S.ht)) S.hold = -1;
  for (let i = 0; i < 6; i++) { const g = S.t[i] * (i === S.hold ? .42 : 1); S.w[i] = Math.abs(g - S.w[i]) < .004 ? g : ease(S.w[i], g, (i === S.hold || g < S.w[i] ? 6 : 4.6) * S.yu, dt); }
  { const s = S.lastSel >= 0 && brain.more ? fk(S.lastSel) : 9; S.pu = (1 - Math.exp(-s / .08)) * Math.exp(-s / .7) * (RM ? .4 : 1) * S.yu * (S.lastSel >= 0 ? S.w[S.lastSel] : 0); S.ek = ease(S.ek, S.end, 2.4, dt); S.og = ease(S.og, S.sel === 5 ? 1 : 0, 3, dt); }
  if (!drag) { S.sway = ease(S.sway || 0, T - own > (S.sel < 0 ? 5 : 1.5) && !RM ? S.sel < 0 ? 1 : .2 : 0, .7, dt); const hv = S.mouse && !RM ? 1 : 0; S.gy = S.ty + .33 * S.sway * Math.sin(T * .262); S.gp = S.tp; S.my = S.gy - hv * aim[0] * .09 + S.tl[0]; S.mp = S.gp + hv * aim[1] * .05 + S.tl[1]; } else { S.gy = S.yaw; S.gp = S.pitch; SV.yaw = SV.pitch = 0; S.te = 1; } ugoku(dt, !!drag); S.glow = ease(S.glow, S.sel >= 0 ? 1 : 0, 5, dt); S.wire = ease(S.wire, S.wt, 4 * S.yu, dt);
  views(); jiba(); { const g = S.px == null ? gate() : null; aim[0] = ease(aim[0], g ? (g[0] + g[2]) / innerWidth - 1 : S.px ?? 0, 5, dt); aim[1] = ease(aim[1], g ? 1 - (g[1] + g[3]) / innerHeight : S.py ?? 0, 5, dt); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, FBO.ms.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  const u = PW.u; tri(PW); bind(0, TX.sando); bind(1, TX.mado); gl.uniform1i(u.A, 0); gl.uniform1i(u.PA, 1); gl.uniformMatrix3fv(u.R, false, env.R); gl.uniform3fv(u.E, env.E); gl.uniform2fv(u.tn, env.tn); gl.uniform2f(u.res, W, H); gl.uniform1fv(u.w, S.w); gl.uniform1f(u.time, RM ? 0 : T); gl.uniform2fv(u.at, aim); gl.uniform1f(u.bornW, S.born || 0); { const g = S.glow; gl.uniform1f(u.atn, S.lastSel === 4 ? g : 0); gl.uniform1i(u.sk, g > .01 ? S.lastSel : -1); gl.uniform1f(u.pu, g * S.pu); gl.uniform4fv(u.oto, OTO.flatMap((q, i) => [q[0], q[1], S.ol[i] * g * S.w[5], q[2]])); } gl.uniform1f(u.dim, S.wire); gl.uniform1i(u.small, SMALL ? 1 : 0); gl.uniform4fv(u.pr, S.mado || [0, 0, 0, 0]); gl.uniform4fv(u.shade, shade()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const lf = 1 / (.8 + 23.2 * S.w[2] ** 2), lt = (S.w[2] > .996 ? T : Math.floor(T / lf) * lf) * (RM ? .34 : 1), ug = S.lastSel === 2 ? S.glow : 0;
  const leaf = side => { if (!PL.ok || S.w[3] < .02 || (RM && ug < .02)) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const q = PL.u; gl.useProgram(PL.p); gl.uniformMatrix4fv(q.M, false, env.M); gl.uniform1f(q.time, lt); gl.uniform1f(q.a, S.w[3]); gl.uniform1f(q.colr, S.w[1]); gl.uniform1f(q.cut, S.r); gl.uniform1f(q.side, side); gl.uniform4fv(q.ji, JI); gl.uniform1f(q.asp, W / H); gl.bindVertexArray(leafQ); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 34 + Math.round(30 * ug)); const m = ug * S.w[2] ** 3; if (m > .01 && PD?.ok) { const q = PD.u; gl.useProgram(PD.p); gl.blendFunc(gl.ONE, gl.ONE); gl.uniformMatrix4fv(q.M, false, env.M); gl.uniform2f(q.res, W, H); gl.uniform1f(q.time, lt); gl.uniform1f(q.dp, W / innerWidth); gl.uniform1f(q.cut, S.r); gl.uniform1f(q.side, side); gl.uniform4fv(q.ji, JI); gl.uniform1f(q.asp, W / H); gl.uniform1f(q.a, m * (.55 + 1.1 * S.pu)); gl.uniform3f(q.col, ...[.62, 1, .86].map(x => S.w[1] * x + (1 - S.w[1]) * .88)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 38, 34 + Math.round(30 * ug)); } gl.disable(gl.BLEND); };
  { leaf(1); const cw = S.w[1]; const live = brain.on; if (live) S.born = Math.min(1, (S.born || 0) + dt * 1.8); if (!brain.more) brain.warm(); if (!live) { } else { const oto = hear(dt), cue = oto && brain.more && (S.sel === 5 || S.cue) ? oto : meguri(); brain.tick(dt, S.w, S.sel, { t: S.t, calm: RM, mark: S.sel >= 0 || S.glow > .03 ? S.lastSel : -1, eye: look(dt), ear: Sound.level(), b: S.sel < 0 ? .35 : 1, ...(cue ? { in: cue } : null) });  }
    if (live && S.ek < .99) try { brain.draw({ dt, te: S.te, A: TX.sando, env, yo: YO, M: mv.M, R: mv.R, E: cam.E, tn: mv.tn, dc: cam.d, W, H, w: S.w, wire: S.wire, cw, fk: S.glow, wf: S.lastSel >= 0 ? S.w[S.lastSel] : 1, fcol: FN[Math.max(0, S.lastSel)].c, show: S.born * S.born * (3 - 2 * S.born) * (1 - S.ek), pxs: H / (2 * mv.tn[1]), dp: W / innerWidth, small: SMALL, calm: RM, yw: S.yu, lod: near(), soto: soto(RM ? 0 : T, cam.d) }); } catch (e) { if (!S.bad) { S.bad = e; bad(e); } }
    gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); leaf(-1);
  }
  gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, FBO.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, FBO.c.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  const post = (s, d, m, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, d ? FBO[d].f : null); gl.viewport(0, 0, d ? FBO[d].w : W, d ? FBO[d].h : H); bind(0, FBO[s].t); gl.uniform1i(PP.u.m, m); gl.uniform2f(PP.u.px, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); }; tri(PP); gl.uniform1i(PP.u.A, 0); gl.uniform1i(PP.u.B1, 1); gl.uniform1i(PP.u.B2, 2); gl.uniform1f(PP.u.time, T); gl.uniform1f(PP.u.fade, fade); bind(1, null); bind(2, null); const b = FBO.b0, d = FBO.d0;
  post('c', 'b0', 0, 1 / W, 1 / H); post('b0', 'b1', 1, 1 / b.w, 0); post('b1', 'b0', 1, 0, 1 / b.h); post('b0', 'd0', 1, 2 / b.w, 0); post('d0', 'd1', 1, 1.5 / d.w, 0); post('d1', 'd0', 1, 0, 1.5 / d.h); bind(1, FBO.b0.t); bind(2, FBO.d0.t); 
  /* 指で速く回すあいだは、前のこまと重ねて、明るさの変わり方をゆるめる（細い線や、しわの明暗が速く横切って、画面が明滅しないように）。速いほど長く、止まればすぐもとに戻る */
  { const [a, b] = [10, 60], z = Math.max(0, Math.min(1, ((brain.vs || 0) - a) / (b - a))), k = Math.exp(-dt / Math.max(1e-4, (SMALL ? .06 : .1) * z * z * (3 - 2 * z)));
    if (k < .02) { S.na = 0; post('c', null, 2, 0, 0); } else { if (FBO.na?.w !== W || FBO.na.h !== H) { target('na', W, H); S.na = 0; tri(PP); bind(1, FBO.b0.t); bind(2, FBO.d0.t); } if (S.na) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 - k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } post('c', 'na', 2, 0, 0); gl.disable(gl.BLEND); S.na = 1; post('na', null, 3, 0, 0); } } S.frames++;
  Sound.listen({ E: [0, 0, 0], f: env.R.slice(3, 6) }); if (brain.more) { if (T - uiT > .4 || T < uiT) { uiT = T; ui = ['header', '#side', '#say', '#fn', '#mo'].map(q => $(q)).filter(e => e.textContent.trim()).map(e => { const b = e.getBoundingClientRect(); return [b.left - 8, b.top - 6, b.right + 8, b.bottom + 6]; }); } names({ M: mv.M, E: cam.E, goal, yo: YO, img: S.img, brain, dt, only: S.sel >= 0 ? FUDA[S.sel] : null, gate: S.sel >= 0 ? GATE[S.sel] : null, max: 3, mute: S.sel >= 0 && !S.t[S.sel] ? GATE[S.sel] : null, show: !S.end && S.born > .9 && S.wire < .4 && $('#about').hidden, ui }); }
}
const near = () => Math.max(0, Math.min(1, (4.4 - S.r) / 2)), names = na($('#na'), SMALL); let ui = [], uiT = 0;
/* 画面の中の鳥居の場所（名前の字を重ねない） */
function gate() { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const M = env.M; for (const [u, e] of [[.470, .30], [.536, .30], [.476, -.14], [.530, -.14]]) { const z = (u - YO - .5) * 6.2831853, P = [Math.sin(z) * 30, Math.cos(z) * 30, Math.tan(e) * 30], w = M[3] * P[0] + M[7] * P[1] + M[11] * P[2] + M[15]; if (w <= 0) return null; const x = ((M[0] * P[0] + M[4] * P[1] + M[8] * P[2] + M[12]) / w * .5 + .5) * innerWidth, y = (.5 - (M[1] * P[0] + M[5] * P[1] + M[9] * P[2] + M[13]) / w * .5) * innerHeight; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } return [a, b, c, d]; }
/* ---------- 触る ---------- */
const say = { t: $('#sayT'), l: $('#sayL'), q: $('#sayQ'), a: $('#sayA') }; function tell(t, l, q) { say.t.textContent = t || ''; say.l.textContent = l || ''; say.q.textContent = q || ''; say.a.textContent = ''; }
const act = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; say.a.append(b); return b; };
function away() { if (!S.near) return; S.near = null; S.tr = R0; } function face(i) { S.near = null; const c = FN[i].cam, d = c[0] - S.ty; S.ty += Math.atan2(Math.sin(d), Math.cos(d)); S.tp = SMALL ? Math.min(.05, c[1]) : c[1]; own = T; }
/* 短い間隔で続けて押すほど、景色の切り替えと光をゆるやかにする（広い面が、1 秒に 3 回をこえて明滅しないように）。一回だけ押したときは 1 */
let atsu = 0; const yurumu = dt => { atsu *= Math.exp(-dt / 1.2); const y = 1 / (1 + 3 * Math.max(0, atsu - 1.15)); S.yu += (y - S.yu) * (1 - Math.exp(-dt / (y < S.yu ? .03 : .5))); };
const oshi = () => { atsu = Math.min(6, atsu + 1); };
export function toggle(i, v) { oshi(); if (S.end) back(); $('#fn .call')?.classList.remove('call'); stopIntro(); const on = v ?? !S.t[i]; S.t[i] = on ? 1 : 0; S.sel = S.lastSel = i; S.hold = on ? i : -1; S.ht = T; face(i); S.te = 0; S.tr = SMALL ? 6.9 : 5.3; uiT = T + 1; brain.go(); btns(); tell(FN[i].n, on ? FN[i].on : FN[i].off, ''); const s = document.createElement('span'); s.textContent = FN[i].area + 'が関わる'; say.a.append(s); act('自分の目で', () => openTry(i)); if (FN[i].k === 'sound') say.a.lastChild.textContent = '自分の耳で'; if (on) act('外で確かめる', finish); Sound.fn(i, on, FN[i]); }
/* 終わり：脳が消えて、景色と、問いだけが残る */
function finish() { S.te = 0; S.end = 1; S.sel = -1; S.near = null; S.hold = -1; S.t.fill(1); S.wt = 0; S.tr = R0; own = T; btns(); document.body.classList.add('end'); tell('外で確かめる', '', '見えていると思った色は、どこまで見えていた？'); say.l.innerHTML = `立ち止まって、まっすぐ前を見る。<br>目のはしの物の色を、${SMALL ? '<br>' : ''}当ててから、見てみる。`; act('もう一度、脳を見る', () => { back(); tell('', '', ''); }); }
function back() { S.end = 0; document.body.classList.remove('end'); own = T; }
function sndB(v) { const b = $('#snd'); b.setAttribute('aria-pressed', !!v); b.textContent = v ? '音を消す' : '音を鳴らす'; }
function btns() { document.querySelectorAll('#fn button').forEach((b, i) => { b.setAttribute('aria-pressed', !!S.t[i]); b.classList.toggle('sel', i === S.sel); }); $('#wire').setAttribute('aria-pressed', !!S.wt); }
function rayAt(x, y) { const a = x / innerWidth * 2 - 1 - mv.sx, b = 1 - y / innerHeight * 2, R = mv.R, d = [0, 1, 2].map(i => R[i] * a * mv.tn[0] + R[3 + i] + R[6 + i] * b * mv.tn[1]), l = Math.hypot(...d); return d.map(q => q / l); }
function tap(x, y) { if (S.end) return; oshi(); S.te = 0; const r = rayAt(x, y), E = cam.E; 
  if (S.near) { away(); S.sel = -1; btns(); tell('', '', ''); return; } const hit = brain.hit(E, r); if (hit) come(hit.p); }
/* 押した場所へ、ゆっくり寄る。もう一度押すと、もとの距離へもどる */
function come(p) {
  stopIntro(); $('#fn .call')?.classList.remove('call'); let n = 1e9, j = 0; FN.forEach((f, i) => f.p.forEach(q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < n) { n = d; j = i; } })); let m = 1e9, q = null; for (const a of brain.nd || []) { if (a[6]) continue; const d = Math.hypot(a[1] - Math.abs(p[0]), a[2] - p[1], a[3] - p[2]) / a[4]; if (d < m) { m = d; q = a; } }
  S.near = [p[0] / 50 * .72, (p[1] / 50 + .34) * .72, (p[2] / 50 - .12) * .72]; const d = Math.atan2(p[0], p[1] + 17) - S.ty; S.ty += Math.atan2(Math.sin(d), Math.cos(d)); S.tp = Math.max(-.40, Math.min(.95, Math.atan2(p[2] - 6, Math.hypot(p[0], p[1] + 17)) * .8)); S.tr = SMALL ? 4.3 : 3.5; own = T; const f = n < 26 ? FN[j] : null; S.sel = f ? j : -1; btns(); tell(q ? q[0] : f ? f.n : '', q && ROLE[q[0]] || '', ''); if (f) act(S.t[j] ? `「${f.n}」を外してみる` : `「${f.n}」を戻す`, () => toggle(j));
}
/* 場所と、関わりが深いとされる働き */
const ROLE = { 一次視覚野: '目から来た信号が、皮質で最初に届く。', V3野: '形と動きを受けとる。', V4野: '色と形に関わる。', MT野: '動きの向きに関わる。', 紡錘状回: '顔や物を見分ける。', 頭頂間溝: '見たい所へ、注意を向ける。', 角回: '読むこと、数えることに関わる（多くの人では、おもに左）。', 中側頭回: '言葉の意味に関わる（多くの人では、おもに左）。', 一次聴覚野: '耳から来た信号が、皮質で最初に届く。', 上側頭回: '声や音を、まとまりとして聞く。', 一次体性感覚野: '触れた感じが届く。', 一次運動野: '体を動かす信号を出す。', 補足運動野: '動きの順番を組み立てる。', 前頭眼野: '目を向ける先を決める。', 前頭前野: '先を考え、選ぶことに関わる。', 下前頭回: '言葉を組み立てることに関わる（多くの人では、おもに左）。', 前頭極: '先の見通しに関わる。', 眼窩前頭野: '好ましさを見積もる。', 側頭極: '人や物についての知識に関わる。', 楔前部: '場所の感じと、自分を思うことに関わる。', 小脳: '動きを、なめらかにととのえる。' };
const pts = new Map(); let pinch = 0; cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); Sound.wake(); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } drag = { x: e.clientX, y: e.clientY, m: 0, t: performance.now(), vx: 0 }; own = T; cv.classList.add('drag'); if (S.ready && !S.end && pts.size === 1) { const h = brain.hit(cam.E, rayAt(e.clientX, e.clientY)); if (h) { brain.touch(h.p); drag.on = true; S.touched = performance.now(); } brain.skin(e.clientX > innerWidth / 2 ? 0 : 1); } });
/* 傾けると、奥行きがずれる（許しの要らない端末だけ） */ if (!RM) addEventListener('deviceorientation', e => { if (e.gamma == null) return; const a = S.g0 ||= [e.gamma, e.beta]; a[0] += (e.gamma - a[0]) * .01; a[1] += (e.beta - a[1]) * .01; const k = x => Math.max(-1, Math.min(1, x / 28)); S.tl = [k(e.gamma - a[0]) * .20, k(e.beta - a[1]) * .10]; });
cv.addEventListener('pointermove', e => { S.mouse = e.pointerType === 'mouse'; S.px = e.clientX / innerWidth * 2 - 1; S.py = 1 - e.clientY / innerHeight * 2; if (!drag || !pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); own = T; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(pinch / d); pinch = d; drag.m = 99; return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = .0062; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); S.yaw = S.ty = S.yaw + dx * k; S.pitch = S.tp = Math.max(-.62, Math.min(1.25, S.pitch + dy * k)); drag.vx = dx * k; });
const up = e => { pts.delete(e.pointerId); if (!drag) return; const d = drag; if (pts.size) { drag.m = 99; const p = [...pts.values()][0]; drag.x = p[0]; drag.y = p[1]; return; } drag = null; cv.classList.remove('drag'); S.ty = S.yaw + d.vx * 7; SV.yaw = d.vx * 22; if (e.type === 'pointerup' && d.m < 9 && performance.now() - d.t < 450) tap(e.clientX, e.clientY); else if (d.on && S.sel < 0 && !intro.length && !S.wt) { const m = 'いくつもの候補が、一つに決まった。'; tell('', m, ''); clearTimeout(S.tm); S.tm = setTimeout(() => { if (say.l.textContent === m) tell('', '', ''); }, 4200); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function zoom(k) { own = T; S.te = 1; if (!S.end) S.tr = Math.max(2.5, Math.min(8.4, S.tr * k)); } cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0022)); }, { passive: false });
/* 押しっぱなしの繰り返しは数えない（景色が続けて切り替わるのを防ぐ） */
addEventListener('keydown', e => { if (e.repeat && (/^[1-6]$/.test(e.key) || /^(Enter| )$/.test(e.key) && e.target.closest?.('button'))) { e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || !$('#try').hidden) return; if (/^[1-6]$/.test(e.key)) toggle(+e.key - 1); else if (e.key === 'Escape') { if (!$('#about').hidden) $('#about').hidden = true; else home(); } else if (e.target === cv || e.target === document.body) { const k = { ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (k) { S.te = 1; S.ty += k[0]; S.tp = Math.max(-.62, Math.min(1.25, S.tp + k[1])); own = T; e.preventDefault(); } } });
/* 何も選んでいない、はじめの画へ */
function home() { S.te = 0; if (S.end) back(); S.sel = -1; away(); S.wt = 0; S.tr = R0; S.tp = P0; S.ty += Math.atan2(Math.sin(Y0 - S.ty), Math.cos(Y0 - S.ty)); own = T; btns(); tell('', '', ''); }
function openTry(i) { S.paused = true; TRY.open(i, { base, tex: S.img, back: () => { S.paused = false; last = 0; S.t[i] = 1; S.sel = S.lastSel = i; face(i); btns(); } , Sound, FN }); }
/* ---------- はじまり：信号から世界が組み上がる ---------- */
let intro = []; function stopIntro() { intro.forEach(clearTimeout); intro = []; }
const CELLS = SMALL ? '32,768' : '65,536'; document.querySelectorAll('#about [data-n]').forEach(e => { e.textContent = CELLS; }); if (SMALL) document.querySelectorAll('#about [data-b]').forEach(e => { e.textContent = '663'; });
const ALL = Q.has('all'), FIRST = '脳に届くのは、光や音から生まれた信号。', bad = e => { console.error(e); tell('', '読み込めませんでした。開きなおしてください。'); };
function start() { if (ALL || !intro.length) return; intro = [[0, FIRST], [2400], [4600, 'その信号が脳をめぐり、景色になる。'], [8600, 'まず「色」を押して、外してみる。']].map(([t, s], n) => setTimeout(() => { if (s) tell('', s, ''); else $('#fn').children[1].classList.add('call'); if (n === 3) intro = []; }, t)); }
FN.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<i style="--c:rgb(${f.c.map(x => x * 255 | 0)})"></i>${f.n}`; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { Sound.wake(); toggle(i); }; $('#fn').append(b); });
$('#wire').onclick = () => { oshi(); Sound.wake(); S.wt = S.wt ? 0 : 1; S.sel = -1; stopIntro(); btns(); S.wt ? tell('', `表面の ${CELLS} の値が、1,024、256、64、16、そして一点へまとまる。`, '') : tell('', '', ''); }; $('#snd').onclick = () => { sndB(Sound.toggle()); }; $('#aboutB').onclick = () => { $('#about').hidden = false; $('#aboutX').focus(); }; $('#aboutX').onclick = () => { $('#about').hidden = true; };
(async () => {
  if (!gl) { tell('', 'この端末では 3D を開けません。'); return; } cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  Sound.init(base, on => sndB(on), p => ear3(p), OTO.map(([u, e]) => { const z = (u - YO - .5) * 6.2831853; return [Math.sin(z) * Math.cos(e), Math.cos(z) * Math.cos(e), Math.sin(e)]; })); PW = program(VS0, FSW); PP = program(VS0, FSP); brain = S.brain = nou(gl, FORM, FN, { program, base, form: SK.masu }); brain.heard = j => { const r = j >> 1, k = S.sel; if (!S.end && !S.paused) Sound.node(r, brain.nd[r], j & 1, k < 0 ? .3 : NOTE[k].includes(r) ? 1 : .16); }; const made = brain.load({ w: [1, 1, 1, 1, 1, 1], all: true, skip: 0 }).then(() => { S.tb = performance.now(); }); PL = program(VSL, FSL);
  quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); leafQ = gl.createVertexArray(); gl.bindVertexArray(leafQ); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  black = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, black); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); size(); addEventListener('resize', size); S.r = R0 + .25; S.tr = R0;
  /* 景色を先に見せて、押せるようにする。脳は、形と計算がととのいしだい、その中に現れる */
  const a = await bitmap(base + 'sando_1024.webp', SK.sando); while (![PW, PP].every(p => p.ok)) await new Promise(r => setTimeout(r, 4)); TX.sando = texture(a); S.img = a; sight(a); S.ready = true; S.t0 = performance.now(); btns(); if (!ALL) intro = [0]; requestAnimationFrame(frame); made.then(() => brain.detail(new URL('kumi_' + (SMALL ? 's' : 'l') + '.bin.gz', base).href, SMALL ? 40 : 110, SK.kumi)).catch(bad); Promise.race([made.catch(() => 0), new Promise(r => setTimeout(r, 2500))]).then(start);
  const later = async (n, f) => { try { TX[n] = texture(await bitmap(base + f)); } catch (e) { console.warn(e); } }; /* 脳が見えてから、こまかい写真、「動き」で使う式、音の用意 */ const big = Promise.resolve(SK.masu).catch(() => 0).then(() => bitmap(base + 'sando_4096.webp')); big.catch(() => 0); await Promise.race([made, new Promise(r => setTimeout(r, 8000))]).catch(() => 0); await new Promise(r => setTimeout(r, 420)); PD = program(VSD, FSD); try { TX.sando = texture(await big); S.pick = 4096; } catch (e) { console.warn(e); } S.full = performance.now(); setTimeout(() => Sound.prep(), 300);
})().catch(bad);
S.api = { toggle, openTry, tap, finish, home };
