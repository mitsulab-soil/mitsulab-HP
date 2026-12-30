/* © mitsulab. ≡ のメニュー。行き先は /mitsulab/menyu.html の #michi 一か所だけ。読みこんでおき、押したらすぐ見せる */
(()=>{const a=document.querySelector('header a.mt-men'),ob=a?.closest('header'),n=document.getElementById('mt-nav');if(!a||!n)return;
const MOTO='/mitsulab/menyu.html?v=1',H=document.documentElement;
const b=document.createElement('button');b.type='button';b.className='mt-men';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','mt-nav');b.setAttribute('aria-label','メニュー');b.innerHTML='<i><s></s></i>';a.replaceWith(b);
let yomi=null,aku=false,L=[];
/* いまいる頁に印。小さな頁では、その親の章に */
const shirushi=()=>{let p=location.pathname.replace(/index\.html$/,'');L=[...n.querySelectorAll('a')];for(const x of L){const q=new URL(x.href).pathname.replace(/index\.html$/,'');if(q===p)return x.setAttribute('aria-current','page')}
 for(const x of L)if(x.dataset.m&&new RegExp('^/mitsulab/(?:'+x.dataset.m+')').test(p))return x.setAttribute('aria-current','true')};
const yomu=()=>yomi||=fetch(MOTO).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(t=>{const m=new DOMParser().parseFromString(t,'text/html').getElementById('michi');n.innerHTML=m.innerHTML;shirushi();n.classList.add('mn');for(const i of n.querySelectorAll('img')){i.loading='eager';i.decode?.().catch(()=>{})}}).catch(e=>{yomi=null;throw e});
const kae=s=>{aku=s;b.setAttribute('aria-expanded',s);b.setAttribute('aria-label',s?'メニューを閉じる':'メニュー');n.classList.toggle('aku',s);ob.classList.toggle('hiraki_',s);H.classList.toggle('mn_aki',s);if(s){ob.classList.remove('kakure');n.scrollTop=0}};
b.onclick=()=>aku?kae(false):n.classList.contains('mn')?kae(true):yomu().then(()=>kae(true),()=>{location.href=MOTO});
/* 紙の何もない所を押したら、閉じる */
n.addEventListener('click',e=>{const x=e.target.closest('a');if(!x)return kae(false);if(x.pathname===location.pathname&&!x.hash){e.preventDefault();kae(false);scrollTo({top:0,behavior:'instant'})}});
addEventListener('keydown',e=>{if(!aku)return;const i=L.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();kae(false);b.focus()}
 else if(e.key==='Tab'){const w=[b,...L],j=w.indexOf(document.activeElement);e.preventDefault();w[(Math.max(j,0)+(e.shiftKey?-1:1)+w.length)%w.length].focus()}
 else{const d={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length].focus()}}},true);
/* 少し送ったら、≡ だけの札に */
let ok=null;const okuri=()=>{const v=scrollY>90;if(v!==ok)ob.classList.toggle('okuri',ok=v)};addEventListener('scroll',okuri,{passive:true});okuri();
addEventListener('pageshow',e=>{if(e.persisted)kae(false)});
/* 頁の中身が出たあとで読む。先に指や矢印が近づいたら、その時に */
const hima=()=>(window.requestIdleCallback||setTimeout)(()=>yomu().catch(()=>{}),{timeout:1500});
for(const t of['pointerenter','touchstart','focus'])b.addEventListener(t,()=>yomu().catch(()=>{}),{once:true,passive:true});
document.readyState==='complete'?hima():addEventListener('load',hima,{once:true})})();
