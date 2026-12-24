/* さわれるグローブ：触れる面の一覧と、見せ方の値。長さは mm・実寸。© 2026 mitsulab. All rights reserved. */
const sz = [437.5, 187.5], ME = 1e6;
// 面：R＝土台の曲がり（横・縦）、hk＝高さの地図の幅と中心、view＝見る中心と日ざしの向き（右・上・手前）
export const MEN = {
  ki: { f: "ki", sz, R: [159.155, ME], hk: [14, .5], view: [{ u: 120, v: 94, L: [-.80, .42, .45] }, { u: 318, v: 94, L: [-.74, .52, .46] }] },   // 円周 約 1 m の一本の幹。乾いた側と、苔の側
  ishi: { f: "ishi", sz, R: [430, 300], hk: [14.24, .5], view: [{ u: 236, v: 92, L: [-.78, .42, .46] }] },
  ha: { f: "ha", sz, R: [ME, ME], hk: [7.56, .5], view: [{ u: 122, us: 101, v: 82, L: [-.74, .46, .42] }] },
  kawa: { f: "kawa", sz, R: [ME, ME], hk: [35.04, .5], mz: [8.6, -.078, .012], view: [{ u: 172, v: 92, L: [-.42, .66, .62] }] },             // mz＝水面の高さと、横・縦のかたむき（岸が右）
  suna: { f: "suna", sz, R: [ME, ME], hk: [10.2, .5], suna: 1, view: [{ u: 212, v: 94, vp: 104, L: [-.66, .56, .50] }] },
};
const Q = { hidari: [1, .885, .73] };
// 触れる物。cam＝[PC, スマホ] の見える幅（mm）、chi＝0 立っている幹〜1 地面、p＝手ごたえの値（模式。depth＝指が感じる起伏の大きさ mm、kome＝こすれる粒の間 mm、suri＝その強さ）、kubo＝へこみ方
export const MONO = [
  { id: "juhi", na: "樹皮", men: "ki", k: 0, chi: 0, haba: [236, 86], tilt: 0, Lc: Q.hidari, Li: 2.7, sora: .19, snd: "bark", kubo: "", p: { hard: .78, rough: .8, depth: 5, kome: 4.2, suri: .24, fric: .7, spring: .15, warm: .65 },
    yobi: "木の幹。乾いた側", toi: "この木の、うしろ側は？", tsugi: "koke" },
  { id: "koke", na: "苔", men: "ki", k: 1, chi: 0, haba: [236, 86], tilt: 0, Lc: [1, .88, .71], Li: 2.7, sora: .21, snd: "moss", kubo: "koke", p: { hard: .25, rough: .35, depth: 5, kome: 4.6, suri: .17, fric: .5, spring: .55, warm: .6, wet: .6 },
    yobi: "同じ木の、うしろ側", toi: "どうして、こちら側だけ？", kotae: "苔には、根がない。からだの表面で、水を受けとる。" },
  { id: "ishi", na: "石", men: "ishi", k: 0, chi: .6, haba: [232, 86], tilt: .12, Lc: Q.hidari, Li: 2.5, sora: .20, snd: "stone", kubo: "", p: { hard: .98, rough: .5, depth: 1.1, kome: 3.0, suri: .22, fric: .5, spring: .02, warm: .12 },
    yobi: "大きな石", toi: "木と同じ温度でも、石は冷たく感じる。どうして？", kotae: "手の熱を、木よりはやく、うばうから。" },
  { id: "ochiba", na: "落ち葉", men: "ha", k: 0, chi: 1, haba: [232, 88], tilt: .20, Lc: [1, .88, .71], Li: 3.1, sora: .24, snd: "leaves", kubo: "ha", p: { hard: .4, rough: .9, depth: 1.7, kome: 2.6, suri: .30, fric: .75, spring: .35, warm: .55, wet: .3 },
    yobi: "つもった落ち葉", toi: "すじがとび出しているのは、葉のおもて？ うら？", kotae: "たいていは、うら。水と糖の通り道が、指で読める。" },
  { id: "mizu", na: "水ぎわ", men: "kawa", k: 0, chi: 1, haba: [246, 96], tilt: .34, Lc: [1, .90, .76], Li: 2.5, sora: .30, snd: "stone", mizu: 1, kubo: "", p: { hard: .96, rough: .3, depth: 6, kome: 6, suri: .12, fric: .35, spring: .02, warm: .1, wet: .8 },
    yobi: "川の水ぎわ", toi: "ぬれた石は、どうして色が濃い？", kotae: "水の膜が、光を石のほうへはね返す。目に届く光が、減る。" },
  { id: "suna", na: "砂", men: "suna", k: 0, chi: 1, haba: [232, 86], tilt: .24, Lc: [1, .89, .74], Li: 2.4, sora: .27, snd: "soil", kubo: "suna", p: { hard: .3, rough: .6, depth: 1, kome: 1.7, suri: .27, fric: .55, spring: .05, warm: .7 },
    yobi: "浜の、かわいた砂", toi: "下から出てきた砂は、どうして色がちがう？", kotae: "しめっている。粒と粒を、水がつないでいる。" },
];
export const SOTO = {
  juhi: "画面を閉じて、近くの木の幹に、手のひらを当ててみてください。目を閉じると、何が分かりますか。", koke: "画面を閉じて、近くの木を、ぐるりと一周してみてください。苔は、どちら側についていますか。", ishi: "画面を閉じて、日かげの石と、すぐそばの木に、続けて触れてみてください。どちらが、ひんやりしますか。",
  ochiba: "画面を閉じて、落ち葉を一枚、拾ってみてください。すじは、どちらの面に出ていますか。", mizu: "川や海の近くに行ったら、乾いた石を一つ、水につけてみてください。", suna: "海や川の近くに行ったら、乾いた砂と、濡れた砂を、指で押してみてください。どちらが、指を押し返しますか。",
};
// 木立の光（mossy_forest・CC0 から）：球面調和の 9 つ
export const SH = [[2.8378, 3.5449, 4.4851], [1.9846, 2.5374, 3.4803], [-0.0487, -0.0261, 0.0629], [-0.6814, -0.9293, -1.2702], [-0.3165, -0.4496, -0.6799], [-0.047, -0.0351, 0.0031], [-0.3013, -0.4146, -0.6357], [-0.2031, -0.2564, -0.3654], [-0.2257, -0.2973, -0.4937]];
// しくみと出典（≡ の中）
export const TENKYO = `
<h3>触れるもの</h3>
<p>樹皮・苔・石・落ち葉・水ぎわは、<a href="https://polyhaven.com/" target="_blank" rel="noopener">Poly Haven</a> の CC0 の写真測量（Tree Bark 03・Rock Boulder Dry・Ganges River Pebbles・Dry Decay Leaves・Mossy Forest）から。砂は、大きさ 約 0.3 mm の粒を一つずつ計算で並べ、川の小石をうずめたものです。水面の波、底の光、指で砂がくずれる形も、計算です。</p>
<h3>苔は、どちら側に</h3>
<p>苔には維管束植物のような根がなく、茎と葉の表面全体で水と養分を受けとります（Proctor 2000 ほか）。だから、日が当たりにくく乾きにくい側に多くなります。いつも北側とは限りません。北米の森では、木の南側だけが少なく、ほかの向きには差がなかったという調べもあります（テネシー大学 1985）。</p>
<h3>石は、木よりひんやり</h3>
<p>触れたときの冷たさは、物の温度だけでなく、手の熱をうばう速さで変わります（Bergmann Tiest &amp; Kappers 2009, <i>Atten. Percept. Psychophys.</i> 71:481–489）。</p>
<h3>ぬれた石の色</h3>
<p>石の表面で散らばった光の一部が、水の膜の内がわではね返されて石にもどり、吸われる分がふえます（Lekner &amp; Dorf 1988, <i>Appl. Opt.</i> 27:1278–1280）。</p>
<h3>葉のすじ</h3>
<p>葉のすじ（葉脈）は、根からの水と、葉でつくった糖の通り道です（OpenStax, <i>Biology 2e</i>, 30.4）。太いすじは、裏側に盛り上がっている葉が多くあります。</p>
<h3>乾いた砂、しめった砂</h3>
<p>乾いた砂の山は、およそ 35 度より急になると、くずれます。ごく薄い水の膜でも、粒どうしがくっつき、くずれにくくなります（Hornbaker ほか 1997, <i>Nature</i> 387:765）。</p>
<h3>指の細かさ</h3>
<p>人の指は、なぞると、高さ 約 10 ナノメートルのしわのある面と、なめらかな面を区別できたという実験があります（Skedung ほか 2013, <i>Sci. Rep.</i> 3:2617）。</p>
<h3>ほかの生き物の「ふれる」</h3>
<p>サメやエイは、水の中の弱い電場を感じます（Josberger ほか 2016, <i>Sci. Adv.</i> 2:e1600112）。ミツバチは、帯電した仲間の動きがつくる電場を、触角で感じとります（Greggers ほか 2013, <i>Proc. R. Soc. B</i> 280:20130528）。</p>
<h3>触れた音・形の保存</h3>
<p>音は <a href="https://freesound.org/" target="_blank" rel="noopener">Freesound</a> の CC0 の録音から。「いまの形を保存」は、見えている面の 10 cm 四方の凹凸を、3D プリント用の形（STL）にして、この端末に保存します。どこにも送りません。</p>
<p>写真から自分で手ざわりをつくる、前の道具は<a href="studio.html">こちら</a>。</p>
<p>© 2026 mitsulab. All rights reserved.</p>`;
