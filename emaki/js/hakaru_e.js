/* © mitsulab. 研究の頁の頭の画：同じ道を、受けとり手をかえて測る。線が横切ると、そのうしろが、その子の世界になる。
   指やマウスを置くと、線がついてくる。触れるたびに、つぎの子。画は、トップの fureru.js と同じ式で描いた、参道の一枚め */
(()=>{const F=document.querySelector('.hakaru_');if(!F)return;
const SP=matchMedia('(max-width:760px)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 測る目。頁が data-me で替えられる（機械と、五つの目＝五つの工学） */const MOTO=F.dataset.moto||'人',KO=F.dataset.me?F.dataset.me.split(',').map(q=>q.split(':')):[['hachi','ミツバチ'],['koumori','コウモリ'],['fumi','古い本'],['ame','雨'],['nae','草の芽']];
document.head.insertAdjacentHTML('beforeend',`<style>.hakaru_{position:relative;overflow:hidden;cursor:ew-resize;touch-action:pan-y;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.hakaru_ .hk_{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none;clip-path:inset(0 100% 0 0);pointer-events:none}
.hakaru_::before,.hakaru_::after{content:"";position:absolute;z-index:2;pointer-events:none;opacity:.7;left:0;top:0}
.hakaru_::before{right:0;height:8px;background:repeating-linear-gradient(90deg,#fff8e8 0 1px,#0000 1px 16.667%) 0 0/100% 8px no-repeat,repeating-linear-gradient(90deg,#fff8e8 0 1px,#0000 1px 3.3333%) 0 0/100% 4px no-repeat}
.hakaru_::after{bottom:48%;width:4px;background:repeating-linear-gradient(#fff8e8 0 1px,#0000 1px 10%)}
.hk_s{position:absolute;z-index:3;top:0;bottom:0;left:0;width:1px;background:#fff8e8;box-shadow:0 0 5px #14100a88;pointer-events:none;will-change:transform}
.hk_s::before{content:"";position:absolute;left:-4.5px;top:0;border:5px solid #0000;border-top:9px solid #fff8e8;border-bottom:0}
.hk_s b{position:absolute;bottom:12px;white-space:nowrap;font:500 ${SP?13:16}px/1.5 "Zen Old Mincho",serif;letter-spacing:.08em;color:#fff8e8;text-shadow:0 0 2px #0a0b09,0 0 6px #0a0b09,0 0 14px #0a0b09cc}.hk_s b:first-child{right:12px}.hk_s b:last-child{left:13px}</style>`);
const M=KO.map(([k])=>{const i=new Image;i.decoding='async';i.alt='';i.className='hk_';return i}),yomu=n=>{const i=M[n];if(!i.src){i.src=`/mitsulab/img/hakaru/${KO[n][0]}_${SP?'sp':'pc'}.webp`;i.decode?.().then(()=>i.ok_=1,()=>{})}return i};
const s=document.createElement('i');s.className='hk_s';s.setAttribute('aria-hidden','true');s.innerHTML='<b></b><b></b>';const[hi,mi]=s.children;
/* gyaku＝0：線の左がその子／1：線の左が人（もどる時） */
let n=0,x=0,gyaku=0,W=0,mie=0,te=0,matsu=0,mae=0,ht=0,el=null;
const kaku=()=>{const p=(x*100).toFixed(2);el.style.clipPath=gyaku?`inset(0 0 0 ${p}%)`:`inset(0 ${(100-x*100).toFixed(2)}% 0 0)`;s.style.transform=`translateX(${(x*W).toFixed(1)}px)`;
 const a=x*W;hi.style.opacity=Math.min(1,Math.max(0,(a-hi.offsetWidth-14)/22));mi.style.opacity=Math.min(1,Math.max(0,(W-a-mi.offsetWidth-16)/22))};
const na=()=>{const k=KO[n][1];hi.textContent=gyaku?MOTO:k;mi.textContent=gyaku?k:MOTO};
const kaeru=m=>{n=m;const i=yomu(n);if(el!==i){el?.remove();el=i;F.insertBefore(i,s)}yomu((n+1)%KO.length);na()};
const wa=t=>{ht=0;if(!mie||document.hidden)return;const d=Math.min(50,t-(mae||t));mae=t;
 if(!te&&t>matsu&&M[n].ok_){x+=d/5200*(.55+1.1*Math.sin(Math.PI*Math.min(1,Math.max(0,x))));if(x>=1){if(gyaku){gyaku=0;x=0;kaeru((n+1)%KO.length);matsu=t+1100}else{gyaku=1;x=0;na();matsu=t+1500}}kaku()}
 ht=requestAnimationFrame(wa)},ugoku=()=>{if(!ht&&!still){mae=0;ht=requestAnimationFrame(wa)}};
const oku=e=>{const r=F.getBoundingClientRect();W=r.width;x=Math.min(1,Math.max(0,(e.clientX-r.left)/W));if(gyaku){gyaku=0;na()}kaku()};
const hajime=()=>{F.append(s);kaeru(0);W=F.clientWidth;if(still)x=.5;kaku();matsu=performance.now()+900;
 F.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons){te=1;oku(e)}},{passive:true});F.addEventListener('pointerdown',e=>{te=1;oku(e)},{passive:true});
 const hanasu=()=>{te=0;matsu=performance.now()+1800};F.addEventListener('pointerleave',hanasu);F.addEventListener('pointercancel',hanasu);F.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')hanasu()});
 /* 触れるたびに、つぎの子 */let m0=null;F.addEventListener('pointerdown',e=>m0=[e.clientX,e.clientY],{passive:true});F.addEventListener('click',e=>{if(m0&&Math.hypot(e.clientX-m0[0],e.clientY-m0[1])>8)return;const q=(n+1)%KO.length;if(M[q].ok_){kaeru(q);kaku()}});
 addEventListener('resize',()=>{W=F.clientWidth;kaku()});document.addEventListener('visibilitychange',ugoku);
 new IntersectionObserver(([e])=>{mie=e.isIntersecting;if(mie)ugoku()}).observe(F)};
document.readyState==='complete'?hajime():addEventListener('load',hajime)})();
