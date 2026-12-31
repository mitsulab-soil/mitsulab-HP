import { Model } from './Model.js?v=0101q';
import { max, min, mix, smoothstep, sqrt } from '../js/kotowari.js?v=0101q';

export class Ame extends Model {
  // ── 研究で分かっている数 ──
  道の傾き = 0.02;     // 道は、雨が流れるように、横へわずかに傾けて作る（国の目安。この参道を測った数ではない）
  // ── 見せ方のために決めた数 ──
  あつまる早さ = 0.55; // 何分もかかることを、数秒にちぢめた
  とまる境 = 0.62;     // これより多く集まる所を、水たまりとする

  // P 気づく：ぬれている所と、水の動き。雨がやんだあとも、水はまだ動いている
  P(ba) {
    const とどいた = smoothstep(0, 1, ba.秒 * this.あつまる早さ + ba.集まる水 - 0.55);
    const 水 = ba.集まる水 * とどいた;
    const 流れ = ba.水の波 * sqrt(this.道の傾き) * 7;
    return { 水, 流れ };
  }

  // M 意味をつける：細い所は「とおり道」、くぼみは「とまる所」（低い隣へ流すと、水みちが分かる。Jenson, Domingue 1988）
  M(ba, p) {
    const とまる所 = smoothstep(this.とまる境 - 0.30, this.とまる境 + 0.12, p.水);
    const とおり道 = smoothstep(0.26, 0.60, p.水) * (1 - とまる所);
    return { とおり道, とまる所 };
  }

  // R つなげる：落ちた所から、低いほうへたどった、行き先まで
  R(ba, p, m) {
    const 行き先 = ba.しずくの道;
    const うわぐすり = max(行き先, max(m.とまる所, m.とおり道 * 0.85));
    return { 行き先, うわぐすり };
  }

  // E まわりのもの：木は、枝で雨をうけて、幹へまとめる。量は少なくても、根もとの土にとどく（Van Stan, Gordon 2018）
  E(ba, p, m, r) {
    const 幹の水 = ba.幹をつたう水;
    const しめり = max(幹の水, smoothstep(0, 0.32, p.水) * 0.60);
    const 素焼き = ba.素焼きの明るさ;
    const うつる景色 = ba.うつる明るさ * (0.93 + 0.14 * p.流れ);
    return { しめり, うつる景色, 素焼き };
  }

  // Q 世界を組み立てる：かわいた物を素焼き、水のある所を孔雀緑の釉薬に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 素地 = e.素焼き * mix(1, 0.34, e.しめり);
    const 釉 = min(1, r.うわぐすり + max(0, e.しめり - 0.61) * 3);
    const 光 = e.うつる景色 * e.うつる景色 * mix(1, 0.22, r.行き先); // しずくの道は、深い水の色（色のない画でも見えるように）
    return [
      mix(素地 * 1.00, 0.004 + 0.42 * 光, 釉),
      mix(素地 * 0.70, 0.060 + 0.72 * 光, 釉),
      mix(素地 * 0.54, 0.066 + 0.64 * 光, 釉),
    ];
  }
}
Ame.ugoku = true;

// 場の量。水みちは、参道の立体の、地面のこまかな高低から計算して、画に焼いた物（_dev/ame_mizu.py。高低は3倍に強めた）
export const ga = 'ame/mizu';
const F = { pc: [1.0625, 1.6, .515], sp: [.98, .5, .508] };
const nami = s => .5;
export const ryo = {
  集まる水: ['ko(gQ).r', s => s.ko(s.u, s.v)[0], 'ここへ集まってくる水'],
  水の波: ['ameNami()', nami, '流れにのって動く、水の面'],
  しずくの道: ['ameMichi()', s => 0, 'ふれた所に落ちたしずくの、行き先まで'],
  幹をつたう水: ['ameMiki()', s => s.ru === 6 ? Math.exp(-s.ts[1] / 255 * 20 / 3.2) * .8 : 0, '枝から幹へまとまる水'],
  うつる明るさ: ['ameUtsuri()', s => .6, '水の面にうつる、むこうの明るさ'],
  素焼きの明るさ: ['ameKi()', s => .3 + .5 * Math.min(1, s.ao), '物の形の明るさ'],
};
// はじめは、しずくの道が無い。ふれると、低いほうへ 8 つの点をたどる
export const ku = (a, sp) => { a.fill(-99); };
export const fureta = (SEKAI, b, a) => {
  const s = b._, sp = SEKAI.sp ?? SEKAI.ba.sp, [f, as, hy] = F[sp ? 'sp' : 'pc']; a.fill(-99); if (s.ru === 0 || s.p[1] > .3 || s.p[2] > 34 || s.v < hy + .03) return; let z = 1.62 * f / (s.v - hy), x = (s.u - .502) * as / f * z;
  let dx = 0, dz = 0; for (let i = 0; i < 8; i++) { a[i * 2] = x; a[i * 2 + 1] = z; for (let k = 0; k < 14; k++) { const u = .502 + x / z * f / as, v = hy + 1.62 / z * f; if (u < 0 || u > 1 || v > .995) break; const c = s.ko(u, v); let p = c[1] * 2 - 1, q = c[2] * 2 - 1; const l = Math.hypot(p, q) || 1; dx = dx * .6 + p / l * .4; dz = dz * .6 + q / l * .4; if (c[0] > .8 && i > 2) break; x += dx * .06; z = Math.max(1.6, z + dz * .06); } }
};
export const glsl = `
float ameNami(){vec2 d=ko(gQ_).gb*2.-1.;d/=max(length(d),.2);float z=1.62/max((gQ_.y-uC.z)/uC.x,.01);vec2 p=vec2((gQ_.x-uC.y)*uC.w/uC.x*z,z)*vec2(2.2,1.5);if(gB==6){p=vec2(gQ_.x*uC.w*9.,gP.y*1.1);d=vec2(0.,-1.);}float a=fract(gT*.22),b=fract(gT*.22+.5);
 float n=mix(nn((p-d*a*1.5)*1.7),nn((p-d*b*1.5)*1.7+9.),abs(2.*a-1.)),k=mix(nn((p-d*a*1.5)*4.3),nn((p-d*b*1.5)*4.3+5.),abs(2.*a-1.));return clamp((n*.8+k*.2-.5)*1.5+.5,0.,1.);}
float ameUtsuri(){float n=ameNami()-.5,w=ko(gQ_).r;vec2 u=vec2(gQ_.x+n*.008,2.*uC.z-gQ_.y+n*.014);u=clamp(u,vec2(.002),vec2(.998));vec3 k=textureLod(uK,u,2.6).rgb;vec4 h=hik(u,2.6);float s=smoothstep(.07,.93,h.z),l=dot(k*k*1.2,vec3(.3,.6,.1))*(h.x*1.1+h.y*.55);
 return clamp(mix(.08+sqrt(l)*.60,.95,smoothstep(.15,.95,s))+max(n,0.)*.06,0.,1.);}
float ameMiki(){if(gB!=6||gS>.5)return 0.;float l=tsl(gQ_).x,n=nn(vec2(gQ_.x*uC.w*140.,gP.y*.8-gT*.10));return min(.80,exp(-l/3.4)*1.15)*smoothstep(.1,.9,n)*smoothstep(26.,16.,gZ)*smoothstep(4.6,1.2,gP.y);}
float ameKi(){float l=dot(gR,vec3(.3,.6,.1)),w=dot(gRw,vec3(.3,.6,.1)),t=clamp(sqrt(l/max(w,.03)),.6,1.5),a=clamp(mix(gA,gAw,.35),0.,1.3);float c=(.045+.76*pow(a,1.15))*mix(1.,t,.55)*(.93+.16*min(gH,1.));float y=clamp((uC.z-gQ_.y)/uC.z,0.,1.);float s=mix(.90,.50,smoothstep(.0,1.,y))*(.92+.16*nn(vec2(gQ_.x*uC.w*2.2+gT*.012,gQ_.y*5.)));return mix(c,s,gS);}
float ameMichi(){if(ku(0).x<-90.||gFk.x<-.5||gB<1||(gB>5&&gB!=7))return 0.;float gz=1.62/max((gQ_.y-uC.z)/uC.x,.01);vec2 p=vec2((gQ_.x-uC.y)*uC.w/uC.x*gz,gz);float r=0.,L=0.;for(int i=0;i<7;i++){vec4 q=ku(i>>1);vec2 a=(i&1)==0?q.xy:q.zw,b=(i&1)==0?q.zw:ku((i+1)>>1).xy,d=b-a;float l=length(d);if(l<1e-4)continue;float t=clamp(dot(p-a,d)/(l*l),0.,1.),s=L+l*t,e=length((p-a-d*t)*vec2(1.,.34)),w=.105+.030*s+.050*nn(p*5.);r=max(r,smoothstep(w*1.25,w*.15,e)*smoothstep(s-.25,s+.25,gFk.y*1.7));L+=l;}
 vec2 c=ku(3).zw;float e=length((p-c)*vec2(1.,.8)),R=.42*smoothstep(L/1.7-.1,L/1.7+2.2,gFk.y);return max(r,smoothstep(R,R*.55,e+.10*nn(p*4.))*step(.02,R));}`;
export const dai = 'sumi';

export const ronbun = [
  { a: 'Jenson SK, Domingue JO', y: 1988, t: 'Extracting topographic structure from digital elevation data for geographic information-system analysis', j: 'Photogramm Eng Remote Sens', u: 'https://www.usgs.gov/publications/extracting-topographic-structure-digital-elevation-data-geographic-information-system', d: '土地の高さから、水みちと、水の集まる所を計算するやり方' },
  { a: '国土交通省', y: '道路構造令の解説', t: '横断勾配', j: '道路構造令の各規定の解説', u: 'https://www.mlit.go.jp/road/sign/pdf/kouzourei_3-6.pdf', d: '道は、雨を流すために、横へ傾けること' },
  { a: 'Van Stan JT, Gordon DA', y: 2018, t: 'Mini-Review: Stemflow as a Resource Limitation to Near-Stem Soils', j: 'Front Plant Sci 9:248', u: 'https://doi.org/10.3389/fpls.2018.00248', d: '幹をつたう水は、たいてい雨のごく一部であること' },
  { a: 'Joung YS, Buie CR', y: 2015, t: 'Aerosol generation by raindrop impact on soil', j: 'Nat Commun 6:6083', u: 'https://doi.org/10.1038/ncomms7083', d: '雨粒が土に当たると、こまかなしぶきが舞うこと' },
];

export const hajimeru = ba => {
  let world;
  world = new Ame(ba);
  return world;
};
