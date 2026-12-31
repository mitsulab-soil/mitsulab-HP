/* © mitsulab. ≡ のメニュー。行き先は /mitsulab/menyu.html の #michi 一か所だけ。読みこんでおき、押したらすぐ見せる */
(()=>{const a=document.querySelector('header a.mt-men'),ob=a?.closest('header'),n=document.getElementById('mt-nav');if(!a||!n)return;
const MOTO='/mitsulab/menyu.html?v=3',H=document.documentElement;
const b=document.createElement('button');b.type='button';b.className='mt-men';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','mt-nav');b.setAttribute('aria-label','メニュー');b.innerHTML='<i><s></s></i>';a.replaceWith(b);
let yomi=null,aku=false,L=[];
/* いまいる頁に印。小さな頁では、その親の章に */
const shirushi=()=>{let p=location.pathname.replace(/index\.html$/,'');L=[...n.querySelectorAll('a')];for(const x of L){const q=new URL(x.href).pathname.replace(/index\.html$/,'');if(q===p)return x.setAttribute('aria-current','page')}
 for(const x of L)if(x.dataset.m&&new RegExp('^/mitsulab/(?:'+x.dataset.m+')').test(p))return x.setAttribute('aria-current','true')};
const yomu=()=>yomi||=fetch(MOTO).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(t=>{const m=new DOMParser().parseFromString(t,'text/html').getElementById('michi');n.inert=true;n.innerHTML=m.innerHTML;shirushi();for(const i of n.querySelectorAll('img')){i.loading='eager';i.decoding='sync'}n.classList.add('mn')}).catch(e=>{yomi=null;throw e});
const kae=s=>{aku=s;b.setAttribute('aria-expanded',s);b.setAttribute('aria-label',s?'メニューを閉じる':'メニュー');n.inert=!s;n.classList.toggle('aku',s);ob.classList.toggle('hiraki_',s);if(s){ob.classList.remove('kakure');n.scrollTop=0}};
b.onclick=()=>aku?kae(false):n.classList.contains('mn')?kae(true):yomu().then(()=>kae(true),()=>{location.href=MOTO});
/* ひらいている間は、うしろの頁を送らない（頁の組みなおしが起きないように、ここで止める） */
for(const t of['wheel','touchmove'])n.addEventListener(t,e=>{if(aku&&n.scrollHeight<=n.clientHeight+1)e.preventDefault()},{passive:false});
/* 紙の何もない所を押したら、閉じる */
n.addEventListener('click',e=>{const x=e.target.closest('a');if(!x)return kae(false);if(x.pathname===location.pathname&&!x.hash){e.preventDefault();kae(false);scrollTo({top:0,behavior:'instant'})}});
addEventListener('keydown',e=>{if(!aku)return;const i=L.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();kae(false);b.focus()}
 else if(e.key==='Tab'){const w=[b,...L],j=w.indexOf(document.activeElement);e.preventDefault();w[(Math.max(j,0)+(e.shiftKey?-1:1)+w.length)%w.length].focus()}
 else if([' ','PageDown','PageUp','Home','End'].includes(e.key)){if(e.key!==' '||document.activeElement!==b)e.preventDefault()}
 else{const d={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length].focus()}}},true);
/* 少し送ったら、≡ だけの札に */
/* スマホは余白がせまいので、読み進む（下へ送る）あいだは ≡ をしまい、少しもどすと出す。字とリンクに重ねない */
let ok=null,y0=scrollY,sa=null;const okuri=()=>{const y=Math.max(0,scrollY),v=y>90;if(v!==ok)ob.classList.toggle('okuri',ok=v);if(Math.abs(y-y0)>7||!v){const d=v&&y>y0;y0=y;if(d!==sa)ob.classList.toggle('sagari',sa=d)}};addEventListener('scroll',okuri,{passive:true});okuri();
addEventListener('pageshow',e=>{if(e.persisted)kae(false)});
/* 頁の字が出たらすぐ読み、紙を先に描いておく（透明のまま一枚の層に）。押した時は、見せるだけ */
const hima=()=>requestAnimationFrame(()=>setTimeout(()=>yomu().catch(()=>{}),60));
for(const t of['pointerenter','touchstart','focus'])b.addEventListener(t,()=>yomu().catch(()=>{}),{once:true,passive:true});
hima();
setTimeout(()=>import('/emaki/js/jikan.js?v=1').catch(()=>{}),300)})();
/* 頁の下の一覧：「作品」のとなりに、アニメ。どの頁も、ここ一か所で足す */
(()=>{const s=document.querySelector('footer div>a[href="/mitsulab/sakuhin.html"]');if(!s||s.parentNode.querySelector('a[href="/mitsulab/anime/"]'))return;const a=document.createElement('a');a.href='/mitsulab/anime/';a.textContent='アニメ';s.after(a)})();
/* #つきで開いた時：書体が届くたびに行の高さが変わり、着く所がずれる（Safari は途中で止まることもある）。届き終わるまで、その見出しに合わせ直す。人が動かしたら、やめる。sando.js のある頁は、そちらがする */
(()=>{if(document.querySelector('script[src*="sando.js"]'))return;let to=0;
const tsuku=()=>{const e=document.getElementById(decodeURIComponent(location.hash.slice(1)));clearTimeout(to);if(!e)return;let yame=false;const F=document.fonts,T=['wheel','touchstart','pointerdown','keydown'];
const f=()=>{if(!yame)e.scrollIntoView({block:'start',behavior:'instant'})},q=()=>{yame=true;F.removeEventListener('loadingdone',f);removeEventListener('load',f);T.forEach(t=>removeEventListener(t,q,true))};
T.forEach(t=>addEventListener(t,q,{capture:true,passive:true}));F.addEventListener('loadingdone',f);addEventListener('load',f);F.ready.then(f);f();requestAnimationFrame(()=>requestAnimationFrame(f));to=setTimeout(()=>{f();q()},4000)};
tsuku();addEventListener('hashchange',tsuku)})();
