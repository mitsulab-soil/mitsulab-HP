import { Model } from './Model.js';
import { clamp, exp, max, mix, smoothstep } from '../js/kotowari.js';

export class Kinoko extends Model {
  // ── 研究で分かっている数 ──
  // 森で、六本のキノコに電極をつけて、およそ二日のあいだ測った。雨のあと、電気の強さがゆれはじめた（Fukasawa ほか 2023）
  大きなゆれ = 0.1;    // ボルト。これをこえる時もあった（同 2023 の発表）
  // ── 見せ方のために決めた数 ──
  おくれ = 3.2;        // 秒。ほんとうは、もっとずっと長い。それをちぢめた
  順番のずれ = 0.55;   // 秒。六本が、つぎつぎに変わる間
  つたわる速さ = 0.95; // m／秒
  近さ = 1.5;          // m。遠いキノコほど、かかわりが弱い（弱くなり方は、決めた数）

  // P 気づく：上からしみてくる水。雨がやんで、しばらくは、しめったまま
  P(ba) {
    const しめり = smoothstep(0.2, 2.8, ba.雨からの秒) * (1 - smoothstep(12.5, 15.8, ba.雨からの秒));
    const 糸 = ba.土の中の糸;
    const まわり = ba.糸のまわり;
    return { しめり, 糸, まわり };
  }

  // M 意味をつける：しめった糸は、うごきだせる糸。かわいた糸は、しずかなまま
  M(ba, p) {
    const うごける = mix(0.64, 1, p.しめり);
    const 糸の明るさ = p.糸 * うごける;
    return { うごける, 糸の明るさ };
  }

  // R つなげる：雨のすこしあとで、ひとつが変わり、となりのキノコへ。近いほど、かかわりが強いらしい（同 2023）
  R(ba, p, m) {
    const とき = ba.雨からの秒 - this.おくれ - ba.何番目 * this.順番のずれ;
    const 波の先 = (ba.糸をたどった遠さ - max(とき, 0) * this.つたわる速さ) / 0.42;
    const 弱まり = exp(-ba.糸をたどった遠さ / this.近さ);
    const 変わった = smoothstep(0, 0.5, とき) * this.大きなゆれ * 10;
    const ゆれ = max(exp(-波の先 * 波の先) * 弱まり * 変わった * 1.5, ba.ふれた波) * p.しめり;
    return { ゆれ, 変わった };
  }

  // E まわりのもの：地面の上は、ほとんど分からない。うすい霧のむこうに、木の立つけはいだけ
  E(ba, p, m, r) {
    const 土 = ba.土の肌 * mix(1, 0.50, p.しめり);
    const 霧 = ba.地上の霧;
    const 地上 = ba.地上;
    const かさ = ba.かさの形;
    const かさの光 = ba.かさの明るさ * mix(0.75, 1.15, r.変わった * p.しめり);
    return { 土, 霧, 地上, かさ, かさの光 };
  }

  // Q 世界を組み立てる：土を朽葉いろ、糸を生成り、変わった所を藤いろに置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 糸 = clamp(m.糸の明るさ * 0.80, 0, 1);
    const 藤 = clamp(r.ゆれ * (p.まわり * 0.22 + p.糸 * 1.5), 0, 1);
    const 赤 = mix(mix(e.土 * 0.62, 0.92, 糸), 0.86, 藤);
    const 緑 = mix(mix(e.土 * 0.40, 0.82, 糸), 0.58, 藤);
    const 青 = mix(mix(e.土 * 0.23, 0.62, 糸), 1.00, 藤);
    return [
      mix(mix(赤, 0.95 * e.霧, e.地上), 0.92 * e.かさの光, e.かさ),
      mix(mix(緑, 0.87 * e.霧, e.地上), 0.52 * e.かさの光, e.かさ),
      mix(mix(青, 0.70 * e.霧, e.地上), 0.33 * e.かさの光, e.かさ),
    ];
  }
}
Kinoko.ugoku = true;

// 場の量。六本の場所と、土の中の糸は、計算で作った物（_dev/kinoko_ito.py）。この参道を掘って見た物ではない
export const ga = ['kinoko/ito', 'kinoko/kasa'];
const KI = [[-.62, 4.15], [-.30, 4.75], [.10, 4.30], [.55, 5.35], [-1.05, 5.9], [.95, 7.4]], ZUN = [0, 2, 1, 3, 4, 5], MAWARI = 17;
const mawari = s => Math.max(0, s.T) % MAWARI, tikai = s => { let m = 9e9, n = 0; KI.forEach((k, i) => { const d = Math.hypot(s.p[0] - k[0], s.p[2] - k[1]); if (d < m) { m = d; n = i; } }); return n; };
const shita = s => s.ru > 0 && s.ru < 8 && s.ru !== 5 && s.ru !== 6 && s.p[1] < .3 ? 1 : 0;
export const ryo = {
  雨からの秒: ['mod(gT,17.)', mawari, '雨がやんでからの時間（くりかえす）'],
  土の中の糸: ['(ko(gQ).r*(1.-kinoU()))', s => s.ko(s.u, s.v)[0] * shita(s), '土の中の、菌の糸'],
  糸のまわり: ['(ko(gQ).b*(1.-kinoU()))', s => s.ko(s.u, s.v)[2] * shita(s), '糸の多い、少ない'],
  糸をたどった遠さ: ['(ko(gQ).g*6.)', s => s.ko(s.u, s.v)[1] * 6, 'いちばん近いキノコからの、糸の長さ'],
  何番目: ['kinoN()', s => ZUN[tikai(s)], 'そのキノコが、何番目に変わるか'],
  ふれた波: ['kinoF()', s => 0, 'ふれた所からひろがる、ゆれ'],
  土の肌: ['kinoT()', s => .35 + .5 * Math.min(1, s.ao), '土の、こまかな明るさ'],
  地上: ['kinoU()', s => 1 - shita(s), '地面より上かどうか'],
  地上の霧: ['kinoK()', s => .7, '地上の、うっすらした明るさ'],
  かさの形: ['ko2(gQ).r', s => 0, 'キノコの形'],
  かさの明るさ: ['ko2(gQ).g', s => .6, 'キノコの、光の当たり方'],
};
export const glsl = `
const vec2 kiP[6]=vec2[6](${KI.map(k => `vec2(${k.map(v => v.toFixed(2)).join(',')})`).join(',')});const float kiZ[6]=float[6](${ZUN.map(v => v.toFixed(1)).join(',')});
vec2 kinoP(){float z=1.6/max((gQ_.y-uC.z)/uC.x,.01);return vec2((gQ_.x-uC.y)*uC.w/uC.x*z,z);}
float kinoU(){float y=(gQ_.y-uC.z)/uC.x;vec2 p=kinoP();float n=nn(vec2(p.x*.9,log(p.y)*3.2))*.6+nn(vec2(p.x*2.6,log(p.y)*9.)+4.)*.4;return 1.-smoothstep(.012,.105,y+.03*(n-.5))*smoothstep(6.3,3.0,abs(p.x+.3)+2.2*(n-.5));}
float kinoN(){vec2 p=kinoP();float m=1e9,n=0.;for(int i=0;i<6;i++){float d=length(p-kiP[i]);if(d<m){m=d;n=kiZ[i];}}return n;}
float kinoF(){if(gFk.x<0.)return 0.;float t=gFk.y,d=length(kinoP()-gFk.zw);return exp(-q2((d-t*.95)/.30))*exp(-d/1.3)*smoothstep(0.,.1,t)*1.5+exp(-q2(d/.22))*exp(-t*.8);}
float kinoT(){float t=ko2(gQ_).b;return (.10+t*t*1.55)*mix(.72,1.12,clamp(gAw,0.,1.));}
float kinoK(){float o=1.-kt().b,a=clamp(gAw,0.,1.),y=clamp((uC.z-gQ_.y)/uC.z,0.,1.);float b=mix(.30+.36*a,.95-.14*y,smoothstep(0.,1.,mix(gS,o,.5)));return mix(b,.93,.55*smoothstep(14.,80.,ktD()));}`;

export const dai = 'sumi';

export const ronbun = [
  { a: 'Fukasawa Y, Akai D, Ushio M, Takehi T', y: 2023, t: 'Electrical potentials in the ectomycorrhizal fungus Laccaria bicolor after a rainfall event', j: 'Fungal Ecol 63:101229', u: 'https://doi.org/10.1016/j.funeco.2023.101229', d: '雨のあと、六本のキノコの電気がゆれ、近いものほどかかわりが強かったこと（大学の発表で確かめた）' },
];

export const hajimeru = ba => {
  let world;
  world = new Kinoko(ba);
  return world;
};
