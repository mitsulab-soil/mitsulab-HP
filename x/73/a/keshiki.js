/* © mitsulab. 計算する地球：いま立っている草原
   空は、空気が散らす光を解いた表。草原は写真（Poly Haven・CC0）で、計算した太陽・月・空の光で照らしなおす。
   風（草のしなり・雲の流れ）、水（霧・くもり・雨・ぬれ）、季節（枯れ色）、遠い窓の明かりを、値で足す。
   はじめは光と風だけの軽い式で描き、全部入りの式は、始まってから用意して入れ替える（見え方は同じ）。 */
export function keshiki(K) {
  const { gl, prog, use, f1, f2, f3, f4, bind, SORA, BA, ZEN } = K;
  /* 影：太陽（R）と月（B）。木や茂みに当たるかを、写真の枝葉の形で求める。G は、立っているものの暗さ */
  const kaP = prog(ZEN, `
in vec2 px; out vec4 o; uniform vec4 cam; uniform vec2 yaw; uniform float cx; uniform vec3 S2; uniform int nn; uniform vec2 hb; uniform float jt; ${BA}
float kage(vec3 P, vec3 L){ float r0 = length(P.xz), rm = Rof(degrees(atan(P.x, -P.z))) * .94; if (r0 > rm) P.xz *= rm / r0; vec2 h = P.xz, s = normalize(L.xz); float tn = L.y / length(L.xz), R = 21., t = 0.; vec2 q = h;
 for (int i = 0; i < 4; i++) { float b = dot(h, s), c = dot(h, h) - R * R, k = b * b - c; if (k < 0.) return 1.; t = max(0., -b + sqrt(k)); q = h + s * t; R = mix(R, Rof(degrees(atan(q.x, -q.y))), .75); }
 vec2 uv = vec2((degrees(atan(q.x, -q.y)) + 57.6) / 133.2, (34. - degrees(atan(P.y + t * tn, R))) / 96.); if (uv.x < 0. || uv.x > 1. || uv.y < 0. || t < .4) return 1.;
 return 1. - textureLod(koi, uv, clamp(log2(1. + t * .0093 / R * 57.3 * 22.8 * .6), 4.2, 6.)).r; }
float kg(vec3 P, vec3 L){ if (L.y < -.05) return 1.; float s = 0., w = 0., z = jt * (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5); for (int i = -nn; i <= nn; i++) { float f = float(i) + z, a = f * hb.x, g = exp(-f * f * hb.y), k = cos(a), j = sin(a); s += g * kage(vec3(P.x * k - P.z * j, P.y, P.x * j + P.z * k), L); w += g; } return s / w; }   // 向きを少しずつずらした十一か所（時を流しているあいだは七か所）の平均で、縁をやわらかく。七か所のときは、画素ごとに少しずらして、帯に見えないようにする（jt）。回数を外から渡すのは、式の組み立てを短く済ませるため
float yoko(vec3 d, vec2 uv, vec3 L){ float a = atan(L.x, -L.z) - atan(d.x, -d.z); vec2 s = normalize(vec2(degrees(a), 5.)); s.y = -s.y; float c = -cos(a), k = clamp((1. - textureLod(koi, uv + s * vec2(.013, .016), 4.2).r) * 1.25, 0., 1.), y = 1. - textureLod(koi, uv + s * vec2(.045, .055), 6.).r; return mix(max(k, y * smoothstep(-.6, .1, c)), .88, smoothstep(-.45, .75, c)); }   // 横からの光は、木の片側の広い面に、こちらの後ろからの光は、手前の面に当たる
void main(){
 vec2 q = vec2(px.x - cx, cam.w - px.y) / cam.z; vec3 d = normalize(vec3(q.x * yaw.x + yaw.y, q.y, q.x * yaw.y - yaw.x)); vec2 uv = uvL(d); float el = degrees(asin(d.y)), b = textureLod(moto, vec2(uv.x, .5), 0.).r; bool st = el > b; float R = ME / tan(radians(max(.6, -b))); vec2 hd = normalize(d.xz);
 vec3 P = st ? vec3(hd.x * R, R * tan(radians(el)), hd.y * R) : d * (ME / -d.y); float lm = dot(textureLod(kusa, uv, 5.).rgb, vec3(.2126, .7152, .0722)), tatsu = smoothstep(b - .7, b + 1.6, el) * (1. - smoothstep(.085, .17, lm) * smoothstep(5., 2., el));   // 立っているもの（木・茂み）らしさ
 o = vec4(mix(tatsu > .995 ? 0. : kg(P, S), yoko(d, uv, S), tatsu), mix(1., .8, tatsu), mix(tatsu > .995 ? 0. : kg(P, S2), yoko(d, uv, S2), tatsu), 1.); }`);
  /* 景色。1＝太陽、2＝月。どちらも、届いた所にだけ足す */
  const bgS = `
in vec2 px; out vec4 o; uniform vec4 cam; uniform vec2 yaw; uniform float cx; uniform vec3 eye; ${SORA}
${BA}
uniform vec3 gc, Es, Eh, Ek, nkc; uniform float se, sk, ex, gr, siro, kt, mie, lamp; uniform vec2 nk; uniform sampler2D kumo, nz, kagT; uniform vec4 kz, fr;   // kz = 風の向き（東西・奥行き）・強さ・時刻、fr = 光の縁（m）・光、風の縁・風、nk = いま届いた縁（m）・強さ
#ifdef ZENBU
uniform vec3 S2, Es2, Eh2, Ek2, Lk; uniform float se2, k2, mie2, aki, kiri, kumori, nure, ame, niji; uniform vec4 mado[4]; uniform vec2 fr2;   // fr2 = 月あかりの縁
#endif
const vec3 LU = vec3(.2126, .7152, .0722);
float vn(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return textureLod(nz, (i + f + .5) / 64., 0.).r; }   // 64×64 の乱数の表を、なめらかにつないで読む
// 風のむら：風下へ毎秒 4〜5 m で進む
float mura(vec2 x){ float a = dot(x, kz.xy), b = dot(x, vec2(-kz.y, kz.x)); return smoothstep(.22, .80, vn(vec2(a * .34 - kz.w * 1.55, b * .20)) * .66 + vn(vec2(a * .95 - kz.w * 3.4, b * .55) + 7.) * .34); }
// 草のしなり（m）：むらの強い所で大きく倒れ、もどりながら細かくふるえる。x＝風下へ、y＝横へ
vec2 shinari(vec2 x, float gu){ float a = dot(x, kz.xy), b = dot(x, vec2(-kz.y, kz.x)), g1 = smoothstep(.20, .82, vn(vec2(a * .34 - kz.w * 1.55, b * .20))), p1 = vn(x * 1.25) * 3.4, p2 = vn(x * .8 + 17.) * 3.4, f1 = sin(kz.w * 7.1 + p1 + x.x), f2 = sin(kz.w * 4.1 + p2 - x.y), e = .3 + gu; return vec2(.02 + .18 * g1 + .024 * e * (f1 + .8 * f2), .020 * e * (f2 - .6 * f1)); }
// 雲：雲の高さの面の上で、風上へ戻った所の濃さと濃淡を見る
vec2 kumoS(vec3 d, float tau){ vec2 p = d.xz / d.y - kz.xy * tau; vec3 q = normalize(vec3(p.x, 1., p.y)); vec2 u = vec2(atan(q.x, -q.z) / 6.2831853 + .27, clamp(1. - asin(q.y) / 1.5707963, .004, .996) * .5); float a = textureLod(kumo, u, 0.).r, s = textureLod(kumo, u + vec2(0., .5), 0.).r;
 if (a > .015 && a < .985) { vec2 h = q.xz / (1. + q.y) * 38.; float n = vn(h) * .40 + vn(mat2(.80, .60, -.60, .80) * h * 2.2 + 3.) * .32 + vn(mat2(.28, .96, -.96, .28) * h * 4.9 + 9.) * .18 + vn(mat2(-.45, .89, -.89, -.45) * h * 10.7 + 21.) * .10; a = clamp(a + (n - .5) * 2.0 * a * (1. - a), 0., 1.); } return vec2(a, s); }
vec3 kumoL(vec2 z, float cs, vec3 H, vec3 K, float h){ float q = smoothstep(6., 24., h); z.y = mix(z.y, smoothstep(.34, 1., z.y), mix(.78, .42, q) * smoothstep(.40, .95, z.x)); float rim = z.x * (1. - z.x) * 4.; return (H * (z.y * z.y * mix(.95, .28, .5 + .5 * cs) + rim * 1.7 * (.25 + .95 * z.y) * pow(max(0., cs), 5.) + mix(.07, .17, q)) + K * (.36 + .50 * z.y)) / PI; }
#ifdef ZENBU
vec3 yome(vec3 c){ float g = dot(c, LU); return mix(vec3(g) * vec3(.86, .98, 1.18), c, .36); }   // 夜目：暗い所では、色が見えにくい
float h1n(vec2 p){ return textureLod(nz, (floor(p) + .5) / 64., 0.).r; }
// 雨の一枚の幕：柱ごとに、ちがう高さ・長さ・速さで落ちる細い筋。w＝太さ（柱の幅に対して）
float amesuji(vec2 p, float n, float v, float w, float k){ p.x += p.y * kz.x * .10; vec2 g = vec2(p.x * n, 0.); float c = floor(g.x), a = h1n(vec2(c, k)), b = h1n(vec2(c + 17., k + 9.)), y = p.y * (1.1 + .9 * b) + kz.w * v * (.8 + .4 * a) + a * 37., q = floor(y), h = h1n(vec2(c + q * 7., q + k)), l = .07 + .17 * h, f = fract(y); return exp(-pow((fract(g.x) - .5 - .30 * (h - .5)) / w, 2.)) * smoothstep(0., .05, f) * smoothstep(l, l * .35, f) * step(1. - ame * .62, h1n(vec2(q + 31., c + k))); }
#endif
float todoku(float r, float on, float m){ float x = smoothstep(0., 2.4, r - m); return mix(1. - x, x, on); }
float sora2(vec3 d, vec3 L, float r, float on, float k){ float x = smoothstep(0., 16., r - 9. - k * (1. - dot(d, normalize(vec3(L.x, 0., L.z))))); return mix(1. - x, x, on); }
#ifdef ZENBU
float Dk(vec3 d, float el, float x){ float r = ME / textureLod(moto, vec2(x, .5), 0.).g / cos(radians(el)); return el < 0. ? min(r, ME / -d.y) : r; }   // 霧の中を見通す距離。立っているものまでの距離は、となりへの飛びをならしてある（moto の G）
vec3 kiriIro(float c, float sy, vec3 E, vec3 F, float hi){ vec3 e = mix(E, vec3(dot(E, LU)) * vec3(1.05, .985, .90), .55); return (F * .95 + e * hi * (.05 + .42 * max(0., sy) + .55 * pow(max(0., c), 6.))) / PI; }   // 霧の色。粒のあいだで何度もはね返るので、夕日の色はうすまる
// 霧：地面の近くほど濃い（厚さ 3〜4 m ほどの、浅い霧）。木の上のほうは、霧の上に出る。目から D だけ進むあいだに、光が残る割合
float nokoru(float D, vec3 d){ float u = D * d.y / 3.4, I = abs(u) < .002 ? D : (1. - exp(-u)) * 3.4 / d.y; vec2 p = d.xz * min(D, 60.) * .035 + kz.xy * kz.w * -.02; return exp(-kiri * I * .625 * (.55 + .9 * vn(p * 1.3) * vn(p * .5 + 5.) * 2.)); }
#endif
void main(){
 vec2 q = vec2(px.x - cx, cam.w - px.y) / cam.z; vec3 d = normalize(vec3(q.x * yaw.x + yaw.y, q.y, q.x * yaw.y - yaw.x));
 vec2 uv = uvL(d); float el = degrees(asin(d.y)), c1 = dot(d, S), ang = degrees(acos(clamp(c1, -1., 1.))), b0 = textureLod(moto, vec2(uv.x, .5), 0.).r, gu = 0., m0 = el < b0 ? ME / -d.y : Rof(degrees(atan(d.x, -d.z))), rr = 12. * (1. - exp(-length(d.xz * m0 - gc.xz) / 12.));   // rr＝足もとから、どれだけ先か。遠くほど詰めて、奥の畑と茂みに、ほとんど同時に届くようにする
 float h1 = todoku(fr.x, fr.y, rr), h2 = 0., s1 = sora2(d, S, fr.x, fr.y, sk), s2 = 0., kw = kz.z * todoku(fr.z, fr.w, rr);
#ifdef ZENBU
 float c2 = dot(d, S2), an2 = degrees(acos(clamp(c2, -1., 1.))); if (k2 > 0.) { h2 = todoku(fr2.x, fr2.y, rr); s2 = sora2(d, S2, fr2.x, fr2.y, 26.); }
#endif
 if (kw > .002) {
  if (el < b0) { vec3 P0 = d * m0; gu = mura(P0.xz); vec2 sn = shinari(P0.xz, gu) * kw * .94;
   vec3 P1 = P0 - vec3(kz.x, 0., kz.y) * sn.x - vec3(-kz.y, 0., kz.x) * sn.y; uv = uvL(normalize(P1)); }
  else { gu = mura(d.xz * min(m0, 24.)); vec2 h = uv * vec2(133.2, 96.); float q1 = vn(h * .55 + vec2(kz.w * .9, 3.)) - .5, q2 = vn(h * 1.7 + vec2(9., kz.w * 2.3)) - .5, q3 = vn(h * 4.2 + vec2(kz.w * 3.4, 21.)) - .5; uv += kw * vec2(q1 * 1.1 + q2 * .34 + q3 * .10 - .45 * gu * kz.x, q2 * .26 + q3 * .10) * (.05 + .46 * smoothstep(b0, b0 + 13., el)) * (.45 + .9 * gu) / vec2(133.2, 96.); }
 }
 float a = texture(koi, uv).r, kuro = (1. - max(s1, s2)), kf = 0.; vec3 off = mix(vec3(.020, .032, .052), vec3(.006, .011, .022), smoothstep(0., 50., el)), c = off;
 // 空
 if (a < .997) {
  vec3 u1 = sky(d, S, se) + mix(vec3(.55, .72, 1.) * 4.2e-8, vec3(1., .86, .70) * 1.25e-7, exp(-max(el, 0.) / 9.)), u2 = vec3(0.);
#ifdef ZENBU
  if (k2 > 0.) u2 = yome(sky(d, S2, se2) * k2) * .60;
#endif
 
  if (d.y > .012) { float w0 = fract(kt), k = abs(1. - 2. * w0); vec2 z = mix(kumoS(d, (w0 - .5) * 1.3), kumoS(d, (fract(kt + .5) - .5) * 1.3), k); float f = z.x * .90 * smoothstep(.012, .17, d.y); u1 = mix(u1, kumoL(z, c1, Eh, Ek, se), f); kf = f;
#ifdef ZENBU
   u2 = mix(u2, yome(kumoL(z, c2, Eh2, Ek2, se2)) * .72, f);
#endif
  }
  float nd = smoothstep(3., 25., el); u1 *= mix(1., mix(.58, .86, smoothstep(6., 22., se)), nd); u2 *= mix(1., .62, nd);   // 空の上のほうを、写真の減光フィルターのように落とす（明るい雲の上でも、字が読めるように）。日が高いときは弱く
  c = off * kuro + (u1 * s1 + u2 * s2) * ex;
  c += min(vec3(90.), Es * ex * 9000.) * smoothstep(.290, .262, ang) * smoothstep(-.9, -.4, el + .4) * s1 * (1. - kf * .8);
#ifdef ZENBU
  // 月の面。太陽の向きから、欠け方が決まる
  if (an2 < .45 && k2 > 0.) { vec3 t = (d - S2 * c2) / .00471; float r = length(t), w = 1. / cam.z / .00471; vec3 nn = normalize(t - S2 * sqrt(max(0., 1. - r * r))); c = mix(c, min(vec3(46.), max(vec3(0.), dot(Es2, LU) + (Es2 - dot(Es2, LU)) * 2.6) * ex * 14500.) * (.04 + .96 * smoothstep(-.03, .16, dot(nn, S))) * (.78 + .34 * vn(nn.xy * 2.6 + 4.)), smoothstep(1. + w * .7, 1. - w * .7, r) * s2 * (1. - kf * .8) * step(0., el)); }
  // くもり空：低い雲が、ところどころから広がって空をおおう
  if (kumori > .002) { vec2 p = d.xz / (max(0., d.y) + .13); float n = vn(p * .42 - kz.xy * kt * .9) * .52 + vn(p * 1.1 - kz.xy * kt * 2.1 + 5.) * .30 + vn(p * 2.7 - kz.xy * kt * 4.6 + 9.) * .18, f = smoothstep(0., .35, kumori * 1.35 - n); c = mix(c, Lk * vec3(.86, .985, 1.15) * (1. + 2. * max(0., d.y)) / 3. * (1.05 + 1.25 * smoothstep(.24, .76, n)) * ex * (1. - kuro) + off * kuro, f); kf = max(kf, f); }
  // 虹：太陽のちょうど反対側から 42 度ほどの所。雨と、日の光が両方あるときだけ
  if (niji > .002) { float ra = degrees(acos(clamp(-c1, -1., 1.))), x = (ra - 40.5) / 1.9, y = (53.6 - ra) / 3.2; vec3 k = vec3(exp(-pow((x - .92) * 3.2, 2.)), exp(-pow((x - .55) * 3.4, 2.)), exp(-pow((x - .18) * 3.2, 2.))), j = vec3(exp(-pow((y - .92) * 3.2, 2.)), exp(-pow((y - .55) * 3.4, 2.)), exp(-pow((y - .18) * 3.2, 2.))); c += (k * vec3(1., .82, .95) + .28 * j + .10 * smoothstep(1.4, -.4, x)) * niji * Es * ex * .055 * s1; }
  if (kiri > 1e-4) { float n = nokoru(3000., d); c = mix((kiriIro(c1, S.y, Es, Ek, 1.) * h1 + kiriIro(c2, S2.y, Es2, Ek2, 1.) * h2) * ex + off * 1.5 * (1. - h1) * (1. - h2), c, n); }
#endif
 }
 // 草原
 if (a > .003) {
  float b = textureLod(moto, vec2(uv.x, .5), 0.).r; bool st = el > b; float R = ME / tan(radians(max(.6, -b))); vec2 hd = normalize(d.xz);
  vec3 P = st ? vec3(hd.x * R, R * tan(radians(el)), hd.y * R) : d * (ME / -d.y);
  vec3 k = texture(kusa, uv).rgb, m1 = texture(kusa, uv, 2.2).rgb, m2 = textureLod(kusa, uv, 5.).rgb; k = max(k + (k - m1) * siro, k * .35);
  float l = dot(k, LU), lm = dot(m2, LU), tip = smoothstep(.5, 2.1, l / (lm + .003));
#ifdef ZENBU
  // 枯れ色：緑の強い所ほど、わら色へ
  if (aki > .002) { float gr1 = clamp((k.g - max(k.r, k.b) * .98) / (k.g + .01) * 4., 0., 1.), pa = st ? .8 : .62 + .5 * vn(P.xz * .9); k = mix(k, vec3(l) * vec3(1.62, 1.08, .52), clamp(aki * gr1 * pa, 0., 1.) * .92); l = dot(k, LU); }
  k *= mix(1., .70, nure);
#endif
  vec4 vs = textureLod(kagT, vec2(px.x, cam.y - px.y) / cam.xy, 0.);
  float kure = smoothstep(-6., 6., se), u = .62 + .56 * tip, w1 = max(0., c1); vec3 A = mix(vec3(l), k, mix(.56, .88, kure)) * mix(vec3(2.25, 2.42, 2.95), vec3(2.5), kure), Ay = vec3(l) * vec3(2.2, 2.45, 3.0); A = mix(A, Ay, .7 * smoothstep(-5., -12., se)); vec3 An = mix(mix(vec3(l), k, .56) * vec3(2.25, 2.42, 2.95), Ay, .7);   // An＝まだ何も届いていない夜の草の色
  float mk = smoothstep(b - .3, b + 1.4, el); vec2 mh = vec2(1. + 1.5 * mk * smoothstep(-.6, .75, -dot(hd, normalize(S.xz))), 1.); float mz = 1. + 1.1 * mk * smoothstep(5., 18., se);   // 写真の木は逆光で撮られていて暗い。横や手前から照る日と、日の高い空の明かりのぶんを、木にだけ足す
  vec3 g = off * 0.; g += A * (mh.x * Es * vs.x * vs.y * ((.16 + 1.05 * tip) * (.70 + 1.1 * w1 * w1 * w1) + max(0., S.y) * .55) * mix(vec3(1.), vec3(1.12, 1.03, .62), .7 * w1) + Ek * u * mz) * h1;
#ifdef ZENBU
  { float w2 = max(0., c2); vec3 A2 = mix(mix(An, A, h1), vec3(l) * vec3(1.95, 2.45, 3.3), .74); mh.y += 1.5 * mk * smoothstep(-.6, .75, -dot(hd, normalize(S2.xz))); g += A2 * (mh.y * Es2 * vs.z * vs.y * ((.16 + 1.05 * tip) * (.70 + 1.1 * w2 * w2 * w2) + max(0., S2.y) * .55) + Ek2 * u) * h2; }
#endif
  g *= ex / PI * (1. + kw * (gu - .40) * (.35 + .75 * tip));
#ifdef ZENBU
  g += (Ek * h1 + Ek2 * h2) / PI * ex * nure * .10 * tip * tip;   // ぬれた草の、空のつや
#endif
  g += An * vec3(.050, .080, .115) * (.35 + .8 * tip) * (1. - h1) * (1. - h2); A = mix(An, A, h1);
  // 地球の明かりが、下の草に落ちる。届いた縁が通る所だけ、草の先がほのかに明るむ
  if (!st) { float q0 = length(P.xz - gc.xz), r = q0 / gr, beh = nk.x - 12. * (1. - exp(-q0 / 12.)); g *= 1. - .20 * lamp * exp(-r * r * 1.5); g += A * vec3(.20, .62, .60) * .20 * lamp * exp(-r * r * .75) * (.35 + .9 * tip); if (nk.y > 0. && beh > 0. && beh < 9.) g += A * nkc * nk.y * exp(-beh * .55) * smoothstep(0., .9, beh) * (.05 + .42 * tip); }
#ifdef ZENBU
  if (kiri > 1e-4) { float n = nokoru(Dk(d, el, uv.x), d); vec2 sh = mix(vec2(1.), mix(vec2(.22), vec2(1.), vs.xz), exp(-kiri * 40.));   // 日かげの霧は、空の明かりだけで光る（濃い霧では、光がまわり込む）
   g = mix((kiriIro(c1, S.y, Es, Ek, sh.x) * h1 + kiriIro(c2, S2.y, Es2, Ek2, sh.y) * h2) * ex + vec3(.030, .046, .070) * (1. - h1) * (1. - h2), g, n); }
#endif
  c = mix(c, g, a);
 }
#ifdef ZENBU
 // 遠い家の窓の明かり
 for (int i = 0; i < 4; i++) if (mado[i].z > .002) { float x = degrees(atan(d.x, -d.z)) - mado[i].x, y = el - mado[i].y, r = x * x + y * y; c += vec3(1., .60, .26) * mado[i].z * (exp(-r / .0045) * 2.6 + exp(-r / .12) * .045); }
 // 雨：手前・なか・奥の三枚。空の明るさで光る
 if (ame > .002) { vec2 q3 = q; float r3 = amesuji(q3, 46., 2.3, .062, 3.) * .62 + amesuji(q3 * 1.9 + 3.1, 58., 2.9, .085, 21.) * .50 + amesuji(q3 * 3.6 + 7.7, 66., 3.4, .13, 40.) * .36; vec3 L3 = ((Ek + Lk * .5) * h1 + (Ek2 + Lk * .5) * h2) / PI * ex + off * 1.2; c = mix(c, L3 * 1.9 + c * .25, min(.62, r3 * .55)); }
 c += s2 * Es2 * mie2 * (.018 / (an2 * an2 + .35) + .006 / (an2 + 3.)) * smoothstep(-.8, .2, se2) * ex * (1. - kumori);
#endif
 // まぶしさ（レンズの中で広がる光）
 c += s1 * Es * mie * (.030 / (ang * ang + .35) + .010 / (ang + 3.)) * smoothstep(-.8, .2, se) * ex;
 o = vec4(c, 1.);
}`, bgP = [prog(ZEN, bgS), null]; let machi = null;
  const cam = o => { f4('cam', ...o.cam); f2('yaw', 1, 0); f1('cx', o.cx); };
  function kage(o) { use(kaP); cam(o); bind('kusa', 2, o.kusa); bind('koi', 3, o.koi); bind('moto', 4, o.moto); f3('S', o.S); f3('S2', o.k2 ? o.S2 : [0, -1, 0]); gl.uniform1i(kaP.u('nn'), o.hayai ? 3 : 5); f2('hb', o.hayai ? .0125 : .0075, o.hayai ? .13 : .047); f1('jt', o.hayai ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const MD = new Float32Array(16);
  /* 全部入りの式は、画面を止めずに裏で組み立てる。まだなら軽い式のまま */
  const PAR = gl.getExtension('KHR_parallel_shader_compile');
  let machiT = 0; const junbi = () => { if (!machi) { machi = prog(ZEN, '#define ZENBU\n' + bgS, 1); machiT = performance.now(); } }, dekita = () => { if (bgP[1] || !machi) return !!bgP[1]; if (PAR ? !gl.getProgramParameter(machi.p, PAR.COMPLETION_STATUS_KHR) : performance.now() - machiT < 1500) return false;   /* できたかを尋ねられないブラウザでは、使おうとすると画面が止まる。地球を先に見せて、1.5 秒たってから使う */
    machi.miru?.(); bgP[1] = machi; performance.mark('全部'); return true; };
  /* 軽い式ができたか。まだなら、地球だけを先に出す */
  const karui = () => bgP[0].ok ||= !PAR || !!(gl.getProgramParameter(bgP[0].p, PAR.COMPLETION_STATUS_KHR) && gl.getProgramParameter(kaP.p, PAR.COMPLETION_STATUS_KHR));
  function draw(o) {
    const z = dekita(), P = bgP[z ? 1 : 0]; use(P); cam(o); f3('eye', [0, 0, 0]); bind('sora', 0, o.sora, gl.TEXTURE_3D); bind('nz', 1, o.nz); bind('kusa', 2, o.kusa); bind('koi', 3, o.koi); bind('moto', 4, o.moto); bind('kumo', 5, o.kumo); bind('kagT', 6, o.kagT);
    for (const k of ['S', 'gc', 'Es', 'Eh', 'Ek', 'nkc']) f3(k, o[k]); for (const k of ['se', 'sk', 'ex', 'gr', 'siro', 'kt', 'mie', 'lamp']) f1(k, o[k] || 0); f4('kz', ...o.kz); f4('fr', ...o.fr); f2('nk', ...o.nk);
    if (z) { for (const k of ['S2', 'Es2', 'Eh2', 'Ek2', 'Lk']) f3(k, o[k]); for (const k of ['se2', 'k2', 'mie2', 'aki', 'kiri', 'kumori', 'nure', 'ame', 'niji']) f1(k, o[k] || 0); f2('fr2', ...o.fr2); MD.fill(0); (o.mado || []).forEach((m, i) => MD.set(m, i * 4)); gl.uniform4fv(P.u('mado'), MD); } gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { kage, draw, junbi, dekita, karui };
}
