/* 歩：スクロールした分だけ、案内役が道を歩く。朝から夜へ */
(async()=>{'use strict';const{$,$$,clamp,mix}=U,st=$('#butai'),nk=document.body.dataset.nk.split(' '),NE='../moku/nk/';
st.innerHTML='<div class="hosi"></div><div class="hi"></div><div class="yama"></div><div class="yama"></div><div id="oku"></div>';const mi=document.createElement('div');mi.id='michi';mi.setAttribute('aria-hidden','true');mi.innerHTML='<div class="zi"></div>';document.body.insertBefore(mi,document.querySelector('.ft'));
const yama=[...st.querySelectorAll('.yama')],zi=mi.firstChild,hosi=st.firstChild,hi=st.children[1];
const oka=(c,a)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 300' preserveAspectRatio='none'><path fill='${c}' d='M0 300V${a[0]}C150 ${a[1]} 250 ${a[2]} 400 ${a[3]}S650 ${a[4]} 800 ${a[5]}S1050 ${a[1]+40} 1200 ${a[0]}V300Z'/></svg>`)}")`;
/* 時刻ごとの色：空の上・空の下・日・遠い丘・近い丘・草・道 */
const J=[['bfe0ec','f8ecd2','fff3c9','b7cdb4','9dbb8c','a8bd7c','d8c49a'],['8fcbe6','dff0ea','fffbe6','9dc3a6','86ad78','9fbb70','dcc9a0'],['f0a06c','f9dba6','ffe2a0','b38a86','8c7f6a','98915c','cda67a'],['2c3a63','66689a','f4efd8','3d4a70','35456054'.slice(0,6),'46583f','7a6c62']];
const h2=c=>[0,2,4].map(i=>parseInt(c.substr(i,2),16)),iro=(t,i)=>{const a=clamp(Math.floor(t),0,2),f=clamp(t-a),A=h2(J[a][i]),B=h2(J[a+1][i]);return'rgb('+A.map((v,k)=>Math.round(mix(v,B[k],f)))+')'};
const MONO='tree cedar sakura signpost pine tree hut andon maple tree cedar andon'.split(' '),M=[];const W=()=>innerWidth;
/* 道のり：1画面スクロールすると、0.9画面ぶん歩く */
const OK=$('#oku'),put=(el,x,v)=>{OK.append(el);M.push({el,x,v});return el};let L=0;
const oku=()=>{M.splice(0).forEach(m=>m.el.remove());L=(document.documentElement.scrollHeight-innerHeight)*.55+W();const T=innerHeight*.2;for(let x=W()*.7,i=0;x<L+W();x+=W()*.22+190+(i*97%140),i++){const im=new Image;im.src=NE+'m-'+MONO[i%MONO.length]+'.webp';im.alt='';const s=T*(1.15+(i*37%50)/100);im.style.cssText=`width:${s}px;bottom:calc(clamp(70px,13vh,120px) - ${s*.11}px);z-index:0`;put(im,x,1)}
 if(K){const s=Math.min(W()*.6,innerHeight*.5);[W()*(U.sp?.42:.6),L*.52,L-W()*.52].forEach(x=>{const c=E.cloneNode();c.getContext('2d').drawImage(E,0,0);c.className='uchi';c.style.cssText=`width:${s}px;z-index:1`;put(c,x,1)})}
 YO.length=0;nk.slice(1).forEach((k,i)=>YO.push({k,x:L*(i+.8)/(nk.length-.2),ko:N&&new N.Ko(k),act:'tatsu',t:i*.7,yaw:-.5}))};

let K=null,E=null;/* 小人は本物の立体。1枚の紙に、奥行きどおりに描く */const YO=[],cv=document.createElement('canvas');cv.className='hito';mi.append(cv);const cx=cv.getContext('2d');let N=null,an=null,ayaw=.5;const AC={tatsu:1.8,tefuri:2.1,tobu:1.05,odoru:3.5,suwaru:4};const ko=document.createElement('div');ko.className='koe';mi.append(ko);
oku();window.NAKAMA?.then(n=>{if(!n)return;N=n;an=new N.Ko(nk[0]);YO.forEach(y=>y.ko=new N.Ko(y.k));U.kaku()});U.rittai().then(k=>{K=k;E=U.egaku(k,720);oku();U.kaku()});let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{oku();U.kaku()},250)});new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>{oku();U.kaku()},400)}).observe(document.body);
let x=scrollY*.55,ay=0,dir=1,ti=0,mae=-1,ot=0;const HI=['ようこそ。こっちです。','','','','','','','またね。'];
U.hajime((dt,d,now,go)=>{const g=scrollY*.55,v=go?(g-x)*Math.min(1,dt*7):g-x;x+=v;const t=U.zen()*3;for(const[n,i]of[['--s1',0],['--s2',1],['--h',2]])st.style.setProperty(n,iro(t,i));mi.style.setProperty('--tuti',iro(t,5));mi.style.setProperty('--mi',iro(t,6));mi.style.setProperty('--kusa',iro(t,4));document.body.style.setProperty('--ti',iro(t,1));
 const n=Math.round(t*20)/20;if(n!==mae){mae=n;yama[0].style.backgroundImage=oka(iro(t,3),[150,60,190,110,40,130]);yama[1].style.backgroundImage=oka(iro(t,4),[210,150,240,190,140,220])}
 yama[0].style.backgroundPositionX=-x*.12+'px';yama[1].style.backgroundPositionX=-x*.3+'px';zi.style.backgroundPositionX=-x+'px, 0';hosi.style.opacity=clamp(t-2.2);
 const a=U.zen();hi.style.transform=`translate(${(U.sp?.74:.82-Math.sin(a*Math.PI)*.3)*W()}px,${(.30-Math.sin(a*Math.PI)*.17)*innerHeight}px)`;
  for(const m of M){const X=m.x-x;m.el.style.transform=`translate(${X}px,0)`;m.el.style.visibility=X>-W()*.7&&X<W()*1.1?'visible':'hidden';}
 const px=Math.min(W()*.3,420),v2=Math.abs(v);
 if(N&&an){const w=W(),h=mi.clientHeight,u=Math.min(5.2,Math.max(3.5,innerHeight*.19/34)),mi0=innerHeight*.06,l=[];if(v2>.35){dir=v>0?1:-1;ay+=v2;ti=0}else ti+=dt;const act=v2>.35?'aruku':!go||ti<.25?'tatsu':ti%9>6.6?'tefuri':ti%14>11?'odoru':'tatsu',yw=act==='aruku'?dir*1.05:act==='tefuri'||act==='odoru'?.15:dir*.5;ayaw+=(yw-ayaw)*(go?1-Math.exp(-dt*9):1);an.pose(dt||9,act,ti%9,ay/((an.leg||2.4)*u*2.5*an.s),0);l.push(an.katati(px,0,ayaw,u));
  for(const m of YO){const X=m.x-x,o=-Math.min(40,innerHeight*.045)/N.SP;if(!m.ko||X<-90||X>w+90)continue;m.t+=dt;const near=Math.abs(X-px)<w*.16;if(near&&m.act==='tatsu'&&!m.ai){m.ai=1;m.act='tefuri';m.t=0}if(!near)m.ai=0;if(m.t>AC[m.act]){m.act=m.act==='tatsu'?(near?'tefuri':['odoru','tobu','suwaru','tefuri'][Math.random()*4|0]):'tatsu';m.t=0}m.yaw+=((X>px?-1:1)*(m.act==='tefuri'?.35:.6)-m.yaw)*(go?1-Math.exp(-dt*5):1);m.ko.pose(dt||9,go?m.act:'tatsu',m.t,0,0);l.push(m.ko.katati(X,o,m.yaw,u))}
  N.RT.kaku(cx,w,h,l,mi0*.75)}
 const i=U.ima(),na=i.k===0?'ようこそ。下へ進むと、歩きます。':i.id==='contact'?'お待ちしています。':'「'+i.el.dataset.na+'」です。';if(ko.textContent!==na){ko.textContent=na;ot=3.4}ot-=dt;const kr=ko.getBoundingClientRect(),ku=document.elementFromPoint(clamp(kr.left+kr.width/2,1,W()-1),kr.top+kr.height/2);ko.classList.toggle('on',(ot>0||!go)&&!(ku&&ku.closest('.s,.tx')));ko.style.transform=`translateX(${Math.max(10,Math.min(px-ko.offsetWidth*.3,W()-ko.offsetWidth-10))}px)`});
})();
