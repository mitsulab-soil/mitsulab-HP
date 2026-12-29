/* © mitsulab. こびっとの形の表（2026-12-28 夜・V33）。どの子も、小物も、粒の一辺は 1。体の大きさの違いは粒の数だけで出す。
   まん中の列は x=0。nk＝骨の種類・付け根　moto＝体を借りる子　iro＝塗りかえ　kata＝部位ごとの粒 */
const ME='1e2a30',HO='f09c84';
export class Tsubu{constructor(){this.m=new Map}
 k(x,y,z){return x+','+y+','+z}
 o(x,y,z,c){c=typeof c==='function'?c(x,y,z):c;c?this.m.set(this.k(x,y,z),c):c===0&&this.m.delete(this.k(x,y,z))}
 b(x,y,z,w,h,d,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let l=0;l<d;l++)this.o(x+i,y+j,z+l,c);return this}
 s(x,y,z,w,h,d,c){return this.b(x,y,z,w,h,d,c).b(-(x+w-1),y,z,w,h,d,c)}
 /* かどを落とした箱。n＝いくつの面のはしが重なる所を落とすか（2＝ふち・3＝かどだけ） */
 rb(x,y,z,w,h,d,c,n=2){const f=typeof c==='function'?c:()=>c;return this.b(x,y,z,w,h,d,(a,b,e)=>(a===x||a===x+w-1)+(b===y||b===y+h-1)+(e===z||e===z+d-1)>=n?undefined:f(a,b,e))}
 /* 字の並びで面を置く：f(列,行)＝粒の場所 */
 ji(L,P,f){L.forEach((r,j)=>[...r].forEach((ch,i)=>{if(P[ch])this.o(...f(i,j),P[ch])}));return this}
 /* まるい板：半径 r（粒） */
 d(y,r,c,cz=0,h=1){for(let x=-r|0;x<=r;x++)for(let z=-r|0;z<=r;z++)if(x*x+z*z<=r*r+.6)for(let j=0;j<h;j++)this.o(x,y+j,z+cz,c);return this}
 /* 顔：いちばん手前の粒を塗る */
 f(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let z=24;z>-24;z--)if(this.m.has(this.k(x+i,y+j,z))){this.o(x+i,y+j,z,c);break}return this}
 fs(x,y,w,h,c){return this.f(x,y,w,h,c).f(-(x+w-1),y,w,h,c)}}
const mura=(...c)=>(x,y,z)=>c[(((x+31)*73856093^(y+31)*19349663^(z+31)*83492791)>>>0)%97%c.length];
const AK='c98a4e',AU='bd7c43',SH='f4e8d6';
const KI='eab244',KG='4a3426',KA='f3cb6e',KE=mura('c98f3c','d9a652','c98f3c','be8534');
const BC='b0948a',KC='cdb2a6',HC='efe0d4',MA='d9b3a6',HN='9a786e';
const HANE=['.wwwe..','wwwwwe.','.wwwwwe','..wwwe.','.wwwe..','..ee...'],HP={w:'eef3f2',e:'b4c4ca'};
const TSUBASA=['..hhh....','hhmhmhh..','mmmhmmmh.','mmmhmmmmh','mmmhmm.mh','.mmhm...h','..mh....h'],TP={h:HN,m:MA};
/* キジトラ・カエル・カメ・アゲハ・キノコの色 */
const NK='8f8a86',NS='5c5856',NW='f3eee4',KM='78ab4c',KR='558637',KH='eef0cc',RM='86a052',KO1='8a6b41',KO2='5a4529',KF='d8c48e';
/* アゲハの右の翅。n＝黒いすじ・y＝生成り・b＝青・r＝だいだいの紋 */
const AGE=['....nnnnn','..nnynynn','.nynynynn','nyynyynyn','nynyynyyn','nyyynyynn','nnnnnnnn.','nyynynyn.','nyyynyynn','.nyynybbn','.nnbbbrn.','..nnnnn..','....nn...','....nn...'],AP={n:'2d2a29',y:'f3e6ae',b:'5f86ad',r:'dc7a3c'};
export const SHU={
 ame:{moto:'nae',nk:0,iro:{kami:()=>'4a3a2e',fuku:'e7b737',eri:'d29f28',ashi:y=>y<2?'4d8791':'5f5a52',keshi:1},kata:{
  head:t=>t.rb(-6,7,-5,13,9,9,(x,y,z)=>z===3&&Math.abs(x)<6&&y<14?undefined:'edc046').b(-5,16,-4,11,1,7,'edc046').b(-5,14,4,11,2,2,'edc046').s(6,7,4,1,7,1,'edc046').b(-4,13,5,9,1,2,'d9a52c').b(0,17,-1,1,2,1,'d9a52c')}},
 /* 柴犬：巻き尾、まゆ・頬・胸・腹・足先の白 */
 inu:{nk:{kind:'yotsu',hy:8,L:3,pv:{legFL:[-2,3,2],legFR:[3,3,2],legBL:[-2,3,-4],legBR:[3,3,-4],body:[.5,3,-1],head:[.5,8,2],tail:[.5,8,-5]}},kata:{
  legFL:t=>t.b(-3,0,1,2,3,2,(x,y)=>y<2?SH:AK),legFR:t=>t.b(2,0,1,2,3,2,(x,y)=>y<2?SH:AK),legBL:t=>t.b(-3,0,-5,2,3,2,(x,y)=>y<1?SH:AK),legBR:t=>t.b(2,0,-5,2,3,2,(x,y)=>y<1?SH:AK),
  body:t=>t.rb(-3,3,-6,7,6,9,(x,y,z)=>y===3||z>=1&&y<7&&(z===2||Math.abs(x)<3)?SH:y===8?AU:AK),
  head:t=>t.rb(-4,8,1,9,7,7,(x,y,z)=>z>=4&&(y<=9||Math.abs(x)>=3&&y<=10)?SH:y===14?AU:AK).b(-1,9,8,3,2,1,SH).b(0,10,9,1,1,1,'3a2a22').o_(0,9,8,'8a6650')
   .s(2,15,3,3,1,2,AK).s(3,16,3,2,1,2,AK).s(4,17,3,1,1,2,AK).fs(3,15,1,1,'e6b894').fs(3,16,1,1,'e6b894').fs(2,11,1,2,ME).fs(2,14,1,1,SH).fs(3,10,1,1,HO),
  tail:t=>{for(const x of[-1,0,1])t.ji(['.aaa.','aassa','as.sa','aa...','.aa..'],{a:AK,s:SH},(i,j)=>[x,12-j,-9+i]);return t.b(-1,12,-8,3,1,3,AU)}}},
kaze:{moto:'tsugi',iro:{kami:()=>'dfe5df',fuku:'9cbdb9',eri:'fbf7ec',ashi:()=>'6f7f82'},kata:{
  head:t=>t.b(-4,21,-7,9,2,4,'dfe5df').b(-3,19,-9,7,2,4,'d2dbd6').b(-1,21,-10,4,1,3,'eef2ec'),
  body:t=>t.b(-4,10,-3,9,2,7,'fbf7ec').b(4,9,-6,2,3,4,'fbf7ec').b(6,10,-8,3,3,3,'f1e9d6').b(9,11,-9,3,3,2,'fbf7ec').b(12,12,-9,2,2,2,'e98f63')}},
 /* キジトラの猫：とがった耳、しま、立てた長い尾 */
 yuzu:{nk:{kind:'yotsu',hy:7,L:3,pv:{legFL:[-1.5,3,2],legFR:[2.5,3,2],legBL:[-1.5,3,-4],legBR:[2.5,3,-4],body:[.5,3,-1],head:[.5,8,2],tail:[.5,7,-6]}},kata:{
  legFL:t=>t.b(-2,0,1,2,3,2,(x,y)=>y<1?NW:NK),legFR:t=>t.b(1,0,1,2,3,2,(x,y)=>y<1?NW:NK),legBL:t=>t.b(-2,0,-5,2,3,2,(x,y)=>y<1?NW:NK),legBR:t=>t.b(1,0,-5,2,3,2,(x,y)=>y<1?NW:NK),
  body:t=>t.rb(-2,3,-6,5,5,9,(x,y,z)=>z===2&&Math.abs(x)<2?NW:y===3?'b9b2aa':z&1?NK:NS),
  head:t=>t.rb(-4,8,1,9,6,6,(x,y,z)=>y===13&&z>1&&(x===0||Math.abs(x)===2)?NS:Math.abs(x)===4&&(y===9||y===11)?NS:NK).b(-1,8,7,3,2,1,NW).f(0,9,1,1,'e39a8c').s(2,14,3,3,1,2,NK).s(3,15,3,2,1,2,NK).s(4,16,3,1,1,1,NS).fs(3,14,1,1,'e8b3a4').fs(2,10,2,2,'c9c46a').fs(2,10,1,2,ME).fs(4,9,1,1,HO).f(0,12,1,2,NS).fs(2,12,1,1,NS),
  tail:t=>t.b(0,7,-8,1,1,3,NK).b(0,8,-8,1,7,1,(x,y)=>y&1?NK:NS).b(0,14,-7,1,1,1,NS)}},
 /* アマガエルの色のカエル：頭の上に出た目、大きな口、たたんだ後ろ足 */
 kaeru:{nk:{kind:'yotsu',hy:4,L:2,pv:{legFL:[-3,3,2],legFR:[4,3,2],legBL:[-3.5,2,-2],legBR:[4.5,2,-2],body:[.5,1,-1],head:[.5,4,0],tail:[.5,3,-5]}},kata:{
  legFL:t=>t.b(-4,1,2,2,2,2,KM).b(-5,0,2,3,1,3,KR),legFR:t=>t.b(3,1,2,2,2,2,KM).b(3,0,2,3,1,3,KR),legBL:t=>t.b(-5,1,-5,2,3,4,KR).b(-6,0,-3,3,1,4,KM),legBR:t=>t.b(4,1,-5,2,3,4,KR).b(4,0,-3,3,1,4,KM),
  body:t=>t.rb(-3,1,-5,7,4,8,(x,y,z)=>y<3?KH:Math.abs(x)===2?'9cc56c':KM),
  head:t=>t.rb(-4,4,-1,9,5,7,(x,y,z)=>y<6?KH:KM).s(2,9,1,3,2,3,KM).fs(3,9,1,2,ME).f(-3,6,7,1,KR).fs(4,6,1,1,HO)}},
 /* アカミミガメ：目のうしろの赤、ふちのある甲羅 */
 kame:{nk:{kind:'yotsu',hy:4,L:2,pv:{legFL:[-4,2,3],legFR:[5,2,3],legBL:[-4,2,-5],legBR:[5,2,-5],body:[.5,2,-1],head:[.5,4,4],tail:[.5,2,-7]}},kata:{
  legFL:t=>t.b(-6,0,2,3,2,3,RM),legFR:t=>t.b(4,0,2,3,2,3,RM),legBL:t=>t.b(-6,0,-6,3,2,3,RM),legBR:t=>t.b(4,0,-6,3,2,3,RM),
  body:t=>{const c=(x,y,z)=>x%3===0&&z%2||z%4===0?KO2:KO1;return t.d(2,6,KF,-1).d(3,6,(x,y,z)=>(x+z)&1?KO2:KO1,-1).d(4,5,c,-1,2).d(6,4,c,-1).d(7,2,KO1,-1)},
  head:t=>t.b(-1,3,4,3,2,2,RM).rb(-2,4,5,5,5,5,RM).f(-1,5,3,1,KF).fs(1,6,1,2,ME).s(2,6,6,1,1,3,'c8492f'),
  tail:t=>t.b(0,2,-9,1,1,2,RM)}},
 /* アゲハ：黒いすじの翅、後ろの翅の青とだいだい、尾のような先 */
 chou:{nk:{kind:'tori',hy:6,L:2,fly:1,hane:[4,16,11],pv:{legL:[-.5,2,0],legR:[1.5,2,0],wingL:[-1,8,-.5],wingR:[2,8,-.5],body:[.5,2,0],head:[.5,8,0]}},kata:{
  legL:t=>t.b(-1,0,1,1,3,1,ME),legR:t=>t.b(1,0,1,1,3,1,ME),
  body:t=>t.b(-1,2,-1,3,6,3,(x,y,z)=>x===0&&z===1?'f3e6ae':'35302e').b(0,1,0,1,1,1,'35302e'),
  head:t=>t.rb(-2,8,-1,5,4,4,(x,y,z)=>z===2?'f6edc6':'4a4340').fs(1,9,1,2,ME).fs(2,8,1,1,HO).s(1,12,0,1,2,1,'35302e').s(2,14,0,1,1,1,'35302e').s(3,14,0,1,1,1,'dc7a3c'),
  wingR:t=>t.ji(AGE,AP,(i,j)=>[2+i,14-j,-1]),wingL:t=>t.ji(AGE,AP,(i,j)=>[-2-i,14-j,-1])}},
 /* オオキツネタケの色のキノコ：かさ、うす紫のひだ、太いじく */
 kinoko:{nk:{kind:'tori',hy:6,L:2,pv:{legL:[-1,2,0],legR:[2,2,0],wingL:[-3,5,0],wingR:[4,5,0],body:[.5,1,0],head:[.5,7,0]}},kata:{
  legL:t=>t.b(-2,0,-1,2,2,3,'cdb79a'),legR:t=>t.b(1,0,-1,2,2,3,'cdb79a'),
  body:t=>t.rb(-3,2,-3,7,6,6,(x,y,z)=>x&1&&y>2?'e9d8bd':'efe2cb').fs(1,4,1,2,ME).fs(2,3,1,1,HO),
  wingL:t=>t.b(-5,4,0,2,1,1,'e9d8bd'),wingR:t=>t.b(4,4,0,2,1,1,'e9d8bd'),
  head:t=>t.d(8,5,'c9a9b6').d(9,7,(x,y,z)=>x*x+z*z>38?'cf9868':'bb7a4c',0,2).d(11,6,'bb7a4c').d(12,4,mura('c68756','bb7a4c')).d(13,2,'a96a3f')}},
 /* ミツバチ：頭・胸・しまの腹、四枚の羽、六本の脚、花粉のだんご */
 hachi:{nk:{kind:'tori',hy:4,L:2,fly:1,hane:[20,30,95],pv:{legL:[-.5,2,0],legR:[1.5,2,0],wingL:[-.5,7,-1],wingR:[1.5,7,-1],body:[.5,2,0],head:[.5,4,2]}},kata:{
  legL:t=>t.b(-2,0,1,1,2,1,KG).b(-2,0,-1,1,2,1,KG).b(-2,0,-3,1,2,1,KG).b(-3,1,-3,1,1,1,'f2b13c'),legR:t=>t.b(2,0,1,1,2,1,KG).b(2,0,-1,1,2,1,KG).b(2,0,-3,1,2,1,KG).b(3,1,-3,1,1,1,'f2b13c'),
  body:t=>{t.rb(-2,2,-1,5,5,3,KE);for(let z=-2;z>-7;z--){const r=z===-6?1:2;t.b(-r,4-r,z,r*2+1,r*2+1,1,(x,y)=>r===2&&Math.abs(x)===2&&Math.abs(y-4)===2?undefined:z%2?KG:KI)}return t.b(0,4,-7,1,1,1,KG)},
  head:t=>t.rb(-3,3,2,7,6,4,(x,y,z)=>z===5?KA:KE(x,y,z)).b(0,4,6,1,1,1,'dcae55').s(1,9,4,1,2,1,KG).s(2,11,5,1,1,1,KG).fs(2,5,1,2,ME).fs(3,4,1,1,HO).fs(2,3,1,1,KA),
  wingR:t=>t.ji(HANE,HP,(i,j)=>[1+i,7,-j]),wingL:t=>t.ji(HANE,HP,(i,j)=>[-1-i,7,-j])}},
 /* コウモリ：大きな耳、腕と長い指の骨に張った膜 */
 koumori:{nk:{kind:'tori',hy:6,L:2,fly:1,pv:{legL:[-.5,1,0],legR:[1.5,1,0],wingL:[-1.5,5,-.5],wingR:[2.5,5,-.5],body:[.5,1,0],head:[.5,6,0]}},kata:{
  legL:t=>t.b(-1,0,0,1,1,3,'5a4540'),legR:t=>t.b(1,0,0,1,1,3,'5a4540'),
  body:t=>t.rb(-2,1,-2,5,5,4,(x,y,z)=>z===1&&Math.abs(x)<2?HC:BC),
  head:t=>t.rb(-3,6,-2,7,6,5,(x,y,z)=>z>0?KC:'bda093').b(-1,7,3,3,1,1,'e4d2c8').f(0,7,1,1,'3a2c2a').s(1,12,-1,3,2,2,KC).s(2,14,-1,2,2,2,KC).s(3,16,-1,1,1,1,KC).fs(2,12,1,3,'f0c4b4').fs(2,8,1,2,ME).fs(3,7,1,1,HO),
  wingR:t=>t.ji(TSUBASA,TP,(i,j)=>[3+i,8-j,-1]),wingL:t=>t.ji(TSUBASA,TP,(i,j)=>[-3-i,8-j,-1])}}};
Tsubu.prototype.o_=function(x,y,z,c){this.o(x,y,z,c);return this};
/* 身につける物・持ち物。これも同じ粒 */
const KN='efe4d0',PO='c98a45',PO2='a7682f',KK='5b351f',CE='a4552d',CE2='7d3a1c',GO='f6f3ec',NO='1d2320';
const KU='39434b';
/* 積み石：題字のブロックと同じ色。一粒ずつ少しちがい、かどは一粒欠ける */
const IS=['e9d8b3','e2cfa6','eddcba','dcc89e'],isi=(x,y,z)=>IS[(((x+31)*73856093^(y+31)*19349663^(z+31)*83492791)>>>0)%97%4],HO2='5d4429',WK=mura('a3957a','988a70','ad9f84');
const JIK={H:['10001','10001','10001','11111','10001','10001','10001'],e:['01110','10001','11111','10000','01110'],l:['10','10','10','10','10','10','01'],o:['01110','10001','10001','10001','01110'],w:['10001','10001','10101','10101','01010'],r:['10110','11001','10000','10000','10000'],d:['00001','00001','01101','10011','10001','10001','01111'],k:['1','1','1','1','1','','1']};
/* 合言葉の石：13 粒角。字は一粒ほりこむ（k＝!） */
const ishiJ=g=>t=>{const W=Math.max(...g.map(r=>r.length)),S=new Set;g.forEach((r,j)=>[...r].forEach((v,i)=>v==='1'&&S.add((i-(W>>1))+','+(9-j-(7-g.length)))));return t.b(-6,0,-3,13,13,6,(x,y,z)=>{const e=(Math.abs(x)===6)+(y===0||y===12)+(z===-3||z===2);if(e>2)return undefined;if(z===2&&S.has(x+','+y))return undefined;if(z===1&&S.has(x+','+y))return HO2;return isi(x,y,z)})};
/* 枠：一つぶんのくぼみ。tate＝縦に積む（PC） yoko＝横にならべる（スマホ） */
const waku=(w,h)=>t=>t.b(-(w>>1),0,-3,w,h,5,(x,y,z)=>{const a=Math.abs(x)<=6,b=y>=(h-13>>1)&&y<(h-13>>1)+13;return a&&b?(z>-2?undefined:'6d614c'):WK(x,y,z)});
export const MONO={
 ...Object.fromEntries(Object.entries(JIK).map(([k,g])=>['ishi_'+k,ishiJ(g)])),waku_t:waku(17,15),waku_y:waku(15,17),
 ishi8:t=>t.b(-4,0,-4,8,8,8,(x,y,z)=>(x===-4||x===3)+(y===0||y===7)+(z===-4||z===3)>2?undefined:isi(x,y,z)),
 /* 手紙と、石の郵便箱 */
 tegami:t=>t.b(-5,0,0,11,7,1,'fbf5e6').f(0,3,2,2,'c4493a').o_(-5,6,0,'d9cdb2').o_(5,6,0,'d9cdb2').o_(-4,5,0,'d9cdb2').o_(4,5,0,'d9cdb2').o_(-3,4,0,'d9cdb2').o_(3,4,0,'d9cdb2').o_(-2,4,0,'d9cdb2').o_(2,4,0,'d9cdb2'),
 hako:t=>t.b(-8,0,-5,17,15,10,(x,y,z)=>y>=9&&y<11&&Math.abs(x)<7&&z>-3?(z>3?undefined:'2a241c'):(Math.abs(x)===8)+(y===0)+(z===-5||z===4)>2?undefined:isi(x,y,z)),
 hako_f:t=>t.b(-9,0,-6,19,2,12,(x,y,z)=>(Math.abs(x)===9)+(z===-6||z===5)>1?undefined:'b98e5c').b(-8,2,-5,17,1,10,'c99d69'),
 megane:t=>{for(const e of[1,-4])for(let x=0;x<4;x++)for(let y=0;y<4;y++)if(!(x%3)||!(y%3))t.o(e+x,14+y,6,KU);return t.b(0,16,6,1,1,1,KU).s(5,16,6,1,1,1,KU).s(6,16,0,1,1,7,KU)},
 lantern:t=>t.b(-1,-5,-1,3,1,3,KU).b(-1,-4,-1,3,2,3,'ffd98a').b(-1,-2,-1,3,1,3,KU).b(0,-1,0,1,1,1,KU),
 suso:t=>{const m=(y,w,z,d,c)=>t.b(-w,y,z,w*2+1,1,d,(a,_,e)=>Math.abs(a)===w&&(e===z||e===z+d-1)?undefined:c);m(4,4,-2,6,KN);m(3,4,-3,8,'a9cdb8');m(2,5,-3,8,'4f9a83');return t},
 phone:t=>t.s(6,18,0,1,4,1,KN).s(5,22,0,1,1,1,KN).b(-4,23,0,9,1,1,KN).s(6,13,-1,2,5,3,(x,y,z)=>(y===13||y===17)&&z!==0?undefined:KN).s(8,14,0,1,3,1,'3fa087'),
 hon:t=>t.b(-5,-1,-1,11,1,8,'b23a2c').b(-5,0,0,5,1,6,(x,y,z)=>z%2&&x>-5&&x<-1?'c9c2b0':'faf5e8').b(1,0,0,5,1,6,(x,y,z)=>x>1&&x<5&&z>1&&z<5?'6fa287':'faf5e8'),
 onigiri:t=>t.b(-4,24,-1,9,2,4,GO).b(-3,26,-1,7,2,4,GO).b(-1,28,-1,3,2,4,GO).b(-1,24,3,3,3,1,NO),
 gita:t=>t.b(-6,3,5,6,7,2,PO).b(-7,4,5,1,5,2,PO2).b(0,4,5,2,5,2,PO).b(2,3,5,3,6,2,PO).f(-2,5,3,3,KK).f(-5,5,1,3,KK).b(5,6,6,9,1,1,KK).b(14,5,5,3,3,2,PO2),
 sero:t=>t.b(-3,-3,5,7,6,3,CE).b(-2,3,5,5,3,3,CE).b(-3,6,5,7,4,3,CE).fs(3,-1,1,4,CE2).f(-1,3,3,1,PO).b(0,4,8,1,7,1,NO).b(0,11,6,1,9,1,NO).b(-1,20,5,3,3,2,CE2).b(0,-5,6,1,2,1,'cfcfcf'),
 yumi:t=>t.b(-10,0,0,17,1,1,KK).b(-10,-1,0,16,1,1,'f2ead8').b(6,-1,0,1,1,1,NO)};
/* フミとカタリ（2026-12-29 本人の決定：二人とも一の姿）。粒の細かさ・顔・手足の作りは、ほかの子と同じ */
{const SK='f6cca2',NOSE='dea87e',HOHO='f09c84';
const m3=(...c)=>(x,y,z)=>c[(((x+31)*73856093^(y+31)*19349663^(z+31)*83492791)>>>0)%97%c.length];
const nk=(L,hy,w=3)=>({kind:'hito',L,hy,B:hy-L,pv:{legL:[-1,L,.5],legR:[2,L,.5],armL:[-w,hy-1,.5],armR:[w+1,hy-1,.5],body:[.5,L,.5],head:[.5,hy,.5]}});
/* 顔：ほほ・目・鼻の並びは、ミミやナエと同じ。b＝あごの高さ */
const kao=(t,b)=>t.rb(-4,b,-3,9,7,8,SK,3).fs(2,b+2,1,2,ME).f(0,b+1,1,1,NOSE).fs(3,b+1,1,1,HOHO);
const ashi=(L,c,k,e)=>({legL:t=>t.b(-2,0,-1,2,L,3,(x,y)=>y<1?k:c).b(-2,0,2,2,1,1,k),legR:t=>t.b(1,0,-1,2,L,3,(x,y)=>y<1?k:c).b(1,0,2,2,1,1,k)});
const ude=(w,hy,n,c,e)=>{const f=s=>t=>t.b(s>0?w+1:-w-2,hy-n,-1,2,n,3,(x,y)=>y===hy-n?SK:y===hy-n+1&&e?e:typeof c==='function'?c(x,y):c);return{armL:f(-1),armR:f(1)}};

/* ── フミ 1：とじ本の子。体が一冊の本。前とうしろが表紙、わきと裾は紙の重なり、片がわに糸の綴じ目、背に題の札 */
const AI='3f5673',AI2='4a6381',KAMI=m3('f3ead6','eee3cc','f3ead6','e9dcc2'),SUMI=y=>'2b2a30',ITO='f4ecd8',BEN='b4472f';
const book=(t,L)=>t.b(-4,L,-2,9,6,6,(x,y,z)=>{const omote=z===3||z===-2;
  if(omote){if(z===3&&x===3)return y%2===0?ITO:AI2;if(z===-2&&x===-3)return y%2===0?ITO:AI2;if(z===-2&&x>=0&&x<=1&&y>L)return'f3ead6';return AI}
  return x===4||x===-4||y===L?((z&1)?'d9caac':'f3ead6'):'f3ead6'});
const okappa=(t,b,c)=>t.rb(-5,b+4,-4,11,6,9,(x,y,z)=>z===4&&y<b+5&&Math.abs(x)<4?undefined:c(y),2).s(5,b,-3,1,4,6,(x,y)=>c(y)).b(-4,b-1,-5,9,8,2,(x,y)=>c(y)).b(-5,b,-4,11,5,3,(x,y)=>c(y)).b(-4,b+4,4,9,2,2,(x,y)=>y===b+4&&Math.abs(x)===4?undefined:c(y));
const F1={nk:nk(3,9,4),kata:{...ashi(3,'5b5750','2a2725'),...ude(4,9,5,AI2,ITO),
  body:t=>book(t,3).b(-3,8,-1,7,1,4,'f3ead6'),
  head:t=>{kao(t,9);okappa(t,9,SUMI);return t.b(2,19,-1,2,3,1,BEN).b(2,21,-1,2,1,1,'c9573c')}}};

/* ── カタリ 1：夕空のマントの子。裾は、日の沈むころの空の色。両わきに、まるく結んだ髪 */
const YU=y=>['efb06f','eda06c','dd8a75','c37b84','a3748f','86709a','746a98','746a98'][Math.max(0,Math.min(7,y-2))],KAM='54374a';
const maru=(t,b)=>t.s(5,b+3,-2,3,4,4,(x,y,z)=>(Math.abs(x)===7)+(y===b+3||y===b+6)+(z===-2||z===1)>1?undefined:KAM);
const K1={nk:nk(3,10),kata:{...ashi(3,'4b3a3f','33272b'),...ude(4,10,5,(x,y)=>YU(y)),
  body:t=>{for(let y=2;y<10;y++){const w=y<4?5:y<8?4:3,z0=y<4?-4:-3,z1=y<4?4:3;t.rb(-w,y,z0,w*2+1,1,z1-z0+1,()=>YU(y),2)}return t.b(-3,9,3,7,1,1,'f3dfb8').b(0,8,4,1,1,1,'f3dfb8')},
  head:t=>{kao(t,10);t.rb(-5,14,-4,11,6,9,(x,y,z)=>z===4&&y<15&&Math.abs(x)<4?undefined:KAM,2).b(-5,10,-4,11,5,3,KAM).b(-4,9,-4,9,2,2,KAM).b(-4,14,4,5,2,2,KAM).b(1,15,4,4,1,2,KAM);return maru(t,12)}}};

Object.assign(SHU,{fumi:F1,katari:K1})}
