/* © mitsulab. 透明の地で撮った碧を、参道の画に重ねる。動画は左半分が色（黒の上にのせた値）、右半分が濃さ。
   立つ所（奥 D・右 L、m）と焦点から、背景と同じ目の高さ・向きで置く。背景の目が動けば、同じだけずれる */
const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 r;void main(){v=p;gl_Position=vec4(r.xy+p*r.zw,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform float al,kd,km,yk;uniform vec2 px;
vec4 T(vec2 u){u=clamp(u,vec2(.001),vec2(.999));vec3 c=texture2D(t,vec2(u.x*.5,u.y)).rgb;float a=texture2D(t,vec2(u.x*.5+.5,u.y)).g;a=clamp((a-.014)*1.016,0.,1.);return vec4(min(c,vec3(a)),a);}
void main(){vec4 q=T(v);if(km>0.&&q.a>.003){vec3 c=q.rgb/q.a,l=pow(c,vec3(2.2)),n=l,w;float Y=dot(l,vec3(.2126,.7152,.0722));w=l;
 if(kd<1.5){float r=l.r-max(l.g,l.b);l-=vec3(.6)*max(r,0.);w=vec3(.56*l.g,.50*l.g+.50*l.b,.14*l.g+.66*l.b)*1.2;w=mix(n*vec3(.74,.95,1.),w,.32);}
 else if(kd<2.5){float e=0.;for(int i=0;i<4;i++){vec2 d=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);vec4 s=T(v+d*px);e+=abs(s.a-q.a);}/* 碧はもとの色のまま、場の暗い光だけを受ける。一色に塗ると、ひとみが沈んでお面のように見える。光る線は体の輪郭だけ */w=mix(vec3(Y),n,.80)*vec3(.44,.68,.70)*(1.-.42*smoothstep(.50,.90,Y))+vec3(.004,.012,.014)+vec3(.30,.58,.56)*smoothstep(.10,.80,e)*.5;}
 else if(kd<4.5&&kd>3.5){float g=.30*l.r+.70*l.g;w=mix(vec3(Y),vec3(g,g,l.b),.86);w=mix(n,w,.62);}
 else if(kd<5.5&&kd>4.5){w=mix(vec3(.52,.13,.035),vec3(1.,.66,.30),smoothstep(.02,.5,Y));}
 else if(kd>10.5)w=l*mix(vec3(1.),kd<11.5?vec3(1.06,.62,.36):vec3(.13,.19,.34),1.);
 q.rgb=mix(c,pow(max(w,0.),vec3(1./2.2)),km)*q.a;}
 q*=smoothstep(0.,yk,1.-v.y);gl_FragColor=q*al;}`;
/* 画と動画の版の札（撮り直したら変わる＝前のものと混ざらない） */
export const AV = '?v=cho1226h';
const js = u => fetch(u + AV).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const SP = () => matchMedia('(max-width:760px)').matches;
/* 背景の四角と、いまの目のずれ */
export function waku() { const u = window.__uv, D = u && u.D, sp = SP(), m = sp ? [.98, .502, .508, .5, 3.2] : [1.0625, .502, .515, 1.6, 3.5], s = document.querySelector('#sdHero .sd-stick'), W = innerWidth, H = s ? s.clientHeight : innerHeight, k = Math.max(W / m[3], H); return { W, H, k, f: m[0] * k, cx: (W - k * m[3]) / 2 + m[1] * k * m[3], cy: (H - k) / 2 + m[2] * k, mv: D ? D.mv : [0, 0, 0], piv: m[4] }; }
export class Eizo {
  constructor(host, cls) { const c = this.cv = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); host.append(c); this.al = 0; this.kd = 0; this.km = 0; this.v = null; this.on = false; this.shift = 0; this.J = null; this.K = {}; this.S = {}; this.src = null;
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.p = p; this.u = {}; for (const k of ['r', 'al', 'kd', 'km', 'px', 'yk']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], v); }
  /* 先に読んでおく（押してから待たせない） */
  async yomu(u) { if (this.K[u]) return this.K[u]; const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); const J = js(u + '.json'); J.catch(() => { }); const b = fetch(u + '.mp4' + AV).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }); this.K[u] = (async () => { v.src = URL.createObjectURL(await b); await new Promise((r, x) => { v.onloadeddata = r; v.onerror = x; v.load(); }); return { v, J: await J }; })(); this.K[u].catch(() => { delete this.K[u]; }); return this.K[u]; }
  /* はじめの一枚（左＝色、右＝濃さ）を手もとに置いておく＝押したらすぐ立つ */
  async ichimai(u, e = '_h') { if (this.S[u]) return this.S[u]; const [J, b] = await Promise.all([js(u + '.json'), fetch(u + e + '.webp' + AV).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }).then(createImageBitmap)]); return this.S[u] = { J, b }; }
  /* はじめから流す。P 秒までは一度だけ、そのあとをくり返す */
  oku(u) { this.now = u; const st = this.S[u]; if (st) { if (this.v) this.v.pause(); this.v = null; this.J = st.J; this.src = st.b; this.fresh = true; this.paint(); } return st; }
  async nagasu(u) { const st = this.oku(u);
    const q = await this.yomu(u); if (this.now !== u) return; if (this.v && this.v !== q.v) this.v.pause(); const v = this.v = q.v, P = q.J.P || 0; this.J = q.J; v.loop = !P; v.onended = P ? () => { v.currentTime = P; v.play().catch(() => { }); } : null; if (v.currentTime > 0) v.currentTime = 0; const hi = () => { this.src = v; this.fresh = true; this.paint(); }; clearInterval(this.iv);
    if (v.requestVideoFrameCallback) { const nx = () => { if (this.v !== v) return; hi(); v.requestVideoFrameCallback(nx); }; v.requestVideoFrameCallback(nx); } else this.iv = setInterval(() => { if (!v.paused) hi(); }, 42); if (!st) hi(); await v.play(); return q; }
  tomeru() { this.v && this.v.pause(); }
  tsuzuku() { this.v && this.v.paused && this.v.play().catch(() => { }); }
  rect(w = waku()) { const J = this.J, z = J.D, L = this.shift, s = 1 / (1 - w.mv[2] / z), t = w.f / J.f * s, ox = (-w.mv[0] / z + w.mv[0] / w.piv + L / z) * w.f * s, oy = (w.mv[1] / z - w.mv[1] / w.piv) * w.f * s; return [w.cx + J.x * t + ox, w.cy + J.y * t + oy, J.w * t, J.h * t, w]; }
  paint() { const gl = this.gl, v = this.src; if (!gl || !this.J || !v || v.readyState < 2) return; const [x, y, w, h, q] = this.rect(), d = Math.min(devicePixelRatio || 1, 2), al = this.al; this.cv.style.visibility = al > .003 ? 'visible' : 'hidden'; if (al <= .003) return;
    /* 画布は、碧のいる所だけ */
    const X = Math.floor(Math.max(0, x)), Y = Math.floor(Math.max(0, y)), X1 = Math.ceil(Math.min(q.W, x + w)), Y1 = Math.ceil(Math.min(q.H, y + h)), cw = Math.max(2, X1 - X), ch = Math.max(2, Y1 - Y), c = this.cv, W = Math.round(cw * d), H = Math.round(ch * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = cw + 'px'; c.style.height = ch + 'px'; } c.style.transform = `translate(${X}px,${Y}px)`;
    gl.viewport(0, 0, W, H); if (this.fresh) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); this.fresh = false; } gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(this.u.r, (x - X) / cw * 2 - 1, 1 - (y - Y) / ch * 2, w / cw * 2, -h / ch * 2); gl.uniform1f(this.u.al, al); gl.uniform1f(this.u.kd, this.kd); gl.uniform1f(this.u.km, this.km); gl.uniform1f(this.u.yk, this.yk || .0001); gl.uniform2f(this.u.px, 1.4 / (w * d), 1.4 / (h * d)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.drawn = true; }
}
