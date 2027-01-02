/* © mitsulab. All rights reserved. こびっとの足もとの一本の線。十八人（図鑑は二十二人）が立つ線を、そのままひとりずつの受けとり方の記録にする。
   ひとことの説明（.kan）に書いてある事だけを、線の形と、しぐさにする。大きさと速さは模式。
   UG＝しぐさ（t はその番が始まってからの秒）→ [動き, 向き, 横へ何粒, 首, 動きの秒]　SEN＝線の上の記録 */
const S=Math.sin,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),yl=x=>{x=cl(x);return x*x*(3-2*x)},G=(x,w)=>Math.exp(-x*x/w/w),am=(x,a)=>((x%a)+a)%a,ra=n=>am(S(n*12.9898)*43758.5453,1);
const SHIRO='#fffaf0',KIN='#e9c27c';
/* 音のくる側（ゆー）・かえるの前の小さなもの・碧の目盛り：しぐさと記録で、同じ時計を使う */
const neko=t=>am(t,7)<3.5?-1:1,mushi=t=>{const q=am(t,4.2),f=ra(Math.floor(t/4.2))*1.2-.6,g=ra(Math.floor(t/4.2)+1)*1.2-.6;return[q<3?f:f+(g-f)*yl((q-3)/.7),q>=3&&q<3.7]},haka=t=>Math.floor(am(t,9)/1.8)-2;
export const UG={
 inu:t=>['kagu',0,am(t,9)<4.5?7:-7,0],
 ame:t=>['tenohira',.2,0,0],
 katari:t=>['tenohira',.35*S(t*.7),0,0],
 fumi:t=>['yomu',.15,0,0],
 mimi:t=>['bonyari',.35,0,0],
 kaze:t=>['tatsu',.55*S(t*.95),0,.22],
 toki:t=>['tatsu',0,0,.02],
 nae:t=>['nozoku',-.6,0,0],
 megane:t=>['nozoku',am(t,5)<2.5?-.6:.6,0,0],
 kaeru:t=>{const q=am(t,4.2);return q>3.1?['tobu',mushi(t)[0]*.9,0,0,q-3.1]:['tatsu',mushi(t)[0]*.9,0,0]},
 koumori:t=>['kakeru',.7*S(t*.9),0,0],
 aoi:t=>['miru',0,haka(t)*3.2,0],
 hachi:t=>['kakeru',.5,am(t,6)<3?0:5,0],
 akari:t=>['tatsu',0,am(t,10)<5?-5:5,0],
 yuzu:t=>['suwaru',neko(t)*.75,0,0],
 kinoko:t=>['tatsu',am(t,6.4)<3.2?-.5:.5,0,0],
 kame:t=>['tatsu',.5*S(t*.5),0,.2],
 shigara:t=>['nozoku',.45,0,0],
 dote:t=>['nozoku',.6,0,0],
 noki:t=>['miru',0,0,0],
 niwa:t=>['nozoku',-.5,0,0],
 hata:t=>am(t,6)<3.6?['hirou',.3,0,0,.06]:['tatsu',.1,0,0]};
/* p＝描く道具。p.sen(f)＝線のゆれ（上が正、単位は A）　p.bo(u,h,u2)＝立つ線　p.ten(u,y,r)＝点。u は -1〜1 */
const SEN={
 inu(p,t){const d=am(t,9)<4.5?1:-1;p.sen();for(let i=0;i<9;i++){const u=-.95+i*.2375,k=(d>0?i:8-i)/8;p.ten(u+.05*S(i*7),.28+.22*S(i*5),.5+.9*k,KIN,.25+.75*k)}},/* こいほうが、新しい */
 ame(p,t){const f=u=>-.55*G(u-.5,.22);p.sen(f);for(let i=0;i<5;i++){const q=am(t*.28+i/5,1),a=i%2?.98:-.9,u=a+(.5-a)*q*q;p.ten(u,f(u)+.22,1,KIN,S(q*Math.PI)**.5)}},
 katari(p,t){p.sen();const L=[-.95,-.35,.3,.95],q=am(t*.35,4.4);for(let i=0;i<3;i++)p.ito(L[i],L[i+1],1.25,cl(q-i*.8));for(const u of L)p.ten(u,0,1.1,KIN)},
 fumi(p,t){p.sen();const q=am(t*.3,1.5)*18;for(let i=0;i<14;i++)if(i<q)p.bo(-.95+i*.146,.35+.85*ra(i+3),0,SHIRO,cl(q-i)*.95)},
 mimi(p,t){const c=1.25-am(t*.5,1.7)*1.2;p.sen(u=>S(u*30+t*12)*(.16+1.05*G(u-c,.34)))},
 kaze(p,t){p.sen();for(let i=0;i<13;i++){const u=-.95+i*.158,w=.5+.5*S(t*1.9-u*2.6);p.bo(u,1.05-.35*w,.16*w+.02,SHIRO,.9)}},
 toki(p,t){p.sen();for(let i=0;i<5;i++)p.bo(-.9+i*.45,.95,0,KIN);for(let i=0;i<3;i++){const u=-1.1+am(t*.45+i*.73,2.2);p.o(u,.42+.2*i,.34,SHIRO,.5)}},
 nae(p,t){p.sen(u=>.34*G(u+.3,.16)+1.25/(1+Math.exp(-(u-.38)*17))*(1+.06*S(t*2)))},/* 葉のかえす光：緑で少し、赤の外側で大きく */
 megane(p,t){p.sen();const q=yl(am(t,5)<2.5?am(t,5)*1.6:(5-am(t,5))*1.6);p.ma(-.78,.3,.95,SHIRO,.62);p.ma(.5,.3,.95,SHIRO,.62);p.ma(.5,.3,.95,KIN,q)},
 kaeru(p,t){p.sen();const[u,g]=mushi(t);p.ten(u,.5,1.5,KIN,g?1:.14)},/* 止まると、消えたようになる */
 koumori(p,t){p.sen();const q=am(t,1.7);for(const[e,s]of[[.55,-1],[.95,1]]){const d=q*1.5;p.bo(s*e,.7,0,SHIRO,.5);if(d<e)p.bo(s*d,1,0,SHIRO,.9);else if(d<e*2)p.bo(s*(2*e-d),.75,0,KIN)}},/* 近いほうが、先に返る */
 aoi(p,t){p.sen();for(let i=0;i<=20;i++)p.bo(-1+i*.1,i%5?.38:1,0,SHIRO,.9);p.bo(haka(t)*.25,1.35,0,KIN)},
 hachi(p,t){p.sen();const c=.62;for(let i=-2;i<=2;i++)p.hen(c+i*.05,.1,c+i*.13,1.15-.12*i*i,SHIRO,.55);const k=.35+.65*yl(.5+.7*S(t*1.05-1.6));for(let i=-2;i<=2;i++)p.hen(c+i*.05,.1,c+i*.09,.62-.07*i*i,KIN,k)},
 akari(p,t,x){p.sen();const C=['#a9c766','#e0785a',KIN];for(let i=0;i<13;i++){const u=-.95+i*.158,k=G(u-x,.42);p.bo(u,.75,0,'#b9b5aa',.55*(1-k));p.bo(u,.75,0,C[i%3],k)}},
 yuzu(p,t){p.sen();const s=neko(t),q=am(t,3.5);for(let i=0;i<3;i++){const d=.95-am(q*.7+i*.24,.8);p.bo(s*d,.95*d,0,SHIRO,q<2.6?.8:.2)}p.ten(s*.95,.3,1.5,KIN,cl(q-.5))},
 kinoko(p,t){const f=(u,k)=>k*.32*S(u*7.5+k);p.sen(u=>f(u,1));p.sen(u=>f(u,-1),.6);const d=am(t,3.2)*.75;if(d<1.3)for(const s of[-1,1]){const u=cl(s*d,-1.2,1.2);p.o(u,.1,-s*.22,KIN,1,1.6)}},
 kame(p,t){p.sen(u=>.5*S(u*8-t*2.6)*(.6+.4*S(t*.6)))},
 shigara(p,t){p.sen(u=>.22*S(u*16)*S(u*5+1));for(let i=0;i<6;i++){const q=am(t*.16+i/6,1),u=-1+q*2;p.ten(u,.25+.34*S(u*11+i*2),1,i%2?KIN:SHIRO,S(q*Math.PI))}},
 dote(p,t){const f=u=>u<.72?.75*(.72-u)/1.72:-.45*G(u-.86,.08);p.sen(f);for(let i=0;i<4;i++){const q=am(t*.3+i/4,1),u=-.95+1.8*q*q;p.ten(u,f(u)+.22,1,KIN,S(q*Math.PI)**.5)}},
 noki(p,t){p.sen();p.hen(-.98,1.5,-.5,0,KIN,.75+.2*S(t));/* hizashi：軒の外にだけ、日と雨が届く */for(let i=0;i<4;i++){const q=am(t*.55+i*.37,1);p.hen([.58,.72,.86,.98][i],1.4*(1-q)+.28,[.58,.72,.86,.98][i],1.4*(1-q),SHIRO,cl(q*4)*.9)}},
 niwa(p,t){p.sen();for(const[u,h,a]of[[-.85,1.2,.05],[-.6,.8,-.1],[.6,.9,.1],[.85,1.3,-.05]])p.bo(u,h,a,SHIRO,.85);const q=am(t*.22,1.3);p.hen(-.95,.55,-.95+1.9*cl(q),.55,KIN,.8)},
 hata(p,t){const q=am(t,6),r=cl((q-.6)/3);p.sen(u=>-.4*G(u-.3,.12)*(q<3.6?1:0)+.45*S(u*20-t*4)*G(Math.abs(u-.3)-r*.9,.14)*(1-r))}};
/* E＝並び　N＝こびっとたち（cx・cw・sy＝線の高さ・g＝一粒の px・dx）　ima＝いまの子の番号　mie＝見えているか */
export function suji(E,N,{still,ima,mie}){
 const c=document.createElement('canvas');c.className='suji';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;pointer-events:none;margin:0!important;left:-24px;top:0;width:calc(100% + 48px);height:calc(100% + 8px);z-index:-1';E.prepend(c);
 const x=c.getContext('2d');let r=1,W=0,H=0,T=2;
 const hakaru=()=>{r=Math.min(2,devicePixelRatio||1);const w=c.clientWidth,h=c.clientHeight;if(w===W&&h===H&&c.width===Math.round(w*r))return;W=w;H=h;c.width=Math.round(w*r);c.height=Math.round(h*r)};
 const kaku=()=>{x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';const im=ima();
  for(const o of N){if(!o.cw||!SEN[o.k])continue;const cx=o.cx+24,y=o.sy+.5,h=o.cw/2,A=Math.min(9,o.g*3.1)*(o.n===im?1.3:1),al=o.n===im?1:.86,P=(u,v)=>[cx+u*h*.94,y-v*A],
   nuru=(iro,a,w=1.3)=>{x.globalAlpha=.5*a*al;x.strokeStyle='#14180e';x.lineWidth=w+1.9;x.stroke();x.globalAlpha=a*al;x.strokeStyle=iro;x.lineWidth=w;x.stroke()},
   p={sen(f,a=.95){x.beginPath();x.moveTo(cx-o.hh,y);if(f)for(let i=0;i<=44;i++){const u=-1+i/22,w=1-u**8;x.lineTo(...P(u,f(u)*w))}x.lineTo(cx+o.hh,y);nuru(SHIRO,a,1.1)},
    bo(u,v,k=0,iro=SHIRO,a=1){if(a<.03)return;x.beginPath();x.moveTo(...P(u,0));x.lineTo(...P(u+k,v));nuru(iro,a)},
    hen(u,v,u2,v2,iro,a){x.beginPath();x.moveTo(...P(u,v));x.lineTo(...P(u2,v2));nuru(iro,a)},
    o(u,v,k,iro,a=1,w=1.4){const n=6;for(let i=0;i<n;i++){x.beginPath();x.moveTo(...P(u-k*i/n,v));x.lineTo(...P(u-k*(i+1)/n,v));x.globalAlpha=a*al*(1-i/n);x.strokeStyle=iro;x.lineWidth=w;x.stroke()}},
    ten(u,v,q,iro=SHIRO,a=1){if(a<.03)return;const[X,Y]=P(u,v),d=q*Math.max(1.1,A*.19);x.globalAlpha=.5*a*al;x.fillStyle='#14180e';x.fillRect(X-d-.8,Y-d-.8,2*d+1.6,2*d+1.6);x.globalAlpha=a*al;x.fillStyle=iro;x.fillRect(X-d,Y-d,2*d,2*d)},
    ma(u,w,v,iro,a){if(a<.03)return;const[X,Y]=P(u,v);x.globalAlpha=a*al;x.fillStyle=iro;x.fillRect(X,Y,w*h*.94,v*A)},
    ito(a,b,v,q){if(q<=0)return;x.beginPath();for(let i=0;i<=12*q;i++){const e=i/12;x[i?'lineTo':'moveTo'](...P(a+(b-a)*e,v*4*e*(1-e)))}nuru(SHIRO,.9)}};
   SEN[o.k](p,T+o.n*1.37,(o.dx||0)*o.g/(h*.94))}
  x.globalAlpha=1};
 const nao=()=>{hakaru();/* となりの子の線と、つなぐ */for(const o of N){const q=N.find(q=>q!==o&&q.sy===o.sy&&Math.abs(q.cx-o.cx)<o.cw*1.3);o.hh=q?Math.abs(q.cx-o.cx)/2:o.cw/2}kaku()};
 let ma=0;if(!still){const f=n=>{requestAnimationFrame(f);if(n-ma<40||document.hidden||!mie()||n<(window.__HIKAE||0))return;T=n/1000;ma=n;kaku()};requestAnimationFrame(f)}
 nao();return{nao,c}}
