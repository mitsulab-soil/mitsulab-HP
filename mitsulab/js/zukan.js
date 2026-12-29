/* © mitsulab. 図鑑の札（案6 と同じ見せ方）。動画は見えている一冊だけ動き、頁を送っている間は休む */
(()=>{const $$=(s,e=document)=>[...e.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;let okuri=0;
const G=$$('.kyu'),yomu=(g,on)=>{const v=g._v;if(!on){if(!v.paused)v.pause();return}
 if(!v.src){v.src=v.dataset.v;v.addEventListener('playing',()=>v.parentNode.classList.add('on'),{once:true})}
 if(v.paused&&!v._p){v._p=1;v.play().catch(()=>{}).finally(()=>{v._p=0;if(!g._m||okuri||g._v!==v)v.pause()})}};
/* 図鑑：一枚の枠の中で、左右に送る。矢・横に指をすべらせる・左右の鍵。端の次は、はじめへ */
for(const k of $$('.kyu')){
 const li=k.closest('li'),a=li.querySelector('a'),yo=li.querySelector('.fyo'),L=[...k.children],n=L.length,w=i=>(i+n)%n;let c=0,t=0;
 const yobu=i=>{const m=L[w(i)].querySelector('img');if(m.dataset.g){m.src=m.dataset.g;m.removeAttribute('data-g')}},oku=(e,o)=>{e.style.setProperty('--o',o);e.classList.add('tonari')};
 const katazuke=()=>{clearTimeout(t);t=0;k.classList.remove('suberu');k.style.setProperty('--dx','0px');L.forEach((e,i)=>{e.classList.toggle('ima',i===c);e.classList.remove('tonari');e.style.setProperty('--o',0)})};
 const okuru=(d,dx=0)=>{if(t)katazuke();const m=L[c],s=L[w(c+d)];if(k._v)k._v.pause();yobu(c+d);yobu(c+2*d);oku(m,0);oku(s,d);k.style.setProperty('--dx',dx+'px');s.offsetWidth;k.classList.add('suberu');k.style.setProperty('--dx','0px');m.style.setProperty('--o',-d);s.style.setProperty('--o',0);
  c=w(c+d);const {na,ne}=s.dataset;yo.textContent=`${na}、${ne}円。九冊のうち${c+1}冊目`;k._v=s.querySelector('video');
  t=setTimeout(()=>{katazuke();if(!RM&&k._m&&!okuri)yomu(k,1)},RM?0:380)};
 k._v=L[0].querySelector('video');
 for(const [q,d] of [['.hd',-1],['.mg',1]]){const b=li.querySelector('.fya'+q);b.classList.add('ugoku_');b.addEventListener('click',()=>okuru(d))}
 li.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();okuru(d)}});
 new IntersectionObserver((E,o)=>{if(E.some(e=>e.isIntersecting)){o.disconnect();yobu(1);yobu(-1)}},{rootMargin:'300px'}).observe(k);
 let x0=null,y0,dx=0,yoko=0;
 a.addEventListener('pointerdown',e=>{yoko=0;dx=0;if(e.pointerType==='mouse')return;x0=e.clientX;y0=e.clientY});
 a.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;if(!yoko){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(e.clientY-y0))return;yoko=1;if(t)katazuke();oku(L[c],0);oku(L[w(c-1)],-1);oku(L[w(c+1)],1);yobu(c-1);yobu(c+1)}k.style.setProperty('--dx',dx+'px')});
 const owari=e=>{if(x0===null)return;x0=null;if(!yoko)return;if(e.type==='pointerup'&&Math.abs(dx)>36)okuru(dx<0?1:-1,dx);else{k.classList.add('suberu');k.style.setProperty('--dx','0px');clearTimeout(t);t=setTimeout(katazuke,RM?0:380)}};
 a.addEventListener('pointerup',owari);a.addEventListener('pointercancel',owari);
 a.addEventListener('click',e=>{if(yoko){e.preventDefault();yoko=0}});
}
if(!RM){const ugoku=()=>G.forEach(g=>yomu(g,g._m&&!okuri&&!document.hidden)),io=new IntersectionObserver(L=>{L.forEach(e=>e.target._m=e.isIntersecting);ugoku()},{threshold:.15});
 G.forEach(g=>io.observe(g));document.addEventListener('visibilitychange',ugoku);
 addEventListener('scroll',()=>{if(!okuri)G.forEach(g=>yomu(g,0));clearTimeout(okuri);okuri=setTimeout(()=>{okuri=0;ugoku()},160)},{passive:true})}})();
