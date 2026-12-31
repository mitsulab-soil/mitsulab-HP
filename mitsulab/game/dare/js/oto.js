/* © mitsulab. 音。録った音は使わず、その場で作る。答える前は、だれの世界でも同じ音（ヒントにしない）。答えたあとに、その子の音が鳴る */
let C, M, B, kiru = false; const t0 = () => C.currentTime + .005;
/* 音の装置を開くのは少し止まるので、先に開いておく（まだ鳴らない）。押した時は、鳴らし始めるだけ */
export const junbi = () => { if (C) return; const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K(); M = C.createGain(); M.gain.value = kiru ? 0 : .5; const s = C.createDynamicsCompressor(); M.connect(s).connect(C.destination); B = C.createBuffer(1, C.sampleRate * .6, C.sampleRate); const d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
export const hiraku = () => { junbi(); if (C && C.state !== 'running') C.resume(); };
export const kirikae = () => { kiru = !kiru; if (C) M.gain.setTargetAtTime(kiru ? 0 : .5, C.currentTime, .02); return kiru; };
const rin = (hz, t, g, l, sube = 1, kata = 'sine', nobi = .07) => { const o = C.createOscillator(), e = C.createGain(); o.type = kata; o.frequency.setValueAtTime(hz, t); if (sube !== 1) o.frequency.exponentialRampToValueAtTime(hz * sube, t + nobi); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .005); e.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(e).connect(M); o.start(t); o.stop(t + l + .05); };
const saa = (hz, t, g, l, sube = 1, q = .9) => { const o = C.createBufferSource(), f = C.createBiquadFilter(), e = C.createGain(); o.buffer = B; f.type = 'bandpass'; f.frequency.setValueAtTime(hz, t); if (sube !== 1) f.frequency.exponentialRampToValueAtTime(hz * sube, t + l); f.Q.value = q; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + l * .3); e.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(f).connect(e).connect(M); o.start(t); o.stop(t + l + .03); };
const ok = f => (...a) => { if (C && C.state === 'running' && !kiru && !document.hidden) f(...a); };
/* 世界がひらく・触れる */
export const aku = ok(() => { const t = t0(); saa(420, t, .30, .55, 3.2); rin(392, t, .10, .5); rin(587, t + .10, .08, .6); });
export const sawaru = ok(() => rin(440, t0(), .07, .22, 1.12, 'sine', .1));
export const atari = ok(n => { const t = t0(); [523, 659, 784, 1047, 1319].slice(0, 2 + Math.min(3, n)).forEach((h, i) => { rin(h, t + i * .095, .15, .5); rin(h * 2, t + i * .095, .035, .2); }); });
export const chigau = ok(() => { const t = t0(); rin(330, t, .13, .18, .84, 'triangle', .12); rin(262, t + .17, .12, .26, .84, 'triangle', .16); });
export const owari = ok(() => { const t = t0() + .25; [392, 523, 659, 784].forEach((h, i) => rin(h, t + i * .15, .12, .8)); });
/* その子の音。カエル＝のどの声、コウモリ＝高い声と小さな返り（耳に聞こえる高さに下げた）、犬＝鼻、雨＝しずく、ひと＝足音 */
const NE = {
  kero: t => { for (let i = 0; i < 7; i++) rin(170 + i * 6, t + i * .034, .13, .045, 1.1, 'triangle', .03); },
  kou: t => { rin(4200, t, .10, .10, .42, 'sine', .06); rin(3900, t + .34, .03, .10, .45, 'sine', .06); },
  kun: t => { [0, .17, .34].forEach(d => saa(1500, t + d, .22, .12, .7, 1.4)); },
  ame: t => { rin(900, t + .28, .13, .16, 1.9, 'sine', .05); rin(1300, t + .37, .04, .10, 1.4, 'sine', .05); },
  hito: t => { [0, .42].forEach(d => { saa(700, t + d, .20, .09, .6); rin(110, t + d, .08, .08, .7); }); } };
export const ko = ok(n => NE[n]?.(t0()));
