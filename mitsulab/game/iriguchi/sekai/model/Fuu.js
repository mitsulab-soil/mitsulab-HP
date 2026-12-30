import { Model } from './Model.js';
import { mix, smoothstep } from '../js/kotowari.js';
import { nn } from '../js/ba.js';

export class Fuu extends Model {
  // ── 研究で分かっている数 ──
  // 目で見る風の強さの表（ビューフォート風力階級）
  葉がそよぐ = 1.8;       // m/秒。葉がさわさわする風の、はじめ（時速 4 マイル）
  小枝がゆれる = 3.6;     // m/秒。葉と小枝が、ずっと動く風の、はじめ（時速 8 マイル）
  // ── 見せ方のために決めた数 ──
  つよい所 = 4.4;         // m/秒。この場所のいまの風ではなく、ここで決めた風
  よわい所 = 0.8;         // m/秒。風の道から、はずれた所
  // 葉の形、大きさ、とぶ順も、ここで決めた

  // P 気づく：動いた物の、動きだけ
  P(ba) {
    const 葉 = ba.とぶ葉;
    const うら = ba.葉のうら;
    const 動く物 = ba.動きやすさ;
    return { 葉, うら, 動く物 };
  }

  // M 意味をつける：何が動いたかで、風の強さの見当がつく（同じ表）
  M(ba, p) {
    const 風 = mix(this.よわい所, this.つよい所, ba.風の道);
    const そよぎ = smoothstep(this.葉がそよぐ * 0.5, this.小枝がゆれる, 風);
    return { 風, そよぎ };
  }

  // R つなげる：葉から葉へ、つぎつぎ動いた順をつなぐと、風の通り道になる
  R(ba, p, m) {
    const 流れ = m.そよぎ * (0.46 + 0.30 * p.動く物);
    const 絹 = m.そよぎ * smoothstep(0.42, 0.80, ba.流れの筋);
    return { 流れ, 絹 };
  }

  // E まわりのもの：幹や石は動かない。風が、よけて通った所として、うすく残る
  E(ba, p, m, r) {
    const よけた所 = ba.止まった物 * (1 - 0.35 * r.流れ);
    return { よけた所 };
  }

  // Q 世界を組み立てる：空気を生成り、風の道を若い緑と白い絹、葉のおもてを深い緑、うらを明るい黄緑に置く（置きかえは、見せ方）
  Q(p, m, r, e) {
    const 地 = 1 - 0.46 * e.よけた所;
    const 白 = r.絹 * 0.55;
    return [
      mix(mix(mix(0.84, 0.40, r.流れ) * 地, 1.00, 白), mix(0.050, 0.48, p.うら), p.葉),
      mix(mix(mix(0.80, 0.56, r.流れ) * 地, 1.02, 白), mix(0.150, 0.60, p.うら), p.葉),
      mix(mix(mix(0.62, 0.26, r.流れ) * 地, 0.88, 白), mix(0.022, 0.11, p.うら), p.葉),
    ];
  }
}
Fuu.ugoku = true;

// 場の量。風の道は、右へ進む一つの大きなうねり。葉は、その線にそって流れる（大きさのちがう六つの層と、地面の落ち葉の二つの層）
export const ga = 'fuu/nagare';
export const dai = 'sumi';
const OO = [.034, .046, .062, .086, .12, .175, .05, .075];   // 葉の並ぶ間の大きさ（画面の高さを 1 として）
const fr = x => x - Math.floor(x), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sen = (x, t, j, k) => j ? k[3] + .035 * Math.sin(x * k[1] * 1.3 + 2) : k[2] + .125 * k[1] ** -.35 * 1.5 * Math.sin(x * k[1] - .9 - t * .05) + .03 * Math.sin(x * k[1] * 2.3 + 1 + t * .11);
const michi = (x, n, t, j, k) => { const w = j ? .05 : .125 + .045 * Math.sin(x * k[1] * .8 + 2.2 - t * .16); return Math.exp(-n * n / w / w) * (.78 + .22 * Math.sin(x * k[1] * 1.7 - t * .7)); };
const ha = s => { if (s.fu) return s.fu; const k = s.ku, x = s.u * k[0], t = s.T; let r = [0, 0];
  for (let i = 0; i < 8; i++) { const j = i > 5 ? 1 : 0, c = OO[i], q = j ? .42 : 1, n = (s.v - sen(x, t, j, k)) / q, N = n / c + i * .37 + 40, R = Math.floor(N), a = nn(R + i * 41, i * 13 + 5), v = (j ? .05 : .05 + .75 * c) * (.75 + .5 * a), X = (x - v * t) / (1.9 * c) + a * 7, C = Math.floor(X);
    const h = [1, 2, 3, 4].map(m => nn(C + i * 31 + m * 57, R + m * 91)), xc = (C + .5 - a * 7) * 1.9 * c + v * t, nc = (R + .5 - 40 - i * .37) * c; if (h[0] > .06 * (1 - j) + (j ? .5 : .74) * michi(xc, nc * q, t, j, k)) continue;
    const L = .26 + .17 * h[1], g = Math.atan((sen(xc + .02, t, j, k) - sen(xc - .02, t, j, k)) / .04 / q) + (h[2] - .5) * 1.7 + .45 * Math.sin(t * (.8 + h[3]) + h[1] * 6.3), y0 = (fr(X) - .5) * 1.9 - (h[3] - .5) * .7, y1 = fr(N) - .5 - (h[2] - .5) * .12, A = (y0 * Math.cos(g) + y1 * Math.sin(g)) / L, B = (y1 * Math.cos(g) - y0 * Math.sin(g)) / L, f = Math.cos(t * (.5 + h[3]) + h[0] * 90), W = .40 * (.42 + .58 * Math.abs(f)) * (1 - A * A) * (1 - .3 * A), e = .0016 / (L * c) + (i === 5 ? .06 : 0), o = A * A < 1 ? sm(-e, e, W - Math.abs(B - .10 * (1 - A * A))) : 0;
    if (o > 0) { const u = sm(-.25, .35, f + (h[1] - .5) * .5) * (.55 + .45 * h[2]) + .22 * (1 - sm(0, .05 + e, Math.abs(B - .10 * (1 - A * A)))); r = [Math.max(r[0], o), r[1] + (Math.min(1, u) - r[1]) * o]; } }
  return s.fu = r; };
const suji = s => { const k = s.ku, x = s.u * k[0], n = s.v - sen(x, s.T, 0, k); return .6 * nn(x * 1.7 - s.T * .32 + 50, n * 42 + 50) + .4 * nn(x * 3.1 - s.T * .5 + 90, n * 110 + 90); };
export const ryo = {
  とぶ葉: ['fuuH().x', s => ha(s)[0], '風で動いた葉'],
  葉のうら: ['fuuH().y', s => ha(s)[1], '葉が、うらを見せているか'],
  風の道: ['fuuM(gQ)', s => { const x = s.u * s.ku[0]; return Math.min(1, michi(x, s.v - sen(x, s.T, 0, s.ku), s.T, 0, s.ku)); }, '風が、強く通る所'],
  流れの筋: ['fuuS()', s => suji(s), '風の線にそった、こまかな筋'],
  動きやすさ: ['ko(gQ).g', s => s.ko(s.u, s.v)[1], '風で動く物が、どれだけあるか'],
  止まった物: ['ko(gQ).b', s => s.ko(s.u, s.v)[2], '風では動かない物'],
};
export const ku = (a, sp) => { a[0] = sp ? .5 : 1.6; a[1] = sp ? 5.6 : 3.3; a[2] = sp ? .45 : .39; a[3] = sp ? .66 : .78; };
export const glsl = `
const float fuO[8]=float[8](${OO.map(v => v.toFixed(3)).join(',')});
float fuL(float x,int j){vec4 k=ku(0);return j>0?k.w+.035*sin(x*k.y*1.3+2.):k.z+.1875*pow(k.y,-.35)*sin(x*k.y-.9-gT*.05)+.03*sin(x*k.y*2.3+1.+gT*.11);}
float fuG(float x,float n,int j){float k=ku(0).y,w=j>0?.05:.125+.045*sin(x*k*.8+2.2-gT*.16);return exp(-n*n/w/w)*(.78+.22*sin(x*k*1.7-gT*.7));}
float fuuM(vec2 u){float x=u.x*uC.w;return min(1.,fuG(x,u.y-fuL(x,0),0));}
float fuuS(){float x=gQ_.x*uC.w,n=gQ_.y-fuL(x,0);return .6*nn(vec2(x*1.7-gT*.32+50.,n*42.+50.))+.4*nn(vec2(x*3.1-gT*.5+90.,n*110.+90.));}
vec2 fuK;vec2 fuQ=vec2(-9.);
vec2 fuuH(){if(fuQ==gQ_)return fuK;fuQ=gQ_;float x=gQ_.x*uC.w;vec2 r=vec2(0.);
 for(int i=0;i<8;i++){int j=i>5?1:0;float I=float(i),c=fuO[i],q=j>0?.42:1.,n=(gQ_.y-fuL(x,j))/q,N=n/c+I*.37+40.,R=floor(N),a=hh(vec2(R+I*41.,I*13.+5.)),v=(j>0?.05:.05+.75*c)*(.75+.5*a),X=(x-v*gT)/(1.9*c)+a*7.,C=floor(X);
  float h0=hh(vec2(C+I*31.+57.,R+91.)),xc=(C+.5-a*7.)*1.9*c+v*gT,nc=(R+.5-40.-I*.37)*c;if(h0>(j>0?0.:.06)+(j>0?.5:.74)*fuG(xc,nc*q,j))continue;
  float h1=hh(vec2(C+I*31.+114.,R+182.)),h2=hh(vec2(C+I*31.+171.,R+273.)),h3=hh(vec2(C+I*31.+228.,R+364.)),L=.26+.17*h1,g=atan((fuL(xc+.02,j)-fuL(xc-.02,j))/.04/q)+(h2-.5)*1.7+.45*sin(gT*(.8+h3)+h1*6.3);
  vec2 y=vec2((fract(X)-.5)*1.9-(h3-.5)*.7,fract(N)-.5-(h2-.5)*.12);float A=(y.x*cos(g)+y.y*sin(g))/L,B=(y.y*cos(g)-y.x*sin(g))/L,f=cos(gT*(.5+h3)+h0*90.),p=1.-A*A;if(p<=0.)continue;
  float W=.40*(.42+.58*abs(f))*p*(1.-.3*A),e=.0016/(L*c)+(i==5?.06:0.),b=abs(B-.10*p),o=smoothstep(-e,e,W-b);
  if(o>0.){float u=smoothstep(-.25,.35,f+(h1-.5)*.5)*(.55+.45*h2)+.22*(1.-smoothstep(0.,.05+e,b));r=vec2(max(r.x,o),mix(r.y,min(1.,u),o));}}
 return fuK=r;}`;

export const ronbun = [
  { a: 'US National Weather Service', y: '公開資料', t: 'Beaufort Wind Scale', j: '', u: 'https://www.weather.gov/mfl/beaufort', d: '葉、小枝、大枝の動きから、風の強さの見当をつけること' },
  { a: 'Cardona JL, Howland MF, Dabiri JO', y: 2019, t: 'Seeing the Wind: Visual Wind Speed Prediction with a Coupled Convolutional and Recurrent Neural Network', j: 'NeurIPS 32', u: 'https://arxiv.org/abs/1905.13290', d: '旗と木のゆれの映像から、風の速さを当てること' },
  { a: 'Goldshmid RH, Dabiri JO', y: 2022, t: 'Physical constraints on visual anemometry using vegetation displacement statistics', j: 'arXiv:2209.01681（査読前）', u: 'https://arxiv.org/abs/2209.01681', d: '弱すぎる風と強すぎる風では、草のゆれから速さが読めないこと' },
  { a: 'de Langre E', y: 2008, t: 'Effects of Wind on Plants', j: 'Annu Rev Fluid Mech 40:141–168', u: 'https://doi.org/10.1146/annurev.fluid.40.111406.102135', d: '風が草木を動かし、草木も風を変えること' },
];

export const hajimeru = ba => {
  let world;
  world = new Fuu(ba);
  return world;
};
