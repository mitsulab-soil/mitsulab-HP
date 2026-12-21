import * as T from '../vendor/three/build/three.module.js';
export function soundSpace(scene,mode){
 const count=innerWidth<700?9600:18000,geo=new T.BufferGeometry(),pos=new Float32Array(count*3);
 for(let i=0;i<count;i++){pos[3*i]=(i+.5)/count;pos[3*i+1]=((i*131)%997)/997;pos[3*i+2]=i%2}
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 const uniforms={t:{value:0},bands:{value:new T.Vector3()},size:{value:1},variant:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 uniform float t,size,variant;uniform vec3 bands;varying vec3 ink;varying float opacity;
 void main(){
 float u=position.x,v=position.y,s=position.z,b=s*2.-1.,a=u*6.2831853;
 float h=fract(v*127.31),voice=mix(bands.x,bands.y,s);
 vec3 p;float gain=.4+voice;
 #if AREA==0
 float z=fract(u+t*.037)*17.;
 float crest=sin(z*3.-t*2.+v*1.5)+.44*sin(z*5.3+t);
 p=vec3(b*(.95+v*3.+crest*.32),-1.04+crest*.14+voice*.62*h,3.-z);
 gain*=.45+.55*pow(abs(crest*.69),4.);
 #elif AREA==1
 float lon=a+t*.055*b,lat=.54*sin(a*3.+s*3.14+t*.24)+.28*(v-.5);
 float radius=5.7+v*.74+voice*h;
 p=vec3(radius*cos(lon)*cos(lat),radius*sin(lat),radius*sin(lon)*cos(lat)-3.4);
 gain*=.6+.4*sin(7.*a-t);
 #elif AREA==2
 float idx=floor(u*12.),missing=step(.5,variant)*(1.-step(1.5,variant))*(1.-step(.25,min(abs(idx-3.),abs(idx-7.))));
 float phi=fract(u*12.)*6.2831853;
 p=vec3(b*(2.45+.27*cos(phi)),(v-.5)*5.4+.18*sin(phi+t)+voice*h,2.-idx*1.36+.27*sin(phi));
 gain*=(1.-missing)*(.18+pow(v,3.)+pow(1.-v,3.));
 #else
 float z=17.*u,phase=z*1.45+t*.38+s*3.14159;
 float twist=1.65+v*.36+voice*.6;
 p=vec3(cos(phase)*twist,sin(phase)*twist,2.-z);
 gain*=.45+.55*pow(abs(cos(z*4.)),8.);
 #endif
 vec4 q=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*q;
 gl_PointSize=clamp(size*(1.+h*1.6+voice*2.)/max(.8,-q.z),1.,8.);
 ink=mix(vec3(.37,.83,.82),vec3(1.,.71,.39),s);
 opacity=clamp(gain*.58,0.,.85)*smoothstep(.35,2.,-q.z);
 }`,defines:{AREA:mode},fragmentShader:`varying vec3 ink;varying float opacity;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(ink,opacity*(1.-smoothstep(.02,.25,dot(d,d))));}`});
 const points=new T.Points(geo,mat);points.frustumCulled=false;scene.add(points);
 const motion=matchMedia('(prefers-reduced-motion:reduce)'),bins=new Uint8Array(128);
 let meter;
 return {attach(ctx,bus){meter=ctx.createAnalyser();meter.fftSize=256;meter.smoothingTimeConstant=.78;bus.connect(meter)},
 update(t,playing,choice){uniforms.size.value=Math.min(innerHeight/105,9);uniforms.variant.value=choice||0;
 uniforms.t.value=motion.matches?0:t*.001;
 if(meter&&playing)meter.getByteFrequencyData(bins);else bins.fill(0);
 const avg=(i,j)=>{let sum=0;for(let k=i;k<j;k++)sum+=bins[k];return sum/(255*(j-i))};
 uniforms.bands.value.set(avg(0,6),avg(6,42),avg(42,128))}}
}
