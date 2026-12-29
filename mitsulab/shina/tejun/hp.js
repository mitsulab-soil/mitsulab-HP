/* ホームページができていく小さな芝居（website.html の頭の動画の元。2026-12-25）。舞台のしくみは butai.js */
(()=>{'use strict';const TJ=window.TEJUN,{T,K,Ko,mono,hako,cam,kf,clamp,ease,mix}=TJ.bu,{sin,cos,abs,min,max,PI}=Math;
const back=u=>{u=clamp(u);const c=1.9;return 1+(c+1)*(u-1)**3+c*(u-1)**2};
/* 持ってきた札を、窓にはめる：t0〜t1 で (x0,y0,z0)→(x1,y1,0) */
const hameru=(S,n,t,t0,t1,a,b)=>{const u=back((t-t0)/(t1-t0)),q=clamp((t-t0)/(t1-t0));S[n+'.x']=mix(a[0],b[0],ease(q));S[n+'.y']=mix(a[1],b[1],ease(q));S[n+'.z']=mix(a[2],0,q<1?u:1)};
const ageru=(A,r=-168)=>A.r('armL',r,0,8).r('armR',r,0,-8),kakae=A=>A.r('armL',-78,0,12).r('armR',-78,0,-12);
const banzai=(A,t,l=0)=>A.r('armL',0,150+12*sin(t*9+l)).r('armR',0,-150-12*sin(t*9+l)).r('head',-6,0,6*sin(t*4+l));
/* 影で灰色にならない、紙の白 */
const shiro=(o,x0,y0,x1,y1,z=.02)=>{const m=new K().box(x0,y0,z-.1,x1,y1,z,'#fffaf0').mesh(new T.MeshBasicMaterial({color:'#fffaf0'}),false);m.receiveShadow=false;o.add(m)};
const suji=(k,x,y,w,h,c)=>k.box(x,y,0,x+w,y+h,.5,c);
TJ.tasu('hp',{ja:'ホームページが できるまで',en:'Building a homepage',bg:'#ffc83c',
 tukuru(g,o,ko){g.add(hako(k=>{k.box(-190,-8,-16,190,0,60,'#b57a45','#e2b27b');for(let i=0;i<10;i++)k.box(-190,0,-16+i*8,190,.1,-15.7+i*8,'#cc985f');for(let i=0;i<9;i++)k.box(-170+i*43,0,-16,-169.6+i*43,.11,60,'#cc985f')}));
  /* 木の窓枠。底は小さな台 */
  g.add(hako(k=>{k.box(-32,0,-7,32,4,5,'#a8703f','#c98f5a');k.box(-31,4,-4,31,7,2.4,'#c98f5a','#e0b27c').box(-31,46,-4,31,49,2.4,'#c98f5a','#e0b27c').box(-31,7,-4,-28,46,2.4,'#c98f5a').box(28,7,-4,31,46,2.4,'#c98f5a').box(-28,7,-4,28,46,-2,'#fff6e2')}));
  const W='#fffdf6',H='#d9cdb4',M='#1f6b4f';
  {const u=new T.Group;shiro(u,-28,7,28,46,-1.9);g.add(u)}
  o.atama=hako(k=>{k.box(-28,-2.4,-2,28,2.4,0,M);k.box(-25.6,-1.2,0,-23.2,1.2,.6,'#ffc83c');suji(k,-22,-.5,8,1,'#fffdf6');for(let i=0;i<3;i++)suji(k,3+i*6,-.4,4.2,.8,'#cfe5d6');k.box(21,-1.3,0,26,1.3,.7,'#ff8a5c')});
  o.kotoba=hako(k=>{k.box(-12,-8.6,-2,12,8.6,0,W);suji(k,-10,4.2,18,2.4,'#27483b');suji(k,-10,.4,13,2.4,'#27483b');suji(k,-10,-2.5,19,.8,H);suji(k,-10,-4.4,16,.8,H)});
  o.shashin=hako(k=>{k.box(-14.6,-8.6,-2,14.6,8.6,0,'#9fd6ee');k.box(-14.6,-8.6,0,14.6,-3.4,1.6,'#8cc77e','#a7da97').box(-14.6,-3.4,0,-4,-1,.9,'#79b96f').box(7,-3.4,0,14.6,.4,.9,'#79b96f');k.box(-1,-5.2,1,8,1.4,5,'#fff6e2').box(-2,1.4,.4,9,2.8,5.8,'#e4573d').box(-.6,2.8,.8,7.6,4.2,5.2,'#e4573d').box(1,4.2,1.2,6,5.4,4.6,'#e4573d');k.box(2.4,-5.2,5,4.8,-1.4,5.4,'#8a5a3b').box(5.6,-2.6,5,7,-.8,5.4,'#7fb7e6').box(0,-2.6,5,1.4,-.8,5.4,'#7fb7e6');k.box(-9.8,-5.2,2,-8.6,-1,3.2,'#8a5a3b').box(-12,-1,.8,-6.4,3,4.4,'#5cb585').box(-11,3,1.4,-7.4,5,3.8,'#6cc694');k.box(-4.4,4.4,0,1,5.6,.6,'#ffffff').box(-3.2,5.6,0,-.4,6.6,.6,'#ffffff')});
  shiro(o.kotoba,-12,-8.6,12,8.6);
  o.taiyo=hako(k=>k.box(-1.7,-1.7,-.5,1.7,1.7,.7,'#ff9a5c').box(-2.5,-.5,-.4,2.5,.5,.5,'#ffb84d').box(-.5,-2.5,-.4,.5,2.5,.5,'#ffb84d'));
  const fuda=(n,c,f)=>{o[n]=hako(k=>{k.box(-8.4,-7,-2,8.4,7,0,W);k.box(-7.4,-1.6,0,7.4,6,.5,c);f(k);suji(k,-7,-3.6,11,1.2,'#27483b');suji(k,-7,-5.6,13.6,.8,H)});shiro(o[n],-8.4,-7,8.4,7)};
  fuda('f1','#f8b9b0',k=>{k.box(-.4,-1.4,.5,.4,2,1.6,'#3f8f5f').box(-2.4,1.4,.8,2.4,4,2.2,'#e4573d').box(-1.2,.4,.8,1.2,5,2.2,'#e4573d').box(-.8,1.9,2.2,.8,3.5,2.8,'#ffd54f')});
  fuda('f2','#bfe0c8',k=>k.box(-3,-1,.6,2.4,3.4,4,'#fffdf6').box(2.4,.2,1.6,4.2,2.6,2.8,'#fffdf6').box(-2.4,3.4,1.2,1.8,3.6,3.4,'#8a5a3b').box(-1.4,4.2,2,-.8,5.4,2.5,'#ffffff').box(.4,4.4,2,1,5.8,2.5,'#ffffff'));
  fuda('f3','#c9d6f2',k=>k.box(-4,-1,.6,4,1,3.6,'#e8a33c').box(-.4,1,1.6,.4,5.4,2.4,'#8a5a3b').box(.4,2,1.8,3.6,5,2.2,'#ffffff').box(-7.4,-1.6,.5,7.4,-.6,4,'#6aa3d8'));
  o.osu=hako(k=>{k.box(-4.6,-1.6,-1,4.6,1.6,1,'#ff7a45','#ff9a6b');suji(k,-2.6,-.35,4.2,.7,'#fff');for(let i=0;i<2;i++)k.box(-2.6,-.35,1,1.8,.35,1.3,'#fff')});
  o.tsuchi=new T.Group;o.tsuchi.add(new K().box(-.45,-14,-.45,.45,-3,.45,'#c98f5a').box(-1.5,-17,-2.8,1.5,-13.6,2.8,'#6b6f76').mesh());
  for(const k of['atama','kotoba','shashin','taiyo','f1','f2','f3','osu'])g.add(o[k]);
  for(const k of['gen','tsugi','nae','toki','tane','konomi','shizuku','mayu','yuzu','zakuro']){ko[k]=new Ko(k);g.add(ko[k].root)}ko.gen.P.armR.add(o.tsuchi);
  const e=mono('d_crate',1.1);e.position.set(47,0,-8);g.add(e);},
 T:[{s:13,k:.8,ja:'',en:'',f(t,S,a,m){const P=window.HPC||{x:-27,y:25.5,z:0,d:128};cam(S,P.x,P.y,P.z,P.d*mix(1,.965,ease(t/13)),.05-.1*ease(t/13),.09);S['c.px']=P.px||0;const D=8.5,iwai=t>D;
  /* ゲン：枠の右を、とんとん */
  {const A=a.gen.at(38,1,-1.25);if(!iwai){const q=t%1.15,h=q<.5?ease(q/.5):q<.62?1-(q-.5)/.12:0;A.r('armR',-62-74*h).r('armL',-24).r('head',4-6*h).lean(5-7*h)}else{A.at(38,1,mix(-1.25,-.25,ease((t-D)*2)));A.r('armR',-20).r('armL',0,150+12*sin(t*9)).r('head',-6)}}
  /* ことり：頭の帯をはこぶ */
  {const A=a.zakuro,u=ease((t-.1)/1.9),x=mix(-96,0,u),y=mix(66,51.5,u)+1.2*sin(t*3)*(1-u),fl=60*sin(t*22);if(t<2.1){A.at(x,1,t<1.7?PI/2:mix(PI/2,0,(t-1.7)*2.5),y).r('wingL',0,-20-fl).r('wingR',0,20+fl);S['atama.x']=x;S['atama.y']=y-5.4;S['atama.z']=1.4;if(t>1.95){const q=(t-1.95)/.15;S['atama.y']=mix(46.1,43.4,q);S['atama.z']=mix(1.4,0,q)}}else{A.at(0,-1,.2*sin(t*1.3),49).iki(t);S['atama.x']=0;S['atama.y']=43.4;S['atama.z']=0;if(iwai)A.mz(3*abs(sin(t*6))).r('wingL',0,-50*abs(sin(t*6))).r('wingR',0,50*abs(sin(t*6)))}}
  /* 写真：ツギとナエ */
  {const pt=[13,32.2],l=1,q=t-l;for(const[k,dx,ex,yaw]of[['tsugi',-8,46,-.5],['nae',9,54,-.4]]){const A=a[k];if(q<3){A.iku(q,.1,2.5,96+dx,14,13+dx,14,PI);ageru(A);if(q>2.5)A.lean(8*sin(clamp((q-2.5)/.5)*PI))}else if(q<3.2)ageru(A.at(13+dx,14,PI),mix(-168,-20,(q-3)/.2));else{A.iku(q,3.2+(k==='tsugi'?.25:0),5.1,13+dx,14,ex,k==='tsugi'?13:4,yaw);if(iwai)banzai(A,t,dx)}}
   if(q<2.6){S['shashin.x']=clamp((a.tsugi&&S['tsugi.x']+S['nae.x'])/2,-200,200);S['shashin.y']=26.4+.5*abs(sin(q*7));S['shashin.z']=14}else hameru(S,'shashin',q,2.6,3.05,[13.5,26.4,14],pt);
   const s=max(0,t-4.3);S['taiyo.v']=t>4.15?1:0;S['taiyo.x']=23.4;S['taiyo.y']=36.6;S['taiyo.z']=.7;S['taiyo.sx']=S['taiyo.sy']=1;S['taiyo.rz']=s*.7}
  /* 言葉：トキ */
  {const q=t-2.3,A=a.toki;if(q<2.9){A.iku(q,.1,2.4,-126,14,-15.4,14,PI);ageru(A)}else{A.iku(q,2.95,4.6,-15.4,14,-54,4,.45);if(iwai)banzai(A,t,2)}if(q<2.5){S['kotoba.x']=S['toki.x'];S['kotoba.y']=26.6+.5*abs(sin(q*7));S['kotoba.z']=14}else hameru(S,'kotoba',q,2.5,2.95,[-15.4,26.6,14],[-15.6,32.2])}
  /* 三枚の札：タネ（ころぶ）・コノミ・シズク */
  {const A=a.tane,q=t-4.3,X=-40;if(q<1.5){A.iku(q,-.3,1.52,-128,12,X,12,PI/2);kakae(A);S['f1.x']=S['tane.x']+7;S['f1.y']=8;S['f1.z']=12;S['f1.ry']=0}else{const f=clamp((q-1.5)/.28),u=clamp((q-1.55)/.62),r=ease((q-3)/.7);A.at(X+3*ease(f),12,mix(PI/2,.3,r));S['tane.mr']=84*ease(f)*(1-r);A.mz(r<1?1.2*f*(1-r):0).r('armL',-165*(1-r)).r('armR',-165*(1-r)).r('head',-34*f*(1-r));S['f1.x']=mix(-33,-18.6,ease(u));S['f1.y']=mix(8,14.6,ease(u))+4*sin(u*PI);S['f1.z']=mix(12,0,u*u);S['f1.rz']=-.9*sin(u*PI);if(r>=1){A.at(X+3,12,.3).iki(t);if(iwai)banzai(A,t,4)}}}
  for(const[k,n,l,x1,ex,ez,yaw]of[['shizuku','f2',4.4,0,62,14,-.45],['konomi','f3',5,18.6,52,2,-.4]]){const q=t-l,A=a[k];if(q<2.3){A.iku(q,.05,2,104,15,x1,15,PI);kakae(A)}else{A.iku(q,2.4,4.1,x1,15,ex,ez,yaw);if(iwai&&q>4.1)banzai(A,t,l)}if(q<2){const f=ease((q-1.6)/.4);S[n+'.x']=S[k+'.x']-(1-f)*7;S[n+'.y']=9;S[n+'.z']=mix(15,9.4,f)}else hameru(S,n,q,2,2.4,[x1,9,9.4],[x1,14.6])}
  /* ひつじ：釦をあたまにのせて、ぴょん */
  {const q=t-6,A=a.mayu,X=-20.8;if(q<1.7)A.iku(q,-.9,1.7,-124,13,X,13,PI*.999);else if(q<2.6){const u=(q-1.7)/.8,h=u<1?4*u*(1-u):0;A.at(X,13-3*sin(clamp(u)*PI),PI*.999,13*max(0,h)).r('head',-14*h).r('legFL',-50*h).r('legFR',-50*h).r('legBL',50*h).r('legBR',50*h)}else{A.at(X,13,mix(PI,.2,ease((q-2.6)*2.4))).iki(t);S['mayu.y']=2.4*abs(sin(t*6.5))}
   if(q<2.1){S['osu.x']=S['mayu.x'];S['osu.y']=(S['mayu.y']||0)+14.2;S['osu.z']=S['mayu.z']-1;S['osu.rz']=.05*sin(q*9)}else{const u=clamp((q-2.1)/.12);S['osu.x']=mix(X,-20.8,u);S['osu.y']=mix(27.2,26.1,u);S['osu.z']=mix(9,1,u);const w=q-2.22;S['osu.sx']=S['osu.sy']=1+(w>0?.35*Math.exp(-w*3.4)*cos(w*13):0)}}
  /* ねこ：できあがりを、のぞきにくる */
  {const A=a.yuzu;A.iku(t,8.6,11,86,24,30,20,-.7);if(t>11)A.r('tail',0,26*sin(t*5)).r('head',-6,0,8)}
  if(iwai)for(const n of['f1','f2','f3']){const l={f1:0,f2:.18,f3:.36}[n],p=t-D-l;if(p>0)S[n+'.z']=1.8*Math.exp(-p*1.5)*abs(sin(p*6))}
  if(t>8.5&&t<10.5)m.hoshi=[-20.8,27,6]}}]})})();
