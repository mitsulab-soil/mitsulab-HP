/* © mitsulab. いま発火した場所の名前と、その働き。細い引き出し線で、脳の外の、後ろのそろった所（空や、陰）に置く。波形＝その場所の電位の、直前 4 秒。鋭く立つ所が発火 */
/* 場所の番号ごとの、働きの一言。教科書にある、たしかなものだけ（ほかの場所は、名前を出さない） */
export const WAZA = { 1: '目の信号を中継する', 2: '境目を見つける', 4: '色を組み立てる', 5: '動きを受けとる', 6: '物や顔を見分ける', 7: '見る所へ注意を向ける', 12: '耳の信号を中継する', 13: '音の高さを受けとる', 14: '声や音を聞き分ける', 15: '触れた信号を中継する', 16: '触れた感じを受けとる', 17: '体を動かす信号を出す', 18: '動きの順番を組み立てる', 19: '目を向ける先を決める', 20: '先を考えて選ぶ', 26: '出来事を覚える', 27: '動きをなめらかにする' };
const OFF = '信号が来ても、発火しない';
export function na(box, small) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), F1 = small ? 13 : 16, F2 = small ? 12 : 15, FONT = 'px "Shippori Mincho","Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif', LH = small ? 35 : 44, WV = small ? 0 : 84, GAP = small ? 7 : 11, RUN = small ? 8 : 14, C = small ? 12 : 20; box.append(cv);
  let W = 0, H = 0, D = 1, T = 0, t0 = 0, al = 0, tip = null, next = 0; const on = new Map(), wide = new Map();
  const size = () => { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }; size(); addEventListener('resize', size);
  const pool = Array.from({ length: 8 }, () => { const e = document.createElement('p'); e.innerHTML = '<b></b><span></span>'; box.append(e); return { e, b: e.firstChild, s: e.lastChild, free: true }; });
  const len = (s, f, k) => { const n = f + s; if (!wide.has(n)) { g.font = `500 ${f}${FONT}`; wide.set(n, g.measureText(s).width + s.length * f * k); } return wide.get(n); };
  /* 場所ごとの、表面の上の点。いちばん近い升を、一こまに二つずつ探す */
  function touch(B) { const nd = B.nd, C = B.cen, N = B.nor; tip ||= new Array(nd.length * 2).fill(null); for (let k = 0; k < 2 && next < tip.length; k++, next++) { const q = nd[next >> 1], x = next & 1 ? q[1] : -q[1]; if (!WAZA[next >> 1]) continue; if (q[6]) { tip[next] = [x, q[2], q[3], 0, 0, 0]; continue; } let b = 1e9, j = 0; for (let i = 0; i < C.length; i += 3) { const d = (C[i] - x) ** 2 + (C[i + 1] - q[2]) ** 2 + (C[i + 2] - q[3]) ** 2 - 60 * (N[i] * x + N[i + 1] * (q[2] + 18) + N[i + 2] * (q[3] - 8)) / 60; if (d < b) { b = d; j = i; } } tip[next] = [C[j], C[j + 1], C[j + 2], N[j], N[j + 1], N[j + 2]]; } }
  /* 字の読みにくさの地図：全周の景色を 256×128 に分け、明るすぎる所（白い壁）と、細かい所（枝や窓）を 0〜1 で */
  let BG = null, LU = null, bj = 0; function yomi(b) { if (LU) return ji(); const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, 512, 256); const d = x.getImageData(0, 0, 512, 256).data; LU = new Float32Array(131072); for (let i = 0; i < 131072; i++) LU[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .6 + d[i * 4 + 2] * .1) / 255; BG = new Float32Array(32768); }
  function ji() { const L = LU, o = BG; for (const e = Math.min(128, bj + 16); bj < e; bj++) for (let i = 0, j = bj; i < 256; i++) { let s = 0, q = 0; for (let v = -1; v < 3; v++) for (let u = -1; u < 3; u++) { const a = L[Math.max(0, Math.min(255, j * 2 + v)) * 512 + ((i * 2 + u) & 511)]; s += a; q += a * a; } s /= 16; o[j * 256 + i] = Math.min(1, Math.sqrt(Math.max(0, q / 16 - s * s)) * 6 + Math.max(0, s - .76) * 3); } if (bj > 127) LU = null; }
  /* 画面を升に分け、脳のある所と、後ろの読みにくさを数える。足し合わせた表なので、どの四角も一度で引ける */
  let GW = 0, GH = 0, NB = null, SB = null, SR = null;
  function masu(o, M, env) {
    const w = Math.ceil(W / C), h = Math.ceil(H / C), n = w + 1, cen = o.brain.cen, st = 3 * Math.max(1, Math.round(cen.length / 15000)); if (w !== GW || h !== GH || !SB) { GW = w; GH = h; NB = new Uint8Array(w * h); SB = new Float32Array(n * (h + 1)); SR = new Float32Array(n * (h + 1)); } NB.fill(0);
    for (let i = 0; i < cen.length; i += st) { const x = cen[i] / 50, y = cen[i + 1] / 50, z = cen[i + 2] / 50, k = M[3] * x + M[7] * y + M[11] * z + M[15], a = ((M[0] * x + M[4] * y + M[8] * z + M[12]) / k * .5 + .5) * W / C | 0, b = (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / k * .5) * H / C | 0; if (a >= 0 && a < w && b >= 0 && b < h) NB[b * w + a] = 1; }
    const { R, E, tn } = env, ee = E[0] * E[0] + E[1] * E[1] - 900;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = ((i + .5) * C / W * 2 - 1) * tn[0], b = (1 - (j + .5) * C / H * 2) * tn[1], x = R[0] * a + R[3] + R[6] * b, y = R[1] * a + R[4] + R[7] * b, z = R[2] * a + R[5] + R[8] * b, m = x * x + y * y, p = E[0] * x + E[1] * y; let s = Math.min((-p + Math.sqrt(Math.max(p * p - m * ee, 0))) / Math.max(m, 1e-5), 60); if (z < 0) s = Math.min(s, (-6 - E[2]) / z); const X = E[0] + x * s, Y = E[1] + y * s, Z = E[2] + z * s, u = .5 + Math.atan2(X, Y) / 6.2831853 + o.yo, v = .5 - Math.asin(Z / Math.hypot(X, Y, Z)) / Math.PI, k = j * n + i;
      const r = BG[Math.max(0, Math.min(127, v * 128 | 0)) * 256 + ((u - Math.floor(u)) * 256 & 255)]; SB[k + n + 1] = NB[j * w + i] + SB[k + n] + SB[k + 1] - SB[k]; SR[k + n + 1] = r + SR[k + n] + SR[k + 1] - SR[k];
    }
  }
  const sum = (S, x0, y0, x1, y1, av) => { const n = GW + 1, a = Math.max(0, x0 / C | 0), b = Math.max(0, y0 / C | 0), c = Math.min(GW, Math.ceil(x1 / C)), d = Math.min(GH, Math.ceil(y1 / C)), s = S[d * n + c] - S[b * n + c] - S[d * n + a] + S[b * n + a]; return av ? s / Math.max(1, (c - a) * (d - b)) : s; };
  const RIM = [[0, 72, 6], [0, -106, 2], [0, -20, 82], [0, -40, 80], [-70, -20, 8], [70, -20, 8], [-46, 12, -40], [46, 12, -40], [-24, 62, -14], [24, 62, -14], [-56, -60, 40], [56, -60, 40], [-50, 20, 40], [50, 20, 40], [-20, -96, 24], [20, -96, 24]];
  /* 線の付け根：点が字の真上か真下にあれば、字の上か下から。横にあれば、横から。字とのあいだに、すきまを空ける。[はじまり, 曲がる所] */
  const lead = (X, Y, w, p) => { const y = Y + F1 * .68; if (p[0] > X - GAP - RUN && p[0] < X + w + GAP + RUN) { const x = Math.max(X + 8, Math.min(X + w - 8, p[0])), v = p[1] < Y + LH / 2 ? Y - GAP * .8 : Y + LH + GAP * .6; return [[x, v], [x, v]]; } return p[0] < X ? [[X - GAP, y], [X - GAP - RUN, y]] : [[X + w + GAP, y], [X + w + GAP + RUN, y]]; };
  /* 席 q が、もう決まった席 P と、ぶつからないか */
  const ok = (q, P) => !P.some(z => hit(q.r, z.r) || thru(q.k, q.c.s, z.r) || thru(z.k, z.c.s, q.r) || cross(q.k, q.c.s, z.k, z.c.s));
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  /* 線 a→b が、字の四角 R を横切るか */
  const thru = (a, b, R) => { let u = 0, v = 1; for (const i of [0, 1]) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-6) { if (a[i] < R[i] || a[i] > R[i + 2]) return false; continue; } const p = (R[i] - a[i]) / d, q = (R[i + 2] - a[i]) / d; u = Math.max(u, Math.min(p, q)); v = Math.min(v, Math.max(p, q)); } return u <= v; };
  const turn = q => q.length < 2 ? [q] : q.flatMap((x, i) => turn(q.filter((_, j) => j !== i)).map(r => [x, ...r]));
  /* 席：場所ごとの、名札を置く所。選んだ働きの三つは、押したときに、まとめて決める（脳が向き終わったときの姿に合わせる）。字は画面の上で動かず、線の先だけが脳についていく */
  let seats = new Map(), mode = '', M2 = null, due = 0; const last = new Map();
  function draw(o) { /* o: M, E, goal（向き終わったときの M・E・env と、鳥居の場所 av）, yo（景色の向き）, img（景色の画）, brain, dt, show, only（選んだ働きの通り道）, gate（その要の場所）, mute（外してある場所）, max, ui（字のある所） */
    T += o.dt; al += ((o.show ? 1 : 0) - al) * Math.min(1, o.dt * (o.show ? 3 : 9)); if (al < .01) { if (!box.hidden) { box.hidden = true; on.forEach(q => { q.d.free = true; q.d.e.style.opacity = 0; }); on.clear(); seats.clear(); draw.R = []; } return; } const B = o.brain; if (!B.nd) return; if (next < B.nd.length * 2) { touch(B); return; } if (!BG || LU) { yomi(o.img); return; } box.hidden = false;
    const proj = M => p => { const x = p[0] / 50, y = p[1] / 50, z = p[2] / 50, w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * W, (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5) * H]; }, pr = proj(o.M), md = o.only ? o.only.join() : '', fresh = md !== mode, plan = fresh || T - t0 > .3; if (fresh) { mode = md; seats.clear(); on.forEach(q => { q.out = true; }); }
    const face = (p, q, E) => { const e = [E[0] - p[0] / 50, E[1] - p[1] / 50, E[2] - p[2] / 50], l = Math.hypot(...e); return q[6] ? .4 + .1 * e[0] / l * Math.sign(p[0]) : (e[0] * p[3] + e[1] * p[4] + e[2] * p[5]) / l; };
    if (plan) { t0 = T; due = 1; M2 = o.goal(); masu(o, M2.M, M2.env); const p2 = proj(M2.M); let a = 1e9, b = -1e9; for (const p of RIM) { const y = p2(p)[1]; a = Math.min(a, y); b = Math.max(b, y); } M2.p = p2; M2.low = small ? a + (b - a) * .28 : H - 20; }
    /* 出すのは、いま発火した所だけ。働きを外したときは、発火しない所にも。同じ名は一つだけ（手前の側）。裏に回った所は出さない（働きの要の場所は、透けて見えるので出す） */
    const best = new Map(); tip.forEach((p, j) => {
      const r = j >> 1; if (!p || (o.only && !o.only.includes(r)) || tip[j ^ 1] && o.only && face(p, B.nd[r], M2.E) < face(tip[j ^ 1], B.nd[r], M2.E)) return; const q = B.nd[r], key = o.gate?.includes(r), mu = o.mute?.includes(r) ? 1 : 0, a = on.get(j); if (a && a.mu !== mu) a.out = true; const hot = mu || B.since(j) < 3.2 || (a && !a.out && a.age < 2.6); if (!hot && !o.only) return;
      const f = face(p, q, M2.E); if (!key && f < (o.only ? -.12 : .16)) return; const s = M2.p(p); if (s[0] < 8 || s[0] > W - 8 || s[1] < 40 || s[1] > H - 40) return;
      const w = f + (key ? 5 : 0) + 2.6 * Math.exp(-B.since(j) / 1.4) + (a && !a.out ? (a.age < 2.6 ? 6 : .9) : 0) - (q[6] ? .7 : 0); if (!best.has(q[0]) || best.get(q[0]).w < w) best.set(q[0], { j, s, w, mu, key, hot }); });
    const cand = [...best.values()].sort((a, b) => b.w - a.w).slice(0, o.max), look = new Map(cand.filter(c => c.hot).map(c => [c.j, c]));
    /* 席をえらぶ：脳の外で、後ろがそろっていて、線が短く、線がほかの字や線を横切らない所。スマホでは、脳の上の空だけ。0.3 秒ごとに見直し、置けるかぎり、その場にとどめる */
    if (due && !plan) {
      due = 0; const m = small ? 12 : 20, gx = small ? 12 : 20, gy = small ? 10 : 20, far = small ? 300 : 640, h = LH, low = M2.low, put = [], want = [], keep = new Map();
      for (const c of cand) {
        const r = c.j >> 1; c.nw = len(B.nd[r][0], F1, .07); c.wd = Math.ceil(Math.max(c.nw + WV, len(WAZA[r], F2, .05), c.key ? len(OFF, F2, .05) : 0)) + 2;
        c.seat = (X, Y, v = 0) => { const w = c.wd; if (X < m || X + w > W - m || Y < 52 || Y + h > low || sum(SB, X - 8 - v, Y - 5 - v, X + w + 8 + v, Y + h + 5 + v) > 0) return null; const R = [X - 8, Y - 5, X + w + 8, Y + h + 5]; if ( o.ui.some(q => hit(R, q)) || (M2.av && hit(R, M2.av))) return null; const [e, k] = lead(X, Y, w, c.s), L = Math.hypot(k[0] - c.s[0], k[1] - c.s[1]); if (L > far || o.ui.some(q => thru(k, c.s, q))) return null; return { c, X, Y, r: R, k, L, bg: sum(SR, R[0], R[1], R[2], R[3], 1) }; };
        const old = seats.get(c.j), q = old && c.seat(old.X, old.Y); if (q && ok(q, put)) { put.push(q); keep.set(c.j, q); } else want.push(c);
      }
      if (want.length) {
        for (const c of want) for (const v of small ? [8, 0] : [26, 0]) { if (v === 0 && c.l?.length) break; const l = [], z = last.get(c.j); for (let Y = small ? 58 : 60; Y + h <= low; Y += gy) for (let X = m; X + c.wd <= W - m; X += gx) { if (Math.abs(Y - c.s[1]) > far) continue; const q = c.seat(X, Y, v); if (!q || !ok(q, put)) continue; q.f = q.L + 26 * Math.abs((q.k[1] - c.s[1]) / (q.L || 1)) + q.bg * (small ? 160 : 620) + (z ? Math.min(60, .3 * Math.hypot(X - z[0], Y - z[1])) : 0); l.push(q); } c.l = l.sort((a, b) => a.f - b.f).slice(0, 220); }
        let b = 1e9, win = []; for (const t of turn(want)) { const p = put.slice(), w = []; let f = 0; for (const c of t) { const q = c.l.find(q => ok(q, p)); if (q) { p.push(q); w.push(q); f += q.f; } else f += c.key ? 9000 : 2000; } if (f < b) { b = f; win = w; } } for (const q of win) keep.set(q.c.j, q);
      }
      seats = keep; for (const [j, q] of seats) last.set(j, [q.X, q.Y]);
      for (const [j, q] of on) { const s = seats.get(j); if (!s || s.X !== q.X || s.Y !== q.Y) q.out = true; }
    }
    /* 発火したら、席に出す。消えかけの字には重ねない */
    for (const c of look.values()) { const q = seats.get(c.j), r = c.j >> 1; if (!q || on.has(c.j) || [...on.values()].some(z => z.out && z.a > .1 && hit(q.r, [z.X - 6, z.Y - 4, z.X + z.w + 6, z.Y + LH + 4]))) continue; const d = pool.find(x => x.free); if (!d) continue; d.free = false; d.b.textContent = B.nd[r][0]; d.s.textContent = c.mu ? OFF : WAZA[r]; d.e.className = c.mu ? 'off' : ''; d.e.style.setProperty('--k', Math.max(0, Math.min(1, (q.bg - .30) * 2.2)).toFixed(2)); d.e.style.transform = `translate(${q.X}px,${q.Y}px)`; d.e.style.width = q.c.wd + 'px'; d.e.style.textAlign = q.X + q.c.wd / 2 < c.s[0] ? 'right' : 'left'; on.set(c.j, { d, X: q.X, Y: q.Y, w: q.c.wd, nw: q.c.nw, rt: q.X + q.c.wd / 2 < c.s[0], mu: c.mu, a: 0, age: 0 }); }
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; draw.R = [];
    for (const [j, q] of on) {
      const fire = B.since(j) < .42; q.age += o.dt; if (!look.has(j)) q.out = true; q.a += ((q.out ? 0 : 1) - q.a) * Math.min(1, o.dt * (q.out ? 9 : 6)); if (q.out && q.a < .03) { q.d.free = true; q.d.e.style.opacity = 0; on.delete(j); continue; }
      const p = pr(tip[j]), { X, Y, rt } = q, A = al * q.a; q.d.e.style.opacity = A; q.d.b.className = fire && !q.mu ? 'hi' : ''; draw.R.push([X - 10, Y - 6, X + q.w + 10, Y + LH + 6]);
      const [e, k] = lead(X, Y, q.w, p), r = B.nd[j >> 1][6] ? 3.6 : 2.4, dx = p[0] - k[0], dy = p[1] - k[1], l = Math.hypot(dx, dy) || 1; g.setLineDash(q.mu ? [3, 4] : []);
      for (const [lw, cs] of [[2.8, `rgba(2,10,16,${.40 * A})`], [.9, `rgba(255,240,212,${(fire ? 1 : .74) * A})`]]) { g.lineWidth = lw; g.strokeStyle = cs; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(k[0], k[1]); g.lineTo(p[0] - dx / l * r, p[1] - dy / l * r); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, 6.2832); g.stroke(); } g.setLineDash([]);
      if (WV && !q.mu) { const N = 120, w = WV - 16, x0 = rt ? X + q.w - q.nw - 14 - w : X + q.nw + 14, y0 = Y + 17; g.beginPath(); for (let i = 0; i < N; i++) { const v = Math.max(-.3, Math.min(1.35, B.hist(j, N - 1 - i + (1 - B.f)))); g[i ? 'lineTo' : 'moveTo'](x0 + i / (N - 1) * w, y0 - v * 10); } for (const [lw, cs] of [[2.8, `rgba(2,10,16,${.45 * A})`], [1.1, `rgba(170,236,244,${.95 * A})`]]) { g.lineWidth = lw; g.strokeStyle = cs; g.stroke(); } }
    }
  }
  draw.R = []; return draw;
}
