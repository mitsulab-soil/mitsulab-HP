/* © mitsulab. 世界を聴く。01 海峡の音：桟橋に立ち、津軽海峡の一日を 24 秒で聴く（2026-12-24） */
import { T, SP, CALM } from '../kara.js';
import { ma, koma, shikiMatsu, hakobu } from '../ma.js';
import { VERT, TOKU, NAMI, UTSU, TATE, TOKO, HI_V, HI_F, MAE_V, MAE_F, NIJI, SHIAGE, FUNE_V, FUNE_F, SUGA_V, SUGA_F, TSUBU, HO_V, HO_F } from './hikari.js';
const at = n => new URL(n, import.meta.url).href, DG = 180 / Math.PI, PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, x) => a + (b - a) * x, nameraka = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ---- 立つ所（地図と空中写真から。東＝x、南＝z、水面＝0、単位 m） ---- */
const MACHI = [
  { key: 'hako', lat: 41.77259, lon: 140.72108, eye: 4.92, yuka: 3.3, jiku: 251.2, mae: [190, 280, -1.2, 11.45625], all: [0, 360, -3.4, 13.475], pc: { az: 243, up: 2.2, s: -2.2, t: .1 }, sp: { az: 232.5, up: 3.4, s: 1.6, t: -.6 },
    // 二つの港の方角・汽笛の札を置く高さ／船の道（東 m・北 m・出てからの秒。はじめは岸壁に着いている船のまん中）。0＝函館、1＝青森
    to: [[345.7, 2.2], [179, 7.5]], kochi: 0, michi: [[-973, 3818, 0], [-985, 3800, .05], [-1030, 3734, .1], [-1250, 3330, .15], [-1700, 2690, .21], [-2550, 2230, .27], [-3650, 1250, .35], [-4250, -300, .42], [-4350, -2600, .5], [-3300, -7000, .64], [-1500, -45000, 1.79], [1600, -98000, 3.37], [1700, -104200, 3.667]],
    // 聴くあいだの見回し：時（17 時から）・PC とスマホの方角・PC とスマホの見上げ
    meguri: [[0, 243, 232.5, 2.2, 3.4], [.15, 243, 232.5, 2.2, 3.4], [3.9, 336, 342, 5.6, 8.4], [10.6, 338, 344, 5.6, 8.4], [13.0, 290, 300, 2.6, 3.8], [13.3, 290, 300, 2.6, 3.8], [14.9, 325, 338, 3.4, 4.8], [19.9, 327, 340, 3.4, 4.8], [23.3, 247.5, 248.5, 2.4, 3.6], [24, 248, 249, 2.4, 3.6]],
    // 岸の形：手前と先・左と右のはし（係船柱から見た m）、ふちの石（右の内側・高さ、左の内側・高さ）、係船柱、街灯（所・腕の向き）
    kishi: [-46, 8.9, -6.42, 1.92], fuchi: [.325, .163, .325, .163], oki: [[4.7, 1.42], [-6.3, 1.45], [-16.8, 1.45]], to_r: [3.5, -5.95, 1], sumi: 1 },
  { key: 'aomo', lat: 40.83462, lon: 140.74041, eye: 4.22, yuka: 2.6, jiku: 233.4, mae: [190, 280, -1.2, 11.45625], all: [0, 360, -3.4, 13.475], pc: { az: 229, up: 2.4, s: 0, t: -.5 }, sp: { az: 231.5, up: 3.6, s: -1, t: -.9 },
    to: [[358.9, 2.2], [303.5, 2.2]], kochi: 1, michi: [[-1783, 1180, 0], [-1767, 1193, .05], [-1688, 1256, .09], [-1530, 1400, .13], [-1400, 1750, .17], [-1250, 2600, .22], [-1080, 4100, .28], [-500, 7000, .38], [300, 13500, .58], [500, 22500, .86], [-1700, 33000, 1.19], [-3400, 41500, 1.46], [-4300, 60000, 2.03], [-4300, 101000, 3.25], [-2300, 108100, 3.667]],
    meguri: [[0, 229, 231.5, 2.4, 3.6], [.3, 229, 231.5, 2.4, 3.6], [4.2, 317, 308, 5.2, 8.4], [9.5, 319, 309.5, 5.2, 8.4], [12.5, 287, 295, 2.6, 3.8], [13.7, 287, 296, 2.6, 3.8], [16.2, 306, 309, 3, 4.4], [18.0, 306, 309, 3, 4.4], [19.9, 289, 296, 3, 4.4], [21.5, 288, 295.5, 3, 4.4], [23.4, 241, 247.5, 2.6, 3.8], [24, 241.5, 248.5, 2.6, 3.8]],
    kishi: [-114, 116, -4.3, 3.3], fuchi: [1.04, .72, 0, 0], oki: [[6.2, -3.72], [21.5, -3.74], [-9.2, -3.7], [37, -3.72], [52.4, -3.75], [68, -3.7], [83.2, -3.74], [-25, -3.7], [-41, -3.72], [-57, -3.74]], to_r: [12, 1.98, -1], sumi: .58 }
];
/* 聴くあいだの時刻：一時間が一秒。日が傾いてからは、時の進みをゆるめ、夕日の山ぎわで終える */
const jikoku = t => t < 22.2 ? 17 + t : (u => 39.2 + u - .2685 * u * u)(Math.min(1.8, t - 22.2));

/* 夜の寄り：日が暮れるにつれて画角を四分の三までせばめ、明け方に戻す。船と港の灯に近づくため。汽笛では動かさない */
const yori = h => 1 - .25 * nameraka(18.2, 20.9, h) * nameraka(30.2, 27.4, h);

/* 汽笛の強さの形（録音から測った、0.05 秒ごとの大きさ。いちばん強い所を 1）。船の灯・水の映り・はしの矢印が、これに合わせて明るくなる */
const TSUYO = [[.07, .07, .54, .94, 1, .88, .96, .9, .88, .82, .82, .69, .64, .61, .65, .64, .68, .68, .6, .57, .58, .67, .62, .58, .61, .59, .59, .41, .26, .17, .13, .21, .28, .18, .13, .13, .08, .04, .03, .01, 0], [.09, .07, .3, .79, .77, .86, .99, 1, .97, .93, .93, .9, .89, .88, .88, .86, .77, .79, .75, .77, .75, .73, .72, .75, .74, .7, .73, .68, .35, .16, .1, .14, .19, .11, .09, .09, .04, .02, .02, .01, 0]];
const tsuyosa = (i, n) => { const x = n * 20, j = Math.floor(x), e = TSUYO[i]; return x < 0 || j > e.length - 2 ? 0 : mix(e[j], e[j + 1], x - j); };

/* ---- 太陽と月（Meeus の略算。日本時間） ---- */
const J0 = 2461339.5 - 9 / 24;   // 2026-10-26 0 時（日本時間）
const s_ = a => Math.sin(a / DG), c_ = a => Math.cos(a / DG);
function muki(ra, de, j, B) { const t = (280.46061837 + 360.98564736629 * (j - 2451545)) % 360, H = (t + B.lon) / DG - ra, la = B.lat / DG, a = Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H)); return [a * DG, (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(de) * Math.cos(la)) * DG + 180) % 360]; }
function hi(h, B) { const j = J0 + h / 24, t = (j - 2451545) / 36525, M = 357.52911 + 35999.05029 * t, l = (280.46646 + 36000.76983 * t + 1.9146 * s_(M) + .02 * s_(2 * M) - .0057) / DG, e = (23.43929 - .013 * t) / DG; return muki(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), Math.asin(Math.sin(e) * Math.sin(l)), j, B); }
function tsuki(h, B) {
  const j = J0 + h / 24, t = (j - 2451545) / 36525, L = 218.3164 + 481267.88123 * t, d = 297.8502 + 445267.1114 * t, M = 357.5291 + 35999.0503 * t, m = 134.9634 + 477198.86751 * t, F = 93.2721 + 483202.01752 * t;
  const l = (L + 6.2888 * s_(m) + 1.274 * s_(2 * d - m) + .6583 * s_(2 * d) + .2136 * s_(2 * m) - .1851 * s_(M) - .1143 * s_(2 * F) + .0588 * s_(2 * d - 2 * m) + .0571 * s_(2 * d - M - m) + .0533 * s_(2 * d + m)) / DG, b = (5.1281 * s_(F) + .2806 * s_(m + F) + .2777 * s_(m - F) + .1732 * s_(2 * d - F)) / DG, e = 23.4359 / DG;
  const [a, z] = muki(Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)), j, B); return [a - .95 * c_(a), z];
}
const kata = (a, z, v = new T.Vector3()) => v.set(s_(z) * c_(a), s_(a), -c_(z) * c_(a));

/* ---- 船の時刻（分）と、空の写真の並び ---- */
const HATSU = [[200, 460, 750, 1050, 1215, 1325], [150, 385, 615, 860, 1035, 1345]], KOKAI = 220 / 60, MINATO = ['函館', '青森'], OTO = [['fue', 7, .26], ['ki', 0, .30]];
const BIN = HATSU.flatMap((l, p) => l.map(m => ({ p, t: ((m - 1020 + 1440) % 1440) / 60, m }))).sort((a, b) => a.t - b.t);
const nari = (i, t) => { let n = 99; for (const b of BIN) if (b.p === i && t >= b.t && t - b.t < n) n = t - b.t; return n; };   // その港の、いちばん新しい汽笛からの秒
// 時・名・向きのもと（0 日・1 月）・写真の中の高さ（0＝合わせない）・明るさのまん中・色・［明暗の差・明るさ・色の濃さ］・写し手の目に入る明るさ（夕方＝1）
const SORA = [
  [17, 'dusk_2', 0, 0, .909, [.88, 1, 1.14], [.22, .80, 1.10], 1], [18.4, 'moonrise', 1, 13.8, .36, [.88, 1, 1.18], [.10, 1, 1], 0.42], [20.4, 'moon_noon', 1, 60.7, .28, [.88, 1, 1.18], [.10, 1, .92], 0.285], [27.6, 'moon_noon', 1, 60.7, .28, [.88, 1, 1.18], [.10, 1, .92], 0.285], [28.7, 'moonrise', 1, 13.8, .32, [.88, 1, 1.18], [.10, 1, 1], 0.36],
  [29.7, 'dawn', 0, 0, .74, [.94, 1, 1.08], [.18, .90, 1.08], 0.62], [30.4, 'sunrise', 0, 2.2, 1.0, [.97, 1, 1.04], [.12, .95, 1.05], 1.1], [31.7, 'morning', 0, 20.2, 1.25, [1, 1, 1], [.12, 1, 1.05], 1.4], [34.2, 'mid_morning', 0, 40.1, 1.35, [1, 1, 1], [.12, 1, 1.05], 1.55], [37, 'afternoon', 0, 40.8, 1.35, [1, 1, 1], [.12, 1, 1.05], 1.55],
  [38.7, 'late_afternoon', 0, 19.1, 1.25, [1, 1, 1], [.10, 1, 1.05], 1.35], [40.05, 'sunset', 0, 6, 1.10, [.98, 1, 1.03], [.14, .95, 1.06], 1.2], [40.72, 'dusk_1', 0, 0, 1.0, [.93, 1, 1.08], [.18, .88, 1.08], 1.0], [41, 'dusk_2', 0, 0, .909, [.88, 1, 1.14], [.22, .80, 1.10], 1]
];

const M = {}, G = {}, tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))), hitotsu = new T.Scene(), c0 = new T.Camera(); tri.frustumCulled = false; hitotsu.add(tri);
const HIYA = /[?&]hiya=(\d+)/.exec(location.search)?.[1];   // 測るときだけ：式を新しい物として組み直させ、はじめて開いた人の秒を見る
const mat = (f, uniforms, { vert = VERT, ...o } = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vert, fragmentShader: HIYA ? f.replace('void main(){', `void main(){if(gl_FragCoord.x<-${HIYA}.)discard;`) : f, uniforms, depthTest: false, depthWrite: false, ...o });
const egaku = (r, m, rt) => { tri.material = m; r.setRenderTarget(rt); r.render(hitotsu, c0); };
const RT = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, colorSpace: T.NoColorSpace, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, generateMipmaps: false, ...o });

/* ---- 空 ---- */
async function sora(k, n, fine) {
  const [b, s, f] = await Promise.all([k.get(at(`s_${n}.bin`)), k.tex(at(`s_${n}.webp`), { soto: true, srgb: false, repeat: true, aniso: 1 }), fine ? k.tex(at(`s_${n}_f.webp`), { soto: true, srgb: false, aniso: 1 }) : null]), W = 48, H = 24, N = W * H * 4;
  const chi = o => { const a = new Uint16Array(b, o, N), c = new Uint16Array(N); for (let y = 0; y < H; y++) c.set(a.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); return c; };
  const g = new Float32Array(b, N * 2, 27), z = new Float32Array(b, N * 2 + 108, 6), sh = []; for (let i = 0; i < 9; i++) sh.push(new T.Vector3(g[i * 3], g[i * 3 + 1], g[i * 3 + 2]));
  s.wrapT = T.ClampToEdgeWrapping; const c = chi(0), hf = h => { const e = h >> 10 & 31, m = h & 1023; return e ? 2 ** (e - 15) * (1 + m / 1024) : m / 16777216; }, L = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = .2126 * hf(c[i * 4]) + .7152 * hf(c[i * 4 + 1]) + .0722 * hf(c[i * 4 + 2]);
  return { s, b: c, L, f, fb: f ? chi(N * 2 + 132) : null, sh, R: z[0] * 2, med: z[1] };
}
/* その方角の空の、地平から 24 度までの平均の明るさ */
const akarusa = (o, az, x0) => { const c = Math.floor(((az - x0) / 360 + .5) * 48); let s = 0; for (let j = 2; j < 13; j++) for (let i = -5; i <= 5; i++) s += o.L[j * 48 + ((c + i) % 48 + 48) % 48]; return s / 121; };
const kido = c => .2126 * c.x + .7152 * c.y + .0722 * c.z;
/* 空の地（ぼかした明るさ）三つ〔いま・つぎ・細かい一枚〕を、一枚の小さな表に積む */
function soraChi() { const t = new T.DataTexture(new Uint16Array(48 * 72 * 4), 48, 72, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; return t; }
const oku = (t, a, i) => { t.image.data.set(a, 48 * 24 * 4 * i); t.needsUpdate = true; };
/* ---- 地：灰色の積み重ねと色を三枚の四色へ ---- */
const koma_ = () => M.ato ? koma() : ma();   // 開く前は手をはなすだけ、開いたあとは一こまに一つずつ
async function chi(k, n) {
  const [c, p] = await Promise.all([k.tex(at(`${n}_c.webp`), { soto: true, srgb: false, aniso: 1 }), k.tex(at(`${n}_p.webp`), { soto: true, srgb: false, mip: false, aniso: 1 })]), w = c.image.width, h = c.image.height; p.format = T.RedFormat; for (const t of [c, p]) await hakobu(k.r, t, koma_);
  const o = { type: T.UnsignedByteType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping }, u = M.uToku, g = []; for (let i = 0; i < 3; i++) { await koma_(); const a = RT(w, h, o); u.p.value = p; u.q.value = c; u.b.value = i; egaku(k.r, M.mToku, a); k.r.setRenderTarget(null); g.push(a.texture); } c.dispose(); p.dispose(); return { a: g[0], n: g[1], c: g[2], w, h };
}
/* ---- 町ひとつぶん：正面の地と街灯（一周の地は、あとから） ---- */
async function machi(k, B) {
  const [f, l] = await Promise.all([chi(k, B.key + '_mae'), k.get(at(`h_${B.key}.bin`))]), a = new Uint16Array(l), g = B.hi = new T.BufferGeometry(); B.f = f;
  g.setAttribute('a', new T.BufferAttribute(a, 4, true)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(a.length / 4 * 3), 3)); g.setDrawRange(0, a.length / 4); return B;
}
const tateru = async (k, B) => { B.suji = [suji(B, 0), suji(B, 1)]; await ma(); const s = await sanbashi(B); s.visible = false; k.scene.add(s); B.san = s; await ma(); };
/* 立つ町を替える：地の画・灯・岸・船の道・目の場所を、まとめて */
const R4 = (a, v) => v.set(a[0], 1 / (a[1] - a[0]), a[2], 1 / (a[3] - a[2]));
function utsusu(k, B) {
  M.B = B; for (const o of MACHI) if (o.san) o.san.visible = o === B; G.cF.value = B.f.c; G.aF.value = B.f.a; G.nF.value = B.f.n; G.uHas.value.y = B.z ? 1 : 0; if (B.z) { G.cZ.value = B.z.c; G.aZ.value = B.z.a; G.nZ.value = B.z.n; }
  R4(B.mae, G.rF.value); R4(B.all, G.rZ.value); G.uAx.value.set(...B.ax); G.uKei.value = B.uKei; const [, S1, T0, T1] = B.kishi, [Ls, Lt, Lg] = B.to_r, c = SP ? B.sp : B.pc; G.uDai.value.set(S1, T1, -T0, S1 > 30 ? 0 : 1); G.uFuchi.value.set(...B.fuchi); G.uToR.value.set(Ls, Lt); B.basho(Ls, Lt + .85 * Lg, B.yuka + 4.55, G.uRan.value); G.uRan.value.w = B.yuka;
  G.uDip.value = -Math.sqrt(2 * B.eye / 7323000) * DG; M.hi.geometry = M.hiE.geometry = B.hi; M.fu.forEach((o, i) => { o.a.geometry = o.e.geometry = B.suji[i]; o.uFu.value.w = i ^ B.kochi ? 0 : 1; }); B.basho(c.s, c.t, B.eye, k.cam.position); M.hm = null; M.ex = undefined;
}
/* ---- むら：つぎ目のない、なめらかな乱れ三つ ---- */
async function mura() {
  const N = 256, a = new Uint8Array(N * N * 4), r = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let c = 0; c < 3; c++) { await koma_(); const v = new Float32Array(N * N); let m = 0, q = 0; for (let o = 0; o < 6; o++) { const g = [4, 5, 3][c] << o; if (g > 128) break; const L = new Float32Array(g * g).map((_, i) => r(i + g * 91 + c * 7919)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * g, Y = y / N * g, i = X | 0, j = Y | 0, u = X - i, w = Y - j, s = u * u * (3 - 2 * u), t = w * w * (3 - 2 * w), I = (i + 1) % g, J = (j + 1) % g; v[y * N + x] += (mix(mix(L[j * g + i], L[j * g + I], s), mix(L[J * g + i], L[J * g + I], s), t) - .5) * Math.pow(.56, o); } } for (const x of v) m += x; m /= v.length; for (const x of v) q += (x - m) ** 2; q = Math.sqrt(q / v.length); for (let i = 0; i < v.length; i++) a[i * 4 + c] = clamp(.5 + (v[i] - m) / q * .16, 0, 1) * 255; }
  const t = new T.DataTexture(a, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/* ---- 波：風にそろう波と、細かい波。深い水の分散の式で動く ---- */
function nami(L, n0, n1, n, va, chirari, seed) {
  const w = [], om = [], ph = []; let sum = 0, R = seed; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const q = n0 * Math.pow(n1 / n0, (i + rnd()) / n), th = -.62 + (rnd() + rnd() + rnd() - 1.5) * chirari, x = Math.round(q * Math.cos(th)), y = Math.round(q * Math.sin(th)), l = Math.hypot(x, y) || 1, lam = L / l, k = 2 * PI / lam, s = 1 / (1 + Math.pow(lam / 5, 1.4)) * (.6 + .8 * rnd()); w.push(new T.Vector4(x || (y ? 0 : 1), y, s, .16)); sum += s * s / 2; om.push(Math.sqrt(9.81 * k + 7.3e-5 * k * k * k)); ph.push(rnd() * 2 * PI); }
  const a = Math.sqrt(va / sum); for (const v of w) v.z *= a; return { w: { value: w }, f: { value: new Float32Array(n) }, om, ph };
}

/* ---- 桟橋（旧青函連絡船の岸壁の先）：角の丸み・欠け・わずかな高低 ---- */
async function sanbashi(B) {
  const ax = [s_(B.jiku), -c_(B.jiku)], rx = [s_(B.jiku + 90), -c_(B.jiku + 90)], g = new T.Group(), ran = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); }, nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return mix(mix(ran(i, j), ran(i + 1, j), s), mix(ran(i, j + 1), ran(i + 1, j + 1), s), t); };
  const Sa = [], Ta = [], [S0, S1, T0, T1] = B.kishi, [Fr, Fh, Fl] = B.fuchi, naga = S1 > 30, rim = [.0, .006, .016, .03, .05, .09]; for (let s = S0; s < -4; s += .5) Sa.push(s); for (let s = -4; s < Math.min(S1 - .12, 14); s += .085) Sa.push(s); for (let s = 14; s < S1 - .12; s += .25 + (s - 14) * .012) Sa.push(s); for (const e of [...rim].reverse()) Sa.push(S1 - e); Ta.push(...rim.map(e => T0 + e)); for (let t = T0 + .15; t < T1 - .1; t += .085) Ta.push(t); Ta.push(...[...rim].reverse().map(e => T1 - e));
  const P = [], Uv = [], I = [], w = Ta.length, low = (e, c) => e > .05 ? 0 : -(.05 - Math.sqrt(Math.max(0, .0025 - (.05 - e) ** 2))) * .55 * c;
  const yo = (s, t) => (nz(s * .37, t * .37) - .5) * .034 + (nz(s * 1.7, t * 1.7) - .5) * .007;   // 床のわずかな高低
  const put = (s, t, y) => { P.push(s * ax[0] + t * rx[0], y, s * ax[1] + t * rx[1]); Uv.push(s, t); };
  const kake = (q, b) => { const a = nz(q * 1.3 + b, b), c = nz(q * 5.1, b + 9); return (a > .66 ? (a - .66) * .32 : 0) + c * .012 + nz(q * 17, b + 4) * .006; };   // ふちの欠け
  for (const s of Sa) for (const t of Ta) { const es = S1 - s, e0 = t - T0, e1 = T1 - t; let S = s, U = t, y = B.yuka + yo(s, t); if (es < .06) S -= kake(t, 3); if (e0 < .06) U += kake(s, 5); if (e1 < .06) U -= kake(s, 7); y += low(es, 1) + low(e0, 1) + low(e1, 1); put(S, U, y); }
  for (let i = 0; i < Sa.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const yoko = (list, uv) => { const n = P.length / 3, H = [0, -.12, -.6, -1.4, -2.4, -3.6]; for (const id of list) { const x = P[id * 3], y = P[id * 3 + 1], z = P[id * 3 + 2], q = uv(id); for (const h of H) { P.push(x, y + h, z); Uv.push(q, h); } } const m = H.length; for (let i = 0; i < list.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = n + i * m + j; I.push(a, a + 1, a + m, a + m, a + 1, a + m + 1); } };
  await koma_(); const last = (Sa.length - 1) * w; yoko(Ta.map((_, j) => last + j), i => Uv[i * 2 + 1]); yoko(Sa.map((_, i) => i * w + w - 1), i => Uv[i * 2]); yoko(Sa.map((_, i) => i * w), i => Uv[i * 2]);
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); ge.setAttribute('uv', new T.BufferAttribute(new Float32Array(Uv), 2)); ge.setIndex(I); ge.computeVertexNormals(); const N = ge.attributes.normal.array; for (let i = 0; i < Sa.length * w; i++) if (N[i * 3 + 1] < 0) { N[i * 3] *= -1; N[i * 3 + 1] *= -1; N[i * 3 + 2] *= -1; }
  const yuka = new T.Mesh(ge, M.mYuka); yuka.frustumCulled = false; g.add(yuka);
  await koma_();
  // 係船柱：鋳物の胴と、張り出した頭。頭は陸の側へ少し傾く
  const pr = [[0, 0], [.295, 0], [.30, .012], [.296, .028], [.27, .036], [.225, .046], [.196, .075], [.184, .13], [.180, .20], [.182, .26], [.196, .305], [.222, .332], [.243, .352], [.252, .378], [.247, .408], [.226, .434], [.18, .454], [.10, .466], [0, .469]].map(p => new T.Vector2(...p)), sp = new T.SplineCurve(pr.slice(5)), kei = new T.LatheGeometry([...pr.slice(0, 5), ...sp.getPoints(44)], 56), kp = kei.attributes.position; for (let i = 0; i < kp.count; i++) { const y = kp.getY(i), f = nameraka(.12, .42, y), a = Math.atan2(kp.getZ(i), kp.getX(i)); kp.setX(i, kp.getX(i) * (1 + .12 * f) - .055 * f + (nz(a * 3 + 9, y * 14) - .5) * .004); kp.setZ(i, kp.getZ(i) + (nz(a * 3, y * 14 + 5) - .5) * .004); } kei.computeVertexNormals();
  const oki = B.oki, [Ls, Lt, Lg] = B.to_r; B.uKei = oki.slice(0, 3).map(([s, t]) => { const f = .43 / (4.55 - .43); return new T.Vector4(s, t, (s - Ls) * f, (t - Lt - .85 * Lg) * f); });
  for (const [s, t] of oki) { const m = new T.Mesh(kei, M.mTetsu); m.position.set(s * ax[0] + t * rx[0], B.yuka + yo(s, t) - .009, s * ax[1] + t * rx[1]); m.rotation.y = -B.jiku / DG + PI / 2 + PI / 2 + .1; g.add(m); }
  // ふちの角材：長さ・すきま・向き・ころび・欠け・はしの折れが、一本ごとにちがう
  await koma_(); const kd = { P: [], U: [], I: [] }; let dan = [[-.106, 0], [-.105, .05], [-.103, .10], [-.101, .134], [-.097, .148], [-.088, .157], [-.075, .161], [-.04, .163], [.0, .1635], [.04, .163], [.075, .161], [.088, .157], [.097, .148], [.101, .134], [.103, .10], [.105, .05], [.106, 0]];
  const bou = (s0, t0, s1, t1, id) => { const L = Math.hypot(s1 - s0, t1 - t0), dx = (s1 - s0) / L, dy = (t1 - t0) / L, xs = [0, .004, .012, .024], kabe = id < 0, ko = kabe ? Math.max(.06, Math.min(.5, Math.abs((s0 + s1) / 2 - 4) * .012)) : .05, wh = dan[dan.length - 1][0]; for (let x = .06; x < L - .03; x += ko) xs.push(x); xs.push(L - .024, L - .012, L - .004, L); const n0 = kd.P.length / 3, w = dan.length, tl = (ran(id, 3) - .5) * .008, yy = (ran(id, 7) - .5) * (kabe ? .008 : .022), r_ = n => kabe ? .5 : ran(id, n), ro = (r_(11) - .5) * .10, rc = Math.cos(ro), rs = Math.sin(ro), th = kabe ? 1 : .90 + .18 * r_(12), kz = kabe ? .62 : mix(.72, .40, r_(13)), kf = kabe ? .10 : mix(.07, .20, r_(14)), ore = kabe ? [0, 0] : [15, 16].map(n => ran(id, n) < .4 ? 1 : .10); let acc = 0; const per = dan.map((p, i) => i ? acc += Math.hypot(p[0] - dan[i - 1][0], p[1] - dan[i - 1][1]) : 0); xs.forEach(x => { const e = Math.min(x, L - x), sh = e < .024 ? (1 - Math.sqrt(Math.max(0, 1 - (1 - e / .024) ** 2))) * .024 : 0, sw = x > L / 2 ? 1 : 0, ow = ore[sw] * nameraka(.24, 0, e); dan.forEach((p, j) => { const kd0 = nz(x * 2.3 + id * 7, p[0] > 0 ? 3 : 9), kk = p[1] > dan[8][1] - .024 && Math.abs(p[0]) > wh - .036 && kd0 > kz ? (kd0 - kz) * kf : 0, q = p[0] - Math.sign(p[0]) * (sh + kk) + (nz(x * 9 + id, j * .7) - .5) * .004 + tl * (x / L - .5), h = p[1] * (1 - sh * 2.2) * th * (1 - ow * (.10 + .62 * nz(j * .55 + id * 3, 4 + sw))) - kk * .7 + (nz(x * 1.1 + id * 3, 2) - .5) * .008 + yy * (p[1] > .02 ? 1 : 0), X = x + (sw ? -1 : 1) * ow * (.01 + .15 * nz(j * .45 + id * 5, 8 + sw)), q_ = q * rc - h * rs, h_ = h * rc + (kabe ? 0 : q * rs), S = s0 + dx * X - dy * q_, T_ = t0 + dy * X + dx * q_; kd.P.push(S * ax[0] + T_ * rx[0], B.yuka - .012 + h_, S * ax[1] + T_ * rx[1]); kd.U.push(kabe ? x + id * 16 : x + id * 16 + .5, per[j]); }); }); for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = n0 + i * w + j; kd.I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } for (const i of [0, xs.length - 1]) for (let j = 1; j < w - 1; j++) kd.I.push(n0 + i * w, n0 + i * w + j, n0 + i * w + j + 1); };
  let id = 1; const narabe = (f, a, b, aki) => { for (let x = a; x < b - .5;) { const L = Math.min(b - x, .95 + 1.7 * ran(id, 1)), e = x + L, hit = aki.find(q => x < q[1] && e > q[0]); if (hit) { if (hit[0] - x > .7) bou(...f(x, 4), ...f(hit[0], 5), id++); x = hit[1]; continue; } bou(...f(x, 4), ...f(e, 5), id++); x = e + .05 + .5 * ran(id, 2) ** 2; } }, yo_ = q => (ran(id, q) - .5) * .075;
  if (!naga) { narabe((x, q) => [x, T1 - .22 + yo_(q)], S0, S1 - .12, oki.map(([s]) => [s - 2.3, s + .8])); narabe((x, q) => [x, T0 + .22 + yo_(q)], S0, S1 - .12, []); for (const [t, L, i] of [[-6.02, 2.31, 156], [-3.57, 1.12, 118], [-2.02, 2.12, 153], [.19, 1.29, 159]]) { id = i; bou(S1 - .22 + yo_(4), t, S1 - .22 + yo_(5), t + L, i); } }   // 正面の四本は、長さとすきまを決めて置く
  else { const w = (Fr - .02) / 2; dan = [[-w, 0], [-w, .10], [-w + .004, .30], [-w + .008, .52], [-w + .012, Fh - .055], [-w + .022, Fh - .022], [-w + .040, Fh - .006], [-w + .075, Fh - .001], [0, Fh], [w - .075, Fh - .001], [w - .040, Fh - .006], [w - .022, Fh - .022], [w - .012, Fh - .055], [w - .008, .52], [w - .004, .30], [w, .10], [w, 0]]; let j = -1; for (let s = S0; s < S1 - 2;) { const L = Math.min(9.6 + ran(j, 4) * .7, S1 - s); bou(s, T1 - w - .02 + (ran(j, 5) - .5) * .022, s + L, T1 - w - .02 + (ran(j, 6) - .5) * .022, j--); s += L + .018; } }   // 沖の側の低い壁
  await koma_(); const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.BufferAttribute(new Float32Array(kd.P), 3)); kg.setAttribute('uv', new T.BufferAttribute(new Float32Array(kd.U), 2)); kg.setIndex(kd.I); kg.computeVertexNormals(); const ku = new T.Mesh(kg, M.mKuru); ku.frustumCulled = false; g.add(ku);
  await koma_();
  // もやい綱：三つ打ち。輪を柱にかけ、ふちを越えて水ぎわへ下りる
  const tsuna = (pts, R) => { const cv = new T.CatmullRomCurve3(pts.map(([s, t, y]) => new T.Vector3(s * ax[0] + t * rx[0], B.yuka + y, s * ax[1] + t * rx[1])), false, 'centripetal'), L = cv.getLength(), n = Math.round(L / .0135), F = cv.computeFrenetFrames(n, false), m = 21, p = [], u = [], x = []; for (let i = 0; i <= n; i++) { const c = cv.getPointAt(i / n), l = i / n * L; for (let j = 0; j <= m; j++) { const a = j / m * 2 * PI, q = Math.abs(Math.cos(1.5 * a - l / .235 * PI * 1.5)), r = R * (.80 + .22 * Math.pow(q, .7)), ca = Math.cos(a) * r, sa = Math.sin(a) * r, N = F.normals[i], W = F.binormals[i]; p.push(c.x + N.x * ca + W.x * sa, c.y + N.y * ca + W.y * sa, c.z + N.z * ca + W.z * sa); u.push(l, q); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; x.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } const G_ = new T.BufferGeometry(); G_.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); G_.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); G_.setIndex(x); G_.computeVertexNormals(); const o = new T.Mesh(G_, M.mTsuna); o.frustumCulled = false; g.add(o); };
  if (!naga) { const [bs, bt] = oki[0], th = PI - .27, R = .033, d = .80, c = Math.cos(th), q = Math.sin(th), w = [], oku2 = (x, y, h) => w.push([bs + x * c - y * q, bt + x * q + y * c, h]), rr = .235; oku2(d, .012, .036); oku2(.55, .085, .045); oku2(.30, .17, .10); for (let a = 50; a <= 310; a += 26) oku2(Math.cos(a / DG) * rr, Math.sin(a / DG) * rr, .185 + .025 * Math.sin((a - 90) / DG)); oku2(.30, -.17, .10); oku2(.55, -.085, .045); oku2(d, -.012, .036); tsuna(w, R * .92);
    const y1 = T1 + .035; tsuna([[bs + (d - .1) * c, bt + (d - .1) * q, .036], [bs - 1.05, bt + .27, .036], [bs - 1.40, T1 - .14, .040], [bs - 1.62, T1 - .025, .034], [bs - 1.72, y1, -.02], [bs - 1.77, y1 + .012, -.12], [bs - 1.86, y1 + .03, -.7], [bs - 2.0, y1 + .10, -1.8], [bs - 2.2, y1 + .22, -3.5]], R); }
  await koma_();
  // 街灯：亜鉛めっきの柱、曲がった腕、平たい灯具
  { const L = [Ls, Lt], yl = yo(Ls, Lt) - .004, ob = (ge, m, s, t, y, ry = 0) => { const o = new T.Mesh(ge, m); o.position.set(s * ax[0] + t * rx[0], B.yuka + yl + y, s * ax[1] + t * rx[1]); o.rotation.y = -B.jiku / DG + ry + (Lg < 0 ? PI : 0); o.frustumCulled = false; g.add(o); return o; };   // 回したあと x＝右（t）、z＝手前（−s）
    const uvy = ge => { const p = ge.attributes.position, u = ge.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) * .09 + p.getX(i) * .5, p.getY(i)); return ge; };
    ob(uvy(new T.LatheGeometry([[0, .024], [.055, .024], [.10, .024], [.105, .04], [.098, .055], [.085, .07], [.083, .30], [.082, .95], [.078, .97], [.070, 1.0], [.062, 2.6], [.050, 4.18], [.046, 4.2]].map(p => new T.Vector2(...p)), 28)), M.mHashira, L[0], L[1], 0);
    const it = new T.BoxGeometry(.30, .022, .30, 8, 1, 8); ob(uvy(it), M.mHashira, L[0], L[1], .011, .02); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) ob(uvy(new T.CylinderGeometry(.013, .017, .05, 8)), M.mHashira, L[0] + a * .115, L[1] + b * .115, .045);
    ob(uvy(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 4.1], [.0, 4.34], [.05, 4.52], [.20, 4.64], [.42, 4.675], [.62, 4.67]].map(([x, y]) => new T.Vector3(x, y, 0))), 40, .026, 12)), M.mHashira, L[0], L[1], 0);
    const to = new T.SphereGeometry(1, 36, 20), tp = to.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); tp.setXYZ(i, Math.sign(x) * Math.pow(Math.abs(x), .8) * .30, (y > 0 ? Math.pow(y, .7) * .075 : -Math.pow(-y, .35) * .035), Math.sign(z) * Math.pow(Math.abs(z), .8) * .125); } to.computeVertexNormals(); ob(uvy(to), M.mHashira, L[0], L[1] + .85 * Lg, 4.655).rotation.z = .07;
    const re = new T.CircleGeometry(1, 32), rp = re.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i); rp.setXYZ(i, x * .235, -.012 * (1 - x * x - y * y), y * .092); } re.computeVertexNormals(); ob(re, M.mLens, L[0], L[1] + .86 * Lg, 4.619).rotation.z = .07; }
  B.basho = (s, t, y, v) => v.set(s * ax[0] + t * rx[0], y, s * ax[1] + t * rx[1]); B.ax = [ax[0], ax[1], rx[0], rx[1]]; return g;
}

/* ---- 時刻：空・日・月・灯・窓を、その時の姿にする ---- */
const v0 = new T.Vector3(), v1 = new T.Vector3(), so_ = n => M.so[n] || null;
function toki(h) {
  const B = M.B, u = 17 + ((h - 17) % 24 + 24) % 24, H = h >= 41 ? 41 : u; let i = 0; while (i < SORA.length - 2 && SORA[i + 1][0] <= H) i++; let a = SORA[i], b = SORA[i + 1], x = nameraka(.12, .88, (H - a[0]) / (b[0] - a[0]));
  if (b[1] === 'dusk_2') { [a, b] = [b, a]; x = 1 - x; }   // 細かい一枚のある空を、いつも一枚目に
  if (!so_(a[1])) { x = 1; if (!so_(b[1])) { a = b = SORA[0]; x = 0; } } if (!so_(b[1])) { b = a; x = 0; }
  const su = hi(H, B), mo = tsuki(H, B), S = [su, mo], A_ = so_(a[1]), B_ = so_(b[1]);
  const put = (q, o, sk, sh, tn, i) => { const g = q[4] / o.med; if (M.on[i] !== q[1]) { M.on[i] = q[1]; G[sk].value = o.s; G[sh].value = o.sh; oku(G.sK.value, o.b, i); } tn.value.set(q[5][0] * g, q[5][1] * g, q[5][2] * g); const w = S[q[2]], p = q[3], U = G[i ? 'uSB' : 'uSA'].value; U.set(w[1], o.R, p ? Math.max(1.6, w[0]) : 10, p || 10); M.sr[i] = o; };
  put(a, A_, 'sA', 'hA', G.uTA, 0); put(b, B_, 'sB', 'hB', G.uTB, 1); G.uMix.value = x; G.uFine.value = a[1] === 'dusk_2' ? 1 : 0;
  const am = mix(a[4], b[4], x); G.uSoraK.value.set(mix(a[6][0], b[6][0], x), mix(a[4], b[4], x) * 1.05, mix(a[6][1], b[6][1], x), mix(a[6][2], b[6][2], x));
  // じかの光：日。沈んでいれば月
  const yo = nameraka(-3, -8, su[0]), m = 1 / (s_(Math.max(su[0], .2)) + .15 * Math.pow(Math.max(su[0], .2) + 3.885, -1.253)), I = 5.2 * nameraka(-.6, 3.5, su[0]);
  if (su[0] > -1) { kata(su[0], su[1], G.uSun.value); G.uSunC.value.set(Math.exp(-m * .085) * I, Math.exp(-m * .165) * I, Math.exp(-m * .31) * I); M.kira = .5 * nameraka(.6, 2.5, su[0]); const z = nameraka(-.6, 6, su[0]); G.uTama.value.set(mix(16, 60, z), mix(7, 56, z), mix(2.2, 50, z), .267); }
  else { kata(mo[0], mo[1], G.uSun.value); const q = .62 * yo * nameraka(1, 14, mo[0]); G.uSunC.value.set(.70 * q, .86 * q, 1.10 * q); M.kira = .55; const z = nameraka(-.5, 16, mo[0]), w = mix(1.4, 3.4, z) * nameraka(3, -6, su[0]) + .5; G.uTama.value.set(w, w * mix(.70, .97, z), w * mix(.40, .90, z), .259); }
  const d = G.uSun.value; G.uHp.value.set(d.x * G.uAx.value.x + d.z * G.uAx.value.y, d.x * G.uAx.value.z + d.z * G.uAx.value.w, d.y); G.uKira.value = M.kira;
  // 灯：日の入りのころ点き、日の出のころ消える。窓は、夜がふけると一つずつ消える
  const w = H, hi_ = nameraka(16.45 + 24, 17 + 24, w) + (w < 40 ? nameraka(30.1, 29.6, w) : 0), ya = mix(1, 1.9, yo); M.hi_ = hi_ * ya;
  const md = [[17, .33], [19, .46], [21, .43], [22.5, .32], [23.7, .19], [25, .10], [27, .06], [28.6, .08], [29.5, .16], [30.2, .11], [31, 0], [39.6, 0], [40.4, .17], [41, .33]]; let j = 0; while (j < md.length - 2 && md[j + 1][0] <= w) j++; const mv = mix(md[j][1], md[j + 1][1], clamp((w - md[j][0]) / (md[j + 1][0] - md[j][0]), 0, 1)); G.uHi.value.set(M.hi_, mv, 3.4 * mix(1, 2.4, yo) * Math.min(1, hi_ * 2)); G.uRanC.value.set(1, .62, .30).multiplyScalar(95 * hi_ * mix(1, .8, yo)); M.uIro.value.set(.6 * M.hi_ * mix(1, .46, yo), M.hi_, 0); M.hi.visible = M.hiE.visible = M.hi_ > .01; M.yo = yo;
  { const j = J0 + H / 24, t = (280.46061837 + 360.98564736629 * (j - 2451545) + B.lon) % 360; M.uHo.value.set(t / DG, B.lat / DG, .0192, nameraka(.25, 1, yo) * .72); M.hosi.visible = yo > .25; }
  G.uKumo.value.set(.26 * nameraka(7, 17, su[0]), H * .16); M.uHiru.value.x = .56 * nameraka(1, 14, su[0]) + .22 * nameraka(-5, 1, su[0]) * (1 - nameraka(1, 14, su[0]));
  M.mato = mix(a[7] ?? 1, b[7] ?? 1, x); G.uMoya.value = mix(mix(.28, 1, nameraka(10, 2, Math.abs(su[0]))), .55, yo);
  const ks = mix(1, .72, yo) * B.sumi;   // sumi：その町の空気の澄み具合（遠くの山が見える日の範囲で）
  G.uKasumi.value.set(ks / 19000, ks / 15500, ks / 11500);
}

/* ---- 船：道の上の所、光の筋 ---- */
const michiAt = (l, t, o) => { let i = 0; while (i < l.length - 2 && l[i + 1][2] <= t) i++; const a = l[i], b = l[i + 1], x = clamp((t - a[2]) / (b[2] - a[2]), 0, 1); return o.set(mix(a[0], b[0], x), 0, -mix(a[1], b[1], x)); };
function suji(B, gyaku) {   // 目に入る所だけの筋。gyaku＝着く船
  const end = 1.02, n = 200, pts = []; for (let i = 0; i <= n; i++) { const t = i / n * end, p = michiAt(B.michi, t, new T.Vector3()); pts.push([p, gyaku ? KOKAI - t : t]); } for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) pts[i][0].lerp(v0.copy(pts[i - 1][0]).add(pts[i + 1][0]).multiplyScalar(.5), .5);
  B.ten = pts.map(q => q[0]); let km = 0; pts.forEach((q, i) => { q[2] = km += i ? q[0].distanceTo(pts[i - 1][0]) / 1000 : 0; }); B.km = pts.map(q => q[2]); const P = [], A = [], I = []; [15.4, 18.5, 33.5, 22, 10, .4].forEach((y, l) => { const n0 = P.length / 3; pts.forEach(([p, t, m]) => { for (const w of [-1, 1]) { P.push(p.x, y, p.z); A.push(w, t, l, m); } }); for (let i = 0; i < n; i++) { const a = n0 + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('a', new T.BufferAttribute(new Float32Array(A), 4)); g.setIndex(I); return g;
}

/* 岸壁を出てから a 秒の船の所（筋と同じ、なめらかにした道の上） */
const tokoro = (B, a, o) => { if (a > 1.01) return michiAt(B.michi, a, o); const L = B.ten, x = clamp(a, 0, 1.01) / 1.02 * (L.length - 1), i = Math.min(L.length - 2, x | 0); return o.copy(L[i]).lerp(L[i + 1], x - i); };
const kyori = (B, a) => { const L = B.km, x = clamp(a, 0, 1.02) / 1.02 * (L.length - 1), i = Math.min(L.length - 2, x | 0); return mix(L[i], L[i + 1], x - i); };   // その船の、岸壁からの道のり（km）
/* ---- 船のすがたと灯：全長 144 m・幅 23 m、実寸のまま。灯＝前後 m・高さ m・強さ・種（0 客室の窓、1 荷役の灯〔着いているとき〕、2 マストの白い灯） ---- */
const NAGA = 72, HABA = 11.5, SEKI = 3, TOMO = [[37, 33, .34, 3], [-31, 37, .56, 2], ...[.20, .09, .26, .13, .22, .08, .16, .28, .11, .21, .14].map((q, i) => [-40 + i * 8.3, i % 2 ? 18.5 : 15.4, q, 0]), [-67, 17, .62, 1], [-49, 23, .30, 1], [13, 23.5, .22, 1]];
function fune3() {
  const d = (n, s) => new T.BufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage), g = new T.BufferGeometry(), h = new T.BufferGeometry(); g.setAttribute('position', d(SEKI * 4, 3)); g.setAttribute('a', d(SEKI * 4, 4)); g.setIndex([0, 1, 2].flatMap(i => [0, 1, 2, 2, 1, 3].map(j => i * 4 + j)));
  h.setAttribute('position', d(SEKI * TOMO.length, 3)); h.setAttribute('a', d(SEKI * TOMO.length, 4)); g.setDrawRange(0, 0); h.setDrawRange(0, 0); return { g, h };
}

/* 近い港は、はっきり。遠い港は、こもって小さく */
const koe = (i, B) => i === B.kochi ? { gain: .55, ref: 9, lp: 9000, fade: .18 } : { gain: .20, ref: 16, lp: 750, fade: .3 };

export default {
  options: ['函館', '青森'], choice: 0, hall: [1.9, .13], antialias: false, near: .1, far: 900,
  view: { pc: { ref: 1.6, fov: 42 }, sp: { ref: 375 / 812, fov: 62 } },
  look: { yaw: [-Infinity, Infinity], pitch: [-.42, .75], yaw0: -(SP ? 232.5 : 243) / DG, pitch0: (SP ? 3.4 : 2.2) / DG },

  /* 開くまで：素材の取り寄せと、最初の一枚に要る式の組み立てを、並べて進める。ほかの式（床の石つぶ・船・星・溶けこみ）は、開いたあとに一コマ一つずつ（narasu） */
  async init(k) {
    const r = k.r, B = MACHI[0], v = x => ({ value: x }), gl = r.getContext(), hakaru = /hakaru/.test(location.search); M.J = n => { if (hakaru) gl.getError(); window.__listen.marks[n] ??= Math.round(performance.now()); }; M.J('i_hajime');
    r.autoClear = false; r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.debug.checkShaderErrors = hakaru; const nul = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); nul.needsUpdate = true;
    const saki = t => hakobu(r, t), tori = Promise.all([sora(k, 'dusk_2', true).then(async o => { await saki(o.s); await saki(o.f); M.J('i_sora'); return o; }), machi(k, B).then(() => M.J('i_machi')), k.tex(at('y_c.webp'), { soto: true, srgb: false, repeat: true, aniso: 16 }).then(saki), k.tex(at('y_n.webp'), { soto: true, srgb: false, mip: false, aniso: 1 }).then(t => { t.format = T.RedFormat; return saki(t); }), k.tex(at('sabi.webp'), { soto: true, srgb: false, repeat: true }).then(saki)]); tori.catch(() => {});
    M.so = {}; M.on = []; M.sr = []; M.uHo = v(new T.Vector4()); M.h = 17; M.mb = []; M.oto = [0, 0]; M.kie = 0; M.n = 0;
    Object.assign(G, { sA: v(nul), sB: v(nul), sF: v(nul), sK: v(soraChi()), cF: v(nul), aF: v(nul), nF: v(nul), cZ: v(nul), aZ: v(nul), nZ: v(nul), uSA: v(new T.Vector4(257.2, 1, 10, 10)), uSB: v(new T.Vector4(0, 1, 10, 10)), rF: v(new T.Vector4()), rZ: v(new T.Vector4()), uTA: v(new T.Vector3(1, 1, 1)), uTB: v(new T.Vector3(1, 1, 1)), uKasumi: v(new T.Vector3()), uHi: v(new T.Vector3(1, .7, 3)), uSun: v(new T.Vector3(0, -1, 0)), uSunC: v(new T.Vector3()), uHp: v(new T.Vector3(0, 0, 1)), uKira: v(0), hA: v(Array.from({ length: 9 }, () => new T.Vector3())), hB: v(Array.from({ length: 9 }, () => new T.Vector3())), uHas: v(new T.Vector2(1, 0)), uLod: v(new T.Vector2()), uMix: v(0), uFine: v(1), uMoya: v(1), uSoraK: v(new T.Vector4()), uE: v(new T.Vector4()), uDir: v(new T.Matrix4()), uEye: v(new T.Vector3()), uUmi: v(new T.Vector3()), uMura: v(null), uPx: v(.001), uNaga: v(0), uNami: v(1), uKoma: v(0), uDip: v(-.066), uAx: v(new T.Vector4()), uRan: v(new T.Vector4()), uRanC: v(new T.Vector3()), uKei: v([]), uDai: v(new T.Vector4()), uFuchi: v(new T.Vector4()), uToR: v(new T.Vector2()), uKumo: v(new T.Vector2()), yC: v(nul), yN: v(nul), uTsu: v(nul), sabi: v(nul), uKind: v(0), eA: v(null), eB: v(null), wA: v(null), wB: v(null), uOto: v(new T.Vector4(0, 0, 180, 0)), uTama: v(new T.Vector4(0, 0, 0, .26)), uGa: v(new T.Vector2(1, 1)) });
    // 式：最初の一枚に要る九本。組み立ては裏で進む（待たない）
    const an = n => ({ wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: Math.min(n, r.capabilities.getMaxAnisotropy()) }), kumu = m => { tri.material = m; r.compile(hitotsu, c0); return m; }; M.kumu = kumu; M.an = an;
    M.uToku = { p: v(nul), q: v(nul), b: v(0) }; M.mToku = kumu(mat(TOKU, M.uToku)); M.mToko = kumu(mat(TOKO, G)); const mae = kind => mat(MAE_F, { ...G, uKind: v(kind) }, { vert: MAE_V, depthTest: true, depthWrite: true, side: T.DoubleSide }); M.mYuka = kumu(mae(0)); await ma();   // 長い式から先に
    M.nA = nami(46, 3, 48, 48, .0011, 1.5, 7); M.nB = nami(4.3, 5, 66, 48, .0019, 2.6, 11); M.mA = kumu(mat(NAMI(48), { w: M.nA.w, f: M.nA.f, uN: v(48) })); M.mB = kumu(mat(NAMI(48), { w: M.nB.w, f: M.nB.f, uN: v(48) }));
    await ma(); M.mUtsu = kumu(mat(UTSU, G)); M.mTetsu = mae(1); M.mTsuna = mae(2); M.mKuru = mae(3); M.mHashira = mae(4); M.mLens = mae(5);
    M.uT = { p: v(null), s: v(new T.Vector4()) }; M.mTate = kumu(mat(TATE, M.uT)); M.uN = { p: v(null), s: v(new T.Vector3()) }; M.mNiji = kumu(mat(NIJI, M.uN)); M.uS = { p: v(null), g0: v(null), g1: v(null), g2: v(null), uS: v(new T.Vector4(.07, .32, 0, .011)), uK: v(new T.Vector3(.24, 1.34, 1.18)), toneMappingExposure: v(1) }; M.mShi = kumu(mat(SHIAGE(T.ShaderChunk.tonemapping_pars_fragment), M.uS));
    // 街灯
    const add = { vert: HI_V, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true }, kara = new T.BufferGeometry();
    M.uIro = v(new T.Vector3(.6, 1, 0)); M.uTk = v(0); M.uDpr = v(1); const hu = e => ({ uE: G.uE, uEye: G.uEye, uOto: G.uOto, uIro: M.uIro, uEnv: v(e), uDpr: M.uDpr, uT: M.uTk }); M.hiE = new T.Points(kara, mat(HI_F, hu(1), add)); M.hi = new T.Points(kara, mat(HI_F, hu(0), { ...add, depthTest: true })); M.hiE.frustumCulled = M.hi.frustumCulled = false; M.sHi = new T.Scene(); M.sHi.add(M.hiE); kumu(M.hiE.material);
    M.J('i_shiki'); await ma();
    // 船の光の筋（出る・着く）・星・溶けこみ：形だけ用意して、式は開いたあとに組む
    M.uHiru = v(new T.Vector2()); M.fu = [0, 1].map(g => { const uFu = v(new T.Vector4(-1, 1.1, 0, g ? 0 : 1)), m = e => { const o = new T.Mesh(kara, mat(FUNE_F, { uE: G.uE, uEye: G.uEye, uFu, uHiru: M.uHiru, uEnv: v(e), uDpr: M.uDpr, uGa: G.uGa, aF: G.aF, aZ: G.aZ, rF: G.rF, rZ: G.rZ, uHas: G.uHas }, { ...add, vert: FUNE_V, depthTest: !e, side: T.DoubleSide })); o.frustumCulled = false; o.visible = false; return o; }; const o = { uFu, a: m(0), e: m(1) }; o.a.renderOrder = 8; k.scene.add(o.a); M.sHi.add(o.e); return o; });
    M.hosi = new T.Mesh(new T.BufferGeometry(), mat(HO_F, { uHo: M.uHo, uEye: G.uEye, uDpr: M.uDpr, uGa: G.uGa, aF: G.aF, aZ: G.aZ, rF: G.rF, rZ: G.rZ, uHas: G.uHas }, { ...add, vert: HO_V, depthTest: true, side: T.DoubleSide })); M.hosi.frustumCulled = false; M.hosi.visible = false; M.hosi.renderOrder = 7; k.scene.add(M.hosi);
    M.uNo = { p: v(nul), a: v(0) }; M.mNo = mat(`precision highp float;in vec2 v;out vec4 o;uniform sampler2D p;uniform float a;void main(){o=vec4(texture(p,v).rgb,a);}`, M.uNo, { blending: T.NormalBlending, transparent: true }); M.toP = [new T.Vector3(), new T.Vector3()]; M.fune = [];
    // 船：すがた（面）と灯（点）。景色と、水に映す一枚の両方に置く
    { const F = M.f3 = fune3(), kasane = { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, side: T.DoubleSide }, ku = v(new T.Vector4(0, 0, 180, 0)); M.uIroF = v(new T.Vector3());
      M.suga = [0, 1].map(e => { const o = new T.Mesh(F.g, mat(SUGA_F, { ...G, uEnv: v(e) }, { vert: SUGA_V, ...kasane, depthTest: !e })); o.frustumCulled = o.visible = false; o.renderOrder = e ? -1 : 7.5; (e ? M.sHi : k.scene).add(o); return o; });
      M.tomo = [0, 1].map(e => { const o = new T.Points(F.h, mat(HI_F, { ...hu(e), uIro: M.uIroF, uOto: ku }, { ...add, depthTest: !e })); o.frustumCulled = false; o.renderOrder = e ? 1 : 9.5; (e ? M.sHi : k.scene).add(o); return o; }); }
    // 波・映りこみの升、手前と遠く
    await ma(); const Nn = SP ? 256 : 512, W = M.eW = SP ? 1280 : 2048; M.wA = RT(Nn, Nn, an(8)); M.wB = RT(Nn, Nn, an(8)); G.wA.value = M.wA.texture; G.wB.value = M.wB.texture; M.eA = RT(W, 560); M.eB = RT(W, 144); G.eA.value = M.eA.texture; G.eB.value = M.eB.texture;
    await ma(); G.uMura.value = await mura(); await ma(); const to = new T.Mesh(tri.geometry, M.mToko); to.frustumCulled = false; to.renderOrder = -9; k.scene.add(to); await tateru(k, B); M.hi.renderOrder = 9; k.scene.add(M.hi); this.kotoba(k); this.resize(k); M.J('i_katachi');
    const [so, , yc, yn, sa] = await tori; M.J('i_sozai'); M.so.dusk_2 = so; G.sF.value = so.f; oku(G.sK.value, so.fb, 2); G.yC.value = yc; G.sabi.value = sa;
    { const t = RT(1024, 1024, { type: T.UnsignedByteType, ...an(16) }); M.uToku.p.value = yn; M.uToku.b.value = 3; egaku(r, M.mToku, t); yn.dispose(); G.yN.value = t.texture; }   // 床の向き・ざらつき・高さ（灰色四つ）を一枚の四色へ
    await ma(); await shikiMatsu(r); utsusu(k, B); toki(17); M.J('i_owari'); k.say('海に触れると、一日が動きだす'); k.r.domElement.classList.add('oseru');
  },
  /* 開いたあとの仕度：一コマに一つ。組み立ては先にまとめて頼み、できた物から、見えない明るさでひと描きして慣らす */
  narasu(k) {
    const { r } = k, n = M.n++; if (n < 2) return;
    if (n === 2) {
      M.J('i_hiraita'); M.J = null; M.mTsubu = M.kumu(mat(TSUBU, { uL: { value: 3 }, uI: { value: 1 } })); M.kumu(M.suga[0].material); M.kumu(M.fu[0].a.material); M.kumu(M.hosi.material); M.kumu(M.mNo);
      const dekita = m => r.properties.get(m).currentProgram?.isReady() !== false;
      M.ato = [
        () => dekita(M.mTsubu) && (() => { const t = RT(1024, 1024, { type: T.UnsignedByteType, ...M.an(8) }); egaku(r, M.mTsubu, t); M.mTsubu.dispose(); G.uTsu.value = t.texture; return 1; })(),
        () => dekita(M.suga[0].material) && (M.suga.forEach(o => { o.visible = true; }), 1),
        () => dekita(M.fu[0].a.material) && (M.miseru = 'fu'),
        () => dekita(M.hosi.material) && M.hosi.geometry.index && (M.miseru = 'ho'),
        () => dekita(M.mNo) && (egaku(r, M.mNo, null), 1),
        () => k.oto.ctx && (this.shio(k), 1),
        () => { window.__listen.marks.sorotta = Math.round(performance.now()); return 1; }
      ];
      this.atode(k); return;
    }
    if (M.ato.length && M.ato[0]()) M.ato.shift();
  },
  /* 字：題の所に大きく出る時計と便の一行、画の外で鳴る汽笛の方を知らせる、はしの札 */
  kotoba(k) {
    const st = document.createElement('style'); st.textContent = `#tokei{position:absolute;left:0;right:0;top:calc(max(8px,env(safe-area-inset-top)) + 44px);margin:0;opacity:0;transition:opacity .25s;font-variant-numeric:tabular-nums}.hibiki #tokei{opacity:1;transition-duration:.12s}#tokei b{display:block;font-weight:400;font-size:44px;line-height:1.36;letter-spacing:.08em;text-indent:.08em}#tokei span{display:block;font-size:17px;line-height:1.7;min-height:1.7em;letter-spacing:.06em;opacity:0;transition:opacity .25s}#tokei span.on{opacity:1;transition-duration:.12s}.hashi{position:fixed;z-index:3;top:0;display:flex;align-items:center;gap:12px;min-height:48px;min-width:48px;padding:0 max(16px,1.8vw);font-size:18px;letter-spacing:.1em;white-space:nowrap;text-shadow:0 0 2px #0a0f16cc,0 1px 5px #0a0f16c0,0 0 18px #0a0f16a0;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}.hashi.on{opacity:1;visibility:visible;transition-duration:.12s}.hashi i{width:17px;height:17px;border:solid #fffaf0;border-width:2.5px 0 0 2.5px;opacity:calc(.42 + .58*var(--k,0));filter:drop-shadow(0 0 2px #0a0f16b0) drop-shadow(0 0 calc(var(--k,0)*7px) #ffe7b4);transform:rotate(-45deg)}.hashi.hi{left:0}.hashi.mi{right:0;flex-direction:row-reverse}.hashi.mi i{transform:rotate(135deg)}.hashi.naka{transform:translateX(-50%)}.hashi.naka i{display:none}@media(max-width:620px){#tokei b{font-size:34px}#tokei span{font-size:15px}.hashi{font-size:16px;padding:0 14px}}@media(max-height:500px){#tokei b{font-size:26px;line-height:1.3}#tokei span{font-size:14px;line-height:1.5}}`; document.head.append(st);
    const c = document.createElement('div'); c.id = 'tokei'; M.tokei = document.createElement('b'); M.tokei.setAttribute('aria-hidden', 'true'); M.binsen = document.createElement('span'); M.binsen.setAttribute('role', 'status'); c.append(M.tokei, M.binsen); document.querySelector('header').append(c);
    M.hashi = MINATO.map((n, i) => { const b = document.createElement('button'), j = document.createElement('span'); b.className = 'hashi'; b.append(document.createElement('i'), j); j.textContent = n + 'の汽笛'; b.setAttribute('aria-label', n + 'の汽笛のほうを見る'); b.onclick = () => { M.sawatta = true; const [a, e] = M.B.to[i], y = -a / DG; k.turnTo(y + Math.round((k.look.yaw - y) / 2 / PI) * 2 * PI, e / DG); }; document.body.append(b); return b; });
  },
  /* 最初の一枚のあとに読む物：音、一日ぶんの空、一周の地、もう一つの町 */
  async atode(k) {
    const W = new URL('../', import.meta.url).href; for (const [n, u] of [['kite0', at('k_hako.mp3')], ['kite1', at('k_aomo.mp3')], ['fue', W + 'flute.wav'], ['ki', W + 'wood.wav'], ['roku0', W + 'hakodate.mp3'], ['roku1', W + 'aomori.mp3']]) k.oto.load(n, u)?.catch?.(() => {});
    k.get(at('hoshi.bin')).then(async b => { const s = new Uint16Array(b), g = new Int16Array(b), n = s.length / 4, X = [-.07, -.035, -.015, 0, .015, .035, .07, .3, .65, 1], P = new Float32Array(n * X.length * 8), Q = new Float32Array(n * X.length * 4), I = []; let q = 0; for (let i = 0; i < n; i++) { if (i % 700 === 699) await koma(); X.forEach((x, j) => { for (const w of [-1, 1]) { P.set([s[i * 4] / 65535 * 2 * PI, g[i * 4 + 1] / 32767 * PI / 2, s[i * 4 + 2] / 1000 - 2, g[i * 4 + 3] / 1000], q * 4); Q.set([w, x], q * 2); q++; } if (j) I.push(q - 4, q - 3, q - 2, q - 2, q - 3, q - 1); }); } await koma();
      const o = M.hosi.geometry; o.setAttribute('position', new T.BufferAttribute(new Float32Array(q * 3), 3)); o.setAttribute('a', new T.BufferAttribute(P, 4)); o.setAttribute('b', new T.BufferAttribute(Q, 2)); o.setIndex(I); }).catch(() => {});
    for (const n of new Set(SORA.map(q => q[1]))) if (!M.so[n]) sora(k, n).then(o => { M.so[n] = o; }).catch(() => {});
    const issho = async B => { const z = await chi(k, B.key + '_all'); B.z = z; if (M.B === B) { G.cZ.value = z.c; G.aZ.value = z.a; G.nZ.value = z.n; G.uHas.value.y = 1; } }; await issho(MACHI[0]).catch(() => {});
    await machi(k, MACHI[1]); await koma(); await tateru(k, MACHI[1]); await issho(MACHI[1]);
  },
  resize(k) {
    const d = k.r.getPixelRatio(), w = Math.round(k.w * d), h = Math.round(k.h * d); if (M.main && M.main.width === w && M.main.height === h) return; M.main?.dispose(); M.g?.forEach(g => g.dispose()); M.nokori?.dispose(); M.nokori = null; M.kie = 0;
    M.main = RT(w, h, { depthBuffer: true, samples: 4 }); M.g = [4, 8, 16].map(q => RT(Math.max(2, w / q | 0), Math.max(2, h / q | 0))); M.uS.p.value = M.main.texture; M.g.forEach((g, i) => M.uS['g' + i].value = g.texture); M.uDpr.value = d; M.w = w; M.hh = h; G.uGa.value.set(w, h);
  },
  frame(k, t, dt) {
    this.narasu(k); if (M.tsugi && M.tsugi.san) this.utsuri(k);
    const { r, cam, look } = k; M.koma = ((M.koma ?? 0) + 1) % 64; const T_ = k.time, on = k.playing || T_ > 0;
    // 時：聴くあいだは一時間を一秒で。止めたら、一息で夕方へ戻る
    if (on) { M.h = jikoku(T_); M.modo = 0; } else if (M.h !== 17 && !(M.owari && document.body.classList.contains('toi'))) { M.modo = M.modo || M.h; const g = M.modo; M.m1 = Math.min(1, (M.h === g ? 0 : M.m1) + dt / 1.2); M.h = M.m1 >= 1 ? 17 : mix(g, g > 35 ? 41 : 17, nameraka(0, 1, M.m1)); if (M.h === 17 || M.h === 41) { M.h = 17; M.modo = 0; } } if (M.h !== M.hm || Object.keys(M.so).length !== M.sn) { toki(M.h); M.hm = M.h; M.sn = Object.keys(M.so).length; }
    k.setFov((SP ? this.view.sp : this.view.pc).fov * (CALM ? 1 : yori(M.h))); G.uNaga.value += ((on ? .8 : 0) - G.uNaga.value) * Math.min(1, dt * 4);
    if (on) { this.miru(k, T_); if (T_ > 22.6 && k.playing && !M.hiku) { M.hiku = true; M.loop?.forEach(L => L.gain(0, .42)); this.shizuka(k, .42); } if (T_ >= 24 && k.playing) { M.owari = true; k.end(); } } this.funes(k, on ? T_ : -9); this.sugata(k, on ? T_ : -9); this.akari(k, dt);
    cam.rotation.order = 'YXZ'; cam.rotation.set(look.pitch, look.yaw, 0); cam.updateMatrixWorld(true);
    const tan = Math.tan(cam.fov / 2 / DG), az = -look.yaw * DG, E = G.uE.value, half = Math.min(120, Math.atan(tan * Math.hypot(1, cam.aspect)) * DG + 9), ppd = 1 / (2 * tan / M.hh * DG); G.uPx.value = 2 * tan / M.hh; G.uDir.value.copy(cam.matrixWorld).setPosition(0, 0, 0).scale(v0.set(tan * cam.aspect, tan, -1)); G.uEye.value.copy(cam.position); const lf = Math.max(0, Math.log2(45.5 / ppd) - .35), lz = Math.max(0, Math.log2(22.76 / ppd) - .35); G.uLod.value.set(lf, lz); const pe = M.eW / (2 * half); E.set(((az % 360) + 360) % 360, half, Math.max(0, Math.log2(45.5 / pe)), Math.max(0, Math.log2(22.76 / pe)));
    G.uUmi.value.copy(G.hA.value[0]).addScaledVector(G.hA.value[1], 1).multiply(G.uTA.value).lerp(v1.copy(G.hB.value[0]).addScaledVector(G.hB.value[1], 1).multiply(G.uTB.value), G.uMix.value).addScaledVector(G.uSunC.value, .5 * Math.max(0, G.uSun.value.y)).multiply(v1.set(.0125, .0235, .0250));
    this.me(az, dt);
    // 波
    const tw = CALM && !on ? 0 : t; for (const [n, m, w] of [[M.nA, M.mA, M.wA], [M.nB, M.mB, M.wB]]) { for (let i = 0; i < n.om.length; i++) n.f.value[i] = (n.ph[i] - n.om[i] * tw) % (2 * PI); egaku(r, m, w); } M.J?.('e_nami');
    G.uKoma.value = CALM ? 0 : M.koma % 16; M.uTk.value = tw;
    // 映りこみ：空と地と灯、たてにぼかした三枚
    M.eA.viewport.set(0, 0, M.eW, 512); egaku(r, M.mUtsu, M.eA); r.render(M.sHi, c0);
    for (const [e, y, h, p, x, y0, h0, H] of [[M.eB, 0, 128, M.eA, 1, 0, 512, 560], [M.eA, 520, 32, M.eB, 1.6, 0, 128, 144], [M.eB, 132, 8, M.eA, 3, 520, 32, 560]]) { e.viewport.set(0, y, M.eW, h); M.uT.p.value = p.texture; M.uT.s.value.set(x / M.eW, y0, h0, H); egaku(r, M.mTate, e); } M.J?.('e_utsuri');
    // 画
    r.setRenderTarget(M.main); r.clear(true, true, false); r.render(k.scene, cam); M.J?.('e_fukei');
    let p = M.main; M.g.forEach((g, i) => { M.uN.p.value = p.texture; M.uN.s.value.set((i ? 1 : 1.5) / p.width, (i ? 1 : 1.5) / p.height, i ? 0 : 1); egaku(r, M.mNiji, g); p = g; });
    M.uS.uS.value.z = CALM ? 0 : M.koma; egaku(r, M.mShi, null); if (M.kie > 0) { M.uNo.p.value = M.nokori.texture; M.uNo.a.value = nameraka(0, 1, M.kie); egaku(r, M.mNo, null); M.kie -= dt / .5; } M.J?.('e_shiage'); this.nas(k, dt); if (M.miseru) M.miseru = null;
  },
  /* いまの一枚を残し、つぎの画へ溶かす */
  nokosu(k) { if (!M.ima) return; M.nokori ??= RT(M.w, M.hh, { type: T.UnsignedByteType }); egaku(k.r, M.mShi, M.nokori); k.r.setRenderTarget(null); M.kie = 1; },
  /* 町を移る：聴いている途中なら、時はそのまま、音の遠い近いと向きが入れかわる */
  utsuri(k) {
    const B = M.tsugi, c = SP ? 2 : 1, on = k.playing; M.tsugi = null; this.nokosu(k); utsusu(k, B); const l = B.meguri, y = -l[0][c] / DG; if (!(on && M.sawatta)) { k.look.yaw = y; k.look.pitch = l[0][c + 2] / DG; k.turnTo(y, k.look.pitch); M.mawari = 0; if (on) { const m = this.miru(k, k.time); if (m) [k.look.yaw, k.look.pitch] = m; } }
    if (on) { const t = k.oto.ctx.currentTime; this.oku(k); M.loop?.forEach((L, i) => { const q = koe(i, B); L.gain(q.gain, .15); L.node.filter.frequency.setTargetAtTime(q.lp, t, .12); L.node.p.refDistance = q.ref; }); this.shizuka(k); for (const b of BIN) for (const a of [k.time - b.t, k.time - b.t + 24]) if (a > 0 && a < KOKAI - .1) this.kogu(k, b, t + .03, a, k.time); }
  },
  oku(k) { M.B.to.forEach(([a], i) => kata(0, a, M.toP[i]).multiplyScalar(i === M.B.kochi ? 9 : 16).add(k.cam.position)); },
  /* 写し手の目：向いた方の空の明るさに合わせて、露出をゆっくり変える */
  me(az, dt) { const K = G.uSoraK.value, L = (o, U, t) => { const y = akarusa(o, az, U.x) * kido(t); return Math.pow(y / K.y, K.x) * K.z * y; }, y = mix(L(M.sr[0], G.uSA.value, G.uTA.value), L(M.sr[1], G.uSB.value, G.uTB.value), G.uMix.value); M.mei = y; M.moto ??= y; const e = clamp(Math.pow(M.moto * M.mato / y, .85), .4, 5); M.ex = M.ex === undefined ? e : M.ex + (e - M.ex) * Math.min(1, dt * 3.5); M.uS.uK.value.x = .24 * M.ex; M.uS.uK.value.y = mix(1.34, 1.12, M.yo); },
  /* 見回し：はじめの汽笛の方へ振り向き、夜の港を見て、日の沈む山へ戻る。指が触れたら、そこからは本人に任せる */
  miru(k, t) { if (M.sawatta || CALM) return; const l = M.B.meguri; let i = 0; while (i < l.length - 2 && l[i + 1][0] <= t) i++; const a = l[i], b = l[i + 1], x = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), y = x * x * x * (x * (x * 6 - 15) + 10), c = SP ? 2 : 1, m = [-mix(a[c], b[c], y) / DG + M.mawari, mix(a[c + 2], b[c + 2], y) / DG]; k.turnTo(...m); return m; },
  /* 船の筋と、船についていく音の場所 */
  funes(k, t) {
    M.ima = true; const vis = [99, 99]; if (t >= 0) for (const b of BIN) { const a = t - b.t, w = b.p === M.B.kochi ? 0 : 1; for (const q of [a, a + 24]) if (q >= (w ? KOKAI - 1.1 : 0) && q < (w ? KOKAI + .35 : 1.4) && q < vis[w]) vis[w] = q; } vis.forEach((q, i) => { if (q === 99) vis[i] = -9; });   // いちばん新しい船の筋を
    M.fu.forEach((o, i) => { const s = i ? KOKAI - vis[i] : vis[i], on = vis[i] > -1 && s > 0 && s < 1.02, U = o.uFu.value; U.x = kyori(M.B, s); U.y = i ? -1 : 1; U.z = on ? M.hi_ * nameraka(1.02, .8, s) * nameraka(0, .05, s) : 0; o.a.visible = on && M.uHiru.value.x > .01 || M.miseru === 'fu'; o.e.visible = on && U.z > .01 || M.miseru === 'fu'; if (M.miseru === 'ho') M.hosi.visible = true; else if (M.yo <= .25) M.hosi.visible = false; });
    for (const f of M.fune) { michiAt(M.B.michi, clamp(f.k ? KOKAI - (t - f.t) : t - f.t, 0, KOKAI), v0); f.pos.copy(v0).normalize().multiplyScalar(12); f.pos.y = 0; f.pos.add(k.cam.position); }
  },
  /* 船を置く：着いている船、出ていく船、着く船。汽笛の鳴るあいだだけ、出る船のマストの白い灯がふくらみ、水の映りも明るくなる */
  sugata(k, t) {
    const B = M.B, S = [], u = Math.max(0, t), eye = k.cam.position, { g, h } = M.f3; let n = 1, naru = 0;
    for (const b of BIN) { const a = u - b.t; if (b.p === B.kochi) { if (a >= 0) n--; if (t >= 0 && a >= 0 && a < 1.3) S.push([a, 1]); } else { if ((b.t + KOKAI) % 24 <= u) n++; if (t >= 0) for (const c of [a, a + 24]) if (c > KOKAI - 1.3 && c < KOKAI) S.push([KOKAI - c, -1]); } }
    if (n > 0) S.unshift([0, 0]); if (S.length > SEKI) S.length = SEKI;
    const P = g.attributes.position.array, A = g.attributes.a.array, L = h.attributes.a.array, yo = Math.min(1, M.hi_), m = TOMO.length;
    S.forEach(([s, d], i) => {
      tokoro(B, s, v0); tokoro(B, s + .03, v1).sub(v0).setY(0).normalize(); if (d < 0 && s > .16) v1.negate();   // 舳先の向き。岸壁では、いつも沖へ向けて着ける
      const ex = v0.x - eye.x, ez = v0.z - eye.z, D = Math.hypot(ex, ez), rx = -ez / D, rz = ex / D, si = v1.x * rx + v1.z * rz, co = (v1.x * ex + v1.z * ez) / D, la = (NAGA * Math.abs(si) + HABA * Math.abs(co)) / NAGA * (si < 0 ? -1 : 1), q = v1.x * ez - v1.z * ex > 0 ? -1 : 1, muku = Math.atan2(-v1.z * q, -v1.x * q) * DG;
      for (let j = 0; j < 4; j++) { const x = j & 1 ? 84 : -84, y = j & 2 ? 42 : -2, o = i * 4 + j; P[o * 3] = v0.x + rx * x * la; P[o * 3 + 1] = y; P[o * 3 + 2] = v0.z + rz * x * la; A[o * 4] = x; A[o * 4 + 1] = y; A[o * 4 + 2] = d ? .12 : 1; A[o * 4 + 3] = muku; }
      const f = d > 0 ? tsuyosa(B.kochi, s) : 0; naru = Math.max(naru, f);
      TOMO.forEach(([x, y, st, sy], j) => { const px = ex + v1.x * x, pz = ez + v1.z * x, R2 = px * px + pz * pz, o = (i * m + j) * 4, E = st * 42000 / R2 * (sy === 2 ? yo + (1.2 + 6.8 * yo) * f : yo * (sy === 1 && d ? .1 : 1 + .5 * f)), az = ((Math.atan2(px, -pz) * DG + 360) % 360) / 360; L[o] = E > 1e-7 ? az : (az + .5) % 1; L[o + 1] = (Math.atan2(y - eye.y - R2 / 14646000, Math.sqrt(R2)) * DG + 5) / 25; L[o + 2] = (Math.log2(Math.max(E, 1e-7)) + 24.53) / 24; L[o + 3] = sy ? .6482 : .2576; });
    });
    M.uIroF.value.set(Math.max(M.uIro.value.x, (1.3 - .7 * yo) * naru), Math.max(M.hi_, (.35 + 1.55 * yo) * naru), 0);   /* 昼は小さく、夜は水の映りまで */ g.setDrawRange(0, S.length * 6); h.setDrawRange(0, S.length * m); g.attributes.position.needsUpdate = g.attributes.a.needsUpdate = h.attributes.a.needsUpdate = true;
  },
  /* 音の大きさで、その港のまわりの灯と、水に映る光が伸びちぢみする */
  akari(k, dt) { const B = M.B, U = G.uOto.value; U.x = B.to[0][0]; U.z = B.to[1][0]; for (let i = 0; i < 2; i++) { const l = M.loop?.[i]?.level() ?? (window.__kaikyo.oto?.[i] ?? 0), g = Math.min(1.7, l * (i === B.kochi ? 1.5 : 3) + (k.playing ? .8 * tsuyosa(i, nari(i, k.time)) : 0)); M.oto[i] += (g - M.oto[i]) * Math.min(1, dt * 14); } U.y = M.oto[0]; U.w = M.oto[1]; },
  /* 札：その方角が画の外なら、はしに矢印つきで。見えている所なら、その方角の上に。矢印は、いま聞こえる汽笛の強さで明るくなる */
  nas(k, dt) {
    const on = k.playing, B = M.B, az = -k.look.yaw * DG, tf = Math.tan(k.cam.fov / 2 / DG), hf = Math.atan(tf * k.cam.aspect) * DG, y = Math.round(k.h * clamp(.5 + .5 * Math.tan(k.look.pitch) / tf, .24, .68) - 2.2 * k.h / k.cam.fov) - 60; M.ji = (M.ji || 0) + dt;
    M.hashi.forEach((b, i) => {
      const d = ((B.to[i][0] - az) % 360 + 540) % 360 - 180, n = on ? nari(i, k.time) : 99, hazure = Math.abs(d) > hf - (SP ? 4 : 2.5); if (n < 2.2 && !(b._t <= n)) b._uchi = Math.abs(d) < hf - (SP ? 1.5 : 1); b._t = n;   // こちらの港の札は、鳴りはじめに画の外だった時だけ（港が画に入ってくる所で鳴る便があるので、少しゆるく見る）。見回しで出入りしても、鳴り終わるまで変えない
      const soto = i === B.kochi && !M.sawatta ? !b._uchi : hazure, mi = n < 2.2 && (i !== B.kochi || soto), naka = !soto, f = mi ? Math.round(tsuyosa(i, n) * 20) / 20 : 0, h = d < 0;
      if (b._m !== mi) { b._m = mi; b._h = null; b.classList.toggle('on', mi); } if (!mi) return;
      if (b._n !== naka || b._h !== h) { b._n = naka; b._h = h; b.classList.toggle('naka', naka); b.classList.toggle('hi', h && soto); b.classList.toggle('mi', !h && soto); if (soto) b.style.left = ''; const o = M.hashi[1 - i]; b._d = soto && o._m && o._h === h && !o._d ? 48 : 0; }   // 同じ側に二つ出るときは、あとの札を一段上に
      if (naka) b.style.left = Math.round(k.w * (.5 + .5 * Math.tan(d / DG) / (tf * k.cam.aspect))) + 'px'; if (b._y !== y - b._d) { b._y = y - b._d; b.style.top = b._y + 'px'; } if (b._f !== f) { b._f = f; b.style.setProperty('--k', f); }
    });
    if (on) { const m = Math.floor(M.h * 6 + .001) * 10, t = `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; if (M.tk !== t) M.tokei.textContent = M.tk = t; }
  },

  play(k) {
    const B = M.B, c = SP ? 2 : 1, a0 = B.meguri[0][c] / DG; M.mawari = Math.round((k.look.yaw + a0) / 2 / PI) * 2 * PI; M.sawatta = Math.abs(k.look.yaw + a0 - M.mawari) > .3 && !M.owari; if (M.h !== 17) this.nokosu(k); M.owari = M.hiku = false; this.bin(); k.say(''); this.oku(k); this.shizuka(k);
    M.loop = [0, 1].map(i => k.oto.loop('roku' + i, M.toP[i], koe(i, B)));
    for (const b of BIN) if (b.t + KOKAI > 24) this.kogu(k, b, k.t0, 24 - b.t);   // 17 時の前に出て、いま着くところの船
  },
  /* 題の所の、便の一行（出た時刻・港の名）。つぎの便が出るか、止めるまで、そのまま置く */
  bin(b) { if (b) M.binsen.textContent = `${b.m / 60 | 0}:${String(b.m % 60).padStart(2, '0')}　${MINATO[b.p]}を出港`; M.binsen.classList.toggle('on', !!b); },
  stop(k) { M.loop = null; this.shizuka(k); this.bin(); const m = this.miru(k, M.owari ? 24 : 0); if (m && !M.B.kochi) requestAnimationFrame(() => this.yokeru(k, m)); },
  /* 函館：止めたあとの問いの字が、岸壁の先のふちの角材と重ならない所まで、目をすこし下げる */
  yokeru(k, m) {
    if (k.playing || M.sawatta) return; const B = M.B, V = SP ? this.view.sp : this.view.pc, c = SP ? B.sp : B.pc, a = k.w / k.h, t = Math.tan(V.fov / 2 / DG) * (a > V.ref ? V.ref / a : 1), w = document.createRange(); w.selectNodeContents(document.querySelector('#hito')); const q = w.getBoundingClientRect(); if (!q.height) return;
    const [, s1, t0, t1] = B.kishi, y = B.yuka - B.eye, kasa = p => { for (let i = 0; i <= 24; i++) { const s = s1 - .42 - c.s, u = mix(t0, t1, i / 24) - c.t, e = s * s_(B.jiku) + u * s_(B.jiku + 90), n = s * c_(B.jiku) + u * c_(B.jiku + 90), z = e * s_(-m[0] * DG) + n * c_(-m[0] * DG), x = e * c_(-m[0] * DG) - n * s_(-m[0] * DG), f = z * Math.cos(p) + y * Math.sin(p), X = k.w * (.5 + .5 * x / (f * t * a)), Y = k.h * (.5 - .5 * (y * Math.cos(p) - z * Math.sin(p)) / (f * t)); if (f > 0 && X > q.left - 16 && X < q.right + 16 && Y > q.top - 9) return true; } };
    let p = m[1]; for (let i = 0; i < 36 && kasa(p); i++) p -= .25 / DG; k.turnTo(m[0], p);
  },
  shizuka(k, s = .06) { const t = k.oto.ctx?.currentTime; for (const f of M.fune) { const p = f.g.gain; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); } p.setTargetAtTime(0, t, s); f.s.stop(t + s * 6 + .05); } M.fune.length = 0; },
  tick(k, from, to) {
    const B = M.B; for (const b of BIN) if (b.t >= from && b.t < to) {
      const near = b.p === B.kochi, w = k.t0 + b.t; k.oto.at(M.toP[b.p], 'kite' + b.p, near ? { when: w, gain: .50, ref: 9, lp: 6000 } : { when: w + .03, gain: .26, ref: 16, lp: 620 });
      const [n, note, g] = OTO[b.p]; k.oto.at(M.toP[b.p], n, { when: w + .12, rate: 2 ** (note / 12), gain: g * (near ? 1 : .55), ref: near ? 9 : 16, lp: near ? 9000 : 1600 });
      this.kogu(k, b, w); setTimeout(() => { if (k.playing) this.bin(b); }, Math.max(0, (w - k.oto.ctx.currentTime) * 1000));
    }
  },
  /* 船の進む音の素：二秒の、水を切る低い音。開いたあとに作っておく */
  shio(k) { if (M.shio || !k.oto.ctx) return; const c = k.oto.ctx, n = c.sampleRate * 2, a = c.createBuffer(1, n, c.sampleRate), d = a.getChannelData(0); let x = 0, y = 0; for (let i = 0; i < n; i++) { x += ((Math.random() * 2 - 1) - x) * .09; y += (x - y) * .3; d[i] = y * 3.2 * (.75 + .25 * Math.sin(i / n * 2 * PI * 7)); } for (let i = 0; i < 4000; i++) d[i] = mix(d[n - 4000 + i], d[i], i / 4000); M.shio = a; },
  /* 船の進む音：船について動く。山のかげではこもる。a0＝もう進んでいる時間 */
  kogu(k, b, w, a0 = 0, ima = 0) {
    const c = k.oto.ctx, near = b.p === M.B.kochi; this.shio(k);
    const pos = new T.Vector3(0, 0, -12), L = k.oto.node(pos, { ref: 12, lp: 1500 }), s = c.createBufferSource(), g = c.createGain(), f = { pos, t: a0 ? ima - a0 : b.t, k: near ? 0 : 1, s, g }; M.fune.push(f); s.buffer = M.shio; s.loop = true; s.loopStart = 4000 / c.sampleRate; s.connect(g).connect(L.input);
    const V = [[0, 0], [.10, .16], [.36, .20], [.56, .15], [.85, .06], [2, .025], [3.4, .015], [KOKAI, 0]], K = [[0, 1500], [.42, 1500], [.68, 260], [KOKAI, 220]], gy = l => near ? l : l.map(([t, v]) => [KOKAI - t, v]).reverse(), F = L.filter.frequency;
    for (const [p, l] of [[g.gain, gy(V)], [F, gy(K)]]) { let i = 0; while (i < l.length - 2 && l[i + 1][0] <= a0) i++; const A = l[i], B = l[i + 1]; p.setValueAtTime(a0 && p === g.gain ? 0 : mix(A[1], B[1], (a0 - A[0]) / (B[0] - A[0])), w); for (const [t, v] of l) if (t > a0) p.linearRampToValueAtTime(v, w + t - a0 + .001); }
    s.start(w); s.stop(w + KOKAI - a0 + .05); s.onended = () => { L.end(); const i = M.fune.indexOf(f); if (i >= 0) M.fune.splice(i, 1); };
  },
  pick(k, i) { M.tsugi = MACHI[i] === M.B ? null : MACHI[i]; if (M.tsugi) k.say(''); },
  down() { M.sawatta = true; }, key(k, e) { if (/Arrow/.test(e.key)) M.sawatta = true; }
};
window.__kaikyo = { M, G, MACHI };
