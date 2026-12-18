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
  sec.append(next);
  const label=sec.querySelector('.ta-t');
  const reflow=()=>{verse.style.top=(label?label.offsetTop+label.offsetHeight:innerHeight*.27)+'px'};
  reflow();if(label&&window.ResizeObserver)new ResizeObserver(reflow).observe(label);
  addEventListener('resize',reflow,{passive:true});
  const expose=(node,on)=>{node.style.visibility=on?'visible':'hidden';node.style.opacity=on?'1':'0';if(!RM)node.style.transition='opacity .65s ease'};
  title();expose(next,false);
  const dock17=document.createElement('div'),opt17=document.createElement('div');
  let active17=-1;
  const isEN=()=>document.documentElement.lang==='en';
  const modes17=[
    ['see','メガネ','いきものメガネ','蝶の翅と葉の明暗を見比べる。蝶が捉えうる紫外線を想像するための配色。','Vision','Compare wing and leaf contrast. The colours suggest ultraviolet sensitivity.','saturate(.55) hue-rotate(56deg) contrast(1.24)'],
    ['listen','ヘッドホン','ききみみヘッドホン','枝からの反響は早く、遠い鳥居からは遅い。コウモリが音で探る距離を、弧の間隔に置き換える。','Echo','An echo returns sooner from a branch than from the distant gate. The arcs suggest distance.','saturate(.25) brightness(.72)'],
    ['clock','ダイヤル','ときのダイヤル','参道を横切る木陰を、朝から夕方までひと息にたどる。葉が落ちたあとの光の道はどう変わるだろう。','Time','Follow the moving shade. How would the path of light change after the leaves fall?','sepia(.42) brightness(1.09)'],
    ['record','ランタン','じかんランタン','石畳の下に、落ち葉が積もる表土と、その下の土を重ねる。雨はどこから根に届くだろう。','Layers','Look beneath the paving. Where can rain reach the roots through the layers of soil?','sepia(.55) contrast(1.12)'],
    ['words','ぼうし','なりきりぼうし','庭師なら枝先と道の空き具合を、虫の研究者なら葉裏と蝶の行き先を追う。視線の二つの道筋を重ねる。','Roles','Trace the canopy clearance as a gardener and the path of a butterfly as an insect researcher.','brightness(.86)'],
    ['feel','グローブ','さわれるグローブ','左の幹に走る縦の割れ目と、足元の石の継ぎ目。指でなぞったときの抵抗を、線の密度で見比べる。','Touch','Compare the vertical furrows of bark with the paving joints. Denser lines suggest texture.','grayscale(.55) contrast(1.35)']
  ];
  dock17.className='field17';dock17.hidden=true;
  dock17.innerHTML='<button type="button" class="start17" aria-expanded="false"></button><div class="read17" hidden><span></span><div aria-live="polite"></div><a href="#s8Stage"></a><button type="button"></button></div><div class="rack17" hidden></div>';
  const [start17,story17,rack17]=dock17.children;
  opt17.className='optic17';opt17.setAttribute('aria-hidden','true');
  stick.append(opt17);sec.append(dock17);
  const draw17=i=>{
    let s='',x=SP()?58:139;
    const line=(d,c='#f2d28a',w=1.3)=>s+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" vector-effect="non-scaling-stroke"/>';
    if(i===0)for(let j=0;j<12;j++){
      const a=495+j*27,b=405-j*10+18*Math.sin(j);
      line('M'+a+' '+b+'q-8 -26 38 -39 q3 27 -38 39 l26 -27 m-13 14 l-2 -11 m2 11 14 -2','#ffdf9b',.95);
    }
    if(i===1)for(let j=0;j<9;j++){let r=30+j*j*6;line('M'+(840-r)+' 340 q0 '+r+' '+r+' '+r,'#acf7fc',1)}
    if(i===2)for(let j=0;j<7;j++)line('M'+x+' 565 L'+(110+j*146)+' 880','#ffdda0',1+j*.4);
    if(i===3)for(let j=0;j<8;j++)line('M0 '+(610+j*28)+'q180 -34 390 0t610 -5',j<3?'#ffe6a4':'#dea376',1+j*.36);
    if(i===4){line('M'+x+' 540 Q'+x+' 280 290 330 T790 296 L874 536');line('M65 324 C86 465 435 312 294 451 S620 534 810 398','#99f6e2',2)}
    if(i===5)for(let j=0;j<14;j++){line('M'+(x+j*3-21)+' 532l-8 -45 9 -38 -6 -36 7 -54','#ffe3b8',.85);line('M80 '+(598+j*j*2)+'l810 0','#ccebe7',.8)}
    opt17.innerHTML=i<0?'':'<svg viewBox="0 0 1000 1000" fill="none" preserveAspectRatio="none">'+s+'</svg>';
    if(i===2&&!RM)opt17.firstChild?.animate([{opacity:.2,transform:'skewX(-10deg)'},{opacity:1,transform:'skewX(0deg)'}],{duration:2100});
  };
  let filter17;
  function choose17(i){
    const en=isEN(),m=modes17[i];
    if(active17<0)filter17=img.style.filter;
    active17=i;story17.hidden=!m;
    if(m){
      story17.children[0].textContent=en?'Hikawa · '+m[4]+' / illustration':'氷川参道　／　'+m[2]+'（模式）';
      story17.children[1].textContent=en?m[5]:m[3];
      story17.children[2].textContent=en?'Wear it with Aoi ↗':'碧と装着する ↗';
      story17.children[3].textContent=en?'Close':'閉じる';
    }
    img.style.filter=m?m[6]:filter17||'';
    draw17(i);
    [...rack17.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  const init17=()=>{start17.textContent=isEN()?'Try six tools on the Hikawa path  ＋':'氷川参道で六つの道具を試す  ＋'};
  init17();
  modes17.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=m[1];b.onclick=()=>choose17(i);b.style.left=(i<3?'14%':'86%');b.style.top=(38+(i%3)*15)+'%';rack17.append(b)});
  start17.onclick=()=>{start17.hidden=true;rack17.hidden=false;[...rack17.children].forEach((b,i)=>b.textContent=modes17[i][isEN()?4:1]);choose17(0);rack17.firstChild.focus({preventScroll:true})};
  function close17(){choose17(-1);rack17.hidden=true;start17.hidden=false;init17()}
  story17.children[3].onclick=()=>{close17();start17.focus({preventScroll:true})};
  dock17.onkeydown=e=>{if(e.key==='Escape'){close17();start17.focus({preventScroll:true})}};
  story17.children[2].onclick=async e=>{
    const id=modes17[active17]?.[0],stage=document.getElementById('s8Stage');if(!stage)return;
    e.preventDefault();close17();stage.scrollIntoView({behavior:'instant',block:'center'});
    await window.ensureTools9?.();const b=stage.querySelector('.ts-fl[data-id="'+id+'"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()
  };
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&active17>=0)close17()}).observe(sec);
  const read=()=>{title();expose(next,true);dock17.hidden=false;init17()};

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
      for(const depth of [z,Z]){const f=Math.min(1,13/Math.abs(depth));hues.push(rgb.r*f,rgb.g*f,rgb.b*f)}
    }
    for(let j=0;j<10;j++){
      for(const side of [-1,1]){
        const z=-6-j*2.9, x=side*(2.1+.18*Math.sin(j*3.4));
        for(let k=0;k<4;k++){
          const u=side*(.46+k*.48);
          trace9(u,.012,z,u,.012,z-2.9,0x8bc8bc);
          trace9(u-.08,.01,z,u+.08,.01,z,0xd3be89);
        }
        function fork9(ax,ay,az,len,ang,depth,root){
          const bx=ax+len*Math.sin(ang),by=ay+len*Math.cos(ang)*(root?.06:1),bz=az+len*Math.sin(j+depth*1.3+ang);
          trace9(ax,ay,az,bx,by,bz,root?0xf1cc8b:0xb8ebce);
          if(depth){fork9(bx,by,bz,len*.69,ang+.49,depth-1,root);fork9(bx,by,bz,len*.74,ang-.43,depth-1,root)}
        }
        fork9(x,0,z,1.95,side*.08,4,false);
        fork9(x,0,z,.74,-side*1.45,3,true);
      }
    }
    const grid9=new THREE.BufferGeometry();
    grid9.setAttribute('position',new THREE.Float32BufferAttribute(paths,3));
    grid9.setAttribute('color',new THREE.Float32BufferAttribute(hues,3));
    const relation9=new THREE.LineSegments(grid9,new THREE.LineBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,opacity:0}));
    relation9.renderOrder=-5; S.add(relation9);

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
      cam.fov = 2 * Math.atan(H / 2 / f) * 180 / Math.PI; cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - hx, H / 2 - hy, W, H); cam.updateProjectionMatrix();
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
    trace.className='trailLight';trace.setAttribute('aria-hidden','true');
    const en=document.documentElement.lang==='en';
    trace.innerHTML='<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none"><g stroke="#ffe2a4"></g><g stroke="#c8f7eb"></g><g stroke="#9fe7e6"></g></svg>'+ (en?['Canopy','Passage of time','Underfoot']:['氷川参道　欅の枝葉と光','木陰の長さと太陽の高さ','石畳の継ぎ目と雨の道']).map(x=>'<span class="sig">'+x+'</span>').join('');
    const branches=[...trace.querySelectorAll('g')],words=[...trace.querySelectorAll('.sig')];
    const addTrace=(i,d,opacity,width=1)=>{
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);path.setAttribute('stroke-opacity',opacity);path.setAttribute('stroke-width',width);
      path.setAttribute('vector-effect','non-scaling-stroke');branches[i].append(path)
    };
    function weave(){
      branches.forEach(g=>g.replaceChildren());
      // Locate the first trunk in the two existing poster crops. Use the same vanishing point as fit().
      const x=SP()?54:139,base=SP()?516:610,y=SP()?392:350;
      addTrace(0,'M'+x+' '+base+' Q'+(x+8)+' '+(base-90)+' '+x+' '+y+' L'+(x+105)+' '+(y-110)+' l48 -14',.76);
      for(let j=0;j<7;j++){
        const a=x+15*j,b=y-j*15;
        addTrace(0,'M'+a+' '+b+' l'+(24+j*7)+' -4 20 -18 m-20 18 35 8',.66-j*.045,.85)
      }
      const rx=SP()?958:727;
      for(let j=0;j<5;j++){
        addTrace(1,'M'+rx+' '+(SP()?515:545)+' Q'+(rx-54-j*43)+' 606 '+(rx-135-j*104)+' '+(610+j*53),.57-j*.075,j===0?1.4:.7)
      }
      const hx=500,hy=515;
      for(let k=-5;k<=5;k++){
        let a=k*150;
        addTrace(2,'M'+(hx+a*.12)+' '+(hy+60)+' L'+(hx+a)+' 1010',.28,.7)
      }
      for(let j=0;j<10;j++){
        const z=1/(12-j),r=1550*z,Y=hy+1050*z;
        addTrace(2,'M'+(hx-r)+' '+Y+' l'+r*2+' 0',.25,.72)
      }
      addTrace(2,'M90 735 L185 698 L260 698 L335 642',.83,1.12)
    }
    weave();cv.before(trace);addEventListener('resize',weave,{passive:true});
    const showTrace=t=>{
      trace.style.opacity=t<0?'0':'1';
      if(t<0)return;
      for(let i=0;i<3;i++){
        const a=Math.max(0,Math.min(1,(t-.18-.78*i)*2.15,(4.55+.32*i-t)*1.8));
        branches[i].style.opacity=a;
        words[i].style.opacity=Math.min(1,a*1.2)
      }
    };
    const side = () => SP() ? -1 : -1;
    function hand() { const s = side() < 0 ? 'right' : 'left', b = bone(s + 'IndexDistal') || bone(s + 'Hand'); P(b, tip); return tip; }
    let hasShown=false;
    const pt = new THREE.Vector3();
    // Reuse the hero GL context. Render the six models only during reveal or focus changes.
    const tray=new THREE.Scene(),orth=new THREE.OrthographicCamera(0,1,1,0,.01,1600);
    orth.position.z=600;
    tray.add(new THREE.HemisphereLight(0xe8f4ff,0x8a7a66,.7));
    for(const [x,y,z,col,p] of [[-3,5,3,0xffe9c7,2.6],[3,2,-2,0xcfe9ff,2.4],[1,1,4,0xe6f4ff,.9]]){
      const l=new THREE.DirectionalLight(col,p);l.position.set(x,y,z);tray.add(l)
    }
    let target,plane,opened=0,trayDirty=true,building=false,lastTray=-1;
    const still=new THREE.Scene(),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,2);
    flat.position.z=1;
    const models=[],faces=['glasses','phones','dial','lantern','hat','glove'];
    const scheduled=fn=>requestAnimationFrame(()=>setTimeout(fn,0));
    function preloadTray(){
      if(building||models.length===6)return;
      building=true;
      import('./tool-shapes.js?v=d3172e087d').then(({makeTool,toolEnv})=>{
        const ev=toolEnv(R);
        const mats=new Map();
        function one(){
          if(!vis||document.hidden){building=false;return}
          const i=models.length,m=makeTool(faces[i]),g=new THREE.Group();
          m.traverse(o=>{if(!o.isMesh)return;
            o.castShadow=o.receiveShadow=false;
            const simple=a=>{
              if(!a?.isMeshStandardMaterial)return a;
              if(!mats.has(a))mats.set(a,new THREE.MeshStandardMaterial({map:a.map,color:a.color,roughness:Math.max(.16,a.roughness),metalness:a.metalness,emissive:a.emissiveMap?0xffffff:0x000000,emissiveMap:a.emissiveMap,emissiveIntensity:1.25,envMap:ev,envMapIntensity:1.7,transparent:a.transparent,opacity:a.opacity,side:a.side,vertexColors:a.vertexColors,normalMap:a.normalMap}));
              return mats.get(a)
            };o.material=Array.isArray(o.material)?o.material.map(simple):simple(o.material)
          });
          const box=new THREE.Box3().setFromObject(m);
          m.position.sub(box.getCenter(new THREE.Vector3()));
          g.add(m);g.userData.d=Math.max(...box.getSize(new THREE.Vector3()).toArray());
          models.push(g);tray.add(g);trayDirty=true;
          if(models.length<6)scheduled(one);else building=false
        }
        scheduled(one)
      }).catch(()=>{building=false})
    }
    const dot=new THREE.Vector3();
    function orbit(now){
      if(rack17.hidden){opened=0;
        if(stage>=4&&models.length===6&&!tray.userData.prepped){
          tray.userData.prepped=true;
          const tmp=new THREE.WebGLRenderTarget(8,8);
          orth.right=W;orth.top=H;orth.updateProjectionMatrix();
          for(const g of models){g.position.set(W/2,H/2,0);g.scale.setScalar(50/g.userData.d)}
          R.setRenderTarget(tmp);R.clear();R.render(tray,orth);R.setRenderTarget(null);tmp.dispose()
        }
        return}
      if(!opened){opened=now;tray.userData.done=false;preloadTray();trayDirty=true}
      const p=RM?1:Math.min(1,(now-opened)/620);
      const scale18=Math.min(1,Math.sqrt(1200000/(W*H))),tw18=Math.round(W*scale18),th18=Math.round(H*scale18);if(!target||target.width!==tw18||target.height!==th18){
        target?.dispose();target=new THREE.WebGLRenderTarget(tw18,th18,{samples:4});
        if(!plane){plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,map:target.texture}));still.add(plane)}
        plane.material.map=target.texture;
        orth.right=W;orth.top=H;orth.updateProjectionMatrix();trayDirty=true
      }
      if(trayDirty||p<1||lastTray!==active17||!tray.userData.done){
        const small=W<761,wide=H<540;
        const cx=W*.5,cy=H*.51;
        for(const [i,g] of models.entries()){
          const side=i<3?-1:1,row=i%3;
          const size=Math.min(small?W*.195:W*.14,H*.121)*[1.06,1.12,.88,1.14,1.16,1.04][i];
          const x=cx+side*(wide?W*.39:Math.min(W*(small?.352:.315),415)+[0,small?6:26,0][row]);
          const y=H*(wide?.30+row*.213:(small?.38:.365)+row*.155);
          const a=Math.max(0,Math.min(1,p*1.42-i*.08)),ease=1-(1-a)**3;
          g.position.set(cx+(x-cx)*ease,H-(cy+(y-cy)*ease),0);
          g.rotation.set(.30+(i===2?-.48:0),side*(-.36+(1-ease)*1.5),side*.07);
          g.scale.setScalar(Math.max(.0001,ease*size*(i===active17?1.06:1)/g.userData.d));
          const b=rack17.children[i];b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--rad18',size*.50+'px');
          b.style.opacity=String(ease);
        }
        R.setRenderTarget(target);R.clear();R.render(tray,orth);R.setRenderTarget(null);
        trayDirty=false;tray.userData.done=p===1;lastTray=active17
      }
      R.render(still,flat)
    }
    addEventListener('resize',()=>trayDirty=true,{passive:true});

    const menu14=document.getElementById('tabDD');
    new MutationObserver(()=>{if(menu14.hidden)run()}).observe(menu14,{attributes:true,attributeFilter:['hidden']});
    function step(now) {
      raf = 0; if (!menu14.hidden || !vis || document.hidden || travelling?.()) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!Q.has('tafreeze')) t += dt; const a = AV.pos, d = Math.hypot(a.x - G.x, a.z - G.z);
      op = Math.min(1, op + dt / .7); const sy = Math.min(1, Math.max(0, (scrollY - H * .12) / (H * .5))); cv.style.opacity = (op * (1 - sy)).toFixed(3);
      if (stage === 0) { stage = 1; AV.walkTo({ x: G.x, z: G.z }); look.position.set(.5, 2.1, G.z + .4); AV.lookAt(look); }
      if (stage === 1) { look.position.lerp(q.copy(bp), .04); if (d < .12 || RM) { stage = 2; perch = t; AV.faceTo(SP() ? -.12 : -.2); AV.express('curious', .8, 2.6); } }
      if (stage >= 2) { const u = t - perch;                              // 着いてから：見上げる → 指先をさし出す → とまる
        if (u < .45) look.position.lerp(q.set(a.x - .5, 2.5, a.z + 1.1), .06);
        else if (stage === 2) { stage = 3; preloadTray(); AV.speak({ text: '', dur: 8, autoGesture: false, gesture: [{ t: .26, type: 'metaphoric', hand: side() < 0 ? 'right' : 'left', hold: 2.05, perch: 1 }] }); }
        else if (stage === 3) { look.position.lerp(hand(), .09); if (u > 1.26 && (bp.distanceTo(tip) < .03 || u > 2.08)) { stage = 4; perch = t; dock17.hidden=false; bf.userData.state = 'rest'; AV.express('warm', .9, 1e9);  } }
        else if (stage === 4) { look.position.lerp(hand(), .1); if (u > 1.38) { stage = 5; bf.userData.state = null; AV.express('smile', .6, 3); } }
        else if (stage === 5) { if (t - M.on < 4 && M.on) look.position.lerp(q.set(M.x * 1.6, 1.55 - M.y * .8, .1), .05); else look.position.lerp(q.copy(bp), .03); } }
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
      showTrace(active17>=0?-1:rip);
      if(stage===5&&rip<0&&next.style.visibility==='hidden'){clearTimeout(fallback);read()}
      sun.position.set(a.x - 2.6, 5.2, a.z - 4.2); sun.target.position.set(a.x, .7, a.z); dap.position.set(a.x - 1.3, 5.4, a.z + 2.2); dap.target.position.set(a.x, .8, a.z); can.position.x = .12 * Math.sin(t * .5); can.position.z = .08 * Math.sin(t * .37); key.position.set(a.x + 1.6, 2.4, a.z + 2.6); key.target.position.set(a.x, 1.2, a.z);
      relation9.material.opacity=RM?.18:active17>=0?.07:rip>=0?.46:.32+.07*Math.sin(t*1.3);
      grid9.setDrawRange(0,RM?paths.length/3:2*Math.floor(paths.length/6*Math.min(1,.5+t/2.6)));
      AV.update(dt, cam); contact280(); R.clear(); if (layers.visible) R.render(SB, cam); R.render(S, cam); orbit(now); window.__ta = { t, stage, rip, d, fr: (window.__ta ? window.__ta.fr : 0) + 1 };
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

