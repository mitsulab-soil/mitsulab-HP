/* © mitsulab. 一枚の碧を、その場で息づかせる。髪と裾に風、息、まばたき、目線、木もれ日。蝶は、重ねた手の指へ来てとまる。
   座標は元の絵の px（1024×1536、足もと＝FX,FY、1 m＝PM） */
export const FX = 498, FY = 1486, PM = 879.5, O = [64, 16, 704, 1488], V = '?v=1224k';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, TAU = Math.PI * 2;
const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 r;void main(){v=vec2(64.,16.)+p*vec2(704.,1488.);gl_Position=vec4(r.xy+p*r.zw,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D ji,hi;uniform float t,al,mb,mu,em,kz;uniform vec2 gz;uniform vec3 ch;uniform vec4 bi;
float S(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float G(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec2 lid(vec2 p,float U,float L,float A){float E=max(U,mix(U,L-.7,mb)),y0=U-A;if(p.y<y0||p.y>L+3.||L-U<.4)return p;if(p.y<E+1.3)return vec2(p.x,y0+(p.y-y0)*(U+1.3-y0)/(E+1.3-y0));return p-gz*S(0.,2.4,p.y-U)*S(0.,2.2,L-p.y);}
vec2 me(vec2 p){float x=p.x,u,b,U,L,w;
 if(x>482.&&x<517.){u=x<503.5?(x-503.5)/21.6:(x-503.5)/13.7;b=mix(154.4,157.1,(x-482.)/35.);U=b-9.*pow(max(0.,1.-u*u),x<503.5?1.8:.8);w=(x-499.5)/(x<499.5?14.:17.6);L=b+4.7*pow(max(0.,1.-w*w),1.5);return lid(p,U,L,10.);}
 if(x>549.&&x<574.){u=x<559.?(x-559.)/10.1:(x-559.)/15.1;b=mix(153.6,146.7,(x-549.)/25.);U=b-8.4*pow(max(0.,1.-u*u),x<559.?.57:.8);w=(x-561.)/(x<561.?13.:13.2);L=b+5.*pow(max(0.,1.-w*w),x<561.?1.:1.4);return lid(p,U,L,7.);}return p;}
/* 布と体と髪のずれ。風は、向かって右から */
vec2 ugoki(vec2 p){float x=p.x,y=p.y,g=.62+.38*sin(t*.53)*sin(t*.31+1.);vec2 d=vec2(0.);
 float a=pow(clamp((y-640.)/660.,0.,1.),1.6)*(1.-S(1315.,1352.,y))*(1.+1.1*S(340.,90.,x));
 d+=a*g*vec2(6.5*sin(t*1.75-y*.0072+x*.0062)+3.*sin(t*2.9-y*.011+x*.014+1.)-2.,3.2*sin(t*1.75-x*.0125+.6)+1.7*sin(t*2.6+x*.021));
 float s=pow(clamp((1486.-y)/1400.,0.,1.),1.3);d.x+=s*(1.9*sin(t*.86)+.9*sin(t*.47+2.));
 float br=sin(t*1.42),up=1.-S(430.,640.,y);d.y-=up*(.75+.75*br);d.x+=(x-522.)*.0032*br*S(250.,330.,y)*(1.-S(430.,560.,y));return d;}
vec2 atama(vec2 p){float w=1.-S(202.,264.,p.y);if(w<=0.)return p;float th=(.0085*sin(t*.41+.5)+.004*sin(t*.97)+mu*.050)*w,c=cos(th),s=sin(th);vec2 q=p-vec2(522.,236.);p=vec2(522.,236.)+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);
 vec2 e=(p-vec2(520.,140.))/vec2(116.,122.);float dp=sqrt(max(0.,1.-dot(e,e)));p-=dp*(vec2(1.2*sin(t*.33),.9*sin(t*.57+1.))+mu*vec2(3.2,6.4));
 float h=S(118.,250.,p.y)*S(48.,78.,abs(p.x-524.)),k=S(60.,128.,p.y)*(1.-S(128.,170.,p.y))*.35;h=max(h,k*S(30.,70.,abs(p.x-524.)));p-=h*vec2(3.1*sin(t*2.05-p.y*.021+p.x*.018)+1.7*sin(t*3.5+p.x*.06)-1.2,.9*sin(t*2.4+p.x*.04));return p;}
/* 枝のあいだから落ちる日。碧の上でなく、景色のほうに止まっている */
float komo(vec2 p){float K=1.;vec2 w=vec2(5.*sin(t*.7)+3.*sin(t*1.3),4.*sin(t*.9));p+=w;
 float a=p.x*.80-p.y*.60;K*=1.-.86*exp(-pow((a+640.+9.*sin(p.y*.013))/70.,2.));K*=1.-.80*exp(-pow((a+330.+12.*sin(p.y*.017+1.))/52.,2.));K*=1.-.88*exp(-pow((a+96.)/60.,2.));K*=1.-.62*exp(-pow((a-150.+10.*sin(p.y*.02))/34.,2.));K*=1.-.75*exp(-pow((a+500.)/30.,2.));
 float b=p.x*.93-p.y*.36;K*=1.-.72*exp(-pow((b+170.+8.*sin(p.y*.011+2.))/46.,2.));K*=1.-.6*exp(-pow((b-250.)/40.,2.));return K;}
void main(){vec2 p=v-ugoki(v);p=atama(p);p.y+=em*1.3*(G(p,vec2(518.,199.),vec2(9.,6.))+G(p,vec2(549.,196.),vec2(8.,6.)));p=me(p);
 vec2 u=(p-vec2(64.,16.))/vec2(704.,1488.);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(0.);return;}
 vec4 c=texture2D(ji,u);vec3 h=texture2D(hi,u).rgb;float a=clamp((c.a-.02)/.96,0.,1.);if(a<=0.){gl_FragColor=vec4(0.);return;}
 vec3 l=pow(c.rgb,vec3(2.2));float d=h.r*mix(1.,komo(v),kz);
 l*=vec3(.86,.97,1.10)*bi.x*h.g+vec3(1.22,.93,.64)*bi.y*d;
 l*=1.+.26*G(p,vec2(530.,168.),vec2(62.,70.));   /* 白い服からの照り返し：顔 */
 l*=1.-ch.z*.42*G(v,ch.xy+vec2(-5.,8.),vec2(15.,9.));
 gl_FragColor=vec4(pow(clamp(l,0.,1.),vec3(1./2.2)),1.)*a*al;}`;
const gazo = (u, s) => fetch(u + V).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...s }));
export class Ikiru {
  /* oki(): { x, y, s } ＝足もとの画面の位置（px）と、1 m の px。cho：蝶も出す */
  constructor(host, cls, { oki, base = 'img/aoi/', cho = true, bi = [.40, .78], kz = 1 }) { Object.assign(this, { host, oki, base, cho, bi, kz }); const c = this.cv = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); this.al = 1; this.t = 0; this.drawn = false; this.on = false; this.mu = this.em = 0; this.gz = [0, 0]; this.mabu = 0; this.mata = 1.7; this.miru = 0; this.nod = -9; this.d = [0, 0, 0];
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = {}; for (const k of ['r', 'ji', 'hi', 't', 'al', 'mb', 'mu', 'em', 'kz', 'gz', 'ch', 'bi']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); host.append(c); }
  async yomu() { const gl = this.gl, b = this.base, [j, h, k, J] = await Promise.all([gazo(b + 'aoi_ji.webp'), gazo(b + 'aoi_hi.webp'), this.cho ? gazo(b + 'cho.webp', { premultiplyAlpha: 'default' }) : null, this.cho ? fetch(b + 'cho.json' + V).then(r => r.json()) : null]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); [[j, 0, 'ji', gl.RGBA], [h, 1, 'hi', gl.RGB]].forEach(([m, i, n, f]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [q, w] of [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + q], w); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, m); gl.uniform1i(this.u[n], i); m.close(); });
    if (k) { this.C = J; this.ct = k; const e = this.cc = document.createElement('canvas'); e.className = this.cv.className + ' cho24'; e.setAttribute('aria-hidden', 'true'); e.width = e.height = J.S; this.cx = e.getContext('2d'); e.style.visibility = 'hidden'; this.host.append(e); } }
  /* 絵の上の点が、いまどれだけ動いているか（体のゆれと息だけ） */
  zure(y) { const t = this.t, s = cl((1486 - y) / 1400) ** 1.3; return [s * (1.9 * Math.sin(t * .86) + .9 * Math.sin(t * .47 + 2)), -(1 - ss(430, 640, y)) * (.75 + .75 * Math.sin(t * 1.42))]; }
  susumu(dt) { const t = this.t += dt, C = this.C; let K = null, look = 0, gx = .5 * Math.sin(t * .6), gy = .25 * Math.sin(t * .43);
    if (C) { const T = C.T, [w0, w1] = C.wa, p = C.p; let q = t; if (q > w1) q = w0 + (q - w0) % (w1 - w0); let i = q < p[0][0] ? -1 : 0; if (!i) { let a = 0, b = p.length - 1; while (a < b) { const m = a + b + 1 >> 1; p[m][0] <= q ? a = m : b = m - 1; } i = a; }
      if (i >= 0) { const a = p[i], b = p[Math.min(i + 1, p.length - 1)], f = b[0] > a[0] ? cl((q - a[0]) / (b[0] - a[0])) : 0, z = this.zure(744), g = ss(T - .5, T, t); K = { i, x: a[1] + (b[1] - a[1]) * f + z[0] * g, y: a[2] + (b[2] - a[2]) * f + z[1] * g, w: ss(T - .12, T + .1, t) }; }
      /* 気づく → 目で追う → とまると、目を落とす。ときどき、こちらを見る */
      const u = t - T, c = u % 15.5; look = u < 0 ? ss(T - 1.9, T - .2, t) * .8 : (u < 7.5 ? 1 : c < 7.5 ? 1 : 0); if (this.miru > t) look = 0;
      if (K && t > 1.5) { const f = ss(1.5, 1.9, t); if (look > 0 || u < 0) { gx += (cl((K.x - 530) / 330, -1, 1) * 2.5 - gx) * f; gy += (cl((K.y - 160) / 330, -.5, 1) * 1.7 - gy) * f; } } }
    this.K = K; const e = (r) => 1 - Math.exp(-dt * r); const mu = C ? (t > C.T - 1.7 ? look : 0) : 0; this.mu += (mu - this.mu) * e(2.6); this.em += ((C && t > C.T + .4 ? 1 : .15) - this.em) * e(1.5); const sa = Math.hypot(gx - this.gz[0], gy - this.gz[1]); this.gz[0] += (gx - this.gz[0]) * e(17); this.gz[1] += (gy - this.gz[1]) * e(17);
    /* まばたき：閉じる .07 秒、開く .17 秒。目線が大きく動くときにも */
    if (sa > 1.9 && this.mata > t + .5 && t - (this.mz || -9) > 1.6) this.mata = t; if (t >= this.mata) { const k = t - this.mata; this.mabu = k < .07 ? ss(0, .07, k) : k < .11 ? 1 : 1 - ss(.11, .28, k); if (k > .28) { this.mabu = 0; this.mz = t; this.mata = t + 2.3 + Math.random() * 3.2; } } }
  paint() { const gl = this.gl; if (!gl || !this.u) return; const { x, y, s } = this.oki(), k = s / PM, d = Math.min(devicePixelRatio || 1, 2), al = this.al, vis = al > .003 ? 'visible' : 'hidden'; if (this.cv.style.visibility !== vis) this.cv.style.visibility = vis; if (this.cc) this.cc.style.visibility = this.K ? vis : 'hidden'; if (vis === 'hidden') return;
    const X = Math.floor(x + (O[0] - FX) * k), Y = Math.floor(y + (O[1] - FY) * k), w = Math.ceil(O[2] * k) + 2, h = Math.ceil(O[3] * k) + 2, c = this.cv, W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = w + 'px'; c.style.height = h + 'px'; } c.style.transform = `translate(${X}px,${Y}px)`;
    const u = this.u, fx = x + (O[0] - FX) * k - X, fy = y + (O[1] - FY) * k - Y; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.r, fx / w * 2 - 1, 1 - fy / h * 2, O[2] * k / w * 2, -O[3] * k / h * 2); gl.uniform1f(u.t, this.t); gl.uniform1f(u.al, al); gl.uniform1f(u.kz, this.kz); const nk = (this.t - this.nod - .30) / .17, mu = this.mu + (Math.abs(nk) < 3 ? .85 * Math.exp(-nk * nk) : 0); gl.uniform1f(u.mb, Math.max(this.mabu, mu * .06)); gl.uniform1f(u.mu, mu); gl.uniform1f(u.em, this.em); gl.uniform2f(u.gz, ...this.gz); gl.uniform4f(u.bi, ...this.bi, 0, 0); const K = this.K; gl.uniform3f(u.ch, K ? K.x : 0, K ? K.y : 0, K ? K.w : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.drawn = true;
    if (K && this.cx) { const S = this.C.S, e = this.cc, g = this.cx, q = (this.C.Z || S) * k, z = Math.round(q * d); if (e.width !== z) { e.width = e.height = z; e.style.width = e.style.height = q + 'px'; } g.clearRect(0, 0, z, z); g.drawImage(this.ct, K.i % this.C.COL * S, (K.i / this.C.COL | 0) * S, S, S, 0, 0, z, z); e.style.opacity = al; e.style.transform = `translate(${(x + (K.x - FX) * k - q / 2).toFixed(1)}px,${(y + (K.y - FY) * k - q / 2).toFixed(1)}px)`; } }
  tsuzuku() { if (this.on || !this.gl) return; this.on = true; let l = 0; const f = n => { if (!this.on) return; const dt = l ? Math.min(.05, (n - l) / 1000) : 0; l = n; this.susumu(dt); this.paint(); this.r = requestAnimationFrame(f); }; this.r = requestAnimationFrame(f); }
  tomeru() { this.on = false; cancelAnimationFrame(this.r); }
  /* 声をかけられたら、顔を上げてこちらを見る */
  mite(b = 4.5) { this.miru = this.t + b; }
  unazuku() { this.nod = this.t; }
}
