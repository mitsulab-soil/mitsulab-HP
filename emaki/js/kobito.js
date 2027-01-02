/* © mitsulab. こびっとたち。写実の景色の一つ一つに、応えるこびとがいる。見えているあいだだけ動く。
   生き物のこびとは、自分の受けとり方を連れて歩く。変わるのは実在の景色のほうで、こびとは変わらない（2026-12-27） */
const D2=Math.PI/180,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RT={idx:{},nk:{}};
const {SHU,MONO,Tsubu}=await import('../../mitsulab/js/kobito-shu.js?v=c794713');
const {GO:GO0,KOGAKU,KOE,HANASHI}=await import('./kogaku.js?v=1');Object.assign(SHU,KOGAKU);/* 工学のこびっと五人 */
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const gyo=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);return[a*c*s,(-a*d*e+b*f)*s,(a*d*f+b*e)*s,x,d*s,c*e*s,-c*f*s,y,-b*c*s,(b*d*e+a*f)*s,(-b*d*f+a*e)*s,z]};
const kf=(u,...a)=>{for(let i=1;i<a.length;i++)if(u<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i],e=(u-p)/(r-p);return q+(s-q)*e*e*(3-2*e)}return a[a.length-1][1]};
/* 粒はみんな同じ。倍率は持たない。体の大きさは粒の数だけで決まる（2026-12-28 夜） */
/* © mitsulab. こびっとの仕事の動き：持つ・運ぶ・置く・積む・押す・のぞく・はんこ・休む。十六人の誰でも。長さはすべて粒 */
const UGOKI=(()=>{const{sin,cos,abs,max,min,PI}=Math,T2=PI*2,ss=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
/* 物の置き場（物の底のまん中）。m＝胸の前 u＝頭の上。四つ足は背中、キノコはかさの上、飛ぶ子は足の下（kage＝1、物の高さだけ下がる） */
const H=(h,l,top)=>({m:[0,h-5-l*.3,5],u:[0,top,.5]}),S=(y,z)=>({m:[0,y,z],u:[0,y,z]}),F=()=>({m:[0,0,.5],u:[0,0,.5],kage:1});
const TE={aoi:H(12,6,25),mimi:H(12,6,26),megane:H(12,6,26),kaze:H(12,6,26),toki:H(12,6,26),ame:H(12,6,25),nae:H(7,4,21),akari:H(5,3,17),gt:H(12,6,31),vc:H(12,6,31),inu:S(9,-2),yuzu:S(8,-2),kaeru:S(5.2,-3),kame:S(8,-1),kinoko:S(13.2,.5),fumi:H(9,3,23),katari:H(10,3,21),hachi:F(),koumori:F(),chou:F()};
const NA={nage:1,motsu:1,motsuaruku:1,oku:1,hirou:1,tsumu:1,osu:1,han:1,yasumu:1};
/* 一つの動きの姿。o＝こびっと（Ko）a＝名 t＝その動きが始まってからの秒 ph＝足の位相。返す＝体の上下・傾き */
const sugata=(o,a,t,ph)=>{const h=o.kind,b=sin(t*PI),p=ph*T2,A=sin(p),B=abs(cos(p)),q={mz:0,mr:0,uz:0,le:0,kt:0,k:24},R=(n,...v)=>o.r(n,...v);
 const ashi=s=>{if(h==='yotsu')for(const[n,f]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])R(n,-s*sin(p+f*T2));else{R('legL',-s*A);R('legR',s*A)}};
 const te=(x,z=7)=>{R('armL',x,z);R('armR',x,-z);if(h==='tori'){R('wingL',0,-x*.5);R('wingR',0,x*.5)}};
 if(a==='motsu'||a==='motsuaruku'){const w=a==='motsuaruku';te(-58);R('head',w?0:7+2*b,w?-3*A:5*sin(t*.9),w?2*A:0);R('tail',0,(w?16*A:18*b));q.uz=w?.5*B:.2*b;if(w){q.k=60;ashi(30)}}
 else if(a==='oku'||a==='hirou'){/* .9 秒：かがんで、置く（hirou は逆） */const u=ss(a==='oku'?t/.45:1-t/.7),v=a==='oku'?ss((t-.6)/.3):0,d=u*(1-v);te(-58+22*d);q.le=h==='hito'?26*d:h==='yotsu'?0:14*d;if(h==='yotsu'){q.mr=9*d;R('head',22*d)}else R('head',10*d);R('legL',-8*d);R('legR',10*d);q.k=30}
 else if(a==='tsumu'){/* .9 秒：のびあがって、上に積む */const u=ss(t/.4),v=ss((t-.6)/.3),d=u*(1-v);te(-58-102*d);R('head',-16*d);q.mz=1.6*d;if(h==='yotsu'){q.mr=-34*d;q.mz=2.6*d;R('head',-10*d);R('legFL',-30*d);R('legFR',-30*d);R('legBL',34*d);R('legBR',34*d)}q.k=30}
 else if(a==='nage'){/* .68 秒：かがんで拾い、ふりあげて、投げる（.38 で手をはなす） */const u=ss(t/.12)*(1-ss((t-.18)/.16)),v=ss((t-.2)/.16)*(1-ss((t-.5)/.18));te(-58+24*u-112*v,7-3*v);q.le=h==='hito'?24*u-7*v:10*u;R('head',12*u-16*v);q.mz=3.2*ss((t-.28)/.1)*(1-ss((t-.46)/.14));R('legL',-10*u+10*v);R('legR',10*u-14*v);q.k=44}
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

const base=new URL('../../mitsulab/js/',import.meta.url),buhinP=document.querySelector('#tobira .e')&&fetch(new URL('buhin.bin?v=1',base));
let b=await(await fetch(new URL('kobito.bin?v=1227d',base))).arrayBuffer();{const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const hn=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hn))),B=new Uint8Array(b,4+hn);
const V=[],I=[],G={},AO=[.6,.78,.91,1],HIRO_=new Map,hex=h=>{let c=HIRO_.get(h);if(!c)HIRO_.set(h,c=[0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2));return c};
const kata=(n,f)=>{const s=I.length;f();G[n]=[s,I.length-s]};
const yomu=(out,name,iro,flip,futa)=>kata(out,()=>{const[st,m,lx,ly,lz]=J.idx[name],ana=new Set;for(let j=st;j<st+m;j++){const o=j*6,dr=B[o+3],ao=B[o+4],ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,h=iro(J.pal[B[o+5]],B[o],B[o+1],B[o+2]);if(!h){if(futa&&B[o+1]==11)ana.add(B[o]+','+B[o+2]);continue}const c=hex(h),q=V.length/9,a4=[],f=.97+((B[o]*7+B[o+1]*13+B[o+2]*5)%7)*.01;
  for(let e=0;e<4;e++){const r=[B[o],B[o+1],B[o+2]],a=ao>>(e*2)&3,n=[0,0,0];r[ax]+=sg;r[u]+=e==1||e==2?1:0;r[t]+=e>1?1:0;n[ax]=sg?1:-1;let X=r[0]+lx;if(flip){X=1-X;n[0]*=-1}a4.push(a);const g=AO[a]*f;V.push(X,r[1]+ly,r[2]+lz,n[0],n[1],n[2],c[0]*g,c[1]*g,c[2]*g)}
  a4[0]+a4[2]<a4[1]+a4[3]?I.push(q+1,q+2,q+3,q+1,q+3,q):I.push(q,q+1,q+2,q,q+2,q+3)}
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
const tsubu=(out,f)=>kata(out,()=>{const t=new Tsubu;f(t);/*hayaku*/const PP=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const s of t.m.keys()){const p=s.split(',').map(Number);PP.push(p);for(let i=0;i<3;i++){if(p[i]<lo[i])lo[i]=p[i];if(p[i]>hi[i])hi[i]=p[i]}}if(!PP.length)return;/* まわりを二つぶん空けた箱 */const sz=hi[2]-lo[2]+5,sx=(hi[1]-lo[1]+5)*sz,St=[sx,sz,1],Z=new Uint8Array((hi[0]-lo[0]+5)*sx),ban=p=>(p[0]-lo[0]+2)*sx+(p[1]-lo[1]+2)*sz+p[2]-lo[2]+2;for(const p of PP)Z[ban(p)]=1;let pi=0;const a4=[0,0,0,0],r=[0,0,0];for(const co of t.m.values()){const p=PP[pi++],b=ban(p),c=hex(co),w=.97+(((p[0]*7+p[1]*13+p[2]*5)%7+7)%7)*.01;for(const[ax,sg]of FC){const m=b+sg*St[ax];if(Z[m])continue;const u=(ax+1)%3,v=(ax+2)%3,q=V.length/9,n0=ax===0?sg:0,n1=ax===1?sg:0,n2=ax===2?sg:0;for(let e=0;e<4;e++){const du=e==1||e==2?1:-1,dv=e>1?1:-1,su=du*St[u],s_=dv*St[v],A=Z[m+su],C=Z[m+s_],a=A&&C?0:3-A-C-Z[m+su+s_],g=AO[a]*w;a4[e]=a;r[0]=p[0];r[1]=p[1];r[2]=p[2];if(sg>0)r[ax]++;if(du>0)r[u]++;if(dv>0)r[v]++;V.push(r[0],r[1],r[2],n0,n1,n2,c[0]*g,c[1]*g,c[2]*g)}a4[0]+a4[2]<a4[1]+a4[3]?I.push(q+1,q+2,q+3,q+1,q+3,q):I.push(q,q+1,q+2,q,q+2,q+3)}}});
let yt=performance.now();for(const k in SHU){const d=SHU[k],K=d.kata;if(d.moto){const m='n_'+d.moto+'_',top=J.idx[m+'body'][6]-1,i=d.iro,cnt={};RT.nk[k]=J.nk[d.moto];const[s,n]=J.idx[m+'head'];for(let j=s;j<s+n;j++){const c=J.pal[B[j*6+5]];if(!HADA.has(c)&&c!=ME)cnt[c]=(cnt[c]||0)+1}const kami=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
  const kami2=i.keshi?'5a3c24':kami,ue={head:(c,x,y)=>c=='c0543c'||c=='f6f0ea'||i.keshi&&(c=='d2ba90'||c=='eababa'||c=='f0b42a')?null:c==kami2?(i.kami?i.kami(y):'4a3a2e'):c==ME||HADA.has(c)?c:y<2?i.eri:'c77a62',body:(c,x,y)=>HADA.has(c)?c:y>=top-(top>4?1:0)?i.eri:i.fuku,arm:(c,x,y)=>HADA.has(c)?c:y==1?i.eri:i.fuku,leg:(c,x,y)=>i.ashi(y)};
  for(const[n,g,u,fl]of[['head','head',ue.head],['body','body',ue.body],['armR','armR',ue.arm],['armL','armR',ue.arm,true],['legL','legL',ue.leg],['legR','legR',ue.leg]])kata('n_'+k+'_'+n,()=>{yomu('_',m+g,u,fl);if(K[n])tsubu('_',K[n])})}
 else{RT.nk[k]=d.nk;for(const n of(d.nk.kind==='yotsu'?['legFL','legFR','legBL','legBR','body','head','tail']:d.nk.kind==='hito'?['legL','legR','armL','armR','body','head']:['legL','legR','wingL','wingR','body','head']))tsubu('n_'+k+'_'+n,K[n]||(()=>{}))}if(performance.now()-yt>12){await new Promise(f=>setTimeout(f));yt=performance.now()}}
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
 for(const m in J2.idx){kata(m,()=>{const[s,c,ox,oy,oz,g]=J2.idx[m],moji=m[0]!=='k',ji=moji?JC.ji:1;for(let j=s;j<s+c;j++){const D=A[j],hk=D&8,ax=(D&7)>>1,sg=D&1?-1:1,p=[A[3*n+j]+ox,A[n+j]+oy,A[2*n+j]+oz],ao=A[4*n+j],co=(c0=>{if(!moji||hk)return c0;const gr=midori(c0),L=lum(c0);if(gr&&JI[m.slice(3)]&&p[1]>=JI[m.slice(3)].length*8)return c0;/* 上に生えた芽は緑のまま */if(gr&&ax===1&&sg>0&&((p[0]>>3)*5+(p[1]>>3)*3)%4===0)return c0;if(!gr&&L<.12)return c0;const r=(gr?.92:Math.min(1.06,Math.max(.72,(L/.72)**.8)))*(ax===1&&sg>0?JC.ue:ax===0?JC.yo:1);const o=jc.map(v=>v*r);o.iro=1;return o})(C2[A[5*n+j]]),u=(ax+1)%3,v=(ax+2)%3,q=V.length/9,nx=ax===0?sg:0,ny=ax===1?sg:0,nz=ax===2?sg:0,f=hk?2.6:ji*(.965+((p[0]*7+p[1]*13+p[2]*5)%7+7)%7*.01),a4=[];
  for(let e=0;e<4;e++){const r=[p[0],p[1],p[2]],a=ao>>(e*2)&3,k=(moji?/*kage_*/AO[a]**1.9:AO[a])*f;a4.push(a);if(sg>0)r[ax]++;if(e===1||e===2)r[u]++;if(e>1)r[v]++;const zz=co.iro?2:1;V.push(r[0]*g,r[1]*g,r[2]*g,nx*zz,ny*zz,nz*zz,co[0]*k,co[1]*k,co[2]*k)}
  a4[0]+a4[2]<a4[1]+a4[3]?I.push(q+1,q+2,q+3,q+1,q+3,q):I.push(q,q+1,q+2,q,q+2,q+3)}});if(performance.now()-yt>12){await new Promise(f=>setTimeout(f));yt=performance.now()}}}
/* 字は明るく。足もとの灯りは、その文字を八つの 0 と 1 で表す（ASCII） */
const terasu=(n,k)=>{const[s,c]=G[n],m=new Set(I.slice(s,s+c));for(const q of m)for(let i=6;i<9;i++)V[q*9+i]*=k};
JW[' ']=4;for(const ch of[...Object.keys(JI),' ']){const w=JW[ch],p=Math.min(.60,Math.max(.21,w/8)),L=[],M=[],x0=w/2-p*4,c=ch.charCodeAt(0);L.push([x0-.06,0,.98,p*8+.12,.13,.54,'6b5742']);for(let i=0;i<8;i++){const on=c>>(7-i)&1;(on?M:L).push([x0+p*i+p*.2,.13,1.10,p*.6,on?.24:.10,.34,on?'ffa53c':'2c2722'])}hako('tr_'+ch,L);hako('tm_'+ch,M);if(M.length)terasu('tm_'+ch,2.6);G['tz_'+ch]=[G['tr_'+ch][0],G['tr_'+ch][1]+G['tm_'+ch][1]]}
hako('tsukkai',[[-.13,-.5,-.13,.26,1,.26,'8a5f38'],[-.3,.40,-.3,.6,.1,.6,'a3764a']]);
/* お祝いに舞う葉。まん中のすじで、少し折れている */
[['a','8fbd42'],['b','b9d56a'],['c','6aa53c'],['d','e9efc4'],['e','c9a45c']].forEach(([n,co])=>kata('mai_'+n,()=>{const c=hex(co);for(const s of[1,-1]){const q=V.length/9;for(const[x,z]of[[-.5,0],[-.16,.27],[.2,.21],[.5,0]])V.push(x,Math.abs(z)*.5,z*s,0,.9,-.4*s,...c.map(v=>v*(s>0?1.12:.86)));I.push(q,q+1,q+2,q,q+2,q+3)}}));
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
layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform vec4 m[3],S[3];uniform vec4 cam,s,yu;uniform vec2 pi;uniform float k;uniform vec3 iro;out vec3 vc,vn,vw,va;
void main(){vec4 p=vec4(a,1.);vec3 w=k>1.5?vec3(mix(yu.x,yu.y,a.x),0.,mix(yu.z,yu.w,a.y)):vec3(dot(m[0],p),dot(m[1],p),dot(m[2],p));
vn=k>1.5?vec3(0.,1.,0.):vec3(dot(m[0].xyz,n),dot(m[1].xyz,n),dot(m[2].xyz,n));vc=k>1.5?c:c*mix(vec3(1.),iro,step(1.5,length(n)));vw=w;va=a;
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
const U=Object.fromEntries(['iro','m','S','pi','cam','s','L','k','al','yu','ex','hh','fuka','T'].map(q=>[q,gl.getUniformLocation(P,q)]));gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const HI=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]},SUN=HI(1.5,1,1.19);
class Hito{constructor(k,u,dan,o={}){Object.assign(this,o);this.k=k;this.u=u;this.dan=dan;this.i=0;this.ko=new Ko(k);[this.x,this.z]=dan[0].p;this.y=o.y||0;this.yaw=dan[0].yaw||0;this.ph=Math.random();if(k=='akari')this.ko.ude=[-112,0];else if(this.hata)this.ko.ude=[-66,0];this.tt=0;this.owari=dan.at(-1).t+(dan.at(-1).ma||6)}
 step(t,dt){this.tt=t;const d=this.dan;t%=this.owari;if(t<this.mt){this.i=0}this.mt=t;while(this.i<d.length-1&&t>=d[this.i+1].t)this.i++;const a=d[this.i];let act=a.a||'tatsu',want=a.yaw??this.yaw;
  if(a.to){const v=a.v||.35,dx=a.to[0]-this.x,dz=a.to[1]-this.z,l=Math.hypot(dx,dz);if(l>v*dt*1.5){this.x+=dx/l*v*dt;this.z+=dz/l*v*dt;want=Math.atan2(dx,dz);this.ph+=v*dt/(this.u*(RT.nk[this.k].L||3)*2.5*(this.ko.kind==='hito'?1:1.5))}else act=a.ato||'tatsu'}
  let tt=t-a.t;if(this.tefu){const y=(performance.now()-this.tefu)/1000;if(y<2.7){act='tefuri';want=0;tt=y}else this.tefu=0}if(this.sasou>performance.now()){act='tefuri';want=0;tt=t}if(this.yobu){const y=(performance.now()-this.yobu)/1000;if(y>=0&&y<1.5){act=y<.95?'tobu':'tefuri';want=0;tt=y}else if(y>=1.5)this.yobu=0}let dy=want-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*8);this.ko.pose(dt,act,tt,this.ph,a.look||0)}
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
 new IntersectionObserver(e=>{d.on=e[e.length-1].isIntersecting/* まとめて届いた時は、いちばん新しい知らせ */},{rootMargin:'60px'}).observe(c);new ResizeObserver(()=>{if(c.clientWidth!==d.w||c.clientHeight!==d.h)d.nao()}).observe(c);d.nao();DAI.push(d);return d}
/* 題字の色：一文字ずつ。朝の光になじむ、おちついた色。空・木・道のどこに重なっても、まわりより明るい */
const SHIRO=[1,1,1],IRO=(window.__IRO||'f2b844 ea8658 f7ecd2 a9c766 f0a39a f7ecd2 ea8658 a9c766 f2b844 f0a39a f2b844').split(' ').map(c=>hex(c).map((v,i)=>v/hex('fbf8f1')[i]));
function kaku(d){if(kire)return;const W=d.c.width,H=d.c.height;if(!W||!H)return;if(cv.width<W)cv.width=W;if(cv.height<H)cv.height=H;
 const N0=d.sun||SUN,l=d.L.flatMap(q=>q.katati()),mi=d.mi??1,al=d.al??.5,A=HI(N0[0]*mi,N0[1],N0[2]*mi),X=HI(A[2],0,-A[0]),Y=[A[1]*X[2]-A[2]*X[1],A[2]*X[0]-A[0]*X[2],A[0]*X[1]-A[1]*X[0]],dot=(a,p)=>a[0]*p[0]+a[1]*p[1]+a[2]*p[2];
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const[,m,z]of l){if(z)continue;const p=[m[3],m[7],m[11]],a=dot(X,p),b=dot(Y,p);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
 const hh=Math.max(a1-a0,b1-b0)/2+.36+(d.hiro||0),ca=(a0+a1)/2,cb=(b0+b1)/2,F=12,g3=(v,c,e)=>[v[0]/e,v[1]/e,v[2]/e,-c/e];
 gl.uniform4fv(U.S,[...g3(X,ca,hh),...g3(Y,cb,hh),...g3(A.map(v=>-v),0,F)]);gl.uniform1f(U.hh,hh*2);gl.uniform1f(U.fuka,F*2);gl.uniform4f(U.cam,...d.cam);gl.uniform2f(U.pi,...(d.pi||[1,0]));gl.uniform4f(U.s,d.w,d.h,d.mx||0,d.Z);gl.uniform3f(U.L,...N0);gl.uniform1f(U.al,al);gl.uniform1f(U.ex,d.ex??1);
 const all=y=>{for(const[n,m,z,c]of l){const g=G[n];if(!g||y&&z)continue;if(!y)gl.uniform3fv(U.iro,c||SHIRO);gl.bindVertexArray(g[2]||null);gl.uniform4fv(U.m,m);gl.drawElements(gl.TRIANGLES,g[1],gl.UNSIGNED_INT,g[0]*4)}gl.bindVertexArray(null)};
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
/* 冒頭の仕事：下のほうだけ積んである Hello world! を、みんなで積み上げる → 完成 → お祝い → いつもの、くつろぐ場面。
   すべて、時計 TOKI（秒。見えている間だけ進む）の式。大きさが変わっても、途中で離れても、おかしくならない */
let TOKI=still?99:0,KK=8,kanDa=0,MIta=0;
const nobi=t=>1-Math.pow(1-clamp(t,0,1),3),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
/* 完成の合図（一度だけ）。window に kansei。後から来た者は window.__KANSEI を見る */
const kansei=()=>{if(kanDa)return;kanDa=1;window.__KANSEI=1;dispatchEvent(new Event('kansei'))};
/* 時計を進める。積んでいる途中で画面から離れたら、戻った時は完成している */
const susumu=dt=>{if(!d0||TOKI>90)return;if(d0.on){MIta=1;TOKI+=dt}else if(MIta)TOKI=99;if(TOKI>=KK)kansei();yo.parentNode.classList.toggle('tsumi',TOKI<KK+6);if(TOKI>KK+20)TOKI=99;/* 帰った子・消えた葉は、もう描かない（落ちついたあとを軽く） */if(TOKI>KK+5)for(let i=d0.L.length;i--;){const q=d0.L[i];if(q.saru&&TOKI>q.saru||q instanceof Mai&&TOKI>KK+9.5){d0.L.splice(i,1);if(q.k&&A[q.k]===q)delete A[q.k]}}};
/* 題字。石は一つずつ、山→手→空→字、と動く。完成したら、文字ごとに、芽の生えた仕上がりの形にかわり、足もとの灯りがともる */
class Moji{constructor(L,b,at,I){this.L=L;this.b=b;this.at=at;this.I=I;this.hop=-1e9}
 step(){}
 katati(){const o=[],b=this.b,n=this.L.length,h=(performance.now()-this.hop)/1000,T=TOKI;
  this.L.forEach((q,i)=>{const w=T-KK-(n-1-i)*.02,ok=T>90||w>.2,u=h-i*.055,p=this.at(q.x,q.y),y=(u>0&&u<.42?Math.sin(u/.42*Math.PI)*b*(T<KK?.5:1.9):0)+(w>0&&w<.42?Math.sin(w/.42*Math.PI)*b*.62:0);q.dy=y;
   if(!ok)return;if(q.c!==' ')o.push(['ji_'+q.c,gyo(p[0],p[1]+y,p[2],0,p[3],0,b),0,q.iro]);o.push(['tz_'+q.c,gyo(p[0],p[1],p[2],0,p[3],0,b*(T>90?1:clamp((w-.2)/.3,.01,1)))])});
  if(T<90)for(const s of this.I){const q=this.L[s.i],w=T-KK-(n-1-s.i)*.02;if(w>.2)continue;const m=s.f(T);if(m)o.push([s.n,gyo(m[0],m[1]+(m[6]?q.dy:0),m[2],m[3],m[4],m[5],b),0,q.iro])}
  return o}}
/* 働き手。S＝[{t:始め, a:動き, to:[横,高さ,手前]（石の数）, d:かかる秒, h:はねる高さ, n:着いてからの動き, yaw}]。kiri をすぎると、いつもの動き（dan）へ */
class Shokunin extends Hito{
 constructor(k,u,dan,o){super(k,u,dan,o);this.hon0=o.hon;this.S.sort((a,b)=>a.t-b.t);let p=this.S[0].to;for(const e of this.S){e.p=p;if(!e.to)e.to=e.wa?e.wa(e.t+e.d):p;p=e.to}this.oku(0)}
 oku(dt){let i=this.S.length-1;const S=this.S,T=TOKI;while(i&&S[i].t>T)i--;const e=S[i],s=e.d?clamp((T-e.t)/e.d,0,1):1,p=e.wa&&s<1?e.wa(T):e.p.map((v,j)=>v+(e.to[j]-v)*s);if(e.h)p[1]+=4*e.h*s*(1-s);
  const w=this.pos(...p),dx=w[0]-this.x,dz=w[2]-this.z,l=Math.hypot(dx,dz);[this.x,this.y,this.z]=w;this.P3=p;this.sora=!!e.h&&s<1;this.e=e;this.s=s;
  if(s<1&&!e.h)this.ph+=Math.min(l,.1)/(this.u*(RT.nk[this.k].L||3)*2.5*(this.ko.kind==='hito'?1:1.5));
  if(e.wa&&s<1&&l>1e-5){const v=Math.atan2(dx,dz);return clamp(Math.abs(v)>2.4?Math.sign(v)*(Math.PI-Math.abs(v)):v,-1.15,1.15)}return e.yaw??(s<1&&l>1e-4?Math.atan2(dx,dz):this.yw??0)}
 step(t,dt){if(TOKI>=this.kiri){if(!this.hai){this.hai=1;this.hon=this.hon0;[this.x,this.z]=this.dan[0].p;this.y=this.y0;this.t1=t;this.sora=false}return super.step(t-this.t1,dt)}
  this.hon=0;const w=this.oku(dt),e=this.e,s=this.s;this.yw=w;let a=s<1?e.a:e.n||e.a,tt=TOKI-e.t-(s<1||!e.n?0:e.d||0)+(e.o||0),want=w;const hima=!e.h&&!e.isogu&&!(s<1&&e.d);this.tefu=0;
  /* ふれられた時：手があいていれば、はねて手をふる。仕事中なら、手は止めずに、こちらを見る */
  if(this.yobu){const y=(performance.now()-this.yobu)/1000;if(y>=0&&y<1.5){want=0;if(hima){a=y<.95?'tobu':'tefuri';tt=y}}else if(y>=1.5)this.yobu=0}
  if(this.sasou>performance.now()&&!this.sora){a='tefuri';want=0;tt=TOKI}
  let d=want-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*Math.min(1,dt*(e.isogu?16:9));this.ko.pose(dt,a,tt,this.ph,e.look||0)}}
/* 羽のある子：決めた点をなめらかに飛ぶ。kiri をすぎると、いつもの道（Tobu）へ */
class Hakobiya extends Tobu{constructor(k,u,ten,T,o){super(k,u,ten,T);Object.assign(this,o)}
 step(t,dt){if(TOKI>90)return super.step(t,dt);const S=this.S,T=TOKI;let i=0;while(i<S.length-2&&S[i+1][0]<=T)i++;const[a,p]=S[i],[b,q]=S[i+1],s=sm((T-a)/(b-a)),w=this.pos(...p.map((v,j)=>v+(q[j]-v)*s));const m=sm((T-this.kiri)/2.4);
  if(m>0){super.step(t,dt);const v=[this.x,this.y,this.z];[this.x,this.y,this.z]=w.map((c,j)=>c+(v[j]-c)*m);return}
  const vx=w[0]-this.x,vz=w[2]-this.z,l=Math.hypot(vx,vz);let y=l>1e-4?Math.atan2(vx,vz):0;y=clamp(y,-1.25,1.25)*clamp(l/.004,0,1);this.yaw+=(y-this.yaw)*Math.min(1,dt*5);[this.x,this.y,this.z]=w;this.ko.pose(dt,'kakeru',T,0,0)}}
/* お祝いの葉。投げ上げられ、ひらひら落ちて、足もとに残り、やがて消える */
class Mai{constructor(L,u){this.L=L;this.u=u}step(){}
 katati(){const T=TOKI-KK,o=[];if(T<0||T>9.5)return o;for(const l of this.L){const s=T-l.t;if(s<0)continue;const k=2.3,g=(1-Math.exp(-k*s))/k;let y=l.p[1]+l.v[1]*g-l.vt*Math.max(0,s-.25),f=1;const y0=.004;if(y<y0){y=y0;f=0}const q=f?s:(l.p[1]+l.v[1]/k)/l.vt,e=sm((9.2-l.k-T)/.6)*sm(s/.12);if(e<=.01)continue;
   o.push(['mai_'+l.c,gyo(l.p[0]+l.v[0]*g+f*.022*Math.sin(q*2.6+l.k*9),y,l.p[2]+l.v[2]*g+f*.016*Math.cos(q*2.1+l.k*7),f*(l.r*q*2.2),l.r*q+l.k*6,f*.8*Math.sin(q*3+l.k*5),this.u*(4+2*l.k)*e),1])}return o}}
/* 1 粒＝1 bit＝約 1.26cm。大人のこびっとは 24 粒＝約 30cm */
/* 段取り：だれが・どの石を・いつ。sp＝スマホ（二段）。返す＝石の動き I と、働き手の予定 */
const dandori=(sp,L,LJ,N0,pos,TN,ue)=>{
 /* 投げ手・運び手の組。t0＝始め ma＝間 at＝立つ所 yama＝石の山 st＝[字, 横, 段]の順。字は 0〜10（H e l l o w o r l d !） */
 const KM=sp?[
  {k:'akari',t0:.30,ma:.60,at:[-9.6,6.6],yama:[-7.2,7.6],st:[[0,4,4],[1,0,3],[0,4,5],[1,4,3],[0,0,6],[1,1,4],[1,2,4],[0,4,6],[1,3,4]]},
  {k:'fumi',t0:.55,ma:.66,at:[3.4,6.2],yama:[1.0,7.0],st:[[2,0,4],[4,0,3],[2,0,5],[4,4,3],[4,1,4],[2,0,6],[4,2,4],[4,3,4]]},
  {k:'katari',t0:.42,ma:.62,at:[10.2,6.4],yama:[7.8,7.4],st:[[9,4,3],[9,1,4],[10,0,4],[9,4,4],[9,2,4],[10,0,5],[9,4,5]]},
  {k:'megane',t0:.15,ma:.62,at:[-3.2,9.4],yama:[-5.6,10.4],st:[[5,0,3],[6,0,3],[5,4,3],[6,4,3],[6,1,4],[5,0,4],[6,2,4],[5,4,4],[6,3,4]]}]
 :[{k:'akari',t0:.28,ma:.62,at:[-23.0,4.0],yama:[-20.6,5.0],st:[[0,4,4],[1,0,3],[0,4,5],[1,4,3],[0,0,6],[1,1,4],[1,2,4],[0,4,6],[1,3,4]]},
  {k:'mimi',t0:.50,ma:.74,at:[-14.3,4.2],yama:[-12.1,5.2],st:[[2,0,4],[3,0,3],[2,0,5],[3,0,4],[3,0,5],[2,0,6],[3,0,6]]},
  {k:'fumi',t0:1.75,ma:.76,at:[-4.6,3.9],yama:[-2.6,4.7],st:[[4,0,3],[4,4,3],[4,1,4],[4,2,4],[4,3,4]]},
  {k:'ame',t0:.35,ma:.62,at:[6.2,4.0],yama:[4.0,4.9],st:[[5,0,3],[6,0,3],[6,4,3],[5,4,3],[6,1,4],[5,0,4],[6,2,4],[5,4,4],[6,3,4]]},
  {k:'katari',t0:.42,ma:.66,at:[20.3,3.9],yama:[22.6,4.8],st:[[9,4,3],[9,1,4],[10,0,4],[9,4,4],[9,2,4],[10,0,5],[9,4,5]]}];
 const key=(i,x,y)=>i+','+x+','+y,JBm=i=>JB[LJ[i].c],iroi=(i,x,y)=>JBm(i).find(q=>q[0]===x&&q[1]===y)[2],S=[],SAI=[]/* 最後の一つずつ */,mi=new Map,Q={},ki=k=>Q[k]||=[],F=sp?.48:.42;
 const slot=(i,x,y)=>[LJ[i].x+x+.5,LJ[i].y+y,0],hi=(p,q)=>[p[0]-q[0],p[2]-q[2]];
 /* 山：下から並べ、上から取る。少しずつ、そろっていない */
 const YA=[[-.62,0,-.55],[.5,0,-.6],[-.55,0,.55],[.6,0,.5],[0,1,-.05],[1.75,0,.1],[1.15,1,0],[-1.7,0,.2],[-1.05,1,.1]],yama=(o,n)=>{const q=YA[n];return[o[0]+q[0],q[1],o[1]+q[2]]},mura=n=>((n*37)%11-5)*.035;
 const ishi=(i,x,y,o)=>{const s={i,x,y,...o};S.push(s);mi.set(key(i,x,y),s);return s};
 for(const m of KM){const n=m.st.length,e=ki(m.k);m.st.forEach(([i,x,y],j)=>{const p=slot(i,x,y),t=m.t0+j*m.ma,far=Math.hypot(p[0]-m.at[0],(p[1]-3)*.9),r=t+.38,f=F+.013*far+(p[1]>8?.1:0);
   const yp=m.yama[0]>m.at[0]?.95:-.95,yt=clamp((p[0]-m.at[0])*.3,-1.35,1.35)||.4;
   const s=ishi(i,x,y,{te:m.k,t0:t,r,t2:r+f,yp:yama(m.yama,n-1-j),mu:mura(j*3+i)}),E=[{t,a:'nage',yaw:yp,isogu:1},{t:t+.17,a:'nage',o:.17,yaw:yt,isogu:1}];e.push(...E);if(j===n-1&&m.k!=='katari')SAI.push([s,E,f])});m.end=m.t0+(n-1-(m.k==='katari'?0:1))*m.ma+.75;e.push({t:m.end,a:'aizu',yaw:.3})}
 /* 歩いて運ぶ人（PC：碧は r へ。スマホ：トキは二つ目の l へ）。最初の一つは、もう手に持っている */
 const hk=sp?{k:'toki',yama:[2.4,11.4],at:[4.6,10.8],v:44,st:[[8,0,4,5.4,8.6],[7,2,4],[8,0,5],[7,3,4],[7,4,3],[8,0,6],[9,4,6]],from:[2.6,10.8]}:{k:'aoi',yama:[11.2,5.4],at:[13.3,4.7],v:44,st:[[7,1,3,14.2,1.55],[7,2,4],[7,3,4],[7,4,3,17.2,1.55],[9,4,6]],from:[11.4,3.6]};
 {const e=ki(hk.k);let t=0,p=[hk.from[0],0,hk.from[1]];hk.st.forEach(([i,x,y,X,Z],j)=>{const n=hk.st.length;if(X==null){/* その場から投げる */const w=slot(i,x,y),s=ishi(i,x,y,{te:hk.k,t0:t,r:t+.38,t2:t+.38+F+.05,yp:yama(hk.yama,n-1-j),mu:mura(j+2)}),E=[{t,a:'nage',yaw:-.95,isogu:1},{t:t+.17,a:'nage',o:.17,yaw:.5,isogu:1}];e.push(...E);if(j===n-1){SAI.push([s,E,F+.05]);return}e.push({t:t+.66,a:'tatsu',yaw:-.6});t+=.72;return}const q=[X,0,Z],d=Math.hypot(q[0]-p[0],q[2]-p[2])*8/hk.v,w=slot(i,x,y),oku=!sp&&y===3,s=ishi(i,x,y,{te:hk.k,yp:yama(hk.yama,Math.max(0,n-1-j)),mu:mura(j+2)});
   if(j){e.push({t,a:'hirou',yaw:-.9,isogu:1});s.t0=t+.05;s.hiro=1;t+=.5}else{s.t0=-9;s.hiro=1}
   e.push({t,a:'motsuaruku',to:q,d,n:'motsu',isogu:1});t+=d;const yw=clamp((w[0]-X)*.5,-.8,.8)+(oku?2.35:0);
   if(oku){e.push({t,a:'tsumu',yaw:yw,isogu:1});s.r=t+.26;s.t2=t+.52;s.oku=1;t+=.85}else{e.push({t,a:'nage',o:.12,yaw:yw||.5,isogu:1});s.r=t+.26;s.t2=s.r+F+.12;t+=.62}
   if(j<n-1){const b=[hk.at[0],0,hk.at[1]],dd=Math.hypot(b[0]-X,b[2]-Z)*8/58;e.push({t,a:'hashiru',to:b,d:dd,n:'tatsu'});t+=dd;p=b}});e.push({t,a:'aizu',yaw:.4});hk.end=t}
 /* 空の便：石を下げて飛び、l の上に、そっと置く */
 const tb=sp?[['hachi',[3,0],[[4,.5],[5,3.0],[6,5.3]],[5.4,6.2]]]:[['hachi',[8,0],[[3,.55],[5,3.35]],[16.4,3.4]],['koumori',[8,0],[[4,1.95],[6,4.75]],[17.9,2.9]]],TB={};
 for(const[k,[i,x],l,b]of tb){const e=TB[k]=[];l.forEach(([y,t],j)=>{const w=slot(i,x,y),ym=yama(b,l.length-1-j),s=ishi(i,x,y,{te:k,tobi:1,yp:ym,mu:mura(j+5)}),up=w[1]+2.6;if(!j){e.push([-1,[w[0]-2.4,up-.4,2.4]]);s.t0=-9}else{e.push([t-1.65,[ym[0],ym[1]+1.05,ym[2]]]);s.t0=t-1.65;e.push([t-.75,[w[0]-.5,up,1.6]])}
   e.push([t-.3,[w[0],w[1]+1.55,0]],[t,[w[0],w[1]+1.04,0]],[t+.12,[w[0],w[1]+1.1,0]],[t+.55,[w[0]+1.2,up+.6,1.6]]);s.r=t;s.t2=t})}
 const de=Math.max(...S.filter(s=>!SAI.some(q=>q[0]===s)).map(s=>s.t2));
 /* 最後の一つ：カメのノコが、はじめからずっと背中にのせて、ゆっくり運んでくる。カタリが受けとって、「!」のてっぺんへ */
 const [bi,by]=[10,6],kx=sp?10.9:26.6,kz=sp?11.2:7.0,kt=Math.max(KM.find(m=>m.k==='katari').end-.05,de-1.5),ks=kx-(sp?5.5:9.2)*kt/5.35,K1=[kx-1.9,0,kz-.9],tn=kt+.5,s9=ishi(bi,0,by,{te:'katari',kame:1,yp:[kx,0,kz],t0:tn+.02,r:tn+.52,mu:0});s9.t2=s9.r+.78;KK=s9.t2+.06;for(const[s,E,f]of SAI){/* 着く時を、ぜんぶ同じに */const t=s9.t2-(s.i===0?.46:0)-f-.38,d=t-s.t0;s.t0=t;s.r=t+.38;s.t2=t+.38+f;for(const q of E)q.t+=d}
 ki('kame').push({t:-1,a:'aruku',to:[ks,0,kz],yaw:1.15},{t:0,a:'aruku',to:[kx,0,kz],d:kt,n:'tatsu'},{t:tn+.6,a:'tatsu',yaw:.5});
 {const e=ki('katari'),m=KM.find(m=>m.k==='katari'),d=Math.max(.3,kt+.32-m.end);e.splice(e.findIndex(q=>q.a==='aizu'),1);e.push({t:m.end,a:'hashiru',to:K1,d,n:'tatsu',yaw:null},{t:tn-.1,a:'hirou',yaw:1.1,isogu:1},{t:tn+.28,a:'nage',o:.14,yaw:.8,isogu:1})}
 /* 石をのせて走るクン。積んで、おろして、もう一つ */
 const ex=(k,i,x,y)=>mi.get(key(i,x,y));
 {const e=ki('inu'),A=sp?[-11.4,0,12.2]:[-17.5,0,7.6],B=sp?[-7.6,0,12.0]:[2.4,0,6.6],C=sp?[-10.8,0,13.6]:[-3.0,0,7.4],a=sp?ex(0,5,0,4):ex(0,6,3,4),c=sp?ex(0,6,2,4):ex(0,5,4,4),V=sp?64:96,d1=Math.hypot(A[0]-B[0],A[2]-B[2])*8/V,d2=Math.hypot(C[0]-B[0],C[2]-B[2])*8/V,t1=.1+d1,t2=t1+.55,t3=t2+d2+.55,t4=t3+d2;
  e.push({t:-1,a:'tatsu',to:A,yaw:1.2},{t:.1,a:'hashiru',to:B,d:d1,n:'tatsu'},{t:t2,a:'hashiru',to:C,d:d2,n:'tatsu'},{t:t3,a:'hashiru',to:B,d:d2,n:'tatsu'},{t:t4+.45,a:'suwaru',yaw:.4});a.no=['inu',-9,t1+.12];c.no=['inu',t2+d2+.25,t4+.12];c.yp0=[C[0]+(sp?-.4:1.6),0,C[2]+(sp?-1.5:.2)]}
 /* 指図する人（PC）：離れて見て、手で合図。クンの背中に石をのせる */
 if(!sp){ki('megane').push({t:-1,a:'nozoku',to:[-1.0,0,9.1],yaw:-.5},{t:1.1,a:'aizu',yaw:-.35},{t:2.3,a:'hirou',yaw:-1.1},{t:3.0,a:'tefuri',yaw:.1},{t:4.0,a:'nozoku',yaw:.7},{t:4.9,a:'aizu',yaw:.5});
  /* 押す人：フミが、石を一つ、地面をすべらせてくる */
  const p=ex(0,4,3,4),f=ki('fumi');f.push({t:-1,a:'osu',to:[-9.8,0,4.6],yaw:1.45},{t:0,a:'osu',to:[-4.8,0,4.7],d:1.35,n:'tatsu',yaw:1.45},{t:1.35,a:'hashiru',to:[-4.6,0,3.9],d:.25});p.osu=[1.35,'fumi'];p.yp=yama([-2.6,4.7],0)}
 else{ki('ame')}
 for(const m of KM)if(!(m.k==='fumi'&&!sp))ki(m.k).push({t:-2,a:'motsu',to:[m.at[0],0,m.at[1]],yaw:m.yama[0]>m.at[0]?.8:-.8});
 ki(hk.k).push({t:-2,a:'motsu',to:[hk.from[0],0,hk.from[1]],yaw:1});
 /* 字の上の子：石が足の下に来たら、ひょいとはねて、のる。to＝その石のあとで移る所 */
 const NO=sp?{kaze:{i:0,x:2.5,y:4,te:1},yuzu:{i:1,x:2.5,y:3,to:{'4,3':[4.5,4],'3,4':[2.5,5]}},nae:{i:2,x:.7,y:4},mimi:{i:4,x:2.5,y:1,to:{'4,3':[4.5,4],'3,4':[2.5,5]}},kaeru:{i:5,x:.6,y:3},aoi:{i:7,x:.5,y:5,to:{'3,4':[2.6,5]}},ame:{i:6,x:2.5,y:1,to:{'4,3':[4.5,4],'3,4':[2.5,5]}}}
 :{toki:{i:0,x:2.5,y:4,te:1},yuzu:{i:1,x:2.5,y:3,to:{'4,3':[4.5,4],'3,4':[2.5,5]}},nae:{i:2,x:.7,y:4},kaeru:{i:5,x:.6,y:3},kinoko:{i:9,x:4.5,y:3,to:{'2,4':[2,5]}},kaze:{i:10,x:.5,y:4}};
 for(const k in NO){const r=NO[k],e=ki(k);let c=r.x,y=r.y;const P=(x,y)=>[LJ[r.i].x+x,LJ[r.i].y+y,0];r.p0=P(c,y);e.push({t:-2,a:r.te?'aizu':'tefuri',to:r.p0,yaw:sp?.1:.15});
  const l=S.filter(s=>s.i===r.i).sort((a,b)=>a.t2-b.t2);let last=-1;for(const s of l){const yo=clamp((s.yp[0]-P(c,0)[0])*.12,-.7,.7);
   if(r.te){/* 受けとって、となりの柱へ積む */const g=s.t2;s.uke=k;s.t2=g+.46;s.g=g;const sd=s.x+.5<c?-1:1;if(g-.3>last)e.push({t:g-.3,a:'sasage',yaw:.35});e.push({t:g+.04,a:'tsumu',yaw:sd*1.15,isogu:1},{t:g+.74,a:'aizu',yaw:.3});last=g+.74;continue}
   if(Math.floor(c)===s.x&&s.y===y){e.push({t:s.t2-.22,a:'haneru',to:P(c,++y),d:.46,h:1.45,n:'tatsu',yaw:yo});last=s.t2+.24}
   const m=r.to?.[s.x+','+s.y];if(m){const t=Math.max(last,s.t2+.12);e.push({t,a:'haneru',to:P(m[0],m[1]),d:.42,h:1.5,n:'tatsu'});[c,y]=m;last=t+.42;r.P=P(c,y)}}
  r.owari=last;r.P=P(c,y);if(last+1.2<kt-.3)e.push({t:last+.1,a:'tobu',yaw:.05},{t:last+1.15,a:k==='yuzu'?'suwaru':'tefuri',yaw:.2})}
 /* 最後の一つを、みんなで見守る */
 const BX=LJ[10].x,Tw=kt-.15;for(const k in Q)if(k!=='kame'&&k!=='katari'){const e=Q[k],r=NO[k],x=r?r.P[0]:e.reduce((a,b)=>b.to&&b.t<=Tw&&b.t>=a.t?b:a,{t:-9}).to[0];let t=Tw+((x+30)%7)*.03;for(const q of e)if(q.t<KK-2&&q.t+(q.d||0)>t)t=q.t+(q.d||0)+.02;
  if(k==='kaze'&&!sp){const q=e.find(q=>q.a==='haneru'&&q.t>KK-1);if(q){q.h=1.9;q.yaw=.05;q.n='banzai'}e.push({t,a:'sasage',yaw:-.35});continue}
  e.push({t,a:['tatsu','bonyari','tatsu','nozoku'][Math.abs(x|0)%4],yaw:clamp((BX-x)*.09,.25,1.15)})}
 return{S,Q,NO,TB,KM,hk,de}};
/* 背景の道は動かないので、子も画面にとめて、いつも道の上に立たせる。送ったら、題字は溶けて消え、章の子は左右へ走って去る */
const d0=yo&&dai(yo,'position:fixed;left:0;top:0;width:100%;height:100vh;height:100svh;z-index:1',(w,h)=>{const sp=SPq.matches;A={};const cam=kamera({al:.97,ex:1.05,mi:1,hiro:.5},w,h),[cx,hy,f]=cam.cam,/*sp_shita*/D1=f*1.6/(h*(sp?.845:.925)-hy),kk=sp?Math.min(1,D1/(f*BIT*8*28.8/(w*.93))):1,b=BIT*8*kk,u=BIT*kk,D=Math.max(f*b*(sp?28.8:57.5)/(w*(sp?.93:.83)),D1),zt=D-cam.Z,R=sp?1e4:D*2.7;
 /* 字の並び：PC は一列をゆるい弧に、スマホは棚をはさんで二段に。ブロックひとつが 8 粒＝1 byte */
 const L=[],retsu=(s,y)=>{let x=0;const l=[];for(const c of s){if(c===' '){l.push({c,x:x+.3,y});x+=5;continue}if(c==='!')x+=.6;l.push({c,x,y});x+=JW[c]+1}const W=x-1;for(const q of l){q.x-=W/2;L.push(q)}return W};
 const TN=8.55;if(sp){retsu('Hello',TN+.62);retsu('world!',0)}else retsu('Hello world!',0);
 const at=(x,y)=>{const a=x*b/R;return sp?[x*b,y*b,-zt]:[R*Math.sin(a),y*b,-zt+R*(1-Math.cos(a)),-a]},LJ=L.filter(q=>q.c!==' ');LJ.forEach((q,i)=>q.iro=IRO[i]);
 /* 石の数で測った場所 [横, 高さ, 手前] ⇄ 景色のなかの場所 */
 const pos=(X,Y,Z)=>{if(sp)return[X*b,Y*b,-zt+Z*b];const a=X*b/R,r=R-Z*b;return[r*Math.sin(a),Y*b,-zt+R-r*Math.cos(a)]},gyaku=(x,z)=>{if(sp)return[x/b,0,(z+zt)/b];const c=-zt+R,r=Math.hypot(x,c-z);return[Math.atan2(x,c-z)*R/b,0,(R-r)/b]};
 const iki=(X,Y)=>{const d=f*1.6/(h*Y-hy);return[(w*X-cx)*d/f,cam.Z-d]},T=(a,y,b,y2,t=4,ma=5)=>[{t:0,a,yaw:y},{t,a:b,yaw:y2},{t:t+2.4,a,yaw:y*.6,ma}];
 /* くつろぐ場面：だれが、どこで。字の上＝[字, 横, 段]、手前＝画面の割合 */
 const KU={yuzu:[[1,2.5,5],[{t:0,a:'suwaru',yaw:.5},{t:7,a:'tefuri',yaw:.1},{t:9.4,a:'suwaru',yaw:-.3,ma:5}]],nae:[[2,.7,7],[{t:0,a:'yomu',yaw:.2,ma:9}],{hon:1}],mimi:[[4,2.5,5],[{t:0,a:'suwaru',yaw:.15},{t:4,a:'bonyari',yaw:.2},{t:8,a:'suwaru',yaw:.1,ma:4}]],kaeru:[[5,.6,5],[{t:0,a:'tatsu',yaw:.3},{t:3,a:'tobu',yaw:.1},{t:4,a:'tatsu',yaw:-.3},{t:8,a:'tobu',yaw:-.2},{t:9,a:'tatsu',yaw:.2,ma:3}]],
 ...(sp?{kaze:[[0,2.5,4],T('tatsu',.15,'banzai',.05,5,3)],aoi:[[7,2.6,5],T('tatsu',-.2,'tefuri',-.05,3)],ame:[[6,2.5,5],[{t:0,a:'suwaru',yaw:-.25},{t:5,a:'tenohira',yaw:-.15},{t:9,a:'suwaru',yaw:-.3,ma:4}]],
  inu:[iki(.44,.955),[{t:0,a:'kagu',yaw:-1.1},{t:.2,to:iki(.32,.955),v:.09,a:'kagu',ato:'suwaru',yaw:-.4},{t:9,to:iki(.44,.955),v:.16,a:'kagu',ato:'suwaru',yaw:-.35,ma:6}]]}
 :{toki:[[0,2.5,4],[{t:0,a:'ashibura',yaw:.12},{t:6,a:'suwaru',yaw:.25,ma:5}]],ame:[[6,2.5,5],[{t:0,a:'tenohira',yaw:-.15},{t:5,a:'suwaru',yaw:-.25,ma:7}]],aoi:[[7,2.6,5],T('tatsu',-.2,'tefuri',-.05,3)],kinoko:[[9,2,5],T('tatsu',-.2,'tefuri',-.1,5,4)],kaze:[[10,.5,7],T('tatsu',-.35,'banzai',-.1,6,4)],
  inu:[iki(.56,.925),[{t:0,a:'kagu',yaw:-1.1},{t:.2,to:iki(.50,.925),v:.09,a:'kagu',ato:'suwaru',yaw:-.4},{t:9,to:iki(.56,.925),v:.16,a:'kagu',ato:'suwaru',yaw:-.35,ma:6}]],megane:[iki(.215,.935),[{t:0,a:'nozoku',yaw:.5},{t:5,a:'aizu',yaw:.2},{t:8,a:'nozoku',yaw:.7,ma:3}]],
  kame:[iki(.80,.925),[{t:0,a:'tatsu',yaw:-1.1},{t:.2,to:iki(.72,.925),v:.035,a:'aruku',ato:'tatsu',yaw:-.5},{t:14,to:iki(.80,.925),v:.035,a:'aruku',ato:'tatsu',yaw:-.4,ma:14}]]})};
 const J=dandori(sp,L,LJ,0,pos,TN),{Q,NO,S,TB}=J,Tk=KK,ow=TOKI>90;
 /* お祝い。輪になって踊る人・字の上で踊る人・字へ飛びのる人。それから、いつもの所へ */
 const WA=sp?{c:[0,9.6],r:[7.2,3.8],m:['fumi','katari','toki','inu','megane','akari']}:{c:[-1.8,5.5],r:[7.6,3.1],m:['ame','fumi','megane','inu','akari','mimi']},wt=1.25+(sp?.1:.35),wo=sp?5.6:5.2,om=.95,nuke=sp?{}:{mimi:3.3,ame:3.5,aoi:1.9},ODO=['banzai','odoru','tobu','odoru','tefuri','banzai'];
 const ima=k=>Q[k].filter(q=>q.to).reduce((a,b)=>b.t>=a.t?b:a).to,kaku_=WA.m.map(k=>{const p=ima(k);return[k,Math.atan2((p[0]-WA.c[0])/WA.r[0],(p[2]-WA.c[1])/WA.r[1])]}).sort((a,b)=>a[1]-b[1]);WA.m=kaku_.map(q=>q[0]);WA.a=kaku_.reduce((s,q,i)=>s+q[1]-i/kaku_.length*TAU,0)/kaku_.length;
 let n=0;for(const k in Q){const e=Q[k],ku=KU[k],no=ku&&ku[0].length===3,ko=(p=>p.to)(e.filter(q=>q.to).reduce((a,b)=>b.t>=a.t?b:a)),i=n++,Z=.05+Math.abs(LJ[10].x-ko[0])*.012,y0=((i*7)%5-2)*.12;let t=Tk+Z,p=ko;
  const E=(t,a,o={})=>e.push({t,a,...o}),hashi=(t,q,v=92,o={})=>{const d=Math.max(.15,Math.hypot(q[0]-p[0],q[2]-p[2])*8/v);E(t,'hashiru',{to:q,d,n:'tatsu',...o});p=q;return t+d};
  E(t,'banzai',{yaw:y0});const wi=WA.m.indexOf(k),q3=no?[LJ[ku[0][0]].x+ku[0][1],LJ[ku[0][0]].y+ku[0][2],0]:ku?gyaku(...ku[0]):null;let end=Tk+5.9+(i*5%7)*.16;
  if(wi>=0){const a0=WA.a+wi/WA.m.length*TAU,wa=T=>{const a=a0+om*(T-Tk-wt);return[WA.c[0]+WA.r[0]*Math.sin(a),0,WA.c[1]+WA.r[1]*Math.cos(a)]};const g=wa(Tk+wt+.75),d0_=Math.hypot(g[0]-p[0],g[2]-p[2])*8,ts=Tk+.75+Z;e.push({t:ts,a:'hashiru',to:g,d:Math.min(Tk+wt+.75-ts,Math.max(.4,d0_/70)),n:'tobu'});let o=wo;if(nuke[k]){/* 行き先に近い側へ来た時に、輪をぬける */const sg=Math.sign(q3[0]-WA.c[0]);let m=-9;for(let v=2.9;v<4.7;v+=.1){const c=(wa(Tk+v)[0]-WA.c[0])*sg-(v-2.9)*.6;if(c>m){m=c;o=v}}}e.push({t:Tk+wt+.75,a:'odoru',wa,d:o-wt-.75,n:'odoru'});p=wa(Tk+o);t=Tk+o}
  else if(!nuke[k]){if(k==='katari'&&!sp)hashi(Tk+1.0,[22.4,0,3.4],60);for(let j=0,s=t+1.15+(i%3)*.12+(k==='katari'&&!sp?.8:0);s<end-.5;j++,s+=1.05+(i*3+j)%3*.12)E(s,ODO[(i+j)%6],{yaw:y0*(j%2?-1:1)});t=end}
  if(nuke[k]){/* 字の下へ走って、うれしくて、てっぺんまで、ひとっとび */if(wi<0)t=Tk+nuke[k];t=hashi(t,[q3[0],0,2.3],96);E(t,'banzai',{yaw:0});t+=.42;E(t,'haneru',{to:q3,d:.72,h:3,n:'banzai',yaw:0});E(t+1.6,'odoru',{yaw:.1});end=Math.max(end,t+2.5)}
  else if(!no&&q3){t=hashi(t+.1,q3,k==='kame'?20:58,{a:k==='kame'?'aruku':k==='inu'?'hashiru':'aruku'});end=t+.05}
  else if(!ku){/* 手伝いに来た子は、手をふって、画面の外へ帰る */E(t,'tefuri',{yaw:0});t+=k==='kame'?.2:.9+(i%3)*.25;const s=sp?(p[0]<0||k==='kame'&&0?-1:1):(p[0]<-3?-1:1),V=(w*(s<0?0:1)-cx),zz=sp?clamp(p[2],2.4,12):k==='katari'?3.4:9.2,dd=D-zz*b,X=V*dd/f/b+s*2.2;if(Math.abs(zz-p[2])>1)t=hashi(t,[p[0]+s*4,0,zz],74,{n:'hashiru'})-.001;t=hashi(t,[X,0,zz],k==='kame'?26:74,{a:k==='kame'?'aruku':'hashiru'});end=t}
  J[k]={end,ku,no,q3}}
 const K=[];for(const k in Q){const{end,ku,no}=J[k];if(ow&&!ku)continue;let dan=[{t:0,p:[0,0],a:'tatsu'}],y0=0,o={};if(ku){const[p,d,x]=ku;dan=d;Object.assign(o,x);if(no){const q=LJ[p[0]],v=at(q.x+p[1],q.y+p[2]);dan[0].p=[v[0],v[2]];y0=v[1]}else dan[0].p=p}
  const q=new Shokunin(k,u,dan,{...o,S:Q[k],pos,y0,y:y0,kiri:ku?end:1e9,saru:ku?0:end});K.push(A[k]=q)}
 K.sort((a,b)=>a.k<b.k?-1:1);
 A.aruku=A.inu;A.kiku=A.mimi;A.yomu=A.nae;
 /* ブンの道は、だれの顔よりも上 */
 const mich=(sp?[[-7,20.4,1],[2,21.6,-1],[9,20.6,1],[1,20,1]]:[[-4,11.6,0],[6,12.6,-1],[15,11.8,0],[8,11.2,.6],[2,11.4,.4]]).map(([x,y,z])=>[x*b,y*b,zt-z*b]);
 for(const k in TB){if(ow&&k!=='hachi')continue;const e=TB[k],l=e.at(-1),x=l[1][0],s=k==='hachi'?1:-1,yy=sp?19.5:10.5;e.push([Tk-.9,[x+s*1.5,yy,1.5]]);for(let j=0;j<6;j++)e.push([Tk+.5+j*1.0,[x-3+s*3.4*(j%2?1:-1),yy+(j%3)*.8-.4,1.5+(j%2)]]);const saru=k!=='hachi';if(saru)e.push([Tk+8.6,[(w-cx)*D/f/b+4,yy+6,1]]);K.push(A[k]=new Hakobiya(k,u,mich,13,{S:e,pos,kiri:saru?1e9:Tk+5.2,saru:saru?Tk+8.5:0}))}
 /* 石の動き。はじめから積んである石は、そのまま */
 const N3=(q,c)=>[c[0],c[1]+4*u,c[2]],lerp=(a,b,s)=>a.map((v,j)=>v+(b[j]-v)*s),nose=q=>{const c=Math.cos(q.yaw),s=Math.sin(q.yaw),k=q.k==='kame'?[8,-1]:[9,-2];return[q.x+s*k[1]*u,(q.y||0)+(k[0]+(q.ko.mz||0)+(q.ko.uz||0))*u+4*u,q.z+c*k[1]*u]},I=[],mi=new Set;
 for(const s of S){mi.add(s.i+','+s.x+','+s.y);const q=A[s.te],g=LJ[s.i],a=at(g.x+s.x+.5,g.y+s.y+.5),c=JB[g.c].find(v=>v[0]===s.x&&v[1]===s.y)[2],Y=pos(s.yp?.[0]??0,(s.yp?.[1]??0)+.5,s.yp?.[2]??0),yaw=a[3]||0;
  const oku=(T)=>{/* 置いた時に、少しはずんで、落ちつく */const e=T-s.t2,v=e<.5?Math.abs(Math.sin(e*Math.PI/.15))*.16*Math.exp(-e*8)*b:0;return[a[0],a[1]+v,a[2],0,yaw,e<.4?Math.sin(e*26)*.05*Math.exp(-e*9):0,1]};
  const I0=T=>{/* 山にある時。運んでくる者がいれば、その背中や、手の先 */if(s.no&&T<s.no[2]){const[k,t0,t1]=s.no;if(T>=t0||t0<0){const n=nose(A[k]),z=t0<0?1:sm((T-t0)/.22);if(z<1){const m=pos(s.yp0[0],.5,s.yp0[2]);return[...lerp(m,n,z).map((v,j)=>j===1?v+Math.sin(z*Math.PI)*b*.5:v),0,A[k].yaw,0]}return[...n,0,A[k].yaw,0]}const m=pos(s.yp0[0],.5,s.yp0[2]);return[...m,0,s.mu*3,0]}
    if(s.no&&T<s.no[2]+.3){const z=sm((T-s.no[2])/.3),m=lerp(nose(A[s.no[0]]),Y,z);m[1]+=Math.sin(z*Math.PI)*b*.7;return[...m,0,s.mu*z,0]}
    if(s.osu&&T<s.osu[0]+.3){const p=A[s.osu[1]],m=pos(p.P3?p.P3[0]+1.12:0,.5,p.P3?p.P3[2]:0),z=sm((T-s.osu[0])/.3);if(T<s.osu[0]){s.m0=m;return[...m,0,.05,0]}return[...lerp(s.m0||m,Y,z),0,s.mu*z,0]}
    return[...Y,0,s.mu,0]};
  const mochi=T=>N3(q,UGOKI.te(q,8)),atama=()=>N3(q,UGOKI.te(q,8,1));
  s.f=T=>{if(T>=s.t2)return oku(T);if(T<s.t0)return s.kame?[...nose(A.kame),0,A.kame.yaw,0]:I0(T);
   if(s.tobi){const n=[q.x,q.y-4*u,q.z],z=s.t0<0?1:sm((T-s.t0+.02)/.12);return[...lerp(Y,n,z),0,lerp([s.mu],[yaw],sm((T-s.r+.5)/.4))[0],0]}
   if(T<s.r){const e=T-s.t0,l=s.r-s.t0;let p;if(s.hiro){const c=mochi(T),z=s.t0<0?1:sm((e-.08)/.34);p=lerp(Y,c,z);const w=sm((T-s.r+.22)/.2);if(w>0)p=lerp(p,atama(),w)}else{const M=s.kame?nose(A.kame):Y,z=sm((e-.05)/.13),v=sm((e-l+.16)/.15);p=lerp(lerp(M,mochi(T),z),atama(),v)}return[...p,0,q.yaw,0]}
   /* 空の中：手を出た所から、字の上へ。上から降りてくる */
   const te=s.te0?s.te0:null;if(!s.p0){const p=q.P3,m=pos(p[0],(p[1]||0),p[2]);s.p0=[m[0],m[1]+27*u*(q.k==='nae'?.8:1),m[2]]}
   const go=s.g??s.t2,G=s.uke?N3(0,UGOKI.te(A[s.uke],8,1)):a;
   if(s.uke&&T>=s.g){const z=sm((T-s.g-.08)/.36),m=lerp(G,a,z);m[1]+=Math.sin(z*Math.PI)*b*.25;return[...m,0,A[s.uke].yaw*(1-z)+yaw*z,0]}
   const z=clamp((T-s.r)/(go-s.r),0,1),up=(G[1]-s.p0[1])/b,hh=s.oku?.12:Math.max(1.15,Math.abs(up)*.34+.9)+(s.kame?1.1:0),m=lerp(s.p0,G,z);m[1]+=4*hh*b*z*(1-z);const yy=z*z*(3-2*z);return[...m,-Math.PI/2*yy*(s.oku?0:s.kame?4:2),q.yaw*(1-yy)+yaw*yy,0]};
  I.push({i:s.i,n:'blk'+c,f:s.f,s})}
 LJ.forEach((g,i)=>{for(const[x,y,c]of JB[g.c]){if(mi.has(i+','+x+','+y))continue;const p=at(g.x+x+.5,g.y+y+.5),r=[p[0],p[1],p[2],0,p[3]||0,0,1];I.push({i,n:'blk'+c,f:()=>r,x,y})}});
 for(const s of I)s.i=L.indexOf(LJ[s.i]);
 {/* 「!」の点の上は、仕上がるまで、木のつっかえ棒で支える */const g=LJ[10],p=at(g.x+.5,g.y+1.5);I.push({i:L.indexOf(g),n:'tsukkai',f:()=>[p[0],p[1],p[2],0,p[3]||0,0,1]})}
 MJ=new Moji(L,b,(x,y)=>{const p=at(x,y);return[p[0],p[1],p[2],p[3]||0]},I);const ita=sp?[new Mono('ita',0,()=>[0,TN*b,-zt,0,0,0,b])]:[];
 /* 舞う葉：手もとから投げ上げる分と、上から降る分 */
 const mai=[];if(!ow){const R=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)},m=sp?30:46,W2=sp?14:29;for(let i=0;i<m;i++){const te=i%3<2,x=(R(i,1)-.5)*2*W2,z=te?2+R(i,2)*4:R(i,2)*4-.5,p=pos(x,te?3+R(i,3)*2:sp?17+R(i,3)*7:11+R(i,3)*5,z);mai.push({p,v:te?[(R(i,4)-.5)*1.5,1.5+R(i,5)*(sp?2.4:1.7),(R(i,6)-.4)*.7]:[0,0,0],vt:.20+R(i,7)*.12,t:te?.02+R(i,8)*.25+(i%4===0?1.5:0):.2+R(i,8)*2.2,k:R(i,9),r:R(i,10)*2-1,c:'abcde'[i%5]})}}
 const oku=(n,X,Y,r=0)=>{const d=f*1.6/(Y-hy),p=[(X-cx)*d/f,0,cam.Z-d,0,r,0,u];return new Mono(n,0,()=>p)},kusa=sp?[oku('k_ochiba',w*.86,h*.90),oku('k_kinoko',w*.10,h*.89,.4)]:[oku('k_kinoko',w*.043,h*.945,.3),oku('k_kusa',w*.965,h*.93),oku('k_ochiba',w*.30,h*.965),oku('k_ishi_ko',w*.935,h*.965,.6)];
 cam.L=[...K,MJ,...ita,...kusa,...(ow?[]:[new Mai(mai,u)])];cam.K=K;window.__KOJI={get T(){return TOKI},set T(v){TOKI=v},get KK(){return KK},A,K,S:I,at,pos,b,u,LJ,L,TN,sp,zt};window.__FIT?.(window.__KOJI);return cam});
window.__D0=d0;let ko0=1;const kieru=()=>{const x=clamp((scrollY/Math.max(1,innerHeight)-.04)/.26,0,1),o=1-x*x*(3-2*x);if(o===ko0)return;ko0=o;d0.nai=o<=0;d0.c.style.opacity=o;d0.c.style.visibility=o>0?'':'hidden'};if(d0)addEventListener('scroll',kieru,{passive:true});
/* 頭の上の線とことば。いつも、その子についていく */
const F=[];
const tsuku=()=>{if(!d0)return;const[c,Y,f,e]=d0.cam;for(const a of F){const q=A[a.dataset.k];if(!q)continue;const Z=d0.Z-q.z,x=c+f*(q.x+(q.dx||0))/Z,y=Y+f*(e-(q.k==='konomi'?1.22:1.04)*q.u*(q.k==='nae'?20:27))/Z;a.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;a.style.opacity=1}const q=A.aruku;if(q){const Z=d0.Z-q.z;const x=c+f*q.x/Z,y=Y+f*(e-1.04*q.u*20)/Z,b=tsuku.b||=document.querySelector('#aoi');window.__koe=[x,y];if(b){/* 札は、題字の字のすき間に。題字と重なる高さなら、線をのばして字の上へ */
 const at=Y+f*(e-q.u*27.5)/Z,w=b.offsetWidth/2+8;let u=at-20;for(const j of window.__ji?.()||[]){const T=j.top,B=j.bottom;if(j.left<x+w&&j.right>x-w&&T<u+6&&B>u-34)u=Math.min(u,T-12)}b.style.transform=`translate(${(x-w+8).toFixed(1)}px,${u.toFixed(1)}px)`;b.style.setProperty('--h',Math.max(8,at-u-3).toFixed(1)+'px');b.classList.add('iru')}}};
for(const a of F){const y=()=>{const q=A[a.dataset.k];if(q)q.yobu=performance.now()};a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')y()})}
/* 足もと：相談の前を、みんなで横切る */
const sue=document.querySelector('#sue');
if(sue)window.__SUE=dai(sue,'left:0;top:0;width:100%;height:100%',(w,h)=>{const sp=w<760,u=.0275,f=sp?300:440,W2=w/f*2.6/2;const H=(k,x,z,dan,o)=>{dan[0].p=g(x,z);return new Hito(k,u,dan,o)};
 const hx=sp?W2*.30:W2*.16,hz=-2.62,yw=-.62,DX=17*u,hj=[hx-DX,hz+.02],L=[new Mono('hako',0,()=>[hx,0,hz,0,yw,0,u]),new Mono('hako_f',0,()=>[hx,15*u,hz,0,yw,0,u])],V=u*19,x0=-W2-.45,T=(sp?3:3)*((hj[0]-x0)/V+3.2)/2,ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 /* 三人が順に来る：はこぶ→入れる→ひとはね→奥を通ってつぎの手紙をとりに行く（画面の外）。つなぎ目なし */
 ['nae','ame','kaze'].forEach((k,i)=>{const go=(hj[0]-x0)/V,t1=go+.1,ma=T-(t1+2.3),of=i*T/3,q=new Hito(k,u,[{t:0,p:[x0,hj[1]],yaw:1.35,a:'motsuaruku'},{t:.02,to:hj,v:V,a:'motsuaruku',ato:'motsu',yaw:1.1},{t:t1,a:'tsumu',yaw:1.1},{t:t1+1,a:'tobu',yaw:.2},{t:t1+1.7,to:[hj[0]-.12,hz-.75],v:V*1.7,a:'hashiru'},{t:t1+2.3,to:[x0,hz-.75],v:Math.max(V*1.7,(hj[0]-x0)/Math.max(1,ma-1)*1.05),a:'hashiru',ma}]);
  const st=q.step.bind(q);q.step=(t,dt)=>{const s=(t+of)%T;if(s<.02){q.x=x0;q.z=hj[1]}st(t+of,dt)};L.push(q,new Mono('tegami',0,t=>{t=(t+of)%T;const e=UGOKI.te(q,7),f=ss((t-t1-.3)/.4),g=ss((t-t1-.68)/.28),c=Math.cos(yw),n=Math.sin(yw),P=d=>[hx+n*d*u,9.4*u,hz+c*d*u],a=P(12),b=P(-1),m=a.map((v,j)=>v+(b[j]-v)*g);if(t>t1+.97)return[hx,.05,hz,0,0,0,1e-4];return[...e.map((v,j)=>v+(m[j]-v)*f),-1.5*f,q.yaw+(yw-q.yaw)*f,0,u]}))});
 L.push(new Hito('yuzu',u,[{t:0,p:[hx,hz-.01],a:'suwaru',yaw:-.35},{t:6,a:'tefuri',yaw:-.1},{t:9,a:'suwaru',yaw:-.6,ma:4}],{y:18*u}),H('megane',sp?W2*.80:W2*.44,2.6,[{t:0,a:'tefuri',yaw:-.1},{t:3.4,a:'tatsu',yaw:-.35},{t:8,a:'nozoku',yaw:-.7},{t:11,a:'aizu',yaw:-.5,ma:4}]));
 if(!sp)L.push(H('kame',W2*.80,2.7,[{t:0,a:'tatsu',yaw:-1.1},{t:1,to:g(W2*.70,2.7),v:.03,a:'aruku',ato:'tatsu',yaw:-.5},{t:16,to:g(W2*.80,2.7),v:.03,a:'aruku',ato:'tatsu',yaw:-.4,ma:16}]));
 const so=(k,T,l)=>L.push(new Tobu(k,u,l.map(([x,y,o])=>[x*W2,y,o]),T));so(document.body.classList.contains('emaki')?'hachi':'chou',16,[[-.35,.95,2.8],[.1,1.12,2.7],[.5,1.0,2.8],[.15,.9,2.9]]);if(!sp)so('koumori',17,[[.9,1.05,3],[.45,1.2,3.1],[.75,.95,2.9]]);
 return{cam:[w/2,h-24-f*.62/2.6,f*2.6,.62],Z:4.16,al:.6,ex:.9,mi:1,L}});

/* ── こびっとたち：横に送ると、つぎの子が歩いてくる。大きく、よく動く */
const KT=$('#kobitachi');
if(KT){const GO=GO0.filter(k=>KT.dataset.k.includes('"'+k+'"')).length>1?GO0:[],Y=$('#kobitachi .yoko'),ID=JSON.parse(KT.dataset.k).filter(k=>!GO.includes(k)),G0=ID.length;
 /* 工学の五人は、いつも続けて、列のおわりに。ほかの子の並びは、前のまま */
 for(const k of GO){const a=Y.querySelector(`[data-ko="${k}"]`);if(!a)continue;a.dataset.i=ID.length;Y.append(a);ID.push(k);const q=KOE.find(q=>q.id===k),L=window.__KO;if(L&&!L.some(q=>q.id===k))L.splice(ID.length-1,0,q)/* 紹介の並びと番号をそろえる（うしろに、冒頭だけの子がいる） */}KT.dataset.k=JSON.stringify(ID);
 /* 五人の見ている一点の、すぐ下に出す。線は、ことばから上へ（ひとことの線と同じ形） */
 document.head.insertAdjacentHTML('beforeend','<style>#kobitachi .ko{transition:opacity .25s}#kobitachi.sari .ko{opacity:0}#kobitachi .koe1.onaji{padding:30px 0 0}#kobitachi .koe1.onaji::after{bottom:auto;top:0;height:24px}</style>');
 const GN=ID.length-G0,ON=KT.querySelector('.onaji'),TOB={hachi:1,koumori:1,chou:1},SI={hachi:['tefuri'],koumori:['tefuri'],chou:['tefuri'],mimi:['bonyari','miru','tefuri','tatsu'],nae:['nozoku','tefuri','yomu','tatsu'],inu:['kagu','suwaru','tefuri','tobu'],ame:['tenohira','tatsu','odoru','tefuri'],aoi:['miru','tefuri','tenohira','tatsu'],megane:['nozoku','tatsu','tefuri','miru'],kaze:['odoru','banzai','tatsu','tefuri'],akari:['tatsu','tefuri','nozoku','miru'],toki:['miru','tatsu','tefuri','bonyari'],yuzu:['suwaru','tefuri','suwaru','tatsu'],kaeru:['tatsu','tobu','tefuri','tatsu'],kame:['tatsu','tefuri','miru','tatsu'],kinoko:['tatsu','odoru','tefuri','tobu'],fumi:['yomu','miru','tefuri','tatsu'],katari:['tatsu','tenohira','miru','odoru'],dote:['miru','tatsu','nozoku','miru'],shigara:['nozoku','miru','tatsu','miru'],noki:['tenohira','miru','tatsu','miru'],niwa:['miru','nozoku','tatsu','miru'],hata:['miru','tatsu','miru','nozoku']}; /* 最初の子は、来るたびにかわる */
 {const h=ID.indexOf(window.__ER||location.hash.slice(1));Y.scrollTo({left:(h<0?Math.random()*ID.length|0:h)*Y.clientWidth,behavior:'instant'})}/* #名 で開いたら、その子から */
 let v0=0,vv=0,W=1,H=1,sp=0;const M=ID.length,iti=()=>Y.scrollLeft/Math.max(1,Y.clientWidth),SE={aoi:29,mimi:31,nae:26,ame:25,inu:24,koumori:21,hachi:16,megane:31,kaze:31,akari:24,toki:30,yuzu:23,kaeru:17,kame:16,kinoko:20,chou:21,fumi:28,katari:27,dote:31,shigara:29,noki:28,niwa:30,hata:28}/* ことばを出す高さ。腕を上げて跳ねても重ならない */;
 const tsubu1=()=>sp?Math.min(W/44,H*.38/25):Math.min(W/100,H*.42/25),yuka1=()=>H*(sp?.62:.68),
 /* 順番 d の子の立つ所：0 が手前、1〜5 が奥。奥の子は手前の子をよけて左右にわかれる */
 BA=[[.27,.5],[.41,.81],[.12,.20],[.185,.93],[.352,.09],[.062,.34],[.27,.5]],tate=d=>{const i=Math.min(5,d|0),e=d>6?1:d-i,m=e*e*(3-2*e),c=sp?1:0;return BA[i][c]+(BA[i+1][c]-BA[i][c])*m},oku=d=>d<=0?1:1+.75*Math.pow(d,.8)+Math.pow(Math.max(0,d-4.6),2)*5,
 /* 五人の番のあいだは、五人だけで輪になる。手前の子は、うしろへ回る。みんな、同じ一点（ケヤキの根もと。画の中の割合）を見る */
 BG=[[.27,.5],[.415,.765],[.125,.215],[.505,.93],[.05,.075]],NE=[[.612,.57],[.86,.572]],
 jun=(n,p)=>{let d=((n-p)%M+M)%M;if(d>M-1)d-=M;if(GN&&p>G0-1){if(n<G0)return p>=G0||d>0?d+6:d;if(p>=G0){d=((n-p)%GN+GN)%GN;if(d>GN-1)d-=GN}}return d},
 bg=d=>{const i=Math.min(GN-1,d|0),j=Math.min(GN-1,i+1),e=d-i;return mz(BG[i][+sp],BG[j][+sp],e*e*(3-2*e))},gun=p=>GN?Math.max(0,Math.min(1,p-G0+1)):0,mz=(a,b,t)=>a+(b-a)*t;
 class Oki extends Hito{constructor(k,i){super(k,BIT,[{t:0,p:[0,0],yaw:0}]);this.n=i;this.r=i%3;this.tn=1+i*.37%3;this.w=0;this.h0=0;this.yaw=0;this.y=0}
  step(t,dt){const p=iti(),d=jun(this.n,p),go=this.n>=G0?gun(p):0,ushiro=go===1&&d<0,f=.98*Math.max(W/(sp?.5:1.6),H),g=tsubu1(),s=ushiro?mz(1,oku(GN-1),-d):oku(d),D=BIT*f/g*s,fly=TOB[this.k]?6+Math.sin(t*1.5+this.n)*.7:0;
   let X=W*(ushiro?mz(BG[0][+sp],BG[GN-1][+sp],-d):d<0?BA[0][+sp]+d*(sp?1:.62):go?mz(tate(d),bg(d),go):tate(d));{const e=clamp(SA*1.3-Math.min(5,Math.max(0,d))*.06,0,1),l=X<W*.5+1&&!(sp&&this.n%2&&d<.5)?-1:1;if(e>0)X+=l*(e*e*(3-2*e))*((l<0?X:W-X)+15*g/s+12);this.sa=e>0&&e<1?(iru?-l:l):0}this.z=-D;this.x=(X-W/2)/f*D;this.y=fly*BIT;this.X=X;this.Yf=yuka1()-fly*g;this.hp=SE[this.k]*g;this.d=d;
   const LA=SI[this.k];let a='tatsu',w=(X/W<(sp?.5:.27)?.16:-.10)*(d>.5?1:-1)*-1,tt=t-this.h0;const hayai=Math.abs(vv)>.25&&d<1.2;
   if(this.koe&&t-this.koe<2.6){tt=t-this.koe;a=tt<.9?'tobu':'banzai';w=.05}else if(this.sa&&!still){a='hashiru';w=this.sa*1.25;this.ph+=dt*2.1}
   else if(hayai&&!still){a='hashiru';w=vv>0?-1.1:1.1;this.ph+=dt*2.1}
   else if(this.mu!=null&&!still){a='tatsu';w=this.mu;if(this.sasu!=null&&t-this.sasu<2.4){a='aizu';tt=t-this.sasu}}
   else{if(t>this.tn){this.r=(this.r+1)%LA.length;this.h0=t;this.tn=t+(LA[this.r]==='yomu'||LA[this.r]==='suwaru'?5:3.1);this.w=(Math.random()-.5)*.3}a=LA[this.r];w+=this.w;if(go>.9)w=Math.min(.95,Math.atan2(NE[+sp][0]*W-X,W*(sp?.42:.34)))+this.w*.3}
   const mi=a==='miru';if(mi)a='tatsu';if(TOB[this.k]&&a!=='banzai')a='kakeru';this.hon=a==='yomu';let y=w-this.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));this.yaw+=y*Math.min(1,dt*7);this.tt=t;this.ko.pose(dt,a,tt,this.ph,mi?.45:0)}}
 /* SA＝0 いる〜1 去った。zure＝足もとの地面と、章の足もとの、画面の高さに対するずれ */
 let SA=1,iru=0,zz=9,ugoita=1;const yomi_=()=>{ugoita=1};addEventListener('scroll',yomi_,{passive:true});addEventListener('resize',yomi_);setInterval(yomi_,900);const zure=()=>{const y=sp?.62:.68,h=innerHeight;return(KT.getBoundingClientRect().top+y*(KT.clientHeight-h))/h},irui=dt=>{/* 場所を読むと並べ直しが起きるので、送られた時と、ときどきだけ */if(ugoita){ugoita=0;zz=zure()}const z=zz,hi=!sp&&innerHeight<500,ue=sp?.22:hi?.3:.38,st=sp?.26:hi?.3:.24,m=iru?.02:0;iru=z<ue+m&&z>-st-m?1:0;KT.classList.toggle('sari',!iru||z<-.09);SA=clamp(SA+(iru?-1:1)*(still?1:dt/.75),0,1);if(dk){const n=SA>=1;if(n!==!!dk.nai){dk.nai=n;dk.c.style.visibility=n?'hidden':'';dk.p0=null}}};
 const ALL=ID.map((k,i)=>new Oki(k,i));let dk=null;const narabu=()=>{const p=iti();return ALL.filter(q=>{const d=jun(q.n,p);return d>-.98&&d<5.6})};
 dk=dai(KT,'position:fixed;left:0;top:0;width:100%;height:100vh;height:100svh;z-index:1',(w,h)=>{W=w;H=h;sp=SPq.matches;const b=sp?.5:1.6,k=Math.max(w/b,h),hy=(h-k)/2+(window.SANDO?.ho?.(KT)||.502)*k,f=.98*k;return{cam:[w/2,hy,f,(yuka1()-hy)*BIT/tsubu1()],Z:0,al:sp||h<500?.24:.5/* 地面をま横から見る画面では、影が黒い線に見えるので淡く */,ex:1.10,mi:1,hiro:.05,L:narabu()}});dk.nai=true;dk.c.style.visibility='hidden';
 let ta=0;const mi=()=>{const n_=performance.now();irui(Math.min(.1,(n_-ta)/1000));ta=n_;const p=iti();vv=(p-v0)*20;v0+=(p-v0)*.18;if(Math.abs(p-v0)>3)v0=p;if(dk){dk.L=narabu();if(still&&(dk.p0==null||Math.abs(p-dk.p0)>.002)){dk.p0=p;for(const q of dk.L)q.step(2,1);kaku(dk)}/* 動きを減らす設定でも、送ったら画をかえる */}
  if(ON){const on=p>G0-.3;if(on){const k=Math.max(W/(sp?.5:1.6),H),x=NE[+sp][0]*W,y=NE[+sp][1]*H,w=ON.offsetWidth,l=Math.min(x-w/2,sp?W-w-8:/* 右の縦書きの、左どなりまで */document.querySelector('.towa').getBoundingClientRect().left-w-16);ON.style.whiteSpace=sp?'normal':'nowrap';ON.style.width=sp?'9em':'';ON.style.setProperty('--l',Math.min(x-l,w-8).toFixed(1)+'px');ON.style.transform=`translate(${l.toFixed(1)}px,${y.toFixed(1)}px)`}ON.classList.toggle('on',on)}};setInterval(mi,30);
 /* 会話を足す（hanasu.js は、あとから読まれる） */
 if(GN)addEventListener('kobito',()=>{let n=0;const z=setInterval(()=>{const K=window.HANASU?.D?.K;if(K){const L=[...HANASHI],i0=K.length,j=L.map((_,i)=>((i0+i)*7+1)%31),m=j.indexOf(Math.min(...j));[L[0],L[m]]=[L[m],L[0]];K.push(...L)}if(K||++n>60)clearInterval(z)},250)},{once:true});
 /* 章の文から、五人の所へ */
 document.querySelector('[data-kogaku]')?.addEventListener('click',e=>{e.preventDefault();Y.scrollTo({left:G0*Y.clientWidth,behavior:'instant'});KT.scrollIntoView({block:sp?'start':'nearest',behavior:still?'auto':'smooth'})});
 window.KOBI={get dai(){return dk},kuru(){if(!still)SA=1},at:i=>ALL[i],
  /* 見えている子の、頭の上の場所と、体の半分の幅（画面の px。#kobitachi の中で）。hanaseru＝線が、大きな子にかからずに出せる */
  mieru(i0){const[c,Y,f,e]=dk.cam,g=tsubu1(),R=narabu().filter(q=>q.d>-.3).map(q=>{const D=-q.z,s=f*BIT/D;return{i:q.n,d:q.d,x:c+f*q.x/D,y:Y+f*(e-q.y)/D-SE[q.k]*s,w:(TOB[q.k]?11:q.k==='kame'?10:8.5)*s}}),o=R.find(q=>q.i===i0)||R[0];for(const q of R)q.hanaseru=q===o||Math.abs(q.x-o.x)>o.w*1.14&&q.x>28&&q.x<W-28;return R},
  /* 話す二人は、たがいのほうを向く。空なら、もどる */
  muku(a,b){for(const q of ALL)q.mu=null;if(a==null||b==null)return;const A=ALL[a],B=ALL[b],s=Math.sign(B.x/-B.z-A.x/-A.z)||1;A.mu=.3*s;B.mu=-.3*s},koe(i){ALL[i].koe=dk.t},get i(){return Math.round(iti())},
  /* 見つけた物のほうを向いて、さす（kakko.js）。空なら、もどる */
  miseru(i,x){for(const q of ALL)q.mu=q.sasu=null;if(i==null)return;const q=ALL[i];q.sasu=dk.t;q.mu=Math.max(-.85,Math.min(.95,(x-q.X)/W*2.2))},
  /* 見えている子の、足もと（浮いている子は、その下の地面）と、頭の上 */
  ashi(){const[c,Y,f,e]=dk.cam;return narabu().map(q=>{const D=-q.z,s=f*BIT/D;return{i:q.n,k:q.k,d:q.d,x:c+f*q.x/D,y:Y+f*e/D,ue:Y+f*(e-q.y)/D-SE[q.k]*.86*s,w:(TOB[q.k]?11:q.k==='kame'?10:8.5)*s}})}};
 /* ── こびっとを選ぶ所：線のかげから、ひょっこり出てきて、それぞれのしぐさで待っている。
    近づくとこちらを見て、触れるととび上がり、となりの子へ、ぴょんと伝わっていく */
 {const ZU=document.querySelector('#erabu ul'),E=(document.body.classList.contains('emaki')&&KT.querySelector('.erabu'))||ZU,ue_=b=>b.offsetTop+(E===ZU?b.firstElementChild.offsetTop-b.offsetTop:0)/* 図鑑の選ぶ所も、同じ仕組み */,hajime=()=>{const B=(E===ZU?[...ZU.querySelectorAll('[data-er]')]:[...E.children].filter(b=>b.dataset.e)),UE=.55,SH={...SI,kaeru:['tobu','tatsu','tefuri','tatsu'],kame:['tatsu','miru','tefuri'],kinoko:['odoru','tatsu','tobu','tatsu'],inu:['kagu','tatsu','tobu','tefuri'],yuzu:['suwaru','tatsu','tefuri','suwaru'],aoi:['tenohira','tatsu','miru','tefuri'],katari:['tenohira','tatsu','aizu','miru'],toki:['miru','tatsu','bonyari','tatsu']};
  let deta=still?-99:0,ima=()=>B.findIndex(b=>b.hasAttribute('aria-current')||b.classList.contains('ima')),px=-1,pb=-1,nami=null,ts=0,tsugi=9,SJ=null/* ひとりずつの感じ方（suji.js）。届くまでは、いつものしぐさ */;const D=14,toki=()=>performance.now()/1000;
  class Nami extends Hito{constructor(k,i){super(k,BIT,[{t:0,p:[0,0],yaw:0}]);this.n=i;this.r=i%4;this.tn=toki()+1+i*.73%3;this.h0=0;this.sw=0;this.dx=0;this.ao=i*2.7%7;this.de=(i*7%18)*.055}
   step(){const t=toki(),dt=Math.min(.05,t-(this.mae||t-.016));this.mae=t;const fly=TOB[this.k],u=still||deta<0?9:deta?t-deta-this.de:-1,K=SH[this.k]||['tatsu','tefuri'];let a='tatsu',w=this.sw,tt=t-this.h0,y=fly?8+Math.sin(t*1.7+this.n)*.9:0,look=0,dx=0;
    if(u<1.25){/* 目だけ出して、きょろきょろ。それから、とび出す */const H=SE[this.k]||26,k=u<0?0:sm(u/.28),j=clamp((u-.95)/.3,0,1);y=u<0?-H-4:-H-4+(H*.52+4)*k+(H*.48)*(j*(2-j))+Math.sin(j*Math.PI)*5+(fly?8*j:0);w=.5*Math.sin(u*5.2+this.n);if(j>0&&!fly){a='haneru';w=0}}
    else{const na=nami&&t-nami.t-Math.abs(this.n-nami.n)*.055;
     if(nami&&na>=0&&na<(this.n===nami.n?1.9:.5)){if(this.n===nami.n&&na>.55){a='banzai';tt=na}else{a='haneru';y+=Math.sin(clamp(na/.5,0,1)*Math.PI)*(nami.yowai?4.5:this.n===nami.n?9:6)}w=this.n===nami.n?0:clamp((nami.n-this.n)*.5,-.7,.7)}
     else if(pb===this.n){a='tefuri';w=0;tt=t-ts}
     else if(px>=0&&this.cy===pb_y&&Math.abs(px-this.cx)<this.cw*3.2){w=clamp((px-this.cx)/this.cw*.34,-.95,.95);look=.1}
     else if(SJ&&SJ.UG[this.k]&&(t+this.ao)%15<11.5){/* 自分の感じ方で、線の上の知らせに応える。時計は線の記録と同じ */const[a_,w_,x_,l_,t_]=SJ.UG[this.k](t+this.n*1.37);a=a_;w=w_;dx=x_;look=l_;if(t_!=null)tt=t_;this.tn=0}
     else{if(t>this.tn){this.r=(this.r+1)%K.length;this.h0=t;this.tn=t+(K[this.r]==='suwaru'||K[this.r]==='yomu'||K[this.r]==='kagu'?5:K[this.r]==='tobu'?1.05:2.9)+this.n%3*.3;this.sw=(Math.random()-.5)*.7}a=K[this.r];if(a==='miru'){a='tatsu';look=.45}}
     if(fly&&a!=='banzai')a='kakeru'}
    /* 横へ動く時は、歩いて行く */{const d=dx-this.dx,v=(a==='kagu'?3.2:fly?7:5)*dt;if(Math.abs(d)>.05&&!still){this.dx+=clamp(d,-v,v);if(Math.abs(d)>.4&&(a!=='haneru'&&a!=='banzai')){w=Math.sign(d)*(a==='kagu'?1.2:.95);if(!fly&&a!=='kagu'&&a!=='tobu'){a='aruku';this.ph+=dt*1.7}}}if(this.x0!=null)this.x=this.x0+this.dx*BIT}
    if(fly&&u>=.95)a=a==='banzai'?a:'kakeru';this.hon=a==='yomu';if(a==='kagu')this.ph+=dt*.5;this.y=y*BIT;let e=w-this.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));this.yaw+=e*Math.min(1,dt*(u<1.25?14:8));this.tt=t;this.ko.pose(still?1:dt,a,tt,this.ph,look)}}
  let pb_y=-1;const N=B.map((b,i)=>new Nami(b.dataset.e||ID[+b.dataset.er],i)),DL=[];
  const suji=r=>{/* r 段めの子の、立つ所 */const T=[...new Set(B.map(ue_))].sort((a,b)=>a-b);return T.length>r?{T:T[r],b:B.filter(b=>ue_(b)===T[r])}:null},
   hako_=(c,r)=>{const q=suji(r),h=B[0].firstElementChild.offsetHeight;c.style.display=q?'':'none';if(!q)return 0;const u=Math.round(h*UE);c.style.top=q.T-u+'px';c.style.height=h+u+3+'px';return h};
  for(let r=0;r<(E===ZU?4:3);r++){const d=dai(E,'left:-24px;width:calc(100% + 48px);top:0;height:60px;z-index:-1',(w,h)=>{const q=suji(r),H=B[0].firstElementChild.offsetHeight;if(!q)return{cam:[w/2,0,1,0],Z:D,al:0,L:[]};const g=H/31,f=g*D/BIT,e=.34,Y=h-4;
     return{cam:[w/2,Y-f*e/D,f,e],Z:D,al:.34,ex:1.12,mi:1,hiro:.04,L:q.b.map(b=>{const o=N[B.indexOf(b)];o.cx=b.offsetLeft+b.offsetWidth/2;o.cy=q.T;o.cw=b.offsetWidth;o.g=g;o.sy=q.T+H-1;o.x0=(o.cx+24-w/2)*BIT/g;o.x=o.x0+o.dx*BIT;o.z=0;return o})}});
   d.r_=r;DL.push(d)}
  const nao_=()=>{for(const d of DL){const h=hako_(d.c,d.r_);d.nai=!h;if(h)d.nao()}SJ?.v?.nao()};nao_();new ResizeObserver(nao_).observe(E);E.classList.add('ugoku');if(E===ZU)document.head.insertAdjacentHTML('beforeend','<style>#erabu ul.ugoku{position:relative;z-index:0}#erabu ul.ugoku img{visibility:hidden}#erabu ul.ugoku b{padding-top:1px}@media(max-width:900px){#erabu ul.ugoku li:nth-of-type(19){grid-column:2}}</style>');
  import('./suji.js?v=1').then(m=>{const v=m.suji(E,N,{still,ima,mie:()=>DL.some(d=>d.on&&!d.nai)});SJ={UG:m.UG,v};E.classList.add('suji_')}).catch(()=>{});
  const hanete=(n,yowai)=>{nami={n,t:toki(),yowai};tsugi=toki()+11};
  new IntersectionObserver((q,o)=>{if(q.some(e=>e.isIntersecting)){if(!deta)deta=toki();tsugi=toki()+7;o.disconnect()}},{threshold:E===ZU?.06:.45/* 図鑑は、横向きのスマホでは一度に入りきらない */}).observe(E);
  E.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=E.getBoundingClientRect(),b=e.target.closest('button'),i=B.indexOf(b);px=e.clientX-r.left;pb_y=b?ue_(b):-1;if(i!==pb){pb=i;ts=toki()}},{passive:true});
  E.addEventListener('pointerleave',()=>{px=pb=-1});E.addEventListener('focusin',e=>{const i=B.indexOf(e.target.closest('button'));if(i>=0&&e.target.matches(':focus-visible')){pb=i;ts=toki()}});E.addEventListener('focusout',()=>{pb=-1});
  E.addEventListener('pointerdown',e=>{const i=B.indexOf(e.target.closest('button'));if(i>=0)hanete(i)},{passive:true});
  /* ときどき、いまの子から、ぴょんと伝わる */if(!still)setInterval(()=>{if(deta>0&&toki()>tsugi&&DL.some(d=>d.on&&!d.nai)&&px<0&&!document.hidden)hanete(Math.max(0,ima()),1)},500)};
  if(E===ZU)new IntersectionObserver((q,o)=>{if(q.some(e=>e.isIntersecting)){o.disconnect();hajime()}},{rootMargin:'60%'}).observe(E);else if(E)hajime()}
 import(document.querySelector('#tobira')&&document.body.classList.contains('emaki')?'./fureru.js?v=0102a':'./kakko.js?v=8').then(m=>m.hajimeru({KT,KOBI:window.KOBI,ID,still})).catch(e=>console.warn(e))}
/* 冒頭で話しかけると、みんなが応える */
window.__minna=()=>{if(d0){MJ.hop=performance.now();d0.L.forEach((q,i)=>{if(q.ko)q.yobu=performance.now()+i*55})}return A};
/* 題字の一文字ずつの枠（画面の場所）。ことばを重ねないために使う */
window.__ji=()=>{if(!d0||!MJ)return[];const[c,Y,f,e]=d0.cam,P=(x,y)=>{const p=MJ.at(x,y),Z=d0.Z-p[2];return[c+f*p[0]/Z,Y+f*(e-p[1])/Z]};return MJ.L.filter(q=>q.c!==' ').map(q=>{const a=P(q.x,q.y+JI[q.c].length),b=P(q.x+JW[q.c],q.y);return{left:a[0],right:b[0],top:a[1],bottom:b[1]}})};
/* 触れた所に、いちばん近い子 */
window.__dare=(x,y)=>{if(!d0)return null;const[c,Y,f,e]=d0.cam;let r=null,m=95;for(const q of d0.L){if(!q.ko)continue;const Z=d0.Z-q.z,a=Math.hypot(c+f*q.x/Z-x,(Y+f*(e-(q.y||0)-.5*q.u*22)/Z-y)*.8);if(a<m){m=a;r=q}}return r};
window.__atama=n=>{const q=n.ko?n:A[n];if(!q||!d0||typeof n==='string'&&TOKI<KK+7)return;/* 独り言は、くつろぐ場面になってから */const[c,Y,f,e]=d0.cam,Z=d0.Z-q.z;return[c+f*q.x/Z,Y+f*(e-(q.y||0)-1.16*q.u*({nae:18,ame:17,inu:16,koumori:16,hachi:11,yuzu:15,kaeru:10,kame:9,kinoko:13,chou:15,akari:15}[q.k]||22))/Z]};
/* 案内（sasoi.js）と宣言（hibumi.js）へ渡す：冒頭の子たちの、画面での場所と背の高さ／置き場を作る道具 */
window.__kora=()=>{if(!d0)return[];const[c,Y,f,e]=d0.cam;return d0.L.filter(q=>q.ko).map(q=>{const Z=d0.Z-q.z,h=f*q.u*(q.ko.s||1)*({nae:20,ame:18,inu:17,kaeru:14,koumori:18,hachi:12}[q.k]||26)/Z,s=/suwaru|yomu|ashibura|neru/.test(q.ko.act||'')?.82:1;return{q,k:q.k,x:c+f*q.x/Z,y:Y+f*(e-(q.y||0))/Z-h*s*.5,h}})};
window.__KB={dai,Hito,Tobu,Mono,BIT,still,aru:k=>!!RT.nk[k]};dispatchEvent(new Event('kobito'));
tsuku();document.documentElement.classList.add('dekita');
let la=0;const mawasu=n=>{requestAnimationFrame(mawasu);if(performance.now()<(window.__HIKAE||0))return;const dt=Math.min(.05,(n-la)/1000);if(n-la<14)return;la=n;if(document.hidden)return;susumu(dt);for(const d of DAI)if(d.on&&!d.nai){d.t+=dt;for(const q of d.L)q.step(d.t,dt);kaku(d)}if(d0&&d0.on&&!d0.nai)tsuku()};if(!still)requestAnimationFrame(mawasu);else kansei(), addEventListener('resize',()=>setTimeout(tsuku,60));
