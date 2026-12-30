/* © mitsulab. 合言葉。冒頭の字の、仕上げの一つをはめると始まる。章ごとの石を受けとると、台のくぼみに、こつんとはまる。そろうか、Hello world! と打つと、ここは遊び場になる。
   何も保存しない・送らない・鳴らさない。頁を閉じれば、はじめから */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion: reduce)').matches,SP=matchMedia('(max-width:760px)'),/*itsumo_sita*/HABA=matchMedia('all');
const MOJI=[...'Helloworld!'],SHO=['tobira','kaihatsu','sakuhin','shippitsu','kenkyu','seisaku','ongaku','profile','workshop','member','contact'],NA=['冒頭','開発','作品','執筆','研究','制作','音楽活動','代表プロフィール','ワークショップ','メンバーシップ','コンタクト'],KO={toki:'トキ',kaze:'フウ',yuzu:'ゆー',koumori:'コウ',megane:'メガネ',inu:'クン',kinoko:'キノコ',kaeru:'ケロ',kame:'ノコ',aoi:'碧',mimi:'ミミ',hachi:'ブン'},ID=c=>'ishi_'+(c==='!'?'k':c);
if(window.__AK)return;window.__AK=1;const tb=$('#tobira');if(!tb||document.documentElement.classList.contains('hira'))return;
const ATA=new Set,ISHI=[];let KB,e2={},dai=null,asobi=false,kieru=[0,-9,0,0,0,0,1e-4],now=()=>performance.now()/1000,ss=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};

/* ── 石と台の画：同じ粒を一度だけ描いて、画として使う */
const egaku=()=>{const N=[...new Set(MOJI)].map(ID).concat('waku_t','waku_y'),C=60,g=3,d=document.createElement('div');d.style.cssText=`position:absolute;left:0;top:0;width:${C*N.length}px;height:60px;visibility:hidden;pointer-events:none`;document.body.append(d);
 const u=KB.BIT,D=24,k=KB.dai(d,'left:0;top:0;width:100%;height:100%',(w,h)=>({cam:[w/2,h-8-g*8,g*D/u,8*u],Z:D,al:0,ex:1.12,mi:1,L:N.map((n,i)=>new KB.Mono(n,0,()=>[((i+.5)*C-w/2)/g*u-.5*u,0,0,0,0,0,u]))})),r=k.r;
 N.forEach((n,i)=>{const w=n==='waku_t'?17:n==='waku_y'?15:13,h=n==='waku_t'?15:n==='waku_y'?17:13,c=document.createElement('canvas');c.width=w*g*r;c.height=h*g*r;c.getContext('2d').drawImage(k.c,((i+.5)*C-w*g/2)*r,(60-8-h*g)*r,w*g*r,h*g*r,0,0,w*g*r,h*g*r);e2[n]=`url(${c.toDataURL()})`});k.on=false;d.remove()};

/* ── 台 */
const tsukuruDai=()=>{dai=document.createElement('nav');dai.className='ak_dai';dai.setAttribute('aria-label','合言葉の石の台');dai.hidden=true;
 dai.innerHTML='<button type="button" class="ak_ake" aria-expanded="false" aria-label="石の台をひらく"></button><ol>'+MOJI.map((c,i)=>`<li><a href="#${SHO[i]}" data-i="${i}"><i></i><span>${NA[i]}</span></a></li>`).join('')+'</ol><button type="button" class="ak_shimau" aria-label="石の台をしまう"></button>';
 $$('i',dai).forEach((e,i)=>e.style.setProperty('--ishi',e2[ID(MOJI[i])]));dai.style.setProperty('--wt',e2.waku_t);dai.style.setProperty('--wy',e2.waku_y);document.body.append(dai);
 $('.ak_shimau',dai).onclick=()=>{hiraku(false);dai.hidden=true;document.documentElement.classList.remove('ak_aru')};$('.ak_ake',dai).onclick=()=>hiraku(!dai.classList.contains('hiraku'));
 for(const a of $$('a',dai))a.onclick=e=>{e.preventDefault();const i=+a.dataset.i;hiraku(false);if(asobi)owaru();const s=ISHI[i],m=i?document.getElementById(SHO[i]):tb;if(!m)return;const b=s&&s.b.isConnected?s.b:m,y=i?(s?Math.min(b.getBoundingClientRect().top-100,m.getBoundingClientRect().top+40):m.getBoundingClientRect().top)+scrollY:0;scrollTo({top:y,behavior:still?'auto':'smooth'});if(s&&!ATA.has(i)){s.b.focus({preventScroll:true});setTimeout(()=>s.yobu(),still?0:700)}};
 const na=()=>{const h=HABA.matches;dai.classList.toggle('yoko_',h);if(!h)hiraku(false);kaku()};HABA.addEventListener('change',na);na()};
let tt=0;const tatamu=v=>{clearTimeout(tt);dai.classList.toggle('tatami',v);const a=[...ATA].pop();if(a!=null)dai.style.setProperty('--ima',e2[ID(MOJI[a])]);$('.ak_ake',dai).dataset.n=ATA.size};
const hiraku=v=>{tatamu(!v);dai.classList.toggle('hiraku',v);$('.ak_ake',dai).setAttribute('aria-expanded',String(v));$('.ak_ake',dai).setAttribute('aria-label',v?'石の台をたたむ':`合言葉の石、${ATA.size}つ。台をひらく`);kaku()};
const kaku=()=>$$('a',dai).forEach((a,i)=>{const h=ATA.has(i);a.classList.toggle('aru',h);a.setAttribute('aria-label',h?`${MOJI[i]}　${NA[i]}で受けとった石`:`まだのくぼみ。${NA[i]}へ`);a.tabIndex=dai.classList.contains('yoko_')&&!dai.classList.contains('hiraku')?-1:0});
const dasu=()=>{if(!dai)tsukuruDai();if(dai.hidden){dai.hidden=false;document.documentElement.classList.add('ak_aru')}};

/* ── 受けとる：石が手をはなれて、くぼみへ飛び、こつん */
const ukeru=(i,r)=>{if(ATA.has(i))return;ATA.add(i);const hajime=!dai||dai.hidden;dasu();if(!dai.classList.contains('hiraku'))tatamu(false);const a=$$('a',dai)[i],q=$('i',a),o=q.getBoundingClientRect(),n=o.width,hame=()=>{kaku();tomosu();q.classList.add('kotsun');dai.classList.remove('yure');void dai.offsetWidth;dai.classList.add('yure');tt=setTimeout(()=>{if(!dai.classList.contains('hiraku'))hiraku(false)},2400);if(ATA.size===11)setTimeout(()=>hajimaru(true),still?0:900)};
 if(still)return hame();const f=document.createElement('div');f.className='ak_tobu';f.style.cssText=`left:${o.left}px;top:${o.top}px;width:${n}px;height:${n}px;background-image:${e2[ID(MOJI[i])]}`;document.body.append(f);
 const X=r.x-o.left-n/2,Y=r.y-o.top-n/2,k=r.w/n,T=(x,y,s,z)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${z}deg)`,m=Math.min(Y,0)-70;
 f.animate([{transform:T(X,Y,k,0),easing:'cubic-bezier(.2,.7,.5,1)'},{transform:T(X*.72,m,k*.6+.5,-9),offset:.42,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:T(0,-5,1.06,3),offset:.88},{transform:T(0,0,1,0)}],{duration:hajime?860:720,fill:'forwards'}).finished.then(()=>{f.remove();hame()})};

/* ── 章の石：だれが、どんなふうに持っているか。長さは粒 */
const mz=(q,n,x,h,o={})=>new KB.Mono(n,0,()=>{if(o.s.tori)return kieru;const p=typeof x==='function'?x():x;return[p[0]-.5*KB.BIT*Math.cos(p[4]||0),p[1],p[2]+.5*KB.BIT*Math.sin(p[4]||0),0,p[4]||0,0,KB.BIT]});
const BA={
 /* 石の上に、すわっている。受けとると、ぽんとおりる */
 noru:(s,k,n,W)=>{const u=KB.BIT,q=new KB.Hito(k,u,k==='yuzu'?[{t:0,p:[0,0],a:'suwaru',yaw:.45},{t:5,a:'tefuri',yaw:.1},{t:7.4,a:'suwaru',yaw:-.35,ma:4}]:[{t:0,p:[0,0],a:'tatsu',yaw:.4},{t:2.6,a:'tobu',yaw:.1},{t:3.6,a:'tatsu',yaw:-.4,ma:3}]),st=q.step.bind(q);q.step=(t,d)=>{q.y=13*u*(s.tori?1-ss((now()-s.tori)/.3):1);st(t,d)};return[q,mz(q,n,[0,0,0,0,-.12],0,{s})]},
 /* 石のとなりで、本を読む・耳をすます */
 soba:(s,k,n)=>{const u=KB.BIT,x=k==='mimi'?-9:-8,q=new KB.Hito(k,u,k!=='mimi'?[{t:0,p:[x*u,0],a:'yomu',yaw:-.2,ma:9}]:[{t:0,p:[x*u,-2*u],a:'bonyari',yaw:.7},{t:5,a:'tatsu',yaw:.3},{t:7,a:'bonyari',yaw:.8,ma:3}],{hon:k!=='mimi'});return[q,mz(q,n,[7*u,0,0,0,-.2],0,{s})]},
 /* 頭の上に、ささげている・背にのせて歩く・さげて飛ぶ */
 motsu:(s,k,n)=>{const u=KB.BIT,G=UGOKI,ue=k==='aoi'?1:0,D=k==='kame'?[{t:0,p:[-15*u,0],a:'tatsu',yaw:1.1},{t:1,to:[15*u,0],v:5*u,a:'aruku',ato:'tatsu',yaw:.4},{t:9,a:'tatsu',yaw:-1.1},{t:10,to:[-15*u,0],v:5*u,a:'aruku',ato:'tatsu',yaw:-.3,ma:8}]:k==='hachi'?[{t:0,p:[0,0],a:'kakeru',yaw:.5},{t:3,a:'kakeru',yaw:-.5,ma:3}]:[{t:0,p:[0,0],a:'sasage',yaw:.2},{t:4,a:'sasage',yaw:-.25,ma:4}],q=new KB.Hito(k,u,D),st=q.step.bind(q);q.ko.fuka=3;q.step=(t,d)=>{if(k==='hachi'){q.x=9*u*Math.sin(t*.8);q.y=(16+2*Math.sin(t*1.7))*u}if(k==='aoi'&&s.tori)for(const a of D)if(a.a==='sasage')a.a='tatsu';st(t,d)};return[q,mz(q,n,()=>{const p=G.te(q,13,ue);return[p[0],p[1],p[2],0,q.yaw]},0,{s})]},
 /* 押して、いったりきたり */
 osu:(s,k,n)=>{const u=KB.BIT,A=16,q=new KB.Hito(k,u,[{t:0,p:[-34*u,0],a:'osu',yaw:1.5},{t:.4,to:[-8*u,0],v:9*u,a:'osu',ato:'tatsu',yaw:1.5},{t:3.6,a:'tefuri',yaw:.1},{t:5.6,to:[-6*u,17*u],v:26*u,a:'aruku'},{t:6.5,to:[26*u,17*u],v:26*u,a:'aruku'},{t:7.9,to:[25*u,0],v:26*u,a:'aruku',ato:'tatsu',yaw:-1.5},{t:8.9,to:[-1*u,0],v:9*u,a:'osu',ato:'tatsu',yaw:-1.5},{t:12.2,a:'suwaru',yaw:0},{t:15,to:[-2*u,17*u],v:26*u,a:'aruku'},{t:16,to:[-34*u,17*u],v:26*u,a:'aruku'},{t:17.4,to:[-34*u,0],v:26*u,a:'aruku',ato:'tatsu',yaw:1.5,ma:1}]);let sx=-34+A;const st=q.step.bind(q);q.step=(t,d)=>{st(t,d);const c=t%18.4,x=q.x/u;if(c<3.6)sx=c<.4?-34+A:Math.max(sx,x+A);else if(c>8.9&&c<12.2)sx=Math.min(sx,x-A);};return[q,mz(q,n,()=>[sx*u,0,0,0,0],0,{s})]},
 /* 札のうしろに、石といっしょに半分 */
 ushiro:(s,k,n)=>{const u=KB.BIT,q=new KB.Hito(k,u,[{t:0,p:[-10*u,-3*u],a:'nozoku',yaw:.3},{t:5,a:'tatsu',yaw:-.2,ma:3}]),st=q.step.bind(q),y0=k==='koumori'?-7:-4;q.step=(t,d)=>{q.y=(y0+1.6*Math.sin(t*1.1)+(s.tori?5*ss((now()-s.tori)/.25):0))*u;st(t,d)};return[q,mz(q,n,()=>[6*u,-3.5*u,-4*u,0,.12],0,{s})]}};
/* [章の番号, 動き, だれ, 左右（-1 左・1 右）, 幅, 高さ, 石の場所（粒：左右・上）, スマホの左右 %] */
const HAI=[[1,'noru','yuzu',1,44,36,[0,6],72],[2,'ushiro','koumori',0,44,26,[6,4],0],[3,'soba','megane',-1,46,32,[7,6],24],[4,'osu','inu',1,96,26,null,50],[5,'ushiro','kinoko',0,44,26,[6,4],0],[6,'noru','kaeru',1,40,30,[0,6],30],[7,'motsu','kame',-1,62,30,null,66],[8,'motsu','aoi',1,40,44,[0,32],80],[9,'soba','mimi',-1,46,32,[7,6],20],[10,'motsu','hachi',1,50,36,null,60]];
const oku=(i,g,k,m,W,Hh,P,X)=>{const sho=document.getElementById(SHO[i]);if(!sho)return;const s={i,k,tori:0},b=document.createElement('button');b.type='button';b.className='ak_ishi'+(g==='ushiro'?' ak_ushiro':'');b.dataset.i=i;b.setAttribute('aria-label',`${KO[k]}から、石「${MOJI[i]}」を受けとる`);s.b=b;let li=null,ue;
 if(g==='ushiro'){li=$$('.fudas>li',sho).find(e=>!$('.ko_',e))||$('.fudas>li',sho);if(!li)return;li.classList.add('ak_li');li.prepend(b)}else{ue=$('header',sho);ue.classList.add('ak_h');ue.prepend(b)}
 let L=[],d;const narabe=()=>{const t=SP.matches?2:3,w=W*t,h=Hh*t+(li?0:10);b.style.width=w+'px';b.style.height=h+'px';
  if(li){b.style.top=-Hh*t+'px';b.style.left=`calc(${SP.matches?50:28}% - ${w/2}px)`;return}
  const h2=$('h2',ue),H=ue.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(h2);const q=r.getBoundingClientRect(),W2=document.documentElement.clientWidth,mi=W2-12;
  /* 見出しの横に置けるなら横、置けなければ見出しの上の空き */
  let x=m>0?q.right+34:q.left-34-w,y=h2.offsetTop+h2.offsetHeight-h-2;if(SP.matches||x<12||x+w>mi){const ba=$('.ba',sho),k=ba&&ba.childNodes.length?ba.getBoundingClientRect().top:H.top;x=Math.max(8,Math.min(W2-w-8,W2*X/100-w/2));y=k-H.top-h-2}
  b.style.left=x-H.left+'px';b.style.top=y+'px'};narabe();
 d=KB.dai(b,'left:0;top:0;width:100%;height:100%',(w,h)=>{const t=SP.matches?2:3,u=KB.BIT,y=li?h:h-10;L=BA[g](s,k,ID(MOJI[i]));return{cam:[w/2,y-t*20,t*3/u,20*u],Z:3,al:li?0:.62,ex:1.06,mi:1,L}});
 s.yobu=()=>{const q=L.find(q=>q.ko);if(q)q.yobu=performance.now();if(still)d.nao()};addEventListener('resize',narabe);new ResizeObserver(narabe).observe(sho);document.fonts?.ready.then(narabe);
 b.onclick=()=>{if(s.tori)return s.yobu();const t=SP.matches?2:3,o=b.getBoundingClientRect();let px=P?P[0]:0,py=P?P[1]:6;if(!P){const m=L.find(q=>q.n)?.f?.(0);if(m){px=m[0]/KB.BIT;py=m[1]/KB.BIT+6}}
  ukeru(i,{x:o.left+o.width/2+px*t,y:o.bottom-(li?0:10)-py*t,w:13*t});s.tori=now()-(still?1:0);s.yobu();b.setAttribute('aria-label',`${KO[k]}が、手をふっている`);b.classList.add('ageta')};ISHI[i]=s;return s};

/* ── 冒頭：仕上げの一つ。H の右上のひとつを、持って立っている */
const G={x:4,y:6};let hame0=0,tate=null,sumi=false;
const shiage=X=>{if(asobi)return tate2(X);if(sumi)return;const k=X.sp?'kaze':'toki',q=X.A[k];if(!q)return;const c=X.JB.H.find(([x,y])=>x===G.x&&y===G.y)[2],q0=X.LJ[0],p=X.at(q0.x+G.x+.5,q0.y+G.y+.5),b=X.b;q.k0??=q.dan;
 X.MJ.kake={i:0,...G};if(!hame0)q.dan=[{t:0,p:q.dan[0].p,a:'motsu',yaw:.12},{t:5,a:'motsu',yaw:.55},{t:7,a:'motsu',yaw:.05,ma:3}],q.owari=10,q.i=0;
 const m=new KB.Mono('blk'+c,0,()=>{const e=UGOKI.te(q,8),y=e[1]+4*X.u,t=now(),w=still?0:Math.pow(Math.max(0,Math.sin(t*1.25)),10)*Math.sin(t*22)*.13;e[2]+=.6*X.u;if(!hame0)return[e[0],y,e[2],0,q.yaw,w,b];const s=t-hame0,f=ss((s-.08)/.36),z=s>.44&&s<.62?Math.sin((s-.44)/.18*Math.PI)*.10:0;return[e[0]+(p[0]-e[0])*f,y+(p[1]-y)*f+Math.sin(f*Math.PI)*b*1.1-z*b,e[2]+(p[2]-e[2])*f,0,q.yaw+((p[3]||0)-q.yaw)*f,0,b*(1+z*.6)]});X.cam.L.push(m);tate={X,q,m,p}};
const osuB=document.createElement('button');osuB.type='button';osuB.className='ak_hame';osuB.setAttribute('aria-label','Hello world! の、仕上げの一つをはめる');
const okuB=()=>{const D=window.__D0;if(!D||!tate||hame0)return;const[c,Y,f,e]=D.cam,p=tate.m.f(0),Z=D.Z-p[2],w=Math.max(48,f*tate.X.b/Z*1.7);osuB.style.width=osuB.style.height=w+'px';osuB.style.left=c+f*p[0]/Z-w/2+'px';osuB.style.top=Y+f*(e-p[1])/Z-w/2+'px'};
osuB.onclick=()=>{if(hame0)return;hame0=now();const{q,X,m}=tate,D=window.__D0;q.dan=[{t:0,p:q.dan[0].p,a:'tsumu',yaw:.4}];q.owari=1e9;q.i=0;const t0=D.t;const st=q.step.bind(q);q.step=(t,d)=>st(Math.max(0,t-t0),d);osuB.remove();
 setTimeout(()=>{X.MJ.hop=performance.now();q.yobu=performance.now();const[c,Y,f,e]=D.cam,Z=D.Z-tate.p[2],o=tb.getBoundingClientRect(),b=f*X.b/Z;ukeru(0,{x:o.left+c+f*tate.p[0]/Z,y:o.top+Y+f*(e-tate.p[1])/Z,w:b*1.2})},still?0:620);
 setTimeout(()=>{sumi=true;X.MJ.kake=null;const i=X.cam.L.indexOf(m);if(i>=0)X.cam.L.splice(i,1);const j=D.L.indexOf(m);if(j>=0)D.L.splice(j,1);delete q.step;q.dan=q.k0;q.owari=q.dan.at(-1).t+(q.dan.at(-1).ma||6);q.i=0;q.mt=0;if(still)D.nao()},still?30:2300)};

/* ── 遊び場 */
const bun=document.createElement('div');bun.className='ak_ba';bun.hidden=true;bun.innerHTML='<p role="status"></p><button type="button">元に戻す</button>';
const tate2=X=>{const{sp,b,u,at,LJ,iki,zt,A}=X,H=(k,p,D,o)=>{D[0].p=p;return new KB.Hito(k,u,D,o)},J=(n,x,y,z=0)=>{const q=LJ[n],p=at(q.x+x,q.y+y);return{p:[p[0],p[2]+z*b],y:p[1]}},ji=(k,n,x,y,D,o={})=>{const j=J(n,x,y,o.z||0);return H(k,j.p,D,{...o,y:j.y})},L=[];
 /* かけっこ：四人が端から端へ。ついたら、ばんざい。こんどは逆に */
 const Y=sp?.86:.932,V=sp?.62:1.05;['inu','ame','kaeru','megane'].forEach((k,i)=>{const o=i*(sp?.12:.055),T=sp?5:8,a=iki(sp?.12+o*1.0:.05+o,Y+i*.006),z=iki(sp?.52+o:.76+o,Y+i*.006);L.push(H(k,a,[{t:0,a:'tobu',yaw:.6},{t:.7+i*.22,to:z,v:V*(1-i*.05),a:'hashiru',ato:'banzai',yaw:.1},{t:T,a:'tobu',yaw:-.6},{t:T+.5+i*.2,to:a,v:V*(1-i*.05),a:'hashiru',ato:'banzai',yaw:0,ma:T-.5-i*.2}]))});
 /* 石を積む：二人で、山をつくっては運ぶ */
 /*tsukuranai*/for(const[k,a,c]of sp?[['mimi',[.22,.945],[.40,.945]]]:[['mimi',[.12,.985],[.24,.985]],['nae',[.64,.985],[.76,.985]]])L.push(H(k,iki(...a),[{t:0,a:'tefuri',yaw:.2},{t:2,to:iki(...c),v:.3,a:'aruku',ato:'banzai',yaw:0},{t:7,a:'suwaru',yaw:-.2},{t:10,to:iki(...a),v:.3,a:'aruku',ato:'tefuri',yaw:0,ma:4}]));
 /* かくれんぼ：フウが数えて、さがす。字のうしろから、そっと顔を出す */
 const C=sp?[[.74,.945],[.90,.945],[.62,.945]]:[[.50,.972],[.60,.972],[.42,.972]];L.push(H('kaze',iki(...C[0]),[{t:0,a:'bonyari',yaw:3.1},{t:4.5,a:'tobu',yaw:.2},{t:5.5,to:iki(...C[1]),v:.32,a:'aruku',ato:'nozoku',yaw:2.4},{t:9.5,to:iki(...C[2]),v:.36,a:'aruku',ato:'nozoku',yaw:-2.5},{t:14,to:iki(...C[0]),v:.32,a:'aruku',ato:'tefuri',yaw:0,ma:3}]));
 const nozo=(k,n,x,y0,y1,f)=>{const q=ji(k,n,x,y0,[{t:0,a:'nozoku',yaw:.2},{t:4,a:'tatsu',yaw:-.2,ma:4}],{z:-1.5}),st=q.step.bind(q),y=q.y;q.step=(t,d)=>{const c=(t+f)%7,v=ss(c/.35)-ss((c-3.6)/.3);q.y=y+(y1-y0)*b*v;st(t,d)};L.push(q)};
 nozo('kinoko',1,2.5,3.2,4.35,0);nozo('yuzu',sp?6:5,2.5,2.6,3.5,2.4);nozo('akari',sp?9:7,2.2,2.4,3.6,4.6);
 /* 字の上：おどる・足をぶらぶら・ゆっくり歩く */
 L.push(ji('toki',0,2.5,4,[{t:0,a:'ashibura',yaw:.12},{t:6,a:'banzai',yaw:.1,ma:2.4}]),ji('aoi',sp?4:6,2.5,5,[{t:0,a:'odoru',yaw:0},{t:5,a:'tobu',yaw:.2},{t:6.4,a:'odoru',yaw:-.1,ma:3}]));if(sp)L.push(ji('nae',6,2.5,5,[{t:0,a:'yomu',yaw:.1,ma:9}],{hon:1}));
 {const a=J(5,.8,5).p,z=J(5,4.2,5).p;L.push(ji('kame',5,.8,5,[{t:0,a:'tatsu',yaw:1},{t:1,to:z,v:.035,a:'aruku',ato:'tatsu',yaw:.3},{t:12,to:a,v:.035,a:'aruku',ato:'tatsu',yaw:-.3,ma:11}]))}
 const so=(k,T,l)=>L.push(new KB.Tobu(k,u,l.map(([x,y,z])=>[x*b,y*b,zt-z*b]),T));if(sp){so('hachi',11,[[-7,19.6,1],[2,20.6,-1],[9,19.8,1]]);so('chou',14,[[8,17.5,2],[-2,19,2],[4,16.4,2]]);so('koumori',9,[[-9,7.4,2],[0,6.9,2],[9,7.6,2]])}else{so('hachi',12,[[-4,11,0],[6,11.6,-1],[15,11,0],[8,10.4,.6]]);so('chou',14,[[-22,10,1],[-12,11.2,2],[-16,9.6,2]]);so('koumori',9,[[16,10.6,1],[26,9.4,-1],[22,11.4,1]])}
 X.cam.L=[X.MJ,...X.ita,...L,...X.kusa]};
const hajimaru=jun=>{if(asobi||!window.__D0)return;asobi=true;window.__HELLO?.moto();if(dai)hiraku(false);if(window.SANDO)SANDO.mado=[];document.documentElement.classList.add('ak_asobi');bun.hidden=false;$('p',bun).innerHTML='みんなで、新しい世界を<br>作ってあそぼう！';osuB.hidden=true;scrollTo({top:0,behavior:still||!jun?'auto':'smooth'});const D=window.__D0;window.__D0X.MJ.kake=null;D.nao();window.__D0X.MJ.hop=performance.now()+300;$('button',bun).focus({preventScroll:true})};
const owaru=()=>{if(!asobi)return;asobi=false;document.documentElement.classList.remove('ak_asobi');bun.hidden=true;osuB.hidden=false;window.__D0.nao();window.__D0X.MJ.hop=performance.now();okuB()};
$('button',bun).onclick=owaru;
let ut='';addEventListener('keydown',e=>{if(e.key==='Escape'){if(asobi)owaru();else if(dai?.classList.contains('hiraku'))hiraku(false);return}if(e.key.length!==1||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,[contenteditable]'))return;if(e.key===' '){if(ut.endsWith('hello')&&!e.target.closest('button,a')){e.preventDefault()}else if(ut.endsWith('hello'))e.preventDefault();return}ut=(ut+e.key.toLowerCase()).slice(-11);if(ut==='helloworld!'){ut='';hajimaru(false)}});

/* ── 宣言の「合言葉は、Hello world!」：字はそのまま。ここまで読むと、くぼみだけの台がそっと出る。受けとった石の字には、灯りがともる */
const SEN=[];const sengen=()=>{const m=$('#sengen');if(!m)return;const w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){/*new_*/const KO_=['Hello (new) world!','Hello world!'].find(k=>n.data.includes(k)),j=KO_?n.data.indexOf(KO_):-1;if(j<0||n.parentElement.closest('h1,h2,h3,[aria-hidden=true]'))continue;const t=n.splitText(j);t.splitText(KO_.length);const b=document.createElement('span');b.className='ak_koto';b.innerHTML=`<span class="ak_yomi">${KO_}</span><span aria-hidden="true">`+KO_.split(/(\(new\) )/).map(q=>q[0]==='('?q:[...q].map(c=>c===' '?' ':`<b>${c}</b>`).join('')).join('')+'</span>';t.replaceWith(b);SEN.push(...$$('b',b));
  const io=new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting){io.disconnect();tomosu();/*deru*/if(!ATA.size){let a=setTimeout(dasu,still?0:700),z;const kie=d=>{if(!d&&dai?.classList.contains('hiraku'))return;clearTimeout(a);clearTimeout(z);so.disconnect();if(!ATA.size&&dai){dai.classList.remove('hiraku');dai.hidden=true;document.documentElement.classList.remove('ak_aru')}},so=new IntersectionObserver(e=>{if(!e.at(-1).isIntersecting)kie(1)},{rootMargin:'-30% 0px -30% 0px'});so.observe(m);z=setTimeout(kie,4200)}}},{rootMargin:'-25% 0px -30% 0px'});io.observe(b);return}};
const tomosu=()=>SEN.forEach((b,i)=>b.classList.toggle('aru',ATA.has(i)));

/* ── はじめる：こびっとが出そろってから */
const hajime=()=>{KB=window.__KB;if(!KB||!window.UGOKI||!window.__D0X)return;egaku();const k=window.__kora;if(k)window.__kora=()=>asobi?[]:k();window.__FIT=X=>{shiage(X);requestAnimationFrame(okuB)};tb.append(osuB,bun);window.__D0.nao();okuB();
 const L=HAI.slice(),n=()=>{const h=L.shift();if(!h)return;if(document.getElementById(SHO[h[0]]))oku(...h);setTimeout(n,30)};setTimeout(n,200);sengen();window.__AIKOTOBA={get aru(){return[...ATA]},ISHI,hajimaru,owaru}};
if(window.__KB)hajime();else addEventListener('kobito',()=>setTimeout(hajime),{once:true})})();
