/* © mitsulab. 描く世界の静かな動き。いまの画の上に、はじめの様子（水のない石だたみ／古い白線）の覆いを重ね、見えた時に一度だけ外していく。終われば、いまの画のまま。触れると、もう一度 */
(()=>{const L=[...document.querySelectorAll('#egaku .eg-e')],G=matchMedia('(prefers-reduced-motion:reduce)');if(L.length!==2||!L[0].animate||G.matches||navigator.connection?.saveData)return;
const SP=matchMedia('(max-width:760px)'),NA=[['kawaki'],['mae','furui']],YO=['雨の通り道が見えてくる様子を、もう一度見る','掘る線が引きなおされる様子を、もう一度見る'];
const S=L.map((f,i)=>({f,i,o:[],A:[],mie:0,sumi:false,yo:null}));
/* 覆いを読む。見える前に描き終えておく */
const yomu=s=>s.yo||=(async()=>{const o=NA[s.i].map(n=>{const g=new Image;g.className='oo oo-'+n;g.alt='';g.decoding='async';g.src=`/mitsulab/img/egaku/ooi_${n}${SP.matches?'_sp':''}.webp?v=1`;return g});await Promise.all(o.map(g=>g.decode()));if(s.sumi)for(const g of o)g.style.opacity=0;else if(s.mie>.15)for(const g of o)g.animate({opacity:[0,1]},500);s.f.append(...o);s.o=o;
 if(!s.b){const b=s.b=document.createElement('button');b.type='button';b.className='eg-b';b.setAttribute('aria-label',YO[s.i]);b.onclick=()=>ugoku(s,true)}s.f.append(s.b);hakaru()})().catch(()=>{s.yo=null});
const ugoku=(s,mo)=>{if(!s.o.length||G.matches)return;for(const a of s.A)a.cancel();s.sumi=true;s.ima=true;for(const g of s.o)g.style.opacity=1;
 const m=(g,a,b,o)=>g.animate({maskPosition:[a,b],webkitMaskPosition:[a,b]},{fill:'both',...o}),[p,q]=s.o,h=mo?250:0;
 if(mo)for(const g of s.o)g.animate({opacity:[0,1]},200);
 /* ① 指した足もとから、奥へ  ② 止まって、古い線がうすれ、根をよける線が手前へのびる */
 s.A=s.i?[q.animate({opacity:[1,0]},{fill:'both',delay:900+h,duration:1900,easing:'ease-in-out'}),m(p,'0 100%','0 0%',{delay:2300+h,duration:3300,easing:'cubic-bezier(.35,.1,.45,1)'})]:[m(p,'0 0%','0 100%',{delay:500+h,duration:5000,easing:'cubic-bezier(.35,.3,.65,.95)'})];
 const A=s.A;Promise.all(A.map(a=>a.finished)).then(()=>{for(const g of s.o)g.style.opacity=0;for(const a of A)a.cancel();s.ima=false;hakaru()},()=>{})};
/* 二枚とも見えている時は、①が終わってから② */
const hakaru=()=>{const[a,b]=S;for(const s of S)if(!s.sumi&&s.o.length&&s.mie>=.55&&!document.hidden&&!(s===b&&a.mie>=.3&&(a.ima||!a.sumi&&a.yo)))ugoku(s)};
const io=new IntersectionObserver(E=>{for(const e of E)S[L.indexOf(e.target)].mie=e.intersectionRatio;hakaru()},{threshold:[0,.15,.3,.55,.8]}),ya=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){ya.unobserve(e.target);yomu(S[L.indexOf(e.target)])}},{rootMargin:'1200px 0px'});
for(const f of L){io.observe(f);ya.observe(f)}document.addEventListener('visibilitychange',hakaru);
SP.addEventListener('change',()=>{for(const s of S)if(s.yo){for(const a of s.A)a.cancel();for(const g of s.o)g.remove();s.o=[];s.A=[];s.ima=false;s.yo=null;yomu(s)}})})();
