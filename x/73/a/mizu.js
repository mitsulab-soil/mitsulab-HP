/* © mitsulab. 計算する地球：水の計算
   空にある水（水蒸気。地面に集めたときの深さ mm）を、升ごとに持つ。海から上がり、風の流れに運ばれ、含みきれない分が雨になる。
   含める量は、その緯度の、その季節の気温のめやすから。空気が昇りやすい所（低気圧の渦と、赤道の近く）では、早く雨になるようにした（簡略）。 */
export function mizu(K, riku, si = 1) { // riku＝升ごとの陸の割合（0〜1）、si＝季節（1＝北半球の真冬、−1＝真夏）
  const { G, ps, ze } = K, { n, P, near: nb, ar, nm, deg } = G, q = new Float32Array(n), dq = new Float32Array(n), g = new Float32Array(n * 3), ame = new Float32Array(n), kumo = new Float32Array(n), Ws = new Float32Array(n), obi = new Float32Array(n), ev = new Float32Array(n), up = new Float32Array(n), hi = new Float32Array(n), HAYA = .62;   // 水は低い空に多いので、上空の流れの 6 割ほどの速さで運ばれるとする
  let rk = Float32Array.from(riku), r2 = new Float32Array(n); for (let g = 0; g < 2; g++) { for (let i = 0; i < n; i++) { let s = rk[i] * 2; for (let j = 0; j < deg[i]; j++) s += rk[nb[i * 6 + j]]; r2[i] = s / (deg[i] + 2); } [rk, r2] = [r2, rk]; }   // 陸の冷えは、岸で急に切れず、海の上へ少しにじむ
  const kion = (l, r, s) => { let x = Math.min(1, Math.max(0, (l + 30) / 60)); x *= x * (3 - 2 * x); return 26.25 + 1.25 * s - 44 * Math.sin((l + 6 - (1 - s) * (4 + 6 * x)) / 57.29578) ** 2 - (l > 0 ? 12 * s * r * Math.min(1, Math.max(0, (l - 15) / 30)) : 0); }, fukumu = t => 611.2 * Math.exp(17.67 * t / (t + 243.5)) / (461.5 * (t + 273.15)) * 2400;   // 気温のめやす（℃）と、その空気が含める水（mm）
  for (let i = 0; i < n; i++) { const l = Math.asin(P[i * 3 + 1]) * 57.29578; Ws[i] = fukumu(kion(l, rk[i], si)); hi[i] = Ws[i] / fukumu(kion(l, rk[i], 1)); obi[i] = Math.exp(-(((l + 4 - 6.5 * (1 - si)) / 9) ** 2)); q[i] = Ws[i] * .55; }
  const S = { t: 0, ev: 0, ame: 0, mizu: 0 }, cl = (x, a, b) => x < a ? a : x > b ? b : x, st = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  let sa = 0; for (let i = 0; i < n; i++) sa += ar[i];
  function step(dt) {
    for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; const D = deg[i], c = q[i]; for (let j = 0; j < D; j++) { const k = i * 18 + j * 3, m = (q[nb[i * 6 + j]] - c) * .5; x += m * nm[k]; y += m * nm[k + 1]; z += m * nm[k + 2]; } g[i * 3] = x / ar[i]; g[i * 3 + 1] = y / ar[i]; g[i * 3 + 2] = z / ar[i]; }
    // 境目を通る量。急な変わり目でも、増えすぎ・減りすぎが起きないようにおさえる
    for (let i = 0; i < n; i++) { const D = deg[i], c = i * 6; let s = 0; for (let j = 0; j < D; j++) { const a = nb[c + j], F = (ps[nb[c + (j + D - 1) % D]] - ps[nb[c + (j + 1) % D]]) / 3 * HAYA, u = F > 0 ? i : a, w = F > 0 ? a : i, d = q[w] - q[u]; let f = q[u]; if (d > 1e-9 || d < -1e-9) { const r = 2 * (g[u * 3] * (P[w * 3] - P[u * 3]) + g[u * 3 + 1] * (P[w * 3 + 1] - P[u * 3 + 1]) + g[u * 3 + 2] * (P[w * 3 + 2] - P[u * 3 + 2])) / d - 1; if (r > 0) f += r / (1 + r) * d; } s += F * f; } dq[i] = -s / ar[i]; }
    let E = 0, R = 0, W = 0; const kk = 1 - Math.exp(-dt / 14400); for (let i = 0; i < n; i++) {
      const s = P[i * 3 + 1] < 0 ? -1 : 1, nb0 = cl(ze[i] * s / 4.5e-5, -1, 1.4) * (1 - obi[i]); up[i] += (nb0 - up[i]) * .25; const th = .87 - .13 * up[i] - .20 * obi[i], w = Ws[i], e = (1 - riku[i]) * Math.max(0, w * .94 - q[i]) / 164160 + riku[i] * Math.max(0, w * .74 - q[i]) / 1036800; ev[i] = e * 86400;
      q[i] = Math.max(.05, q[i] + dt * (dq[i] + e)); const p = Math.max(0, q[i] - th * w) * kk; q[i] -= p; ame[i] += (p / dt * 3600 - ame[i]) * .5; const h = q[i] / w; kumo[i] = st(th - .17, th - .01, h); E += e * ar[i]; R += p / dt * ar[i]; W += q[i] * ar[i]; }
    S.t += dt; S.ev = E / sa * 86400; S.ame = R / sa * 86400; S.mizu = W / sa; }
  return { q, ame, kumo, Ws, ev, hi, step, S };
}
