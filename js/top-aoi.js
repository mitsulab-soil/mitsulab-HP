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
    const wu={kind27:{value:-1},time27:{value:0},uT:{value:tex},uM:{value:new THREE.Vector4(1,1,0,0)},uPx:{value:new THREE.Vector2()},uTm:{value:0}};
    const layers=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      uniforms:wu,transparent:true,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`precision highp float;
      varying vec2 v;uniform sampler2D uT;uniform vec2 uPx;uniform vec4 uM;uniform float uTm,kind27,time27;
      float gate(float t,float start,float end){return smoothstep(start,start+.78,t)*(1.-smoothstep(end-.86,end,t));}
      void main(){
        vec2 p=v*uM.xy+uM.zw;
        vec3 c=texture2D(uT,p).rgb;
        vec3 lum=vec3(.28,.61,.11);
        float y=dot(c,lum);
        float dx=dot(texture2D(uT,p+vec2(uPx.x,0.)).rgb,lum)-y;
        float dy=dot(texture2D(uT,p+vec2(0.,uPx.y)).rgb,lum)-y;

        if(kind27>-.5){
          vec3 scene27;
          if(kind27<.5){
            vec2 grid=p/(uPx*12.);
            vec2 tile=vec2(1.,1.73205),a=mod(grid,tile)-tile*.5,b=mod(grid+tile*.5,tile)-tile*.5;
            vec2 h=dot(a,a)<dot(b,b)?a:b;
            vec3 cell=texture2D(uT,p-h*uPx*10.).rgb;
            float rim=smoothstep(.418,.51,max(abs(h.x),dot(abs(h),vec2(.5,.866))));
            vec3 signal=vec3(cell.b*.47+cell.g*.22,cell.g*.97,cell.b*1.44);
            scene27=mix(signal,c,.26)+vec3(.65,.42,.03)*smoothstep(.035,.17,cell.g-cell.b)*(.8+.2*sin(time27*2.+p.y*20.))-rim*.07;
          }else{
            float wave=fract(length((p-.5)*vec2(uPx.y/uPx.x,1.))*2.5-time27*.61);
            float nearEcho=exp(-wave*6.);
            scene27=vec3(.035,.065,.102)+c*.16+vec3(.6,.92,1.)*(.17+1.65*nearEcho)*min(1.,length(vec2(dx,dy))*5.);
          }
          gl_FragColor=vec4(scene27,.97);return;
        }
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
        fragmentShader:`varying vec2 st;varying vec2 screen;uniform float uTm,kind27,time27;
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
    // One optical field: faceted foliage above, tactile microrelief below.
    // These are spatial interpretations, not measured UV or surface height.
    const mode24={value:0},phase24={value:0},field24={value:0};
    function optical24(ground,count){
      const geom=ground?new THREE.BoxGeometry(1,1,1):new THREE.OctahedronGeometry(1,0);
      const mat=new THREE.ShaderMaterial({
        transparent:true,depthWrite:false,
        uniforms:{mode:mode24,phase:phase24,field:field24,base:wu.uT,mapRect:wu.uM},
        defines:{PAVING:ground?1:0},
        vertexShader:`
          uniform float mode,phase,field;
          uniform sampler2D base;
          uniform vec4 mapRect;
          varying vec4 tint;
          void main(){
            vec3 hub=instanceMatrix[3].xyz;
            vec4 clip=projectionMatrix*modelViewMatrix*vec4(hub,1.);
            vec2 uvp=(clip.xy/clip.w*.5+.5)*mapRect.xy+mapRect.zw;
            vec3 sampleC=texture2D(base,uvp).rgb;
            float l=dot(sampleC,vec3(.27,.62,.11));
            vec3 n=normalize(mat3(instanceMatrix)*normal);
            float glint=max(0.,dot(n,normalize(vec3(-.6,.9,.32))));
            vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
            float pulse=.5+.5*sin(phase*1.32+hub.z*1.4+hub.x*2.);
            #if PAVING
              float shadow=.5+.5*sin(hub.x*6.+hub.z*.72+phase*.38);
              float flow=pow(max(0.,cos(phase*3.5+hub.z*2.8+sin(hub.x*6.))),8.);
              float pressure=mode<.5?pow(pulse,3.):mode<1.5?flow:shadow;
              pressure*=.5+.5*field;
              p.y+=(position.y+.5)*(.22*l+.12*pressure);
              vec3 c=mix(vec3(.10,.37,.48),vec3(.63,1.,.93),l+pressure*.5);
              if(mode<.5)c=mix(vec3(.5,.63,.38),vec3(1.,.95,.66),pressure);
              if(mode>1.5)c=mix(vec3(.21,.14,.23),vec3(1.,.58,.24),shadow);
              tint=vec4(c*(.44+.62*glint),(.08+.36*field+.19*pressure)*smoothstep(3.,6.,-hub.z)*(1.-smoothstep(.5,1.,abs(hub.x)/max(.1,10.*instanceMatrix[0].x/.88))));
            #else
              p.x+=.052*pulse;p.y+=.13*sin(phase*.76+hub.x*.87+hub.z*.47);p.z+=.19*cos(phase*.58+hub.y);
              p.y+=.033*sin(phase+hub.x)+.08*field;
              vec3 c=mix(vec3(.18,.58,.64),vec3(.64,1.,.84),pulse);
              c=mix(c,mix(vec3(.43,.33,.96),vec3(1.,.79,.33),pulse),field);
              if(mode>1.5)c=vec3(1.,.58,.25);tint=vec4(mix(c,vec3(1.),pow(glint,6.))*(.58+.56*glint),(.24+.37*glint+.2*field)*(.82+.18*l));
            #endif
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          }`,
        fragmentShader:'varying vec4 tint;void main(){gl_FragColor=tint;}'
      });
      const obj=new THREE.InstancedMesh(geom,mat,count);
      obj.frustumCulled=false;obj.renderOrder=-5;S.add(obj);return obj
    }
    const facets24=optical24(false,1728),relief24=optical24(true,1600);
    function register18(sp){
      let seed=8424,k=0;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      const tmp=new THREE.Object3D();
      const put=obj=>{tmp.updateMatrix();obj.setMatrixAt(k++,tmp.matrix)};
      const ratio=W/H;
      for(let row=0;row<6;row++){
        const depth=5+row*2.7,sideWidth=depth*ratio*(sp?.34:.30);
        for(const sign of [-1,1]){
          for(let i=0;i<144;i++){
            const arm=i%9,u=Math.sqrt(rand()),az=arm*2.4+row;
            const r=(.52+.5*rand())*u;
            const x=sideWidth*(1+.65*r*Math.sin(az))+.13*(rand()-.5);
            tmp.position.set(x*sign,1.68+u*(.3+.29*depth)*(.65+.45*Math.cos(az))+.25*rand(),-depth+r*Math.cos(az)*1.8);
            tmp.rotation.set(rand()*.9,az,sign*(.25+rand()*1.25));
            const scale=(.018+.079*rand())*(sp?.6:1)*(1+row*.15);
            tmp.scale.set(scale*.61,scale*2.6,scale*.47);put(facets24)
          }
        }
      }
      k=0;tmp.rotation.set(0,0,0);
      const step=sp?.088:.18;
      for(let j=0;j<80;j++)for(let i=-10;i<10;i++){
        const x=(i+.5)*step,z=-3.1-j*.205;
        if(rand()<.11)continue;
        tmp.position.set(x,-.015,z);tmp.scale.set(step*.88,.03,.18);put(relief24)
      }
      relief24.count=k;
      for(const obj of [relief24,facets24])obj.instanceMatrix.needsUpdate=true;
    }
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

    // Artistic approximations. No UV or acoustic measurements.
    let species=-1;
    const foam=new THREE.SphereGeometry(1,40,28);
    const portals=[K.makeBee(),K.makeBat()].map((animal,i)=>{
      const shell=new THREE.Mesh(foam,new THREE.ShaderMaterial({
        transparent:true,depthWrite:false,uniforms:{clock27:{value:0},sel:{value:0}},
        vertexShader:`uniform float clock27;varying vec3 n;varying vec3 view27;
        void main(){
          vec3 p=position;float t=clock27;
          p*=1.+.056*sin(p.y*3.8+t)*cos(p.x*2.9-t*.68)+.027*sin(p.z*5.+p.x*4.+t*1.1);
          p.xy+=.032*vec2(sin(t+p.y*3.),cos(p.x*3.-t));
          vec4 eye=modelViewMatrix*vec4(p,1.);
          n=normalMatrix*normal;view27=-eye.xyz;gl_Position=projectionMatrix*eye;
        }`,
        fragmentShader:`uniform float clock27,sel;varying vec3 n;varying vec3 view27;
        void main(){
          vec3 m=normalize(n);float f=1.-max(0.,dot(m,normalize(view27)));
          float band=sin(12.*m.y+5.*m.x+clock27+f*14.);
          vec3 film=.78+.21*cos(vec3(0.,2.,4.)+band*2.+f*8.+clock27*.34);
          float gleam=pow(max(0.,dot(m,normalize(vec3(-.46,.65,.56)))),33.);
          gl_FragColor=vec4(film+gleam*.55,.09+.87*pow(f,1.85)+.62*gleam+.07*band*band+sel*.12);
        }`
      }));
      const pod=new THREE.Group();S.add(pod);pod.add(shell);
      const box=new THREE.Box3().setFromObject(animal),unit=new THREE.Group();
      animal.position.sub(box.getCenter(new THREE.Vector3()));unit.add(animal);pod.add(unit);
      unit.scale.setScalar(1.58/Math.max(.0001,...box.getSize(new THREE.Vector3()).toArray()));
      const button=document.createElement('button');button.type='button';
      button.style.cssText='position:absolute;pointer-events:auto;cursor:pointer;z-index:9;background:none;border:0;border-radius:50%;padding:0;box-shadow:none;left:0;top:0';
      button.setAttribute('aria-label',i?'コウモリの反響を体験・戻る':'ミツバチの複眼を体験・戻る');
      button.dataset.portal27=i;
      button.onclick=()=>{species=species===i?-1:i;rip=-1;wu.uTm.value=0;sec.dataset.world27=['bee','bat'][species]||'human'};
      sec.append(button);
      return time=>{
        const r=Math.min(W*.117,H*.101),x=W*(i?.824:.176),y=H*(i?.62:.46)+r*.14*Math.cos(time+i);
        const depth=1.25,scale=depth*r/G.f;
        const pos=pod.position.set(x/W*2-1,1-y/H*2,.5).unproject(cam);
        pos.sub(cam.position).multiplyScalar(-depth/pos.z).add(cam.position);
        pod.scale.setScalar(scale);
        unit.rotation.set(.33+.12*Math.cos(time),i?.38*Math.sin(time):1.15+.38*Math.sin(time),.13*Math.sin(time*2));
        animal.userData.animate?.(time,true);
        shell.material.uniforms.clock27.value=time+i*3;
        shell.material.uniforms.sel.value=species===i?1:0;
        button.setAttribute('aria-pressed',String(species===i));
        button.style.width=button.style.height=2*r+'px';
        button.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)';
      }
    });
    if(img.naturalWidth)ground();
    function showTrace(time,fade){
      mode24.value=species===1?2:0;
      portals.forEach(fn=>fn(RM?0:time));
      wu.time27.value=RM?1:time;wu.kind27.value=species;
      layers.visible=img.naturalWidth>0&&(species>=0||rip>=0);
    }
    const side = () => SP() ? -1 : -1;
    function hand() { const s = side() < 0 ? 'right' : 'left', b = bone(s + 'IndexDistal') || bone(s + 'Hand'); P(b, tip); return tip; }
    let hasShown=false;

    const dot=new THREE.Vector3(),hit=document.createElement('button'),say=document.createElement('output');
    hit.type='button';hit.className='aoi18';say.className='voice18';say.setAttribute('aria-live','polite');
    const prompts=[['光が揺れた。どの枝が動いた？','Light shifted. Which branch moved?'],['羽ばたきは、どこに響く？','Where does the wingbeat echo?'],['木陰の形は、夕方どう変わる？','How will this shade change by dusk?']];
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
      phase24.value=RM?0:t;
      field24.value=rip<0?0:Math.sin(Math.PI*rip/5.25);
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

