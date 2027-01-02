/* © mitsulab. かげふみ　日なたには出られないアカリを、影だけを歩いて、鳥居まで。太陽を動かすと、ほんとうの計算どおりに影が動く */
import { utsusu, jimenHe, TATSU, CAM } from './michi.js?v=0101s';
import { taiyo } from './taiyo.js?v=0101s';
import { Kage, kumu } from './kage.js?v=0101v';
import { Keshiki } from './keshiki.js?v=0101s';
import { Kobi } from './kobi.js?v=0101s';
import * as oto from './oto.js?v=0101s';
setTimeout(oto.junbi, 0);   // 音の用意は 0.2秒ほど画を止めるので、読みこみを待つ間に済ませる
const Q = new URLSearchParams(location.search), $ = i => document.getElementById(i), cv = $('ba'), koe = $('koe'), hiE = $('hi');
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), nap = ms => new Promise(r => setTimeout(r, ms)), yawa = t => t * t * (3 - 2 * t), toki = () => performance.now() / 1000;
/* 六つの面と、おわり。q=1月1日からの日数、a〜b=動かせる時刻、t=はじめの時刻、x,z=はじめの所、koto=はじめの一言、n=影で待っている仲間 */
export const MEN = [
  { q: 20, a: 7.8, b: 8.8, t: 8, x: .4, z: 2.2, koto: '影だけで、鳥居まで。', n: ['kinoko', .02, 3.2] },
  { q: 356, a: 8.9, b: 10.7, t: 9.7, x: .22, z: 2.66, koto: '影、うごかないかな。', yobu: 1, n: ['kaeru', -.4, 4.55] },
  { q: 35, a: 9.2, b: 10.8, t: 9.65, x: -.58, z: 2.46, koto: '影に、のれるかな。', n: ['inu', .1, 3.3] },
  { q: 20, a: 9.2, b: 11.8, t: 10.4, x: 1, z: 2.08, koto: 'つぎの影へ。', n: ['yuzu', -.5, 2.6] },
  { q: 356, a: 13, b: 14.2, t: 13.8, x: .26, z: 2.7, koto: 'だれか、歩いてる。', hito: 1, n: ['mimi', -.35, 3.72] },
  { q: 35, a: 10.4, b: 12.4, t: 11.4, x: .7, z: 2.06, koto: '雲が、くる。', kumo: 1, n: ['ame', -.42, 4] },
  { q: 356, a: 8.2, b: 15.6, t: 14.9, x: -.02, z: 2.9, owari: 1 },
];
/* 二回目・三回目は、日と、仲間と、待っている所が替わる（影だけをつたって会えることを、全部の時刻で数えて確かめた所だけ）。四回目は、はじめにもどる */
const KAWARI = [[{ n: ['hachi', -.21, 2.83] }, { q: 345, t: 9.98, n: ['koumori', -.34, 4.47] }, { q: 50, t: 9.31, n: ['nae', -.21, 4.29] }, { t: 10.37, n: ['chou', .27, 3.19] }, { n: ['toki', -.35, 3.72] }, { n: ['kaze', -.42, 4] }],
  [{ n: ['megane', .03, 3.86] }, { q: 20, t: 10.34, n: ['mimi', -.15, 4.17] }, { t: 9.68, n: ['ame', -.27, 3.99] }, { t: 10.37, n: ['kinoko', .15, 3.62] }, { n: ['inu', -.35, 3.72] }, { n: ['koumori', -.42, 4] }]], HAJIME = MEN.map(m => ({ ...m }));
let mawari = 0; try { mawari = +localStorage.getItem('kage') || 0; } catch {} if (location.hostname === '127.0.0.1' && Q.has('mawari')) mawari = +Q.get('mawari');
let kazoeta = 0; const kaeru = () => { kazoeta = 0; MEN.forEach((m, i) => Object.assign(m, HAJIME[i], KAWARI[mawari % 3 - 1]?.[i])); }; kaeru();
const G = { ike: 0, kita: new Set, tabi: [0, 1, 2, 3, 4, 5], ba: 'yomu', men: 0, mabu: 0, log: [], ugoki: 0 }, A = { x: 0, z: 2, yaw: 0, mu: null, aru: 0, go: 0, hi: 0, tae: 0, ma: 0, yasu: 0, ok: null, tate: 1 }, H = { t: 9, to: 9, L: [0, 1, 0], osu: null };
window.G = G; window.A = A; window.H = H;
const KAGE = .46, HAYASA = .7, NORU = 1.35, HI_HAYASA = .5, TORII = [-.02, 5.02];
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, stencil: true, depth: true, powerPreference: 'high-performance' });
/* 立体が使えない端末には、静かな画と一行 */
const nashi = () => { document.documentElement.className = 'nashi'; return new Promise(() => 0); };
if (!gl) await nashi();
const ka = new Kage(gl), ke = new Keshiki(gl), kb = new Kobi(gl); window.ka = ka;
const ga = async (i, n, d, mae) => { const r = await (window.SOZAI?.[`ba/${n}.webp`] ?? fetch(`ba/${n}.webp`)); if (!r.ok) throw new Error(n + ' ' + r.status); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); await mae?.(); ke.ga(i, b, d); b.close(); }, GA = [[0, 'sora_dake'], [1, 'oku', 1], [2, 'iro'], [3, 'men']];

/* ── 画の置き方 ── */
let W, Hh, dp, V = [.5, .5, 1, 1], vx = .5;
const oki = () => { W = innerWidth; Hh = innerHeight; dp = Math.min(devicePixelRatio || 1, W <= 840 ? 2 : 1.5); cv.width = Math.round(W * dp); cv.height = Math.round(Hh * dp); const PH = Math.max(Hh, W / CAM.as) * (W <= 840 ? 1.1 : 1.06); V[2] = W / (PH * CAM.as); V[3] = Hh / PH; V[1] = Hh < 500 && W > Hh ? Math.min(.16 + V[3] / 2, 1 - V[3] / 2) /* 横むきでは、行き先の鳥居を画に入れる */ : Math.max(.04 + V[3] / 2, 1 - V[3] / 2 - .05); soraKaku(); G.dirty = 1; };
const gamen = (x, y, z) => { const p = utsusu(x, y, z); return [((p[0] - V[0]) / V[2] + .5) * W, ((p[1] - V[1]) / V[3] + .5) * Hh, p[2]]; };
const ba = (x, y) => jimenHe(V[0] + (x / W - .5) * V[2], V[1] + (y / Hh - .5) * V[3]);

/* ── 空：太陽の道と、いまの太陽。東は右（道の奥が、ほぼ北） ── */
const men = () => MEN[G.men], sun = t => taiyo(men().q, t, ka.kita);
const HAJI = () => Math.max(46, W * .12), xOf = t => W - HAJI() - (t - men().a) / (men().b - men().a) * (W - 2 * HAJI()), yOf = t => { const m = Math.asin(sun(t)[1]), s = [men().a, (men().a + men().b) / 2, men().b, 11.7].map(t => Math.asin(sun(t)[1])), a = Math.min(...s), b = Math.max(...s); const u = (m - a) / Math.max(.06, b - a); return Hh < 500 ? 58 - u * 26 : 118 - u * 46; }; /* 背の低い画面では、太陽を上のふちへ。鳥居と重ねない */
function soraKaku() { if (!ka.kita) return; const m = men(); let d = ''; for (let i = 0; i <= 40; i++) { const t = m.a + (m.b - m.a) * i / 40; d += (i ? 'L' : 'M') + xOf(t).toFixed(1) + ' ' + yOf(t).toFixed(1); } $('michi').setAttribute('d', d); }

/* ── ことば ── */
let ima = null;
const iu = (s, ms = 2600, d = A) => { ima?.remove(); const p = document.createElement('p'); p.className = 'ko'; p.textContent = s; koe.append(p); ima = p; p.d = d; p.t = toki() + ms / 1000; requestAnimationFrame(() => p.classList.add('on')); };
const iuOku = () => { if (!ima) return; if (toki() > ima.t) { const p = ima; ima = null; p.classList.remove('on'); setTimeout(() => p.remove(), 260); return; } const [x, y] = gamen(ima.d.x, .33 * (ima.d.tate || 1), ima.d.z), w = ima.offsetWidth, X = cl(x, w / 2 + 12, W - w / 2 - 12); ima.style.setProperty('--dx', x - X + 'px'); let Y = y - ima.offsetHeight - 24; if (Hh < 500 && Math.abs(X - xOf(H.t)) < w / 2 + 40) Y = Math.max(Y, yOf(H.t) + 42); if (Hh < 500) Y = Math.max(Y, 50); /* 横むきでは、太陽に重ねない */ ima.style.transform = `translate(${X - w / 2}px,${Y}px)`; };

/* ── 歩く人：道の手前を、ひとり、またひとり、右から左へ。画には、影だけが入ってくる。
   前は同じ人が右へもどっていて、もどりの影に乗ると、アカリが鳥居から遠い所へ運ばれ、つぎの影のとどかない所に残ることがあった ── */
const HITO = 11.5, hitoKatachi = t => { const o = []; for (let n = 0; n < 2; n++) { /* つぎの人が来ても、前の人は 画の外まで歩いて行く */ const s0 = (((t - (G.k0 || 0) + 2.2) / HITO + 1) % 1 + n) * HITO, d = -1, x = .8 - .357 * s0, z = .55, s = Math.sin(t * 6.2832 / 1.6), B = (a, b, r) => { // 両はしのある、六角の棒
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], n = Math.hypot(dx, dy, dz) || 1, D = [dx / n, dy / n, dz / n], U = Math.abs(D[1]) > .8 ? [1, 0, 0] : [0, 1, 0], X = [U[1] * D[2] - U[2] * D[1], U[2] * D[0] - U[0] * D[2], U[0] * D[1] - U[1] * D[0]], m = Math.hypot(...X), Xn = X.map(v => v / m), Y = [D[1] * Xn[2] - D[2] * Xn[1], D[2] * Xn[0] - D[0] * Xn[2], D[0] * Xn[1] - D[1] * Xn[0]];
    const R = [[a, -.7, .55], [a, 0, 1], [b, 0, 1], [b, .7, .55]].map(([c, e, k]) => Array.from({ length: 8 }, (_, i) => { const q = i * Math.PI / 4; return [0, 1, 2].map(j => c[j] + D[j] * e * r + (Xn[j] * Math.cos(q) + Y[j] * Math.sin(q)) * r * k); })); for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) { const k = (j + 1) % 8, P = [R[i][j], R[i][k], R[i + 1][k], R[i][j], R[i + 1][k], R[i + 1][j]]; for (const p of P) o.push(p[0], p[1], p[2], 6); } };
  const p = (a, y, w = 0) => [x + a * d, y, z + w]; B(p(0, .84), p(.02, 1.36), .15); B(p(.03, 1.58), p(.03, 1.64), .10); B(p(0, .84), p(.17 * s, .44), .075); B(p(.17 * s, .44), p(.27 * s - .05, .05), .055); B(p(0, .84), p(-.17 * s, .44), .075); B(p(-.17 * s, .44), p(-.27 * s - .05, .05), .055); B(p(0, 1.34, .17), p(-.16 * s, .98, .2), .045); B(p(0, 1.34, -.17), p(.16 * s, .98, -.2), .045); } return new Float32Array(o); };

window.hitoKatachi = hitoKatachi; window.DOGU = { gamen: (...p) => gamen(...p), xOf: t => xOf(t), yOf: t => yOf(t), MEN }; // 確かめの台本から使う
/* ── 進み方 ── */
const KU = () => [(toki() - (G.k0 || 0)) / 13 + .9, men().kumo && $('shutten').hidden ? 1 : 0, 0, 0];
const yomi = (x, z) => { const o = ka.yomitoru(x - .001, z - .001, .002, 1, KU()); return [o[0] / 255, o[1] / 255 * 20, o[2] / 255]; };
/* 足もとのまわり 56cm を、いちどに読む。まん中が足もと */
const TN = 27, TW = .56, tate = (i, j, x = A.x, z = A.z) => [x + (i + .5) / TN * TW - TW / 2, z + (j + .5) / TN * TW - TW / 2], butsukaru = (x, z) => Math.abs(x) > Math.min(1.93, .64 * (.3 + .963 * z)) || z < 1.72 || z > 5.45 || TATSU.some(([p, q, r]) => Math.hypot(x - p, z - q) < r + .07);
/* いちばん近い影。o=読んだ まわり、x,z=その子の所、hi=いまの明るさ、yoke=近づきすぎない相手 */
const chikaiKage = (o, x, z, hi, yoke) => { let b = null, m = 9; for (let k = 0; k < TN * TN; k++) { const l = o[k * 4] / 255; if (l > KAGE - .04 || l > hi - .03) continue; const [a, c] = tate(k % TN, k / TN | 0), d = Math.hypot(a - x, c - z), q = d + 1.1 * Math.max(0, l - .28); if (q >= m || butsukaru(a, c) || yoke && Math.hypot(a - yoke.x, c - yoke.z) < .13) continue; m = q; b = [a, c, d]; } return b; };
/* 仲間：影で待っている。さわると、うしろを ついて来る */
const N = {}; window.N = N;
const nakamaOku = () => { const n = men().n; if (!n) { N.k = null; return; } Object.assign(N, { k: n[0], x: n[1], z: n[2], yaw: 0, st: 0, go: 0, aru: 0, hi: 0, tate: 1, hane: 0 }); A.michi = []; };
const nakama = (dt, t, o) => { if (!N.k) return; if (!N.st) { if (t - (N.yt || 0) > .1) { N.yt = t; N.hi = yomi(N.x, N.z)[0]; } N.tate += ((N.hi > .6 ? .84 : 1) - N.tate) * (1 - Math.exp(-dt / .09)); const y = Math.atan2(A.x - N.x, -(A.z - N.z)); N.yaw += Math.atan2(Math.sin(y - N.yaw), Math.cos(y - N.yaw)) * (1 - Math.exp(-dt / .3)); if (G.ba === 'asobu' && Math.hypot(A.x - N.x, A.z - N.z) < .32) { N.st = 1; N.hane = t; N.tate = 1; A.ureshii = t; iu('いっしょに行く。', 1700, N); oto.nakama(); G.log.push(['nakama', G.men + 1]); } return; }
  const M = A.michi, e = M.at(-1); if (!e || Math.hypot(A.x - e[0], A.z - e[1]) > .012) { M.push([A.x, A.z]); if (M.length > 90) M.shift(); } let d = .2, p = null, x = A.x, z = A.z; for (let i = M.length - 1; i >= 0; i--) { const q = Math.hypot(M[i][0] - x, M[i][1] - z); if (q >= d) { p = [x + (M[i][0] - x) * d / q, z + (M[i][1] - z) * d / q]; break; } d -= q; [x, z] = M[i]; }
  if (o) { const i = Math.round((N.x - A.x + TW / 2) / TW * TN - .5), j = Math.round((N.z - A.z + TW / 2) / TW * TN - .5); if (i >= 0 && j >= 0 && i < TN && j < TN) { N.hi = o[(j * TN + i) * 4] / 255; if (!A.go && N.hi > KAGE - .1) p = chikaiKage(o, N.x, N.z, N.hi, A) || p; else if (!A.go && N.hi < KAGE - .06) p = null; } }
  N.go = 0; if (p) { const dx = p[0] - N.x, dz = p[1] - N.z, d = Math.hypot(dx, dz); if (d > .008) { const q = Math.min(d, Math.max(HAYASA, d * 5) * 1.25 * dt); N.x += dx / d * q; N.z += dz / d * q; N.aru += q; N.go = q > .0012; const y = Math.atan2(dx, -dz); N.yaw += Math.atan2(Math.sin(y - N.yaw), Math.cos(y - N.yaw)) * (1 - Math.exp(-dt / .08)); N.tm = t; } } if (!N.go && t - (N.tm || 0) > .3) N.yaw += Math.atan2(Math.sin(-N.yaw), Math.cos(-N.yaw)) * (1 - Math.exp(-dt / .14)); };
/* 足もとから、つづいている影を光がつたう。とぎれる所で止まる。鳥居までつながれば、アカリがはねる */
const HA = { t: -9, k: 0, r: -1, tooi: 0, me: 0, meMade: 0, tsunagi: 0 }, TA = [0, 0, 9, 0]; window.HA = HA;
const hakaru = () => { const { r, tooi } = ka.tsunagari(A.x, A.z, KU(), TATSU, KAGE - .02, TORII); HA.h = toki(); HA.ht = H.t; HA.mr = HA.r; HA.r = r; if (r < 0) HA.nari = 0; HA.tooi = tooi; };
const hirogaru = (k = 1) => { hakaru(); HA.t = toki(); HA.k = k; HA.tsunagi = 0; };
/* 歩く：押した所へ、いま続いている影の中だけを通って行く。続いていなければ、ふちまで行って、足をちょっと出して、引っこめる */
const YOKO = 3; /* 人の影を待つ面：道のわきの、行き止まりの影へ それて行かない */
const michiwo = () => { hakaru(); const q = ka.michi(...A.saki, Math.hypot(A.saki[0] - TORII[0], A.saki[1] - TORII[1]) < .3, men().hito ? YOKO : 1); A.P = q.P; A.i = 0; A.hanare = q.d > .17; A.pt = toki(); };
const AT = new Float32Array(9), ato = () => { AT.fill(0); (G.ato || []).slice(-3).forEach((p, i) => AT.set([...p, 1], i * 3)); };
const hajimeru = async (n, mata) => { const m0 = men(), hiraku = !G.hiraita, ha = hiraku ? 0 : 1; G.hiraita = 1; G.tobu = null; /* 開いた時は、すぐ触れるように、日のめぐりを見せない。歩いて入る間に押したら、そこで始まる */ G.k0 = toki() + 1.5 * ha + (hiraku ? .35 : .5); /* 雲は、始まって二秒ほどで来る */ G.men = n; G.ike = 0; const m = men(), t0 = H.t; G.ba = 'utsuru'; G.miru = mata || hiraku ? null : TORII; A.x = m.x; A.z = m.z - .9; nakamaOku(); G.mabu = 0; G.nori = 0; G.ugoki = 0; A.ma = 0; A.saki = A.P = null; G.ato = []; ato(); soraKaku(); if (!m.hito) ka.hito(new Float32Array(0));
  /* 日がめぐる：前の面の太陽から、つぎの日の太陽へ */
  const k0 = m0 === m ? t0 : m.b + .001, s = toki(); if (!mata) { while (toki() - s < 1.5 * ha) { const u = yawa(Math.min(1, (toki() - s) / 1.1 / ha)); if (N.k && toki() - s > .7) G.miru = [N.x, N.z]; H.t = H.to = m0 === m ? t0 + (m.t - t0) * u : m.b + (m.t - m.b) * u; G.ugo = 1; await new Promise(requestAnimationFrame); } } H.t = H.to = m.t; G.ugo = 1;
  G.miru = null; const ar = hiraku ? .35 : .5; A.x = m.x; A.z = m.z - .6 * ar; A.yaw = Math.PI; A.tate = 1; const s2 = toki(); while (toki() - s2 < ar && !(hiraku && G.tobu)) { A.z = m.z - .6 * ar * (1 - yawa((toki() - s2) / ar)); A.aru += .011; A.go = 1; await new Promise(requestAnimationFrame); } A.z = m.z; A.go = 0; A.ok = [m.x, m.z, m.t]; A.tae = 0; A.yasu = toki() + .6; G.ba = 'asobu'; G.t0 = G.saigo = G.saigo0 = toki(); G.fure = 0; HA.me = HA.meMade = 0; hirogaru(); iu(m.koto, 3200); G.log.push(['men', n + 1]); hiE.classList.toggle('yobu', !!m.yobu); if (hiraku && G.tobu) { const e = G.tobu; G.tobu = null; osu(e); if (e.hanasu) H.osu = G.osu = null; } };
/* まぶしい：目をとじて、前の影へもどる。あけると、しばらくアカリの目で見える（日なたはまっ白、影だけの世界）。何度でも。面のはじめには、もどさない */
const mabushii = async () => { G.ba = 'mabushii'; G.mabu++; A.saki = A.P = null; H.osu = null; G.yubi = null; G.ato.push([A.x, A.z]); ato(); const ha = G.mabu > 1 ? .6 : 1; G.log.push(['mabushii', G.men + 1, G.mabu]); iu('まぶしい！', 1100); oto.mabushii(); const s = toki(), y0 = Math.atan2(Math.sin(A.yaw), Math.cos(A.yaw)); while (toki() - s < .42 * ha) { const u = (toki() - s) / (.42 * ha); A.yaw = y0 * (1 - Math.min(1, u * 3)); A.ma = Math.max(A.ma, Math.sin(Math.min(1, u * 1.6) * 1.57)); A.tate = 1 - .22 * Math.min(1, u * 4); await new Promise(requestAnimationFrame); }
  HA.me = 1; HA.meMade = Infinity; HA.k = 0;
  const [x, z, t] = A.ok, x0 = A.x, z0 = A.z, t0 = H.t, s2 = toki(); while (toki() - s2 < .32 * ha) { const u = yawa((toki() - s2) / (.32 * ha)); A.x = x0 + (x - x0) * u; A.z = z0 + (z - z0) * u; A.aru += .02; A.go = 1; H.t = H.to = t0 + (t - t0) * u; G.ugo = 1; A.ma = 1 - u; await new Promise(requestAnimationFrame); } A.x = x; A.z = z; A.go = 0; A.tate = 1; A.ma = 0; A.tae = 0; A.yasu = toki() + (men().kumo || men().hito ? 1.6 : .35); G.ba = 'asobu'; HA.meMade = toki() + 1.5 * ha; hirogaru(1.4); G.saigo = toki(); if (G.mabu < 2) iu('影だけ、見える。', 1500); if (G.yubi) osu(G.yubi); };
const tsuita = async () => { G.ba = 'tsuita'; A.saki = A.P = null; H.osu = null; G.log.push(['tsuita', G.men + 1, +(toki() - G.t0).toFixed(1), G.mabu]); oto.tsuita(G.men); iu(['ついた。', 'うごいた！', G.nori > .25 ? 'のれた！' : 'ついた。', 'わたれた。', '影を、かりた。', 'はしった！'][G.men], 1500); if (N.st) G.kita.add(G.men); const s = toki(), z0 = A.z, x0 = A.x, x1 = -.25; A.go = 0; G.tt = s; if (N.st) N.hane = s + .12; /* 灯籠のかげから出て、こちらを見て、二度はねてから、くぐる */ while (toki() - s < 2) { const d = toki() - s, u = Math.max(0, d - .85) / 1.15; if (d < .5) A.x = x0 + (x1 - x0) * yawa(d / .5); else A.x = x1; A.z = z0 + .5 * u; A.yaw = d < .85 ? 0 : Math.PI; A.go = u > 0 ? 1 : 0; if (A.go) A.aru += .009; await new Promise(requestAnimationFrame); } A.go = 0;
  G.tabi.shift(); if (G.tabi.length) hajimeru(G.tabi[0]); else owari(); };
/* おわり：むかえに行けた仲間と、ならぶ。太陽は、朝から夕方まで、好きなだけ動かせる */
const NARABI = [[-.02, 2.92], [-.31, 3.24], [.19, 2.9], [-.44, 2.86], [-.22, 2.84], [.11, 3.24], [-.11, 3.3]];
const owari = async () => { const t0 = H.t, u0 = MEN[G.men].b; G.ba = 'utsuru'; G.men = 6; N.k = null; ima?.remove(); ima = null; ka.hito(new Float32Array(0)); soraKaku(); const m = men(), s = toki(); G.miru = [-.05, 3]; A.x = NARABI[0][0]; A.z = NARABI[0][1]; A.yaw = 0; A.go = 0; A.ma = 0; HA.me = HA.meMade = 0;
  G.minna = [...G.kita].sort().map((k, i) => ({ k: MEN[k].n[0], x: NARABI[k + 1][0], z: NARABI[k + 1][1], yaw: 0, tate: 1, go: 0, hi: 1, hane: toki() + .9 + i * .16 }));
  while (toki() - s < 1.3) { H.t = H.to = m.a + (m.t - m.a) * yawa((toki() - s) / 1.3); G.ugo = 1; await new Promise(requestAnimationFrame); } H.t = H.to = m.t; G.ba = 'owari'; HA.k = 0;
  const p = document.createElement('p'), n = G.kita.size, a = MEN.filter(m => m.n).length; p.className = 'toi'; p.textContent = '帰り道、影だけで、\nどこまで行ける？'; const k = document.createElement('small'); k.textContent = n === a ? 'みんな、影をつたって来た。' : `影の仲間　${n}／${a}`; p.append(k); koe.append(p); requestAnimationFrame(() => p.classList.add('on')); $('mukae').hidden = n === a; $('mo').hidden = n !== a; /* 押す所は一つ。会えていない子がいれば、むかえに */ $('shita').hidden = false; $('hoka').classList.add('de'); G.log.push(['owari', n]); oto.owari(n); if (!kazoeta) { kazoeta = 1; mawari++; try { localStorage.setItem('kage', mawari); } catch {} } /* むかえに行くあいだは、数えない */ };
const susumu = (dt, t) => { const m = men(), tm = H.t; { const v = (G.ba === 'owari' ? 5 : HI_HAYASA * (G.mabu > 2 ? .4 : 1) /* 同じ面で三度まぶしかった人には、影がゆっくり動く。アカリが、影について行ける */) * dt; H.t += cl((H.to - H.t) * (1 - Math.exp(-dt / .045)), -v, v); } if (Math.abs(H.to - H.t) < 1e-4) H.t = H.to; if (ka.mada && !ka.yoi(H.t)) H.t = tm; ka.toki = H.t; /* 影のついて来られない所へは、太陽も行かない */ const hiU = Math.abs(H.to - H.t) > .002 || H.osu;
  if (m.hito && G.ba !== 'yomu') { ka.hito(hitoKatachi(t)); G.ugo = 1; }
  if (H.t !== H.mae || G.ugo) { H.mae = H.t; G.ugo = 0; H.L = sun(H.t); ka.utsusu(H.L); }
  if (G.ba !== 'asobu') { A.hi = G.ba === 'yomu' ? 0 : yomi(A.x, A.z)[0]; nakama(dt, t); if (G.ba === 'owari') for (const b of G.minna) b.hi = yomi(b.x, b.z)[0]; return; }
  /* 光：とぎれず鳥居まで来たら、はねる。目が続くあいだは、くりかえす */
  if (HA.r >= 0 && !HA.tsunagi && (t - HA.t) * 2.6 > HA.r) { HA.tsunagi = t; if (!HA.nari) oto.tsunagu(); HA.nari = 1; if (G.log.at(-1)[0] !== 'tsunagatta') G.log.push(['tsunagatta', G.men + 1]); } if (HA.hiU && !hiU) hirogaru(); HA.hiU = hiU; if (t - HA.h > .09 && (H.t !== HA.ht || m.hito || m.kumo)) { hakaru(); if (HA.r >= 0 && HA.mr < 0) hirogaru(); }
  if (N.k && !N.st && !ima && t - Math.max(G.saigo0 || 0, G.yonda || 0) > 5) { G.yonda = t; const x = gamen(N.x, .1, N.z)[0]; if (x < 8 || x > W - 8) iu('おーい。', 1500, N); }
  /* 一つめの面で、歩き方に気づかない人へ。一度でも地面を押したら、もう出さない */
  /* 太陽をさわり続けている人にも、七秒たったら出す */
  if (!G.aruita && G.men === 0 && !ima && (!hiU || t - G.t0 > 7) && t - Math.max(G.t0 + 1, G.hinto || 0) > 4.5) { G.hinto = t; iu('行きたい所を、押してみて。', 3000); }
  /* 二つめの面で、太陽に気づかない人へ、ひとり言 */
  if (G.men === 1 && !hiE.classList.contains('sawatta') && !ima && t - Math.max(G.t0, G.hinto || 0) > 7) { G.hinto = t; iu('太陽が、うごけばなあ。', 2600); }
  if (t - G.saigo > 2.4 && !A.saki && !hiU && !(G.osu)) { G.saigo = t - .9; if (HA.r >= 0) { TA[0] = TORII[0]; TA[1] = TORII[1] - .1; TA[2] = 0; TA[3] = 1; } else if (!m.hito && !m.kumo) hiE.classList.add('yobu'); }
  /* 歩く。太陽が動いているあいだは、止まって待つ */
  A.go = 0; if (A.saki && !hiU) { if ((m.hito || m.kumo || G.osu === 'ji') && t - A.pt > .12) michiwo(); while (A.i < A.P.length && Math.hypot(A.P[A.i][0] - A.x, A.P[A.i][1] - A.z) < (A.i < A.P.length - 1 ? .06 : .02)) A.i++;
    if (A.i < A.P.length) { const dx = A.P[A.i][0] - A.x, dz = A.P[A.i][1] - A.z, d = Math.hypot(dx, dz), q = Math.min(d, HAYASA * dt), y = Math.atan2(dx, -dz); A.x += dx / d * q; A.z += dz / d * q; A.go = 1; A.aru += q; A.yaw += Math.atan2(Math.sin(y - A.yaw), Math.cos(y - A.yaw)) * (1 - Math.exp(-dt / .07)); A.tomari = G.saigo = t; }
    else { if (A.hanare && !A.dippu) { const dx = A.saki[0] - A.x, dz = A.saki[1] - A.z, d = Math.hypot(dx, dz) || 1; A.dippu = 1; A.dip = t; A.dx = dx / d; A.dz = dz / d; A.yaw = Math.atan2(dx, -dz); A.tomari = t + .45; G.saigo = t - 1; if (!G.itta && !ima && yomi(...A.saki)[0] > KAGE) { G.itta = 1; iu('そっちは、まぶしい。', 1600); } G.log.push(['fuchi', G.men + 1]); /* 影がとぎれたまま、二度つづけて行けなかった人へ。つぎに触れる所は、太陽 */ if (HA.r < 0 && !m.hito && !m.kumo) { if (Math.abs(H.t - G.ikeH) > .02) G.ike = 0; /* 太陽を動かしたら、数えなおす */ G.ikeH = H.t; if (++G.ike > 1 && !ima && t - (G.ikeT || -9) > 5) { G.ikeT = G.hinto = t; iu('太陽が、うごけばなあ。', 2600); hiE.classList.add('yobu'); } } else G.ike = 0; } if (G.osu !== 'ji' && !(A.hanare && (m.hito || m.kumo) && t - A.ot < (m.hito ? HITO + 4 : 14))) A.saki = null; } }
  const muki = soto && t - (G.saigo0 || 0) > .9 ? Math.sign(TORII[0] - A.x) * 1.05 : 0; if (!A.go && t - (A.tomari || 0) > .35) A.yaw += Math.atan2(Math.sin(muki - A.yaw), Math.cos(muki - A.yaw)) * (1 - Math.exp(-dt / .12));
  const o = ka.yomitoru(A.x - TW / 2, A.z - TW / 2, TW, TN, KU()), oc = (TN * TN - 1) / 2 * 4, hi = o[oc] / 255, ugokanai = o[oc + 2] / 255; A.hi = hi;
  /* 影に乗る：影が動いて、足もとが明るくなってきたら、影といっしょに歩く */
  if ((m.hito && hi > KAGE - .16 || !A.go && !(A.saki && A.i < A.P?.length) && hi > KAGE - .13 && t - (A.dip ?? -9) > .5)) { const q = chikaiKage(o, A.x, A.z, hi); if (q && q[2] > .004) { const d = q[2], v = Math.min(d, NORU * dt), dx = (q[0] - A.x) / d, dz = (q[1] - A.z) / d; A.x += dx * v; A.z += dz * v; A.aru += v; A.go = 1; A.tomari = t; A.tn = performance.now() / 1000; G.nori = (G.nori || 0) + v; const y = Math.atan2(dx, -dz); A.yaw += Math.atan2(Math.sin(y - A.yaw), Math.cos(y - A.yaw)) * (1 - Math.exp(-dt / .1)); } }
  if (A.go && (A.aru / .15 | 0) !== A.ho) { A.ho = A.aru / .15 | 0; oto.ayumi(); }
  nakama(dt, t, o); if (hi < KAGE + .05) { A.tae = Math.max(0, A.tae - dt * 2.5); if (ugokanai < KAGE - .06 && A.tae === 0 && !(m.hito && Math.hypot(A.x - m.x, A.z - m.z) < .4)) A.ok = [A.x, A.z, H.t]; } else if (t > A.yasu) A.tae += dt * cl((hi - KAGE) * 3 + .55, .55, 1.6) * (H.osu ? .55 : 1); A.ma += (cl(A.tae / .5, 0, 1) * .5 - A.ma) * (1 - Math.exp(-dt / .06)); if (A.tae > .5) { mabushii(); return; }
  if (Math.abs(A.x - TORII[0]) < .43 && A.z > TORII[1] - .2) tsuita(); };

/* 鳥居が画の外にある面で、手が止まったら、アカリが鳥居の方を向き、画も 一息だけ鳥居を見て、もどる。触れたら、すぐやめる */
let soto = false; const nozoku = t => { const e = t - Math.max(G.saigo0 || 0, A.tomari || 0, G.t0 || 0); return G.ba === 'asobu' && soto && !H.osu && !G.osu && !A.saki && e > 1.3 && (e - 1.3) % 6.5 < 1.5; };
let mae = 0, kf = .46;
const KU0 = [0, 0, 0, 0];
const koma = n => { requestAnimationFrame(koma); if (document.hidden) return; const t = n / 1000, dt = cl(t - mae, 0, .05); mae = t; susumu(dt, toki());
  /* 画は、アカリについて行く */
  const mi = G.miru || (nozoku(toki()) ? TORII : [A.x, A.z]), u = utsusu(mi[0], .1, mi[1])[0], hw = V[2] / 2, ut = N.k && !N.st && G.ba !== 'tsuita' ? utsusu(N.x, .1, N.z)[0] : utsusu(TORII[0], .1, TORII[1])[0], X = cl(u + cl(ut - u, -hw * (kf += ((n / 1000 - (A.tn || -9) < .6 ? .16 : .46) - kf) * (1 - Math.exp(-dt / .5))), hw * kf), hw, 1 - hw); { const ua = cl(utsusu(A.x, .1, A.z)[0] + cl(ut - utsusu(A.x, .1, A.z)[0], -hw * .46, hw * .46), hw, 1 - hw); soto = Math.abs(utsusu(TORII[0], .1, TORII[1])[0] - ua) > hw * .94; } vx += (X - vx) * (1 - Math.exp(-dt / .28)); if (G.hajime) { G.hajime = 0; vx = X; } V[0] = vx;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); const te = toki(); HA.me += ((te < HA.meMade ? 1 : 0) - HA.me) * (1 - Math.exp(-dt / .22)); TA[2] += dt; if ((HA.me > .5) !== HA.shiro) document.documentElement.classList.toggle('shiro', HA.shiro = HA.me > .5); const hs = (te - HA.t) * 2.6, hk = HA.k * cl((HA.tooi + 1.6 - hs) / 1.6, 0, 1); ke.egaku(V, [A.x, A.z, A.ma, 1], H.L, ka, KU(), [hs, hk, HA.me, G.ba === 'owari' || G.ba === 'utsuru' ? 0 : 1], TA, AT); const dp_ = cl((te - (A.dip ?? -9)) / .55, 0, 1), ds_ = .085 * Math.sin(dp_ * 3.1416);
  if (kb.K && G.ba !== 'yomu' && !(HA.shiro && !$('shutten').hidden)) { /* 出典を読んでいる間は、字のうしろに立たない */ const T = toki(), han = (t0, d = .42) => { const u = (T - t0) / d; return u > 0 && u < 1 ? .07 * Math.sin(u * 3.1416) : 0; }, K0 = [0, 0, 0], ko = (b, k, dx = 0, dz = 0, y = 0) => ({ k, x: b.x + dx, y, z: b.z + dz, g: 0, yaw: b.yaw, ne: 0, aruku: b.go ? b.aru : null, hi: b.hi, tate: b.tate });
    const L = [ko(A, 'akari', ds_ * (A.dx || 0), ds_ * (A.dz || 0), G.ba === 'tsuita' ? han(G.tt, .4) + han(G.tt + .42, .4) : A.go ? 0 : HA.tsunagi && G.ba === 'asobu' ? han(HA.tsunagi) : 0)]; if (N.k) L.push(ko(N, N.k, 0, 0, N.st ? N.go ? 0 : han(N.hane) : N.hi < .6 ? han(T - (T + 1) % 3.2, .36) * .7 : 0)); if (G.ba === 'owari' || G.men === 6 && G.minna) for (const b of G.minna) L.push(ko(b, b.k, 0, 0, han(b.hane)));
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const b of L) if (b.hi > .04) kb.egaku(b, 1, V, K0, H.L, t); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.colorMask(false, false, false, false); for (const b of L) kb.egaku(b, 3, V, K0, H.L, t); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.depthFunc(gl.EQUAL); for (const b of L) kb.egaku(b, 3, V, K0, H.L, t); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); for (const b of L) kb.egaku(b, 0, V, K0, H.L, t); gl.disable(gl.DEPTH_TEST); }
  { const x = xOf(H.t); hiE.style.transform = `translate(${x}px,${yOf(H.t)}px)`; $('toki').style.marginLeft = cl(x, 78, W - 78) - x + 'px'; } tokei(); iuOku(); };
/* いまの日と時刻を、太陽の下に */
const tokei = () => { if (G.ba === 'yomu') return; const f = Math.round(H.t * 60), k = men().q * 1e4 + f; if (k === G.fun) return; if (H.osu && (f / 5 | 0) !== G.go5) oto.hi(Math.round((sun(H.t)[1] - .1) * 9)); G.go5 = f / 5 | 0; G.fun = k; const d = new Date(2026, 0, men().q); $('toki').textContent = `${d.getMonth() + 1}月${d.getDate()}日　${f / 60 | 0}時${String(f % 60).padStart(2, '0')}分`; };

/* ── 指とマウス ── 上の空は太陽、地面は行き先 */
const SORA = () => Hh < 500 ? 84 : Math.max(170, Hh * .2);
/* 背の低い画面では、鳥居が空にかかる。太陽から離れた鳥居を押したら、鳥居へ行く */
const TORIIE = e => { const [x0, y0] = gamen(-.62, 1.25, 5.02), [x1, y1] = gamen(.62, 0, 4.72); return e.clientX > x0 && e.clientX < x1 && e.clientY > y0 && e.clientY < y1; }, soraKa = e => e.clientY < SORA() && !(Hh < 500 && TORIIE(e) && Math.abs(e.clientX - xOf(H.t)) > 40);
const osu = e => { oto.hiraku(); G.fure = 1; G.saigo = G.saigo0 = toki(); if (soraKa(e)) { hiE.classList.remove('yobu'); if (!men().hito) A.saki = null; /* 人の影を待つ面では、太陽をさわっても、行き先をわすれない */ H.osu = { x: e.clientX, t: H.to }; if (Math.abs(e.clientX - xOf(H.t)) > 60) { H.osu.t = H.to = cl(men().b - (e.clientX - HAJI()) / (W - 2 * HAJI()) * (men().b - men().a), men().a, men().b); } G.osu = 'hi'; hiE.classList.add('sawatta'); } else { G.osu = 'ji'; G.aruita = 1; A.dippu = 0; A.ot = toki(); iku(e); if (A.saki) { TA[0] = A.saki[0]; TA[1] = A.saki[1]; TA[2] = 0; TA[3] = yomi(...A.saki)[0] < KAGE ? 0 : 1; if (HA.me > .5) HA.meMade = Math.min(HA.meMade, toki()); } } };
cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} if (G.ba === 'utsuru') { oto.hiraku(); G.tobu = { clientX: e.clientX, clientY: e.clientY }; } if (G.ba === 'mabushii') G.yubi = { clientX: e.clientX, clientY: e.clientY }; if (G.ba === 'asobu' || G.ba === 'owari' && e.clientY < SORA()) osu(e); });
const nakamaOsu = e => { if (!N.k || N.st) return null; const [x, y] = gamen(N.x, .15, N.z), [, y1] = gamen(N.x, 0, N.z), r = Math.max(22, (y1 - y) * 1.3); return Math.hypot(e.clientX - x, e.clientY - y) < r ? [N.x, N.z] : null; };
/* 鳥居を押したら、鳥居の下へ。ほかは、押した地面へ */
const iku = e => { const p = TORIIE(e) ? TORII : nakamaOsu(e) || ba(e.clientX, e.clientY); if (!p) return; A.saki = [cl(p[0], -1.9, 1.9), cl(p[1], 1.75, 5.4)]; if (G.osu !== 'ji' || toki() - (A.pt || 0) > .08) michiwo(); };
cv.addEventListener('pointermove', e => { if (G.ba !== 'asobu' && G.ba !== 'owari' || !e.buttons && e.pointerType === 'mouse') { cv.style.cursor = e.clientY < SORA() ? 'grab' : 'pointer'; return; } if (H.osu) { const t = cl(H.osu.t - (e.clientX - H.osu.x) / (W - 2 * HAJI()) * (men().b - men().a), men().a, men().b); G.ugoki += Math.abs(t - H.to); H.to = t; } else if (G.osu === 'ji') { iku(e); G.saigo = toki(); } else if (e.clientY < SORA()) { H.osu = { x: e.clientX, t: H.to }; G.osu = 'hi'; } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, () => { H.osu = null; G.osu = null; G.yubi = null; if (G.tobu) G.tobu.hanasu = 1; G.saigo = toki(); });
addEventListener('blur', () => { H.osu = null; G.osu = null; }); cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', oki);
/* キーボード：左右＝太陽、上・決定＝鳥居へ、下＝仲間へ */
addEventListener('keydown', e => { if (e.target.closest?.('a,button') || !/^(Arrow|Enter$| $)/.test(e.key)) return; e.preventDefault(); oto.hiraku(); const yoko = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
  if (yoko && (G.ba === 'asobu' || G.ba === 'owari')) { hiE.classList.remove('yobu'); hiE.classList.add('sawatta'); A.saki = null; H.to = cl(H.to + yoko * (men().b - men().a) / 60, men().a, men().b); G.saigo = G.saigo0 = toki(); return; }
  if (G.ba !== 'asobu' || yoko || e.repeat) return; const p = e.key === 'ArrowDown' && N.k && !N.st ? [N.x, N.z] : TORII; G.osu = null; A.dippu = 0; A.ot = G.saigo = G.saigo0 = toki(); A.saki = [cl(p[0], -1.9, 1.9), cl(p[1], 1.75, 5.4)]; michiwo(); });
$('oto').addEventListener('click', () => { oto.hiraku(); const k = oto.kirikae(); $('oto').classList.toggle('nai', k); $('oto').setAttribute('aria-pressed', !k); });
$('mo').addEventListener('click', () => { mata([0, 1, 2, 3, 4, 5], 1); });
const mata = (l, hajimekara) => { $('hoka').classList.remove('de'); $('shita').hidden = true; $('shutten').hidden = true; koe.hidden = false; koe.replaceChildren(); ima = null; if (hajimekara) { G.kita.clear(); kaeru(); } G.minna = null; G.tabi = l; hajimeru(l[0]); };
$('mukae').addEventListener('click', () => mata([0, 1, 2, 3, 4, 5].filter(k => !G.kita.has(k))));
$('de').addEventListener('click', () => { const s = $('shutten'); s.hidden = !s.hidden; koe.hidden = !s.hidden; HA.k = 0; HA.meMade = s.hidden ? 0 : Infinity; });

fetch('names.json').then(r => r.json()).then(j => { document.title = j.na + '｜mitsulab'; cv.setAttribute('aria-label', j.na); }).catch(() => 0);
const n0 = cl(+(Q.get('men') || 1) - 1, 0, 5) | 0; G.men = n0; G.tabi = [0, 1, 2, 3, 4, 5].slice(n0); G.hajime = 1;
/* 一つめの面は、はじめの太陽の影を焼いておいた画と小さい画で、すぐ始める。影の式と細かい画は、始まってからそろえて替える */
const suki = async () => { for (let k = 0; k < 50 && (G.osu || H.osu || A.go); k++) await nap(50); } /* 指を離して、止まっている時に替える */, koma1 = () => new Promise(requestAnimationFrame), sorou = async iki => { await ka.junbi('ba/katachi.bin', iki); await ke.junbi(); };
const saki = () => Promise.all([...GA.map(([i, n, d]) => ga(i, n + (d ? '_s2' : '_s'), d).catch(() => ga(i, n, d))), n0 ? 0 : ga(4, 'hi0'), n0 ? 0 : ga(5, 'taka0'), n0 ? 0 : ka.ashi0('ba/ashi0.bin'), kumu(gl, [ke.kr, { p: kb.p, s: kb.sh }]), kb.yomu('ba/kobi.bin')]);
if (n0) { await Promise.all([saki(), sorou()]); ka.mada = false; } else await saki().catch(async e => { console.warn(e.message); await Promise.all([kb.K ? 0 : kb.yomu('ba/kobi.bin'), sorou(), kumu(gl, [{ p: kb.p, s: kb.sh }])]).catch(nashi); ka.mada = false; });
/* 影の式がそろうまでに太陽を動かしても、影がついて来るように。近い時刻から順に */
const yaki = async () => { const m = MEN[0], n = 11; ka.yakikomi(m.a, m.b, m.t, n); const c = (m.t - m.a) / (m.b - m.a) * (n - 1), un = fetch('ba/ashi_n.bin').then(async r => { const A = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); if (ka.Y) ka.Y.A = A; });
  await Promise.all([un, ...[...Array(n).keys()].sort((p, q) => Math.abs(p - c) - Math.abs(q - c)).map(async i => { const b = await createImageBitmap(await (await fetch(`ba/hi_${i}.webp`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); if (ka.Y) ka.yakiga(i, b); b.close(); })]); };
const ato0 = async () => { if (ka.mada) { await yaki().catch(e => console.warn(e.message)); (window.SOZAI ||= {})['ba/katachi.bin'] ??= fetch('ba/katachi.bin'); await sorou(() => nap(30)); const L = sun(H.t); ka.jimen(L); await koma1(); ka.fukasa(L); await koma1(); ka.mada = false; ka.yomitoru(0, 2, .1, 1, [0, 0, 0, 0]); ka.mada = true; await koma1(); ka.mada = false; ka.katazuke(); H.mae = null; G.ugo = 1; } window.SOROI = performance.now(); };
oki(); H.t = H.to = men().t; A.x = men().x; A.z = men().z; requestAnimationFrame(koma); window.HAYA = performance.now(); hajimeru(n0); document.documentElement.classList.add('dekita'); setTimeout(oto.junbi, 1800);
setTimeout(async () => { await ato0(); for (const [i, n, d] of GA) await ga(i, n, d, suki).catch(e => console.warn(e.message)); window.ZENBU = performance.now(); }, 0);
