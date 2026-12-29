/* © mitsulab. 入り口のページ：町を選ぶ・本を選ぶ・見本の窓 */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],yasumu=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 町 */
const T=$$('.erabu button'),E=$$('.machi .e img');
const machi=b=>{window.__kaeru?.('machi',b.dataset.m);T.forEach((q,i)=>{q.setAttribute('aria-selected',q===b);q.tabIndex=q===b?0:-1;E[i].classList.toggle('ima',q===b)});$('.machi .to').textContent=b.dataset.t;const a=$('#aruki');a.href=b.dataset.u;a.textContent=b.textContent+'を歩く';window.__machi&&__machi(b.dataset.m)};
T.forEach((b,i)=>{b.onclick=()=>machi(b);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=T[(i+d+T.length)%T.length];n.focus();machi(n)}}});
/* 近づいたら、四枚とも先に読む（押したとき待たせない） */
const io0=new IntersectionObserver(l=>{if(l.some(e=>e.isIntersecting)){E.forEach(i=>i.loading='eager');io0.disconnect()}},{rootMargin:'900px'});$('.machi')&&io0.observe($('.machi'));
/* 動画：見えているあいだだけ */
const io=new IntersectionObserver(l=>l.forEach(({target:v,isIntersecting:s})=>{v.miru=s;if(s){if(!v.src&&v.dataset.v)v.src=v.dataset.v;if(!yasumu&&v.src)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'80px'});
$$('video').forEach(v=>io.observe(v));
/* 道具：触れたとたんに、おなじ橋の世界が変わる */
const DB=$$('.db button'),dt=$('.dk'),da=$('#dogu-a');DB.forEach((b,i)=>{const f=()=>{if(b.getAttribute('aria-pressed')==='true')return;DB.forEach(q=>q.setAttribute('aria-pressed',q===b));dt.textContent=b.dataset.t+'。';da.href=b.dataset.u;window.__dogu?.(i+1)};b.onclick=f;b.onpointerenter=e=>{if(e.pointerType==='mouse')f()};b.onfocus=()=>{if(b.matches(':focus-visible'))f()}});
/* 本 */
const H=$('.hiraku'),V=H&&$('video',H);
/* 棚に近づいたら、背景の画も先に読む（押したとき待たせない） */
const io1=new IntersectionObserver(l=>{if(l.some(e=>e.isIntersecting)){io1.disconnect();$$('.tana button').forEach(b=>{const h=JSON.parse(b.dataset.h);new Image().src=h.k?`shina/hondana/${h.k}-pc.webp`:h.e})}},{rootMargin:'700px'});H&&io1.observe(H);
$$('.tana button').forEach(b=>b.onclick=()=>{const h=JSON.parse(b.dataset.h);$$('.tana button').forEach(q=>q.setAttribute('aria-pressed',q===b));H.style.setProperty('--c',h.c);H.classList.toggle('kurai',!h.k);$('h3',H).textContent=h.t;const o=$('.oki',H);o.src=$('img',b).src;o.alt=h.t+'の表紙';$('.se',H).textContent=h.d;$('.ne',H).textContent=h.n;const y=$('.yo',H),k=$('.ka',H);y.href=h.u;y.textContent=h.k?'ためしに読む':h.n==='案内'?'胡蝶島を歩く':'読む';k.style.display=h.b?'':'none';if(h.b)k.href=h.b;y.className='yo '+(h.b?'iku':'osu ki');
 let e=$('.e2',H);if(h.k){e?.remove();V.style.display='';V.poster=`shina/hondana/${h.k}-pc.webp`;V.dataset.v=V.src=`shina/hondana/${h.k}-pc.mp4`;if(!yasumu)V.play().catch(()=>{})}else{V.pause();V.style.display='none';if(!e){e=new Image;e.className='e2';e.alt='';H.prepend(e)}e.src=h.e}
 b.scrollIntoView({block:'nearest',inline:'nearest',behavior:yasumu?'auto':'smooth'})});
/* 見本の窓：いま読んでいる行の見本を映す */
const M=$('.mado'),L=$$('.risuto li');if(M){const mi=$('img',M),mv=$('video',M);let ima=null;
 const utsusu=l=>{if(l===ima)return;ima=l;L.forEach(q=>q.classList.toggle('ima',q===l));const e=l.dataset.e;if(!e)return;mi.src=e+'.webp';mv.style.opacity=0;mv.removeAttribute('src');const f=l.dataset.v;if(f&&M.offsetWidth){mv.src=f;mv.onplaying=()=>mv.style.opacity=1;if(!yasumu)mv.play().catch(()=>{})}};
 L.forEach(l=>{const e=l.dataset.e;l.dataset.v=/\/v\//.test(e)?e+'-ja.mp4':/sozai|seasons|^$/.test(e)?'':e+'.mp4';l.addEventListener('pointerenter',()=>{te=performance.now();utsusu(l)});l.addEventListener('focusin',()=>utsusu(l))});let te=-1e9,q=0;
 addEventListener('scroll',()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;const r=M.getBoundingClientRect();if(!M.offsetWidth||r.bottom<0||r.top>innerHeight||performance.now()-te<1200)return;const c=innerHeight*.5;let b=L[0],d=1e9;for(const l of L){const s=l.getBoundingClientRect(),e=Math.abs((s.top+s.bottom)/2-c);if(e<d){d=e;b=l}}utsusu(b)})},{passive:true});utsusu(L[0])}
/* かえりみち：押したときだけ読んで鳴らす */
const K=$('#kaeri');if(K){let a;K.onclick=()=>{a||=Object.assign(new Audio(K.dataset.a),{onplay:()=>K.textContent='止める',onpause:()=>K.textContent='「かえりみち」を聴く'});a.paused?a.play():a.pause()}}
})();
