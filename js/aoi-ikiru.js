/* © mitsulab. 一枚の碧を、その場で息づかせる。髪と裾に風、息、まばたき、目線、木もれ日。蝶は、重ねた手の指へ来てとまる。
   光は、背景と同じ氷川参道の場面に碧の形を置いて計算したもの（aoi_hi＝日の当たり・空の明るさ・照り返し、aoi_oku＝奥行き、aoi_kt＝髪・肌、aoi_ko＝枝のあいだから落ちる日）。色の式も背景と同じ。
   座標は元の絵の px（1024×1536、足もと＝FX,FY、1 m＝PM） */
export const FX = 498, FY = 1486, PM = 879.5, O = [64, 16, 704, 1488], V = '?v=1225c';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, TAU = Math.PI * 2;
const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 r;void main(){v=vec2(64.,16.)+p*vec2(704.,1488.);gl_Position=vec4(r.xy+p*r.zw,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D ji,hi,kt,ko,ok,km;uniform float t,al,mb,mu,em,kz,fp,hc,fz;uniform vec2 gz;uniform vec4 bi;
float S(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float G(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec2 U(vec2 p){return(p-vec2(64.,16.))/vec2(704.,1488.);}
vec2 lid(vec2 p,float U,float L,float A,float c){float E=max(U,mix(U,L-.7,mb)),y0=U-A;if(p.y<y0||p.y>L+3.||L-U<.4)return p;if(p.y<E+1.3)return vec2(p.x,y0+(p.y-y0)*(U+1.3-y0)/(E+1.3-y0));vec2 q=p-gz*S(0.,2.4,p.y-U)*S(0.,2.2,L-p.y)*(1.-S(7.5,11.5,abs(p.x-c-gz.x)));q.y=max(q.y,min(p.y,U+3.));return q;}
vec2 me(vec2 p){float x=p.x,u,b,U,L,w;
 if(x>482.&&x<517.){u=x<503.5?(x-503.5)/21.6:(x-503.5)/13.7;b=mix(154.4,157.1,(x-482.)/35.);U=b-9.*pow(max(0.,1.-u*u),x<503.5?1.8:.8);w=(x-499.5)/(x<499.5?14.:17.6);L=b+4.7*pow(max(0.,1.-w*w),1.5);return lid(p,U,L,10.,500.5);}
 if(x>549.&&x<574.){u=x<559.?(x-559.)/10.1:(x-559.)/15.1;b=mix(153.6,146.7,(x-549.)/25.);U=b-8.4*pow(max(0.,1.-u*u),x<559.?.57:.8);w=(x-561.)/(x<561.?13.:13.2);L=b+5.*pow(max(0.,1.-w*w),x<561.?1.:1.4);return lid(p,U,L,7.,557.5);}return p;}
/* 風は、向かって右から。ふだんは凪いでいて、ときどき、一陣の風が来る（すばやく強まり、ゆっくり止む）。髪にも裾にも、同じ風がわたる */
float kaze(float q){float u=q*.162+.20+.05*sin(q*.47),f=fract(u);return .13+.04*sin(q*2.3+.6)+.03*sin(q*1.1)+(.62+.22*sin(floor(u)*1.9+.9))*S(0.,.11,f)*(1.-S(.15,.47,f));}
/* 裾のひだ：腰から放射に伸び、すそほど深い。凪ではほとんど止まり、風が来ると、風と同じ向きに渡る（返すのは深さ。q＝ひだの位相。e＝布が折り重なって、とげにならないための、動きの上限） */
float hida(vec2 p,out float q,out float e){float n=max(p.y-399.,1.),w=(p.x-579.)/n,m=w*13.+fz*.35+.8,b=pow(clamp((p.y-680.)/570.,0.,1.),1.05)*(.68+.46*kaze(t-.35))*(1.02-.46*cos(m)+.20*sin(w*27.+fz*.6));q=w*40.+2.5*sin(m)+.9*sin(w*31.+2.)+fz;e=b*25.9*(40.+32.5*cos(m)+27.9*cos(w*31.+2.))*sqrt(1.+w*w)/n;e=1./sqrt(1.+e*e);return b;}
/* 裾の下に見える靴の覆い（1＝靴）。裾は、動かない靴の上をわたる */
float kutsu(vec2 q){float d=q.x-496.,h=q.x>424.&&q.x<585.?1312.-min(d*d*(d<0.?.0014:.00097),5.5):1316.;return S(h+.3,h+1.9,q.y);}
/* 体のゆれと息。重さを、左右の足へゆっくり移す */
vec2 tai(vec2 p){float x=p.x,y=p.y,s=pow(clamp((1486.-y)/1400.,0.,1.),1.3),k=S(980.,560.,y),br=sin(t*1.42),up=1.-S(430.,640.,y);return vec2(s*(7.5*sin(t*.86-.5*k)+3.4*sin(t*.47+2.-.4*k))+(x-522.)*.0060*br*S(250.,330.,y)*(1.-S(430.,560.,y)),-up*(1.3+1.3*br));}
/* 布と体のずれ。凪のとき、裾は体に沿って下がる。風が来ると、腰から裾へ、少しおくれて左へふくらむ。布の波は、風と同じ向きに渡る */
vec2 ugoki(vec2 p){float x=p.x,y=p.y,h=clamp((y-650.)/660.,0.,1.),g=kaze(t-.10-.40*h),a=pow(h,1.5);vec2 d=tai(p);
 d+=a*(S(640.,210.,x)*(1.05-g)*vec2(290.,108.)-S(560.,700.,x)*g*vec2(20.,0.)+(.30+g)*vec2(8.*sin(t*1.9+x*.016-y*.005)+3.5*sin(t*3.1+x*.029+1.),7.*sin(t*1.9+x*.022+.6)+3.*sin(t*3.1+x*.037))+g*g*vec2(5.*sin(t*6.1+x*.031-y*.010),6.*sin(t*6.1+x*.031+1.2)));
 float q,e,b=hida(p,q,e);return d+b*e*vec2(9.5*(sin(q)+.32*sin(2.*q+.9+t*.3)),8.5*sin(q+1.1));}
/* 頭：奥行きを使って、うつむく・向く・かしげる。うつむく軸は、顔の向いているほうに合わせる（だから少し、かしぐ） */
vec2 zure(vec2 q){float w=1.-S(214.,262.,q.y);if(w<=0.)return vec2(0.);float z=texture2D(ok,U(q)).r*255.-110.,a=.41*mu+.016*sin(t*.57+1.),b=.02*mu+.020*sin(t*.33),c=.0085*sin(t*.41+.5)+.004*sin(t*.97)+.13*mu;vec2 o=q-vec2(528.,238.);float y=o.y*cos(a)+z*sin(a),n=z*cos(a)-o.y*sin(a),x=o.x*cos(b)+n*sin(b);return(vec2(cos(c)*x-sin(c)*y,sin(c)*x+cos(c)*y)-o)*w;}
/* 髪は、顔とは別の一枚。根もとから先へ、裾と同じ風がわたる（顔にかかる毛束と前髪は、動かさない） */
vec2 nabi(vec2 q){float r=S(95.,262.,q.y),n=46.-28.*S(196.,250.,q.y),w=r*S(n,n+50.,abs(q.x-531.))*(q.x>531.?.55:1.),g=kaze(t-.16*r);return w*vec2(-98.*(g-.20)+g*(10.*sin(t*1.95-r*2.1+q.x*.020)+6.*sin(t*3.2-r*3.+q.x*.050))+1.6*sin(t*4.9+q.x*.13-r*3.),-34.*(g-.20)+g*(5.*sin(t*1.95-r*2.1+q.x*.034+1.)+2.4*sin(t*3.7+q.x*.08)));}
/* 髪の覆い（x）と、髪がよけた下に残る、奥の髪（y） */
vec2 oi(vec2 q){vec2 a=(q-vec2(360.,50.))/vec2(320.,250.);if(a.x<0.||a.x>1.||a.y<0.||a.y>1.)return vec2(0.,1.);a.y=clamp(a.y,.003,.997)*.5;return vec2(texture2D(km,a).r,texture2D(km,a+vec2(0.,.5)).r);}
vec4 E_(vec2 u){vec4 q=texture2D(ji,u);q.a=clamp((q.a-.02)/.96,0.,1.);return vec4(pow(q.rgb,vec3(2.2))*q.a,q.a);}
float Lm(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 A(vec3 x){return(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
/* 背景の画を作ったときと同じ、明るさの曲線 */
vec3 tone(vec3 c,float n){vec3 x=max(c,vec3(1e-6))*.8;float l=Lm(x);x=max(vec3(l)+(x-l)*1.06,vec3(1e-6));l=Lm(x);float f=A(vec3(l)).r;vec3 w=.65*x*(f/l)+.35*A(x);float m=max(w.r,max(w.g,w.b)),o=clamp((m-.8)/.7,0.,1.)*(1.-.6*n);w=mix(w,vec3(max(f,min(w.r,min(w.g,w.b)))),o);w=clamp(w,0.,1.);w.g=max(w.g,min(w.r,w.b*.94));return mix(12.92*w,1.055*pow(w,vec3(1./2.4))-.055,step(vec3(.0031308),w));}
void main(){vec2 p=v-ugoki(v),s=p;bool ka=p.y<312.,ku=v.y>1240.&&v.x>396.&&v.x<668.;vec2 kb=v-tai(v);kb.y=max(kb.y,1326.);if(ka){vec2 q=p;for(int i=0;i<5;i++)q=mix(q,p-zure(q),i<1?1.:.7);p=s=q;for(int i=0;i<5;i++)s=mix(s,p-nabi(s),i<1?1.:.7);}
 vec2 kp=p;p.y+=em*(2.+.9*mu)*(G(p,vec2(518.,199.),vec2(8.,6.))+G(p,vec2(550.,196.),vec2(7.,6.)))-em*.7*(G(p,vec2(500.,163.),vec2(16.,5.))+G(p,vec2(561.,158.),vec2(14.,5.)));p.y+=mu*1.1*(G(p,vec2(503.,134.),vec2(20.,5.))+G(p,vec2(560.,129.),vec2(16.,5.)));   /* 目を落とすとき、眉はやわらぐ */
 /* 目を落とすと、目じりも下がる（上目づかいに見えないように） */
 float me_=max(mu,.6*mb);p.y+=me_*(.9*(G(p,vec2(512.,157.),vec2(6.,5.))+G(p,vec2(551.,154.),vec2(5.,5.)))-2.1*(G(p,vec2(480.,151.),vec2(9.,7.))+1.15*G(p,vec2(577.,145.),vec2(8.,7.)))-1.7*(G(p,vec2(500.,151.),vec2(10.))+G(p,vec2(560.,147.),vec2(9.,10.))));p=me(p);
 vec2 u=U(p);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(0.);return;}
 /* 小さく写るときも、ふちと髪がざらつかないように、画面の 1 点の広さを 5 か所で読む */
 vec4 c=vec4(0.);float hs=0.,bs=0.,kg=.58*S(0.,9.,length(s-kp));{vec2 f=1./vec2(704.,1488.);for(int i=0;i<5;i++){vec2 o=(i==0?vec2(0.):i==1?vec2(.13,.38):i==2?vec2(-.38,.13):i==3?vec2(-.13,-.38):vec2(.38,-.13))*fp;vec4 b=E_(u+o*f);if(ka){vec2 m=oi(p+o);vec4 q=E_(U(s)+o*f)*oi(s+o).x;b*=1.-m.x+m.x*m.y;b.rgb*=1.-kg*m.x;b=q+b*(1.-q.a);hs+=q.a;}if(ku){b*=1.-kutsu(p+o);vec4 q=E_(U(kb)+o*f)*(1.-b.a);q.rgb*=1.-.55*E_(u+vec2(4.,-26.)*f).a*(1.-kutsu(p+vec2(4.,-26.)));b+=q;bs+=q.a;}c+=b;}}
 float a=c.a*.2;if(a<=.002){gl_FragColor=vec4(0.);return;}vec3 l=c.rgb/c.a;float mi=S(.04,.24,1.-l.r/max(l.g,.001))*S(1040.,1080.,p.y);   /* mi＝裾の、染めた緑の所 */
 vec3 h=texture2D(hi,u).rgb,k=texture2D(kt,u).rgb;k.r=texture2D(ok,u).r;if(ka){vec2 w=U(s);hs/=c.a;h=mix(h,texture2D(hi,w).rgb,hs);k=mix(k,vec3(texture2D(ok,w).r,texture2D(kt,w).gb),hs);}if(ku){vec2 w=U(kb);bs/=c.a;h=mix(h,texture2D(hi,w).rgb,bs);k.r=mix(k.r,texture2D(ok,w).r,bs);}h*=h;
 if(ka&&k.b>.02){float q=0.;for(int i=0;i<4;i++)q+=oi(s+vec2(2.5,-2.)+float(i)*vec2(2.8,-2.)).x;q*=.21*k.b;h*=vec3(1.-q,vec2(1.-.35*q));}   /* 髪が、額とほおに落とすうすい影 */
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
  constructor(host, cls, { oki, base = 'img/aoi/', cho = true, bi = [.30, .775], kz = 1 }) { Object.assign(this, { host, oki, base, cho, bi, kz }); const c = this.cv = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); this.al = 1; this.t = 0; this.drawn = false; this.on = false; this.mu = this.mo = this.em = this.hd = this.wi = 0; this.gz = [0, 0]; this.mabu = 0; this.mata = 1.7; this.miru = 0; this.hachi = this.hc = 0; this.nod = -9; this.d = [0, 0, 0];
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = {}; for (const k of ['r', 'ji', 'hi', 'kt', 'ko', 'ok', 'km', 't', 'al', 'mb', 'mu', 'em', 'kz', 'fp', 'hc', 'fz', 'gz', 'bi']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); host.append(c); }
  async yomu() { const gl = this.gl, b = this.base, [j, h, z, o, w, y, k, J] = await Promise.all([...['ji', 'hi', 'kt', 'ko', 'oku', 'kami'].map(n => gazo(b + 'aoi_' + n + '.webp')), this.cho ? gazo(b + 'cho.webp', { premultiplyAlpha: 'default' }) : null, this.cho ? fetch(b + 'cho.json' + V).then(r => r.json()) : null]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); [[j, 0, 'ji', gl.RGBA], [h, 1, 'hi', gl.RGB], [z, 2, 'kt', gl.RGB], [o, 3, 'ko', gl.RGB], [w, 4, 'ok', gl.RGB], [y, 5, 'km', gl.RGB]].forEach(([m, i, n, f]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [q, w] of [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + q], w); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, m); gl.uniform1i(this.u[n], i); m.close(); });
    if (k) { this.C = J; this.ct = k; const e = this.cc = document.createElement('canvas'); e.className = this.cv.className + ' cho24'; e.setAttribute('aria-hidden', 'true'); e.width = e.height = J.S; this.cx = e.getContext('2d'); e.style.visibility = 'hidden'; this.host.append(e); } }
  /* 絵の上の点が、いまどれだけ動いているか（体のゆれと息だけ） */
  zure(y) { const t = this.t, s = cl((1486 - y) / 1400) ** 1.3, k = ss(980, 560, y); return [s * (7.5 * Math.sin(t * .86 - .5 * k) + 3.4 * Math.sin(t * .47 + 2 - .4 * k)), -(1 - ss(430, 640, y)) * (1.3 + 1.3 * Math.sin(t * 1.42))]; }
  susumu(dt) { const t = this.t += dt, C = this.C; this.hd += dt * (.30 + 3.6 * kaze(t - .3)); this.wi += dt * Math.max(0, kaze(t) - .26); let K = null, look = 0, gx = .5 * Math.sin(t * .6), gy = .25 * Math.sin(t * .43);
    if (C) { const T = C.T, [w0, w1] = C.wa, p = C.p; let q = t; if (q > w1) q = w0 + (q - w0) % (w1 - w0); let i = q < p[0][0] ? -1 : 0; if (!i) { let a = 0, b = p.length - 1; while (a < b) { const m = a + b + 1 >> 1; p[m][0] <= q ? a = m : b = m - 1; } i = a; }
      if (i >= 0) { const a = p[i], b = p[Math.min(i + 1, p.length - 1)], f = b[0] > a[0] ? cl((q - a[0]) / (b[0] - a[0])) : 0, z = this.zure(p[p.length - 1][2]), g = ss(T - .5, T, t); K = { i: a[3] ?? i, h: a[4] || 1, x: a[1] + (b[1] - a[1]) * f + z[0] * g, y: a[2] + (b[2] - a[2]) * f + z[1] * g, w: ss(T - .12, T + .1, t) }; }
      /* 気づく → 目で追う → とまると、目を落とす → 顔を上げて、こちらを見る → また蝶を見る */
      const u = t - T, c = u % 13.6; look = u < 0 ? ss(T - 1.5, T - .2, t) * .8 : c < .55 || (c > 7.4 && c < 8.3) ? 1 : 0; if (this.miru > t) look = 0;
      if (K && t > 1.5) { const f = ss(1.5, 1.9, t); if (look > 0 || u < 0) { gx += (cl((K.x - 530) / 330, -1, 1) * 2.5 + 2.3 * this.mu - gx) * f; gy += (cl((K.y - 160) / 330, -.5, 1) * 3.2 - gy) * f; } } }
    this.K = K; const e = (r) => 1 - Math.exp(-dt * r); const mu = C ? (t > C.T - 1.7 ? look : 0) : 0; this.mu += (mu - this.mu) * e(2.9); this.mo += (mu - this.mo) * e(7); this.em += ((C && t > C.T - .7 ? .95 - .12 * look : .15) - this.em) * e(1.5); const sa = Math.hypot(gx - this.gz[0], gy - this.gz[1]); this.gz[0] += (gx - this.gz[0]) * e(17); this.gz[1] += (gy - this.gz[1]) * e(17);
    this.hc = cl(this.hc + (this.hachi ? dt : -dt) / .12);
    /* まばたき：閉じる .05 秒、開く .12 秒。目線が大きく動くときにも */
    if (sa > 1.9 && this.mata > t && t - (this.mz || -9) > .9) this.mata = t; if (t >= this.mata) { const k = t - this.mata; this.mabu = k < .05 ? ss(0, .05, k) : k < .10 ? 1 : 1 - ss(.10, .22, k); if (k > .22) { this.mabu = 0; this.mz = t; this.mata = t + 2.3 + Math.random() * 3.2; } } }
  paint() { const gl = this.gl; if (!gl || !this.u) return; const { x, y, s } = this.oki(), k = s / PM, d = Math.min(devicePixelRatio || 1, k < .32 ? 3 : 2), al = this.al, vis = al > .003 ? 'visible' : 'hidden'; if (this.cv.style.visibility !== vis) this.cv.style.visibility = vis; if (this.cc) this.cc.style.visibility = this.K ? vis : 'hidden'; if (vis === 'hidden') return;
    const X = Math.floor(x + (O[0] - FX) * k), Y = Math.floor(y + (O[1] - FY) * k), w = Math.ceil(O[2] * k) + 2, h = Math.ceil(O[3] * k) + 2, c = this.cv, W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = w + 'px'; c.style.height = h + 'px'; } c.style.transform = `translate(${X}px,${Y}px)`;
    const u = this.u, fx = x + (O[0] - FX) * k - X, fy = y + (O[1] - FY) * k - Y; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.r, fx / w * 2 - 1, 1 - fy / h * 2, O[2] * k / w * 2, -O[3] * k / h * 2); gl.uniform1f(u.t, this.t); gl.uniform1f(u.al, al); gl.uniform1f(u.kz, this.kz); gl.uniform1f(u.hc, this.hc); gl.uniform1f(u.fz, this.hd); const nk = (this.t - this.nod - .30) / .17, mu = this.mu + (Math.abs(nk) < 3 ? .60 * Math.exp(-nk * nk) : 0); gl.uniform1f(u.mb, Math.max(this.mabu, ss(.42, .86, this.mo + mu - this.mu) * .76)); gl.uniform1f(u.mu, mu); gl.uniform1f(u.em, this.em); gl.uniform2f(u.gz, ...this.gz); gl.uniform4f(u.bi, this.bi[0] / .40, this.bi[1] / .78, 0, 0); gl.uniform1f(u.fp, Math.max(.6, 1 / (k * d))); const K = this.K; gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.drawn = true; this.ato && this.ato(this);
    if (K && this.cx) { const S = this.C.S, e = this.cc, g = this.cx, q = (this.C.Z || S) * k * K.h, z = Math.round(q * d); if (e.width !== z) { e.width = e.height = z; e.style.width = e.style.height = q + 'px'; } g.clearRect(0, 0, z, z); g.drawImage(this.ct, K.i % this.C.COL * S, (K.i / this.C.COL | 0) * S, S, S, 0, 0, z, z); e.style.opacity = al; e.style.transform = `translate(${(x + (K.x - FX) * k - q / 2).toFixed(1)}px,${(y + (K.y - FY) * k - q / 2).toFixed(1)}px)`; } }
  tsuzuku() { if (this.on || !this.gl) return; this.on = true; let l = 0; const f = n => { if (!this.on) return; const dt = l ? Math.min(.05, (n - l) / 1000) : 0; l = n; this.susumu(dt); this.paint(); this.r = requestAnimationFrame(f); }; this.r = requestAnimationFrame(f); }
  tomeru() { this.on = false; cancelAnimationFrame(this.r); }
  /* 声をかけられたら、顔を上げてこちらを見る */
  mite(b = 4.5) { this.miru = this.t + b; }
  unazuku() { this.nod = this.t; }
}
