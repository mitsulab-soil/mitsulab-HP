// Omiya / zelkova. Existing field simulation remains the sole source of positions.
(()=>{
 if(window.omiyaKeyaki)return;
 const report=window.omiyaKeyaki={ground:0,fall:0,mat:0,wood:0,paving:0};
 const unit=n=>{const x=Math.sin(n*126.71+71.37)*17671.593;return x-Math.floor(x)};
 function blade(T){
  const xyz=[],col=[],idx=[];
  for(let j=0;j<=10;j++){
   const u=j/10,r=(j===0||j===10)?.005:.205*Math.pow(Math.sin(Math.PI*u),.79)*(1.18-.36*u)*(j%2?1:.9);
   for(let k=-1;k<=1;k++){
    const w=k*r*(k===1?1.055:.965);
    const dz=w+.024*Math.sin(u*5),dy=.012+.115*(u-.42)**2+Math.abs(w)*(.16+.13*Math.sin(u*8));
    const edge=.30*Math.hypot(u-.5,dz*1.2)-.057;
    xyz.push(u-.5,.5*(dy+edge+Math.hypot(dy-edge,.008)),dz);
    const v=k===0?1.12:(k>0?.85:.68)+unit(100+j+k)*.16;col.push(v,v*.95,v*.86)
   }
   if(j)for(let k=0;k<2;k++){const a=(j-1)*3+k;idx.push(a,a+1,a+3,a+1,a+4,a+3)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3));
  g.setIndex(idx);g.computeVertexNormals();return g;
 }
function buildVerge(line,sections=[]){
 const grid=new Map(),cell=8,r=6.2;
 if(!Array.isArray(line)||line.length<2)return ()=>false;
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  if(!a||!b||![a[0],b[0],a[2],b[2]].every(Number.isFinite))continue;
  const dx=b[0]-a[0],dz=b[2]-a[2],seg=[a[0],a[2],dx,dz,1/(dx*dx+dz*dz||1),a[3],b[3]-a[3]];
  for(let x=Math.floor((Math.min(a[0],b[0])-r)/cell);x<=Math.floor((Math.max(a[0],b[0])+r)/cell);x++)
   for(let z=Math.floor((Math.min(a[2],b[2])-r)/cell);z<=Math.floor((Math.max(a[2],b[2])+r)/cell);z++){
    const k=x*65536+z;
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(seg)
   }
 }
 return function blocked(x,z){
  const list=grid.get(Math.floor(x/cell)*65536+Math.floor(z/cell));
  if(!list)return false;
  let d2=r*r,chain=0,left=false;
  for(const s of list){
   const u=x-s[0],v=z-s[1],t=Math.max(0,Math.min(1,(u*s[2]+v*s[3])*s[4]));
   const dd=(u-t*s[2])**2+(v-t*s[3])**2;
   if(dd<d2){d2=dd;chain=s[5]+s[6]*t;left=s[2]*v-s[3]*u<0}
  }
  if(d2>=r*r)return false;
  let width=4.55;
  for(const a of sections){
   if(chain>=a.d0&&chain<a.d1){
    const profile=a.prof==='SN'?(left?2.45:4.15):a.prof==='M'?3.2:a.prof==='H'?4.4:a.prof==='T'?5.1:4.55;
    const t=Math.min(1,(chain-a.d0)/5,(a.d1-chain)/5);
    width+=(profile-width)*t*t*(3-2*t);break
   }
  }
  const f=Math.max(0,Math.min(1,(Math.sqrt(d2)-width+.6)/1.2)),random=Math.sin(71.3*x+97.17*z)*19891.35;
  return random-Math.floor(random)>=f*f*(3-2*f)
 }
}
 function ground(T,points){
  const d=window.__qw.D?.(),blocked=buildVerge(d?.cl,d?.sec);
  const attr=points.geometry.attributes.position;
  const mesh=new T.InstancedMesh(blade(T),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),attr.count);
  const tr=new T.Object3D(),c=new T.Color(),palette=[0x765136,0x95723f,0x805c34,0xa17847,0x756039,0xb08a52];
  mesh.frustumCulled=false;mesh.name='keyaki / leaf litter';
  // Ensure the renderer has an instanced colour buffer before its first draw.
  mesh.setColorAt(0,c);let version=-1;
  function update(){
   if(version===attr.version)return;
   version=attr.version;let kept=0;
   for(let i=0;i<attr.count;i++){
    const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
    if(y < -9000 || blocked(x,z))continue;
    const seed=x*7.13+z*4.39,size=.060+.079*unit(seed);
    tr.position.set(x,y-.031,z);tr.rotation.set(0,unit(seed+1)*6.283185,0);
    tr.scale.set(size,size,size*(.85+.35*unit(seed+2)));tr.updateMatrix();
    mesh.setMatrixAt(kept,tr.matrix);mesh.setColorAt(kept++,c.setHex(palette[Math.floor(unit(seed+3)*palette.length)]))
   }
   mesh.count=kept;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  }
  update();
  // Update before Three traverses instanced attributes, not during the draw.
  // Source is a Group. Check the simulation version from the scene's pre-render hook.
  // Release only the overlay. The simulation owns its point geometry and texture.
  const scene=window.__qw.scene,pre=scene.onBeforeRender,original=points.material.visible;
  let released=false;
  function prepare(...args){pre?.apply(this,args);if(!released&&points.visible)update()}
  function release(){
   if(released)return;
   released=true;
   points.removeEventListener('removed',release);
   points.geometry.removeEventListener('dispose',release);
   if(scene.onBeforeRender===prepare)scene.onBeforeRender=pre;
   points.material.visible=original;
   points.remove(mesh);mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();
   report.ground--;
  }
  points.addEventListener('removed',release);
  points.geometry.addEventListener('dispose',release);
  scene.onBeforeRender=prepare;
  points.add(mesh);points.material.visible=false;report.ground++;
 }
 function finish(T,q){
  const pts=q.world.children.filter(o=>o.isPoints&&o.material?.map?.image?.width===32&&o.material.alphaTest===.4);
  const groundPts=pts.find(o=>!o.material.transparent&&[300,450].includes(o.geometry.attributes.position.count));
  const falling=pts.find(o=>o.material.transparent&&[30,46].includes(o.geometry.attributes.position.count)&&o.material.map===groundPts?.material.map);
  if(!groundPts||!falling)return false;
  const remount=()=>{
   if(window.__qw!==q||report.ground||!groundPts.parent)return;
   if(!groundPts.geometry?.attributes?.position||groundPts.material?.map!==falling.material?.map)return;
   ground(T,groundPts);
  };
  groundPts.addEventListener('added',remount);
  remount();
  falling.material.size=.145;falling.material.color.setHex(0x96713f);report.fall++;
  for(const o of q.world.children){
   const m=o.material;
   if(o.isInstancedMesh&&m?.isMeshLambertMaterial&&m.map?.image?.width===128&&m.alphaTest===.35&&[140,220].includes(o.instanceMatrix.count)){
    // Reduce the size and saturation of the original large orange discs.
    const ctx=m.map.image.getContext('2d');ctx.clearRect(0,0,128,128);
    for(let j=1;j<=135;j++){
     const a=unit(j)*Math.PI*2,r=Math.sqrt(unit(j+150))*56;
     ctx.save();ctx.translate(64+Math.cos(a)*r,64+Math.sin(a)*r);ctx.rotate(unit(j+300)*6.28);
     ctx.fillStyle='hsl('+(25+unit(j+450)*20)+',36%,'+(24+unit(j+600)*21)+'%)';
     const l=1.7+unit(j+750)*2.2;ctx.beginPath();ctx.moveTo(-l,0);ctx.quadraticCurveTo(.2*l,-.87*l,l,0);ctx.quadraticCurveTo(-.2*l,.72*l,-l,0);ctx.fill();ctx.restore()
    }
    m.map.needsUpdate=true;report.mat++
   }
  }
  return true
 }
 let tries=0,loading=false;
 function scan(){
  const q=window.__qw;
  if(q?.ACT&&q.scene&&q.world&&!loading){
   loading=true;
   import('three').then(T=>{if(!finish(T,q))report.error='leaf source not found'}).catch(e=>{report.error=String(e)})
  }else if(++tries<240)setTimeout(scan,250)
 }
 scan()
})();
