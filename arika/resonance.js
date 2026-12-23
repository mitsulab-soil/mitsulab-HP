/* 音の糸：鳴っている音を高さで五つに分け、一本ずつの糸の明るさにして、音源から左右の耳まで流す。
   太くゆるい糸＝低い音、細くよじれた糸＝高い音。糸の一か所ごとの明るさは、そこが音源を出たときの、その高さの音の大きさ（進む速さは実際よりゆっくり）。
   音源のある側の耳へ行く糸ほど明るい（頭の影で、遠い側の耳には弱く届く） */
import * as T from 'three';
const H=160,RATE=50,BD=[60,250,700,2000,5000,12000],NB=5;   // 音量の記録（1/50 秒ごと）と、高さの分け目（Hz）
export function threads(scene,sound,sources,mobile){
 const ids=Object.keys(sources).filter(i=>sound.src.has(i)),n=ids.length,TH=NB*2,K=mobile?72:110,NV=n*TH*(K+1)*2;
 const A=new Float32Array(NV*4),B=new Float32Array(NV*2),P=new Float32Array(NV*3),ix=[];let s=7,q=0;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let id=0;id<n;id++)for(let th=0;th<TH;th++){const w=R();for(let j=0;j<=K;j++){for(const e of [-1,1]){A.set([id,j/K,th%2?1:-1,th>>1],q*4);B.set([e,w],q*2);q++}if(j<K){const b=q-2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}}
 const NR=n*NB,hist=new Uint8Array(H*NR),tL=new T.DataTexture(hist,H,NR,T.RedFormat);tL.unpackAlignment=1;tL.magFilter=tL.minFilter=T.NearestFilter;tL.wrapS=T.RepeatWrapping;tL.needsUpdate=true;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aA',new T.BufferAttribute(A,4));g.setAttribute('aB',new T.BufferAttribute(B,2));g.setIndex(ix);
 const vec=()=>ids.map(()=>new T.Vector3()),U={uS:{value:vec()},uC:{value:ids.map(i=>{const c=new T.Color(sources[i].c).convertLinearToSRGB();return new T.Vector3(c.r,c.g,c.b).lerp(new T.Vector3(1,1,1),.12)})},uK:{value:ids.map(()=>0)},uD:{value:ids.map(()=>1.4)},uL:{value:ids.map(()=>new T.Vector2(1,1))},uE:{value:[new T.Vector3(),new T.Vector3()]},uR:{value:new T.Vector3(1,0,0)},uU:{value:new T.Vector3(0,1,0)},uV:{value:.5},uT:{value:0},uNow:{value:0},tL:{value:tL},uW:{value:new T.Vector2(1,1)},uO:{value:0}};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,toneMapped:false,uniforms:U,vertexShader:`attribute vec4 aA; attribute vec2 aB; uniform vec3 uS[${n}],uC[${n}],uE[2],uR,uU; uniform vec2 uL[${n}],uW; uniform float uK[${n}],uD[${n}],uT,uNow,uO,uV; uniform sampler2D tL; varying vec4 vC; varying float vX;
 vec3 s_,f_,x_,y_; float D_;
 // 糸の通り道：左右へゆるく弧を描く芯のまわりを、高さごとの細かさでよじれる
 vec3 path(float p){ float g=mix(pow(p,1.45),p,uO), b=aA.w, e=aA.z, w=sin(3.14159*min(1.,g*1.15))*(.35+.65*g+uO*.4), bw=g*(1.-g)*D_*uV*(1.-uO), S=D_*uV*(1.-g*.90);
  float tw=2.2+b*b*.95, a=b*1.257+e*.8+aB.y*2.+tw*6.283*pow(g,.72)*(.55+.05*D_)-uT*(.30+.13*b), a2=a*1.618+b*2.1+uT*.21;
  float r=w*mix(S*(.062-.007*b),min(1.2,.045*D_)*(1.-.12*b),uO);
  return s_+f_*D_*g+uR*e*bw*(1.75+.25*sin(uT*.17+e*2.))+uU*bw*(.12*e+.30*sin(uT*.19+e*1.9+g*3.4))+x_*(cos(a)*.74+.26*cos(a2))*r+y_*(sin(a)*.74+.26*sin(a2*1.13))*r; }
 void main(){ int i=int(aA.x+.5); float k=uK[i],p=aA.y; vX=aB.x; vC=vec4(0.); gl_Position=vec4(2.,2.,2.,1.); if(k<.004) return; s_=uS[i]; vec3 e=aA.z<0.?uE[0]:uE[1]; f_=e-s_; D_=length(f_); f_/=max(D_,1e-3); x_=normalize(cross(f_,vec3(.03,1.,.02))); y_=cross(x_,f_);
  float L=texture2D(tL,vec2(fract((uNow-p*uD[i]*${RATE}.)/${H}.),(aA.x*${NB}.+aA.w+.5)/${NR}.)).r; L=mix(L,max(L,.24),uO);
  vec3 v=(viewMatrix*vec4(path(p),1.)).xyz,u=(viewMatrix*vec4(path(p+.006),1.)).xyz; float d=-v.z, dn=smoothstep(.20,1.0,d); if(v.z>-.12) v*=.12/max(.01,abs(v.z)),v.z=-.12; if(u.z>-.12) u*=.12/max(.01,abs(u.z)),u.z=-.12;
  vec4 a=projectionMatrix*vec4(v,1.),b=projectionMatrix*vec4(u,1.); vec2 t=(b.xy/b.w-a.xy/a.w)*uW; t=normalize(t+vec2(1e-5,0.)); float px=mix(3.3,1.45,aA.w/4.)*(.72+.5*L); a.xy+=vec2(-t.y,t.x)/uW*aB.x*px*2.*a.w; gl_Position=a;
  vC=vec4(uC[i],k*(aA.z<0.?uL[i].x:uL[i].y)*pow(L,1.15)*smoothstep(.012,.075,p)*smoothstep(1.,.88,p)*dn*(.62+.09*aA.w)); }`,
 fragmentShader:`varying vec4 vC; varying float vX; void main(){ if(vC.w<.004) discard; float q=vX*vX, c=exp(-q*22.), h=exp(-q*4.6)-.0101; gl_FragColor=vec4(mix(vC.rgb,vec3(1.),c*.28*vC.w),min(1.,vC.w*(c*.85+h*.16))); }`});
 const lines=new T.Mesh(g,m);lines.frustumCulled=false;lines.renderOrder=6;lines.visible=false;scene.add(lines);
 const FF=1024,an=ids.map(i=>{const a=sound.ctx.createAnalyser();a.fftSize=FF;a.smoothingTimeConstant=.35;a.minDecibels=-120;sound.src.get(i).abs.connect(a);return a}),buf=new Float32Array(FF/2),pk=ids.map(()=>-72),lv=new Float32Array(NR),hz=sound.ctx.sampleRate/FF,bin=BD.map(f=>Math.max(1,Math.min(FF/2-1,Math.round(f/hz))));let last=0,clock=0;
 const right=new T.Vector3(),dir=new T.Vector3();
 // o：{dt, cam, head, show(id)→0..1, over, w, h}
 const step=o=>{
  clock+=o.dt;const now=Math.floor(clock*RATE);let any=false;U.uT.value=clock;U.uNow.value=now;U.uW.value.set(o.w,o.h);U.uO.value=o.over;m.depthTest=o.over<.3;
  right.set(1,0,0).applyQuaternion(o.cam.quaternion);U.uR.value.copy(right);U.uU.value.set(0,1,0).applyQuaternion(o.cam.quaternion);U.uV.value=Math.tan(o.cam.fov*Math.PI/360)*Math.max(1,o.cam.aspect);if(o.over>.01)right.set(1,0,0);for(const e of [0,1])U.uE.value[e].copy(o.head).addScaledVector(right,(e?1:-1)*(.085+.25*o.over)).add(dir.set(0,-.035,0));
  ids.forEach((id,i)=>{
   const src=sources[id],p=U.uS.value[i].fromArray(o.over>.01&&id==='kane'?[-22,6,38]:src.p),k=o.show(id);dir.copy(p).sub(o.head);const D=dir.length();if(D>46)p.copy(o.head).addScaledVector(dir,46/D);
   U.uK.value[i]+=(k-U.uK.value[i])*(1-Math.exp(-o.dt*(k>U.uK.value[i]?9:4)));const on=k>0||U.uK.value[i]>.004;if(on)any=true;
   {const sd=dir.dot(right)/Math.max(D,.05),L=U.uL.value[i],f=1-o.over;L.set(1-.78*f*Math.max(0,sd),1-.78*f*Math.max(0,-sd)).multiplyScalar(1-.55*o.over)}
   const T0=1.25+.42*Math.log2(1+Math.min(D,46)/2);U.uD.value[i]+=(T0-U.uD.value[i])*Math.min(1,o.dt*4);
   if(on){an[i].getFloatFrequencyData(buf);const e=[];for(let b=0;b<NB;b++){let m=0;for(let j=bin[b];j<Math.max(bin[b]+1,bin[b+1]);j++)m+=Math.pow(10,buf[j]/10);e.push(10*Math.log10(m+1e-14))}pk[i]=Math.max(pk[i]-o.dt*1.2,-72,...e);for(let b=0;b<NB;b++){const v=Math.min(1,Math.max(0,1+(e[b]-pk[i])/38)),c=i*NB+b;lv[c]=v>lv[c]?v:lv[c]+(v-lv[c])*(1-Math.exp(-o.dt*14))}}else for(let b=0;b<NB;b++)lv[i*NB+b]=0;
   for(let b=0;b<NB;b++){const c=i*NB+b;for(let t=Math.max(last+1,now-H+1);t<=now;t++)hist[c*H+t%H]=lv[c]*255}
  });
  last=now;lines.visible=any;if(any)tL.needsUpdate=true;
 };
 step.level=(id,b)=>{const i=ids.indexOf(id)*NB;return i<0?0:b===undefined?Math.max(...lv.subarray(i,i+NB)):lv[i+b]};step.mesh=lines;return step;
}
