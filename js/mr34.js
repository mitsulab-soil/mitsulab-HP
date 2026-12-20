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
 const depth=new Image();depth.src='img/space34/d'+i+'.png?v=1219a';await depth.decode();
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
 const mobile=i===2,edges=[],leaves=[],paths=[],vtx=[],colors=[];
 const c=document.createElement('canvas');c.width=400;c.height=400;
 const g=c.getContext('2d');g.drawImage(img,0,0,400,400);
 const data=g.getImageData(0,0,400,400).data;
 const lum=(x,y)=>data[4*((y*400|0)*400+(x*400|0))+1];
 let seed=314159;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const at=(x,y)=>point(x,y,.017);
 const link=(a,b,kind,phase)=>{edges.push([a,b,kind,phase]);vtx.push(...a.toArray(),...b.toArray());colors.push(0,0,0,0,0,0)};
 const trees=mobile?[[.087,.518,.14,.297,.24,.157],[.94,.52,.866,.295,.224,.175],[.765,.513,.755,.408,.138,.101],[.245,.51,.246,.42,.112,.088]]:[[.157,.603,.17,.202,.257,.245],[.299,.55,.30,.362,.094,.132],[.718,.552,.73,.201,.171,.232],[.628,.539,.623,.364,.087,.11],[.034,.55,.037,.385,.084,.094]];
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
 const coords=[],phases=[],tones=[],facets=[],timing=[];
 function vertex(v,s,f){coords.push(v.x,v.y,v.z);phases.push(s);tones.push(f)}
 function strand(a,b,s,e,f){vertex(a,s,f);vertex(b,e,f)}
 trees.forEach(([x,y,u,vv,rx,ry],idx)=>{
 const phase=idx*.125,side=x<.5?-1:1;
 const pin=(a,b,h)=>point(Math.max(.002,Math.min(.998,a)),Math.max(.002,Math.min(.998,b)),h);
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
 const curve=new T.CatmullRomCurve3([a,pin(u+dx,vv+.045,.049),pin(x+dx*.4,y-(y-vv)*.41,.046),pin(x+dx*.3,y,.04)]);
 let prev=a;
 for(let n=1;n<=23;n++){let now=curve.getPoint(n/23);strand(prev,now,phase+.09+.22*(n-1)/23,phase+.09+.22*n/23,.25);prev=now}
 }
 for(let k=0;k<22;k++){
 const dir=(rand()-.57)*rx*1.15,spread=.018+rand()*.105;
 let prev=pin(x,y,.043);
 for(let n=1;n<=19;n++){
 const h=n/19,xx=x+dir*h+.007*h*Math.sin(9*h+k),yy=y+h*spread+.003*Math.sin(8*h+k);
 let now=pin(xx,yy,.04+.03*Math.sin(h*3));
 strand(prev,now,phase+.31+.19*(n-1)/19,phase+.31+.19*h,1);
 if(n%4===0)strand(now,pin(xx+dir*.18,yy+.014*rand(),.047),phase+.31+.19*h,phase+.36+.19*h,.85);
 prev=now
 }
 }
 const next=trees.filter(b=>Math.sign(b[0]-.5)===side&&Math.abs(b[0]-.5)<Math.abs(x-.5)).sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0];
 if(next)for(let k=0;k<6;k++){
 let prev=pin(x,y,.045);
 for(let n=1;n<=34;n++){
 const h=n/34,now=pin(x+(next[0]-x)*h,y+(next[1]-y)*h+Math.sin(Math.PI*h)*(.02+k*.005),.05);
 strand(prev,now,phase+.32+.15*(n-1)/34,phase+.32+.15*h,.66);prev=now
 }}
 });
 const clock52={value:0};
 function layer52(vertices,delay,colors,face){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('delay',new T.Float32BufferAttribute(delay,1));geo.setAttribute('tone',new T.Float32BufferAttribute(colors,1));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{age:clock52},
 vertexShader:`attribute float delay,tone;uniform float age;varying float lightness,hue;
 void main(){float d=fract(age-delay+.5)-.5;lightness=.04+.96*exp(-d*d*155.);hue=tone;
 vec3 v=position;v.z+=lightness*.014;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying float lightness,hue;void main(){gl_FragColor=vec4(mix(vec3(.43,.88,.87),vec3(1.,.8,.48),hue),lightness*${face?'0.27':'0.59'});}`});
 scene.add(face?new T.Mesh(geo,mat):new T.LineSegments(geo,mat))
 }
 layer52(coords,phases,tones,false);layer52(facets,timing,timing.map(()=>.12),true);
 return t=>{step39(t);clock52.value=reduced?.4:t*.14+.13;
 edges.forEach((e,j)=>{
 const f=(t*.48-e[3]+5)%1,a=(e[2]===2?.038:e[2]===3?.016:.1)+(.44+.34*Math.sin(j*31+t*3))*Math.pow(Math.max(0,1-3*Math.abs(f-.5)),3);
 const k=e[2]===3?[1,.73,.36]:[.52,.88,.89];
 for(let h=0;h<2;h++)color.setXYZ(j*2+h,k[0]*a*a,k[1]*a*a,k[2]*a*a)
 });color.needsUpdate=true;
 paths.forEach((p,k)=>{const a=(t*.48-k*.24+.5+4)%1;const n=Math.floor(a*64);dust.attributes.position.setXYZ(leaves.length+k,...p[n].clone().lerp(p[n+1],a*64-n).toArray())});
 dust.attributes.position.needsUpdate=true
 }
 }
 if(hero)v.af=forest35();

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
