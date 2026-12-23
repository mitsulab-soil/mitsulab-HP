// 音の間の広間：柱・長押・鴨居・梁の形（一辺 25 m・天井 7.8 m）。画面と、光を計算する Blender の両方がこの一つの形を使う。
// 木は真っすぐではない：一本ずつ、反り・太さのむら・角の丸みがちがう（数ミリ）。
// © mitsulab. All rights reserved.
export const HW = 12.5, H = 7.8, BAY = 25 / 6;
// 壁の順：0 西・1 北・2 東・3 南。壁ごとの座標は（沿う向き s・高さ y・部屋の内へ d）
export const toWorld = [
  (s, y, d) => [-HW + d, y, -s], (s, y, d) => [s, y, -HW + d], (s, y, d) => [HW - d, y, s], (s, y, d) => [-s, y, HW - d],
];
export const dirWorld = [[[0, 0, -1], [1, 0, 0]], [[1, 0, 0], [0, 0, 1]], [[0, 0, 1], [-1, 0, 0]], [[-1, 0, 0], [0, 0, -1]]];   // 沿う向き・内への向き
const REG = [-2, -1, 0, 1, 2].map(k => k * BAY);
export const PILLARS = [[-2 * BAY, -BAY, 0, BAY, 7.35], REG, REG, REG];
// 下の段で漆喰にする間（紙の原本を掛ける）。ほかは障子
export const PLASTER = [[0, 1, 2, 3, 4, 5], [1, 2, 4, 5], [3, 5], [1, 4]];
export const Y = { sill: .075, kamoi: 3.36, nage0: 3.45, nage1: 3.68, up0: 3.76, up1: 6.92, top0: 7.0, top1: 7.2, crown: 7.6 };
export const BEAMS = [[-8.29, .345, .47], [-4.21, .31, .43], [.05, .36, .49], [4.13, .32, .44], [8.36, .335, .46]];   // 天井の梁：渡す所（z）・幅・高さ。一本ずつちがう
export const PW = .30;   // 柱の太さ
export function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function members() {
  const P = [], N = [], UV = [], I = [], K = [], r = rng(1223), info = [];
  // 一本の木：p0→p1。a＝幅の向き（太さ w）、b＝厚みの向き（太さ t）。c＝角の丸み。faces＝描く面（下 0・右 2・上 4・左 6、奇数は角）
  function wood(p0, p1, a, b, w, t, c, n, { bow = .003, vary = .0012, faces = [0, 1, 2, 3, 4, 5, 6, 7], kind = 0 } = {}) {
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), base = P.length / 3, ph = Array.from({ length: 10 }, () => r() * 6.283), uo = r() * 9, vo = r() * 9;
    const wav = (k, x, f) => Math.sin(x * f + ph[k]) * .6 + Math.sin(x * f * 2.7 + ph[k + 1]) * .3 + Math.sin(x * f * 6.1 + ph[k + 2]) * .1, tone = r();
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = k * L, e = Math.sin(Math.PI * k), oa = bow * e * wav(0, x, .9), ob = bow * e * wav(3, x, .8), ww = w + vary * 2 * wav(5, x, 1.7), tt = t + vary * 2 * wav(6, x, 1.4), cc = c * (1 + .35 * wav(7, x, 3.1));
      const q = [[-ww / 2 + cc, -tt / 2], [ww / 2 - cc, -tt / 2], [ww / 2, -tt / 2 + cc], [ww / 2, tt / 2 - cc], [ww / 2 - cc, tt / 2], [-ww / 2 + cc, tt / 2], [-ww / 2, tt / 2 - cc], [-ww / 2, -tt / 2 + cc]];
      const nn = [[0, -1], [0, -1], [1, 0], [1, 0], [0, 1], [0, 1], [-1, 0], [-1, 0]]; let v = 0;
      for (let j = 0; j <= 8; j++) {
        const m = j % 8, A = q[m][0] + oa, B = q[m][1] + ob; if (j) v += Math.hypot(q[m][0] - q[(j - 1) % 8][0], q[m][1] - q[(j - 1) % 8][1]);
        for (let d = 0; d < 3; d++) { P.push(p0[d] + (p1[d] - p0[d]) * k + a[d] * A + b[d] * B); N.push(a[d] * nn[m][0] + b[d] * nn[m][1]); }
        UV.push(x + uo, v + vo); K.push(tone);
      }
    }
    const ax = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], cr = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pos = ax[0] * cr[0] + ax[1] * cr[1] + ax[2] * cr[2] > 0;
    for (let i = 0; i < n; i++) for (const f of faces) { const A = base + i * 9 + f, B = A + 1, C = A + 9, D = B + 9; if (pos) I.push(A, B, D, A, D, C); else I.push(A, D, B, A, C, D); }
    info.push({ kind, base, n, L });
  }
  const up = [0, 1, 0];
  for (let s = 0; s < 4; s++) {
    const W = toWorld[s], [al, inn] = dirWorld[s];
    for (const x of PILLARS[s]) wood(W(x, 0, .02), W(x, H, .02), al, inn, PW, PW, .022, 26, { faces: [1, 2, 3, 4, 5, 6, 7], bow: .004 });
    // 横の木：下から 敷居・鴨居・長押・上の敷居・上の鴨居・天井の長押・廻り縁
    const rail = (y0, y1, d, c = .006, n = 48) => wood(W(-HW, (y0 + y1) / 2, d / 2 - .05), W(HW, (y0 + y1) / 2, d / 2 - .05), up, inn, y1 - y0, d + .1, c, n, { faces: [0, 1, 2, 3, 4, 5, 6, 7], bow: .0035 });
    rail(-.02, s ? Y.sill : .24, s ? .13 : .195, .008); rail(Y.kamoi, Y.nage0, .11, .004); rail(Y.nage0, Y.nage1, .232, .012); rail(Y.nage1, Y.up0, .10, .004); rail(Y.up1, Y.top0, .10, .004); rail(Y.top0, Y.top1, .222, .012); rail(Y.crown, H + .02, .30, .02);
  }
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) wood([x * (HW - .07), 0, z * (HW - .07)], [x * (HW - .07), H, z * (HW - .07)], [1, 0, 0], [0, 0, 1], .36, .36, .026, 26, { bow: .004 });
  // 天井の梁：東西に渡した太い木。削りあとのうねりと、両端での高さのちがいを残す（数センチ）
  BEAMS.forEach(([z, w, h], i) => wood([-HW, H - h / 2 + .012 * Math.sin(i * 2.1), z - .03 * Math.sin(i * 1.7 + 1)], [HW, H - h / 2 + .012 * Math.sin(i * 3.3 + 2), z + .035 * Math.sin(i * 2.3)], [0, 0, 1], up, w, h, .045, 72, { faces: [7, 0, 1, 2, 6], bow: .034, vary: .011 }));
  return { pos: new Float32Array(P), nor: new Float32Array(N), uv: new Float32Array(UV), tone: new Float32Array(K), idx: new Uint32Array(I), info };
}

// 床の板：幅 26〜36 cm・長さ 3.6〜5 m の古い板。一枚ずつ、わずかに傾き、真ん中がへこむ（映りこみが板ごとにずれる）
export const COLS = 80, ROWS = 9;
export function boards() {
  const r = rng(77), w = 25 / COLS, B = new Float32Array(COLS + 1), A = new Float32Array(COLS * ROWS * 4), Q = new Float32Array(COLS * ROWS * 4), C = new Float32Array(COLS * 4);
  for (let c = 0; c <= COLS; c++) B[c] = -HW + c * w + (c && c < COLS ? (r() - .5) * .085 : 0);
  for (let c = 0; c < COLS; c++) {
    const L = 3.6 + r() * 1.4, off = r() * L; C.set([B[c], B[c + 1], L, off], c * 4);
    for (let k = 0; k < ROWS; k++) {
      const i = (c * ROWS + k) * 4, g = () => (r() + r() + r() - 1.5) / 1.5;
      A.set([g() * .0075, g() * .0022, .0085 + .011 * r(), r() < .5 ? 1 : 0], i);   // 横の傾き・縦の傾き・へこみ・木目の向き
      Q.set([.80 + .40 * r(), r(), Math.floor(r() * 6), r()], i);                      // 明るさ・木目のずれ・どの木目か・つや
    }
  }
  return { B, A, Q, C };
}

// 障子：下の段は一間に四枚の引き違い（まんなかの二枚が手前の溝・腰板つき）、上の段ははめ殺し。紙は外側に貼り、桟は部屋の側に出る
export const SH = { st: .036, top: .042, bot: .066, koshi: .44, mid: .034, kw: .0085, kd: .018, th: .031, nx: 4, nyL: 9, nyU: 11 };
export const GAP = { wall: 2, bay: 1, open: .62 };   // 東の障子を一枚だけ、少し引いてある（夜の庭が見え、月の光がひとすじ入る）
export function panels() {
  const L = [], r = rng(5);
  for (let s = 1; s < 4; s++) {
    const e = [-HW + .18, ...PILLARS[s], HW - .18];
    for (let k = 0; k < 6; k++) {
      const a = e[k] + (k ? PW / 2 : 0), b = e[k + 1] - (k < 5 ? PW / 2 : 0), W = b - a;
      if (!PLASTER[s].includes(k)) { const w = (W + 2 * SH.st) / 4, x = [a, a + w - SH.st, a + 2 * w - SH.st, a + 3 * w - 2 * SH.st];
        for (let i = 0; i < 4; i++) { let x0 = x[i] + (r() - .5) * .006; if (s === GAP.wall && k === GAP.bay && i === 2) x0 += GAP.open; L.push({ s, k, i, up: 0, x0, x1: x0 + w, y0: Y.sill, y1: Y.kamoi, d: (i === 1 || i === 2) ? .052 : .014, lean: (r() - .5) * .004, tone: .90 + .16 * r() }); } }
      for (let i = 0; i < 4; i++) L.push({ s, k, i, up: 1, x0: a + W / 4 * i, x1: a + W / 4 * (i + 1), y0: Y.up0, y1: Y.up1, d: .030, lean: (r() - .5) * .003, tone: .90 + .16 * r() });
    }
  }
  return L;
}
// 障子の枠と腰板（kumi＝true なら桟も形で作る：光を計算する側だけで使う。画面では桟は式で描く）
export function frames(kumi = false) {
  const P = [], N = [], UV = [], I = [], T = [], r = rng(9);
  const slab = (W, al, inn, x0, x1, y0, y1, d0, d1, skew = 0) => {   // 5 面（裏は描かない）
    const long = x1 - x0 > y1 - y0, u0 = r() * 7, v0 = r() * 7, t = r(), up = [0, 1, 0], q = (s, y, d) => W(s + skew * (y - y0), y, d);
    const face = (c, n) => { const b = P.length / 3; for (const [s, y, d, a, e] of c) { P.push(...q(s, y, d)); N.push(...n); UV.push(u0 + (long ? a : e), v0 + (long ? e : a)); T.push(t); } const A = P.slice(b * 3, b * 3 + 9), e1 = [A[3] - A[0], A[4] - A[1], A[5] - A[2]], e2 = [A[6] - A[0], A[7] - A[1], A[8] - A[2]], cx = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (cx[0] * n[0] + cx[1] * n[1] + cx[2] * n[2] > 0) I.push(b, b + 1, b + 2, b, b + 2, b + 3); else I.push(b, b + 2, b + 1, b, b + 3, b + 2); };
    const neg = v => v.map(x => -x);
    face([[x0, y0, d1, x0, y0], [x1, y0, d1, x1, y0], [x1, y1, d1, x1, y1], [x0, y1, d1, x0, y1]], inn);
    face([[x0, y0, d0, d0, y0], [x0, y0, d1, d1, y0], [x0, y1, d1, d1, y1], [x0, y1, d0, d0, y1]], neg(al)); face([[x1, y0, d0, d0, y0], [x1, y0, d1, d1, y0], [x1, y1, d1, d1, y1], [x1, y1, d0, d0, y1]], al);
    face([[x0, y1, d0, x0, d0], [x1, y1, d0, x1, d0], [x1, y1, d1, x1, d1], [x0, y1, d1, x0, d1]], up); face([[x0, y0, d0, x0, d0], [x1, y0, d0, x1, d0], [x1, y0, d1, x1, d1], [x0, y0, d1, x0, d1]], neg(up));
  };
  for (const p of panels()) {
    const W = toWorld[p.s], [al, inn] = dirWorld[p.s], { x0, x1, y0, y1, d } = p, D = d + SH.th, k = p.lean, b = (a0, a1, c0, c1, d0 = d, d1 = D) => slab(W, al, inn, a0 + k * (c0 - y0), a1 + k * (c0 - y0), c0, c1, d0, d1, k);
    b(x0, x0 + SH.st, y0, y1); b(x1 - SH.st, x1, y0, y1); b(x0 + SH.st, x1 - SH.st, y1 - SH.top, y1); b(x0 + SH.st, x1 - SH.st, y0, y0 + SH.bot);
    let yb = y0 + SH.bot; if (!p.up) { yb = y0 + SH.koshi; b(x0 + SH.st, x1 - SH.st, yb - SH.mid, yb); b(x0 + SH.st, x1 - SH.st, y0 + SH.bot, yb - SH.mid, d + .004, d + .014); for (let i = 1; i < 6; i++) { const x = x0 + SH.st + (x1 - x0 - 2 * SH.st) * i / 6; b(x - .007, x + .007, y0 + SH.bot, yb - SH.mid, d + .014, d + .024); } }
    if (kumi) { const xa = x0 + SH.st, xb = x1 - SH.st, ya = yb, yc = y1 - SH.top, ny = p.up ? SH.nyU : SH.nyL; for (let i = 1; i < SH.nx; i++) { const x = xa + (xb - xa) * i / SH.nx; b(x - SH.kw / 2, x + SH.kw / 2, ya, yc, d + .001, d + SH.kd); } for (let j = 1; j < ny; j++) { const y = ya + (yc - ya) * j / ny; b(xa, xb, y - SH.kw / 2, y + SH.kw / 2, d + .001, d + SH.kd - .001); } }
  }
  return { pos: new Float32Array(P), nor: new Float32Array(N), uv: new Float32Array(UV), tone: new Float32Array(T), idx: new Uint32Array(I) };
}
// 行灯：柱の前の床に置いた、小さな灯り（x, z, 向き）
export const ANDON = [[-4.35, -11.72, .10], [8.52, -11.66, -.14], [11.70, 4.02, .08], [11.62, 8.50, -.2], [8.12, 11.68, .05], [-4.02, 11.72, .22], [-11.66, 4.32, -.06], [-11.60, -7.20, .16]];
