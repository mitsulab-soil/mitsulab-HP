/* © mitsulab. 胡蝶島の案内役と、道ばたのこびっと。
   app.js（この島の写し）の「前を歩く者」の受け口（make・hikari）に入る。描く先は景色と同じ WebGL の画面で、画面を重ねて写すことをしない。
   形と動きの式は x/09/ph/kobito.js と同じ。ここで足したもの：足が地面で滑らないかけ足・日なたと日かげ・粒の角の光・頭の上からの線とことば */
const D2=Math.PI/180,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const RT={idx:{},nk:{}};
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const gyo=(x,y,z,rx=0,ry=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);return[a*c*s,(-a*d*e+b*f)*s,(a*d*f+b*e)*s,x,d*s,c*e*s,-c*f*s,y,-b*c*s,(b*d*e+a*f)*s,(-b*d*f+a*e)*s,z]};
const kf=(u,...a)=>{for(let i=1;i<a.length;i++)if(u<=a[i][0]){const[p,q]=a[i-1],[r,s]=a[i],e=(u-p)/(r-p);return q+(s-q)*e*e*(3-2*e)}return a[a.length-1][1]};
const OKISA={mayu:.80,yuzu:.76,zakuro:.72};
class Ko{constructor(k){const d=RT.nk[k];this.k=k;this.kind=d.kind;this.s=OKISA[k]||1;this.hy=d.hy;let pv;if(d.kind==='hito'){const L=this.leg=d.L,h=d.hy;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]}}
   else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
   else pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]};
   this.P=Object.entries(pv).map(([n,p])=>({n,p,ashi:n.startsWith('leg'),r:[0,0,0],w:[0,0,0],x:p[0]-(d.kind==='hito'?.5:0)}));this.Q=Object.fromEntries(this.P.map(p=>[p.n,p]));this.mz=this.mr=this.uz=this.le=this.kt=0}
 r(n,x=0,y=0,z=0){const p=this.Q[n];if(p)p.w=[x*D2,z*D2,-y*D2]}
 pose(dt,a,t,ph,look){const h=this.kind,{sin,cos,abs,max,min,PI}=Math;for(const p of this.P)p.w=[0,0,0];let mz=0,mr=0,uz=0,le=0,kt=0,k=16;const b2=sin(t*PI);this.act=a;
  if(a==='aruku'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-34*A);this.r('legR',34*A);this.r('armL',26*A);this.r('armR',-26*A);uz=.6*B;this.r('head',0,-4*A,3*A);le=4}
    else if(h==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',.5],['legBL',.5]])this.r(n,-32*sin(p+q*TAU));uz=.7*B;this.r('head',3*sin(p*2),0,2.5*A);this.r('tail',0,14*A,18*A)}
    else{const j=max(0,A);mz=3.6*j;this.r('wingL',0,-42*j);this.r('wingR',0,42*j);this.r('head',-6*j);this.r('legL',30*j);this.r('legR',30*j)}}
  else if(a==='tatsu'){uz=.2*b2;this.r('armL',2);this.r('head',0,2.4*b2);this.r('tail',0,20*b2);this.r('wingL',0,-3*b2);this.r('wingR',0,3*b2)}
  else if(a==='tefuri'){const b=sin(t*TAU*1.9);this.r('armR',0,-(150+20*b));this.r('head',0,7);this.r('tail',0,28*b);if(h!=='hito'){this.r('legFR',-70-18*b);this.r('head',-6,8*b)}this.r('wingL',0,-60-30*b);this.r('wingR',0,60+30*b)}
  else if(a==='suwaru'||a==='yomu'){if(h==='hito'){this.r('legL',-88+8*b2);this.r('legR',-88-8*b2);mz=-(this.leg-1.2);this.r('head',0,3*b2);this.r('armL',-24);this.r('armR',-24);if(a==='yomu'){this.r('armL',-66,8);this.r('armR',-66,-8);this.r('head',14+3*b2,0,4*sin(t*1.3))}}else if(h==='yotsu'){this.r('legFL',-80);this.r('legFR',-80);this.r('legBL',80);this.r('legBR',80);mz=-1.9;this.r('head',6+2*b2);this.r('tail',0,0,60)}else mz=-.8}
  else if(a==='tataku'){const u=(t*1.7)%1,e=x=>x*x*(3-2*x),s=u<.55?e(u/.55):1-e(clamp((u-.55)/.18,0,1));this.r('armR',-30-120*s);this.r('armL',-30-40*s);this.r('head',10-12*s);uz=.6*s;k=34}
  else if(a==='tobu'){const j=abs(sin(t*PI*1.9));k=40;mz=7*j;this.r('armL',0,150*j);this.r('armR',0,-150*j);this.r('legL',-20*j);this.r('legR',24*j);for(const n of['legFL','legFR'])this.r(n,-40*j);for(const n of['legBL','legBR'])this.r(n,40*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j);this.r('head',-8*j)}
  else if(a==='odoru'){const u=sin(t*TAU*1.15),j=abs(cos(t*TAU*1.15));k=30;mz=2.4*j;this.r('armL',0,70+60*u);this.r('armR',0,-70+60*u);this.r('head',0,12*u);this.r('legL',0,10*u);this.r('legR',0,10*u);this.r('tail',0,40*u);this.r('wingL',0,-60*j);this.r('wingR',0,60*j)}
  else if(a==='hashiru'){k=60;const p=ph*TAU,A=sin(p),B=abs(cos(p));if(h==='hito'){this.r('legL',-56*A);this.r('legR',56*A);this.r('armL',62*A-14,14);this.r('armR',-62*A-14,-14);uz=1.7*B;le=13;this.r('head',-7,-5*A,3*A)}else if(h==='yotsu'){const C=sin(p+.9);for(const n of['legFL','legFR'])this.r(n,-52*A);for(const n of['legBL','legBR'])this.r(n,52*C);mr=7*C;mz=2.2*max(0,A);this.r('head',-5*C);this.r('tail',-26,10*A)}else{mz=7+1.4*A;const f=sin(t*34);this.r('wingL',0,-60-44*f);this.r('wingR',0,60+44*f);le=16;this.r('legL',34);this.r('legR',34)}}
  else if(a==='hakobu'||a==='mochiage'){k=40;const p=ph*TAU,A=a==='hakobu'?sin(p):0,B=a==='hakobu'?abs(cos(p)):.5+.5*sin(t*7);this.r('legL',-32*A);this.r('legR',32*A);const f=a==='hakobu'?0:2.5*sin(t*9);this.r('armL',-12,154+f);this.r('armR',-12,-154+f);this.r('head',4,-2*A);uz=.6*B}
  else if(a==='bon'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-30*A);this.r('legR',30*A);this.r('armL',-72,7);this.r('armR',-72,-7);uz=.5*abs(cos(p));this.r('head',0,-3*A,2*A)}
  else if(a==='banzai'){k=30;const j=abs(sin(t*PI*2.1));mz=6*j;this.r('armL',-20,168+8*j);this.r('armR',-20,-168-8*j);this.r('head',-12,6*sin(t*PI*2.1));this.r('legL',-16*j);this.r('legR',20*j);for(const n of['legFL','legFR'])this.r(n,-50*j);for(const n of['legBL','legBR'])this.r(n,50*j);this.r('tail',-20*j);this.r('wingL',0,-90*j);this.r('wingR',0,90*j)}
  else if(a==='osu'){k=40;const p=ph*TAU,A=sin(p);this.r('legL',-36*A);this.r('legR',36*A);this.r('armL',-84,5);this.r('armR',-84,-5);le=17;uz=.6*abs(cos(p));this.r('head',-10,0,2*A)}
  else if(a==='noboru'){k=30;const p=ph*TAU,A=sin(p);if(h==='yotsu'){mr=-78;mz=6;for(const n of['legFL','legBR'])this.r(n,-34*A);for(const n of['legFR','legBL'])this.r(n,34*A);this.r('head',24);this.r('tail',-20,12*A)}else{this.r('armL',-146+34*A);this.r('armR',-146-34*A);this.r('legL',-34+30*A);this.r('legR',-34-30*A);this.r('head',-12,4*A)}}
  else if(a==='nuru'){k=26;const u=sin(t*4.6);this.r('armR',-104+42*u,-6);this.r('armL',-34,6);this.r('head',-8+8*u,3*u);uz=.35*(1+u)}
  else if(a==='neru'){k=8;const b=sin(t*1.5);if(h==='hito'){this.r('legL',-86);this.r('legR',-86);mz=-(this.leg-1.2);this.r('armL',-20);this.r('armR',-20);this.r('head',22+6*b,7);le=3+1.4*b}else if(h==='yotsu'){for(const n of['legFL','legFR'])this.r(n,-84);for(const n of['legBL','legBR'])this.r(n,84);mz=-1.9;this.r('head',26+3*b,0,30);this.r('tail',0,0,70)}else{mz=-.8;this.r('head',30+4*b,0,40)}uz=.3*b}
  else if(a==='ashibura'){k=20;this.r('legL',-20+26*sin(t*3.4));this.r('legR',-20-26*sin(t*3.4));mz=-(this.leg-.6);this.r('armL',12,10);this.r('armR',12,-10);this.r('head',0,5*sin(t*1.7))}
  else if(a==='haneru'){k=30;this.r('armL',0,140);this.r('armR',0,-140);this.r('legL',-46);this.r('legR',34);for(const n of['legFL','legFR'])this.r(n,-62);for(const n of['legBL','legBR'])this.r(n,62);this.r('wingL',0,-80);this.r('wingR',0,80);this.r('tail',-30);this.r('head',-8)}
  else if(a==='aizu'){k=26;const u=sin(t*6.2);this.r('armR',0,-(128+34*u));this.r('armL',-122,-16);this.r('head',0,5*u);uz=.4*abs(u)}
  else if(a==='tenohira'){k=14;this.r('armR',0,-(94+1.5*b2));this.r('armL',-6,6);this.r('head',0,24,3*b2);uz=.12*b2}
  else if(a==='bonyari'){k=8;this.r('armL',-150,-12);this.r('head',-16,9);uz=.2*b2}
  else if(a==='nozoku'){k=12;kt=-13-2*b2;le=8;this.r('head',2,-10-6*b2,12*b2);this.r('armR',-60,-20);this.r('armL',-20,14);this.r('tail',0,20*b2)}
  else if(a==='korobu'){k=60;const u=clamp(t/2.5,0,1);mr=kf(u,[0,0],[.12,10],[.26,82],[.32,76],[.38,84],[.62,84],[.78,40],[.92,-5],[1,0]);mz=kf(u,[0,0],[.12,1.4],[.2,2.4],[.26,.2],[.32,.9],[.38,0],[1,0]);const q=kf(u,[0,0],[.12,-60],[.26,-172],[.62,-165],[.82,-60],[1,0]),hd=kf(u,[0,0],[.2,-16],[.38,-8],[.5,-46],[.62,-44],[.82,-10],[1,0]),l=kf(u,[0,0],[.12,34],[.26,14],[.38,0],[.5,-18],[1,0]);if(h==='yotsu')mr*=.4;mz+=(h==='hito'?3:0)*sin(clamp(mr,0,90)*D2);for(const n of['armL','armR','wingL','wingR'])this.r(n,q);this.r('legL',l);this.r('legR',-l*.6);this.r('head',hd)}
  else if(a==='annai'){k=60;const w=this.ashi_;mz=w.y;this.r('head',-4+3*w.b,-4*w.s,2*w.s);this.r('armL',34*w.s-8,12);this.r('armR',-34*w.s-8,-12);le=7*w.v;for(const[n,f]of[['legL',w.L],['legR',w.R]]){const p=this.Q[n];p.r[0]=p.w[0]=f[0];p.l=f[1]}}
  else if(a==='kiku'){k=10;this.r('armR',-118+2*b2,0,-34);this.r('armL',-4,7);this.r('head',4+2*b2,0,13);le=3;uz=.15*b2}
  if(a!=='annai')for(const n of['legL','legR'])if(this.Q[n])this.Q[n].l=1;
  if(this.ude&&(a==='tatsu'||a==='tobu'||a==='aruku'))this.r('armR',this.ude[0]+3*b2,this.ude[1]);
  if(this.Q.head)this.Q.head.w[1]+=clamp(look||0,-1.1,1.1);const f=1-Math.exp(-dt*k);for(const p of this.P)for(let i=0;i<3;i++)p.r[i]+=(p.w[i]-p.r[i])*(i===1?min(1,f*.6+.02):f);this.mz+=(mz-this.mz)*f;this.uz+=(uz-this.uz)*f;this.mr+=(mr*D2-this.mr)*f;this.le+=(le*D2-this.le)*f;this.kt+=(kt*D2-this.kt)*f}
 katati(x,z,yaw,u,y=0){const o=[],mid=kake(gyo(x,y,z,0,yaw,0,u*this.s),gyo(0,this.mz,0,this.mr)),up=kake(mid,gyo(0,this.uz,0,this.le,0,this.kt));const M=this.mochi&&{mid,up};for(const p of this.P){const[a,b,c]=p.p,j=kake(p.ashi?mid:up,gyo(p.x,b,c,p.r[0],p.r[1],p.r[2]));if(p.ashi&&p.l&&p.l!==1){j[1]*=p.l;j[5]*=p.l;j[9]*=p.l}if(M)M[p.n]=j;o.push(['n_'+this.k+'_'+p.n,kake(j,[1,0,0,-a,0,1,0,-b,0,0,1,-c])])}if(M)for(const[t,k,m,q]of this.mochi)M[t]&&o.push([k,kake(M[t],m),q]);return o}}
const {sin,cos,abs,max,min,hypot,atan2,exp,floor,ceil,PI}=Math,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>a-TAU*Math.round(a/TAU),HI=(x,y,z)=>{const l=hypot(x,y,z);return[x/l,y/l,z/l]};
/* 形の点の並び。人の子四人と、葉・灯り。粒の一辺＝1 */
const yomi=fetch(new URL('../../../js/kobito.bin?v=1227d',import.meta.url)).then(r=>{if(!r.ok)throw Error('kobito.bin '+r.status);return r.arrayBuffer()});
let J=null;async function kumu(){let b=await yomi;{const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const hn=new DataView(b).getUint32(0,true),B=new Uint8Array(b,4+hn);RT.J=J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hn)));
const V=[],I=[],G={},AO=[.6,.78,.91,1],hex=h=>[0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2);
const kata=(n,f)=>{const s=I.length;f();G[n]=[s,I.length-s]};
const yomu=(out,name,iro,flip,futa)=>kata(out,()=>{const[st,m,lx,ly,lz]=J.idx[name],ana=new Set;for(let j=st;j<st+m;j++){const o=j*6,dr=B[o+3],ao=B[o+4],ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,h=iro(J.pal[B[o+5]],B[o],B[o+1],B[o+2]);if(!h){if(futa&&B[o+1]==11)ana.add(B[o]+','+B[o+2]);continue}const c=hex(h),q=V.length/9,a4=[],f=.97+((B[o]*7+B[o+1]*13+B[o+2]*5)%7)*.01;
  for(let e=0;e<4;e++){const r=[B[o],B[o+1],B[o+2]],a=ao>>(e*2)&3,n=[0,0,0];r[ax]+=sg;r[u]+=e==1||e==2?1:0;r[t]+=e>1?1:0;n[ax]=sg?1:-1;let X=r[0]+lx;if(flip){X=1-X;n[0]*=-1}a4.push(a);const g=AO[a]*f;V.push(X,r[1]+ly,r[2]+lz,...n,c[0]*g,c[1]*g,c[2]*g)}
  I.push(...(a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3]).map(e=>q+e))}
  for(const e of ana){const[x,z]=e.split(',').map(Number),q=V.length/9,c=hex(futa);for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]])V.push(x+a+lx,11+ly,z+b+lz,0,1,0,...c);I.push(q,q+1,q+2,q,q+2,q+3)}});
const FC=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
const hako=(out,l)=>kata(out,()=>{for(const[x,y,z,w,h,d,co]of l){const c=hex(co),p=[x,y,z],s=[w,h,d];for(const[ax,sg]of FC){const u=(ax+1)%3,t=(ax+2)%3,q=V.length/9;for(let e=0;e<4;e++){const r=[...p],n=[0,0,0];if(sg>0)r[ax]+=s[ax];if(e==1||e==2)r[u]+=s[u];if(e>1)r[t]+=s[t];n[ax]=sg;V.push(...r,...n,...c)}I.push(q,q+1,q+2,q,q+2,q+3)}}});
const ERI='1d4a42',KINARI='efe4d0',HADA=new Set(['f6cca2','f09c84','dea87e']),ME='1e2a30';
const HITO={
 megane:{moto:'konomi',kami:()=>'2d2a30',fuku:'c99a4a'},
 mimi:{moto:'tsugi',kami:()=>'6b432b',fuku:'44648c'},
 akari:{moto:'tane',kami:()=>'8a5a34',fuku:'c4643f'}};
for(const k in HITO){const h=HITO[k],m='n_'+h.moto+'_',top=J.idx[m+'body'][6]-1;RT.nk[k]=J.nk[h.moto];
 const kc=J.pal.at?null:null,cnt={};{const[s,n]=J.idx[m+'head'];for(let j=s;j<s+n;j++){const c=J.pal[B[j*6+5]];if(!HADA.has(c)&&c!=ME)cnt[c]=(cnt[c]||0)+1}}const kami=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
 yomu('n_'+k+'_head',m+'head',(c,x,y)=>(h.musubi&&y>10)||c=='c0543c'||c=='f6f0ea'?null:c==kami?h.kami(y):c==ME?(h.me?h.me[y==4?0:1]:c):HADA.has(c)?c:ERI,false,h.musubi&&h.kami(10));
 yomu('n_'+k+'_body',m+'body',(c,x,y)=>HADA.has(c)?c:y>=top-(top>4?1:0)?ERI:h.fuku);
 const ude=(c,x,y)=>HADA.has(c)?c:(y==1||(k=='aoi'&&y>=5))?ERI:h.fuku;yomu('n_'+k+'_armR',m+'armR',ude);yomu('n_'+k+'_armL',m+'armR',ude,true);
 for(const s of['legL','legR'])yomu('n_'+k+'_'+s,m+s,(c,x,y)=>k=='aoi'?'26282a':y<1?'2a2522':'4a4640')}
/* 節（ふし）：板と木目を見る子。色も形ももとのまま */
RT.nk.fushi=J.nk.fushi;for(const q of['head','body','armL','armR','legL','legR'])yomu('n_fushi_'+q,'n_fushi_'+q,c=>c);
const KU='39434b',kake1=(x,y,z)=>[[x,y,z,3.4,.5,.5,KU],[x,y+2.6,z,3.4,.5,.5,KU],[x,y,z,.5,3.1,.5,KU],[x+2.9,y,z,.5,3.1,.5,KU]];
hako('megane',[...kake1(-3.2,14.6,6.1),...kake1(.8,14.6,6.1),[-.2,16,6.1,1.4,.5,.5,KU],[-5.4,16.6,.5,.5,.6,5.9,KU],[5.9,16.6,.5,.5,.6,5.9,KU]]);
hako('phone',[[-6.2,17,-.6,.9,7,1.6,KINARI],[6.3,17,-.6,.9,7,1.6,KINARI],[-6.2,23.6,-.6,13.4,1,1.6,KINARI],[-7,13.4,-1.9,1.9,5,4.2,KINARI],[6.1,13.4,-1.9,1.9,5,4.2,KINARI],[-7.3,14.6,-.9,.4,2.6,2.2,'3fa087'],[7.9,14.6,-.9,.4,2.6,2.2,'3fa087']]);
hako('lantern',[[-1.5,-6,-1.5,3,.6,3,KU],[-1.1,-5.4,-1.1,2.2,2.8,2.2,'ffd98a'],[-1.5,-2.6,-1.5,3,.6,3,KU],[-.8,-2,-.8,1.6,.6,1.6,KU],[-.2,-1.4,-.2,.4,1.6,.4,KU]]);
kata('ha',()=>{const nx=64,nz=8,q=V.length/9,S=2*nz+1,c=hex('b9835f');for(let i=0;i<=nx;i++)for(let j=-nz;j<=nz;j++){const u=i/nx,v=j/nz,a=Math.abs(v),e=u<.1?0:(u-.1)/.9,h=e<=0?0:Math.pow(Math.sin(Math.PI*Math.pow(e,.68)),.85)*.2,w=(h*(1+.09*((e*15)%1)*(e<.97?1:0)))+.007,f=(e*8-a*1.7+20)%1,m=j===0||e<=0?.62:f<.2&&a<.94?.76:1,s=m*(.93+.12*Math.sin(u*11+v*4)+(a>.85?-.1:0));V.push(u-.5,.07*v*v*(h>0?1:0)-.22*(u-.5)**2+.03*Math.sin(u*7)*v,v*w,-(u-.5)*.4,1,-v*.4,c[0]*s,c[1]*s,c[2]*s)}for(let i=0;i<nx;i++)for(let j=0;j<S-1;j++){const a=q+i*S+j;I.push(a,a+1,a+S,a+1,a+S+1,a+S)}});
hako('sao',[[0,0,0,1,1,1,'8a6a44']]);kata('yuka',()=>{const q=V.length/9;for(const[x,y]of[[0,0],[1,0],[1,1],[0,1]])V.push(x,y,0,0,1,0,0,0,0);I.push(q,q+1,q+2,q,q+2,q+3)});
return{V:new Float32Array(V),I:new Uint32Array(I),G}}
class Hito{constructor(k,u,dan,o={}){Object.assign(this,o);this.k=k;this.u=u;this.dan=dan;this.i=0;this.ko=new Ko(k);[this.x,this.z]=dan[0].p;this.y=o.y||0;this.yaw=dan[0].yaw||0;this.ph=Math.random();if(k=='akari')this.ko.ude=[-72,0];this.owari=dan.at(-1).t+(dan.at(-1).ma||6)}
 step(t,dt){const d=this.dan;t%=this.owari;if(t<this.mt){this.i=0}this.mt=t;while(this.i<d.length-1&&t>=d[this.i+1].t)this.i++;const a=d[this.i];let act=a.a||'tatsu',want=a.yaw??this.yaw;
  if(a.to){const v=a.v||.35,dx=a.to[0]-this.x,dz=a.to[1]-this.z,l=Math.hypot(dx,dz);if(l>v*dt*1.5){this.x+=dx/l*v*dt;this.z+=dz/l*v*dt;want=Math.atan2(dx,dz);this.ph+=v*dt/(this.u*RT.nk[this.k].L*2.5)}else act=a.ato||'tatsu'}
  let dy=want-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw+=dy*Math.min(1,dt*8);this.ko.pose(dt,act,t-a.t,this.ph,a.look||0)}
 katati(){const l=this.ko.katati(this.x,this.z,this.yaw,this.u,this.y),f=n=>l.find(p=>p[0]=='n_'+this.k+'_'+n)?.[1];if(this.k=='megane')l.push(['megane',f('head')]);if(this.k=='mimi')l.push(['phone',f('head')]);
  if(this.k=='akari'&&!this.te0){const m=f('armR'),h=J.idx.n_tane_armR,X=h[2]+h[5]/2,Y=h[3]+.2,Z=h[4]+h[7]/2,p=[0,1,2].map(r=>m[r*4]*X+m[r*4+1]*Y+m[r*4+2]*Z+m[r*4+3]);l.push(['lantern',gyo(p[0],p[1],p[2],0,this.yaw,0,this.u*.62)])}
  return l}}
class Mono{constructor(n,u,f){this.n=n;this.u=u;this.f=f}step(t){this.t=t}katati(){return[[this.n,gyo(...this.f(this.t||0))]]}}
function wacha({cx,cz,w,u,hata=['megane','mimi'],mawari=[],ha=1,d=u*26}){
 const g=u*26.5,V=u*24,x0=cx-w,xm=cx-w*.05,x1=cx+w*.8,Ts=.4,Ta=Ts+(xm-x0)/V,Tb=Ta+4.3,Tc=Tb+(x1-xm)/V,Td=Tc+2.4,Te=Td+3.6,T=Te+(x1-x0)/(V*1.5)+.6;
 const ryo=q=>new Hito(hata[q],u,[{t:0,p:[x0-q*g,cz],yaw:1.4,a:'mochiage'},{t:Ts,to:[xm-q*g,cz],v:V,a:'hakobu',ato:'mochiage'},q?{t:Ta,a:'korobu',yaw:1.2}:{t:Ta,a:'tobu',yaw:-1.1},{t:Ta+2.7,a:'mochiage',yaw:q?1.3:-1.3},{t:Tb,to:[x1-q*g,cz],v:V,a:'hakobu',ato:'mochiage'},{t:Tc,a:'mochiage',yaw:.2},{t:Td,a:'odoru',yaw:q?.5:-.5},{t:Te,to:[x0-q*g,cz],v:V*1.5,a:'hakobu',ato:'mochiage',ma:T-Te}]);
 const m=ryo(0),n=ryo(1),L=[m,n];
 if(ha)L.push(new Mono(ha===1?'ha':ha,0,t=>{t%=T;const a=t>Ta&&t<Ta+2.7?clamp((t-Ta)/.3,0,1)*clamp((Ta+2.7-t)/.35,0,1):t>Td&&t<Te?clamp((t-Td)/.4,0,1)*clamp((Te-t)/.4,0,1):0,b=t>Tc&&t<Td?Math.abs(Math.sin((t-Tc)*5.4))*u*4:0;return[(m.x+n.x)/2,u*(24.4-22.6*a)+b,(m.z+n.z)/2+a*u*13,.55*(1-a),a*.5,.04*Math.sin(t*9)*(1-a),u*38]}));
 mawari.forEach(([k,x,z],i)=>{const s=i%2?-1:1,r=w*.55,Z=z??cz,yo=i?xm+g*1.5:xm-g*2.4,F=V*2.6;
  L.push(new Hito(k,u,i?[{t:0,p:[x,Z],yaw:.2,a:'odoru'},{t:1.6,to:[x-r,cz-d],v:F,a:'hashiru',ato:'tobu'},{t:Ta*.62,to:[x,Z],v:F,a:'hashiru',ato:'aizu',yaw:-1},{t:Ta+.3,to:[yo,cz+d*.4],v:F,a:'hashiru',ato:'nozoku'},{t:Ta+2.6,a:'tobu',yaw:-.6},{t:Tb,to:[x1+g*1.1,cz-d*.5],v:F*.55,a:'hashiru',ato:'aizu',yaw:-1.2},{t:Tc,a:'banzai',yaw:0},{t:Td,a:'odoru',yaw:.3},{t:Te+.3,to:[cx-w*.3,cz+d*.8],v:F,a:'hashiru',ato:'haneru'},{t:Te+1.9,to:[x,Z],v:F,a:'hashiru',ato:'tefuri',yaw:0,ma:Math.max(.5,T-Te-1.9)}]
   :[{t:0,p:[x,Z],yaw:.1,a:'tefuri'},{t:2.2,a:'aizu',yaw:-.9},{t:Ta+.2,to:[yo,cz+d*.5],v:F,a:'hashiru',ato:'nozoku',yaw:.9},{t:Ta+2.6,a:'banzai',yaw:.2},{t:Tb,to:[x,Z],v:F*.8,a:'hashiru',ato:'aizu',yaw:-.8},{t:Tc,a:'banzai',yaw:0},{t:Td,a:'odoru',yaw:-.3},{t:Te,a:'tefuri',yaw:.1},{t:Te+2,a:'tobu',yaw:-.5,ma:Math.max(.5,T-Te-2)}]))});
 return L}
/* その地点・その時刻の光の表（nodes.json の lt）を、時刻と進みでまぜる */
export function hikari(N,T,h,n,m,k){
 const q=(x,t)=>N[t?x+'_'+t:x]?.lt,one=x=>{let a=0;while(a<T.length-2&&h>T[a+1][1])a++;const p=q(x,T[a][2]),r=q(x,T[a+1][2]),f=ss(T[a][1],T[a+1][1],h);return p&&r?p.map((v,i)=>v+(r[i]-v)*f):q(x,'')};
 const a=one(n),b=m&&m!==n?one(m):a;return a&&b?a.map((v,i)=>v+(b[i]-v)*k):a||b||null}
/* 地点の距離の画を引く：向き → [距離, 種類] */
const hiku=(d,az,el)=>{const P=d.px,g=az-d.yaw,i=(min(P.height-1,max(0,(.5-el/PI)*P.height)|0)*P.width+(((.5-g/TAU)%1+1)%1*P.width|0))*4,k=(P.data[i]*256+P.data[i+1])/65534;return[k>1?1e4:.005*exp(k*11.28978),Math.round(P.data[i+2]/16)]};
/* 日が当たるか（0〜1）：足もとから頭までの点から、日の方へたどり、途中に家や岩があるかを見る。枝葉の木もれ日は、景色の表（lt）の割合にまかせる */
function hinata(d,x,y,z){const al=d.sn[0]*D2,az=d.sn[1]*D2,u=[sin(az)*cos(al),cos(az)*cos(al),sin(al)];let s=0,n=0;
 for(const q of[.06,.22,.38])for(const e of[-.08,.08]){const ox=x+cos(az)*e-d.p[0],oy=y-sin(az)*e-d.p[1],oz=z+q-d.p[2];let v=1;for(let t=.2;t<90;t*=1.1){const a=ox+u[0]*t,b=oy+u[1]*t,c=oz+u[2]*t,r=hypot(a,b,c),[f,k]=hiku(d,atan2(-a,b),Math.asin(c/r));if(f<r*.985-.05&&r-f<1.2+.3*r&&!(1<<k&2496)){v=0;break}}s+=v;n++}return s/n}
/* 地面の高さ：立つ所へ目を落とした先の、五点のまん中。草の葉先などで大きく外れたら、もとの高さ */
function jimen(d,x,y,z0,yu=.22){const L=[];for(const[e,f]of[[0,0],[-.07,0],[.07,0],[0,-.07],[0,.07]]){const a=x+e-d.p[0],b=y+f-d.p[1],r=hypot(a,b);if(r<.8)continue;let z=z0;for(let i=0;i<3;i++){const el=atan2(z-d.p[2],r),[t]=hiku(d,atan2(-a,b),el);if(t>60||abs(t*cos(el)-r)>.45)break;z=d.p[2]+t*sin(el)+(r-t*cos(el))*.04}if(abs(z-z0)<yu)L.push(z)}if(L.length<3)return z0;L.sort((p,q)=>p-q);return L[L.length>>1]}

/* かけ足：着いている足は、地面の同じ所にとどまる。一周の長さ Λ は速さで決まり、足の届く分より長ければ、残りは両足が浮く */
 function ayumi(q,v,dt){const u=q.u,l=RT.nk[q.k].L*u,La=mix(.17,.36,ss(.15,1.1,v)),c=min(.58*La,2*l*.72),b=c/La;q.ph=(q.ph+v*dt/La)%1;const w={v:min(1,v/1.1),s:sin(q.ph*TAU),b:abs(cos(q.ph*TAU))},T=La/max(v,.05),fl=max(0,(.5-b))*T,hop=min(.028,9.8*fl*fl/8);
  /* 浮いている間の高さは、落ちる物の式のまま */const h=q.ph%.5;w.y=(h>b?hop*4*((h-b)/(.5-b))*(1-(h-b)/(.5-b)):-.10*l*sin(h/b*PI))/u;
  const ashi=p=>{p=(p%1+1)%1;let z,y=0;if(p<b)z=c/2-p/b*c;else{const e=(p-b)/(1-b),k=e*e*(3-2*e);z=-c/2+c*k;y=(.30+.25*w.v)*l*sin(e*PI)}const H=l+w.y*u-y;return[-atan2(z,H),hypot(z,H)/l,p<b]};w.L=ashi(q.ph);w.R=ashi(q.ph+.5);q.ko.ashi_=w;return w}

const VS=`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform vec4 m[3],S[3],yu;uniform mat3 V;uniform vec3 E;uniform vec2 tn;uniform vec4 mado;uniform highp int k;uniform float gy;out vec3 vc,vl,vw,va;
void main(){vec4 p=vec4(a,1.);vec3 w=k==2?vec3(mix(yu.x,yu.y,a.x),gy,mix(yu.z,yu.w,a.y)):vec3(dot(m[0],p),dot(m[1],p),dot(m[2],p));vc=c;vl=n;vw=w;va=a;
if(k==1){vec4 q=vec4(w,1.);gl_Position=vec4(dot(S[0],q),dot(S[1],q),dot(S[2],q),1.);return;}
vec3 q=V*(w-E);float Z=-q.z;vec2 o=q.xy/tn;/* mado＝画面のうち、この一枚に描く窓 */o=k==2?o:o*mado.xy+mado.zw*Z;gl_Position=vec4(o,Z*1.004-.1,Z);}`;
const FS=C=>`#version 300 es
precision highp float;precision highp sampler2D;in vec3 vc,vl,vw,va;uniform vec4 m[3],S[3];uniform vec3 L,Ts,Tk,kK,ho,E;uniform float al,hh,fuka,hi_,em,sk,kan;uniform highp int k;uniform vec4 as[12],ob;uniform sampler2D T;out vec4 o;${C}
vec3 iti(vec3 w){vec4 q=vec4(w,1.);return vec3(dot(S[0],q),dot(S[1],q),dot(S[2],q))*.5+.5;}
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
const vec2 K[12]=vec2[12](vec2(-.33,-.41),vec2(-.84,-.07),vec2(-.70,.46),vec2(-.20,.62),vec2(.96,-.19),vec2(.47,-.48),vec2(.52,.77),vec2(.19,-.89),vec2(.51,.06),vec2(-.32,-.93),vec2(.09,.12),vec2(-.79,-.60));
void main(){if(k==1){o=vec4(1.);return;}
if(k==2){/* 地面：日の影（遠いほどぼける）と、足もとの接したかげ */float a=0.;if(al>.01){vec3 q=iti(vw);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float n=0.,d=0.;for(int i=0;i<12;i++){float z=textureLod(T,q.xy+K[i]*.03/hh,0.).r;if(z<q.z-.0006){n++;d+=q.z-z;}}
 if(n>.5){d=d/n*fuka;float R=clamp(d*.022,.0025,.02)/hh,f=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,c=cos(f),s=sin(f);for(int i=0;i<12;i++)a+=step(textureLod(T,q.xy+mat2(c,s,-s,c)*K[i]*R,0.).r,q.z-.0006);a=a/12.*al;}}}
 float t=0.;for(int i=0;i<12;i++){if(as[i].w<=0.)continue;vec2 v=(vw.xz-as[i].xy)/as[i].z;t=max(t,as[i].w*exp(-dot(v,v)));}
 o=vec4(mix(vec3(1.),kK,a)*(1.-t*vec3(1.,.97,.93)),1.);return;}
/* 粒：面ごとに半分の升まで刻み、升のふちで面の向きを丸める。遠くて升が画素より細かい時は、丸めもみぞも消す（ちらつかない） */
vec3 n=vl,p=va*2.,f=fract(p+1e-4)-.5,w=fwidth(p);float px=max(w.x,max(w.y,w.z)),na=(1.-smoothstep(.22,.62,px))*kan;vec3 e=smoothstep(.30,.5,abs(f))*sign(f)*(1.-abs(n));float mz=smoothstep(.40,.5,max(max(abs(f.x)*(1.-abs(n.x)),abs(f.y)*(1.-abs(n.y))),abs(f.z)*(1.-abs(n.z))));
n=normalize(n+e*.75*na);vec3 N=normalize(vec3(dot(m[0].xyz,n),dot(m[1].xyz,n),dot(m[2].xyz,n)));float g=h1(floor(p-vl*.5)+.5);
vec3 c=vc*(1.+(g-.5)*.16*kan)*(1.-.30*mz*na),q=iti(vw+N*.004);float a=0.;if(sk>.01){for(int i=0;i<8;i++)a+=step(q.z-.0016,textureLod(T,q.xy+K[i]*.003/hh,0.).r);a/=8.;}
float d=max(dot(N,L),0.)*a*hi_*sk,y=N.y*.5+.5,ne=.60+.40*smoothstep(0.,.10,vw.y-ob.y);
/* 光：Ts＝日の光、Tk＝空の光（どちらも、その地点の画の白い面から読んだ値）、ho＝日の当たった地面の照り返し */
vec3 v=c*(Ts*d+(Tk*(.42+.70*y)+ho*(1.-y)*(.3+.7*hi_))*ne);vec3 H=normalize(L+normalize(E-vw));v+=Ts*d*pow(max(dot(N,H),0.),26.)*.10;
vec3 r=pow(max(v,vec3(0.)),vec3(.4545));vec2 fc=gl_FragCoord.xy+ob.zw;float D=length(vw-E);r=mix(r,vec3(1.,.86,.55)*(.55+.6*c),em);
vec3 u=look(r,D,fc);if(mode==4&&lamp.z>=0.&&xk>0.){vec3 z=vec3(ho_l.x-vw.x,-(ho_l.z-vw.z),ho_l.y-vw.y);u+=pow(max(c,vec3(0.)),vec3(.4545))*HIC*(1.-exp(-akari(z)*muki(z,vec3(N.x,-N.z,N.y))*.85))*xk;u=mix(u,mix(u*.8,vec3(1.,.90,.68),smoothstep(.35,.6,c.r)),em*xk);}
o=vec4(clamp(u,0.,1.),1.);}`;
const VU=`#version 300 es
uniform vec4 r;out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);v=p*r.zw;gl_Position=vec4(-1.,-1.,0.,1.)+vec4((r.xy+p*r.zw)*2.,0.,0.);}`,FU=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 z;in vec2 v;out vec4 o;void main(){o=texture(T,v*z);}`;

/* ---------- ことば：頭の真上からの細い線と、そのわきの明朝。一度に一人だけ ---------- */
/* mimi＝音、megane＝近くで見る、fushi＝木と板、akari＝日と影。どの町の外でも確かめられることだけを書く */
const KOTO={machi:{mimi:['砂の上では、足音がすぐに消える。\n歩いた数を、耳は覚えていない。','波が見えない角でも、波は聞こえる。\n耳には、壁の向こう側がある。','同じ間隔の波は、続かない。\n三つ数えて、四つ目を待つ。'],
  megane:['砂は、近づくと一色ではない。\n白い粒のとなりに、黒い粒がある。','影のふちは、ぼけている。\n離れたものの影ほど、やわらかい。'],
  fushi:['節は、枝の付け根のあと。\n柱のなかで、木はまだ枝をのばす。','板の縞は、一年ごとの幅。\n広い年も、せまい年も、ならんでいる。'],
  akari:['影は、北へのびている。\n空を見なくても、日のありかが分かる。','立ち止まっているあいだに、\n影は、すこしだけ動いた。']},
 hama:{mimi:['町の音がうしろへ退き、\n海が、左右にひろがる。','引く波は、寄せる波より低くうなる。\n二つで、ひとつの波。'],megane:[],fushi:[],akari:[]},
 hashi:{mimi:['板の下で、水が杭に当たる。\n見えない水面を、音がたどる。','目を閉じると、海が近くなる。\n距離は、変わっていない。','歩くと、板が鳴る。\n止まると、水が鳴る。'],
  fushi:['この板にも、節がある。\n海の上に、森のかたちが残っている。','潮にさらされた木は、灰色になる。\n削れば、なかはまだ木の色。'],megane:[],akari:[]}};
KOTO.hama.fushi=KOTO.machi.fushi;KOTO.hama.megane=KOTO.machi.megane;KOTO.hama.akari=KOTO.machi.akari;
function koe(){const st=document.createElement('style');st.textContent='#koe{position:absolute;left:0;top:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .22s;will-change:transform}#koe.on{opacity:1}#koe i{position:absolute;left:-.75px;bottom:0;width:1.5px;height:var(--h);background:#fffdf7;box-shadow:0 0 3px rgba(4,9,11,.75);transform:scaleY(0);transform-origin:50% 100%;transition:transform .25s cubic-bezier(.22,.61,.36,1)}#koe.on i{transform:none}#koe p{position:absolute;left:13px;bottom:calc(var(--h) - 1.45em);transform:translateY(calc(100% - 1.45em));margin:0;width:max-content;white-space:pre-line;color:#fffdf7;font:600 19px/1.7 "Shippori Mincho","Kobit Mincho","Hiragino Mincho ProN",serif;letter-spacing:.05em;text-shadow:0 0 1.5px #04090b,0 0 3px #04090b,0 0 7px rgba(4,9,11,.95),0 0 16px rgba(4,9,11,.85),0 0 30px rgba(4,9,11,.55);opacity:0;filter:blur(3px);transition:opacity .45s .12s,filter .5s .12s}#koe.on p{opacity:1;filter:none}#koe.l p{left:auto;right:13px;text-align:left}@media(max-width:700px){#koe p{font-size:16.5px;letter-spacing:.03em}}@media(prefers-reduced-motion:reduce){#koe *{transition:none!important}}';document.head.append(st);
 const e=document.createElement('div');e.id='koe';e.setAttribute('aria-live','polite');e.innerHTML='<i></i><p></p>';{const c=document.querySelector('#gl');c?c.after(e):(e.style.cssText='position:fixed;z-index:29',document.body.append(e))}const p=e.lastChild;let w=0,h=0,owari=0,dare=null;
 return{get dare(){return dare},iu(q,s,now,n,q0=innerWidth/2){if(!s)return;dare=q;p.textContent=s;w=p.offsetWidth;/* せまい画面で左右どちらにも入らない時は、読点でも折る */if(max(q0,innerWidth-q0)-13-14<w){p.textContent=s.replace(/、(?!\n)/g,'、\n');w=p.offsetWidth}h=p.offsetHeight;owari=now+(n||2200+s.length*95);e.classList.remove('on');e.offsetWidth;e.classList.add('on')},yame(){if(!dare)return;dare=null;e.classList.remove('on')},
  oku(x,y,now){if(!dare)return;if(now>owari||x==null){this.yame();return}const W=innerWidth,sp=W<=700,m=sp?14:24,H=max(sp?52:60,h+(sp?16:26));/* 右に入らなければ左、どちらにも入らなければ、画面のふちまで寄せる */const l=x+13+w>W-m&&x-13-w>=m,dx=l?0:min(0,W-m-(x+13+w));e.classList.toggle('l',l);e.style.setProperty('--h',H+'px');p.style.marginLeft=dx+'px';e.style.transform=`translate(${x.toFixed(1)}px,${max(H+(sp?96:72),y).toFixed(1)}px)`}}}

/* 島の全体の頁（shima.html）の案内役も、同じ形と足を使う */
export {kumu,Ko,RT,ayumi,koe};

const U0=.0163;/* 粒ひとつ＝16 mm。ミミの背は、およそ 41 cm */
export function make(gl,base,COLOR=''){
 const s={t:0,on:false,scr:null,li:null,hv:1,hn:null,hq:0,warm:0,tool:null},api={s,ok:false,hi:null,ready:null,H:()=>undefined,draw,use(k){s.tool=k;if(k){K.yame();s.mu=0}s.kt=0},greet,react(){mane('kiku',3.4)},time(){mane('bonyari',1.6)},lookAt(x,y){const p=saki(x,y);if(p){s.mi=p;s.mt=1.8}},reach(x,y){this.lookAt(x,y);mane('nozoku',1.8)},hit};
 let P,Q,U,W_,va,G,ta,fb,MS=null,GR=null,last=0,cam=null,K=koe(),mei=null;const KG=innerWidth<700?1024:1280,m9=new Float32Array(9),A12=new Float32Array(48);
 const cs=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},link=(a,b)=>{const p=gl.createProgram();for(const q of[cs(gl.VERTEX_SHADER,a),cs(gl.FRAGMENT_SHADER,b)])gl.attachShader(p,q);gl.linkProgram(p);return p};
 let C=COLOR;if(!/uniform int mode\b/.test(C))C='uniform int mode;'+C;if(!/uniform float[^;]*\bxk\b/.test(C))C='uniform float xk;'+C;if(!/vec3 look\(/.test(C))C+='vec3 look(vec3 c,float d,vec2 f){return c;}';if(!/float akari\(/.test(C))C+='uniform vec4 lamp;const vec3 HIC=vec3(1.05,.735,.42);float akari(vec3 e){return 0.;}float muki(vec3 e,vec3 n){return 0.;}';
 P=link(VS,FS(C+'uniform vec3 ho_l;'));Q=link(VU,FU);
 const uni=p=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('annai '+gl.getAttachedShaders(p).map(q=>gl.getShaderInfoLog(q)).join('')+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return u};
 api.ready=kumu().then(D=>{U=uni(P);W_=uni(Q);G=D.G;va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,D.V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,D.I,gl.STATIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}gl.bindVertexArray(null);
  ta=gl.createTexture();fb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,ta);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,KG,KG);for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,ta,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);s.on=true;hajime()});
 /* 案内の一人 */
 const g={k:'mimi',u:U0,ko:null,x:0,y:0,z:0,yaw:0,vx:0,vz:0,v:0,ph:0,on:0,act:'tatsu',t:0,look:0,at:0,gy:null,sp:null,step:null};
 /* 道ばたの者：n＝その地点に置く、f＝中の者（x＝右、z＝手前。m） */
 let OKI=[];
 function hajime(){g.ko=new Ko('mimi');const tall=innerWidth<innerHeight,u=U0;
  OKI=[{n:'hito_0',iru:'machi',L:tall?wacha({cx:-.95,cz:-4.6,w:.42,u,hata:['megane','fushi'],mawari:[]}):wacha({cx:-1.05,cz:-3.95,w:.74,u,hata:['megane','fushi'],mawari:[['akari',-2.05,-3.5]]})},
   {n:'hito_4',iru:'machi',L:[new Hito('megane',u,[{t:0,p:[-1.25,-3.1],yaw:.5,a:'nozoku'},{t:7,a:'tatsu',yaw:.9,look:.4},{t:11,a:'nuru',yaw:.4,ma:4}]),new Hito('akari',u,[{t:0,p:[-1.75,-3.5],yaw:.7,a:'bonyari'},{t:6,a:'suwaru',yaw:.5,ma:9}])]},
   {n:'hito_9',iru:'hashi',L:[new Hito('fushi',u,[{t:0,p:[-.47,-4.3],yaw:2.2,a:'nozoku'},{t:6,a:'suwaru',yaw:1.9,look:.3},{t:15,a:'tatsu',yaw:.6,ma:4}])]}];
  if(still)for(const o of OKI)for(let i=0;i<50;i++)for(const q of o.L)q.step(i*.05,.05)}
 function mane(a,n){s.ma=a;s.mu=n}
 const saki=(x,y)=>{if(!cam)return null;const R=cam.R,d=[0,1,2].map(i=>R[i]*x*cam.tn[0]+R[3+i]+R[6+i]*y*cam.tn[1]),t=d[2]<-.02?min(9,(cam.E[2]-g.y)/-d[2]):9;return[cam.E[0]+d[0]*t,-(cam.E[1]+d[1]*t)]};
 const uts=(x,y,z)=>{const E=cam.E,R=cam.R,a=x-E[0],b=-z-E[1],c=y-E[2],f=a*R[3]+b*R[4]+c*R[5];return f<.2?null:[(a*R[0]+b*R[1]+c*R[2])/f/cam.tn[0],(a*R[6]+b*R[7]+c*R[8])/f/cam.tn[1],f]};
 const atama=q=>q.k==='fushi'?23.5:q.k==='akari'?16.5:q.k==='megane'?25:26;
 /* 押した所に、だれかいるか。小さいので、指の幅（44px）まで広げて受ける */
 let sawari=null;function hit(x,y){sawari=null;let b=1e9;for(const q of mieru()){const p=uts(q.X,q.Y+q.u*atama(q)*.5,q.Z);if(!p)continue;const h=q.u*atama(q)/p[2]/cam.tn[1]*.5,dx=abs(x-p[0])*innerWidth/2,dy=abs(y-p[1])*innerHeight/2,r=max(24,h*innerHeight*.5+10);if(dx<max(24,r*.7)&&dy<r&&dx+dy<b){b=dx+dy;sawari=q}}return!!sawari}
 const mieru=()=>[g,...OKI.flatMap(o=>o.mie?o.L.filter(q=>q instanceof Hito):[])].filter(q=>q.X!=null);
 function greet(t){const q=sawari||g;if(q===g)mane('tefuri',1.7);else q.sawa=1.1;s.toi=q;if(!s.tool)s.sugu=1}
 /* app.js が「碧」の名で出す問いは、欄に出さず、頭の上の線で言う */
 const say=document.querySelector('#fr'),sT=document.querySelector('#sayT'),sL=document.querySelector('#sayL');
 if(say&&sT&&sL)new MutationObserver(()=>{if(sT.textContent!=='碧')return;const t=sL.textContent;say.hidden=true;sT.textContent='';sL.textContent='';if(!t||s.tool)return;const q=s.toi||g;s.toi=null;iu(q,q===g?t.replace(/、(?=.{5})/,'、\n'):kotoba(q))}).observe(sT,{childList:true,characterData:true,subtree:true});
 const n_={};let ba='machi';const kotoba=q=>{const L=KOTO[q.iru||ba]?.[q.k]||[];if(!L.length)return'';const k=(q.iru||ba)+q.k;return L[(n_[k]=(n_[k]??-1)+1)%L.length]};
 const iu=(q,t)=>{if(!t)return;{const p=cam&&q.X!=null&&uts(q.X,q.Y,q.Z);K.iu(q,t,performance.now(),0,p?(p[0]+1)/2*innerWidth:innerWidth/2)}s.tugi=s.t+(2.2+t.length*.095)+4.5;s.mae_=q};
 /* 話す番：立ち止まって少ししたら、見えている者のうち、いま話した者でない一人が */
 function hanasu(st){if(s.tool||st.walk||still&&s.t<1||document.querySelector('#menu:not([hidden]),#about:not([hidden])')||say&&!say.hidden&&say.offsetHeight){if(!st.walk||s.tool)K.dare&&(s.tool||say&&!say.hidden)&&K.yame();s.tugi=max(s.tugi||0,s.t+(s.on2?1.6:2.4));return}s.on2=1;if(s.t<(s.tugi??6.2)||K.dare)return;/* はじめの案内の字と重ねない */document.querySelector('#hint')?.classList.add('off');
  const L=mieru().filter(q=>{const p=uts(q.X,q.Y+q.u*26,q.Z);return p&&abs(p[0])<.92&&p[1]>-.95&&p[1]<.7&&p[2]<9&&KOTO[q.iru||ba]?.[q.k]?.length}),M=L.filter(q=>q!==s.mae_),q=(M.length?M:L)[Math.random()*(M.length||L.length)|0];if(q)iu(q,kotoba(q));else s.tugi=s.t+2}
 let dT=0;setInterval(()=>{if(performance.now()-dT>240)K.yame()},200);

 /* 行き先が近すぎて、道具の列の下にかくれる時は、少し先へ（そこがふさがっていれば、左右へ少しずらして）。その地面が見えている時だけ */
 function saki_(st,m,D0){const E=st.E,ax=st.A[0]-E[0],ay=st.A[1]-E[1],dA=hypot(ax,ay),d=st.dp,h=E[2]-st.A[2],D=max(D0,min(6,h/(st.tn[1]>.6?.51:.40)));if(dA*m>=D-.02||!d?.px||h<1.3)return[ax*m,ay*m,st.A[2]];const mi=uts(st.A[0],st.A[2],-st.A[1]),na=mi&&abs(mi[0])<.8;for(const q of[1,.86,.74])for(const w of[0,.14,-.14,.28,-.28,.42,-.42]){const k=q*D/dA;if(k<=m)continue;const x=(ax*cos(w)-ay*sin(w))*k,y=(ax*sin(w)+ay*cos(w))*k,g=jimen(d,E[0]+x,E[1]+y,st.A[2],.8),X=E[0]+x-d.p[0],Y=E[1]+y-d.p[1],z=g-d.p[2],r=hypot(X,Y,z),[t]=hiku(d,atan2(-X,Y),Math.asin(z/r)),[f]=hiku(d,atan2(-X,Y),atan2(z+.35,hypot(X,Y))),e=na&&uts(E[0]+x,g,-(E[1]+y));if(na&&!(e&&abs(e[0])<.72))continue;if(abs(t-r)<.3&&f>r-.2)return[x,y,g]}return[ax*m,ay*m,st.A[2]]}
 function aruku(st,dt){const E=st.E,tall=innerWidth<innerHeight,o=saki_(st,tall?.84:1,tall?3.05:2.9),tx=E[0]+o[0],tz=-(E[1]+o[1]);let vx=0,vz=0;
  if(!g.on||hypot(tx-g.x,tz-g.z)>6){g.x=tx;g.z=tz;g.vx=g.vz=0;g.on=1;g.tx=tx;g.tz=tz;g.yaw=atan2(E[0]-tx,-E[1]-tz)+.35;g.gy=null}
  if(dt>0){const f=1-exp(-dt*9);g.ax=mix(g.ax||0,clamp((tx-g.tx)/dt,-3,3),f);g.az=mix(g.az||0,clamp((tz-g.tz)/dt,-3,3),f);g.tx=tx;g.tz=tz}
  /* 見る人が歩き出すと、先に立って進み、止まると、着いてから振り向く */const ex=tx-g.x,ez=tz-g.z,l=hypot(ex,ez),go=st.walk||l>.10;if(go&&l>.004){vx=(g.ax||0)+ex*3.2;vz=(g.az||0)+ez*3.2;const v=hypot(vx,vz),M=2.1;if(v>M){vx*=M/v;vz*=M/v}}
  const a=1-exp(-dt*11);g.vx+=(vx-g.vx)*a;g.vz+=(vz-g.vz)*a;g.x+=g.vx*dt;g.z+=g.vz*dt;g.v=hypot(g.vx,g.vz);const ugoku=g.v>.07;
  const mu=atan2(E[0]-g.x,-E[1]-g.z);if(ugoku){g.st=0;let d=wr(atan2(g.vx,g.vz)-g.yaw);g.yaw+=d*(1-exp(-dt*9))}else{g.st=(g.st||0)+dt;const y=s.mt>0&&s.mi?clamp(wr(atan2(s.mi[0]-g.x,s.mi[1]-g.z)-mu),-1.5,1.5):.42*sin(s.t*.21)+.1;g.yaw+=wr(mu+y-g.yaw)*(1-exp(-dt*(g.st>.15?5:0)))}
  s.mt=max(0,(s.mt||0)-dt);s.mu=max(0,(s.mu||0)-dt);let act='tatsu';if(ugoku){act='annai';ayumi(g,g.v,dt)}else if(s.mu>0)act=s.ma;else if(s.tool==='phones')act='kiku';else if(K.dare===g)act='tatsu';else{const c=(s.t*.09)%1;act=still?'tatsu':c<.42?'kiku':c<.62?'tatsu':c<.80?'bonyari':'tatsu'}
  if(act!==g.act){g.act=act;g.at=s.t}g.ko.ude=s.warm>.02&&!ugoku?[-58,-8]:s.warm>.02?[-50,-6]:null;const lk=ugoku?clamp(wr(mu-g.yaw),-.5,.5)*.35:clamp(wr(mu-g.yaw)*.75,-.9,.9)*(act==='kiku'?.35:1);g.ko.pose(dt,act,s.t-g.at,g.ph,lk);if(act==='annai'&&s.warm>.02)g.ko.Q.armR.w=[-58*D2,0,0];
  if(st.dp?.px){s.hq-=dt;if(s.hq<=0){s.hq=.09;s.hv=hinata(st.dp,g.x,-g.z,o[2]);g.gt=jimen(st.dp,g.x,-g.z,o[2])}}const z=g.gt??o[2];g.gy=g.gy==null||abs(z-g.gy)>.6?z:mix(g.gy,z,1-exp(-dt*7));g.y=g.gy;s.hn=s.hn==null?s.hv:mix(s.hn,s.hv,1-exp(-dt*9));g.X=g.x;g.Y=g.y;g.Z=g.z}
 /* 竿の先の灯り。見る人の側に下げるので、炎は顔と地面の両方を照らす */
 function tomosu(dt){s.warm+=((s.tool==='lantern'?1:0)-s.warm)*min(1,dt*(s.tool==='lantern'?14:8));if(s.warm<.01){api.hi=null;s.lp=null;return[]}const fl=still?1:1+.03*sin(s.t*4.4)+.022*sin(s.t*8.9+1.3)+.012*sin(s.t*15.7+.6),y=g.yaw-.62,p=[g.x+sin(y)*.52,g.y+.90+.012*sin(s.t*1.7),g.z+cos(y)*.52];s.lp=s.lp?s.lp.map((v,i)=>mix(v,p[i],1-exp(-dt*(i===1?9:7)))):p;const q=s.lp;api.hi=[q[0],-q[2],q[1],fl];return q}

 const sizes=(w,h)=>{const a=min(gl.drawingBufferWidth,ceil(w/64)*64),b=min(gl.drawingBufferHeight,ceil(h/64)*64);if(MS&&MS.w>=a&&MS.h>=b)return MS;const w1=max(a,MS?.w||0),h1=max(b,MS?.h||0);if(MS){gl.deleteFramebuffer(MS.f);gl.deleteFramebuffer(MS.g);gl.deleteRenderbuffer(MS.c);gl.deleteRenderbuffer(MS.d);gl.deleteTexture(MS.t)}
  const M=MS={w:w1,h:h1,f:gl.createFramebuffer(),g:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer(),t:gl.createTexture()},n=min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,M.f);gl.bindRenderbuffer(gl.RENDERBUFFER,M.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w1,h1);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,M.c);gl.bindRenderbuffer(gl.RENDERBUFFER,M.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w1,h1);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,M.d);
  gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,M.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w1,h1);for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.bindFramebuffer(gl.FRAMEBUFFER,M.g);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,M.t,0);return M};

 function draw(st){if(!s.on)return;const now=performance.now(),dt=min(.05,max(0,st.dt||.0167));dT=now;s.t+=dt;cam={E:st.E,R:st.R,tn:st.tn};const N=window.__ph?.api?.nodes?.();
  if(st.li){const n=st.li.length>9?st.li.length/2:0,h=innerWidth<innerHeight?0:n,l=n?st.li.slice(h,h+n):st.li,f=s.li?1-exp(-dt*12):1;s.li=l.map((v,i)=>mix(s.li?.length===l.length?s.li[i]:v,v,f))}
  aruku(st,dt);const lp=tomosu(dt);ba=N?(()=>{const d=st.dp?.p;return d&&d[0]>12.1?'hashi':d&&d[0]>4.5?'hama':'machi'})():ba;
  const sun=st.dp?.sn||[29.9,169.4],L=HI(sin(sun[1]*D2)*cos(sun[0]*D2),sin(sun[0]*D2),-cos(sun[1]*D2)*cos(sun[0]*D2)),yoru=1-s.warm*.96;
  /* 組：案内の一人と、見える所の道ばたの者。遠い方から描く */
  const KU=[{L:[['g']],q:[g],parts:g.ko.katati(g.x,g.z,g.yaw,g.u,g.y),hv:s.hn??1,gy:g.y}];{const f=KU[0].parts.find(p=>p[0]==='n_mimi_head')[1];KU[0].parts.push(['phone',f]);if(s.lp){const h=KU[0].parts.find(p=>p[0]==='n_mimi_armR')[1],i=RT.J.idx.n_tsugi_armR,X=i[2]+i[5]/2,Y=i[3]+.6,Z=i[4]+i[7]/2,a=[0,1,2].map(r=>h[r*4]*X+h[r*4+1]*Y+h[r*4+2]*Z+h[r*4+3]),b=[s.lp[0],s.lp[1]+.085,s.lp[2]],d=b.map((v,i)=>v-a[i]),l=hypot(...d),e=d.map(v=>v/l),r=HI(e[2],0,-e[0]),v=[e[1]*r[2]-e[2]*r[1],e[2]*r[0]-e[0]*r[2],e[0]*r[1]-e[1]*r[0]],w=.011,c=a.map((q,i)=>q-e[i]*.12);KU[0].parts.push(['sao',[0,1,2].flatMap(i=>[r[i]*w,e[i]*(l+.12),v[i]*w,c[i]-r[i]*w/2-v[i]*w/2])],['lantern',gyo(s.lp[0],s.lp[1]+.02,s.lp[2],0,g.yaw,0,.0145),1])}}
  if(N&&st.dp?.px)for(const o of OKI){const n=N[o.n];o.mie=0;if(!n||s.tool==='lantern')continue;const Y=n.yaw,cy=cos(Y),sy=sin(Y),c=o.c||=(()=>{let x=0,z=0,k=0;for(const q of o.L)if(q.dan){x+=q.dan[0].p[0];z+=q.dan[0].p[1];k++}return[x/k,z/k]})(),W=(x,z)=>[n.p[0]+cy*x+sy*z,-(n.p[1]+sy*x-cy*z)],C_=W(...c),D=hypot(C_[0]-st.E[0],-C_[1]-st.E[1]);if(D>13||D<.5)continue;const p=uts(C_[0],n.p[2]-n.h+.2,C_[1]);if(!p&&D>2.5||p&&abs(p[0])>1+2.2/D/st.tn[0])continue;
   /* 地面の高さは、近くの地点の画から一度だけ読む：左右のはし二点を結ぶ */
   if(!o.g||o.gd>D+1&&D>2){const g0=n.p[2]-n.h,X=[-1,0,1].map(i=>c[0]+i*.8);o.g=X.map(x=>{const w=W(x,c[1]);return[x,jimen(st.dp,w[0],-w[1],g0)]});o.gd=D;o.hv=hinata(st.dp,C_[0],-C_[1],g0)}
   const gy=x=>{const[a,b,d]=o.g;return x<b[0]?mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0]),0,1)):mix(b[1],d[1],clamp((x-b[0])/(d[0]-b[0]),0,1))};o.t=(o.t||0)+(still?0:dt);const P_=[];
   for(const q of o.L){if(!still){q.step(o.t,dt);if(q.sawa>0){q.sawa-=dt;q.ko.pose(dt,'tefuri',o.t,q.ph,0)}}const h=q instanceof Hito,x=h?q.x:c[0],w=W(x,h?q.z:c[1]);if(h){q.y=gy(q.x);q.X=w[0];q.Y=q.y;q.Z=w[1];q.iru=o.iru;q.wy=q.yaw+Y}const T=[cy,0,sy,n.p[0],0,1,0,h?0:gy(c[0]),-sy,0,cy,-n.p[1]];for(const[k,m,z]of q.katati())if(k!=='lantern')P_.push([k,kake(T,m),z])}
   o.mie=1;KU.push({q:o.L.filter(q=>q instanceof Hito),parts:P_,hv:o.hv??1,gy:o.g[1][1],D})}
  KU.sort((a,b)=>(b.D||hypot(g.x-st.E[0],g.z+st.E[1]))-(a.D||hypot(g.x-st.E[0],g.z+st.E[1])));
  /* 光 */const li=s.li,T=li?li.slice(0,3):[.98,.97,.95],B=li&&li.length>9?li.slice(7,10):[.5,.5,.5],tin=st.tint||[1,1,1],lin=v=>max(.02,v)**2.2,Tk=B.map(v=>lin(v)*1.02),to=li?li[3]:1;const Ts=T.map((v,i)=>max(.05,lin(max(v,.90))*tin[i]*1.55-Tk[i]*.6)),ho=Ts.map((v,i)=>v*[.20,.17,.12][i]),kK=li&&li.length>9?li.slice(4,7):[.4,.49,.6];
  gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.bindVertexArray(va);gl.useProgram(P);const R=st.R;m9.set([R[0],R[6],-R[3],R[2],R[8],-R[5],-R[1],-R[7],R[4]]);gl.uniformMatrix3fv(U.V,false,m9);gl.uniform3f(U.E,st.E[0],st.E[2],-st.E[1]);gl.uniform2f(U.tn,...st.tn);gl.uniform3f(U.L,...L);gl.uniform1i(U.T,12);gl.uniform1f(U.fuka,6);gl.uniform1f(U.kan,1);gl.uniform3fv(U.Ts,Ts);gl.uniform3fv(U.Tk,Tk);gl.uniform3fv(U.ho,ho);gl.uniform3fv(U.kK,kK);if(U.ho_l)gl.uniform3f(U.ho_l,...(s.lp||[0,0,0]));st.extra?.(U);
  for(const k of KU)kaku(k,L,to,yoru,st);
  gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  const a=uts(g.x,g.y,g.z),b=uts(g.x,g.y+g.u*26,g.z),f=s.lp&&uts(...s.lp);s.scr=a&&b?{x:a[0],y0:a[1],y1:b[1],w:(b[1]-a[1])*.4*st.tn[1]/st.tn[0],f:f?[f[0],f[1]]:null}:null;
  hanasu(st);const q=K.dare;if(q){const p=uts(q.X,q.Y+q.u*(atama(q)+q.ko.mz+1.2),q.Z);if(!p||abs(p[0])>1||p[1]<-1)K.yame();else K.oku((p[0]+1)/2*innerWidth,(1-p[1])/2*innerHeight,now)}}
 const dot=(a,p)=>a[0]*p[0]+a[1]*p[1]+a[2]*p[2];
 function kaku(k,L,to,yoru,st){const n=gl.drawingBufferWidth,m=gl.drawingBufferHeight,X=HI(L[2],0,-L[0]),Y=[L[1]*X[2]-L[2]*X[1],L[2]*X[0]-L[0]*X[2],L[0]*X[1]-L[1]*X[0]];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,x0=9,x1=-9,y0=9,y1=-9,ux=1e9,vx=-1e9,uz=1e9,vz=-1e9,na=0;
  for(const[g_,M,z]of k.parts){if(z)continue;const p=[M[3],M[7],M[11]],a=dot(X,p),b=dot(Y,p);a0=min(a0,a);a1=max(a1,a);b0=min(b0,b);b1=max(b1,b)}
  A12.fill(0);for(const q of k.q){const c=q.X??q.x,d=q.Z??q.z,h=q.u*(atama(q)+(q.ko.mz||0))+.03,r=q.u*9;ux=min(ux,c);vx=max(vx,c);uz=min(uz,d);vz=max(vz,d);for(const[x,y]of[[-r,-.02],[r,-.02],[-r,h],[r,h]]){for(const e of[-r,r]){const p=uts(c+x,(q.Y??q.y)+y,d+e);if(!p){x0=y0=-1;x1=y1=1;continue}x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])}}
   if(na<8){/* 足の裏のすぐ下の濃いかげと、体の下の広いうすいかげ */const w=q.act==='annai'?q.ko.ashi_:null,u=q.u,Yw=(q.wy??q.yaw),s_=sin(Yw),c_=cos(Yw),el=max(0,q.ko.mz*u);A12.set([c,d,u*7,.34*exp(-el/.10)],na++*4);for(const e of[-1,1]){const f=w?(e<0?w.L:w.R):null,l=RT.nk[q.k].L*u,z=f?-sin(f[0])*f[1]*l:0,t=f?(f[2]?1:.12):exp(-el/.02);if(na<12)A12.set([c+c_*e*u*1.2+s_*(z+u*.8),d-s_*e*u*1.2+c_*(z+u*.8),u*2.1,.52*t],na++*4)}}}
  for(const[g_,M]of k.parts)if(g_==='ha'||g_==='lantern'||g_==='sao'){const r=g_==='ha'?.36:.12,p=uts(M[3],M[7],M[11]);if(p){const a=r/p[2]/st.tn[0],b=r/p[2]/st.tn[1];x0=min(x0,p[0]-a);x1=max(x1,p[0]+a);y0=min(y0,p[1]-b);y1=max(y1,p[1]+b)}}
  if(x1<-1.3||x0>1.3||y1<-1.4||y0>1.2)return;const F=6,hh=max(a1-a0,b1-b0)/2+.34,ca=(a0+a1)/2,cb=(b0+b1)/2,cl=dot(L,[(ux+vx)/2,k.gy,(uz+vz)/2]),SS=[...X.map(v=>v/hh),-ca/hh,...Y.map(v=>v/hh),-cb/hh,...L.map(v=>-v/F),cl/F],hv=k.hv*mix(.35,1,ss(.15,.6,to))*yoru,all=y=>{for(const[g_,M,z]of k.parts){const q=G[g_];if(!q||y&&z)continue;gl.uniform4fv(U.m,M);if(!y)gl.uniform1f(U.em,z?1:0);gl.drawElements(gl.TRIANGLES,q[1],gl.UNSIGNED_INT,q[0]*4)}};
  gl.uniform4fv(U.S,SS);gl.uniform1f(U.hh,hh*2);gl.uniform1f(U.hi_,hv);gl.uniform1f(U.sk,hv>.02?1:0);
  if(hv>.02){gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,KG,KG);gl.enable(gl.DEPTH_TEST);gl.clearBufferfv(gl.DEPTH,0,[1]);gl.uniform1i(U.k,1);all(1)}gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,ta);
  /* 地面のかげ：景色の上に、かけ算で */gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,n,m);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.uniform1i(U.k,2);gl.uniform1f(U.gy,k.gy);gl.uniform1f(U.al,hv*.94);gl.uniform4fv(U.as,A12);const len=.62/max(.12,L[1])*hypot(L[0],L[2]),dx=-L[0]/hypot(L[0],L[2])*len,dz=-L[2]/hypot(L[0],L[2])*len,e=.34;gl.uniform4f(U.yu,min(ux,ux+dx)-e,max(vx,vx+dx)+e,min(uz,uz+dz)-e,max(vz,vz+dz)+e);{const q=G.yuka;gl.drawElements(gl.TRIANGLES,q[1],gl.UNSIGNED_INT,q[0]*4)}gl.disable(gl.BLEND);
  /* からだ：囲む窓の分だけ、角をならして描き、景色へ重ねる */const p0=max(0,floor((x0+1)/2*n)-3),q0=max(0,floor((y0+1)/2*m)-3),p1=min(n,ceil((x1+1)/2*n)+3),q1=min(m,ceil((y1+1)/2*m)+3),w=p1-p0,h=q1-q0;if(w<4||h<4)return;const M=sizes(w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,M.f);gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.DEPTH,0,[1]);
  gl.uniform1i(U.k,0);gl.uniform4f(U.mado,n/w,m/h,(n-2*p0-w)/w,(m-2*q0-h)/h);gl.uniform4f(U.ob,0,k.gy,p0,q0);all(0);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,M.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,M.g);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,n,m);
  gl.useProgram(Q);gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,M.t);gl.uniform1i(W_.T,13);gl.uniform4f(W_.r,p0/n,q0/m,w/n,h/m);gl.uniform2f(W_.z,n/M.w,m/M.h);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);gl.useProgram(P)}
 return api}
