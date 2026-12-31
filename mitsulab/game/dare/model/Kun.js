import { Model } from './Model.js?v=0101q';
import { clamp, exp, max, mix, smoothstep, step } from '../js/kotowari.js?v=0101q';

export class Kun extends Model {
  // ── 研究で分かっている数 ──
  向きがわかる足あと = 5; // 続いた 5 つで分かり、3 つでは分からなかった（犬 6 頭。Hepper, Wells 2005）
  // ── 見せ方のために決めた数 ──
  足あとの濃さ = 1.0;
  風下への広がり = 1.0;
  匂いの名ごり = 3.4; // 秒。嗅いだ匂いが、うすれるまで
  低さ = 0.55;        // m。この高さより上には、匂いがあまり無いことにする

  // P 気づく：足あとに残った匂いと、風に乗って流れる匂い。光は受けとらない
  // 二人と一ぴきぶん。匂いの減り方は、地面や天気で変わるので、数は決めていない
  // 嗅ぐと、匂いのある空気が、鼻の奥へ運ばれる（Craven ほか 2010）。歩く間は、嗅ぎつづける
  P(ba) {
    const 嗅ぐ = max(ba.うごき, ba.声の強さ * exp(-ba.声からの秒 / this.匂いの名ごり));
    const ひとり目 = ba.足あと1 * this.足あとの濃さ * 嗅ぐ + ba.漂い1 * this.風下への広がり * 嗅ぐ;
    const ふたり目 = ba.足あと2 * this.足あとの濃さ * 嗅ぐ + ba.漂い2 * this.風下への広がり * 嗅ぐ;
    const いぬ = ba.足あと3 * this.足あとの濃さ * 嗅ぐ + ba.漂い3 * this.風下への広がり * 嗅ぐ;
    const 土地 = (ba.物の匂い * (0.3 + ba.肌理) + (0.9 - ba.肌理) * 0.35) * 嗅ぐ;
    const 落ち葉 = ba.落ち葉の漂い * 嗅ぐ;
    return { ひとり目, ふたり目, いぬ, 土地, 落ち葉 };
  }

  // M 意味をつける：人ごとにちがう匂いを、かぎ分ける（Hepper, Wells 2005）
  M(ba, p) {
    const だれか = clamp(max(p.ひとり目, max(p.ふたり目, p.いぬ)), 0, 1);
    const 足あと = smoothstep(0.3, 0.8, max(ba.足あと1, max(ba.足あと2, ba.足あと3)));
    return { だれか, 足あと };
  }

  // R つなげる：続いた足あとの、わずかな差をつなげると、歩いていった向きになる
  R(ba, p, m) {
    const たどった = ba.たどった所;
    const 向き = step(this.向きがわかる足あと, ba.たどった数) * ba.向きの流れ;
    return { たどった, 向き };
  }

  // E まわりのもの：匂いは低い所にたまり、高い所は何も無い
  E(ba, p, m, r) {
    const 低い所 = exp(-max(ba.形の高さ, 0) / this.低さ) * (1 - ba.形のあき) * exp(-ba.形の距離 / 20);
    return { 低い所 };
  }

  // Q 世界を組み立てる：ひとり目を紅、ふたり目を青緑、いぬを金に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 地 = 0.7 - p.土地 * e.低い所 * 0.62;
    const 一 = clamp(p.ひとり目 * (1 + r.向き * 0.8 + r.たどった * 1.6), 0, 2.2);
    const 二 = clamp(p.ふたり目 * (1 + r.向き * 0.8 + r.たどった * 1.6), 0, 2.2);
    const 三 = clamp(p.いぬ * (1 + r.向き * 0.8 + r.たどった * 1.6), 0, 2.2);
    const 葉 = p.落ち葉;
    return [
      地 * exp(-一 * 0.12 - 二 * 1.9 - 三 * 0.16 - 葉 * 0.28),
      地 * exp(-一 * 1.7 - 二 * 0.6 - 三 * 0.75 - 葉 * 0.52) * mix(1, 0.95, e.低い所),
      地 * exp(-一 * 1.05 - 二 * 0.7 - 三 * 2.2 - 葉 * 1.1) * mix(0.96, 0.8, e.低い所),
    ];
  }
}
Kun.ugoku = true;

export const sawari = '足あと';   // 触れた時に、たどる物

export const dai = 'sumi';   // 明るい景色なので、題は墨の字

export const hajimeru = ba => {
  let world;
  world = new Kun(ba);
  return world;
};
