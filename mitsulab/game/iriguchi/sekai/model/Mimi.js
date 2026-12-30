import { Model } from './Model.js';
import { abs, clamp, cos, exp, fract, max, mix, sin, smoothstep, step } from '../js/kotowari.js';

export class Mimi extends Model {
  // ── 研究で分かっていること ──
  // ふるえは、茎や枝の中をつたわる（Čokl, Virant-Doberlet 2003）
  // 遠いほど弱い、とは限らない。強い所と弱い所が、ならぶ（McGinley ほか 2024）
  // 葉をかむふるえと、風のふるえは、ちがうものとして届く（Appel, Cocroft 2014）
  // ── 見せ方のために決めた数 ──
  // 速さや届く長さは、木の種類や太さで変わる。ここでは、仮の数を置く
  のぼる速さ = 3.2;   // m/秒。見えるように、ずっとおそくした
  弱まる長さ = 9;     // m
  しまの間 = 1.5;     // m。強い所と弱い所の、くり返し

  // P 気づく：触れた木の中を、つたわってきたふるえ。つながっていない物からは、届かない
  P(ba) {
    const 着いてから = ba.触れてからの秒 - ba.道のり / this.のぼる速さ;
    const 届いた = ba.おなじ木 * smoothstep(0, 0.5, 着いてから);
    const 先頭 = ba.おなじ木 * exp(-着いてから * 着いてから * 7);
    const 風 = 0.55 + 0.45 * sin(ba.秒 * 1.3 - ba.道のり * 0.7);
    const かむ = step(0.52, fract(ba.秒 * 0.37)) * (0.5 + 0.5 * sin(ba.秒 * 34 + ba.道のり * 2));
    return { 届いた, 先頭, 風, かむ };
  }

  // M 意味をつける：とぎれとぎれなら、だれかが葉をかんでいる。低く長くつづくなら、風
  M(ba, p) {
    const しま = cos(ba.道のり / this.しまの間 * 3.14159);
    const 強い所 = しま * しま;
    const 弱まり = exp(-ba.道のり / this.弱まる長さ);
    const 食事中 = p.かむ * smoothstep(3, 7, ba.道のり);
    return { 強い所, 弱まり, 食事中 };
  }

  // R つなげる：近さではなく、枝のつながりをたどる。となりの木は、近くても、この世界に無い
  R(ba, p, m) {
    const つながり = ba.おなじ木;
    const 根もと = ba.根もとの土 * smoothstep(0, 0.8, ba.触れてからの秒);
    return { つながり, 根もと };
  }

  // E まわりのもの：木の皮のこまかさと、足もとの土
  E(ba, p, m, r) {
    const 肌 = 0.35 + 0.75 * ba.返り + 0.5 * (ba.肌理 - 0.4);
    return { 肌 };
  }

  // Q 世界を組み立てる：木を飴色、ふるえを明るい金に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const ふるえ = clamp(p.届いた * (0.18 + 0.82 * m.強い所) * (0.45 + 0.55 * m.弱まり) * (0.55 + 0.45 * p.風) + p.先頭 * 0.9 + p.届いた * m.食事中 * 0.55, 0, 1.3);
    const 木 = max(r.つながり, r.根もと * 0.34);
    const 濃さ = e.肌 * (0.5 + 0.5 * p.届いた);
    return [
      mix(0.8, 0.30 * 濃さ + ふるえ * (0.35 + 0.75 * e.肌), 木),
      mix(0.75, 0.13 * 濃さ + ふるえ * (0.16 + 0.44 * e.肌), 木),
      mix(0.62, 0.055 * 濃さ + ふるえ * (0.02 + 0.10 * e.肌), 木),
    ];
  }
}
Mimi.ugoku = true;

export const sawari = '木';   // 触れた時に、たどる物

export const dai = 'sumi';   // 明るい景色なので、題は墨の字

export const hajimeru = ba => {
  let world;
  world = new Mimi(ba);
  return world;
};
