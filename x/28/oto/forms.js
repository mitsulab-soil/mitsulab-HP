// © mitsulab. 音の間 ── 鳴っている音が、広間に立体の形として立つ（2026-12-15 本人「〇〇の音を 3D グラフィックや音で体験できるように」）
// 音の言葉（x/07 js/sound-space.js）の三つの見え方を、別の画面でなく、書と同じ広間の空気の中に移した。
//  波のかたち＝音の波を、鳴りはじめ（手前）から終わり（奥）まで一枚の面に／粒の流れ＝音の高さごとの糸が、鳴った順に先へ流れて絡む（2026-12-23 輪にしない）／音の彫刻＝低・中・高の強さが流れになって枝が伸びる
// どの形も、鳴っている音を解析した値だけから描く（でたらめな飾りは足さない）。鳴り終わると、その形のまま広間に残る。
import * as THREE from 'three';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), BINS = 96;
const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 音の高さの色：低い＝琥珀 → 淡い黄緑 → 青緑 → 青 → 青白（音の言葉と同じ並び）
const STOPS = [[.9, .55, .26], [.84, .76, .46], [.46, .84, .7], [.34, .7, .92], [.84, .93, 1]];
export const freqColor = (u, o = [0, 0, 0]) => { u = clamp(u) * 4; const k = Math.min(3, Math.floor(u)), f = u - k; for (let i = 0; i < 3; i++) o[i] = STOPS[k][i] + (STOPS[k + 1][i] - STOPS[k][i]) * f; return o; };

export const TAP = { f: null };   // 測った音を部屋にも渡す（障子紙に明かりをにじませる。room.js の sing）
// 耳：一つの解析器から、96 の帯・低中高・明るさ（重心）・変わり目・波の形を読む
export class Ear {
  constructor() { this.db = new Float32Array(1024); this.s = new Float32Array(2048); this.band = new Float32Array(BINS); this.lv = [0, 0, 0]; this.c = .4; this.flux = 0; this.L = 0; this.Ls = 0; this.off = 0; }
  listen(an, sr) {
    const { db, s, band } = this; db.fill(-100); s.fill(0); if (an) { an.getFloatFrequencyData(db); an.getFloatTimeDomainData(s); }
    const bin = sr / 2048, sum = [0, 0, 0], cnt = [0, 0, 0]; let fl = 0, ps = 0, pf = 0, e = 0;
    for (let x = 0; x < BINS; x++) { const lo = 40 * Math.pow(400, x / BINS), hi = 40 * Math.pow(400, (x + 1) / BINS), a = Math.max(1, Math.floor(lo / bin)), b = Math.min(1023, Math.ceil(hi / bin)); let pk = -100;
      for (let k = a; k <= b; k++) if (db[k] > pk) pk = db[k]; const v = clamp((pk + 100) / 80); fl += Math.max(0, v - band[x]); band[x] = v; const g = lo < 250 ? 0 : lo < 2000 ? 1 : 2; sum[g] += v; cnt[g]++; }
    this.lv = sum.map((v, i) => this.lv[i] * .65 + v / cnt[i] * .35); this.flux = fl / BINS;
    for (let k = 2; k * bin < 16000; k++) { const d = db[k]; if (!(d > -95)) continue; const p = Math.pow(10, d / 10); ps += p; pf += p * k * bin; }
    if (ps > 0) this.c = clamp(Math.log(pf / ps / 150) / Math.log(40));
    for (let i = 0; i < 2048; i++) e += s[i] * s[i]; const dbv = 20 * Math.log10(Math.sqrt(e / 2048) + 1e-9); this.L = clamp((dbv + 60) / 50); this.Ls = clamp((dbv + 80) / 70);
    this.off = 0; for (let i = 1; i < 1024; i++) if (s[i - 1] <= 0 && s[i] > 0) { this.off = i; break; }   // ゼロ交差にそろえる
    return this;
  }
}

/* ── 粒の流れ（広間の形と、書に触れた音の両方で使う）── 一つの帯（音の高さ 40 Hz〜16 kHz・対数）が一本の糸。
   触れた一点から、筆の先のように出て開き（低い音ほど下・高い音ほど上）、古い音ほど先へ流れて、糸どうしがねじれ、絡み、ほどけて消える。糸の明るさ＝その高さの音の強さ。左右対称にも輪にもしない（2026-12-23） */
const PATH = /* glsl */`uniform float uT,uLife,uW,uPx; uniform vec4 uR;
  float run(float a){ return a*uR.x+.12*(1.-exp(-a*7.)); }   // 出た直後だけ、少し速く
  float bud(float s){ return mix(.35,1.,max(smoothstep(0.,.6,s),exp(-uT*1.5))); }   // 出どころに集まった糸が、白くつぶれないように
  vec3 path(float u,float a){ float s=run(a),h=u-.5,q=smoothstep(0.,1.,s),w=uW*.35;
    vec3 c=vec3(uR.z+s*(1.-.04*s)+.06*sin(s*2.7+w)+.05*(1.-q)*sin(u*43.+2.),.26*sin(s*1.55+.35+w*.7)*q+.14*s,.46*sin(s*1.8+.6-w)*q);            // 流れの芯：ゆるく蛇行しながら、わずかに昇る
    float tw=s*(1.5+2.2*h)+1.9*sin(u*19.+1.)*q,R=uR.y*(.05+.95*smoothstep(0.,.6,s))*(1.+.45*q*sin(u*31.+s*1.6))*(1.+.55*q);                            // 高さごとに、ねじれる速さがちがう
    vec3 p=c+R*vec3(.4*sin(tw*1.2+u*17.)*q,h*2.*(1.-q)+q*(h*1.1*cos(s*1.1+u*3.)+.75*sin(tw+u*7.)),q*sin(tw*1.07+u*5.+1.2));
    return p+q*(.04+.05*s)*vec3(sin(p.z*4.1+u*13.+w*1.3),sin(p.x*3.3+u*17.-w),cos(p.y*4.7+u*11.+w)); }
  vec3 fcol(float u){ u=clamp(u,0.,1.)*4.; return u<1.?mix(vec3(.9,.55,.26),vec3(.84,.76,.46),u):u<2.?mix(vec3(.84,.76,.46),vec3(.46,.84,.7),u-1.):u<3.?mix(vec3(.46,.84,.7),vec3(.34,.7,.92),u-2.):mix(vec3(.34,.7,.92),vec3(.84,.93,1.),u-3.); }`;
const ROWS = 136; let lineG = null;
const threads = mobile => { if (lineG) return lineG; const st = mobile ? 2 : 1, a = []; for (let b = 0; b < BINS; b += st) for (let j = 0; j < ROWS - 1; j++) a.push(b, j, j + 1, b, j + 1, j + 1); lineG = new THREE.BufferGeometry(); lineG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3)); return lineG; };   // x＝帯・y＝何つ前の音か・z＝その線の古いほうの端
function makeFlow(cap, mobile, { sp = .36, r = .36, off = -1.25, life = 7, size = 1 } = {}) {
  const g = new THREE.BufferGeometry(), at = (n, s, f) => { const a = new Float32Array(cap * s); if (f != null) a.fill(f); g.setAttribute(n, new THREE.BufferAttribute(a, s)); return a; };
  at('position', 3); const B = at('aB', 1, -1e6), D = at('aD', 4);
  const H = new Float32Array((BINS + 1) * ROWS), tH = new THREE.DataTexture(H, BINS + 1, ROWS, THREE.RedFormat, THREE.FloatType); let head = 0; for (let i = 0; i < ROWS; i++) H[i * (BINS + 1)] = -1e6; tH.needsUpdate = true;
  const U = { uT: { value: 0 }, uLife: { value: life }, uPx: { value: 1 }, uK: { value: 1 }, uR: { value: new THREE.Vector4(sp, r, off, size) }, uW: { value: 0 }, tH: { value: tH }, uHead: { value: 0 } };
  const pt = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `${PATH} attribute float aB; attribute vec4 aD; varying vec3 vC; varying float vA;
      void main(){ float age=uT-aB,k=age/uLife; if(age<0.||k>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; }
        vec3 p=path(aD.x,age)+(vec3(fract(aD.z*7.13),fract(aD.z*13.7),fract(aD.z*29.3))-.5)*(.006+.05*k*k); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(uPx*uR.w*(.006+.013*aD.y*aD.w)*(1.-.3*k)/-mv.z,1.,13.); vC=fcol(aD.x); vA=(.12+.88*aD.y*aD.y)*smoothstep(0.,.08,age)*(1.-k)*bud(run(age))*(.75+.25*sin(uW*2.3+aD.z*40.)); }`,
    fragmentShader: `uniform float uK; varying vec3 vC; varying float vA; void main(){ vec2 d=gl_PointCoord-.5; float a=exp(-dot(d,d)*15.)-.03; if(a<=0.)discard; gl_FragColor=vec4(vC*a*vA*uK*1.5,1.); }` }));
  const ln = new THREE.LineSegments(threads(mobile), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `precision highp sampler2D; ${PATH} uniform sampler2D tH; uniform float uHead; varying vec3 vC; varying float vA; int row(float j){ return int(mod(uHead-j+${ROWS}.*2.,${ROWS}.)); }
      void main(){ float bo=texelFetch(tH,ivec2(0,row(position.z)),0).r,bn=texelFetch(tH,ivec2(0,row(position.z-1.)),0).r; vC=vec3(0.); vA=0.; if(uT-bo>uLife||bn-bo>.35||bn<bo){ gl_Position=vec4(2.,2.,2.,1.); return; }
        int r=row(position.y); float age=max(uT-texelFetch(tH,ivec2(0,r),0).r,0.),v=texelFetch(tH,ivec2(int(position.x)+1,r),0).r,k=age/uLife,u=(position.x+.5)/${BINS}.; vec3 p=path(u,age); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        vC=fcol(u); vA=pow(clamp((v-.18)/.7,0.,1.),1.6)*smoothstep(0.,.10,age)*pow(max(1.-k,0.),1.2)*bud(run(age)); }`,
    fragmentShader: `uniform float uK; varying vec3 vC; varying float vA; void main(){ if(vA<.004) discard; gl_FragColor=vec4(vC*vA*uK*${mobile ? '.80' : '.62'},1.); }` }));
  for (const o of [pt, ln]) { o.frustumCulled = false; o.renderOrder = 4; } const pts = new THREE.Group(); pts.add(ln, pt); let w = 0;
  return { pts, U,
    reset() { B.fill(-1e6); g.attributes.aB.clearUpdateRanges(); g.attributes.aB.addUpdateRange(0, cap); g.attributes.aB.needsUpdate = true; for (let i = 0; i < ROWS; i++) H[i * (BINS + 1)] = -1e6; tH.needsUpdate = true; U.uT.value = 0; w = 0; },
    spawn(ear, R, k = 1) { let n = 0; const w0 = w, K = (mobile ? 5 : 11) * k, mx = mobile ? 90 : 240; head = (head + 1) % ROWS; U.uHead.value = head; H[head * (BINS + 1)] = U.uT.value; H.set(ear.band, head * (BINS + 1) + 1); tH.needsUpdate = true;
      for (let x = 0; x < BINS; x++) { const v = ear.band[x]; if (v < .2 || (mobile && x & 1)) continue; let m = Math.floor(v * v * v * K * (mobile ? 2 : 1) + R()); while (m-- > 0 && n < mx) { const i = w; w = (w + 1) % cap; n++; B[i] = U.uT.value - R() * .055; D.set([(x + .5) / BINS, v, R(), .6 + R() * .8], i * 4); } }
      if (n) for (const a of ['aB', 'aD']) { const A = g.attributes[a], s = A.itemSize; if (w0 + n <= cap) A.addUpdateRange(w0 * s, n * s); else { A.addUpdateRange(w0 * s, (cap - w0) * s); A.addUpdateRange(0, (w0 + n - cap) * s); } A.needsUpdate = true; } return n; } };
}

/* ── 波のかたち ── 一列＝その瞬間の波（約 21 ミリ秒）。手前＝鳴りはじめ、奥＝終わり */
function makeWave(mobile) {
  const W = mobile ? 128 : 224, H = mobile ? 40 : 60, data = new Uint16Array(W * H), cd = new Uint8Array(H * 4), half = THREE.DataUtils.toHalfFloat;
  const tx = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.HalfFloatType); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true;
  const tc = new THREE.DataTexture(cd, 1, H, THREE.RGBAFormat); tc.magFilter = tc.minFilter = THREE.LinearFilter; tc.needsUpdate = true;
  const U = { uH: { value: tx }, uC: { value: tc }, uN: { value: 0 }, uG: { value: 1 }, uK: { value: 1 }, uS: { value: new THREE.Vector2(W, H) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `uniform sampler2D uH; uniform float uG; varying vec2 vU; varying float vY; varying vec3 vP;
      float h(vec2 q){ return tanh(texture2D(uH,q).r*uG)*pow(max(0.,sin(q.x*3.14159)),.7)*.46; }
      void main(){ vU=uv; float x=(uv.x-.5)*2.7; float y=h(uv); vY=y; vec3 p=vec3(x,y,(.5-uv.y)*2.1-.1*x*x+.25); vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform sampler2D uC; uniform float uN,uK; uniform vec2 uS; varying vec2 vU; varying float vY;
      void main(){ float r=vU.y*uS.y; if(r>uN)discard; float f=abs(fract(r)-.5), w=max(fwidth(r),1e-4); float ln=smoothstep(w*1.15,0.,.5-f)*min(1.,.55/w+.25);
        float head=exp(-(uN-r)*.9); float e=smoothstep(0.,.05,vU.x)*smoothstep(1.,.95,vU.x); float a=abs(vY)*2.1;
        vec3 c=texture2D(uC,vec2(.5,vU.y)).rgb; gl_FragColor=vec4((c*(ln*(.16+.95*a)+.02+.07*a)+vec3(.8,1.,.95)*head*(ln*.55+.03))*e*uK,1.); }` });
  const g = new THREE.PlaneGeometry(1, 1, W - 1, H * (mobile ? 1 : 2)), me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 4; const col = [0, 0, 0]; let row = 0, pk = .01;
  return { me, U, H, get row() { return row; },
    reset() { data.fill(0); tx.needsUpdate = true; row = 0; pk = .01; U.uN.value = 0; U.uG.value = 1; },
    push(ear) { if (row >= H) return; const o = row * W; let mx = 0; for (let i = 0; i < W; i++) { const v = ear.s[ear.off + Math.floor(i / (W - 1) * 1023)]; mx = Math.max(mx, Math.abs(v)); data[o + i] = half(v); } pk = Math.max(pk * .995, mx); freqColor(ear.c, col); for (let c = 0; c < 3; c++) cd[row * 4 + c] = Math.round(col[c] * 255); cd[row * 4 + 3] = 255; row++; tx.needsUpdate = tc.needsUpdate = true; },
    tick(dt) { U.uN.value += (row - U.uN.value) * Math.min(1, dt * 12); U.uG.value += (1.5 / pk - U.uG.value) * Math.min(1, dt * 6); } };
}

/* ── 音の彫刻 ── 枝の成長 × 流れ場。流れの三つの強さ＝低・中・高、伸びる長さ＝大きさ、枝分かれ＝音の変わり目、色＝明るさ、株の数＝鳴りはじめの周波数の山の数（一株ずつ、向き・傾き・大きさがちがう。左右対称にしない） */
function makeSculpt(mobile) {
  const cap = mobile ? 9000 : 26000, mxT = mobile ? 60 : 150, g = new THREE.BufferGeometry(), P = new Float32Array(cap * 6), Cl = new Float32Array(cap * 6);
  for (const [n, a] of [['position', P], ['color', Cl]]) { const b = new THREE.BufferAttribute(a, 3); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); } g.setDrawRange(0, 0);
  const U = { uK: { value: 1 } }, mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, uniforms: U, vertexShader: 'varying vec3 vC; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); vC*=clamp(1.25+.5*position.z,.5,1.7); gl_Position=projectionMatrix*mv; }', fragmentShader: 'uniform float uK; varying vec3 vC; void main(){ gl_FragColor=vec4(vC*uK*1.5,1.); }' });
  const ls = new THREE.LineSegments(g, mat); ls.frustumCulled = false; ls.renderOrder = 4; const v = new THREE.Vector3(), q = new THREE.Vector3(), ax = new THREE.Vector3(), acc = new Float32Array(BINS), col = [0, 0, 0];
  let R = mulberry(1), n = 0, sym = 0, symN = 0, tips = [], M = [];
  const m4 = new THREE.Matrix4(), e3 = new THREE.Euler(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), t3 = new THREE.Vector3();
  const kabu = N => { M = []; for (let r = 0; r < N; r++) { e3.set((R() - .5) * 1.1, r * 2.39996 + R() * .9, (R() - .5) * 1.1); const k = r ? .46 + .42 * R() : 1; t3.set(r ? (R() - .5) * .9 : 0, r ? (R() - .62) * .5 : 0, r ? (R() - .5) * .9 : 0); M.push(m4.compose(t3, q4.setFromEuler(e3), s3.setScalar(k)).elements.slice()); } };
  return { ls, U, get n() { return n; },
    reset(seed) { R = mulberry(seed); n = sym = symN = 0; acc.fill(0); g.setDrawRange(0, 0); tips = []; const N = mobile ? 12 : 18; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996 + R(), d = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)); tips.push({ p: d.clone().multiplyScalar(.05), d, o: new THREE.Vector3(R(), R(), R()).multiplyScalar(Math.PI), gen: 0, age: 0, life: 110 + R() * 110 }); } },
    grow(f) {
      const L = f.Ls, [lo, mid, hi] = f.lv; if (L < .05 || n >= cap) return;
      if (!sym) { for (let x = 0; x < BINS; x++) acc[x] += f.band[x]; if (++symN < 5) return; let k = 0; for (let x = 1; x < BINS - 1; x++) { const a = acc[x] / symN; if (a > .45 && a >= acc[x - 1] / symN && a > acc[x + 1] / symN) k++; } sym = clamp(k, 1, mobile ? 3 : 5); kabu(sym); }
      const N = sym, A = .35 + 1.8 * lo, B = .35 + 1.8 * mid, C = .35 + 1.8 * hi, s = 2.6 + 2.4 * f.c, st = .008 + .032 * L, br = .3 + .7 * L, fl = clamp(f.flux * 14), sum = lo + mid + hi + 1e-6, ex = .75 + 1.0 * lo / sum, ey = .75 + 1.0 * hi / sum, start = n, born = []; freqColor(f.c, col);
      for (const t of tips) { const fade = Math.pow(.8, t.gen) * Math.min(1, 1.6 / Math.sqrt(N));
        for (let sub = 0; sub < 3 && n + N <= cap && t.age < t.life; sub++) { const p = t.p, x = p.x * s + t.o.x, y = p.y * s + t.o.y, z = p.z * s + t.o.z;
          v.set(A * Math.sin(z) + C * Math.cos(y), B * Math.sin(x) + A * Math.cos(z), C * Math.sin(y) + B * Math.cos(x)).normalize(); t.d.multiplyScalar(.8).addScaledVector(v, .25 + .25 * mid);
          const rr = Math.hypot(p.x / ex, p.y / ey, p.z / ex); if (rr > .8) t.d.addScaledVector(p, -.5 * (rr - .8) / rr); if (rr > 1.12) t.age = t.life; t.d.normalize(); q.copy(p).addScaledVector(t.d, st * Math.pow(.88, t.gen));
          for (let r = 0; r < N; r++) { const m = M[r], i = n * 6; for (let o = 0; o < 3; o++) { P[i + o] = m[o] * p.x + m[4 + o] * p.y + m[8 + o] * p.z + m[12 + o]; P[i + 3 + o] = m[o] * q.x + m[4 + o] * q.y + m[8 + o] * q.z + m[12 + o]; } for (let c = 0; c < 3; c++) { Cl[i + c] = col[c] * br * fade * .34; Cl[i + 3 + c] = col[c] * br * fade * .6; } n++; }
          p.copy(q); }
        t.age++;
        if (R() < .02 + .25 * fl && t.gen < 8 && tips.length + born.length < mxT) { ax.set(R() - .5, R() - .5, R() - .5).cross(t.d).normalize(); born.push({ p: t.p.clone(), o: t.o.clone().addScalar((R() - .5) * .6), d: t.d.clone().applyAxisAngle(ax, (.3 + .9 * f.c) * (R() < .5 ? -1 : 1)), gen: t.gen + 1, age: 0, life: (80 + R() * 110) * Math.pow(.9, t.gen + 1) }); } }
      tips = tips.filter(t => t.age < t.life).concat(born);
      while (tips.length < (mobile ? 12 : 22) && n > 0) { const k = Math.floor(R() * n / N) * N * 6 + 3, p = new THREE.Vector3(P[k], P[k + 1], P[k + 2]), d = p.clone().normalize().multiplyScalar(.7).add(new THREE.Vector3(R() - .5, R() - .5, R() - .5)).normalize(); tips.push({ p, d, o: new THREE.Vector3(R(), R(), R()).multiplyScalar(Math.PI), gen: 1 + Math.floor(R() * 2), age: 0, life: 80 + R() * 90 }); }
      const c = n - start; if (c > 0) { for (const a of [g.attributes.position, g.attributes.color]) { a.addUpdateRange(start * 6, c * 6); a.needsUpdate = true; } g.setDrawRange(0, n * 2); } } };
}

// 言葉を縦書きの明朝で、形の脇に立てる
function makeWord(ji) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 1280; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter;
  const m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, opacity: 0, toneMapped: false }), pl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m), me = new THREE.Object3D(); pl.renderOrder = 6; me.material = m; pl.matrixAutoUpdate = pl.matrixWorldAutoUpdate = false; ji.scene.add(pl); ji.follow.push([me, pl]);
  m.onBeforeCompile = z => { z.uniforms.tDep = ji.dep; z.uniforms.uJpx = ji.px; z.uniforms.uJon = ji.on; z.fragmentShader = z.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tDep; uniform vec2 uJpx; uniform float uJon;').replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -.8); if (uJon > .5 && texture2D(tDep, gl_FragCoord.xy / uJpx).r < gl_FragCoord.z - 1e-5) discard;'); };   /* 書や碧の後ろに回った字は、見えない */
  return { me, set(t) { const ch = [], ro = []; for (const k of t.match(/[0-9A-Za-z.]+|[^0-9A-Za-z.]/gsu) || []) { if (k.length < 3 || !/[0-9A-Za-z]/.test(k)) { ch.push(k); ro.push(/[ー〜～—―…（）「」\-]/.test(k)); } else for (const c of k) { ch.push(c); ro.push(true); } } ch.length = Math.min(80, ch.length);   /* 一けた・二けたの数字は立てたまま、長い英数字だけ横に倒す */
    const x = cv.getContext('2d'), cols = Math.ceil(ch.length / 24), fs = cols > 1 ? 44 : Math.min(60, 1240 / ch.length), w = cols > 1 ? Math.min(128, cols * 52) : 128; x.clearRect(0, 0, 128, 1280); x.font = `600 ${Math.floor(fs * .86)}px "Shippori Mincho","Hiragino Mincho ProN",serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4f0e6';
    const each = (q, f) => ch.forEach((c, i) => { const cl = Math.floor(i / 24), y = (i % 24 + .6) * fs, X = cols > 1 ? 64 + ((cols - 1) / 2 - cl) * Math.min(46, 92 / cols) : 64; q.save(); q.translate(X, y); if (ro[i]) q.rotate(Math.PI / 2); else if (/[、。]/.test(c)) q.translate(fs * .5, -fs * .5); q[f](c, 0, 0); q.restore(); });
    const mk = makeWord.mk ||= document.createElement('canvas'), z = mk.getContext('2d'); mk.width = 128; mk.height = 1280; z.font = x.font; z.textAlign = 'center'; z.textBaseline = 'middle'; z.lineJoin = 'round'; z.lineWidth = 5; each(z, 'strokeText');
    x.save(); x.shadowColor = '#05080e'; x.shadowOffsetX = 2048; for (const [b, n] of [[30, 2], [10, 1]]) for (let i = 0; i < n; i++) { x.shadowBlur = b; x.drawImage(mk, -2048, 0); } x.restore(); each(x, 'fillText');   /* 2026-12-23 明るい障子の前でも読めるように、字の影だけを濃く重ねる（板は敷かない。影だけを描くため、字の形は画の外に置く） */
    const n = Math.min(24, ch.length); this.h = n * fs / 1280; const k = Math.min(1, 2.0 / (n * .115)), H = 1280 / fs * .115 * k; me.scale.set(H * .1, H, 1); this.dy = -H / 2 + H * this.h / 2; tx.needsUpdate = true; void w; } };
}

export function createForms({ scene, mobile, RM }) {
  const N = mobile ? 4 : 8, all = [], ear = new Ear(), SC = mobile ? .74 : 1; let kind = 'flow', acc = 0;
  const px = () => innerHeight * Math.min(devicePixelRatio, mobile ? 1.5 : 1.6) * (window.__sho?.dof.q || 1);
  function build() {
    const grp = new THREE.Group(), body = new THREE.Group(), flow = makeFlow(mobile ? 5000 : 15000, mobile), wave = makeWave(mobile), sc = makeSculpt(mobile), word = makeWord(scene.userData.ji);
    const fT = new THREE.Group(); fT.add(flow.pts); fT.position.y = -.12; const wT = new THREE.Group(); wT.add(wave.me); wT.rotation.x = .5; sc.ls.scale.setScalar(.82);
    body.add(fT, wT, sc.ls); body.scale.setScalar(SC); grp.add(body, word.me); word.me.position.x = mobile ? 1.12 : 1.72; grp.visible = false; scene.add(grp);
    const f = { grp, body, flow, wave, sc, word, fT, wT, q: null, on: false, used: false, t: 0, quiet: 0, K: 0, col: new THREE.Color(.6, .8, .9), to: new THREE.Vector3(), yaw: 0, sz: 1, sz1: 1, at: 0, R: Math.random, lv: 0 };
    f.show = () => { fT.visible = kind === 'flow'; wT.visible = kind === 'wave'; sc.ls.visible = kind === 'sculpt'; }; f.show(); all.push(f); return f;
  }
  const api = {
    all, ear, build, N, cur: null, get kind() { return kind; },
    setKind(k) { kind = k; all.forEach(f => f.show()); },
    start(q, pos, yaw, dur, seed) {   // すぐに立つ：前の形はそのまま残し、いちばん古い形から使い直す
      let f = all.find(a => !a.used); if (!f) f = all.filter(a => a !== api.cur).sort((a, b) => a.at - b.at)[0] || build();
      const old = api.cur; if (old && old !== f) old.on = false;
      f.q = q; f.used = f.on = true; f.at = performance.now(); f.t = 0; f.quiet = 0; f.K = .25; f.lv = 0; f.int = Math.max(.07, (dur + 1.2) / f.wave.H); f.wa = f.int; f.R = mulberry(seed);
      f.flow.reset(); f.wave.reset(); f.sc.reset(seed); f.word.set(q.name); f.word.me.position.y = f.word.dy + 1.0; f.grp.position.copy(pos); f.to.copy(pos); f.grp.rotation.y = f.yaw = yaw; { const av = api.avoid && api.avoid(), d = av && ((av.x - pos.x) * Math.cos(yaw) - (av.z - pos.z) * Math.sin(yaw)) > -.1 ? -1 : 1; f.fT.scale.x = d; f.word.me.position.x = d * (mobile ? 1.12 : 1.72); }   /* 糸は、碧のいない側へ流す（顔に重ねない） */ f.sz = .7; f.sz1 = 1; f.grp.visible = true; f.body.rotation.y = 0; api.cur = f; acc = 1; return f;
    },
    retire(f, to) { f.to.copy(to); f.sz1 = .72; },
    tick(dt, an, sr, cam) {
      const C = api.cur; acc += dt; const P = px();
      if (C && C.on && acc >= .055) { const d = acc; acc = 0; ear.listen(an, sr); TAP.f?.(ear.band, C.grp.position, C); C.t += Math.min(d, .2);
        if (ear.Ls > .06) { C.quiet = 0; C.flow.spawn(ear, C.R); C.sc.grow(ear); } else C.quiet += d;
        C.wa += d; if (C.wa >= C.int && (ear.Ls > .06 || C.wave.row)) { C.wa = 0; if (C.quiet < 1) C.wave.push(ear); }
        const k = freqColor(ear.c); C.col.lerp(tmpC.setRGB(...k), .2); C.lv = ear.L; if (C.quiet > 1.2 && C.t > 2) C.on = false; }
      for (const f of all) { if (!f.used) continue; const isC = f === C, live = isC && f.on;
        f.K += ((live ? .95 + .5 * f.lv : isC ? .85 : .3) - f.K) * Math.min(1, dt * (live ? 9 : 1.4)); if (!live) f.lv *= Math.max(0, 1 - dt * 2);
        if (live) f.flow.U.uT.value += dt; else f.flow.U.uT.value += dt * .012;   // 鳴り終わると、粒はその場にとどまる
        f.flow.U.uPx.value = P; f.wave.tick(dt); for (const u of [f.flow.U, f.wave.U, f.sc.U]) u.uK.value = f.K;
        f.grp.position.lerp(f.to, Math.min(1, dt * 1.5)); f.sz += (f.sz1 - f.sz) * Math.min(1, dt * (isC ? 7 : 1.5)); f.body.scale.setScalar(SC * f.sz);
        if (!RM) { f.flow.U.uW.value += dt; f.sc.ls.rotation.y += dt * .10; f.wT.rotation.y = .12 * Math.sin(f.at + performance.now() * .00022); f.body.position.y = .04 * Math.sin(performance.now() * .0007 + f.at); }
        const want = Math.atan2(cam.position.x - f.grp.position.x, cam.position.z - f.grp.position.z); f.yaw += Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)) * Math.min(1, dt * 1.6); f.grp.rotation.y = f.yaw;
        const wo = f.word.me.material; wo.opacity += ((isC && !api.hush ? 1 : .0) - wo.opacity) * Math.min(1, dt * (isC ? 10 : 3)); f.word.me.visible = wo.opacity > .02; }
    },
    pick(x, y, cam) {   // 広間に残った形に触れる
      let best = null; for (const f of all) { if (!f.used) continue; const v = tmpV.copy(f.grp.position).project(cam); if (v.z > 1) continue; const d = f.grp.position.distanceTo(cam.position), r = .62 * f.sz * SC / d / Math.tan(cam.fov * Math.PI / 360) * innerHeight / 2; const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; if (Math.hypot(sx - x, sy - y) < Math.max(26, r) && (!best || d < best.d)) best = { f, d }; } return best && best.f; },
  };
  return api;
}
const tmpC = new THREE.Color(), tmpV = new THREE.Vector3();

/* ── 書に触れた音 ── 触れた所から、音が光の粒の糸になって流れ出し、絡まりながら広間へほどけていく（2026-12-23 書の後ろの輪＝光背はやめた）。墨の縁は、その光を少し受ける */
export function createHalo({ scene, mobile }) {
  const ear = new Ear(), g = new THREE.Group(), flow = makeFlow(mobile ? 5000 : 16000, mobile, { sp: .38, r: .26, off: 0, life: 7.5, size: 1.1 }), T = new THREE.Group(); T.add(flow.pts); g.add(T);
  g.visible = false; scene.add(g); let it = null, acc = 0, K = 0, quiet = 9; const at = new THREE.Vector3(), here = new THREE.Vector3(); const col = new THREE.Color(.9, .85, .7), R = Math.random;
  const api = { grp: g, ear, col, get it() { return it; }, get K() { return K; },
    on(w, an, sr) { if (it !== w) { flow.reset(); K = 0; } it = w; const s = w.sho, u = w.tapU ?? .5, v = w.tapV ?? .5; at.set((u - .5) * s.width, (v - .5) * s.height, .12); here.copy(at).applyQuaternion(s.group.quaternion).add(s.group.position); T.scale.set(u < .42 ? -1 : 1, 1, 1); api.an = an; api.sr = sr; quiet = 0; g.visible = true; },
    tick(dt) { if (!it) return; acc += dt; if (acc > .05 && quiet < 8) { const d = acc; acc = 0; ear.listen(api.an, api.sr); if (ear.Ls > .12 && it.sho) TAP.f?.(ear.band, here, it); if (ear.Ls > .12) { quiet = 0; flow.spawn(ear, R, 1.6); col.lerp(tmpC.setRGB(...freqColor(ear.c)), .25); } else quiet += d; }
      const aim = quiet < .3 ? .35 + .9 * ear.L : 0; K += (aim - K) * Math.min(1, dt * (aim > K ? 10 : .8)); flow.U.uT.value += dt; flow.U.uW.value += dt; flow.U.uPx.value = innerHeight * Math.min(devicePixelRatio, mobile ? 1.5 : 1.6) * (window.__sho?.dof.q || 1); flow.U.uK.value = 1.5;
      const s = it.sho; here.copy(at).applyQuaternion(s.group.quaternion).add(s.group.position); g.position.copy(here); if (it.form === 'floor') { g.position.y += .1; g.rotation.set(0, s.group.rotation.y, .5); } else g.quaternion.copy(s.group.quaternion); if (quiet > 9) { g.visible = false; it = null; } } };
  return api;
}
