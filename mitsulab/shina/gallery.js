(()=>{
const exhibit=document.querySelector('mk-exhibit')?.shadowRoot;
const scope=exhibit||document, en=document.documentElement.lang==='en';
const cover=document.querySelector(exhibit?'.booktop .preview img':'.editions .jacket img');
const $=s=>scope.querySelector(s), canvas=$('.viewport canvas'), still=$('.viewport img'), visit=$('.visit');
const buttons=[...scope.querySelectorAll('.directory button')];
const play=scope.querySelector('#play');
let running=false,clock=0,tick,visible=true;
const labels=['朝麦パン店のロゴ','和菓子「花ごよみ」の事例','HP制作を体験','アプリ体験・各3,000円','試し読み・各500円','素材を見る・各1,500円'];
const samples=['asamugi.jpg','hanagoyomi.webp','web.jpg','hikari.png','cover-jobs.jpg','town.webp','logo.webp','logo.webp'];
let current=0, renderer, scene, camera, model, angle, pitch, frame;
const T=window.THREE;
function fallback(){
 running=false;cancelAnimationFrame(tick);canvas.hidden=true;$('.spin').hidden=true;still.hidden=false;
 still.src=(current===4&&cover?.src)||samples[current];still.alt=en?'Design preview':(cover?.alt||['朝麦パン店の看板','花ごよみの贈答箱','ホームページ制作例','撮影プランの見積もり画面','おしごと図鑑の表紙','日本の町の収録例','mitsulabのロゴ','mitsulabのロゴ'][current]);
}
let motion,finishMotion;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function stopMotion(){cancelAnimationFrame(motion);finishMotion?.();finishMotion=null}
function reveal(){
 stopMotion();
 if(reduced.matches)return;
 const start=performance.now(),end=angle;
 const pieces=model.children.map(o=>[o,o.scale.clone(),o.position.clone()]);
 const restore=()=>pieces.forEach(([o,size,pos])=>{o.scale.copy(size);o.position.copy(pos);o.geometry.setDrawRange(0,Infinity)});

 const lid=model.children.filter(o=>o.userData.lid).map(o=>[o,o.position.clone()]);
 finishMotion=()=>{restore();model.position.x=0;for(const [part,p] of lid)part.position.copy(p)};
 function step(now){
  const t=Math.min(1,Math.max(0,(now-start)/(lid.length?1650:1380)));
  const k=reduced.matches?0:(1-t)**3;
  angle=end-.48*k;
  if(!lid.length)pieces.forEach(([o,size,pos],i)=>{
   const u=reduced.matches?1:Math.min(1,Math.max(.001,(t-.28*i/pieces.length)/.72));
   const v=1-(1-u)**3;
   o.scale.copy(size).multiplyScalar(v);
   o.position.copy(pos).multiplyScalar(v);
   o.position.z+=Math.sin(u*Math.PI)*.8;
   if(o.geometry.type==='TorusGeometry')o.geometry.setDrawRange(0,3*Math.floor(o.geometry.index.count*u/3));
  });
  if(lid.length)model.position.x=-2.25*k*Math.cos(angle);
  for(const [part,p] of lid)part.position.set(p.x+4.6*k,p.y+.39*k+.86*Math.sin(Math.PI*k),p.z+.17*k);
  draw();
  if(k>0)motion=requestAnimationFrame(step);
 }
 step(start);
}
function select(i){
 clock=0;
 stopMotion();
 current=i;buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',i===k);b.tabIndex=i===k?0:-1});
 if(visit){visit.href=buttons[i].dataset.url;visit.textContent=labels[i]+'　↗';}
 if(!renderer||canvas.hidden)return fallback();
 if(model){scene.remove(model);model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})}
 model=new T.Group();scene.add(model);
 [symbol,gift,()=>device(false),()=>device(true),book,post,letter,plaque][i]();
 const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3());
 model.children.forEach(o=>o.position.sub(center));
 angle=[-.35,-.32,-.33,-.4,-.42,-.52,-.28,-.4][i];pitch=[.18,.83,.22,.21,.28,.4,.18,.24][i];
 canvas.setAttribute('role','img');
 canvas.setAttribute('aria-label',en?'3D model. Drag or use arrow keys to rotate.':(cover?.alt&&i===4?cover.alt:['朝麦パン店の食パンと日の出のロゴ','花の和菓子を六つ収めた贈答箱','建築会社のWebサイト見本','見積もりアプリ','図鑑','赤いポストと植木','封蝋を押した手紙','mitsulabの印'][i])+'の3D模型。左右ドラッグ・矢印キーで回転');
 draw();reveal();
}
function draw(){
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||canvas.hidden)return;
 renderer.setSize(w,h,false);
 model.rotation.set(pitch,angle,0);
 const extent=new T.Box3().setFromObject(model,true).getSize(new T.Vector3());
 const y=Math.max([3.4,2.45,2.94,2.92,3.0,2.6,2.55,2.7][current],extent.y*.535,extent.x*h/w*.535);
 camera.top=y;camera.bottom=-y;camera.right=y*w/h;camera.left=-camera.right;
 camera.updateProjectionMatrix();renderer.render(scene,camera);
 });
}
const green=0x245449,dark=0x18352e,cream=0xffe8bd,oak=0xc48b55,honey=0xe7b675,red=0xb64324,gold=0xffbc50,ink=0x253338;
function mesh(geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.78,flatShading:true}));
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;model.add(m);return m;
}
const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
const cyl=(x,y,z,r,h,c,n=48)=>mesh(new T.CylinderGeometry(r,r,h,n),c,x,y,z);
const orb=(x,y,z,r,c)=>mesh(new T.DodecahedronGeometry(r,0),c,x,y,z);
function inkArt(obj,kind){
 const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*obj.geometry.parameters.height/obj.geometry.parameters.width);
 const g=c.getContext('2d');
 g.scale(1,c.height/768);g.fillStyle='#fff2d3';g.fillRect(0,0,768,768);
 g.fillStyle='#d79139';g.beginPath();g.ellipse(507,239,92,92*768/c.height,0,0,Math.PI*2);g.fill();
 for(let k=0;k<4;k++){
 g.fillStyle=['#a5b9a2','#72947b','#426c5e','#173e38'][k];
 g.beginPath();g.moveTo(0,768);for(let x=0;x<=768;x++)g.lineTo(x,365+k*85+74*Math.sin(x*.009+k*1.9)+12*Math.sin(x*.034+k));g.lineTo(768,768);g.fill();
 }
 g.fillStyle='#193d32';g.font='bold 58px serif';g.fillText(kind==='book'?'mitsulabの図鑑':'mitsulab',52,98);
 if(kind==='phone'){g.fillStyle='#fff5e3';g.fillRect(40,490,688,237);g.fillStyle='#16463b';g.font='48px sans-serif';g.fillText(en?'Estimate':location.pathname.endsWith('party.html')?'ケータリング':location.pathname.endsWith('clean.html')?'お掃除プラン':'撮影プラン',84,574);g.fillRect(86,635,590,6);g.fillStyle='#c16733';g.beginPath();g.arc(425,638,24,0,7);g.fill()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;obj.material.map=map;
}
function slab(w,d){box(0,-.14,0,w,.28,d,cream);box(0,-.32,0,w-.18,.1,d-.18,oak)}
function tree(x,z){
 cyl(x,.35,z,.28,.7,red,9);cyl(x,.68,z,.34,.12,oak,9);cyl(x,1,z,.07,1.1,oak);
 for(let j=0;j<7;j++)orb(x+Math.sin(j*5)*.28,1.26+j*.115,z+Math.cos(j*5)*.23,.34,[green,0x588153,0x789340][j%3]);
}
function symbol(){
 // A loaf silhouette, with a sunrise cut into the face.
 const face=new T.Shape();
 face.moveTo(-1.82,-1.65);face.lineTo(-1.82,.22);
 face.bezierCurveTo(-2.86,1.9,-1.2,2.15,0,2.15);
 face.bezierCurveTo(1.2,2.15,2.86,1.9,1.82,.22);
 face.lineTo(1.82,-1.65);face.closePath();
 function solid(shape,depth,z,color){
  return mesh(new T.ExtrudeGeometry(shape,{depth,bevelSegments:3,bevelSize:.025,bevelThickness:.025,curveSegments:32}),color,0,0,z);
 }
 solid(face,.44,-.52,0x8a301d);
 solid(face,.09,-.04,0xe74414);
 solid(face,.055,.07,0xfff2d7).scale.set(.92,.91,1);
 const sun=new T.Shape();sun.absarc(0,-1.08,.78,0,Math.PI,false);sun.closePath();
 solid(sun,.16,.14,0xeb4919);
 for(let j=0;j<9;j++){
  const a=.065+j*Math.PI/9,b=(j+1)*Math.PI/9-.065;
  const ray=new T.Shape();
  for(const [u,r] of [[a,.94],[a+.02,1.5+1.02*Math.sin(a)],[b-.02,1.5+1.02*Math.sin(b)],[b,.94]]){
   const x=r*Math.cos(u),y=r*Math.sin(u)-1.08;
   if(!ray.curves.length&&r===.94&&u===a)ray.moveTo(x,y);else ray.lineTo(x,y);
  }
  ray.closePath();solid(ray,.1,.14,0xea4a18);
 }
 for(let j=0;j<2;j++){
  const rim=mesh(new T.TorusGeometry(2.95+j*.22,.008,6,128),0xb47a30,0,.18,-.28);
  rim.rotation.set(.34+j*.43,-.32+j*.48,.1);
 }
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6;
  mesh(new T.SphereGeometry(j%3?.043:.094,16,12),j%3?green:0xd97021,3.12*Math.cos(a),.15+2.66*Math.sin(a),.8*Math.sin(a));
 }
}
function gift(){
 const x=1.35;
 box(x,0,0,4.4,.38,3,green);
 box(x,.2,0,4.32,.08,2.92,cream);
 for(const z of [-1.47,1.47])box(x,.36,z,4.4,.55,.07,green);
 for(const side of [-1,1])box(x+side*2.16,.36,0,.08,.55,3,green);
 for(const d of [-.72,.72])box(x+d,.38,0,.035,.32,2.91,honey);
 box(x,.38,0,4.3,.32,.04,honey);
 const counts=[5,8,6,10,5,7];
 counts.forEach((n,i)=>{
  const a=x+1.43*(i%3-1),b=i<3?-.71:.71;
  cyl(a,.265,b,.66,.05,0xfff7e5,32);
  const tint=[0xf69497,0xffc147,0xb0ce77,0xffebc5,0xe87752,0x9667a5][i];
  for(let j=0;j<n;j++){
   const t=j*2*Math.PI/n;
   const petal=mesh(new T.SphereGeometry(1,24,16),tint,a+.29*Math.sin(t),.49,b+.29*Math.cos(t));
   petal.scale.set(.17+(10-n)*.019,.255,.31);petal.rotation.y=t;petal.material.flatShading=false;
  }
  orb(a,.71,b,.138,i===1?red:gold);
 });
 const first=model.children.length;
 box(0,0,0,4.45,.46,3.05,0x123e36);
 box(0,-.17,0,4.46,.028,3.06,gold);
 const c=document.createElement('canvas');c.width=1200;c.height=820;
 const g=c.getContext('2d');g.fillStyle='#123e36';g.fillRect(0,0,1200,820);
 g.strokeStyle=g.fillStyle='#e4bc73';g.lineWidth=3;g.strokeRect(28,28,1144,764);
 counts.forEach((n,i)=>{
  g.save();g.translate([130,332,835,1050,225,950][i],[190,336,210,360,620,630][i]);
  for(let k=0;k<n;k++){g.rotate(Math.PI*2/n);g.beginPath();g.ellipse(0,52,110/n,43,0,0,7);g.stroke()}
  g.beginPath();g.arc(0,0,8,0,7);g.fill();g.restore();
 });
 g.textAlign='center';g.font='92px serif';g.fillStyle='#fff2cb';
 [...'花ごよみ'].forEach((ch,i)=>g.fillText(ch,600,238+i*122));
 g.font='24px serif';g.fillText('H A N A G O Y O M I',600,711);
 const face=mesh(new T.PlaneGeometry(4.45,3.05),0xffffff,0,.232,0);
 face.rotation.x=-Math.PI/2;face.material.map=new T.CanvasTexture(c);face.material.map.colorSpace=T.SRGBColorSpace;
 model.children.slice(first).forEach(o=>{o.position.add(new T.Vector3(-3.25,.71,-.17));o.userData.lid=true});
}
function device(phone){
 const w=phone?2.36:5.6,h=phone?4.65:3.48;
 box(0,0,0,w,h,.24,ink);
 const screen=box(0,.025,.128,w-.18,h-.31,.016,0xffffff);
 inkArt(screen,phone?'phone':'web');
 if(!phone){
  const owner=model;
  const source=document.querySelector('.proof img')?.src||'assets/card-kenchiku-1.jpg';
  new T.TextureLoader().load(source,map=>{
   if(model!==owner){map.dispose();return}
   map.colorSpace=T.SRGBColorSpace;
   screen.material.map.dispose();screen.material.map=map;screen.material.needsUpdate=true;draw();
  });
 }
 if(phone){box(0,2.09,.15,.65,.13,.045,ink);box(-1.2,.85,0,.05,.68,.1,oak);box(0,-2.1,.15,.72,.035,.02,cream)}
 else{box(0,-2.1,0,.58,1,.2,ink);box(0,-2.58,0,2.35,.15,1.15,ink);box(0,-2.58,1.23,3,.1,.83,oak);for(let i=0;i<13;i++)for(let j=0;j<3;j++)box((i-6)*.217,-2.5,1+j*.22,.187,.07,.18,cream)}
}
function book(){
 for(let j=0;j<3;j++){const c=[green,red,ink][j];box(.22*j,.14*j,-.55*j,3.1,4.22,.45,cream);for(let k of [-1,1])box(.22*j,.14*j,-.55*j+k*.24,3.22,4.36,.045,c);box(-1.56+.22*j,.14*j,-.55*j,.1,4.36,.5,c)}
 const face=box(0,0,.27,3.18,4.33,.018,0xffffff);
 if(cover && location.protocol!=='file:'){
  const owner=model;
  new T.TextureLoader().load(cover.src,map=>{
   if(owner!==model){map.dispose();return}
   map.colorSpace=T.SRGBColorSpace;face.material.map=map;face.material.needsUpdate=true;draw()
  },undefined,()=>{inkArt(face,'book');face.material.needsUpdate=true;draw()});
 }else inkArt(face,'book')
}
function letter(){
 box(0,0,0,5.6,3.4,.2,0xf9e8c4);
 for(const k of [-1,1]){
  box(k*1.4,.74,.145,3.42,.046,.035,oak).rotation.z=k*.595;
  box(k*1.05,-1.05,.135,2.36,.025,.02,honey).rotation.z=k*-.56;
 }
 cyl(0,-.19,.2,.47,.16,red,20).rotation.x=Math.PI/2;
 cyl(0,-.19,.29,.29,.025,gold,20).rotation.x=Math.PI/2;
}
function plaque(){
 box(0,-1.63,0,4.4,.35,1.5,oak);
 box(0,.14,0,3.9,3.36,.23,green);
 const panel=box(0,.14,.125,3.7,3.16,.035,0xfff9e8);
 if(location.protocol!=='file:')new T.TextureLoader().load('logo.webp',map=>{
  map.colorSpace=T.SRGBColorSpace;
  const logo=mesh(new T.PlaneGeometry(1.88,2.35),0xffffff,0,.14,.155);
  logo.material.transparent=true;logo.material.map=map;draw();
 });
 else inkArt(panel,'book');
}
function post(){
 slab(4.5,3.15);tree(1.3,-.5);
 box(-.6,.16,0,1.42,.83,1.42,ink);box(-.6,.8,0,.56,1.25,.56,red);
 box(-.6,2.19,0,1.73,2,1.34,red);box(-.6,3.22,0,1.88,.24,1.49,0xd64222);
 box(-.6,2.76,.69,1.15,.18,.09,ink);box(-.6,2.93,.78,1.3,.1,.29,red);
 for(let y of [2.36,2.1])box(-.6,y,.69,.74,.11,.05,cream);
 box(-.6,1.87,.69,.12,.45,.05,cream)
}
buttons.forEach((b,i)=>{
 b.onclick=()=>{pause();select(i)};
 b.onkeydown=e=>{
  const next={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+2,ArrowUp:i-2,Home:0,End:buttons.length-1}[e.key];
  if(next===undefined)return;
  e.preventDefault();
  const k=(next+buttons.length)%buttons.length;
  pause();select(k);buttons[k].focus();
 };
});
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene();camera=new T.OrthographicCamera(-5,5,5,-5,.1,60);camera.position.z=16;
 scene.add(new T.HemisphereLight(0xfff7ed,0xd4bb9d,2));
 const sun=new T.DirectionalLight(0xfff2dd,2.3);sun.position.set(-4,8,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.022;scene.add(sun);
 select(exhibit?Number(document.querySelector(".mk-view button").dataset.model):0);new ResizeObserver(draw).observe(canvas);
}catch(e){console.warn('3D display unavailable',e.message);renderer=null;select(exhibit?Number(document.querySelector('.mk-view button').dataset.model):0);return}
canvas.addEventListener('webglcontextlost',fallback);
function turn(delta){pause();stopMotion();angle+=delta;draw()}
scope.querySelectorAll('.spin button:not(#play)').forEach((b,i)=>b.onclick=()=>turn(i ? .45 : -.45));
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-.25:.25)}};
let previous=0;
function pause(){
 running=false;cancelAnimationFrame(tick);
 if(play){play.textContent='▶';play.setAttribute('aria-label','自動再生を開始')}
}
function animate(now){
 if(!running||!visible||document.hidden)return;
 const dt=Math.min(65,now-previous);
 if(dt>=32){
  previous=now;clock+=dt;
  if(clock>5700)select((current+1)%buttons.length);
  if(clock>1700){angle+=dt*.000115*Math.cos((clock-1700)/1450);draw()}
  buttons[current].style.setProperty('--progress',clock/5700);
 }
 tick=requestAnimationFrame(animate);
}
function resume(){
 running=true;play.textContent='Ⅱ';play.setAttribute('aria-label','自動再生を停止');
 restart();
}
function restart(){cancelAnimationFrame(tick);if(running&&visible&&!document.hidden)tick=requestAnimationFrame(animate)}
if(play){
 play.onclick=()=>{if(running){pause();stopMotion();draw()}else resume()};
 for(const el of [canvas,visit,...buttons])el.addEventListener('focus',pause);
 visit.addEventListener('pointerenter',pause);
 canvas.addEventListener('pointerdown',pause);
 reduced.addEventListener('change',()=>{pause();stopMotion();draw()});
 document.addEventListener('visibilitychange',restart);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()}).observe(canvas);
 if(reduced.matches)pause();else resume();
}
let last;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){turn((e.clientX-last)*.012);last=e.clientX}};
})();
