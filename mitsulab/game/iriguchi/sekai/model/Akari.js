import { Model } from './Model.js';
import { max, mix, smoothstep } from '../js/kotowari.js';

export class Akari extends Model {
  // ── 研究で分かっている数 ──
  太陽の幅 = 0.0093;   // 太陽は点でなく、見かけ半度ほどの円。影のふちは、枝まで遠いほどぼける（Miller, Norman 1971）
  // 夜のスズメガは、人には色が無い暗さでも、色を見分けた。少ない光を、まとめて集めるらしい（Kelber ほか 2002）
  // ── 見せ方のために決めた数 ──
  暗さになれる = 0.04; // 影の中の光を、この量を中心にして見る。ほんとうの単位ではない
  色の濃さ = 1.5;
  低い枝 = 5;          // m。これより近い枝の影は、藍のまま
  高い枝 = 21;         // m

  // P 気づく：影の中の、少ない光を集める。強い光は、白くあふれて読めない
  P(ba) {
    const まぶしい = 1 - ba.影の濃さ;
    const 赤 = ba.影の赤 / (ba.影の赤 + this.暗さになれる);
    const 緑 = ba.影の緑 / (ba.影の緑 + this.暗さになれる);
    const 青 = ba.影の青 / (ba.影の青 + this.暗さになれる);
    return { まぶしい, 赤, 緑, 青 };
  }

  // M 意味をつける：ふちが、くっきりなら近い枝の影。ぼけていれば、高い枝の影
  M(ba, p) {
    const 影 = ba.影の濃さ * ba.まとめた形;
    const ふちのぼけ = ba.影の枝まで * this.太陽の幅;
    const 高さ = smoothstep(this.低い枝 * this.太陽の幅, this.高い枝 * this.太陽の幅, ふちのぼけ);
    return { 影, ふちのぼけ, 高さ };
  }

  // R つなげる：影から、光をさえぎった枝をとおって、太陽のほうへもどる
  R(ba, p, m) {
    const もどる道 = ba.影から太陽;
    const ふち = 4 * m.影 * (1 - m.影);
    return { もどる道, ふち };
  }

  // E まわりのもの：空の光は、影の中まで入ってくる。だから影は、まっくらではない
  E(ba, p, m, r) {
    const 空から = 0.30 + 2.1 * (p.赤 + p.緑 + p.青) / 3;
    const 紙 = 0.93 + 0.08 * smoothstep(0.1, 0.7, ba.肌理);
    return { 空から, 紙 };
  }

  // Q 世界を組み立てる：まぶしい所を白い紙、近い枝の影を藍、高い枝の影を蘇芳、ふちを琥珀に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 平ら = (p.赤 + p.緑 + p.青) / 3 + 0.02;
    const 赤 = max(0.1, 1 + (p.赤 / 平ら - 1) * this.色の濃さ) * e.空から * mix(0.026, 0.128, m.高さ);
    const 緑 = max(0.1, 1 + (p.緑 / 平ら - 1) * this.色の濃さ) * e.空から * mix(0.060, 0.050, m.高さ);
    const 青 = max(0.1, 1 + (p.青 / 平ら - 1) * this.色の濃さ) * e.空から * mix(0.200, 0.088, m.高さ);
    const 道 = r.もどる道;
    return [
      mix(mix(1.00 * e.紙, 赤, m.影) + r.ふち * 0.10, 1.05, 道),
      mix(mix(0.96 * e.紙, 緑, m.影) + r.ふち * 0.03, 0.74, 道),
      mix(mix(0.89 * e.紙, 青, m.影) * (1 - r.ふち * 0.24), 0.30, 道),
    ];
  }
}

// 場の量（影の濃さと、枝までの距離は、光の道をさかのぼって計算し、画に焼いた物。_dev/akari_kage.py）
export const ga = 'akari/kage';
const kage = c => s => s.R[c] * s.ao * [.235, .285, .375][c];
export const ryo = {
  影の濃さ: ['ko(gQ).r', s => s.ko(s.u, s.v)[0], '日の光が、どれだけさえぎられたか'],
  影の枝まで: ['(ko(gQ).g*32.)', s => s.ko(s.u, s.v)[1] * 32, '光をさえぎった枝までの距離'],
  まとめた形: ['ko(gQ).b', s => s.ko(s.u, s.v)[2], 'そこに、物があるか'],
  影の赤: ['(sqrt(gR.g*gRw.g)*gRw.r/max(gRw.g,.01)*gAw*.235)', kage(0), '影の中の赤い光'],
  影の緑: ['(sqrt(gR.g*gRw.g)*gAw*.285)', kage(1), '影の中の緑の光'],
  影の青: ['(sqrt(gR.g*gRw.g)*gRw.b/max(gRw.g,.01)*gAw*.375)', kage(2), '影の中の青い光'],
  影から太陽: ['akariMichi()', s => 0, '影から太陽へ、もどる道'],
};
// 影の一点から見た太陽は円なので、道は、上へ行くほどひろがる
export const glsl = `float akariMichi(){if(uHs<=0.||!gKo)return 0.;vec2 a=vec2(uHm.x*uC.w,uHm.y),b=vec2(uHm.z*uC.w,uHm.w),p=vec2(gQ_.x*uC.w,gQ_.y),d=b-a;float t=dot(p-a,d)/dot(d,d),q=length(p-a-d*max(t,0.)),w=.012+.15*clamp(t,0.,1.2),e=.05*exp(-q2(length(p-a)/.02));return min(1.,(exp(-q2(q/w))*.8*smoothstep(uHs*1.3,uHs*1.3-.5,t)*smoothstep(-.03,.03,t)*mix(1.,.35,clamp(t,0.,1.))+e*12.));}`;
export const sawari = '影';
export const dai = 'sumi';

export const ronbun = [
  { a: 'Kelber A, Balkenius A, Warrant EJ', y: 2002, t: 'Scotopic colour vision in nocturnal hawkmoths', j: 'Nature 419:922–925', u: 'https://doi.org/10.1038/nature01065', d: '星明かりほどの暗さでも、色を見分けること' },
  { a: 'Miller EE, Norman JM', y: 1971, t: 'A Sunfleck Theory for Plant Canopies II. Penumbra Effect: Intensity Distributions along Sunfleck Segments', j: 'Agron J 63:739–743', u: 'https://doi.org/10.2134/agronj1971.00021962006300050025x', d: '太陽が半度ほどの幅を持つので、葉が高いほど、影のふちがぼけること' },
];

export const hajimeru = ba => {
  let world;
  world = new Akari(ba);
  return world;
};
