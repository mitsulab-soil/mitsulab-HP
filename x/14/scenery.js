// PLATEAU の既存の形状、既存の窓・空・素材を保持。窓の奥と対面の街影は視線依存の模式。
(()=>{
 const detail=`
 {
  vec3 look14=normalize(cameraPosition-vPw);
  float reach14=1.-smoothstep(60.,255.,length(cameraPosition-vPw));
  float face14=abs(dot(look14,Nn));
  float low14=1.-smoothstep(0.,33.,hb0);
  vec3 light14=mix(vec3(.77,.83,.88),vec3(1.06,1.035,.99),smoothstep(-.3,.7,dot(Nn,vec3(.6,.0,.8))));
  col*=mix(light14,vec3(1.),.15);
  col*=1.-.15*low14;
  vec2 span14=vec2(bw,fh),aa14=clamp(fwidth(fu),vec2(.006),vec2(.27));
  if(reach14>.001&&hb0>4.4){
   vec2 margin14=min(c,1.-c)*span14;
   vec2 frame14=1.-smoothstep(vec2(.025),vec2(.035)+aa14,margin14);
   float near14=reach14*(1.-smoothstep(.07,.25,aa14.x));
   float pane14=clamp(isW,0.,1.);
   vec2 coord14=vec2(abs(Nn.x)>abs(Nn.z)?look14.z:look14.x,look14.y);
   vec2 back14=c-coord14/(.21+face14)*vec2(.42,.22);
   vec2 edge14=min(back14,1.-back14);
   float side14=1.-smoothstep(-.016,.016+aa14.x,min(edge14.x,edge14.y));
   float ceiling14=smoothstep(.95,1.01,back14.y);
   float led14=smoothstep(.89,.94,back14.y)*(1.-smoothstep(.95,1.,back14.y))*step(.6,fract(fl*.37+br*42.));
   vec3 inner14=mix(vec3(.046,.068,.087),vec3(.205,.169,.128),fract(fl*.56+br));
   inner14*=1.-.62*side14;inner14+=ceiling14*.11+vec3(.42,.38,.26)*led14;
   vec3 reflected14=reflect(-look14,Nn);
   // Trace the reflected ray to a parallel street frontage. Blend in radiance, not roof height.
   vec2 axis14=normalize(vec2(-Nn.z,Nn.x)+vec2(.00001));
   float across14=24.+br*12.;
   float travel14=across14/max(.19,face14);
   vec3 street14=vPw+reflected14*travel14;
   float block14=dot(street14.xz,axis14)/12.;
   float high14=street14.y-vPw.y+hb0;
   float band14=floor(block14+.5);
   float run14=fract(block14+.5)-.5;
   vec2 neighbor14=vec2(band14,band14+sign(run14));
   vec2 height14=vec2(10.)+31.*fract(sin(neighbor14*7.26+3.9)*71.13);
   float soft14=.39+.017*travel14;
   vec2 silhouette14=1.-smoothstep(height14-soft14,height14+soft14,vec2(high14));
   float edge14b=.5*smoothstep(.46,.5,abs(run14));
   float shade14=mix(silhouette14.x,silhouette14.y,edge14b);
   shade14=mix(.42,shade14,smoothstep(.18,.41,face14));
   float fres14=.34+.49*pow(1.-face14,3.);
   vec3 paneColor14=mix(inner14,col*vec3(.85,1.02,1.115),fres14);
   paneColor14*=1.-shade14*.46;
   paneColor14+=vec3(.045,.07,.11)*(1.-shade14);
   col=mix(col,paneColor14,pane14*reach14*.75);
   if(kind==2.){
    col*=1.-.43*near14*max(frame14.x,frame14.y);
    col+=near14*vec3(.16,.156,.144)*frame14.x*step(.5,c.x);
   }else{
    float bevel14=smoothstep(.7,.82,c.y)*pane14;
    col*=1.-bevel14*.27*near14;
   }
   float drip14=smoothstep(.97,1.,c.y)*near14;
   col*=1.-drip14*.26;
  }
  if(hb0<4.4){
   float shade14=exp(-abs(hb0-3.03)*3.9);
   col*=1.-.47*shade14;
   col+=vec3(.08,.064,.042)*smoothstep(3.66,3.74,hb0)*(1.-smoothstep(3.74,3.86,hb0))*reach14;
  }
 }
`
// 既存のアスファルト画像を近景で重ね、横断帯の塗装を同じ骨材でわずかにかすれさせる。
function street14(q){
 const road=q.roads?.material
 if(!road?.map||road.userData.finish14)return
 road.userData.finish14=true
 const old=road.onBeforeCompile,cache=road.customProgramCacheKey()
 road.onBeforeCompile=function(sh,r){
  old.call(this,sh,r)
  if(!sh.fragmentShader.includes('varying vec2 vWxz;'))return
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    float close14=1.-smoothstep(7.,31.,length(vWxz-cameraPosition.xz));
    float fleck14=texture2D(map,vWxz.yx*vec2(.79,-.79)).r;
    vec3 gravel14=vec3(.031,.034,.04)*(.35+1.9*fleck14);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.97,1.08,1.13)+gravel14,close14*.88);
   }`)
  road.userData.active14=sh.fragmentShader.includes('fleck14')
 }
 road.customProgramCacheKey=()=>cache+'-aggregate14'
 road.needsUpdate=true
 for(const name of ['zebra','markSolid','markDash']){
  const m=q.scene.getObjectByName(name)?.material
  if(!m)continue
  const base=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.emissive.multiplyScalar(.32)
  m.onBeforeCompile=function(sh,r){
   base.call(this,sh,r)
   sh.uniforms.paving14={value:road.map}
   sh.fragmentShader='uniform sampler2D paving14;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {
     float wear14=texture2D(paving14,vUv*.65).r;
     float fade14=smoothstep(.03,.26,wear14);
     diffuseColor.rgb*=vec3(.94,.93,.90)*(.49+.52*fade14);
    }`)
   m.userData.active14=sh.fragmentShader.includes('wear14')
  }
  m.customProgramCacheKey=()=>key+'-paint14'
  m.needsUpdate=true
 }
}

 const attach=()=>{
  if(window.__qw?.marks)street14(window.__qw)
  const block=window.__qw?.scene?.getObjectByName('plateau_plain')
  if(!block)return false
  const mat=block.material,old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  if(mat.userData.shibuya14)return !!window.__qw.marks
  mat.userData.shibuya14=true
  mat.onBeforeCompile=function(sh,r){
   old.call(this,sh,r)
   const marker='diffuseColor.rgb = col; }'
   const offset=sh.fragmentShader.lastIndexOf(marker)
   if(offset<0||!sh.fragmentShader.includes('float hb0 = vHb.x'))return
   sh.fragmentShader=sh.fragmentShader.slice(0,offset)+detail+sh.fragmentShader.slice(offset)
   mat.userData.shibuyaDepth=true
  }
  mat.customProgramCacheKey=()=>key+'-depth14b'
  mat.needsUpdate=true
  return !!window.__qw.marks
 }
 let attempts=0
 const wait=()=>{if(!attach()&&++attempts<320)setTimeout(wait,100)}
 wait()
})();
// Cut only the marking ribbons that enter a crossing. Preserve road UV distances.
(()=>{
 const grid=new Map(),key=(x,z)=>x*65536+z,cell=16;
 function boxes(x,z,X,Z,visit){
  for(let a=Math.floor(x/cell);a<=Math.floor(X/cell);a++)
   for(let b=Math.floor(z/cell);b<=Math.floor(Z/cell);b++)visit(key(a,b))
 }
 let deadline=0;
 function* build(g){
  const p=g.attributes.position.array,ix=g.index.array;
  for(let j=0;j<ix.length;j+=3){
   if(!(j%96)&&performance.now()>=deadline)yield;
   const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
   const x=p[a],z=p[a+2],u=p[b],v=p[b+2],s=p[c],t=p[c+2];
   const sign=Math.sign((u-x)*(t-z)-(v-z)*(s-x));if(!sign)continue;
   function edge(i,k,l,n){const dx=l-i,dz=n-k,len=Math.hypot(dx,dz);return [-sign*dz/len,sign*dx/len,i,k]}
   const tri=[edge(x,z,u,v),edge(u,v,s,t),edge(s,t,x,z),
    [1,0,Math.min(x,u,s),0],[-1,0,Math.max(x,u,s),0],
    [0,1,0,Math.min(z,v,t)],[0,-1,0,Math.max(z,v,t)]];
   boxes(Math.min(x,u,s)-.16,Math.min(z,v,t)-.16,Math.max(x,u,s)+.16,Math.max(z,v,t)+.16,k=>{
    if(!grid.has(k))grid.set(k,[]);grid.get(k).push(tri)
   })
  }
 }
 function* cut(mesh){
  const g=mesh.geometry,idx=g.index.array,P=g.attributes.position.array;
  if(idx.length%6||Object.keys(g.attributes).some(x=>!['position','normal','uv'].includes(x)))return;
  const out=[],extra={position:[],normal:[],uv:[]};let changes=0;
  const add=(a,b,t)=>{
   for(const k in extra){
    const {array,itemSize:n}=g.attributes[k];
    for(let j=0;j<n;j++)extra[k].push(array[a*n+j]*(1-t)+array[b*n+j]*t)
   }
   return (P.length+extra.position.length)/3-1
  };
  for(let j=0;j<idx.length;j+=6){
   if(!(j%192)&&performance.now()>=deadline)yield;
   const a=idx[j],b=idx[j+1],c=idx[j+2],d=idx[j+5];
   if(idx[j+3]!==c||idx[j+4]!==b)return;
   const x=(P[3*a]+P[3*c])*.5,z=(P[3*a+2]+P[3*c+2])*.5,
    X=(P[3*b]+P[3*d])*.5,Z=(P[3*b+2]+P[3*d+2])*.5;
   let ranges=null;
   boxes(Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z),k=>{
    const tris=grid.get(k);if(!tris)return;
    for(const tri of tris){
     let lo=0,hi=1;
     for(const [nx,nz,px,pz]of tri){
      const half0=Math.abs((P[3*a]-x)*nx+(P[3*a+2]-z)*nz);
      const half1=Math.abs((P[3*b]-X)*nx+(P[3*b+2]-Z)*nz);
      const v=(x-px)*nx+(z-pz)*nz+half0+.0001,s=(X-x)*nx+(Z-z)*nz+half1-half0;
      if(Math.abs(s)<1e-9){if(v<0){hi=-1;break}}
      else if(s>0)lo=Math.max(lo,-v/s);else hi=Math.min(hi,-v/s);
      if(lo>=hi)break
     }
     if(lo<hi)(ranges??=[]).push([lo,hi])
    }
   });
   if(!ranges){out.push(a,b,c,c,b,d);continue}
   changes++;
   const keep=(l,h)=>{
    if((h-l)*Math.hypot(X-x,Z-z)<.0005)return;
    const A=l===0?a:add(a,b,l),B=h===1?b:add(a,b,h),C=l===0?c:add(c,d,l),D=h===1?d:add(c,d,h);
    out.push(A,B,C,C,B,D)
   };
   ranges.sort((u,v)=>u[0]-v[0]);let cursor=0;
   for(const [l,h]of ranges){if(l>cursor)keep(cursor,l);cursor=Math.max(cursor,h)}
   if(cursor<1)keep(cursor,1)
  }
  if(!changes)return 0;
  yield;const next=new g.constructor();
  for(const k in extra){
   const a=g.attributes[k],v=new Float32Array(a.array.length+extra[k].length);
   v.set(a.array);v.set(extra[k],a.array.length);next.setAttribute(k,new a.constructor(v,a.itemSize))
  }
  next.setIndex(out);return {mesh,g,next,changes}
 }
 let tries=0;
 function ready(){
  const q=window.__qw;if(!q?.marks){if(++tries<240)setTimeout(ready,200);return}
  if(q.crossingTrim||q.crossingJob)return;
  const get=n=>q.scene.getObjectByName(n),g=get('zebra')?.geometry;
  if(!g?.index)return;
  const marks=['markSolid','markDash'].map(name=>({name,mesh:get(name),geo:get(name)?.geometry}));
  const job=q.crossingJob={},items=[],counts={},valid=()=>marks.every(({name,mesh,geo})=>get(name)===mesh&&mesh?.geometry===geo)&&window.__qw===q&&q.crossingJob===job&&get("zebra")?.geometry===g;
  function* work(){
   yield* build(g);
   for(const name of ['markSolid','markDash']){
    const mesh=get(name);
    if(!mesh?.geometry?.index)continue;
    const result=yield* cut(mesh);
    if(result===undefined)throw Error('unexpected line geometry');
    counts[name]=result?.changes||0;
    if(result)items.push({...result,name});
   }
   if(!valid()||items.some(v=>get(v.name)!==v.mesh||v.mesh.geometry!==v.g))return;
   for(const v of items)v.mesh.geometry=v.next;
   q.crossingTrim=counts;
   for(const v of items)v.g.dispose()
  }
  const iter=work();
  function run(){
   deadline=performance.now()+1.8;
   try{
    if(valid()&&!iter.next().done){requestAnimationFrame(run);return}
   }catch(e){console.warn('crossing',e)}
   if(!q.crossingTrim)for(const v of items)v.next.dispose();
   grid.clear();
   if(q.crossingJob===job)delete q.crossingJob
  }
  requestAnimationFrame(run)
 }
 ready()
})();
