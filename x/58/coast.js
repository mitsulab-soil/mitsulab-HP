// Water retreats at different rates over sand and broken rock. No new meshes.
(()=>{
 const relief=`
 {
  float dz58=vGW.y-uSea;
  float zone58=(1.-smoothstep(1.05,1.95,dz58))*smoothstep(.0,.12,dz58)*nf_;
  if(zone58>.001){
   float rock58=smoothstep(.095,.34,sl);
   float sand58=zone58*(1.-rock58)*snd_*(1.-clamp(pth+urb,0.,1.));
   vec2 xy58=vec2(q.x+q.y,q.x-q.y)*.7071;
   float wrack58=dz58+.105*(n2-.5)+.045*sin(xy58.y*2.3+6.*n1);
   float wet58=1.-smoothstep(.03,.42,wrack58);
   float near58=1.-smoothstep(3.,13.,dC_);
   float dune58=sin(xy58.x*31.+3.*sin(xy58.y*1.63+n1*5.)+9.*n2);
   float grain58=clamp(dot(gN_.xy,vec2(.76,-.65)),-.6,.6);
   float dry58=.04+.14*(n2-.5)+.09*dune58*near58;
   vec3 tint58=mix(vec3(1.13,1.06,.95)+dry58,vec3(.63,.72,.77),wet58);
   gA_*=mix(vec3(1.),tint58*(1.+.52*grain58*near58),sand58);
   gR_=mix(gR_,mix(.86,.24,wet58),sand58);
   gN_.xy*=1.+sand58*near58*(.38-.65*wet58);
   float band58=2.*n2-1.;
   gA_*=mix(vec3(1.),mix(vec3(.52,.62,.66),vec3(1.14,1.08,1.),smoothstep(.02,.9,wrack58))*(.92+.12*band58+.26*grain58),rock58*zone58);
  }
 }
 `;
 let n=0;
 function attach(){
  const m=window.__qw?.TERR?.material;
  if(!m?.userData?.warmTex||!window.__GU){
   if(++n<180)setTimeout(attach,350);
   return
  }
  if(m.userData.coast58||m.userData.coastInstalled58)return; m.userData.coastInstalled58=true;
  const before=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=function(sh,r){
   before.call(this,sh,r);
   const anchor='vec3 vc = diffuseColor.rgb;';
   if(!sh.fragmentShader.includes(anchor)||!sh.fragmentShader.includes('float snd_'))return;
   sh.fragmentShader=sh.fragmentShader.replace(anchor,relief+anchor);
   m.userData.coast58=true
  };
  m.customProgramCacheKey=()=>key+'-shore58v2';
  m.needsUpdate=true
 }
 attach()
})();
