import * as T from '../vendor/three/build/three.module.js';

export function habitat(scene,r,m,sun){
 const V=(...a)=>new T.Vector3(...a),mats={},loader=new T.TextureLoader(),blocks=[];
 let seed=563;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const tex=(base,w,h,color)=>{
 const load=s=>{const t=loader.load('./surfaces/'+base+'_'+s+'_1k.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w,h);t.anisotropy=4;return t};
 const map=load('diff');map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,color,normalMap:load('nor_gl'),roughness:.78})};
 const floor=tex(['wood_planks_grey','leafy_grass','concrete_floor_worn_001','wood_planks_grey'][m],5,9,[0x907764,0x6f8e62,0xc5b698,0x86543a][m]);
 const wall=tex('plastered_wall_04',1,2,m===3?0x583022:0xc3b397);
 const unit=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.53,1,24);
 function put(g,mat,x,y,z,w,h,d){
 const obj=new T.Mesh(g,typeof mat==='object'?mat:mats[mat]??=new T.MeshStandardMaterial({color:mat,roughness:.77}));
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.castShadow=obj.receiveShadow=true;scene.add(obj);return obj}
 const box=(...a)=>put(unit,...a),metal=0x302a26;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 sun.position.set(-10,9,3);sun.target.position.set(0,-1,-5);scene.add(sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:48});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.021;sun.shadow.mapSize.set(1536,1536);
 const sky=new T.Mesh(new T.SphereGeometry(85,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 n=normalize(v);float s=max(dot(n,normalize(vec3(-1.,.23,-.85))),0.);vec3 c=mix(vec3(.86,.48,.3),vec3(.06,.19,.37),smoothstep(.0,.66,n.y));c+=vec3(1.,.7,.38)*(pow(s,18.)*.6+pow(s,1800.)*2.);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));scene.add(sky);
 scene.fog.color.set([0x956f64,0x768892,0xa68668,0x291c1c][m]);scene.fog.density=m===3?.038:.029;
 box(floor,0,-1.67,-5,13,.14,25);
 const lamp=new T.MeshBasicMaterial({color:0xffdd99});
 for(let side of [-1,1])for(let j=0;j<9;j++){
 let x=side*6.28,z=7-j*3;
 if(m===0){
 put(rod,metal,x,-1.28,z,.26,2.38,.26);put(rod,lamp,x,-.1,z,.17,.18,.17);
 if(j<8)box(metal,x,-.53,z-1.5,.045,.06,3);
 }else if(m===1){
 const trunk=put(rod,0x453730,x+side*1.4,-.2,z,.39,4,.39);
 for(let i=0;i<4;i++)put(new T.IcosahedronGeometry(1,1),[0x314c34,0x344a32,0x4a6036,0x263b34][i],trunk.position.x+rand()*2-1,2+rand()*2,z+rand(),1.75,1.85,1.8);
 }else{
 const H=m===2?4.7+rand()*1.6:7;
 put(rod,wall,x,H/2-1.6,z,.8,H,.8);
 for(let h of [-1.48,-1.23,2.59,2.84])box(wall,x,h,z,1.02,.21,1.02);
 if(j<8){
 let arch=new T.Mesh(new T.TorusGeometry(1.5,.24,8,32,Math.PI),wall);arch.rotation.y=Math.PI/2;arch.position.set(x,2.95,z-1.5);arch.castShadow=true;scene.add(arch);
 if(m===3){
 box(wall,x+side*.5,1.4,z-1.5,.3,7,3);
 for(let q=0;q<9;q++)box(0x895232,x,1.32,z-.32-q*.29,.22,5.8,.086)
 box(metal,0.8*x,2,z,.08,5,.08);box(lamp,.8*x,.15,z,.18,1.12,.18)
 }}
 }
 }
 if(m===3){
 for(let z of [-14,-6,2]){
 const light=new T.PointLight(0xffbc72,52,12,1.6);light.position.set(0,3,z);scene.add(light)
 const band=new T.Mesh(new T.TorusGeometry(1.55,.036,8,60),lamp);band.rotation.x=Math.PI/2;band.position.copy(light.position);scene.add(band)
 }
 box(wall,0,5.25,-5,14,.25,26);
 for(let z of [-17.6,7.65]){
 box(wall,0,1.8,z,14,7,.4);
 for(let i=-23;i<=23;i++){let h=3.6+1.8*Math.cos(i*.38);put(rod,0xb09366,i*.256,h/2-1,z+(z<0?.46:-.46),.19,h,.19)}
 }
 for(let j=0;j<9;j++)box(0x633921,0,4.7,7-j*3,13,.44,.28);
 }else{
 for(let l=0;l<3;l++){
 const shape=new T.PlaneGeometry(1,1,420,8),a=shape.attributes.position;
 for(let i=0;i<a.count;i++){
 const t=(a.getX(i)+.5)*6.2831853,k=a.getY(i)+.5;
 const R=23+l*14+8*k+3*Math.cos(t*6+l),h=1.6+l*1.8+1.7*Math.sin(5*t+l*4)+.8*Math.sin(11*t)+.4*Math.cos(28*t+l)+.28*Math.cos(72*t);
 a.setXYZ(i,R*Math.sin(t),-3+k*(h+2+rand()*.36),R*Math.cos(t))
 }
 shape.computeVertexNormals();
 const hills=new T.Mesh(shape,new T.MeshStandardMaterial({color:[0x223b3b,0x485958,0x887873][l],side:T.DoubleSide}));scene.add(hills)
 }
 if(m===1){
 const grass=new T.InstancedMesh(new T.ConeGeometry(.02,1,3),new T.MeshStandardMaterial({color:0x7b934e}),12500),o=new T.Object3D();
 for(let i=0;i<grass.count;i++){let x=(rand()-.5)*25,z=rand()*31-20;let h=(.12+rand()*.5)*Math.min(1,Math.abs(x-1.5*Math.sin(z*.6))*.32);
 o.position.set(x,-1.6+h*.41,z);o.scale.y=h;o.rotation.z=.12+rand()*.49;o.rotation.y=rand()*3;o.updateMatrix();grass.setMatrixAt(i,o.matrix)}
 grass.receiveShadow=true;scene.add(grass)}
 if(m!==0)box(floor,0,-1.84,0,85,.26,85);
 }
 let sea;
 if(!m){
 sea=new T.Mesh(new T.PlaneGeometry(130,130),new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec3 w;uniform float time;
 void main(){vec2 p=w.xz;float h=sin(p.x*3.+p.y*12.+time*2.)+.65*sin(22.*p.y+sin(p.x*5.+time)+time)+sin(p.x*6.+p.y*4.-time);
 vec3 v=normalize(cameraPosition-w),n=normalize(vec3(.06*sin(h*4.),1.,.09*h));vec3 d=reflect(-v,n);
 float f=pow(1.-max(0.,dot(n,v)),4.);
 vec3 c=mix(vec3(.014,.068,.085),vec3(.46,.32,.25),f)+vec3(1.,.56,.24)*pow(max(0.,dot(d,normalize(vec3(-1.,.09,-.85)))),125.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));
 sea.rotation.x=-Math.PI/2;sea.position.y=-2.1;scene.add(sea)
 }
 return t=>{if(sea)sea.material.uniforms.time.value=t*.001}
}
