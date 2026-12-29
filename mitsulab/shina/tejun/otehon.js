/* 子ども向けのおてほん動画：ひなん訓練・はじめての診察・歯医者さん・入園の一日・通学路・工場見学（2026-12-26）
   舞台のしくみは butai.js。時刻 t を渡すと、いつでも同じ絵になる。施設・町は、どれも架空 */
(()=>{'use strict';const TJ=window.TEJUN,{T,K,Ko,mono,hako,cam,kf,clamp,ease,mix}=TJ.bu,{sin,cos,abs,min,max,PI}=Math;
const rn=i=>{const x=sin(i*91.7+2.3)*43758.5453;return x-Math.floor(x)},H='#f6c9a0',W='#fffaf0';
const oku=(g,k,x,z,s=1,r=0,y=0)=>{const m=mono(k,s);m.position.set(x,y,z);m.rotation.y=r;g.add(m);return m};
const v=(S,o)=>{for(const k in o)S[k+'.v']=o[k]};
const pos=(S,n,x,y,z,r={})=>{S[n+'.x']=x;S[n+'.y']=y;S[n+'.z']=z;for(const k in r)S[n+'.'+k]=r[k]};
/* 床（板のすじ）と、うしろの壁 */
const yuka=(k,x0,x1,z0,z1,c,s)=>{k.box(x0,-5,z0,x1,0,z1,'#b98a58',c);for(let z=z0+8;z<z1;z+=8)k.box(x0,0,z,x1,.1,z+.3,s)};
const kabe=(k,x0,x1,z,h,c,hb='#b98a58')=>k.box(x0,0,z-4,x1,h,z,c).box(x0,0,z,x1,2.4,z+1,hb);
const mado=(k,x0,x1,y0,y1,z)=>{k.box(x0,y0,z,x1,y1,z+.4,'#a5d8ec').box(x0,y0,z+.2,x1,y0+(y1-y0)*.25,z+.5,'#a9d290');for(const[a,b,c,d]of[[x0-1.6,y0-1.6,x1+1.6,y0],[x0-1.6,y1,x1+1.6,y1+1.6],[x0-1.6,y0,x0,y1],[x1,y0,x1+1.6,y1],[(x0+x1)/2-.7,y0,(x0+x1)/2+.7,y1]])k.box(a,b,z,c,d,z+1.4,W)};
/* 白衣。上半身と両腕に重ねる */
const hakui=(A,c='#fbfbf6')=>{A.up.add(hako(k=>k.box(-3.8,-2.6,-2.35,3.8,7.05,-1.95,c).box(-3.85,-2.6,-2.3,-3.5,7.05,4.2,c).box(3.5,-2.6,-2.3,3.85,7.05,4.2,c).box(-3.8,-2.6,4,-1,7.05,4.35,c).box(1,-2.6,4,3.8,7.05,4.35,c)));for(const n of['armL','armR'])A.P[n].add(hako(k=>k.box(-1.15,-4.3,-1.7,1.15,1.15,1.7,c)))};
/* 口もとに手をそえる形：頭に付ける（頭にかくれないように） */
const kuchite=(w,z,sode,mono)=>hako(k=>{mono(k,z);k.box(.6,-.3,z+.7,3.1,2,z+2.1,H).box(2.6,-1.7,z-1.2,4.9,.7,z+1.3,sode).box(3.9,-3,z-4,6.1,-.7,z-.6,sode)});
const hank=(c,w=2.6)=>(k,z)=>k.box(-w,-.2,z-.1,w,3,z+.9,c).box(-w+.6,.4,z+.9,w-.6,2.4,z+1,W);
const aruku3=(A,h=1)=>A.lean(30*h).r('head',-14*h).mz(-(A.ko.L-1.4)*.5*h);
const unazu=(A,t,f=3)=>A.r('head',6*abs(sin(t*f)));
const kyosyu=(A,h,n='armR')=>A.r(n,0,(n==='armR'?-1:1)*168*h);
/* 腕の短い子の、上げた手。頭のよこに見えるように、肩から長めの腕を出す（使わないときは消える） */
const ude=(o,ko)=>{for(const[k,x,y,len,c]of[['nae',3.6,3,11.4,'#5b7f5d'],['tane',3.2,2.2,9.6,'#e3b23c']])if(ko[k])for(const s of[1,-1]){const q=hako(b=>b.box(-1.15,-.4,-1.3,1.15,len-2.6,1.3,c).box(-1.15,len-2.6,-1.3,1.15,len,1.3,H));q.position.set(s*x,y,.3);q.userData.kakusu=1;ko[k].up.add(q);o[(s>0?'ar':'al')+k]=q}};
const ageru=(A,S,k,h=1,s=1,yure=0)=>{if(h<=.03)return A;const n=(s>0?'ar':'al')+k;A.kesu(s>0?'armR':'armL');S[n+'.v']=1;S[n+'.sy']=mix(.5,1,h);S[n+'.rz']=-s*(mix(2.9,k==='nae'?.92:.74,h)+yure);return A};
const furu=(A,S,k,t,s=1)=>{ageru(A,S,k,1,s,.2*sin(t*10));A.r('head',0,5*s);return A},banzai=(A,S,k,t)=>{ageru(A,S,k,1,1,.1*sin(t*9));ageru(A,S,k,1,-1,.1*sin(t*9));return A};
Object.assign(TJ.bu,{ude,ageru,furu,banzai,oku,kaban:c=>kaban(c),kuchite,hank,hakui,ran:c=>RAN(c),boshi:(...q)=>boshi(...q)});
const SHU=(a,b)=>[a,b];

/* ───────── 1 火事のひなん訓練 */
TJ.tasu('hinan',{ja:'{火事|かじ}の、ひなん{訓練|くんれん}',en:'Fire evacuation drill',bg:'#f3e6cf',kodomo:1,owari:['おうちの{人|ひと}とも、<br>あつまる ばしょを {話|はな}そう。','Talk with your family about<br>where you will meet.'],shu:SHU('この園は架空です。もとにした資料：東京都教育委員会・横浜市の公開資料','The school is fictional. Based on public materials of Tokyo and Yokohama'),
 tukuru(g,o,ko){g.add(hako(k=>{yuka(k,-88,16,-36,38,'#e6c492','#d3a970');kabe(k,-88,16,-36,46,'#f7efdd');k.box(-92,0,-40,-88,46,38,'#efe4cd');mado(k,-80,-52,18,36,-36);
  /* 外へ出る口 */k.box(13,0,-36,17,46,-14,'#efe4cd').box(12.6,0,-14,17.4,34,-11.5,'#4fa87a');
  /* 出口のしるし */k.box(-6,30,-36,10,39,-34.8,'#2f9e62').box(-5,31,-34.8,9,38,-34.6,'#f4fff8');for(const[a,b,c,d]of[[2,36,3.8,37.6],[.4,33.6,3,36],[3,34.6,5,35.4],[-1,34.6,.8,35.4],[-.6,32,1,33.8],[2.2,31.6,3.8,33.8],[5.8,31.6,8.2,37.4]])k.box(a,b,-34.6,c,d,-34.2,'#2f9e62');
  /* 庭 */k.box(16,-5,-44,140,-.2,44,'#9a7450','#b4cf80');k.box(60,-.2,-14,118,.05,32,'#ead9ae','#efe0b9');for(let x=20;x<140;x+=9)k.box(x,0,-38,x+2,11,-36.6,'#fff4dc');k.box(16,7,-37.6,140,9,-36.2,'#fff4dc')}));
  /* 放送のスピーカー */g.add(hako(k=>{k.box(-38,25,-36,-26,34,-33,'#6d7c81','#83939a').box(-36.6,26.4,-33,-27.4,32.6,-32.6,'#3f4a4e');for(let i=0;i<4;i++)k.box(-36,27+i*1.4,-32.6,-28,27.6+i*1.4,-32.3,'#83939a')}));
  oku(g,'d_table',-68,-24,1.5);oku(g,'d_ball',-46,-26,.7);oku(g,'sakura',32,-26,1);oku(g,'s_tree',128,-24,1.5);oku(g,'d_flowerP',50,-28,.5);oku(g,'d_soccer',104,-24,1);
  for(const k of['konomi','nae','tane','yuzu'])ko[k]=new Ko(k);ude(o,ko);
  o.hN=kuchite(0,4.6,'#5b7f5d',hank('#7fb7e6',3));o.hT=kuchite(0,5.4,'#e3b23c',hank('#f3a6c0'));o.hK=kuchite(0,5.4,'#e0796a',hank('#9fd0b0'));ko.nae.P.head.add(o.hN);ko.tane.P.head.add(o.hT);ko.konomi.P.head.add(o.hK)},
 T:[
 {s:7,k:.55,ja:'ほうそうを {聞|き}いて、{先生|せんせい}の そばへ。',en:'Listen to the announcement and come close to your teacher.',
  f(t,S,a,m){cam(S,-32,14,0,96,.06,.18);v(S,{hN:0,hT:0,hK:0});if(t>.5&&t<4.4)m.koe=[[-28,29.6,-32,1,1],[-36,29.6,-32,-1,1]];
   a.konomi.at(-8,2,-.7).iki(t);if(t>1.6&&t<5)a.konomi.r('armR',-20,-(120+14*sin(t*7)),0).r('head',0,4);
   const mi=(A,k)=>{if(t<1.9)A.r('head',-13*ease((t-.6)/.4),0,k*ease((t-.6)/.4))};
   a.nae.iku(t,1.9,4.1,-54,8,-22,8,.35);mi(a.nae,24);a.tane.iku(t,2.1,4.6,-66,16,-35,10,.45);mi(a.tane,30);a.yuzu.iku(t,2.4,5,-74,4,-47,8,.6);if(t>5){unazu(a.nae,t);unazu(a.tane,t+.4)}}},
 {s:7,k:.7,ja:'ハンカチで、{口|くち}と {鼻|はな}を おおう。',en:'Cover your mouth and nose with a handkerchief.',chu:{ja:'{息|いき}は とめずに、{小|ちい}さく すう。',en:'Keep breathing, in small breaths.'},
  f(t,S,a,m){cam(S,-22,10,6,64,.04,.12);const n=(A,h,l)=>{const q=t-l,u=kf(q,[.5,0],[1.4,1]);A.r('armR',-150*u,0,-22*u);S[h+'.v']=u>=.97?1:0;if(u>=.97){A.kesu('armR');A.r('head',1.2*sin(q*2.6))}};
   a.konomi.at(-8,2,-.3).iki(t);a.nae.at(-22,8,.1).iki(t);a.tane.at(-35,10,.2).iki(t);a.yuzu.at(-47,8,.4).iki(t);n(a.konomi,'hK',0);n(a.nae,'hN',.9);n(a.tane,'hT',1.4)}},
 {s:9,k:.45,ja:'{低|ひく}い しせいで、{前|まえ}の {人|ひと}と {間|あいだ}を あけて。',en:'Stay low, and leave some space between you.',chu:{ja:'けむりは、{上|うえ}に のぼるよ。',en:'Smoke rises, so the air is clearer down low.'},
  f(t,S,a,m){cam(S,kf(t,[.5,-20],[7.5,16]),12,2,90,.42,.16);const h=kf(t,[.1,0],[.9,1]),e=t>8?1:0;const go=(A,x0,z0,x1,z1,l,hn)=>{A.iku(t,1+l,8+l*.4,x0,z0,x1,z1,PI/2);if(t<1+l)S[hn[0]+'.yaw']=mix(hn[1],PI/2,ease((t-.2)/.7));if(A.ko.kind==='hito'){aruku3(A,h);A.kesu('armR');S[hn[2]+'.v']=1}else A.lean(7*h)};
   go(a.konomi,-8,2,44,4,0,['konomi',-.3,'hK']);go(a.nae,-22,8,26,6,.25,['nae',.1,'hN']);go(a.tane,-35,10,9,8,.5,['tane',.2,'hT']);go(a.yuzu,-47,8,-7,8,.7,['yuzu',.4]);
   m.kagenashi=1;m.tubu=[];for(let i=0;i<120;i++)m.tubu.push([-86+rn(i)*96+3*sin(t*.5+i),25+rn(i+80)**.6*16+1.2*sin(t*.8+i*2),-34+rn(i+160)*26,2.4+rn(i+240)*3.6,['#b9b6ae','#c9c6be','#d8d5cd'][i%3],.2*sin(t*.4+i)])}},
 {s:7.5,k:.86,ja:'{外|そと}の {広|ひろ}い {場所|ばしょ}に あつまる。',en:'Gather in the open space outside.',
  f(t,S,a,m){cam(S,kf(t,[.2,40],[4,80]),12,4,92,.24,.2);const go=(A,hn,x0,z0,x1,z1,b,y,l)=>{const h=kf(t,[.1+l,1],[.9+l,0]);A.iku(t,.1,b,x0,z0,x1,z1,y);if(A.ko.kind==='hito'){if(h>.02)aruku3(A,h);S[hn+'.v']=h>.4?1:0;if(h>.4)A.kesu('armR')}else A.lean(7*h)};
   go(a.konomi,'hK',44,4,98,2,4,-.9,0);go(a.nae,'hN',26,6,84,10,4.6,.25,.5);go(a.tane,'hT',9,8,70,12,5.1,.2,.9);go(a.yuzu,'',-7,8,56,10,5.5,.2,1.1);if(t>5.6)for(const k of['nae','tane'])unazu(a[k],t)}},
 {s:7.5,k:.86,ja:'{先生|せんせい}が、{人数|にんずう}を たしかめる。',en:'Your teacher counts to make sure everyone is there.',kazu:3,at:[1.5,2.9,4.3],
  f(t,S,a,m){cam(S,77,11,4,72,.06,.17);v(S,{hN:0,hT:0,hK:0});const C=a.konomi.at(98,2,-.9).iki(t),y=(A,x,z,yaw,l)=>{A.at(x,z,yaw).iki(t);const h=kf(t,[l,0],[l+.35,1],[l+1,1],[l+1.35,0]);if(h>0){if(A.ko.kind==='hito')ageru(A,S,x>80?'nae':'tane',h,-1);else A.r('head',-14*h).mz(2.6*abs(sin((t-l)*5))*h);if(h>.6)m.hoshi=[x,A.ko.kind==='hito'?19:16,z]}};
   y(a.nae,84,10,.25,1.3);y(a.tane,70,12,.2,2.7);y(a.yuzu,56,10,.2,4.1);
   if(t>1&&t<5.4){const i=t<2.5?0:t<3.9?1:2;C.r('armR',-78,0,-6+8*sin(t*4)).r('head',4,0,[-4,-14,-24][i])}if(t>5.7){C.tefuri(t);furu(a.nae,S,'nae',t+.2,-1);furu(a.tane,S,'tane',t+.5,-1)}}}]});

/* ───────── 2 はじめての診察 */
const byouin=(k,x0,x1)=>{k.box(x0,-5,-36,x1,0,38,'#b7a88c','#efe6d0');for(let x=x0;x<x1;x+=12)for(let z=-36;z<38;z+=12)if(((x-x0)/12+(z+36)/12)%2<1)k.box(x,0,z,min(x1,x+12),.12,min(38,z+12),'#e4efe4');kabe(k,x0,x1,-36,46,'#f3f6ec','#8fc0a8')};
const isu=(k,x,z,h=5,c='#5cb585')=>k.box(x-.8,.4,z-.8,x+.8,h-1,z+.8,'#a7b0b4').box(x-3,0,z-3,x+3,.6,z+3,'#8d979c').box(x-3.4,h-1,z-3.4,x+3.4,h,z+3.4,c);
const JUU=(k,x,y,z,s,c)=>k.box(x-s,y-s*3,z,x+s,y+s*3,z+.6,c).box(x-s*3,y-s,z,x+s*3,y+s,z+.6,c);
const kuchi=()=>hako(k=>k.box(-1.5,.5,5.3,1.5,2.9,5.62,'#8c2f2c').box(-1,.5,5.5,1,1.3,5.75,'#ef8a80').box(-1.1,2.45,5.5,1.1,2.95,5.72,'#fff'));
TJ.tasu('shinsatsu',{ja:'はじめての、しんさつ',en:'Your first visit to the doctor',bg:'#dcebe2',kodomo:1,owari:['よく がんばったね。<br>おだいじに。','You did so well.<br>Take care!'],shu:SHU('この病院は架空です。診察の順番は、病院によって変わります。','The clinic is fictional. The order may differ at each clinic.'),
 tukuru(g,o,ko){g.add(hako(k=>{byouin(k,-94,96);
  /* 受付 */k.box(-74,0,-18,-66,7,14,'#f0d9b0').box(-75,7,-19,-65,8.4,15,'#dba871','#efc48d').box(-66,1.6,-12,-65.6,5.4,8,'#5cb585');JUU(k,-70,32,-36,1.7,'#ef7f72');k.box(-73,8.4,-10,-69,12,-6,W).box(-72,8.4,2,-68,9,6,'#f3a6c0');
  /* 待つところ */k.box(-40,4,-28,0,5.6,-17,'#ef9a7f','#f7b19a').box(-40,5.6,-29.4,0,13,-27.4,'#ef9a7f');for(const x of[-38,-4])k.box(x,0,-27,x+2,4,-18,'#a8703f');mado(k,-34,-8,20,37,-36);
  /* しきり */k.box(14,0,-36,17,38,-10,'#dfeadd').box(13.6,0,-10,17.4,38,-8,'#8fc0a8');
  /* 診察室 */k.box(62,0,-34,90,9,-22,'#c98f5a','#e0b27c').box(70,9,-31,84,20,-29.4,'#4d5a60').box(71,10.4,-29.4,83,18.8,-29.1,'#a9d8e8').box(24,0,-33,44,5,-22,'#d9e4e0').box(23,5,-34,45,7,-21,'#fffdf6').box(24,7,-32,30,9,-23,'#cfe6f4');isu(k,42,2,4.4,'#f2b134');isu(k,52,2,5.4,'#5f9fd0');
  k.box(50,24,-36,60,38,-35.4,W);for(let i=0;i<4;i++)k.box(52+i*.6,35-i*3,-35.4,58-i*.6,36.2-i*3,-35.2,'#6d7c81')}));oku(g,'bonsai',-88,-26,.8);oku(g,'bonsai',88,8,.6);
  for(const k of['konomi','tsugi','tane','shizuku'])ko[k]=new Ko(k);ude(o,ko);hakui(ko.shizuku);
  o.mimi=hako(k=>k.box(-2.6,5,4.35,-2,7.3,4.9,'#3f4a4e').box(2,5,4.35,2.6,7.3,4.9,'#3f4a4e').box(-2.6,4.4,4.35,2.6,5,4.9,'#3f4a4e'));ko.shizuku.up.add(o.mimi);
  o.ate=hako(k=>k.box(-1.3,-.2,-1.3,1.3,.8,1.3,'#cfd6d9').box(-.4,.8,-.4,.4,3.4,.4,'#3f4a4e'));ko.shizuku.te('armR',o.ate,-8.8);
  o.raito=hako(k=>k.box(-.6,-4.2,-.6,.6,0,.6,'#5f9fd0').box(-.8,-5,-.8,.8,-4.2,.8,'#fff1a8'));ko.shizuku.te('armR',o.raito,-5.4);
  o.kuchi=kuchi();ko.tane.P.head.add(o.kuchi);
  o.hon=hako(k=>k.box(-3.4,-.4,-2.4,-.1,.2,2.4,'#e4573d').box(.1,-.4,-2.4,3.4,.2,2.4,'#e4573d').box(-3.1,.2,-2.1,-.1,.6,2.1,W).box(.1,.2,-2.1,3.1,.6,2.1,W).box(.8,.6,-1.2,2.4,.75,.8,'#5cb585'));o.hon.position.set(0,2.6,7);ko.tane.up.add(o.hon)},
 T:[
 {s:7,k:.6,ja:'うけつけで、{名前|なまえ}を {言|い}おう。',en:'Tell them your name at the front desk.',
  f(t,S,a,m){cam(S,-62,11.5,0,70,.2,.2);v(S,{ate:0,raito:0,kuchi:0,hon:0});a.konomi.at(-81,0,PI/2-.25).iki(t);a.tane.iku(t,.1,1.9,-34,6,-56,4,-PI/2+.5);a.tsugi.iku(t,.2,2.1,-24,-2,-46,-3,-PI/2+.6);a.shizuku.at(52,2,-1,5.4).suwaru();
   if(t>2.3&&t<4.4){m.koe=[[-59,7.5,5,-1,0]];ageru(a.tane,S,'tane',kf(t,[2.3,0],[2.7,1],[4,1],[4.4,0]),-1)}if(t>4.4)a.konomi.lean(9*kf(t,[4.4,0],[4.9,1],[5.8,1],[6.3,0]));if(t>4.6)unazu(a.tane,t)}},
 {s:7.5,k:.5,ja:'よばれるまで、{座|すわ}って まつ。',en:'Sit and wait until they call you.',
  f(t,S,a,m){cam(S,-16,11,-6,76,.06,.18);v(S,{ate:0,raito:0,kuchi:0,hon:t>2.9&&t<5.2?1:0});a.konomi.at(6,0,-.7).iki(t).v(t>.6);a.shizuku.at(52,2,-1,5.4).suwaru();if(t>5)a.konomi.tefuri(t);else a.konomi.v(0);
   const su=(A,k,x0,z0,x,b,yaw)=>{if(t<b)A.iku(t,.1,b,x0,z0,x,-10,yaw);else{const h=ease((t-b)/.5);A.at(x,mix(-10,-18.5,h),yaw,5.6*h).suwaru();S[k+'.mz']=-(A.ko.L-1.2)*h;A.r('legL',-88*h,-8*h).r('legR',-88*h,8*h).iki(t)}};
   su(a.tane,'tane',-56,4,-24,2.2,.12);su(a.tsugi,'tsugi',-46,-3,-12,2,-.12);if(t>2.9&&t<5.2)a.tane.r('armL',-62,0,14).r('armR',-62,0,-14).r('head',12);if(t>5.5)ageru(a.tane,S,'tane',kf(t,[5.5,0],[5.9,1]),-1)}},
 {s:9,k:.6,ja:'もしもしの {間|あいだ}は、ゆっくり {息|いき}を しよう。',en:'While the doctor listens, breathe slowly.',
  f(t,S,a,m){cam(S,kf(t,[0,20],[2.4,48]),11,0,kf(t,[0,74],[2.6,50]),.03,.15);v(S,{ate:t>3?1:0,raito:0,kuchi:0,hon:0});a.konomi.at(6,-24,.4).iki(t);dr(a.shizuku,t);kuru(t,S,a);if(t>3){const h=kf(t,[3,0],[3.8,1],[8,1],[8.8,0]);a.shizuku.r('armR',-72*h,0,-30*h).lean(9*h).r('head',3*h);a.tane.r('head',-3*sin(t*2));S['tane.uz']=.55*sin(t*2)}}},
 {s:7.5,k:.5,ja:'「あーん」。のどを {見|み}せてね。',en:'Open wide and say “aah.”',
  f(t,S,a,m){cam(S,47,11.5,2,38,-.02,.12);const o=t>1.4&&t<5.4;v(S,{ate:0,raito:t>.8&&t<6?1:0,kuchi:o?1:0,hon:0});a.konomi.at(6,-24,.4).iki(t);dr(a.shizuku,t);kuru(9,S,a);const h=kf(t,[.6,0],[1.3,1],[5.4,1],[6.1,0]);a.shizuku.r('armR',-92*h,0,-26*h).lean(5*h).r('head',3*h);a.tane.r('head',-9*kf(t,[1,0],[1.5,1],[5.3,1],[5.8,0]));S['tane.yaw']=.85;if(t>6)a.shizuku.r('head',6*abs(sin(t*4)))}},
 {s:7,k:.45,ja:'さいごに、「ありがとう ございました」。',en:'At the end, say “Thank you.”',
  f(t,S,a,m){cam(S,43,11,2,60,.03,.16);v(S,{ate:0,raito:0,kuchi:0,hon:0});a.konomi.at(6,-24,.4).iki(t);dr(a.shizuku,t);const h=kf(t,[.2,0],[.9,1]);const Q=a.tane.at(mix(42,40,h),mix(2,9,h),mix(.85,1.15,h),4.4*(1-h));if(h<1){Q.suwaru();S['tane.mz']=-(Q.ko.L-1.2)*(1-h);Q.r('legL',-88*(1-h)).r('legR',-88*(1-h))}else Q.iki(t);a.tsugi.at(28,4,1.1).iki(t);
   const b=kf(t,[1.4,0],[2,1],[2.9,1],[3.6,0]);Q.lean(22*b);a.tsugi.lean(26*b);a.shizuku.lean(9*b);if(t>4){furu(Q,S,'tane',t,-1);a.shizuku.tefuri(t+.3)}}}]});
const dr=(A,t)=>{A.at(52,2,-1,5.4).suwaru().iki(t)};
const kuru=(t,S,a)=>{const A=a.tane;if(t<2.3)A.iku(t,.1,2.3,-24,-6,40,6,1);else{const h=ease((t-2.3)/.5);A.at(mix(40,42,h),mix(6,2,h),1,4.4*h).suwaru().iki(t);S['tane.mz']=-(A.ko.L-1.2)*h;A.r('legL',-88*h,-8*h).r('legR',-88*h,8*h)}a.tsugi.iku(t,.2,2.7,-12,-6,28,4,1.1)};

/* ───────── 3 歯医者さん */
TJ.tasu('haisha',{ja:'はじめての、はいしゃさん',en:'Your first visit to the dentist',bg:'#d9eaf2',kodomo:1,owari:['ぴかぴかに なったね。<br>また、{見|み}せに きてね。','So shiny!<br>Come and show us again.'],shu:SHU('この歯医者さんは架空です。順番や合図は、歯医者さんによって変わります。','The dental clinic is fictional. Steps and signals differ at each clinic.'),
 tukuru(g,o,ko){g.add(hako(k=>{byouin(k,-84,84);mado(k,-66,-38,18,36,-36);
  /* 歯のしるし */k.box(20,18,-36,42,36,-35.2,'#5f9fd0').box(25.4,27,-35.2,36.6,33.4,-34.6,'#fff').box(26.4,24,-35.2,35.6,27,-34.6,'#fff').box(26.4,20.4,-35.2,29.6,24,-34.6,'#fff').box(32.4,20.4,-35.2,35.6,24,-34.6,'#fff');
  /* たな */k.box(46,0,-34,76,11,-24,'#cfe0e6').box(45,11,-35,77,12.4,-23,'#fffdf6');for(let i=0;i<3;i++)k.box(47+i*10,2,-24,55+i*10,9,-23.6,'#e6f0f3').box(50+i*10,5.4,-23.6,52+i*10,6.2,-23.2,'#8d979c');
  /* いす：台と座るところ */k.box(-7,0,-6,9,1.4,6,'#a7b0b4').box(-3,1.4,-3.4,4,5.4,3.4,'#c3ccd0').box(-8,5.4,-5.4,9,7.4,5.4,'#5cb585','#6cc694').box(9,3.4,-4.6,17,5.4,4.6,'#5cb585','#6cc694');
  /* うがいの台 */k.box(8,0,8,16,6,15,'#dfe7ea').box(7,6,7,17,7,16,'#fffdf6').box(8.4,7,8.4,13.6,7.1,14.6,'#7fc4dd').box(15,7,11,15.8,11,11.8,'#a7b0b4').box(12.6,10.4,11,15.8,11,11.8,'#a7b0b4');
  /* あかり */k.box(-16,0,-20,-14,36,-18,'#c3ccd0').box(-16,34,-20,2,36,-18,'#c3ccd0').box(0,34,-20,2,36,-6,'#c3ccd0').box(-3,31,-9,5,34,-3,'#eef3f5').box(-2,30.6,-8,4,31,-4,'#fff3b8')}));
  o.se=hako(k=>k.box(-1.6,0,-5.2,1,8,5.2,'#5cb585').box(-1.4,8,-3.8,1.4,12.4,3.8,'#6cc694'));o.se.position.set(-7,6.4,0);g.add(o.se);
  o.sebig=0;for(const k of['shizuku','tane','tsugi'])ko[k]=new Ko(k);ude(o,ko);hakui(ko.shizuku,'#e6f3fa');
  ko.shizuku.P.head.add(hako(k=>k.box(-3.4,.1,5.3,3.4,2.9,6,'#fdfefe').box(-5.3,1.6,-1,-5.15,2,5.6,'#dfe7ea')));
  o.kagami=hako(k=>k.box(-.4,-6.2,-.4,.4,0,.4,'#8d979c').box(-1.2,-8.2,-.5,1.2,-5.9,.5,'#5f9fd0').box(-.8,-7.8,-.65,.8,-6.3,.65,'#eaf7fc'));ko.shizuku.te('armR',o.kagami,-5);
  o.kuchi=kuchi();ko.tane.P.head.add(o.kuchi);
  o.koppu=hako(k=>k.box(-1.5,.6,6,1.5,3.6,8.6,'#f7fbfd','#7cc4df').box(1.2,-.2,5.6,3.4,2.2,7.8,H).box(2.7,-1.6,3.6,5,.8,6.4,'#e3b23c').box(4,-3,1,6.2,-.7,4.4,'#e3b23c'));ko.tane.P.head.add(o.koppu);
  o.brush=hako(k=>k.box(-1.6,1.5,5.7,.4,2.6,6.4,'#fff').box(-1.6,1.3,6.4,5.6,2.1,7.2,'#ff8a5c').box(2.4,.4,5.4,4.8,2.6,7.8,H).box(4,-1.2,3.4,6.2,1.2,6.2,'#e3b23c').box(4.4,-3,1,6.4,-.6,4,'#e3b23c'));ko.tane.P.head.add(o.brush);
  o.oki=hako(k=>k.box(-.7,-9,-.7,.7,4,.7,'#5f9fd0').box(-.9,4,-.9,.9,9.6,.7,'#5f9fd0').box(-.8,4.4,.7,.8,9.2,2.6,'#fff'));ko.shizuku.te('armR',o.oki,-5)},
 T:[
 {s:8.5,k:.88,ja:'いすに {座|すわ}ると、ゆっくり たおれるよ。',en:'Sit in the chair. It leans back slowly.',
  f(t,S,a,m){cam(S,0,12,0,72,.3,.2);nil(S);a.tsugi.at(-34,6,1.1).iki(t);a.shizuku.at(-24,-6,.8).iki(t);const A=a.tane;if(t<2)A.iku(t,.1,2,44,36,-1,14,-PI/2+1.4);else noru(A,S,t,ease((t-2)/.9),kf(t,[4.4,0],[7.2,1]));if(t>2.6&&t<4.4)a.shizuku.r('head',5*abs(sin(t*3)));if(t>4.4)a.shizuku.r('armR',-34).r('head',12)}},
 {s:8,k:.55,ja:'「あーん」。{小|ちい}さな かがみで、{歯|は}を {見|み}るよ。',en:'Open wide. The dentist looks at your teeth with a tiny mirror.',
  f(t,S,a,m){cam(S,-4,13,0,42,.34,.32);nil(S);const o=t>1.2&&t<7;v(S,{kagami:t>.5?1:0,kuchi:o?1:0});a.tsugi.at(-34,6,1.1).iki(t);miru(a,S,t,kf(t,[.7,0],[1.6,1]));noru(a.tane,S,t,1,1)}},
 {s:7.5,k:.42,ja:'つたえたい ときは、{手|て}を あげてね。',en:'Raise your hand when you want to say something.',
  f(t,S,a,m){cam(S,-5,14,0,50,.32,.26);nil(S);const u=kf(t,[1,0],[1.5,1],[4.6,1],[5.2,0]);v(S,{kagami:t<1.9||t>6?1:0,kuchi:t<1.2||t>5.8?1:0});a.tsugi.at(-34,6,1.1).iki(t);miru(a,S,t,t<4?kf(t,[1.4,1],[2.1,0]):kf(t,[5.6,0],[6.4,1]));const A=noru(a.tane,S,t,1,1);if(u>.03){ageru(A,S,'tane',u,-1);S['altane.rx']=.75*u;S['altane.rz']=mix(2.4,.35,u)}if(t>2.4&&t<5)a.shizuku.r('head',12+6*abs(sin(t*3)),0,6)}},
 {s:8,k:.36,ja:'{水|みず}を {口|くち}に ふくんで、ぶくぶく。',en:'Take a sip of water and swish.',chu:{ja:'{口|くち}の {水|みず}は、うがいの {台|だい}へ そっと。',en:'Let the water out gently into the basin.'},
  f(t,S,a,m){cam(S,2,12.5,5,46,.24,.2);nil(S);a.tsugi.at(-34,6,1.1).iki(t);a.shizuku.at(5,-12,-.2).iki(t).r('head',8);const A=noru(a.tane,S,t,1,kf(t,[0,1],[1,0])),y=kf(t,[.6,PI/2],[1.4,.7],[4.4,.7],[5.1,.85]);S['tane.yaw']=y;const k=t>1.5&&t<3.1;v(S,{koppu:k?1:0});if(k){A.kesu('armR').r('head',-9*sin(clamp((t-1.5)/1.6)*PI))}if(t>3.1&&t<4.6)A.r('head',0,5*sin(t*16),6*sin(t*16));const b=kf(t,[4.6,0],[5.4,1],[6.6,1],[7.3,0]);if(b>0){pos(S,'tane',mix(-1,3.4,b),7.4,mix(0,3.6,b));A.lean(15*b).r('head',13*b)}
   if(t>5.5&&t<6.5){m.tubu=[];for(let j=0;j<9;j++){const p=(t*2+j/9)%1;m.tubu.push([9.6+(rn(j)-.5),mix(11,7.4,p*p),9.6+(rn(j+9)-.5)*.8,.6,j%3?'#7cc4df':'#c9eef9'])}}}},
 {s:7.5,k:.5,ja:'おうちでも、しゃかしゃか {歯|は}みがき。',en:'At home, keep brushing: swish, swish.',
  f(t,S,a,m){cam(S,24,8.6,8,60,.06,.14);nil(S);pos(S,'se',-7,6.4,0);a.tsugi.at(-34,6,1.1).iki(t);const D=a.shizuku.iku(t,.1,1.8,5,-12,37,1,-.35),A=a.tane.iku(t,.4,1.7,-1,19,22,18,.1);if(t>1.6){v(S,{oki:1});D.r('armR',-118,0,22+6*sin(t*9)).r('head',4)}if(t>1.7&&t<5.6){v(S,{brush:1});pos(S,'brush',.7*sin(t*13),.15*sin(t*7),0);A.kesu('armR').r('head',0,2*sin(t*13))}if(t>=5.6){banzai(A,S,'tane',t);m.hoshi=[22,17,16]}}}]});
const nil=S=>v(S,{kagami:0,kuchi:0,koppu:0,brush:0,oki:0});
/* いすに乗る。h＝座る、q＝背もたれがたおれる */
const noru=(A,S,t,h,q)=>{A.at(-1,mix(14,0,h),mix(-PI/2+1.4,PI/2,h),7.4*ease(h*1.6)+3*h*(1-h)).suwaru();S['tane.mz']=-(A.ko.L-1.2)*h;A.r('legL',-88*h,-6*h).r('legR',-88*h,6*h).lean(-52*q);S['tane.uz']=.15*sin(t*PI);S['se.rz']=.92*q;return A};
const miru=(a,S,t,h)=>a.shizuku.at(4.6,-8.2,-.95,1.6*h).iki(t).lean(3*h).r('armR',-110*h,0,(10+1.5*sin(t*3))*h).r('armL',-30*h).r('head',7*h);

/* ───────── 4 入園の、いちにち */
const HANA=(k,x,y,z,c)=>k.box(x-.8,y-2.2,z,x+.8,y+2.2,z+.5,c).box(x-2.2,y-.8,z,x+2.2,y+.8,z+.5,c).box(x-.7,y-.7,z+.5,x+.7,y+.7,z+.8,'#fff1a8'),HOSHI=(k,x,y,z,c)=>k.box(x-.7,y-2.4,z,x+.7,y+2.4,z+.5,c).box(x-2.4,y-.3,z,x+2.4,y+1,z+.5,c).box(x-1.7,y-2.2,z,x-.5,y-.3,z+.5,c).box(x+.5,y-2.2,z,x+1.7,y-.3,z+.5,c),SAKANA=(k,x,y,z,c)=>k.box(x-1.8,y-1.2,z,x+1.4,y+1.2,z+.5,c).box(x+1.4,y-1.7,z,x+2.4,y+1.7,z+.5,c).box(x-1.2,y+.1,z+.5,x-.6,y+.7,z+.8,'#fff');
const kaban=c=>hako(k=>k.box(-2.8,-2.6,-1.2,2.8,2,1.2,c).box(-2.8,-.4,-1.35,2.8,2.1,1.35,'#ffe08a').box(-.6,-1,1.2,.6,.2,1.6,'#fff').box(-2.2,2,-.3,-1.6,3.6,.3,c).box(1.6,2,-.3,2.2,3.6,.3,c).box(-2.2,3.2,-.3,2.2,3.8,.3,c));
TJ.tasu('nyuen',{ja:'{入園|にゅうえん}したら。えんの いちにち',en:'A day at kindergarten',bg:'#fbe8c8',kodomo:1,owari:['あしたも、<br>まってるね。','See you<br>tomorrow!'],shu:SHU('この園は架空です。','The kindergarten is fictional.'),
 tukuru(g,o,ko){g.add(hako(k=>{k.box(-124,-5,-44,-40,-.1,42,'#9a7450','#b4cf80').box(-124,-.1,-6,-40,.1,20,'#ead9ae','#efe0b9');yuka(k,-40,104,-36,42,'#e6c492','#d3a970');kabe(k,-40,104,-36,46,'#fff3da');
  /* 門 */for(const x of[-86,-52])k.box(x-3,0,-20,x+3,24,-14,'#ef9a7f','#f7b19a').box(x-4,24,-21,x+4,26,-13,W);k.box(-86,26,-19,-52,31,-15,'#5cb585');['#ffd54f','#f3a6c0','#7fb7e6','#ff9a5c'].forEach((c,i)=>HANA(k,-79+i*7,28.5,-15,c));
  /* くつばこ */k.box(-36,0,-34,-6,1.4,-24,'#c98f5a').box(-36,1.4,-34,-6,19,-33,'#b98352');for(let i=0;i<4;i++)k.box(-36+i*9.6,0,-34,-34.8+i*9.6,20,-24,'#c98f5a');for(const y of[7,13,19])k.box(-36,y,-34,-6,y+1.2,-24,'#c98f5a','#dba871');[['HANA','#e8837a'],['HOSHI','#f2b134'],['SAKANA','#5f9fd0']].forEach(([n,c],i)=>({HANA,HOSHI,SAKANA})[n](k,-30.6+i*9.6,24.6,-36,c));
  /* 段 */k.box(-41,-.1,-36,-38,1.2,42,'#c98f5a');
  /* かばんかけ */k.box(8,15,-36,44,17.4,-34.6,'#c98f5a');[[HANA,'#e8837a'],[HOSHI,'#f2b134'],[SAKANA,'#5f9fd0'],[HANA,'#8f76c9']].forEach(([f,c],i)=>{f(k,13+i*9,21.4,-36,c);k.box(12.5+i*9,15.4,-34.6,13.5+i*9,16.4,-32.6,'#6d7c81')});
  mado(k,58,90,18,36,-36);k.box(46,.1,-10,98,.5,34,'#8fcbb0','#a6d6bd')}));
  oku(g,'sakura',-106,-26,1.2);oku(g,'s_flower',-46,-28,.5);oku(g,'d_table',96,-24,1.2);oku(g,'s_flower',-100,30,.4);
  for(const k of['konomi','tsugi','nae','tane','mayu'])ko[k]=new Ko(k);ude(o,ko);
  o.senaka=kaban('#5f9fd0');ko.tane.up.add(o.senaka);o.kakeru=kaban('#5f9fd0');g.add(o.kakeru);const kb=kaban('#e8837a');kb.position.set(13,12.4,-32.4);g.add(kb);const kc=kaban('#5cb585');kc.position.set(31,12.4,-32.4);g.add(kc);
  o.kutsu=hako(k=>{for(const x of[-1.5,1.5])k.box(x-1.1,0,-2,x+1.1,1.2,2,'#e4573d').box(x-1.1,1.2,-2,x+1.1,2.2,.2,'#e4573d').box(x-1.2,-.1,-2.1,x+1.2,.3,2.1,W)});g.add(o.kutsu);
  o.tama=hako(k=>k.box(-1.3,-3.1,-1.3,1.3,3.1,1.3,'#ff8a5c').box(-3.1,-1.3,-1.3,3.1,1.3,1.3,'#ff8a5c').box(-1.3,-1.3,-3.1,1.3,1.3,3.1,'#ff8a5c').box(-2.3,-2.3,-1.4,2.3,2.3,1.4,'#ffb84d').box(-1.4,-2.3,-2.3,1.4,2.3,2.3,'#ffb84d').box(-2.3,-1.4,-2.3,2.3,1.4,2.3,'#ffb84d'));g.add(o.tama)},
 T:[
 {s:7,k:.62,ja:'{朝|あさ}は、「おはよう ございます」。',en:'In the morning, say “Good morning!”',
  f(t,S,a,m){cam(S,-66,13,0,80,.06,.2);kiso(S,1,0);a.mayu.at(-44,14,-.7).iki(t);a.nae.at(62,8,.4).iki(t);const C=a.konomi.at(-56,2,-1).iki(t),A=a.tane.iku(t,.1,2.4,-108,8,-73,8,1.1),P=a.tsugi.iku(t,.2,2.6,-120,2,-86,3,1.1);const b=kf(t,[2.9,0],[3.5,1],[4,1],[4.6,0]);A.lean(22*b);P.lean(20*b);C.lean(24*kf(t,[3.2,0],[3.8,1],[4.3,1],[4.9,0]));if(t>4.9){furu(A,S,'tane',t,-1);C.tefuri(t+.3)}}},
 {s:8,k:.6,ja:'くつを そろえて、じぶんの しるしの たなへ。',en:'Line up your shoes and put them on the shelf with your sign.',
  f(t,S,a,m){cam(S,kf(t,[0,-46],[2,-22]),12.6,-8,kf(t,[0,70],[2,60]),.12,.2);kiso(S,1,0);a.mayu.at(-44,14,-.7).iki(t);a.nae.at(62,8,.4).iki(t);a.tsugi.at(-86,3,1.1).iki(t);a.konomi.iku(t,.4,2.6,-56,2,-3,-8,-.7);const A=a.tane.iku(t,.1,2.3,-73,8,-21,-6,.5),q=kf(t,[2.6,0],[3.2,1],[4.2,1],[4.7,0]);
   /* そろえる：しゃがんで両手 → 立って、たなへ */const h=kf(t,[4.2,0],[5,1]),p=kf(t,[5.2,0],[6.2,1]);if(t>2.4){A.mz(-.7*q).lean(38*q+4*h).r('armL',-70*max(q,h*(1-kf(t,[6.3,0],[6.8,1]))),0,8).r('armR',-70*max(q,h*(1-kf(t,[6.3,0],[6.8,1]))),0,-8);S['tane.yaw']=kf(t,[4.6,.5],[5.3,2.75],[6.5,2.75],[7.1,.4])}
   v(S,{kutsu:t>2.5?1:0});pos(S,'kutsu',mix(-18.4,mix(-19.6,-21,p),h),mix(mix(.2,5,h),14.3,p),mix(mix(-.4,-9,h),-28.4,p),{ry:mix(.5,PI,h)});if(t>7)unazu(A,t)}},
 {s:7,k:.7,ja:'かばんを、じぶんの しるしに かける。',en:'Hang your bag under your sign.',
  f(t,S,a,m){cam(S,kf(t,[0,-10],[2.2,22]),12,-8,58,.1,.18);kiso(S,t<3?1:0,t>=3?1:0);v(S,{kutsu:1});pos(S,'kutsu',-21,14.3,-28.4,{ry:PI});a.mayu.iku(t,.4,4,-44,14,47,16,-.2);a.nae.at(62,8,.2).iki(t);a.tsugi.at(-86,3,1.1).iki(t).v(0);a.konomi.iku(t,.5,2.6,-3,-8,40,-8,-.6);const A=a.tane.iku(t,.1,2.3,-21,-6,21,-20,2.6),p=kf(t,[3,0],[4.2,1]);if(t>2.6&&t<4.7)A.r('armL',-110,0,10).r('armR',-110,0,-10);pos(S,'kakeru',mix(21.6,22,p),mix(8,12.4,p),mix(-25,-32.4,p));if(t>4.6){S['tane.yaw']=kf(t,[4.6,2.6],[5.3,.2]);banzai(A,S,'tane',t);m.hoshi=[21,17,-17]}}},
 {s:8.5,k:.4,ja:'ともだちと、かわりばんこに あそぼう。',en:'Play with friends and take turns.',
  f(t,S,a,m){cam(S,70,11,6,66,.04,.2);kiso(S,0,1);v(S,{kutsu:1,tama:1});pos(S,'kutsu',-21,14.3,-28.4,{ry:PI});a.konomi.at(40,-8,.7).iki(t);a.tsugi.v(0).at(120,6,-PI/2);const A=a.tane.iku(t,.1,1.4,21,-19,54,8,PI/2-.35),B=a.nae.at(86,8,-PI/2+.35).iki(t),M=a.mayu.iku(t,.1,1.3,47,16,70,-6,0).iki(t);
   /* ころがす：1.8秒ごとに、わたして もらう */const u=(t-1.6)/1.7,i=Math.floor(u),f=clamp((u-i)*1.35),e=ease(f),r=i%2?1-e:e,x=u<0?81:mix(81,59,r);pos(S,'tama',x,3.1,9,{rz:(81-x)/3});const te=(C,on)=>C.r('armL',-58*on,0,8*on).r('armR',-58*on,0,-8*on).lean(20*on);te(B,u<0?1:max(0,1-abs(x-81)/7));te(A,u<0?0:max(0,1-abs(x-59)/7));M.r('head',6,0,(x-70)*2.6)}},
 {s:7,k:.7,ja:'おむかえが {来|き}たら、「さようなら、また あした」。',en:'When it’s time to go home, say “Goodbye, see you tomorrow!”',
  f(t,S,a,m){cam(S,74,9.4,4,76,.06,.18);kiso(S,t>.6?1:0,t>.6?0:1);v(S,{kutsu:1});a.mayu.iku(t,.2,1.4,70,-6,37,5,.4);const P=a.tsugi.iku(t,.1,2.2,124,6,98,5,-1.1),A=a.tane.iku(t,1.6,3.4,54,8,86,14,.35),N=a.nae.iku(t,.1,1.6,86,8,56,18,.5),C=a.konomi.iku(t,.4,2.4,40,-8,72,-4,.35);if(t<2.6&&t>1.2)P.tefuri(t);if(t>3.8){furu(A,S,'tane',t,-1);furu(N,S,'nae',t+.3,-1);C.tefuri(t+.6);S['nae.yaw']=.7}}}]});
const kiso=(S,s,k)=>{v(S,{senaka:s,kakeru:k,kutsu:0,tama:0});pos(S,'senaka',0,3,-3.4,{ry:PI});if(k)pos(S,'kakeru',22,12.4,-32.4)};

/* ───────── 5 通学路 */
const kuruma=(c,c2)=>hako(k=>{k.box(-16,2.2,-7,16,8.6,7,c,c2).box(-9.6,8.6,-6.2,8,15,6.2,c,c2);k.box(-8.6,9.4,-6.4,-1.2,14,6.4,'#a5d8ec').box(.2,9.4,-6.4,6.8,14,6.4,'#a5d8ec').box(7.8,9.4,-5,8.3,14,5,'#a5d8ec').box(-9.9,9.4,-5,-9.4,14,5,'#a5d8ec');for(const x of[-9.6,9.6])for(const z of[-7.4,5])k.box(x-3,0,z,x+3,5.6,z+2.4,'#3b3f44').box(x-1.2,1.7,z-.1,x+1.2,3.9,z+2.5,'#d9dee0');k.box(15.8,5,-6,16.4,7,-3.4,'#fff3b8').box(15.8,5,3.4,16.4,7,6,'#fff3b8').box(-16.4,5,-6,-15.8,7,-3.6,'#e4573d').box(-16.4,5,3.6,-15.8,7,6,'#e4573d').box(-16.6,2,-7,16.6,3.2,7,'#6b7177')});
const RAN=c=>hako(k=>k.box(-3,-.8,-6,3,5.6,-2.6,c).box(-3.15,1.4,-6.3,3.15,5.8,-2.5,c).box(-2.6,.2,-6.3,2.6,1,-6,'#ffe08a').box(-2.4,4.6,-2.7,-1.6,5.3,3.6,c).box(1.6,4.6,-2.7,2.4,5.3,3.6,c));
TJ.tasu('tsugaku',{ja:'{通学路|つうがくろ}の、わたりかた',en:'Crossing the road safely',bg:'#dfeefa',kodomo:1,owari:['おうちの {人|ひと}と、<br>いっしょに {歩|ある}いて みよう。','Walk your route<br>together with your family.'],shu:SHU('この町は架空です。もとにした資料：埼玉県警察・警視庁・宮城県警察の公開資料','The town is fictional. Based on public materials of the Saitama, Tokyo and Miyagi police'),
 tukuru(g,o,ko){g.add(hako(k=>{k.box(-130,-6,-70,130,-1.2,-10,'#9a7450','#d9d0bd').box(-130,-6,-10,130,-1.6,30,'#6f767b','#8a9196').box(-130,-6,30,130,-1.2,54,'#9a7450','#d9d0bd');
  k.box(-130,-1.2,-70,130,-.1,-11.4,'#e9dfca').box(-130,-1.2,-11.4,130,.3,-9.6,'#f5f0e2').box(-130,-1.2,29.6,130,.3,31.4,'#f5f0e2').box(-130,-1.2,31.4,130,-.1,54,'#e9dfca').box(-130,-1.2,-70,130,.1,-36,'#a9c274');
  /* 横断歩道と、止まる線 */for(let z=-7.4;z<28;z+=7.2)k.box(-11,-1.6,z,11,-1.35,z+4,'#fdfdf8');k.box(-18,-1.6,-8.6,-15.6,-1.35,9,'#fdfdf8').box(15.6,-1.6,11,18,-1.35,28.6,'#fdfdf8');for(let x=-122;x<122;x+=14)if(abs(x+4)>24)k.box(x,-1.6,9.6,x+8,-1.38,10.4,'#fdfdf8');
  /* 前後の点字ブロック */for(const z of[-16.4,32.6])for(let i=0;i<6;i++)k.box(-10+i*3.4,-.1,z,-7+i*3.4,.15,z+3,'#f2c94c');
  /* 横断歩道のしるし */k.box(17,0,-15,18.2,30,-13.8,'#a7b0b4').box(11.6,24,-13.8,23.6,33,-13,'#2f7fc4').box(16.8,33,-13.8,18.4,34.6,-13,'#2f7fc4').box(16.6,28.6,-13,18.4,30.4,-12.6,'#fff').box(16,26,-13,19,28.6,-12.6,'#fff').box(13.6,24.8,-13,21.6,25.5,-12.6,'#fff')}));
  oku(g,'house',-74,-54,1.1);oku(g,'house',72,-56,1.1);oku(g,'s_tree',-34,-52,1.4);oku(g,'sakura',30,-54,1.1);oku(g,'postbox',-44,-41,1);oku(g,'d_hedge',-10,-46,1.4);oku(g,'d_hedge',8,-46,1.4);oku(g,'s_flower',106,-44,.6);oku(g,'s_flower',-108,-44,.6);
  for(const k of['nae','tane','tsugi','toki'])ko[k]=new Ko(k);ude(o,ko);ko.nae.up.add(RAN('#5f7fc0'));ko.tane.up.add(RAN('#d9584a'));o.kA=kuruma('#f2b134','#f7c55c');o.kB=kuruma('#6cb7a0','#83cdb5');g.add(o.kA,o.kB)},
 T:[
 {s:7.5,k:.5,ja:'{歩道|ほどう}の、{車|くるま}から {遠|とお}い ほうを {歩|ある}こう。',en:'Walk on the side of the sidewalk away from the cars.',
  f(t,S,a,m){cam(S,kf(t,[0,-46],[7,-18]),11,-8,88,.16,.24);machi(S,mix(-150,60,clamp(t/4)),170);a.toki.at(74,40,-1.2).iki(t);a.nae.iku(t,.1,7,-66,-29,-16,-29,PI/2);a.tane.iku(t,.2,7.1,-82,-29,-33,-29,PI/2);a.tsugi.iku(t,.1,7.1,-74,-19,-25,-19,PI/2)}},
 {s:6.5,k:.72,ja:'{横断歩道|おうだんほどう}の {手前|てまえ}で、とまる。',en:'Stop before you reach the crosswalk.',
  f(t,S,a,m){cam(S,0,11,0,86,.1,.26);machi(S,-170,mix(170,-170,clamp((t-1.4)/4)));a.toki.at(74,40,-1.2).iki(t);tatu(a,t,0)}},
 {s:8.2,k:.36,ja:'{右|みぎ}、{左|ひだり}、もう いちど {右|みぎ}を {見|み}る。',en:'Look right, look left, then right again.',kazu:3,at:[2,3.8,5.6],
  f(t,S,a,m){cam(S,0,9,-10,62,.02,.3);machi(S,mix(-150,170,clamp(t/2.6)),-170);a.toki.at(74,40,-1.2).iki(t);tatu(a,9,0);const y=kf(t,[1.6,0],[2.1,-62],[3.3,-62],[3.9,62],[5.1,62],[5.7,-62],[7,-62],[7.6,0]);for(const k of['nae','tane'])a[k].r('head',0,0,y);a.tsugi.r('head',0,0,y*.8)}},
 {s:8.5,k:.8,ja:'{手|て}を あげて {知|し}らせ、{車|くるま}が とまったのを たしかめる。',en:'Raise your hand to signal, and make sure the cars have stopped.',
  f(t,S,a,m){cam(S,-3,11,2,92,.08,.26);machi(S,kf(t,[0,-150],[4,-38]),kf(t,[0,170],[4.8,38]));a.toki.at(74,40,-1.2).iki(t);tatu(a,9,0);const h=kf(t,[.6,0],[1.1,1]),y=kf(t,[1,0],[1.5,-52],[4.4,-52],[5,52],[6.6,52],[7.4,0]);for(const k of['nae','tane'])ageru(a[k],S,k,h,k==='nae'?-1:1).r('head',0,0,y);a.tsugi.r('head',0,0,y*.7);if(t>7.4)a.tsugi.r('head',7)}},
 {s:9,k:.42,ja:'{右左|みぎひだり}を {見|み}ながら、{歩|ある}いて わたる。',en:'Walk across, looking both ways as you go.',
  f(t,S,a,m){cam(S,0,10,kf(t,[.5,4],[6.5,20]),86,.08,.28);machi(S,-38,38);const O=a.toki.iku(t,1.5,5,74,40,25,38,-.7);const go=(A,x,z0,z1,l,hand)=>{A.iku(t,.4+l,6.8+l,x,z0,x,z1,0);const u=t-.4-l;if(u>0&&u<6.4){A.r('head',0,0,kf(u,[0,0],[.5,-46],[1.6,-46],[2.4,46],[3.6,46],[4.4,-40],[5.4,-40],[6.2,0]));if(hand)ageru(A,S,x<0?'nae':'tane',1,x<0?-1:1)}};go(a.nae,-7,-15,37,0,1);go(a.tane,7,-16,36,.15,1);go(a.tsugi,-1,-26,28+6,.5,0);S['tsugi.y']=0;if(t>7.4){furu(a.nae,S,'nae',t,-1);furu(a.tane,S,'tane',t+.3);O.tefuri(t+.5)}
   for(const k of['nae','tane','tsugi']){const z=S[k+'.z'];S[k+'.y']=-1.5*clamp((z+11.5)/1.8)*clamp((31.5-z)/1.8)}}}]});
const machi=(S,xa,xb)=>{pos(S,'kA',xa,-1.5,0);pos(S,'kB',xb,-1.5,20,{ry:PI})};
const tatu=(a,t)=>{const y=0;a.nae.iku(t,.1,2.6,-16,-29,-7,-15,y);a.tane.iku(t,.2,3.2,-33,-29,7,-16,y);a.tsugi.iku(t,.1,3,-25,-19,-1,-26,y)};

/* ───────── 6 工場見学（もりのパン工場） */
const boshi=(w,y,h=3.4,z0=-5,z1=6)=>hako(k=>k.box(-w,y,z0,w,y+h,z1,'#fdfefe').box(-w-.4,y-.6,z0-.4,w+.4,y+.8,z1+.4,'#e6f0f3'));
const PAN=8;
TJ.tasu('koujou',{ja:'もりのパン{工場|こうじょう}の、{見学|けんがく}',en:'A tour of Mori Bread Factory',bg:'#f7e3cb',kodomo:1,owari:['{見|み}に きてくれて、<br>ありがとう。','Thank you for<br>visiting us!'],shu:SHU('もりのパン工場は、架空の施設です。','Mori Bread Factory is a fictional place.'),
 tukuru(g,o,ko){g.add(hako(k=>{k.box(-96,-5,-62,110,0,40,'#a99a80','#dfe6e2');k.box(-96,0,-66,110,48,-62,'#f4f1e6');k.box(-96,0,-14,110,.15,40,'#efe3cc');
  /* 歩くところの白い線と、足あと */for(const z of[-3,24])k.box(-40,.15,z,110,.4,z+1.6,'#ffffff');k.box(-40,.15,-1.4,110,.3,24,'#bfe0d0');for(let x=-34;x<106;x+=16)k.box(x,.3,9,x+3,.45,10.8,'#f4fff8').box(x+4,.3,12,x+7,.45,13.8,'#f4fff8');
  /* 大きなまどの、わく */k.box(-40,0,-16,110,7,-13,'#e08f5f','#f0a877').box(-40,34,-16,110,37,-13,'#e08f5f');for(const x of[-40,8,58,107])k.box(x,7,-16,x+3,34,-13,'#e08f5f');k.box(-44,0,-62,-40,48,-13,'#f4f1e6');
  /* ベルト */k.box(-38,0,-42,110,7,-30,'#b9c4ca').box(-38,7,-43,110,8.4,-29,'#5d6b70','#75848a');for(let x=-34;x<108;x+=10)k.box(x,2,-30,x+6,5.6,-29.4,'#dfe7ea');
  /* オーブン */k.box(22,0,-46,50,11.6,-43,'#ef7f3c').box(20,20,-46,52,31,-27,'#ef7f3c','#f79a5e').box(20,0,-28.6,24,20,-27,'#d86a2a').box(48,0,-28.6,52,20,-27,'#d86a2a').box(30,31,-40,36,44,-34,'#b9c4ca').box(26,22.6,-27,46,28.6,-26.6,'#5a3a26').box(27,23.4,-26.6,45,27.8,-26.4,'#ffb84d');
  /* こねる機械 */k.box(-32,18,-44,-14,34,-28,'#5f9fd0','#7fb7e6').box(-27,13,-39,-19,18,-33,'#4d86b5').box(-30,24,-28,-16,30,-27.6,'#dff0f8');
  /* 流し：手前に置いて、顔が見えるように */k.box(-88,0,14,-50,4.4,21,'#cfe0e6').box(-89,4.4,13,-49,5.4,14.2,'#fff').box(-89,4.4,20.6,-49,5.4,22,'#fff').box(-89,4.4,14.2,-87.6,5.4,20.6,'#fff').box(-50.4,4.4,14.2,-49,5.4,20.6,'#fff').box(-87.6,4.4,14.2,-50.4,4.6,20.6,'#7fc4dd').box(-86,0,2,-52,3.6,12.6,'#c98f5a','#dba871');k.box(-94,14,-62,-60,38,-61.4,'#ffe9c4')}));
  /* じゃ口 */g.add(hako(k=>{for(const x of[-76,-60])k.box(x-.6,5,20.6,x+.6,9.4,21.8,'#a7b0b4').box(x-.6,8.4,17.4,x+.6,9.4,21.8,'#a7b0b4')}));
  for(let i=0;i<PAN;i++){o['ki'+i]=hako(k=>k.box(-3,0,-2.6,3,2.4,2.6,'#fff1d0','#fff8e4'));o['pa'+i]=hako(k=>k.box(-3.8,0,-3,3.8,3,3,'#c9803f').box(-3.4,3,-2.6,3.4,4.6,2.6,'#e09a52').box(-2.4,4.6,-.4,2.4,5,.4,'#fff1d0'));g.add(o['ki'+i],o['pa'+i])}
  ko.gen=new Ko('gen');ko.nae=new Ko('nae',1,(x,y)=>(x<=-5&&y<=9)||y>=15||x<-6||x>6);ko.tane=new Ko('tane');ko.mayu=new Ko('mayu');hakui(ko.gen);ude(o,ko);
  o.bN=boshi(6,7.4,3.8,-5.4,5);o.bT=boshi(6.4,7.6,5,-5.2,6);ko.nae.P.head.add(o.bN);ko.tane.P.head.add(o.bT);
  for(const[n,A]of[['fN',ko.nae],['fT',ko.tane]]){o[n]=hako(k=>k.box(-2.6,0,-2.4,2.6,4.4,2.4,'#ffe9c4').box(-2.2,1,2.4,2.2,3.2,2.7,'#ef7f3c').box(-1.6,4.4,-1.6,1.6,5.8,1.6,'#e09a52'));o[n].position.set(0,1.4,6.6);A.up.add(o[n])}},
 T:[
 {s:8,k:.62,ja:'ぼうしを かぶって、{手|て}を {洗|あら}う。',en:'Put on a cap and wash your hands.',
  f(t,S,a,m){cam(S,-65,11.5,6,64,.04,.26);pan(S,t);const b=(n,l)=>{const h=kf(t,[l,0],[l+.8,1]);v(S,{[n]:h>.02?1:0});pos(S,n,0,9*(1-h),0)};b('bN',.4);b('bT',.8);a.gen.at(-46,8,-.5).iki(t);a.mayu.at(-94,16,.7).iki(t);const w=(A,x,z,l)=>{A.at(x,z,0).iki(t);if(t<2)A.r('armR',-150*kf(t,[l,0],[l+.4,1],[l+1,1],[l+1.4,0]),0,-12).r('armL',-150*kf(t,[l,0],[l+.4,1],[l+1,1],[l+1.4,0]),0,12);else{const h=kf(t,[2,0],[2.6,1],[7,1],[7.6,0]),q=sin(t*11);A.r('armL',(-66+5*q)*h,0,24*h).r('armR',(-66-5*q)*h,0,-24*h).lean(12*h).r('head',10*h)}};w(a.nae,-76,8.4,.4);w(a.tane,-60,9.4,.8);S['nae.y']=S['tane.y']=3.6;
   if(t>2.5&&t<7){m.tubu=[];for(const x of[-76,-60])for(let j=0;j<18;j++){const p=(t*2.2+j/18)%1;if(j<9)m.tubu.push([x+.2+(rn(j)-.5)*.5,mix(8.4,4.8,p),17.8,.55,j%3?'#7cc4df':'#c9eef9']);else m.tubu.push([x+(rn(j)-.5)*6,6.4+rn(j+30)*2.2+sin(t*3+j)*.4,14.4+rn(j+60)*2,.7+rn(j)*.7,'#ffffff'])}}}},
 {s:8,k:.5,ja:'{白|しろ}い {線|せん}の {内側|うちがわ}を、{歩|ある}いて すすむ。',en:'Walk between the white lines.',
  f(t,S,a,m){cam(S,kf(t,[0,-56],[7.4,-4]),12,4,82,.26,.22);pan(S,8+t);bo(S);a.gen.iku(t,.1,6.6,-46,8,24,9,-.7);a.nae.iku(t,.9,7.4,-76,8.4,-11,11,PI*.7);a.tane.iku(t,.6,7,-60,9.4,4,9,PI*.72);a.mayu.iku(t,1.2,7.8,-94,-2,-25,14,PI*.6);if(t<7){const q=t<6.6;if(q)a.gen.r('armR',0,-30)}}},
 {s:8.5,k:.6,ja:'{機械|きかい}の {仕事|しごと}を、まどから よく {見|み}よう。',en:'Watch the machines at work through the window.',
  f(t,S,a,m){cam(S,kf(t,[0,-2],[7,16]),13,-10,84,-.14,.2);pan(S,16+t);bo(S);a.gen.at(24,9,-.7).iki(t);if(t>1&&t<6)a.gen.r('armR',0,-(96+5*sin(t*3)));const y=kf(t,[1,0],[7,24]);a.tane.at(4,9,PI*.72).iki(t).r('head',-5,0,-y);a.nae.at(-11,11,PI*.7).iki(t).r('head',-5,0,-y);a.mayu.at(-25,14,PI*.6).iki(t)}},
 {s:8,k:.42,ja:'ききたい ことは、{手|て}を あげて。',en:'Raise your hand to ask a question.',
  f(t,S,a,m){cam(S,4,11,4,66,.06,.17);pan(S,24.5+t);bo(S);const h=kf(t,[.6,0],[1.1,1],[2.8,1],[3.3,0]),G=a.gen.at(24,9,-1).iki(t),N=a.nae.at(-11,11,kf(t,[0,PI*.7],[.7,.9])).iki(t),A=a.tane.at(4,9,kf(t,[0,PI*.72],[.6,.9])).iki(t);a.mayu.at(-25,14,.9).iki(t);ageru(N,S,'nae',h,-1);if(t>1.6&&t<3)G.r('armR',-60,0,-10).r('head',5);if(t>3.3&&t<6.4){G.r('armR',-46-14*sin(t*4),-30).r('armL',-46+14*sin(t*4),30);m.koe=[[19.5,10.6,11,-1,0]];unazu(A,t);unazu(N,t+.5)}if(t>6.5){banzai(N,S,'nae',t);unazu(A,t)}}},
 {s:7.5,k:.75,ja:'さいごに、「ありがとう ございました」。',en:'At the end, say “Thank you very much.”',
  f(t,S,a,m){cam(S,5,11,6,66,.04,.17);pan(S,32.5+t);bo(S);v(S,{fN:t>1.6?1:0,fT:t>1.2?1:0});const G=a.gen.at(24,9,-.9).iki(t),N=a.nae.at(-11,11,.7).iki(t),A=a.tane.at(4,9,.7).iki(t);a.mayu.at(-25,14,.6).iki(t);if(t>1.2)A.r('armL',-66,0,12).r('armR',-66,0,-12);if(t>1.6)N.r('armL',-66,0,12).r('armR',-66,0,-12);const b=kf(t,[2.8,0],[3.4,1],[4,1],[4.7,0]);A.lean(20*b);N.lean(20*b);G.lean(24*b);if(t>5.1){G.tefuri(t);unazu(A,t);unazu(N,t+.4);S['nae.yaw']=S['tane.yaw']=.2}}}]});
const bo=S=>{v(S,{bN:1,bT:1,fN:0,fT:0});pos(S,'bN',0,0,0);pos(S,'bT',0,0,0)};
/* 生地がオーブンを通って、パンになる */
const pan=(S,t)=>{if(S['fN.v']===undefined)v(S,{fN:0,fT:0});for(let i=0;i<PAN;i++){const x=-23+((t*6+i*17)%(PAN*17)),y=x<-22?13:8.4;pos(S,'ki'+i,x,y,-36);pos(S,'pa'+i,x,8.4,-36);v(S,{['ki'+i]:x<36?1:0,['pa'+i]:x>=36&&x<108?1:0})}};
})();
