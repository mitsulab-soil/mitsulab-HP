// Kawagoe: retain the existing building geometry, maps, baked cavity and changing daylight.
(()=>{
 const seen=new WeakSet()
 const wood=/^kura-(wood|cedar|bwood|koshi|nokiura)-ao/
 const wall=/^kura-(shikkui|plasterg?)-ao/
 const roof=/^kura-(tile|hon)-ao/
 function dress(m){
  if(!m||seen.has(m))return
  seen.add(m)
  const key=m.customProgramCacheKey()
  if(key.includes("|street-grid4")||key.includes("|street-finish2")||key.includes("|street-filter3"))return
  const dark=key.startsWith('kura-shikkui-')
  if(!wood.test(key)&&!wall.test(key)&&!roof.test(key))return
  const inherited=m.onBeforeCompile
  if(dark){m.clearcoatRoughness=.19;m.roughness=.34;m.envMapIntensity*=.74;m.normalScale?.set(.46,.46)}
  if(wood.test(key)){m.roughness=.79;m.color.multiply(new window.__qw.THREE.Color(1.13,1.09,1.04))}
  const detail=wood.test(key)?`
    float endgrain=kP.x+kP.z;
    float phaseK=105.*endgrain+sin(8.*kP.y+9.*endgrain)*.72;
    float grain=sin(phaseK)*(1.-smoothstep(.24,.50,fwidth(phaseK)*.15915494));
    diffuseColor.rgb*=vec3(1.03,1.,.97)*(1.+.082*grain*(1.-smoothstep(6.,17.,distanceK)));
   `:roof.test(key)?`
    float tileK=(abs(kP.z)+kP.y*.30)*3.70;
    float lip=fract(tileK);
    float ridge=fract(kP.x*3.3333);
    float fired=(.88+.15*smoothstep(.02,.39,lip)+.12*smoothstep(.76,.99,lip));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.93,1.04)*mix(fired,1.01425,smoothstep(.06,.40,fwidth(tileK)))*mix(.85+.19*smoothstep(.0,.36,min(ridge,1.-ridge)),.9716,smoothstep(.08,.41,fwidth(kP.x)*3.3333)),nearK*smoothstep(.25,.72,vAoN.y));
   `:`
    float wy=kP.y,wx=kP.x+kP.z;
    float waxK=wx*5.1+wy*2.1,wayK=wy*5.32-.64*wx;
    float flake=sin(waxK)*sin(wayK)*(1.-smoothstep(.24,.50,(fwidth(waxK)+fwidth(wayK))*.15915494));
    diffuseColor.rgb*=1.+.075*flake*nearK;
   `
  m.onBeforeCompile=function(sh,r){
   inherited.call(this,sh,r)
   if(!sh.fragmentShader.includes('varying vec3 vAoP;'))return
   if(key.startsWith('kura-koshi-'))sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`
#ifdef USE_NORMALMAP
 vec3 omLatticeBase=normal;
 float omLatticeSpan=fwidth(vNormalMapUv.x)*10.;
#endif
#include <normal_fragment_maps>
#ifdef USE_NORMALMAP
 normal=normalize(mix(normal,omLatticeBase,smoothstep(.23,.5,omLatticeSpan)));
#endif
`);
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   {
    vec3 kP=vAoP;
    float distanceK=length(vViewPosition);
    float nearK=1.-smoothstep(14.,45.,distanceK);
    ${detail}
   }`).replace('#include <opaque_fragment>',`
    {
     float hK=vAoP.y;
     float sideK=1.-smoothstep(.17,.66,abs(vAoN.y));
     float eaveK=(smoothstep(1.45,3.38,hK)*(1.-smoothstep(3.38,3.68,hK))+
                  smoothstep(4.92,6.54,hK)*(1.-smoothstep(6.54,6.75,hK)));
     float contactK=(1.-smoothstep(.02,.58,hK))*.38;
     // A gable receives shade from a sloping verge, not the horizontal canopy.
     float facingK=smoothstep(.68,.97,abs(vAoN.z));
     float gableK=6.28+max(0.,4.1-abs(vAoP.z))*.38;
     float vergeK=smoothstep(gableK-.88,gableK,hK)*(1.-smoothstep(gableK,gableK+.32,hK));
     float shadeK=.42*mix(vergeK,eaveK,facingK)*sideK+contactK;
     outgoingLight*=mix(vec3(1.),vec3(.04,.11,.23),shadeK);
     ${wood.test(key)?`
     // Warm pavement bounce on shadowed timber near the first overhang.
     float omFalloff=smoothstep(2.47,2.88,hK)*(1.-smoothstep(3.42,3.61,hK));
     float omDark=1.-smoothstep(.011,.048,dot(outgoingLight,vec3(.2126,.7152,.0722)));
     float omFront=1.-smoothstep(13.,38.,length(vViewPosition));
     float omUnder=1.-smoothstep(-.92,-.09,vAoN.y);
     float omDepth=smoothstep(2.3,4.35,abs(vAoP.z));
     float omBounce=.89+.15*omDepth+.18*omUnder;
     outgoingLight+=outgoingLight*vec3(.53,.47,.4)*omDark*omFalloff*omFront*omBounce;
     ` : ''}
     ${dark?'outgoingLight*=vec3(.8,.84,.9);':''}
    }
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>key+'|street-grid4'+'|eave-angle'
  m.needsUpdate=true
 }
 let start=performance.now()
 function apply(){
   const list=window.__qw?.KURA?.meshes
   if(list?.some(o=>o.material?.customProgramCacheKey?.().startsWith('kura-'))){list.forEach(o=>dress(o.material));return}
   if(performance.now()-start<60000)setTimeout(apply,80)
 }
 apply()
})()

/* 川越・時の鐘専用。モデルの瓦を保ち、銅の質感は鐘の青銅だけに限定。 */
;(()=>{
 const t0=performance.now()
 function finish(){
  const tower=window.__qw?.KURA?.tower
  if(!tower){if(performance.now()-t0<60000)setTimeout(finish,100);return}
  if(tower.userData.bellDone)return
  if(tower.children.some(o=>o.material?.map&&!o.material.map.image)&&performance.now()-t0<30000){setTimeout(finish,100);return}
  if(!tower.children.length)return
  const found=[]
  for(const mesh of tower.children){
   const src=mesh.material,tex=src?.map?.image?.src||''
   const kind=mesh===window.__qw.KURA.bell?'bronze':/(?:^|\/)bplank_c\.webp(?:[?#]|$)/.test(tex)?'board':/(?:^|\/)cedar_c\.webp(?:[?#]|$)/.test(tex)?'beam':''
   if(!kind)continue
   const m=src.clone(),inherit=src.onBeforeCompile,key=src.customProgramCacheKey()
   found.push(kind)
   m.onBeforeCompile=function(s,r){
    inherit.call(this,s,r)
    if(s.vertexShader.includes("varying vec3 bellP;")||!s.vertexShader.includes("#include <begin_vertex>")||!s.fragmentShader.includes("#include <roughnessmap_fragment>"))return
    s.vertexShader='varying float towerFade; varying vec3 bellP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbellP=position; towerFade=1.-smoothstep(18.,42.,length(modelViewMatrix[3].xyz));')
    s.fragmentShader='varying float towerFade; varying vec3 bellP;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    if(towerFade>0.) {
      float yB=bellP.y;
      float azB=bellP.x+bellP.z;
      float fadeB=towerFade;
      ${kind==='board'?`
      float deckB=(yB<6.9 ? .55 : 6.9);
      float fB=(yB-deckB)/.24;
      float jointB=fract(fB);
      // Smoothly approach the integrated plank luminance when the board spacing shrinks.
      float plankSpanB=fwidth(fB);
      float plankB=1.-smoothstep(.12,.42,plankSpanB);
      float litB=mix(.924925,1.-.33*smoothstep(.56,.985,jointB),plankB);
      float bandB=sin(13.77*floor(fB))*plankB;
      float grainB=sin(89.*yB+sin(2.8*azB+fB*.17));
      float occlusionB=smoothstep(4.7,6.25,yB)*(1.-smoothstep(6.25,6.9,yB))+smoothstep(9.,10.46,yB)*(1.-smoothstep(10.46,11.1,yB));
      float valueB=litB*(1.+.125*bandB+.085*grainB*(1.-smoothstep(.45,1.8,fwidth(yB)*89.)))*(1.-.49*occlusionB);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.53,1.38,1.25)*valueB,fadeB);
      roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor+.08+.05*bandB,.4,1.),fadeB);
      `:kind==='beam'?`
      float knotB=sin(azB*82.+.45*sin(yB*7.));
      float edgeB=1.-smoothstep(.02,.12,abs(yB-11.1));
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.56,1.31,1.10)*(1.+.08*knotB*(1.-smoothstep(.45,1.8,fwidth(azB)*82.))-.25*edgeB),fadeB);
      `:`
      float rimB=1.-smoothstep(.018,.072,abs(yB-11.95));
      float patinaB=.5+.5*sin(21.*azB+sin(yB*38.));
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.12,1.52,1.44),vec3(1.79,1.58,1.17),.5*patinaB+.5*rimB),fadeB);
      roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor+.14*patinaB-.1*rimB,.28,.73),fadeB);
      `}
    }`)
    // NeutralToneMappingの暗部圧縮後、出力色空間変換前。黒点と線形RGB比を維持した暗部の階調調整。
    if(kind==='board')s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>',`{
     if(towerFade>0.) {
      float peakB=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
      float wB=clamp(1.-peakB/0.011,0.,1.);
      float w2B=wB*wB;
      float shadeLift=3.*w2B*w2B*wB*towerFade;
      gl_FragColor.rgb*=1.+shadeLift;
     }
    }
    #include <colorspace_fragment>`)
   }
   m.customProgramCacheKey=()=>key+'|bell-v7-distance-'+kind
   mesh.material=m
  }
  tower.userData.bellDone=found
 }
 finish()
})()

/* 平坦に見える桟瓦。全体共有材質はそのままで塔一棟の法線強度のみを調整。 */
;(()=>{
 const start=performance.now()
 function dress(){
  const group=window.__qw?.KURA?.tower
  if(!group){if(performance.now()-start<60000)setTimeout(dress,150);return}
  if(group.userData.roofTest)return
  const tiles=group.children.filter(m=>m.material?.map?.isCanvasTexture&&m.material.normalMap?.isCanvasTexture&&m.material.roughnessMap?.isCanvasTexture)
  if(tiles.length!==1)return
  const tile=tiles[0],src=tile.material
  if(!src.normalScale||Math.abs(src.normalScale.x-.38)>.001)return
  const m=src.clone()
  m.onBeforeCompile=src.onBeforeCompile
  m.customProgramCacheKey=src.customProgramCacheKey
  m.normalScale.set(.63,.43)
  // Material receives the active camera. Keep the existing tile program and map.
  const previous=m.onBeforeRender;
  m.onBeforeRender=function(renderer,scene,camera,...rest){
   previous?.call(this,renderer,scene,camera,...rest)
   const a=camera.matrixWorld.elements,b=group.matrixWorld.elements
   const d=Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])
   const f=Math.min(1,Math.max(0,(d-18)/24))
   const k=1-f*f*(3-2*f)
   this.normalScale.set(.38+.25*k,.38+.05*k)
   group.userData.kawagoeTileFade=k
  }
  tile.material=m
  group.userData.roofTest=true
 }
 dress()
})()
