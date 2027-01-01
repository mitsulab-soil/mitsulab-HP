/* © mitsulab. 頁を貫く、一本の写実の参道。読み進むことは、奥へ歩くこと。同じ景色のまま、歩みと光（朝から夕方）だけがなめらかに移る。
   こびっとに話しかけると、声が奥へ伝わり、届いたところから、その子の受け取り方に変わる */
(()=>{const NE=new URL('..',document.currentScript.src).href;const $=(s,r=document)=>r.querySelector(s),R=document.documentElement,yasumu=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=document.createElement('canvas');c.id='sando';c.setAttribute('aria-hidden','true');const gl=c.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
if(!gl){R.classList.add('hira');window.SANDO={hello(){},modoru(){}};return}
document.body.prepend(c);
const HIRU=!!window.HIRU;/* 新緑の下の頁：画は、木かげの明るさに焼いてあるので、暗さも字の後ろの影も足さない */
const TOP=document.body.classList.contains('emaki')&&!!document.querySelector('#tobira');const SP=matchMedia('(max-width:760px)').matches,HOR=SP?.502:.502;
const vs=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const fs=`#version 300 es
precision highp float;precision highp int;
uniform vec2 V;uniform float r,T,X,Kg;uniform vec4 J[4];uniform float Ja[4],Jb[4];/* 読む所の、ピントの外れ */float Bo=0.;uniform vec4 A;/* 画の左上と大きさ px */uniform vec3 K;uniform vec4 O;/* 声の元 x,y,z と届いた遠さ */uniform ivec2 M;uniform vec4 Q;/* 灯り x,y */
uniform vec4 N[20];uniform int Nn;/* のぞき窓：まん中 x,y・半径・世界 */vec2 Qc;float Mw=0.;
uniform sampler2D C0,D0,C1,D1;uniform vec2 Y;/* いまの画と、つぎの画の、歩み */out vec4 o;
uniform vec2 HO2;
#define HO mix(HO2.x,HO2.y,X)
const float FU=${TOP?'.5':'2.6'},KO=${TOP||HIRU?'.0':'.46'},SZ=${TOP?'.30':'.0'};
uint hu(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h(vec2 p){ivec2 i=ivec2(floor(p));return float(hu(uint(i.x)*73856093u^uint(i.y)*19349663u)>>8)/16777216.;}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float dep(vec2 q){return mix(textureLod(D0,q,0.).r,textureLod(D1,q,0.).r,X);}
vec3 col(vec2 q){q=clamp(q,.001,.999);return mix(textureLod(C0,q,0.).rgb,textureLod(C1,q,0.).rgb,X);}
float oku(float d){return 1./(.075+.925*d);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
/* 奥行きで、すこしずつ違う動き＝その場で立体に見える */
/* 木のふちが裂けないよう、奥行きはなめらかにして読む */
float depn(vec2 q){return mix(textureLod(D0,q,3.2).r,textureLod(D1,q,3.2).r,X)*.6+mix(textureLod(D0,q,2.).r,textureLod(D1,q,2.).r,X)*.4;}
vec2 yose(vec2 s){vec2 q=s;for(int i=0;i<5;i++){float iz=.075+.925*depn(clamp(q,.001,.999));q=vec2(.5,HO)+(s-vec2(.5,HO)-K.xy*iz)*(1.-K.z*(.10+.9*iz));}return q;}
float haha(vec3 a){return smoothstep(.0,.07,a.g-max(a.b,a.r*.86))*smoothstep(.02,.10,a.g);}
int suji(int n){return n==0?31599:n==1?9362:n==2?31183:n==3?31207:n==4?23524:n==5?29671:n==6?29679:n==7?31012:n==8?31727:31719;}
float ji(int n,vec2 p){ivec2 i=ivec2(floor(p*vec2(3.,5.)));if(p.x<0.||p.y<0.||i.x>2||i.y>4)return 0.;return float((suji(n)>>(14-(i.y*3+i.x)))&1);}
/* 字の後ろの木陰：字のある所だけ、枝の影が落ちたように暗く、すこし遠くなる */
float kokage(vec2 s){float a=0.;for(int i=0;i<4;i++){vec4 j=J[i];if(j.z<=j.x)continue;vec2 c=(j.xy+j.zw)*.5,e=(j.zw-j.xy)*.5;bool n=Ja[i]>1.5;vec2 d=max(abs(s-c)-e,0.)/(n?vec2(90.,60.):vec2(${TOP?'min(90.,V.x*.12),54.':'min(330.,V.x*.26),190.'}));a=max(a,exp(-dot(d,d)*2.)*(n?1.:Ja[i]));${TOP?"if(Jb[i]>0.){vec2 g=max(abs(s-c)-e,0.)/vec2(min(260.,V.x*.2),150.);Bo=max(Bo,Jb[i]*exp(-dot(g,g)*2.2));}":""}}return a;}
vec3 sekai(int m,vec2 q,vec2 s){
 float as=A.z/A.w,d=dep(q),z=oku(d);vec2 pc=(q-vec2(.5,HO))*vec2(as,1.);vec3 w=vec3(pc*z,z);float ji_=smoothstep(.30,.42,w.y)*step(HO,q.y);vec3 c0_=col(q);float sora=max(smoothstep(.075,.035,d),smoothstep(.16,.10,d)*smoothstep(-.02,.08,c0_.b-c0_.r)*smoothstep(.34,.5,lu(c0_)))*smoothstep(HO+.01,HO-.03,q.y);
 if(m==1){/* ブン：赤を失い、紫外を得る。三つの受け口を、人の三色へずらす */
  vec3 a=col(q+vec2(.0012,0.))*.5+col(q-vec2(.0012,0.))*.5;float uv=a.b*mix(.22,1.15,sora)*(1.-.6*haha(a))+smoothstep(.55,.9,lu(a))*.12;vec3 k=vec3(a.g*1.12,a.b*.92,uv);k=mix(vec3(lu(k)),k,1.35);return max(k,0.)*vec3(1.08,1.,1.12);}
 if(m==2){/* コウ：声が返るまでの長さで、形がわかる */
  vec2 e=vec2(1.4/A.w,0.);float dx=dep(q+e*2.)-dep(q-e*2.),dy=dep(q+e.yx*2.)-dep(q-e.yx*2.);vec3 a=col(q);float ta=smoothstep(.0,.05,length(vec2(dx,dy))/(d+.05));float mo=.35+.65*smoothstep(.0,.16,abs(lu(a)-lu(col(q+e*3.)))+abs(lu(a)-lu(col(q+e.yx*3.))));
  float L=length(w-vec3(O.xy,O.z)),v=Mw*.62;for(int i=0;i<2;i++){float R=fract(T*.36+float(i)*.5)*17.;float b=R-L;v+=step(0.,b)*exp(-b*.62)*.85+exp(-b*b*7.)*1.1;}
  vec3 k=mix(vec3(.62,.74,.80),vec3(1.,.93,.78),exp(-L*.16));return k*(.045+(ta*.9+mo*.55)*v*.72)*(1.-sora*.97)*exp(-max(L-9.,0.)*.12)+vec3(.012,.018,.024);}
 if(m==3){/* クン：低い目、二つの色、地面に残る匂い */
  vec3 a=(col(q)+col(q+vec2(.0022,.0014))+col(q-vec2(.0022,-.0014)))/3.;float y=(a.r+a.g)*.5;vec3 k=vec3(y*.90,y*.86,a.b)*.62;
  float xx=w.x+.10*sin(w.z*1.1+.6),g=0.;for(int i=0;i<3;i++){float f=float(i);float mi=exp(-pow((xx-(f-1.)*.34-.12*sin(w.z*.8+f*2.))*(5.5-f),2.));float n=ns(vec2(w.x*5.+f*7.,w.z*2.6-T*(.35+.1*f)))*.6+ns(vec2(w.x*11.,w.z*6.-T*.7+f*3.))*.4;g+=mi*smoothstep(.28,.85,n);}
  float tatsu=0.;for(int i=1;i<5;i++){float hi=float(i)*.035;vec2 q2=q+vec2(.004*sin(T*1.3+float(i)+w.z*3.),hi/max(z*.55,1.));vec2 p2=(q2-vec2(.5,HO))*vec2(as,1.);float z2=oku(dep(q2));float gy=p2.y*z2;float x2=p2.x*z2+.10*sin(z2*1.1+.6);tatsu+=smoothstep(.30,.42,gy)*exp(-x2*x2*16.)*smoothstep(.45,.9,ns(vec2(p2.x*z2*7.,z2*3.-T*.5)))*.16;}
  return k+(ji_*g*.85+tatsu)*vec3(1.,.70,.26)*smoothstep(12.,3.,z);}
 if(m==4){/* ミミ：幹と枝を伝わるふるえ */
  float mi=smoothstep(.13,.24,d)*(1.-smoothstep(.24,.34,w.y));float fu=sin(q.y*190.-T*15.+w.x*3.)*mi;vec3 a=col(q+vec2(fu*.0022,0.));float n=fract(T*.27+w.x*.13+h(vec2(floor(w.x*2.),1.))*.6);float y=1.-q.y/HO*.82;float na=exp(-pow((y-n*1.25)*7.,2.))+.55*exp(-pow((y-fract(n+.45)*1.25)*9.,2.));
  float sen=smoothstep(.35,1.,sin(q.y*190.-T*15.+w.x*3.)*.5+.5);vec3 k=mix(vec3(lu(a)),a,.45)*(.42+.08*Mw);float wa=ji_*exp(-w.z*.18)*pow(.5+.5*sin(length(w.xz-vec2(1.2,2.6))*26.-T*11.),6.)*.30;return k+vec3(1.,.84,.52)*(mi*na*(.22+.75*sen)+wa);}
 if(m==5){/* ナエ：葉がはね返す、遠赤の光 */
  vec3 a=col(q);float f=haha(a);float ko=0.;for(int i=0;i<8;i++){float t=float(i)*.785;ko+=haha(col(q+vec2(cos(t),sin(t)*as)*.012));}ko/=8.;float l=lu(a);vec3 k=mix(vec3(l*.72,l*.60,l*.62),vec3(.16,.07,.15)+l*.32,sora);k=mix(k,vec3(1.,.80,.76)*(.34+l*1.9),f);return k+vec3(.62,.12,.16)*ko*.55*(.8+.2*sin(T*1.1+w.x*2.));}
 if(m==6){/* アメ：しずくの行き先 */
  vec2 g=vec2(w.x,w.z)*4.2;float hx=0.;vec2 di=vec2(0.);for(int i=0;i<2;i++){vec2 gg=g*(1.+float(i)*.7)+float(i)*3.7;vec2 c=floor(gg);float ra=h(c+float(i)*17.),t=fract(T*(.55+.3*ra)+ra);vec2 e=fract(gg)-vec2(.3+.4*h(c+5.),.3+.4*h(c+9.));float L=length(e),b=exp(-pow((L-t*.46)*26.,2.))*(1.-t);hx+=b;di+=normalize(e+1e-4)*b;}
  vec3 a=col(q);vec2 q2=vec2(q.x,2.*HO-q.y*1.0+.0)+di*.012+vec2((ns(vec2(q.x*160.,w.z*14.))-.5)*.012,(ns(vec2(q.x*60.,w.z*22.+T*.4))-.5)*.03);vec3 u=col(q2);float mizu=ji_*smoothstep(.25,.6,ns(w.xz*vec2(1.6,.9)+3.)+.25);float fr=clamp(.42+.5*smoothstep(1.,7.,z),0.,.88);
  vec3 b=mix(a,vec3(lu(a)),.45)*vec3(.60,.66,.72);b=mix(b,vec3(.60,.66,.70),sora*.75+(1.-sora)*smoothstep(3.,15.,z)*.38);vec3 uu=mix(u,vec3(lu(u)),.35)*vec3(.80,.87,.94);b=mix(b,uu,mizu*fr)*mix(1.,.94,ji_)+hx*ji_*.42*exp(-z*.16);
  float am=0.;for(int i=0;i<3;i++){float f=float(i),sc=26.+f*22.;vec2 p=vec2(s.x/A.w*sc*2.+q.y*1.4,s.y/A.w*sc*.17-T*(2.6-.4*f));float ra=h(floor(p)+f*31.);am+=step(.70,ra)*smoothstep(.5,.0,abs(fract(p.x)-.5)*(9.-f))*smoothstep(0.,.5,fract(p.y))*step(fract(p.y),.55)*(.30-.07*f);}return b+am*vec3(.85,.92,1.);}
 if(m==7){/* フウ：見えない流れ */
  float yu=(1.-ji_)*(1.-sora)*smoothstep(.10,.5,HO-q.y+.12);vec2 q3=q+vec2(ns(vec2(w.x*1.6-T*1.5,w.y*1.4))-.5,.35*(ns(vec2(w.x*2.-T*1.9,w.y*2.+4.))-.5))*.013*yu;vec3 a=col(q3);vec3 k=mix(vec3(lu(a)),a,.72)*.72;
  float n=0.;for(int i=0;i<4;i++){float f=float(i),zz=1.4+f*1.7;if(zz>z+.4&&f>0.)continue;vec2 p=pc*(1.4+f*.75);p.y+=.13*sin(p.x*2.1-T*.5+f*1.7)+.05*sin(p.x*5.3-T*.9+f);float yy=p.y*(9.+f*2.)+f*5.3,li=floor(yy),ra=h(vec2(li,f*7.));float x=fract(p.x*(.22+.1*ra)-T*(.20+.16*ra)+ra);n+=smoothstep(.34,.0,abs(fract(yy)-.5)*(1.6+4.*ra))*smoothstep(0.,.55,x)*smoothstep(.62,.56,x)*step(.30,ra)*(.62-.11*f);}
  return k+n*vec3(1.,.98,.90);}
 if(m==8){/* ケロ：動くものだけが、きわだつ */
  vec3 a=vec3(0.);for(int i=0;i<8;i++){float t=float(i)*.785;a+=col(q+vec2(cos(t),sin(t)*as)*.0055);}a/=8.;vec3 k=mix(vec3(.23,.27,.25),vec3(lu(a))*vec3(.86,.98,.92),.40);
  for(int i=0;i<4;i++){float f=float(i),sc=3.4+f*1.9;vec2 p=pc*sc+vec2(f*3.1,0.);float cx=floor(p.x),ra=h(vec2(cx,f*13.));float t=T*(.34+.2*ra)+ra*9.;p.y=p.y-t*1.7;float cy=floor(p.y/2.4);float rb=h(vec2(cx,cy+f*5.));vec2 e=vec2(fract(p.x)-.5-.30*sin(t*3.+rb*6.),mod(p.y,2.4)-1.2);for(int j=0;j<3;j++){float g=float(j);vec2 e2=e+vec2(.05*sin(t*3.+rb*6.-g),.20)*g;float an=t*4.+rb*9.;e2=mat2(cos(an),sin(an),-sin(an),cos(an))*e2;float L=length(e2*vec2(1.,2.2+1.2*sin(an*1.3)));k=mix(k,mix(vec3(1.,.77,.30),vec3(1.,.93,.66),rb),smoothstep(.13,.09,L)*step(.45,rb)*(1.-g*.36));}}return k;}
 if(m==9){/* アカリ：灯りのまわりだけ、色が残る */
  vec3 a=col(q);float l=lu(a);vec3 k=mix(vec3(l),a,.12)*vec3(.23,.27,.36)*smoothstep(-.1,.75,l+.12);vec2 e=(q-Qc)*vec2(as,1.);float L=dot(e,e);float b=exp(-L*15.)*(.96+.04*sin(T*9.)*sin(T*5.3));float to=smoothstep(.62,.9,l)*step(a.b,a.r)*(1.-ji_)*step(d,.55)*step(.1,d)*0.;k+=a*vec3(1.42,1.02,.62)*b+to;return k;}
 if(m==10){/* 碧：明るさを、数で受けとる */
  float cw=max(17.,V.x/74.);vec2 cc=vec2(cw,cw*1.12),u=floor(s/cc),f=fract(s/cc);vec2 qc=yose(((u+.5)*cc-A.xy)/A.zw);float dc=dep(qc),zc=oku(dc);vec3 a=col(qc);float l=lu(a);int n=int(clamp(l*100.,0.,99.));int kg=int(mod(floor(T*1.6+h(u)*9.),9.));if(kg==0)n=min(99,n+1);vec2 p=(f-vec2(.10,.20))/vec2(.36,.60);float t=ji(n/10,p)+ji(n%10,p-vec2(1.22,0.));float su=exp(-pow((zc-fract(T*.16)*15.)*1.1,2.));
  vec3 k=col(q)*.20;return k+t*mix(vec3(.90,.87,.76)*(.13+.95*l),vec3(1.,.95,.80),su*.75);}
 return col(q);}
/* 画ごとに、その画の奥行きで寄せる（場所のちがう画へ移る時も、木のふちが二重にならず、前へ歩いて見える） */
vec2 yz(sampler2D D,vec2 s,float a,float h_){vec2 q=s;for(int i=0;i<5;i++){vec2 c=clamp(q,.001,.999);float iz=.075+.925*(textureLod(D,c,3.2).r*.6+textureLod(D,c,2.).r*.4);q=vec2(.5,h_)+(s-vec2(.5,h_)-K.xy*iz)*(1.-(K.z+a)*(.10+.9*iz));}return clamp(q,.001,.999);}
/* ピントを外す：レンズのぼけのように、まわりの色を丸く集める。半径が0へ向かうと、もとの画へそのまま戻る */
vec3 bk(sampler2D C,vec2 q,float l){vec3 c=textureLod(C,q,l).rgb;float R=Bo*min(17.,7.+V.x*.008);if(R<.4)return c;vec2 e=R/A.zw;float lo=max(l,log2(1.+R*.42*float(textureSize(C,0).x)/A.z));c=vec3(0.);for(int i=0;i<16;i++){float f=float(i),t=f*2.39996;c+=textureLod(C,clamp(q+vec2(cos(t),sin(t))*sqrt((f+.5)/16.)*e,.001,.999),lo).rgb;}return c/16.;}
vec3 kesiki(int m,vec2 q,vec2 s,float ko){if(m==0||m==11){vec2 s0=(s-A.xy)/A.zw;float l=ko*FU;vec3 c=vec3(0.);if(X<1.)c+=bk(C0,yz(D0,s0,Y.x,HO2.x),l)*(1.-X)*(1.-ko*SZ)+(ko*SZ>.004?textureLod(C0,yz(D0,s0,Y.x,HO2.x),4.5).rgb*(1.-X)*ko*SZ:vec3(0.));if(X>0.)c+=bk(C1,yz(D1,s0,Y.y,HO2.y),l)*X*(1.-ko*SZ)+(ko*SZ>.004?textureLod(C1,yz(D1,s0,Y.y,HO2.y),4.5).rgb*X*ko*SZ:vec3(0.));return c*(1.-Kg)*(1.-KO*ko);}
 return sekai(m,q,s)*(1.-.45*Q.w*smoothstep(.42,.16,s.y/V.y))*(1.-(m==10?.93:.62)*ko)*(1.-Kg*.55);}
void main(){Qc=Q.xy;vec2 s=vec2(gl_FragCoord.x,V.y*r-gl_FragCoord.y)/r;vec2 s0=(s-A.xy)/A.zw;
 vec2 q=yose(s0);float z=oku(dep(q));vec3 w=vec3((q-vec2(.5,HO))*vec2(A.z/A.w,1.)*z,z);
 /* 声の届いた所と、まだの所：境目は、奥へひろがる一つのなめらかな光の輪 */
 float L=length((w-O.xyz)*vec3(1.,1.,.92)),t=O.w-L,ha=.16+L*.05,f=M.x==M.y?1.:smoothstep(-ha,ha,t);float ko=kokage(s);
 vec3 k=f<=0.?kesiki(M.x,q,s,ko):f>=1.?kesiki(M.y,q,s,ko):mix(kesiki(M.x,q,s,ko),kesiki(M.y,q,s,ko),f);
 if(M.x!=M.y)k+=vec3(1.,.93,.76)*exp(-pow(t/(ha*1.5),2.))*.34*smoothstep(26.,10.,O.w);
 /* のぞき窓：その子のまわりだけ、その子の世界が先に見えている。ふちは、しずくのように景色を曲げる */
 for(int i=0;i<20;i++){if(i>=Nn)break;vec4 n=N[i];vec2 v=s-n.xy;float l=max(abs(v.x),abs(v.y));/*shikaku*/if(n.z<2.||l>n.z+1.)continue;vec2 s2=s;Qc=yose((n.xy-A.xy)/A.zw);Mw=1.;
  vec3 b=kesiki(int(n.w+.5),yose((s2-A.xy)/A.zw),s2,ko*.4);
  /* 石のわくの影が、上と右から落ちる */b*=mix(.50,1.,smoothstep(0.,15.,v.y+n.z))*mix(.72,1.,smoothstep(0.,9.,n.z-v.x));k=mix(k,b,smoothstep(n.z+.5,n.z-.5,l));}
 o=vec4(k,1.);}`;
const tsukuru=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}};
const Km=tsukuru(vs,fs),va=gl.createVertexArray();gl.bindVertexArray(va);
/* 画と奥行き */
const tex=b=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);for(const[a,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.generateMipmap(gl.TEXTURE_2D);return t};
/* 章ごとの画の並び。window.NARABI＝[{sho,na,pc:[avif,webp],sp:[…],oku:[pc,sp],ho,zb,mono}]。na だけの時は、いつもの置き場（img/）から。
   nagaku＝同じ場所の画（光だけがちがう）：頁の頭から終わりまで、ゆっくり混ぜる。ないと、章のさかいで、前へ歩いて移る */
const NB=(window.NARABI||[{na:'hare',sho:TOP?'#tobira':'body',nagaku:1},{na:'yuu',sho:'#workshop',nagaku:1}]),NBn=Object.fromEntries(NB.map(q=>[q.na,q]));
const hoN=n=>{const h=NBn[n]?.ho;return(Array.isArray(h)?h[+SP]:h)||HOR},hoI=()=>hoN(IM.a)+(hoN(IM.b)-hoN(IM.a))*IM.X;
const E={},toru=async n=>{const q=NBn[n]||{na:n},g=async f=>{const a=await fetch(f);if(!a.ok)throw f;return createImageBitmap(await a.blob())},k=SP?'sp':'pc',[a,b]=q[k]||[NE+`img/${n}_${SP?'sp_900.avif':'pc_2160.avif'}`,NE+`img/${n}_${SP?'sp_600':'pc_1440'}.webp`];return Promise.all([g(a).catch(()=>g(b)),g(q.oku?.[+SP]||NE+`img/oku/${n}_${k}.webp`)])};
const yomu=async n=>{if(E[n])return;const e=E[n]={};try{const[a,d]=await toru(n),ma=async()=>{while(performance.now()<(window.__OMOI||0))await new Promise(f=>setTimeout(f,30))};await ma();e.b=a.width/a.height;gl.activeTexture(gl.TEXTURE5);e.c=tex(a);await new Promise(f=>setTimeout(f));await ma();gl.activeTexture(gl.TEXTURE5);e.d=tex(d);e.ok=1;a.close();d.close();ugo=1}catch(x){delete E[n];throw x}};
const suteru=n=>{const e=E[n];if(!e?.ok)return;gl.deleteTexture(e.c);gl.deleteTexture(e.d);delete E[n]};
let W=0,H=0,r=1,ugo=1,hi=1;const nao=()=>{const w=innerWidth;if(!SP||w!==W||!H)H=SP?Math.max(innerHeight,c.offsetHeight||0):innerHeight;W=w;r=Math.min(SP?2:1.5,devicePixelRatio||1)*hi;c.width=Math.round(W*r);c.height=Math.round(H*r);gl.viewport(0,0,c.width,c.height);ugo=1};
nao();addEventListener('resize',nao);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
/* ── 声 */
let m0=0,m1=0,kt=-1e9,ox=0,oy=.45,oz=1.6,lx=.5,ly=.35,kaeri=0;
const RAD=n=>{const x=Math.max(0,n-kt)/1000;return yasumu?99:x*x*7.5+x*3.2};
const moto=(px,py)=>{const a=ari();const q=[(px-a[0])/a[2],(py-a[1])/a[3]],z=Math.min(6,Math.max(1,.495/Math.max(.08,q[1]-hoI())));ox=(q[0]-.5)*a[2]/a[3]*z;oy=(q[1]-hoI())*z;oz=z};
let sage=0,koori=0,Tk=0,Td=0;/* nokosu＝札の章で、背景だけを変えている間 */
window.SANDO={nokosu:0,/* その章の画の、消失点の高さ */ho(e){let n=NB[0].na;for(const q of NB){const s=$(q.sho);if(s&&(s===e||s.contains(e)||s.compareDocumentPosition(e)&4))n=q.na}return hoN(n)},hello(m,px,py){if(m===m1)return;koori=0;const n=performance.now();if(RAD(n)>9||1){m0=m1}m1=m;kt=n;th=n;moto(px??W/2,py??H*.85);ugo=1;R.classList.toggle('kawatta',!!m)},modoru(px,py){if(m1===11){m0=11;m1=0;kt=performance.now();moto(px??W/2,py??H*.85);ugo=1;return}this.hello(0,px,py)},get ima(){return m1},yure(){th=performance.now()},
 /* こびっとに触れた時：足もとから、光の輪だけが、すぐにひろがる。世界そのものは fureru.js が、その内がわに描く */
 hikari(px,py){m0=0;m1=11;kt=performance.now();moto(px,py);ugo=1},yomu:toru,
 ima_(){return{a:IM.a,b:IM.b,X:IM.X,za:IM.za,zb_:IM.zb,vz,qx,qy,kg:vg,Jr,Ja,chikai:IM.chikai,ho:hoI(),ho2:[hoN(IM.a),hoN(IM.b)],zb:NBn[IM.a]?.zb?.[+SP],mono:NBn[IM.a]?.mono?.[+SP]}}};
const IM={a:NB[0].na,b:NB[0].na,X:0,za:0,zb:0,chikai:[]};
const ari=()=>{const b=E[IM.a]?.b||(SP?.5:1.6),k=Math.max(W/b,H);return[(W-b*k)/2,(H-k)/2,b*k,k]};
let px=0,py=0,qx=0,qy=0;addEventListener('pointermove',e=>{lx=e.clientX;ly=e.clientY;sawa=performance.now();if(e.pointerType==='touch')return;px=e.clientX/W-.5;py=e.clientY/H-.5},{passive:true});let sawa=-1e9,gx=0,gy=0;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const N0=NB[0].na,N1=NB[1]?.na;yomu(N0).catch(e=>{console.warn(e)});let saki=0;/* ふたつ目からは、冒頭が動きだしてから */{let z=0;const f=()=>{if(z++)return;saki=1;N1&&yomu(N1).catch(()=>{})};if($('#tobira')&&document.querySelector('script[src*="js/kobito.js"]')){addEventListener('kobito',()=>setTimeout(f,300),{once:true});addEventListener('scroll',f,{once:true,passive:true});setTimeout(f,6000)}else setTimeout(f,900)}
/* 章：[入り口, 光（0 朝 → 1 夕）, 影]。章から章へ、少しずつ移る */
const T1=$('#tobira'),SHO=(TOP?[['#tobira',0,0],['#sengen',.08,0],['#kaihatsu',.17,0],['#workshop',1,0],['#contact',1,.02]]:T1?[['#tobira',0,0],['#sengen',.08,.20],['#kobitto',.12,.14],['#kaihatsu',.17,.15],['#sakuhin',.22,.16],['#game',.34,.16],['#shippitsu',.46,.16],['#kenkyu',.58,.16],['#seisaku',.70,.15],['#ongaku',.82,.15],['#profile',.92,.16],['#workshop',1,.16],['#contact',1,.24]]:[HIRU?['body',0,0]:['body',.8,.36]]).map(([q,x,g])=>({e:$(q),x,g})).filter(s=>s.e);
/* 木陰を落とす字のかたまり */
const JI=HIRU?[]:[...document.querySelectorAll(T1?'#tobira .na,main .sho>header,main .bun,main .sho>h3,main .kyoku,main .li,main .hoka,main .tsugi,main .hito,main #sengen>*,main .towa':'main header,main .fk')];const KW=()=>document.querySelectorAll('.kawari.on:not(.usui)>p,.kawari.on>.kn,.kawari.on .moto');const Jr=new Float32Array(16),Ja=new Float32Array(4),Jb=new Float32Array(4),YOM=new Set(TOP?document.querySelectorAll("main>.sho :is(header.li,.bun,span.li)"):[]);
let mdm=[],vx=0,vz=0,vg=0,t0=-1,mae='',mt=0,oso=16,haya=0;
/* いまの画と、つぎの画。離れた章へ飛んだ時は、そのまま、とけて移る */
const NE_=NB.map(q=>$(q.sho));let ima=0,tk=null;
const narabi=(n,vh)=>{let p=0;const A=NB[0].nagaku;if(A)p=0;else for(let j=1;j<NB.length;j++){const e=NE_[j];if(!e)continue;const y=e.getBoundingClientRect().top/vh;p=Math.max(p,y<1?j-1+ss(1.02,.12,y):0)}
 if(A){IM.a=N0;IM.b=E[N1]?.ok?N1:N0;IM.X=IM.b===N0?0:vx;IM.za=IM.zb=0;IM.chikai=[N0,N1];return}
 const ok=j=>NB[j]&&E[NB[j].na]?.ok,i=Math.round(p),saki_=[...new Set([i,p>=i?i+1:i-1,i+1,i-1])].filter(j=>NB[j]);if(saki||i>0)for(const j of saki_){const m=NB[j].na;if(!E[m])yomu(m).catch(()=>{});if(!E[m]?.ok)break}IM.chikai=saki_.map(j=>NB[j].na);
 for(const m in E)if(!NB.some((q,j)=>q.na===m&&Math.abs(j-p)<2.6)&&m!==IM.a&&m!==IM.b)suteru(m);
 if(!tk&&i!==ima&&Math.abs(p-ima)>.56&&ok(i))tk={i,t:n};let k=0;if(tk){k=yasumu?1:cl((n-tk.t)/900);if(k>=1||!ok(ima)){ima=tk.i;tk=null;k=0}}
 IM.a=NB[ima].na;IM.b=tk?NB[tk.i].na:IM.a;IM.X=k*k*(3-2*k);IM.za=IM.zb=0};
const wa=n=>{requestAnimationFrame(wa);if(performance.now()<(window.__HIKAE||0))return;if(document.hidden){mt=0;return}const dt=mt?Math.min(60,n-mt):16;mt=n;if(!E[IM.a]?.ok)return;/* 細かさを下げるのは、描く直前に。描いたあとに幅を変えると、画が消えて黒くなる */if(sage){sage=0;nao()}if(t0<0){t0=n;R.classList.add('deta')}
 qx+=(px-qx)*.06;qy+=(py-qy)*.06;const vh=H,mo=(a,b,k)=>Math.abs(b-a)<4e-4?b:a+(b-a)*(1-Math.exp(-dt/1000*k));
 /* いまどの章の、どこを歩いているか：光と影は、つぎの章の値へ向かって少しずつ。歩みは、頁の頭から終わりまで一続き */
 let i=0;const Y=SHO.map(s=>s.e.getBoundingClientRect().top/vh);for(let j=1;j<SHO.length;j++)if(Y[j]<.52)i=j;
 const s=SHO[i],z=SHO[i+1]||s,a0=i?.52-Y[i]:-Y[0],a1=(SHO[i+1]?Y[i+1]:Y[i]+s.e.offsetHeight/vh)-.52,su=cl(a0/Math.max(.01,a0+a1)),mz=(a,b)=>a+(b-a)*su,yuku=cl(scrollY/Math.max(1,document.documentElement.scrollHeight-vh));
 const r1=T1?Y[0]+T1.offsetHeight/vh:-9;
 vx=mo(vx,E[N1]?.ok?mz(s.x,z.x):0,5);vg=mo(vg,mz(s.g,z.g),5);vz=mo(vz,yasumu?0:.05*ss(0,1,scrollY/vh)+.10*yuku,7);narabi(n,vh);
 if((m0||m1)&&m1!==11&&m0!==11&&!SANDO.nokosu&&(!T1||r1<.62)){m0=m1=0;kt=-1e9;R.classList.remove('kawatta')}const ta=RAD(n),yu=ta<34&&m0!==m1;if(!yu)m0=m1;if(!yu&&!m1)SANDO.nokosu=0;const NK=SANDO.nokosu||m1===11||m0===11;let ugoku=yu||m1&&m1!==11;if(NK&&SP&&m1&&m1!==11&&!yu&&!yasumu){const x=n/1000-Td;if(!koori&&n-kt>5000&&(m1!==2||Math.abs(x*.36%1-.92)<.03)){koori=1;Tk=x}if(koori){Td=n/1000-Tk;ugoku=0}}
 let q=0;Ja.fill(0);Jb.fill(0);for(const e of m1&&!NK?KW():JI){const g=e.getBoundingClientRect();if(g.bottom<-120||g.top>vh+120||!g.width)continue;const yb=YOM.has(e)?ss(1,.62,g.top/vh):0;if(yb>Jb[Math.min(q,3)])Jb[Math.min(q,3)]=yb;if(q<4){Jr.set([g.left,g.top,g.right,g.bottom],q*4);Ja[q++]=m1&&!NK?2:e.parentNode===T1?.72:1}else{const o=12;Jr[o]=Math.min(Jr[o],g.left);Jr[o+1]=Math.min(Jr[o+1],g.top);Jr[o+2]=Math.max(Jr[o+2],g.right);Jr[o+3]=Math.max(Jr[o+3],g.bottom)}}
 const k=[qx.toFixed(3),qy.toFixed(3),vg.toFixed(3),vx.toFixed(3),vz.toFixed(4),W,H,IM.a,IM.b,IM.X.toFixed(3),IM.za.toFixed(3),q&&scrollY|0,m1].join();const MD=(window.SANDO.mado||[]).slice(0,20),bubun=!ugoku&&!ugo&&k===mae;if(window.__ZEN){mae='';return}/* 全部が、触れた子の世界になっている間は、描かない */if(bubun&&!MD.length&&!mdm.length)return;mae=k;ugo=0;
 const a=ari();if(n-sawa>2600){gx=mo(gx,W*(.5+.30*Math.sin(n/2300)),1.6);gy=mo(gy,H*(.40+.14*Math.sin(n/1700)),1.6)}else{gx=mo(gx,lx,9);gy=mo(gy,ly,9)}
 const g=yasumu?0:1,t=[E[IM.a],E[IM.b]?.ok?E[IM.b]:E[IM.a]],T=yasumu?3:(n/1000-Td)%3600;[t[0].c,t[0].d,t[1].c,t[1].d].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
 const kyo=u=>{gl.uniform2f(u.V,W,H);gl.uniform1f(u.r,r);gl.uniform1f(u.T,T);gl.uniform1f(u.X,IM.X);gl.uniform2f(u.HO2,hoN(IM.a),hoN(IM.b));gl.uniform2f(u.Y,IM.za,IM.zb);gl.uniform1f(u.Kg,vg);gl.uniform4f(u.A,...a);gl.uniform3f(u.K,qx*.022*g,qy*.010*g,vz);gl.uniform4fv(u.J,Jr);gl.uniform1fv(u.Ja,Ja);gl.uniform1fv(u.Jb,Jb);gl.uniform1i(u.C0,0);gl.uniform1i(u.D0,1);gl.uniform1i(u.C1,2);gl.uniform1i(u.D1,3)};
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(va);{const u=Km.u;gl.useProgram(Km.p);kyo(u);gl.uniform4f(u.O,ox,oy,oz,ta);gl.uniform2i(u.M,m0,m1);gl.uniform4f(u.Q,(gx-a[0])/a[2],(gy-a[1])/a[3],0,1);gl.uniform1i(u.Nn,MD.length);if(MD.length)gl.uniform4fv(u.N,MD.flatMap(q=>[q.x,q.y,q.r,q.m]));
  /* 景色が止まっている間は、窓のまわりだけを描き直す（軽い） */
  const ku=MD.map(q=>[q.x,q.y,q.r+11,q.k]);if(bubun){gl.enable(gl.SCISSOR_TEST);for(const q of[...ku,...mdm.filter(o=>!ku.some(q=>q[3]===o[3]&&Math.hypot(q[0]-o[0],q[1]-o[1])+o[2]<=q[2]))]){const x=Math.floor((q[0]-q[2])*r),y=Math.floor((H-q[1]-q[2])*r),d=Math.ceil(q[2]*2*r)+2;gl.scissor(x,y,d,d);gl.drawArrays(gl.TRIANGLES,0,3)}gl.disable(gl.SCISSOR_TEST)}else gl.drawArrays(gl.TRIANGLES,0,3);mdm=ku}
 if(ugoku&&n>3500){oso=oso*.95+dt*.05;if(oso>22&&hi>.5&&n-haya>1400){hi*=.82;haya=n;sage=1}}};
/* ── 章の印つきで開いた時 */if(location.hash.length>1&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){/* なめらかな送りが、読み込みの途中で切れることがある（Safari）。読み終えたら、章の頭へ */
 let te=0;const t=()=>te=1,E2=['wheel','touchstart','keydown'];for(const e of E2)addEventListener(e,t,{once:true,passive:true});R.style.scrollBehavior='auto';
 const f=()=>requestAnimationFrame(()=>{if(!te)try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()}catch{}requestAnimationFrame(()=>R.style.scrollBehavior='')});document.readyState==='complete'?f():addEventListener('load',f,{once:true})}
/* 頁の終わりでは、道も一緒に送る（下の行列が、木の途中でなく道の上に立つ） */
const FT=$('footer.mt-soko');if(FT){let od=0;const okuru=()=>{const y=Math.max(0,Math.round(innerHeight-FT.getBoundingClientRect().top)),k=document.getElementById('kk-c');if(y===od&&!y)return;od=y;for(const e of[c,k])if(e)e.style.transform=y?`translateY(${-y}px)`:''};addEventListener('scroll',okuru,{passive:true});addEventListener('resize',okuru);okuru()}
c.addEventListener('webglcontextlost',()=>{R.classList.add('hira');c.remove()});requestAnimationFrame(wa)})();
