/* 町の音が、曲になる：音のところ。町の音は、その場で合成する。ギターとチェロは、短い録音（CC0：Shinyguitar、Karoryfer x bigcat cello）。
   録音は町の音を選んだ時に読む。二人の出番に間に合わなければ、その回は二人ともその場の合成で弾く（途中で入れ替えない）。
   MachiOto(ctx, 出口) → {narasu(出来事), toko(種,入り切り), katari…}／ kumu(種,{u,seed,t0}) → 出来事の一覧（時刻つき）
   拍の形と和音は「かえりみち」「雨のすきま」「木目の拍」「各駅停車の窓」から。旋律は、叩いた間から毎回つくる */
(() => {
'use strict'
const TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12)
const ran = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/* u＝叩く一つの長さ（秒）。上は下のちょうど二倍なので、どんな速さで叩いても折りたたんで入る
   n＝一回りの拍の数  k＝町の音の置き場 [拍, 強さ, だれの音]  h＝ギターの返事の形（拍）  w＝和音  c＝チェロ（一小節ずつ。同じ音は長くつなぐ） */
const TANE = {
  ame: { lo: .45, hi: .9, u: .652, n: 4, ac: [0, 1, 2, 3], kyoku: 4, na: '雨のすきま',
    k: [[0, 1, 0], [.75, .42, 1], [1, .8, 1], [1.5, .36, 2], [2, .9, 0], [2.5, .4, 2], [2.75, .5, 1], [3, .8, 1], [3.5, .38, 2]],
    h: [[2.25, 2.5, 3, 3.75], [2, 2.75, 3.25], [2.5, 2.75, 3, 3.5]],
    w: [[55, 59, 62, 64, 67, 71], [57, 62, 64, 66, 69], [55, 59, 62, 64, 67, 71], [55, 61, 64, 66, 69], [55, 59, 62, 64, 67, 71], [55, 57, 60, 62, 67, 69], [55, 59, 60, 64, 67, 71], [55, 59, 62, 64, 66, 71]], b: [40, 42, 43, 45, 48, 50, 45, 40], c: [0, 0, 43, 45, 48, 50, 45, 40] },
  ashi: { lo: .4, hi: .8, u: .5556, n: 4, ac: [0, 1, 2, 3], kyoku: 1, na: 'かえりみち',
    k: [[0, 1, 0], [.667, .34, 1], [1, .84, 1], [1.667, .34, 0], [2, .95, 0], [2.667, .34, 1], [3, .84, 1], [3.667, .4, 0]],
    h: [[2, 2.667, 3, 3.667], [2.667, 3, 3.333], [2, 2.333, 2.667, 3.667]],
    w: [[55, 59, 62, 64, 67, 71], [54, 57, 62, 66, 69], [55, 59, 62, 64, 67, 71], [52, 55, 59, 62, 64, 67], [51, 55, 57, 60, 63, 67], [55, 59, 62, 67, 71], [54, 57, 60, 62, 66, 69], [55, 59, 62, 64, 67, 71]], b: [43, 42, 40, 48, 48, 50, 50, 43], c: [0, 0, 52, 48, 51, 50, 50, 43] },
  tsukue: { lo: .32, hi: .64, u: .46, n: 5, ac: [0, 3], kyoku: 6, na: '木目の拍',
    k: [[0, 1, 0], [1, .5, 1], [2, .56, 1], [3, .95, 0], [4, .56, 1]], k2: [[0, 1, 0], [1, .56, 1], [2, .95, 0], [3, .5, 1], [4, .56, 1]],
    h: [[3, 3.5, 4], [2.5, 3, 4, 4.5], [3, 4, 4.5]],
    w: [[52, 59, 64, 66, 71], [52, 57, 61, 67, 71], [52, 59, 64, 66, 71], [52, 59, 64, 66, 71], [52, 57, 61, 67, 71], [52, 57, 61, 64, 67], [51, 57, 63, 66, 74], [52, 59, 64, 66, 71]], b: [40, 45, 40, 40, 45, 45, 47, 40], c: [0, 0, 40, 40, 45, 45, 47, 40] },
  densha: { lo: .19, hi: .38, u: .27, n: 7, ac: [0, 2, 4], kyoku: 8, na: '各駅停車の窓',
    k: [[0, 1, 0], [1, .4, 1], [2, .82, 0], [3, .4, 1], [4, .9, 0], [5, .4, 1], [6, .36, 1]],
    h: [[3, 4, 5.5], [1, 3, 4, 6], [3, 5, 6]],
    w: [[54, 57, 61, 62, 66, 69], [54, 57, 61, 62, 66, 69], [55, 59, 62, 66, 71], [57, 62, 66, 69], [55, 59, 62, 66, 67, 71], [55, 61, 64, 66, 69], [57, 61, 62, 64, 66, 69], [57, 61, 62, 66, 69]], b: [47, 47, 43, 45, 40, 45, 50, 50], c: [0, 0, 43, 45, 52, 45, 50, 50] },
  /* 踏切：六つで一回り。はじめは三つずつ、途中から二つずつに聞こえてくる。鐘は毎分およそ130 */
  fumikiri: { lo: .32, hi: .64, u: .4615, n: 6, ac: [0, 3], heya: '#kyoku2', na: 'もちよった音',
    k: [[0, 1, 0], [1, .6, 1], [2, .62, 0], [3, .92, 1], [4, .6, 0], [5, .62, 1]], k2: [[0, 1, 0], [1, .55, 1], [2, .9, 0], [3, .55, 1], [4, .9, 0], [5, .55, 1]],
    h: [[3, 4, 5], [2, 3.5, 4.5], [3, 3.5, 4, 5]],
    w: [[54, 57, 62, 66, 69], [54, 57, 59, 62, 66], [55, 59, 62, 66, 69], [57, 61, 64, 69, 71], [54, 57, 62, 66, 69], [55, 59, 62, 64, 69], [55, 57, 62, 64, 67], [54, 57, 62, 66, 69]], b: [50, 47, 43, 45, 42, 43, 45, 50], c: [0, 0, 43, 45, 42, 43, 45, 50] },
  /* 風：三つで一回り。ざわっと来て、葉が二つ三つ遅れて鳴る */
  kaze: { lo: .56, hi: 1.12, u: .8, n: 3, ac: [0, 1, 2], heya: '#kyoku4', na: '木の上で聴いている',
    k: [[0, 1, 0], [1, .5, 1], [1.5, .34, 2], [2, .72, 1], [2.5, .36, 2]],
    h: [[1, 1.5, 2], [.5, 1, 2], [1, 2, 2.5]],
    w: [[55, 59, 62, 64, 66], [55, 59, 60, 64, 67], [55, 59, 62, 67, 71], [57, 62, 64, 66, 69], [55, 59, 62, 64, 66], [55, 59, 60, 64, 67], [55, 57, 60, 64, 67], [55, 59, 62, 67, 71]], b: [40, 48, 43, 42, 40, 48, 45, 43], c: [0, 0, 43, 42, 40, 48, 45, 43] }
}
const MAE = 2, AI = 8, ATO = 6, ZEN = MAE + AI + ATO /* はじめに町の音だけ2・合奏8・町へもどる6（小節） */
/* 叩いた間（秒の並び）を、その種の一拍に折りたたむ */
const oru = (kind, d) => { const T = TANE[kind]; while (d >= T.hi) d /= 2; while (d < T.lo) d *= 2; return d }
/* ばらばらさ：1＝ただの町の音 → 0＝拍 */
const bara = b => b < 1 ? 1 : b >= MAE + 3 ? 0 : 1 - (b - 1) / (MAE + 2)
/* 町の音の一小節 */
function machi(kind, bar, t0, u, k, R, two) {
  const T = TANE[kind], L = u * T.n, a = (two && T.k2) || T.k, e = []
  for (const [i, [p, v, w]] of a.entries()) {
    const z = (R() * 2 - 1) * .46 * u * k, q = R()
    if (k > .5 && q < .22 * k && i) continue
    e.push({ s: 'machi', kind, bar, w, p, home: t0 + p * u, t: Math.max(t0 - .3 * u, t0 + p * u + z), v: v * (1 - k * .45 * R()) * (k > .5 ? .55 + .45 * R() : 1) })
  }
  return e
}
/* 一曲ぶん。t0＝はじめの拍の時刻 */
function kumu(kind, { u, seed = 1, t0 = 0, katachi = 0 }) {
  const T = TANE[kind], R = ran(seed), L = u * T.n, e = []
  for (let b = 0; b < ZEN; b++) {
    const s = t0 + b * L, i = b - MAE, usu = b >= ZEN - 3 ? 1 - (b - (ZEN - 3)) * .3 : 1
    for (const x of machi(kind, b, s, u, bara(b), R, i >= 4)) { x.v *= usu * 1; e.push(x) }
    if (i >= 0 && i < AI) {
      const w = T.w[i], h = T.h[(katachi + (i % 4 === 3 ? 1 : i % 2 ? 2 : 0)) % T.h.length]
      let k = 1 + (R() * (w.length - 2) | 0)
      e.push({ s: 'gt', bar: b, p: 0, t: s, m: T.b[i], v: .34, low: 1 })
      if (i === AI - 1) { for (const [j, m] of [w[0], w[2], w[w.length - 1]].entries()) e.push({ s: 'gt', bar: b, p: T.ac[T.ac.length - 1] + j * .06, t: s + (T.ac[T.ac.length - 1] + j * .06) * u, m, v: .4 }) }
      else for (const [j, p] of h.entries()) { e.push({ s: 'gt', bar: b, p, t: s + p * u, m: w[k], v: j ? .4 + .1 * R() : .52 }); k = Math.max(0, Math.min(w.length - 1, k + [1, -1, 2, -2, 1][R() * 5 | 0])) }
      if (T.c[i] && T.c[i] !== T.c[i - 1]) { let n = 1; while (i + n < AI && T.c[i + n] === T.c[i]) n++; e.push({ s: 'vc', bar: b, p: 0, t: s, d: n * L * .97, m: T.c[i], v: 1, yumi: e.filter(x => x.s === 'vc').length % 2 }) }
    }
    if (i === AI) e.push({ s: 'gt', bar: b, p: 0, t: s, m: T.w[AI - 1][1] + 12, v: .3 })
  }
  return e.sort((a, b) => a.t - b.t)
}

/* 録音の束：一本の音に、ギター（高さごとに二通り）とチェロ（下げ弓・上げ弓）が並ぶ。数字は秒。
   圧縮で頭に足される無音の長さが、ブラウザでちがうので、0.05秒に入れた目印から測る */
const GT = { 40: [0.1,2.01], 42: [3.92,5.83], 45: [7.74,9.65], 48: [11.56,13.47], 51: [15.38,17.29], 54: [19.2,21.01], 57: [22.82,24.63], 60: [26.44,28.25], 63: [30.06,31.87], 66: [33.68,35.49], 69: [37.3,39.11], 72: [40.92,42.73], 75: [44.54,46.35] }
const VC = { 39: [[48.16,48.685,49.89471],[50.07471,50.52471,51.73373]], 42: [[51.91373,52.78873,54.05544],[54.23544,55.41044,57.22686]], 45: [[57.40685,57.85685,59.4475],[59.6275,60.3025,62.32065]], 48: [[62.50065,63.23565,65.33175],[65.51175,66.68675,68.78129]], 51: [[68.96129,69.76129,71.67929],[71.85929,72.85929,74.69819]] } /* [始め, くり返しの始め, くり返しの終わり] */
const MICHI = new URL('audio/machi-gakki.m4a', document.currentScript ? document.currentScript.src : location.href).href
let taba = null, yomi = null
const yomu = () => yomi || (yomi = fetch(MICHI).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() })
  .then(a => new Promise((o, x) => { const p = new OfflineAudioContext(1, 1, 48000).decodeAudioData(a, o, x); p && p.catch && p.catch(x) }))
  .then(b => { const d = b.getChannelData(0), n = b.sampleRate * .3 | 0; let k = 0; for (let i = 1; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i
    if (Math.abs(d[k]) < .3 || b.duration < 74) throw 0; return taba = { b, z: k / b.sampleRate - .05 } }).catch(() => (yomi = null)))
const chikai = (o, m) => +Object.keys(o).reduce((a, k) => Math.abs(k - m) < Math.abs(a - m) ? k : a)

function MachiOto(ctx, out) {
  const sr = ctx.sampleRate, R = ran(7331)
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; to && g.connect(to); return g }
  const F = (ty, f, q, to, gain) => { const b = ctx.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; if (gain) b.gain.value = gain; to && b.connect(to); return b }
  const vol = G(1, G(.84, out)), lim = ctx.createDynamicsCompressor()
  lim.threshold.value = -16; lim.knee.value = 12; lim.ratio.value = 5; lim.attack.value = .004; lim.release.value = .2; lim.connect(vol)
  const mix = F('highpass', 38, .6, lim)
  const conv = ctx.createConvolver(), n = 1.9 * sr | 0, ir = ctx.createBuffer(2, n, sr)
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr; lp += (.5 * Math.exp(-t * 2.4) + .05) * ((R() * 2 - 1) - lp); d[i] = lp * Math.exp(-t * 3.1) * Math.min(1, t / .012) } }
  conv.buffer = ir; conv.connect(G(.55, mix)); const wet = F('highpass', 160, .5, conv)
  const noise = ctx.createBuffer(1, sr * 3, sr); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1 }
  const P = (x, dry, w) => { const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(G(dry, mix)); p.connect(G(w, wet)); return p }
  const env = (t, a, r, v, to) => { const g = G(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a, r / 4.6); return g }
  const osc = (f, t, e, to, ty = 'sine') => { const o = ctx.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(e); return o }
  const buf = (b, t, to, off = 0, dur) => { const q = ctx.createBufferSource(); q.buffer = b; q.connect(to); dur ? q.start(t, off, dur) : q.start(t, off); return q }
  const zatsu = (t, d, to) => buf(noise, t, to, R() * 2.4, d)

  /* 町の音：左右に二人・二つ・二か所 */
  const M = { ame: [P(-.25, .9, .3), P(.3, .9, .35), P(.05, .7, .5)], ashi: [P(-.22, 1, .12), P(.24, 1, .12)], tsukue: [P(-.12, 1, .16), P(.16, 1, .16)], densha: [P(-.3, .95, .25), P(.3, .95, .25)], fumikiri: [P(-.2, .8, .4), P(.24, .8, .4)], kaze: [P(-.35, .9, .4), P(.35, .9, .4), P(.05, .8, .45)] }
  const N = {
    ame(t, v, w) { const o = M.ame[w], f = [690, 930, 1240][w] * (.94 + .12 * R()), s = osc(f, t, t + .3, env(t, .002, .13, .3 * v, o)); s.frequency.exponentialRampToValueAtTime(f * 1.45, t + .05)
      osc(f * 2.42, t, t + .15, env(t, .001, .05, .1 * v, o)); zatsu(t, .06, F('bandpass', 2600 + w * 700, .9, env(t, .001, .035, .5 * v, o)))
      osc(168 - w * 14, t, t + .25, env(t, .002, .11, .2 * v, o)) },
    ashi(t, v, w) { const o = M.ashi[w], b = w ? 104 : 84, s = osc(b * 1.9, t, t + .28, env(t, .003, .12, .62 * v, o)); s.frequency.exponentialRampToValueAtTime(b, t + .035)
      zatsu(t, .1, F('bandpass', w ? 1250 : 880, .8, env(t, .002, .06, .62 * v, o))); zatsu(t + .052, .12, F('bandpass', w ? 3000 : 2300, .7, env(t + .052, .012, .06, .2 * v, o))) },
    tsukue(t, v, w) { const o = M.tsukue[w], b = w ? 236 : 178; for (const [h, g, d] of [[1, .55, .17], [1.74, .32, .11], [2.9, .2, .07], [4.6, .1, .04]]) osc(b * h * (.99 + .02 * R()), t, t + d * 2 + .05, env(t, .0015, d, g * v, o)); zatsu(t, .02, F('bandpass', 2100, .9, env(t, .001, .012, .5 * v, o))) },
    densha(t, v, w) { const o = M.densha[w], b = w ? 78 : 60, s = osc(b * 1.7, t, t + .35, env(t, .004, .17, .7 * v, o)); s.frequency.exponentialRampToValueAtTime(b, t + .05)
      zatsu(t, .12, F('bandpass', 420, .9, env(t, .003, .08, .6 * v, o))); for (const [f, g] of [[1130, .06], [1890, .04], [2710, .022]]) osc(f * (w ? 1.12 : 1), t, t + .3, env(t, .001, .1, g * v, o)) },
    /* 踏切の鐘：ファ♯（740Hz）に、少しずれた高さを重ねる。どの和音にも合う高さ */
    fumikiri(t, v, w) { const o = M.fumikiri[w]; for (const [f, g, d] of [[740, .29, .34], [740 * 1.053, .1, .16], [740 * 2.02, .1, .16], [740 * 2.76, .05, .09]]) osc(f, t, t + d * 1.6 + .05, env(t, .0015, d, g * v, o)); zatsu(t, .02, F('bandpass', 3400, .8, env(t, .001, .012, .16 * v, o))) },
    /* 風：ざわっと一つ。まん中の高さが上がって下がり、葉の粒がまばらに散る */
    kaze(t, v, w) { const o = M.kaze[w], g = env(t, .045, .5, .95 * v, o), f = F('bandpass', 520 + w * 90, .8, g); f.frequency.setValueAtTime(520 + w * 90, t); f.frequency.linearRampToValueAtTime(1250 + w * 160, t + .07); f.frequency.exponentialRampToValueAtTime(560, t + .6); zatsu(t, .8, f)
      const h = 3 + 6 * v | 0; for (let i = 0; i < h; i++) { const a = t + .02 + (i ? .42 * R() ** 1.6 : 0); zatsu(a, .05, F('bandpass', 3000 + 2600 * R(), 1.3, env(a, .003, .03, .34 * v * (i ? .4 + .6 * R() : 1), o))) } }
  }
  /* うしろの気配（雨の音・走る電車・道・部屋）。拍がそろうと、少し退く */
  const T0 = {}
  function toko(kind, on, t = ctx.currentTime, nagasa = .8) {
    let b = T0[kind]
    if (!b) { if (!on) return; const g = G(0, mix), q = ctx.createBufferSource(); q.buffer = noise; q.loop = true
      ;({ ame: () => { q.connect(F('bandpass', 3300, .35, G(.5, g))); q.connect(F('lowpass', 620, .4, G(.34, g))) }, densha: () => { q.connect(F('lowpass', 150, .7, G(1.5, g))); q.connect(F('bandpass', 760, .6, G(.12, g))) }, ashi: () => q.connect(F('bandpass', 480, .4, G(.14, g))), tsukue: () => q.connect(F('lowpass', 260, .5, G(.2, g))), fumikiri: () => { q.connect(F('lowpass', 190, .6, G(.7, g))); q.connect(F('bandpass', 640, .5, G(.1, g))) }, kaze: () => { q.connect(F('bandpass', 430, .5, G(.36, g))); q.connect(F('bandpass', 2700, .4, G(.2, g))) } })[kind](); q.start(t, 0); b = T0[kind] = { g, q } }
    b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(on ? .075 * on : 0, t, nagasa / 3); if (!on) { b.q.stop(t + nagasa * 2.5); delete T0[kind] }
  }
  /* ギター：弦をはじく音（カープラス・ストロング法） */
  const cache = {}
  const pluck = m => { if (cache[m]) return cache[m]
    const f = hz(m), p = sr / f, n = Math.floor(p - .5), fr = p - .5 - n, len = sr * 2.4 | 0, b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(n), ex = new Float32Array(n), pk = Math.max(1, n * .19 | 0); let lp = 0, mean = 0
    for (let i = 0; i < n; i++) { lp += .56 * ((R() * 2 - 1) - lp); ex[i] = lp } for (let i = 0; i < n; i++) { ring[i] = ex[i] - ex[(i + n - pk) % n]; mean += ring[i] } mean /= n; for (let i = 0; i < n; i++) ring[i] -= mean
    const damp = .001 ** (1 / (f * (m < 50 ? 4.2 : 2.9))), C = (1 - fr) / (1 + fr); let w = 0, ap = 0, px = 0, last = 0, peak = 0
    for (let i = 0; i < len; i++) { const x = ring[w], av = (x + last) * .5 * damp; last = x; const y = C * av + px - C * ap; px = av; ap = y; ring[w] = y; w = (w + 1) % n; d[i] = x; peak = Math.max(peak, Math.abs(x)) }
    for (let i = 0; i < len; i++) d[i] = d[i] / peak * Math.min(1, i / 24) * Math.min(1, (len - i) / (sr * .4))
    return cache[m] = b }
  const go = P(-.3, 1, .32), gb = F('peaking', 205, 1.1, F('peaking', 2700, .8, F('lowpass', 6800, .5, go), -4), 4)
  const co = P(.32, 1, .45), cb = F('peaking', 260, 1.3, F('peaking', 720, 1.5, F('peaking', 2400, 1.8, F('lowpass', 5200, .5, co), -6), 3), 4)
  function gt(t, m, v, low) { const g = G(v * (low ? .85 : .8), gb); g.gain.setValueAtTime(g.gain.value, t + (low ? .9 : .7)); g.gain.setTargetAtTime(0, t + (low ? .9 : .7), .35); buf(pluck(m), t, g); zatsu(t, .02, F('bandpass', 3200, .8, env(t, .001, .012, .05 * v, gb))) }
  function vc(t, m, d, v) { const f = hz(m), e = t + d + .7, a = Math.min(.22, d * .2), g = G(0, cb), lp = F('lowpass', 700, .6, g), V = .14 * v
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V * .8, t + a); g.gain.linearRampToValueAtTime(V, t + d * .55); g.gain.linearRampToValueAtTime(V * .7, t + d * .92); g.gain.setTargetAtTime(0, t + d * .92, .13)
    lp.frequency.setValueAtTime(600, t); lp.frequency.linearRampToValueAtTime(1750, t + d * .5); lp.frequency.linearRampToValueAtTime(850, t + d)
    const vb = ctx.createOscillator(), vg = G(0); vb.frequency.value = 5.1; vg.gain.setValueAtTime(0, t + Math.min(.4, d * .3)); vg.gain.linearRampToValueAtTime(8, t + Math.min(1.3, d * .7)); vb.connect(vg); vb.start(t); vb.stop(e)
    for (const [dt, k] of [[-3, .5], [4, .42]]) { const o = osc(f, t, e, G(k, lp), 'sawtooth'); o.detune.value = dt; vg.connect(o.detune) }
    osc(f, t, e, G(.35, lp)); const z = G(.022 * v, cb), s = env(t, .05, .5, 1, z); s.gain.setTargetAtTime(.35, t + .1, .2); s.gain.setTargetAtTime(0, t + d * .9, .08); const q = ctx.createBufferSource(); q.buffer = noise; q.loop = true; q.connect(F('bandpass', 1900, .7, s)); q.start(t, R()); q.stop(e) }
  /* 録音のギター：いちばん近い高さを、二通りかわるがわる */
  const rg = F('peaking', 240, 1, F('highpass', 70, .6, go), -2), rc = F('highpass', 55, .6, F('highshelf', 3400, .7, co, -4)); let kai = 0
  function rgt(t, m, v, low) { const k = chikai(GT, m), g = G(v * 1.55 * (low ? .85 : .8), rg), q = ctx.createBufferSource(); g.gain.setValueAtTime(g.gain.value, t + (low ? .9 : .7)); g.gain.setTargetAtTime(0, t + (low ? .9 : .7), .35)
    q.buffer = moto.b; q.playbackRate.value = 2 ** ((m - k) / 12); q.connect(g); q.start(t, moto.z + GT[k][kai++ % 2], k < 52 ? 1.85 : 1.75) }
  /* 録音のチェロ：弓で鳴りはじめ、のびている所をくり返す。終わりは、つぎの弓に重なるまで伸ばす */
  function rvc(t, m, d, v, yumi) { const k = chikai(VC, m), [a, s, z] = VC[k][yumi ? 1 : 0], q = ctx.createBufferSource(), g = G(0, rc), r = 2 ** ((m - k) / 12), V = .232 * v, e = t + d / .97
    q.buffer = moto.b; q.loop = true; q.loopStart = moto.z + s; q.loopEnd = moto.z + z; q.playbackRate.setValueAtTime(r, t); q.connect(g); q.start(t, moto.z + a); q.stop(e + .7)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V * .92, t + .03); g.gain.linearRampToValueAtTime(V, t + d * .5); g.gain.linearRampToValueAtTime(V * .84, e); g.gain.setTargetAtTime(0, e, .12)
    const vb = ctx.createOscillator(), vg = G(0, q.playbackRate); vb.frequency.value = 5.1; vg.gain.setValueAtTime(0, t + Math.min(.4, d * .3)); vg.gain.linearRampToValueAtTime(r * .0045, t + Math.min(1.3, d * .7)); vb.connect(vg); vb.start(t); vb.stop(e + .7) }
  /* 録音か合成かは、二人の最初の音で一度だけ決める */
  let moto
  const narasu = (e, t = e.t) => { if (e.s === 'machi') return N[e.kind](t, e.v, e.w); if (moto === undefined) moto = taba
    if (e.s === 'gt') moto ? rgt(t, e.m, e.v, e.low) : gt(t, e.m, e.v, e.low); else moto ? rvc(t, e.m, e.d, e.v, e.yumi) : vc(t, e.m, e.d, e.v) }
  /* 叩いた合図：ちいさな木の音 */
  const tan = (t = ctx.currentTime) => { osc(620, t, t + .1, env(t, .001, .05, .16, mix)); osc(1540, t, t + .06, env(t, .001, .025, .07, mix)) }
  return { narasu, toko, tan, vol: vol.gain, pluck, moto: () => moto }
}
window.MACHI = { yomu, yometa: () => !!taba, MachiOto, TANE, kumu, machi, oru, ran, bara, MAE, AI, ATO, ZEN }
})()
