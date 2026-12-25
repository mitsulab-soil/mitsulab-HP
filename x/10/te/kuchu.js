/* さわれるグローブ：空中に織られる、手ざわり。なぞった面の高さを、指のはばで切りとって一本の線にし、なぞった順に、毎秒おなじ数だけ、指先から空中へ流す（一本＝なぞった一瞬。だから、速くなぞるほど、刻みが細かい）。
   明るい山＝指の腹に当たった所。暗い谷＝指が届かなかった溝。光る線＝音が鳴った所。指が止まると、暗くなる。線が残る長さは、手の熱の逃げやすさの目安から（冷たい物ほど、早く消える）。
   どれも、面の高さの地図と指の動きから、その場で計算する。高さは、面ごとに見やすく強めてある。長さは mm。 © 2026 mitsulab. All rights reserved. */
import { HEAD, MEN_G, add, mul, dot, nrm, mix, clamp } from "./kaku.js?v=1225e";
const NG = 64, HB = 8, LX = 7, LY = 8.6;   // NG＝おぼえておく線の数、HB＝指のはばの半分、LX・LY＝空中の織物の半分の大きさ
// 面ごと。g＝高さの見せ方、t＝谷の浅くし方、v＝うしろの影の濃さ、e＝線ごとの影の濃さ、j＝面の地の [明るさ, 濃さの上限]、k＝線の明るさ、a＝当たったと数える深さ、h＝[細かな凹凸の強め方, ならし]、s＝[毛羽, 粒, うすい地, ゆれ]、c＝線の色（手の熱の逃げやすさ＋その物の色）、w＝線の太さ
const ORI = {
  juhi: { p: 0, v: .05, e: .84, j: [.18, .05], g: .86, t: .12, a: 3.4, m: .07, h: [1.5, .45], s: [0, 0, .80, 0], c: [1, .70, .34], w: 2.1 },
  koke: { k: .62, v: .32, e: 0, j: [1, .72], g: .66, t: .16, a: 2.4, m: .08, h: [1.2, .45], s: [1.30, 0, .86, 0], c: [.76, 1, .36], w: 1.55 },
  ishi: { p: 0, v: .06, e: .90, j: [.24, .08], g: 1.8, t: .20, a: .75, m: .09, h: [2.4, .28], s: [0, 0, .62, 0], c: [.74, .87, 1], w: 1.85 },
  ochiba: { p: 0, v: .06, e: .80, j: [.22, .07], g: 1.35, t: .25, a: .62, m: .12, h: [2.6, .42], s: [0, 0, .66, 0], c: [1, .62, .26], w: 1.5 },
  mizu: { p: 0, v: .10, e: .62, j: [.44, .22], g: .55, t: .25, a: 2.2, m: .10, h: [1, .7], s: [0, 0, .46, 1.2], c: [.54, .82, 1], w: 1.75 },
  suna: { v: .56, e: 0, j: [1, .74], g: 1.3, t: .25, a: 1, m: .10, h: [1.8, .4], s: [0, 1, .24, 0], c: [1, .80, .44], w: 2.35 } };
const MAWARI = [[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]], TEN = [[0, 0]];
for (const [r, c] of [[1.6, 6], [3.4, 10], [5.2, 14], [6.8, 16]]) for (let i = 0; i < c; i++) TEN.push([Math.cos(i / c * 6.2832 + r) * r, Math.sin(i / c * 6.2832 + r) * r]);
const KYO = MEN_G + `
uniform highp sampler2D uGyo; uniform sampler2D uNami; uniform int uAt, uKz, uSei; uniform float uFr, uNr, uLo, uCo, uT, uMu; uniform vec4 uHn, uSi, uKt; uniform vec3 uC0, uEx, uEy, uEn, uTip; uniform mat4 uVP;
vec4 G(int j, int y){ return texelFetch(uGyo, ivec2((uAt-min(j,uKz-1)+${NG * 4})%${NG}, y), 0); }
float ha(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float men(vec2 p){ vec2 e=vec2(uHn.y,0.), h=vec2(2.2,0.); float a=(takasa(p,uLo)*2.+takasa(p+e.xy,uLo)+takasa(p-e.xy,uLo)+takasa(p+e.yx,uLo)+takasa(p-e.yx,uLo))/6., b=(takasa(p+h.xy,uHn.w)+takasa(p-h.xy,uHn.w)+takasa(p+h.yx,uHn.w)+takasa(p-h.yx,uHn.w))*.25; return b+(a-b)*uHn.x; }
// j 本まえの線の、よこ x（-1〜1）の高さ。k＝当たりぐあい
float ch(int j, float x, out float k){ vec4 g=G(j,0), m=G(j,1); vec2 p=g.xy+g.zw*x; float z=men(p)-m.x-x*x*.55, dz=m.x-m.z, t=(float(j)+uFr)/uNr, n=float(uSei-j), h=ha(vec2(floor(x*uCo+.5)+300.,mod(n,211.))); k=smoothstep(-uKt.z,-.02,z); z=(z<0.?z/(1.-z*uKt.y):min(z,1.6)); z=z/(1.+abs(z)*uKt.w)*uKt.x; dz=dz/(1.+abs(dz)*uKt.w)*uKt.x;
  z+=uSi.x*h*h*(.30+.70*k)*(1.+.22*sin(uT*3.1+h*40.)); z+=uSi.w*(textureLod(uNami,p/uSz,0.).r*.9+.24*sin(x*4.4+n*.46-uT*2.3)+.10*sin(x*9.+n*.9+uT*3.1)); if(uSi.y>0.){ float q=max(t-.40-.22*h,0.); z-=q*q*24.; }
  return dz+z*smoothstep(1.,.55,abs(x)); }
vec3 oku(int j, float x, float z){ float t=max((float(j)+uFr)/uNr,0.), u=smoothstep(0.,.24,t), y=(t*2.-1.)*${LY.toFixed(1)}*uMu; return mix(uTip+uEx*(x*${LX.toFixed(1)}*.12)+uEn*(z*.12+t*6.), uC0+uEx*(x*${LX.toFixed(1)}*(1.-.22*t*t)+sin(t*3.6-.5)*.9)+uEy*y+uEn*(z+3.4*t*t-1.1+.5*x*x), u); }
void ichi(int j, float x, out float k, out vec3 P, out vec3 N, out vec3 X){ float q, e=2./uCo, z=ch(j,x,k); P=oku(j,x,z); X=oku(j,x+e,ch(j,x+e,q)); vec3 Y=oku(j+1,x,ch(j+1,x,q)); N=normalize(cross(X-P,Y-P)*uMu+1e-9); }
`;
const VS_H = HEAD + KYO + `in vec2 a; out float vX, vK, vT, vM, vA, vU, vR; out vec3 vN;
void main(){ int j=int(a.y+.5); float x=a.x*2.-1.; vec3 P,X; ichi(j,x,vK,P,vN,X); vR=a.y; vX=x; vT=(float(j)+uFr)/uNr; vM=G(j,1).y*(1.-.55*clamp(vT,0.,1.)); vA=float(j)<float(uKz)-1.5?1.:0.; vU=smoothstep(.02,.26,vT); gl_Position=uVP*vec4(P,1.); }`;
const IRO_K = `uniform vec3 uL, uV, uIro; uniform vec4 uSi; uniform float uAl, uHi, uKo, uNg;
float ha(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float usu(float r){ float hs=ha(vec2(floor(r+.5)+7.,vX>0.?3.:9.)); return uAl*vA*smoothstep(1.-.22*hs,.70-.22*hs,abs(vX))*smoothstep(0.,.05,vT)*(1.-smoothstep(.62*uNg,uNg,vT)); }
`;
// 面：uFuka 1＝先に深さと、うしろのうすい影（手前の山が、奥を隠すように）、2＝ピントを合わせる（p: 0 の面は、しない。線だけの面でこれをすると、奥のぼけが面の形に切れて、板に見える）、0＝地の色
const FS_H = HEAD + `in float vX, vK, vT, vM, vA, vU, vR; in vec3 vN; out vec4 o; uniform float uFuka, uVe; uniform vec2 uJi;
` + IRO_K + `void main(){ float al=usu(vR); if(uFuka>.5){ if(al<.05) discard; o=vec4(0.,0.,0.,uFuka>1.5?smoothstep(.04,.40,al):al*uVe*vU*vU); return; }
  float m=min(vM,1.3), nl=max(dot(normalize(vN),uL),0.), ji=uSi.z*(.12+.88*nl)*(.42+.58*vK)*uHi+m*.10; o=vec4(uIro*uIro*ji*uJi.x*al, al*min(ji*2.*uJi.y+.03,uJi.y)); }`;
// 線：画面で決まった太さの帯（山のてっぺんでも、欠けない）。砂は、粒の列
const VS_L = HEAD + KYO + `in vec3 a; uniform vec3 uV; uniform vec2 uGa; uniform float uHa, uKa; out float vX, vK, vT, vM, vA, vS, vH; flat out float vJ; out vec3 vN;
void main(){ int j=int(a.y+.5); float x=a.x*2.-1.; vec3 P,X; ichi(j,x,vK,P,vN,X); vX=x; vJ=a.y; vT=(float(j)+uFr)/uNr; vM=G(j,1).y*(1.-.55*clamp(vT,0.,1.)); vA=float(j)<float(uKz)-1.5?1.:0.; vec4 p=uVP*vec4(P,1.), n=uVP*vec4(X,1.), f=uVP*vec4(P+uV*1.2,1.); vec2 d=normalize((n.xy/n.w-p.xy/p.w)*uGa+vec2(1e-5,0.));
  vH=uSi.y>0.?uHa*1.9:(uHa*(.60+.40*vK)+min(vM,1.3)*uHa*.9)*(.40+.60*smoothstep(1.,.55,abs(x))); vS=a.z*(vH+1.)*(1.+2.2*uKa); p.xy+=vec2(-d.y,d.x)*vS/uGa*p.w; p.z=f.z/f.w*p.w; gl_Position=p; }`;
const FS_L = HEAD + `in float vX, vK, vT, vM, vA, vS, vH; flat in float vJ; in vec3 vN; out vec4 o; uniform float uHa, uTu, uKa, uKg;
` + IRO_K.replace(", uSi", ", uSi") + `void main(){ float al=usu(vJ), m=min(vM,1.3), s=1.-smoothstep(vH-.5,vH+.6,abs(vS)); if(al<.01) discard; if(uKa>.5){ float q=vS/(vH*1.5+1.5); o=vec4(0.,0.,0.,al*uKg*exp(-q*q)*(.66+.34*vK)*uHi); return; }
  if(uSi.y>0.){ float q=vX*uTu, c=(fract(q)-.5)/max(fwidth(q),1e-4), h=ha(vec2(floor(q)+99.,vJ)), r=uHa*(.62+.85*h)+m*uHa*.5; s=1.-smoothstep(r-.5,r+.6,length(vec2(c+(h-.5)*uHa*2.,vS))); }
  vec3 n=normalize(vN); float nl=max(dot(n,uL),0.), sp=pow(max(dot(n,normalize(uL+uV)),0.),26.), b=((.76+.79*vK)*(.54+.66*nl)+.90*sp*vK)*uHi+m*2.2, k=al*s; o=vec4(uIro*b*uKo*k, k*min(.40+.60*max(vK*uHi,m),1.)); }`;

export class Kuchu {
  constructor(K, sp) { this.K = K; this.sp = sp; this.ok = false; this.P = null; this.v = [0, 0]; this.hi = 0; this.ku = 0; this.al = 0; this.yuz = 0; this.D = new Float32Array(NG * 8); this.sei = 0; this.kz = 0; this.no = 0; this.mi = 0; this.j2 = [0, 1]; this.pp = [1, 0]; this.gawa = -1; this.shita = false; this.t = 0; this.nr = sp ? 36 : 52; this.kae = true; }
  // 描き手を用意する（はじめの画が出たあとに）
  async junbi() {
    const K = this.K, g = K.gl, nx = this.nx = this.sp ? 84 : 132, ny = this.nr; K.mk("kh", VS_H, FS_H); K.mk("kl2", VS_L, FS_L); const p = new Float32Array((nx + 1) * (ny + 1) * 2), ix = new Uint16Array(nx * ny * 6); let k = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { p[k++] = i / nx; p[k++] = j; } k = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix[k++] = a; ix[k++] = a + 1; ix[k++] = b; ix[k++] = a + 1; ix[k++] = b + 1; ix[k++] = b; }
    this.vH = g.createVertexArray(); g.bindVertexArray(this.vH); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, p, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); this.nH = ix.length;
    // 線の帯：一本ごとに、上下二つの点の列（切れ目は、つぶれた三角で）
    const L = new Float32Array(ny * ((nx + 1) * 2 + 2) * 3); k = 0; const ten = (i, j, m) => { L[k++] = i / nx; L[k++] = j; L[k++] = m; }; for (let j = ny - 1; j >= 0; j--) { ten(0, j, -1); for (let i = 0; i <= nx; i++) { ten(i, j, -1); ten(i, j, 1); } ten(nx, j, 1); } this.nL = k / 3; this.vL = g.createVertexArray(); g.bindVertexArray(this.vL); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, L, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
    this.gy = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.gy); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, NG, 2, 0, g.RGBA, g.FLOAT, this.D); for (const [n, x] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, n, x);
    while (!K.jun()) await new Promise(r => setTimeout(r, 30)); this.ok = true;
  }
  // 一本、織る
  gyo(u, v, z) { const i = (++this.sei % NG) * 4, D = this.D; D[i] = u; D[i + 1] = v; D[i + 2] = this.pp[0] * HB; D[i + 3] = this.pp[1] * HB; D[NG * 4 + i] = z; D[NG * 4 + i + 1] = 0; D[NG * 4 + i + 2] = this.zm; this.kz = Math.min(this.kz + 1, NG - 2); this.kae = true; }
  // 毎コマ：線を足す・流す・浮かべる場所。o＝{Y, S, mono, model, on, hibi, moto}
  ugoku(dt, o) {
    const { Y, S, mono, model, on, moto } = o, sp = this.sp, K = this.K, f = this.f = ORI[mono.id] || ORI.juhi, v = model.speed || 0; this.t += dt; const iki = on ? clamp(v / 14) : 0; this.hi = Math.max(iki, this.hi * Math.exp(-dt * .9)); const want = on ? .66 + .34 * this.hi : 0; this.ku += (want - this.ku) * (1 - Math.exp(-dt * (want > this.ku ? 9 : on ? 1.2 : 1.6))); this.al += ((on ? 1 : 0) - this.al) * (1 - Math.exp(-dt * (on ? 12 : 1.7)));
    if (this.id !== mono.id || this.al < .004 && !on) { this.id = mono.id; if (!on) this.al = 0; this.P = null; this.kz = 0; this.no = 0; this.mi = this.sei; this.pu = undefined; }
    if (on) {
      let zA = -99; for (const [a, b] of TEN) { const u = Y.u + a, w = Y.v + b, m = moto(u, w); let e = 0; for (const [i, j] of MAWARI) e += moto(u + i, w + j) * .25; zA = Math.max(zA, e + (m - e) * f.h[0] - (a * a + b * b) * .0215); } if (Y.mizu) zA = Math.max(zA, Y.z);
      if (this.pu === undefined) { this.zm = zA; for (let i = 0; i < 3; i++) this.gyo(Y.u, Y.v, zA); } else {
        const du = Y.u - this.pu, dv = Y.v - this.pv, L = Math.hypot(du, dv); if (L > .01 && L < 70) {
          // 進む向きの軸（行ったり来たりしても、裏返らない）に直角に、切りとる
          this.zm += (zA - this.zm) * (1 - Math.exp(-L / 40)); const w = 1 - Math.exp(-L / 6); this.j2 = [mix(this.j2[0], (du * du - dv * dv) / (L * L), w), mix(this.j2[1], 2 * du * dv / (L * L), w)]; const an = .5 * Math.atan2(this.j2[1], this.j2[0]); let x = -Math.sin(an), y = Math.cos(an); if (x * this.pp[0] + y * this.pp[1] < 0) { x = -x; y = -y; } this.pp = [x, y];
          const ds = Math.max(.35, v / 40); this.no += L; for (let i = 0; this.no >= ds && i < 6; i++) { this.no -= ds; const k = clamp(1 - this.no / L); this.gyo(mix(this.pu, Y.u, k), mix(this.pv, Y.v, k), mix(this.zA ?? zA, zA, k)); } this.no = Math.min(this.no, ds); this.to = this.no / ds; } }
      this.pu = Y.u; this.pv = Y.v; this.zA = zA; if (o.hibi > .02) { const i = (NG + this.sei % NG) * 4 + 1; this.D[i] = Math.max(this.D[i], .35 + .75 * Math.min(1, o.hibi)); this.kae = true; }
    } else this.pu = undefined;
    this.mi += (this.sei + (this.to || 0) - this.mi) * (1 - Math.exp(-dt * 20));
    // 浮かぶ場所（画面の px）：織り始めは、指先のすぐ上。PC は左上へ（左に余りがなければ右上へ）、スマホは真上へ（上に余りがなければ下へ）
    if (!S.hand) return; const W = innerWidth, H = innerHeight, q = this.q = sp ? 16.4 * clamp(W / 375, .85, 1.3) : 33 * clamp(Math.min(W / 1440, H / 860), .6, 1.25), t = K.utsusu(S.hand.P), x0 = (t[0] * .5 + .5) * W, y0 = (.5 - t[1] * .5) * H, hb = LX * q, hh = LY * q * (sp ? .62 : .53); let X, V;
    if (sp) { const ue = 104 + hh + 1.6 * q, na = y0 - 30 - hh; if (na < ue - 34) this.shita = true; else if (na > ue + 6) this.shita = false; X = clamp(this.shita ? x0 - 5 * q : x0 * .55 + W * .18, 6 + hb, W - 6 - hb); V = clamp(this.shita ? y0 + 60 + hh : na, ue, H - 236 - hh); }
    else { const ue = 84 + hh + 1.8 * q, na = y0 - 2 * q - hh, zu = Math.max(0, ue - na), hi = x0 - 4.5 * q - zu * 1.05; if (hi < hb - 1.6 * q) this.gawa = 1; else if (hi > hb) this.gawa = -1; X = clamp(this.gawa < 0 ? hi : x0 + 8.4 * q + zu * .3, 12 + hb, W - 12 - hb); V = clamp(na, ue, Math.max(ue, H - 160 - hh)); }
    if (!this.P) { this.P = [x0, y0]; this.v = [0, 0]; this.hi0 = 0; } this.hi0 = Math.min(1, this.hi0 + dt / .40); const w = 12; [X, V].forEach((T, i) => { this.v[i] += ((T - this.P[i]) * w * w - 2 * w * .9 * this.v[i]) * dt; this.P[i] += this.v[i] * dt; });
  }
  egaku(cam, s, men, mono, Y) {
    if (!this.ok || !this.P || this.al < .01 || this.kz < 3) return; const h = this.H = s.hand || this.H; if (!h) return; const K = this.K, g = K.gl, o = men.T, f = this.f, W = innerWidth, H = innerHeight, hr = this.hi0 * this.hi0 * (3 - 2 * this.hi0), fk = s.D - 100, di = K.sen(this.P[0] / W * 2 - 1, 1 - (this.P[1] + Math.sin(this.t * 1.1) * 1.4) / H * 2), C = add(cam.C, di, fk / dot(di, cam.f)), M = this.q * (.12 + .88 * hr) * fk / (cam.fx * W * .5);
    // いつも、ななめ上から見下ろす向きに置く（高さが、高さに見える）
    const R = cam.r, U = cam.u, B = mul(cam.f, -1), th = this.sp ? .90 : 1.02, az = this.sp ? .05 : this.gawa < 0 ? .24 : -.20, y0 = add(mul(U, Math.cos(th)), B, -Math.sin(th)), en = add(mul(U, Math.sin(th)), B, Math.cos(th)), ex = add(mul(R, Math.cos(az)), y0, Math.sin(az)), ey = add(mul(R, -Math.sin(az)), y0, Math.cos(az)), L = nrm(add(add(mul(R, -.80), U, .34), B, .46)), pm = men.pm;
    if (this.kae) { this.kae = false; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.gy); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, NG, 2, g.RGBA, g.FLOAT, this.D); }
    const un = { uM: o.m, uDent: o.dent, uSz: men.sz, uHk: men.hk, uNami: o.nami || K.zero, uGyo: this.gy, uAt: this.sei % NG, uKz: this.kz, uSei: this.sei, uFr: this.mi - this.sei, uNr: this.nr, uLo: Math.max(0, Math.log2(.30 * pm)), uCo: this.nx, uT: this.t, uMu: this.sp && this.shita ? -1 : 1, uHn: [f.h[0], f.h[1], 0, Math.max(0, Math.log2(2.5 * pm))], uSi: f.s, uKt: [f.g, f.t, f.a, f.m], uC0: C, uEx: mul(ex, M), uEy: mul(ey, M), uEn: mul(en, M), uTip: add(add(h.P, h.N, 9), h.T, 3), uVP: cam.m, uL: L, uV: B, uIro: f.c, uAl: this.al * (1 - this.yuz), uHa: f.w * .62 * K.W / W * (this.sp ? .92 : 1), uTu: this.sp ? 30 : 46, uHi: .34 + .66 * clamp(this.hi * 1.4), uVe: f.v || .24, uKg: f.e ?? .52, uJi: f.j || [.62, .40], uKo: f.k || 1, uNg: clamp(1.2 - .64 * (1 - mono.p.warm + .35 * (mono.p.wet || 0)), .5, 1), uFuka: 1, uGa: [K.W / 2, K.H / 2] }; K.use("kh").set(un);
    g.bindVertexArray(this.vH); g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.CONSTANT_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.blendColor(0, 0, 0, .5); g.depthMask(true); g.drawElements(g.TRIANGLES, this.nH, g.UNSIGNED_SHORT, 0); g.depthMask(false); g.depthFunc(g.LEQUAL); if (f.p ?? 1) { g.colorMask(false, false, false, true); K.set({ uFuka: 2 }); g.drawElements(g.TRIANGLES, this.nH, g.UNSIGNED_SHORT, 0); g.colorMask(true, true, true, true); } K.set({ uFuka: 0 }); g.drawElements(g.TRIANGLES, this.nH, g.UNSIGNED_SHORT, 0); K.use("kl2").set({ ...un, uKa: 1 }); g.bindVertexArray(this.vL); g.drawArrays(g.TRIANGLE_STRIP, 0, this.nL); if (!(f.p ?? 1)) { g.colorMask(false, false, false, true); K.set({ uKg: 5 }); g.drawArrays(g.TRIANGLE_STRIP, 0, this.nL); g.colorMask(true, true, true, true); } K.set({ uKa: 0 }); g.drawArrays(g.TRIANGLE_STRIP, 0, this.nL);
    g.depthMask(true); g.depthFunc(g.LESS); g.disable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(null);
  }
}
