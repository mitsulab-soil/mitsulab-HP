/* © mitsulab. くわしい頁の札：映っているこびっとに触れると、頁の景色が、その子の世界に変わる。札のほかの所は、いつもどおり行き先へ。
   子の居場所は fuda_ko.js の表、世界は sekai.js。トップの fureru.js と、同じ手ざわりにそろえる */
import{fudaKo,fudaIro,hakaru}from'./fuda_ko.js?v=0102c';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,S=window.SEKAI;
/* 札の画にかさねる、その子の色。fureru.js の IRO と同じ */
const IRO={ame:[['color','#7f9f9c78'],['soft-light','#c8dcdc38']],katari:[['multiply','#ffe6c4d0']],fumi:[['color','#d8ccb2'],['normal','#ddd3bba8']],mimi:[['soft-light','#ffd86ac0']],kaze:[['screen','#46708066']],toki:[['soft-light','#ffd28acc']],nae:[['color','#c4a4cec0'],['screen','#b09aaac0']],megane:[['saturation','#ff2a7a40'],['soft-light','#d8a0ff50']],kaeru:[['color','#8f9488d8'],['normal','#9da397a0']],aoi:[['color','#5a78b8c8'],['soft-light','#7fc0a870']],hachi:[['color','#c7a468c0'],['soft-light','#ffd98050']],inu:[['color','#b3a87ec8'],['soft-light','#fff0c050']],yuzu:[['normal','#bc7560c4']],kinoko:[['color','#a86a66a0'],['soft-light','#ffd0c860']],kame:[['color','#1f9a90f0'],['multiply','#86cdc4b0']],koumori:[['color','#a6adb0'],['screen','#6c7276a0']],akari:[['color','#bb9478b0'],['soft-light','#ffb87a60']],shigara:[['soft-light','#d8a860c0']]};
if(S){document.head.insertAdjacentHTML('beforeend','<style>.saku_ga,.asobi .ga_,.km-m figure{isolation:isolate}.asobi .ga_{position:relative;overflow:hidden}.fk_{position:absolute;inset:0;pointer-events:none;transition:opacity .4s}.fh_{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}.km-m figure{-webkit-tap-highlight-color:transparent}</style>');
hakaru(still);
const ataru=(x,y)=>{let b=null,m=1e9;for(const k of fudaKo()){const cy=(k.ue+k.shita)/2,h=(k.shita-k.ue)/2,d=Math.hypot(x-k.x,y-cy);if(Math.abs(x-k.x)<Math.max(k.w+8,22)&&Math.abs(y-cy)<Math.max(h+8,22)&&d<m){m=d;b=k}}return b};
let o=null,sk=null;/* 子は歩いて動くので、さっき触れた所をもう一度でも、もとの景色へ */
document.addEventListener('click',e=>{if(!e.isTrusted&&!e.clientX||e.metaKey||e.ctrlKey||e.button)return;const g=e.target instanceof Element&&e.target.closest('.saku_ga,.asobi .ga_,.km-m figure');if(!g)return;const ko=S.ko,mo=ko&&sk&&sk.g===g&&Math.hypot(e.clientX-sk.x,e.clientY+scrollY-sk.y)<44;let k=ataru(e.clientX,e.clientY);if(mo)k={k:ko,x:e.clientX,ue:e.clientY,shita:e.clientY,ga:g};if(!k||k.ga!==g)return;
 e.preventDefault();e.stopPropagation();o=k;sk={g,x:e.clientX,y:e.clientY+scrollY};S.sawaru(k.k,k.x,k.shita)},true);
addEventListener('sekai',({detail:{ko,x,y}})=>{const q=o||(x!=null?{x,ue:y,shita:y}:null);o=null;fudaIro(ko&&IRO[ko]?ko:null,q,IRO,still)});
document.addEventListener('pointermove',e=>{const g=e.target instanceof Element&&e.target.closest('.km-m figure');if(g)g.style.cursor=ataru(e.clientX,e.clientY)?'pointer':''},{passive:true});
/* 札が見えてきたら、触れられる前に、その子たちの世界を読んでおく */
const mita=new Set,I=new IntersectionObserver(l=>{if(l.some(q=>q.isIntersecting))setTimeout(()=>{for(const k of fudaKo())if(!mita.has(k.k)){mita.add(k.k);S.yomu(k.k)}},250)},{threshold:.15});
const h=()=>document.querySelectorAll('.saku_ga,.asobi .ga_,.km-m figure').forEach(g=>I.observe(g));document.readyState==='complete'?h():addEventListener('load',h)}
