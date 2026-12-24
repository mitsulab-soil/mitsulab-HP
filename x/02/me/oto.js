/* 音（押したときだけ鳴る）。沢と葉の音を、その体に届きやすい高さに絞る。コウモリは、声とこだま。どれも模式。
   ミツバチ：近くの空気のふるえをおよそ 500 Hz まで／ヘビ：低い音と地面のふるえ／ミミズ：体にふれるふるえだけ／カメラ：音は記録しない */
export function make(c, base) {
  const G = g => { const n = c.createGain(); n.gain.value = g; return n; }, M = G(0), v = G(1), lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), pn = c.createStereoPanner ? c.createStereoPanner() : G(1);
  lp.type = 'lowpass'; hp.type = 'highpass'; lp.Q.value = hp.Q.value = .3; lp.connect(hp); hp.connect(v); v.connect(pn); pn.connect(M); M.connect(c.destination);
  const E = { hito: [1, 20000, 20], hachi: [.9, 480, 20], chou: [.6, 400, 20], tori: [1, 9000, 600], inu: [1.5, 20000, 60], hebi: [1.2, 300, 20], koumori: [.10, 20000, 5000], mimizu: [1.4, 90, 20], camera: [0, 20000, 20], netsu: [0, 20000, 20], kikai: [0, 20000, 20] };
  const to = (p, x, s = .18) => p.setTargetAtTime(x, c.currentTime, s);
  const loop = async (u, g) => { const b = await c.decodeAudioData(await (await fetch(base + u)).arrayBuffer()), f = Math.floor(b.sampleRate * .9), n = b.length - f, o = c.createBuffer(b.numberOfChannels, n, b.sampleRate);   /* 頭と尾を重ねて、切れ目なくまわす */
    for (let k = 0; k < b.numberOfChannels; k++) { const a = b.getChannelData(k), d = o.getChannelData(k); d.set(a.subarray(0, n)); for (let i = 0; i < f; i++) { const t = i / f * Math.PI / 2; d[i] = a[i] * Math.sin(t) + a[n + i] * Math.cos(t); } }
    const s = c.createBufferSource(), q = G(g); s.buffer = o; s.loop = true; s.connect(q); q.connect(lp); s.start(); };
  const ready = Promise.all([loop('sawa.m4a', .55), loop('ha.m4a', .22)]);
  const chirp = (at, g, d) => { const t = c.currentTime + at, o = c.createOscillator(), a = G(0); o.frequency.setValueAtTime(6400, t); o.frequency.exponentialRampToValueAtTime(2500, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .003); a.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(a); a.connect(M); o.start(t); o.stop(t + d + .02); };
  return {
    ready, on(x) { to(M.gain, x ? .8 : 0, .25); if (x) c.resume(); },
    eye(id) { const e = E[id] || E.hito; to(v.gain, e[0]); to(lp.frequency, e[1], .1); to(hp.frequency, e[2], .1); },
    /* 声が出て、近い物から順に返ってくる（画面の波と同じ速さ） */
    koe() { chirp(0, .20, .030); for (const [d, g] of [[1.5, .05], [1.9, .035], [2.9, .03], [3.6, .02], [5.2, .012], [8.5, .008]]) chirp(d / 13 + Math.random() * .006, g, .034); },
    muki(yaw) { if (pn.pan) to(pn.pan, Math.sin((-126 - yaw) * Math.PI / 180) * .55, .1); }
  };
}
