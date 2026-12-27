/* © mitsulab. 足したこびっと 十種（2026-12-28）。粒の細かさ・陰・目の描き方は kobito-iki.js と同じ。形は式だけで持つ。
   座標：x=0 がまん中・y=0 が足の裏・z は前が＋。hone＝骨の名前（書かない種は今までの骨）。
   ug(子, 動き, 時, 歩みの位相, 刻み)＝その種だけの動き。返した値だけが、いつもの動きに上書きされる */
import{IKI,DOGU}from'./kobito-iki.js?v=1228a';
const{ke,sk,hs,mz,cl,ashi,mimi,hane,poly,seg}=DOGU,{abs,hypot,sin,cos,atan2,min,max,floor,exp,sign,PI}=Math,ME='1e2a30',HO='f09c84',D=PI/180;
/* 流れる時間と、なめらかな移り */
const toki=(o,dt)=>o.jk=(o.jk??Math.random()*9)+min(dt,.1),yuru=(o,n,v,dt,k=9)=>{const a=o[n]??v;return o[n]=a+(v-a)*(1-exp(-min(dt,.1)*k))};
const muki=(p,x,y=0,z=0)=>{if(p)p.w=[x*D,y*D,z*D]},soku=(p,x,y,z)=>{p.r=[x,y,z];p.w=[x,y,z]};
/* 暗い顔の目：下がわにだけ、うすい三日月 */
const me2=(t,cx,cy,rx,ry,wa,c=ME,ka=0)=>t.ryo(t=>t.f(cx-rx-.5,cx+rx+.5,cy-ry-.5,cy+ry+.5,(x,y)=>(abs(x-cx)/(rx+.5))**2.3+(abs(y-cy+(x-cx)*ka)/(ry+.5))**2.3<=1&&y<cy-ry*.35?wa:0)).me(cx,cy,rx,ry,c,1,ka);
/* jimen＝地面をはう子（どの節も地面より下に行かない） */
/* つながる節：前の端から後ろへ、向きをつみ重ねて置く。長い体は、まん中がいつも足もとに来る */
const kusari=(o,dt,k,N,L,yaw,tate,y0=0,S)=>{const n=N.length,f=1-exp(-min(dt,.1)*k);if(!o.H)o.H=N.map((_,i)=>[yaw(i)*D,tate(i)*D]);let X=0,Z=0,Y=y0=yuru(o,'y0',y0,dt,k),cx=0,cz=0,w=0;const q=[];
 for(let i=0;i<n;i++){const h=o.H[i];h[0]+=(yaw(i)*D-h[0])*f;h[1]+=(tate(i)*D-h[1])*f;const l=L[i],c=cos(h[1]),d=[sin(h[0])*c,sin(h[1]),cos(h[0])*c];q.push([X-d[0]*l/2,Y-d[1]*l/2,Z-d[2]*l/2]);X-=d[0]*l;Y=max(0,Y-d[1]*l);Z-=d[2]*l;cx+=q[i][0]*l;cz+=q[i][2]*l;w+=l}
 for(let i=0;i<n;i++){const p=o.Q[N[i]],h=o.H[i];p.x=q[i][0]-cx/w;p.z=q[i][2]-cz/w;p.y=p.p[1]+q[i][1];p.s=S?S(i):1;if(o.jimen){const b=p.y-p.p[1]*cos(h[1])*p.s-L[i]*.46*abs(sin(h[1]));if(b<0)p.y-=b}soku(p,-h[1],h[0],0)}};
/* 六本・八本の脚：となりと互いちがいに運ぶ */
const mushi=(o,a,ph,n,fu=11,ag=9)=>{const g=a==='aruku'||a==='hashiru';for(let i=1;i<=n;i++)for(const[s,q]of[['R',1],['L',-1]]){const p=o.Q['leg'+i+s];if(!p)continue;const u=(ph*2+((i+(q>0))%2)*.5)%1*2*PI;muki(p,0,g?q*fu*cos(u)*(i<n/2+.6?1:1):0,g?q*max(0,sin(u))*ag:0)}};
/* 羽をたたむ・ひろげる：たたんだ羽と、ひろげた羽を持ちかえる */
const TB={kakeru:1,hashiru:1,tobu:1,banzai:1,haneru:1,tefuri:1,odoru:1};
const SW={suwaru:1,neru:1,yomu:1},suwari=(q,d)=>({mz:0,uz:-d+.1*sin(q*1.5)});
const tsubasa=(o,a,t,dt,h0,h1,hv,kaku=1)=>{const f=yuru(o,'hf',TB[a]?1:0,dt,16),v=f>.45,Q=o.Q,A=sin(t*hv)*kaku;for(const[n,q]of[['R',1],['L',-1]]){if(Q['wing'+n]&&o.kasane)Q['wing'+n].s=v?0:1;const p=Q['hane'+n];p.s=v?min(1,.5+f*.5):0;const b=a==='tefuri'?(q>0?48+26*sin(t*12):8):h0+h1*A;p.w=[0,0,q*b*D];if(!v)p.r=[0,0,q*70*D]}return v};
const NAM=(n,...k)=>Array.from({length:n},(_,i)=>'n'+(i+1));
export const SHU2={};
/* ── ツバメ：額とのどの赤茶、胸の細い帯、藍の背、白い腹。二またの尾の外の羽が長く、内がわに白い点 */
{const AI='27406e',AI2='34548c',KU='262830',AK='a94e30',SI='f5f0e4',a=(x,y,z)=>hs(x,y,z)>.72?AI2:ke(AI,x,y,z,.8);
SHU2.tsubame={s:.74,nk:{kind:'tori',hy:8,fly:1,pv:{head:[0,8.6,1.6],wingL:[-3,7.4,2],wingR:[3,7.4,2],haneL:[-2.4,7.2,1],haneR:[2.4,7.2,1]}}};
IKI.tsubame={o:0,hone:['legL','legR','wingL','wingR','haneL','haneR','body','head'],p:{
 body:t=>{const c=(x,y,z)=>{const h=y-6-(z-1)*.2+abs(x)*.12;if(z>1.4&&y>7.4)return ke(AK,x,y,z,.7);if(z>.6&&y>6.5&&y<7.5&&abs(x)>.6)return AI;return sk(h-1,x,y,z,.7)?ke(SI,x,y,z,.6):a(x,y,z)};
  t.l([0,6,1.2],[0,4.7,-5],3.85,1.9,c).e(0,5.7,1.4,3.7,3.9,3.4,c);
  t.ryo(t=>t.r(0,4.6,3,5,-17.5,-4.6,(x,y,z)=>{const u=(-4.6-z)/12.9,Y=4.5-u*1.1;if(abs(y-Y)>.36)return;const so=.9+u*3.1,w=u<.45?1.1:.62-u*.3;const uchi=u<.42-abs(x-.4)*.02&&x<.6+u*4;return abs(x-so)<w||uchi?(z<-8.2&&z>-9.3&&x<so-.1||u>.4&&u<.5&&x<so?SI:hs(x,1,z)>.75?AI:KU):undefined}))},
 head:t=>{t.e(0,10.6,2.4,4.1,3.6,4.1,(x,y,z)=>{if(z>1.6&&y<9.7-max(0,abs(x)-1.2)*.55)return ke(AK,x,y,z,.7);if(z>4&&y>11&&y<13.4&&abs(x)<2.1-abs(y-12)*.75)return ke(AK,x,y,z,.7);return a(x,y,z)},2.15).e(0,10,6.3,.8,.6,1.3,(x,y,z)=>y<10?'463a34':'2a2628');
  t.me(2.75,11.2,.75,1.05,'0f141a').ho(3.2,9.4,.75,.5,'ee9a80')},
 wing:t=>t.r(.6,5,2,10,-12.6,3.4,(x,y,z)=>{const u=(3-z)/15.4,Y=7-u*3.1,H=2.5*max(0,1-u)**.75*(u<.12?.6+u*3.3:1)+.2,X=4.2-u*3-((y-Y)/3)**2*.8;return u>=0&&u<=1&&abs(y-Y)<=H&&x<=X&&x>X-.9?u<.42&&y>Y-H*.3?a(x,y,z):(floor(y*2)+99)%3===0?'3c4356':KU:undefined}),
 hane:t=>hane(t,[2,1.4],[17,-6.5],7,(u,s)=>s>0?.35+1.5*sin(PI*min(1,u*1.05+.02))**.8:.3+3.5*(1-u)**.85,(u,v,s)=>v>.1&&u<.55||u<.3?a(s,1,v*3):abs((s*.55+v*1.4)%1.5-.75)<.2?'3c4356':KU),
 leg:t=>{t.l([1.3,2.2,.6],[1.3,.4,.9],.55,.4,'5a4038');for(const x of[.6,1.3,2])t.s([[1.3,.2,.9],[x,.2,2.3]],'5a4038')}},
 ug(o,a,t,ph,dt){o.kasane=1;const q=toki(o,dt),fu=a==='kakeru'?cl(sin(q*1.3)*2+1.1,.12):1,v=tsubasa(o,a,t,dt,6,38,23,fu);o.Q.legL.s=o.Q.legR.s=v&&(a==='kakeru'||a==='hashiru')?0:1;if(!v){muki(o.Q.wingL,0);muki(o.Q.wingR,0)}if(a==='kakeru'||a==='hashiru'){o.Q.haneL.w[2]+=.16*sin(q*.9);o.Q.haneR.w[2]+=.16*sin(q*.9);muki(o.Q.head,-8,0,0);return{le:12,kt:9*sin(q*.9),k:40,...(a==='kakeru'?{uz:2.6}:{})}}if(SW[a])return suwari(q,1)}}}
/* ── シジュウカラ：黒い頭に白い頬、のどから尾の付け根まで続く黒い帯（雄は太い）、黄緑の背、翼の白い一本の帯、尾の外がわの白 */
{const KU='25282f',SI='f7f3e8',MI='a2a85a',AO='8597a9',AO2='6f8295',b=(x,y,z)=>ke(AO,x,y,z);
SHU2.shijukara={s:.72,nk:{kind:'tori',hy:8,pv:{head:[0,8,.6],wingL:[-3.8,7.2,1],wingR:[3.8,7.2,1],haneL:[-3,7,.4],haneR:[3,7,.4]}}};
IKI.shijukara={o:0,hone:['legL','legR','wingL','wingR','haneL','haneR','body','head'],p:{
 body:t=>{t.l([0,5.4,-4.4],[0,6,-11.4],1.7,1.15,(x,y,z)=>abs(x)>.95?SI:y<5.6+(-z-4.4)*.08?'dfe0dc':hs(x,1,z)>.7?AO:'4f5d6c').e(0,5.6,-.5,4.5,4.4,5.1,(x,y,z)=>{const s=abs(x);if(z>-3&&y<9&&s<(y<4?1.55:1.15)&&(z>1||y<3.4))return KU;if(z>-1.6&&y>7.3&&z>y*.4-4)return KU;if(y>6.9-(z<0?.5:0)+max(0,z-1.4)*1.4)return sk(-z-4,x,y,z,1.4)?ke(MI,x,y,z,.9):b(x,y,z);return s>3.2&&y>3?ke('e6e2d6',x,y,z,.7):ke(SI,x,y,z,.6)},2.15)},
 head:t=>{t.e(0,9.9,1.2,4.5,3.6,4.1,(x,y,z)=>{const s=abs(x),u=z-1.7;if(s>1.2&&(u/3.5)**2+((y-8.95)/1.65)**2<1)return ke(SI,x,y,z,.6);if(z<-1.5&&s<1.1&&y>8&&y<11)return SI;return hs(x,y,z)>.82?'3b414e':KU},2.15).l([0,9.6,4.9],[0,9.4,6.9],.85,.35,'3d3b3e');
  me2(t,2.5,11.2,.8,1,'5d6679','0a0d10');t.ho(3.3,8.9,.8,.5)},
 wing:t=>t.r(3,5.6,3,9.4,-8.6,2.6,(x,y,z)=>{const u=(2.4-z)/10.6,v=(y-(7-u*2))/(2.35*(1-u**2.4)+.25),q=5.1-u*1.7-abs(v)*.5;return u>=0&&u<=1&&abs(v)<=1&&x<q&&x>q-1?abs(u-.36-v*.06)<.052?SI:u<.32?b(x,y,z):(floor(y*2)+99)%3===0?'aebccb':u>.6?'475361':AO2:undefined}),
 hane:t=>hane(t,[2.6,.6],[12.6,-1.4],6.6,(u,s)=>s>0?.5+1.2*sin(PI*min(1,u+.05)):4.4*(1-u**3.2)**.6*(.8+.2*u)+.2,(u,v,s)=>abs(v+.12+u*.3)<.13&&u<.75?SI:v>-.1-u*.2?b(s,1,v*3):abs((s*.7+v*.5)%1.6-.8)<.2?'aebccb':'566473'),
 leg:t=>{t.l([1.5,2,0],[1.5,.4,.2],.55,.4,'76828f');for(const x of[.6,1.5,2.4])t.s([[1.5,.2,.2],[x,.2,2]],'76828f');t.s([[1.5,.2,0],[1.5,.2,-1.3]],'76828f')}},
 ug(o,a,t,ph,dt){o.kasane=1;const q=toki(o,dt),v=tsubasa(o,a,t,dt,14,48,34);if(a==='kakeru'||a==='hashiru')muki(o.Q.head,-8);if(!v){muki(o.Q.wingL,0);muki(o.Q.wingR,0)}if(SW[a])return suwari(q,1);if(a==='kakeru')return{le:5,uz:1.2};if(a==='tatsu'&&(q%5)<1.4){o.Q.head.w=[-6*D,.5*sign(sin(q*9)),.18*sign(sin(q*9))];return{k:22}}}}}
/* ── ジョロウグモ（雌）：頭胸と腹の二つ、八本の脚（三番目が短い）、八つの目、黄と青緑の縞、腹のわきの赤 */
{const GI='cbc8bc',KU='2b2729',KI='e9c144',AO='6d9c9f',AK='c9402f',Z=[3.8,2.6,1.2,0];
const LEG=[[[5,8.6,6.8],[7.3,4.4,10.2],[7.9,.25,12]],[[6,8.4,4.2],[9.3,4.2,6.3],[10.4,.25,7.4]],[[5,6.8,.4],[7,3.2,-.5],[7.5,.25,-.9]],[[5.8,8.4,-2.8],[8.8,4.2,-6.8],[9.7,.25,-9]]];
const pv={head:[0,5.6,3.4]};for(let i=1;i<5;i++){pv[`leg${i}L`]=[-2,4.8,Z[i-1]];pv[`leg${i}R`]=[2,4.8,Z[i-1]]}
SHU2.kumo={s:.7,nk:{kind:'yotsu',hy:4,L:3,pv}};
const p={body:t=>{t.e(0,5.2,1.8,3.1,2.4,3.3,(x,y,z)=>y>6.4&&abs(x)<.5&&z<1.6?'8a8378':y<4?'5b5148':ke(GI,x,y,z),2.1).e(0,5.4,-1.6,1,1,1,'5b5148');
  t.r(-4,4,2,11,-13.6,-1.4,(x,y,z)=>{const u=(-1.4-z)/12,R=3.75*(1-abs(u*2-1)**2.8)**.5*(1-u*.12),cy=6.3+u*.4,e=hypot(x,(y-cy)*1.06);if(!(e<=R))return;const s=abs(x),h=y-cy;if(u>.95)return'6a5a4a';if(h<-1.1){if(u>.52&&s>.9)return ke(AK,x,y,z,.8);return s<1?'8a7a4c':(floor(z*2)+99)%3?KU:KI}if(h<-.2&&s>R*.6)return u>.6?AK:abs((u*7)%1-.5)<.26?KU:KI;const f=(u*5.2+.12+s*.03)%1;return f<.42?ke(AO,x,y,z,.8):f<.5||f>.93?'4a4436':ke(KI,x,y,z,.8)})},
 head:t=>{t.e(0,5.9,5.1,3.55,3,2.9,(x,y,z)=>ke(z<4.4&&abs(x)>1.6?'aaa598':GI,x,y,z,.8),2.2).ryo(t=>t.l([.8,4.3,6.9],[.75,3.4,7.3],.8,.6,(x,y,z)=>ke('6e5c50',x,y,z)).l([2.2,4.3,6.6],[2.5,3.2,8.6],.5,.5,KI).l([2.5,3.2,8.6],[2.2,2.4,9.4],.5,.4,KU));
  t.me(1.55,6.3,.95,1.1,'151a1f').ryo(t=>t.f(.5,1,8,8.5,()=>'151a1f').f(3,3.01,6.5,6.51,()=>'151a1f').f(2.5,2.51,7.7,7.71,()=>'151a1f')).ho(2.5,4.6,.7,.45)}};
LEG.forEach((q,i)=>p['leg'+(i+1)]=t=>{const c=u=>(x,y,z,w)=>{const s=(u+w)*2.3%1;return s>.3&&s<.62?KI:KU};t.l([2,4.8,Z[i]],q[0],.65,.6,c(0)).l(q[0],q[1],.6,.5,c(1.05)).l(q[1],q[2],.5,.38,c(2.1))});
IKI.kumo={o:0,hone:['leg1L','leg1R','leg2L','leg2R','leg3L','leg3R','leg4L','leg4R','body','head'],p,
 ug(o,a,t,ph,dt){const q=toki(o,dt),Q=o.Q;mushi(o,a,ph,4,12,8);const h=[0,0,0];let m={mz:0,uz:.12*sin(q*2),mr:0,le:0,kt:0};
  if(a==='tatsu'){const u=q%4.2;if(u<.9)for(const[n,s]of[['leg1R',1],['leg1L',-1]])Q[n].w=[-.16*max(0,sin(u*14+(s>0?0:1.6))),0,s*.05];m.k=30;h[1]=.12*sin(q*.7)}
  if(a==='tefuri'||a==='aizu'){Q.leg1R.w=[-.5-.22*sin(t*11),.1,.1];Q.leg1L.w=[0,0,0];m.k=26}
  if(a==='suwaru'||a==='yomu'||a==='neru'){m.uz=-1.3+.15*sin(q*1.5);for(let i=1;i<5;i++)for(const[n,s]of[['R',1],['L',-1]])Q['leg'+i+n].w=[0,0,s*.0];m.uz=-.9+.12*sin(q*1.4)}
  if(a==='tobu'||a==='banzai'||a==='haneru'){m.mz=2.6*abs(sin(t*6));m.k=30}
  Q.head.w=h;return m}}}
/* ── ミミズ（フトミミズのなかま）：目も耳もない。輪の体と、第14〜16節をかこむ色のちがう帯（環帯） */
{const SE='b3706a',HR='e2b3a2',KT='ecc4a6',N=['head',...NAM(8),'tail'],L=3.6,NL=N.map(()=>L),n=N.length;
const c=(i,x,y,z)=>{const s=L*(i+.5)-z,f=floor(s*2+1e-6);if(s>=13&&s<16)return ke(s<13.5||s>=15.5?'cf9a7e':KT,x,y,z,.6);const b=sk(y-1.7+abs(x)*.1,x,y,z,.7)?HR:SE;return f%2?mz(b,'6e3a40',.17):y>2.8&&abs(x)<.5?mz(b,'5e3038',.5):hs(x,y,s)>.8&&b===SE?'b0706a':b};
const wa=(i,t)=>{const r=i===0?2.05:i===n-1?1.7:2.1,cy=2.1;t.r(-3,3,0,5,-L/2-(i===n-1?.9:1.2),L/2+(i===0?.3:1.2),(x,y,z)=>{let R=r;const s=L*(i+.5)-z;if(i===0)R*=min(1,.62+max(0,s+.3)*.34);if(i===n-1){const u=cl((s-L*(n-1))/(L+.9));R*=(1-u**2.4*.72)}if(s>=13&&s<16)R+=.22;const e=max(0,abs(z)-L/2);if(e&&!(i===0&&z>0)&&!(i===n-1&&z<0))R*=(1-(e/1.3)**2*.62)**.5;return hypot(x,(y-cy)*1.02)<=R?c(i,x,y,z):undefined})};
const pv={};N.forEach(k=>pv[k]=[0,2.1,0]);SHU2.mimizu={s:.74,nk:{kind:'yotsu',hy:3,L:3,pv}};
const p={};N.forEach((k,i)=>p[k]=t=>{wa(i,t);if(i===0)t.e(0,2.5,2.1,1.05,.85,.9,(x,y,z)=>ke('c98a7e',x,y,z,.6)).f(-1.5,1.5,1,2,(x,y)=>{const a=abs(x);return(a<1?y<1.5:y>=1.5)?'8e5450':0}).ho(1.5,2.3,.5,.5,'f58f80')});
IKI.mimizu={o:0,hone:N,p,ug(o,a,t,ph,dt){o.jimen=1;const q=toki(o,dt),g=a==='aruku'||a==='hashiru',ne=a==='neru'||a==='suwaru'||a==='yomu',ag=a==='tobu'||a==='banzai'||a==='tefuri'||a==='aizu',w=g?ph*PI*2:q*1.5,am=yuru(o,'am',g?1:.32,dt,5);
  /* 太く短い節と、細く長い節が、前から後ろへ送られていく */
  const u=i=>sin(w*1.3+i*1.25),S=i=>1+.085*am*u(i);const LL=N.map((_,i)=>L*(1-.2*am*u(i)));
  kusari(o,dt,g?14:5,N,LL,i=>ne?-10+i*33:g?16*sin(w*.35-i*.62):38*sin(i*.8+.2*sin(q*.4)),i=>ne?(i<2?4:0):i<4?(ag?[-6,38,42,20][i]+8*sin(t*7):g?[-6,8,4,0][i]:[8+8*sin(q*.8),24,30,18][i]):0,ne?.5:ag?4.6+.6*sin(t*7):g?.7:4.2+.35*sin(q*.8),S);return{mz:a==='tobu'?1.5*abs(sin(t*6)):0,mr:0,uz:0,le:0,kt:0}}}}
/* ── ゲンジボタル（雄）：うす紅の胸に黒い十字、黒い前ばね、大きな複眼、腹の先の二つの節が光る */
{const KU='2a272b',KU2='3b373d',BE='ea8f88',HK='e6e2a8',L2=['leg1L','leg1R','leg2L','leg2R','leg3L','leg3R'],Z=[2.2,.6,-1];
const pv={head:[0,5,3],wingL:[-.4,6.9,1.8],wingR:[.4,6.9,1.8],haneL:[-1,6.6,-.4],haneR:[1,6.6,-.4],hikari:[0,4.1,-8.6]};for(let i=1;i<4;i++){pv[`leg${i}L`]=[-1.8,3.2,Z[i-1]];pv[`leg${i}R`]=[1.8,3.2,Z[i-1]]}
SHU2.hotaru={s:.72,nk:{kind:'tori',hy:5,fly:1,pv}};
const hara=(g,f)=>t=>t.l([0,4.4,-1],[0,3.9,-10],2.9+g,1.75+g,f);
IKI.hotaru={o:0,hone:[...L2,'haneL','haneR','wingL','wingR','body','head','hikari'],p:{
 body:t=>{t.e(0,4.5,.8,3,2.2,2.8,(x,y,z)=>ke(KU2,x,y,z,.7));hara(0,(x,y,z)=>z<-6.2?abs(z+8.6)<.27?'c9c48c':ke(HK,x,y,z,.5):(floor(z*2)+99)%4===0?'4a454b':KU)(t)},
 hikari:t=>hara(.42,(x,y,z)=>z>-6.2?0:abs(z+8.6)<.27?'e4f57c':'f6ffa0')(t),
 head:t=>{t.e(0,6.1,3.5,4,2.5,2.9,(x,y,z)=>y>6&&(abs(x)<.55||abs(z-3.7)<.55&&abs(x)<1.9)&&z<5.8?KU:ke(BE,x,y,z,.7),2.2).e(0,4.9,6.1,3.1,2.6,2.2,(x,y,z)=>ke(KU2,x,y,z,.6),2.2).ryo(t=>t.e(2.1,5.2,6.5,1.75,1.9,1.7,(x,y,z)=>ke('2f2a30',x,y,z,.5)).f(.3,3.9,3.2,7.2,(x,y)=>{const d=((x-2.1)/1.5)**2+((y-5.2)/1.65)**2;return d<=1?y<5.3&&d>.56?'efe3cc':'12171b':0}));
  for(const s of[2.2,-1.6])t.f(s,s+.01,5.9,5.91,()=>'e4e9e4');t.ryo(t=>{t.s([[1,7.2,7.2],[1.5,9.3,8.6],[2.9,11.4,10],[4.4,12.6,11]],KU);for(const[x,y,z]of[[1.5,9.3,8.6],[2.2,10.4,9.3],[2.9,11.4,10],[3.7,12,10.5],[4.4,12.6,11]])t.e(x,y,z,.55,.5,.55,KU2)}).ho(1.7,3.2,.65,.4,'f0988a')},
 wing:t=>t.r(0,4.4,3.9,8.4,-9.6,2.6,(x,y,z)=>{const d=(x/3.95)**2+((y-4.1)/3.45)**2+((z+3.1)/6.4)**2;return d<=1&&d>.62?x<.5||abs(x-1.75)<.26||abs(x-2.9)<.26?'454048':hs(x,y,z)>.8?KU2:KU:undefined}),
 hane:t=>hane(t,[.8,-.4],[13.6,-3.4],6.4,(u,s)=>(s>0?1.3:2.7)*sin(PI*(.1+.84*u))**.55,(u,v,s)=>v>.7||abs(v+.2-u*.2)<.12?'5d565e':abs(s%2.8-1.4)<.2?'8b848b':'b7b0b2'),
 ...Object.fromEntries([[4.6],[.6],[-4]].map(([q],i)=>['leg'+(i+1),t=>t.l([1.8,3.2,Z[i]],[3.6,2.6,(Z[i]+q)/2],.6,.5,KU).l([3.6,2.6,(Z[i]+q)/2],[4.3,.4,q],.48,.38,KU2).s([[4.3,.2,q],[4.7,.2,q+(i<2?.8:-.8)]],KU)]))},
 ug(o,a,t,ph,dt){const q=toki(o,dt),v=tsubasa(o,a,t,dt,14,40,62),Q=o.Q,f=o.hf;mushi(o,a==='hashiru'?'':a,ph,3,12,9);for(const[n,s]of[['wingR',1],['wingL',-1]])muki(Q[n],f*24,-s*f*58,s*f*16);
  /* 東日本の間合い：およそ四秒に一度、ふわりとともる */
  const u=q%4,h=u<1.7?sin(u/1.7*PI):0;o.hi=h;Q.hikari.s=h>.12?.9+.12*h:0;
  if(SW[a])return suwari(q,.9);if(a==='aruku')return{mz:0,uz:0,le:0,k:30};if(a==='kakeru')return{le:-16,uz:2+.4*sin(q*2.2)};if(a==='hashiru')return{mz:6+sin(q*3),le:-6}}}}
/* ── ダンゴムシ（オカダンゴムシ・雌）：胸の七つの板と七対の脚、折れ曲がる長い触角が一対。まるまる */
{const HI='656b73',HI2='7d838a',KB='4d525a',KI='d3bb77',R=4.8,N=['head','n1','n2','n3','n4','n5','n6','n7','tail'],z0=[6.6,4.5,2.8,1.1,-.7,-2.5,-4.2,-5.8,-7.4],WD=[.8,.9,.98,1.03,1.05,1.03,.98,.9,.76];
const ita=(i,t)=>{const w=WD[i],H=[.78,.88,.98,1.05,1.09,1.07,1,.88,.7][i];t.r(-6.4,6.4,.6,7.2,-2.6,2.6,(x,y,z)=>{const r=hypot(x/w,(y-.9)*1.04/H)/R;if(r>1)return;const h=.55+1.5*r;if(z>h||z<-h)return;if(z<-h+.55&&r>.86)return'8f959b';if(r>.86){const s=abs(x);if(i>0&&i<8&&(abs(s-1.5)<.55||abs(s-3.6)<.5)&&abs(z)<.8&&hs(floor(x),i,3)>.25)return KI}return hs(x,y,z+i*7)>.8?HI2:ke(y<2?KB:HI,x,y,z,.7)})};
const pv={legAL:[-2,2,0],legAR:[2,2,0],legBL:[-2,2,0],legBR:[2,2,0],legCL:[-2,2,0],legCR:[2,2,0]};N.forEach((k,i)=>pv[k]=[0,.9,0]);pv.kaku=[0,.9,0];
SHU2.dangomushi={s:.86,nk:{kind:'yotsu',hy:3,L:2,pv}};
const LZ=[4.5,2.8,1.1,-.6,-2.4,-4.1,-5.7],legs=I=>t=>{for(const i of I){const z=LZ[i];t.s([[2,2.2,z],[4.4,1.5,z+(3-i)*.12]],'b9b6a8').s([[4.4,1.5,z+(3-i)*.12],[5.4,.2,z+(3-i)*.32]],'cdcabb').s([[5.4,.2,z+(3-i)*.32],[5.4,.2,z+(3-i)*.32+.5]],'cdcabb')}};
IKI.dangomushi={o:0,hone:['legAL','legAR','legBL','legBR','legCL','legCR','kaku',...N],p:{legA:legs([0,3,6]),legB:legs([1,4]),legC:legs([2,5]),
 head:t=>{t.e(0,3.7,.4,3.9,3,2.5,(x,y,z)=>ke(y>5.4?HI:'858b92',x,y,z,.7),2.3);me2(t,2.05,4.2,.85,1.05,'c3c7c6','12171b');t.ho(2.8,2.6,.7,.45).f(-1,1,2,3,(x,y)=>{const a=abs(x);return(a<.5?y<2.5:y>=2.5)?'3b3f45':0});},
 kaku:t=>t.ryo(t=>t.l([1.3,4.9,2.2],[2.7,6.3,3.6],.55,.5,KB).l([2.7,6.3,3.6],[4.6,6.4,4.8],.5,.45,'8b9097').l([4.6,6.4,4.8],[5.7,4.8,6.6],.45,.35,KB)),
 ...Object.fromEntries(N.slice(1,8).map((k,i)=>[k,t=>ita(i+1,t)])),
 tail:t=>{for(let k=0;k<3;k++)t.r(-5,5,.6,6,-1.6,2.4,(x,y,z)=>{const s=2.2-k*1.1,r=hypot(x/(.78-k*.07),(y-.9)*1.1/(.8-k*.1))/R;return z<s&&z>s-1.4&&r<1&&r>.3?z<s-.9&&r>.84?'8f959b':ke(HI,x,y,z,.7):undefined});t.r(-3.6,3.6,.6,4.4,-2.6,0,(x,y,z)=>{const u=-z/2.6,w=3.2-u*1.5;return abs(x)<w&&y<3.6-u*1.7&&y>.9?abs(x)<1.5-u*.5?ke(HI2,x,y,z,.6):'565c64':undefined})}},
 ug(o,a,t,ph,dt){const q=toki(o,dt),ma=a==='neru'||a==='suwaru'||a==='korobu'||a==='tobu',m=yuru(o,'ma',ma?1:0,dt,5),e=m*m*(3-2*m),Q=o.Q,g=a==='aruku'||a==='hashiru',w=ph*PI*2;
  N.forEach((k,i)=>{const p=Q[k],f=(4-i)*40*D*e;p.x=0;p.z=z0[i]*(1-e)+0*e;p.y=.9+(R-1.85)*e+(g?.12*sin(w*2-i*.8):0);p.s=(1-abs(i-4)*.006*(1-e))*(i===0?1-.36*e:i===8?1-.12*e:1);soku(p,f+(i===0&&!ma?(.06*sin(q*1.7)):0),i===0?(1-e)*.16*sin(q*.8):0,0)});
  for(const[n,j]of[['A',0],['B',2.1],['C',4.2]])for(const[s,d]of[['R',1],['L',-1]]){const p=Q['leg'+n+s];p.s=e>.25?0:1;const u=w*2+j+(d>0?0:PI);muki(p,0,g?d*7*cos(u):0,g?d*7*max(0,sin(u)):0)}
  {const p=Q.kaku,h=Q.head;p.x=h.x;p.y=h.y;p.z=h.z;p.s=e>.3?0:1;soku(p,h.r[0]+.05*sin(q*5),h.r[1]+.04*sin(q*3.1),0)}return{mz:a==='tobu'?4*abs(sin(t*5)):0,mr:0,uz:0,le:0,kt:0,k:30}}}}
/* ── ニホンマムシ：太く短い胴、まんなかに点のある銭形の紋が左右に並ぶ。目のうしろの黒い帯、縦長の瞳、目と鼻のあいだのくぼみ（ピット器官） */
{const CH='b98f69',CH2='a87d58',KO='5a3c2c',UC='d0aa7e',HR='e3d3b6',L=4,N=['head',...NAM(9),'tail'],n=N.length,LL=[5,...Array(9).fill(L),4.4],r=s=>s<3?1.9:s<14?1.9+(s-3)/11*1:s<30?2.9:max(.5,2.9-(s-30)*.2);
const c=(s,x,y,z,cy,q)=>{const h=(y-cy)/q,a=abs(x);if(h<-.62)return(floor(s)+floor(x))%2?'8a7866':HR;const g=5,j=x>0?0:.5,k=floor(s/g+j)+.5-j,d=((s-k*g)/1.95)**2+((atan2(a,max(-.3,h)*q+.001)-.95)/.72)**2;if(d<.09)return KO;if(d<.52)return ke(UC,x,y,s);if(d<1)return ke(KO,x,y,s,.8);return hs(x,y,s)>.7?CH2:ke(CH,x,y,s,.9)};
const pv={shita:[0,2.2,5]};N.forEach((k,i)=>pv[k]=[0,i?r(5+(i-1)*L+2):2.4,0]);SHU2.mamushi={s:.72,nk:{kind:'yotsu',hy:3,L:3,pv}};
const p={};N.forEach((k,i)=>{if(!i)return;const s0=5+(i-1)*L,l=LL[i],cy=pv[k][1];p[k]=t=>t.r(-3.2,3.2,0,6.4,-l/2-1.4,l/2+1.4,(x,y,z)=>{const s=s0+l/2-z-5,e=max(0,abs(z)-l/2);let q=r(max(0,s+5));if(i===n-1&&z<0)q=max(.35,q*(1-cl(-z/(l/2+1.4))*.55));else if(e)q*=(1-(e/1.9)**2*.6)**.5;return hypot(x,(y-cy)*1.02)<=q?c(s+5,x,y,z,cy,q):undefined})});
/* 頭：上から見ると丸い三角。目の後ろがいちばん広い */
p.head=t=>{const ha=z=>z>4?3.0-(z-4)*.95:z>-1?3.0+(4-z)*.24:4.2-(-1-z)*.95;t.r(-5,5,.2,6,-4.4,6.2,(x,y,z)=>{const w=ha(z)*(z>4.6?max(0,1-((z-4.6)/1.7)**2)**.5:1),h=(z>1?2.3-(z-1)*.12:2.3)*(z<-2?1+(z+2)*.1:1)*(z>4.6?max(.2,1-((z-4.6)/2)**2)**.5:1),cy=2.6;if(w<=0||(abs(x)/w)**2.4+(abs(y-cy)/h)**2.4>1)return;const a=abs(x),b=y-cy;if(b<-.75)return ke(z>3.4?'d8bd97':'efe2c8',x,y,z,.6);if(z<2.6&&a>w*.55&&b<.95){if(b>.4)return'efdcb8';return b>-.7?'3d2a22':'efe2c8'}if(z<1&&b>1&&abs(a-1.5)<.7)return ke(KO,x,y,z);if(abs(b+.7)<.26&&z>2)return'8a6448';return ke(CH,x,y,z,.9)});
 t.ryo(t=>t.e(2.5,3.5,3,1.2,1.35,1.4,(x,y,z)=>{const f=atan2(z-2.7,x-1.9);return abs(f-.72)<.62-abs(y-3.5)*.3?'14100e':'dcae55'}).nu(2.8,3.3,4,4.01,3.6,3.61,()=>'f2efe2')
  .nu(1.9,3.4,2.5,3.1,4.1,4.7,()=>'2a1a16').nu(.5,.9,3,3.1,5.2,7,()=>'4a3024').nu(1.6,3.4,1.7,2.3,3.8,5,()=>'eea592'))};
p.shita=t=>{t.b(-.5,2,4,1,.5,3.5,'c25a5a').ryo(t=>t.b(.5,2,7,.5,.5,1.5,'c25a5a'))};
IKI.mamushi={o:0,hone:[...N,'shita'],p,ug(o,a,t,ph,dt){o.jimen=1;const q=toki(o,dt),g=a==='aruku'||a==='hashiru',ne=a==='neru',to=ne||a==='suwaru'||a==='yomu'||a==='tatsu'&&!o.nobi,ag=a==='tobu'||a==='banzai'||a==='tefuri'||a==='aizu'||a==='nozoku',w=g?ph*PI*2:q*.9;
  const TG=[0,6,28,74,120,163,203,240,274,306,336];/* とぐろ：頭がまんなかの上、しっぽが外の下 */
  const y=ne?2.6+.12*sin(q*1.3):ag?6.6+.5*sin(t*5):4.7+.22*sin(q*1.1);
  kusari(o,dt,g?16:3.2,N,LL,i=>g?(i?38:12)*sin(w*.8-i*.78):to||ag?TG[i]+(i?0:14*sin(q*.6)):TG[i],i=>g?(i<1?4:i<2?10:0):[ne?-4:-3+4*sin(q*.8),ne?14:ag?52:36,ne?24:ag?40:30,ne?6:ag?18:8][i]||0,g?.6:y);
  const h=o.Q.head,s=o.Q.shita,u=q%3.4,f=u<.5&&!ne?1:0;s.s=f;if(f){const Y=h.r[1],P=h.r[0],e=.4*sin(u*38);s.x=h.x;s.y=h.y-.2;s.z=h.z;s.p=[0,2.2,0];soku(s,P+e*.5,Y,0)}
  return{mz:a==='tobu'?2*abs(sin(t*5)):0,mr:0,uz:0,le:0,kt:0}}}}
/* ── サケ（シロザケ）：川へ帰るころの色。背びれ・脂びれ・尾びれ・尻びれが一枚ずつ、胸びれ・腹びれが二枚ずつ。背とひれに黒い点はない */
{const SE='59685f',WK='cfc6ac',HR='f0e9d8',AK='b9716b',MU='7a6a78',HI='8f8f80',N=['head','n1','n2','n3','tail'],LL=[7,5,5,5,7],C=[9.5,3.5,-1.5,-6.5,-12.5],Y=7.4;
const P=[[13.4,.7],[12.4,1.7],[11,2.5],[8,3.6],[4,4.4],[0,4.4],[-4,3.5],[-8,2.1],[-10.4,1.55],[-13,1.6]],H=z=>{for(let i=1;i<P.length;i++)if(z>=P[i][0]){const[a,b]=P[i-1],[c,d]=P[i];return d+(b-d)*cl((z-c)/(a-c))}return 1.5};
const c=(x,y,z)=>{const h=(y-Y)/H(z);if(h>.52)return ke(SE,x,y,z,1.1);if(h<-.62)return ke(HR,x,y,z,.6);if(z<6){const b=sin(z*1.25+sin(y*.9)*.9)+.55*sin(z*.6+y*.8+2);if(b>.55)return ke(AK,x,y,z,1.1);if(b<-.95)return ke(MU,x,y,z)}return h>.22&&hs(x,y,z)>.45?'8d9684':(floor(y*2)+floor(z*2))%2?WK:'dbd3bd'};
const dou=(i,t)=>{const l=LL[i],o=C[i];t.r(-3.4,3.4,2,13,-l/2-(i===4?0:1.1),l/2+(i?1.1:.6),(x,y,z)=>{const Z=z+o,h=H(Z),w=h*(Z>6?.74:.66)*(Z<-6?.8:1),e=max(0,abs(z)-l/2),q=e&&!(i===0&&z>0)?(1-(e/1.6)**2*.5)**.5:1;return Z<13.4&&Z>-12&&(x/w/q)**2+((y-Y)/h/q)**2<=1?c(x,y,Z):undefined})};
const hire=(t,o,F,x=0)=>t.r(x-.5,x+.5,0,15,-9,6,(a,y,z)=>poly(F,z+o,y)?(floor((z+o)*2+y)+99)%3===0?'a9a797':HI:undefined);
const pv={};N.forEach((k,i)=>pv[k]=[0,Y,0]);pv.muneL=[-2.3,5,3];pv.muneR=[2.3,5,3];SHU2.sake={s:.78,nk:{kind:'yotsu',hy:7,L:3,pv}};
IKI.sake={o:0,hone:[...N,'muneL','muneR'],p:{
 head:t=>{dou(0,t);t.nu(-4,4,3,11,-3.6,4.6,(x,y,z)=>{const Z=z+9.5;if(abs(hypot((y-Y)*.8,Z-9.6)-3.1)<.3&&Z<8&&abs(x)>.8)return'7c8074';if(Z<8.6)return;const h=(y-Y)/H(Z);return h>.45?ke(SE,x,y,z,.8):h<-.5?ke(HR,x,y,z,.6):ke('b9b79f',x,y,z,.8)});
  t.l([0,7,3],[0,6.2,4.2],1,.6,(x,y,z)=>ke('6d7a70',x,y,z,.7)).nu(-3,3,5.6,6.5,1.2,5,(x,y,z)=>abs(y-6.1+max(0,2.6-z)*.12)<.27?'4a4a44':undefined);
  t.ryo(t=>t.e(2.05,8.1,.9,.85,1.35,1.35,(x,y,z)=>{const d=((y-8.1)/1.3)**2+((z-.9)/1.3)**2;return d>.6?'d8b35c':'11171a'}).nu(2.6,3.2,8.6,8.61,1.1,1.11,()=>'eef0ea').nu(.6,2.4,7.8,8.4,2.6,3.1,()=>'2c302c').nu(1.2,3.4,5.7,6.8,-.2,1.4,()=>'ec9c88'))},
 n1:t=>dou(1,t),
 n2:t=>{dou(2,t);hire(t,-1.5,[[1.6,11],[-.4,14.2],[-2.6,13.4],[-3.4,10.6]]);t.ryo(t=>t.r(.4,2.8,1.6,4.4,-3.4,1,(x,y,z)=>{const u=(.8-z)/4;return u>0&&abs(x-1-u*1.2)<.5&&y<3.8-u*.4&&y>3.5-u*1.9?HI:undefined}))},
 n3:t=>{dou(3,t);hire(t,-6.5,[[-7.6,9],[-9,10.9],[-10,10.6],[-9.2,8.6]]);hire(t,-6.5,[[-4.2,4.6],[-6.6,2],[-8.4,2.8],[-8.6,5.8]])},
 tail:t=>{dou(4,t);t.r(-.5,.5,.8,14,-5.6,1.6,(x,y,z)=>{const u=(1.4-z)/6.6,h=abs(y-Y),w=1.5+u*4.2;return u>0&&h<w&&u<.8+h*.045?(floor(h*2-u*3)+99)%3===0?'b6b6a8':u>.72+h*.045?'757a6e':HI:undefined}).nu(-.5,.5,6,9,-1.6,2,(x,y,z)=>c(x,y,z-12.5))},
 mune:t=>t.r(2,6.4,2.6,5.8,-1.6,3.4,(x,y,z)=>{const u=(x-2)/4,Y2=5-u*1.6;return abs(y-Y2)<.36&&z<3-u*2.4&&z>1.2-u*2.8?(floor(z*2)+99)%2?HI:'a9a797':undefined})},
 ug(o,a,t,ph,dt){const q=toki(o,dt),g=a==='aruku'||a==='hashiru',ne=a==='neru'||a==='suwaru',v=yuru(o,'v',g?2.1:ne?.5:1,dt,4);o.w=(o.w||0)+min(dt,.1)*3.1*v;const m=yuru(o,'m',g?1:ne?.4:.7,dt,4);
  kusari(o,dt,22,N,LL,i=>[5,-3,-13,-21,-30][i]*0+m*[7,5,14,22,30][i]*sin(o.w-i*.85+(i?0:PI*.9)),()=>0);
  const n=o.Q.n1;for(const[k,s]of[['muneR',1],['muneL',-1]]){const p=o.Q[k],y=n.r[1];p.x=n.x+cos(y)*s*2.1;p.z=n.z-sin(y)*s*2.1+1;soku(p,0,y-s*.25,s*(-.1+.22*sin(q*2.2)))}
  const j=a==='tobu'||a==='banzai'||a==='haneru';return{mz:j?6*abs(sin(t*4)):ne?-.2:0,mr:j?-22*cos(t*4)*sign(sin(t*4)):g?0:3*sin(q*.9),uz:.7*sin(q*1.2),le:0,kt:0,k:10}}}}
/* ── 菌糸ときのこ（オオキツネタケ）：大きさのちがう三本が、うす紫の菌糸でつながる。まんなかのくぼんだ傘、まばらなひだ、柄の根もとの紫 */
{const KS='c98f63',KS2='b87b52',HD='bfa3c6',HD2='a287ad',EE='c59a72',MR='cdb6d8',MR2='e6dcec';
const kino=(t,x,z,h,R,r,ox,oz)=>{const T=[x+ox,h,z+oz],m=[x+ox*.25,h*.5,z+oz*.25];t.ls([[x,.4,z],m,T],[r*1.35,r,r*.92],(a,y,c,u)=>sk(y-h*.24,a,y,c,1.6)?ke(hs(a,y,c)>.6?MR2:MR,a,y,c):(floor(atan2(a-x,c-z)*3)+99)%2?ke(EE,a,y,c,1.2):ke('d6b38c',a,y,c));
 const[X,Y,Z]=T,tz=.2,tx=-ox*.05;t.r(X-R-1,X+R+1,Y-3,Y+R*.7+1,Z-R-1,Z+R+1,(a,y,c)=>{const p=a-X,q=c-Z,e=hypot(p,q)/R;if(e>1)return;const o=y-Y-p*tx-q*tz,ue=R*.52*(1-e**2.6)**.6-(e<.24?(1-e/.24)*R*.12:0)+.15,si=-R*.16*sin(min(1,e*1.05)*PI*.5)-e*.3,he=hs(floor(a*1.4),1,floor(c*1.4));if(o>ue||o<si-.2)return;if(o<ue-1.15&&e<.86){const g=(atan2(p,q)/PI*(R>4?13:10)+40)%1;return o<si+(1-e)*R*.2+.55?g<.52?HD:g<.76?HD2:undefined:undefined}return e>.93?ke('b4754e',a,y,c):e<.22?ke(KS2,a,y,c):he>.8?ke('dcae84',a,y,c):ke(KS,a,y,c,1.3)})};
const pv={head:[0,.4,-.4],k1:[-5.4,.4,2],k2:[4.6,.4,3.4]};SHU2.kinoko={s:.82,nk:{kind:'yotsu',hy:3,L:3,pv}};
IKI.kinoko={o:0,hone:['body','head','k1','k2'],p:{
 body:t=>{const eda=(x,z,a,l,n)=>{const X=x+sin(a)*l,Z=z+cos(a)*l*.86,b=hs(x*3,n,z*3)-.5;t.s([[x,.2,z],[(x+X)/2+cos(a)*b*1.3,.2,(z+Z)/2-sin(a)*b*1.3],[X,.2,Z]],(p,y,q)=>hs(p,n,q)>.5?MR2:MR);if(n>0){eda(X,Z,a-.42-b*.3,l*.74,n-1);eda(X,Z,a+.46-b*.3,l*.7,n-1)}};
  for(let i=0;i<9;i++)eda(0,.6,i*.698+.2,3.5,3);for(const[x,z]of[[-5.4,2],[4.6,3.4],[0,-.4]])t.r(x-3,x+3,0,1,z-3,z+3,(a,y,c)=>{const d=hypot(a-x,c-z);return d<2.6-y*1.6&&hs(a,y,c)>.12+d*.2?hs(c,y,a)>.5?MR2:MR:undefined})},
 head:t=>kino(t,0,-.4,11.2,6.1,1.75,.5,-.5),k1:t=>kino(t,-5.4,2,6.2,3.7,1.15,-.8,.5),k2:t=>kino(t,4.6,3.4,4,2.7,1,.7,.5)},
 ug(o,a,t,ph,dt){const q=toki(o,dt),m=a==='tobu'||a==='banzai'||a==='tefuri'||a==='odoru'||a==='aizu'?2.2:a==='neru'?.5:1;muki(o.Q.head,2.2*m*sin(q*.7),0,3*m*sin(q*.52));muki(o.Q.k1,2.6*m*sin(q*.7-.9),0,3.6*m*sin(q*.52-.8));muki(o.Q.k2,2.8*m*sin(q*.7-1.7),0,4*m*sin(q*.52-1.6));return{mz:0,mr:0,uz:0,le:0,kt:0,k:6}}}}
/* ── ホンドギツネ：細い鼻先、大きな三角の耳と黒い耳のうら、白い頬・のど・腹、黒い足、先の白い太い尾 */
{const AK='cc7f42',AK2='b86d36',SI='f8efe0',KU='3b2c28',a=(x,y,z)=>ke(AK,x,y,z,1.3);
SHU2.kitsune={s:.8,nk:{kind:'yotsu',hy:11,L:3,pv:{head:[0,10.6,4.6],body:[0,4,-1],tail:[0,8,-7.4],legFL:[-2.4,4.6,3.6],legFR:[2.4,4.6,3.6],legBL:[-2.5,4.6,-5],legBR:[2.5,4.6,-5]}}};
IKI.kitsune={o:0,su:[80,-2.3],p:{
 body:t=>{const c=(x,y,z)=>sk(y-5-max(0,z-2.4)*1.3+max(0,abs(x)-2)*.7,x,y,z,1.1)?ke(SI,x,y,z,.8):y>9&&abs(x)<1.7?ke(AK2,x,y,z,1.3):a(x,y,z);t.e(0,7.2,2.2,3.6,3.7,4.3,c,2.2).e(0,7,-3,3.5,3.2,5,c,2.3).l([0,8.6,3.6],[0,11,5.4],2.9,2.6,c);t.ryo(t=>t.e(2.4,6,-4.6,1.8,2.9,2.4,c))},
 head:t=>{const c=(x,y,z)=>{const s=abs(x);return sk(y-11.5-max(0,s-2.6)*.55,x,y,z,.6)&&z>4?ke(SI,x,y,z,.8):a(x,y,z)};t.e(0,13.3,6.4,5.6,4.4,4.4,c,2.15).ryo(t=>t.l([4,12.2,6.6],[6.5,10.5,5.6],2.2,.7,(x,y,z)=>y<12?ke(SI,x,y,z):a(x,y,z)));
  t.l([0,12,9.4],[0,11.5,13.6],2.35,1.15,(x,y,z)=>sk(y-11.8,x,y,z,.3)?ke(SI,x,y,z,.7):ke('d58c50',x,y,z)).e(0,12.1,14.6,.95,.75,.75,'241c1c',2.6).nu(-2,2,10.6,11.2,11.6,15,(x,y,z)=>abs(y-10.95)<.26?'8a6a58':undefined);
  t.ryo(t=>{mimi(t,3.7,16.4,5.6,2.15,6,1.25,(x,y,z,u)=>z<5.6||u>.8?ke(KU,x,y,z):a(x,y,z),'f1dcc6',.14,1.5);t.f(1.8,3.6,15,15.8,(x,y,z)=>ke('dda06c',x,y,z,.6))});
  t.ryo(t=>t.f(1.2,4.4,11.8,15.4,(x,y)=>{const p=x-2.85,q=y-13.5-p*.3,d=(abs(p)/1.25)**2.2+(abs(q)/1.35)**2.2;return d<=1?abs(p)<.62?'17110f':'c98a34':0}));for(const s of[2.6,-3.1])t.f(s,s+.01,14,14.01,()=>'eef0e6');t.ho(4.3,11.6,.8,.45)},
 tail:t=>t.ls([[0,8,-7],[0,7.4,-10],[0,6.8,-14],[0,7.6,-18.4]],[1.3,2.6,3.1,1.1],(x,y,z)=>sk(z+15.6,x,y,z,1.4)?ke(SI,x,y,z,.8):hs(x,floor(y),floor(z*.7))>.74?ke('8d5230',x,y,z):ke(y<5.4?'dca06a':AK,x,y,z,1.5)),
 legF:t=>ashi(t,2.4,3.6,5.4,1.15,AK,KU,3.3),legB:t=>{t.l([2.5,5.4,-4.8],[2.5,3.4,-6],1.6,1,(x,y,z)=>y<3.4?ke(KU,x,y,z):a(x,y,z));ashi(t,2.5,-5.6,4,1.05,AK,KU,2.9)}}}}
