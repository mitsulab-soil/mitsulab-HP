// Omiya. Procedural relief and light only; no replacement of PLATEAU geometry.
// Shared materials keep their original weathering, stencil and canopy passes.
(()=>{
 if(window.omiyaSurface?.refresh)return;
 const once=new WeakSet();
 const report={road:0,bark:0,wall:0};window.omiyaSurface=report;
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
  float omV=omNoise(omP*vec2(21.,3.4));
  float omPatch=omNoise(omP*vec2(5.8,4.));
  float omRoot=(1.-smoothstep(.19,1.68,omLocal.y))*(.4+.6*omPatch);
  float omFissure=1.-smoothstep(.08,.38,omV);
  vec3 omTone=mix(vec3(.84,.82,.78),vec3(1.33,1.28,1.21),omPatch);
  omTone*=1.-.40*omFissure-.22*omRoot;
  diffuseColor.rgb*=mix(vec3(1.),omTone,omD);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.114,.147,.052),omRoot*omD*.34);
 }`;
 const road=`
 {
  vec2 omP=omLocal.xz;
  float omDistance=length(vViewPosition);
  float omDetail=1.-smoothstep(3.,15.,omDistance);
  float omSun=omNoise(omP*.81)+.32*omNoise(omP*4.4);
  float omGap=smoothstep(.74,.98,omSun);
  float omChip=omNoise(omP*72.)-.5;
  vec3 omTone=mix(vec3(.83,.865,.925),vec3(1.28,1.20,1.06),omGap);
  diffuseColor.rgb*=mix(vec3(1.),omTone,1.-smoothstep(14.,54.,omDistance))*(1.+.39*omDetail*omChip);
 }`;
 function treat(mat,kind){
  if(!mat||once.has(mat))return;
  once.add(mat);report[kind]++;
  const hook=mat.onBeforeCompile,signature=mat.customProgramCacheKey();
  if(signature.includes('|omiya1215-'))return;
  mat.onBeforeCompile=function(sh,r){
   hook.call(this,sh,r);
   if(kind==='bark'&&sh.vertexShader.includes('vBp = position;')&&sh.vertexShader.includes('vec2 bu = vec2(')){
    const offset=`
float omPhase=0.;
#ifdef USE_INSTANCING
 omPhase=fract(dot(instanceMatrix[3].xz,vec2(.38196601,.08123401)));
#endif
`;
    sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n'+offset)
       .replace('vBp = position;', 'vBp = position + vec3(0.,omPhase/.55,0.);')
       .replace('position.y * .55);','position.y * .55 + omPhase);');
   }
   if(kind==='wall'){
    if(!sh.fragmentShader.includes('varying float vTop'))return;
    sh.fragmentShader=rough+"\n"+sh.fragmentShader.replace('#include <opaque_fragment>',wall+'\n#include <opaque_fragment>');
   }else{
    sh.vertexShader='varying vec3 omLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n omLocal=position;');
    sh.fragmentShader='varying vec3 omLocal;\n'+rough+"\n"+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='road'?road:bark));
   }
  };
  mat.customProgramCacheKey=()=>signature+'|omiya1215-'+kind+(kind==='bark'?'-phase1':'');mat.needsUpdate=true
 }
 function scan(parent){
  parent.traverse(o=>{
   const m=o.material;if(!o.isMesh||!m||Array.isArray(m))return;
   if(o.isInstancedMesh&&m.userData?.barkUV)treat(m,'bark');
   else if(o.renderOrder===-1&&m.isMeshStandardMaterial&&m.stencilWrite&&/^(?:granite_[a-z]+|sidewalk|asphalt_(?:dark|light)|gravel|bed|roots|stone|sand|concrete|washed)\|/.test(o.name))treat(m,'road')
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
