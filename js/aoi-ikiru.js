/* © mitsulab. 一枚の碧を、その場で息づかせる。片足に重さを乗せて立ち、ときどき乗せかえる。髪と裾に風、息、まばたき、目線、木もれ日。蝶は、重ねた手の指へ来てとまる。
   光は、背景と同じ氷川参道の場面に碧の形を置いて計算したもの（aoi_hi＝日の当たり・空の明るさ・照り返し、aoi_oku＝奥行き、aoi_kt＝髪・肌、aoi_ko＝枝のあいだから落ちる日）。aoi_kami＝頭と首を分ける部品。色の式も背景と同じ。
   座標は元の絵の px（1024×1536、足もと＝FX,FY、1 m＝PM） */
export const FX = 498, FY = 1486, PM = 879.5, O = [64, 16, 704, 1488], V = '?v=1225h';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, hb = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, mj = u => { u = cl(u); return u * u * u * (10 - 15 * u + 6 * u * u); };
const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 r;void main(){v=vec2(64.,16.)+p*vec2(704.,1488.);gl_Position=vec4(r.xy+p*r.zw,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D ji,hi,kt,ko,ok,km;uniform float t,al,mb,mu,em,kz,fp,hc,fz;uniform vec2 gz,as,kd;uniform vec3 te,ra,rb;uniform vec4 bi,wa,wb,rt;
float S(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float G(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec2 U(vec2 p){return(p-vec2(64.,16.))/vec2(704.,1488.);}
vec2 lid(vec2 p,float U,float L,float A,float c,float n){float m=clamp(mb+.9*mb*(1.-mb)*clamp(n,-1.,1.),0.,1.),E=max(U,mix(U,L-.7,m)),y0=U-A;if(p.y<y0||p.y>L+3.||L-U<.4)return p;if(p.y<E+1.3)return vec2(p.x,y0+(p.y-y0)*(U+1.3-y0)/(E+1.3-y0));vec2 q=p-gz*S(0.,2.4,p.y-U)*S(0.,2.2,L-p.y)*(1.-S(7.5,11.5,abs(p.x-c-gz.x)));q.y=max(q.y,min(p.y,U+3.));return q;}
vec2 me(vec2 p){float x=p.x,u,b,U,L,w;
 if(x>482.&&x<517.){u=x<503.5?(x-503.5)/21.6:(x-503.5)/13.7;b=mix(154.4,157.1,(x-482.)/35.);U=b-9.*pow(max(0.,1.-u*u),x<503.5?1.8:.8);w=(x-499.5)/(x<499.5?14.:17.6);L=b+4.7*pow(max(0.,1.-w*w),1.5);return lid(p,U,L,10.,500.5,(500.5-x)/17.);}
 if(x>549.&&x<574.){u=x<559.?(x-559.)/10.1:(x-559.)/15.1;b=mix(153.6,146.7,(x-549.)/25.);U=b-8.4*pow(max(0.,1.-u*u),x<559.?.57:.8);w=(x-561.)/(x<561.?13.:13.2);L=b+5.*pow(max(0.,1.-w*w),x<561.?1.:1.4);return lid(p,U,L,7.,557.5,(x-560.5)/12.5);}return p;}
/* 風は、向かって右から。ふだんは凪いでいて、ときどき、一陣の風が来る（すばやく強まり、ゆっくり止む）。髪にも裾にも、同じ風がわたる */
float kaze(float q){float u=q*.162+.20+.05*sin(q*.47),f=fract(u);return .13+.04*sin(q*2.3+.6)+.03*sin(q*1.1)+(.62+.22*sin(floor(u)*1.9+.9))*S(0.,.11,f)*(1.-S(.15,.47,f));}
/* 裾のひだ：腰から放射に伸び、すそほど深い。凪ではほとんど止まり、風が来ると、風と同じ向きに渡る（返すのは深さ。q＝ひだの位相。e＝布が折り重なって、とげにならないための、動きの上限） */
float hida(vec2 p,out float q,out float e){float n=max(p.y-399.,1.),w=(p.x-579.)/n,m=w*13.+fz*.35+.8,b=pow(clamp((p.y-680.)/570.,0.,1.),1.05)*(.68+.46*kaze(t-.35))*(1.02-.46*cos(m)+.20*sin(w*27.+fz*.6));q=w*40.+2.5*sin(m)+.9*sin(w*31.+2.)+fz;e=b*25.9*(40.+32.5*cos(m)+27.9*cos(w*31.+2.))*sqrt(1.+w*w)/n;e=1./sqrt(1.+e*e);return b;}
/* 裾の下に見える靴の覆い（1＝靴）。裾は、動かない靴の上をわたる */
float kutsu(vec2 q){float d=q.x-496.,h=q.x>424.&&q.x<585.?1312.-min(d*d*(d<0.?.0014:.00097),5.5):1316.;return S(h+.3,h+1.9,q.y);}
/* 体。重さを片足に乗せて立ち、ときどき、もう一方へ移す：腰が先に寄り、乗せた側の腰が上がって肩は下がる。上半身は、腰に少しおくれてついていく。息で、肩と胸が上がる。手は、さらにおくれる。
   wa＝(腰, おくれてついてくる裾, 肩, 体の向き)、wb＝(肩の傾き, 腰の傾き, 息の高さ, 胸のふくらみ)、te＝手（ずれと、回り）。動きの幅は、人の立ち姿の計測に合わせた。下の tai() と同じ式 */
vec2 tai(vec2 p){float x=p.x,y=p.y,m=S(250.,330.,y),k=(x-548.)/135.;vec2 h=(p-vec2(598.,690.))/105.;return vec2(mix(mix(.5*wa.y,wa.x,S(1420.,830.,y)),wa.z,S(800.,330.,y))+wb.w*(x-545.)*m*(1.-S(430.,560.,y))+wa.w*max(0.,1.-k*k)*m*(1.-S(640.,900.,y)),wb.x*(x-530.)*m*(1.-S(430.,640.,y))+wb.y*(x-560.)*S(560.,740.,y)*(1.-S(820.,1150.,y))-wb.z*(1.-S(400.,650.,y)))+exp(-dot(h,h))*(te.xy+te.z*vec2(650.-y,x-575.));}
/* 布と体のずれ。凪のとき、裾は体に沿って下がる。風が来ると、腰から裾へ、少しおくれて左へふくらむ。布の波は、風と同じ向きに渡る */
vec2 ugoki(vec2 p){float x=p.x,y=p.y,h=clamp((y-650.)/660.,0.,1.),g=kaze(t-.10-.40*h),a=pow(h,1.5);vec2 d=tai(p);
 d+=a*(S(640.,210.,x)*(1.05-g)*vec2(290.,108.)-S(560.,700.,x)*g*vec2(20.,0.)+(.30+g)*vec2(8.*sin(t*1.9+x*.016-y*.005)+3.5*sin(t*3.1+x*.029+1.),7.*sin(t*1.9+x*.022+.6)+3.*sin(t*3.1+x*.037))+g*g*vec2(5.*sin(t*6.1+x*.031-y*.010),6.*sin(t*6.1+x*.031+1.2)));
 float q,e,b=hida(p,q,e);return d+b*e*vec2(9.5*(sin(q)+.32*sin(2.*q+.9+t*.3)),8.5*sin(q+1.1));}
/* 頭。首のつけ根と、頭のつけ根の二か所で曲がる。顔の形を保ったまま、奥行きのある物として傾く。首・えり・肩は動かない別の層で、俯くと、あごがその前に来る。ra・rb・rt＝回りと位置 */
vec4 T(vec2 i,vec2 q){return texture2D(km,(clamp((q-vec2(360.,18.))/vec2(320.,282.),.002,.998)*vec2(1.,.97917)+i)*vec2(.5,.25));}
vec2 mae(vec2 q){vec3 n=vec3(q-vec2(524.,178.),T(vec2(1.,1.),q).r*120.-13.);return vec2(dot(ra,n),dot(rb,n))+rt.xy;}
/* 髪は、顔とは別の一枚。根もとから先へ、裾と同じ風がわたる（顔にかかる毛束と前髪は、動かさない） */
vec2 nabi(vec2 q){float r=S(95.,262.,q.y),n=46.-28.*S(196.,250.,q.y),w=r*S(n,n+50.,abs(q.x-531.))*(q.x>531.?.55:1.),g=kaze(t-.16*r);return r*r*S(n*.5,n+40.,abs(q.x-531.))*kd+w*vec2(-98.*(g-.20)+g*(10.*sin(t*1.95-r*2.1+q.x*.020)+6.*sin(t*3.2-r*3.+q.x*.050))+1.6*sin(t*4.9+q.x*.13-r*3.),-34.*(g-.20)+g*(5.*sin(t*1.95-r*2.1+q.x*.034+1.)+2.4*sin(t*3.7+q.x*.08)));}
vec4 E_(vec2 u){vec4 q=texture2D(ji,u);q.a=clamp((q.a-.02)/.96,0.,1.);return vec4(pow(q.rgb,vec3(2.2))*q.a,q.a);}
float Lm(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 A(vec3 x){return(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
/* 背景の画を作ったときと同じ、明るさの曲線 */
vec3 tone(vec3 c,float n){vec3 x=max(c,vec3(1e-6))*.8;float l=Lm(x);x=max(vec3(l)+(x-l)*1.06,vec3(1e-6));l=Lm(x);float f=A(vec3(l)).r;vec3 w=.65*x*(f/l)+.35*A(x);float m=max(w.r,max(w.g,w.b)),o=clamp((m-.8)/.7,0.,1.)*(1.-.6*n);w=mix(w,vec3(max(f,min(w.r,min(w.g,w.b)))),o);w=clamp(w,0.,1.);w.g=max(w.g,min(w.r,w.b*.94));return mix(12.92*w,1.055*pow(w,vec3(1./2.4))-.055,step(vec3(.0031308),w));}
void main(){vec2 p=v-ugoki(v),bp=p,s=p,ub=U(p);if(ub.x<0.||ub.y<0.||ub.x>1.||ub.y>1.){gl_FragColor=vec4(0.);return;}bool ka=p.y<312.,ku=v.y>1240.&&v.x>396.&&v.x<668.;
 vec2 kb=v+vec2(-.3*wa.y*S(1486.,1290.,v.y),as.x*S(505.,428.,v.x)+as.y*S(610.,520.,v.x)*S(499.,515.,v.x));kb.y=max(kb.y,1326.);   /* 靴：重さの抜けたほうの、かかとが少し浮く */
 if(ka){vec2 q=p-rt.zw;for(int i=0;i<8;i++)q+=(p-mae(q))*(i<3?.9:.65);p=s=q;for(int i=0;i<5;i++)s=mix(s,p-nabi(s),i<1?1.:.7);}
 vec2 kp=p;p.y+=em*(2.+.9*mu)*(G(p,vec2(518.,199.),vec2(8.,6.))+G(p,vec2(550.,196.),vec2(7.,6.)))-em*.7*(G(p,vec2(500.,163.),vec2(16.,5.))+G(p,vec2(561.,158.),vec2(14.,5.)));p.y+=mu*1.1*(G(p,vec2(503.,134.),vec2(20.,5.))+G(p,vec2(560.,129.),vec2(16.,5.)));   /* 目を落とすとき、眉はやわらぐ */
 /* 目を落とすと、目じりも下がる（上目づかいに見えないように） */
 float me_=max(mu,.6*mb);p.y+=me_*(.9*(G(p,vec2(512.,157.),vec2(6.,5.))+G(p,vec2(551.,154.),vec2(5.,5.)))-2.1*(G(p,vec2(480.,151.),vec2(9.,7.))+1.15*G(p,vec2(577.,145.),vec2(8.,7.)))-1.7*(G(p,vec2(500.,151.),vec2(10.))+G(p,vec2(560.,147.),vec2(9.,10.))));p=me(p);
 vec2 u=U(p);
 /* 小さく写るときも、ふちと髪がざらつかないように、画面の 1 点の広さを 5 か所で読む */
 vec4 c=vec4(0.);float hs=0.,bs=0.,es=0.,us=0.,as_=ka?1.-.55*max(0.,T(vec2(1.,3.),kp-vec2(1.5,8.)).r-T(vec2(1.,3.),bp-vec2(1.5,8.)).r)*S(262.,238.,bp.y):1.,kg=.58*S(0.,9.,length(s-kp));{vec2 f=1./vec2(704.,1488.);for(int i=0;i<5;i++){vec2 o=(i==0?vec2(0.):i==1?vec2(.13,.38):i==2?vec2(-.38,.13):i==3?vec2(-.13,-.38):vec2(.38,-.13))*fp;vec4 b;if(ka){vec2 w=kp+o,y=bp+o;float n=T(vec2(0.),w).r,e;b=E_(U(w))*T(vec2(1.,0.),w).r;b.rgb*=1.-kg*n;float i_=S(462.,474.,w.x)*S(565.,553.,w.x)*S(0.,-6.,w.y-mix(233.,250.,S(476.,494.,w.x)))*S(150.,170.,w.y)*(1.-b.a);b+=vec4(mix(mix(vec3(.022,.088,.072),vec3(.09,.24,.21),S(200.,218.,w.y)),mix(vec3(.12,.25,.13),vec3(.44,.63,.35),S(208.,240.,w.y)),S(505.,545.,w.x)),1.)*i_;   /* うしろの髪 → 首・えり・肩 → 顔 → 前の髪 */
 vec4 q=mix(vec4(pow(T(vec2(1.,2.),y).rgb,vec3(2.2)),1.)*T(vec2(0.,2.),y).r,E_(U(y)),S(270.,290.,y.y));q.rgb*=as_;b=q+b*(1.-q.a);e=q.a;i_*=1.-e;
 q=E_(u+o*f)*T(vec2(0.,1.),w).r*(1.-n);b=q+b*(1.-q.a);e*=1.-q.a;i_*=1.-q.a;q=E_(U(s)+o*f)*T(vec2(0.),s+o).r;b=q+b*(1.-q.a);hs+=q.a;es+=e*(1.-q.a);us+=i_*(1.-q.a);}else b=E_(u+o*f);if(ku){b*=1.-kutsu(p+o);vec4 q=E_(U(kb)+o*f)*(1.-b.a);q.rgb*=1.-.55*E_(u+vec2(4.,-26.)*f).a*(1.-kutsu(p+vec2(4.,-26.)));b+=q;bs+=q.a;}c+=b;}}
 float a=c.a*.2;if(a<=.002){gl_FragColor=vec4(0.);return;}vec3 l=c.rgb/c.a;float mi=S(.04,.24,1.-l.r/max(l.g,.001))*S(1040.,1080.,p.y);   /* mi＝裾の、染めた緑の所 */
 vec3 h=texture2D(hi,u).rgb,k=texture2D(kt,u).rgb;k.r=texture2D(ok,u).r;if(ka){vec2 w=U(s);hs/=c.a;h=mix(h,texture2D(hi,w).rgb,hs);k=mix(k,vec3(texture2D(ok,w).r,texture2D(kt,w).gb),hs);es/=c.a;vec3 y=T(vec2(1.,2.),bp).rgb;h=mix(h,mix(T(vec2(0.,3.),bp).rgb,texture2D(hi,ub).rgb,S(270.,290.,bp.y)),es);k=mix(k,vec3(texture2D(ok,U(vec2(bp.x,max(bp.y,246.)))).r,0.,S(.03,.14,y.r-y.g)*S(262.,244.,bp.y)),es);us/=c.a;h=mix(h,vec3(.70,.70,.53),us);k=mix(k,vec3(.50,.20,0.),us);}if(ku){vec2 w=U(kb);bs/=c.a;h=mix(h,texture2D(hi,w).rgb,bs);k.r=mix(k.r,texture2D(ok,w).r,bs);}h*=h;
 if(ka&&k.b>.02){float q=0.;for(int i=0;i<4;i++)q+=T(vec2(0.),s+vec2(2.5,-2.)+float(i)*vec2(2.8,-2.)).r;q*=.21*k.b*(1.-es);h*=vec3(1.-q,vec2(1.-.35*q));}   /* 髪が、額とほおに落とすうすい影 */
   /* 明るさは、平方根で入れてある */
 /* 枝のあいだの日。碧の上でなく、景色のほうに止まっていて、体の丸みに沿って落ちる */
 float z=k.r*255.-110.;vec2 w=vec2(6.*sin(t*.7)+3.5*sin(t*1.3),4.*sin(t*.9)),e=(v+vec2(-1.1*z,.12*z)+w-vec2(-140.,-40.))/vec2(1080.,1580.);float d=mix(1.,.62*texture2D(ko,e).r+.38*texture2D(ko,e+vec2(.011*sin(t*1.9),.006*sin(t*2.3+1.))).r,kz);
 float r=h.r*d;vec3 rr=mix(vec3(r),pow(vec3(r+1e-4),vec3(.92,1.,1.04)),k.b);   /* 肌は、日かげとの境が赤みを帯びる */
 {float q,e,b=hida(v,q,e);b*=(1.-bs)*(1.-k.b)*(cos(q)+.4*cos(2.*q+.9+t*.3));rr*=1.+.44*b;h.gb*=1.+.24*b;}   /* ひだの陰 */
 /* 顔の丸み：日は右の手前から。左のほおは、やわらかく日かげに入る */
 {vec2 f=(p-vec2(530.,166.))/vec2(60.,72.);float n=S(-.20,.96,f.x*.80-f.y*.14+sqrt(max(0.,1.-dot(f,f)))*.57);n*=1.-.42*G(p,vec2(524.,180.),vec2(8.,11.));rr*=mix(1.,mix(KAO,1.06,n),k.b*S(258.,236.,p.y));rr*=mix(1.,mix(.42,1.12,S(-150.,95.,s.x-530.)),(1.-k.b)*S(300.,240.,p.y)*S(60.,110.,p.y));}
 float tsuya=S(.012,.15,Lm(l))*(1.-k.b)*S(300.,240.,p.y)*S(470.,560.,s.x)*S(236.,150.,p.y);   /* 髪の、日の照り */
 /* 肌：白い服の 6〜7 割の明るさ（人の肌と同じ割合）と、もとの絵の血色。日かげでは、空の青だけでなく、服と道の照り返しも受ける */
 l=mix(l,max(mix(vec3(Lm(l)),l,1.12),0.)*vec3(.93,.83,.81),k.b);
 l*=mix(vec3(1.30,.93,.58),vec3(1.14,.97,.79),k.b)*mix(1.75,1.46,k.b)*bi.y*rr+mix(vec3(.69,.98,1.17),vec3(1.02,.94,.88),.6*k.b)*.35*bi.x*h.g+vec3(1.06,.95,.78)*mix(.18,.30,k.b)*bi.x*h.b;
 l=mix(vec3(Lm(l)),l,1.-.15*k.g)*mix(vec3(1.),vec3(1.02,.97,1.03),k.g)+tsuya*rr.x*vec3(1.,.80,.46)*.25;   /* 髪は、日なたで鮮やかになりすぎないように */
 l=l*(1.-.3*clamp((p.y-79.)/1425.,0.,1.))+vec3(.0053,.0067,.0081);   /* 画の下のほうを沈める（背景と同じ）。手前の空気の、うすい明るさ */
 l=tone(l,k.b);
 /* 「ミツバチの目」のとき：背景と同じ式で、碧の色も置きかわる（人の肌だけは、元の色を多めに残す。血の気が消えないように） */
 if(hc>0.){vec3 q=pow(l,vec3(2.2)),n=vec3(.40*q.g+.02*q.r,.60*q.g+.14*q.b,.10*q.g+.98*q.b);n=clamp(mix(vec3(Lm(n)),n,1.22)*1.02,0.,1.);float m=mix(.28,.56,k.b);l=mix(l,pow((n*(1.-m)+q*m*mix(vec3(.86,.96,1.12),vec3(.88,.95,1.06),k.b))*(1.+.06*k.b),vec3(1./2.2)),hc);l=mix(l,vec3(.25,.34,.36)+.52*(l-vec3(.40,.47,.48)),hc*.9*mi*(1.-bs));}
 a=mix(a,S(.22,.80,a),S(620.,760.,p.y)*S(470.,330.,p.x)*(1.-bs));
 gl_FragColor=vec4(l,1.)*a*al;}`.replace('KAO', '.28');
/* 上の kaze と同じ式（落ち葉も、同じ風で転がる） */
export const kaze = q => { const u = q * .162 + .20 + .05 * Math.sin(q * .47), i = Math.floor(u), f = u - i; return .13 + .04 * Math.sin(q * 2.3 + .6) + .03 * Math.sin(q * 1.1) + (.62 + .22 * Math.sin(i * 1.9 + .9)) * ss(0, .11, f) * (1 - ss(.15, .47, f)); };
const gazo = (u, s) => fetch(u + V).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...s }));
export class Ikiru {
  /* oki(): { x, y, s } ＝足もとの画面の位置（px）と、1 m の px。cho：蝶も出す */
  constructor(host, cls, { oki, base = 'img/aoi/', cho = true, bi = [.30, .775], kz = 1 }) { Object.assign(this, { host, oki, base, cho, bi, kz }); const c = this.cv = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); this.al = 1; this.t = 0; this.drawn = false; this.on = false; this.mu = this.em = this.hd = this.wi = 0; this.b = {}; this.P = [0, 0, 0, 0]; this.kt = -9; this.iki = [-1.2, 3.9, 1, 0]; this.gz = [0, 0]; this.mabu = 0; this.mata = 1.7; this.miru = 0; this.hachi = this.hc = 0; this.nod = -9; this.d = [0, 0, 0];
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = {}; for (const k of ['r', 'ji', 'hi', 'kt', 'ko', 'ok', 'km', 't', 'al', 'mb', 'mu', 'em', 'kz', 'fp', 'hc', 'fz', 'gz', 'bi', 'as', 'kd', 'te', 'ra', 'rb', 'wa', 'wb', 'rt']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); host.append(c); }
  async yomu() { const gl = this.gl, b = this.base, [j, h, z, o, w, y, k, J] = await Promise.all([...['ji', 'hi', 'kt', 'ko', 'oku', 'kami'].map(n => gazo(b + 'aoi_' + n + '.webp')), this.cho ? gazo(b + 'cho.webp', { premultiplyAlpha: 'default' }) : null, this.cho ? fetch(b + 'cho.json' + V).then(r => r.json()) : null]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); [[j, 0, 'ji', gl.RGBA], [h, 1, 'hi', gl.RGB], [z, 2, 'kt', gl.RGB], [o, 3, 'ko', gl.RGB], [w, 4, 'ok', gl.RGB], [y, 5, 'km', gl.RGB]].forEach(([m, i, n, f]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [q, w] of [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + q], w); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, m); gl.uniform1i(this.u[n], i); m.close(); });
    if (k) { this.C = J; this.ct = k; const e = this.cc = document.createElement('canvas'); e.className = this.cv.className + ' cho24'; e.setAttribute('aria-hidden', 'true'); e.width = e.height = J.S; this.cx = e.getContext('2d'); e.style.visibility = 'hidden'; this.host.append(e); } }
  /* 重さの置き方（−1＝向かって左の足、＋1＝右の足）。間は、そろえない */
  omo(t) { const f = n => n < 3 ? [[-9, .80, 1], [2.1, .46, 1.7], [8.2, -.74, 1.5]][n] : [8.2 + 9.4 * (n - 2) + 4.4 * (hb(n, 1) - .5), (n % 2 ? 1 : -1) * (.52 + .42 * hb(n, 2)), 1.3 + .5 * hb(n, 3)]; let n = Math.max(2, Math.floor((t - 8.2) / 9.4) + 4); while (n && f(n)[0] > t) n--; const [a, b, d] = f(n), z = n ? f(n - 1)[1] : b; const v = t - a - d; return z + (b - z) * (mj((t - a) / d) + (v > 0 ? .055 * Math.sin(2.7 * v) * Math.exp(-1.4 * v) : 0)); }
  /* 体：絵の上の点が、いまどれだけ動いているか（式は、上の tai と同じ） */
  tai(x, y) { const { wa: a, wb: b, te: e } = this.b, m = ss(250, 330, y), k = (x - 548) / 135, h = Math.exp(-(((x - 598) / 105) ** 2) - ((y - 690) / 105) ** 2), mx = (p, q, w) => p + (q - p) * w; return [mx(mx(.5 * a[1], a[0], ss(1420, 830, y)), a[2], ss(800, 330, y)) + b[3] * (x - 545) * m * (1 - ss(430, 560, y)) + a[3] * Math.max(0, 1 - k * k) * m * (1 - ss(640, 900, y)) + h * (e[0] + e[2] * (650 - y)), b[0] * (x - 530) * m * (1 - ss(430, 640, y)) + b[1] * (x - 560) * ss(560, 740, y) * (1 - ss(820, 1150, y)) - b[2] * (1 - ss(400, 650, y)) + h * (e[1] + e[2] * (x - 575))]; }
  /* ばね：行き先 x へ、速さ w、止まり方 z（1＝行き過ぎない） */
  bane(k, x, w, z, dt) { const o = this.ba ||= {}, q = o[k] ||= [x, 0]; for (let n = Math.ceil(dt / .017), i = 0; i < n; i++) { const d = dt / n; q[1] += ((x - q[0]) * w * w - 2 * z * w * q[1]) * d; q[0] += q[1] * d; } return q[0]; }
  susumu(dt) { const t = this.t += dt, C = this.C; this.hd += dt * (.30 + 3.6 * kaze(t - .3)); this.wi += dt * Math.max(0, kaze(t) - .26); const e = r => 1 - Math.exp(-dt * r), B = this.b, s0 = this.omo(t), s1 = this.omo(t - .11), s2 = this.omo(t - .24), yu = 4.2 * Math.sin(t * .61 + .6) + 2.6 * Math.sin(t * 1.07 + 2.1) + 1.2 * Math.sin(t * 1.93 + 4);   /* 立っているあいだの、小さな揺れ */
    /* 息：吸うより、吐くほうが長い。間も深さも、そろえない。ときどき、深く */
    let I = this.iki; if (t - I[0] > I[1]) { const n = I[3] + 1; I = this.iki = [I[0] + I[1], 3.3 + 1.3 * hb(n, 5), n % 5 === 3 ? 1.9 : .85 + .35 * hb(n, 6), n]; } const iu = (t - I[0]) / I[1], br = I[2] * ss(0, .40, iu) * (1 - ss(.44, .96, iu));
    /* 顔の向き。しばらく止まって、また少し動く。ときどき、景色のほうを見る */
    const n = Math.floor(t / 3.3), kn = n + (t / 3.3 - n > .55 * hb(n, 7) ? 0 : -1), h = q => kn < 1 ? 0 : 2 * hb(kn, q) - 1; let yw = 3.1 * h(8), rl = 1.5 * h(9), pt = 1.3 * h(10) - .3, gx = 0, gy = 0, look = 0, K = null, kei = 0;
    if (C) { const T = C.T, [w0, w1] = C.wa, p = C.p; let q = t; if (q > w1) q = w0 + (q - w0) % (w1 - w0); let i = q < p[0][0] ? -1 : 0; if (!i) { let a = 0, b = p.length - 1; while (a < b) { const m = a + b + 1 >> 1; p[m][0] <= q ? a = m : b = m - 1; } i = a; }
      if (i >= 0) { const a = p[i], b = p[Math.min(i + 1, p.length - 1)], f = b[0] > a[0] ? cl((q - a[0]) / (b[0] - a[0])) : 0; K = { i: a[3] ?? i, h: a[4] || 1, x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f, g: ss(T - .5, T, t), w: ss(T - .12, T + .1, t) }; }
      /* 気づく → 目で追う → とまるのを見とどける → 顔を上げて、こちらを見る → 景色を見る → また蝶を見る */
      const u = t - T, c = u % 15.2; look = u < 0 ? ss(T - 1.5, T - .5, t) : c < 1.5 || (c > 9.6 && c < 11.4) ? 1 : 0; kei = u > 0 && c > 5.6 && c < 7.9 ? 1 : 0; if (this.miru > t) look = kei = 0;
      if (K && t > 1.45 && (look > 0 || u < 0)) { gx = cl((K.x - 530) / 330, -1, 1) * 13; gy = cl((K.y - 160) / 330, -.5, 1) * 17; if (u < 0) yw = .42 * gx, pt = .30 * gy * (1 - look); } }
    { const g = ss(.34, .62, kaze(t - .2)); yw -= 1.6 * g; pt += 1.5 * g; } if (C && t > C.T + 2.1) { const u = t - C.T, c = u % 15.2; if (c > 2.1 && c < 5.1) rl += Math.floor(u / 15.2) % 2 ? -1.6 : 2.4; }
    if (this.miru > t) yw *= .3, rl = 2.2; else if (kei) yw = -10, pt = -1.4, rl = -1.2, gx = -22, gy = -3;
    const kk = t - this.kt, f = kk < 1.2 ? 1.6 : 1, mu = this.mu = this.bane('mu', look, 5.4 * f, 1, dt), y_ = this.bane('yw', yw, (C && t < C.T ? 5 : 3.7) * f, 1, dt), r_ = this.bane('rl', rl, 3.2 * f, 1, dt), p_ = this.bane('pt', pt, 3.7 * f, 1, dt), nk = (t - this.nod - .30) / .17, nd = Math.abs(nk) < 3 ? Math.exp(-nk * nk) : 0;
    /* 頭の俯き・首の俯き・向き・かしげ（度） */
    const P = this.P = [10 * mu + .65 * p_ + 7 * nd + .32 * Math.sin(t * .67 + 3) + .18 * Math.sin(t * 1.43), 6 * mu + .35 * p_ - .25 * br + 3 * nd, y_ + 2.2 * mu + .50 * Math.sin(t * .83 + 1) + .26 * Math.sin(t * 1.71 + 2), r_ + 3 * mu - 1.1 * s2 + .40 * Math.sin(t * .53 + .5)];   /* 止まっているあいだも、頭はほんの少し動きつづける */
    /* 目は、頭より先に行き先へ。頭が動くあいだも、見ている所から離れない */
    const g = this.gm ||= [0, 0], sa = Math.hypot(gx - g[0], gy - g[1]); g[0] += (gx - g[0]) * e(19); g[1] += (gy - g[1]) * e(19); const lk = this.lk = (this.lk || 0) + ((C && t < C.T ? ss(C.T - .85, C.T - .5, t) : look) - (this.lk || 0)) * e(kk < 1.2 || !look ? 16 : 11), D = Math.PI / 180; this.gz = [cl(10.5 * Math.sin((g[0] - P[2]) * D) * (1 - lk) + 1.3 * lk, -3, 3), cl(10.5 * Math.sin((g[1] - P[0] - P[1]) * D) * (1 - lk) + 4 * lk, -.9, 4.1)];
    this.ma = Math.max(.44 * lk, .16 * cl(this.gz[1] / 2.6)); this.em += ((C && t > C.T - .7 ? .95 - .12 * look : .15) - this.em) * e(1.5);
    /* 体 */
    const wx = 41 * s0 + .8 * yu, wl = this.bane('wl', wx, 4.4, .42, dt), sx = 38 * s1 + 1.25 * yu; B.wa = [wx, wl, sx, -4 * s1 + .55 * y_]; B.wb = [.042 * s1 + .0011 * yu, -.056 * s0, 6.4 * br, .016 * br]; B.te = [0, 0, 0]; { const [a, b] = this.tai(598, 690), x = this.bane('hx', a, 9.5, .60, dt), y = this.bane('hy', b, 9.5, .60, dt); B.te = [x - a, y - b, .010 * Math.sin(t * .61 + 1) + .006 * Math.sin(t * 1.37)]; } B.as = [6.5 * ss(.30, .85, s2), 5 * ss(.30, .85, -s2)];
    /* 毛先は、頭におくれて止まり、まっすぐ垂れる */
    { const x = P[2] * 1.5 + sx * .9, y = P[3] * D * 120; B.kd = [this.bane('kx', x, 7.2, .30, dt) - x + this.bane('kr', y, 7.2, .34, dt), 0]; }
    /* 蝶は、とまった指といっしょに動く */
    if (K) { const F = C.p[C.p.length - 1]; let d = this.tai(F[1], F[2]); d = this.tai(F[1] + d[0], F[2] + d[1]); K.x += d[0] * K.g; K.y += d[1] * K.g; } this.K = K; this.hc = cl(this.hc + (this.hachi ? dt : -dt) / .12);
    /* まばたき：閉じる .05 秒、開く .12 秒。目線が大きく動くときにも。声をかけられた直後は、しない */
    if (kk < 1.3) { this.mata = Math.max(this.mata, this.kt + 1.3); this.mabu *= Math.exp(-dt * 24); } if (C && t < C.T) this.mata = Math.max(this.mata, 2.45); else if (sa > 9 && kk > 1.3 && this.mata > t && t - (this.mz || -9) > .9) this.mata = t; if (t >= this.mata) { const k = t - this.mata; this.mabu = k < .05 ? ss(0, .05, k) : k < .10 ? 1 : 1 - ss(.10, .22, k); if (k > .22) { this.mabu = 0; this.mz = t; this.mata = t + 2.3 + Math.random() * 3.2; } } }
  okuru() { const gl = this.gl, u = this.u, B = this.b, [a, n, b, c] = this.P.map(v => v * Math.PI / 180), R = (a, b, c) => { const A = Math.cos(a), S = Math.sin(a), E = Math.cos(b), F = Math.sin(b), G = Math.cos(c), H = Math.sin(c); return [[G * E, -G * F * S - H * A, G * F * A - H * S], [H * E, -H * F * S + G * A, H * F * A + G * S]]; }, o = R(n, b * .4, c * .4), q = R(a + n, b, c), v = r => 2 * r[0] - 86 * r[1] + 15 * r[2], w = r => 6 * r[0] - 8 * r[1] + 77 * r[2], x = 522 + v(o[0]), y = 264 + v(o[1]);
    gl.uniform3f(u.ra, ...q[0]); gl.uniform3f(u.rb, ...q[1]); gl.uniform4f(u.rt, x, y, x + w(q[0]) - 530, y + w(q[1]) - 170); gl.uniform4f(u.wa, ...B.wa); gl.uniform4f(u.wb, ...B.wb); gl.uniform3f(u.te, ...B.te); gl.uniform2f(u.as, ...B.as); gl.uniform2f(u.kd, ...B.kd); }
  paint() { const gl = this.gl; if (!gl || !this.u) return; const { x, y, s } = this.oki(), k = s / PM, d = Math.min(devicePixelRatio || 1, k < .32 ? 3 : 2), al = this.al, vis = al > .003 ? 'visible' : 'hidden'; if (this.cv.style.visibility !== vis) this.cv.style.visibility = vis; if (this.cc) this.cc.style.visibility = this.K ? vis : 'hidden'; if (vis === 'hidden') return;
    const X = Math.floor(x + (O[0] - FX) * k), Y = Math.floor(y + (O[1] - FY) * k), w = Math.ceil(O[2] * k) + 2, h = Math.ceil(O[3] * k) + 2, c = this.cv, W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = w + 'px'; c.style.height = h + 'px'; } c.style.transform = `translate(${X}px,${Y}px)`;
    const u = this.u, fx = x + (O[0] - FX) * k - X, fy = y + (O[1] - FY) * k - Y; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.r, fx / w * 2 - 1, 1 - fy / h * 2, O[2] * k / w * 2, -O[3] * k / h * 2); gl.uniform1f(u.t, this.t); gl.uniform1f(u.al, al); gl.uniform1f(u.kz, this.kz); gl.uniform1f(u.hc, this.hc); gl.uniform1f(u.fz, this.hd); gl.uniform1f(u.mb, Math.max(this.mabu, this.ma)); gl.uniform1f(u.mu, this.mu); this.okuru(); gl.uniform1f(u.em, this.em); gl.uniform2f(u.gz, ...this.gz); gl.uniform4f(u.bi, this.bi[0] / .40, this.bi[1] / .78, 0, 0); gl.uniform1f(u.fp, Math.max(.6, 1 / (k * d))); const K = this.K; gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.drawn = true; this.ato && this.ato(this);
    if (K && this.cx) { const S = this.C.S, e = this.cc, g = this.cx, q = (this.C.Z || S) * k * K.h, z = Math.round(q * d); if (e.width !== z) { e.width = e.height = z; e.style.width = e.style.height = q + 'px'; } g.clearRect(0, 0, z, z); g.drawImage(this.ct, K.i % this.C.COL * S, (K.i / this.C.COL | 0) * S, S, S, 0, 0, z, z); e.style.opacity = al; e.style.transform = `translate(${(x + (K.x - FX) * k - q / 2).toFixed(1)}px,${(y + (K.y - FY) * k - q / 2).toFixed(1)}px)`; } }
  tsuzuku() { if (this.on || !this.gl) return; this.on = true; let l = 0; const f = n => { if (!this.on) return; const dt = l ? Math.min(.05, (n - l) / 1000) : 0; l = n; this.susumu(dt); this.paint(); this.r = requestAnimationFrame(f); }; this.r = requestAnimationFrame(f); }
  tomeru() { this.on = false; cancelAnimationFrame(this.r); }
  /* 声をかけられたら、顔を上げてこちらを見る */
  mite(b = 4.5) { this.miru = this.t + b; this.kt = this.t; }
  unazuku() { this.nod = this.t; }
}
