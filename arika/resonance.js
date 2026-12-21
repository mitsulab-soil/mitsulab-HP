import * as T from 'three';
export function resonance(scene,sound,sources){
 const traces=new Map(),samples=new Float32Array(512),N=128;
 for(const [id,s] of sound.src){
  if(!sources[id])continue;
  const analyser=sound.ctx.createAnalyser();analyser.fftSize=512;s.abs.connect(analyser);
  const geom=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(N*3),3);
  geom.setAttribute('position',attr);
  const line=new T.LineLoop(geom,new T.LineBasicMaterial({color:sources[id].c,transparent:true,depthWrite:false,opacity:0}));
  line.frustumCulled=false;line.visible=false;line.name='resonance-'+id;scene.add(line);
  traces.set(id,{line,attr,analyser,level:0})
 }
 return (id,time,dt)=>{
  for(const [key,t] of traces){
   const active=key===id,src=sources[key],{line,attr}=t;
   if(!active&&!line.visible)continue;
   let amp=0;
   if(active){t.analyser.getFloatTimeDomainData(samples);for(let v of samples)amp+=v*v; amp=Math.min(1,Math.sqrt(amp/512)*12)}
   t.level+=(amp-t.level)*(1-Math.exp(-dt*(active?14:5)));
   line.visible=t.level>.003;if(!line.visible)continue;
   line.position.fromArray(src.p);line.material.opacity=.65*Math.sqrt(t.level);
   line.scale.setScalar(Math.max(.045,Math.min(.65,src.size))*(.56+t.level*.26));
   for(let j=0;j<N;j++){
    const a=2*Math.PI*j/N,r=1+.12*Math.sin(3*a+time)+.36*(active?samples[j*4]:0)*Math.sin(a/2);
    attr.setXYZ(j,r*Math.cos(a),r*Math.sin(a),.18*Math.sin(5*a-time))
   }
   attr.needsUpdate=true;line.rotation.y=.4*Math.sin(time*.7)
  }
 }
}
