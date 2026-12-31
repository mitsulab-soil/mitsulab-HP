/* © mitsulab. こびっとを、参道の画の中に立たせる。画の奥行きとくらべて、木のうしろに かくれる */
import { GL_BA } from './michi.js';
const V = `#version 300 es
precision highp float;precision highp int;layout(location=0)in vec3 a;layout(location=1)in vec4 c;uniform vec4 uBo[30],uZ,uV;uniform vec2 uY;uniform int uKa;uniform vec3 uHi;uniform float uNe;out vec4 co;out vec3 no;out vec3 gp;out vec3 wp;
${GL_BA}
const vec3 Q[6]=vec3[6](vec3(0,0,1),vec3(1,0,1),vec3(1,1,1),vec3(0,0,1),vec3(1,1,1),vec3(0,1,1));
void main(){int f=gl_VertexID/6,b=int(c.a+.5)*3;vec3 p=Q[gl_VertexID%6],n=vec3(0,0,1);if(f==1){p=vec3(1.-p.x,p.y,1.-p.z);n=-n;}else if(f==2){p=vec3(p.z,p.y,1.-p.x);n=vec3(1,0,0);}else if(f==3){p=vec3(1.-p.z,p.y,p.x);n=vec3(-1,0,0);}else if(f==4){p=vec3(p.x,p.z,1.-p.y);n=vec3(0,1,0);}else if(f==5){p=vec3(p.x,1.-p.z,p.y);n=vec3(0,-1,0);}
 vec4 q=vec4(a+p,1.);vec3 w=vec3(dot(uBo[b],q),dot(uBo[b+1],q),dot(uBo[b+2],q)),m=vec3(dot(uBo[b].xyz,n),dot(uBo[b+1].xyz,n),dot(uBo[b+2].xyz,n));
 float s=sin(uNe),k=cos(uNe);w=vec3(w.x,w.y*k-w.z*s,w.z*k+w.y*s);m=vec3(m.x,m.y*k-m.z*s,m.z*k+m.y*s);
 w=vec3(w.x*uY.x+w.z*uY.y,w.y,w.z*uY.x-w.x*uY.y);m=vec3(m.x*uY.x+m.z*uY.y,m.y,m.z*uY.x-m.x*uY.y);
 vec3 P=vec3(uZ.x+w.x*uZ.w,uZ.y+w.y*uZ.w,uZ.z-w.z*uZ.w);m.z=-m.z;float g=uHi.x>9.?0.:uZ.y;if(uKa==1){float t=max(P.y-uBo[29].x,0.)/uHi.y;P=vec3(P.x-uHi.x*t,uBo[29].x+.004,P.z-uHi.z*t);}
 co=vec4(c.rgb/255.,1.);no=m;wp=P;vec3 i=utsusu(P);gp=i;gl_Position=vec4((i.x-uV.x)/uV.z*2.*i.z,-(i.y-uV.y)/uV.w*2.*i.z,i.z*1.0007-.06,i.z);}`;
const F = `#version 300 es
precision highp float;precision highp int;in vec4 co;in vec3 no;in vec3 gp;in vec3 wp;uniform sampler2D uD;uniform int uKa;uniform vec3 uHi;uniform int uNa;uniform vec4 uL;/* 日なた・（ケロの世界での）見え方・世界のひろがり・自分か */uniform vec3 uK;out vec4 o;
${GL_BA}
void main(){vec4 d=texture(uD,gp.xy);float z=okuyuki(d);bool ji=d.b<.006;bool ura=gp.z>z+(ji?.10:.02);/* 3=木や灯籠のうしろにいる所だけを、うっすら */if(uKa==3){if(!ura||ji)discard;}else if(ura&&!(uKa==1&&ji))discard;
 if(uKa==2){o=vec4(uL.y,0,0,1);return;}
 float w=uK.z>1.5?step(length(wp.xz-uK.xy),uK.z)*uL.w:0.;
 if(uKa==1){o=vec4(.04,.04,.07,1.)*(.22+.42*uL.x)*(1.-w);return;}
 vec3 N=normalize(no);float l=max(dot(N,uHi),0.),u=.5+.5*N.y,te=smoothstep(-.02,.09,wp.y);
 /* 景色とおなじ光：日・空・地面からの照り返し。そのあと、景色の画とおなじ色のおさえ方 */
 vec3 L=vec3(5.3,4.2,2.9)*l*uL.x+mix(vec3(.62,.70,1.02),vec3(.30,.47,.76),uL.x)*(.35+.65*u)*mix(.55,1.,te)+vec3(.46,.33,.20)*(1.-u)*(.25+.75*uL.x)*mix(.5,1.,te);vec3 c=pow(co.rgb,vec3(2.2))*.27*L*mix(1.7,1.,uL.x);
 c=c*(2.2*c+.06)/(c*(2.*c+.62)+.10);float g=dot(c,vec3(.25,.65,.10));c=g+(c-g)*.97;c=pow(clamp(c*vec3(1.02,1.,.965),0.,1.),vec3(1./2.2));
 float a=1.;if(uKa==3){c=mix(c,vec3(1.,.93,.80),.32);a=.66;}if(w>.5){float s=.62+.38*max(dot(N,normalize(vec3(.4,.6,-.7))),0.);c=(uNa==0?mix(vec3(.93,.60,.20),vec3(.97,.42,.16),uL.y):uNa==1?vec3(.80,.22,.30):vec3(.86,.44,.30))*s;a=clamp(uL.y*1.25,0.,1.);}
 o=vec4(c*a,a);}`;
export class Kobi {
  constructor(gl) { this.gl = gl; const s = (t, x) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); return h; }, p = this.p = gl.createProgram(); this.sh = [s(gl.VERTEX_SHADER, V), s(gl.FRAGMENT_SHADER, F)]; this.sh.forEach(x => gl.attachShader(p, x)); gl.linkProgram(p); }
  async yomu(url) { let b = await (await (window.SOZAI?.[url] ?? fetch(url))).arrayBuffer(); const h = new Uint8Array(b, 0, 2); if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const gl = this.gl, [a, n] = new Uint32Array(b, 0, 2), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, a))), M = new Int16Array(b.slice(8 + a + n)), bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 8 + a, n), gl.STATIC_DRAW);
    for (const h of H) { h.M = M.subarray(h.m, h.m + h.b * 240); h.v = gl.createVertexArray(); gl.bindVertexArray(h.v); gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.BYTE, false, 8, h.o * 8); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, 8, h.o * 8 + 4); gl.vertexAttribDivisor(0, 1); gl.vertexAttribDivisor(1, 1); }
    gl.bindVertexArray(null); if (!gl.getProgramParameter(this.p, gl.LINK_STATUS)) throw new Error(this.sh.map(x => gl.getShaderInfoLog(x)).join() + gl.getProgramInfoLog(this.p)); this.U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(this.p, k) }); this.K = Object.fromEntries(H.map(h => [h.k, h])); }
  /* b={k,x,y,z,g:地面,yaw,ne:うなずき,aruku:歩いた長さ（m）か null,hi,mie,jibun,tate:背のび}。ka 0 体・1 影・2 動いた跡へ */
  egaku(b, ka, V, K, HI, t) { const gl = this.gl, U = this.U, h = this.K[b.k]; gl.useProgram(this.p); gl.uniform1i(U.uNa, b.na || 0); gl.uniform1i(U.uKa, ka); gl.uniform1i(U.uD, 1); gl.uniform4fv(U.uV, V); gl.uniform3fv(U.uK, K); gl.uniform3fv(U.uHi, HI);
    let f, g, r, q; if (b.aruku != null) { q = (b.aruku / .30 % 1) * 12; f = 8 + (q | 0); g = 8 + ((q | 0) + 1) % 12; } else { q = (t / 2 % 1) * 8; f = q | 0; g = (f + 1) % 8; } r = q % 1;
    const A = new Float32Array(120); for (let i = 0; i < h.b * 12; i++) A[i] = (h.M[f * h.b * 12 + i] * (1 - r) + h.M[g * h.b * 12 + i] * r) / (i % 4 === 3 ? 500 : 16000);
    if (b.tate) for (let i = 4; i < h.b * 12; i += 12) for (let j = 0; j < 4; j++) A[i + j] *= b.tate; A[116] = b.g || 0;
    gl.uniform4fv(U['uBo[0]'], A); gl.uniform4f(U.uZ, b.x, b.y, b.z, .0126); gl.uniform4f(U.uL, b.hi, b.mie || 0, 0, b.jibun ? 1 : 0); gl.uniform1f(U.uNe, b.ne || 0); gl.uniform2f(U.uY, Math.cos(b.yaw), Math.sin(b.yaw)); gl.bindVertexArray(h.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, h.n); gl.bindVertexArray(null); }
}
