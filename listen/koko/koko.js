/* © mitsulab. 03 音楽考古学。土をはらうと、二千年前の歌が鳴る（2026-12-24）。長さの単位は cm */
import { T, SP, CALM } from '../kara.js';
import { U, Kage, atatame, ran, v3 } from './hikari.js';
import { Ishi, KATAI, SHIKI as SI } from './ishi.js';
import { Heya, SHIKI as SH } from './heya.js';
import { Utsushi, SHIKI as SU } from './utsushi.js';
import { Koto, OTO, SHIKI as SK } from './koto.js';
import { Fue, HIBIKI, SHIKI as SF } from './fue.js';
import { Kodogu, SHIKI as SO } from './kodogu.js';
import { iki, ura } from './oto.js';
const url = n => new URL(n, import.meta.url).href, D2 = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), yuru = t => t * t * (3 - 2 * t);
const HAKU = .36;                                                         // 一拍の秒（石に速さの印はない）
const YAKU = [[0, 5, '生きているあいだは、輝いて。'], [5, 12, '何ひとつ、悲しまないで。'], [12, 20, 'いのちは、ほんのひととき。'], [20, 29, '終わりは、時が求めにくる。']];
// 台の上の置き場所
// 目の場所：zen＝石のはじめの一枚（少し引いて、上の端まで見せる。触れて指をはなすと、字へ寄る）、me＝石の字・骨・弦
// p＝目、t＝見る所、f＝ピント、a＝くっきり見える前後の幅、b＝ぼけの強さ、h＝上下の見回しの効き、k＝影を細かく写す所
// n＝竪琴（0＝木の台に立てかけ、1＝寝かせて皮の上に砂）、l＝窓の光の向きと高さ（度。石では、字の影が深くなるよう低く横から）、ba＝竪琴の置き場所（たてかけた所・寝かせた所）
// w＝まん中から上と下へ、見せたい所までの長さと、題・案内の字にゆずる高さ（px）。hi・ta＝もとにした画のたて横の比と高さ。m＝右への見回しの効き、g＝石の明るさ（弦の右の手前は石。横に長い画面で端が入っても、日かげに沈むように）
const TATE = {
  fov: 37, hi: .4618, ta: 812, ba: { tatsu: [-90, -43.5, .40, 60], neru: [-80, -20] }, fue: { p: v3(56, .52, -10), y: 38 * D2 }, hake: { p: v3(19.4, 0, 8.8), y: 2.16 }, zen: { w: [290, 250, 119, 184], p: v3(0, 77.5, 137.5), t: v3(0, 43.2, 0), f: v3(0, 34, 11.5), a: .15, b: .6, h: 0, k: [v3(4, 32, -8), 165] },
  owari: { w: [285, 165, 121, 241], p: v3(0, 79.1, 211), t: v3(0, 26.44, 0), f: v3(0, 34, 11.5), a: .16, b: 1.5, h: 0, k: [v3(8, 30, -12), 190] },
  me: [{ w: [247, 150, 56, 176], p: v3(0, 42.4, 98), t: v3(0, 14.3, 0), f: v3(0, 22, 11.5), a: .15, b: .7, h: 1, k: [v3(2, 22, -6), 128] }, { w: [240, 206, 96, 172], p: v3(39.7, 26.95, 13.9), t: v3(53.2, .35, -8), f: v3(54.5, 1.3, -9), a: .17, b: .5, h: 1, k: [v3(53.5, 10, -15), 84] }, { w: [190, 204, 112, 192], p: v3(-101.2, 59, 11.5), t: v3(-79.3, 3, -21.1), f: v3(-78, 9, -22), a: .10, b: .9, h: 1, k: [v3(-74, 10, -29), 90] }]
}, YOKO = {
  fov: 31, hi: 1.6, ta: 900, ba: { tatsu: [-32, -36, .40, 57], neru: [-112.2, -12.8] }, fue: { p: v3(51, .52, -10), y: 38 * D2 }, hake: { p: v3(23.6, 0, 4.9), y: 2.842 }, zen: { w: [299, 324, 158, 204], p: v3(0, 96.7, 146.2), t: v3(0, 49.3, 0), f: v3(0, 36, 11.5), a: .15, b: .6, h: 0, k: [v3(6, 32, -10), 184] },
  owari: { w: [295, 223, 155, 227], p: v3(0, 110.1, 240.3), t: v3(0, 32.02, 0), f: v3(0, 34, 11.5), a: .165, b: 1.5, h: 0, k: [v3(8, 30, -12), 215] },
  me: [{ w: [305, 249, 90, 200], p: v3(0, 40.4, 93.7), t: v3(0, 17.1, 0), f: v3(0, 22, 11.5), a: .15, b: .7, h: 1, k: [v3(2, 22, -6), 150] }, { w: [230, 412, 90, 24], p: v3(49.1, 18.9, 11), t: v3(51.1, 1.15, -10.3), f: v3(51, 1.3, -9.8), a: .17, b: .5, h: 1, k: [v3(46.5, 10, -15), 84] }, { w: [300, 215, 118, 188], p: v3(-96.8, 40, 16.9), t: v3(-105.2, 3, -16.1), f: v3(-110.2, 9, -13.8), a: .135, b: .9, h: 1, m: .2, g: .35, k: [v3(-106.2, 10, -21.8), 96] }]
};
for (const [V, a, b] of [[TATE, 44, 30], [YOKO, 43, 31]]) { for (const m of [V.zen, V.owari, ...V.me]) { const i = V.me.indexOf(m); m.n = i === 2 ? 1 : 0; [m.az, m.el] = i > 0 ? [-57, 25] : [-62, 18]; m.m ??= 1; m.g ??= 1; } V.yomi = { ...V.me[0], p: V.me[0].p.clone(), t: V.me[0].t.clone(), f: V.me[0].f.clone(), b: .42, y: [a, b], q: 1, d: 0 }; }          // 聴くあいだの眺め（y＝目の高さ、はじめの行と終わりの行で）
// スマホの縦の画では、竪琴と刷毛は途中で切れてしまうので、はじめと聴くあいだは画の外に置き、一歩さがったときに、石の左へ全身で入る（X＝その場所。画の左はしと石のあいだの、まん中）
// はじめの一枚の引き（q）と上下のずらし（d）：下絵 e_pc・e_sp と同じ切り方。下絵は、画いっぱいに広げて置くので、横長の画ほど d が大きい
const hajime = (m, a) => { const [u, s, x, y] = m.zen.w, A = m.ta / 2 - x, B = m.ta / 2 - y, q = clamp((A + B) / (u + s), .6, 1); return [q, clamp(0, s * q - B, A - u * q) * 2 / m.ta * Math.max(1, a / m.hi)]; };
const kotoOki = (k, V) => { const X = -20.15 / men.owari.q - 2.6, e = yuru(tk), w = koto.A.p.x, z = V === men.zen, h = kodogu.hake.position; koto.yoseru(z ? (tk < 1 && me.n < .5 ? w + (-90 - w) * e * .25 : -90) : V === men.owari ? X - 10.2 * Math.pow(1 - e, 3) : w > -80 ? w + (X - 10.2 - w) * e * .3 : tk === 1 ? X - 10.2 : w); if (z || tk === 1 || V === men.owari) h.x = z ? (tk < 1 ? h.x + (110 - h.x) * e * .25 : 110) : men.hake.p.x + 4.8 * (V === men.owari ? Math.pow(1 - e, 3) : 1); };
const HARAU = SP ? '指でなぞって、土をはらう' : '石をなぞって、土をはらう', NOKORI = '残りの土をはらうと、歌がつながる', HITOKOTO = ['', '三万五千年より前の、骨の笛。', '弦の震えが、皮をわたって音になる。'];
let men = SP ? TATE : YOKO, ishi, heya, kage, utsu, koto, fue, kodogu, me = null, kara = null, tk = 1, tn = .6, yori = 0, yubi = null, yoyaku = 0, hikari = { x: 0, y: 0, gx: 0, gy: 0 }, sawatta = false, ima = -1, kyu = [], uta = true, narasu = null, nokori = null, furetaGen = false, furetaAna = false, koma = 0, gyou = null, waku = .3, yomu = 0, toi = 0, tsunagu = -1, kiita = false, tomoshi = [], kami = 0;          // tomoshi＝光をともす字と符号 [始まり, 終わり, 音節, 何音め]、kami＝画の上はしの影
const R = ran(17);
const HI = U.uKey.value.clone(), AMB = U.uAmb.value, utsusemi = V => ({ p: V.p.clone(), t: V.t.clone(), f: V.f.clone(), a: V.a, b: V.b, h: V.h, m: V.m, g: V.g, q: V.q, d: V.d, n: V.n, az: V.az, el: V.el, k: [V.k[0].clone(), V.k[1]] }), yomeru = k => k.playing && uta && k.choice === 0 && !CALM, saki = k => k.choice ? men.me[k.choice] : yori === 2 ? men.owari : !yori ? men.zen : yomeru(k) ? men.yomi : men.me[0];          // yori＝0 はじめの一枚、1 字の近く、2 止めたあと（一歩さがって、石の全体が机に立つ）
const ray = new T.Raycaster(), hz = n => Math.pow(2, (n - 5) / 12);
// 琴の一音：音と、弦のゆれを、同じ時刻に
const naru = (k, n, when, haku, gain = .85, kiru = false, s = null, j = 0) => { if (s) tomoshi.push([when, when + haku * HAKU, s, j]); k.oto.at(koto.oto, 'koto', { when, rate: hz(n), gain, dur: kiru ? haku * HAKU - .02 : Math.max(.5, haku * HAKU + .35), release: kiru ? .09 : .45, ref: 90, roll: .8 }); kyu.push([when, OTO.indexOf(n), Math.min(1, gain * .95)]); };
const naku = s => !s.mieta && KATAI.includes(s.i), nokotteru = () => kiita && ishi.on.some(s => !s.mieta);          // naku＝聴いても鳴らない（固まった土の下）
const hitokoto = k => { if (k.choice === 1) return furetaAna ? '空気の柱が短いほど、高い。' : '穴に触れると、息がとおる'; if (k.choice === 2) return furetaGen ? '弦が駒を、駒が皮をふるわせる。' : '弦をなぞる'; if (ishi.on.every(s => s.mieta)) return '歌が、つながった。'; if (kiita) return NOKORI; if (!sawatta) return HARAU; const y = YAKU.filter(([a, b]) => ishi.on.slice(a, b).every(s => s.mieta)); return y.length ? y[y.length - 1][2] : '　'; };
// 聴くとき、いま読んでいる所の角度。行の中は読む速さで進み、行のおわりでは少し早めに次の行の頭へ（石を回す手のように）
const gyo = () => { if (!gyou) { gyou = []; for (const s of ishi.on) { const g = gyou[gyou.length - 1]; if (g && g[0].y === s.y) g.push(s); else gyou.push([s]); } } return gyou; };
function michi(b) {
  const G = gyo(), at = g => { if (b <= g[0].t) return g[0].p; for (let i = 1; i < g.length; i++) if (b < g[i].t) { const a = g[i - 1]; return a.p + (g[i].p - a.p) * (b - a.t) / (g[i].t - a.t); } return g[g.length - 1].p; };
  let v = at(G[0]); for (let i = 1; i < G.length; i++) { const z = G[i - 1][G[i - 1].length - 1], c = G[i][0].t, l = naku(z) ? .5 : Math.min((c - z.t) * HAKU + .04, .8), e = yuru(clamp(((b - c) * HAKU + l) / (l + .18), 0, 1)); if (e > 0) v += (at(G[i]) - v) * e; } return v * D2;
}
// 聴くあいだ、いま鳴っている行がいつも画の高さの 45 % に来るように、眺めが下りる。行の高さを前後 1.8 秒でならすので、行の変わり目でも急に動かない
function nagame(b) {
  const G = gyo(), V = men.yomi, y = g => g[0].y + 2.1, W = 1.8 / HAKU, S = x => x <= -1 ? 0 : x >= 1 ? 1 : .5 + x / 2 + Math.sin(Math.PI * x) / (2 * Math.PI), z = y(G[G.length - 1]); let h = y(G[0]); for (let i = 1; i < G.length; i++) h += (y(G[i]) - y(G[i - 1])) * S((b + .4 - G[i][0].t) / W);
  V.p.y = V.y[0] + (V.y[1] - V.y[0]) * (y(G[0]) - h) / (y(G[0]) - z); V.t.set(0, V.p.y - V.p.z * Math.tan(Math.atan((V.p.y - h) / (V.p.z - 12.4)) + Math.atan(.1 * waku)), 0); V.f.set(0, h, 11.5);
}
// 支度のあいま。ここで一度手をはなし、画面の動きと指を先に通す（ほかの景色から移るとき、画面が止まらない）
const ma = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
// 式の組み立てが裏で終わるのを待ってから、一つずつ受けとる（終わる前に使うと、そこで止まる。長くても 1.5 秒で先へ進む）
const shikiMatsu = async r => { const gl = r.getContext(), e = gl.getExtension('KHR_parallel_shader_compile'), P = [...(r.info.programs || [])], t = performance.now(); if (e) while (performance.now() - t < 1500 && P.some(p => p.program && gl.getProgramParameter(p.program, e.COMPLETION_STATUS_KHR) === false)) await new Promise(ok => setTimeout(ok, 8)); let u = performance.now(); for (const p of P) { if (p.program) p.getUniforms(); if (performance.now() - u > 12) { await ma(); u = performance.now(); } } };
const mieru = (k, p) => { const q = p.clone().project(k.cam); return [(q.x + 1) / 2 * k.w, (1 - q.y) / 2 * k.h]; };

export default {
  options: ['石碑', '骨の笛', '竪琴'], choice: 0, hisomu: true,
  view: { pc: { ref: 1.6, fov: 31 }, sp: { ref: .4618, fov: 37 } },
  look: { yaw: [-.13, .13], pitch: [-.07, .1], yaw0: 0, pitch0: 0 }, hall: [.9, .13], antialias: false, near: 4, far: 1600,
  async init(k) {
    if (typeof AudioBuffer !== 'undefined') ura([4, 3, 2, 1, 0].map(i => [i, HIBIKI[i].f]), (i, a) => oku(k, i, a), () => { nokori = [4, 3, 2, 1, 0]; });     // 笛の五つの音は、裏で先に作る。裏が使えないときだけ、こまのあいまに一つずつ
    const m = window.__listen?.marks || {}; heya = new Heya(); utsu = new Utsushi(); kage = new Kage(SP ? 1024 : 2048); ishi = new Ishi([]); await ma();
    // 素材を待つあいだに、式を組み立て、形をつくっておく
    const S = [ishi.yomu(k, url), heya.yomu(k, url)]; k.oto.load('koto', new URL('../string.wav', import.meta.url).href).catch(e => console.error(e)); for (const f of [SI, SH, SU, SK, SF, SO]) { atatame(k.r, f()); await ma(); } const shiki = shikiMatsu(k.r);
    const T1 = { uT1: { value: null }, uLum: { value: null }, uTb: { value: null } }, geo = ishi.katachi(); await ma(); koto = new Koto(); koto.tsukuru(k, T1, heya.uNu, men.ba); await ma(); fue = new Fue(); fue.tsukuru(k, T1, men.fue); await ma(); kodogu = new Kodogu(); kodogu.tsukuru(k, T1, heya.uNu, { p: men.fue.p, y: men.fue.y, jiku: [fue.kuchiba, fue.ana[4]] }, men.hake); m.katachi = performance.now();
    await Promise.all(S); m.sozai = performance.now(); for (const t of [...Object.values(ishi.t), ...Object.values(heya.t || {})]) if (t?.isTexture) { k.r.initTexture(t); await ma(); } await shiki; T1.uLum.value = ishi.t.lum; T1.uTb.value = heya.t.tb;
    ishi.on = ishi.sen.on.map((s, i) => ({ ...s, i })); ishi.tsukuru(k, T1.uT1, geo); ishi.tanomu(k.r); await ma(); heya.tsukuru(k, ishi.t); koto.oku(0, heya); m.tsukuri = performance.now();
    this.resize(k); await ma(); k.say(hitokoto(k));
  },
  pick(k, i) {
    if (k.playing && (!uta || i === 1)) k.stop(); if (narasu) tomeru(true);
    yori = i === 0 && k.playing ? 1 : 0; utsuru(.6); k.turnTo(0, 0); hikari.gx = hikari.gy = 0; k.nani(HITOKOTO[i]); k.say(hitokoto(k));
  },
  play(k) { ishi.kubaru(); ima = -1; kyu = []; tomoshi = []; uta = k.choice !== 1; if (tsunagu > 0) tsunagu = 0; if (!uta) furetaAna = true; if (uta && k.choice === 2) furetaGen = true; tomeru(true); if (k.choice) k.say(hitokoto(k)); if (k.choice === 0) { yori = 1; utsuru(1); k.turnTo(0, 0); } },
  stop(k) { ima = -1; kyu = []; tomoshi = []; if (!uta) fue.yamu(); if (k.choice === 0) k.nani(nokotteru() ? NOKORI + '。' : ''); k.say(hitokoto(k)); if (k.choice === 0) { yori = 2; utsuru(1.5); k.turnTo(0, 0); } },
  // 石：響きで土が落ちて、字が現れながら鳴る。固まった土の下は、拍だけが進む。骨：遠い穴から順に、一息ずつ
  tick(k, a, b) {
    if (!uta) { for (let i = 0; i < 5; i++) { const t = i * 1.5; if (t >= a && t < b) { fuedasu(k, 4 - i, k.t0 + t, 1.2); kyu.push([k.t0 + t, -2 - (4 - i), 1], [k.t0 + t + 1.2, -1, 0]); } } if (a > 8.2) k.end(); return; }
    for (const s of ishi.on) { let t = s.t * HAKU; const q = ishi.on[s.i + 1]; s.o.forEach(([n, h], i) => { if (t >= a && t < b && !naku(s)) naru(k, n, k.t0 + t, h, .85, !!q && i === s.o.length - 1 && naku(q), s, i); t += h * HAKU; }); } if (a > 48 * HAKU + 1.6) { kiita = true; k.end(); }
  },
  down(k, p) {
    if (k.choice === 0) { const h = atari(k, p); if (!h) return false; const u = ishi.atsusa(h.ph, h.y) > .15 || chikaku(h); yubi = { h, id: p.id, own: u, ishi: true }; if (u) nazoru(k, h, h); return u; }
    if (k.choice === 1) { const i = ana(k, p); if (i < 0 || k.playing) return false; yubi = { id: p.id, ana: i }; fuku(k, i); return true; }
    const g = gen(k, p.x, p.y); if (g.d > 90) return false; yubi = { id: p.id, x: p.x, y: p.y, s: g.s }; if (g.d < 15) hiku(k, g.i, .6); return true;
  },
  move(k, p, osu) {
    hikari.gx = clamp(p.nx, -1, 1); hikari.gy = clamp(p.ny, -1, 1); const c = k.r.domElement;
    if (!osu) { c.classList.toggle('oseru', k.choice === 0 ? !!atari(k, p) : k.choice === 1 ? ana(k, p) >= 0 : gen(k, p.x, p.y).d < 60); return; } if (!yubi || yubi.id !== p.id) return;
    if (k.choice === 0) { const h = atari(k, p); if (h) nazoru(k, yubi.h || h, h); yubi.h = h; return; }
    if (k.choice === 1) { const i = ana(k, p); if (i >= 0 && i !== yubi.ana) { yubi.ana = i; fuku(k, i); } return; }
    const g = gen(k, p.x, p.y), v = Math.hypot(p.x - yubi.x, p.y - yubi.y); for (let i = 0; i < 8; i++) if (g.s[i] * yubi.s[i] < 0 && g.u[i] > -.02 && g.u[i] < 1.02) hiku(k, i, clamp(.35 + v / 60, .35, 1)); yubi.x = p.x; yubi.y = p.y; yubi.s = g.s;
  },
  up(k, p) { if (yubi && yubi.ana !== undefined) tomeru(false); if (yubi && yubi.ishi && k.choice === 0 && yori !== 1) { yori = 1; utsuru(1); } yubi = null; },
  // 画のたて横に合わせて、見方をえらび、題と案内の字のあいだに収まるだけ、引いて（q）上下にずらす（d）。はじめの一枚は、下絵と同じ切り方。そのあと、すっとうつる
  resize(k) {
    const a = k.w / k.h, m = a < .8 ? TATE : a > 1 ? YOKO : men, S = a > m.hi ? k.w / m.ta / m.hi : k.h / m.ta, z = k.h < 501; for (const V of [m.zen, m.owari, ...m.me]) { const [u, s, x, y] = V.w, A = k.h / 2 - (z ? 86 : x), B = k.h / 2 - (z ? 76 : y), q = V.q = clamp((A + B) / (u + s) / S, .6, 1); V.d = clamp(0, s * S * q - B, A - u * S * q) * 2 / k.h; }
    waku = Math.tan(m.fov * D2 / 2) * Math.min(1, m.hi / a) * Math.max(1, a / (SP ? TATE : YOKO).hi); if (!me) { me = utsusemi(m.zen); if (m === men) [me.q, me.d] = hajime(m, a); men = m; } else if (m !== men) { men = m; koto.basho(m.ba); me = utsusemi(saki(k)); kara = null; tk = 1; } else if (koma > 50) for (const q of ['q', 'd']) { me[q] = saki(k)[q]; if (tk < 1) kara[q] = me[q]; } k.setFov(2 * Math.atan(waku / me.q) / D2);
  },
  frame(k, t, dt) {
    if (!k || !ishi?.mesh) return;
    if (++koma === 90) ishi.kubaru(); if (koma === 50 && tk === 1 && Math.abs(saki(k).q - me.q) + Math.abs(saki(k).d - me.d) > .004) utsuru(1.2);
    // 目をうつす（0.6 秒）
    if (yomeru(k)) nagame(k.time / HAKU); const V = saki(k); if (tk < 1) { tk = Math.min(1, tk + dt / tn); const e = yuru(tk); for (const q of ['p', 't', 'f']) me[q].lerpVectors(kara[q], V[q], e); if (kara.p.x * V.p.x < -400) me.p.z += 34 * Math.sin(Math.PI * e); for (const q of ['a', 'b', 'h', 'm', 'g', 'q', 'd', 'n', 'az', 'el']) me[q] = kara[q] + (V[q] - kara[q]) * e; k.setFov(2 * Math.atan(waku / me.q) / D2); me.k[0].lerpVectors(kara.k[0], V.k[0], e); me.k[1] = kara.k[1] + (V.k[1] - kara.k[1]) * e; } else if (V === men.yomi) for (const q of ['p', 't', 'f']) me[q].copy(V[q]); kage.ateru(me.k[0], me.k[1]); if (men === TATE) kotoOki(k, V); koto.oku(me.n, heya);
    const yaw = k.look.yaw * 6, pit = k.look.pitch * 3, st = k.choice === 0 ? 1 : 0; U.uT.value = t;
    // 予約した音の時刻に、弦と息を動かす
    const ctx = k.oto.ctx; if (kyu.length && ctx) { kyu.sort((a, b) => a[0] - b[0]); while (kyu.length && kyu[0][0] <= ctx.currentTime) { const [, i, a] = kyu.shift(); if (i >= 0) koto?.hajiku(i, a); else if (i === -1) fue?.yamu(); else fue?.fuku(-2 - i); } }
    const ct = ctx ? ctx.currentTime : -1; tomoshi = tomoshi.filter(e => e[1] > ct); ishi.tomosu(dt, (s, j) => tomoshi.some(e => e[2] === s && e[3] === j && e[0] <= ct));
    if (narasu && narasu.owari && t > narasu.owari) tomeru(true);
    if (tsunagu > 0 && t > tsunagu && !yubi) { tsunagu = 0; if (!k.playing && k.choice === 0) k.play(); }          // 土をはらい終えたら、つながった歌がひとりでに鳴る（はじめの一度だけ）
    // 歌の進み：光だまりが読み、石がわずかに回る
    let mawari = 0, kurasa = 1; const yomi = k.playing && uta && k.time < 48.6 * HAKU; if (yomi) {
      const b = k.time / HAKU; let s = ishi.on[0]; for (const q of ishi.on) if (b >= q.t) s = q; const n = ishi.on[s.i + 1] || { ...s, t: 48 }, L = (n.t - s.t) * HAKU, x = (b - s.t) * HAKU, h = n.y === s.y ? L * .55 : Math.max(L - .5, L * .42), e = yuru(clamp((x - h) / (L - .02 - h), 0, 1)), g = ishi.spot, c = g.w < .03 ? 1 : 1 - Math.exp(-dt * 20); if (n.y !== s.y) kurasa = 1 - .8 * Math.sin(Math.PI * e);     // 行が変わるときは、光がいちど弱まって、次の行の頭でまた灯る
      g.x += ((s.p + (n.p - s.p) * e) * D2 - g.x) * c; g.y += (s.y + (n.y - s.y) * e + 2.1 - g.y) * c; mawari = CALM ? 0 : -michi(b) * .68;
      if (s.i !== ima) { ima = s.i; if (st) { const y = YAKU.find(([a, z]) => s.i >= a && s.i < z); k.say(y[2]); } }
      for (const s of ishi.on) if (!s.ochita) { const u = (k.time - s.t * HAKU + .36) / .42; if (u <= 0) break; if (u < 1 && CALM) break; for (const [ph, y, q] of ishi.kuzusu(k.r, s, u, R)) if (q > .3 && !CALM) otosu(ph, y, u < 1 ? 1 : 2); if (u >= 1) { s.ochita = true; if (!KATAI.includes(s.i)) s.mieta = true; } }
    }
    yomu += ((yomi && st ? 1 : 0) - yomu) * (1 - Math.exp(-dt * 4)); ishi.spot.w = yomu * kurasa; U.uKey.value.copy(HI).multiplyScalar(1 - .43 * yomu); U.uAmb.value = AMB * (1 - .18 * yomu); toi += ((st && document.body.classList.contains('toi') ? 1 : 0) - toi) * (1 - Math.exp(-dt * 3)); utsu.oo.set(.34 * yomu, .46 * toi);     // 聴くあいだ、部屋の日ざしがすっと弱まり、読んでいる字にだけ光がさす
    this.mawari = (this.mawari || 0) + (mawari - (this.mawari || 0)) * (1 - Math.exp(-dt * (yomi ? Math.min(14, 2.5 + k.time * 6) : 3)));
    ishi.yaw = yaw * st + this.mawari; ishi.mesh.rotation.y = ishi.yaw; ishi.mu.set(Math.cos(ishi.yaw), Math.sin(ishi.yaw)); ishi.mat.uniforms.uKura.value = me.g;
    // 光：指（矢印）の方へ、窓の光が少し動く
    hikari.x += (hikari.gx - hikari.x) * (1 - Math.exp(-dt * 7)); hikari.y += (hikari.gy - hikari.y) * (1 - Math.exp(-dt * 7)); const az = (me.az + hikari.x * (st ? 13 : 8)) * D2, el = (me.el + hikari.y * (st ? 6 : 4)) * D2; U.uL.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    // カメラ
    const c = k.cam, d = v3().subVectors(me.p, me.t), r = d.length(); let a = Math.atan2(d.x, d.z), e = Math.asin(d.y / r); const mi = yaw * (1 - st) * .5; a -= mi < 0 ? mi * me.m : mi; e = clamp(e + pit * .5 * me.h, .08, 1.35); c.position.set(Math.sin(a) * Math.cos(e) * r + me.t.x, Math.sin(e) * r + me.t.y, Math.cos(a) * Math.cos(e) * r + me.t.z); c.lookAt(me.t); c.updateMatrixWorld(); const M = c.projectionMatrix; if (M.elements[9] !== -me.d) { M.elements[9] = -me.d; c.projectionMatrixInverse.copy(M).invert(); } U.uEye.value.copy(c.position); heya.haikei.position.copy(c.position);
    // 近くで見るあいだ、画の上の 1 割ほどで、石が影へ沈む（題の字と、刻まれた字が重ならないように）
    kami += ((st && yori === 1 ? 1 : 0) - kami) * (1 - Math.exp(-dt * 4)); if (kami > .004) { const f = s => ishi.ataru(c.position, v3(0, 1 - 2 * s, .5).unproject(c).sub(c.position).normalize())?.y ?? 90, a = f(k.h > k.w ? .205 : .178); ishi.kami.set(a, Math.max(a + 4, f(k.h > k.w ? .052 : .024)), kami, 0); } else ishi.kami.z = 0;
    const px = k.r.domElement.height / (2 * Math.tan(c.fov * D2 / 2)), h = Math.min(dt, .033); heya.ugoku(h); if (koto) { koto.sm.uniforms.uPx.value = koto.px.value = px; koto.ugoku(h, k.choice === 2 || tk < 1); } if (fue) fue.ugoku(h, px);
    // 慣らし：はじめて描く物は、GPU の側の用意で 0.1〜0.2 秒止まる。下絵が上にのっている間に、濃さ 0 で一度だけ描いておく（笛の息のほこり・竪琴の下の粒・土をはらう筆）
    if (koma === 3) { fue.hoko.visible = koto.suna.visible = true; if (!sawatta) ishi.narasu(k.r); } else if (koma === 4) koto.suna.visible = me.n > .74;
    kage.utsusu(k.r, k.scene); const f = v3().subVectors(me.f, c.position).dot(c.getWorldDirection(v3())); koto.pin.value = f; utsu.utsusu(k.r, k.scene, c, f, me.a, t, me.b);
    if (nokori && koma > 40 && koma % 6 === 0) { const i = nokori.shift(); if (i !== undefined) tsukuruOto(k, i); if (!nokori.length) nokori = null; }
  },
  get _() { return { ishi, heya, kage, utsu, koto, fue, kodogu, me, U }; }
};
// 目をうつし始める
function utsuru(s) { kara = utsusemi(me); tk = 0; tn = CALM ? .001 : s; }
/* ---- 石 ---- */
function atari(k, p) { ray.setFromCamera({ x: p.nx, y: p.ny }, k.cam); return ishi.ataru(ray.ray.origin, ray.ray.direction); }
function chikaku(h) { for (let i = 0; i < 16; i++) { const r = i < 8 ? 1.4 : 2.8, a = i * .785 + (i < 8 ? 0 : .39); if (ishi.atsusa(h.ph + Math.cos(a) * r / 11.9, h.y + Math.sin(a) * r) > .3) return true; } return false; }
const otosu = (ph, y, n) => { const r = 12.78 - .0405 * y; heya.otosu(Math.sin(ph + ishi.yaw) * r, y, Math.cos(ph + ishi.yaw) * r, n, 0); };
// なぞる：土が落ち、字が現れたら、その字の音が鳴る
function nazoru(k, a, b) {
  const cm = 2 * Math.tan(k.cam.fov * D2 / 2) * b.t / k.h, q = ishi.harau(k.r, a, b, clamp(cm * (SP ? 22 : 21), 1.7, 2.6), .5); sawatta = true; if (q > .4 && !CALM) otosu(b.ph, b.y, Math.min(7, 1 + Math.floor(q * .22)));
  if (q <= 0) return; let hit = false; for (const s of ishi.on) if (!s.mieta && b.y > s.y - 2.5 && b.y < s.y + 6 && ishi.arawa(s) > .62) { s.mieta = true; hit = true; if (!k.playing) { const c = k.oto.ctx; if (c) { let w = Math.max(c.currentTime + .01, yoyaku); s.o.forEach(([n], j) => { naru(k, n, w, 2, .85, false, s, j); w += .17; }); yoyaku = w + .02; } } }
  if (hit && !k.playing) k.say(hitokoto(k)); if (hit && tsunagu < 0 && ishi.on.every(s => s.mieta)) tsunagu = k.playing ? 0 : U.uT.value + 1.1;
}
/* ---- 弦 ---- */
// 指と八本の弦：s＝どちら側か、u＝弦の上の位置、d＝いちばん近い弦まで（px）
function gen(k, x, y) { const s = [], u = []; let d = 1e9, j = 0; for (let i = 0; i < 8; i++) { const [a, b] = koto.haji[i], [ax, ay] = mieru(k, a), [bx, by] = mieru(k, b), vx = bx - ax, vy = by - ay, l = Math.hypot(vx, vy) || 1, c = ((x - ax) * vy - (y - ay) * vx) / l, t = ((x - ax) * vx + (y - ay) * vy) / l / l, e = t < 0 ? Math.hypot(x - ax, y - ay) : t > 1 ? Math.hypot(x - bx, y - by) : Math.abs(c); s.push(c || 1e-6); u.push(t); if (e < d) { d = e; j = i; } } return { s, u, d, i: j }; }
function hiku(k, i, a) { const c = k.oto.ctx; furetaGen = true; koto.hajiku(i, a); if (c) k.oto.at(koto.oto, 'koto', { rate: hz(OTO[i]), gain: .28 + .62 * a, dur: 2.2, release: .8, ref: 90, roll: .8 }); if (!k.playing) k.say(hitokoto(k)); }
/* ---- 骨 ---- */
function ana(k, p) { let d = 1e9, j = -1; for (let i = 0; i < 5; i++) { const [x, y] = mieru(k, fue.ana[i]), e = Math.hypot(p.x - x, p.y - y); if (e < d) { d = e; j = i; } } if (d < (SP ? 40 : 44)) return j; const [ax, ay] = mieru(k, fue.kuchiba), [bx, by] = mieru(k, fue.ana[4]), vx = bx - ax, vy = by - ay, t = ((p.x - ax) * vx + (p.y - ay) * vy) / (vx * vx + vy * vy); return t > -.05 && t < 1.08 && Math.abs((p.x - ax) * vy - (p.y - ay) * vx) / Math.hypot(vx, vy) < 30 ? j : -1; }
function oku(k, i, a) { if (k.oto.buf['fue' + i]) return; const b = new AudioBuffer({ length: a.length, numberOfChannels: 1, sampleRate: 44100 }); b.copyToChannel(a, 0); k.oto.buf['fue' + i] = b; }
function tsukuruOto(k, i) { if (!k.oto.buf['fue' + i] && typeof AudioBuffer !== 'undefined') oku(k, i, iki(HIBIKI[i].f)); }
const fuedasu = (k, i, when, dur) => { tsukuruOto(k, i); return k.oto.at(fue.ana[i], 'fue' + i, { when, gain: .34 * Math.pow(900 / HIBIKI[i].f, .42), dur, attack: .006, release: .16, ref: 60, roll: .8 }); };
function fuku(k, i) { furetaAna = true; if (narasu) narasu.h?.stop(.018); fue.fuku(i); narasu = { h: fuedasu(k, i, undefined, 2.2), t: U.uT.value, owari: U.uT.value + 2.3 }; k.say(hitokoto(k)); }
function tomeru(sugu) { if (!narasu) return; const n = U.uT.value; if (!sugu && n < narasu.t + .42) { narasu.owari = narasu.t + .42; return; } narasu.h?.stop(.06); narasu = null; fue?.yamu(); }
