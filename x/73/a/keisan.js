/* © mitsulab. 計算する地球：六角形の格子と、太陽の位置
   地球の表面を、正二十面体を割って 10,242 の升に分ける（12 だけ五角形、ほかは六角形）。 */
export function koushi(f) {
  const g = (1 + Math.sqrt(5)) / 2, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(v => { const l = Math.hypot(...v); return v.map(x => x / l); });
  const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  // 点の番号：角 12・辺 30・面 20 の順に決まった場所を持ち、はじめて出てきた順に番号をふる
  const m = f - 1, no = new Int32Array(12 + 30 * m + 20 * m * (m - 1) / 2).fill(-1), P = new Float64Array(no.length * 3), T = new Uint16Array(20 * f * f * 3), hen = new Map(); let n = 0, q = 0, h = 0;
  const hi = (a, b, i) => { const s = a < b, k = s ? a * 12 + b : b * 12 + a; let e = hen.get(k); if (e === undefined) hen.set(k, e = h++); return 12 + e * m + (s ? i : f - i) - 1; }, row = new Int32Array((f + 1) * (f + 1));
  F.forEach(([a, b, c], t) => { const A = V[a], Bb = V[b], C = V[c]; let w = 12 + 30 * m + t * m * (m - 1) / 2;
    for (let i = 0; i <= f; i++) for (let j = 0; j <= f - i; j++) { const u = f - i - j, k = u === f ? a : i === f ? b : j === f ? c : j === 0 ? hi(a, b, i) : i === 0 ? hi(a, c, j) : u === 0 ? hi(b, c, j) : w++; let v = no[k];
      if (v < 0) { no[k] = v = n++; const x = A[0] * u + Bb[0] * i + C[0] * j, y = A[1] * u + Bb[1] * i + C[1] * j, z = A[2] * u + Bb[2] * i + C[2] * j, l = 1 / Math.sqrt(x * x + y * y + z * z); P[v * 3] = x * l; P[v * 3 + 1] = y * l; P[v * 3 + 2] = z * l; } row[i * (f + 1) + j] = v; }
    for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) { const p = i * (f + 1) + j, d = p + f + 1; T[q++] = row[p]; T[q++] = row[d]; T[q++] = row[p + 1]; if (j < f - i - 1) { T[q++] = row[d]; T[q++] = row[d + 1]; T[q++] = row[p + 1]; } } });
  const K = q / 3, mid = new Array(K), su = new Uint8Array(n), na = new Uint16Array(n * 6), nb = new Uint16Array(n * 6), nk = new Uint16Array(n * 6);
  for (let k = 0; k < K; k++) { const a = T[k * 3], b = T[k * 3 + 1], c = T[k * 3 + 2], x = P[a * 3] + P[b * 3] + P[c * 3], y = P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1], z = P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2], l = 1 / Math.sqrt(x * x + y * y + z * z); mid[k] = [x * l, y * l, z * l]; for (let i = 0; i < 3; i++) { const v = T[k * 3 + i], o = v * 6 + su[v]++; na[o] = T[k * 3 + (i + 1) % 3]; nb[o] = T[k * 3 + (i + 2) % 3]; nk[o] = k; } }
  const near = new Uint16Array(n * 6), ring = new Array(n);
  for (let i = 0; i < n; i++) { const o = i * 6, c = su[i], out = []; let a = na[o]; for (let g = 0; g < c; g++) { let j = 0; while (na[o + j] !== a) j++; out.push(mid[nk[o + j]]); near[o + g] = a; a = nb[o + j]; } if (c < 6) near[o + 5] = i; ring[i] = out; }
  return { n, P: new Float32Array(P), near, ring, tri: T };
}
const R = Math.PI / 180;
/* 太陽の真下の地点（低い精度の式で、誤差は 0.01〜0.02 度）。返すのは緯度・経度（度） */
export function taiyou(ms) {
  const n = ms / 864e5 + 2440587.5 - 2451545, L = 280.460 + .9856474 * n, g = (357.528 + .9856003 * n) * R, l = (L + 1.915 * Math.sin(g) + .020 * Math.sin(2 * g)) * R, e = (23.439 - 4e-7 * n) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / R, dec = Math.asin(Math.sin(e) * Math.sin(l)) / R, st = (18.697374558 + 24.06570982441908 * n) * 15; let lon = (ra - st) % 360; if (lon > 180) lon -= 360; if (lon < -180) lon += 360;
  return { lat: dec, lon };
}
export const muki = (lat, lon) => [Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R)];
/* その地点から見た高さと方位（北 0・東 90）。低い空では、空気で浮き上がって見える分を足す */
export function miage(lat, lon, s) {
  const d = (s.lon - lon) * R, a = lat * R, b = s.lat * R, h = Math.asin(Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(d)), az = Math.atan2(Math.cos(b) * Math.sin(d), Math.sin(b) * Math.cos(a) - Math.cos(b) * Math.sin(a) * Math.cos(d)) / R, t = h / R;
  const ref = t > -1.5 ? 1.02 / Math.tan((t + 10.3 / (t + 5.11)) * R) / 60 : 1.02 / Math.tan((-1.5 + 10.3 / 3.61) * R) / 60 * Math.max(0, 1 + (t + 1.5) / 3);
  return { el: t + ref, az: (az + 360) % 360 };
}
