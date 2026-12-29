/* © mitsulab. 冒頭の字の、仕上げの一つ。H の右上の白い石を、トキ（スマホはフウ）が持って立っている。ふれると、はめる。はめたら、いつもの動きへもどる。
   aikotoba.js から、冒頭の分だけを残した物（章の石あつめは、2026-12-29 本人「章にブロックは外して」で無し） */
(()=>{const still=matchMedia('(prefers-reduced-motion: reduce)').matches,tb=document.querySelector('#tobira');if(!tb||document.documentElement.classList.contains('hira'))return;
const now=()=>performance.now()/1000,ss=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};let KB;
const G={x:4,y:6};let hame0=0,tate=null,sumi=false;
const shiage=X=>{if(sumi)return;const k=X.sp?'kaze':'toki',q=X.A[k];if(!q)return;const c=X.JB.H.find(([x,y])=>x===G.x&&y===G.y)[2],q0=X.LJ[0],p=X.at(q0.x+G.x+.5,q0.y+G.y+.5),b=X.b;q.k0??=q.dan;
 X.MJ.kake={i:0,...G};if(!hame0)q.dan=[{t:0,p:q.dan[0].p,a:'motsu',yaw:.12},{t:5,a:'motsu',yaw:.55},{t:7,a:'motsu',yaw:.05,ma:3}],q.owari=10,q.i=0;
 const m=new KB.Mono('blk'+c,0,()=>{const e=UGOKI.te(q,8),y=e[1]+4*X.u,t=now(),w=still?0:Math.pow(Math.max(0,Math.sin(t*1.25)),10)*Math.sin(t*22)*.13;e[2]+=.6*X.u;if(!hame0)return[e[0],y,e[2],0,q.yaw,w,b];const s=t-hame0,f=ss((s-.08)/.36),z=s>.44&&s<.62?Math.sin((s-.44)/.18*Math.PI)*.10:0;return[e[0]+(p[0]-e[0])*f,y+(p[1]-y)*f+Math.sin(f*Math.PI)*b*1.1-z*b,e[2]+(p[2]-e[2])*f,0,q.yaw+((p[3]||0)-q.yaw)*f,0,b*(1+z*.6)]});X.cam.L.push(m);tate={X,q,m,p}};
const osuB=document.createElement('button');osuB.type='button';osuB.className='ak_hame';osuB.setAttribute('aria-label','Hello world! の、仕上げの一つをはめる');
const okuB=()=>{const D=window.__D0;if(!D||!tate||hame0)return;const[c,Y,f,e]=D.cam,p=tate.m.f(0),Z=D.Z-p[2],w=Math.max(48,f*tate.X.b/Z*1.7);osuB.style.width=osuB.style.height=w+'px';osuB.style.left=c+f*p[0]/Z-w/2+'px';osuB.style.top=Y+f*(e-p[1])/Z-w/2+'px'};
osuB.onclick=()=>{if(hame0)return;hame0=now();const{q,X,m}=tate,D=window.__D0;q.dan=[{t:0,p:q.dan[0].p,a:'tsumu',yaw:.4}];q.owari=1e9;q.i=0;const t0=D.t;const st=q.step.bind(q);q.step=(t,d)=>st(Math.max(0,t-t0),d);osuB.remove();
 setTimeout(()=>{X.MJ.hop=performance.now();q.yobu=performance.now();},still?0:620);
 setTimeout(()=>{sumi=true;X.MJ.kake=null;const i=X.cam.L.indexOf(m);if(i>=0)X.cam.L.splice(i,1);const j=D.L.indexOf(m);if(j>=0)D.L.splice(j,1);delete q.step;q.dan=q.k0;q.owari=q.dan.at(-1).t+(q.dan.at(-1).ma||6);q.i=0;q.mt=0;if(still)D.nao()},still?30:2300)};
const hajime=()=>{KB=window.__KB;if(!KB||!window.UGOKI||!window.__D0X)return;window.__FIT=X=>{shiage(X);requestAnimationFrame(okuB)};tb.append(osuB);window.__D0.nao();okuB()};
if(window.__KB)hajime();else addEventListener('kobito',()=>setTimeout(hajime),{once:true})})();
