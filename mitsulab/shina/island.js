(()=>{
'use strict';
const q=s=>document.querySelector(s), canvas=q('#sea'),stage=canvas.parentNode;
const T=window.THREE,controls=q('.island-controls'),places=q('.places'),pins=[...places.children],guide=q('.guide');
const still=q('.atlas'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let renderer,raf;
function fallback(){if(document.documentElement.classList.contains("walking"))toggleWalk(false);q(".walk-start").hidden=q(".walk-hud").hidden=true;cancelAnimationFrame(raf);still.hidden=false;canvas.hidden=controls.hidden=places.hidden=guide.hidden=true}
try{renderer=new T.WebGLRenderer({alpha:true,canvas,antialias:true,powerPreference:'low-power'})}catch{fallback();return}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,7,-7,.1,100),eye=new T.PerspectiveCamera(58,1,.05,260);
renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const sun=new T.DirectionalLight(0xfff0d2,2.38);
sun.position.set(-9,17,8);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:50});
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;
const sky=new T.HemisphereLight(0xfff9ed,0xbde2e9,1.86);scene.add(sky,sun);
// 歩くときだけ見える遠景：空の球・海・遠くの島・雲・夜の星
const vista=new T.Group();vista.visible=false;scene.add(vista);
const dome=new T.Mesh(new T.SphereGeometry(120,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new T.Color()},mid:{value:new T.Color()},low:{value:new T.Color()},sunDir:{value:new T.Vector3(-.5,.35,.4).normalize()},glow:{value:new T.Color()}},
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,mid,low,glow,sunDir;varying vec3 p;void main(){float h=p.y;vec3 c=h>0.?mix(mid,top,pow(clamp(h*1.6,0.,1.),.7)):mix(mid,low,clamp(-h*5.,0.,1.));float s=max(dot(p,sunDir),0.);c+=glow*(pow(s,9.)*.55+pow(s,90.)*.8);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));
dome.renderOrder=-10;vista.add(dome);
const waterMat=new T.ShaderMaterial({transparent:false,fog:true,
 uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{deep:{value:new T.Color(0x1b7f8c)},near:{value:new T.Color(0x67c3c3)},sheen:{value:new T.Color(0xfff2d4)},time:{value:0}}]),
 vertexShader:'#include <fog_pars_vertex>\nvarying vec2 w;varying float r;void main(){w=position.xy;r=length(position.xy);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
 fragmentShader:'#include <fog_pars_fragment>\nuniform vec3 deep,near,sheen;uniform float time;varying vec2 w;varying float r;void main(){float k=smoothstep(6.,26.,r);vec3 c=mix(near,deep,k);float wave=sin(w.x*1.7+time*.9)*sin(w.y*1.3-time*.7)+sin((w.x+w.y)*.6+time*.4);c+=sheen*smoothstep(1.35,1.9,wave)*.16*(1.-k*.6);gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <colorspace_fragment>\n}'});
const water=new T.Mesh(new T.CircleGeometry(115,96),waterMat);water.rotation.x=-Math.PI/2;water.position.y=-.27;vista.add(water);
const far=new T.MeshStandardMaterial({color:0x6f9f93,flatShading:true,roughness:1}),farDark=new T.MeshStandardMaterial({color:0x4f7f7c,flatShading:true,roughness:1});
for(const [a,r,s,h,k] of [[.3,46,9,5.5,0],[.95,58,14,9,1],[1.9,40,6,3.2,0],[2.6,62,16,12.5,1],[3.5,48,10,4.8,0],[4.4,55,12,7,1],[5.3,44,7,3.6,0],[5.9,64,18,10,1]]){
 const hill=new T.Mesh(new T.ConeGeometry(s,h,9,1),k?farDark:far);hill.position.set(Math.sin(a)*r,h/2-.4,Math.cos(a)*r);hill.rotation.y=a*3;vista.add(hill);
}
const fuji=new T.Group();fuji.position.set(-58,0,-74);vista.add(fuji);
{const m=new T.Mesh(new T.CylinderGeometry(3.5,21,15,12,1),new T.MeshStandardMaterial({color:0x5e7f9a,flatShading:true,roughness:1}));m.position.y=7.2;fuji.add(m);
 const cap=new T.Mesh(new T.CylinderGeometry(3.4,8.8,5,12,1),new T.MeshStandardMaterial({color:0xf6f4ee,flatShading:true,roughness:1}));cap.position.y=12.4;fuji.add(cap);}
const cloudMat=new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:1,transparent:true,opacity:.92}),clouds=new T.Group();vista.add(clouds);
{const puffs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),cloudMat,55),o=new T.Object3D();
 for(let i=0;i<11;i++){
  const c=new T.Object3D(),a=i*.57+(i%3)*.2,r=30+(i%4)*9;c.position.set(Math.sin(a)*r,9+(i%3)*2.6,Math.cos(a)*r);c.lookAt(0,c.position.y,0);c.updateMatrix();
  for(let j=0;j<5;j++){o.position.set((j-2)*1.5,Math.sin(j*2.1)*.4,Math.cos(j*1.7)*.6);o.scale.set(1.6+j%2,1+(j%3)*.35,1.3);o.updateMatrix();puffs.setMatrixAt(i*5+j,o.matrix.clone().premultiply(c.matrix))}
 }
 puffs.frustumCulled=false;clouds.add(puffs);}
const starGeo=new T.BufferGeometry(),starPos=[];
for(let i=0;i<520;i++){const u=Math.random()*Math.PI*2,v=Math.acos(Math.random()*.92),r=110;starPos.push(Math.sin(v)*Math.cos(u)*r,Math.cos(v)*r,Math.sin(v)*Math.sin(u)*r)}
starGeo.setAttribute('position',new T.Float32BufferAttribute(starPos,3));
const stars=new T.Points(starGeo,new T.PointsMaterial({color:0xfff6d8,size:.55,sizeAttenuation:true,fog:false,transparent:true,opacity:.9}));stars.visible=false;vista.add(stars);
const moon=new T.Mesh(new T.SphereGeometry(3.2,24,12),new T.MeshBasicMaterial({color:0xfff2c8,fog:false}));moon.position.set(40,48,-70);moon.visible=false;vista.add(moon);
const pi=Math.PI,cream=0xffefcf,teal=0x145966,red=0xdf5130,gold=0xffb13b,glass=0x3f8294,wood=0xad663a,white=0xfff9ec;
let seed=125;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
const buckets=new Map(),cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,0),cylinder=new T.CylinderGeometry(1,1,1,24),cone=new T.ConeGeometry(1,1,8);
const temp=new T.Object3D();
function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 if(!buckets.has(g))buckets.set(g,[]);
 temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);temp.updateMatrix();
 buckets.get(g).push([temp.matrix.clone(),new T.Color(c)]);
}
const box=(...a)=>part(cube,...a),ball=(...a)=>part(sphere,...a);
const cyl=(c,x,y,z,r,h,d=r)=>part(cylinder,c,x,y,z,r,h,d);
function mesh(g,c,x,y,z,parent=scene){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.88}));
 m.position.set(x,y,z);parent.add(m);return m
}
function label(text,x,y,z,w,h,bg,fg){
 const c=document.createElement('canvas');c.width=1024;c.height=256;
 const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,256);
 g.fillStyle=fg;g.font='bold 145px sans-serif';g.textAlign='center';g.fillText(text,512,181,940);
 const m=mesh(new T.PlaneGeometry(w,h),white,x,y,z);
 m.material.map=new T.CanvasTexture(c);m.material.map.colorSpace=T.SRGBColorSpace;
}
const ripple=[];
function ring(x,z,r,width,color,opacity){
 const m=new T.Mesh(new T.RingGeometry(r,r+width,100),new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
 m.rotation.x=-pi/2;m.position.set(x,-.17,z);scene.add(m);return m;
}
for(let i=0;i<3;i++)ripple.push(ring(0,0,6.35+i*.4,.038,0xf8fffa,.72));
for(let i=0;i<190;i++){
 const x=rnd()*24-12,z=rnd()*20-10;
 if(Math.hypot(x,z)>6.4)box(0xdffffb,x,-.22,z,.08+rnd()*.42,.01,.026,0,-.25);
}
for(const [r,y,h,c] of [[6.36,-.12,.16,0x55b5b8],[6.15,.02,.24,0xf6d79b],[5.85,.23,.38,0xe5bb76],[5.71,.46,.18,0xa6cb68]])cyl(c,0,y,0,r,h);
for(let j=0;j<35;j++){
 const t=j*2*pi/35,r=5.4+rnd()*.46,x=r*Math.cos(t),z=r*Math.sin(t);
 if(z>3&&x>0)continue;
 ball(j%2?0xd7b37b:0xe9c58e,x,.12,z,.41+rnd()*.35,.23+rnd()*.33,.42);
}
const trunks=[];
function tree(x,z,h,y=.55){
 trunks.push([x,z]);
 const c=[0x28785a,0x57994c,0x81ad43,0x137963,0xe89136][Math.floor(rnd()*4.25)];
 cyl(wood,x,y+h*.32,z,.064*h,h*.64);
 if(rnd()<.48){
  for(let j=0;j<3;j++)part(cone,c,x,y+h*(.59+j*.23),z,h*(.38-j*.065),h*.64,h*(.38-j*.065));
 }else{
  ball(c,x,y+h*.76,z,.44*h,.58*h,.45*h,0,rnd()*3);
  ball(c,x-.25*h,y+h*.65,z,.25*h,.36*h,.29*h);
 }
}
for(let i=0;i<54;i++){
 const a=rnd()*pi*2,r=4.5+rnd()*.85,x=r*Math.cos(a),z=r*Math.sin(a);
 if(z>3.7||x>2.1&&z>-.8||x< -2&&z>0||x>2.8&&z< -1.4)continue;
 tree(x,z,.6+rnd()*1.36);
}
for(const [x,z,h] of [[-4.6,.65,1.1],[-1.75,1.56,.8],[-4.2,2.95,.77],[-2.45,4.32,.94],[2.63,-.75,1.35],[4.73,.53,.84],[.6,4.55,.76],[-2.45,-1,1.45]])tree(x,z,h);
for(let i=0;i<85;i++){
 const x=rnd()*10-5,z=rnd()*8-4;
 if(x*x+z*z>26||Math.abs(x)<1||Math.abs(z-1.65)<.5)continue;
 ball(0x679d43,x,.67,z,.2,.2,.18);
 if(i%3)ball(i%2?white:gold,x,.86,z,.081,.091,.081);
}
cyl(0xffdea0,0,.56,1.8,1.08,.035);
box(0xffdea0,0,.57,2.58,.96,.038,5);
box(0xffdea0,0,.576,1.91,6.5,.04,.76);
for(let i=0;i<6;i++)box(cream,0,.61,2.7+i*.46,.68,.035,.31);
// Hillside studio with a dimensional browser window and a cursor.
cyl(0xcd9860,0,.83,-1.52,2.78,.57);
cyl(0xc5d77e,0,1.15,-1.52,2.8,.13);
for(let i=0;i<5;i++)box(cream,0,.62+i*.134,1.27-i*.23,1.9,.18,.31);
box(wood,0,1.31,-1.33,4.48,.2,2.95);
box(cream,0,2.24,-1.42,4.04,1.72,2.45);
for(let i=-3;i<=3;i++){
 box(teal,i*.53,2.14,-.174,.48,1.46,.09);
 box(glass,i*.53,2.28,-.115,.414,1.01,.04);
 box(0x90d1ce,i*.53,2.53,-.08,.4,.32,.02);
}
for(let x of [-2.04,2.04])for(let i=0;i<4;i++)box(teal,x,2.23,-.57-i*.55,.05,1.13,.37);
box(teal,0,3.08,-1.39,4.58,.18,2.94);
box(gold,0,3.19,-1.39,4.55,.055,2.9);
for(let x of [-1.78,1.78])box(wood,x,2.2,.01,.12,1.74,.12);
label('WEB STUDIO',0,2.92,.097,2.21,.4,'#124850','#fff4d0');
box(teal,0,4.25,-1.23,3.88,2.39,.28);
box(white,0,4.25,-1.075,3.72,2.23,.045);
box(0xd9e5dd,0,5.18,-1.025,3.68,.34,.03);
for(let i=0;i<3;i++)ball([red,gold,teal][i],-1.6+i*.215,5.18,-.99,.073,.073,.07);
for(let i=0;i<3;i++)box(teal,-.99-i*.08,4.53-i*.25,-1.01,1.27-i*.16,i?.09:.17,.045);
box(red,-1.21,3.63,-1,.8,.26,.07);
box(0x95d5d8,.88,4.1,-1,1.61,1.48,.075);
part(cylinder,gold,1.24,4.48,-.92,.265,.09,.265,pi/2);
function triangle(x,y,z,w,h,c){
 const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath();
 mesh(new T.ExtrudeGeometry(shape,{depth:.05,bevelEnabled:false}),c,x,y,z);
}
triangle(.64,3.38,-.91,1.23,1.05,0x368070);triangle(1.28,3.38,-.84,1.12,.7,0x72a950);
const pointer=new T.Shape();[[0,0],[.23,-1.45],[.55,-1.12],[.93,-1.67],[1.24,-1.46],[.87,-.91],[1.38,-.87]].forEach(([x,y],i)=>i?pointer.lineTo(x,y):pointer.moveTo(x,y));pointer.closePath();
const cursor=mesh(new T.ExtrudeGeometry(pointer,{depth:.16,bevelSize:.026,bevelThickness:.025,bevelSegments:2}),red,1.18,4.14,-.34);
cursor.scale.setScalar(.84);
// The library's roof is an open book.
const bx=-3.12,bz=1.34;
box(wood,bx,.69,bz,2.58,.23,1.95);
box(cream,bx,1.32,bz,2.3,1.19,1.66);
for(let i=-2;i<=2;i++){
 box(teal,bx+i*.41,1.24,bz+.85,.34,.87,.05);
 for(let n=0;n<3;n++)box([red,gold,0x96c8ae][n],bx+i*.41+(n-1)*.095,1.24,bz+.9,.066,.53+rnd()*.2,.07);
}
for(let side of [-1,1]){
 for(let j=0;j<4;j++)box(j===0?red:cream,bx+side*.695,2.02+j*.085,bz,1.48,.076,2.1,0,0,side*(.18+j*.045));
 for(let i=0;i<5;i++)box(0xb69e73,bx+side*.72,2.333,bz-.63+i*.29,.93,.016,.034,0,0,side*.315);
}
box(red,bx,2.22,bz+.62,.12,.09,1.42);
label('BOOKS',bx,1.79,bz+.93,1.27,.28,'#ae3927','#fff4d0');
// Lighthouse, workshop cranes and timber landing.
const lx=3.53,lz=-1.92;
cyl(0x777b69,lx,.7,lz,.94,.33);
for(let j=0;j<5;j++){
 const r=.65-j*.052;
 mesh(new T.CylinderGeometry(r-.052,r,.51,16),j%2?red:white,lx,1.1+j*.5,lz);
}
cyl(teal,lx,3.4,lz,.69,.14);cyl(gold,lx,3.75,lz,.4,.59);
for(let i=0;i<6;i++)cyl(teal,lx+Math.sin(i*pi/3)*.41,3.75,lz+Math.cos(i*pi/3)*.41,.032,.62);
part(cone,red,lx,4.27,lz,.69,.55,.69);cyl(teal,lx,4.65,lz,.045,.45);
box(red,lx+.3,4.79,lz,.55,.27,.045);
for(let i=0;i<14;i++)box(i%2?0xc28145:0xd59953,3.35,.56,2+i*.335,1.76,.15,.314);
for(let x of [2.57,4.13])for(let z of [2.3,3.92,5.8])cyl(wood,x,.29,z,.103,1.1);
for(let j=0;j<3;j++){
 const x=2.57+j*.83;
 box([red,teal,gold][j],x,1.16,1.44,.77,1.16,1.58);
 for(let i=-2;i<=2;i++)box(cream,x+i*.125,1.12,2.24,.035,.81,.032);
}
box(teal,3.4,1.84,1.44,2.65,.21,1.9);
label('3D',3.42,1.85,2.43,.9,.42,'#114650','#fff6c3');
const boat=new T.Group();scene.add(boat);boat.position.set(1.45,0,6.1);boat.rotation.y=-.38;
function hull(c,x,y,z,w,h,d){const m=mesh(cube,c,x,y,z,boat);m.scale.set(w,h,d)}
hull(red,0,.01,0,1.65,.29,.68);hull(cream,0,.2,0,1.88,.12,.73);hull(wood,0,.92,0,.05,1.57,.05);
for(let side of [-1,1]){
 const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(side*.75,0);shape.lineTo(0,side===1?1.21:.87);shape.closePath();
 mesh(new T.ExtrudeGeometry(shape,{depth:.04,bevelEnabled:false}),side===1?white:gold,side*.07,.38,0,boat);
}
ring(1.45,6.1,1.18,.04,white,.82);
let walls;const solids=[],probe=new T.Raycaster(),toEye=new T.Vector3(),below=new T.Vector3();let reach=5;
for(const [g,items] of buckets){
 const group=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.9,flatShading:true}),items.length);
 items.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,c)});
 group.castShadow=group.receiveShadow=true;scene.add(group);
 if(g===cube||g===cylinder)solids.push(group);
}
// Lanterns and reflected light sit in the same world as the buildings.
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
const pen=glowCanvas.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64);
for(const [at,a] of [[0,1],[.08,.85],[.24,.38],[.55,.095],[1,0]])gradient.addColorStop(at,'rgba(255,255,255,'+a+')');
pen.fillStyle=gradient;pen.fillRect(0,0,128,128);
const glowTex=new T.CanvasTexture(glowCanvas),lights=new T.Group();scene.add(lights);
function halo(x,y,z,r,c=0xffae45){
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,color:c,depthWrite:false,transparent:true}));
 glow.position.set(x,y,z);glow.scale.set(r,r,1);lights.add(glow);return glow;
}
const lampMat=new T.MeshBasicMaterial({color:0xffdf88});
function lit(x,y,z,w,h,d){
 const pane=new T.Mesh(cube,lampMat);pane.position.set(x,y,z);pane.scale.set(w,h,d);lights.add(pane);
}
for(let i=-3;i<=3;i++){
 lit(i*.53,2.26,-.055,.379,.78,.026);
 if(i%2===0)halo(i*.53,2.36,.02,1.48);
}
for(let i=0;i<4;i++)lit(2.08,2.22,-.57-i*.55,.02,1,.3);
for(let i=-2;i<=2;i++)lit(bx+i*.41,1.27,bz+.887,.3,.77,.018);
for(let x of [2.57,4.13])for(let z of [2.3,3.92,5.8]){
 lit(x,.85,z,.14,.18,.14);halo(x,.93,z,.94);
}
for(let [x,z] of [[-1.09,1.48],[1.09,1.48],[-.75,3.42],[.74,3.42],[-2.23,2.5],[-3.94,2.5],[2.2,2.6]]){
 const pole=mesh(cylinder,teal,x,.93,z);pole.scale.set(.046,.72,.046);
 lit(x,1.38,z,.19,.29,.19);halo(x,1.43,z,1.18);
 const cap=mesh(cone,red,x,1.61,z);cap.scale.set(.22,.16,.22);
}
const beacon=halo(lx,3.78,lz+.39,2.8,0xffd789);
lit(lx,3.75,lz,.62,.5,.61);
const beam=new T.Mesh(new T.CylinderGeometry(.98,.05,5.35,32,1,true),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:'varying float k;void main(){k=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float k;void main(){gl_FragColor=vec4(1.,.75,.36,.18*pow(1.-k,1.5));}'
}));
const swivel=new T.Group();lights.add(swivel);swivel.position.set(lx,3.76,lz);swivel.add(beam);
beam.rotation.z=-1.68;beam.position.set(2.66,-.28,0);
const shine=[];
for(let i=0;i<37;i++){
 const s=halo((rnd()-.5)*13,rnd()*3.3+.63,(rnd()-.42)*10,.07+rnd()*.14,0xffec94);
 shine.push(s);
}
const birds=[];
for(let i=0;i<4;i++){
 const bird=new T.Group();scene.add(bird);
 for(const k of [-1,1]){
  const wing=mesh(new T.SphereGeometry(1,8,6),white,.15*k,0,0,bird);
  wing.scale.set(.18,.026,.062);wing.rotation.z=.38*k;
 }
 birds.push(bird);
}
const hours=[...document.querySelectorAll('.hours button')];
const palettes=[
 [0xfff9ed,0xbde2e9,1.86,0xfff0d2,2.38,'day'],
 [0xffe4cf,0xadb2e9,1.32,0xffb365,2.28,'sunset'],
 [0xadc8ff,0x7876b5,.98,0x86bcff,1.32,'night']
];
function setLight(i){
 const [a,b,ambient,c,key,name]=palettes[i];
 q('.island').dataset.light=name;
 document.documentElement.dataset.isleLight=name;
 sky.color.setHex(a);sky.groundColor.setHex(b);sky.intensity=ambient;
 sun.color.setHex(c);sun.intensity=key;lights.visible=i!==0;
 glowTex.needsUpdate=true;
 hours.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 for(const m of ripple)m.material.color.setHex([0xf8fffa,0xffdfae,0x6ec9e0][i]);
 const u=dome.material.uniforms,set=(k,v)=>u[k].value.setHex(v);
 [[0x5fa9d8,0xcdeef0,0x8fd0d4,0xfff3cf],[0x5a70b4,0xffc79a,0xf0a38a,0xffb066],[0x0b1636,0x223a6b,0x12274a,0x3a5a9a]][i].forEach((v,j)=>set(['top','mid','low','glow'][j],v));
 u.sunDir.value.set(...[[-.4,.62,.45],[-.62,.12,.55],[.4,.5,-.7]][i]).normalize();
 scene.fog=new T.Fog([0xcdeef0,0xffc79a,0x223a6b][i],22,112);
 waterMat.uniforms.deep.value.setHex([0x1b7f8c,0x2f5f86,0x0d2c47][i]);waterMat.uniforms.near.value.setHex([0x67c3c3,0x8db8bf,0x1f566d][i]);waterMat.uniforms.sheen.value.setHex([0xfff2d4,0xffc98f,0xb8d4ff][i]);
 stars.visible=moon.visible=i===2;cloudMat.color.setHex([0xffffff,0xffd9c0,0x55648f][i]);far.color.setHex([0x6f9f93,0x8a7d8f,0x263f55][i]);farDark.color.setHex([0x4f7f7c,0x6d5f78,0x1c3046][i]);
 if(!document.documentElement.classList.contains('walking'))scene.fog=null;
 try{sessionStorage.setItem('island-light',String(i))}catch{}
}
let initial=1;
try{const saved=sessionStorage.getItem('island-light');if(['0','1','2'].includes(saved))initial=Number(saved)}catch{}
setLight(initial);
hours.forEach((b,i)=>b.onclick=()=>{setLight(i);update()});
// The original 24-year-old traveler from きょうは図鑑. Adjacent voxels are combined by color and joint.
const traveler=new T.Group(),limbs=[];
scene.add(traveler);
for(const [x,y] of [[0,0],[-1.5,5],[1.5,5],[-4.5,11],[4.5,11]]){
 const pivot=new T.Group();pivot.position.set(x,y,0);limbs.push(pivot);traveler.add(pivot);
}
const pieces=[[-6.0,7.0,4.0,3,4,3,"#d98b4f",3],[-6.0,9.5,4.0,1,1,1,"#1d2a33",3],[-4.5,5.5,0.0,2,1,3,"#f6c9a0",3],[-4.5,9.0,0.0,2,6,3,"#27406b",3],[-5.0,19.0,-1.0,1,6,5,"#4a2c1c",0],[0.0,13.5,0.5,9,1,8,"#f6c9a0",0],[0.0,17.5,-4.0,9,7,1,"#4a2c1c",0],[0.0,17.5,0.0,9,7,7,"#f6c9a0",0],[-4.0,14.5,4.0,1,1,1,"#f19a86",0],[-3.5,18.0,4.0,2,6,1,"#f6c9a0",0],[-2.5,20.0,5.0,4,2,1,"#4a2c1c",0],[0.5,21.5,-1.0,10,1,5,"#4a2c1c",0],[0.0,21.5,3.0,9,1,3,"#4a2c1c",0],[0.0,8.5,-0.5,7,7,4,"#27406b",0],[-3.0,8.5,2.0,1,7,1,"#27406b",0],[0.0,12.0,3.0,7,2,1,"#e23b32",0],[0.0,12.5,0.0,7,1,5,"#e23b32",0],[-2.0,14.5,4.0,3,1,1,"#f6c9a0",0],[0.0,22.5,0.5,7,1,6,"#4a2c1c",0],[-1.5,0.5,0.5,2,1,4,"#1d2a33",1],[-1.5,3.0,0.0,2,4,3,"#3c5468",1],[-2.0,8.5,2.0,1,7,1,"#b97f14",0],[0.0,8.5,-4.0,5,5,3,"#f0b429",0],[0.0,11.5,-4.0,5,1,3,"#b97f14",0],[-2.0,16.0,4.0,1,2,1,"#1d2a33",0],[1.0,19.0,4.0,7,4,1,"#f6c9a0",0],[0.0,8.5,2.0,3,7,1,"#27406b",0],[0.0,16.0,4.0,3,2,1,"#f6c9a0",0],[0.0,14.5,4.0,1,1,1,"#dda67c",0],[2.0,20.5,5.0,5,1,1,"#4a2c1c",0],[0.0,24.0,1.0,1,2,1,"#4a2c1c",0],[1.5,0.5,0.5,2,1,4,"#1d2a33",2],[1.5,3.0,0.0,2,4,3,"#3c5468",2],[2.0,14.5,4.0,3,1,1,"#f6c9a0",0],[1.5,24.5,1.0,2,1,1,"#4a2c1c",0],[2.0,8.5,2.0,1,7,1,"#b97f14",0],[2.5,8.5,3.0,2,1,1,"#b32824",0],[2.5,10.0,3.0,2,2,1,"#e23b32",0],[2.0,16.0,4.0,1,2,1,"#1d2a33",0],[3.0,8.5,2.0,1,7,1,"#27406b",0],[3.5,16.0,4.0,2,2,1,"#f6c9a0",0],[3.5,19.5,5.0,2,1,1,"#4a2c1c",0],[4.5,5.5,0.0,2,1,3,"#f6c9a0",4],[4.5,9.0,0.0,2,6,3,"#27406b",4],[4.0,14.5,4.0,1,1,1,"#f19a86",0],[5.0,18.5,-1.0,1,5,5,"#4a2c1c",0]];
const travelerPaint=new Map();
for(const [x,y,z,w,h,d,color,j] of pieces){
 if(!travelerPaint.has(color))travelerPaint.set(color,new T.MeshStandardMaterial({color,roughness:.87,emissive:color,emissiveIntensity:.19}));
 const part=new T.Mesh(cube,travelerPaint.get(color));
 part.position.set(x,y,z).sub(limbs[j].position);part.scale.set(w,h,d);limbs[j].add(part);
}
traveler.scale.setScalar(.065);
const shade=new T.Mesh(new T.CircleGeometry(.4,30),new T.MeshBasicMaterial({color:0x432d21,transparent:true,opacity:.22,depthWrite:false}));
shade.rotation.x=-Math.PI/2;scene.add(shade);
window.makeIslandGuest=()=>{
 const guest=traveler.clone();
 guest.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone()}});
 return guest;
};
function stroll(){
 const phase=(t+3)%16;
 const moving=phase<4||phase>9&&phase<13;
 const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
 const distance=ease(phase/4)-ease((phase-9)/4);
 const swing=moving?Math.sin(phase*Math.PI*3)*.48:0;
 const wave=phase>4&&phase<8?ease((phase-4)*2)-ease((phase-7.5)*2):0;
 traveler.position.set(-.09,.64+.105*Math.abs(swing),1.94+2.27*distance);
 traveler.rotation.y=.17+.23*distance+Math.PI*(ease((phase-8)/1)+ease((phase-13)/1));
 limbs[1].rotation.x=swing;limbs[2].rotation.x=-swing;
 limbs[3].rotation.x=-swing;limbs[4].rotation.x=swing;
 limbs[4].rotation.z=wave*(2.12+.24*Math.sin(phase*7));
 shade.position.set(traveler.position.x,.642,traveler.position.z);
}
function weather(){
 if(!walking)stroll();
 swivel.rotation.y=.38+Math.sin(t*.45)*.85;
 beacon.material.opacity=.82+.17*Math.sin(3*t);
 shine.forEach((s,i)=>{s.material.opacity=.55+.45*Math.sin(t*1.7+i*4)});
 birds.forEach((bird,i)=>{
  const a=t*.17+i*.235;
  bird.position.set(-3.1+2.45*Math.sin(a),4.58+.28*Math.sin(a*3)+i*.16,-2.3+1.55*Math.cos(a));
  bird.rotation.y=a;bird.rotation.z=.16*Math.sin(a*2);
  bird.children.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.27+.36*Math.sin(t*3+i)));
 });
}
const destinations=[
 [0,3,-1,'website.html','ホームページ制作を見る',5.7],
 [bx,1.8,bz,'zukan.html','図鑑を試し読み',2.65],
 [3.33,1.3,1.85,'index.html#shop','3D素材を見る',2.27]
];
const focus=new T.Vector3(0,1.02,0),target=focus.clone();
let yaw=.34,angle=yaw,zoom=1,scale=1,choice=-1,paused=reduce.matches,inside=true,last=0,t=0,w,h;
// Draw only the hidden portion of the traveler as a silhouette behind scenery.
const outline=traveler.clone();
const through=new T.MeshBasicMaterial({color:0xffed97,depthFunc:T.GreaterDepth,depthWrite:false});
outline.traverse(o=>{if(o.isMesh){o.material=through;o.renderOrder=4}});
traveler.traverse(o=>{o.renderOrder=5});
outline.visible=false;scene.add(outline);
const startWalk=q('.walk-start'),hud=q('.walk-hud'),stick=q('.stick'),knob=stick.querySelector('i');
const enter=q('.enter-door'),hint=q('.walk-near'),keys=new Set();
stick.hidden=true;
const roam=window.Roam(canvas,{yaw:0,pitch:.36,dist:4.4,min:1.6,max:9,low:.02,high:1.25,onInput:()=>{if(route.length)stopGuide();update()},
 onTap:e=>{if(choice>=0)return;const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},eye);
  const hit=ray.intersectObjects(scene.children.filter(o=>o!==vista&&o!==lights),true)[0];if(!hit)return;
  const {x,z}=hit.point;const i=doors.findIndex(([a,c])=>Math.hypot(x-a,z-c)<1.9);if(i>=0)guideTo(i)}});
const doors=[[0,1.01,'Web工房'],[bx,2.68,'図書館'],[3.34,2.77,'3Dの港']];
const labels=doors.map(([, ,title],i)=>{
 const el=document.createElement('button');el.className='walk-sign';el.textContent=title;
 el.setAttribute('aria-label',title+'まで歩く');
 el.onclick=()=>guideTo(i);
 hud.append(el);return el;
});
const position={x:0,z:3.46},axis={x:0,z:0},eyeAt=new T.Vector3(0,1.7,3.46),look=eyeAt.clone();
let heavy=0,walking=false,near=-2,stride=0,stickId=null,face=Math.PI;
let route=[],destination=-1;
function stopGuide(){
 route=[];destination=-1;
 labels.forEach(el=>el.classList.remove('heading'));
 hint.textContent='看板を選んで入口へ';
}
// Search from the current position so a route can start anywhere, including the pier.
function guideTo(i){
 if(choice>=0||!walking)return;
 if(i===near){enterRoom();return}
 release();
 const [a,b,title]=doors[i],grid=.16,queue=[{u:0,v:0,...position}],seen=new Set(['0,0']);
 for(let j=0;j<queue.length;j++){
  const node=queue[j];
  if(Math.hypot(node.x-a,node.z-b)<.68){
   for(let n=node;n.parent;n=n.parent)route.push(n);
   destination=i;labels[i].classList.add('heading');
   hint.textContent=title+'へ移動中';
   canvas.focus({preventScroll:true});update();return;
  }
  for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
   const u=node.u+du,v=node.v+dv,id=u+','+v;
   if(seen.has(id))continue;
   const x=position.x+grid*u,z=position.z+grid*v;
   if(!walkable(x,z)||!walkable(x,node.z)||!walkable(node.x,z))continue;
   seen.add(id);queue.push({u,v,x,z,parent:node});
  }
 }
 hint.textContent='少し動いてもう一度';
}
function release(){
 stopGuide();
 keys.clear();axis.x=axis.z=0;stickId=null;knob.style.transform='';roam.stop();if(walking)update();
}
function toggleWalk(on){
 walking=on;release();near=-2;roam.enable(on);vista.visible=on;
 document.documentElement.classList.toggle('walking',on);setLight(hours.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
 outline.visible=on;traveler.visible=true;
 for(const el of document.querySelectorAll('#main > :not(.island),.studio-head,.legalwrap,body > footer'))el.inert=on;
 document.documentElement.classList.toggle('walking',on);hud.hidden=!on;
 choice=-1;places.hidden=controls.hidden=on;
 if(on){
  position.x=0;position.z=3.46;face=Math.PI;
  yaw=angle=0;const tall=canvas.clientHeight>canvas.clientWidth;roam.state.yaw=0;roam.state.pitch=tall?.46:.3;roam.state.dist=tall?5.8:4.6;
  guide.hidden=true;
  canvas.focus({preventScroll:true});
 }else{
  yaw=.34;zoom=1;target.set(0,1.02,0);stroll();
  startWalk.focus({preventScroll:true});
 }
 resize();update();
}
startWalk.hidden=false;startWalk.onclick=()=>toggleWalk(true);
q('.walk-exit').onclick=()=>toggleWalk(false);
function enterRoom(){
 if(near<0||choice>=0)return;
 release();choose(near);hud.hidden=true;
}
enter.onclick=enterRoom;
const keymap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
function keyName(e){return keymap[e.key.length===1?e.key.toLowerCase():e.key]}
document.addEventListener('keydown',e=>{
 if(document.documentElement.classList.contains('in-tour')||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=keyName(e);
 if(!walking){
  if(e.target===canvas&&key&&e.key.length===1)toggleWalk(true);else return;
 }
 if(e.key==='Escape'){
  e.preventDefault();e.stopPropagation();
  if(choice>=0){choose(-1);hud.hidden=false;return}
  toggleWalk(false);return;
 }
 if(choice>=0)return;
 if(roam.key(e,true)){e.stopPropagation();if(route.length)stopGuide();update()}
 if((e.key==='Enter'||e.key===' ')&&!e.repeat&&!e.target.closest('button')){
  e.preventDefault();enterRoom();
 }
},true);
window.addEventListener('keyup',e=>{roam.key(e,false);if(keys.delete(keyName(e)))update()});
window.addEventListener('blur',release);
window.addEventListener('pagehide',release);
document.addEventListener('visibilitychange',release);
function steer(e){
 const rect=stick.getBoundingClientRect(),radius=(rect.width-knob.offsetWidth)/2-4;
 const dx=e.clientX-rect.left-rect.width/2,dz=e.clientY-rect.top-rect.height/2;
 const dist=Math.max(radius,Math.hypot(dx,dz));
 axis.x=dx/dist;axis.z=dz/dist;
 knob.style.transform='translate('+axis.x*radius+'px,'+axis.z*radius+'px)';
 update();
}
stick.onpointerdown=e=>{
 if(stickId!==null)return;
 stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e);
};
stick.onpointermove=e=>{if(stickId===e.pointerId)steer(e)};
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(stickId===e.pointerId)release()};
stick.oncontextmenu=e=>e.preventDefault();
function walkable(x,z){
 if(Math.hypot(x,z)>5.48&&!(x>2.81&&x<3.91&&z>2.45&&z<6.2))return false;
 if(Math.abs(x)<2.32&&z<.44&&z>-2.99)return false;
 if(Math.abs(x-bx)<1.47&&Math.abs(z-bz)<1.19)return false;
 if(x>1.86&&x<4.95&&z>.28&&z<2.51)return false;
 if(Math.hypot(x-lx,z-lz)<.99)return false;
 if(trunks.some(([tx,tz])=>(x-tx)**2+(z-tz)**2<.119))return false;
 return true;
}
function walk(delta){
 const go=roam.input(delta/1000);
 let dx=go.x,dz=go.z;
 if(route.length&&go.m)stopGuide();
 const next=route.at(-1);
 if(next){dx=next.x-position.x;dz=next.z-position.z}
 const magnitude=Math.hypot(dx,dz);
 const beforeX=position.x,beforeZ=position.z;
 if((next||magnitude>.1)&&choice<0){
  const want=Math.atan2(dx,dz);face+=Math.atan2(Math.sin(want-face),Math.cos(want-face))*Math.min(1,delta/90);
  const step=next?Math.min(1,delta*.0035/magnitude):delta*.0029/Math.max(1,magnitude);
  const x=position.x+step*dx,z=position.z+step*dz;
  if(next&&step===1){
   position.x=next.x;position.z=next.z;route.pop();
   if(!route.length)stopGuide();
  }else{
  if(walkable(x,position.z))position.x=x;
  if(walkable(position.x,z))position.z=z;
  }
 }
 const {x,z}=position,dist=Math.hypot(x-beforeX,z-beforeZ);
 stride+=dist*5.5;
 const swing=dist&&!reduce.matches?Math.sin(stride)*.57:0;
 const ground=Math.hypot(x,z+1.52)<2.8?Math.min(1.25,.65+Math.max(0,1.48-z)*.65):.645;
 traveler.position.set(x,ground+Math.abs(swing)*.1,z);
 traveler.rotation.y=face;
 limbs[1].rotation.x=limbs[4].rotation.x=swing;
 limbs[2].rotation.x=limbs[3].rotation.x=-swing;limbs[4].rotation.z=0;
 outline.position.copy(traveler.position);outline.rotation.copy(traveler.rotation);
 limbs.forEach((joint,i)=>outline.children[i].rotation.copy(joint.rotation));
 shade.position.set(x,ground-.003,z);
 if(choice>=0)return;
 eyeAt.set(x,ground+1.05,z);
 const door=doors.findIndex(([a,b])=>Math.hypot(x-a,z-b)<1.24);
 if(destination>=0&&door>=0&&door!==destination){near=-2;enter.hidden=true;hint.hidden=false;return}
 if(door!==near){
  near=door;enter.hidden=near<0;hint.hidden=near>=0;
  if(near>=0)enter.textContent=doors[near][2]+'に入る　→';
  labels.forEach((el,i)=>{
   el.classList.toggle('near',i===near);
   el.setAttribute('aria-label',doors[i][2]+(i===near?'に入る':'まで歩く'));
  });
 }
}
function signposts(){
 if(!walking||hud.hidden)return;
 doors.forEach(([x,z],i)=>{
  const p=new T.Vector3(x,i===0?2.96:1.85,z-.68).project(eye);
  const el=labels[i];el.hidden=p.z>1;el.style.left=Math.max(46,Math.min(w-46,(p.x+1)*w/2))+'px';
  el.style.top=Math.max(105,Math.min(h-145,(1-p.y)*h/2))+'px';
 });
}

function render(){
 const size=Math.max(6.52,7.62*h/w)/scale;
 camera.left=-size*w/h;camera.right=-camera.left;const shift=choice<0?Math.max(0,1.2*(h/w-.7)):0;
 camera.top=size-shift;camera.bottom=-size-shift;
 camera.position.set(Math.sin(angle)*21,walking?22:13.4,Math.cos(angle)*21).add(focus);
 camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(!places.hidden)for(const [i,p] of pins.entries()){
  const [x,,z,,,y]=destinations[i],v=new T.Vector3(x,y,z).project(camera);
  p.style.left=Math.max(p.offsetWidth/2+2,Math.min(w-p.offsetWidth/2-2,(v.x+1)*w/2))+'px';
  p.style.top=Math.max(48,(1-v.y)*h/2-11)+'px';
 }
 if(walking){
  eye.aspect=w/h;eye.fov=w<h?74:56;eye.updateProjectionMatrix();
  look.lerp(eyeAt,.22);
  // 地面や建物の屋根より下にカメラが潜らないよう、距離と高さをおさえる
  roam.place(eye,look.x,look.y,look.z);
  if(eye.position.y<.35)eye.position.y=.35;
  const rr=Math.hypot(eye.position.x,eye.position.z);if(rr>14){eye.position.x*=14/rr;eye.position.z*=14/rr}
  // 壁だけでなく、足もとをふさぐ屋根もさけて寄る（中心と、少し下の2本で確かめる）
  walls??=solids.concat(scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&(o===cursor||o.geometry.type==='CylinderGeometry'&&o.geometry!==cylinder&&o.material.isMeshStandardMaterial)));
  toEye.subVectors(eye.position,look);const full=toEye.length();let room=full;
  for(const [drop,least] of [[0,.45],[Math.min(1.5,full*.28),1.7]]){
   probe.set(look,below.set(toEye.x,toEye.y-drop,toEye.z).normalize());probe.far=full;
   const wall=probe.intersectObjects(walls,false)[0];
   if(wall)room=Math.min(room,Math.max(least,wall.distance-.22));
  }
  reach=room<reach?reach+(room-reach)*.45:reach+(room-reach)*.12;reach=Math.min(reach,full);
  eye.position.copy(look).addScaledVector(toEye.normalize(),reach);
  traveler.visible=outline.visible=reach>1.2;
  eye.lookAt(look);eye.updateMatrixWorld();
  waterMat.uniforms.time.value=t;clouds.rotation.y=t*.004;
  signposts();renderer.render(scene,eye);return;
 }
 signposts();renderer.render(scene,camera);
}
function frame(now){
 if(document.documentElement.classList.contains("in-tour")||!inside||document.hidden||canvas.hidden)return;
 const delta=Math.min(65,now-last);
 if(delta<(walking?(roam.busy()||route.length?15:32):Math.abs(zoom-scale)>.002||Math.abs(angle-yaw)>.002?32:50)){raf=requestAnimationFrame(frame);return}
 last=now;
 if(walking){
  walk(delta);
  // 重い端末では、歩いている間だけ細かさを下げて滑らかさを優先する
  if(roam.busy()&&renderer.getPixelRatio()>1){heavy=Math.max(0,heavy+(delta>38?1:-1));if(heavy>40){renderer.setPixelRatio(1);renderer.setSize(w,h,false)}}
 }
 const k=reduce.matches||paused?1:1-Math.exp(-delta/195);
 angle+=(yaw-angle)*k;scale+=(zoom-scale)*k;focus.lerp(target,k);
 if(!paused){
  t+=delta*.001;weather();
  boat.position.y=.025+.07*Math.sin(t*1.7);boat.rotation.z=.075*Math.sin(t*1.5);
  cursor.position.y=4.22+.13*Math.sin(2*t);cursor.position.x=1.18+.12*Math.cos(2*t);
  ripple.forEach((m,i)=>{const a=(t*.23+i/3)%1;m.scale.setScalar((6.29+a*1.52)/(6.35+i*.4));m.material.opacity=.75*(1-a)});
 }
 render();if(!paused||walking)raf=requestAnimationFrame(frame);
}
function update(){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,false);render();update();
}
function choose(i){
 choice=i;const d=destinations[i];
 if(d){
  target.set(d[0],d[1],d[2]);zoom=i===0?1.71:1.97;yaw=i===1?-.29:.28;
  guide.lastElementChild.href=d[3];guide.lastElementChild.textContent=d[4]+' ↘';
 }else{target.set(0,1.02,0);zoom=1;yaw=.34}
 places.hidden=controls.hidden=!!d;guide.hidden=true;update();
 if(d)document.dispatchEvent(new CustomEvent('island-in',{detail:i}));
 else document.dispatchEvent(new Event('island-cancel'));
}
pins.forEach((p,i)=>p.onclick=()=>{choose(i)});
function reset(){const old=choice;choose(-1);pins[old]?.focus({preventScroll:true})}
document.addEventListener('island-out',()=>{
 choose(-1);
 if(!walking)return;
 if(location.hash&&location.hash!=='#top'){toggleWalk(false);return}
 release();hud.hidden=false;canvas.focus({preventScroll:true});
 // 建物を出たら、広い側から建物と主人公を見る向きで始める
 const i=near;if(i>=0){const [cx,cz]=[[0,-1.4],[bx,bz],[3.35,1.4]][i];face=roam.state.yaw=Math.atan2(position.x-cx,position.z-cz);roam.state.pitch=.34}
 update();
});
q('#west').onclick=()=>{yaw-=.37;update()};q('#east').onclick=()=>{yaw+=.37;update()};
function playback(){
 q('#tide').textContent=paused?'▶':'Ⅱ';q('#tide').setAttribute('aria-label',paused?'動きを再生':'動きを止める');update();
}
q('#tide').onclick=()=>{paused=!paused;playback()};
reduce.addEventListener('change',()=>{paused=reduce.matches;playback()});
stage.addEventListener('keydown',e=>{
 if(walking)return;
 if(e.key==='Escape'&&choice!==-1)reset();
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowRight'?.26:-.26;update()}
});
let drag;
canvas.onpointerdown=e=>{if(walking)return;drag={x:e.clientX,y:e.clientY,angle:yaw};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag&&canvas.hasPointerCapture(e.pointerId)){yaw=drag.angle+(e.clientX-drag.x)*.008;update()}};
canvas.onpointerup=e=>{
 if(drag&&choice===-1&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8){
  const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera({x:2*(e.clientX-rect.left)/w-1,y:1-2*(e.clientY-rect.top)/h},camera);
  const hit=ray.intersectObjects(scene.children,true)[0];
  if(hit&&!walking){
   const {x,z}=hit.point;
   if(hit.object.parent?.parent===traveler||x<-1.8&&z>0)choose(1);else if(x>2.05)choose(2);else if(Math.abs(x)<2.4&&z<1.5)choose(0);
  }
 }drag=null;
};
canvas.onpointercancel=()=>{drag=null};

canvas.addEventListener('webglcontextlost',fallback);
document.addEventListener('visibilitychange',update);
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;update()}).observe(canvas);
weather();controls.hidden=places.hidden=false;resize();still.hidden=true;playback();
})();
