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
window.omiyaLessons=lessons;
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
 const line=title+'　'+({lantern:'光の筋は低い方へ（標高からの推定）',dial:'金は太陽、青は影（模式）',hat:'翼果を目で追う（仮想の標本）',glasses:'花の中心へ向かう模様（仮想の標本）'}[s.cur]||lessons[s.cur][i]);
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
})();
;(()=>{
 const enabled=k=>!document.hidden&&window.__qw?.mode==='walk'&&!window.__dg?.S?.ar&&window.__dg?.S?.cur===k;
 let node,serial=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function stop(){
  serial++;
  if(!node)return;
  node.removeFromParent();node.geometry.dispose();node.material.dispose();node=null
 }
 async function show(k,u,v,near){
  stop();const token=serial,q=window.__qw;
  const T=await import('./web/vendor/hikawa-runtime-170-355.js');
  if(token!==serial||!enabled(k))return;
  const touch=k==='glove',cam=q.camera,ray=new T.Raycaster();
  ray.setFromCamera({x:u,y:v},cam);ray.far=32;
  let center=ray.ray.at(touch?3:3.6-1.6*near,new T.Vector3()),n=ray.ray.direction.clone().negate();
  if(touch){
   const targets=[],sphere=new T.Sphere();
   q.world.traverseVisible(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry?.boundingSphere||o.material?.transparent||o.geometry.attributes.position.count>100000)return;
    sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
    if(sphere.distanceToPoint(cam.position)<32&&ray.ray.intersectsSphere(sphere))targets.push(o)
   });
   const hit=ray.intersectObjects(targets,false)[0];
   if(hit?.face){
    center.copy(hit.point);
    n.copy(hit.face.normal).applyNormalMatrix(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld));
    if(n.dot(ray.ray.direction)>0)n.negate()
   }
  }
  const unit=center.distanceTo(cam.position)*Math.tan(cam.fov*Math.PI/360)*2/innerHeight;
  const geo=new T.BufferGeometry(),rows=touch?12:8,steps=48,attr=new T.Float32BufferAttribute(new Float32Array(rows*steps*6),3);
  geo.setAttribute('position',attr);attr.setUsage(T.DynamicDrawUsage);
  const mat=new T.LineBasicMaterial({color:touch?0xa0fff3:0xffdf9a,transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
  node=new T.LineSegments(geo,mat);node.name='contact46-'+k;node.frustumCulled=false;node.renderOrder=16;
  node.position.copy(center).addScaledVector(n,unit*2);
  node.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
  node.scale.setScalar(unit*(touch?.76:1));q.scene.add(node);
  const start=performance.now(),length=touch?1700:3200;
  function draw(now){
   if(token!==serial)return;
   const age=(now-start)/length;if(!enabled(k)||age>=1){stop();return}
   const phase=motion.matches?.3:age;
   mat.opacity=.90*Math.min(1,(1-age)*4);
   let i=0;
   for(let j=0;j<rows;j++){
    let px,py,pz;
    for(let a=0;a<=steps;a++){
     const f=a/steps-.5;let x,y,z;
     if(touch){
      x=f*132;y=(j-(rows-1)/2)*8;
      const r=Math.hypot(x,y),wave=Math.exp(-Math.pow((r-phase*109)/17,2));
      z=(5+Math.sin(.3*x+.8*j)*2)*wave+1.7*Math.cos(.66*x+j*1.2);
      y+=z*.6;
     }else{
      const wave=(phase*1.8+j/rows)%1,ang=f*2.18;
      x=Math.sign(u)*((1-Math.cos(ang))*(15+wave*65)-wave*94);
      y=Math.sin(ang)*(11+wave*74);
      z=wave*78+Math.sin(ang*3+phase*6)*3;
     }
     if(a){attr.setXYZ(i++,px,py,pz);attr.setXYZ(i++,x,y,z)}
     px=x;py=y;pz=z
    }
   }
   attr.needsUpdate=true;requestAnimationFrame(draw)
  }
  draw(start)
 }
 function bind(){
  const Q=window.QLens;if(!Q?.buzz||Q.echo46)return;
  const old=Q.buzz;Q.echo46=true;
  Q.buzz=function(p){
   if(enabled('phones')&&Array.isArray(p)&&(p.length===1||p.length===3&&p[1]===60)){
    show('phones',p.length===3?-.57:.57,.57,Math.max(0,Math.min(1,(p[0]-18)/40))).catch(stop)
   }
   return old.apply(this,arguments)
  }
 }
 bind();addEventListener('DOMContentLoaded',bind);
 addEventListener('pointerdown',e=>{
  bind();
  if(!enabled('glove')||e.target!==window.__qw.renderer.domElement)return;
  const b=e.target.getBoundingClientRect();
  show('glove',(e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height,0).catch(stop)
 },{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
})();

;(()=>{
// Elevation is interpolated from the town's 25 m samples. Paths illustrate slope, not runoff.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let mesh,material,frame=0,loading=false,origin,prev=0,stamp=0;
const active=()=>!document.hidden&&window.__qw?.ready&&__qw.mode==='walk'&&window.__dg?.S?.cur==='lantern'&&!__dg.S.ar;
function slope(x,z){
 const e=__dg.elevAt,a=e(x-6,z),b=e(x+6,z),c=e(x,z-6),d=e(x,z+6);
 if(![a,b,c,d].every(Number.isFinite))return;
 const m=Math.hypot(a-b,c-d);if(m<.018)return;
 return [(a-b)/m,(c-d)/m,m]
}
function build(T){
 const geom=new T.BufferGeometry();
 material=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{time:{value:0},eye:{value:new T.Vector3()}},
 vertexShader:`attribute vec3 trace;varying vec3 u;varying float dist;
 uniform vec3 eye;
 void main(){u=trace;dist=length(position.xz-eye.xz);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float time;varying vec3 u;varying float dist;
 void main(){
 float t=fract(u.x-time*.38+u.z);
 float edge=1.-smoothstep(.58,1.,abs(u.y));
 float streak=smoothstep(.54,.99,t)*(1.-smoothstep(.975,1.,t));
 float tail=sin(3.14159*u.x);
 float a=(.19+.79*streak)*edge*tail*smoothstep(1.4,3.,dist)*(1.-smoothstep(11.,24.,dist));
 vec3 c=mix(vec3(.18,.75,.81),vec3(.96,1.,.91),streak);
 gl_FragColor=vec4(c,a);
 }`});
 mesh=new T.Mesh(geom,material);mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.renderOrder=9;mesh.name='OmiyaSlope46';mesh.visible=false;__qw.scene.add(mesh);
 const max=440*2*11;
 const pos=new T.Float32BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage),uv=new T.Float32BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage);
 geom.setAttribute('position',pos);geom.setAttribute('trace',uv);
 const idx=[];for(let i=0;i<max;i+=22)for(let j=i;j<i+20;j+=2)idx.push(j,j+1,j+2,j+1,j+3,j+2);
 geom.setIndex(idx);
}
function layout(p){
 const geo=mesh.geometry,{position,trace}=geo.attributes,base=__dg.elevAt(p.x,p.z);
 if(base==null){geo.setDrawRange(0,0);return}
 const gx=Math.round(p.x/2.5),gz=Math.round(p.z/2.5);
 let n=0;
 for(let i=gx-10;i<=gx+10;i++)for(let j=gz-10;j<=gz+10;j++){
 const seed=Math.sin(i*73+j*31)*2741.19,phase=seed-Math.floor(seed);
 let x=i*2.5+.7*Math.sin(j*5+i),z=j*2.5+.8*Math.sin(i*1.3+j*7);
 if(Math.hypot(x-p.x,z-p.z)>25)continue;
 const s=slope(x,z);if(!s)continue;
 const len=2.1+phase*1.65;
 let y0=__qw.groundAt(x,z),y1=__qw.groundAt(x+s[0]*len,z+s[1]*len);
 if(!Number.isFinite(y0+y1)||Math.abs(y0-y1)>.52)continue;
 for(let k=0;k<=10;k++){
 const f=k/10,dx=x+s[0]*len*f,dz=z+s[1]*len*f;
 const y=y0+(y1-y0)*f+.065+.045*Math.sin(Math.PI*f),r=.049+.041*f;
 for(const sign of [-1,1]){
 position.setXYZ(n,dx+s[1]*sign*r,y,dz-s[0]*sign*r);
 trace.setXYZ(n++,f,sign,phase);
 }
 }
 }
 geo.setDrawRange(0,n/22*60);position.needsUpdate=trace.needsUpdate=true;
 origin=p.clone()
}
function tick(t){
 frame=0;if(!active()){if(mesh)mesh.visible=false;origin=null;return}
 frame=requestAnimationFrame(tick);
 if(t-prev<32)return;prev=t;
 const p=__qw.CAM.pos;
 if(!origin||Math.abs(origin.x-p.x)>4||Math.abs(origin.z-p.z)>4){
 if(t-stamp<220)return;stamp=t;layout(p)
 }
 mesh.visible=true;material.uniforms.eye.value.copy(p);material.uniforms.time.value=reduced.matches?0:t/1000
}
function wake(){
 if(frame||loading||!active())return;
 if(mesh){frame=requestAnimationFrame(tick);return}
 loading=true;import('three').then(T=>{build(T);loading=false;wake()}).catch(e=>console.warn('slope',e))
}
setInterval(wake,200);document.addEventListener('click',wake);document.addEventListener('visibilitychange',wake);
})();

// Interpretive field specimens, not a plant survey. Fixed world coordinates along the approach.
// 2026-12-20 実寸に（強調しない）：花の径は 9 cm ほど、ミツバチの体長は 1.4 cm ほど、翼果の羽は 1 枚 4 cm ほど。
;(()=>{
const rm=matchMedia('(prefers-reduced-motion: reduce)');
let pending=false,mesh,tmp,color,group=[],origin,frame,last=0,prev;
let lead=[],worn=null,markT=0,markEl,markI=-1;const marked={};
function key(){const s=window.__dg?.S;return !document.hidden&&window.__qw?.mode==='walk'&&!s?.ar&&['glasses','hat'].includes(s?.cur)?s.cur:null}
function tick(ms){
 frame=0;
 const mode=key(),q=window.__qw;
 if(!mode){if(mesh)mesh.visible=false;prev=null;worn=null;if(markEl)markEl.style.opacity=0;return}
 frame=requestAnimationFrame(tick);if(ms-last<48)return;last=ms;
 const p=q.CAM.pos;
 if(mode!==worn){
   // 2026-12-20 実寸のまま気づけるように：身につけた時の視線の先 2.6〜6 m の足もとに、道の左右へ置く（強調はしない）
   worn=mode;lead=[];
   const f=q.camera.getWorldDirection(tmp.position),l=Math.hypot(f.x,f.z)||1,fx=f.x/l,fz=f.z/l;
   [[2.6,-.62],[3.3,.74],[4.4,-1.05],[5.2,1.18],[6.1,-.5]].forEach(([a,b],i)=>{
     const x=p.x+fx*a-fz*b,z=p.z+fz*a+fx*b,y=q.groundAt(x,z);
     if(Number.isFinite(y))lead.push([x,y,z,i*1.7+.4])
   });
   if(mode==='glasses'&&!marked[mode]&&lead.length){marked[mode]=1;markT=ms+2600;markI=-1}
 }
 if(!origin||origin.distanceToSquared(p)>16||mode!==prev){
   origin=p.clone();prev=mode;group=[];
   const cl=q.D().cl;
   for(let i=2;i<cl.length-1;i+=2){
    const [x,y,z,d]=cl[i],n=cl[i+1],dx=n[0]-x,dz=n[2]-z,l=Math.hypot(dx,dz);
    if(!l||Math.hypot(x-p.x,z-p.z)>28)continue;
    const side=i%4?1:-1,off=side*(1.02+.28*Math.sin(d));
    const a=x-off*dz/l,b=z+off*dx/l;
    group.push([a,q.groundAt(a,b),b,d])
   }
   mesh.visible=true
 }
 let j=0;
 const t=rm.matches?0:ms*.001;
 function put(x,y,z,u,v,w,hex,ax=0,ay=0,az=0){
   tmp.position.set(x,y,z);tmp.rotation.set(ax,ay,az,'YXZ');tmp.scale.set(u,v,w);tmp.updateMatrix();
   mesh.setMatrixAt(j,tmp.matrix);mesh.setColorAt(j++,color.setHex(hex))
 }
 for(const [x,y,z,d] of lead.concat(group)){
  if(j>1730)break;
  if(mode==='glasses'){
   for(let m=0;m<5;m++){
    const a=x+.18*Math.sin(m*2+d),b=z+.28*Math.cos(m*2+d),h=.43+.17*Math.sin(m*2+d),f=y+h;
    put(a,y+h*.5,b,.011,h*.53,.011,0x4a874d);
    put(a+.02,y+h*.5,b,.06,.017,.02,0x8aae55,0,d,.51);
    const theta=(d%4>0?.4:-.4)+(m===1?Math.PI:0);
    for(let k=0;k<7;k++){
     const ang=k*6.283185/7,s=Math.sin(ang),c=Math.cos(ang);
     put(a+.047*c*Math.cos(theta),f+.047*s,b-.047*c*Math.sin(theta),.04,.019,.008,0xe4ff7f,0,theta,ang);
     put(a+.028*c*Math.cos(theta)+.007*Math.sin(theta),f+.028*s,b-.028*c*Math.sin(theta)+.007*Math.cos(theta),.02,.008,.005,0x4a2384,0,theta,ang)
    }
    put(a,f,b,.016,.016,.017,0xff910e)
   }
   const phase=t*1.34+d,ex=x+.23*Math.cos(phase),ez=z+.25*Math.sin(phase),ey=y+.59+.105*Math.sin(t*3+d);
   put(ex,ey,ez,.004,.0036,.0068,0xe7a51b,0,-phase);
   put(ex,ey,ez,.0041,.0039,.0015,0x201a09,0,-phase);
   for(const s of [-1,1])put(ex+s*.0046,ey+.0044,ez,.0062,.001,.0029,0xe7f6fa,0,0,s*(.7+.48*Math.sin(31*t)))
  }else{
   // A child-height sight line through paired, falling winged seeds.
   for(let m=0;m<9;m++){
    const age=(t*.18+m/9+(d%1)+1)%1,ang=d+t*5+m;
    const a=x+Math.sin(ang*.41)*1.07,b=z+.32*Math.cos(ang*.55),h=y+1.96*(1-age);
    const scale=.2*Math.min(1,age*8,(1-age)*9);
    for(const s of [-1,1]){
     put(a+s*.062*scale*Math.cos(ang),h+.04*scale,b-s*.062*scale*Math.sin(ang),.093*scale,.03*scale,.01*scale,0xffcc69,0,ang,s*.55);
     put(a+s*.012*scale*Math.cos(ang),h,b-s*.012*scale*Math.sin(ang),.021*scale,.022*scale,.019*scale,0x885c24)
    }
   }
  }
 }
 mesh.count=j;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 // 視線を誘う細い印（道具ごとに一度だけ・2.6 秒）
 if(ms<markT&&lead[0]){
   const head=o=>tmp.position.set(o[0]+.18*Math.sin(o[3]),o[1]+.43+.17*Math.sin(o[3]),o[2]+.28*Math.cos(o[3]));
   if(markI<0){let best=9;lead.forEach((o,i)=>{const u=head(o).project(q.camera),c=u.z<1&&Math.abs(u.x)<.82&&u.y>-.55&&u.y<.8?Math.abs(u.x)*1.4+Math.abs(u.y+.15):9;if(c<best){best=c;markI=i}});if(markI<0){markT=0;if(markEl)markEl.style.opacity=0;return}}
   const L=lead[markI];
   if(!markEl){markEl=document.createElement('i');markEl.id='om20Mark';markEl.setAttribute('aria-hidden','true');document.body.append(markEl)}
   const v=head(L).project(q.camera),k=1-(markT-ms)/2600;
   const ok=v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;
   markEl.style.transform='translate('+((v.x+1)*innerWidth*.5-23)+'px,'+((1-v.y)*innerHeight*.5-23)+'px) scale('+(rm.matches?1:2.1-1.1*Math.min(1,k*2.4))+')';
   markEl.style.opacity=ok?Math.min(1,k*8,(1-k)*4):0
 }else if(markEl)markEl.style.opacity=0
}
async function start(){
 if(!key()||frame||pending||!window.__qw?.ready)return;
 if(!mesh){
 pending=true;
 try{
 const T=await import('three');
 mesh=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({roughness:.78}),1800);
 mesh.name='vision46';mesh.frustumCulled=false;mesh.visible=false;mesh.count=0;mesh.raycast=()=>{};
 tmp=new T.Object3D();color=new T.Color();window.__qw.scene.add(mesh)
 }finally{pending=false}
 }
 frame=requestAnimationFrame(tick)
}
setInterval(start,230);document.addEventListener('click',start)
})();

;(()=>{
 let cv,g,frame=0,last=0,sample=null,track=[],sunDir,load,pt;
 function wake(){
  if(frame||document.hidden||window.__dg?.S.cur!=='dial')return;
  load??=import('./web/kit/sunpos.js?v=1qv').then(m=>sunDir=m.sunDir).catch(()=>{});
  frame=requestAnimationFrame(draw)
 }
 function draw(t){
  frame=0;
  const q=window.__qw,s=window.__dg?.S,w=s?.sweep;
  if(document.hidden||s?.cur!=='dial'||s.ar||q?.mode!=='walk'||!q.sun||!w){if(cv)cv.hidden=true;return}
  frame=requestAnimationFrame(draw);if(t-last<38)return;last=t;
  if(!cv){
   cv=document.createElement('canvas');cv.id='sun46';cv.setAttribute('aria-hidden','true');
   cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:23';
   document.body.append(cv);g=cv.getContext('2d');pt=q.camera.position.clone()
  }
  if(sunDir&&sample!==w){
   sample=w;track=[];
   const cfg=window.DOUGU;
   for(let i=0;i<=72;i++)track.push(sunDir(cfg?.lat??35.9165,cfg?.lon??139.6297,new Date(+w.base+(w.a+(w.b-w.a)*i/72)*36e5),3))
  }
  cv.hidden=false;
  const W=innerWidth,H=innerHeight,d=Math.min(1.6,devicePixelRatio);
  if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const cam=q.camera,v=cam.getWorldDirection(pt),norm=Math.hypot(v.x,v.z)||1;
  const fx=v.x/norm,fz=v.z/norm,dist=Math.max(4.65,1.56/Math.tan(cam.fov*Math.PI/360));
  const side=W<650?.15:.26,x=cam.position.x+fx*dist+fz*side,z=cam.position.z+fz*dist-fx*side,y=q.CAM.pos.y-1.49;
  const R=Math.min(1.75,dist*Math.tan(cam.fov*Math.PI/360)*cam.aspect*(W<650?.40:.55));
  const proj=(a,b,c)=>{pt.set(x+a*R,y+b*R,z+c*R).project(cam);return [(pt.x+1)*W*.5,(1-pt.y)*H*.5]};
  const center=proj(0,0,0);
  if(center[1]<H*.35||center[1]>H*.88)return;
  const line=(arr,col,l)=>{g.beginPath();arr.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.strokeStyle=col;g.lineWidth=l;g.stroke()};
  const disc=([a,b],r,c)=>{g.beginPath();g.arc(a,b,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const S=q.sun.position.clone().sub(q.sun.target.position).normalize();
  const light=proj(S.x,S.y,S.z),tip=proj(0,.14,0),k=-Math.min(.14/Math.max(.05,S.y),1.01),shadow=proj(k*S.x,0,k*S.z);
  const rim=[];
  for(let i=0;i<=72;i++){
   const f=i*Math.PI/36,a=Math.sin(f),b=Math.cos(f),p=proj(a,0,b);
   rim.push(p);if(i%3===0)line([proj(.94*a,0,.94*b),p],'#bee7e6a8',1)
  }
  line(rim,'#c4ebed82',1);
  const arc=track.map(u=>proj(u.x,u.y,u.z));
  line(arc,'#41271090',2.8);line(arc,'#ffdaa5d8',1);
  arc.forEach((p,i)=>{if(!(i%6))disc(p,1.6,'#ffe7c3')});
  g.setLineDash([3,5]);line([light,tip],'#ffdea499',1);g.setLineDash([]);
  line([center,shadow],'#031926dd',6);line([center,shadow],'#e3fbffbb',1.2);
  line([center,tip],'#fff1bc',2);disc(shadow,2.7,'#b2edf1');disc(tip,2.6,'#ffdfaf');
  const halo=g.createRadialGradient(...light,0,...light,24);
  halo.addColorStop(0,'#fff7da');halo.addColorStop(.26,'#ffaf43c9');halo.addColorStop(1,'#ff9d2e00');
  disc(light,24,halo);disc(light,5.3,'#fff7d9')
 }
 document.addEventListener('click',wake);setInterval(wake,230)
})();

;(()=>{
const style=document.createElement('style');
style.textContent=`
body[data-mode=walk]:not(.dgAR) #dgInfo[data-compact] .ln,body[data-mode=walk]:not(.dgAR) #dgInfo[data-compact] .q[data-field],body[data-mode=walk]:not(.dgAR) #dgInfo[data-compact] #dgCam{display:none!important}
body[data-mode=walk]:not(.dgAR) #dgInfo[data-compact]:has(.q[data-field]){display:flex!important;gap:10px;align-items:center;top:calc(12px + env(safe-area-inset-top))!important;left:12px!important;padding:0 5px 0 12px!important}
#dgInfo #learn46{border:0!important;padding:0!important;margin:0!important;min-width:44px;min-height:44px;display:inline-grid!important;place-items:center;color:#e4f8ef;background:none!important;font:19px Georgia,serif!important;cursor:pointer}
#dgInfo #learn46[hidden]{display:none!important}
`;
document.head.append(style);
let old=null,open=false,button;
function sync(){
 const info=document.getElementById('dgInfo'),s=window.__dg?.S;
 if(!s||!info)return;
 const k=s.ar||window.__qw?.mode!=='walk'?null:s.cur;
 if(!button){
 button=document.createElement('button');button.id='learn46';button.type='button';button.hidden=true;
 info.append(button);button.onclick=()=>{open=!open;old=undefined;sync()}
 }
 if(k===old)return;
 old=k;button.hidden=!k;info.toggleAttribute('data-compact',!!k&&!open);
 button.textContent=open?'×':'ⓘ';button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'説明を閉じる':'道具の説明と現地モードを開く')
}
setInterval(sync,220);document.addEventListener('click',sync);
})();

/* 2026-12-20 体験して直した所（Claude Code）。
   1 道具を身につけた瞬間、いまいる地点で「どこを見るか」を一行だけ出す（8 秒で引く。別の地点に着いたらその地点の一行）。
   2 同じ道具を 24 秒ほど使うと（または外したとき）、画面の外で確かめる問いを一つと、つぎに合う道具を一つ（道具ごとに一度だけ）。
   3 道具の名の札の暗い板を外し、字の影で読ませる。スマホで札が鳥居の上へ下がるのを止める。 */
;(()=>{
const ASK={
 glasses:'外の赤い花や看板は、ミツバチにはどう見えている？',
 phones:'夕方の空に、コウモリは飛んでいる？',
 dial:'いま、自分の影はどちらに伸びている？',
 lantern:'この道は、どちらへ下っている？ 足の裏で確かめて。',
 hat:'子どもの目の高さでは、何が見えなくなる？',
 glove:'いちばんざらざらしていそうな壁に、本当に触れてみて。'
};
const NEXT={
 glasses:['glove','つぎは さわれるグローブ。色のつぎは、手ざわりで木肌を。'],
 glove:['phones','つぎは ききみみヘッドホン。手のつぎは、耳をこずえへ。'],
 phones:['dial','つぎは ときのダイヤル。コウモリが飛びはじめる、日の入りのころの影を。'],
 dial:['lantern','つぎは じかんランタン。影の落ちる地面の、高い低いを。'],
 lantern:['hat','つぎは なりきりぼうし。低い目で、坂の向きを見直す。'],
 hat:['glasses','つぎは いきものメガネ。低い目のつぎは、ミツバチの色で。']
};
const SHADOW='0 0 2px #000,0 0 4px #000,0 1px 7px #000,0 0 12px rgba(0,0,0,.92),0 0 24px rgba(0,0,0,.75)';
const css=document.createElement('style');css.id='om1220';
css.textContent=`
html body[data-mode="walk"]:not(.dgAR) #dgInfo#dgInfo:has(.q[data-field]){background:none!important;text-shadow:${SHADOW}!important}
html body[data-mode="walk"]:not(.dgAR) #dgInfo#dgInfo:has(.q[data-field]) b{font-weight:700;font-size:16.5px;-webkit-text-stroke:3px rgba(0,8,12,.78);paint-order:stroke fill}
html body[data-mode="walk"]:not(.dgAR) #dgInfo#dgInfo:has(.q[data-field]) .ln,html body[data-mode="walk"]:not(.dgAR) #dgInfo#dgInfo:has(.q[data-field]) .q{font-weight:600!important;-webkit-text-stroke:2.5px rgba(0,8,12,.74);paint-order:stroke fill}
html body[data-mode="walk"]:not(.dgAR) #dgInfo#dgInfo[data-compact]:has(.q[data-field]){top:calc(12px + env(safe-area-inset-top))!important;left:calc(12px + env(safe-area-inset-left))!important}
html body[data-mode="walk"]:not(.dgAR):has(#dgInfo[data-compact]) #hud .brand{opacity:0!important}
#om20Cue{position:fixed;z-index:62;margin:0;pointer-events:none;left:50%;transform:translateX(-50%);width:max-content;max-width:min(700px,calc(100vw - 48px));text-align:center;bottom:calc(116px + env(safe-area-inset-bottom));
 color:#fff4dc;font:700 18px/1.65 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif;-webkit-text-stroke:3px rgba(0,8,12,.8);paint-order:stroke fill;text-shadow:${SHADOW};text-wrap:balance;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
#om20Cue.on{opacity:1;visibility:visible;transition:opacity .06s}
#om20Cue .w{display:block;font-size:13.5px;letter-spacing:.14em;color:#c9f0f8}
#om20Cue .n{display:block;margin-top:3px;font-size:14.5px;font-weight:600;color:#def3f7}
body.dgAR #om20Cue,body.dgHideAll #om20Cue,body:not([data-mode="walk"]) #om20Cue{display:none}
/* 一行・問いが出ている間は、同じ場所の字幕と、待つと出る全体の問いを引く（重ねない） */
html body:has(#om20Cue.on) #caption,html body:has(#om20Cue.on) #szAoi{opacity:0!important;transition:opacity .12s!important}
html body #qMini#qMini{opacity:1!important}html body #qMini#qMini canvas{display:block!important}html body #qMini#qMini :not(canvas){font-weight:600!important;color:#f2f8fb!important;-webkit-text-stroke:2.5px rgba(0,8,12,.78);paint-order:stroke fill;text-shadow:${SHADOW}!important}
html body:has(#sndTag:not([hidden]):not(:empty)) #toast{translate:0 -12px!important}
#om20Mark{position:fixed;left:0;top:0;z-index:25;width:46px;height:46px;box-sizing:border-box;border:1px solid #fff4dc;border-radius:50%;box-shadow:0 0 0 1px rgba(0,8,12,.55),inset 0 0 0 1px rgba(0,8,12,.4);pointer-events:none;opacity:0;will-change:transform,opacity}
@media(max-width:640px){html body:has(#om20Cue.on) .tsg{opacity:0!important;pointer-events:none!important;transition:opacity .12s!important}#om20Cue{left:calc(72px + env(safe-area-inset-left));right:calc(14px + env(safe-area-inset-right));transform:none;width:auto;max-width:none;bottom:calc(112px + env(safe-area-inset-bottom));font-size:16px;line-height:1.6;-webkit-text-stroke-width:2.6px}#om20Cue .w{font-size:12.5px}#om20Cue .n{font-size:13.5px}
 html body[data-mode="walk"]:not(.dgAR) #dgInfo#dgInfo:has(.q[data-field]) b{font-size:15.5px}}
@media(prefers-reduced-motion:reduce){#om20Cue,#om20Cue.on{transition:none}}
@media print{#om20Cue,#om20Mark{display:none}}`;
document.head.append(css);
let cue,cur=null,wornAt=0,until=0,stop=-1,invited=null;const asked={};
function box(){
 if(!cue){cue=document.createElement('p');cue.id='om20Cue';cue.setAttribute('aria-live','polite');document.body.append(cue)}
 return cue
}
// 一行・問いを置く高さ：字幕の位置を基準に、時刻の知らせ・音の札・「次へ」の札・道具の列と重なるなら、その上へ
const vis=e=>{if(!e||e.hidden)return null;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return null;const r=e.getBoundingClientRect();return r.width>1&&r.height>1?r:null};
function place(){
 const el=cue;if(!el)return;
 const H=innerHeight,mob=innerWidth<=640,c=document.getElementById('caption')?.getBoundingClientRect();
 let B=c&&c.height&&c.top>H*.5?H-c.bottom:mob?112:116;B=Math.min(Math.max(B,64),H*.4);
 const me=el.getBoundingClientRect(),h=me.height;
 const obs=['#toast','#sndTag','.tsg','#dgShelf','#qS6'].map(s=>vis(document.querySelector(s))).filter(r=>r&&r.right>me.left-4&&r.left<me.right+4&&r.top>H*.3);
 for(let n=0;n<5;n++){
  const top=H-B-h,bot=H-B,o=obs.find(r=>r.bottom>top-6&&r.top<bot+6);
  if(!o)break;B=H-o.top+8
 }
 const v=(B<H*.62?B:mob?112:116)+'px';if(el.style.bottom!==v)el.style.bottom=v
}
function put(parts,ms){
 const el=box();el.textContent='';
 for(const [cls,text] of parts){const s=document.createElement('span');if(cls)s.className=cls;s.textContent=text;el.append(s)}
 place();
 until=performance.now()+ms;el.classList.add('on')
}
function near(){
 const q=window.__qw,p=q.CAM.pos,stops=q.D().starts,d=o=>Math.hypot(o.x-p.x,o.z-p.z);
 let i=0;stops.forEach((o,j)=>{if(d(o)<d(stops[i]))i=j});
 if(stop>=0&&stops[stop]&&d(stops[stop])-d(stops[i])<5)i=stop;
 return i
}
function look(k,i){
 const L=window.omiyaLessons?.[k]?.[i];if(!L)return;
 const name=window.__qw.D().starts[i].name.replace('中区間（石の道）','石の道').replace('氷川神社（楼門）','楼門');
 put([['w',name],['',L]],8000)
}
function uninvite(){if(invited){delete invited.dataset.invite;invited=null}}
function ask(k){
 asked[k]=1;put([['w','画面の外で'],['',ASK[k]],['n',NEXT[k][1]]],12000);
 uninvite();invited=document.querySelector('#dgShelf [data-k="'+NEXT[k][0]+'"]');if(invited)invited.dataset.invite=''
}
function sync(){
 const q=window.__qw,s=window.__dg?.S;if(!q?.ready||!s||!q.CAM||!q.D)return;
 const now=performance.now(),k=q.mode==='walk'&&!s.ar&&ASK[s.cur]?s.cur:null;
 if(k!==cur){
  const prev=cur,worn=now-wornAt;cur=k;
  if(k){wornAt=now;stop=near();look(k,stop)}
  else if(prev&&!asked[prev]&&worn>4000&&q.mode==='walk'&&!s.ar)ask(prev);
  else until=0
 }else if(k){
  const i=near();
  if(i!==stop){stop=i;look(k,i)}
  else if(!asked[k]&&now-wornAt>24000&&now>until&&!document.querySelector('#szAoi.on'))ask(k)
 }
 if(cue){
  const open=document.getElementById('learn46')?.getAttribute('aria-expanded')==='true';
  cue.classList.toggle('on',now<until&&!(cur&&open));if(now<until)place()
 }
}
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('#dgShelf'))uninvite()},true);
document.addEventListener('click',e=>{if(e.target.closest?.('#dgShelf,#learn46')){sync();requestAnimationFrame(sync);setTimeout(sync,70)}});
setInterval(sync,200);
new MutationObserver(()=>{if(cue?.classList.contains('on'))requestAnimationFrame(place)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class'],childList:true});
})();
