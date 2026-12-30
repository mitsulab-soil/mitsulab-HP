/* © mitsulab. 描く世界の静かな動き。並木の画に、はじめの様子（古い白線）の覆いを重ね、見えた時に一度だけ外していく。終われば、いまの画のまま。触れると、もう一度。ほかの五枚は、動かさない */
(()=>{const f=document.querySelector('#egaku .e-namiki'),G=matchMedia('(prefers-reduced-motion:reduce)');if(!f||!f.animate||G.matches||navigator.connection?.saveData)return;
const SP=matchMedia('(max-width:760px)'),NA=['mae','furui'],s={o:[],A:[],mie:0,sumi:false,yo:null};
const yomu=()=>s.yo||=(async()=>{const o=NA.map(n=>{const g=new Image;g.className='oo oo-'+n;g.alt='';g.decoding='async';g.src=`/mitsulab/img/egaku/ooi_${n}${SP.matches?'_sp':''}.webp?v=2`;return g});await Promise.all(o.map(g=>g.decode()));if(s.sumi)for(const g of o)g.style.opacity=0;else if(s.mie>.15)for(const g of o)g.animate({opacity:[0,1]},500);f.append(...o);s.o=o;
 if(!s.b){const b=s.b=document.createElement('button');b.type='button';b.className='eg-b';b.setAttribute('aria-label','掘る線が引きなおされる様子を、もう一度見る');b.onclick=()=>ugoku(true)}f.append(s.b);hakaru()})().catch(()=>{s.yo=null});
const ugoku=mo=>{if(!s.o.length||G.matches)return;for(const a of s.A)a.cancel();s.sumi=true;for(const g of s.o)g.style.opacity=1;const[p,q]=s.o,h=mo?250:0;if(mo)for(const g of s.o)g.animate({opacity:[0,1]},200);
 const A=s.A=[q.animate({opacity:[1,0]},{fill:'both',delay:900+h,duration:1900,easing:'ease-in-out'}),p.animate({maskPosition:['0 100%','0 0%'],webkitMaskPosition:['0 100%','0 0%']},{fill:'both',delay:2300+h,duration:3300,easing:'cubic-bezier(.35,.1,.45,1)'})];
 Promise.all(A.map(a=>a.finished)).then(()=>{for(const g of s.o)g.style.opacity=0;for(const a of A)a.cancel()},()=>{})};
const hakaru=()=>{if(!s.sumi&&s.o.length&&s.mie>=.55&&!document.hidden)ugoku()};
new IntersectionObserver(E=>{s.mie=E[E.length-1].intersectionRatio;hakaru()},{threshold:[0,.15,.3,.55,.8]}).observe(f);
const ya=new IntersectionObserver(E=>{if(E.some(e=>e.isIntersecting)){ya.disconnect();yomu()}},{rootMargin:'1200px 0px'});ya.observe(f);document.addEventListener('visibilitychange',hakaru);
SP.addEventListener('change',()=>{if(s.yo){for(const a of s.A)a.cancel();for(const g of s.o)g.remove();s.o=[];s.A=[];s.yo=null;yomu()}})})();
