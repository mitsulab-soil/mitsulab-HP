/* © mitsulab. 音。録った音は使わず、その場で作る */
let C, M, B, kiru = false; const t0 = () => C.currentTime + .005;
/* 音の装置を開くのは 0.4秒ほど止まるので、先に開いておく（まだ鳴らない）。押した時は、鳴らし始めるだけ */
export const junbi = () => { if (C) return; const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K(); M = C.createGain(); M.gain.value = kiru ? 0 : .5; const s = C.createDynamicsCompressor(); M.connect(s).connect(C.destination); B = C.createBuffer(1, C.sampleRate * .3, C.sampleRate); const d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
export const hiraku = () => { junbi(); if (C && C.state !== 'running') C.resume(); };
export const kirikae = () => { kiru = !kiru; if (C) M.gain.setTargetAtTime(kiru ? 0 : .5, C.currentTime, .02); return kiru; };
const rin = (hz, t, g, l, sube = 1, kata = 'sine', nobi = .07) => { const o = C.createOscillator(), e = C.createGain(); o.type = kata; o.frequency.setValueAtTime(hz, t); if (sube !== 1) o.frequency.exponentialRampToValueAtTime(hz * sube, t + nobi); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .005); e.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(e).connect(M); o.start(t); o.stop(t + l + .05); };
const saa = (hz, t, g, l) => { const o = C.createBufferSource(), f = C.createBiquadFilter(), e = C.createGain(); o.buffer = B; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = .9; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .008); e.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(f).connect(e).connect(M); o.start(t, Math.random() * .15); o.stop(t + l + .03); };
const ok = f => (...a) => { if (C && C.state === 'running' && !kiru) f(...a); };
const ON = [392, 440, 523, 587, 659, 784, 880];
/* 落ち葉をふむ */
export const ayumi = ok(() => saa(2300 + Math.random() * 1500, t0(), .09, .07));
/* 太陽が、時の目盛り（五分ごと）をこえる。高さが、高い音になる */
export const hi = ok(k => rin(ON[Math.max(0, Math.min(6, k))] / 2, t0(), .07, .22, 1, 'triangle'));
export const mabushii = ok(() => { const t = t0(); rin(1320, t, .13, .5, .5, 'triangle', .32); rin(1980, t, .05, .3); });
export const tsunagu = ok(() => { const t = t0(); rin(523, t, .12, .3); rin(784, t + .09, .12, .42); });
export const nakama = ok(() => { const t = t0(); rin(330, t, .14, .16, 2, 'sine', .1); [659, 880].forEach((h, i) => rin(h, t + .14 + i * .1, .13, .4)); });
export const tsuita = ok(n => { const t = t0(); [523, 659, 784, 1047].slice(0, 3 + (n > 2)).forEach((h, i) => { rin(h, t + i * .1, .15, .55); rin(h * 2, t + i * .1, .035, .2); }); });
export const owari = ok(n => { const t = t0() + .5; [392, 523, 587, 659, 784, 1047, 1319].slice(0, n + 1).forEach((h, i) => { rin(h, t + i * .16, .14, .8); rin(h * 2, t + i * .16, .03, .25); }); });
