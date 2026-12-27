/* © mitsulab. 氷川参道の背景。写実の一つの景色の中で、受けとり方が、雲の影のように奥から移ってくる（WebGL2・四角一枚）。見え方はどれも模式。
   画と奥行きは mitsulab が自分の 3D から描いたもの。奥行きから画素ごとの場所（右・上・奥、m）を戻し、風も、雲の影も、線も、その場所の上に落とす。同じ形を敷きつめた模様は使わない */
(() => {
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes,uPg; uniform vec4 uR,uCam,uGap,uKo,uDo,uKi; uniform vec3 uMv,uLk,uYo; uniform float uPiv,uT,uW,uB,uEx,uLod,uLe,uCol,uKz,uTL,uP,uRv,uKh,uBk,uAk; uniform int uA,uV,uG,uH; uniform sampler2D sD,sE,sK,sM,sA,sH,sY; out vec4 o;
const vec3 LW=vec3(.2126,.7152,.0722); const float ME=1.572;   /* 目の高さ */
/* 画の外へわずかに出た所は、折り返して読む（端に帯を出さない） */
vec2 mi(vec2 p){return clamp(1.-abs(1.-abs(p)),vec2(.0006),vec2(.9994));}
float zof(float l){return 2.*exp2(l*8.22881869);}
float D(vec2 p){return textureLod(sD,mi(p),0.).r;}
vec2 moji(vec2 p){return textureLod(sM,vec2(p.x/uRes.x,(p.y+uPg.x)/uPg.y),0.).rg;}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);}
const mat2 R2=mat2(.80,.60,-.60,.80);
float fb(vec2 p){float n=vn(p)*.56;p=R2*p*2.03+3.7;n+=vn(p)*.29;p=R2*p*2.11+1.3;return n+vn(p)*.15;}
vec3 oetf(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
vec2 uvOf(vec2 a){return vec2(a.x*uCam.x/uCam.w+uCam.y,uCam.z-a.y*uCam.x);}
vec2 rayOf(vec2 u){return vec2((u.x-uCam.y)*uCam.w,uCam.z-u.y)/uCam.x;}
vec3 look(vec2 u,float d){vec3 c=vec3(0.);if(uLk.x>.002)c+=uLk.x*textureLod(sA,u,uLod+d).rgb;if(uLk.y>.002)c+=uLk.y*textureLod(sH,u,uLod+d).rgb;if(uLk.z>.002)c+=uLk.z*textureLod(sY,u,uLod+d).rgb;return c;}
/* やわらかいぼけ。r＝画素。点の並びはひまわり（向きの癖が出ない） */
vec3 boke(vec2 u,float r){vec3 s=vec3(0.);float d=log2(max(r*.55,1.));for(int i=0;i<11;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/11.)*r;s+=look(u+vec2(cos(a),sin(a))*q/uR.zw,d);}return s/11.;}
vec2 gU;float gB=0.,gQ=1.,gE=0.,gY=0.,gS=0.;   /* 文字のそばの静けさ、物の稜線、景色の明るさ、空 */
void sen(vec2 u){gE=textureLod(sE,mi(u),uLe).r*(1.-smoothstep(.985,1.,textureLod(sD,mi(u),3.).r));gE=gE*gE*(3.-2.*gE);}   /* 枝先のこみ合った所は、画のほうで弱くしてある */
/* 雲の影：場所の上をゆっくり通る。1＝日なた */
float kumo(vec3 P){vec2 q=vec2(P.x+P.y*.45,P.z)*.062+vec2(uT*.019,uT*-.008);return smoothstep(.34,.60,fb(q));}
float kumoB(){float z=min(zof(gB),15.);return kumo(vec3(rayOf(gU)*z,z));}   /* ぼけた景色の雲の影：ならした奥行きで、遠くは同じ距離に（物のふちに、細い線や輪を出さない） */
/* 空：青さで見分ける（枝のすきまの小さな空まで、なめらかに）。夕方の地平に近い、淡く明るい空は、明るさと色のうすさで見分ける（木や鳥居は、明るくても色が濃い） */
float sora(vec3 c,float h){float Y=dot(c,LW),b=(c.b-c.r)/(Y+.02);return max(smoothstep(.12,.42,b),smoothstep(-.34,-.06,b)*smoothstep(.32,.52,Y))*smoothstep(1.7,3.4,h);}
/* 人 */
vec3 hito(vec2 u,vec3 P){vec3 c=uBk>.3?boke(mix(u,gU,smoothstep(.3,5.,uBk)),uBk):look(u,0.);float Y=dot(c,LW),hi=smoothstep(.07,.32,Y)*(1.-gS)*(1.-sora(c,P.y+ME)),k=mix(1.,uBk>.3?mix(kumo(P),kumoB(),smoothstep(.3,2.,uBk)):kumo(P),(uLk.x+uLk.y)*uKz*.6);return c*mix(vec3(mix(.93,1.,k)),mix(vec3(.47,.56,.70),vec3(1.),k),hi)*uEx*(1.+uAk*(gQ*1.3333-.3333)*exp(-Y*20.));}
/* ミツバチ：緑・青・紫外の三つの受け口を、黄緑・青緑・深い青に置きかえた模式。赤は受けとれないので沈む。混ざった色も、混ざったまま移る（足し算だけの置きかえ） */
vec3 hachi(vec2 u,vec3 P){float f=uCam.x*uR.w;vec2 q=rayOf(u);vec3 c=boke(gU,f*(.0030+.0026*dot(q,q)));c=min(c,vec3(1.));vec3 k=vec3(.40*c.g+.02*c.r,.60*c.g+.14*c.b,.10*c.g+.98*c.b);float l=dot(k,LW);k=mix(vec3(l),k,1.22);return max(k,0.)*mix(.78,1.,kumoB())*uEx*1.30;}
/* コウモリ：自分の声が返ってきた所から、物の縁がうかぶ。深い青緑のままで、黒くつぶさない */
float koe(float d){float e=0.;for(int i=0;i<2;i++){float t=mod(uT*.92+float(i)*3.1,6.2),r=1.2+13.*t,x=(d-r)/(1.6+r*.16);e+=x>0.?exp(-x*x*3.):exp(x*.62);}return min(e,1.25)/(1.+d*.020);}
vec3 koumori(vec2 u,vec3 P){sen(u);float d=length(P),e=koe(d),K=textureLod(sK,mi(u),0.).r,Y=dot(look(u,4.6),LW),t=dot(look(u,1.2),LW)/(Y+.02);
 float b=(.16+.84*K)*(.78+.22*clamp(t,.4,1.6))*exp(-d*.030)*(1.-smoothstep(.90,1.,textureLod(sD,mi(u),2.4).r));vec3 c=vec3(.0060,.0225,.0290)+vec3(.075,.220,.226)*b*(.34+.62*e);return c+vec3(.50,.90,.86)*gE*(.07+.80*e)*exp(-d*.012)*gQ;}
/* 計算機：写実の上で、物の稜線だけが、その場の光をうけて細く光る。明るさは足もとから枝先へ伝わっていく */
vec3 keisanki(vec2 u,vec3 P){vec3 c=hito(u,P);sen(u);float Y=dot(c,LW),s=(P.y+ME)*.070+length(P.xz)*.011+.10*vn(P.xz*.8),a=0.;for(int i=0;i<2;i++){float x=fract(uT*.055+float(i)*.5)*1.7-.15-s;a+=smoothstep(0.,.05,x)*exp(-max(x,0.)*6.);}
 vec3 k=mix(vec3(.44,.84,.82),vec3(1.,.94,.80),smoothstep(.04,.42,Y));return c*mix(1.,.72,1.-max(gS,sora(c,P.y+ME)))+k*gE*(.09+.62*Y+.08*uLk.z)*(.55+1.9*a)*mix(.4,1.,gQ);}
/*T*/
/* 景色の露出を下げる：一面はわずかに、文字のそばだけは深く。章のあいだの間（uGap）では元の明るさに戻す */
vec3 yomu(vec2 px){float b=.17*uRes.y;
 float g=max(smoothstep(uGap.x,uGap.x+b,px.y)*(1.-smoothstep(uGap.y-b,uGap.y,px.y)),smoothstep(uGap.z,uGap.z+b,px.y)*(1.-smoothstep(uGap.w-b,uGap.w,px.y)));return uCol*vec3(1.-g,moji(px));}
float kotoba(vec2 px){vec2 d=(px-uKo.xy)/vec2(uKo.z+.16*uRes.y,uKh*uRes.y);float r=dot(d*d,d*d);return uKo.w*(1.-smoothstep(.0,1.15,sqrt(r)));}
/* 犬：青と黄の二つの受け口。細かい所は人より少しぼやける */
vec3 inuK(vec2 u,vec3 P){vec3 c=boke(u,uCam.x*uR.w*.0018);float g=.34*c.r+.66*c.g,Y=dot(c,LW);return mix(vec3(Y),vec3(g,g,c.b),.9)*mix(.78,1.,kumo(P))*uEx;}
/* 25＝幹を伝わる低い音：幹（uKi＝右・奥、m）から、地面と木を輪が渡り、触れた所がゆれる。27＝気づきの重なり：日なたと、弱い音の輪 */
float wa(float d){return pow(.5+.5*sin(d*1.9-uT*3.4),3.)*exp(-d*.10);}
vec3 oto(vec2 u,vec3 P){vec2 v=P.xz-uKi.xy;float d=length(v)+.35*abs(P.y+ME-.5),a=exp(-d*.20),s=sin(d*1.9-uT*3.4);vec3 c=hito(u+vec2(s,.6*s)*a*.0020,P);sen(u);float Y=dot(c,LW),w=wa(d);return mix(vec3(Y),c,.62)*(.46+2.0*w)*mix(vec3(1.),vec3(1.22,1.,.72),w)+vec3(1.,.84,.60)*w*(.020+.05*gE*gQ);}
vec3 kasa(vec2 u,vec3 P){vec2 v=P.xz-uKi.xy,q=(P.xz-uKi.zw)*vec2(1.,.8);float d=length(v)+.35*abs(P.y+ME-.5);vec3 c=hito(u,P);return c*(1.+.30*wa(d))+c*vec3(1.,.80,.46)*.55*exp(-dot(q,q)*.9);}
/* 21〜24＝冒頭で、こびとが連れてくる見え方（道具の見え方を足したあとも同じ番号で使える） */
vec3 mieru(int v,vec2 u,vec3 P){if(v==1||v==21)return hachi(u,P);if(v==2||v==22)return koumori(u,P);if(v==3)return keisanki(u,P);if(v==23){vec3 c=keisanki(u,P);return c*.56+vec3(.50,.96,.90)*gE*.44*mix(.5,1.,gQ)*smoothstep(-1.5,-1.2,P.y);}if(v==24)return inuK(u,P);if(v==25)return oto(u,P);if(v==27)return kasa(u,P);return hito(u,P);}
/* 目がずれたとき、画素 q に見えるのは画のどこか（w＝1/奥行き） */
vec2 zu(vec2 q,float w){return q+(uMv.xy-q*uMv.z)*w-uMv.xy/uPiv;}
void main(){vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),u0=(px-uR.xy)/uR.zw,q=rayOf(u0),p=q;float z=0.,l=0.;
 for(int i=0;i<6;i++){float w=.3333-.05555*float(i),k=zof(D(uvOf(zu(q,w))));if(k*(w-.0278)<=1.){z=k;break;}}   /* 手前から奥へさがす：近い幹が、うしろの空を正しくかくす */
 if(z==0.)z=zof(D(uvOf(zu(q,0.))));p=zu(q,1./z);for(int i=0;i<2;i++){z=zof(D(uvOf(p)));p=zu(q,1./z);}{float k=zof(D(uvOf(p)));if(k<z*.88){z=k;p=zu(q,1./z);}}   /* 幹のうしろから出てきた所は、となりの奥の景色でうめる */
 gU=uvOf(p);if(uBk>.3||uA==1||uV==1||uG==1||uG==5||uG==21||uH==21){vec2 t=q;for(int i=0;i<2;i++)t=zu(q,1./zof(textureLod(sD,mi(uvOf(t)),4.6).r));gU=uvOf(t);gB=textureLod(sD,mi(gU),4.6).r;}   /* ぼかすときは、奥行きもならして読む（物のふちに段を出さない） */
 vec3 P=vec3(p*z,z);{float h=P.y+ME,a=.050*smoothstep(3.4,11.,h)*uKz/z,s=P.x*.21+z*.13;p+=a*vec2(sin(uT*1.1+s)+.5*sin(uT*2.3+s*2.7+P.y*.6),.45*sin(uT*1.4+s*1.6+P.y*.5));}   /* 高い枝ほど、風でわずかに動く */
 vec2 u=uvOf(p);l=D(u);z=zof(l);P=vec3(p*z,z);gS=smoothstep(.93,.985,uBk>.3?mix(l,gB,smoothstep(.3,2.,uBk)):l);vec3 y=yomu(px);gQ=1.-.75*y.y;
 vec3 c;if(uW<=0.||uW>=1.||uA==uV||uH>0)c=mieru(uH>0?uH:uW>=1.?uV:uA,u,P);else{   /* 移り変わり：雲の影のようなやわらかい形が、奥から手前へ、道と木の上を渡る */
  float ls=textureLod(sD,mi(u),4.4).r,n=fb(vec2(p.x*3.2,ls*7.)+4.),r=.05+.74*(1.-px.y/uRes.y)+.15*ls+.22*(n-.5);r=mix(r,1.-r,uRv);float x=mix(-uB,1.+uB,uW)-r,m=1.-smoothstep(-uB,uB,x);
  c=vec3(0.);if(m>.002)c+=m*mieru(uA,u,P);if(m<.998)c+=(1.-m)*mieru(uV,u,P);}
 if(uG>0){float r=length((px-uDo.xy)*vec2(1.,.86)),b=uDo.w,m=1.-smoothstep(uDo.z-b,uDo.z+b,r+(fb(px/uRes.y*3.1+vec2(uT*.03,0.))-.5)*b*1.9);if(m>.002)c=mix(c,mieru(uG,u,P),m);}
 c*=mix(1.,uYo.x,y.x)*mix(vec3(1.),uYo.y*mix(vec3(1.),vec3(.66,.95,1.26),max(gS,sora(c,P.y+ME))),y.y);c*=mix(1.,1./(1.+dot(c,LW)*uYo.z),y.y);float kt=kotoba(px);c*=mix(1.,.54,kt);c*=mix(1.,1./(1.+dot(c,LW)*2.9),kt);
 c=oetf(c);o=vec4(c+(h21(px+fract(uT)*61.)-.5)/255.,1.);}`;

const KEY = 'DEKMAHYC';   /* D＝距離、E＝稜線、K＝面の向き、M＝文字の地図、A・H・Y＝朝・昼・夕の色、C＝地形と昔の道（道具の章だけ） */
class Umwelt {
  constructor(cv, meta) {
    this.cv = cv; this.m = meta; const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!meta.keep });
    if (!gl) throw new Error('webgl2'); this.tex = {}; gl.bindVertexArray(gl.createVertexArray()); gl.disable(gl.DITHER); this.ext = gl.getExtension('KHR_parallel_shader_compile'); this.q = this.make(FS);
  }
  make(fs) { const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), s = [sh(gl.VERTEX_SHADER, VS), sh(gl.FRAGMENT_SHADER, fs)]; for (const x of s) gl.attachShader(p, x); gl.linkProgram(p); return { p, s }; }
  ready(q = this.q) { const gl = this.gl; return !this.ext || gl.getProgramParameter(q.p, this.ext.COMPLETION_STATUS_KHR); }
  link(q = this.q) { const gl = this.gl, p = q.p, u = {}; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(q.s.map(x => gl.getShaderInfoLog(x) || '').join('') + gl.getProgramInfoLog(p)); const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } gl.useProgram(p); [...KEY].forEach((k, i) => gl.uniform1i(u['s' + k] ?? null, i)); this.u = u; this.p = p; }
  /* 道具の見え方を足した描き手を、裏で用意して、できたら入れかえる */
  async more(T) { const q = this.make(FS.replace('/*T*/', T).replace('c=mix(c,mieru(uG,u,P),m)', 'c=mix(c,uG>20?mieru(uG,u,P):dogu(uG,u,P),m)')); while (!this.ready(q)) await new Promise(r => setTimeout(r, 60)); this.link(q); }
  /* 文字のある所の地図 */
  map(w, h, a) { const gl = this.gl, t = this.tex.M || (this.tex.M = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, a); this.wrap(gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE); }
  wrap(a, b, c) { const gl = this.gl; [['MIN_FILTER', a], ['MAG_FILTER', b], ['WRAP_S', c], ['WRAP_T', c]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], v)); }
  put(k, bmp, X = this.tex) { const gl = this.gl, t = X[k] || (X[k] = gl.createTexture()), d = 'DEK'.includes(k), mip = k !== 'K'; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (d) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, bmp); else if (k === 'C') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp); X.tw = bmp.width; } if (k === 'E') X.ew = bmp.width;
    if (mip) gl.generateMipmap(gl.TEXTURE_2D); this.wrap(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, d ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT); }
  /* s = {a,b,w（0〜1）,lk:[朝,昼,夕],ex,mv:[x,y,z],t,kz 風の強さ,rect:[x,y,w,h],col:文字を読ませる強さ,pg:[画面の上端のページでの位置,ページの高さ],gap:[上,下,上,下]（css px）,g 道具の見え方,dg:[x,y,半径,ふち],W,H,dpr} */
  draw(s) {
    const gl = this.gl, c = this.cv, W = Math.round(s.W * s.dpr), H = Math.round(s.H * s.dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H); const m = s.m || this.m, tx = s.tx || this.tex, u = this.u, sc = v => v * s.dpr, r = s.rect.map(sc), pg = s.pg || [0, 1], gp = s.gap || [-9, -8, -9, -8], ko = s.ko || [0, 0, 1, 0], f = (k, ...v) => u[k] !== undefined && gl['uniform' + v.length + 'f'](u[k], ...v);
    f('uRes', W, H); f('uR', ...r); f('uCam', m.f, m.hx, m.hy, m.asp); f('uMv', ...s.mv); f('uPiv', m.piv || 4); f('uT', s.t); f('uTL', s.tl || 0); f('uP', s.ps || 0); f('uRv', s.rev || 0); f('uKz', s.kz ?? 1); f('uW', s.a === s.b ? 0 : s.w); f('uB', s.band || .20); f('uLk', ...s.lk); f('uEx', s.ex); f('uAk', s.ak || 0); f('uLod', Math.max(0, Math.log2((tx.tw || 1440) / r[2]))); f('uLe', Math.max(0, Math.log2((tx.ew || 1440) / r[2])));
    f('uCol', s.col || 0); f('uPg', sc(pg[0]), sc(pg[1])); f('uGap', ...gp.map(sc)); f('uYo', ...(s.yo || [.86, 1, 7])); f('uKo', sc(ko[0]), sc(ko[1]), sc(ko[2]), ko[3]); f('uKh', ko[4] || .17); f('uBk', sc(s.bk || 0)); f('uDo', ...(s.dg || [0, 0, -9, 1]).map(sc)); gl.uniform1i(u.uA, s.a); gl.uniform1i(u.uV, s.b); gl.uniform1i(u.uG ?? null, s.g || 0); gl.uniform1i(u.uH ?? null, s.g0 || 0); f('uKi', ...(s.ki || [0, 4, 0, 4]));
    if (!this.tex.M) this.map(1, 1, new Uint8Array(1));
    [...KEY].forEach((k, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, k === 'M' ? this.tex.M : tx[k] || tx.A || null); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
window.UmweltView = Umwelt;
})();
/* ══ HP の TOP：景色は最初から最後まで写実の参道。受けとり方が替わるのは、章と章のあいだの、言葉のない所（.uv-ma）だけ。
   一つの間に駅を二つ置く：①別の受けとり方へ（光は前のまま） ②人の目へ戻る（光は次の章の時刻）。
   回線が遅い・動きを減らす設定・WebGL が使えないときは、写実の一枚だけで成り立つ */
(() => {
  const top = document.getElementById('top'), stick = top && top.querySelector('#sdHero .sd-stick'), img = stick && stick.querySelector('.sd-poster'); if (!img) return;
  const V = window.UmweltView, B = 'img/view/', K = '?v=2', en = () => (document.documentElement.dataset.lang || document.documentElement.lang).startsWith('en');
  const SP = matchMedia('(max-width:760px)'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches, net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '') || (net.effectiveType === '3g' && net.downlink < 1);
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
  const NAME = [['人の目', 'Human eyes'], ['ミツバチの目（模式）', 'Honeybee eyes (model)'], ['コウモリの耳（模式）', 'Bat ears (model)'], ['計算機（模式）', 'Computer (model)'], ['幹を伝わる音（模式）', 'Sound in the trunk (model)']];
  const LT = { a: [1, 0, 0], h: [0, 1, 0], y: [0, 0, 1] };
  let view = null, rq = 0;
  /* 左下の札：想定の時刻と、いまの受けとり手 */
  const clock = document.createElement('div'); clock.id = 'clock23'; clock.setAttribute('aria-hidden', 'true'); clock.innerHTML = '<time></time><span></span>'; document.body.append(clock);
  /* 受けとり方が替わった所の一言：鳥居のそばに、名札と同じ細い線で。文の通る間と、移り変わりの途中は出さない */
  const KOTO = [0, ['赤が、暗く沈む。', 'Red sinks into the dark.'], ['声の返った所だけ、形になる。', 'Only what echoes takes shape.'], ['物のふちを、たどる。', 'It traces the edges of things.']];
  const koto = document.createElement('div'); koto.id = 'hito23'; koto.setAttribute('aria-hidden', 'true'); koto.innerHTML = '<i></i><span></span>'; stick.append(koto);
  function hitokoto(v, dt) { let on = v > 0 && !D.T.on;
    if (on) { const sp = D.k === 'sp', sema = W < 1000, q = sema ? (v === 2 ? 'ue' : 'shita') : 'yoko', cx = sp ? .4750 : .4932, [X0, Y0, iw, k, f, hx, hy] = D.R, a = iw / k, w = 1 / META[D.k].piv - 1 / 55, z = 1 - D.mv[2] / 55, [ax, ay] = { yoko: [.5550, .4260], shita: [cx, sp ? .5480 : .5570], ue: [cx, .3990] }[q];   /* 鳥居の横木の右の端・柱の足もと・横木の上（画の割合） */
      const x = X0 + (((ax - hx) * a / f + D.mv[0] * w) / z * f / a + hx) * iw, y = Y0 + (hy - ((hy - ay) / f + D.mv[1] * w) / z * f) * k, s = v + q + +en() + W; if (koto._s !== s) { koto._s = s; koto.className = q; koto.children[1].textContent = KOTO[v][+en()]; koto._b = [koto.children[1].offsetLeft, koto.children[1].offsetWidth / 2]; }
      const c = CH.find(c => c.k && c.v === v), h = koto.offsetHeight, t = q === 'yoko' ? y - h / 2 : q === 'ue' ? y - h : y; if (c && c.k[0] - scrollY < t + h + 14 && c.k[1] - scrollY > t - 14 && (sema || x < c.k[2] + c.k[3] + 14)) on = false;
      koto.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; koto._k = v === 1 && q === 'yoko' ? [x + koto._b[0] + koto._b[1], y, koto._b[1]] : 0; }
    { const t = on && koto._k ? .46 : 0, o = koto._w || 0; koto._w = Math.abs(t - o) < .004 ? t : o + (t - o) * (1 - Math.exp(-7 * dt)); D.hk = koto._w && koto._k ? [...koto._k, koto._w, .11] : 0; }   /* 明るい幹の上の字は、景色のほうを少しだけ暗く */
    if (koto._o !== on) { koto._o = on; koto.style.opacity = on ? 1 : 0; } }
  const marks = [...top.querySelectorAll('.uv-ma')];
  const ft = document.querySelector('footer.ft2'); let CH = [], KO = [], YK = [], DAI = null, H = innerHeight, W = innerWidth, pageH = 1, label = '';
  function measure() { if (!top.offsetHeight) { if (!CH.length) CH = [{ v: 0, l: 'a', h: [7.3, 7.6], t: -9e4, b: H * .97, c: [1, .1] }]; return; } H = innerHeight; W = innerWidth; pageH = ft ? ft.getBoundingClientRect().bottom + scrollY : top.offsetHeight; const y0 = scrollY, box = e => { const r = e.getBoundingClientRect(); return [r.top + y0, r.bottom + y0, r.left, r.width]; };
    CH = [{ v: 0, l: 'a', h: [7.3, 7.6], t: -9e4, b: H * .97, c: [1, .1] }]; for (const e of marks) { const r = box(e), p = e.querySelector('.uv-kotoba'), k = p && box(p), v = +e.dataset.uv, q = CH[CH.length - 1], z = { l: e.dataset.l, h: e.dataset.h.split(',').map(Number), t: r[0], b: r[1] };
      if (v) { CH.push({ v, l: q.l, h: [q.h[1], q.h[1]], t: r[0], b: r[1], p, k, c: p ? [1.04, .36] : [1.0, .30] }, { ...z, v: 0, c: p ? [.38, .32] : [.38, .30] }); } else CH.push({ ...z, v: 0, p, k, c: [1.02, .84] }); }
    const dd = top.querySelector('.dg-dai'); DAI = dd && box(dd);
    YK = [...top.querySelectorAll('#topAoi :is(.ta-t,[data-verse206],a.ent1222)')].map(box);
    KO = [...top.querySelectorAll('button.path18[data-chapter],.s8-hd,.qmap,.machi23,.su-m,.dg-stage,#mfPanel,#qv23,#qv23c,#ctForm,.ft2,#s8 :is(h3,p,li,dt,dd,td,th,time,img,figure,canvas,a,label)' + (SP.matches ? '' : ':not(.uv-kotoba)'))].concat(ft || []).map(box).filter(r => r[1] > r[0] && r[2] < (SP.matches ? 999 : 215)); }
  const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 500 });
  /* 文字のある所の地図：ページ全体を小さな升に分け、文字のまわりを広くぼかしておく。景色は、ここだけ静かになる */
  let MJ = null, mt = 0, sig = '';
  function moji() { mt = 0; if (!top.offsetHeight) return; const dg = top.querySelector('.dg-stage'), dgo = dg && dg.classList.contains('on'), sg = [W, pageH, document.documentElement.dataset.lang, document.fonts && document.fonts.status, dgo].join(); if (MJ && sg === sig) return; sig = sg; const s = SP.matches ? 8 : 14, w = Math.ceil(W / s), h = Math.min(4096, Math.ceil(pageH / s)), sy = pageH / h, P = SP.matches ? 50 : 34, Q = SP.matches ? 34 : 46, y0 = scrollY, g = document.createRange(), wks = [top, ft].filter(Boolean).map(e => document.createTreeWalker(e, NodeFilter.SHOW_TEXT)), tsugi = () => { let q = null; while (wks.length && !(q = wks[0].nextNode())) wks.shift(); return q; }; let a = new Float32Array(w * h), b = new Float32Array(w * h), n;
    while ((n = tsugi())) { if (!n.data.trim()) continue; const e = n.parentElement; if (e.closest('style,script,#sdHero,.mf-sec,.uv-ma,.kb-ba,.dg-dai,.dg-ma')) continue; g.selectNodeContents(n); for (const r of g.getClientRects()) { if (r.width < 4 || r.height < 4) continue; const x0 = SP.matches ? 0 : Math.max(0, Math.round((r.left - Q) / s)), x1 = SP.matches ? w : Math.min(w, Math.round((r.right + Q) / s)), ya = Math.max(0, Math.round((r.top + y0 - P) / sy)), yb = Math.min(h, Math.round((r.bottom + y0 + P) / sy)); for (let y = ya; y < yb; y++) a.fill(1, y * w + x0, y * w + x1); } }
    const box = (p, q, N, M, st, dn, R) => { for (let j = 0; j < M; j++) { const o = j * dn; let v = 0; for (let i = -R; i <= R; i++) v += p[o + cl(i, 0, N - 1) * st]; for (let i = 0; i < N; i++) { q[o + i * st] = v / (2 * R + 1); v += p[o + Math.min(N - 1, i + R + 1) * st] - p[o + Math.max(0, i - R) * st]; } } };
    for (let k = 0; k < 2; k++) { box(a, b, w, h, 1, w, 3); box(b, a, h, w, w, 1, SP.matches ? 9 : 3); } const m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = a[i] * 255; MJ = { w, h, m, s, sy }; if (view) { view.map(w, h, m); kick(); } }
  const chizu = (x, y) => MJ ? MJ.m[cl(Math.floor((y + scrollY) / MJ.sy), 0, MJ.h - 1) * MJ.w + cl(Math.floor(x / MJ.s), 0, MJ.w - 1)] / 255 : 0, mojiLater = () => { clearTimeout(mt); mt = setTimeout(() => idle(moji), 220); };
  const mid = i => (CH[i].t + CH[i].b) / 2;
  /* 場所 y での見え方 */
  function at(y) { let i = 0, q = 1; for (let n = 1; n < CH.length; n++) { const c = CH[n].c, k = cl((c[0] * H - (mid(n) - y)) / (c[1] * H)); if (k <= 0) break; i = n; q = k; }
    const A = CH[Math.max(0, i - 1)], Z = CH[i], a = A.v, b = Z.v, y0 = i ? mid(i) - (Z.c[0] - Z.c[1]) * H : 0, y1 = i < CH.length - 1 ? mid(i + 1) - CH[i + 1].c[0] * H : pageH - H;
    const h = q < 1 ? mix(A.h[1], Z.h[0], ss(0, 1, q)) : mix(Z.h[0], Z.h[1], cl((y - y0) / Math.max(1, y1 - y0))), la = LT[A.l], lb = LT[Z.l], m = q >= 1 ? 1 : a && !b ? 1 : ss(.05, .95, q);   /* 人の目へ戻る波は、はじめから次の時刻の光で */
    return { a: q >= 1 ? b : a, b, w: a === b ? 0 : q >= 1 ? 0 : q, h, l: la.map((x, n) => mix(x, lb[n], m)) }; }
  function gaps(y) { const g = CH.filter((c, i) => c.b - c.t > H * .2 && (!i || CH[i - 1].t !== c.t)).map(c => [c.t - y, c.b - y]).filter(r => r[1] > -120 && r[0] < H + 120).slice(0, 2); while (g.length < 2) g.push([-900, -800]); return g[0].concat(g[1]); }
  function paintClock(v, h) { const X = D.T; if (X.on && X.R > innerWidth) v = { 21: 1, 25: 4 }[X.g] || v; const m = Math.round(h * 60), t = (en() ? 'Hikawa · model ' : '氷川参道　想定 ') + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), s = t + NAME[v][+en()]; if (s !== label) { label = s; clock.children[0].textContent = t; clock.children[1].textContent = NAME[v][+en()]; }
    const y = scrollY + H - 62, hit = y + 58 > pageH || KO.some(r => r[1] > y - 6 && r[0] < y + 58), op = hit || !top.offsetHeight ? 0 : cl((scrollY / H - .3) * 5); if (clock._o !== op) { clock._o = op; clock.style.opacity = op; clock.style.visibility = op ? 'visible' : 'hidden'; } }
  /* 一枚だけのとき：文字の来る所で、画を少し落とす */
  /* 下に敷いた静止画も、いつも同じだけ暗くしておく（3D の幕が空いたときに、文字が読めるように） */
  const shita = () => { const v = (1 - .58 * ss(.3, .85, scrollY / H)).toFixed(3); if (shita.v !== v) stick.style.setProperty('--uv', shita.v = v); };
  const still = () => { for (const q of CH) if (q.p && q.p._o !== 1) { q.p._o = 1; q.p.style.opacity = 1; } paintClock(0, 7.3); shita(); };
  const watch = f => { const m = () => { measure(); mojiLater(); f(); }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', m); new ResizeObserver(m).observe(top); new MutationObserver(() => { f(); setTimeout(m, 80); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); document.addEventListener('visibilitychange', f); document.fonts && document.fonts.ready.then(mojiLater); m(); };
  window.__uv = { ji: chizu, mojiLater };
  if (!V || slow) return watch(still);

  /* ── WebGL の用意は、冒頭の碧が出てから（なぞったらすぐ） */
  const dev = () => SP.matches ? 'sp' : 'pc', META = { pc: { f: 1.0625, hx: .502, hy: .515, asp: 1.6, piv: 3.5 }, sp: { f: .98, hx: .502, hy: .508, asp: .5, piv: 3.2 } };
  const D = { k: dev(), dpr: Math.min(devicePixelRatio || 1, 1.5), cur: { a: 0, b: 0, w: 0 }, h: 7.3, L: [1, 0, 0], got: { H: 0, Y: 0 }, has: {}, mv: [0, 0, 0], ms: [0, 0], t: 0, tl: 0, last: 0, slow: 0, n: 0, act: 0, kz: 0, bk: 0, rev: 0, ex: 0, T: { g: 0, on: 0, r: 0, x: 0, y: 0, R: 0, tw: 1, lk: null, mv: null } };
  const bmp = async (u, raw) => { const r = await fetch(u); if (!r.ok) throw new Error(u); const b = await r.blob(); if (!raw) return createImageBitmap(b); try { return await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { return createImageBitmap(b); } };
  const look = async n => { const p = B + n + '_' + D.k + '_', K2 = n === 'hare' ? '?v=3' : K, s = (/_(\d+)\.\w+(\?|$)/.exec(img.currentSrc) || [0, D.k === 'sp' ? '600' : '1440'])[1]; try { return await bmp(p + s + '.avif' + K2); } catch (e) { return bmp(p + (D.k === 'sp' ? '600' : '1440') + '.webp' + K2); } };
  async function open() {
    const cv = document.createElement('canvas'); cv.className = 'uv-cv'; cv.setAttribute('aria-hidden', 'true'); const k = D.k, u = new V(cv, META[k]), dat = Promise.all(['oku_#.avif', 'sen2_#.avif', 'men_#.avif'].map(n => bmp(B + n.replace('#', k) + K, 1)));
    if (!img.complete || !img.naturalWidth) await img.decode(); const asa = await bmp(img.currentSrc);
    const tc = performance.now(); await new Promise(r => { const f = () => u.ready() ? r() : setTimeout(f, 30); f(); }); u.link(); D.T0 = [Math.round(tc), Math.round(performance.now())]; const m3 = await dat; for (let i = 0; i < 3; i++) { u.put('DEK'[i], m3[i]); await new Promise(idle); } u.put('A', asa); if (k !== D.k) return;
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); cv.remove(); view = null; still(); }); img.parentNode.after(cv); view = u; if (MJ) u.map(MJ.w, MJ.h, MJ.m); else moji(); draw(performance.now()); D.T0.push(Math.round(performance.now())); if (RM) { cv.style.transition = 'none'; cv.style.opacity = D.T.on ? 1 : 0; } else requestAnimationFrame(() => { cv.style.opacity = 1; }); D.act = performance.now(); kick();
    for (const [t, n] of [['H', 'hare'], ['Y', 'yuu']]) { const m = await look(n); await new Promise(idle); if (view !== u) return; u.put(t, m); m.close && m.close(); D.has[t] = 1; kick(); }
    window.dispatchEvent(new Event('uv-ready'));
  }
  /* 表に出ている見え方（cur）を、目標（T）へ途切れずに近づける。速く動かしたときは、いまの波を終えてから次へ */
  function follow(T, dt) { if (RM) { const v = T.w < .5 ? T.a : T.b; D.cur = { a: v, b: v, w: 0 }; return false; } const c = D.cur, st = c.w <= 0 || c.w >= 1, v = c.w >= 1 ? c.b : c.a, dom = T.w < .5 ? T.a : T.b; let goal = 0;
    if (c.a === T.a && c.b === T.b) goal = T.w;
    else if (st) { if (T.a === T.b) { if (v === T.a) { c.a = c.b = v; c.w = 0; } else { c.a = v; c.b = T.a; c.w = .001; goal = 1; } } else if (v === T.a) { c.a = T.a; c.b = T.b; c.w = 0; goal = T.w; } else if (v === T.b) { c.a = T.a; c.b = T.b; c.w = 1; goal = T.w; } else { c.a = v; c.b = dom; c.w = .001; goal = 1; } }
    else goal = dom === c.a ? 0 : dom === c.b ? 1 : c.w < .5 ? 0 : 1;
    const d = goal - c.w, s = Math.min(Math.abs(d), Math.max(Math.abs(d) * (1 - Math.exp(-dt * 8)), dt * .04), dt * 1.5); c.w += Math.sign(d) * s; if (Math.abs(goal - c.w) < .0008) c.w = goal; return Math.abs(goal - c.w) > 0; }
  const YO = { a: [.80, .42, 3.8], h: [.94, .34, 5.2], hs: [.94, .34, 5.2], y: [.86, .36, 5.0], 1: [1, .42, 4.4], 2: [1, .50, 2.6], 3: [1, .36, 4.4] };
  /* 露出：一面・文字のそば・そのそばの明るい所のおさえ（人の目は朝・昼・夕で変える） */
  const yo = v => v === 1 || v === 2 ? YO[v] : [0, 1, 2].map(n => YO.a[n] * D.L[0] + YO[D.k === 'sp' ? 'hs' : 'h'][n] * D.L[1] + YO.y[n] * D.L[2]);
  /* 言葉のある所（まん中・半幅・出ている濃さ） */
  const ko = () => { const X = D.T; if (X.on && X.ji) { const r = X.ji.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width * .74 - H * .16, X.al ?? 1, X.mh ? Math.max(X.mh, r.height / 2 / H * 1.7) : r.height / 2 / H * 1.5]; } const q = CH.find(c => c.k && c.p._o > 0); return q ? [q.k[2] + q.k[3] / 2, (q.k[0] + q.k[1]) / 2 - scrollY, q.k[3] / 2, q.p._o] : D.hk; };
  /* 画の置き方。こびとの場面（D.yori）では、道の右の並木へ寄る。スマホは縦の画に縁石の外が写っていないので、同じ所から見た横長の画（D.hiro）に、見え方をそろえてから替える */
  function rect() { const m = META[D.k], hh = stick.clientHeight || H, k = Math.max(W / m.asp, hh), iw = k * m.asp, mz = Math.min(D.mv[2], .4), zo = (3.65 - mz) / (3.65 - D.mv[2]), rw = iw * zo, rk = k * zo, rx = (W - iw) / 2 + m.hx * (iw - rw), ry = (hh - k) / 2 + m.hy * (k - rk), Y = D.yori && D.yori(); D.wm = null;
    if (!Y || !(Y.q > 0) || D.k === 'sp' && !D.hiro) return [rx, ry, rw, rk, m.f, m.hx, m.hy];
    const w = D.wm = META.pc, q = Y.q, KS = Math.max(hh, W / 1.6) * Y.s, K = mix(rk * m.f / w.f, KS, q), hw = W / (3.2 * KS), cx = Math.min(Y.cx, .985 - hw), px = mix(rx + m.hx * rw, W / 2 + (w.hx - cx) * K * 1.6, q), py = mix(ry + m.hy * rk, hh / 2 + (w.hy - Y.cy) * K, q); return [px - w.hx * K * 1.6, py - w.hy * K, K * 1.6, K, w.f, w.hx, w.hy]; }
  async function hiro() { if (D.hiro || D.hiroM || !view) return; D.hiroM = 1; const u = view, X = {}, g = n => bmp(B + n + (n.startsWith('hare') ? '?v=3' : K), 1); try { for (const [k, n] of [['D', 'oku_pc.avif'], ['E', 'sen2_pc.avif'], ['K', 'men_pc.avif'], ['A', 'asa_pc_1440.avif'], ['H', 'hare_pc_1440.avif']]) { const b = await ('DEK'.includes(k) ? g(n) : bmp(B + n + (k === 'H' ? '?v=3' : K))); await new Promise(idle); if (view !== u) return; u.put(k, b, X); b.close && b.close(); } D.hiro = X; kick(); } finally { D.hiroM = 0; } }
  function draw(now) { const dt = Math.min(.1, (now - (D.last || now - 16)) / 1000), X = D.T; D.last = now; const T = at(scrollY); let mv = follow(T, dt); const e = r => RM ? 1 : 1 - Math.exp(-dt * r), c = D.cur, near = (a, b, z) => Math.abs(b - a) < z ? b : (mv = true, a);
    /* 風と雲：さわっているあいだだけ流し、20 秒さわらなければ、しずかに凪ぐ */
    const live = !RM && now - D.act < 2e4; D.kz = near(mix(D.kz, live ? 1 : 0, e(live ? 1.6 : .9)), live ? 1 : 0, .004); D.t += dt * (X.on ? X.tw : 1); D.tl += dt * X.tw;
    { const h = X.on && X.h || T.h; D.h = near(mix(D.h, h, e(7)), h, .006); } const tl_ = X.on && X.lk ? X.lk : T.l; for (let i = 0; i < 3; i++) D.L[i] = near(mix(D.L[i], tl_[i], e(X.lk ? 2.2 : 5)), tl_[i], .004); { const x = 0; D.ex = near(mix(D.ex, x, e(4)), x, .004); } for (const k in D.got) if (D.has[k] && D.got[k] < 1) { D.got[k] = RM ? 1 : Math.min(1, D.got[k] + dt * 1.6); mv = true; }
    const ph = scrollY / H, k0 = ss(.3, .95, ph), xm = X.on && X.mv || [0, 0, 0], g = RM ? xm : [D.ms[0] * .055 + Math.sin(ph * 1.15) * .055 * k0 + xm[0], D.ms[1] * -.020 + Math.sin(ph * .83 + 1) * .020 * k0 + xm[1], Math.min(ph, 1) * .22 + k0 * (.04 + .06 * Math.sin(ph * .71)) + xm[2]]; for (let i = 0; i < 3; i++) D.mv[i] = near(mix(D.mv[i], g[i], e(X.on ? 3 : 7)), g[i], .0005);
    /* 石の台が手前に来ているあいだは、手もとにピントが合い、参道はやわらかくぼける。道具を手に取ると、ピントは参道へ */
    const bk = DAI && !X.on ? ss(H * .98, H * .40, DAI[0] - scrollY) * ss(0, H * .5, DAI[1] - scrollY) : 0; D.bk = near(mix(D.bk, bk, e(5)), bk, .004);
    /* 道具の見え方：道具の所から広がり、画面の半分ほどで止まる */
    if (X.on) { X.r = near(X.r + (X.R - X.r) * e(X.haya ? 3 : 1.35) + dt * 60, X.R, 3); if (X.r > X.R) X.r = X.R; } else if (RM) { X.g = 0; X.r = 0; } else if (X.g) { X.r -= dt * (X.r * 3 + 300); mv = true; if (X.r < -X.b * 1.6) { X.g = 0; X.r = 0; } }
    const m = META[D.k], hh = stick.clientHeight || H, dpr = Math.min(D.dpr, Math.sqrt(3.4e6 / (W * hh))), k = Math.max(W / m.asp, hh), iw = k * m.asp, x0 = (W - iw) / 2, y0 = (hh - k) / 2, v = c.w < .5 ? c.a : c.b, gh = D.got.H, gy = D.got.Y, lk = [D.L[0] + D.L[1] * (1 - gh) + D.L[2] * (1 - gy), D.L[1] * gh, D.L[2] * gy]; if (D.v !== v) { D.v = v; stick.dataset.v = v; }
    for (const q of CH) if (q.p) { const o = cl(c.a === q.v && c.b === q.v ? 1 : c.b === q.v ? (c.w - .72) / .22 : c.a === q.v ? 1 - c.w * 4 : 0); if (q.p._o !== o) { q.p._o = o; q.p.style.opacity = o; } }
    /* 前へ進む動き：奥行きで動かすのは 0.4 m まで。その先は、碧の足もと（3.65 m）と同じ割合で画ぜんぶを大きくする（近い幹や灯籠の縁が波打たない） */
    const mz = Math.min(D.mv[2], .4), [rx, ry, rw, rk] = D.R = rect();
    view.draw({ m: D.wm, tx: D.wm && D.k === 'sp' ? D.hiro : null, a: c.a, b: c.b, w: c.w, rev: 0, lk, ex: 1 + D.ex * (D.k === 'sp' ? .35 : .15), ak: D.ex * (D.k === 'sp' ? 1.7 : 1.1), yo: (p => p.map((x, n) => mix(x, yo(c.b)[n], ss(.2, .8, c.w))))(yo(c.a)), mv: [D.mv[0], D.mv[1], mz], t: D.t, tl: D.tl, kz: D.kz, rect: [rx, ry, rw, rk], W, H: hh, dpr, col: k0, pg: [scrollY, pageH], gap: gaps(scrollY), ko: ko(), bk: D.bk * H * .0105, g: X.g, g0: X.g0 || 0, ki: X.ki, dg: [X.x, X.y, X.r, X.b || 90], ps: X.ps });
    paintClock(v, D.h); hitokoto(c.w <= 0 ? c.a : c.w >= 1 ? c.b : 0, dt); window.__uvAoi && window.__uvAoi(D, dt); D.live = live || D.kz > 0; return mv || (c.w > 0 && c.w < 1) || D.live; }
  function frame(now) { rq = 0; if (!view || document.hidden || !top.offsetHeight) { D.last = 0; return; }
    const gap = D.last ? now - D.last : 0; if (D.calm && gap < 26) return kick();   /* 風と雲だけが動くときは、半分の回数で描く */
    const y = scrollY, more = draw(now); D.calm = D.live && y === D.y && D.cur.w % 1 === 0 && !(D.T.on && D.T.r < D.T.R); D.y = y;
    if (!D.calm && gap > 0 && gap < 120) { D.slow += ((gap > 21 ? 1 : 0) - D.slow) * .05; if (++D.n > 50 && D.slow > .5) { D.n = 0; D.slow = 0; D.dpr = Math.max(.75, D.dpr * .82); } }
    if (more) kick(); else D.last = 0; }
  function kick() { if (!rq && view) rq = requestAnimationFrame(frame); }
  watch(RM ? () => { still(); if (view && D.T.on) kick(); } : () => { D.act = performance.now(); if (view) { shita(); D.calm = 0; kick(); } else still(); });
  addEventListener('pointermove', e => { if (RM || e.pointerType === 'touch') return; D.ms = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; D.act = performance.now(); kick(); }, { passive: true });
  if (!RM && SP.matches && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') addEventListener('deviceorientation', e => { if (e.gamma == null) return; D.g0 = D.g0 || [e.gamma, e.beta]; const x = cl((e.gamma - D.g0[0]) / 22, -1, 1), y = cl((e.beta - D.g0[1]) / 26, -1, 1); if (Math.abs(x - D.ms[0]) + Math.abs(y - D.ms[1]) > .03) { D.ms = [x, y]; kick(); } }, { passive: true });
  SP.addEventListener('change', () => { D.k = dev(); const c = stick.querySelector('.uv-cv'); if (c) c.remove(); view = null; D.hiro = null; D.has = {}; D.got = { H: 0, Y: 0 }; gone && setTimeout(() => open().catch(still), 300); });
  let gone = 0; const go = () => { if (gone) return; gone = 1; removeEventListener('scroll', near); open().catch(e => { view = null; still(); console.warn('背景', e); }); }, near = () => { if (scrollY > 24) go(); }; RM || addEventListener('scroll', near, { passive: true });
  const t0 = performance.now(), wait = () => { if (gone) return; if (window.__aoiOn || performance.now() - t0 > 2500 || scrollY > 24) idle(go); else setTimeout(wait, 120); }; RM || wait();
  /* 道具の見え方の出し入れ（dougu.js から） */
  const dogu = o => { const X = D.T, cv = RM && stick.querySelector('.uv-cv'); D.act = performance.now(); if (!o) { X.on = 0; X.lk = X.mv = null; X.h = X.g0 = 0; X.tw = 1; if (cv) cv.style.opacity = 0; kick(); return; } if (RM) go(); if (cv) cv.style.opacity = 1; if (o.g && o.g !== X.g) { X.g = o.g; X.r = Math.min(X.r, o.r0 ?? 40); } Object.assign(X, { on: 1, tw: 1, lk: null, mv: null, mh: 0, ps: 0, haya: 0, h: 0, g0: 0 }, o); D.calm = 0; if (o.now && view) { D.last = 0; draw(performance.now()); } kick(); };
  Object.assign(window.__uv, { D, at, measure, dogu, rect, hiro, yoi: RM ? go : null, kick: () => { D.act = performance.now(); kick(); }, META }); Object.defineProperties(window.__uv, Object.getOwnPropertyDescriptors({ get CH() { return CH; }, get view() { return view; }, get MJ() { return MJ; } }));
})();
