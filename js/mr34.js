import * as T from 'three';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const photos=['aoi_portrait','sando_real_1','sando_real_sp','uehara_800','museum_640','art_yose','art_oto','cv_ltz','cv_qv','cv_gb'];
let renderer,raf,last=0;
const live=new Set(),models=new Map();
const captions=[['碧','AOI'],['樹冠　光と葉','Canopy · Light'],['樹冠　光と葉','Canopy · Light'],['上原光瑛','Mitsuaki Uehara'],['翅　模様の記憶','Wings · Memory'],['声　物語の視点','Voice · Narrative'],['筆跡　響き','Stroke · Sound'],['湖　夜明けの記録','Lake · Dawn'],['参道　環世界','Avenue · Umwelt'],['島　地形と記憶','Island · Terrain']];
function init(img,i){
 const hero=i===1||i===2,portrait=i===3;
 const host=img.parentElement.tagName==='PICTURE'?img.parentElement.parentElement:img.parentElement;
 const over=document.createElement('span');over.className='mr34'+(hero?' avenue34':'');over.setAttribute('aria-hidden','true');
 const canvas=document.createElement('canvas');over.append(canvas);
 const labels=[];
 if(!portrait&&i&&!hero){
  const a=document.createElement('span');a.className='note34';over.append(a);labels.push(a);
  if(hero){const b=a.cloneNode();over.append(b);labels.push(b)}
 }
 host.insertBefore(over,img.parentElement===host?img.nextSibling:img.parentElement.nextSibling);
 const item={img,i,hero,portrait,over,canvas,labels,x:0,y:0};
 host.addEventListener('pointermove',e=>{const b=over.getBoundingClientRect();item.x=(e.clientX-b.left)/b.width-.5;item.y=(e.clientY-b.top)/b.height-.5},{passive:true});
 host.addEventListener('pointerleave',()=>item.x=item.y=0);
 models.set(over,item);obs.observe(over)
}
const obs=new IntersectionObserver(es=>{for(const e of es){
 const v=models.get(e.target);
 if(!e.isIntersecting){live.delete(v);continue}
 live.add(v);load(v).catch(error=>{console.error(String(error),error.stack);live.delete(v);v.over.hidden=true})
}run()});
async function load(v){
 if(v.scene||v.loading)return;
 v.loading=true;
 const {img,i,hero,portrait}=v;
 await img.decode();
 const depth=new Image();depth.src='img/space34/d'+(hero?(img.naturalWidth<img.naturalHeight?2:1):i)+'.png?v=1219a';await depth.decode();
 const c=document.createElement('canvas');c.width=c.height=160;const ctx=c.getContext('2d');ctx.drawImage(depth,0,0);const pixels=ctx.getImageData(0,0,160,160).data;
 const ratio=img.naturalWidth/img.naturalHeight;
 // srcset の画像は naturalWidth が実寸と違い、そのまま貼ると黒くなる。選ばれた一枚を読み直して貼る
 const pic=new Image();pic.src=img.currentSrc||img.src;await pic.decode();
 const tex=new T.Texture(pic);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,ratio,.08,20);
 const plane=new T.PlaneGeometry(2*ratio,2,159,159),p=plane.attributes.position;
 const height=(x,y)=>pixels[4*(Math.round(y*159)*160+Math.round(x*159))]/255*(portrait?.16:.41);
 for(let n=0;n<p.count;n++){const z=height(n%160/159,Math.floor(n/160)/159);p.setXYZ(n,p.getX(n)*(1-z/3.08),p.getY(n)*(1-z/3.08),z)}
 plane.computeVertexNormals();
 const mesh=new T.Mesh(plane,new T.MeshStandardMaterial({map:tex,roughness:.88,metalness:0}));scene.add(mesh);
 const light=new T.DirectionalLight(0xd6f4ff,.68);scene.add(light,new T.HemisphereLight(0xf3fcff,0xc7d6ec,2.26));
 const nodes=[],links=[],base=[];
 function point(x,y,lift){
 const z=height(x,y)+lift;
 return new T.Vector3((2*x-1)*ratio*(1-z/3.08),(1-2*y)*(1-z/3.08),z)
 }
 const seeds=hero?[[.19,.435],[.78,.51],[.15,.68]]:[[.26,.35],[.76,.42]];
  function forest35(){
 const mobile=ratio<1,edges=[],leaves=[],paths=[],vtx=[],colors=[];
 const c=document.createElement('canvas');c.width=400;c.height=400;
 const g=c.getContext('2d');g.drawImage(img,0,0,400,400);
 const data=g.getImageData(0,0,400,400).data;
 const lum=(x,y)=>data[4*((y*400|0)*400+(x*400|0))+1];
 let seed=314159;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const at=(x,y)=>point(x,y,.017);
 const link=(a,b,kind,phase)=>{edges.push([a,b,kind,phase]);vtx.push(...a.toArray(),...b.toArray());colors.push(0,0,0,0,0,0)};
 const trees=mobile?[[.086,.522,.14,.297,.24,.157],[.946,.522,.866,.295,.224,.175],[.764,.516,.755,.408,.138,.101],[.244,.515,.246,.42,.112,.088]]:[[.158,.602,.17,.202,.257,.245],[.299,.55,.30,.362,.094,.132],[.716,.549,.73,.201,.171,.232],[.629,.54,.623,.364,.087,.11],[.034,.55,.037,.385,.084,.094]];
 for(const [x0,y0,x,y,rx,ry] of trees){
 let prev=at(x,y);
 const pts=[prev],n=Math.round(3500*rx*ry)+19;
 for(let j=0;j<n*4&&pts.length<n;j++){
 const a=rand()*6.283,r=Math.sqrt(rand()),u=x+r*rx*Math.cos(a),v=y+r*ry*Math.sin(a);
 if(u<.01||u>.99||v<.01||v>.98||lum(u,v)>130||Math.abs(lum(u+.008,v)-lum(u,v))<12)continue;
 const p=at(u,v);pts.push(p);leaves.push(p)
 }
 for(let j=1;j<pts.length;j++){
 const p=pts[j],ns=pts.slice(0,j).sort((a,b)=>p.distanceToSquared(a)-p.distanceToSquared(b)).slice(0,3);
 for(const q of ns)if(p.distanceTo(q)<(mobile?.134:.22))link(p,q,1,p.y*1.25+p.x*.43)
 }
 }
 const lines=new T.BufferGeometry();lines.setAttribute('position',new T.Float32BufferAttribute(vtx,3));
 const color=new T.Float32BufferAttribute(colors,3);lines.setAttribute('color',color);
 scene.add(new T.LineSegments(lines,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,opacity:.28,depthWrite:false})));
 const dust=new T.BufferGeometry().setFromPoints([...leaves,...paths.map(p=>p[0])]);
 scene.add(new T.Points(dust,new T.PointsMaterial({color:0xccebe2,size:mobile?.007:.009,opacity:.48,transparent:true,depthWrite:false})));
 // Three sensory layers share vertices. Edge lengths are illustrative.
 const sites=[],pairs=[],adj=[],add=(x,y)=>{adj.push([]);sites.push(at(x,y));return sites.length-1};
 function join(a,b,layer){
 const cost=sites[a].distanceTo(sites[b])+.025;
 pairs.push([a,b,layer]);adj[a].push([b,cost]);adj[b].push([a,cost])
 }
 const roots=[];
 for(const [x,y,u,v,rx,ry] of trees){
 const group=leaves.filter(p=>Math.abs(p.x/(2*ratio*(1-p.z/3.08))+.5-u)<rx*.68&&Math.abs(.5-p.y/(2*(1-p.z/3.08))-v)<ry*.64);
 if(group.length<2)continue;
 const start=sites.length;
 for(const p of group.slice(0,28)){
 const k=sites.length;sites.push(p);adj.push([]);
 if(k===start){roots.push(k);continue}
 let best=start;
 for(let b=start+1;b<k;b++)if(p.distanceToSquared(sites[b])<p.distanceToSquared(sites[best]))best=b;
 join(best,k,1)
 }
 }
 if(!roots.length)return ()=>{};
 function distances(start){
 const q=new Set(sites.keys()),d=sites.map(()=>Infinity);d[start]=0;
 while(q.size){let a;for(const n of q)if(a===undefined||d[n]<d[a])a=n;
 q.delete(a);for(const [b,w] of adj[a])d[b]=Math.min(d[b],d[a]+w)}
 return d
 }
 const routes=roots.map(distances),pos=[],rgb=[];
 for(const [a,b] of pairs)for(const k of [a,b]){pos.push(...sites[k].toArray());rgb.push(0,0,0)}
 const net=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(rgb,3);
 net.setAttribute('position',new T.Float32BufferAttribute(pos,3));net.setAttribute('color',attr);
 scene.add(new T.LineSegments(net,new T.LineBasicMaterial({transparent:true,opacity:.29,vertexColors:true,depthWrite:false})));
 const hubs=adj.flatMap((edges,k)=>edges.length>=5&&!roots.includes(k)?[k]:[]);hubs.splice(5);v.over.dataset.hubs=String(hubs.length);
 const circles=new T.InstancedMesh(new T.RingGeometry(.67,1,16),new T.MeshBasicMaterial({transparent:true,opacity:.48,depthWrite:false}),Math.max(1,hubs.length));circles.count=hubs.length;
 const mat=new T.Matrix4(),col=new T.Color();circles.frustumCulled=false;scene.add(circles);
 const step39=t=>{
 const epoch=t*.43,cycle=Math.floor(epoch),phase=epoch-cycle,d=routes[cycle%routes.length],wave=phase*Math.max(...d.filter(Number.isFinite));
 const pulse=d.map(r=>Math.exp(-Math.pow((wave-r)/.21,2)));
 const scale=2*Math.tan(Math.PI/10)/(camera.zoom*Math.max(1,v.over.clientHeight));
 hubs.forEach((k,slot)=>{const p=sites[k];
 const r=(1.55+.55*pulse[k])*(3.08-p.z)*scale;
 circles.setMatrixAt(slot,mat.makeScale(r,r,r).setPosition(p));
 circles.setColorAt(slot,col.setRGB(.35+pulse[k]*.64,.68+pulse[k]*.18,.74-pulse[k]*.27))
 });
 pairs.forEach(([a,b,type],k)=>{for(let j=0;j<2;j++){
 const v=pulse[j?b:a],a0=.17+.78*v;
 attr.setXYZ(k*2+j,a0*(type===2?.92:.61),a0,a0*(type===2?.68:1))
 }});
 attr.needsUpdate=true;
 if(hubs.length)circles.instanceMatrix.needsUpdate=circles.instanceColor.needsUpdate=true;
 v.over.dataset.network=String(cycle)
 };

 // A single pulse moves through sampled foliage, trunk and imagined soil.
 const sockets=[];
 const locks=[];let lock;const coords=[],phases=[],tones=[],facets=[],timing=[];
 function vertex(v,s,f){locks.push(...lock.toArray());coords.push(v.x,v.y,v.z);phases.push(s);tones.push(f)}
 function strand(a,b,s,e,f){vertex(a,s,f);vertex(b,e,f)}
 trees.forEach(([x,y,u,vv,rx,ry],idx)=>{
 const phase=idx*.107,side=x<.5?-1:1;
 const pin=(a,b,h)=>point(Math.max(.002,Math.min(.998,a)),Math.max(.002,Math.min(.998,b)),h);
 // Sample the actual displaced photo mesh at the surveyed foot of the trunk.
 const anchor=point(x,y,.001);
 const sample=new T.Vector3();
 anchor.set(0,0,0);
 const ax=x*159,ay=y*159,ix=Math.floor(ax),iy=Math.floor(ay),fx=ax-ix,fy=ay-iy;
 for(const [off,weight] of (fx+fy<=1?[[0,1-fx-fy],[1,fx],[160,fy]]:[[161,fx+fy-1],[1,1-fy],[160,1-fx]])){
 anchor.addScaledVector(sample.fromBufferAttribute(p,iy*160+ix+off),weight)
 }
 sockets.push(anchor);lock=anchor;
 const tips=leaves.filter(p=>Math.abs(.5+p.x/(2*ratio*(1-p.z/3.08))-u)<rx*.9&&Math.abs(.5-p.y/(2*(1-p.z/3.08))-vv)<ry*.85);
 for(let i=0;i<tips.length;i++){
 const p=tips[i],near=tips.filter(q=>q!==p).sort((a,b)=>a.distanceToSquared(p)-b.distanceToSquared(p));
 if(near.length<2||near[1].distanceTo(p)>.106)continue;
 let h=p.clone();h.z+=.032;
 for(const pt of [h,near[0],near[1]]){facets.push(...pt.toArray());timing.push(phase+.13*(1-pt.y)+.04*rand())}
 }
 for(let k=0;k<16;k++){
 const a=tips[k%tips.length];if(!a)continue;
 const dx=(rand()-.5)*rx*.18;
 const curve=new T.CatmullRomCurve3([a,pin(u+dx,vv+.045,.049),pin(x+dx*.15,y-(y-vv)*.35,.014),anchor]);
 let prev=a;
 for(let n=1;n<=23;n++){let now=curve.getPoint(n/23);strand(prev,now,phase+.09+.22*(n-1)/23,phase+.09+.22*n/23,.25);prev=now}
 }
 // Shallow, branching fans in ground perspective. No root projects from an off-frame trunk.
 const limits=[0,1];
 if(x<limits[0]||x>limits[1])return;
 const spread=mobile?.09:(rx>.15?.114:.062);
 function fork(start,theta,len,level,delay){
 let prev=start;
 const bend=(rand()-.5)*.7;
 for(let n=1;n<=9;n++){
 const h=n/9,angle=theta+bend*h+.065*Math.sin(n+idx);
 const xx=start.x+Math.cos(angle)*len*h*ratio;
 const yy=start.y-Math.sin(angle)*len*h*(mobile?.42:.77)-h*.005;
 const next=new T.Vector3(xx,yy,start.z+.005*h);
 strand(prev,next,delay+(n-1)*.006,delay+n*.006,.87);
 if(level>0&&n===6)fork(next,angle+(rand()<.5?-1:1)*.64,len*.44,level-1,delay+.036);
 prev=next
 }
 if(level>0)fork(prev,theta+bend,len*.58,level-1,delay+.054)
 }
 for(let k=0;k<10;k++)fork(anchor,.09+k*.315,spread*(.5+rand()*.52),2,phase+.31)
 });
 v.sockets=sockets;
 const clock52={value:0};
 function layer52(vertices,delay,colors,face){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('delay',new T.Float32BufferAttribute(delay,1));geo.setAttribute('tone',new T.Float32BufferAttribute(colors,1));
 if(!face)geo.setAttribute('socket',new T.Float32BufferAttribute(locks,3));
 const mat=new T.ShaderMaterial({transparent:true,depthTest:face,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{age:clock52,breeze:clock52},
 vertexShader:`attribute vec3 socket;attribute float delay,tone;uniform float age; uniform float breeze;varying float lightness,hue;
 void main(){float d=fract(age-delay+.5)-.5;lightness=.13+.87*exp(-d*d*155.);hue=clamp(tone,0.,1.);
 vec3 v=position;
 ${face?'v.z+=lightness*.002;v.x+=.008*sin(20.83*breeze-7.*(v.x*.5+.5))*smoothstep(.12,.52,v.y);':'vec4 foot=projectionMatrix*modelViewMatrix*vec4(socket,1.);lightness*=1.-smoothstep(.90,1.,abs(foot.x/foot.w));'}gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying float lightness,hue;void main(){gl_FragColor=vec4(mix(vec3(.43,.88,.87),vec3(1.,.8,.48),hue),lightness*${face?'0.085':'0.43'});}`});
 scene.add(face?new T.Mesh(geo,mat):new T.LineSegments(geo,mat))
 }
 layer52(coords,phases,tones,false);layer52(facets,timing,timing.map(()=>.19),true);
 const season={value:0};
 mesh.material.onBeforeCompile=sh=>{
 sh.uniforms.uWalk=season;
 sh.fragmentShader='uniform float uWalk;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 p55=vec2(vMapUv.x,1.-vMapUv.y);
 float t56=mod(uWalk,12.);
 float wind56=exp(-pow(abs(t56-2.35)/.97,2.));
 float day=sin(uWalk*.39), gust=sin(uWalk*1.8-p55.x*7.);
 float floor55=smoothstep(.515,.61,p55.y);
 float sun=p55.x+.32*p55.y-.53-.16*day;
 float rays=exp(-sun*sun*31.);
 vec2 ground=vec2((p55.x-.50)/max(.16,p55.y-.39),.31/max(.16,p55.y-.39));
 vec2 shift=vec2(.014*day,.007*gust)+wind56*vec2(.021*sin(5.1*t56-3.*p55.x+1.25*ground.y),.011*cos(t56*7.+ground.x*2.));
 vec2 uv56=vec2(.21,.91)+vec2(.17,-.145)*ground+shift;
 float leafLight56=texture2D(map,uv56).g*.52+texture2D(map,uv56+vec2(.003,.004)).g*.24+texture2D(map,uv56-vec2(.003,.004)).g*.24;
 float secondary=texture2D(map,uv56*.69+vec2(.083,.24)-shift*.58).g;
 float dappling=smoothstep(.037,.37,leafLight56*.78+secondary*.42);
 float penumbra=exp(-pow(abs(p55.x-.24-.07*wind56)*4.8,2.));
 rays=max(rays,.68*penumbra);
 diffuseColor.rgb*=mix(vec3(.79,.91,1.04),vec3(1.25,1.05,.82),.5+.5*day);
 diffuseColor.rgb+=vec3(1.,.84,.52)*(.022*rays+.285*floor55*dappling*(.19+.81*rays));
 float canopy=(1.-smoothstep(.38,.51,p55.y))*smoothstep(.09,.27,abs(p55.x-.5));
 float uv55=canopy*pow(max(0.,cos(uWalk*.39-1.4-p55.x*2.)),4.);
 float veins=length(dFdx(diffuseColor.rgb))+length(dFdy(diffuseColor.rgb));
 diffuseColor.rgb+=uv55*vec3(.25,.49,.58)*min(.8,veins);
 float relief=sin(p55.y*191.+sin(13.*p55.x)*2.2+sin(28.*p55.x+p55.y*21.)*.54);
 float water=floor55*pow(max(0.,cos(.39*uWalk+1.5)),4.);
 diffuseColor.rgb+=water*vec3(.045,.16,.17)*smoothstep(.91,1.,relief)*(.5+.5*sin(p55.x*20.+p55.y*9.+uWalk));
 `);
 };
 const positions=[],tints=[];
 function stroke(a,b,col,power){
 for(const p of [a,b]){positions.push(p.x,p.y,p.z);tints.push(col[0]*power,col[1]*power,col[2]*power)}
 }
 const air=new T.BufferGeometry(),windMat=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending});
 scene.add(new T.LineSegments(air,windMat));
 const pale=[.58,.92,.94],amber=[1,.77,.36];
 // Local coordinates in body lengths. The shoulder and wrist fold separately.
 const bird=new T.Group(),head=new T.Group(),wings=[],feet=[];
 scene.add(bird);bird.add(head);head.position.set(.32,.22,0);
 const ball=new T.SphereGeometry(1,16,10),mats=new Map();
 function part(parent,x,y,z,a,b,c,color,shape=ball){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}));
 const obj=new T.Mesh(shape,mats.get(color));parent.add(obj);obj.position.set(x,y,z);obj.scale.set(a,b,c);return obj
 }
 part(bird,0,0,0,.53,.275,.27,0x96846b);
 part(bird,.13,-.09,0,.38,.222,.227,0xffedd1);
 part(head,.03,.02,0,.254,.227,.229,0x262827);
 const beak=part(head,.33,.026,0,.058,.245,.064,0x302d25,new T.ConeGeometry(1,1,9));beak.rotation.z=-1.63;
 const feather=new T.SphereGeometry(1,10,6);
 for(const side of [-1,1]){
 part(head,.016,-.04,.193*side,.153,.092,.055,0xf3eee1);
 part(head,.139,.051,.183*side,.041,.043,.036,0x090908);
 part(head,.15,.062,.218*side,.011,.011,.009,0xffffff);
 const leg=part(bird,-.04,-.32,.086*side,.021,.127,.018,0x523a29);leg.rotation.z=.38;feet.push(leg);
 const shoulder=new T.Group(),wrist=new T.Group();bird.add(shoulder);shoulder.scale.z=side;shoulder.position.set(.05,.06,.16*side);shoulder.add(wrist);wrist.position.set(.04,0,.49);
 part(shoulder,-.1,0,.245,.31,.079,.36,0x575349);
 for(let k=0;k<10;k++){
 const q=k/9;
 const f=part(wrist,-.34+.35*q,0,.15+q*.22,.074,.019,.29+.17*q-.14*q**6,k===5?0xc8c0a9:k%2?0x383738:0x474746,feather);
 f.rotation.y=-.85+.82*q;f.rotation.x=.07*q
 }
 for(let k=0;k<6;k++)part(shoulder,-.22,.045,k*.077,.24,.042,.073,k===4?0xd0c8ba:0x675f4e,feather);
 wings.push([shoulder,wrist]);
 for(let k=0;k<3;k++){const tail=part(bird,-.65,.027,side*(.031+.041*k),.398,.025,.055,k===2?0x99947d:0x42413f,feather);tail.rotation.y=side*(k+1)*.058}
 }
 const perch=point(mobile?.30:.37,mobile?.478:.485,.94),twig=point(mobile?.236:.297,mobile?.46:.473,.09);
 const tip=perch.clone();const bodySize=mobile?.084:.111;tip.y-=bodySize*.428;
 const branch=new T.CatmullRomCurve3([twig,twig.clone().lerp(tip,.48).add(new T.Vector3(0,.016,0)),tip,tip.clone().add(new T.Vector3(.038,.01,-.012))]);
 const stem=part(scene,0,0,0,1,1,1,0x544534,new T.TubeGeometry(branch,14,.004,6));
 const stemPos=stem.geometry.attributes.position,rest=stemPos.array.slice();
 const leaf=new T.PlaneGeometry(1,1,4,8),lp=leaf.attributes.position,leafTones57=[];
 for(let i=0;i<lp.count;i++){
 const x=lp.getY(i)*2,z=lp.getX(i)*2,edge=Math.pow(Math.max(0,1-x*x),.78);
 lp.setXYZ(i,x,.15*z*z+.095*x*x+.06*x*z,z*.44*edge);
 const v=z===0?1.37:z>0?.81:1.03;leafTones57.push(v,v,.86*v)
 }
 leaf.computeVertexNormals();leaf.setAttribute('color',new T.Float32BufferAttribute(leafTones57,3));
 const blades=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({roughness:.86,vertexColors:true,side:T.DoubleSide}),92);
 const pose=new T.Object3D(),buds=[];
 for(let n=0;n<92;n++){
 let site=n<32?branch.getPoint(rand()*.62):tips56(n);
 function tips56(i){return leaves[(i*17)%leaves.length]||twig}
 buds.push([site.clone().add(new T.Vector3((rand()-.5)*.055,(rand()-.5)*.038,rand()*.032)),rand()*6.28,(n<32?.018:.011)+rand()*.017]);
 blades.setColorAt(n,new T.Color().setHSL(.19+.09*rand(),.33,.12+.23*rand()))
 }
 blades.frustumCulled=false;scene.add(blades);
 const clamp56=x=>Math.max(0,Math.min(1,x)),smooth56=x=>{x=clamp56(x);return x*x*(3-2*x)};
 let start55;
 function breath(t){
 if(start55===undefined)start55=t;
 const time=reduced?1.75:(t-start55)/.48,beat=time*.39;
 season.value=time;
 const low=.5-.5*Math.cos(beat);
 camera.position.y-=.21*low;camera.lookAt(0,.026*low,0);
 positions.length=tints.length=0;
 const phase=time%12,launch=phase-2.7;
 const gust56=Math.exp(-Math.pow((phase-2.35)/.97,2)),flight=smooth56(launch/.21),fold=1-flight;
 const sway=Math.sin(phase*7)*gust56;
 const bend=.012*sway+.016*Math.exp(-Math.abs(launch)*5)*Math.sin(Math.max(0,launch)*19);
 for(let i=0;i<stemPos.count;i++)stemPos.setY(i,rest[i*3+1]+bend*clamp56((rest[i*3+2]-twig.z)/(tip.z-twig.z)));
 stemPos.needsUpdate=true;
 buds.forEach(([b,a,s],n)=>{
 const force=.09+.78*gust56;
 const wave=Math.sin(5.1*phase-3*b.x)*gust56;
 const hang=n<32?clamp56((b.z-twig.z)/(tip.z-twig.z)):0;
 pose.position.copy(b);pose.position.x+=.019*wave+.005*force*Math.sin(time*6+a);pose.position.y+=bend*hang+.009*force*Math.sin(time*9+a);
 pose.rotation.set(.33+force*Math.sin(time*7+a),a,a*.31+.35*force*Math.cos(time*8+a));
 pose.scale.setScalar(s);pose.updateMatrix();blades.setMatrixAt(n,pose.matrix)
 });blades.instanceMatrix.needsUpdate=true;
 const travel=clamp56(launch/2.65),reach=Math.sin(Math.PI*travel),beat57=launch*31-3.2*launch*launch, power=1-.42*smooth56((launch-.65)/1.3),flap=power*(Math.sin(beat57)+.11*Math.sin(2*beat57));
 bird.visible=phase<5.35;
 bird.position.copy(perch);
 bird.position.x+=(mobile? .79:2.22)*(travel*.68+travel*travel*.32);
 bird.position.y+=.077*flight+.10*smooth56(launch/1.08)+.064*reach-.008*flap*flight+bend*fold-.013*Math.exp(-Math.pow((launch+.12)/.09,2));
 bird.position.z+=.33*reach-.43*travel*travel;
 bird.scale.setScalar(bodySize*(1-.24*travel)*smooth56(phase/.45));
 bird.rotation.set(.08*flap,flight*(-.56+1.05*travel),.2*fold+.52*flight*(1-smooth56(launch/.72))-.055*flap*flight);
 head.rotation.y=fold*(.33*Math.sin(time*3)+.54*smooth56((phase-1.9)/.35));head.rotation.z=fold*(.05+.14*sway);
 for(const [shoulder,wrist] of wings){
 shoulder.rotation.order='YXZ';shoulder.rotation.y=-1.18*fold;shoulder.rotation.x=-shoulder.scale.z*flight*flap;wrist.rotation.y=-1.34*fold-.28;wrist.rotation.x=shoulder.scale.z*flight*(.10+.55*power*Math.cos(beat57));wrist.rotation.y-=flight*.53*Math.max(0,Math.cos(beat57));
 wrist.scale.z=1-.51*fold;
 }
 feet.forEach(f=>f.rotation.z=.38-1.6*flight);
 for(let k=0;k<3;k++){
 const h=clamp56((launch-.16*k)/1.24),r=.016+h*.17;
 let prev;
 for(let n=0;n<=44;n++){
 const a=n*Math.PI/22,now=perch.clone().add(new T.Vector3(r*Math.cos(a),r*.51*Math.sin(a),r*.7*Math.sin(a)));
 if(prev)stroke(prev,now,pale,.52*Math.sin(h*Math.PI)*(1-h));prev=now
 }}
 for(let k=0;k<13;k++){
 let prev;
 const d=(time*.134+k*.083)%1;
 for(let n=0;n<=24;n++){
 const u=d-n*.005,vv=.398+.036*Math.sin(u*9-time*.87)+.012*Math.sin(u*22+k*.45)+k*.004;
 const now=point(Math.max(.001,Math.min(.998,u)),vv,.108+.06*Math.sin(u*8));
 if(prev)stroke(prev,now,k%4?pale:amber,u<0?0:(.045+.34*gust56)*(1-n/24)**2);
 prev=now
 }}
 sockets.forEach((o,k)=>{
 const h=(time*.56+k*.28)%1;
 for(let j=0;j<6;j++){
 let prev;
 for(let n=0;n<=20;n++){
 const a=n*.314,r=.012+.004*j+.002*Math.sin(5*a+j*.23);
 const now=o.clone().add(new T.Vector3(Math.cos(a)*r,h*.19+j*.006,Math.sin(a)*r));
 if(prev)stroke(prev,now,amber,.29*Math.sin(h*Math.PI)*low);
 prev=now
 }}
 });
 if(!air.attributes.position){
 air.setAttribute('position',new T.Float32BufferAttribute(positions,3));air.setAttribute('color',new T.Float32BufferAttribute(tints,3));air.boundingSphere=new T.Sphere(new T.Vector3(),5)
 }else for(const [key,vals] of [['position',positions],['color',tints]]){const a=air.attributes[key];a.array.set(vals);a.needsUpdate=true}
 }
 return t=>{breath(t);step39(t);clock52.value=reduced?.4:(t-v.i)*.18+.14;
 edges.forEach((e,j)=>{
 const f=(t*.48-e[3]+5)%1,a=(e[2]===2?.038:e[2]===3?.016:.1)+(.44+.34*Math.sin(j*31+t*3))*Math.pow(Math.max(0,1-3*Math.abs(f-.5)),3);
 const k=e[2]===3?[1,.73,.36]:[.52,.88,.89];
 for(let h=0;h<2;h++)color.setXYZ(j*2+h,k[0]*a*a,k[1]*a*a,k[2]*a*a)
 });color.needsUpdate=true;
 paths.forEach((p,k)=>{const a=(t*.48-k*.24+.5+4)%1;const n=Math.floor(a*64);dust.attributes.position.setXYZ(leaves.length+k,...p[n].clone().lerp(p[n+1],a*64-n).toArray())});
 dust.attributes.position.needsUpdate=true
 }
 }
 if(hero){
 v.af=forest35();
 const reset=()=>{if((img.naturalWidth<img.naturalHeight)!==(ratio<1)){
 img.removeEventListener('load',reset);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tex.dispose();v.scene=null;v.loading=false;v.af=null;load(v).then(run)
 }};
 img.addEventListener('load',reset)
 }

 if(!portrait&&i&&!hero)for(const [x,y] of seeds){
 const k=nodes.length;
 for(let j=0;j<(hero?20:9);j++){
 const angle=j*2.399,r=Math.sqrt(j)*.037;
 const q=point(x+r*Math.cos(angle),y+r*Math.sin(angle),.03+.06*Math.sin(j*.9)**2);
 nodes.push(q);base.push(q.clone());if(j)links.push(k+j,k+Math.max(0,j-3),k+j,k+j-1)
 }}
 const geo=new T.BufferGeometry().setFromPoints(nodes);
 if(nodes.length){
 const lines=geo.clone();lines.setIndex(links);lines.setAttribute('position',geo.attributes.position);
 scene.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:0xa5e4e7,transparent:true,opacity:hero?.33:.25,depthWrite:false})));
 scene.add(new T.Points(geo,new T.PointsMaterial({size:hero?.012:.019,color:0xe2fffb,transparent:true,opacity:.8})))
 }
 Object.assign(v,{scene,camera,light,ratio,geo,nodes,base,dx:0,dy:0});run()
}
function run(){if(!raf&&!document.hidden&&live.size)raf=requestAnimationFrame(frame)}
function frame(ms){
 raf=0;if(ms-last<65){run();return}last=ms;
 for(const v of live){
 if(!v.scene)continue;
 const {canvas,over,hero,portrait,camera,scene,ratio,labels,light,geo,base,nodes}=v;
 const w=over.clientWidth,h=over.clientHeight;if(!w||!h)continue;
 if(!renderer){renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}
 const t=reduced?0:ms*.00048+v.i;
 const scale=Math.min(devicePixelRatio,hero?1.45:1.8,1700/w,1600/h);
 const W=Math.round(w*scale),H=Math.round(h*scale);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 if(renderer.domElement.width!==W||renderer.domElement.height!==H)renderer.setSize(W,H,false);
 v.dx+=((reduced?0:.07*Math.sin(t)+.36*v.x)-v.dx)*.17;
 v.dy+=((reduced?0:.033*Math.cos(t)+.18*v.y)-v.dy)*.17;
 camera.aspect=w/h;camera.zoom=1.035*Math.max(1,w/h/ratio);camera.position.set(v.dx,v.dy,3.08);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
 v.af?.(t);light.position.set(-1+.9*Math.sin(t),1,2);
 nodes.forEach((n,j)=>{n.copy(base[j]);n.z+=.024*Math.sin(2*t+j);n.x+=.01*Math.sin(t+j);geo.attributes.position.setXYZ(j,n.x,n.y,n.z)});
 if(nodes.length)geo.attributes.position.needsUpdate=true;
 if(hero&&v.sockets&&!v.checked){
 camera.updateMatrixWorld();
 const cut=v.sockets.map(p=>p.clone().project(camera));
 if(!v.checked){v.checked=1;over.dataset.feet=cut.map(p=>[Math.round((1+p.x)*w/2),Math.round((1-p.y)*h/2)].join(',')).join(';')}
 }
 renderer.render(scene,camera);canvas.getContext('2d').drawImage(renderer.domElement,0,0);
 const en=document.documentElement.dataset.lang==='en';
 labels.forEach((l,k)=>{
 const a=nodes[k?20:0].clone().project(camera);
 const x=Math.max(.07,Math.min(.93,(a.x+1)/2)),y=(1-a.y)/2;
 l.style.opacity=hero&&scrollY>innerHeight*.65?0:1;l.style.left=x*100+'%';l.style.top=y*100+'%';l.classList.toggle('flip34',x>.5);
 const text=(k?['葉ずれ　音と風','Leaves · Wind']:captions[v.i])[+en];
 if(l.textContent!==text)l.textContent=text;
 });
 over.dataset.ready='1'
 }
 if(!reduced)run()
}
document.addEventListener('visibilitychange',run);window.addEventListener('resize',run);
for(const img of document.querySelectorAll('#sdHero .sd-poster,.wi-im img,.portrait18 img')){
 const i=img.classList.contains('sd-poster')?(innerWidth<=760?2:1):photos.findIndex(p=>img.src.includes(p));
 if(i>=0)init(img,i)
}
