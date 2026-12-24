// コウモリ（アブラコウモリ）の飛び方と立体、灯りの虫。素の WebGL2・外の部品なし。© mitsulab
const{sin,cos,min,max,abs,floor,hypot,atan2,PI,exp,sqrt}=Math,TAU=PI*2;
const V={a:(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k],s:(p,k)=>[p[0]*k,p[1]*k,p[2]*k],d:(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],x:(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l:p=>hypot(p[0],p[1],p[2]),n:p=>{const l=hypot(p[0],p[1],p[2])||1;return[p[0]/l,p[1]/l,p[2]/l];},m:(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]};
const kisu=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const nagi=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
export const WA=48;
const DEG=PI/180,K=25,N=WA*K,michis=[];
export async function junbi(base=''){
const b=base instanceof ArrayBuffer?base:await (window.toru||((u,k,o)=>fetch(u,o).then(r=>r[k]())))(base+'michi.bin','arrayBuffer'),H=new Float32Array(b,0,128),D=new Int16Array(b,512);
for(let k=0;k<4;k++){const chi=new Float32Array(N+1),o=k*N*8,h=k*32,mu=[];let s=0;for(let i=0;i<N;i++)chi[i+1]=s+=D[o+i*8+6]/16384;for(let i=0;i<=N;i++)chi[i]*=H[h]/s;for(let i=0;i<H[h+1];i++)mu.push([...H.subarray(h+2+i*8,h+10+i*8)]);michis[k]={D:D.subarray(o,o+N*8),chi,kai:H[h],mu};}
return michi;
}
export function michi(seed){
const{D,chi,kai,mu}=michis[(seed%4+4)%4],CH=[15,-34,5],g=(i,c)=>D[(i+N)%N*8+c];
const h3=(a,b,d,e,f)=>b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a))),d3=(a,b,d,e,f)=>.5*K*(d-a+2*f*(2*a-5*b+4*d-e)+3*f*f*(3*(b-d)+e-a)),ma=(x,y)=>x+(((y-x+32768)%65536+65536)%65536-32768);
return t=>{
const wa=floor(t/WA);t-=wa*WA;const x=t*K,i=min(N-1,floor(x)),f=x-i,p=[],v=[],m=[];for(let c=0;c<3;c++){const q=[g(i-1,c),g(i,c),g(i+1,c),g(i+2,c)];p.push(h3(...q,f)/3200+CH[c]);v.push(d3(...q,f)/3200);}
for(const c of[3,4,5,7]){const b=g(i,c),y=c===3,a=g(i-1,c),d=g(i+1,c),e=g(i+2,c),d1=y?ma(b,d):d;m.push(h3(y?ma(b,a):a,b,d1,y?ma(d1,e):e,f)*(y?TAU/65536:1/16384));}
const h=h3(i?chi[i-1]:chi[N-1]-kai,chi[i],chi[i+1],i+2>N?chi[1]+kai:chi[i+2],f);let owai=0,mushi=null;
for(const[t0,px,py,pz,wx,wy,wz,r]of mu){const s=t0-t,w=s-WA*Math.round(s/WA),y=x=>.05*sin(x*7+r)+.03*sin(x*13+r*2);if(w>-.16){owai=max(owai,w>0?nagi(1-w/1.15):1-nagi(-w/.16));if(w<3.2&&w>=0)mushi=[px-wx*w+y(-w)-y(0),py-wy*w+y(3-w)-y(3),pz-wz*w+y(5-w)-y(5)];}}
return{p,muki:[m[0],m[1],m[2]],ha:h-floor(h),kai:floor(h)+wa*kai,hiraki:m[3],hayasa:V.l(v),v,owai,mushi};
};
}
const wab=(a,x)=>{x=(x-floor(x))*8;const i=floor(x),f=x-i,g=j=>a[(i+j)&7],f2=f*f,f3=f2*f;return(g(7)*(1-3*f+3*f2-f3)+g(0)*(4-6*f2+3*f3)+g(1)*(1+3*f+3*f2-3*f3)+g(2)*f3)/6;};
const UDE=[58,38,5,-25,-42,-30,6,46],TATAMI=[.12,-.04,-.04,0,.2,.66,.95,.58],YUBI=[.06,-.04,-.04,-.02,.1,.56,1.05,.62],TE=[4,15,14,9,-6,-42,-60,-26],NEJI_U=[5,0,-3,0,7,15,14,9],NEJI_T=[4,-16,-21,-15,2,30,38,18],FUKU=[.45,1.02,1.12,.9,.3,-.2,-.22,.05],TARU=[.1,0,0,0,.25,.75,1.05,.6];
const mawasu=(p,k,a)=>{const c=cos(a),s=sin(a),x=V.x(k,p),d=V.d(k,p)*(1-c);return[p[0]*c+x[0]*s+k[0]*d,p[1]*c+x[1]*s+k[1]*d,p[2]*c+x[2]*s+k[2]*d];};
const kiru=(P,n=9)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+V.l(V.a(P[i],P[i-1],-1)));const T=L[L.length-1]||1,R=[];for(let j=0,i=1;j<n;j++){const s=T*j/(n-1);while(i<P.length-1&&L[i]<s)i++;R.push(V.m(P[i-1],P[i],(s-L[i-1])/(L[i]-L[i-1]||1)));}return R;};
const mix=(a,b,t)=>a+(b-a)*t,SEN=12;
export function kata(ha,hiraki=1,g=1,o={}){
const kuse=o.kuse||0,ph=ha+(g>0?.006:-.007)+.004*sin(kuse),q=g>0?1.02:.985,w=a=>wab(a,ph),wt=a=>wab(a,ph-.035),D=DEG,am=(hiraki||1)*q,ow=o.owai||0;
const fi=(8+(w(UDE)-8)*am+(g>0?1.5:-1))*D,e=w(TATAMI)+(1-min(1,am))*.25,h=wt(YUBI)+(1-min(1,am))*.2+(g>0?.02:0),te=(wt(TE)*am+(g>0?-1.5:2))*D,ta=w(NEJI_U)*D,th=wt(NEJI_T)*D,fu=w(FUKU),ka=max(0,fu);
const k=[0,cos(24*D),sin(24*D)];let s=mawasu([1,0,0],k,-fi),c=mawasu([0,1,0],k,-fi),n=V.x(s,c);{const c1=V.a(V.s(c,cos(ta)),n,sin(ta));n=V.x(s,c1);c=c1;}
const iku=(s,c,n,a,b)=>V.a(V.a(V.s(s,cos(a)*cos(b)),c,sin(a)*cos(b)),n,-sin(b)),nU=n;
const S=[6,6.5,2.2],hiji=V.a(S,iku(s,c,n,-mix(40,72,e)*D,mix(4,-6,e)*D),20.5),W=V.a(hiji,iku(s,c,n,mix(25,50,e)*D,mix(-3,3,e)*D),33);
let sh=V.a(V.s(s,cos(te)),n,sin(te)),nh=V.a(V.s(n,cos(te)),s,-sin(te)),ch=V.a(V.s(c,cos(th)),nh,sin(th));nh=V.x(sh,ch);
const yubi=(L,a0,a1,b0,bk,bh)=>{let P=[W],p=W,b=0;L.forEach((l,i)=>{b+=(b0[i]-bk[i]*ka+bh[i]*max(0,h))*D;p=V.a(p,iku(sh,ch,nh,mix(a0[i],a1[i],h)*D,b),l);P.push(p);});return P;};
const y3=yubi([31,11.5,9,5.8],[-2,-10,-22,-34],[-56,-74,-94,-112],[0,2,2,3],[0,2,4,5],[0,8,6,4]),y4=yubi([31,11,8.5],[-33,-47,-60],[-76,-94,-104],[3,7,4],[0,4,8],[3,8,6]),y5=yubi([30.5,8.2,5.6],[-73,-84,-93],[-98,-106,-110],[8,13,6],[2,6,8],[4,6,4]);
const K3=kiru(y3,17),y2=[W,V.a(W,iku(sh,ch,nh,mix(4.5,-48,h)*D,-.03),29.5),K3[11]];
const oy=[W,V.a(W,iku(sh,ch,nh,mix(62,20,h)*D,14*D),3.6),V.a(V.a(W,iku(sh,ch,nh,mix(50,5,h)*D,20*D),5.6),nh,-1.3)];
const as=(-7-9*ka+5*sin((ph+.1)*TAU)-38*ow)*D,H=[4.1,-17.5,.6],yo=(b,d)=>[d[0],d[1]*cos(b)+d[2]*sin(b)*-1,d[1]*-sin(b)*-1+d[2]*cos(b)],hiza=V.a(H,V.n(yo(-as*.4,[.62+.04*g,-.78,.16])),11.5),kubi=V.a(hiza,V.n(yo(-as,[.02-.1*ow,-.98,-.1])),12.8),asi=[kubi,V.a(kubi,V.n(yo(-as*1.3,[.16,-.95,-.22])),3.2),V.a(kubi,V.n(yo(-as*1.6,[.2,-.9,-.4])),6.6)];
const kb=max(0,wab(FUKU,ha));let o1=[0,-22,1.4],b=-2*D;const O=[o1];for(let i=0;i<8;i++){b+=(-2.2-3*kb-15*ow)*D*(i>0?1:2);o1=V.a(o1,[g*(.025*sin(ha*TAU+i*.5)*i+.012*i),-cos(b),sin(b)],4.35);O.push(o1);}
const T5=y5[3],mu=V.m(V.m(T5,kubi,.5),V.m(hiji,S,.4),.5),hi=V.n(V.a(mu,V.m(T5,kubi,.5),-1)),us=[];for(let i=0;i<9;i++){const x=i/8,r=4*x*(1-x);us.push(V.a(V.a(V.m(T5,kubi,x),hi,r*mix(5.2,4.2,min(1,max(0,h)))*(1+.22*sin(x*8+g*1.3))),V.n(V.m(nh,nU,.6)),r*(3.2*fu-.8)));}
const mae=[];{const N0=[2.8,12.6,.8],W1=V.m(W,oy[1],.45);for(let i=0;i<9;i++){const x=i/8,r=4*x*(1-x);mae.push(V.a(V.a(V.m(N0,W1,x),c,-r*mix(1.2,3.5,max(0,e))),nU,-r*1.2));}}
const waki=[S,[6.7,1,1],[6.6,-6,.4],[5.8,-12.5,.3],V.m(H,hiza,.3),hiza,kubi];
const Z=[kiru(y3),kiru(y4),kiru(y5),kiru(y2),kiru([S,hiji,W]),mae,kiru(waki),us,kiru(oy),kiru([H,hiza,kubi]),O,kiru(asi)],R=new Float32Array(SEN*27);Z.forEach((Q,i)=>Q.forEach((p,j)=>{R[(i*9+j)*3]=p[0]*g;R[(i*9+j)*3+1]=p[1];R[(i*9+j)*3+2]=p[2];}));
const m=p=>[p[0]*g,p[1],p[2]],jo=-2.5*cos((ph-.25)*TAU)*am;
return{C:R,n:[...m(nh),...m(nU),0,0,1],fuku:fu,taru:max(0,w(TARU)),jo,te:m(W),saki:m(y3[4])};
}
const TAME={};
function katati(ha,hiraki,g,o){
if(o.owai>.01)return kata(ha,hiraki,g,o);
const x=(ha-floor(ha))*64,i=floor(x),f=x-i,y=min(1,max(0,((hiraki||1)-.7)/.5)),T=(j,a)=>TAME[(j&63)*4+a*2+(g>0?1:0)]||(TAME[(j&63)*4+a*2+(g>0?1:0)]=kata((j&63)/64,a?1.2:.7,g)),q=[T(i,0),T(i+1,0),T(i,1),T(i+1,1)],w=[(1-f)*(1-y),f*(1-y),(1-f)*y,f*y];
const C=new Float32Array(SEN*27),n=new Float32Array(9),R={C,n,fuku:0,taru:0,jo:0};for(let k=0;k<4;k++){const Q=q[k],v=w[k],c=Q.C;for(let j=0;j<C.length;j++)C[j]+=c[j]*v;for(let j=0;j<9;j++)n[j]+=Q.n[j]*v;R.fuku+=Q.fuku*v;R.taru+=Q.taru*v;R.jo+=Q.jo*v;}return R;
}
const bara=(i,s)=>{let x=Math.imul(i+Math.imul(s,0x9E3779B1)|0,0x85EBCA6B);x^=x>>>13;x=Math.imul(x,0xC2B2AE35);return((x^x>>>16)>>>0)/2147483648-1;};
const yura=(s,x)=>{const i=floor(x),f=x-i,a=1-f,f2=f*f,f3=f2*f;return(bara(i-1,s)*a*a*a+bara(i,s)*(4-6*f2+3*f3)+bara(i+1,s)*(1+3*f+3*f2-3*f3)+bara(i+2,s)*f3)/6;};
export function mureIchi(m,k,t=m.t){
const r=m.r||.42,T=m.tane||floor(m.p[0]*131+m.p[1]*71+m.p[2]*37),s=T+31*k+1000,j=[0,0,1,0,2,0,1,0,1,2][k%10],q=PI*bara(1,T)+[0,1.3,-.7][j],g=i=>yura(T+j*9+i,t*.13+j*5);
const c=[r*([.42,.3,.85][j]*cos(q)+.8*g(1)),r*([.42,.3,.85][j]*sin(q)+.8*g(2)),r*([-.35,.16,-.75][j]+.5*g(3))],b=i=>bara(i,s),v=1.3+.5*b(1),a=r*(.75+.35*b(2))*(k%9===4?1.8:1),n=i=>a*(yura(s+i,t*.5*v)+.42*yura(s+i+3,t*1.45*v)+.13*yura(s+i+6,t*4.1*v));
const w=nagi((yura(s+10,t*.19+b(3)*7)-.1)/.3),h=t*(b(4)>0?1:-1)*(4+1.6*b(5))+2.4*yura(s+11,t*.7),e=r*(.24+.3*yura(s+12,t*.9)),u=1.1*b(6)+.5*yura(s+13,t*.3),o=[c[0]+n(1),c[1]+n(2),c[2]+.8*n(3)],O=[e*cos(h),e*sin(h)*cos(u),e*sin(h)*sin(u)+.1*n(3)],x=V.m(o,O,w),l=V.l(x)||1e-6;
return V.a(m.p,x,sqrt(l*l+.0014)/l);
}
const kasa=(m,x)=>m.kasa===0?1:.04+.96*nagi(.62-2.2*x[2]/(V.l(x)||1));
const koeAta=(koe,p)=>{let g=0;for(const k of koe){const d=V.a(p,k.p,-1),l=V.l(d)||1e-6,s=k.t-l/17;if(s<0||s>.15)continue;const D=typeof k.dir==='number'?[sin(k.dir),cos(k.dir),0]:k.dir;g+=(k.g===undefined?1:k.g)/max(.5,l)*(D?.25+.75*nagi(V.d(d,D)/l+.4):1)*nagi(s/.02)*(1-s/.15);}return min(1,g);};
const ami=(B,nu,nv,f,wa)=>{const n=B.w,o=B.v.length/n;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)B.v.push(...f(i/(nu-1),j/(nv-1),i,j));for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=o+j*nu+i;B.i.push(a,a+1,a+nu,a+1,a+nu+1,a+nu);}};
function gawa(h){
const B={w:10,v:[],i:[]},z=n=>h?Math.ceil(n*.62):n,maku=(nu,nv,A,C,sa,sb,H,e,k)=>ami(B,z(nu+1)-(h?0:1),z(nv),(u,v)=>[0,u,v,k,A,C,sa,sb,H,e]);
maku(3,9,3,0,1,.69,.3,0,1);maku(8,12,0,1,1,1,2.6,.068,2);maku(8,12,1,2,1,1,3,.075,3);maku(5,11,5,4,1,1,1.5,0,4);ami(B,z(13),z(12),(u,v)=>[1,u,v,5,0,0,0,0,5.6,0]);maku(8,9,9,10,1,.95,-3,.1,6);
const kuda=(id,nr,ns,r,k=2)=>ami(B,(h?3:ns)+1,z(nr),(u,v)=>[k,u,v,0,id,r(v),0,0,0,0]),fusi=(v,L)=>L.reduce((s,x)=>s+exp(-(((v-x)/.016)**2)),0);
kuda(4,14,6,v=>v<.38?mix(2.2,1.15,v/.38):mix(1.5,.58,((v-.38)/.62)**.6)+.3*fusi(v,[.38])+.4*fusi(v,[1]),3);
kuda(0,14,4,v=>mix(.52,.17,v**.8)+.16*fusi(v,[.541,.742,.9]));kuda(1,12,4,v=>mix(.5,.16,v**.8)+.16*fusi(v,[.614,.832]));kuda(2,11,4,v=>mix(.52,.16,v**.8)+.16*fusi(v,[.688,.874]));kuda(3,7,4,v=>mix(.42,.16,v));
kuda(8,6,4,v=>v<.62?.62-.2*v:mix(.5,.05,(v-.62)/.38));kuda(9,8,5,v=>mix(1.5,.5,v**.7));kuda(11,3,4,v=>.52-.5*v);kuda(10,9,4,v=>mix(.85,.2,v));if(!h)for(let k=-2;k<=2;k++)ami(B,4,5,(u,v)=>[4,u,.06+v*[.76,.92,.86,.94,.8][k+2],k,11,mix(.36,.07,v**1.5),0,0,0,0]);
return B;
}
const DOU=[[23.8,1.1,.3,.25,.25,0],[23.6,1.2,1.75,1,.75,0],[22.9,1.15,2.6,1.75,.95,.1],[21.8,1.05,3.25,2.45,1.05,.35],[20.3,.95,3.6,3.2,1.4,.8],[18.6,.85,4,4.3,2.2,1.4],[16.7,.8,4.7,5.2,3.3,2.2],[14.4,.7,5.2,5.5,4.1,2.9],[12,.5,5.1,5.1,4.6,3.4],[9,.3,5.6,5.1,5.3,4.1],[5.5,0,6.5,5.4,6.1,4.6],[1.5,-.2,7,5.6,6.7,4.9],[-3,-.2,7,5.5,6.6,4.9],[-7.5,-.1,6.6,5.3,6,4.8],[-12,.1,5.9,4.8,5.2,4.6],[-16.5,.4,5,4.2,4.3,4.3],[-20.5,.8,3.6,3.2,3.3,3.9],[-24,1.1,1.8,1.7,1.7,3.1],[-26,1.2,.3,.3,.3,2]];
function karada(h){
const B={w:12,v:[],i:[]},S=h?10:17,z=n=>h?Math.ceil(n*.6):n;
ami(B,S,DOU.length,(u,v,i,j)=>{const[y,z,w,a,b,f]=DOU[j],t=u*TAU-PI/2,c=cos(t),s=sin(t),k=1+.035*sin(t*3+y*.7)+.03*sin(t*2-y*.31+1);return[c*w*k,y,z+s*(s>0?a:b)*k,0,0,0,u,y/52,0,f*(1-.25*max(0,-s))*(.9+.2*sin(t*2+y)),.5-s*.5,1];});
const kegawa=B.i.length;
for(const g of[1,-1]){
const t=g>0?.06:-.03,a=V.n([.6+t,-.1,.8]),nE=V.n(V.a([.5,.84,-.1+t],a,-V.d(a,[.5,.84,-.1+t]))),wd=V.x(nE,a),O=[4,13.4,3.9];
ami(B,z(7),z(8),(u,v)=>{v=1-(1-v)**1.7;const x=u*2-1,w=4.2*sqrt(max(0,1-v**2.6))*(.62+.44*(1-v))*min(1,.62+1.7*v),p=V.a(V.a(V.a(O,a,7.4*v-.8*x*x*(1-v)),wd,x*w+.7*(1-v)),nE,-2.5*(1-x*x)*(1-v)**.75+1.1+.35*v*v);return[p[0]*g,p[1],p[2],0,0,0,u,v,1,0,0,.55+.45*v];});
if(!h)ami(B,3,5,(u,v)=>{const x=u*2-1,p=V.a(V.a(V.a(O,a,1+4.4*v),wd,x*mix(1.1,.45,v*v)-1+1.1*v*v),nE,.8+.3*(1-x*x));return[p[0]*g,p[1],p[2],0,0,0,u,v,1,0,0,.8];});
ami(B,z(7),z(5),(u,v)=>{const t=u*TAU,s=v*PI,n=[cos(t)*sin(s),sin(t)*sin(s),cos(s)];return[(3.45+n[0])*g,18.4+n[1],2.6+n[2],n[0]*g,n[1],n[2],u,v,2,0,0,1];});
}
if(!h)ami(B,9,6,(u,v)=>{const t=u*TAU,y=mix(13.5,22.7,v),w=mix(3.2,1.7,v**1.4)*sqrt(max(0,1-(v*.985)**9)),h=mix(1.55,.62,v)*(v>.99?.35:1);return[cos(t)*w,y,.7-.4*v-h+sin(t)*h,0,0,0,u,y/52,3,.95*sqrt(1-v)*(sin(t)<.1?1:0),.75,sin(t)>.3?0:.9];});
const v=B.v,W=12,N=v.length/W,at=i=>[v[i*W],v[i*W+1],v[i*W+2]],nn=Array.from({length:N},()=>[0,0,0]);
for(let i=0;i<B.i.length;i+=3){const[a,b,c]=[B.i[i],B.i[i+1],B.i[i+2]],n=V.x(V.a(at(b),at(a),-1),V.a(at(c),at(a),-1));for(const k of[a,b,c])nn[k]=V.a(nn[k],n);}
const onaji={};for(let i=0;i<N;i++){const k=v[i*W+8]+':'+at(i).map(x=>Math.round(x*50+.137)).join();(onaji[k]=onaji[k]||[]).push(i);}for(const k in onaji){let s=[0,0,0];for(const i of onaji[k])s=V.a(s,nn[i]);for(const i of onaji[k])nn[i]=s;}
for(let i=0;i<N;i++)if(v[i*W+8]!==2){let n=V.n(nn[i]);const c=[0,v[i*W+1],v[i*W+8]===3?.7-.4*(v[i*W+1]-13.5)/9.2-mix(1.55,.62,(v[i*W+1]-13.5)/9.2)*(v[i*W+1]>22.6?.35:1):.5];if(v[i*W+8]!==1&&V.d(n,V.a(at(i),c,-1))<0)n=V.s(n,-1);v[i*W+3]=n[0];v[i*W+4]=n[1];v[i*W+5]=n[2];}
return Object.assign(B,{kegawa});
}
function mokume(){
const n=256,r=kisu(48),T=[0,1,2,3].map(()=>new Float32Array(n*n)),m=x=>x&255,D=new Uint8Array(n*n*4);
for(let j=0;j<46;j++)for(let i=0;i<46;i++){const x=(i+r())*n/46,y=(j+r())*n/46,h=.45+.55*r(),R=3.2+2.2*r();for(let v=-8;v<=8;v++)for(let u=-5;u<=5;u++){const X=floor(x)+u,Y=floor(y)+v,a=X+.5-x,b=(Y+.5-y)*.62,d=a*a+b*b;if(d<R*R){const k=m(Y)*n+m(X),z=h*(1-sqrt(d)/R);if(z>T[0][k])T[0][k]=z;}}}
for(const[f,a]of[[8,.5],[17,.3],[41,.2]]){const g=Array.from({length:f*f},r),I=[],U=[],t=T[1];for(let x=0;x<n;x++){const X=x/n*f;I.push(floor(X));U.push(nagi(X-floor(X)));}for(let y=0;y<n;y++){const j=I[y]*f,J=(I[y]+1)%f*f,v=U[y];for(let x=0;x<n;x++){const i=I[x],e=(i+1)%f,u=U[x];t[y*n+x]+=a*mix(mix(g[j+i],g[j+e],u),mix(g[J+i],g[J+e],u),v);}}}
const suji=(x,y,a,w,L,d)=>{for(let s=0;s<L;s++){a+=(r()-.5)*.22;x+=cos(a);y+=sin(a);const e=w*(1.09-.76*s/L),h=Math.ceil(e*2),q=min(1,.35+w*.32),g=.25/e/e,X=floor(x),Y=floor(y),t=T[2];for(let v=-h;v<=h;v++){const b=1-(Y+v+.5-y)**2*g,o=m(Y+v)*n;for(let u=-h;u<=h;u++){let z=b-(X+u+.5-x)**2*g;if(z>0){z*=z;z*=z*q;const k=o+m(X+u);if(z>t[k])t[k]=z;}}}if(d<3&&r()<.045)suji(x,y,a+(r()<.5?-1:1)*(.5+r()*.5),w*.62,L*.6,d+1);}};
for(let i=0;i<9;i++)suji(r()*n,r()*n,PI/2+(r()-.5)*.7,1.7,170,0);for(let i=0;i<26;i++)suji(r()*n,r()*n,r()*TAU,.7,60,2);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const w=T[1][y*n+x];T[3][y*n+x]=.5+.28*sin((y/n*22+w*1.6)*TAU)*(.4+w)+.22*sin((x/n*9+w*2.2)*TAU);}
for(let i=0;i<n*n;i++)for(let c=0;c<4;c++)D[i*4+c]=255*min(1,max(0,T[c][i]));return D;
}
const ATAMA='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n',KYOTU=`
uniform vec3 uSu,uSi;uniform vec4 uY;uniform sampler2D tM;
uniform float uN;vec3 li(vec3 c){return c*(c*(c*.3053+.6822)+.0125);}
const vec3 HI=vec3(1.,.74,.46);
vec3 mawari(vec3 n){if(uN>1.5){vec3 c=li(env(n,8.));return mix(c,vec3(dot(c,vec3(.3,.55,.15))),.55);}vec3 t=normalize(cross(n,vec3(.31,.2,.93))),b=cross(n,t),c=li(env(n,8.))*.31+(li(env(normalize(n+t*1.5),8.))+li(env(normalize(n-t*.75+b*1.3),8.))+li(env(normalize(n-t*.75-b*1.3),8.)))*.23;return mix(c,vec3(dot(c,vec3(.3,.55,.15))),.55);}
vec4 dasu(vec3 c,vec3 hi,float a){c=c*pow(uY.x,2.2)+hi*uY.y*HI;return vec4(pow(max(c,0.),vec3(1./2.2)),1.)*a*uY.z;}
`,VS1=ATAMA+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec2 c;
uniform mat4 M;uniform mat3 R,R2;uniform vec4 P,F,P2,F2;uniform vec3 C[108],C2[108],Nn[3],N2[3];uniform vec4 uY;uniform float uN;out vec3 vN,vD;out vec4 vQ;out vec2 vA;flat out int vK;flat out float vI;float ti;vec4 f_;vec3 n_[3];vec3 c_(int k){return mix(C[k],C2[k],ti);}
vec3 cu(float id,float t){float x=clamp(t,0.,1.)*8.;int i=int(min(floor(x),7.));float f=x-float(i);int k=int(id+.5)*9+i;vec3 p=c_(k),q=c_(k+1),o=i>0?c_(k-1):2.*p-q,r=i<7?c_(k+2):2.*q-p;return .5*(2.*p+(q-o)*f+(2.*o-5.*p+4.*q-r)*f*f+(3.*p-o-3.*q+r)*f*f*f);}
vec3 men(float u,float v){float w=4.*u*(1.-u),y,g;vec3 p,n;
if(a.x>.5){p=mix(cu(2.,v),cu(6.,v),u)+mix(cu(4.,1.-u),cu(7.,u),v)-mix(mix(c_(18),c_(36),u),mix(c_(26),c_(62),u),v);n=normalize(mix(n_[0],n_[1],min(1.,u*1.5)));g=sin(min(v*2.5,2.2+v*.25))*pow(w,.75);
y=(sin(u*21.+v*4.)*.5+sin(u*12.+2.-v*3.)*.5)*(1.-.6*v*v);}
else{v*=1.-c.y*w*v*v;p=mix(cu(b.x,v*b.z),cu(b.y,v*b.w),u);n=a.w>5.5?n_[2]:a.w>3.5?n_[1]:n_[0];g=w*sin(v*2.25);y=(sin(u*13.+v*4.+a.w)*.6+sin(u*8.-v*3.)*.4)*(1.-.6*v*v);}
return p+n*(g*c.x*(a.w>5.5?.35+.65*max(f_.x,0.):f_.x)+y*f_.y*w*v*.55);}
void main(){ti=uN>1.5?(float(gl_InstanceID)+.5)/uN:0.;vI=uN>1.5?fract(float(gl_InstanceID)*.618034)-.5:0.;f_=mix(F,F2,ti);for(int i=0;i<3;i++)n_[i]=normalize(mix(Nn[i],N2[i],ti));mat3 Rm=R*(1.-ti)+R2*ti;vec3 p,n;vQ=vec4(a.y,a.z,a.w,c.x);vA=vec2(1.);
if(a.x<1.5){float u=a.y,v=max(a.z,.05),e=u>.9?-.03:.03,h=v>.9?-.03:.03;p=men(u,v);n=cross((men(u+e,v)-p)*sign(e),(men(u,v+h)-p)*sign(h));n/=max(length(n),1e-7);if(a.z<.05)p=men(u,a.z);vK=0;}
else{float t=a.z,h=a.y*6.2831853,r=b.y;vec3 q=cu(b.x,t),T=normalize(cu(b.x,t+.04)-cu(b.x,t-.04)+vec3(0.,1e-5,0.)),z=b.x>8.5?n_[2]:n_[0];
if(a.x>3.5){vec3 s=normalize(cross(T,z));q+=s*(a.w*(.2+.42*t)+.3*sin(a.w*2.4)*t);q-=z*(1.1+.5*sin(a.w*1.9))*t*t*t;}
vec3 N=normalize(z-T*dot(z,T)),Bn=cross(T,N);n=N*cos(h)+Bn*sin(h);float m=max(r,.42*uY.w);vA=vec2(r/m,r);p=q+n*m;vK=int(a.x);vQ=vec4(a.y,a.z,b.x,r);if(b.x>10.5&&a.x<3.5)p=mix(cu(11.,0.),p,.5);}
vec3 w=Rm*(p+vec3(0.,0.,f_.z))*.001*P.w+mix(P.xyz,P2.xyz,ti);vN=Rm*n;vD=w;gl_Position=M*vec4(w,1.);}`,FS1=`in vec3 vN,vD;in vec4 vQ;in vec2 vA;flat in int vK;flat in float vI;out vec4 o;
void main(){vec3 d=normalize(vD),n=normalize(vN);if(dot(n,d)>0.){if(uN>1.5&&vK>0)discard;n=-n;}
vec3 ma=mawari(n),us=li(env(-n,6.5)),to=li(env(d,3.));float s=max(dot(d,uSu),0.),f=max(1.-abs(dot(n,d)),1e-4);
vec4 t=texture(tM,vQ.xy*vec2(.55,.8)+vQ.z*.37),g=texture(tM,vQ.xy*vec2(.9,1.7)+vQ.z*.71);
if(vK==0){float u=vQ.x,v=vQ.y,fu=min(u,1.-u)*(vQ.z>4.5?1.:v+.05);
float su=t.b*.62+g.b*.18,at=.3*exp(-fu*fu*260.)+.28*exp(-v*v*50.)+(vQ.z>4.5&&vQ.z<5.5?.42*smoothstep(.5,1.,u)*(1.-.4*v):vQ.z>5.5?.25*(1.-v):vQ.z>3.5?.2:0.);
vec3 N=normalize(n+(g.a-.5)*.35*normalize(cross(n,vec3(.3,.2,.9))));
vec3 T=exp(-vec3(1.26,1.55,1.74)*(.95+.4*g.g+su*1.1+at*1.7+f*f*.9));
vec3 ka=us*.42+to*.62+uSi*(max(dot(-N,uSu),0.)*.3+.2*pow(s,16.)+.08*s*s);
vec3 om=(ma*.95+uSi*max(dot(N,uSu),0.)*.8)*vec3(.105,.074,.058)*(1.+.5*(g.a-.5))+ma*.05*pow(f,4.);
float fc=smoothstep(.93,1.,v)*(vQ.z>3.5&&vQ.z<4.5?0.:1.);
o=dasu(T*ka+om,vec3(.05)+.32*fc+.18*exp(-fu*fu*900.),.9+.1*max(su,fc));}
else{float hi=vK==3?1.-smoothstep(.2,.62,vQ.y):0.;vec3 al=mix(vec3(.14,.09,.066),vec3(.15,.112,.082),hi);if(vQ.z>7.5&&vQ.z<8.5||vK==4)al*=.8;
vec3 c=al*(ma*1.05+uSi*max(dot(n,uSu)*.8+.2,0.))+pow(f,2.5)*al*(to*1.6+uSi*pow(s,4.)*1.8)+vec3(.075,.03,.018)*us*(1.-hi);
o=dasu(c*(.8+.4*g.g),vec3(.1)+.2*f,vA.x*(vK==3?smoothstep(.02,.2,vQ.y):vQ.z>8.5&&vQ.z<9.5?smoothstep(.05,.35,vQ.y):1.));}o+=vI/255.;}`,VS2=ATAMA+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec2 t;layout(location=3)in vec4 m;
uniform mat4 M;uniform mat3 R,R2;uniform vec4 P,K,G,P2,K2;uniform float uN;out vec3 vN,vD;out vec2 vT;out vec4 vQ;out float vS;flat out float vI;
vec3 X(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}vec3 Y(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}vec3 Z(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void main(){float ti=uN>1.5?(float(gl_InstanceID)+.5)/uN:0.;vI=uN>1.5?fract(float(gl_InstanceID)*.618034)-.5:0.;vec4 k=mix(K,K2,ti);mat3 Rm=R*(1.-ti)+R2*ti;float s=G.x>0.?(float(gl_InstanceID)+1.)/G.x:G.y;vec3 p=a,q=n;vS=G.x>0.?s:0.;
if(m.x>2.5){vec3 h=vec3(0.,14.,-.8);p=X(p-h,-k.w)+h;q=X(q,-k.w);}
float l=m.y*s,w1=sin(a.y*1.7+a.x*2.3+a.z)*.5+sin(a.x*3.1-a.y*.9+a.z*2.)*.5;p+=q*l*(.52+.1*w1)+vec3(.14*w1,-1.,-.08)*l*s*.9;q=normalize(q+vec3(0.,-.35,0.)*s*step(.06,m.y));
float w=smoothstep(8.,15.,a.y);vec3 h=vec3(0.,10.,.4);p=Z(Y(X(p-h,k.y*w),k.z*w),k.x*w)+h;q=Z(Y(X(q,k.y*w),k.z*w),k.x*w);
vec3 v=Rm*(p+vec3(0.,0.,mix(G.w,P2.w,ti)))*.001*P.w+mix(P.xyz,P2.xyz,ti);vN=Rm*q;vD=v;vT=t;vQ=m;gl_Position=M*vec4(v,1.);}`,FS2=`in vec3 vN,vD;in vec2 vT;in vec4 vQ;in float vS;flat in float vI;out vec4 o;uniform vec4 G;
void main(){vec3 d=normalize(vD),n=normalize(vN);float k=vQ.x;bool mi=k>.5&&k<1.5;if(dot(n,d)>0.){if(mi)n=-n;else if(uN>1.5)discard;}
vec2 q=vec2(vT.x*2.,vT.y*2.6);vec4 t=texture(tM,q),g=texture(tM,vT*vec2(1.,1.3)+.3);float w=clamp(length(fwidth(q))*40.,.12,1.2),ke=smoothstep(.05,.9,vQ.y),h=G.x>0.?vS:.45*ke;
vec3 N=normalize(n+(vec3(t.r,t.g,g.r)-vec3(.4,.5,.4))*.55*ke),ma=mawari(N),us=li(env(-N,6.5)),to=li(env(d,3.));float s=max(dot(d,uSu),0.),f=max(1.-abs(dot(n,d)),1e-4);
float a=G.x>0.?clamp((t.r*1.5+.1-vS*(.92+.2*g.g))/w+.5,0.,1.)*(1.-smoothstep(.75,1.02,vS))*smoothstep(.03,.5,vQ.y):1.;if(a<.004)discard;
vec3 ne=vec3(.05,.036,.027),sa=mix(vec3(.2,.145,.1),vec3(.26,.215,.168),smoothstep(.45,.95,vQ.z)),al=mix(mix(vec3(.12,.084,.067),ne,ke),sa,ke*smoothstep(0.,.62,h)*(.62+.6*g.g));
float su=max((dot(N,uSu)+.35)/1.35,0.);vec3 c;
if(mi){vec3 T=exp(-vec3(1.45,1.78,2.)*(1.3+g.b*.8+.5*f+.9*(1.-vQ.w)));c=T*(us*.4+to*.45+uSi*(max(dot(-n,uSu),0.)*.35+.15*pow(s,8.)))+(ma+uSi*su*.8)*vec3(.075,.045,.034)*vQ.w;}
else if(k>1.5&&k<2.5){vec3 r=reflect(d,n);c=vec3(.004)+li(env(r,2.))*(.02+.12*pow(f,5.))+uSi*pow(max(dot(r,uSu),0.),60.)*.8;}
else{if(k>2.5&&vQ.w<.1)al=vec3(.16,.05,.04);if(k<.5&&vT.y>.36&&vQ.z>.82)al=mix(al,vec3(.13,.042,.034),.8);
float kg=mix(.55,1.,h)*mix(1.,.8,smoothstep(.35,1.,vQ.z));c=al*(ma*1.5*kg+uSi*su*.9*mix(.55,1.,h));
c+=pow(f,mix(4.,2.4,h))*ke*(.04+.96*h*h*h)*vec3(.6,.45,.32)*(to*.3+uSi*(pow(s,4.)*.6+.05));
if(ke<.5)c+=vec3(.03)*pow(max(dot(reflect(d,n),uSu),0.),12.)*uSi+ma*.02;}
o=dasu(c,vec3(.03)+.5*pow(f,2.)*(.4+.6*h),a);o+=vI/255.;}`,VS3=ATAMA+'layout(location=0)in vec2 a;uniform mat4 vp;uniform vec3 uE,uC,uR,uU;uniform vec4 uT;out vec2 vT;out vec3 vD;void main(){vec3 p=uC+uR*a.x+uU*a.y;vD=p;vT=uT.xy+uT.zw*(a*.5+.5);gl_Position=vp*vec4(p+uE,1.);}',FS3='in vec2 vT;in vec3 vD;out vec4 o;uniform sampler2D tA;uniform vec4 uB;uniform float uH;void main(){vec4 c=vec4(0.);for(int i=0;i<9;i++)c+=texture(tA,vT+uB.xy*float(i-4));c*=uH/9.;o=c/max(c.a,1.)*smoothstep(-.1,.1,fukasa(normalize(vD))-length(vD));}',
VS4=ATAMA+'layout(location=0)in vec2 a;layout(location=1)in vec4 b;layout(location=2)in vec4 s;layout(location=3)in vec4 c;uniform mat4 vp;uniform vec3 uE;out vec3 vT,vD;out vec4 vC;void main(){vec3 w=normalize(b.xyz),r=normalize(vec3(w.y,-w.x,1e-6)),u=cross(r,w);vec2 m=vec2(dot(s.xyz,r),dot(s.xyz,u));float l=length(m);vec2 e=l>1e-6?m/l:vec2(1.,0.),q=e*a.x*(b.w+l)+vec2(-e.y,e.x)*a.y*b.w;vD=b.xyz+r*q.x+u*q.y;vT=vec3(a.x*(1.+l/b.w),a.y,l/b.w);vC=c;gl_Position=vp*vec4(vD+uE,1.);}',FS4='in vec3 vT,vD;in vec4 vC;out vec4 o;uniform float uH;void main(){vec3 d=normalize(vD),b=env(d,0.)*uH;vec4 c=vC*(1.-smoothstep(.2,1.,length(vec2(max(abs(vT.x)-vT.z,0.),vT.y))));if(c.a<=0.||length(vD)>fukasa(d))discard;o=vec4(min(pow(pow(b,vec3(2.2))*(1.-c.a)+c.rgb,vec3(1./2.2)),1.)-b*(1.-c.a),c.a);}';
export function komori(gl,{glslEnv,haru}={}){
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p;};
const pg=[prog(VS1,ATAMA+glslEnv+KYOTU+FS1),prog(VS2,ATAMA+glslEnv+KYOTU+FS2),prog(VS3,ATAMA+glslEnv+FS3),prog(VS4,ATAMA+glslEnv+FS4)].map(p=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('コウモリの描き方：'+gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)||'').join(''));const u={},y={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=gl.getActiveUniform(p,i),n=a.name.replace('[0]','');u[n]=gl.getUniformLocation(p,a.name);y[n]=a.type;}return{p,u,y};});
const oku=(B,S)=>{const a=gl.createVertexArray(),st=B.w*4;gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(B.v),gl.STATIC_DRAW);let o=0;S.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st,o);o+=n*4;});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(B.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:B.i.length,k:B.kegawa,v:B.v.length/B.w};};
const G=[0,1].map(h=>oku(gawa(h),[4,4,2])),D=[0,1].map(h=>oku(karada(h),[3,3,2,4])),kami={w:2,v:[-1,-1,1,-1,-1,1,1,1],i:[0,1,2,1,3,2]},Q=oku(kami,[2]),U=oku(kami,[2]),ub=gl.createBuffer(),mt=[],SOU=8,tx=gl.createTexture();
gl.bindVertexArray(U.a);gl.bindBuffer(gl.ARRAY_BUFFER,ub);for(const i of[1,2,3]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16-16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,mokume());gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.activeTexture(gl.TEXTURE0);
let A=null;const yoi=n=>{if(A&&A.n>=n)return A;if(A){gl.deleteTexture(A.t);A.r.forEach(r=>gl.deleteRenderbuffer(r));A.f.forEach(f=>gl.deleteFramebuffer(f));}const t=gl.createTexture(),r=[gl.createRenderbuffer(),gl.createRenderbuffer()],f=[gl.createFramebuffer(),gl.createFramebuffer()],s=min(4,gl.getParameter(gl.MAX_SAMPLES));gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,n,n);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
gl.bindRenderbuffer(gl.RENDERBUFFER,r[0]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,n,n);gl.bindRenderbuffer(gl.RENDERBUFFER,r[1]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,n,n);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
gl.bindFramebuffer(gl.FRAMEBUFFER,f[0]);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r[0]);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r[1]);gl.bindFramebuffer(gl.FRAMEBUFFER,f[1]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return A={n,t,r,f};};
const jiku=m=>{const[y,p,r]=m,f=[sin(y)*cos(p),cos(y)*cos(p),sin(p)],a=[cos(y),-sin(y),0],u=V.x(a,f);return[V.a(V.s(a,cos(r)),u,-sin(r)),f,V.a(V.s(u,cos(r)),a,sin(r))];},chika=(a,b,m)=>a+(((b-a)%m+m*1.5)%m-m/2);
const hiatari=(p,s)=>{const t=s[0]<-.05?(9.6-p[0])/s[0]:-1;if(t<0)return 1;const y=p[1]+s[1]*t,z=p[2]+s[2]*t;return 1-nagi(.5+min(6-z,y+37.6,-28.8-y)*2);};
const katachi=(b,t,eye,shatta)=>{
const q=b.q,o=b.o||q,ha=q.ha-b.dh*t,mk=[0,1,2].map(c=>q.muki[c]+(chika(q.muki[c],o.muki[c],TAU)-q.muki[c])*t*shatta),J=jiku(mk),pp=V.a(V.a(q.p,eye,-1),b.ug,t),KK=[1,-1].map(g=>katati(ha,q.hiraki,g,q));
return{Rm:J.flat(),pp,KK,saki:g=>V.a(pp,[0,1,2].map(c=>J[0][c]*KK[g].C[18]+J[1][c]*KK[g].C[19]+J[2][c]*KK[g].C[20]),.001*(q.s||1)),jo:(KK[0].jo+KK[1].jo)/2,te:V.d(J[0],pp)<0?0:1,kubi:[.06*sin(ha*TAU+1),-mk[1]*.55-.03*cos(ha*TAU)-.75*(q.owai||0),-max(-.6,min(.6,mk[2]*.5)),q.kuchi===undefined?.03+.24*exp(-((((ha-.93+1.5)%1-.5)/.07)**2)):.05+.4*q.kuchi]};
};
const owari=()=>{gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.activeTexture(gl.TEXTURE0);};
function draw({vp,eye,list,hikari={},buri,yami=1,shatta=.5,kasane=10,mure=[],koe=[]}){
const hu=haru?haru()||{}:{},W=gl.getParameter(gl.VIEWPORT),fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),Fo=hypot(vp[1],vp[5],vp[9])*W[3]/2,L=[];
const Su=V.n(hikari.taiyou||[-.94,-.34,.04]),Si=V.s(hikari.iro||[1,.62,.34],nagi((Su[2]+.02)/.04));
list.forEach((q,i)=>{
const c=[0,1,3].map(k=>vp[k]*q.p[0]+vp[k+4]*q.p[1]+vp[k+8]*q.p[2]+vp[k+12]),z=c[2];if(z<.3)return;const s=q.s||1,o=buri&&buri[i],r=V.a(q.p,eye,-1),d=V.l(r),ug=o?V.s(V.a(o.p,q.p,-1),shatta):[0,0,0],dh=o?((q.ha-o.ha)%1+1)%1*shatta:0,uh=V.l(ug),R=.122*s+uh/2;if(abs(c[0])>z+R*Fo*2/W[2]*1.3||abs(c[1])>z+R*Fo*2/W[3]*1.3)return;
const px=2*R/d*Fo,ido=(uh+dh*.55*s)/d*Fo,n=o&&dh<.4&&ido>7?min(kasane,max(3,Math.ceil(ido/4))):1,C=V.a(r,ug,n>1?.5:0);L.push({q,o,s,d:V.l(C),C,R,n,ug,dh,px:min(1024,max(24,Math.ceil(px*(n>1?.8:px<90?2:px<200?1.5:1))))});
});
const tomoru=q=>{let u=Su,s=V.s(Si,q.hi===undefined?hiatari(q.p,Su):q.hi),k=s[0];for(const m of mure){const x=V.a(q.p,m.p,-1),e=1.5*kasa(m,x)/(.12+V.d(x,x));if(e>k){k=e;u=V.n(V.s(x,-1));s=V.s(m.iro||[1,.62,.3],e);}}return[u,s];};
const chikai=min(...L.map(b=>b.d)),oT=[],mT=[],ten=(A,p,o,r,c,al,g)=>{const C=V.a(p,eye,-1),R=max(r*(1+.6*g),1.5*V.l(C)/Fo),s=V.s(V.a(p,o,-1),.5),k=min(1,(r*(1+.6*g)/R)**2)/(1+1.27*V.l(s)/R),h=min(1.1,40*g*k);A.push(...V.a(C,s,-1),R,...s,0,...[1,.52,.18].map((x,i)=>c[i]*k+x*h),min(1,al*k+.8*h));};
mure.forEach((m,j)=>{const M=mt[j],dt=M?m.t-M.t:0,q=dt>1e-4&&dt<.1?shatta:0,P=[],r=m.r||.42,A=V.l(V.a(m.p,eye,-1))>chikai?oT:mT;mt[j]={t:m.t,P};for(let k=0;k<(m.n||30);k++){const p=P[k]=mureIchi(m,k),u=V.a(m.p,p,-1),e=V.a(eye,p,-1),l=V.d(u,u),hk=kasa(m,V.s(u,-1));ten(A,p,q&&M.P[k]?V.m(p,M.P[k],q):p,.002+.0005*bara(k,5),V.s((m.iro||[1,.62,.3]).map((x,i)=>x*[1,.85,.65][i]),hk*(14+6*V.d(u,e)/sqrt(l*V.d(e,e)))/(1+l/(.16*r*r))),.8,koeAta(koe,p));}});
list.forEach((q,i)=>{if(q.mushi)ten(mT,q.mushi,buri&&buri[i]&&buri[i].mushi?V.m(q.mushi,buri[i].mushi,shatta):q.mushi,.0024,V.s([.018,.011,.006],yami**2.2),.75,koeAta(koe,q.mushi));});
if(L.length+oT.length+mT.length===0)return owari();
gl.disable(gl.SCISSOR_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tx);
pg.forEach(({p,u,y})=>{gl.useProgram(p);for(const k in hu)if(u[k])(y[k]===gl.FLOAT?gl.uniform1f(u[k],hu[k]):y[k]===gl.FLOAT_VEC2?gl.uniform2fv(u[k],hu[k]):y[k]===gl.FLOAT_VEC3?gl.uniform3fv(u[k],hu[k]):gl.uniform1i(u[k],hu[k]));if(u.tM)gl.uniform1i(u.tM,13);if(u.tA)gl.uniform1i(u.tA,12);if(u.vp)gl.uniformMatrix4fv(u.vp,false,vp);if(u.uE)gl.uniform3fv(u.uE,eye);});
let T;if(L.length){
const E=L.flatMap(b=>b.e=(b.n>1?[0,1,2]:[0]).map(()=>({px:b.px}))).sort((a,b)=>b.px-a.px);let n,k=1;for(;;){n=256;let ok=0;for(;n<=2048&&!ok;n*=ok?1:2){let x=0,y=0,h=0;ok=1;for(const b of E){const p=Math.ceil(b.px*k)+2;if(p>n){ok=0;break;}if(x+p>n){x=0;y+=h;h=0;}if(y+p>n){ok=0;break;}b.x=x+1;b.y=y+1;b.w=p-2;x+=p;h=max(h,p);}}if(ok)break;k*=.8;}
T=yoi(min(n,2048));gl.bindFramebuffer(gl.FRAMEBUFFER,T.f[0]);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.viewport(0,0,T.n,T.n);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);
for(const b of L){
const w=V.s(b.C,1/b.d),r=V.n([w[1],-w[0],1e-6]),u=V.x(r,w),f=b.d/b.R,zn=b.d-b.R*1.3,zf=b.d+b.R*1.3,a=(zf+zn)/(zf-zn),M=[r[0]*f,u[0]*f,w[0]*a,w[0],r[1]*f,u[1]*f,w[1]*a,w[1],r[2]*f,u[2]*f,w[2]*a,w[2],0,0,-2*zf*zn/(zf-zn),0],bw=b.e[0].w,mm=2*b.R/bw*1000/b.s,h=b.n>1?1:0,ku=bw>100&&!h?SOU:0,A=katachi(b,0,eye,shatta),B=h?katachi(b,1,eye,shatta):A,[mk,sun]=tomoru(b.q);b.r=r;b.u=u;if(h)b.e.forEach((e,i)=>{const g=i?A.te:1-A.te;e.d=i===1?b.ug:V.a(B.saki(g),A.saki(g),-1);});
for(const{p,u}of pg.slice(0,2)){gl.useProgram(p);gl.uniformMatrix4fv(u.M,false,M);gl.uniform4f(u.uY,yami,min(1,b.q.hikaru||0),h?1/b.n/3:1,mm);gl.uniform1f(u.uN,h*b.n);gl.uniform3fv(u.uSu,mk);gl.uniform3fv(u.uSi,sun);gl.uniformMatrix3fv(u.R,false,A.Rm);gl.uniform4f(u.P,...A.pp,b.s);if(h){gl.uniformMatrix3fv(u.R2,false,B.Rm);gl.uniform4f(u.P2,...B.pp,B.jo);}}
const[{p:p1,u:u1},{p:p2,u:u2}]=pg,ran=i=>{const e=b.e[i*h];gl.viewport(e.x,e.y,e.w,e.w);},nuru=n=>h?gl.drawElementsInstanced(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0,b.n):gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);
const gawaE=i=>{const K=A.KK[i],Z=B.KK[i];gl.useProgram(p1);gl.uniform4f(u1.F,K.fuku,K.taru,A.jo,0);gl.uniform3fv(u1.C,K.C);gl.uniform3fv(u1.Nn,K.n);if(h){gl.uniform4f(u1.F2,Z.fuku,Z.taru,B.jo,0);gl.uniform3fv(u1.C2,Z.C);gl.uniform3fv(u1.N2,Z.n);}gl.bindVertexArray(G[h].a);nuru(G[h].n);};
gl.blendFunc(gl.ONE,h?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);h?gl.disable(gl.DEPTH_TEST):gl.enable(gl.DEPTH_TEST);ran(0);gawaE(1-A.te);ran(1);gl.useProgram(p2);gl.uniform4f(u2.K,...A.kubi);if(h)gl.uniform4f(u2.K2,...B.kubi);gl.uniform4f(u2.G,0,ku?0:.5,mm,A.jo);gl.bindVertexArray(D[h].a);nuru(D[h].n);
if(ku){gl.depthMask(false);gl.uniform4f(u2.G,ku,0,mm,A.jo);gl.drawElementsInstanced(gl.TRIANGLES,D[0].k,gl.UNSIGNED_SHORT,0,ku);gl.depthMask(true);}ran(2);gawaE(A.te);
}
gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.f[0]);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.f[1]);const hx=max(...E.map(b=>b.x+b.w))+1,hy=max(...E.map(b=>b.y+b.w))+1;gl.blitFramebuffer(0,0,hx,hy,0,0,hx,hy,gl.COLOR_BUFFER_BIT,gl.NEAREST);
}
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...W);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const tsubu=A=>{if(!A.length)return;gl.useProgram(pg[3].p);gl.uniform1f(pg[3].u.uH,yami);gl.bindVertexArray(U.a);gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0,A.length/12);gl.bindBuffer(gl.ARRAY_BUFFER,null);};
tsubu(oT);
if(L.length){
const{p,u}=pg[2];gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,T.t);gl.useProgram(p);gl.bindVertexArray(Q.a);L.sort((a,b)=>b.d-a.d);
for(const b of L){const k=b.e[0].w/T.n/b.R/b.n/18;gl.uniform3fv(u.uC,b.C);gl.uniform3fv(u.uR,V.s(b.r,b.R));gl.uniform3fv(u.uU,V.s(b.u,b.R));gl.uniform1f(u.uH,b.n>1?3:1);for(const e of b.e){const d=e.d||[0,0,0];gl.uniform4f(u.uB,V.d(d,b.r)*k,V.d(d,b.u)*k,0,0);gl.uniform4f(u.uT,e.x/T.n,e.y/T.n,e.w/T.n,e.w/T.n);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);}}
}
tsubu(mT);gl.bindVertexArray(null);owari();
}
return{draw,size:{haba:.206,atama:.051,chouten:G[0].v*2+D[0].v,karui:G[1].v*2+D[1].v,sou:SOU},progs:pg.map(q=>q.p)};
}
