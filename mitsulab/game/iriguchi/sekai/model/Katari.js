import { Model } from './Model.js';
import { clamp, exp, max, mix, pow, sin, smoothstep, step } from '../js/kotowari.js';

export class Katari extends Model {
  // ── 研究と本から分かっていること ──
  // 先に言葉を聞くと、おなじ物の分かり方が変わる（Bransford, Johnson 1972）
  // 見沼は、享保十二年（1727）からの工事で、沼から田んぼになった（『江戸名所図会』『大宮市史 第五巻』）
  // ── 見せ方のために決めた数 ──
  話す秒 = 5.5;       // 話が進み、雲が竜に見えてくるまで
  ひく秒 = 1.8;       // 話の無い物に触れると、水がひくまで
  日の低さ = 0.13;    // 夕焼けの色が、のこる高さ
  かすむ距離 = 70;    // m。遠い所が、夕方の空気にかすむ
  水の澄み = 0.5;     // 水の底の石が、どれだけ見えるか

  // P 気づく：参道の石や幹に、低い日と空の光が当たった色。それから、水が来られる低い所
  P(ba) {
    const 赤 = ba.返す赤 * (ba.日なた * 2.10 + ba.空の光 * 0.62);
    const 緑 = ba.返す緑 * (ba.日なた * 1.02 + ba.空の光 * 0.60);
    const 青 = ba.返す青 * (ba.日なた * 0.44 + ba.空の光 * 0.74);
    const 空 = ba.空;
    const 低い所 = ba.低い地面;
    return { 赤, 緑, 青, 空, 低い所 };
  }

  // M 意味をつける：触れた物に、本にのこった話があるか。石と灯籠と鳥居の話は、まだ知らない
  M(ba, p) {
    const まだ = step(3.5, ba.触れた番号) * step(ba.触れた番号, 5.5) + step(31.5, ba.触れた番号) * step(ba.触れた番号, 39.5);
    const 話 = 1 - まだ;
    const 聞いた秒 = max(ba.触れてからの秒, step(ba.触れた番号, -0.5) * (ba.秒 - 1.5));
    return { 話, 聞いた秒 };
  }

  // R つなげる：聞いた話と、いま見えている物。話が進むと、雲は竜に見え、沼は足もとまで来る
  R(ba, p, m) {
    const 進み = mix(ba.前の進み, m.話, smoothstep(0, mix(this.ひく秒, this.話す秒, m.話), m.聞いた秒));
    const 前線 = 80 * exp(-進み * 5.2) * ba.岸のうねり;
    const 沼 = p.低い所 * smoothstep(前線, 前線 * 1.3, ba.平らな距離) * smoothstep(0, 0.08, 進み);
    const ぬれ = p.低い所 * smoothstep(前線 * 0.7, 前線 * 1.05, ba.平らな距離) * smoothstep(0, 0.08, 進み);
    const 雲 = mix(ba.雲, ba.竜の雲, 進み);
    const 水の雲 = mix(ba.水の雲, ba.水の竜, 進み);
    return { 沼, ぬれ, 雲, 水の雲 };
  }

  // E まわりのもの：日が暮れる前の光。低い空はだいだい、高い空は水の青。水は、浅い角度ほど空をうつす
  E(ba, p, m, r) {
    const 夕 = exp(-ba.空の高さ / this.日の低さ);
    const 水の夕 = exp(-ba.水の空の高さ / this.日の低さ);
    const かすみ = (1 - exp(-ba.距離 / this.かすむ距離)) * 0.42;
    const うつり = 0.16 + 0.80 * pow(1 - ba.見おろし, 2.2);
    const 映る赤 = ba.映る赤 + ba.映る空 * mix(mix(0.24, 1.75, 水の夕), 1.62, r.水の雲 * 0.8);
    const 映る緑 = ba.映る緑 + ba.映る空 * mix(mix(0.47, 0.86, 水の夕), 0.68, r.水の雲 * 0.8);
    const 映る青 = ba.映る青 + ba.映る空 * mix(mix(0.78, 0.44, 水の夕), 0.36, r.水の雲 * 0.8);
    return { 夕, かすみ, うつり, 映る赤, 映る緑, 映る青 };
  }

  // Q 世界を組み立てる：夕方の光の参道に、空と、話の沼をかさねる
  Q(p, m, r, e) {
    const 石 = 1 - r.ぬれ * (1 - this.水の澄み);
    const 映り = r.沼 * e.うつり;
    const 赤 = mix(mix(p.赤, 1.20, e.かすみ) * 石, e.映る赤, 映り);
    const 緑 = mix(mix(p.緑, 0.62, e.かすみ) * mix(石, 1, r.沼 * 0.12), e.映る緑, 映り);
    const 青 = mix(mix(p.青, 0.34, e.かすみ) * mix(石, 1, r.沼 * 0.30), e.映る青, 映り);
    return [
      mix(赤, mix(mix(0.24, 1.75, e.夕), 1.75, r.雲 * 0.92), p.空),
      mix(緑, mix(mix(0.47, 0.86, e.夕), 0.62, r.雲 * 0.92), p.空),
      mix(青, mix(mix(0.78, 0.44, e.夕), 0.30, r.雲 * 0.92), p.空),
    ];
  }
}
Katari.ugoku = true;

export const ga = ['katari/kumo', 'katari/mizu'];
export const karada = 'ba/katari/kobi.bin';
export const ryo = {
  返す赤: ['gR.r', s => s.R[0], '物が返す、赤い光の割合'],
  返す緑: ['gR.g', s => s.R[1], '物が返す、緑の光の割合'],
  返す青: ['gR.b', s => s.R[2], '物が返す、青い光の割合'],
  低い地面: ['ko(gQ).b', s => s.ko(s.u, s.v)[2], '水が来られる、低くて平らな所'],
  雲: ['ko(gQ).r', s => s.ko(s.u, s.v)[0], '夕方の雲'],
  竜の雲: ['ko(gQ).g', s => s.ko(s.u, s.v)[1], 'おなじ雲が、竜に見える時の形'],
  水の雲: ['katK().r', s => 0, '水にうつる雲'],
  水の竜: ['katK().g', s => 0, '水にうつる、竜の形の雲'],
  映る赤: ['katM().r', s => 0, '水にうつる、幹や鳥居の赤い光'],
  映る緑: ['katM().g', s => 0, '水にうつる、幹や鳥居の緑の光'],
  映る青: ['katM().b', s => 0, '水にうつる、幹や鳥居の青い光'],
  映る空: ['katM().a', s => 0, '水に、空がうつる所'],
  前の進み: ['(ku(0).x*step(-.5,gFk.x))', s => s.ku[0], '触れる前に、話がどこまで進んでいたか'],
  岸のうねり: ['katU()', s => 1, '水ぎわの出入り'],
  平らな距離: ['katZ()', s => s.p[2], '地面を、平らとみた時の距離'],
  見おろし: ['(1.542/length(vec2(1.542,katZ())))', s => 1.542 / Math.hypot(1.542, s.p[2]), '水面を見おろす角度'],
  空の高さ: ['max(uC.z-gQ.y,0.)/uC.x*(uC.w<1.?1.3:1.)', s => Math.max(0, s.p[1] - 1.542) / Math.max(s.p[2], 1), '地平からの高さ'],
  水の空の高さ: ['max(gQ.y-uC.z+katV().y,0.)/uC.x*(uC.w<1.?1.3:1.)', s => 0, '水にうつる空の、地平からの高さ'],
};
/* 水面：波の長さが三つ。遠くて細かすぎる波は、ならして消す（縞や点々を出さない）。空と雲は、地平で折り返してうつす */
export const glsl = `vec2 katVq=vec2(-9.),katVv;vec4 katMm;vec4 katKk;
float katZ(){return min(1.542*uC.x/max(gQ.y-uC.z,.0009),900.);}
float katU(){float z=katZ(),x=(gQ.x-uC.y)*uC.w/uC.x*z;return .60+.95*nn(vec2(x*.30+3.,log2(z)*2.))+.10*sin(x*1.3+gT*.7);}
vec2 katT(vec2 p,float l,float z){float d=z*z*.0011;p/=l;float a=nn(p),s=smoothstep(.55,.12,d/l);return (vec2(nn(p+vec2(.35,0.)),nn(p+vec2(0.,.35)))-a)*s;}
void katY(){if(katVq==gQ)return;katVq=gQ;float z=katZ();vec2 p=vec2((gQ.x-uC.y)*uC.w/uC.x*z,z);p=mat2(.96,.28,-.28,.96)*p;p.x*=.55;
vec2 s=katT(p+vec2(gT*.10,gT*.34),1.9,z)*1.1+katT(p*1.07+vec2(5.-gT*.12,gT*.26),.62,z)*.60+katT(p.yx*vec2(.8,1.)+vec2(gT*.22,9.),.23,z)*.20;s+=(vec2(nn(vec2(gQ.x*7.,log2(z)*8.+gT*.3)),nn(vec2(gQ.x*5.+4.,log2(z)*10.-gT*.24)))-.5)*.09;
katVv=s*vec2(.034,.085)*(uC.w<1.?vec2(1.3,.72):vec2(1.));float d=gQ.y-uC.z;vec2 q=vec2(gQ.x+katVv.x,clamp((d+katVv.y)/(1.-uC.z),.002,.998));vec4 m=ko2(q);katMm=vec4(m.rgb*m.rgb*2.,max(m.a*2.-1.,0.));katKk=ko(vec2(q.x,uC.z-max(d+katVv.y,0.)));}
vec2 katV(){katY();return katVv;}
vec4 katM(){katY();return katMm;}
vec4 katK(){katY();return katKk;}`;
export const ronbun = [
  { a: '斎藤長秋 著、長谷川雪旦 画', y: '1834〜1836（読んだのは1927年の有朋堂文庫版）', t: '江戸名所図会 第3', j: '国立国会図書館デジタルコレクション、コマ86', u: 'https://dl.ndl.go.jp/pid/1174157', d: '三室の龍燈の話と、見沼が享保十二年に新田になったこと' },
  { a: '伊藤龍平', y: 2023, t: 'ヌシ伝承と治水事業―見沼・印旛沼の事例から―', j: '國學院雑誌 124(3)', u: 'https://doi.org/10.57529/0002000116', d: '竜が、工事をする井沢弥惣兵衛をたずねる話（『大宮市史 第五巻』1969年ほか）' },
  { a: '松井真姫子', y: 2023, t: '見沼における寺社を結ぶ竜神行列―都市近郊の地域信仰と祭り―', j: '東アジア文化研究 4', u: 'https://doi.org/10.57529/00001597', d: '明和四年（1767）の由緒書にある、灯りと片目の鯉の話' },
  { a: '藤沢衛彦 編', y: 1917, t: '日本伝説叢書 北武蔵の巻', j: '国立国会図書館デジタルコレクション、コマ124〜126', u: 'https://dl.ndl.go.jp/pid/953564', d: '見沼の、夕暮れの笛の話' },
  { a: 'Bransford JD, Johnson MK', y: 1972, t: 'Contextual prerequisites for understanding', j: 'J Verbal Learn Verbal Behav 11:717–726', u: 'https://doi.org/10.1016/S0022-5371(72)80006-9', d: '先に言葉を聞くと、分かり方や、あとで思い出す事が変わること' },
];

/* 触れるたびに、いまの進みから、つづきを始める（とびとびにしない） */
let mae = {};
const hanashi = g => !(g > 3 && g < 6 || g > 31 && g < 40);
export const fureta = (S, b, a) => {
  if (mae.w !== S.world) mae = { p: 0, t: 1.5, m: 1 };
  const T = b._.T, x = clamp((T - mae.t) / (mae.m ? 5.5 : 1.8), 0, 1);
  a[0] = mix(mae.p, mae.m, x * x * (3 - 2 * x)); mae = { w: S.world, p: a[0], t: T, m: +hanashi(b._.ru === 0 ? 0 : b._.g) };
};

export const hajimeru = ba => {
  let world;
  world = new Katari(ba);
  return world;
};
