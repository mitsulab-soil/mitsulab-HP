// 島専用の写し（元は ../surface83.js・2026-12-31）。
// 元のままだと、降りて約 1 秒後に、もう見えている材質 18 ほどを一度に組み直し、画面が 0.5〜1 秒止まっていた。
// 同じ描き方を写しの材質で裏で組み、組み上がってから本物に当てる（見た目は同じ）。
// Fine relief follows the surface in world metres. Keep the original UVs, lighting and time of day.
(()=>{
 let seen=new WeakSet();
 let stats=window.walkSurfaces={road:0,bark:0,wall:0,leaf:0};
 function roadTone(t){return /roads|asphalt|walkway|pave_/.test(t)}
 function detail(o,m){
  if(!m?.isMeshStandardMaterial||seen.has(m)||o.isSkinnedMesh||m.map?.isVideoTexture)return;
  const tag=[o.name,m.name,m.map?.image?.src?.split('/').pop()].join(' ').toLowerCase();
  const kind=/bark|trunk|cedar|wood|plank/.test(tag)?'bark':/leaf|leaves/.test(tag)?'leaf':/asphalt|pave|roads|walkway|granite|cobble|concrete|gravel|sand_|ground0|soil_|earth_|dirt_|sidewalk/.test(tag)?'road':/stone|plaster|brick|tile|wall|rock_surface|rock_face|masonry|facade|stucco/.test(tag)?'wall':null;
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
     vec2 scale83=${wood?'vec2(2.6,.45)':road?'vec2(.85)':'vec2(.72)'};
     vec2 uv83=mat2(.998,.065,-.065,.998)*p83*scale83;
     vec2 ux=dFdx(uv83),uy=dFdy(uv83);
     float footprint=max(length(ux),length(uy));
     float reach83=1.-smoothstep(5.,${road?'26.':'40.'},length(vViewPosition));
     vec3 luma83=vec3(.23,.65,.12);
     vec2 macroUV=mat2(.82,.57,-.57,.82)*p83*.091;
     vec3 field=textureGrad(map,fract(macroUV),dFdx(macroUV),dFdy(macroUV)).rgb;
     vec2 shift=field.rg*.055;
     float grain=dot(textureGrad(map,fract(uv83+shift),ux,uy).rgb,luma83);
     float mean=mix(dot(diffuseColor.rgb,luma83),grain,.38);
     float contrast=clamp((grain-mean)/(.08+mean),-.62,.62);
     float fine=1.-smoothstep(.012,.065,footprint);
     float h83=contrast*fine;
     float wear=dot(field,luma83);
     float cavity=smoothstep(.08,.5,-h83);
     float tone=clamp((wear-mean)/(.17+mean),-.55,.55);
     vec3 light83=vec3(1.)+tone*vec3(.32,.27,.21);
     ${road&&location.pathname.includes('/09/')?`light83*=mix(vec3(.75,.81,.9),vec3(1.36,1.29,1.13),smoothstep(-.18,.38,tone));`:''}
     diffuseColor.rgb*=mix(vec3(1.),light83*(1.+h83*.56-cavity*.13),reach83);
     roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor-.115+.18*cavity-.11*tone,.42,1.),reach83);
     vec3 dx83=dFdx(-vViewPosition),dy83=dFdy(-vViewPosition);
     vec3 a83=cross(dy83,normal),b83=cross(normal,dx83);
     float det83=dot(dx83,a83);
     vec3 grad83=(a83*dFdx(h83)+b83*dFdy(h83))*sign(det83)/max(abs(det83),.000001);
     normal=normalize(normal-reach83*grad83*${wood?'.009':'.006'}/(1.+.021*length(grad83)));
    }
    #endif
   `);
  };
  m.customProgramCacheKey=()=>key+'|surface83-'+kind;m.needsUpdate=true;
 }
 let n=0,busy=0;
 function update(){
  const q=window.__qw,sc=q?.scene||q?.S;
  if(!sc||document.hidden||!(q.mode==='walk'||window.__walk?.on))return;
  if(!window.__warmSwap){sc.traverse(o=>{if(o.isMesh)detail(o,o.material)});if(++n===4)clearInterval(timer);return}
  if(busy)return;
  // 下ぐみ：写しにだけ当てて、本物はまだ触らない
  const hon=[],pairs=[],utsushi=new Map(),s0=seen,st0=stats;
  sc.traverse(o=>{const m=o.material;if(!o.isMesh||!m?.isMeshStandardMaterial||s0.has(m))return;
   let c=utsushi.get(m);
   if(c===undefined){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;const v=c.version;
    stats={road:0,bark:0,wall:0,leaf:0};seen=new WeakSet();detail(o,c);const ate=seen.has(c);seen=s0;stats=st0;
    if(ate)hon.push([o,m]);c=ate&&c.version!==v?c:null;utsushi.set(m,c)}
   if(c)pairs.push([Object.create(o,{material:{value:m,writable:true}}),c])});
  if(++n===4)clearInterval(timer);
  if(!hon.length)return;
  busy=1;
  // 組み上がったら、一コマに 3 つずつ本物へ
  window.__warmSwap(pairs).then(()=>{const f=()=>{hon.splice(0,3).forEach(([o,m])=>detail(o,m));if(hon.length)requestAnimationFrame(f);else{busy=0;setTimeout(()=>utsushi.forEach(c=>c&&c.dispose()),3000)}};f()})
 }
 const timer=setInterval(update,1200);
})();
// Give the six controls a stable ground over bright stone and dark foliage.
(()=>{
 const style=document.createElement('style');
 style.textContent=`
 html body :is(#dgShelf,#iT):not([hidden]){
 background:linear-gradient(0deg,rgba(5,16,20,.84),rgba(9,24,27,.64) 73%,rgba(9,24,27,.26))!important;
 border-radius:14px;box-shadow:0 3px 14px #00151b33;
 }
 html body :is(#dgShelf,#iT) button:is([data-k],[data-t]){
 color:#faf6e9!important;text-shadow:0 1px 3px #000;
 }
 html body :is(#dgShelf,#iT) button canvas{filter:drop-shadow(0 0 2px #bfded588)}
 `;
 document.head.append(style)
})();
