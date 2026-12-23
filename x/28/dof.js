// Qualia/sho ── 奥のぼかし（被写界深度・v5.1 2026-10-22）
// © mitsulab. All rights reserved.
// 本人「奥をぼかして、文字を見やすくできるように」：ピントは書に合わせ、部屋の奥・柱・窓・遠い線をぼかす。手前はごく控えめ。
// 軽さ：一度描いた絵と深さから、縮めた絵（PC 1/2・スマホ 1/3）で 2 回だけぼかして重ねる。書（ピントの中）は元の絵のまま。
import * as THREE from 'three';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const LIN = `
  uniform float uNear, uFar, uFocus, uBack, uFront;
  float linZ(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
  float coc(float d){ float dz = linZ(d) - uFocus;
    return dz > 0.0 ? 0.4 * smoothstep(0.0, 1.0, clamp((dz - uBack) / 8.0, 0.0, 1.0)) : clamp((-dz - uFront) / 3.0, 0.0, 1.0) * 0.25; }   /* 本人「自然な感じで、そんなに強くなくていい」：距離に応じてなだらかに、背景の形は残す */`;

export function createDOF(R, { mobile }) {
  const half = THREE.HalfFloatType;
  const main = new THREE.WebGLRenderTarget(4, 4, { type: half, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
  main.depthTexture.type = THREE.UnsignedIntType;
  const lo = () => new THREE.WebGLRenderTarget(4, 4, { type: half, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const A = lo(), B = lo(), GL = lo(), GM = lo();   /* GL・GM：明るい所のにじみ（レンズの中で光がわずかに散る） */
  const K = mobile ? 3 : 2;
  const common = { uNear: { value: 0.05 }, uFar: { value: 80 }, uFocus: { value: 5 }, uBack: { value: 2.6 }, uFront: { value: 4.0 } };   /* v7 広間：ほかの書（数 m 前後）はぼかさず、奥の壁だけを弱く */
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(); sc.add(quad); quad.frustumCulled = false;
  // 1：縮めて、絵と「ぼけの量」を一緒に持つ
  const down = new THREE.ShaderMaterial({
    uniforms: { ...common, tC: { value: main.texture }, tD: { value: main.depthTexture }, uPx: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `${LIN} uniform sampler2D tC, tD; varying vec2 vUv;
      uniform vec2 uPx;
      void main(){ vec3 c = vec3(0.0); float a = 0.0, ws = 0.0;   /* 4 点で縮める（書の画素は外す） */
        for (int j = 0; j < 4; j++) { vec2 o = (vec2(float(j % 2), float(j / 2)) - 0.5) * uPx; float k = coc(texture2D(tD, vUv + o).r); c += texture2D(tC, vUv + o).rgb * (k + 1e-4); ws += k + 1e-4; a = max(a, k); }
        gl_FragColor = vec4(c / ws, a); }`,
  });
  // 2・3：ぼかす（ピントの中の画素は混ぜない＝書の黒が奥へにじまない）
  const blur = new THREE.ShaderMaterial({
    uniforms: { tC: { value: null }, uDir: { value: new THREE.Vector2() }, uR: { value: mobile ? 2.4 : 3.6 } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tC; uniform vec2 uDir; uniform float uR; varying vec2 vUv;
      void main(){ vec4 c0 = texture2D(tC, vUv); vec3 acc = vec3(0.0); float wsum = 0.0, csum = 0.0;
        for (int i = -4; i <= 4; i++) { float fi = float(i); vec4 s = texture2D(tC, vUv + uDir * fi * uR * 0.25 * max(c0.a, 0.35));
          float w = exp(-fi * fi / 8.0) * s.a; acc += s.rgb * w; wsum += w; csum += s.a * exp(-fi * fi / 8.0); }
        gl_FragColor = vec4(wsum > 1e-3 ? acc / wsum : c0.rgb, max(c0.a, csum / 4.5)); }   /* ピントの中（書）の画素は一切混ぜない＝縮めた絵の段が書の縁に出ない */`,
  });
  // 4：元の絵と重ね、色の仕上げ（トーンと sRGB）
  const comp = new THREE.ShaderMaterial({
    uniforms: { ...common, tC: { value: main.texture }, tD: { value: main.depthTexture }, tB: { value: A.texture }, tG: { value: GL.texture }, uAsp: { value: 1 }, uGr: { value: 0 }, uPxS: { value: new THREE.Vector2(1, 1) } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: true,
    fragmentShader: `${LIN} uniform sampler2D tC, tD, tB, tG; uniform float uAsp, uGr; uniform vec2 uPxS; varying vec2 vUv;
      /* 縁の階段を消す（明るい障子の前の墨の縁）：まわり 4 点の明るさから縁の向きを求め、その向きにだけならす。明るい画素に負けないよう、明るさをおさえた重みで混ぜる */
      vec3 g3(vec2 p){ return texture2D(tC, p).rgb; } float gy(vec3 c){ float l = dot(c, vec3(.3, .59, .11)); return sqrt(l / (l + .16)); }
      vec3 aa(vec2 p){ vec2 px = 1. / uPxS; vec3 M = g3(p); float a = gy(g3(p + vec2(-.5, -.5) * px)), b = gy(g3(p + vec2(.5, -.5) * px)), c = gy(g3(p + vec2(-.5, .5) * px)), d = gy(g3(p + vec2(.5, .5) * px)), m = gy(M), lo = min(m, min(min(a, b), min(c, d))), hi = max(m, max(max(a, b), max(c, d)));
        if (hi - lo < max(.035, hi * .10)) return M; vec2 r = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); r = clamp(r / (min(abs(r.x), abs(r.y)) + max((a + b + c + d) * .031, .008)), -6., 6.) * px;
        vec3 A = g3(p - r * .1667), B = g3(p + r * .1667), C = g3(p - r * .5), D = g3(p + r * .5); vec4 w = 1. / (vec4(dot(A, vec3(.3, .59, .11)), dot(B, vec3(.3, .59, .11)), dot(C, vec3(.3, .59, .11)), dot(D, vec3(.3, .59, .11))) * 3.2 + 1.);
        vec3 s = (A * w.x + B * w.y) / (w.x + w.y), t = (A * w.x + B * w.y + C * w.z + D * w.w) / dot(w, vec4(1.)); float y = gy(t); return y < lo || y > hi ? s : t; }
      float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main(){ vec3 s = aa(vUv); vec4 b = texture2D(tB, vUv); float k = smoothstep(0.0, 1.0, coc(texture2D(tD, vUv).r));
        vec3 c = mix(s, b.rgb, k); c = mix(c, texture2D(tG, vUv).rgb, .055); gl_FragColor = vec4(c + vec3(.0016, .0025, .0036), 1.0);
        #include <tonemapping_fragment>
        c = pow(max(gl_FragColor.rgb, 0.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .36 * smoothstep(.10, .52, c));   /* 写真の調子：暗い所を締め、明るい所をなだらかに */
        float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * 1.16; c += (vec3(-.004, .002, .012) * (1. - smoothstep(.0, .42, l)) + vec3(.008, .003, -.008) * smoothstep(.5, 1., l));
        vec2 d = (vUv - .5) * vec2(min(uAsp, 1.6), 1.); c *= 1. - .20 * smoothstep(.34, 1.0, length(d));
        float n = hs(floor(vUv * uPxS) + floor(uGr * 61.) * 7.31) + hs(floor(vUv * uPxS) + 91.7 + floor(uGr * 61.) * 3.17) - 1.; c += n * .016 * (1. - .6 * l);
        gl_FragColor.rgb = pow(clamp(c, 0., 1.), vec3(2.2));
        #include <colorspace_fragment>
      }`,
  });
  // 明るい所のにじみ：とても小さい絵で、広くなだらかに
  const gd = new THREE.ShaderMaterial({ uniforms: { tC: { value: main.texture }, uPx: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: 'uniform sampler2D tC; uniform vec2 uPx; varying vec2 vUv; void main(){ vec3 c = vec3(0.); for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) c += min(texture2D(tC, vUv + (vec2(float(x), float(y)) - 1.5) * uPx).rgb, vec3(6.)); gl_FragColor = vec4(c / 16., 1.); }' });
  const gb = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, uDir: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: 'uniform sampler2D tC; uniform vec2 uDir; varying vec2 vUv; void main(){ vec3 a = vec3(0.); float w = 0.; for (int i = -9; i <= 9; i++) { float f = float(i), g = exp(-f * f / 14.) + .22 * exp(-f * f / 60.); a += texture2D(tC, vUv + uDir * f * 1.35).rgb * g; w += g; } gl_FragColor = vec4(a / w, 1.); }' });
  const pass = (m, target) => { quad.material = m; R.setRenderTarget(target); R.render(sc, oc); };
  /* 2026-12-23 字（言葉の札・縦書きの題）は、奥のぼかしと色の仕上げのあとに、画面へそのまま描く＝明るい障子の前でも、字と影がぼけず、薄まらない。
     字だけの小さな場面を分けておく（部屋の光の数えなおしを起こさない）。follow＝部屋の中の場所に、字の網を毎こま合わせる。dep＝書や碧の後ろに回った字を隠すための奥行き */
  const J = new THREE.Scene(), ji = { scene: J, dep: { value: main.depthTexture }, px: { value: new THREE.Vector2(1, 1) }, on: { value: 1 }, follow: [],
    async warm(cam) { if (!R.compileAsync) return; const was = R.getRenderTarget(); let p; try { R.setRenderTarget(null); p = R.compileAsync(J, cam); } finally { R.setRenderTarget(was); } await p.catch(() => { }); } };
  const drawJi = cam => { if (!J.children.length) return; for (const [a, m] of ji.follow) { let v = a.visible, o = a.parent; while (v && o) { v = o.visible; o = o.parent; } if ((m.visible = v)) m.matrixWorld.copy(a.matrixWorld); }
    ji.on.value = api.on ? 1 : 0; const ac = R.autoClear; R.autoClear = false; R.setRenderTarget(null); R.render(J, cam); R.autoClear = ac; };
  const api = {
    on: true, ji, q: 1,   // q＝部屋を描く細かさ（1＝画面と同じ）
    setQ(q) { api.q = Math.min(1, q); if (api.w) api.setSize(api.w, api.h); },
    setSize(w, h) {   // CSS の px × 描く倍率
      api.w = w; api.h = h; const pr = R.getPixelRatio(), W = Math.max(4, Math.round(w * pr * api.q)), H = Math.max(4, Math.round(h * pr * api.q));
      main.setSize(W, H); down.uniforms.uPx.value.set(K * 0.5 / W, K * 0.5 / H); A.setSize(Math.ceil(W / K), Math.ceil(H / K)); B.setSize(Math.ceil(W / K), Math.ceil(H / K));
      const gw = Math.max(4, Math.round(192 * Math.min(1, W / H))), gh = Math.max(4, Math.round(gw * H / W)); GL.setSize(gw, gh); GM.setSize(gw, gh); gd.uniforms.uPx.value.set(.25 / gw, .25 / gh); comp.uniforms.uAsp.value = W / H; comp.uniforms.uPxS.value.set(W, H); ji.px.value.set(Math.round(w * pr), Math.round(h * pr));
    },
    async warm(scene, cam) {   // 12-15 起動を 1 秒以内に：最初のこまの描き方（ぼかしの描き先と三つの仕上げ）を、こまを止めずに並べて先に組む
      if (!R.compileAsync) return; const was = R.getRenderTarget(), ps = [];
      try { R.setRenderTarget(api.on ? main : null); ps.push(R.compileAsync(scene, cam)); if (api.on) for (const [m, t] of [[down, A], [blur, B], [gd, GL], [gb, GM], [comp, null]]) { quad.material = m; R.setRenderTarget(t); ps.push(R.compileAsync(sc, oc)); } } finally { R.setRenderTarget(was); }
      await Promise.all(ps.map(p => p.catch(() => { })));
    },
    render(scene, cam, focus) {
      if (!api.on) { R.setRenderTarget(null); R.render(scene, cam); drawJi(cam); return; }
      for (const u of [down.uniforms, comp.uniforms]) { u.uNear.value = cam.near; u.uFar.value = cam.far; u.uFocus.value = focus; }
      R.setRenderTarget(main); R.render(scene, cam);
      pass(down, A);
      blur.uniforms.tC.value = A.texture; blur.uniforms.uDir.value.set(1 / A.width, 0); pass(blur, B);
      blur.uniforms.tC.value = B.texture; blur.uniforms.uDir.value.set(0, 1 / B.height); pass(blur, A);
      pass(gd, GL); gb.uniforms.tC.value = GL.texture; gb.uniforms.uDir.value.set(1 / GL.width, 0); pass(gb, GM); gb.uniforms.tC.value = GM.texture; gb.uniforms.uDir.value.set(0, 1 / GL.height); pass(gb, GL);
      comp.uniforms.uGr.value = api.still ? .5 : performance.now() * .001 % 97; pass(comp, null); drawJi(cam);
    },
  };
  return api;
}
