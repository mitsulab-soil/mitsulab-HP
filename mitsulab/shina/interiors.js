(()=>{
'use strict';
const one=s=>document.querySelector(s), rooms=['web','books','port'],names=['Web工房','図書館','3Dの港'];
const exhibits=[
 [['kenchiku-1','建築','淡　余白と静けさ'],['shokudo-3','飲食店','雅　品格と華やぎ'],['zoen-2','造園','玄　奥行きと深み'],['biyo-4','美容室','粋　潔さと精度'],['shika-5','歯科','理　一貫性と秩序']].map(([id,title,note])=>[title+'のホームページ',note,'assets/card-'+id+'.jpg','preview/'+id+'.html','見本を歩く']),
 window.MORI_BOOKS.map(([slug,name,subject])=>[name,subject+'　／　PDF 500円','cover-'+slug+'.jpg',slug+'.html#read','試し読み']),
 [['日本の町','30点の立体素材　／　980円','town.webp','town.html','収録内容を見る'],['路線バス','日本の町　／　乗りもの','town_bus.webp','town.html?exhibit=2#pack','セットを見る'],['銭湯','日本の町　／　建物','town_sento.webp','town.html?exhibit=3#pack','セットを見る'],['桜','日本の町　／　植物','town_sakura.webp','town.html?exhibit=4#pack','セットを見る'],['四季と生きもの','40点の立体素材　／　980円','seasons.webp','index.html#seasons','作品と購入先を見る']]
];
const panel=document.createElement('dialog');
panel.id='inside';panel.setAttribute('aria-label','mitsulabの島・室内展示');
panel.innerHTML='<div class="tour"><div class="tour-head"><button class="leave" autofocus>← 島に戻る</button><nav aria-label="建物を移動">'+names.map(n=>'<button>'+n+'</button>').join('')+'</nav></div><div class="hall"><canvas aria-hidden="true"></canvas><img alt="" hidden><button class="step back" aria-label="前の展示">←</button><button class="step forward" aria-label="次の展示">→</button></div><div class="caption"><div aria-live="polite" aria-atomic="true"><small></small><h2></h2><p></p></div><div class="routes-in"><a class="explore"></a><a class="more-in"></a></div></div><div class="dots" role="group" aria-label="作品を選ぶ"></div></div>';
document.body.append(panel);
const get=s=>panel.querySelector(s),tabs=[...panel.querySelectorAll('nav button')],hall=get('.hall'),canvas=get('canvas'),img=get('img');
hall.insertAdjacentHTML('beforeend',`
 <div class="pilot" hidden>
  <button class="pad" aria-label="室内を歩く。動きたい方向にドラッグ"><i></i></button>
  <span class="instructions"></span>
  <button class="inspect">作品を見る</button>
 </div>`);
const pilot=get('.pilot'),pad=get('.pad'),inspect=get('.inspect');
const detail=document.createElement('dialog');
detail.id='artwork';detail.setAttribute('aria-label','展示作品の拡大');
detail.innerHTML='<button>×　展示室に戻る</button><img alt=""><h2></h2><a></a>';
document.body.append(detail);
const dismiss=detail.querySelector('button');
dismiss.onclick=()=>detail.close();
inspect.onclick=()=>{
 const [title,,src,href,label]=exhibits[room][item];
 view?.stop();
 const picture=detail.querySelector('img'),link=detail.querySelector('a');
 picture.src=src;picture.alt=title;
 detail.querySelector('h2').textContent=title;
 link.href=href;link.textContent=label+' ↗';
 detail.showModal();
};
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let room=-1,item=0,returnTo,entryTimer,view;
function route(r,n){return '#room-'+rooms[r]+'-'+(n+1)}
function readRoute(){
 const m=/^#room-(web|books|port)-(\d+)$/.exec(location.hash);
 if(!m)return null;
 const r=rooms.indexOf(m[1]),n=Number(m[2])-1;
 return exhibits[r][n]?[r,n]:null;
}
function fallback(){pilot.hidden=true;view?.dispose();view=null;canvas.hidden=true;img.hidden=false}
canvas.addEventListener('webglcontextlost',fallback);
function show(r,n,walking=false){
 clearTimeout(entryTimer);
 const changed=r!==room;
 room=r;item=n;
 const list=exhibits[r],work=list[n];
 panel.dataset.kind=rooms[r];
 if(!panel.open){panel.showModal();document.documentElement.classList.add('in-tour')}
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===r));
 get('.caption small').textContent=names[r]+'　／　'+String(n+1).padStart(2,'0')+' of '+String(list.length).padStart(2,'0');
 get('h2').textContent=work[0];get('.caption p').textContent=work[1];
 img.src=work[2];img.alt=work[0];
 get('.explore').textContent=work[4]+'　↗';get('.explore').href=work[3];
 get('.more-in').textContent=['24業種から選ぶ','全9冊を一覧で見る','素材の販売一覧'][r];
 get('.more-in').href=['website.html','zukan.html','index.html#shop'][r];
 if(changed){
  get('.dots').replaceChildren(...list.map(([title],i)=>{
   const b=document.createElement('button');b.setAttribute('aria-label',title);b.onclick=()=>move(i-item);return b;
  }));
 }
 [...get('.dots').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 if(!canvas.hidden&&!walking){
  try{view??=makeHall();view.walk(r,n,changed)}catch(e){console.warn('展示画像に切り替えます',e);fallback()}
 }
}
function move(step){
 if(!step||room<0)return;
 const n=(item+step+exhibits[room].length)%exhibits[room].length;
 history.replaceState(history.state,'',route(room,n));show(room,n);
}
function close(){
 clearTimeout(entryTimer);
 if(room===-1)return;
 if(detail.open)detail.close();
 if(panel.open)panel.close();
 document.documentElement.classList.remove('in-tour');
 view?.dispose();view=null;room=-1;
 document.dispatchEvent(new Event('island-out'));
}
function leave(){
 const target=returnTo;
 if(history.state?.fromIsland)history.back();
 else{history.replaceState(null,'',location.pathname+location.search+'#top');close();window.scrollTo(0,0)}
 if(target&&!document.documentElement.classList.contains('walking'))setTimeout(()=>target.focus({preventScroll:true}),80);
}
function sync(){
 const where=readRoute();
 if(where){show(...where);return}
 if(room===-1)return;
 close();
 if(location.hash&&/^#[a-z-]+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener('hashchange',sync);
window.addEventListener('pageshow',()=>{if(readRoute()&&!panel.open)sync()});
document.addEventListener('island-in',e=>{
 clearTimeout(entryTimer);const r=e.detail;
 returnTo=document.querySelectorAll('.places button')[r];
 entryTimer=setTimeout(()=>{
  history.pushState({fromIsland:true},'',route(r,0));show(r,0);
 },reduced.matches?0:520);
});
document.addEventListener('island-cancel',()=>clearTimeout(entryTimer));
panel.addEventListener('cancel',e=>{e.preventDefault();leave()});
get('.leave').onclick=leave;
tabs.forEach((b,i)=>b.onclick=()=>{if(room!==i){history.replaceState(history.state,'',route(i,0));show(i,0)}});
get('.back').onclick=()=>move(-1);get('.forward').onclick=()=>move(1);
const arrows={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',a:'a',d:'d',w:'w',s:'s'};
panel.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=arrows[e.key.toLowerCase()];
 if(view&&view.key(e,true))return;
 if(k){
  e.preventDefault();
  if(!view&&!e.repeat&&(k==='a'||k==='d'))move(k==='a'?-1:1);
 }else if(view&&e.key==='Enter'&&e.target===canvas){e.preventDefault();if(!e.repeat)inspect.click()}
});
window.addEventListener('keyup',e=>view?.key(e,false));
window.addEventListener('blur',()=>view?.stop());
document.addEventListener('visibilitychange',()=>view?.stop());
canvas.tabIndex=0;canvas.removeAttribute('aria-hidden');
canvas.setAttribute('aria-label','展示室。矢印キーまたはWASDで移動、Enterで作品を拡大');
let start;
hall.addEventListener('pointerdown',e=>{if(!view&&!e.target.closest('button,.pilot'))start=[e.clientX,e.clientY]});
hall.onpointercancel=()=>start=null;
hall.addEventListener('pointerup',e=>{
 if(!start)return;
 const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
 if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)){move(dx<0?1:-1);return}
 if(Math.hypot(dx,dy)>10)return;
 const rect=hall.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;
 if(view){
  const picked=view.pick(x,(e.clientY-rect.top)/rect.height);
  if(picked>=0){move(picked-item);inspect.click()}
  else canvas.focus({preventScroll:true});
  return;
 }
 if(x<.28||x>.72)move(x<.28?-1:1);else get('.explore').click();
});
function makeHall(){
 const T=window.THREE,renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const camera=new T.PerspectiveCamera(43,1,.1,70);
 const pi=Math.PI,oak=0xa9693c,pine=0x663d2a,ivory=0xfff3d9,ink=0x173b42,blue=0x468fa0,amber=0xf5ad37,red=0xbb4731;
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,20),leaf=new T.IcosahedronGeometry(1,0);
 let scene,job,epoch=0,guest,shadow;
 const lights=[],pictures=[];
 const loader=new T.TextureLoader(),textures=[],forms=new Map(),obj=new T.Object3D();
 function part(g,c,x,y,z,w,h,d,rz=0,ry=0){
  if(!forms.has(g))forms.set(g,[]);
  obj.position.set(x,y,z);obj.rotation.set(0,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();
  forms.get(g).push([obj.matrix.clone(),new T.Color(c)]);
 }
 const box=(...a)=>part(cube,...a);
 function assemble(){
  for(const [g,items] of forms){
   const group=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.88,flatShading:true}),items.length);
   items.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,c)});
   scene.add(group);
  }
  forms.clear();
 }
 function clear(){
  pictures.length=lights.length=0;epoch++;cancelAnimationFrame(job);
  scene?.traverse(o=>{if(o.isMesh){o.material.dispose();if(o.isInstancedMesh)o.dispose();else o.geometry.dispose()}});
  textures.splice(0).forEach(t=>t.dispose());
 }
 function picture(file,x,y,z,w,h){
  const ticket=epoch;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:ivory}));
  m.position.set(x,y,z);scene.add(m);pictures.push(m);
  const tex=loader.load(file,t=>{
   if(ticket!==epoch)return;
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   m.material.color.set(0xffffff);m.material.map=t;m.material.needsUpdate=true;
   const aspect=t.image.width/t.image.height;
   m.scale.set(Math.min(1,h*aspect/w),Math.min(1,w/aspect/h),1);
   renderer.render(scene,camera);
  },undefined,()=>{if(ticket===epoch&&x===0)fallback()});
  textures.push(tex);
 }
 function plant(x,z){
  part(tube,red,x,.31,z,.36,.61,.36);part(tube,oak,x,.57,z,.41,.14,.41);
  box(pine,x,1.06,z,.07,1,.07);
  for(let i=0;i<8;i++)part(leaf,i%2?0x51804b:0x73984d,x+Math.sin(i*2.4)*.26,1.04+i*.15,z+Math.cos(i*2.4)*.24,.19,.46,.19,Math.cos(i*3)*.88,i);
 }
 const weather=()=>one('.island').dataset.light;
 function windowBay(x){
  const night=weather()==='night',dusk=weather()==='sunset';
  box(ink,x,3.22,.08,1.96,4.19,.14);box(night?0x264880:dusk?0xffb890:0x9ae2ee,x,3.24,.18,1.78,3.96,.1);
  box(night?0x24566b:blue,x,2.05,.26,1.78,1.38,.06);
  for(let i=0;i<6;i++)box(0xd4f4df,x+Math.cos(i*2)*.48,1.56+i*.17,.31,.42,.028,.02);
  part(leaf,0x659e69,x-.25,2.78,.33,.61,.35,.05);
  if(x>0)part(leaf,night?0xfffbd4:0xffda76,x+.44,4.39,.32,.28,.28,.04);
  for(let j of [-1,0,1])box(ivory,x+j*.87,3.22,.42,.065,4,.08);
  box(ivory,x,3.37,.42,1.8,.065,.08);box(oak,x,1.18,.46,2.14,.16,.46);
 }
 function roomSet(r){
  const accent=[0x14585b,0x9b4938,0x295775][r],wall=[0xe9e7d6,0xf1d9ad,0xa5d0cf][r];
  scene=new T.Scene();scene.background=new T.Color(wall);
  const night=weather()==='night',dusk=weather()==='sunset';
  scene.add(new T.HemisphereLight(night?0xa3b6ee:0xfffaef,0xf3d6ba,night?.86:1.7));
  for(let i=-1;i<=1;i++){
   const lamp=new T.PointLight(0xffc076,night?3.7:1.65,6,1.6);
   lights.push(lamp);lamp.position.set(i*8.5,4.85,2.28);scene.add(lamp);
  }
  const sun=new T.DirectionalLight(night?0x8ebaff:dusk?0xffd19c:0xffefda,night?.95:1.48);sun.position.set(-6,8,5);scene.add(sun);
  const count=exhibits[r].length,width=count*8.5,mid=(width-8.5)/2;
  box(wall,mid,3,-.25,width,8,.4);
  box(0xc08b58,mid,6.45,5,width,.14,11.2);
  box(pine,mid,6.22,5.92,width,.29,.24);
  box(pine,mid,-.14,7,width,.21,15);
  for(const side of [-1,1]){
   const edge=mid+side*width/2;
   box(wall,edge,3,5,.18,8,11);
   for(let z=0;z<11;z+=2){
    box(pine,edge,3,z,.34,7,.18);
    const at=edge-side*.12;
    box(accent,at,.65,z+1,.08,1.3,1.9);
    box(oak,at,1.3,z+1,.18,.12,2);
    box(ink,at,3.3,z+1,.09,3.46,1.63);
    box(night?0x28456a:dusk?0xffbea0:0xa2deed,at-side*.06,3.3,z+1,.05,3.26,1.47);
    box(blue,at-side*.09,2.2,z+1,.04,1.02,1.47);
    box(ivory,at-side*.13,3.3,z+1,.04,3.26,.052);
    box(ivory,at-side*.13,3.3,z+1,.04,.052,1.47);
   }
  }
  for(let k=0;k<count;k++){
   const x=k*8.5,work=exhibits[r][k];
   for(let j=-8;j<=8;j++)box([0xcd925c,0xc98a53,0xe0a86d][(j+9)%3],x+j*.5,0,7,.49,.05,15);
   // Inlaid brass motif and a continuous woven runner along the gallery.
   box(accent,x,.043,5.55,8.5,.02,1.68);
   for(const side of [-1,1]){
    box(amber,x,.058,5.55+side*.74,8.5,.01,.025);
    for(let j=1;j<=3;j++)box(ivory,x+side*j*.95,.06,5.55,.12,.01,.12,0,pi/4);
   }
   box(amber,x,.06,5.55,.42,.01,.42,0,pi/4);
   box(accent,x,.069,5.55,.3,.01,.3,0,pi/4);
   windowBay(x-4.25);
   for(let side of [-1,1])box(pine,x+side*3.14,3.25,.15,.22,6.5,.38);
   box(accent,x,.64,.08,6.1,1.23,.16);box(oak,x,1.25,.19,6.14,.11,.2);
   box(pine,x,5.85,.24,8.5,.28,.45);
   for(let i=-2;i<=2;i++)box(oak,x+i*1.69,6.19,3,.16,.38,6);
   box(pine,x,5.64,1.6,.034,1.17,.034);
   part(tube,accent,x,5.12,1.6,.5,.16,.5);part(tube,amber,x,5.25,1.6,.23,.17,.23);
   part(leaf,0xffedab,x,5.02,1.6,.24,.19,.24);
   box(pine,x,.73,1.08,5.2,1.36,1.76);
   for(let j=-1;j<=1;j++){
    box(accent,x+j*1.69,.78,1.98,1.59,1.05,.12);
    box(amber,x+j*1.69,1.11,2.06,.34,.05,.06);
   }
   box(oak,x,1.5,1.15,5.65,.19,2.12);
   box(0xf1bf7e,x,1.61,1.15,5.67,.05,2.13);
   if(r===0){
    box(ink,x,1.82,.83,.44,.4,.12);box(ink,x,1.7,1,1.68,.12,.82);
    box(ink,x,3.24,.88,4.04,2.69,.22);
    picture(work[2],x,3.24,1.01,3.85,2.52);
    box(ivory,x,1.69,1.77,2.09,.09,.57);
    for(let i=-6;i<=6;i++)for(let j=0;j<3;j++)box(ink,x+i*.15,1.75,1.62+j*.15,.125,.045,.12);
    for(let i=0;i<3;i++)box([red,blue,amber][i],x+2.31,1.73+i*.16,1.2,.57,.13,.85,0,i*.12);
    part(tube,accent,x-2.32,1.9,1.42,.17,.53,.17);
    for(let i=-1;i<=1;i++)box([red,amber,ink][i+1],x-2.3+i*.085,2.35,1.42,.05,.76,.05,-i*.1);
   }else if(r===1){
    for(const sign of [-1,1]){
     const bx=x+sign*2.04;
     for(let j=0;j<4;j++){
      box(oak,bx,1.66+j*.97,.47,1.52,.12,.87);
      for(let m=0;m<7;m++)box([red,ink,ivory,amber,blue][(m+j)%5],bx+(m-3)*.2,2.08+j*.97,.5,.17,.66+.05*((j+m)%4),.54);
     }
    }
    box(0x89442e,x,3.16,1.33,2.07,2.97,.46);
    picture(work[2],x,3.16,1.57,2.04,2.93);
    for(let i=0;i<3;i++)for(const side of [-1,1]){
     box([ink,red,amber][i],x+side*1.87,1.75+i*.25,1.49,1.08,.24,1.08);
     box(ivory,x+side*1.87,1.75+i*.25,2.04,1.01,.14,.02);
    }
   }else{
    box(ink,x,3.32,.46,4.97,2.84,.28);box(0xd5cbb4,x,3.32,.63,4.8,2.66,.08);
    picture(work[2],x,3.32,.69,4.79,2.65);
    if(k===1){
     box(ivory,x,2.09,1.54,3.12,.69,.9);
     box(red,x,1.88,1.54,3.13,.15,.93);
     for(let j=-3;j<=3;j++)box(ink,x+j*.418,2.25,2,.36,.27,.04);
     for(const side of [-1,1])part(leaf,ink,x+side,1.78,1.98,.23,.22,.12);
    }else if(k===3||k===4){
     for(let j=-2;j<=2;j++){
      const a=x+j*.91;
      box(pine,a,1.91,1.51,.13,.55,.13);
      part(leaf,k===3?0xffabc0:[0x80af69,0x38885b,red,amber,ivory][j+2],a,2.28,1.51,.52,.38,.44,0,j);
     }
    }else for(let i=-2;i<3;i++){
     const bx=x+i*.93,ht=.36+.12*(i+2);
     box([red,amber,ivory,blue,red][i+2],bx,1.64+ht/2,1.44,.71,ht,.73);
     box(ink,bx,1.67+ht,1.44,.8,.12,.82);
     for(let j of [-1,1])box(0xffefc2,bx+j*.17,1.64+ht*.52,1.82,.16,.22,.025);
    }
   }
   plant(x-3.06,1.54);
   part(tube,accent,x,.053,3.5,2.4,.03,1.28);
   part(tube,amber,x,.076,3.5,2.21,.02,1.13);
   part(tube,accent,x,.09,3.5,2.16,.014,1.09);
  }
  windowBay(mid+width/2);
  // 振り返ったときの手前の壁：腰板・格子窓・灯り・鉢
  box(wall,mid,3,10.6,width,8,.2);box(pine,mid,6.22,10.35,width,.29,.24);
  for(let k=0;k<count;k++){
   const x=k*8.5;
   box(accent,x,.64,10.42,8.5,1.23,.16);box(oak,x,1.27,10.36,8.5,.1,.22);
   for(const side of [-1,1]){
    const wx=x+side*2.15;
    box(ink,wx,3.3,10.46,2.3,3.5,.12);box(night?0x28456a:dusk?0xffbea0:0xa2deed,wx,3.3,10.4,2.1,3.3,.05);
    box(blue,wx,2.2,10.37,2.1,1.05,.03);
    for(let j=-1;j<=1;j++)box(ivory,wx+j*.7,3.3,10.34,.05,3.3,.05);
    box(ivory,wx,3.3,10.34,2.1,.05,.05);box(oak,wx,1.55,10.25,2.5,.12,.35);
   }
   box(pine,x,1.4,10.38,.12,2.8,.12);part(tube,amber,x,3.3,10.3,.26,.38,.26);part(leaf,0xffedab,x,3.3,10.25,.2,.2,.2);
   part(tube,red,x+3.4,.38,9.85,.42,.76,.42);for(let i=0;i<7;i++)part(leaf,i%2?0x51804b:0x73984d,x+3.4+Math.sin(i*2.3)*.28,.95+i*.17,9.85+Math.cos(i*2.3)*.22,.21,.5,.21,Math.cos(i*3)*.8,i);
   // 回廊の真ん中に、座って眺める低い腰掛け
   box(oak,x,.42,7.7,2.6,.12,.66);for(const sx of [-1,1])box(pine,x+sx*1.05,.2,7.7,.14,.4,.5);
  }
  assemble();
  guest=window.makeIslandGuest?.();
  if(!guest)throw Error("主人公を読み込めません");
  if(guest){
   guest.scale.setScalar(.072);scene.add(guest);
   guest.children.forEach(limb=>limb.rotation.set(0,0,0));
   shadow=new T.Mesh(new T.CircleGeometry(.59,24),new T.MeshBasicMaterial({color:0x341b12,transparent:true,opacity:.31}));
   shadow.rotation.x=-pi/2;shadow.scale.y=.62;scene.add(shadow);
  }
 }
 pad.hidden=true;
 const roam=window.Roam(canvas,{yaw:0,pitch:.22,dist:3.7,min:1.5,max:6.5,low:-.1,high:1.05,onInput:()=>run(),
  onTap:e=>{const b=hall.getBoundingClientRect(),hit=api.pick((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
   if(hit>=0){if(hit!==item){history.replaceState(history.state,'',route(room,hit));show(room,hit,true)}inspect.click()}else canvas.focus({preventScroll:true})}});
 const look=new T.Vector3(0,1.4,5.1),eyeAt=look.clone();
 let x=0,z=5.1,face=pi,phase=0,last=0,idle=0;
 function draw(step=0){
  if(!scene||!hall.clientHeight)return;
  const aspect=hall.clientWidth/hall.clientHeight;
  camera.aspect=aspect;camera.fov=aspect<1?78:58;camera.updateProjectionMatrix();
  eyeAt.set(x,1.95,z);look.lerp(eyeAt,.25);
  roam.place(camera,look.x,look.y,look.z);
  // 部屋の壁・床・天井の内側にカメラをとどめる
  const end=(exhibits[room].length-1)*8.5;
  camera.position.x=T.MathUtils.clamp(camera.position.x,-3.95,end+3.95);
  camera.position.z=T.MathUtils.clamp(camera.position.z,.6,10.1);
  camera.position.y=T.MathUtils.clamp(camera.position.y,.45,6.05);
  camera.lookAt(look);camera.updateMatrixWorld();
  lights.forEach((l,i)=>l.position.x=(item+i-1)*8.5);
  if(guest){
   guest.position.set(x,.115+Math.abs(step)*.12,z);
   guest.rotation.set(0,face,0);
   guest.children[1].rotation.x=guest.children[4].rotation.x=step;
   guest.children[2].rotation.x=guest.children[3].rotation.x=-step;
   shadow.position.set(x,.106,z);
  }
  renderer.render(scene,camera);
 }
 function tick(now){
  job=0;
  const dt=Math.min(.075,(now-last)/1000);last=now;
  const go=roam.input(dt),dx=go.x,dz=go.z;
  const speed=go.m;
  if(speed<.08){
   draw();
   if(roam.busy()||look.distanceToSquared(eyeAt)>1e-4||++idle<12)job=requestAnimationFrame(tick);
   return;
  }
  idle=0;
  const dist=dt*4.6,oldX=x,oldZ=z;
  x=T.MathUtils.clamp(x+dist*dx,-3.3,(exhibits[room].length-1)*8.5+3.3);
  z=T.MathUtils.clamp(z+dist*dz,2.98,9.55);
  if(Math.abs(z-7.7)<.55&&Math.abs(x-Math.round(x/8.5)*8.5)<1.45){x=oldX;z=oldZ}
  const want=Math.atan2(dx,dz);face+=Math.atan2(Math.sin(want-face),Math.cos(want-face))*Math.min(1,dt*11);
  const moved=Math.hypot(x-oldX,z-oldZ);
  phase+=moved*4;
  const n=Math.round(x/8.5);
  if(n!==item){
   history.replaceState(history.state,'',route(room,n));show(room,n,true);
  }
  draw(moved&&!reduced.matches?Math.sin(phase)*.56:0);
  job=requestAnimationFrame(tick);
 }
 function run(){
  if(job)return;
  last=performance.now()-25;job=requestAnimationFrame(tick);
 }
 function stop(){
  roam.stop();
  cancelAnimationFrame(job);job=0;
  if(scene&&panel.open)draw();
 }
 function resize(){if(scene){renderer.setSize(hall.clientWidth,hall.clientHeight,false);draw()}}
 const observer=new ResizeObserver(resize);observer.observe(hall);
 const api={
  stop,roam,
  pick(u,v){
   const ray=new T.Raycaster();
   ray.setFromCamera({x:2*u-1,y:1-2*v},camera);
   return pictures.indexOf(ray.intersectObjects(pictures,false)[0]?.object);
  },
  key(e,down){
   if(!roam.key(e,down))return false;
   if(down){canvas.focus({preventScroll:true});run()}
   return true;
  },
  walk(r,n,changed){
   stop();
   if(changed||!scene){clear();roomSet(r)}
   x=n*8.5;z=5.1;face=pi;const tall=hall.clientHeight>hall.clientWidth*.9;roam.state.yaw=0;roam.state.pitch=tall?.2:.08;roam.state.dist=4.6;
   look.set(x,1.95,z);roam.enable(true);
   pilot.hidden=false;
   if(changed)canvas.focus({preventScroll:true});
   get('.instructions').textContent=matchMedia('(pointer:coarse)').matches?'左で歩く・右で見回す　作品をタップ':'WASDで歩く　ドラッグで見回す　作品をクリック';
   resize();
  },
  dispose(){roam.destroy();observer.disconnect();stop();clear();cube.dispose();leaf.dispose();tube.dispose();renderer.dispose()}
 };
 return api;
}
if(one('#sea').hidden){
 const entrance=one('.places');
 entrance.hidden=false;
 entrance.classList.add('flat');
 [...entrance.children].forEach((el,i)=>el.onclick=()=>{location.hash=route(i,0)});
}
if(readRoute())sync();
})();
