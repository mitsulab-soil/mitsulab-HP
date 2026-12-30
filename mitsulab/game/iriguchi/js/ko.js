/* © mitsulab. 入口のゲームのこびっと。体と基本の動きは kobito.js（window.__KB）のまま、気持ちの出る身振りと、自分で動くことを足す */
const D2 = Math.PI / 180, TAU = Math.PI * 2, { sin, cos, abs, max, min, PI, hypot, atan2, random } = Math, cl = (x, a, b) => min(b, max(a, x)), ss = x => (x = cl(x, 0, 1), x * x * (3 - 2 * x)), hen = a => atan2(sin(a), cos(a));
export const ME = 1.542;                       // 目の高さ（写実の画と同じ）・体の大きさの倍率は tsukuru の bai
/* 頭のてっぺんの高さ（粒） */
export const SE = { aoi: 22, mimi: 23, megane: 22, kaze: 23, toki: 24, ame: 19, nae: 20, akari: 17, inu: 18, yuzu: 17, kaeru: 11, kame: 9, kinoko: 14, fumi: 22, katari: 20, hachi: 12, koumori: 17 };
/* 目の場所（粒）[横, 下, 手前の面] と、まぶたの色。まばたきに使う */
const ME_ = { aoi: [2, 15, 5], mimi: [2, 15, 5], megane: 0, kaze: [2, 15, 5], toki: [2, 15, 5], ame: [2, 10, 5], nae: [2, 10, 5], akari: [2, 8, 5], fumi: [2, 11, 5], katari: [2, 12, 5], inu: [2, 11, 8, '#c08046'], yuzu: [2, 10, 7, '#88837f'], kaeru: [3, 9, 4, '#70a146'], kame: [1, 6, 10, '#7e994c'], hachi: [2, 5, 6, '#e3bb60'], koumori: [2, 8, 3, '#c0a599'], kinoko: 0 };
export const TOBU = { hachi: 7, koumori: 6 };             // 羽のある子の、足もとの高さ（粒）
/* 身振り。r＝関節（前後・ひねり・横）。人の形・四つ足・羽の子で、それぞれ同じ気持ちに見える形 */
const F4 = (k, a) => { for (const n of ['legFL', 'legFR']) k.r(n, a); };
export const MI = {
  /* 見て、と指さす。t に合わせて、とんとんと強める */
  yubi(k, t) { const b = .5 + .5 * sin(t * TAU * 1.3); k.r('armR', -84 - 9 * b, 5); k.r('armL', -8, 16); k.r('head', -8, 0, 4 * b); k.r('legFR', -66 - 12 * b); k.r('tail', 0, 26 * sin(t * 9)); k.r('wingR', 0, 60 + 18 * b); k.r('wingL', 0, -14); return { uz: .5 * b, le: 4, k: 26 }; },
  /* おいでおいで */
  maneki(k, t) { const b = sin(t * TAU * 2.1), h = abs(sin(t * PI * 2.1)); k.r('armR', -128 + 30 * b, 10); k.r('armL', -30, 20); k.r('head', 4 * b, 8, 6 * b); F4(k, -30 - 26 * h); k.r('tail', 0, 34 * sin(t * 12)); k.r('wingR', 0, 90 + 34 * b); k.r('wingL', 0, -20); return { mz: k.kind === 'yotsu' ? 2.2 * h : 1.1 * h, k: 34 }; },
  /* おなかをかかえて笑う */
  warau(k, t) { const b = sin(t * TAU * 4.2), e = sin(t * TAU * .8); k.r('armL', -46, -30); k.r('armR', -46, 30); k.r('head', 14 + 7 * b, 0, 9 * e); k.r('wingL', 0, -22 - 14 * b); k.r('wingR', 0, 22 + 14 * b); k.r('tail', 0, 30 * b); return { uz: .55 * abs(b), le: 9 + 4 * b, mz: .3 * abs(b), k: 40 }; },
  /* わっ、とのけぞる */
  odoroki(k, t) { const u = t < .16 ? ss(t / .16) : 1 - .55 * ss((t - .5) / .6), j = max(0, sin(min(t / .34, 1) * PI)); k.r('armL', -30, 118 * u); k.r('armR', -30, -118 * u); k.r('head', -20 * u); k.r('legL', -10 * u, 0, -8 * u); k.r('legR', 10 * u, 0, 8 * u); F4(k, -44 * u); k.r('wingL', 0, -96 * u); k.r('wingR', 0, 96 * u); k.r('tail', -40 * u); return { mz: 4.6 * j, le: -11 * u, k: 46 }; },
  /* 手をたたく */
  hakushu(k, t) { const u = .5 + .5 * sin(t * TAU * 3.1), h = abs(sin(t * PI * 1.55)); k.r('armL', -88, -24 + 34 * u); k.r('armR', -88, 24 - 34 * u); k.r('head', -7, 0, 5 * sin(t * TAU * .8)); F4(k, -22 * u); k.r('wingL', 0, -30 - 50 * u); k.r('wingR', 0, 30 + 50 * u); k.r('tail', 0, 40 * sin(t * 13)); return { mz: 1.4 * h, k: 44 }; },
  /* 両手をひろげて、だきつく */
  dakko(k, t) { const u = ss(t / .3), e = sin(t * TAU * .9); k.r('armL', -84 * u, 24 * (1 - u) - 10); k.r('armR', -84 * u, -24 * (1 - u) + 10); k.r('head', 6, 0, 13 + 5 * e); F4(k, -50 * u); k.r('wingL', 0, -70); k.r('wingR', 0, 70); k.r('tail', 0, 36 * sin(t * 10)); return { le: 6, mr: k.kind === 'yotsu' ? -16 : 0, mz: k.kind === 'yotsu' ? 1.6 : .5 * abs(sin(t * PI * 1.8)), k: 26 }; },
  /* 高く手を合わせる */
  hai(k, t) { const u = ss(t / .22) * (1 - ss((t - .72) / .3)), j = max(0, sin(cl((t - .1) / .5, 0, 1) * PI)); k.r('armR', -152 * u, 0); k.r('armL', -20, 20); k.r('head', -10 * u); k.r('legL', -20 * j); k.r('legR', 24 * j); F4(k, -70 * u); k.r('wingR', 0, 110 * u); k.r('wingL', 0, -30 * u); k.r('tail', -20, 30 * sin(t * 9)); return { mz: 5 * j, k: 44 }; },
  unazuku(k, t) { const b = max(0, sin(t * TAU * 1.5)); k.r('head', 20 * b - 3); k.r('armL', -6, 6); k.r('armR', -6, -6); k.r('tail', 0, 20 * sin(t * 7)); return { uz: -.3 * b, k: 28 }; },
  /* きょろきょろ */
  kyoro(k, t) { const u = sin(t * 1.7), v = cl(u * 2.2, -1, 1); k.r('head', 2, 34 * v, 4 * v); k.r('armL', 2, 5); k.r('armR', 2, -5); k.r('tail', 0, 12 * u); return { uz: .2 * sin(t * PI), k: 10 }; },
  /* はい、わたし。と手をあげて待つ */
  hai_te(k, t) { const b = sin(t * TAU * .9); k.r('armR', -10, -(160 + 7 * b)); k.r('armL', -4, 8); k.r('head', -5, 0, 5 * b); k.r('legFR', -58 - 12 * b); k.r('tail', 0, 26 * sin(t * 8)); k.r('wingR', 0, 88 + 12 * b); k.r('wingL', 0, -10); return { uz: .45 * (1 + b) * .5, mz: max(0, sin(t * TAU * .45)) ** 8 * 2.4, k: 24 }; },
  /* じっと見る */
  shinken(k, t) { const b = sin(t * 1.4); k.r('armR', -112, 34); k.r('armL', -36, -30); k.r('head', 8 + 1.5 * b, 0, 7); k.r('tail', 0, 0, 8 * b); k.r('wingR', 0, 14); k.r('wingL', 0, -14); return { le: 6, uz: .15 * b, k: 12 }; },
};
/* 手があいている時に、ひとりですること */
const HIMA = { hito: ['tatsu', 'kyoro', 'suwaru', 'yomu', 'nozoku', 'tefuri', 'bonyari', 'shinken', 'odoru', 'kyoro'], yotsu: ['tatsu', 'kagu', 'suwaru', 'neru', 'kyoro', 'nozoku', 'tobu'], tori: ['tatsu', 'kyoro', 'nozoku', 'odoru', 'unazuku'] };

export function tsukuru(KB, still, bai = 2.2) {
  const U = KB.BIT * bai;
  return class Kodomo extends KB.Hito {
    constructor(k, n) { super(k, U, [{ t: 0, p: [0, -6] }]); this.n = n; this.kk = KB; this.se = SE[k] || 24; this.fly = TOBU[k] || 0; this.a = 'tatsu'; this.at = 0; this.ju = []; this.T = 0; this.nx = 1 + n * .37 % 3; this.v = 1.5; this.mi = null; this.muki = 0; this.goal = null; this.ie = [0, -6]; this.mb = 1 + n * .53 % 4; this.hop = 0; }
    oku(x, z) { this.x = x; this.z = z; this.ie = [x, z]; return this; }
    /* 歩く・走る。着いたら約束が果たされる */
    iku(x, z, v = 2.6, karui = 0) { if (karui && this.goal && !this.goal.karui) return new Promise(() => 0); this.goal?.f(); this.ie = [x, z]; if (still) { this.x = x; this.z = z; return Promise.resolve(); } this.v = v; this.ju = []; return new Promise(f => { this.goal = { x, z, f, karui, t: this.T, L: hypot(x - this.x, z - this.z) / v + 1.2 }; }); }
    /* 身振り。[名, 秒, 向き] を続けて */
    suru(...L) { this.ju = L.map(l => Array.isArray(l) ? l : [l, 1.4]); this.tsugi(); return this; }
    tsugi() { const j = this.ju.shift(); if (!j) { this.han = 0; this.nx = this.T + .6 + Math.random() * 2; this.a = this.machi || 'tatsu'; this.at = this.T; return; } [this.a, this.han] = j; this.yk = j[2]; this.at = this.T; this.han += this.T; }
    get isogashi() { return !!this.goal || !!this.han; }
    muku(x, z) { return atan2(x - this.x, z - this.z); }
    step(t, dt) {
      if (this.tome && !this.hop) { this.T = t; return; }
      this.T = t; this.tt = t; let act = this.a, want = this.yk ?? this.muki, tt = t - this.at;
      if (this.han && t > this.han) { this.tsugi(); act = this.a; tt = 0; want = this.yk ?? this.muki; }
      if (this.goal) { const g = this.goal, dx = g.x - this.x, dz = g.z - this.z, l = hypot(dx, dz), v = this.v * min(1, .35 + l * 1.6); if (l > v * dt * 1.4 && t - g.t < g.L * 1.6) { this.x += dx / l * v * dt; this.z += dz / l * v * dt; act = this.fly ? 'kakeru' : v > 1.9 ? 'hashiru' : 'aruku'; want = atan2(dx, dz); this.ph += v * dt / (this.u * (this.ko.leg || 3) * 2.5 * (this.ko.kind === 'hito' ? 1 : 1.5)); } else { this.x = g.x; this.z = g.z; this.goal = null; this.at = t; this.nx = t + 1; g.f(); act = this.a; tt = 0; } }
      else if (!this.han && !this.machi && t > this.nx && !still) this.jiyuu(t);
      if (this.hop) { const y = (performance.now() - this.hop) / 1000; if (y < 1.25) { act = y < .7 ? 'tobu' : 'tefuri'; tt = y; want = 0; } else this.hop = 0; }
      if (this.fly) { if (act === 'aruku' || act === 'hashiru' || act === 'tatsu' || act === 'suwaru' || act === 'neru') act = 'kakeru'; const y0 = this.fly + sin(t * 1.7 + this.n) * .9 + (this.uku || 0); this.y = this.u * y0; }
      const d = hen(want - this.yaw); this.yaw += d * min(1, dt * (this.goal ? 11 : 7));
      /* 目線：見たい相手のほうへ、首だけ先に向く */
      let look = 0; if (this.mi && !this.goal) look = cl(hen(this.muku(this.mi.x, this.mi.z) - this.yaw), -1, 1) * .8;
      this.pose(dt, act, tt, look);
    }
    /* ひとりの時間。その場でする・すこし歩く */
    jiyuu(t) { const L = HIMA[this.ko.kind], r = Math.random(); this.hon = 0; if (r < .3) { const a = Math.random() * TAU, l = .25 + Math.random() * .5; const e = this.ie, z = e[1] + sin(a) * l * .7, h = this.haba ? this.haba(z) : 99; this.iku(cl(e[0] + cos(a) * l, -h, h), z, .7, 1); this.ie = e; this.yk = undefined; return; } const a = L[Math.random() * L.length | 0], s = a === 'yomu' || a === 'suwaru' || a === 'neru' ? 5 : 2.2; this.hon = a === 'yomu'; this.a = a; this.at = t; this.yk = this.mi ? cl(this.muku(this.mi.x, this.mi.z), -1.2, 1.2) : (Math.random() - .5) * 1.7; this.nx = t + s + Math.random() * 2.5; }
    pose(dt, a, t, look) { const f = MI[a], k = this.ko; if (still) dt = 1; if (!f) return k.pose(dt, a, t, this.ph, look); for (const p of k.P) p.w = [0, 0, 0]; const o = { mz: 0, mr: 0, uz: 0, le: 0, kt: 0, k: 24, ...f(k, t) }; k.act = a; if (this.fly) { k.r('wingL', 0, -30 - 38 * sin(this.T * (this.k === 'hachi' ? 95 : 15))); k.r('wingR', 0, 30 + 38 * sin(this.T * (this.k === 'hachi' ? 95 : 15))); } if (k.Q.head) k.Q.head.w[1] += look; const e = 1 - Math.exp(-dt * o.k); for (const p of k.P) for (let i = 0; i < 3; i++) p.r[i] += (p.w[i] - p.r[i]) * e; k.mz += (o.mz - k.mz) * e; k.uz += (o.uz - k.uz) * e; k.mr += (o.mr * D2 - k.mr) * e; k.le += (o.le * D2 - k.le) * e; k.kt += (o.kt * D2 - k.kt) * e; }
    /* まばたき。目の二粒の上に、まぶたをおろす。返す＝[四すみ（m）×2, 色] */
    mabataki(t) { const e = ME_[this.k]; if (!e || this.ko.act === 'neru') return null; if (t > this.mb) this.mb = t + (random() < .2 ? .32 : 2.2 + random() * 3.6); if (this.mb - t > .13 && t - (this.mz_ ?? -9) > .13) { if (this.mb - t < .16) this.mz_ = this.mb; return null; } const m = this.ko.katati(this.x, this.z, this.yaw, this.u, this.y).find(p => p[0] === 'n_' + this.k + '_head')[1]; if (m[10] / this.u < .72) return null; const P = (x, y) => [0, 4, 8].map(i => m[i] * x + m[i + 1] * y + m[i + 2] * (e[2] + .04) + m[i + 3]); return { iro: e[3] || '#efbf94', L: [-e[0], e[0]].map(x => [P(x, e[1]), P(x + 1, e[1]), P(x + 1, e[1] + 2), P(x, e[1] + 2)]) }; }
    /* 頭の上の高さ（m） */
    get ue() { return (this.y || 0) + this.u * (this.se + (this.ko.mz || 0)); }
  };
}
