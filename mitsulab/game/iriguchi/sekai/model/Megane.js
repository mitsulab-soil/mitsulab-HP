import { Model } from './Model.js';
import { abs, clamp, mix, smoothstep } from '../js/kotowari.js';

export class Megane extends Model {
  // ── 研究で分かっている数 ──
  // 色のわずかな差から、岩や土の種類を見分ける測り方がある。使う光の帯は 100〜200（Goetz ほか 1985）
  // ここで使えるのは、赤・緑・青の、三つだけ
  // ── 見せ方のために決めた数 ──
  赤みを広げる = 20;     // 人の目には同じに見える差を、何倍にするか
  青みを広げる = 15;
  分かれる = 3.5;        // 秒。同じ色が、分かれていくまで

  // P 気づく：まわりの、おなじ種類の物の平均とくらべた、わずかな色の差
  P(ba) {
    const 赤み = ba.赤みの差;
    const 青み = ba.青みの差;
    return { 赤み, 青み };
  }

  // M 意味をつける：差が広がると、「同じ」が「ちがう」になる
  M(ba, p) {
    const 広げ方 = smoothstep(0, this.分かれる, ba.秒);
    const 赤へ = p.赤み * mix(1, this.赤みを広げる, 広げ方);
    const 青へ = p.青み * mix(1, this.青みを広げる, 広げ方);
    const 赤わけ = 赤へ / (1 + abs(赤へ));
    const 青わけ = 青へ / (1 + abs(青へ));
    return { 赤わけ, 青わけ };
  }

  // R つなげる：となりとくらべて、どれだけちがうか。似た物は、はなれていても同じ組に見える
  R(ba, p, m) {
    const ちがい = clamp(abs(m.赤わけ) + abs(m.青わけ), 0, 1);
    return { ちがい };
  }

  // E まわりのもの：日なたと日かげは、そのまま残す。差は、光でなく物のほうにある
  E(ba, p, m, r) {
    const 光 = 0.30 + 0.62 * clamp(ba.日なた + ba.空の光 * 0.55, 0, 1.3);
    const 面 = 光 * (0.50 + 0.55 * ba.肌理);
    const 空のあき = ba.空;
    return { 面, 空のあき };
  }

  // Q 世界を組み立てる：赤みの差を丹と緑青へ、青みの差を藍と黄土へ分ける（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 色づき = 0.50 + 0.36 * r.ちがい;
    const 赤 = 0.40 + 色づき * (0.42 * m.赤わけ - 0.16 * m.青わけ);
    const 緑 = 0.38 + 色づき * (0.02 * m.青わけ - 0.24 * m.赤わけ);
    const 青 = 0.32 + 色づき * (0.36 * m.青わけ - 0.08 * m.赤わけ);
    return [
      mix(赤 * e.面, 0.90, e.空のあき),
      mix(緑 * e.面, 0.86, e.空のあき),
      mix(青 * e.面, 0.76, e.空のあき),
    ];
  }
}
Megane.ugoku = true;

// 場の量（場の「はね返す色」から計算して、画に焼いた物。_dev/go5/ga_megane.py）
export const ga = 'megane/sa';
export const ryo = {
  赤みの差: ['((ko(gQ).r-.502)/1.6)', s => (s.ko(s.u, s.v)[0] - .502) / 1.6, 'まわりの似た物とくらべた、赤みの差'],
  青みの差: ['((ko(gQ).g-.502)/1.2)', s => (s.ko(s.u, s.v)[1] - .502) / 1.2, 'まわりの似た物とくらべた、青みの差'],
};

export const ronbun = [
  { a: 'Goetz AFH, Vane G, Solomon JE, Rock BN', y: 1985, t: 'Imaging spectrometry for Earth remote sensing', j: 'Science 228:1147–1153', u: 'https://doi.org/10.1126/science.228.4704.1147', d: '光を細かい帯に分けて測り、何の物かを見分けること' },
  { a: 'Stoddard MC ほか', y: 2020, t: 'Wild hummingbirds discriminate nonspectral colors', j: 'PNAS 117:15112–15122', u: 'https://doi.org/10.1073/pnas.1919377117', d: '人に見分けられない色の差を、見分ける鳥がいること' },
];

export const hajimeru = ba => {
  let world;
  world = new Megane(ba);
  return world;
};
