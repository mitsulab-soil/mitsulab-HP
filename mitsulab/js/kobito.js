/* © mitsulab. こびっとたち。写実の景色の一つ一つに、応えるこびとがいる。見えているあいだだけ動く。
   生き物のこびとは、自分の受けとり方を連れて歩く。変わるのは実在の景色のほうで、こびとは変わらない（2026-12-27） */
const D2=Math.PI/180,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RT={idx:{},nk:{}};
const {SHU,MONO,Tsubu}=await import('./kobito-shu.js?v=c794713');
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const gyo=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);return[a*c*s,(-a*d*e+b*f)*s,(a*d*f+b*e)*s,x,d*s,c*e*s,-c*f*s,y,-b*c*s,(b*d*e+a*f)*s,(-b*d*f+a*e)*s,z]};
const kf=(u,...a)=>{for(let i=1;i<a.length;i++)if(u<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i],e=(u-p)/(r-p);return q+(s-q)*e*e*(3-2*e)}return a[a.length-1][1]};
/* 粒はみんな同じ。倍率は持たない。体の大きさは粒の数だけで決まる（2026-12-28 夜） */
/* © mitsulab. こびっとの仕事の動き：持つ・運ぶ・置く・積む・押す・のぞく・はんこ・休む。十六人の誰でも。長さはすべて粒 */
const UGOKI=(()=>{const{sin,cos,abs,max,min,PI}=Math,T2=PI*2,ss=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
/* 物の置き場（物の底のまん中）。m＝胸の前 u＝頭の上。四つ足は背中、キノコはかさの上、飛ぶ子は足の下（kage＝1、物の高さだけ下がる） */
const H=(h,l,top)=>({m:[0,h-5-l*.3,5],u:[0,top,.5]}),S=(y,z)=>({m:[0,y,z],u:[0,y,z]}),F=()=>({m:[0,0,.5],u:[0,0,.5],kage:1});
const TE={aoi:H(12,6,25),mimi:H(12,6,26),megane:H(12,6,26),kaze:H(12,6,26),toki:H(12,6,26),ame:H(12,6,25),nae:H(7,4,21),akari:H(5,3,17),gt:H(12,6,31),vc:H(12,6,31),inu:S(9,-2),yuzu:S(8,-2),kaeru:S(5.2,-3),kame:S(8,-1),kinoko:S(13.2,.5),fumi:H(9,3,23),katari:H(10,3,21),hachi:F(),koumori:F(),chou:F()};
const NA={motsu:1,motsuaruku:1,oku:1,hirou:1,tsumu:1,osu:1,han:1,yasumu:1};
/* 一つの動きの姿。o＝こびっと（Ko）a＝名 t＝その動きが始まってからの秒 ph＝足の位相。返す＝体の上下・傾き */
const sugata=(o,a,t,ph)=>{const h=o.kind,b=sin(t*PI),p=ph*T2,A=sin(p),B=abs(cos(p)),q={mz:0,mr:0,uz:0,le:0,kt:0,k:24},R=(n,...v)=>o.r(n,...v);
 const ashi=s=>{if(h==='yotsu')for(const[n,f]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])R(n,-s*sin(p+f*T2));else{R('legL',-s*A);R('legR',s*A)}};
 const te=(x,z=7)=>{R('armL',x,z);R('armR',x,-z);if(h==='tori'){R('wingL',0,-x*.5);R('wingR',0,x*.5)}};
 if(a==='motsu'||a==='motsuaruku'){const w=a==='motsuaruku';te(-58);R('head',w?0:7+2*b,w?-3*A:5*sin(t*.9),w?2*A:0);R('tail',0,(w?16*A:18*b));q.uz=w?.5*B:.2*b;if(w){q.k=60;ashi(30)}}
 else if(a==='oku'||a==='hirou'){/* .9 秒：かがんで、置く（hirou は逆） */const u=ss(a==='oku'?t/.45:1-t/.7),v=a==='oku'?ss((t-.6)/.3):0,d=u*(1-v);te(-58+22*d);q.le=h==='hito'?26*d:h==='yotsu'?0:14*d;if(h==='yotsu'){q.mr=9*d;R('head',22*d)}else R('head',10*d);R('legL',-8*d);R('legR',10*d);q.k=30}
 else if(a==='tsumu'){/* .9 秒：のびあがって、上に積む */const u=ss(t/.4),v=ss((t-.6)/.3),d=u*(1-v);te(-58-102*d);R('head',-16*d);q.mz=1.6*d;if(h==='yotsu'){q.mr=-34*d;q.mz=2.6*d;R('head',-10*d);R('legFL',-30*d);R('legFR',-30*d);R('legBL',34*d);R('legBR',34*d)}q.k=30}
 else if(a==='osu'){te(-84,5);q.uz=.5*B;q.k=40;ashi(34);if(h==='yotsu'){R('head',30,0,2*A);q.mr=5}else{q.le=17;R('head',-10,0,2*A)}R('tail',-14,10*A)}
 else if(a==='han'){/* 1.6 秒に一つ：ためて、ぺたん、離す */const c=(t%1.6)/1.6,up=c<.42?ss(c/.42):c<.52?1-ss((c-.42)/.10):0,os=c>=.5&&c<.74?1-ss((c-.66)/.08):0;te(-62-78*up+22*os,5);R('head',-10*up+16*os);q.mz=2.2*up;q.le=h==='hito'?14*os-4*up:0;if(h==='yotsu'){R('legFR',-64*up+10*os);R('head',-14*up+26*os);q.mr=-8*up+7*os;q.mz=.8*up}if(h==='tori')q.le=16*os-6*up;q.k=46}
 else if(a==='yasumu'){/* すわって、ひと息 */const i=sin(t*1.3);if(h==='hito'){R('legL',-88+5*sin(t*2.1));R('legR',-88-5*sin(t*2.1));q.mz=-(o.leg-1.2);R('armL',16,14);R('armR',16,-14);R('head',-6+3*i,9*sin(t*.6),3*i);q.le=-5}else if(o.k==='inu'||o.k==='yuzu'){R('legFL',34);R('legFR',34);R('legBL',-52);R('legBR',-52);q.mr=-34;q.mz=.9;R('head',30+3*i,10*sin(t*.6));R('tail',0,14*i)}else if(h==='yotsu'){q.mz=-.6;R('head',4+4*i,10*sin(t*.6))}else{q.mz=-.8;R('head',4*i,9*sin(t*.6),3*i);R('wingL',0,-8-5*i);R('wingR',0,8+5*i)}q.uz=.25*i;q.k=12}
 return q};
/* 持っている物の置き場所。q＝Hito（x,y,z,yaw,u,ko）h＝物の高さ（粒）ue＝1 で頭の上。返す＝[x,y,z]（m） */
const te=(q,h=8,ue=0)=>{const b=TE[q.k]||TE.mimi,[X,Y,Z]=b[ue?'u':'m'],o=q.ko,y=Y+(b.kage?-h:0)+(o.mz||0)+(o.uz||0),z=ue||o.kind!=='hito'?Z:Z+(o.fuka||4)-1,c=cos(q.yaw),s=sin(q.yaw);return[q.x+(X*c+z*s)*q.u,(q.y||0)+y*q.u,q.z+(z*c-X*s)*q.u]};
/* 運んで積む、一人ぶんの仕事。A の山から B の山へ n 個、終わるとひとはねして、こんどは B から A へ。つなぎ目なし。
   KB＝{Hito,Mono,BIT}  o＝{k,A:[x,z],B:[x,z]（粒）,n,mono:部品の名 か [名…],h:物の高さ,w:物の幅,v:速さ（粒/秒）,t0:ずらす秒,o:[x,z]（置く場所。m）,dx:物の原点のずれ（既定 -.5）}  返す＝[こびっと, 物…] */
const hakobi=(KB,o)=>{const u=KB.BIT,{k,A,B,n=3,h=8,w=8,v=20,dx=-.5,t0=0}=o,fly=!!(TE[k]||{}).kage,dir=Math.sign(B[0]-A[0])||1,r=fly?0:w/2+6,na=a=>fly?'kakeru':a,Pa=[A[0]+dir*r,A[1]],Pb=[B[0]-dir*r,B[1]],W=Math.hypot(Pb[0]-Pa[0],Pb[1]-Pa[1])/v+.25,C=.95+W+.95+W,Y=1.35,O=o.o||[0,0],m=([x,z])=>[x*u+O[0],z*u+O[1]],D=[{t:0,p:m(Pa),yaw:-dir*Y,a:na((n-1)*h>9?'tsumu':'hirou')}],TT=n*C+1.5,L=TT*2;
 for(let g=0;g<2;g++)for(let i=0;i<n;i++){const t=g*TT+i*C,P=g?Pb:Pa,Q=g?Pa:Pb,d=g?-dir:dir;
  if(t)D.push({t,a:na((n-1-i)*h>9?'tsumu':'hirou'),yaw:-d*Y});D.push({t:t+.95,to:m(Q),v:v*u,a:na('motsuaruku'),ato:na('motsu'),yaw:d*Y},{t:t+.95+W,a:na(i*h>9?'tsumu':'oku'),yaw:d*Y});
  if(i<n-1)D.push({t:t+1.9+W,to:m(P),v:v*u,a:na('aruku'),ato:na('tatsu'),yaw:-d*Y});else D.push({t:t+1.9+W,a:na('tobu'),yaw:0},{t:t+3+W,a:na('tefuri'),yaw:0})}
 D.at(-1).ma=L-D.at(-1).t;const q=new KB.Hito(k,u,D),M=[];q.ko.fuka=(o.d||w)/2;
 for(let j=0;j<n;j++)M.push(new KB.Mono(Array.isArray(o.mono)?o.mono[j%o.mono.length]:o.mono,0,t=>{t=(t+t0)%L;const g=t>=TT?1:0,s=t-g*TT,i=Math.min(n-1,s/C|0),c=s-i*C,mo=g?B:A,sa=g?A:B,nn=n-1-j;/* 上から順に取り、下から順に積む */const slot=(P,e)=>[P[0]*u+O[0],e*h*u,P[1]*u+O[1]];
  const ban=g?j:nn,ko=ban;/* 何番目に運ぶか */const src=slot(mo,n-1-ko),dst=slot(sa,ko);let p;if(i<ko||s<ko*C)p=src;else if(i>ko||c>.95+W+.6)p=dst;else{const e=te(q,h),f=c<.7?ss((c-.25)/.45):c>.95+W?1-ss((c-.95-W)/.55):1,b=c<.7?src:dst;p=[0,1,2].map(z=>b[z]+(e[z]-b[z])*f)}
  return[p[0]+dx*u,p[1],p[2]+dx*u,0,0,0,u]}));
 const st=q.step.bind(q);q.step=(t,dt)=>{t+=t0;if(fly){/* 飛ぶ子は、山の真上から下ろす */const s=t%L%TT,i=min(n-1,s/C|0),c=s-i*C,T=(n+.6)*h+3,a=(n-i)*h,b=(i+1)*h;q.y=u*(c<.35?a:c<.95+W?a+(T-a)*ss((c-.35)/.6)+(b-T)*ss((c-.6-W)/.35):b+((i<n-1?(n-1-i)*h:n*h)-b)*ss((c-1.4-W)/.5))}return st(t,dt)};
 return[q,...M]};
return{NA,TE,sugata,te,hakobi}})();globalThis.UGOKI=UGOKI;
class Ko{constructor(k){const d=RT.nk[k];this.k=k;this.kind=d.kind;this.s=1;this.hy=d.hy;let pv;if(d.kind==='hito'){const L=this.leg=d.L,h=d.hy;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]}}
   else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
   else if(d.fly){const y=k==='hachi'?9:8;pv={legL:[-1.5,2,0],legR:[1.5,2,0],wingL:[-3.5,y,-1],wingR:[4.5,y,-1],body:[0,1,0],head:[0,d.hy,1]}}
   else pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]};
   if(d.pv)Object.assign(pv,d.pv);
   this.P=Object.entries(pv).map(([n,p])=>({n,p,ashi:n.startsWith('leg'),r:[0,0,0],w:[0,0,0],x:p[0]-.5}));this.Q=Object.fromEntries(this.P.map(p=>[p.n,p]));this.mz=this.mr=this.uz=this.le=this.kt=0}
 r(n,x=0,y=0,z=0){const p=this.Q[n];if(p)p.w=[x*D2,z*D2,-y*D2]}
 pose(dt,a,t,ph,look){const h=this.kind,{sin,cos,abs,max,min,PI}=Math;for(const p of this.P)p.w=[0,0,0];let mz=0,mr=0,uz=0,le=0,kt=0,k=16;const b2=sin(t*PI);this.act=a;
  if(UGOKI.NA[a])({mz,mr,uz,le,kt,k}=UGOKI.sugata(this,a,t,ph));
  else if(a==='kakeru'){k=70;const[h0,h1,hv]=RT.nk[this.k].hane||(this.k==='hachi'?[24,26,95]:[12,44,13]),f=sin(t*hv);this.r('wingL',0,-h0-h1*f);this.r('wingR',0,h0+h1*f);le=12;uz=.5*sin(t*3);this.r('legL',26);this.r('legR',26);this.r('head',-6,6*sin(t*1.1))}
  else if(a==='kagu'){k=16;const p=ph*TAU,A=sin(p);for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-26*sin(p+q*TAU));this.r('head',34+5*sin(t*9),8*sin(t*1.7));this.r('tail',0,34*sin(t*11));void A}
  else if(a==='aruku'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-34*A);this.r('legR',34*A);this.r('armL',26*A);this.r('armR',-26*A);uz=.6*B;this.r('head',0,-4*A,3*A);le=4}
    else if(h==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-32*sin(p+q*TAU));uz=.7*B;this.r('head',3*sin(p*2),0,2.5*A);this.r('tail',0,14*A,18*A)}
    else{const j=max(0,A);mz=3.6*j;this.r('wingL',0,-42*j);this.r('wingR',0,42*j);this.r('head',-6*j);this.r('legL',30*j);this.r('legR',30*j)}}
  else if(a==='hiku'){k=22;const b=sin(t*TAU*1.5);this.r('armR',-58+13*b,-10);this.r('armL',-72,-26);this.r('head',7+2*b,-12,5*sin(t*TAU*.75));this.r('legR',-10*max(0,b));uz=.35*abs(b);le=2}
  else if(a==='yumi'){k=14;const b=sin(t*TAU*.42);this.r('armR',-66,-6+20*b);this.r('armL',-118,-12);this.r('head',9,8*b,6*sin(t*TAU*.21));uz=.25*b2;le=3+b}
  else if(a==='tatsu'){uz=.2*b2;this.r('armL',2);this.r('head',0,2.4*b2);this.r('tail',0,20*b2);this.r('wingL',0,-3*b2);this.r('wingR',0,3*b2)}
  else if(a==='tefuri'){const b=sin(t*TAU*1.9);this.r('armR',0,-(150+20*b));this.r('head',0,7);this.r('tail',0,28*b);if(h!=='hito'){this.r('legFR',-70-18*b);this.r('head',-6,8*b)}this.r('wingL',0,-60-30*b);this.r('wingR',0,60+30*b)}
  else if(a==='suwaru'||a==='yomu'){if(h==='hito'){this.r('legL',-88+8*b2);this.r('legR',-88-8*b2);mz=-(this.leg-1.2);this.r('head',0,3*b2);this.r('armL',-24);this.r('armR',-24);if(a==='yomu'){this.r('armL',-66,8);this.r('armR',-66,-8);this.r('head',14+3*b2,0,4*sin(t*1.3))}}else if(h==='yotsu'){const[q,s]=[80,-1.9];this.r('legFL',-q);this.r('legFR',-q);this.r('legBL',q);this.r('legBR',q);mz=s;this.r('head',6+2*b2);this.r('tail',0,0,60)}else mz=-.8}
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
  else if(a==='neru'){k=8;const b=sin(t*1.5);if(h==='hito'){this.r('legL',-86);this.r('legR',-86);mz=-(this.leg-1.2);this.r('armL',-20);this.r('armR',-20);this.r('head',22+6*b,7);le=3+1.4*b}else if(h==='yotsu'){const[q,s]=[84,-1.9];for(const n of['legFL','legFR'])this.r(n,-q);for(const n of['legBL','legBR'])this.r(n,q);mz=s;this.r('head',26+3*b,0,30);this.r('tail',0,0,70)}else{mz=-.8;this.r('head',30+4*b,0,40)}uz=.3*b}
  else if(a==='ashibura'){k=20;this.r('legL',-20+26*sin(t*3.4));this.r('legR',-20-26*sin(t*3.4));mz=-(this.leg-.6);this.r('armL',12,10);this.r('armR',12,-10);this.r('head',0,5*sin(t*1.7))}
  else if(a==='haneru'){k=30;this.r('armL',0,140);this.r('armR',0,-140);this.r('legL',-46);this.r('legR',34);for(const n of['legFL','legFR'])this.r(n,-62);for(const n of['legBL','legBR'])this.r(n,62);this.r('wingL',0,-80);this.r('wingR',0,80);this.r('tail',-30);this.r('head',-8)}
  else if(a==='aizu'){k=26;const u=sin(t*6.2);this.r('armR',0,-(128+34*u));this.r('armL',-122,-16);this.r('head',0,5*u);uz=.4*abs(u)}
  else if(a==='tenohira'){k=14;this.r('armR',0,-(94+1.5*b2));this.r('armL',-6,6);this.r('head',0,12,3*b2);uz=.12*b2}
  else if(a==='bonyari'){k=8;this.r('armL',-150,-12);this.r('head',-16,9);uz=.2*b2}
  else if(a==='nozoku'){k=12;kt=-13-2*b2;le=8;this.r('head',2,-10-6*b2,12*b2);this.r('armR',-60,-20);this.r('armL',-20,14);this.r('tail',0,20*b2)}
  else if(a==='korobu'){k=60;const u=clamp(t/2.5,0,1);mr=kf(u,[0,0],[.12,10],[.26,82],[.32,76],[.38,84],[.62,84],[.78,40],[.92,-5],[1,0]);mz=kf(u,[0,0],[.12,1.4],[.2,2.4],[.26,.2],[.32,.9],[.38,0],[1,0]);const q=kf(u,[0,0],[.12,-60],[.26,-172],[.62,-165],[.82,-60],[1,0]),hd=kf(u,[0,0],[.2,-16],[.38,-8],[.5,-46],[.62,-44],[.82,-10],[1,0]),l=kf(u,[0,0],[.12,34],[.26,14],[.38,0],[.5,-18],[1,0]);if(h==='yotsu')mr*=.4;mz+=(h==='hito'?3:0)*sin(clamp(mr,0,90)*D2);for(const n of['armL','armR','wingL','wingR'])this.r(n,q);this.r('legL',l);this.r('legR',-l*.6);this.r('head',hd)}
  if(this.ude&&(a==='tatsu'||a==='tobu'||a==='aruku'))this.r('armR',this.ude[0]+3*b2,this.ude[1]);
  /* 犬のおすわり：前足を立てて、腰を落とす */
  if(h==='yotsu'&&(this.k==='kaeru'||this.k==='kame')&&a==='tefuri')this.r('legFR',-58-26*sin(t*TAU*1.9)),this.r('head',-6,0,5*sin(t*TAU*.9));
  else if(h==='yotsu'&&a==='suwaru'){for(const n of['legFL','legFR'])this.r(n,34);for(const n of['legBL','legBR'])this.r(n,-52);mr=-34;mz=.9;this.r('head',30+2*b2,0,3*b2);this.r('tail',0,16*sin(t*5),0)}
  else if(h==='yotsu'&&a==='tefuri'){for(const n of['legBL','legBR'])this.r(n,-52);this.r('legFL',34);this.r('legFR',-46-24*sin(t*TAU*1.9));mr=-34;mz=.9;this.r('head',26,0,6*sin(t*TAU*.9));this.r('tail',0,24*sin(t*9),0)}
  if(this.Q.head)this.Q.head.w[1]+=clamp(look||0,-1.1,1.1);const f=1-Math.exp(-dt*k);for(const p of this.P)for(let i=0;i<3;i++)p.r[i]+=(p.w[i]-p.r[i])*(i===1?min(1,f*.6+.02):f);this.mz+=(mz-this.mz)*f;this.uz+=(uz-this.uz)*f;this.mr+=(mr*D2-this.mr)*f;this.le+=(le*D2-this.le)*f;this.kt+=(kt*D2-this.kt)*f}
 katati(x,z,yaw,u,y=0){const o=[],mid=kake(gyo(x,y,z,0,yaw,0,u*this.s),gyo(0,this.mz,0,this.mr)),up=kake(mid,gyo(0,this.uz,0,this.le,0,this.kt));const M=this.mochi&&{mid,up};for(const p of this.P){if(p.s===0)continue;const[a,b,c]=p.p,j=kake(p.ashi?mid:up,gyo(p.x,p.y??b,p.z??c,p.r[0],p.r[1],p.r[2],p.s??1));if(M)M[p.n]=j;o.push(['n_'+this.k+'_'+p.n,kake(j,[1,0,0,-a,0,1,0,-b,0,0,1,-c])])}if(M)for(const[t,k,m,q]of this.mochi)M[t]&&o.push([k,kake(M[t],m),q]);return o}}

const base=new URL('.',import.meta.url),buhinP=document.querySelector('#tobira .e')&&fetch(new URL('buhin.bin?v=1',base));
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
 akari:{moto:'tane',kami:()=>'8a5a34',fuku:'c4643f'},
 gt:{moto:'tsugi',kami:()=>'4a2c1d',fuku:'2a4a78'},
 vc:{moto:'shizuku',kami:()=>'4a2c1d',fuku:'c8553d'}};
for(const k in HITO){const h=HITO[k],m='n_'+h.moto+'_',top=J.idx[m+'body'][6]-1;RT.nk[k]=J.nk[h.moto];
 const kc=J.pal.at?null:null,cnt={};{const[s,n]=J.idx[m+'head'];for(let j=s;j<s+n;j++){const c=J.pal[B[j*6+5]];if(!HADA.has(c)&&c!=ME)cnt[c]=(cnt[c]||0)+1}}const kami=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
 yomu('n_'+k+'_head',m+'head',(c,x,y)=>(h.musubi&&y>10)||c=='c0543c'||c=='f6f0ea'?null:c==kami?h.kami(y):c==ME?(h.me?h.me[y==4?0:1]:c):HADA.has(c)?c:ERI,false,h.musubi&&h.kami(10));
 yomu('n_'+k+'_body',m+'body',(c,x,y)=>HADA.has(c)?c:y>=top-(top>4?1:0)?ERI:h.fuku);
 const ude=(c,x,y)=>HADA.has(c)?c:(y==1||(k=='aoi'&&y>=5))?ERI:h.fuku;yomu('n_'+k+'_armR',m+'armR',ude);yomu('n_'+k+'_armL',m+'armR',ude,true);
 for(const s of['legL','legR'])yomu('n_'+k+'_'+s,m+s,(c,x,y)=>k=='aoi'?'26282a':y<1?'2a2522':'4a4640')}
/* なかまと、受けとり方を連れてくる生き物。形も色もそのまま */
for(const k of['nae','toki']){RT.nk[k]=J.nk[k];for(const n in J.idx)if(n.startsWith('n_'+k+'_'))yomu(n,n,c=>c);await 0}
/* 足した種類：粒を並べ、見える面だけを、ほかと同じ陰と色むらで張る */
const tsubu=(out,f)=>kata(out,()=>{const t=new Tsubu;f(t);/*hayaku*/const Z=new Set;for(const s of t.m.keys()){const[a,b,c]=s.split(',');Z.add(((+a+512)*1024+ +b+512)*1024+ +c+512)}const oc=q=>Z.has(((q[0]+512)*1024+q[1]+512)*1024+q[2]+512);for(const[s,co]of t.m){const p=s.split(',').map(Number),c=hex(co),w=.97+(((p[0]*7+p[1]*13+p[2]*5)%7+7)%7)*.01;for(const[ax,sg]of FC){const m=[...p];m[ax]+=sg;if(oc(m))continue;const u=(ax+1)%3,v=(ax+2)%3,q=V.length/9,a4=[],n=[0,0,0];n[ax]=sg;for(let e=0;e<4;e++){const du=e==1||e==2?1:-1,dv=e>1?1:-1,x=[...m],y=[...m],z=[...m],r=[...p];x[u]+=du;y[v]+=dv;z[u]+=du;z[v]+=dv;const A=oc(x),C=oc(y),a=A&&C?0:3-A-C-oc(z),g=AO[a]*w;a4.push(a);if(sg>0)r[ax]++;if(du>0)r[u]++;if(dv>0)r[v]++;V.push(...r,...n,c[0]*g,c[1]*g,c[2]*g)}I.push(...(a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3]).map(e=>q+e))}}});
let yt=performance.now();for(const k in SHU){const d=SHU[k],K=d.kata;if(d.moto){const m='n_'+d.moto+'_',top=J.idx[m+'body'][6]-1,i=d.iro,cnt={};RT.nk[k]=J.nk[d.moto];const[s,n]=J.idx[m+'head'];for(let j=s;j<s+n;j++){const c=J.pal[B[j*6+5]];if(!HADA.has(c)&&c!=ME)cnt[c]=(cnt[c]||0)+1}const kami=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
  const kami2=i.keshi?'5a3c24':kami,ue={head:(c,x,y)=>c=='c0543c'||c=='f6f0ea'||i.keshi&&(c=='d2ba90'||c=='eababa'||c=='f0b42a')?null:c==kami2?(i.kami?i.kami(y):'4a3a2e'):c==ME||HADA.has(c)?c:y<2?i.eri:'c77a62',body:(c,x,y)=>HADA.has(c)?c:y>=top-(top>4?1:0)?i.eri:i.fuku,arm:(c,x,y)=>HADA.has(c)?c:y==1?i.eri:i.fuku,leg:(c,x,y)=>i.ashi(y)};
  for(const[n,g,u,fl]of[['head','head',ue.head],['body','body',ue.body],['armR','armR',ue.arm],['armL','armR',ue.arm,true],['legL','legL',ue.leg],['legR','legR',ue.leg]])kata('n_'+k+'_'+n,()=>{yomu('_',m+g,u,fl);if(K[n])tsubu('_',K[n])})}
 else{RT.nk[k]=d.nk;for(const n of(d.nk.kind==='yotsu'?['legFL','legFR','legBL','legBR','body','head','tail']:d.nk.kind==='hito'?['legL','legR','armL','armR','body','head']:['legL','legR','wingL','wingR','body','head']))tsubu('n_'+k+'_'+n,K[n]||(()=>{}))}if(performance.now()-yt>40){await new Promise(f=>setTimeout(f));yt=performance.now()}}
for(const n in MONO)tsubu(n,MONO[n]);
kata('ha',()=>{const nx=64,nz=8,q=V.length/9,S=2*nz+1,c=hex('b9835f');for(let i=0;i<=nx;i++)for(let j=-nz;j<=nz;j++){const u=i/nx,v=j/nz,a=Math.abs(v),e=u<.1?0:(u-.1)/.9,h=e<=0?0:Math.pow(Math.sin(Math.PI*Math.pow(e,.68)),.85)*.2,w=(h*(1+.09*((e*15)%1)*(e<.97?1:0)))+.007,f=(e*8-a*1.7+20)%1,m=j===0||e<=0?.62:f<.2&&a<.94?.76:1,s=m*(.93+.12*Math.sin(u*11+v*4)+(a>.85?-.1:0));V.push(u-.5,.07*v*v*(h>0?1:0)-.22*(u-.5)**2+.03*Math.sin(u*7)*v,v*w,-(u-.5)*.4,1,-v*.4,c[0]*s,c[1]*s,c[2]*s)}for(let i=0;i<nx;i++)for(let j=0;j<S-1;j++){const a=q+i*S+j;I.push(a,a+1,a+S,a+1,a+S+1,a+S)}});
hako('kanban',[[-.5,-.02,-.035,1,.2,.07,'b98550'],[-.46,.02,.035,.92,.12,.006,'f3ead6'],[-.36,.07,.041,.5,.022,.006,'b23a2c'],[.1,.05,.041,.03,.062,.006,'b23a2c'],[.13,.062,.041,.03,.038,.006,'b23a2c'],[.16,.073,.041,.03,.016,.006,'b23a2c'],[-.33,-.3,-.02,.045,.3,.045,'8a5f38'],[.28,-.3,-.02,.045,.3,.045,'8a5f38']]);
/* 題字のブロック：面を一段もりあげて、縁に光が当たる */
const JI={H:['10001','10001','10001','11111','10001','10001','10001'],e:['01110','10001','11111','10000','01110'],l:['10','10','10','10','10','10','01'],o:['01110','10001','10001','10001','01110'],w:['10001','10001','10101','10101','01010'],r:['10110','11001','10000','10000','10000'],d:['00001','00001','01101','10011','10001','10001','01111'],'!':['1','1','1','1','1','','1']},JW={},JB={};
for(const ch in JI){const g=JI[ch],H=g.length;JB[ch]=[];JW[ch]=Math.max(...g.map(a=>a.length));g.forEach((a,r)=>[...a].forEach((v,i)=>{if(v==='1')JB[ch].push([i,H-1-r,(i*7+r*13+ch.charCodeAt(0)*3+i*r)%11%4])}))}
/* 共通部品の束（buhin.bin）：題字の積み木・きのこ・草・落ち葉。1 粒＝1 bit の物差しは、こびっとと同じ */
if(buhinP){let b=await(await buhinP).arrayBuffer();{const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 const hn=new DataView(b).getUint32(0,true),J2=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hn))),A=new Uint8Array(b,4+hn),n=J2.n,C2=J2.pal.map(hex);
 /*ji_iro*/const JC=(window.__JI||{c:'fbf8f1',ue:1.02,yo:.13,ji:1.3}),jc=hex(JC.c),lum=c=>c[0]*.3+c[1]*.6+c[2]*.1,midori=c=>c[1]>c[0]*1.08&&c[1]>c[2]*1.2;
 for(const m in J2.idx)kata(m,()=>{const[s,c,ox,oy,oz,g]=J2.idx[m],moji=m[0]!=='k',ji=moji?JC.ji:1;for(let j=s;j<s+c;j++){const D=A[j],hk=D&8,ax=(D&7)>>1,sg=D&1?-1:1,p=[A[3*n+j]+ox,A[n+j]+oy,A[2*n+j]+oz],ao=A[4*n+j],co=(c0=>{if(!moji||hk)return c0;const gr=midori(c0),L=lum(c0);if(gr&&JI[m.slice(3)]&&p[1]>=JI[m.slice(3)].length*8)return c0;/* 上に生えた芽は緑のまま */if(gr&&ax===1&&sg>0&&((p[0]>>3)*5+(p[1]>>3)*3)%4===0)return c0;if(!gr&&L<.12)return c0;const r=(gr?.92:Math.min(1.06,Math.max(.72,(L/.72)**.8)))*(ax===1&&sg>0?JC.ue:ax===0?JC.yo:1);return jc.map(v=>v*r)})(C2[A[5*n+j]]),u=(ax+1)%3,v=(ax+2)%3,q=V.length/9,nx=ax===0?sg:0,ny=ax===1?sg:0,nz=ax===2?sg:0,f=hk?2.6:ji*(.965+((p[0]*7+p[1]*13+p[2]*5)%7+7)%7*.01),a4=[];
  for(let e=0;e<4;e++){const r=[p[0],p[1],p[2]],a=ao>>(e*2)&3,k=(moji?/*kage_*/AO[a]**1.9:AO[a])*f;a4.push(a);if(sg>0)r[ax]++;if(e===1||e===2)r[u]++;if(e>1)r[v]++;V.push(r[0]*g,r[1]*g,r[2]*g,nx,ny,nz,co[0]*k,co[1]*k,co[2]*k)}
  I.push(...(a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3]).map(e=>q+e))}})}
/* 字は明るく。足もとの灯りは、その文字を八つの 0 と 1 で表す（ASCII） */
const terasu=(n,k)=>{const[s,c]=G[n],m=new Set(I.slice(s,s+c));for(const q of m)for(let i=6;i<9;i++)V[q*9+i]*=k};
JW[' ']=4;for(const ch of[...Object.keys(JI),' ']){const w=JW[ch],p=Math.min(.60,Math.max(.21,w/8)),L=[],M=[],x0=w/2-p*4,c=ch.charCodeAt(0);L.push([x0-.06,0,.98,p*8+.12,.13,.54,'6b5742']);for(let i=0;i<8;i++){const on=c>>(7-i)&1;(on?M:L).push([x0+p*i+p*.2,.13,1.10,p*.6,on?.24:.10,.34,on?'ffa53c':'2c2722'])}hako('tr_'+ch,L);hako('tm_'+ch,M);if(M.length)terasu('tm_'+ch,2.6)}
hako('ita',[[-15.6,0,-1.3,31.2,.5,2.6,'9a7448'],[-15.6,.5,-1.22,31.2,.12,.76,'b98e5c'],[-15.6,.5,-.40,31.2,.12,.78,'ae8453'],[-15.6,.5,.44,31.2,.12,.78,'b98e5c']]);
/* 宣言の碑の積み石と、磨くはけ。粒はみんなと同じ */
tsubu('tsumiki',t=>t.b(-4,0,-4,8,8,8,(x,y,z)=>(x===-4||x===3)&&(y===0||y===7)&&(z===-4||z===3)?undefined:['e9d8b3','e2cfa6','eddcba','dcc89e'][(((x+31)*73856093^(y+31)*19349663^(z+31)*83492791)>>>0)%97%4]));
tsubu('hake',t=>t.b(0,-7,0,1,6,1,'9a6a3e').b(-2,-1,-1,5,2,3,'b98550').b(-2,1,-1,5,2,3,'3a2f26'));
/* ── 描く */
const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
if(!gl)await new Promise(()=>{});
let kire=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();kire=true});
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x},P=gl.createProgram();
/* 光：景色の朝日（あたたかい）と、空の照り返し（青い）。影は太陽から見た深さの紙で受ける。m＝置く場所 S＝太陽から見た行列 */
gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform vec4 m[3],S[3];uniform vec4 cam,s,yu;uniform vec2 pi;uniform float k;out vec3 vc,vn,vw,va;
void main(){vec4 p=vec4(a,1.);vec3 w=k>1.5?vec3(mix(yu.x,yu.y,a.x),0.,mix(yu.z,yu.w,a.y)):vec3(dot(m[0],p),dot(m[1],p),dot(m[2],p));
vn=k>1.5?vec3(0.,1.,0.):vec3(dot(m[0].xyz,n),dot(m[1].xyz,n),dot(m[2].xyz,n));vc=c;vw=w;va=a;
if(k==1.){vec4 q=vec4(w,1.);gl_Position=vec4(dot(S[0],q),dot(S[1],q),dot(S[2],q),1.);return;}
float D=s.w-w.z,Y=w.y-cam.w,y2=Y*pi.x+D*pi.y,Z=D*pi.x-Y*pi.y;/* cam＝中心x,地平y,焦点,目の高さ　pi＝見おろす角度 */vec2 e=vec2(cam.x+cam.z*(w.x-s.z)/Z,cam.y-cam.z*y2/Z);gl_Position=vec4((e.x/s.x*2.-1.)*Z,(1.-e.y/s.y*2.)*Z,(Z*1.003-.1),Z);}`));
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
const U=Object.fromEntries(['m','S','pi','cam','s','L','k','al','yu','ex','hh','fuka','T'].map(q=>[q,gl.getUniformLocation(P,q)]));gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const HI=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]},SUN=HI(1.5,1,1.19);
class Hito{constructor(k,u,dan,o={}){Object.assign(this,o);this.k=k;this.u=u;this.dan=dan;this.i=0;this.ko=new Ko(k);[this.x,this.z]=dan[0].p;this.y=o.y||0;this.yaw=dan[0].yaw||0;this.ph=Math.random();if(k=='akari')this.ko.ude=[-112,0];else if(this.hata)this.ko.ude=[-66,0];this.tt=0;this.owari=dan.at(-1).t+(dan.at(-1).ma||6)}
 step(t,dt){this.tt=t;const d=this.dan;t%=this.owari;if(t<this.mt){this.i=0}this.mt=t;while(this.i<d.length-1&&t>=d[this.i+1].t)this.i++;const a=d[this.i];let act=a.a||'tatsu',want=a.yaw??this.yaw;
  if(a.to){const v=a.v||.35,dx=a.to[0]-this.x,dz=a.to[1]-this.z,l=Math.hypot(dx,dz);if(l>v*dt*1.5){this.x+=dx/l*v*dt;this.z+=dz/l*v*dt;want=Math.atan2(dx,dz);this.ph+=v*dt/(this.u*(RT.nk[this.k].L||3)*2.5*(this.ko.kind==='hito'?1:1.5))}else act=a.ato||'tatsu'}
  let tt=t-a.t;if(this.tefu){const y=(performance.now()-this.tefu)/1000;if(y<2.7){act='tefuri';want=0;tt=y}else this.tefu=0}if(this.yobu){const y=(performance.now()-this.yobu)/1000;if(y>=0&&y<1.5){act=y<.95?'tobu':'tefuri';want=0;tt=y}else if(y>=1.5)this.yobu=0}let dy=want-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*8);this.ko.pose(dt,act,tt,this.ph,a.look||0)}
 katati(){const l=this.ko.katati(this.x,this.z,this.yaw,this.u,this.y),f=n=>l.find(p=>p[0]=='n_'+this.k+'_'+n)?.[1];if(this.k=='aoi')l.push(['suso',f('body')]);if(this.k=='megane')l.push(['megane',f('head')]);if(this.k=='mimi')l.push(['phone',f('head')]);
  if(this.k=='gt')l.push(['onigiri',f('head')],['gita',kake(f('body'),gyo(0,0,0,0,0,.2))]);if(this.k=='vc')l.push(['onigiri',f('head')],['sero',kake(f('body'),gyo(-.4,1,0,-.1,0,-.09))],['yumi',kake(f('body'),gyo(5*Math.sin(this.tt*TAU*.42)-1,4.2,8.9,0,.1,.12))]);
  if(this.hon)l.push(['hon',kake(f('body'),gyo(0,5.4,6.2,-.5,0,0))]);
  if(this.hata||this.tsue){const m=f('armR'),h=J.idx.n_toki_armR,X=h[2]+h[5]/2,Y=h[3]+.4,Z=h[4]+h[7]/2,p=[0,1,2].map(r=>m[r*4]*X+m[r*4+1]*Y+m[r*4+2]*Z+m[r*4+3]);l.push([this.tsue?'tsue':'hata',gyo(p[0],p[1],p[2],0,this.yaw*.4,-.05,this.u)])}
  if(this.k=='akari'&&!this.te0&&!UGOKI.NA[this.ko.act]){const m=f('armR'),h=J.idx.n_tane_armR,X=h[2]+h[5]/2,Y=h[3]+.2,Z=h[4]+h[7]/2,p=[0,1,2].map(r=>m[r*4]*X+m[r*4+1]*Y+m[r*4+2]*Z+m[r*4+3]);l.push(['lantern',gyo(p[0],p[1],p[2],0,this.yaw,0,this.u)])}
  return l}}
class Mono{constructor(n,u,f){this.n=n;this.u=u;this.f=f}step(t){this.t=t}katati(){return[[this.n,gyo(...this.f(this.t||0))]]}}
const DAI=[];
/* 台：置く場所・大きさ・カメラ・出る者 */
function dai(oya,css,fit){const c=document.createElement('canvas');c.className='kb';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;pointer-events:none;'+css;oya.append(c);const d={c,x:c.getContext('2d'),fit,on:false,t:0};d.nao=()=>{d.w=c.clientWidth;d.h=c.clientHeight;const r=Math.min(2,devicePixelRatio||1);c.width=Math.round(d.w*r);c.height=Math.round(d.h*r);d.r=r;Object.assign(d,fit(d.w,d.h));for(let i=0;i<40;i++)for(const q of d.L)q.step(i*.05,.05);d.t=2;kaku(d)};
 new IntersectionObserver(e=>{d.on=e[e.length-1].isIntersecting},{rootMargin:'60px'}).observe(c);new ResizeObserver(()=>{if(c.clientWidth!==d.w||c.clientHeight!==d.h)d.nao()}).observe(c);d.nao();DAI.push(d);return d}
function kaku(d){if(kire)return;const W=d.c.width,H=d.c.height;if(!W||!H)return;if(cv.width<W)cv.width=W;if(cv.height<H)cv.height=H;
 const N0=d.sun||SUN,l=d.L.flatMap(q=>q.katati()),mi=d.mi??1,al=d.al??.5,A=HI(N0[0]*mi,N0[1],N0[2]*mi),X=HI(A[2],0,-A[0]),Y=[A[1]*X[2]-A[2]*X[1],A[2]*X[0]-A[0]*X[2],A[0]*X[1]-A[1]*X[0]],dot=(a,p)=>a[0]*p[0]+a[1]*p[1]+a[2]*p[2];
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const[,m,z]of l){if(z)continue;const p=[m[3],m[7],m[11]],a=dot(X,p),b=dot(Y,p);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
 const hh=Math.max(a1-a0,b1-b0)/2+.36+(d.hiro||0),ca=(a0+a1)/2,cb=(b0+b1)/2,F=12,g3=(v,c,e)=>[v[0]/e,v[1]/e,v[2]/e,-c/e];
 gl.uniform4fv(U.S,[...g3(X,ca,hh),...g3(Y,cb,hh),...g3(A.map(v=>-v),0,F)]);gl.uniform1f(U.hh,hh*2);gl.uniform1f(U.fuka,F*2);gl.uniform4f(U.cam,...d.cam);gl.uniform2f(U.pi,...(d.pi||[1,0]));gl.uniform4f(U.s,d.w,d.h,d.mx||0,d.Z);gl.uniform3f(U.L,...N0);gl.uniform1f(U.al,al);gl.uniform1f(U.ex,d.ex??1);
 const all=y=>{for(const[n,m,z]of l){const g=G[n];if(!g||y&&z)continue;gl.bindVertexArray(g[2]||null);gl.uniform4fv(U.m,m);gl.drawElements(gl.TRIANGLES,g[1],gl.UNSIGNED_INT,g[0]*4)}gl.bindVertexArray(null)};
 gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,KG,KG);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.k,1);all(1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,ta);
 gl.viewport(0,0,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(al){const e=.55*mi;gl.uniform1f(U.k,2);const hr=d.hiro||0;gl.uniform4f(U.yu,x0-e-.25-hr*1.3,x1+.25+hr*.4,z0-e-.25-hr*1.1,z1+.25+hr*.4);gl.enable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const g=G.yuka;gl.drawElements(gl.TRIANGLES,g[1],gl.UNSIGNED_INT,g[0]*4);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)}
 gl.uniform1f(U.k,0);all();d.x.clearRect(0,0,W,H);d.x.drawImage(cv,0,cv.height-H,W,H,0,0,W,H);if(d.ato)d.ato(d)}
const $=s=>document.querySelector(s);
const u=.0135;
/* わちゃわちゃ：二人が葉を運び、途中でひとりが転ぶ。みんなが駆けつけ、持ち上げて万歳、葉のまわりで踊り、また戻す。
   cx,cz＝まん中 w＝半幅 u＝大きさ hata＝運ぶ二人 mawari＝まわりの者 [名, 立つ所x, z] */
function wacha({cx,cz,w,u,te=24.4,hata=['megane','mimi'],mawari=[],ha=1,d=u*26}){
 const g=u*26.5,V=u*24,x0=cx-w,xm=cx-w*.05,x1=cx+w*.8,Ts=.4,Ta=Ts+(xm-x0)/V,Tb=Ta+4.3,Tc=Tb+(x1-xm)/V,Td=Tc+2.4,Te=Td+3.6,T=Te+(x1-x0)/(V*1.5)+.6;
 const ryo=q=>new Hito(hata[q],u,[{t:0,p:[x0-q*g,cz],yaw:1.4,a:'mochiage'},{t:Ts,to:[xm-q*g,cz],v:V,a:'hakobu',ato:'mochiage'},q?{t:Ta,a:'korobu',yaw:1.2}:{t:Ta,a:'tobu',yaw:-1.1},{t:Ta+2.7,a:'mochiage',yaw:q?1.3:-1.3},{t:Tb,to:[x1-q*g,cz],v:V,a:'hakobu',ato:'mochiage'},{t:Tc,a:'mochiage',yaw:.2},{t:Td,a:'odoru',yaw:q?.5:-.5},{t:Te,to:[x0-q*g,cz],v:V*1.5,a:'hakobu',ato:'mochiage',ma:T-Te}]);
 const m=ryo(0),n=ryo(1),L=[m,n];
 if(ha)L.push(new Mono(ha===1?'ha':ha,0,t=>{t%=T;const a=t>Ta&&t<Ta+2.7?clamp((t-Ta)/.3,0,1)*clamp((Ta+2.7-t)/.35,0,1):t>Td&&t<Te?clamp((t-Td)/.4,0,1)*clamp((Te-t)/.4,0,1):0,b=t>Tc&&t<Td?Math.abs(Math.sin((t-Tc)*5.4))*u*4:0;return[(m.x+n.x)/2,u*(te-(te-1.8)*a)+b,(m.z+n.z)/2+a*u*13,.55*(1-a),a*.5,.04*Math.sin(t*9)*(1-a),u*38]}));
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

/* ── 場面 */
const SPq=matchMedia('(max-width:760px)'),g=(x,z)=>[x,-z];
const yo=document.querySelector('#tobira .e');
const kamera=(d,W,H)=>{const p=SPq.matches,c=p?[.98,.502,.508,.5]:[1.0625,.502,.515,1.6],k=Math.max(W/c[3],H),f=c[0]*k;d.cam=[(W-c[3]*k)/2+c[1]*c[3]*k,(H-k)/2+c[2]*k,f,1.6];d.mx=0;d.Z=Math.max(0,1.6*f/Math.max(90,H-26-(H-k)/2-c[2]*k)-3.72);return d};
const BIT=.303/24;let A={},MJ=null;
/* 参道に立つ、ブロックの Hello world!。こびっとの声から飛び出して積み上がり、こびっとたちがのぼって遊ぶ */
const nobi=t=>1-Math.pow(1-clamp(t,0,1),3);
class Moji{constructor(L,b,at,koe){this.L=L;this.b=b;this.at=at;this.koe=koe;this.t=0;this.hop=-9}
 step(t){this.t=still?99:(performance.now()-(MJ0||performance.now()))/1000}
 katati(){const o=[],t=this.t,b=this.b,n=this.L.length,h=(performance.now()-this.hop)/1000;
  this.L.forEach((q,i)=>{const T=t-.25-i*.085;if(T>1.35||t>9){const u=h-i*.055,y=u>0&&u<.42?Math.sin(u/.42*Math.PI)*b*1.9:0,p=this.at(q.x,q.y);const kk=this.kake;if(kk&&kk.i===i)for(const[x,j,c]of JB[q.c]){if(x===kk.x&&j===kk.y)continue;const v=this.at(q.x+x+.5,q.y+j+.5);o.push(['blk'+c,gyo(v[0],v[1]+y,v[2],0,v[3],0,b)])}else if(q.c!==' ')o.push(['ji_'+q.c,gyo(p[0],p[1]+y,p[2],0,p[3],0,b)]);{const g=clamp((T-1.35)/.3,.01,1),p2=this.at(q.x,q.y);o.push(['tr_'+q.c,gyo(p2[0],p2[1],p2[2],0,p2[3],0,b*(t>9?1:g))],['tm_'+q.c,gyo(p2[0],p2[1],p2[2],0,p2[3],0,b*(t>9?1:g))])}o.push(['nashi',gyo(p[0],p[1]+7*b,p[2])]);return}
   for(const[x,y,c]of JB[q.c]||[]){if(this.kake&&this.kake.i===i&&this.kake.x===x&&this.kake.y===y)continue;const s=((x*31+y*17+i*7)%10)/10,m=nobi((T-s*.35-y*.05)/.75);if(m<=0)continue;const p=this.at(q.x+x+.5,q.y+y+.5),k=this.koe,e=1-m,a=Math.sin(m*Math.PI)*b*(5+s*5);o.push(['blk'+c,gyo(k[0]+(p[0]-k[0])*m,k[1]+(p[1]-k[1])*m+a,k[2]+(p[2]-k[2])*m+a*.5*(s-.3),e*(3+s*5),p[3]+e*(4-s*6),0,b*(.35+.65*m))])}});return o}}
let MJ0=0;
/* 1 粒＝1 bit＝約 1.26cm。大人のこびっとは 24 粒＝約 30cm */
const d0=yo&&dai(yo,'left:0;top:0;width:100%;height:100%;z-index:1',(w,h)=>{const sp=SPq.matches;A={};const cam=kamera({al:.97,ex:1.05,mi:1,hiro:.5},w,h),[cx,hy,f]=cam.cam,/*sp_shita*/D1=f*1.6/(h*(sp?.845:.925)-hy),kk=sp?Math.min(1,D1/(f*BIT*8*28.8/(w*.93))):1,b=BIT*8*kk,u=BIT*kk,D=Math.max(f*b*(sp?28.8:57.5)/(w*(sp?.93:.83)),D1),zt=D-cam.Z,R=sp?1e4:D*2.7;
 /* 字の並び：PC は一列をゆるい弧に、スマホは棚をはさんで二段に。ブロックひとつが 8 粒＝1 byte */
 const L=[],retsu=(s,y)=>{let x=0;const l=[];for(const c of s){if(c===' '){l.push({c,x:x+.3,y});x+=5;continue}if(c==='!')x+=.6;l.push({c,x,y});x+=JW[c]+1}const W=x-1;for(const q of l){q.x-=W/2;L.push(q)}return W};
 const TN=8.55;if(sp){retsu('Hello',TN+.62);retsu('world!',0)}else retsu('Hello world!',0);
 const at=(x,y)=>{const a=x*b/R;return sp?[x*b,y*b,-zt]:[R*Math.sin(a),y*b,-zt+R*(1-Math.cos(a)),-a]},LJ=L.filter(q=>q.c!==' ');
 /* 字の上に置く：n＝何番目の字、x＝字のなかの位置、y＝段 */
 const N=(k,n,x,y,dan,o={})=>{const q=LJ[n],p=at(q.x+x,q.y+y);dan[0].p=[p[0],p[2]+(o.dz||0)*b];return new Hito(k,u,dan,{...o,y:p[1]})},
 M=(k,x,z,dan,o={})=>{dan[0].p=[x*b,-zt+z*b];for(const d of dan)if(d.f)d.to=[d.f[0]*b,-zt+d.f[1]*b];return new Hito(k,u,dan,o)},
 /* 画面の場所で置く：手前の子 */
 S=(k,X,Y,dan,o={})=>{const d=f*1.6/(Y-hy);dan[0].p=[(X-cx)*d/f,cam.Z-d];return new Hito(k,u,dan,o)},
 wai=(yaw,d=0,x='tefuri')=>[{t:0,a:'tatsu',yaw},{t:1+d,a:x,yaw:0},{t:3.6+d,a:'tatsu',yaw},{t:6+d,a:'tobu',yaw:yaw*.4},{t:7.1+d,a:'tatsu',yaw,ma:3.4-d}],
 suwa=(yaw,d=0)=>[{t:0,a:'suwaru',yaw},{t:4+d,a:'tobu',yaw:yaw*.5},{t:5.1+d,a:'suwaru',yaw,ma:5-d}];
 const O=(k,...a)=>A[k]=N(k,...a),G2=(k,X,Y,dan,o)=>A[k]=S(k,w*X,h*Y,dan,o),iki=(X,Y)=>{const d=f*1.6/(h*Y-hy);return[(w*X-cx)*d/f,cam.Z-d]},T=(a,y,b,y2,t=4,ma=5)=>[{t:0,a,yaw:y},{t,a:b,yaw:y2},{t:t+2.4,a,yaw:y*.6,ma}];
 O('yuzu',1,2.5,5,[{t:0,a:'suwaru',yaw:.5},{t:7,a:'tefuri',yaw:.1},{t:9.4,a:'suwaru',yaw:-.3,ma:5}]);O('nae',2,.7,7,[{t:0,a:'yomu',yaw:.2,ma:9}],{hon:1});O('mimi',4,2.5,5,[{t:0,a:'suwaru',yaw:.15},{t:4,a:'bonyari',yaw:.2},{t:8,a:'suwaru',yaw:.1,ma:4}]);O('kaeru',5,.6,5,[{t:0,a:'tatsu',yaw:.3},{t:3,a:'tobu',yaw:.1},{t:4,a:'tatsu',yaw:-.3},{t:8,a:'tobu',yaw:-.2},{t:9,a:'tatsu',yaw:.2,ma:3}]);
 if(sp){O('kaze',0,2.5,4,T('tatsu',.15,'banzai',.05,5,3));O('aoi',7,2.6,5,T('tatsu',-.2,'tefuri',-.05,3));
  G2('inu',.44,.955,[{t:0,a:'kagu',yaw:-1.1},{t:.2,to:iki(.32,.955),v:.09,a:'kagu',ato:'suwaru',yaw:-.4},{t:9,to:iki(.44,.955),v:.16,a:'kagu',ato:'suwaru',yaw:-.35,ma:6}])}
 else{O('toki',0,2.5,4,[{t:0,a:'ashibura',yaw:.12},{t:6,a:'suwaru',yaw:.25,ma:5}]);O('ame',6,2.5,5,[{t:0,a:'tenohira',yaw:-.15},{t:5,a:'suwaru',yaw:-.25,ma:7}]);O('aoi',7,2.6,5,T('tatsu',-.2,'tefuri',-.05,3));O('kinoko',9,2,5,T('tatsu',-.2,'tefuri',-.1,5,4));O('kaze',10,.5,7,T('tatsu',-.35,'banzai',-.1,6,4));
  G2('inu',.56,.925,[{t:0,a:'kagu',yaw:-1.1},{t:.2,to:iki(.50,.925),v:.09,a:'kagu',ato:'suwaru',yaw:-.4},{t:9,to:iki(.56,.925),v:.16,a:'kagu',ato:'suwaru',yaw:-.35,ma:6}]);G2('megane',.215,.935,[{t:0,a:'nozoku',yaw:.5},{t:5,a:'aizu',yaw:.2},{t:8,a:'nozoku',yaw:.7,ma:3}]);
  G2('kame',.80,.925,[{t:0,a:'tatsu',yaw:-1.1},{t:.2,to:iki(.72,.925),v:.035,a:'aruku',ato:'tatsu',yaw:-.5},{t:14,to:iki(.80,.925),v:.035,a:'aruku',ato:'tatsu',yaw:-.4,ma:14}])}
 A.aruku=A.inu;A.kiku=A.mimi;A.yomu=A.nae;const K=Object.values(A).filter((q,i,l)=>l.indexOf(q)===i);
 /* ブンの道は、だれの顔よりも上 */
 K.push(A.hachi=new Tobu('hachi',u,(sp?[[-7,20.4,1],[2,21.6,-1],[9,20.6,1],[1,20,1]]:[[-4,11.6,0],[6,12.6,-1],[15,11.8,0],[8,11.2,.6],[2,11.4,.4]]).map(([x,y,z])=>[x*b,y*b,zt-z*b]),13));
 const koe=[A.aruku.x,u*17+(A.aruku.y||0),A.aruku.z];MJ=new Moji(L,b,(x,y)=>{const p=at(x,y);return[p[0],p[1],p[2],p[3]||0]},koe);const ita=sp?[new Mono('ita',0,()=>[0,TN*b,-zt,0,0,0,b])]:[];if(sp&&!still){ita[0].f=()=>{const m=nobi(((performance.now()-MJ0)/1000-.7)/.6);return[0,(TN+(1-m)*14)*b,-zt,0,0,0,b*Math.max(.001,m)]}}
 const oku=(n,X,Y,r=0)=>{const d=f*1.6/(Y-hy),p=[(X-cx)*d/f,0,cam.Z-d,0,r,0,u];return new Mono(n,0,()=>p)},kusa=sp?[oku('k_ochiba',w*.86,h*.90),oku('k_kinoko',w*.10,h*.89,.4)]:[oku('k_kinoko',w*.043,h*.945,.3),oku('k_kusa',w*.965,h*.93),oku('k_ochiba',w*.30,h*.965),oku('k_ochiba',w*.70,h*.955,1.2),oku('k_ishi_ko',w*.935,h*.965,.6)];
 cam.L=[MJ,...ita,...K,...kusa];cam.K=K;window.__D0X={cam,A,K,MJ,JB,LJ,at,N,iki,ita,kusa,w,h,sp,b,u,zt,moto:cam.L};window.__FIT?.(window.__D0X);return cam});
window.__D0=d0;
MJ0=performance.now();
/* 頭の上の線とことば。いつも、その子についていく */
const F=[];
const tsuku=()=>{if(!d0)return;const[c,Y,f,e]=d0.cam;for(const a of F){const q=A[a.dataset.k];if(!q)continue;const Z=d0.Z-q.z,x=c+f*(q.x+(q.dx||0))/Z,y=Y+f*(e-(q.k==='konomi'?1.22:1.04)*q.u*(q.k==='nae'?20:27))/Z;a.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;a.style.opacity=1}const q=A.aruku;if(q){const Z=d0.Z-q.z;const x=c+f*q.x/Z,y=Y+f*(e-1.04*q.u*20)/Z,b=tsuku.b||=document.querySelector('#aoi');window.__koe=[x,y];if(b){/* 札は、題字の字のすき間に。題字と重なる高さなら、線をのばして字の上へ */
 const at=Y+f*(e-q.u*27.5)/Z,w=b.offsetWidth/2+8;let u=at-20;for(const j of window.__ji?.()||[]){const T=j.top,B=j.bottom;if(j.left<x+w&&j.right>x-w&&T<u+6&&B>u-34)u=Math.min(u,T-12)}b.style.transform=`translate(${(x-w+8).toFixed(1)}px,${u.toFixed(1)}px)`;b.style.setProperty('--h',Math.max(8,at-u-3).toFixed(1)+'px');b.classList.add('iru')}}};
for(const a of F){const y=()=>{const q=A[a.dataset.k];if(q)q.yobu=performance.now()};a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')y()})}
/* 足もと：相談の前を、みんなで横切る */
const sue=document.querySelector('#sue');
if(sue)dai(sue,'left:0;top:0;width:100%;height:100%',(w,h)=>{const sp=w<760,u=.0275,f=sp?300:440,W2=w/f*2.6/2;const H=(k,x,z,dan,o)=>{dan[0].p=g(x,z);return new Hito(k,u,dan,o)};
 const hx=sp?W2*.30:W2*.16,hz=-2.62,yw=-.62,DX=17*u,hj=[hx-DX,hz+.02],L=[new Mono('hako',0,()=>[hx,0,hz,0,yw,0,u]),new Mono('hako_f',0,()=>[hx,15*u,hz,0,yw,0,u])],V=u*19,x0=-W2-.45,T=(sp?3:3)*((hj[0]-x0)/V+3.2)/2,ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 /* 三人が順に来る：はこぶ→入れる→ひとはね→奥を通ってつぎの手紙をとりに行く（画面の外）。つなぎ目なし */
 ['nae','ame','kaze'].forEach((k,i)=>{const go=(hj[0]-x0)/V,t1=go+.1,ma=T-(t1+2.3),of=i*T/3,q=new Hito(k,u,[{t:0,p:[x0,hj[1]],yaw:1.35,a:'motsuaruku'},{t:.02,to:hj,v:V,a:'motsuaruku',ato:'motsu',yaw:1.1},{t:t1,a:'tsumu',yaw:1.1},{t:t1+1,a:'tobu',yaw:.2},{t:t1+1.7,to:[hj[0]-.12,hz-.75],v:V*1.7,a:'hashiru'},{t:t1+2.3,to:[x0,hz-.75],v:Math.max(V*1.7,(hj[0]-x0)/Math.max(1,ma-1)*1.05),a:'hashiru',ma}]);
  const st=q.step.bind(q);q.step=(t,dt)=>{const s=(t+of)%T;if(s<.02){q.x=x0;q.z=hj[1]}st(t+of,dt)};L.push(q,new Mono('tegami',0,t=>{t=(t+of)%T;const e=UGOKI.te(q,7),f=ss((t-t1-.3)/.4),g=ss((t-t1-.68)/.28),c=Math.cos(yw),n=Math.sin(yw),P=d=>[hx+n*d*u,9.4*u,hz+c*d*u],a=P(12),b=P(-1),m=a.map((v,j)=>v+(b[j]-v)*g);if(t>t1+.97)return[hx,.05,hz,0,0,0,1e-4];return[...e.map((v,j)=>v+(m[j]-v)*f),-1.5*f,q.yaw+(yw-q.yaw)*f,0,u]}))});
 L.push(new Hito('yuzu',u,[{t:0,p:[hx,hz-.01],a:'suwaru',yaw:-.35},{t:6,a:'tefuri',yaw:-.1},{t:9,a:'suwaru',yaw:-.6,ma:4}],{y:18*u}),H('megane',sp?W2*.80:W2*.44,2.6,[{t:0,a:'tefuri',yaw:-.1},{t:3.4,a:'tatsu',yaw:-.35},{t:8,a:'nozoku',yaw:-.7},{t:11,a:'aizu',yaw:-.5,ma:4}]));
 if(!sp)L.push(H('kame',W2*.80,2.7,[{t:0,a:'tatsu',yaw:-1.1},{t:1,to:g(W2*.70,2.7),v:.03,a:'aruku',ato:'tatsu',yaw:-.5},{t:16,to:g(W2*.80,2.7),v:.03,a:'aruku',ato:'tatsu',yaw:-.4,ma:16}]));
 const so=(k,T,l)=>L.push(new Tobu(k,u,l.map(([x,y,o])=>[x*W2,y,o]),T));so('chou',16,[[-.35,.95,2.8],[.1,1.12,2.7],[.5,1.0,2.8],[.15,.9,2.9]]);if(!sp)so('koumori',17,[[.9,1.05,3],[.45,1.2,3.1],[.75,.95,2.9]]);
 return{cam:[w/2,h-24-f*.62/2.6,f*2.6,.62],Z:4.16,al:.6,ex:.9,mi:1,L}});

/* ── こびっとたち：横に送ると、つぎの子が歩いてくる。大きく、よく動く */
const KT=$('#kobitachi');
if(KT){const Y=$('#kobitachi .yoko'),ID=JSON.parse(KT.dataset.k),TOB={hachi:1,koumori:1,chou:1},SI={hachi:['tefuri'],koumori:['tefuri'],chou:['tefuri'],mimi:['bonyari','miru','tefuri','tatsu'],nae:['nozoku','tefuri','yomu','tatsu'],inu:['kagu','suwaru','tefuri','tobu'],ame:['tenohira','tatsu','odoru','tefuri'],aoi:['miru','tefuri','tenohira','tatsu'],megane:['nozoku','tatsu','tefuri','miru'],kaze:['odoru','banzai','tatsu','tefuri'],akari:['tatsu','tefuri','nozoku','miru'],toki:['miru','tatsu','tefuri','bonyari'],yuzu:['suwaru','tefuri','suwaru','tatsu'],kaeru:['tatsu','tobu','tefuri','tatsu'],kame:['tatsu','tefuri','miru','tatsu'],kinoko:['tatsu','odoru','tefuri','tobu'],fumi:['yomu','miru','tefuri','tatsu'],katari:['tatsu','tenohira','miru','odoru']}; /* 最初の子は、来るたびにかわる */
 Y.scrollTo({left:(Math.random()*ID.length|0)*Y.clientWidth,behavior:'instant'});
 let v0=0,vv=0,W=1,H=1,sp=0;const M=ID.length,iti=()=>Y.scrollLeft/Math.max(1,Y.clientWidth),SE={aoi:29,mimi:31,nae:26,ame:25,inu:24,koumori:21,hachi:16,megane:31,kaze:31,akari:24,toki:30,yuzu:23,kaeru:17,kame:16,kinoko:20,chou:21,fumi:28,katari:27}/* ことばを出す高さ。腕を上げて跳ねても重ならない */;
 const tsubu1=()=>sp?Math.min(W/44,H*.38/25):Math.min(W/100,H*.42/25),yuka1=()=>H*(sp?.64:.68),
 /* 順番 d の子の立つ所：0 が手前、1〜5 が奥。奥の子は手前の子をよけて左右にわかれる */
 BA=[[.27,.5],[.41,.81],[.12,.20],[.185,.93],[.352,.09],[.062,.34],[.27,.5]],tate=d=>{const i=Math.min(5,d|0),e=d>6?1:d-i,m=e*e*(3-2*e),c=sp?1:0;return BA[i][c]+(BA[i+1][c]-BA[i][c])*m},oku=d=>d<=0?1:1+.75*Math.pow(d,.8)+Math.pow(Math.max(0,d-4.6),2)*5;
 class Oki extends Hito{constructor(k,i){super(k,BIT,[{t:0,p:[0,0],yaw:0}]);this.n=i;this.r=i%3;this.tn=1+i*.37%3;this.w=0;this.h0=0;this.yaw=0;this.y=0}
  step(t,dt){const p=iti();let d=((this.n-p)%M+M)%M;if(d>M-1)d-=M;const f=.98*Math.max(W/(sp?.5:1.6),H),g=tsubu1(),s=oku(d),D=BIT*f/g*s,fly=TOB[this.k]?6+Math.sin(t*1.5+this.n)*.7:0;
   const X=W*(d<0?BA[0][+sp]+d*(sp?1:.62):tate(d));this.z=-D;this.x=(X-W/2)/f*D;this.y=fly*BIT;this.X=X;this.Yf=yuka1()-fly*g;this.hp=SE[this.k]*g;this.d=d;
   const LA=SI[this.k];let a='tatsu',w=(X/W<(sp?.5:.27)?.16:-.10)*(d>.5?1:-1)*-1,tt=t-this.h0;const hayai=Math.abs(vv)>.25&&d<1.2;
   if(this.koe&&t-this.koe<2.6){tt=t-this.koe;a=tt<.9?'tobu':'banzai';w=.05}else if(hayai&&!still){a='hashiru';w=vv>0?-1.1:1.1;this.ph+=dt*2.1}
   else if(this.mu!=null&&!still){a='tatsu';w=this.mu}
   else{if(t>this.tn){this.r=(this.r+1)%LA.length;this.h0=t;this.tn=t+(LA[this.r]==='yomu'||LA[this.r]==='suwaru'?5:3.1);this.w=(Math.random()-.5)*.3}a=LA[this.r];w+=this.w}
   const mi=a==='miru';if(mi)a='tatsu';if(TOB[this.k]&&a!=='banzai')a='kakeru';this.hon=a==='yomu';let y=w-this.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));this.yaw+=y*Math.min(1,dt*7);this.tt=t;this.ko.pose(dt,a,tt,this.ph,mi?.45:0)}}
 const ALL=ID.map((k,i)=>new Oki(k,i));let dk=null;const narabu=()=>{const p=iti();return ALL.filter(q=>{let d=((q.n-p)%M+M)%M;if(d>M-1)d-=M;return d>-.98&&d<5.6})};
 dk=dai(KT,'left:0;top:0;width:100%;height:100%;z-index:1',(w,h)=>{W=w;H=h;sp=SPq.matches;const b=sp?.5:1.6,k=Math.max(w/b,h),hy=(h-k)/2+.502*k,f=.98*k;return{cam:[w/2,hy,f,(yuka1()-hy)*BIT/tsubu1()],Z:0,al:.5,ex:1.10,mi:1,hiro:.05,L:narabu()}});
 const mi=()=>{const p=iti();vv=(p-v0)*20;v0+=(p-v0)*.18;if(Math.abs(p-v0)>3)v0=p;if(dk)dk.L=narabu()};setInterval(mi,30);
 window.KOBI={at:i=>ALL[i],
  /* 見えている子の、頭の上の場所と、体の半分の幅（画面の px。#kobitachi の中で）。hanaseru＝線が、大きな子にかからずに出せる */
  mieru(i0){const[c,Y,f,e]=dk.cam,g=tsubu1(),R=narabu().filter(q=>q.d>-.3).map(q=>{const D=-q.z,s=f*BIT/D;return{i:q.n,d:q.d,x:c+f*q.x/D,y:Y+f*(e-q.y)/D-SE[q.k]*s,w:(TOB[q.k]?11:q.k==='kame'?10:8.5)*s}}),o=R.find(q=>q.i===i0)||R[0];for(const q of R)q.hanaseru=q===o||Math.abs(q.x-o.x)>o.w*1.14&&q.x>28&&q.x<W-28;return R},
  /* 話す二人は、たがいのほうを向く。空なら、もどる */
  muku(a,b){for(const q of ALL)q.mu=null;if(a==null||b==null)return;const A=ALL[a],B=ALL[b],s=Math.sign(B.x/-B.z-A.x/-A.z)||1;A.mu=.3*s;B.mu=-.3*s},koe(i){ALL[i].koe=dk.t},get i(){return Math.round(iti())}}}
/* 冒頭で話しかけると、みんなが応える */
window.__minna=()=>{if(d0){MJ.hop=performance.now();d0.L.forEach((q,i)=>{if(q.ko)q.yobu=performance.now()+i*55})}return A};
/* 題字の一文字ずつの枠（画面の場所）。ことばを重ねないために使う */
window.__ji=()=>{if(!d0||!MJ)return[];const[c,Y,f,e]=d0.cam,P=(x,y)=>{const p=MJ.at(x,y),Z=d0.Z-p[2];return[c+f*p[0]/Z,Y+f*(e-p[1])/Z]};return MJ.L.filter(q=>q.c!==' ').map(q=>{const a=P(q.x,q.y+JI[q.c].length),b=P(q.x+JW[q.c],q.y);return{left:a[0],right:b[0],top:a[1],bottom:b[1]}})};
/* 触れた所に、いちばん近い子 */
window.__dare=(x,y)=>{if(!d0)return null;const[c,Y,f,e]=d0.cam;let r=null,m=95;for(const q of d0.L){if(!q.ko)continue;const Z=d0.Z-q.z,a=Math.hypot(c+f*q.x/Z-x,(Y+f*(e-(q.y||0)-.5*q.u*22)/Z-y)*.8);if(a<m){m=a;r=q}}return r};
window.__atama=n=>{const q=n.ko?n:A[n];if(!q||!d0)return;const[c,Y,f,e]=d0.cam,Z=d0.Z-q.z;return[c+f*q.x/Z,Y+f*(e-(q.y||0)-1.16*q.u*({nae:18,ame:17,inu:16,koumori:16,hachi:11,yuzu:15,kaeru:10,kame:9,kinoko:13,chou:15,akari:15}[q.k]||22))/Z]};
/* 案内（sasoi.js）と宣言（hibumi.js）へ渡す：冒頭の子たちの、画面での場所と背の高さ／置き場を作る道具 */
window.__kora=()=>{if(!d0)return[];const[c,Y,f,e]=d0.cam;return d0.L.filter(q=>q.ko).map(q=>{const Z=d0.Z-q.z,h=f*q.u*(q.ko.s||1)*({nae:20,ame:18,inu:17,kaeru:14,koumori:18,hachi:12}[q.k]||26)/Z,s=/suwaru|yomu|ashibura|neru/.test(q.ko.act||'')?.82:1;return{q,k:q.k,x:c+f*q.x/Z,y:Y+f*(e-(q.y||0))/Z-h*s*.5,h}})};
window.__KB={dai,Hito,Tobu,Mono,BIT,still,aru:k=>!!RT.nk[k]};dispatchEvent(new Event('kobito'));
tsuku();document.documentElement.classList.add('dekita');
let la=0;const mawasu=n=>{requestAnimationFrame(mawasu);const dt=Math.min(.05,(n-la)/1000);if(n-la<14)return;la=n;if(document.hidden)return;for(const d of DAI)if(d.on){d.t+=dt;for(const q of d.L)q.step(d.t,dt);kaku(d)}if(d0&&d0.on)tsuku()};if(!still)requestAnimationFrame(mawasu);else addEventListener('resize',()=>setTimeout(tsuku,60));
