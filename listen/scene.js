import * as T from '../vendor/three/build/three.module.js';
const $=s=>document.querySelector(s),canvas=$('canvas'),play=$('#play'),out=$('output'),menu=$('select'),status=$('#status');
const n=Number(new URLSearchParams(location.search).get('s')),mode=[0,1,2,3].includes(n)?n:0;
const titles=['海峡の音','世界音楽地図','音楽考古学','音楽の遺伝子解析'];
titles.forEach((n,i)=>menu.add(new Option('0'+(i+1)+'　'+n,i)));menu.value=mode;
menu.onchange=()=>location.search='?s='+menu.value;
$('h1').textContent=titles[mode];document.title=titles[mode]+'｜mitsulab';
$('#desc').textContent=['青森と函館。港を発つ船の時刻を、24秒の音に。','二つの土地の旋律を重ねる。三つ目を選ぶと古い方と交代します。','古代の旋律「セイキロスの墓碑銘」。石に残る音と想像で補う音を聴き比べる。','さくらさくらの音型と比べる。金の橋は、隣り合う音の高低差が同じところ。'][mode];
$('#sources').onclick=()=>$('dialog').showModal();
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
 let c=document.createElement('canvas');c.width=512;c.height=96;let x=c.getContext('2d');x.font='42px serif';x.fillStyle=color;x.textAlign='center';x.shadowColor='#000';x.shadowBlur=8;x.fillText(text,256,62);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let o=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));o.scale.set(2.6,.49,1);o.position.copy(p);world.add(o);return o
}
const sample=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
let clouds=new T.BufferGeometry().setFromPoints(sample(1700,()=>V((Math.random()-.5)*36,(Math.random()-.5)*24,(Math.random()-.5)*36)));
scene.add(new T.Points(clouds,new T.PointsMaterial({size:.019,color:0x60938f,transparent:true,opacity:.65})));
const scores=[[9,9,11,9,9,11,9,11,12,11,9,11],[0,2,4,0,0,2,4,0,4,5,7,4],[0,2,4,7,7,9,7,4,0,2,4,4],[9,16,16,11,13,14,13,11,13,14,16,14]],beats=[[2,2,4,2,2,4,2,2,2,2,2,2],[2,2,2,2,2,2,2,2,2,2,4,2],[1,1,2,2,2,2,2,2,1,1,2,2],[1,2,3,1,1,1,3,2,1,1,1,1]];
const sites=[['日本',139,36,'さくらさくら'],['フランス',2,47,'フレール・ジャック'],['米国',-82,38,'おおスザンナ'],['トルコ',28,38,'セイキロス']];
let choice=0,pair=[0,1],events=[],waves=[],cycle=8,t0=0,playing=false,ctx,clips=[],bus,sources=new Set(),panners=new Map(),scheduled=0;
let yaw=0,pitch=.17,near=false,land=[],phase=0,rate=1;
function resize(){let w=innerWidth,h=innerHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.7));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
onresize=resize;resize();
function updateView(){
 let h=innerHeight,top=$('header').getBoundingClientRect().bottom,bottom=$('footer').getBoundingClientRect().top;
 let d=Math.max(7.3,(mode===1?7.55:6.6)/cam.aspect,mode===1?5.35*h/Math.max(140,bottom-top):3.5*h/Math.max(140,bottom-top))*(near?.46:1);
 cam.position.set(0,0,d);cam.setViewOffset(innerWidth,h,0,(h-top-bottom)/2,innerWidth,h);
 world.rotation.order='YXZ';world.rotation.set(pitch,yaw,0);world.updateMatrixWorld();
 for(let [o,p] of panners){let v=o.getWorldPosition(V()).sub(cam.position);p.positionX.value=v.x;p.positionY.value=v.y;p.positionZ.value=v.z}
}
function tone(p,time,note,dur,instrument,color,side,tag){
 const o=mesh(new T.IcosahedronGeometry(.066,2),color,p);
 const halo=new T.Mesh(new T.RingGeometry(.24,.25,48),new T.MeshBasicMaterial({color,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));o.add(halo);o.material.emissive.set(color);o.material.emissiveIntensity=.32;
 events.push({o,time,note,dur,instrument,side,tag});return o
}
const globe=(lon,lat,r=2)=>{let a=lon*Math.PI/180,b=lat*Math.PI/180;return V(r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a))};
function build(){
 for(let p of panners.values())p.disconnect();panners.clear();
 world.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});world.clear();events=[];waves=[];
 if(mode===0){
 cycle=24;pitch=.41;
 for(let i=0;i<68;i++){
 const o=line(sample(100,t=>V(t*14-7,-.77+.06*Math.sin(29*t+i*.34)+.046*Math.cos(11*t-i*.18),i*.14-4.8)),i%5?0x488d97:sea,.37);waves.push(o)
 }
 const ports=[V(-1.75,-.38,1.1),V(1.75,-.38,-1.1)];
 ports.forEach((p,k)=>{
 for(let n=0;n<7;n++)mesh(new T.CylinderGeometry(.04,.08,.32+.5*Math.sin(n*.55),6),colors[k],p.clone().add(V((n-3)*.15,0,.14*Math.cos(n))));
 label(k?'函館':'青森',p.clone().add(V(0,.89,0)));
 const mins=k?[200,460,750,1050,1215,1325]:[150,385,615,860,1035,1345];
 mins.forEach((m,i)=>{
 let path=sample(65,t=>p.clone().lerp(ports[1-k],t).add(V(0,Math.sin(Math.PI*t)*(.58+i*.15),Math.sin(Math.PI*t)*(k?-.42:.42))));
 line(path,colors[k],.25);let o=tone(p.clone(),m/60,k?7:0,1.3,k?0:1,colors[k],k,(k?'函館 ':'青森 ')+String(Math.floor(m/60)).padStart(2,'0')+'時'+String(m%60).padStart(2,'0')+'分 発');
 events.at(-1).path=path
 })
 });
 }else if(mode===1){
 mesh(new T.SphereGeometry(1.98,60,40),0x083946,V());
 let pts=[];for(const ring of land)for(let i=1;i<ring.length;i++)pts.push(globe(...ring[i-1]),globe(...ring[i]));
 world.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x88cdc5})));
 for(let i=-60;i<=60;i+=20)line(sample(100,t=>globe(t*360,i)),sea,.16);
 for(let i=0;i<360;i+=20)line(sample(64,t=>globe(i,180*t-90)),sea,.13);
 const ends=pair.map((id,k)=>{
 let [name,x,y]=sites[id],p=globe(x,y,2.12);label(name,p.clone().add(V(0,.38,0)));let t=0;
 scores[id].forEach((n,i)=>{tone(p.clone(),t,n-5,.54,k,colors[k],k);t+=beats[id][i]*.234});return p
 });
 line(sample(80,t=>ends[0].clone().lerp(ends[1],t).normalize().multiplyScalar(2.12+.44*Math.sin(Math.PI*t))),gold,.92);
 const mid=ends[0].clone().add(ends[1]).normalize();yaw=-Math.atan2(mid.x,mid.z);pitch=Math.asin(mid.y);
 out.textContent=pair.map(i=>sites[i][3]).join('　×　')
 }else if(mode===2){
 cycle=6;pitch=.12;
 const slab=mesh(new T.CylinderGeometry(1.08,1.23,3.55,64,18),0x756657,V());const pos=slab.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){let a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i);pos.setX(i,a+.024*Math.sin(46*a+19*b+c))}slab.geometry.computeVertexNormals();
 for(let i=0;i<24;i++)line(sample(64,t=>V(1.24*Math.sin(t*2.8-1.4),1.3-i*.113+.016*Math.sin(t*88+i),1.24*Math.cos(t*2.8-1.4))),gold,.2);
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
 paths.push(pts);line(new T.CatmullRomCurve3(pts).getPoints(110),colors[k],.98)
 });
 for(let i=1;i<12;i++){let same=scores[0][i]-scores[0][i-1]===scores[id][i]-scores[id][i-1];if(same)cnt++;if(beats[0][i-1]===beats[id][i-1])rt++;line([paths[0][i],paths[1][i]],same?gold:sea,same?.95:.12)}
 out.textContent='高低差の一致 '+cnt+'/11　発音間隔の一致 '+rt+'/11';
 }
 events.sort((a,b)=>a.time-b.time);scheduled=0;updateView()
}
function emit(e,t){
 let a=ctx.createBufferSource(),g=ctx.createGain(),p=panners.get(e.o);
 if(!p){p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3.6;p.rolloffFactor=.62;p.connect(bus);panners.set(e.o,p);updateView()}
 a.buffer=clips[e.instrument];a.playbackRate.value=2**(e.note/12);
 let amp=[2.25,2.8,.78][e.instrument];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.014);g.gain.setTargetAtTime(.0001,t+e.dur*.68,.055);
 a.connect(g).connect(p);a.start(t);a.stop(t+e.dur+.25);sources.add(a);a.onended=()=>{sources.delete(a);a.disconnect();g.disconnect()}
}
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
function stop(){playing=false;for(const a of sources)a.stop();sources.clear();play.textContent='▷ 聴く';phase=0;scheduled=0}
function start(){playing=true;scheduled=0;play.textContent='Ⅱ 停止';t0=ctx.currentTime+.08;tick()}
setInterval(tick,40);
play.onclick=async()=>{if(playing)return stop();play.disabled=true;try{
 if(!ctx){ctx=new AudioContext();bus=ctx.createDynamicsCompressor();bus.connect(ctx.destination)}
 await ctx.resume();if(!clips.length)clips=await Promise.all(files.map(f=>ctx.decodeAudioData(f.slice(0))));
 status.textContent='';start()
 }catch{status.textContent='音声を開始できません。再度お試しください。'}finally{play.disabled=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const options=[['両港','青森','函館'],sites.map(p=>p[0]),['譜面','空白','補作'],['移調','フランス','米国','古代曲']][mode];
function mark(){[...$('#opts').children].forEach((b,i)=>b.setAttribute('aria-pressed',mode===1?pair.includes(i):choice===i))}
options.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{
 let on=playing;stop();if(mode===1)pair=pair.includes(i)?pair.reverse():[pair[1],i];else choice=i;mark();build();if(on)start()};$('#opts').append(b)});
mark();let drag;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.clientX)*.009;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.clientY)*.008,-1.45,1.45);drag=e};
canvas.onlostpointercapture=()=>drag=null;
document.onkeydown=e=>{if(e.target===menu||$('dialog').open)return;if(e.key==='ArrowLeft')yaw-=.22;if(e.key==='ArrowRight')yaw+=.22;if(e.key==='ArrowUp')pitch-=.15;if(e.key==='ArrowDown')pitch+=.15};
$('#zoom').onclick=()=>{near=!near;$('#zoom').textContent=near?'離れる':'近づく'};
$('#reset').onclick=()=>{near=false;$('#zoom').textContent='近づく';yaw=0;pitch=.17;let on=playing;stop();build();if(on)start()};
let last=0;
function frame(t){requestAnimationFrame(frame);if(t-last<30)return;last=t;updateView();
 waves.forEach((o,i)=>o.position.y=.035*Math.sin(t*.001+i*.32));
 if(!mode){let list=events.filter(e=>(!choice||choice===e.side+1)&&e.time<=phase);out.textContent=playing?String(Math.floor(phase)).padStart(2,'0')+':'+String(Math.floor(phase%1*60)).padStart(2,'0')+'　'+(list.at(-1)?.tag||'出航前'):'青森 ⇄ 函館　｜　通常ダイヤ 12便'}
 for(let e of events){let dt=phase-e.time,f=playing&&dt>=0?Math.exp(-dt*4):0;
 if(e.path){let u=(dt+24)%24;e.o.visible=(!choice||choice===e.side+1)&&playing&&u<3.67;let q=Math.min(63.999,u*64/3.67),j=Math.floor(q);e.o.position.copy(e.path[j]).lerp(e.path[j+1],q-j)}
 const halo=e.o.children[0];halo.visible=playing&&dt>=0&&dt<.82;
 if(halo.visible){halo.lookAt(cam.position);halo.scale.setScalar(.45+dt*2.2);halo.material.opacity=.68*(1-dt/.82)}
 e.o.scale.setScalar((mode===1?1.7:1)+f*1.7);e.o.material.emissiveIntensity=.36+f*3
 }
 r.render(scene,cam)
}
let files;
try{
 if(mode===1)land=await (await fetch('land.json')).json();
 build();requestAnimationFrame(frame);
 files=await Promise.all(['flute','wood','string'].map(async n=>{let a=await fetch(n+'.wav');if(!a.ok)throw Error(n);return a.arrayBuffer()}));
 status.textContent='';play.disabled=false
}catch(e){status.textContent='読み込みに失敗しました。再読み込みしてください。';throw e}
