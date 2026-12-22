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
   float family336=fract(br*17.73+.035);
   float wide336=smoothstep(.47,.83,family336);
   float shade336=1.-smoothstep(.14,.48,family336);
   vec3 glass336=mix(vec3(1.075,1.015,.915),vec3(.86,1.025,1.08),family336);
   float view336=1.-clamp(face14,0.,1.);
   float reflection336=wide336*(.22+.35*view336);
   vec3 sky336=vec3(.39,.51,.62)*(.72+.28*reflected14.y);
   vec3 street336=mix(sky336,vec3(.108,.116,.132),shade14);
   paneColor14=mix(paneColor14,street336,reflection336)*glass336;
   float sill336=1.-smoothstep(.055,.11+aa14.y,margin14.y);
   paneColor14*=1.-.20*shade336*sill336*near14;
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
  // Recess the existing glass bays. Preserve entrance, shutters and floor.
  float shop341=length(cameraPosition-vPw);
  vec2 stone83=vec2(hz,vPw.y);
  float grain83=texture2D(tP,stone83*.53).r;
  float age83=texture2D(tG,stone83*vec2(.38,.072)).r;
  float pores84=texture2D(tP,stone83*1.71).r-texture2D(tP,stone83*1.71,3.).r;
  float seam84=abs(fract(hz*.54+.05)-.5);
  float joint84=1.-smoothstep(.002,.005+fwidth(hz),seam84);
  float rain83=exp(-max(hb0,0.)*1.65);
  float facing83=1.-smoothstep(12.,54.,shop341);
  col*=1.+facing83*(1.-clamp(isW,0.,1.))*clamp(1.05*pores84-.21*joint84+.37*(grain83-.5)+.23*(age83-.35)-.24*rain83,-.25,.1);

  // Use true geometric slope, prior shader flattens vertex normals for wall lighting.
  vec3 surface369=cross(dFdx(vPw),dFdy(vPw));
  if(gl_FrontFacing&&surface369.y*surface369.y<.04*dot(surface369,surface369)&&hb0>.31&&hb0<2.995&&br>0.&&isW>.85&&shop341<57.){
    float pitch341=mix(3.6,6.2,fract(br*5.1));
    float x341=fract(hz/pitch341);
    float seed341=fract(floor(hz/pitch341)*.618034+br*9.7);
    float face341=max(.23,face14);
    vec3 axis344=look14-Nn*dot(look14,Nn);
    float slide341=(abs(Nn.x)>abs(Nn.z)?axis344.z:axis344.x)/face341;
    float depth341=.86+1.46*seed341;
    vec2 shift344=-depth341*vec2(slide341/pitch341,axis344.y/face341);
    vec2 front344=vec2(x341,hb0);
    vec2 bound344=mix(front344-vec2(.04,.30),vec2(.96,3.)-front344,step(vec2(0.),shift344));
    vec2 hit344=bound344/max(abs(shift344),vec2(.00001));
    float reach344=clamp(min(hit344.x,hit344.y),0.,1.);
    vec2 back341=front344+reach344*shift344;
    float side341=smoothstep(.38,.48,abs(back341.x-.5));
    float recess341=smoothstep(2.37,2.86,back341.y);
    vec3 wood341=mix(vec3(.085,.061,.042),vec3(.118,.145,.154),seed341);
    vec3 inside341=mix(wood341,wood341*.41,side341);
    // Keep back-wall parallax. Display objects and the front rim stop at different depths.
    vec2 counter364=front344+min(.48,reach344)*shift344;
    vec2 product364=front344+min(.78,reach344)*shift344;
    float shown364=smoothstep(.78,.82,reach344);
    float head364=smoothstep(.65,.72,reach344);
    float lip364=.86+seed341*.51;
    float bench341=(1.-smoothstep(lip364-.025,lip364+.025,counter364.y))*smoothstep(.48,.54,reach344);
    float trim364=1.-smoothstep(.025,.075+aa14.y,abs(counter364.y-lip364));
    inside341*=1.-.48*bench341;
    inside341+=vec3(.098,.072,.047)*trim364*smoothstep(.48,.54,reach344);
    vec2 shelf341=abs(product364-vec2(.27+seed341*.43,1.42+seed341*.39));
    float item341=(1.-smoothstep(.07,.105,shelf341.x))*(1.-smoothstep(.26,.33,shelf341.y));
    // Fold the display into a lit top, front and recessed side in its own parallax plane.
    vec2 box381=product364-vec2(.27+seed341*.43,1.42+seed341*.39);
    vec2 blur381=clamp(vec2(aa14.x/pitch341,aa14.y),vec2(.010,.032),vec2(.028,.085));
    float seam381=box381.x-.045+.011*box381.y;
    float side381=smoothstep(-blur381.x,blur381.x,seam381);
    float top381=smoothstep(.19-blur381.y,.19+blur381.y,box381.y-.052*side381);
    float fold381=1.-smoothstep(.0,1.6*blur381.x,abs(seam381));
    float foot381=1.-smoothstep(-.28,-.13,box381.y);
    float tone381=.99-.47*side381+.34*top381+.24*fold381-.22*foot381;
    inside341+=vec3(.146,.103,.058)*tone381*item341*shown364*(1.-bench341);
    inside341=mix(inside341,vec3(.27,.239,.2),recess341*.7*(1.-side341));
    float lamp364=1.-smoothstep(.036,.092+aa14.y,abs(front344.y+.62*shift344.y-2.61));
    float lampWidth364=1.-smoothstep(.19,.24+aa14.x/pitch341,abs(front344.x+.62*shift344.x-.5));
    inside341+=vec3(.205,.193,.15)*lamp364*lampWidth364*head364;
    float edge341=smoothstep(.04,.075+min(.025,aa14.x/pitch341),min(x341,1.-x341));
    float pane366=smoothstep(.31,.39,hb0)*(1.-smoothstep(2.87,2.995,hb0));
    edge341*=pane366;
    float near341=edge341*(1.-smoothstep(24.,57.,shop341))*smoothstep(.23,.53,face14)*smoothstep(.10,.40,shop341);
    // Constrain the contribution of bright surfaces at grazing angles.
    float grazing365=1.-smoothstep(.08,.55,clamp(face14,0.,1.));
    float reach365=(1.-smoothstep(24.,57.,shop341))*edge341*smoothstep(.10,.40,shop341);
    float high365=smoothstep(.13,.41,dot(col,vec3(.2126,.7152,.0722)));
    col*=1.-.24*grazing365*high365*reach365;
    col=mix(col,inside341,.62*near341);
    emi*=1.-.81*near341;
    float rail341=1.-smoothstep(.004,.012+aa14.x/pitch341,abs(x341-(seed341>.5?.215:.785)));
    col*=1.-.61*rail341*near341;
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
  mat.customProgramCacheKey=()=>key+'-shop381-depth14b-glass336'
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

;
// Shibuya: independent structural end mullions and window rails on PLATEAU vertical walls.
// No names, signs, street data, or replacement building materials.
;(()=>{
 const start=performance.now()
 function boot(){
   const a=window.__qw,T=a?.THREE,block=a?.scene?.getObjectByName('plateau_plain')
   if(!block||!T){if(performance.now()-start<60000)setTimeout(boot,200);return}
   if(block.userData.frame334)return
   const g=block.geometry,{position:p,hb}=g.attributes,ix=g.index?.array
   if(!ix||!hb)return
   const wallGrid=new Map(),slot=(x,z)=>Math.floor(x/20)*65536+Math.floor(z/20)
   const info=block.userData.frame334={walls:0,drawn:0,ready:false}
   let i=0
   function batch(){
    if(!block.parent)return
    const stop=performance.now()+1.4
    for(;i<ix.length;i+=3){
      if(i%384===0&&performance.now()>stop){setTimeout(batch,12);return}
      const j=ix[i],k=ix[i+1],l=ix[i+2]
      const h0=p.getY(j),h1=p.getY(k),h2=p.getY(l)
      if(Math.max(h0,h1,h2)-Math.min(h0,h1,h2)<4.8)continue
      // Accept only a vertical triangle with horizontal bottom edge; require a matching top edge below.
      let u=j,v=k,w=l
      if(h2<h1){v=l;w=k}
      if(p.getY(u)>p.getY(w)){const t=u;u=w;w=t}
      const y=p.getY(u),top=p.getY(w)
      if(Math.abs(y-p.getY(v))>.035||top-y<5.2||top-y>250)continue
      let x=p.getX(u),z=p.getZ(u),dx=p.getX(v)-x,dz=p.getZ(v)-z
      const length=Math.hypot(dx,dz)
      if(length<2.5||length>85)continue
      const end=Math.hypot(p.getX(w)-x-dx,p.getZ(w)-z-dz)
      if(end>.045&&Math.hypot(p.getX(w)-x,p.getZ(w)-z)>.045)continue
      const fourthX=end<.05?x:x+dx,fourthZ=end<.05?z:z+dz
      let found=false
      for(let n=Math.max(0,i-12);n<Math.min(ix.length,i+15);n+=3){
        if(n===i)continue
        let mask=0
        for(let r=n;r<n+3;r++){
          const id=ix[r],px=p.getX(id),py=p.getY(id),pz=p.getZ(id)
          if(Math.hypot(px-fourthX,py-top,pz-fourthZ)<.06)mask|=1
          if(Math.hypot(px-fourthX,py-y,pz-fourthZ)<.06)mask|=2
          if(Math.hypot(px-p.getX(w),py-top,pz-p.getZ(w))<.06)mask|=4
        }
        if(mask===7){found=true;break}
      }
      if(!found)continue
      const wall={x,z,y,top,dx:dx/length,dz:dz/length,length,base:y-hb.getX(u),br:hb.getY(w)}
      for(let n=0;n<=Math.ceil(length/16);n++){
        const f=n/Math.ceil(length/16),id=slot(x+f*dx,z+f*dz)
        if(!wallGrid.has(id))wallGrid.set(id,new Set())
        wallGrid.get(id).add(wall)
      }
      info.walls++
    }
    finish()
   }
   function finish(){
    const limit=innerWidth<761?400:760
    const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x617078,roughness:.48,metalness:.46}),limit)
    mesh.count=0;mesh.name='window-frames334';mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);block.add(mesh)
    const eye=new T.Vector3(),prev=new T.Vector3(Infinity,0,0),mat=new T.Matrix4(),scale=new T.Vector3()
    const update=a.scene.onBeforeRender
    a.scene.onBeforeRender=function(renderer,scene,cam,...rest){
      update?.call(this,renderer,scene,cam,...rest)
      if(cam!==a.camera||!block.visible)return
      block.worldToLocal(eye.setFromMatrixPosition(cam.matrixWorld))
      if(prev.distanceToSquared(eye)<.16)return
      const stamp=performance.now();prev.copy(eye);mesh.count=0
      const near=new Set(),key=slot(eye.x,eye.z)
      for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)wallGrid.get(key+x*65536+z)?.forEach(o=>near.add(o))
      for(const o of near){
        const {x,z,dx,dz,y,top,length,base}=o
        const along=Math.min(length,Math.max(0,(eye.x-x)*dx+(eye.z-z)*dz))
        const distance=Math.hypot(x+along*dx-eye.x,z+along*dz-eye.z)
        if(distance>27||eye.y<y-12||eye.y>top+10)continue
        const k=Math.min(1,Math.max(0,(27-distance)/12)),fade=k*k*(3-2*k)
        if(fade<.045)continue
        const orient=Math.atan2(-dz,dx)
        function bar(u,h,w,H){
          if(mesh.count>=limit)return
          mat.makeRotationY(orient).scale(scale.set(w>.3?w:w*fade,H>.3?H:H*fade,.162*fade)).setPosition(x+dx*u,h,z+dz*u)
          mesh.setMatrixAt(mesh.count++,mat)
        }
        const bottom=Math.max(y+.12,base+4.48),high=Math.min(top-.12,bottom+14)
        if(high-bottom<1.65)continue
        for(const u of [.085,length-.085])bar(u,(high+bottom)*.5,.115,high-bottom)
        for(const h of [bottom,high])bar(length*.5,h,length-.10,.10)
        // Use the existing wall's 30m cell, flat building seed and projected horizontal coordinate.
        // Restrict interior mullions to likely curtain walls; non-glass walls keep only their edge trim.
        const frac=t=>t-Math.floor(t),f=Math.fround
        const xAxis=Math.abs(dx)>=Math.abs(dz),s0=xAxis?x:z,step=xAxis?dx:dz
        const X=x+dx*length*.5,Z=z+dz*length*.5
        const v=f(f(f(Math.floor(X/30)*f(12.9898))+f(Math.floor(Z/30)*f(78.233)))+f(o.br*f(917.3)))
        const seed=frac(f(f(Math.sin(v))*f(43758.5)))
        if(seed>=.46||high>55)continue
        const bw=1.5*(.8+.55*frac(seed*5.17)),fh=3.9*(.92+.18*frac(seed*3.71))
        for(let m0=Math.ceil(Math.min(s0,s0+step*length)/bw);m0*bw<Math.max(s0,s0+step*length);m0++){
          const u=(m0*bw-s0)/step
          if(u<.23||u>length-.23||Math.floor((x+u*dx)/30)!==Math.floor(X/30)||Math.floor((z+u*dz)/30)!==Math.floor(Z/30))continue
          bar(u,(high+bottom)*.5,.059,high-bottom)
        }
        if(Math.floor(x/30)===Math.floor((x+length*dx)/30)&&Math.floor(z/30)===Math.floor((z+length*dz)/30))
          for(let t=Math.ceil((bottom+.2)/fh)*fh;t<high-.2;t+=fh)bar(length*.5,t,length-.1,.058)
      }
      mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;info.drawn=mesh.count;info.lastMs=performance.now()-stamp
    }
    info.ready=true
   }
   batch()
 }
 boot()
})()
