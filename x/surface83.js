// Fine relief follows the surface in world metres. Keep the original UVs, lighting and time of day.
(()=>{
 const seen=new WeakSet();
 const stats=window.walkSurfaces={road:0,bark:0,wall:0,leaf:0};
 function roadTone(t){return /roads|asphalt|walkway|pave_/.test(t)}
 function detail(o,m){
  if(!m?.isMeshStandardMaterial||seen.has(m)||o.isSkinnedMesh||m.map?.isVideoTexture)return;
  const tag=[o.name,m.name,m.map?.image?.src?.split('/').pop()].join(' ').toLowerCase();
  const kind=/bark|trunk|cedar|wood|plank/.test(tag)?'bark':/leaf|leaves/.test(tag)?'leaf':/asphalt|pave|roads|walkway|granite|cobble|concrete|gravel|ground0|sidewalk/.test(tag)?'road':/stone|plaster|brick|tile|wall|rock_surface/.test(tag)?'wall':null;
  if(!kind)return;
  if(!m.map||m.transparent){
    if(!/_(bark|leaf)$/.test(tag.trim()))return;
    seen.add(m);stats[kind]++;
    if(kind==='bark'){m.color.multiplyScalar(.80);m.normalScale?.multiplyScalar(1.25)}
    else m.color.multiplyScalar(.93);
    return;
  }
  seen.add(m);stats[kind]++;
  if(kind==='leaf'){m.color.multiplyScalar(.77);return}
  if(location.pathname.includes('/12/')){
    if(kind==='bark')m.color.multiplyScalar(1.65);
    if(kind==='wall'&&m.color.r<.06)m.color.multiplyScalar(1.75);
    if(tag.includes('roads'))m.color.multiplyScalar(1.32);
    if(tag.includes('plaster')||kind==='bark'){
     m.emissive.copy(m.color).multiplyScalar(.18);
     m.emissiveMap=m.map;
    }
  }
  if(roadTone(tag))m.color.multiplyScalar(/roads/.test(tag)?1.58:1.16);
  const road=kind==='road',wood=kind==='bark',old=m.onBeforeCompile,key=m.customProgramCacheKey();
  if(m.normalMap&&m.normalScale&&Math.abs(m.normalScale.x)<1)m.normalScale.multiplyScalar(1.14);
  m.onBeforeCompile=function(s,r){
   old.call(this,s,r);
   if(s.vertexShader.includes('walkPos83')||!s.vertexShader.includes('#include <project_vertex>')||!s.fragmentShader.includes('#include <normal_fragment_maps>'))return;
   s.vertexShader='varying vec3 walkPos83;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    walkPos83=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz+cameraPosition;
   `);
   s.fragmentShader='varying vec3 walkPos83;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    #ifdef USE_MAP
    {
     vec3 nw83=abs((vec4(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),0.)*viewMatrix).xyz);
     vec2 p83=nw83.y>.68?walkPos83.xz:vec2(nw83.x>nw83.z?walkPos83.z:walkPos83.x,walkPos83.y);
     vec2 scale83=${wood?'vec2(3.6,.69)':road?'vec2(1.38)':'vec2(.94)'};
     vec2 uv83=mat2(.986,.166,-.166,.986)*p83*scale83;
     float reach83=1.-smoothstep(4.,${road?'23.':'34.'},length(vViewPosition));
     float h83=dot(textureGrad(map,fract(uv83),dFdx(uv83),dFdy(uv83)).rgb,vec3(.25,.6,.15));
     float grain83=dot(textureGrad(map,fract(p83*.113),dFdx(p83*.113),dFdy(p83*.113)).rgb,vec3(.25,.6,.15));
     float patina83=clamp((grain83-h83)*.64,-.20,.22);
     diffuseColor.rgb*=1.+patina83*(.35+.65*reach83);
     ${road&&location.pathname.includes('/09/')?`float cover83=smoothstep(.13,.42,grain83+.32*h83);
     diffuseColor.rgb*=mix(vec3(.73,.77,.83),vec3(1.37,1.30,1.16),cover83);`:''}
     float relief83=clamp(h83-.3,-.24,.33);
     float slope83=clamp(relief83*${wood?'0.56':'0.37'},-.12,.12);
     diffuseColor.rgb*=1.+reach83*slope83;
     roughnessFactor=clamp(roughnessFactor-reach83*(.085+relief83*.18),.36,1.);
     vec3 dx83=dFdx(-vViewPosition),dy83=dFdy(-vViewPosition);
     vec3 a83=cross(dy83,normal),b83=cross(normal,dx83);
     float det83=dot(dx83,a83);
     vec3 grad83=(a83*dFdx(h83)+b83*dFdy(h83))*sign(det83)/max(abs(det83),.000001);
     normal=normalize(normal-reach83*grad83*${wood?'.005':'.003'}/(1.+.022*length(grad83)));
    }
    #endif
   `);
  };
  m.customProgramCacheKey=()=>key+'|surface83-'+kind;m.needsUpdate=true;
 }
 let n=0;
 function update(){
  const q=window.__qw,sc=q?.scene||q?.S;
  if(!sc||document.hidden||!(q.mode==='walk'||window.__walk?.on))return;
  sc.traverse(o=>{if(o.isMesh)detail(o,o.material)});
  if(++n===4)clearInterval(timer)
 }
 const timer=setInterval(update,1200);
})();
