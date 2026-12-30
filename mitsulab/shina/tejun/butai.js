/* こびっとの手順動画：舞台（2026-12-24）。three.js r160。時刻 t を渡すと、いつでも同じ絵になる（戻す・止める・動画に書き出すため）
   立体は ../machi/katachi.bin。座標は 1＝升目ひとつ、Yが上、+Zが手前 */
window.TEJUN=(()=>{'use strict';
const T=THREE,PI=Math.PI,D2=PI/180,{sin,cos,abs,min,max,hypot}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const kf=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,x]=k[i-1],[b,y]=k[i];return mix(x,y,ease((t-a)/(b-a)))}return k[k.length-1][1]};
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],AO=[.56,.74,.88,1];let IDX,PAL,BODY,NK;
const MT=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
class K{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 add(k,px,py,pz,nuki){const[st,n]=IDX[k];for(let j=0;j<n;j++){const o=(st+j)*6,b=BODY,v=[b[o],b[o+1],b[o+2]];if(nuki&&nuki(v[0]+IDX[k][2],v[1]+IDX[k][3]))continue;const dr=b[o+3],ao=b[o+4],col=PAL[b[o+5]],ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,g=this.p.length/3,f=.97+((v[0]*7+v[1]*13+v[2]*5)%7)*.01,a4=[];
  for(let e=0;e<4;e++){const r=v.slice();r[ax]+=sg;r[u]+=e===1||e===2?1:0;r[t]+=e>1?1:0;const a=ao>>(e*2)&3;a4.push(a);this.p.push(r[0]-px,r[1]-py,r[2]-pz);this.n.push(...DIR[dr]);const m=AO[a]*f;this.c.push(col.r*m,col.g*m,col.b*m)}
  const fl=a4[0]+a4[2]<a4[1]+a4[3]?[1,2,3,1,3,0]:[0,1,2,0,2,3];if(sg)for(const e of fl)this.i.push(g+e);else this.i.push(g+fl[0],g+fl[2],g+fl[1],g+fl[3],g+fl[5],g+fl[4])}return this}
 box(x0,y0,z0,x1,y1,z1,hex,top){const c=new T.Color(hex),c2=new T.Color(top||hex);for(let dr=0;dr<6;dr++){const ax=dr>>1,sg=dr&1?0:1,u=(ax+1)%3,t=(ax+2)%3,g=this.p.length/3,lo=[x0,y0,z0],hi=[x1,y1,z1];for(let e=0;e<4;e++){const r=lo.slice();if(sg)r[ax]=hi[ax];if(e===1||e===2)r[u]=hi[u];if(e>1)r[t]=hi[t];this.p.push(...r);this.n.push(...DIR[dr]);const k=dr===2?c2:c;this.c.push(k.r,k.g,k.b)}this.i.push(...(sg?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(e=>g+e))}return this}
 mesh(m=MT,sh=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const o=new T.Mesh(g,m);o.castShadow=sh;o.receiveShadow=true;return o}}
/* 置きもの：底のまんなかを原点に */
const mono=(k,s=1)=>{const b=IDX[k],o=new K().add(k,b[5]/2,0,b[7]/2).mesh();o.scale.setScalar(s);const g=new T.Group;g.add(o);return g};
const hako=f=>{const k=new K;f(k);const g=new T.Group;g.add(k.mesh());return g};
/* ── なかま。腰から上がひとまとまりに曲がる */
const NUKI={tane:(x,y)=>x<=-5&&y<=7,nae:(x,y)=>x<=-5&&y<=9};/* 頭の側に残る、持ちもの（絵本・花）の升目 */
const SC=.66,KS={mayu:.74,yuzu:.7,zakuro:.66};
class Ko{constructor(k,kara=1,nu=NUKI[k]){const d=NK[k];this.d=d;this.kind=d.kind;const g=this.root=new T.Group,mid=this.mid=new T.Group,up=this.up=new T.Group,P=this.P={};this.sc=SC*(KS[k]||1);g.scale.setScalar(this.sc);g.add(mid);mid.add(up);let pv;
  if(d.kind==='hito'){const L=d.L,h=d.hy;this.L=L;pv={legL:[-1,L,.5],legR:[2,L,.5],armL:[-4,h-1,.5],armR:[5,h-1,.5],body:[.5,L,.5],head:[.5,h,.5]};up.position.y=L}
  else if(d.kind==='yotsu'){const b=k==='yuzu'?-5.5:-6.5;this.L=0;pv={legFL:[-2.5,3,3.5],legFR:[2.5,3,3.5],legBL:[-2.5,3,b],legBR:[2.5,3,b],body:[0,3,-1],head:[0,d.hy+2,4],tail:[0,7,-9]}}
  else{this.L=0;pv={legL:[-1.5,1,0],legR:[1.5,1,0],wingL:[-5,8,-2],wingR:[5,8,-2],body:[0,1,0],head:[0,7,1]}}
  for(const n in pv){const[a,b,c]=pv[n],m=kara&&d.kind==='hito'&&n==='armL'?'armR':n,[qa,qb,qc]=pv[m],[,,lx,ly,lz]=IDX['n_'+k+'_'+m],o=new K().add('n_'+k+'_'+m,qa-lx,qb-ly,qc-lz,kara&&n==='head'?nu:0).mesh()/* 手ぶら：右腕と同じ形を左にも */,lg=n.startsWith('leg');o.position.set(d.kind==='hito'?a-.5:a,b-(lg?0:this.L),c);o.rotation.order='YZX';(lg?mid:up).add(o);P[n]=o}if(k==='tane'&&kara){const q=new K().box(-4.66,0,2,-4.5,3.05,5.45,'#f1c49c').mesh();P.head.add(q)}/* 絵本をのけた、ほおのすきまをうめる */}
 te(n,o,y){o.position.set(n==='armR'?1:-1,y,1);this.P[n].add(o);return o}
 ate(S,k){const v=(n,d=0)=>S[k+'.'+n]??d;const r=this.root;r.visible=v('v',1)>.5;r.position.set(v('x'),v('y'),v('z'));r.rotation.y=v('yaw');this.mid.position.y=v('mz');this.mid.rotation.x=v('mr')*D2;this.up.rotation.x=v('lean')*D2;this.up.position.y=this.L+v('uz');for(const n in this.P){this.P[n].rotation.set(v(n+'.x')*D2,v(n+'.z')*D2,-v(n+'.y')*D2);this.P[n].visible=!v(n+'.k')}}}
/* 動きの書きかた。S に数を書くだけ */
const act=(S,k,ko)=>{const w=(n,x=0,y=0,z=0)=>{S[k+'.'+n+'.x']=x;S[k+'.'+n+'.y']=y;S[k+'.'+n+'.z']=z;return A};const A={at(x,z,yaw,y=0){S[k+'.x']=x;S[k+'.z']=z;S[k+'.yaw']=yaw;S[k+'.y']=y;return A},r:w,lean(v){S[k+'.lean']=v;return A},mz(v){S[k+'.mz']=v;return A},v(b){S[k+'.v']=b?1:0;return A},kesu(...n){for(const q of n)S[k+'.'+q+'.k']=1;return A},
 iki(t){const b=sin(t*PI);S[k+'.uz']=.2*b;if(ko.kind==='hito')w('head',0,2*b);if(ko.kind==='yotsu')w('tail',0,20*b);if(ko.kind==='tori'){w('wingL',0,-4*b);w('wingR',0,4*b)}return A},
 aruku(d,f=1){const L=ko.kind==='hito'?ko.L*ko.sc*2.5:5.4,p=d/L*PI*2,a=sin(p),b=abs(cos(p));if(ko.kind==='hito'){w('legL',-34*a*f);w('legR',34*a*f);w('armL',26*a*f);w('armR',-26*a*f);S[k+'.uz']=.6*b*f}else if(ko.kind==='yotsu'){for(const[n,q]of[['legFL',0],['legBR',0],['legFR',1],['legBL',1]])w(n,-32*sin(p+q*PI)*f);w('tail',0,14*a)}else{const j=max(0,a);S[k+'.mz']=3.4*j*f;w('wingL',0,-42*j);w('wingR',0,42*j)}return A},
 /* x0,z0 から x1,z1 へ、a〜b秒で歩く。終わったら向きを変える */
 iku(t,a,b,x0,z0,x1,z1,yaw){const l=hypot(x1-x0,z1-z0),u=clamp((t-a)/(b-a)),e=u<.12?u*u/.24/.88:u>.88?1-(1-u)*(1-u)/.24/.88:(u-.06)/.88,go=Math.atan2(x1-x0,z1-z0),s=yaw??go,dy=((s-go+PI)%(2*PI)+2*PI)%(2*PI)-PI;A.at(mix(x0,x1,e),mix(z0,z1,e),go+dy*ease((t-b+.1)/.4));A.aruku(e*l,u<=0||u>=1?0:min(1,min(u,1-u)*9));if(u>=1)A.iki(t);return A},
 suwaru(){S[k+'.mz']=-(ko.L-1.2);w('legL',-88,-8);w('legR',-88,8);return A},
 tefuri(t){const b=sin(t*11);w('armR',0,-(150+20*b));w('head',0,6);return A}};return A};
/* ── 見本三本 */
const HON={};
const IRO={sora:'#f2ead9',ji:'#a9c274',tsuchi:'#9a7450'};
const dai=(w,h,c,c2=IRO.tsuchi)=>{const s=(w,h,r)=>{const s=new T.Shape;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,PI/2,PI);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,PI,PI*1.5);return s},g=new T.Group;for(const[d,y,q]of[[4,-4,c],[7,-11.02,c2]]){const e=new T.ExtrudeGeometry(s(w,h,12),{depth:d,bevelEnabled:false,curveSegments:14});e.rotateX(-PI/2);const m=new T.Mesh(e,new T.MeshStandardMaterial({color:q,roughness:.95}));m.position.y=y;m.receiveShadow=m.castShadow=true;g.add(m)}return g};
/* 1 神社のお参り */
HON.jinja={ja:'{神社|じんじゃ}の、お{参|まい}りのしかた',en:'How to pray at a Shinto shrine',bg:'#e9eddb',
 tukuru(g,o,ko){g.add(dai(112,44,IRO.ji));g.add(hako(k=>{for(let i=0;i<17;i++){const c=i%2?'#d9d2c0':'#cfc7b3';k.box(-104+i*10,0,-9,-95+i*10,.35,1,c).box(-104+i*10,0,2,-95+i*10,.35,12,i%2?'#cfc7b3':'#d9d2c0')}}));
  const put=(k,x,z,r=0,s=1)=>{const m=mono(k,s);m.position.set(x,0,z);m.rotation.y=r*D2;g.add(m);return m};
  put('torii',-68,2,-90,1.25);put('shrine',76,1,-90,1.3);put('lantern',46,-28,0,.85);put('lantern',12,-28,0,.85);put('sakura',-88,-26,0,1.1);put('pine',26,-34,0,1.1);put('s_maple',98,-30,0,1.4);put('s_tree',-46,-30,0,1.3);put('s_bamboo',100,30,0,1.1);put('s_flower',-94,32,0,.5);put('d_flowery',62,36,0,.4);
  /* 手水舎：水盤と、うしろの柱と屋根 */
  g.add(hako(k=>{k.box(-41,0,-2,-24,4.6,7,'#a7a99f','#b9bab1');k.box(-39.6,4.5,-.6,-25.4,4.8,5.6,'#6fb6d3','#86cbe4');k.box(-22.5,0,-2.6,-7.5,.5,8.4,'#8f9389','#a3a79c');const rr=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};for(let i=0;i<130;i++){const x=-22.2+rr(i)*13.6,z=-2.4+rr(i+500)*9.6;k.box(x,.4,z,x+.9,.9+(i%3)*.15,z+.9,['#d7d8d0','#c3c5bb','#e6e6df'][i%3])}for(const x of[-49,-5])k.box(x,0,-22,x+2,30,-20,'#8a5a3b');for(const x of[-49,-5])k.box(x,0,9,x+2,30,11,'#8a5a3b');k.box(-52,30,-26,0,31.6,15,'#5d6b70');k.box(-48,31.6,-21,-4,33.4,10,'#6d7c81');k.box(-44,33.4,-16,-8,35,5,'#5d6b70')}));
  g.add(hako(k=>{k.box(46,0,-7,53,7,9,'#a4703f','#8b5c32');for(let i=0;i<7;i++)k.box(46.6,7,-6+i*2.1,52.4,7.6,-5+i*2.1,'#c79257')}));
  ko.konomi=new Ko('konomi');ko.nae=new Ko('nae');ko.yuzu=new Ko('yuzu');
  /* 注意：armR は見る人から見て右＝本人の左手。お参りの左右を取りちがえない */
  const hi=()=>{const m=new K().box(-.45,-6,-.45,.45,1.5,.45,'#d9b27c').box(-1.7,-9,-1.7,1.7,-6,1.7,'#e8c791','#7cc4df').mesh(),q=new T.Group;q.add(m);return q};
  o.hiR=ko.konomi.te('armR',hi(),-5);o.hiL=ko.konomi.te('armL',hi(),-5);
  o.coin=hako(k=>k.box(-1.3,0,-1.3,1.3,.7,1.3,'#f0c14b'));o.coin2=hako(k=>k.box(-1.3,0,-1.3,1.3,.7,1.3,'#f0c14b'));g.add(o.coin,o.coin2)},
 T:[
 {s:6,k:.66,ja:'{鳥居|とりい}の{前|まえ}で、{一礼|いちれい}。',en:'Bow once before you pass the torii gate.',kazu:1,at:[3.4],
  f(t,S,a,m){cam(S,-79,12,2,92,.4,.2);const x=-92;const w=(k,dx,z,l)=>{const q=t-l;a[k].iku(q,.2,2,x-9+dx,z,x+dx+4,z,PI/2);if(q>2.4)a[k].lean(ojigi(q-2.4,1.7,34))};w('konomi',2,-3,0);w('nae',-9,8,.3);a.yuzu.iku(t,.6,2.4,-94,21,-80,21,PI/2);if(t>2.6)neko(a.yuzu,ojigi(t-2.6,1.7,1));hide(S)}},
 {s:8,k:.36,ja:'{手水|てみず}で{清|きよ}める。{左手|ひだりて}、つぎに{右手|みぎて}。',en:'Purify yourself: rinse your left hand, then your right.',kazu:2,at:[2.9,5.8],chu:{ja:'{手|て}をながした{水|みず}は、{水|みず}ばちの{外|そと}へ。',en:'Let the water fall outside the basin.'},
  f(t,S,a,m){cam(S,-22,10.5,0,58,.12,.4);machi2(t,S,a);const A=a.konomi;A.at(-17,-4.6,kf(t,[0,-1.15],[1.25,-1.15],[1.8,0]));if(t<4.4){hi(S,0,1);kumu(A,'L',t,.2);const w=kf(t,[1.4,0],[2,1]);A.r('armR',-56*w,0,-4)}else{hi(S,1,0);kumu(A,'R',max(1.3,t-3.6),0);A.r('armL',-56,0,4)}A.r('head',14);m.sosogu=t<4.2?(t>2.1&&t<3.7?'hiL':0):(t>5.1&&t<7?'hiR':0)}},
 {s:8,k:.2,ja:'{左|ひだり}の{手|て}のひらに{水|みず}を{受|う}けて、{口|くち}をすすぐ。',en:'Pour water into your left palm and rinse your mouth.',chu:{ja:'{口|くち}をすすいだ{水|みず}も、{水|みず}ばちの{外|そと}へ。さいごに、もう{一度|いちど}{左手|ひだりて}を{流|なが}します。',en:'Let that water fall outside the basin too. Then rinse your left hand once more.'},
  f(t,S,a,m){cam(S,-20,11,0,52,.12,.38);machi2(t,S,a);const A=a.konomi;A.at(-17,-4.6,0);hi(S,0,1);const u=max(1.3,t<5?t:t-4.4);kumu(A,'L',u,.3,t>=2.9&&t<5);const kuchi=kf(t,[2.7,0],[3.4,1],[4.1,1],[4.5,.75],[5,0]),maru=kf(t,[4,0],[4.35,1],[4.9,1],[5.4,0]);A.r('armR',mix(-56,-93,kuchi),0,-mix(4,40,kuchi));A.r('head',mix(14,20,kuchi)+(kuchi>.95?4*sin(t*14):0)+12*maru,0,8*kuchi);A.lean(6*kuchi+26*maru);m.te=t>2&&t<4?1:0;m.haku=t>4.35&&t<4.95?t-4.35:0;m.sosogu=(t>1.6&&t<2.7)||(t>6&&t<7.4)?'hiL':0}},
 {s:8.5,k:.6,ja:'お{賽銭|さいせん}を{入|い}れて、{深|ふか}いおじぎを2{回|かい}。',en:'Make your offering, then bow deeply twice.',kazu:2,at:[4.6,6.8],
  f(t,S,a,m){cam(S,42,14,0,88,.16,.2);S['c.px']=-9;hide(S);mae(t,S,a,(q,A)=>{if(q<2.2)A.r('armR',kf(q,[1,-10],[1.4,30],[1.75,-95],[2.2,-20]));A.lean(ojigi(q-3.5,2,82)+ojigi(q-5.8,2,82))});neko(a.yuzu,ojigi(t-3.6,2,1)+ojigi(t-5.9,2,1));for(const[n,l,z]of[['coin',1.55,-3],['coin2',1.9,5]]){const u=clamp((t-l)/.75);S[n+'.v']=t>l&&t<l+.8?1:0;S[n+'.x']=mix(n==='coin'?33:19,49.5,u);S[n+'.y']=mix(12,8,u)+26*u*(1-u);S[n+'.z']=mix(z,1,u);S[n+'.rz']=u*9}}},
 {s:5,k:.58,ja:'{胸|むね}の{高|たか}さで、{拍手|はくしゅ}を2{回|かい}。',en:'Clap your hands twice at chest height.',kazu:2,at:[1.75,2.75],
  f(t,S,a,m){cam(S,27,10,1,54,.42,.2);hide(S);mae(9,S,a,()=>{});const w=(k,l)=>{const q=t-l,A=a[k],h=kf(q,[.3,0],[.9,1],[4,1],[4.8,.9]),z=kf(q,[.8,46],[1.35,4],[1.72,48],[1.95,40],[2.4,4],[2.72,48],[3,48]);A.r('armL',-84*h,0,z*h).r('armR',-84*h,0,-z*h).r('head',q>3?6:0)};w('konomi',0);w('nae',.08);m.pan=[1.75,2.75]}},
 {s:5.5,k:.5,ja:'さいごに、もう{一度|いちど}{深|ふか}いおじぎ。',en:'Finish with one more deep bow.',kazu:1,at:[2.2],chu:{ja:'{神社|じんじゃ}によって、{作法|さほう}がちがうことがあります。',en:'Customs differ from shrine to shrine. Please follow the local way.'},
  f(t,S,a,m){cam(S,42,14,0,92,.2,.2);S['c.px']=-9;hide(S);mae(9,S,a,(q,A,k)=>{const u=t-(k==='nae'?.25:0);A.lean(ojigi(u-1.1,2.1,82));if(u>4&&k==='nae')A.tefuri(t)});neko(a.yuzu,ojigi(t-1.2,2.1,1))}}]};
const cam=(S,x,y,z,d,yaw,p)=>Object.assign(S,{'c.x':x,'c.y':y,'c.z':z,'c.d':d,'c.yaw':yaw,'c.p':p});
const ojigi=(t,l,deg)=>t<0||t>l?0:deg*kf(t,[0,0],[l*.34,1],[l*.62,1],[l,0]);
const hi=(S,r,l)=>{S['hiR.v']=r;S['hiL.v']=l},hide=S=>hi(S,0,0);
const machi2=(t,S,a)=>{a.nae.at(-34,-10,.5).iki(t).r('head',4,0,8);a.yuzu.at(-33,12.5,1.1).iki(t)};
/* ねこのおじぎ：前足をのばして、頭をさげる */
const neko=(A,b)=>A.lean(17*b).r('head',38*b).r('legFL',-30*b).r('legFR',-30*b).r('tail',-26*b);
/* ひしゃくで汲んで、反対の手にかける */
const kumu=(A,h,t,d,sage)=>{const s=h==='R'?-1:1,up=kf(t,[d,0],[d+.55,1],[d+.9,1],[d+1.3,0]),ka=kf(t,[1.2,0],[1.7,1],[3.2,1],[3.5,.6]);A.r('arm'+h,sage?-28:mix(-84,-50,up)+4*ka,0,s*mix(20,54,sage?0:ka))};
/* 神前に並ぶ */
const mae=(t,S,a,f)=>{for(const[k,z,l,x]of[['konomi',-3,0,31],['nae',5,.3,16]]){const q=t-l;a[k].at(x,z,PI/2).iki(q);f(q,a[k],k)}a.yuzu.at(25,17,PI/2).iki(t)};
/* 2 ペットボトル */
HON.bin={ja:'ペットボトルの{分|わ}け{方|かた}',en:'How to sort a plastic bottle',bg:'#f4e8d3',
 tukuru(g,o,ko){g.add(dai(86,42,'#e6d3ae','#b98f5c'));g.add(hako(k=>{for(let x=-78;x<78;x+=12)for(let z=-34;z<34;z+=12)if((x+z+112)/12%2<1)k.box(x,0,z,x+12,.15,z+12,'#efdfbf')}));
  /* 流し台：左は台、右は流し。蛇口は右の奥 */
  g.add(hako(k=>{k.box(-36,0,-3.4,-8,4.4,5,'#c98f5a','#dba871');k.box(-37,4.4,-4,-22,5.4,5.6,'#fff6e0','#fffaf0');k.box(-22,4.4,-4,-7,5.4,-2.6,'#fff6e0','#fffaf0').box(-22,4.4,4.2,-7,5.4,5.6,'#fff6e0','#fffaf0').box(-8.6,4.4,-2.6,-7,5.4,4.2,'#fff6e0','#fffaf0').box(-22,4.41,-2.6,-8.6,4.5,4.2,'#7d97a3','#8fabb7');k.box(-9.4,5.4,-3.8,-8.2,17.2,-2.6,'#b9c4ca').box(-15.4,16,-3.8,-8.2,17.2,-2.6,'#c8d2d8').box(-15.4,16,-3.8,-14.2,17.2,.6,'#c8d2d8').box(-15.5,14.8,-.7,-14.1,16.2,.7,'#b9c4ca').box(-10.2,17.2,-4.2,-7.4,18,-2.2,'#4d9fd6')}));
  const tm=(c,op)=>new T.MeshStandardMaterial({color:c,roughness:.15,transparent:true,opacity:op,depthWrite:false});
  const bo=o.bin=new T.Group,bx=(w,h,y,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,w),m);q.position.y=y;q.castShadow=op1;return q},op1=true,gl=tm('#a9dcf0',.42);o.binin=new T.Group;bo.add(o.binin);
  const nk=new T.Group;for(const[w,h,y]of[[11,18,9],[9,2,19],[6.6,2,21],[4.2,3,23.5]])nk.add(bx(w,h,y,gl));nk.add(new K().box(-5.6,0,-5.6,5.6,1,5.6,'#7fbfe0').box(-2.5,22,-2.5,2.5,22.8,2.5,'#8fd0ea').box(3.4,3,5.5,4.2,17,5.8,'#ffffff').mesh(MT,false));o.binin.add(nk);
  o.mizu=new T.Group;const w=new T.Mesh(new T.BoxGeometry(10,17,10),new T.MeshStandardMaterial({color:'#d98b3a',roughness:.3}));w.position.y=8.5;o.mizu.add(w);o.mizu.position.y=.8;o.binin.add(o.mizu);o.mizuM=w.material;
  o.cap=hako(k=>{k.box(-2.8,0,-2.8,2.8,3,2.8,'#ff8a4c','#ff9f68');for(let i=-2;i<3;i++)k.box(i-.2,.2,2.8,i+.2,2.8,3,'#e8743a')});g.add(o.cap);
  o.label=new T.Group;const lb=new K;lb.box(-6,0,5.5,6,7.5,6,'#4caf7a').box(-6,0,-6,6,7.5,-5.5,'#4caf7a').box(-6,0,-6,-5.5,7.5,6,'#4caf7a').box(5.5,0,-6,6,7.5,6,'#4caf7a').box(-3,2,6,3,5.4,6.2,'#fff6e0').box(-1.4,2.8,6.2,1.4,4.6,6.35,'#ffb84d');o.label.add(lb.mesh());g.add(o.label);g.add(bo);
  /* 箱：しるしで分かる三つ */
  [['#4d9fd6','#3b87bb',42,(k,x)=>k.box(x-1,1.1,5.6,x+1,3.7,5.9,'#fff').box(x-.5,3.7,5.6,x+.5,4.7,5.9,'#fff')],['#ff9a5c','#e27f42',6,(k,x)=>k.box(x-1.3,1.7,5.6,x+1.3,3.9,5.9,'#fff')],['#5cb585','#479a6d',24,(k,x)=>k.box(x-2.2,1.3,5.6,x+2.2,4.4,5.9,'#fff').box(x-1.2,2.1,5.9,x+1.2,3.6,6.05,'#5cb585')]].forEach(([c,d,x,f])=>g.add(hako(k=>{const W=6.6,H=5.6,D=5.6;k.box(x-W,0,-D,x+W,.8,D,d).box(x-W,.8,D-.8,x+W,H,D,c).box(x-W,.8,-D,x+W,H,-D+.8,d).box(x-W,.8,-D+.8,x-W+.8,H,D-.8,c).box(x+W-.8,.8,-D+.8,x+W,H,D-.8,c).box(x-W-.5,H,D-.8,x+W+.5,H+.8,D+.5,'#fff6e0').box(x-W-.5,H,-D-.5,x+W+.5,H+.8,-D+.8,'#fff6e0').box(x-W-.5,H,-D+.8,x-W+.8,H+.8,D-.8,'#fff6e0').box(x+W-.8,H,-D+.8,x+W+.5,H+.8,D-.8,'#fff6e0');f(k,x)})));
  ko.toki=new Ko('toki');ko.tane=new Ko('tane');ko.zakuro=new Ko('zakuro');for(const[k,x,z,s]of[['s_flower',-76,-30,.6],['bonsai',74,-31,.9]]){const m=mono(k,s);m.position.set(x,0,z);g.add(m)}},
 T:[
 {s:7,k:.5,ja:'さいごまで、のみきる。',en:'Drink it all up.',
  f(t,S,a,m){cam(S,-22,11,0,54,.08,.2);wake(S,0);const A=a.toki.at(-27,-7,0).iki(t),nm=kf(t,[.7,0],[1.6,1],[5,1],[5.9,0]);A.r('armR',-62-66*nm,0,-44*nm).r('head',-16*nm).lean(-5*nm).r('armL',0,24*nm);
   const h=kf(t,[1.7,1],[4.9,0]);S['mizu.sy']=max(.001,h*.92);S['mizu.v']=h>.01?1:0;m.motsu=[['bin','toki','armR',-mix(0,kf(t,[1.6,1.5],[4.8,2.15]),nm),9*BO]];m.tuku=[['label',7]];
   a.tane.at(-16,-8,-.3,3).iki(t+.4).r('head',-4);if(t>5.6)a.tane.r('armL',0,135+10*sin(t*9)).r('armR',0,-135-10*sin(t*9));a.zakuro.at(-34,11,.4).iki(t)}},
 {s:6.5,k:.62,ja:'キャップは、キャップの はこへ。',en:'The cap goes in the cap bin.',
  f(t,S,a,m){cam(S,-12,11,0,72,.08,.24);wake(S,0);S['mizu.v']=0;const A=a.toki.at(-27,-7,0).iki(t).r('armR',-62);m.motsu=[['bin','toki','armR',0,9*BO]];m.tuku=[['label',7]];a.tane.at(-16,-8,.3,3).iki(t+.4);
   /* ことりが、くわえて飛ぶ。箱の真上で、そっと放す */const Z=a.zakuro,f=clamp((t-1.3)/2),e=ease(f);if(t<.9)Z.iku(t,0,.8,-34,11,-31.4,8.6,PI*.92);else if(t<1.3)Z.at(-31.4,8.6,PI*.92,kf(t,[.9,0],[1.15,3.6])).r('head',16);else if(t<4.1)Z.at(mix(-31.4,6,e),mix(8.6,-3.4,e),kf(t,[1.3,PI*.92],[1.7,PI/2],[3,PI/2],[3.4,0]),3.6+9.6*ease(min(1,f*2.4)));else Z.at(mix(6,15,ease((t-4.1)/1.2)),mix(-3.4,12,ease((t-4.1)/1.2)),kf(t,[4.1,0],[4.5,.5]),kf(t,[4.1,13.2],[5.3,0]));
   if(t>1.2&&t<5.3){const w=sin(t*26);Z.r('wingL',0,-52+38*w).r('wingR',0,52-38*w)}
   if(t>1.15&&t<3.6)m.motsu.push(['cap','zakuro','head',0,0,.4]);else if(t>=3.6){const v=clamp((t-3.6)/.5);S['cap.x']=6;S['cap.z']=0;S['cap.y']=mix(12.6,1,v*v);S['cap.v']=v<1?1:0}else S['cap.v']=1}},
 {s:7,k:.24,ja:'ラベルを はがして、ラベルの はこへ。',en:'Peel off the label and put it in the label bin.',
  f(t,S,a,m){cam(S,kf(t,[1.6,-20],[4,4]),11,0,kf(t,[1.6,50],[4,72]),.08,.24);wake(S,1);S['mizu.v']=0;const A=a.toki.at(-27,-7,kf(t,[0,0],[.5,.5],[2.2,.5],[2.7,0])).iki(t).r('armR',-68,0,-6);m.motsu=[['bin','toki','armR',0,9*BO]];a.zakuro.at(15,12,.2).iki(t);
   const B=a.tane;if(t<2.2){B.at(-17.6,-7,-1.15,3).iki(t).r('armL',-78,0,8).r('armR',-78,0,-4).r('head',6);const o=kf(t,[.9,0],[1.9,1]);S['label.sx']=S['label.sz']=1+.3*o;m.tuku=[['label',7+9*kf(t,[1.1,0],[2.1,1])]]}
   else{B.iku(t-2.2,.1,2.1,-17.6,-7,23,-8.4,0);S['tane.y']=kf(t,[2.2,3],[2.6,0]);const h=kf(t,[4.2,0],[4.7,1],[5.6,1],[6.1,0]);B.r('armR',mix(-78,-104,h)*(t<5.6?1:kf(t,[5.6,1],[6.1,0]))).r('armL',mix(-78,-104,h)*(t<5.6?1:kf(t,[5.6,1],[6.1,0])));S['label.sx']=S['label.sz']=1.05;if(t<5)m.motsu.push(['label','tane','ryo',0,3.7*BO,.6]);else{const v=clamp((t-5)/.5);S['label.x']=24;S['label.z']=0;S['label.y']=mix(8,1,v*v);S['label.v']=v<1?1:0}if(t>5.9)B.r('armL',0,135).r('armR',0,-135)}}},
 {s:7,k:.36,ja:'{水|みず}で、{中|なか}を すすぐ。',en:'Rinse the inside with water.',chu:{ja:'すすいだ {水|みず}は、ながしへ。',en:'Pour the water into the sink.'},
  f(t,S,a,m){cam(S,-17,11.5,0,50,.08,.26);wake(S,2);S['mizu.c']=1;const A=a.toki.iku(t,0,.7,-27,-7,-18.4,-7,0),k=kf(t,[2.6,0],[2.9,1],[4,1],[4.3,0]),d=kf(t,[4.3,0],[4.9,1],[6.1,1],[6.7,0]);if(t>.7){A.r('armR',-72-16*d+9*k*sin(t*16),0,-2).r('head',10)}else A.r('armR',-72);const h=kf(t,[1.1,0],[2.4,.42],[4.7,.42],[5.9,0]);S['mizu.sy']=max(.001,h);S['mizu.v']=h>.01?1:0;m.motsu=[['bin','toki','armR',2.45*d+.22*k*sin(t*16),9*BO]];if(t>1&&t<2.4)m.jaguchi=[-14.8,14.8,0,4.6];m.nagasu=t>4.8&&t<5.9;a.tane.at(23,-8.4,-.6).iki(t);a.zakuro.at(15,12,-.6).iki(t)}},
 {s:5,k:.62,ja:'{横|よこ}に、つぶす。',en:'Crush it flat, sideways.',chu:{ja:'{町|まち}の{決|き}まりに{合|あ}わせます。つぶさずに{出|だ}す{町|まち}もあります。',en:'Follow your local rule. Some towns collect bottles uncrushed.'},
  f(t,S,a,m){cam(S,-18,11,0,42,.06,.2);wake(S,2);S['mizu.v']=0;const p=kf(t,[.9,0],[1.4,.35],[1.7,.3],[2.3,.72],[2.6,.66],[3.2,1]),A=a.toki.at(-18.4,-7,0).iki(t),r=t>.8&&t<3.3?.5*sin(t*30):0;A.r('armR',-82,0,-mix(8,27,p)+r).r('armL',-82,0,mix(8,27,p)-r).r('head',12);S['bin.sx']=1-.62*p;S['bin.sz']=1;m.motsu=[['bin','toki','ryo',0,10*BO,.5]];a.tane.at(23,-8.4,-.6).iki(t);a.zakuro.at(15,12,-.6).iki(t)}},
 {s:7.5,k:.8,ja:'しるしを {見|み}て、そっと {入|い}れる。',en:'Check the symbol and gently drop it in.',
  f(t,S,a,m){cam(S,kf(t,[.3,-14],[2.8,30]),11,0,kf(t,[.3,50],[2.8,66]),.08,.24);wake(S,2);S['mizu.v']=0;S['bin.sx']=.38;const A=a.toki.iku(t,.2,2.9,-18.4,-7,42,-8.4,0),h=kf(t,[3.2,0],[3.8,1],[4.7,1],[5.2,0]),w=t<4.7?1:kf(t,[4.7,1],[5.2,0]);A.r('armR',mix(-82,-112,h)*w,0,-27*w).r('armL',mix(-82,-112,h)*w,0,27*w);if(t>2.9&&t<4.7)A.r('head',16);if(t<4.2)m.motsu=[['bin','toki','ryo',0,10*BO,.5]];else{const v=clamp((t-4.2)/.5);S['bin.x']=42;S['bin.z']=0;S['bin.y']=mix(7.4,1,v*v);S['bin.v']=v<1?1:0}
   if(t>5.2){A.r('armR',0,-140-8*sin(t*10)).r('armL',0,140+8*sin(t*10));a.tane.at(23,-8.4,0,2.4*abs(sin((t-5.2)*5))).r('armL',0,140).r('armR',0,-140);a.zakuro.at(15,12,.2).iki(t).mz(3*abs(sin(t*6)))}else{a.tane.at(23,-8.4,kf(t,[1,-.6],[2.8,.5])).iki(t);a.zakuro.at(15,12,.4).iki(t)}if(t>4.9){m.hoshi=[42,13,0]}}}]};
/* 0＝キャップは台の上　1＝キャップは箱の中　2＝ラベルも箱の中 */
const wake=(S,n)=>Object.assign(S,{'bin.v':1,'label.v':n>1?0:1,'cap.v':n>0?0:1,'cap.x':-32,'cap.y':5.4,'cap.z':3,'mizu.c':0,'label.sx':1,'label.sy':1,'label.sz':1});
/* 3 じしん */
HON.jishin={ja:'じしんが{来|き}たら',en:'When an earthquake strikes',bg:'#dfeaf0',kodomo:1,
 tukuru(g,o,ko){const h=o.heya=new T.Group;g.add(h);h.add(hako(k=>{k.box(-66,-5,-34,66,0,36,'#b98a58','#d9b27c');for(let i=0;i<9;i++)k.box(-66,0,-34+i*8,66,.12,-33.6+i*8,'#c79a63');k.box(-66,0,-38,66,54,-34,'#f6eedd');k.box(-70,0,-38,-66,54,36,'#efe4cd');k.box(-66,0,-34,66,2.4,-33,'#b98a58');k.box(2,20,-34,34,44,-33.6,'#8fcbe6').box(2,20,-33.7,34,24,-33.4,'#9ccf8a');for(const[x0,y0,x1,y1]of[[0,18,36,20],[0,44,36,46],[0,18,2,46],[34,18,36,46],[17,20,19,44]])k.box(x0,y0,-34,x1,y1,-32.6,'#fffaf0');k.box(-42,0.1,-16,30,.5,30,'#e8a08c','#efb3a1');k.box(-38,.5,-12,26,.6,26,'#f7cfc2')}));
  /* 机：なかに二人と一匹が入る */
  h.add(hako(k=>{k.box(-26,17,-13,22,19.4,15,'#c98f5a','#dba871');for(const[x,z]of[[-25,-12],[18.6,-12],[-25,11.6],[18.6,11.6]])k.box(x,0,z,x+2.4,17,z+2.4,'#a8703f')}));
  o.tana=hako(k=>{k.box(-60,0,-33,-40,34,-31,'#a8703f').box(-60,0,-31,-58,34,-22,'#b98352').box(-42,0,-31,-40,34,-22,'#b98352');for(const y of[0,11,22,33])k.box(-60,y,-31,-40,y+1.4,-22,'#c98f5a');const c=['#e4573d','#f2b134','#7fb7e6','#5cb585','#f3a6c0'];for(let i=0;i<7;i++)k.box(-57.4+i*2.3,1.4,-30,-55.4+i*2.3,8+i%3,-24,c[i%5])});h.add(o.tana);
  const c=['#e4573d','#f2b134','#7fb7e6','#5cb585','#f3a6c0','#fff6e0'];for(let i=0;i<6;i++){const b=o['hon'+i]=hako(k=>k.box(-1,0,-3,1,7,3,c[i]).box(-.8,.4,2.8,.8,6.6,3.1,'#fffaf0'));h.add(b)}
  o.hi=new T.Group;o.hi.add(new K().box(-.3,-14,-.3,.3,8,.3,'#6b6f76').box(-5,-18,-5,5,-14,5,'#f2b134','#ffcf6b').box(-3.4,-18.6,-3.4,3.4,-18,3.4,'#fffbe8').mesh(MT,false));o.hi.position.set(-2,54,-6);h.add(o.hi);
  o.tsumi=hako(k=>k.box(-3,0,-3,3,5,3,'#7fb7e6').box(-2.4,5,-2.4,2.4,9.6,2.4,'#f2b134').box(-1.8,9.6,-1.8,1.8,13,1.8,'#e4573d'));o.tsumi.position.set(43,0,4);h.add(o.tsumi);
  /* つくえの足を にぎる手（頭に かくれないように、別の部品で見せる） */
  const HA='#f1bd92';o.tuN=hako(k=>k.box(15.4,2.2,11.4,18,4,13.8,'#5b7f5d').box(17.6,2.3,12.6,21.4,4.2,15,HA).box(20.9,2.3,11.8,21.9,4.2,15,HA).box(9,1.6,12.4,10.8,5.2,14.4,'#5b7f5d').box(9,5.2,12.2,11.2,7,14.6,HA));o.tuT=hako(k=>k.box(-22,1.6,11.4,-19.4,3.4,13.8,'#f0bf2f').box(-25.4,1.7,12.6,-21.6,3.6,15,HA).box(-25.9,1.7,11.8,-24.9,3.6,15,HA).box(-15,1.4,12.4,-13.2,5,14.4,'#f0bf2f').box(-15.4,5,12.2,-13.2,6.8,14.6,HA));h.add(o.tuN,o.tuT);
  for(const k of['nae','tane','mayu','konomi']){ko[k]=new Ko(k);h.add(ko[k].root)}},
 T:[
 {s:6.5,k:.72,ja:'ゆれたら、まず ひくく。',en:'Drop: get down low.',f(t,S,a,m){cam(S,20,15,4,116,.16,.24);heya(S,t,kf(t,[1.6,0],[2.2,1],[6.5,1.2]),0);const u=t-2.4;for(const[k,x,l]of[['nae',36,0],['tane',50,.15]]){const q=u-l,A=a[k].at(x+(k==='tane'?2:0),k==='nae'?20:22,k==='nae'?.5:-.6).iki(t),d=kf(q,[0,0],[.6,1]);if(t<1.7)A.r('armR',-40+30*sin(t*6+l*20)).r('armL',-20);if(d>0){A.mz(-d*(a[k].ko.L-1.2)).r('legL',-88*d,-8*d).r('legR',-88*d,8*d).lean(26*d).r('armL',-60*d,0,10).r('armR',-60*d,0,-10).r('head',10*d)}else if(t>1.7)A.r('head',-8,0,18*sin(t*8))}a.mayu.at(16,28,1.2).iki(t);a.konomi.at(62,20,-PI/2).v(0)}},
 {s:6.5,k:.8,ja:'つくえの {下|した}に はいって、つくえの {足|あし}を もつ。',en:'Cover and hold on: get under a desk and grip its leg right away.',chu:{ja:'もう かたほうの {手|て}で、あたまを まもる。',en:'Protect your head with your other hand.'},f(t,S,a,m){cam(S,0,11,4,80,.06,.13);heya(S,t+6.5,1.2,0);const go=(k,x0,z0,x1,z1,yaw,l)=>{const q=t-l,A=a[k].iku(q,.3,2.9,x0,z0,x1,z1,yaw),L=a[k].ko.L,h=kf(q,[2,0],[2.8,1]);A.mz(-mix((L-1.4)*.8,L-1.2,h)).lean(mix(30,8,h));if(q>2.6)A.r('legL',-88,-8).r('legR',-88,8);mamoru(A,k,h,S)};go('nae',36,20,12.6,10.6,.5,0);go('tane',50,22,-16.6,10.6,-.5,.25);a.mayu.iku(t-.2,.3,2.9,16,28,-4,8,.1);a.konomi.at(62,20,-PI/2).v(0)}},
 {s:7.5,k:.45,ja:'ゆれが おさまるまで、そのまま まつ。',en:'Stay there until the shaking stops.',f(t,S,a,m){cam(S,-2,11,4,78,.1,.14);heya(S,t+13,kf(t,[0,1.2],[1,2.1],[4.8,2.1],[7,0]),clamp((t-.8)/3));sita(t,S,a);a.nae.at(12.6,10.6,.5);a.tane.at(-16.6,10.6,-.5);for(const k of['nae','tane'])mamoru(a[k],k,1,S);a.mayu.at(-4,8,.1)}},
 {s:5.5,k:.5,ja:'おちついて、まわりを {見|み}る。',en:'Stay calm and look around you.',chu:{ja:'そとへ でるのは、おとなの {話|はなし}を きいてから。',en:'Go outside after a grown-up tells you to.'},f(t,S,a,m){cam(S,-2,11,4,84,.1,.16);heya(S,99,0,1);sita(t,S,a);a.nae.at(12.6,10.6,kf(t,[.4,1.1],[1,.2])).r('head',0,0,38*sin(clamp((t-1)/3.6)*PI*2));a.tane.at(-16.6,10.6,kf(t,[.4,-1.1],[1,-.1])).r('head',0,0,-38*sin(clamp((t-1.2)/3.6)*PI*2));a.mayu.at(-4,8,.1).r('head',6*sin(t*2));for(const k of['nae','tane'])a[k].r('armL',-30).r('armR',-30)}},
 {s:7.5,k:.75,ja:'まわりの おとなの {話|はなし}を きいて うごく。',en:'Listen to the adults around you, then move calmly.',f(t,S,a,m){cam(S,14,14,6,112,.14,.24);heya(S,99,0,1);a.konomi.v(1).iku(t,.1,2.2,62,20,40,18,-PI/2-.2);if(t>2.3&&t<4.4)a.konomi.r('armR',-70+10*sin(t*7),0,20).r('armL',-20);const o=(k,x0,z0,x1,z1,l,y)=>{const q=t-l;if(q<2.4){a[k].at(x0,z0,k==='nae'?.2:-.1).suwaru().r('head',0,0,20)}else{a[k].iku(q,2.5,4.4,x0,z0,x1,z1,y);if(q<3.4)a[k].lean(kf(q,[2.4,16],[3.4,0]));if(q>5)a[k].tefuri(t)}};o('nae',12.6,10.6,24,24,0,.3);o('tane',-16.6,10.6,8,26,.2,.1);a.mayu.iku(t,2.9,4.6,-5,8,-9,27,.2)}}]};
/* 片手で机の足をつかみ、もう片手で頭を守る */
const mamoru=(A,k,h,S)=>{const n=k==='nae',g=n?'armL':'armR',o=n?'armR':'armL';A.r(g,mix(-150,-84,h),0,(n?62:-62)*h).r(o,mix(-150,-165,h),(n?14:-14)*h).r('head',9*h,0,(n?-7:7)*h);if(h>.75){A.kesu(g);S[n?'tuN.v':'tuT.v']=1}};
const sita=(t,S,a)=>{for(const k of['nae','tane'])a[k].at(0,0,0).suwaru();a.mayu.iki(t);a.konomi.at(62,20,-PI/2).v(0)};
const heya=(S,t,amp,oti)=>{S['tuN.v']=0;S['tuT.v']=0;S['heya.x']=amp*(.9*sin(t*17)+.5*sin(t*29+1));S['heya.z']=amp*.35*sin(t*23);S['hi.rz']=.16*min(amp,2)*sin(t*6.4);S['hi.rx']=.07*min(amp,2)*sin(t*5);S['tana.rx']=.012*amp*sin(t*17);const q=ease(oti*2);S['tsumi.rz']=-q*1.55;S['tsumi.x']=43+q*2;for(let i=0;i<6;i++){const u=clamp(oti*3.4-i*.42),d=u*u,hy=i<3?23.4:12.4;S[`hon${i}.x`]=-55+(i%3)*4.6+u*(i%2?3:-2);S[`hon${i}.y`]=mix(hy,1,d);S[`hon${i}.z`]=-27+u*(12+i*2.4);S[`hon${i}.rx`]=u*1.57;S[`hon${i}.ry`]=u*(i-2.5)*.5}};
/* ── 描く */
const BO=.27;/* ペットボトルの大きさ（人に合わせる） */
const scene=new T.Scene,cm=new T.PerspectiveCamera(26,1,5,1600),sun=new T.DirectionalLight('#fff3df',3.1),hemi=new T.HemisphereLight('#eef6ff','#b8b090',1.7);let rd,cv,now=null;const tama=[];let ink;
const naka={};/* 組んだ舞台 */
function kumitate(id){if(naka[id])return naka[id];const h=HON[id],g=new T.Group,o={},ko={};h.tukuru(g,o,ko);for(const k in ko)if(!ko[k].root.parent)g.add(ko[k].root);let s=0;h.T.forEach(q=>{q.t0=s;s+=q.s});h.nagasa=s;return naka[id]={g,o,ko}}
const hajime=(id,t)=>{const T=HON[id].T;let i=T.length-1;while(i&&t<T[i].t0)i--;return i};
function egaku(id,t){const N=kumitate(id),h=HON[id];t=clamp(t,0,h.nagasa-.001);if(now!==id){for(const k in naka)scene.remove(naka[k].g);scene.add(N.g);now=id;scene.background=TJ.toumei?null:new T.Color(h.bg)}
 const i=hajime(id,t),u=t-h.T[i].t0,ev=(i,u)=>{const S={},m={},a={};for(const k in N.ko){a[k]=act(S,k,N.ko[k]);a[k].ko=N.ko[k]}h.T[i].f(u,S,a,m);return[S,m]};
 const[S,m]=ev(i,u);if(i&&u<1.2){const P=ev(i-1,h.T[i-1].s)[0],f=ease(u/.5),c=ease(u/1.2);for(const k of new Set([...Object.keys(S),...Object.keys(P)])){if(/\.[vk]$|mizu\.c$/.test(k))continue;const d=/\.s[xyz]?$/.test(k)?1:0,x=S[k]??d,y=P[k]??d,e=k[0]==='c'&&k[1]==='.'?c:f;if(e<1)S[k]=mix(y,x,e)}}
 for(const k in N.ko)N.ko[k].ate(S,k);
 for(const k in N.o){const o=N.o[k];if(!o.isObject3D)continue;const v=(n,d)=>S[k+'.'+n]??d;if(S[k+'.x']!==undefined||S[k+'.y']!==undefined||S[k+'.z']!==undefined)o.position.set(v('x',o.position.x),v('y',o.position.y),v('z',o.position.z));o.rotation.set(v('rx',o.rotation.x*0),v('ry',0),v('rz',0));if(k==='bin'||k==='label'||k==='cap'||k==='mizu'||k==='hako'){const q=k==='bin'||k==='label'||k==='cap'?BO:1;o.scale.set(v('sx',1)*q,v('sy',1)*q,v('sz',1)*q)}else if(S[k+'.s']!==undefined||S[k+'.sy']!==undefined){const q=v('s',1);o.scale.set(q*v('sx',1),q*v('sy',1),q*v('sz',1))}if(S[k+'.v']!==undefined)o.visible=S[k+'.v']>.5;else if(o.userData.kakusu)o.visible=false}
 /* 手に持つ：[物, だれ, 手（armR・armL・ryo＝両手・head）, 傾き, にぎる高さ, 前へ]。tuku＝ボトルに付いているもの */
 N.g.updateMatrixWorld(true);
 const te=(who,h)=>{const P=N.ko[who].P,v=n=>P[n].localToWorld(new T.Vector3(0,n==='head'?1:-5.6,n==='head'?7:1.2));return h==='ryo'?v('armR').add(v('armL')).multiplyScalar(.5):v(h)};
 for(const[k,who,h,ph=0,gr=0,mae=0]of m.motsu||[]){const o=N.o[k],p=te(who,h),up=new T.Vector3(0,gr,0).applyEuler(new T.Euler(ph,0,0));o.position.set(p.x-up.x,p.y-up.y,p.z-up.z+mae);o.rotation.set(ph,0,0)}
 for(const[k,dy]of m.tuku||[]){const b=N.o.bin,p=new T.Vector3(0,dy*BO,0).applyEuler(b.rotation).add(b.position);N.o[k].position.copy(p);N.o[k].rotation.copy(b.rotation)}
 if(N.o.mizuM)N.o.mizuM.color.set(S['mizu.c']?'#7cc4df':'#d98b3a');
 /* しずく・紙吹雪・拍手のしるし */
 let n=0;const M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,V=new T.Vector3,Z=new T.Vector3,C=new T.Color,tubu=(x,y,z,s,c,r=0)=>{if(n>=160)return;M4.compose(V.set(x,y,z),q.setFromEuler(e.set(r,r*.7,0)),Z.set(s,s,s));ink.setMatrixAt(n,M4);ink.setColorAt(n,C.set(c));n++};const rn=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
 scene.updateMatrixWorld(true);
 if(m.sosogu){const w=N.o[m.sosogu].localToWorld(new T.Vector3(0,-9,0));for(let j=0;j<16;j++){const p=(u*2.1+j/16)%1;tubu(w.x+(rn(j)-.5)*1.1,max(1.2,w.y-p*p*13-.4),w.z+(rn(j+40)-.5)*1.1,.8,j%3?'#7cc4df':'#c9eef9')}}
 if(m.te||m.haku){const w=N.ko.konomi.P.armR.localToWorld(new T.Vector3(0,-5.6,2.3));if(m.te){tubu(w.x,w.y,w.z,1.5,'#7cc4df');tubu(w.x+.5,w.y+.6,w.z,.9,'#c9eef9')}else for(let j=0;j<9;j++){const p=m.haku+j*.05;tubu(w.x+(rn(j)-.5)*1.6,w.y+.6-min(p*p*22,w.y),w.z+1+p*3,.75,'#9fd8ec')}}
 if(m.dasu){const[x,y,z,c]=m.dasu;for(let j=0;j<22;j++){const p=(u*1.7+j/22)%1;const y2=y-p*p*(m.dasu[4]?16:y);tubu(x+(rn(j)-.5)*1.6+(m.dasu[4]?0:p*2),y2,z+(rn(j+9)-.5)*1.6,1.25,c)}}
 if(m.nagasu){const b=N.o.bin,w=new T.Vector3(0,25*BO,0).applyEuler(b.rotation).add(b.position);for(let j=0;j<14;j++){const p=(u*2.2+j/14)%1;tubu(w.x+(rn(j)-.5)*.7,max(2,w.y-p*p*12),w.z+(rn(j+9)-.5)*.7,.6,j%3?'#7cc4df':'#c9eef9')}}
 if(m.jaguchi){const[x,y,z,h]=m.jaguchi;for(let j=0;j<14;j++){const p=(u*2.4+j/14)%1;tubu(x+(rn(j)-.5)*.35,y-p*h,z+(rn(j+9)-.5)*.35,.55,j%3?'#7cc4df':'#c9eef9')}}
 if(m.kami!==undefined){for(let j=0;j<70;j++){const p=m.kami-rn(j)*.25;if(p<0||p>2.6)continue;const an=rn(j+7)*6.28,v=10+rn(j+90)*20;tubu((m.kx??20)+cos(an)*v*p,max(.4,17+(34+rn(j+3)*22)*p-42*p*p),(m.kz??0)+sin(an)*v*p*.7,1.3*clamp((2.6-p)*2),['#ff8a65','#ffd54f','#7ec8a4','#7fb7e6','#f3a6c0'][j%5],p*6+j)}}
 if(m.pan)for(const at of m.pan){const p=(u-at)/.5;if(p>0&&p<1)for(const[k,ds]of[['konomi',1],['nae',.8]]){const r=N.ko[k].root.position,y=(k==='konomi'?8.4:6.2);for(let j=0;j<8;j++){const an=j/8*6.28;tubu(r.x+5+cos(an)*(1.5+6*p)*.5,y+sin(an)*(1.5+6*p)*ds,r.z+cos(an)*(1.5+6*p)*ds,.9*(1-p),'#ffb84d')}}}
 if(m.koe)for(const[x,y,z,w,big]of m.koe){if(big)for(let r=0;r<5;r++){const an=(r/4-.5)*1.7,nb=2.2*abs(sin(u*10+r*.5));for(let j=0;j<6;j++){const L=5+nb+j*1.15;tubu(x+w*cos(an)*L,y+sin(an)*L,z,1.4-.13*j,'#ee6a2e')}}else for(let j=0;j<3;j++){const p=(u*.8+j/3)%1;tubu(x+w*(3+7*p),y+.5*sin(p*9+j),z,1.15*(1-p*.4),'#6aa3c8')}}
 if(m.hoshi){const[x,y,z]=m.hoshi;for(let j=0;j<5;j++){const an=u*5+j*1.257;tubu(x+cos(an)*6.5,y+sin(u*7+j)*.8,z+sin(an)*4.5,1.7,j%2?'#ffd54f':'#fff1b8',an)}}
 if(m.hokori){const[x,z,p]=m.hokori;if(p>0&&p<1)for(let j=0;j<16;j++){const an=j/16*6.28;tubu(x+cos(an)*(3+9*p),.8+5*p*(1-p)*rn(j),z+sin(an)*(2+7*p),2.2*(1-p),'#e7d5b0',an)}}
 /* 舞台ごとの小さな粒：[x,y,z,大きさ,色,傾き] */for(const q of m.tubu||[])tubu(...q);ink.castShadow=!m.kagenashi;
 ink.count=n;ink.instanceMatrix.needsUpdate=true;if(ink.instanceColor)ink.instanceColor.needsUpdate=true;
 const as=cm.aspect,k=as<1.5?1.5/max(as,.5)*(as<1?.8:1):1,d=S['c.d']*1.12*k,ya=S['c.yaw'],p=S['c.p'],y=S['c.y']-(as<1?0:d*TJ.sage);const X=S['c.x']+(as<1?S['c.px']||0:0);/* 縦長の画面だけ横へずらす */cm.position.set(X+sin(ya)*cos(p)*d,y+sin(p)*d,S['c.z']+cos(ya)*cos(p)*d);cm.lookAt(X,y,S['c.z']);rd.render(scene,cm);return i}
function ookisa(w,h,dpr=1){rd.setPixelRatio(dpr);rd.setSize(w,h,false);cm.aspect=w/h;cm.updateProjectionMatrix()}
async function hiraku(c,src,o={}){cv=c;TJ.toumei=!!o.toumei;rd=new T.WebGLRenderer({alpha:TJ.toumei,canvas:c,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!o.roku});rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=.95;
 const b=await(await fetch(src)).arrayBuffer(),n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));IDX=J.idx;NK=J.nk;PAL=J.pal.map(c=>new T.Color('#'+c));BODY=new Uint8Array(b,4+n);
 sun.position.set(-70,150,110);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-130,right:130,top:110,bottom:-110,near:20,far:420});sun.shadow.bias=-.0005;sun.shadow.normalBias=.5;sun.shadow.radius=3;scene.add(sun,hemi);
 ink=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.5}),160);ink.frustumCulled=false;ink.castShadow=true;ink.setColorAt(0,new T.Color('#fff'));scene.add(ink)}
const ruby=s=>s.replace(/\{([^|]+)\|([^}]+)\}/g,'<ruby>$1<rp>（</rp><rt>$2</rt><rp>）</rp></ruby>'),hira=s=>s.replace(/\{([^|]+)\|[^}]+\}/g,'$1');
for(const k in HON){let s=0;HON[k].T.forEach(q=>{q.t0=s;s+=q.s});HON[k].nagasa=s}
/* 別のファイルから、舞台を足す（toshokan.js など） */
const tasu=(id,h)=>{HON[id]=h;let s=0;h.T.forEach(q=>{q.t0=s;s+=q.s});h.nagasa=s},bu={T,K,Ko,mono,hako,dai,cam,kf,clamp,ease,mix,IRO};
const TJ={tasu,bu,HON,hiraku,egaku,ookisa,hajime,ruby,hira,sage:0,toumei:false};return TJ})();
