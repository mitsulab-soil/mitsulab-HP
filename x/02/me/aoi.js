/* © mitsulab. 碧：沢の道に立つ。HP と同じ一枚の絵を、髪と裾の風、息、まばたき、木もれ日で動かす。目を替えると、碧も、花や生き物と同じ式で変わる */
const RAD = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
/* 立つ所：経度、水平の距離（m）、見る人の目の高さ（m）。絵の座標は元の絵の px（足もと 498,1486・1 m＝879.5） */
const LO = -99, D = 7.6, ME = 1.5, PM = 879.5, la = h => Math.atan2(h - ME, D) / RAD, lo = x => LO + Math.atan2(x, D) / RAD;
export const BOX = [lo((64 - 498) / PM), lo((768 - 498) / PM), la((1486 - 1504) / PM), la((1486 - 16) / PM)];
const KAGE = [lo(-.60), lo(.42), Math.atan2(-ME, D - .30) / RAD, Math.atan2(-ME, D + .36) / RAD];
const FS = `in vec2 uv; uniform sampler2D C,D; uniform float t,mb,mu,em,ds,mv; uniform vec2 gz; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
float S(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float G(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec2 lid(vec2 p,float U,float L,float A){float E=max(U,mix(U,L-.7,mb)),y0=U-A;if(p.y<y0||p.y>L+3.||L-U<.4)return p;if(p.y<E+1.3)return vec2(p.x,y0+(p.y-y0)*(U+1.3-y0)/(E+1.3-y0));return p-gz*S(0.,2.4,p.y-U)*S(0.,2.2,L-p.y);}
vec2 me(vec2 p){float x=p.x,u,b,U,L,w;
 if(x>482.&&x<517.){u=x<503.5?(x-503.5)/21.6:(x-503.5)/13.7;b=mix(154.4,157.1,(x-482.)/35.);U=b-9.*pow(max(0.,1.-u*u),x<503.5?1.8:.8);w=(x-499.5)/(x<499.5?14.:17.6);L=b+4.7*pow(max(0.,1.-w*w),1.5);return lid(p,U,L,10.);}
 if(x>549.&&x<574.){u=x<559.?(x-559.)/10.1:(x-559.)/15.1;b=mix(153.6,146.7,(x-549.)/25.);U=b-8.4*pow(max(0.,1.-u*u),x<559.?.57:.8);w=(x-561.)/(x<561.?13.:13.2);L=b+5.*pow(max(0.,1.-w*w),x<561.?1.:1.4);return lid(p,U,L,7.);}return p;}
vec2 ugoki(vec2 p){float x=p.x,y=p.y,g=.62+.38*sin(t*.53)*sin(t*.31+1.);vec2 d=vec2(0.);
 float a=pow(clamp((y-640.)/660.,0.,1.),1.6)*(1.-S(1315.,1352.,y))*(1.+1.1*S(340.,90.,x));
 d+=a*g*vec2(6.5*sin(t*1.75-y*.0072+x*.0062)+3.*sin(t*2.9-y*.011+x*.014+1.)-2.,3.2*sin(t*1.75-x*.0125+.6)+1.7*sin(t*2.6+x*.021));
 float s=pow(clamp((1486.-y)/1400.,0.,1.),1.3);d.x+=s*(1.9*sin(t*.86)+.9*sin(t*.47+2.));
 float br=sin(t*1.42),up=1.-S(430.,640.,y);d.y-=up*(.75+.75*br);d.x+=(x-522.)*.0032*br*S(250.,330.,y)*(1.-S(430.,560.,y));return d*mv;}
vec2 atama(vec2 p){float w=(1.-S(202.,264.,p.y))*mv;if(w<=0.)return p;float th=(.0085*sin(t*.41+.5)+.004*sin(t*.97)+mu*.050)*w,c=cos(th),s=sin(th);vec2 q=p-vec2(522.,236.);p=vec2(522.,236.)+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);
 vec2 e=(p-vec2(520.,140.))/vec2(116.,122.);float dp=sqrt(max(0.,1.-dot(e,e)));p-=dp*(vec2(1.2*sin(t*.33),.9*sin(t*.57+1.))+mu*vec2(3.2,6.4));
 float h=S(118.,250.,p.y)*S(48.,78.,abs(p.x-524.)),k=S(60.,128.,p.y)*(1.-S(128.,170.,p.y))*.35;h=max(h,k*S(30.,70.,abs(p.x-524.)));p-=h*vec2(3.1*sin(t*2.05-p.y*.021+p.x*.018)+1.7*sin(t*3.5+p.x*.06)-1.2,.9*sin(t*2.4+p.x*.04));return p;}
/* 葉のすきまから落ちる日。景色のほうに止まっている */
float komo(vec2 p){vec2 w=vec2(6.*sin(t*.7)+3.*sin(t*1.3),5.*sin(t*.9))*mv;p=(p+w)*.0125;float a=vn(p*vec2(1.,.8))*.62+vn(p*2.3+7.)*.38;return .46+.34*S(.24,.86,a);}
void main(){ vec2 v=vec2(64.,16.)+uv*vec2(704.,1488.), p=atama(v-ugoki(v)); p.y+=em*1.3*(G(p,vec2(518.,199.),vec2(9.,6.))+G(p,vec2(549.,196.),vec2(8.,6.))); p=me(p);
 vec2 u=(p-vec2(64.,16.))/vec2(704.,1488.); if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) discard; vec4 c=texture(C,u); if(c.a<.02) discard; c.rgb/=c.a; float a=clamp((c.a-.02)/.96,0.,1.); vec3 h=texture(D,u).rgb;
 vec3 l=lin(c.rgb); l*=vec3(.86,1.,.84)*.50*h.g+vec3(1.22,1.05,.68)*.62*h.r*komo(v); l*=1.+.26*G(p,vec2(530.,168.),vec2(62.,70.));
 float kao=G(p,vec2(530.,165.),vec2(52.,62.)), te=G(p,vec2(608.,690.),vec2(54.,60.)), hada=max(S(.045,.10,c.r-c.g)*S(.25,.6,max(kao,te)),S(.30,.62,max(G(p,vec2(500.,147.),vec2(27.,19.)),G(p,vec2(561.,144.),vec2(21.,19.))))), kami=(1.-S(236.,262.,p.y))*(1.-hada), kutsu=S(1310.,1330.,p.y);
 vec4 cb=textureLod(C,u,3.5); float ne=S(.45,1.,textureLod(C,u,5.).a), hp=clamp(lum(c.rgb)-lum(cb.rgb/max(cb.a,.05)),-.15,.15)*(1.-.8*S(.1,.5,kao));   /* 体の丸みと布のひだ。目鼻の色は拾わない */
 float T=mix(.38,.21,S(520.,1300.,p.y))*mix(.80,1.06,ne)*(1.+1.5*hp); T=mix(T,.40,kami); T=mix(T,.35,kutsu); T=mix(T,mix(.68,.80,S(.2,.6,kao)),hada);
 float re=(.40+.78*ne)*(1.+2.2*hp), E=(.22+.20*h.b)*(.16+pow(h.g,1.5)); E=mix(E,.25,kami*.7); E=mix(E,.50,max(hada,kutsu*.7)); E*=re;
 float U=mix(.035,.11,h.b); U=mix(U,.07,hada);
 o0=vec4(enc(l),1.)*a; o1=vec4(ds-.0032*ne,E,sqrt(T),1.)*S(.42,.58,a); o2=vec4(enc(U),.9,0.,1.)*a; }`;
export async function make({ gl, prog, VS_P, COM, PH, get, tex, patch, seen, bind, draw, G12, still, wake, kage2 }) {
  const P = prog(VS_P, COM + FS), [c, d] = await Promise.all([get('aoi.webp', { pre: 1 }), get('aoih.webp')]);
  /* 足もとの影：裾の下のやわらかい影と、靴の下の濃い影 */
  const e = document.createElement('canvas'); e.width = 256; e.height = 64; const x = e.getContext('2d'); for (const [cx, cy, rx, ry, k] of [[126, 32, 122, 31, .60], [150, 39, 60, 15, .74]]) { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${(k * (1 - ss(0, 1, i / 8))).toFixed(3)})`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } const ks = tex(e);
  const A = { box: BOX, mu: 0, em: .15, gz: [0, 0], mb: 0, next: 2, nodT: -9, kao: 0, last: 0 };
  /* 声をかけられたら、うなずいて、少しほほえむ */
  A.unazuku = t => { A.nodT = t; A.kao = t + 5; wake(); };
  A.draw = (C, t) => { if (!seen(C, BOX)) return; const dt = cl(t - A.last, 0, .1), r = k => 1 - Math.exp(-dt * k); A.last = t;
    const g = [.5 * Math.sin(t * .6) + (Math.sin(t * .23) > .72 ? 1.6 : 0), .25 * Math.sin(t * .43)]; A.gz = A.gz.map((v, i) => v + (g[i] - v) * r(17)); A.em += ((A.kao > t ? 1 : .15) - A.em) * r(2.2);
    if (t >= A.next) { const k = t - A.next; A.mb = k < .07 ? ss(0, .07, k) : k < .11 ? 1 : 1 - ss(.11, .28, k); if (k > .28) { A.mb = 0; A.next = t + 2.3 + Math.random() * 3.2; } } const n = (t - A.nodT - .30) / .17, mu = Math.abs(n) < 3 ? .85 * Math.exp(-n * n) : 0;
    let u = PH.use(); gl.uniform1f(u.t, t); bind(0, ks, u.C); bind(1, ks, u.D); gl.uniform4f(u.fr, 0, 0, 1, 1); gl.uniform1f(u.sw, 0); gl.uniform1f(u.al, 1); gl.uniform1i(u.shd, 1); patch(u, C, KAGE); draw(G12); kage2(u);
    u = P.use(); gl.uniform1f(u.t, t); gl.uniform1f(u.mv, still ? 0 : 1); gl.uniform1f(u.mb, still ? 0 : Math.max(A.mb, mu * .06)); gl.uniform1f(u.mu, mu); gl.uniform1f(u.em, A.em); gl.uniform2f(u.gz, ...A.gz); gl.uniform1f(u.ds, Math.log(D / .3) / 7.1954); bind(0, c, u.C); bind(1, d, u.D); patch(u, C, BOX); draw(G12); };
  return A;
}
