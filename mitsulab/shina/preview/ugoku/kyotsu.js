/* 動くデザイン6案の共通部分：スクロールの位置・止める釦・立体の読み込み */
(()=>{'use strict';
const U=window.U={still:matchMedia('(prefers-reduced-motion: reduce)').matches,tome:false,g:document.body.dataset.g,sp:innerWidth<=760,F:[]};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];U.$=$;U.$$=$$;
U.clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));U.mix=(a,b,t)=>a+(b-a)*t;U.ease=t=>t*t*(3-2*t);
/* 見出しは、読点の後ろで折る（「お／受けします」のように、言葉の途中で折らない） */
$$('h3').forEach(h=>{if(h.children.length||!/、./.test(h.textContent))return;const t=h.textContent.split('、');h.textContent='';t.forEach((x,i)=>{const s=document.createElement('span');s.style.display='inline-block';s.textContent=x+(i<t.length-1?'、':'');h.append(s)})});
U.secs=$$('main>section');
/* いま画面のまんなかにある節と、その中の進み（0〜1） */
U.ima=()=>{const m=innerHeight*(U.sp&&U.ue?.8:.55);let k=0;U.secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<m)k=i});const r=U.secs[k].getBoundingClientRect();return{k,el:U.secs[k],id:U.secs[k].id,t:U.clamp((m-r.top)/r.height)}};
U.zen=()=>U.clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
U.rittai=async()=>{const j=await(await fetch('ugoku/k/'+U.g+'.json')).json(),b=atob(j.v),v=new Uint8Array(b.length);for(let i=0;i<b.length;i++)v[i]=b.charCodeAt(i);return{s:j.s,p:j.p,v,n:v.length/4}};
/* 毎コマ。止めている間は、動いた分だけ描く */
let last=0,yS=-1,dirty=8;U.kaku=()=>{dirty=8};const loop=now=>{requestAnimationFrame(loop);if(document.hidden){last=now;return}const dt=Math.min(.05,(now-last)/1000||.016);last=now;const y=scrollY,d=yS<0?0:y-yS;yS=y;const go=!U.still&&!U.tome;if(d)dirty=8;if(!go&&dirty--<=0)return;for(const f of U.F)f(go?dt:0,d,now/1000,go)};
U.hajime=f=>{U.F.push(f);if(U.F.length===1)requestAnimationFrame(loop)};
addEventListener('resize',()=>{U.sp=innerWidth<=760;dirty=8});
const t=$('.tomeru');if(U.sp)$('.hd').append(t);try{U.tome=localStorage.getItem('ugoku')==='tome'}catch(e){}
const f=()=>{t.textContent=U.tome?'動かす':'動きを止める';t.setAttribute('aria-pressed',U.tome);document.body.classList.toggle('tomari',U.tome);dirty=8;dispatchEvent(new CustomEvent('tome',{detail:U.tome}))};
t.onclick=()=>{U.tome=!U.tome;try{U.tome?localStorage.setItem('ugoku','tome'):localStorage.removeItem('ugoku')}catch(e){}f()};f();
/* 節の現れ方。見えない所にいるものだけ、あとから出す */
if(!U.still&&!U.tome&&'IntersectionObserver'in window){document.documentElement.classList.add('ugoku');const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('mie');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.hd2,.w .tx,.f,.dan li,.msg .tx,.rec .tx,main table,.con .in').forEach(e=>{e.classList.add('de');io.observe(e)});addEventListener('beforeprint',()=>$$('.de').forEach(e=>e.classList.add('mie')))}
const nv=$$('.hd nav a'),no=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting)nv.forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -50% 0px'});U.secs.forEach(s=>no.observe(s));
/* 立体を、絵として1枚に描く（斜め上から） */
U.egaku=(k,px)=>{const[w,h,d]=k.s,V=new Map;for(let i=0;i<k.n;i++)V.set(k.v[i*4]+','+k.v[i*4+1]+','+k.v[i*4+2],k.p[k.v[i*4+3]]);const u=px/((w+d)*.87),c=document.createElement('canvas');c.width=px;c.height=Math.ceil((h+(w+d)*.5)*u*1.0)+2;const x=c.getContext('2d'),sh=(q,m)=>'rgb('+[0,2,4].map(i=>Math.min(255,parseInt(q.substr(i,2),16)*m|0))+')';
 const P=(a,b,e)=>[(a-e+d)*.87*u,c.height-1-(b+(w-a+d-e)*.5)*u];const poly=(l,f)=>{x.fillStyle=x.strokeStyle=f;x.lineWidth=.6;x.beginPath();l.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();x.stroke()};
 for(let b=0;b<h;b++)for(let e=0;e<d;e++)for(let a=0;a<w;a++){const q=V.get(a+','+b+','+e);if(!q)continue;const H=(i,j,l)=>V.has((a+i)+','+(b+j)+','+(e+l));if(!H(0,1,0))poly([P(a,b+1,e),P(a+1,b+1,e),P(a+1,b+1,e+1),P(a,b+1,e+1)],sh(q,1.06));if(!H(0,0,1))poly([P(a,b,e+1),P(a+1,b,e+1),P(a+1,b+1,e+1),P(a,b+1,e+1)],sh(q,.86));if(!H(1,0,0))poly([P(a+1,b,e),P(a+1,b,e+1),P(a+1,b+1,e+1),P(a+1,b+1,e)],sh(q,.7))}return c};
})();
