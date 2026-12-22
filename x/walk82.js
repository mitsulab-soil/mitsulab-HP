(()=>{
 const city=location.pathname.split('/').at(-2);
 let tool=city==='09'?null:new URLSearchParams(location.search).get('tool');
 if(!['glasses','phones','dial','lantern','hat','glove'].includes(tool))tool=null;
 document.addEventListener('pointerdown',e=>{if(e.target.closest('#dgShelf,#iT'))tool=null},true);
 if(city==='58'){
  const modes={glasses:'sight-bee',phones:'hear-bat',dial:'sun-arc',lantern:'dig-water',hat:'role-child',glove:'touch-ground'};
  if(!Object.hasOwn(modes,tool))return;
  const timer=setInterval(()=>{
   if(!tool||window.__itool?.mode&&window.__itool.mode!=='none'){clearInterval(timer);return}
   if(!window.__walk?.on||!window.__itool||document.hidden)return;
   clearInterval(timer);
   if(tool!=='phones')window.__walk.useTool(modes[tool]);
   else{const b=document.querySelector('#iT [data-t="listen"]');if(b){b.style.outline='1px solid #ffdfa7';b.addEventListener('click',()=>b.style.outline='',{once:true})}}
  },250);
  setTimeout(()=>clearInterval(timer),60000);
  return;
 }
 let passes=0;
 const seen=new WeakSet(),textures=new WeakSet();
 function refine(){
  const q=window.__qw;
  if(document.hidden||!q?.ready||q.mode!=='walk')return;
  if(tool&&window.__dg?.S&&window.DouguPick){
   const k=tool;tool=null;
   if(!window.__dg.S.cur&&k!=='phones')window.DouguPick(k);
   if(k==='phones'){
    const b=document.querySelector('#dgShelf [data-k="phones"]');
    if(b){b.style.outline='1px solid #ffdfa7';b.addEventListener('click',()=>b.style.outline='',{once:true})}
   }
  }
  const max=Math.min(8,q.renderer.capabilities.getMaxAnisotropy());
  q.scene.traverse(o=>{
   if(o.isHemisphereLight&&!seen.has(o)){seen.add(o);o.intensity*=1.13}
   if(!o.isMesh||!o.material||o.isSkinnedMesh)return;
   const m=o.material;
   if(!m.isMeshStandardMaterial||m.transparent||!m.map||m.map.isVideoTexture||m.map.isCanvasTexture&&!m.normalMap||!m.map.generateMipmaps)return;
   if(!textures.has(m.map)){
    textures.add(m.map);
    if(m.map.anisotropy<max){m.map.anisotropy=max;m.map.needsUpdate=true}
   }
   if(m.metalness<.1&&!m.roughnessMap&&m.roughness<.55)m.roughness=.59;
  });
  if(++passes>=3)clearInterval(timer);
 }
 const timer=setInterval(refine,1500);
})();
