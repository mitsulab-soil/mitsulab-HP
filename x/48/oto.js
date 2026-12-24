/* oto.js ── ききみみヘッドホンの音。© mitsulab　（使い方は README.md）
   時間を 10 倍ゆっくりにした世界で鳴らす：高さは 1/10、音の速さは 34 m/s。
   声　　：下がりながら消える一声を、その場で毎回少しずつちがえて作り、高さで 5 つの切れはしに分ける。
   こだま：景色の点の一つずつから、遅れ（往復 ÷ 34）と強さを出して 2 つの耳の「返りの列」に置き、切れはしとたたみこむ。
   　　　　遠いほど高い切れはしが空気に吸われて消えるので、遠いこだまは低く短くなる。 */
const C = 34, K = 5, { exp, log, sqrt, abs, min, max, sin, cos, round, floor, ceil, PI, random } = Math;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ss = x => (x = cl(x)) * x * (3 - 2 * x), dB = x => 10 ** (x / 20);

// ---------- 空気が吸う分 dB/m（ISO 9613-1・20 ℃・湿度 60 %・1 気圧）。k＝kHz
const AIR = [.47, .89, 1.32, 1.73, 2.11, 2.47, 2.83, 3.2, 3.58, 3.97, 4.38];
export const kuuki = k => { const x = cl(k / 10 - 2, 0, 9.999), i = floor(x); return AIR[i] + (AIR[i + 1] - AIR[i]) * (x - i); };

// ---------- 声の形（ゆっくりの世界の Hz と秒）。owai＝追いつめ具合 0〜1
// 探す声：80〜90 → 40〜45 kHz・7〜11 ms・約 90〜100 ms ごと（Yamada ほか 2016、Fujioka ほか 2011）。つかまえる直前：毎秒 111 → 222 回・1.26 → .3 ms・後半で低くなる（Ma ほか 2010）
//            owai  始まり  終わり  長さ   曲がり 次の声まで 大きさ
const KATA = [[0,   8500,   4180,   .082,  4.2,   .92,      1],
              [.25, 9000,   4250,   .050,  3.2,   .60,      .9],
              [.5,  9400,   4350,   .030,  2.5,   .34,      .74],
              [.75, 9000,   4350,   .020,  2.1,   .17,      .58],
              [.86, 7600,   4000,   .0126, 1.8,   .090,     .46],
              [1,   5200,   3000,   .0030, 1.5,   .045,     .34]];
export function kata(o = 0) { o = cl(o); let i = 0; while (i < KATA.length - 2 && o > KATA[i + 1][0]) i++; const a = KATA[i], b = KATA[i + 1], t = (o - a[0]) / (b[0] - a[0]); const v = a.map((x, j) => x + (b[j] - x) * t); return { fs: v[1], fe: v[2], T: v[3], a: v[4], ma: v[5], g: v[6] }; }

/* 声を一つ作る。{ s:[K 本の切れはし（低い→高い）], h:2 倍音, f:[K 個の高さ], n } 。切れはしを足すと、もとの声にもどる */
export function koewo(sr, q, r = random) {
  const j = (a) => 1 + a * (r() * 2 - 1), fs = q.fs * j(.035), fe = q.fe * j(.010), T = q.T * j(.07), a = q.a * j(.10), n = ceil(T * sr), ea = exp(-a), lf = log(fe), lr = log(fs / fe) / (K - 1);
  const s = [], h = new Float32Array(n), p1 = r() * 6.3, p2 = r() * 6.3, p3 = r() * 6.3, p4 = r() * 6.3, p5 = r() * 6.3, w1 = 5 + 4 * r(), w2 = 11 + 7 * r(), pk = .66 + .10 * r(), tr = .24 + .06 * r();
  for (let k = 0; k < K; k++) s.push(new Float32Array(n)); let ph = r() * 6.3;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), f = (fe + (fs - fe) * (exp(-a * u) - ea) / (1 - ea)) * (1 + .0035 * sin(w1 * u + p1) + .0022 * sin(w2 * u + p2)); ph += 2 * PI * f / sr;   // のどの、わずかな揺らぎ
    const e = ss(u / tr) ** .8 * ss((1 - u) / .20) * (.46 + .54 * exp(-(((u - pk) / .30) ** 2))) * exp(.13 * sin(w1 * 1.3 * u + p3) + .09 * sin(w2 * 1.6 * u + p4));
    const x = cl((log(f) - lf) / lr, 0, K - 1.0001), k = floor(x), w = ss(x - k), y = e * sin(ph); s[k][i] = y * (1 - w); s[k + 1][i] = y * w; h[i] = e * (.10 - .05 * u) * sin(2 * ph + p5); }
  return { s, h, n, f: s.map((_, k) => exp(lf + lr * k)), T: n / sr };
}

/* 声の広がり：前へ強く、うしろへは小さい。高い声ほど、前にしぼられる。c＝向きとの角の cos、f＝ゆっくりの Hz、haba＝45 kHz で半分になる角（ラジアン） */
export const hirogari = (c, f, haba) => { const w = haba * (4500 / f) ** .62, a = Math.acos(cl(c, -1, 1)), b = .17 * (4500 / f) ** 2; return b + (1 - b) * exp(-.693 * (a / w) ** 2); };

/* 景色の点 → 細かい返し手の表。一つの点は面積ぶんの広がりを持つので、広い面はいくつかに割る */
//            砂    海 木の板 壁・石 葉   草
const RT = [.26, .003, .30, .13, .055, .022];   // 1 m² が返す強さ（声の大きさ＝1、1 m で）
const RA = [.16, 1.6, .16, .32, .28, .30];   // 一つの返し手が受けもつ面積
const RD = [.02, .03, .01, .02, .42, .14];   // 奥ゆき（葉や草の茂みの中から返る分）
export function narabe(a, r = random) {
  const n = a.length / 8 | 0, kz = i => a[i * 8 + 7] | 0, cn = i => cl(round(a[i * 8 + 6] / RA[kz(i)]), 1, 4), g = () => r() + r() + r() + r() - 2; let N = 0, ns = 0; for (let i = 0; i < n; i++) { N += cn(i); if (kz(i) === 1) ns++; }
  const X = new Float32Array(N * 12), I = new Int32Array(N), sea = new Float32Array(ns * 2); let e = 0, w = 0;
  for (let i = 0, o = 0; i < n; i++, o += 8) {
    const m = kz(i), A = a[o + 6], nx = a[o + 3], ny = a[o + 4], nz = a[o + 5], c = cn(i), s = sqrt(A) * .9; if (m === 1) { sea[w++] = a[o]; sea[w++] = a[o + 1]; }
    let tx = -ny, ty = nx, l = Math.hypot(tx, ty); if (l < .1) { tx = 1; ty = 0; l = 1; } tx /= l; ty /= l; const bx = -nz * ty, by = nz * tx, bz = nx * ty - ny * tx, d = RD[m], h = m > 3 ? m : m === 1 ? 7 : m && abs(nz) < .02 ? 6 : m === 3 ? 3 : abs(nz) > .6 ? (m ? 2 : 0) : 1;   // h＝返し方：0 砂の地面 1 立っている物（杭・舟・流木）2 板の上 3 石 4 葉 5 草 6 なめらかな壁 7 海
    for (let j = 0; j < c; j++, e++) { const u = c > 1 ? (r() - .5) * s : 0, v = c > 1 ? (r() - .5) * s : 0;
      X.set([a[o] + tx * u + bx * v + g() * d, a[o + 1] + ty * u + by * v + g() * d, a[o + 2] + bz * v + g() * d, nx, ny, nz, sqrt(A / c) * (h === 1 ? .45 : h === 6 ? .08 : RT[m]) * (h === 4 || h === 5 || h === 7 ? 1 : .55 + .9 * r()) * (r() < .5 ? -1 : 1), h, g() * 9, g() * 9, g() * 9, r() * 6.3], e * 12); I[e] = i; } }
  return { X, I, sea, n, a };
}

const RM = 27, BIN = .01, RX = 12.5;   // 聞こえるのは 27 m 先まで。強さの線は 10 ms ごと。耳の感度は 12.5 m ぶんまで持ちあげる
let Bt, Bl, Br, Bi, Bw;
/* こだま。P＝narabe の表。p＝声の出た所、d＝向き、eye・yaw＝左右を決める目の場所と見る向き、f＝声の高さ（koewo の f）、sr2＝返りの列の細かさ
   → { L:[K 本], R:[K 本]（uke(k) があれば、その入れ物へ）, n, kaeri:[[秒, 強さ 0〜1]…], g:点ごとの強さ, t:点ごとの秒 } */
export const nagasa = (rm, sr2) => ceil((2 * rm / C + .06) * sr2);   // 返りの列の長さ
export function kodama(P, { p, d, haba, eye, yaw, f, T, sr2, sr, rm = RM, uke }) {
  const X = P.X, N = X.length / 12, a = P.a, n = nagasa(rm, sr2), L = [], R = [], nb = ceil(2 * rm / C / BIN) + 14, E = new Float32Array(nb), sy = sin(yaw), cy = cos(yaw), [px, py, pz] = p, [ex, ey] = eye;
  if (!Bt || Bt.length < N + 4096) { Bt = new Float32Array(N + 4096); Bl = new Float32Array(N + 4096); Br = new Float32Array(N + 4096); Bi = new Int32Array(N + 4096); Bw = new Int32Array(N + 4096); }
  for (let k = 0; k < K; k++) { const [l, r] = uke ? uke(k) : [new Float32Array(n), new Float32Array(n)]; L.push(l); R.push(r); }
  // 表：距離ごと（広がり・吸われ方・耳の持ちあげ）と、出す向きごと。高さ K 本ぶん
  const QR = 8, QA = 64, GR = new Float32Array((RM * QR + 2) * K), GA = new Float32Array((QA + 2) * K), a0 = kuuki(f[0] / 100);
  for (let i = 0; i <= RM * QR + 1; i++) { const r = max(.4, i / QR), u = min(r, RX), v = (u / r) ** 2 * dB(2 * a0 * (u - r)) * ss((rm - r) / rm / .25); for (let k = 0; k < K; k++) GR[i * K + k] = v * dB(-2 * r * (kuuki(f[k] / 100) - a0)) / (1 + cos(2 * PI * f[k] / sr)); }
  for (let i = 0; i <= QA + 1; i++) for (let k = 0; k < K; k++) GA[i * K + k] = hirogari(i / QA * 2 - 1, f[k], haba);
  let m = 0;
  const Fi = new Float32Array(nb * 60), oku = (t, v, ca, r, x, y, w, so) => { const dx = x - ex, dy = y - ey, l = 1 / sqrt(dx * dx + dy * dy + .01), s = (dx * cy - dy * sy) * l, c = (dx * sy + dy * cy) * l, u = v * (c < 0 ? 1 + .4 * c : 1), ia = round((ca + 1) / 2 * QA) * K, ir = round(r * QR) * K; Bt[m] = t; Bl[m] = u * sqrt(.51 - .49 * s); Br[m] = u * sqrt(.51 + .49 * s); Bi[m] = ia << 16 | ir; Bw[m++] = w; const e = v * GA[ia] * GR[ir] * 2; if (so) Fi[t * 6000 | 0] += e; else E[t / BIN | 0] += e * e; };   // so＝そろって返る分は、同じ時に着く物どうしを先に足す
  let sd = 1e9, gd = 1e9; for (let i = 0; i < P.sea.length; i += 2) { const q = (P.sea[i] - px) ** 2 + (P.sea[i + 1] - py) ** 2; if (q < sd) sd = q; }   // 真下は海か、ほかの物か
  for (let i = 0, o = 0; i < N; i++, o += 12) {
    const x = X[o] - px, y = X[o + 1] - py, z = X[o + 2] - pz, h2 = x * x + y * y, r = sqrt(h2 + z * z), h = X[o + 7]; if (h2 < gd && h !== 4 && h !== 7 && z < 0) gd = h2; if (r > rm || r < .25) continue;
    const c = -(x * X[o + 3] + y * X[o + 4] + z * X[o + 5]) / r; let v = X[o + 6];
    if (h === 4 || h === 5 || h === 7) { const w = cos((x * X[o + 8] + y * X[o + 9] + z * X[o + 10]) / r + X[o + 11]), q = w * w; v *= .15 + 3.2 * q * q * q; }   // 葉：一枚ずつの向きで、きらりと返ったり返らなかったり。コウモリが動くと変わる
    else { if (c < .03) continue; const q = c * c; v *= h === 1 ? .35 + .65 * c : h === 3 || h === 6 ? .3 + .7 * q : .045 + .955 * q * q * q; }   // 地面と板の上は、真下が強く、ななめはほとんど向こうへ逃げる
    oku(2 * r / C, v, (x * d[0] + y * d[1] + z * d[2]) / r, r, X[o], X[o + 1], P.I[i]); }
  // 平らな面：正面から当たると、面のあちこちの返りがそろって、強い一発になる（面までのいちばん短い距離で返る）
  for (let i = 0, o = 0; i < P.n && m < Bt.length - 9; i++, o += 8) { const k = a[o + 7]; if (k === 1 || k > 3) continue; const x = a[o] - px, y = a[o + 1] - py, z = a[o + 2] - pz, h = -(x * a[o + 3] + y * a[o + 4] + z * a[o + 5]); if (h < .3 || h > rm) continue; const q = (x * x + y * y + z * z) / (h * h) - 1; if (q > .16) continue;
    oku(2 * h / C, a[o + 6] * exp(-q / .04) / (.252 * h) * (k && abs(a[o + 5]) < .02 ? 1.2 : k ? .4 : .2), (x * d[0] + y * d[1] + z * d[2]) / h / sqrt(1 + q), h, a[o], a[o + 1], i, 1); }
  if (sd < gd * 1.2 && sd < 9) { const h = pz - .7; if (h > .3 && h < rm) for (let i = 0; i < 5; i++) oku(2 * (h + .03 * i * random()) / C, h * .42 * exp(-.55 * i) * (.6 + .8 * random()), -d[2], h, px, py, -1, 1); }   // 海は鏡。真下からだけ返る
  for (let i = 0; i < Fi.length; i++) if (Fi[i]) E[i / 60 | 0] += Fi[i] * Fi[i];
  // 耳の感度：強い返りほどおさえ、声より 8〜22 dB 下におさめる。とても弱い返りは、弱いまま
  const w = max(1, round(T / BIN * .5)), x = new Float32Array(nb), S = new Float32Array(nb), G = new Float32Array(nb);
  for (let i = 0; i < nb; i++) { let u = 0; for (let j = -w; j <= w; j++) if (i + j >= 0 && i + j < nb) u += E[i + j] * (1 - abs(j) / (w + 1)); x[i] = max(-45, 10 * Math.log10(u + 1e-12)); }
  for (let i = 0; i < nb; i++) { let u = 0, c = 0; for (let j = max(0, i - 14); j <= min(nb - 1, i + 14); j++) { u += x[j]; c++; } const q = x[i] + .5 * cl(x[i] - u / c, -12, 8) - UE, y = q > 0 ? -9 + 2 * Math.tanh(q / 8) : q > -22 ? -9 + .62 * q : -22.64 + 1.5 * (q + 22); G[i] = dB(y - x[i]); S[i] = dB(y + 8); }   // まわりより強い返りは、少し立てる（耳は変わり目に敏い）
  const g = new Float32Array(P.n), tt = new Float32Array(P.n);
  for (let i = 0; i < m; i++) { const t = Bt[i], b = t / BIN, j = b | 0, q = G[j] + (G[j + 1] - G[j]) * (b - j), l = Bl[i] * q, r = Br[i] * q, ia = Bi[i] >>> 16, ir = Bi[i] & 65535, it = (Br[i] - Bl[i]) / (Br[i] + Bl[i] + 1e-12 * (Bl[i] < 0 ? -1 : 1)) * .0003, il = round((t + it) * sr2), iR = round((t - it) * sr2);
    for (let k = 0; k < K; k++) { const v = GA[ia + k] * GR[ir + k]; L[k][il] += l * v; R[k][iR] += r * v; }
    const z = Bw[i]; if (z >= 0) { const v = sqrt(l * l + r * r) * GA[ia] * GR[ir] * 2; if (v > g[z]) { g[z] = v; tt[z] = t; } } }
  const kaeri = []; for (let i = 0; i < nb; i += 2) if (S[i] > .03) kaeri.push([i * BIN, min(1, S[i])]);
  return { L, R, n, kaeri, g, t: tt, m };
}
const UE = 2;

// ---------- ガの耳：片方に細胞が二つだけ。高さは分からないので、声の形は使わず、山のない雑音の短い音にする（Miller & Surlykke 2001 BioScience 51:570-581、中野 2012 植物防疫 66:300）
// lo〜hi Hz の雑音（なだらかな肩、4 次ずつ）を T 秒。立ちあがり ta 秒、なめらかに消える。山の所の強さ（二乗平均）を 1 にそろえる
function zatsu(sr, T, lo, hi, ta, r) {
  const n = ceil(T * sr), m = round(.016 * sr), x = new Float32Array(n + m), y = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n + m; i++) x[i] = r() * 2 - 1;
  for (const [f, h] of [[lo, -1], [lo, -1], [hi, 1], [hi, 1]]) { const w = 2 * PI * f / sr, c = cos(w), al = sin(w) / sqrt(2), q = 1 + al, b0 = (1 - h * c) / 2 / q, a1 = -2 * c / q, a2 = (1 - al) / q; let u = 0, v = 0; for (let i = 0; i < n + m; i++) { const p = x[i], z = b0 * p + u; u = 2 * h * b0 * p - a1 * z + v; v = b0 * p - a2 * z; x[i] = z; } }
  for (let i = 0; i < n; i++) { const t = i / sr, e = ss(t / ta) * exp(-4 * t / T) * ss((T - t) / T / .4); y[i] = x[i + m] * e; a += e * e; b += y[i] * y[i]; } const u = sqrt(a / (b + 1e-20)); for (let i = 0; i < n; i++) y[i] *= u; return y; }
// d＝コウモリまでの m、T＝声の長さ。A1（感じやすい）：どの声でも「チッ」、12 m でかすか・4 m ではっきり。A2（20 dB ほど鈍い）：4.5 m より近いときだけ「トッ」、2.5 m ではっきり
export function gano(sr, T, d, r = random) {
  const x = zatsu(sr, max(.006, T * .5), 2000, 6000, .002, r), g = .08 * dB(-2.25 * (max(d, 3) - 4)) * (.88 + .24 * r()), t = d < 4.5 ? zatsu(sr, cl(T * .45, .015, .04), 250, 900, .003, r) : [], k = .12 * dB(-7 * (max(d, 2.5) - 2.5)) * (.88 + .24 * r()), y = new Float32Array(max(x.length, t.length));
  for (let i = 0; i < x.length; i++) y[i] = x[i] * g; for (let i = 0; i < t.length; i++) y[i] += t[i] * k; return y; }

// ================= 鳴らす（WebAudio） =================
const PAD = .25, NL = 36, MIMI = { hito: 0, inu: 4500, neko: 8000, komori: 1e5, ga: 1e5 };   // 波の輪の長さ／聞こえる上の端（ゆっくりの世界の Hz）
const HIKI = [[1, 1, 1], [.965, 1.05, .8], [1.04, .93, 1.3], [1.018, .98, 1.05]];     // 匹ごとの 高さ・長さ・曲がり
const MU = [[1, 3.98, .8, 9000, 1, 0], [1, .72, .45, 7000, 1, 1], [.94, 4.24, .9, 2400, .5, 0], [.94, 3.86, .45, 7000, 1, 1]];   // 波の置き場：速さの比・方位・左右の広さ・高い方の端・大きさ・もとの列（0 寄せる波 1 杭の水と風）
export function oto({ base = './', ctx = null, kara = null } = {}) {
  const kaki = !!(ctx && ctx.startRendering); let AC = null, out, an, koeB, kodB, mf, namiV, namiS, sp, mu, src = [], wave = null, jb = kara && Promise.resolve(false), P = kara, mi = 'hito', yw = 4.45, ya = 9, yt = -9, on = 1, nOn = 1, mic = null, mae = {}, um = 1, uL, uA, uB, hz = { a: 1, b: 1, t: -9, d: .3 }; const bins = new Uint8Array(1024);
  const G = v => { const g = AC.createGain(); g.gain.value = v; return g; }, LP = (f, q = .7, t = 'lowpass') => { const b = AC.createBiquadFilter(); b.type = t; b.frequency.value = min(f, AC.sampleRate * .49); b.Q.value = 20 * Math.log10(q); return b; }, tsuna = (...a) => { a.reduce((x, y) => (x.connect(y), y)); return a[0]; }, yoru = (q, v, t, c) => { q.cancelScheduledValues(t); q.setTargetAtTime(v, t, c); };

  // 触れる前の用意：読みこみと decode（AudioContext は、触れるまで作らない）
  function junbi() { return jb || (jb = (async () => { try {
    const b = await (window.toru||((u,k,o)=>fetch(u,o).then(r=>r[k]())))(base.replace(/\/?$/, '/') + 'nami.m4a', 'arrayBuffer'), O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new O(2, 1, 32000); } catch (e) { c = new O(2, 1, 44100); }
    wave = await new Promise((ok, ng) => { const p = c.decodeAudioData(b, ok, ng); if (p && p.then) p.then(ok, ng); }); if (AC) nagasu(); return true; } catch (e) { jb = null; return false; } })()); }

  function kumu() {
    out = G(on); const pre = G(.8), lim = AC.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = abs(x); cv[i] = a < .6 ? x : Math.sign(x) * (.6 + .27 * Math.tanh((a - .6) / .27)); } lim.curve = cv; tsuna(out, pre, lim, AC.destination);   // 声が重なっても .87 を超えない
    an = AC.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .6;
    koeB = G(0); mf = [.51, .601, .9, 2.563].map(q => LP(2e4, q)); tsuna(koeB, ...mf, out); mf[3].connect(an); kodB = G(0); kodB.connect(out); kodB.connect(an);
    namiV = G(.6); namiS = G(0); uL = LP(2e4, .5); uA = G(1); uB = G(1); tsuna(namiV, uL, namiS, out); uA.connect(namiV); uB.connect(namiV); sp = [AC.createChannelSplitter(2), AC.createChannelSplitter(2)];
    mu = MU.map(([r, az, w, hi, g, ch], i) => { const f = LP(hi, .5), a = G(g), p = AC.createStereoPanner ? AC.createStereoPanner() : null; sp[i >> 1].connect(f, ch); const u = i % 2 ? uB : uA; if (p) tsuna(f, a, p, u); else tsuna(f, a, u); return { az, w, hi, f, p }; }); muku(0); umi(um, 0); }
  function nagasu() { if (!wave || src.length) return; const t = AC.currentTime; for (const [i, r, o] of [[0, 1, .02], [1, .94, .53]]) { const s = AC.createBufferSource(); s.buffer = wave; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + NL; s.playbackRate.value = hz.b * r; s.connect(sp[i]); s.start(t, PAD + o * NL); src.push([s, r]); } namiS.gain.setValueAtTime(0, t); namiS.gain.linearRampToValueAtTime(nOn, t + .05); }
  function hajime(ac) { if (!AC) { const A = window.AudioContext || window.webkitAudioContext; try { AC = ctx || ac || new A({ latencyHint: 'interactive' }); } catch (e) { AC = new A(); } kumu(); mimi(mi); if (mi === 'hito') yoru(namiV.gain, NAMI, AC.currentTime, .3); if (wave) nagasu(); else junbi(); } if (!kaki && AC.state !== 'running') AC.resume(); return AC; }   // ac＝頁が先に作った AudioContext（なくてよい）

  // 時間の速さ：0.3 秒で 1 → 0.1（0.1 → 1）。テープがゆっくり止まるように、波は低く沈んで消える
  const v = (t = AC ? AC.currentTime : 0) => hz.a * (hz.b / hz.a) ** cl((t - hz.t) / hz.d);
  function hayasa(b, t) { const a = v(t); if (hz.b === b) return; hz = { a, b, t, d: max(.02, .3 * abs(log(b / a)) / log(10)) }; for (const [s, r] of src) { const q = s.playbackRate; q.cancelScheduledValues(t); q.setValueAtTime(a * r, t); q.exponentialRampToValueAtTime(b * r, t + hz.d); } if (b < 1) yoru(namiV.gain, 0, t + .14, .22); else yoru(namiV.gain, NAMI, t + .35, 1.1); }   // もどるときは、声が消えて一度しずかになってから、波がそっと満ちてくる
  function mimi(na, at) { if (!(na in MIMI)) return; mi = na; if (!AC) return; const t = at ?? AC.currentTime, h = na === 'hito', f = min(MIMI[na] || 2e4, AC.sampleRate * .49, 2e4); hayasa(h ? 1 : .1, t); yoru(koeB.gain, h ? 0 : 1, t, h ? .03 : .008); yoru(kodB.gain, na === 'komori' ? 1 : 0, t, na === 'komori' ? .008 : .04); for (const b of mf) if (!h) b.frequency.setValueAtTime(f, t); }

  // 見ている向き：波の左右と、うしろの音のこもり
  function muku(c) { for (const m of mu) { const s = sin(m.az - yw) * m.w * (.3 + .7 * um), q = cos(m.az - yw), f = min(q < 0 ? m.hi * (1 + .62 * q) : m.hi, AC.sampleRate * .45); if (c) { m.p && m.p.pan.setTargetAtTime(s, AC.currentTime, c); m.f.frequency.setTargetAtTime(f, AC.currentTime, c); } else { if (m.p) m.p.pan.value = s; m.f.frequency.value = f; } } }
  // 海の近さ x：1＝浜、0〜1＝遠い海（小さく、高い所がなくなり、左右の広がりもせまい。杭の水は先に消える）。c＝変わる速さ（秒）
  function umi(x, c = .25) { um = cl(x); if (!AC) return; const t = AC.currentTime, f = min(900 * 22 ** (um ** 1.2), 2e4, AC.sampleRate * .49), y = (q, v) => { if (c) yoru(q, v, t, c); else q.value = v; }; y(uL.frequency, f); y(uA.gain, um ** .6); y(uB.gain, um ** 1.5); muku(c); }
  function yaw(a) { yw = a; if (!AC || abs(a - ya) < .004 || AC.currentTime - yt < .04) return; ya = a; yt = AC.currentTime; muku(.05); }

  /* 声を一回 → { t0（AudioContext の時刻）, kaeri:[[往復の秒, 強さ 0〜1]…], ma（次の声までの秒）, t・g（ten の点ごとの、返りの秒と強さ） } */
  function koe({ p, muki, owai = 0, yaw: y = yw, eye, kind = 'komori', i = 0, dir, shu = true, kodama: kd = shu && mi === 'komori', at } = {}) {
    const w = kind === 'watashi', q = kata(w ? 0 : owai), z = { t0: AC ? AC.currentTime : 0, kaeri: [], ma: q.ma }; if (!AC || mi === 'hito' || !on) return z; const ima = at ?? AC.currentTime, aida = ima - (mae[i] ?? -9); mae[i] = ima;
    const sr = AC.sampleRate, bat = mi === 'komori', ga = mi === 'ga', [a, b, c] = HIKI[i & 3], nm = u => { const l = Math.hypot(u[0], u[1], u[2]) || 1; return [u[0] / l, u[1] / l, u[2] / l]; }, d = nm((w ? dir : muki) || [0, 1, 0]), e = eye || p, dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2], r = Math.hypot(dx, dy, dz), l2 = Math.hypot(dx, dy) || 1, pn = w || r < .3 ? 0 : (dx * cos(y) - dy * sin(y)) / l2 * min(1, l2 / r * 1.15);
    const oku = (x, g) => { const B = AC.createBuffer(2, x.length + ceil(.001 * sr), sr); for (let ch = 0; ch < 2; ch++) { const o = B.getChannelData(ch), u = g * sqrt(.51 + (ch ? .49 : -.49) * pn), sh = round((.0003 + (ch ? -.0003 : .0003) * pn) * sr); for (let j = 0; j < x.length; j++) o[j + sh] = x[j] * u; } return B; }, tane = () => oku(gano(sr, q.T, r), shu ? 1 : .2);   // 左右の大きさの差と、わずかな時刻の差
    let s = null, g = 0, kg, B; if (ga) B = tane(); else { q.fs *= a; q.fe *= a; q.T *= b; q.a *= c; s = koewo(sr, q);
    const a0 = kuuki(s.f[0] / 100), ca = r > .3 ? -(dx * d[0] + dy * d[1] + dz * d[2]) / r : 1, far = w ? .9 : bat ? (1 / (1 + r / 6)) ** .5 : 1.6 / (1 + r / 6);   // イヌとネコの耳は、耳を切りかえたときに急に小さくならないように +4 dB
    g = LV * q.g * (shu ? 1 : .2) * far; kg = s.f.map(f => w ? 1 : hirogari(ca, f, HABA) * dB(-(kuuki(f / 100) - a0) * r * (bat ? .4 : 1))); if (bat && !w && kg[0] < .5) { const u = .5 / kg[0]; for (let k = 0; k < K; k++) kg[k] *= u; }   // コウモリの耳のとき、自分の声は遠くても向こう向きでも、よく聞こえる
    const v = new Float32Array(s.n), hg = kg[K - 1] * (r < 1 ? 1 : 1 / sqrt(r)); for (let j = 0; j < s.n; j++) { let x = s.h[j] * hg; for (let k = 0; k < K; k++) x += s.s[k][j] * kg[k]; v[j] = x; } B = oku(v, g); }
    // こだま：点から作った返りの列（K 本）を、声の切れはしとたたみこむ
    const kazu = !w && q.ma < .15 && aida < .3 ? cl(round(aida / q.ma), 1, 4) : 1;   // つかまえる直前は、頁から呼ばれる間より細かく続くので、足りない分をここで足す
    let R = null; const rb = []; if (kd && shu && P && bat) { const rm = cl(q.ma * C * .85, 3.5, RM), m = nagasa(rm, sr / 2); R = kodama(P, { p, d, haba: w ? HABA_W : HABA, eye: e, yaw: y, f: s.f, T: s.T, sr2: sr / 2, sr, rm, uke: k => { const x = rb[k] = AC.createBuffer(2, m, sr / 2); return [x.getChannelData(0), x.getChannelData(1)]; } }); }
    const t0 = at ?? AC.currentTime + .004, S = (buf, ...to) => { const x = AC.createBufferSource(); x.buffer = buf; tsuna(x, ...to); x.start(t0); return x; }, kesu = [S(B, koeB)]; for (let j = 1; j < kazu; j++) { const x = AC.createBufferSource(); x.buffer = ga ? tane() : B; x.playbackRate.value = 1 - .035 * j * owai; x.connect(koeB); x.start(t0 + aida * j / kazu * (.97 + .06 * random())); kesu.push(x); }
    if (R) { const kb = G(KOD * g * max(.7, kg[0])); kb.connect(kodB); kesu.push(kb); for (let k = 0; k < K; k++) { const cv = AC.createConvolver(), ib = AC.createBuffer(1, s.n, sr); ib.getChannelData(0).set(s.s[k]); cv.normalize = false; cv.buffer = ib; kesu.push(S(rb[k], cv, kb), cv); } z.kaeri = R.kaeri; z.t = R.t; z.g = R.g; }
    if (!kaki) setTimeout(() => { for (const x of kesu) try { x.disconnect(); } catch (e) { } }, ((R ? R.n / sr * 2 : 0) + B.length / sr + .4) * 1000);
    z.t0 = t0; return z; }

  // マイク：15 kHz より高い音だけを取り出し、発振器とかけ合わせて 0〜5 kHz に下ろす（録音も送信もしない）
  async function mike(f0 = 18000) { hajime(); if (mic) return tune(f0); const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), m = AC.createMediaStreamSource(st), mix = G(0), osc = AC.createOscillator(), co = AC.createDynamicsCompressor(), g = G(1);
    co.threshold.value = -24; co.ratio.value = 12; osc.frequency.value = f0; osc.connect(mix.gain); osc.start(); m.connect(an); tsuna(m, ...[.51, .601, .9, 2.563].map(q => LP(15000, q, 'highpass')), mix, LP(5000, .54), LP(5000, 1.31), G(6), co, g, out); mic = { st, osc, m, g }; return st; }
  function mikeOff() { if (!mic) return; mic.st.getTracks().forEach(t => t.stop()); mic.m.disconnect(); mic.g.disconnect(); mic.osc.stop(); mic = null; }
  const tune = f0 => { mic && mic.osc.frequency.setTargetAtTime(f0, AC.currentTime, .05); };

  return { junbi, hajime, mimi, koe, yaw, umi, mike, mikeOff, tune, v, ma: o => kata(o).ma,
    ten(a) { const f = !P; P = narabe(a); if (f && !kaki) try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, q = oto({ ctx: new O(2, 128, 44100), kara: P }), e = [a[0], a[1], a[2]]; q.hajime(); for (const m of ['komori', 'komori', 'ga']) { q.mimi(m); q.koe({ p: [e[0], e[1] + 1, e[2] + 3], muki: [0, 0, -1], eye: e }); } } catch (e) { } },   // はじめだけ、鳴らさない AudioContext で二、三声ためして、一声目から速く。二度目からは表を差しかえるだけで、鳴っている音は切れない
    spectrum() { if (an) an.getByteFrequencyData(bins); return bins; }, get nyq() { return AC ? AC.sampleRate / 2 : 24000; }, get micOn() { return !!mic; },
    nami(x) { nOn = x ? 1 : 0; if (AC) yoru(namiS.gain, nOn, AC.currentTime, .08); }, oto(x) { on = x ? 1 : 0; if (AC) yoru(out.gain, on, AC.currentTime, .04); },
    suspend() { return AC && AC.state === 'running' ? AC.suspend() : null; }, resume() { return AC && AC.state !== 'running' ? AC.resume() : null; }, get AC() { return AC; } };
}
const LV = .34, KOD = 1.4, NAMI = .33, HABA = .66, HABA_W = .52;   // 声の大きさの上の端／こだまの足し（+3 dB）／ひとの耳のときの波（声とならぶ大きさ）／口の広がり（45 kHz で半分になる角。コウモリ 38°・見る人 30°）
