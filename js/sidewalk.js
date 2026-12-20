/* Companion lanes in camera space. Keep the host's AoiMotion, collision and ground solvers. */
;(()=>{
 if(window.mitsuSidewalk)return
 const followers=new WeakSet(),states=new WeakMap(),clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
 const balanced=new WeakSet()
 function balance(m){
  if(!m?.pz||balanced.has(m))return
  balanced.add(m)
  m.posture='upright';m.uprightW=.34
  Object.assign(m.pz,{ws:.38,sway:.54,lat:.22,mT:.23,mN:.24,mA:.56,mH:.25,tilt:.55,gest:.76,away:.6,chestUp:.016,shBack:.026})
 }
 function lane(owner,viewer,yaw,cam,dt,side,free,island){
  if(!viewer||!Number.isFinite(yaw))return null
  let t=states.get(owner)
  if(!t){t={yaw,side:side<0?-1:1,speed:0,x:viewer.x,z:viewer.z,hold:0};states.set(owner,t)}
  const elapsed=clamp(dt||.016,.001,.1),dist=Math.hypot(viewer.x-t.x,viewer.z-t.z)
  t.x=viewer.x;t.z=viewer.z
  const speed=dist/elapsed
  t.speed+=((speed<7?speed:0)-t.speed)*(1-Math.exp(-elapsed*12))
  let turn=Math.atan2(Math.sin(yaw-t.yaw),Math.cos(yaw-t.yaw))
  t.yaw+=dist>4?turn:turn*(1-Math.exp(-elapsed*8))
  const fx=-Math.sin(t.yaw),fz=-Math.cos(t.yaw)
  const aspect=cam.aspect||innerWidth/innerHeight,half=Math.tan((cam.fov||60)*Math.PI/360)*aspect/(cam.zoom||1)
  const f=clamp(1.80/Math.tan((cam.fov||60)*Math.PI/360),2.35,3.55)
  // Narrowing the viewport: pull the walking goal inward briefly, never relocate the body.
  if(!island&&aspect<.8&&t.aspect>1.1)t.narrow=.48
  if(aspect>=.8)t.narrow=0
  t.aspect=aspect
  const bias=t.narrow?Math.min(1,t.narrow/.18,(.48-t.narrow)/.13):0
  t.narrow=Math.max(0,(t.narrow||0)-elapsed)
  const s=clamp(f*half*(aspect<.8?.47:.53),.28,island?1.48:1.18)*(1-.36*bias)
  // Do not swap shoulders on each path-centre crossing.
  let preferred=t.side
  if(t.hold<=0&&side===-2)preferred=-1
  t.hold=Math.max(0,t.hold-elapsed)
  for(let i=0;i<6;i++){
   const sign=i<3?preferred:-preferred
   const lateral=s*(i%3===1?.72:1)*sign
   const ahead=f*(i%3===2?.87:1)
   const x=t.x+fx*ahead-fz*lateral,z=t.z+fz*ahead+fx*lateral
   if(!free(x,z,.36))continue
   if(t.side!==sign)t.hold=1.4
   t.side=sign;t.tx=x;t.tz=z;t.f=ahead;t.s=lateral
   return t
  }
  return null
 }
 function city(a,cam,c,walk,out,dt,side){
  balance(a.m)
  if(!a.F?.free||!a.m)return
  // Near a stable shoulder position, avoid starting a second short walk after braking.
  const F=a.F
  if(typeof F.step==='function'&&!followers.has(F)){
   const step=F.step
   F.step=function(delta,x,z,options){
    if(options&&!options.moving&&!options.stop&&a.sidewalk&&this.m?.pos){
     const dx=this.m.pos.x-c.pos.x,dz=this.m.pos.z-c.pos.z
     const sy=Math.sin(a.sidewalk.yaw),cy=Math.cos(a.sidewalk.yaw)
     const forward=-dx*sy-dz*cy
     const half=Math.tan((cam.fov||60)*Math.PI/360)*cam.aspect/(cam.zoom||1)
     const screen=(dx*cy-dz*sy)*a.sidewalk.side/(half*forward)
     if(forward>1.9&&screen>.23&&screen<.67)options.far=Math.max(options.far||0,1.3)
    }
    return step.call(this,delta,x,z,options)
   }
   followers.add(F)
  }
  const yaw=c.yaw+(c.look||0)
  const t=lane(a,c.pos,yaw,cam,dt,side,a.F.free,false)
  if(!t){a.sidewalk=null;return}
  out.x=t.tx;out.z=t.tz
  a.side=t.side
  // Seed the existing gait with a forward heading, turn slightly inward at rest.
  const fw=t.yaw+Math.PI
  t.face=fw+t.side*(walk.moving?.045:.33)
  a.sidewalk=t
 }
 function island(w,cam,dt,free){
  balance(w.av3?.())
  if(w.room||w.crossing||w.nearAv){w.sidewalk=null;return null}
  const t=lane(w,w,w.yaw,cam,dt,1,free,true)
  w.sidewalk=t
  return t
 }
 window.mitsuSidewalk={city,island,lane,version:'1216c'}
})()
