/* © mitsulab. 人の形でないこびっと（2026-12-27）。su＝すわる・ねむる時の［足の角度, 体の沈み］（書かない子は今までどおり）。人の子の半分の大きさの粒で作る。
   骨（部位の名前・付け根）・背たけ・動きは、これまでと同じ。形は式だけで持ち、その子の出番が来たときに一度だけ組み立てる。
   座標：x=0 がまん中（o だけずらして置く）・y=0 が足の裏・z は前が＋。単位は人の子の粒ひとつ。粒の一辺は 1/2 */
const NX=84,NY=70,NZ=96,OX=42,OY=6,OZ=48,SX=1,SY=NX,SZ=NX*NY,ME='1e2a30',HO='f09c84';
const {abs,hypot,sin,cos,atan2,min,max,floor,PI}=Math,A=new Uint8Array(NX*NY*NZ),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const hs=(x,y,z)=>(((floor(x*2)+99)*73856093^(floor(y*2)+99)*19349663^(floor(z*2)+99)*83492791)>>>0)%97/97;
const MZ=new Map,mz=(a,b,t)=>{t=cl(Math.round(t*6),0,6);if(!t)return a;if(t===6)return b;const k=a+b+t;let v=MZ.get(k);if(!v){v='';for(let i=0;i<6;i+=2)v+=Math.round(parseInt(a.substr(i,2),16)*(1-t/6)+parseInt(b.substr(i,2),16)*t/6).toString(16).padStart(2,'0');MZ.set(k,v)}return v};
/* 毛：縦に流れる、わずかな濃淡 */
const KE=new Map,ke=(c,x,y,z,s=1)=>{const h=hs(x,y*.5,z*.7);if(h>.24&&h<.8)return c;const k=c+(h<.5?'d':'l')+s;let v=KE.get(k);if(!v){const o=h<.5?'2a1a10':'fff6e4',t=(h<.5?.06:.1)*s;v='';for(let i=0;i<6;i+=2)v+=Math.round(parseInt(c.substr(i,2),16)*(1-t)+parseInt(o.substr(i,2),16)*t).toString(16).padStart(2,'0');KE.set(k,v)}return v};
/* 色のさかいめ：粒ごとに入りまじる */
const sk=(v,x,y,z,w=1)=>v+(hs(z,x,y)-.5)*w<0;
class Suna{constructor(){this.pal=[''];this.no=new Map;this.hajime()}
 hajime(){this.lo=[1e9,1e9,1e9];this.hi=[-1,-1,-1];this.mi=this.fl=0}
 c(h){let n=this.no.get(h);if(!n){n=this.pal.length;if(n>255)throw'iro';this.pal.push(h);this.no.set(h,n)}return n}
 o1(i,j,k,n){if(i<5||j<OY||k<5||i>NX-6||j>NY-6||k>NZ-6)return;A[i+j*SY+k*SZ]=n;const a=this.lo,b=this.hi;if(i<a[0])a[0]=i;if(j<a[1])a[1]=j;if(k<a[2])a[2]=k;if(i>b[0])b[0]=i;if(j>b[1])b[1]=j;if(k>b[2])b[2]=k}
 o(i,j,k,h){const n=h?this.c(h):0;if(this.fl)i=2*OX-1-i;this.o1(i,j,k,n);if(this.mi)this.o1(2*OX-1-i,j,k,n)}
 aru(i,j,k){return A[(this.fl?2*OX-1-i:i)+j*SY+k*SZ]}
 /* 箱のなかの粒を一つずつ見る。色・0（消す）・undefined（そのまま） */
 r(x0,x1,y0,y1,z0,z1,f,nuri){for(let k=floor(z0*2)+OZ;k<z1*2+OZ;k++)for(let j=max(OY,floor(y0*2)+OY);j<y1*2+OY;j++)for(let i=floor(x0*2)+OX;i<x1*2+OX;i++){if(nuri&&!this.aru(i,j,k))continue;const v=f((i-OX+.5)/2,(j-OY+.5)/2,(k-OZ+.5)/2);if(v!==undefined)this.o(i,j,k,v)}return this}
 nu(x0,x1,y0,y1,z0,z1,f){return this.r(x0,x1,y0,y1,z0,z1,f,1)}
 e(cx,cy,cz,rx,ry,rz,c,n=2){const f=typeof c==='function';return this.r(cx-rx,cx+rx,cy-ry,cy+ry,cz-rz,cz+rz,(x,y,z)=>{const a=abs(x-cx)/rx,b=abs(y-cy)/ry,d=abs(z-cz)/rz;if((n===2?a*a+b*b+d*d:a**n+b**n+d**n)<=1)return f?c(x,y,z):c})}
 /* 節：太さの変わる棒 */
 l(a,b,r,q,c){const f=typeof c==='function',R=max(r,q),d=[0,1,2].map(i=>b[i]-a[i]),L=d[0]**2+d[1]**2+d[2]**2||1;return this.r(...[0,1,2].flatMap(i=>[min(a[i],b[i])-R,max(a[i],b[i])+R]),(x,y,z)=>{const u=cl(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/L),s=r+(q-r)*u;if((x-a[0]-d[0]*u)**2+(y-a[1]-d[1]*u)**2+(z-a[2]-d[2]*u)**2<=s*s)return f?c(x,y,z,u):c})}
 ls(p,r,c){for(let i=1;i<p.length;i++)this.l(p[i-1],p[i],r[i-1]??r,r[i]??r,typeof c==='function'?(x,y,z,u)=>c(x,y,z,(i-1+u)/(p.length-1)):c);return this}
 b(x,y,z,w,h,d,c){return this.r(x,x+w,y,y+h,z,z+d,typeof c==='function'?c:()=>c)}
 /* 細い線：粒ひとつの太さ */
 s(p,c){for(let q=1;q<p.length;q++){const a=p[q-1],b=p[q],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*4)||1;for(let e=0;e<=n;e++){const[x,y,z]=[0,1,2].map(i=>a[i]+(b[i]-a[i])*e/n);this.o(floor(x*2)+OX,floor(y*2)+OY,floor(z*2)+OZ,typeof c==='function'?c(x,y,z,(q-1+e/n)/(p.length-1)):c)}}return this}
 /* 顔：いちばん手前の粒を塗る */
 f(x0,x1,y0,y1,f){for(let i=floor(x0*2)+OX;i<x1*2+OX;i++)for(let j=floor(y0*2)+OY;j<y1*2+OY;j++)for(let k=NZ-6;k>5;k--)if(this.aru(i,j,k)){const v=f((i-OX+.5)/2,(j-OY+.5)/2,(k-OZ+.5)/2);if(v)this.o(i,j,k,v);break}return this}
 ryo(f){this.mi=1;f(this);this.mi=0;return this}
 /* 目：まるい黒と、同じ向きの小さな光 */
 me(cx,cy,rx,ry,c=ME,hi=1,ka=0){for(const s of[1,-1]){this.f(s*cx-rx,s*cx+rx,cy-ry-.5,cy+ry+.5,(x,y)=>(abs(x-s*cx)/rx)**2.4+(abs(y-cy+(x*s-cx)*ka)/ry)**2.4<=1.02?c:0);if(hi){const a=s*cx-.26,b=cy+ry*.4;this.f(a,a+.01,b,b+.01,()=>'e4e9e4')}}return this}
 ho(cx,cy,rx,ry,c=HO){return this.ryo(t=>t.f(cx-rx,cx+rx,cy-ry,cy+ry,(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1?c:0))}}
/* 四つ足の足：ふくらむ足先と、指のさかいめ */
const ashi=(t,x,z,top,r,iro,saki,h=1.7)=>t.l([x,top,z-.1],[x,1.1,z],r+.15,r-.1,(a,b,c)=>sk(b-h,a,b,c,.9)?ke(saki,a,b,c):ke(iro,a,b,c)).e(x,.9,z+.45,r+.3,1.15,r+.75,(a,b,c)=>sk(b-h,a,b,c,.9)?ke(saki,a,b,c):ke(iro,a,b,c),2.6).nu(x-2,x+2,0,1,z+r*.55,z+4,(a,b,c)=>abs(a-x)>.5&&abs(a-x)<1?mz(saki,'5a4030',.34):undefined);
/* 三角の耳：外の色・内の色 */
const mimi=(t,x,y,z,w,h,d,out,uchi,kata=.35,ex=1.35)=>t.r(x-w-1,x+w+h*kata+1,y,y+h,z-d,z+d,(a,b,c)=>{const u=(b-y)/h,m=x+u*h*kata,q=w*(1-u**ex)+.12,e=abs(a-m)/q;if(e<=1&&abs(c-z)<=d*(1-u*.45)*(1-e*e*.35))return uchi&&c>z+d*(1-u*.45)*.18&&e<.62&&u<.76?0:typeof out==='function'?out(a,b,c,u):ke(out,a,b,c)}).r(x-w,x+w+h*kata,y,y+h*.8,z-d,z+d,(a,b,c)=>{const u=(b-y)/h,m=x+u*h*kata,q=w*(1-u**ex)+.12;if(uchi&&abs(a-m)/q<.62&&u<.76&&c>z-.3&&c<z+.2)return uchi});
/* 翅：付け根から先へ。u＝先への割合 v＝前(＋)後(−)。まわりと脈を濃く */
const hane=(t,a,b,y,w,f,th=.5)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz),R=max(...[0,.2,.4,.6,.8,1].map(u=>max(w(u,1),w(u,-1))));return t.r(min(a[0],b[0])-R,max(a[0],b[0])+R,y,y+th,min(a[1],b[1])-R,max(a[1],b[1])+R,(x,_,z)=>{const u=((x-a[0])*dx+(z-a[1])*dz)/L/L,q=((z-a[1])*dx-(x-a[0])*dz)/L;if(u<0||u>1)return;const m=w(u,q>0?1:-1);if(abs(q)<=m)return f(u,q/m,L*u,q,m)})};
export const IKI={};
/* ── 柴犬：巻き尾、まゆと頬と胸と腹と足先の白（裏白） */
{const AK='c98a4e',SH='f4e8d6',koi=(x,y,z,c=AK)=>ke(y>8.2&&abs(x)<2.6?'bd7c43':c,x,y,z);
IKI.inu={o:.5,p:{
 body:t=>{const c=(x,y,z)=>sk(y-4.1-max(0,z-2.2)*.95+max(0,abs(x)-2.6)*.8,x,y,z,1.3)?ke(SH,x,y,z):koi(x,y,z);t.e(0,5.9,2.3,4.3,4,4.7,c,2.4).e(0,6,-1.4,3.9,3.4,5.4,c,2.6).e(0,6,-4.8,4.1,3.6,3.5,c,2.4).ryo(t=>t.e(2.9,4.5,-5.2,1.75,2.7,2.4,c))},
 head:t=>{const c=(x,y,z)=>{const a=abs(x);return sk(y-10.3-cl((a-2.2)*.35,0,1.1)+cl((z-10)*-.12,0,.7),x,y,z,.8)&&z>4.2-(10-y)*.6?ke(SH,x,y,z):koi(x,y-6.6,z)};
  t.e(0,12,6.9,6.2,4.95,5,c,2.5).ryo(t=>t.e(3.9,10.1,7.4,2.6,2.7,3.5,c,2.2)).e(0,9.7,11.6,2.5,2,2.7,(x,y,z)=>ke(SH,x,y,z),2.3);
  t.nu(-1.6,1.6,10.8,13,9,14,(x,y,z)=>y>11.1&&abs(x)<1.5-(y-11)*.55?ke('d9a468',x,y,z):undefined);
  t.e(0,10.9,13.6,1.05,.75,.85,'3a2a22',2.6).f(-1.5,1.5,9,10,(x,y)=>{const a=abs(x);return(a<.5?y>9.5:a<1?y<9.5:y>9.5)?'8a6650':0});
  t.me(2.85,12.75,1.05,1.3).ryo(t=>t.f(2,4,14.6,15.6,(x,y)=>x>(y>15?2.5:2.1)&&x<(y>15?3.5:3.9)?SH:0));
  t.ryo(t=>mimi(t,4,15.1,5.8,1.95,4.9,1.35,AK,'e6b894',.12))},
 tail:t=>{const p=[];for(let i=0;i<=9;i++){const a=(-125-i*29)*PI/180;p.push([.1+i*.06,10.5+2.35*sin(a),-7.5+2.35*cos(a)])}t.ls(p,[1.15,1.35,1.5,1.55,1.55,1.5,1.45,1.3,1.1,.8],(x,y,z)=>{const r=hypot(y-10.5,z+7.5);return sk(2.75-r-.1,x,y,z,.7)||(z>-6.6&&y<11.4)?ke(SH,x,y,z):ke(AK,x,y,z)})},
 legF:t=>ashi(t,3,3.5,4,1.35,AK,SH,1.9),
 legB:t=>{t.l([3,4,-5.4],[3,2.2,-6.2],1.5,1.1,(x,y,z)=>ke(AK,x,y,z));ashi(t,3,-5.7,3,1.2,AK,SH,1.6)}}}}
/* ── ミツバチ：頭・胸・腹の三つ、四枚の翅、六本の脚。後ろ脚に花粉のだんご */
{const KI='e6a83a',KG='4a3426',KM='c98f3c',ke2=(x,y,z)=>{const h=hs(x,y,z);return h<.2?'b27c32':h>.78?'d9aa5a':KM};
IKI.hachi={o:.5,p:{
 body:t=>{t.e(0,5.6,.2,3.75,3.7,3.3,ke2,2.2).r(-4.4,4.4,1.6,10,-3.6,4,(x,y,z)=>{const d=(x/4.1)**2+((y-5.6)/4.05)**2+((z-.2)/3.6)**2;return d<=1&&d>.8&&hs(x*3,y,z*5)>.72?ke2(x,y,z):undefined}).e(0,5.1,-2.9,1.7,1.7,1.4,KG);
  t.r(-4.2,4.2,1,9.4,-11,-2.9,(x,y,z)=>{const u=(-2.9-z)/7.8,R=3.95*max(0,1-abs(u-.38)**1.9*(u>.38?2.48:6.2))**.5,cy=5.3-u*1.1;if(u<0||u>1||hypot(x,(y-cy)*1.03)>R)return;const b=u*5.4,f=b%1;return b>4.7?KG:f>.62?KG:f<.14&&b>1?'f3cd84':ke(b<1?'dc9a3c':KI,x,y,z)})},
 head:t=>{t.e(0,8.7,6.3,5.2,4.8,3.6,(x,y,z)=>z>7.6&&(x/4.6)**2+((y-8.4)/3.9)**2<=1?ke('f0c566',x,y,z,.7):ke2(x,y,z),2.35).e(0,5.2,8.2,1.5,1.1,1.6,(x,y,z)=>ke('dcae55',x,y,z));
  t.me(2.8,8.7,1.1,1.75,ME,1,.34).ho(3.3,6.2,.8,.45).f(-.9,.9,6,6.6,(x,y)=>abs(x)<.5===y<6.3?'9a6a30':0);
    t.ryo(t=>t.l([1.5,12.6,8],[2.1,15,8.5],.5,.5,KG).l([2.1,15,8.5],[3.7,16,10.6],.5,.62,KG))},
 leg:t=>{for(const[z,q,k]of[[1.5,2.6,0],[0,.2,0],[-1.5,-2.6,1]]){t.l([1.5,3,z],[3,2.3,(z+q)/2],.55,.5,KG).l([3,2.3,(z+q)/2],[3.4,.5,q],k?.72:.45,.4,KG).b(3,0,q-.25,.5,.5,1,KG);if(k)t.e(3.7,1.5,q+.3,.75,.95,.85,(x,y,z)=>ke('f2b13c',x,y,z))}},
 wing:t=>{const f=(u,v,s,q,m)=>v>1-.55/m?'9fb0b8':(abs(v-.25+u*.2)*m<.27||u>.42&&abs(v+.35-u*.2)*m<.27||u>.3&&u<.8&&abs((s+q*.6)%2.6-1.3)<.22)?'bccbd2':hs(s,q,1)>.7?'f1f6f6':'e6eef0';
  hane(t,[2.3,-2],[9.6,-6],8.5,u=>2*sin(PI*(.1+.86*u)**.8)**.7,f);hane(t,[2,-.4],[12,.9],9,(u,s)=>(s>0?1.9:2.5)*sin(PI*(.08+.88*u**1.25))**.62,f)}}}}
/* ── カエル：前足の指は四本、後ろ足は五本と水かき。目のうしろに鼓膜 */
{const MI='6fae4e',KO='4c7f38',HA='f0ecd0',c=(x,y,z)=>{const h=hs(floor(x),floor(y),floor(z));return ke(h>.86?'5f9c42':MI,x,y,z,.8)};
IKI.kaeru={o:.5,su:[0,0],p:{
 body:t=>{const g=(x,y,z)=>sk(y-2.9-max(0,z)*.22,x,y,z,.7)?ke(HA,x,y,z,.6):abs(abs(x)-2.9-z*.05)<.3&&y>4?'9fce74':c(x,y,z);t.e(0,3.9,-1.4,4.9,3.2,5.2,g,2.3).e(0,4.7,2,4.9,3,3.4,g,2.3)},
 head:t=>{t.e(0,7.1,3.2,6.3,3.05,4.9,(x,y,z)=>sk(y-5.9,x,y,z,.4)?ke(HA,x,y,z,.6):c(x,y,z),2.35).ryo(t=>t.e(4.1,10.2,3.5,2.05,2.35,2.1,c));
  t.nu(-7,7,4,9,-2,9,(x,y,z)=>{const a=abs(x),q=5.85+(a>3.6?(a-3.6)*.42:0);return z>1.2&&abs(y-q)<.26?KO:undefined});
  t.ryo(t=>t.f(2.6,5.6,9,12.6,(x,y)=>{const d=((x-4.15)/1.35)**2+((y-10.5)/1.5)**2;return d<=1?(d>.62?'d8b45a':ME):0}).f(.76,.77,7.8,7.81,()=>KO).nu(5,7,6.8,9,-.2,2,(x,y,z)=>hypot(y-7.8,z-.9)<.8?'8cba62':undefined));for(const s of[4.15,-4.15])t.f(s-.4,s-.39,10.9,10.91,()=>'e4e9e4');t.ho(4.2,7.1,.8,.4,'e9a183')},
 legF:t=>{t.l([3.8,3.2,2.8],[5.3,2,2.5],1.15,.95,c).l([5.3,2,2.5],[4.9,.6,3.8],.9,.75,c);for(const[x,z]of[[3.4,5],[4.4,5.9],[5.5,5.9],[6.6,5.1]])t.s([[4.9,.2,3.8],[x,.2,z]],c).b(floor(x*2)/2-.0,0,floor(z*2)/2,.5,.5,.5,'8fc46a').b(floor(x*2)/2,0,floor(z*2)/2-.5,.5,.5,.5,c)},
 legB:t=>{t.l([4,3,-5],[6.6,3,-.8],1.7,1.35,c).l([6.6,2.7,-.8],[6.9,1.3,-5.4],1.2,.85,c).l([6.9,1,-5.4],[7.3,.5,-1.8],.8,.7,c);const p=[[5.2,.6],[6.3,1.6],[7.6,2],[8.9,1.5],[10,.4]];t.r(5,10.5,0,.5,-2.4,2,(x,y,z)=>{const a=atan2(x-7.4,z+2.4);return a>-.72&&a<.76&&hypot(x-7.4,z+2.4)<2.9?'8cc068':undefined});for(const[x,z]of p)t.s([[7.4,.2,-2],[x,.2,z]],c)}}}}
/* もくもく：楕円の面に、小さな丸をならべる（羊毛） */
const moko=(t,cx,cy,cz,rx,ry,rz,n,r,yo)=>{t.e(cx,cy,cz,rx+.3,ry+.3,rz+.3,'e9e2d4');for(let i=0;i<n;i++){const b=1-2*(i+.5)/n,s=(1-b*b)**.5,a=i*2.39996,x=cx+rx*s*cos(a),y=cy+ry*b,z=cz+rz*s*sin(a);if(yo&&yo(x,y,z))continue;t.e(x,y,z,r,r,r,(p,q,w)=>{const d=hypot(p-cx,(q-cy)*1.1,w-cz)-hypot(x-cx,(y-cy)*1.1,z-cz);return d<-.1?'ebe4d6':hs(p,q,w)>.8?'fffefa':'fbf9f1'})}};
const poly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const magari=(a,b,c,n=8)=>Array.from({length:n},(_,i)=>{const u=i/n,v=1-u;return[v*v*a[0]+2*u*v*b[0]+u*u*c[0],v*v*a[1]+2*u*v*b[1]+u*u*c[1]]});
const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));return hypot(x-a[0]-dx*u,y-a[1]-dy*u)};
/* ── コウモリ：翼は、腕と四本の長い指の骨に張った膜。親指のつめと、耳の内の小さなひだ（耳珠） */
{const KE1='cdb2a6',SE='b0948a',HR='efe0d4',MA='d9b3a6',HN='a08076';
IKI.koumori={o:.5,p:{
 body:t=>{t.e(0,5.1,-.5,3.4,4.1,3,(x,y,z)=>sk(1.1-z-(3-abs(x))*.25+abs(y-5)*.12,x,y,z,.7)?ke(HR,x,y,z):ke(SE,x,y,z),2.3).r(-2.4,2.4,1,3,-1.5,-1,(x,y,z)=>abs(x)<y*.8+.3?MA:undefined)},
 head:t=>{t.e(0,11.4,1.1,5.2,4.35,4.1,(x,y,z)=>ke(z<-1?'bda093':KE1,x,y,z),2.35).e(0,9.7,4.7,1.9,1.35,1.5,(x,y,z)=>ke('dcc4b8',x,y,z)).e(0,10.5,6,.8,.55,.6,'3a2c2a',2.6).f(-1,1,9,9.4,x=>abs(x)<.5?0:'a07c70');
  t.me(2.8,11.5,1,1.15).ho(3.9,9.7,.7,.45,'eaa796').ryo(t=>{mimi(t,3.55,14.4,1,1.85,7.1,1.05,KE1,'f0c4b4',.05,2);t.l([3.3,14.6,1.2],[3.2,17,1.3],.45,.3,'d8a695')})},
 wing:t=>{const S=[2.6,8.6],E=[6,6.6],W=[8.6,9.4],D3=[16.4,6],D4=[13.4,2.4],D5=[9.2,1.8],K=[2.8,2.6],P=[S,...magari(S,[6,9.9],W),...magari(W,[14,10.4],D3),...magari(D3,[13.8,5],D4),...magari(D4,[11.2,4],D5),...magari(D5,[6.4,4.6],K)];
  const ho=[[S,E],[E,W],[W,[12.6,9]],[[12.6,9],D3],[W,[12,6]],[[12,6],D4],[W,[9.6,5.4]],[[9.6,5.4],D5]];
  t.r(2,17,1.5,11,-1,0,(x,y,z)=>{const d=min(...ho.map(([a,b],i)=>seg(x,y,a,b)-(i<2?.25:0)));return d<.36?HN:z<-.5&&poly(P,x,y)?(hs(x,y,1)>.75?'e0bdb1':d<.8?'cfa697':MA):undefined}).b(8.3,9.8,-.5,.5,1.1,.5,HN).b(8.3,10.8,-.5,.5,.5,1,'5a4540')},
 leg:t=>{t.l([1.5,2,0],[1.5,.7,.6],.6,.5,SE);for(const x of[.75,1.25,1.75])t.b(x-.25,0,.5,.5,.5,1.5,(a,b,c)=>c>1.5?'3a2c2a':'6a504a')}}}}
/* ── ヒツジ：羊毛の丸み、横にたれた耳、二つに割れたひづめ */
{const HD='f0d8c0',HZ='54483c',MF='608a7e';
IKI.mayu={o:0,p:{
 body:t=>{moko(t,0,6.1,-1.3,4.7,2.6,6.4,96,1.42);t.e(0,7.5,4.3,4.9,1.45,3.9,(x,y,z)=>(floor(x*2+z*2)+99)%6===0?'7aa294':ke(MF,x,y,z,.7),2.4).e(2.7,6.9,7.6,1.1,1,.9,'557d71').r(1.6,4,3.8,6.6,7.2,8,(x,y,z)=>x>2+(6.6-y)*.12&&x<3.8+(6.6-y)*.1?y<4.3?(x*2|0)%2?'8fb3a6':undefined:ke(MF,x,y,z,.7):undefined)},
 head:t=>{moko(t,0,12.6,5.9,5.6,4.1,4,80,1.6,(x,y,z)=>z>7&&abs(x)<5.2&&y<14.4);t.e(0,11.4,7.6,5,3.9,4.3,(x,y,z)=>ke(HD,x,y,z,.45),3.2);for(const[x,y,z]of[[-3.4,15.2,9.4],[0,15.8,10],[3.4,15.2,9.4],[-1.7,15.2,10.7],[1.7,15.2,10.7]])t.e(x,y,z,1.45,1.25,1.35,(a,b,c)=>b<y-.7?'ebe4d6':'fbf9f1');
  t.e(0,9.8,11.4,1.8,1.3,1.1,(x,y,z)=>ke('f5e3d0',x,y,z,.45)).f(-1,1,10,10.5,(x,y)=>HZ).f(-1,1,9,9.5,x=>abs(x)<.5?0:'9a7c68').me(3.25,11.5,.5,1.05,HZ,0).ho(4,9.5,.75,.6,'f0baae');
  t.ryo(t=>t.l([5.4,12.9,6.6],[8.7,11.5,6.8],1.15,.6,(x,y,z)=>z>7&&x>6?'f0baae':ke(HD,x,y,z,.6)))},
 legF:t=>hz(t,3.5),legB:t=>hz(t,-6.5),
 tail:t=>{for(const[y,z,r]of[[7,-9.2,1.3],[6,-9.9,1.35],[4.9,-9.9,1.1]])t.e(0,y,z,r,r,r,(a,b,c)=>b<y-.6?'ebe4d6':'fbf9f1')}}};
const hz=(t,z)=>t.l([2.5,4,z],[2.5,.6,z],1.35,1.3,(x,y,c)=>y<1.1?HZ:ke(HD,x,y,c,.7)).nu(2,3,0,1.1,z+.5,z+2,(x)=>abs(x-2.5)<.5?'2e2620':undefined)}
/* ── ネコ：白に茶のぶち。鈴の首巻き、輪もようの立ったしっぽ */
{const WH='fcfaf2',CH='e2ae74',CK='cc905a',AK='b45a48',g=(x,y,z)=>ke(WH,x,y,z,.6),d=(x,y,z)=>ke(CH,x,y,z);
IKI.yuzu={o:0,p:{
 body:t=>{const c=(x,y,z)=>{const p=((z+4.2)/3.1)**2+((x+1.6)/3.4)**2+((y-8)/2.6)**2,q=((z-.4)/2.1)**2+((x-4.4)/2.2)**2+((y-6.4)/2)**2;return sk(min(p,q)-1,x,y,z,.35)?(floor(z*2)+99)%5===0?ke(CK,x,y,z):d(x,y,z):g(x,y,z)};t.e(0,5.1,-1,4.3,2.9,6.6,c,2.4).e(0,5.3,3.4,4.3,3,4,c,2.3).e(0,5.2,-4.8,4.5,3.1,3.3,c,2.3);t.e(0,6.8,4.4,4.6,1.15,3.6,(x,y,z)=>ke(AK,x,y,z),2.4).e(0,5.8,8,.95,.95,.9,(x,y,z)=>y<5.6&&abs(x)<.5||y>5.5&&y<6?'a8893c':'ead278')},
 head:t=>{const c=(x,y,z)=>{const a=abs(x);if(y>12.4&&z>1&&(abs(a-1.5)<.27&&y>13||a<.5)&&y>12.8)return ke(CK,x,y,z);return sk(12-y+(3.4-x)*.55+max(0,z-8)*.3,x,y,z,.35)&&x>.4?d(x,y,z):g(x,y,z)};t.e(0,10.5,6.3,6.6,4.5,4.4,c,2.45).e(0,8.7,10.1,2.1,1.2,1.2,g);
  t.f(-.9,.9,9,9.4,()=>'b9655a').f(-1.5,1.5,8,9,(x,y)=>{const a=abs(x);return(a<.5?y>8.5:a<1?y<8.5:y>8.5)?'c2a090':0});t.me(3.5,10.5,.5,1.05,'54483c',0).ho(4.7,8.8,.85,.5,'f0baae');
  mimi(t,4.2,13.7,5.8,2.1,4,1.3,CH,'f0baae',.1);t.fl=1;mimi(t,4.2,13.7,5.8,2.1,4,1.3,WH,'f0baae',.1);t.fl=0},
 tail:t=>t.ls([[0,6.4,-7.4],[0,7.6,-9.4],[0,10.2,-10.6],[0,13,-10.4],[0,14.6,-9.3]],[1.15,1.1,1.05,1.05,.95],(x,y,z,u)=>u*5.4%1>.55?ke(CK,x,y,z):d(x,y,z)),
 legF:t=>ashi(t,2.5,3.4,3.6,1.2,WH,WH,1),legB:t=>{t.l([2.7,3.6,-5.2],[2.6,2,-5.9],1.5,1.1,g);ashi(t,2.5,-5.6,2.6,1.15,WH,WH,1)}}}}
/* ── キンカチョウ：目の下の黒い筋、橙の頬、胸の横じま、わきの白い水玉、白黒の尾 */
{const HI='bab4b4',KR='54483c',DA='f0a86c',SR='fcfaf4',KU='cc8466',KS='7e8a8a';
IKI.zakuro={o:0,p:{
 body:t=>{t.l([0,5,-5.4],[0,4.7,-10],1.5,1,(x,y,z)=>(floor(z*2)+99)%3?KR:SR).e(0,5.5,-.7,4.6,4.5,5.4,(x,y,z)=>{const a=abs(x);if(y>6.6-(z<0?.9:0)&&z<2.4)return ke('a39d9c',x,y,z);if(z>1&&y>5.4)return(floor(y*2)+floor(a*.5))%2?'6e6258':HI;if(z>.6&&y>4.5)return KR;if(a>2.9&&y>2.4&&z<2.6)return(floor(z*2)+99)%3===0&&(floor(y*2)+(floor(z*2)+99)/3)%2===0?SR:ke(KU,x,y,z);return ke(SR,x,y,z,.6)},2.2)},
 head:t=>{t.e(0,8.9,1.1,4.2,3.4,3.9,(x,y,z)=>ke(HI,x,y,z),2.2).e(0,8.4,5.3,1.35,1.2,1.3,(x,y,z)=>y>9?'c95f3e':'de724e').e(0,8.2,6.6,.8,.75,.9,'de724e');
  t.ryo(t=>t.nu(1,5,5.6,9.6,-1,6,(x,y,z)=>{const u=z+x*.55;if(((z-2.5)/1.45)**2+((y-7.7)/1.5)**2<1&&x>2.4)return ke(DA,x,y,z);if(y<8.5&&y>6.5&&z>3.4&&x>1){if(x<2)return SR;if(x<2.5)return KR}})).nu(-3,3,5,6.5,1,6,(x,y,z)=>floor(y*2)%2?'6e6258':HI).me(2.45,9.8,.95,.98)},
 wing:t=>t.r(3.8,5.6,3.6,9,-8,2,(x,y,z)=>{const u=(1.6-z)/9,v=(y-(7.2-u*2.6))/(2.2*(1-u**2.2)+.25),q=5.2-u*1.5-abs(v)*.5;return u>=0&&u<=1&&abs(v)<=1&&x<q&&x>q-1?(v<-.15&&u>.3?(floor(y*2)%2?'6b7676':'8d9898'):(floor(z)+floor(y*2))%4===0?'95a0a0':ke(KS,x,y,z)):undefined}),
 leg:t=>{t.l([1.5,1.6,0],[1.5,.4,.2],.5,.4,DA);for(const x of[.6,1.5,2.4])t.s([[1.5,.2,.2],[x,.2,2]],DA);t.s([[1.5,.2,0],[1.5,.2,-1.2]],DA)}}}}
/* ── タヌキ：目のまわりの黒、頬の毛、黒い足、輪のない太いしっぽ */
{const CH='ab8c68',CU='b89a76',KU='4a382d',HR='dccaa8',KA='e8dac0';
IKI.tanuki={o:.5,p:{
 body:t=>{const c=(x,y,z)=>sk(y-3.7,x,y,z,1.2)?ke(HR,x,y,z):sk(abs(z-2.6)-1.5+(y>7?(y-7)*.8:0),x,y,z,1.4)?ke('5c4636',x,y,z):ke(y>7.6?'8f7252':CH,x,y,z,1.5);t.e(0,5.6,2,4.5,4,4.6,c,2.3).e(0,5.6,-3.6,4.8,4.1,5,c,2.3)},
 head:t=>{const c=(x,y,z)=>{const a=abs(x);return sk(y-9.6-a*.18,x,y,z,.7)?ke(KA,x,y,z):ke(CU,x,y,z,1.3)};t.e(0,12.4,6.3,6.4,5.1,5,c,2.35).ryo(t=>t.l([4.8,11,6.4],[6.7,9.4,5.8],2.3,.9,(x,y,z)=>ke(y<10?KA:'cdb492',x,y,z)));
  t.e(0,10,10.9,2.2,1.65,2,(x,y,z)=>ke('f0e5cf',x,y,z,.6)).nu(-1.1,1.1,11,14.5,9,13,(x,y,z)=>y>11?ke('a5855f',x,y,z):undefined).e(0,11,12.6,1,.7,.75,'2a2422',2.6).f(-1.5,1.5,9,10,(x,y)=>{const a=abs(x);return(a<.5?y>9.5:a<1?y<9.5:y>9.5)?'7a6250':0});
  t.ryo(t=>{t.f(1.3,6.4,9.4,13.8,(x,y,z)=>{const p=x-3.3,q=y-11.7+p*.45;return(p/2.1)**2+(q/1.75)**2<=1?ke('5a4436',x,y,z):0}).f(1.6,4.6,14,15,(x,y,z)=>ke('efe3cb',x,y,z,.6));t.e(4.3,16.6,5.4,1.95,2.5,1.1,(a,b,c)=>ke(KU,a,b,c),2.3).nu(2,7,15,18.4,5.7,7,(a,b)=>((a-4.3)/1.15)**2+((b-16.5)/1.6)**2<1?'c9a58a':undefined)}).me(3,11.9,.95,1.2,'11171a')},
 tail:t=>t.ls([[0,7.4,-8],[0,7.6,-10.6],[0,7.2,-13.4],[0,6.6,-16.2]],[1.7,2.8,2.7,1],(x,y,z)=>sk(z+13.6,x,y,z,1.6)?ke(KU,x,y,z):ke(y<6.2?'c4a884':z>-10?CU:CH,x,y,z,1.6)),
 legF:t=>ashi(t,3,3.4,4.2,1.35,KU,KU,1),legB:t=>{t.l([3.1,4.4,-5],[3,2.2,-5.9],1.7,1.1,(x,y,z)=>ke(y>3?CH:KU,x,y,z));ashi(t,3,-5.5,3,1.25,KU,KU,1)}}}}
/* ── モグラ：外を向いた大きな手と五本のつめ、とがった鼻、ごく小さな目、短い尾 */
{const FU='83778e',HD='f2b3a4',TU='fbe6da',v=(x,y,z)=>ke(y<2.8?'a99eac':FU,x,y,z,1);
const te=t=>{t.l([5,4,2.6],[6.4,3.2,3.4],1.5,1.3,v).r(5,10.4,.4,6,2.9,4.6,(x,y,z)=>{const a=(x-7.2)/2.2,b=(y-2.6)/2.4;return a*a+b*b<=1&&abs(z-3.7)<.8*(1-(a*a+b*b)*.5)?(z>3.9&&a*a+b*b<.4?'f7c6b8':HD):undefined});for(const[i,a]of[-.62,-.18,.26,.7,1.14].entries()){const s=sin(a),c=cos(a),r=i===2?4.4:4.1;t.l([7.2+s*1.7,2.6+c*1.9,3.7],[7.2+s*(r-1.2),2.6+c*(r-1.2),3.8],.5,.42,HD).s([[7.2+s*(r-1),2.6+c*(r-1),3.8],[7.2+s*r,2.6+c*r,4]],TU)}t.e(6.6,.5,3.4,1.5,.6,1.3,'e39f95')};
IKI.mogura={o:.5,p:{
 body:t=>t.e(0,4.8,-2.6,5.1,4.5,5.8,v,2.25).e(0,5.2,1.6,4.8,4.3,3.6,v,2.2),
 head:t=>{t.e(0,8,3.8,4.9,4.6,4.6,(x,y,z)=>ke(y<6.2?'a99eac':'8a7e95',x,y,z,1),2.2).l([0,7,7],[0,6.6,11],2.7,1.35,(x,y,z)=>sk(z-8.8,x,y,z,1)?ke('9d8fa4',x,y,z):ke('d8b3b4',x,y,z,.6)).l([0,6.7,10.6],[0,6.8,12.8],1.35,1.1,(x,y,z)=>ke('f0a093',x,y,z,.5)).e(0,7,13.2,1.25,1,.7,'f7b9a8',2.6).f(-.8,.8,6.8,7.2,x=>abs(x)>.5?'b8695f':0).nu(-1.6,1.6,5,5.7,9,12.6,(x,y,z)=>y<5.6?'c98f90':undefined);
  t.me(2.5,9,.5,.8,'11171a',0).ho(3.2,7.3,.9,.5)},
 legFR:te,legFL:t=>{t.fl=1;te(t)},
 legB:t=>{t.l([3.6,2.6,-5.6],[4.2,.9,-5.6],1.4,.9,v).e(4.2,.6,-5,1.3,.75,1.9,HD);for(const x of[3.2,4.2,5.2])t.s([[x,.2,-3.4],[x,.2,-2.8]],TU)},
 tail:t=>t.l([0,4.6,-8],[0,4.9,-11],.75,.4,(x,y,z)=>ke('d9a49c',x,y,z))}}}
/* ── フクロウ：頭に耳の羽はない。まるい顔の皿、黒い目、腹のたて縞、羽の横縞 */
{const CB='8b6c4e',HB='9a7a59',KO='6f543c',WB='eadcc2',SB='f1e6d0';
IKI.fukurou={o:.5,p:{
 body:t=>t.e(0,6.1,-.8,5.5,6,4.9,(x,y,z)=>z>-.6+abs(x)*.12?(abs(x)*2+99|0)%3===0&&(floor(y*1)+floor(abs(x)))%3?ke('a07c56',x,y,z):ke(WB,x,y,z,.8):(floor(y*2)%5===0&&hs(x,1,z)>.4?ke('b59470',x,y,z):ke(CB,x,y,z)),2.2).l([0,2.6,-3.6],[0,.9,-5.4],2.2,1.5,(x,y,z)=>floor(y*2+z)%3===0?'a98a66':ke(KO,x,y,z)),
 head:t=>{t.e(0,14.7,-.2,6.7,5.4,5.5,(x,y,z)=>hs(x,y,z)>.86&&y>14?'c9ad88':ke(HB,x,y,z,1.4),2.2);
  t.ryo(t=>t.f(0,6,9.6,19,(x,y,z)=>{const d=((x-2.5)/3.05)**2+((y-14.1)/4)**2;return d<=1?d>.84?ke('7a5d43',x,y,z):d>.5&&d<.6?'e2d2b4':ke(SB,x,y,z,.7):x<1&&y>11&&y<17?ke('c7ab84',x,y,z):0}));
  t.l([0,13.6,4.9],[0,11.7,5.8],.85,.45,(x,y,z)=>y<12?'b97f30':'dd9f45').me(2.6,14.3,1.25,1.4).ho(4.2,11.9,.75,.45)},
 wing:t=>t.r(4.4,6.9,2,11,-6.4,3,(x,y,z)=>{const u=(10.8-y)/8.6,m=-1.1-u*1.6,w=3.5*(1-u**3)**.5*(.72+.28*min(1,u*3)),v=(z-m)/w,q=6.6-u*.7-v*v*.7;if(u<0||u>1||abs(v)>1||x>q||x<q-1)return;return u<.42?hs(x,y,z)>.8?'c9ad88':ke('7e6148',x,y,z,1.4):(floor(y*2)+99)%4===0?'a98a66':ke(KO,x,y,z)}),
 leg:t=>{t.l([2,2,-.4],[2,.9,.2],1.1,.95,(x,y,z)=>ke(WB,x,y,z));for(const x of[1.35,2.65])t.l([x,.45,.4],[x,.4,2.6],.55,.45,(a,b,c)=>c>2.6?'5a4636':'dd9f45')}}}}
/* ── リス：耳の先の房、白い腹、背にそってふくらむしっぽ、どんぐり */
{const CD='c9783f',UE='d2824a',SI='f6ead4',FS='f0c795',c=(x,y,z)=>sk(min(y-3.7,3.2+abs(x)*.5-z),x,y,z,.8)?ke(SI,x,y,z,.8):ke(CD,x,y,z,1.2);
IKI.risu={o:.5,p:{
 body:t=>t.e(0,5.3,1.4,3.7,3.7,3.7,c,2.2).e(0,5.2,-2.8,4.1,3.8,4,c,2.2).ryo(t=>t.e(2.6,3.8,-3.4,1.9,2.6,2.5,(x,y,z)=>ke(CD,x,y,z,1.2))),
 head:t=>{t.e(0,11.4,4.3,5.3,4.6,4.6,(x,y,z)=>sk(y-10.2-max(0,abs(x)-2.4)*.5+max(0,4-z),x,y,z,.6)?ke(SI,x,y,z,.7):ke(UE,x,y,z,1.2),2.25).e(0,9.9,8.3,1.7,1.25,1.2,(x,y,z)=>ke(SI,x,y,z,.6));
  t.f(-.4,.4,10.5,10.9,()=>'5a3a2c').ryo(t=>{mimi(t,3.5,14,3.6,1.75,4.6,1.1,'b06234','f3c9ab',.05);t.l([3.6,16.9,3.3],[3.75,19.2,3.1],.85,.4,'8a4a29');t.f(1.6,3.8,12.6,13.4,(x,y,z)=>ke('eebf95',x,y,z,.5))}).me(2.6,11.5,.9,1.15,ME,1,.25).ho(3.9,9.7,.8,.5);
  t.e(0,7.1,8.6,1.45,1.75,1.45,(x,y,z)=>ke('9a6a3c',x,y,z)).e(0,8.4,8.6,1.75,.95,1.75,(x,y,z)=>(floor(x*2)+floor(z*2)+floor(y*2)+99)%2?'5f3c22':'74502f').b(-.25,5,8.4,.5,.5,.5,'5f3c22');t.ryo(t=>t.l([2.6,5.6,5.4],[1.5,7,8],.85,.65,(x,y,z)=>ke('b06234',x,y,z)))},
 tail:t=>{const P=[[0,5.4,-6],[0,7.6,-8.8],[0,12,-9.8],[0,16.6,-10.4],[0,19.8,-12.4],[0,20,-15.2],[0,18.2,-16.6]],R=[1.4,2.6,3.3,3.7,3.4,2.4,1.2];t.ls(P,R,(x,y,z,u)=>{const i=min(5,u*6|0),r=R[i]+(R[i+1]-R[i])*(u*6-i),a=abs(x)/r;return sk(.6-a,x,y,z,.3)||sk(z+9.8+(y-12)*.42+r*.72,x,y,z,.8)&&a>.3?ke(FS,x,y,z,1.3):ke(y>14?UE:CD,x,y,z,1.7)})},
 legF:t=>ashi(t,2.5,3.2,3.4,1.05,'b06234','b06234',1),legB:t=>{t.e(2.9,1.2,-4.6,1.35,1.25,2.6,(x,y,z)=>ke('b06234',x,y,z)).nu(1,5,0,.9,-3,-1,(x)=>abs(x-2.9)>.4&&abs(x-2.9)<.9?'7e4022':undefined)}}}}
/* ── ミシシッピアカミミガメ：背の中央に五枚、両わきに四枚ずつ、ふちに小さな板。目のうしろの赤 */
{const HM='8da760',KM='5f7a40',KI='d8d487',fu=(x,y,z)=>ke(HM,x,y,z,1),sj=(a,x,y,z)=>a%1<.3?KI:a%1<.65?KM:ke(HM,x,y,z);
const IT=[[0,6.1],[0,3.1],[0,0],[0,-3.1],[0,-6.1],...[4.5,1.5,-1.5,-4.5].flatMap(z=>[[4.5,z],[-4.5,z]])];
IKI.kame={o:.5,su:[24,-.7],p:{
 body:t=>{t.r(-9,9,1.6,12.6,-11,7.5,(x,y,z)=>{const p=x/7.2,q=(y-3.6)/8.4,r=(z+2)/7.7,d=p*p+q*q+r*r;if(q<0||d>1)return;const h=hypot(p,r)||1e-6,th=atan2(h,q),X=p/h*th*5,Z=r/h*th*5;if(th>1.27){const a=(atan2(p,r)/PI*12+24)%1;return a<.13||a>.87||th<1.31?'5f4a2c':ke(a>.38&&a<.62?'c2a05c':'9a7a42',x,y,z)}let m=9,n=9;for(const[a,b]of IT){const e=hypot(X-a,Z-b);if(e<m){n=m;m=e}else if(e<n)n=e}return n-m<.42?'5f4a2c':ke(m<.8?'b8955a':floor(m*1.6)%2?'a07c48':'96733f',x,y,z)});
  t.e(0,3.3,-2,8.3,1.5,8.8,(x,y,z)=>{const a=(atan2(x/8.3,(z+2)/8.8)/PI*12+24)%1;return y<2.7?ke('dcc894',x,y,z):a<.13||a>.87?'8a6c3c':ke('c8a765',x,y,z)}).l([0,4,4.4],[0,5.4,8.4],2.3,1.9,(x,y,z)=>sj(abs(x)*.8+.4,x,y,z))},
 head:t=>{t.e(0,7.4,10.4,3.35,3.1,3.5,(x,y,z)=>y<5.9?ke('c9cf94',x,y,z):fu(x,y,z),2.2).ryo(t=>t.nu(1.6,4,7,9,7.4,11.2,(x,y,z)=>abs(y-8.1-(10-z)*.1)<.55?'c8553d':undefined).nu(1.4,4,5.4,7.2,7,12.6,(x,y,z)=>abs(y-6.6)<.27?KI:undefined).nu(.4,1.1,9,11,8,12,()=>KM));
  t.nu(-4,4,5,7,9,15,(x,y,z)=>abs(y-5.8-max(0,abs(x)-1.6)*.3)<.26?'5d7440':undefined).f(.26,.27,7.6,7.61,()=>KM).f(-.27,-.26,7.6,7.61,()=>KM).me(2.25,7.9,.75,1.1)},
 legF:t=>{t.l([4.6,2.7,3.4],[7.4,1.5,4.4],1.5,1.35,(x,y,z)=>sj(z*.7+x*.2,x,y,z)).e(7.8,.9,5,1.75,1,1.7,fu);for(let i=0;i<5;i++){const a=-.5+i*.36;t.s([[7.8+sin(a)*1.7,.2,5+cos(a)*1.6],[7.8+sin(a)*2.5,.2,5+cos(a)*2.4]],'e4e2b8')}},
 legB:t=>{t.l([4.2,2.7,-6.2],[6.4,1.5,-7.4],1.6,1.3,(x,y,z)=>sj(z*.7+x*.2,x,y,z)).e(6.9,.9,-7.4,1.7,1,1.9,fu);for(let i=0;i<4;i++){const a=.1+i*.4;t.s([[6.9+sin(a)*1.7,.2,-7.4+cos(a)*1.8],[6.9+sin(a)*2.4,.2,-7.4+cos(a)*2.6]],'e4e2b8')}},
 tail:t=>t.l([0,2.8,-9.6],[0,2,-12.4],.95,.35,(x,y,z)=>sj(abs(x)+.5,x,y,z))}}}
/* ── カタツムリ（ヒダリマキマイマイ）：左巻きの殻は、頂が左を向く。目は長い触角の先、短い触角がもう一組 */
{const HD='dcc6a3',h=(x,y,z)=>{const q=hs(floor(x*1.2),y,floor(z*1.2));return q<.22?'cbb28c':q>.8?'ead9ba':HD};
IKI.katatsumuri={o:.5,p:{
 body:t=>{t.r(-3.2,3.2,0,2.4,-12,7.4,(x,y,z)=>{const u=z<-3?cl((z+12)/9):1,w=2.9*(z<-3?u**.7:z>5?.86:1),H=.5+1.7*u;return abs(x)<=w*(1-(y/H)**2*.45)&&y<=H?y<.5?'c9b08a':h(x,y,z):undefined}).l([0,1.6,1.4],[0,3.8,6.4],2.4,2.2,h).e(0,3.6,2.6,2.5,2.6,2.6,h);
  const G=1.62,R=7.1,cy=7.3,cz=-2.2;t.r(-4.6,5.4,1.2,14.8,-9.6,5.4,(x,y,z)=>{const dy=y-cy,dz=z-cz,r=hypot(dy,dz);let f=((atan2(dy,dz)/PI/2)+1.13)%1;for(let n=0;n<6;n++){const o=R*G**-(f+n),i=o/G,m=(o+i)/2,w=(o-i)/2+.25,X=(1-o/R)*3.5-.35,k=max(w*1.5,.7)*(n===0?1.35:1),e=(r-m)/w,q=(x-X)/k;if(e*e+q*q<=1||n===0&&r<m&&x<X&&x>X-k*.94&&r>.6){if(f+n<.03&&n===0)return'f3e2c0';return n&&r>o-min(.62,(o-i)*.42)&&q>-.2?'8f552c':n===0&&e>.2&&abs(q-.1)<.13?'8f552c':(floor((f+n)*30)%5===0)?ke('d3a468',x,y,z,.6):ke('e6bd86',x,y,z,.8)}}})},
 head:t=>{t.e(0,4.5,6.9,3,3,2.9,h,2.2).ryo(t=>t.l([1.3,6.6,7.2],[1.9,12,8],.8,.5,h).e(1.95,12.6,8.1,.95,1,.95,ME).nu(1,3,12.6,13.6,8,10,(x,y,z)=>x>1.5&&x<2&&y>12.9&&y<13.4&&z>8.4?'e4e9e4':undefined).l([1.2,3.7,9.2],[1.7,3.3,10.6],.55,.4,h));
  t.f(-1.6,1.6,4,5.2,(x,y)=>{const a=abs(x);return(a<1?y<4.5:y>4.5&&y<5)?'8a6a50':0}).ho(2.1,5.1,.6,.4)}}}}
/* ── トンボ（シオカラトンボ）：頭のほとんどが複眼。四枚の翅に結節と縁紋、十の節の腹、前へそろえた六本の脚 */
{const AO2='7fb0c8',KU='27424f',f=(u,v,s,q,m)=>u>.8&&u<.92&&v>.25?'5a4632':v>1-.5/m?'9fb0b7':v>.2&&u>.5&&u<.54?'8a9ca4':abs(v+.25)*m<.27?'c0d0d5':abs((s+(v>.1?.9:0))%2.4-1.2)<.25?'cfdce0':'f1f6f5';
IKI.tonbo={o:.5,p:{
 body:t=>{t.e(0,6.5,-.4,2.8,3.05,3.4,(x,y,z)=>{const a=abs(x);return y<4.3?'c9c08c':abs(y-6.2+z*.8)<.3||abs(y-8+z*.9)<.27?KU:a<.5&&y>8?'dfe6d2':ke('5d97b3',x,y,z)},2.2);
  t.r(-2,2,4.6,8.6,-17,-3,(x,y,z)=>{const u=(-3-z)/14,b=u*10,w=1.5+.35*sin(PI*min(1,u*1.6))-u*.62;if((abs(x)/w)**2.4+(abs(y-6.7)/(w*.92))**2.4>1)return;return u>.8?KU:b%1<.36?'4f7f95':ke(abs(x)<.5&&y>7?'a3c9da':AO2,x,y,z)}).ryo(t=>t.b(.5,6.4,-18,.5,.5,1.2,KU))},
 head:t=>{t.e(0,7.1,4.2,2.6,2.6,2,(x,y,z)=>ke('e4c56a',x,y,z)).ryo(t=>t.e(1.95,8,4.3,2.35,2.6,2.35,(x,y,z)=>(floor(x*2)+floor(y*2)+floor(z*2)+99)%2?(y>8.4?'2f8f78':'48a58c'):(y>8.4?'287c69':'3d9880')));
  t.nu(-1.4,1.4,4,7.6,4,8,(x,y,z)=>ke('e4c56a',x,y,z)).ryo(t=>t.f(1,3.4,6,9.6,(x,y)=>((x-2.2)/1.05)**2+((y-7.7+(x-2.2)*.6)/1.4)**2<=1?ME:0).s([[.7,9.4,6.2],[.9,10.6,7]],KU)).f(-1.2,1.2,5.4,6.4,(x,y)=>{const a=abs(x);return(a<.5?y<6:y>=6)?'8a6c32':0}).f(1.9,1.91,8.4,8.41,()=>'e4e9e4').f(-2.4,-2.39,8.4,8.41,()=>'e4e9e4').ho(1.6,5.4,.5,.3)},
 wing:t=>{hane(t,[1,-1.6],[15.6,-3],8.5,(u,s)=>(s>0?1.7:4*(1-u*.5))*sin(PI*(.12+.84*u))**.5,f);hane(t,[1,1],[16.4,2.2],9,(u,s)=>(s>0?1.4:2.6)*sin(PI*(.1+.84*u))**.45,f)},
 leg:t=>{for(const[z,q]of[[1.8,4.4],[.9,2.4],[-.3,.2]])t.l([1.1,4.4,z],[2.7,2.8,(z+q)/2+.5],.45,.4,KU).s([[2.7,2.6,(z+q)/2+.5],[2.1,.8,q],[2.2,.2,q+.5]],KU)}}}}
/* ── アゲハ：黒い翅脈と黄の地。後ろ翅に青の帯・橙の点・尾。複眼、丸くふくらむ触角の先、巻いた口、六本の脚 */
{const KR='2f2b2e',KI='f3d771',KK='3b3436';
const Z=[[1,1.4],[4,5.2],[9,8.4],[14.4,9.6],[15.6,8.9],[15.2,5.6],[13.4,1.6],[11.4,-1.2],[7,-1.4],[1,-.6]],U=[[1,.4],[7,-.6],[10.8,-1.6],[12,-3.6],[11.6,-6],[10.4,-7.8],[9,-9],[8.6,-10.6],[8.7,-12.6],[8,-13],[7.3,-12.4],[7,-10.2],[5.6,-10],[3.8,-9.2],[2.4,-7],[1.2,-3]];
const heri=(P,x,z,skip)=>{let d=9;for(let i=0;i<P.length-1;i++)if(!skip||!skip(i))d=min(d,seg(x,z,P[i],P[i+1]));return d};
IKI.chou={o:.5,p:{
 body:t=>{t.e(0,5.9,.6,1.7,1.9,2.6,(x,y,z)=>abs(abs(x)-1.1)<.3&&y>5.5?'e9c85f':hs(x,y,z)>.8?'5a5052':KK).l([0,5.6,-1.6],[0,5.1,-7.4],1.35,.75,(x,y,z)=>abs(y-5.2)<.55&&abs(x)>.6?'e9c85f':(floor(z*2)+99)%4===0?'4d4446':KK)},
 head:t=>{t.e(0,6.9,4.7,2.7,2.5,2.2,(x,y,z)=>hs(x,y,z)>.8?'5a5052':KK).ryo(t=>t.e(1.9,7.2,5.3,1.75,1.95,1.75,(x,y,z)=>ke('4a3f3c',x,y,z,.6)).f(.2,3.6,5.4,9,(x,y)=>{const d=((x-1.95)/1.55)**2+((y-7.2)/1.75)**2;return d<=1?y<7.4&&d>.6?'f6ecd2':ME:0}).s([[.8,9,5.4],[1.3,11.4,6],[2.2,13.4,6.4]],KK).l([2.2,13.2,6.4],[2.7,14.2,6.5],.55,.6,'e9c85f'));for(const s of[2,-1.6])t.f(s,s+.01,7.9,7.91,()=>'e4e9e4');
  t.ho(2,5,.7,.4).s([[0,5.2,6.6],[0,4.2,7.2],[0,3.6,6.6],[0,4.1,6.1]],'2a2426')},
 wing:t=>{t.r(.8,16,7,7.5,-13.4,10,(x,y,z)=>{const a=poly(Z,x,z),b=poly(U,x,z);if(a){const e=heri(Z,x,z,i=>i===8),o=seg(x,z,[15.6,8.9],[11.4,-1.2]),r=atan2(z-1.4+.6*x*.0,x+1),s=hypot(x+1,z);if(e<.42)return KR;if(o<2.1)return o>.85&&o<1.5&&floor((z+9)*1.05)%2?KI:KR;const c=((x-6)*.86+(z-2.6)*.5)/4.6,d=(-(x-6)*.5+(z-2.6)*.86)/1.75;if(c*c+d*d<1)return c*c+d*d>.76?KR:abs((d+2)%.62-.31)<.12&&c<.5?KR:c>.55&&c<.75?KR:KI;return abs(((atan2(z-3.4,x-3)+3)*4.2)%1-.5)<.17?KR:KI}
   if(b){const e=heri(U,x,z,i=>i===0),n=hypot(x-3.8,z+7.6);if(z<-9.7||e<.5)return KR;if(n<1.25)return n<.5?KR:'e0703f';if(e<2.7)return e<1.15&&floor((x-z)*.95)%2?KI:e>1.2&&floor((x-z)*1.05)%3?'5e93c4':KR;const c=((x-4.6)*.8-(z+2.8)*.6)/3.2,d=((x-4.6)*.6+(z+2.8)*.8)/1.7;if(c*c+d*d<1)return c*c+d*d>.72?KR:KI;return abs(((atan2(z+2.4,x-2.6)+4)*3.1)%1-.5)<.15?KR:KI}})},
 leg:t=>{for(const[z,q]of[[2,3.6],[.8,.8],[-.4,-2.2]])t.s([[.9,4.6,z],[2.2,3.6,(z+q)/2],[2.7,1.2,q],[2.9,.2,q+.4]],'2a2426')}}}}
/* 足した種（kobito-iki2.js）でも使う道具 */
export const DOGU={ke,sk,hs,mz,cl,ashi,mimi,hane,poly,seg};
/* ── 組み立て：見える面だけを、人の子と同じ陰と色むらで張る。gl に一人分ずつ渡す */
const AO=[.72,.85,.94,1],FC=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],ST=[SX,SY,SZ],Lin=h=>[0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2);
/* 広い陰：面の少し先に、ほかの粒がどれだけかぶさるか */
const KAGE=FC.map(([ax,sg])=>{const u=ST[(ax+1)%3],v=ST[(ax+2)%3],n=ST[ax]*sg,o=[];for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2]])o.push(a*u+b*v+n,a*u+b*v+n*2);return o});
/* 面の向きに、まわりの丸みを混ぜて、段々の光をやわらげる */
const MUKI=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z){const l=hypot(x,y,z);for(const d of[1,2])MUKI.push([(x*SX+y*SY+z*SZ)*d,x/l,y/l,z/l])}
const MO=MUKI.map(m=>m[0]),MX=MUKI.map(m=>m[1]),MY=MUKI.map(m=>m[2]),MZ2=MUKI.map(m=>m[3]);
const N=[0,0,0],R3=[0,0,0],a4=[0,0,0,0];
let BF,F4,I1,U2,men=0;const MAX=12000;
const haru=(t,off)=>{const{lo:a,hi:b,pal}=t,L=pal.map(h=>h?Lin(h):0);if(b[0]<0)return;for(let k=a[2];k<=b[2];k++)for(let j=a[1];j<=b[1];j++)for(let i=a[0];i<=b[0];i++){const id=i+j*SY+k*SZ,n=A[id];if(!n||A[id+1]&&A[id-1]&&A[id+SY]&&A[id-SY]&&A[id+SZ]&&A[id-SZ])continue;let gx=0,gy=0,gz=0;for(let e=0;e<52;e++)if(!A[id+MO[e]]){gx+=MX[e];gy+=MY[e];gz+=MZ2[e]}const gl2=hypot(gx,gy,gz)||1,sm=gl2>1.2?1.7/gl2:0,c=L[n],P=[i-OX,j-OY,k-OZ],w=.97+(((P[0]*7+P[1]*13+P[2]*5)%7+7)%7)*.01;
 for(let q=0;q<6;q++){const[ax,sg]=FC[q],m=id+ST[ax]*sg;if(A[m]||P[1]===0&&q===3)continue;const du=ST[(ax+1)%3],dv=ST[(ax+2)%3];let s=0;for(const o of KAGE[q])if(A[m+o])s++;const w2=w*(1.03-.34*s/16);N[0]=gx*sm;N[1]=gy*sm;N[2]=gz*sm;N[ax]+=sg;const nl=127/hypot(N[0],N[1],N[2]);N[0]*=nl;N[1]*=nl;N[2]*=nl;
  for(let e=0;e<4;e++){const x=A[m+(e===1||e===2?du:-du)]?1:0,y=A[m+(e>1?dv:-dv)]?1:0,z=A[m+(e===1||e===2?du:-du)+(e>1?dv:-dv)]?1:0;a4[e]=x&&y?0:3-x-y-z}
  if(men>=MAX)throw'men';const h=a4[0]+a4[2]<a4[1]+a4[3]?1:0;for(let g=0;g<4;g++){const e=(g+h)%4,o=(men*4+g)*24,r=R3;r[0]=P[0];r[1]=P[1];r[2]=P[2];if(sg>0)r[ax]++;if(e===1||e===2)r[(ax+1)%3]++;if(e>1)r[(ax+2)%3]++;const p=o>>2,d=o+12,x=o+16>>1,l=AO[a4[e]]*w2*65535;F4[p]=r[0]/2+off;F4[p+1]=r[1]/2;F4[p+2]=r[2]/2;I1[d]=N[0];I1[d+1]=N[1];I1[d+2]=N[2];U2[x]=min(65535,c[0]*l);U2[x+1]=min(65535,c[1]*l);U2[x+2]=min(65535,c[2]*l)}men++}}
 for(let k=a[2];k<=b[2];k++)for(let j=a[1];j<=b[1];j++)A.fill(0,a[0]+j*SY+k*SZ,b[0]+1+j*SY+k*SZ)};
const N4=['legFL','legFR','legBL','legBR','body','head','tail'],N2=['legL','legR','wingL','wingR','body','head'];
let SAN;
/* 出番の来た子を組み立てて、G に [はじめ, 数, 頂点の組] を入れる */
export const kumu=(k,kind,gl,G)=>{const d=IKI[k];if(!d||d.zumi)return;d.zumi=1;if(!BF){BF=new ArrayBuffer(MAX*96);F4=new Float32Array(BF);I1=new Int8Array(BF);U2=new Uint16Array(BF)}men=0;const va=gl.createVertexArray();
 for(const n of d.hone||(kind==='yotsu'?N4:N2)){const s=n.slice(0,-1),f=d.p[n]||d.p[s],m=men;if(f){const t=new Suna;t.fl=!d.p[n]&&n.endsWith('L')?1:0;f(t);haru(t,d.o)}G['n_'+k+'_'+n]=[m*6,(men-m)*6,va]}
 gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(BF,0,men*96),gl.STATIC_DRAW);
 for(const[i,y,o]of[[0,gl.FLOAT,0],[1,gl.BYTE,12],[2,gl.UNSIGNED_SHORT,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,y,i>0,24,o)}
 if(!SAN){SAN=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,SAN);const J=new Uint32Array(MAX*6);for(let i=0;i<MAX;i++)J.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,J,gl.STATIC_DRAW)}else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,SAN);
 gl.bindVertexArray(null);d.men=men};
