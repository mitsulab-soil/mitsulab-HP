/* © mitsulab. 脳の計算。脳の表面の升の上で、三つの計算を毎秒 30 回すすめる。画面の光は、この値から描く。
   一、膜の波……フィッツヒュー・南雲の式（1961–62）。興奮して、しばらく休む。となりの升との差で伝わる
   二、候補の広がり……量子ウォークの式。複素数の振幅 A＋iB をとなりへ広げる。A²＋B² の合計は 1 のまま
   三、まとめ……升の値を、内側の結び目へ重みつきで足す（1,024 → 256 → 64 → 16 → 1）。重みは位置から決めた模型
   働きを外すと、その升のつながりを切る。波も候補も、そこを通れない */
export const HZ = 30, LAG = 8, ROWS = 64;                            // 一段すすむのにかかる刻み、線の上に残す過去の長さ
/* 配られた形を読みもどす */
export async function hodoku(u) {
  const s = (u instanceof ArrayBuffer ? new Response(u) : await fetch(u)).body.pipeThrough(new DecompressionStream('gzip')), ab = await new Response(s).arrayBuffer(), hl = new DataView(ab).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))), U = new Uint8Array(ab); let o = 4 + hl;
  const get = (rows, cols, T) => { const b = T.BYTES_PER_ELEMENT, n = rows * cols, q = U.subarray(o, o + n * b), out = new Uint8Array(n * b); o += n * b; for (let k = 0; k < b; k++) for (let c = 0, a = k * n; c < cols; c++) for (let r = 0, d = c * b + k; r < rows; r++, d += cols * b) out[d] = q[a++]; return new T(out.buffer); }, raw = n => U.slice(o, o += n); return { H, get, raw };
}
/* 線の点（16 バイト）：位置・向き・重み・つながりの印・いちばん近い升 */
function senten(kp, get) { const KD = get(kp, 3, Int16Array), KN = get(kp, 3, Uint8Array), KW = get(kp, 2, Uint8Array), KC = get(kp, 1, Uint16Array), KB = new ArrayBuffer(kp * 16), s = new Int16Array(KB), b = new Uint8Array(KB); for (let i = 0; i < kp; i++) { for (let k = 0; k < 3; k++) { s[i * 8 + k] = KD[i * 3 + k] + (i ? s[i * 8 + k - 8] : 0); b[i * 16 + 6 + k] = KN[i * 3 + k]; } b[i * 16 + 9] = KW[i * 2]; b[i * 16 + 10] = KW[i * 2 + 1]; s[i * 8 + 6] = KC[i]; } return KB; }
/* くわしい部分：神経の束（両はしの場所つき）、神経細胞の枝 */
export async function kuwashii(u) {
  const { H, get, raw } = await hodoku(u), { fn, fl, sn } = H, k16 = H.scale / 32767, fd = get(fn * fl, 3, Int16Array), G = raw(fn), A = raw(fn), B = raw(fn), sp = get(sn, 6, Int16Array), sb = get(sn, 3, Uint8Array), sd = get(sn, 2, Uint16Array), FB = new ArrayBuffer(fn * fl * 12), s = new Int16Array(FB), b = new Uint8Array(FB), P = new Float32Array(fn * fl * 3), L = new Float32Array(fn * fl);
  for (let i = 0; i < fn; i++) { const r = Math.random() * 255; for (let j = 0; j < fl; j++) { const v = i * fl + j; for (let k = 0; k < 3; k++) { s[v * 6 + k] = fd[v * 3 + k] + (j ? s[v * 6 + k - 6] : 0); P[v * 3 + k] = s[v * 6 + k] * k16; } b[v * 12 + 6] = j / (fl - 1) * 255; b[v * 12 + 7] = G[i]; b[v * 12 + 8] = r; if (j) L[v] = L[v - 1] + Math.hypot(P[v * 3] - P[v * 3 - 3], P[v * 3 + 1] - P[v * 3 - 2], P[v * 3 + 2] - P[v * 3 - 1]); } }
  const SB = new ArrayBuffer(sn * 20), s1 = new Int16Array(SB), u8 = new Uint8Array(SB), h1 = new Uint16Array(SB); for (let i = 0; i < sn; i++) { for (let k = 0; k < 6; k++) s1[i * 10 + k] = sp[i * 6 + k]; for (let k = 0; k < 3; k++) u8[i * 20 + 12 + k] = sb[i * 3 + k]; h1[i * 10 + 8] = sd[i * 2]; h1[i * 10 + 9] = sd[i * 2 + 1]; }
  return { H, FB, SB, A, B, G, P, L };
}
/* 発火の模型：領域を結び目、束を枝にした、漏れのある積分発火（ラピック 1907 の考え方）。届くたびに電位が上がり、もれて下がり、しきい値 1 を越えると発火して、束へ信号を送り出す */
export const VMM = 150, SOTO = [[0, 0], [0, 1], [0, 0], [0, 1], [0, 1], [0, 0], [0, 0], [10, 0], [10, 1], [10, 0]]; /* 信号の速さ（毎秒 mm）、外の景色から目（0）・耳（10）へ入る線の行き先と左右 */
/* 六つの働きの、主な通り道（領域の番号）。入口から、その働きと関わりの深い所まで。輪郭・色・動き・まとまり・注意・音（耳から視床への束は、脳幹を通る） */
export const MICHI = [[[0, 1], [1, 2]], [[0, 1], [1, 2], [2, 4]], [[0, 1], [1, 2], [2, 5]], [[0, 1], [1, 2], [2, 4], [4, 6]], [[0, 1], [1, 2], [20, 19], [19, 7], [7, 3]], [[10, 12], [12, 13], [13, 14]]], HAJIME = [[0], [0], [0], [0], [0, 20], [10]], MAE = [[1], [2], [2], [4], [20], [12]]; /* 信号の出どころと、その働きのすぐ手前の場所 */
export function hakka(q, o = {}) {
  const { H, A, B, L } = q, nd = H.nd, m = nd.length * 2, V = new Float32Array(m), g = new Float32Array(m).fill(1), rest = new Float32Array(m), last = new Float32Array(m).fill(-99), la2 = new Float32Array(m).fill(-99), out = Array.from({ length: m }, () => new Map()), cap = o.cap || 110, DT = 1 / HZ / 4, TAU = .55, nc = H.nc, cv = new Float32Array(nc), cr = new Float32Array(nc), cl = new Float32Array(nc).fill(-99), rnd = Math.random; let t = 0, live = [], pend = [];
  const lv = i => nd[i >> 1][5], kd = i => nd[i >> 1][6]; for (let i = 0; i < H.fn; i++) { const a = A[i], b = B[i]; if (a === 255 || b === 255 || a === b) continue; for (const [x, y, d] of [[a, b, 1], [b, a, -1]]) { if (kd(y) === 2) continue; if (kd(x) === 2 && lv(y) !== 1) continue; let e = out[x].get(y); if (!e) out[x].set(y, e = { to: y, f: [], u: 1 }); e.f.push(i * d + (d < 0 ? -1 : 0)); } }
  const E = out.map((M, a) => [...M.values()].map(e => { const up = lv(e.to) - lv(a), c = Math.min(1, .45 + .16 * Math.log2(1 + e.f.length)); e.w = c * (up > 0 ? kd(a) ? 1.5 : lv(a) === 2 ? 1.30 : .92 : up === 0 ? .50 : kd(e.to) ? .20 : .26); e.k = up > 0 ? 1.5 : .8; return e; }).sort((x, y) => y.w - x.w));
  const cell = H.cell.map(c => { let b = 1e9, j = 0; nd.forEach((q, i) => { if (q[6]) return; const d = Math.hypot(q[1] - Math.abs(c[0]), q[2] - c[1], q[3] - c[2]); if (d < b) { b = d; j = i * 2 + (c[0] > 0 ? 1 : 0); } }); return j; });
  const spikes = [], pulses = [], cells = [];
  /* 発火：つながりごとに、束の中の何本かへ信号をのせる。使ったつながりは、しばらく効きが落ちる */
  /* 一つの働きを選ぶと、その通り道がよく伝わり、ほかは静かになる。外した働きへも信号は届く。届いても、発火しない */
  const fg = new Float32Array(m).fill(1); function focus(k) { const P = MICHI[k]; fg.fill(P ? .42 : 1); for (const es of E) for (const e of es) e.p = 0; for (const [a, b] of P || []) for (const s of [0, 1]) { fg[a * 2 + s] = fg[b * 2 + s] = 1; const e = E[a * 2 + s].find(e => e.to === b * 2 + s); if (e) e.p = 1; } for (const es of E) es.sort((x, y) => y.p - x.p || y.w - x.w); } /* 通り道の束から先に送る */
  /* 押した合図。出どころと、すぐ手前の場所から、いっせいに走りだす。戻したときは、その場所がすぐに発火する。外したときは、届いても発火しない */
  function go(k) { for (const r of [...HAJIME[k], ...MAE[k]]) for (const s of [0, 1]) { const j = r * 2 + s; if (t - la2[j] < .9) continue; /* 続けて押しても、同じ場所の発火は 1 秒に 3 回まで */ rest[j] = 0; V[j] = 1.2; } }
  function send(a) { for (const e of E[a]) { const room = cap - live.length; if (room <= 0 && !e.p) break; const w = e.p ? 1.7 * g[e.to] : e.w * e.u * g[e.to] * fg[e.to]; if (!e.p && w < .10) continue; const n = e.p ? Math.max(3, Math.min(6, e.f.length)) : Math.max(1, Math.min(4, room, Math.round((.6 + .55 * Math.log2(1 + e.f.length)) * e.k * (.7 + .6 * rnd())))); for (let i = 0; i < n; i++) { const f = e.f[rnd() * e.f.length | 0], j = f < 0 ? -f - 1 : f, len = L[j * H.fl + H.fl - 1], t0 = t + rnd() * .30, d = len / VMM * (.92 + .16 * rnd()); pulses.push([j, f < 0 ? -1 : 1, t0 * HZ, d * HZ, a]); live.push(t0 + d); if (w > .02) pend.push([t0 + d, e.to, w / n]); } e.u *= .42; } }
  function kick(j, w) { V[j] += w; }
  function step(ext) {
    for (let s = 0; s < 4; s++) { t += DT;
      for (let i = pend.length - 1; i >= 0; i--) if (pend[i][0] <= t) { const [, j, w] = pend[i]; if (j < 0) { cv[-j - 1] += w; } else if (rest[j] <= 0) V[j] += w; pend.splice(i, 1); }
      for (let j = 0; j < m; j++) { if (rest[j] > 0) { rest[j] -= DT; V[j] += (0 - V[j]) * DT / .22; continue; } V[j] += -V[j] / (nd[j >> 1][6] === 2 ? 2.2 : TAU) * DT + (rnd() - .5) * .10 * (nd[j >> 1][6] === 2 ? .3 : 1); if (V[j] < -.35) V[j] = -.35; if (V[j] >= 1 && g[j] > .3) { V[j] = -.30; rest[j] = .52; la2[j] = last[j]; last[j] = t; spikes.push(j); send(j); cell.forEach((r, c) => { if (r === j) pend.push([t + .02 + rnd() * .16, -c - 1, 1.3]); }); } else if (V[j] > 1) V[j] = 1; }
      for (let c = 0; c < nc; c++) { if (cr[c] > 0) { cr[c] -= DT; cv[c] *= 1 - DT / .2; continue; } cv[c] += -cv[c] / .5 * DT + (rnd() - .478) * .16; if (cv[c] >= 1) { cv[c] = -.3; cr[c] = .55; cl[c] = t; cells.push([c, t * HZ]); } } }
    for (const es of E) for (const e of es) e.u += (1 - e.u) / HZ / 3.2; live = live.filter(x => x > t);
  }
  const ext = (k, d) => { const [q, s] = SOTO[k], t0 = t, D = d || .85; pulses.push([-k - 1, 1, t0 * HZ, D * HZ, -1]); pend.push([t0 + D, q * 2 + s, .62]); };
  const take = () => { const o = { spikes: spikes.splice(0), pulses: Float32Array.from(pulses.splice(0).flat()), cells: Float32Array.from(cells.splice(0).flat()) }; return o; };
  return { m, V, g, last, spikes, take, cv, cl, cell, E, step, kick, ext, focus, go, get t() { return t; }, get live() { return live.length; } };
}
export async function yomu(u) {
  const { H, get, raw } = await hodoku(u);
  const { n, c, r, m, l, fn, fl } = H, mm = H.scale / 32767, P = get(n, 3, Int16Array), N8 = get(n, 2, Int8Array), at = get(n, 4, Uint8Array), cz = get(n, 1, Int16Array), deg = raw(n), back = get(r, 1, Uint32Array), e8 = get(c, 3, Int8Array), ca = get(c, 3, Uint8Array), home = get(n, 1, Uint16Array), NP = get(m, 3, Int16Array), NT = get(m, 3, Int8Array), NL = raw(m), LK = get(l, 2, Uint16Array), LW = get(l, 1, Uint16Array), fib = get(fn * fl, 3, Int16Array), fk = raw(fn), kp = H.kp || 0, KB = senten(kp, get); /* 山と谷の境の線 */
  for (let i = 3; i < P.length; i++) P[i] += P[i - 3];
  for (let i = 0; i < fn; i++) for (let j = 1; j < fl; j++) for (let k = 0; k < 3; k++) fib[(i * fl + j) * 3 + k] += fib[(i * fl + j - 1) * 3 + k];
  const cen = new Float32Array(n * 3), nor = new Float32Array(n * 3), st = new Uint32Array(n + 1), ring = new Uint32Array(r), tri = new Uint16Array(c * 3), fill = new Uint8Array(c), cor = new Float32Array(c * 3); let id = 0;
  for (let i = 0; i < n * 3; i++) cen[i] = P[i] * mm;
  for (let i = 0; i < n; i++) { let x = N8[i * 2] / 127, y = N8[i * 2 + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = x; x = (1 - Math.abs(y)) * (a >= 0 ? 1 : -1); y = (1 - Math.abs(a)) * (y >= 0 ? 1 : -1); } const s = 1 / Math.hypot(x, y, z); nor[i * 3] = x * s; nor[i * 3 + 1] = y * s; nor[i * 3 + 2] = z * s; }
  for (let i = 0, k = 0; i < n; i++) { st[i] = k; for (const e = k + deg[i]; k < e; k++) { const t = back[k] ? id - back[k] : id++; ring[k] = t; tri[t * 3 + fill[t]++] = i; for (let d = 0; d < 3; d++) cor[t * 3 + d] += cen[i * 3 + d]; } } st[n] = r;
  for (let t = 0; t < c; t++) { for (let q = fill[t]; q < 3; q++) tri[t * 3 + q] = tri[t * 3]; for (let d = 0; d < 3; d++) cor[t * 3 + d] = cor[t * 3 + d] / fill[t] + e8[t * 3 + d] * H.rs / 127; }
  /* となり：二つの角を分けあう升 */
  let nb_ = null; const tonari = () => { const nb = new Uint16Array(r); for (let i = 0; i < n; i++) for (let k = st[i]; k < st[i + 1]; k++) { const a = ring[k] * 3, b = ring[k + 1 < st[i + 1] ? k + 1 : st[i]] * 3; let j = i; for (let p = 0; p < 3; p++) { const x = tri[a + p]; if (x !== i && (x === tri[b] || x === tri[b + 1] || x === tri[b + 2])) j = x; } nb[k] = j; }
  /* 片方からしか見えていないつながりは外す（行きと帰りの重みをそろえる） */
  for (let i = 0; i < n; i++) for (let k = st[i]; k < st[i + 1]; k++) { const j = nb[k]; if (j === i) continue; let a = 0, b = 0; for (let q = st[i]; q <= k; q++) a += nb[q] === j; for (let q = st[j]; q < st[j + 1]; q++) b += nb[q] === i; if (a > b) nb[k] = i; } return nb; };
  return { H, n, c, m, cen, nor, at, cz, ca, st, ring, tri, cor, get nb() { return nb_ ||= tonari(); }, home, NP: Float32Array.from(NP, x => x * mm), NT: Float32Array.from(NT, x => x / 127), NL, LK, LW: Float32Array.from(LW, x => x / 65535), fib, fk, mm, KB, kp };
}
/* 計算の本体。FN＝六つの働き（場所と色） */
export function keisan(D, FN, P = {}) {
  const { n, m, cen, st, nb, home, LK, LW, H } = D, F = () => new Float32Array(n), A_ = .7, B_ = .8, E_ = P.e ?? .08, V0 = -1.1994, R0 = -.6243, SUB = P.sub ?? (n > 4e4 ? 3 : 2), DT = P.dt ?? .6 / SUB, DIF = P.d ?? Math.min(4.4, 1.5 * n / 16384), G = P.g ?? .2 * n / 32768, QS = P.qs ?? 1, NZ = P.nz ?? .11;
  let v = F().fill(V0), v2 = F(), r = F().fill(R0), a = F(), b = F(), b0 = F(), I = F(), step = 0; const age = F().fill(255), born = F(), open = F().fill(1), inv = F(), full = { v: true }, hue = new Float32Array(n * 3), mask = new Uint8Array(n * 6);
  const dg = F(), iw = F(); for (let i = 0; i < n; i++) { dg[i] = st[i + 1] - st[i]; inv[i] = 1 / Math.max(1, dg[i]); iw[i] = 1 / Math.max(4.5, dg[i]); } /* となりの少ない升は、つながりを弱めて振り切れを防ぐ */
  const near = (p, R, f) => { for (let i = 0; i < n; i++) { const d = (cen[i * 3] - p[0]) ** 2 + (cen[i * 3 + 1] - p[1]) ** 2 + (cen[i * 3 + 2] - p[2]) ** 2; if (d < R * R) f(i, d); } };
  /* 升ごとの色と、六つの働きへの属し方 */
  { const w = F(), rim = F(); for (let i = 0; i < n; i++) { const x = cen[i * 3], y = cen[i * 3 + 1], z = cen[i * 3 + 2]; rim[i] = 2.6 * Math.sin(x * .21 + z * .16 + 1) + 2.2 * Math.sin(y * .27 - z * .12) + 1.6 * Math.sin(z * .34 + y * .19 - x * .1 + 2) + 9 * (1 - D.at[i * 4 + 1] / 255) - 1; } /* 働きの場所のふちは、溝にそって不ぞろいに */
    FN.forEach((q, k) => q.p.forEach(p => near(p, 62, (i, d) => { const e = Math.exp(-d / 620); w[i] += e; for (let j = 0; j < 3; j++) hue[i * 3 + j] += q.c[j] * e; const s = Math.sqrt(d) + rim[i], g = Math.max(0, Math.min(1, (22 - s) / 5)); mask[i * 6 + k] = Math.max(mask[i * 6 + k], g * g * (3 - 2 * g) * 255); })));
    FN.forEach((q, k) => (q.e || []).forEach(p => near(p, 24, (i, d) => { const g = Math.max(0, Math.min(1, (22 - Math.sqrt(d) - rim[i] * .5) / 5)); mask[i * 6 + k] = Math.max(mask[i * 6 + k], g * g * (3 - 2 * g) * 255); }))); /* 入口が溝の奥にある働き */
    const q = [.36, .74, .84]; for (let i = 0; i < n; i++) { const t = Math.min(1, w[i] / .30) * (1 - D.at[i * 4 + 3] / 255); for (let j = 0; j < 3; j++) hue[i * 3 + j] = q[j] + (hue[i * 3 + j] / Math.max(w[i], 1e-6) - q[j]) * t; } }
  const on = new Float32Array(6).fill(1); function gate(w) { let d = 0; for (let k = 0; k < 6; k++) d += Math.abs(w[k] - on[k]); if (d < 1e-4) return false; on.set(w); let all = 1; for (let i = 0; i < n; i++) { let o = 1; for (let k = 0, j = i * 6; k < 6; k++) { const q = mask[j + k]; if (q) o *= 1 - q / 255 * (1 - on[k]); } open[i] = o; if (o < .999) all = 0; } full.v = !!all; return true; }
  /* 信号の入口：目→一次視覚野、耳→一次聴覚野、皮ふ→一次体性感覚野（左右） */
  const spot = (p, k = 45) => { const o = []; near(p, 34, (i, d) => o.push([d, i])); return o.sort((x, y) => x[0] - y[0]).slice(0, Math.max(9, Math.round(k * n / 32768))).map(x => x[1]); }, two = (x, y, z, k) => [spot([-x, y, z], k), spot([x, y, z], k)], IN = { eye: [spot([-8, -95, 3]), spot([13, -95, 3])], ear: two(47, -21, 8, 34), skin: two(40, -27, 58) };
  const pulses = []; const fire = (list, amp = 1.1, len = 7) => { if (list.length) pulses.push([list, amp, len]); }, seen = { eye: 0, ear: 0, skin: 0 }; function enter(k, side) { seen[k] = 1; fire(IN[k][side]); }
  /* 候補の広がり：離れた所に置いた、いくつもの小さな山から始める。山ごとに位相がちがう */
  let fresh = true; const seat = []; for (let i = 0; i < n; i++) if (D.at[i * 4 + 1] > 165 && D.at[i * 4 + 3] < 70) seat.push(i); const dd = (i, j) => (cen[i * 3] - cen[j * 3]) ** 2 + (cen[i * 3 + 1] - cen[j * 3 + 1]) ** 2 + (cen[i * 3 + 2] - cen[j * 3 + 2]) ** 2;
  function several(m = 13, w = 5.5) { const c = []; for (let t = 0; t < 900 && c.length < m; t++) { const i = seat[Math.random() * seat.length | 0], far = 38 - t * .02; if (open[i] > .6 && c.every(j => dd(i, j) > far * far)) c.push(i); } spread(c, w); return c; }
  function spread(cells, w = 7) { a.fill(0); b.fill(0); let s = 0; for (const c of cells) { const p = [cen[c * 3], cen[c * 3 + 1], cen[c * 3 + 2]], f = Math.random() * 6.2832, h = cells.length > 1 ? .7 + .3 * Math.random() : 1, x = h * Math.cos(f), y = h * Math.sin(f); near(p, w * 2.4, (i, d) => { const e = Math.exp(-d / (w * w)) * open[i]; a[i] += e * x; b[i] += e * y; }); } for (let i = 0; i < n; i++) s += (a[i] * a[i] + b[i] * b[i]) * dg[i]; s = 1 / Math.sqrt(s || 1); for (let i = 0; i < n; i++) { a[i] *= s; b[i] *= s; } b0.set(b); fresh = true; }
  /* 触れると一つに決まる：触れたあたりの升から、見つかる確からしさに応じて一つ選ぶ */
  function decide(p, R = 15) { const o = []; let s = 0; near(p, R, i => { const q = pr(i) * open[i] + 1e-12; o.push([i, q]); s += q; }); if (!o.length) return -1; let x = Math.random() * s, c = o[0][0]; for (const [i, q] of o) { x -= q; c = i; if (x <= 0) break; } spread([c], 3.4); if (open[c] > .5) fire(spot([cen[c * 3], cen[c * 3 + 1], cen[c * 3 + 2]], 26)); return c; }
  /* 内側の結び目 */
  const S = H.size, off = [0]; for (const x of S) off.push(off[off.length - 1] + x); const nh = new Float32Array(S[0] * 3), nw = new Float32Array(S[0]), val = new Float32Array(m * 3), hist = Array.from({ length: LAG + 1 }, () => new Float32Array(m * 3)), row = new Uint8Array(m * 4), gain = [1.9, 2.2, 3.4, 5.2, 7.5], usual = new Float32Array(m * 3), minus = [0, .35, .60, .75, .80]; const wa = F(); for (let i = 0; i < n; i++) { wa[i] = .25 + D.at[i * 4 + 1] / 255; nw[home[i]] += wa[i]; } let hp = 0; const best = new Uint16Array(m).fill(m - 1), bw = new Float32Array(m); for (let i = 0; i < LW.length; i++) { const c = LK[i * 2]; if (LW[i] > bw[c]) { bw[c] = LW[i]; best[c] = LK[i * 2 + 1]; } }
  const path = c => { const o = [home[c]]; while (o[o.length - 1] !== m - 1) o.push(best[o[o.length - 1]]); return o; };
  /* 波がすすめるのは、いま発火した領域の中だけ。まわりでは、抑える電流が波を止める */
  let rid = null, mk = null; const lr = new Float32Array(256); function regions(nd) { rid = new Uint8Array(n).fill(255); mk = F(); const b = F().fill(1e9); nd.forEach((q, i) => { if (q[6]) return; for (const s of [0, 1]) near([s ? q[1] : -q[1], q[2], q[3]], 40, (c, d) => { if (cen[c * 3] * (s ? 1 : -1) < -1) return; const e = Math.sqrt(d) + (1 - D.at[c * 4 + 1] / 255) * 5, x = e / q[4]; if (x < b[c]) { b[c] = x; rid[c] = i * 2 + s; const g = Math.max(0, Math.min(1, (q[4] * 1.25 - e) / 6)); mk[c] = g * g * (3 - 2 * g); } }); }); return nd.flatMap((q, i) => [0, 1].map(s => q[6] ? [] : spot([s ? q[1] : -q[1], q[2], q[3]], 40))); }
  const lease = j => { lr[j] = 1.35; };
  const act = F(), stat = { active: 0, core: 0 };
  /* 名前をつけた所：升の番号と、線の先を置く、いちばん表に出た升 */
  const spots = (P.spots || []).map(([x, y, z, R]) => { const o = []; let t = -1, b = -1e9; near([x, y, z], R, (i, d) => { if (cen[i * 3] * x < 0) return; o.push(i); const e = D.at[i * 4 + 1] / 255 - d / (R * R) * .9; if (e > b) { b = e; t = i; } }); return { o, t }; }), count = () => { const q = new Float32Array(spots.length * 2); spots.forEach(({ o }, k) => { let a = 0, s = 0; for (const i of o) { if (act[i] > .4) a++; s += act[i]; } q[k * 2] = a / (o.length || 1); q[k * 2 + 1] = s / (o.length || 1); }); return q; };
  /* いつもある、弱いゆらぎ：波長も向きも速さもちがう、ゆっくりした五つの波の重ね合わせ。升へ流れこむ電流として足す */
  const M = 5, SW = [], ni = F(); for (let k = 0; k < M; k++) { const L = 6.2832 / (17 + 9 * k), z = Math.random() * 2 - 1, f = Math.random() * 6.2832, q = Math.sqrt(1 - z * z), d = [q * Math.cos(f) * L, q * Math.sin(f) * L, z * L], s = F(), c = F(); for (let i = 0; i < n; i++) { const x = cen[i * 3] * d[0] + cen[i * 3 + 1] * d[1] + cen[i * 3 + 2] * d[2]; s[i] = Math.sin(x) * NZ; c[i] = Math.cos(x) * NZ; } SW.push([s, c, (.6 + .4 * Math.random()) / HZ * (k & 1 ? -1 : 1), Math.random() * 6]); }
  function drift() { for (let k = 0; k < M; k++) { const [s, c, w, f] = SW[k], x = Math.cos(w * step + f), y = Math.sin(w * step + f); if (k) for (let i = 0; i < n; i++) ni[i] += s[i] * x + c[i] * y; else for (let i = 0; i < n; i++) ni[i] = s[i] * x + c[i] * y; } }
  function next() {
    step++; drift(); for (let j = 0; j < 255; j++) if (lr[j] > 0) lr[j] = Math.max(0, lr[j] - 1.25 / HZ); for (let q = pulses.length - 1; q >= 0; q--) { const [l, amp] = pulses[q]; for (const i of l) I[i] = amp; if (--pulses[q][2] <= 0) { for (const i of l) I[i] = 0; pulses.splice(q, 1); } }
    const all = full.v;
    for (let u = 0; u < SUB; u++) {
      for (let i = 0, k = 0; i < n; i++) { const e = st[i + 1], c = v[i]; let s = 0; if (all) { for (; k < e; k++) s += v[nb[k]] - c; s *= iw[i]; } else { const oi = open[i]; for (; k < e; k++) { const j = nb[k]; s += (v[j] - c) * open[j]; } s *= iw[i] * oi; }
        const w = r[i], o = all ? 1 : open[i], l = rid ? Math.min(1, lr[rid[i]] * 3) * mk[i] : 0, y = c + DT * ((c - c * c * c / 3 - w + I[i] * o + ni[i]) + DIF * s) - (1 - o * l) * .2 * (c - V0); v2[i] = y > 2.4 ? 2.4 : y < -2.4 ? -2.4 : y; r[i] = w + DT * E_ * (c + A_ - B_ * w); if (c < 0 && y >= 0) { age[i] = 0; if (!born[i]) born[i] = .001; } }
      const t = v; v = v2; v2 = t;
    }
    /* 実部と虚部を半歩ずつずらして進める。確からしさは A²＋B前·B後（ヴィッシャーの形）で、合計が保たれる */
    for (let h = 0; h < QS * 2; h++) { const p = h & 1 ? a : b, q = h & 1 ? b : a, g = h & 1 ? G : -G; if (h === QS * 2 - 1) b0.set(b); for (let i = 0, k = 0; i < n; i++) { const e = st[i + 1], c = p[i]; let s = 0; if (all) { for (; k < e; k++) s += p[nb[k]] - c; } else { for (; k < e; k++) { const j = nb[k]; s += (p[j] - c) * open[j]; } s *= open[i]; } q[i] += g * s * inv[i]; } }
    if (fresh || step % 30 === 0) { fresh = false; const s = 1 / Math.sqrt(total()); for (let i = 0; i < n; i++) { a[i] *= s; b[i] *= s; b0[i] *= s; } }
    /* まとめる */
    nh.fill(0); let na = 0; for (let i = 0; i < n; i++) { let x = (v[i] - V0) * .38; x = x < 0 ? 0 : x > 1 ? 1 : x; if (age[i] < 250) age[i]++; if (born[i] && born[i] < 1) born[i] = Math.min(1, born[i] + .10); x *= open[i]; act[i] = x; if (x > .4) na++; const j = home[i] * 3, y = x * wa[i], k = i * 3; nh[j] += y * hue[k]; nh[j + 1] += y * hue[k + 1]; nh[j + 2] += y * hue[k + 2]; }
    const past = hist[(hp + 1) % (LAG + 1)]; val.fill(0); for (let i = 0; i < S[0]; i++) for (let k = 0; k < 3; k++) val[i * 3 + k] = Math.tanh(gain[0] * nh[i * 3 + k] / nw[i]);
    for (let i = 0; i < LW.length; i++) { const c = LK[i * 2] * 3, p = LK[i * 2 + 1] * 3, w = LW[i]; val[p] += past[c] * w; val[p + 1] += past[c + 1] * w; val[p + 2] += past[c + 2] * w; } for (let l = 1; l < S.length; l++) for (let i = off[l] * 3; i < off[l + 1] * 3; i++) { const s = val[i]; usual[i] += (s - usual[i]) * .012; val[i] = Math.tanh(gain[l] * Math.max(0, s - minus[l] * usual[i])); } /* いつもの値を引いて、変わった所を強める */
    hp = (hp + 1) % (LAG + 1); hist[hp].set(val); for (let i = 0; i < m; i++) { const x = val[i * 3], y = val[i * 3 + 1], z = val[i * 3 + 2]; row[i * 4] = x * 255; row[i * 4 + 1] = y * 255; row[i * 4 + 2] = z * 255; row[i * 4 + 3] = Math.max(x, y, z) * 255; } stat.active = na / n; stat.core = row[(m - 1) * 4 + 3] / 255;
  }
  /* 描く側へ渡す四つの数：膜の値（＋つながりの開き）、興奮してからの刻み（＋一度でも波が通ったか）、振幅 A, B（いちばん濃いあたりが 1 になるように） */
  const TIP = P.tip || 0; /* 波の先に舞わせる光：いま興奮した升から、数をかぎって無作為に選ぶ */
  function fill(X, env = 1) { let s = 0, t = 0, tn = 0; const tip = stat.tip = []; for (let i = 0; i < n; i++) { const p = pr(i); s += p; t += p * p; } const g = env * Math.sqrt(s / Math.max(2.2 * t, 1e-20)); for (let i = 0, j = 0; i < n; i++, j += 4) { const q = g * Math.sqrt(dg[i]), u = (v[i] + 2.4) / 4.81; X[j] = (u < 0 ? 0 : u > .9999 ? .9999 : u) + Math.round(open[i] * 64); X[j + 1] = age[i] + 256 * Math.round(born[i] * 16); if (TIP && age[i] === 1 && open[i] > .5 && D.at[i * 4 + 1] > 120) { tn++; if (tip.length < TIP) tip.push(i); else { const k = Math.random() * tn | 0; if (k < TIP) tip[k] = i; } } X[j + 2] = a[i] * q; X[j + 3] = (b[i] + b0[i]) * .5 * q; } }
  const pr = i => Math.max(0, a[i] * a[i] + b[i] * b0[i]) * dg[i], total = () => { let s = 0; for (let i = 0; i < n; i++) s += (a[i] * a[i] + b[i] * b0[i]) * dg[i]; return s; };
  const state = () => { let p = total(), hi = -9, lo = 9; for (let i = 0; i < n; i++) { if (v[i] > hi) hi = v[i]; if (v[i] < lo) lo = v[i]; } return { step, prob: p, hi, lo, active: stat.active, core: stat.core, ok: Number.isFinite(p) && Number.isFinite(hi) }; };
  several();
  return { regions, lease, get rid() { return rid; }, n, m, act, row, spots, count, spot, several, hue, open, born, mask, off, step: next, fill, fire, gate, enter, decide, spread, path, near, state, stat, seen, IN, get t() { return step; } };
}
