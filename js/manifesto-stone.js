/* © mitsulab. 環世界宣言の石板：未来のロゼッタストーン（WebGL2・部品なし）。2026-12-15 本人「未来のロゼッタストーンのような 3D ビジュアルに。厚みのあるデザインで」
   角の欠けた分厚い石板。同じことば「環世界」を、生きもの（尻振りダンスの向きと長さの形・音の輪・複眼の六角）／人（文字）／機械（UTF-8 のビット）の三つの刻みで。光が刻みを読むように流れる。
   形・法線・刻みは大きさが決まったときに一度だけ焼き、毎こまは光だけを計算する（軽い）。見えている間だけ描く。文字は動かさない */
(() => {
  const host = document.getElementById('mfPanel'); if (!host || !window.IntersectionObserver) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl, cv, on = false, raf = 0, W, H, w = 0, h = 0, sp, OX, OY, ML, MT, dpr, PB, PL, fb, tA, tB, tG, vao, ok = 0, mx = 0, tx = 0, t0 = 0;
  const VS = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.62,1.18,-1.18,1.62)*p;a*=.5;}return s;}`;
  // 焼く：A＝法線 xy・奥行き・覆い　B＝肌理・刻み・刻みの位相・縁
  const FB = `#version 300 es
precision highp float;uniform vec2 S;uniform vec2 P[18];uniform vec3 O;uniform float U,R;uniform sampler2D G;layout(location=0) out vec4 A;layout(location=1) out vec4 B;
${NOISE}
float sd(vec2 p){float d=dot(p-P[0],p-P[0]),s=1.;for(int i=0,j=17;i<18;j=i,i++){vec2 e=P[j]-P[i],w=p-P[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=P[i].y,p.y<P[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
float D(vec2 p,float z){return sd(p)+(fb(p*.021*U+z*.013)-.5)*13./U+(fb(p*.11*U+vec2(z*.07,3.))-.5)*4.5/U;}
vec2 g2(vec2 p,float z){vec2 e=vec2(1.2,0);return vec2(D(p+e.xy,z)-D(p-e.xy,z),D(p+e.yx,z)-D(p-e.yx,z))/2.4;}
float gh(vec2 p){return texture(G,p/S).r;}
float rock(vec2 p){return fb(p*.035*U)*9.+fb(p*.16*U+7.)*2.2+n1(p*.9)*.35;}
void main(){vec2 p=vec2(gl_FragCoord.x/R,S.y-gl_FragCoord.y/R);A=vec4(.5,.5,0,0);B=vec4(0);
 float d=D(p,0.);float cov=smoothstep(.6,-.6,d);
 if(d<.6){float bw=(11.+9.*fb(p*.045*U))/U;float b=smoothstep(-bw,0.,d);vec2 n=g2(p,0.)*b*(.75+.5*n1(p*.06));
  vec2 e=vec2(1.,0);n-=vec2(rock(p+e.xy)-rock(p-e.xy),rock(p+e.yx)-rock(p-e.yx))*(.10+.30*b);
  n+=vec2(gh(p+e.xy*.7)-gh(p-e.xy*.7),gh(p+e.yx*.7)-gh(p-e.yx*.7))*.9;
  vec4 t=texture(G,p/S);A=vec4(clamp(n*.5+.5,0.,1.),0.,cov);B=vec4(fb(p*.012*U+9.),t.r,t.r>.02?t.g/t.r:0.,b);}
 if(d>-.6){float hit=-1.;for(int i=1;i<=44;i++){float z=O.z*float(i)/44.;float q=D(p-O.xy*z/O.z,z);if(q<0.){hit=z;break;}}
  if(hit>0.){float lo=hit-O.z/44.,hi=hit;for(int i=0;i<5;i++){float m=(lo+hi)*.5;if(D(p-O.xy*m/O.z,m)<0.)hi=m;else lo=m;}hit=hi;vec2 q=p-O.xy*hit/O.z;vec2 n=normalize(g2(q,hit)+1e-5);
   float st=fb(vec2(hit*.09*U,(q.x+q.y)*.02*U))-.5,ch=fb(vec2(hit*.05*U,(q.x-q.y)*.055*U)+4.)-.5;n=normalize(n+vec2(ch,st)*1.5);
   vec4 a=vec4(n*.46+.5,max(hit/O.z,.02),1.),b=vec4(fb(q*.03*U+hit*.05),0.,0.,smoothstep(.12,0.,hit/O.z)+smoothstep(.9,1.,hit/O.z)*.6);A=mix(a,vec4(A.rgb,1.),cov);B=mix(b,B,cov);if(cov<.5)A.b=a.b;}}
}`;
  const FL = `#version 300 es
precision highp float;uniform vec2 S;uniform float R,t,M,U;uniform vec2 L;uniform vec4 Q;uniform vec3 O;uniform sampler2D A,B;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/(S*R);vec4 a=texture(A,uv);if(a.a<.004){o=vec4(0);return;}vec4 b=texture(B,uv);vec2 p=vec2(uv.x*S.x,S.y-uv.y*S.y);
 vec2 n2=(a.rg-.5)*2.;bool wall=a.b>.01;vec3 n=normalize(vec3(n2,wall?.34:1.));
 vec3 l=normalize(vec3(L-p,wall?260.:330.)),v=vec3(0,0,1),k=normalize(l+v),l2=normalize(vec3(.75,-.62,.42));
 float df=max(dot(n,l),0.),sc=pow(max(dot(n,k),0.),wall?18.:46.),rim=max(dot(n,l2),0.);
 float col=smoothstep(Q.x-6.,Q.x+10.,p.x)*smoothstep(Q.z+6.,Q.z-10.,p.x)*smoothstep(Q.y+54.,Q.y+70.,p.y)*smoothstep(Q.y+Q.w-30.,Q.y+Q.w-50.,p.y);
 float gr=b.r;vec3 st=mix(vec3(.030,.052,.066),vec3(.085,.125,.145),gr);
 vec3 c=st*(.45+1.1*df)+vec3(.62,.80,.88)*sc*(wall?.62:.30*(1.-.6*col))*(.5+gr)+vec3(.50,.74,.84)*pow(rim,3.)*(wall?.46:.10+.60*b.a);
 // 中の光：奥の層が目の動きで少しずれて見える
 vec2 q=uv+vec2(M*.016,(L.y/S.y-.5)*-.02)+vec2(.004,.002)*sin(t*.13);float ve=texture(B,q).r;float vein=smoothstep(.035,0.,abs(ve-.5-.02*sin(t*.11)));float fl=.5+.5*sin(p.y*.011-p.x*.006-t*.9+ve*14.);
 vec3 zone=p.y<Q.y+(Q.w*.34)?vec3(.56,.98,.86):p.y<Q.y+(Q.w*.67)?vec3(.98,.86,.62):vec3(.50,.88,1.);
 c+=vec3(.16,.52,.60)*vein*(.10+.34*pow(fl,4.))*(1.-.72*col)*(wall?1.5:1.);
 if(wall){float lay=pow(.5+.5*sin(a.b*34.+gr*9.),10.);c+=vec3(.22,.62,.70)*lay*.11*(.5+.8*fl);}
 // 刻み：位相の順に光が読んでいく
 float ph=b.b,e1=fract(ph*3.-t*.085),e2=fract(ph*7.+.37-t*.05);float w1=pow(e1,9.),w2=pow(e2,26.);
 float g=b.g*(1.-.9*col);c=mix(c,c*.45,g*.7);c+=zone*g*(.20+1.25*w1+1.1*w2);c+=vec3(.9,1.,1.)*g*pow(e1,60.)*1.3;
 float al=wall?.93:mix(.60,.80,b.a);c=c/(1.+c*.28);al=max(al,clamp(max(c.r,max(c.g,c.b)),0.,1.)*.8);o=vec4(c*a.a,al*a.a);}`;
  const prog = f => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]) || gl.getProgramInfoLog(p)); return p; };
  const tex = (t, x, y, d) => { gl.bindTexture(gl.TEXTURE_2D, t); d ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, x, y, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); };
  let col;
  function carve(poly) {   // 刻みの下書き（赤＝深さ、緑＝読む順の位相）
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); g.scale(dpr, dpr); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.save(); g.beginPath(); const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length; poly.forEach((p, i) => { const q = [p[0] + (p[0] < cx ? 1 : -1) * (sp ? 5 : 15), p[1] + (p[1] < H / 2 ? 1 : -1) * (sp ? 6 : 15)]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.clip();
    const bits = [...new TextEncoder().encode('環世界')].map(b => b.toString(2).padStart(8, '0')).join(''), hu = [...'環世界Umwelt世界環'], u = sp ? 8.5 : 15; let k = 0;
    const cell = (x, y, s, z, n, N) => { const ph = Math.round(255 * (n / N)); g.strokeStyle = g.fillStyle = `rgb(255,${ph},0)`; g.lineWidth = Math.max(.9, s * .085); g.lineCap = 'round'; g.save(); g.translate(x, y); const r = s * .36, m = k++;
      if (z === 0) { const q = m % 4; if (q === 0) { const a = (rnd() - .5) * 2.4; g.rotate(a); g.beginPath(); for (let i = 0; i <= 8; i++) { const yy = r - i / 8 * 2 * r, xx = (i % 2 ? 1 : -1) * s * .07 * (i && i < 8 ? 1 : 0); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.beginPath(); g.arc(0, 0, r, -1.25, 1.25); g.stroke(); g.beginPath(); g.arc(0, 0, r, Math.PI - 1.25, Math.PI + 1.25); g.stroke(); }
        else if (q === 1) { g.rotate(rnd() * 6.28); for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(-r, 0, r * .58 * i, -.62, .62); g.stroke(); } }
        else if (q === 2) { for (const [a, b] of [[0, -.5], [-.44, .26], [.44, .26]]) { g.beginPath(); for (let i = 0; i <= 6; i++) { const an = i * Math.PI / 3 + Math.PI / 6; g.lineTo(a * s * .8 + Math.cos(an) * s * .24, b * s * .8 + Math.sin(an) * s * .24); } g.stroke(); } }
        else { const n = 3 + (rnd() * 3 | 0); for (let i = 0; i < n; i++) { g.beginPath(); g.arc((i - (n - 1) / 2) * s * .2, Math.sin(i * 1.7) * r * .7, s * .06, 0, 7); g.fill(); } } }
      else if (z === 1) { g.font = `500 ${s * .86}px "Shippori Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(hu[m % hu.length], 0, 0); }
      else { const b = bits.substr((m * 9) % 72, 9).padEnd(9, '0'); for (let i = 0; i < 9; i++) { const X = (i % 3 - 1) * s * .27, Y = ((i / 3 | 0) - 1) * s * .27, e = s * .19; b[i] === '1' ? g.fillRect(X - e / 2, Y - e / 2, e, e) : g.strokeRect(X - e * .18, Y - e * .18, e * .36, e * .36); } }
      g.restore(); };
    const y0 = MT + (sp ? 16 : 30), y1 = MT + h - (sp ? 12 : 26), rows = Math.floor((y1 - y0) / u / 1.12), xs = []; const pad = sp ? 9 : 24, n = sp ? 1 : 3;
    for (let i = 0; i < n; i++) { xs.push(ML + pad + i * u * 1.12); } for (let i = n - 1; i >= 0; i--) xs.push(ML + fw - pad - i * u * 1.12);
    const band = r => r < (sp ? 2 : 2) || r >= rows - 1; const tot = rows;
    for (let r = 0; r < rows; r++) { const y = y0 + r * u * 1.12, f = r / rows, z = f < .335 ? 0 : f < .665 ? 1 : 2, full = band(r); const X = full ? Array.from({ length: Math.floor((fw - pad * 2) / (u * 1.12)) + 1 }, (_, i) => ML + pad + i * u * 1.12) : xs;
      X.forEach((x, i) => { if (!full && rnd() < .06) return; cell(x, y, u, full ? (r < 2 ? 0 : 2) : z, r + (full ? i / X.length : (i % n) / n), tot + 1); }); }
    // 三つの刻みの境を分ける細い線
    for (const f of [.335, .665]) { const y = y0 + Math.round(rows * f) * u * 1.12 - u * .56; g.strokeStyle = `rgb(255,${f * 255 | 0},0)`; g.lineWidth = 1; for (const [a, b] of [[ML, ML + pad + n * u * 1.12 - u * .4], [ML + fw - pad - n * u * 1.12 + u * .4, ML + fw]]) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); } }
    g.restore(); return c;
  }
  let fw;
  function build() {
    w = host.clientWidth; h = host.clientHeight; sp = w < 600; dpr = Math.min(devicePixelRatio || 1, sp ? 2 : 1.6); OX = sp ? 13 : 62; OY = sp ? -22 : -46; const T = sp ? 60 : 130;
    fw = sp ? w - 8 : w; ML = sp ? 6 : 24; MT = (sp ? 30 : 62); W = ML + w + (sp ? 8 : 76); H = MT + h + 24;
    const s = sp ? .42 : 1, x0 = ML, x1 = ML + fw, y0 = MT, y1 = MT + h, cut = Math.max;
    const P = [[x0, y0 + 168 * s], [x0 + 16 * s, y0 + 118 * s], [x0 + 62 * s, y0 + 92 * s], [x0 + 92 * s, y0 + 48 * s], [x0 + 158 * s, y0 + 26 * s], [x0 + 236 * s, y0 + 2], [x0 + fw * .52, y0 + 5 * s], [x1 - 196 * s, y0], [x1 - 128 * s, y0 + 30 * s], [x1 - 84 * s, y0 + 34 * s], [x1 - 22 * s, y0 + 98 * s], [x1, y0 + 176 * s], [x1 - 3 * s, y0 + h * .6], [x1, y1 - 150 * s], [x1 - 34 * s, y1 - 92 * s], [x1 - 118 * s, y1 - 12 * s], [x0 + 44 * s, y1], [x0, y1 - 40 * s]];
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = -ML + 'px'; cv.style.top = -MT + 'px';
    const G = carve(P); tex(tG, 0, 0, G); tex(tA, cv.width, cv.height); tex(tB, cv.width, cv.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tA, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tB, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(PB); const l = n => gl.getUniformLocation(PB, n); gl.uniform2f(l('S'), W, H); gl.uniform2fv(l('P'), new Float32Array(P.flat())); gl.uniform3f(l('O'), OX, OY, T); gl.uniform1f(l('U'), sp ? 1.7 : 1); gl.uniform1f(l('R'), dpr); gl.uniform1i(l('G'), 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tG); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); const tp = document.querySelector('#s8 p.jt.mf'), b = host.getBoundingClientRect(), q = tp && tp.getBoundingClientRect(); col = q ? [q.left - b.left + ML, q.right - b.left + ML] : [ML + 60, ML + w - 60]; ok = 1;
  }
  function draw(now) {
    raf = 0; if (!on || !ok) return; const t = still ? 5 : (now - t0) / 1000, r = cv.getBoundingClientRect(); mx += (tx - mx) * .07;
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(PL); const l = n => gl.getUniformLocation(PL, n); gl.uniform2f(l('S'), W, H); gl.uniform1f(l('R'), dpr); gl.uniform1f(l('t'), t); gl.uniform1f(l('M'), mx);
    gl.uniform2f(l('L'), W * (.62 + mx * .7 + .07 * Math.sin(t * .21)), innerHeight * .26 - r.top); gl.uniform4f(l('Q'), col[0], MT, col[1], h);
    gl.uniform1i(l('A'), 0); gl.uniform1i(l('B'), 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tB); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
    if (!still) raf = requestAnimationFrame(draw);
  }
  const kick = () => { if (on && ok && !raf) raf = requestAnimationFrame(draw); };
  function init() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return false;
    PB = prog(FB); PL = prog(FL); vao = gl.createVertexArray(); gl.bindVertexArray(vao); fb = gl.createFramebuffer(); [tA, tB, tG] = [0, 0, 0].map(() => gl.createTexture());
    host.appendChild(cv); host.classList.add('gl'); t0 = performance.now(); build(); let tm;
    new ResizeObserver(() => { if (host.clientWidth !== w || host.clientHeight !== h) { clearTimeout(tm); tm = setTimeout(() => { build(); kick(); }, 60); } }).observe(host);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = 0; host.classList.remove('gl'); cv.remove(); });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tx = e.clientX / innerWidth - .5; }, { passive: true });
    if (still) addEventListener('scroll', kick, { passive: true }); return true;
  }
  let made = null; const go = () => { if (made === null) { try { made = init(); } catch (x) { made = false; console.warn('manifesto-stone', x); } } kick(); };
  new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on) (document.fonts && made === null ? document.fonts.load('500 14px "Shippori Mincho"', '環世界').catch(() => 0) : Promise.resolve()).then(go); }, { rootMargin: '700px' }).observe(host);
})();
