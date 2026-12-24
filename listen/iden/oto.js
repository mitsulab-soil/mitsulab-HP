/* © mitsulab. 04 音楽の遺伝子解析：木の板の音と、歌の時の並び（計算だけ。node で確かめられる）
   両端が自由な棒の振動は、もとの音の 2.756・5.404・8.933 倍の音を持つ。木ごとに、響きの長さ・上の音の量・当たりの硬さ・床の響きを少し変える */
import { rng, kurabe } from './uta.js';
export const F0 = 523.25;                                     // n＝0 の高さ（C5）
export const KIOTO = [[.105, .19, .92, .55], [.092, .27, 1.12, .62], [.150, .15, .82, .42], [.080, .23, 1.0, .72], [.128, .20, .95, .5], [.165, .12, .74, .36]];
/* nobi＝響きの長さ（変わった板だけ長い） */
export function kioto(w, nobi = 1, sr = 44100) {
  const naru = (a, f, g, t, ph) => { const om = 2 * Math.PI * f / sr, q = Math.exp(-1 / sr / t), c = 2 * q * Math.cos(om), d = q * q; let x1 = Math.sin(ph) * g, x2 = Math.sin(ph - om) * g / q; const n = Math.min(a.length, Math.ceil(sr * t * 9.2)); for (let i = 0; i < n; i++) { a[i] += x1; const x = c * x1 - d * x2; x2 = x1; x1 = x; } };   // 減っていく正弦を、前の二つの値から出す
  const [tau0, hi, hard, body] = KIOTO[w], tau = tau0 * nobi, len = Math.floor(sr * (nobi > 1 ? 2.2 : 1.25)), a = new Float32Array(len), R = rng(w * 9 + 3), d = w - 2.5;
  for (const [r, g, t] of [[1, 1, tau], [2.756 * (1 + d * .004), hi, tau * .34], [5.404 * (1 - d * .005), hi * .42 * hard, tau0 * .15], [8.933, hi * .16 * hard, tau0 * .07]]) naru(a, F0 * r, g, t, R() * .3);
  let y = 0, z = 0; for (let i = 0; i < sr * .03; i++) { const n = R() * 2 - 1; y += (n - y) * .28 * hard; z += (y - z) * .5; a[i] += (y - z) * .9 * hard * Math.exp(-i / sr / .0028); }   // 当たる音
  naru(a, 168, .15 * body, .035, 0);                          // 縁側の床の響き
  for (let i = 0; i < 40; i++) a[i] *= i / 40; for (let i = 0; i < 2000; i++) a[len - 1 - i] *= i / 2000; let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); for (let i = 0; i < len; i++) a[i] *= .5 / m; return a;
}
/* 聴く：六人ぶんの時の並び。一人が歌いおわると、ひと息おいて次の人。最後に、はじめの人と六人目 */
export const HAYASA = [.205, .20, .215, .235];                // 一拍（ます）の秒
export const HITO = ['はじめの人', '二人目', '三人目', '四人目', '五人目', '六人目'];
/* 聴いているあいだの一行。歌いだしに「どこが変わる？」と問い、変わった板が鳴った瞬間（音が抜けた人は、その間が来た瞬間）に答える。答えがすぐ来る人は、前の人の終わりの音のあと、問いを早めに出す（読む間をとる）。t＝歌いだしからの秒 */
const KOTO = { oki: ['ここが変わった', 'ここも変わった'], tasu: ['ここに、ふえた', 'ここも、ふえた'], otosu: ['ここが、抜けた', 'ここも、抜けた'] };
export const yobina = (P, r) => r ? HITO[r] + '　' + (r === P.up ? '声は高く、節は同じ' : 'どこが変わる？') : 'はじめの人の歌';
export function dekigoto(P, r, u) {                             // u＝一拍の秒。続けて起きて読めない所（0.8 秒より近い）は、一つにまとめる
  const n = {}, o = [], q = P.rows[r].notes; if (!r || r === P.up) return o; for (const [p, k] of [...kurabe(P, r)].sort((a, b) => a[0] - b[0])) { const l = o[o.length - 1]; if (l && p * u - l.t < .8) l.k = 'oki'; else o.push({ t: p * u, k }); }
  for (const x of o) x.say = HITO[r] + '　' + KOTO[x.k][Math.min(1, n[x.k] = (n[x.k] ?? -1) + 1)]; return o.length ? o : [{ t: q[q.length - 1].p * u, say: HITO[r] + '　変わらなかった' }];
}
export const furete = b => HITO[b.r] + (b.kawa === 'tasu' ? 'で、ふえた音' : 'で、変わった音');   // 手で触れたとき
export function kumitate(P) {
  const R = rng(P.seed * 13 + 7), U = HAYASA[P.s], ev = [], mk = [], ks = [], own = P.rows.map((_, r) => r ? .95 + R() * .11 : 1); let t = .02;
  const sing = (r, put, kura, say) => { const q = P.rows[r].notes, u = U * own[r], l = q[q.length - 1], k = { t: t - .34, r, put, kura, ev: [] }, kot = put ? dekigoto(P, r, u) : [], z = ks[ks.length - 1]; mk.push(k);
    ks.push({ t: kot.length ? Math.min(k.t, Math.max(ev[ev.length - 1].t + .22, z.t + .95, t + kot[0].t - 1.25)) : k.t, say: say || yobina(P, r) }, ...kot.map(x => ({ t: t + x.t, say: x.say })));
    q.forEach((m, i) => { const e = { t: t + m.p * u + (i ? (R() - .5) * .014 : 0), r, i, put, vol: (P.strong(m.p) ? 1 : .86) + (R() - .5) * .08 }; ev.push(e); k.ev.push(e); }); t += (l.p + Math.max(l.b, 2)) * u; };
  for (let r = 0; r < 6; r++) { sing(r, r > 0); t += r < 5 ? .50 : 1.15; } sing(0, false, false, 'もう一度、はじめの人'); t += .60; sing(5, false, true, '六人目は、こうなった'); return { ev, mk, ks, end: t + 1.3 };
}
export function hitoriuta(P, r) { const R = rng(P.seed + r * 5), U = HAYASA[P.s] * (r ? .97 + R() * .07 : 1); return Object.assign(P.rows[r].notes.map((m, i) => ({ t: m.p * U, i, vol: P.strong(m.p) ? 1 : .86 })), { ks: dekigoto(P, r, U) }); }
