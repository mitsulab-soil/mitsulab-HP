import { Model } from './Model.js';
import { abs, clamp, exp, max, mix, smoothstep, step } from '../js/kotowari.js';

export class Fumi extends Model {
  // ── 史料から分かっていること ──
  // 『江戸名所図会』（1834〜1836年）の「氷川宮大門先」に、松の並木・鳥居・立石・人・馬が描かれている
  // 絵の字「並木 十八丁」。一丁は、およそ109m だから、並木は 1.9km ほど
  // 池の橋が朱塗りだったことは、別の本（『新編武蔵風土記稿』）にある
  // ── 見せ方のために決めた数 ──
  立ち上がる秒 = 2.4;   // 鳥居のまわりから、外へ
  読む秒 = 1.1;         // くずし字から、つぎの読みへうつる間
  いまの残り = 0.50;    // 紙の下に、いまの参道の色を、どれだけ残すか

  // P 気づく：いまの参道に当たる光。その上に、本に描かれた線と、書かれた字。本に無い線は、足さない
  P(ba) {
    const 出た = smoothstep(ba.描く順, ba.描く順 + 0.22, ba.秒 / this.立ち上がる秒 * 1.25);
    const 松 = ba.昔の頁 * ba.松の所 * 出た;
    const 線 = ba.昔の頁 * (1 - ba.松の所) * 出た;
    const 水 = ba.つぎの頁;
    const 橋 = ba.橋の所;
    const 赤 = ba.赤;
    const 緑 = ba.緑;
    const 青 = ba.青;
    const 空 = ba.空;
    return { 松, 線, 水, 橋, 赤, 緑, 青, 空 };
  }

  // M 意味をつける：触れた物の名を、本の中でさがす。くずし字 → 読みかけ → 今の字
  M(ba, p) {
    const 木 = step(15.5, ba.触れた番号) * step(ba.触れた番号, 24.5) + step(7.5, ba.触れた番号) * step(ba.触れた番号, 8.5);
    const 鳥居 = step(31.5, ba.触れた番号) * step(ba.触れた番号, 32.5);
    const 池 = step(0.5, ba.触れた番号) * step(ba.触れた番号, 7.5) + step(10.5, ba.触れた番号) * step(ba.触れた番号, 12.5);
    const 題 = 1 - 木 - 鳥居 - 池;
    const 読む字 = 題 + 鳥居 * 2 + 木 * 3 + 池 * 4;
    const 読んだ秒 = max(ba.触れてからの秒, step(ba.触れた番号, -0.5) * (ba.秒 - 1));
    const 読みかけ = mix(ba.くずし字, ba.読む途中, smoothstep(this.読む秒, this.読む秒 * 1.7, 読んだ秒));
    const 読めた = mix(読みかけ, ba.今の字, smoothstep(this.読む秒 * 2.2, this.読む秒 * 2.9, 読んだ秒));
    const 余白 = (題 * ba.題のまわり + 鳥居 * ba.鳥居の字のまわり + 木 * ba.並木の字のまわり + 池 * ba.池の字のまわり) * smoothstep(0, 0.35, 読んだ秒);
    const 字 = smoothstep(0.42, 0.56, 読めた) * step(abs(ba.字の名 - 読む字), 0.5) * smoothstep(0, 0.35, 読んだ秒);
    return { 木, 鳥居, 池, 余白, 字 };
  }

  // R つなげる：いまここにある物と、同じ道に描かれた物。道に触れると、本のつぎの頁の、池へ
  R(ba, p, m) {
    const めくる = mix(ba.前の頁, m.池, smoothstep(0, 1.1, ba.触れてからの秒));
    const 松並木 = p.松 * (1 - 0.93 * めくる) * (1 - 0.5 * m.鳥居) * (1 - m.余白);
    const 道の物 = p.線 * (1 - 0.93 * めくる) * (1 - 0.4 * m.木) * (1 - m.余白);
    const 橋 = p.水 * p.橋 * めくる;
    const 波 = p.水 * (1 - p.橋) * めくる * (1 - m.余白);
    return { 松並木, 道の物, 橋, 波 };
  }

  // E まわりのもの：紙と、紙ごしに見える、いまの参道の明るさ（石だたみ、幹、木もれ日）
  E(ba, p, m, r) {
    const 紙 = 0.94 + 0.06 * ba.紙のむら;
    const 明るさ = p.赤 * 0.3 + p.緑 * 0.6 + p.青 * 0.1;
    const いま = 紙 * mix(0.24 + 0.84 * smoothstep(0, 1.1, 明るさ), 1.06, p.空);
    const 残り = this.いまの残り * (1 - p.空);
    return { 紙, いま, 残り };
  }

  // Q 世界を組み立てる：いまの参道が透ける紙に、墨をのせる。墨がのるほど、光は返らない
  Q(p, m, r, e) {
    const 墨 = clamp(max(max(r.松並木, r.道の物) + r.波, m.字), 0, 1);
    return [
      mix(1.58 * e.いま, p.赤 * 1.10 * e.紙, e.残り) * exp(-墨 * 3.5 - r.橋 * 1.3),
      mix(1.36 * e.いま, p.緑 * 1.02 * e.紙, e.残り) * exp(-墨 * 3.4 - r.橋 * 3.4),
      mix(0.95 * e.いま, p.青 * 0.78 * e.紙, e.残り) * exp(-墨 * 3.0 - r.橋 * 3.8),
    ];
  }
}
Fumi.ugoku = true;

export const ga = ['fumi/sumi', 'fumi/moji'];
export const dai = 'sumi';   // 紙が明るいので、題は墨の字
export const karada = 'ba/fumi/kobi.bin';
export const ryo = {
  昔の頁: ['ko(vec2(gQ.x,min(gQ.y,.999)*.5)).r', s => s.ko(s.u, s.v * .5)[0], '本の画の、墨の濃さ'],
  松の所: ['max(ko(vec2(gQ.x,min(gQ.y,.999)*.5)).a*2.-1.,0.)', s => Math.max(0, s.ko(s.u, s.v * .5)[3] * 2 - 1), 'その墨が、松や杉か'],
  つぎの頁: ['ko(vec2(gQ.x,max(gQ.y,.001)*.5+.5)).r', s => s.ko(s.u, s.v * .5 + .5)[0], '本のつぎの頁の、池と橋の墨'],
  橋の所: ['max(ko(vec2(gQ.x,max(gQ.y,.001)*.5+.5)).a*2.-1.,0.)', s => Math.max(0, s.ko(s.u, s.v * .5 + .5)[3] * 2 - 1), 'その墨が、橋か'],
  題のまわり: ['fumiYo(vec4(.752,.232,.030,.135),vec4(.499,.183,.055,.110))', s => 0, '題の字の、まわりの紙'],
  鳥居の字のまわり: ['fumiYo(vec4(.700,.164,.030,.135),vec4(.244,.610,.050,.077))', s => 0, '鳥居の字の、まわりの紙'],
  並木の字のまわり: ['fumiYo(vec4(.262,.156,.045,.118),vec4(.751,.731,.070,.103))', s => 0, '並木の字の、まわりの紙'],
  池の字のまわり: ['fumiYo(vec4(.400,.699,.030,.112),vec4(.252,.746,.048,.068))', s => 0, '池の字の、まわりの紙'],
  描く順: ['fumiJun()', s => 0, '線があらわれる順。鳥居から遠いほど、あと'],
  くずし字: ['ko2(gQ).r', s => 0, '版本に彫られた字'],
  読む途中: ['ko2(gQ).g', s => 0, '機械が読めた所まで'],
  今の字: ['ko2(gQ).b', s => 0, 'いまの字'],
  字の名: ['floor(ko2(gQ).a*4.+.5)', s => 0, 'どの字か'],
  前の頁: ['(ku(0).x*step(-.5,gFk.x))', s => s.ku[0], '触れる前に、めくっていた分'],
  紙のむら: ['fumiKami()', s => .5, '紙の、うすいむら'],
};
export const glsl = `float fumiKami(){return nn(gQ*vec2(9.,5.))*.35+nn(gQ*vec2(uC.w*520.,46.)+7.)*.40+nn(gQ*vec2(uC.w*300.,300.))*.25;}
float fumiYo(vec4 a,vec4 b){vec4 r=uC.w<1.?b:a;vec2 q=abs(gQ-r.xy)/r.zw;return .94*(1.-smoothstep(.85,1.3,pow(pow(q.x,3.)+pow(q.y,6.),.25)));}
float fumiJun(){vec2 d=(gQ-vec2(.492,.52))*vec2(uC.w,1.);return length(d)*.85+.12*nn(gQ*vec2(uC.w,1.)*7.);}`;
export const ronbun = [
  { a: '斎藤長秋 著、長谷川雪旦 画', y: '1834〜1836', t: '江戸名所図会 7巻［13］', j: '国立国会図書館デジタルコレクション、コマ81〜84。画と字は、ここから加工して作成', u: 'https://dl.ndl.go.jp/pid/2559052', d: '松の並木・鳥居・立石・池と橋の画。字「並木 十八丁」「鳥居立石あり」「みたらし」' },
  { a: '秋里籬島 編、西村中和 画', y: 1805, t: '木曽路名所図会 6巻［5］（巻之四）', j: '国立国会図書館デジタルコレクション', u: 'https://dl.ndl.go.jp/pid/14210011', d: '松の並木が十八町つづくこと。反り橋' },
  { a: '内務省地理局', y: 1884, t: '新編武蔵風土記稿 巻151〜154', j: '国立国会図書館デジタルコレクション', u: 'https://dl.ndl.go.jp/pid/764000', d: '松・杉・雑木の並木。池の橋が朱塗りだったこと' },
];

/* 触れるたびに、いま開いている頁から、つづきを始める */
let mae = {};
const ike = g => g > 0 && g < 8 || g > 10 && g < 13;
export const fureta = (S, b, a) => {
  if (mae.w !== S.world) mae = { p: 0, t: 0, m: 0 };
  const T = b._.T, x = clamp((T - mae.t) / 1.1, 0, 1);
  a[0] = mix(mae.p, mae.m, x * x * (3 - 2 * x)); mae = { w: S.world, p: a[0], t: T, m: +ike(b._.ru === 0 ? 0 : b._.g) };
};

export const hajimeru = ba => {
  let world;
  world = new Fumi(ba);
  return world;
};
