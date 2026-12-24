/* © mitsulab. 04 音楽の遺伝子解析：歌と、人から人への変わり方（画面と音によらない計算だけ。node で確かめられる）
   変わり方の割合は Savage ほか 2022（Current Biology 32:1395）の 328 対の旋律の数え方に沿う。典拠と数字は sekai_dev/04_iden/典拠.md */
export const NA = ['さくらさくら', 'フレール・ジャック', 'おおスザンナ', 'セイキロス'];
export const HAJIME = [3977, 2674, 834, 147];                  // 最初に見える並びの種（歌ごとに、よくできた例を一つ選んである）
// 元の旋律（半音）と長さ。一つも変えない
export const scores = [[9, 9, 11, 9, 9, 11, 9, 11, 12, 11, 9, 11], [0, 2, 4, 0, 0, 2, 4, 0, 4, 5, 7, 4], [0, 2, 4, 7, 7, 9, 7, 4, 0, 2, 4, 4], [9, 16, 16, 13, 14, 16, 14, 13, 14, 16, 14, 13]];
export const beats = [[2, 2, 4, 2, 2, 4, 2, 2, 2, 2, 2, 1], [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 2], [1, 1, 2, 2, 3, 1, 1, 3, 2, 2, 1, 3], [1, 2, 3, 1, 1, 1, 3, 2, 1, 1, 1, 1]];
// scale＝その歌の音階（歌い手はほぼ同じ音階の中で変える）、key＝はじめの人の声の高さ、sub＝置きかわる割合（日本 165/910・英語 641/1694）、strong＝強い拍
export const SONG = [
  { scale: [0, 4, 5, 9, 11], key: -7, sub: .18, strong: p => p % 4 === 0 },
  { scale: [0, 2, 4, 5, 7, 9, 11], key: 0, sub: .38, strong: p => p % 4 === 0 },
  { scale: [0, 2, 4, 7, 9], key: 0, sub: .38, strong: p => p % 4 === 2 },
  { scale: [1, 2, 4, 6, 7, 9, 11], key: -7, sub: .38, strong: p => p % 6 === 0 }
];
// 変わりやすさ（音 1 つあたり）：終わりの音・強い拍・弱い拍／置きかわる幅（半音 1〜11、806 件）
export const RATE = { end: 16 / 656, strong: 390 / 6789, weak: 2834 / 23030 };
export const STEP = [100, 334, 160, 75, 95, 0, 23, 7, 9, 3, 0];
// 一枚だけ置きかわる人（up の手前）が 1.34×4 回のうち 1 回あるぶんを引いて、全体で上の割合になるようにする
for (const s of SONG) s.sub1 = Math.max(0, (s.sub - .187) / .813);
export function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pickw = (R, w) => { let s = 0; for (const x of w) s += x; let r = R() * s; for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return w.length - 1; };
const place = a => { let p = 0; for (const x of a) { x.p = p; p += x.b; } return a; };
const copy = a => a.map(x => ({ n: x.n, b: x.b, p: x.p, id: x.id, fresh: false }));
let nid = 100;

/* 一つ変える。kind を渡さなければ割合どおりに選ぶ。返り値は起きたこと（null＝できなかった） */
export function kawaru(a, S, R, kind) {
  const role = a.map((x, i) => i === a.length - 1 ? RATE.end : S.strong(x.p) ? RATE.strong : RATE.weak), t = kind || (R() < S.sub1 ? 'oki' : R() < .5 ? 'tasu' : 'otosu');
  if (t === 'oki') {
    const i = pickw(R, role), c = [], w = [];
    for (let d = 1; d <= 11; d++) for (const s of [-1, 1]) { const n = a[i].n + s * d; if (S.scale.includes((n % 12 + 12) % 12) && STEP[d - 1]) { c.push(n); w.push(STEP[d - 1]); } }
    const n = c[pickw(R, w)], e = { t, i, from: a[i].n, to: n }; a[i].n = n; a[i].fresh = true; a[i].id = nid++; return e;
  }
  if (t === 'otosu') {                                        // 落とした音の長さは、手前の音がのばして保つ
    const w = a.map((x, i) => i === a.length - 1 || i === 0 || a.length <= 9 || a[i - 1].b + x.b > 6 ? 0 : role[i]); if (!w.some(x => x)) return null;
    const i = pickw(R, w), e = { t, i, from: a[i].n }; a[i - 1].b += a[i].b; a.splice(i, 1); place(a); return e;
  }
  const w = a.map((x, i) => i === a.length - 1 || x.b < 2 || a.length >= 14 ? 0 : role[i] * x.b); if (!w.some(x => x)) return null;   // 長い音を分けて、あいだに一つ足す
  const i = pickw(R, w), lo = Math.min(a[i].n, a[i + 1].n) - 3, hi = Math.max(a[i].n, a[i + 1].n) + 3, c = [], v = [];
  for (let n = lo; n <= hi; n++) if (S.scale.includes((n % 12 + 12) % 12)) { const far = Math.abs(n - a[i].n) + Math.abs(n - a[i + 1].n); c.push(n); v.push(n === a[i].n ? .5 : Math.exp(-far / 3)); }
  const n = c[pickw(R, v)], h = Math.floor(a[i].b / 2), x = { n, b: h, p: 0, id: nid++, fresh: true }; a[i].b -= h; a.splice(i + 1, 0, x); place(a); return { t, i: i + 1, to: n };
}

/* 六人ぶん。はじめの人は元のまま。up 番目（0 から）の人は声が高く、全部の音が同じだけ上がる */
export function tsutaeru(s, seed, { up = 3, by = 5 } = {}) {
  const S = SONG[s], R = rng(seed), rows = [], log = []; let a = place(scores[s].map((n, i) => ({ n, b: beats[s][i], id: i, fresh: false })));
  rows.push({ key: S.key, notes: copy(a) });
  for (let r = 1; r < 6; r++) {
    a = copy(a); const ev = [];
    if (r === up) { for (const x of a) x.fresh = true; ev.push({ t: 'takai', by }); }
    else { const m = r === up - 1 ? 1 : R() < .45 ? 2 : 1; for (let i = 0; i < m; i++) { let e = null; for (let g = 0; g < 8 && !e; g++) e = kawaru(a, S, R, r === up - 1 ? 'oki' : undefined); if (e) ev.push(e); } }
    rows.push({ key: S.key + (r === up ? by : 0), notes: a.map(x => ({ ...x })) }); log.push(ev);
  }
  return { s, seed, up, by, rows, log, strong: S.strong };
}

/* 前の人の歌と、音の始まる場所ごとに比べる。oki＝高さが変わった、tasu＝ふえた、otosu＝抜けた。声の高い人は、全部の音が同じだけ上がるだけなので、変わった音はない */
export function kurabe(P, r) {
  const m = new Map(); if (!r || r === P.up) return m; const a = P.rows[r - 1].notes, b = P.rows[r].notes;
  for (const x of b) { const y = a.find(q => q.p === x.p); if (!y) m.set(x.p, 'tasu'); else if (y.n !== x.n) m.set(x.p, 'oki'); }
  for (const y of a) if (!b.some(x => x.p === y.p)) m.set(y.p, 'otosu'); return m;
}

/* 横の場所。時の一ます（拍）ごとの幅を、六列とも同じにする。どの列でも、となりの板まで dmin より近づかない */
export function habasa(rows, total, dmin) {
  let T0 = 0; for (const r of rows) { const l = r.notes[r.notes.length - 1]; T0 = Math.max(T0, l.p); }
  const g = Array(T0).fill(total / T0);
  for (let k = 0; k < 400; k++) {
    let bad = 0;
    for (const r of rows) for (let i = 1; i < r.notes.length; i++) { const a = r.notes[i - 1].p, b = Math.min(r.notes[i].p, T0); let s = 0; for (let q = a; q < b; q++) s += g[q]; if (s < dmin - 1e-6) { bad++; for (let q = a; q < b; q++) g[q] += (dmin - s) / (b - a); } }
    let s = 0; for (const x of g) s += x; const f = total / s; for (let q = 0; q < T0; q++) g[q] *= f; if (!bad) break;
  }
  const x = [0]; for (const w of g) x.push(x[x.length - 1] + w); return x;
}
