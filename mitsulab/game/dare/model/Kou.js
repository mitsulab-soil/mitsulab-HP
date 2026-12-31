import { Model } from './Model.js?v=0101q';
import { clamp, exp, fract, log, max, mix, smoothstep, step } from '../js/kotowari.js?v=0101q';

export class Kou extends Model {
  // ── 研究で分かっている数 ──
  音の速さ = 343;     // m/秒。気温で 335〜360 に変わる（Goerlitz 2018）
  声の間 = 0.2;       // 秒。さがす時の間は 0.1、ときに 0.2 ほど（Schnitzler ほか 1987）
  広がり = 6;         // dB。距離が 2 倍になるごとに、片道で弱まる分（Goerlitz 2018）
  虫に気づく所 = 1.6; // m。およそ 1.1〜1.6（Schnitzler ほか 1987）
  // ── 見せ方のために決めた数 ──
  ゆっくり = 18;      // 時間を、この倍だけ引きのばす
  空気 = 1.0;         // dB/m。空気で弱まる分。天気で変わるので、仮の数
  いちばん小さい声 = 128; // dB。これより弱まった返りは、受けとらない
  余韻 = 0.11;       // 秒。返った形が、消えるまで

  // P 気づく：声を出してから、返るまでの時間と、返りの強さ
  P(ba) {
    const いま = ba.声からの秒 / this.ゆっくり;
    const まえ = ba.前の声からの秒 / this.ゆっくり;
    const 返るまで = 2 * ba.形の距離 / this.音の速さ;
    const 弱まり = 2 * this.広がり * log(ba.形の距離) / log(2) + 2 * this.空気 * ba.形の距離;
    const 向き合い = ba.形の返り;
    const それる = 20 * log(向き合い + 0.05);
    const 強さ = clamp((this.いちばん小さい声 - 弱まり + それる) / 80, 0, 1) * (1 - ba.形のあき);
    const 虫 = ba.虫;
    return { いま, まえ, 返るまで, 強さ, 向き合い, 虫 };
  }

  // M 意味をつける：正面を向いた面は強く、声をよそへそらす面は弱く返る。返らない所は、通れる「すきま」になる
  // つるつるの面は、すきまと取り違えることがある（Greif ほか 2017）
  M(ba, p) {
    const 面 = smoothstep(0.0, 0.4, p.強さ);
    const すきま = 1 - 面;
    const えもの = p.虫 * step(ba.虫の距離, this.虫に気づく所 + 0.6);
    return { 面, すきま, えもの };
  }

  // R つなげる：返るまでの時間を、近い・遠いにつなげる
  R(ba, p, m) {
    const たった = p.いま - p.返るまで;
    const 今の声 = ba.声の強さ * step(0, たった) * exp(-max(たった, 0) / this.余韻);
    const まえから = p.まえ - p.返るまで;
    const 前の声 = step(0, まえから) * exp(-max(まえから, 0) / this.余韻);
    const 波の先 = exp(-たった * たった / 0.00002);
    const 遠さ = clamp(p.返るまで / 0.11, 0, 1);
    return { 今の声, 前の声, 波の先, 遠さ };
  }

  // E まわりのもの：声の届かない所は、ただ何も無い
  E(ba, p, m, r) {
    const 形 = m.面 * max(r.今の声, r.前の声);
    const もや = 0.62 + 0.05 * ba.高さ / (1 + ba.高さ);
    return { 形, もや };
  }

  // Q 世界を組み立てる：近くを赤い土、遠くを青い石の色に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 濃さ = smoothstep(0, 0.62, e.形 + m.面 * r.波の先 * 0.5);
    const 彫り = 0.42 + 0.95 * p.向き合い + r.波の先 * 0.3;
    const 虫の色 = m.えもの;
    return [
      mix(mix(e.もや, mix(0.62, 0.2, r.遠さ) * 彫り, 濃さ), 0.55, 虫の色),
      mix(mix(e.もや * 0.99, mix(0.3, 0.36, r.遠さ) * 彫り, 濃さ), 0.07, 虫の色),
      mix(mix(e.もや * 0.95, mix(0.2, 0.46, r.遠さ) * 彫り, 濃さ), 0.03, 虫の色),
    ];
  }
}
Kou.ugoku = true;

export const dai = 'sumi';   // 明るい景色なので、題は墨の字

export const hajimeru = ba => {
  let world;
  world = new Kou(ba);
  return world;
};
