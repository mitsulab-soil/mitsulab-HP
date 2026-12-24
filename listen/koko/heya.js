/* © mitsulab. 03 音楽考古学：場。使いこまれた木の台・ぼけた部屋・落ちた土（cm） */
import { T, SP } from '../kara.js';
import { zai, ran, v3 } from './hikari.js';
const DAI = `
in vec3 vW,vN;uniform sampler2D uTb,uClod,uLum;uniform vec4 uFue[2];
vec3 wood(vec2 p,out vec2 gap){                                           // 四枚の板。継ぎ目は、ゆるく曲がる（gap＝継ぎ目までと、何本めか）
 float z=p.y+31.,i=floor(z/25.5+.5),f=z-i*25.5+.85*sin(p.x*.034+i*2.3)+.30*sin(p.x*.117+i*5.1)+.12*sin(p.x*.39+i*1.3)+.05*sin(p.x*.97+i*3.7),b=clamp(i-step(f,0.),-2.,5.),k=fract(sin(b*12.9898+4.1)*43758.5);gap=vec2(abs(f),i);
 vec2 u=vec2(p.x/55.*(k>.5?1.:-1.)+k*3.7,(p.y)/55.+k*5.3);vec3 c=texture(uTb,u).rgb;c*=c;return c*vec3(1.32,1.45,1.50)*mix(.86,1.16,fract(k*7.7));}
void main(){
 vec2 p=vW.xz,gap;vec3 A=wood(p,gap);vec3 V=normalize(uEye-vW);float L=dot(A,vec3(.4)),px=fwidth(p.x)+fwidth(p.y);
 float e=max(.04,px),gx,gy;vec2 gg;gx=dot(wood(p+vec2(e,0.),gg),vec3(.4));gy=dot(wood(p+vec2(0.,e),gg),vec3(.4));vec3 n=normalize(vec3(-(gx-L)/e*.055,1.,-(gy-L)/e*.055));
 float sj=(texture(uClod,vec2(p.x/17.,gap.y*.37+.11)).r-.4)/.18,sw=.07+.07*sin(p.x*.093+gap.y*1.9)+.07*sj+.30*ss(1.,2.3,(texture(uClod,vec2(p.x/6.3+.4,gap.y*.53+.7+gap.x*.02)).r-.4)/.18),sk=ss(sw+.06,sw-.03,gap.x)*ss(-.01,.05,sw);A*=1.-(.55+.25*sin(p.x*.21+gap.y))*sk;float r=length(p),c=(texture(uClod,p/11.).r-.4)/.18,c2=(texture(uClod,p.yx/27.+.3).r-.4)/.18,lum=texture(uLum,p/11.).r*2.;
 // 落ちた土：石のまわりにうすく、粒は濃く
 float g=max(0.,r-12.7),d=ss(.25,1.15,exp(-g/4.6)*1.25+.17*c+.20*c2-.12)+.65*ss(1.15,1.9,c+.4*c2+1.2*exp(-g/14.)-.2);d=clamp(d,0.,1.);float cx=(texture(uClod,(p+vec2(.05,0.))/11.).r-.4)/.18-c,cy=(texture(uClod,(p+vec2(0.,.05))/11.).r-.4)/.18-c;n=normalize(n+vec3(-cx,0.,-cy)*.42*d);
 A=mix(A,vec3(.262,.180,.113)*(.45+.55*lum),d*.92);A=mix(A,vec3(.38,.28,.19),.10*ss(-1.,2.,c2)*exp(-g/30.));
 float S=kage(vW,vec3(0.),7.),ct=1.-.62*exp(-g/1.1)-.32*exp(-g/8.5);
 for(int i=0;i<2;i++){vec2 a=uFue[i].xy,b=uFue[i].zw-a;float t=clamp(dot(p-a,b)/dot(b,b),0.,1.),q=length(p-a-b*t);ct*=1.-(i==0?.62*exp(-q*q/.32):.30*exp(-q*q/90.));}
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
export const SHIKI = () => [zai(null, DAI, {}), zai(null, HAIKEI, {}), zai(TSUBU, TSUBU_F, {})];
export class Heya {
  uNu = { value: null };
  async yomu(k, url) { const [tb, bg, nu] = await Promise.all([k.tex(url('dai.webp'), { srgb: false, repeat: true, aniso: 8 }), k.tex(url('heya.webp'), { srgb: false, mip: false }), k.tex(url('nuno.webp'), { srgb: false, repeat: true, aniso: 8 })]); bg.wrapS = T.RepeatWrapping; bg.needsUpdate = true; nu.wrapS = nu.wrapT = T.MirroredRepeatWrapping; nu.needsUpdate = true; this.uNu.value = nu; this.t = { tb, bg }; }
  tsukuru(k, t) {
    const g = new T.BoxGeometry(200, 4.2, 150, 1, 1, 1); g.translate(0, -2.1, 13); this.fue = [new T.Vector4(900, 900, 901, 901), new T.Vector4(900, 900, 901, 901)];
    this.dai = new T.Mesh(g, zai(null, DAI, { uTb: { value: this.t.tb }, uClod: { value: t.clod }, uLum: { value: t.lum }, uFue: { value: this.fue } })); k.scene.add(this.dai);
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
