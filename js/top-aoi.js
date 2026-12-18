/* © mitsulab. トップ：碧が氷川参道を歩いてきて、木もれ日を見上げ、指先にアゲハがとまる。その瞬間だけ、景色が別の受けとり方に変わって戻る（2026-12-15 本人「topは、碧を登場させて、氷川参道で体験をする3dアニメーションに、その後に、碧の顔にかぶらない位置に Qualiaverse」）。
   参道の画（.sd-poster）と同じ向き・高さの目で描く＝足が石畳に着く。画はすぐ出し、碧は読み込めてから道の奥に現れる。 */
const sec = document.getElementById('topAoi'), stick = document.querySelector('#sdHero .sd-stick'), img = document.querySelector('#sdHero .sd-poster');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SP = () => innerWidth <= 760;
const Q = new URLSearchParams(location.search), title = () => {sec.classList.add('ta-on');const v=sec.querySelector('[data-verse206]');if(v){v.style.visibility='visible';v.style.opacity='1'}};
if (sec && stick && img) {

  // hero206：題の下に一行。ナビゲーションは演出後か、3Dが使えない場合に表示。
  const verse=sec.querySelector('[data-verse206]'), next=document.createElement('a');
  
  verse.style.cssText='position:absolute;left:0;width:100%;text-align:center;color:#f2fcfa;font:400 clamp(13px,1.25vw,19px)/1.55 "Shippori Mincho",serif;letter-spacing:.15em;text-shadow:0 1px 4px #03151d,0 1px 14px #03151d;pointer-events:none';
  next.href='#fsQv';next.setAttribute('aria-label','続きを読む'); next.title='続きを読む';
  next.innerHTML='<svg aria-hidden="true" width="27" height="32" viewBox="0 0 27 32" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><path d="M13.5 2v24M5 18l8.5 9 8.5-9"/></svg>';
  next.style.cssText='display:grid;place-items:center;position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:48px;height:48px;z-index:4;color:#f2ffff;filter:drop-shadow(0 1px 3px #001622);pointer-events:auto';
  
  const label=sec.querySelector('.ta-t');
  const reflow=()=>{verse.style.top=(label?label.offsetTop+label.offsetHeight:innerHeight*.27)+'px'};
  reflow();if(label&&window.ResizeObserver)new ResizeObserver(reflow).observe(label);
  addEventListener('resize',reflow,{passive:true});
  const expose=(node,on)=>{node.style.visibility=on?'visible':'hidden';node.style.opacity=on?'1':'0';if(!RM)node.style.transition='opacity .65s ease'};
  title();expose(next,false);
  const read=()=>{title();expose(next,true);};

  const fallback=setTimeout(read,11000);
  if(RM)queueMicrotask(read);
  verse.dataset.verse206='';                       // 3D が間に合わないときも題は出す
  const start = () => go().catch(e => { console.warn('topAoi', e && e.message); read(); });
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
    // Qualiaverse: perspective sections, root paths and branching crowns in one draw call.
    const paths=[], hues=[];
    function trace9(x,y,z,X,Y,Z,c){
      paths.push(x,y,z,X,Y,Z);
      const rgb=new THREE.Color(c);
      for(const depth of [z,Z]){const f=Math.min(1,26/Math.abs(depth));hues.push(rgb.r*f,rgb.g*f,rgb.b*f)}
    }
    const grid9=new THREE.BufferGeometry();
    const relation9=new THREE.LineSegments(grid9,new THREE.LineBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,opacity:0}));
    relation9.renderOrder=-5;S.add(relation9);
    function register18(sp){
      paths.length=hues.length=0;
      const bases=sp?[[26,312],[284,312],[74,308],[230,308],[106,306],[195,306]]:[[153,363],[687,330],[287,331],[603,323],[362,321],[409,318]];
      const width=sp?300:960, focal=sp?588:637.5, horizon=sp?304.8:309;
      const curve=(pts,color)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))).getPoints(16);for(let i=1;i<c.length;i++)trace9(...c[i-1].toArray(),...c[i].toArray(),color)};
      bases.forEach(([u,v],i)=>{
        const z=-Math.min(48,1.6*focal/(v-horizon)),x=(u-width*.502)*-z/focal,sign=Math.sign(x);
        for(let j=0;j<8;j++){
          const k=j/7-.5, dx=k*4.6;
          curve([[x,0,z],[x+.11*k,1.1,z+.04*j],[x+.6*dx,2.2+Math.abs(k),z+Math.sin(j)],[x+dx,3.4+Math.cos(j),z+1.7*Math.sin(j)]],0x98d5c6);
          curve([[x,.1,z],[x-sign*.5,.01,z+dx*.35],[x-sign*1.45,-.1,z+dx],[x-sign*(2+.19*j),-.2,z+1.5*dx]],0xe4b775);
        }
      });
      for(let j=0;j<8;j++){
        const k=(j-3.5)/3.5, p=[];
        for(let n=0;n<=13;n++){const z=-4-n*1.6;p.push([k*(sp?5.4:8.2)+Math.sin(n*.9+j)*.16,.02+.055*Math.cos(n+j),z])}
        curve(p,0x63b7b6)
      }
      grid9.dispose();grid9.setAttribute('position',new THREE.Float32BufferAttribute(paths,3));grid9.setAttribute('color',new THREE.Float32BufferAttribute(hues,3));grid9.computeBoundingSphere();
    }
    /* 光：日は左の奥（参道の影と同じ向き）。手前は空の青い照り返し */
    S.add(new THREE.HemisphereLight(0x9dbbd2, 0x2b241d, .83));
    const sun = new THREE.DirectionalLight(0xffdcae, 2.27); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
    Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.2, near: .5, far: 16 }); S.add(sun, sun.target);
    const key = new THREE.DirectionalLight(0xd5e2ea, .47); S.add(key, key.target);
    /* 木もれ日：葉むらを通ってまだらに届く光。歩くと体の上を流れる */
    const dap = new THREE.DirectionalLight(0xffe6c0, .88); dap.castShadow = true; dap.shadow.mapSize.set(512, 512); dap.shadow.radius = 7; dap.shadow.bias = -.002; dap.shadow.normalBias = .07; Object.assign(dap.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .2, far: 9 }); S.add(dap, dap.target);
    const lf = new THREE.CircleGeometry(.085, 7), lm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), NL = 620, can = new THREE.InstancedMesh(lf, lm, NL), om = new THREE.Object3D(); can.castShadow = true; can.frustumCulled = false;
    { let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < NL; i++) { const c = Math.floor(rn() * 46) * 7.3, cx = (Math.sin(c * 12.9) * .5) * 4.6, cz = (Math.sin(c * 78.2) * .5) * 11; om.position.set(cx + (rn() - .5) * .75, 4.1 + rn() * .5, G0Z + cz + (rn() - .5) * .75); om.rotation.set(rn() * 1.2 - 1.57, 0, rn() * 6.28); om.scale.setScalar(.6 + rn() * .9); om.updateMatrix(); can.setMatrixAt(i, om.matrix); } } S.add(can);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .52, color: 0x04070a })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; S.add(gnd);


    // 参道写真の画素を使った三つの道具の模式表現。UV・時刻・凹凸を測った値ではない。
    const tex=new THREE.Texture();tex.colorSpace=THREE.NoColorSpace;
    const wu={uT:{value:tex},uM:{value:new THREE.Vector4(1,1,0,0)},uPx:{value:new THREE.Vector2()},uTm:{value:0}};
    const layers=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      uniforms:wu,transparent:true,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`precision highp float;
      varying vec2 v;uniform sampler2D uT;uniform vec2 uPx;uniform vec4 uM;uniform float uTm;
      float gate(float t,float start,float end){return smoothstep(start,start+.78,t)*(1.-smoothstep(end-.86,end,t));}
      void main(){
        vec2 p=v*uM.xy+uM.zw;
        vec3 c=texture2D(uT,p).rgb;
        vec3 lum=vec3(.28,.61,.11);
        float y=dot(c,lum);
        float dx=dot(texture2D(uT,p+vec2(uPx.x,0.)).rgb,lum)-y;
        float dy=dot(texture2D(uT,p+vec2(0.,uPx.y)).rgb,lum)-y;
        float canopy=smoothstep(.36,.75,p.y)*smoothstep(-.02,.09,c.g-.5*(c.r+c.b));
        float path=(1.-smoothstep(.35,.54,p.y))*(1.-smoothstep(.04,.27,abs(p.x-.5)*(.75+p.y)));
        // メガネ：葉と空の境で、緑から紫と金への色差がほどける。
        float eye=gate(uTm,0.,4.6)*canopy;
        vec3 leaf=mix(vec3(.24,.21,.48),vec3(1.,.84,.43),smoothstep(.22,.86,y+dx*.45));
        // ダイヤル：片側から差す西日が、元の木漏れ日にだけ残る。
        float sun=gate(uTm,.78,4.86)*smoothstep(.04,.81,y)*(.46+.54*smoothstep(.21,.78,p.x+uTm*.08));
        // グローブ：足元へ視線を移し、石の縁を斜光で浮かせる。
        float touch=gate(uTm,1.56,5.25)*path;
        float edge=clamp(dx*1.5+dy,-.23,.26);
        vec3 result=mix(c,leaf,.84*eye);
        result+=sun*vec3(.32,.12,-.094)+touch*(edge*vec3(.92,1.04,1.08)+vec3(.016,.045,.065));
        float alpha=max(max(eye,sun),touch);
        if(alpha<.002)discard;
        gl_FragColor=vec4(clamp(c+(result-c)/alpha,0.,1.),alpha);
      }`
    }));
    layers.frustumCulled=false;layers.visible=false;SB.add(layers);

    /* 碧 */
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); l.register(p => new V.VRMLoaderPlugin(p)); const g = await l.parseAsync(buf, ''), v = g.userData.vrm;
    V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons || V.VRMUtils.removeUnnecessaryJoints)(g.scene); V.VRMUtils.rotateVRM0(v);
    v.scene.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); v.humanoid.resetNormalizedPose(); v.update(0); v.scene.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(v.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; v.scene.scale.setScalar(sc); v.scene.position.y = -bx.min.y * sc;
    const root = new THREE.Group(); root.add(v.scene); S.add(root);
    const AV = new AoiMotion(v, { root, reducedMotion: RM, wind: .28, startCalm: 1, posture: 'natural', uprightWeight: .3, faceLight: .32 });
    // light279: preserve source pigments and facial geometry. Only soften light transitions.
    const touched279=new Set();
    v.scene.traverse(o=>{
      if(!o.isMesh)return;
      for(const m of [].concat(o.material||[])){
        if(!m||m.isOutline||touched279.has(m))continue;
        touched279.add(m);
        const name=m.name||'',skin=/SKIN/i.test(name),hair=/HAIR/i.test(name),cloth=/CLOTH/i.test(name);
        if(!skin&&!hair&&!cloth)continue;
        if(Number.isFinite(m.shadingToonyFactor))m.shadingToonyFactor=Math.min(m.shadingToonyFactor,skin?.26:hair?.34:.29);
        if(Number.isFinite(m.giEqualizationFactor))m.giEqualizationFactor=Math.min(m.giEqualizationFactor,skin?.40:hair?.48:.38);
        if(!cloth||!/Tops/i.test(name)||!m.map||!m.fragmentShader?.includes('diffuseColor *= sampledDiffuseColor;'))continue;
        const old=m.onBeforeCompile, oldKey=m.customProgramCacheKey;
        m.onBeforeCompile=function(shader,r){
          old?.call(this,shader,r);
          const marker='diffuseColor *= sampledDiffuseColor;';
          shader.fragmentShader=shader.fragmentShader.replace(marker,marker+`
            // Neutral cross weave in garment UV; fade below sampling resolution.
            vec2 thread279=mapUv*vec2(224.,187.);
            vec2 footprint279=fwidth(thread279);
            vec2 fade279=1.-smoothstep(vec2(.12),vec2(.44),footprint279);
            vec2 weave279=cos(6.2831853*thread279);
            diffuseColor.rgb*=1.+dot(weave279*fade279,vec2(.023,.017));
          `);
        };
        m.customProgramCacheKey=function(){return oldKey.call(this)+'-cloth279'};
        m.needsUpdate=true;
      }
    });
    const gp = AV._gPose.bind(AV); AV._gPose = (part, sd, out) => { if (!part.g.perch) return gp(part, sd, out); const sg = sd === 'left' ? 1 : -1, sh = AV.armRest[sd].sh; out.p.set(sg * .24, sh.y - .07, sh.z + .33); out.f.set(sg * .75, .2, .8); out.n.set(-sg * .25, -1, .1); out.shape = 'point'; return out; };
    const bone = n => v.humanoid.getNormalizedBoneNode(n), P = (o, t = new THREE.Vector3()) => o.getWorldPosition(t);

    // contact280: share the existing ground pass, use actual skinned-foot joints.
    const feet280=['left','right'].map(side=>{
      const foot=v.humanoid.getRawBoneNode(side+'Foot'),toe=v.humanoid.getRawBoneNode(side+'Toes');
      if(!foot||!toe)return null;
      const f=new THREE.Vector3(),p=new THREE.Vector3();
      foot.getWorldPosition(f);toe.getWorldPosition(p);
      return {foot,toe,f,p,heel:f.y,tip:p.y};
    });
    const pair280=[new THREE.Vector4(),new THREE.Vector4()],weight280=new THREE.Vector2();
    function contact280(){
      for(let i=0;i<2;i++){
        const j=feet280[i];if(!j)continue;
        j.foot.getWorldPosition(j.f);j.toe.getWorldPosition(j.p);
        pair280[i].set(j.f.x,j.f.z,j.p.x,j.p.z);
        const gap=Math.max(0,Math.min(j.f.y-j.heel,j.p.y-j.tip));
        weight280.setComponent(i,1-THREE.MathUtils.smoothstep(gap,.003,.092));
      }
    }
    gnd.material.onBeforeCompile=shader=>{
      const out='gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );';
      const proj='#include <project_vertex>';
      if(!shader.fragmentShader.includes(out)||!shader.vertexShader.includes(proj))return;
      shader.uniforms.pair280={value:pair280};shader.uniforms.weight280={value:weight280};
      shader.vertexShader='varying vec2 pos280;\n'+shader.vertexShader.replace(proj,proj+'\n pos280=(modelMatrix*vec4(transformed,1.)).xz;');
      shader.fragmentShader=`varying vec2 pos280;uniform vec4 pair280[2];uniform vec2 weight280;
        float sole280(vec4 segment){
          vec2 dir=segment.zw-segment.xy;
          vec2 delta=pos280-segment.xy;
          float u=clamp(dot(delta,dir)/max(dot(dir,dir),.00001),-.18,1.08);
          vec2 d=delta-u*dir;
          float r=dot(d,d);
          return .24*(1.-smoothstep(.00008,.0042,r))+.105*(1.-smoothstep(.0001,.019,r));
        }
      `+shader.fragmentShader.replace(out,out+`
        float a280=max(sole280(pair280[0])*weight280.x,sole280(pair280[1])*weight280.y);
        gl_FragColor.a+=a280*(1.-gl_FragColor.a);
      `);
    };
    gnd.material.customProgramCacheKey=()=>'sando-contact280';
    /* アゲハ（実物の標本の翅）。約 2 倍の大きさに見えないよう実寸 */
    bf.userData.ready.then(() => bf.traverse(o => [].concat(o.material || []).forEach(m => { if (m.map) R.initTexture(m.map); }))).catch(() => { });   /* 蝶の出番は数秒あとなので、翅の画は待たない */ bf.scale.setScalar(.052); S.add(bf); bf.traverse(o => { if (o.isMesh) o.castShadow = false; });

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
        fragmentShader:`varying vec2 st;varying vec2 screen;uniform float uTm;
        void main(){
          if(st.x>1.5){gl_FragColor=vec4(.20,.31,.148,1.);return;}
          vec2 p=st*2.-1.;float r=length(p),a=atan(p.y,p.x);
          float petal=pow(abs(cos(a*4.)),.62);
          if(r>.39+.60*petal)discard;
          float delay=.22+.54*fract(screen.x*8.17+screen.y*19.);float open=smoothstep(delay,delay+.45,uTm)*(1.-smoothstep(2.5,3.65,uTm));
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
      register18(img.currentSrc.includes("_sp_"));cam.fov = 2 * Math.atan(H / 2 / f) * 180 / Math.PI; cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - hx, H / 2 - hy, W, H); cam.updateProjectionMatrix();
      wu.uM.value.set(W / dw, H / dh, -x0 / dw, 1 - (H - y0) / dh); wu.uM.value.w = (y0 + dh - H) / dh;  wu.uPx.value.set(1.2 / iw, 1.2 / ih);
      G = sp ? { z: -2.5, x: .04, f } : { z: -2.35, x: .30, f };
    }
    if (!img.complete) await img.decode().catch(() => { }); fit(); addEventListener('resize', fit);
    const ground = () => { tex.image = img; tex.needsUpdate = true; try { R.initTexture(tex); } catch (e) { } };   /* 演出に使う参道の画は、碧が出たあとに送る */
    const Z0 = RM ? G.z : G.z - 1.92, X0 = RM ? G.x : G.x + .22; AV.place(X0, Z0, 0); AV.express('calm', 1, 0);

    /* 先に影絵（シェーダー）を作っておく：動きだしで止まらないように */
    layers.visible = true; fit(); S.remove(bf); try { await R.compileAsync(S, cam); } catch (e) { } R.compileAsync(SB, cam).catch(() => { }); R.compileAsync(bf, cam, S).catch(() => { }).then(() => S.add(bf));   /* 碧だけ先に。参道の効果と蝶は出番（数秒あと）までに裏で作る */ if (R.initTexture) { S.traverse(o => { const m = o.material; [].concat(m || []).forEach(q => { if (q.map && q.map.image) try { R.initTexture(q.map); } catch (e) { } }); }); }
    layers.visible = false; img.after(cv);

    clearTimeout(fallback);
    let t = 0, last = 0, raf = 0, vis = true, perch = 0, rip = -1, stage = 0, op = 0; const tip = new THREE.Vector3(), bp = new THREE.Vector3(1.6, 2.1, G.z + .2), bv = new THREE.Vector3(), q = new THREE.Vector3(), look = new THREE.Object3D(); S.add(look);
    const M = { x: 0, y: 0, on: 0 }; addEventListener('pointermove', e => { M.x = e.clientX / innerWidth * 2 - 1; M.y = e.clientY / innerHeight * 2 - 1; M.on = t; }, { passive: true });
    const reveal=()=>{if(!RM&&img.naturalWidth){if(tex.image!==img)ground();rip=0}};
    sec.addEventListener('click',e=>{if(stage===5&&rip<0&&!e.target.closest('a,button'))reveal()});
    // A schematic reading of the photograph. Optical features, shade and paving are not sensor readings.
    const trace=document.createElement('div');
    trace.className='trailLight field22';trace.setAttribute('aria-hidden','true');
    trace.innerHTML='<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none"></svg><div class="can22"></div><div class="gate22"></div><div class="ground22"></div>';
    const marks=trace.querySelector('svg');
    function weave(){
      const narrow=innerWidth<=760;
      let ink='';
      const line=(d,color,alpha,w=1,dash='')=>ink+='<path d="'+d+'" stroke="'+color+'" opacity="'+alpha+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" vector-effect="non-scaling-stroke"/>';
      const mint='#a2f6dd',gold='#ffda91',blue='#8adced';
      const [x,y]=narrow?[202,520]:[141,606];
      for(let i=-4;i<=4;i++){
        const u=x+i*29;
        line('M'+x+' '+y+' Q'+(x-4)+' '+(y-83)+' '+u+' '+(y-134+Math.abs(i)*12),mint,.42,.85);
        line('M'+x+' '+y+' C'+(x+i*5)+' '+(y+18)+' '+(x+45)+' '+(y+19+i*7)+' '+(x+92+i*11)+' '+(y+54+i*9),gold,.48,.9);
      }
      for(let i=0;i<6;i++){
        const yy=(narrow?555:596)+i*i*7;
        line('M'+(narrow?680:705)+' '+yy+' q64 -20 112 2 t146 -9',blue,.55-i*.05,1,'2 4');
      }
      const gy=narrow?410:365;
      line(narrow?'M548 410 h84 l40 -74 H782':'M548 '+gy+' h118 l47 -48 H940',gold,.8,1);
      line('M'+x+' '+(y-64)+' L'+(narrow?114:83)+' '+(narrow?420:383)+' H43',mint,.82);
      line('M'+x+' '+y+' q-32 41 -74 53 H40',gold,.65);
      for(const [u,v,col] of [[548,gy,gold],[x,y,mint],[x,y-64,mint],[790,narrow?578:623,blue]]){
        for(const r of [3,10,17])ink+='<ellipse cx="'+u+'" cy="'+v+'" rx="'+r+'" ry="'+(r*innerWidth/innerHeight)+'" stroke="'+col+'" opacity="'+(r===17?.35:.85)+'" vector-effect="non-scaling-stroke"/>';
      }
      marks.innerHTML=ink
    }
    weave();sec.append(trace);addEventListener('resize',weave,{passive:true});
    let prev22='';
    const showTrace=(time,fade)=>{
      const lang=document.documentElement.lang==='en',idx=RM?0:Math.floor(time/6)%3;
      const key=idx+'-'+lang;
      if(prev22!==key){
        prev22=key;
        const rows=lang?[
         ['OMIYA · TREES','≈650 trees','Mostly zelkova'],['HIKAWA','2 km avenue','Torii I to III'],
         [['LIGHT','Leaves in wind','Shadows shift'],['RAIN','Paving joints','Where water goes'],['HISTORY','Distance stones','Count the chō']][idx]
        ]:[
         ['大宮　並木','約650本','ケヤキを中心に'],['氷川参道','南北 約2 km','一の鳥居から三の鳥居'],
         [['光　樹冠','風に動く葉','足元に揺れる影'],['水　地表','石畳の継ぎ目','雨はどこへ流れる？'],['時　道標','十八丁の道','距離を刻む丁石']][idx]
        ];
        [...trace.querySelectorAll('div')].forEach((d,i)=>{if(idx!==0&&i<2&&d.dataset.lang===String(lang))return;d.dataset.lang=lang;d.innerHTML='<small>'+rows[i][0]+'</small><span>'+rows[i][1]+'</span>'+rows[i][2]})
      }
      const opacity=String(Math.max(0,1-fade));if(trace.style.opacity!==opacity)trace.style.opacity=opacity
    };
    const side = () => SP() ? -1 : -1;
    function hand() { const s = side() < 0 ? 'right' : 'left', b = bone(s + 'IndexDistal') || bone(s + 'Hand'); P(b, tip); return tip; }
    let hasShown=false;

    const dot=new THREE.Vector3(),hit=document.createElement('button'),say=document.createElement('output');
    hit.type='button';hit.className='aoi18';say.className='voice18';say.setAttribute('aria-live','polite');
    const prompts=[['光が揺れた。どの枝が動いた？','Light shifted. Which branch moved?'],['雨は、石畳のどこへ流れる？','Where does rain run between the stones?'],['木陰の形は、夕方どう変わる？','How will this shade change by dusk?']];
    let until=-1,count=0,stop;
    hit.onclick=()=>{until=t+2.3;AV.express('smile',.85,2.1);say.textContent=prompts[count++%3][document.documentElement.dataset.lang==='en'?1:0];clearTimeout(stop);stop=setTimeout(()=>say.textContent='',4100);if(!RM)reveal()};
    sec.append(hit,say);
    const menu14=document.getElementById('tabDD');
    new MutationObserver(()=>{if(menu14.hidden)run()}).observe(menu14,{attributes:true,attributeFilter:['hidden']});
    function step(now) {
      raf = 0; if (!menu14.hidden || !vis || document.hidden || travelling?.()) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!Q.has('tafreeze')) t += dt; const a = AV.pos, d = Math.hypot(a.x - G.x, a.z - G.z);
      op = Math.min(1, op + dt / .7); const sy = Math.min(1, Math.max(0, (scrollY - H * .12) / (H * .5))); cv.style.opacity = (op * (1 - sy)).toFixed(3);
      if (stage === 0) { stage = 1; AV.walkTo({ x: G.x, z: G.z }); look.position.set(.5, 2.1, G.z + .4); AV.lookAt(look); }
      if (stage === 1) { look.position.lerp(q.copy(bp), .04); if (d < .12 || RM) { stage = 2; perch = t; AV.faceTo(SP() ? -.12 : -.2); AV.express('curious', .8, 2.6); } }
      if (stage >= 2) { const u = t - perch;                              // 着いてから：見上げる → 指先をさし出す → とまる
        if (u < .45) look.position.lerp(q.set(a.x - .5, 2.5, a.z + 1.1), .06);
        else if (stage === 2) { stage = 3;  AV.speak({ text: '', dur: 8, autoGesture: false, gesture: [{ t: .26, type: 'metaphoric', hand: side() < 0 ? 'right' : 'left', hold: 2.05, perch: 1 }] }); }
        else if (stage === 3) { look.position.lerp(hand(), .09); if (u > 1.26 && (bp.distanceTo(tip) < .03 || u > 2.08)) { stage = 4; perch = t;  bf.userData.state = 'rest'; AV.express('warm', .9, 1e9);  } }
        else if (stage === 4) { look.position.lerp(hand(), .1); if (u > 1.38) { stage = 5; bf.userData.state = null; AV.express('smile', .6, 3); } }
        else if (stage === 5) { if (t - M.on < 4 && M.on) look.position.lerp(q.set(M.x * 1.6, 1.55 - M.y * .8, .1), .05); else look.position.lerp(q.copy(bp), .03); } }
      if(t<until)look.position.lerp(cam.position,.17);
      const hp=dot.set(a.x,1.3,a.z).project(cam);
      const hh=G.f/Math.max(1,-a.z);
      hit.style.transform='translate('+((hp.x+1)*W*.5-hh*.225)+'px,'+((1-hp.y)*H*.5-hh*.36)+'px)';
      hit.style.width=hh*.45+'px';hit.style.height=hh*1.47+'px';
      hit.hidden=sy>.2;hit.setAttribute('aria-label',document.documentElement.dataset.lang==='en'?'Speak to Aoi':'碧に声をかける');
      /* 蝶 */
      if (stage === 4) { bp.copy(hand()); bp.y += .012; bf.position.copy(bp); bf.rotation.set(-.25, 2.4, 0); }
      else { const tw = stage === 3 ? q.copy(hand()) : q.set((stage < 2 ? .1 : a.x) + Math.sin(t * .7) * (stage===5?.09:(SP()?.42:.95)) - (stage === 5 ? (SP() ? .32 : .79) : 0), (stage===5?1.68:1.78) + (stage===5?.05:.2) * Math.sin(t * 1.3), (stage < 2 ? Math.min(a.z + 1.1, G.z + .5) : G.z + .35) + .3 * Math.cos(t * .9));
        const k = stage === 3 ? 2.6 : 1.5; bv.addScaledVector(tw.sub(bp), dt * k * 2.2).multiplyScalar(1 - Math.min(.9, dt * (stage === 3 ? 3.4 : 1.6))); bp.addScaledVector(bv, dt * 1.6); if (stage === 3 && t - perch > 1.1) bp.lerp(tip, Math.min(1, dt * 8));
        bf.position.copy(bp); bf.position.y += .018 * Math.sin(t * 21); const yaw = Math.atan2(-bv.x, -bv.z); bf.rotation.set(.18, yaw, -bv.x * .5); }
      if(stage===5){
        const perchPoint=dot.set(SP()?-.43:-.29,.13+.025*Math.sin(t*1.6),.5).unproject(cam);
        const f=(G.z+.28-cam.position.z)/(perchPoint.z-cam.position.z);
        perchPoint.sub(cam.position).multiplyScalar(f).add(cam.position);
        bp.lerp(perchPoint,Math.min(1,dt*9));bv.multiplyScalar(.06);
        bf.position.copy(bp);bf.rotation.set(-.45,.55+.22*Math.sin(t),.24);
      }
      bf.scale.setScalar(stage===4?.043:.063);bf.userData.animate && bf.userData.animate(t, true);
      if(!RM&&!hasShown&&t>.32&&img.naturalWidth){hasShown=true;reveal()}
      if(rip>=0){rip+=dt;wu.uTm.value=rip;layers.visible=rip<5.25;if(!layers.visible){rip=-1;wu.uTm.value=0}}
      showTrace(t,sy);
      if(stage===5&&rip<0&&next.style.visibility==='hidden'){clearTimeout(fallback);read()}
      sun.position.set(a.x - 2.6, 5.2, a.z - 4.2); sun.target.position.set(a.x, .7, a.z); dap.position.set(a.x - 1.3, 5.4, a.z + 2.2); dap.target.position.set(a.x, .8, a.z); can.position.x = .12 * Math.sin(t * .5); can.position.z = .08 * Math.sin(t * .37); key.position.set(a.x + 1.6, 2.4, a.z + 2.6); key.target.position.set(a.x, 1.2, a.z);
      relation9.material.opacity=RM?.18:rip>=0?.62:.48+.07*Math.sin(t*1.3);
      grid9.setDrawRange(0,RM?paths.length/3:2*Math.floor(paths.length/6*Math.min(1,.5+t/2.6)));
      AV.update(dt, cam); contact280(); R.clear(); if (layers.visible) R.render(SB, cam); R.render(S, cam);  window.__ta = { t, stage, rip, d, fr: (window.__ta ? window.__ta.fr : 0) + 1 };
      raf = requestAnimationFrame(step);
    }
    const run = () => { if (!raf && vis && !document.hidden) { last = 0; raf = requestAnimationFrame(step); } };
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if(!travelling?.())cv.style.visibility = vis ? '' : 'hidden'; run(); }).observe(sec); document.addEventListener('visibilitychange', run);
    window.__taFace = () => { const c = P(bone('head'), new THREE.Vector3()); c.y += .07; const h = c.clone(); h.y += .13; c.project(cam); h.project(cam); return [(c.x * .5 + .5) * W, (.5 - c.y * .5) * H, Math.abs(h.y - c.y) * H / 2]; };
    addEventListener("scroll",()=>{if(scrollY<=innerHeight*.5)run()},{passive:true});
    const travelling=null;
    run(); setTimeout(ground, 900);
  }
}

