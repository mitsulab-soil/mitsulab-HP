/* © mitsulab. 胡蝶島の音：波・松風・町・桟橋・船を島の座標に置き、立っている所と見ている向きで鳴らす。
   音のもと（oto.m4a）は計算で作った物で、録音は使っていない。共用の app.js には手を入れず、window.__ph を読むだけ */
/*@@ ここは oto.py が書く：J＝音の並び [始まり, 長さ, くだけ始め]、HM＝海ぎわ [x, y, 岩場なら 1]、IE＝家 [x, y, 幅, 奥行き]、KI＝松の群れ [x, y, 量, 昔の x, y, 量] */
const J = {n0:[0.12,8.6,2.4],n1:[8.82,8.6,2.47],n2:[17.52,8.6,2.0],n3:[26.22,8.6,2.09],n4:[34.92,8.6,2.4],n5:[43.62,8.6,2.28],g0:[52.32,7.6,1.32],g1:[60.02,7.6,1.5],u0:[67.72,17.0],m0:[86.02,11.0],m1:[98.32,11.0],k0:[110.62,10.0],t0:[121.92,1.838],t1:[123.858,1.915],t2:[125.874,2.211],t3:[128.185,2.182],t4:[130.466,2.115],t5:[132.681,2.445],s0:[135.226,1.538],s1:[136.865,1.357],s2:[138.322,1.998],s3:[140.42,1.682],b0:[142.202,0.95],b1:[143.252,0.95],b2:[144.302,0.95],d0:[145.352,0.614],d1:[146.066,0.798],d2:[146.963,0.631],d3:[147.695,0.609],d4:[148.404,0.62],d5:[149.124,0.583],a0:[149.807,0.42],a1:[150.327,0.42],a2:[150.847,0.42],a3:[151.367,0.42],a4:[151.887,0.42],a5:[152.407,0.42]},
  HM = [[4,-52,0],[-7,-51,0],[0,-51,0],[8,-51,0],[-11,-49,0],[12,-48,0],[-15,-48,0],[-18,-46,1],[16,-46,0],[18,-43,0],[-21,-43,1],[-24,-40,1],[20,-39,0],[-27,-38,1],[-31,-36,1],[22,-34,0],[-35,-34,1],[-39,-33,1],[23,-31,0],[27,-30,0],[32,-30,0],[-42,-30,1],[36,-30,0],[40,-30,0],[45,-29,0],[49,-27,0],[-44,-26,1],[52,-24,1],[-47,-23,1],[55,-22,1],[-50,-19,1],[58,-18,1],[60,-15,1],[-52,-15,1],[60,-10,1],[-54,-11,1],[-55,-6,1],[60,-6,1],[-54,-2,1],[58,-2,1],[54,1,1],[-54,2,1],[50,3,1],[-55,6,1],[49,6,1],[-55,10,1]],
  IE = [[-12.8,-9.8,3.9,5.3],[0.6,-14.2,3.8,4.9],[-18.0,-19.1,3.8,5.4],[4.7,-25.0,3.8,5.7],[32.1,-2.6,4.3,4.6],[14.9,-4.3,4.5,4.5],[2.5,-36.4,4.7,4.9],[6.4,-14.2,3.8,4.8],[20.2,-0.7,4.5,5.1],[-15.4,-27.0,4.6,5.1],[7.2,-30.7,3.7,4.8],[-3.7,-35.6,4.0,4.8],[-24.9,-21.8,3.1,3.9],[-29.4,-10.4,5.9,6.4]],
  KI = [[-22,-2,1.13,-19,-4,1.43],[1,0,1.03,3,-14,1.6],[41,-17,0.93,41,-15,1.37],[-7,-35,0.7,-6,-39,1.03],[19,-18,0.7,16,-8,1.07],[-30,-23,0.57,-24,-23,1.2]];
/*@@*/
const hy = Math.hypot, FU = [[27.95, -32.8], [22.85, -36.4], [33.9, -36]], KZ = [.64, -.77];   /* つないだ船／風の行く方（冬の北西の風） */
export const Q = { n: 1.7, u: .17, m: .2, k: .16, l: .45, t: .75, s: 1.4, b: 1.71, d: .5, a: 1.03 };   /* 効き目：波・遠い海・松・耳もとの風・路地の風・杭の水・きしみ・船が当たる・戸・板の足音 */
/* A は AudioContext でも OfflineAudioContext でもよい（確かめの書き出しと、頁で鳴る音を同じ式にする） */
export function make(A, out, B, R = Math.random) {
  const rr = (a, b) => a + R() * (b - a), any = a => a[R() * a.length | 0], V = new Set(), nx = { c: 0, t: 0, d: 0 }, last = []; let P;
  const bus = () => { const g = A.createGain(), m = A.createChannelMerger(2); m.connect(g); g.connect(out); m.v = g.gain; return m; }, umi = bus(), machi = bus();
  const put = (p, v, tc) => { if (tc && Math.abs(v - p.z) < Math.abs(v) * .008) return; p.z = v; tc ? p.setTargetAtTime(v, A.currentTime, tc) : p.value = v; };   /* 変わらない値には触らない（計算が軽くなる） */
  /* 風のむら：速いむらほど小さく、北西から島をわたって来る（風速の比で返す） */
  const W = [[.031, 1], [.053, 1], [.09, .85], [.16, .7], [.28, .55], [.5, .4]].map(([f, a]) => [f * 6.283, a, R() * 6.283]), kz = (x, y) => Math.exp(.1 * W.reduce((s, [w, a, p]) => s + a * Math.sin(w * (A.currentTime - (x * KZ[0] + y * KZ[1]) / 5) + p), 0));
  /* 家のかげ：音の来る道が家の中を通る長さ。屋根より上を通れば 0 */
  const kage = n => { let L = 0; const dx = n.x - P.x || 1e-6, dy = n.y - P.y || 1e-6; for (const [x, y, w, d] of IE) { const i = (x - w / 2 - P.x) / dx, j = (x + w / 2 - P.x) / dx, k = (y - d / 2 - P.y) / dy, l = (y + d / 2 - P.y) / dy, a = Math.max(0, Math.min(i, j), Math.min(k, l)), b = Math.min(1, Math.max(i, j), Math.max(k, l)); if (b > a && P.z + (n.z - P.z) * (a + b) / 2 < 7) L += (b - a) * hy(dx, dy); } return Math.min(1, L / 2.5); };
  /* 一つの音源：強さ → 遠さ・家のかげ・うしろのこもり → 左右の耳（頭の大きさの分だけ、遅れて、高い音がかげる）。k-rate＝こし器の計算を 128 点に一度にして軽くする */
  function voice(o) { const g = A.createGain(), f = A.createBiquadFilter(), n = { z: .8, r: 1, e: 1, ...o, in: g }; f.Q.value = -3; f.frequency.automationRate = 'k-rate'; g.connect(f);
    n.ear = [0, 1].map(i => { const d = A.createDelay(.002), s = A.createBiquadFilter(); s.type = 'highshelf'; s.frequency.value = 1500; s.gain.automationRate = 'k-rate'; f.connect(d); d.connect(s); s.connect(o.bus || umi, 0, i); return [d.delayTime, s.gain, s]; }); n.p = [g.gain, f.frequency]; aim(n); V.add(n); return n; }
  function aim(n, tc) { const dx = n.x - P.x, dy = n.y - P.y, q = hy(dx, dy), d = hy(q, n.z - P.z), c = Math.cos(P.yaw), s = Math.sin(P.yaw), m = 1 / (q + .8), right = (dx * c + dy * s) * m, front = (dy * c - dx * s) * m, o = n.free || P.old ? 0 : kage(n);
    put(n.p[0], n.v * (1 + (d / n.r) ** 2) ** (-n.e / 2) * (1 - .4 * o), tc); put(n.p[1], 17000 / (1 + (Math.max(0, d - 8) / (P.h > 5 ? 45 : 20)) ** 1.5) * (1 - .3 * (1 - front)) * (1 - .8 * o), tc);   /* 地面と草木の上を低くわたる音ほど、高い成分が減る。高い所からは、ひらけて聞こえる */
    n.ear.forEach((e, i) => { const h = Math.acos(i ? right : -right); put(e[0], .00035 + .000255 * (h < 1.5708 ? -Math.cos(h) : h - 1.5708), tc); put(e[1], 20 * Math.log10(Math.max(.2, 1.05 + .95 * Math.cos(h * 1.2))), tc); }); }
  function play(k, n, t, from) { const s = A.createBufferSource(), [p, L] = J[k]; s.buffer = B; s.connect(n.in || n); if (n.rate) s.playbackRate.value = n.rate; if (t == null) { s.loop = true; s.loopStart = p; s.loopEnd = p + L; s.start(0, p + R() * L); } else { s.start(t, p + (from || 0), L - (from || 0)); n.end = t + L / (n.rate || 1) + .1; } return s.playbackRate; }
  const hit = (k, t, o, from) => play(k, voice(o), t, from);
  function pick(k, n) { let q; do q = k + (R() * n | 0); while (n > 2 && last.includes(q)); last.unshift(q); last.length = 4; return q; }   /* 同じ音を続けて使わない */
  /* 波：一度の寄せで、近い海ぎわの四か所ほどが、少しずつずれてくだける。間も強さも毎回ちがう */
  function crest(t, now) { const a = (.8 + .2 * Math.sin(t * .113 + W[0][2])) * rr(.75, 1.05), u = [];
    for (let i = 0; i < 4; i++) { let s = 0; const w = HM.map(h => { const v = u.some(o => hy(o[0] - h[0], o[1] - h[1]) < 9) ? 0 : (20 + (h[0] - P.x) ** 2 + (h[1] - P.y) ** 2) ** -1.6; s += v; return v; }); s *= R(); const q = HM[w.findIndex(v => (s -= v) < 0)]; if (!q) break; u.push(q);
      const k = q[2] ? pick('g', 2) : pick('n', 6), f = now ? J[k][2] + (i ? rr(-.6, 2) : .3) : 0; hit(k, t + (i && !now ? rr(.1, 2.6) : 0), { x: q[0], y: q[1], v: Q.n * a * rr(.7, 1.1), r: 7, e: 1.1, rate: rr(.88, 1.1) }, Math.max(0, f)); }
    if (!P.old) for (const [x, y] of FU) { const o = { x, y, z: 1.2, bus: machi, r: 1.6, e: 1.25 }; if (R() < .4) hit(pick('s', 4), t + rr(.6, 4), { ...o, v: Q.s * rr(.4, 1), rate: rr(.85, 1.15) }); if (R() < .3) hit('b' + (R() * 3 | 0), t + rr(1, 5), { ...o, v: Q.b * rr(.3, 1), rate: rr(.88, 1.12) }); }
    return rr(5, 7.6); }
  /* 途切れない音：遠い海が三方から、松の群れが六つ、路地の風が二つ、耳もとの風が左右に */
  let far, pine, lane, ear;
  function start() { nx.c = nx.t = nx.d = A.currentTime + .02; far = [[10, -100, 1], [82, -85, .5], [-75, -85, .5]].map(([x, y, v]) => { const n = voice({ x, y, v: v * Q.u, r: 200, free: 1, rate: rr(.92, 1.06) }); n.pr = play('u0', n); return n; });
    pine = KI.map((k, i) => { const n = voice({ x: k[0], y: k[1], z: 6.5, v: 0, r: 9, e: 1.1, free: 1, k }); n.pr = play('m' + i % 2, n); return n; });
    lane = [[-12, -15.5], [8, -20.6]].map(([x, y]) => { const b = A.createBiquadFilter(), n = voice({ x, y, z: 3, v: 0, r: 9, e: 1.6, free: 1, bus: machi }); b.type = 'bandpass'; b.Q.value = 1.3; b.frequency.value = 420; b.connect(n.in); n.pr = play('k0', b); n.bf = b.frequency; return n; });
    ear = [0, 1].map(i => { const g = A.createGain(); g.gain.value = 0; g.connect(umi, 0, i); g.gain.pr = play('k0', g); return g.gain; }); crest(A.currentTime + .01, 1); nx.c += 3.4; }
  function tick(p) { const first = !P, was = P && P.old; P = p; const t = A.currentTime; if (first) start(); if (first || was !== p.old) { put(machi.v, p.old ? 0 : 1, first ? 0 : .12); if (!first) nx.t = nx.d = t + .3; }
    const tc = first ? 0 : .07, n8 = P.h > 5 || P.old ? 0 : IE.filter(e => hy(e[0] - P.x, e[1] - P.y) < 10).length, hw = Math.max(.1, Math.log(P.h * 10) / 2.74) ** 2.5 / (1 + .35 * n8);   /* 高い所ほど風が強い（高さの対数） */
    for (const n of pine) { const [x, y, w, x0, y0, w0] = n.k, u = kz(n.x, n.y); n.x = p.old ? x0 : x; n.y = p.old ? y0 : y; n.v = Q.m * (p.old ? w0 : w) * u ** 2.6; put(n.pr, u ** .6, first ? 0 : .3); }   /* 風が強いほど、大きく、高くなる */
    far.forEach((n, i) => put(n.pr, n.rate * (1 + .05 * Math.sin(t * (.071 + .023 * i) + i)), first ? 0 : .3));
    lane.forEach((n, i) => { const u = kz(n.x, n.y); n.v = Q.l * u ** 2 * (P.h > 5 ? .4 : 1); put(n.bf, (i ? 470 : 380) * u, .3); put(n.pr, u ** .5, .3); });   /* 速さも風で変わるので、同じ音がそのまま戻って来ない */
    ear.forEach((g, i) => put(g, Q.k * hw * (1 - (i ? .3 : -.3) * (Math.cos(P.yaw) * KZ[0] + Math.sin(P.yaw) * KZ[1])) * kz(P.x, P.y) ** 2, first ? 0 : .15) || put(g.pr, kz(P.x + 9 * i, P.y) ** .5, .3));
    for (const n of V) if (n.end < t) { n.ear.forEach(e => e[2].disconnect()); V.delete(n); } else aim(n, tc);
    const t1 = t + .6; if (nx.c < t) nx.c = t + .05; while (nx.c < t1) nx.c += crest(nx.c); if (p.old) return;
    for (nx.t = Math.max(nx.t, t); nx.t < t1; nx.t += rr(.35, 1.5)) { const s = Math.max(0, Math.min(1, ((P.x - 20.5) * .765 - (P.y + 30.1) * .644) / 16.6 + rr(-.3, .3))), e = any([-1.5, 1.5]); hit(pick('t', 6), nx.t, { x: 20.5 + 12.7 * s + .64 * e, y: -30.1 - 10.7 * s + .77 * e, bus: machi, v: Q.t * rr(.35, 1), r: 1.6, e: 1.3, rate: rr(.86, 1.16) }); }
    for (nx.d = Math.max(nx.d, t); nx.d < t1; nx.d += rr(2.5, 9) / kz(P.x, P.y) ** 2) { const L = IE.map(([x, y, w, d]) => [Math.max(x - w / 2, Math.min(x + w / 2, P.x)), Math.max(y - d / 2, Math.min(y + d / 2, P.y))]).sort((a, b) => hy(a[0] - P.x, a[1] - P.y) - hy(b[0] - P.x, b[1] - P.y)), [x, y] = L[R() * R() * 5 | 0]; hit(pick('d', 6), nx.d + rr(0, .3), { x, y, z: 3.6, bus: machi, free: 1, v: Q.d * rr(.35, 1), r: 2.5, e: 1.3, rate: rr(.84, 1.18) }); } }
  /* 桟橋の板の足音：板の上で足が着くたびに、板の響きを足す。(秒, 強さ, 足の所, 地面の高さ, 届く広さ) */
  const ita = (t, v, x, y, z, r) => x > 12.1 && hit(pick('a', 6), A.currentTime + t, { x, y, z, bus: machi, free: 1, v: Q.a * v * rr(.8, 1), r, rate: rr(.93, 1.08) });
  /* 碧と歩くとき：碧の足が着いた時に、その足の所で（3〜4 m 先なので、届く広さを広げて、前と同じ大きさに聞こえるようにする） */
  const fumu = (t, v, x, y) => P && !P.old && P.h < 2 && ita(t, v, x, y, P.z - P.h, 3.2);
  /* 碧が出ていないときと、犬の目の高さ：app.js の foot() と同じ時刻に、自分の足もとで。iv＝一歩の間（秒）、u＝歩く速さ、v＝強さ */
  function foot(a, b, h, iv, u, v) { if (P.old || h > 2) return; const L = hy(b[0] - a[0], b[1] - a[1]); for (let d = .05, i = 0; d < L / u - .1; d += iv, i++) { const k = Math.min(1, (u * d + .2) / L); ita(d, v, a[0] + (b[0] - a[0]) * k + (i % 2 ? .1 : -.1), a[1] + (b[1] - a[1]) * k, a[2] - h, 1.5); } }
  return { tick, foot, fumu, V };
}
/* 読んだあとの下ごしらえ：先頭の短い印で時刻を合わせ、輪にする音は、終わりのあとの続きを始まりに重ねて、つなぎ目をなくす */
export function prep(B) { const x = B.getChannelData(0), S = B.sampleRate; let m = 0, v = 0; for (let i = 0; i < S * .25; i++) if (Math.abs(x[i]) > v) v = Math.abs(x[m = i]); const o = m / S - .06; if (!B.ok) for (const k in J) { J[k][0] += o; if ('ukm'.includes(k[0])) { const p = J[k][0] * S | 0, L = Math.round(J[k][1] * S), f = S * 1.1 | 0; for (let i = 0; i < f; i++) { const a = i / f * Math.PI / 2; x[p + i] = x[p + i] * Math.sin(a) + x[p + L + i] * Math.cos(a); } J[k][0] = p / S; J[k][1] = L / S; } } B.ok = 1; return B; }
/* 出口：.6 を超える大きな山だけを、やわらかく .9 までにおさえる（曲線は ±2 まで。入り口で半分にして、頭が平らに切れないようにする） */
export function exit(A) { const g = A.createGain(), h = A.createGain(), w = A.createWaveShaper(), c = new Float32Array(2049); c.forEach((_, i) => { const x = i / 512 - 2, a = Math.abs(x); c[i] = a < .6 ? x : Math.sign(x) * (.6 + .3 * Math.tanh((a - .6) / .3)); }); w.curve = c; h.gain.value = .5; g.connect(h); h.connect(w); w.connect(A.destination); return g; }
/* ---------- 頁で鳴らす ---------- */
const S = window.__ph, btn = document.querySelector('#snd'), AC = window.AudioContext || window.webkitAudioContext;
if (S && btn && AC) {
  let A, G, E, B, F, on = false, tm = 0, tr = null, zz = 0;
  const ctx = () => { if (!A) { A = new AC({ latencyHint: 'interactive' }); G = exit(A); G.gain.value = 0; } return A; };
  window.AudioContext = function () { return ctx(); };   /* app.js の足音や声も同じ出口で鳴らす（音の装置を二つ起こさない） */
  const pose = () => { const s = S.api.state(), N = S.api.nodes(), a = N[s.n], b = S.tr && N[S.seq[s.body][S.tr.j]], k = b ? S.tr.k : 0, p = a.p.map((v, i) => b ? v + (b.p[i] - v) * k : v); return { x: p[0], y: p[1], z: p[2], h: b ? a.h + (b.h - a.h) * k : a.h, yaw: S.yaw, old: S.tool === 'lantern' }; };
  const step = () => { if (!on || !A || document.hidden || !S.api) return; if (B && !E) { E = make(A, G, B); setTimeout(hitokoto, 1000); if (F) { F.stop(A.currentTime + 1.5); F = null; } } E?.tick(pose()); G.gain.setTargetAtTime(S.tool === 'phones' ? .3 : 1, A.currentTime, E && G.gain.value > .3 ? .15 : .025); };
  const frame = () => { if (!on) return; requestAnimationFrame(frame); if (S.tr !== tr) { tr = S.tr; if (tr && E) { const N = S.api.nodes(), s = S.api.state(), f = { hito: [.5, 1.1, 1], ko: [.42, 1.1, .8], inu: [.25, 1.4, .3] }[s.body]; if (f && (s.body === 'inu' || !S.api.ao?.()?.ok)) E.foot(N[s.n].p, N[S.seq[s.body][tr.j]].p, N[s.n].h, ...f); } } };
  S.fumu = (t, v) => { const m = on && E && S.api.ao?.()?.H?.()?.m; if (m) E.fumu(t, v, m.pos.x, -m.pos.z); };   /* app.js が、碧の足が着いた時に呼ぶ。碧の座標は x＝島の x、z＝島の -y */
  function set(v) { if (v === on) return; on = v; clearInterval(tm); clearTimeout(zz); if (v) { ctx().resume(); if (!B && !F) hibiki(); step(); tm = setInterval(step, 100); frame(); } else if (A) { G.gain.cancelScheduledValues(A.currentTime); G.gain.setTargetAtTime(0, A.currentTime, .12); zz = setTimeout(() => on || A.suspend(), 1200); } }
  /* はじめて音を入れたとき、町の中で手ぶらなら、一度だけ、ひと言。スマホでは歩き方の案内（#hint）と同じ所に出るので、出ているあいだだけ案内を下げる。app.js があとから書いた言葉は、そのまま残す */
  function hitokoto() { const [f, t, l, h] = ['#fr', '#sayT', '#sayL', '#hint'].map(q => document.querySelector(q)), p = pose(); if (!on || !f || !l || !f.hidden || S.tool || S.tr || p.old || p.x >= 8 || p.h >= 5) return;
    l.innerHTML = ['イヤホンで、目を閉じて。', '海は、どっち？'].map(s => `<span style="display:inline-block">${s}</span>`).join(''); const s = l.textContent; if (t) t.textContent = ''; f.hidden = false; if (h) h.style.opacity = 0;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) l.animate?.([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' });
    setTimeout(() => { if (l.textContent === s) f.hidden = true; if (h) h.style.opacity = ''; }, 7000); }
  /* 音のもとがまだ届いていないときは、低い海のひびきだけを、その場で作って先に鳴らす */
  function hibiki() { const n = A.sampleRate * 4, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0), f = A.createBiquadFilter(); let y = 0; for (let i = 0; i < n; i++) d[i] = (y = y * .985 + (Math.random() - .5) * .1) * Math.min(1, i / 9e3, (n - i) / 9e3); F = A.createBufferSource(); F.buffer = b; F.loop = true; f.frequency.value = 500; F.connect(f); f.connect(G); F.start(); }
  new MutationObserver(() => set(btn.getAttribute('aria-pressed') === 'true')).observe(btn, { attributes: true, attributeFilter: ['aria-pressed'] });
  /* 出口は、景色が出て音のもとをほどいたあと、手がはなれて歩いてもいない間に作り、眠らせておく。押したときは起こすだけなので、はじめの一押しからすぐ鳴る。
     Chrome では、いきなり作ると、音の装置が起きるまで頁が 1〜3 秒も止まることがある。.05 秒の無音を audio に読ませておくと、頁を止めずに裏で起きる（読むだけで、鳴らさない） */
  const okiru = new Promise(r => { if (!navigator.userAgentData) return r(); const a = new Audio('data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA' + 'gICA'.repeat(133)); a.preload = 'auto'; a.oncanplaythrough = a.onerror = r; setTimeout(r, 1e4); a.load(); });
  let fure = 0; const yoi = () => A || (fure || S.tr || document.hidden ? setTimeout(yoi, 250) : ctx().suspend()), kick = e => { fure = +(e.type === 'pointerdown'); if (!on && !e.target.closest?.('#snd,[data-k=phones],[data-k=glove]')) return; if (ctx().state !== 'running') A.resume(); clearTimeout(zz); if (!on) zz = setTimeout(() => on || A.suspend(), 4000); };
  for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'touchend', 'click', 'keydown']) addEventListener(k, kick, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!A) return; if (document.hidden || !on) A.suspend(); else A.resume().then(step); });
  /* 景色が出たあと、手の空いたときに読み、押す前にほどいておく */
  const load = () => fetch(new URL('oto.m4a?v=2', import.meta.url)).then(r => r.arrayBuffer()).then(b => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 48000).decodeAudioData(b)).then(b => { B = prep(b); step(); okiru.then(() => hima(yoi, { timeout: 1000 })); }).catch(e => console.warn(e)), hima = window.requestIdleCallback || (f => setTimeout(f, 500)), wait = () => S.ready && S.api && (on || S.aki?.() !== false) /* 遅い電波では、歩く画が読めてから */ ? hima(load, { timeout: 2500 }) : setTimeout(wait, 150); wait();
  window.__oto = { get A() { return A; }, get G() { return G; }, get E() { return E; }, get on() { return on; }, get B() { return B; } };
}
