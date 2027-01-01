/* © mitsulab. 参道の画と、さがす子の世界を、一枚に描く */
import { GL_BA } from './michi.js?v=0101r';
import { ISHI } from './kisoku.js?v=0101r';
const V = `#version 300 es
in vec2 a;out vec2 s;void main(){s=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`;
const F = `#version 300 es
precision highp float;precision highp int;in vec2 s;out vec4 o;uniform sampler2D uA,uD,uT;uniform vec4 uV;uniform vec3 uK;/* さがす子の右・奥、世界のひろがり（m） */uniform vec4 uP;/* 止まってからの うすれ・時・ふち・ */uniform vec4 uAs[14];uniform int uNa;/* 0 ケロ・1 クン・2 コウ *//* 光る足あと：右・奥・向き・明るさ */
${GL_BA}
const int ISHI_N=${ISHI.length};const float SI[ISHI_N]=float[ISHI_N](${ISHI.map(v => v.toFixed(3))});
float asi(vec2 p,vec4 a){if(a.w<.004)return 0.;float c=cos(a.z),n=sin(a.z);p-=a.xy;if(dot(p,p)>.03)return 0.;p=vec2(p.x*c-p.y*n,p.x*n+p.y*c);float r=0.;for(int i=0;i<2;i++){vec2 q=p-vec2(i==0?-.038:.038,i==0?-.035:.035);float e=min(length((q-vec2(0,.022))/vec2(.026,.034)),length((q+vec2(0,.032))/vec2(.020,.022)));r=max(r,smoothstep(1.15,.75,e)+.42*exp(-e*e*.45));}return r*a.w;}
/* ケロ：景色は、ぼんやりした明るさだけ。石畳のすじと、遠くのうすさで、奥行きを のこす。動いた物だけが、橙に見える */
vec3 kero(vec2 g){float b=0.,t=0.,w=0.;for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++){vec2 e=vec2(i,k);float q=exp(-dot(e,e)*.55);b+=q*dot(textureLod(uA,g+e*vec2(.0036,.0058),4.4).rgb,vec3(.3,.6,.1));t+=q*texture(uT,g+e*vec2(.0030,.0048)).r;w+=q;}b/=w;t/=w;
 float Y=(.5-g.y)*2.*cT,n=-(Y*cC+cS),z=40.,l=0.;if(n>.03){float k=cH/n;z=k*(cC-Y*cS);float x=(g.x-.5)*2.*cT*cA*k,h=.006+.0032*z,m=1.-smoothstep(.27,.33,abs(x));if(z>1.&&z<5.9){for(int i=0;i<ISHI_N;i++){float d=(z-SI[i]-.005*sin(x*21.+float(i)*2.))/h;l=max(l,exp(-d*d)*m);}float d=(abs(x)-.305)/(h*.7);l=max(l,exp(-d*d)*.55*smoothstep(1.1,1.3,z)*(1.-smoothstep(5.5,5.8,z)));}}
 float a=smoothstep(.08,.66,b),to=smoothstep(1.6,11.,z);vec3 c=mix(vec3(.030,.150,.160),mix(vec3(.300,.610,.470),vec3(.560,.800,.700),to),a);c=mix(c,c*vec3(.50,.62,.62),l*.40*(1.-.5*to));
 c=mix(c,vec3(1.0,.50,.045),smoothstep(.02,.55,t)*.92);return pow(c,vec3(1./2.2));}
/* クン：匂いだけ。景色は、低くよどんだ土と落ち葉の匂いの、うすい もや。あなたの匂いは、紅の帯になって、風の方へ流れる */
vec3 kun(vec2 g){float b=0.,t=0.,w=0.;for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++){vec2 e=vec2(i,k);float q=exp(-dot(e,e)*.55);b+=q*dot(textureLod(uA,g+e*vec2(.0052,.0084),5.).rgb,vec3(.4,.5,.1));t+=q*texture(uT,g+e*vec2(.0024,.0038)).r;w+=q;}b/=w;t/=w;
 float Y=(.5-g.y)*2.*cT,n=-(Y*cC+cS),z=40.,x=0.,l=0.,su=1.;if(n>.03){float k=cH/n;z=k*(cC-Y*cS);x=(g.x-.5)*2.*cT*cA*k;float h=.012+.005*z,m=1.-smoothstep(.25,.34,abs(x));if(z>1.&&z<5.9)for(int i=0;i<ISHI_N;i++){float d=(z-SI[i])/h;l=max(l,exp(-d*d)*m);}
  vec2 v=normalize(vec2(uP.x,1.));float a=dot(vec2(x,z),v),y=dot(vec2(x,z),vec2(v.y,-v.x));su=.88+.12*sin(y*27.+.8*sin(a*2.6-uP.y*3.)+.4*sin(a*5.4-uP.y*4.6));}
 float a=smoothstep(.06,.62,b),to=smoothstep(1.4,9.,z);vec3 c=mix(vec3(.40,.32,.22),mix(vec3(.74,.64,.46),vec3(.90,.87,.80),to),a);c*=1.-.16*l*(1.-to);
 t=log2(1.+t*7.)*.80*su;c*=exp(-t*vec3(.14,1.75,1.05));return pow(c,vec3(1./2.2));}
/* コウ：声が返った所にだけ、形がある。近くは赤い土、遠くは青い石。声のとどかない所は、ただ何も無い */
vec3 tokoro(vec2 g){return basho(g,okuyuki(texture(uD,g)));}
uniform vec4 uKg[3];uniform vec4 uKw;/* ともだちと あなた：右・奥・太さ・高さ／三つの声：出してからの時間（あたらしい順）・声の速さ */
/* 声のとどく所：物のうしろは とどかない。高い所へは、物の上をこえて とどく */
float todoku(vec3 P){vec3 k=vec3(uK.x,.13,uK.y);float m=1.;vec2 d=k.xz-P.xz;float L=max(length(d),1e-5);for(int i=0;i<3;i++){vec2 q=uKg[i].xy-P.xz;float t=dot(q,d)/(L*L);if(t<=.004||t>=1.)continue;float e=abs(q.x*d.y-q.y*d.x)/L,h=mix(P.y,k.y,t);m=min(m,max(smoothstep(-.012,.012,e-uKg[i].z),smoothstep(-.02,.02,h-uKg[i].w)));}return m;}
vec3 kou(vec2 g,vec3 P,bool sora){const vec2 e=vec2(4./1920.,0),f=vec2(0,4./1200.);vec3 n=normalize(cross(tokoro(g+e)-tokoro(g-e),tokoro(g+f)-tokoro(g-f))+vec3(0,1e-7,0)),v=vec3(uK.x,.13,uK.y)-P;float d=length(v),m=sora?0.:todoku(P)*mieru(P.xz,uK.xy,.02);v/=d;
 float ko=dot(textureLod(uA,g,1.5).rgb,vec3(.3,.6,.1)),hi=dot(textureLod(uA,g,5.).rgb,vec3(.3,.6,.1)),kao=clamp(abs(dot(n,v))*.70+.52+(ko-hi)*1.7,.12,1.4);
 float a=0.,s=0.;for(int i=0;i<3;i++){float t=uKw[i]-d/uKw.w;if(uKw[i]<-9.)continue;a=max(a,step(0.,t)*exp(-max(t,0.)/1.5));s=max(s,exp(-t*t/.0016)+.45*step(0.,t)*exp(-max(t,0.)/.10));}
 float q=smoothstep(.0,.40,m*a*exp(-d*(.09+uP.x))),to=smoothstep(.2,4.5,d);
 vec3 c=mix(vec3(.66,.645,.60),mix(vec3(.56,.185,.085),vec3(.085,.215,.35),to)*kao,q);c=mix(c,vec3(1.,.86,.52),clamp(s,0.,1.)*m*.80*exp(-d*uP.x));return pow(c,vec3(1./2.2));}
void main(){vec2 g=uV.xy+(s-.5)*uV.zw;vec3 c=texture(uA,g).rgb;vec4 d=texture(uD,g);float Z=okuyuki(d);vec3 P=basho(g,Z);bool sora=d.b>.99;
 /* コウの足もとの、白墨の輪。ここに入れば、着いた。声では分からないので、コウの世界には出ない。道があくと、あかるくなる */
 if(uNa==2&&uP.z>0.&&d.b<.006){vec2 q=P.xz-uK.xy;float r=length(q),a=atan(q.y,q.x),k=r-.34-.006*sin(a*3.+1.)-.004*sin(a*7.),t=dot(textureLod(uA,g,0.).rgb,vec3(.3,.6,.1))-dot(textureLod(uA,g,4.).rgb,vec3(.3,.6,.1)),n=smoothstep(-.16,.10,t+.05*sin(a*23.)+.04*sin(a*41.+2.)),e=exp(-k*k/(uP.w>1.5?.00026:.00016));c=mix(c,vec3(1.,.985,.93),clamp(e*(.55+.45*n)*uP.z,0.,1.));if(uP.w>1.5)c=mix(c,vec3(1.,.95,.74),smoothstep(.34,.30,r)*.34*uP.z);}
 if(d.b<.006){float a=0.;for(int i=0;i<14;i++)a=max(a,asi(P.xz,uAs[i]));c*=mix(vec3(1.),vec3(.42,.34,.30),min(a,1.));}
 /* クンの番：ふだんの景色でも、あなたの匂いの流れが、ごくうすく見える（濃さは、鼻でかぐ量と おなじ画から） */
 if(uNa==1){vec2 v=normalize(vec2(uP.x,1.));float t=0.;for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++)t+=texture(uT,g+vec2(i,k)*vec2(.0022,.0035)).r/9.;float a=dot(P.xz,v),y=dot(P.xz,vec2(v.y,-v.x)),q=d.b<.006?.62+.38*sin(y*34.+.8*sin(a*3.-uP.y*3.4)+.5*sin(a*7.-uP.y*6.)):.62;/* uP.z：三度見つかった人へ、帯をこく */c=mix(c,c*mix(vec3(1.10,.66,.70),vec3(1.12,.54,.62),uP.z)+mix(vec3(.05,.0,.012),vec3(.09,.004,.03),uP.z),(1.-exp(-t*11.))*mix(.74,.92,uP.z)*q);}

#ifndef KARUI
 float w=hiro(g);
 if(w>.003){vec3 q=uNa==0?kero(g):uNa==1?kun(g):kou(g,P,sora);c=mix(c,q,w);}
#endif
 o=vec4(c,1);}`;
/* 景色の式は、相手ごとに分ける。はじめは、世界の入らない軽い式で描き、相手の世界の式は、できてから使う */
const F_ = (n, karui) => { const [a, b] = [F.indexOf('/* ケロ：'), F.indexOf('void main()')]; return (karui ? F.slice(0, a) + F.slice(b) : F).replace('uniform int uNa;', 'const int uNa=' + n + ';').replace('300 es\n', '300 es\n' + (karui ? '#define KARUI\n' : '')); };
const FT = `#version 300 es
precision highp float;in vec2 s;out vec4 o;uniform sampler2D uT;uniform float uD;void main(){o=vec4(max(texture(uT,vec2(s.x,1.-s.y)).r*uD-(uD<1.?.0025:0.),0.),0,0,1);}`;
const VH = `#version 300 es
precision highp float;in vec2 a;uniform vec3 uH;uniform vec4 uV;uniform vec4 uR;out vec2 q;out vec3 gp;out float ka;
${GL_BA}
void main(){q=a;vec3 p=vec3(a.x*.5,0.,a.y)*uR.w;p.y+=.25*a.x*a.x*uR.w*.5;float c=cos(uR.x),s=sin(uR.x);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);c=cos(uR.y);s=sin(uR.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);c=cos(uR.z);s=sin(uR.z);p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);ka=c;vec3 i=utsusu(uH+p);gp=i;gl_Position=vec4((i.x-uV.x)/uV.z*2.,-(i.y-uV.y)/uV.w*2.,0.,1.);}`;
const FH = `#version 300 es
precision highp float;in vec2 q;in vec3 gp;in float ka;uniform sampler2D uD;uniform vec4 uC;out vec4 o;
${GL_BA}
void main(){float h=.92*pow(max(1.-q.y*q.y,0.),.62)*(1.-.22*q.y);if(abs(q.x)>h||okuyuki(texture(uD,gp.xy))<gp.z-.03)discard;if(uC.w>1.5){o=vec4(uC.x,0,0,1);return;}float al=mix(1.,uC.w,hiro(gp.xy));float n=smoothstep(.05,.0,abs(q.x))*.12;o=vec4(uC.rgb*(.86+.2*q.x+n)*al,al);}`;
const VN = `#version 300 es
precision highp float;layout(location=0)in vec2 a;layout(location=1)in vec4 q;out vec2 e;out vec3 gp;out float ko;
${GL_BA}
void main(){e=a*2.4;vec3 i=utsusu(vec3(q.x,.07,q.y));float r=q.z*2.4/(2.*cT*i.z);gp=vec3(i.xy+a*vec2(r/cA,r*.62),i.z);ko=q.w*.0020/(q.z*q.z);gl_Position=vec4(gp.x*2.-1.,gp.y*2.-1.,0.,1.);}`;
const FN = `#version 300 es
precision highp float;in vec2 e;in vec3 gp;in float ko;uniform sampler2D uD;out vec4 o;
${GL_BA}
void main(){o=vec4(ko*exp(-dot(e,e)*.5),0,0,1);}`;
/* 式は、組み立てを頼むだけ頼んで、できるのを待つ間も止めない */
export const kumu = async (gl, L) => { const x = gl.getExtension('KHR_parallel_shader_compile'); while (x && L.some(k => !gl.getProgramParameter(k.p, x.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 6)); for (const k of L) if (!gl.getProgramParameter(k.p, gl.LINK_STATUS)) throw new Error((k.s || []).map(h => gl.getShaderInfoLog(h)).join() + gl.getProgramInfoLog(k.p)); return L; };
const mk = (gl, v, f) => { const p = gl.createProgram(), s = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, x]) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const U = {}; return { p, s, u: k => U[k] ??= gl.getUniformLocation(p, k) }; };
export class Keshiki {
  constructor(gl) { this.gl = gl; this.k = mk(gl, V, F_(0, true)); this.K = []; this.t = mk(gl, V, FT); this.h = mk(gl, VH, FH); this.saki = [this.k, this.t, this.h]; const b = gl.createBuffer(); this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.nv = gl.createVertexArray(); gl.bindVertexArray(this.nv); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.nb); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); gl.bindVertexArray(null);
    this.W = 960; this.H = 600; this.ato = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.W, this.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  /* 相手の世界の式。できたら、画の隅の一点で一度だけ試し描きして、使う時に止まらないようにする */
  async sekai(n) { const k = this.K[n] ||= mk(this.gl, V, F_(n)); if (n === 1) this.n ||= mk(this.gl, VN, FN); await kumu(this.gl, n === 1 ? [k, this.n] : [k]); k.ok ||= 1; }
  aru(n) { return this.K[n]?.ok === 2; }
  ga(i, img, data) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); if (!data) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, data ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, data ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if ((this.T ||= [])[i]) gl.deleteTexture(this.T[i]); this.T[i] = t; }
  /* 動いた跡：少しずつ消し、いま動いている物を重ねる。kaku() の中で、動く物を描く。画は上下さかさのまま（y は下むき）に そろえる */
  ugoki(kieru, kaku) { const gl = this.gl, [a, b] = this.ato; gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, this.W, this.H); gl.useProgram(this.t.p); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform1i(this.t.u('uT'), 2); gl.uniform1f(this.t.u('uD'), kieru); gl.bindVertexArray(this.va); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); kaku([.5, .5, 1, -1]); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.ato.reverse(); }
  egaku(V, K, P, As, na, E, koe) { if (this.tamesu) { /* つぎの相手の式も、隅の一点で一度だけ試す */ const j = this.K[this.tamesu], q = this.gl.getParameter(this.gl.VIEWPORT); this.gl.viewport(0, 0, 1, 1); if (j?.ok) this.kaku(j, V, K, P, As, this.tamesu, E, koe); this.gl.viewport(...q); this.tamesu = 0; } let k = this.K[na]; if (!na && k?.ok !== 2) { if (k?.ok) { const q = this.gl.getParameter(this.gl.VIEWPORT); this.gl.viewport(0, 0, 1, 1); this.kaku(k, V, K, P, As, na, E, koe); this.gl.viewport(...q); k.ok = 2; } k = this.k; } else if (!k) { this.sekai(na); k = this.K[na]; } this.kaku(k, V, K, P, As, na, E, koe); }
  kaku(k, V, K, P, As, na, E, koe) { const gl = this.gl; gl.useProgram(k.p); if (koe) { gl.uniform4fv(k.u('uKg[0]'), koe.T.flat()); gl.uniform4f(k.u('uKw'), ...koe.t, koe.v); } gl.uniform1i(k.u('uNa'), na); gl.uniform4fv(k.u('uE'), E); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.ato[0].t); gl.uniform1i(k.u('uA'), 0); gl.uniform1i(k.u('uD'), 1); gl.uniform1i(k.u('uT'), 2); gl.uniform4fv(k.u('uV'), V); gl.uniform3f(k.u('uK'), K[0], K[1], 0); gl.uniform4fv(k.u('uP'), P); gl.uniform4fv(k.u('uAs[0]'), As); gl.bindVertexArray(this.va); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  /* 匂いの かたまりを、流れた所に重ねる。濃さは、鼻でかぐ量と おなじ式（大きさの二乗ぶんの一） */
  nioi(L, haba) { const gl = this.gl, a = this.ato[0], k = this.n ||= mk(this.gl, VN, FN); gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, this.W, this.H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(k.p); gl.uniform1i(k.u('uD'), 1); gl.bindVertexArray(this.va); const D = new Float32Array(L.length * 4); L.forEach((q, i) => D.set([q.x, q.z, haba(q.t), q.w * Math.min(1, q.t * 6) * (1 - q.t / 8)], i * 4)); if (L.length) { gl.bindBuffer(gl.ARRAY_BUFFER, this.nb); gl.bufferData(gl.ARRAY_BUFFER, D, gl.DYNAMIC_DRAW); gl.bindVertexArray(this.nv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length); } gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  ha(h, V, C, E) { const gl = this.gl, k = this.h; gl.useProgram(k.p); gl.uniform4fv(k.u('uE'), E || [0, 0, 0, 0]); gl.uniform1i(k.u('uD'), 1); gl.uniform4fv(k.u('uV'), V); gl.uniform3f(k.u('uH'), h.x, h.y, h.z); gl.uniform4f(k.u('uR'), h.a, h.b, h.c, h.s); gl.uniform4fv(k.u('uC'), C); gl.bindVertexArray(this.va); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
}
