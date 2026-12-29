/* © mitsulab. ページを貫く、一つの3D空間。
   景色の画と奥行きから立体を起こし、点からつくり、点へほどく。スクロールは、その中を進むこと。 */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.documentElement,yasumu=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=document.createElement('canvas');c.id='sekai';c.setAttribute('aria-hidden','true');const gl=c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
if(!gl){R.classList.add('hira');window.__umare=()=>{};return}
document.body.prepend(c);R.classList.add('rittai');
const SP=matchMedia('(max-width:760px)').matches,GX=SP?200:520,GY=SP?360:325;
const kyo=`#version 300 es
precision highp float;precision highp int;
uniform vec4 P;uniform vec2 V;uniform vec4 K;uniform vec4 B;uniform vec4 T;uniform vec2 A;uniform vec2 G;uniform vec4 M;uniform sampler2D C,D;uniform int m;
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h1(uint n){return float(hu(n)>>8)/16777216.;}
vec3 h3(uint n){return vec3(h1(n),h1(n^0x9e3779b9u),h1(n^0x51ed270bu))-.5;}
float oku(float d){return 1./(.075+.925*d);}
/* 画の割合 → 立体の位置（カメラが元の場所にあるとき、画とぴったり重なる） */
vec3 tatsu(vec2 q,float d){float z=oku(d);return vec3((q*2.-1.)*A*z,z);}
vec4 utsu(vec3 p){vec3 v=p-K.xyz;vec2 n=v.xy/v.z;vec2 s=P.xy+(n*vec2(.5,.5)+.5)*P.zw;return vec4(vec2(s.x/V.x*2.-1.,1.-s.y/V.y*2.)*v.z,(v.z-.2)/40.*v.z,v.z);}
vec3 iro(vec3 o,vec3 p,vec2 s){
 if(K.w>0.){vec2 e=(s-P.xy)/P.zw-vec2(.5,.27);e*=vec2(1.15,2.1);o*=1.-K.w*.68*exp(-dot(e,e)*2.6);}
 if(m==1){float l=dot(o,vec3(.05,.5,.45));return mix(vec3(l),vec3(o.g*.42+o.b*.12,o.g*.86,o.b*1.12+.04),.86);}
 if(m==2){float r=fract(T.x*.42)*15.;float w=exp(-pow((p.z-r)*1.5,2.));float w2=exp(-pow((p.z-mod(r+7.5,15.))*1.5,2.));vec3 g=vec3(dot(o,vec3(.3,.59,.11)))*.42;return mix(g,vec3(1.,.93,.78),clamp(w+w2,0.,1.)*.9*smoothstep(12.6,11.4,p.z));}
 if(m==3){float t=T.x*.7;float a=sin(t);float l=dot(o,vec3(.3,.59,.11));return o*mix(vec3(1.),vec3(1.28,.86,.52),smoothstep(-.3,1.,a))*(1.-.32*smoothstep(.2,1.,a))+vec3(-.05,.0,.09)*smoothstep(.0,1.,-a)*(1.-l);}
 if(m==4){float d=distance(s,M.xy)/P.w;float k=exp(-d*d*16.);return o*mix(vec3(.30,.34,.44),vec3(1.38,1.10,.72),k);}
 return o;}`;
const te=kyo+`
out vec4 f;flat out float sh;
void main(){int i=gl_VertexID;vec2 g=vec2(float(i%int(G.x)),float(i/int(G.x)));uint n=uint(i)*4u+uint(T.w)*7919u;vec2 q=(g+.5+h3(n).xy*1.7)/G;
 float d=texture(D,q).r;vec3 o=texture(C,q).rgb;vec3 p=tatsu(q,d);float z=p.z,r=h1(n+1u);
 float b=clamp(B.x*1.5-r*.5,0.,1.);b=b*b*(3.-2.*b);
 vec3 u=h3(n+2u);p+=u*vec3(2.6*A.x,2.2,2.4)*b*(.55*z+.6);float th=b*b*1.5*(.4+r);p.xy=mat2(cos(th),sin(th),-sin(th),cos(th))*p.xy;p+=vec3(sin(T.x*.35+r*6.3),cos(T.x*.3+r*9.),sin(T.x*.27+r*4.))*.05*(B.y+b)*sqrt(z);
 if(m==2){float w=exp(-pow((z-fract(T.x*.42)*15.)*1.4,2.));p.y-=w*.10*z*.4;}
 vec4 v=utsu(p);vec2 s=vec2(v.x/v.w*.5+.5,.5-v.y/v.w*.5)*V;
 if(M.z>.0&&m!=4){vec2 e=s-M.xy;float l=length(e),k=exp(-l*l/(M.z*M.z));s+=e/max(l,1.)*k*M.z*.55;v.xy=vec2(s.x/V.x*2.-1.,1.-s.y/V.y*2.)*v.w;}
 gl_Position=v;float si=P.w/G.y*z/max(v.w,.05);gl_PointSize=clamp(si*mix(1.25,.72,max(B.y,b))*T.z*mix(.75,1.35,r*r),1.,(SPQ)*T.z);
 float sora=smoothstep(.035,.09,d);float a=B.z*mix(1.,sora*step(r,B.w),max(B.y,b*.6));a*=smoothstep(T.y-40.,T.y+90.,s.y)*smoothstep(.12,.6,v.w);
 if(a<.02)gl_Position=vec4(2.,2.,2.,1.);f=vec4(iro(o,tatsu(q,d),s),a);}`.replace('SPQ',SP?'5.':'6.5');
const tf=`#version 300 es
precision mediump float;in vec4 f;out vec4 o;void main(){vec2 p=gl_PointCoord-.5;float a=f.a*smoothstep(.5,.28,length(p));if(a<.02)discard;o=vec4(f.rgb*a,a);}`;
const mv=kyo+`
out vec2 q;out float e;out vec3 w;
void main(){int t=gl_VertexID/6,k=gl_VertexID%6;vec2 g=vec2(float(t%int(G.x)),float(t/int(G.x)));vec2 a=k==0?vec2(0):k==1||k==3?vec2(1,0):k==2||k==5?vec2(0,1):vec2(1);q=(g+a)/G;float d=texture(D,q).r;
 float x=1./G.x,y=1./G.y;float d1=texture(D,q+vec2(x,0)).r,d2=texture(D,q-vec2(x,0)).r,d3=texture(D,q+vec2(0,y)).r,d4=texture(D,q-vec2(0,y)).r;e=max(max(abs(d-d1),abs(d-d2)),max(abs(d-d3),abs(d-d4)))/(d+.06);
 w=tatsu(q,d);gl_Position=utsu(w);}`;
const mf=kyo+`
in vec2 q;in float e;in vec3 w;out vec4 O;
void main(){vec2 s=vec2(gl_FragCoord.x,V.y*T.z-gl_FragCoord.y)/T.z;uvec2 c=uvec2(gl_FragCoord.xy/max(1.,T.z));float r=h1(c.x+c.y*8191u);float r2=h1((c.x/3u)+(c.y/3u)*4093u);r=mix(r,r2,.55);
 float ok=B.y+B.x*1.5;float sen=smoothstep(0.,1.,ok);float z=w.z/13.4;float lim=ok*1.7-.35*(1.-z);if(r*.55+z*.6<lim*.95)discard;
 if(length(K.xyz)>.02&&e*length(K.xyz)>.16&&r<.75)discard;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)discard;
 vec3 o=iro(texture(C,q).rgb,w,s);if(M.z>.0&&m!=4){float l=distance(s,M.xy);if(l<M.z*(.55+r*.5))discard;}
 float a=B.z*smoothstep(T.y-10.,T.y+70.,s.y);O=vec4(o*a,a);}`;
const make=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(p&&gl.getAttachedShaders(p).map(h=>gl.getShaderInfoLog(h)).join()+gl.getProgramInfoLog(p));const u={};for(const n of'PVKBTAGMCDm')u[n]=gl.getUniformLocation(p,n);return{p,u}};
let tp,mp;try{tp=make(te,tf);mp=make(mv,mf)}catch(e){console.error(e);c.remove();R.classList.remove('rittai');R.classList.add('hira');return}
gl.bindVertexArray(gl.createVertexArray());
/* 題字：立体のブロック。こびっとの声から飛び出して、積み上がる */
const JI={H:['10001','10001','10001','11111','10001','10001','10001'],e:['','','01110','10001','11111','10000','01110'],l:['10','10','10','10','10','10','01'],o:['','','01110','10001','10001','10001','01110'],w:['','','10001','10001','10101','10101','01010'],r:['','','10110','11001','10000','10000','10000'],d:['00001','00001','01101','10011','10001','10001','01111'],'!':['1','1','1','1','1','','1'],' ':['000']};
const gyo=(t,y0)=>{const L=[];let x=0;for(const ch of t){if(ch==='!')x++;const g=JI[ch],w=Math.max(...g.map(a=>a.length));g.forEach((a,y)=>[...a].forEach((v,i)=>v==='1'&&L.push([x+i,y0+y])));x+=w+1}return L.map(([a,b])=>[a-(x-2)/2,b])};
const BL=SP?[...gyo('Hello',0),...gyo('world!',9)]:gyo('Hello world!',0),BR=SP?16:7,BC=SP?30:57;
const bvao=gl.createVertexArray(),bbuf=gl.createBuffer();
const bv=`#version 300 es
precision highp float;layout(location=0) in vec2 a;uniform vec4 P,K,T;uniform vec2 V,G;out vec3 c;out vec2 q;flat out vec4 e;
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h(uint n){return float(hu(n)>>8)/16777216.;}
mat3 rx(float a){return mat3(1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a));}mat3 ry(float a){return mat3(cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a));}
void main(){int f=gl_VertexID/6,k=gl_VertexID%6;vec2 u=k==0?vec2(0):k==1||k==3?vec2(1,0):k==2||k==5?vec2(0,1):vec2(1);q=u;vec3 p,n;vec2 w=u-.5;
 if(f==0){p=vec3(w,.5);n=vec3(0,0,1);}else if(f==1){p=vec3(w.x,-.5,w.y);n=vec3(0,-1,0);}else if(f==2){p=vec3(w.x,.5,w.y);n=vec3(0,1,0);}else if(f==3){p=vec3(-.5,w.y,w.x);n=vec3(-1,0,0);}else{p=vec3(.5,w.y,w.x);n=vec3(1,0,0);}
 uint i=uint(gl_InstanceID)*8u;float r=h(i),r1=h(i+1u),r2=h(i+2u);
 float t=clamp((K.x-(a.x/G.x+.5)*.42-r*.12)/.42,0.,1.);float m=1.-pow(1.-t,3.);float hane=sin(min(t,1.)*3.1416)*(1.-t)*.9;
 float chi=K.y;/* ほどける */
 mat3 kai=ry((1.-m)*(3.+r*5.)+chi*(r1-.5)*7.)*rx((1.-m)*(2.+r1*4.)+chi*(r2-.5)*7.);
 p=kai*(p*vec3(.965,.965,1.5)*mix(.15,1.,smoothstep(0.,.35,t)));n=kai*n;
 vec3 o=vec3(a.x,a.y-(G.y-1.)*.5,0.);vec3 koe=vec3(P.zw,2.);o=mix(koe,o,m)+vec3((r-.5)*9.,-hane*5.-6.*m*(1.-m),(r1-.5)*14.)*(1.-m)*1.;
 o+=vec3((r-.5)*26.,(r1-.62)*20.,r2*34.)*chi*chi;
 mat3 M=ry(K.z)*rx(K.w);p=M*(p+o);n=M*n;float D=T.x;float z=D/(D-p.z);vec2 s=P.xy+p.xy*T.y*z;
 gl_Position=vec4((s.x/V.x*2.-1.)/z,(1.-s.y/V.y*2.)/z,-p.z/90./z,1./z);
 float l=.60+.42*max(0.,dot(n,normalize(vec3(.42,-.62,.66))));if(f==0)l=1.;l*=mix(.93,1.035,r2);
 vec3 omote=mix(vec3(.115,.145,.165),vec3(.985,.975,.945),T.z);vec3 waki=mix(vec3(.05,.065,.08),vec3(.70,.63,.55),T.z);
 c=f==0?omote*l:mix(waki*l*.72,omote*l,f==1?.45:f==4?.25:.0);e=vec4(f==0?1.:0.,smoothstep(.0,.12,t)*(1.-smoothstep(.45,1.,chi)),T.z,0.);}`;
const bf=`#version 300 es
precision mediump float;in vec3 c;in vec2 q;flat in vec4 e;out vec4 o;void main(){vec2 d=min(q,1.-q);float h=min(d.x,d.y);vec3 k=c;if(e.x>.5){k*=mix(.86,1.,smoothstep(.0,.075,h));k+=.05*step(q.y,.10)*step(.03,h);}o=vec4(k*e.y,e.y);}`;
let bp;try{bp=gl.createProgram();for(const[t,x]of[[gl.VERTEX_SHADER,bv],[gl.FRAGMENT_SHADER,bf]]){const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(bp,h)}gl.linkProgram(bp)}catch(e){console.error(e)}
const bu={};for(const n of'PKTVG')bu[n]=gl.getUniformLocation(bp,n);const mva=gl.createVertexArray();
gl.bindVertexArray(bvao);gl.bindBuffer(gl.ARRAY_BUFFER,bbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(BL.flat()),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);gl.bindVertexArray(mva);
let bs=20,by=0;const daiji=d=>{gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(bp);gl.bindVertexArray(bvao);gl.uniform4f(bu.P,W/2,by-d.y,d.koe[0],d.koe[1]);gl.uniform2f(bu.V,W,H);gl.uniform2f(bu.G,BC,BR);gl.uniform4f(bu.K,d.t,d.chi,qx*.22,-.10+qy*-.14);gl.uniform4f(bu.T,SP?52:78,bs,d.iro,0);gl.drawArraysInstanced(gl.TRIANGLES,0,30,BL.length);gl.bindVertexArray(mva)};
/* 画と奥行き。近づいたら読んでおく */
const E={};const tex=b=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);return t};
const yomu=(n)=>E[n]||=(E[n]={},(async()=>{const k=SP?'sp':'pc',g=async u=>createImageBitmap(await(await fetch(u)).blob());const[a,d]=await Promise.all([g(`img/${window.__sekai[n][SP?1:0]}`),g(`img/oku/${n}_${k}.webp`)]);const t=E[n];t.b=a.width/a.height;t.c=tex(a);t.d=tex(d);a.close();d.close();t.ok=1;mae=0})().catch(e=>console.warn(n,e)),E[n]);
let W=0,H=0,r=1,top=72,mae=0;const nao=()=>{W=innerWidth;H=SP?Math.max(H,innerHeight):innerHeight;if(SP&&Math.abs(W-c.clientWidth)>2)H=innerHeight;r=Math.min(SP?2:1.5,devicePixelRatio||1);c.style.height=H+'px';c.width=Math.round(W*r);c.height=Math.round(H*r);top=$('.mt-obi').offsetHeight;gl.viewport(0,0,c.width,c.height);const v=H-top;bs=SP?Math.min(W*.86/BC,v*.25/BR):Math.min(W*.80/BC,v*.215/BR);by=top+v*(SP?.045:.06)+bs*BR/2;R.style.setProperty('--dai',(by-top+bs*(BR/2+(SP?1.3:1.5))).toFixed(0)+'px');mei=''};let mei='';nao();addEventListener('resize',nao);
let _=0;const S=$$('[data-f]').map(e=>({e,n:e.dataset.f,wa:e.closest('.sekai'),ten:e.classList.contains('ten'),b:0,mo:0,seed:Math.random()*99}));
S.forEach((s,i)=>{if(!i)yomu(s.n)});
let tk=-1,t0=-1,px=0,py=0,qx=0,qy=0,mx=-1,my=-1,te_=0;
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX/W-.5;py=e.clientY/H-.5;mx=e.clientX;my=e.clientY},{passive:true});
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* 町や道具を替えたとき：いったん点へほどけ、新しい世界に組み上がる */
window.__kaeru=(f,n)=>{const s=S.find(s=>s.e.dataset.k===f);if(s){s.n=n;yomu(n);s.b=1;s.bt=performance.now()}};
window.__dogu=(n)=>{const s=S.find(s=>s.e.dataset.k==='dogu');if(s){s.m=n;s.kt=performance.now();s.b=.34;s.bt=s.kt}};
window.__umare=()=>{t0=performance.now();S[0]&&(S[0].uma=1)};
const kaku=(s,o)=>{const t=E[s.n];if(!t?.ok)return;const w=o.w,h=o.h,k=Math.max(w/t.b,h),A=[k*t.b/w,k/h];
 for(const[g,mesh]of[[mp,1],[tp,0]]){if(mesh?(s.ten||o.b*1.5+o.s>=1.35):(o.b+o.s<.004&&!(o.mz>0)))continue;
  gl.useProgram(g.p);const u=g.u;gl.uniform4f(u.P,0,o.y,w,h);gl.uniform2f(u.V,W,H);gl.uniform4f(u.K,o.k[0],o.k[1],o.k[2],o.kage||0);gl.uniform4f(u.B,o.b,o.s,o.a,o.nokori);gl.uniform4f(u.T,o.t,o.top,r,s.seed);gl.uniform2f(u.A,...A);gl.uniform4f(u.M,mx<0?w*.5:mx,mx<0?o.y+h*.55:my,o.mz||0,0);gl.uniform1i(u.m,s.m||0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.c);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.d);gl.uniform1i(u.C,0);gl.uniform1i(u.D,1);
  if(mesh){const x=SP?90:200,y=SP?150:120;gl.enable(gl.DEPTH_TEST);gl.uniform2f(u.G,x,y);gl.drawArrays(gl.TRIANGLES,0,x*y*6)}else{gl.enable(gl.DEPTH_TEST);const x=Math.round(GX*hi),y=Math.round(GY*hi);gl.uniform2f(u.G,x,y);gl.drawArrays(gl.POINTS,0,x*y)}}};
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
let hi=1,oso=0,mt=0,haya=0;const wa=n=>{requestAnimationFrame(wa);if(document.hidden){mt=0;return}const dt=mt?n-mt:16;mt=n;const kaki=[];qx+=(px-qx)*.06;qy+=(py-qy)*.06;
 for(const s of S){const q=s.wa.getBoundingClientRect(),vh=H-top;if(q.top>H*2.2||q.bottom<-H*.4){if(s.k_!==0){s.k_=0;s.e.style.setProperty('--k',0)}continue}yomu(s.n);
  if(q.top>H||q.bottom<0)continue;
  const he=s.e.offsetHeight,ue=q.top-top,iri=cl(1-ue/vh),de=Math.max(0,-ue),su=de/vh;/* iri＝入ってくる 0→1／su＝入ったあと進んだ画面数 */
  const y=s.dz?top:top;let b=s.uma===undefined&&s===S[0]&&t0<0?1:0;
  if(s===S[0]&&t0>=0)b=1-ss(0,1,(n-t0)/1700);
  if(ue>0)b=Math.max(b,1-ss(.35,1,iri));
  if(s.bt){const v=(n-s.bt)/650;if(v<1)b=Math.max(b,s.b*(1-ss(0,1,v)));else s.bt=0}
  const ho=+s.e.dataset.h||.22,hodo=s.ten?1:ss(ho,ho+.62,su),nige=ss(ho+.35,ho+1.1,su),z=yasumu?0:s.ten?su*.35:ss(ho-.06,ho+1.6,su)*1.05+Math.max(0,su-ho-1.6)*.05;
  const dogu=s.m||0,sway=s.k_>.5?.25:1,hat=dogu===5?1:0;
  const o={w:W,h:he>vh*.9?vh:he,y,b:yasumu?(b>.5?1:0):b,s:hodo,a:(s.ten?.2:1)*(1-.82*nige)*(q.bottom<H?ss(0,H*.5,q.bottom):1),nokori:1-.55*nige,k:[qx*.10*sway*(yasumu?0:1),qy*.06*sway*(yasumu?0:1)+hat*.30,z+hat*.18],t:yasumu?0:n/1000,top:ue>0?q.top:-999,mz:dogu===6?(SP?70:120):0};
  if(s===S[0])o.kage=t0<0?0:ss(500,1500,n-t0)*(1-ss(.1,.5,su));if(s.ten){o.a*=ss(0,.6,iri)}
  if(o.a>.01)kaki.push([s,o]);
  const k=s.ten?0:(1-ss(ho-.1,ho+.12,su))*(ue>0?ss(.86,1,iri):1)*(b>.02&&s!==S[0]?1-ss(.02,.3,b):1);if(Math.abs((s.k_??-1)-k)>.004){s.k_=k;s.e.style.setProperty('--k',k.toFixed(3));if(s===S[0])$('#tobira').style.setProperty('--k',k.toFixed(3))}}
 const s0=S[0],q0=s0.wa.getBoundingClientRect(),v0=H-top,su0=Math.max(0,top-q0.top)/v0;let dj=null;if(tk>=0&&su0<.95){const u=(n-tk)/1000,f=window.__koe||[0,14];dj={t:yasumu?2:u*1.05,chi:yasumu?0:ss(.10,.85,su0),y:0,koe:[(f[0]-W/2)/bs,(f[1]+top-by)/bs],iro:yasumu?1:t0<0?0:ss(200,1300,n-t0)}}
 const dug=dj&&(dj.t<1.1||dj.chi>0||n-t0<1700);const ugoku=dug||kaki.some(([s,o])=>o.b>.002||o.s>.002||(s.m>1&&s.m!==5)),na=kaki.map(([s,o])=>[s.n,s.m,E[s.n]?.ok,o.a.toFixed(3),o.k.map(v=>v.toFixed(4)),o.top|0].join()).join('|')+W+H+(dj?1:0)+(t0<0)+qx.toFixed(3)+qy.toFixed(3);
 if(ugoku||na!==mei){mei=na;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(const[s,o]of kaki)kaku(s,o);if(dj)daiji(dj);
  if(ugoku&&n>4000){oso=oso*.95+dt*.05;if(oso>23&&hi>.45&&n-haya>1500){hi*=.8;haya=n;r=Math.max(1,r*.88);c.width=Math.round(W*r);c.height=Math.round(H*r);gl.viewport(0,0,c.width,c.height)}}}
 if(tk<0&&(R.classList.contains('dekita')||n>1200))tk=n;if(t0<0&&E[S[0]?.n]?.ok&&(R.classList.contains('dekita')||n>1500))aisatsu()};
/* こびっとが「Hello, world!」と言うと、世界が生まれる */
let sumi=0;const aisatsu=()=>{if(sumi)return;sumi=1;R.classList.add('koe');if(yasumu||scrollY>200){window.__umare();R.classList.add('umare');return}setTimeout(()=>{window.__umare();R.classList.add('umare')},Math.max(0,980-(performance.now()-tk)))};
c.addEventListener('webglcontextlost',()=>{R.classList.remove('rittai');R.classList.add('hira','umare','koe');c.remove()});
window.__miru=()=>S.map(s=>[s.n,s.k_]);requestAnimationFrame(wa)})();
