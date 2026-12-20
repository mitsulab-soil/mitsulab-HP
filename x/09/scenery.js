// Omiya. Procedural relief and light only; no replacement of PLATEAU geometry.
// Shared materials keep their original weathering, stencil and canopy passes.
(()=>{
 if(window.omiyaSurface?.refresh)return;
 const once=new WeakSet();
 const report={road:0,bark:0,wall:0,foliage:0};window.omiyaSurface=report;
 const solar330={value:{x:0,y:0,z:0}};
 const leafSun339={value:{x:0,y:1,z:0}};
 // A single physical contact lens for bark and paving. No separate render pass.
 const touch44={value:0};let clock44=0;
 Object.defineProperty(report,'touch',{get:()=>touch44.value});
 let stamp330=-1;
 function followSun330(renderer){
   const frame=renderer?.info?.render?.frame;
   if(frame!==undefined&&frame===stamp330)return;
   stamp330=frame;
   const now44=performance.now(),target44=window.__dg?.S?.cur==='glove'&&window.__qw?.mode==='walk'?1:0;
   const dt44=Math.min(64,now44-clock44);clock44=now44;
   touch44.value+=(target44-touch44.value)*(1-Math.exp(-dt44/88));
   if(Math.abs(target44-touch44.value)<.001)touch44.value=target44;
   const q=window.__qw,L=q?.sun,dial=window.__dg?.S?.cur==='dial',v=solar330.value;
   if(!L?.position||!L.target?.position||L.visible===false||!(L.intensity>0)){v.z=0;return}
   const x=L.position.x-L.target.position.x,y=L.position.y-L.target.position.y,z=L.position.z-L.target.position.z;
   const len=Math.hypot(x,y,z);
   if(!(len>0)){v.z=0;return}
   const S=leafSun339.value;S.x=x/len;S.y=y/len;S.z=z/len;
   const dy=Math.max(len*.48,y);
   v.x=x/dy;v.y=z/dy;
   const altitude=!dial&&Number.isFinite(q.sunAE?.[1])?q.sunAE[1]:Math.asin(Math.max(-1,Math.min(1,y/len)))*57.29578;
   const k=Math.min(1,Math.max(0,(altitude-3.01)/10));
   v.z=k*k*(3-2*k)*Math.min(1,L.intensity/1.5)
 }
 function watch330(m){
   const prev=m.onBeforeRender;
   m.onBeforeRender=function(r,a,b,c,d,e){followSun330(r);if(prev)prev.call(this,r,a,b,c,d,e)};
 }
 function link330(sh){
   sh.uniforms.omSun330=solar330;
   sh.fragmentShader='uniform vec3 omSun330;\n'+sh.fragmentShader;
 }
 const rough=`
 float omHash(vec2 p){
  vec3 n=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  n+=dot(n,n.yzx+19.19);
  return fract((n.x+n.y)*n.z);
 }
 float omNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(omHash(i),omHash(i+vec2(1.,0.)),f.x),mix(omHash(i+vec2(0.,1.)),omHash(i+1.),f.x),f.y);
 }`;
 const wall=`
 // Fine mullions and the shade below the eave follow each wall's orientation.
 {
  vec3 omN=normalize(cross(dFdx(vWp),dFdy(vWp)));
  vec2 omUV=vec2(dot(vWp.xz,vec2(-omN.z,omN.x)),vTop-vWp.y);
  float omClose=(1.-smoothstep(48.,110.,distance(cameraPosition,vWp)))*(1.-uSky)*(1.-step(.6,abs(omN.y)));
  vec2 omTile=omUV/vec2(1.86,3.15);
  vec2 omEdge=abs(fract(omTile)-.5);
  float omFrame=1.-smoothstep(.28,.32,max(omEdge.x,omEdge.y));
  float omTint=omHash(floor(omTile));
  vec3 omWall=vec3(.43,.395,.34)*(.7+.27*dot(omN,vec3(.5,.5,-.66)));
  omWall*=.67+.33*smoothstep(.03,.15,fract(omTile.y));
  omWall=mix(omWall,vec3(.13,.21,.245)*(.63+.49*omTint),omFrame);
  outgoingLight=mix(outgoingLight,omWall,.68*omClose);
 }`;
 const bark=`
 {
  float omD=1.-smoothstep(14.,46.,length(vViewPosition));
  vec2 omP=vec2(omLocal.x+omLocal.z*.63,omLocal.y);
  float omSeed=omTrunk;
  omP+=vec2(omSeed*2.71,omSeed*1.43);
  float omV=omNoise(omP*vec2(21.,3.4));
  float omPatch=omNoise(omP*vec2(5.8,4.));
  float omRoot=(1.-smoothstep(.19,1.68,omLocal.y))*(.4+.6*omPatch);
  float omFissure=1.-smoothstep(.08,.38,omV);
  vec3 omTone=mix(vec3(.84,.82,.78),vec3(1.33,1.28,1.21),omPatch);
  omTone*=(1.-.40*omFissure-.22*omRoot)*mix(.88,1.10,omSeed);
  // Raking light: the bright lip follows the actual fissure, not a texture overlay.
  if(omTouch44>0.){
   float h44=.34*omPatch+.66*omV-.25*omFissure;
   float edge44=clamp(dot(vec2(dFdx(h44),dFdy(h44)),vec2(-1.4,1.1)),-.24,.24);
   float close44=(1.-smoothstep(3.,12.,length(vViewPosition)))*(1.-smoothstep(.009,.038,length(fwidth(omP))));
   omTone*=1.+omTouch44*close44*(edge44+.27*(omV-.45)-.09*omFissure);
  }
  float omFoot=1.-smoothstep(.015,.31+.14*omPatch,omLocal.y);
  omTone*=1.-omFoot*(.21+.10*omFissure);
  diffuseColor.rgb*=mix(vec3(1.),omTone,omD);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.114,.147,.052),omRoot*omD*.34);
 }`;
 const road=`
 {
  vec2 omP=omLocal.xz+(23.-omLocal.y)*omSun330.xy;
  float omDistance=length(vViewPosition);
  float omDetail=1.-smoothstep(3.,15.,omDistance);
  float omSun=omNoise(omP*.58)+.27*omNoise(omP*2.6)+.17*omNoise(omP*8.3);
  float omGap=smoothstep(.74,.98,omSun);
  #ifdef OM_ROOT_BED
  diffuseColor.rgb*=1.-.15*(1.-smoothstep(.24,.68,omSun))*omDetail*omSun330.z;
  #endif
  #ifdef OM_RETAIN327
  // Relief stays within the original road stone silhouette.
  vec3 face327=normalize(cross(dFdx(omLocal),dFdy(omLocal)));
  float close327=(1.-smoothstep(4.,17.,omDistance))*(1.-smoothstep(.26,.78,abs(face327.y)));
  float line327=(abs(face327.x)>.58?omLocal.z:omLocal.x)*4.85;
  float grad327=clamp(fwidth(line327),.002,.22);
  float e327=fract(line327);
  float joint327=1.-smoothstep(.017,.044+grad327,min(e327,1.-e327));
  float bevel327=(1.-smoothstep(.015,.095+grad327,e327))*.18-(1.-smoothstep(.013,.10+grad327,1.-e327))*.12;
  float shade327=omHash(vec2(floor(line327),floor(omLocal.x*.24)));
  float variation327=.94+.13*shade327+bevel327-.48*joint327;
  diffuseColor.rgb*=mix(1.,variation327,close327*(1.-smoothstep(.095,.21,grad327)));
  if(omTouch44>0.){
   float rim44=clamp(1.1*bevel327-.07*joint327,-.21,.21);
   diffuseColor.rgb*=1.+omTouch44*close327*(1.-smoothstep(.06,.18,grad327))*rim44;
  }
  #endif
  float rawChip44=omNoise(omLocal.xz*38.)-.5;
  float omChip=rawChip44*(1.-smoothstep(.008,.04,length(fwidth(omLocal.xz))));
  if(omTouch44>0.){
   float grain44=clamp(-1.4*dFdx(rawChip44)+1.1*dFdy(rawChip44),-.22,.22);
   float fade44=1.-smoothstep(.009,.03,length(fwidth(omLocal.xz)));
   diffuseColor.rgb*=1.+omTouch44*omDetail*fade44*(grain44+.37*omChip);
  }
  vec3 omTone=mix(vec3(.83,.865,.925),vec3(1.28,1.20,1.06),omGap);
  diffuseColor.rgb*=mix(vec3(1.),omTone,omSun330.z*(1.-smoothstep(14.,54.,omDistance)))*(1.+.39*omDetail*omChip);
 }`;
 function treat(mat,kind){
  if(!mat||once.has(mat))return;
  once.add(mat);report[kind]++;
  if(kind!=='wall')watch330(mat);
  const hook=mat.onBeforeCompile,signature=mat.customProgramCacheKey();
  if(signature.includes('|omiya1215-'))return;
  mat.onBeforeCompile=function(sh,r){
   hook.call(this,sh,r);
   if(kind==='road')link330(sh);
   if(kind!=='wall'){
    sh.uniforms.omTouch44=touch44;
    sh.fragmentShader='uniform float omTouch44;\n'+sh.fragmentShader;
   }
   if(mat.userData.omRetain)sh.fragmentShader='#define OM_RETAIN327 1\n'+sh.fragmentShader;
   if(mat.userData.omRootBed)sh.fragmentShader='#define OM_ROOT_BED 1\n'+sh.fragmentShader;
   if(kind==='bark'&&sh.vertexShader.includes('vBp = position;')&&sh.vertexShader.includes('vec2 bu = vec2(')){
    const offset=`
float omPhase=0.;
float omY343=position.y;
#ifdef USE_INSTANCING
 float species343=omSpecies343;
 float warp343=dot(instanceMatrix[3].xz,vec2(.18,.29));
 omY343=position.y*(species343+.08*(fract(warp343)-.5))+.085*sin(1.6*position.y+warp343)+.065*sin(position.x*3.5+position.z*2.);
#endif
#ifdef USE_INSTANCING
 omPhase=fract(dot(instanceMatrix[3].xz,vec2(.38196601,.08123401)));
#endif
`;
    sh.vertexShader='attribute float omSpecies343;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n'+offset)
       .replace('vBp = position;', 'vBp = vec3(position.x,omY343+omPhase/.55,position.z);')
       .replace('position.y * .55);','omY343 * .55 + omPhase);');
   }
   if(kind==='wall'){
    if(!sh.fragmentShader.includes('varying float vTop'))return;
    sh.fragmentShader=rough+"\n"+sh.fragmentShader.replace('#include <opaque_fragment>',wall+'\n#include <opaque_fragment>');
   }else{
    if(kind==='bark'){
     sh.vertexShader='varying float omTrunk;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       omTrunk=.5;
       #ifdef USE_INSTANCING
       omTrunk=fract(dot(instanceMatrix[3].xz,vec2(.237173,.547811)));
       #endif
     `);
     sh.fragmentShader='varying float omTrunk;\n'+sh.fragmentShader;
    }
    sh.vertexShader='varying vec3 omLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n omLocal=position;').replace('omLocal=position;',kind==='road'?'omLocal=(modelMatrix*vec4(position,1.)).xyz;':'omLocal=position;');
    sh.fragmentShader='varying vec3 omLocal;\n'+rough+"\n"+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='road'?road:bark));
   }
  };
  // Share only the known barkUV3 hook. Three independently keys maps and shader defines.
  const barkKey346=kind==='bark'&&signature==='barkUV3'+mat.uuid&&String(hook).includes('vBp = position;')&&String(hook).includes('bTri(')?'barkUV3-shared346':signature;
  mat.customProgramCacheKey=()=>barkKey346+'|omiya1215-touch44-'+kind+(kind==='bark'?'-phase343':mat.userData.omRootBed?'-roots315-solar330':mat.userData.omRetain?'-joint327-solar330':'-solar330');mat.needsUpdate=true
 }
 function foliage316(m){
  if(once.has(m)||!m.map||!m.isMeshStandardMaterial)return;
  const key=m.customProgramCacheKey(),grass=key.startsWith('veg2');
  if(!grass&&!key.includes('|leafA'))return;
  const old=m.onBeforeCompile;
  once.add(m);report.foliage++;if(!grass)watch330(m);
  m.onBeforeCompile=function(sh,r){
   old.call(this,sh,r);
   if(!grass && sh.fragmentShader.includes('1. + mip * .3')){
     sh.fragmentShader=sh.fragmentShader.replace('vec3(.16, .18, .08)','vec3(0.)');
     link330(sh);sh.uniforms.leafSun339=leafSun339;
     sh.fragmentShader='uniform vec3 leafSun339;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',` 
       float near339=1.-smoothstep(12.,43.,length(vViewPosition));
       if(omSun330.z>0. && near339>0.){
         vec3 toward339=mat3(viewMatrix)*leafSun339;
         float through339=max(0.,-dot(normal,toward339));
         float back339=smoothstep(.12,.95,-dot(normalize(vViewPosition),toward339));
         float headroom340=1.-smoothstep(.32,.90,max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b));
         outgoingLight+=diffuseColor.rgb*vec3(.26,.29,.12)*(through339*back339*near339*omSun330.z*headroom340);
       }
       #include <opaque_fragment>
     `);

     sh.vertexShader='varying float omLeaf326;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vec2 sweep326=position.xz*.77+vec2(position.y*.65,-position.y*.43);
       omLeaf326=sin(sweep326.x)*cos(sweep326.y);
     `);
     sh.fragmentShader='varying float omLeaf326;\n'+sh.fragmentShader.replace('1. + mip * .3',`
       1. + min(mip,5.)*mix(.135,.3,smoothstep(19.,52.,length(vViewPosition)))`);
   }
   const token=grass?'#include <alphatest_fragment>':'diffuseColor.a = (diffuseColor.a - alphaTest)';
   if(!sh.fragmentShader.includes(token))return;
   sh.fragmentShader=sh.fragmentShader.replace(token,`
    float omFar316=smoothstep(8.,42.,length(vViewPosition));
    ${grass||!sh.fragmentShader.includes('varying float omLeaf326;')?'diffuseColor.a*=1.+.10*omFar316;':`
    float omNear326=1.-smoothstep(12.,43.,length(vViewPosition));
    float omCluster326=omLeaf326*.5+.5;
    diffuseColor.a*=mix(1.+.10*omFar316,.80+.18*omCluster326,omNear326);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.89,.94,.95),vec3(1.13,1.12,1.02),omCluster326),omNear326);
    `} 
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.24,.66,.10))),.085*omFar316);
   `+token);
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
    #ifdef USE_MAP
    vec4 omLeaf316=texture2D(map,vMapUv,.38*smoothstep(5.,40.,length(vViewPosition)));
    diffuseColor*=omLeaf316;
    #else
    #include <map_fragment>
    #endif
   `);
  };
  m.customProgramCacheKey=()=>key+'|omleaf340';m.needsUpdate=true;
 }
 // A single continuous deformation for both branch and leaf instances.
 const fold334=`       #ifdef USE_INSTANCING
       vec3 stem334=instanceMatrix[3].xyz;
       float near334=1.-smoothstep(10.,25.,distance(cameraPosition,stem334));
       if(near334>0.){
         vec3 wave334=vec3(3.6,1.7,-2.3);
         float phase334=dot(position,wave334)+dot(stem334.xz,vec2(.23,.68));
         float lower336=1.-smoothstep(6.,15.,position.y);
         float a334=smoothstep(3.1,4.6,position.y)*near334*(.042+.036*lower336);
         vec2 fold334=vec2(sin(phase334),cos(phase334));
         transformed.y+=a334*fold334.x;
         transformed.xz+=a334*fold334.y*vec2(.55,-.36);
         #ifndef FLAT_SHADED
           vec3 tangent334=vec3(-.55*fold334.x,fold334.y,.36*fold334.x)*a334;
           vec3 tilt334=objectNormal-wave334*dot(objectNormal,tangent334)/(1.+dot(tangent334,wave334));
           vNormal=normalize(normalMatrix*mat3(instanceMatrix)*tilt334);
         #endif
       }
       #endif
`;
 const warped325=new WeakSet();
 function shape325(m){
   if(warped325.has(m))return;
   const tag=m.customProgramCacheKey();
   if(!m.userData?.barkUV&&!tag.includes('|leafA'))return;
   const prev=m.onBeforeCompile;
   m.onBeforeCompile=function(sh,r){
     prev.call(this,sh,r);
     if(sh.vertexShader.includes('float omRise325'))return;
     sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`
       #ifdef USE_INSTANCING
       
       vec2 omTree325=instanceMatrix[3].xz;
       vec2 omBias325=fract(vec2(dot(omTree325,vec2(.4389,.7151)),dot(omTree325,vec2(.1373,.5711))))*2.-1.;
       float omRise325=position.y;
       vec2 shear342=vec2(.018,-.013)*omBias325;
       transformed.xz+=shear342*omRise325;
       #endif
       ${tag.includes('|leafA')?fold334:''}
       #include <project_vertex>
     `);
   };
   m.customProgramCacheKey=()=>tag+'|shape342';m.needsUpdate=true;warped325.add(m);
 }
 function vermilion(m){
  if(once.has(m))return;
  once.add(m);
  watch330(m);
  const old=m.onBeforeCompile,id=m.customProgramCacheKey();
  m.onBeforeCompile=function(s,r){
   old.call(this,s,r);link330(s);
   s.vertexShader='varying vec3 litGate;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n litGate=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='varying vec3 litGate;\n'+rough+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    vec2 uvG=litGate.xz+(23.-litGate.y)*omSun330.xy;
    float canopy=omNoise(uvG*.58)+.27*omNoise(uvG*2.6)+.17*omNoise(uvG*8.3);
    float sunlit=smoothstep(.74,.98,canopy);
    float fleck=omNoise(vec2(litGate.x+litGate.z,litGate.y)*vec2(8.,1.5));
    diffuseColor.rgb*=mix(vec3(.34,.49,.54),vec3(.86,.94,.90),mix(.61,sunlit,omSun330.z))*(.92+.13*fleck);
   }`);
  };
  m.customProgramCacheKey=()=>id+'|vermilion350-solar330';m.needsUpdate=true;
  report.gates=(report.gates||0)+1;
 }
 function scan(parent){
  parent.traverse(o=>{
   const m=o.material;if(!o.isMesh||!m||Array.isArray(m))return;
   if(/^shu_/.test(m.name)&&!o.isInstancedMesh)vermilion(m);
   if(o.isInstancedMesh&&m.alphaTest>0)foliage316(m);
   if(o.isInstancedMesh&&m.userData?.barkUV){
     const g=o.geometry;
     if(!g.getAttribute('omSpecies343')){
       const count=g.attributes.position.count;
       const factor=({4019:1,1129:1,182:1.13,91:1.08,496:.92,461:1.15,134:.95,163:1.04,108:1.18})[count]||1;
       const A=o.instanceMatrix.constructor;
       g.setAttribute('omSpecies343',new A(new Float32Array([factor]),1,false,Math.max(1,o.instanceMatrix.count)));
     }
     treat(m,'bark')
   }
   else if(o.renderOrder===-1&&m.isMeshStandardMaterial&&m.stencilWrite&&/^(?:granite_[a-z]+|sidewalk|asphalt_(?:dark|light)|gravel|bed|roots|stone|sand|concrete|washed)\|/.test(o.name)){
    if(/^stone\|/.test(o.name))m.userData.omRetain=true;
    if(/^roots\|/.test(o.name))m.userData.omRootBed=true;
    treat(m,'road')
   }
   if(o.isInstancedMesh&&(m.userData?.barkUV||m.alphaTest>0))shape325(m);
  })
 }
 Object.defineProperty(report,'refresh',{value:target=>{if(target?.traverse)scan(target)}});
 let n=0;
 function install(){
  const q=window.__qw;
  if(!q?.world){if(++n<240)setTimeout(install,100);return}
  const world=q.world;
  const added=e=>{scan(e.child);if(q.bldMat)treat(q.bldMat,'wall')};
  world.addEventListener('childadded',added);scan(world);
  const cleanup=()=>{if(q.bldMat)treat(q.bldMat,'wall');if(++n<96&&(!report.road||!report.bark||!report.wall)){scan(world);setTimeout(cleanup,550)}};
  n=0;setTimeout(cleanup,1100)
 }
 install()
})();
/* walk44 */
;(()=>{
const lessons={
glasses:['鳥居の柱と空の境目を見比べる。','並木の外と内で、葉の明るさを比べる。','葉の影と石の継ぎ目を見分ける。','空の切れ目から葉先へ視線を戻す。','柱の色と、葉のすき間の空を比べる。','鳥居の輪郭を、奥の緑の中から探す。','門の朱と、屋根の影を見比べる。'],
phones:['入口の開けた空へ耳を向ける。','交差点で振り向き、声の向きを探す。','並木を歩きながら短い声を追う。','空を見上げ、響きの間隔を聴く。','鳥居の下から、こずえに耳を澄ます。','森の奥を向き、音の切れ目を聴く。','門の手前で足を止め、声を聴く。'],
dial:['柱の影が道を横切る時刻を探す。','横道から差す光の向きを追う。','石の継ぎ目を木漏れ日が横切る。','ひなたと木陰の境を追う。','鳥居の影の先を目で追う。','木の影と柱の影が重なる時を探す。','屋根の下と広場の明るさを比べる。'],
lantern:['参道の始まりで坂の向きを読む。','横道へ曲がる線をたどる。','石の道を横切る線の間隔を比べる。','ひろばの縁で低い側を探す。','並木の左右で線の曲がりを比べる。','神社へ向かう道の起伏を読む。','水辺と広場をつなぐ低地をたどる。'],
hat:['柱の根元から鳥居を見上げる。','道を挟んだ向こう側の見え方を比べる。','足元の石の大きさを見直す。','目の高さを戻し、見通しを比べる。','二本の柱の間から参道の奥を見る。','幹の陰に隠れる景色を探す。','屋根を見上げる角度を比べる。'],
glove:['柱と足元に順に触れる。','道の端と中央を指でたどる。','石の継ぎ目から幹へ指を移す。','木の根元から広場へなぞる。','鳥居の柱と木肌に交互に触れる。','道の両側の幹をなぞる。','広場の砂利と門の表面に触れる。']
};
const request=new URLSearchParams(location.search).get('tool');
let pending=Object.hasOwn(lessons,request),last='',at=-1;
const css=document.createElement('style');
css.textContent='#dgInfo .q[data-field]{display:block!important;font:13px/1.65 system-ui!important;color:#ffebc8!important;text-shadow:0 1px 4px #001016,0 0 8px #001016}#dgShelf .dg[data-invite]{outline:1px solid #eed39e;outline-offset:2px}';
document.head.append(css);
document.addEventListener('pointerdown',e=>{if(e.target.closest('#dgShelf'))pending=false},true);
function step(){
 if(document.hidden)return;
 const q=window.__qw,s=window.__dg?.S,el=document.querySelector('#dgInfo .q');
 if(!q?.ready||!s||!el||q.mode!=='walk'||s.ar)return;
 const p=q.CAM.pos,stops=q.D().starts;
 if(pending){
 const b=document.querySelector('#dgShelf [data-k="'+request+'"]');
 if(!b)return;
 pending=false;
 if(request==='phones'){b.dataset.invite='';b.addEventListener('click',()=>delete b.dataset.invite,{once:true})}
 else if(!s.cur)b.click()
 }
 if(!s.cur||!lessons[s.cur]){delete el.dataset.field;last='';return}
 const dist=o=>Math.hypot(o.x-p.x,o.z-p.z);
 let i=0;stops.forEach((o,j)=>{if(dist(o)<dist(stops[i]))i=j});
 if(at>=0&&dist(stops[at])-dist(stops[i])<5)i=at;
 at=i;
 const title=stops[i].name.replace('中区間（石の道）','石の道').replace('氷川神社（楼門）','楼門');
 const line=title+'　'+({lantern:'矢印は低い方へ（標高からの推定）',dial:'金の針は影の向きと長さ',hat:'白は大人、金は子どもの目線'}[s.cur]||lessons[s.cur][i]);
 if(last!==line||el.textContent!==line){el.textContent=line;el.dataset.field=i;last=line}
}
setInterval(step,360);
})();

;(()=>{
const css=document.createElement('style');
css.textContent=`
body[data-mode="walk"]:not(.dgAR) #dgInfo:has(.q[data-field]){
 padding:7px 13px 9px!important;box-sizing:border-box;line-height:1.55!important;
 background:linear-gradient(100deg,#05121de6,#07191eb5 78%,transparent)!important;
 border-left:1px solid #98c7be99;text-shadow:0 1px 3px #000!important}
#dgInfo .q[data-field]{text-wrap:pretty}
@media(max-width:660px){body[data-mode="walk"]:not(.dgAR) #dgInfo:has(.q[data-field]){
 left:12px!important;max-width:calc(100vw - 20px)!important;top:calc(34px + env(safe-area-inset-top))!important;font-size:12px!important}
 #dgInfo .q[data-field]{font-size:12px!important}}
#track45{position:fixed;inset:0;pointer-events:none;z-index:24;width:100%;height:100%}`;
document.head.append(css);
const cv=document.createElement('canvas');cv.id='track45';cv.setAttribute('aria-hidden','true');cv.hidden=true;document.body.append(cv);
const g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
let prior='',last=0,pts=[],ref=null,frame=0,point,dir,right;
function sample(q,pos){
 const D=window.__dg.elevAt;
 pts=[];ref=pos.clone();
 const step=3;
 for(let x=Math.floor(pos.x/step)-10;x<=Math.floor(pos.x/step)+10;x++)for(let z=Math.floor(pos.z/step)-10;z<=Math.floor(pos.z/step)+10;z++){
 const a=x*step,b=z*step;
 if(Math.hypot(a-pos.x,b-pos.z)>30)continue;
 const h=[D(a-5,b),D(a+5,b),D(a,b-5),D(a,b+5)];if(!h.every(Number.isFinite))continue;
 const dx=h[0]-h[1],dz=h[2]-h[3],m=Math.hypot(dx,dz);
 if(m<.018)continue;
 pts.push([a,b,dx/m,dz/m,Math.min(1,m*2.5)])
 }
}
function draw(t){
 frame=0;
 const q=window.__qw,k=window.__dg?.S.cur;
 if(!q?.ready||document.hidden||q.mode!=='walk'||window.__dg.S.ar||!['lantern','dial','hat'].includes(k)){cv.hidden=true;prior='';return}
 frame=requestAnimationFrame(draw);
 if(t-last<45)return;last=t;
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.4),cam=q.camera,p=q.CAM.pos;
 if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 cv.hidden=false;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 point??=p.clone();dir??=p.clone();right??=p.clone();
 cam.getWorldDirection(dir);dir.y=0;dir.normalize();right.set(-dir.z,0,dir.x);
 const ground=p.y-1.55;
 function project(x,y,z){point.set(x,y,z).project(cam);return [(point.x+1)*w/2,(1-point.y)*h/2,point.z]}
 function path(points,ink,width){
 if(points.some(v=>v[2]>1||v[2]<-1))return;
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
 g.strokeStyle='#04171c99';g.lineWidth=width+1.75;g.stroke();g.strokeStyle=ink;g.lineWidth=width;g.stroke()
 }
 if(k==='lantern'){
 if(prior!==k||!ref||ref.distanceTo(p)>3||!pts.length)sample(q,p);
 const home=__dg.elevAt(p.x,p.z);
 const body=q.AOI?.m?.pos;
 const center=body&&project(body.x,body.y+.82,body.z);
 const crown=body&&project(body.x,body.y+1.85,body.z);
 const feet=body&&project(body.x,body.y,body.z);
 let count=0;
 for(const [a,b,x,z,m] of pts){
 const r=Math.hypot(a-p.x,b-p.z);if(r<2||r>24||Math.abs((a-p.x)*right.x+(b-p.z)*right.z)>6.5)continue;
 const e=__dg.elevAt(a,b);if(e==null||home==null)continue;
 const y=ground+.06+e-home;
 const phase=still.matches?.5:(t*.00044+a*.21+b*.14)%1;
 const l=(phase<0?phase+1:phase)-.5;
 const P=(u,v)=>project(a+x*(u+l)-z*v,y,b+z*(u+l)+x*v);
 const end=P(.43,0);if(end[2]>1||end[1]<h*.45||end[1]>h*.87||end[0]<w*.12||end[0]>w*.91)continue;
 if(center&&center[2]<1&&end[1]>crown[1]-18&&end[1]<feet[1]+20&&Math.abs(end[0]-center[0])<Math.max(52,(feet[1]-crown[1])*.31))continue;
 if(end[0]<90)continue;
 g.globalAlpha=Math.min(.93,(1-r/27)*(.8+m));
 path([P(-.62,0),end],'#a4e3ed',1.4);path([P(.18,-.19),end,P(.18,.19)],'#dcfaff',1.5);count++
 }
 cv.dataset.arrows=count;g.globalAlpha=1;
 }else if(k==='dial'&&q.sun){
 const u=q.sun.position.clone().sub(q.sun.target.position),m=Math.hypot(u.x,u.z)||1;
 const a=p.x+dir.x*4.6,b=p.z+dir.z*4.6;
 const P=(x,z)=>project(a+x,ground+.08,b+z);
 const ring=[];for(let i=0;i<=60;i++){let f=i*Math.PI/30;ring.push(P(Math.cos(f)*.81,Math.sin(f)*.81))}
 path(ring,'#ffdea17a',1);
 const len=Math.min(1.45,m/Math.max(.1,u.y)*.53);
 path([P(0,0),P(-u.x/m*len,-u.z/m*len)],'#ffd587',2.6);
 }else if(k==='hat'){
 const a=p.x+dir.x*5.5-right.x*1.04,b=p.z+dir.z*5.5-right.z*1.04;
 const P=(y,r)=>project(a+right.x*r,ground+y+.55*__dg.S.hatK,b+right.z*r);
 path([P(1,0),P(1.55,0)],'#ace8dc',1);
 for(const y of [1,1.55])path([P(y,-.08),P(y,.15)],y===1?'#ffcb83':'#def7ff',2)
 }
 prior=k
}
function start(){if(!frame&&!document.hidden&&window.__dg?.S.cur)frame=requestAnimationFrame(draw)}
setInterval(start,230);
})();

;(()=>{
 const enabled=k=>!document.hidden&&window.__qw?.mode==='walk'&&!window.__dg?.S?.ar&&window.__dg?.S?.cur===k;
 let overlay,timer;
 function paint(tool,x,y,path,color){
  if(!enabled(tool))return;
  if(!overlay){
   overlay=document.createElement('div');overlay.id='sense45';overlay.setAttribute('aria-hidden','true');
   overlay.style.cssText='position:fixed;pointer-events:none;z-index:50;filter:drop-shadow(0 1px 2px #001821);width:94px;height:64px;';
   document.body.append(overlay)
  }
  overlay.style.left=Math.max(0,Math.min(innerWidth-94,x-47))+'px';
  overlay.style.top=Math.max(0,Math.min(innerHeight-64,y-32))+'px';
  overlay.innerHTML='<svg width="94" height="64" viewBox="0 0 94 64" fill="none" stroke="'+color+'" stroke-width="1.25">'+path+'</svg>';
  overlay.hidden=false;overlay.dataset.tool=tool;
  clearTimeout(timer);
  for(const a of overlay.getAnimations())a.cancel();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)overlay.animate([{opacity:.95},{opacity:.85,offset:.56},{opacity:0}],1150);
  timer=setTimeout(()=>overlay.hidden=true,1150)
 }
 function bind(){
  const Q=window.QLens;if(!Q?.buzz||Q.devin45)return;
  const old=Q.buzz;Q.devin45=true;
  Q.buzz=function(p){
   if(enabled('phones')&&Array.isArray(p)&&(p.length===1||p.length===3&&p[1]===60)){
    const left=p.length===3;let path='';
    for(let i=0;i<3;i++){
     const x=18+i*15;
     path+='<path opacity="'+(.96-i*.23)+'" d="M'+x+' 13 Q'+(x-17)+' 32 '+x+' 51"/>'
    }
    paint('phones',left?99:innerWidth-58,innerHeight*.28,'<g transform="'+(left?'translate(8 0)':'translate(86 0) scale(-1 1)')+'">'+path+'</g>','#ffdc9c')
   }
   return old.apply(this,arguments)
  }
 }
 bind();addEventListener('DOMContentLoaded',bind);
 addEventListener('pointerdown',e=>{
  bind();
  if(overlay)overlay.hidden=true;
  if(!enabled('glove')||e.target!==window.__qw.renderer.domElement)return;
  const x=e.clientX,y=e.clientY,cv=e.target;
  // Read a small patch only on touch, immediately after the next scene draw.
  const scene=window.__qw.scene,after=scene.onAfterRender;
  const probe=function(...args){
   scene.onAfterRender=after;clearTimeout(expiry);after.apply(this,args);
   if(!enabled('glove')||args[0].getRenderTarget())return;
   const c=document.createElement('canvas');c.width=42;c.height=6;
   const ctx=c.getContext('2d'),box=cv.getBoundingClientRect(),sx=cv.width/box.width,sy=cv.height/box.height;
   try{
    ctx.drawImage(cv,(x-box.left-28)*sx,(y-box.top-9)*sy,56*sx,18*sy,0,0,42,6);
    const data=ctx.getImageData(0,0,42,6).data;
    let d='';
    for(let j=0;j<6;j++){
     let prev;
     for(let i=0;i<42;i++){
      const l=data[(j*42+i)*4+1];
      const a=Math.max(-5,Math.min(5,(l-(prev??l))*.23));prev=l;
      d+=(i?'L':'M')+(6+i*2)+' '+(12+7*j-a).toFixed(1)
     }
    }
    paint('glove',x,y-54,'<path d="'+d+'"/>','#a8f2e9')
   }catch{}
  };
  const expiry=setTimeout(()=>{if(scene.onAfterRender===probe)scene.onAfterRender=after},400);
  scene.onAfterRender=probe
 },{capture:true,passive:true})
})();
