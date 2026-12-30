import { Model } from './Model.js';
import { exp, max, min, smoothstep, yama } from '../js/kotowari.js';

export class Bun extends Model {
  // ── 研究で分かっている数 ──
  // 三つの受容器が、いちばんよく応える光の波長 nm（Hempel de Ibarra ほか 2014）
  紫外の山 = 344;
  青の山 = 436;
  緑の山 = 544;
  // ── 見せ方のために決めた数 ──
  // 山の広がり nm。形は、釣り鐘の形とみなす
  山の幅 = 42;
  // 白い紙が、三つとも同じ強さになるように合わせる
  紫外の合わせ = 0.77;
  青の合わせ = 0.51;
  緑の合わせ = 0.32;
  // 空の光のかたよりを、どれだけ濃く見せるか
  空の濃さ = 0.85;
  明るさ = 0.8;
  色のひらき = 1.2;
  かすむ距離 = 110;

  // P 気づく：届いた光を、受容器ごとに集める
  // 色は、見かけ 15 度より小さい物ではわからず、緑の明暗だけになる（同 2014）
  // ここでは見やすさのため、色をならす広さを 15 度よりずっと狭くした
  P(ba) {
    const 紫外 = (ba.広い紫外 * yama(350, this.紫外の山, this.山の幅) + ba.広い青 * yama(450, this.紫外の山, this.山の幅)) * this.紫外の合わせ;
    const 青 = (ba.広い紫外 * yama(350, this.青の山, this.山の幅) + ba.広い青 * yama(450, this.青の山, this.山の幅)) * this.青の合わせ;
    const 緑 = (ba.青 * yama(450, this.緑の山, this.山の幅) + ba.緑 * yama(545, this.緑の山, this.山の幅) + ba.赤 * yama(620, this.緑の山, this.山の幅)) * this.緑の合わせ;
    const かたより = ba.空 * ba.偏り;
    return { 紫外, 青, 緑, かたより };
  }

  // M 意味をつける：三つの応えの差で、花を見分ける（同 2014）
  // 菜の花の真ん中は、紫外の光を返さない（Sasaki, Takahashi 2002）
  M(ba, p) {
    const 明るさ = (p.紫外 + p.青 + p.緑) / 3;
    const 花びら = smoothstep(0.03, 0.16, min(p.紫外, p.緑) - p.青 * 1.35) * (1 - ba.空);
    const 目印 = smoothstep(1.35, 1.75, p.緑 / (p.紫外 + p.青 + 0.02)) * smoothstep(0.05, 0.12, p.緑) * (1 - ba.空);
    const 葉らしさ = smoothstep(0.02, 0.1, p.緑 - p.紫外 * 2) * (1 - 目印);
    return { 明るさ, 花びら, 目印, 葉らしさ };
  }

  // R つなげる：空の光のかたよりを、巣と花の向きにつなげる（Kraft ほか 2011）
  // かたよりは、太陽から 90 度はなれた空で、いちばん強い
  R(ba, p, m) {
    const 帰る手がかり = p.かたより * this.空の濃さ;
    const 蜜の手がかり = m.目印;
    return { 帰る手がかり, 蜜の手がかり };
  }

  // E まわりのもの：遠い所は、紫外にかすむ（見せ方）
  E(ba, p, m, r) {
    const かすみ = (1 - exp(-ba.距離 / this.かすむ距離)) * (1 - ba.空);
    const 地の空 = ba.空;
    return { かすみ, 地の空 };
  }

  // Q 世界を組み立てる：紫外をすみれ、青を青緑、緑を山吹に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 紫外 = p.紫外 * (1 - e.地の空 * 0.5 + r.帰る手がかり * 0.6) + e.かすみ * 0.1;
    const 青 = p.青 * (1 - r.帰る手がかり * 0.45) + e.かすみ * 0.07;
    const 緑 = p.緑 * (1 - e.かすみ * 0.3) * (1 - r.蜜の手がかり * 0.5) + e.かすみ * 0.03;
    const 灰 = (紫外 + 青 + 緑) * this.明るさ;
    return [
      max(0, 灰 + ((紫外 * 0.55 + 緑 * 0.95) * this.明るさ * 2 - 灰) * this.色のひらき),
      max(0, 灰 + ((紫外 * 0.12 + 青 * 0.72 + 緑 * 0.64) * this.明るさ * 2 - 灰) * this.色のひらき),
      max(0, 灰 + ((紫外 * 0.95 + 青 * 0.5 + 緑 * 0.08) * this.明るさ * 2 - 灰) * this.色のひらき),
    ];
  }
}

export const hajimeru = ba => {
  let world;
  world = new Bun(ba);
  return world;
};
export const dai = 'sumi';   // 空が明るいので、字は墨
