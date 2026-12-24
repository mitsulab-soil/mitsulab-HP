/* © mitsulab. 計算する地球：季節の計算
   日ざしの一年の変わり方（地軸の傾き 23.4 度）を受けて、地面と海がどれだけ遅れてあたたまり、冷えるかを解く。
   式と係数は North・Cahalan・Coakley (1981) の (53)：C ∂T/∂t = D∇²T − A − BT + Q·S·a。陸の熱容量 0.16B 年、海 4.7B 年、D 0.649、B 2.09。
   一年を周期とする波として、2,562 の区画で、となりとの熱のやりとりがつり合うまで繰り返す。返すのは、日ざしの波からの遅れ（区画ごと、角度）。 */
export function kisetsu(G, riku) { // G＝区画の形（kata）、riku＝区画ごとの陸の割合
  const { n, P, near, w, ar, dg } = G, B = 2.09, D = .649, TAU = 2 * Math.PI, x = new Float64Array(n), y = new Float64Array(n), fx = new Float64Array(n);
  // 日ざしの一日の平均（年平均を 1）を、一年ぶん。夏至を 0 とした余弦の大きさをとりだす
  const S = (s, d) => { const p = Math.asin(s), t = -Math.tan(p) * Math.tan(d), h = t >= 1 ? 0 : t <= -1 ? Math.PI : Math.acos(t); return 4 / Math.PI * (h * Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.sin(h)); };
  const E = 23.44 * Math.PI / 180, nami = s => { let c = 0; for (let k = 0; k < 24; k++) { const a = TAU * k / 24; c += S(s, Math.asin(Math.sin(E) * Math.cos(a))) * Math.cos(a) / 12; } return c; }, hyo = Array.from({ length: 65 }, (_, i) => nami(Math.max(-.99999, Math.min(.99999, i / 32 - 1))));
  for (let i = 0; i < n; i++) { const s = P[i * 3 + 1], u = (s + 1) * 32, k = Math.min(63, Math.floor(u)), c = hyo[k] + (hyo[k + 1] - hyo[k]) * (u - k); fx[i] = 340 * c * (.681 - .202 * (1.5 * s * s - .5)); }
  // (B + D·dg/ar + iωC) T = F + D Σ w T' / ar
  let k = 0; for (; k < 400; k++) { let e = 0; for (let i = 0, q = 0; i < n; i++, q += 6) { let a = 0, b = 0; for (let j = 0; j < 6; j++) { const m = near[q + j]; a += w[q + j] * x[m]; b += w[q + j] * y[m]; } const g = D / ar[i], r = B + g * dg[i], c = TAU * B * (.16 * riku[i] + 4.7 * (1 - riku[i])), u = fx[i] + g * a, v = g * b, m = r * r + c * c, X = (u * r + v * c) / m, Y = (v * r - u * c) / m; e = Math.max(e, Math.abs(X - x[i]) + Math.abs(Y - y[i])); x[i] += (X - x[i]); y[i] += (Y - y[i]); } if (e < 2e-3) break; }
  return { okure: Float32Array.from(x, (v, i) => Math.atan2(-y[i], v)), haba: Float32Array.from(x, (v, i) => Math.hypot(v, y[i])), kai: k };   // okure：夏至からの遅れ（角度）。南半球は半年ずれる
}
