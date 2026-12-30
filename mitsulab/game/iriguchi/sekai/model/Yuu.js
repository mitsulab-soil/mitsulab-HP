import { Model } from './Model.js';
import { abs, clamp, exp, max, mix, smoothstep } from '../js/kotowari.js';

export class Yuu extends Model {
  // ── 研究で分かっている数 ──
  正面の細かさ = 4.8;  // 度。ネコが、音のした向きを聞き分けられる、いちばん小さいずれ（Heffner, Heffner 1988）
  真横の細かさ = 9.0;  // 度。真横の音は、すこしあいまいになる（同 1988）
  // ── 見せ方のために決めた数 ──
  見当のひろがり = 1.6; // 度／秒。声がとだえると、いる場所の見当が、だんだんひろがる
  奥の見当 = 2.6;       // m。遠さは、向きほどには決まらない、とした
  歩ける速さ = 2.4;     // m／秒。これより速く声がうつったら、つじつまが合わない

  // P 気づく：声のした向き。耳の向いたほうほど、細かく分かる
  P(ba) {
    const 細かさ = mix(this.正面の細かさ, this.真横の細かさ, clamp(ba.声の向き / 90, 0, 1));
    const ひろがり = 細かさ + ba.声からの秒 * this.見当のひろがり;
    const ずれ = ba.声との角度 / ひろがり;
    const 向き = exp(-0.5 * ずれ * ずれ);
    return { ひろがり, ずれ, 向き };
  }

  // M 意味をつける：声があれば、そこに人がいる。姿は見えなくていい（Takagi ほか 2021）
  M(ba, p) {
    const 奥 = exp(-abs(ba.声との遠さのずれ) / (this.奥の見当 + ba.声からの秒 * 0.5));
    const 居場所 = p.向き * mix(0.45, 1, 奥) * ba.声の強さ;
    const あたり = exp(-p.ずれ * 0.78) * mix(0.25, 1, 奥) * ba.声の強さ;
    return { 居場所, あたり };
  }

  // R つなげる：さっきの声と、いまの声。歩いて行ける遠さなら、おなじ人が動いた。遠すぎたら、おどろく（同 2021）
  R(ba, p, m) {
    const 速さ = ba.前の声とのへだたり / max(ba.声のあいだ, 0.3);
    const おどろき = smoothstep(this.歩ける速さ, this.歩ける速さ * 1.6, 速さ);
    const 前のずれ = ba.前の声との角度 / (p.ひろがり + 4);
    const 前の居場所 = exp(-0.5 * 前のずれ * 前のずれ) * ba.前の声の名ごり;
    return { おどろき, 前の居場所 };
  }

  // E まわりのもの：木や石は、声をさえぎる物、はね返す物。色はなくてよい
  E(ba, p, m, r) {
    const 景色 = ba.しずかな景色;
    const 照り = 0.30 + 1.9 * 景色;
    return { 景色, 照り };
  }

  // Q 世界を組み立てる：しずかな所を鳩羽ねずみ、声のした所を柿色、つじつまの合わない前の所を葡萄色に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 灯 = m.居場所 * 0.80 + m.あたり * 0.85 * e.照り;
    const 名ごり = r.前の居場所 * mix(0.30, 0.95, r.おどろき);
    return [
      mix(e.景色 * 0.62 * (1 - 0.35 * 名ごり), 0.98, clamp(灯, 0, 1)) + m.居場所 * 0.10,
      mix(e.景色 * 0.57 * (1 - 0.86 * 名ごり), 0.235 + 0.35 * m.居場所, clamp(灯, 0, 1)),
      mix(e.景色 * 0.66 * (1 - 0.52 * 名ごり), 0.035 + 0.20 * m.居場所, clamp(灯, 0, 1)),
    ];
  }
}
Yuu.ugoku = true;

// 場の量。見えない人が、参道を歩きながら、六つの場所で声を出す。おわりの一つだけ、歩いては行けない所から。ふれると、そこで声がする
const ME = 1.542, MA = 3.4, KOE = [[-1.5, 1.5, 6.5], [-1.1, 1.5, 9], [-.6, 1.5, 12], [1.6, 1.5, 12.5], [3.6, 1.5, 10.5], [-6.2, 1.5, 11.5]];
const kaku = (p, q) => { const n = a => { const l = Math.hypot(a[0], a[1] - ME, a[2]); return [a[0] / l, (a[1] - ME) / l, a[2] / l]; }, a = n(p), b = n(q); return Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 57.3; };
const ima = s => { const k = s.ku, T = s.T; if (k[3] >= 0 && T >= k[3] && T - k[3] < 7) return { p: [k[0], k[1], k[2]], a: T - k[3], q: [k[4], k[5], k[6]], b: k[7] }; const n = Math.max(0, Math.floor(T / MA)); return { p: KOE[n % 6], a: T - n * MA, q: KOE[(n + 5) % 6], b: MA }; };
const tsuyo = a => (Math.exp(-a / 2.6) * .85 + .15) * (.90 + .10 * Math.cos(a * 9)), toosa = p => Math.hypot(p[0], p[1] - ME, p[2]);
export const ryo = {
  声の強さ: ['yuuT(yuuN().w)', s => tsuyo(ima(s).a), 'いまの声の大きさ'],
  声からの秒: ['yuuN().w', s => ima(s).a, '声がしてからの時間'],
  声の向き: ['yuuM()', s => Math.abs(Math.atan2(ima(s).p[0], ima(s).p[2])) * 57.3, '正面から、どれだけ横か（度）'],
  声との角度: ['yuuK(yuuN().xyz)', s => kaku(s.p, ima(s).p), 'ここと、声のした向きのずれ（度）'],
  声との遠さのずれ: ['(ktD()-length(yuuN().xyz-vec3(0,1.542,0)))', s => s.d - toosa(ima(s).p), 'ここと、声のした所の、遠さのちがい'],
  前の声との角度: ['yuuK(yuuO().xyz)', s => kaku(s.p, ima(s).q), 'ここと、前の声の向きのずれ（度）'],
  前の声とのへだたり: ['length(yuuN().xyz-yuuO().xyz)', s => { const i = ima(s); return Math.hypot(i.p[0] - i.q[0], i.p[2] - i.q[2]); }, '前の声から、いまの声までの遠さ'],
  声のあいだ: ['yuuO().w', s => ima(s).b, '前の声から、いまの声までの時間'],
  前の声の名ごり: ['(gT<3.4&&!yuuF()?0.:exp(-yuuN().w/2.2)*smoothstep(0.,.3,yuuN().w))', s => Math.exp(-ima(s).a / 2.2), '前の声の、おぼえ'],
  しずかな景色: ['yuuB()', s => .03 + .5 * Math.min(1, s.ao), '物の形の明るさ'],
};
export const ku = a => { a.fill(0); a[3] = -1; };
export const fureta = (SEKAI, b, a) => { const s = b._, m = ima(s); if (s.so > .5) return; a[4] = m.p[0]; a[5] = m.p[1]; a[6] = m.p[2]; a[7] = Math.max(m.a, 1.6); const z = Math.min(s.p[2], 22); a[0] = s.p[0] * z / s.p[2]; a[1] = Math.max(1.2, Math.min(2.2, s.p[1])); a[2] = z; a[3] = s.T; };
export const glsl = `
const vec3 yuP[6]=vec3[6](${KOE.map(k => `vec3(${k.map(v => v.toFixed(2)).join(',')})`).join(',')});
bool yuuF(){return ku(0).w>=0.&&gT>=ku(0).w&&gT-ku(0).w<7.;}
vec4 yuuN(){if(yuuF())return vec4(ku(0).xyz,gT-ku(0).w);float n=floor(gT/3.4);return vec4(yuP[int(mod(n,6.))],gT-n*3.4);}
vec4 yuuO(){if(yuuF())return ku(1);float n=floor(gT/3.4);return vec4(yuP[int(mod(n+5.,6.))],3.4);}
float yuuT(float a){return min(1.,a/.14)*(exp(-a/2.6)*.85+.15)*(.90+.10*cos(a*9.));}
float yuuM(){vec3 p=yuuN().xyz;return abs(atan(p.x,p.z))*57.3;}
float yuuK(vec3 p){vec3 d=normalize(vec3((gQ_.x-uC.y)*uC.w,uC.z-gQ_.y,uC.x)),e=normalize(p-vec3(0,1.542,0));return acos(clamp(dot(d,e),-1.,.99999))*57.3;}
float yuuB(){float l=dot(gR,vec3(.3,.6,.1)),w=dot(gRw,vec3(.3,.6,.1)),t=clamp(sqrt(l/max(w,.03)),.55,1.5),a=clamp(mix(gA,gAw,.4),0.,1.3),y=clamp((uC.z-gQ_.y)/uC.z,0.,1.),b=(.030+.50*pow(a,1.25))*mix(1.,t,.75)*(.86+.24*min(gH,1.));b=mix(b,.52,.50*smoothstep(10.,70.,ktD()));return mix(b,mix(.74,.40,y),gS);}`;

export const ronbun = [
  { a: 'Takagi S ほか', y: 2021, t: 'Socio-spatial cognition in cats: Mentally mapping owner’s location from voice', j: 'PLoS ONE 16:e0257611', u: 'https://doi.org/10.1371/journal.pone.0257611', d: '声で、見えない飼い主のいる場所を思いえがいているらしいこと' },
  { a: 'Heffner RS, Heffner HE', y: 1988, t: 'Sound localization acuity in the cat: effect of azimuth, signal duration, and test procedure', j: 'Hear Res 36:221–232', u: 'https://doi.org/10.1016/0378-5955(88)90064-0', d: '音のした向きを聞き分ける、細かさ' },
  { a: 'Saito A, Shinozuka K', y: 2013, t: 'Vocal recognition of owners by domestic cats (Felis catus)', j: 'Anim Cogn 16:685–690', u: 'https://doi.org/10.1007/s10071-013-0620-4', d: '声だけで、飼い主と、ほかの人を聞き分けること' },
];

export const hajimeru = ba => {
  let world;
  world = new Yuu(ba);
  return world;
};
