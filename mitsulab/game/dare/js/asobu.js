/* © mitsulab. だれの世界？　目がさめたら、だれかになっている。動いて、止まって、触れて、自分がだれかを当てる */
import { SEKAI } from './sekai.js?v=0101u';
import { ME, mushi } from './ba.js?v=0101q';
import * as oto from './oto.js?v=0101q';
setTimeout(oto.junbi, 0);   // 音の用意は 0.2秒ほど画を止めるので、読みこみを待つ間に済ませる
const P = new URLSearchParams(location.search), $ = i => document.getElementById(i), cv = $('sekai'), koe = $('koe'), fuda = $('fuda');
let mawari0 = 0; try { mawari0 = Math.max(0, (+localStorage.getItem('dare') || 1) - 1); } catch {} if (location.hostname === '127.0.0.1' && P.has('mawari')) mawari0 = +P.get('mawari'); /* これまでに、三問を終えた回数 */
let s0 = +(P.get('seed') || Date.now() % 1e9);
const ran = () => { s0 = (Math.imul(s0, 1664525) + 1013904223) >>> 0; return s0 / 4294967296; };
const maze = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(ran() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const nap = ms => new Promise(r => setTimeout(r, ms)), cl = (x, a, b) => Math.min(b, Math.max(a, x)), yawa = t => t * t * (3 - 2 * t);
/* 五人。wa＝わかった時の一言、chi＝ちがった時に、自分の世界を見せて言う一言 */
const KO = {
  kero: { k: 'kaeru', na: 'ケロ', yo: 'カエル', wa: '止まると、景色は消えちゃう。', chi: '止まると、消える。' },
  kou: { k: 'koumori', na: 'コウ', yo: 'コウモリ', wa: '声の返った所だけ、形になる。', chi: '声を出すと、近い所から。' },
  kun: { k: 'inu', na: 'クン', yo: 'いぬ', wa: '通った人の匂いが、まだいる。', chi: '目より、鼻。' },
  ame: { k: 'ame', na: 'アメ', yo: '雨の子', wa: 'しずくは、低いほうを知ってる。', chi: 'しずくは、低いほうへ。' },
  hito: { k: 'hito', na: 'ひと', yo: 'ひと', wa: 'これが、ふつうだと思ってた。', chi: '見ている所だけ、くっきり。' },
};
const G = { ba: 'nemu', ima: null, narabi: [], junban: [], jun: [], ban: 0, te: 0, chigai: 0, seiseki: [], kai: 0, mawari: mawari0, log: [], atta: new Set, nai: new Set };
const S = SEKAI, sp = () => S.sp ?? innerWidth <= 840, toki = () => performance.now() / 1000;

/* ── 体の見せ方 ── */
/* 答えの札。画面の下に、いつも三つ、動かない。体は画に、押す所と名前は札（#fuda）に。景色の側は、触れて確かめるだけの所 */
const FU = () => { const t = fuda.children[0], l = t.querySelector('i').getBoundingClientRect().top; return { l: l || innerHeight - 46, h: sp() ? 104 : 124 }; };
const oku3 = (m, i, n) => { const F = S.Fk(), { l, h } = FU(), z = ME * F[2] / (l - F[1]), s = h / (25 * .0126) / F[2] * z; return { n: m, k: KO[m].k, x: (((i + .5) / n) * innerWidth - F[0]) / F[2] * z, x0: i, z, yaw: 0, s, fu: 0, us: usui(m), fd: [i, n], s1: s }; };
/* 画面の大きさが変わったら（回転・番地の欄の出入り）、札の子を、いまの大きさで置きなおす。跳ねた高さや大きさは、そのまま */
let ookisa = '';
const sueru = () => { if (S.W !== innerWidth || S.H !== innerHeight) { S.oki(); mukeru(); } const k = [innerWidth, innerHeight, S.PW0, fuda.hidden ? 0 : FU().l].join(); if (k === ookisa) return; ookisa = k; for (const m of S.kobito) if (m.mae) { const o = MAE(m.n); m.z = o.z; m.s = o.s; } else if (m.kai) { const o = kaiOki(m.kai); m.x = o.x; m.z = o.z; m.s = o.s; } else if (m.fd) { const o = oku3(m.n, ...m.fd), b = m.s / m.s1; m.x = o.x; m.z = o.z; m.s1 = o.s; m.s = o.s * b; } };
const usui = m => G.nai.has(m) ? .66 : G.ba === 'owari' ? 0 : .58 * (1 - (K.ake ? cl((toki() - K.t) / .5, 0, 1) : 0));
const tatsu = () => G.narabi.map((m, i) => oku3(m, i, G.narabi.length));
/* 札の名前と、押せる所。L＝名前の並び（null なら、しまう） */
const fudaru = L => { fuda.hidden = !L; if (!L) return; [...fuda.children].forEach((b, i) => { b.hidden = !L[i]; if (!L[i]) return; b.n = L[i]; b.lastChild.textContent = KO[L[i]].yo; b.className = G.nai.has(L[i]) ? 'usu' : ''; }); fuda.className = (shiroi() ? 'shiro ' : '') + (G.ba === 'owari' ? 'owari' : K.ake ? '' : 'mada'); };
const shiroi = () => G.ima === 'hito' && S.iro > .5;
/* ことば。at() は、いつも今の場所を返す。画面の大きさが変わっても、毎コマ置きなおすので、はみ出さない */
const koeru = (m, at, h = 22, c = 'ko') => { const p = document.createElement('p'); p.className = c + (shiroi() ? ' shiro' : ''); p.textContent = m; p.at = at; p.style.setProperty('--h', h + 'px'); koe.append(p); oku(p); /* 前の言葉が消えきってから、つぎを出す */ const ma = kieru - performance.now(); ma > 0 ? setTimeout(() => p.classList.add('on'), ma) : requestAnimationFrame(() => p.classList.add('on')); return p; };
const oku = p => { const [x, y] = p.at(), w = p.offsetWidth, X = cl(x, w / 2 + 12, Math.max(w / 2 + 12, innerWidth - w / 2 - 12)); p.style.transform = `translate(${(X - w / 2).toFixed(1)}px,${(y - p.offsetHeight).toFixed(1)}px)`; p.style.setProperty('--dx', (x - X).toFixed(1) + 'px'); };
const mannaka = y => () => [innerWidth / 2, innerHeight * y];
let kieru = 0; const kesu = () => { if (koe.children.length) kieru = performance.now() + 260; for (const p of [...koe.children]) { p.classList.remove('on'); setTimeout(() => p.remove(), 260); } };
const atama = k => { const F = S.Fk(), h = S.kb.K[k.k].hi * .0126 * (k.s || 1); return [F[0] + k.x / k.z * F[2], F[1] + (ME - (k.y || 0) - h) / k.z * F[2]]; };
const ugoku = (ms, f) => new Promise(r => { const t0 = performance.now(), g = () => { const t = cl((performance.now() - t0) / ms, 0, 1); f(t); S.dirty = 1; t < 1 ? requestAnimationFrame(g) : r(); }; g(); });
const mabuta = (a, b, ms) => (document.documentElement.classList.add('hirai'), 0) || ugoku(ms, t => { S.mabuta = a + (b - a) * yawa(t); });

/* ── 自分の体（目の場所・歩く・声） ── */
const J = { x: 0, z: 0, ho: 0, ashi: 0, na: 0, osu: null, koe: [-99, -99], tsuyosa: 1, hayai: 0, modori: false, iki: -99, matsu: 0, jidou: 0, yobi: 0, shizu: 0 };
/* ひらく所。はじめは紙の中に、小さな のぞき穴が息をしている。触れると、そこから世界がひらく */
const MARU = () => sp() || innerHeight < 500 && innerWidth > innerHeight ? .55 : .48; /* 横にしたスマホでは、問いと案内が重ならないように */ const K = { x: 0, y: 0, t: 0, ake: 0, hj: 0, r0: 40 }; let mita = null; /* 見分ける所 */
/* K.hj：開いてすぐの三秒。-1＝その子の世界を待つ、0より大きい＝始まった時刻。画面ぜんぶが、その子の目で、ひとりでに二、三歩すすむ。止まると、見えていた物がうすれながら、丸へ すぼむ */
const MIRU = 1.55, SUBO = .85;
const hirakaku = () => { const W = innerWidth, H = innerHeight; if (!K.ake) { const u = cl((toki() - K.t) / .7, 0, 1), q = Math.min(W, H * .62); if (K.hj) { const e = K.hj < 0 ? 0 : (toki() - K.hj - MIRU) / SUBO; if (e <= 0) { S.hirakiG = null; return; } if (e < 1) { const R = Math.hypot(W, H) * .62; S.hirakiG = [W / 2, H * MARU(), R + (q * .255 - R) * (1 - (1 - e) ** 2.4), 24]; return; } K.hj = 0; K.t = toki() - .7; if (G.ima === 'kero') J.x = J.z = 0; /* 何も見えていない間に、はじめの所へ */ maruKoe(); } S.hirakiG = [W / 2, H * MARU(), q * (.255 + .05 * Math.sin((toki() - K.t - .7) * 2.4)) * yawa(cl((toki() - K.t) / .7, 0, 1)), 24]; return; } const u = cl((toki() - K.t) / .8, 0, 1), R = Math.hypot(Math.max(K.x, W - K.x), Math.max(K.y, H - K.y)) + 90; S.hirakiG = u >= 1 ? null : [K.x, K.y, K.r0 + (R - K.r0) * (1 - (1 - u) ** 2.2), 46]; };
const hiraku = (x, y) => { if (K.ake) return; K.r0 = K.hj ? S.hirakiG ? Math.max(40, S.hirakiG[2]) : Math.hypot(innerWidth, innerHeight) + 90 : Math.max(40, (S.hirakiG?.[2] || 0) * 1.7); K.hj = 0; K.ake = 1; K.x = x; K.y = y; K.t = toki() - .05; fuda.classList.remove('mada'); };
/* 三回目の三問から：世界は、指のまわりだけにひらく。のぞく所を、自分で動かして さがす。答えると、いつものように ぜんぶひらく */
const ANA = { on: 0, x: 0, y: 0, r: 0 }, anaKa = () => G.mawari > 1 && (G.kai || G.ban) && K.ake && (G.ba === 'sagasu' || G.ba === 'modoru');
const nozoku = dt => { if (anaKa()) { const o = J.osu, k = 1 - Math.exp(-dt / .07), q = Math.min(innerWidth, innerHeight * .62) * .46; if (!ANA.on) { ANA.on = 1; if (G.ba === 'sagasu') Object.assign(ANA, { x: K.x, y: K.y, r: K.r0 }); } if (o) { ANA.x += (o.x - ANA.x) * k; ANA.y += (o.y - ANA.y) * k; } ANA.r += (q - ANA.r) * (1 - Math.exp(-dt / .16)); S.hirakiG = [ANA.x, ANA.y, ANA.r * (1 + .03 * Math.sin(toki() * 2.4)), 30]; } else if (ANA.on) { ANA.on = 0; if (K.ake && K.t) Object.assign(K, { x: ANA.x, y: ANA.y, r0: ANA.r, t: toki() }); } };
const HAYASA = .50, OKU = () => sp() ? 3.7 : 2.4;
const koedasu = (t, w = 1) => { J.tsuyosa = w; J.koe = [t, J.koe[0]]; };
let mae = 0;
const kizami = n => {
  requestAnimationFrame(kizami); const t = n / 1000, dt = cl(t - mae, 0, .05); mae = t; if (!S.ba) return;
  const aruku = (toki() < J.jidou || J.osu) && G.ba === 'sagasu' && !J.modori;
  J.hayai += ((aruku ? 1 : 0) - J.hayai) * (1 - Math.exp(-dt / .10));
  if (J.hayai > .01) {
    const F = S.Fk(), r = J.osu ? cl((J.osu.x - F[0]) / F[2], -.5, .5) : 0;
    J.x = cl(J.x + r * HAYASA * J.hayai * dt, -.75, .75); J.z += HAYASA * J.hayai * dt; J.ho += dt * J.hayai * 1.35;
    /* 二歩ごとに、声・鼻 */
    const as = Math.floor(J.ho / 2); if (as !== J.ashi) { J.ashi = as; if (aruku && toki() > J.shizu) koedasu(toki(), G.ima === 'kun' ? 2.4 : 1); }
    if (J.z > OKU() && !J.modori) modoru();
  }
  J.na = Math.max(J.hayai, J.na * Math.exp(-dt / .55)); if (J.na < .012) J.na = 0;
  if (K.hj < 0 && !J.mada && G.ba === 'sagasu' && S.mabuta > .05) { K.hj = toki(); J.jidou = K.hj + MIRU - .25; J.matsu = K.hj + MIRU + SUBO + .9; if (G.ima === 'kun') koedasu(toki(), 2.4); }
  /* コウ：世界がひらききった時に、ひとりでに一声。輪が木に届くまで、次の声を出さない */
  if (J.yobi && toki() > J.yobi) { J.yobi = 0; koedasu(toki(), 1.3); S.furu = [S.Fk()[0], S.Fk()[1] + innerHeight * .10, toki()]; }
  /* 何もしないでいると、息をつく。世界が、小さく応える */
  if (J.matsu && toki() > J.matsu && G.ba === 'sagasu') { J.iki = toki(); koedasu(toki(), G.ima === 'kun' ? K.ake ? 1.9 : 1.2 : K.ake ? .6 : 1); /* クンは、立ち止まっても嗅ぎつづける。うすれるが、消えない */ if (G.ima === 'ame') sizuku(); J.matsu = toki() + (G.ima === 'kun' ? 2.1 : 2.7); }
  const ik = (toki() - J.iki) / 2.6, i2 = ik > 0 && ik < 1 ? Math.sin(ik * Math.PI) ** 2 : 0;
  S.me_ = [J.x + Math.sin(J.ho * Math.PI) * .014 * J.hayai, Math.abs(Math.sin(J.ho * Math.PI)) * .034 * J.hayai + i2 * .02, J.z + i2 * .10];
  S.ba.ak = [Math.max(cl(J.na * 1.15, 0, 1), i2 * (K.ake ? .55 : .95)), Math.max(0, toki() - J.koe[0]), Math.max(0, toki() - J.koe[1]), J.tsuyosa];
  /* 人の目：触れている所を見る。何もしない時は、目がゆっくりさまよう */
  if (G.ima === 'hito' && (G.ba === 'sagasu' || G.miseru)) { const o = J.osu, tt = toki(), [u, v] = o ? S.uv(o.x, o.y) : [.5 + (sp() ? .13 : .2) * Math.sin(tt * .8), .5 + .06 * Math.sin(tt * 1.3)], k = 1 - Math.exp(-dt / (o ? .035 : .5)); S.gz[0] += (u - S.gz[0]) * k; S.gz[1] += (v - S.gz[1]) * k; }
  S.gz[2] = G.ima === 'hito' ? G.yomu ? 1.9 : G.ba === 'owari' ? 1.6 : G.ba === 'atari' && !G.miseru ? 1.5 : 2.5 : 0; S.dirty = 1; S.dB = 1; for (const p of koe.children) oku(p);
  nozoku(dt); if (!ANA.on) hirakaku(); if (S.hirakiG || mita) S.dirty = 1; const l = mita?.(), pu = .62 + .38 * Math.sin(toki() * 4.2); S.hikariG = l ? [l[0], l[1], l[2] * (1 + .10 * Math.sin(toki() * 4.2)), l[3] * pu] : null; otosu(t);
  sueru(); if (G.ba === 'sagasu') for (const k of S.kobito) k.us = usui(k.n);
};
/* 道の先まで来たら、ひとつ まばたきをして、はじめの所へ */
const modoru = async () => { J.modori = true; const b = G.ima; await mabuta(1, 0, 110); J.x = 0; J.z = 0; if (G.ima === b && G.ba === 'sagasu') await mabuta(0, 1, 170); J.modori = false; };
/* 歩いた目で見た点 → 場の点（js/ba.js の aruku と同じ計算） */
const modosuTen = (u, v) => {
  const c = S.ba.cam, [cx, cy, cz] = S.me_; if (Math.hypot(cx, cz) < 1e-3) return [u, v]; S.ba.tame();
  const { w, h, dt } = S.ba, M = dt[2], rx = (u - c.hx) * c.as / c.f, ry = (c.hy - v) / c.f, te = ry < -.004 ? (ME + cy) / -ry : 260, k = (te / .9) ** (1 / 60);
  const ut = n => { const p = [cx + rx * n, cy + ry * n, cz + n]; return [c.hx + p[0] / p[2] * c.f / c.as, c.hy - p[1] / p[2] * c.f, p[2]]; };
  for (let i = 0, t = .9; i < 60; i++) { t = Math.min(t * k, te); const [a, b, z] = ut(t), g = 2 * 2 ** (M[(Math.floor(cl(b, 0, .9999) * h) * w + Math.floor(cl(a, 0, .9999) * w)) * 4 + 1] / 255 * 8.2288); if (g < z && t < te * .93) return [a, b]; }
  return ut(te);
};
/* しずくが落ちてきて、低いほうへ流れる（アメ） */
let ochi = null;
const sizuku = (x, y) => { if (x === undefined) [x, y] = S.gamen(G.ba === 'sagasu' ? [(ran() - .6) * (sp() ? .6 : 1.8), 0, 5.6 + ran()] : [G.ba === 'atari' ? (S.kobito.find(k => k.n === 'ame')?.x ?? .5) - (sp() ? .19 : .28) : sp() ? .55 : .85, 0, 4.1]); ochi = { x, y, t: toki(), h: G.ba === 'sagasu' ? Math.max(innerHeight * .30, 150) : Math.max(40, y - JI() - 70) }; };
const otosu = () => { if (!ochi) { if (shi.style.opacity !== '0') shi.style.opacity = '0'; return; } const u = (toki() - ochi.t) / .30, y = ochi.y - ochi.h * (1 - Math.min(1, u) ** 1.6); shi.style.opacity = u < 1 ? '1' : '0'; shi.style.color = S.iro > .5 ? '#0c7f7c' : '#35302c'; shi.style.transform = `translate(${ochi.x}px,${y}px)`; if (u >= 1) { const { x, y } = ochi; ochi = null; if (G.ima === 'ame') { const [u, v] = modosuTen(...S.uv(x, y)); S.sawari(S.ba.koko(cl(u, 0, .999), cl(v, 0, .999))); } } };
const shi = $('shizuku');
/* 触れる。そこから世界がひらいて、体が、すこしだけ前へ進む */
const sawaru = (x, y) => { if (J.mada) { oto.aku(); S.furu = [x, y, toki()]; J.machi = [x, y]; return; } const hj = !K.ake; hj ? oto.aku() : oto.sawaru(); hiraku(x, y); J.jidou = toki() + 2.2; J.matsu = J.jidou + 1.6; if (hj && G.ima === 'kou') { J.yobi = toki() + .55; J.shizu = J.yobi + 1.7; J.matsu = J.shizu + .6; } else koedasu(toki(), G.ima === 'kun' ? 2.4 : 1); if (G.ima === 'kou' || hj) S.furu = [x, y, toki()]; /* はじめの一度は、だれの世界でも、触れたとたんに輪 */ if (G.ima === 'ame') { const hy = S.Fk()[1]; sizuku(x, Math.max(y, hy + innerHeight * .12)); return; } const [u, v] = modosuTen(...S.uv(x, y)), b = S.ba.koko(cl(u, 0, .999), cl(v, 0, .999)); S.fu = b; if (G.ima !== 'kero') S.hikaru(); S.sawari(b); };
/* 見分ける所：ケロ＝動く虫、コウ＝声の返った木、クン＝足あと、アメ＝しずくの行き先、ひと＝見ている所 */
let KE = 0;
const MITA = {
  kero: () => { const L = [0, 1, 2].map(i => S.gamen(mushi(i, S.ba.T))), b = L.map(p => Math.abs(p[0] / innerWidth - .5)); if (!(b[KE] < .46)) KE = b.indexOf(Math.min(...b)); return [...L[KE], 46, b[KE] < .5 ? 1 : 0]; },
  kou: () => [innerWidth * (sp() ? .84 : .915), innerHeight * (sp() ? .25 : .42), sp() ? 54 : 74, cl((toki() - J.koe[0] - (sp() ? .8 : .4)) * 4, 0, 1)],
  kun: () => [...S.gamen([.79, 0, 6.2]), 36, -1],
  ame: () => { const a = S.S.find(s => s.n === 'ame').ku, [f, as, hy] = sp() ? [.98, .5, .508] : [1.0625, 1.6, .515]; if (a[15] < 0) return null; const e = cl((performance.now() - S.fkT) / 1000 - .9, 0, 1); return [cl(S.ox + S.zx + (.502 + a[14] / a[15] * f / as) * S.PW, 40, innerWidth - 40), S.oy + S.zu + (hy + 1.62 / a[15] * f) * S.PH, 62, -e]; },
  hito: () => [S.ox + S.zx + S.gz[0] * S.PW, S.oy + S.zu + S.gz[1] * S.PH, 78, .8],
};

/* ── 進み方 ── */
/* 手がかりの濃さ。明るい外のスマホでも読めるように、紙との差を倍に */
const KOI = { kun: [innerWidth <= 840 ? 2 : 1.6, .94], kou: [2, .94] };
/* クンは、鼻を地面へ向けている。匂いのない空を画の上へ よせて、匂いのある地面を大きく。ほかの子は、いつもの向き */
let muki_ = ''; const KATA = n => n !== 'kun' ? 1 : innerWidth > 840 ? 1.3 : innerHeight > innerWidth ? 1.48 : 1;
S.hiroge = (W, H, as) => Math.max(H, W / as) * KATA(G.ima); S.Fk = function () { const c = this.ba.cam, W = this.W, H = this.H, P = Math.max(H, W / c.as); return [W / 2 + (c.hx - .5) * P * c.as, H / 2 + (c.hy - .5) * P, c.f * P]; }; /* こびっとの大きさと立つ所は、どの世界でも同じ */
const mukeru = () => { const k = [G.ima === 'kun', innerWidth, innerHeight].join(); if (k === muki_ || !S.ba) return; const kae = muki_ || G.ima === 'kun'; muki_ = k; if (kae) S.oki(); S.zu = S.zuM = G.ima === 'kun' ? cl(innerHeight * .27 - (innerHeight / 2 + (S.ba.cam.hy - .5) * S.PH0), (innerHeight - S.PH0) / 2, 0) : 0; S.dirty = S.dB = 1; };
const hajimaru = async n => {
  G.ima = n; mukeru(); J.x = J.z = J.na = J.hayai = 0; J.koe = [-99, -99]; J.osu = null; J.matsu = 0; J.iki = -99; S.gz = [.5, sp() ? .52 : .55, 1.5, 0]; S.iro = 0; S.koi = KOI[n] || [1, 1]; ochi = null; mita = null; G.miseru = 0;
  /* はじめの一人の世界は、まぶたが開いたあとで届くことがある。届いたら、のぞき穴の中に、ゆっくり現れる */
  if (!S.dekiagari) { J.mada = 1; S.koi = [0, .94]; S.dekita.then(async () => { S.dekiagari = 1; await hajimaru2(n); J.mada = 0; const k = KOI[n] || [1, 1]; if (S.gl) ugoku(K.hj ? 320 : 700, t => { S.koi = [k[0] * yawa(t), .94 + (k[1] - .94) * yawa(t)]; }); else S.koi = k; const o = J.machi; J.machi = null; if (o) { sawaru(...o); mochi(); } window.YOI = performance.now(); }); return; }
  await hajimaru2(n);
};
const hajimaru2 = async n => {
  const s = await S.sonaeru(n); if (n === 'ame') s.ku.fill(-99); S.umu(n, null); await nap(40); S.nami = -1;
};
/* 問いは、答えるまで上に小さく残る。はじめの一枚だけ「わたしは、だれ？」 */
const UE = () => [innerWidth / 2, sp() ? 92 : 96];
/* 影つきの字は、はじめて画に出す時に 少し止まる。触れたあとに出す問いは、手の空いている間に、見えないまま 先に描いておく */
let tsugiTou = null; const touSonae = () => { if (G.ba !== 'sagasu' || K.ake || tsugiTou) return; const p = tsugiTou = document.createElement('p'); p.className = 'toi mae' + (shiroi() ? ' shiro' : ''); p.setAttribute('aria-hidden', 'true'); p.textContent = 'この世界の持ち主は？'; p.at = UE; p.style.setProperty('--h', '0px'); koe.append(p); oku(p); };
const tou = () => { const hj = !G.kai && !G.ban && !K.ake, s = tsugiTou; if (!hj && s) { tsugiTou = null; if (s.isConnected && !G.ban && s.classList.contains('shiro') === !!shiroi()) { s.classList.remove('mae'); s.removeAttribute('aria-hidden'); s.classList.add('on'); return; } s.remove(); } koeru(hj ? 'わたしは、だれ？' : ['この世界の持ち主は？', 'つぎの世界の持ち主は？', 'さいごの世界の持ち主は？'][G.ban] || 'この世界の持ち主は？', UE, 0, 'toi' + (hj ? ' hj' : '')); if (hj && !K.hj) maruKoe(); };
const maruKoe = () => { if (G.ba === 'sagasu' && !K.ake) koeru('丸に、ふれてみて。', () => [innerWidth / 2, innerHeight * MARU() - Math.min(innerWidth, innerHeight * .62) * .335], 0, 'nashi hj'); setTimeout(touSonae, 400); };
const mochi = () => { const L = koe.querySelectorAll('.hj'); if (!L.length) return; for (const p of L) { p.classList.remove('on', 'hj'); p.setAttribute('aria-hidden', 'true'); } /* ここで取りのぞくと 画が止まる。見えないまま置いて、答えた時に まとめて片づける */ setTimeout(() => { if (G.ba === 'sagasu') tou(); }, 260); };
const okiru = async () => {
  const n = G.junban[G.ban]; G.ba = 'nemu'; G.te = 0; G.chigai = 0; G.narabi = narabe(n); G.nai.clear(); S.kobito = []; await hajimaru(n); K.ake = 0; K.hj = !G.kai && !G.ban && S.gl && !matchMedia('(prefers-reduced-motion: reduce)').matches ? -1 : 0; K.t = toki() + .45;
  G.ba = 'sagasu'; fudaru(G.narabi); S.kobito = tatsu(); G.log.push(['okita', n]);
  tou();
  const hm = window.HAYA ? 1 : .72; /* はじめの一度は、少し速く */ await mabuta(0, .34, 240 * hm); await mabuta(.34, .16, 140 * hm); await mabuta(.16, 1, 380 * hm); if (G.ban === G.junban.indexOf(n) && G.ba === 'sagasu' && !G.te && !K.hj) J.matsu = toki() + .25;
};
/* 候補は、いつも三人。一問目は、世界の違いが大きい三人から */
const narabe = n => { const L = !G.kai && !G.ban ? ['kero', 'kun', 'kou'] : [n, ...maze(Object.keys(KO).filter(m => m !== n))].slice(0, 3); if (!L.includes(n)) L[2] = n; return G.jun.filter(m => L.includes(m)); };
/* 待つ。触れたら、すぐ次へ（ms が 0 なら、触れるまで待つ） */
const matsu = (ms, min = 200) => new Promise(r => { const t0 = toki(); let i = ms && setTimeout(owaru, ms); function owaru() { clearTimeout(i); G.tsugi = null; r(); } G.tsugi = () => { const n = min - (toki() - t0) * 1000; if (n <= 0) owaru(); else { clearTimeout(i); i = setTimeout(owaru, n); } }; });
/* 押された子が、その場で、真上に跳ねる。ほかの子は動かない */
const haneru = async (n, saru) => { const m = S.kobito.find(k => k.n === n), s0 = m.s, jx = J.x, jz = J.z; await ugoku(380, t => { const q = yawa(t); m.y = Math.sin(Math.min(1, t + .10) * Math.PI) * .20; m.s = s0 * (1 + (s0 > 2.2 ? .06 : .16) * q); if (saru) { J.x = jx * (1 - q); J.z = jz * (1 - q); } }); m.y = 0; return m; };
/* 足もとが soko（画面の y）より下に出るほど低い画面では、大きさはそのまま、奥へ下げる */
const ageru = (o, soko) => { const F = S.Fk(), z = ME * F[2] / Math.max(20, soko - F[1]); return z > o.z ? { ...o, x: o.x * z / o.z, s: o.s * z / o.z, z } : o; };
/* 横にしたスマホなど、背の低い横長 */
const hikui = () => innerHeight < 500 && innerWidth > innerHeight;
/* 頭の上の言葉（二、三行）の場所が無い時は、体を少し小さく */
const chijimu = o => { if (!hikui()) return o; const F = S.Fk(), hi = S.kb.K?.[o.k]?.hi; if (!hi) return o; const s = (F[1] + ME / o.z * F[2] - 142) * o.z / F[2] / (hi * .0126); return s < o.s ? { ...o, s } : o; };
const MAE = n => chijimu(ageru({ n, k: KO[n].k, x: 0, x0: 0, z: sp() ? 3.75 : 4.2, s: sp() ? 2.7 : 2.9, yaw: 0, fu: 0, mae: 1 }, innerHeight - 74));
/* 頭の上の言葉。虫・小枝・しずくの来ない高さに置いて、線を頭までのばす */
const JI = () => innerHeight * .695, kataru = (m, t) => { const at = () => { const [x, y] = atama(m), Y = Math.min(y - 30, m.n === 'kero' ? innerHeight * .64 : JI()); p?.style.setProperty('--h', Math.max(12, y - Y - 11).toFixed(0) + 'px'); p?.classList.toggle('nashi', hitori || x < 8 || x > innerWidth - 8 || !S.kobito.includes(m)); return [x, Y]; }; let p = null; const hitori = !m.fd || m.n === 'kero'; p = koeru(t, at); return p; };
const atama2 = (m, d = 30) => () => { const [x, y] = atama(m); return [x, y - d]; };
/* その子の世界が、もう一度応える。待っている時は、その子が、小さく跳ねる */
let naru = 0; /* その子の音は、一つの場面で三回まで */
const kotaeru = (n, m) => { if (naru++ < 3) oto.ko(n); koedasu(toki(), n === 'kun' ? 2.4 : 1); if (n === 'kero') J.na = 1.2; if (n === 'ame') sizuku(); if (m) ugoku(300, t => { m.y = Math.sin(t * Math.PI) * .07; }); };
/* 当たると、みんなが喜ぶ。当てた子は高く、ほかの子は、すこしおくれて低く */
const yorokobu = n => S.kobito.forEach((m, i) => { const h = m.n === n ? .13 : .075, o = m.n === n ? 0 : .10 + i * .05; ugoku(1050, t => { const u = cl((t - o) / (1 - o), 0, 1); m.y = Math.abs(Math.sin(u * Math.PI * 2)) * h * (1 - u * .35); }).then(() => { m.y = 0; }); });
const atari = async (n, jibun) => {
  naru = 1; oto.atari(jibun ? 0 : G.chigai ? 1 : 1 + G.seiseki.filter(r => r.ok).length); setTimeout(() => { if (G.ba === 'atari' && G.ima === n) oto.ko(n); }, 750); G.ba = 'atari'; J.osu = null; J.yobi = 0; kesu(); G.atta.add(n); G.seiseki.push({ n, te: G.te, ok: !jibun }); G.log.push([jibun ? 'make' : 'atari', n, G.te]);
  if (n === 'kou' || n === 'kun') koedasu(toki(), n === 'kun' ? 1.6 : 1); if (n === 'kero') J.na = 1; if (n === 'ame') sizuku(); const a0 = S.kobito.find(k => k.n === n), F0 = S.Fk(); hiraku(F0[0] + a0.x / a0.z * F0[2], F0[1] + ME / a0.z * F0[2]);
  S.iro = .01; ugoku(1100, t => { S.iro = Math.max(.01, t); }); let m = await haneru(n, 1); if (jibun) await nap(120); else yorokobu(n);
  if (n === 'hito') { S.iro = Math.max(S.iro, .6); fuda.classList.add('shiro'); } kataru(m, (jibun ? `ほんとうは、${KO[n].yo}だった。\n` : `あたり！　わたしは、${KO[n].na}。\n`) + KO[n].wa);
  if (jibun) { G.miseru = 1; mita = MITA[n]; }
  const kow = setInterval(() => kotaeru(n, jibun && m), n === 'ame' ? 3600 : 2200);
  await matsu(jibun ? 5200 : 3600, 500); clearInterval(kow); mita = null; kesu();
  await mabuta(1, 0, 200); G.ban++; G.ban < G.junban.length ? okiru() : owari();
};
/* ちがった：押した子が前へ出て、首をふる。つづけて、その子の世界を、その子の名前といっしょに見せる。二度ちがうと、自分がだれだったかが明かされる */
const chigau = async n => {
  naru = 0; oto.chigau(); G.ba = 'nozoku'; J.osu = null; J.yobi = 0; G.chigai++; kesu(); G.log.push(['chigau', n]); const ho = G.ima, hx = J.x, hz = J.z, mr = G.chigai >= 2;
  let m = await haneru(n), yo = S.sonaeru(n); kataru(m, 'わたしじゃ、ない。'); await ugoku(620, t => { m.yaw = Math.sin(t * Math.PI * 4) * .62 * (1 - t * .5); }); m.yaw = 0; await matsu(420, 60);
  kesu(); await Promise.all([mabuta(1, 0, 120), yo, nap(200)]); await hajimaru(n); S.iro = 1; S.kobito = [m = MAE(n)]; fudaru(null); K.ake = 1; K.t = 0; G.miseru = 1; mita = MITA[n]; kotaeru(n); const kow = setInterval(() => kotaeru(n, m), n === 'ame' ? 3600 : 2200);
  kataru(m, `これが、${KO[n].yo}の世界。\n${KO[n].chi}`); /* 少し見せたら、ひとりでに問いへ。触れたら、すぐ */ await mabuta(0, 1, 170); await matsu(n === 'kou' ? 3800 : 3300, 250); clearInterval(kow);
  kesu(); await mabuta(1, 0, 130); G.nai.add(n); await hajimaru(ho); J.x = hx; J.z = hz; if (!G.te && !mr) { K.ake = 0; K.t = toki(); } if (mr) S.kobito = [MAE(ho)]; else { G.ba = 'modoru'; fudaru(G.narabi); S.kobito = tatsu(); } koedasu(toki(), ho === 'kun' ? 2.4 : 1); if (ho === 'kero') J.na = 1;
  if (!mr) tou(); await mabuta(0, 1, 180); if (mr) atari(ho, true); else { G.ba = 'sagasu'; J.matsu = toki() + (G.te ? 1.6 : .2); }
};
/* おわり：会った三人が、参道にならぶ（押す物ではない）。下の二つの札は、いま見ていない所にいる二人。押すと、その子の入った、つぎの三問へ */
const kaiOki = ([i, n]) => { if (hikui()) { const F = S.Fk(), z = ME * F[2] / (FU().l - F[1]); return { x: (innerWidth / 2 + (i - (n - 1) / 2) * 88 - F[0]) / F[2] * z, z, s: 66 / (25 * .0126) / F[2] * z }; } return ageru({ x: (i - (n - 1) / 2) * (sp() ? .95 : 1.6), z: sp() ? 7.8 : 9, s: sp() ? 2.1 : 2.4 }, FU().l - FU().h - 2); };
const narabu = () => { const L = G.seiseki; S.kobito = [...L.map((r, i) => ({ n: r.n, k: KO[r.n].k, x0: i, yaw: 0, fu: 0, kai: [i, L.length], ...kaiOki([i, L.length]) })), ...G.B.map((n, i) => oku3(n, i, 2))]; G.owari = S.kobito; };
const owari = async mou => {
  G.ba = 'owari'; if (!mou) { G.kai++; G.mawari++; try { localStorage.setItem('dare', 1 + G.mawari); } catch {} oto.owari(); } await hajimaru('hito'); if (G.ba !== 'owari') return; K.ake = 1; K.t = 0; S.iro = 1; S.gz[1] = .62; const L = G.seiseki; G.nai.clear(); if (!mou) G.B = G.jun.filter(n => !L.some(r => r.n === n)); fudaru(G.B); narabu();
  await mabuta(0, 1, 380); if (G.ba !== 'owari') return; /* ひらく間に札を押して、もう次へ行った */ koeru('いま見ていない所に、\nだれがいる？', mannaka(sp() ? .24 : .25), 0, 'toi oo'); L.forEach((r, i) => koeru(KO[r.n].yo, () => atama2(G.owari[i], 16)(), 10));
  koeru(G.atta.size === 5 ? '五人ぜんぶに、会えた。もう一度、三問へ' : 'この二人のいる、つぎの三問へ', () => [innerWidth / 2, hikui() ? FU().l + 40 : innerHeight < (sp() ? 760 : 820) ? FU().l - 14 : FU().l - FU().h * (sp() ? 1 : 1.0)] /* 背の低い画面では、下の二人のあいだに */, 0, 'nashi'); $('shita').hidden = false; hokae(); /* 会えた三人が、順に跳ねる。触れると世界を見せてくれる子たち */ if (!mou) L.forEach((x, i) => setTimeout(() => { if (G.ba === 'owari') ugoku(620, t => { G.owari[i].y = Math.abs(Math.sin(t * Math.PI * 2)) * .16 * (1 - t * .4); }).then(() => { G.owari[i].y = 0; }); }, 250 + i * 170)); if (!mou) G.log.push(['owari', L.filter(r => r.ok).length]);
};
/* 町を歩く子：さいごに会った（のぞいた）、町にもいる子 */
let saigo = null; const hokae = () => { const n = saigo || G.seiseki.map(r => r.n).filter(n => n !== 'hito').pop() || 'kou', a = $('machi'); a.href = '/x/09/?kobit=' + KO[n].k; a.textContent = KO[n].na + (innerWidth < 430 ? 'と町へ' : 'と町を歩く'); const z = $('zukan'); z.href = '/mitsulab/kobito/#' + KO[n].k; z.textContent = KO[n].na + 'の図鑑'; $('hoka').classList.add('de'); };
const miru = async n => {
  naru = 0; G.ba = 'miru'; if (n !== 'hito') saigo = n; $('hoka').classList.remove('de'); $('shita').hidden = true; const m0 = S.kobito.find(k => k.n === n); ugoku(260, t => { m0.y = Math.sin(t * Math.PI) * .16; }); kesu(); await S.sonaeru(n); await mabuta(1, 0, 160); await hajimaru(n); fudaru(null); S.iro = 1; const m = MAE(n); S.kobito = [m]; K.ake = 1; K.t = 0; G.miseru = 1; mita = MITA[n]; kotaeru(n);
  const kow = setInterval(() => kotaeru(n, m), n === 'ame' ? 3600 : 2200); kataru(m, `これが、${KO[n].yo}の世界。\n${KO[n].chi}`); await mabuta(0, 1, 170); await matsu(6000, 300); clearInterval(kow); kesu(); await mabuta(1, 0, 130); owari(true);
};
/* 初めて来た人の一問目は、ケロ（動くと景色が出て、止まると消える。いちばん はっきりしている）。二度目からは、どちらか */
const hatsu = () => { try { const k = localStorage.getItem('dare'); if (!k) localStorage.setItem('dare', '1'); return !k; } catch { return true; } };
/* 一問目は、いつもケロかクン（触れたとたん、ちがいが大きい）。アメは、さいごにだけ。前の回にいなかった二人は、必ず出る */
const kumu = () => { const B = G.B || [], ari = n => B.includes(n) ? 0 : 1, f0 = G.junban[0], f = f0 ? (f0 === 'kero' ? 'kun' : 'kero') : hatsu() ? 'kero' : maze(['kero', 'kun'])[0];
  if (!G.kai) G.junban = P.get('jun')?.split(',') || [f, 'kou', 'hito']; else { const L = maze(Object.keys(KO).filter(n => n !== f)).sort((a, b) => ari(a) - ari(b)).slice(0, 2); if (L[0] === 'ame') L.reverse(); G.junban = [f, ...L]; }
  G.jun = maze(Object.keys(KO)); G.ban = 0; G.seiseki = []; };

/* ── 指とマウス ── */
cv.addEventListener('pointerdown', e => {
  setTimeout(oto.hiraku, 50); /* 音の装置を起こす間、画を待たせない */ e.preventDefault(); if (G.tsugi) { G.tsugi(); return; } if (G.yomu) { yomuka(); return; } if (G.ba === 'owari' && S.mabuta === 1) { const k = S.sawaru(e.clientX, e.clientY); if (k && !k.fd) miru(k.n); return; } if (G.ba !== 'sagasu') return;
  try { cv.setPointerCapture(e.pointerId); } catch {} J.osu = { x: e.clientX, y: e.clientY, t: toki() }; G.te++; sawaru(e.clientX, e.clientY); if (!J.mada) mochi();
});
/* 札。押した子が、必ず答える。世界がひらく前なら、その子が跳ねて、世界がひらく */
const kotae = n => {
  oto.hiraku(); if (G.tsugi) { G.tsugi(); return; } if (G.ba === 'owari') { G.osita = n; mata(); return; } if (G.ba !== 'sagasu' || !G.narabi.includes(n)) return; G.osita = n; const m = S.kobito.find(k => k.n === n);
  if (!K.ake) { G.te++; ugoku(300, t => { m.y = Math.sin(t * Math.PI) * .10; }); sawaru(innerWidth / 2, innerHeight * MARU()); if (!J.mada) mochi(); return; }
  if (G.nai.has(n)) { if (m.iya) return; m.iya = 1; const p = koeru('わたしじゃ、ない。', atama2(m, 14), 0, 'nashi'); ugoku(620, t => { m.yaw = Math.sin(t * Math.PI * 4) * .62 * (1 - t * .5); }).then(() => { m.yaw = 0; m.iya = 0; p.classList.remove('on'); setTimeout(() => p.remove(), 260); }); return; }
  n === G.ima ? atari(n) : chigau(n);
};
cv.addEventListener('pointermove', e => { const o = J.osu; if (!o) return; o.x = e.clientX; o.y = e.clientY; if (G.ima === 'ame' && G.ba === 'sagasu' && toki() - (o.shi || o.t) > .8) { o.shi = toki(); J.matsu = toki() + 3; sizuku(o.x, Math.max(o.y, S.Fk()[1] + innerHeight * .12)); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, () => { J.osu = null; });
cv.addEventListener('pointerup', oto.hiraku); addEventListener('blur', () => { J.osu = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
const mata = async () => { if (G.ba !== 'owari') return; G.ba = 'nemu'; saigo = null; $('hoka').classList.remove('de'); $('shita').hidden = true; $('shutten').hidden = true; G.yomu = false; koe.hidden = false; kesu(); await mabuta(1, 0, 220); kumu(); okiru(); }; 
/* ボタンは、触れたとたんに効く（短いタップでも）。キーボードは click で */
const osu = (b, f) => { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }); b.addEventListener('click', e => { if (!e.detail) f(); }); };
for (const b of fuda.children) osu(b, () => kotae(b.n));
$('oto').addEventListener('click', () => { oto.hiraku(); const k = oto.kirikae(); $('oto').classList.toggle('nai', k); $('oto').setAttribute('aria-pressed', !k); });

fetch('names.json').then(r => r.json()).then(j => { document.title = j.na; cv.setAttribute('aria-label', j.na); }).catch(() => 0);
kumu(); S.tatsu = true; S.yoranai = true; S.sakini = true; window.G = G; window.J = J; G.owaru = owari; // 確かめの台本から使う
const yomuka = () => { const s = $('shutten'); s.hidden = !s.hidden; koe.hidden = !s.hidden; S.kobito = s.hidden ? G.owari : []; G.yomu = !s.hidden; fuda.hidden = G.yomu; $('hoka').classList.toggle('de', !G.yomu); S.gz[1] = s.hidden ? .62 : 2.4; }; osu($('de'), yomuka); /* 読み終えたら、どこに触れても、もどる */ $('shutten').addEventListener('click', yomuka);
/* 立体が使えない端末には、静かな画と一行 */
const nashi = () => { document.documentElement.className = 'nashi'; return new Promise(() => 0); };
S.shizuka = () => 0; const hj = S.hajime({ canvas: cv, nakama: Object.keys(KO), kobito: Object.keys(KO).map(n => ({ n, k: KO[n].k, x: 0, z: 4 })), osoku: true, hajime: G.junban[0] }); hj.catch(() => 0); if (!S.gl) await nashi(); S.dekita?.then(() => S.gl || nashi()); await hj; if (!S.gl) await nashi();
S.kobito = []; requestAnimationFrame(kizami); (async () => { while (G.ba !== 'sagasu' || J.mada) await nap(20); do await nap(60); while (S.ba.tame1()); })(); await okiru(); window.HAYA = performance.now();  setTimeout(oto.junbi, 300);
await S.dekita; while (J.mada) await nap(20);
for (const n of [...G.junban, ...Object.keys(KO)]) await S.sonaeru(n);
document.documentElement.classList.add('sorotta');
