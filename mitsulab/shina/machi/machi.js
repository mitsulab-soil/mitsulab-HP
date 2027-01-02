/* もりのまち：なかまたちが働く町（2026-12-23）。three.js r160。window.MACHI で外から動かせる
   座標：1＝町の升目ひとつ。Yが上、+Zが手前。立体は katachi.bin（tsutsumu.py で作る） */
(()=>{'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,hypot,atan2,floor,exp}=Math,Q=new URLSearchParams(location.search);
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),D2=PI/180;
let sd=Q.has('roku')?7:Date.now()%99991;const R=()=>{sd=(sd*48271)%2147483647;return sd/2147483647},pick=a=>a[R()*a.length|0],ang=a=>((a+PI)%TAU+TAU)%TAU-PI;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const M=window.MACHI={on:{},R};const em=(n,...a)=>(M.on[n]||[]).forEach(f=>f(...a));M.when=(n,f)=>(M.on[n]=M.on[n]||[]).push(f);
const cv=document.getElementById('machi'),SC=.66;let IDX,PAL,BODY,NK;
/* ── 立体の部品 */
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],AO=[.56,.74,.88,1],MEN=[[1,2,3,1,3,0],[0,1,2,0,2,3]];
class Katachi{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 add(k,x=0,y=0,z=0,ry=0,s=1,piv,tint){const[st,n,lx,ly,lz,w,h,d]=IDX[k],c=cos(ry),q=sin(ry),px=piv?piv[0]-lx:w/2,py=piv?piv[1]-ly:0,pz=piv?piv[2]-lz:d/2,t0=tint?tint[0]:1,t1=tint?tint[1]:1,t2=tint?tint[2]:1,b=BODY,P=this.p,N=this.n,C=this.c,I=this.i;let w3=P.length,wi=I.length;
  /* 面の数だけ回るので、途中で配列を作らない（起動の時間のいちばん大きな所） */
  for(let j=0,o=st*6;j<n;j++,o+=6){const v0=b[o],v1=b[o+1],v2=b[o+2],dr=b[o+3],ao=b[o+4],col=PAL[b[o+5]],ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,g=w3/3,D=DIR[dr],f=.97+((v0*7+v1*13+v2*5)%7)*.01,nx=D[0]*c+D[2]*q,ny=D[1],nz=-D[0]*q+D[2]*c;
   for(let e=0;e<4;e++){const du=e===1||e===2?1:0,dt=e>1?1:0,r0=v0+(ax===0?sg:u===0?du:dt),r1=v1+(ax===1?sg:u===1?du:dt),r2=v2+(ax===2?sg:u===2?du:dt),X=(r0-px)*s,Y=(r1-py)*s,Z=(r2-pz)*s,m=AO[ao>>(e*2)&3]*f;P[w3]=x+X*c+Z*q;N[w3]=nx;C[w3++]=col.r*m*t0;P[w3]=y+Y;N[w3]=ny;C[w3++]=col.g*m*t1;P[w3]=z-X*q+Z*c;N[w3]=nz;C[w3++]=col.b*m*t2}
   const fl=(ao&3)+(ao>>4&3)<(ao>>2&3)+(ao>>6&3)?MEN[0]:MEN[1],[a,e,i]=sg?[0,1,2]:[0,2,1];I[wi++]=g+fl[a];I[wi++]=g+fl[e];I[wi++]=g+fl[i];I[wi++]=g+fl[3+a];I[wi++]=g+fl[3+e];I[wi++]=g+fl[3+i]}return this}
 box(x0,y0,z0,x1,y1,z1,hex,top){const c=new T.Color(hex),c2=new T.Color(top||hex);for(let dr=0;dr<6;dr++){const ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,g=this.p.length/3,lo=[x0,y0,z0],hi=[x1,y1,z1];for(let e=0;e<4;e++){const r=lo.slice();if(sg)r[ax]=hi[ax];if(e===1||e===2)r[u]=hi[u];if(e>1)r[t]=hi[t];this.p.push(...r);this.n.push(...DIR[dr]);const k=dr===2?c2:c;this.c.push(k.r,k.g,k.b)}this.i.push(...(sg?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(e=>g+e))}return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const p=this.p,o=new T.Box3().setFromArray(p).getCenter(new T.Vector3);let r=0;for(let i=0;i<p.length;i+=3){const x=p[i]-o.x,y=p[i+1]-o.y,z=p[i+2]-o.z,d=x*x+y*y+z*z;if(d>r)r=d}g.boundingSphere=new T.Sphere(o,Math.sqrt(r));return g}
 mesh(m=MT){const o=new T.Mesh(this.geo(),m);o.castShadow=o.receiveShadow=true;return o}}
const MT=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0});
const GC={};const katachi=(k,s=1,piv)=>{const id=k+s+(piv||'');const g=GC[id]=GC[id]||new Katachi().add(k,0,0,0,0,s,piv).geo();const o=new T.Mesh(g,MT);o.castShadow=o.receiveShadow=true;return o};
const scene=new T.Scene,cam=new T.PerspectiveCamera(26,1,10,2400);let rd;
const sun=new T.DirectionalLight(0xffffff,3),hemi=new T.HemisphereLight(0xffffff,0x99aa77,1.2),lamps=[];
/* ── 町の置きかた：[部品,x,z,向き(度),大きさ] */
const W=165,H=115,RX=98,RZ0=-30,RZ1=58,RR=24,RW=11;
const TATE=[['sento',-92,-72,0,1.1],['dagashi',-44,-68,0,1.1],['house',2,-72,0,1.1],['koban',46,-66,0,1.1],['station',92,-70,0,1.1],['shrine',142,14,-90,1.15],['torii',121,14,-90,1.1],['yatai',-46,8,18,1],
 ['sakura',38,2,0,1.35],['sakura',-138,-82,40,1.2],['s_maple',148,-52,0,1.5],['s_maple',132,-40,60,1.2],['pine',150,52,0,1.2],['pine',128,62,120,1],['s_bamboo',152,86,0,1.5],['s_bamboo',138,94,30,1.3],['s_tree',-152,92,0,1.4],['s_tree',-126,-100,0,1.3],['s_tree',-20,-102,0,1.3],['s_tree',26,-104,80,1.2],['s_tree',66,-100,0,1.35],['pine',128,-98,0,1.1],['s_tree',-100,102,0,1.2],['s_tree',104,100,40,1.3],
 ['vending',-66,-52,0,1],['postbox',-22,-51,0,1],['phone',69,-55,0,1],['busstop',-6,-47,0,.9],['signal',112,-46,-90,.9],['signal',-113,72,90,.9],['mirror',113,72,-60,.9],['pole',-116,-48,0,1],['pole',24,-49,0,1],['bicycle',-28,-60,30,1],['scooter',118,-62,-20,1],['ajisai',22,-54,0,.8],['bonsai',-120,-66,20,.8],
 ['lantern',128,0,-90,.8],['lantern',128,28,-90,.8],['wall',148,-14,0,1],['wall',150,40,0,1],['s_lake',-4,30,0,1.7],['s_lotus',-6,29,0,.7],['d_bench',30,20,20,.8],['d_bench',62,22,-10,.8],['s_flower',74,-2,0,.6],['s_flower',62,34,0,.55],['d_flowerP',-74,30,0,.6],['d_flowery',-64,36,0,.55],['s_susuki',-30,34,0,.8],['board',-8,82,0,.9],['s_frog',12,38,-40,.35],
 ['d_logs',-104,86,20,.9],['d_logs',-103,97,8,.9],['d_crate',-34,100,0,1],['d_table',-32,84,0,.8],['d_crate',76,92,10,1],['d_crate',78,102,-10,1],['s_flower',14,100,0,.6],['d_flowerP',24,88,0,.5],['d_hedge',-150,62,0,1],['d_hedge',-132,62,0,1],['d_hedge',-114,62,0,.9]];
/* 通れない所：中心と半分の幅 */
const NARA=new Set(['s_flower','d_flowerP','d_flowery','s_susuki','s_frog','s_lotus','busstop','signal','mirror']);
const CELL=5,GX=ceil(W*2/CELL),GZ=ceil(H*2/CELL),SOLID=new Uint8Array(GX*GZ);function ceil(v){return Math.ceil(v)}
const cx=x=>clamp(floor((x+W)/CELL),0,GX-1),cz=z=>clamp(floor((z+H)/CELL),0,GZ-1);
function fusagu(x,z,hw,hd,v=1){for(let i=cx(x-hw);i<=cx(x+hw);i++)for(let j=cz(z-hd);j<=cz(z+hd);j++){const X=(i+.5)*CELL-W,Z=(j+.5)*CELL-H;if(abs(X-x)<hw+1.5&&abs(Z-z)<hd+1.5)SOLID[j*GX+i]=max(0,SOLID[j*GX+i]+v)}}
const solid=(x,z)=>abs(x)>W-6||abs(z)>H-6||SOLID[cz(z)*GX+cx(x)]>0;
function mieru(x0,z0,x1,z1){const d=hypot(x1-x0,z1-z0),n=ceil(d/2.5);for(let i=1;i<n;i++)if(solid(mix(x0,x1,i/n),mix(z0,z1,i/n)))return false;return true}
function aki(x,z){if(!solid(x,z))return[x,z];for(let r=4;r<60;r+=4)for(let a=0;a<12;a++){const X=x+cos(a*TAU/12)*r,Z=z+sin(a*TAU/12)*r;if(!solid(X,Z))return[X,Z]}return[0,56]}
function michi(x0,z0,x1,z1){[x1,z1]=aki(x1,z1);if(mieru(x0,z0,x1,z1))return[[x1,z1]];
 const s=cz(z0)*GX+cx(x0),g=cz(z1)*GX+cx(x1),from=new Int32Array(GX*GZ).fill(-1),cost=new Float32Array(GX*GZ).fill(1e9),q=[[0,s]];cost[s]=0;from[s]=s;
 while(q.length){let b=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[b][0])b=i;const[,c]=q.splice(b,1)[0];if(c===g)break;const i=c%GX,j=c/GX|0;
  for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){if(!a&&!e)continue;const I=i+a,J=j+e;if(I<1||J<1||I>GX-2||J>GZ-2)continue;const n=J*GX+I;if(SOLID[n]&&n!==g||(a&&e&&(SOLID[j*GX+I]||SOLID[J*GX+i])))continue;const k=cost[c]+hypot(a,e);if(k<cost[n]){cost[n]=k;from[n]=c;q.push([k+hypot(I-g%GX,J-(g/GX|0)),n])}}}
 if(from[g]<0)return[[x1,z1]];const p=[[x1,z1]];let c=from[g];while(c!==s&&c>=0){p.push([(c%GX+.5)*CELL-W,((c/GX|0)+.5)*CELL-H]);c=from[c]}p.reverse();
 const o=[];let at=[x0,z0],i=0;while(i<p.length){let j=p.length-1;while(j>i&&!mieru(at[0],at[1],p[j][0],p[j][1]))j--;o.push(p[j]);at=p[j];i=j+1}return o}
/* ── 環になった道路。sは道のり */
const SEG=(()=>{const a=RX-RR,L=[[-a,RZ1,a,RZ1],['c',a,RZ1-RR,PI/2],[RX,RZ1-RR,RX,RZ0+RR],['c',a,RZ0+RR,0],[a,RZ0,-a,RZ0],['c',-a,RZ0+RR,-PI/2],[-RX,RZ0+RR,-RX,RZ1-RR],['c',-a,RZ1-RR,PI]];let s=0;return L.map(g=>{const l=g[0]==='c'?RR*PI/2:hypot(g[2]-g[0],g[3]-g[1]),o={g,s,l};s+=l;return o})})(),LOOP=SEG[7].s+SEG[7].l;
function wa(s,off=0){s=(s%LOOP+LOOP)%LOOP;const q=SEG.find(q=>s<q.s+q.l+1e-6),u=(s-q.s)/q.l,g=q.g;let x,z,r;if(g[0]==='c'){const a=g[3]-u*PI/2;x=g[1]+cos(a)*RR;z=g[2]+sin(a)*RR;r=a+PI/2-PI/2;r=a}else{x=mix(g[0],g[2],u);z=mix(g[1],g[3],u);r=atan2(g[3]-g[1],g[2]-g[0])+PI/2}/* r＝外向きの角 */return{x:x+cos(r)*off,z:z+sin(r)*off,yaw:PI-r}}
const onRoad=(x,z)=>{const dx=max(0,abs(x)-(RX-RR)),mz=(RZ0+RZ1)/2,hz=(RZ1-RZ0)/2,dz=max(0,abs(z-mz)-(hz-RR));const d=dx&&dz?hypot(dx,dz)-RR:max(abs(x)-RX,abs(z-mz)-hz);return abs(d)<RW};
/* ── なかま */
const NA={tsugi:['ツギ',['ようこそ、もりのまちへ。','みち、もうすぐ つながるよ。','こっち、こっち。']],gen:['ゲン',['よし、組むか。','木は、急がせると割れる。','いい屋根に なるぞ。']],shizuku:['シズク',['お花、どうぞ。','また、来てくれる？','水、あげなくちゃ。']],toki:['トキ',['まもなく、発車します。','お忘れ物は、ありませんか。','次は、銭湯前。']],konomi:['コノミ',['大根、ぬけるかしら。','お茶が入りましたよ。','きょうは、いい土。']],uro:['ウロ',['しずかに。いま、いいところだ。','その本なら、三段目だ。','ふふ、見えているよ。']],nae:['ナエ',['芽が出たよ。','きょうは、何の日？','あめ、ふるかな。']],fushi:['フシ',['ゆっくりで、いいんじゃよ。','野菜、いらんかね。','よっこらしょ。']],tane:['タネ',['ねえねえ、どこいくの。','みーつけた。','まってー！']],mayu:['みー',['めえ。','めえぇ。']],yuzu:['ゆー',['にゃあ。','にゃ。']],zakuro:['ゆず',['ちちっ。','ぴ。']]};
M.names=NA;const ORD=Object.keys(NA);M.ORD=ORD;
const KS={mayu:.66,yuzu:.62,zakuro:.60},VV={tsugi:15,gen:14,shizuku:13,toki:14,konomi:13,uro:11,nae:14,fushi:8,tane:19,mayu:15,yuzu:20,zakuro:18};
const kf=(t,...k)=>{for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,x]=k[i-1],[b,y]=k[i];return mix(x,y,ease(b===a?0:(t-a)/(b-a)))}return k[k.length-1][1]};
class Ko{constructor(k){this.k=k;const d=NK[k],P=this.P={};this.d=d;this.kind=d.kind;this.name=NA[k][0];this.kotoba=NA[k][1];const g=this.root=new T.Group,mid=this.mid=new T.Group,up=this.up=new T.Group;this.sc=SC*(KS[k]||1)*(d.kind==='hito'?1:1.12);g.scale.setScalar(this.sc);g.add(mid);mid.add(up);
  let pv;if(d.kind==='hito'){const L=d.L,h=d.hy;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]};this.leg=L}
  else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
  else pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]};
  for(const n in pv){const o=katachi('n_'+k+'_'+n,1,pv[n]),[x,y,z]=pv[n];o.position.set(d.kind==='hito'?x-.5:x,y,z);o.rotation.order='YZX';o.rest=o.position.clone();o.want=[0,0,0];(n.startsWith('leg')?mid:up).add(o);P[n]=o}
  this.tall=(d.kind==='hito'?d.hy+13:d.kind==='yotsu'?15:13)*this.sc;this.x=this.z=0;this.y=0;this.yaw=0;this.wyaw=0;this.act='tatsu';this.t=R()*3;this.ph=R();this.q=[];this.now=null;this.v=VV[k];this.mz=0;this.mr=0;this.uz=0;this.look=0;this.ref=R()*99;scene.add(g)}
 r(n,x=0,y=0,z=0){const o=this.P[n];if(o)o.want=[x*D2,z*D2,-y*D2]}
 pose(dt){const a=this.act,t=this.t,h=this.kind,P=this.P;for(const n in P)P[n].want=[0,0,0];let mz=0,mr=0,uz=0,k=16,my=0;const b2=sin(t*TAU*.5);
  if(a==='aruku'||a==='hashiru'||a==='hakobu'){k=60;const p=this.ph*TAU,A=sin(p),B=abs(cos(p)),f=a==='hashiru'?1.45:1;
   if(h==='hito'){this.r('legL',-34*A*f);this.r('legR',34*A*f);this.r('armL',26*A*f);this.r('armR',-26*A*f);uz=.6*B*f;this.r('head',0,-4*A,3*A);this.lean=4*f*D2;if(a==='hakobu'){this.r('armL',-168);this.r('armR',-168);this.r('head',4,-2*A)}}
   else if(h==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-32*f*sin(p+q*TAU));uz=.7*B*f;this.r('head',3*sin(p*2),0,2.5*A);this.r('tail',0,14*A,18*A)}
   else{const j=max(0,A);mz=3.6*j;this.r('wingL',0,-42*j);this.r('wingR',0,42*j);this.r('head',-6*j);this.r('legL',30*j);this.r('legR',30*j)}}
  else{this.lean=0;const s=sin(t*TAU);
  if(a==='tatsu'){uz=.2*b2;this.r('armL',2);this.r('head',0,2.4*b2);this.r('tail',0,20*b2);this.r('wingL',0,-3*b2);this.r('wingR',0,3*b2)}
  else if(a==='tefuri'){const b=sin(t*TAU*1.9);this.r('armR',0,-(150+20*b));this.r('head',0,7);this.r('tail',0,28*b);if(h!=='hito'){this.r('legFR',-70-18*b);this.r('head',-6,8*b)}this.r('wingL',0,-60-30*b);this.r('wingR',0,60+30*b)}
  else if(a==='suwaru'||a==='yomu'||a==='taberu'){if(h==='hito'){this.r('legL',-88+8*b2);this.r('legR',-88-8*b2);mz=-(this.leg-1.2);this.r('head',0,3*b2);this.r('armL',-24);this.r('armR',-24);if(a==='yomu'){this.r('armL',-66,8);this.r('armR',-66,-8);this.r('head',14+3*b2,0,4*sin(t*1.3))}if(a==='taberu'){const m=max(0,sin(t*TAU*1.6));this.r('armR',-70-40*m,-14);this.r('head',8*m)}}
   else if(h==='yotsu'){this.r('legFL',-80);this.r('legFR',-80);this.r('legBL',80);this.r('legBR',80);mz=-1.9;this.r('head',a==='taberu'?24+10*sin(t*TAU*2):6+2*b2);this.r('tail',0,0,60)}else{mz=-.8;if(a==='taberu')this.r('head',40*max(0,sin(t*TAU*2.4)))}}
  else if(a==='tataku'){const u=(t*1.7)%1,s=u<.55?ease(u/.55):1-ease((u-.55)/.18);this.r('armR',-30-120*clamp(s));this.r('armL',-30-40*clamp(s));this.r('head',10-12*clamp(s));uz=.6*clamp(s);k=34}
  else if(a==='kuwa'){const u=(t*.95)%1,s=u<.5?ease(u/.5):1-ease(clamp((u-.5)/.22));this.r('armR',-50-115*s,-6);this.r('armL',-50-115*s,6);this.r('head',12-16*s);this.lean=(16-18*s)*D2;k=30}
  else if(a==='mizu'){this.r('armR',-64+8*s,-8);this.r('armL',-52+8*s,8);this.r('head',12,0,10*b2)}
  else if(a==='tobu'){const j=abs(sin(t*PI*1.9));k=40;mz=7*j;this.r('armL',0,150*j);this.r('armR',0,-150*j);this.r('legL',-20*j);this.r('legR',24*j);for(const n of['legFL','legFR'])this.r(n,-40*j);for(const n of['legBL','legBR'])this.r(n,40*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j);this.r('head',-8*j)}
  else if(a==='odoru'){const u=sin(t*TAU*1.15),j=abs(cos(t*TAU*1.15));k=30;mz=2.4*j;this.r('armL',0,70+60*u);this.r('armR',0,-70+60*u);this.r('head',0,12*u);this.r('legL',0,10*u);this.r('legR',0,10*u);this.r('tail',0,40*u);this.r('wingL',0,-60*j);this.r('wingR',0,60*j)}
  else if(a==='tsuri'){k=20;const s=sin(t*TAU*1.6);this.r('armL',0,120+14*s);this.r('armR',0,-120+14*s);this.r('legL',-24*s,6);this.r('legR',24*s,-6);this.r('legFL',30*s);this.r('legFR',-30*s);this.r('legBL',-30*s);this.r('legBR',30*s);this.r('head',-8,6*s);this.r('tail',0,40*s);this.r('wingL',0,-60-40*s);this.r('wingR',0,60+40*s)}
  else if(a==='korobu'){k=60;const u=clamp(t/2.5);mr=kf(u,[0,0],[.12,10],[.26,82],[.32,76],[.38,84],[.62,84],[.78,40],[.92,-5],[1,0]);mz=kf(u,[0,0],[.12,1.4],[.2,2.4],[.26,.2],[.32,.9],[.38,0],[1,0]);const q=kf(u,[0,0],[.12,-60],[.26,-172],[.62,-165],[.82,-60],[1,0]),hd=kf(u,[0,0],[.2,-16],[.38,-8],[.5,-46],[.62,-44],[.82,-10],[1,0]),l=kf(u,[0,0],[.12,34],[.26,14],[.38,0],[.5,-18],[1,0]);if(h==='yotsu')mr*=.4;mz+=(h==='hito'?3:0)*sin(clamp(mr,0,90)*D2);for(const n of['armL','armR','wingL','wingR'])this.r(n,q);this.r('legL',l);this.r('legR',-l*.6);this.r('head',hd)}}
  if(this.look&&P.head)P.head.want[1]+=clamp(this.look,-1.1,1.1);
  const f=1-exp(-dt*k),e=P=>{const w=P.want;P.rotation.x+=(w[0]-P.rotation.x)*f;P.rotation.y+=(w[1]-P.rotation.y)*min(1,f*.6+.02);P.rotation.z+=(w[2]-P.rotation.z)*f};for(const n in P)e(P[n]);
  this.mz+=(mz-this.mz)*f;this.uz+=(uz-this.uz)*f;this.mr+=(mr*D2-this.mr)*f;this.mid.position.y=this.mz;this.mid.rotation.x=this.mr;this.up.position.y=this.uz;this.up.rotation.x+=((this.lean||0)-this.up.rotation.x)*f;
  this.root.position.set(this.x,this.y,this.z);this.yaw+=ang(this.wyaw-this.yaw)*(1-exp(-dt*11));this.root.rotation.y=this.yaw}
 /* やることの列。iku(行く)・suru(する)・f(ひとこと) */
 iku(x,z,o={}){this.q.push({n:'iku',x,z,...o});return this}suru(act,s,o={}){this.q.push({n:'suru',act,s,...o});return this}f(fn){this.q.push({n:'f',fn});return this}
 yameru(){this.q.length=0;if(this.now&&this.now.end)this.now.end();this.now=null;return this}
 setAct(a){if(a!==this.act){this.act=a;this.t=0;this.te?.(a)}}
 iu(t,ms=2600){em('iu',this,t||pick(this.kotoba),ms)}
 muku(x,z){this.wyaw=atan2(x-this.x,z-this.z)}
 step(dt){this.t+=dt;if(this.tsuri){this.setAct('tsuri');return this.pose(dt)}
  if(this.y>0&&!this.noru&&!this.hane){this.vy=(this.vy||0)-150*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=0;const ko=this.vy<-62;this.vy=0;this.chaku?.(ko)}this.setAct('tsuri');return this.pose(dt)}
  if(!this.now){if(!this.q.length&&!M.tomeru)this.job?.(this);this.now=this.q.shift()||null;const c=this.now;if(c){if(c.n==='iku'){c.p=michi(this.x,this.z,c.x,c.z)}if(c.n==='suru'){this.setAct(c.act);c.left=c.s;if(c.yaw!==undefined)this.wyaw=c.yaw;if(c.to)this.muku(...c.to)}}}
  const c=this.now;this.look*=exp(-dt*5);
  if(!c)this.setAct('tatsu');
  else if(c.n==='f'){this.now=null;c.fn(this)}
  else if(c.n==='suru'){c.left-=dt;c.each?.(dt,c.s-c.left);if(c.left<=0){this.now=null;c.end?.()}}
  else if(c.n==='iku'){const g=c.p[0];if(!g){this.now=null;c.end?.()}else{const run=c.hashiru,v=this.v*(run?1.75:1),dx=g[0]-this.x,dz=g[1]-this.z,d=hypot(dx,dz);
    let sx=0,sz=0;/* すれ違い：近い相手を左右へよけ、ちらっと見る */
    for(const o of KO)if(o!==this&&!o.tsuri&&!o.noru&&o.y<1){const ex=o.x-this.x,ez=o.z-this.z,e=hypot(ex,ez);if(e<13&&e>.01){const fr=(ex*dx+ez*dz)/(e*d+.01);if(fr>.2){const w=(1-e/13)*1.5;sx+=(-dz/d||0)*-w;sz+=(dx/d||0)*-w;this.look=ang(atan2(ex,ez)-this.yaw)*.7;if(e<10&&this.ref<=0&&R()<.3){this.ref=9;if(R()<.5)this.iu(pick(o.kind==='hito'?['やあ。','おっと。','おさきに。','どうも。']:['あ、'+o.name+'。']),1300)}}if(e<6){sx-=ex/e*.8;sz-=ez/e*.8}}}
    this.ref-=dt;const m=min(d,v*dt);let ux=dx/(d||1)+sx,uz=dz/(d||1)+sz;const L=hypot(ux,uz)||1;ux/=L;uz/=L;let nx=this.x+ux*m,nz=this.z+uz*m;if(solid(nx,nz)&&!solid(this.x,this.z)){nx=this.x+dx/(d||1)*m;nz=this.z+dz/(d||1)*m}this.x=nx;this.z=nz;this.wyaw=atan2(ux,uz);this.ph+=m/(this.kind==='hito'?this.leg*this.sc*2.5:this.kind==='tori'?6:5.4);this.setAct(c.mochi?'hakobu':run?'hashiru':'aruku');
    c.age=(c.age||0)+dt;/* 行き先に先の子がいたら、手前で着いたことにする */const saki=c.p.length===1&&d<14&&KO.some(o=>o!==this&&issho(o)&&o.now?.n!=='iku'&&hypot(o.x-g[0],o.z-g[1])<hada(this,o)&&hypot(o.x-this.x,o.z-this.z)<hada(this,o)+.6);if(saki||d<=m+.6||c.age>30){c.p.shift();if(c.age>30)c.p.length=0}
    if(run&&this.kind==='hito'&&R()<dt*(this.k==='tane'?.045:.012)){const rest=this.now;this.now=null;this.q.unshift({n:'suru',act:'korobu',s:2.5},{n:'f',fn:()=>this.iu(pick(['……いたた。','えへへ。']),1500)},rest)}}}
  this.pose(dt)}}
/* ── 乗りもの */
class Kuruma{constructor(k,s,off,v,ry,seat,yo){this.k=k;this.s=s;this.off=off;this.v=v;this.sp=0;this.seat=seat;this.g=new T.Group;const o=katachi(k,yo);o.rotation.y=ry;this.g.add(o);scene.add(this.g);this.wait=0;this.len=IDX[k][5]*yo/2;this.place()}
 place(){const p=wa(this.s,this.off);this.x=p.x;this.z=p.z;this.yaw=p.yaw;this.g.position.set(p.x,.4+abs(sin(this.s*.9))*.22*min(1,this.sp/12),p.z);this.g.rotation.y=p.yaw-PI/2}
 step(dt){const d=this.dr;let v=d&&d.noru===this?this.v:0;if(this.wait>0){this.wait-=dt;v=0}const yz=M.yuzuru?.(this,wa(this.s+this.len+6,this.off));if(yz>0)v*=yz;/* 案内の子の前を、ふさがない */const ma=yz===0;
  const f=wa(this.s+this.len+7,this.off);let who=null;for(const o of KO)if(o.noru!==this&&!o.tsuri&&o.y<1&&hypot(o.x-f.x,o.z-f.z)<11)who=o;for(const c of KURUMA)if(c!==this&&hypot(c.x-f.x,c.z-f.z)<c.len+6)v=0;
  if(ma)v=0;if(who){v=0;this.pu=(this.pu||0)+dt;if(this.pu>1.1&&d&&d.noru===this){this.pu=-6;d.iu('プップー。',1200);const a=wa(this.s+this.len+7,this.off+(this.off>0?16:-16));if(!who.now||who.now.n!=='iku')who.yameru().iku(a.x,a.z,{hashiru:1})}}else this.pu=min(0,this.pu||0)+dt*.2;
  this.sp+=(v-this.sp)*min(1,dt*(v?1.6:7));const s0=this.s;this.s+=this.sp*dt;
  if(this.stop!==undefined){const a=((this.stop-s0)%LOOP+LOOP)%LOOP;if(a<this.sp*dt+.01&&a>=0&&this.sp>1&&!this.wait){this.wait=2.6;d?.iu(pick(['もりのまち、中央。','まもなく、発車します。']),2200)}}
  this.place();if(d&&d.noru===this){const c=cos(this.yaw-PI/2),q=sin(this.yaw-PI/2),[a,b,e]=this.seat;d.x=this.x+a*c+e*q;d.z=this.z-a*q+e*c;d.y=b+this.g.position.y;d.wyaw=this.yaw;d.yaw=this.yaw}}}
/* ── ころがる玉 */
const TAMA=[],OYATSU=[],MOSHIMO=[],KIRAKIRA=[];
let TG;const tamaGeo=()=>{if(TG)return TG;const k=new Katachi,n=3.4;for(let x=-3;x<4;x++)for(let y=-3;y<4;y++)for(let z=-3;z<4;z++){const d=hypot(x,y,z);if(d>n||d<n-1.3)continue;const a=.86,c=abs(y)<1?'#fff6e4':x*z>0?'#e4573d':'#f2b134';k.box((x-.5)*a,(y-.5)*a,(z-.5)*a,(x+.5)*a,(y+.5)*a,(z+.5)*a,c)}return TG=k.geo()};
class Tama{constructor(x,y,z){this.o=new T.Mesh(tamaGeo(),MT);this.o.castShadow=true;this.g=new T.Group;this.g.add(this.o);scene.add(this.g);this.x=x;this.y=y;this.z=z;this.vx=this.vz=this.vy=0;this.r=3;this.age=0;this.cool=0}
 step(dt){this.age+=dt;this.cool-=dt;this.vy-=120*dt;this.y+=this.vy*dt;if(this.y<this.r){this.y=this.r;this.vy=abs(this.vy)>12?-this.vy*.55:0;const f=exp(-dt*.9);this.vx*=f;this.vz*=f}
  let nx=this.x+this.vx*dt,nz=this.z+this.vz*dt;if(this.y<20&&solid(nx,this.z)){this.vx*=-.7;nx=this.x}if(this.y<20&&solid(this.x,nz)){this.vz*=-.7;nz=this.z}this.g.rotation.z-=(nx-this.x)/this.r;this.g.rotation.x+=(nz-this.z)/this.r;this.x=nx;this.z=nz;this.g.position.set(nx,this.y,nz)}
 keru(k){const a=R()*TAU,to=pick(KO.filter(o=>o!==k&&!o.noru)),dx=to.x-this.x,dz=to.z-this.z,d=hypot(dx,dz)||1,v=min(62,d*1.1+16);this.vx=dx/d*v+cos(a)*6;this.vz=dz/d*v+sin(a)*6;this.vy=30+R()*16;this.cool=.7;oto(520,.06)}}
/* ── 小さなかけら（紙吹雪・土けむり） */
let kake,KK=[],KN=240;const mt4=new T.Matrix4,qt=new T.Quaternion,eu=new T.Euler,v3=new T.Vector3,s3=new T.Vector3;
function chiru(x,y,z,n,cols,sp=26){for(let i=0;i<n;i++){const a=R()*TAU,k={x,y,z,vx:cos(a)*sp*R(),vz:sin(a)*sp*R(),vy:sp*(.6+R()*1.1),t:0,l:.8+R()*.9,c:pick(cols),r:R()*6,s:.6+R()*.9};if(KK.length>=KN)KK.shift();KK.push(k)}}
function kakeStep(dt){KK=KK.filter(k=>(k.t+=dt)<k.l);for(let i=0;i<KN;i++){const k=KK[i];if(!k){mt4.makeScale(0,0,0);kake.setMatrixAt(i,mt4);continue}k.vy-=70*dt;k.x+=k.vx*dt;k.y=max(.5,k.y+k.vy*dt);k.z+=k.vz*dt;const s=k.s*(1-k.t/k.l)*1.5;eu.set(k.r+k.t*6,k.r*2+k.t*4,0);mt4.compose(v3.set(k.x,k.y,k.z),qt.setFromEuler(eu),s3.set(s,s,s));kake.setMatrixAt(i,mt4);kake.setColorAt(i,k.c)}kake.instanceMatrix.needsUpdate=true;if(kake.instanceColor)kake.instanceColor.needsUpdate=true}
const IRO=['#ff8a65','#ffd54f','#7ec8a4','#7fb7e6','#f3a6c0','#fff6e0'].map(c=>new T.Color(c)),TSUCHI=['#a98a63','#c9ad82','#8d7350'].map(c=>new T.Color(c));
/* ── 空の色：朝・昼・夕・夜 */
const SORA=[{n:'あさ',sun:'#ffe2b8',si:2.7,h:'#dff0ff',hg:'#a7b58a',hi:1.55,bg:'#f3e3cf',a:-60,e:30,l:0},{n:'ひる',sun:'#fff3df',si:3.3,h:'#e6f3ff',hg:'#a9b886',hi:1.6,bg:'#e3ecdf',a:-34,e:52,l:0},{n:'ゆうがた',sun:'#ff9d5c',si:3.1,h:'#ffd3c0',hg:'#8c7c78',hi:1.05,bg:'#f0b48c',a:58,e:22,l:.55},{n:'よる',sun:'#8fa9e8',si:.95,h:'#5a6fae',hg:'#2a3350',hi:.85,bg:'#3d4d82',a:-40,e:48,l:1}];M.SORA=SORA;
let so=+Q.get('sora')||1,sw={...SORA[so]};const C=c=>new T.Color(c);const sc={sun:C(sw.sun),h:C(sw.h),hg:C(sw.hg),bg:C(sw.bg)};
M.sora=i=>{so=(i+4)%4;em('sora',so)};
function soraStep(dt){const s=SORA[so],f=1-exp(-dt*2.2);for(const k of['si','hi','a','e','l'])sw[k]+=(s[k]-sw[k])*f;for(const k of['sun','h','hg','bg'])sc[k].lerp(C(s[k]),f);sun.color.copy(sc.sun);sun.intensity=sw.si;hemi.color.copy(sc.h);hemi.groundColor.copy(sc.hg);hemi.intensity=sw.hi;scene.background=sc.bg;if(scene.fog)scene.fog.color.copy(sc.bg);const a=sw.a*D2,e=sw.e*D2;sun.position.set(sin(a)*cos(e)*420,sin(e)*420,cos(a)*cos(e)*420);for(const l of lamps){l.intensity=l.p*sw.l;}DAI.color.copy(sc.bg).multiplyScalar(.93);DAI.emissive.copy(sc.bg).multiplyScalar(.55*sw.l)}
const DAI=new T.MeshStandardMaterial({roughness:1});
/* ── 音（はじめは切。小さな木の音） */
let ac=null;M.oto=false;function oto(f,l=.08,g=.05){if(!M.oto)return;try{ac=ac||new(window.AudioContext||webkitAudioContext);const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+l);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0004,t+l+.05);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+l+.06)}catch(e){}}
M.nara=oto;
/* ── 視点 */
const V={x:0,z:8,d:560,yaw:.38,p:.8},G={x:0,z:8,d:560,yaw:.38,p:.8};M.V=V;M.G=G;M.kyori=()=>cam.aspect<1?1.0/clamp(cam.aspect*1.25,.42,1):1;
M.fly=(x,z,d,yaw,p)=>{M.tsuku=null;Object.assign(G,{x,z});if(d)G.d=d;if(yaw!==undefined)G.yaw=V.yaw+ang(yaw-V.yaw);if(p)G.p=p};
function camStep(dt){const f=1-exp(-dt*6);if(M.tsuku){const o=M.tsuku;G.x=o.x;G.z=o.z;if(M.noru)G.yaw=V.yaw+ang((o.yaw+PI)-V.yaw)}G.d=clamp(G.d,70,900);G.p=clamp(G.p,.12,1.45);G.x=clamp(G.x,-W,W);G.z=clamp(G.z,-H,H);for(const k in V)V[k]+=(G[k]-V[k])*(k==='yaw'&&M.noru?f*.5:f);const y=M.tsuku?12*clamp(1-(V.d-90)/400):4;cam.position.set(V.x+sin(V.yaw)*cos(V.p)*V.d,y+sin(V.p)*V.d,V.z+cos(V.yaw)*cos(V.p)*V.d);cam.lookAt(V.x,y,V.z);if(cam.view)cam.updateProjectionMatrix()}
const KO=M.KO=[],KURUMA=M.KURUMA=[];const ko=k=>KO.find(o=>o.k===k);M.ko=ko;
/* ── 道具（手に持つ物）*/
function dougu(o,g,arm='armR',y=-6){const a=o.P[arm];g.position.set(arm==='armR'?1:-1,y,1);a.add(g);return g}
function tsuchi(){const k=new Katachi;k.box(-.6,-9,-.6,.6,4,.6,'#c99a62');k.box(-2,-11,-3,2,-7.5,3,'#6b6f76');const o=k.mesh();o.rotation.x=-1.4;return o}
function kuwa(){const k=new Katachi;k.box(-.6,-13,-.6,.6,5,.6,'#c99a62');k.box(-2.4,-14,-.6,2.4,-12.6,4.4,'#7b8288');const o=k.mesh();o.rotation.x=-1.15;return o}
function jouro(){const k=new Katachi;k.box(-2.4,-4,-1,2.4,.6,3.8,'#5f9fc4');k.box(-.7,-1.5,3.8,.7,.4,8,'#5f9fc4');const o=k.mesh();return o}
/* ── 組み立て */
let ie,michis=[],nawa=[],yane;
function tateru(){
 const g=new Katachi,y=-9;/* 台：草と土 */
 const sh=(w,h,r)=>{const s=new T.Shape;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,PI/2,PI);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,PI,PI*1.5);return s};
 const slab=(s,d,y,c,b=0)=>{const e=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:14});e.rotateX(-PI/2);const m=new T.Mesh(e,new T.MeshStandardMaterial({color:c,roughness:.95}));m.position.y=y;m.receiveShadow=true;m.castShadow=true;scene.add(m);return m};
 slab(sh(W,H,20),6,-6,'#a9c274');slab(sh(W,H,20),12,-18.05,'#9a7450',0);
 const dai=new T.Mesh(new T.PlaneGeometry(6000,6000),DAI);dai.rotation.x=-PI/2;dai.position.y=-18.2;dai.receiveShadow=true;scene.add(dai);
 /* 草のむら */
 for(let i=0;i<230;i++){const x=(R()*2-1)*(W-8),z=(R()*2-1)*(H-8);if(onRoad(x,z))continue;const s=1+R()*2.4;g.box(x,0,z,x+s,.16,z+s*.8,pick(['#b6cc80','#9bb667','#bfd38b']))}
 /* 歩道と道路 */
 const ring=(o,i,y,c)=>{const mz=(RZ0+RZ1)/2,hz=(RZ1-RZ0)/2,s=sh(RX+o,hz+o,RR+o),h=sh(RX-i,hz-i,max(2,RR-i));s.holes.push(new T.Path(h.getPoints(14)));const m=slab(s,.4,y,c);m.position.z=mz;m.castShadow=false};ring(RW+6,RW+5,.0,'#dccfb4');ring(RW,RW,.18,'#7c7f82');
 for(let s=0;s<LOOP;s+=11){const p=wa(s);const b=new Katachi().box(-2.6,.6,-.45,2.6,.68,.45,'#f3efe2').mesh();b.position.set(p.x,0,p.z);b.rotation.y=p.yaw-PI/2;b.castShadow=false;b.updateMatrix();b.geometry.applyMatrix4(b.matrix);merge(g,b.geometry)}
 for(const[x,z,yoko]of[[-20,RZ0,0],[20,RZ1,0],[RX,14,1],[-RX,14,1]])for(let i=-4;i<5;i++)yoko?g.box(x+i*2.35-.75,.6,z-5,x+i*2.35+.75,.7,z+5,'#f3efe2'):g.box(x-5,.6,z+i*2.35-.75,x+5,.7,z+i*2.35+.75,'#f3efe2');
 g.box(107,.02,8,150,.3,20,'#d8cbb0');g.box(-12,.02,69,-4,.3,80,'#d8cbb0');g.box(-60,.02,20,-22,.3,26,'#e3d6ba');g.box(16,.02,20,82,.3,26,'#e3d6ba');
 /* 畑 */
 for(let r=0;r<5;r++){const z=-34+r*17;g.box(-158,0,z-5,-120,1.7,z+5,'#8a6644','#9a7550');fusagu(-139,z,16,1,0)}
 TATE.forEach(([k,x,z,r,s])=>{g.add(k,x,.25,z,r*D2,s);if(!NARA.has(k)){const[,,,,,w,,d]=IDX[k],y=abs(r%180)===90;fusagu(x,z,(y?d:w)*s/2,(y?w:d)*s/2)}});
 scene.add(g.mesh());
 /* 建てかけの家：下の段から組み上がる */
 const kg=new Katachi().add('house',0,0,0,0,1),ys=[];for(let i=0;i<kg.i.length;i+=6)ys.push([kg.p[kg.i[i]*3+1]+kg.p[kg.i[i+2]*3+1],i]);ys.sort((a,b)=>a[0]-b[0]);const ni=[];for(const[,i]of ys)for(let e=0;e<6;e++)ni.push(kg.i[i+e]);kg.i=ni;
 const lv=ys.map(y=>y[0]/2);ie={o:kg.mesh(),lv,h:3,n:0,pop:0};ie.o.position.set(-66,.3,88);ie.o.frustumCulled=false;scene.add(ie.o);fusagu(-66,88,24,16);
 const as=new Katachi;for(const x of[-91,-66,-41])for(const z of[105.5]){as.box(x-.7,0,z,x+.7,30,z+1.4,'#c79a62')}for(const y of[11,21])as.box(-93,y,105,-39,y+1.2,109,'#d9b27c');ie.as=as.mesh();scene.add(ie.as);
 /* つくりかけの道 */
 g2=new T.Group;scene.add(g2);const nb=new Katachi().box(28,.02,69,52,.35,113,'#b08d63').mesh();nb.castShadow=false;scene.add(nb);for(let i=0;i<8;i++){const z=71+i*5.2,b=new Katachi().box(30,.3,z,50,.95,z+5.1,'#7c7f82');if(i%2)b.box(39.4,.95,z+.6,40.6,1.03,z+4.5,'#f3efe2');const o=b.mesh();o.visible=false;o.castShadow=false;g2.add(o);michis.push(o)}
 for(const[x,z]of[[26,74],[54,74],[26,92],[54,92],[26,110],[54,110]]){const c=new Katachi().box(-1.8,0,-1.8,1.8,.6,1.8,'#d9542f').box(-1.1,.6,-1.1,1.1,3,1.1,'#e8683c').box(-1.12,1.4,-1.12,1.12,2.2,1.12,'#fff6e6').box(-.5,3,-.5,.5,4.6,.5,'#e8683c').mesh();c.position.set(x,.2,z);scene.add(c)}
 /* 作物 */
 for(let r=0;r<5;r++)for(let i=0;i<7;i++){const k=new Katachi,z=0;if(r%2){k.box(-1.6,0,-1.6,1.6,1.6,1.6,'#8fbf5c').box(-2.2,.5,-.8,2.2,2.1,.8,'#a7d070').box(-.8,.5,-2.2,.8,2.1,2.2,'#a7d070')}else{k.box(-.9,-.6,-.9,.9,1.4,.9,r?'#f2efe4':'#ef8a3c').box(-.5,1.4,-.5,.5,4,.5,'#6fa04a').box(-2,2.6,-.4,2,3.4,.4,'#86b85a').box(-.4,2.6,-2,.4,3.4,2,'#86b85a')}const o=k.mesh();o.position.set(-155+i*5.4,1.7,-34+r*17);o.g=R();o.scale.setScalar(o.g);scene.add(o);nawa.push(o)}
 for(const[x,z,p]of[[-92,-46,1],[-44,-46,1],[2,-46,.9],[46,-46,1],[92,-46,1],[122,14,.8],[38,14,.7],[-46,20,.9]]){const l=new T.PointLight('#ffb765',0,74,1.5);l.p=950*p;l.position.set(x,15,z);scene.add(l);lamps.push(l)}
 kake=new T.InstancedMesh(new T.BoxGeometry(1.3,1.3,1.3),new T.MeshStandardMaterial({roughness:.8}),KN);kake.frustumCulled=false;kake.setColorAt(0,IRO[0]);scene.add(kake)}
let g2;function merge(g,b){const o=g.p.length/3,A=b.attributes;g.p.push(...A.position.array);g.n.push(...A.normal.array);g.c.push(...A.color.array);for(const i of b.index.array)g.i.push(o+i)}
/* ── それぞれの仕事 */
const JOB={
 gen(o){const s=[[-94,90,PI/2],[-84,109,PI],[-50,109,PI],[-37,92,-PI/2],[-66,109,PI]],p=pick(s);if(R()<.3)o.iku(-104,92).f(()=>o.mochi(1)).iku(p[0],p[1],{mochi:1}).f(()=>o.mochi(0));else o.iku(p[0],p[1]);o.suru('tataku',4.6,{yaw:p[2],each:(dt,t)=>{if((t*1.7)%1>.73&&!o.don){o.don=1;ie.h+=.55;ie.pop=1;chiru(o.x+sin(o.yaw)*6,4,o.z+cos(o.yaw)*6,3,TSUCHI,14);oto(230+R()*40,.05)}if((t*1.7)%1<.5)o.don=0}});if(R()<.2)o.f(()=>o.iu())},
 tsugi(o){const i=michis.findIndex(m=>!m.visible);if(i<0){o.iku(40,108).suru('tobu',2.4).f(()=>{o.iu('つながった！',2400);chiru(40,8,100,60,IRO,40);em('michi')}).suru('tefuri',3).f(()=>michis.forEach(m=>m.visible=false));return}const z=min(110,73+i*5.2);o.iku(66,96).f(()=>o.mochi(1)).iku(40,z+4,{mochi:1}).f(()=>{o.mochi(0);michis[i].visible=true;michis[i].pop=1;chiru(40,2,z,8,TSUCHI,16);oto(170,.08)}).suru('tataku',2.4,{yaw:PI});if(i===3)o.f(()=>o.iu())},
 konomi(o){const z=pick([-42,-25,-8,9,26])+0,x=-154+R()*30;o.iku(x,z).suru('kuwa',5.2,{yaw:R()<.5?0:PI,each:(dt,t)=>{if((t*.95)%1>.66&&!o.don){o.don=1;chiru(o.x+sin(o.yaw)*5,1.5,o.z+cos(o.yaw)*5,3,TSUCHI,12)}if((t*.95)%1<.5)o.don=0}});if(R()<.25)o.f(()=>o.iu())},
 nae(o){const n=nawa.filter(n=>n.g>=1);if(n.length>7){const c=pick(n);o.iku(c.position.x,c.position.z+8,{hashiru:R()<.4}).suru('tobu',1.1,{to:[c.position.x,c.position.z],end:()=>{c.g=.05;chiru(c.position.x,4,c.position.z,7,IRO,18);oto(700,.06)}});if(R()<.3)o.f(()=>o.iu('とれた！',1500))}else{const c=pick(nawa);o.iku(c.position.x,c.position.z+8).suru('mizu',3,{to:[c.position.x,c.position.z],each:dt=>{for(const n of nawa)if(hypot(n.position.x-c.position.x,n.position.z-c.position.z)<9)n.g=min(1,n.g+dt*.22)}});if(R()<.2)o.f(()=>o.iu())}},
 shizuku(o){const p=pick([[74,-2],[62,34],[-74,30],[-64,36],[14,100],[24,88],[22,-54]]);o.iku(p[0]+(R()<.5?9:-9),p[1]+6).suru('mizu',4,{to:p,end:()=>chiru(p[0],8,p[1],5,[IRO[4],IRO[1]],10)});if(R()<.3)o.f(()=>o.iu()).suru('tefuri',1.6)},
 uro(o){o.iku(34,30).f(()=>{o.x=30;o.z=21.5;o.y=0;o.hon.visible=true}).suru('yomu',22+R()*14,{yaw:20*D2,end:()=>{o.hon.visible=false;o.x=33;o.z=29}});if(R()<.4)o.iku(50,32).suru('tatsu',2).f(()=>o.iu())},
 tane(o){const t=pick([ko('yuzu'),ko('mayu'),ko('zakuro')]);o.iku(t.x+R()*8-4,t.z+R()*8-4,{hashiru:1}).suru(pick(['tobu','tefuri','tatsu']),1.4,{to:[t.x,t.z]});if(R()<.25)o.f(()=>o.iu())},
 yuzu(o){const r=R();if(r<.4)o.iku(-70+R()*140,30+R()*12,{hashiru:R()<.5});else if(r<.6)o.iku(-60+R()*120,-48);else if(r<.8)o.iku(110+R()*20,34+R()*10);else o.iku(-20+R()*40,88);o.suru(pick(['suwaru','suwaru','tatsu']),3+R()*5);if(R()<.2)o.f(()=>o.iu())},
 mayu(o){o.iku(-70+R()*145,R()<.5?38+R()*4:-10+R()*6).suru(pick(['taberu','tatsu','suwaru']),3+R()*4);if(R()<.2)o.f(()=>o.iu())},
 zakuro(o){const r=R();if(r<.45)o.f(()=>tonde(o,...pick([[-92,42,-72],[2,31,-72],[46,23,-66],[92,29,-70],[121,29,14],[38,41,2],[-46,27,8],[-8,19,82]])));else o.iku(-60+R()*120,36+R()*6).suru(pick(['tatsu','taberu']),2+R()*3);if(R()<.2)o.f(()=>o.iu())},
 toki(o){noseru(o,KURUMA[0])},fushi(o){noseru(o,KURUMA[1])}};
/* 鳥はとぶ */
function tonde(o,x,y,z){const x0=o.x,y0=o.y,z0=o.z,d=hypot(x-x0,z-z0),s=max(1.2,d/46);o.hane=true;o.q.unshift({n:'suru',act:'tefuri',s,to:[x,z],each:(dt,t)=>{const u=ease(clamp(t/s));o.x=mix(x0,x,u);o.z=mix(z0,z,u);o.y=mix(y0,y,u)+sin(u*PI)*16},end:()=>{if(o.tsuri)return;o.x=x;o.z=z;o.y=y;if(y<=0)o.hane=false}});if(y>0)o.q.push({n:'suru',act:'tatsu',s:4+R()*6},{n:'f',fn:()=>{const p=aki(x+R()*30-15,z+34);tonde(o,p[0],0,p[1])}})}
function noseru(o,c){const p=wa(c.s,c.off+(c.off>0?13:-13));o.iku(p.x,p.z,{hashiru:1}).f(()=>{if(hypot(o.x-c.x,o.z-c.z)>40)return;o.noru=c;c.dr=o}).suru('suwaru',9e9,{end:()=>{o.noru=null;o.y=0}})}
/* ── あそび */
const jiyu=o=>!o.noru&&!o.tsuri;
M.osu=o=>{oto(620+R()*200,.07);o.iu();if(o.noru){o.now&&(o.act='tefuri',o.t=0,setTimeout(()=>{if(o.noru)o.act='suwaru'},1500));return}if(o.hane)return;const n=o.now;o.q.unshift({n:'suru',act:o.kind==='hito'&&R()<.5?'tefuri':'tobu',s:1.7,yaw:V.yaw});if(n){if(n.n==='suru'){n.s=n.left=max(.5,n.left);if(!n.end||n.left>1e6)o.q.splice(1,0,n);else o.q.splice(1,0,n)}else o.q.splice(1,0,{...n})}o.now=null;chiru(o.x,o.tall,o.z,8,IRO,16);em('osu',o)};
M.tsukamu=o=>{if(o.k==='uro')o.hon.visible=false;o.q.length=0;o.now=null;o.noru=null;o.hane=false;o.tsuri=true;o.mochi?.(0);oto(880,.1);em('tsukamu',o)};
M.hanasu=o=>{o.tsuri=false;o.vy=0;if(o.y<=0)o.y=.01;o.chaku=(h)=>{chiru(o.x,1,o.z,8,TSUCHI,14);oto(140,.09);const p=aki(o.x,o.z);o.x=p[0];o.z=p[1];if(h&&R()<.5)o.suru('korobu',2.5).f(()=>o.iu(pick(['……いたた。','びっくりした。']),1500));else o.suru('tobu',1.1).f(()=>o.iu(pick(['ふわっとした！','もういっかい！','ここ、どこ？']),1800))};em('hanasu',o)};
const kokode=(x,z,r,i,n)=>[x+cos(i/n*TAU+.4)*r,z+sin(i/n*TAU+.4)*r];
M.yobu=(x,z)=>{const l=KO.filter(jiyu);l.forEach((o,i)=>{if(o.k==='uro')o.hon.visible=false;o.yameru();o.hane=false;if(o.y>0)o.y=.01,o.chaku=null;const p=kokode(x,z,l.length>7?24:16,i,l.length);o.iku(p[0],p[1],{hashiru:1}).suru('odoru',7,{to:[x,z],each:(dt)=>{o.muku(x,z)}}).suru('tobu',1.2)});KURUMA.forEach(c=>c.dr?.noru&&c.dr.iu('プップー！',1500));oto(520,.15);setTimeout(()=>oto(780,.2),140);let n=0;const id=setInterval(()=>{if(++n>4)clearInterval(id);chiru(x,10,z,14,IRO,34)},1500);em('yobu')};
M.oyatsu=(x,z)=>{[x,z]=aki(x,z);const k=pick(['d_cake','d_dango','d_cup']),o=katachi(k,k==='d_dango'?.8:.62);o.position.set(x,30,z);scene.add(o);const f={o,x,z,n:0,left:1,v:0};OYATSU.push(f);const l=KO.filter(o=>jiyu(o)&&o.now?.act!=='odoru').sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)).slice(0,5);l.forEach((o,i)=>{if(o.k==='uro')o.hon.visible=false;o.yameru();o.hane=false;if(o.y>0)o.y=.01,o.chaku=null;const p=kokode(x,z,15,i,l.length);o.iku(p[0],p[1],{hashiru:1}).f(()=>f.n++).suru('taberu',6,{to:[x,z],each:dt=>{f.left-=dt/26;if(R()<dt*2)chiru(x,5,z,1,IRO,8)}}).suru('tobu',1.4).f(()=>{if(!i)o.iu(pick(['ごちそうさま！','おいしい！','もうひとつ？']),2000)})});if(l[0])l[0].iu(pick(['あっ、おやつ！','いいにおい。']),1500);oto(660,.1);em('oyatsu')};
M.tama=(x,z)=>{if(TAMA.length>2){scene.remove(TAMA.shift().g)}const t=new Tama(x,46,z);TAMA.push(t);oto(400,.12);em('tama')};
const OKU={sakura:['sakura',1,'さくら'],ki:['s_tree',1.1,'木'],hana:['s_flower',.6,'花'],ie:['house',.8,'家'],mise:['yatai',.9,'屋台'],post:['postbox',1,'ポスト'],bench:['d_bench',.8,'ベンチ'],torii:['torii',.9,'鳥居'],akari:['lantern',.8,'灯ろう'],kasa:['d_umbrella',.7,'かさ']};M.OKU=OKU;
M.oku=(id,x,z,ry=0,sizuka)=>{const[k,s,na]=OKU[id];if(!sizuka&&(solid(x,z)||onRoad(x,z)||abs(x)>W-10||abs(z)>H-10)){em('dame');return}const o=katachi(k,s);o.position.set(x,.2,z);o.rotation.y=ry;o.pop=0;scene.add(o);const w=IDX[k][5]*s/2,d=IDX[k][7]*s/2,r=max(w,d)*.8,m={id,x,z,ry,o,r};if(id!=='hana'){fusagu(x,z,r,r);KO.forEach(a=>{if(jiyu(a)&&a.y<1&&solid(a.x,a.z)){[a.x,a.z]=aki(a.x,a.z);a.now&&a.now.n==='iku'&&(a.now.p=michi(a.x,a.z,a.now.x,a.now.z))}})}MOSHIMO.push(m);if(!sizuka){chiru(x,4,z,18,IRO,26);oto(560,.1);const n=KO.filter(jiyu).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0];if(n&&!n.hane){const g=n.now;n.yameru().iku(x,z+r+7,{hashiru:1}).suru('tobu',1.4,{to:[x,z]}).f(()=>n.iu(pick([`${na}だ！`,`ここに、${na}。いいね。`,`もしもが、かたちになった。`]),2200))}em('oku',MOSHIMO)}};
M.modosu=()=>{const m=MOSHIMO.pop();if(!m)return;scene.remove(m.o);if(m.id!=='hana')fusagu(m.x,m.z,m.r,m.r,-1);chiru(m.x,6,m.z,10,TSUCHI,18);em('oku',MOSHIMO)};M.MOSHIMO=MOSHIMO;
/* ── 体の幅だけ、かならず間をあける。歩いている方がよけ、止まっている子は動かさない（案内のツギが、本を読むウロの中を通りぬけていた・2027-01-03） */
const HABA=o=>o.kind==='hito'?5.6:o.kind==='tori'?2.6:o.k==='mayu'?5.6:4.4,hada=(a,b)=>HABA(a)+HABA(b),issho=o=>!o.noru&&!o.tsuri&&!o.hane&&o.y<1;
function hanareru(){for(let n=0;n<2;n++)for(let i=1;i<KO.length;i++)for(let j=0;j<i;j++){const a=KO[i],b=KO[j];if(!issho(a)||!issho(b))continue;let x=a.x-b.x,z=a.z-b.z,d=hypot(x,z);const k=hada(a,b);if(d>=k)continue;if(d<.01){x=1;z=0;d=1}const A=a.now?.n==='iku',B=b.now?.n==='iku',w=A===B?.5:A?1:0,p=k-(d===1&&x===1&&!z?0:d);x/=d;z/=d;
 for(const[o,q]of[[a,p*w],[b,-p*(1-w)]]){if(!q)continue;const X=o.x+x*q,Z=o.z+z*q;if(!solid(X,Z)||solid(o.x,o.z)){o.x=X;o.z=Z}else{/* 壁ぎわは、横へ抜ける */const t=abs(q)*(i%2?1:-1);for(const s of[t,-t])if(!solid(o.x-z*s,o.z+x*s)){o.x-=z*s;o.z+=x*s;break}}o.root.position.x=o.x;o.root.position.z=o.z}}}
/* ── 時間をすすめる */
function step(dt){for(const c of KURUMA)c.step(dt);for(const o of KO)o.step(dt);hanareru();
 for(const t of TAMA){t.step(dt);for(const o of KO){if(!jiyu(o)||o.hane)continue;const d=hypot(o.x-t.x,o.z-t.z);if(d<7&&t.y<12&&t.cool<0){t.keru(o);o.wyaw=atan2(t.vx,t.vz)}}if(t.age<45)for(const k of['tane','yuzu','mayu','tsugi']){const o=ko(k);if(jiyu(o)&&!o.hane&&(!o.otta||(o.otta-=dt)<=0)&&o.now?.act!=='odoru'&&o.now?.act!=='korobu'&&o.now?.act!=='taberu'){o.otta=.6+R()*.5;o.mochi?.(0);o.yameru().iku(t.x+t.vx*.35,t.z+t.vz*.35,{hashiru:1})}}}
 for(let i=TAMA.length;i--;)if(TAMA[i].age>60){scene.remove(TAMA[i].g);TAMA.splice(i,1)}
 for(let i=OYATSU.length;i--;){const f=OYATSU[i];if(f.o.position.y>.3){f.v-=120*dt;f.o.position.y=max(.3,f.o.position.y+f.v*dt)}f.age=(f.age||0)+dt;const s=clamp(f.left,.0,1);f.o.scale.setScalar(max(.01,s));if(f.left<.08||f.age>30){scene.remove(f.o);OYATSU.splice(i,1)}}
 for(const m of MOSHIMO)if(m.o.pop<1){m.o.pop=min(1,m.o.pop+dt*2.2);const p=m.o.pop;m.o.scale.setScalar(max(.01,1+2.3*(p-1)**3+1.3*(p-1)**2))}
 for(const m of michis)if(m.pop>0){m.pop=max(0,m.pop-dt*3);m.position.y=m.pop*3}
 for(const n of nawa){n.g=min(1,n.g+dt*.012);const s=max(.05,n.g);n.scale.setScalar(n.scale.x+(s-n.scale.x)*min(1,dt*8))}
 ie.pop*=exp(-dt*9);let n=0;const L=ie.lv;while(n<L.length&&L[n]<ie.h)n++;ie.o.geometry.setDrawRange(0,n*6);ie.o.scale.y=1+ie.pop*.02;ie.as.visible=ie.h<30;if(ie.h>30&&!ie.ok){ie.ok=8;ko('gen').iu('できた！',2600);chiru(-66,30,88,80,IRO,44);em('ie')}if(ie.ok){ie.ok-=dt;if(ie.ok<=0){ie.ok=0;ie.h=3;chiru(-66,14,88,50,TSUCHI,40)}}
 kakeStep(dt);soraStep(dt);camStep(dt)}
M.step=step;M.Katachi=Katachi;M.katachi=katachi;M.Ko=Ko;M.MT=MT;M.michi=michi;M.aki=aki;M.sun=sun;M.hemi=hemi;M.rd=()=>rd;M.tsuchi=tsuchi;M.dougu=dougu;M.ieH=h=>{ie.h=h;ie.ok=0};M.draw=()=>rd.render(scene,cam);M.cam=cam;M.scene=scene;M.T=T;
M.toScreen=(x,y,z)=>{v3.set(x,y,z).project(cam);return{x:(v3.x+1)/2*cv.clientWidth,y:(1-v3.y)/2*cv.clientHeight,ok:v3.z<1}};
M.jimen=(px,py,h=0)=>{const a=new T.Vector3(px/cv.clientWidth*2-1,1-py/cv.clientHeight*2,.5).unproject(cam).sub(cam.position).normalize(),t=(h-cam.position.y)/a.y;return t>0?[cam.position.x+a.x*t,cam.position.z+a.z*t]:null};
M.dare=(px,py)=>{let b=null,bd=1e9;for(const o of KO){const p=M.toScreen(o.x,o.y+o.tall*.5,o.z),q=M.toScreen(o.x,o.y+o.tall,o.z),r=max(24,abs(p.y-q.y)*2.1),d=hypot(p.x-px,p.y-py);if(d<r&&d<bd){bd=d;b=o}}return b};
const iconE=k=>{const tm=k==='tama',s=new T.Scene,g=tm?new T.Mesh(tamaGeo(),MT):katachi(k),b=tm?[0,0,0,0,0,7,0,7]:IDX[k],w=b[5],h=b[6],d=b[7],r=hypot(w,h,d)*.5,c=new T.OrthographicCamera(-r,r,r,-r,.1,900),l=new T.DirectionalLight(0xffffff,3);l.position.set(.5,1.2,1);s.add(g,l,new T.HemisphereLight(0xffffff,0xb8b090,2));c.position.set(120,110,200);c.lookAt(0,h/2,0);c.position.y+=0;return[s,c]},iconK=(n,y)=>{const o=document.createElement('canvas');o.width=o.height=n;o.getContext('2d').drawImage(cv,0,y,n,n,0,0,n,n);return o};
M.icon=(k,n=132)=>{const[s,c]=iconE(k);rd.setPixelRatio(1);rd.setSize(n,n,false);rd.setClearColor(0,0);rd.render(s,c);return iconK(n,0)};
/* 町を見せた後に、部品の絵を一枚撮る。画面の隅に描いて写し、同じコマのうちに町を描き直す（画面の大きさを変えないので、ちらつかない） */
M.iconAto=(k,n=132)=>{n=Math.min(n,cv.width,cv.height);const[s,c]=iconE(k),r=rd.getPixelRatio(),z=rd.getSize(new T.Vector2);rd.setClearColor(0,0);rd.setViewport(0,0,(n+.01)/r,(n+.01)/r);rd.render(s,c);const o=iconK(n,cv.height-n);rd.setViewport(0,0,z.x,z.y);M.draw();return o};
M.photo=f=>{rd.render(scene,cam);cv.toBlob(f,'image/png')};
function size(){const w=cv.clientWidth,h=cv.clientHeight,d=min(devicePixelRatio||1,Q.has('roku')?1:2);if(!w||!h)return;rd.setPixelRatio(min(d,1.75));rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();em('size')}
let last=0,go=true,ms=16,hi=true;function loop(now){if(!go)return;requestAnimationFrame(loop);if(document.hidden)return;if(M.yasumi){last=now;camStep(.016);rd.render(scene,cam);em('koma',0);return}const dt=min(.05,(now-last)/1000||.016);last=now;step(dt);rd.render(scene,cam);em('koma',dt);ms+=(dt*1000-ms)*.02;if(hi&&ms>34){hi=false;rd.setPixelRatio(1);sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(1024,1024)}}
async function yomu(){const u=cv.dataset.src||'machi/katachi.bin';if('DecompressionStream'in window){try{const r=await fetch(u+'.gz');if(r.ok){const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return b}}catch(e){}}return(await fetch(u)).arrayBuffer()}
(async()=>{try{rd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('roku')})}catch(e){document.body.classList.add('dame');return}
 rd.debug.checkShaderErrors=false;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=.92;
 const b=await yomu();dispatchEvent(new Event('machi-todoita'));if(document.readyState==='loading')await new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true}));/* 受け口がそろってから */const n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));IDX=J.idx;NK=J.nk;PAL=J.pal.map(c=>new T.Color('#'+c));BODY=new Uint8Array(b,4+n);if(J.sa){/* 縮みやすい並び（軸ごと・前との差）を、面ごとに戻す */const s=BODY,N=s.length/6|0,o=new Uint8Array(N*6);for(let a=0;a<6;a++)for(let i=0,v=0,p=a*N,q=a;i<N;i++,q+=6)o[q]=v=a<3?v+s[p+i]&255:s[p+i];BODY=o}
 scene.fog=new T.Fog(0xffffff,900,2300);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-215,right:215,top:190,bottom:-190,near:80,far:820});sun.shadow.bias=-.0006;sun.shadow.normalBias=.7;sun.shadow.radius=3;scene.add(sun,sun.target,hemi);
 tateru();for(const k of ORD)KO.push(new Ko(k));
 KURUMA.push(new Kuruma('bus',40,-5.2,26,0,[14,17,0],1),new Kuruma('keitruck',300,-5.2,15,0,[8,8.5,0],1.05));KURUMA[0].stop=SEG[4].s+(RX-RR)+6;
 for(const o of KO){const p=aki(...({tsugi:[60,92],gen:[-86,108],shizuku:[60,-2],konomi:[-140,-8],uro:[34,30],nae:[-130,30],tane:[-20,38],mayu:[52,38],yuzu:[-10,42],zakuro:[-30,40]}[o.k]||[0,40]));o.x=p[0];o.z=p[1];o.yaw=o.wyaw=R()*TAU;o.job=JOB[o.k];o.mochi=()=>{}}
 for(const k of['gen','tsugi']){const o=ko(k),h=dougu(o,tsuchi()),z=k==='gen'?new Katachi().box(-15,0,-1.4,15,2.6,1.4,'#d9b27c'):new Katachi().box(-8,0,-4,8,2.4,4,'#7c7f82');const m=z.mesh();m.position.set(0,26,0);o.up.add(m);m.visible=false;o.mochi=v=>{m.visible=!!v;h.visible=!v};o.te=a=>{h.visible=a==='tataku'}}
 {const o=ko('konomi'),h=dougu(o,kuwa());o.te=a=>{h.visible=a==='kuwa'||a==='aruku'}}for(const k of['nae','shizuku']){const o=ko(k),h=dougu(o,jouro(),'armR',k==='nae'?-4:-6);o.te=a=>{h.visible=a==='mizu'}}
 {const o=ko('uro'),m=katachi('d_book',.62);m.position.set(0,7,7);m.rotation.x=.5;o.up.add(m);m.visible=false;o.hon=m}
 [['toki',0],['fushi',1]].forEach(([k,i])=>{const o=ko(k),c=KURUMA[i];o.noru=c;c.dr=o;o.q.push({n:'suru',act:'suwaru',s:9e9,end:()=>{o.noru=null;o.y=0}})});
 for(const f of M.on.icon||[])f();size();addEventListener('resize',size);V.d=G.d=560*M.kyori();for(let i=0;i<40;i++)step(.05);M.ready=true;em('ready');if(Q.has('shita'))M.step(.016);if(!Q.has('roku')){requestAnimationFrame(loop)}else M.draw();document.body.classList.add('dekita')})();
})();
