// 問いが変わると、架かる橋が変わる ── 頁の動き　© mitsulab
import {hajime} from './kei.js?v=2';
import {N,L,RIV,SHU,sp,tsukuru} from './hashi.js?v=2';
import {AT} from './atai.js?v=2';
import {TOI,JU,TAKE,MANNAKA,ONAJI,ushinau,soete,erabu as hakaru,TSURAI} from './toi.js?v=2';
const $=s=>document.querySelector(s),D=document,en=()=>D.documentElement.lang=='en',cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},f0=n=>Math.round(n).toLocaleString('en-US');
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,sp7=()=>innerWidth<innerHeight*.8;
const KI=[[[152,22,-20],[0,13.2,0],34],[[200,36,-34],[0,8.5,0],52]];
const cv=$('#kei'),ba=$('#ba');let E=null;try{E=hajime(cv,{sp:sp7(),nokosu:/[?&]toru/.test(location.search)})}catch(e){console.warn(e)}
const ST={q:null,n:-1,T:-9,okT:-9,jun:null,mode:0,koto:null,nai:0};
let t0=0,T=0,cam=null,vel=[0,0,0,0,0,0,0],DP=1,narabi=0,ok=0,mada=1;
const ookisa=()=>{if(!E)return;const r=ba.getBoundingClientRect(),w=r.width,h=r.height,mxp=sp7()?1.5e6:3.2e6;let d=Math.min(devicePixelRatio||1,2)*DP;d=Math.min(d,Math.sqrt(mxp/(w*h)));const W=Math.round(w*d),H=Math.round(h*d);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}E.rv=d};
const mokuhyo=()=>{const C=window.__k&&__k.CAM;if(C)return C;const k=(ST.q?TOI[ST.q].k:KI)[sp7()?1:0];return[...k[0],...k[1],k[2]]};
// 問いごとに、見ているところを線で示す
function shirushi(k,n){const h=E.HA[n].h,s=h.s,o=[];const add=(a,b,S=0)=>o.push(a[0],a[1],a[2],b[0],b[1],b[2],100,S);E.mDa=0;E.mCl=[1,.90,.62,1];
 if(k=='kuruma'){const c=AT[n].sha,Z=66;for(let i=0;i<c;i++){const x=(i-(c-1)/2)*3,u=i<c/2;for(let z=-Z;z<Z;z+=4){const a=u?z:-z,b=u?z+4:-z-4,y=q=>Math.abs(q)<44?h.Y(q)+.7:s.H+.7;add([x+h.X(a),y(a),a],[x+h.X(b),y(b),b],z+Z+i*5.3)}}E.mDa=13}
 if(k=='mizu'){const oc=h.bo.filter(b=>b[9]==1&&Math.min(b[1],b[4])<1).map(b=>[(b[2]+b[5])/2,b[7]/2+.6]);for(let z=-30;z<=30;z+=2){if(oc.some(([c,w])=>Math.abs(z-c)<w))continue;let S=(Math.sin(z*12.9)*43758.5%1+1)*14;for(let x=-46;x<70;x+=5)add([x,.12,z+Math.sin(x*.05+z)*.5],[x+5,.12,z+Math.sin((x+5)*.05+z)*.5],S+x+46)}E.mDa=5;E.mCl=[.86,1,.97,1]}
 if(k=='ko'){const e=[h.X(-6)+s.w/2-.75,h.Y(-6)+1,-6],bo=h.bo.filter(b=>Math.abs((b[2]+b[5])/2+6)<30&&Math.max(b[0],b[3])>e[0]-1.5),hit=t=>{const d=t.map((v,i)=>v-e[i]);for(const b of bo){if(b[8]>3)continue;let t0=.0,t1=.98,f=[b[3]-b[0],b[4]-b[1],b[5]-b[2]];const l=Math.hypot(...f);f=f.map(v=>v/l);let p=Math.abs(f[1])>.999?[1,0,0]:[-f[2],0,f[0]];const q=Math.hypot(...p);p=p.map(v=>v/q);const u=[p[1]*f[2]-p[2]*f[1],p[2]*f[0]-p[0]*f[2],p[0]*f[1]-p[1]*f[0]],m=[0,1,2].map(i=>(b[i]+b[i+3])/2-e[i]);let g=1;for(const[a,hf]of[[f,l/2],[p,b[6]/2],[u,b[7]/2]]){const E0=a[0]*m[0]+a[1]*m[1]+a[2]*m[2],F=a[0]*d[0]+a[1]*d[1]+a[2]*d[2];if(Math.abs(F)<1e-9){if(Math.abs(E0)>hf){g=0;break}}else{let x=(E0-hf)/F,y=(E0+hf)/F;if(x>y)[x,y]=[y,x];t0=Math.max(t0,x);t1=Math.min(t1,y);if(t0>t1){g=0;break}}}if(g)return 1}return 0};
  for(let a=-56;a<=56;a+=8)for(const r of[8,14,24,38]){const t=[e[0]+Math.cos(a*Math.PI/180)*r,.05,e[2]+Math.sin(a*Math.PI/180)*r];if(Math.abs(t[2])<31&&!hit(t))add(e,t,r*.7+a*.3)}E.mDa=9}
 if(k=='ame'){let q=7;const r=()=>{q=q*16807%2147483647;return q/2147483647};const S7=sp7(),Y1=S7?68:32;for(let i=0;i<330;i++){const x=S7?r()*170-40:(r()-.5)*46,z=(r()-.5)*(S7?150:96),u=s.w/2+.95,in_=Math.abs(x)<u&&Math.abs(z)<44,y0=in_?h.Y(z)+2.9+(1-Math.abs(x)/u)*1.7:Math.abs(z)<32?0:3;let S=r()*14;for(let y=Y1;y>y0;y-=6)add([x,y,z],[x-.12*(y-Math.max(y0,y-6)),Math.max(y0,y-6),z],S+Y1-y)}E.mDa=26;E.mCl=[.80,.95,1,1]}
 if(k=='tori'){for(const b of h.bo)if(b[9]==3)for(const g of[-1,1]){const x=g*(b[6]/2+.02);if(Math.abs(b[0]+x-h.X(b[2]))<s.w*.4)add([b[0]+x,b[1]-.1,b[2]],[b[3]+x,b[4]-.1,b[5]])}}
 if(k=='saka'||k=='nagai'){for(const q of k=='nagai'?[0]:[-.7,.7])for(let z=-44;z<44;z+=2)add([h.X(z)+q,h.Y(z)+.25,z],[h.X(z+2)+q,h.Y(z+2)+.25,z+2],z+44);E.mDa=7}
 if(k=='haba')for(let z=-36;z<=36;z+=6)add([h.X(z)-s.w/2+.3,h.Y(z)+.2,z],[h.X(z)+s.w/2-.3,h.Y(z)+.2,z]);
 if(k=='fune'){const z=AT[n].fz,y=AT[n].fune;for(const x of[s.w/2+8,s.w/2+.5,-s.w/2-.5]){add([x,.1,z-5],[x,y,z-5]);add([x,y,z-5],[x,y,z+5]);add([x,y,z+5],[x,.1,z+5])}}
 if(k=='chikai')for(let z=-24;z<=24;z+=8)add([h.X(z)+s.w/2+.1,.05,z],[h.X(z)+s.w/2+.1,h.Y(z),z]);
 if(k=='takasa'){let t=[0,0,0];for(const b of h.bo)for(const e of[0,3])if(b[e+1]>t[1])t=[b[e],b[e+1],b[e+2]];add([t[0]+1,.05,t[2]-2.4],[t[0]+1,AT[n].ta,t[2]-2.4]);add([t[0]+1,AT[n].ta,t[2]-3.6],[t[0]+1,AT[n].ta,t[2]+1])}
 if(k=='sora'){const e=[h.X(-6)+s.w/2-1,h.Y(-6)+1.5,-6];for(let i=0;i<46;i++){const y=.2+.8*(i+.5)/46,q=Math.sqrt(1-y*y),a=i*2.39996;add(e,[e[0]+q*Math.cos(a)*30,e[1]+y*30,e[2]+q*Math.sin(a)*30],i*2.3)}E.mDa=16}
 if(k=='teire'||k=='kasa'||k=='hisoka')for(let i=0;i<h.se.length&&i<21000;i+=6)if(h.wt[i/6]>.5||i%12==0)add(h.se.slice(i,i+3),h.se.slice(i+3,i+6));
 E.me(new Float32Array(o))}
// 橋の上の人と、イワツバメ
function hitobito(){if(ST.n<0||!E.HA[ST.n]){E.iru([]);return}const h=E.HA[ST.n].h,s=h.s,a=ss(.55,1.,E.di)*.999,l=[],oku=(z,k,H,f)=>l.push([h.X(z)+s.w/2-(s.k=='yane'?.7:.62),h.Y(z),z,H*.54,H*1.07,k,a,f]);if(a>.01){oku(-7.4,0,1.72,0);oku(-6.5,1,1.12,0);oku(17+Math.sin(T*.05)*3,2,1.64,Math.cos(T*.05)<0)}
 if(ST.q=='tori'&&a>.01){const c=E.cam,F=[0,1,2].map(i=>c.a[i]-c.e[i]),q=Math.hypot(...F),X=F[2]/q,Z=-F[0]/q;for(let i=0;i<14;i++){const w=T*(.55+i%4*.09)+i*2.1,chi=i%3==0,f=.5+.5*Math.sin(T*19+i*3)*(Math.sin(T*.9+i*1.7)>-.3?1:.15);let x,y,z;if(chi){const u=Math.cos(w)*(4.5+i*.35),D=10+i*1.5+Math.sin(w)*3;x=c.e[0]+F[0]/q*D+X*u;z=c.e[2]+F[2]/q*D+Z*u;y=Math.max(.7,c.e[1]+F[1]/q*D-1.2+Math.sin(w*1.7+i)*1.1+i*.12)}else{x=Math.cos(w)*(15+i%4*5)+10;z=-6+Math.sin(w*.83+i)*24+Math.sin(i)*8;y=3.2+Math.sin(w*1.31+i*2)*1.9+(i%5)*.5}l.push([x,y-.2,z,.36+.05*f,.40*(.42+.6*f),3,a,Math.sin(w)>0])}}
 E.iru(l)}
function toi(k,n,koto){ // 問いを選ぶ（n＝目盛りから直に選んだ橋、koto＝読む人の言葉）
 koto=koto||null;if(n!=null)koto=ST.koto;if(!E)return shashin(k,koto);if(!ok){ST.machi=[k,koto];return}const j=JU[k],i=n==null?j[0]:n;if(ST.q==k&&ST.n==i&&n==null&&ST.koto==koto)return;const first=ST.q!=k;ST.nai=0;ST.q=k;ST.koto=koto;ST.tsugi=i;if(first||n!=null){ST.T=T;ST.mode=n==null&&first?1:2;ST.jun=new Map(j.map((v,r)=>[v,r]));E.mAl=0;ST.ko=0}if(k!='kage'){E.ji=18;$('#ji').value=1080}kaku()}
// 測る物差しが、まだない問い
function nashi(koto,tsurai){ST.q=null;ST.machi=null;ST.nai=tsurai?2:1;ST.koto=koto;ST.tsugi=undefined;ST.T=T;ST.mode=0;if(E){E.ji=18;E.mAl=0}delete ba.dataset.q;ba.dataset.nai=ST.nai;const q=$('#q'),a=$('#a'),e=en();for(const b of D.querySelectorAll('#toi button[data-k]'))b.setAttribute('aria-pressed',false);
 if(tsurai){$('#kotoba').value='';q.textContent=e?'There are people you can talk to.':'話せる場所が、あります。';q.classList.remove('hito');a.innerHTML=e?'<a href="https://findahelpline.com/" target="_blank" rel="noopener">Find a helpline</a>':'<a href="https://www.mhlw.go.jp/mamorouyokokoro/" target="_blank" rel="noopener">まもろうよ こころ（厚生労働省）</a>'}
 else{if(!E)ba.querySelector('picture').innerHTML=HAJI;hito(koto);a.innerHTML=e?'No measure here can answer this yet.<br>So the hundred plans waver, unchosen.<br>This is how a hundred-and-first question begins.':'この問いを測る物差しは、まだない。<br>百の案は、選べないまま、ゆれている。<br>百一番目の問いは、ここから始まる。'}deru();kazu();meT=performance.now()}
const hito=t=>{const q=$('#q');q.textContent=t;q.classList.add('hito');q.classList.toggle('naga',t.length>(en()?60:26))},deru=()=>{const u=$('#ue');u.classList.remove('de');void u.offsetWidth;u.classList.add('de')};
const HAJI=ba.querySelector('picture').innerHTML,E_={kage:1,ko:1,ame:1,tori:1,kuruma:1,mizu:1};
// 3D が動かない機種では、同じ橋の写真に替える
function shashin(k,koto){ST.q=k;ST.nai=0;ST.koto=koto||null;ST.tsugi=JU[k][0];const pi=ba.querySelector('picture');if(!E_[k]){pi.innerHTML=HAJI;kaku();return}const t='(max-aspect-ratio:4/5)',h='h_'+k;pi.innerHTML=`<source type="image/avif" media="${t}" srcset="${h}_sp.avif?v=2"><source media="${t}" srcset="${h}_sp.webp?v=2"><source type="image/avif" srcset="${h}.avif?v=2"><img src="${h}.webp?v=2" alt="">`;kaku()}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();E=null;mi=0;ba.classList.remove('ok');ba.classList.add('nashi');if(ST.q)shashin(ST.q,ST.koto)});
function kaku(){const k=ST.q,M=TOI[k],o=AT[ST.tsugi],e=en()?1:0,v=o[M.v];ba.dataset.q=k;delete ba.dataset.nai;const a=$('#a'),i=JU[k].indexOf(ST.tsugi),q=$('#q');
 if(ST.koto)hito(ST.koto);else{q.classList.remove('hito','naga');q.innerHTML=M.q[e].replace(/\|/g,'<wbr>')}
 const c=MANNAKA[k],na=M.na[e],shu=SHU[o.k][e],us=ushinau(k,o)[e],so=soete(k,o)?.[e];
 a.innerHTML=(e?`Measured by ${na}:<br>No.${o.n+1}, ${shu.toLowerCase()}. <b>${M.f(v)[1]}</b>`:`<span>「${na}」で測ると、</span><span>No.${o.n+1} ${shu}。</span><br><b>${M.f(v)[0]}</b>`)+(i?(e?` (number ${i+1} of 100)`:`　百の案の ${i+1} 番目`):c!=v?(e?` (middle of the hundred: ${M.f(c)[1]})`:`　百の案のまんなかは ${M.f(c)[0]}`):'')+`<br>${i||!so?'':`<span>${so}</span>${e?' ':''}`}<span>${e?'But ':'そのかわり、'}${us}</span>`;
 deru();for(const b of D.querySelectorAll('#toi button[data-k]'))b.setAttribute('aria-pressed',b.dataset.k==k&&!ST.koto);kazu();memori()}
function kazu(){const e=en(),k=ST.q,z=$('#kazu');if(!k){z.textContent='';return}const n=ONAJI[k],M=TOI[k],v=M.f(AT[JU[k][0]][M.v])[e?1:0];z.innerHTML=n?(e?`<span>${n} more plan${n>1?'s':''} at ${v}.</span> <span>Slide to see.</span>`:`<span>${v} の案が、ほかに ${n}。</span><span>なぞると見える。</span>`):(e?'<span>Ranked from the left.</span> <span>Slide to see.</span>':'<span>左から、この物差しの順。</span><span>なぞると見える。</span>')}
// 百の目盛り：問いが変わるたびに、並びが変わる
const me=$('#memori'),g2=me.getContext('2d');let meT=0,mePos=AT.map(o=>o.n),meH=AT.map(()=>.04);
function memori(){const r=me.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.max(1,r.width*d|0),h=Math.max(1,r.height*d|0);if(me.width!=w||me.height!=h){me.width=w;me.height=h}g2.clearRect(0,0,w,h);let kx=0;const p=w/N,bw=Math.max(1,Math.round(p*.42)),now=ST.tsugi??-1;for(let n=0;n<N;n++){const x=mePos[n]*p+(p-bw)/2,y=Math.max(2*d,meH[n]*(h-6*d));g2.fillStyle=n==now?'#ffe2a6':'rgba(244,252,250,.95)';const b=n==now?bw+2*d:bw;g2.fillRect(x-(b-bw)/2,h-y,b,y);if(n==now)kx=x+bw/2}if(now>=0){g2.beginPath();g2.arc(cl(kx,6*d,w-6*d),h-6*d,6*d,0,7);g2.fillStyle='#ffe2a6';g2.fill();g2.lineWidth=1.5*d;g2.strokeStyle='#0f454b';g2.stroke()}me.setAttribute('aria-valuenow',now<0?0:mePos[now]+1|0);me.setAttribute('aria-valuetext',now<0?'':'No.'+(now+1))}
function meUgoku(dt){let u=0;const k=ST.q;for(let n=0;n<N;n++){const tp=k?JU[k].indexOf(n):n,th=k?TAKE[k][n]:ST.nai==1?.34+.3*Math.sin(n*1.7+T*2.1)*Math.sin(n*.37+T*.9):.05+.03*Math.sin(n*1.7+T*1.4),c=1-Math.exp(-dt*7),a=(tp-mePos[n])*c,b=(th-meH[n])*c;if(Math.abs(a)>.002||Math.abs(b)>.0008)u=1;mePos[n]+=a;meH[n]+=b}if(u)memori()}
const erabu=x=>{if(!ST.q)return;const r=me.getBoundingClientRect(),i=cl(Math.floor((x-r.left)/r.width*N),0,N-1),n=JU[ST.q][i];if(n!=ST.tsugi)toi(ST.q,n)};
me.addEventListener('pointerdown',e=>{if(!ST.q)return;me.setPointerCapture(e.pointerId);erabu(e.clientX)});me.addEventListener('pointermove',e=>{if(e.buttons&&me.hasPointerCapture(e.pointerId))erabu(e.clientX)});
me.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d&&ST.q){e.preventDefault();const j=JU[ST.q];toi(ST.q,j[cl(j.indexOf(ST.tsugi)+d,0,N-1)])}});
// 一こま
function koma(dt){if(!E)return;T+=dt;E.t=T;const g=mokuhyo();if(!cam)cam=g.slice();else{const w=2/(rm?.05:.62),x=w*dt,ex=1/(1+x+.48*x*x+.235*x*x*x);for(let i=0;i<7;i++){const c=cam[i]-g[i],t=(vel[i]+w*c)*dt;vel[i]=(vel[i]-w*t)*ex;cam[i]=g[i]+(c+t)*ex}}
 const yu=rm?0:1;E.cam={e:[cam[0],cam[1]+Math.sin(T*.21)*.35*yu,cam[2]+Math.sin(T*.13)*1.5*yu],a:[cam[3],cam[4],cam[5]],f:cam[6]};
 while(narabi<N&&(E.ok||narabi<2)){const t=performance.now();while(narabi<N&&performance.now()-t<5)E.narabe(narabi++);break}
 const u=T-ST.T,al=E.al;if(ST.q==null){if(ST.n>=0){E.di=Math.max(0,E.di-dt/.5);if(E.di<=0){ST.n=-1;E.haM=null}}else E.hz=Math.max(0,E.hz-dt*2);const ap=ss(0,1.6,ST.nai?u+.5:T);for(let i=0;i<N;i++){const r=ST.nai?1:ss(i/N*1.5,i/N*1.5+.5,T);al[i]=ST.nai==2?Math.max(0,al[i]-dt*2):r*(.021+(.95*Math.pow(Math.max(0,Math.sin(i*2.39996+T*.42)),70)+.05*Math.pow(Math.max(0,Math.sin(i*1.1+T*.23)),4))*ap)+(1-ap)*r*.05}}
 else if(ST.mode==1){const K=rm?.25:1;if(ST.n>=0&&ST.n!=ST.tsugi&&!ST.kae){E.di=Math.max(0,E.di-dt/.26);if(E.di<=0)ST.kae=1}else if(ST.n!=ST.tsugi&&u>.86*K){ST.n=ST.tsugi;E.okeru(ST.n);E.di=0;ST.kae=0;const s=sp(ST.n);E.haM=[s.H,s.w]}else if(ST.n==ST.tsugi&&u>.86*K){E.di=Math.min(1,E.di+dt/(.95*K))}
  for(let i=0;i<N;i++){const r=ST.jun.get(i)/(N-1),t1=(.16+.82*(1-Math.pow(r,.5)))*K,on=ss(0,.14,u)*.17,b=i==ST.tsugi?ss(.2,.9,u)*.9*(1-ss(1.05*K,1.9*K,u)):0;al[i]=on*(1-ss(t1,t1+.2,u))+b}if(u>2.2)ST.mode=3}
 else if(ST.mode==2){if(ST.n!=ST.tsugi){ST.n=ST.tsugi;E.okeru(ST.n);E.di=.55;ST.kae=0;const s=sp(ST.n);E.haM=[s.H,s.w]}E.di=Math.min(1,E.di+dt/.35);for(let i=0;i<N;i++)al[i]=i==ST.tsugi?(1-ss(0,.5,u))*.8:Math.max(0,al[i]-dt*3);if(u>.7)ST.mode=3}
 else for(let i=0;i<N;i++)al[i]=0;
 if(E.haM){const c=1-Math.exp(-dt*6);E.haN+=(E.haM[0]-E.haN)*c;E.haW+=(E.haM[1]-E.haW)*c;E.hz+=(1-E.hz)*c}
 E.on=ss(0,.35,E.di);{const m=ST.q=='ame'&&ST.n==ST.tsugi?1:0;E.ku+=cl(m-E.ku,-dt*1.6,dt*1.1)}const d1=ST.n==ST.tsugi&&E.di>=.98;if(d1&&ST.shi!=ST.q+ST.n){ST.shi=ST.q+ST.n;shirushi(ST.q,ST.n);ST.sT=T}if(!d1)ST.shi=0;const m=d1?ss(0,.7,T-ST.sT):0;E.mAl=ST.q=='kage'||ST.q=='hikage'?0:/^(teire|kasa|hisoka)$/.test(ST.q)?m*.34:m*(ST.q=='ame'?.42:ST.q=='mizu'?.75:.85);E.ko=ST.q=='kage'&&!sp7()&&!E.fuchinashi?m*(.12+.88*(1-ss(1.1,2.6,T-ST.sT))):0;
 hitobito();ookisa();E.egaku();if(!ok&&E.ok&&narabi>=N){ok=1;ba.classList.add('ok');if(ST.machi)toi(ST.machi[0],null,ST.machi[1])}}
let mae=0,mi=1,osoi=0,kz=0;function mawaru(t){if(!mi)return;requestAnimationFrame(mawaru);const dt=Math.min(.05,(t-mae)/1000||.016);const jt=(t-mae)/1000;mae=t;koma(dt);meUgoku(dt);if(ok&&T>3&&jt<.2){osoi+=jt;if(++kz>=45){const a=osoi/kz;if(a>.026&&DP>.55)DP*=.84;osoi=kz=0}}}
const yomu=async(u,f)=>{const i=new Image();i.src=u;await i.decode();f(i)};
if(E&&!window.__toru){Promise.all([yomu('sora.webp?v=2',E.sora),yomu('ki.webp?v=2',E.ki),yomu('kusa.webp?v=2',E.kusa)]).then(()=>{T=0}).catch(e=>console.warn(e));requestAnimationFrame(t=>{mae=t;mawaru(t)});
 new IntersectionObserver(l=>{const v=l[0].isIntersecting&&!D.hidden;if(v&&!mi){mi=1;requestAnimationFrame(t=>{mae=t;mawaru(t)})}else if(!v)mi=0}).observe(ba);D.addEventListener('visibilitychange',()=>{const r=ba.getBoundingClientRect(),v=!D.hidden&&r.bottom>0;if(v&&!mi){mi=1;requestAnimationFrame(t=>{mae=t;mawaru(t)})}else if(D.hidden)mi=0})}
else if(!E)ba.classList.add('nashi');
D.querySelectorAll('#toi button[data-k]').forEach(b=>b.addEventListener('click',()=>{$('#kotoba').value='';if(!ok&&E){b.setAttribute('aria-pressed','true')}toi(b.dataset.k)}));
// 読む人の問い：この画面の中だけで物差しを選ぶ。どこにも送らず、残さない
$('#toifm').addEventListener('submit',e=>{e.preventDefault();const i=$('#kotoba'),t=i.value.trim().replace(/\s+/g,' ');i.blur();if(scrollY>40)scrollTo({top:0});if(!t)return toi('kage');if(TSURAI.test(t))return nashi(t,1);const k=hakaru(t);k?toi(k,null,t):nashi(t)});
D.querySelectorAll('.modoru').forEach(b=>b.addEventListener('click',()=>{scrollTo({top:0,behavior:rm?'auto':'smooth'});setTimeout(()=>{$('#kotoba').focus({preventScroll:true});$('#kotoba').select()},rm?0:600)}));
$('#ji').addEventListener('input',e=>{const v=+e.target.value;if(E)E.ji=v/60;$('#jio').textContent=(v/60|0)+':'+String(v%60).padStart(2,'0')});
// X で見せる（言葉は、読む人が X の画面で確かめてから出す。頁の番地には入れない）
const okuri=()=>{const e=en()?1:0,k=ST.q,t=ST.nai==2?'':ST.koto||(k?TOI[k].q[e].replace(/\|/g,''):''),o=k&&AT[JU[k][0]],u='https://mitsulab.jp/101/'+(k?k+'/':'');return e?`${t?`“${t}”\n`:''}${o?`Ask that, and out of a hundred plans, bridge No.${o.n+1} (${SHU[o.k][1].toLowerCase()}) gets built.`:t?'No measure can answer this yet.':'Change the question, and a different bridge gets built.'}\n\nWhat would you ask? #百一番目の問い\n${u}`:`${t?`「${t}」\n`:''}${o?`そう尋ねると、百の案から No.${o.n+1} ${SHU[o.k][0]}が架かる。`:t?'この問いを測る物差しは、まだない。':'問いが変わると、架かる橋が変わる。'}\n\nあなたなら、何を尋ねますか。 #百一番目の問い\n${u}`};
$('#x').addEventListener('click',e=>{e.currentTarget.href='https://x.com/intent/post?text='+encodeURIComponent(okuri())});
// 六つの問いで選ばれた六つの橋
const MU=[['kuruma','車の列','Cars'],['mizu','川の水','The river'],['kage','夕方の影','Its shadow'],['ko','子どもの目','A child’s eyes'],['ame','雨の日','A rainy day'],['tori','イワツバメ','Martins']];
$('#mutsu').innerHTML=MU.map(([k,j,e])=>{const o=AT[JU[k][0]];return `<figure><img src="m_${k}.webp?v=2" width="640" height="400" loading="lazy" decoding="async" alt="${SHU[o.k][0]}"><figcaption><span data-en="${e}">${j}</span><small data-en="No.${o.n+1} ${SHU[o.k][1]}">No.${o.n+1} ${SHU[o.k][0]}</small><small data-en="${TOI[k].f(o[TOI[k].v])[1]}">${TOI[k].f(o[TOI[k].v])[0]}</small></figcaption></figure>`}).join('');
// 日本語／English
const kotoba=l=>{D.documentElement.lang=l;for(const e of D.querySelectorAll('[data-en]')){if(e.dataset.ja==null)e.dataset.ja=e.innerHTML;e.innerHTML=l=='en'?e.dataset.en:e.dataset.ja}for(const e of D.querySelectorAll('[data-en-ph]')){if(e.dataset.jaPh==null)e.dataset.jaPh=e.placeholder;e.placeholder=l=='en'?e.dataset.enPh:e.dataset.jaPh}D.title=l=='en'?'Change the question, and a different bridge gets built. | mitsulab':'問いが変わると、架かる橋が変わる。｜mitsulab';try{localStorage.setItem('hp-lang',l)}catch(e){}if(ST.q)kaku();else if(ST.nai)nashi(ST.koto,ST.nai==2)};
$('#go').addEventListener('click',()=>kotoba(en()?'ja':'en'));let l0='ja';try{l0=localStorage.getItem('hp-lang')||'ja'}catch(e){}if(/[?&]en\b/.test(location.search))l0='en';if(l0=='en')kotoba('en');{const k=new URLSearchParams(location.search).get('q');if(k&&Object.hasOwn(TOI,k))toi(k)}
addEventListener('resize',()=>{memori();ookisa()});memori();
window.__k={E,ST,koma,toi,TOI,JU,MANNAKA,AT,SHU,nashi,meUgoku,get T(){return T},set T(v){T=v},yomu,get ok(){return ok},get DP(){return DP},setCam(){cam=null}};
