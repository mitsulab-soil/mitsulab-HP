/* © mitsulab. 制作の頁の頭の画：おなじ道でも、受けとる人がちがうと、目にとまる物がちがう。
   景色が粘土の模型になり、その人の目にとまる物にだけ、色が戻る（だれが何を見るかは、一例）。旗の子に触れると、先に立って歩き、道順の点がともる。
   画は、頭の画とおなじ町を、おなじ場所から描いた物（mitsulab/img/seisaku/me_*.webp）。数は、幅1280・高さ800の画の上の位置 */
(()=>{const F=document.querySelector('.mearu_');if(!F)return;
const SP=matchMedia('(max-width:760px)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches,Q=SP?.625:1,D='/mitsulab/img/seisaku/me_',E=(SP?'_sp':'')+'.webp?v=1';
/* 物：[色の札の中の横, たて, 幅, 高さ, 画の上の横, たて] */const M=/*M*/{yatai:[0,0,648,512,24,104],ten:[0,520,728,320,552,376],boushi:[736,520,208,304,0,400],mise:[0,848,344,288,584,96],bus:[352,848,120,264,1032,168],post:[480,848,104,208,912,208],oudan:[0,1144,744,112,536,400],bench:[752,1144,136,104,1144,320],neko:[896,1144,96,88,760,328]}/*M*/,A=/*A*/{hako:[228,350,577,120],waku:[568,112,240,368],kazu:15,hayasa:24}/*A*/;
const HITO=[{na:'たとえば、子ども',m:['neko','mise']},{na:'たとえば、大人',m:['yatai','bench']},{na:'たとえば、住む人',m:['post','boushi']},{na:'たとえば、旅の人',m:['bus','oudan']},{na:'旗を持って、先に立つ',m:['annai']}],NAGA=[3.3,3.3,3.3,3.3,6.4];
/* 道順の点。奥から、旗の子のうしろを通って、手前へ */const TEN=[[1210,430,46,16],[1120,424,46,16],[1034,418,44,16],[950,412,44,16],[870,407,44,16],[790,403,44,16],[735,399,26,16],[583,390,40,16],[612,437,40,14],[642,462,40,13],[672,482,36,12],[684,507,42,14],[706,534,46,15],[737,571,50,23],[747,613,50,19],[754,652,50,22],[890,657,56,30],[1030,662,56,30],[1172,669,56,30],[1268,672,34,30]];
document.head.insertAdjacentHTML('beforeend',`<style>.mearu_{cursor:pointer;overflow:hidden;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.mearu_:focus-visible{outline:3px solid #fff8e8;outline-offset:3px}
.mearu_ canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mearu_ b{position:absolute;right:${SP?12:18}px;bottom:${SP?8:14}px;font:600 ${SP?15:19}px/1.5 "Zen Old Mincho",serif;letter-spacing:.06em;color:#23241f;text-shadow:0 0 3px #f4f1e8,0 0 8px #f4f1e8,0 0 16px #f4f1e8;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s}.mearu_ b.on{opacity:1}
.me_yomi{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>`);
const gazo=n=>{const i=new Image;i.decoding='async';i.src=D+n+E;return i.decode().then(()=>i)};
const c=document.createElement('canvas'),x=c.getContext('2d'),fuda=document.createElement('b'),yomi=document.createElement('p');c.setAttribute('aria-hidden','true');yomi.className='me_yomi';yomi.setAttribute('aria-live','polite');
let G=null,W=0,H=0,k=1,ox=0,oy=0,d=1;
/* ima＝いま見せている人（-1 は、もとの景色）。mae＝ひとつ前 */let ima=-1,mae=-1,t0=0,tm=0,px=640,py=400,saki='',mie=0,ht=0,ti=0,matta=null,tome=0,jibun=0,mk=0;
const ea=v=>1-Math.pow(1-Math.min(1,Math.max(0,v)),3);
const hakaru=()=>{W=F.clientWidth;H=F.clientHeight;d=Math.min(2,devicePixelRatio||1);const w=Math.round(W*d),h=Math.round(H*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}k=Math.max(W/1280,H/800);ox=(W-1280*k)/2;oy=(H-800*k)/2};
const oku=(n,a,e)=>{const[u,v,w,h,X,Y]=M[n],s=1+.07*(1-e),cx=X+w/2,cy=Y+h;x.globalAlpha=a;x.drawImage(G.iro,u*Q,v*Q,w*Q,h*Q,cx-w/2*s,cy-h*s,w*s,h*s);x.globalAlpha=1};
/* 四すみの印 */const shirushi=(n,a)=>{const[,,w,h,X,Y]=n==='annai'?[0,0,...A.hako]:M[n],u=5/k,p=(1-a)*16/k;const l=Math.max(X-u,-ox/k+10/k)-p,r=Math.min(X+w+u,(W-ox)/k-10/k)+p,t=Math.max(Y-u,-oy/k+12/k)-p,b=Math.min(Y+h+u,(H-oy)/k-8/k)+p,L=Math.min(13/k,(r-l)*.3,(b-t)*.3);if(r-l<w*.5)return;
 for(const[col,lw]of[['#fffaf0',3.4],['#23241f',1.5]]){x.globalAlpha=a*(lw>2?.8:1);x.strokeStyle=col;x.lineWidth=lw/k;x.beginPath();for(const[X0,Y0,i,j]of[[l,t,1,1],[r,t,-1,1],[l,b,1,-1],[r,b,-1,-1]]){x.moveTo(X0+i*L,Y0);x.lineTo(X0,Y0);x.lineTo(X0,Y0+j*L)}x.stroke()}x.globalAlpha=1};
const keshiki=(n,t)=>{if(n<0)return;x.drawImage(G.nendo,0,0,1280,800);
 if(n===4){const f=still?0:Math.floor(t*A.hayasa)%A.kazu,[X,Y,w,h]=A.waku,z=still?99:(t-.45)/.13;x.drawImage(G.ato,X,Y,w,h);
  if(z>0){const[u,v,tw,th,TX,TY]=M.ten;x.save();x.beginPath();TEN.forEach(([a,b,e,g],i)=>{if(i<z)x.rect(a-e,b-g,e*2,g*2)});x.clip();x.drawImage(G.iro,u*Q,v*Q,tw*Q,th*Q,TX,TY,tw,th);x.restore();
   /* ともった道を、明るい点が走る */if(!still&&z>TEN.length){const j=Math.floor((z-TEN.length)%(TEN.length+5)),q=TEN[j];if(q){x.save();x.beginPath();x.rect(q[0]-q[2],q[1]-q[3],q[2]*2,q[3]*2);x.clip();x.globalCompositeOperation='lighter';x.globalAlpha=.55;x.drawImage(G.iro,u*Q,v*Q,tw*Q,th*Q,TX,TY,tw,th);x.restore()}}}
  x.drawImage(G.aruku,f*w*Q,0,w*Q,h*Q,X,Y,w,h);shirushi('annai',ea((t-.1)/.4));return}
 const L=HITO[n].m;L.forEach((m,i)=>{const o=saki?m===saki?0:.42:.16+i*.38,e=still?1:ea((t-o+(m===saki?.12:0))/.34);if(e>0)oku(m,Math.min(1,e*1.4),e)});
 L.forEach((m,i)=>{const o=saki?m===saki?.02:.5:.26+i*.38,a=still?1:ea((t-o)/.35);if(a>0)shirushi(m,a)})};
/* ふちの目盛り */const memori=t=>{const e=still?1:ea(t/1.1),dx=W/30;for(const[col,lw,al]of[['#14100a',2.6,.28],['#fff8e8',1,.85]]){x.strokeStyle=col;x.lineWidth=lw;x.globalAlpha=al;x.beginPath();for(let i=1;i*dx<W*e-2;i++){const X=Math.round(i*dx)+.5;x.moveTo(X,0);x.lineTo(X,i%5?4:8)}for(let i=1;i*dx<H*.52*e;i++){const Y=Math.round(i*dx)+.5;x.moveTo(0,Y);x.lineTo(i%5?4:8,Y)}x.stroke()}x.globalAlpha=1};
let hj=0;const kaku=n=>{const t=(n-t0)/1000,R=Math.hypot(Math.max(px,1280-px),Math.max(py,800-py)),w=still?1:ea((t+.05)/.85),z=()=>x.setTransform(d*k,0,0,d*k,d*ox,d*oy);
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);z();
 if(w<1){keshiki(mae,(n-tm)/1000);const r=R*w;x.save();x.beginPath();x.arc(px,py,r,0,7);x.clip();x.clearRect(0,0,1280,800);keshiki(ima,t);x.restore();x.globalAlpha=.9*(1-w*w);x.strokeStyle='#fff8e8';x.lineWidth=2/k;x.beginPath();x.arc(px,py,r,0,7);x.stroke();x.globalAlpha=1}else keshiki(ima,t);
 x.setTransform(d,0,0,d,0,0);memori((n-hj)/1000)};
const wa=n=>{ht=0;if(!mie||document.hidden)return;if(n<(window.__HIKAE||0)&&!saki){ht=requestAnimationFrame(wa);return}/* ひろがり終えたら、歩く絵の速さ（1秒24枚）だけ描く */if(n-t0<1400||n-hj<1200||n-mk>38){mk=n;kaku(Math.max(n,t0))}if(ima===4||n-t0<1400||n-hj<1200)ht=requestAnimationFrame(wa)};
const ugoku=()=>{if(!ht&&!still&&mie)ht=requestAnimationFrame(wa)};
const tsugi=()=>{clearTimeout(ti);if(still||tome||!mie||document.hidden)return;ti=setTimeout(()=>{const n=ima===4?-1:ima+1,m=n<0?null:n===4?A.hako:M[HITO[n].m[0]].slice(2);jibun=0;kaeru(n,m?m[2]+m[0]/2:640,m?m[3]+m[1]/2:420,'')},(ima<0?hj&&performance.now()-hj<2500?1300:2300:NAGA[ima]*1000))};
const kaeru=(n,X,Y,s)=>{mae=ima;tm=t0;ima=n;px=X;py=Y;saki=s;t0=performance.now();if(n>=0)fuda.textContent=HITO[n].na;fuda.classList.toggle('on',n>=0);kaku(t0);ugoku();tsugi()};
/* 触れた所の物。重なる時は、小さいほう */const ataru=(X,Y)=>{let b='',s=1e9;for(const n of['annai',...HITO.slice(0,4).flatMap(h=>h.m)]){const[w,h,l,t]=n==='annai'?A.hako:M[n].slice(2),p=Math.max(0,(44/k-w)/2),q=Math.max(0,(44/k-h)/2);if(X>l-p&&X<l+w+p&&Y>t-q&&Y<t+h+q&&w*h<s){s=w*h;b=n}}return b};
const sawaru=(X,Y,m)=>{if(!G){matta=[X,Y,m];return}tome=0;const n=m?m==='annai'?4:HITO.findIndex(h=>h.m.includes(m)):ima>=4?-1:ima+1,a=n===ima&&jibun?-1:n;/* ひとりでに替わっていた時は、触れた物から、もう一度ひろげる */jibun=1;
 if(!m&&a>=0){const q=a===4?A.hako:M[HITO[a].m[0]].slice(2);X??=q[2]+q[0]/2;Y??=q[3]+q[1]/2}kaeru(a,X??640,Y??420,a<0?'':m||HITO[a].m[0]);yomi.textContent=a<0?'もとの景色':HITO[a].na;clearTimeout(ti);if(!still)ti=setTimeout(tsugi,a===4?2500:3000)};
const hajime=()=>{F.append(c,fuda);F.after(yomi);F.tabIndex=0;F.setAttribute('role','button');F.setAttribute('aria-label',(F.querySelector('img').alt||'')+'。押すたびに、受けとる人が替わり、目にとまる物が変わる');
 F.addEventListener('click',e=>{const r=F.getBoundingClientRect();hakaru();const X=(e.clientX-r.left-ox)/k,Y=(e.clientY-r.top-oy)/k;sawaru(X,Y,ataru(X,Y))});
 F.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sawaru()}else if(e.key==='Escape'&&G&&ima>=0){kaeru(-1,640,420,'');yomi.textContent='もとの景色';tome=1;clearTimeout(ti)}});
 Promise.all(['nendo','ato','iro','aruku'].map(gazo)).then(([nendo,ato,iro,aruku])=>{G={nendo,ato,iro,aruku};hakaru();/* はじめの一回で、画を手もとへ移しておく（触れた時に、遅れないように） */for(const i of[nendo,ato,iro,aruku])x.drawImage(i,0,0,1,1);x.clearRect(0,0,c.width,c.height);
  if(still){ima=0;fuda.textContent=HITO[0].na;fuda.classList.add('on');kaku(1e6)}
  new ResizeObserver(()=>{hakaru();kaku(still?1e6:performance.now())}).observe(F);document.addEventListener('visibilitychange',()=>{ugoku();tsugi()});
  new IntersectionObserver(([e])=>{mie=e.isIntersecting;if(!mie)return clearTimeout(ti);hj||=performance.now();ugoku();tsugi()},{threshold:.2}).observe(F);
  if(matta){mie=1;sawaru(...matta);matta=null}}).catch(()=>{})};
document.readyState==='complete'?hajime():addEventListener('load',hajime)})();
