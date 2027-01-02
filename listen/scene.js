import {soundSpace} from './space79.js';
let mada23=true,ba23='';const sawatta=()=>{if(mada23){mada23=false;$('#place').textContent=ba23}};
import {earth} from './earth.js?v=9';
import {ma,shikiMatsu} from './ma.js';
import * as T from '../vendor/three/build/three.module.js';
const $=s=>document.querySelector(s),canvas=$('canvas'),play=$('#kiku'),out=$('output'),status=$('#status');
const n=Number(new URLSearchParams(location.search).get('s')),mode=[0,1,2,3].includes(n)?n:0;
const titles=['海峡の音','世界音楽地図','音楽考古学','音楽の遺伝子解析'];
$('h1').textContent=titles[mode];document.title=titles[mode]+'｜mitsulab';
$('#nani').textContent=['青森と函館。港を発つ船の時刻を、24秒の音に。','二つの土地の旋律が、\u200bとなりから\u200bとなりへ伝わる。','古代の旋律「セイキロスの墓碑銘」。石に残る音と想像で補う音を聴き比べる。','さくらさくらの音型と比べる。金の橋は、隣り合う音の高低差が同じところ。'][mode];
$('#sources').onclick=()=>$('dialog').showModal();
const guide=on=>{if(mode!==1)return;document.body.classList.toggle('in',on);$('#how').textContent=(on?'引いて見回す':'地球を引いて回す')+'・押すと一つの六角形に決まる・左の円で歩く'};if(mode===1){document.body.classList.add('m1');guide(false)}
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>$('#full').textContent=document.fullscreenElement?'戻る':'全画面';
const V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.05,100),r=new T.WebGLRenderer({canvas,antialias:true});
scene.background=new T.Color(0x04111d);scene.fog=new T.FogExp2(0x04111d,.039);
const world=new T.Group();scene.add(world);scene.add(new T.HemisphereLight(0xe6fff7,0x123144,1.6));
let sun=new T.DirectionalLight(0xffdda0,3);sun.position.set(-3,6,4);scene.add(sun);
let rim=new T.PointLight(0x43dfff,48);rim.position.set(3,1,-2);scene.add(rim);
const sea=0x89eee1,gold=0xffc27d,white=0xf2f2de,colors=[sea,gold,0xeac4a6,0x9acfff];
function line(pts,color=sea,opacity=.5,parent=world){let o=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));parent.add(o);return o}
function mesh(g,c,p,parent=world){let o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.52,metalness:.24}));o.position.copy(p);parent.add(o);return o}
function label(text,p,color='#d6fff7'){
 let c=document.createElement('canvas');c.width=1024;c.height=192;let x=c.getContext('2d');x.font='84px "Hiragino Mincho ProN","Yu Mincho",serif';x.fillStyle=color;x.textAlign='center';x.shadowColor='#000';x.shadowBlur=16;x.fillText(text,512,124);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let o=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));o.scale.set(2.6,.49,1);o.position.copy(p);o.userData.anchor=p.clone();world.add(o);return o
}
const sample=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
let clouds=new T.BufferGeometry().setFromPoints(sample(1700,()=>V((Math.random()-.5)*36,(Math.random()-.5)*24,(Math.random()-.5)*36)));
if(mode!==1)scene.add(new T.Points(clouds,new T.PointsMaterial({size:.019,color:0x60938f,transparent:true,opacity:.65})));
const scores=[[9,9,11,9,9,11,9,11,12,11,9,11],[0,2,4,0,0,2,4,0,4,5,7,4],[0,2,4,7,7,9,7,4,0,2,4,4],[9,16,16,13,14,16,14,13,14,16,14,13]],beats=[[2,2,4,2,2,4,2,2,2,2,2,1],[2,2,2,2,2,2,2,2,2,2,4,2],[1,1,2,2,3,1,1,3,2,2,1,3],[1,2,3,1,1,1,3,2,1,1,1,1]];
const sites=[['日本',139,36,'さくらさくら','Asia/Tokyo'],['フランス',2,47,'フレール・ジャック','Europe/Paris'],['米国',-82,38,'おおスザンナ','America/New_York'],['トルコ',28,38,'セイキロス','Europe/Istanbul']];
let choice=0,pair=[0,1],events=[],waves=[],cycle=8,t0=0,playing=false,ctx,scoreBus,clips=[],bus,sources=new Set(),panners=new Map(),scheduled=0;
const IN23=mode===1?'地球の中へ':'音の中へ';let inside23=false,last=0,yaw=0,pitch=.17,near=false,land=[],phase=0,rate=1;
let fine=1.7,hud=[0,0];function resize(){let w=innerWidth,h=innerHeight;hud=[$('header').offsetHeight,h-$('footer').offsetHeight];r.setPixelRatio(Math.min(devicePixelRatio,fine));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
onresize=resize;resize();

const fieldNames={aomori:'青森出航',hakodate:'函館入港',kashiwa:'柏の野鳥',rennes:'レンヌのアオガラ',york:'米国のササゴイ類',tanbur:'イスタンブールのタンブール',rhodes:'ロドス島の夜'};
const fieldIDs=[['aomori','hakodate'],['kashiwa','rennes','york','tanbur'],['rhodes','tanbur'],['kashiwa','rennes','york','tanbur']][mode];
const channels=[],eye=V(),goal=V(),inv=new T.Quaternion(),vec=V(),orient=new T.Euler(0,0,0,'YXZ');
let turn=0,look=0,mix=0,skyReady=false;
await ma();const ball23=mode===1?await earth(scene,colors,r):null,landscape=()=>{},RM23=matchMedia('(prefers-reduced-motion:reduce)').matches;let yawNow=null,pitchNow=0,fired=new Map();
const clock=id=>sites[id][0]+'　'+new Intl.DateTimeFormat('ja-JP',{timeZone:sites[id][4],hour:'numeric',minute:'2-digit'}).format(new Date);
// 土地の名と時刻は地球の外へ逃がし、細い線で結ぶ。決まった六角形の場所は、下の行だけに出す（地球の上に字を重ねない）
const tags=ball23&&(()=>{
 const box=document.createElement('div');box.id='tags';box.innerHTML='<svg aria-hidden="true"><path/><path/></svg><b></b><b></b>';document.body.append(box);
 const b=[...box.querySelectorAll('b')],way=[...box.querySelectorAll('path')],st=b.map(()=>({w:0,h:0})),at=[],ids=[],n=V(),q=V(),px=v=>[(v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight];let rho=200;
 const fit=k=>{st[k].w=b[k].offsetWidth;st[k].h=b[k].offsetHeight;st[k].x=undefined},text=()=>ids.forEach((id,k)=>{const s=clock(id);if(b[k].textContent!==s){b[k].textContent=s;fit(k)}});setInterval(text,9e3);addEventListener('resize',()=>{hudAt=-1e9;for(let k=0;k<2;k++)fit(k)});
 const seen=p=>{q.copy(p).applyMatrix4(world.matrixWorld);n.copy(q).sub(world.position).normalize();const e=cam.position.clone().sub(world.position),d=e.length(),R=1.98*world.scale.x,s=px(q.clone().project(cam)),z=q.clone().applyMatrix4(cam.matrixWorldInverse).z;return{s,ok:z<-.1,front:d<R?1:T.MathUtils.smoothstep(n.dot(e)/d-R/d,-.12,.10)}};
 return{get rho(){return rho},
 set(list){list.forEach(([id,p],k)=>{ids[k]=id;at[k]=p});text()},
 place(dt){box.style.visibility=mix===1?'hidden':'';
 const d=cam.position.distanceTo(world.position),R=1.98*world.scale.x,inside=d<R*1.05,[top,bottom]=hud,m=innerWidth<620?12:28,c=px(q.copy(world.position).project(cam)),k0=1-Math.pow(.8,dt/16.7);
 rho=inside?innerHeight*.7:R/Math.sqrt(d*d-R*R)*innerHeight/2/Math.tan(cam.fov*Math.PI/360);const put=[];
 for(let k=0;k<2;k++){const {s,ok,front}=seen(at[k]),{w,h}=st[k];let x,y,on=ok?1:0;
 if(inside){x=s[0];y=s[1]-26;if(x<m+w/2||x>innerWidth-m-w/2||y<top||y>bottom-20)on=0;way[k].style.opacity=0}
 else{let ux=s[0]-c[0],uy=s[1]-c[1],l=Math.hypot(ux,uy)||1,f=Math.max(0,1-l/(rho*.45));ux=ux/l*(1-f)+(k?-.62:.62)*f;uy=uy/l*(1-f)-.78*f;l=Math.hypot(ux,uy);ux/=l;uy/=l;
 const far=innerWidth<620?18:34;x=c[0]+ux*(rho+far+w/2);y=c[1]+uy*(rho+far+h/2);
 const gap=()=>Math.hypot(T.MathUtils.clamp(c[0],x-w/2,x+w/2)-c[0],T.MathUtils.clamp(c[1],y-h/2,y+h/2)-c[1])-rho-9;for(let i=0;i<3&&gap()<0;i++){const g=-gap();x+=ux*g;y+=uy*g}
 x=T.MathUtils.clamp(x,m+w/2,innerWidth-m-w/2);if(gap()<0){const nx=T.MathUtils.clamp(c[0],x-w/2,x+w/2)-c[0],t=Math.sqrt(Math.max(0,(rho+9)**2-nx*nx))+h/2;y=c[1]+(uy<=.2?-t:t)}
 y=T.MathUtils.clamp(y,top+h/2-4,bottom-h/2);for(const p of put)if(Math.abs(p.x-x)<(p.w+w)/2+10&&Math.abs(p.y-y)<h+2)y=p.y-h-4>top?p.y-h-2:p.y+h+2;put.push({x,y,w});
 if(s[0]<-60||s[0]>innerWidth+60||s[1]<0||s[1]>innerHeight)on=0}
 const e=st[k];if(e.x===undefined){e.x=x;e.y=y}else if(inside){e.x=x;e.y=y}else{e.x+=(x-e.x)*k0;e.y+=(y-e.y)*k0}
 b[k].style.transform='translate('+(e.x-w/2).toFixed(1)+'px,'+(e.y-h/2).toFixed(1)+'px)';b[k].style.opacity=on*(.42+.58*front);
 if(!inside){const ex=T.MathUtils.clamp(s[0],e.x-w/2+4,e.x+w/2-4),ey=s[1]<e.y?e.y-h/2-1:e.y+h/2-3,side=Math.abs(s[1]-e.y)<h/2,gx=side?(s[0]<e.x?e.x-w/2-5:e.x+w/2+5):ex,gy=side?e.y:ey;way[k].setAttribute('d','M'+s[0].toFixed(1)+' '+s[1].toFixed(1)+'Q'+((s[0]+gx)/2+(gy-s[1])*.12).toFixed(1)+' '+((s[1]+gy)/2-(gx-s[0])*.12).toFixed(1)+' '+gx.toFixed(1)+' '+gy.toFixed(1));way[k].style.opacity=on*front*.75}}
 }}})();
const keys=new Set(),pad=$('#pad');
let dx=0,dz=0,stamp=0;
function move(x,z){
 const a=goal.x+x*Math.cos(turn)+z*Math.sin(turn),b=goal.z+x*Math.sin(turn)-z*Math.cos(turn);
 const radius=[.36,0,1.16*world.scale.x,.3][mode];
 if(Math.hypot(a,b+8)>radius){goal.x=T.MathUtils.clamp(a,-5.65,5.65);goal.z=T.MathUtils.clamp(b,-16.9,6.9)}
}
function steer(e){let rect=pad.getBoundingClientRect();dx=(e.clientX-rect.left)/rect.width*2-1;dz=1-2*(e.clientY-rect.top)/rect.height;let len=Math.max(1,Math.hypot(dx,dz));dx/=len;dz/=len;pad.style.setProperty('--x',dx*24+'px');pad.style.setProperty('--y',-dz*24+'px')}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)};
pad.onlostpointercapture=()=>{dx=dz=0;pad.style.cssText=''};
window.addEventListener('keydown',e=>{if(!$('dialog').open)keys.add(e.code)});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
const haloMap=(()=>{
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64);
 for(const [x,a] of [[0,1],[.07,.9],[.19,.42],[.52,.09],[1,0]])f.addColorStop(x,'rgba(255,255,255,'+a+')');
 g.fillStyle=f;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)
})();
const mist=new T.Points(new T.BufferGeometry().setFromPoints(sample(420,(_,i)=>V(Math.sin(i*456.3)*8,Math.sin(i*9.67)*3,Math.cos(i*545.2)*7-4))),new T.PointsMaterial({size:.052,map:haloMap,color:0xffdc9e,transparent:true,opacity:.61,depthWrite:false,blending:T.AdditiveBlending}));scene.add(mist);
function shine(parent,p,size,color){
 let b=new T.Sprite(new T.SpriteMaterial({map:haloMap,color,blending:T.AdditiveBlending,depthWrite:false,opacity:.8}));b.scale.set(size,size,1);b.position.copy(p);parent.add(b);return b
}
const volume79=ball23?{attach(){},update(){}}:soundSpace(scene,mode);let hall79;if(ball23){mist.visible=false;scene.fog=null}
const fieldLayer=new T.Group();scene.add(fieldLayer);
function selection(){
 if(mode===1)return pair.map(i=>fieldIDs[i]);
 if(mode===0&&choice)return [fieldIDs[choice-1]];
 if(mode===3)return [...new Set([fieldIDs[0],fieldIDs[choice]])];
 return fieldIDs
}
function arrange(){
 const ids=selection();ba23=ids.map(id=>fieldNames[id]).join('　／　');$('#place').textContent=mada23?'地球は、引くと回る':ba23;
 fieldLayer.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}if(o.isSprite)o.material.dispose()});fieldLayer.clear();
 ids.forEach((id,i)=>{
 const node=new T.Group(),sign=(mode===0?fieldIDs.indexOf(id):i)?1:-1;
 node.position.set(sign*3.7,mode===1?.68*sign:-.35, -5.2+sign*2.65);
 node.userData.id=id;fieldLayer.add(node);
 const bead=mesh(new T.IcosahedronGeometry(.012,2),sign>0?gold:sea,V(),node);
 bead.material.emissive.set(sign>0?gold:sea);
 for(let k=0;k<3;k++){
 let ring=new T.Mesh(new T.RingGeometry(.118,.124,48),new T.MeshBasicMaterial({color:sign>0?gold:sea,transparent:true,side:T.DoubleSide,depthWrite:false}));
 node.add(ring)
 }shine(node,V(),.105,sign>0?gold:sea)
 })
}
function adjust(){
 $('#mix').innerHTML=['<span>現地音＋</span><span>音型</span>','現地音のみ','音型のみ'][mix];
 if(!ctx)return;
 scoreBus.gain.setTargetAtTime(mix===1?0:1,ctx.currentTime,.04);
 for(let ch of channels)ch.g.gain.setTargetAtTime(mix===2?0:mix===1?.84:.43,ctx.currentTime,.05)
}
$('#mix').onclick=()=>{mix=(mix+1)%3;adjust()};
let ears;const fieldBuffers={},AC=window.AudioContext||window.webkitAudioContext,pre=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);
const get=async f=>{const a=await fetch(f);if(!a.ok)throw Error(f);return pre.decodeAudioData(await a.arrayBuffer())},recordings={},field=id=>recordings[id]??=get(id+'.mp3').then(b=>fieldBuffers[id]=b);
function graph(){
 if(ctx)return;ctx=window.__ac||=new AC({latencyHint:'interactive'});bus=ctx.createDynamicsCompressor();deguchi=ctx.createGain();bus.connect(deguchi).connect(ctx.destination);volume79.attach(ctx,bus);
 const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*[.76,1.15,2.45,1.65][mode]),ctx.sampleRate);
 for(let k=0;k<2;k++){let a=impulse.getChannelData(k);for(let i=0;i<a.length;i++){let s=i/ctx.sampleRate;if(s>.027)a[i]=(Math.random()-.5)*Math.pow(1-i/a.length,3)}}
 hall79=ctx.createConvolver();hall79.buffer=impulse;let wet=ctx.createGain();wet.gain.value=[.11,.13,.26,.18][mode];hall79.connect(wet).connect(bus);scoreBus=ctx.createGain();scoreBus.connect(hall79);scoreBus.connect(bus);
 ears=ctx.createPanner();ears.panningModel='HRTF';ears.connect(bus) // 頭と耳の表を先に読ませる（最初の音が遅れない）
}
function fields(){
 channels.length=0;
 for(let node of fieldLayer.children){
 const a=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createPanner();
 p.panningModel='HRTF';p.refDistance=1.9;p.rolloffFactor=.88;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=18000;p.connect(filter);filter.connect(bus);filter.connect(hall79);
 a.loop=true;g.gain.value=0;a.connect(g).connect(p);const id=node.userData.id,ch={node,p,g,filter};channels.push(ch);
 const put=()=>{if(!playing||!channels.includes(ch))return;a.buffer=fieldBuffers[id];a.start();sources.add(a)};if(!fieldBuffers[id])field(id).then(put).catch(()=>{});else ch.put=put;
 }
 adjust()
}
function locate(o,p){
 vec.setFromMatrixPosition(o.matrixWorld).sub(cam.position).applyQuaternion(inv);
 p.positionX.value=vec.x;p.positionY.value=vec.y;p.positionZ.value=vec.z
}
function walk(dir){move(0,dir*.62)}
$('#ahead').onclick=()=>walk(1);$('#back').onclick=()=>walk(-1);
let hudAt=-1e9;function updateView(dt=0){
 const h=innerHeight,ease=k=>1-Math.pow(1-k,dt/33.3);if(last-hudAt>500){hudAt=last;const f=$('footer').offsetHeight;hud=[$('header').offsetHeight,h-f];document.documentElement.style.setProperty('--foot',f+'px')}const [top,bottom]=hud;
 const d=Math.max(7.3,(mode===1?5.75:6.6)/cam.aspect,mode===1?5.35*h/Math.max(140,bottom-top):3.5*h/Math.max(140,bottom-top));
 const ratio=8/d;
 world.scale.setScalar(ratio);world.position.z=-8;
 if(mode===1){const y=inside23?yaw+Math.PI:yaw,d=Math.atan2(Math.sin(y-yawNow),Math.cos(y-yawNow));yawNow+=d*ease(.13);pitchNow+=((inside23?-pitch*.55:pitch)-pitchNow)*ease(.13);world.rotation.order='XYZ';world.rotation.set(pitchNow,yawNow+(RM23?0:.13*Math.sin(last*.00021)),0)}else{world.rotation.order='YXZ';world.rotation.set(pitch,yaw,0)}world.updateMatrixWorld();
 eye.lerp(goal,ease(.16));cam.position.copy(eye);cam.rotation.copy(orient.set(look,-turn,0,'YXZ'));
 cam.setViewOffset(innerWidth,h,0,(h-top-bottom)/2,innerWidth,h);
 cam.updateMatrixWorld();
 if(tags&&dt)tags.place(dt);
 for(const o of world.children)if(o.userData.anchor){
 const pt=o.userData.anchor.clone().applyMatrix4(world.matrixWorld).project(cam);
 if(pt.z<1 && pt.z>0 && Math.abs(pt.x)<1.22){
 pt.x=T.MathUtils.clamp(pt.x,-.79,.79);pt.y+=.045;
 o.position.copy(world.worldToLocal(pt.unproject(cam)))
 }else o.position.copy(o.userData.anchor)
 }
 inv.copy(cam.quaternion).invert();
 for(let [o,p] of panners)locate(o,p);
 fieldLayer.updateMatrixWorld();
 for(let ch of channels){locate(ch.node,ch.p);ch.filter.frequency.setTargetAtTime(18500/(1+.085*vec.length()**1.65),ctx.currentTime,.08)}
 for(let o of fieldLayer.children){
 o.lookAt(eye);
 for(let j=1;j<=3;j++){
 let u=((ctx?.currentTime||0)*.56+j/3)%1,ring=o.children[j];
 ring.visible=playing&&mix!==2;ring.scale.setScalar(.15+u*.47);ring.material.opacity=(1-u)*.33
 }}
}
function tone(p,time,note,dur,instrument,color,side,tag){
 const o=mesh(new T.IcosahedronGeometry(.066,2),color,p);
 o.glow=shine(o,V(),.34,color);o.material.emissive.set(color);o.material.emissiveIntensity=.32;
 events.push({o,time,note,dur,instrument,side,tag});return o
}
const globe=(lon,lat,r=2)=>{let a=lon*Math.PI/180,b=lat*Math.PI/180;return V(r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a))};
const songs=()=>out.textContent=pair.map(i=>sites[i][3]).join('　×　');let home=null;
function build(){home=null;hudAt=-1e9;asked=false;document.body.classList.remove('toi');$('#place').hidden=false;
 for(let p of panners.values())p.disconnect();panners.clear();
 world.traverse(o=>{o.geometry?.dispose();if(o.material?.map!==haloMap)o.material?.map?.dispose();o.material?.bumpMap?.dispose();o.material?.dispose()});world.clear();events=[];waves=[];
 if(mode===0){
 cycle=24;pitch=.41;
 for(let i=0;i<68;i++){
 const o=line(sample(100,t=>V(t*14-7,-.77+.06*Math.sin(29*t+i*.34)+.046*Math.cos(11*t-i*.18),i*.14-4.8)),i%5?0x488d97:sea,.14);waves.push(o)
 }
 const ports=[V(-1.75,-.38,1.1),V(1.75,-.38,-1.1)];
 ports.forEach((p,k)=>{
 const sign=k?1:-1;
 const pier=(x,y,z)=>p.clone().add(V(sign*x,y,z));
 mesh(new T.BoxGeometry(1.94,.09,.39),0x443532,pier(.87,-.14,0));
 for(let j=0;j<8;j++){
 const x=j*.24;
 mesh(new T.BoxGeometry(.231,.035,.42),j%2?0x8b7160:0x705949,pier(x,-.08,0));
 for(let z of [-.17,.17])mesh(new T.CylinderGeometry(.024,.035,.65,8),0x352c23,pier(x,-.286,z))
 }
 mesh(new T.CylinderGeometry(.061,.11,.52,12),0xede4d2,pier(.14,.19,-.06));
 mesh(new T.CylinderGeometry(.09,.09,.09,12),0x412d29,pier(.14,.46,-.06));
 mesh(new T.ConeGeometry(.12,.09,12),0x633727,pier(.14,.63,-.06));
 shine(world,pier(.14,.54,-.06),.88,0xffc383);
 for(let j=0;j<25;j++){
 const x=.14+.05*Math.sin(j*42),z=.25+j*.037;
 line([pier(x-.023-j*.002,-.38,z),pier(x+.03,-.38,z)],0xffc276,.75-j*.026)
 }
 
 label(k?'函館':'青森',p.clone().add(V(0,1.04,0)));
 const mins=k?[200,460,750,1050,1215,1325]:[150,385,615,860,1035,1345];
 mins.forEach((m,i)=>{
 let path=sample(65,t=>p.clone().lerp(ports[1-k],t).add(V(0,Math.sin(Math.PI*t)*(.58+i*.15),Math.sin(Math.PI*t)*(k?-.42:.42))));
 line(path,colors[k],.155);let o=tone(p.clone(),m/60,k?7:0,1.3,k?0:1,colors[k],k,(k?'函館 ':'青森 ')+String(Math.floor(m/60)).padStart(2,'0')+'時'+String(m%60).padStart(2,'0')+'分 発');
 events.at(-1).path=path;
 let wake=new T.Mesh(new T.RingGeometry(.96,1,80),new T.MeshBasicMaterial({color:colors[k],transparent:true,side:T.DoubleSide,depthWrite:false}));wake.rotation.x=-Math.PI/2;wake.position.copy(p);wake.position.y=-.74;world.add(wake);events.at(-1).wake=wake
 })
 });
 }else if(mode===1){
 const ends=pair.map((id,k)=>{
 let [name,x,y]=sites[id],p=globe(x,y,2.12);let t=0;
 scores[id].forEach((n,i)=>{const o=tone(p.clone(),t,n-5,.54,k,colors[k],k);o.glow.visible=o.visible=i===0;o.glow.scale.setScalar(.62);o.glow.material.opacity=.5;t+=beats[id][i]*.234});line([globe(x,y,1.98),p],colors[k],.9);return p
 });
 tags.set(pair.map((id,k)=>[id,ends[k]]));ball23.pair(...ends,sample(60,t=>ends[0].clone().lerp(ends[1],t).normalize().multiplyScalar(2.12-.08*Math.sin(Math.PI*t))));fired.clear();
 const mid=ends[0].clone().add(ends[1]).normalize();yaw=-Math.atan2(mid.x,mid.z);pitch=T.MathUtils.clamp(Math.asin(mid.y),.2,.5);if(yawNow===null){yawNow=yaw;pitchNow=pitch}
 songs()
 }else if(mode===2){
 cycle=6;pitch=.12;
 const slab=mesh(new T.CylinderGeometry(.91,1.09,3.12,96,86),0xb59b77,V());
 const pos=slab.geometry.attributes.position,cs=[];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),vein=Math.sin(14*y+4*x+Math.sin(z*14)),grit=Math.sin(734*x+z*142+y*874),cut=.08*Math.abs(Math.sin(7*x+4*z))*Math.pow(Math.max(0,y/1.56),8);
 let v=.68+.07*vein+.14*grit+.14*Math.sin(y*4+z*7);cs.push(v,v*.96,v*.9);pos.setXYZ(i,x*(1+.003*grit),y-cut,z*(1+.005*vein+.002*grit))}
 slab.geometry.setAttribute('color',new T.Float32BufferAttribute(cs,3));const grain=new Uint8Array(512*512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 const vein=Math.sin(y*.13+Math.sin(x*.042)*2+Math.cos(y*.019)*4);
 grain[y*512+x]=100+Math.random()*83+vein*20+Math.sin(x*.09+y*.12)*12}
 const relief=new T.DataTexture(grain,512,512,T.RedFormat);
 relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.repeat.set(3,2);relief.magFilter=T.LinearFilter;relief.minFilter=T.LinearMipMapLinearFilter;relief.generateMipmaps=true;relief.needsUpdate=true;
 slab.material.bumpMap=relief;slab.material.bumpScale=.042;slab.material.vertexColors=true;slab.material.roughness=.98;slab.material.metalness=0;slab.geometry.computeVertexNormals();
 for(let i=0;i<12;i++){let a=(i-5.5)*.208;const p=V(1.11*Math.sin(a),.015*(scores[3][i]-12),1.11*Math.cos(a));line([p.clone().add(V(0,-.25,0)),p.clone().add(V(0,.045*beats[3][i],0))],gold,.75)}
  let t=0;
 scores[3].forEach((n,i)=>{let gap=i===3||i===7,missing=gap&&choice===1;let a=(i-5.5)*.245;if(gap&&choice===2)n=i===3?16:7;
 const p=V(2.15*Math.sin(a),(n-12)*.2,2.15*Math.cos(a));
 line([p.clone().add(V(0,-.33,0)),p.clone().add(V(0,.33,0))],gap?gold:sea,missing?.1:.65);
 if(!missing)tone(p,t,n-5,.24*beats[3][i],choice===2&&gap?1:2,gap?gold:sea,0);t+=beats[3][i]*.24
 });out.textContent=['現代譜の冒頭12音','4・8音目を隠した実験','金色の二音は創作'][choice]
 }else{
 cycle=8;let id=[0,1,2,3][choice],cnt=0,rt=0,paths=[];
 [0,id].forEach((j,k)=>{let t=0;let pts=scores[j].map((n,i)=>{
 let p=V((i-5.5)*.4,(n-8)*.1+(k?-.71:.71),t*.32-1.1);
 tone(p,t,n-6+(choice===0&&k?5:0),.42,1,colors[k],k);t+=beats[j][i]*.234;return p});
 paths.push(pts);for(let q=-3;q<=3;q++)line(new T.CatmullRomCurve3(pts).getPoints(110).map((p,i)=>p.add(V(0,.038*q*Math.sin(i*.16),.028*q))),colors[k],q?.26:.94)
 });
 for(let i=1;i<12;i++){let same=scores[0][i]-scores[0][i-1]===scores[id][i]-scores[id][i-1];if(same)cnt++;if(beats[0][i-1]===beats[id][i-1])rt++;line([paths[0][i],paths[1][i]],same?gold:sea,same?.95:.12)}
 out.textContent='高低差の一致 '+cnt+'/11　発音間隔の一致 '+rt+'/11';
 }
 events.sort((a,b)=>a.time-b.time);scheduled=0;arrange();updateView()
}
function emit(e,t){
 let a=ctx.createBufferSource(),g=ctx.createGain(),p=panners.get(e.o);
 if(!p){p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3.6;p.rolloffFactor=.62;p.connect(scoreBus);panners.set(e.o,p);updateView()}
 a.buffer=clips[e.instrument];a.playbackRate.value=2**(e.note/12);
 let amp=[2.25,2.8,.78][e.instrument];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.014);g.gain.setTargetAtTime(.0001,t+e.dur*.68,.055);
 a.connect(g).connect(p);a.start(t);a.stop(t+e.dur+.25);sources.add(a);a.onended=()=>{sources.delete(a);a.disconnect();g.disconnect()}
}
const kao=on=>{if(on)sawatta();play.lastChild.textContent=on?'止める':'聴く';play.setAttribute('aria-pressed',on);document.body.classList.toggle('hibiki',on)};
function tick(){
 if(!playing)return;
 let elapsed=ctx.currentTime-t0;phase=Math.max(0,elapsed)%cycle;
 while(true){
 let e=events[scheduled%events.length],time=e.time+cycle*Math.floor(scheduled/events.length);
 if(time>elapsed+.15)break;
 if(time>=elapsed-.035&&(mode!==0||choice===0||e.side===choice-1))emit(e,t0+time);
 scheduled++
 }
}
// ほかの音の景色へ移るとき、index.html から呼ばれる：音をすっと引く・戻す・止める・しまう
let deguchi=null;const hiku=(v,s)=>{if(!deguchi||!playing)return;const g=deguchi.gain,n=ctx.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(v,n,s)};
window.__ba={naru:()=>playing,usui:()=>hiku(0,.28),modosu:()=>hiku(1,.12),tomeru:()=>{if(playing)stop()},suteru(){document.onkeydown=null;deguchi?.disconnect();r.dispose();r.forceContextLoss()}};
function stop(){for(let ch of channels){ch.p.disconnect();ch.filter.disconnect()}channels.length=0;playing=false;for(const a of sources)a.stop();sources.clear();kao(false);phase=0;scheduled=0}
function start(){fields();playing=true;deguchi.gain.cancelScheduledValues(0);deguchi.gain.setValueAtTime(1,ctx.currentTime);for(const ch of channels)ch.put?.();scheduled=0;kao(true);t0=ctx.currentTime+.02;tick()}
setInterval(tick,40);
// 音の装置は、指がはじめて触れたときに起こしておく（押してから音までの待ちをなくす）
for(const n of ['pointerdown','pointerup'])addEventListener(n,e=>{if(ctx?.state==='suspended'&&(n==='pointerup'||e.pointerType==='mouse'))ctx.resume().catch(()=>{})},{capture:true,passive:true});
const failed=e=>{console.error(String(e));if(playing)stop();status.textContent='音声を開始できません。再度お試しください。'};
// 止めたら、外で確かめる問いを一つだけ残す。もう一度聴くと、元の案内に戻る
const ASK=['いま聞こえる音の中に、時刻を知らせているものはありますか。','いま|聞こえる|いちばん|遠い音は、どこから|届いていますか。','途切れた音の続きを、頭の中で鳴らしていませんか。','鳥の声や足音に、知っている節と似た所はありますか。'];let asked=false,plain='';
function ask(on){if(asked===on)return;asked=on;if(on)plain=out.textContent;out.textContent=on?('外へ出たら。'+ASK[mode]).replace(/\|/g,'\u200b'):plain;$('#place').hidden=on;document.body.classList.toggle('toi',on)}
play.onclick=()=>{if(!clips.length)return window.__haya?.();if(playing){stop();return ask(true)}ask(false);try{graph();const on=ctx.resume();status.textContent='';start();on?.catch?.(failed)}catch(e){failed(e)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const options=[['両港','青森','函館'],sites.map(p=>p[0]),['譜面','空白','補作'],['移調','フランス','米国','古代曲']][mode];
function mark(){[...$('#erabu').children].forEach((b,i)=>b.setAttribute('aria-pressed',mode===1?pair.includes(i):choice===i))}
options.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{
 let on=playing;stop();if(mode===1)pair=pair.includes(i)?pair.reverse():[pair[1],i];else choice=i;mark();build();if(on)start()};$('#erabu').append(b)});
mark();let drag,travel79=false;
const enter79=$('#zoom');enter79.textContent=IN23;
function enterSpace(){travel79=!travel79;near=travel79;goal.set(0,0,near?(innerWidth<650?[-1.65,-1.1,-1.65,-1.85][mode]:[-3.2,-2.3,-3.1,-3.1][mode]):0);if(mode===1){if(near)goal.z=-7.6*1;turn=look=0;inside23=near;home=null;guide(near)}enter79.textContent=near?(mode===1?'外へ':'俯瞰へ'):IN23}

let tap23=null,grab=false,spin=0;const ray=new T.Raycaster(),shell=new T.Sphere(),onBall=e=>{if(!ball23||mix===1)return false;if(inside23)return true;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);shell.set(world.position,2.05*world.scale.x);return ray.ray.intersectsSphere(shell)};
canvas.onpointerdown=e=>{if(!e.isPrimary)return;sawatta();canvas.setPointerCapture(e.pointerId);drag=e;const on=onBall(e);grab=on&&!inside23;spin=0;tap23=on?{way:0,at:performance.now()}:null;hajime23=playing||!clips.length||mix===1?null:{x:e.clientX,y:e.clientY,at:performance.now()}};
// 止まっているときに触れたら、その場で二つの土地の旋律が始まる。引いたときは、回す・見回す
let hajime23=null;canvas.addEventListener('pointerup',e=>{const h=hajime23;hajime23=null;if(h&&!playing&&Math.hypot(e.clientX-h.x,e.clientY-h.y)<9&&performance.now()-h.at<500)play.onclick()});
canvas.onpointermove=e=>{if(ball23&&!drag)canvas.classList.toggle('on',onBall(e));if(!drag||!e.isPrimary)return;const mx=e.clientX-drag.clientX,my=e.clientY-drag.clientY;if(tap23)tap23.way+=Math.hypot(mx,my);
 if(grab){const k=1/Math.max(90,tags.rho);yaw+=mx*k;yawNow+=mx*k;pitch=pitchNow=T.MathUtils.clamp(pitch+my*k,-1.2,1.2);spin=spin*.6+mx*k*.4;if(tap23?.way>8)home=null}
 else{turn-=mx*.006;look=T.MathUtils.clamp(look+my*.004,-1.18,1.18)}drag=e};
canvas.onlostpointercapture=()=>{if(grab&&tap23?.way>8)yaw+=T.MathUtils.clamp(spin*9,-1.2,1.2);drag=null;grab=false};
// 決まった六角形がこちらから見えない所なら、地球のほうが回って見せる
function face(p){const lat=Math.asin(p.y/p.length()),lon=Math.atan2(p.x,p.z);home??={yaw,pitch};
 if(inside23){yaw=Math.atan2(Math.sin(turn),-Math.cos(turn))-lon-Math.PI;pitch=T.MathUtils.clamp((lat-look)/.55,-1.6,1.6);return}
 const e=vec.copy(cam.position).sub(world.position).normalize().clone();if(p.clone().normalize().applyQuaternion(world.quaternion).dot(e)>.62)return;yaw=Math.atan2(e.x,e.z)-lon;pitch=T.MathUtils.clamp(lat-Math.asin(e.y),-1.1,1.1)}
if(ball23)canvas.onpointerup=e=>{if(!tap23||tap23.way>8||performance.now()-tap23.at>700)return;tap23=null;const p=ball23.observe().multiplyScalar(2.02),lat=Math.round(Math.asin(p.y/2.02)*57.2958),lon=Math.round(Math.atan2(p.x,p.z)*57.2958),s=(lat<0?'南緯 '+-lat:'北緯 '+lat)+'°　'+(lon<0?'西経 '+-lon:'東経 '+lon)+'°';out.textContent=s+'　に決まりました';face(p);
 if(playing){const o=new T.Object3D();o.position.copy(p);world.add(o);emit({o,note:Math.round(p.y*3)+7,dur:.5,instrument:1},ctx.currentTime+.01);setTimeout(()=>{panners.get(o)?.disconnect();panners.delete(o);world.remove(o)},1500)}};
document.onkeydown=e=>{if($('dialog').open)return;if(e.key==='ArrowLeft')turn-=.22;if(e.key==='ArrowRight')turn+=.22;if(e.key==='ArrowUp')walk(1);if(e.key==='ArrowDown')walk(-1)};
$('#zoom').onclick=enterSpace;
$('#reset').onclick=()=>{travel79=false;near=false;turn=look=0;goal.set(0,0,0);$('#zoom').textContent=IN23;inside23=false;guide(false);yaw=0;pitch=.17;let on=playing;stop();build();if(on)start()};
function haloWater(e,u){e.wake.visible=e.o.visible&&u<2;e.wake.scale.setScalar(.08+u*.62);e.wake.material.opacity=.72*Math.max(0,1-u/2)}
let every=ball23?11:30,lag=[],raf=0;
function pace(t){const d=t-raf;raf=t;if(document.hidden||d>120||last<1500)return;lag.push(d);if(lag.length<50)return;const m=lag.sort((a,b)=>a-b)[30];lag=[];if(m<21)return;if(fine>1&&devicePixelRatio>1){fine=Math.max(1,Math.min(fine,devicePixelRatio)*.8);resize()}else if(m>24)every=30}
function frame(t){if(window.__owari)return;requestAnimationFrame(frame);if(window.__yasumi){raf=last=stamp=t;return}if(ball23&&every<30)pace(t);if(t-last<every)return;const gone=Math.min(100,t-last);last=t;const step=Math.min(.085,(t-stamp)*.001)*2.3;stamp=t;
 if(!$('dialog').open)move(step*(dx+keys.has('KeyD')-keys.has('KeyA')),step*(dz+keys.has('KeyW')-keys.has('KeyS')));
 landscape(t);updateView(gone);ball23?.update(world,t,step/2.3,playing,cam.position,r.getPixelRatio());
 waves.forEach((o,i)=>o.position.y=.035*Math.sin(t*.001+i*.32));
 if(!mode){let list=events.filter(e=>(!choice||choice===e.side+1)&&e.time<=phase);out.textContent=playing?String(Math.floor(phase)).padStart(2,'0')+':'+String(Math.floor(phase%1*60)).padStart(2,'0')+'　'+(list.at(-1)?.tag||'出航前'):asked?out.textContent:'青森 ⇄ 函館　｜　通常ダイヤ 12便'}
 if(ball23&&playing)for(const e of events){const d=phase-e.time,k=Math.floor((ctx.currentTime-t0)/cycle);if(d>=0&&d<.2&&fired.get(e)!==k){fired.set(e,k);if(e.time===0&&e.side===0){ball23.again();songs();if(home){({yaw,pitch}=home);home=null}}ball23.strike(e.o.position,e.side)}}
 for(let e of events){let dt=phase-e.time,f=playing&&dt>=0?Math.exp(-dt*4):0;
 if(e.path){let u=(dt+24)%24;e.o.visible=(!choice||choice===e.side+1)&&playing&&u<3.67;let q=Math.min(63.999,u*64/3.67),j=Math.floor(q);haloWater(e,u);e.o.position.copy(e.path[j]).lerp(e.path[j+1],q-j)}
 if(mode!==1)e.o.glow.scale.setScalar(.34+.30*f);   // 鳴った音は、輪でなく光のふくらみで
 if(mode===1){f=0;if(playing&&e.o.visible)for(const q of events)if(q.side===e.side&&phase>=q.time)f=Math.max(f,Math.exp(-(phase-q.time)*4))}e.o.scale.setScalar(mode===1?.5+f*.45:1+f*1.7);e.o.material.emissiveIntensity=.36+f*3
 }
 mist.position.y=.23*Math.sin(t*.00031);mist.rotation.y=t*.000018;
 volume79.update(t,playing,choice);world.visible=mix!==1;if(ball23)ball23.root.visible=mix!==1; r.render(scene,cam)
}
const idle=window.requestIdleCallback||(f=>setTimeout(f,60)),marks={};window.__listen={mode,marks,earth:ball23,get ctx(){return ctx},get bus(){return bus},get out(){return {yaw,pitch,yawNow,pitchNow,inside23,every,ratio:r.getPixelRatio()}}};
try{
 const wav=Promise.all(['flute','wood','string'].map(n=>get(n+'.wav')));for(const id of new Set(selection().flat()))field(id).catch(()=>{});
 await ma();build();marks.build=performance.now();await ma();r.compile(scene,cam);await shikiMatsu(r);requestAnimationFrame(t=>{frame(t);marks.first=performance.now()});
 clips=await wav;status.textContent='';play.disabled=false;if(window.__owari)window.__ba.suteru();else{marks.ready=performance.now();window.__tsuita?.();if(window.__haya?.oshita)play.onclick();window.__haya=null}
 idle(()=>{if(window.__owari)return;graph();for(const id of fieldIDs)field(id).catch(()=>{});marks.graph=performance.now()})
}catch(e){status.textContent='読み込みに失敗しました。再読み込みしてください。';throw e}
