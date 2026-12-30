/* © mitsulab. 案9「絵巻」。章の札を、右から左へ送る。縦の車輪・縦の指は、そのまま頁を送る */
(()=>{const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,SP=matchMedia('(max-width:760px)'),$$=(s,e=document)=>[...e.querySelectorAll(s)];
/* 札の幅は、縦の送りの棒をのぞいた幅から決める（css の --sb） */
const sb=()=>document.body.style.setProperty('--sb',innerWidth-document.documentElement.clientWidth+'px');sb();addEventListener('resize',sb);
const ya=k=>{const b=document.createElement('button');b.type='button';b.className='oya '+k;b.innerHTML='<i></i>';return b};
for(const mk of $$('.maki9:not(.hako)')){
 const maki=mk.querySelector('.maki'),narabi=mk.querySelector('.fudas,.hondana,.narabi');if(!narabi)continue;
 const L=[...narabi.children],na=mk.dataset.na;
 const ok=document.createElement('div');ok.className='okuri';ok.hidden=true;
 const tsu=ya('tsu'),mae=ya('mae');
 tsu.setAttribute('aria-label',na+'：左へ、つぎへ');mae.setAttribute('aria-label',na+'：右へ、前へ');ok.append(tsu,mae);
 const at=mk.nextElementSibling;at?.classList.contains('ashi')?at.prepend(ok):mk.after(ok);
 let sc,saki=null,ki=0;const eru=()=>maki||narabi,owari=()=>sc.scrollWidth-sc.clientWidth;
 const mado=()=>{ki=0;const m=owari(),x=Math.min(m,Math.max(0,-sc.scrollLeft));sc.style.setProperty('--su',m>0?x/m:0);mae.disabled=x<3;tsu.disabled=x>m-3};
 const yo=()=>parseFloat(getComputedStyle(sc).scrollPaddingRight)||0;
 const okuru=d=>{const m=owari(),x0=saki??-sc.scrollLeft,w=L[0].offsetWidth+(parseFloat(getComputedStyle(narabi).columnGap)||0),x=Math.min(m,Math.max(0,x0+d*w));saki=x;sc.scrollTo({left:-x,behavior:RM?'auto':'smooth'});
  /* 押した時に、すぐ応える */tsu.disabled=x>m-3;mae.disabled=x<3};
 tsu.onclick=()=>okuru(1);mae.onclick=()=>okuru(-1);
 const oku=()=>{sc=eru();for(const e of[maki,narabi])if(e){e.classList.toggle('nagare',e===sc);if(e!==sc){e.removeAttribute('tabindex');e.removeAttribute('role');e.removeAttribute('aria-label')}}
  const u=owari()>8;ok.hidden=!u;mk.classList.toggle('ugoku',u);sc.style.setProperty('--tn',sc.clientWidth/sc.scrollWidth);sc.style.setProperty('--tw',Math.max(8,sc.clientWidth/sc.scrollWidth*100)+'%');
  if(u){sc.tabIndex=0;sc.setAttribute('role','group');sc.setAttribute('aria-label',na+'。左右に送れます')}else sc.removeAttribute('tabindex');saki=null;mado()};
 for(const e of[maki,narabi])e?.addEventListener('scroll',()=>{if(e===sc&&!ki)ki=requestAnimationFrame(mado)},{passive:true});
 for(const e of[maki,narabi])e?.addEventListener('scrollend',()=>{saki=null});for(const t of['pointerdown','wheel'])mk.addEventListener(t,()=>{saki=null},{passive:true});
 mk.addEventListener('keydown',e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(!d||e.defaultPrevented||ok.hidden||e.metaKey||e.altKey||e.ctrlKey)return;e.preventDefault();okuru(d)});
 /* 鍵で隠れた札へ進んだ時は、その札の全部を見せる */
 mk.addEventListener('focusin',e=>{const l=L.find(l=>l.contains(e.target));if(!l||ok.hidden||!e.target.matches(':focus-visible'))return;const r=l.getBoundingClientRect(),s=sc.getBoundingClientRect(),y=yo(),d=r.left<s.left+y?r.left-s.left-y:r.right>s.right-y?r.right-s.right+y:0;if(d)sc.scrollTo({left:sc.scrollLeft+d,behavior:'instant'})});
 oku();let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w||!SP.matches){w=innerWidth;oku()}});document.fonts?.ready.then(oku);addEventListener('load',oku,{once:true});
 /* 近づいたら、横に隠れている札の画も読んでおく */
 new IntersectionObserver((E,o)=>{if(E.some(e=>e.isIntersecting)){o.disconnect();$$('img[loading=lazy]',mk).forEach(i=>i.loading='eager')}},{rootMargin:'900px 0px'}).observe(mk)}
/* 図鑑の札の上でも、指の横送りは札の列に使う。札を縦に積むスマホでは、図鑑を送る（図鑑の中は、表紙の両わきの矢で送る） */
for(const li of $$('.hondana li:has(.kyu)'))li.addEventListener('pointerdown',e=>{if(!SP.matches&&e.pointerType!=='mouse'&&!e.target.closest('.fya'))e.stopPropagation()},{capture:true});
/* 章は、右から左へひらく。一度だけ */
if(!RM){const H=innerHeight,io=new IntersectionObserver(l=>l.forEach(({target:e,isIntersecting:s})=>{if(s){io.unobserve(e);e.classList.add('hiraku');e.addEventListener('animationend',()=>e.classList.remove('hiraku'),{once:true})}}),{threshold:0});
 $$('.maki9').forEach(e=>{if(e.getBoundingClientRect().top>H){io.observe(e)}})}
})();
