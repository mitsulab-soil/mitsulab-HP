/* © mitsulab. 計算の裏方。形を読み、計算を毎秒 30 回すすめ、値と線の形を描く側へ渡す。別の糸（Worker）で動かし、画面を止めない */
import { yomu, kuwashii, keisan, hakka, HZ, LAG } from './keisan.js?v=3';
/* 同じ二つの場所をつなぐ束を、輪につなぐ（一つの信号を、となりの束でも描くため）。向きが逆なら負の数 */
function kumi(A, B, n) { const g = new Map(), o = new Int32Array(n); for (let i = 0; i < n; i++) { const r = A[i] > B[i], k = r ? B[i] * 256 + A[i] : A[i] * 256 + B[i], e = r ? -i - 1 : i; if (A[i] === 255 || B[i] === 255) { o[i] = i; continue; } if (!g.has(k)) g.set(k, []); g.get(k).push(e); } for (const v of g.values()) v.forEach((e, j) => { const x = v[(j + 1) % v.length], a = e < 0 ? -e - 1 : e, b = x < 0 ? -x - 1 : x; o[a] = (e < 0) === (x < 0) ? b : -b - 1; }); return o; }
export function ura(post) {
  let D, K, FN, h = null, regs = null, charge = [.7, .45, .2, .6], turn = 0, t0 = 0; const ev = { sp: [], pu: [], cs: [] }, sg = [-1, 1], SZ = 16, LIFE = 216, v3 = (A, i) => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]], rnd = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  /* ---------- 升の形：中心の点と、三つの升が分けあう角の点。一つの三角は（中心・角・次の角） ---------- */
  function cells(first) {
    const { n, cen, nor, st, ring, tri, cor, H, cz } = D, r = ring.length, C = H.c, B = new ArrayBuffer((n + C) * SZ), s16 = new Int16Array(B), s8 = new Int8Array(B), u8 = new Uint8Array(B), ix = new Uint32Array(r * 3), q16 = 32767 / H.scale; let w = 0;
    const put = (v, x, y, z, f, a, b, c) => { const h = v * 8, g = v * SZ; s16[h] = x * q16; s16[h + 1] = y * q16; s16[h + 2] = z * q16; s16[h + 3] = f; s8[g + 8] = a * 127; s8[g + 9] = b * 127; s8[g + 10] = c * 127; return g + 12; };
    for (let i = 0; i < n; i++) { const g = put(i, cen[i * 3], cen[i * 3 + 1], cen[i * 3 + 2], cz[i], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); for (let j = 0; j < 4; j++) u8[g + j] = D.at[i * 4 + j]; }
    for (let t = 0; t < C; t++) { let x = 0, y = 0, z = 0, f = 0, c = 0; for (let j = 0; j < 3; j++) { const i = tri[t * 3 + j]; x += nor[i * 3]; y += nor[i * 3 + 1]; z += nor[i * 3 + 2]; f += cz[i]; c += D.at[i * 4 + 3]; } const l = 1 / (Math.hypot(x, y, z) || 1), g = put(n + t, cor[t * 3], cor[t * 3 + 1], cor[t * 3 + 2], f / 3, x * l, y * l, z * l); for (let j = 0; j < 3; j++) u8[g + j] = D.ca[t * 3 + j]; u8[g + 3] = c / 3; }
    for (let i = 0; i < n; i++) for (let k = st[i], k0 = k, k1 = st[i + 1]; k < k1; k++) { const p = n + ring[k], q = n + ring[k + 1 < k1 ? k + 1 : k0]; if (first) { ix[w++] = i; ix[w++] = p; ix[w++] = q; } else { ix[w++] = p; ix[w++] = q; ix[w++] = i; } }
    return { B, ix: ix.buffer };
  }
  /* ---------- 線の形 ---------- */
  const her = (a, ta, b, tb, k) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * .95, P = []; for (let j = 0; j <= k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; P.push([0, 1, 2].map(d => (h0 * a[d] + h1 * L * ta[d] + h2 * b[d] + h3 * L * tb[d]) / 50)); } return P; }, NP = i => v3(D.NP, i), NT = i => v3(D.NT, i);
  function strip(L) { const Z = 14; let nv = 0, ni = 0; for (const [P] of L) { nv += P.length * 2; ni += (P.length - 1) * 6; } const F = new Float32Array(nv * Z), I = new Uint32Array(ni); let a = 0, b = 0, c = 0; for (const [P, id, ty, wt, dl, e, rn, u0 = 0, u1 = 1] of L) { const k = P.length - 1; for (let j = 0; j <= k; j++) { const p = P[j], q = j < k ? P[j + 1] : p.map((x, d) => 2 * x - P[j - 1][d]); for (const s of sg) { F.set(p, a); F.set(q, a + 3); F[a + 6] = s; F[a + 7] = u0 + (u1 - u0) * j / k; F[a + 8] = id; F[a + 9] = ty; F[a + 10] = wt; F[a + 11] = dl; F[a + 12] = e; F[a + 13] = rn; a += Z; } if (j < k) { I[b++] = c; I[b++] = c + 1; I[b++] = c + 2; I[b++] = c + 1; I[b++] = c + 3; I[b++] = c + 2; } c += 2; } } return { F: F.buffer, I: I.buffer }; }
  function lines() {
    const { n, m, H } = D, S0 = H.size[0], L = [], top = new Float32Array(m); for (let i = 0; i < D.LW.length; i++) top[D.LK[i * 2]] = Math.max(top[D.LK[i * 2]], D.LW[i]); /* 描くのは、重い方のつながりだけ（計算はすべてで行う） */ for (let i = 0; i < D.LW.length; i++) { const a = D.LK[i * 2], b = D.LK[i * 2 + 1], l = D.NL[a]; if (D.LW[i] < top[a] * (l === 1 ? .62 : 1)) continue; L.push([her(NP(a), NT(a), NP(b), NT(b), l ? 14 : 10), a, l, Math.min(1, D.LW[i] * (l ? 8 : 6)), LAG, 0, rnd(i)]); }
    /* 升から一段目の結び目へ。見える所の升から、一つずつ */
    const own = Array.from({ length: S0 }, () => []); for (let i = 0; i < n; i++) if (D.at[i * 4 + 1] > 90) own[D.home[i]].push(i); own.forEach((a, j) => { if (a.length) { const i = a[a.length >> 1]; L.push([her(v3(D.cen, i), v3(D.nor, i).map(x => -x), NP(j), NT(j), 3), j, 4, 1, 0, 0, rnd(i)]); } });
    const N = new Float32Array(m * 4); for (let i = 0; i < m; i++) { N.set(NP(i).map(x => x / 50), i * 4); N[i * 4 + 3] = D.NL[i]; } return { ...strip(L), N: N.buffer };
  }
  /* ---------- 信号：景色から目と耳へ入り、発火の模型が束を通して次の領域へ伝える。発火した領域では、膜の波が表面を広がる ---------- */
  const EYE = [[0, 2, 5, 6], [1, 3, 4]], EAR = [[7, 9], [8]], GATE = [[2], [4], [5], [6], [7, 19], [13, 14]], LINE = [[0, 1, 2, 3], [0, 1, 2, 3], [4, 5, 6], [0, 1, 2, 3], [0, 1, 2, 3], [7, 8, 9]]; let foc = -1, tf = 0; /* 六つの働きと、関わる領域（輪郭・色・動き・まとまり・注意・音） */
  function drive(d, w) {
    if (!h) return; const g = d.t || w, F_ = d.foc ?? -1; if (F_ !== foc) { h.focus(foc = F_); tf = 0; } for (let k = 0; k < 6; k++) for (const r of GATE[k]) for (const s of [0, 1]) h.g[r * 2 + s] = k || foc === 0 ? g[k] : .55 + .45 * g[k];
    /* 働きを押すと、すぐに信号が走りだす。そのあとも、2.7 秒ごとに景色から届く */
    if (foc >= 0) { tf += 1 / HZ; if (d.go || (tf > 2.7 && foc !== 5)) { tf = 0; if (d.go || foc === 4) h.go(foc); for (const k of LINE[foc]) h.ext(k); } }
    if (d.in) for (const k of d.in) h.ext(k); /* 決まった刺激（はじめの一回・見本） */ for (let i = 0; i < 4; i++) { charge[i] += (i < 2 ? .74 + Math.min(.7, d.eye[i]) : .52 + Math.min(.6, d.ear)) * (d.b ?? 1) * (foc < 0 ? 1 : .22) / HZ; if (charge[i] >= 1) { charge[i] -= 1; const L = i < 2 ? EYE[i] : EAR[i - 2]; h.ext(L[turn++ % L.length]); } }
    h.step(); const o = h.take(), gap = K.t + 1 - h.t * HZ; for (let i = 2; i < o.pulses.length; i += 5) o.pulses[i] += gap; /* 描く側の刻みにそろえる */ for (const j of o.spikes) { ev.sp.push(j); K.lease(j); if (regs[j].length) K.fire(regs[j], 1.1, 6); } for (const x of o.pulses) ev.pu.push(x); for (const x of o.cells) ev.cs.push(x);
  }
  function advance(d, w) { drive(d, w); K.step(); if (K.t - t0 >= LIFE) { K.several(); t0 = K.t; } } /* 候補は、七秒ほどで入れかわる */
  const state = (X, more) => { X = X && X.byteLength ? new Float32Array(X) : new Float32Array(D.n * 4); const a = K.t - t0; K.fill(X, more?.still ? 1 : Math.min(1, (a + 2) / 14, (LIFE - a) / 16)); const row = K.row.slice(); post({ k: 's', X: X.buffer, row: row.buffer, t: K.t, ...(h ? { v: h.V.slice(), cv: h.cv.slice(), sp: ev.sp.splice(0), pu: Float32Array.from(ev.pu.splice(0)), cs: Float32Array.from(ev.cs.splice(0)) } : null), ...more }, [X.buffer, row.buffer]); };
  return async m => {
    if (m.k === 'init') {
      FN = m.FN; D = await yomu(m.buf || m.url); /* まず形だけを渡して、脳を見せる。計算の用意は、そのあと */
      const g = cells(m.first), cen = D.cen.slice(), nor = D.nor.slice(), tri = new Uint16Array(D.H.c * 4); for (let i = 0; i < D.H.c; i++) for (let k = 0; k < 3; k++) tri[i * 4 + k] = D.tri[i * 3 + k]; post({ k: 'geo', tri: tri.buffer, n: D.n, m: D.m, r: D.ring.length, size: D.H.size, ...g, cen: cen.buffer, nor: nor.buffer }, [tri.buffer, g.B, g.ix, cen.buffer, nor.buffer]);
      { const X = new Float32Array(D.n * 4), row = new Uint8Array(D.m * 4); for (let i = 0; i < D.n; i++) { X[i * 4] = 64.2496; X[i * 4 + 1] = 255; } post({ k: 's', X: X.buffer, row: row.buffer, t: 0, wait: 1 }, [X.buffer, row.buffer]); } /* しずかな膜 */
      K = keisan(D, FN); { const hue = K.hue.slice(), mask = K.mask.slice(); post({ k: 'iro', hue: hue.buffer, mask: mask.buffer }, [hue.buffer, mask.buffer]); } K.gate(m.w); if (m.all) K.born.fill(1); for (let i = 0; i < (m.skip || 0); i++) advance({ eye: [0, 0], ear: 0 }, m.w); state(null); return;
    }
    if (m.k === 'step') { K.gate(m.w); for (let i = 0; i < (m.n || 1); i++) advance(m, m.w); state(m.X, m.n ? { still: 1 } : null); }
    else if (m.k === 'touch') { const c = K.decide(m.p); if (c < 0) return; if (h && K.rid[c] < 255) h.kick(K.rid[c], 1.5); t0 = K.t - 14; const q = K.path(c), L = []; let a = v3(D.cen, c), ta = v3(D.nor, c).map(x => -x); q.forEach((j, i) => { const b = NP(j), tb = NT(j); L.push([her(a, ta, b, tb, 14), 0, 0, 1, 0, 0, 0, i / q.length, (i + 1) / q.length]); a = b; ta = tb; }); const p = strip(L); post({ k: 'path', c, ...p }, [p.F, p.I]); state(null, { hold: 1 }); }
    else if (m.k === 'skin') h?.kick(32 + m.s, .9); /* 指の触れた合図は、反対側の一次体性感覚野へ */
    else if (m.k === 'more') { const q = await kuwashii(m.buf || m.url), { A, B, ...z } = q; z.nx = kumi(A, B, q.H.fn); z.EA = A.slice(); z.EB = B.slice(); regs = K.regions(q.H.nd); const x = hakka({ H: q.H, A, B, L: q.L.slice() }, { cap: m.cap }); for (let i = 0; i < (m.skip || 0); i++) { h = x; advance({ eye: [0, 0], ear: 0 }, m.w || [1, 1, 1, 1, 1, 1]); } h = x; post({ k: 'more', ...z }, [q.FB, q.SB, q.P.buffer, q.L.buffer]); const l = lines(); post({ k: 'lines', ...l }, [l.F, l.I, l.N]); }
    else if (m.k === 'skin') { if (h) h.kick(32 + m.s, 1.1); } /* 触れた手の信号は、反対側の一次体性感覚野へ */
    else if (m.k === 'state') post({ k: 'state', ...K.state() });
  };
}
if (typeof document === 'undefined' && typeof self !== 'undefined' && self.postMessage) { const f = ura((m, t) => self.postMessage(m, t)); let q = Promise.resolve(); self.onmessage = e => { q = q.then(() => f(e.data)).catch(x => self.postMessage({ k: 'err', e: String(x && x.stack || x) })); }; }
