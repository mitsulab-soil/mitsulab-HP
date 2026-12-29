/* 積：下へ読み進むほど、小人たちが御社の仕事を積みあげる。引っぱると回せる */
addEventListener('DOMContentLoaded',async()=>{'use strict';const T=THREE,{$,clamp}=U,cv=$('#gl'),bt=$('#butai');let rd;try{rd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){const k=await U.rittai();cv.replaceWith(Object.assign(U.egaku(k,900),{style:'position:absolute;inset:auto 0 24%;margin:auto;width:86%;height:auto'}));return}
const K=await U.rittai(),[w,h,d]=K.s,N=K.n,V=K.v,sc=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,.1,900);
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.toneMapping=T.NoToneMapping;
sc.add(new T.HemisphereLight(0xffffff,0xf4c23f,1.7));const sun=new T.DirectionalLight(0xffffff,2.6);sun.position.set(-30,70,46);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-48,right:48,top:60,bottom:-40,near:1,far:220});sun.shadow.normalBias=.4;sc.add(sun);
const g=new T.Group;sc.add(g);const box=new T.BoxGeometry(.97,.97,.97),im=new T.InstancedMesh(box,new T.MeshStandardMaterial({roughness:.75}),N);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);
const yuka=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.17}));yuka.rotation.x=-Math.PI/2;yuka.position.y=-.02;yuka.receiveShadow=true;sc.add(yuka);
const c=new T.Color,m=new T.Matrix4,P=new Float32Array(N*3),S=new Float32Array(N),D=new Float32Array(N*3),st=new Uint8Array(N);/* 0=まだ 1=飛んでいる 2=積めた */
for(let i=0;i<N;i++){P[i*3]=V[i*4]-w/2+.5;P[i*3+1]=V[i*4+1]+.5;P[i*3+2]=V[i*4+2]-d/2+.5;im.setColorAt(i,c.set('#'+K.p[V[i*4+3]]));m.makeScale(0,0,0);im.setMatrixAt(i,m)}
const EL=.52,R=Math.random;let yaw=-.62,vy=0,num=0,nn=0,kobore=0,hiku=null,W1=1,H1=1,sh=0;
U.ue=1;const size=()=>{const W=bt.clientWidth,H=bt.clientHeight;W1=W;H1=H;rd.setPixelRatio(Math.min(devicePixelRatio||1,1.75));rd.setSize(W,H,false);const hw=Math.hypot(w,d)*.5,need=Math.max(hw*2.12/W*H,(h+hw*1.1)*(U.sp?1.32:1.34));const a=need/2,o=need*(U.sp?.10:.13);Object.assign(cam,{left:-a*W/H,right:a*W/H,top:a+h*.42-o*.2,bottom:-a+h*.42-o*.2});cam.updateProjectionMatrix();U.kaku()};
size();addEventListener('resize',size);new ResizeObserver(size).observe(bt);cam.position.set(0,120*Math.sin(EL),120*Math.cos(EL));cam.lookAt(0,0,0);
/* 小人の足もとから、升が飛び立つ */
const moto=i=>{const y=$('.niwa')?._y,l=y?.hito||[];let sx=R()*W1,sy=H1*.8;if(l.length){const a=l[i%l.length];a.el.style.opacity=1;sx=a.x;const r=$('.niwa').getBoundingClientRect(),b=bt.getBoundingClientRect();sy=r.top-b.top+r.height*.45}const v=new T.Vector3(sx/W1*2-1,1-sy/H1*2,-.6).unproject(cam);g.worldToLocal(v);D.set([v.x,v.y,v.z],i*3)};
const oku=(i,x,y,z,s,r=0)=>{m.makeRotationY(r);m.scale(new T.Vector3(s,s,s));m.setPosition(x,y,z);im.setMatrixAt(i,m)};
const zenbu=n=>{for(let i=0;i<N;i++){const on=i<n;st[i]=on?2:0;oku(i,P[i*3],P[i*3+1],P[i*3+2],on?1:0)}num=n;im.instanceMatrix.needsUpdate=true};
const kt=$('.koutei b');let tob=[];
$('.mou').onclick=()=>{kobore=1.1;tob=[];U.kaku();if(U.still||U.tome){kobore=0}};
cv.addEventListener('pointerdown',e=>{hiku=e.clientX;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});cv.addEventListener('pointermove',e=>{if(hiku===null)return;vy=(e.clientX-hiku)*.007;yaw+=vy;hiku=e.clientX;U.kaku()});const oya=()=>{hiku=null;cv.style.cursor=''};cv.addEventListener('pointerup',oya);cv.addEventListener('pointercancel',oya);
const e0=new Float32Array(N);U.hajime((dt,dy,now,go)=>{const hitu=Math.round(N*clamp(.34+U.zen()*.74));
 if(!go){zenbu(hitu)}else if(kobore>0){kobore-=dt;const q=1.1-kobore;for(let i=0;i<num;i++){const a=(i*2.399)%6.283,f=(i%7)/7;oku(i,P[i*3]+Math.cos(a)*q*16*(.4+f),Math.max(.5,P[i*3+1]+q*14*f-q*q*46),P[i*3+2]+Math.sin(a)*q*16*(.4+f),clamp(kobore*3),q*5*f)}if(kobore<=0){zenbu(0);tob=[]}im.instanceMatrix.needsUpdate=true}
 else{const saki=hitu-num;if(saki>0){nn+=Math.max(saki*1.1,N*.045)*dt;while(nn>1&&num<hitu){nn--;const i=num++;st[i]=1;S[i]=0;moto(i);tob.push(i)}}else if(saki<-N*.02){const i=Math.max(hitu,num-Math.ceil(N*dt*.9));for(let j=i;j<num;j++){st[j]=0;oku(j,0,0,0,0)}tob=tob.filter(j=>j<i);num=i;im.instanceMatrix.needsUpdate=true}
  if(tob.length){tob=tob.filter(i=>{const t=S[i]=S[i]+dt*1.25,q=U.ease(clamp(t)),j=i*3,a=Math.sin(q*Math.PI)*(9+i%5);oku(i,U.mix(D[j],P[j],q),U.mix(D[j+1],P[j+1],q)+a,U.mix(D[j+2],P[j+2],q),t<1?.35+.65*q:1,(1-q)*4);return t<1});im.instanceMatrix.needsUpdate=true}}
 if(hiku===null){yaw+=go?dt*.13+vy:0;vy*=.94}g.rotation.y=yaw;const p=Math.round(num/N*100);if(p!==kt.dataset.p){kt.dataset.p=p;kt.textContent=p}rd.render(sc,cam)});
addEventListener('tome',e=>{const y=document.querySelector('.niwa')});window.TSUMU={n:()=>num,N};
});
