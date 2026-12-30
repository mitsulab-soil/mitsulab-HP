import { Model } from './Model.js';
import { cos, clamp, exp, min, mix, smoothstep } from '../js/kotowari.js';

export class Toki extends Model {
  // ── 研究で分かっている数 ──
  重力 = 9.8;                // m/秒²
  光の速さ = 299792458;      // m/秒。高い所の時計ほど、わずかに速く進む（高本ほか 2020）
  // ── 見せ方のために決めた数 ──
  大きくする = 70000000000000;  // 七十兆倍。ほんとうの差は、小さすぎて見えない
  拍 = 5;                    // 秒。時計のかわりに、光をゆっくり明るく、暗くする
  たまる = 7;                // 秒。差が、このくらいで見えてくる
  まえの分 = 3;              // 秒。木も灯籠も、触れる前からずっと立っている。その分

  // P 気づく：地面からの高さだけ
  P(ba) {
    const 高さ = min(ba.時計の高さ, 24);
    return { 高さ };
  }

  // M 意味をつける：高さの差は、時間の進み方の差（1メートルより小さな差でも、測れている。Chou ほか 2010）
  M(ba, p) {
    const 差の割合 = this.重力 * p.高さ / (this.光の速さ * this.光の速さ);
    const 見える差 = 差の割合 * this.大きくする;
    return { 差の割合, 見える差 };
  }

  // R つなげる：いっしょに打ちはじめた時計が、立っているあいだに、すこしずつずれていく
  R(ba, p, m) {
    const たまった = this.たまる * (1 - exp(-(ba.秒 + this.まえの分) / this.たまる));
    const すすみ = m.見える差 * たまった;
    const 拍の光 = 0.5 + 0.5 * cos(6.283 * (ba.秒 / this.拍 + すすみ * 1.5));
    return { すすみ, 拍の光 };
  }

  // E まわりのもの：木も灯籠も鳥居も、高さのちがう時計が、ひとつながりに立っている物
  E(ba, p, m, r) {
    const 彫り = clamp(ba.日なた * 0.8 + ba.空の光 * 0.45, 0, 1.3);
    const 面 = (0.24 + 0.86 * 彫り) * (0.42 + 0.68 * ba.肌理);
    const 空のあき = ba.空;
    return { 面, 空のあき };
  }

  // Q 世界を組み立てる：地面の時間を生成りに、進んだ分だけ、珊瑚から青磁へうつす（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 珊瑚 = smoothstep(0, 0.19, r.すすみ);
    const 青磁 = smoothstep(0.24, 0.62, r.すすみ);
    const 明 = mix(e.面, 1.0, e.空のあき) * (0.80 + 0.26 * r.拍の光);
    return [
      mix(mix(0.95, 0.95, 珊瑚), 0.26, 青磁) * 明,
      mix(mix(0.80, 0.37, 珊瑚), 0.56, 青磁) * 明,
      mix(mix(0.58, 0.24, 珊瑚), 0.50, 青磁) * 明,
    ];
  }
}
Toki.ugoku = true;

// 場の量。遠い物と空は、34m 先（画面のせまいスマホでは 52m 先）に時計があるとした高さ
export const ku = (a, sp) => { a[0] = sp ? 52 : 34; };
export const ryo = {
  時計の高さ: ['toki()', s => Math.max(0, 1.542 + (s.p[1] - 1.542) * Math.min(1, s.ku[0] / Math.max(s.p[2], .1))), '地面からの高さ（m）'],
};
export const glsl = `float toki(){float h=1.542+(gP.y-1.542)*min(1.,ku(0).x/max(gP.z,.1)),t=1.542+(uC.z-gQ_.y)/uC.x*ku(0).x;return max(0.,mix(h,t,smoothstep(.04,.35,gS)));}`;

export const ronbun = [
  { a: 'Takamoto M ほか', y: 2020, t: 'Test of general relativity by a pair of transportable optical lattice clocks', j: 'Nat Photonics 14:411–415', u: 'https://doi.org/10.1038/s41566-020-0619-8', d: '高い所の時計が、速く進むこと' },
  { a: 'Chou CW, Hume DB, Rosenband T, Wineland DJ', y: 2010, t: 'Optical clocks and relativity', j: 'Science 329:1630–1633', u: 'https://doi.org/10.1126/science.1192720', d: '一メートルに満たない高さの差で、進みがちがうこと' },
  { a: 'Bothwell T ほか', y: 2022, t: 'Resolving the gravitational redshift across a millimetre-scale atomic sample', j: 'Nature 602:420–424', u: 'https://doi.org/10.1038/s41586-021-04349-7', d: '一ミリほどの中でも、進みがちがうこと' },
];

export const hajimeru = ba => {
  let world;
  world = new Toki(ba);
  return world;
};
