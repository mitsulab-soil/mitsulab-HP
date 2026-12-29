/* 子ども向けの施設案内：もりの図書館（架空。2026-12-24）。舞台のしくみは butai.js。時刻 t を渡すと、いつでも同じ絵になる */
(()=>{'use strict';const TJ=window.TEJUN,{T,K,Ko,mono,hako,cam,kf,clamp,ease,mix}=TJ.bu,{sin,cos,abs,min,max,PI,exp}=Math;
const C=['#e4573d','#f2b134','#5f9fd0','#4fa87a','#f08fb0','#8f76c9','#fff1d0','#ef8a3c'],rn=i=>{const x=sin(i*91.7+2.3)*43758.5453;return x-Math.floor(x)};
/* 本棚：左下の奥が原点 */
const tana=(k,X,Z,w,h,d,dan,s)=>{k.box(X,0,Z,X+w,h,Z+1,'#a8703f').box(X,0,Z,X+1.6,h,Z+d,'#b98352').box(X+w-1.6,0,Z,X+w,h,Z+d,'#b98352');const H=(h-1.4)/dan;for(let i=0;i<=dan;i++)k.box(X,i*H,Z,X+w,i*H+1.4,Z+d,'#c98f5a','#dba871');let n=s;for(let i=0;i<dan;i++)for(let x=X+2;x<X+w-4;){const b=1.5+rn(n++)*1.5,t=(H-1.6)*(.64+.3*rn(n++));if(rn(n++)>.07)k.box(x,i*H+1.4,Z+1.2,x+b,i*H+1.4+t,Z+d-1.2-rn(n)*1.4,C[rn(n++)*8|0]);x+=b+.14}};
const ji=(k,p,x,y,z,s,c,d=1)=>p.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='#')k.box(x+i*s,y-j*s,z,x+(i+1)*s,y-(j-1)*s,z+d,c)}));
const HATE=['.###.','#...#','....#','...#.','..#..','.....','..#..'],ZZ=['#####','...#.','..#..','.#...','#####'];
const hon=(w,h,c,c2,s=1)=>hako(k=>k.box(-w/2*s,-h/2*s,-.9*s,w/2*s,h/2*s,.9*s,c).box((-w/2+.5)*s,(-h/2-.05)*s,-.6*s,(w/2+.06)*s,(h/2+.05)*s,.6*s,'#fffaf0').box(-w/4*s,h/8*s,.9*s,w/4*s,h/3*s,1.05*s,c2));
/* みんなの、ふだんの場所 */
const itsumo=(t,S,a)=>{a.toki.at(63,-27,-.25,3).iki(t);a.zakuro.at(-42,18,.3,7.4);neru(t,S,a);a.mayu.at(-32,-17,.25).iki(t*.8);for(const k of['hate','tobu','tobuN','honN','honT','fusagu','yubi'])S[k+'.v']=0;Object.assign(S,{'hako.sx':1,'hako.sy':1,'hako.sz':1,'hako.y':0})};
const neru=(t,S,a)=>{a.zakuro.mz(-.8+.35*sin(t*2)).r('head',24).r('wingL',0,-2).r('wingR',0,2);for(let i=0;i<3;i++){const p=(t*.26+i/3)%1;S[`z${i}.v`]=p<.96?1:0;S[`z${i}.x`]=-38+p*8+1.2*sin(p*7);S[`z${i}.y`]=16.5+p*13;S[`z${i}.z`]=20;S[`z${i}.rz`]=.16*sin(p*9)}},okiru=S=>{for(let i=0;i<3;i++)S[`z${i}.v`]=0};
const motsu=(A,u=0)=>A.r('armL',-66-12*u,0,12).r('armR',-66-12*u,0,-12);
const te2=(S,n,x,y,z,ry=0,rz=0,rx=0)=>Object.assign(S,{[n+'.v']:1,[n+'.x']:x,[n+'.y']:y,[n+'.z']:z,[n+'.ry']:ry,[n+'.rz']:rz,[n+'.rx']:rx});
const honN=(S,u=0,rz=0)=>te2(S,'honN',0,1.9+1.3*u,6,0,rz),honT=(S,u=0,rz=0)=>te2(S,'honT',0,1.5+1.3*u,6,0,rz);
TJ.tasu('toshokan',{ja:'もりの{図書館|としょかん}の、やくそく',en:'How we use Mori Library',bg:'#eee6d2',kodomo:1,owari:['また、あそびに きてね。','Come and see us again!'],shu:['もりの図書館は、架空の施設です。','Mori Library is a fictional place.'],
 tukuru(g,o,ko){g.add(hako(k=>{k.box(-84,-5,-40,96,0,110,'#b98a58','#e6c492');for(let i=0;i<19;i++)k.box(-84,0,-40+i*8.2,96,.1,-39.7+i*8.2,'#d3a970');k.box(-84,0,-44,96,62,-40,'#f7efdd').box(-83,0,-40,96,2.6,-39,'#b98a58');
  /* 窓 */k.box(9,21,-40,39,49,-39.6,'#a5d8ec').box(9,21,-39.8,39,27,-39.5,'#a9d290').box(14,27,-39.8,20,33,-39.5,'#8fc07a').box(29,27,-39.8,36,31,-39.5,'#9acb86');for(const[a,b,c,d]of[[7,19,41,21],[7,49,41,51],[7,19,9,51],[39,19,41,51],[23,21,25,49]])k.box(a,b,-40,c,d,-38.6,'#fffaf0');
  /* じゅうたんと、低い机 */k.box(-72,.1,1,-13,.6,38,'#6fae92','#86c0a5').box(-68,.6,5,-17,.7,34,'#a6d6bd');k.box(-54,6,10,-30,7.6,27,'#c98f5a','#e0b27c');for(const[x,z]of[[-53,11],[-33,11],[-53,24],[-33,24]])k.box(x,.6,z,x+2,6,z+2,'#a8703f');
  /* ことりの、ざぶとん */k.box(-47,7.6,13,-37,8.6,23,'#e8837a','#f3a298');
  /* 受付 */k.box(47,0,-20,81,6.6,-9,'#c98f5a').box(45.6,6.6,-21,82,8,-7.6,'#dba871','#efc48d').box(50,1.6,-9,78,5.2,-8.6,'#e8c796');for(const x of[73,75.2,77])k.box(x,8,-17,x+1.8,12.5-(x-73)*.3,-12,x<74?'#e4573d':x<76?'#f2b134':'#5f9fd0');
  /* 受付のしるし */k.box(70,17,-40,86,33,-38.8,'#3f7fb5').box(71.1,18.1,-38.8,84.9,31.9,-38.5,'#4b91cb');ji(k,HATE,74,28.9,-38.5,1.6,'#ffffff',.7)}));
  /* 左の壁：影を落とさず、暗くもならない */
  g.add(new K().box(-88,0,-44,-84,62,110,'#fff').mesh(new T.MeshBasicMaterial({color:'#e3d8c0'}),false));g.add(hako(k=>k.box(-84,0,-40,-83,2.6,110,'#b98a58')));
  g.add(hako(k=>{tana(k,-82,-39.5,40,43,9,4,3);tana(k,-41,-39.5,40,43,9,4,170)}));
  for(const[k,x,y,z,s]of[['bonsai',88,0,-31,.8],['d_ladder',4,0,-34,1.5]]){const m=mono(k,s);m.position.set(x,y,z);g.add(m)}
  /* 返す箱 */
  o.hako=hako(k=>{k.box(-7.6,0,-5,7.6,3.2,5,'#ef7f3c','#f79a5e').box(-8.4,3.2,-5.8,8.4,4.1,5.8,'#fff1d0','#fffaf0').box(-7,4.1,-2.4,7,4.2,2.6,'#5a3a26');k.box(-3.2,.6,5,-.2,2.8,5.4,'#fffaf0').box(.2,.6,5,3.2,2.8,5.4,'#fffaf0').box(-.2,.5,5,.2,2.7,5.5,'#c65f22');for(const y of[1.1,1.9])k.box(-2.7,y,5.4,-.8,y+.35,5.5,'#ef7f3c').box(.8,y,5.4,2.7,y+.35,5.5,'#ef7f3c')});o.hako.position.set(30,0,14);
  const B='#5f9fd0',G='#4fa87a',W='#fff1d0';o.tobu=hon(8.6,7.4,B,W,.66);o.tobuN=hon(8.6,7.4,G,W,.66);o.hate=hako(k=>ji(k,HATE,-3,5,0,1.2,'#e4573d',1.2));for(let i=0;i<3;i++)o['z'+i]=hako(k=>ji(k,ZZ,-1.1-i*.2,1.1,0,.44+i*.1,'#ffffff',.5));
  for(const k of['hako','tobu','tobuN','hate','z0','z1','z2'])g.add(o[k]);
  for(const k of['nae','tane','toki','zakuro','mayu'])ko[k]=new Ko(k);
  /* 手に持つ本は、上半身に付ける。両はしに、にぎる手 */
  const H='#f6c9a0',motu=(c,q)=>{const b=hon(8.6,7.4,c,W);b.add(hako(k=>{for(const e of[-1,1]){const x=e*4.1;k.box(x-1.1,-1.9,.6,x+1.1,.7,1.9,H).box(x-1.1+e*.5,-2.1,-2.4,x+1.1+e*.5,.9,.6,q)}}));return b};o.honN=motu(G,'#5b7f5d');ko.nae.up.add(o.honN);o.honT=motu(B,'#e3b23c');ko.tane.up.add(o.honT);
  o.fusagu=hako(k=>{for(const e of[-1,1]){const b=(x0,y0,z0,x1,y1,z1,c)=>k.box(min(e*x0,e*x1),y0,z0,max(e*x0,e*x1),y1,z1,c);b(.15,1.2,5.4,2.7,3.7,6.8,H);b(2.7,.4,4.6,5,2.8,6.6,'#e3b23c');b(4,-1.4,1.6,6,1.4,5,'#e3b23c')}});ko.tane.P.head.add(o.fusagu);
  o.yubi=hako(k=>k.box(-.65,1.5,4.6,.65,4.9,5.7,'#f1bd92').box(-1.6,-.6,4.6,1.6,1.7,6.4,H).box(1.6,-1.2,3.8,3.9,1,6.2,'#5b7f5d').box(3.3,-2.4,1.2,5.6,.2,4.8,'#5b7f5d'));ko.nae.P.head.add(o.yubi)},
 T:[
 {s:7,k:.7,ja:'{本|ほん}は、{両手|りょうて}で もってね。',en:'Hold books with both hands.',
  f(t,S,a,m){cam(S,-18,12,-2,78,.1,.2);itsumo(t,S,a);a.mayu.at(-46,-14,.4).iki(t*.8);const N=a.nae,q=t-1.9,h=kf(t,[3.5,0],[3.8,1],[4.1,.1],[4.4,1],[5,0]);
   if(t<1.9){const h=kf(t,[.2,0],[.9,1],[1.5,1],[1.9,.5]);N.at(-26,-25,PI*.86).iki(t).r('armL',-150*h,0,10).r('armR',-150*h,0,-10).r('head',-14*h)}else{N.iku(q,0,1.5,-26,-25,-24,5,.2);motsu(N,h);N.r('head',t>4.6?6:2,8*kf(t,[4.6,0],[5,1]))}
   if(t>1.25)t<1.9?te2(S,'honN',0,kf(t,[1.25,11],[1.9,3.4]),7.2):honN(S,h);
   const T=a.tane,w=sin(t*2.6);T.at(-2+3*w,8,-.18+.16*w).aruku(3*w,.7);motsu(T,h);S['tane.lean']=-9+4*sin(t*2.6+1);honT(S,h,.05*w)}},
 {s:7,k:.5,ja:'へやの {中|なか}は、ゆっくり あるこう。',en:'Inside, let’s walk slowly.',
  f(t,S,a,m){cam(S,4,11.5,24,76,.06,.2);itsumo(t,S,a);const T=a.tane,N=a.nae;T.iku(t,.1,5.4,34,33,-10,36,-.1);motsu(T);honT(S);N.iku(t,.4,5.7,49,31,7,35,-.25);motsu(N);honN(S);a.mayu.iku(t,.6,5.9,62,32,24,37,-.4);if(t>5.7){const h=ease((t-5.7)/.5);T.r('head',4*h,0,14*h);N.r('head',4*h,0,-14*h)}}},
 {s:8,k:.42,ja:'ことりが、おひるね{中|ちゅう}。ちいさな こえで はなそう。',en:'The little bird is napping. Let’s speak softly.',
  f(t,S,a,m){cam(S,-42,11.5,18,64,.05,.2);itsumo(t,S,a);const T=a.tane.at(-63,20,1).iki(t),N=a.nae.at(-21,20,-1).iki(t+.5);a.mayu.at(-29,-16,-.2).iki(t*.8);
   if(t>1){const h=kf(t,[1,0],[1.5,1],[4.4,1],[5,0]);if(h>.35){N.kesu('armR');S['yubi.v']=1}N.r('armR',-60*h).r('head',4*h,0,8*h).lean(7*h);S['nae.yaw']=mix(-1,-.45,h)}
   if(t>1.9&&t<4.8){const h=kf(t,[1.9,0],[2.3,1],[4.2,1],[4.8,0]);T.r('head',7*abs(sin((t-1.9)*3))*h);S['tane.yaw']=mix(1,.5,h)}
   if(t>4.8){const h=kf(t,[4.8,0],[5.4,1]);T.r('armR',-40*h).r('armL',-40*h).lean(14*h).r('head',4,0,8*sin(t*3)*h);if(t>5.2)m.koe=[[-57,9.2,24,1,0]];N.r('head',5*abs(sin(t*2.4))*h)}}},
 {s:8,k:.27,ja:'よみおわったら、この はこへ そっと。',en:'All done? Gently place the book in this box.',
  f(t,S,a,m){cam(S,30,9.5,12,54,.06,.2);itsumo(t,S,a);a.mayu.at(48,16,-.7).iki(t);
   /* 両手で持ったまま口の上へ。立てて、ゆっくり下ろし、入ってから手をはなす */
   const go=(k,h,b,x,l)=>{const A=a[k].at(x,6,0,1.4).iki(t),N=k==='nae',y0=N?1.9:1.5,q=t-l,u=kf(q,[0,0],[.9,1]),d=kf(q,[1.1,0],[2.5,1]),o=kf(q,[2.5,0],[3.1,1]);
    if(q<2.5){A.r('armL',-66-42*u+20*d,0,12).r('armR',-66-42*u+20*d,0,-12).r('head',5*u).lean(3*u);te2(S,h,0,y0+(N?3.6:4)*u-(N?6.6:7)*d,6+5.4*u,0,0,0)}
    else{A.r('armL',mix(-88,0,o),0,12*(1-o)).r('armR',mix(-88,0,o),0,-12*(1-o)).r('head',5*(1-o)).lean(3*(1-o));S[h+'.v']=0;if(o>=1)A.r('head',5*abs(sin(t*3)))}};
   go('tane','honT','tobu',26,.3);go('nae','honN','tobuN',34,3.5);if(t>6.8){a.tane.tefuri(t);a.nae.tefuri(t+.3)}}},
 {s:7.5,k:.72,ja:'こまったら、{青|あお}い ぼうしの {人|ひと}に きいてね。',en:'Need help? Ask the person in the blue cap.',
  f(t,S,a,m){cam(S,60,15.5,-8,80,.02,.17);itsumo(t,S,a);const N=a.nae,O=a.toki,T=a.tane;N.at(55,5,kf(t,[1.2,.35],[1.8,1.95])).iki(t);T.at(43,7,.7).iki(t+.3);a.mayu.at(80,6,-.7).iki(t);
   if(t<2.6){N.r('head',0,14*sin(t*2.4)).r('armR',-110,0,-30);te2(S,'hate',54.5,19.6+.8*sin(t*4),5,.2+.5*sin(t*2));S['hate.v']=t>.3?1:0}
   S['toki.yaw']=kf(t,[1,-.25],[1.6,-.5]);if(t>1.3&&t<3.2)O.tefuri(t);else O.iki(t);if(t>=3.2&&t<5)O.r('armR',-20).r('armL',-88,0,-6+8*sin(t*5)).r('head',7+3*sin(t*5)).lean(10);
   if(t>=2.6&&t<5)N.r('head',4+5*abs(sin(t*3)));if(t>=5){const h=ease((t-5)/.4);S['nae.yaw']=mix(1.95,.15,h);S['toki.yaw']=mix(-.5,0,h);N.tefuri(t);O.tefuri(t+.2);T.tefuri(t+.5);S['tane.yaw']=mix(.7,.2,h)}}}]})})();
