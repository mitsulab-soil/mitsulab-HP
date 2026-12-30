import { Model } from './Model.js';
import { cos, max, mix, smoothstep } from '../js/kotowari.js';

export class Nae extends Model {
  // ── 研究で分かっている数 ──
  // 葉は赤い光を吸い、遠赤の光（人の目のはしの、外の赤）をはね返す
  ひらけた所の比 = 1.2;   // 赤 ÷ 遠赤。日なた（Huber ほか 2021）
  葉のかげの比 = 0.1;     // 赤 ÷ 遠赤。いちばん深い葉かげ（同 2021）
  // ── 見せ方のために決めた数 ──
  のびる早さ = 0.35;      // 何日もかかることを、数秒にちぢめた
  いきつぎ = 0.10;        // 光が、すきまへ寄っていく波の速さ
  // 木や道の形は、どこの景色か分かるように残した。ナエが、形を見ているのではない

  // P 気づく：赤と遠赤の、二つの光の量
  P(ba) {
    const ひらけた光 = ba.ひらけた光;
    const 葉の光 = ba.葉がはね返す光;
    const 赤 = ひらけた光 * this.ひらけた所の比 + 葉の光 * this.葉のかげの比;
    const 遠赤 = ひらけた光 + 葉の光 + ba.横からとどく光 * 0.7;
    return { 赤, 遠赤, ひらけた光, 葉の光 };
  }

  // M 意味をつける：比が下がると、となりに葉がいる。かげになる前に、横からの光で分かる（Ballaré ほか 1990）
  M(ba, p) {
    const 比 = p.赤 / max(p.遠赤, 0.02);
    const となりの葉 = 1 - smoothstep(0.4, 0.8, 比);
    return { 比, となりの葉 };
  }

  // R つなげる：遠赤の多いほうをさけて、葉の無いほうへ、茎をのばす（Novoplansky ほか 1990、Ballaré ほか 1992）
  R(ba, p, m) {
    const とどいた = smoothstep(0, 0.6, ba.秒 * this.のびる早さ + 0.25 - ba.すきまからの遠さ);
    const 波 = 0.5 + 0.5 * cos(6.283 * (ba.すきまからの遠さ * 0.8 + ba.秒 * this.いきつぎ));
    const のびる先 = (1 - m.となりの葉) * mix(0.55, 1, とどいた) * mix(0.80, 1.08, 波) * mix(1.12, 0.84, ba.すきまからの遠さ);
    const さける = m.となりの葉 * mix(1.15, 0.75, 波);
    const 奥 = smoothstep(0.1, 0.9, ba.すきまからの遠さ);
    return { のびる先, さける, 奥 };
  }

  // E まわりのもの：幹や石や灯籠は、二つの光のすくない所。立った柱になる
  E(ba, p, m, r) {
    const くらい柱 = ba.光のすくない面;
    const 濃淡 = mix(0.62 + 0.72 * ba.肌理, 1, ba.空);
    return { くらい柱, 濃淡 };
  }

  // Q 世界を組み立てる：色は二つだけ。葉の光を深い紅、ひらけた光を若い黄緑に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 紅 = p.葉の光 * r.さける;
    const 若 = p.ひらけた光 * r.のびる先 * e.濃淡;
    const 柱 = 0.025 + 0.30 * e.くらい柱;
    return [
      紅 * (0.46 + 0.16 * 紅) + 若 * mix(0.88, 0.60, r.奥) + 柱 * 1.10,
      紅 * (0.010 + 0.13 * 紅) + 若 * mix(0.98, 0.84, r.奥) + 柱 * 0.92,
      紅 * (0.045 + 0.15 * 紅) + 若 * mix(0.48, 0.20, r.奥) + 柱 * 0.78,
    ];
  }
}
Nae.ugoku = true;

// 場の量（場の葉・空・地面の光から計算して、画に焼いた物。_dev/go5/ga_nae.py）
export const ga = 'nae/moreru';
export const ku = (a, sp) => { a[0] = sp ? .5 : 1.6; a[1] = sp ? .508 : .515; };
export const ryo = {
  ひらけた光: ['q2(ko(gQ).g)', s => s.ko(s.u, s.v)[1] ** 2, 'ひらけた空から来る光と、地面にとどいた分'],
  葉がはね返す光: ['(q2(ko(gQ).r)*1.3)', s => s.ko(s.u, s.v)[0] ** 2 * 1.3, '葉がはね返した光'],
  光のすくない面: ['q2(ko(gQ).b)', s => s.ko(s.u, s.v)[2] ** 2, '幹や石の、にぶいはね返り'],
  横からとどく光: ['(gB>0&&gB<8&&gB!=6?.75*exp(-max(0.,7.5-abs(gP.x-.2))/2.3):0.)', s => s.ru > 0 && s.ru < 8 && s.ru !== 6 ? .75 * Math.exp(-Math.max(0, 7.5 - Math.abs(s.p[0] - .2)) / 2.3) : 0, '横の葉むらから、地面へとどく遠赤'],
  すきまからの遠さ: ['length(vec2((gQ.x-uC.y)*uC.w,gQ.y-uC.z+.1))/max(.61,.5*uC.w+.25)', s => Math.hypot((s.u - .502) * s.ku[0], s.v - s.ku[1] + .1) / Math.max(.61, .5 * s.ku[0] + .25), '道のおくの、すきまからの遠さ（0〜1）'],
};

export const ronbun = [
  { a: 'Ballaré CL, Scopel AL, Sánchez RA', y: 1990, t: 'Far-red radiation reflected from adjacent leaves: an early signal of competition in plant canopies', j: 'Science 247:329–332', u: 'https://doi.org/10.1126/science.247.4940.329', d: 'かげになる前に、となりの葉の光で、茎が早くのびること' },
  { a: 'Novoplansky A, Cohen D, Sachs T', y: 1990, t: 'How portulaca seedlings avoid their neighbours', j: 'Oecologia 82:490–493', u: 'https://doi.org/10.1007/BF00319791', d: '遠赤の多いほうをさけて、のびること' },
  { a: 'Ballaré CL, Scopel AL, Radosevich SR, Kendrick RE', y: 1992, t: 'Phytochrome-mediated phototropism in de-etiolated seedlings', j: 'Plant Physiol 100:170–177', u: 'https://doi.org/10.1104/pp.100.1.170', d: '葉どうしのすきまへ、茎が曲がること' },
  { a: 'Huber M ほか', y: 2021, t: 'Light signalling shapes plant–plant interactions in dense canopies', j: 'Plant Cell Environ 44:1014–1029', u: 'https://doi.org/10.1111/pce.13912', d: '日なたと葉かげの、赤と遠赤の比' },
];

export const hajimeru = ba => {
  let world;
  world = new Nae(ba);
  return world;
};
