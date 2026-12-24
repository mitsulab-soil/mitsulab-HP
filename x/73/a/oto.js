/* © mitsulab. 計算する地球：音（風・雨・歌）
   風の音は、雑音を、草・葉・耳もとの高さに削って作る。強さのむらは、草の揺れと同じ式（mura）なので、草が伏せたときに音がふくらむ。 */
/* 64×64 の乱数の表。画面の側（草の揺れ）も、同じ表を読む */
const tane = s => () => ((s = Math.imul(s, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
export const NZ = new Float32Array(4096); { const r = tane(20261223); for (let i = 0; i < 4096; i++) NZ[i] = r(); }
const rnd = (x, y) => NZ[(y & 63) * 64 + (x & 63)];
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), a = rnd(i, j), b = rnd(i + 1, j), c = rnd(i, j + 1), d = rnd(i + 1, j + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };
export const mura = (x, z, dir, t) => { const a = x * dir[0] + z * dir[1], b = -x * dir[1] + z * dir[0], q = Math.max(0, Math.min(1, (vn(a * .34 - t * 1.55, b * .20) * .66 + vn(a * .95 - t * 3.4 + 7, b * .55 + 7) * .34 - .22) / .58)); return q * q * (3 - 2 * q); };
/* 高いほど弱い雑音（ピンクノイズ）。つなぎ目は重ねて消す。画面とは別の係（kaze_w.js）で先に作っておく */
export function zatsuon(sec, seed, sr = 48000) {
  const n = Math.round(sec * sr), f = Math.round(.4 * sr), r0 = tane(seed), r = () => r0() * 2 - 1, out = [];
  for (let c = 0; c < 2; c++) { const o = new Float32Array(n + f); let a = 0, b = 0, d = 0, e = 0, g = 0, h = 0, k = 0; for (let i = 0; i < n + f; i++) { const w = r(); a = .99886 * a + w * .0555179; b = .99332 * b + w * .0750759; d = .969 * d + w * .153852; e = .8665 * e + w * .3104856; g = .55 * g + w * .5329522; h = -.7616 * h - w * .016898; o[i] = (a + b + d + e + g + h + k + w * .5362) * .11; k = w * .115926; } for (let i = 0; i < f; i++) o[i] = o[i] * Math.sqrt(i / f) + o[n + i] * Math.sqrt(1 - i / f); out.push(o.subarray(0, n)); }
  return out; }
const wa = (ac, b, sec) => { const f = Math.round(sec * b.sampleRate), n = b.length - f, o = ac.createBuffer(b.numberOfChannels, n, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) { const x = b.getChannelData(c), y = o.getChannelData(c); y.set(x.subarray(0, n)); for (let i = 0; i < f; i++) y[i] = x[i] * Math.sqrt(i / f) + x[n + i] * Math.sqrt(1 - i / f); } return o; };
/* Z＝雑音（左右）、ha＝葉のざわめきの録音（あとから届いてもよい） */
export function kazeOto(ac, out, Z, ha) {
  const buf = ac.createBuffer(2, Z[0].length, 48000), v = []; Z.forEach((x, c) => buf.copyToChannel(x, c));
  const add = (src, type, f, q, pan, rate, off) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = src; s.loop = true; s.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; p.pan.value = pan; s.connect(b).connect(g).connect(p).connect(out); s.start(0, off); return [b.frequency, g.gain]; };
  v.push(add(buf, 'lowpass', 170, .3, 0, .8, 0), add(buf, 'bandpass', 420, .55, 0, 1, 2.1), add(buf, 'bandpass', 3300, .5, .12, 1.03, 4.2), add(buf, 'highpass', 5200, .4, -.05, .97, 6.3));
  let ki = null; ha?.then(b => { ki = add(wa(ac, b, 1.2), 'lowpass', 7000, .3, -.5, 1, 1.5); });
  /* 足もとのむら g、木のところのむら k、強さ w（0〜1） */
  return { set(g, k, w, t = ac.currentTime) { const G = [w * (.10 + .34 * g), w * (.05 + .62 * g * g), w * (.030 + .40 * g), w * (.008 + .17 * g * g)], F = [130 + 90 * g, 300 + 420 * g, 2700 + 1500 * g, 5000]; v.forEach(([f, a], i) => { f.setTargetAtTime(F[i], t, .16); a.setTargetAtTime(G[i], t, i ? .10 : .20); }); if (ki) { ki[0].setTargetAtTime(3200 + 6000 * k, t, .2); ki[1].setTargetAtTime(w * (.22 + 1.15 * k), t, .16); } } };
}
/* 雨：さあっという細かい音と、近くの葉に落ちる粒。w＝強さ（0〜1） */
export function amatsubu() { const sr = 48000, n = sr * 5, r = tane(4127), out = [];
  for (let c = 0; c < 2; c++) { const o = new Float32Array(n); out.push(o); for (let k = 0; k < 720; k++) { const s = r() * n | 0, a = (.05 + .95 * r() ** 6) * .55, l = 90 + 420 * r() | 0, m = .25 + .5 * r(), w = 6.2832 * (900 + 3600 * r()) / sr; let y = 0; for (let i = 0; i < l; i++) { y += ((r() * 2 - 1) - y) * m; o[(s + i) % n] += a * (y * 1.3 + .22 * Math.sin(w * i)) * Math.exp(-5.5 * i / l) * Math.min(1, i / 6); } } }
  return out; }
export function ameOto(ac, out, Z, tb = amatsubu()) {
  const sr = 48000, buf = ac.createBuffer(2, Z[0].length, sr), tsubu = ac.createBuffer(2, tb[0].length, sr); Z.forEach((x, c) => buf.copyToChannel(x, c)); tb.forEach((x, c) => tsubu.copyToChannel(x, c));
  const add = (b, type, f, q, off) => { const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(0, off); return g.gain; }, v = [add(buf, 'highpass', 4200, .3, 1.1), add(buf, 'bandpass', 1300, .35, 3.3), add(tsubu, 'highpass', 500, .3, 0)];
  return { set(w, t = ac.currentTime) { [.30 * w, .16 * w * w, .20 + .75 * w].forEach((x, i) => v[i].setTargetAtTime(w > .004 ? x * (i > 1 ? Math.min(1, w * 5) : 1) : 0, t, .3)); } };
}
/* 歌：遠くから届く、はじく弦と笛。響きも計算で作る。音の高さと長さは「世界を聴く。」と同じ */
export const UTA = [
  { t: ['さくらさくら', 'Sakura Sakura'], k: ['日本', 'Japan'], lat: 36, lon: 139, g: 0, s: [9, 9, 11, 9, 9, 11, 9, 11, 12, 11, 9, 11], b: [2, 2, 4, 2, 2, 4, 2, 2, 2, 2, 2, 1] },
  { t: ['セイキロスの墓碑銘', 'The Seikilos Epitaph'], k: ['トルコ', 'Türkiye'], lat: 38, lon: 28, g: 0, s: [9, 16, 16, 13, 14, 16, 14, 13, 14, 16, 14, 13], b: [1, 2, 3, 1, 1, 1, 3, 2, 1, 1, 1, 1] },
  { t: ['フレール・ジャック', 'Frère Jacques'], k: ['フランス', 'France'], lat: 47, lon: 2, g: 1, s: [0, 2, 4, 0, 0, 2, 4, 0, 4, 5, 7, 4], b: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 2] },
  { t: ['おおスザンナ', 'Oh! Susanna'], k: ['米国', 'the United States'], lat: 38, lon: -82, g: 0, s: [0, 2, 4, 7, 7, 9, 7, 4, 0, 2, 4, 4], b: [1, 1, 2, 2, 3, 1, 1, 3, 2, 2, 1, 3] }];
export function hibiki(sr) { const n = Math.round(sr * 2.4), r = tane(88), out = []; for (let c = 0; c < 2; c++) { const d = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((r() * 2 - 1) - y) * (.75 - .6 * t); d[i] = y * Math.exp(-5.4 * t) * Math.min(1, i / 900); } out.push(d); } return out; }   // 広い所の響き
export function utaOto(ac, out, IR) {
  const sr = ac.sampleRate, H = IR?.[sr] || hibiki(sr), ir = ac.createBuffer(2, H[0].length, sr), r = tane(89), con = ac.createConvolver(), tooi = ac.createBiquadFilter(), kara = ac.createGain(), nure = ac.createGain(), gen = new Map();
  H.forEach((x, c) => ir.copyToChannel(x, c)); con.buffer = ir; tooi.type = 'lowpass'; tooi.frequency.value = 3400; tooi.Q.value = .2; kara.gain.value = .86; nure.gain.value = .76; tooi.connect(kara).connect(out); tooi.connect(con).connect(nure).connect(out);
  const hajiku = hz => { if (gen.has(hz)) return gen.get(hz); const m = Math.round(sr * 2.2), b = ac.createBuffer(1, m, sr), d = b.getChannelData(0), N = sr / hz, L = Math.floor(N - .5), fr = N - .5 - L, l = new Float32Array(L + 1); let y = 0; for (let i = 0; i <= L; i++) { y += ((r() * 2 - 1) - y) * .5; l[i] = y; } { let a = 0; for (const x of l) a += x; a /= L + 1; for (let i = 0; i <= L; i++) l[i] -= a; } let p = 0, last = 0; for (let i = 0; i < m; i++) { const q = (p + 1) % (L + 1), x = l[p] * fr + l[q] * (1 - fr), z = (x + last) * .5 * .9965; last = x; d[i] = l[p]; l[p] = z; p = q; } let mx = 0; for (let i = 0; i < 4000; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < m; i++) d[i] *= Math.min(1, i / 60) * Math.min(1, (m - i) / 4000) / mx; gen.set(hz, b); return b; };
  /* t＝鳴る時刻、g：0 はじく弦・1 笛 */
  return { oto(t, han, sec, pan, vol, g) { const hz = 261.63 * 2 ** ((han - 5) / 12), G = ac.createGain(), p = ac.createStereoPanner(); p.pan.value = pan; G.connect(p).connect(tooi);
      if (!g) { const s = ac.createBufferSource(); s.buffer = hajiku(hz); s.connect(G); G.gain.value = vol * .55; s.start(t); return; }
      const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5.1; vg.gain.value = 0; vg.gain.setTargetAtTime(hz * .006, t + .22, .15); v.connect(vg); for (const [k, a] of [[1, .5], [2, .10], [3, .035]]) { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = hz * k; h.gain.value = a; vg.connect(o.frequency); o.connect(h).connect(G); o.start(t); o.stop(t + sec + .5); } v.start(t); v.stop(t + sec + .5); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(vol * .62, t + .07); G.gain.setTargetAtTime(vol * .5, t + .07, .2); G.gain.setTargetAtTime(0, t + sec * .92, .09); } };
}
