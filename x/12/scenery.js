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
    float fine319=1.-smoothstep(12.,32.,distanceK);
    float lip=fract(tileK);
    float ridge=fract(kP.x*3.3333);
    float fired=(.88+.15*smoothstep(.02,.39,lip)+.12*smoothstep(.76,.99,lip));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.93,1.04)*mix(fired,1.01425,max(1.-fine319,smoothstep(.06,.40,fwidth(tileK))))*mix(.85+.19*smoothstep(.0,.36,min(ridge,1.-ridge)),.9716,max(1.-fine319,smoothstep(.08,.41,fwidth(kP.x)*3.3333))),nearK*smoothstep(.25,.72,vAoN.y));
   `:`
    float wy=kP.y,wx=kP.x+kP.z;
    float waxK=wx*5.1+wy*2.1,wayK=wy*5.32-.64*wx;
    float flake=sin(waxK)*sin(wayK)*(1.-smoothstep(.24,.50,(fwidth(waxK)+fwidth(wayK))*.15915494));
    diffuseColor.rgb*=1.+.075*flake*nearK;
   `
  m.onBeforeCompile=function(sh,r){
   inherited.call(this,sh,r)
   if(!sh.fragmentShader.includes('varying vec3 vAoP;'))return
   const lit347=/^kura-(koshi|wood|shikkui)-ao(?!m)/.test(key)&&sh.vertexShader.includes('#include <begin_vertex>');
   if(lit347){
     sh.vertexShader='varying vec3 vSun347;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vSun347=vec3(0.);
      #ifdef USE_INSTANCING
       mat3 axes347=mat3(modelViewMatrix)*mat3(instanceMatrix);
       vSun347=length(axes347[1])*axes347[2]/max(.01,dot(axes347[2],axes347[2]));
      #endif
     `);
     sh.fragmentShader='varying vec3 vSun347;\n'+sh.fragmentShader
   }
   if(key.startsWith('kura-koshi-'))sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`
#ifdef USE_NORMALMAP
 vec3 omLatticeBase=normal;
 float omLatticeSpan=fwidth(vNormalMapUv.x)*10.;
#endif
#include <normal_fragment_maps>
#ifdef USE_NORMALMAP
 normal=normalize(mix(normal,omLatticeBase,max(smoothstep(.23,.5,omLatticeSpan),smoothstep(13.,35.,length(vViewPosition)))));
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
     ${lit347?`
     #if NUM_DIR_LIGHTS > 0
       vec3 ray347=directionalLights[0].direction;
       float toward347=dot(ray347,vSun347);
       float high347=dot(ray347,viewMatrix[1].xyz);
       float reach347=max(0.,5.65-vAoP.z);
       float edge347=3.30-reach347*max(0.,high347)/max(toward347,.15);
       float near347=(1.-smoothstep(12.,23.,length(vViewPosition)))*smoothstep(.14,.44,toward347);
       float mask347=near347*facingK*sideK*smoothstep(3.83,4.01,vAoP.z)*(1.-smoothstep(3.05,3.34,hK))*smoothstep(.06,.27,high347);
       float projected347=smoothstep(edge347-.085,edge347+.085,hK);
       shadeK=mix(shadeK,.53*shadeK+.27*projected347,mask347);
     #endif
     `:''}
     outgoingLight*=mix(vec3(1.),vec3(.04,.11,.23),shadeK);
     ${key.startsWith('kura-koshi-ao')&&!key.startsWith('kura-koshi-aom')?`
       float bay374=(1.-smoothstep(.94,1.061,abs(vAoP.x)))*smoothstep(.48,.60,hK)*(1.-smoothstep(2.64,2.84,hK));
       float central374=bay374*facingK*smoothstep(3.98,4.016,vAoP.z)*(1.-smoothstep(8.,16.,length(vViewPosition)));
       float shadow374=dot(outgoingLight,vec3(.2126,.7152,.0722));
       float slat374=smoothstep(.001,.011,shadow374)*(1.-smoothstep(.044,.13,shadow374));
       outgoingLight*=1.+central374*slat374*vec3(.29,.26,.21);
     `:''}
     ${wood.test(key)?`
     // Warm pavement bounce on shadowed timber near the first overhang.
     float omFalloff=smoothstep(2.47,2.88,hK)*(1.-smoothstep(3.42,3.61,hK));
     float omDark=1.-smoothstep(.011,.048,dot(outgoingLight,vec3(.2126,.7152,.0722)));
     float omFront=1.-smoothstep(13.,38.,length(vViewPosition));
     float omUnder=1.-smoothstep(-.92,-.09,vAoN.y);
     float omDepth=smoothstep(2.3,4.35,abs(vAoP.z));
     float omBounce=.89+.15*omDepth+.18*omUnder;
     outgoingLight+=outgoingLight*vec3(.53,.47,.4)*omDark*omFalloff*omFront*omBounce;
     ${key.startsWith('kura-wood-')||key.startsWith('kura-nokiura-')?`
     // Local pavement bounce, preserve the dark rear edge beneath the lintel.
     float nose338=smoothstep(4.38,5.46,vAoP.z);
     float apron338=smoothstep(2.88,3.04,hK)*(1.-smoothstep(3.29,3.49,hK));
     float front338=omFront*apron338*omDark;
     outgoingLight*=vec3(1.)+front338*mix(vec3(-.11),vec3(.23,.19,.14),nose338)*(.46+.54*omUnder);
     `:''}
     ` : ''}
     ${dark?`
     outgoingLight*=vec3(.8,.84,.9);
     float l318=dot(outgoingLight,vec3(.2126,.7152,.0722));
     float visible318=smoothstep(.0018,.007,l318)*(1.-smoothstep(.028,.084,l318));
     float eave322=smoothstep(.85,1.55,hK)*smoothstep(.14,.39,shadeK);
     float surface318=sideK*mix(1.-smoothstep(.055,.32,shadeK),.42,eave322);
     float near318=1.-smoothstep(8.,23.,length(vViewPosition));
     float pigment318=clamp(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))*140.-.6,-.48,.48);
     float broad318=sin(vAoP.y*2.7+vAoP.x*1.9+vAoP.z*1.4);
     float gain318=.19+.29*pigment318+.095*broad318;
     outgoingLight*=1.+visible318*surface318*near318*gain318;
     `:''}
    }
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>key+'|street-grid4'+'|eave-angle347'+(key.startsWith('kura-koshi-ao')&&!key.startsWith('kura-koshi-aom')?'|door374':'')+(dark?'|plaster318|edge322':'')+(roof.test(key)||key.startsWith('kura-koshi-')?'|fade319':'')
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

// 川越。実測復元ではなく、既存GLBの開口とUVからだけ縦桟・敷居・庇を起こす。
;(()=>{
 const born=performance.now()
 function panels(source){
   const {position:p,uv}=source.geometry.attributes, result=[]
   if(!p||!uv||p.count%4||p.count>24)return result
   for(let i=0;i<p.count;i+=4){
     const x=p.getX(i),r=p.getX(i+1),b=p.getY(i),h=p.getY(i+2),z=p.getZ(i)
     if(!(r>x+.4&&h>b+.6&&z>4&&z<4.4&&Math.abs(p.getZ(i+2)-z)<.001&&Math.abs(p.getX(i+3)-x)<.001))continue
     const a=uv.getX(i),d=uv.getX(i+1)-a
     if(Math.abs(d-(r-x))>.01)continue
     const bar=[]
     for(let k=Math.ceil(a*10-.5); k+.5<(a+d)*10; k++){
       const px=x+((k+.5)/10-a)*(r-x)/d
       if(px>x+.024&&px<r-.024)bar.push(px)
     }
     result.push({x,r,b,h,z,bar})
   }
   return result
 }
 function install(){
   const q=window.__qw,T=q?.THREE,rows=q?.KURA?.meshes?.filter(m=>m.isInstancedMesh&&/^kura-koshi-ao(?!m)/.test(m.material?.customProgramCacheKey?.()||''))
   if(!q?.KURA?.tags||!rows?.length||!T){
     if(performance.now()-born<45000)setTimeout(install,250)
     return
   }
   if(q.KURA.detail332)return
   const data=rows.map(src=>({src,panels:panels(src)})).filter(o=>o.panels.length)
   if(!data.length)return
   const limit=innerWidth<761?5:8
   const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.76,metalness:0}),limit*132)
   // Only the existing vertical lattice slats. No new draw calls, images or vertex buffers.
   mesh.material.onBeforeCompile=sh=>{
     sh.vertexShader='varying float grain360;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       grain360=0.;
       #ifdef USE_INSTANCING_COLOR
        if(length(instanceMatrix[1].xyz)>.70 && instanceColor.r<.183){
          vec3 center360=instanceMatrix[3].xyz-.017/.042*instanceMatrix[2].xyz;
          float seed360=fract(dot(center360,vec3(3.718,.173,5.391)));
          grain360=2.*fract(seed360*(seed360+13.776))-1.;
        }
       #endif
     `);
     sh.fragmentShader='varying float grain360;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       float contrast360=grain360*(1.-smoothstep(9.,19.,length(vViewPosition)));
       diffuseColor.rgb*=1.+contrast360*vec3(.076,.055,.038);
       roughnessFactor=clamp(roughnessFactor-.057*contrast360,.69,.83);
     `)
   };
   mesh.material.customProgramCacheKey=()=>'kawagoe-joinery-grain360';
   mesh.name='kawagoe-joinery';mesh.frustumCulled=false;mesh.count=0
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.setColorAt(0,new T.Color(0x513525));mesh.instanceColor.setUsage(T.DynamicDrawUsage)
   const wood=[0x644631,0x6c4933,0x71503a,0x58402d,0x4c3425,0x40322a,0x78553a,0x855e40].map(x=>new T.Color(x))
   const local=new T.Matrix4(),combined=new T.Matrix4(),anchor=new T.Vector3(),eye=new T.Vector3(),prev=new T.Vector3(Infinity,0,0)
   const parent=data[0].src.parent
   const info=q.KURA.detail332={panels:data.map(d=>d.panels.length),drawn:0}
   const buildings=[]
   for(const {src,panels} of data){
     const a=src.userData.M0||src.instanceMatrix.array
     for(let i=0;i<a.length;i+=16){
       const m=new T.Matrix4().fromArray(a,i)
       anchor.set(0,1.65,4.02).applyMatrix4(m)
       buildings.push({src,panels,m,p:anchor.clone(),d:0})
     }
   }
   function beam(m,x,y,z,w,h,d,color,angle=0){
     if(mesh.count>=mesh.instanceMatrix.count)return
     local.makeRotationX(angle).scale(anchor.set(w,h,d)).setPosition(x,y,z)
     combined.multiplyMatrices(m,local)
     mesh.setMatrixAt(mesh.count,combined);mesh.setColorAt(mesh.count++,wood[color])
   }
   // Existing shop doors only: never cover the shikkui storehouse screens.
   const panels362=[]
   let live362=false
   for(const obj348 of q.KURA.meshes){
     let m348=obj348.material
     if(!m348?.customProgramCacheKey?.().startsWith('kura-doma-aom')||m348.userData.shop348)continue
     const original362=m348
     m348=m348.clone()
     m348.onBeforeCompile=original362.onBeforeCompile
     m348.customProgramCacheKey=original362.customProgramCacheKey
     panels362.push([obj348,original362,m348])
     m348.userData.shop348=true
     const prior348=m348.onBeforeCompile,key348=m348.customProgramCacheKey()
     m348.onBeforeCompile=function(sh,r){
       prior348.call(this,sh,r)
       if(!sh.fragmentShader.includes('varying vec3 vAoP;'))return
       sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
         {
           float close348=1.-smoothstep(9.,19.,length(vViewPosition));
           float rear348=1.-smoothstep(1.72,4.15,vAoP.z);
           float shelf348=smoothstep(.86,.91,vAoP.y)*(1.-smoothstep(1.,1.04,vAoP.y))*smoothstep(1.51,1.63,vAoP.z);
           vec3 gain348=mix(vec3(1.),vec3(.79,.74,.69),rear348);
           gain348+=vec3(.51,.46,.36)*shelf348;
           outgoingLight*=mix(vec3(1.),gain348,close348);
         }
         #include <opaque_fragment>`)
     }
     m348.customProgramCacheKey=()=>key348+'-shop348';m348.needsUpdate=true
   }
   const doors339=[]
   for(const src of q.KURA.meshes){
     const mat=src.material,p=src.geometry?.attributes?.position
     if(!src.isInstancedMesh||!mat?.transparent||mat.opacity!==.16||!p||p.count>6||p.count<4)continue
     let lo=Infinity,hi=-Infinity,top=0,valid=true
     for(let j=0;j<p.count;j++){
       lo=Math.min(lo,p.getX(j));hi=Math.max(hi,p.getX(j));top=Math.max(top,p.getY(j))
       if(Math.abs(p.getZ(j)-4.2)>.005)valid=false
     }
     if(!valid||Math.abs(hi-lo-7.8)>.02||Math.abs(top-2.25)>.02)continue
     // Use the existing glass surface. No transparent coplanar second pane.
     const glass=mat.clone()
     glass.roughness=.04;glass.envMapIntensity=.8;glass.opacity=.16
     glass.color.setHex(0x6d7a84)
     const old339=mat.onBeforeCompile,cache339=mat.customProgramCacheKey()
     glass.onBeforeCompile=function(sh,r){
       old339.call(this,sh,r)
       sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
         roughnessFactor=mix(.19,roughnessFactor,smoothstep(11.,23.,length(vViewPosition)));`)
       sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
       {
         float angle339=1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
         float local339=1.-smoothstep(11.,23.,length(vViewPosition));
         float edge348=smoothstep(.26,.87,angle339);
         outgoingLight=mix(outgoingLight,vec3(.19,.25,.29),edge348*.31*local339);
         diffuseColor.a=mix(.16,.135+.17*edge348,local339);
       }
       #include <opaque_fragment>`)
     }
     glass.customProgramCacheKey=()=>cache339+'-pane348'
     panels362.push([src,mat,glass])
     const array=src.userData.M0||src.instanceMatrix.array
     for(let j=0;j<array.length;j+=16){
       const m=new T.Matrix4().fromArray(array,j)
       doors339.push({m,src,p:new T.Vector3(0,1.2,4.2).applyMatrix4(m)})
     }
   }
   info.shops=doors339.length
   const previous333=q.scene.onBeforeRender
   q.scene.onBeforeRender=function(renderer,scene,camera,...rest){
     previous333?.call(this,renderer,scene,camera,...rest)
     if(camera!==q.camera)return
     const active362=q.mode==='walk'||q.mode==='sight'
     if(active362!==live362){
       for(const [o,base,detail] of panels362){
         if(o.material===(active362?base:detail))o.material=active362?detail:base
       }
       prev.set(Infinity,0,0);live362=active362
     }
     if(!active362){
       mesh.visible=false;mesh.count=0;info.drawn=0;return
     }
     eye.setFromMatrixPosition(camera.matrixWorld);parent.worldToLocal(eye)
     if(eye.distanceToSquared(prev)<.04)return
     prev.copy(eye)
     for(const b of buildings)b.d=b.p.distanceTo(eye)
     buildings.sort((a,b)=>a.d-b.d)
     let n=0;mesh.count=0
     for(const {src,m,panels,d} of buildings){
       if(d>22||n>=limit)break
       if(!src.visible)continue
       const zScale=Math.hypot(m.elements[8],m.elements[9],m.elements[10])
       if(!(zScale>.1&&zScale<4))continue
       const ramp=Math.max(0,Math.min(1,(22-d)/9))
       const fade=ramp*ramp*(3-2*ramp)
       const reach=fade*Math.min(1,.90/zScale)
       if(reach<.03)continue
       n++
       // Existing flat soffit y=3.24 from z=4.50 to 5.59. Stay behind the fascia.
       // Keep the structural supports at x=0 and ±3.75 clear.
       const spacing337=Math.abs(m.elements[0])+Math.abs(m.elements[2]);
       const count337=Math.max(7,Math.min(12,Math.round(8*spacing337)));
       const weight337=Math.min(1,Math.max(0,(19-d)/7));
       const height337=.109*weight337*weight337*(3-2*weight337);
       if(height337>.006){
         const seed337=Math.abs(Math.floor(m.elements[12]*7+m.elements[14]*13));
         for(let j=0;j<count337;j++){
           const pos337=.158+(3.42/count337)*(j+.5);
           for(const sign of [-1,1]){
             beam(m,pos337*sign,3.242-height337*.5,5.044,.081,height337+.008,1.067,((j+seed337)%5===0?3:4),.029*weight337)
             // End grain only at the near edge. No detached decals.
             if(height337>.035)beam(m,pos337*sign,3.242-height337*.5-.014*weight337,5.578,.074,height337*.88,.015,(j+seed337)%3?6:7,.029*weight337)
           }
         }
       }
       for(const {x,r,b,h,z,bar} of panels){
         const w=r-x,c=(x+r)*.5
         // Keep doorway free: add only a lintel over the existing central screen.
         const door=b<1&&x<0&&r>0
         beam(m,c,h-.058,z+.035*reach,w-.042,.06,.103*reach,5,.12*reach)
         if(door)continue
         for(const px of bar)beam(m,px,(b+h)*.5-.005,z+.017*reach,.031*fade,h-b-.098,.042*reach,Math.round(Math.abs(px*10))%4)
         beam(m,c,b+.019,z+.026*reach,w-.042,.054,.086*reach,4)

       }
     }
     for(const {src,m,p} of doors339){
       if(!src.visible||mesh.count+4>mesh.instanceMatrix.count)continue
       const f=Math.min(1,Math.max(0,(18-p.distanceTo(eye))/7))
       const fade=f*f*(3-2*f)
       if(fade<.06)continue
       for(const u of [1,3,5,7]){
         // Thin raised beads on the existing odd sliding rails only, not main posts.
         beam(m,-3.9+u*.975,1.223,4.258+.012*fade,.042*fade,1.935,.032*fade,6)
       }
     }
     mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
     mesh.visible=mesh.count>0;info.drawn=mesh.count
   }
   parent.add(mesh)
 }
 install()
})()
