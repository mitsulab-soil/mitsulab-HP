/* mitsulabの島：主人公の後ろから見る、360度の視点と歩きの操作（島と室内で共用）
   PC：WASD・↑↓で歩く／←→・Q E で向きを回す／ドラッグで見回す／ホイールで寄り引き
   スマホ：左半分に指を置くとスティック／右半分をなぞって見回す／2本指で寄り引き */
(()=>{
'use strict';
const TAU=Math.PI*2;
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
window.Roam=function(el,opt={}){
 const o=Object.assign({yaw:0,pitch:.32,dist:4.2,min:1.8,max:7.5,low:-.05,high:1.2,follow:true},opt);
 const st={yaw:o.yaw,pitch:o.pitch,dist:o.dist,on:false,lastLook:-1e9,lastInput:-1e9};
 const keys=new Set(),joy={id:null,ox:0,oy:0,x:0,y:0},looks=new Map();
 let pinch=null,mouse=null;
 const host=el.parentNode;
 const pad=document.createElement('div');pad.className='roam-joy';pad.setAttribute('aria-hidden','true');pad.innerHTML='<i></i>';
 const tip=document.createElement('div');tip.className='roam-tip';tip.setAttribute('aria-hidden','true');
 tip.innerHTML='<span>左で歩く</span><span>右で見回す</span>';
 host.append(pad,tip);
 const coarse=()=>matchMedia('(pointer:coarse)').matches;
 function rest(){pad.classList.remove('live');pad.style.left=pad.style.top='';pad.firstChild.style.transform=''}
 function knob(){
  const r=pad.offsetWidth*.32||38;
  pad.firstChild.style.transform='translate('+joy.x*r+'px,'+joy.y*r+'px)';
 }
 function seen(){st.lastInput=performance.now();if(!tip.classList.contains('gone'))setTimeout(()=>tip.classList.add('gone'),1400);o.onInput?.()}
 const grab=id=>{try{el.setPointerCapture(id)}catch{}};
 const local=e=>{const b=el.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top,b]};
 function down(e){
  if(!st.on)return;
  const [x,y,b]=local(e);
  if(e.pointerType==='mouse'){
   if(e.button!==0)return;
   mouse={x:e.clientX,y:e.clientY,moved:0};grab(e.pointerId);return;
  }
  grab(e.pointerId);e.preventDefault();
  if(joy.id===null&&x<b.width*.45&&looks.size===0){
   joy.id=e.pointerId;joy.ox=x;joy.oy=y;joy.x=joy.y=0;
   pad.classList.add('live');pad.style.left=x+'px';pad.style.top=y+'px';knob();
  }else{
   looks.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()});
   if(looks.size===2){const [a,c]=[...looks.values()];pinch={d:Math.hypot(a.x-c.x,a.y-c.y),dist:st.dist}}
  }
  seen();
 }
 function move(e){
  if(!st.on)return;
  if(mouse&&e.pointerType==='mouse'){
   const dx=e.clientX-mouse.x,dy=e.clientY-mouse.y;mouse.x=e.clientX;mouse.y=e.clientY;mouse.moved+=Math.abs(dx)+Math.abs(dy);
   turn(dx,dy);return;
  }
  if(e.pointerId===joy.id){
   const [x,y]=local(e),r=(pad.offsetWidth||116)*.42;
   let u=(x-joy.ox)/r,v=(y-joy.oy)/r;const m=Math.hypot(u,v);if(m>1){u/=m;v/=m}
   joy.x=u;joy.y=v;knob();seen();return;
  }
  const p=looks.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(looks.size>=2&&pinch){
   const [a,c]=[...looks.values()],d=Math.hypot(a.x-c.x,a.y-c.y);
   st.dist=Math.max(o.min,Math.min(o.max,pinch.dist*pinch.d/Math.max(20,d)));
  }else turn(dx*1.15,dy*1.15);
  seen();
 }
 function up(e){
  if(mouse&&e.pointerType==='mouse'){
   const tap=mouse.moved<6;mouse=null;
   if(tap)o.onTap?.(e);return;
  }
  if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;rest();return}
  const p=looks.get(e.pointerId);
  if(p){
   looks.delete(e.pointerId);pinch=null;
   if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<9&&performance.now()-p.t<350)o.onTap?.(e);
  }
 }
 function turn(dx,dy){
  st.yaw=wrap(st.yaw-dx*.0062);
  st.pitch=Math.max(o.low,Math.min(o.high,st.pitch+dy*.0045));
  st.lastLook=performance.now();seen();
 }
 const lost=e=>{if(e.pointerId===joy.id||looks.has(e.pointerId))up(e)},menu=e=>{if(st.on)e.preventDefault()};
 const wheel=e=>{
  if(!st.on)return;e.preventDefault();
  st.dist=Math.max(o.min,Math.min(o.max,st.dist*Math.exp(e.deltaY*.0012)));seen();
 };
 const on=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',lost],['contextmenu',menu],['wheel',wheel,{passive:false}]];
 on.forEach(([n,f,x])=>el.addEventListener(n,f,x));
 const map={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',d:'r',arrowleft:'tl',arrowright:'tr',q:'tl',e:'tr'};
 function key(e,on){
  if(!st.on||e.altKey||e.ctrlKey||e.metaKey)return false;
  if(e.target.closest?.('input,select,textarea'))return false;
  const k=map[e.key.toLowerCase()];if(!k)return false;
  if(on){keys.add(k);seen()}else keys.delete(k);
  e.preventDefault();return true;
 }
 function clear(){keys.clear();joy.id=null;joy.x=joy.y=0;looks.clear();pinch=null;mouse=null;rest()}
 const api={
  state:st,
  key,
  /* 画面に対する入力を、世界の向き（x,z）に直す。大きさは0〜1 */
  input(dt){
   const t=(keys.has('tr')?1:0)-(keys.has('tl')?1:0);
   if(t)st.yaw=wrap(st.yaw-t*dt*1.9),st.lastLook=performance.now();
   const f=(keys.has('f')?1:0)-(keys.has('b')?1:0)-joy.y,s=(keys.has('r')?1:0)-(keys.has('l')?1:0)+joy.x;
   let m=Math.hypot(f,s);if(m<.12)return {x:0,z:0,m:0};
   const k=Math.min(1,m)/m,sy=Math.sin(st.yaw),cy=Math.cos(st.yaw);
   const x=(-sy*f+cy*s)*k,z=(-cy*f-sy*s)*k;
   /* 前へ進むときは、少し遅れてカメラが主人公の背中に回る（指で見回した直後は回らない） */
   if(o.follow&&f>.35&&performance.now()-st.lastLook>1600){
    const want=Math.atan2(-x,-z);st.yaw=wrap(st.yaw+wrap(want-st.yaw)*Math.min(1,dt*1.1*f));
   }
   return {x,z,m:Math.min(1,m)};
  },
  busy(){return keys.size>0||joy.id!==null||looks.size>0||!!mouse},
  /* 目標点の周りを回るカメラの位置 */
  place(cam,tx,ty,tz,d=st.dist){
   const cp=Math.cos(st.pitch);
   cam.position.set(tx+Math.sin(st.yaw)*cp*d,ty+Math.sin(st.pitch)*d,tz+Math.cos(st.yaw)*cp*d);
   cam.lookAt(tx,ty,tz);
  },
  enable(on){
   st.on=on;clear();host.classList.toggle('roaming',on);
   tip.classList.toggle('gone',!on||!coarse());
   if(on&&coarse()){tip.classList.remove('gone');setTimeout(()=>tip.classList.add('gone'),5200)}
  },
  stop:clear,
  destroy(){api.enable(false);on.forEach(([n,f,x])=>el.removeEventListener(n,f,x));pad.remove();tip.remove()}
 };
 return api;
};
})();
