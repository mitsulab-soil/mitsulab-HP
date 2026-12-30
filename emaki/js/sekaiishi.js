/* © mitsulab. 「世界のひろげかた」。冒頭とおなじ白い石で、こんどは宣言の文を積む。一つの文が一本の石の柱。右から左へ、一本ずつ立っていく
   こびっとは、石を一段つむたびに、ぴょんと一段のぼる。指で送った分だけ積まれ、戻せば戻る。文は本物の文字のまま、石の面にある
   石の画は、大きさが決まった時に一度だけ描く（冒頭の字とおなじ部品 blk）。動くのは、こびっとと、石の見える高さだけ */
(()=>{const S=document.querySelector('#sengen');if(!S)return;const B=S.querySelector('.si_b'),M=S.querySelector('.si_m'),T=[...M.querySelectorAll('.ts')],RM=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=x=>(x=cl(x),x*x*(3-2*x));
/* 柱の上に立つ子。題の石から順に */
const KO=['yuzu','mimi','akari','kaeru','toki','megane','aoi','kame','fumi','mimi','kinoko','inu','katari'];
/* 横にならびきらない幅（スマホ・縦のタブレット）では、指で送った分だけ、石の列が右へ流れる */
let sp=false,W=0,H=0,b=12,yk=0,P=[],pan=0,X=0,q=0,KB=null,last=0,mieru=false;
const saki=T.map(()=>0),ima=T.map(()=>0);/* 積む段の、めざす数と、いまの数 */
const hakaru=()=>{W=B.clientWidth;sp=W<1100;const ta=sp&&W>700;H=B.clientHeight;yk=Math.round(H*(sp?.86:.815));b=ta?16:sp?12:cl(W/64,14,30);
 const k=sp?cl((yk-88)/24.8,Math.min(17,(yk-52)/24.8),ta?24:20):Math.min(b*.94,(yk-112)/24.9);S.style.setProperty('--k',k.toFixed(2)+'px');S.style.setProperty('--b',b.toFixed(2)+'px');
 for(const e of T)e.style.width=e.style.height='auto';
 const D=T.map(e=>{const l=[...e.children].filter(c=>c.localName!=='canvas').map(c=>[c.offsetWidth,c.offsetHeight]),m=e.classList.contains('mu'),d=e.classList.contains('dai_');return{w:l.reduce((a,c)=>a+c[0],0)+(d?6:m?12:0),h:Math.max(...l.map(c=>c[1])),m,d}});
 const px=sp?14:16,ma=sp?8:Math.max(8,b*.55);let x=0;P=D.map((d,i)=>{const nx=Math.ceil((d.w+px)/b),ny=Math.ceil((d.h+b*2.3)/b),o={i,nx,ny,w:nx*b,h:ny*b,x};x+=o.w+ma*(i===0||i===D.length-2?1.8:1);return o});const zen=x-ma;
 const yo=sp?20:Math.max(24,(W-zen)/2);/* x＝右の端からの道のり */for(const p of P){p.x+=yo;const e=T[p.i];e.style.width=p.w+'px';e.style.height=p.h+'px';e.style.right=p.x+'px';e.style.top=yk-p.h+'px'}
 pan=Math.max(0,zen+2*yo-W+(sp?W*.16:0));S.style.height=(sp?H+pan*1.12+H*.12:H*(RM?1:2.05))+'px'};
/* 石を描く */
const ishi=p=>{if(!KB)return;const e=T[p.i],L=Math.ceil(b*2.2),R=Math.ceil(b*1.2),U=Math.ceil(b*1),D=Math.ceil(b*.8),w=p.w+L+R,h=p.h+U+D,box=document.createElement('div'),g=b/8,f=1400,u=KB.BIT;box.style.cssText=`position:absolute;left:0;top:0;width:${w}px;height:${h}px;visibility:hidden`;B.append(box);
 let once=0;const cx0=L+p.w/2-(sp?W*.16:-(p.x+p.w/2-W/2)),Yb=yk-(yk-p.h)+U,hy=H*.502-(yk-p.h)+U,Z=f*u/g,xs=sp?W*.16:-(p.x+p.w/2-W/2),r=(x,y)=>{const s=Math.sin(x*127.1+y*311.7+p.i*74.7)*43758.5453;return s-Math.floor(s)},A=[];
 for(let z=1;z>=0;z--)for(let y=0;y<p.ny;y++)for(let x=0;x<p.nx;x++){if(z&&x>0&&x<p.nx-1&&y<p.ny-1)continue;A.push(new KB.Mono('blk'+(r(x,y+z*9)*4|0),0,()=>[(xs+(x+.5-p.nx/2)*b)*u/g+(r(y,31)-.5)*1.1*u,(y+.5)*8*u,-(z+.5)*8*u+(r(y,x)-.5)*.6*u,0,0,0,8*u]))}
 const d=KB.dai(box,'left:0;top:0;width:100%;height:100%',()=>once++?{cam:[0,0,f,1],Z,L:[]}:{cam:[cx0,hy,f,(Yb-hy)*u/g],Z,al:.9,ex:1.02,mi:1,hiro:.02,L:A});
 let c=e.querySelector('canvas');if(!c){c=document.createElement('canvas');c.setAttribute('aria-hidden','true');e.prepend(c)}c.width=d.c.width;c.height=d.c.height;c.style.cssText=`left:${-L}px;top:${-U}px;width:${w}px;height:${h}px`;const t=c.getContext('2d'),s=d.r;t.drawImage(d.c,0,0);d.L=[];box.remove();
 /* 石のすきまは目地でうめ、文のところは磨いた面にする。段の切れ目は、うすく残す */
 t.setTransform(s,0,0,s,L*s,U*s);{const q=Z/(Z+15*u),vx=cx0-L,vy=hy-U,F=(x,y)=>t.lineTo(vx+(x-vx)*q,vy+(y-vy)*q);t.globalCompositeOperation='source-atop';for(const x of[1,p.w-1]){if(x>9?vx<p.w:vx>0)continue;t.fillStyle=x>9?'rgba(150,136,116,.62)':'rgba(84,78,72,.62)';t.beginPath();t.moveTo(x,p.h);t.lineTo(x,2);F(x,2);F(x,p.h);t.fill()}}
 t.globalCompositeOperation='destination-over';t.fillStyle='#cdbfa6';t.fillRect(2,2,p.w-4,p.h-3);{const q=Z/(Z+15*u),vx=cx0-L,vy=hy-U,F=(x,y)=>t.lineTo(vx+(x-vx)*q,vy+(y-vy)*q);for(const x of[3,p.w-3]){t.fillStyle=x>9?'#a89a83':'#6f675b';t.beginPath();t.moveTo(x,p.h-2);t.lineTo(x,3);F(x,3);F(x,p.h-2);t.fill()}}t.globalCompositeOperation='source-over';
 const m=b*.62,x1=p.w-m,y1=p.h-b*1.3,G=t.createLinearGradient(0,0,p.w,p.h*.25);G.addColorStop(0,'#eee7d9');G.addColorStop(1,'#f8f3e8');t.fillStyle=G;for(let q=0;q<5;q++){const o=q*b*.09;t.globalAlpha=q<4?.42:1;t.fillRect(m-b*.36+o,m-b*.36+o,x1-m+b*.72-2*o,y1-m+b*.72-2*o)}t.globalAlpha=1;
 for(let y=1;y*b<y1-2;y++){const Y=Math.round(p.h-(p.ny-y)*b);if(Y<m+3)continue;t.fillStyle='rgba(120,100,70,.10)';t.fillRect(m,Y,x1-m,1);t.fillStyle='rgba(255,255,255,.55)';t.fillRect(m,Y+1,x1-m,1)}
 /* 苔。上のふちと足もとに、すこしだけ */
 const K=['#5d7f3f','#77994c','#4a6a35'],koke=(x,y,n)=>{for(let q=0;q<n;q++){const k=1+(r(x+q,p.i)*3.4|0);for(let v=0;v<k;v++){t.fillStyle=K[r(x+q,v)*3|0];t.fillRect((x+q)*g,y+v*g,g+.4,g+.4)}}};
 if(p.i%3!==1)koke(p.i%2?1:Math.floor(p.w/g)-7,0,4+p.i%3);if(p.i%4===1)koke(2,0,3);
 e.classList.add('ishi_')};
/* 指で送った分 */
const susumu=()=>{const r=S.getBoundingClientRect(),s=-r.top,E=H*.55,hairu=cl((s+E)/E);if(sp){X=cl((s-H*.02)/(S.offsetHeight-H*1.12))*pan;M.style.transform=`translate3d(${X.toFixed(1)}px,0,0)`}else{X=0;if(M.style.transform)M.style.transform=''}
 /* 頁を送って、道の子が道より上へ来たら、すっと消える。空には立たせない */if(KD&&!RM){const a=cl((B.getBoundingClientRect().top+yk+H*.09-H*.62)/(H*.12)).toFixed(2);if(a!==kie){kie=a;KD.c.style.webkitMaskImage=KD.c.style.maskImage=a<1?`linear-gradient(#000 ${yk-H*.09|0}px,rgba(0,0,0,${a}) ${yk-H*.03|0}px)`:''}}
 const n=T.length,z=S.offsetHeight-H,Q=RM?1:cl((s+E)/(z*.86+E));
 for(const p of P){let v;if(RM)v=1;else if(p.i===0)v=1;else if(sp){const m=W-p.x+X;/* 右の端の、画面での場所 */v=Math.min(cl((m-8)/(p.w*.95)),p.i>5?1:cl(hairu*5.6-p.i*.9))}else v=cl(Q*(n+.6)-p.i);saki[p.i]=Math.round(v*p.ny)}};
const kiru=(p,n)=>{const e=T[p.i],k=Math.floor(n+.5);e.style.visibility=k?'':'hidden';e.style.clipPath=k>=p.ny?'':`inset(${(p.h-k*b).toFixed(1)}px -40px -30px -60px)`};
/* こびっと：柱ごとに一人。まだの柱では、道で順番を待つ。一段ずつ、とびあがって石を入れる */
const sumu=()=>{const{Hito,BIT:u}=KB,L=[];const Ks=T.map((e,i)=>{const h=new Hito(KO[i]||'mimi',u,[{t:0,p:[0,0],yaw:0,a:'tatsu',ma:1e6}],{y:0});h.owatta=-9;h.n=i;return h});
 /* 石をはこぶ子。道のまん前を、いま積んでいる柱まで運んで、つぎを取りにもどる */
 const HA=(sp?['kaze','ame']:['kaze','ame','nae']).map((k,i)=>{const h=new Hito(k,u,[{t:0,p:[0,0],yaw:0,a:'tatsu',ma:1e6}],{y:0});h.sx=W+60+i*70;h.i=i;h.mo=1;h.ma=0;return h});let mX=0,te=null;
 const sha={step(t,dt){const g=b/8,f=1400,hy=H*.502,Z0=f*u/g,e=(yk-hy)*u/g;L.length=0;te=[];for(const h of Ks){const p=P[h.n],x=W-p.x-p.w/2+(RM?0:X);if(!RM&&(x<-90||x>W+60))continue;const n=ima[h.n],m=p.ny,i=Math.floor(n),ff=n-i,tobu=n>.02&&n<m-.001,ha=Math.min(1,14/Math.max(1,h.v_||1));h.v_=dt?Math.abs(n-(h.mae??n))/dt:0;h.y=(n>=m-.001?m:i+(ha<.8?ff:ss(ff*1.6)))*8*u+(tobu?Math.sin(Math.min(1,ff*1.6)*Math.PI)*7*u*ha:0);h.x=(x-W/2)*u/g;h.z=-4*u;
   if(n>=m-.001&&h.mae<m-.001)h.owatta=t;h.mae=n;const c=t-h.owatta;let a='tatsu',tt=t+h.n*1.7,yaw=Math.sin(t*.5+h.n*2)*.25;
   if(tobu){a='haneru'}else if(n<.02){a=(tt%7)<1.6?'tobu':'tatsu';yaw=.2}else if(owari&&t-owari<6||c<1.6){a=(h.n+(owari?t*.4|0:0))%2&&!(c<1.6)?'odoru':'banzai';tt=c<1.6?c:t+h.n*.3;yaw=0}else{const r=(tt%11);a=r<4.5?'suwaru':r<6.8?'tefuri':r<9?'tatsu':'suwaru'}
   h.tt=t;h.yaw+=(yaw-h.yaw)*Math.min(1,dt*7);h.ko.pose(dt,a,tt,0,0);L.push(h)}
  const zenbu=P.every(p=>ima[p.i]>=p.ny-.001);if(!zenbu)owari=0;else if(!owari)owari=t||.01;
  const site=P.find(p=>ima[p.i]<p.ny-.001)||P.at(-1),tx=W-site.x-site.w/2+X,/* はこぶ石が、文字にかぶらない所を歩く */ka=4.5*b/(yk-hy),Yg0=Math.min(H*(sp?.97:.95),Math.max(yk+H*(sp?.068:.092),(yk-1.2*b-ka*hy)/(1-ka))),dX=X-mX;mX=X;
  for(const h of RM?[]:HA){const Yg=Yg0+H*.017*h.i,D=f*e/(Yg-hy),G=f*u/D;h.sx+=dX;if(h.sx>W+70)h.sx=W+70;if(h.sx<-70)h.sx=-70;const saki=zenbu?cl(tx,W*.12,W*.88)+(h.i-(HA.length-1)/2)*G*26+G*6:h.mo?cl(tx,G*14,W)+G*(12+h.i*24):Math.min(W+60,tx+Math.max(W*.42,G*110)+h.i*G*30),d=saki-h.sx,v=(h.mo&&!zenbu?30:52)*G,ugo=Math.abs(d)>v*dt*1.5;let a,yaw,tt=t;
   if(ugo){h.sx+=Math.sign(d)*v*dt;h.ph+=v/G*dt/7.5;a=h.mo&&!zenbu?'hakobu':'aruku';yaw=Math.sign(d)*1.15;h.ma=t}
   else if(zenbu){a=t-owari<7?((t*.5+h.i|0)%2?'odoru':'banzai'):(t+h.i*3)%9<3?'tefuri':'tatsu';yaw=0;h.mo=0;tt=t+h.i*.4}
   else if(h.mo){a='tsumu';yaw=-.6;tt=t-h.ma;if(tt>.75){h.mo=0;h.ma=t}}else{a='tatsu';yaw=-.8;if(t-h.ma>.35)h.mo=1}
   h.x=(h.sx-W/2)*D/f;h.z=Z0-D;h.tt=t;h.yaw+=(yaw-h.yaw)*Math.min(1,dt*9);h.ko.pose(dt,a,tt,h.ph,0);if(h.sx>-60&&h.sx<W+60){L.push(h);if(h.mo){const q=h.ko.TE_||[0,25,.5];te.push(['blk'+h.i,[8*u,0,0,h.x,0,8*u,0,(q[1]+4+(h.ko.uz||0))*u,0,0,8*u,h.z+q[2]*u]])}}}},
  katati:()=>[...L.flatMap(h=>h.katati()),...te]};let owari=0;
 /* 動きをへらす設定では、こびっとも石の列といっしょに置いておく */const ha=()=>W+pan;KD=KB.dai(RM?M:B,RM?`right:0;top:0;width:${ha()}px;height:100%;z-index:3`:'left:0;top:0;width:100%;height:100%;z-index:3',(w,h)=>{const g=b/8,f=1400,hy=h*.502;return{cam:[RM?w-W/2:w/2,hy,f,(yk-hy)*u/g],Z:f*u/g,al:.55,ex:1.06,mi:1,hiro:.02,L:[sha]}})};
const mawaru=n=>{if(!mieru)return;requestAnimationFrame(mawaru);const dt=Math.min(.2,(n-last)/1000);last=n;for(const p of P){const i=p.i,d=saki[i]-ima[i];if(!d)continue;const v=Math.max(9,Math.abs(d)*5)*dt;ima[i]=Math.abs(d)<=v?saki[i]:ima[i]+Math.sign(d)*v;/* 途中で止まったら、段の切れ目まで */kiru(p,ima[i])}};
/* 石は、近づいた時か手の空いた時に、一本ずつ描く。大きさが同じなら描きなおさない */
let KD=null,kie='1.00',w0=0,h0=0,kata='',L0=[],chikai=false,nuri=0;const nuru=()=>{nuri=0;if(!KB||!chikai||!L0.length)return;const t=performance.now();do ishi(L0.shift());while(L0.length&&performance.now()-t<7);if(L0.length)nuri=requestAnimationFrame(nuru)},junban=()=>{if(!nuri)nuri=requestAnimationFrame(nuru)};
const nao=()=>{w0=B.clientWidth;h0=B.clientHeight;S.classList.add('ok_');hakaru();susumu();const k=[b,yk,W].concat(P.map(p=>[p.nx,p.ny,p.x])).join();for(const p of P){ima[p.i]=saki[p.i];kiru(p,ima[p.i])}if(k!==kata){kata=k;if(KD){if(RM)KD.c.style.width=W+pan+'px';KD.nao()}L0=[...P];junban()}};
addEventListener('scroll',()=>mieru&&susumu(),{passive:true});
new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!mieru){mieru=true;last=performance.now();susumu();requestAnimationFrame(mawaru)}mieru=v},{rootMargin:'200px'}).observe(S);
const ato=()=>{clearTimeout(ato.t);ato.t=setTimeout(nao,150)},yoru=()=>{chikai=true;if(!KB)return;if(!sunda){sunda=true;sumu()}junban()};let sunda=false;
nao();new ResizeObserver(()=>{if(B.clientWidth!==w0||Math.abs(B.clientHeight-h0)>1)ato()}).observe(B);document.fonts?.ready.then(ato);document.fonts?.addEventListener?.('loadingdone',ato);
new IntersectionObserver((e,o)=>{if(e[e.length-1].isIntersecting){o.disconnect();yoru()}},{rootMargin:'60% 0px'}).observe(S);
const s=()=>{KB=window.__KB;if(chikai)yoru();setTimeout(()=>window.requestIdleCallback?requestIdleCallback(yoru,{timeout:3000}):yoru(),2500)};window.__KB?s():addEventListener('kobito',s,{once:true})})();
