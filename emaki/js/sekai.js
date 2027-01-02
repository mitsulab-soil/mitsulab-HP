/* © mitsulab. くわしい頁の、触れたら世界が変わる：[data-sekai="子"] に触れると、頁のうしろの参道が、その子の世界になる。
   もう一度触れるか、何もない所に触れると（鍵なら Esc）、元の景色へ。
   画（/mitsulab/img/sekai/）は、トップの emaki/js/fureru.js とおなじ式で描いた、同じ道の景色 */
(()=>{const U=document.querySelector('.ushiro'),E=[...document.querySelectorAll('[data-sekai]')];if(!U||!E.length&&!document.querySelector('.saku_ga,.asobi .ga_'))return;
const SP=matchMedia('(max-width:760px)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches,src=k=>`/mitsulab/img/${U.dataset.e||'sekai'}/${k}_${SP?'sp':'pc'}.webp?v=2`;
document.head.insertAdjacentHTML('beforeend',`<style>.ushiro .sk_{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(var(--sk,.62)) saturate(1.12)!important;clip-path:circle(var(--r,0px) at var(--x,50%) var(--y,80%));transition:clip-path .9s cubic-bezier(.16,.7,.3,1),opacity .3s}.ushiro .sk_.kieru{opacity:0}
/* 動く参道（#sando）がある頁では、その上に重ねる */
#sando~.ushiro.mae_{z-index:-1}#sando~.ushiro.mae_ picture{visibility:hidden}
body.sekai_ :is(.kd,.towa,.ko){text-shadow:0 0 2px #0a0b09,0 0 7px #0a0b09,0 0 18px #0a0b09cc!important}body.sekai_ :is(.kuwa,.zu_ .sho) :is(.fk,.fk p,.fk li,.fk dd,.fk dt,.fk h2,.fk h3){text-shadow:0 0 2px #0a0b09,0 0 7px #0a0b09,0 0 18px #0a0b09cc!important}
.ushiro[data-e] .sk_.yo_{inset:-28px;max-width:none;max-height:none;width:calc(100% + 56px);height:calc(100% + 56px);clip-path:none;filter:blur(${SP?7:11}px)!important;opacity:0;transition:opacity .7s ease-out}.ushiro[data-e] .sk_.yo_.on_{opacity:1}.ushiro[data-e] .sk_.yo_.kieru{opacity:0;transition:opacity .3s}
/* 札の子から開いた時は、読む段でも、その子の世界のまま */body.fuda_se_ .ushiro.mae_~.boke_{opacity:0!important;transition-duration:.1s!important}
[data-sekai]{cursor:pointer;-webkit-tap-highlight-color:transparent}[data-sekai] .ko_kao{transition:translate .12s}[data-sekai].ima_ .ko_kao{translate:var(--kx,0) -7px}</style>`);
/* 明るい世界は、字が読めるように、すこし落とす（新緑の画は、焼いてあるので落とさない＝midori.css） */
const AK={fumi:.40,yuzu:.46,kaeru:.52,koumori:.56,nae:.54,mimi:.54,aoi:.58,kaze:.54,megane:.54,hata:.54,niwa:.54};
const M=new Map,yomu=k=>{if(!M.has(k)){const i=new Image;i.decoding='async';i.alt='';i.src=src(k);M.set(k,i);i.decode?.().catch(()=>{})}return M.get(k)};
let ko=null,ima=null,yo=null,yt=0;
/* 読む段がひらく頁（.boke_ がある頁）では、世界がひろがりきってから、うしろのピントを外す。字に、鳥居の柱やまぐさが重ならない */
const yoKesu=()=>{clearTimeout(yt);const y=yo;yo=null;if(y){y.classList.add('kieru');setTimeout(()=>y.remove(),340)}};
const yoDasu=(k,ms=1000)=>{if(!document.querySelector('.boke_'))return;yt=setTimeout(()=>{if(ko!==k)return;const y=yo=yomu(k).cloneNode();y.removeAttribute('style');y.className='sk_ yo_';U.append(y);y.getBoundingClientRect();requestAnimationFrame(()=>y.classList.add('on_'))},still?0:ms)};
const keshi=(e,ms)=>{if(!e)return;e.classList.add('kieru');setTimeout(()=>{if(e!==ima)e.remove();if(!ima)U.classList.remove('mae_')},ms)};
let kt=0;
/* 字の影の付けかえは頁じゅうを描き直すので、世界がひろがりはじめたあとに */
const shirushi=(x,y)=>{dispatchEvent(new CustomEvent('sekai',{detail:{ko,x,y}}));clearTimeout(kt);kt=setTimeout(()=>document.body.classList.toggle('sekai_',!!ko),140);E.forEach(e=>{const a=e.dataset.sekai===ko;e.classList.toggle('ima_',a);e.querySelector('button')?.setAttribute('aria-pressed',String(a))})};
const iru=(k,x,y)=>{if(ko===k)return;yoKesu();ko=k;const i=yomu(k);i.remove();i.className='sk_';i.style.setProperty('--sk',AK[k]||.62);i.style.setProperty('--x',x+'px');i.style.setProperty('--y',y+'px');
 U.classList.add('mae_');const w=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight*1.12-y))+40;i.style.setProperty('--r',still?w+'px':Math.min(w*.3,240)+'px');U.append(i);const mae=ima;ima=i;setTimeout(()=>mae&&mae!==ima&&mae.remove(),still?0:950);
 if(!still){i.getBoundingClientRect();requestAnimationFrame(()=>i.style.setProperty('--r',w+'px'))}shirushi(x,y)};
const deru=()=>{if(!ko)return;yoKesu();ko=null;keshi(ima,320);ima=null;shirushi()};
document.addEventListener('click',e=>{const t=e.target;if(!(t instanceof Element))return;const o=t.closest('[data-sekai]');
 if(!o){if(ko&&!t.closest('a,button,summary,input,label,nav,header,details')&&!String(getSelection()))deru();return}
 if(t.closest('a'))return;const s=o.querySelector('summary');if(s&&!s.contains(t))return;
 const r=(o.querySelector('.ko_kao')||o).getBoundingClientRect(),x=r.left+r.width/2,y=r.bottom-r.height*.12,k=o.dataset.sekai;document.body.classList.remove('fuda_se_');
 const d=s?.parentElement,a=d?.open;if(s?a:ko===k)deru();else{iru(k,x,y);if(d)yoDasu(k)}
 /* 段がひらくのは、世界が変わりはじめた、つぎのコマで（いっしょにすると、長い頁では反応がおくれる） */
 if(d){e.preventDefault();requestAnimationFrame(()=>requestAnimationFrame(()=>d.open=!a))}});
addEventListener('keydown',e=>{if(e.key==='Escape')deru()});
/* 札に映る子から呼ぶ口（fuda_sekai.js） */window.SEKAI={yomu,sawaru:(k,x,y)=>{if(ko===k)return deru();document.body.classList.add('fuda_se_');iru(k,x,y);/* 頁の頭では、くっきり見せる。読む段まで送ったら、ピントを外す */const yomi=()=>document.body.classList.contains('yomi_');if(yomi()||!document.querySelector('.boke_i,[data-kukkiri]'))return yoDasu(k);const f=()=>{if(ko!==k)return removeEventListener('scroll',f);if(yomi()){removeEventListener('scroll',f);yoDasu(k,0)}};addEventListener('scroll',f,{passive:true})},get ko(){return ko}};
/* 見えてきた子の世界を、触れられる前に読んでおく */
const I=new IntersectionObserver(L=>L.forEach(q=>{if(q.isIntersecting){I.unobserve(q.target);yomu(q.target.dataset.sekai)}}),{rootMargin:'120px 0px'});const h=()=>E.forEach(e=>I.observe(e));document.readyState==='complete'?h():addEventListener('load',h)})();
