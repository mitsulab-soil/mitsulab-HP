/* © mitsulab. 頁の頭の画を、触れられる舞台にする共通の部品（anime_e.js・town_e.js・kumu_e.js が使う）。
   画の上の位置は、もとの画の画素（W0×H0）で書く。画面の外では描かない。動きを減らす設定では、止まった一枚 */
export const SP=matchMedia('(max-width:760px)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const ea=v=>1-Math.pow(1-Math.min(1,Math.max(0,v)),3);
export const gazo=u=>{const i=new Image;i.decoding='async';i.src=u;return i.decode().then(()=>i)};
/* 読み終えた頁に、あとから重ねる */
export const yomikomi=()=>new Promise(r=>document.readyState==='complete'?r():addEventListener('load',()=>r()));
export const butai=(F,{W0,H0,egaku,sawaru,jidou,setsumei,ue})=>{
/* 小さく出ている時は、字も小さく */const CHI=F.clientWidth<480;document.head.insertAdjacentHTML('beforeend',`<style>.butai_{cursor:pointer;overflow:hidden;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.butai_:focus-visible{outline:3px solid #fff8e8;outline-offset:3px}
.butai_ canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.butai_ .me_na{position:absolute;${ue?`left:${CHI?12:30}px;top:${CHI?7:24}px`:`right:${CHI?12:18}px;bottom:${CHI?8:14}px`};font:600 ${CHI?ue?14:15:19}px/1.5 "Zen Old Mincho",serif;letter-spacing:.06em;color:#23241f;text-shadow:0 0 3px #f4f1e8,0 0 8px #f4f1e8,0 0 16px #f4f1e8;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s}.butai_ .me_na.on{opacity:1}
.me_yomi{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>`);
const c=document.createElement('canvas'),x=c.getContext('2d'),na=document.createElement('b'),yomi=document.createElement('p');c.setAttribute('aria-hidden','true');na.className='me_na';yomi.className='me_yomi';yomi.setAttribute('aria-live','polite');
let ht=0,ti=0,mie=0,tome=0,hj=0,mk=0;
const S={x,c,W:0,H:0,k:1,ox:0,oy:0,d:1,junbi:0,get mie(){return mie},
 na:s=>{if(s)na.textContent=s;na.classList.toggle('on',!!s)},
 /* つぎの自動の動きまで */ato:ms=>{clearTimeout(ti);if(!still&&!tome&&mie&&!document.hidden)ti=setTimeout(()=>jidou?.(S),ms)},
 kaku:(n=performance.now())=>{if(!S.W)return 0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(S.d*S.k,0,0,S.d*S.k,S.d*S.ox,S.d*S.oy);const r=S.junbi?egaku(S,n):0;x.setTransform(S.d,0,0,S.d,0,0);memori((n-hj)/1000);return r},
 ugoku:()=>{if(!ht&&!still&&mie)ht=requestAnimationFrame(wa)},
 /* 四すみの印：[横, たて, 幅, 高さ]、a＝0〜1 */shirushi:([X,Y,w,h],a=1)=>{if(a<=0)return;const{k,ox,oy,W,H}=S,u=5/k,p=(1-a)*16/k,l=Math.max(X-u,-ox/k+10/k)-p,r=Math.min(X+w+u,(W-ox)/k-10/k)+p,t=Math.max(Y-u,-oy/k+12/k)-p,b=Math.min(Y+h+u,(H-oy)/k-8/k)+p,L=Math.min(13/k,(r-l)*.3,(b-t)*.3);if(r-l<w*.5)return;
  for(const[col,lw]of[['#fffaf0',3.4],['#23241f',1.5]]){x.globalAlpha=a*(lw>2?.8:1);x.strokeStyle=col;x.lineWidth=lw/k;x.beginPath();for(const[X0,Y0,i,j]of[[l,t,1,1],[r,t,-1,1],[l,b,1,-1],[r,b,-1,-1]]){x.moveTo(X0+i*L,Y0);x.lineTo(X0,Y0);x.lineTo(X0,Y0+j*L)}x.stroke()}x.globalAlpha=1},
 /* 触れた所の物。重なる時は、小さいほう。指の大きさ（44px）まで、受けとめる */ataru:(X,Y,L)=>{let b='',s=1e9;for(const[n,[l,t,w,h]]of Object.entries(L)){const p=Math.max(0,(44/S.k-w)/2),q=Math.max(0,(44/S.k-h)/2);if(X>l-p&&X<l+w+p&&Y>t-q&&Y<t+h+q&&w*h<s){s=w*h;b=n}}return b}};
const hakaru=()=>{S.W=F.clientWidth;S.H=F.clientHeight;S.d=Math.min(2,devicePixelRatio||1);const w=Math.round(S.W*S.d),h=Math.round(S.H*S.d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}S.k=Math.max(S.W/W0,S.H/H0);S.ox=(S.W-W0*S.k)/2;S.oy=(S.H-H0*S.k)/2};
const memori=t=>{const e=still?1:ea(t/1.1),dx=S.W/30;for(const[col,lw,al]of[['#14100a',2.6,.28],['#fff8e8',1,.85]]){x.strokeStyle=col;x.lineWidth=lw;x.globalAlpha=al;x.beginPath();for(let i=1;i*dx<S.W*e-2;i++){const X=Math.round(i*dx)+.5;x.moveTo(X,0);x.lineTo(X,i%5?4:8)}for(let i=1;i*dx<S.H*.52*e;i++){const Y=Math.round(i*dx)+.5;x.moveTo(0,Y);x.lineTo(i%5?4:8,Y)}x.stroke()}x.globalAlpha=1};
const wa=n=>{ht=0;if(!mie||document.hidden)return;let r=1;if(n>=(window.__HIKAE||0)&&n-mk>15){mk=n;r=S.kaku(Math.max(n,S.ima||0))}if(r||n-hj<1200)ht=requestAnimationFrame(wa)};
/* 触れた時は、その場で一こま描く */let matta=null;const te=(X,Y,esc)=>{if(!S.junbi){matta=[X,Y,esc];return}clearTimeout(ti);tome=!!esc;S.ima=performance.now();const s=sawaru(S,X,Y,esc);if(s)yomi.textContent=s;S.kaku(S.ima);S.ugoku()};
F.append(c,na);F.after(yomi);F.classList.add('butai_');F.tabIndex=0;F.setAttribute('role','button');F.setAttribute('aria-label',setsumei);
F.addEventListener('click',e=>{const r=F.getBoundingClientRect();hakaru();te((e.clientX-r.left-S.ox)/S.k,(e.clientY-r.top-S.oy)/S.k)});
F.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();te()}else if(e.key==='Escape')te(0,0,1)});
S.hajime=()=>{S.junbi=1;hakaru();S.kaku();
 new ResizeObserver(()=>{hakaru();S.kaku()}).observe(F);document.addEventListener('visibilitychange',()=>{if(!document.hidden){S.ugoku();S.ato(1500)}});
 new IntersectionObserver(([e])=>{mie=e.isIntersecting;if(!mie)return clearTimeout(ti);const f=!hj;hj||=performance.now();S.ugoku();S.ato(f?1400:1800)},{threshold:.2}).observe(F);
 if(matta){mie=1;hj||=performance.now();te(...matta);matta=null}};
return S};
/* 前の景色の上に、触れた所から、つぎの景色の輪がひろがる。p＝0〜1 */
export const wa_=(S,W0,H0,px,py,p,mae,tsugi)=>{const{x,k}=S,R=Math.hypot(Math.max(px,W0-px),Math.max(py,H0-py)),w=still?1:ea(p);if(w>=1)return tsugi();mae();x.save();x.beginPath();x.arc(px,py,R*w,0,7);x.clip();x.clearRect(0,0,W0,H0);tsugi();x.restore();x.globalAlpha=.9*(1-w*w);x.strokeStyle='#fff8e8';x.lineWidth=2/k;x.beginPath();x.arc(px,py,R*w,0,7);x.stroke();x.globalAlpha=1};
