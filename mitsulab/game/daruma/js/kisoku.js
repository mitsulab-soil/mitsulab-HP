/* © mitsulab. だるまさんがころんだ の、決まりだけ（画は描かない）。確かめの計算も、画面も、これを使う
   カエルのケロ：動いた物だけが見える。止まれば、うすれて消える。気づき E：0＝なにも無い 1＝見つけた */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const MOJI = 'だるまさんがころんだ', AYUMI = .50;   // 歩く速さ（m/秒）
/* 一本道の旅：はじまり（奥、m）と、相手の所［右・奥］。勝った所から、そのまま つぎへ進む */
export const BASHO = [{ h: 1.75, o: [.12, 3.15] }, { h: 3.07, o: [0, 4.45] }, { h: 4.22, o: [0, 2.15] }];   // 三つめは、来た道を手前へ もどる
const FURE = .74, NOKORI = .5;   // ふりむくふりの長さ・そのあと、ほんとうにふりむくまでの間（秒）
export const michi = z => -.11 * ss(1.95, 2.75, z);   // さいごは、ケロの左どなりへ
export const ISHI = [1.15, 1.448, 1.728, 2.045, 2.333, 2.637, 2.918, 3.227, 3.53, 3.818, 4.106, 4.411, 4.717, 5.019, 5.333, 5.652];   // 石畳の、石と石のさかい（奥、m）
/* 言いかた：一字ごとの長さ（秒） */
const YUKKURI = r => Array(10).fill(.105 + r() * .035), HAYAKUCHI = r => Array(10).fill(.068 + r() * .02), TOCHUU = r => { const a = Array(10).fill(.05), k = 4 + (r() * 4 | 0); a[k] = .35 + r() * .5; return a; }, SAIGO = r => { const k = .13 + r() * .05; return Array.from({ length: 10 }, (_, i) => i < 5 ? k : .035); };
export class Daruma {
  うすれる = 1.1; つよさ = 19; furimuku = .28;   // 秒・遊びのために決めた数・ふりむくのにかかる時間（秒）
  constructor(ran = Math.random, n = 0, x = 0, z, ura = false, mawari = 0) { this.mawari = mawari; this.ura = ura; /* 二回目：クンの番の風が、逆から吹いて始まる */ this.ran = ran; this.n = n; this.x0 = x; this.H = BASHO[n].h; this.O = BASHO[n].o; this.SAWARU = this.O[1] - .08; this.TE = this.SAWARU - .02; /* 相手が見ているあいだは、手がとどく一歩手前まで */ this.hajime(); }
  get x() { return michi(this.z); }
  hajime(shitteru = false) { Object.assign(this, { shin: false, z: this.H, v: 0, E: 0, aruku: 0, kai: 0, mitsukatta: 0, amai: 1, hana: false, osareta: shitteru, osu0: false, ippo: 0, T: 0, iro: 0, mae: null }); this.kazoe(); }
  utsuri(b) { this.ba = b; this.t = 0; }
  /* ふりむくふり（二回目から）：言いかけたまま、半分だけふりむいて、もどる。見てはいないので、動いても見つからない。三回目からは、もどって半秒で、ほんとうにふりむくこともある */
  mawari = 0; fk = -1; get fure() { if (this.ba !== 'kazoe' || this.fk < 0 || this.moji !== this.fk + 1) return 0; const u = FURE - this.tsugi; return ss(.10, .24, u) * (1 - ss(.52, .70, u)); }
  furi() { this.fk = -1; const hj = this.kai === 1; if (this.mawari < (this.n ? 2 : 1) || (this.n ? this.ran() > .6 : !hj && this.ran() > .45)) return; /* はじめの一回は、あなたが歩き出してから */ this.fk = hj && !this.n ? 6 + (this.mawari > 1 ? this.ran() * 3 | 0 : 0) : 3 + (this.ran() * 3 | 0); this.fushi = [...this.fushi]; this.fushi[this.fk] = FURE; /* もどってから、ほんとうにふりむくまでは、かならず NOKORI 秒あける。また歩き出した人が、見て、止まれるように */ const a = this.fushi.slice(this.fk + 1).reduce((p, q) => p + q, 0), m = this.mawari > 1 && this.ran() < .5 ? NOKORI : Math.max(NOKORI, a); for (let i = this.fk + 1; i < 10; i++) this.fushi[i] *= m / a; }
  /* ふりの間は、鼻の先まで来ても、ふりむかない。ふりで止まった人には、そのあとの NOKORI 秒も */
  get matenai() { if (this.ba !== 'kazoe' || this.fk < 0 || this.moji <= this.fk) return false; if (this.moji === this.fk + 1) { this.fo = this.T; this.tomatta = !this.osu0 || this.tomatta && this.fure > 0; return true; } return this.tomatta && this.T - this.fo < NOKORI; }
  /* 言いかたは毎回かえる。鳥居に近いほど、早口がふえる */
  kazoe() { const p = cl((this.z - this.H) / (this.SAWARU - this.H)), h = .15 + .50 * p, L = [[HAYAKUCHI, h], [YUKKURI, (1 - h) * .36], [TOCHUU, (1 - h) * .34], [SAIGO, (1 - h) * .30]].filter(q => q[0] !== this.mae); let k = this.ran() * L.reduce((s, q) => s + q[1], 0), f = L[L.length - 1][0]; for (const q of L) if ((k -= q[1]) < 0) { f = q[0]; break; }
    if (this.kai === 0) f = YUKKURI; this.mae = f; this.fushi = f(this.ran); this.kai++; this.moji = 0; this.furi(); this.tsugi = this.kai === 1 ? .5 : .16; this.E = 0; this.utsuri('kazoe'); }
  get kyori() { return Math.hypot(this.x - this.O[0], this.z - this.O[1]); }
  /* 見かけの角度が、どれだけ速く変わるか。近いほど、小さな動きでも大きく変わる */
  ugoki(v = this.v) { const d = this.kyori; return v * (.40 / (d + .75) + .040 / (d * d + .06)); }
  /* 見つかると、一つ手前の石へ */
  modosu() { let i = 0; while (ISHI[i + 1] <= this.z) i++; i = Math.max(0, i - 1); return Math.max(this.H, Math.min((ISHI[i] + ISHI[i + 1]) / 2, this.O[1] - .66 - (1 - this.amai) * .42)); }
  mitsukaru() { this.E = 1; this.mitsukatta++; this.yurumu = true; this.koko = this.z; this.ato = this.n === 2 ? this.modosu() : Math.min(this.z, this.modosu()); /* コウの番は、奥へ もどる */ this.ippo = 0; this.utsuri('mitsu'); }
  step(dt, osu) {
    this.T += dt; this.t += dt; const b = this.ba, z0 = this.z, sakeru = b === 'kazoe' || b === 'furi' || b === 'miru';
    /* 軽くたたいても、一歩は進む */
    /* 見ているあいだに、新しく押して動きだすと、すぐ分かる（ちょん押しの くりかえしでは、抜けられない） */
    if (osu && !this.osu0) { if (sakeru) this.ippo = .15; if (b === 'miru') this.shin = true; } this.osu0 = osu; if (osu && sakeru) this.osareta = true; if (b !== 'miru') this.shin = false;
    if ((osu || this.ippo > 0) && sakeru) { this.z = Math.min(b === 'kazoe' && this.hana ? this.SAWARU : this.TE, this.z + AYUMI * dt); this.ippo -= AYUMI * dt; }
    if (b === 'mitsu' && this.t > .34) this.z = this.koko + (this.ato - this.koko) * ss(.34, .78, this.t);
    this.v = Math.abs(this.z - z0) / Math.max(dt, 1e-4); this.aruku += this.z - z0; this.iro += ((this.v > .05 ? 1 : 0) - this.iro) * (1 - Math.exp(-dt * (this.v > .05 ? 14 : 3.2)));
    if (b === 'kazoe') {
      /* 鼻の先まで来たら、言いかけでも、かならず一度ふりむく */
      if (!this.hana && !this.matenai && this.kyori < .52 + (1 - this.amai) * .42) { this.hana = true; this.moji = 10; this.furu(osu); }
      /* はじめは「だるまさんが」まで言って、あなたが歩き出すのを待つ */
      else if (!this.osareta && this.moji >= 6) this.tsugi = .25;
      else if ((this.tsugi -= dt) < 0) { if (this.moji === this.fk && this.kyori < .95) { this.fk = -1; this.fushi[this.moji] = .12; } /* もう近い時は、ふりをしない */ if (this.moji < 10) { this.tsugi += this.fushi[this.moji]; this.moji++; } else this.furu(osu); }
    } else if (b === 'furi') { if (this.t > this.furimuku) { this.nagasa = this.kyori < .6 ? 1.2 : .8 + this.ran() * .4; if (!osu) this.ippo = 0; this.utsuri('miru'); } }
    else if (b === 'miru') {
      this.E = Math.max(0, this.E + (this.ugoki() * this.つよさ * (this.shin ? 3 : this.amai) * ss(-.05, .2, this.t) - this.E / this.うすれる) * dt);
      /* 見ているあいだに、手をのばしても、「うごいた」 */
      if (this.E >= 1 || this.z >= this.TE && (this.v > .05 || osu) && this.t > (1 - this.amai) * .8) this.mitsukaru(); else if (this.t > this.nagasa && this.E < .3) this.utsuri('modoru');
    } else if (b === 'modoru') { if (this.t > .22) this.kazoe(); }
    else if (b === 'mitsu') { /* 止まろうとして間に合わなかった時は、つぎから少し おおめに見る。押したままの時は、ゆるめない */
      if (this.yurumu && !osu) { this.yurumu = false; this.amai = Math.max(.22, this.amai * .74); } if (this.t > .38) this.E = 0; if (this.t > .80) { this.z = this.ato; this.hana = false; this.kazoe(); } }
    if (this.z >= this.SAWARU - .001 && this.ba === 'kazoe') this.utsuri('kachi');
  }
  furu(osu) { if (!osu) this.ippo = 0; this.utsuri('furi'); }
}
/* 番2 クン（犬）：匂いだけで分かる。止まっていても、匂いは風にのって流れる。歩いても、目では気づかない。
   言っているあいだは、かがない。ふりむいたら、くんくん。風下の側に いれば、匂いは とどかない */
export const haba = t => .10 + .11 * Math.pow(t, .8);   // クンの所・匂いの かたまりの大きさ（m）。流れるほど広がって、うすくなる
export const YOKO = .24, YOKOKAZE = .50, NAGI = .8;   // クンの道の、まん中から はしまで（m）・風の かたむき・風がやむ時間（秒）
export class Kun extends Daruma {
  get x() { return this.xx; }
  hajime(s) { this.xx = this.x0; this.P = []; this.hanatsu = 0; this.nioi = 0; this.gawa = (this.x0 < 0 ? 1 : -1) * (this.ura ? -1 : 1); /* はじめは、立っている方が風上。二回目は、風下 */ this.kaze = this.gawa * YOKOKAZE; this.fuku = 1; this.nagi = 0; this.kawatta = false; this.mae_ = ''; this.hx = 0; this.hz = 1; this.kaida = false; super.hajime(s); }
  /* 風むきは、一度だけ いれかわる。その前に、かならず風がやむ（葉が落ち、匂いが その場によどむ）。その時の言いかたは、ゆっくり */
  kazoe() { const kawaru = this.kai > 0 && !this.kawatta && !this.kaida && this.mae_ !== 'mitsu'; this.mae_ = ''; super.kazoe(); this.matsu = 0; if (kawaru) { this.matsu = 1.4; /* 向こう側へ渡る間は、ふりむかない */ this.kawatta = true; this.nagi = NAGI; this.fushi = YUKKURI(this.ran); this.fk = -1; this.tsugi = .6; } }
  nagareru(dt) { if (this.nagi > 0) { const m = this.nagi; this.nagi -= dt; if (m > NAGI * .5 && this.nagi <= NAGI * .5) this.gawa *= -1; } this.fuku += ((this.nagi > 0 ? .06 : 1) - this.fuku) * (1 - Math.exp(-dt * 9)); this.kaze += (this.gawa * YOKOKAZE - this.kaze) * (1 - Math.exp(-dt * 9)); const n = Math.hypot(this.kaze, 1), a = this.kaze / n, b = 1 / n, H = .95 * this.fuku;
    if ((this.hanatsu -= dt) < 0) { this.hanatsu = .10; this.P.push({ x: this.xx, z: this.z, t: 0, w: 1 }); }
    let c = 0; for (const q of this.P) { q.t += dt; q.x += a * H * dt; q.z += b * H * dt; const h = haba(q.t), d2 = (q.x - this.O[0]) ** 2 + (q.z - this.O[1]) ** 2; c += Math.exp(-d2 / (2 * h * h)) / (h * h); } this.P = this.P.filter(q => q.t < 4.5); this.nioi = c; }
  /* saki：行きたい所 [右・奥]。無ければ、まっすぐ奥へ */
  step(dt, osu, saki) {
    this.T += dt; this.t += dt; const b = this.ba, x0 = this.xx, z0 = this.z, sakeru = b !== 'mitsu' && b !== 'kachi';
    if (osu && !this.osu0 && sakeru) this.ippo = .15; this.osu0 = osu; if (osu && sakeru) this.osareta = true;
    if (osu) { const dx = saki ? saki[0] - this.xx : 0, dz = saki ? saki[1] - this.z : 1, l = Math.hypot(dx, dz); if (l > .03) { this.hx = dx / l; this.hz = dz / l; } else this.hx = this.hz = 0; }
    if ((osu || this.ippo > 0) && sakeru) { const s = AYUMI * dt; this.ippo -= s; this.xx = cl(this.xx + this.hx * s, -YOKO, YOKO); this.z = cl(this.z + this.hz * s, this.H - .15, this.O[1] + .2); const d = this.kyori, m = this.kaida || (this.kaida = b === 'miru' && this.t > .8 && this.E < .3 && d < .5) ? .2 : .44; this.fumi = false;   // 目の前で一度かがれるまでは、手がとどかない所で止まる
      if (d < m) { this.fumi = !this.kaida; this.aruku += this.fumi ? s : 0; this.xx = this.O[0] + (this.xx - this.O[0]) / d * m; this.z = this.O[1] + (this.z - this.O[1]) / d * m; } }
    if (b === 'mitsu' && this.t > .34) this.z = this.koko + (this.ato - this.koko) * ss(.34, .78, this.t);
    this.v = Math.hypot(this.xx - x0, this.z - z0) / Math.max(dt, 1e-4); this.aruku += b === 'mitsu' ? this.z - z0 : this.v * dt; if (b !== 'kachi') this.nagareru(dt);
    if (b === 'kazoe') { this.E = 0;
      if (!this.hana && !this.matenai && this.kyori < .58 && this.t > this.matsu) { this.hana = true; this.moji = 10; this.utsuri('furi'); }
      else if (!this.osareta && this.moji >= 6) this.tsugi = .25;
      else if ((this.tsugi -= dt) < 0) { if (this.moji < 10) { this.tsugi += this.fushi[this.moji]; this.moji++; } else this.utsuri('furi'); }
    } else if (b === 'furi') { if (this.t > this.furimuku) { this.nagasa = 1.3 + this.ran() * .4; this.utsuri('miru'); } }
    else if (b === 'miru') { this.E = Math.max(0, this.E + (Math.min(this.nioi * .050 * this.amai, 2.4) * ss(0, .5, this.t) * (1 + 2 * Math.max(0, this.t - this.nagasa)) - this.E / 1.1) * dt); if (this.E >= 1) { this.mitsukaru(); this.mae_ = 'mitsu'; this.amai = Math.max(.4, this.amai * .75); } else if (this.t > this.nagasa && this.E < .45) { if (this.hana || this.kyori < .70) this.kaida = true; this.utsuri('modoru'); }; }
    else if (b === 'modoru') { if (this.t > .22) this.kazoe(); }
    else if (b === 'mitsu') { if (this.t > .38) this.E = 0; if (this.t > .80) { this.z = this.ato; this.hana = this.kaida = false; this.kazoe(); } }
    if (this.kaida && this.kyori < .27 && (this.ba === 'kazoe' || this.ba === 'miru')) this.utsuri('kachi');
  }
}

/* 番3 コウ（コウモリ）：声の輪が広がって、当たって返った物だけが分かる。止まっていても、風下でも、返れば分かる。
   ともだちの うしろには、声が とどかない。輪が来るまでは、動いてもいい。近づくほど、つぎの声が早い */
export const KOE = 1.9, REEN = .17, TAME = .42, WA = .34;   // 声の速さ（m/秒。ほんとうは およそ 340。目で追えるように、ずっと遅くした）・ともだちの ならぶ幅（m）・カエルが とぶ前の、ため（秒）・コウの足もとの輪の大きさ（m）。輪に入れば、着いた
/* 所 P に、K からの声が とどくか（0〜1）。画と おなじ式 */
export const todoku = (x, z, K, T, h = .02) => { let m = 1; const dx = K[0] - x, dz = K[1] - z, L = Math.hypot(dx, dz) || 1e-6; for (const q of T) { const t = ((q.x - x) * dx + (q.z - z) * dz) / (L * L); if (t <= 0 || t >= 1) continue; m = Math.min(m, ss(-h, h, Math.abs((q.x - x) * dz - (q.z - z) * dx) / L - q.r)); } return m; };
export class Kou extends Daruma {
  constructor(ran, n, x = 0, z) { super(ran, n, x); if (z) { this.H = cl(z, 4, 4.3); this.z = this.H; } }
  get x() { return this.xx; }
  hajime(s) { this.xx = this.x0; this.hx = 0; this.hz = -1; this.kaida = false; this.wa = []; this.tobidasu = 0; this.haneta = false; this.chika = 0; this.tomo ??= [{ k: 'kaeru', x: -.26, z: this.H, r: .088, l: -1 }, { k: 'inu', x: .2, z: this.H + .15, r: .082, l: 1 }]; super.hajime(s); }
  /* うしろを向いて言うあいだに、ともだちが 先へ歩く。どの列に止まるかは、毎回かわる */
  kazoe() { const hajimete = this.kai === 0; super.kazoe(); this.fk = -1; this.fushi = (hajimete || this.kaida || this.ran() < .45 ? YUKKURI : this.ran() < .5 ? TOCHUU : SAIGO)(this.ran); if (this.kaida) this.fushi = this.fushi.map(v => v * 1.25); this.tsugi = hajimete ? 1.6 : .3;
    const [a, b] = this.tomo, L = [-1, 0, 1], e = (no, l) => { const M = L.filter(v => v !== no && v !== l); return M.length ? M[this.ran() * M.length | 0] : L.find(v => v !== no); };
    b.l = e(null, b.l); /* 何度も見つかる人と、コウのすぐ近くで二度見つかった人には、犬が前に来てくれる */ if (this.chika > 1 || this.mitsukatta > 3 && this.ran() < .75) b.l = Math.max(-1, Math.min(1, Math.round(this.xx / REEN))); a.l = e(b.l, a.l); /* いま子のいる列は、あけておく。かくれる所へは、自分で行く */ if (!hajimete && this.chika < 2 && this.mitsukatta < 4) { const c = Math.max(-1, Math.min(1, Math.round(this.xx / REEN))), M = L.filter(v => v !== c); if (this.ran() < .5) M.reverse(); [a.l, b.l] = M; } /* 声が過ぎたあとは、ふたりが道をあける */ if (this.kaida) { const s = a.x < b.x ? 1 : -1; a.l = -1.5 * s; b.l = 1.5 * s; } const m = Math.max(this.O[1] + .46, this.z - .80); a.mz = Math.min(a.z, m + (this.ran() < .5 ? .16 : 0)); b.mz = Math.min(b.z, m + (a.mz > m ? 0 : .16)); }
  /* 見つかりにくさ：体の三か所のうち、いくつに声が とどくか */
  get arawa() { const d = this.kyori, a = -(this.z - this.O[1]) / d, b = (this.xx - this.O[0]) / d, h = .045 * this.amai; const T = this.amai > .9 ? this.tomo : this.tomo.map(q => ({ ...q, r: q.r * (1 + (1 - this.amai) * .5) })); return (todoku(this.xx, this.z, this.O, T) + todoku(this.xx + a * h, this.z + b * h, this.O, T) + todoku(this.xx - a * h, this.z - b * h, this.O, T)) / 3; }
  modosu() { return Math.min(this.H, this.z + .62); }
  step(dt, osu, saki) {
    this.T += dt; this.t += dt; const b = this.ba, x0 = this.xx, z0 = this.z, sakeru = b !== 'mitsu' && b !== 'kachi';
    if (osu && !this.osu0 && sakeru) this.ippo = .10; this.osu0 = osu; if (osu && sakeru) this.osareta = true;
    if (osu) { const dx = saki ? saki[0] - this.xx : 0, dz = saki ? saki[1] - this.z : -1, l = Math.hypot(dx, dz); if (l > .03) { this.hx = dx / l; this.hz = dz / l; } else this.hx = this.hz = 0; }
    if ((osu || this.ippo > 0) && sakeru) { const s = AYUMI * dt; this.ippo -= s; this.xx = cl(this.xx + this.hx * s, -YOKO, YOKO); this.z = cl(this.z + this.hz * s, this.O[1] - .1, this.H + .12);
      for (const [q, m] of [...(this.kaida ? [] : this.tomo).map(q => [q, .14]), [{ x: this.O[0], z: this.O[1] }, this.kaida ? .2 : .52]]) { const d = Math.hypot(this.xx - q.x, this.z - q.z); if (d < m && d > 1e-4 && !(q.k === 'inu' && (this.chika > 1 || this.mitsukatta > 4))) { const nx = (this.xx - q.x) / d, nz = (this.z - q.z) / d; this.xx = q.x + nx * m; this.z = q.z + nz * m;
        /* ともだちに当たったら、止まらずに、まわりこむ */ if (q.k && b === 'kazoe') { const u = this.hx * -nz + this.hz * nx, w = Math.abs(u) > .12 ? Math.sign(u) : (q.w ||= q.x > this.O[0] ? Math.sign(nz) || 1 : -(Math.sign(nz) || 1)), k = Math.max(0, s - Math.abs(u) * s); this.xx = cl(this.xx - nz * w * k, -YOKO, YOKO); this.z += nx * w * k; } } else if (q.k) q.w = 0; } }
    if (b === 'mitsu' && this.t > .34) this.z = this.koko + (this.ato - this.koko) * ss(.34, .78, this.t);
    this.v = Math.hypot(this.xx - x0, this.z - z0) / Math.max(dt, 1e-4); this.aruku += b === 'mitsu' ? 0 : this.v * dt;
    for (const q of this.tomo) { q.v = 0; if (b === 'kazoe' && this.osareta && q.mz) { /* 近くで二度見つかったら、犬が、ずっと あなたの前を歩く */ const mae = q.k === 'inu' && !this.kaida && (this.chika > 1 || this.mitsukatta > 4), dx = (mae ? this.O[0] + (this.xx - this.O[0]) * (q.z - this.O[1]) / Math.max(.3, this.z - this.O[1]) : q.l * REEN) - q.x, dz = q.mz - q.z, l = Math.hypot(dx, dz), s = Math.min(l, (this.kaida ? 1.1 : .74) * dt); if (l > .004) { q.x += dx / l * s; q.z += dz / l * s; q.v = .74; q.a = (q.a || 0) + s; q.mx = dx / l; q.mzz = dz / l; } /* 子の体は、よけて歩く */ const ex = q.x - this.xx, ez = q.z - this.z, e = Math.hypot(ex, ez); if (e < .15 && e > 1e-4) { q.x = this.xx + ex / e * .15; q.z = this.z + ez / e * .15; if (l > .004) { const u = dx * -ez + dz * ex, w = (Math.sign(u) || 1) * s / e; q.x -= ez * w; q.z += ex * w; } } } }
    for (const w of this.wa) w.t += dt; this.wa = this.wa.filter(w => w.t < 4);
    if (b === 'kazoe') {
      if (!this.hana && this.kyori < .84 && this.t > 1.25) { this.hana = true; this.moji = 10; this.utsuri('furi'); }
      else if (!this.osareta && this.moji >= 6) this.tsugi = .25;
      else if ((this.tsugi -= dt) < 0) { if (this.moji < 10) { this.tsugi += this.fushi[this.moji]; this.moji++; } else this.utsuri('furi'); }
    } else if (b === 'furi') { if (this.t > this.furimuku) { const d = this.kyori, y = 1 - this.amai; this.wa = []; const f = this.kai > 1 && this.amai > .5 && (!this.haneta || this.ran() < .5), s = (f ? 1.30 : .75) + y * .4; /* 近いほど、声の数がふえて、間がつまる */ this.dasu = this.kai <= 1 ? [.05] : d > .95 ? [.05, s] : [.05, s, s + .42 + y * .1]; this.kazu = this.dasu.length; this.haneru = f ? 1 : 0; this.utsuri('miru'); } }
    else if (b === 'miru') { if (this.dasu.length && this.t > this.dasu[0]) { this.dasu.shift(); this.wa.push({ t: 0 }); }
      let nokori = this.dasu.length; for (const w of this.wa) { if (w.sumi) continue; nokori++; if (w.t * KOE < this.kyori) continue; w.sumi = true; if (this.arawa > .55) { this.wa = this.wa.filter(q => q === w || q.sumi); if (this.kyori < .98) this.chika++; this.mitsukaru(); this.amai = Math.max(.4, this.amai * .75); return; }
        /* 一つめの声が過ぎると、カエルが、となりの列へ とびうつる */
        if (this.haneru === 1) { this.haneru = 2; this.haneta = true; this.tobidasu = .0001; const [a, c] = this.tomo; a.x1 = a.x; const M = [-1, 0, 1].filter(v => v !== a.l && v !== c.l); a.l = M[this.ran() * M.length | 0] ?? a.l; } }
      if (!nokori && (this.owatta = (this.owatta || 0) + dt) > .22) { this.owatta = 0; if (this.hana || this.kyori < .98) this.kaida = true; this.utsuri('modoru'); } }
    else if (b === 'modoru') { if (this.t > .60) this.kazoe(); }
    else if (b === 'mitsu') { if (this.t > .38) this.E = 0; if (this.t > .80) { this.z = this.ato; this.hana = this.kaida = false; this.owatta = 0; this.kazoe(); } }
    if (this.tobidasu) { this.tobidasu += dt; const a = this.tomo[0], k = ss(TAME, TAME + .30, this.tobidasu); a.x = a.x1 + (a.l * REEN - a.x1) * k; if (this.tobidasu > TAME + .30) this.tobidasu = 0; }
    if (this.kaida && this.kyori < WA && this.ba === 'kazoe') { this.wa = []; this.utsuri('kachi'); }
  }
}
