/* 胡蝶島の音（2026-12-14 夜・本人「すべて実行して」④ 場所ごとの波・森・町・風・柳）
   ・録音や借りた音は使わず、その場で作る（雑音を水・風・葉の帯域に分けて、寄せ・揺れ・群れの形を付ける）＝権利の心配がない。
   ・どこに立っているかで重ねる量が変わる：海の近く＝寄せては返す波／湖の岸＝小さな水の打ち寄せ／川や町の水路＝せせらぎ／
     町の通り＝遠くの話し声のようなざわめき／森＝葉ずれと小鳥の短いさえずり／柳の下＝長い葉ずれ／高い所ほど風。
   ・歩いて島に入ってから、最初に触れたときに鳴りはじめる（ブラウザの決まり）。地図の宙に浮かぶ島・画面を隠したときは鳴らさない。
   ・小鳥のさえずりは種を名指さない模式（2〜4 音の上がり下がり・3〜6 kHz）。 */
const Z = () => window.__Z2, Wk = () => window.__walk;
let ac = null, master = null, L = null, started = false, built = false; const SRC = [];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* 12-15 はじめて触れた瞬間に、音のもと（約 50 万点）を作って画面が止まっていた＝手の空いたときに少しずつ先に作り、組み立ては触れた反応を画面に出したあとにする */
const SR = 48000, PRE = {};
function noiseData(sec, brown) {
  const n = SR * sec, d = new Float32Array(n); let last = 0, i = 0;
  return { d, step(m) { for (const e = Math.min(n, i + m); i < e; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return i >= n; } };
}
{ const J = [PRE.w = noiseData(4, false), PRE.b = noiseData(6, true)], idle = f => (window.requestIdleCallback || (g => setTimeout(g, 40)))(f, { timeout: 500 }), run = () => { if (!J.length) return; if (J[0].step(24000)) J.shift(); idle(run); }; setTimeout(run, 1500); }
function noiseBuf(ac, sec, brown) { const q = brown ? PRE.b : PRE.w; q.step(1e9); const b = ac.createBuffer(1, q.d.length, SR); b.copyToChannel(q.d, 0); return b; }
function layer(buf, filt) {
  const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; SRC.push(s);   /* 鳴らしはじめるのは、はじめて触れたとき（go） */
  let n = s; for (const f of filt) { const q = ac.createBiquadFilter(); Object.assign(q, { type: f[0] }); q.frequency.value = f[1]; q.Q.value = f[2] ?? .7; n.connect(q); n = q; }
  const mod = ac.createGain(); mod.gain.value = 0; const lv = ac.createGain(); lv.gain.value = 0; n.connect(mod); mod.connect(lv); lv.connect(master);
  return { s, mod, lv, f: n };
}
function build() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
  const wn = noiseBuf(ac, 4, false), bn = noiseBuf(ac, 6, true);
  L = {
    sea: layer(bn, [["lowpass", 620, .5]]),
    seaFoam: layer(wn, [["bandpass", 1700, .4], ["lowpass", 4200]]),
    lake: layer(wn, [["bandpass", 820, .9]]),
    river: layer(wn, [["bandpass", 1500, .6]]),
    river2: layer(wn, [["bandpass", 3600, 1.1]]),
    murmur: layer(bn, [["bandpass", 520, 1.4]]),
    wind: layer(bn, [["bandpass", 380, 1.1]]),
    leaves: layer(wn, [["highpass", 3200, .5], ["lowpass", 9000]]),
    willow: layer(wn, [["bandpass", 2400, .6]]),
  };
}
/* 場所の重み（0〜1）。0.25 秒ごとに足もとで測る */
function weights(x, z) {
  const z2 = Z(); if (!z2) return null; const { H, SEA } = z2, T = z2.T;
  let sea = 0, n = 0; for (const r of [8, 16, 26]) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; n++; if (H(x + Math.cos(a) * r, z + Math.sin(a) * r) < SEA + .05) sea += r === 8 ? 1.6 : r === 16 ? 1 : .55; }
  sea = cl(sea / n * 2.2);
  const lk = T.lakeU(x, z), lake = cl((2.4 - lk) / 1.4);
  let rv = 1e9; try { rv = T.plD(z2.RIVER, x, z)[0]; } catch (e) { }
  const river = cl(1 - rv / 14) ** 1.3;
  let st = 1e9; for (const s of z2.STREETS || []) for (const p of s) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < st) st = d; }
  const town = cl(1 - st / 10) * (z2.inForest(x, z) ? .2 : 1) * (1 - sea * .8);
  let fo = 0; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, r = k ? 7 : 0; if (z2.inForest(x + Math.cos(a) * r, z + Math.sin(a) * r)) fo++; } const forest = fo / 9;
  let wl = 1e9; for (const w of window.__willows || []) wl = Math.min(wl, Math.hypot(w[0] - x, w[2] - z));
  const willow = cl(1 - wl / 9);
  const high = cl((H(x, z) - SEA - 4) / 22);
  return { sea, lake, river, town, forest, willow, high };
}
const set = (p, v, t = .8) => p.setTargetAtTime(v, ac.currentTime, t);
let W0 = null, wind = .3, gust = 0, nextWave = 0, nextLap = 0, nextBird = 0, nextJit = 0;
function update() {
  const W = Wk(); if (!ac || !W) return;
  const on = W.on && !document.hidden && !window.__FLOAT && !(W.room);   /* 部屋の中（工房・記録室）は外の音を落とす */
  set(master.gain, on ? .55 : 0, on ? 1.2 : .3); if (!on) return;
  const w = weights(W.x, W.z); if (!w) return; W0 = w;
  const t = ac.currentTime;
  /* 風：ゆっくり強まり弱まる。高い所ほど強い */
  wind += (Math.random() - .5) * .08; wind = cl(wind, .12, .6); gust += ((Math.random() < .04 ? 1 : 0) - gust) * .25;
  const wv = (.05 + .16 * w.high + .05 * w.sea) * (.6 + wind + gust * .6);
  set(L.wind.lv.gain, wv, 1.5); set(L.wind.mod.gain, 1, .5); set(L.wind.f.frequency, 300 + wind * 380 + gust * 220, 1.2);
  set(L.leaves.lv.gain, (.05 * w.forest + .015 * (1 - w.sea)) * (.4 + wind + gust), .9); set(L.leaves.mod.gain, 1, .5);
  set(L.willow.lv.gain, .07 * w.willow * (.5 + wind), 1.2); set(L.willow.mod.gain, .5 + .5 * Math.sin(t * .7) ** 2, .6);
  set(L.sea.lv.gain, .5 * w.sea, 1.2); set(L.seaFoam.lv.gain, .12 * w.sea, 1.2);
  set(L.lake.lv.gain, .11 * w.lake * (1 - w.sea * .7), 1); set(L.river.lv.gain, .05 * w.river, 1); set(L.river2.lv.gain, .03 * w.river, 1);
  set(L.murmur.lv.gain, .035 * w.town, 1.2);
  /* 寄せては返す波：6〜10 秒ごとに寄せ（2.4 秒）と引き（4 秒） */
  if (t > nextWave && w.sea > .02) { const p = 6 + Math.random() * 4, a = .55 + Math.random() * .45; for (const g of [L.sea.mod.gain, L.seaFoam.mod.gain]) { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.25, t + .4); g.linearRampToValueAtTime(a, t + 2.4); g.exponentialRampToValueAtTime(.08, t + 2.4 + 4); } nextWave = t + p; }
  /* 湖の岸の小さな打ち寄せ：1.5〜3 秒ごと */
  if (t > nextLap && w.lake > .02) { const g = L.lake.mod.gain; g.cancelScheduledValues(t); g.setValueAtTime(.05, t); g.linearRampToValueAtTime(.6 + Math.random() * .4, t + .25); g.exponentialRampToValueAtTime(.04, t + 1.3); nextLap = t + 1.5 + Math.random() * 1.5; }
  /* せせらぎ・ざわめき：細かく揺らす */
  if (t > nextJit) { set(L.river.mod.gain, .5 + Math.random() * .5, .05); set(L.river2.mod.gain, .3 + Math.random() * .7, .03); set(L.murmur.mod.gain, .3 + Math.random() * .7, .12); nextJit = t + .2; }
  /* 小鳥：森にいるとき 3〜9 秒ごとに 2〜4 音 */
  if (t > nextBird && w.forest > .2) { chirp(t, w.forest); nextBird = t + 3 + Math.random() * 6; }
}
function chirp(t0, k) {
  const n = 2 + (Math.random() * 3 | 0), f0 = 3000 + Math.random() * 1600, pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { pan.pan.value = Math.random() * 1.6 - .8; pan.connect(master); }
  for (let i = 0; i < n; i++) { const t = t0 + .05 + i * (.11 + Math.random() * .05), o = ac.createOscillator(), g = ac.createGain(); o.type = "sine";
    const up = Math.random() < .5; o.frequency.setValueAtTime(f0 * (up ? .85 : 1.2), t); o.frequency.exponentialRampToValueAtTime(f0 * (up ? 1.25 : .8), t + .07);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035 * k, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + .09);
    o.connect(g); g.connect(pan || master); o.start(t); o.stop(t + .1); }
}
function start() {
  if (started) { if (ac && ac.state === "suspended") ac.resume(); return; }
  const W = Wk(); if (!W || !W.on || window.__FLOAT) return;
  started = true;
  if (built) { try { if (ac.state === "suspended") ac.resume(); } catch (e) { } setTimeout(go, 200); return; }
  setTimeout(() => { try { build(); built = true; } catch (e) { started = false; return; } if (ac.state === "suspended") ac.resume(); go(); }, 140);
}
function go() { for (const s of SRC.splice(0)) { try { s.start(0, Math.random() * s.buffer.duration); } catch (e) { } } setInterval(update, 250); update(); }
/* 12-20 はじめて道具を押したとき、音の土台の組み立て（約 0.3 秒）が反応に重なって画面が止まっていた＝景色がそろう前、最初の画が出ているあいだに組んでおく（鳴らすのは、はじめて触れたとき） */
if (!/[?&]embed=1/.test(location.search)) setTimeout(function pre() { if (built || started || window.__FLOAT) return; if (window.__pon || !(Wk() && Wk().on) || performance.now() < (pre.w = pre.w || performance.now() + 1800)) { setTimeout(pre, 400); return; } /* 12-22 島の画が前にあるあいだ（押されるのを待つあいだ）は組まない＝歩きはじめて少しあと */ if (!(window.__yume && window.__yume.visible) && !pre.n) { pre.n = 1; /* 12-21 音の装置をひらくのに 0.3〜2 秒止まることがある＝景色がそろう前には組まない */ addEventListener("yume-visible", () => setTimeout(pre, 1200), { once: true }); setTimeout(pre, 6000); return; } if (built || started) return; try { build(); built = true; } catch (e) { ac = null; SRC.length = 0; } }, 1200);
for (const ev of ["pointerdown", "keydown", "touchend"]) addEventListener(ev, start, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (ac && master) master.gain.setTargetAtTime(document.hidden ? 0 : .55, ac.currentTime, .2); });
window.__amb = { get w() { return W0; }, get on() { return started; }, get state() { return ac ? ac.state : "-"; }, get built() { return built; } };
