import { Model } from './Model.js';
import { clamp, exp, max, mix, smoothstep } from '../js/kotowari.js';

export class Noko extends Model {
  // ── 研究で分かっている数 ──
  よくひびく音 = 550;  // ヘルツ。カメの鼓膜が、水の中で、いちばんよくふるえる高さ。500〜600 のあいだ（Christensen-Dalsgaard ほか 2012）
  水の中の速さ = 1480; // m／秒ほど（真水、20 度くらい）。空気の中の、四倍より速い
  // ── 見せ方のために決めた数 ──
  // 参道は、水につかっていない。つかったら、と置いた世界（水面は、地面から 4.6 m）
  おそくする = 260;    // 音は速すぎて見えないので、これだけおそくした
  のこる長さ = 9;      // m。音が通ったあとの、ひびきの長さ
  にごり = 42;         // m。遠い形が、水の色にとける遠さ

  // P 気づく：低い音が通った所。はじめの音と、水面ではね返った音
  P(ba) {
    const 進み = ba.音からの秒 * this.水の中の速さ / this.おそくする;
    const まっすぐ = smoothstep(0, 4, 進み - ba.音までの道) * exp(-max(進み - ba.音までの道, 0) / this.のこる長さ);
    const はね返り = smoothstep(0, 4, 進み - ba.水面をまわる道) * exp(-max(進み - ba.水面をまわる道, 0) / this.のこる長さ);
    return { 進み, まっすぐ, はね返り };
  }

  // M 意味をつける：低い音は波が長い（速さ ÷ 高さ）。その波より ずっと小さい形は、出てこない
  M(ba, p) {
    const 波の長さ = this.水の中の速さ / this.よくひびく音;
    const 形 = ba.ぼやけた形 * mix(1, 0.86, clamp(波の長さ / 6, 0, 1));
    const 近さ = 1 / (1 + ba.音までの道 / 14);
    return { 波の長さ, 形, 近さ };
  }

  // R つなげる：上の水面と、下の底。音は、そのあいだを、はね返りながら行く
  R(ba, p, m) {
    const ひびき = (p.まっすぐ + 0.62 * p.はね返り) * m.近さ;
    const 上と下 = ba.水面 * 0.5 * p.はね返り;
    return { ひびき, 上と下 };
  }

  // E まわりのもの：空は、ほとんど聞こえない。音は、水面をぬけにくいから
  E(ba, p, m, r) {
    const 水 = 1 - exp(-ba.ここまでの水 / this.にごり);
    const 光 = m.形 * (0.34 + 1.30 * r.ひびき) + 0.12 * r.上と下;
    return { 水, 光 };
  }

  // Q 世界を組み立てる：水を池のみどり、ひびいた形を若竹から月しろの色に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 明 = clamp(e.光, 0, 1.2);
    const 白 = smoothstep(0.42, 1.10, 明);
    return [
      mix(mix(0.006 + 0.25 * 明, 0.90, 白), 0.118 + 0.17 * r.ひびき, e.水),
      mix(mix(0.030 + 0.43 * 明, 0.93, 白), 0.245 + 0.20 * r.ひびき, e.水),
      mix(mix(0.026 + 0.12 * 明, 0.52, 白), 0.125 + 0.11 * r.ひびき, e.水),
    ];
  }
}
Noko.ugoku = true;

// 場の量。音は、五つの場所で、じゅんばんに鳴る。ふれると、そこで鳴る
export const ga = 'noko/mizu';
const ME = 1.542, TA = 4.6, MA = 5.2, OTO = [[1.2, .3, 7], [-3.4, .4, 12], [.2, 4.4, 9], [3.6, .3, 17], [-1.0, .3, 5]];
const ima = s => { const k = s.ku; if (k[3] >= 0 && s.T >= k[3] && s.T - k[3] < 7) return { p: [k[0], k[1], k[2]], a: s.T - k[3] }; const n = Math.max(0, Math.floor(s.T / MA)); return { p: OTO[n % 5], a: s.T - n * MA }; };
const mieru = s => s.p[1] < TA && s.so < .5 ? 1 : 0, ten = s => { if (mieru(s)) return s.p; const y = Math.max(.02, (s.p[1] - ME) / s.p[2]), z = Math.min(70, (TA - ME) / y); return [s.p[0] / s.p[2] * z, TA, z]; }, naga = (a, b, h) => Math.hypot(a[0] - b[0], a[1] - (h ? 2 * TA - b[1] : b[1]), a[2] - b[2]);
export const ryo = {
  音からの秒: ['nokoN().w', s => ima(s).a, '音が鳴ってからの時間'],
  音までの道: ['length(nokoP()-nokoN().xyz)', s => naga(ten(s), ima(s).p), '音の鳴った所からの、まっすぐな道'],
  水面をまわる道: ['length(nokoP()-vec3(nokoN().x,9.2-nokoN().y,nokoN().z))', s => naga(ten(s), ima(s).p, 1), '水面ではね返ってくる道'],
  ぼやけた形: ['nokoK()', s => s.ko(s.u, s.v)[0], '低い音で分かるくらいの、大きな形'],
  水面: ['(1.-ko(gQ).b)', s => 1 - mieru(s), '水面のうらがわ'],
  ここまでの水: ['length(nokoP()-vec3(0,1.542,0))', s => { const p = ten(s); return Math.hypot(p[0], p[1] - ME, p[2]); }, 'ここまでの水のあつみ'],
};
export const ku = a => { a.fill(0); a[3] = -1; };
export const fureta = (SEKAI, b, a) => { const p = ten(b._), z = Math.min(p[2], 24); a[0] = p[0] * z / p[2]; a[1] = Math.min(4.5, Math.max(.1, p[1])); a[2] = z; a[3] = b._.T; };
export const glsl = `
const vec3 noP[5]=vec3[5](${OTO.map(k => `vec3(${k.map(v => v.toFixed(2)).join(',')})`).join(',')});
vec4 nokoN(){if(ku(0).w>=0.&&gT>=ku(0).w&&gT-ku(0).w<7.)return vec4(ku(0).xyz,gT-ku(0).w);float n=floor(gT/5.2);return vec4(noP[int(mod(n,5.))],gT-n*5.2);}
vec3 nokoP(){vec4 k=ko(gQ_);float y=(uC.z-gQ_.y)/uC.x,zs=min(70.,${(TA - ME).toFixed(3)}/max(y,.02)),g=min(70.,1.6/max(-y,.02)),q=min(70.,exp(k.g*4.4998));q=mix(q,g,smoothstep(.45,.15,abs(log2(q/g)))*step(y,-.01));float z=mix(zs,q,smoothstep(.3,.7,k.b));return basho(gQ_,z);}
float nokoK(){vec4 k=ko(gQ_);float y=max((uC.z-gQ_.y)/uC.x,.0),z=min(70.,3.058/max(y,.02));vec2 w=vec2((gQ_.x-uC.y)*uC.w/uC.x*z,z);float a=nn(w*vec2(.75,.55)+vec2(gT*.16,-gT*.10)),b=nn(w*vec2(1.9,1.3)-vec2(gT*.12,gT*.2)+7.);
 vec2 g=vec2(a+b*.5-.75,b+a*.4-.7);float s=smoothstep(.0,.35,y);vec4 m=ko(clamp(vec2(gQ_.x+g.x*.10*s,2.*uC.z-gQ_.y+g.y*.13*s),vec2(.002),vec2(.998)));float up=mix(.45,m.r,smoothstep(.2,.8,m.b))*(.55+.75*a*b)+(.55*pow(1.-abs(2.*a-1.),6.)*b+.25*smoothstep(.7,1.,b)*a)*s*.8;return mix(up,k.r,smoothstep(.15,.85,k.b));}`;

export const ronbun = [
  { a: 'Christensen-Dalsgaard J ほか', y: 2012, t: 'Specialization for underwater hearing by the tympanic middle ear of the turtle, Trachemys scripta elegans', j: 'Proc R Soc B 279:2816–2824', u: 'https://doi.org/10.1098/rspb.2012.0290', d: 'カメの耳が、水の中の低い音で、よくふるえること' },
  { a: 'DOSITS', y: 'ロードアイランド大学ほか', t: 'Shallow Water Propagation', j: 'Discovery of Sound in the Sea', u: 'https://dosits.org/science/advanced-topics/shallow-water-propagation/', d: '浅い水では、音が水面と底ではね返りながら進むこと' },
];

export const hajimeru = ba => {
  let world;
  world = new Noko(ba);
  return world;
};
