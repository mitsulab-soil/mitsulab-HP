/* © mitsulab. 音。すべて、その場で計算して作る（鈴・木・葉）。はじめは鳴らない。音の釦で鳴る */
let C = null, M = null, on = false;
const O = [0, 2, 4, 7, 9], hz = n => 392 * 2 ** ((O[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
const yo = () => { if (C) return; C = new (window.AudioContext || window.webkitAudioContext)(); M = C.createGain(); M.gain.value = .5; const d = C.createDelay(.5), g = C.createGain(), f = C.createBiquadFilter(); d.delayTime.value = .19; g.gain.value = .22; f.type = 'lowpass'; f.frequency.value = 2600; M.connect(C.destination); M.connect(d); d.connect(f); f.connect(g); g.connect(d); g.connect(C.destination); };
const oto = (f, t, L, g, ty = 'sine') => { const o = C.createOscillator(), a = C.createGain(); o.type = ty; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + L); o.connect(a); a.connect(M); o.start(t); o.stop(t + L + .02); return o; };
/* 鈴：倍音が、少しずつずれている */
const suzu = (n, t = 0, g = .16) => { const s = C.currentTime + t, f = hz(n); [[1, 1.3, 1], [2.01, .8, .42], [3.03, .42, .24], [5.4, .16, .12]].forEach(([k, L, a]) => oto(f * k, s, L, g * a)); };
/* 木：短く、まるい */
const ki = (n, t = 0, g = .3) => { const s = C.currentTime + t, f = hz(n) / 2, o = oto(f, s, .16, g, 'triangle'); o.frequency.setValueAtTime(f * 1.9, s); o.frequency.exponentialRampToValueAtTime(f, s + .022); oto(f * 3.9, s, .035, g * .35); };
/* 葉・風：ざらっとした音 */
const ha = (t = 0, L = .7, g = .1, a = 500, b = 3200) => { const s = C.currentTime + t, n = C.sampleRate * L | 0, B = C.createBuffer(1, n, C.sampleRate), d = B.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) ** 1.4; const o = C.createBufferSource(), f = C.createBiquadFilter(), v = C.createGain(); o.buffer = B; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(a, s); f.frequency.exponentialRampToValueAtTime(b, s + L); v.gain.value = g; o.connect(f); f.connect(v); v.connect(M); o.start(s); };
const N = {
  sawaru: () => ki(3, 0, .22), kuru: n => { ki(1 + n, 0, .16); ki(3 + n, .09, .16); }, hirogaru: () => { ha(0, 1.4, .13, 260, 2600); [0, 2, 4, 6].forEach((n, i) => suzu(n, .1 + i * .13, .06)); },
  mieru: () => { ha(0, 1.8, .1, 300, 3600); for (let i = 0; i < 17; i++) ki(i % 9, .18 + i * .085, .13); suzu(10, 1.6, .12); }, tou: () => suzu(5, 0, .08), eda: i => ki(4 + i * 2, 0, .15),
  atari: n => { const L = [[0, 2, 4, 5], [2, 4, 5, 7], [4, 5, 7, 9, 10]][Math.min(2, n - 1)] || [0, 2, 4, 5]; L.forEach((v, i) => { suzu(v, i * .085, .17); ki(v, i * .085, .2); }); for (let i = 0; i < 6 + n * 5; i++) ki(5 + Math.random() * 6 | 0, .45 + Math.random() * 1.3, .05); ha(.2, 1.1, .06); },
  hazure: () => { ki(2, 0, .24); ki(1, .12, .24); ki(-1, .26, .26); suzu(3, .62, .05); }, iwai: () => { [0, 2, 4, 5, 7, 9, 10, 12].forEach((v, i) => { suzu(v, i * .11, .15); ki(v, i * .11, .18); }); for (let i = 0; i < 46; i++) ki(3 + Math.random() * 9 | 0, .9 + Math.random() * 3.4, .05); ha(.3, 2.4, .08); }, tomoru: () => suzu(9, 0, .09), ha: () => ha(0, .25, .05, 900, 2600),
};
export const Oto = new Proxy({ get on() { return on; }, kaeru(v) { on = v; if (on) { yo(); C.resume(); N.kuru(1); } else C?.suspend(); return on; } }, { get: (o, k) => k in o ? o[k] : (...a) => { if (on && C) try { N[k]?.(...a); } catch (e) { console.warn(k, e.message); } } });
