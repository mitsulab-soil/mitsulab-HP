import { Model } from './Model.js';
import { clamp, cos, exp, floor, max, mix, smoothstep, step } from '../js/kotowari.js';

export class Aoi extends Model {
  // ── 決まりと、計算で分かっている数 ──
  段 = 255;           // 光の量を、0 から 255 までの整数にする（8 ビット）
  太陽の幅 = 0.0093;  // 太陽は点でなく、見かけ約 0.5 度の円。影のふちは、枝まで遠いほどぼける（Romano）
  // ── 見せ方のために決めた数 ──
  色の間 = 0.618;     // 木ごとに、ちがう色を割りふる
  色の濃さ = 0.8;
  しずけさ = 0.62;     // 触れた木のほかを、どれだけ白くするか

  // P 気づく：測った量だけを、段のある数で受けとる
  P(ba) {
    const 日なた = floor(clamp(ba.日なた, 0, 1) * this.段) / this.段;
    const 空の光 = floor(clamp(ba.空の光, 0, 1) * this.段) / this.段;
    const 測った = (1 - ba.形のあき) * smoothstep(75, 45, ba.距離);
    return { 日なた, 空の光, 測った };
  }

  // M 意味をつける：影の一点から太陽のほうへ、光をさかのぼる。最初に当たった物が、影の主
  M(ba, p) {
    const 影 = (1 - smoothstep(0.12, 0.62, p.日なた)) * step(15.5, ba.影の主);
    const 主 = ba.影の主;
    const ふちのぼけ = ba.枝までの距離 * this.太陽の幅;
    return { 影, 主, ふちのぼけ };
  }

  // R つなげる：影と、その影を落とした木を、おなじ組にする
  R(ba, p, m) {
    const 組 = ba.組;
    const 組の濃さ = max(step(0.5, ba.木の番号) * 0.85, m.影) * smoothstep(0.1, 0.75, ba.組の確かさ);
    const 触れた組 = max(1 - step(0.5, ba.触れた組), 1 - step(0.5, (組 - ba.触れた組) * (組 - ba.触れた組)));
    const 光の道 = ba.光の道;
    return { 組, 組の濃さ, 触れた組, 光の道 };
  }

  // E まわりのもの：測っていない所は、暗いのではなく、無い
  E(ba, p, m, r) {
    const 無い = 1 - p.測った;
    const 形 = 0.34 + 0.38 * p.空の光 + 0.16 * p.日なた + 0.18 * (ba.肌理 - 0.4);
    return { 無い, 形 };
  }

  // Q 世界を組み立てる：木と、その木の影を、おなじ色に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 色 = r.組 * this.色の間 * 6.2832;
    const 濃 = r.組の濃さ * this.色の濃さ * mix(1 - this.しずけさ, 1, r.触れた組);
    const 白 = mix(e.形, 0.86, e.無い);
    const 光 = r.光の道;
    return [
      mix(白 * mix(1, 0.62 + 0.42 * cos(色), 濃), 0.98, 光),
      mix(白 * 0.99 * mix(1, 0.52 + 0.30 * cos(色 - 2.3), 濃), 0.72, 光),
      mix(白 * 0.96 * mix(1, 0.56 + 0.42 * cos(色 - 4.2), 濃), 0.3, 光),
    ];
  }
}

export const sawari = '影';   // 触れた時に、たどる物

export const dai = 'sumi';   // 明るい景色なので、題は墨の字

export const hajimeru = ba => {
  let world;
  world = new Aoi(ba);
  return world;
};
