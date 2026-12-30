import { Model } from './Model.js';
import { exp, max, mix, smoothstep } from '../js/kotowari.js';
import { ME, mushi, nn } from '../js/ba.js';

export class Kero extends Model {
  // ── 研究で分かっている数 ──
  小さい物 = 3;       // 度。見かけがこれより小さく、動く物に、よく応える細胞がある（Lettvin ほか 1959）
  // ── 見せ方のために決めた数 ──
  // 長さのくらべ方が鍵だと分かっている（Wachowitz, Ewert 1996）。その境の数は、ここで決めた
  細長さの境 = 3;     // 動く向きの長さが、よこの長さの何倍なら、えものらしいか
  うすれる = 2;       // 秒。止まった景色が、うすれるまで
  のこる形 = 0.3;     // どこの景色か分かるように、うすく残す分

  // P 気づく：動いた物だけ。大きさと、動く向きの長さ・よこの長さ（どれも見かけの角度）
  P(ba) {
    const 動き = ba.動いた跡;
    const あたらしさ = 1 - ba.跡の古さ;
    const 向きの長さ = ba.動く向きの長さ;
    const よこの長さ = ba.よこの長さ;
    const かすれ = ba.跡のかすれ;
    const 形 = ba.動いた物の形;
    return { 動き, あたらしさ, 向きの長さ, よこの長さ, かすれ, 形 };
  }

  // M 意味をつける：動く向きに長い物は、虫のよう。立ったまま動く物は、おなじ形でも、選ばれにくい（ヒキガエルで。同 1996）
  M(ba, p) {
    const くらべる = p.向きの長さ / max(p.よこの長さ, 0.01);
    const 細長い = smoothstep(0.3, this.細長さの境, くらべる);
    const 小さい = 1 - smoothstep(this.小さい物, this.小さい物 * 3, p.よこの長さ);
    const えもの = 細長い * 小さい;
    return { くらべる, えもの };
  }

  // R つなげる：動いた所と、いまいる所をつなぐ。進む先のふちが、いちばん強い（Tsai, Ewert 1987）
  R(ba, p, m) {
    const つづき = smoothstep(0, 0.85, p.動き) * smoothstep(0, 0.5, p.あたらしさ * 1.1 - 0.35 * p.かすれ);
    const 舌のとどく先 = つづき * smoothstep(0, 0.3, m.えもの + 0.03);
    return { 舌のとどく先 };
  }

  // E まわりのもの：止まった物は、気にとめない。にげる時の、暗い所だけは残る（Lettvin ほか 1959）
  E(ba, p, m, r) {
    const 止まった景色 = mix(this.のこる形, 1, exp(-ba.秒 / this.うすれる));
    const 明るさ = mix(ba.ひろい明るさ, ba.こまかな明るさ, 止まった景色);
    const 隠れ場所 = 1 - smoothstep(0.22, 0.6, 明るさ);
    return { 止まった景色, 明るさ, 隠れ場所 };
  }

  // Q 世界を組み立てる：しずかな所を青磁、暗い所を深い水、えものの跡を朱、えものらしくない動きの跡を金に、動いた物の形を濃い影に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 浅さ = (1 - e.隠れ場所) * (1 - e.隠れ場所);
    const 濡れ = (1.05 - 0.35 * p.かすれ) * (1 - 0.94 * p.形);
    const 跡 = max(r.舌のとどく先, p.形);
    return [
      mix(0.012 + 0.40 * 浅さ, mix(1.05, 0.88, m.えもの) * 濡れ, 跡),
      mix(0.095 + 0.60 * 浅さ, mix(0.66, 0.036, m.えもの) * 濡れ, 跡),
      mix(0.110 + 0.46 * 浅さ, mix(0.06, 0.018, m.えもの) * 濡れ, 跡),
    ];
  }
}
Kero.ugoku = true;

// 場の量。動く物は五つ：飛ぶ虫が三びき、石の上をはう細長い虫、おなじ形のまま立って風におされる草の茎
const TAU = [2.3, 2.1, 2.4, 8, 5], NAGA = [.015, .015, .015, .16, .012], YOKO = [.010, .010, .010, .012, .18], HABA = [.0085, .0075, .0068, .0095, .006];
const doko = (i, t, R) => { if (i < 3) return mushi(i, t);
  const a = t * .12 / R - .25, s = R * Math.sin(a); return i === 3 ? [s, .012, 5.1 + .5 * Math.cos(a)] : [-s * .8 + .2, .09, 7.2 - .4 * Math.cos(a)]; };
const kasu = (e, K, n) => nn(e * 3.5 + 20 + n * 17, K * 5 + 3) * .55 + nn(e * 9 + 40 + n * 5, K * 11 + 7) * .45;
/* 飛ぶ虫の跡の長さ（秒）。跡どうしが重なる時は、古いほうの跡を、重なる手前で早めに消す。三びきの動きは MAWARI 秒でひとまわり */
const MAWARI = 20 * Math.PI / .42, KIRE = (() => { const M = 300, dt = MAWARI / M, N = 20, L = [];
  for (let n = 0; n < M; n++) { const P = [0, 1, 2].map(i => Array.from({ length: N + 1 }, (_, k) => { const p = mushi(i, n * dt - k / N * TAU[i]); return [p[0] / p[2], (p[1] - ME) / p[2]]; })), r = TAU.slice(0, 3);
    for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) for (let a = 0; a < N; a++) for (let b = i === j ? a + 2 : 0; b < N; b++) { const A = P[i][a], B = P[i][a + 1], C = P[j][b], D = P[j][b + 1], o = (p, q, z) => (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0]);
      if (o(A, B, C) * o(A, B, D) < 0 && o(C, D, A) * o(C, D, B) < 0) { const x = a / N * TAU[i], y = b / N * TAU[j]; if (x > y) r[i] = Math.min(r[i], Math.max(.05, x - .2)); else r[j] = Math.min(r[j], Math.max(.05, y - .2)); } }
    L.push(r); }
  for (let q = 0; q < 2; q++) { for (let n = M - 1; n >= 0; n--) for (let i = 0; i < 3; i++) L[n][i] = Math.min(L[n][i], L[(n + 1) % M][i] + 1.6 * dt); for (let n = 0; n < M; n++) for (let i = 0; i < 3; i++) L[n][i] = Math.min(L[n][i], L[(n + M - 1) % M][i] + dt); }
  return Array.from({ length: M / 2 }, (_, n) => [0, 1, 2].map(i => Math.min(L[2 * n][i], L[2 * n + 1][i], L[(2 * n + M - 1) % M][i]))); })();
const nagasa = (i, t) => { if (i > 2) return TAU[i]; const x = (t / MAWARI - Math.floor(t / MAWARI)) * 150, n = Math.floor(x) % 150; return KIRE[n][i] + (KIRE[(n + 1) % 150][i] - KIRE[n][i]) * (x - Math.floor(x)); };
/* はう虫と、草の茎の形（飛ぶ虫の形は、場の「虫」と同じ物） */
const kage = s => { const X = (s.u - .502) * s.ku[0] / s.ku[2], Y = (s.ku[1] - s.v) / s.ku[2], sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const p = doko(3, s.T, s.ku[3]), z = p[2], x = (X - p[0] / z) * z / .16 * Math.sign(Math.cos(s.T * .12 / s.ku[3] - .25)) - .34, y = (Y - (p[1] - ME) / z) * z / .16, a = Math.abs(x) * 2, mi = sm(.12, .055, Math.abs(y - .09 * Math.sin(x * 9 - s.T * 2.4)) + .07 * a * a) * sm(1.05, .85, a);
  const q = doko(4, s.T, s.ku[3]), w = (X - q[0] / q[2]) * q[2] / .2, h = (Y + ME / q[2]) * q[2] / .2, e = w - .22 * h * h, k = sm(.07, .025, Math.abs(e)) * sm(0, .05, h) * sm(1, .9, h), l = sm(1.2, .7, Math.hypot((w - .24 - (h - .5) * .3) / .26, (h - .52 - (w - .24) * .5) / .085));
  return Math.max(mi, k, l, s.mushi ? s.mushi.w : 0); };
const ato = s => { if (s.kr) return s.kr; const X = (s.u - .502) * s.ku[0] / s.ku[2], Y = (s.ku[1] - s.v) / s.ku[2]; let r = { h: 0, f: 1, n: 0, m: 0, c: .5 };
  for (let i = 0; i < 5; i++) { const na = nagasa(i, s.T); let a = null; for (let j = 0; j <= 30; j++) { const k = j / 30, p = doko(i, s.T - k * na, s.ku[3]), b = [p[0] / p[2], (p[1] - ME) / p[2]]; if (a && Math.abs(a[0] - b[0]) < .2) { const d = [b[0] - a[0], b[1] - a[1]], l = d[0] ** 2 + d[1] ** 2 + 1e-9, t = Math.min(1, Math.max(0, ((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / l)), K = k - (1 - t) / 30, w = HABA[i] * Math.min(1, na / TAU[i] * 1.6) * (s.fureta || 1) * (1 - K) ** 1.5 * Math.min(1, .5 + K * 5), q = Math.hypot(X - a[0] - d[0] * t, Y - a[1] - d[1] * t) / w; if (q < 1 && Math.sqrt(1 - q * q) > r.h) r = { h: Math.sqrt(1 - q * q), f: K, n: i, m: 1, c: kasu((d[0] * (Y - a[1]) - d[1] * (X - a[0])) / Math.sqrt(l) / w, K, i) }; } a = b; } }
  let N = 99, n = 0; for (let i = 0; i < 5; i++) { const p = doko(i, s.T, s.ku[3]), e = Math.hypot(X - p[0] / p[2], Y - (p[1] - ME) / p[2]) * 57.3; if (e < N) { N = e; n = i; } } r.N = N; if (!r.m) r.n = n;
  const p = doko(r.n, s.T, s.ku[3]), d = Math.hypot(p[0], p[1] - ME, p[2]); r.L = NAGA[r.n] / d * 57.3; r.W = YOKO[r.n] / d * 57.3; return s.kr = r; };
export const ryo = {
  動いた跡: ['kero().x', s => ato(s).h, '動いた物の跡'],
  跡の古さ: ['kero().y', s => ato(s).f, 'いつの跡か（0 がいま）'],
  動く向きの長さ: ['kero().z', s => ato(s).L, '動く向きの長さ（見かけの角度・度）'],
  よこの長さ: ['kero().w', s => ato(s).W, '動く向きに直角の長さ（見かけの角度・度）'],
  動いた物の形: ['max(gM.x,keG())', s => kage(s), '動いた物の、影の形'],
  跡のかすれ: ['kero2().x', s => ato(s).c, '筆のような、跡のかすれ'],
  ひろい明るさ: ['ko(gQ).r', s => s.ko(s.u, s.v)[0], 'ひろくならした明るさ'],
  こまかな明るさ: ['ko(gQ).g', s => s.ko(s.u, s.v)[1], 'すこしならした明るさ'],
};
export const ga = 'kero/kakure';
export const ku = (a, sp) => { a[0] = sp ? .5 : 1.6; a[1] = sp ? .508 : .515; a[2] = sp ? .98 : 1.0625; a[3] = sp ? .8 : 1.5; };
const g = a => a.map(v => v.toFixed(4)).join(',');
export const glsl = `
const float keT[5]=float[5](${g(TAU)});const float keN[5]=float[5](${g(NAGA)});const float keY[5]=float[5](${g(YOKO)});const float keH[5]=float[5](${g(HABA)});
vec3 keD(int i,float t){if(i<3){float n=float(i),a=t*.42+n*2.1;return vec3(sin(a*1.3+n)*.55-.12+(n-1.)*.3,${ME}-.02+.20*sin(a*1.9+n*2.),1.75+n*.22+.3*cos(a));}float a=t*.12/ku(0).w-.25,s=ku(0).w*sin(a);return i==3?vec3(s,.012,5.1+.5*cos(a)):vec3(-s*.8+.2,.09,7.2-.4*cos(a));}
const vec3 keR[150]=vec3[150](${KIRE.map(a => `vec3(${a.map(v => v.toFixed(2)).join(',')})`).join(',')});
vec4 keK;vec2 keL;vec2 keQ=vec2(-9.);
vec4 kero(){if(keQ==gQ_)return keK;keQ=gQ_;vec2 q=vec2((gQ_.x-uC.y)*uC.w,uC.z-gQ_.y)/uC.x;float h=0.,f=1.,c=.5,N=99.,x0=fract(gT/${MAWARI.toFixed(4)})*150.;int n=0,m=0,x1=int(x0)%150;vec3 na=mix(keR[x1],keR[(x1+1)%150],fract(x0));
 for(int i=0;i<5;i++){vec3 p=keD(i,gT);vec2 a=vec2(p.x,p.y-${ME})/p.z;float l=length(q-a);if(l*57.3<N){N=l*57.3;m=i;}if(l>1.1)continue;float nt=i<3?na[i]:keT[i],nw=min(1.,nt/keT[i]*1.6);for(int j=1;j<=30;j++){float k=float(j)/30.;p=keD(i,gT-k*nt);vec2 b=vec2(p.x,p.y-${ME})/p.z,d=b-a;if(abs(d.x)<.2){float t=clamp(dot(q-a,d)/(dot(d,d)+1e-9),0.,1.),K=k-(1.-t)/30.,w=keH[i]*nw*pow(max(1.-K,0.),1.5)*min(1.,.5+K*5.),e=length(q-a-d*t)/max(w,1e-5);if(e<1.){float s=sqrt(1.-e*e);if(s>h){h=s;f=K;n=i;float x=(d.x*(q.y-a.y)-d.y*(q.x-a.x))/(length(d)+1e-6)/max(w,1e-5),m2=float(i);c=nn(vec2(x*3.5+20.+m2*17.,K*5.+3.))*.55+nn(vec2(x*9.+40.+m2*5.,K*11.+7.))*.45;}}}a=b;}}
 if(h<=0.)n=m;keL=vec2(c,N);vec3 p=keD(n,gT);float D=length(p-vec3(0,${ME},0));keK=vec4(h,f,keN[n]/D*57.3,keY[n]/D*57.3);return keK;}
vec2 kero2(){kero();return keL;}
float keG(){vec2 q=vec2((gQ_.x-uC.y)*uC.w,uC.z-gQ_.y)/uC.x;vec3 p=keD(3,gT);vec2 a=(q-vec2(p.x,p.y-${ME})/p.z)*p.z/.16;a.x=a.x*sign(cos(gT*.12/ku(0).w-.25))-.34;float b=abs(a.x)*2.,mi=smoothstep(.12,.055,abs(a.y-.09*sin(a.x*9.-gT*2.4))+.07*b*b)*smoothstep(1.05,.85,b);
 p=keD(4,gT);vec2 w=(q-vec2(p.x,-${ME})/p.z)*p.z/.2;float k=smoothstep(.07,.025,abs(w.x-.22*w.y*w.y))*smoothstep(0.,.05,w.y)*smoothstep(1.,.9,w.y),l=smoothstep(1.2,.7,length(vec2((w.x-.24-(w.y-.5)*.3)/.26,(w.y-.52-(w.x-.24)*.5)/.085)));return max(mi,max(k,l));}`;

export const ronbun = [
  { a: 'Wachowitz S, Ewert JP', y: 1996, t: "A key by which the toad's visual system gets access to the domain of prey", j: 'Physiol Behav 60:877–887', u: 'https://doi.org/10.1016/0031-9384(96)00070-4', d: '動く向きの長さと、よこの長さの、くらべ方で、えものを見分けること' },
  { a: 'Lettvin JY, Maturana HR, McCulloch WS, Pitts WH', y: 1959, t: "What the frog's eye tells the frog's brain", j: 'Proc IRE 47:1940–1951', u: 'https://doi.org/10.1109/JRPROC.1959.287207', d: '小さく動く物に応える細胞があること。景色ごと動かしても応えないこと' },
  { a: 'Tsai HJ, Ewert JP', y: 1987, t: 'Edge preference of retinal and tectal neurons in common toads (Bufo bufo) in response to worm-like moving stripes', j: 'J Comp Physiol A 161:295–304', u: 'https://doi.org/10.1007/BF00615249', d: '黒い帯では、進む先のふちが、よく選ばれること' },
  { a: 'Monroy JA, Nishikawa K', y: 2011, t: 'Prey capture in frogs', j: 'J Exp Zool A 315:61–71', u: 'https://doi.org/10.1002/jez.601', d: '大きさを先に見てから、形か速さを見る蛙がいること' },
];

export const hajimeru = ba => {
  let world;
  world = new Kero(ba);
  return world;
};
