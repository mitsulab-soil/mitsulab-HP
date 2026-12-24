// 百の橋 ── 形と太陽の計算（頁と keisan.mjs の両方が使う）。x＝東、y＝上（水面が 0）、z＝北。単位は m
export const L=88,RIV=32;
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SP=[];const add=(k,n,f)=>{for(let i=0;i<n;i++)SP.push(Object.assign({k,H:7.4,cam:.7,w:9,para:'hashira'},f(i)))};
const pick=(a,i)=>a[i%a.length];
add('keta',22,i=>({np:pick([3,1,2,5,4,2,3],i),w:i==9?14:pick([21.5,7,9.5,14,5,16,11,18],i),ng:i==9?9:pick([2,4,3,5,2,4],i),d:pick([1.5,1.9,1.1,1.3],i),b:pick([1.6,1.2,2,1],i),H:pick([7.2,6.6,8,7.6,6],i),cam:pick([.5,.9,.3,1.2],i),para:pick(['kabe','hashira','kou','hikui','kabe','sen'],i)}));
add('ishi',13,i=>({na:pick([3,5,4,7,2,6],i),w:pick([6,8,5,9.5,7],i),b:pick([2.4,1.8,2.8,2],i),H:pick([7.4,6.4,8.4,5.8],i),cam:pick([1.4,.5,2,.9],i),para:pick(['kabe','kabe','hikui','hashira'],i)}));
add('ue',11,i=>({c:pick([4,5.5,3,6.5],i),w:pick([8,11,6,14],i),H:pick([9,8.2,9.6],i),cam:pick([.4,.8],i),para:pick(['kou','hashira','sen','kabe'],i)}));
add('shita',12,i=>({f:pick([13,10,16,11.5],i),net:i%3==0,c:pick([4,5.5,3],i),w:pick([9,12,6.5,15],i),H:pick([6.8,7.6,6.2],i),cam:.6,para:pick(['kou','sen','hashira','kabe'],i)}));
add('torasu',14,i=>({h:pick([7,5.6,8.2,6.2],i),p:pick([5.5,8,4,6.5],i),pt:pick(['koshi','warren','pratt','warren'],i),np:pick([1,2,0],i),w:pick([7.5,9.5,7,11],i),H:pick([6.6,7.2,6],i),cam:.2,b:1.6,para:pick(['kou','hashira','sen'],i)}));
add('toru2',5,i=>({h:pick([3.6,4.4,3],i),p:pick([4,5.5],i),np:pick([1,2],i),w:pick([8,10,6],i),H:9.6,cam:.2,b:1.5,para:pick(['hashira','sen','kabe'],i)}));
add('shacho',9,i=>({ty:pick([1,2,1],i),pz:pick([35,20,-35],i),ph:pick([27,17,22,31],i),nc:pick([9,7,11],i),men:pick([2,1],i),w:pick([13,9,17,7],i),H:pick([7.4,8.6,8],i),cam:.8,b:1.8,para:pick(['hashira','sen','kabe'],i)}));
add('tsuri',5,i=>({ph:pick([14,11,17],i),tz:pick([36,34],i),c:pick([4,2.75,5.5],i),w:pick([5,8,3.6],i),H:pick([8.8,7.8,9.4],i),cam:pick([1.6,.8],i),b:1.4,para:pick(['sen','kou','hashira'],i)}));
add('ki',4,i=>({c:pick([5.5,4.4,6.5],i),w:pick([4.5,6,3.6],i),H:pick([5.4,6,5],i),cam:pick([2.2,.6,3],i),para:pick(['hashira','kou'],i)}));
add('yane',2,i=>({np:pick([2,3],i),w:pick([5.4,4.4],i),H:pick([6.6,6],i),cam:pick([.5,1.2],i),b:1.7,para:pick(['hashira','kou'],i)}));
add('kyoku',3,i=>({np:pick([4,3,5],i),cur:pick([-13,11,-8],i),w:pick([4.2,5,3.8],i),ng:1,d:.8,b:.7,H:pick([6.8,7.4,6],i),cam:pick([.6,1.4],i),para:'sen',maru:1}));
export const N=SP.length;
export const SHU={keta:['桁橋','Girder'],ishi:['石のアーチ橋','Stone arch'],ue:['上路のアーチ橋','Deck arch'],shita:['下路のアーチ橋','Through arch'],torasu:['トラス橋','Truss'],toru2:['上路のトラス橋','Deck truss'],shacho:['斜張橋','Cable-stayed'],tsuri:['吊橋','Suspension'],ki:['木の橋','Timber'],yane:['屋根のある橋','Covered'],kyoku:['曲がる橋','Curved']};
export const sp=n=>SP[n];
// 高欄はどの案も高さ 1.1 m で、足がかりのない縦の桟か壁。桟の [間隔, 太さ]
export const PA={4:[.15,.02],5:[.12,.012],6:[.16,.045]};
// 箱＝[x0,y0,z0, x1,y1,z1, 横,縦, 材, 役]　材 0 鋼 1 線 2 石・コンクリート 3 木 4〜6 縦の桟の面（PA）　役 1 橋脚 2 高欄 3 桁 4 屋根
export function tsukuru(n){
 const s=SP[n],r=rnd(n*7919+13),bo=[],se=[],wt=[];let om=.12;const {H,w,cam}=s,cur=s.cur||0,t=s.k=='ki'||s.k=='yane'?.3:s.k=='ishi'?.6:.34;
 const Y=z=>H+cam*(1-(2*z/L)**2),X=z=>cur*(1-(2*z/L)**2);
 const box=(a,b,tw,th,m=0,f=0)=>bo.push([a[0],a[1],a[2],b[0],b[1],b[2],tw,th,m,f]);
 const line=(a,b)=>{se.push(a[0],a[1],a[2],b[0],b[1],b[2]);wt.push(om)};
 const dm=s.k=='ki'||s.k=='yane'?3:s.k=='ishi'?2:s.k=='keta'||s.k=='kyoku'||s.k=='shacho'?2:0;
 // 床
 const M=44,dz=L/M;for(let i=0;i<M;i++){const a=-L/2+i*dz,b=a+dz;box([X(a),Y(a)-t/2,a-.02],[X(b),Y(b)-t/2,b+.02],w,t,dm);
  for(const e of[-1,1]){line([X(a)+e*w/2,Y(a),a],[X(b)+e*w/2,Y(b),b]);line([X(a)+e*w/2,Y(a)-t,a],[X(b)+e*w/2,Y(b)-t,b])}}
 // 高欄
 for(const e of[-1,1]){const x=z=>X(z)+e*(w/2-.15),mk=dm==3?3:s.para=='kabe'||s.para=='hikui'?2:0;
  const oku=(st,f)=>{for(let z=-L/2;z<L/2-1e-6;z+=st)f(z,Math.min(L/2,z+st))},yoko=(y,h,ww=.08,m=mk,st=4)=>oku(st,(a,b)=>{box([x(a),Y(a)+y,a],[x(b),Y(b)+y,b],ww,h,m,2);line([x(a),Y(a)+y,a],[x(b),Y(b)+y,b])});
  const san=(st,a,m)=>{let c=0;for(let z=-L/2;z<=L/2+1e-6;z+=st){box([x(z),Y(z),z],[x(z),Y(z)+1.1,z],a,a,mk,2);if(c++%(st<3?2:1)==0)line([x(z),Y(z),z],[x(z),Y(z)+1.1,z])}oku(4,(a,b)=>box([x(a),Y(a)+.55,a],[x(b),Y(b)+.55,b],PA[m][1],.95,m,2))};
  if(s.para=='kabe'||s.para=='hikui')yoko(.55,1.1,s.para=='kabe'?.24:.18,mk,2);
  if(s.para=='hashira'){san(2,.13,dm==3?6:4);yoko(1.06,.1,.12);yoko(.06,.05,.05)}
  if(s.para=='kou'){san(4,.07,dm==3?6:4);yoko(1.06,.08,.09);yoko(.06,.05,.05)}
  if(s.para=='sen'){san(4,.06,5);yoko(1.075,.05,.06);yoko(.05,.035,.035)}}
 om=1;
 const ashi=(z,b,top,maru,hw)=>{const x=X(z);if(maru||w<4.6){box([x,-2.5,z],[x,top,z],b,b,dm==3?3:2,1);line([x,0,z],[x,top,z])}else{const a=hw?hw*1.5:w*.6;if(hw){for(const e of[-1,1])box([x+e*hw,top-.34,z],[x+e*hw,top,z],.8,.8,0,0);top-=.34}box([x,-2.5,z],[x,top,z],a,b,2,1);box([x,top-1,z],[x,top,z],hw?hw*2+1.3:w*.86,b*1.35,2,0);for(const e of[-1,1])line([x+e*a/2,0,z],[x+e*a/2,top,z])}};
 const naka=k=>{const o=[];for(let i=1;i<=k;i++)o.push(-L/2+L*i/(k+1));return o};
 const dai=()=>{for(const e of[-1,1]){const x=X(e*L/2),y=Y(L/2)-t;box([x,-1,e*L/2],[x,y,e*L/2],w+1.2,2.8,2,0);/* 翼壁：盛り土の斜面を受ける */for(const g of[-1,1])box([x+g*(w/2+.4),y-1.9,e*(L/2-.9)],[x+g*(w/2+8.4),1.5,e*(L/2+1.6)],.5,3.6,2,0)}};dai();
 if(s.k=='keta'||s.k=='kyoku'){for(let g=0;g<s.ng;g++){const o=s.ng==1?0:(g/(s.ng-1)-.5)*(w*.8),gw=s.ng==1?w*.42:s.ng==2?w*.2:.42;for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4;box([X(a)+o,Y(a)-t-s.d/2,a],[X(b)+o,Y(b)-t-s.d/2,b],gw,s.d,dm,3);if(g==0||g==s.ng-1)line([X(a)+o,Y(a)-t-s.d,a],[X(b)+o,Y(b)-t-s.d,b])}}for(const z of naka(s.np))ashi(z,s.b,Y(z)-t-s.d,s.maru)}
 if(s.k=='ishi'){const T=78,sp1=T/s.na,b=s.b,yb=1.2,iri=z=>{const u=((z+T/2)%sp1)/sp1;const c=sp1-b,q=(u-.5)*sp1;if(Math.abs(q)>=c/2)return-2.5;const rise=Math.min(c/2,Y(z)-t-.7-yb);return yb+rise*Math.sqrt(Math.max(0,1-(q/(c/2))**2))};
  for(let z=-L/2;z<L/2;z+=.5){const zz=z+.25,y0=Math.abs(zz)<T/2?iri(zz):.5;box([0,y0,zz],[0,Y(zz)-t+.02,zz],w*.97,.52,2,y0<0?1:0)}
  for(let z=-T/2;z<T/2;z+=1){const a=iri(z+1e-3),b2=iri(Math.min(T/2-1e-3,z+1));for(const e of[-1,1])line([e*w*.48,Math.max(0,a),z],[e*w*.48,Math.max(0,b2),z+1])}}
 if(s.k=='ue'){const Z=39,yc=Y(0)-t-.55,y=z=>.9+(yc-.9)*(1-(z/Z)**2);for(const e of[-1,1]){const x=e*w*.33;for(let i=0;i<26;i++){const a=-Z+i*3,b=a+3;box([x,y(a),a],[x,y(b),b],.75,.95,0);line([x,y(a),a],[x,y(b),b])}for(let z=-Z+s.c;z<Z;z+=s.c)if(Y(z)-t-y(z)>.9){box([x,y(z),z],[x,Y(z)-t,z],.42,.42,0);line([x,y(z),z],[x,Y(z)-t,z])}}
  for(let z=-36;z<=36;z+=6)box([-w*.33,y(z),z],[w*.33,y(z),z],.3,.3,0)}
 if(s.k=='shita'){const Z=43,y=z=>Y(Z)-.2+s.f*(1-(z/Z)**2);for(const e of[-1,1]){const x=e*(w/2+.45);for(let i=0;i<43;i++){const a=-Z+i*2,b=a+2;box([x,y(a),a],[x,y(b),b],.7,.8,0);line([x,y(a),a],[x,y(b),b])}
   for(let z=-Z+s.c;z<Z-1;z+=s.c){if(s.net){for(const g of[-1,1]){const zz=z+g*7;if(Math.abs(zz)<Z-1){box([x,Y(z)-.1,z],[x,y(zz),zz],.085,.085,1);line([x,Y(z)-.1,z],[x,y(zz),zz])}}}else{box([x,Y(z)-.1,z],[x,y(z),z],.1,.1,1);line([x,Y(z)-.1,z],[x,y(z),z])}}}
  for(let z=-30;z<=30;z+=7.5)if(y(z)-Y(z)>5.6){box([-w/2-.45,y(z),z],[w/2+.45,y(z),z],.35,.35,0);line([-w/2-.45,y(z),z],[w/2+.45,y(z),z])}}
 if(s.k=='torasu'||s.k=='toru2'){const up=s.k=='torasu',k=Math.round(L/s.p),p=L/k,x0=up?w/2+.3:w*.4,yb=z=>up?Y(z)-t/2:Y(z)-t-s.h,yt=z=>up?Y(z)+s.h:Y(z)-t-.1;
  for(const e of[-1,1]){const x=e*x0,bo2=(a,b,q=.3)=>{box(a,b,q,q,0);line(a,b)};for(let i=0;i<k;i++){const a=-L/2+i*p,b=a+p;bo2([x,yb(a),a],[x,yb(b),b],.52);if(up?(i>0&&i<k-1):1)bo2([x,yt(a),a],[x,yt(b),b],.52);
    if(up&&i==0)bo2([x,yb(a),a],[x,yt(b),b],.52);else if(up&&i==k-1)bo2([x,yt(a),a],[x,yb(b),b],.52);
    else if(s.pt=='koshi'){const m=a+p/2;bo2([x,yb(a),a],[x,yt(b),b],.24);bo2([x,yt(a),a],[x,yb(b),b],.24);bo2([x,yb(m),m],[x,yt(b),b],.2);bo2([x,yt(m),m],[x,yb(b),b],.2);bo2([x,yb(m),m],[x,yt(a),a],.2);bo2([x,yt(m),m],[x,yb(a),a],.2)}
    else if(s.pt=='pratt'){(a+p/2<0)?bo2([x,yt(a),a],[x,yb(b),b],.32):bo2([x,yb(a),a],[x,yt(b),b],.32)}
    else{const m=a+p/2;bo2([x,yb(a),a],[x,yt(m),m],.36);bo2([x,yt(m),m],[x,yb(b),b],.36)}
    if(i>0&&(up||i<k))bo2([x,yb(a),a],[x,yt(a),a],s.pt=='koshi'?.24:.32)}}
  for(let i=1;i<k;i++){const z=-L/2+i*p;box([-x0,yt(z),z],[x0,yt(z),z],.26,.3,0);line([-x0,yt(z),z],[x0,yt(z),z]);if(!up)box([-x0,yb(z),z],[x0,yb(z),z],.24,.24,0)}
  for(const z of naka(s.np))ashi(z,s.b,yb(z)-.24,0,x0)}
 if(s.k=='shacho'){const py=s.ty==2?[-s.pz,s.pz]:[s.pz],xs=s.men==2?[-w/2-.35,w/2+.35]:[0];for(const z0 of py){const top=Y(z0)+s.ph;for(const x of xs){box([x,-2.5,z0],[x,top,z0],s.men==2?1.1:1.5,s.b,2,Math.abs(z0)<RIV?1:0);line([x,0,z0],[x,top,z0]);
    const saki=g=>s.ty==2?(g*z0>0?(L/2-Math.abs(z0)-1):Math.abs(z0)-1):(g*z0>0?(L/2-Math.abs(z0)-1):(L/2+Math.abs(z0)-3));
    for(const g of[-1,1]){const len=saki(g);for(let c=1;c<=s.nc;c++){const z=z0+g*len*c/s.nc,yy=top-.6-(s.nc-c)*.75;box([x,Y(z)-.1,z],[x,yy,z0],.12,.12,1);line([x,Y(z)-.1,z],[x,yy,z0])}}}
   if(s.men==2)box([-w/2-.35,top-1.2,z0],[w/2+.35,top-1.2,z0],s.b*.7,.8,2)}
  for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4;box([0,Y(a)-t-.5,a],[0,Y(b)-t-.5,b],w*.55,1,2,0)}}
 if(s.k=='tsuri'){const Z=s.tz;for(const e of[-1,1]){const x=e*(w/2+.3),top=z=>Y(Z)+s.ph,y=z=>Y(0)+1.5+(Y(Z)+s.ph-Y(0)-1.5)*(z/Z)**2;for(const g of[-1,1]){box([x,-2.5,g*Z],[x,top()+.5,g*Z],.8,s.b,0,Math.abs(Z)<RIV?1:0);line([x,0,g*Z],[x,top()+.5,g*Z]);box([x,top(),g*Z],[x,Y(Z)-1.5,g*(L/2+9)],.2,.2,1);line([x,top(),g*Z],[x,Y(Z)-1.5,g*(L/2+9)])}
   for(let z=-Z;z<Z-.01;z+=2){const b=Math.min(Z,z+2);box([x,y(z),z],[x,y(b),b],.2,.2,1);line([x,y(z),z],[x,y(b),b])}for(let z=-Z+s.c;z<Z-.5;z+=s.c){box([x,Y(z)-.1,z],[x,y(z),z],.06,.06,1);line([x,Y(z)-.1,z],[x,y(z),z])}}
  for(const g of[-1,1]){box([-w/2-.3,top2(),g*Z],[w/2+.3,top2(),g*Z],.7,.6,0);line([-w/2-.3,top2(),g*Z],[w/2+.3,top2(),g*Z])}function top2(){return Y(Z)+s.ph-.6}
  for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4;box([0,Y(a)-t-.3,a],[0,Y(b)-t-.3,b],w*.8,.5,0,0)}}
 if(s.k=='ki'){for(let z=-L/2+s.c;z<L/2-1;z+=s.c){const hi=[-.38,0,.38];for(const q of hi){const x=q*w;box([x*1.12,-2.5,z],[x,Y(z)-t,z],.34,.34,3,1);line([x*1.12,0,z],[x,Y(z)-t,z])}box([-w*.52,Y(z)-t-.2,z],[w*.52,Y(z)-t-.2,z],.32,.34,3);box([-w*.42,1.2,z+.2],[w*.4,Y(z)-t-.8,z+.2],.1,.2,3);line([-w*.42,1.2,z+.2],[w*.4,Y(z)-t-.8,z+.2])}
  for(const o of[-.38,0,.38])for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4;box([o*w,Y(a)-t-.17,a],[o*w,Y(b)-t-.17,b],.3,.34,3,3)}}
 if(s.k=='yane'){for(const z of naka(s.np))ashi(z,s.b,Y(z)-t-.7);for(const o of[-.36,.36])for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4;box([o*w,Y(a)-t-.35,a],[o*w,Y(b)-t-.35,b],.34,.7,3,3)}
  const h=2.9;for(const e of[-1,1]){const x=e*(w/2-.15);for(let z=-L/2+1;z<=L/2;z+=3){box([x,Y(z),z],[x,Y(z)+h,z],.2,.2,3);line([x,Y(z),z],[x,Y(z)+h,z])}
   for(let q=0;q<7;q++)for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4,x2=e*((q+.5)/7)*(w/2+.95),yy=Y(a)+h+(1-(q+.5)/7)*1.7,y3=Y(b)+h+(1-(q+.5)/7)*1.7;box([x2,yy,a],[x2,y3,b],(w/2+.95)/7+.08,.16,3,4);if(q==6)line([x2,yy,a],[x2,y3,b])}}
  for(let i=0;i<22;i++){const a=-L/2+i*4,b=a+4;line([0,Y(a)+h+1.75,a],[0,Y(b)+h+1.75,b])}}
 return{bo,se,wt,Y,X,s,t};
}
// 太陽の方角と高さ（北緯 35.9 度・東経 139.6 度・7 月 25 日・日本時間 h 時）
export function taiyo(h,doy=206,la=35.9,lo=139.6){const R=Math.PI/180,g=2*Math.PI*(doy-1+(h-12)/24)/365,
 eo=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
 de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),
 ha=((h*60+eo+4*lo-60*9)/4-180)*R,sl=Math.sin(la*R)*Math.sin(de)+Math.cos(la*R)*Math.cos(de)*Math.cos(ha),el=Math.asin(sl),
 az=Math.atan2(-Math.sin(ha)*Math.cos(de),Math.sin(de)*Math.cos(la*R)-Math.cos(de)*Math.sin(la*R)*Math.cos(ha));
 return{el,az:(az+2*Math.PI)%(2*Math.PI),v:[Math.sin(az)*Math.cos(el),sl,Math.cos(az)*Math.cos(el)]}}
