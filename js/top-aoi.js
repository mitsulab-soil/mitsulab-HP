/* © mitsulab. トップ：碧が氷川参道を歩いてきて、木もれ日を見上げ、指先にアゲハがとまる。その瞬間だけ、景色が別の受けとり方に変わって戻る（2026-12-15 本人「topは、碧を登場させて、氷川参道で体験をする3dアニメーションに、その後に、碧の顔にかぶらない位置に Qualiaverse」）。
   参道の画（.sd-poster）と同じ向き・高さの目で描く＝足が石畳に着く。画はすぐ出し、碧は読み込めてから道の奥に現れる。 */
const sec = document.getElementById('topAoi'), stick = document.querySelector('#sdHero .sd-stick'), img = document.querySelector('#sdHero .sd-poster');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SP = () => innerWidth <= 760;
const Q = new URLSearchParams(location.search), title = () => sec.classList.add('ta-on');
if (sec && stick && img) {
  const giveUp = setTimeout(title, 7000);                       // 3D が間に合わないときも題は出す
  const start = () => go().catch(e => { console.warn('topAoi', e && e.message); title(); });
  requestAnimationFrame(() => setTimeout(start));   // 冒頭の画が出たらすぐ。load を待つと、回線の往復が重なって遅くなる

  async function go() {
    if (Math.abs(scrollY) > innerHeight * 1.2) { title(); await new Promise(r => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); r(); } }).observe(sec)); }
    const [THREE, { GLTFLoader }, { MeshoptDecoder }, V, { AoiMotion }, K, KA, buf] = await Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js'), import('@pixiv/three-vrm'),
      import('../x/02/kit/aoi_motion82.js?v=20261215a'), import('./creatures_kochou.js'), import('./kocho_ageha.js'), fetch('x/02/assets/aoi/aoi.vrm').then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('vrm ' + r.status)))]);
    const bf = K.makeButterfly('ageha'); KA.upgradeAgeha(bf, { photo: true, lite: SP(), small: true });   // 翅の画は、碧を組み立てるあいだに取りに行く
    const cv = document.createElement('canvas'); cv.className = 'ta-cv'; cv.setAttribute('aria-hidden', 'true');
    const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, SP() ? 1.55 : 1.4)); R.setClearColor(0, 0); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const G0Z = -3.6, S = new THREE.Scene(), SB = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 60); cam.position.set(0, 1.6, 0); S.add(cam);

    /* 光：日は左の奥（参道の影と同じ向き）。手前は空の青い照り返し */
    S.add(new THREE.HemisphereLight(0x9dbbd2, 0x2b241d, .78));
    const sun = new THREE.DirectionalLight(0xffdcae, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
    Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.2, near: .5, far: 16 }); S.add(sun, sun.target);
    const key = new THREE.DirectionalLight(0xd5e2ea, .42); S.add(key, key.target);
    /* 木もれ日：葉むらを通ってまだらに届く光。歩くと体の上を流れる */
    const dap = new THREE.DirectionalLight(0xffe6c0, .95); dap.castShadow = true; dap.shadow.mapSize.set(512, 512); dap.shadow.radius = 7; dap.shadow.bias = -.002; dap.shadow.normalBias = .07; Object.assign(dap.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .2, far: 9 }); S.add(dap, dap.target);
    const lf = new THREE.CircleGeometry(.085, 7), lm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), NL = 620, can = new THREE.InstancedMesh(lf, lm, NL), om = new THREE.Object3D(); can.castShadow = true; can.frustumCulled = false;
    { let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < NL; i++) { const c = Math.floor(rn() * 46) * 7.3, cx = (Math.sin(c * 12.9) * .5) * 4.6, cz = (Math.sin(c * 78.2) * .5) * 11; om.position.set(cx + (rn() - .5) * .75, 4.1 + rn() * .5, G0Z + cz + (rn() - .5) * .75); om.rotation.set(rn() * 1.2 - 1.57, 0, rn() * 6.28); om.scale.setScalar(.6 + rn() * .9); om.updateMatrix(); can.setMatrixAt(i, om.matrix); } } S.add(can);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .52, color: 0x04070a })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; S.add(gnd);

    /* 景色が変わる輪：参道の画を、縁の光と色の組みかえで描く（題や碧の後ろ） */
    const tex = new THREE.Texture(); tex.colorSpace = THREE.NoColorSpace;
    const wu = { uT: { value: tex }, uR: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) }, uM: { value: new THREE.Vector4(1, 1, 0, 0) }, uAs: { value: 1 }, uPx: { value: new THREE.Vector2(1 / 1440, 1 / 900) }, uTm: { value: 0 } };
    const wave = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: wu, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D uT;uniform float uR,uA,uAs,uTm;uniform vec2 uC,uPx;uniform vec4 uM;
      float L(vec2 p){return dot(texture2D(uT,p).rgb,vec3(.3,.59,.11));}
      void main(){vec2 d=(v-uC)*vec2(uAs,1.);float r=length(d);float w=.012*sin(atan(d.y,d.x)*7.+uTm*.8)+.008*sin(atan(d.y,d.x)*13.-uTm*1.1);float e=uR+w*uR;
      float inn=1.-smoothstep(e-.10,e,r),rim=exp(-pow(abs(r-e)/.012,2.))+.35*exp(-pow(abs(r-e)/.06,2.));if(inn<.003&&rim<.003)discard;
      vec2 p=v*uM.xy+uM.zw;vec3 c=texture2D(uT,p).rgb;float a=L(p+vec2(uPx.x,0.))-L(p-vec2(uPx.x,0.)),b=L(p+vec2(0.,uPx.y))-L(p-vec2(0.,uPx.y));float ed=clamp(length(vec2(a,b))*2.6,0.,1.);float l=dot(c,vec3(.3,.59,.11));
      vec3 o=mix(vec3(.012,.03,.075),vec3(.30,.24,.62),smoothstep(.05,.62,l));o=mix(o,vec3(.62,.86,.95),smoothstep(.5,.92,l)*.65);o+=vec3(.25,.85,.9)*ed*.75;
      // The butterfly reveals gradients in the canopy and wakes in the air.
      float flow=d.y+.027*sin(d.x*10.-uTm*1.8)+.018*sin(d.x*17.+uTm);
      float stream=exp(-abs(flow)*12.)*pow(.5+.5*cos(flow*280.+d.x*4.),12.);
      float glint=smoothstep(.12,.64,ed)*(.5+.5*cos(l*30.+uTm*1.7));
      o=mix(o,vec3(.98,.80,.45),glint*.67)+vec3(.35,.64,.53)*stream;
      float al=inn*.76*uA;vec3 g=vec3(.62,.97,1.)*rim*uA;gl_FragColor=vec4(o*al+g*.36,clamp(al+rim*.6*uA,0.,1.));}`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    wave.frustumCulled = false; wave.renderOrder = -10; wave.visible = false; SB.add(wave);

    /* 碧 */
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); l.register(p => new V.VRMLoaderPlugin(p)); const g = await l.parseAsync(buf, ''), v = g.userData.vrm;
    V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons || V.VRMUtils.removeUnnecessaryJoints)(g.scene); V.VRMUtils.rotateVRM0(v);
    v.scene.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); v.humanoid.resetNormalizedPose(); v.update(0); v.scene.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(v.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; v.scene.scale.setScalar(sc); v.scene.position.y = -bx.min.y * sc;
    const root = new THREE.Group(); root.add(v.scene); S.add(root);
    const AV = new AoiMotion(v, { root, reducedMotion: RM, wind: .28, startCalm: 1, posture: 'natural', uprightWeight: .3, faceLight: .32 });
    const gp = AV._gPose.bind(AV); AV._gPose = (part, sd, out) => { if (!part.g.perch) return gp(part, sd, out); const sg = sd === 'left' ? 1 : -1, sh = AV.armRest[sd].sh; out.p.set(sg * .24, sh.y - .07, sh.z + .33); out.f.set(sg * .75, .2, .8); out.n.set(-sg * .25, -1, .1); out.shape = 'point'; return out; };
    const bone = n => v.humanoid.getNormalizedBoneNode(n), P = (o, t = new THREE.Vector3()) => o.getWorldPosition(t);

    /* アゲハ（実物の標本の翅）。約 2 倍の大きさに見えないよう実寸 */
    bf.userData.ready.then(() => bf.traverse(o => [].concat(o.material || []).forEach(m => { if (m.map) R.initTexture(m.map); }))).catch(() => { });   /* 蝶の出番は数秒あとなので、翅の画は待たない */ bf.scale.setScalar(.034); S.add(bf); bf.traverse(o => { if (o.isMesh) o.castShadow = false; });

    // A single draw call for the verge. Nectar markings appear only in the butterfly's wake.
    const meadow=(()=>{
      const geo=new THREE.BufferGeometry(),pos=[],uv=[],idx=[];
      for(let i=0;i<18;i++){
        const side=i%2?1:-1, v=i/18, h=.12+.08*Math.sin(31*i), z=-2.95-v*1.24;
        const x=side*(.45+.31*v+.19*Math.cos(4*i)), radius=.025+.011*Math.cos(77*i);
        function quad(x0,y0,z0,x1,y1,z1,w,tag){
          const j=pos.length/3;
          pos.push(x0-w,y0,z0,x0+w,y0,z0,x1+w,y1,z1,x1-w,y1,z1);
          uv.push(tag,0,tag+1,0,tag+1,1,tag,1);
          idx.push(j,j+1,j+2,j,j+2,j+3);
        }
        quad(x-.03,0,z,x,h,z,.0027,2);
        quad(x,h-radius*.76,z+radius*.65,x,h+radius*.76,z-radius*.65,radius,0);
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx);
      const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({
        uniforms:wu,side:THREE.DoubleSide,
        vertexShader:`varying vec2 st;varying vec2 screen;
        void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);screen=.5+.5*gl_Position.xy/gl_Position.w;}`,
        fragmentShader:`varying vec2 st;varying vec2 screen;uniform float uA,uR,uAs;uniform vec2 uC;
        void main(){
          if(st.x>1.5){gl_FragColor=vec4(.20,.31,.148,1.);return;}
          vec2 p=st*2.-1.;float r=length(p),a=atan(p.y,p.x);
          float petal=pow(abs(cos(a*4.)),.62);
          if(r>.39+.60*petal)discard;
          float open=uA*(1.-smoothstep(uR-.08,uR,length((screen-uC)*vec2(uAs,1.))));
          vec3 color=mix(vec3(.63,.38,.075),vec3(.96,.86,.61),smoothstep(.22,.55,r)*(.6+.4*petal));
          color=mix(color,mix(vec3(.15,.062,.30),vec3(.63,.92,.97),smoothstep(.39,.64,r)),open);
          gl_FragColor=vec4(color*(.85+.15*cos(24.*a)),1.);
        }`
      })); S.add(mesh);return mesh;
    })();
    /* 目の位置：画の地平線・石畳の遠近に合わせる */
    let W = 0, H = 0, G = { z: 2.6, x: 0, f: 1 };
    function fit() {
      W = innerWidth; H = innerHeight; meadow.scale.x=Math.min(2.3,W/H*1.45); R.setSize(W, H, false); const sp = SP(), b = img.getBoundingClientRect(), iw = img.naturalWidth || 1440, ih = img.naturalHeight || 900, k = Math.max(b.width / iw, b.height / ih);
      const dw = iw * k, dh = ih * k, x0 = b.left + (b.width - dw) / 2, y0 = b.top + (b.height - dh) / 2, hy = y0 + dh * (sp ? .508 : .515), hx = x0 + dw * .502, f = dh * (sp ? .98 : 1.0625);
      cam.fov = 2 * Math.atan(H / 2 / f) * 180 / Math.PI; cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - hx, H / 2 - hy, W, H); cam.updateProjectionMatrix();
      wu.uM.value.set(W / dw, H / dh, -x0 / dw, 1 - (H - y0) / dh); wu.uM.value.w = (y0 + dh - H) / dh; wu.uAs.value = W / H; wu.uPx.value.set(1.2 / iw, 1.2 / ih);
      G = sp ? { z: -2.5, x: .04, f } : { z: -2.35, x: .30, f };
    }
    if (!img.complete) await img.decode().catch(() => { }); fit(); addEventListener('resize', fit);
    const ground = () => { tex.image = img; tex.needsUpdate = true; try { R.initTexture(tex); } catch (e) { } };   /* 輪に使う参道の画は、碧が出たあとに送る */
    const Z0 = RM ? G.z : G.z - 3.5, X0 = RM ? G.x : G.x + .22; AV.place(X0, Z0, 0); AV.express('calm', 1, 0);

    /* 先に影絵（シェーダー）を作っておく：動きだしで止まらないように */
    wave.visible = true; wu.uA.value = 0; fit(); S.remove(bf); try { await R.compileAsync(S, cam); } catch (e) { } R.compileAsync(SB, cam).catch(() => { }); R.compileAsync(bf, cam, S).catch(() => { }).then(() => S.add(bf));   /* 碧だけ先に。景色の輪と蝶は出番（数秒あと）までに裏で作る */ if (R.initTexture) { S.traverse(o => { const m = o.material; [].concat(m || []).forEach(q => { if (q.map && q.map.image) try { R.initTexture(q.map); } catch (e) { } }); }); }
    wave.visible = false; img.after(cv);

    let t = 0, last = 0, raf = 0, vis = true, perch = 0, rip = -1, stage = 0, op = 0; const tip = new THREE.Vector3(), bp = new THREE.Vector3(1.6, 2.1, G.z + .2), bv = new THREE.Vector3(), q = new THREE.Vector3(), look = new THREE.Object3D(); S.add(look);
    const M = { x: 0, y: 0, on: 0 }; addEventListener('pointermove', e => { M.x = e.clientX / innerWidth * 2 - 1; M.y = e.clientY / innerHeight * 2 - 1; M.on = t; }, { passive: true });
    const ripple = () => { if (rip < 0) rip = 0; if (!tex.image) ground(); }; sec.addEventListener('click', e => { if (stage > 2 && !e.target.closest('a,button')) { const r = { x: e.clientX / innerWidth, y: 1 - e.clientY / innerHeight }; wu.uC.value.set(r.x, r.y); manual = 1; rip = 0; if (!tex.image) ground(); } }); let manual = 0;
    const side = () => SP() ? -1 : -1;
    function hand() { const s = side() < 0 ? 'right' : 'left', b = bone(s + 'IndexDistal') || bone(s + 'Hand'); P(b, tip); return tip; }
    const pt = new THREE.Vector3();
    function step(now) {
      raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!Q.has('tafreeze')) t += dt; const a = AV.pos, d = Math.hypot(a.x - G.x, a.z - G.z);
      op = Math.min(1, op + dt / .7); const sy = Math.min(1, Math.max(0, (scrollY - H * .12) / (H * .5))); cv.style.opacity = (op * (1 - sy)).toFixed(3);
      if (stage === 0) { stage = 1; AV.walkTo({ x: G.x, z: G.z }); look.position.set(.5, 2.1, G.z + .4); AV.lookAt(look); }
      if (stage === 1) { look.position.lerp(q.copy(bp), .04); if (d < .12 || RM) { stage = 2; perch = t; AV.faceTo(SP() ? -.12 : -.2); AV.express('curious', .8, 2.6); } }
      if (stage >= 2) { const u = t - perch;                              // 着いてから：見上げる → 指先をさし出す → とまる
        if (u < .9) look.position.lerp(q.set(a.x - .5, 2.5, a.z + 1.1), .06);
        else if (stage === 2) { stage = 3; AV.speak({ text: '', dur: 8, autoGesture: false, gesture: [{ t: .55, type: 'metaphoric', hand: side() < 0 ? 'right' : 'left', hold: 5.4, perch: 1 }] }); }
        else if (stage === 3) { look.position.lerp(hand(), .09); if (u > 1.7 && (bp.distanceTo(tip) < .03 || u > 2.9)) { stage = 4; perch = t; bf.userData.state = 'rest'; AV.express('warm', .9, 1e9); q.copy(tip).project(cam); wu.uC.value.set(q.x * .5 + .5, q.y * .5 + .5); ripple(); setTimeout(title, RM ? 0 : 700); clearTimeout(giveUp); } }
        else if (stage === 4) { look.position.lerp(hand(), .1); if (u > 4.2) { stage = 5; bf.userData.state = null; AV.express('smile', .6, 3); } }
        else if (stage === 5) { if (t - M.on < 4 && M.on) look.position.lerp(q.set(M.x * 1.6, 1.55 - M.y * .8, .1), .05); else look.position.lerp(q.copy(bp), .03); } }
      /* 蝶 */
      if (stage === 4) { bp.copy(hand()); bp.y += .012; bf.position.copy(bp); bf.rotation.set(-.25, 2.4, 0); }
      else { const tw = stage === 3 ? q.copy(hand()) : q.set((stage < 2 ? .1 : a.x) + Math.sin(t * .7) * (SP() ? .42 : .95) - (stage === 5 ? (SP() ? .62 : 1.15) : 0), 1.78 + .2 * Math.sin(t * 1.3), (stage < 2 ? Math.min(a.z + 1.1, G.z + .5) : G.z + .35) + .3 * Math.cos(t * .9));
        const k = stage === 3 ? 2.6 : 1.5; bv.addScaledVector(tw.sub(bp), dt * k * 2.2).multiplyScalar(1 - Math.min(.9, dt * (stage === 3 ? 3.4 : 1.6))); bp.addScaledVector(bv, dt * 1.6); if (stage === 3 && t - perch > 1.8) bp.lerp(tip, Math.min(1, dt * 6));
        bf.position.copy(bp); bf.position.y += .018 * Math.sin(t * 21); const yaw = Math.atan2(-bv.x, -bv.z); bf.rotation.set(.18, yaw, -bv.x * .5); }
      bf.userData.animate && bf.userData.animate(t, true);
      /* 輪 */
      if (rip >= 0) { rip += dt; const D = manual ? 2.6 : 4.4, u = rip / D, far = Math.hypot(W / H, 1) * 1.05; wave.visible = true; wu.uTm.value = t; wu.uR.value = far * (1 - Math.pow(1 - Math.min(1, u * 1.5), 2.2)); wu.uA.value = Math.min(1, u * 14) * (1 - Math.min(1, Math.max(0, (u - .52) / .48))) ; if (u >= 1) { rip = -1; manual = 0; wave.visible = false; } }
      sun.position.set(a.x - 2.6, 5.2, a.z - 4.2); sun.target.position.set(a.x, .7, a.z); dap.position.set(a.x - 1.3, 5.4, a.z + 2.2); dap.target.position.set(a.x, .8, a.z); can.position.x = .12 * Math.sin(t * .5); can.position.z = .08 * Math.sin(t * .37); key.position.set(a.x + 1.6, 2.4, a.z + 2.6); key.target.position.set(a.x, 1.2, a.z);
      AV.update(dt, cam); R.clear(); if (wave.visible) R.render(SB, cam); R.render(S, cam); window.__ta = { t, stage, d, fr: (window.__ta ? window.__ta.fr : 0) + 1 };
      raf = requestAnimationFrame(step);
    }
    const run = () => { if (!raf && vis && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };
    new IntersectionObserver(e => { vis = e[0].isIntersecting; cv.style.visibility = vis ? '' : 'hidden'; run(); }).observe(sec); document.addEventListener('visibilitychange', run);
    window.__taFace = () => { const c = P(bone('head'), new THREE.Vector3()); c.y += .07; const h = c.clone(); h.y += .13; c.project(cam); h.project(cam); return [(c.x * .5 + .5) * W, (.5 - c.y * .5) * H, Math.abs(h.y - c.y) * H / 2]; };
    run(); setTimeout(ground, 900);
  }
}
