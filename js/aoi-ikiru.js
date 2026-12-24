/* © mitsulab. 一枚の碧を、その場で息づかせる。髪と裾に風、息、まばたき、目線、木もれ日。蝶は、重ねた手の指へ来てとまる。
   光は、背景と同じ氷川参道の場面に碧の形を置いて計算したもの（aoi_hi＝日の当たり・空の明るさ・照り返し、aoi_oku＝奥行き、aoi_kt＝髪・肌、aoi_ko＝枝のあいだから落ちる日）。色の式も背景と同じ。
   座標は元の絵の px（1024×1536、足もと＝FX,FY、1 m＝PM） */
export const FX = 498, FY = 1486, PM = 879.5, O = [64, 16, 704, 1488], V = '?v=1224m';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, TAU = Math.PI * 2;
const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 r;void main(){v=vec2(64.,16.)+p*vec2(704.,1488.);gl_Position=vec4(r.xy+p*r.zw,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D ji,hi,kt,ko,ok;uniform float t,al,mb,mu,em,kz,fp;uniform vec2 gz;uniform vec4 bi;
float S(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float G(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec2 U(vec2 p){return(p-vec2(64.,16.))/vec2(704.,1488.);}
vec2 lid(vec2 p,float U,float L,float A,float c){float E=max(U,mix(U,L-.7,mb)),y0=U-A;if(p.y<y0||p.y>L+3.||L-U<.4)return p;if(p.y<E+1.3)return vec2(p.x,y0+(p.y-y0)*(U+1.3-y0)/(E+1.3-y0));vec2 q=p-gz*S(0.,2.4,p.y-U)*S(0.,2.2,L-p.y)*(1.-S(7.5,11.5,abs(p.x-c-gz.x)));q.y=max(q.y,min(p.y,U+3.));return q;}
vec2 me(vec2 p){float x=p.x,u,b,U,L,w;
 if(x>482.&&x<517.){u=x<503.5?(x-503.5)/21.6:(x-503.5)/13.7;b=mix(154.4,157.1,(x-482.)/35.);U=b-9.*pow(max(0.,1.-u*u),x<503.5?1.8:.8);w=(x-499.5)/(x<499.5?14.:17.6);L=b+4.7*pow(max(0.,1.-w*w),1.5);return lid(p,U,L,10.,500.5);}
 if(x>549.&&x<574.){u=x<559.?(x-559.)/10.1:(x-559.)/15.1;b=mix(153.6,146.7,(x-549.)/25.);U=b-8.4*pow(max(0.,1.-u*u),x<559.?.57:.8);w=(x-561.)/(x<561.?13.:13.2);L=b+5.*pow(max(0.,1.-w*w),x<561.?1.:1.4);return lid(p,U,L,7.,557.5);}return p;}
/* 風は、向かって右から。髪にも裾にも、同じ息が来る（裾は、少しおくれて） */
float kaze(float q){return .60+.26*sin(q*.53)*sin(q*.31+1.)+.20*sin(q*.79+.6)*sin(q*.23);}
/* 布と体のずれ */
vec2 ugoki(vec2 p){float x=p.x,y=p.y,g=kaze(t-.35);vec2 d=vec2(0.);
 float a=pow(clamp((y-640.)/660.,0.,1.),1.6)*(1.-S(1315.,1352.,y))*(1.+1.1*S(340.,90.,x));
 d+=a*g*vec2(6.5*sin(t*1.75-y*.0072+x*.0062)+3.*sin(t*2.9-y*.011+x*.014+1.)-2.4,3.2*sin(t*1.75-x*.0125+.6)+1.7*sin(t*2.6+x*.021));
 float s=pow(clamp((1486.-y)/1400.,0.,1.),1.3);d.x+=s*(1.9*sin(t*.86)+.9*sin(t*.47+2.));
 float br=sin(t*1.42),up=1.-S(430.,640.,y);d.y-=up*(.75+.75*br);d.x+=(x-522.)*.0032*br*S(250.,330.,y)*(1.-S(430.,560.,y));return d;}
/* 頭：奥行きを使って、うつむく・向く・かしげる。うつむく軸は、顔の向いているほうに合わせる（だから少し、かしぐ）。髪は、根もとから先へ、風がわたる */
vec2 zure(vec2 q){vec3 k=texture2D(kt,U(q)).rgb;k.r=texture2D(ok,U(q)).r;float w=1.-S(214.,262.,q.y);vec2 d=vec2(0.);
 if(w>0.){float z=k.r*255.-110.,a=.25*mu+.016*sin(t*.57+1.),b=.02*mu+.020*sin(t*.33),c=.0085*sin(t*.41+.5)+.004*sin(t*.97)+.082*mu;vec2 o=q-vec2(528.,238.);float y=o.y*cos(a)+z*sin(a),n=z*cos(a)-o.y*sin(a),x=o.x*cos(b)+n*sin(b);d=(vec2(cos(c)*x-sin(c)*y,sin(c)*x+cos(c)*y)-o)*w;}
 if(k.g>.004){float r=S(70.,262.,q.y),g=kaze(t-.16*r);d+=k.g*vec2(-11.5*g*r-1.+g*(7.4*sin(t*1.95-r*2.1+q.x*.020)+3.4*sin(t*3.2-r*3.+q.x*.055))+1.4*sin(t*4.7+q.x*.15-r*3.),-3.2*g*r+g*(2.2*sin(t*1.95-r*2.1+q.x*.034+1.)+1.1*sin(t*3.7+q.x*.09)));}
 return d;}
float Lm(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 A(vec3 x){return(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
/* 背景の画を作ったときと同じ、明るさの曲線 */
vec3 tone(vec3 c,float n){vec3 x=max(c,vec3(1e-6))*.8;float l=Lm(x);x=max(vec3(l)+(x-l)*1.06,vec3(1e-6));l=Lm(x);float f=A(vec3(l)).r;vec3 w=.65*x*(f/l)+.35*A(x);float m=max(w.r,max(w.g,w.b)),o=clamp((m-.8)/.7,0.,1.)*(1.-.6*n);w=mix(w,vec3(max(f,min(w.r,min(w.g,w.b)))),o);w=clamp(w,0.,1.);w.g=max(w.g,min(w.r,w.b*.94));return mix(12.92*w,1.055*pow(w,vec3(1./2.4))-.055,step(vec3(.0031308),w));}
void main(){vec2 p=v-ugoki(v);if(p.y<300.){vec2 q=p;for(int i=0;i<4;i++)q=p-zure(q);p=q;}
 p.y+=em*2.*(G(p,vec2(518.,199.),vec2(8.,6.))+G(p,vec2(550.,196.),vec2(7.,6.)))-em*.7*(G(p,vec2(500.,163.),vec2(16.,5.))+G(p,vec2(561.,158.),vec2(14.,5.)));p=me(p);
 vec2 u=U(p);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(0.);return;}
 /* 小さく写るときも、ふちと髪がざらつかないように、画面の 1 点の広さを 5 か所で読む */
 vec4 c=vec4(0.);{vec2 f=fp/vec2(704.,1488.);for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(.13,.38):i==2?vec2(-.38,.13):i==3?vec2(-.13,-.38):vec2(.38,-.13);vec4 q=texture2D(ji,u+o*f);q.a=clamp((q.a-.02)/.96,0.,1.);q.rgb=pow(q.rgb,vec3(2.2));c+=vec4(q.rgb*q.a,q.a);}}
 float a=c.a*.2;if(a<=.002){gl_FragColor=vec4(0.);return;}vec3 l=c.rgb/c.a;
 vec3 h=texture2D(hi,u).rgb,k=texture2D(kt,u).rgb;k.r=texture2D(ok,u).r;h*=h;   /* 明るさは、平方根で入れてある */
 /* 枝のあいだの日。碧の上でなく、景色のほうに止まっていて、体の丸みに沿って落ちる */
 float z=k.r*255.-110.;vec2 w=vec2(6.*sin(t*.7)+3.5*sin(t*1.3),4.*sin(t*.9)),e=(v+vec2(-1.1*z,.12*z)+w-vec2(-140.,-40.))/vec2(1080.,1580.);float d=mix(1.,.62*texture2D(ko,e).r+.38*texture2D(ko,e+vec2(.011*sin(t*1.9),.006*sin(t*2.3+1.))).r,kz);
 float r=h.r*d;vec3 rr=mix(vec3(r),pow(vec3(r+1e-4),vec3(.92,1.,1.04)),k.b);   /* 肌は、日かげとの境が赤みを帯びる */
 l*=mix(vec3(1.24,.95,.64),vec3(1.13,.97,.80),k.b)*mix(1.75,1.64,k.b)*bi.y*rr+vec3(.76,.98,1.18)*.34*bi.x*h.g+vec3(1.06,.95,.78)*.18*bi.x*h.b;
 l=mix(vec3(Lm(l)),l,1.-.15*k.g)*mix(vec3(1.),vec3(1.02,.97,1.03),k.g);   /* 髪は、日なたで鮮やかになりすぎないように */
 l=l*(1.-.3*clamp((p.y-79.)/1425.,0.,1.))+vec3(.0053,.0067,.0081);   /* 画の下のほうを沈める（背景と同じ）。手前の空気の、うすい明るさ */
 gl_FragColor=vec4(tone(l,k.b),1.)*a*al;}`;
const gazo = (u, s) => fetch(u + V).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...s }));
export class Ikiru {
  /* oki(): { x, y, s } ＝足もとの画面の位置（px）と、1 m の px。cho：蝶も出す */
  constructor(host, cls, { oki, base = 'img/aoi/', cho = true, bi = [.30, .70], kz = 1 }) { Object.assign(this, { host, oki, base, cho, bi, kz }); const c = this.cv = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); this.al = 1; this.t = 0; this.drawn = false; this.on = false; this.mu = this.em = 0; this.gz = [0, 0]; this.mabu = 0; this.mata = 1.7; this.miru = 0; this.nod = -9; this.d = [0, 0, 0];
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = {}; for (const k of ['r', 'ji', 'hi', 'kt', 'ko', 'ok', 't', 'al', 'mb', 'mu', 'em', 'kz', 'fp', 'gz', 'bi']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); host.append(c); }
  async yomu() { const gl = this.gl, b = this.base, [j, h, z, o, w, k, J] = await Promise.all([...['ji', 'hi', 'kt', 'ko', 'oku'].map(n => gazo(b + 'aoi_' + n + '.webp')), this.cho ? gazo(b + 'cho.webp', { premultiplyAlpha: 'default' }) : null, this.cho ? fetch(b + 'cho.json' + V).then(r => r.json()) : null]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); [[j, 0, 'ji', gl.RGBA], [h, 1, 'hi', gl.RGB], [z, 2, 'kt', gl.RGB], [o, 3, 'ko', gl.RGB], [w, 4, 'ok', gl.RGB]].forEach(([m, i, n, f]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [q, w] of [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + q], w); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, m); gl.uniform1i(this.u[n], i); m.close(); });
    if (k) { this.C = J; this.ct = k; const e = this.cc = document.createElement('canvas'); e.className = this.cv.className + ' cho24'; e.setAttribute('aria-hidden', 'true'); e.width = e.height = J.S; this.cx = e.getContext('2d'); e.style.visibility = 'hidden'; this.host.append(e); } }
  /* 絵の上の点が、いまどれだけ動いているか（体のゆれと息だけ） */
  zure(y) { const t = this.t, s = cl((1486 - y) / 1400) ** 1.3; return [s * (1.9 * Math.sin(t * .86) + .9 * Math.sin(t * .47 + 2)), -(1 - ss(430, 640, y)) * (.75 + .75 * Math.sin(t * 1.42))]; }
  susumu(dt) { const t = this.t += dt, C = this.C; let K = null, look = 0, gx = .5 * Math.sin(t * .6), gy = .25 * Math.sin(t * .43);
    if (C) { const T = C.T, [w0, w1] = C.wa, p = C.p; let q = t; if (q > w1) q = w0 + (q - w0) % (w1 - w0); let i = q < p[0][0] ? -1 : 0; if (!i) { let a = 0, b = p.length - 1; while (a < b) { const m = a + b + 1 >> 1; p[m][0] <= q ? a = m : b = m - 1; } i = a; }
      if (i >= 0) { const a = p[i], b = p[Math.min(i + 1, p.length - 1)], f = b[0] > a[0] ? cl((q - a[0]) / (b[0] - a[0])) : 0, z = this.zure(p[p.length - 1][2]), g = ss(T - .5, T, t); K = { i: a[3] ?? i, x: a[1] + (b[1] - a[1]) * f + z[0] * g, y: a[2] + (b[2] - a[2]) * f + z[1] * g, w: ss(T - .12, T + .1, t) }; }
      /* 気づく → 目で追う → とまると、目を落とす → 顔を上げて、こちらを見る → また蝶を見る */
      const u = t - T, c = u % 16.4; look = u < 0 ? ss(T - 1.9, T - .2, t) * .8 : c < 3.1 || (c > 8 && c < 11.8) ? 1 : 0; if (this.miru > t) look = 0;
      if (K && t > 1.5) { const f = ss(1.5, 1.9, t); if (look > 0 || u < 0) { gx += (cl((K.x - 530) / 330, -1, 1) * 2.5 - gx) * f; gy += (cl((K.y - 160) / 330, -.5, 1) * 4 - gy) * f; } } }
    this.K = K; const e = (r) => 1 - Math.exp(-dt * r); const mu = C ? (t > C.T - 1.7 ? look : 0) : 0; this.mu += (mu - this.mu) * e(2.6); this.em += ((C && t > C.T + .4 ? .95 - .2 * look : .15) - this.em) * e(1.5); const sa = Math.hypot(gx - this.gz[0], gy - this.gz[1]); this.gz[0] += (gx - this.gz[0]) * e(17); this.gz[1] += (gy - this.gz[1]) * e(17);
    /* まばたき：閉じる .07 秒、開く .17 秒。目線が大きく動くときにも */
    if (sa > 1.9 && this.mata > t + .5 && t - (this.mz || -9) > 1.6) this.mata = t; if (t >= this.mata) { const k = t - this.mata; this.mabu = k < .07 ? ss(0, .07, k) : k < .11 ? 1 : 1 - ss(.11, .28, k); if (k > .28) { this.mabu = 0; this.mz = t; this.mata = t + 2.3 + Math.random() * 3.2; } } }
  paint() { const gl = this.gl; if (!gl || !this.u) return; const { x, y, s } = this.oki(), k = s / PM, d = Math.min(devicePixelRatio || 1, k < .32 ? 3 : 2), al = this.al, vis = al > .003 ? 'visible' : 'hidden'; if (this.cv.style.visibility !== vis) this.cv.style.visibility = vis; if (this.cc) this.cc.style.visibility = this.K ? vis : 'hidden'; if (vis === 'hidden') return;
    const X = Math.floor(x + (O[0] - FX) * k), Y = Math.floor(y + (O[1] - FY) * k), w = Math.ceil(O[2] * k) + 2, h = Math.ceil(O[3] * k) + 2, c = this.cv, W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = w + 'px'; c.style.height = h + 'px'; } c.style.transform = `translate(${X}px,${Y}px)`;
    const u = this.u, fx = x + (O[0] - FX) * k - X, fy = y + (O[1] - FY) * k - Y; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.r, fx / w * 2 - 1, 1 - fy / h * 2, O[2] * k / w * 2, -O[3] * k / h * 2); gl.uniform1f(u.t, this.t); gl.uniform1f(u.al, al); gl.uniform1f(u.kz, this.kz); const nk = (this.t - this.nod - .30) / .17, mu = this.mu + (Math.abs(nk) < 3 ? .85 * Math.exp(-nk * nk) : 0); gl.uniform1f(u.mb, Math.max(this.mabu, mu * .18)); gl.uniform1f(u.mu, mu); gl.uniform1f(u.em, this.em); gl.uniform2f(u.gz, ...this.gz); gl.uniform4f(u.bi, this.bi[0] / .40, this.bi[1] / .78, 0, 0); gl.uniform1f(u.fp, Math.max(.6, 1 / (k * d))); const K = this.K; gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.drawn = true;
    if (K && this.cx) { const S = this.C.S, e = this.cc, g = this.cx, q = (this.C.Z || S) * k, z = Math.round(q * d); if (e.width !== z) { e.width = e.height = z; e.style.width = e.style.height = q + 'px'; } g.clearRect(0, 0, z, z); g.drawImage(this.ct, K.i % this.C.COL * S, (K.i / this.C.COL | 0) * S, S, S, 0, 0, z, z); e.style.opacity = al; e.style.transform = `translate(${(x + (K.x - FX) * k - q / 2).toFixed(1)}px,${(y + (K.y - FY) * k - q / 2).toFixed(1)}px)`; } }
  tsuzuku() { if (this.on || !this.gl) return; this.on = true; let l = 0; const f = n => { if (!this.on) return; const dt = l ? Math.min(.05, (n - l) / 1000) : 0; l = n; this.susumu(dt); this.paint(); this.r = requestAnimationFrame(f); }; this.r = requestAnimationFrame(f); }
  tomeru() { this.on = false; cancelAnimationFrame(this.r); }
  /* 声をかけられたら、顔を上げてこちらを見る */
  mite(b = 4.5) { this.miru = this.t + b; }
  unazuku() { this.nod = this.t; }
}
