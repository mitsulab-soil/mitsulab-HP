/* 2026-11-12 渋谷川の昔の姿：国土地理院「明治期の低湿地データ」（原典＝第一軍管地方2万分1迅速測図原図・明治 13〜19 年）の
   川（R）と低い湿った土地（G：田・湿地など）を、いまの地面に重ねる。見る人のまわり（目の高さ）だけに浮かび、立ち止まると濃く、歩くと薄く。
   形は地図の線をなぞった模式（川幅・水の色は描きかえ）。 */
let VL = null;
export function vlSetup(THREE, mobile) { if (VL) return VL;
  const U = { tex: { value: null }, t: { value: 0 }, k: { value: 0 }, eye: { value: new THREE.Vector3() }, R: { value: mobile ? 110 : 140 }, bk: { value: 0 }, aoi: { value: new THREE.Vector4(0, 0, 0, 0) } };
  const GU = { tex: U.tex, k: U.k, t: U.t, eye: U.eye, R: U.R, map: { value: new THREE.Vector4() } };
  const seen = new WeakSet();
  function patch(root) { root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.name === "meiji") return; for (const m of [].concat(o.material)) { if (!m || seen.has(m)) continue; seen.add(m); if (m.isShaderMaterial || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshPhongMaterial) || m.transparent) continue;
      const ob = m.onBeforeCompile, ok = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) { ob && ob.call(this, sh, r); sh.uniforms.vlTex = GU.tex; sh.uniforms.vlK = GU.k; sh.uniforms.vlT = GU.t; sh.uniforms.vlEye = GU.eye; sh.uniforms.vlR = GU.R; sh.uniforms.vlMap = GU.map;
        sh.vertexShader = "varying vec3 vVl;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvVl = (modelMatrix * q).xyz; }");
        sh.fragmentShader = "uniform sampler2D vlTex; uniform float vlK, vlT, vlR; uniform vec3 vlEye; uniform vec4 vlMap; varying vec3 vVl;\nfloat vlN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), b = fract(sin(dot(i + vec2(1,0), vec2(127.1, 311.7))) * 43758.5), c = fract(sin(dot(i + vec2(0,1), vec2(127.1, 311.7))) * 43758.5), d = fract(sin(dot(i + 1., vec2(127.1, 311.7))) * 43758.5); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `if (vlK > .002) { vec3 nn = normalize(cross(dFdx(vVl), dFdy(vVl))); float fl = smoothstep(.8, .93, abs(nn.y)); float dd = distance(vVl.xz, vlEye.xz), nr = 1. - smoothstep(vlR * .15, vlR, dd); nr *= nr; float w = vlK * nr * fl;
          if (w > .002) { vec2 uv = vec2(vlMap.x * vVl.x + vlMap.y, vlMap.z * vVl.z + vlMap.w); vec3 m = texture2D(vlTex, uv).rgb; vec2 e1 = vec2(1.6 / 1024., 1.6 / 1430.); for (int i = 1; i <= 3; i++) { float f = float(i); m = max(m, texture2D(vlTex, uv + vec2(e1.x * f, 0.)).rgb * (1. - f * .12)); m = max(m, texture2D(vlTex, uv - vec2(e1.x * f, 0.)).rgb * (1. - f * .12)); m = max(m, texture2D(vlTex, uv + vec2(0., e1.y * f)).rgb * (1. - f * .12)); m = max(m, texture2D(vlTex, uv - vec2(0., e1.y * f)).rgb * (1. - f * .12)); } float wtr = smoothstep(.45, .9, m.r), low = smoothstep(.15, .85, m.g) * (1. - wtr);
            float hc = vVl.y, fw = max(fwidth(hc), 1e-4), cf = fract(hc), dl = min(cf, 1. - cf), c1 = 1. - smoothstep(fw * .5, fw * 1.8, dl), h5 = abs(fract(hc / 5. + .5) - .5) * 5., c5 = 1. - smoothstep(fw * .8, fw * 2.6, h5);
            float flow = vlN(vec2(vVl.x * .35 + vVl.z * .35 - vlT * 1.4, (vVl.x - vVl.z) * 1.6)) * .6 + vlN(vVl.xz * 1.3 + vlT * .5) * .4;
            vec3 add = vec3(1., .78, .5) * max(c1 * .45, c5 * .95) * (1. - wtr * .7) + vec3(.5, .8, 1.) * wtr * (.55 + 1.1 * flow * flow) + vec3(.35, .55, .9) * low * .28;
            gl_FragColor.rgb = gl_FragColor.rgb * (1. - .3 * w) + add * w; } }
#include <dithering_fragment>`); };
      m.customProgramCacheKey = function () { return (ok ? ok.call(this) : "") + "|vl"; }; if (m.version) m.needsUpdate = true; } }); }
  return VL = { U, GU, patch };
}
export function buildMeiji(THREE, { terrain, world, camera, mode, mobile, onFirst, aoi }) {
  const vl = vlSetup(THREE, mobile), { U, GU } = vl;
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: true, fog: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: "uniform vec4 aoi; varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); w.y += .6; if (aoi.w > .5) w.y = mix(min(w.y, aoi.y + .015), w.y, smoothstep(.8, 2.2, distance(w.xz, aoi.xz))); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D tex; uniform float t, k, R, bk; uniform vec3 eye; uniform vec4 aoi; varying vec2 vU; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
      float aoiHide(vec3 E, vec3 W, vec4 A){ if (A.w < .5) return 0.; vec3 D = W - E; float L = length(D); D /= L; vec2 dh = D.xz; float dd = dot(dh, dh); if (dd < 1e-5) return 0.; float s = dot(A.xz - E.xz, dh) / dd; if (s < L) return 0.; vec2 c = E.xz + dh * s - A.xz; float r = length(c); float y = E.y + D.y * s; float hw = mix(.30, .19, smoothstep(.0, .5, y - A.y)); return (1. - smoothstep(hw, hw + .09, r)) * smoothstep(A.y - .12, A.y - .02, y) * step(y, A.y + 1.8); }
      void main(){ float aH = aoiHide(eye, vW, aoi); if (aH > .97) discard; float ad = aoi.w > .5 ? length((vW.xz - aoi.xz) * vec2(1., 1.25)) : 99.; float sh = (1. - smoothstep(.1, .78, ad)) * .55;   // 碧の足もとの接地の影（いつも）
        if (k < .002) { if (sh < .01) discard; gl_FragColor = vec4(vec3(.03, .04, .04), sh * (1. - aH)); return; } vec3 m = texture2D(tex, vU).rgb; float d = distance(vW.xz, eye.xz);
        float near = 1. - smoothstep(R * .2, R, d); near *= near; float a0 = near * k * smoothstep(.25, .95, ad); if (a0 < .004 && sh < .01) discard;
        float wtr = smoothstep(.45, .9, m.r), low = smoothstep(.15, .85, m.g) * (1. - wtr);
        vec2 p = vW.xz;
        vec2 fl = normalize(vec2(.25, 1.)), acr = vec2(fl.y, -fl.x);   // 12-15 流れの向きは南南東（渋谷川・宇田川の下流＝古川へ）に固定。地図の濃さの傾きから向きを取ると、向きの小さな変わり目で筋がずれて、ぎざぎざの模様になっていた
        float along = dot(p, fl), across = dot(p, acr);
        float strk = n(vec2(along * .22 - t * 1.1, across * 2.6)) * .65 + n(vec2(along * .6 - t * 1.6, across * 5.)) * .35;   // 流れに沿って伸びる細い筋
        float rip = mix(n(p * 1.4 + t * .3), strk, .8);
        vec3 V = normalize(eye - vW); float fr = pow(1. - clamp(V.y, 0., 1.), 3.);
        float gl = pow(n(p * 3.1 + vec2(t * .9, -t * .4)), 5.);
        float wq = across * 1.15 + (n(vec2(along * .13 + t * .05, across * .11)) - .5) * 4.2 + (n(vec2(along * .45, across * .5)) - .5) * .7;   // 12-15 流れに沿う細い光の線（ゆるく揺れる・ぎざぎざにしない）
        float wl = abs(fract(wq) - .5), ww = max(fwidth(wq), 1e-3) * 1.2; float fline = (1. - smoothstep(.0, ww + .03, wl)) * smoothstep(.42, .78, n(vec2(along * .16 - t * .9, floor(wq) * 1.7)));   // 途切れ途切れの筋に（まっすぐな格子にしない）
        vec3 water = vec3(.55, .82, 1.) * (.42 + .8 * pow(strk, 2.2) + .55 * fline) + gl * .5 + fr * .15;   // 12-12 昔の川＝流れる光の筋（じかんランタンの光で浮かぶ・暗い水の膜にしない）
        float tuft = n(p * 1.7) * .6 + n(p * 6.) * .4;
        vec3 paddy = vec3(.5, .66, .9) * (.55 + .25 * tuft);   // 低い湿った土地＝淡い青の霞（緑にしない）
        float edge = smoothstep(.0, .25, m.r) * (1. - wtr);
        float hc = vW.y - .6, cf = fract(hc), dl = min(cf, 1. - cf), fw = max(fwidth(hc), 1e-4);
        float c5 = 1. - smoothstep(.0, 1., abs(fract(hc / 5. + .5) - .5) * 5. / (fw * 1.6));
        float ctr = max((1. - smoothstep(fw * .4, fw * 1.6, dl)) * .75, c5);   // 地面の高さ 1 m ごとの等高線（5 m ごとに濃く）＝谷の形
        vec3 col = water * wtr + paddy * low + vec3(.7, .86, 1.) * edge;
        float a = (wtr * .95 + low * .32 + edge * .55) * a0;
        float ac = ctr * .95 * a0 * (1. - wtr);
        col = (col * a + vec3(1., .8, .55) * ac) / max(a + ac, 1e-3); a = a + ac * (1. - a);
        a *= .75 + .25 * n(p * .08 + t * .02); a *= mix(.35, 1., smoothstep(3., 22., d)) * (1. - .65 * bk);   /* 11-26 採点：手前とふり返ったときは淡く（道と碧を覆わない） */   // 縁を霞のようにゆらがせる
        gl_FragColor = vec4(mix(col, vec3(.03, .04, .04), sh / max(a + sh, 1e-3)), max(a, sh) * (1. - aH)); }` });
  /* 12-12 じかんランタン：昔の川と谷の地形を、道や歩道の面そのものに光で映す（地形の面は道より下にあって隠れるため）。
     平らな面だけに、地面の高さ 1 m ごとの等高線（5 m ごとに濃く）と、明治の地図の川（流れる光の筋）・低い湿った土地（淡い青）。立ち止まると濃く。 */
  { const P = terrain.geometry.attributes.position, T = terrain.geometry.attributes.uv; let i0 = 0, i1 = 0, j0 = 0, j1 = 0; for (let i = 0; i < P.count; i++) { if (P.getX(i) < P.getX(i0)) i0 = i; if (P.getX(i) > P.getX(i1)) i1 = i; if (P.getZ(i) < P.getZ(j0)) j0 = i; if (P.getZ(i) > P.getZ(j1)) j1 = i; }
    const ax = (T.getX(i1) - T.getX(i0)) / ((P.getX(i1) - P.getX(i0)) || 1), az = (T.getY(j1) - T.getY(j0)) / ((P.getZ(j1) - P.getZ(j0)) || 1); GU.map.value.set(ax, T.getX(i0) - ax * P.getX(i0), az, T.getY(j0) - az * P.getZ(j0)); }
  let scanT = 0; const patch = () => vl.patch(world);
  const mesh = new THREE.Mesh(terrain.geometry, mat); mesh.name = "meiji"; mesh.renderOrder = 7; mesh.frustumCulled = false; mesh.visible = false; world.add(mesh);
  new THREE.TextureLoader().load("web/geo/meiji_lowland.webp?v=1", tx => { tx.colorSpace = THREE.NoColorSpace; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; U.tex.value = tx; mesh.visible = true; });
  const last = new THREE.Vector3(), _a = new THREE.Vector3(); let still = 0, shown = false, inWater = 0; const mvP = new THREE.Vector2(NaN, 0), mvD = new THREE.Vector2(), _d = new THREE.Vector3();
  return { mesh, GU, update(dt) { if (!U.tex.value) return; U.t.value += dt; camera.getWorldPosition(U.eye.value); { const r = aoi?.(); if (r && r.visible && mode() === "walk") { r.getWorldPosition(_a); U.aoi.value.set(_a.x, _a.y, _a.z, 1); } else U.aoi.value.w = 0; }
      const sp = U.eye.value.distanceTo(last) / Math.max(dt, 1e-3); last.copy(U.eye.value);
      { const e = U.eye.value; if (isNaN(mvP.x)) mvP.set(e.x, e.z); const ex = e.x - mvP.x, ez = e.z - mvP.y, ml = Math.hypot(ex, ez); if (ml > .6) { mvD.set(ex / ml, ez / ml); mvP.set(e.x, e.z); }   // 進んできた向き
        camera.getWorldDirection(_d); const fl = Math.hypot(_d.x, _d.z), bt = mvD.lengthSq() > .5 && fl > .05 && (_d.x * mvD.x + _d.z * mvD.y) / fl < -.3 ? 1 : 0; U.bk.value += (bt - U.bk.value) * Math.min(1, dt / .8); }   // ふり返った＝進んできた向きと逆を見る
      still = sp < .4 ? Math.min(1, still + dt / 2.5) : Math.max(0, still - dt * 1.5);
      const on = mode() === "walk" ? 1 : 0; const tgt = on * (.45 + .55 * still);   // 11-13 採点：地面が灰緑の水の膜に見える＝明治の川と田の層を控えめに（立ち止まると少し濃く）
      U.k.value += (tgt - U.k.value) * Math.min(1, dt * 1.6);
      if ((scanT -= dt) < 0) { scanT = 2.5; patch(); }
      if (!shown && on && still > .8) { shown = true; onFirst?.(); } } };
}
