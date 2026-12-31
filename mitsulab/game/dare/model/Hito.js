import { Model } from './Model.js?v=0101q';
import { exp, max, smoothstep, yama } from '../js/kotowari.js?v=0101q';

// 見ている中心だけ、こまかく見える。はなれるほど、ぼやける（Strasburger ほか 2011）。その形は、場の読みかたの所（js/ba.js の uGz）
export class Hito extends Model {
  // ── 研究で分かっている数 ──
  // 三つの錐体が、いちばんよく応える光の波長 nm
  赤の山 = 560;   // Schnapf ほか 1987
  緑の山 = 530;   // Schnapf ほか 1987
  青の山 = 419;   // Dartnall ほか 1983
  // ── 見せ方のために決めた数 ──
  // 山の広がり nm。形は、釣り鐘の形とみなす
  山の幅 = 42;
  かすむ距離 = 420;

  // P 気づく：届いた光を、錐体ごとに集める。紫外の光は、ba にあっても受けとらない
  P(ba) {
    const 赤 = ba.赤 * yama(620, this.赤の山, this.山の幅) + ba.緑 * yama(545, this.赤の山, this.山の幅) + ba.青 * yama(450, this.赤の山, this.山の幅);
    const 緑 = ba.赤 * yama(620, this.緑の山, this.山の幅) + ba.緑 * yama(545, this.緑の山, this.山の幅) + ba.青 * yama(450, this.緑の山, this.山の幅);
    const 青 = ba.緑 * yama(545, this.青の山, this.山の幅) + ba.青 * yama(450, this.青の山, this.山の幅);
    return { 赤, 緑, 青 };
  }

  // M 意味をつける：赤と緑の応えの差が大きい所は、目をひく（見せ方）
  M(ba, p) {
    const 明るさ = (p.赤 + p.緑) * 0.5;
    const 赤み = smoothstep(1.02, 1.5, p.赤 / (p.緑 + 0.01));
    return { 明るさ, 赤み };
  }

  // R つなげる：日の当たらない所を、影として読む
  R(ba, p, m) {
    const 影らしさ = (1 - smoothstep(0.1, 0.5, ba.日なた)) * (1 - ba.空);
    return { 影らしさ };
  }

  // E まわりのもの：遠い所は、空気の青にかすむ（見せ方）
  E(ba, p, m, r) {
    const かすみ = (1 - exp(-ba.距離 / this.かすむ距離)) * (1 - ba.空) * 0.5;
    return { かすみ };
  }

  // Q 世界を組み立てる：三つの応えを、画面の赤・緑・青へもどす
  Q(p, m, r, e) {
    const 残り = 1 - e.かすみ;
    return [
      max(0, p.赤 * 3.852 - p.緑 * 3.86 + p.青 * 0.662) * 残り + e.かすみ * 0.3,
      max(0, p.緑 * 1.484 - p.赤 * 0.414 - p.青 * 0.3) * 残り + e.かすみ * 0.36,
      max(0, p.青 * 1.317 - p.緑 * 0.022 + p.赤 * 0.006) * 残り + e.かすみ * 0.42,
    ];
  }
}

Hito.ugoku = true;

export const hajimeru = ba => {
  let world;
  world = new Hito(ba);
  return world;
};
export const dai = 'shiro';   // 人の景色は、木立が暗いので、白い字
