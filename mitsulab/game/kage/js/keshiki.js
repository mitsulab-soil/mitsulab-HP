/* © mitsulab. 参道の画に、いまの太陽の光をあてる。影の中は、アカリに見える色（藍と紫の、小さな差） */
import { GL_BA } from './michi.js?v=0101s';
import { mk, kumu, GL_KAGE } from './kage.js?v=0101v';
const V = `#version 300 es
out vec2 s;void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;s=vec2(u.x,1.-u.y);gl_Position=vec4(u*2.-1.,0.,1.);}`;
const F = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;in vec2 s;out vec4 o;uniform sampler2D uS,uI,uN,uO;uniform sampler2DShadow uZ;uniform vec4 uV,uA;/* アカリ x,z・まぶしさ・色の世界 */uniform vec3 uL,uHi;uniform mat4 uM;uniform sampler2D uMi;uniform vec4 uHa,uTa;uniform vec3 uAt[3];/* まぶしかった所 *//* uHa：光の先（m）・つよさ・アカリの目　uTa：押した所 x,z・たった時・日なたか */
${GL_BA}
#ifdef KARUI
uniform sampler2D uV0,uH0,uY0,uY1;uniform vec2 uYw;/* 混ぜる割合・使うか */
float ya(vec2 q){return mix(texture(uY0,q).r,texture(uY1,q).r,uYw.x);}
#else
${GL_KAGE}
#endif
void main(){vec2 g=uV.xy+(s-.5)*uV.zw;vec3 so=texture(uS,g).rgb,al=texture(uI,g).rgb;so*=so*1.6;al*=al;vec4 d=texture(uO,g);float Z=okuyuki(d);vec3 P=basho(g,Z),n=normalize(texture(uN,g).rgb*2.-1.);bool sora=d.b>.99,ji=d.b<.006;
 float nl=max(dot(n,uL),0.),v=1.,h=3.;
#ifdef KARUI
 if(uYw.y>.5){v=ya(vec2(g.x,min(g.y,.998)*.75));h=ya(vec2(min(g.x,.997)/3.,.752+min(g.y,.995)*.248))*20.;}else{v=texture(uV0,g).r;h=texture(uH0,g).r*20.;}if(ji)nl=mix(nl,uL.y,.35);
#else
 if(ji){vec3 k=kage(P.xz);v=mix(k.x,smoothstep(.2,.7,k.x),.85);h=k.y;nl=mix(nl,uL.y,.35);}else if(!sora){vec4 q=uM*vec4(P+n*.03,1.);vec3 e=q.xyz*.5+.5;if(all(lessThan(abs(q.xy),vec2(.98)))){v=0.;for(int i=0;i<5;i++){vec2 f=vec2(i==1?1:i==2?-1:0,i==3?1:i==4?-1:0)*.0016;v+=texture(uZ,vec3(e.xy+f,e.z-.0009));}v/=5.;}else v=.78;v*=1.-kumo(P.xz);h=1.5;}else v=1.-kumo(vec2(0,9))*.35;
#endif
 float ta=max(uL.y,.05);vec3 hi=uHi*exp(-vec3(.10,.16,.27)*(1./ta-2.06));so*=.74+.54*uL.y;
 /* 影の中：高い枝の影ほど、紫へ */
 vec3 ka=mix(vec3(.66,.86,1.46),vec3(.76,.82,1.50),smoothstep(1.,13.,h));float in_=(1.-smoothstep(.15,.75,v))*uA.w;vec3 x=so*mix(vec3(1.),ka*(ji?1.45:1.3),in_)+al*hi*nl*v*(1.06-.20*smoothstep(.36,.62,uL.y));/* 高い日の、白とびをおさえる */
 if(sora)x=so*vec3(1.25,1.3,1.35)*v+.25;
 /* アカリの目：日なたは、まっ白。影の中だけ、色と形がある */

#ifdef KARUI
 const float me=0.;
#else
 float me=uHa.z,hn=sora?1.:smoothstep(.12,.62,v*(ji?1.:smoothstep(0.,.22,nl)));x=mix(x,mix(so*ka*(ji?2.5:1.5),vec3(3.4,3.2,2.9)+so*.5,hn*(ji||sora?1.:.84)),me);
#endif
 /* 足もとの影から、つづいている影だけを、光がつたう */
 if(ji){vec2 q=(P.xz-vec2(-1.95,1.7))/3.9;if(all(greaterThan(q,vec2(0)))&&all(lessThan(q,vec2(1)))){vec2 m=texture(uMi,q).rg;float re=smoothstep(.12,.75,m.g)*(1.-smoothstep(.34,.6,v))*smoothstep(0.,.09,q.y),ds=m.r/max(m.g,.02)*8.-uHa.x;float wa=exp(-ds*ds*34.),ao=smoothstep(0.,-.15,ds)*exp(ds*.75);x=mix(x,x*vec3(1.62,.98,1.36)+(vec3(.036,.013,.066)+so*vec3(.98,.40,1.12))*(1.-me),re*.88*uHa.w);x+=(1.-me)*uHa.y*re*(vec3(1.05,.8,1.6)*wa+vec3(.2,.14,.38)*ao)*(.45+1.8*al.g+so.g*3.);x=mix(x,vec3(.36,.07,1.05)*(.6+so.g*4.),me*min(uHa.y,1.)*re*min(1.,wa+.55*ao));}
  float tr=length((P.xz-uTa.xy)*vec2(1.,.8)),tk=max(0.,1.-uTa.z/.6);x+=tk*tk*exp(-pow((tr-.05-uTa.z*.42)/.035,2.))*mix(vec3(.9,.7,1.5),vec3(2.6,2.2,1.5),uTa.w);

#ifndef KARUI
  for(int i=0;i<3;i++)if(uAt[i].z>0.){vec2 a=(P.xz-uAt[i].xy)*vec2(1.,.8);float q=length(a),w=1.-smoothstep(.026,.034,q);w=max(w,smoothstep(.044,.05,q)*(1.-smoothstep(.078,.086,q))*smoothstep(.1,.4,cos(8.*atan(a.y,a.x))));x=mix(x,vec3(.62,.15,.02),w*uAt[i].z*.85);}
#endif
 }
 float r=length((P.xz-uA.xy)*vec2(1.,.8));x*=1.+uA.z*(.6+2.4*exp(-r*1.1));x+=uA.z*uA.z*vec3(1.1,.98,.78)*(.12+.7*exp(-r*.8));
 x=x*(2.2*x+.06)/(x*(2.*x+.62)+.10);float l=dot(x,vec3(.25,.65,.10));x=(l+(x-l)*1.16)*vec3(1.02,1.,.965);o=vec4(pow(clamp(x,0.,1.),vec3(1./2.2)),1.);}`;
export class Keshiki {
  constructor(gl) { this.gl = gl; this.kr = mk(gl, V, F.replace('300 es\n', '300 es\n#define KARUI\n')); this.nul = gl.createVertexArray(); }
  /* 影の式の入った、ほんとうの景色の式。はじめは、焼いておいた影の画を使う軽い式（kr）で描く */
  async junbi() { this.k = mk(this.gl, V, F); await kumu(this.gl, [this.k]); }
  ga(i, img, data) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); if (!data) gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, data ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, data ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); if ((this.T ||= [])[i]) gl.deleteTexture(this.T[i]); this.T[i] = t; }
  yaki(k, ka) { const gl = this.gl, q = ka.futatsu(), T = ka.Y?.T, y = q && T[q[0]] && T[q[0] + 1]; [[8, 'uY0', 0], [9, 'uY1', 1]].forEach(([i, n, j]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, y ? T[q[0] + j] : this.T[4]); gl.uniform1i(k.u(n), i); }); gl.uniform2f(k.u('uYw'), y ? q[1] : 0, y ? 1 : 0); }
  egaku(V, A, L, ka, ku, ha, ta, at) { const gl = this.gl, k = ka.mada ? this.kr : this.k; gl.useProgram(k.p); [['uS', 0], ['uO', 1], ['uI', 2], ['uN', 3]].forEach(([n, i]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.T[i]); gl.uniform1i(k.u(n), i); }); if (ka.mada) [['uV0', 4], ['uH0', 5]].forEach(([n, i]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.T[i]); gl.uniform1i(k.u(n), i); }), this.yaki(k, ka); else { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, ka.dt); gl.uniform1i(k.u('uZ'), 4); ka.watasu(k, ku); } gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, ka.mt); gl.uniform1i(k.u('uMi'), 7); gl.uniform4fv(k.u('uHa'), ha); gl.uniform4fv(k.u('uTa'), ta); gl.uniform3fv(k.u('uAt[0]'), at); gl.uniform4fv(k.u('uV'), V); gl.uniform4fv(k.u('uA'), A); gl.uniform3fv(k.u('uL'), L); gl.uniform3f(k.u('uHi'), 5.636, 4.46, 2.975); gl.uniformMatrix4fv(k.u('uM'), false, ka.M); gl.bindVertexArray(this.nul); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); }
}
