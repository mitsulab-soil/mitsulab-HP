/* © mitsulab. 碧：沢の道に立つ。HP と同じ碧の絵を、この沢の写真の光で照らした画（aoi.webp）を、髪と裾の風、息、まばたき、うなずきで動かす。目を替えると、碧も、花や生き物と同じ式で変わる */
const RAD = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
/* 立つ所：経度、水平の距離（m）、見る人の目の高さ（m）。絵の座標は元の絵の px（足もと 498,1486・1 m＝879.5） */
const LO = -97.2, D = 7.6, ME = 1.5, PM = 879.5, la = h => Math.atan2(h - ME, D) / RAD, lo = x => LO + Math.atan2(x, D) / RAD;
export const BOX = [lo((64 - 498) / PM), lo((768 - 498) / PM), la((1486 - 1504) / PM), la((1486 - 16) / PM)];
const KAGE = [lo(-.92), lo(.80), Math.atan2(-ME, D - .62) / RAD, Math.atan2(-ME, D + .62) / RAD];
const FS = `in vec2 uv; uniform sampler2D C,D; uniform float t,mb,mu,em,ds,mv; uniform vec2 gz; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
float S(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float G(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec2 lid(vec2 p,float U,float L,float A,float c){float E=max(U,mix(U,L-.7,mb)),y0=U-A;if(p.y<y0||p.y>L+3.||L-U<.4)return p;if(p.y<E+1.3)return vec2(p.x,y0+(p.y-y0)*(U+1.3-y0)/(E+1.3-y0));vec2 q=p-gz*S(0.,2.4,p.y-U)*S(0.,2.2,L-p.y)*(1.-S(7.5,11.5,abs(p.x-c-gz.x)));q.y=max(q.y,min(p.y,U+3.));return q;}
vec2 me(vec2 p){float x=p.x,u,b,U,L,w;
 if(x>482.&&x<517.){u=x<503.5?(x-503.5)/21.6:(x-503.5)/13.7;b=mix(154.4,157.1,(x-482.)/35.);U=b-9.*pow(max(0.,1.-u*u),x<503.5?1.8:.8);w=(x-499.5)/(x<499.5?14.:17.6);L=b+4.7*pow(max(0.,1.-w*w),1.5);return lid(p,U,L,10.,500.5);}
 if(x>549.&&x<574.){u=x<559.?(x-559.)/10.1:(x-559.)/15.1;b=mix(153.6,146.7,(x-549.)/25.);U=b-8.4*pow(max(0.,1.-u*u),x<559.?.57:.8);w=(x-561.)/(x<561.?13.:13.2);L=b+5.*pow(max(0.,1.-w*w),x<561.?1.:1.4);return lid(p,U,L,7.,557.5);}return p;}
/* 裾のひだ（HP の碧と同じ形）：腰から放射に伸び、すそほど深い。返すのは深さ、q＝ひだの位相 */
float hida(vec2 p,out float q){float w=(p.x-579.)/max(p.y-399.,1.),m=w*13.+.8+mv*.12*sin(t*.31);q=w*40.+2.5*sin(m)+.9*sin(w*31.+2.);return pow(clamp((p.y-680.)/570.,0.,1.),1.05)*.74*(1.02-.46*cos(m)+.20*sin(w*27.));}
/* 裾の下に見える靴の覆い（1＝靴） */
float kutsu(vec2 q){float d=q.x-496.,h=q.x>424.&&q.x<585.?1312.-min(d*d*(d<0.?.0014:.00097),5.5):1316.;return S(h+.3,h+1.9,q.y);}
/* 裾：森の中は風がほとんどないので、体に沿って下がる。小さくふくらんでは戻り、布の波が渡る */
vec2 ugoki(vec2 p){float x=p.x,y=p.y,g=.15+mv*(.07*sin(t*.53)*sin(t*.31+1.)+.03*sin(t*1.18+.4));vec2 d=vec2(0.);
 float a=pow(clamp((y-650.)/660.,0.,1.),1.5);
 d+=a*(S(640.,210.,x)*(1.05-g)*vec2(284.,106.)-S(560.,700.,x)*g*vec2(20.,0.)+mv*(.30+g)*vec2(6.*sin(t*1.5+x*.016-y*.005)+2.6*sin(t*2.7+x*.029+1.),5.*sin(t*1.5+x*.022+.6)+2.2*sin(t*2.7+x*.037)));
 float q,b=hida(p,q);d+=b*vec2(9.5*(sin(q)+.32*sin(2.*q+.9)),8.5*sin(q+1.1));
 float s=pow(clamp((1486.-y)/1400.,0.,1.),1.3);d.x+=s*mv*(1.9*sin(t*.86)+.9*sin(t*.47+2.));
 float br=sin(t*1.42)*mv,up=1.-S(430.,640.,y);d.y-=up*(.75+.75*br);d.x+=(x-522.)*.0032*br*S(250.,330.,y)*(1.-S(430.,560.,y));return d;}
vec2 atama(vec2 p){float w=(1.-S(202.,264.,p.y))*mv;if(w<=0.)return p;float th=(.0085*sin(t*.41+.5)+.004*sin(t*.97)+mu*.050)*w,c=cos(th),s=sin(th);vec2 q=p-vec2(522.,236.);p=vec2(522.,236.)+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);
 vec2 e=(p-vec2(520.,140.))/vec2(116.,122.);float dp=sqrt(max(0.,1.-dot(e,e)));p-=dp*(vec2(1.2*sin(t*.33),.9*sin(t*.57+1.))+mu*vec2(3.2,6.4));
 float h=S(118.,250.,p.y)*S(48.,78.,abs(p.x-524.)),k=S(60.,128.,p.y)*(1.-S(128.,170.,p.y))*.35;h=max(h,k*S(30.,70.,abs(p.x-524.)));p-=h*vec2(3.1*sin(t*2.05-p.y*.021+p.x*.018)+1.7*sin(t*3.5+p.x*.06)-1.2,.9*sin(t*2.4+p.x*.04));return p;}
void main(){ vec2 v=vec2(64.,16.)+uv*vec2(704.,1488.), p=atama(v-ugoki(v)); p.y+=em*1.3*(G(p,vec2(518.,199.),vec2(9.,6.))+G(p,vec2(549.,196.),vec2(8.,6.))); p=me(p);
 vec2 u=(p-vec2(64.,16.))/vec2(704.,1488.); vec2 f=1./vec2(704.,1488.); vec4 c=texture(C,u,-.5); vec3 d=texture(D,u).rgb; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) c=vec4(0.);
 {float q,b=hida(v,q);c.rgb=min(c.rgb*(1.+.19*b*(cos(q)+.4*cos(2.*q+.9))),c.a);d.g*=1.+.42*b*cos(q+.5);}   /* ひだの陰（声の返りにも） */
 /* 靴は動かさず、裾の下に敷く。裾のすぐ下は、少し暗い */
 vec2 k=vec2(v.x,max(v.y,1326.)),w=(k-vec2(64.,16.))*f,n=vec2(4.,-26.); vec4 e=texture(C,w,-.5); vec3 h=texture(D,w).rgb; float ku=step(1240.,v.y)*step(396.,v.x)*step(v.x,668.), z=kutsu(p)*ku;
 e.rgb*=1.-.55*texture(C,w+n*f).a*(1.-kutsu(k+n)); c*=1.-z; e*=ku*(1.-c.a); d=mix(d,h,e.a/max(c.a+e.a,.001)); c+=e;
 if(c.a<.02) discard; float a=c.a; c.rgb+=(vi(p*.42)-.5)*.022*a;
 o0=vec4(clamp(c.rgb,0.,a),a); o1=vec4(ds-.003*d.g,d.g,d.b,1.)*S(.42,.58,a); o2=vec4(d.r,.25,0.,1.)*a; }`;
export async function make({ gl, prog, VS_P, COM, PH, get, getD, tex, patch, seen, bind, draw, G12, still, wake, kage2 }) {
  const P = prog(VS_P, COM + FS), [c, d] = await Promise.all([get('aoi.webp', { pre: 1 }), getD('aoid.webp')]);
  /* 足もとの影：空の光が体と裾にさえぎられる、広くやわらかい影と、靴の下の濃い影 */
  const e = document.createElement('canvas'); e.width = 256; e.height = 64; const x = e.getContext('2d'), X = m => (m + .92) / 1.72 * 256; for (const [cx, cy, rx, ry, k] of [[X(-.03), 32, 104, 30, .46], [X(.0), 34, 48, 15, .52], [X(-.045), 37, 20, 6, .70], [X(.075), 36, 20, 6, .70]]) { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${(k * (1 - ss(0, 1, i / 8))).toFixed(3)})`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } const ks = tex(e);
  const A = { box: BOX, mu: 0, em: .15, gz: [0, 0], mb: 0, next: 2, nodT: -9, kao: 0, last: 0 };
  /* 声をかけられたら、うなずいて、少しほほえむ */
  A.unazuku = t => { A.nodT = t; A.kao = t + 5; wake(); };
  A.draw = (C, t) => { if (!seen(C, BOX)) return; const dt = cl(t - A.last, 0, .1), r = k => 1 - Math.exp(-dt * k); A.last = t;
    const g = [.5 * Math.sin(t * .6) + (Math.sin(t * .23) > .72 ? 1.6 : 0), .25 * Math.sin(t * .43)]; A.gz = A.gz.map((v, i) => v + (g[i] - v) * r(17)); A.em += ((A.kao > t ? 1 : .15) - A.em) * r(2.2);
    if (t >= A.next) { const k = t - A.next; A.mb = k < .07 ? ss(0, .07, k) : k < .11 ? 1 : 1 - ss(.11, .28, k); if (k > .28) { A.mb = 0; A.next = t + 2.3 + Math.random() * 3.2; } } const n = (t - A.nodT - .30) / .17, mu = Math.abs(n) < 3 ? .85 * Math.exp(-n * n) : 0;
    let u = PH.use(); gl.uniform1f(u.t, t); bind(0, ks, u.C); bind(1, ks, u.D); gl.uniform4f(u.fr, 0, 0, 1, 1); gl.uniform1f(u.sw, 0); gl.uniform1f(u.al, 1); gl.uniform1i(u.shd, 1); patch(u, C, KAGE); draw(G12); kage2(u);
    u = P.use(); gl.uniform1f(u.t, t); gl.uniform1f(u.mv, still ? 0 : 1); gl.uniform1f(u.mb, still ? 0 : Math.max(A.mb, mu * .06)); gl.uniform1f(u.mu, still ? 0 : mu); gl.uniform1f(u.em, A.em); gl.uniform2f(u.gz, ...(still ? [0, 0] : A.gz)); gl.uniform1f(u.ds, Math.log(D / .3) / 7.1954); bind(0, c, u.C); bind(1, d, u.D); patch(u, C, BOX); draw(G12); };
  return A;
}
