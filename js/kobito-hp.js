/* 碧と、手伝うこびとたち
   冒頭の碧の足もとに立つ。見えているあいだだけ動く。 */
const D2=Math.PI/180,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RT={idx:{},nk:{}};
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const gyo=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);return[a*c*s,(-a*d*e+b*f)*s,(a*d*f+b*e)*s,x,d*s,c*e*s,-c*f*s,y,-b*c*s,(b*d*e+a*f)*s,(-b*d*f+a*e)*s,z]};
const kf=(u,...a)=>{for(let i=1;i<a.length;i++)if(u<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i],e=(u-p)/(r-p);return q+(s-q)*e*e*(3-2*e)}return a[a.length-1][1]};
const OKISA={mayu:.80,yuzu:.76,zakuro:.72};
class Ko{constructor(k){const d=RT.nk[k];this.k=k;this.kind=d.kind;this.s=OKISA[k]||1;this.hy=d.hy;let pv;if(d.kind==='hito'){const L=this.leg=d.L,h=d.hy;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]}}
   else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
   else pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]};
   this.P=Object.entries(pv).map(([n,p])=>({n,p,ashi:n.startsWith('leg'),r:[0,0,0],w:[0,0,0],x:p[0]-(d.kind==='hito'?.5:0)}));this.Q=Object.fromEntries(this.P.map(p=>[p.n,p]));this.mz=this.mr=this.uz=this.le=this.kt=0}
 r(n,x=0,y=0,z=0){const p=this.Q[n];if(p)p.w=[x*D2,z*D2,-y*D2]}
 pose(dt,a,t,ph,look){const h=this.kind,{sin,cos,abs,max,min,PI}=Math;for(const p of this.P)p.w=[0,0,0];let mz=0,mr=0,uz=0,le=0,kt=0,k=16;const b2=sin(t*PI);this.act=a;
  if(a==='aruku'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-34*A);this.r('legR',34*A);this.r('armL',26*A);this.r('armR',-26*A);uz=.6*B;this.r('head',0,-4*A,3*A);le=4}
    else if(h==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-32*sin(p+q*TAU));uz=.7*B;this.r('head',3*sin(p*2),0,2.5*A);this.r('tail',0,14*A,18*A)}
    else{const j=max(0,A);mz=3.6*j;this.r('wingL',0,-42*j);this.r('wingR',0,42*j);this.r('head',-6*j);this.r('legL',30*j);this.r('legR',30*j)}}
  else if(a==='tatsu'){uz=.2*b2;this.r('armL',2);this.r('head',0,2.4*b2);this.r('tail',0,20*b2);this.r('wingL',0,-3*b2);this.r('wingR',0,3*b2)}
  else if(a==='tefuri'){const b=sin(t*TAU*1.9);this.r('armR',0,-(150+20*b));this.r('head',0,7);this.r('tail',0,28*b);if(h!=='hito'){this.r('legFR',-70-18*b);this.r('head',-6,8*b)}this.r('wingL',0,-60-30*b);this.r('wingR',0,60+30*b)}
  else if(a==='suwaru'||a==='yomu'){if(h==='hito'){this.r('legL',-88+8*b2);this.r('legR',-88-8*b2);mz=-(this.leg-1.2);this.r('head',0,3*b2);this.r('armL',-24);this.r('armR',-24);if(a==='yomu'){this.r('armL',-66,8);this.r('armR',-66,-8);this.r('head',14+3*b2,0,4*sin(t*1.3))}}else if(h==='yotsu'){this.r('legFL',-80);this.r('legFR',-80);this.r('legBL',80);this.r('legBR',80);mz=-1.9;this.r('head',6+2*b2);this.r('tail',0,0,60)}else mz=-.8}
  else if(a==='tataku'){const u=(t*1.7)%1,e=x=>x*x*(3-2*x),s=u<.55?e(u/.55):1-e(clamp((u-.55)/.18,0,1));this.r('armR',-30-120*s);this.r('armL',-30-40*s);this.r('head',10-12*s);uz=.6*s;k=34}
  else if(a==='tobu'){const j=abs(sin(t*PI*1.9));k=40;mz=7*j;this.r('armL',0,150*j);this.r('armR',0,-150*j);this.r('legL',-20*j);this.r('legR',24*j);for(const n of['legFL','legFR'])this.r(n,-40*j);for(const n of['legBL','legBR'])this.r(n,40*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j);this.r('head',-8*j)}
  else if(a==='odoru'){const u=sin(t*TAU*1.15),j=abs(cos(t*TAU*1.15));k=30;mz=2.4*j;this.r('armL',0,70+60*u);this.r('armR',0,-70+60*u);this.r('head',0,12*u);this.r('legL',0,10*u);this.r('legR',0,10*u);this.r('tail',0,40*u);this.r('wingL',0,-60*j);this.r('wingR',0,60*j)}
  else if(a==='hashiru'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-56*A);this.r('legR',56*A);this.r('armL',62*A-14,14);this.r('armR',-62*A-14,-14);uz=1.7*B;le=13;this.r('head',-7,-5*A,3*A)}else if(h==='yotsu'){const C=sin(p+.9);for(const n of['legFL','legFR'])this.r(n,-52*A);for(const n of['legBL','legBR'])this.r(n,52*C);mr=7*C;mz=2.2*max(0,A);this.r('head',-5*C);this.r('tail',-26,10*A)}else{mz=7+1.4*A;const f=sin(t*34);this.r('wingL',0,-60-44*f);this.r('wingR',0,60+44*f);le=16;this.r('legL',34);this.r('legR',34)}}
  else if(a==='hakobu'||a==='mochiage'){k=40;const p=ph*TAU,A=a==='hakobu'?sin(p):0,B=a==='hakobu'?abs(cos(p)):.5+.5*sin(t*7);this.r('legL',-32*A);this.r('legR',32*A);const f=a==='hakobu'?0:2.5*sin(t*9);this.r('armL',-12,154+f);this.r('armR',-12,-154+f);this.r('head',4,-2*A);uz=.6*B}
  else if(a==='bon'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-30*A);this.r('legR',30*A);this.r('armL',-72,7);this.r('armR',-72,-7);uz=.5*abs(cos(p));this.r('head',0,-3*A,2*A)}
  else if(a==='banzai'){k=30;const j=abs(sin(t*PI*2.1));mz=6*j;this.r('armL',-20,168+8*j);this.r('armR',-20,-168-8*j);this.r('head',-12,6*sin(t*PI*2.1));this.r('legL',-16*j);this.r('legR',20*j);for(const n of['legFL','legFR'])this.r(n,-50*j);for(const n of['legBL','legBR'])this.r(n,50*j);this.r('tail',-20*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j)}
  else if(a==='osu'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-36*A);this.r('legR',36*A);this.r('armL',-84,5);this.r('armR',-84,-5);le=17;uz=.6*abs(cos(p));this.r('head',-10,0,2*A)}
  else if(a==='noboru'){k=30;const p=ph*TAU,A=sin(p);if(h==='yotsu'){mr=-78;mz=6;for(const n of['legFL','legBR'])this.r(n,-34*A);for(const n of['legFR','legBL'])this.r(n,34*A);this.r('head',24);this.r('tail',-20,12*A)}else{this.r('armL',-146+34*A);this.r('armR',-146-34*A);this.r('legL',-34+30*A);this.r('legR',-34-30*A);this.r('head',-12,4*A)}}
  else if(a==='nuru'){k=26;const u=sin(t*4.6);this.r('armR',-104+42*u,-6);this.r('armL',-34,6);this.r('head',-8+8*u,3*u);uz=.35*(1+u)}
  else if(a==='neru'){k=8;const b=sin(t*1.5);if(h==='hito'){this.r('legL',-86);this.r('legR',-86);mz=-(this.leg-1.2);this.r('armL',-20);this.r('armR',-20);this.r('head',22+6*b,7);le=3+1.4*b}else if(h==='yotsu'){for(const n of['legFL','legFR'])this.r(n,-84);for(const n of['legBL','legBR'])this.r(n,84);mz=-1.9;this.r('head',26+3*b,0,30);this.r('tail',0,0,70)}else{mz=-.8;this.r('head',30+4*b,0,40)}uz=.3*b}
  else if(a==='ashibura'){k=20;this.r('legL',-20+26*sin(t*3.4));this.r('legR',-20-26*sin(t*3.4));mz=-(this.leg-.6);this.r('armL',12,10);this.r('armR',12,-10);this.r('head',0,5*sin(t*1.7))}
  else if(a==='haneru'){k=30;this.r('armL',0,140);this.r('armR',0,-140);this.r('legL',-46);this.r('legR',34);for(const n of['legFL','legFR'])this.r(n,-62);for(const n of['legBL','legBR'])this.r(n,62);this.r('wingL',0,-80);this.r('wingR',0,80);this.r('tail',-30);this.r('head',-8)}
  else if(a==='aizu'){k=26;const u=sin(t*6.2);this.r('armR',0,-(128+34*u));this.r('armL',-122,-16);this.r('head',0,5*u);uz=.4*abs(u)}
  else if(a==='tenohira'){k=14;this.r('armR',0,-(94+1.5*b2));this.r('armL',-6,6);this.r('head',0,24,3*b2);uz=.12*b2}
  else if(a==='bonyari'){k=8;this.r('armL',-150,-12);this.r('head',-16,9);uz=.2*b2}
  else if(a==='nozoku'){k=12;kt=-13-2*b2;le=8;this.r('head',2,-10-6*b2,12*b2);this.r('armR',-60,-20);this.r('armL',-20,14);this.r('tail',0,20*b2)}
  else if(a==='korobu'){k=60;const u=clamp(t/2.5,0,1);mr=kf(u,[0,0],[.12,10],[.26,82],[.32,76],[.38,84],[.62,84],[.78,40],[.92,-5],[1,0]);mz=kf(u,[0,0],[.12,1.4],[.2,2.4],[.26,.2],[.32,.9],[.38,0],[1,0]);const q=kf(u,[0,0],[.12,-60],[.26,-172],[.62,-165],[.82,-60],[1,0]),hd=kf(u,[0,0],[.2,-16],[.38,-8],[.5,-46],[.62,-44],[.82,-10],[1,0]),l=kf(u,[0,0],[.12,34],[.26,14],[.38,0],[.5,-18],[1,0]);if(h==='yotsu')mr*=.4;mz+=(h==='hito'?3:0)*sin(clamp(mr,0,90)*D2);for(const n of['armL','armR','wingL','wingR'])this.r(n,q);this.r('legL',l);this.r('legR',-l*.6);this.r('head',hd)}
  if(this.ude&&(a==='tatsu'||a==='tobu'||a==='aruku'))this.r('armR',this.ude[0]+3*b2,this.ude[1]);
  if(this.Q.head)this.Q.head.w[1]+=clamp(look||0,-1.1,1.1);const f=1-Math.exp(-dt*k);for(const p of this.P)for(let i=0;i<3;i++)p.r[i]+=(p.w[i]-p.r[i])*(i===1?min(1,f*.6+.02):f);this.mz+=(mz-this.mz)*f;this.uz+=(uz-this.uz)*f;this.mr+=(mr*D2-this.mr)*f;this.le+=(le*D2-this.le)*f;this.kt+=(kt*D2-this.kt)*f}
 katati(x,z,yaw,u,y=0){const o=[],mid=kake(gyo(x,y,z,0,yaw,0,u*this.s),gyo(0,this.mz,0,this.mr)),up=kake(mid,gyo(0,this.uz,0,this.le,0,this.kt));const M=this.mochi&&{mid,up};for(const p of this.P){const[a,b,c]=p.p,j=kake(p.ashi?mid:up,gyo(p.x,b,c,p.r[0],p.r[1],p.r[2]));if(M)M[p.n]=j;o.push(['n_'+this.k+'_'+p.n,kake(j,[1,0,0,-a,0,1,0,-b,0,0,1,-c])])}if(M)for(const[t,k,m,q]of this.mochi)M[t]&&o.push([k,kake(M[t],m),q]);return o}}

const base=new URL('.',import.meta.url);
const b=await(await fetch(new URL('kobito.bin',base))).arrayBuffer(),hn=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hn))),B=new Uint8Array(b,4+hn);
const V=[],I=[],G={},AO=[.6,.78,.91,1],hex=h=>[0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2);
const kata=(n,f)=>{const s=I.length;f();G[n]=[s,I.length-s]};
const yomu=(out,name,iro,flip,futa)=>kata(out,()=>{const[st,m,lx,ly,lz]=J.idx[name],ana=new Set;for(let j=st;j<st+m;j++){const o=j*6,dr=B[o+3],ao=B[o+4],ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,h=iro(J.pal[B[o+5]],B[o],B[o+1],B[o+2]);if(!h){if(futa&&B[o+1]==11)ana.add(B[o]+','+B[o+2]);continue}const c=hex(h),q=V.length/9,a4=[],f=.97+((B[o]*7+B[o+1]*13+B[o+2]*5)%7)*.01;
  for(let e=0;e<4;e++){const r=[B[o],B[o+1],B[o+2]],a=ao>>(e*2)&3,n=[0,0,0];r[ax]+=sg;r[u]+=e==1||e==2?1:0;r[t]+=e>1?1:0;n[ax]=sg?1:-1;let X=r[0]+lx;if(flip){X=1-X;n[0]*=-1}a4.push(a);const g=AO[a]*f;V.push(X,r[1]+ly,r[2]+lz,...n,c[0]*g,c[1]*g,c[2]*g)}
  I.push(...(a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3]).map(e=>q+e))}
  for(const e of ana){const[x,z]=e.split(',').map(Number),q=V.length/9,c=hex(futa);for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]])V.push(x+a+lx,11+ly,z+b+lz,0,1,0,...c);I.push(q,q+1,q+2,q,q+2,q+3)}});
const FC=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
const hako=(out,l)=>kata(out,()=>{for(const[x,y,z,w,h,d,co]of l){const c=hex(co),p=[x,y,z],s=[w,h,d];for(const[ax,sg]of FC){const u=(ax+1)%3,t=(ax+2)%3,q=V.length/9;for(let e=0;e<4;e++){const r=[...p],n=[0,0,0];if(sg>0)r[ax]+=s[ax];if(e==1||e==2)r[u]+=s[u];if(e>1)r[t]+=s[t];n[ax]=sg;V.push(...r,...n,...c)}I.push(q,q+1,q+2,q,q+2,q+3)}}});
/* ── 四人。碧とおそろいの濃い緑の襟が、手伝いのしるし */
const ERI='1d4a42',KINARI='efe4d0',HADA=new Set(['f6cca2','f09c84','dea87e']),ME='1e2a30';
const HITO={
 aoi:{moto:'shizuku',kami:y=>y>8?'1f5a4e':y>6?'2b7a68':y>3?'3fa087':y>1?'69c19c':'9bd9a0',fuku:KINARI,me:['2f8f78','14413a'],suso:1,musubi:1},
 megane:{moto:'konomi',kami:()=>'2d2a30',fuku:'c99a4a'},
 mimi:{moto:'tsugi',kami:()=>'6b432b',fuku:'44648c'},
 akari:{moto:'tane',kami:()=>'8a5a34',fuku:'c4643f'}};
for(const k in HITO){const h=HITO[k],m='n_'+h.moto+'_',top=J.idx[m+'body'][6]-1;RT.nk[k]=J.nk[h.moto];
 const kc=J.pal.at?null:null,cnt={};{const[s,n]=J.idx[m+'head'];for(let j=s;j<s+n;j++){const c=J.pal[B[j*6+5]];if(!HADA.has(c)&&c!=ME)cnt[c]=(cnt[c]||0)+1}}const kami=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
 yomu('n_'+k+'_head',m+'head',(c,x,y)=>(h.musubi&&y>10)||c=='c0543c'||c=='f6f0ea'?null:c==kami?h.kami(y):c==ME?(h.me?h.me[y==4?0:1]:c):HADA.has(c)?c:ERI,false,h.musubi&&h.kami(10));
 yomu('n_'+k+'_body',m+'body',(c,x,y)=>HADA.has(c)?c:y>=top-(top>4?1:0)?ERI:h.fuku);
 const ude=(c,x,y)=>HADA.has(c)?c:(y==1||(k=='aoi'&&y>=5))?ERI:h.fuku;yomu('n_'+k+'_armR',m+'armR',ude);yomu('n_'+k+'_armL',m+'armR',ude,true);
 for(const s of['legL','legR'])yomu('n_'+k+'_'+s,m+s,(c,x,y)=>k=='aoi'?'26282a':y<1?'2a2522':'4a4640')}
hako('suso',[[-3.05,6,-2.05,7.1,1,5.1,KINARI],[-3.6,4.4,-2.6,8.2,1.7,6.2,KINARI],[-4.1,2.9,-3.1,9.2,1.6,7.2,'a9cdb8'],[-4.5,1.4,-3.5,10,1.6,8,'4f9a83']]);
const KU='39434b',kake1=(x,y,z)=>[[x,y,z,3.4,.5,.5,KU],[x,y+2.6,z,3.4,.5,.5,KU],[x,y,z,.5,3.1,.5,KU],[x+2.9,y,z,.5,3.1,.5,KU]];
hako('megane',[...kake1(-3.2,14.6,6.1),...kake1(.8,14.6,6.1),[-.2,16,6.1,1.4,.5,.5,KU],[-5.4,16.6,.5,.5,.6,5.9,KU],[5.9,16.6,.5,.5,.6,5.9,KU]]);
hako('phone',[[-6.2,17,-.6,.9,7,1.6,KINARI],[6.3,17,-.6,.9,7,1.6,KINARI],[-6.2,23.6,-.6,13.4,1,1.6,KINARI],[-7,13.4,-1.9,1.9,5,4.2,KINARI],[6.1,13.4,-1.9,1.9,5,4.2,KINARI],[-7.3,14.6,-.9,.4,2.6,2.2,'3fa087'],[7.9,14.6,-.9,.4,2.6,2.2,'3fa087']]);
hako('lantern',[[-1.5,-6,-1.5,3,.6,3,KU],[-1.1,-5.4,-1.1,2.2,2.8,2.2,'ffd98a'],[-1.5,-2.6,-1.5,3,.6,3,KU],[-.8,-2,-.8,1.6,.6,1.6,KU],[-.2,-1.4,-.2,.4,1.6,.4,KU]]);
kata('ha',()=>{const nx=64,nz=8,q=V.length/9,S=2*nz+1,c=hex('b9835f');for(let i=0;i<=nx;i++)for(let j=-nz;j<=nz;j++){const u=i/nx,v=j/nz,a=Math.abs(v),e=u<.1?0:(u-.1)/.9,h=e<=0?0:Math.pow(Math.sin(Math.PI*Math.pow(e,.68)),.85)*.2,w=(h*(1+.09*((e*15)%1)*(e<.97?1:0)))+.007,f=(e*8-a*1.7+20)%1,m=j===0||e<=0?.62:f<.2&&a<.94?.76:1,s=m*(.93+.12*Math.sin(u*11+v*4)+(a>.85?-.1:0));V.push(u-.5,.07*v*v*(h>0?1:0)-.22*(u-.5)**2+.03*Math.sin(u*7)*v,v*w,-(u-.5)*.4,1,-v*.4,c[0]*s,c[1]*s,c[2]*s)}for(let i=0;i<nx;i++)for(let j=0;j<S-1;j++){const a=q+i*S+j;I.push(a,a+1,a+S,a+1,a+S+1,a+S)}});
/* ── 描く */
const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
if(!gl)await new Promise(()=>{});
let kire=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();kire=true});
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x},P=gl.createProgram();
/* 光：景色の朝日（あたたかい）と、空の照り返し（青い）。影は太陽から見た深さの紙で受ける。m＝置く場所 S＝太陽から見た行列 */
gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform vec4 m[3],S[3];uniform vec4 cam,s,yu;uniform float k;out vec3 vc,vn,vw,va;
void main(){vec4 p=vec4(a,1.);vec3 w=k>1.5?vec3(mix(yu.x,yu.y,a.x),0.,mix(yu.z,yu.w,a.y)):vec3(dot(m[0],p),dot(m[1],p),dot(m[2],p));
vn=k>1.5?vec3(0.,1.,0.):vec3(dot(m[0].xyz,n),dot(m[1].xyz,n),dot(m[2].xyz,n));vc=c;vw=w;va=a;
if(k==1.){vec4 q=vec4(w,1.);gl_Position=vec4(dot(S[0],q),dot(S[1],q),dot(S[2],q),1.);return;}
float Z=s.w-w.z;/* cam＝中心x,地平y,焦点,目の高さ（px,px,px,m） */vec2 e=vec2(cam.x+cam.z*w.x/Z,cam.y+cam.z*(cam.w-w.y)/Z);gl_Position=vec4((e.x/s.x*2.-1.)*Z,(1.-e.y/s.y*2.)*Z,(Z*1.02-.4),Z);}`));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler2D;in vec3 vc,vn,vw,va;uniform vec4 S[3];uniform vec3 L;uniform float k,al,hh,fuka,ex;uniform sampler2D T;out vec4 o;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 iti(vec3 w){vec4 q=vec4(w,1.);return vec3(dot(S[0],q),dot(S[1],q),dot(S[2],q))*.5+.5;}
const vec2 E[12]=vec2[12](vec2(-.33,-.41),vec2(-.84,-.07),vec2(-.70,.46),vec2(-.20,.62),vec2(.96,-.19),vec2(.47,-.48),vec2(.52,.77),vec2(.19,-.89),vec2(.51,.06),vec2(-.32,-.93),vec2(.09,.12),vec2(-.79,-.60));
void main(){if(k==1.){o=vec4(1.);return;}
if(k>1.5){vec3 q=iti(vw);float n=0.,d=0.;for(int i=0;i<12;i++){float z=textureLod(T,q.xy+E[i]*.022/hh,0.).r;if(z<q.z-.0004){n++;d+=q.z-z;}}if(n<.5)discard;
 d=d/n*fuka;float R=clamp(d*.035,.0022,.03)/hh,a=0.;for(int i=0;i<12;i++)a+=step(textureLod(T,q.xy+E[i]*R,0.).r,q.z-.0004);a=a/12.*al*(1.+.45*exp(-d/.05));a=min(a,.86);o=vec4(vec3(.035,.062,.125)*a,a);return;}
vec3 N=normalize(vn);float d=max(dot(N,L),0.),g=ns(va*4.3)*.5+ns(va*9.7)*.5;vec3 q=iti(vw+N*.0035);float a=0.;for(int i=0;i<8;i++)a+=step(q.z-.0012,textureLod(T,q.xy+E[i]*.0026/hh,0.).r);d*=a/8.;
float y=N.y*.5+.5,ne=smoothstep(-.01,.09,vw.y)*.45+.55;vec3 c=mix(vec3(dot(vc,vec3(.3,.6,.1))),vc,.93)*mix(1.02,.91,smoothstep(.3,.75,g));
vec3 v=c*(vec3(1.22,.95,.66)*d+(vec3(.23,.29,.39)*(.45+.55*y)+vec3(.09,.07,.05)*(1.-y))*ne);o=vec4(pow(v*ex,vec3(.4545)),1.);}`));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw gl.getProgramInfoLog(P);gl.useProgram(P);
const KG=innerWidth<700?1024:1536,ta=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,ta);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,KG,KG,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,ta,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
kata('yuka',()=>{const q=V.length/9;for(const[x,y]of[[0,0],[1,0],[1,1],[0,1]])V.push(x,y,0,0,1,0,0,0,0);I.push(q,q+1,q+2,q,q+2,q+3)});
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
const U=Object.fromEntries(['m','S','cam','s','L','k','al','yu','ex','hh','fuka','T'].map(q=>[q,gl.getUniformLocation(P,q)]));gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const HI=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]},SUN=HI(1.5,1,1.19);
class Hito{constructor(k,u,dan,o={}){Object.assign(this,o);this.k=k;this.u=u;this.dan=dan;this.i=0;this.ko=new Ko(k);[this.x,this.z]=dan[0].p;this.y=o.y||0;this.yaw=dan[0].yaw||0;this.ph=Math.random();if(k=='akari')this.ko.ude=[-72,0];this.owari=dan.at(-1).t+(dan.at(-1).ma||6)}
 step(t,dt){const d=this.dan;t%=this.owari;if(t<this.mt){this.i=0}this.mt=t;while(this.i<d.length-1&&t>=d[this.i+1].t)this.i++;const a=d[this.i];let act=a.a||'tatsu',want=a.yaw??this.yaw;
  if(a.to){const v=a.v||.35,dx=a.to[0]-this.x,dz=a.to[1]-this.z,l=Math.hypot(dx,dz);if(l>v*dt*1.5){this.x+=dx/l*v*dt;this.z+=dz/l*v*dt;want=Math.atan2(dx,dz);this.ph+=v*dt/(this.u*RT.nk[this.k].L*2.5)}else act=a.ato||'tatsu'}
  let dy=want-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*8);this.ko.pose(dt,act,t-a.t,this.ph,a.look||0)}
 katati(){const l=this.ko.katati(this.x,this.z,this.yaw,this.u,this.y),f=n=>l.find(p=>p[0]=='n_'+this.k+'_'+n)?.[1];if(this.k=='aoi')l.push(['suso',f('body')]);if(this.k=='megane')l.push(['megane',f('head')]);if(this.k=='mimi')l.push(['phone',f('head')]);
  if(this.k=='akari'&&!this.te0){const m=f('armR'),h=J.idx.n_tane_armR,X=h[2]+h[5]/2,Y=h[3]+.2,Z=h[4]+h[7]/2,p=[0,1,2].map(r=>m[r*4]*X+m[r*4+1]*Y+m[r*4+2]*Z+m[r*4+3]);l.push(['lantern',gyo(p[0],p[1],p[2],0,this.yaw,0,this.u*.62)])}
  return l}}
class Mono{constructor(n,u,f){this.n=n;this.u=u;this.f=f}step(t){this.t=t}katati(){return[[this.n,gyo(...this.f(this.t||0))]]}}
const DAI=[];
/* 台：置く場所・大きさ・カメラ・出る者 */
function dai(oya,css,fit){const c=document.createElement('canvas');c.className='kb';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;pointer-events:none;'+css;oya.append(c);const d={c,x:c.getContext('2d'),fit,on:false,t:0};d.nao=()=>{d.w=c.clientWidth;d.h=c.clientHeight;const r=Math.min(2,devicePixelRatio||1);c.width=Math.round(d.w*r);c.height=Math.round(d.h*r);d.r=r;Object.assign(d,fit(d.w,d.h));for(let i=0;i<40;i++)for(const q of d.L)q.step(i*.05,.05);d.t=2;kaku(d)};
 new IntersectionObserver(e=>{d.on=e[0].isIntersecting},{rootMargin:'60px'}).observe(c);new ResizeObserver(()=>{if(c.clientWidth!==d.w||c.clientHeight!==d.h)d.nao()}).observe(c);d.nao();DAI.push(d);return d}
function kaku(d){if(kire)return;const W=d.c.width,H=d.c.height;if(!W||!H)return;if(cv.width<W)cv.width=W;if(cv.height<H)cv.height=H;
 const N0=d.sun||SUN,l=d.L.flatMap(q=>q.katati()),mi=d.mi??1,al=d.al??.5,A=HI(N0[0]*mi,N0[1],N0[2]*mi),X=HI(A[2],0,-A[0]),Y=[A[1]*X[2]-A[2]*X[1],A[2]*X[0]-A[0]*X[2],A[0]*X[1]-A[1]*X[0]],dot=(a,p)=>a[0]*p[0]+a[1]*p[1]+a[2]*p[2];
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const[,m]of l){const p=[m[3],m[7],m[11]],a=dot(X,p),b=dot(Y,p);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
 const hh=Math.max(a1-a0,b1-b0)/2+.36,ca=(a0+a1)/2,cb=(b0+b1)/2,F=6,g3=(v,c,e)=>[v[0]/e,v[1]/e,v[2]/e,-c/e];
 gl.uniform4fv(U.S,[...g3(X,ca,hh),...g3(Y,cb,hh),...g3(A.map(v=>-v),0,F)]);gl.uniform1f(U.hh,hh*2);gl.uniform1f(U.fuka,F*2);gl.uniform4f(U.cam,...d.cam);gl.uniform4f(U.s,d.w,d.h,0,d.Z);gl.uniform3f(U.L,...N0);gl.uniform1f(U.al,al);gl.uniform1f(U.ex,d.ex??1);
 const all=y=>{for(const[n,m,z]of l){const g=G[n];if(!g||y&&z)continue;gl.uniform4fv(U.m,m);gl.drawElements(gl.TRIANGLES,g[1],gl.UNSIGNED_INT,g[0]*4)}};
 gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,KG,KG);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.k,1);all(1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,ta);
 gl.viewport(0,0,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(al){const e=.55*mi;gl.uniform1f(U.k,2);gl.uniform4f(U.yu,x0-e-.25,x1+.25,z0-e-.25,z1+.25);gl.enable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const g=G.yuka;gl.drawElements(gl.TRIANGLES,g[1],gl.UNSIGNED_INT,g[0]*4);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)}
 gl.uniform1f(U.k,0);all();d.x.clearRect(0,0,W,H);d.x.drawImage(cv,0,cv.height-H,W,H,0,0,W,H);if(d.ato)d.ato(d)}
const $=s=>document.querySelector(s);
const u=.0135;
/* わちゃわちゃ：二人が葉を運び、途中でひとりが転ぶ。みんなが駆けつけ、持ち上げて万歳、葉のまわりで踊り、また戻す。
   cx,cz＝まん中 w＝半幅 u＝大きさ hata＝運ぶ二人 mawari＝まわりの者 [名, 立つ所x, z] */
function wacha({cx,cz,w,u,hata=['megane','mimi'],mawari=[],ha=1,d=u*26}){
 const g=u*26.5,V=u*24,x0=cx-w,xm=cx-w*.05,x1=cx+w*.8,Ts=.4,Ta=Ts+(xm-x0)/V,Tb=Ta+4.3,Tc=Tb+(x1-xm)/V,Td=Tc+2.4,Te=Td+3.6,T=Te+(x1-x0)/(V*1.5)+.6;
 const ryo=q=>new Hito(hata[q],u,[{t:0,p:[x0-q*g,cz],yaw:1.4,a:'mochiage'},{t:Ts,to:[xm-q*g,cz],v:V,a:'hakobu',ato:'mochiage'},q?{t:Ta,a:'korobu',yaw:1.2}:{t:Ta,a:'tobu',yaw:-1.1},{t:Ta+2.7,a:'mochiage',yaw:q?1.3:-1.3},{t:Tb,to:[x1-q*g,cz],v:V,a:'hakobu',ato:'mochiage'},{t:Tc,a:'mochiage',yaw:.2},{t:Td,a:'odoru',yaw:q?.5:-.5},{t:Te,to:[x0-q*g,cz],v:V*1.5,a:'hakobu',ato:'mochiage',ma:T-Te}]);
 const m=ryo(0),n=ryo(1),L=[m,n];
 if(ha)L.push(new Mono(ha===1?'ha':ha,0,t=>{t%=T;const a=t>Ta&&t<Ta+2.7?clamp((t-Ta)/.3,0,1)*clamp((Ta+2.7-t)/.35,0,1):t>Td&&t<Te?clamp((t-Td)/.4,0,1)*clamp((Te-t)/.4,0,1):0,b=t>Tc&&t<Td?Math.abs(Math.sin((t-Tc)*5.4))*u*4:0;return[(m.x+n.x)/2,u*(24.4-22.6*a)+b,(m.z+n.z)/2+a*u*13,.55*(1-a),a*.5,.04*Math.sin(t*9)*(1-a),u*38]}));
 mawari.forEach(([k,x,z],i)=>{const s=i%2?-1:1,r=w*.55,Z=z??cz,yo=i?xm+g*1.5:xm-g*2.4,F=V*2.6;
  L.push(new Hito(k,u,i?[{t:0,p:[x,Z],yaw:.2,a:'odoru'},{t:1.6,to:[x-r,cz-d],v:F,a:'hashiru',ato:'tobu'},{t:Ta*.62,to:[x,Z],v:F,a:'hashiru',ato:'aizu',yaw:-1},{t:Ta+.3,to:[yo,cz+d*.4],v:F,a:'hashiru',ato:'nozoku'},{t:Ta+2.6,a:'tobu',yaw:-.6},{t:Tb,to:[x1+g*1.1,cz-d*.5],v:F*.55,a:'hashiru',ato:'aizu',yaw:-1.2},{t:Tc,a:'banzai',yaw:0},{t:Td,a:'odoru',yaw:.3},{t:Te+.3,to:[cx-w*.3,cz+d*.8],v:F,a:'hashiru',ato:'haneru'},{t:Te+1.9,to:[x,Z],v:F,a:'hashiru',ato:'tefuri',yaw:0,ma:Math.max(.5,T-Te-1.9)}]
   :[{t:0,p:[x,Z],yaw:.1,a:'tefuri'},{t:2.2,a:'aizu',yaw:-.9},{t:Ta+.2,to:[yo,cz+d*.5],v:F,a:'hashiru',ato:'nozoku',yaw:.9},{t:Ta+2.6,a:'banzai',yaw:.2},{t:Tb,to:[x,Z],v:F*.8,a:'hashiru',ato:'aizu',yaw:-.8},{t:Tc,a:'banzai',yaw:0},{t:Td,a:'odoru',yaw:-.3},{t:Te,a:'tefuri',yaw:.1},{t:Te+2,a:'tobu',yaw:-.5,ma:Math.max(.5,T-Te-2)}]))});
 return L}
function hajimeru(){
 /* 冒頭：写実の碧の足もとに、碧のこびと。二人が葉を運ぶ */
 const top=$('#topAoi'),im=top&&aoiE();
 if(im){const d0=dai($('.sd-stick')||top,'left:0;top:0;width:100%;height:100%;z-index:3',(w,h)=>{const a=im.getBoundingClientRect(),o={left:0,top:0},ppm=a.height/1.6,ashi=a.bottom-o.top-6,f=h*1.07,H=1.42,Z=f/ppm,ax=(a.left+a.width*.62-o.left-w/2)/ppm,sp=w<700,hx=sp?(w*-.183-14)/ppm-.14:ax-.62;
   const L=sp?[...wacha({cx:ax-.80,cz:-1.6,w:.24,u}),new Hito('aoi',u,[{t:0,p:[hx,.12],yaw:.35,a:'aizu'},{t:2.6,a:'tefuri',yaw:.05},{t:5,a:'tobu',yaw:.7},{t:7,a:'odoru',yaw:.2},{t:9.6,a:'banzai',yaw:-.1},{t:12,a:'tefuri',yaw:.1,ma:3}])]
    :wacha({cx:ax-1.95,cz:-.5,w:1.05,u,mawari:[['aoi',hx,.12],['akari',ax+.62,.05]]});
   return{cam:[w/2,ashi-ppm*H,f,H],Z,al:.66,mi:1,L}});
  /* 碧と同じ背景の層に立つ。宣言の石が前へ来る前に、先に退く（葉や頭の先だけ残さない） */
  const kie=()=>{const y=-top.getBoundingClientRect().top/innerHeight,q=clamp((y-.015)/.075,0,1),k=1-q*q*(3-2*q);d0.c.style.opacity=k;d0.c.style.visibility=k?'visible':'hidden';d0.yasumu=!k};kie();addEventListener('scroll',kie,{passive:true})}
}
/* 近づいたら、碧を呼ぶ。冒頭と同じ、息をして髪がゆれる碧 */
const chikaku=(e,f)=>{const o=new IntersectionObserver(r=>{if(r.some(x=>x.isIntersecting)){o.disconnect();f()}},{rootMargin:'900px 0px'});o.observe(e)};
async function aoi(host,oki){const{Ikiru}=await import('./aoi-ikiru.js?v=1226h'),E=new Ikiru(host,'aoi26',{oki,cho:false});if(!E.gl)return null;await E.yomu();E.cv.style.cssText+=';position:absolute;left:0;top:0';E.susumu(.02);E.paint();if(!still)new IntersectionObserver(r=>{r[r.length-1].isIntersecting?E.tsuzuku():E.tomeru()}).observe(host);return E}
/* 六つの道具：枝の上のこびとと、枝の向こうの碧。座標は枝の画の画素（400 で 1） */
function dogu(){const D=$('#s8Stage .dg-dai'),pic=D&&D.querySelector('picture'),bg=D&&D.querySelector('.dg-aoi');if(!pic)return;const SPq=matchMedia('(max-width:760px)');
 chikaku(D,()=>{const nao=()=>{Object.assign(bg.style,{left:0,top:0,right:SPq.matches?0:'-17%',bottom:0})};nao();SPq.addEventListener('change',nao);
  const kg=document.createElement('i');kg.style.cssText='position:absolute;left:0;top:0;width:200px;height:60px;transform-origin:0 0;background:radial-gradient(closest-side,rgba(12,16,24,.62),rgba(12,16,24,.34) 45%,transparent)';bg.append(kg);let km='';
  aoi(bg,()=>{const sp=SPq.matches,k=bg.clientHeight/(sp?2160:1176),o=sp?{x:466*k,y:1441*k,s:385*k}:{x:454*k,y:711*k,s:358*k},m=`translate(${(o.x-o.s*.42).toFixed(1)}px,${(o.y-o.s*.13).toFixed(1)}px) scale(${(o.s/220).toFixed(4)})`;if(m!==km)kg.style.transform=km=m;return o}).then(E=>{if(E)E.cv.style.filter='blur(.6px) brightness(.93) saturate(.92)'}).catch(e=>console.warn('aoi',e));
  const u=.0108,P=(x,y)=>({p:[x/400,0],y:-y/400});
  const michi=(k,a,b,o={})=>{/* 枝の上を行ったり来たり。高さは枝の形にそう */const h=new Hito(k,u,[{t:0,p:[a[0]/400,0],yaw:.4,a:'odoru'},{t:2.4,to:[b[0]/400,0],v:.34,a:'aruku',ato:'nozoku',yaw:1.2},{t:7,a:'tobu',yaw:.2},{t:9,to:[a[0]/400,0],v:.62,a:'hashiru',ato:'aizu',yaw:.6,ma:4}]),st=h.step.bind(h);h.step=(t,dt)=>{st(t,dt);const f=clamp((h.x*400-a[0])/(b[0]-a[0]),0,1);h.y=-(a[1]+(b[1]-a[1])*f+(o.s||0)*4*f*(1-f))/400};return h};
  const d=dai(pic,'left:0;top:0;width:100%;height:100%;z-index:2',(w,h)=>{const sp=SPq.matches,k=h/(sp?2160:1176);let L;
   if(sp)L=[new Hito('aoi',u,[{t:0,p:[330/400,0],yaw:.2,a:'tefuri'},{t:3,a:'odoru'},{t:6,a:'tobu',yaw:-.3},{t:8,a:'banzai',yaw:.1,ma:2.4}],{y:-318/400}),new Hito('megane',u,[{t:0,p:[600/400,0],yaw:1.1,a:'nozoku'},{t:4,a:'aizu',yaw:.2},{t:6,a:'nozoku',yaw:1.2,ma:3}],{y:-541/400}),michi('mimi',[95,998],[205,1046]),new Hito('akari',u,[{t:0,p:[170/400,0],yaw:.3,a:'ashibura',ma:9}],{y:-1474/400})];
   else L=[new Hito('aoi',u,[{t:0,p:[870/400,0],yaw:.2,a:'tefuri'},{t:3,a:'odoru'},{t:6,a:'tobu',yaw:-.3},{t:8,a:'banzai',yaw:.1,ma:2.4}],{y:-296/400}),new Hito('megane',u,[{t:0,p:[1185/400,0],yaw:1.1,a:'nozoku'},{t:4,a:'aizu',yaw:.2},{t:6,a:'nozoku',yaw:1.2,ma:3}],{y:-302/400}),michi('mimi',[790,692],[1120,640],{s:10}),new Hito('akari',u,[{t:0,p:[1945/400,0],yaw:-.3,a:'ashibura',ma:9}],{y:-436/400})];
   return{cam:[0,0,12*400*k,0],Z:12,al:0,L,k}});
  /* 枝にふれる所の影 */
  d.ato=()=>{const x=d.x,r=d.r*d.k;x.save();x.globalCompositeOperation='destination-over';for(const q of d.L){const X=q.x*400*r,Y=(-q.y*400+5)*r,R=38*r;x.save();x.translate(X-8*r,Y);x.scale(1,.2);const g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(18,12,8,.85)');g.addColorStop(.55,'rgba(18,12,8,.55)');g.addColorStop(1,'rgba(18,12,8,0)');x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()}x.restore()};kaku(d)})}
/* Qualiaverse の入り口：道に碧と二人、机の上に二人。場所は、入り口の景色の中の位置（m） */
function iriguchi(){const R=$('#qv-sekai'),st=R&&R.querySelector('.qv-ma'),H=R&&R.querySelector('.qv-hito');if(!H)return;const SPq=matchMedia('(max-width:760px)');
 chikaku(R,async()=>{while(!(window.Qualiaverse&&Qualiaverse.ten([0,14,0])))await new Promise(f=>setTimeout(f,80));
  const Q=p=>Qualiaverse.ten(p),AO=()=>SPq.matches?[1.75,13.6,0]:[3.05,13.4,0],TA=2.5;
  const kage=document.createElement('img');kage.src='img/aoi/aoi_ichi.webp?v=1226h';kage.alt='';kage.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;filter:brightness(0) blur(1.2px);opacity:.42;-webkit-mask-image:linear-gradient(#0000,#000);mask-image:linear-gradient(#0000,#000)';H.append(kage);
  const oki=()=>{const a=Q(AO()),b=Q([AO()[0],AO()[1],TA]);return a&&b?{x:a[2],y:a[3],s:(a[3]-b[3])/1.6}:{x:-999,y:0,s:60}};
  const kg=()=>{const[X,Y]=AO(),a=Q([X,Y,0]),n=1.9,b=Q([X-.6*TA*n,Y-.8*TA*n*.35,0]);if(!a||!b)return;const w=528,h=1116,k=oki().s*1.6/1066,dx=(b[2]-a[2])/1066,dy=(b[3]-a[3])/1066;/* 画の足もと (372,1086) を足に、上向きを影の先へ */kage.style.width=w+'px';kage.style.height=h+'px';kage.style.maxWidth='none';kage.style.transform=`matrix(${k},0,${-dx},${-dy},${a[2]-k*372+dx*1086},${a[3]+dy*1086})`};
  aoi(H,oki).then(E=>{if(E)E.cv.style.filter='brightness(.86) saturate(.9)'}).catch(e=>console.warn('aoi',e));
  const S1=HI(.55,.5,-.35),cam=(d,h,y0,z0)=>()=>{const a=Q([0,y0,z0]),b=Q([1,y0,z0]);if(!a||!b)return false;const f=(b[2]-a[2])*y0;d.cam=[a[2],a[3]-f*h/y0,f,h];kg();return H.classList.contains('on')};
  /* 道の二人：碧のまわりを追いかけっこ */
  const oi=(X,Y,u)=>{const r=u*62,c=(a,b)=>[X+a*r,-Y+b*r],V=u*62,m=(k,s)=>new Hito(k,u,[{t:0,p:c(-1.9-s*.5,.3),yaw:.3,a:s?'odoru':'tefuri'},{t:2.2,to:c(-.2,.5-s*.2),v:V,a:'hashiru',ato:'tobu'},{t:4.4,to:c(1.0-s*.3,-.3),v:V,a:'hashiru',ato:'aizu',yaw:-.8},{t:6.6,to:c(-.9+s*.7,.55),v:V,a:'hashiru',ato:s?'korobu':'tobu'},{t:10,a:s?'tobu':'nozoku',yaw:s?-.4:.9},{t:12,a:'banzai',yaw:.1},{t:14.4,to:c(-1.9-s*.5,.3),v:V,a:'hashiru',ato:'odoru',yaw:.2,ma:4}]);return[m('aoi',0),m('mimi',1)]};
  const d1=dai(H,'left:0;top:0;width:100%;height:100%',()=>({cam:[0,0,900,5.2],Z:0,al:.5,ex:.95,sun:S1,L:oi(AO()[0]-(SPq.matches?1.75:2.3),AO()[1]-.25,SPq.matches?.024:.028)}));d1.mae=cam(d1,5.2,13.4,0);
  /* 机の二人：葉を運ぶ */
  const d2=dai(H,'left:0;top:0;width:100%;height:100%',()=>{const sp=SPq.matches,u=sp?.0058:.0066;return{cam:[0,0,900,1],Z:0,al:.6,ex:.62,sun:S1,L:wacha({cx:sp?-.03:-.36,cz:sp?-2.08:-2.32,w:sp?.2:.34,u,hata:['megane','akari']})}});d2.mae=cam(d2,1,2.3,4.2);
  /* 場所を選んで近づく間は退く。机のメガネとヘッドホンでは、見え方をそろえる */
  const mi=()=>{const s=Qualiaverse.state(),y=s.yubi.find(b=>b.zen&&b.a>.3);H.classList.toggle('on',s.sel<0&&s.zoom[2]<1.03);H.style.filter=!y?'':y.k===1?'grayscale(1) brightness(.42)':y.k===0?'hue-rotate(28deg) saturate(.7)':'grayscale(.5) brightness(.7)';d1.mae();d2.mae()};mi();for(const d of[d1,d2])kaku(d);setInterval(()=>{if(d1.on)mi()},60)})}
const aoiE=()=>['.ta-im','.aoi-cv','.aoi18'].map(q=>[...document.querySelectorAll('#topAoi '+q)]).flat().find(e=>{const r=e.getBoundingClientRect();return r.height>200&&r.height>r.width});
await new Promise(f=>{const n=performance.now(),g=()=>{if(aoiE()||performance.now()-n>8000)f();else setTimeout(g,60)};g()});
hajimeru();dogu();iriguchi();let la=0;const mawasu=n=>{requestAnimationFrame(mawasu);const dt=Math.min(.05,(n-la)/1000);if(n-la<14)return;la=n;if(document.hidden)return;for(const d of DAI)if(d.on&&!d.yasumu&&(!d.mae||d.mae(d))){d.t+=dt;for(const q of d.L)q.step(d.t,dt);kaku(d)}};if(!still)requestAnimationFrame(mawasu);
window.KB={DAI,ok:1};
