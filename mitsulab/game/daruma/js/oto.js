/* © mitsulab. 音。録った音は使わず、その場で作る */
let C, M, kiru = false; const t0 = () => C.currentTime + .005;
/* 音の装置を開くのは 0.4秒ほど止まるので、画を読んでいる間に junbi() で先に開く（まだ鳴らない）。押した時は、鳴らし始めるだけ */
export const hiraku = () => { junbi(); if (C && C.state !== 'running') C.resume(); };
export const junbi = () => { if (C) return; const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K(); M = C.createGain(); M.gain.value = kiru ? 0 : .5; const s = C.createDynamicsCompressor(); M.connect(s).connect(C.destination); };
export const kirikae = () => { kiru = !kiru; if (C) M.gain.setTargetAtTime(kiru ? 0 : .5, C.currentTime, .02); return kiru; };
const rin = (hz, t, g, l, sube = 1, kata = 'sine', nobi = .07) => { const o = C.createOscillator(), e = C.createGain(); o.type = kata; o.frequency.setValueAtTime(hz, t); if (sube !== 1) o.frequency.exponentialRampToValueAtTime(hz * sube, t + nobi); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .005); e.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(e).connect(M); o.start(t); o.stop(t + l + .05); };
const ok = f => (...a) => { if (C && C.state === 'running' && !kiru) f(...a); };
const FU = [440, 440, 440, 392, 440, 523, 440, 392, 330, 392];
/* 一字ずつ、木琴のような音で。子によって高さがちがう */
export const ji = ok((i, ban) => { const h = FU[i] * [1, .75, 1.5][ban], t = t0(); rin(h, t, .20, .24); rin(h * 4, t, .035, .06); });
export const furimuku = ok(ban => { const h = [660, 495, 990][ban], t = t0(); rin(h, t, .16, .3, 1.5, 'triangle'); });
/* 声：高い所から、すっと下がる。はじめの一つは強く、返りは、おくれて小さく */
export const koe = ok(kyori => { const t = t0(); rin(4200, t, .13, .10, .42, 'sine', .06); rin(3900, t + Math.max(.12, kyori / 1.5), .035, .10, .45, 'sine', .06); });
export const mitsu = ok(() => { const t = t0(); rin(300, t, .22, .22, .62, 'triangle', .14); rin(220, t + .13, .2, .3, .7, 'triangle', .16); });
export const haneru = ok(() => rin(240, t0(), .14, .18, 2.2, 'sine', .11));
export const kachi = ok(ban => { const t = t0() + .45, L = [[523, 659, 784], [523, 659, 784, 880], [523, 659, 784, 1047, 1319]][ban]; L.forEach((h, i) => { rin(h, t + i * .095, .17, .5); rin(h * 2, t + i * .095, .04, .2); }); });
export const ayumi = ok(() => rin(170 + Math.random() * 30, t0(), .05, .05));
