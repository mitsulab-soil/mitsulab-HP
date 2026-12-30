/* © mitsulab. 「世界のひろげかた」。こびっとが遊びながら積んだ、低くてふぞろいな積み石。こびっとと同じ粒で組む。
   段落ひとつが、石ひとつ。文の長さに合わせて石を切り、みじかい段のわきには、こびっとの居場所をあける。
   石の画は大きさが決まった時に一度だけ描く。動くのは、こびっとだけ（kobito.js の __KB）。文は本物の文字のまま、石の上にある */
(()=>{const hi=document.querySelector('.hi');if(!hi)return;
const TSUKURU=0;/* 1＝こびっとが石を運んではめ、積んで崩す。0＝石ははじめから置いてあり、こびっとはそばにいるだけ */
/* 段落を三つの列に分ける（読む順のまま。左を上から下へ、つぎに真ん中、右）。文が入れ替わっても、真ん中が低くなる分け方を探す */
const bun=hi.querySelector('.bun'),KI=(()=>{const e=[hi.querySelector('header'),...bun.children],n=e.length,ta=(q,w)=>(q.querySelectorAll('.gyo').length?[...q.querySelectorAll('.gyo')]:[q]).reduce((a,o)=>a+Math.max(1,Math.ceil(o.textContent.length/w)),0)*28+26,su=(a,b,w)=>e.slice(a,b).reduce((v,q)=>v+(q.localName==='header'?84:q.matches('.m-mf-q')?60:q.matches('.m-mf-s')?q.querySelectorAll('br').length*28+54:ta(q,w)),0);
 const da=e.flatMap((q,i)=>q.hasAttribute('data-r')?[i]:[]);let best=da.length===2?[0,...da]:[1e9,1,2];if(best[0])for(let i=2;i<n-1;i++)for(let j=i+1;j<n;j++){const A=su(0,i,24),B=su(i,j,21),C=su(j,n,21),v=Math.max(A,C)+Math.max(0,B+60-Math.min(A,C))*3;if(v<best[0])best=[v,i,j]}
 if(bun.textContent.length<430||da.length===2)hi.classList.add('mijikai_');const r=[0,best[1],best[2],n];for(let i=0;i<3;i++){const d=document.createElement('div');d.className='hi_r';d.append(...e.slice(r[i],r[i+1]));bun.append(d)}return r})();
const SP=matchMedia('(max-width:760px)'),NE=matchMedia('(max-width:1180px)'),cv=document.createElement('canvas');cv.className='hi_c';cv.setAttribute('aria-hidden','true');hi.prepend(cv);
const h1=(x,y,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},nami=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h1(i,j)*(1-u)+h1(i+1,j)*u)*(1-v)+(h1(i,j+1)*(1-u)+h1(i+1,j+1)*u)*v},cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const FU=16,OX=.20,OY=.36;/* 石の厚み（粒）と、奥へのずれ */
let W=0,H=0,g=4,X0=0,Y0=0,DAN=[],DAI=null,seki=null;
/* 文の場所を測り、石の形を決める（単位は粒） */
const hakaru=()=>{const r0=hi.getBoundingClientRect(),sp=SP.matches;g=sp?3:4;const K=[hi.querySelector('header'),...hi.querySelectorAll('.hi_r>p')],mg=sp?4:9,ue=(sp?16:26),shita=(sp?24:26);
 W=Math.ceil(r0.width/g)+(sp?0:26);X0=sp?0:-10;Y0=-ue;H=Math.ceil(r0.height/g)+ue+shita;
 const RE=[...hi.querySelectorAll('.hi_r')].map(e=>{const r=e.getBoundingClientRect();return{l:Math.round((r.left-r0.left)/g)-X0,r:Math.round((r.right-r0.left)/g)-X0,t:r.top,b:r.bottom}}),cl0=RE[0].l,cr0=RE.at(-1).r;
 DAN=K.map((e,i)=>{const r=e.getBoundingClientRect(),R=[],w=document.createTreeWalker(e,4);while(w.nextNode()){const q=document.createRange();q.selectNodeContents(w.currentNode);R.push(...[...q.getClientRects()].filter(a=>a.width>1))}const l=Math.min(...R.map(a=>a.left)),m=Math.max(...R.map(a=>a.right));
  return{e,i,c:i<KI[1]?0:i<KI[2]?1:2,t:Math.round((r.top-r0.top)/g)-Y0,b:Math.round((r.bottom-r0.top)/g)-Y0,tl:Math.round((l-r0.left)/g)-X0,tr:Math.round((m-r0.left)/g)-X0,ana:[]}});
 const n=DAN.length,pad=sp?4:8,mawari=sp?4:6,semai=sp?13:22;
 /* 列のさかいは、となりの石とかみ合わせる */
 for(const d of DAN){const c=RE[d.c],y=c.b-9,q=RE.filter(o=>o!==c&&o.t<y&&o.b>y),a=q.filter(o=>o.r<=c.l).at(-1),b=q.find(o=>o.l>=c.r),f=n=>h1(d.i,n);
  d.L=a?(a.r+c.l>>1)-(f(1)*5|0):Math.max(1,c.l-mg-(f(1)*(sp?3:8)|0)+(sp?1:3));d.R=b?(c.r+b.l>>1):Math.min(W-(sp?5:8),c.r+mg-(sp?2:4)+(f(7)*(sp?5:12)|0));if(!b&&!a&&!sp)d.R=Math.max(d.R,d.tr+8)}
 /* 題の石だけ、文の長さに切る */
 DAN[0].R=Math.min(DAN[0].tr+pad+(sp?2:6),DAN[0].R);
 /* 足もと。台石は置かない */
 {const b=Math.max(...DAN.map(d=>d.b));DAI={i:n,t:b,b:b,L:Math.max(1,Math.min(...DAN.map(d=>d.L))),R:Math.max(...DAN.map(d=>d.R)),tl:1e4,tr:0,ana:[]}}
 /* 狭い画面：蜂・木・計算機の行のわきと、式の上に、こびっとの居場所をあける [左,右,向き,上,下] */
 if(NE.matches)for(const d of DAN){if(d.e.classList.contains('m-ko')&&d.R-mawari-(d.tr+pad)>=semai)d.ana.push([d.tr+pad,Math.min(d.R-mawari,d.tr+pad+54),1,d.t+4,d.b-3]);if(d.e.classList.contains('m-mf-q'))d.ana.push([d.L+5,d.R-5,2,d.t+4,d.t+42])}
return{cl0,cr0}};
const egaku=()=>{hi.style.setProperty('--g',(SP.matches?3:4)+'px');const{cl0,cr0}=hakaru(),sp=SP.matches,n=W*H,M=new Uint8Array(n),T=new Float32Array(n),at=(x,y)=>x<0||y<0||x>=W||y>=H?0:M[y*W+x],ht=(x,y)=>at(x,y)?T[y*W+x]:-6;
 const yuka=DAI.b;
 /* どの粒が、どの石のものか */
 const A=[...DAN,DAI],I=new Uint8Array(n);for(const d of A)for(let y=Math.max(0,d.t);y<d.b;y++)for(let x=d.L;x<d.R;x++)if(!d.ana.some(([a,b,,c,e])=>x>=a&&x<b&&y>=c&&y<e))I[y*W+x]=d.i+1;
 /* となりの石と、凹凸でかみ合わせる。首が細く、頭がひろい段々の四角 */
 const deru=(d,x,y,v,k)=>{/* v=0 下へ／1 右へ。k=深さ */for(let o=0;o<k;o++){const r=o===0?4:o===k-1?4:5;for(let q=-r;q<=r;q++){const X=v?x+o:x+q,Y=v?y+q:y+o;if(X>1&&X<W-2&&I[Y*W+X])I[Y*W+X]=d.i+1}}};
 for(const d of DAN){const u=A.find(o=>o.t>=d.b-1&&o.t<=d.b+1&&o.L<d.R&&o.R>d.L);if(u){const l=Math.max(d.L,u.L)+9,r=Math.min(d.R,u.R)-9,x=Math.round(l+(r-l)*(.12+.76*h1(d.i,41)));if(r-l>4)deru(d,x,d.b,0,3);if(r-l>60)deru(d,Math.round(l+(r-l)*((x-l)/(r-l)>.5?.14:.86)),d.b,0,3)}
  const m=DAN.filter(o=>Math.abs(o.L-d.R)<7&&o.c!==d.c&&Math.min(o.b,d.b)-Math.max(o.t,d.t)>14)[0];if(m)deru(d,d.R-(d.R-m.L>0?d.R-m.L:0),Math.round((Math.min(m.b,d.b)+Math.max(m.t,d.t))/2),1,4)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=I[y*W+x];if(!id)continue;const d=A[id-1];
   /* 文のある所は磨いた面。まわりは、八粒ずつの粗い積み石 */
   const mg=sp?3:5,me=x>=d.tl-mg&&x<Math.max(d.tr+mg,d.tl)&&y>d.t+2&&y<d.b-3,sx=(d.i*5)%8,bx=Math.floor((x+sx)/8),by=Math.floor((y-d.t)/8),fx=(x+sx)%8,fy=(y-d.t)%8,yo=h1(bx,by,d.i);
   let t=me?1:Math.floor(yo*1.7);if(!me&&(fx===0||fy===0))t-=1;
   const mi=I[y*W+x+1],sh=y<H-1?I[y*W+W+x]:0,hd=I[y*W+x-1],ue=y?I[y*W-W+x]:0;if(mi&&mi!==id||sh&&sh!==id)t=-3;else if(!mi||!sh||!hd||!ue)t=Math.min(t,0);
   /* かどの欠け */
   const kx=Math.min(x-d.L,d.R-1-x),ky=Math.min(y-d.t,d.b-1-y);if(kx>=0&&ky>=0&&kx+ky<1+(h1(d.i,x<d.L+9?1:2,y<d.t+9?3:4)*2.2|0)&&(!mi||!hd||!ue))continue;
   M[y*W+x]=1;T[y*W+x]=t}
 /* 積みかけの石 */
 const oku=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i%(w-1)||j%(h-1))&&y-1-j>=0){M[(y-1-j)*W+x+i]=1;T[(y-1-j)*W+x+i]=i===0||j===0||i===w-1||j===h-1?0:1}};
 {const a=DAN[0];oku(a.L+3,a.t,sp?9:11,sp?7:8);if(!sp)oku(a.R-17,a.t,9,5)}
 const dpr=Math.min(2,devicePixelRatio||1),px=W*g,py=H*g;cv.width=px*dpr;cv.height=py*dpr;cv.style.cssText=`left:${X0*g}px;top:${Y0*g}px;width:${px}px;height:${py}px`;const x=cv.getContext('2d');x.scale(dpr,dpr);
 /* 草の生えた所 */
 const KU=[[86,122,58],[112,148,72],[68,100,50]],kusa=new Map;for(let X=0;X<W;X++)for(let Y=DAN[0].t;Y<H;Y++)if(at(X,Y)&&!at(X,Y-1)&&nami(X*.09+3,Y*.31)>.66){const k=1+(h1(X,Y,2)*4|0);for(let j=0;j<k;j++)kusa.set((Y+j)*W+X,KU[h1(X,Y+j)*3|0])}
 const iro=(X,Y,k=1,k2)=>{const u=k2?0:kusa.get(Y*W+X);if(u)return u.map(v=>v*k*(.95+.1*h1(X,Y)));const s=k*(I[Y*W+X]?.955+.085*h1(I[Y*W+X],9):1)*(.955+.05*h1(X,Y))*(.93+.11*nami(X*.05,Y*.05)),d=nami(X*.031+7,Y*.04+2);return[240*s,222*s*(1-.02*d),188*s*(1-.07*d)]},css=c=>`rgb(${c.map(v=>cl(v,0,255)|0).join()})`;
 /* 地面の影：左奥へ */
 {const d=DAI,y=yuka*g,l=(d.L-(sp?20:12))*g,r=(d.R+10)*g,m=(l+r)/2;x.save();x.translate(m,y);x.scale(1,.055);const q=x.createRadialGradient(0,0,0,0,0,(r-l)/2);q.addColorStop(0,'rgba(12,16,28,.78)');q.addColorStop(.72,'rgba(12,16,28,.55)');q.addColorStop(1,'rgba(12,16,28,0)');x.fillStyle=q;x.beginPath();x.arc(0,0,(r-l)/2,0,7);x.fill();x.restore()}
 for(const[X,Y,w]of[]){x.fillStyle='rgba(12,16,28,.42)';x.beginPath();x.moveTo((X+w)*g,Y*g);x.lineTo(X*g,Y*g);x.lineTo((X-13)*g,(Y-5)*g);x.lineTo((X+w-13)*g,(Y-7)*g);x.fill()}
 /* 奥の面（上と右）。奥から手前へ */
 const S=[];for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(at(X,Y)){if(!at(X,Y-1)){let o=0;for(let j=2;j<70;j++)if(at(X,Y-j)){o=1;break}S.push([X,Y,0,o])}if(!at(X+1,Y)){let o=0;for(let j=1;j<60;j++)if(at(X+1+j,Y)){o=1;break}S.push([X,Y,1,o])}}
 for(let z=FU-1;z>=0;z--)for(const[X,Y,m,o]of S){const ux=z*OX*g,uy=-z*OY*g,k=m?(o?.52:.80)*(1-.012*z):(o?.64-.012*z:1.08);x.fillStyle=css(m?iro(X-z,Y,k,1):iro(X,Y,k*(.97+.05*h1(X,z,Y))));x.beginPath();if(m){const a=(X+1)*g+ux,b=Y*g+uy;x.moveTo(a-.3,b);x.lineTo(a+OX*g+.3,b-OY*g);x.lineTo(a+OX*g+.3,b-OY*g+g+.4);x.lineTo(a-.3,b+g+.4)}else{const a=X*g+ux,b=Y*g+uy;x.moveTo(a-.2,b+.4);x.lineTo(a+g+.4,b+.4);x.lineTo(a+g+OX*g+.4,b-OY*g);x.lineTo(a+OX*g-.2,b-OY*g)}x.fill()}
 /* 正面 */
 const o=document.createElement('canvas');o.width=W;o.height=H;const p=o.getContext('2d'),im=p.createImageData(W,H);
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(!at(X,Y))continue;const t=ht(X,Y),r=ht(X+1,Y),u=ht(X,Y-1),l=ht(X-1,Y),s=ht(X,Y+1);let k=.93;k+=(r<t?.055:r>t?-.10:0)+(u<t?.075:u>t?-.10:0)-(l<t?.05:0)-(s<t?.10:0);
  const c=iro(X,Y,k),q=(Y*W+X)*4;im.data[q]=c[0];im.data[q+1]=c[1];im.data[q+2]=c[2];im.data[q+3]=255}
 p.putImageData(im,0,0);x.imageSmoothingEnabled=false;x.drawImage(o,0,0,px,py);
 /* 参道の木の影が、石の上にも落ちる */
 const f=g*2.2,kw=Math.ceil(px/f),kh=Math.ceil(py/f),w=document.createElement('canvas');w.width=kw;w.height=kh;const e=w.getContext('2d');e.lineCap='round';e.strokeStyle='#1d2438';let sd=5;const R=()=>h1(sd++,3);
 const eda=(X,Y,an,le,hu,n)=>{const nx=X+Math.cos(an)*le,ny=Y+Math.sin(an)*le;e.lineWidth=hu;e.beginPath();e.moveTo(X,Y);e.quadraticCurveTo((X+nx)/2+(R()-.5)*le*.3,(Y+ny)/2+(R()-.5)*le*.3,nx,ny);e.stroke();if(n>0)for(let i=0;i<(R()>.4?3:2);i++)eda(nx,ny,an+(R()-.5)*1.5,le*(.62+.25*R()),hu*.62,n-1)};
 const ko=Math.max(2,Math.round(kh/(kw*.62)));for(let i=0;i<ko;i++)eda(kw*(1.06+.1*R()),kh*(i+.75)/ko,Math.PI*(1.10+.12*R()),kw*.30,sp?7:12,5);
 x.save();x.globalCompositeOperation='source-atop';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.globalAlpha=.078;for(const[a,b]of[[0,0],[f*.7,0],[-f*.7,0],[0,f*.7],[0,-f*.7]])x.drawImage(w,a,b,kw*f,kh*f);
 const q=x.createLinearGradient(0,0,px,0);x.globalAlpha=1;q.addColorStop(0,'rgba(34,40,62,.20)');q.addColorStop(1,'rgba(255,226,170,.05)');x.fillStyle=q;x.fillRect(0,0,px,py);x.restore();
 seki={yuka,cl0,cr0};hi.classList.add('dekita_')};
/* ── こびっとたち。置き場ごとに小さな台をひとつ。見えている間だけ動く */
const kake=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const p=a[r*4],q=a[r*4+1],s=a[r*4+2];for(let c=0;c<4;c++)o[r*4+c]=p*b[c]+q*b[4+c]+s*b[8+c];o[r*4+3]+=a[r*4+3]}return o};
const ie=[];
const sumu=()=>{const Q=window.__KB;if(!Q||ie.length)return;const{dai,Hito,Tobu,Mono,BIT:u}=Q,Z=6,era=(...l)=>l.find(k=>Q.aru(k))||'mimi';
 /* 場所 P()＝粒で [左, 床, 幅, 高さ, 床の下]、L(w)＝出る者。x は粒、z は手前へ粒 */
 const oku=(P,L)=>{const w=document.createElement('div');w.className='hi_k';hi.append(w);const o={w,P};ie.push(o);
  o.oku=()=>{const p=P();w.style.display=p?'':'none';if(!p)return;const[x,y,a,h,s]=p;w.style.cssText=`left:${(x+X0)*g}px;top:${(y+Y0-h)*g}px;width:${a*g}px;height:${(h+s)*g}px`};o.oku();
  dai(w,'left:0;top:0;width:100%;height:100%',(W,H)=>{const f=g*Z/u,p=P()||[0,0,40,30,4],e=OY*Z;return{cam:[W/2,H-p[4]*g-f*e/Z,f,e],Z:0,al:.62,ex:.98,mi:1,hiro:.02,L:p?L(p[2],p):[]}})};
 const H=(k,x,z,dan,o={})=>{const q=a=>[a[0]*u,-Z+a[1]*u];dan=dan.map(d=>d.f?{...d,to:q(d.f)}:d);dan[0].p=q([x,z]);const h=new Hito(k,u,dan,{...o,y:(o.y||0)*u});
  if(o.mochi){const b=h.katati.bind(h);h.katati=()=>{const l=b(),m=l.find(p=>p[0]==='n_'+k+'_armR')?.[1];if(m)l.push([o.mochi,kake(m,[1,0,0,-4.5,0,1,0,3,0,0,1,1.5])]);return l}}return h};
 const ishi=(x,z,y=0,r=0)=>new Mono('tsumiki',0,()=>[x*u,y*u,-Z+z*u,0,r,0,u]);
 /* 二人で石を運び、置いて、また取りにいく */
 const hakobi=(ka,kb,x0,x1,z)=>{const v=17*u,T=(x1-x0)/17,R=Math.PI/2,t1=1.2+T,t2=t1+2.6,t3=t2+T,mk=(k,s)=>H(k,x0+s,z,[{t:0,a:'mochiage',yaw:R*.7},{t:1.2,f:[x1+s,z],v,a:'hakobu',ato:'mochiage'},{t:t1,a:'mochiage',yaw:.2},{t:t2,f:[x0+s,z],v,a:'hakobu',ato:'mochiage',ma:t3-t2+.6}]),a=mk(ka,-6.5),b=mk(kb,6.5);
  return[a,b,new Mono('tsumiki',0,()=>[(a.x+b.x)/2,(22.5+.5*Math.sin((a.tt||0)*9))*u,(a.z+b.z)/2,0,.0,0,u])]};
 const RET=()=>D(KI[2]).t>D(KI[1]).b-3,D=i=>DAN[i],na=DAN.length,sp=()=>SP.matches,ana=(i,s)=>()=>{const d=D(i<0?na+i:i),q=d.ana.find(a=>a[2]===s);return q&&[q[0],q[4],q[1]-q[0]+1,q[4]-q[3],1]};
 /* 世界を作る材料、P・M・R・E の四つの石。のこりを、こびっとが運んで、となりへはめる */
 const zairyo=(P,x0,kazu,L,MA)=>{const N=14,box=document.createElement('div');box.className='hi_k hi_z';hi.append(box);const NA=[['気づく',1,'蜂の色で気づく世界'],['意味をつける',10,'明るさを数で読む世界'],['つなげる',7,'風の流れでつながる世界'],['まわりのもの',6,'雨あがりの世界']];const ugo=TSUKURU&&!Q.still;let ima=-1,mado=0,m=0,sumi=ugo?0:1,hajime=!ugo;
  const S=[..."PMRE"].map((ch,i)=>{const b=document.createElement('button');b.type='button';b.className='hi_b';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','「'+NA[i][0]+'」の石。'+NA[i][2]+'を見る');b.append(ishiji(ch,i));b.onclick=()=>{ima=ima===i?-1:i;S.forEach((q,j)=>{q.setAttribute('aria-pressed',String(j===ima));q.classList.toggle('kae_',j===ima)});sumi=1};box.append(b);return b}),o={w:box,P};ie.push(o);let w=0,h=0;/*ishimado*/
  /* 石の窓：四つの石の上に立つ、四角いわく。中は、うしろの景色が見える */
  const wk=document.createElement('canvas');wk.style.cssText='position:absolute;image-rendering:pixelated;filter:drop-shadow(0 3px 4px #0b0e1273)';wk.setAttribute('aria-hidden','true');box.prepend(wk);
  const waku=()=>{const[a,b,c]=MA(),p=P(),n=Math.round(c*2),f=c<10?3:4,O=n+2*f,U=3,x=wk.getContext('2d');wk.width=O+U;wk.height=O+U;wk.style.left=(a-p[0]-c-f)*g+'px';wk.style.top=(b-p[1]+p[3]-c-f-U)*g+'px';wk.style.width=(O+U)*g+'px';wk.style.height=(O+U)*g+'px';
   const q=(X,Y,k)=>{const s=k*(.95+.07*h1(X*3+5,Y*7+2));x.fillStyle=`rgb(${[240*s,222*s,188*s].map(v=>cl(v,0,255)|0)})`;x.fillRect(X,Y,1,1)};
   for(let z=U;z>0;z--){for(let i=0;i<O;i++)q(i+z,U-z,1.07-z*.012);for(let i=0;i<O;i++)q(O-1+z,i+U-z+(z===U?0:0),.76-z*.02)}
   for(let Y=0;Y<O;Y++)for(let X=0;X<O;X++){const nx=X-f,ny=Y-f;if(nx>=0&&nx<n&&ny>=0&&ny<n)continue;const yoko=Y<f||Y>=O-f,L=yoko?(X+(Y<f?0:5))%11:Y%9,me=L===0&&X>0&&X<O-1&&Y>0&&Y<O-1,b_=.93+.05*h1(yoko?(X+(Y<f?0:5))/11|0:X<f?40:41,yoko?(Y<f?1:2):Y/9|0);let k=b_;if(me)k-=.17;if(Y===0||ny===n)k+=.10;if(Y===O-1||ny===-1&&nx>=0&&nx<n)k-=.17;if(X===O-1||nx===-1&&ny>=0&&ny<n)k-=.10;q(X,Y+U,k)}
   /* 上のかどに、苔をすこし */
   for(const[X,l]of[[1,4],[2,3],[3,5],[4,2],[O-6,3],[O-5,4]])for(let j=0;j<l;j++){x.fillStyle=['#567a3a','#6f9448','#446432'][h1(X,j)*3|0];x.fillRect(X,U-1+j,1,1)}};
  const oku1=(i,x,y)=>{S[i].style.transform=`translate(${((x-N/2)*g).toFixed(1)}px,${((h-y-N-3)*g).toFixed(1)}px)`};
  const ba=i=>x0(w)+i*N,oita=i=>oku1(i,ba(i)+N/2,0);let K=[];o.oku=()=>{const p=P();box.style.display=p?'':'none';if(!p)return;w=p[2];h=p[3];box.style.cssText=`left:${(p[0]+X0)*g}px;top:${(p[1]+Y0-h)*g}px;width:${w*g}px;height:${h*g}px`;for(let i=0;i<4;i++){S[i].style.width=N*g+'px';S[i].style.height=(N+3)*g+'px';S[i].firstChild.style.width=(N+4)*g+'px';if(i<kazu||!ugo)oita(i);else oku1(i,L(w)[i-kazu].x,0)}waku()};o.oku();
  oku(P,w=>{K=[];const C=w/2,l=L(w);return Q.still?[]:!ugo?l.map((q,n)=>H(era(q.k,'mimi'),q.ka-C,-2,[{t:0,a:n?'tatsu':'suwaru',yaw:-.3},{t:5+n*2,a:'tefuri',yaw:0},{t:7.5+n*2,a:n?'suwaru':'tatsu',yaw:-.2,ma:4}])):l.map((q,n)=>{const i=kazu+n,m=ba(i)+N/2,T=Math.abs(q.x-m)/15,a=1.4+n*1.5,t1=a+.9,t2=t1+T,k=H(era(q.k,'mimi'),q.x-C,-1,[{t:0,a:'tatsu',yaw:.2},{t:a,a:'mochiage',yaw:-.3},{t:t1,f:[m-C,-1],v:15*u,a:'hakobu',ato:'mochiage'},{t:t2+.35,a:'tatsu',yaw:.1},{t:t2+1.1,f:[q.ka-C,-2],v:15*u,a:'aruku',ato:'tatsu'},{t:t2+1.1+Math.abs(q.ka-m)/15+.5,a:'tefuri',yaw:0},{t:t2+4+Math.abs(q.ka-m)/15,a:q.ato||'suwaru',yaw:-.3,ma:1e6}]);
   const st=k.step.bind(k);let ot=0;k.step=(t,dt)=>{st(t,dt);const X=k.x/u+C;if(t<a)oku1(i,q.x,0);else if(t<t1)oku1(i,q.x,22*Math.min(1,(t-a)/.5));else if(t<t2)oku1(i,X,22+.5*Math.sin(t*9));else{const f=Math.min(1,(t-t2)/.32);oku1(i,m,22*(1-f*f));if(f>=1&&!ot){ot=1;if(n===l.length-1){sumi=1;if(ima<0)setTimeout(()=>ima<0&&S[0].click(),500)}}}};return k})});
  /* 小さな世界。押した石の世界へ、しずくのように開きなおす */
  const SA=window.SANDO;let mi=false,q0=0;if(SA)new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v===mi)return;mi=v;if(v){wa();if(hajime){hajime=false;setTimeout(()=>ima<0&&S[0].click(),900)}}else SA.mado=[]}).observe(box);
  const wa=()=>{if(!mi)return;requestAnimationFrame(wa);const n=performance.now();if(document.hidden||!DAN.length)return;const[a,b,c]=MA(),r=hi.getBoundingClientRect(),R=c*g,M=ima<0?0:NA[ima][1],ka=M!==m;mado+=((ka||!M||!sumi?0:R)-mado)*(Q.still?1:.22);if(ka&&mado<2)m=M;if(mado<1&&!m){if(q0){q0=0;SA.mado=[]}return}q0=1;SA.mado=[{k:'hi',x:r.left+(a+X0)*g,y:r.top+(b+Y0)*g,r:mado,m}]}};
 const ishiji=(m,i)=>{const F={P:'1110/1001/1001/1110/1000/1000/1000',M:'10001/11011/10101/10101/10001/10001/10001',R:'1110/1001/1001/1110/1010/1001/1001',E:'1111/1000/1000/1110/1000/1000/1111'}[m].split('/'),c=document.createElement('canvas'),x=c.getContext('2d'),N=14;c.width=N+4;c.height=N+3;const p=(X,Y,k)=>{const s=k*(.94+.07*h1(X+i*17,Y)),[a,b,d]=[[240,222,188],[232,216,186],[244,224,182],[236,220,192]][i];x.fillStyle=`rgb(${[a*s,b*s,d*s].map(v=>cl(v,0,255)|0)})`;x.fillRect(X,Y,1,1)};
  for(let Y=0;Y<N+3;Y++)for(let X=0;X<N+4;X++){const y=Y-3,ko=i<3&&(X===N&&y>=6&&y<=7||(X===N+1||X===N+2)&&y>=5&&y<=8),he=i>0&&(X===0&&y>=6&&y<=7||(X===1||X===2)&&y>=5&&y<=8);if(X>=N&&!ko||y<0&&X>=N)continue;if(y<0){p(X,Y,1.05+y*.03);continue}if(he){x.fillStyle='#4a3d2b';x.fillRect(X,Y,1,1);continue}p(X,Y,.95+(y===0?.07:0)-(y===N-1?.24:0)-(X===N-1&&!(y>=6&&y<=7)?.2:0)-(X===0?.05:0));const r=F[y-3],q=X-5;if(r&&r[q]==='1'){x.fillStyle='#4d3e2c';x.fillRect(X,Y,1,1)}}
  c.style.cssText='position:absolute;left:0;top:0;image-rendering:pixelated;will-change:transform';return c};
 const PC=()=>!sp(),semai=()=>{const d=D(KI[1]);return d.R-d.L<76};
 const ban=c=>DAN.findIndex(d=>d.e.classList.contains(c)),iQ=ban('m-mf-q'),iK=ban('m-ko');
 /* PC は真ん中のくぼみ、スマホは式の上のくぼみで */
 const BA=()=>{if(NE.matches)return ana(iQ,2)();const d=D(KI[1]);return[d.L,d.t,d.R-d.L,50,8]};
 zairyo(BA,w=>NE.matches?5:6,2,w=>NE.matches?[{k:'megane',x:72,ka:w-21},{k:'mimi',x:90,ka:w-7,ato:'tatsu'}]:[{k:'megane',x:w-24,ka:w-26},{k:'mimi',x:w-10,ka:w-12,ato:'tatsu'}],
  ()=>{const p=BA();return NE.matches?[p[0]+39.5,p[1]-26.5,6.5]:[p[0]+34.5,p[1]-36.5,15.5]});
 /* 蜂・木・計算機のそばに、ブン・ナエ・碧。PC は右の石の上、スマホは行のわき */
 oku(()=>{if(NE.matches)return ana(iK,1)();const d=D(KI[2]);return RET()?null:[d.L,d.t,d.R-d.L,44,12]},(w,p)=>{const s=NE.matches,z=s?-6:-1.2;return[new Tobu('hachi',u,(s?[[-.37,.04],[-.27,.14],[-.33,-.02]]:[[-.34,.08],[-.12,.20],[-.24,.05]]).map(([x,y])=>[x*w*u,y*p[3]*u,Z+.1]),7),H('nae',s?w*.07:w*.06,z,[{t:0,a:s?'tatsu':'ashibura',yaw:.05},{t:6,a:'tefuri',yaw:0},{t:8.5,a:s?'tatsu':'ashibura',yaw:-.1,ma:4}]),H('aoi',s?w*.36:w*.27,z,[{t:0,a:'suwaru',yaw:-.25},{t:5,a:'tatsu',yaw:.1},{t:9,a:'suwaru',yaw:-.25,ma:4}])]});
 /* 積んで、くずして、また積む子 */
 oku(()=>{const d=DAI,w=46;return[d.R-w-(sp()?0:10),d.b+(sp()?20:25),w,40,8]},w=>{if(!TSUKURU)/*tsukuranai*/return[H(era('ame'),-4,0,[{t:0,a:'suwaru',yaw:.3},{t:6,a:'tefuri',yaw:0},{t:8.5,a:'tatsu',yaw:.2,ma:4}])];const X0=0,x1=9.5,x2=18.5,k=H(era('ame'),X0-11,0,[{t:0,a:'tatsu',yaw:.5},{t:2.5,a:'osu',yaw:1.5},{t:3.4,a:'tobu',yaw:.4},{t:4.8,f:[x1,8],v:16*u,a:'aruku',ato:'mochiage'},{t:7.2,f:[X0,8],v:14*u,a:'hakobu',ato:'mochiage'},{t:8.3,f:[x2,8],v:16*u,a:'aruku',ato:'mochiage'},{t:10.6,f:[X0,8],v:14*u,a:'hakobu',ato:'mochiage'},{t:12.3,f:[X0-11,0],v:16*u,a:'aruku',ato:'tefuri'},{t:15,a:'tatsu',yaw:.5,ma:2}]),
   e=(a,b,t)=>{t=cl(t,0,1);return a+(b-a)*t},ishi1=(n,xg,ta,tb,tc)=>new Mono('tsumiki',0,()=>{const t=k.mt||0,yo=n*8;let x=X0,y=yo,z=0,r=0;if(Q.still||t<3.1);else if(t<ta){const f=cl((t-3.1-(2-n)*.08)/.45,0,1);x=e(X0,xg,f);y=yo*(1-f*f);r=-f*Math.PI/2}else if(t<tb){const f=cl((t-ta)/.45,0,1);x=e(xg,k.x/u,f);y=e(0,22,f);z=e(0,8,f)}else if(t<tc){x=k.x/u;y=22;z=8}else{const f=cl((t-tc)/.3,0,1);y=e(22,yo,f*f);z=e(8,0,f)}
    return[x*u,y*u+(r?4*u*(1-Math.cos(r))+0:0)*0,-Z+z*u,0,0,0,u]});return[new Mono('tsumiki',0,()=>[X0*u,0,-Z,0,0,0,u]),ishi1(1,x1,6.6,7.2,7.95),ishi1(2,x2,9.95,10.6,12.0),k]})};
let t=0,w0=0,h0=0;const nao=()=>{const r=hi.getBoundingClientRect();if(Math.abs(r.width-w0)<1&&Math.abs(r.height-h0)<2)return;w0=r.width;h0=r.height;egaku();ie.forEach(o=>o.oku())};
const go=async()=>{try{await Promise.race([document.fonts.ready,new Promise(f=>setTimeout(f,2500))])}catch{}nao();new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(nao,120)}).observe(hi);
 const s=()=>new IntersectionObserver((e,o)=>{if(e[e.length-1].isIntersecting){o.disconnect();sumu()}},{rootMargin:'900px'}).observe(hi);window.__KB?s():addEventListener('kobito',s,{once:true})};go()})();
