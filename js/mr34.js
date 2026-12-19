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
 if(!portrait&&i){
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
 live.add(v);load(v).catch(()=>{live.delete(v);v.over.hidden=true})
}run()});
async function load(v){
 if(v.scene||v.loading)return;
 v.loading=true;
 const {img,i,hero,portrait}=v;
 await img.decode();
 const depth=new Image();depth.src='img/space34/d'+i+'.png';await depth.decode();
 const c=document.createElement('canvas');c.width=c.height=160;const ctx=c.getContext('2d');ctx.drawImage(depth,0,0);const pixels=ctx.getImageData(0,0,160,160).data;
 const ratio=img.naturalWidth/img.naturalHeight;
 const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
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
 if(!portrait&&i)for(const [x,y] of seeds){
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
 light.position.set(-1+.9*Math.sin(t),1,2);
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
for(const img of document.querySelectorAll('#sdHero .sd-poster,.wi-im img,.portrait18 img,.ask34 img')){
 const i=img.classList.contains('sd-poster')?(innerWidth<=760?2:1):photos.findIndex(p=>img.src.includes(p));
 if(i>=0)init(img,i)
}
