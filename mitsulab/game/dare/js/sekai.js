/* © mitsulab. 内部モデルを、景色にする。
   SEKAI.hajime({canvas, …}) → SEKAI.enter('bun', {x, y}) → SEKAI.leave()。使い方は 使い方.md */
import { Ba, GLBA, RYO, HI, ME, rui, RUI, ASHI, mushi } from './ba.js?v=0101q';
import { yomu, gpu, uketoru, tadoru } from './kumi.js?v=0101q';
import * as FN from './kotowari.js?v=0101q';
import { Kobi } from './kobi.js?v=0101q';

export const NAMAE = '内部モデル';     // 画面に出す名前は、ここだけ
const VD = ''; /* 画の版の印（写す時に入る） */
const NE = new URL('..', import.meta.url).href, RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const SHU = { hito: { na: '人', f: 'Hito', k: 'hito' }, bun: { na: 'ブン', f: 'Bun', k: 'hachi' }, kou: { na: 'コウ', f: 'Kou', k: 'koumori' }, aoi: { na: '碧', f: 'Aoi', k: 'aoi' }, mimi: { na: 'ミミ', f: 'Mimi', k: 'mimi' }, kun: { na: 'クン', f: 'Kun', k: 'inu' },
  nae: { na: 'ナエ', f: 'Nae', k: 'nae' }, megane: { na: 'メガネ', f: 'Megane', k: 'megane' }, kero: { na: 'ケロ', f: 'Kero', k: 'kaeru' }, toki: { na: 'トキ', f: 'Toki', k: 'toki' }, fuu: { na: 'フウ', f: 'Fuu', k: 'kaze' },
  kinoko: { na: 'キノコ', f: 'Kinoko', k: 'kinoko' }, akari: { na: 'アカリ', f: 'Akari', k: 'akari' }, yuu: { na: 'ゆー', f: 'Yuu', k: 'yuzu' }, ame: { na: 'アメ', f: 'Ame', k: 'ame' }, noko: { na: 'ノコ', f: 'Noko', k: 'kame' },
  fumi: { na: 'フミ', f: 'Fumi', k: 'fumi', b: 'ba/fumi/kobi.bin' }, katari: { na: 'カタリ', f: 'Katari', k: 'katari', b: 'ba/katari/kobi.bin' } };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), nap = n => new Promise(r => setTimeout(r, n));

const VS = `#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`;
/* 画は、子ごとに別の式で一枚ずつ描く。描くのは、いまの子（と、波の間だけ、まえの子） */
const ATAMA = `#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 uS;uniform float uDp;uniform vec4 uW;/* 画の左,上,幅,高さ */out vec4 o;
${GLBA}
void yomu_(){vec2 s=vec2(gl_FragCoord.x,uS.y*uDp-gl_FragCoord.y)/uDp;yomi((s-uW.xy)/uW.zw);}
`;
const koGL = s => `${ATAMA}uniform float uN[${Math.max(1, s.N.length)}],uFt;uniform vec2 uFs;
${s.glsl}
vec3 w_${s.R.na}(){
${s.gl}}
/* 画面で出せる明るさに収める（どの世界にも同じ） */
vec3 osame(vec3 x){x=max(x,0.)*.92;float l=dot(x,vec3(.2126,.7152,.0722));vec3 f=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);float g=l*(2.51*l+.03)/(l*(2.43*l+.59)+.14);x=clamp(mix(f,x*g/max(l,1e-4),.35),0.,1.);return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031,x));}
void main(){yomu_();gKo=true;gT=uT;gFk=uFk;vec3 c=osame(w_${s.R.na}());
 if(uFt<1.){float d=length((gQ-uFs)*vec2(uC.w,1.))*uC.x*uFu.z/(.12+.05*uFu.z)*uJz.y,t=uFt*2.4;c*=1.+(1.-uFt)*0.;}o=vec4(c,1.);}`;
/* 波：まえの世界と、いまの世界の二枚を、足もとから入れかえる */
const NAMI = `${ATAMA}uniform vec4 uO;/* 波のはじまり x,y,z と進み */uniform float uRm;uniform vec2 uAr;/* 外と中に、画があるか（0 は、透きとおる） */uniform sampler2D uPA,uPB;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
/* 波の届く順。足もとから、道と幹をつたって奥へ。空はさいご */
float jun(vec3 p){float d=log2(1.+length((p-uO.xyz)*vec3(1.,.8,1.))*1.4)*.145;return min(d,.92)+gS*.16+(ns(p.xz*.55+p.y*.4)-.5)*.05;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=vec4(texelFetch(uPA,i,0).rgb,1.)*uAr.x,b=vec4(texelFetch(uPB,i,0).rgb,1.)*uAr.y;
 if(uRm>.5){o=mix(a,b,smoothstep(0.,1.,uO.w));return;}yomu_();
 /* 境は、光がにじむように、なめらかに入れかわる */
 float hb=.17,ms=mix(-hb,1.16+hb,uO.w),t=clamp((ms+hb-jun(gP))/(2.*hb),0.,1.),m=t*t*t*(t*(t*6.-15.)+10.),w=sin(t*3.1416);w*=w;vec4 c=mix(a,b,m);
 o=vec4(c.rgb+(1.-c.rgb*c.a)*w*vec3(.20,.17,.12),c.a);}`;

class Sekai {
  constructor() { this.me_ = [0, 0, 0]; this.gz = [.5, .55, 0, 0]; this.iro = 0; this.mabuta = 0; this.L = {}; this.t0 = performance.now(); this.ima = 'hito'; this.dirty = 1; this.nami = -1; this.zu = 0; this.zuM = 0; this.zx = 0; this.zxM = 0; this.yo = 1; this.yoM = 1; this.yc = [.5, .5]; this.kobito = []; this.S = []; this.hk = {}; this.st = {}; this.q = 0; this.ura = false; }
  /* 画面の外では休む。景色がぜんぶ、その子の世界になっているか（頁は、その間だけ描かない） */
  get yasumi() { return !!this.ya_; } set yasumi(v) { v = !!v; if (v !== !!this.ya_) { this.ya_ = v; this.okuru('yasumi', v); } }
  get ooi() { return this.nami < 0 && this.ima !== 'moto' && !!this.gl; }
  on(n, f) { (this.L[n] ||= []).push(f); return this; }
  okuru(n, d) { (this.L[n] || []).forEach(f => f(d)); }

  /* osoku＝はじめの子（hajime）だけで始める。ほかの子は、sonaeru(名) で、触れる前に用意する */
  async hajime({ canvas, kobito = [], nakama = Object.keys(SHU), hako = null, osoku = false, hajime = 'hito' } = {}) {
    this.cv = canvas; this.hako = hako; this.sp = (hako ? hako.clientWidth : innerWidth) <= 840; this.nakama = nakama; const k0 = performance.now(), ba = this.ba = new Ba(this.sp); ba.kiku.push(x => this.umareta(x)); const im = ba.yomu(NE, VD); im.catch(() => 0);
    /* 画面に出す式と、こびっとの式を、先に頼んでおく。組むのは、子や画を読む間に、裏で進む */
    let kb = null; try { const gl = this.gl = !new URLSearchParams(location.search).has('nogl') && canvas.getContext('webgl2', { antialias: true, alpha: !!this.moto, stencil: true, powerPreference: 'high-performance' }); if (gl) { this.E = gl.getExtension('KHR_parallel_shader_compile'); this.fukusha(); kb = new Kobi(gl); } } catch (e) { this.gl = null; }
    /* まぶたと紙と、こびっとだけで先に始める。その子の世界は、できしだい（this.dekita） */
    const kyo = kobito.length && this.gl ? kb.yomu(NE + 'js/kobi.bin?v=' + VD).then(() => kb.yomu(NE + 'js/kobi_hito.bin?v=' + VD, true).catch(e => console.warn('体が読めない', e.message))) : 0;
    const kumu_ = async p => { while (this.E && this.gl && !this.gl.getProgramParameter(p, this.E.COMPLETION_STATUS_KHR)) await nap(8); };
    const saki = (async () => { if (this.sakini && this.gl) try { const gl = this.gl; await kumu_(this.pr.p); this.nul = gl.createVertexArray(); this.kobito = []; this.ima = null; this.uT0 = performance.now(); this.oki(); addEventListener('resize', () => this.oki()); this.hajimatta = true; this.mawaru(); Promise.all([kyo, kumu_(kb.p)]).then(() => { if (this.gl) this.kb = kb; }).catch(() => 0); } catch (e) { console.warn(e.message); } })();
    this.dekita = this.tsukuriageru({ kobito, nakama, hako, osoku, hajime, k0, kb, kyo, im, saki }); await saki; if (!this.hajimatta) await this.dekita; return this; }
  async tsukuriageru({ kobito, nakama, hako, osoku, hajime, k0, kb, kyo, im, saki }) { const ba = this.ba, canvas = this.cv;
    await Promise.all((osoku ? [hajime] : nakama).map(n => this.hairu(n))); if (!osoku) { this.nakama = nakama = this.S.map(s => s.n); kobito = kobito.filter(k => nakama.includes(k.n)); } if (!this.S.some(s => s.n === hajime)) hajime = this.S[0].n;
    try { const gl = this.gl; if (!gl) throw new Error('立体が使えない');
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = this.kb = null; this.okuru('ochita', {}); }); /* 端末の記憶が足りなくなった時：静かな画で続ける */
      await saki; if (this.hajimatta) await Promise.race([nap(80), new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))]); /* まぶたの一枚めが出てから、世界の式を頼む */ for (const s of this.S) this.pgTsukuru(s); if (!this.yoranai) this.nm = this.pgTsukuru({}, NAMI); /* 波は、このゲームでは使わない */ await im; this.haru();
      if (!await this.pgMatsu(this.S.find(s => s.n === hajime)) || this.nm && !await this.pgMatsu(this.nm)) throw new Error('はじめの景色が描けない'); await saki; this.nul ||= gl.createVertexArray(); await kyo; for (const p of [this.pr.p, kb.p]) while (this.E && this.gl && !gl.getProgramParameter(p, this.E.COMPLETION_STATUS_KHR)) await nap(8); this.kb = kobito.length ? kb : null; if (!this.hajimatta) this.kobito = kobito;
    } catch (e) { console.warn('静かな画に替えます', e.message); this.gl = null; await im.catch(() => 0); }
    await saki; if (this.hajimatta) { if (!this.gl) this.umu(hajime, null); this.hayasa = performance.now() - k0; return this; }
    this.oki(); if (hako) new ResizeObserver(() => (hako.clientWidth !== this.W || hako.clientHeight !== this.H) && hako.clientHeight && (this.oki(), this.okuru('oki', {}))).observe(hako); else addEventListener('resize', () => this.oki()); if (this.moto) { this.ima = 'moto'; this.shizuka(); } else this.umu(hajime, null); this.mawaru(); if (!this.yoranai) setTimeout(() => ba.tame(), 60); if (!osoku) setTimeout(async () => { for (const s of this.S) { await this.pgMatsu(s); await this.gaTsu(s); } }, 700); this.hayasa = performance.now() - k0; this.okuru('hajimatta', { ms: this.hayasa }); return this; }
  /* 子を一人、読みこむ（model/名前.js を読み、GPU の式に組む） */
  hairu(n) { return this.hk[n] ||= import(`../model/${SHU[n].f}.js?v=0101q`).then(m => { const C = m[SHU[n].f], R = yomu(C.toString()); Object.assign(RYO, m.ryo || {}); const s = { n, C, R, hajimeru: m.hajimeru, ronbun: m.ronbun, dai: m.dai || '', glsl: m.glsl || '', ga: m.ga ? [m.ga].flat() : [], fureta: m.fureta, sawari: m.sawari, ku: new Float32Array(16), tx: [], im: [], bl: [], N: new Float32Array(Object.keys(R.kazu).length || 1), han: 0 };
      m.ku?.(s.ku, this.sp); s.gl = gpu(R, 0, k => { if (!RYO[k]) throw new Error(`場に「${k}」は無い（${R.na}）`); return '(' + RYO[k][0] + ')'; }); s.uke = uketoru(R); this.kazu(s); this.S.push(s); return s; }).catch(e => { console.warn(SHU[n].na + ' は、読めない', e.message); this.hk[n] = null; return null; }); }
  /* 触れたらすぐ替われるように：式を組み、画を読み、一度だけ小さく描いておく */
  async sonaeru(n) { const s = await this.hairu(n); if (!s) return null; if (!this.gl) return s; const [p] = await Promise.all([this.pgMatsu(s), this.gaTsu(s)]); if (!p) return null; if (!s.at && this.gl) { s.at = 1; const gl = this.gl; this.mame ||= this.waku_(1, 1); this.kaku(s, this.mame, performance.now(), 1); } return s; }
  /* 式だけ組み、画は、開かずにしまっておく（遠い子） */
  async shimau(n) { const s = await this.hairu(n); if (!s || !this.gl) return; await this.pgMatsu(s); for (let i = 0; i < s.ga.length; i++) await this.blob(s, i).catch(() => 0); }
  yoi(n) { const s = this.S.find(s => s.n === n); return !!s && (!this.gl || !!s.at && s.tx.length === s.ga.length); }
  /* 離れた子の画は、すてる（L に残す子） */
  nokosu(L) { for (const s of this.S) if (s.ga.length && s.gp && !L.includes(s.n) && s.n !== this.ima && s.n !== this.mae) { s.han++; s.gp = s.jd = s.D = null; for (const t of s.tx) t && this.gl?.deleteTexture(t); for (const i of s.im) i?.close(); s.tx = []; s.im = []; } }
  pgTsukuru(s, f) { if (!s.pg) { s.pg = this.tsukuru(VS, f || koGL(s)); s.U = new Proxy({}, { get: (o, k) => o[k] ??= this.gl.getUniformLocation(s.pg.p, k) }); } return s; }
  async pgMatsu(s) { if (s.lk != null || !this.gl) return s.lk; this.pgTsukuru(s); while (this.E && this.gl && !this.gl.getProgramParameter(s.pg.p, this.E.COMPLETION_STATUS_KHR)) await nap(12); return this.gl && this.pgMiru(s); }
  pgMiru(s) { const gl = this.gl; if (s.lk == null) { s.lk = gl.getProgramParameter(s.pg.p, gl.LINK_STATUS); if (!s.lk) console.warn((s.n ? SHU[s.n].na : '波') + ' の式が組めない', s.pg.s.map(h => gl.getShaderInfoLog(h)).join('\n') + gl.getProgramInfoLog(s.pg.p)); s.pg.s.forEach(h => gl.deleteShader(h)); } return s.lk; }
  waku_(w, h) { const gl = this.gl, t = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { fb, t, w, h, n: null }; }
  naiTx() { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return t; }
  /* 立体が動かない端末：書き出しておいた、その子の世界の画に替える（ことばと code は、そのまま動く） */
  shizuka() { if (this.gl) return; const s = this.cv.style, y = (this.H - this.PH0) / 2 + this.zuM, x = (this.W - this.PW0) / 2 + this.zxM; s.transition = 'opacity .45s'; if (this.ima === 'moto') { s.opacity = 0; return; } s.background = `url("${NE}shizuka/${this.ima}_${this.sp ? 'sp' : 'pc'}.webp?v=${VD}") ${x}px ${y}px/${this.PW0}px ${this.PH0}px no-repeat`; s.opacity = 1; }
  tsukuru(v, f) { const gl = this.gl, p = gl.createProgram(), s = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, x]) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return { p, s }; }
  /* 花へ近づいた時、画の外は、折り返した景色でつなぐ（縦の切れ目を出さない） */
  haru() { const gl = this.gl; this.tx = this.ba.im.map((im, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + (i > 2 ? i + 3 : i)); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (i < 2 || i === 4) gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, i < 2 || i === 4 ? gl.LINEAR_MIPMAP_LINEAR : i === 4 ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, i < 2 || i === 4 ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; }); }
  /* その子だけの画 */
  blob(s, i) { return s.bl[i] ||= fetch(`${NE}ba/${s.ga[i]}_${this.sp ? 'sp' : 'pc'}.webp?v=${VD}`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).catch(e => { s.bl[i] = null; throw e; }); }
  gaTsu(s) { if (!s.ga.length || !this.gl) return; return s.gp ||= (async () => { const h = s.han; for (let i = 0; i < s.ga.length; i++) try { const im = await createImageBitmap(await this.blob(s, i), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), gl = this.gl; if (h !== s.han || !gl) { im.close(); return; } const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); s.tx[i] = t; if (i) im.close(); else { s.im[0] = im;
      s.D = () => s.jd ||= (() => { const c = document.createElement('canvas'), w = c.width = im.width >> 1, h = c.height = im.height >> 1, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); return { w, h, d: x.getImageData(0, 0, w, h).data }; })(); if (this.ima === s.n) this.ba.koD = s.D; } this.dirty = 1; } catch (e) { s.tx[i] ||= null; console.warn(SHU[s.n].na + ' の画が読めない', e.message); } })(); }
  hanaHaru() { if (this.yoranai) return; const b = this.ba.jb; this.ba.hanaC = [b[0] + (b[2] - b[0]) * .62, b[1] + (b[3] - b[1]) * .2]; const gl = this.gl; if (gl) this.jx = this.ba.jm.map((im, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; }); this.dirty = 1; this.okuru('hana', {}); }
  /* モデルの中の数を、GPU へ。値を替えれば、つぎのコマから世界が替わる */
  kazu(s, mo) { Object.entries(s.R.kazu).forEach(([k, d], i) => { s.N[i] = mo ? +mo[k] : d.v; }); this.dB = 1; }

  oki() { const h = this.hako, W = this.W = h ? h.clientWidth : innerWidth, H = this.H = h ? h.clientHeight : innerHeight, c = this.ba.cam, dp = this.dp = Math.min(devicePixelRatio || 1, W <= 840 ? 2 : 1.5); this.semai = W <= 840; this.cv.width = Math.round(W * dp); this.cv.height = Math.round(H * dp); const PH = this.PH0 = this.hiroge?.(W, H, c.as) || Math.max(H, W / c.as); this.PW0 = PH * c.as; this.waku();
    const gl = this.gl; if (gl) { this.G?.forEach(g => { gl.deleteFramebuffer(g.fb); gl.deleteTexture(g.t); }); this.G = [0, 1].map(() => this.waku_(this.cv.width, this.cv.height)); /* 世界ができるまでの、何も無い紙 */ this.kami0 = null; if (this.ima === null) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.G[0].fb); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.kami0 = this.G[0]; } } }
  /* 画の置き方。yo＝近づき（1 が、いつもの所）。yc＝近づく先（場の点）。近づくほど、その点が画面のまん中へ来る */
  waku() { const { W, H, yo, yc } = this, PW = this.PW = this.PW0 * yo, PH = this.PH = this.PH0 * yo, t = yo > 1.0001 ? (1 - 1 / yo) / (1 - 1 / (this.yoS || 7)) : 0, x0 = (W - this.PW0) * .5 + yc[0] * this.PW0, y0 = (H - this.PH0) * .5 + yc[1] * this.PH0; this.ox = x0 + (W * (this.yp?.[0] ?? .5) - x0) * t - yc[0] * PW; this.oy = y0 + (H * (this.yp?.[1] ?? (this.sp ? .56 : .5)) - y0) * t - yc[1] * PH; this.dirty = 1; }
  chikazuku(on = true) { if (on && !this.ba.jm) return; this.yoS = this.sp ? 8 : 7; if (on) this.yc = [...this.ba.hanaC]; this.yoM = on ? this.yoS : 1; this.okuru('chikazuita', { on }); }
  /* 画面の点 ↔ 場の点 */
  uv(x, y) { return [(x - this.ox - this.zx) / this.PW, (y - this.oy - this.zu) / this.PH]; }
  gamen(p) { const c = this.ba.cam; return [this.ox + this.zx + (c.hx + p[0] / p[2] * c.f / c.as) * this.PW, this.oy + this.zu + (c.hy - (p[1] - ME) / p[2] * c.f) * this.PH]; }
  /* こびっとの立つ所。頁の中の段では、花へ近づいても、その子はそばに居る（tatsu） */
  Fk() { if (!this.tatsu) return this.F(); const c = this.ba.cam; return [(this.W - this.PW0) / 2 + this.zx + c.hx * this.PW0, (this.H - this.PH0) / 2 + this.zu + c.hy * this.PH0, c.f * this.PH0]; }
  F() { const c = this.ba.cam; return [this.ox + this.zx + c.hx * this.PW, this.oy + this.zu + c.hy * this.PH, c.f * this.PH]; }
  /* こびっとに触れたか */
  sawaru(x, y) { let r = null, b = 1e9; for (const k of this.kobito) { const F = this.Fk(), X = F[0] + k.x / k.z * F[2], Y = F[1] + (ME - (k.y || 0)) / k.z * F[2], s = F[2] / k.z * (k.s || 1), w = Math.max(k.w ?? 26, .15 * s), h = Math.max(50, .36 * s), d = Math.abs(x - X); if (d < w && y < Y + 14 && y > Y - h - .12 * s && d < b) { b = d; r = k; } } return r; }

  /* world = new Bun(ba) — モデルが生まれると、ba から知らせが来て、波がはじまる */
  umu(n, o) { this.O = o; const s = this.S.find(s => s.n === n); this.world = s.hajimeru(this.ba); this.kami0 = null; }
  umareta(mo) { const s = this.S.find(s => mo.constructor === s.C); queueMicrotask(() => { this.kazu(s, mo); const g = this.G?.find(g => g.n === s.n); if (g) g.n = null; this.nagare(s.n, this.O); this.uT0 = performance.now(); const ba = this.ba; ba.td = null; this.tdT = 0; this.hm = null; ba.fk = null; this.fkT = 0; ba.ku = s.ku; ba.koD = s.D; if (s.n === 'mimi') { const g = this.sp ? 24 : 22; ba.fk = [g, 0, ...ba.nemoto(g)]; this.fkT = performance.now() + 700; } this.st[s.n] = null; this.shizuka(); this.okuru('kawaru', { na: s.n, mae: this.mae, dai: s.dai }); }); }
  /* 世界が移る。波の途中で、来た方へもどる時は、ひろがった分だけ引いていく */
  nagare(n, o) { const u = performance.now(); if (this.nami >= 0 && n === this.mae) { this.mae = this.ima; this.ima = n; this.ura = !this.ura; this.q = 1 - this.q; this.n0 = u - this.q * this.nagasa(); return; } if (!(this.nami >= 0 && this.nami < .5 && !this.ura)) { this.mae = this.ima; this.st[this.ima] = { T0: this.uT0, fk: this.ba.fk, fkT: this.fkT }; } this.ima = n; this.ura = false; this.O = o; this.q = 0; this.n0 = u; this.nami = o ? 0 : -1; }
  nagasa() { return RM() ? 260 : 1500; }
  /* その子の世界をたたむ（うしろの、頁の参道へ） */
  modosu(o) { if (this.ima === 'moto') { if (!o) this.nami = -1; return; } this.nagare('moto', o); this.world = null; this.ba.td = null; this.tdT = 0; this.hm = null; this.shizuka(); this.okuru('kawaru', { na: 'moto', mae: this.mae, dai: 'shiro' }); }
  enter(n, at) { if (!this.S?.some(s => s.n === n)) return null; const k = this.kobito.find(k => k.n === n); let o = k ? [k.x, k.y || 0, k.z] : [0, 0, 4]; if (at) { const [u, v] = this.uv(at.x, at.y), b = this.ba.koko(u, v); o = b._.p; if (b._.ru === 0) o = [0, 0, 4]; } this.umu(n, o); this.okuru('enter', { na: n }); return this.world; }
  leave() { if (this.yoM > 1) this.chikazuku(false); if (this.ima === 'hito') return; const k = this.kobito.find(k => k.n === this.ima); this.umu('hito', k ? [k.x, 0, k.z] : [0, 0, 4]); this.okuru('leave', {}); }
  ask(b) { this.okuru('ask', { bun: b }); }
  /* 触れた所を、いまのモデルで読む */
  koko(x, y) { const [u, v] = this.uv(x, y), b = this.ba.koko(u, v, this.yo); this.fu = b; return this.yomitoru(b); }
  /* 触れた所が、ひとときだけ明るくなる */
  hikaru() { this.ft0 = performance.now(); this.dB = 1; }
  fureru(x, y) { const k = this.sawaru(x, y); if (k && k.n !== this.ima && this.yo < 1.5) return this.enter(k.n); this.koko(x, y); const f = this.hanaNi(x, y); if (f && this.yoM === 1) this.chikazuku(); else if (!f && this.yoM > 1) this.chikazuku(false); this.hikaru(); this.sawari(this.fu); this.okuru('furu', this.fu); }
  /* 触れた時に、その子のモデルがすること。model/名前.js の sawari（'足あと'・'木'・'影'）と fureta(SEKAI, b, ku) */
  sawari(b) { const s = this.S.find(s => s.n === this.ima); if (s.sawari === '足あと') this.tadoruAshi(b); else if (s.sawari) this.erabuKi(b, s.sawari); else { this.ba.fk = [b._.g, 0, b._.p[0], b._.p[2]]; this.fkT = performance.now(); } s.fureta?.(this, b, s.ku); this.dirty = 1; }
  hanaNi(x, y) { const [u, v] = this.uv(x, y), f = this.ba.hanaKoko(u, v, this.yo > 1.5 ? 6 : 9); return !!f && f.f > .12; }
  /* ミミ・碧：触れた木、または触れた影の主を、組としてえらぶ */
  erabuKi(b, w) { const s = b._, ba = this.ba, g = s.g > 15 && s.g < 32 ? s.g : w === '影' ? (s.hi < .5 && s.ts[0] > 15 ? s.ts[0] : 0) : s.ts[0] > 15 && s.ts[0] < 32 && s.ts[1] > 8 && s.p[1] > .4 ? s.ts[0] : 0; if (w === '木' && (!g || !this.mieru(g))) return 0; ba.fk = [g, 0, ...(g && g < 32 ? ba.nemoto(g) : [0, 5])]; this.fkT = performance.now(); this.hm = null; this.dirty = 1;
    if (w === '影' && s.hi < .5 && s.ts[0] > 15) { const L = s.ts[2] / 255 * 40, c = ba.cam, z1 = s.p[2] + HI[2] * L, k = z1 < .5 ? (s.p[2] - .5) / -HI[2] : L, e = [0, 1, 2].map(i => s.p[i] + HI[i] * k); this.hm = [s.u, s.v, c.hx + e[0] / e[2] * c.f / c.as, c.hy - (e[1] - ME) / e[2] * c.f]; } return g; }
  /* その木の根もとが、いま見えている所にあるか */
  mieru(g) { if (g === 23) return false; /* 手前の木にかくれて、つながりが見えない */ const [x, z] = this.ba.nemoto(g), X = this.gamen([x, 0, z])[0]; return X > 0 && X < this.W + 2 * this.zxM - 10; }
  /* クン：触れた足あとから、つづく足あとを一つずつたどる */
  tadoruAshi(b) { const s = b._; let n = -1, m = .12; for (let i = 0; i < 3; i++) { const a = s.ashi(i), w = Math.max(a.ato, a.tada * .6); if (w > m) { m = w; n = i; } } if (n < 0) return -1; this.ba.td = [n + 1, s.ashi(n).i, 0, ASHI[n].muki]; this.tdT = performance.now(); this.dirty = 1; return n; }
  yomitoru(b) { const w = this.world; return { ba: b, ...w.sekai(b), s: this.S.find(s => s.n === this.ima) }; }
  tadoru(b) { const s = this.S.find(s => s.n === this.ima); return tadoru(s.R, this.world, b || this.fu || this.ba.koko(.5, .7), FN); }
  /* モデルの数を一つ替える */
  kaeru(k, v) { this.world[k] = v; this.kazu(this.S.find(s => s.n === this.ima), this.world); this.okuru('kazu', { k, v }); }

  mawaru() { const f = n => { requestAnimationFrame(f); if (document.hidden || this.yasumi) return; const dt = n - (this.tm || n); this.tm = n;
      if (this.zu !== this.zuM) { const d = this.zuM - this.zu; this.zu = Math.abs(d) < .4 || RM() ? this.zuM : this.zu + d * (1 - Math.exp(-dt / 110)); this.dirty = 1; }
      if (this.zx !== this.zxM) { const d = this.zxM - this.zx; this.zx = Math.abs(d) < .4 || RM() ? this.zxM : this.zx + d * (1 - Math.exp(-dt / 130)); this.dirty = 1; }
      if (this.yo !== this.yoM) { const d = Math.log(this.yoM / this.yo); this.yo = Math.abs(d) < .004 || RM() ? this.yoM : this.yo * Math.exp(d * (1 - Math.exp(-dt / 210))); this.waku(); }
      if (this.nami >= 0) { const x = (n - this.n0) / this.nagasa(); this.q = this.tome ?? cl(x); this.nami = this.q; if (x >= 1 && this.tome == null) { this.nami = -1; this.okuru('sunda', { na: this.ima }); } }
      if (this.S.find(s => s.n === this.ima)?.C.ugoku && !RM()) this.dB = 1; this.egaku(n); }; requestAnimationFrame(f); }
  egaku(n) { const ba = this.ba; ba.T = Math.max(0, (n - this.uT0) / 1000); if (this.tdT && ba.td) { const k = Math.min(5, Math.floor((n - this.tdT) / 420) + 1); if (k !== ba.td[2]) { ba.td[2] = k; this.dB = 1; this.okuru('ashi', { n: ba.td[0] - 1, kazu: k }); } } const gl = this.gl; if (!gl) { if (this.sx !== this.zxM * 1e4 + this.zuM) { this.sx = this.zxM * 1e4 + this.zuM; this.shizuka(); } this.ugokasu?.(n); return; } const { W, H } = this, ko = m => m && m !== 'moto' && this.S.find(s => s.n === m), nm = this.nami >= 0, sb = ko(this.ima), sa = nm && ko(this.mae), z = this.dirty, d = this.dB; this.dirty = this.dB = 0;
    /* それぞれの世界を、一枚ずつの紙に。いま使っていない紙へ描く */
    const kami = s => { let g = this.G.find(g => g.n === s.n); if (!g) { g = this.G.find(g => g.n !== this.ima && g.n !== this.mae) || this.G.find(g => g.n !== (s === sb ? sa : sb)?.n); g.n = null; } return g; }, A = sa && kami(sa), B0 = sb && kami(sb); if (sa && (z || !A.n || sa.C.ugoku && !RM() && (this.ma = !this.ma))) this.kaku(sa, A, n, 0); if (sb && (z || d || !B0.n)) this.kaku(sb, B0, n, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); let yu = +(this.ima === 'moto');
    if (nm) { const { U } = this.nm, x = this.ura ? 1 - this.q : this.q, P = this.ura ? [B0, A] : [A, B0]; if (this.moto) yu = this.mae === this.ima ? yu : this.ima === 'moto' ? this.q : this.mae === 'moto' ? 1 - this.q : 0; this.oku_(this.nm); gl.uniform4f(U.uO, ...(this.O || [0, 0, 4]), x * .55 + x * x * .45); gl.uniform1f(U.uRm, RM() ? 1 : 0); gl.uniform2f(U.uAr, P[0] ? 1 : 0, P[1] ? 1 : 0); P.forEach((g, i) => { gl.uniform1i(U[i ? 'uPB' : 'uPA'], 13 + i); gl.activeTexture(gl.TEXTURE13 + i); gl.bindTexture(gl.TEXTURE_2D, g?.t || (this.nai ||= this.naiTx())); }); }
    else if (B0 || this.kami0) { this.pr || this.fukusha(); this.pr.u || this.prU(); gl.useProgram(this.pr.p); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, (B0 || this.kami0).t); gl.uniform1i(this.pr.u, 5); gl.uniform4f(this.pr.i, this.cv.width, this.cv.height, this.iro, this.mabuta); gl.uniform1f(this.pr.y, this.meY ?? .47); gl.uniform2f(this.pr.o, ...(this.koi || [1, .8])); const ft = this.furu || [0, 0, -9]; gl.uniform4f(this.pr.f, ft[0] * this.dp, (this.H - ft[1]) * this.dp, Math.min(1, (performance.now() / 1000 - ft[2]) / 1.25), this.dp); const Fg = this.Fk(); gl.uniform4f(this.pr.g, Fg[0], Fg[2], this.me_[0], this.me_[2]); const Hk = this.hirakiG || [0, 0, 1e5, 40], Hl = this.hikariG || [0, 0, 1, 0]; gl.uniform4f(this.pr.k, Hk[0] * this.dp, (this.H - Hk[1]) * this.dp, Hk[2], Hk[3]); gl.uniform4f(this.pr.l, Hl[0] * this.dp, (this.H - Hl[1]) * this.dp, Hl[2], Hl[3]); gl.uniform1f(this.pr.h, 1 - (this.oy + this.zu + this.ba.cam.hy * this.PH) / this.H); } if (nm || B0 || this.kami0) { gl.bindVertexArray(this.nul); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    this.ugokasu?.(n); if (this.kb) this.kb.egaku(this.kobito, this.Fk(), W, H, RM() ? 0 : n / 1000, yu); }
  /* 場の画と、画の置き方を渡す（どの式にも同じ） */
  oku_(s) { const gl = this.gl, { U } = s, c = this.ba.cam; gl.useProgram(s.pg.p); [['uK', 0, this.tx[0]], ['uH', 1, this.tx[1]], ['uM', 2, this.tx[2]], ['uTs', 6, this.tx[3]], ['uKt', 7, this.tx[4]], ['uJ1', 3, this.jx?.[0] || this.tx[0]], ['uJ2', 4, this.jx?.[1] || this.tx[0]]].forEach(([k, i, t]) => { gl.uniform1i(U[k], i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform2f(U.uS, this.W, this.H); gl.uniform1f(U.uDp, this.dp); gl.uniform3f(U.uCm, ...this.me_); gl.uniform4f(U.uAk, ...(this.ba.ak || [0, 9, 9, 1])); gl.uniform4f(U.uGz, ...this.gz); gl.uniform4f(U.uW, this.ox + this.zx, this.oy + this.zu, this.PW, this.PH); gl.uniform4f(U.uC, c.f, c.hx, c.hy, c.as); gl.uniform3fv(U.uHi, HI); gl.uniform4f(U.uJb, ...(this.jx ? this.ba.jb : [0, 0, -1, -1])); gl.uniform2f(U.uJz, this.ba.jz || 5, this.yo); }
  /* 一人の世界を、一枚に描く。ko＝いまの子（0 は、波の間の、まえの子） */
  kaku(s, g, n, ko) { const gl = this.gl, ba = this.ba, { U } = s; if (!this.pgTsukuru(s) || !this.pgMiru(s)) return; g.n = s.n; gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.viewport(0, 0, g.w, g.h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); this.oku_(s);
    const st = !ko && this.st[s.n] || { T0: this.uT0, fk: ba.fk, fkT: this.fkT }, T = Math.max(0, (n - st.T0) / 1000), k = [...(st.fk || [-1, 0, 0, 5])], kT = st.fkT, m = ko && this.hm, t = ko && this.ft0 ? (n - this.ft0) / 900 : 1, f = this.fu?._; k[1] = kT ? (n - kT) / 1000 : 0; if (ko && ba.fk) ba.fk[1] = k[1];
    gl.uniform1f(U.uT, T); gl.uniform1f(U.uTa, T); gl.uniform3fv(U['uMs[0]'], [0, 1, 2].map(i => mushi(i, T)).flat()); gl.uniform4f(U.uFk, ...k); gl.uniform4fv(U['uKuB[0]'], s.ku); [0, 1].forEach(j => { gl.uniform1i(U[j ? 'uKo2B' : 'uKoB'], 8 + j); gl.activeTexture(gl.TEXTURE8 + j); gl.bindTexture(gl.TEXTURE_2D, s.tx[j] || (this.nai ||= this.naiTx())); });
    gl.uniform4f(U.uHm, ...(m || [0, 0, 0, 0])); gl.uniform1f(U.uHs, m ? RM() ? 1.2 : Math.min(1.2, (n - this.fkT) / 900) : 0); gl.uniform4f(U.uTd, ...(ko && ba.td || [0, 0, 0, 1])); gl.uniform1fv(U['uN[0]'], s.N); gl.uniform1f(U.uFt, cl(t)); gl.uniform2f(U.uFs, f?.u ?? .5, f?.v ?? .5); gl.uniform4f(U.uFu, ...(f ? f.p : [0, 0, 5]), f ? f.g : 0);
    if (t < 1 || m && n - this.fkT < 1200) this.dB = 1; gl.bindVertexArray(this.nul); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  fukusha() { const gl = this.gl; this.pr = this.tsukuru(VS, `#version 300 es
precision highp float;uniform sampler2D t;uniform vec4 uI;/* 幅・高さ・色のひらき・まぶた */uniform float uMy;uniform vec2 uKi;/* 手がかりの濃さ：倍・もとの明るさ */uniform vec4 uTp;/* 触れた所 x,y（px、下から）・進み・画の細かさ */uniform float uHr;/* 地平 */uniform vec4 uGr;/* 地面：消える所 x（px）・焦点（px）・目の場所 x,z */uniform vec4 uHk;/* ひらく所：x,y（px、下から）・半径（px）・ふちの幅 */uniform vec4 uHl;/* 見分ける所：x,y・半径・明るさ（負なら、地面にねかせる） */out vec4 o;float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy/uI.xy;vec3 c=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb;
 /* だれの世界か、色では分からないように、墨と紙にそろえる。わかった時に、足もとから色がひらく */
 float l=dot(c,vec3(.34,.50,.16));l=smoothstep(.04,.97,l);l=clamp(uKi.y-(uKi.y-l)*uKi.x,0.,1.);/* 手がかりの濃さ */vec3 s=mix(vec3(.205,.185,.175),vec3(.945,.925,.880),l);
 /* まだ紙のままの所と、触れた所からひらいた所 */{vec2 q=(gl_FragCoord.xy-uHk.xy)/uTp.w;float r=length(q),v=(ns(q/max(r,1.)*1.7+vec2(9.,5.))+ns(q*.03+40.)*.6-.8)*uHk.w*.8,h=smoothstep(uHk.z+uHk.w*.5,uHk.z-uHk.w*.5,r+v);s=mix(vec3(.945,.925,.880),s,h);s*=1.-.20*exp(-pow((r+v-uHk.z)/(uHk.w*.42),2.))*step(1.,uHk.z);}
 /* どの世界の下にも、同じ紙の目と、うすい地平がある（だれの世界かは、ここからは分からない） */vec2 g=gl_FragCoord.xy/uTp.w;float di=uHr-p.y;if(di>.004){/* 地面の小さな粒。歩くと、足もとほど速く、うしろへ流れる */float dz=1.542*uGr.y/(di*uI.y/uTp.w);vec2 w=vec2((g.x-uGr.x)/uGr.y*dz+uGr.z,dz+uGr.w)/.30,c0=floor(w);float tu=0.;for(int i=0;i<9;i++){vec2 c1=c0+vec2(i%3-1,i/3-1);float a=hs(c1+3.),b=hs(c1+51.),e=hs(c1+97.);if(e<.30)continue;vec2 q=w-c1-vec2(a,b);float an=e*40.;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float r=mix(.035,.10,fract(e*7.));tu=max(tu,(1.-smoothstep(r*.7,r*1.15+dz*.004,length(q*vec2(1.,1.9))))*mix(.5,1.,fract(e*13.)));}s*=1.-tu*.44*smoothstep(16.,4.,dz);}
 float ka=(ns(g*vec2(.055,.38))+ns(g*vec2(.42,.07)+9.)-1.)*.020+(ns(g*.9)-.5)*.014;s+=ka;s*=1.-.050*smoothstep(-.004,.012,di)*(1.-.55*smoothstep(0.,.42,di))-.030*exp(-di*di*2600.);
 /* 触れた所から、輪がひろがる。指より大きく */if(uTp.z<1.){vec2 q=(gl_FragCoord.xy-uTp.xy)/uTp.w;q.y/=mix(1.,.42,smoothstep(-.02,.06,di));float e=1.-(1.-uTp.z)*(1.-uTp.z),r=length(q),a=exp(-pow((r-(46.+128.*e))/(7.+9.*e),2.))+.45*exp(-pow((r-(30.+82.*e))/(6.+6.*e),2.));s*=1.-.42*a*(1.-uTp.z)*(1.-uTp.z*.3);}
 /* 札のうしろは、紙の色へ寄せる（名前が読めるように） */s=mix(s,vec3(.945,.925,.880),.62*smoothstep(185.,95.,gl_FragCoord.y/uTp.w));
 float d=length((p-vec2(.5,.06))*vec2(uI.x/uI.y,1.))/1.35,w=smoothstep(d-.22,d+.10,uI.z*1.45-.22);w*=step(.001,uI.z);c=mix(s,c,w);c+=(1.-c)*w*(1.-w)*.9*step(.001,uI.z)*step(uI.z,.999);
 /* 見分ける所が、光る */if(uHl.w!=0.){vec2 q=(gl_FragCoord.xy-uHl.xy)/uTp.w;q.y/=uHl.w<0.?.46:1.;float r=length(q)/uHl.z,a=abs(uHl.w);c=mix(c,vec3(1.,.93,.62),a*.62*exp(-r*r*2.));c=mix(c,vec3(.97,.62,.10),a*.95*exp(-pow((r-1.)*uHl.z/2.6,2.)));c=mix(c,vec3(1.,.86,.40),a*.50*exp(-pow((r-1.)*uHl.z/9.,2.)));}
 /* まぶた */float y=abs(p.y-uMy)*2.,x=(p.x-.5)*2.,h=uI.w*1.6*(1.-mix(.62,.0,smoothstep(.45,1.,uI.w))*x*x)+uI.w*.0;float m=smoothstep(h+.02,h-.20*min(1.,uI.w*3.+.02),y),e=max(y-h,0.);/* 閉じた目にも、光はすこし届く */vec3 mb=mix(vec3(.47,.25,.19),vec3(.93,.71,.55),exp(-e*2.6)*(.35+.65*min(1.,uI.w*4.)));c=mix(mb,c,uI.w<=0.?0.:uI.w>=1.?1.:m);c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/200.*step(uI.w,.999);o=vec4(c,1.);}`); }
  prU() { const gl = this.gl; this.pr.i = gl.getUniformLocation(this.pr.p, 'uI'); this.pr.y = gl.getUniformLocation(this.pr.p, 'uMy'); this.pr.o = gl.getUniformLocation(this.pr.p, 'uKi'); this.pr.f = gl.getUniformLocation(this.pr.p, 'uTp'); this.pr.h = gl.getUniformLocation(this.pr.p, 'uHr'); this.pr.g = gl.getUniformLocation(this.pr.p, 'uGr'); this.pr.k = gl.getUniformLocation(this.pr.p, 'uHk'); this.pr.l = gl.getUniformLocation(this.pr.p, 'uHl'); this.pr.u = gl.getUniformLocation(this.pr.p, 't'); }
}
const SEKAI = new Sekai; for (const [k, v] of Object.entries(window.SEKAI || {})) SEKAI[k] ??= v; window.SEKAI = SEKAI; export { SEKAI, RUI };
