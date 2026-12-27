/* © mitsulab. ひとつの道に、いくつもの世界：同じ参道の写実の画（朝・昼・夕）と奥行きから、こびっとの感じ方を画面の全部に広げる（WebGL2・四角一枚）。どれも模式 */
import{dai,Hito}from'./kobito-hp.js?v=1227x';
const $=(s,o=document)=>o.querySelector(s),K=$('#dogu'),C=$('#ka28'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sm=innerWidth/innerHeight<.8,B='/img/view/',N=sm?['hare_sp_900.avif','asa_sp_900.avif','yuu_sp_600.webp','oku_sp.avif']:['hare_pc_1440.avif','asa_pc_1440.avif','yuu_pc_1440.webp','oku_pc.avif'];
const VS=`#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 R,P,O;uniform vec4 F;uniform float T,W,J,A,B;uniform sampler2D H,S,Y,Z;out vec4 o;
const vec3 LW=vec3(.2126,.7152,.0722);
vec3 li(vec3 c){return pow(c,vec3(2.2));}vec3 ga(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float z(vec2 u){return texture(Z,u).r;}
vec3 hi(vec2 u){return li(texture(H,u).rgb);}
vec3 hachi(vec3 c){float r=c.r-max(c.g,c.b);c=max(c-vec3(.62)*max(r,0.)*smoothstep(.2,.55,r/max(c.r,.001)),min(c,vec3(.012,.015,.02)));vec3 g=vec3(.92*c.g,.55*c.g+.43*c.b,.1*c.g+1.02*c.b);return max(mix(vec3(dot(g,vec3(.33))),g,1.35)*1.04,0.);}
vec3 mode(float m,vec2 u,vec2 a){
 if(m<.5)return hi(u);
 if(m<1.5)return hachi(hi(u));
 if(m<2.5){float d=z(u),e=length(vec2(z(u+vec2(.0012,0))-z(u-vec2(.0012,0)),z(u+vec2(0,.0018))-z(u-vec2(0,.0018)))),f=0.;for(int i=0;i<3;i++){float t=fract(T*.16+float(i)/3.),x=d-t*.95;f+=(x<0.?exp(x*16.):exp(-x*x*9000.))*(1.-t*.55);}
  return vec3(.55,.86,.78)*(smoothstep(.004,.05,e)*(.10+1.15*f)+.16*f*(.35+dot(hi(u),LW)))+vec3(.006,.014,.018);}
 if(m<3.5){vec3 x=hi(u);float t=J;return t<.5?mix(li(texture(S,u).rgb),x,smoothstep(0.,1.,t*2.)):mix(x,li(texture(Y,u).rgb),smoothstep(0.,1.,t*2.-1.));}
 if(m<4.5){vec3 c=li(texture(Y,u).rgb);vec2 q=(a-P)*vec2(R.x/R.y,1.);float d=z(u),r=length(q*vec2(1.,1.25)),n=.96+.04*sin(T*7.)*sin(T*11.3),g=exp(-r*r*9.)*1.9*n*mix(1.15,.35,smoothstep(.18,.6,d));float s=dot(c,LW);return mix(vec3(s),c,.35)*vec3(.022,.034,.066)+c*vec3(1.35,.86,.42)*g;}
 if(m<5.5){float y=a.y-.70;vec2 v=vec2(.5+(u.x-.5)*.74,.545+(y<0.?y*.70:y*1.45));float d=z(v),b=smoothstep(.30,.08,d)*.0075;vec3 c=vec3(0);for(int i=0;i<12;i++){float k=float(i),r=sqrt((k+.5)/12.);c+=hi(v+b*r*vec2(cos(k*2.4),1.6*sin(k*2.4)));}c/=12.;float s=dot(c,LW);return vec3(mix(c.r,c.g,.55),mix(c.g,c.r,.32),mix(s,c.b,.85))*1.06;}
 if(m>6.5){float n=R.x/R.y>1.?150.:66.;vec2 s=vec2(n,floor(n*R.y/R.x)),i=(floor(a*s)+.5)/s,v=F.xy+i*F.zw,q=fract(a*s)-.5;float l=dot(li(textureLod(H,v,3.).rgb),LW),d=z(v),b=smoothstep(.0,.9,sqrt(l)*1.15),p=1.-smoothstep(b*.52-.10,b*.52+.02,length(q)),k=z(u)*26.-T*.25,f=abs(fract(k)-.5)/max(fwidth(k),1e-4),y=1.-smoothstep(.5,1.6,f);
  float g=exp(-pow(fract(T*.11)*1.25-d,2.)*900.);vec3 h=mix(vec3(1.,.93,.78),vec3(.42,.80,.72),smoothstep(.1,.55,d));return h*(p*(.10+.75*b)*(1.+1.6*g)+y*.10)+vec3(.006,.012,.014);}
 vec2 e=vec2(.0011,.0018);float d=z(u);vec2 q=(a-P)*vec2(R.x/R.y,1.);float r=length(q),k=exp(-r*r*16.);
 vec2 g=vec2(z(u+vec2(e.x,0))-z(u-vec2(e.x,0)),z(u+vec2(0,e.y))-z(u-vec2(0,e.y)))*9.+vec2(dot(hi(u+vec2(e.x,0))-hi(u-vec2(e.x,0)),LW),dot(hi(u+vec2(0,e.y))-hi(u-vec2(0,e.y)),LW))*1.3;
 vec3 n=normalize(vec3(-g,.42)),l=normalize(vec3(P-a,.34)*vec3(R.x/R.y,1.,1.));float i=max(dot(n,l),0.);return vec3(.40,.27,.19)*(i*i*(.12+1.5*k)+.02)+vec3(1.,.72,.5)*pow(i,18.)*k*.35;}
void main(){vec2 a=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R,u=F.xy+a*F.zw;vec2 q=(a-O)*vec2(R.x/R.y,1.);
 float r=length(q)+.05*(z(u)-.4),f=W*2.6,t=smoothstep(f,f-.16,r);
 vec3 c;if(B>7.5){float x=a.x*8.+.35*sin(a.y*5.+T*.35)+.12*sin(a.y*13.-T*.5),i=floor(clamp(x,0.,7.99)),w=fract(x);c=mode(i,u,a);if(w>.9&&i<7.)c=mix(c,mode(i+1.,u,a),smoothstep(.9,1.,w));if(t<1.)c=mix(mode(A,u,a),c,t);}
 else{c=t<=0.?mode(A,u,a):mode(B,u,a);if(t>0.&&t<1.)c=mix(A>7.5?hi(u):mode(A,u,a),c,t);}
 c=ga(c);c+=(h2(gl_FragCoord.xy)-.5)/255.;o=vec4(c,1);}`;
const g=C.getContext('webgl2',{antialias:false,alpha:false});let ok=0,U={},W=1,H=1,A=0,M=0,w=1,O=[.5,.6],P=[.5,.55],pt=[.5,.55],J=.5,te=0,on=0,t0=0,T=0;
const fit=()=>{const r=Math.min(sm?1.5:1.6,devicePixelRatio||1);W=C.clientWidth;H=C.clientHeight;C.width=W*r|0;C.height=H*r|0;g&&g.viewport(0,0,C.width,C.height)};
const yomu=(n,i)=>fetch(B+n).then(r=>r.blob()).then(b=>createImageBitmap(b)).then(b=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);if(!i)g.generateMipmap(g.TEXTURE_2D);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,i?g.LINEAR:g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return[b.width,b.height]});
let iw=1440,ih=900;const kaku=()=>{const s=Math.max(W/iw,H/ih),fw=W/iw/s,fh=H/ih/s;g.uniform2f(U.R,C.width,C.height);g.uniform4f(U.F,(1-fw)/2,(1-fh),fw,fh);g.uniform2f(U.P,...P);g.uniform2f(U.O,...O);g.uniform1f(U.T,T);g.uniform1f(U.W,w);g.uniform1f(U.J,J);g.uniform1f(U.A,A);g.uniform1f(U.B,M);g.drawArrays(g.TRIANGLES,0,3)};
const mawaru=n=>{if(!on)return;requestAnimationFrame(mawaru);const d=Math.min(.05,(n-t0)/1e3);t0=n;T+=d;if(w<1)w=Math.min(1,w+d/(HV?.001:.75));if(performance.now()>te){pt=[.5+.26*Math.sin(T*.42),.60+.12*Math.sin(T*.67)];if(M===3)jikan(.5-.5*Math.cos(T*.38))}P[0]+=(pt[0]-P[0])*.14;P[1]+=(pt[1]-P[1])*.14;kaku()};
const HV=matchMedia('(prefers-reduced-motion:reduce)').matches,R=$('#ji28'),jikan=v=>{J=v;R.value=Math.round(v*100)};
R.oninput=()=>{te=1e15;J=R.value/100};
const junbi=async()=>{if(ok||!g)return;ok=1;const s=(t,x)=>{const q=g.createShader(t);g.shaderSource(q,x);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(q));return q},p=g.createProgram();g.attachShader(p,s(g.VERTEX_SHADER,VS));g.attachShader(p,s(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);for(const k of'RPOFTWJABHSYZ')U[k]=g.getUniformLocation(p,k);['H','S','Y','Z'].forEach((k,i)=>g.uniform1i(U[k],i));const z=await Promise.all(N.map(yomu));[iw,ih]=z[0];fit();kaku();C.classList.add('on');K.dataset.ok=1;
 new ResizeObserver(()=>{fit();kaku()}).observe(C);new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=1;t0=performance.now();requestAnimationFrame(mawaru)}else if(!v)on=0}).observe(C)};
new IntersectionObserver((e,i)=>{if(e[0].isIntersecting){i.disconnect();junbi()}},{rootMargin:'1400px'}).observe(K);
/* 指とマウス：灯り・手ざわりは、その先へ */
const yubi=e=>{const r=C.getBoundingClientRect();pt=[clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)];if(te<1e14)te=performance.now()+2600;if(M===3&&e.pointerType==='mouse'&&!e.target.closest('.ji')){te=performance.now()+2600;jikan(pt[0])}};K.addEventListener('pointermove',yubi);K.addEventListener('pointerdown',yubi);
/* ことば */
const b=[...document.querySelectorAll('.kao button')],k=[...document.querySelectorAll('.koto>div')],mita=new Set();
let ko=null,D=null,X=0,Y=0,HK=0;const TA={mimi:'nozoku',toki:'aizu',tanuki:'aizu',mogura:'tenohira',aoi:'aizu'};
const kage=d=>{if(!ko)return;const x=d.x,r=d.r,s=HK*r;x.save();x.globalCompositeOperation='destination-over';x.translate(X*r,Y*r);x.scale(1,.24);for(const[k,p,c]of[[0,.27,.5],[-.14,.5,.22]]){const q=x.createRadialGradient(k*s,0,0,k*s,0,p*s);q.addColorStop(0,`rgba(12,16,26,${c})`);q.addColorStop(1,'rgba(12,16,26,0)');x.fillStyle=q;x.beginPath();x.arc(k*s,0,p*s,0,7);x.fill()}x.restore()};
D=dai($('.bu'),'inset:0;width:100%;height:100%;z-index:2',(w,h)=>{const t=w<700;X=w*(t?.70:.77);Y=h*(t?.93:.90);HK=Math.min(h*(t?h<480?.29:.34:.50),t?200:400);if(ko){ko.u=HK/2600*(['tanuki','mogura'].includes(ko.k)?1.25:1);ko.x=(X-w/2)/100;ko.y=(h-Y)/100}return{cam:[w/2,h,1200,0],Z:12,al:0,ex:1,L:ko?[ko]:[],ato:kage}});
const tatsu=n=>{ko=n?new Hito(n,.1,[{t:0,p:[0,0],yaw:-.42,a:'tobu'},{t:.7,a:TA[n]||'tatsu',yaw:-.42},{t:4,a:'tatsu',yaw:-.6,ma:3}]):null;D.nao();if(ko&&!HV){ko.t0=0}D.c.classList.remove('de');if(n){void D.c.offsetWidth;D.c.classList.add('de')}};
const erabu=(i,e)=>{const q=b[i],c=C.getBoundingClientRect(),r=q.getBoundingClientRect();A=M;M=i;w=0;te=i===3?performance.now()+900:0;O=q.dataset.up?[X/c.width,(Y-HK*.5)/c.height]:[clamp((r.left+r.width/2-c.left)/c.width,0,1),1];if(i===3)jikan(.5);
 b.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));k.forEach((x,j)=>x.hidden=j!==i);K.dataset.m=i;tatsu(q.dataset.up);mita.add(i);if(sm)q.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};
b.forEach((q,i)=>q.onclick=()=>erabu(i));K.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,i=b.indexOf(document.activeElement);if(d&&i>=0){e.preventDefault();const j=(i+d+b.length)%b.length;b[j].focus();erabu(j)}});
window.K28={erabu,get s(){return{M,w,J,ok:K.dataset.ok}}};
