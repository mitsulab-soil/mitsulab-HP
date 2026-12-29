/* © mitsulab. こびとの種類を足す表（2026-12-27）。形の粒の大きさ・陰のつけ方・目の描き方は、ほかのこびとと同じ。
   nk＝骨の種類　s＝大きさ　moto＝体を借りる人　iro＝借りた体の色の塗りかえ　kata＝足す粒（まん中の列は x=0） */
const ME='1e2a30',HO='f09c84',KIN='efe2ca';
export class Tsubu{constructor(){this.m=new Map}
 k(x,y,z){return x+','+y+','+z}
 o(x,y,z,c){c=typeof c==='function'?c(x,y,z):c;c?this.m.set(this.k(x,y,z),c):this.m.delete(this.k(x,y,z))}
 b(x,y,z,w,h,d,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let l=0;l<d;l++)this.o(x+i,y+j,z+l,c);return this}
 s(x,y,z,w,h,d,c){return this.b(x,y,z,w,h,d,c).b(-(x+w-1),y,z,w,h,d,c)}
 e(cx,cy,cz,rx,ry,rz,c){for(let x=Math.floor(cx-rx);x<=cx+rx;x++)for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++)if(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2<=1)this.o(x,y,z,c);return this}
 /* 顔：いちばん手前の粒を塗る */
 f(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let z=24;z>-24;z--)if(this.m.has(this.k(x+i,y+j,z))){this.o(x+i,y+j,z,c);break}return this}
 fs(x,y,w,h,c){return this.f(x,y,w,h,c).f(-(x+w-1),y,w,h,c)}}
const hash=(x,y,z)=>((x*73856093^y*19349663^z*83492791)>>>0)%97/97,mura=(...c)=>(x,y,z)=>c[hash(x,y,z)*c.length|0];
const ashi=(c,w=3,h=3,x=2,zf=2,zb=-7,d=3)=>({legFL:t=>t.b(-(x+w-1),0,zf,w,h,d,c),legFR:t=>t.b(x,0,zf,w,h,d,c),legBL:t=>t.b(-(x+w-1),0,zb,w,h,d,c),legBR:t=>t.b(x,0,zb,w,h,d,c)});
export const SHU={
 tanuki:{s:.88,nk:{kind:'yotsu',hy:8,L:3},kata:{
  body:t=>t.e(0,5.4,-1,4.8,3.9,7.6,(x,y)=>y<4?'dccaa8':'ab8c68'),
  head:t=>t.e(0,12.5,6.4,6.7,5.7,5.3,(x,y)=>y<10?'e8dac0':'b89a76').s(3,17,5,3,3,2,'4a382d').s(4,17,6,1,2,1,'c9a58a').e(0,10,11,2.3,1.7,1.5,'f0e5cf').f(0,11,1,1,ME).fs(2,11,3,3,'6a5040').fs(3,11,2,1,'6a5040').fs(3,12,1,2,'11171a').fs(2,15,3,1,'e8dac0'),
  tail:t=>t.e(0,7.6,-12,2.8,2.8,4.6,(x,y,z)=>z<-13?'4a382d':z>-11?'b89a76':'ab8c68'),...ashi('4a382d')}},
 mogura:{s:.70,nk:{kind:'yotsu',hy:4,L:2,pv:{head:[0,7,3]}},kata:{
  body:t=>t.e(0,5,-2,5.4,4.6,6.6,(x,y,z)=>y<3?'b3a8b4':'83778e'),
  head:t=>t.e(0,8.4,4,5.2,4.8,4.6,(x,y)=>y<7?'b3a3b2':'8f829a').e(0,6.4,9,2.6,2.1,2.4,'cdb9c4').b(-1,6,10,3,2,3,'f0a093').b(-1,7,12,3,2,2,'f7b9a8').fs(2,9,2,3,'cdbfcb').fs(2,9,1,2,'11171a').fs(3,7,2,1,HO),
  legFL:t=>t.b(-8,1,3,3,4,2,'f2b3a4').b(-9,2,3,1,2,2,'f2b3a4').b(-9,4,4,1,2,1,'fbe6da').b(-7,5,4,1,2,1,'fbe6da').b(-5,4,4,1,2,1,'fbe6da').b(-7,0,1,3,2,3,'e39f95'),
  legFR:t=>t.b(6,1,3,3,4,2,'f2b3a4').b(9,2,3,1,2,2,'f2b3a4').b(9,4,4,1,2,1,'fbe6da').b(7,5,4,1,2,1,'fbe6da').b(5,4,4,1,2,1,'fbe6da').b(5,0,1,3,2,3,'e39f95'),
  legBL:t=>t.b(-5,0,-7,3,2,3,'ecb0a0'),legBR:t=>t.b(3,0,-7,3,2,3,'ecb0a0'),tail:t=>t.b(0,4,-11,1,1,4,'ecb0a0')}},
 fukurou:{s:.78,nk:{kind:'tori',hy:10,pv:{head:[0,10,0],wingL:[-5,10,-1],wingR:[5,10,-1]}},kata:{
  body:t=>t.e(0,6,-1,5.6,6,4.9,(x,y,z)=>z>0?((x+y*2)%4===0?'a98660':'eadcc2'):'8b6c4e'),
  head:t=>{t.e(0,14.4,0,6.8,5.2,5.4,'9a7a59').s(4,18,-1,2,3,2,'7a5d43');for(let x=-5;x<=5;x++)for(let y=10;y<=18;y++)if(((Math.abs(x)-2.4)/2.9)**2+((y-14)/3.7)**2<=1)t.f(x,y,1,1,'f1e6d0');return t.fs(2,13,2,3,ME).fs(3,15,1,1,'f6f0ea').b(0,12,5,1,2,1,'dd9f45').fs(4,12,1,1,HO)},
  wingL:t=>t.b(-6,3,-4,1,8,7,(x,y,z)=>y<5?'6f543c':'7e6148'),wingR:t=>t.b(6,3,-4,1,8,7,(x,y,z)=>y<5?'6f543c':'7e6148'),
  legL:t=>t.b(-3,0,0,2,1,4,'dd9f45'),legR:t=>t.b(2,0,0,2,1,4,'dd9f45')}},
 risu:{s:.70,nk:{kind:'yotsu',hy:7,L:2},kata:{
  body:t=>t.e(0,5.2,-1,4,3.8,5.8,(x,y,z)=>y<4||z>2?'f6ead4':'c9783f'),
  head:t=>t.e(0,11.4,4.4,5.4,4.7,4.6,(x,y)=>y<10||(y<12&&Math.abs(x)>3)?'f6ead4':'d2824a').s(3,15,3,2,4,2,'b06234').s(3,15,4,1,3,1,'f3c9ab').s(3,19,3,1,1,1,'8a4a29').f(0,9,1,1,ME).fs(2,10,1,2,ME).fs(4,9,1,1,HO).b(-1,4,7,3,3,3,'8a5a34').b(-2,7,7,5,1,3,'5f3c22'),
  tail:t=>t.e(0,8,-9,3.4,6,3.4,(x,y)=>Math.abs(x)>1?'f0c795':'c9783f').e(0,16,-10.5,4.2,5.4,4.2,(x,y)=>Math.abs(x)>2?'f0c795':'d2824a').e(0,20.4,-13,3.6,3,3.4,(x,y)=>Math.abs(x)>1?'f0c795':'d2824a').e(0,18.6,-16,2.4,2.4,2.2,'f0c795'),...ashi('b06234',3,2)}},
 kame:{s:.72,nk:{kind:'yotsu',hy:4,L:2,pv:{head:[0,5,6]}},kata:{
  body:t=>{t.e(0,4,-2,7.2,8.4,7.6,(x,y,z)=>y<3?0:(((x+30)%5===0||(z+31)%5===0)?'5f4a2c':mura('a07c48','96733f','aa8752')(x,y,z)));return t.e(0,3.2,-2,8.4,1.7,8.8,(x,y,z)=>y<2?'d9c492':'c8a765').b(-2,3,5,5,3,4,'9db56a')},
  head:t=>t.e(0,7.4,10.5,3.4,3.3,3.4,(x,y)=>y<6?'c3d090':'9db56a').fs(2,7,1,2,ME).fs(3,6,1,1,HO).f(0,5,1,1,'6d8546'),
  legFL:t=>t.b(-9,0,3,4,2,4,'9db56a').b(-9,0,7,1,1,1,'e4e2b8').b(-7,0,7,1,1,1,'e4e2b8'),legFR:t=>t.b(6,0,3,4,2,4,'9db56a').b(9,0,7,1,1,1,'e4e2b8').b(7,0,7,1,1,1,'e4e2b8'),legBL:t=>t.b(-8,0,-9,4,2,4,'9db56a'),legBR:t=>t.b(5,0,-9,4,2,4,'9db56a'),tail:t=>t.b(0,2,-12,1,1,3,'9db56a')}},
 katatsumuri:{s:.72,nk:{kind:'tori',hy:4,pv:{head:[0,3,5]}},kata:{
  body:t=>{t.b(-2,0,-9,5,2,15,'dcc6a3').b(-1,0,-11,3,1,2,'dcc6a3').b(-2,2,3,5,1,3,'dcc6a3');for(let x=-3;x<=3;x++)for(let y=1;y<=14;y++)for(let z=-9;z<=5;z++){const r=Math.hypot(y-7.6,z+2.2),a=Math.atan2(y-7.6,z+2.2)/6.2832+.5;if(r<=6.5-Math.max(0,Math.abs(x)-1)*.9)t.o(x,y,z,((r/3.1-a)%1+1)%1<.4?'a86a3a':'e6bd86')}return t},
  head:t=>t.e(0,4.6,7,3.3,3.5,3,'e7d3b2').s(1,8,7,1,4,1,'dcc6a3').s(1,12,7,1,2,2,ME).fs(1,5,1,2,ME).fs(2,3,1,1,HO)}},
 tonbo:{s:.78,nk:{kind:'tori',hy:7,fly:1,hane:[-8,16,46],pv:{head:[0,7,2],wingL:[-1.5,9,0],wingR:[2.5,9,0]}},kata:{
  body:t=>t.e(0,6.6,-.5,2.9,3,3.6,'4a86a4').b(-1,6,-17,3,2,14,(x,y,z)=>(z+20)%4===0?'27424f':'62a5c0'),
  head:t=>t.e(0,7.4,4.4,3.4,3.2,2.4,'e4c56a').s(2,6,3,3,4,4,'2f8f78').s(3,8,6,1,1,1,'d6f0e4').fs(1,5,1,1,HO),
  wingR:t=>t.b(3,9,1,14,1,3,(x,y,z)=>x>14?'8f6f4c':x%4===0?'b9cbd0':'edf3f2').b(3,9,-4,12,1,4,(x,y,z)=>x%4===0?'b9cbd0':'e3ecec'),wingL:t=>t.b(-16,9,1,14,1,3,(x,y,z)=>x<-14?'8f6f4c':x%4===0?'b9cbd0':'edf3f2').b(-14,9,-4,12,1,4,(x,y,z)=>x%4===0?'b9cbd0':'e3ecec')}},
 chou:{s:.74,nk:{kind:'tori',hy:6,fly:1,hane:[-36,30,9],pv:{head:[0,6,4],wingL:[-1,7,0],wingR:[2,7,0]}},kata:{
  body:t=>t.b(-1,4,-6,3,3,10,(x,y,z)=>z%3===0?'e9c85f':'3b3436'),
  head:t=>t.e(0,7,5.4,3.3,3.2,2.8,'3b3436').fs(1,7,2,2,'f6ecd2').fs(1,7,1,2,ME).s(1,10,6,1,3,1,'3b3436').s(2,13,6,1,1,1,'e9c85f').fs(2,5,1,1,HO),
  ...(()=>{const h=q=>t=>{for(let x=2;x<=15;x++)for(let z=-11;z<=9;z++){const a=((x-8)/7.4)**2+((z-3.4-(x-8)*.28)/5)**2,b=((x-6.4)/5.4)**2+((z+5.4)/5)**2,i=Math.min(a,b);if(i<=1)t.o(x*q,7,z,b<1&&i>.42&&z<-6?(x%3===0?'5e93c4':'2f2b2e'):i>.68?'2f2b2e':(z*3+x)%7===0?'2f2b2e':'f3d771')}return b1(t,q)},b1=(t,q)=>t.o(5*q,7,-7,'e0703f')||t;return{wingR:h(1),wingL:h(-1)}})()}},
 /* 現象の子：体つきは人の子と同じ。かぶりものが、その子の受けもつもの */
 ame:{s:.86,moto:'konomi',iro:{kami:y=>y>10?null:'4a3a2e',fuku:'e7b737',eri:'d29f28',ashi:y=>y<3?'4d8791':'5f5a52'},kata:{
  head:t=>t.b(-6,12,-5,13,11,9,(x,y,z)=>(Math.abs(x)===6)+(y===22)+(z===-5)>1?0:'edc046').b(-5,23,-4,11,1,7,'edc046').b(-5,21,4,11,2,2,'edc046').b(-6,12,4,1,9,1,'edc046').b(6,12,4,1,9,1,'edc046').b(-4,20,5,9,1,2,'d9a52c').b(0,24,-1,1,2,1,'d9a52c')}},
 kaze:{s:.94,moto:'tsugi',iro:{kami:()=>'dfe5df',fuku:'9cbdb9',eri:'fbf7ec',ashi:()=>'6f7f82'},kata:{
  head:t=>t.b(-4,21,-7,9,2,4,'dfe5df').b(-3,19,-9,7,2,4,'d2dbd6').b(-1,21,-10,4,1,3,'eef2ec'),
  body:t=>t.b(-4,10,-3,9,2,7,'fbf7ec').b(2,9,-7,3,3,4,'fbf7ec').b(3,10,-11,3,3,4,'f1e9d6').b(4,9,-15,3,3,4,'fbf7ec').b(5,10,-18,3,2,3,'e98f63')}},
 koke:{s:1,moto:'tane',iro:{kami:0,fuku:'8d7a56',eri:'6f8f43',ashi:()=>'5b4c38'},kata:{
  head:t=>{t.e(0,12,-.4,7.6,7,6.8,(x,y,z)=>y<11||(z>3&&y<14)?0:mura('7ea048','6b8f3e','90b257','75983f')(x,y,z)).s(6,9,-2,1,3,4,'6b8f3e');for(const[x,z,h]of[[-3,0,3],[0,-2,4],[3,1,3],[1,3,2],[-4,-3,2]])t.b(x,18,z,1,h,1,'a9743f').o(x,18+h,z,'d9a058');return t}}},
 ishi:{s:.88,moto:'konomi',iro:{kami:y=>y>9?null:'7f837d',fuku:'a9aaa2',eri:'84877f',ashi:()=>'6b6d68'},kata:{
  head:t=>t.b(-6,17,-5,13,6,11,(x,y,z)=>(Math.abs(x)===6)+(y===22)+(z===-5||z===5)>1?0:(x>2&&y>20&&z>0)?'c2bd83':mura('979a94','8b8f89','a3a69f')(x,y,z)).b(-4,23,-4,8,2,7,mura('979a94','a3a69f')).b(-6,12,-5,13,5,6,(x,y,z)=>Math.abs(x)===6&&z===-5?0:mura('8b8f89','979a94')(x,y,z)),
  body:t=>t.b(-4,4,-3,9,3,7,mura('979a94','a3a69f','8b8f89'))}}};
