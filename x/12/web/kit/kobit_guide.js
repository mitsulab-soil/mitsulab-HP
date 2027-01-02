/* © mitsulab. 3D の町（川越・渋谷）で、道の少し先を歩くこびっと。
   形と歩き方は氷川参道のこびっと（x/09/ph/kobit.js・kobit/*.bin）と同じもの。ここでは three.js の町の光の中に置く。
   体は一つの網・一回の描画。足は地面についているあいだ、進んだ分だけ後ろへ下がる（すべらない）。影は太陽の向きから 192 px の小さな画に写し、地面でにじませる。
   使い方：const m = await makeGuide(THREE, { renderer, world, sun, kind:'toki', groundAt, free, tall });  毎こま m.follow(dt, 目標x, 目標z, 見る人, 歩いているか); m.update(dt, camera) */
const { sin, cos, abs, max, min, hypot, PI, exp, atan2, floor, ceil, sqrt } = Math, TAU = PI * 2, D2 = PI / 180, F32 = Float32Array;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a)), norm = v => { const l = hypot(...v) || 1; return v.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/* ---------- 形と動き ---------- */
const kake = (a, b, o = new F32(12)) => { for (let r = 0; r < 12; r += 4) { const p = a[r], q = a[r + 1], s = a[r + 2], t = a[r + 3]; for (let c = 0; c < 4; c++) o[r + c] = p * b[c] + q * b[4 + c] + s * b[8 + c]; o[r + 3] += t; } return o; };
const gyo = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const a = cos(ry), b = sin(ry), c = cos(rz), d = sin(rz), e = cos(rx), f = sin(rx); return [a * c * s, (-a * d * e + b * f) * s, (a * d * f + b * e) * s, x, d * s, c * e * s, -c * f * s, y, -b * c * s, (b * d * e + a * f) * s, (-b * d * f + a * e) * s, z]; };
const PT = ['head', 'body', 'armL', 'armR', 'legL', 'legR'];
export class Ko {
  constructor(d, se) { this.d = d; const L = this.L = d.L, h = d.hy; this.u = se / ((h + 13) * d.s) * d.s; this.p = [[.5, h, .5], [.5, L, .5], [-4, h - 1, .5], [5, h - 1, .5], [-1, L, .5], [2, L, .5]]; this.r = PT.map(() => [0, 0, 0]); this.w = PT.map(() => [0, 0, 0]); this.M = new F32(12 * 7); this.f = [0, .5]; this.up = [0, 0]; this.uz = this.le = this.dz = this.hp = 0; this.v = 0; this.te = null; this.x = this.y = this.z = this.yaw = 0; this.t = Math.random() * 9; this.a = 'tatsu'; this.look = this.nod = 0; this.nn = 0; this.motsu = 0; }
  R(i, x = 0, y = 0, z = 0) { const w = this.w[i]; w[0] = x * D2; w[1] = z * D2; w[2] = -y * D2; }
  /* 足の運び：地面についた足は、体が進んだ分だけ後ろへ下がる（すべらない）。速いほど、足のつく割合が減って、体が浮く */
  ayumi(dt, v) {
    const sp = abs(v), k = ss(.30, 1.0, sp), be = mix(.60, .33, k), S = mix(.95, 1.62, k) * this.L * this.u * ss(0, .25, sp) + 1e-4, f = sp * be / S; if (sp > .04) { this.f[0] = (this.f[0] + f * dt) % 1; } else this.f[0] = this.f[0] < .5 ? this.f[0] + (.02 - this.f[0]) * min(1, dt * 9) : this.f[0] + (1.02 - this.f[0]) * min(1, dt * 9);
    this.f[1] = (this.f[0] + .5) % 1; const am = ss(.03, .22, sp), L = this.L; let hip = L * .9; this.am = am;
    for (const i of [0, 1]) { const q = this.f[i]; let x, l = 0; if (q < be) { x = S * (.5 - q / be); if (x > S) x = S; } else { const s = (q - be) / (1 - be), e = s * s * (3 - 2 * s); x = S * (e - .5); l = sin(PI * s) * mix(1.0, 1.7, k); } x = cl(x / this.u / L, -.86, .86) * am; const a = Math.asin(x); this.w[4 + i][0] = -a; this.w[4 + i][1] = this.w[4 + i][2] = 0; this.r[4 + i][0] = -a; this.up[i] = l * am; if (q < be) hip = max(hip, L * cos(a) + (a > 0 ? 1.0 : 1.9) * abs(sin(a)) * .55); }
    const fl = max(0, .5 - be), g = (this.f[0] % .5) / .5, fly = fl > 0 && g > be / .5 ? sin(PI * (g - be / .5) / (1 - be / .5)) : 0; this.hp += ((hip - L) + fly * 1.1 * k - this.hp) * min(1, dt * 45); const p = this.f[0] * TAU; this.kd = k; this.ph = p;
    const A = cos(p) * am; if (!this.te) { const w = mix(26, 50, k), b = mix(2, 26, k); this.R(2, 6 + w * A - b, mix(3, 9, k)); this.R(3, 6 - w * A - b, -mix(3, 9, k)); } this.R(0, mix(0, -4, k) * am, 4 * A, 2.4 * A); this.w[1][1] = -.10 * A; this.w[1][2] = 0; this.w[1][0] = 0; this.tl = mix(3, 11, k) * am; return am;
  }
  step(dt, v, t = this.t += dt) {
    const am = this.ayumi(dt, v), b = sin(t * 1.9), a = this.a; let uz = .16 * b * (1 - am), le = this.tl, k = 12;
    if (am < .5) {
      if (a === 'tatsu') { this.R(2, 2 + 1.5 * b, 4); this.R(3, 2 + 1.5 * b, -4); this.R(0, 1 + b, 2 * sin(t * .7)); }
      else if (a === 'tefuri') { const e = sin(t * 11); this.R(3, 0, -(146 + 17 * e)); this.R(2, 2, 4); this.R(0, -4, 6, 3); }
      else if (a === 'nozoku') { le = 13; this.R(0, 6 + 2 * b, 8 * b, 5 * b); this.R(2, 22, 10); this.R(3, 22, -10); }
      else if (a === 'miru') { this.R(3, -112 + 2 * b, -16); this.R(2, 3, 5); this.R(0, -9, 4 * sin(t * .6)); }
      else if (a === 'sasu') { this.R(3, -96 + 2 * b, -7); this.R(2, 3, 5); this.R(0, -3, -6); }
    }
    if (this.motsu > 0) { const q = 154 + 1.4 * sin(t * 1.7); this.R(2, -12, q); this.R(3, -12, -q); this.R(0, -5 + 2 * b, 3 * sin(t * .8)); }
    const f = 1 - exp(-dt * (am > .5 ? 34 : k)); this.w[0][1] += cl(this.look, -1.1, 1.1); this.w[0][0] += this.nod; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) this.r[i][j] += (this.w[i][j] - this.r[i][j]) * (i || j !== 1 ? f : min(1, dt * 6)); this.uz += (uz - this.uz) * f; this.le += (le * D2 - this.le) * min(1, dt * 9);
    this.sui(am);
  }
  sui(am) { const { u } = this, G = kake(gyo(this.x, this.y, this.z, 0, this.yaw, 0, u), gyo(0, this.hp, 0)), U = kake(G, [1, 0, 0, 0, 0, 1, 0, this.L, 0, 0, 1, 0]), V = kake(U, gyo(0, this.uz - this.L, 0, 0)), W = kake(V, kake(gyo(0, this.L, 0, this.le), [1, 0, 0, 0, 0, 1, 0, -this.L, 0, 0, 1, 0])); for (let i = 0; i < 6; i++) { const [a, b, c] = this.p[i], r = this.r[i], j = kake(i > 3 ? G : W, gyo(a - .5, b + (i > 3 ? this.up[i - 4] : 0), c - .5, r[0], r[1], r[2])); this.M.set(kake(j, [1, 0, 0, -a, 0, 1, 0, -b, 0, 0, 1, -c]), i * 12); } this.W = W; }
  asi(i) { const M = this.M, o = (4 + i) * 12, p = [i ? 2.5 : -1.5, 0, 1.4]; return [0, 1, 2].map(r => M[o + r * 4] * p[0] + M[o + r * 4 + 1] * p[1] + M[o + r * 4 + 2] * p[2] + M[o + r * 4 + 3]); }
}
const MOTSU = { glasses: 'd_megane', phones: 'd_mimi', dial: 'd_toki', lantern: 'd_akari', hat: 'd_tanuki', glove: 'd_mogura' };
const BASE = new URL('../../../09/ph/kobit/', import.meta.url).href;
const wrapA = a => atan2(sin(a), cos(a));
async function yomu(n) {
  let b; for (let i = 0; ; i++) try { const r = await fetch(BASE + n + '.bin?v=1', i ? { cache: 'reload' } : {}); if (!r.ok) throw Error(n); b = await r.arrayBuffer(); break; } catch (e) { if (i > 2) throw e; await new Promise(q => setTimeout(q, 300 << i)); }
  const h = new Uint8Array(b, 0, 2); if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const k = new DataView(b).getUint32(0, true); return { J: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))), b, o: 4 + k };
}
/* 1 面 4 点・1 点 14 バイト（位置 int16×3＝百分の一・向き int8×3・部品・色 uint8×4）。hako＝道具は 6 番の部品にまとめる */
function katachi(T, D, [s, c], hako) {
  const n = c * 4, v = new DataView(D.b, D.o + s * 56, n * 14), P = new F32(n * 3), N = new Int8Array(n * 3), C = new F32(n * 3), Q = new F32(n), I = new Uint16Array(c * 6), col = new T.Color();
  for (let i = 0; i < n; i++) { const o = i * 14; for (let j = 0; j < 3; j++) { P[i * 3 + j] = v.getInt16(o + j * 2, true) * .01; N[i * 3 + j] = v.getInt8(o + 6 + j); } Q[i] = hako ? 6 : v.getInt8(o + 9); col.setRGB(v.getUint8(o + 10) / 255, v.getUint8(o + 11) / 255, v.getUint8(o + 12) / 255, T.SRGBColorSpace); C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; }
  for (let i = 0, q = 0; i < c * 6; i += 6, q += 4) { const a = q * 3, X = P[a + 3] - P[a], Y = P[a + 4] - P[a + 1], Z = P[a + 5] - P[a + 2], x = P[a + 6] - P[a], y = P[a + 7] - P[a + 1], z = P[a + 8] - P[a + 2], u = (Y * z - Z * y) * N[a] + (Z * x - X * z) * N[a + 1] + (X * y - Y * x) * N[a + 2] < 0 ? 2 : 0; I[i] = I[i + 3] = q; I[i + 1] = q + 1 + (u >> 1); I[i + 2] = q + 2 - (u >> 1); I[i + 4] = q + 2 + (u >> 1); I[i + 5] = q + 3 - (u >> 1); }   /* 面の表と裏を、向きに合わせてそろえる */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('koP', new T.BufferAttribute(Q, 1)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
const VH = 'attribute float koP;uniform vec4 koM[21];varying vec3 koV;varying float koH;\nvec3 koA(vec3 p){int i=int(koP+.5)*3;vec4 q=vec4(p,1.);return vec3(dot(koM[i],q),dot(koM[i+1],q),dot(koM[i+2],q));}\n';
export async function makeGuide(THREE, op) {
  const T = THREE, { renderer, world, sun, kind = 'toki', groundAt, free, tall = 9 } = op, D = await yomu(kind), J = D.J, K = new Ko(J, J.hy < 9 ? .38 : .45);
  const uM = { value: new F32(84) }, uS = { value: 1 }, uL = { value: new T.Vector4() }, uLc = { value: 0 };
  /* 体：町と同じ光（太陽・空・映りこみ）で照らす。粒ごとのわずかな色の差と、角のかげり（近くで見える時だけ） */
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, transparent: true }); mat.name = 'kobit'; mat.userData.land = false;
  mat.onBeforeCompile = function (sh) { Object.assign(sh.uniforms, { koM: uM, koS: uS, koL: uL });
    sh.vertexShader = VH + sh.vertexShader.replace('#include <beginnormal_vertex>', 'int ki=int(koP+.5)*3;vec3 objectNormal=normalize(vec3(dot(koM[ki].xyz,normal),dot(koM[ki+1].xyz,normal),dot(koM[ki+2].xyz,normal)));').replace('#include <begin_vertex>', 'vec3 transformed=koA(position);koV=position;koH=transformed.y;');
    sh.fragmentShader = 'uniform float koS;uniform vec4 koL;varying vec3 koV;varying float koH;float koR(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 fw=fwidth(koV);float mx=max(fw.x,max(fw.y,fw.z)),g=1e3;vec3 e=.5-abs(fract(koV+.0005)-.5);if(fw.x>.0006)g=min(g,e.x);if(fw.y>.0006)g=min(g,e.y);if(fw.z>.0006)g=min(g,e.z);
diffuseColor.rgb*=.94+.12*koR(floor(koV+vec3(.002))+7.);diffuseColor.rgb*=1.-.30*(1.-smoothstep(.02,.14,g))*(1.-smoothstep(.10,.36,mx));}`)
      .replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse*=mix(.30,1.,koS);reflectedLight.directSpecular*=koS;{float y=(vec4(normal,0.)*viewMatrix).y*.5+.5,a=(.55+.45*smoothstep(-.01,.12,koH))*mix(.62,1.,y)*mix(.72,1.,koS);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*.6;}')
      .replace('#include <opaque_fragment>', '{float f=clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight=max(outgoingLight,diffuseColor.rgb*mix(.36,.80,f)*(.55+.45*smoothstep(-.01,.12,koH)));}\nif(koL.w>.001)outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.28)*koL.w*.05/(.012+dot(koL.xyz+vViewPosition,koL.xyz+vViewPosition));\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey = () => 'kobit2'   /* 2027-01-03：日を背にした時も、こちらを向いた面が沈まない（顔がいつも読める） */;
  const root = new T.Group(); root.name = 'kobit-guide'; root.visible = false; const body = new T.Mesh(katachi(T, D, J.g.ko), mat); body.frustumCulled = false; body.renderOrder = 12; body.onBeforeRender = (r, sc, cam) => m.egaku?.(cam); root.add(body);
  /* 影：太陽から見た形を小さな画に写す（r＝形・g＝高さ）→ 地面の一枚に、高い所ほどにじませて落とす */
  const RT = new T.WebGLRenderTarget(192, 192, { depthBuffer: false, generateMipmaps: false }), sS = new T.Scene(), sC = new T.OrthographicCamera(-1, 1, 1, -1, -3, 3), uV = { value: new T.Matrix4() };
  const sM = new T.ShaderMaterial({ uniforms: { koM: uM, V: uV }, vertexShader: VH + 'uniform mat4 V;void main(){vec3 p=koA(position);koV=p;koH=p.y;gl_Position=V*vec4(p,1.);}', fragmentShader: 'varying float koH;void main(){gl_FragColor=vec4(1.,clamp(koH*1.6,0.,1.),0.,1.);}', side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false }); sM.toneMapped = false; sM.userData.land = false;
  const sB = new T.Mesh(body.geometry, sM); sB.frustumCulled = false; sS.add(sB); sS.matrixWorldAutoUpdate = true;
  const gG = new T.PlaneGeometry(1, 1, 6, 6); gG.rotateX(-PI / 2); const gN = gG.attributes.position.count, uF = { value: [new T.Vector4(), new T.Vector4(), new T.Vector4()] };
  const gM = new T.ShaderMaterial({ uniforms: { V: uV, S: { value: RT.texture }, koS: uS, F: uF }, vertexShader: 'varying vec3 g;void main(){g=position;vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;e.xyz*=1.-min(.3,.22/length(e.xyz));e=projectionMatrix*e;gl_Position.z=e.z/e.w*gl_Position.w;}', fragmentShader: `varying vec3 g;uniform mat4 V;uniform sampler2D S;uniform float koS;uniform vec4 F[3];
void main(){vec2 p=(V*vec4(g.x,0.,g.z,1.)).xy*.5+.5;float j=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),h=0.,n=0.,a=0.;
for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.05,t=float(i)*2.4+j;vec4 s=texture2D(S,p+vec2(cos(t),sin(t))*r);h+=s.g;n+=s.r;}
if(n>.01){float w=.004+.030*h/n;for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*w,t=float(i)*2.4+j*1.7;a+=texture2D(S,p+vec2(cos(t),sin(t))*r).r;}a/=14.;}
float k=1.-a*.58*koS;for(int i=0;i<3;i++){vec2 e=(g.xz-F[i].xy)/F[i].z;k*=1.-F[i].w*exp(-dot(e,e));}gl_FragColor=vec4(.02,.025,.035,1.-k);}`, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); gM.toneMapped = false; gM.userData.land = false;
  const gE = new T.Mesh(gG, gM); gE.frustumCulled = false; gE.renderOrder = 11; root.add(gE); world.add(root);
  /* 道具：頭の上に両手でかかげる。形は使う時までに読む */
  let dogu = null, tk = null, ta = 0, tl = 0; const TG = {}; const doguYomu = () => dogu ||= yomu('dogu').then(d => { for (const k in MOTSU) { const g = d.J.g[MOTSU[k]]; if (!g) continue; const m = TG[k] = new T.Mesh(katachi(T, d, g, 1), mat); m.frustumCulled = false; m.renderOrder = 12; m.visible = false; root.add(m); } return d; }).catch(() => { dogu = null; });
  const Lw = new T.Vector3(), d3 = new T.Vector3(), Xa = new T.Vector3(), Ya = new T.Vector3(), LT = { v: null }; let sT = 0, sw = 1, vel = [0, 0], gz = null, look = null, ge = null, talk = 0, still = 0, out = 0, seen = null, gy0 = 9e9, gx = 9e9, Tn = 0;
  const el = document.createElement('div');
  const m = { root, kind, height: (J.hy + 13) * K.u, pos: new T.Vector3(), yaw: 0, v: 0, speaking: false, driven: null, K,
    teleport(x, z, y) { m.pos.set(x, groundAt(x, z), z); gz = m.pos.y; vel = [0, 0]; seen = null; if (y != null) m.yaw = y; gy0 = 9e9; out = 0; }, faceTo() { }, walkTo() { }, drive() { }, express() { },
    lookAt(v) { look = v || null; }, speak() { m.speaking = true; talk = 0; }, stopSpeaking() { m.speaking = false; },
    tool(k) { if (k === tk) return; tk = k || null; if (k) { tl = 1; ta = 0; doguYomu(); } for (const q in TG) TG[q].visible = false; if (k) m._k = k; }, warm: doguYomu,
    point() { ge = { k: 'sasu', t: 2.4 }; }, wave() { ge = { k: 'tefuri', t: 1.8 }; },
    /* 目標（道の少し先）へ、ばねで追う。壁には入らず、見えなくなったら視野のすぐ外から歩いて入る */
    follow(dt, x, z, eye, cam, near) { dt = min(.05, max(.001, dt)); const P = m.pos, W = 4.6; let dx = x - P.x, dz = z - P.z; const di = hypot(dx, dz); if (!(di < 16)) { m.teleport(x, z, m.yaw); dx = dz = 0; }
      d3.set(P.x, P.y + .25, P.z).project(cam); const off = d3.z > 1 || abs(d3.x) > 1.08 || abs(d3.y) > 1.4; out = off ? out + dt : 0;
      if (out > .3) { const f = cam.getWorldDirection(Ya), yf = atan2(f.x, f.z), hf = Math.atan(Math.tan(cam.fov * PI / 360) * cam.aspect / (cam.zoom || 1)), s0 = sin(atan2(P.x - eye.x, P.z - eye.z) - yf) >= 0 ? 1 : -1; let ok = 0; for (const s of [s0, -s0]) for (const r of [near, near * .8, near * 1.3]) { if (ok) break; const a = yf + s * (hf + .10), X = eye.x + sin(a) * r, Z = eye.z + cos(a) * r; if (free(X, Z, .16)) { m.teleport(X, Z, atan2(x - X, z - Z)); ok = 1; } } if (!ok) m.teleport(x, z, m.yaw); out = 0; dx = x - P.x; dz = z - P.z; }
      const tv = seen ? [(x - seen[0]) / dt, (z - seen[1]) / dt] : [0, 0]; if (hypot(...tv) > 4) tv[0] = tv[1] = 0; seen = [x, z]; vel[0] += (W * W * dx + 2 * W * (tv[0] - vel[0])) * dt; vel[1] += (W * W * dz + 2 * W * (tv[1] - vel[1])) * dt; let sp = hypot(...vel); const mx = 2.95; if (sp > mx) { vel[0] *= mx / sp; vel[1] *= mx / sp; sp = mx; } if (sp < .05 && hypot(dx, dz) < .05) { vel[0] = vel[1] = 0; sp = 0; }
      let nx = P.x + vel[0] * dt, nz = P.z + vel[1] * dt; if (!free(nx, nz, .12) && free(P.x, P.z, .12)) { if (free(nx, P.z, .12)) { nz = P.z; vel[1] *= .5; } else if (free(P.x, nz, .12)) { nx = P.x; vel[0] *= .5; } else { nx = P.x; nz = P.z; vel[0] = vel[1] = 0; } }
      m.v = hypot(nx - P.x, nz - P.z) / dt; P.x = nx; P.z = nz; const y = groundAt(nx, nz); gz = gz == null ? y : gz + (y - gz) * min(1, dt * 14); P.y = gz;
      const mo = m.v > .16, tc = atan2(eye.x - nx, eye.z - nz), to = mo ? atan2(vel[0], vel[1]) : tc + .30; m.yaw += cl(wrapA(to - m.yaw) * min(1, dt * (mo ? 9 : 5)), -7 * dt, 7 * dt); still = mo ? 0 : still + dt; m.tc = tc; },
    update(dt, cam) { if (!root.visible) return; dt = min(.05, max(.001, dt)); Tn += dt; const P = m.pos, mo = m.v > .16; root.position.copy(P);
      if (ge && (ge.t -= dt) < 0) ge = null; K.a = ge ? ge.k : still > 9 && still % 14 < 3.2 ? 'miru' : 'tatsu'; ta = tk ? min(1, ta + dt * 6) : 0; const tg = tk && TG[tk]; K.motsu = tg ? 1 : 0; if (tg && !tg.visible) tg.visible = true;
      let lo = mo ? 0 : wrapA((m.tc ?? m.yaw) - m.yaw) * .7; if (look && !mo) lo = wrapA(atan2(look.x - P.x, look.z - P.z) - m.yaw) * .75; else if (mo) { const f = (Tn * .23) % 1; lo = f < .16 ? wrapA((m.tc ?? 0) - m.yaw) * .5 * sin(PI * f / .16) : 0; } K.look = cl(lo, -1.1, 1.1); K.nod = mo ? 0 : -.20 + (m.speaking ? .05 * sin(Tn * 5.2) : 0); K.yaw = m.yaw; K.step(dt, m.v); uM.value.set(K.M);
      if (tg) { const e = ss(0, 1, ta), M6 = kake(K.W, gyo(0, K.d.hy + 12.9 - (1 - e) * 4, tk === 'glove' ? -1 : 0, 0, 0, 0, e * .98 + .02)); uM.value.set(M6, 72); if (tk === 'lantern') { const f = 1 + .03 * sin(Tn * 4.4) + .022 * sin(Tn * 8.9 + 1.3); d3.set(M6[1] * 8.5 + M6[3] + P.x, M6[5] * 8.5 + M6[7] + P.y, M6[9] * 8.5 + M6[11] + P.z).applyMatrix4(cam.matrixWorldInverse); uL.value.set(d3.x, d3.y, d3.z, e * f); } else uL.value.w = 0; } else uL.value.w = 0;
      /* 日なたか：太陽の方へ 1.2 m ごとに壁を探す（0.2 秒おき） */
      Lw.copy(sun.position).sub(sun.target.position).normalize(); if ((sT -= dt) < 0) { sT = .2; const h = hypot(Lw.x, Lw.z) || 1e-3, t = Lw.y / h; let b = 1; for (let r = 1; r < 40 && r * t < tall; r += 1.2) if (!free(P.x + Lw.x / h * r, P.z + Lw.z / h * r, .05)) { b = 0; break; } sw = b; } uS.value += (sw - uS.value) * min(1, dt * 5);
      /* 影の画 */
      const Ly = max(.2, Lw.y); Xa.set(Lw.z, 0, -Lw.x).normalize(); if (!(Xa.lengthSq() > .5)) Xa.set(1, 0, 0); d3.set(Lw.x, Ly, Lw.z).normalize(); Ya.crossVectors(d3, Xa); const r = .40, hh = m.height * .5; uV.value.set(Xa.x / r, Xa.y / r, Xa.z / r, -Xa.y * hh / r, Ya.x / r, Ya.y / r, Ya.z / r, -Ya.y * hh / r, 0, 0, 0, 0, 0, 0, 0, 1);
      const f = uF.value; let lh = 9; for (const i of [0, 1]) { const p = K.asi(i), h = max(0, p[1]); lh = min(lh, h); f[i].set(p[0], p[2], K.u * 2.7, .55 * exp(-h / .02)); } f[2].set(0, 0, K.u * 8, .24 * exp(-lh / .08));
      /* 影の一枚を、足もとの地面の高低に沿わせる（1 点ずつ・毎こま 7 点だけ） */
      { const A = gG.attributes.position, sx = -d3.x / d3.y * hh * 1.1, sz = -d3.z / d3.y * hh * 1.1, S = 1.5 + hypot(sx, sz); const all = hypot(P.x - gx, P.z - gy0) > .5; gx = P.x; gy0 = P.z; const n0 = all ? 0 : m._gi = ((m._gi || 0) + 7) % gN; for (let q = 0; q < (all ? gN : 7); q++) { const i = (n0 + q) % gN, c = i % 7, w = (i / 7) | 0, X = sx + (c / 6 - .5) * S, Z = sz + (w / 6 - .5) * S; A.setXYZ(i, X, groundAt(P.x + X, P.z + Z) - P.y + .012, Z); } A.needsUpdate = true; }
      const a = renderer.getRenderTarget(), ac = renderer.autoClear, tm = renderer.info.autoReset; renderer.getClearColor(cc); const ca = renderer.getClearAlpha(); renderer.setRenderTarget(RT); renderer.setClearColor(0, 0); renderer.autoClear = true; renderer.render(sS, sC); renderer.setRenderTarget(a); renderer.setClearColor(cc, ca); renderer.autoClear = ac; },
    atama(o) { return o.set(m.pos.x, m.pos.y + m.height + (K.motsu ? ({ glasses: .22, hat: .30, glove: .34, phones: .36 })[tk] || .44 : .015), m.pos.z); },
    async kumu(cam, scene) { root.visible = true; try { await renderer.compileAsync(root, cam, scene); const a = renderer.getRenderTarget(); renderer.setRenderTarget(RT); const w = renderer.compileAsync(sS, sC); renderer.setRenderTarget(a); await w; } catch { } root.visible = false; } };
  const cc = new T.Color(); K.step(.016, 0); return m;
}
/* ことば：頭の真上から細い縦線が一本のび、そのわきに明朝の文字がにじむように出る。板は敷かない。一度に一人・一つ */
/* 語の途中で行を折らない：漢字・カタカナ・数字で始まる所を区切りにし、ひらがなは前につける */
const SEG = window.Intl?.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
function kugiri(t) { if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(t)) return t.match(/\S+\s*/g) || [t]; const o = [], w = SEG ? [...SEG.segment(t)].map(s => s.segment) : [...t]; for (const c of w) { const b = o.at(-1); if (b == null || (b.length + c.length > 11 && !/^[、。，．」』）？！〜ー]/.test(c)) || /[、。？！]$/.test(b) && !/^[」』）]/.test(c)) o.push(c); else if (/^[\u3040-\u309f、。，．」』）？！〜ー・\s]/.test(c) || /[「『（〜\s]$/.test(b) || /[0-9０-９]$/.test(b) || /^[0-9０-９a-z.]/i.test(c) && /[0-9a-z.〜]$/i.test(b)) o[o.length - 1] = b + c; else o.push(c); } return o; }
export function kotoba() {
  const st = document.createElement('style'); st.textContent = `body.kotoOn #szAoi{visibility:hidden}#koto{position:fixed;left:0;top:0;pointer-events:none;color:#fffdf7;z-index:6;will-change:transform;--h:78px}#koto i{position:absolute;left:-.75px;bottom:0;width:1.5px;height:var(--h);background:#fffdf7;box-shadow:0 0 3px rgba(4,12,12,.8),0 0 8px rgba(4,12,12,.5);transform-origin:50% 100%;transform:scaleY(0);transition:transform .25s cubic-bezier(.2,.7,.2,1)}#koto p{text-wrap:balance;position:absolute;left:13px;bottom:calc(var(--h) - 1.35em);margin:0;font:500 19px/1.7 var(--ml-serif,"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif);letter-spacing:.05em;width:max-content;max-width:min(17em,calc(100vw - 40px));line-break:strict;text-shadow:0 0 1px #040c0c,0 1px 2px #040c0c,0 0 5px rgba(4,12,12,.95),0 0 12px rgba(4,12,12,.9),0 0 26px rgba(4,12,12,.75)}#koto.l p{left:auto;right:13px}#koto span{display:inline-block;opacity:0;filter:blur(3px);transition:opacity .4s,filter .4s}#koto span.b{display:inline-block;opacity:1;filter:none;white-space:nowrap}#koto.on i{transform:none}#koto.on span{opacity:1;filter:none;transition-delay:calc(.12s + var(--i)*26ms)}#koto small{display:block;font-size:12px;line-height:1.6;letter-spacing:.04em;opacity:.88;margin-top:.2em}#koto:not(.on){opacity:0;transition:opacity .25s}html body.kotoC #caption,body.kotoOn #caption#caption#caption#caption#caption#caption{opacity:0!important;pointer-events:none!important}@media(max-width:760px){#koto{--h:62px}#koto p{font-size:16.5px;left:10px;max-width:min(14.5em,calc(100vw - 112px))}#koto.l p{right:10px}}@media(prefers-reduced-motion:reduce){#koto *{transition:none!important}}`; document.head.append(st);
  const e = document.createElement('div'); e.id = 'koto'; e.setAttribute('aria-hidden', 'true'); const li = document.createElement('i'), p = document.createElement('p'); e.append(li, p); document.body.append(e); let now = '', w = 0, h = 0, cW = 0, kz = 0, di = null;
  return (x, y, t, src) => { const W = innerWidth, H = innerHeight, ok = t && x > 4 && x < W - 4 && y > 60 && y < H; document.body.classList.toggle('kotoOn', !!ok); if (!ok) { if (now) { e.classList.remove('on'); now = ''; } return; }
    const k = t + '|' + (src || ''); if (k !== now || cW !== W) { now = k; cW = W; let i = 0; p.replaceChildren(...kugiri(t).map(l => { const b = document.createElement('span'); b.className = 'b'; b.style.setProperty('--i', 0); for (const c of l) { const s = document.createElement('span'); s.textContent = c === ' ' ? '\u00a0' : c; s.style.setProperty('--i', i++); b.append(s); } return b; })); if (src) { const s = document.createElement('small'); s.textContent = src; p.append(s); } w = p.offsetWidth; h = p.offsetHeight; void e.offsetWidth; e.classList.add('on'); }
    /* 道具の説明と重なる時は、ことばを引っこめて待つ */
    if (--kz < 0) { kz = 12; di ||= document.getElementById('dgInfo'); let v = 1; if (di) { const r = di.getBoundingClientRect(); if (r.height > 8 && r.bottom > y - h - 84 && r.top < y && r.right > x - 10 && +getComputedStyle(di).opacity > .05) v = 0; } e.style.visibility = v ? '' : 'hidden'; }
    const lm = W <= 760 ? 72 : 12, L = x + 13 + w > W - 12 && x - 13 - w > lm; e.classList.toggle('l', L); const s = L ? 0 : Math.min(0, W - 12 - (x + 13 + w)); p.style.translate = s ? s + 'px ' + (s < -13 ? `-${1.4}em` : '0') : ''; e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; };
}
