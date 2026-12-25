/* © mitsulab. 03 音楽考古学：場。使いこまれた木の台・ぼけた部屋・落ちた土（cm） */
import { T, SP } from '../kara.js';
import { zai, ran, v3 } from './hikari.js';
const DAI = `
in vec3 vW,vN;uniform sampler2D uTb,uClod,uLum;uniform vec4 uFue[3];uniform float uTs;
float noi(vec2 u,vec2 s,vec2 a,vec2 b){return (textureGrad(uClod,u,a/s,b/s).r-.4)/.18;}                 // a・b＝画の隣の点までの差。板の境目で、細かさの段が跳ばないように
// 木目：板の向き（x）へ、長くゆるやかに流れるすじ。太いすじから細いすじまでを重ね、濃さの幅は小さく
float mokume(vec2 q,float k,vec2 a,vec2 b){float w=q.y+3.6*noi(q/vec2(330.,61.)+k,vec2(330.,61.),a,b)+.70*noi(q/vec2(150.,29.)+.4,vec2(150.,29.),a,b);return .50*noi(vec2(q.x/1700.+k,w/24.),vec2(1700.,24.),a,b)+.36*noi(vec2(q.x/1200.+.3,w/7.3+.5),vec2(1200.,7.3),a,b)+.34*noi(vec2(q.x/900.+.7,w/2.6+.2),vec2(900.,2.6),a,b)-.42*ss(.5,1.9,noi(vec2(q.x/1500.+.11+k,w/4.7+.37),vec2(1500.,4.7),a,b));}
// 板のならび：継ぎ目は、ゆるく曲がる（gap＝継ぎ目までと、何本めか・板の番号）。板ごとに、ちがう木目（q＝木目の中の場所）
vec2 ita(vec2 p,out vec3 gap){float z=p.y+31.,i=floor(z/25.5+.5),f=z-i*25.5+.95*sin(p.x*.031+i*2.3)+.34*sin(p.x*.093+i*5.1)+.10*sin(p.x*.31+i*1.3),b=max(i-step(f,0.),-1.);gap=vec3(abs(f),i,b);float k=fract(sin(b*12.9898+4.1)*43758.5);return vec2(p.x+k*310.,p.y+k*47.);}
void main(){
 vec2 p=vW.xz,gx=dFdx(p),gy=dFdy(p),M=vec2(132.,55.);vec3 gap;vec2 q0=ita(p,gap),uv=q0/M;vec3 V=normalize(uEye-vW);float pz=abs(gx.y)+abs(gy.y),px=pz+abs(gx.x)+abs(gy.x),k=fract(sin(gap.z*12.9898+4.1)*43758.5),e=max(.05,pz*.7),s0=mokume(q0,k,gx,gy),s1=mokume(q0+vec2(0.,e),k,gx,gy);
 vec3 t0=textureGrad(uTb,uv,gx/M,gy/M).rgb,d0=t0/max(textureLod(uTb,uv,3.4).rgb,vec3(.05));float t1=textureGrad(uTb,uv+vec2(0.,e/55.),gx/M,gy/M).g;                 // 写真の木からは、細かな繊維だけをもらい、大きなまだらは使わない
 vec3 A=vec3(.158,.103,.073)*mix(.93,1.07,k)*(1.+.160*clamp(s0,-1.7,1.7))*mix(vec3(1.),d0*d0,.52)*(1.+.045*noi(p/vec2(260.,95.)+.13,vec2(260.,95.),gx,gy));A*=mix(vec3(1.),vec3(.97,.99,1.02),ss(.2,1.6,s0));
 vec3 n=normalize(vec3(0.,1.,-((s1-s0)*.0085+(t1-t0.g)*.05)/e));
 float sn=noi(vec2(p.x/23.,gap.y*.37+.11),vec2(23.,1e4),gx,gy),wz=max(.012,.040+.020*sn),sk=ss(wz+.5*pz+.02,max(0.,wz-.5*pz),gap.x)*min(1.,2.4*wz/max(pz,.02))*ss(-.25,1.25,noi(vec2(p.x/83.+.4,gap.y*.53+.7),vec2(83.,1e4),gx,gy)+.35*sn)*step(-.5,gap.y);A*=1.-.62*sk;                // 継ぎ目：板どうしは寄りあい、ところどころで、すきまに細い影が落ちる
 float r=length(p),c=(texture(uClod,p/11.).r-.4)/.18,c2=(texture(uClod,p.yx/27.+.3).r-.4)/.18,lum=texture(uLum,p/11.).r*2.;
 // 落ちた土：石のまわりにうすく、粒は濃く
 float g=max(0.,r-12.7),d=ss(.25,1.15,exp(-g/4.6)*1.25+.17*c+.20*c2-.12)+.65*ss(1.15,1.9,c+.4*c2+1.2*exp(-g/14.)-.2);d=clamp(d,0.,1.);float cx=(texture(uClod,(p+vec2(.05,0.))/11.).r-.4)/.18-c,cy=(texture(uClod,(p+vec2(0.,.05))/11.).r-.4)/.18-c;n=normalize(n+vec3(-cx,0.,-cy)*.42*d);
 A=mix(A,vec3(.262,.180,.113)*(.45+.55*lum),d*.92);A=mix(A,vec3(.38,.28,.19),.10*ss(-1.,2.,c2)*exp(-g/30.));
 float S=kage(vW,vec3(0.),7.),ct=1.-.62*exp(-g/1.1)-.32*exp(-g/8.5);
 for(int i=0;i<3;i++){vec2 a=uFue[i].xy,b=uFue[i].zw-a;float t=clamp(dot(p-a,b)/dot(b,b),0.,1.),q=length(p-a-b*t);ct*=1.-(i==0?.62*exp(-q*q/.32):i==1?.30*exp(-q*q/90.):uTs*.66*exp(-q*q/3.));}
 float ro=mix(.50,1.,d),nv=max(.02,dot(n,V));vec3 E=uKey*area(dot(n,uL))*S+uAmb*irr(n)*ct,rf=reflect(-V,n);rf.y=abs(rf.y);
 E+=uKey*vec3(.10,.085,.065)*exp(-g/9.)*ss(.2,-.8,dot(normalize(p),normalize(uL.xz))*-1.)*.6;                      // 石の明るい側からの照り返し
 vec3 c3=A*E+uKey*ggx(n,V,uL,ro,.045)*area(dot(n,uL))*S*(1.-d)+utsuri(rf,ro)*uAmb*(.045+.62*pow(1.-nv,5.))*(1.-d)*ct*(1.-.7*exp(-g/5.));
 o=vec4(c3,1./gl_FragCoord.w);}`;
const HAIKEI = `in vec3 vW;uniform sampler2D uBg;uniform float uUc,uAg;
vec3 yomu(vec2 u){vec3 s=texture(uBg,u).rgb;s*=s;return s/max(1.-s,.02);}
void main(){vec3 d=normalize(vW-uEye);vec2 u=vec2(atan(d.x,-d.z)/6.2831853+uUc,1.-(.5-(asin(d.y)+uAg)/3.14159265)),s=vec2(1024.,512.),q=u*s-.5,f=fract(q);q=floor(q);vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(q-.5)/s,t3=(q+2.5)/s,t=(q+.5+w2/w)/s;
 vec3 c=(yomu(vec2(t.x,t0.y))*w0.y+yomu(vec2(t.x,t3.y))*w3.y)*w.x+(yomu(vec2(t0.x,t.y))*w0.x+yomu(t)*w.x+yomu(vec2(t3.x,t.y))*w3.x)*w.y;o=vec4(max(c,0.)*uAmb*vec3(2.7,2.6,2.4),700.);}`;
const TSUBU = `
in vec3 position,normal;in mat4 instanceMatrix;in float aC;uniform mat4 viewMatrix,projectionMatrix;out vec3 vW,vN;out float vC;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(instanceMatrix)*normal;vC=aC;gl_Position=projectionMatrix*viewMatrix*w;}`;
const TSUBU_F = `in vec3 vW,vN;in float vC;void main(){vec3 n=normalize(vN),V=normalize(uEye-vW);float S=kage(vW,n,2.5),y=ss(-.1,.9,n.y);vec3 A=mix(vec3(.20,.135,.083),vec3(.36,.26,.17),vC);o=vec4(A*(uKey*area(dot(n,uL))*S+uAmb*irr(n)*mix(.35,1.,y)),1./gl_FragCoord.w);}`;
// 机の形：奥のふちは、長い板のゆるい曲がりと反りだけ。角は丸い（cm）
function tsukue() {
  const N = 180, Z = [148, 20, -48, -52, -55.4, -58.4, -60.2, -60.9, -61.25, -61.4, -61.4], Y = [0, 0, 0, 0, 0, 0, 0, -.12, -.46, -1.5, -4.2], M = Z.length, pos = [], nor = [], uv = [], ix = [], S = Math.sin, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i <= N; i++) { const x = -180 + 360 * i / N, de = .62 * S(x * .0195 + .7) + .27 * S(x * .046 + 2.1) + .08 * S(x * .097 + .4), so = .34 * S(x * .0205 + .4) + .14 * S(x * .051 + 1.9) + .04 * S(x * .109 + 4.2);
    for (let r = 0; r < M; r++) { const w = ss(-54.5, -60.6, Z[r]); pos.push(x, Y[r] + so * w, Z[r] + de * w); nor.push(0, 1, 0); uv.push(0, 0); if (i < N && r < M - 1) { const a = i * M + r, b = a + M; ix.push(a, b, a + 1, b, b + 1, a + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
export const SHIKI = () => [zai(null, DAI, {}), zai(null, HAIKEI, {}), zai(TSUBU, TSUBU_F, {})];
export class Heya {
  uNu = { value: null };
  async yomu(k, url) { const [tb, bg, nu] = await Promise.all([k.tex(url('dai.webp'), { srgb: false, repeat: true, aniso: 8 }), k.tex(url('heya.webp'), { srgb: false, mip: false }), k.tex(url('nuno.webp'), { srgb: false, repeat: true, aniso: 8 })]); bg.wrapS = T.RepeatWrapping; bg.needsUpdate = true; nu.wrapS = nu.wrapT = T.MirroredRepeatWrapping; nu.needsUpdate = true; this.uNu.value = nu; this.t = { tb, bg }; }
  tsukuru(k, t) {
    const g = tsukue(); this.fue = [0, 1, 2].map(() => new T.Vector4(900, 900, 901, 901)); this.ts = { value: 0 };     // fue＝触れる所の暗がり（一つめは空き、二つめは竪琴の下、三つめは立てかけたときの足もと）
    this.dai = new T.Mesh(g, zai(null, DAI, { uTb: { value: this.t.tb }, uClod: { value: t.clod }, uLum: { value: t.lum }, uFue: { value: this.fue }, uTs: this.ts })); k.scene.add(this.dai);
    const b = new T.Mesh(new T.SphereGeometry(800, 24, 12), zai(null, HAIKEI, { uBg: { value: this.t.bg }, uUc: { value: SP ? .826 : .782 }, uAg: { value: .23 } }, { side: T.BackSide, depthWrite: false })); b.renderOrder = -1; b.frustumCulled = false; this.haikei = b; k.scene.add(b);
    // 土の粒
    const n = this.n = SP ? 150 : 260, q = new T.IcosahedronGeometry(1, 1), P = q.attributes.position, s = (x, y, z) => .74 + .3 * Math.sin(x * 2.7 + 1) * Math.sin(y * 3.1 + 2) + .22 * Math.sin(z * 4.3 + x * 2.1); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = s(x, y, z); P.setXYZ(i, x * r, y * r * .8, z * r); } q.computeVertexNormals();
    const m = this.tsubu = new T.InstancedMesh(q, zai(TSUBU, TSUBU_F, {}), n); this.c = new Float32Array(n); q.setAttribute('aC', new T.InstancedBufferAttribute(this.c, 1)); m.frustumCulled = false; m.layers.enable(1); k.scene.add(m);
    this.s = []; const o = new T.Object3D(), R = ran(3); for (let i = 0; i < n; i++) { const p = { p: v3(0, -50, 0), v: v3(), r: 0, a: v3(R() * 6, R() * 6, 0), w: v3(), live: false }; this.c[i] = R(); if (i < n * .42) { const a = R() * 6.283, d = 12.9 + Math.pow(R(), 2.2) * 15; p.r = .05 + Math.pow(R(), 3) * .24; p.p.set(Math.sin(a) * d, p.r * .55, Math.cos(a) * d); } this.s.push(p); } this.i = Math.floor(n * .42); this.o = o; for (let i = 0; i < n; i++) this.oku(i); m.instanceMatrix.needsUpdate = true;
  }
  oku(i) { const p = this.s[i], o = this.o; o.position.copy(p.p); o.rotation.set(p.a.x, p.a.y, p.a.z); o.scale.setScalar(Math.max(p.r, 1e-4)); o.updateMatrix(); this.tsubu.setMatrixAt(i, o.matrix); }
  otosu(x, y, z, n, dx = 0) {                                              // 石の面から土がこぼれる
    const l = Math.hypot(x, z) || 1; for (let q = 0; q < n; q++) { const i = this.i; this.i = (i + 1) % this.n; const p = this.s[i]; p.r = .045 + Math.pow(Math.random(), 3.2) * .26; const h = Math.random() * 2 - 1; p.p.set(x + x / l * (.42 + p.r) + z / l * h, y + (Math.random() - .5) * 1.4, z + z / l * (.42 + p.r) - x / l * h); const s = 4 + Math.random() * 16; p.v.set(x / l * s + dx * .3 + (Math.random() - .5) * 8, (Math.random() - .3) * 14, z / l * s + (Math.random() - .5) * 8); p.w.set(Math.random() * 14 - 7, Math.random() * 14 - 7, Math.random() * 14 - 7); p.live = true; }
  }
  ugoku(dt) {
    let on = false; const G = 981; for (let i = 0; i < this.n; i++) { const p = this.s[i]; if (!p.live) continue; on = true; p.v.y -= G * dt; p.p.addScaledVector(p.v, dt); p.a.x += p.w.x * dt; p.a.y += p.w.y * dt; p.a.z += p.w.z * dt;
      const l = Math.hypot(p.p.x, p.p.z), R = 12.78 - .0405 * p.p.y + p.r; if (l < R && p.p.y < 70) { const nx = p.p.x / l, nz = p.p.z / l, d = p.v.x * nx + p.v.z * nz; p.p.x = nx * R; p.p.z = nz * R; if (d < 0) { p.v.x -= nx * d * 1.2; p.v.z -= nz * d * 1.2; } }
      const f = p.r * .55; if (p.p.y < f) { p.p.y = f; if (Math.abs(p.v.y) < 26) { p.live = false; } else { p.v.y *= -.22; p.v.x *= .5; p.v.z *= .5; p.w.multiplyScalar(.5); } } this.oku(i); } if (on) this.tsubu.instanceMatrix.needsUpdate = true; return on;
  }
}
