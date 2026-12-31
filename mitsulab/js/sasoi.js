/* © mitsulab. こびっとの、のぞき窓。
   どの子のまわりにも、その子の受けとる世界が、しずくほどの丸のなかに先に見えている。近づくと丸がふくらみ、押すと景色の全部へ広がる。
   その子の世界にいる間は、その子のまわりだけが元の景色になる。もう一度押すと戻る。
   描くのは sando.js（SANDO.mado）、子の場所は kobito.js（__kora）、世界の切りかえは hello.js（__HELLO） */
(()=>{const tb=document.querySelector('#tobira'),K=window.__KO||[],SA=window.SANDO,HE=window.__HELLO;if(!tb||!SA||!HE||document.documentElement.classList.contains('hira'))return;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,SP=matchMedia('(max-width:760px)'),yubi=matchMedia('(hover: none)'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const na=document.createElement('p');na.className='mado_na';na.setAttribute('aria-hidden','true');
const waku=document.createElement('div');waku.className='mado_w';waku.setAttribute('role','group');waku.setAttribute('aria-label','こびっとの世界をのぞく');tb.append(waku,na);
const J=new Map;let mx=-1e4,my=-1e4,la=0,ban=-1,tsugi=performance.now()+2600,mi=true,naQ=null,kt=-1e9,mima=-1;
addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){mx=e.clientX;my=e.clientY}},{passive:true});document.documentElement.addEventListener('pointerleave',()=>{mx=my=-1e4});
const moyo=q=>{const i=K.findIndex(k=>k.id===q.k),k=K[i],b=document.createElement('button');b.type='button';b.className='mado_b';b.setAttribute('aria-label',k.na+(k.m?'の世界を見る':'に話しかける'));if(k.m)b.setAttribute('aria-pressed','false');
 const s={i,k,b,r:0,m:k.m,saku:-1e9,oshi:0,fo:0,t:performance.now(),ph:J.size*1.7,w:0};
 b.onclick=()=>{if(!k.m)return HE.koto(i,q);q.yobu=performance.now();HE.hello(i,s.x,s.y)};
 b.onpointerdown=()=>{s.oshi=1};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{s.oshi=0};b.onfocus=()=>{s.fo=b.matches(':focus-visible')?1:0};b.onblur=()=>{s.fo=0};waku.append(b);return s};
/* ときどき一人が、こちらを見て手をふる。その子の丸も、いっしょにふくらむ */
const yobu=(s,q)=>{s.saku=performance.now();if(!still)q.tefu=performance.now()};
/* 何もない所を押したら、みんなが応える。鍵と読み上げでは、順に一人ずつ、その子の世界をひらく（説明は .kawari が読み上げる） */
window.__sasou=()=>{const n=performance.now();window.__minna?.();for(const s of J.values())s.saku=n-300;tsugi=n+5200};
const h0=document.querySelector('#hw0');let kn=1;if(h0)h0.onclick=e=>{if(HE.ima>=0)return HE.moto();window.__sasou();if(e.detail)return;const A=[...J.values()].filter(s=>s.k.m);A[kn++%A.length]?.b.click()};
new IntersectionObserver(e=>{mi=e[e.length-1].isIntersecting;if(!mi)SA.mado=[]},{threshold:.02}).observe(tb);
const kasanaru=(a,b)=>a.left<b.right+4&&a.right>b.left-4&&a.top<b.bottom+4&&a.bottom>b.top-4;
/* 名前は一つだけ。頭の上が字と重なる時は、足もとへ */
const nazasu=(s,top)=>{if(!s){if(naQ){na.classList.remove('on');naQ=null}return}if(naQ!==s){na.textContent=HE.ima===s.i?'元の景色':s.k.na+'の世界';naQ=s;na.classList.add('on')}
 const w=na.offsetWidth,h=na.offsetHeight,X=clamp(s.x-w/2,10,innerWidth-w-10),ji=window.__ji?.()||[],hi=[...tb.querySelectorAll('.na>p,.kawari.on:not(.usui)>p,.kawari.on .moto')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect());
 const ok=y=>y>70&&y+h<innerHeight-6&&![...ji.map(q=>({left:q.left,right:q.right,top:q.top+top,bottom:q.bottom+top})),...hi].some(q=>kasanaru({left:X,right:X+w,top:y,bottom:y+h},q));
 const u=s.y-s.h*.62-h-3,d=s.y+s.h*.62+3,tr=SP.matches&&X<innerWidth*.76&&X+w>innerWidth*.28&&u+h>innerHeight*.39&&u<innerHeight*.6,fk=tr?(tb.querySelector('.fuku')?.getBoundingClientRect().bottom||0)+12:0/* スマホは、鳥居に重なる時、説明の下の空へ */,y=tr&&ok(fk)?fk:ok(u)?u:ok(d)?d:null;na.style.visibility=y==null?'hidden':'visible';if(y!=null)na.style.transform=`translate(${X.toFixed(1)}px,${(y-top).toFixed(1)}px)`};
const wa=n=>{requestAnimationFrame(wa);if(!mi||document.hidden||!window.__kora)return;const dt=Math.min(.05,(n-la)/1000);la=n;const L=window.__kora().filter(o=>K.some(k=>k.id===o.k)),top=tb.getBoundingClientRect().top,sp=SP.matches,now=performance.now(),ima=HE.ima;if(!L.length)return;
 if(ima!==mima){mima=ima;kt=now;tsugi=now+7000;h0?.setAttribute('aria-label',ima<0?'こびっとに Hello world! と話しかける':'元の景色に戻す');for(const s of J.values()){s.saku=-1e9;if(!s.k.m)continue;/* 景色のない子は、押すと手をふって一言 */s.b.setAttribute('aria-pressed',String(s.i===ima));s.b.setAttribute('aria-label',s.i===ima?'元の景色に戻す':s.k.na+'の世界を見る')}naQ=null;na.classList.remove('on')}
 if(J.size>L.length){const A=new Set(L.map(o=>o.q));for(const[q,v]of J)if(!A.has(q)){v.b?.remove();J.delete(q)}}let chika=null,cd=1e9;for(const o of L){const s=J.get(o.q)||J.set(o.q,moyo(o.q)).get(o.q);s.o=o;s.x=o.x;s.y=o.y+top;s.h=o.h;const d=Math.hypot(s.x-mx,s.y-my);if(d<cd){cd=d;chika=s}}
 if(now>tsugi&&now-kt>6000){const A=[...J.values()].sort((a,b)=>a.x-b.x);/* となりへ順に回らず、とびとびに */ban=(ban+Math.max(1,Math.round(A.length*.4)|1))%A.length;yobu(A[ban],A[ban].o.q);tsugi=now+(sp||yubi.matches?3600:4800)}
 /* こびっとの一言が出ている間は、字にかかる窓を、かからない大きさまで小さくする */
 const koe=tb.querySelector('.koe1.on'),kr=koe&&koe.textContent?koe.getBoundingClientRect():null,yokeru=(x,y,R)=>{if(!kr||!kr.width)return R;const d=Math.hypot(x-clamp(x,kr.left,kr.right),y-clamp(y,kr.top,kr.bottom))-10;return d<18?0:Math.min(R,d)};
 const M=[];let mei=null,mv=0;for(const s of J.values()){const h=s.h,ho=clamp(1-(Math.hypot(s.x-mx,s.y-my)-h*.6)/(h*1.5+40),0,1),near=Math.max(s===chika?ss(ho):0,s.fo,s.oshi),b=(now-s.saku)/1000,sa=still?0:b>0&&b<2.9?ss(b/.45)*ss((2.9-b)/.6):0;
  /* いま見せる世界：その子の世界にいる間は、元の景色。切りかえは、声の輪が通りすぎてから */
  const hoshi=s.i===ima?0:s.k.m,kawaru=hoshi!==s.m,oso=now-kt;let R=kawaru?(oso<420?s.r:0):h*(.66+(still?0:.035*Math.sin(now/900+s.ph)))+h*(sp?.62:.42)*sa+h*(sp?.8:1.25)*near+(s.oshi?h*.12:0);R=R?yokeru(s.x,s.y,clamp(R,24,sp?92:190)):0;
  if(!s.k.m||!kawaru&&oso<900&&s.i===ima)R=0;
  s.r+=(R-s.r)*(still?1:1-Math.exp(-dt*(kawaru?16:near>.02?13:6)));if(kawaru&&s.r<3){s.m=hoshi;s.r=0}
  M.push({k:s.i+s.o.k,x:s.x,y:s.y,r:s.r,m:s.m});const v=near>.55?2+near:sa>.5&&ima<0?sa:0;if(v>mv&&!kawaru&&s.r>h*.62){mv=v;mei=s}
  const yo=s===chika&&ho>.55;if(yo&&!s.yo&&!still)s.o.q.yobu=now;s.yo=yo;
  const w=Math.max(48,Math.round(h*1.02));if(w!==s.w){s.w=w;s.b.style.width=s.b.style.height=w+'px'}s.b.style.transform=`translate(${(s.x-w/2).toFixed(1)}px,${(s.y-top-w/2).toFixed(1)}px)`}
 /*maru_nashi*/nazasu(mei,top)};
requestAnimationFrame(wa)})();
