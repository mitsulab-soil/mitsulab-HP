/* © mitsulab. Qualiaverse の入り口：小説『リードタイム・ゼロ』の記録室に立つと、床板が石畳になり、横断歩道になり、桟橋になって、海へ出る（WebGL2・四角一枚）。
   画と奥行きは mitsulab が自分の 3D から描いたもの。奥の景色・棚と梁・扉と机の三枚を、奥行きで重ねる。机の道具は、スクロールしてもずっと手前に見えている。
   受けとり方（ミツバチ・コウモリ・計算機。どれも模式）は、雲の影のように沖から流れてくる。影の形は画面ではなく、世界の場所と太陽の向きで決まる */
(() => {
const root = document.getElementById('qv-sekai'); if (!root) return;
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes,uSun; uniform vec4 uCam,uFit,uYubi[4]; uniform vec3 uMv,uZm; uniform vec4 uYk; uniform vec4 uTa[2],uKr[2],uKa[2]; uniform vec2 uKy; uniform float uT,uKg,uPx,uLod,uDai,uKi,uHa; uniform sampler2D sO,sH,sA,sS,sZ,sK; out vec4 o;
const vec3 LW=vec3(.2126,.7152,.0722);
vec2 mi(vec2 p){return clamp(1.-abs(1.-abs(p)),vec2(.0008),vec2(.9992));}
vec3 oetf(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float kumo(vec2 p){vec2 w=vec2(vn(p*.7+7.1),vn(p*.7+31.7))-.5;p+=w*1.5;return vn(p)*.62+vn(p*2.13+4.7)*.26+vn(p*4.4+9.2)*.12;}
/* uCam＝焦点距離（幅が 1）・上下の向き・目の高さ・縦横の比 */
vec2 uvOf(vec2 a){return vec2(a.x*uCam.x+.5,.5-a.y*uCam.x*uCam.w);}
vec2 rayOf(vec2 u){return vec2((u.x-.5)/uCam.x,(.5-u.y)/(uCam.x*uCam.w));}
vec3 sekai(vec2 a){float c=cos(uCam.y),s=sin(uCam.y);return vec3(a.x,c-a.y*s,s+a.y*c);}
vec2 modoru(vec3 P){float c=cos(uCam.y),s=sin(uCam.y);P.z-=uCam.z;float d=max(P.y*c+P.z*s,.02);return vec2(P.x,-P.y*s+P.z*c)/d;}
float zz(vec2 u,int k){return exp2(textureLod(sZ,mi(u),0.)[k]*13.);}
float sen(vec2 u,vec2 k){u=clamp(mi(u),vec2(.002),vec2(.998));return textureLod(sS,(u+k)*.5,0.).r;}
bool soto(vec2 u){return u.x<0.||u.x>1.||u.y<0.||u.y>1.;}
vec3 hachi(vec3 c){float r=c.r-max(c.g,c.b);c=max(c-vec3(.62)*max(r,0.)*smoothstep(.2,.55,r/max(c.r,.001)),min(c,vec3(.012,.015,.020)));vec3 g=vec3(.92*c.g,.55*c.g+.43*c.b,.10*c.g+1.02*c.b);return max(mix(vec3(dot(g,vec3(.33))),g,1.35)*1.04,0.);}
vec3 koumori(vec3 c,float d,float e,float s){float l=dot(c,LW),f=0.;for(int i=0;i<2;i++){float t=fract(uT*.10+float(i)*.5),r=2.*exp2(t*8.4),x=log2(d/r);f+=x<0.?exp(x*3.2):exp(-x*x*700.);}
 return vec3(.003,.009,.011)*s+l*mix(vec3(.32,.40,.42),vec3(.085,.150,.165),s)+vec3(.46,.86,.82)*e*(mix(.16,.07,s)+.62*f);}
vec3 keisanki(vec3 c,vec3 P,float e,float g){float l=dot(c,LW);vec3 b=mix(vec3(l),c,.62)*vec3(.50,.60,.70)+vec3(.0,.004,.008);float n=fract(length(P.xy)*.021-uT*.045+vn(P.xy*.13)*.25),a=smoothstep(.0,.06,n)*exp(-n*5.);
 return b+mix(vec3(.80,.70,.50),vec3(1.,.86,.60),smoothstep(.10,.55,l))*(g*(.46+.80*a)+e*(.40+.40*a));}
/* 物のふち：奥行きは画より粗いので、まわりの九つのうち、いちばん色の近い所の奥行きを採る（ふちが階段や二重の線にならない） */
float fuchi(vec2 u,vec3 c,float k){vec2 n=vec2(textureSize(sZ,0)),q[9];float A[9],lo=k,hi=k,b=-9.;for(int i=0;i<9;i++){float a=float(i)*.7854+.3;q[i]=(floor(mi(u+(i<8?vec2(cos(a),sin(a))*1.5/n:vec2(0.)))*n)+.5)/n;A[i]=texelFetch(sZ,ivec2(q[i]*n),0).b*13.;lo=min(lo,A[i]);hi=max(hi,A[i]);}
 if(hi-lo<.12)return k;c=sqrt(c);for(int i=0;i<9;i++){vec3 d=sqrt(textureLod(sO,q[i],uLod+.6).rgb)-c;float w=-dot(d,d);if(w>b){b=w;k=A[i];}}return k;}
/* 空の色（海に映る分）。描いた空と同じ式 */
vec3 sora(vec3 R){float n=length(R),e=max(R.z/n,0.),z=(atan(R.x,R.y)-uSun.x)/.62,t=pow(clamp(e/.62,0.,1.),.62),m=pow(clamp(e/.2,0.,1.),.75);vec3 c=mix(mix(vec3(.86,.70,.50),vec3(.55,.66,.74),m),vec3(.105,.235,.47),t);return c+exp(-z*z-e/.16)*vec3(.42,.27,.11);}
void main(){vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),u0=(px-uFit.xy)/uFit.zw;u0=uZm.xy+(u0-uZm.xy)/uZm.z;
 float cp=cos(uCam.y),sp=sin(uCam.y);vec3 E=vec3(uMv.x,uMv.z,uCam.z+uMv.y);vec2 q=rayOf(u0)-vec2(uMv.x/90.,(uMv.y)/90.);vec3 R=sekai(q),mc=vec3(uMv.x,-E.y*sp+uMv.y*cp,E.y*cp+uMv.y*sp);
 /* 外の景色：視線にそって、手前から奥へ探す。何にも当たらなければ、地面・水面・空（式で決まる） */
 vec2 p=q,uh=vec2(-1.);float z=8000.;if(R.z<-1e-4){z=E.z/-R.z;if(E.y+R.y*z>uKi)z=(E.z+1.35)/-R.z;}
 {float wb=1./z,wa=max(wb,1./13.),f0=-1.,w0=wa;for(int i=0;i<=12;i++){float w=mix(wa,wb,float(i)/12.),k=1./w;p=(q*k+mc.xy)/(k+mc.z);if(i==12)break;float f=1./zz(uvOf(p),0)-1./(k+mc.z);if(f>0.){if(i>0){k=1./mix(w0,w,f0/(f0-f));p=(q*k+mc.xy)/(k+mc.z);}break;}f0=f;w0=w;}}
 z=max(zz(uvOf(p),2)-mc.z,.6);
 vec2 uo=mi(uvOf(p));float zy=textureLod(sZ,uo,0.).b*13.;vec3 P=E+R*z,Pk=E+R*exp2(zy),c=textureLod(sO,uo,uLod).rgb;float riku=smoothstep(.35,.65,sen(uo,vec2(0,1))),sora_=step(6500.,z)*riku,e=sen(uo,vec2(0)),g=sen(uo,vec2(1,0)),mizu=0.;vec3 co=c;bool ok=true;
 if(riku<.999&&R.z<-.0006){ /* 海：低い波の傾きで空を映し、日の側にきらめきを置く */
  vec3 W=E+R*((E.z+1.35)/-R.z);float d=length(W-E),pw=d/(uCam.x*uFit.z*uZm.z)/max(E.z/d,.004);vec2 n=vec2(0.),dr=vec2(.35,.94);float lm=.5;
  for(int i=0;i<13;i++){float k=6.2831853/lm,am=.030*pow(lm,.20)*smoothstep(1.7,.25,pw*max(abs(dr.y),.08)/lm);n+=dr*am*cos(k*dot(dr,W.xy)-sqrt(9.8*k)*uT*.8+float(i)*2.4);dr=mat2(.737,-.676,.676,.737)*dr;if(dr.y<0.)dr=-dr;lm*=1.42;}
  float nagi=smoothstep(.28,.74,kumo(W.xy*vec2(.006,.011)+vec2(0.,uT*.012)));n*=mix(.4,1.25,nagi);vec3 V=normalize(R),Nn=normalize(vec3(-n,1.)),F=reflect(V,Nn);F.z=abs(F.z)+.012+.05*nagi;
  float cs=clamp(dot(-V,Nn),.02,1.),fr=.02+.98*pow(1.-cs,5.);vec3 w=sora(F)*fr*.92+vec3(.010,.052,.062)*(1.-fr);vec2 um=uvOf(vec2(q.x+n.x*.10,2.*tan(-uCam.y)-q.y+n.y*.16));float zr=zz(um,2);if(zr<6000.&&zr>d*.8)w=mix(w,textureLod(sO,mi(um),uLod+2.5).rgb*.85,.55*fr*smoothstep(.3,.7,sen(um,vec2(0,1))));
  float sz=(atan(R.x,R.y)-uSun.x)/.40,sl=pow(max(dot(normalize(F),normalize(vec3(sin(uSun.x)*uSun.y,cos(uSun.x)*uSun.y,1.))),0.),160.);w+=vec3(1.5,1.05,.58)*(sl*1.6+smoothstep(.022,.075,n.y+n.x*.5)*exp(-sz*sz)*.22*smoothstep(1500.,120.,d));
  w=mix(vec3(.80,.68,.52),w,exp(-d/5200.));mizu=1.-riku;c=mix(w,c,riku);P=mix(P,W,mizu);Pk=mix(Pk,W,mizu);zy=mix(zy,log2(d),mizu);sora_*=riku;e*=riku;g*=riku;}
 /* 木：一本ずつの画を、木の立つ所に立てる。枝のうしろの家や塔や空は、枝に引っぱられずに動く */
 float ka=0.,kk=1.;vec2 ku=vec2(0.);for(int i=0;i<2;i++){if(uKy[i]<1.||R.y<.1)continue;float k=(uKy[i]-E.y)/R.y;vec2 t=(uvOf(modoru(E+R*k))-uKr[i].xy)/uKr[i].zw;if(soto(t))continue;t=uKa[i].xy+t*uKa[i].zw;vec4 T=textureLod(sK,t,uLod);if(T.a<=ka)continue;c=mix(c,T.rgb,T.a);ka=T.a;kk=k;ku=t;}
 /* 棚と梁：平らな面として、奥の棚・手前の棚の順に重ねる */
 for(int j=2;j>=0;j--){vec4 ta=uTa[R.x<0.?0:1];float k;if(j==2){if(uHa<1.||R.z<.1)continue;k=(uHa-E.y)/R.y;}else{if(abs(R.x)<.001)continue;k=((R.x<0.?-1.:1.)*(j==0?ta.x:ta.z)-E.x)/R.x;}if(k<.3)continue;vec3 Q=E+R*k;if(j<2&&Q.y>(j==0?ta.y:ta.w))continue;
  vec2 u2=uvOf(modoru(Q));if(soto(u2))continue;float zq=zz(u2,1)/(k+mc.z);if(zq<.93||zq>1.07)continue;vec4 T=textureLod(sH,u2,uLod);if(T.a<.002)continue;float s=sen(u2,vec2(1));c=mix(c,T.rgb,T.a);if(T.a>.5){P=Pk=Q;z=k;zy=log2(k);sora_=0.;mizu=0.;uh=u2;ok=false;}e=mix(e,s,T.a);g=mix(g,s*.4,T.a);}
 /* 机と扉：平らな面として、近づく分だけ正しくずらす */
 for(int i=0;i<2;i++){float k=i==0?(uDai-E.z)/R.z:(1.35-E.y)/R.y;if(k<=.05)continue;vec3 Q=E+R*k;if(i==0&&(Q.y<.35||Q.y>3.2))continue;vec2 ua=uvOf(modoru(Q));ua.y=min(ua.y,.9992);if(i==1)ua.x=mi(ua).x;if(soto(ua))continue;if((textureLod(sZ,mi(ua),0.).a>.5)!=(i==1))continue;vec4 T=textureLod(sA,ua,uLod);if(T.a<.002)continue;c=mix(c,T.rgb,T.a);if(T.a>.5){P=Pk=Q;z=k;zy=1.;sora_=0.;mizu=0.;ok=false;}e*=1.-T.a;g*=1.-T.a;}
 /* 受けとり方の影：太陽の光にそって地面まで下ろした場所で決めるので、棚にも幹にも壁にも、ひと続きに落ちる。沖から手前へ流れる */
 if(ok&&mizu<.5){vec3 r=sekai(rayOf(uo));sora_=r.z>.004?1.-smoothstep(.04,.14,distance(sqrt(co),sqrt(clamp(sora(r),0.,1.)))):0.;if(sora_<.95){zy=fuchi(uo,co,zy);z=exp2(zy);P=Pk=E+R*z;}}   /* 空は、描いた空の式と色をくらべて見分ける */
 if(ok&&ka>.002){if(max(ka,sora_)>.5){P=Pk=E+R*kk;z=kk;zy=log2(kk);}sora_*=1.-ka;mizu*=1.-ka;e=mix(e,.8,ka);g=mix(g,.3,ka);}else ka=0.;
 vec2 S=Pk.xy-vec2(sin(uSun.x),cos(uSun.x))*uSun.y*.3*Pk.z,k=S*pow(dot(S,S)+120.,-.27)*.46;vec3 m=vec3(0.);
 vec2 w=vec2(uT*.012,uT*.070);vec3 v=vec3(kumo(k+w+vec2(3.7,1.3)),kumo(k*.93+w*1.2+vec2(17.2,8.6)),kumo(k*1.07+w*.85+vec2(41.5,23.9)));m=smoothstep(9.6,7.2,zy)*uKg*(1.-sora_)*.92*smoothstep(vec3(.59),vec3(.68),v);
 vec3 ys=vec3(0.);float zen=0.;for(int i=0;i<4;i++){vec4 b=uYubi[i];if(b.w<=0.)continue;zen=max(zen,smoothstep(.6,1.6,b.z));vec2 dv=(u0-b.xy)*vec2(1.,1./uCam.w);float rr=length(dv)+(vn(dv*9.+b.xy*13.+uT*.05)-.5)*.11*min(b.z*3.,1.),x=1.-smoothstep(b.z*.62,b.z,rr);x*=b.w;float kd=uYk[i];m*=1.-x*.9;ys*=1.-x*.9;if(kd<.5)ys.x=max(ys.x,x);else if(kd<1.5)ys.y=max(ys.y,x);else ys.z=max(ys.z,x);}
 ys.yz*=1.-.85*sora_*(1.-zen);m=max(m,ys);
 if(m.x+m.y+m.z>.002){vec3 a=c;
  if(ys.x>.01&&mizu<.5&&z>3.2){vec4 t2=soto(uh)?vec4(0.):textureLod(sH,uh,uLod+2.2);vec3 h=textureLod(sO,uo,uLod+2.2).rgb;if(ka>.002){vec4 t3=textureLod(sK,ku,uLod+1.6);h=mix(h,t3.rgb,t3.a);}h=mix(h,t2.rgb,t2.a);a=mix(c,h,.72*ys.x);}   /* 細かい形は、やわらかくぼける */
  float w0=(1.-m.x)*(1.-m.y)*(1.-m.z);vec3 s=c*w0+hachi(a)*m.x+koumori(c,length(P-E),e,ys.y/max(m.y,.001))*m.y+keisanki(c,P,e,g)*m.z;c=s/max(w0+m.x+m.y+m.z,.001);}
 c=oetf(c);o=vec4(c+(h21(px+fract(uT)*61.)-.5)/255.,1.);}`;

const B = root.dataset.base || 'img/qv/', K = root.dataset.v ? '?v=' + root.dataset.v : '', RM = matchMedia('(prefers-reduced-motion: reduce)'), SP = matchMedia('(max-width:760px)'), en = () => document.documentElement.lang.startsWith('en');
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), stage = root.querySelector('.qv-ma'), img = stage.querySelector('img'), cap = root.querySelector('.qv-kao'), tags = [...root.querySelectorAll('.qv-fuda')], hon = root.querySelector('.qv-hon');
const NAME = [['ミツバチの目〈模式〉', 'Bee vision · model'], ['コウモリの耳〈模式〉', 'Bat echoes · model'], ['計算機の輪郭検出〈模式〉', 'Edge detection · model']], DOGU = { glasses: 0, phones: 1 },
  DN = { glasses: ['ミツバチの目〈模式〉', 'Bee vision · model'], phones: ['コウモリの耳〈模式〉', 'Bat echoes · model'], dial: ['ときのダイヤル', 'Time Dial'], lantern: ['じかんランタン', 'Time Lantern'], hat: ['なりきりぼうし', 'Be-Someone Hat'], glove: ['さわれるグローブ', 'Touch Glove'] };
let scr = 0, susumu = 0, gl, pr, U, M, F, nm = '', on = false, raf = 0, last = 0, T = 40, T0 = 40, dpr = 1, slow = 0, tx = 0, ty = 0, cx = 0, cy = 0, sel = -1, zoom = [.5, .5, 1], kind = -1, kg = 0;
const yubi = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, r: 0, a: 0, k: 0, on: false }));
function setup() {
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!root.dataset.keep }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, a = sh(gl.VERTEX_SHADER, VS), b = sh(gl.FRAGMENT_SHADER, FS); pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); pr._b = b; gl.bindVertexArray(gl.createVertexArray()); gl.disable(gl.DITHER);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); cv.remove(); gl = null; nm = ''; }); return cv;
}
const bmp = async (n, o) => createImageBitmap(await (await fetch(B + n + K)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o });
async function load() {
  const want = SP.matches ? 'sp' : 'pc'; if (nm === want) return; nm = want; let cv = stage.querySelector('canvas');
  try {
    if (!cv) { cv = setup(); if (!cv) return; }
    const [m, ...I] = await Promise.all([fetch(B + want + '.json' + K).then(r => r.json()), ...['oku', 'hey', 'mae', 'sen', 'z', 'ki'].map(k => bmp(want + '_' + k + '.webp'))]); if (nm !== want) return;
    const ext = gl.getExtension('KHR_parallel_shader_compile'); while (ext && !gl.getProgramParameter(pr, ext.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16));
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(pr._b) || gl.getProgramInfoLog(pr));
    gl.useProgram(pr); U = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(pr, i).name; U[q.replace('[0]', '')] = gl.getUniformLocation(pr, q); }
    I.forEach((b, i) => { const c = i < 3 || i > 4, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (i !== 4) gl.texImage2D(gl.TEXTURE_2D, 0, c ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); else okuyuki(b); if (c) gl.generateMipmap(gl.TEXTURE_2D); [['MIN_FILTER', c ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], v)); gl.uniform1i(U['s' + 'OHASZK'[i]], i); b.close(); });
    M = m; T0 = T; kg = 0; fit(); draw(); if (!cv.isConnected) stage.append(cv); root.classList.add('qv-on'); go();
  } catch (e) { nm = ''; console.warn('qualiaverse', e); }
}
/* 奥行き：上半分＝大きい位、下半分＝小さい位。合わせて、なめらかに読める細かい数にする。四つめは扉の印 */
function okuyuki(b) { const w = b.width, h = b.height / 2, c = new OffscreenCanvas(w, h * 2), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, w, h * 2).data, n = w * h * 4, o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (d[i] * 16 + (d[i + n] >> 4)) / 4095; for (let i = 0; i < n; i += 4) o[i + 3] = d[i + n + 2] & 1; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, o); }
/* 画は、少し大きめに描いてある（動いても端が出ない）。画面いっぱいに覆い、はみ出す分を切る */
function fit() { if (!M) return; const W = stage.clientWidth, H = stage.clientHeight, w = Math.max(W, H * M.asp) * M.over; F = [(W - w) / 2, (H - w / M.asp) * .68, w, w / M.asp]; fuda(); }
const uv = (x, y) => [zoom[0] + ((x - F[0]) / F[2] - zoom[0]) / zoom[2], zoom[1] + ((y - F[1]) / F[3] - zoom[1]) / zoom[2]];
const mv = () => { const t = RM.matches ? 0 : T, y = cl((t - T0 - .9) / 4); return [(cx * .13 + Math.sin(t * .17) * .02) * y, (cy * .06 + Math.sin(t * .11) * .012) * y, susumu]; };
/* 世界の一点が、画面のどこに見えるか：[画の中の横, 縦, 画面の x, y, 遠さ] */
function doko(q) { const m = mv(), c = Math.cos(M.pit), s = Math.sin(M.pit), X = q[0] - m[0], Y = q[1] - m[2], Z = q[2] - M.cz - m[1], d = Y * c + Z * s; if (d < .5) return null; const u = (X / d + m[0] / 90) * M.f + .5, v = .5 - ((Z * c - Y * s) / d + m[1] / 90) * M.f * M.asp; return [u, v, F[0] + (zoom[0] + (u - zoom[0]) * zoom[2]) * F[2], F[1] + (zoom[1] + (v - zoom[1]) * zoom[2]) * F[3], d]; }
function fuda() { if (!M || !M.fuda) return; for (const e of [...tags, hon]) { const q = e && M.fuda[e.dataset.b]; if (!q) continue; const p = doko(q); e.style.visibility = p ? '' : 'hidden'; if (!p) continue; e._u = p; const [, , x, y] = p, w = e.offsetWidth / 2 + 8; if (e === hon) { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; continue; } e.style.transform = `translate(${cl(x, w, stage.clientWidth - w).toFixed(1)}px,${cl(y, e.offsetHeight + (stage.clientWidth < 761 ? 30 : 48), stage.clientHeight - 30).toFixed(1)}px) translate(-50%,-100%)`; } }
function draw() {
  if (!gl || !M) return; const W = Math.round(stage.clientWidth * dpr), H = Math.round(stage.clientHeight * dpr), c = gl.canvas; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } gl.viewport(0, 0, W, H);
  const f = (k, ...v) => U[k] && gl['uniform' + v.length + 'f'](U[k], ...v), az = M.sun[0] * Math.PI / 180, ct = 1 / Math.tan(M.sun[1] * Math.PI / 180); f('uDai', M.dai); f('uKi', M.kishi); f('uHa', M.hari); gl.uniform4fv(U.uTa, M.tana); const kg2 = k => new Float32Array(8).map((_, i) => (M.kigi[i >> 2] || { r: [2, 2, 1, 1], a: [0, 0, 1, 1] })[k][i & 3]); gl.uniform4fv(U.uKr, kg2('r')); gl.uniform4fv(U.uKa, kg2('a')); f('uKy', ...[0, 1].map(i => (M.kigi[i] || { y: 0 }).y));
  f('uRes', W, H); f('uCam', M.f, M.pit, M.cz, M.asp); f('uFit', ...F.map(v => v * dpr)); f('uSun', az, ct); f('uMv', ...mv()); f('uZm', ...zoom); f('uT', T); f('uKg', kg); f('uPx', Math.max(1, dpr)); f('uLod', Math.max(0, Math.log2(M.w / (F[2] * dpr * zoom[2])) - .25));
  gl.uniform4fv(U.uYubi, yubi.flatMap(b => [b.x, b.y, b.r, b.a])); f('uYk', ...yubi.map(b => b.k)); gl.drawArrays(gl.TRIANGLES, 0, 3); fuda();
}
function step(now) {
  raf = 0; if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || .016); if (last) { slow = slow * .95 + (now - last > 26 ? 1 : 0) * .05; if (slow > .5 && dpr > .75) { dpr = Math.max(.75, dpr * .85); slow = 0; } } last = now;
  const rm = RM.matches; if (!rm) T += dt; const e = k => rm ? 1 : 1 - Math.exp(-dt * k); cx += (tx - cx) * e(3); cy += (ty - cy) * e(3); kg += (1 - kg) * (rm ? 1 : 1 - Math.exp(-dt * .9));
  const s = sel < 0 ? null : tags[sel]._u, sp = s && M.fuda[tags[sel].dataset.b], z = s ? [s[0], s[1], sp[3] || 1.5] : [zoom[0], zoom[1], 1]; if (s && zoom[2] < 1.002) { zoom[0] = s[0]; zoom[1] = s[1]; } const ms = rm ? 0 : sp ? (sp[4] || 0) * .25 : 0; susumu += (ms - susumu) * e(3.4); for (let i = 0; i < 3; i++) zoom[i] += (z[i] - zoom[i]) * e(3.2);
  let act = false; for (const b of yubi) { if (b.on) { b.r += ((b.zen ? 2.4 : SP.matches ? .30 : .17) - b.r) * e(b.zen ? 3 : 5); b.a = Math.min(1, b.a + (rm ? 1 : dt * 12)); act = true; } else if (b.a > 0) { b.a = Math.max(0, b.a - (rm ? 1 : dt * .22)); b.x -= dt * .006; b.r += dt * .010; act = true; } }
  draw(); const moving = act || Math.abs(ms - susumu) > .002 || Math.abs(tx - cx) + Math.abs(ty - cy) > .002 || Math.abs(z[2] - zoom[2]) > .002; if (!rm || moving) raf = requestAnimationFrame(step); else last = 0;
}
function go() { if (on && M && gl && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } }
function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
const say = t => { if (!cap) return; cap.textContent = t[+en()]; cap.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => cap.classList.remove('on'), 4200); };
function touch(x, y, k) { if (!M) return; const b = yubi.find(b => b.on) || yubi.reduce((a, c) => c.a < a.a ? c : a), [u, v] = uv(x, y); if (!b.on) { b.r = SP.matches ? .10 : .055; b.a = .55; b.on = true; b.zen = false; b.k = kind = k ?? (kind + 1) % 3; say(NAME[b.k]); } b.x = u; b.y = v; go(); if (last === 0) draw(); return b; }
const hanasu = () => yubi.forEach(b => b.on = false), at = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
let down = false;
stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.qv-fuda,.qv-hon')) return; const [x, y] = at(e), t = tsukue(x, y); if (t) { say(DN[t]); dispatchEvent(new CustomEvent('qv-dogu', { detail: { id: t } })); if (t in DOGU) hiraku(DOGU[t], DN[t]); return; } down = true; touch(x, y); });
/* 机の上の道具をさわる：名前が出る。めがねとヘッドホンは、その受けとり方がまん中からひらいて、空も端も、段の全部を変える（5 秒） */
function tsukue(x, y) { if (!M || !M.dogu || sel >= 0) return null; let r = null, b = 1; for (const k in M.dogu) { const q = M.dogu[k], p = doko(q); if (!p) continue; const n = Math.hypot(x - p[2], y - p[3]) / Math.max(24, q[3] * M.f * F[2] / p[4] * .6); if (n < b) { b = n; r = k; } } return r; }
function hiraku(k, n) { hanasu(); const b = touch(stage.clientWidth * .5, stage.clientHeight * .5, k); if (b) b.zen = true; if (n) say(n); clearTimeout(hiraku.t); hiraku.t = setTimeout(() => { if (!down) hanasu(); }, 5000); }
addEventListener('pointermove', e => { if (!on || !M) return; const [x, y, r] = at(e); if (e.pointerType === 'mouse' || down) { tx = cl(x / r.width * 2 - 1, -1, 1); ty = cl(1 - y / r.height * 2, -1, 1); } if (down) touch(x, y); else go(); }, { passive: true });
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { if (down) { down = false; hanasu(); } });
addEventListener('scroll', () => { if (!on) return; const r = stage.getBoundingClientRect(); if (SP.matches) tx = cl((r.top + r.height / 2 - innerHeight / 2) / innerHeight * 1.2, -1, 1); go(); }, { passive: true });
const pick = i => { sel = sel === i ? -1 : i; tags.forEach((e, n) => { e.classList.toggle('on', n === sel); e.classList.toggle('off', sel >= 0 && n !== sel); e.querySelector('button').setAttribute('aria-expanded', n === sel); }); go(); };
tags.forEach((e, i) => e.querySelector('button').addEventListener('click', ev => { ev.stopPropagation(); pick(i); }));
if (hon) hon.addEventListener('click', ev => { ev.stopPropagation(); const i = tags.findIndex(t => t.dataset.b === 'kiroku'); if (sel !== i) pick(i); });
stage.addEventListener('click', e => { if (sel >= 0 && !e.target.closest('.qv-fuda')) pick(sel); }); root.addEventListener('keydown', e => { if (e.key === 'Escape' && sel >= 0) pick(sel); });
/* 道具から：いきものメガネ＝ミツバチの目、ききみみヘッドホン＝コウモリの耳 が、まん中からひらく */
addEventListener('dogu', e => { const k = DOGU[e.detail && e.detail.id]; if (k !== undefined && M) hiraku(k); });
new IntersectionObserver(r => { if (r.some(x => x.isIntersecting)) load(); }, { rootMargin: '1400px 0px' }).observe(stage);
new IntersectionObserver(r => { on = r[r.length - 1].isIntersecting; on ? go() : stop(); }).observe(stage);
document.addEventListener('visibilitychange', () => document.hidden ? stop() : go()); new ResizeObserver(() => { dpr = Math.min(devicePixelRatio || 1, SP.matches ? 2 : 1.5); fit(); if (M) { draw(); go(); } }).observe(stage); SP.addEventListener('change', load); RM.addEventListener('change', go);
window.Qualiaverse = { state: () => ({ nm, on, dpr, T, sel, kind, zoom, yubi: yubi.map(b => ({ ...b })) }), ten: p => M && doko(p), hi: () => M && M.sun, set: o => { if ('T' in o) T = o.T; if ('kg' in o) kg = o.kg; if ('susumu' in o) susumu = scr = o.susumu; draw(); }, draw, doko: k => { const p = doko(M.dogu[k] || M.fuda[k]), r = stage.getBoundingClientRect(); return p && [p[2] + r.left, p[3] + r.top]; } };
})();
