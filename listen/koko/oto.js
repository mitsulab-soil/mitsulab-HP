/* © mitsulab. 03 音楽考古学：骨の笛の音。管の中の空気の鳴りを計算する */
// 裏の流れ（Worker）で、まとめて作る＝本体の動きを止めない。L＝[番号, 高さ] のならび。できたものから dekita(番号, 音)。使えないときは dame()
export function ura(L, dekita, dame) {
  try {
    const u = URL.createObjectURL(new Blob([`const iki=${iki};onmessage=e=>{for(const[i,f]of e.data){const a=iki(f);postMessage([i,a],[a.buffer])}}`], { type: 'text/javascript' })), w = new Worker(u), owari = () => { w.terminate(); URL.revokeObjectURL(u); }; let n = L.length;
    w.onmessage = e => { dekita(...e.data); if (!--n) owari(); }; w.onerror = e => { e.preventDefault(); owari(); dame(); }; w.postMessage(L);
  } catch { dame(); }
}
// 骨の笛：管の中の空気の鳴り（高さ f）と、息のざわめき
export function iki(f, sr = 44100, sec = 2.5) {
  const n = Math.floor(sr * sec), o = new Float32Array(n), P = 2 * Math.PI; let sd = Math.floor(f) * 7919 + 13; const ran = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 2147483648 - 1; };
  // 息のざわめきを、管の鳴りやすい高さでふるいにかける
  const furui = (fc, q) => { const w = P * fc / sr, a = Math.sin(w) / (2 * q), c = Math.cos(w), b0 = a / (1 + a), a1 = -2 * c / (1 + a), a2 = (1 - a) / (1 + a); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  const r1 = furui(f, 26), r2 = furui(Math.min(f * 2.01, 15000), 14), r3 = furui(Math.min(f * 3.03, 16500), 8), br = furui(5200, .55), F2 = f * 2 < 17000 ? 1 : 0, F3 = f * 3 < 17000 ? 1 : 0; let ph = 0, yu = 0, yv = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, x = ran(), at = 1 - Math.exp(-t / .022), ki = Math.exp(-t / .030), owa = Math.min(1, (sec - t) / .5), iki = .93 + .07 * Math.sin(P * 4.7 * t + 1) * Math.min(1, t / .6);
    yv += (ran() - yu * .9) * .0009; yu += yv * .004 - yu * .00002; const agari = 1 - .030 * Math.exp(-t / .028) + yu * .02 + .0022 * Math.sin(P * 4.7 * t) * Math.min(1, t / .5); ph += P * f * agari / sr;
    const s = Math.sin(ph) + F2 * .13 * Math.sin(2 * ph + .6) + F3 * .045 * Math.sin(3 * ph + 1.1);
    o[i] = (.62 * s * at * iki + 2.6 * r1(x) * (.55 * at + .5 * ki) + 1.5 * r2(x) * (.12 + 1.3 * ki) + .9 * r3(x) * (.08 + 1. * ki) + .16 * br(x) * (.45 * at + .7 * ki)) * owa * owa;
  }
  let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); const g = .8 / m; for (let i = 0; i < n; i++) o[i] *= g; const fa = Math.floor(sr * .003); for (let i = 0; i < fa; i++) o[i] *= i / fa; return o;
}
