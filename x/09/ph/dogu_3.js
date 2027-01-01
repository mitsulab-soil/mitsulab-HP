/* © mitsulab. こびっとに触れる（四つの町で共通）。操作は一つ：
   触れる → その子の感じ方が、足もとから町ぜんぶへ広がり、いっしょに歩きだす（四人まで）。もう一度触れる → その子は帰り、いつもの町へ。
   景色の中の体に触れても、下の顔に触れても、おなじ。案内のこびっとも、おなじ（触れるまでは、いつもの町のまま、となりを歩くだけ）。
   読む物：window.__ph（S）の kan＝いまの感じ方・mure＝町のこびっと・koto＝町で起きたこと。表は kanji_3.js */
import * as KANJI from './kanji_3.js?v=101p'; const { KAN, TOOL_KO } = KANJI;
const BASE = new URL('.', import.meta.url).href, D = document, $ = s => D.querySelector(s), { min, max, abs, hypot, PI, atan2, sin, cos, round, tan } = Math, wrap = a => atan2(sin(a), cos(a)), now = () => performance.now(), RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = window.__ph || (await new Promise(r => { const t = () => window.__ph ? r(window.__ph) : setTimeout(t, 20); t(); }));
S.araware = 0;   // 道具がつくまでは、町のこびっとはまだ見えない（mure_3.js?v=101r・kobit_3.js?v=1230i が読む）
const { Ko } = await import(D.querySelector('link[rel=modulepreload][href*="kobit_3.js?v=1230i"]')?.href || BASE + 'kobit_3.js?v=1230i');   // app_3.js?v=101r が読んだ物と同じ一つを使う
const { tsukuru } = await import('./ikimono_3.js?v=1230i').catch(() => ({ tsukuru: (J, h) => new Ko(J, h) })), TAKA = J => J.se || J.hy + 13;
/* ---------- 顔と肩：町を歩く子と同じ形（kobit/*.bin）を、同じ体の動きで描く。描く窓は一つだけ。札へは写しを渡す ---------- */
const FUKU = { ame: 'e7b737', konomi: 'cc665a', tsugi: '3c6cb3', tane: 'e4b43c', gen: '24426c' };   // 服の色ちがいがいる種類と、もとの色（mure_3.js?v=101r とおなじ）
const KV = `#version 300 es
precision highp float;precision highp int;layout(location=0)in vec3 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;uniform vec4 m[24];uniform mat4 VP;uniform vec4 fu,em;out vec3 vc,vn,va;out float y;flat out float pt,ey;
void main(){int i=int(b.w+.5)*3;vec4 p=vec4(a*.01,1.);ey=c.a>1.5?1.:0.;if(ey>.5&&em.w>1.){vec2 e=vec2(abs(p.x-em.x)<abs(p.x-em.y)?em.x:em.y,em.z);p.xy=e+(p.xy-e)*em.w;p.xyz+=b.xyz/127.*.04;}vec3 w=vec3(dot(m[i],p),dot(m[i+1],p),dot(m[i+2],p)),n=b.xyz/127.;gl_Position=VP*vec4(w,1.);vn=vec3(dot(m[i].xyz,n),dot(m[i+1].xyz,n),dot(m[i+2].xyz,n));vc=pow(c.rgb/255.,vec3(2.2));if(c.a>.5&&c.a<1.5&&fu.a>0.)vc=fu.rgb*dot(vc,vec3(.3,.59,.11))/fu.a;va=a*.01;y=w.y;pt=b.w;}`;
const KF = `#version 300 es
precision highp float;precision highp int;in vec3 vc,vn,va;in float y;flat in float pt,ey;uniform float sita,hr,al;uniform vec3 hd;uniform vec4 em;out vec4 o;float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 N=normalize(vn),c=ey>.5&&abs(va.y-em.z)>hr?hd:vc,q=vec3(.5)-abs(fract(va+.0005)-.5),f=fwidth(va);if(pt<5.5){c*=.955+.09*h1(floor(va+vec3(.002))+7.);float g=1e3;if(f.x>.0006)g=min(g,q.x);if(f.y>.0006)g=min(g,q.y);if(f.z>.0006)g=min(g,q.z);c*=1.-.22*(1.-smoothstep(.02,.15,g))*(1.-smoothstep(.16,.5,max(f.x,max(f.y,f.z))));}
float d=max(0.,dot(N,normalize(vec3(.52,.62,.58)))),u=N.y*.5+.5;vec3 v=c*(vec3(1.16,1.02,.84)*d*.98+vec3(.36,.40,.46)*(.5+.5*u)+vec3(.12,.10,.07)*(1.-u));v+=vec3(1.,.86,.62)*pow(1.-max(0.,N.z),3.)*.05;o=vec4(pow(v,vec3(.4545)),1.)*smoothstep(sita,sita+.018,y)*al;}`;
const hex = h => [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
let kg = null;   // 顔を描く窓
function mado() {
  if (kg) return kg; const c = document.createElement('canvas'), g = c.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!g) return null;
  const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, KV], [g.FRAGMENT_SHADER, KF]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('dogu', g.getProgramInfoLog(p)); return null; }
  const U = {}; for (const n of ['m', 'VP', 'fu', 'sita', 'em', 'hr', 'hd', 'al']) U[n] = g.getUniformLocation(p, n); g.useProgram(p); g.enable(g.DEPTH_TEST); g.clearColor(0, 0, 0, 0); const ix = g.createBuffer(), I = new Uint16Array(13500); for (let i = 0, q = 0; i < I.length; i += 6, q += 4) I.set([q, q + 1, q + 2, q, q + 2, q + 3], i); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ix); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW);
  c.addEventListener('webglcontextlost', () => { kg = null; for (const k in KATA) delete KATA[k]; }); return kg = { c, g, U, ix };
}
/* 目の粒（こい紺の、前を向いた面）をさがして印をつける。まわりの肌の色も覚える。まばたきと、見ひらきに使う */
function hitomi(b, o, n, B) {
  const V = new DataView(b, o), E = [], H = []; for (let q = 0; q < n; q++) { const a = q * 56, bo = V.getInt8(a + 9); if (bo > 1 || V.getInt8(a + 8) < 100) continue; let x = 0, y = 0; for (let i = 0; i < 4; i++) { x += V.getInt16(a + i * 14, true) / 400; y += V.getInt16(a + i * 14 + 2, true) / 400; } const c = [10, 11, 12].map(i => B[a + i]); (abs(c[0] - 30) < 5 && abs(c[1] - 42) < 5 && abs(c[2] - 48) < 5 ? E : H).push({ q, x, y, c }); }
  if (E.length < 2 || E.length > 8) return null; const cx = E.reduce((a, e) => a + e.x, 0) / E.length, y = E.reduce((a, e) => a + e.y, 0) / E.length, g = s => { const L = E.filter(e => (e.x - cx) * s > 0); return L.reduce((a, e) => a + e.x, 0) / (L.length || 1); }, l = g(-1), r = g(1); for (const e of E) for (let i = 0; i < 4; i++) B[e.q * 56 + i * 14 + 13] = 2;
  const h = H.filter(p => max(...p.c) > 95).sort((a, b) => min(hypot(a.x - l, a.y - y), hypot(a.x - r, a.y - y)) - min(hypot(b.x - l, b.y - y), hypot(b.x - r, b.y - y)))[0]; return h ? { l, r, y, hd: h.c.map(v => (v / 255) ** 2.2) } : null;
}
const KATA = {}, kata = k => KATA[k] ||= (async () => {
  let b = await (await fetch(BASE + 'kobit/' + k + '.bin?v=1')).arrayBuffer(); const h = new Uint8Array(b, 0, 2); if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), [s, c] = J.g.ko, B = new Uint8Array(b.slice(4 + n + s * 56, 4 + n + (s + c) * 56)), f = FUKU[k], m = f && [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); for (let i = 0; i < B.length; i += 14) B[i + 13] = m && Math.max(...m.map((v, j) => Math.abs(B[i + 10 + j] - v))) < 26 ? 1 : 0; const me = hitomi(b, 4 + n + s * 56, c, B);
  const { g } = mado(), v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, B, g.STATIC_DRAW); for (const [i, n, t, o] of [[0, 3, g.SHORT, 0], [1, 4, g.BYTE, 6], [2, 4, g.UNSIGNED_BYTE, 10]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, false, 14, o); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, kg.ix); g.bindVertexArray(null);
  return { v, me, n: c * 6, J, o: tsukuru(J, TAKA(J), k), lb: m ? hex(f).reduce((a, x, i) => a + x * [.3, .59, .11][i], 0) : 0 };
})().then(T => { KATA[k].T = T; return T; }).catch(e => { delete KATA[k]; throw e; });
/* 一人の顔と肩を、札の画に写す。q＝{ M 町にいる本人の体（21行）, me 目 0 とじる〜1 ふつう〜 見ひらく } か、町にまだいない子は { a しぐさ, look, yaw, t }。粒の大きさは全員おなじ */
const TK = 30;   // 札の画に入る高さ（粒）。頭の上は、はねる・手をあげる分のあき
async function kao(cv, k, c, q = {}) { const T = KATA[k]?.T || await kata(k); return kao_(T, cv, c, q); }
/* 窓の中の、まん中 x・足もと y0（窓の下から px）へ、一粒 g px で一人描く */
const e_ = .10, CE = Math.cos(e_), SE = Math.sin(e_), ZZ = 1 / 60, PP = 1 / 130, VP_ = new Float32Array(16);   // ほんの少し見下ろす。奥ゆきは弱い遠近
function hitori(M, T, c, m, me, W, H, x, y, g, al) {
  const { g: G_, U } = M, y0 = max(-.8, TAKA(T.J) - 18), cy = y0 + TK / 2, sx = 2 * g / W, sy = 2 * g / H, ox = 2 * x / W - 1, oy = 2 * (y + TK / 2 * g) / H - 1, w = 1 + cy * PP * SE; VP_.set([sx, 0, 0, 0, -ox * PP * SE, sy * CE - oy * PP * SE, -ZZ * SE, -PP * SE, -ox * PP * CE, -sy * SE - oy * PP * CE, -ZZ * CE, -PP * CE, ox * w, -cy * sy * CE + oy * w, cy * ZZ * SE, w]);
  G_.uniformMatrix4fv(U.VP, false, VP_); G_.uniform4fv(U.m, m); const E = T.me; G_.uniform4f(U.em, E?.l || 0, E?.r || 0, E?.y || 0, E && me > 1 ? me : 1); G_.uniform1f(U.hr, E && me < 1 ? .13 + me : 9); G_.uniform3f(U.hd, ...(E?.hd || [0, 0, 0])); G_.uniform4f(U.fu, ...(c || [0, 0, 0]), c ? T.lb : 0); G_.uniform1f(U.sita, y0 + .1); G_.uniform1f(U.al, al); G_.bindVertexArray(T.v); G_.drawElements(G_.TRIANGLES, T.n, G_.UNSIGNED_SHORT, 0);
}
/* 札の外の画（声の札・顔の見本）へ写す */
function kao_(T, cv, c, q) { const M = mado(); if (!M) return; const { g } = M, w = cv.width, h = cv.height, o = T.o; if (M.c.width < w || M.c.height < h) { M.c.width = max(w, M.c.width); M.c.height = max(h, M.c.height); } if (!q.M) { o.a = q.a || 'tatsu'; o.look = q.look || 0; o.yaw = q.yaw ?? .42; o.step(q.dt || 9, 0, o.t = q.t || 0); }
  g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); hitori(M, T, c, q.M || o.M, q.me ?? 1, w, h, w / 2, 0, h / TK, 1); const x = cv.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(M.c, 0, M.c.height - h, w, h, 0, 0, w, h); HON.kae = 1; }
/* 下の列の顔：画面に出した一枚の窓へ、まとめて描く */
const HON = { w: 0, h: 0, kae: 1 }, OCHI = new Set();
/* ---------- 札の土台 ---------- */
const el = (t, c, p, o = {}) => { const e = D.createElement(t); if (c) e.className = c; Object.assign(e, o); p?.append(e); return e; };
const css = el('link', '', D.head, { rel: 'stylesheet', href: BASE + 'dogu_3.css?v=101r' });
const R = el('section', 'mada'); R.id = 'dogu'; { const M = mado(); if (M) { M.c.className = 'mado'; M.c.setAttribute('aria-hidden', 'true'); R.append(M.c); } } R.setAttribute('aria-label', 'こびっと'); D.body.insertBefore(R, $('#walk') || null);
const SI = el('i', 'sen ima', R);
/* 景色の中の、その子の頭の上。指している一人の名（yubi）と、町の子の言葉（koe） */
const SO = el('div', '', null); SO.id = 'dogu-sora'; D.body.insertBefore(SO, R); SO.setAttribute('aria-hidden', 'true');
const SV = el('i', 'ito', SO);
const kotoba = c => { const e = el('div', 'kz ' + c, SO); el('i', '', e); el('p', '', e); return e; }, YU = kotoba('yubi'), KZ = [0, 1, 2].map(() => ({ e: kotoba('hanashi'), id: null, t: 0 }));
/* 字の大きさは、替わった時に一度だけ測って覚える。所は計算で出す（毎こま測らない） */
const hakaruJi = e => { const p = e.lastChild; e.w = p.offsetWidth; e.h = p.offsetHeight; }, utsuse = (e, x, y) => { x = round(x * 2) / 2; y = round(y * 2) / 2; if (e.x !== x || e.y !== y) { e.x = x; e.y = y; e.style.transform = `translate3d(${x}px,${y}px,0)`; } }, jiHako = (e, x, y, l, h) => { const a = SP ? 8 : 10, L = l ? x - a - e.w : x + a, b = y - h + (SP ? 18.6 : 24); return { left: L, right: L + e.w, top: b - e.h, bottom: b }; };
/* ---------- 町のこびっと（mure_3.js?v=101r）との受け渡し ---------- */
const MU = () => S.mure || null, kan = () => S.kan ||= { moto: window.__place?.guide || 'ame', tasu: [], issho: [] }, na = k => KAN[k]?.na || { gt: 'ギター', vc: 'チェロ' }[k] || '', per = id => id == null ? null : MU()?.P?.find(p => p.id === id);
/* 目の位置と、世界の一点の、画面の中の所 */
function me() { const N = S.api?.nodes?.(), s = S.api?.state?.(); if (!N || !s) return null; const a = N[s.n]?.p; if (!a) return null; const q = S.tr && !S.tr.jump && N[S.seq?.hito?.[S.tr.j]]?.p; return q && s.body === 'hito' ? a.map((v, i) => v + (q[i] - v) * S.tr.k) : a; }
function utsu(p, E = me()) { if (!E || !p) return null; const a = innerWidth / innerHeight, ty = tan(a > 1 ? .52 : .62), cy = cos(S.yaw), sy = sin(S.yaw), cp = cos(S.pitch), sp = sin(S.pitch), d = p.slice(0, 3).map((v, i) => v - E[i]), f = -sy * cp * d[0] + cy * cp * d[1] + sp * d[2]; if (f < .2) return null; return { x: ((cy * d[0] + sy * d[1]) / f / ty / a + 1) / 2 * innerWidth, y: (1 - (sy * sp * d[0] - cy * sp * d[1] + cp * d[2]) / f / ty) / 2 * innerHeight, m: innerHeight / 2 / f / ty }; }   // m＝その距離での 1 m の画素
const chikaku = () => MU()?.chikaku?.() || [], TAKE = .43, mieru = () => { const L = chikaku(), s = new Set(L.map(q => q.id)); return MU()?.araware?.() < 1 ? L : L.concat(saki_([], 99).filter(q => q.d < 14 && !s.has(q.id))); };
/* 席があいている時は、もう少し先（15 m まで）の、画面にいる子も */
function saki_(L, n) { const M = MU(), E = me(), s = new Set(L.map(q => q.k)); if (!M?.P || !E || s.size >= n) return L; const A = []; for (const p of M.P) if (!p.tomo && p.p && p.de > 7 && p.de < 15) { const q = utsu([p.p[0], p.p[1], p.p[2] + se(p)], E); if (q && q.x > 12 && q.x < innerWidth - 12 && q.y > 60 && q.y < innerHeight * .9) A.push({ id: p.id, k: p.n, d: p.de, x: q.x, y: q.y, u: 1 }); } return [...L, ...A.sort((a, b) => a.d - b.d)]; }
const se = p => p.o?.d ? TAKA(p.o.d) * p.o.u * (1 - .3 * (p.o.su || 0)) : TAKE;
function doko(id) { if (id === 'moto') { const c = S.api?.ao?.()?.s?.scr; return c ? { x: (c.x + 1) / 2 * innerWidth, y: (1 - c.y1) / 2 * innerHeight, h: (c.y1 - c.y0) / 2 * innerHeight } : null; } const p = per(id), h = p?.p && se(p), q = p?.p && utsu([p.p[0], p.p[1], p.p[2] + h]); return q ? { x: q.x, y: q.y, h: q.m * h, d: p.de, p: p.p } : null; }
const fuku = q => q?.c ?? per(q?.id)?.c ?? null;
/* ---------- 札 ---------- */
let SP = false, G = {}, MOTO = false; const HID = () => [MOTO && IMA, ...TASU].filter(Boolean), MIG = () => [!MOTO && IMA, ...CHI].filter(Boolean); const hakaru = () => { SP = innerWidth <= 760 || innerHeight <= 520; const W = innerWidth; const n_ = () => HID().length, m = i => W > 600 ? max(3, 6 - i) : i < 2 ? 3 : i < 3 ? 2 : 1, h = W < 1180; G = SP ? { x: 8, get a() { return [90, 90, 92, 64, 56][n_()] * (W > 600 ? 1.15 : 1); }, g: 12, w: i => min(100, (W - 82 - G.a * i) / max(m(i), MOTO ? 1 : 2)), k: 70, c: 54, m } : W >= 1280 ? { x: 84, a: 136, g: 34, w: () => 124, k: 120, c: 80, m: i => i < 3 ? 6 - i : 3 } : /* 761〜1279：右は名と距離だけ（一人 128px）。左は、一言が並ぶなら 136px、並ばないなら一言をしまって詰める */
    { x: 84, W_: W - 284, get a() { const i = n_(), F = this.W_; return 136 * i + 34 + 256 <= F ? 136 : (F - 280) / i >= 100 ? min(112, (F - 280) / i) : max(92, min(112, (F - 152) / i)); }, get g() { return this.a < 130 ? 24 : 34; }, w: () => 128, k: 120, c: 80, m: i => max(1, min(i < 3 ? 6 - i : 3, Math.floor((G.W_ - G.a * i - G.g) / 128))) }; G.b = ch => SP ? ch ? G.w(n_()) : G.a : W >= 1280 ? 130 : ch ? 128 : min(130, G.a); R.classList.toggle('sp', SP); R.classList.toggle('semai', !SP && W < 1280); };
/* 触れた時の一行。いま見えている物のことだけを言う。案内は、その場所の言葉があれば、それを */
const HITO = k => { const i = S.api?.ao?.()?.gi?.(), m = window.__place?.michi?.[i ?? 0]; return m?.k === k && m.m && (k !== 'akari' || S.mukashi?.()) ? m.t.join('') : KAN[k]?.hito || ''; };
const FU = new Set(); let YUBI = null;
function fuda(s, q) {   // q＝{ id, k, c, d }
  const b = el('button', 'fu', R, { type: 'button' }), f = { b, iri: now(), ...q, s: '', x: null, px: null, tx: 0, ji: el('b', '', b) }; FU.add(f); jotai(f, s); kaku(f);
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && now() - mt < 160) sasu(f); });   // 札の方が動いて来た時は、指したことにしない
  b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hanasu(f); }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) sasu(f); }); b.addEventListener('blur', () => hanasu(f)); return f;
}
function jotai(f, s) { f.s = s; f.b.dataset.s = s; const K = KAN[f.k] || {}, on = s === 'tasu'; f.b.style.setProperty('--i', K.iro || '#e3bf80'); f.ji.textContent = K.na || ''; f.b.setAttribute('aria-label', `${K.na}（${K.mi}）。${K.kan}`); f.b.setAttribute('aria-pressed', on); }
/* ---------- 顔の同期：下の顔は、町にいる本人の、いま。体の行列（o.M）をそのまま読み、立っている所と体の大きさだけ、札に合わせる ----------
   変わった顔だけ描く。一こまに二人まで。町のこまが遅れたら、顔のほうを休む */
const karada = id => { const M = MU(), I = M?.ima?.(id); if (I) return { I, yaw: I.yaw, v: I.v, p: I.p, mi: I.mieru, de: I.de, a: I.a, ta: I.tt, mitsuketa: I.mitsuketa }; if (id === 'moto') { const a = S.api?.ao?.(), h = a?.hito?.(), o = h?.o || a?.karada?.(); return o?.M && h ? { o, yaw: o.yaw, v: h.v, p: [h.x, h.y, h.z], mi: true, de: 1, a: o.a, ta: o.ta } : null; } const p = per(id); return p?.o?.M && p.p ? { o: p.o, yaw: p.yaw, v: p.v || 0, p: p.p, mi: p.mi, de: p.de, kari: 1, a: p.o.a, ta: p.o.ta, mitsuketa: p.mitsuketa } : null; };
const MM = new Float32Array(96); function utsusu(o, y) {   /* MM＝Ry(y)・(立ち位置の行列の逆)・o.M。mure・kobit とおなじ、行ごとの 3x4 */
  const a = cos(o.yaw), b = sin(o.yaw), c = cos(y), d = sin(y), u = 1 / o.u, e = (c * a + d * b) * u, f = (d * a - c * b) * u, M = o.M, n = min(96, M.length); MM.fill(0, n); for (let i = 0; i < n; i += 12) for (let j = 0; j < 4; j++) { const x = M[i + j] - (j === 3 ? o.x : 0), z = M[i + 8 + j] - (j === 3 ? o.z : 0); MM[i + j] = e * x + f * z; MM[i + 4 + j] = (M[i + 4 + j] - (j === 3 ? o.y : 0)) * u; MM[i + 8 + j] = -f * x + e * z; } return MM; }
let kT_ = 0, oso = 0, yasu = 0, kotoN = null, dT_ = 0; const ME = { hakken: 1.34, odoroki: 1.42, mitemite: 1.2, yorokobu: 1.15 };
/* 毎こま：ことばを読み、顔を一枚に描く。ふだんは 30 こま、見つけた時・席が動く時は 60 こま。町が遅れたら、顔を休む */
function mawasu(t) {
  requestAnimationFrame(mawasu); const dt = min(90, t - kT_); kT_ = t; if (D.hidden || S.rest || HIRA || !FU.size && !OCHI.size) return; oso += ((dt > 21 ? 1 : 0) - oso) * .08; const L = S.koto; if (L?.length && L[L.length - 1] !== kotoN) { kotoN = L[L.length - 1]; kotoYomu(); }
  for (const f of FU) mitaka(f); const ma = dt > 21 && oso > .12 ? 110 : t < HON.haya ? 0 : RM ? 380 : oso > .06 ? 60 : 28; if (t - yasu < ma) return; const d = min(.12, (t - yasu) / 1000); yasu = t; egaku(t, d);
}
const mitaka = f => { const q = f.id != null && karada(f.id)?.mitsuketa; if (!q || q.t === f.mk) return; f.mk = q.t; if (now() - q.t < 900) { f.hi = now() + 1100; HON.haya = now() + 700; } };   /* 町で何かを見つけたら、下の顔も目を見ひらく */
/* その子の、いまの骨を f.M_ に。町にまだいない子は、ここで立たせる */
function hone(f, t, dt) {
  const B = karada(f.id ?? -1), M_ = f.M_ ||= new Float32Array(96), T = KATA[f.k]?.T, E = me(); if (!T) return false; if (B && !B.I && B.kari && !B.mi && dt) { const o = B.o; o.yaw = B.yaw; o.x = o.y = o.z = 0; for (let k = dt; k > .001; k -= .05) o.step(min(.05, k), B.v); }
  let r = B ? E && B.p ? wrap(B.yaw - atan2(E[0] - B.p[0], -(E[1] - B.p[1]))) : .3 : .3; if (abs(r) > 2.5 && f.gawa) r = abs(r) * f.gawa; else f.gawa = r < 0 ? -1 : 1; r = max(-1.32, min(1.32, r * .82 + .16)); f.vy = f.vy == null || !dt ? f.vy ?? r : f.vy + (r - f.vy) * min(1, dt * 8);   /* うしろ向きの時も、横顔までで止める。だれかが分かるように */
  if (!B) { const o = T.o, a = f.ac && t < f.ac.o ? f.ac.a : 'tatsu'; o.a = a; o.look = 0; o.yaw = f.vy; o.step(max(.001, dt), 0); M_.fill(0); M_.set(o.M.subarray(0, min(96, o.M.length))); } else if (B.I) { if (!MU().karada(f.id, M_, f.vy)) return false; } else M_.set(utsusu(B.o, f.vy));
  if (!f.mb) f.mb = t + 900 + 3200 * Math.random(); let m = B && ME[B.a] && B.ta < 1.5 ? ME[B.a] : t < f.hi ? 1.34 : 1; if (t > f.mb) { m = 0; if (t > f.mb + 120) { f.mb = t + (Math.random() < .16 ? 180 : 2200 + 3600 * Math.random()); m = 1; } } f.me = m; yaji(f, B, E); return true;
}
function egaku(t, dt) {
  const M = mado(); if (!M) return; const { g, c } = M, px = PX(), k0 = SP ? 74 : 120, W = innerWidth, H = round(k0 * 1.42), w = round(W * px), h = round(H * px); if (HON.w !== w || HON.h !== h) { HON.w = w; HON.h = h; c.width = w; c.height = h; c.style.width = W + 'px'; c.style.height = H + 'px'; } else if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const y1 = 1 - Math.exp(-dt * 13), kie = R.classList.contains('mada'), L = [...FU, ...OCHI]; let ugo = false;
  for (const f of L) { if (f.x == null || !KATA[f.k]?.T) continue; const ch = f.s === 'chika', wi = G.b(ch), kx = f.x + wi / 2, ks = (ch ? SP ? 57 : 80 : k0) * parseFloat(f.b.style.getPropertyValue('--s') || 1) * (f.b.classList.contains('sasi') ? 1.05 : 1) * (f.b.matches(':active') || f.b.classList.contains('osi') ? .94 : 1), al = kie ? 0 : 1, to = f.ochi ? 0 : 1;
    if (f.gx == null) { f.gx = kx; f.gs = ks; f.gy = RM ? to : 0; f.ga = al; } if (RM) { f.gx = kx; f.gs = ks; f.gy = to; f.ga = al; } else { f.gx += (kx - f.gx) * y1; f.gs += (ks - f.gs) * min(1, y1 * 1.3); f.gy += (to - f.gy) * y1; f.ga += (al - f.ga) * y1; if (abs(kx - f.gx) > .6 || abs(to - f.gy) > .02 || abs(al - f.ga) > .03 || abs(ks - f.gs) > .5) ugo = true; }
    if (f.ochi && f.gy < .03) { OCHI.delete(f); continue; } if (f.ga < .02 || !hone(f, t, dt)) continue; const gr = f.gs / 22 * px; hitori(M, KATA[f.k].T, f.c, f.M_, f.me, w, h, f.gx * px, -(1 - f.gy) * 22 * gr, gr, f.ga); }
  if (ugo) HON.haya = t + 60;
}
/* 画面の外にいる子は、顔のわきの小さな矢じりで、いる方を指す */
function yaji(f, B, E) { let s = ''; if (f.id !== 'moto' && E && B?.p) { const q = utsu([B.p[0], B.p[1], B.p[2] + .2], E); if (!q || q.x < -8 || q.x > innerWidth + 8) s = wrap(S.yaw - atan2(-(B.p[0] - E[0]), B.p[1] - E[1])) < 0 ? 'hidari' : 'migi'; } if (f.ya !== s) { f.ya = s; if (s) f.b.dataset.ya = s; else delete f.b.dataset.ya; } }
const obi = r => r.bottom - LH() - (SP ? 74 : 120) - 18, LH = () => SP ? 26 : 34;   // 帯の上の端／顔の下の、名の高さ
/* 顔。町にまだいない子だけ、ここで動かす */
const PX = () => min(2.5, devicePixelRatio || 1); async function kaku(f) { try { await kata(f.k); } catch (e) { console.warn('dogu', e); } }
function ugoku(f, a, s = 1.5) { f.ac = { a, o: now() + s * 1000 }; }
/* ---------- ならべる：左に、世界が重なっている子（大きく、名つき、線の上）。右に、触れられる子（小さく） ---------- */
let IMA = null, TASU = [], CHI = [];
function oku(f, x, s = 1) { if (f.x !== x) { f.px = f.x; f.x = x; f.tx = now(); f.b.style.setProperty('--ox', x + 'px'); } f.b.style.setProperty('--s', s); }
function naraberu() { yogore(); const H = HID(), n = H.length, w = G.w(n); let x = G.x; for (const f of H) { oku(f, x); x += G.a; } SI.style.setProperty('--ox', G.x + 'px'); SI.style.width = max(0, x - G.x - (SP ? 6 : 8)) + 'px'; SI.style.opacity = n ? 1 : 0; if (n) x += G.g; R.style.setProperty('--wc', w + 'px'); R.style.setProperty('--wa', G.b() + 'px'); let i = 0; if (IMA && !MOTO) oku(IMA, x + i++ * w, 1); for (const f of CHI) { if (f) oku(f, x + i * w, max(.74, 1.04 - .05 * (f.d || 0))); i++; } R.style.setProperty('--mx', (SP ? innerWidth - 70 : x + i * w + 6) + 'px'); D.documentElement.classList.toggle('dogu-moto', MOTO); }
const kesu = f => { if (!f || !FU.has(f)) return; yogore(); FU.delete(f); if (f.gx != null) { f.ochi = 1; OCHI.add(f); } if (YUBI?.f === f) hanasu(f); f.b.classList.add('kie'); f.b.tabIndex = -1; f.b.setAttribute('aria-hidden', 'true'); setTimeout(() => f.b.remove(), 420); };
/* いまの案内と、足した子を、S.kan に合わせる */
const ISSHO = () => MU()?.issho?.()?.filter(q => q.id !== 'moto' && q.jo !== 'wakareru' && KAN[q.k]);
function awaseru() {
  const K = kan(), IS = ISSHO(); let k_ = false; if (IS && (IS.length !== K.tasu.length || IS.some((q, i) => q.k !== K.tasu[i]))) K.tasu = IS.map(q => q.k); { const n = MOTO && K.moto ? [K.moto, ...K.tasu] : [...K.tasu]; if (K.issho?.length !== n.length || n.some((k, i) => k !== K.issho[i])) K.issho = n; }
  if (K.moto && (!IMA || IMA.k !== K.moto)) { const o = IMA; IMA = fuda(MOTO ? 'tasu' : 'chika', { id: 'moto', k: K.moto, c: null }); if (o) { kesu(o); ugoku(IMA, 'tefuri', 1.3); if (MOTO) hitokoto(IMA); } k_ = true; }   /* 道のくぎりで、案内が替わる。世界が重なっていれば、つぎの子の世界へ */
  for (const f of [...TASU]) if (!K.tasu.includes(f.k)) { TASU.splice(TASU.indexOf(f), 1); kesu(f); k_ = true; } for (const k of K.tasu) if (!TASU.some(f => f.k === k)) { const q = IS?.find(q => q.k === k) || chikaku().find(q => q.k === k) || (MU()?.P || []).map((p, i) => ({ id: p.id ?? i, k: p.n, c: p.c })).find(p => p.k === k); TASU.push(fuda('tasu', { id: q?.id ?? null, k, c: q ? fuku(q) : null })); k_ = true; } if (k_) naraberu();
}
/* 近くの子：種類ごとに一人。いる間は席を動かさない。いれかわりは一度に一人、指が近い時は待つ */
let tI = 0, tW = 0, te = 0, mou = null, mt = 0; const tomaru = () => now() < te || !!mou && mou.y > innerHeight - (SP ? 150 : 215) && mou.x < G.x + G.a * HID().length + G.g + G.w(HID().length) * (CHI.length + 1) + 60;
const KAERI = {};
function chika() {
  if (!MU() || HAJI && !R.classList.contains('chi')) return; const t = now(), K = kan(), no = new Set([K.moto, ...K.tasu]), L = [], mi = new Set(), m = max(1, G.m(HID().length) - (MOTO ? 0 : 1)); for (const q of saki_(chikaku(), m + no.size)) if (KAN[q.k] && !no.has(q.k) && !(t - KAERI[q.k] < 12000) && !mi.has(q.k) && (q.u ?? 1) > .35) { mi.add(q.k); L.push(q); }
  let k_ = false; if (CHI.length !== m) { while (CHI.length > m) { kesu(CHI.pop()); } while (CHI.length < m) CHI.push(null); k_ = true; }
  for (const f of CHI) if (f) { const q = L.find(q => q.id === f.id) || L.find(q => q.k === f.k); if (q) { if (q.id !== f.id && t - (f.at || 0) > 700) { f.id = q.id; f.c = fuku(q); kaku(f); } if (q.id === f.id) { f.at = t; f.d = q.d; } } }
  CHI.forEach((f, i) => { if (f && no.has(f.k)) { kesu(f); CHI[i] = null; k_ = true; } }); if (!tomaru() && t - tI > 650) {
    let i = CHI.findIndex(f => f && t - f.at > 3500); if (i >= 0) { kesu(CHI[i]); CHI[i] = null; k_ = true; }
    const yo = L.filter(q => !CHI.some(f => f && f.k === q.k)); i = CHI.indexOf(null); if (i >= 0 && !yo.length) { const j = CHI.findIndex((f, n) => n > i && f); if (j > 0) { CHI[i] = CHI[j]; CHI[j] = null; k_ = true; tI = t; } } else if (i >= 0) { const q = yo[0]; CHI[i] = fuda('chika', { id: q.id, k: q.k, c: fuku(q), d: q.d, at: t }); k_ = true; tI = CHI.includes(null) && t - T0 < 9000 ? t - 520 : t; }
    else if (yo[0]) { const w = CHI.reduce((a, f, n) => f.d > CHI[a].d ? n : a, 0); if (CHI[w].d > yo[0].d + 2.5 && t - CHI[w].iri > 9000) { kesu(CHI[w]); const q = yo[0]; CHI[w] = fuda('chika', { id: q.id, k: q.k, c: fuku(q), d: q.d, at: t }); k_ = true; tI = t; } }
    if (!k_ && t - Math.max(tI, tW) > 12000) for (let i = 0; i + 1 < CHI.length; i++) if (CHI[i] && CHI[i + 1] && CHI[i].d > CHI[i + 1].d + 3) {   // 近い順は、大きくちがう時だけ、ゆっくり直す
      [CHI[i], CHI[i + 1]] = [CHI[i + 1], CHI[i]]; k_ = true; tI = tW = t; break; }
  } if (k_) naraberu();
}
/* ---------- 指す：景色の中のその子に、同じ印・細い線・名前 ---------- */
let yT = 0; function sasu(f, ms = 0) { clearTimeout(yT); yT = 0; if (YUBI?.f !== f) { YUBI?.f?.b.classList.remove('sasi'); YUBI = { f, id: f.id }; const K = KAN[f.k] || {}; YU.style.setProperty('--i', K.iro); YU.lastChild.replaceChildren(el('b', '', null, { textContent: K.na || '' })); hakaruJi(YU); LX = null; kasaY = 0; f.b.classList.add('sasi'); D.documentElement.classList.add('dogu-yubi'); rAF(); } if (ms) yT = setTimeout(() => hanasu(f), ms); }
function hanasu(f) { if (YUBI?.f !== f) return; clearTimeout(yT); yT = 0; f.b.classList.remove('sasi'); YUBI = null; YU.classList.remove('on'); SV.classList.remove('on'); D.documentElement.classList.remove('dogu-yubi'); }
/* ---------- 触れる・もう一度触れる ---------- */
const HI = $('#hint'), wakatta = () => { HI?.classList.add('off'); }, RAN = {};
/* 押した所の子。いまの世界に入っていれば出る、いなければ入る。続けざまの二度押しは、一度と数える */
function fureru(f) { if (!f || now() - (RAN[f.k] || -1e9) < 700) return; RAN[f.k] = now(); tojiru(); wakatta(); sasoiKie(); if (f === IMA) return annai(!MOTO); TASU.includes(f) ? hazusu(f) : tasu(f); }
function annai(v) { if (!IMA || MOTO === v) return; MOTO = v; jotai(IMA, v ? 'tasu' : 'chika'); awaseru(); naraberu(); S.api?.ao?.()?.greet?.(); ugoku(IMA, 'tefuri', 1.4); v ? (HAJIME = false, hitokoto(IMA)) : kasaKie(); }
function tasu(f) { const K = kan(), M = MU(); if (!M?.sasou || K.tasu.includes(f.k) || K.moto === f.k) return; K.saki = null; let r = null; try { M.okita?.('sawaru', f.id); M.mitsukeru?.(f.id); r = M.sasou(f.id); } catch (e) { console.warn(e); } if (!r?.ok) { ugoku(f, 'tefuri', 1.4); return; }
  const g = r.kaeru != null && TASU.find(o => o.id === r.kaeru); if (g) { KAERI[g.k] = now(); TASU.splice(TASU.indexOf(g), 1); kesu(g); } HAJIME = false; const i = CHI.indexOf(f); if (i >= 0) { CHI.splice(i, 1); CHI.push(null); } TASU.push(f); jotai(f, 'tasu'); awaseru(); f.b.classList.add('kita'); setTimeout(() => f.b.classList.remove('kita'), 700); kaku(f).then(() => ugoku(f, 'tefuri', 1.6)); naraberu(); hanasu(f); hitokoto(f); tI = now(); }
function hazusu(f) { KAERI[f.k] = now(); kasaKie(); try { MU()?.okita?.('hazusu', f.id); MU()?.wakareru?.(f.id); } catch (e) { console.warn(e); } const i = TASU.indexOf(f); if (i >= 0) TASU.splice(i, 1); const m = CHI.length || 1; f.d = per(f.id)?.de; jotai(f, 'chika'); f.at = now() + 6000; f.iri = now(); CHI = [f, ...CHI.filter(Boolean)]; while (CHI.length > m) kesu(CHI.pop()); while (CHI.length < m) CHI.push(null); hanasu(f); awaseru(); ugoku(f, 'tefuri', 1.8); naraberu(); tI = now() + 1500; }   /* 帰る子の顔は、右の先頭に残る。触れれば、すぐもどる */
/* 触れた子の、名と一行。景色の上のほうに、しばらくだけ */
let KS = null, ksT = 0; const kasa = c => { KS?.remove(); clearTimeout(ksT); return KS = el('p', 'hajime kasa ' + c, SO); }, dasu = (p, ms) => { D.documentElement.classList.add('dogu-moji'); void p.offsetWidth; p.classList.add('on'); yogore(); ksT = setTimeout(kasaKie, ms); };
function hitokoto(f) { const K = KAN[f.k], p = kasa(''); p.style.setProperty('--i', K.iro); el('b', '', p, { textContent: K.na }); const s = el('span', '', p); for (const t of HITO(f.k).split(/(?<=、)/)) el('i', '', s, { textContent: t }); zT = now() + 9000; dasu(p, 4600); }
/* 二人そろった時だけ見える物が、はじめて見えた時に、その名を（一組につき一度） */
const KM_ = new Set(); function kumiYomu() { const L = kan().kumi; if (!L?.length || KS) return; const q = L.find(q => q.v > .35 && !KM_.has(q.id)), K = q && KANJI.KUMI?.[q.id]; if (!K) return; KM_.add(q.id); const p = kasa('kumi'); p.style.setProperty('--i', KAN[q.a]?.iro); p.style.setProperty('--i2', KAN[q.b]?.iro); el('b', '', p, { textContent: `${na(q.a)}と${na(q.b)}` }); el('span', '', p, { textContent: K.na }); dasu(p, 4200); }
function kasaKie() { const p = KS; if (!p) return; KS = null; yogore(); clearTimeout(ksT); p.classList.remove('on'); D.documentElement.classList.remove('dogu-moji'); setTimeout(() => p.remove(), 500); }
/* ---------- はじめの一手 ----------
   近くの一人が、自分の足もとだけ、自分の世界をひらいて、手をふって呼ぶ。字は出さない。一度だれかに触れたら、もう出さない */
let HAJIME = true, SA = null, sT = 0; const KIWA = ['hachi', 'megane', 'toki', 'ame', 'aoi', 'inu', 'koumori', 'kinoko', 'kame', 'kaeru', 'akari', 'kaze', 'koke'], YOBI = { n: 0, t: 0 };
function sasou() {
  if (!HAJIME || HAJI || HIRA || SA || KS || YUBI || YOBI.n > 7 || S.tr || now() - YOBI.t < (YOBI.n ? 3200 : 500)) return; const L = CHI.filter(f => { if (!f || f.id == null || f.d > 13 || f.k === YOBI.k) return false; const q = doko(f.id); return q && q.p && q.x > innerWidth * .08 && q.x < innerWidth * .92 && q.y > innerHeight * .2 && q.y < innerHeight - (SP ? 230 : 250); }); if (!L.length) return;
  const g = k => { const i = KIWA.indexOf(k); return i < 0 ? 99 : i; }, f = L.sort((a, b) => g(a.k) - g(b.k) || a.d - b.d)[0]; SA = f; YOBI.k = f.k; YOBI.n++; if (KIWA.includes(f.k)) kan().saki = { k: f.k, p: [...per(f.id).p], r: 3.4 }; f.b.classList.add('sasou'); ugoku(f, 'yobu', 2.2); { const p = per(f.id), e = me(); if (p && e) p.yotei = { act: 'yobu', t: 5, v: 0, muki: [e[0], e[1]] }; } clearTimeout(sT); sT = setTimeout(sasoiKie, 6400);
}
function sasoiKie() { const f = SA; if (!f) return; SA = null; clearTimeout(sT); YOBI.t = now(); if (kan().saki?.r === 3.4) kan().saki = null; f.b.classList.remove('sasou'); }
const CAM = window.__cam || ''; if (CAM) { const b = el('button', '', D.body, { type: 'button', id: 'cam', innerHTML: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 10h6l2-3h6l2 3h6v15H5z"/><circle cx="16" cy="17" r="4.6"/></svg>' }); b.setAttribute('aria-label', 'こびっとと写真をとる'); b.onclick = () => { location.href = CAM + '?k=' + (HID().length ? HID() : [IMA]).filter(Boolean).map(f => f.k).join(','); }; }
const kire = (e, s) => e.replaceChildren(...(L => { const m = s => s.replace(/[、。！？…「」 　]/g, '').length; if (L.length > 1 && m(L.at(-1)) < 3 && L.at(-2).length < 12) L.push(L.splice(-2).join('')); return L; })(s.split(/(?<=[。、！？][ 　]?)(?![ 　。、！？」])/)).map(t => el('span', '', null, { textContent: t })));
/* ---------- 景色の中の言葉：頭の上に、細い線と字。いっしょに歩いている子が、時どき一言だけ ---------- */
const mita = new WeakSet(), MACHI = []; let zT = 0; let HA = [], HK = [], H1 = 0, H2 = 0; function yogore() { H1 = 0; H2 = now() + 480; }
const hako = () => { const t = now(); if (t < H1) return HA; H1 = t < H2 ? H2 : 1e15; const q = s => [...D.querySelectorAll(s)].map(e => e.getBoundingClientRect()).filter(r => r.width > 9); HK = q('#koto.on p'); if (HK.length) H1 = t + 200; HA = HK.concat(q('.kasa.on>*,#hint:not(.off),#fr:not([hidden]),header h1,#walk,#koko')); for (const f of FU) { f.r = f.b.getBoundingClientRect(); HA.push(f.r); } { const f = [...FU].find(f => f.r); if (f) HA.push({ left: 0, right: innerWidth, top: obi(f.r), bottom: innerHeight }); } return HA; }, shikaku = f => { hako(); return f.r || (f.r = f.b.getBoundingClientRect()); }, ataru = (a, L) => L.some(b => a.left < b.right + 6 && a.right > b.left - 6 && a.top < b.bottom + 4 && a.bottom > b.top - 4);
{ const O = new MutationObserver(yogore); for (const s of ['#koto', '#hint', '#fr', '#walk']) { const e = $(s); if (e) O.observe(e, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true, characterData: true, subtree: s === '#koto' || s === '#hint' }); } addEventListener('resize', yogore); }
function kotoYomu() {
  const L = S.koto, t = now(); if (Array.isArray(L)) for (let i = L.length - 1; i >= 0 && i > L.length - 40; i--) { const q = L[i]; if (!q || mita.has(q)) break; mita.add(q); if (q.ji && t - (q.at || t) < 5000) MACHI.push({ q, t }); }
  for (let i = MACHI.length - 1; i >= 0; i--) if (HAJI || t - MACHI[i].t > 3600) MACHI.splice(i, 1); if (!MACHI.length || t < zT || KS) return; for (let i = 0; i < MACHI.length; i++) { const { q } = MACHI[i], moto = q.id === 'moto'; if (moto ? !MOTO : !TASU.some(f => f.id === q.id)) continue; const I = MU()?.ima?.(q.id); if (I?.mieru && I.x != null && hanasaseru(q, { id: q.id, k: I.k, x: I.x, y: I.y })) { MACHI.length = 0; zT = t + 14000; return; } }
}
function hanasaseru(q, c) { const t = now(); if (YUBI || KZ.some(z => z.id != null) || $('#koto.on')) return false; const z = KZ.find(z => z.id == null); if (!z) return false; const g = doko(q.id) || c; if (g.x == null) return false; if (z.ji !== q.ji || z.no !== q.id) { z.no = q.id; z.ji = q.ji; kire(z.e.lastChild, q.ji); z.e.lastChild.prepend(el('b', '', null, { textContent: na(q.k || c.k) })); hakaruJi(z.e); } const L = hako().concat(KZ.filter(o => o.id != null).map(o => o.r)); let ok = false; for (const m of g.x > innerWidth * .6 ? ['l', ''] : ['', 'l']) { const r = jiHako(z.e, g.x, g.y, m, SP ? 32 : 40); if (r.left > 8 && r.right < innerWidth - 8 && r.top > 70 && !ataru(r, L)) { ok = true; z.l = m; z.r = r; z.e.className = 'kz hanashi ' + m; z.e.style.setProperty('--i', KAN[q.k || c.k]?.iro || '#fffdf4'); utsuse(z.e, g.x, g.y); break; } } if (!ok) return false; z.wa = q.wa; z.id = q.id; z.t0 = t; z.t = t + 2400 + q.ji.length * 120; void z.e.offsetWidth; z.e.classList.add('on'); rAF(); return true; }
/* ---------- 毎こま：指している線と、言葉の所 ---------- */
let RA = 0, kasaT = 0, kasaY = 0, yuNa = false, LX = null, LY = 0; const rAF = () => { RA ||= requestAnimationFrame(koma); };
function koma() {
  RA = 0; let mada = false; const t = now(); if (YUBI) { mada = true; const f = YUBI.f, q = f.id == null ? null : doko(f.id), ok = q && q.x != null && q.x > 6 && q.x < innerWidth - 6 && q.y > 40 && q.y < innerHeight; YU.classList.toggle('on', !!ok); SV.classList.toggle('on', !!ok); if (ok && t - kasaY > 160) { kasaY = t; const h = SP ? 38 : 46, w = YU.w + 14; YU.l = q.x + w > innerWidth - 10; YU.classList.toggle('l', YU.l); hako(); const r = jiHako(YU, q.x, q.y, YU.l, h); yuNa = r.left < 6 || [...FU].some(o => o.r && ataru(r, [o.r])); YU.classList.toggle('na', yuNa); } if (ok) { utsuse(YU, q.x, q.y); const r = shikaku(f), k = f.s === 'chika' ? G.c : G.k, x_ = r.left + r.width / 2, y_ = r.bottom - LH() - k * .9; if (LX == null) { LX = x_; LY = y_; } else { LX += (x_ - LX) * .22; LY += (y_ - LY) * .22; } const X = q.x - LX, Y = q.y + (q.h || 60) * .55 - LY; SV.style.transform = `translate3d(${LX.toFixed(1)}px,${LY.toFixed(1)}px,0) rotate(${atan2(Y, X).toFixed(4)}rad) scaleX(${(hypot(X, Y) / 200).toFixed(3)})`; } }
  for (const z of KZ) if (z.id != null) { mada = true; const q = doko(z.id); if (t > z.t || !q || q.x == null || q.x < 4 || q.x > innerWidth - 4 || YUBI) { z.e.classList.remove('on'); z.id = null; continue; } utsuse(z.e, q.x, q.y); const r = z.r = jiHako(z.e, q.x, q.y, z.l, SP ? 32 : 40), dx = round(r.left < 10 ? 10 - r.left : r.right > innerWidth - 10 ? innerWidth - 10 - r.right : 0); r.left += dx; r.right += dx; if (z.dx !== dx) { z.dx = dx; z.e.lastChild.style.translate = dx ? dx + 'px' : ''; } }
  if (mada && t - kasaT > 160) { kasaT = t; const L = [...hako()], A = KZ.filter(z => z.id != null).sort((a, b) => a.t0 - b.t0); let ato = 1 - ($('#koto.on') ? 1 : 0); for (const z of A) { const r = z.r; if (ato-- <= 0 || ataru(r, L)) { z.e.classList.remove('on'); z.id = null; } else L.push(r); } }   // 歩くうちに字どうしが重なったら、あとの言葉が引く
  if (mada) rAF();
}
/* ---------- みんなから選ぶ：下の顔の列が、そのまま上へひらく。触れると閉じて、その子の世界へ。景色は後ろでぼけたまま ----------
   ひらく＝列の端の印か、列を上へなぞる。閉じる＝おなじ印・下へなぞる・何もない所・Esc。顔の画（kobit/kao.webp）は GA の順に 8 人ずつ */
const GA = 'ame konomi hachi inu koumori kaeru toki akari kaze megane mimi koke kinoko kame yuzu nae tane ishi fushi tsugi gen aoi gt vc fumi katari dote shigara noki niwa hata'.split(' ');   // 画の並び
/* 分けかた → [だれ, 何の子, 感じ方の一言（事実は kanji_3.js の kai・こびっと図鑑とおなじ）]。工学の五人は、いちばんうしろ */
const MINA = { 生きもの: [['hachi', 'ミツバチの子', '人には見えない/紫外線も見る'], ['koumori', 'コウモリの子', '声のはね返りで、/物の場所を知る'], ['inu', '犬の子', '足あとの匂いで、/行った向きを知る'], ['yuzu', 'ネコの子', '声だけで、/いる場所を思う'], ['kaeru', 'カエルの子', '動くものほど、/よく気づく'], ['megane', '鳥の目の子', '人には同じ色の/ちがいを見分ける'], ['kame', 'カメの子', '水の中の音を、/よく聞きとる'], ['mimi', '木の虫の子', '葉をつたわる、/ふるえをきく'], ['fushi', '木の節の長老', '枝から幹へ、/つたうふるえを知る'], ['nae', '草の芽の子', '葉が返す光で、/となりの葉を知る'], ['koke', '苔の子', '体の表面から、/水を吸う'], ['kinoko', 'キノコの子', '雨のあとの、/土のしめりを知る'], ['tane', 'タネの子', '石のすきまに、/光がとどくか見る'], ['konomi', '木の実の子', '影のふちで、/枝の高さを知る']],
  環境: [['ame', '雨の子', '水が流れて、/集まる所を見る'], ['kaze', '風の子', '葉のゆれで、/風の強さを知る'], ['akari', '明かりの子', '暗い所ほど、/色が見えにくい'], ['ishi', '石の子', '長く動かない、/石だけを見る']],
  時と記憶: [['toki', '時の子', '動くものは消え、/残る物が見える'], ['fumi', '古い本の子', '江戸の本の絵と、/いまの道を重ねる'], ['katari', '語り部の子', '町に伝わる話を、/糸でつなぐ'], ['tsugi', '道の案内の子', '人が歩いた跡が、/道になるのを見る'], ['gt', '拍をさがす子', '音と音の間に、/拍を見つける'], ['vc', '残る音の子', '鳴ったあとの、/響きを聞く']],
  計算機と工学: [['aoi', '計算機の子', '目からの距離を、/線にして測る'], ['gen', '大工の子', '屋根の重さが、/柱を通るのを見る'], ['dote', '土木の子', '雨が流れる、/道の傾きを見る'], ['shigara', '有機土木の子', '土のすきまの、/水と空気を見る'], ['noki', '建築の子', '軒の下の、/日ざしと雨を見る'], ['niwa', '造園の子', '枝が伸びる先と、/人の目の先を見る'], ['hata', '農業の子', '土に当たる、/日ざしの量を見る']] };
const MB = el('button', '', R, { type: 'button', id: 'mina', innerHTML: '<svg viewBox="0 0 40 30" aria-hidden="true"><g><path d="M8 3l5 5-5 5-5-5zM20 3l5 5-5 5-5-5zM32 3l5 5-5 5-5-5zM8 17l5 5-5 5-5-5zM20 17l5 5-5 5-5-5zM32 17l5 5-5 5-5-5z"/></g><path class="t k" d="M9 10l11 11 11-11"/><path class="t" d="M9 10l11 11 11-11"/></svg><b>みんな</b>' }); MB.setAttribute('aria-label', 'みんなの中から、こびっとを選ぶ'); MB.setAttribute('aria-expanded', 'false');
const ER = el('div'); ER.id = 'era'; ER.hidden = true; ER.setAttribute('role', 'dialog'); ER.setAttribute('aria-label', 'こびっとを選ぶ'); D.body.insertBefore(ER, R);
let HIRA = false, erT = 0; const narabe = () => { if (ER.firstChild) return; const L = el('div', 'retsu'); for (const g in MINA) { el('h2', '', L, { textContent: g }); for (const [k, na_, hi] of MINA[g]) { const K = KAN[k], i = GA.indexOf(k), b = el('button', 'ko', L, { type: 'button' }); b.dataset.k = k; b.setAttribute('aria-label', `${K.na}、${na_}。${hi.replace('/', '')}`); const c = el('i', '', b); c.style.backgroundImage = `url(${BASE}kobit/kao.webp)`; c.style.backgroundPosition = `${i % 8 / 7 * 100}% ${(i >> 3) / 3 * 100}%`; const s = el('span', '', b); el('b', '', s, { textContent: K.na }); el('em', '', s, { textContent: na_ }); for (const t of hi.split('/')) el('u', '', s, { textContent: t }); } } ER.append(L); };
function hiraku() { if (HIRA) return; HIRA = true; clearTimeout(erT); narabe(); sasoiKie(); kasaKie(); if (YUBI) hanasu(YUBI.f); const K = kan(), on = new Set([...(MOTO ? [K.moto] : []), ...K.tasu]); for (const b of ER.querySelectorAll('.ko')) b.setAttribute('aria-pressed', on.has(b.dataset.k)); ER.hidden = false; ER.scrollTop = 0; void ER.offsetWidth; D.documentElement.classList.add('dogu-era'); MB.setAttribute('aria-expanded', 'true'); MB.lastChild.textContent = '閉じる'; yogore(); }
function tojiru() { if (!HIRA) return; HIRA = false; D.documentElement.classList.remove('dogu-era'); MB.setAttribute('aria-expanded', 'false'); MB.lastChild.textContent = 'みんな'; if (ER.contains(D.activeElement)) MB.focus({ preventScroll: true }); HON.haya = now() + 500; yogore(); erT = setTimeout(() => { ER.hidden = true; }, 320); }
/* 選んだ子。この町の近くにいなければ、道のうしろから来る */
function erabu(k) { tojiru(); const K = kan(), f = K.moto === k ? IMA : TASU.find(f => f.k === k); if (f) return fureru(f); const t0 = now(), g = () => { if (!S.dogu.sasou(k) && !MU() && now() - t0 < 6000) setTimeout(g, 60); }; g(); }
MB.addEventListener('click', e => { e.stopPropagation(); HIRA ? tojiru() : hiraku(); });
ER.addEventListener('click', e => { const b = e.target.closest('.ko'); b ? erabu(b.dataset.k) : tojiru(); });
{ let y = null, s = 0; ER.addEventListener('touchstart', e => { y = e.touches[0].clientY; s = ER.scrollTop; }, { passive: true }); ER.addEventListener('touchend', e => { if (y != null && s < 2 && e.changedTouches[0].clientY - y > 70) tojiru(); y = null; }, { passive: true }); }
let na0 = null; R.addEventListener('pointerdown', e => { na0 = e.target.closest('.fu,#mina') ? { x: e.clientX, y: e.clientY } : null; }); addEventListener('pointermove', e => { if (na0 && na0.y - e.clientY > 26 && na0.y - e.clientY > abs(e.clientX - na0.x)) { na0 = null; if (!HIRA) { od = null; nazo = now(); hiraku(); } } }, { passive: true }); let nazo = -1e9; for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { na0 = null; if (now() - nazo < 1500) nazo = now(); });
R.addEventListener('click', e => { if (now() - nazo < 350) { nazo = -1e9; e.stopImmediatePropagation(); } }, true);
/* ---------- 手 ---------- */
let od = null; const saki = x => { const t = now(); for (const f of FU) if (f.s === 'chika' && f.px != null && t - f.tx < 380 && x > f.px && x < f.px + G.w(HID().length)) return f; return null; };   // 押そうとした瞬間に席が替わったら、前にそこにいた子
R.addEventListener('pointerdown', e => { const b = e.target.closest('.fu'); te = now() + 1600; if (!b) return; const f = [...FU].find(f => f.b === b); od = f?.s === 'chika' ? saki(e.clientX) || f : f; });
R.addEventListener('contextmenu', e => e.preventDefault());
R.addEventListener('click', e => { const b = e.target.closest('.fu'); if (!b || HAJI) return; const f = e.detail && od || [...FU].find(f => f.b === b); od = null; if (f && FU.has(f)) fureru(f); });
/* マウスが来てから、はじめて物が増える時だけ、ブラウザの下ごしらえで 50〜90ms 止まる。押した時に重ならないよう、来た時に、空の一つを足して済ませる */
const narashi = () => { const p = el('p', '', SO); setTimeout(() => p.remove(), 400); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (!mt) narashi(); mou = { x: e.clientX, y: e.clientY }; mt = now(); } }, { passive: true }); D.addEventListener('mouseleave', () => { mou = null; });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (HIRA) return tojiru(); if (MOTO) annai(false); for (const f of [...TASU]) hazusu(f); } });   /* 鍵盤なら Esc で、いつもの町へ */
for (const n of ['keydown', 'keyup']) R.addEventListener(n, e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });
/* 景色の中の、押した所にいる子（app_3.js の tap から）。体のどこに触れても */
function dare_(x, y) { const C = [...chikaku()]; for (const f of TASU) { const q = f.id != null && doko(f.id); if (q && q.x != null) C.push({ ...q, id: f.id, k: f.k }); } const m = doko('moto'); if (m) C.push({ ...m, id: 'moto' }); let b = null, bd = 1e9; if (MU()?.dare) { const q = MU().dare(x, y); if (q) { const p = utsu([q.p[0], q.p[1], q.p[2] + (q.h || TAKE)]), h = p ? p.m * (q.h || TAKE) : 0; if (p && abs(x - p.x) <= max(q.d < 25 ? 16 : 9, h * .45)) C.push({ ...q, x: p.x, y: p.y, h }); } } for (const q of C) { const h = q.h || 60, w = max(20, h * .32); if (q.x == null || abs(x - q.x) > w || y < q.y - 8 || y > q.y + max(h, 34) + 6) continue; const d = hypot(x - q.x, (y - q.y - h / 2) * .6); if (d < bd) { bd = d; b = q; } } return b; }
const oku_ = f => { if (f.x == null) oku(f, G.x + G.a * HID().length); return f; };
S.dogu = { na, kao, tap(x, y) { if (HAJI) return false; if (SA) { const q = doko(SA.id), f = SA, jika = MU()?.dare?.(x, y); if (q && !(jika && jika.id !== SA.id) && abs(x - q.x) < (SP ? 70 : 110) && y > q.y - 40 && y < q.y + (q.h || 40) + (SP ? 46 : 60)) { fureru(f); return true; } }
  const b = dare_(x, y); if (!b) return false; if (b.id === 'moto') { fureru(IMA); return true; } if (b.k === kan().moto && IMA) { MU()?.miburi?.(b.id, 'tefuri', 1.8); if (!MOTO) fureru(IMA); return true; }   /* 案内とおなじ種類の子：手をふり、案内の世界がひらく（世界はおなじ） */ let f = TASU.find(f => f.id === b.id || f.k === b.k) || CHI.find(f => f && f.id === b.id) || CHI.find(f => f && f.k === b.k); if (!f) { if (!KAN[b.k]) return false; f = fuda('chika', { id: b.id, k: b.k, c: fuku(b), d: b.d ?? 2, at: now() }); } if (f.s === 'chika' && f.id !== b.id) { f.id = b.id; f.c = fuku(b); kaku(f); } fureru(oku_(f)); return true; },
  /* HP の「この子と町を歩く」（?kobit=）から。町でいちばん近いその子が駆けてきて、その子の世界になる */
  sasou: k => { const K = kan(); if (!KAN[k] || HAJI) return false; if (K.moto === k) { annai(true); wakatta(); return true; } if (K.tasu.includes(k)) return true; const q = chikaku().find(q => q.k === k) || [MU()?.maneku?.(k)].filter(Boolean).map(p => ({ id: p.id, d: p.de }))[0]; if (!q) return false; const f = CHI.find(f => f?.k === k) || fuda('chika', { id: q.id, k, c: fuku(q), d: q.d, at: now() }); fureru(oku_(f)); return true; },
  get hiraite() { return HIRA; }, get shita() { return [...FU].filter(f => f.id != null).map(f => f.id); } };
/* マウスなら、触れられる子の上で指の形に */
{ let t = 0; $('#gl')?.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || HAJI || now() - t < 80) return; t = now(); e.target.classList.toggle('go', !!dare_(e.clientX, e.clientY)); }); }
/* ---------- はじまり：いつもの町に、いた子たちが、見えてくる。押せば飛ばせる ---------- */
let HAJI = true, T0 = now(), gen_ = false; const machi = (f, ms) => new Promise(r => { const t = now(), g = () => tobu || f() || now() - t > ms ? r() : setTimeout(g, 40); g(); }), neru = ms => machi(() => false, ms); let tobu = false;
const arawareru = ms => { const t = now(), g = () => { const k = tobu ? 1 : min(1, (now() - t) / ms); S.araware = k; if (k < 1) requestAnimationFrame(g); }; g(); }; setTimeout(() => { kan().toji = false; if (!(S.araware > 0)) S.araware = 1; }, 9000); kan().toji = true; kan().issho ||= []; requestAnimationFrame(mawasu);
D.documentElement.classList.add('dogu-mada'); const tobasu = e => { if (HAJI) { tobu = true; } }; for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, tobasu, { capture: true, passive: true });
(async () => {
  const s = RM ? .35 : .6; await new Promise(r => { let n = 0; const g = () => S.ready && S.api && css.sheet ? r() : n++ > 400 ? r() : setTimeout(g, 30); g(); }); hakaru(); T0 = now();
  const K = kan(), Q_ = new URLSearchParams(location.search), T = TOOL_KO[Q_.get('tool')], KB = Q_.get('kobit'), KK = KAN[KB] ? KB : Object.keys(KAN).find(k => na(k) === KB); kata(K.moto).catch(() => { }); awaseru(); naraberu(); R.classList.remove('mada'); await Promise.all([machi(() => MU(), 3500), neru(200 * s)]);
  K.toji = false; arawareru(1200 * s); R.classList.add('chi'); setInterval(() => { if (D.hidden || S.rest) return; if (S.koko && !gen_) annai(true); gen_ = !!S.koko; awaseru(); chika(); sasou(); kumiYomu(); kotoYomu(); if (SA && (S.tr || !CHI.includes(SA))) sasoiKie(); }, 180); await neru(700 * s); HAJI = false; D.documentElement.classList.remove('dogu-mada'); naraberu(); if (KK || T && T !== K.moto) S.dogu.sasou(KK || T); setTimeout(() => { new Image().src = BASE + 'kobit/kao.webp'; (window.requestIdleCallback || setTimeout)(narabe); }, 1500);
})();
let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { hakaru(); for (const f of FU) kaku(f); naraberu(); }, 120); });
