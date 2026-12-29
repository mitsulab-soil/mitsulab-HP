/* © mitsulab. 環世界宣言の石板：未来のロゼッタストーン（WebGL2・部品なし）。2026-12-15 本人「未来のロゼッタストーンのような 3D ビジュアルに。厚みのあるデザインで」
   角の欠けた分厚い石板。石の中の筋を光が流れる。同日 本人「両脇の小さなマークは不要」＝刻みの印は外した。
   PC・スマホとも石と全文が一緒に移動する。
   形と法線は大きさが決まったときに一度だけ焼き、毎こまは光だけを計算する（軽い）。見えている間だけ描く。文字は動かさない */
(() => {
  function carve(host){ if (!host || !window.IntersectionObserver) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl, cv, stage, rd = 0, on = false, raf = 0, W, H, w = 0, h = 0, sp, OX, OY, ML, MT, dpr, PB, PL, fb, tA, tB, tG, tK, C = [0, 0, 0, 0], vao, ok = 0, mx = 0, tx = 0, t0 = 0;
  const VS = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.62,1.18,-1.18,1.62)*p;a*=.5;}return s;}`;
  // 焼く：A＝法線 xy・奥行き・覆い　B＝肌理・刻み・刻みの位相・縁
  const FB = `#version 300 es
precision highp float;uniform vec2 S;uniform vec2 P[18];uniform vec3 O;uniform float U,R;uniform vec4 C;uniform sampler2D G;layout(location=0) out vec4 A;layout(location=1) out vec4 B;
${NOISE}
float sd(vec2 p){float d=dot(p-P[0],p-P[0]),s=1.;for(int i=0,j=17;i<18;j=i,i++){vec2 e=P[j]-P[i],w=p-P[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=P[i].y,p.y<P[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
float D(vec2 p,float z){return sd(p)+(fb(p*.021*U+z*.013)-.5)*13./U+(fb(p*.11*U+vec2(z*.07,3.))-.5)*4.5/U;}
vec2 g2(vec2 p,float z){vec2 e=vec2(1.2,0);return vec2(D(p+e.xy,z)-D(p-e.xy,z),D(p+e.yx,z)-D(p-e.yx,z))/2.4;}
float gh(vec2 p){return texture(G,p/S).r;}
float rock(vec2 p){return n1(p*.008*U)*19.+ fb(p*.035*U)*9.+fb(p*.16*U+7.)*2.2+n1(p*.9)*.35;}
void main(){vec2 p=vec2(gl_FragCoord.x/R,S.y-gl_FragCoord.y/R);A=vec4(.5,.5,0,0);B=vec4(0);
 float d=D(p,0.);float cov=1.-smoothstep(-.6,.6,d);
 if(d<.6){float bw=(11.+9.*fb(p*.045*U))/U;float b=smoothstep(-bw,0.,d);vec2 n=vec2(0);if(b>0.)n=g2(p,0.)*b*(.75+.5*n1(p*.06));
  vec2 e=vec2(1.,0);n-=vec2(rock(p+e.xy)-rock(p-e.xy),rock(p+e.yx)-rock(p-e.yx))*(.147+.24*b);
  n+=vec2(gh(p+e.xy*.7)-gh(p-e.xy*.7),gh(p+e.yx*.7)-gh(p-e.yx*.7))*.9;
  vec4 t=texture(G,p/S);A=vec4(clamp(n*.5+.5,0.,1.),0.,cov);float g0=fb(p*.012*U+9.),q0=g0; // B.b＝ひびの場
  if(C.w>0.){float y=smoothstep(C.y-22.,C.y+34.,p.y)*(1.-smoothstep(C.z-34.,C.z+22.,p.y)),x=1.-smoothstep(C.w*.8,C.w*1.3,abs(p.x-C.x)),xc=C.x+C.w*2.1*(fb(vec2(p.y*.0105,4.7))-.48)+7.*(fb(vec2(p.y*.07,1.3))-.48);
   q0=mix(g0,.46+(p.x-xc)*(.0085+.006*n1(vec2(p.y*.045,8.))),x*y);}
  B=vec4(g0,t.r,q0,b);}
 if(d>-.6){float hit=-1.;for(int i=1;i<=20;i++){float z=O.z*float(i)/20.;float q=D(p-O.xy*z/O.z,z);if(q<0.){hit=z;break;}}
  if(hit>0.){float lo=hit-O.z/20.,hi=hit;for(int i=0;i<5;i++){float m=(lo+hi)*.5;if(D(p-O.xy*m/O.z,m)<0.)hi=m;else lo=m;}hit=hi;vec2 q=p-O.xy*hit/O.z;vec2 n=normalize(g2(q,hit)+1e-5);
   float st=fb(vec2(hit*.09*U,(q.x+q.y)*.02*U))-.5,ch=fb(vec2(hit*.05*U,(q.x-q.y)*.055*U)+4.)-.5;n=normalize(n+vec2(ch,st)*.62);
   vec4 a=vec4(n*.46+.5,max(hit/O.z,.02),1.),b=vec4(fb(q*.03*U+hit*.05),0.,0.,(1.-smoothstep(0.,.12,hit/O.z))+smoothstep(.9,1.,hit/O.z)*.6);A=mix(a,vec4(A.rgb,1.),cov);B=mix(b,B,cov);if(cov<.5)A.b=a.b;}}
}`;
  const FL = `#version 300 es
precision highp float;uniform vec2 S;uniform float R,t,M,U;uniform vec2 L;uniform vec4 Q;uniform vec3 O;uniform sampler2D A,B,K;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/(S*R);vec4 a=texture(A,uv);if(a.a<.004){o=vec4(0);return;}vec4 b=texture(B,uv);vec2 p=vec2(uv.x*S.x,S.y-uv.y*S.y);
 vec2 n2=(a.rg-.5)*2.;bool wall=a.b>.01;vec3 n=normalize(vec3(n2,wall?.34:1.));
 vec3 l=normalize(vec3(L-p,wall?260.:330.)),v=vec3(0,0,1),k=normalize(l+v),l2=normalize(vec3(.75,-.62,.42));
 float df=max(dot(n,l),0.),sc=pow(max(dot(n,k),0.),wall?18.:46.),rim=max(dot(n,l2),0.);
 float col=smoothstep(Q.x-6.,Q.x+10.,p.x)*(1.-smoothstep(Q.z-10.,Q.z+6.,p.x))*smoothstep(Q.y+54.,Q.y+70.,p.y)*(1.-smoothstep(Q.y+Q.w-50.,Q.y+Q.w-30.,p.y));
 float gr=b.r;vec3 st=mix(vec3(.044,.054,.061),vec3(.18,.196,.20),gr);
 vec3 c=st*(.45+1.1*df)+vec3(.70,.82,.88)*sc*(wall?.40:.15*(1.-.74*col))*(.5+gr)+vec3(.58,.74,.82)*pow(rim,4.)*(wall?.20:.035+.32*b.a);
 // 細い石英脈。微細な金属粒は照明と石の角度が合うときだけ反射する。
 float grain=fract(52.982*fract(dot(floor(p),vec2(.06711,.00583))));
 float cr=b.b,kz=1.-texture(K,p/S).r;float vline=abs(cr-.46+.035*n2.x); // kz＝字の上では 0
 float seam=1.-smoothstep(.002,.013,vline);
 float fl=.5+.5*cos((p.y-L.y)*.008);
 float fleck=smoothstep(.93,.998,grain);
 float flash=pow(max(dot(n,k),0.),82.);
 c*=.855+.265*grain;
 c+=vec3(.81,.72,.56)*fleck*(.025+.22*flash);
 if(!wall){
   // Three different sampling scales meet in the stone's mineral veins.
   vec2 grid=floor(p/5.);
   vec2 pt=fract(p/5.)-.5;
   float chip=1.-smoothstep(.045,.19,length(pt));
   float node=fract(sin(dot(grid,vec2(73.31,17.59)))*1371.);
   float junction=smoothstep(.12,.0+ .32,abs(p.x-Q.x)*.004);
   float readout=exp(-abs(p.y-L.y)*.009);
   float path=1.-smoothstep(.012,.072,abs(cr-.46));
   c+=mix(vec3(.22,.60,.64),vec3(.93,.72,.41),step(.88,node))*chip*path*(.25+.75*readout)*(.15+.85*junction)*(1.-.88*col)*kz;
   float w=fract(p.y*.00165+p.x*.00078+gr*.43-t*.112);
   float flare=1.-smoothstep(.008,.103,abs(w-.5));
   float spark=smoothstep(.55,.99,node)*chip*path;
   float flow=.2*exp(-abs(p.y-L.y)*.006)+.8*flare;
   c+=(seam*.54+spark*.81+path*.09)*flare*vec3(.43,.92,.89)*(1.-.86*col)*kz;
   vec3 glint=mix(vec3(.55,.46,.31),vec3(.37,.81,.83),flow);
   c+=glint*seam*(.12+.37*flow)*(.2+.8*grain)*(1.-.73*col)*kz;
   c+=vec3(.42,.61,.64)*flow*b.a*.14;
   float cut=smoothstep(.03,.5,b.g);c*=1.-.46*cut;c+=vec3(.43,.92,.89)*cut*(.035+.30*flare)+vec3(.80,.90,.92)*cut*sc*.5;
 }
 if(wall){float lay=pow(.5+.5*sin(a.b*34.+gr*9.),10.);c+=vec3(.22,.56,.66)*lay*.045*(.5+.8*fl);}
 float al=wall?.98:.994;c=c/(1.+c*.28);al=max(al,clamp(max(c.r,max(c.g,c.b)),0.,1.)*.55);o=vec4(c*a.a,al*a.a);}`;
  const prog = f => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return p; };
  const locs = p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]) || gl.getProgramInfoLog(p) || 'link'); const c = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); c[k] = gl.getUniformLocation(p, k); } return k => c[k] || null; };
  let uB, uL, dead = 0;
  const tex = (t, x, y, d) => { gl.bindTexture(gl.TEXTURE_2D, t); d ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, x, y, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); };
  let col, art, svg;
  let fw;
  // 字の箱を、石の座標で。kind 0＝段（箱ごと） 1＝見出しと名前（字の行だけ）
  function boxes() { const b = stage.getBoundingClientRect(), R = [], put = (r, k) => { if (r.width > 2 && r.height > 2) R.push([r.left - b.left + ML, r.top - b.top + MT, r.right - b.left + ML, r.bottom - b.top + MT, k]); }, sec = host.parentNode;
    sec.querySelectorAll('.mf23 p').forEach(e => { for (const r of e.getClientRects()) put(r, 0); });
    sec.querySelectorAll('#fsQv,p.mf-s').forEach(e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) put(r, 1); } }); return R; }
  function gap(R) { const tate = document.querySelector('#s8 .mf23'); if (tate && getComputedStyle(tate).writingMode !== 'horizontal-tb') return [0, 0, 0, 0]; const c = R.filter(r => !r[4]), L = c.filter(r => r[2] < ML + w * .55), G = c.filter(r => r[0] > ML + w * .45); if (!L.length || !G.length) return [0, 0, 0, 0]; const a = Math.max(...L.map(r => r[2])), b = Math.min(...G.map(r => r[0])); if (b - a < 24) return [0, 0, 0, 0];
    return [(a + b) / 2, Math.max(Math.min(...L.map(r => r[1])), Math.min(...G.map(r => r[1]))), Math.min(Math.max(...L.map(r => r[3])), Math.max(...G.map(r => r[3]))), (b - a) / 2 - 12]; }
  function mask(R) { const q = 4, g = document.createElement('canvas'); g.width = Math.max(1, Math.ceil(W / q)); g.height = Math.max(1, Math.ceil(H / q)); const x = g.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, g.width, g.height); x.setTransform(g.width / W, 0, 0, g.height / H, 0, 0);
    for (let i = 0; i < 9; i++) { const t = (i + 1) / 9, v = Math.round(255 * t * t * (3 - 2 * t)), mx = 13 - 8 * i / 8, my = 24 - 13 * i / 8; x.fillStyle = `rgb(${v},${v},${v})`; for (const r of R) x.fillRect(r[0] - mx, r[1] - my, r[2] - r[0] + 2 * mx, r[3] - r[1] + 2 * my); } tex(tK, 0, 0, g); }
  function again() { if (!ok) return; const R = boxes(), c = gap(R); if (c.some((v, i) => Math.abs(v - C[i]) > 3)) build(); else mask(R); kick(); }
  function build() {
        w = stage.clientWidth; h = stage.clientHeight; sp = w < 600; dpr = Math.min(devicePixelRatio || 1, sp ? 2 : 1.6); OX = sp ? 13 : 62; OY = sp ? -22 : -46; const T = sp ? 60 : 130;
    fw = sp ? w - 8 : w; ML = sp ? 6 : 24; MT = (sp ? 30 : 62); W = ML + w + (sp ? 8 : 76); H = MT + h + 24;
    dpr=Math.min(dpr,Math.sqrt(1280000/(W*H)),gl.getParameter(gl.MAX_TEXTURE_SIZE)/Math.max(W,H)); const s = sp ? .42 : 1, x0 = ML, x1 = ML + fw, y0 = MT, y1 = MT + h, cut = Math.max;
    const P = [[x0, y0 + 168 * s], [x0 + 16 * s, y0 + 118 * s], [x0 + 62 * s, y0 + 92 * s], [x0 + 92 * s, y0 + 48 * s], [x0 + 158 * s, y0 + 26 * s], [x0 + 236 * s, y0 + 2], [x0 + fw * .52, y0 + 5 * s], [x1 - 196 * s, y0], [x1 - 128 * s, y0 + 30 * s], [x1 - 84 * s, y0 + 34 * s], [x1 - 22 * s, y0 + 98 * s], [x1, y0 + 176 * s], [x1 - 3 * s, y0 + h * .6], [x1, y1 - 150 * s], [x1 - 34 * s, y1 - 92 * s], [x1 - 118 * s, y1 - 12 * s], [x0 + 44 * s, y1], [x0, y1 - 40 * s]];
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = -ML + 'px'; cv.style.top = -MT + 'px';
    tex(tG, 1, 1);gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tG, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.clearColor(0, 0, 0, 0); if (art) { const g = document.createElement('canvas'); g.width = cv.width; g.height = cv.height; const x = g.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, g.width, g.height); x.filter = 'blur(' + (.55 * dpr).toFixed(2) + 'px)'; x.drawImage(art, ML * dpr, MT * dpr, w * dpr, w * dpr * art.height / art.width); const sb = stage.getBoundingClientRect(), k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width; x.filter = 'blur(' + (.4 * dpr).toFixed(2) + 'px)'; x.fillStyle = 'rgba(255,255,255,.62)'; x.textAlign = 'center'; x.textBaseline = 'middle'; svg.querySelectorAll('text').forEach(t => { const r = t.getBoundingClientRect(), c = getComputedStyle(t), ls = parseFloat(c.letterSpacing) || 0; if (!r.width) return; x.font = c.fontWeight + ' ' + (parseFloat(c.fontSize) * k * dpr).toFixed(2) + 'px ' + c.fontFamily; if ('letterSpacing' in x) x.letterSpacing = (ls * k * dpr).toFixed(2) + 'px'; x.fillText(t.textContent, ((r.left + r.right) / 2 - sb.left + ML + ls * k / 2) * dpr, ((r.top + r.bottom) / 2 - sb.top + MT) * dpr); }); tex(tG, 0, 0, g); } tex(tA, cv.width, cv.height); tex(tB, cv.width, cv.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tA, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tB, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(PB); const l = uB; gl.uniform2f(l('S'), W, H); gl.uniform2fv(l('P'), new Float32Array(P.flat())); gl.uniform3f(l('O'), OX, OY, T); gl.uniform1f(l('U'), sp ? 1.7 : 1); gl.uniform1f(l('R'), dpr); const bx = host.id === 'mfPanel' ? boxes() : []; C = gap(bx); mask(bx); gl.uniform4f(l('C'), ...C); gl.uniform1i(l('G'), 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tG); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); const tp = host.id==='mfPanel'?document.querySelector('#s8 .mf23'):host, b = stage.getBoundingClientRect(), q = tp && tp.getBoundingClientRect(); col = q ? [q.left - b.left + ML, q.right - b.left + ML] : [ML + 60, ML + w - 60]; ok = 1;
  }
  let pulseTimer;
  function draw(now) {
    raf = 0; if (!on || !ok) return; const t = still?5:now*.001, r = cv.getBoundingClientRect(); if (sp && !still) { const b = host.getBoundingClientRect(); rd = Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))); tx = .5 - rd;  } mx += (tx - mx) * .18;
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(PL); const l = uL; gl.uniform2f(l('S'), W, H); gl.uniform1f(l('R'), dpr); gl.uniform1f(l('t'), t); gl.uniform1f(l('M'), mx);
    gl.uniform2f(l('L'), W * (.62 + mx * .7 + .07 * Math.sin(t * .21)), still ? H*.32 : sp ? H * (.12 + rd * .7) : innerHeight * .26 - r.top); gl.uniform4f(l('Q'), col[0], MT, col[1], h);
    gl.uniform1i(l('A'), 0); gl.uniform1i(l('B'), 1); gl.uniform1i(l('K'), 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tK); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tB); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
    clearTimeout(pulseTimer);
    if(!still&&on&&!document.hidden){
      if(Math.abs(tx-mx)>.004)raf=requestAnimationFrame(draw);
      else if(r.top<innerHeight&&r.bottom>0)pulseTimer=setTimeout(kick,80);
    }
  }
  const kick = () => { if (on && ok && !raf) raf = requestAnimationFrame(draw); };
  function init() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return false;
    PB = prog(FB); PL = prog(FL); vao = gl.createVertexArray(); gl.bindVertexArray(vao); fb = gl.createFramebuffer(); [tA, tB, tG, tK] = [0, 0, 0, 0].map(() => gl.createTexture());
    const sv = host.id === 'atlasStone50' && host.parentNode.querySelector('svg'); if (sv) { try { svg = sv; const again = () => { if (ok && art) { build(); kick(); } }; if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); new MutationObserver(() => setTimeout(again, 160)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang'] }); const c = sv.cloneNode(true), vb = sv.viewBox.baseVal, st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = 'text,title,desc{display:none}*{stroke:#fff!important;fill:none!important;}'; c.appendChild(st); c.setAttribute('width', vb.width); c.setAttribute('height', vb.height); c.querySelectorAll('mask [fill=white]').forEach(e => e.setAttribute('style', 'fill:#fff!important;stroke:none!important')); c.querySelectorAll('mask [fill=black]').forEach(e => e.setAttribute('style', 'fill:#000!important;stroke:none!important')); c.querySelectorAll('.trail49').forEach(e => e.remove()); const im = new Image(); im.onload = () => { art = im; if (ok) { build(); kick(); } }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); } catch (x) {} }
    stage = document.createElement('div'); stage.className = 'mfp-s'; host.appendChild(stage); stage.appendChild(cv); t0 = performance.now(); let tm;
    const px = gl.getExtension('KHR_parallel_shader_compile'), wait = () => { if (dead) return; if (px && !(gl.getProgramParameter(PB, px.COMPLETION_STATUS_KHR) && gl.getProgramParameter(PL, px.COMPLETION_STATUS_KHR))) return void setTimeout(wait, 40); try { uB = locs(PB); uL = locs(PL); build(); host.classList.add('gl'); kick(); } catch (x) { dead = 1; cv.remove(); console.warn('manifesto-stone', x); } }; setTimeout(wait, 30);
    new ResizeObserver(() => { if (ok && (stage.clientWidth !== w || stage.clientHeight !== h)) { clearTimeout(tm); tm = setTimeout(() => { build(); kick(); }, 60); } }).observe(stage);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = 0; dead = 1;  host.classList.remove('gl'); cv.remove(); });
    addEventListener('pointermove', e => { if (!sp && e.pointerType === 'mouse'){tx=e.clientX / innerWidth - .5;if(!still) kick();} }, { passive: true });
    document.addEventListener("visibilitychange",()=>{clearTimeout(pulseTimer);if(!document.hidden)kick()});
    if(!still) addEventListener('scroll', kick, { passive: true }); return true;
  }
  if (host.id === 'mfPanel') { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(again, 60)); new MutationObserver(() => setTimeout(again, 160)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang'] }); }
  let made = null; const go = () => { if (made === null) { try { made = init(); } catch (x) { made = false; console.warn('manifesto-stone', x); } } kick(); };
  new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on) go(); }, { rootMargin: '1200px' }).observe(host);
  }
  function initStones(){document.querySelectorAll('#mfPanel,#atlasStone50').forEach(carve)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initStones,{once:true});else initStones();
})();