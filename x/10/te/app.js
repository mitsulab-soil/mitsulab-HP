/* さわれるグローブ：場面・手・手ごたえ・音をつなぐ本体。長さは mm。
   なぞった所の高さ（写真測量の質感からとった地図）で、手の高さ・影・明かり・音・振動が決まる。
   © 2026 mitsulab. All rights reserved. */
import { Kaku, nrm, add, mul, dot, cross, clamp, mix } from "./kaku.js?v=1225e";
import { te } from "./te.js?v=1225e";
import { MEN, MONO, SH } from "./bamen.js?v=1225e";
import { Kuchu } from "./kuchu.js?v=1225e";
import { Hoka } from "./hoka.js?v=1225e";
import { Hibiki } from "./hibiki.js?v=1225e";
import { TouchModel, Vibe, Sonic, buildSTL } from "../haptics.js?v=20261105f";
import { SOUNDS } from "../sounds.js?v=20261021";

const V = "?v=1225a", VT = "?v=1225e", ease = t => t * t * (3 - 2 * t), smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));
const SND = { ...SOUNDS, mizu: { stroke: [0, 2.0], taps: [[2.03, .26], [2.32, .24], [2.59, .24]], rms_db: -28.4, tone: { gain: 1.15, cut: 9000 }, credit: [86225, 443380] } };
// 中身を最後まで受けとる。途中で切れたら、少し待って読み直す（はじめの分は、頁の頭で先に取りに行っている）
const toru = async u => {
  const s = window.__saki?.[u]; if (s) { delete window.__saki[u]; try { return await s; } catch (_) { /* 下で、もう一度 */ } }
  for (let i = 0; ; i++) { try { const r = await fetch(u + (u.endsWith(".bin") ? VT : V), i ? { cache: "reload" } : {}); if (!r.ok) throw new Error(u + " " + r.status); return await r.blob(); } catch (e) { if (i > 3) { e.tsushin = 1; throw e; } await new Promise(r => setTimeout(r, 200 * 2 ** i)); } }
};
const gazo = async u => createImageBitmap(await toru(u), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
const yomu = async (f, k) => { const g = {}; await Promise.all(["d", "n", "m"].map(async x => { g[x] = await gazo(`te/p/${f}_${x}${k}.avif`); })); return g; };
const koma = () => new Promise(r => requestAnimationFrame(r));
const hima = () => new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 60)))(r, { timeout: 900 }));

export function hajimeru(cv, ui) {
  const K = new Kaku(cv), sp = K.sp, shizuka = matchMedia("(prefers-reduced-motion:reduce)").matches, mouse = matchMedia("(pointer:fine)").matches;
  const model = new TouchModel(), vibe = new Vibe(), snd = new Sonic(SND), KU = new Kuchu(K, sp), HO = new Hoka(K, sp), HI = new Hibiki(snd);   // KU＝空中に織られる、手ざわり。HO＝同じ面に触れている、ほかの生きもの。HI＝ひびき
  const S = { u: 120, v: 94, k: 0, haba: 236, D: 400, L: [-.86, .14, .49], Lc: [1, .84, .62], Li: 2.7, sora: .19, ex: 1, boke: 5, W: [0, 0, 1, 1], hazushi: 1, yami: 0, ox: 0, oy: 0, tilt: 0 };
  // 手：on＝触れている、uku＝面からの浮き、osu＝押す強さ、z＝指の腹の高さ、fe＝手ごたえ（0〜1）
  const Y = { nx: .3, ny: -.2, u: 120, v: 94, z: 0, on: false, uku: 46, osu: 0, fe: 0, mi: 1, yubi: false, down: false, pu: null, pv: 0, still: 0, mx: .55, my: -.84, otehon: true, soto: false, t0: 0 };
  let mono = MONO[0], mieru = mono, men = MEN[mono.men], utsuri = null, zentai = 0, fureta = 0, okuri = 0, last = 0, n = 0, hayasa = 16, osoi = 0, hajimeTa = false, dirty = null, dentT = 0, yamiTo = 0, sono = null, nemu = 0, oboe = [];
  S.ato2 = (_, cam) => { HO.egaku(cam, S); KU.egaku(cam, S, men, mono, Y); }; S.wa = HO.wa; let nokori = 0; HO.oto = (k, p, v) => HI.ikimono(k, p, v, S.yami); const menKae = (id, M, w) => { HO.kaeru(id, M, w); if (M.H) HI.men(id, (u, v) => noru(u, v, (a, b) => moto(M, a, b)), { u: w.u, v: w.v, haba: S.haba }); };
  const chiisai = {}; if (sp) for (const k in MEN) for (const w of MEN[k].view) if (w.us) w.u = w.us;

  /* ── 高さの地図（CPU の写し） ── */
  function yomiTakasa(m, bmp) {
    const w = bmp.width, h = bmp.height, c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(bmp, 0, 0); const q = x.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h); for (let i = 0, j = 0; i < d.length; i++, j += 4) d[i] = q[j]; m.H = { d, w, h, k: w / m.sz[0] };
    if (m.suna) { const W = m.gw, h2 = m.gh, r = m.ishi = new Uint8Array(W * h2); for (let y = 0; y < h2; y++) for (let x = 0; x < W; x++) r[y * W + x] = q[(Math.min(h - 1, Math.floor((y + .5) / h2 * h)) * w + Math.min(w - 1, Math.floor((x + .5) / W * w))) * 4 + 2] > 110 ? 1 : 0; }   // 砂の中の小石
  }
  const mir = (i, s) => { const p = 2 * s; i = ((i % p) + p) % p; return i < s ? i : p - 1 - i; };
  function moto(m, u, v) { const H = m.H; if (!H) return 0; const [A, B] = m.sz, p = Math.max(u - A, 0) + Math.max(-u, 0), q = Math.max(v - B, 0) + Math.max(-v, 0); if (p || q) { u += .46 * q - Math.sign(u - A / 2) * p * .38; v += .34 * p - Math.sign(v - B / 2) * q * .38; } const x = u * H.k - .5, y = v * H.k - .5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, a = mir(x0, H.w), b = mir(x0 + 1, H.w), c = mir(y0, H.h) * H.w, e = mir(y0 + 1, H.h) * H.w, d = H.d; return (((d[c + a] * (1 - fx) + d[c + b] * fx) * (1 - fy) + (d[e + a] * (1 - fx) + d[e + b] * fx) * fy) / 255 - m.hk[1]) * m.hk[0]; }
  const hekomi = (m, u, v) => { if (!m.dent) return 0; const x = Math.floor(u / .8), y = Math.floor(v / .8); return x < 0 || y < 0 || x >= m.gw || y >= m.gh ? 0 : m.dent[y * m.gw + x]; };
  const motoIma = (u, v) => moto(men, u, v), taka = (u, v) => moto(men, u, v) - hekomi(men, u, v), suimen = (u, v) => men.mz ? men.mz[0] + men.mz[1] * u + men.mz[2] * v : -99;
  // 指の腹（半径 6 mm・丸み 13 mm）が、面のてっぺんに乗る高さ
  const HARA = [[0, 0, 0]]; for (const [r, c] of [[1.6, 6], [3.4, 10], [5.2, 14]]) for (let i = 0; i < c; i++) { const a = i / c * 6.2832 + r; HARA.push([Math.cos(a) * r, Math.sin(a) * r, r * r / 26]); }
  const noru = (u, v, f = taka) => { let z = -99; for (const [a, b, c] of HARA) { const h = f(u + a, v + b) - c; if (h > z) z = h; } return z; };

  /* ── 面の上の点 ── */
  function kihon(u, v) { const [Rx, Ry] = men.R, a = (u - S.u) / Rx, b = (S.v - v) / Ry, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), ha = Math.sin(a / 2), hb = Math.sin(b / 2); return { S: [Rx * sa, Ry * sb, -2 * Rx * ha * ha - 2 * Ry * hb * hb], N: nrm(cross([ca, 0, -sa], [0, cb, -sb])) }; }
  function atari(nx, ny) {   // 画面の点から出る線が、面のどこに当たるか
    const C = K.K.C, d = K.sen(nx, ny), [Rx, Ry] = men.R; let t = -C[2] / d[2], u = 0, v = 0, hazure = false;
    for (let i = 0; i < 9; i++) { const x = C[0] + d[0] * t, y = C[1] + d[1] * t, X = clamp(x, -Rx * .93, Rx * .93), Yy = clamp(y, -Ry * .93, Ry * .93); hazure = X !== x || Yy !== y; u = S.u + Rx * Math.asin(X / Rx); v = S.v - Ry * Math.asin(Yy / Ry);
      const z = -(Rx - Math.sqrt(Rx * Rx - X * X)) - (Ry - Math.sqrt(Ry * Ry - Yy * Yy)) + Math.max(taka(u, v), suimen(u, v)); t += ((z - C[2]) / d[2] - t) * (i < 3 ? 1 : .6); }
    return { u, v, hazure };
  }

  /* ── 見る位置 ── */
  function miru(dt) {
    const v0 = men.view[0], v1 = men.view[1], m = mono, i = sp ? 1 : 0; S.k = v1 ? smooth(v0.u + 30, v1.u - 30, S.u) : 0;
    const mawasu = (w) => { const a = (S.u - w.u) / men.R[0], b = (S.v - w.v) / men.R[1], c = Math.cos(a), s = Math.sin(a), [x, y, z] = w.L, y2 = y * Math.cos(b) + z * Math.sin(b), z2 = z * Math.cos(b) - y * Math.sin(b); return [x * c - z2 * s, y2, x * s + z2 * c]; };   // 面をまわりこむと、日の向きも同じだけまわる
    const a = mawasu(v0), b = v1 ? mawasu(v1) : a; S.L = nrm([mix(a[0], b[0], S.k), mix(a[1], b[1], S.k), mix(a[2], b[2], S.k)]);
    const e = 1 - Math.exp(-dt * 5); for (const [q, w] of [["Li", m.Li], ["sora", m.sora], ["tilt", m.tilt]]) S[q] = utsuri && utsuri.k === "pin" ? w : mix(S[q], w, e); S.Lc = S.Lc.map((c, j) => mix(c, m.Lc[j], e));
    const aspe = K.asp || 1.6, yoko = m.haba[i] * (sp ? 1 : clamp(aspe / 1.6, .72, 1.18)), kyu = Y.osu * .02; S.haba = yoko * (1 - kyu) * (1 + (utsuri && utsuri.k === "mawaru" ? .16 * Math.sin(Math.PI * utsuri.p) : 0)); S.D = m.haba[i] * (sp ? 2.6 : 1.62);
    const tate = S.haba / aspe, w = men.R[0] < 1e5 ? Math.min(men.R[0] * 1.5, S.haba * .5 * 1.55 + 26) : S.haba * .5 * (1 + m.tilt * .9) + 16, h = tate * .5 * (1 + m.tilt * 1.5) + 14; S.W = [S.u - w, S.v - h * (1 + m.tilt * .7), S.u + w, S.v + h];
    const gx = Y.on && !Y.soto ? Y.nx : 0, gy = Y.on && !Y.soto ? Y.ny : 0, k = 1 - Math.exp(-dt * 2.2), am = shizuka ? 0 : sp ? 5 : 15; S.ox = mix(S.ox, gx * am, k); S.oy = mix(S.oy, gy * am * .6, k); S.bx = (S.u - v0.u) * -.0011;
    S.boke = sp ? 9 : 8;
  }

  /* ── へこみ・跡・波 ── */
  // 指の腹は、指の向きに長い。a＝指にそって・b＝よこ（mm）。mura＝粒のむら
  const mura = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function kubomu(dt) {
    const kd = mono.kubo; if (!kd || !men.dent) return; const gw = men.gw, gh = men.gh, D = men.dent, suna = kd === "suna", I = suna ? men.ishi : null; let q = dirty;
    if (Y.on && Y.uku < .6) {
      const c0 = Math.floor(Y.v / .8) * gw + Math.floor(Y.u / .8), katai = I && I[c0], shizumi = katai ? 0 : kd === "koke" ? 1.3 + 3.0 * Y.osu : suna ? .9 + 3.3 * Y.osu : .4 + 1.9 * Y.osu, z = noru(Y.u, Y.v, (a, b) => moto(men, a, b)) - shizumi, r = 20, x0 = Math.max(0, Math.floor((Y.u - r) / .8)), x1 = Math.min(gw - 1, Math.ceil((Y.u + r) / .8)), y0 = Math.max(0, Math.floor((Y.v - r) / .8)), y1 = Math.min(gh - 1, Math.ceil((Y.v + r) / .8));
      const f = 1 - Math.exp(-dt * (suna ? 26 : 34)), l = Math.hypot(Y.mx, Y.my) || 1, ax = Y.mx / l, ay = -Y.my / l, hx = Y.u - (Y.su ?? Y.u), hy = Y.v - (Y.sv ?? Y.v), hl = Math.hypot(hx, hy), sx = hl > .05 ? hx / hl : 0, sy = hl > .05 ? hy / hl : 0, fuchi = []; let oshi = 0, fw = 0; Y.su = Y.u; Y.sv = Y.v;
      if (shizumi) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * gw + x; if (I && I[i]) continue; const u = (x + .5) * .8, v = (y + .5) * .8, du = u - Y.u, dv = v - Y.v; let a = du * ax + dv * ay; const b = -du * ay + dv * ax; if (a > 0) a /= 1.55; const m = mura(x, y), p2 = (a * a + b * b) * (.90 + .20 * m); if (p2 > 225) continue; const pen = moto(men, u, v) - z - p2 / 26 + (suna ? (m - .5) * .22 : 0); if (pen > D[i] && p2 < 110) { const t = (Math.min(pen, 5.5) - D[i]) * f; D[i] += t; if (suna) oshi += t; } else if (suna && p2 > 84) { const w = Math.exp(-((Math.sqrt(p2) - 11.4) ** 2) / 5.5) * (.25 + .7 * m + 1.1 * mura(x >> 2, y >> 2)) * (1 + .75 * (du * sx + dv * sy) / (Math.hypot(du, dv) || 1)); fuchi.push(i, w); fw += w; } }
      if (oshi > 0 && fw > 0) for (let j = 0; j < fuchi.length; j += 2) D[fuchi[j]] = Math.max(-3.4, D[fuchi[j]] - oshi * .72 * fuchi[j + 1] / fw);   // おしのけた砂は、進む方とふちに盛り上がる（かさはほぼ同じ）
      q = q ? [Math.min(q[0], x0), Math.min(q[1], y0), Math.max(q[2], x1), Math.max(q[3], y1)] : [x0, y0, x1, y1]; nemu = 0;
    }
    if (!q) return;
    if (suna) {   // 乾いた砂は 約 34° より急な壁を保てず、くずれ落ちる。しめった所は、もう少し立っていられる
      let ugoki = 0; const X0 = Math.max(1, q[0] - 3), Y0 = Math.max(1, q[1] - 3), X1 = Math.min(gw - 2, q[2] + 3), Y1 = Math.min(gh - 2, q[3] + 3);
      for (let s = 0; s < 3; s++) for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const i = y * gw + x; if (I && I[i]) continue; for (const j of [i + 1, i + gw]) { if (I && I[j]) continue; const e = D[j] - D[i], lim = Math.min(D[i], D[j]) > 1.8 ? .92 : .54; if (e > lim) { const t = (e - lim) * .2; D[i] += t; D[j] -= t; ugoki = Math.max(ugoki, t); } else if (e < -lim) { const t = (-e - lim) * .2; D[i] -= t; D[j] += t; ugoki = Math.max(ugoki, t); } } }
      const w = [X0, Y0, X1, Y1]; K.dentUp(w[0], w[1], w[2] - w[0] + 1, w[3] - w[1] + 1); if ((w[2] - w[0]) * (w[3] - w[1]) < 9000 || ++dentT % 3 === 0 || ugoki < .012) kiru(w); dirty = ugoki > .012 ? q : null; if (dirty) nemu = 0; return;
    }
    const g = Math.exp(-dt / (kd === "koke" ? 5 : .28)); let big = 0; for (let y = q[1]; y <= q[3]; y++) for (let x = q[0]; x <= q[2]; x++) { const i = y * gw + x; if (D[i] > .004) { D[i] *= g; if (D[i] > big) big = D[i]; } else D[i] = 0; }
    K.dentUp(q[0], q[1], q[2] - q[0] + 1, q[3] - q[1] + 1); const w = (q[2] - q[0]) * (q[3] - q[1]); if (w < 9000 || ++dentT % 3 === 0) kiru(q); dirty = big > .02 ? q : null; if (!dirty) kiru(q);
  }
  const kirumm = r => { const x0 = Math.max(0, Math.floor(r[0] / .8)), y0 = Math.max(0, Math.floor(r[1] / .8)); K.dentUp(x0, y0, Math.min(men.gw, Math.ceil(r[2] / .8)) - x0, Math.min(men.gh, Math.ceil(r[3] / .8)) - y0); K.yaku(S.k > .5 ? 1 : 0, r); };
  const kiru = q => { const i = S.k > .5 ? 1 : 0; K.yaku(i, [q[0] * .8 - 9, q[1] * .8 - 9, q[2] * .8 + 12, q[3] * .8 + 12]); };
  let na = null; function nami(dt) {   // 水面の波（深さ数 mm の水：伝わる速さ 約 0.2 m/s）
    if (!men.mz || !men.nami) return; const w = men.mw, h = men.mh, H = men.nami; if (!na || na.m !== men) { na = { m: men, v: new Float32Array(w * h), f: new Uint8Array(w * h) }; } if (men.H && !na.ok) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) na.f[y * w + x] = suimen(x * 2 + 1, y * 2 + 1) - moto(men, x * 2 + 1, y * 2 + 1) > .15 ? 1 : 0; na.ok = 1; }
    const v = na.v, f = na.f, c = 200 * 200 / 4, st = clamp(Math.round(dt * 240), 1, 7), d = Math.min(dt / st, 1 / 240), k = c * d, g = Math.exp(-d * 1.5);
    if (Y.on && Y.uku < 1 && Y.mizu) { const sp2 = clamp(model.speed / 160), x0 = Math.round(Y.u / 2), y0 = Math.round(Y.v / 2); for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const X = x0 + x, Yy = y0 + y; if (X < 1 || Yy < 1 || X >= w - 1 || Yy >= h - 1) continue; const e = Math.exp(-(x * x + y * y) / 4.5), i = Yy * w + X; if (f[i]) H[i] = mix(H[i], -(1.1 + 1.2 * sp2 + Y.osu) * e, .45 * e); } }
    for (let s = 0; s < st; s++) { for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (f[i]) v[i] = (v[i] + (H[i - 1] + H[i + 1] + H[i - w] + H[i + w] - 4 * H[i]) * k) * g; for (let i = 0; i < H.length; i++) if (f[i]) H[i] += v[i] * d; else H[i] = 0; }
    HO.kubomi(H, f, w, h); K.namiUp();
  }

  /* ── 手ごたえ ── */
  vibe.onPulse = (ms, amp) => { snd.grain(ms, amp, model.speed); Y.fe = Math.max(Y.fe, Math.min(1, .12 + .95 * amp)); };
  const kanji = (u, v) => { const p = mono.p; if (Y.mizu) return (.9 * Math.sin(u / 1.9 + v / 5.1) + .7 * Math.sin(v / 1.6 - u / 4.3)) / p.depth; let s = 0; for (const [a, b] of [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]]) s += moto(men, u + a, v + b); return Math.max(s / 5, Y.z - 1.6) / p.depth; };
  let suri = 1; const narasu = () => { snd.wake(); if (snd.master) snd.master.gain.value = 1.3; };
  function sawaru(dt, now) {
    const o = Y.otehon; if (o) { const t = (now - Y.t0) / 1000, a = sp ? [22, 32, 6, -26] : [22, 17, 14, -16], q = kihon(S.u + a[0] * Math.sin(t * .95 + .9) + a[2], S.v + a[1] * Math.sin(t * 1.35 + 2.6) + a[3]), p = K.utsusu(add(q.S, q.N, Y.z)); Y.nx = p[0]; Y.ny = p[1]; Y.on = !shizuka || t < 1; Y.yubi = false; }
    const h = atari(Y.nx, Y.ny), ue = Y.on && !Y.soto && !h.hazure, f = o ? 1 - Math.exp(-dt * 9) : 1; Y.u = mix(Y.u, h.u, f); Y.v = mix(Y.v, h.v, f);
    Y.uku += ((ue ? 0 : 34) - Y.uku) * (1 - Math.exp(-dt * (ue ? (o ? 4 : 22) : 9))); if (Y.uku < .3 && ue) Y.uku = 0;
    const L = Y.pu === null ? 0 : Math.hypot(Y.u - Y.pu, Y.v - Y.pv); Y.still = L > .25 ? 0 : Y.still + dt;
    const to = !ue ? 0 : o ? .22 : Y.down ? (Y.yubi ? clamp(.42 + Y.still * .8) : 1) : .16; Y.osu += (to - Y.osu) * (1 - Math.exp(-dt * 11));
    const fukasa = suimen(Y.u, Y.v), z0 = noru(Y.u, Y.v), mizuNow = fukasa - 2.2 - 1.6 * Y.osu > z0 - .6; if (mizuNow !== Y.mizu) { Y.mizu = mizuNow; if (mono.mizu) { snd.setMaterial(mizuNow ? "mizu" : mono.snd); if (snd.ctx) snd.prefetch(); } }
    const z = Math.max(z0 - (mono.kubo ? 0 : .12 * Y.osu), fukasa - 2.2 - 1.6 * Y.osu); Y.z += (z - Y.z) * (1 - Math.exp(-dt * 46));
    if (Y.uku < .8 && Y.pu !== null && L < 90) {
      model.move(Y.pu, Y.pv, Y.u, Y.v, dt * 1000); if (L > .05) { K.ato([Y.pu, Y.pv], [Y.u, Y.v], (mono.kubo ? z0 + .5 : z0) - .15, 6.4); if (!o) { fureta += L; zentai += L; } nemu = 0; }
      const es = model.takeEdges(), p = mono.p, ko = Y.mizu ? 2.4 : p.kome, ts = Y.mizu ? .3 : p.suri; if (!o) { suri -= L / ko; while (suri < 0) { suri -= Math.log(1 - Math.random() * .98); es.push(ts * (.6 + .8 * Math.random()) * (.75 + .5 * Y.osu) * clamp(.8 + .6 * model.lp2 / (.1 * p.depth), .3, 1.7)); } }   // 起伏を越える一回に、こすれる細かな粒を足す（高い所ほど強く、くぼみでは弱く）
      if (o) { if (es.length) Y.fe = Math.min(1, Y.fe + .28 * Math.max(...es)); } else vibe.edges(now, es);
    } else { model.idle(dt * 1000); model.takeEdges(); }
    Y.pu = Y.u; Y.pv = Y.v; Y.fe *= Math.exp(-dt * 7.5);
    // 手の向き：動く方へ少しだけなびく
    const q = kihon(Y.u, Y.v), P = add(q.S, q.N, Y.z), vis = 1, mk = [sp ? mix(.28, .18, Y.nx * .5 + .5) : mix(.60, .52, Y.nx * .5 + .5), -.8]; Y.mx = mix(Y.mx, mk[0], .1); Y.mi = clamp(Y.mi + (vis - Y.mi) * (1 - Math.exp(-dt * 12))); const ka = clamp(1 - Y.uku / 60) * (1 - S.yami);
    S.hand = Y.on || Y.uku < 32 ? te(P, nrm(mix3(q.N, [0, 0, 1], .35)), [Y.mx, Y.my], Y.uku, { mi: S.yami > .55 || Y.mi < .5 ? 0 : 1, ka }) : null; if (S.hand) { S.hand.sen = .22 + 1.5 * Y.fe; S.hand.hn = mieru.hn; }
    const lit = ue ? (1 - S.yami) * (.10 + .95 * Y.fe) * clamp(1 - Y.uku / 14) : 0; S.hi = add(P, q.N, 6.5 + Y.uku); S.hc = [lit * 1.9, lit * 2.25, lit * 2.1]; S.hr = Y.yubi ? 200 : 130; S.fo = Y.on && !Y.soto && men.R[0] < 1e5 ? mul(P, .55) : undefined;
    // 画面のはしまでなぞると、面のつづきが見えてくる
    if (ue && !o && !utsuri && (Y.yubi ? Y.down : true)) { const e = sp ? .72 : .80, g = x => Math.sign(x) * smooth(e, 1, Math.abs(x)), vx = g(Y.nx) * (sp ? 80 : 90), vy = g(Y.ny) * (sp ? 44 : 46), l = men.view, w = S.haba * .5, u0 = men.R[0] < 1e5 ? l[0].u - 46 : Math.min(l[0].u, w + 4), u1 = men.R[0] < 1e5 ? l[l.length - 1].u + 46 : Math.max(l[0].u, men.sz[0] - w - 4), hh = S.haba / (K.asp || 1.6) * .5, v0 = Math.min(94, hh + 2), v1 = Math.max(94, men.sz[1] - hh - 2); S.u = clamp(S.u + vx * dt, u0, u1); S.v = clamp(S.v - vy * dt, v0, v1); if (men === MEN.ki) { const id = S.k > .5 ? "koke" : "juhi"; if (id !== mono.id) { kaeru(MONO.find(x => x.id === id), true); menKae(id, men, S); } } }
  }
  const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

  /* ── 触れる物をかえる ── */
  function kaeru(m, hashi) { mono = m; fureta = 0; sono = null; model.setSurface(kanji, m.p); snd.setSurface(m.p); snd.setMaterial(m.snd); Y.mizu = false; if (snd.ctx) snd.prefetch(); ui.mono(m, hashi); }
  async function motsu(m, dan) {   // 画をそろえる：小さい画→大きい画
    if (!chiisai[m.f]) chiisai[m.f] = yomu(m.f, "_s"); const a = await chiisai[m.f]; if (!m.T) { K.oku(m, a, 0); if (!m.H) yomiTakasa(m, a.m); }
    return a;
  }
  async function kuwashiku(m) {
    if (m.dan === 1) return; if (!m.big) m.big = yomu(m.f, "").catch(e => { m.big = null; throw e; }); const im = await m.big, t = {}; if (men !== m) return; for (const k of ["m", "n", "d"]) { await koma(); t[k] = K.tex(im[k], { srgb: k === "d" }); } await koma(); if (men !== m) { for (const k in t) K.gl.deleteTexture(t[k]); return; }
    K.oku(m, im, 1, t); m.big = null; await hima(); if (!m.H || m.H.w < im.m.width) yomiTakasa(m, im.m); for (const k of ["d", "n", "m"]) im[k].close?.(); if (na && na.m === m) na.ok = 0;
    oboe = [m, ...oboe.filter(x => x !== m)]; for (const x of oboe.splice(sp ? 1 : 2)) K.hanasu(x);
  }
  async function erabu(id) {
    const m = MONO.find(x => x.id === id); if (!m || (m === mono && hajimeTa)) return; const M = MEN[m.men]; Y.pu = null;
    if (M === men && hajimeTa) { const u0 = S.u, v0 = S.v, w = M.view[m.k]; utsuri = { k: "mawaru", p: 0, t: performance.now(), d: shizuka ? 1 : 1500, f: p => { S.u = mix(u0, w.u, p); S.v = mix(v0, w.v, p); } }; mieru = m; kaeru(m); menKae(m.id, M, w); return; }
    kaeru(m); const ban = ++okuri; utsuri = { k: "pin", p: 0, t: performance.now(), d: 1e9, f() { } }; const h0 = S.hazushi, t0 = performance.now(), mae = motsu(M); while (performance.now() - t0 < (shizuka ? 0 : 150)) { S.hazushi = mix(h0, 1, ease(clamp((performance.now() - t0) / 150))); await koma(); if (ban !== okuri) return; } S.hazushi = 1;
    try { await mae; } catch (e) { console.warn(e); } if (ban !== okuri) return; if (!M.T) { kaeru(mieru); utsuri = { k: "pin", p: 0, t: performance.now(), d: 300, f: p => { S.hazushi = 1 - p; } }; ui.dame?.(); return; } mieru = m; if (men !== M && men.dent && dirty) { men.dent.fill(0); } dirty = null; men = M; const w = M.view[m.k]; S.u = w.u; S.v = !sp && w.vp || w.v; for (const q of ["Li", "sora", "tilt"]) S[q] = m[q]; menKae(m.id, M, S); K.men = M; K.dentUp(0, 0, M.gw, M.gh); K.erabu(M); Y.pu = null; Y.uku = Math.max(Y.uku, 12); if (Y.otehon) Y.t0 = performance.now();
    kuwashiku(M).catch(e => console.warn(e)); utsuri = { k: "pin", p: 0, t: performance.now(), d: shizuka ? 1 : 460, f: p => { S.hazushi = 1 - p; } }; hajimeTa = true;
  }

  /* ── 毎コマ ── */
  function mawari(now) {
    requestAnimationFrame(mawari); if (document.hidden || !men.T) { last = now; return; } const raw = now - last; if (nemu > 5 && raw < 30) return; const dt = clamp(raw / 1000, .001, .05); last = now; nemu += dt;
    if (utsuri) { utsuri.p = ease(clamp((now - utsuri.t) / utsuri.d)); utsuri.f(utsuri.p); nemu = 0; if (now - utsuri.t >= utsuri.d) utsuri = null; }
    S.yami += (yamiTo - S.yami) * (1 - Math.exp(-dt * 7)); if (Math.abs(yamiTo - S.yami) < .004) S.yami = yamiTo; if (++n % 24 === 0 && !yamiTo) K.usure(.0042);
    K.resize(); miru(dt); K.kamera(S); if (men.H) { sawaru(dt, now); kubomu(dt); nami(dt); } const fu = Y.on && !Y.soto && Y.uku < 3 && !(utsuri && utsuri.k === "pin"), hibi = HI.ugoku(now, { Y, sp, on: fu && Y.uku < 1, speed: model.speed, yami: S.yami }); if (KU.ok) { KU.ugoku(dt, { Y, S, mono, model, on: fu, hibi, moto: motoIma }); S.ku = KU.ku; }
    if (HO.ok && men.H) { const on = fu; nokori = on ? 3.5 : nokori - dt; HO.ugoku(dt, { Y, S, men, on, taka, suimen, kihon, kiru: kirumm, deru: !Y.otehon && fureta > (sp ? 40 : 80) && nokori > 0 && hajimeTa }); KU.yuz += ((HO.q && HO.q.mi || 0) * HO.al * (1 - S.yami) * (on && model.speed > 5 ? .18 : .72) - KU.yuz) * (1 - Math.exp(-dt * 5)); } K.egaku(S, now);
    if (n > 30 && raw < 200) { hayasa += (raw - hayasa) * .04; if (hayasa > 25 && ++osoi > 50 && K.sk > .6) { K.sk = Math.max(.6, K.sk * .86); osoi = 0; hayasa = 18; } else if (hayasa < 21) osoi = 0; }
    if (n === 1) { performance.mark("見えた"); ui.deta(); } if (!Y.otehon && sono !== mono.id) { const d = HO.ok && HO.hanno >= 2 && HO.q.t > 4; if (d || fureta > (sp ? 900 : 1700)) { sono = mono.id; ui.toi(mono, d || HO.ok && HO.hanno > 0); } }
  }

  /* ── 指とマウス ── */
  const ichi = e => { const r = cv.getBoundingClientRect(), s = e.pointerType === "touch"; Y.nx = (e.clientX - r.left - (s ? 22 : 0)) / r.width * 2 - 1; Y.ny = 1 - (e.clientY - r.top - (s ? 56 : 0)) / r.height * 2; }, hajime = () => { if (Y.otehon) { Y.otehon = false; Y.pu = null; ui.fureta(); } nemu = 0; };
  cv.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" && !Y.down) return; if (e.isPrimary === false) return; hajime(); ichi(e); Y.on = true; Y.soto = false; Y.yubi = e.pointerType !== "mouse"; });
  cv.addEventListener("pointerdown", e => { if (e.isPrimary === false || e.button > 0) return; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* なし */ } hajime(); ichi(e); Y.yubi = e.pointerType !== "mouse"; if (Y.yubi) { Y.pu = null; Y.uku = 6; } Y.on = Y.down = true; Y.soto = false; Y.still = 0; narasu(); vibe.arm(); setTimeout(() => snd.tap(), 0); vibe.tap(); Y.fe = 1; });
  const hanasu = e => { if (e.isPrimary === false) return; Y.down = false; vibe.stop(); if (Y.yubi) { Y.on = false; Y.pu = null; } nemu = 0; };
  for (const k of ["pointerup", "pointercancel"]) cv.addEventListener(k, hanasu); cv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !Y.down) { Y.soto = true; Y.pu = null; } }); cv.addEventListener("contextmenu", e => e.preventDefault());
  addEventListener("visibilitychange", () => { if (document.hidden) { vibe.stop(); snd.sleep(); } else if (snd.on && snd.ctx) narasu(); }); cv.addEventListener("webglcontextlost", e => { e.preventDefault(); }); cv.addEventListener("webglcontextrestored", () => location.reload());

  /* ── はじめる ── */
  const hayaku = async id => {
    const bin = toru("te/p/te.bin").then(b => b.arrayBuffer()), bg = gazo("te/p/mori_bg.webp"), env = gazo("te/p/mori_env.webp"); const m = MONO.find(x => x.id === id) || MONO[0]; mono = mieru = m; men = MEN[m.men]; const w = men.view[m.k]; S.u = w.u; S.v = !sp && w.vp || w.v; for (const q of ["Li", "sora", "tilt"]) S[q] = m[q]; S.Lc = m.Lc.slice(); kaeru(m); chiisai[men.f] = yomu(men.f, "_s");
    const [a, b, c] = await Promise.all([chiisai[men.f], bg, env]); performance.mark("画が届いた"); while (!K.jun()) await koma(); performance.mark("描き手がそろった"); K.resize(); K.haikei(b, c, SH); await motsu(men); menKae(m.id, men, S); K.men = men; K.dentUp(0, 0, men.gw, men.gh); K.erabu(men); Y.t0 = performance.now(); hajimeTa = true; const M = men; requestAnimationFrame(t => { last = t - 16; mawari(t); }); utsuri = { k: "pin", p: 0, t: performance.now(), d: shizuka ? 1 : 620, f: p => { S.hazushi = 1 - p; } };
    bin.then(async x => { await koma(); K.teIre(x); await KU.junbi(); await HO.junbi(); }).catch(e => console.warn(e)); kuwashiku(M).catch(e => console.warn(e)).then(async () => { for (const x of MONO) { await hima(); const N = MEN[x.men]; if (!chiisai[N.f]) { chiisai[N.f] = yomu(N.f, "_s"); await chiisai[N.f].catch(() => { delete chiisai[N.f]; }); } } snd.prefetch(); });
  };
  return { akasu: () => HO.akasu(), hajime: id => hayaku(id).catch(e => { console.warn(e); if (e?.tsushin) throw e; location.replace("machi.html"); }), erabu, get mono() { return mono; }, get yami() { return yamiTo > .5; }, tojiru(on) { yamiTo = on ? 1 : 0; nemu = 0; }, oto(on) { snd.setOn(on); if (on) { narasu(); vibe.arm(); setTimeout(() => snd.tap(), 60); } return snd.on; }, get otoOn() { return snd.on; }, get otoOk() { return snd.ok; },
    katachi() { const m = men, u0 = S.u - 50, v0 = 43.75; let lo = 99, hi = -99; for (let j = 0; j <= 100; j += 2) for (let i = 0; i <= 100; i += 2) { const h = moto(m, u0 + i, v0 + j); lo = Math.min(lo, h); hi = Math.max(hi, h); } const d = Math.max(.5, hi - lo); return { id: mono.id, ...buildSTL((x, y) => (moto(m, u0 + x, v0 + y) - lo) / d, { depth: d }) }; },
    _: { K, S, Y, KU, HO, HI, model, vibe, snd, MEN, atari, noru, taka, kihon, get men() { return men; }, get hayasa() { return hayasa; }, get n() { return n; } } };
}
