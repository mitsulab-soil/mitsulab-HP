/* © mitsulab. こびとたち（形と動きはmitsulab の共通部品）。写実の景色の一つ一つに、応えるこびとがいる。見えているあいだだけ動く。
   生き物のこびとは、自分の受けとり方を連れて歩く。変わるのは実在の景色のほうで、こびとは変わらない（2026-12-27） */
import{IKI,kumu}from'./kobito-iki.js?v=1228a';
import{SHU2}from'./kobito-iki2.js?v=1228b';
const D2=Math.PI/180,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RT={idx:{},nk:{}};
const [{SHU,Tsubu},{dogu:doguKata}]=await Promise.all([import('./kobito-shu.js?v=1227t'),import('./kobit-dogu.js?v=1')]);
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const gyo=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);return[a*c*s,(-a*d*e+b*f)*s,(a*d*f+b*e)*s,x,d*s,c*e*s,-c*f*s,y,-b*c*s,(b*d*e+a*f)*s,(-b*d*f+a*e)*s,z]};
const kf=(u,...a)=>{for(let i=1;i<a.length;i++)if(u<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i],e=(u-p)/(r-p);return q+(s-q)*e*e*(3-2*e)}return a[a.length-1][1]};
Object.assign(SHU,SHU2);
const OKISA={...Object.fromEntries(Object.entries(SHU).map(([k,q])=>[k,q.s])),mayu:.80,yuzu:.76,zakuro:.72,hachi:.8,koumori:.72,inu:.8,kaeru:.66};
class Ko{constructor(k){const d=RT.nk[k];kumu(k,d.kind,gl,G);this.k=k;this.kind=d.kind;this.s=OKISA[k]||1;this.hy=d.hy;let pv;if(d.kind==='hito'){const L=this.leg=d.L,h=d.hy;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]}}
   else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
   else if(d.fly){const y=k==='hachi'?9:8;pv={legL:[-1.5,2,0],legR:[1.5,2,0],wingL:[-3.5,y,-1],wingR:[4.5,y,-1],body:[0,1,0],head:[0,d.hy,1]}}
   else pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]};
   if(d.pv)Object.assign(pv,d.pv);
   this.P=Object.entries(pv).map(([n,p])=>({n,p,ashi:n.startsWith('leg'),r:[0,0,0],w:[0,0,0],x:p[0]-(d.kind==='hito'?.5:0)}));this.Q=Object.fromEntries(this.P.map(p=>[p.n,p]));this.mz=this.mr=this.uz=this.le=this.kt=0}
 r(n,x=0,y=0,z=0){const p=this.Q[n];if(p)p.w=[x*D2,z*D2,-y*D2]}
 pose(dt,a,t,ph,look){const h=this.kind,{sin,cos,abs,max,min,PI}=Math;for(const p of this.P)p.w=[0,0,0];let mz=0,mr=0,uz=0,le=0,kt=0,k=16;const b2=sin(t*PI);this.act=a;
  if(a==='kakeru'){k=70;const[h0,h1,hv]=RT.nk[this.k].hane||(this.k==='hachi'?[24,26,95]:[12,44,13]),f=sin(t*hv);this.r('wingL',0,-h0-h1*f);this.r('wingR',0,h0+h1*f);le=12;uz=.5*sin(t*3);this.r('legL',26);this.r('legR',26);this.r('head',-6,6*sin(t*1.1))}
  else if(a==='kagu'){k=16;const p=ph*TAU,A=sin(p);for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-26*sin(p+q*TAU));this.r('head',34+5*sin(t*9),8*sin(t*1.7));this.r('tail',0,34*sin(t*11));void A}
  else if(a==='aruku'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-34*A);this.r('legR',34*A);this.r('armL',26*A);this.r('armR',-26*A);uz=.6*B;this.r('head',0,-4*A,3*A);le=4}
    else if(h==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-32*sin(p+q*TAU));uz=.7*B;this.r('head',3*sin(p*2),0,2.5*A);this.r('tail',0,14*A,18*A)}
    else{const j=max(0,A);mz=3.6*j;this.r('wingL',0,-42*j);this.r('wingR',0,42*j);this.r('head',-6*j);this.r('legL',30*j);this.r('legR',30*j)}}
  else if(a==='tatsu'){uz=.2*b2;this.r('armL',2);this.r('head',0,2.4*b2);this.r('tail',0,20*b2);this.r('wingL',0,-3*b2);this.r('wingR',0,3*b2)}
  else if(a==='tefuri'){const b=sin(t*TAU*1.9);this.r('armR',0,-(150+20*b));this.r('head',0,7);this.r('tail',0,28*b);if(h!=='hito'){this.r('legFR',-70-18*b);this.r('head',-6,8*b)}this.r('wingL',0,-60-30*b);this.r('wingR',0,60+30*b)}
  else if(a==='suwaru'||a==='yomu'){if(h==='hito'){this.r('legL',-88+8*b2);this.r('legR',-88-8*b2);mz=-(this.leg-1.2);this.r('head',0,3*b2);this.r('armL',-24);this.r('armR',-24);if(a==='yomu'){this.r('armL',-66,8);this.r('armR',-66,-8);this.r('head',14+3*b2,0,4*sin(t*1.3))}}else if(h==='yotsu'){const[q,s]=IKI[this.k]?.su||[80,-1.9];this.r('legFL',-q);this.r('legFR',-q);this.r('legBL',q);this.r('legBR',q);mz=s;this.r('head',6+2*b2);this.r('tail',0,0,60)}else mz=-.8}
  else if(a==='tataku'){const u=(t*1.7)%1,e=x=>x*x*(3-2*x),s=u<.55?e(u/.55):1-e(clamp((u-.55)/.18,0,1));this.r('armR',-30-120*s);this.r('armL',-30-40*s);this.r('head',10-12*s);uz=.6*s;k=34}
  else if(a==='tobu'){const j=abs(sin(t*PI*1.9));k=40;mz=7*j;this.r('armL',0,150*j);this.r('armR',0,-150*j);this.r('legL',-20*j);this.r('legR',24*j);for(const n of['legFL','legFR'])this.r(n,-40*j);for(const n of['legBL','legBR'])this.r(n,40*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j);this.r('head',-8*j)}
  else if(a==='odoru'){const u=sin(t*TAU*1.15),j=abs(cos(t*TAU*1.15));k=30;mz=2.4*j;this.r('armL',0,70+60*u);this.r('armR',0,-70+60*u);this.r('head',0,12*u);this.r('legL',0,10*u);this.r('legR',0,10*u);this.r('tail',0,40*u);this.r('wingL',0,-60*j);this.r('wingR',0,60*j)}
  else if(a==='hashiru'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-56*A);this.r('legR',56*A);this.r('armL',62*A-14,14);this.r('armR',-62*A-14,-14);uz=1.7*B;le=13;this.r('head',-7,-5*A,3*A)}else if(h==='yotsu'){const C=sin(p+.9);for(const n of['legFL','legFR'])this.r(n,-52*A);for(const n of['legBL','legBR'])this.r(n,52*C);mr=7*C;mz=2.2*max(0,A);this.r('head',-5*C);this.r('tail',-26,10*A)}else{mz=7+1.4*A;const f=sin(t*34);this.r('wingL',0,-60-44*f);this.r('wingR',0,60+44*f);le=16;this.r('legL',34);this.r('legR',34)}}
  else if(a==='hakobu'||a==='mochiage'){k=40;const p=ph*TAU,A=a==='hakobu'?sin(p):0,B=a==='hakobu'?abs(cos(p)):.5+.5*sin(t*7);this.r('legL',-32*A);this.r('legR',32*A);const f=a==='hakobu'?0:2.5*sin(t*9);this.r('armL',-12,154+f);this.r('armR',-12,-154+f);this.r('head',4,-2*A);uz=.6*B}
  else if(a==='sasage'){k=16;this.r('armL',-12,154+1.6*sin(t*1.7));this.r('armR',-12,-154+1.6*sin(t*1.7));this.r('head',-7,5*sin(t*.8));uz=.3*sin(t*1.7)}
  else if(a==='bon'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-30*A);this.r('legR',30*A);this.r('armL',-72,7);this.r('armR',-72,-7);uz=.5*abs(cos(p));this.r('head',0,-3*A,2*A)}
  else if(a==='banzai'){k=30;const j=abs(sin(t*PI*2.1));mz=6*j;this.r('armL',-20,168+8*j);this.r('armR',-20,-168-8*j);this.r('head',-12,6*sin(t*PI*2.1));this.r('legL',-16*j);this.r('legR',20*j);for(const n of['legFL','legFR'])this.r(n,-50*j);for(const n of['legBL','legBR'])this.r(n,50*j);this.r('tail',-20*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j)}
  else if(a==='osu'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-36*A);this.r('legR',36*A);this.r('armL',-84,5);this.r('armR',-84,-5);le=17;uz=.6*abs(cos(p));this.r('head',-10,0,2*A)}
  else if(a==='noboru'){k=30;const p=ph*TAU,A=sin(p);if(h==='yotsu'){mr=-78;mz=6;for(const n of['legFL','legBR'])this.r(n,-34*A);for(const n of['legFR','legBL'])this.r(n,34*A);this.r('head',24);this.r('tail',-20,12*A)}else{this.r('armL',-146+34*A);this.r('armR',-146-34*A);this.r('legL',-34+30*A);this.r('legR',-34-30*A);this.r('head',-12,4*A)}}
  else if(a==='nuru'){k=26;const u=sin(t*4.6);this.r('armR',-104+42*u,-6);this.r('armL',-34,6);this.r('head',-8+8*u,3*u);uz=.35*(1+u)}
  else if(a==='neru'){k=8;const b=sin(t*1.5);if(h==='hito'){this.r('legL',-86);this.r('legR',-86);mz=-(this.leg-1.2);this.r('armL',-20);this.r('armR',-20);this.r('head',22+6*b,7);le=3+1.4*b}else if(h==='yotsu'){const[q,s]=IKI[this.k]?.su||[84,-1.9];for(const n of['legFL','legFR'])this.r(n,-q);for(const n of['legBL','legBR'])this.r(n,q);mz=s;this.r('head',26+3*b,0,30);this.r('tail',0,0,70)}else{mz=-.8;this.r('head',30+4*b,0,40)}uz=.3*b}
  else if(a==='ashibura'){k=20;this.r('legL',-20+26*sin(t*3.4));this.r('legR',-20-26*sin(t*3.4));mz=-(this.leg-.6);this.r('armL',12,10);this.r('armR',12,-10);this.r('head',0,5*sin(t*1.7))}
  else if(a==='haneru'){k=30;this.r('armL',0,140);this.r('armR',0,-140);this.r('legL',-46);this.r('legR',34);for(const n of['legFL','legFR'])this.r(n,-62);for(const n of['legBL','legBR'])this.r(n,62);this.r('wingL',0,-80);this.r('wingR',0,80);this.r('tail',-30);this.r('head',-8)}
  else if(a==='aizu'){k=26;const u=sin(t*6.2);this.r('armR',0,-(128+34*u));this.r('armL',-122,-16);this.r('head',0,5*u);uz=.4*abs(u)}
  else if(a==='tenohira'){k=14;this.r('armR',0,-(94+1.5*b2));this.r('armL',-6,6);this.r('head',0,24,3*b2);uz=.12*b2}
  else if(a==='bonyari'){k=8;this.r('armL',-150,-12);this.r('head',-16,9);uz=.2*b2}
  else if(a==='nozoku'){k=12;kt=-13-2*b2;le=8;this.r('head',2,-10-6*b2,12*b2);this.r('armR',-60,-20);this.r('armL',-20,14);this.r('tail',0,20*b2)}
  else if(a==='korobu'){k=60;const u=clamp(t/2.5,0,1);mr=kf(u,[0,0],[.12,10],[.26,82],[.32,76],[.38,84],[.62,84],[.78,40],[.92,-5],[1,0]);mz=kf(u,[0,0],[.12,1.4],[.2,2.4],[.26,.2],[.32,.9],[.38,0],[1,0]);const q=kf(u,[0,0],[.12,-60],[.26,-172],[.62,-165],[.82,-60],[1,0]),hd=kf(u,[0,0],[.2,-16],[.38,-8],[.5,-46],[.62,-44],[.82,-10],[1,0]),l=kf(u,[0,0],[.12,34],[.26,14],[.38,0],[.5,-18],[1,0]);if(h==='yotsu')mr*=.4;mz+=(h==='hito'?3:0)*sin(clamp(mr,0,90)*D2);for(const n of['armL','armR','wingL','wingR'])this.r(n,q);this.r('legL',l);this.r('legR',-l*.6);this.r('head',hd)}
  if(this.ude&&(a==='tatsu'||a==='tobu'||a==='aruku'))this.r('armR',this.ude[0]+3*b2,this.ude[1]);
  {const g=IKI[this.k]?.ug?.(this,a,t,ph,dt);if(g)({mz=mz,mr=mr,uz=uz,le=le,kt=kt,k=k}=g)}
  if(this.Q.head)this.Q.head.w[1]+=clamp(look||0,-1.1,1.1);const f=1-Math.exp(-dt*k);for(const p of this.P)for(let i=0;i<3;i++)p.r[i]+=(p.w[i]-p.r[i])*(i===1?min(1,f*.6+.02):f);this.mz+=(mz-this.mz)*f;this.uz+=(uz-this.uz)*f;this.mr+=(mr*D2-this.mr)*f;this.le+=(le*D2-this.le)*f;this.kt+=(kt*D2-this.kt)*f}
 katati(x,z,yaw,u,y=0){const o=[],mid=kake(gyo(x,y,z,0,yaw,0,u*this.s),gyo(0,this.mz,0,this.mr)),up=kake(mid,gyo(0,this.uz,0,this.le,0,this.kt));const M=this.mochi&&{mid,up};for(const p of this.P){if(p.s===0)continue;const[a,b,c]=p.p,j=kake(p.ashi?mid:up,gyo(p.x,p.y??b,p.z??c,p.r[0],p.r[1],p.r[2],p.s??1));if(M)M[p.n]=j;o.push(['n_'+this.k+'_'+p.n,kake(j,[1,0,0,-a,0,1,0,-b,0,0,1,-c])])}if(M)for(const[t,k,m,q]of this.mochi)M[t]&&o.push([k,kake(M[t],m),q]);return o}}

const base=new URL('.',import.meta.url);
let b=await(await fetch(new URL('kobito.bin?v=1227d',base))).arrayBuffer();{const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const hn=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hn))),B=new Uint8Array(b,4+hn);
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
/* こびっとのなかまと、受けとり方を連れてくる生き物。形も色もそのまま */
for(const k of['tsugi','gen','toki','konomi','nae','fushi','tane','mayu','yuzu','zakuro','hachi','koumori','inu','kaeru']){RT.nk[k]=J.nk[k];if(IKI[k])continue;for(const n in J.idx)if(n.startsWith('n_'+k+'_'))yomu(n,n,c=>c);await 0}
/* 足した種類：粒を並べ、見える面だけを、ほかと同じ陰と色むらで張る */
const tsubu=(out,f)=>kata(out,()=>{const t=new Tsubu;f(t);const oc=q=>t.m.has(q.join());for(const[s,co]of t.m){const p=s.split(',').map(Number),c=hex(co),w=.97+(((p[0]*7+p[1]*13+p[2]*5)%7+7)%7)*.01;for(const[ax,sg]of FC){const m=[...p];m[ax]+=sg;if(oc(m))continue;const u=(ax+1)%3,v=(ax+2)%3,q=V.length/9,a4=[],n=[0,0,0];n[ax]=sg;for(let e=0;e<4;e++){const du=e==1||e==2?1:-1,dv=e>1?1:-1,x=[...m],y=[...m],z=[...m],r=[...p];x[u]+=du;y[v]+=dv;z[u]+=du;z[v]+=dv;const A=oc(x),C=oc(y),a=A&&C?0:3-A-C-oc(z),g=AO[a]*w;a4.push(a);if(sg>0)r[ax]++;if(du>0)r[u]++;if(dv>0)r[v]++;V.push(...r,...n,c[0]*g,c[1]*g,c[2]*g)}I.push(...(a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3]).map(e=>q+e))}}});
for(const k in SHU){const d=SHU[k],K=d.kata;if(d.moto){const m='n_'+d.moto+'_',top=J.idx[m+'body'][6]-1,i=d.iro,cnt={};RT.nk[k]=J.nk[d.moto];const[s,n]=J.idx[m+'head'];for(let j=s;j<s+n;j++){const c=J.pal[B[j*6+5]];if(!HADA.has(c)&&c!=ME)cnt[c]=(cnt[c]||0)+1}const kami=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
  const ue={head:(c,x,y)=>c=='c0543c'||c=='f6f0ea'?null:c==kami?(i.kami?i.kami(y):'4a3a2e'):c==ME||HADA.has(c)?c:y<2?i.eri:'c77a62',body:(c,x,y)=>HADA.has(c)?c:y>=top-(top>4?1:0)?i.eri:i.fuku,arm:(c,x,y)=>HADA.has(c)?c:y==1?i.eri:i.fuku,leg:(c,x,y)=>i.ashi(y)};
  for(const[n,g,u,fl]of[['head','head',ue.head],['body','body',ue.body],['armR','armR',ue.arm],['armL','armR',ue.arm,true],['legL','legL',ue.leg],['legR','legR',ue.leg]])kata('n_'+k+'_'+n,()=>{yomu('_',m+g,u,fl);if(K[n])tsubu('_',K[n])})}
 else{RT.nk[k]=d.nk;if(IKI[k])continue;for(const n of(d.nk.kind==='yotsu'?['legFL','legFR','legBL','legBR','body','head','tail']:['legL','legR','wingL','wingR','body','head']))tsubu('n_'+k+'_'+n,K[n]||(()=>{}))}await new Promise(f=>setTimeout(f))}
hako('suso',[[-3.05,6,-2.05,7.1,1,5.1,KINARI],[-3.6,4.4,-2.6,8.2,1.7,6.2,KINARI],[-4.1,2.9,-3.1,9.2,1.6,7.2,'a9cdb8'],[-4.5,1.4,-3.5,10,1.6,8,'4f9a83']]);
const KU='39434b',kake1=(x,y,z)=>[[x,y,z,3.4,.5,.5,KU],[x,y+2.6,z,3.4,.5,.5,KU],[x,y,z,.5,3.1,.5,KU],[x+2.9,y,z,.5,3.1,.5,KU]];
hako('megane',[...kake1(-3.2,14.6,6.1),...kake1(.8,14.6,6.1),[-.2,16,6.1,1.4,.5,.5,KU],[-5.4,16.6,.5,.5,.6,5.9,KU],[5.9,16.6,.5,.5,.6,5.9,KU]]);
hako('phone',[[-6.2,17,-.6,.9,7,1.6,KINARI],[6.3,17,-.6,.9,7,1.6,KINARI],[-6.2,23.6,-.6,13.4,1,1.6,KINARI],[-7,13.4,-1.9,1.9,5,4.2,KINARI],[6.1,13.4,-1.9,1.9,5,4.2,KINARI],[-7.3,14.6,-.9,.4,2.6,2.2,'3fa087'],[7.9,14.6,-.9,.4,2.6,2.2,'3fa087']]);
hako('lantern',[[-1.5,-6,-1.5,3,.6,3,KU],[-1.1,-5.4,-1.1,2.2,2.8,2.2,'ffd98a'],[-1.5,-2.6,-1.5,3,.6,3,KU],[-.8,-2,-.8,1.6,.6,1.6,KU],[-.2,-1.4,-.2,.4,1.6,.4,KU]]);
kata('ha',()=>{const nx=64,nz=8,q=V.length/9,S=2*nz+1,c=hex('b9835f');for(let i=0;i<=nx;i++)for(let j=-nz;j<=nz;j++){const u=i/nx,v=j/nz,a=Math.abs(v),e=u<.1?0:(u-.1)/.9,h=e<=0?0:Math.pow(Math.sin(Math.PI*Math.pow(e,.68)),.85)*.2,w=(h*(1+.09*((e*15)%1)*(e<.97?1:0)))+.007,f=(e*8-a*1.7+20)%1,m=j===0||e<=0?.62:f<.2&&a<.94?.76:1,s=m*(.93+.12*Math.sin(u*11+v*4)+(a>.85?-.1:0));V.push(u-.5,.07*v*v*(h>0?1:0)-.22*(u-.5)**2+.03*Math.sin(u*7)*v,v*w,-(u-.5)*.4,1,-v*.4,c[0]*s,c[1]*s,c[2]*s)}for(let i=0;i<nx;i++)for(let j=0;j<S-1;j++){const a=q+i*S+j;I.push(a,a+1,a+S,a+1,a+S+1,a+S)}});
doguKata(kata,V,I,hex);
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
float Z=s.w-w.z;/* cam＝中心x,地平y,焦点,目の高さ（px,px,px,m） */vec2 e=vec2(cam.x+cam.z*(w.x-s.z)/Z,cam.y+cam.z*(cam.w-w.y)/Z);gl_Position=vec4((e.x/s.x*2.-1.)*Z,(1.-e.y/s.y*2.)*Z,(Z*1.02-.4),Z);}`));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler2D;in vec3 vc,vn,vw,va;uniform vec4 S[3];uniform vec3 L;uniform float k,al,hh,fuka,ex;uniform sampler2D T;out vec4 o;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 iti(vec3 w){vec4 q=vec4(w,1.);return vec3(dot(S[0],q),dot(S[1],q),dot(S[2],q))*.5+.5;}
const vec2 E[12]=vec2[12](vec2(-.33,-.41),vec2(-.84,-.07),vec2(-.70,.46),vec2(-.20,.62),vec2(.96,-.19),vec2(.47,-.48),vec2(.52,.77),vec2(.19,-.89),vec2(.51,.06),vec2(-.32,-.93),vec2(.09,.12),vec2(-.79,-.60));
void main(){if(k==1.){o=vec4(1.);return;}
if(k>1.5){vec3 q=iti(vw);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)discard;float n=0.,d=0.;for(int i=0;i<12;i++){float z=textureLod(T,q.xy+E[i]*.022/hh,0.).r;if(z<q.z-.0002){n++;d+=q.z-z;}}if(n<.5)discard;
 d=d/n*fuka;float R=clamp(d*.035,.0022,.03)/hh,a=0.;for(int i=0;i<12;i++)a+=step(textureLod(T,q.xy+E[i]*R,0.).r,q.z-.0002);a=a/12.*al*(1.+.45*exp(-d/.05));a=min(a,.86);o=vec4(vec3(.035,.062,.125)*a,a);return;}
vec3 N=normalize(vn);float d=max(dot(N,L),0.),g=ns(va*4.3)*.5+ns(va*9.7)*.5;vec3 q=iti(vw+N*.0035);float a=0.;for(int i=0;i<8;i++)a+=step(q.z-.0006,textureLod(T,q.xy+E[i]*.0026/hh,0.).r);d*=a/8.;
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
  if(a.to){const v=a.v||.35,dx=a.to[0]-this.x,dz=a.to[1]-this.z,l=Math.hypot(dx,dz);if(l>v*dt*1.5){this.x+=dx/l*v*dt;this.z+=dz/l*v*dt;want=Math.atan2(dx,dz);this.ph+=v*dt/(this.u*(RT.nk[this.k].L||3)*2.5*(this.ko.kind==='hito'?1:1.5))}else act=a.ato||'tatsu'}
  let tt=t-a.t;if(this.yobu){const y=(performance.now()-this.yobu)/1000;if(y>=0&&y<1.5){act=y<.95?'tobu':'tefuri';want=0;tt=y}else if(y>=1.5)this.yobu=0}let dy=want-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*8);this.ko.pose(dt,act,tt,this.ph,a.look||0)}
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
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const[,m,z]of l){if(z)continue;const p=[m[3],m[7],m[11]],a=dot(X,p),b=dot(Y,p);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
 const hh=Math.max(a1-a0,b1-b0)/2+.36,ca=(a0+a1)/2,cb=(b0+b1)/2,F=12,g3=(v,c,e)=>[v[0]/e,v[1]/e,v[2]/e,-c/e];
 gl.uniform4fv(U.S,[...g3(X,ca,hh),...g3(Y,cb,hh),...g3(A.map(v=>-v),0,F)]);gl.uniform1f(U.hh,hh*2);gl.uniform1f(U.fuka,F*2);gl.uniform4f(U.cam,...d.cam);gl.uniform4f(U.s,d.w,d.h,d.mx||0,d.Z);gl.uniform3f(U.L,...N0);gl.uniform1f(U.al,al);gl.uniform1f(U.ex,d.ex??1);
 const all=y=>{for(const[n,m,z]of l){const g=G[n];if(!g||y&&z)continue;gl.bindVertexArray(g[2]||null);gl.uniform4fv(U.m,m);gl.drawElements(gl.TRIANGLES,g[1],gl.UNSIGNED_INT,g[0]*4)}gl.bindVertexArray(null)};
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
/* 空を行く者：決めた点をなめらかに回る。[右 m, 高さ m, 奥 m] */
class Tobu{constructor(k,u,ten,T){this.k=k;this.u=u;this.ten=ten;this.T=T;this.ko=new Ko(k);this.yaw=0;this.x=ten[0][0];this.y=ten[0][1];this.z=-ten[0][2];this.act='kakeru'}
 step(t,dt){const n=this.ten.length,q=(t/this.T%1)*n,i=q|0,f=q-i,P=[0,1,2,3].map(j=>this.ten[(i+j-1+n)%n]),c=a=>.5*(2*P[1][a]+(P[2][a]-P[0][a])*f+(2*P[0][a]-5*P[1][a]+4*P[2][a]-P[3][a])*f*f+(3*P[1][a]-P[0][a]-3*P[2][a]+P[3][a])*f*f*f),x=c(0),y=c(1)+.05*Math.sin(t*2.3),z=-c(2),vx=x-this.x,vz=z-this.z;
  if(Math.hypot(vx,vz)>1e-5){let w=Math.atan2(vx,vz);w=clamp(Math.atan2(Math.sin(w),Math.cos(w)),-1.25,1.25);this.yaw+=(w-this.yaw)*Math.min(1,dt*3)}this.x=x;this.y=y;this.z=z;this.ko.pose(dt,'kakeru',t,0,0)}
 katati(){return this.ko.katati(this.x,this.z,this.yaw,this.u,this.y).map(p=>[...p,1])}}
/* 冒頭：いつもの参道に、大勢のこびと。碧は、そのうちの一人として少し奥に立つ */
const MIKATA={hachi:[21,['ミツバチの目（模式）','鳥居の朱が、暗く沈む。'],['Honeybee · model','Red gate darkens.']],koumori:[22,['コウモリ（模式）','反響を、光の輪郭に。'],['Bat · model','Echoes traced in light.']],inu:[24,['犬の目（模式）','朱と緑が、近い色に。'],['Dog · model','Red nears green.']],ao:[23,['碧（機械）','物のふちを、たどる。'],['Aoi (machine)','It traces the edges of things.']]};
const SPq=matchMedia('(max-width:760px)');
const mv=()=>{const m=window.__uv&&__uv.D&&__uv.D.mv;return m?[m[0],m[1],Math.min(m[2],.4)]:[0,0,0]};
const kamera=(d,W,H)=>{const p=SPq.matches,c=p?[.98,.502,.508,.5,3.2]:[1.0625,.502,.515,1.6,3.5],k=Math.max(W/c[3],H),f=c[0]*k,m=mv();d.cam=[(W-c[3]*k)/2+c[1]*c[3]*k+m[0]/c[4]*f,(H-k)/2+c[2]*k-m[1]/c[4]*f,f,1.6+m[1]];d.mx=m[0];/* 下が切れる横長の画面では、みんな少し奥へ */d.Z=Math.max(0,1.6*f/Math.max(90,H-26-(H-k)/2-c[2]*k)-3.72)-m[2];return d};
function hajimeru(){
 const top=$('#topAoi'),stick=$('#sdHero .sd-stick');if(!top||!stick||!window.__aoiOki)return;
 const SPq=matchMedia('(max-width:760px)'),A={};let L0=[],hi=null,kumori=0,uta=0;
  const d0=dai(stick,'left:0;top:0;width:100%;height:100%;z-index:3',(w,h)=>{const sp=SPq.matches||w/h<.95,H=(k,x,z,dan,o)=>{dan[0].p=[x,-z];return A[k]=new Hito(k,sp?.0225:.0265,dan,o)},u=sp?.0225:.0265,g=(x,z)=>[x,-z];let L;
  if(sp)L=[...wacha({cx:-.50,cz:-4.7,w:.26,u,hata:['tsugi','gen']}),
    H('inu',-.12,3.95,[{t:0,a:'kagu',yaw:1.1},{t:2.6,to:g(.30,3.9),v:.3,a:'kagu',ato:'kagu',yaw:.9},{t:7.4,a:'tefuri',yaw:.2},{t:9.4,to:g(-.12,3.95),v:.6,a:'hashiru',ato:'suwaru',yaw:.4,ma:4}]),
    H('koke',.22,4.95,[{t:0,a:'nozoku',yaw:-.7},{t:4,a:'aizu',yaw:-.3},{t:7,a:'tatsu',yaw:.1},{t:9,a:'tefuri',yaw:0,ma:3}]),
    H('kaeru',.62,3.72,[{t:0,a:'suwaru',yaw:-.5},{t:4,a:'tobu',yaw:.3},{t:5.6,a:'suwaru',yaw:.3,ma:4}]),
    H('tanuki',-1.0,7.2,[{t:0,a:'tatsu',yaw:.8},{t:3,to:g(-.2,7.4),v:.2,a:'aruku',ato:'nozoku',yaw:.4},{t:9,to:g(-1.0,7.2),v:.2,a:'aruku',ato:'tatsu',yaw:.8,ma:5}])];
  else L=[/* 左の手前：葉を運ぶ組 */...wacha({cx:-1.45,cz:-4.3,w:.6,u,hata:['tsugi','gen'],mawari:[['mimi',-1.95,-4.85]]}),
    /* まん中の手前：犬とカエルと、のぞきこむ人 */
    H('inu',.12,4.0,[{t:0,a:'kagu',yaw:1.1},{t:2.4,to:g(.62,3.95),v:.3,a:'kagu',ato:'kagu',yaw:.9},{t:8,a:'tefuri',yaw:.1},{t:10.4,to:g(.12,4.0),v:.7,a:'hashiru',ato:'suwaru',yaw:.7,ma:4.5}]),
    H('kaeru',1.32,3.98,[{t:0,a:'suwaru',yaw:-.6},{t:8,a:'tobu',yaw:-.5},{t:9.4,a:'suwaru',yaw:-.5,ma:5}]),
    H('koke',1.02,5.0,[{t:0,a:'nozoku',yaw:-.2},{t:5,a:'aizu',yaw:-.5},{t:8,a:'tatsu',yaw:.1},{t:11,a:'nozoku',yaw:.3,ma:4}]),
    /* 右の奥、碧のそば：杖の人とひつじ */
    H('fushi',2.75,5.55,[{t:0,a:'tatsu',yaw:-.6},{t:6,a:'nozoku',yaw:-.8},{t:11,a:'tatsu',yaw:-.2,ma:4}]),
    H('tanuki',3.12,5.35,[{t:0,a:'suwaru',yaw:-.5},{t:7,a:'tatsu',yaw:-.8},{t:12,a:'nozoku',yaw:-.5,ma:4}]),
    /* 道の奥：かけっこ */
    H('nae',-.9,8.2,[{t:0,a:'hashiru',yaw:1},{t:.2,to:g(.45,8.2),v:.7,a:'hashiru',ato:'tobu',yaw:0},{t:5,to:g(-.9,8.2),v:.7,a:'hashiru',ato:'banzai',yaw:0,ma:5}]),
    H('yuzu',-1.35,8.4,[{t:0,a:'suwaru',yaw:.6},{t:.8,to:g(.05,8.3),v:.72,a:'hashiru',ato:'suwaru',yaw:.2},{t:5.6,to:g(-1.35,8.4),v:.72,a:'hashiru',ato:'suwaru',yaw:.5,ma:4}])];
  /* 空：ミツバチは鳥居のあたりを、コウモリは枝のあいだを */
  L.push(A.hachi=new Tobu('hachi',sp?.0125:.0135,sp?[[-.62,1.45,4.3],[-.1,1.66,4.6],[.42,1.62,4.8],[.12,1.40,4.6],[-.35,1.25,4.3]]:[[-1.5,1.35,4.6],[-.35,1.60,5],[.45,1.62,5],[1.0,1.30,4.6],[.15,1.05,4.4],[-.8,1.15,4.3]],sp?15:19));
  if(!sp)L.push(A.koumori=new Tobu('koumori',.0185,[[-3.25,2.15,6],[-2.75,2.55,6.2],[-2.3,2.2,6],[-2.8,1.85,5.8]],13));
  const bit=H('aoi',sp?.72:1.85,sp?5.7:5.4,[{t:0,a:'yomu',yaw:-.45},{t:4,a:'nozoku',yaw:-.6,ma:3}]);
  const form=bit.katati.bind(bit);bit.katati=()=>stick.classList.contains('kb-machine')?[]:form();
  L.push(bit);L0=L;return kamera({al:.80,ex:.97,mi:1,L},w,h)});
 /* 見え方の丸い窓。ふだんはミツバチについて行く小さな窓、さわると、その者の見え方が大きくひらく */
 const kt=document.createElement('p');kt.className='kb-koto';kt.setAttribute('aria-live','polite');kt.style.cssText='position:absolute;left:0;top:0;margin:0;z-index:7;pointer-events:none;opacity:0;transition:opacity .25s;color:#fff;font:500 clamp(18px,1.75vw,27px)/1.55 "Shippori Mincho",serif;letter-spacing:.06em;text-align:center;white-space:pre-line;text-shadow:0 0 3px #03080cf2,0 1px 10px #03080ce0,0 0 26px #03080cb0';const sen=document.createElement('i');sen.setAttribute('aria-hidden','true');sen.style.cssText='position:absolute;left:0;top:0;width:1.6px;height:1px;transform-origin:0 0;background:linear-gradient(#fff0,#ffffffd9 30%,#ffffffd9);z-index:4;pointer-events:none;opacity:0;transition:opacity .25s';stick.append(kt,sen);
 const en=()=>(document.documentElement.dataset.lang||document.documentElement.lang).startsWith('en');
 const px=(q,h=0)=>{const[c,Y,f,e]=d0.cam,Z=d0.Z-q.z;return[c+f*(q.x-(d0.mx||0))/Z,Y+f*(e-(q.y||0)-h)/Z,f/Z]},naka=q=>px(q,(q.ko.kind==='hito'?12:9)*q.u*q.ko.s);
 const aoiP=()=>{const o=__aoiOki(mv());return[o.x,o.y-.95*o.s,o.s]};
 let on=0,ima=0,made=0,umu=performance.now(),timer;
 const btn=document.createElement('button');btn.className='kb-borrow';btn.type='button';top.append(btn);
 function place(){
  const [x,y,s]=naka(A.aoi),h=Math.max(48,24*s*A.aoi.u),w=Math.max(48,h*.7);
  Object.assign(btn.style,{left:(x-w/2)+'px',top:(y-h/2)+'px',width:w+'px',height:h+'px'});
  btn.setAttribute('aria-label',en()?'Aoi · trace edges like a computer':'計算機の見方で見る');
 }
 function machine(active){
  stick.classList.toggle('kb-machine',active);btn.setAttribute('aria-pressed',String(active));
  if(still)kaku(d0);
 }
 function close(){clearTimeout(timer);ima=0;machine(false);kesu()}
 btn.onclick=()=>ima==='ao'?close():hiraku('ao');
 addEventListener('keydown',e=>{if(e.key==='Escape'&&ima)close()});
 place();new ResizeObserver(place).observe(d0.c);
 // 言語を替えても、見ていたものと残り時間はそのまま。
 kt.style.maxWidth='min(66vw, 24em)';
 kt.style.textWrap='balance';
 function positionCaption(){
  const sp=SPq.matches,w=kt.offsetWidth,top=innerHeight*(sp?.578:.568);
  const left=Math.max(innerWidth*.04,(innerWidth-w)/2-(sp?innerWidth*.13:0));
  kt.style.transform=`translate(${left}px,${top}px)`;
  kt.style.opacity=1;
  return [left+w/2,top+kt.offsetHeight+4]
 }
 if(still)new ResizeObserver(()=>{if(ima)mado()}).observe(d0.c);
 function caption(k){const m=MIKATA[k][1+en()];kt.innerHTML='<small style="font-size:.72em;letter-spacing:.12em">'+m[0]+'</small><br>'+m[1];}
 new MutationObserver(()=>{place();if(ima){caption(ima);mado()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-lang']});

 const hiraku=(k,t=4200)=>{clearTimeout(timer);machine(k==='ao');timer=setTimeout(close,t);ima=k;made=performance.now()+t;umu=performance.now();caption(k);mado()};
 let fuda;const kesu=()=>{if(fuda)fuda.style.opacity=0;if(on&&window.__uv&&__uv.dogu)__uv.dogu(null);on=0;kt.style.opacity=sen.style.opacity=0};
 function mado(){const v=window.__uv;
  // 動きを減らす設定で描画効果を読まないときも、字幕は同じ場所に出す。
  if(!v||!v.dogu||!v.view){if(ima&&!d0.yasumu){positionCaption();sen.style.opacity=0}return}
  const now=performance.now(),H=innerHeight;if(ima&&now>made){ima=0;kt.style.opacity=sen.style.opacity=0}
  const k=ima||'hachi',q=ima==='ao'?0:A[k];if(!q&&k!=='ao'||d0.yasumu||(!ima&&now-umu>9e4))return kesu();
  const[x,y,s]=q?naka(q):aoiP(),R=ima?Math.max(innerWidth*.62,H*.62):SPq.matches?H*.105:H*.155,g=MIKATA[k][0],X=v.D.T;
  if(!fuda){fuda=document.createElement('p');fuda.setAttribute('aria-hidden','true');fuda.style.cssText='position:absolute;left:0;top:0;margin:0;z-index:4;pointer-events:none;white-space:nowrap;color:#fffdf7;font:500 13px/1.5 "Shippori Mincho",serif;letter-spacing:.06em;text-shadow:0 0 3px #03080c,0 1px 8px #03080c;opacity:0;transition:opacity .6s';kt.parentNode.append(fuda)}
  const fe=document.documentElement.lang==='en'?'As a honeybee sees it (model)':'ミツバチの見え方（模式）';if(fuda.textContent!==fe)fuda.textContent=fe;
  fuda.style.opacity=ima||scrollY>H*.12?0:1;fuda.style.transform=`translate(${Math.min(innerWidth-fuda.offsetWidth-14,Math.max(14,x-fuda.offsetWidth*.5))}px,${y+R*.55}px)`;
  if(!on||X.g!==g){v.dogu({g,x,y,R,b:ima?120:34,r0:ima?90:24,haya:1,tw:1,ji:ima?kt:null,al:1});on=1}X.x=x;X.y=y;X.R=R;X.b=ima?120:34;if(X.r>R)X.r=Math.max(R,X.r-H*.03);v.kick();
  if(ima){const a=positionCaption(),b=[x,y-(q?Math.max(26,.32*s):.80*s)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);sen.style.transform=`translate(${a[0]}px,${a[1]}px) rotate(${Math.atan2(-dx,dy)}rad) scale(1,${Math.max(1,l)})`;sen.style.opacity=k==='hachi'||dy<10?0:.8}}
 /* さわる */
 const saguru=e=>{if(scrollY>innerHeight*.08||e.target.closest&&e.target.closest('a,button,header,nav,dialog,input'))return 0;let r=0,m=1e9;const b=d0.c.getBoundingClientRect();for(const q of L0){if(!q.ko)continue;const[x,y,s]=naka(q),l=Math.hypot(e.clientX-b.left-x,e.clientY-b.top-y),R=Math.max(30,13*q.u*s);if(l<R&&l<m){m=l;r=q}}return r};
 addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.aoi18')){umu=performance.now();return hiraku('ao')}const q=saguru(e);if(!q)return;q.yobu=performance.now();if(q.k==='aoi')hiraku('ao');else if(MIKATA[q.k])hiraku(q.k);else{umu=performance.now();for(const z of L0)if(z!==q&&z.ko&&z.dan&&Math.hypot(z.x-q.x,z.z-q.z)<1.1)z.yobu=performance.now()+180}});
 addEventListener('pointermove',e=>{if(e.pointerType==='touch'||scrollY>innerHeight*.08)return;umu=performance.now();const s=saguru(e)?'pointer':'';if(stick._k!==s){stick._k=s;top.style.cursor=stick.style.cursor=s}},{passive:true});
 d0.mae=()=>{kamera(d0,d0.w,d0.h);kg();if(!still)mado();return true};
 /* 宣言の石が前へ来る前に、先に退く */
 /* 碧の影：立ち姿を、日ざしの向きへ倒す */
 const kage=new Image();kage.src='img/aoi/aoi_ichi.webp?v=1226h';kage.alt='';kage.setAttribute('aria-hidden','true');kage.style.cssText='position:absolute;left:0;top:0;width:528px;height:1116px;max-width:none;transform-origin:0 0;z-index:1;pointer-events:none;filter:brightness(0) blur(5px);opacity:.42;-webkit-mask-image:linear-gradient(#0004,#000);mask-image:linear-gradient(#0004,#000)';const aim=stick.querySelector('.ta-im');aim?aim.before(kage):stick.prepend(kage);
 /* 朝の日だまり：こびとの立つ手前の道に、低い日ざしのあたたかさを足す */
 const hi0=document.createElement('div');hi0.setAttribute('aria-hidden','true');hi0.style.cssText='position:absolute;inset:0;z-index:1;pointer-events:none;mix-blend-mode:soft-light;background:radial-gradient(ellipse 75% 34% at 58% 88%,rgba(255,206,146,.95),rgba(255,196,132,.55) 45%,rgba(255,190,120,0) 100%)';kage.before(hi0);const hi1=hi0.cloneNode();hi1.style.mixBlendMode='color-dodge';hi1.style.background='radial-gradient(ellipse 70% 30% at 60% 88%,rgba(120,84,44,.42),rgba(90,62,30,.22) 50%,rgba(0,0,0,0) 100%)';hi0.after(hi1);
 const kg=()=>{const o=__aoiOki(mv()),[c,Y,f,e]=d0.cam,D=e*f/(o.y-Y),X=(o.x-c)/f*D,h=1.6,D2=D+1.19*h,X2=X-1.5*h,k=o.s*1.6/1066,dx=(c+f*X2/D2-o.x)/1066,dy=(Y+e*f/D2-o.y)/1066;kage.style.transform=`matrix(${k},0,${-dx},${-dy},${o.x-k*330+dx*1086},${o.y+dy*1086})`};
 const kie=()=>{const y=-top.getBoundingClientRect().top/innerHeight,q=clamp((y-.015)/.075,0,1),k=1-q*q*(3-2*q);d0.c.style.opacity=k;d0.c.style.visibility=k?'visible':'hidden';kage.style.opacity=.42*k;hi0.style.opacity=hi1.style.opacity=k;hi0.style.display=hi1.style.display=k?'':'none';d0.yasumu=!k;if(!k){if(ima)close();else kesu()}btn.hidden=!k};kie();addEventListener('scroll',kie,{passive:true});addEventListener('uv-ready',()=>{if(!still)mado()});kg();addEventListener('resize',kg);A.hiraku=hiraku;window.KBA=A}
const chikaku=(e,f,m='900px 0px')=>{const o=new IntersectionObserver(r=>{if(r.some(x=>x.isIntersecting)){o.disconnect();f()}},{rootMargin:m});o.observe(e)};
function portraits(){
 const reading=new Set();
 const clock=new IntersectionObserver(es=>{
  for(const e of es)e.isIntersecting?reading.add(e.target):reading.delete(e.target);
  document.body.classList.toggle('kb-reading',reading.size>0)
 });
 document.querySelectorAll('.kb-intro').forEach(el=>clock.observe(el));
 const host=$('#s8Stage');
 if(host){
  let actor;
  const sync=()=>{
   const scene=host.querySelector('.dg-ma'),select=host.querySelector('.dg-h[aria-pressed=true]');
   if(!scene||!select||scene.inert)return;
   const i=[...host.querySelectorAll('.dg-h')].indexOf(select);
   const k=['hachi','koumori','toki','akari','inu','kaeru'][i];
   if(!k)return;
   if(!actor){
    const el=document.createElement('span');el.className='kb-with';el.setAttribute('aria-hidden','true');scene.append(el);
    actor=dai(el,'inset:0;width:100%;height:100%',(w,h)=>{
     const who=el.dataset.who||k,bird=['hachi','koumori'].includes(who),pet=['kaeru','inu'].includes(who);
     const q=new Hito(who,bird?.13:pet?.126:.1,[{t:0,p:[0,0],yaw:-.65,a:bird?'kakeru':pet?'suwaru':'tatsu',ma:8}]);
     return {cam:[w*.5,h*(bird?.68:pet?.8:.9),h*2.98,0],Z:10,al:0,ex:1.08,L:[q]}
    });
   }
   if(actor.c.parentNode.dataset.who!==k){actor.c.parentNode.dataset.who=k;actor.nao()}
  };
  addEventListener('dogu',sync);sync()
 }
 for(const el of document.querySelectorAll('.kb-figure'))chikaku(el,()=>{
  const i=el.id?2:[...el.closest('.kb-intro').querySelectorAll('.kb-figure')].indexOf(el);
  const [k,act]=[['megane','nozoku'],['mimi','bonyari'],['aoi','tenohira']][i];
  const d=dai(el,'inset:0;width:100%;height:100%',(w,h)=>{
   const q=new Hito(k,.1,[{t:0,p:[0,0],yaw:.48,a:act,ma:12}]);
   return {cam:[w*(i===0?.38:.47),h*.92,h*3.30,0],Z:10,al:0,ex:1.15,L:[q]};
  });
  const row=el.closest('details');
  if(row)row.addEventListener('toggle',()=>{const q=d.L[0];q.dan[0].yaw=row.open?.12:.48;q.dan[0].a=row.open?'tenohira':act});
 });
}
/* 六つの道具：枝の上のこびと。座標は枝の画の画素（400 で 1） */
/* ── こびとたちが、環世界を広げる場面。一本の幹を、三人が別々に受けとる：花の色・幹を伝わる低い音・動いていく影。
   一人の気づきが隣へ渡り、三つが重なった所で、新しい関係が見える（影がはずれると花に日があたり、ミツバチが来る） */
function tsunagu(){const R=$('#kbBa'),dl=R&&R.firstElementChild,st0=$('#sdHero .sd-stick');if(!dl||!st0)return;const SPq=matchMedia('(max-width:760px)'),SPt=()=>SPq.matches||innerWidth<innerHeight*.95;
 /* せりふ：[話す子, 日本語, 英語, 模式か]。場面の番号 n → 言葉。4 は、出る所（p）で二つ目に替わる */
 const KO=[0,['megane','赤が、沈む。\nかわりに、花が明るむ。','Red sinks.\nThe flowers brighten instead.'],['mimi','低いふるえ。\n遠い枝に、風が来ている。','A low tremor.\nWind has reached a far branch.'],['toki','影が動く。\nもうすぐ、花に日があたる。','The shadow moves.\nSoon, sun on the flowers.'],['megane','日なたの花へ、\n蜂が来た。','To the sunlit flowers,\nthe bees have come.'],['mimi','ひとりでは、\n気づけなかった。','None of us\nwould have noticed alone.']];
 /* 式の項：[記号, 名, 宣言の文（一字も変えない）, 観察の註] */
 const SK=[0,['P','知覚','知覚（P）がひらき、','ミツバチの目は、紫外・青・緑の光を受けとる。赤い光には、ほとんど応えない。（模式）','Perception','Perception (P) opens up,','A honeybee’s eye receives ultraviolet, blue and green. To red light it hardly responds. (model)'],
  ['M','意味付け','見慣れた世界に新たな意味（M）が宿る。','幹を伝わるふるえを、風の知らせとして読む。ふるえは、そのとき意味になる。（模式）','Meaning','and new meaning (M) inhabits the familiar.','A tremor in the trunk is read as news of the wind. At that moment it becomes meaning. (model)'],
  ['R','関係','無数の現象のあいだに、未知の関係（R）が浮かび上がる。','太陽は、一時間におよそ十五度めぐる。影の向きと、花が日なたになる時刻が、ひとつにつながる。','Relations','Unknown relations (R) emerge among countless phenomena.','The sun turns about fifteen degrees an hour, joining the angle of a shadow to the hour a flower meets the light.'],
  ['E','環境','それらが環境（E）と織り合い、','光、枝、花、蜂。ひとつの場所に、いくつもの受けとり手がいる。','Environment','As these threads intertwine with the environment (E),','Light, branch, flower, bee. One place holds many who receive it.'],
  ['Q','環世界','ひとつの環世界（Q）が立ち現れる。','Q = f( P, M, R, E )','Umwelt','an Umwelt (Q) takes shape.','Q = f( P, M, R, E )']];
 const en=()=>(document.documentElement.dataset.lang||document.documentElement.lang).startsWith('en'),ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
 chikaku(R,async()=>{
  const c=document.createElement('canvas');c.className='ba-ki';c.setAttribute('aria-hidden','true');dl.append(c);
  const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;
  const mk=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x},P=g.createProgram();
  g.attachShader(P,mk(g.VERTEX_SHADER,`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`));
  g.attachShader(P,mk(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform vec2 uR;uniform vec4 uK,uC,uD,uB;uniform vec3 uS;uniform float uT,uM,uE,uJ;uniform int uG,uH;uniform sampler2D A,B;out vec4 o;
/* uK＝画の範囲 uC＝カメラ（中心・地平・焦点・目の高さ）uD＝見え方の輪 uB＝幹の右・奥、台のずれ x・z uS＝影の向きと濃さ */
const vec3 LW=vec3(.2126,.7152,.0722);
vec3 L(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec4 ten(vec2 u,float l){if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)return vec4(0.);vec4 a=mix(textureLod(A,u,l),textureLod(B,u,l),uM);return a*smoothstep(0.,.055,u.x)*smoothstep(1.,.985,u.y);}
vec4 mi(int v,vec2 u,float h){float d=abs(h-.5),s=sin(d*7.-uT*4.2);if(v==25)u.x+=s*.0055*exp(-d*.25);vec4 t=ten(u,v==21?1.0:0.);if(t.a<.004)return t;vec3 c=L(t.rgb/t.a)*uE;
if(v==21){float q=c.r/max(c.g,.0005),k=smoothstep(.74,.88,q)*(1.-smoothstep(1.25,1.45,q))*(1.-smoothstep(.22,.42,c.b/max(c.g,.0005)));vec3 c0=c;c=min(c*1.25,vec3(1.));c=max(vec3(.40*c.g+.02*c.r,.60*c.g+.14*c.b,.10*c.g+.98*c.b),0.);float l=dot(c,LW);c=max(mix(vec3(l),c,1.22),0.);c=mix(c,vec3(.86,.80,1.)*min(.95,.22+5.*dot(c0,LW)),k*.95);}
else if(v==25){float w=pow(.5+.5*s,5.)*exp(-d*.16);c=mix(vec3(dot(c,LW)),c,.6)*(.46+1.9*w)+vec3(1.,.84,.60)*w*.05;}
else if(v==27){float s2=pow(.5+.5*s,5.);c*=1.+.22*s2*exp(-d*.2);vec2 q=(u-vec2(uJ,.93))*vec2(1.,1.5);c*=1.+vec3(1.,.85,.5)*.75*exp(-dot(q,q)*26.);}
return vec4(pow(clamp(c,0.,1.),vec3(.4545))*t.a,t.a);}
void main(){vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec2 u=(px-uK.xy)/(uK.zw-uK.xy);float Zc=uB.y+uB.w,h=uC.w-(px.y-uC.y)*Zc/uC.z;vec4 t=mi(uH,u,h);
if(uG>0){float r=length((px-uD.xy)*vec2(1.,.86)),m=1.-smoothstep(uD.z-uD.w,uD.z+uD.w,r);if(m>.002)t=mix(t,mi(uG,u,h),m);}
float a=0.;if(px.y>uC.y+2.){float z=uC.z*uC.w/(px.y-uC.y),x=(px.x-uC.x)/uC.z*z+uB.z;vec2 v=vec2(x-uB.x,z-uB.w-uB.y);float s=dot(v,uS.xy),w=abs(v.x*uS.y-v.y*uS.x),pe=.025+.030*max(s,0.);a=smoothstep(-.1,.2,s)*(1.-smoothstep(.34-pe,.34+pe,w))*(1.-smoothstep(4.5,8.5,s))*uS.z;a=max(a,uS.z*.42*exp(-dot(v*vec2(1.,1.5),v*vec2(1.,1.5))*2.2));}
o=t+vec4(vec3(.055,.075,.115)*a,a)*(1.-t.a);}`));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw g.getProgramInfoLog(P);g.useProgram(P);
  const U=Object.fromEntries(['uR','uK','uC','uD','uB','uS','uT','uM','uE','uJ','uG','uH','A','B'].map(n=>[n,g.getUniformLocation(P,n)]));g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.bindVertexArray(g.createVertexArray());
  let T=[],kk='',RA=[-.13,.13,-.0485,.0485];const yomi=async()=>{const k='h';if(kk===k)return;kk=k;const l=[];await Promise.all([0,1,2,3,4].map(async i=>{const b=await createImageBitmap(await(await fetch(new URL(`../img/ba/hana_${i}.webp?v=1227i`,base))).blob(),{premultiplyAlpha:'premultiply'});if(kk!==k)return;const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);g.generateMipmap(g.TEXTURE_2D);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v);l[i]=t}));if(kk===k)T=l};
  await yomi();
  const kt=document.createElement('div');kt.className='kb-koto';kt.setAttribute('aria-live','polite');kt.style.cssText='position:absolute;left:0;top:0;width:max-content;max-width:92vw;margin:0;z-index:7;pointer-events:none;opacity:0;transition:opacity .3s;color:#fff;font:500 clamp(18px,1.75vw,27px)/1.7 "Shippori Mincho",serif;letter-spacing:.06em;text-align:center;white-space:pre-line;text-shadow:0 0 3px #03080cf2,0 1px 10px #03080ce0,0 0 26px #03080cb0';dl.append(kt);
  const sen=document.createElement('div');sen.setAttribute('aria-hidden','true');sen.style.cssText='position:absolute;left:0;top:0;width:0;height:0;border-left:1.5px solid #fff;opacity:0;transition:opacity .3s;z-index:7;pointer-events:none;box-shadow:0 0 5px #03080cd0';dl.append(sen);
  const A={},ba=()=>({X:5.93,Z:11.2,u:.032}) /* 花の所。縁石の外の土は道より高いので、同じ画素に見える「道の高さ」の座標で置く */;let B=ba(),st=-1,t=0,p=0;
  const haba=()=>R.style.setProperty('--bw',st0.clientWidth+'px');haba();addEventListener('resize',haba);
  const kage=()=>{const a=.6705+(1.2143-.6705)*t;return[-Math.cos(a),Math.sin(a)]};   /* 影の先の向き（右・奥）。朝の日は右うしろ、昼はほぼ真うしろ */
  const MX=()=>SPt()?3.52:3.30,HX=()=>B.X,HZ=()=>B.Z,MIKI=[7.1,11.8],HANA=[5.6,10.4];let o=0,ue=0;   /* 並木の幹と花の、景色の中の場所（m）。o＝帰っていく度合い */
  // 誰のほうを見て、どこに気づいたか。頭が先に動き、半歩遅れて体がついていく。
  let cue=0;
  function iku(k,f){
    const q=A[k],step=q.step.bind(q),dan=q.dan[0],pose=q.ko.Q;
    const head=pose.head.r,arm=(k==='mimi'?pose.armL:pose.armR).r;
    let nod=0,lean=0,hand=0,ear=0;
    q.step=(tt,dt)=>{
      // 前の差分だけ外してから、もとの呼吸と足運びを計算する。
      q.ko.le-=ear;head[0]-=nod;head[2]-=lean;arm[0]-=hand;
      const [x,z]=f(),dx=x-q.x,dz=-z-q.z,l=Math.hypot(dx,dz);
      q.x=x;q.z=-z;
      if(!still && (o || l>.004)){
        q.ph+=l/(q.u*(RT.nk[k].L||3)*2.5);
        dan.a='aruku';dan.yaw=l>.001?Math.atan2(dx,dz):1.45;dan.look=0; nod=lean=hand=ear=0;
        step(tt,dt);return;
      }
      const age=still?5:(performance.now()-cue)*.001;
      let yaw,act='tatsu',look=0,pitch=0,tilt=0,reach=0;
      if(k==='megane'){
        yaw=st===1?.79:.62;
        if(st===1 || !st){act='nozoku';look=.09;pitch=-9}
        if(st===2){reach=ss(0,.35,age)*(1-ss(1.1,2.15,age));look=.18;pitch=-5}
        if(st===3){pitch=14;look=.11}
        if(st===4){yaw=.61;look=.19;pitch=-13;reach=1.24*ss(.35,1.1,age)*(1-.80*ss(3.1,4,age))}
      }else if(k==='mimi'){
        yaw=-1.04;
        if(st===2){
          // 耳を幹へ傾け、幹の波と同じ周期でかすかに応える。
          yaw=1.28;look=-.20;tilt=-22;pitch=-1;
          reach=.88+.08*Math.sin((window.__uv?.D?.t||0)*3.4);
        }else if(st===3){yaw=-1.19;look=-.25;reach=.86*(1-ss(1.05,2.2,age));pitch=9}
        else if(st===4){yaw=-1.31;look=-.24;pitch=2;tilt=8}
      }else{
        yaw=.5;
        if(st===2){look=.19;pitch=3}
        if(st===3){yaw=.73;look=.23-.19*t;pitch=24-15*t;reach=.74+.22*t}
        if(st===4){yaw=.61;look=.17;reach=.8*(1-ss(.55,1.55,age));pitch=-4}
      }
      if(!still && st===4 && age>.3){
        const bee=k==='mimi'?A.b1:A.b2;
        if(bee && bee.y<1){
          // 跳び続けず、目の前の一匹を追う。
          const w=ss(.3,1.25,age);
          look+=w*clamp((bee.x-HX())*.62,-.21,.21);
          pitch-=w*clamp((bee.y-.38)*52,-8,11);
        }
      }
      dan.a=act;dan.look=look+clamp(yaw-q.yaw,-.33,.33);dan.yaw=yaw;
      step(tt,dt);
      const blend=1-Math.exp(-dt*9);
      nod+=(pitch*D2-nod)*blend;lean+=(tilt*D2-lean)*blend;hand+=(-81*reach*D2-hand)*blend;
      ear+=((k==='mimi'&&st===2?12*D2:0)-ear)*blend;
      q.ko.le+=ear;head[0]+=nod;head[2]+=lean;arm[0]+=hand;
    }
  }
  const flyToFlowers=near=>{
    A.b1.ten=near?A.b1.fl(.09,.44,-.04,.13):A.b1.fl(3.4,4.2,-.3,.3);
    A.b2.ten=near?A.b2.fl(-.26,.64,.1,.14):A.b2.fl(3.9,4.8,.3,.3);
  };
  const d=dai(dl,'left:0;top:0;width:100%;height:100%;z-index:3',(w,h)=>{B=ba();const sp=SPt(),H=(k,x,z,yaw,a)=>A[k]=new Hito(k,B.u,[{t:0,p:[x,-z],yaw,a}]);
   const L=[H('megane',MX(),7.5,1.1,'nozoku'),H('mimi',6.32,10.6,.2,'tatsu'),H('toki',3.1,8.6,.4,'tatsu')];
   iku('megane',()=>[MX()+o*5,7.5]);
   iku('mimi',()=>[6.32+o*5,10.6-o*1.2]);
   iku('toki',()=>[(sp?3.36:2.9)+.12*t+o*7.6,8.6]);
   const fl=(ox,oy,oz,r)=>[[-r,0,0],[0,.10,-r*.5],[r,.03,0],[0,-.08,r*.4]].map(q=>[HX()+ox+q[0],oy+q[1],HZ()+oz+q[2]]);
   const hachi=(n,ox,oy,oz,r,T)=>{const q=A[n]=new Tobu('hachi',B.u*.8,fl(ox,oy,oz,r),T),s=q.step.bind(q);q.step=(tt,dt)=>{const a=[q.x,q.y,q.z];s(tt,dt);const e=q._i?1-Math.exp(-dt*2.6):1;q._i=1;[q.x,q.y,q.z]=[a[0]+(q.x-a[0])*e,a[1]+(q.y-a[1])*e,a[2]+(q.z-a[2])*e]};q.fl=fl;return q};
   L.push(hachi('b1',3.4,4.2,-.3,.3,9),hachi('b2',3.9,4.8,.3,.3,13));flyToFlowers(st===4||st===0&&p>.9);return kamera({al:.62,mi:1,L},w,h)});
  // 碧が預かった三人の見方。最後だけ、同じ場所で借り直せる。観測値ではない。
  let borrow=0,prevG=0,shown='',at=0;
  const notes=document.createElement('div'),title=document.createElement('div');
  notes.className='kb-notes';notes.hidden=true;notes.setAttribute('role','group');
  const ink=document.createElement('style');
  ink.textContent=`
   #kbBa .kb-notes{position:absolute;z-index:9;pointer-events:auto;width:min(352px,94%);bottom:max(61px,10%);left:50%;transform:translateX(-50%);text-align:center;color:#fff;letter-spacing:.12em;font:500 13px/1.4 "Shippori Mincho",serif;text-shadow:0 1px 3px #000,0 0 8px #000}
   #kbBa .kb-notes:before{content:"";position:absolute;inset:-36% -18%;background:radial-gradient(ellipse,#07111beb 0%,#08131ca6 39%,transparent 71%);z-index:-1;pointer-events:none}
   #kbBa .kb-notes>div{font-size:12px;letter-spacing:.085em;margin-bottom:5px}
   #kbBa .kb-notes button{display:inline-flex;vertical-align:top;align-items:center;justify-content:center;gap:5px;flex-flow:column;width:25%;height:58px;margin:0;padding:0;color:inherit;font:inherit;letter-spacing:.035em;text-shadow:inherit;background:none;border:0;border-radius:0;cursor:pointer;position:relative;touch-action:manipulation}
   #kbBa .kb-notes button:focus-visible{outline:2px solid #fff;outline-offset:1px}
   #kbBa .kb-notes svg{display:block;width:25px;height:25px;filter:drop-shadow(0 1px 2px #091017)}
   #kbBa .kb-notes button[aria-pressed=true]{color:#ffe4a2}
   #kbBa .kb-notes button[aria-pressed=true]:after{content:"";position:absolute;bottom:-2px;width:28px;height:2px;background:currentColor}
   @media(min-width:761px){#kbBa .kb-notes{left:39%;font-size:14px;bottom:13%}}
   @media(max-height:620px){#kbBa .kb-notes{bottom:54px}#kbBa .kb-notes button{height:44px;gap:2px}#kbBa .kb-notes svg{height:20px}}
   @media(max-height:510px) and (orientation:landscape){#kbBa .kb-notes{left:24%;bottom:21%;width:42%;font-size:12px}} `;
  const sk=document.createElement('div');sk.className='kb-shiki';sk.innerHTML='<p class="k"><i></i><b></b></p><p class="b"></p><p class="c"></p>';
  ink.textContent+=`
   #top#top #kbBa .kb-shiki{position:absolute;z-index:8;left:max(24px,6.4vw);bottom:31%;width:min(27em,30vw);margin:0;padding:0;color:#fffdf7;text-align:left;pointer-events:none;opacity:0;transition:opacity .5s;font-family:"Shippori Mincho",serif}
   #top#top #kbBa .kb-shiki:before{content:"";position:absolute;inset:-46% -30% -40% -40%;background:radial-gradient(ellipse at 46% 52%,#07111bb8 0%,#07111b7a 38%,transparent 70%);z-index:-1}
   #top#top #kbBa .kb-shiki.on{opacity:1}
   #top#top #kbBa .kb-shiki p{margin:0!important;padding:0!important;width:auto!important;max-width:none!important;text-align:left!important;color:inherit;text-shadow:0 0 3px #03080c,0 1px 10px #03080ccc}
   #top#top #kbBa .kb-shiki .k{display:flex;align-items:baseline;gap:18px;line-height:1!important}
   #top#top #kbBa .kb-shiki i{font:italic 300 clamp(68px,7.2vw,112px)/.9 "Cormorant Garamond",serif}
   #top#top #kbBa .kb-shiki b{font-weight:500;font-size:16px;letter-spacing:.22em}
   #top#top #kbBa .kb-shiki .b{font-size:clamp(20px,1.65vw,25px);line-height:1.75!important;letter-spacing:.05em;margin-top:16px!important;font-weight:500}
   #top#top #kbBa .kb-shiki .c{font-size:16px;line-height:1.85!important;letter-spacing:.03em;margin-top:12px!important;padding-top:12px!important;border-top:1px solid #fffdf766}
   #top#top #kbBa .kb-shiki.q .c{font:italic 400 24px/1.5 "Cormorant Garamond",serif}
   @media(max-width:760px){#top#top #kbBa .kb-shiki{left:24px;right:24px;width:auto;bottom:max(92px,13%)}#top#top #kbBa .kb-shiki.q{bottom:184px}#top#top #kbBa .kb-shiki .k{gap:12px}#top#top #kbBa .kb-shiki i{font-size:56px}#top#top #kbBa .kb-shiki b{font-size:14px}#top#top #kbBa .kb-shiki .b{font-size:18px;margin-top:8px!important;line-height:1.6!important}#top#top #kbBa .kb-shiki .c{font-size:15px;line-height:1.7!important;margin-top:8px!important;padding-top:8px!important}#top#top #kbBa .kb-shiki.q i{font-size:44px}#top#top #kbBa .kb-shiki.q .b{margin-top:2px!important}#top#top #kbBa .kb-shiki.q .c{font-size:20px;margin-top:4px!important;padding-top:4px!important}}
   @media(max-height:510px) and (orientation:landscape){#top#top #kbBa .kb-shiki{bottom:16%;width:38vw}#top#top #kbBa .kb-shiki .c{display:none}}
   @media(prefers-reduced-motion:reduce){#top#top #kbBa .kb-shiki{transition:none}}`;
  let sn='';const shiki=(m,al)=>{const w=SK[m],e=+en();if(w&&al){const id=m+'_'+e;if(id!==sn){sn=id;const[k,q,c]=sk.children;k.firstChild.textContent=w[0];k.lastChild.textContent=w[e?4:1];q.textContent=w[e?5:2];c.textContent=w[e?6:3];sk.classList.toggle('q',m===5);sk.classList.toggle('e',m===4)}}sk.classList.toggle('on',!!(w&&al))};
  dl.append(sk);
  notes.append(ink,title);
  const fields=[
    ['花の色','Flower','M12 9C3-1 21-1 12 9M15 12C25 3 25 21 15 12M12 15C21 25 3 25 12 15M9 12C-1 21-1 3 9 12M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
    ['幹の音','Trunk','M2 10v4M6 6v12M10 2v20M14 8v8M18 5v14M22 10v4'],
    ['動く影','Shadow','M2 15a10 10 0 0 1 20 0M2 19h20M12 19V9L5 19M16 8l2-5'],
    ['重ねる','Together','M6 9a6 6 0 1 0 12 0a6 6 0 1 0-12 0M2 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M10 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0']
  ];
  const keys=fields.map((a,i)=>{
    const b=document.createElement('button');b.type='button';
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="'+a[2]+'"/></svg><span></span>';
    b.onclick=()=>{borrow=borrow===i+1?0:(i+1)%4;at=performance.now()};
    notes.append(b);return b;
  });
  notes.onkeydown=e=>{if(e.key==='Escape'&&borrow){borrow=0;keys[3].focus({preventScroll:true})}};
  dl.append(notes);
  // 日英で前の章の長さが変わる。記録を読んでいる間だけ同じ地点を保つ。
  let anchor=null;
  const release=()=>{anchor=null};
  for(const type of ['wheel','touchmove','keydown','pointerdown'])addEventListener(type,release,{passive:true});
  document.addEventListener('click',e=>{
    if(!shown||!e.target.closest?.('[data-lang-set]'))return;
    anchor={p,until:performance.now()+1900};
  },true);
  document.addEventListener('hp-lang-change',()=>{if(anchor)anchor.until=performance.now()+120});
  function remember(show){
    if(!show){borrow=0;if(shown){shown='';notes.hidden=true}return}
    const lang=+en(),id=lang+'_'+borrow;
    if(id===shown)return;
    shown=id;notes.hidden=false;
    title.textContent=lang?'Choose a way of receiving (model)':'受けとり方を選ぶ（模式）';
    notes.setAttribute('aria-label',title.textContent);
    keys.forEach((b,i)=>{b.lastChild.textContent=fields[i][lang];b.setAttribute('aria-pressed',String((borrow||4)===i+1))});
  }
  let oo=0;const mado=()=>{const r=R.getBoundingClientRect(),H=dl.clientHeight,run=Math.max(1,r.height-H*(still?1:1.55));
   if(anchor){
     if(performance.now()>anchor.until||r.bottom<=H||r.top>0)release();
     else {const dy=r.top+anchor.p*run;if(Math.abs(dy)>.75){scrollBy({top:dy,behavior:'instant'});return}}
   }
   p=clamp(-r.top/run,0,1);
   /* 出る時は、三人が道の右へ歩いて帰り、花はしずかに薄れる。目は、ゆっくり道の正面へもどる */
   if(!still){o=clamp((.70-(r.bottom-H)/H)/.54,0,1);c.style.opacity=1-ss(.45,.95,o);c.style.visibility=d.c.style.visibility=o<1?'':'hidden'}
   const v=window.__uv,yo=v&&v.view&&!still,on=r.top<H*.4&&r.bottom>H*.6;
   remember(yo&&on&&!o&&p>.78&&p<=.965);
   const n=borrow||(still?0:p<.03||p>.965?0:p<.21?1:p<.41?2:p<.61?3:4);
   t=yo?(borrow?(borrow===3?ss(0,3600,performance.now()-at):0):ss(.43,.62,p)):0;
   if(n!==st){const mae=st;prevG=[0,21,25,26,27][mae]||0;st=n;cue=performance.now();
    flyToFlowers(n===4||n===0&&p>.9);
    if(yo){if(!n)v.dogu(null);else{const q=[0,A.megane,A.mimi,A.toki,0][n],o=q?px(q,14*q.u):px({x:HX(),y:0,z:-HZ()},.1);v.dogu({g:[0,21,25,26,27][n],g0:prevG,x:o[0],y:o[1],R:Math.hypot(innerWidth,H)*1.15,b:H*.16,r0:mae<0?1e4:20,haya:1,tw:1,ki:[...MIKI,...HANA],ji:kt,al:1,mh:.125});if(v.D.T.r>40&&mae>=0)v.D.T.r=20}}}
   if(yo&&n&&on){const X=v.D.T;X.lk=[1-t,t,0];X.h=7.9+3.9*t;X.g0=prevG;if(n===4)X.lk=[0,1,0];v.kick()}
   {const m=n===4&&p>.78?5:n,w=KO[m],e=+en(),id=m+'_'+e;if(w&&id!==ue){ue=id;kt.innerHTML=w[1+e].replace('\n','<br>')+(w[3]?'<br><small style="font-size:.68em;letter-spacing:.1em">'+(e?'(model)':'（模式）')+'</small>':'')}
    const al=w&&!o?1:0;shiki(m,al&&on);if(!still)kt.style.opacity=sen.style.opacity=al;if(al){const q=A[w[0]],[x,y]=px(q,({megane:27,mimi:25,toki:26})[w[0]]*q.u),W=kt.offsetWidth,h=kt.offsetHeight,D=dl.clientWidth,g=Math.max(16,D*.03),X=D>760?clamp(x-W*.58,g,D-g-W):(D-W)/2,Y=Math.max(78,y-Math.max(38,H*.065)-h);kt.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;const y0=Y+h+5;sen.style.transform=`translate(${x.toFixed(1)}px,${y0.toFixed(1)}px)`;sen.style.height=Math.max(0,y-y0-3).toFixed(1)+'px'}}
   if(!on&&yo&&st>0&&(r.bottom<0||r.top>H)){v.dogu(null);st=-1}};
  const px=(q,h=0)=>{const[c,Y,f,e]=d.cam,Z=d.Z-q.z;return[c+f*(q.x-(d.mx||0))/Z,Y+f*(e-(q.y||0)-h)/Z]};
  const HB=20;   /* 花の一むらの大きさ（描いた時の奥ゆき 1 あたり） */
  const ki=()=>{if(T.length<5)return;const r=Math.min(2,devicePixelRatio||1,Math.sqrt(3.6e6/(d.w*d.h))),W=Math.round(d.w*r),H=Math.round(d.h*r);if(c.width!==W||c.height!==H){c.width=W;c.height=H}g.viewport(0,0,W,H);
   const[cx,Y,f,e]=d.cam,Zc=B.Z+d.Z,q=(a,b)=>[(cx+f*(B.X+a*HB-(d.mx||0))/Zc)*r,(Y+f*(e-(b+.022)*HB)/Zc)*r],a=q(RA[0],RA[3]),b=q(RA[1],RA[2]),X=!still&&window.__uv&&__uv.D&&__uv.D.T,k=kage(),i=Math.min(3,Math.floor(t*4)),v=X&&(X.on||X.r>0)&&X.g>20;
   g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,T[i]);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,T[i+1]);
   g.uniform2f(U.uR,W,H);g.uniform4f(U.uK,...a,...b);g.uniform4f(U.uC,cx*r,Y*r,f*r,e);g.uniform4f(U.uD,v?X.x*r:0,v?X.y*r:0,v?X.r*r:-1e4,v?(X.b||90)*r:1);g.uniform4f(U.uB,B.X,B.Z,d.mx||0,d.Z);g.uniform3f(U.uS,k[0],k[1],0);g.uniform1f(U.uT,X?__uv.D.t:0);g.uniform1f(U.uM,t*4-i);g.uniform1f(U.uE,still?1.45:2.1-.6*t);g.uniform1f(U.uJ,.5);g.uniform1i(U.uG,v?X.g:0);g.uniform1i(U.uH,v&&X.g0||0);g.drawArrays(g.TRIANGLES,0,3)};
  /* 目を、道の右の並木へ寄せる。行きは石板が画面をおおうあいだ、帰りは三人が歩くあいだ */
  const yori=()=>{const r=R.getBoundingClientRect(),H=innerHeight,q=ss(.9,.1,r.top/H)*ss(.02,.70,(r.bottom-H)/H);return q>0?SPt()?{s:1.34,cx:.842,cy:.62,q}:{s:1.7,cx:.685,cy:.612,q}:null};
  if(!still){const f=()=>{const v=window.__uv;if(!v||!v.view)return setTimeout(f,200);v.D.yori=yori;if(SPt())v.hiro();SPq.addEventListener('change',()=>setTimeout(()=>SPt()&&v.hiro(),1500))};f()}
  d.mae=()=>{kamera(d,d.w,d.h);d.Z=still?0:-mv()[2];
    if(still && SPt()){
      // 固定画では背景を寄せない。三人と花を、画面に収まる幅のひとまとまりで置く。
      const f=Math.min(d.w*1.88,d.h*1.18);
      d.cam=[d.w*.686-f*.496,d.h*.615-f*.18,f,1.6];d.mx=0;
    }
    if(!still){const v=window.__uv;if(v&&v.view&&v.rect){const q=v.rect(),m=mv(),f=q[4]*q[3],k=v.D.k==='sp'&&!v.D.wm?3.2:3.5;d.cam=[q[0]+q[5]*q[2]+m[0]/k*f,q[1]+q[6]*q[3]-m[1]/k*f,f,1.6+m[1]]}const a=st0.getBoundingClientRect(),b=dl.getBoundingClientRect();d.cam[1]+=a.top-b.top}const k=kage();d.sun=HI(-k[0]*1.915,1,k[1]*1.915);d.ex=still?.6:.95+.18*t;mado();ki();return true};
  d.mae();kaku(d);if(still){d.yasumu=true;const f=()=>{d.mae();kaku(d)};setTimeout(f,60);new ResizeObserver(()=>setTimeout(f,60)).observe(dl);Object.assign(kt.style,{top:'max(25%,132px)',left:'50%',transform:'translate(-50%,-50%)',transition:'none'});const say=()=>{kt.innerHTML=en()?'The colour of a flower.\nA low sound in the trunk.\nA moving shadow.':'花の色。\n幹を伝わる低い音。\n動いていく影。';};say();new MutationObserver(say).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-lang']});kt.style.opacity=1;addEventListener('resize',f)}
  window.KBB=A;A.jotai=()=>({st,t,p})},'2600px 0px')}
function dogu(){const D=$('#s8Stage .dg-dai'),pic=D&&D.querySelector('picture');if(!pic)return;const SPq=matchMedia('(max-width:760px)');
 chikaku(D,()=>{
  const u=.0135;
  const michi=(k,a,b,o={})=>{/* 枝の上を行ったり来たり。高さは枝の形にそう */const h=new Hito(k,u,[{t:0,p:[a[0]/400,0],yaw:.4,a:'odoru'},{t:2.4,to:[b[0]/400,0],v:.34,a:'aruku',ato:'nozoku',yaw:1.2},{t:7,a:'tobu',yaw:.2},{t:9,to:[a[0]/400,0],v:.62,a:'hashiru',ato:'aizu',yaw:.6,ma:4}]),st=h.step.bind(h);h.step=(t,dt)=>{st(t,dt);const f=clamp((h.x*400-a[0])/(b[0]-a[0]),0,1);h.y=-(a[1]+(b[1]-a[1])*f+(o.s||0)*4*f*(1-f))/400};return h};
  const d=dai(pic,'left:0;top:0;width:100%;height:100%;z-index:2',(w,h)=>{const sp=SPq.matches,k=h/(sp?2160:1176);let L;
   /* 持ち主：ぼうし＝犬、メガネ＝ミツバチ、ヘッドホン＝コウモリ、ダイヤル＝車掌、ランタン＝灯りの子、グローブ＝カエル */
   const oru=(k,x,y,dan,v=u)=>{dan[0].p=[x/400,0];return new Hito(k,v,dan,{y:-y/400})},hachi=(x,y)=>new Tobu('hachi',u*.8,[[x,y],[x+120,y-34],[x+230,y+4],[x+110,y+40]].map(q=>[q[0]/400,-q[1]/400,0]),11);
   const inu=[{t:0,yaw:.2,a:'tefuri'},{t:3,a:'nozoku',yaw:.7},{t:6,a:'tobu',yaw:-.3},{t:8,a:'suwaru',yaw:.1,ma:3}],ko=[{t:0,yaw:-.3,a:'tatsu'},{t:3,a:'tefuri',yaw:0},{t:6,a:'nozoku',yaw:-.6,ma:3}],ka=[{t:0,yaw:.4,a:'suwaru'},{t:4,a:'tobu',yaw:.1},{t:5.4,a:'suwaru',yaw:-.2,ma:4}],me=[{t:0,yaw:1.1,a:'nozoku'},{t:4,a:'aizu',yaw:.2},{t:6,a:'nozoku',yaw:1.2,ma:3}],ak=[{t:0,yaw:.3,a:'ashibura',ma:9}];
   L=sp?[oru('inu',330,318,inu),hachi(690,428),michi('toki',[95,998],[205,1046]),oru('koumori',702,990,ko),oru('akari',170,1474,ak),oru('kaeru',470,1450,ka)]
    :[oru('inu',870,300,inu),hachi(1290,165),michi('toki',[1002,668],[1110,640],{s:2}),oru('koumori',1762,424,ko),oru('akari',540,712,ak),oru('kaeru',318,500,ka)];
   return{cam:[0,0,12*400*k,0],Z:12,al:0,L,k}});
  /* 枝にふれる所の影 */
  d.ato=()=>{const x=d.x,r=d.r*d.k;x.save();x.globalCompositeOperation='destination-over';for(const q of d.L){if(!q.dan)continue;const X=q.x*400*r,Y=(-q.y*400+5)*r,R=38*r;x.save();x.translate(X-8*r,Y);x.scale(1,.2);const g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(18,12,8,.85)');g.addColorStop(.55,'rgba(18,12,8,.55)');g.addColorStop(1,'rgba(18,12,8,0)');x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()}x.restore()};kaku(d)})}
/* Qualiaverse の入り口：道に碧と二人、机の上に二人。場所は、入り口の景色の中の位置（m） */
function iriguchi(){const R=$('#qv-sekai'),st=R&&R.querySelector('.qv-ma'),H=R&&R.querySelector('.qv-hito');if(!H)return;const SPq=matchMedia('(max-width:760px)');
 chikaku(R,async()=>{while(!(window.Qualiaverse&&Qualiaverse.ten([0,14,0])))await new Promise(f=>setTimeout(f,80));
  const Q=p=>Qualiaverse.ten(p),AO=()=>SPq.matches?[1.75,11.6,0]:[3.6,13.6,0],TA=SPq.matches?3.7:3.5;
  const S1=HI(.55,.5,-.35),cam=(d,h,y0,z0)=>()=>{const a=Q([0,y0,z0]),b=Q([1,y0,z0]);if(!a||!b)return false;const f=(b[2]-a[2])*y0;d.cam=[a[2],a[3]-f*h/y0,f,h];return H.classList.contains('on')};
  /* 道の者たち：手前に大勢。犬が先を行き、子どもとねこが追いかける */
  const michi=sp=>{const u=sp?.058:.053,g=(x,y)=>[x,-y],H=(k,x,y,dan,v=u)=>{dan[0].p=g(x,y);return new Hito(k,v,dan)},V=u*50;
   const L=sp?[H('inu',.1,16.4,[{t:0,a:'kagu',yaw:.8},{t:2.5,to:g(.95,16.2),v:V*.4,a:'kagu',ato:'tefuri',yaw:.1},{t:8,to:g(.1,16.4),v:V,a:'hashiru',ato:'suwaru',yaw:.3,ma:4}]),
     H('tsugi',-.75,18.2,[{t:0,a:'aizu',yaw:-.3},{t:4,a:'tatsu',yaw:-.6},{t:7,a:'tefuri',yaw:0,ma:3}]),H('nae',-.6,23,[{t:0,a:'tobu',yaw:.4},{t:2,to:g(1.3,23),v:V,a:'hashiru',ato:'banzai',yaw:0},{t:6,to:g(-.6,23),v:V,a:'hashiru',ato:'tobu',yaw:0,ma:4}])]
    :[H('inu',1.25,12.9,[{t:0,a:'kagu',yaw:.8},{t:2.5,to:g(2.35,12.5),v:V*.4,a:'kagu',ato:'tefuri',yaw:.1},{t:8,to:g(1.25,12.9),v:V,a:'hashiru',ato:'suwaru',yaw:.3,ma:4}]),
     H('tsugi',5.5,13.2,[{t:0,a:'aizu',yaw:-.4},{t:4,a:'tatsu',yaw:.7},{t:7,a:'tefuri',yaw:0,ma:3}]),H('ame',-.2,17.2,[{t:0,a:'nozoku',yaw:.8},{t:4,a:'odoru',yaw:.2},{t:8,a:'tatsu',yaw:.4,ma:3}]),
     H('nae',-1.0,21,[{t:0,a:'tobu',yaw:.4},{t:2,to:g(1.5,21),v:V,a:'hashiru',ato:'banzai',yaw:0},{t:6,to:g(-1.0,21),v:V,a:'hashiru',ato:'tobu',yaw:0,ma:4}]),
     H('yuzu',-1.7,21.4,[{t:0,a:'suwaru',yaw:.4},{t:2.5,to:g(.7,21.3),v:V,a:'hashiru',ato:'suwaru',yaw:.1},{t:6.6,to:g(-1.7,21.4),v:V,a:'hashiru',ato:'suwaru',yaw:.2,ma:4}]),
     H('fukurou',6.3,17.4,[{t:0,a:'suwaru',yaw:-.6},{t:7,a:'nozoku',yaw:-.7,ma:5}])];
   L.push(H('aoi',AO()[0],AO()[1],[{t:0,a:'yomu',yaw:-.5,ma:10}]));
   if(!sp)L.push(new Tobu('tonbo',u*.62,[[3.2,3.5,15],[5.2,4.4,16],[6.4,3.7,15.4],[4.6,3.1,14.6]],15));
   L.push(new Tobu('chou',u*.7,(sp?[[-1,4.1,14],[.4,4.9,15],[1.3,4.3,14],[.2,3.6,13]]:[[-2.6,4.3,15],[-.4,5.2,16],[2.2,4.6,16],[.4,3.7,14]]),17));return L};
  const d1=dai(H,'left:0;top:0;width:100%;height:100%',()=>({cam:[0,0,900,5.2],Z:0,al:.5,ex:.95,sun:S1,L:michi(SPq.matches)}));d1.mae=cam(d1,5.2,AO()[1],0);
  /* 机の二人：葉を運ぶ */
  const d2=dai(H,'left:0;top:0;width:100%;height:100%',()=>{const sp=SPq.matches,u=sp?.0085:.0100;return{cam:[0,0,900,1],Z:0,al:.6,ex:.62,sun:S1,L:wacha({cx:sp?-.03:-.36,cz:sp?-2.08:-2.32,w:sp?.2:.34,u,hata:['tane','megane']})}});d2.mae=cam(d2,1,2.3,4.2);
  /* 場所を選んで近づく間は退く。机のメガネとヘッドホンでは、見え方をそろえる */
  const mi=()=>{const s=Qualiaverse.state(),y=s.yubi.find(b=>b.zen&&b.a>.3);H.classList.toggle('on',s.sel<0&&s.zoom[2]<1.03);H.style.filter=!y?'':y.k===1?'grayscale(1) brightness(.81)':y.k===0?'hue-rotate(28deg) saturate(.7)':'grayscale(.5) brightness(.7)';d1.mae();d2.mae()};mi();for(const d of[d1,d2])kaku(d);setInterval(()=>{if(d1.on)mi()},60)})}
/* 四つの町の札と、作品・本・研究の額のふち。一人か二人だけ。場所は、その画の枠の中の割合で決める */
function fuda(){const SPq=matchMedia('(max-width:760px)');
 /* 画の中の地面を、奥と手前のあいだで歩く。m.ox＝画の左右の寄せ、m.b＝手前の [x,y,高さpx]（どれも元の画 1040×585 の中の割合）。札の幅が変わっても足は画の地面から離れない */
 const aruki=(k,e,A,m,cx,cy)=>{const W=1040,V=585,s=Math.max(e[2]/W,e[3]/V),pt=([x,y,H])=>[e[0]+(e[2]-W*s)*m.ox+W*s*x,e[1]+(e[3]-V*s)*.5+V*s*y,H*s*V/236],a=pt(A),b=pt(m.b);b[0]=Math.min(b[0],e[0]+e[2]-b[2]*.42);const h=new Hito(k,a[2]/2600,[{t:0,p:[0,0],yaw:0}]  ,{}),T=6.4,Y=3.4,ow=(m.ma||0),R=2*(T+Y);let ph=0,mt=-1;
  h.step=(t,dt)=>{const q=((t+R-ow)%R+R)%R,iki=q<T,kae=q>=T+Y&&q<2*T+Y,f0=iki?q/T:q<T+Y?1:kae?1-(q-T-Y)/T:0,yo=1/(1+(1-f0)*(b[2]/a[2]-1)),f=(yo-a[2]/b[2])/(1-a[2]/b[2]),H=a[2]+(b[2]-a[2])*f,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
   h.u=H/2600;h.H=H;h.x=(x-cx)/100;h.y=-(y-cy)/100;const act=iki||kae?'aruku':q<T+Y?(q-T<1.9?'tefuri':'nozoku'):'tatsu',want=iki?(b[0]-a[0])/90*.5:kae?Math.PI-.35:q<T+Y?0:2.4;let d=want-h.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));h.yaw+=d*Math.min(1,dt*6);if(iki||kae)ph+=dt*(h.ko.kind==='hito'?1.05:1.3);h.ko.pose(dt,act,iki||kae?q:q<T+Y?q-T:q-2*T-Y,ph,0)};h.step(0,0);return h};
 const oku=(q,sel,ue,hito,ko=1,sita=0,hidari=0,koe=0)=>{const D=$(q);if(!D)return;chikaku(D,()=>{if(getComputedStyle(D).position==='static')D.style.position='relative';
  const d=dai(D,`left:50%;margin-left:calc(min(${sel?1180:2560}px,100vw)/-2);top:${-ue}px;width:min(${sel?1180:2560}px,100vw);height:calc(100% + ${ue+sita}px);max-width:none;z-index:3`,(w,h)=>{const o=d0(),ox=(w-o.width)/2,cx=sel?0:w/2,cy=sel?0:h*.86,sp=SPq.matches,E=(sel?[...D.querySelectorAll(sel)]:[D]).map(e=>{const r=e.getBoundingClientRect();return[r.left-o.left+ox,r.top-o.top+ue,r.width,r.height]});
   const L=hito(sp,innerWidth<1100).filter(q=>E[q[1]]&&E[q[1]][2]>40).map(([k,i,x,y,H,dan,m])=>{let e=E[i];if(m&&m.b)return aruki(k,e,[x,y,H],m,cx,cy);if(m){/* 元の画 m.g の中の割合で置く */const[W,V]=m.g,s=Math.max(e[2]/W,e[3]/V);e=[e[0]+(e[2]-W*s)*(m.ox??.5),e[1]+(e[3]-V*s)*(m.oy??.5),W*s,V*s]}const X=(e[0]+e[2]*x-cx)/100,Y=(e[1]+e[3]*y-cy)/100,h=new Hito(k,H/2600,dan.map((a,n)=>n?a:{...a,p:[X,0]}),{y:-Y});h.H=H;h.mv=m?.mv||0;h.mx=m?.mx??9;return h}),dn=L=>{const v=+$('#kb27')?.dataset.v||0;return L.filter(q=>v>=q.mv&&v<=q.mx)};
   return{cam:[cx,cy,1200,0],Z:12,al:0,ex:ko,L:L.some(q=>q.mv||q.mx<9)?dn(L):L,L0:L,dn,cx,cy}});if(q==='#kb27')addEventListener('kb27',()=>{d.L=d.dn(d.L0);if(still)kaku(d)});
  function d0(){return D.getBoundingClientRect()}
  if(hidari)d.c.style.transform='scaleX(-1)';   /* 左から光がさす画：台ごと左右を返して、体の明るい側と影の向きを画にそろえる */
  /* せりふ：[話す子, 日本語, 英語]。画面に入ったら、その子の頭の上に一度だけ現れる。板は付けない */
  let kw=0,al=0;const kt=koe&&document.createElement('div'),ks=koe&&document.createElement('div');if(koe){kt.className='kb-serifu';kt.style.cssText='position:absolute;left:0;top:0;width:max-content;max-width:88vw;margin:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .6s;color:#fff;white-space:pre-line;font:500 clamp(17px,1.35vw,21px)/1.6 "Shippori Mincho",serif;letter-spacing:.06em;text-align:center;text-shadow:0 0 3px #03080cf2,0 1px 10px #03080ce0,0 0 24px #03080cc0';ks.setAttribute('aria-hidden','true');ks.style.cssText='position:absolute;left:0;top:0;width:0;height:20px;border-left:1.5px solid #fff;z-index:4;pointer-events:none;opacity:0;transition:opacity .6s;filter:drop-shadow(0 0 3px #03080c)';D.append(kt,ks);if(q==='footer.ft2'&&innerWidth<1440)D.style.setProperty('padding-bottom','200px','important');
   const f=()=>{const q=d.L.find(q=>q.k===koe[0]);if(!q)return;const e=(document.documentElement.dataset.lang||document.documentElement.lang).startsWith('en'),id=[e,d.w,d.h].join();if(id!==kw){kw=id;kt.textContent=koe[1+e];const o=d.c.getBoundingClientRect(),p=d0(),X=(hidari?d.w-d.cx-q.x*100:d.cx+q.x*100)+o.left-p.left,Y=d.cy-q.y*100-q.H*(q.ko.kind==='hito'?1.04:.86*Math.min(1.1,OKISA[q.k]||1))+o.top-p.top,W=kt.offsetWidth,a=innerWidth*.06-p.left;const yoko=koe[3]&&innerWidth>760;ks.style.width=yoko?'20px':0;ks.style.height=yoko?0:'20px';ks.style.borderTop=yoko?'1.5px solid #fff':'0';ks.style.borderLeft=yoko?'0':'1.5px solid #fff';if(yoko){const x=X+q.H*.34,y=Y+q.H*.36;ks.style.transform=`translate(${x}px,${y}px)`;kt.style.transform=`translate(${x+32}px,${y-kt.offsetHeight/2}px)`}else{kt.style.transform=`translate(${clamp(X-W/2,a,innerWidth*.94-p.left-W)}px,${Y-26-kt.offsetHeight}px)`;ks.style.transform=`translate(${X}px,${Y-22}px)`}}
    const r=ks.getBoundingClientRect();if(!al&&r.top<innerHeight*.86&&r.top>80){al=1;kt.style.opacity=ks.style.opacity=1}};setInterval(()=>{if(d.on)f()},250)}
  d.ato=()=>{const x=d.x,r=d.r;x.save();x.globalCompositeOperation='destination-over';if(hidari)for(const q of d.L){const R=q.H*.62*r;x.save();x.translate((d.cx+q.x*100-q.H*.30)*r,(d.cy-q.y*100+2+q.H*.05)*r);x.rotate(-.17);x.scale(1,.17);const g=x.createRadialGradient(R*.35,0,0,0,0,R);g.addColorStop(0,'rgba(12,8,6,.62)');g.addColorStop(.55,'rgba(12,8,6,.34)');g.addColorStop(1,'rgba(12,8,6,0)');x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()}for(const q of d.L){const R=q.H*.42*r;x.save();x.translate((d.cx+q.x*100-q.H*.08)*r,(d.cy-q.y*100+1)*r);x.scale(1,.2);const g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(10,9,10,.95)');g.addColorStop(.38,'rgba(10,9,10,.72)');g.addColorStop(.62,'rgba(10,9,10,.34)');g.addColorStop(1,'rgba(10,9,10,0)');x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()}x.restore()};kaku(d);let hh=0;const yo=()=>{const e=sel?D.querySelector(sel):D;if(e&&Math.abs(e.getBoundingClientRect().height-hh)>1){hh=e.getBoundingClientRect().height;d.nao()}};D.addEventListener('load',yo,true);setTimeout(yo,900)})};
 const te=(y=0)=>[{t:0,yaw:y,a:'tatsu'},{t:3,yaw:y*.3,a:'tefuri'},{t:5.4,yaw:-y,a:'nozoku',ma:4}],su3=y=>[{t:0,yaw:y,a:'suwaru'},{t:6,yaw:y*.3,a:'tefuri'},{t:8.2,yaw:y,a:'suwaru',ma:4}],mi=y=>[{t:0,yaw:y,a:'nozoku'},{t:5,yaw:y*.2,a:'aizu'},{t:7.4,yaw:y,a:'nozoku',ma:3}],su=y=>[{t:0,yaw:y,a:'ashibura',ma:9}];
 oku('#machi23','a.ma',0,sp=>sp?[['kaze',0,.50,.72,34,te(),{ox:0,b:[.60,.95,72]}],['inu',0,.53,.715,24,te(),{ox:0,b:[.715,.93,46],ma:1.1}],['akari',1,.815,.70,34,te(),{ox:1,b:[.79,.95,72],ma:.6}],['ame',2,.70,.69,34,te(),{ox:.5,b:[.76,.945,72],ma:1.6}],['mimi',3,.618,.55,30,te(),{ox:0,b:[.66,.945,74],ma:.3}]]:[['kaze',0,.50,.735,78,te(-.4)],['fukurou',0,.74,.745,62,su3(-.5)],['ishi',1,.44,.74,74,mi(.4)],['kame',3,.78,.765,92,su3(-.6)],['akari',1,.70,.735,78,te(-.5)],['ame',2,.36,.735,78,mi(.6)],['mimi',3,.56,.735,78,mi(-.5)]],1.12);
 oku('#oki23','.ma',110,(sp,na)=>sp?[['nae',0,.80,0,58,[{t:0,yaw:.3,a:'odoru'},{t:6,yaw:-.2,a:'tefuri',ma:3}]]]:[['nae',0,na?.90:.815,0,86,[{t:0,yaw:.3,a:'odoru'},{t:6,yaw:-.2,a:'tefuri',ma:3}]],['risu',0,na?.775:.735,0,104,[{t:0,yaw:-1.05,a:'suwaru'},{t:6,yaw:-.9,a:'tobu',ma:3}]]]);
 oku('#top .ni26','a.ma',110,sp=>[['fukurou',0,.93,0,sp?54:76,su3(-.5)],['mimi',1,.93,0,sp?58:82,mi(-.5)],['ame',2,.965,0,sp?58:82,te(-.4)],['tanuki',3,.965,0,sp?54:78,su3(-.6)]]);
 oku('#hon23','a>img',110,sp=>sp?[['gen',0,.5,0,52,[{t:0,yaw:.3,a:'yomu',ma:9}]]]:[['gen',0,.30,0,82,[{t:0,yaw:.3,a:'yomu',ma:9}]],['katatsumuri',1,.70,0,122,[{t:0,yaw:-.95,a:'suwaru'},{t:7,yaw:-.7,a:'nozoku',ma:3}]],['tane',2,.32,0,82,te(.4)],['yuzu',2,.74,0,80,su3(-.5)]]);
 oku('#top .portrait18.dai23','figure img',110,sp=>sp?[['ishi',0,.80,0,64,te(-.4)]]:[['ishi',0,.76,0,84,te(-.4)],['inu',0,.40,0,76,su3(.5)]]);
 const G9=[640,1120];oku('#kan23','a.ma',0,sp=>[['mimi',0,.44,.555,sp?84:92,[{t:0,yaw:.9,a:'nozoku'},{t:5,yaw:.2,a:'aizu'},{t:7.4,yaw:.9,a:'nozoku',ma:4}],{g:G9}],['gen',1,.50,.60,sp?84:92,[{t:0,yaw:.3,a:'yomu'},{t:8,yaw:2.7,a:'nozoku'},{t:11,yaw:.2,a:'tefuri',ma:2}],{g:G9}],['ame',2,.36,.565,sp?80:90,[{t:0,yaw:.6,a:'tenohira'},{t:6,yaw:.1,a:'tefuri'},{t:8,yaw:.7,a:'nozoku',ma:4}],{g:G9}],['mogura',2,.66,.60,sp?60:70,[{t:0,yaw:-.5,a:'suwaru'},{t:6,yaw:-.1,a:'aizu'},{t:8,yaw:-.5,a:'suwaru',ma:4}],{g:G9}],['katatsumuri',2,.84,.555,sp?56:64,[{t:0,yaw:-.6,a:'aizu',ma:6}],{g:G9}],['megane',3,.46,sp?.575:.60,sp?84:92,[{t:0,yaw:1,a:'nuru'},{t:6,yaw:-.6,a:'nozoku'},{t:9,yaw:.9,a:'nuru'},{t:14,yaw:0,a:'tefuri',ma:2.4}],{g:G9}]],1.08);
 /* 研究の四つの頁の図。mv＝その段から現れる、mx＝その段まで。景色は js/kenkyu27.js が変える */
 {const F=$('#kb27'),k=F&&+F.dataset.k,g=[1280,760];if(F){const n=[1,.88,.5,.42][k],m=(mv=0,mx=9)=>({g,ox:n,mv,mx});oku('#kb27','.e27',0,sp=>{const z=sp?.62:1;return[
  [['mimi',0,.785,.812,146*z,[{t:0,yaw:.75,a:'tatsu'},{t:4,yaw:.2,a:'aizu'},{t:6.4,yaw:.75,a:'tatsu',ma:4}],m()]],
  [['gen',0,.50,.855,230*z,[{t:0,yaw:.75,a:'nozoku'},{t:5,yaw:.2,a:'aizu'},{t:7.4,yaw:.75,a:'nozoku',ma:3}],m(0,0)],['gen',0,.50,.855,230*z,[{t:0,yaw:.5,a:'yomu',ma:9}],m(1)]],
  [['ame',0,.335,.470,132*z,[{t:0,yaw:.5,a:'tenohira'},{t:6,yaw:.1,a:'tefuri'},{t:8,yaw:-.5,a:'nozoku',ma:4}],m()],['katatsumuri',0,.45,.474,92*z,[{t:0,yaw:-.6,a:'aizu',ma:6}],m(1)],['mogura',0,.30,.885,104*z,[{t:0,yaw:.5,a:'suwaru',ma:9}],m(0,1)],['mogura',0,.30,.885,104*z,[{t:0,yaw:.1,a:'aizu'},{t:3,yaw:.4,a:'suwaru',ma:3}],m(2)]],
  [['megane',0,.42,.90,150*z,[{t:0,yaw:.6,a:'nozoku'},{t:4.5,yaw:-.7,a:'nozoku'},{t:8,yaw:0,a:'tefuri',ma:2.4}],m()]]][k]},1.08)}}
 /* ほかの頁：data-kb＝[[種類, x割合, 高さpx, 向き, 動き, 何番目の台], …]、data-kbs＝足をのせる台、data-kbm＝せまい画面のとき、data-kbk＝[話す子, 日本語, 英語] */
 document.querySelectorAll('[data-kb]').forEach((e,i)=>{e.id||='kbe'+i;const g=n=>JSON.parse(e.dataset[n]||e.dataset.kb);oku('#'+e.id,e.dataset.kbs,120,sp=>g(sp?'kbm':'kb').map(([k,x,H,y,a,n=0,Y=0])=>[k,n,x,Y,H,[{t:0,yaw:y,a},{t:6,yaw:y*.3,a:'tefuri'},{t:8.4,yaw:y,a,ma:4}]]),1.1,30,0,e.dataset.kbk?JSON.parse(e.dataset.kbk):0)});
 /* 章のあいだ：道に立つ者たち。背景の道は動かないので、台も画面にとめ、とまっているあいだだけ現れる */
 document.querySelectorAll('.michi28').forEach(m=>{const e=m.firstElementChild,f=()=>{const r=m.getBoundingClientRect(),H=innerHeight,a=clamp(-r.top/(H*.09),0,1),b=clamp((r.bottom-H)/(H*.09),0,1),k=Math.min(a,b);e.style.opacity=k;e.style.visibility=k?'visible':'hidden';for(const d of DAI)if(d.c.parentNode===e)d.yasumu=!k};f();setInterval(f,700);addEventListener('scroll',f,{passive:true});addEventListener('resize',f)});
 /* 頁のおわり：画面の下は参道の地面。そこに立って見送る */
 const te2=(y,t)=>[{t:0,yaw:y,a:'tatsu'},{t,yaw:y*.4,a:'tefuri'},{t:t+2.6,yaw:y,a:'tatsu',ma:3}],su2=[{t:0,yaw:.5,a:'suwaru'},{t:5,yaw:.2,a:'tefuri'},{t:7.4,yaw:.5,a:'suwaru',ma:4}];
 /* 参加・協働：本文の「二人で一本の木の前に立つ」。卓の手前の道に、二人と犬。一人は木もれ日の紙を、一人は雨の跡の紙を見上げて、手をふりあう */
 oku('#san23','',0,(sp,na)=>sp?[['ame',0,.27,1.075,72,te(-.35)],['inu',0,.50,1.09,60,su2],['mimi',0,.73,1.075,72,te(-.5)]]:[['ame',0,.40,.975,na?84:108,te(-.35)],['inu',0,.50,.99,na?72:92,su2],['mimi',0,.60,.975,na?84:108,te(-.5)]],1.12,70,1,['ame','きみが気づいたことも、聞かせて。','Tell us what you notice, too.',1]);
 oku('footer.ft2','',0,(sp,na)=>sp?[['tsugi',0,.30,.965,60,te2(.4,1)],['inu',0,.50,.98,52,su2],['nae',0,.70,.965,60,te2(.34,2.2)]]:[['tsugi',0,na?.10:.105,na?.965:.95,na?84:112,te2(.4,1)],['inu',0,na?.20:.18,na?.98:.97,na?74:98,su2],['nae',0,na?.90:.875,na?.965:.95,na?84:112,te2(.34,2.2)],...(na?[]:[['kaze',0,.80,.94,112,te2(-.3,3.4)]])],1.22,0,0,['tsugi','帰り道の木からも、\n音がするかな。','Do the trees\nnear home hum?'])}
const aoiE=()=>['.ta-im','.aoi-cv','.aoi18'].map(q=>[...document.querySelectorAll('#topAoi '+q)]).flat().find(e=>{const r=e.getBoundingClientRect();return typeof window.__aoiOki==="function"&&r.height>0&&r.width>0&&r.height>r.width});
await new Promise(f=>{const n=performance.now(),g=()=>{if($('#kb27,[data-kb],#machi28')||aoiE()||performance.now()-n>8000)f();else setTimeout(g,60)};g()});
hajimeru();tsunagu();dogu();iriguchi();fuda();portraits();let la=0;const mawasu=n=>{requestAnimationFrame(mawasu);const dt=Math.min(.05,(n-la)/1000);if(n-la<14)return;la=n;if(document.hidden)return;for(const d of DAI)if(d.on&&!d.yasumu&&(!d.mae||d.mae(d))){d.t+=dt;for(const q of d.L)q.step(d.t,dt);kaku(d)}};if(!still)requestAnimationFrame(mawasu);
window.KB={DAI,ok:1};
export{dai,Hito,kaku,still,clamp,RT,gyo,kake};
