/* © mitsulab. 立体音響。音は世界の側に置き、見回すと耳に届く向きが変わる。
   「音」の働きを外すと、同じ音が、向きと輪郭を失った響きになる。 */
let ac, an, ab, out, wet, dry, clear, blur, on = false, base, cbk, L = {}, V = [], at = p => p, AN = [], lastN = 0;
const HZ = [146.83, 220, 261.63, 329.63, 392, 493.88];               // 六つの働きに一音ずつ。そろうと一つの和音になる
const NODE = { 1: 146.83, 2: 220, 3: 261.63, 4: 329.63, 5: 392, 6: 493.88, 7: 587.33, 9: 587.33, 11: 73.42, 12: 146.83, 13: 293.66, 14: 440, 16: 196, 19: 440, 20: 164.81, 21: 659.25 }; // 発火した場所の音。通り道をたどると、短い旋律になる
const PLACE = { bird1: [6, 10, 3], bird2: [-9, 7, 5], wind1: [-9, 14, 5], wind2: [12, 6, 6], kasa: [0, 10, -2] };
const now = () => ac.currentTime, ramp = (p, v, t = .4) => { p.cancelScheduledValues(now()); p.setTargetAtTime(v, now(), t / 3); };
const deguchi = () => { if (ac?.sinkId?.type === 'none') ac.setSinkId('').catch(() => { }); };
function pan(p, ref = 6) { const n = ac.createPanner(); n.panningModel = 'HRTF'; n.distanceModel = 'inverse'; n.refDistance = ref; n.rolloffFactor = .7; put(n, p); return n; }
function put(n, p) { if (n.positionX) { n.positionX.value = p[0]; n.positionY.value = p[1]; n.positionZ.value = p[2]; } else n.setPosition(...p); }
function* ir(sec, dec) { const n = ac.sampleRate * sec | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let z = 0; for (let i = 0; i < n; i++) { const t = i / n, w = (Math.random() * 2 - 1) * Math.pow(1 - t, dec), k = .55 - .47 * t; z += (w - z) * k; d[i] = z * (i < 900 ? i / 900 : 1); if (i % 22050 === 22049) yield; } } return b; }
/* 音の用意は重いので、少しずつ進める。途中で鳴らすときは、残りを一度に済ませる */
let G = null, sumi = false, yobi = false; const yoi = all => { G ||= build(); let r; do r = G.next(); while (all && !r.done); return sumi ||= r.done; };
function* build() {
  ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive', sinkId: { type: 'none' } }); /* 出口をつながずに作れば、画面が止まらない（つなぐのは deguchi。この形を知らないブラウザでは、はじめからつながる） */ out = ac.createGain(); out.gain.value = 0; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 3; cp.attack.value = .01; cp.release.value = .3; out.connect(cp).connect(ac.destination); an = ac.createAnalyser(); an.fftSize = 512; ab = new Float32Array(512); out.connect(an); yield;
  wet = ac.createConvolver(); { const b = yield* ir(4.6, 2.6); yield; wet.buffer = b; yield; } const wg = ac.createGain(); wg.gain.value = .5; wet.connect(wg).connect(out); dry = ac.createGain(); dry.connect(out);
  /* 世界の音：はっきり（向きあり）と、ぼやけ（向きなし）の二つの道 */
  L.clear = ac.createGain(); L.clear.gain.value = 0; L.clear.connect(dry); const s = ac.createGain(); s.gain.value = .16; L.clear.connect(s).connect(wet); L.blur = ac.createGain(); L.blur.gain.value = .5; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340; lp.Q.value = .4; const mono = ac.createGain(); mono.channelCount = 1; mono.channelCountMode = 'explicit'; L.in = ac.createGain(); L.in.connect(mono).connect(lp).connect(L.blur).connect(dry); L.blur.connect(wet); yield;
  for (const [f, ps, g] of [['kaze', ['wind1', 'wind2'], .85], ['suzume', ['bird1', 'bird2'], .5]]) fetch(base + f + '.m4a').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => ps.forEach((k, i) => { const q = ac.createBufferSource(), v = ac.createGain(), p = pan(PLACE[k]); q.buffer = b; q.loop = true; q.playbackRate.value = 1 + i * .035; v.gain.value = g * (i ? .7 : 1); q.connect(v); v.connect(p).connect(L.clear); v.connect(L.in); if (!i) meter(v, f === 'suzume' ? 0 : 1); q.start(0, b.duration * i * .43); L[k] = p; })).catch(() => { });
  L.kasa = ac.createGain(); { const p = pan(PLACE.kasa), b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; L.noise = b; L.kasa.connect(p).connect(L.clear); L.kasa.connect(L.in); meter(L.kasa, 2); }
  yield;
  /* 脳の側：働き一つに一つの声 */
  L.brain = ac.createGain(); L.brain.gain.value = .8; L.brain.connect(dry); L.brain.connect(wet);
  HZ.forEach((f, i) => { const g = ac.createGain(), p = pan([0, 0, 0], 3), lf = ac.createOscillator(), lg = ac.createGain(), bq = ac.createBiquadFilter(); g.gain.value = 0; bq.type = 'lowpass'; bq.frequency.value = f * 3.2; bq.Q.value = .6; [[1, .5, -3], [1.0, .5, 4], [2, .14, 2], [3, .05, -2]].forEach(([m, a, d]) => { const o = ac.createOscillator(), h = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m * .5; o.detune.value = d + i; h.gain.value = a; o.connect(h).connect(bq); o.start(); }); const br = ac.createGain(); br.gain.value = .75; lf.frequency.value = .05 + i * .017; lg.gain.value = .25; lf.connect(lg).connect(br.gain); lf.start(); bq.connect(br).connect(g).connect(p).connect(L.brain); V.push({ g, p, on: false }); });
  yield;
  /* 低い息づかい */
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 36.7; o2.frequency.value = 55.2; g.gain.value = .035; o.connect(g); o2.connect(g); g.connect(dry); o.start(); o2.start(); L.low = g;
  tick();
}
/* 音のする所ごとの大きさをはかる */
function meter(n, i) { const a = ac.createAnalyser(); a.fftSize = 512; n.connect(a); AN[i] = a; }
/* 落ち葉が道をころがる音 */
function kasa() { let t = now() + .02; for (let k = 0, m = 3 + Math.random() * 5 | 0; k < m; k++) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = .02 + Math.random() * .05; s.buffer = L.noise; f.type = 'bandpass'; f.frequency.value = 2600 + Math.random() * 3800; f.Q.value = 1.1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.10 + .16 * Math.random(), t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + l); s.connect(f).connect(g).connect(L.kasa); s.start(t, Math.random() * .8, l + .02); t += .05 + Math.random() * .13; } }
/* 神経の信号を思わせる短い粒（模式）。灯っている働きの場所から鳴る */
function grain(f, p, g, len = .05, type = 'sine', to) { const o = ac.createOscillator(), a = ac.createGain(), n = pan(p, 3), t = now() + .02; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + Math.min(.004, len * .2)); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(n); n.connect(dry); n.connect(wet); o.start(t); o.stop(t + len + .02); o.onended = () => n.disconnect(); }
function tick() { if (!ac) return; if (on && !document.hidden) { if (Math.random() < .09) kasa(); } setTimeout(tick, 190 + Math.random() * 170); }
export const Sound = {
  init(b, f, g, o) { base = b; cbk = f; if (g) at = g; if (o) { const s = (q, r) => q.map(x => x * r); PLACE.bird1 = s(o[0], 10); PLACE.bird2 = s(o[1], 14); PLACE.wind1 = s(o[1], 11); PLACE.wind2 = s(o[0], 15); PLACE.kasa = s(o[2], 9); } document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : on && ac.resume(); }); },
  prep() { const f = () => { if (sumi) return; const e = yoi(false); if (!on && !yobi) ac.suspend(); if (e) deguchi(); else window.requestIdleCallback ? requestIdleCallback(f, { timeout: 250 }) : setTimeout(f, 30); }; f(); },
  wake() { if (this.off) return; if (!sumi) { if (yobi) return; yobi = true; if (!ac) yoi(false); ac.resume(); setTimeout(() => { yoi(true); this.wake(); }, 40); return; } deguchi(); /* 押した変化を先に見せて、そのあとで鳴らす */ if (!on) { on = true; ac.resume(); ramp(out.gain, .85, 1.6); cbk?.(true); this.sync(); } },
  toggle() { if (!ac) { this.off = false; this.wake(); return true; } if (!sumi) yoi(true); on = !on; this.off = !on; if (on) ac.resume(); ramp(out.gain, on ? .85 : 0, .3); return on; },
  /* 音のする所ごとの大きさ（鳥・葉・道）。鳴らしていないときは null */
  levels() { if (!ac || !on) return null; return [0, 1, 2].map(i => { const a = AN[i]; if (!a) return 0; a.getFloatTimeDomainData(ab); let s = 0; for (let k = 0; k < 512; k += 2) s += ab[k] * ab[k]; return Math.min(1, Math.sqrt(s / 256) * [7, 5, 14][i]); }); },
  /* 場所が発火したときの音。k は強さ */
  node(r, q, right, k) { const f = NODE[r]; if (!ac || !on || !f || !q) return; const t = now(); if (k < 1 && t - lastN < .09) return; lastN = t; grain(f * (right ? 1 : 1.003), at([(right ? 1 : -1) * q[1] / 50, q[2] / 50, q[3] / 50]), .075 * k, 1.1); },
  /* いま鳴っている音の大きさ。脳の「耳」の入口へ送る */
  level() { if (!ac || !on) return 0; an.getFloatTimeDomainData(ab); let s = 0; for (let i = 0; i < 512; i += 2) s += ab[i] * ab[i]; return Math.min(1, Math.sqrt(s / 256) * 6); },
  get ctx() { if (!ac) this.wake(); else if (!sumi) yoi(true); return ac; }, get bus() { return out; },
  want: [0, 0, 0, 0, 0, 0],
  fn(i, v, f, quiet) { this.want[i] = v ? 1 : 0; if (!sumi) return; V[i].on = v; V[i].pos = at(f.p[1].map(x => x / 50)); put(V[i].p, V[i].pos); ramp(V[i].g.gain, v ? .085 : 0, v ? 1.2 : .5); if (!quiet) grain(HZ[i] * (v ? 2 : 1), V[i].pos, .16, v ? 1.4 : .7, 'sine', v ? undefined : HZ[i] * .5); this.hear(); },
  sync() { import('./app.js?v=3').then(m => m.FN.forEach((f, i) => { const v = !!this.want[i] || !!window.__in.t[i]; this.fn(i, v, f, true); })); },
  hear() { if (!sumi) return; const v = this.want[5] || window.__in?.t[5]; ramp(L.clear.gain, v ? .95 : 0, .5); ramp(L.blur.gain, v ? 0 : 1, .5); },
  listen(c) { if (!ac || !on) return; const l = ac.listener, f = c.f, E = c.E.map(x => Math.max(-4, Math.min(4, x))); if (l.positionX) { const t = now() + .03; [['positionX', E[0]], ['positionY', E[1]], ['positionZ', E[2]], ['forwardX', f[0]], ['forwardY', f[1]], ['forwardZ', f[2]], ['upX', 0], ['upY', 0], ['upZ', 1]].forEach(([k, v]) => l[k].linearRampToValueAtTime(v, t)); } else { l.setPosition(...E); l.setOrientation(...f, 0, 0, 1); } },
  duck(v) { if (!sumi) return; for (const g of [L.brain, L.low]) ramp(g.gain, v ? 0 : g === L.low ? .035 : .8, .4); if (v) { ramp(L.clear.gain, 0, .4); ramp(L.blur.gain, 0, .4); } else this.hear(); }
};
