/* © mitsulab. こびっとにふれる。ふれた所から、その子の世界になる。ことばは、いつも一つだけ */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],K=window.__KO||[],yasumu=matchMedia('(prefers-reduced-motion: reduce)').matches;
const kw=$('.kawari'),tb=$('#tobira'),st=$('#kobitachi'),yo=st&&$('.yoko',st);let ima=-1,tsugi=1,ba=null,kt=0;
const at=()=>yo?Math.round(yo.scrollLeft/Math.max(1,yo.clientWidth)):0,naka=e=>{if(!e)return 0;const r=e.getBoundingClientRect();return Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))/Math.min(innerHeight,r.height)};
/* 元の景色へ。ことばも消える */
const moto=()=>{if(ima<0)return;ima=-1;ba=null;SANDO.modoru();clearTimeout(kt);kw.classList.remove('on','usui');tb?.classList.remove('koe');st?.classList.remove('koe')};
/* その子の世界：説明は話しかけた章の中に置き、5.5 秒で静かに消える。残るのは景色と「元の景色に戻す」 */
const hello=(i,x,y,e)=>{const k=K[i];if(!k)return;if(ima===i)return moto();damaru();ima=i;ba=e;tsugi=i;do tsugi=(tsugi+1)%K.length;while(!K[tsugi].m);SANDO.hello(k.m,x,y);if(kw.parentNode!==e)e.append(kw);$('.kn',kw).textContent=k.na+'の世界';$('.ka',kw).textContent=k.a;$('.kb_',kw).innerHTML=k.b+'<small>受けとり方を、絵にした模式図</small>';kw.classList.remove('on','usui');void kw.offsetWidth;kw.classList.add('on');(e===st?tb:st)?.classList.remove('koe');e.classList.add('koe');clearTimeout(kt);kt=setTimeout(()=>kw.classList.add('usui'),5500)};
window.__HELLO={iu:(...a)=>iu(...a),damaru:()=>damaru(),moji:e=>moji(e),naka:e=>naka(e),KAGE:()=>KAGE(),koto:(i,q)=>hitokoto(i,q),hello:(i,x,y)=>hello(i,x,y,tb),moto,get ima(){return ima}};
/* 独り言：一度に一人、2 秒。つぎまで 9 秒あける。ほかの文字に重なる時は、だまっている */
const damaru=()=>$$('.koe1').forEach(e=>e.classList.remove('on')),mieru=e=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&+s.opacity>.05};
const jama=(r,e,L)=>r.left<8||r.right>innerWidth-8||r.top<(($('.mt-obi')?.getBoundingClientRect().bottom)||0)+4||L.some(q=>r.left<q.right+6&&r.right>q.left-6&&r.top<q.bottom+4&&r.bottom>q.top-2);
const moji=e=>[...$$('h1,h2,h3,p,.hana b',e).filter(x=>!x.classList.contains('koe1')&&!x.closest('.kawari')&&x.offsetWidth>2&&mieru(x)).map(x=>{const r=document.createRange();r.selectNodeContents(x);return r.getBoundingClientRect()})];
const iu=(e,t,x,y,L,ms)=>{if(!e||ima>=0)return false;e.textContent=t;/* 画面の端の子：となりの子にかからないよう、頭の上で二行に折る */const y0=e.style;y0.cssText='';if(innerWidth>760){const d=2*Math.min(x-28,innerWidth-28-x);if(e.offsetWidth>d)y0.cssText=`white-space:normal;width:max-content;max-width:${Math.max(180,d)|0}px;text-align:center`}const w=e.offsetWidth,h=e.offsetHeight,o=e.parentNode.getBoundingClientRect(),X=Math.max(28,Math.min(innerWidth-w-28,x-w/2)),Y=y-h;if(jama({left:X,right:X+w,top:o.top+Y,bottom:o.top+Y+h},e,L))return false;damaru();e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;e.style.setProperty('--l',Math.max(14,Math.min(w-14,x-X)).toFixed(1)+'px');e.classList.add('on');clearTimeout(iu.t);iu.t=setTimeout(()=>e.classList.remove('on'),ms||2000);return true};
/* 冒頭 */
const h0=$('#hw0'),k0=tb&&$('.koe1',tb),DARE=[['mimi','葉っぱをかむ音。ごはん中かな。'],['kaze','あの枝だけ、ゆれた。'],['nae','きのうより、ひとつ葉が多い！'],['toki','急いでも、一分は一分です。'],['kaeru','いまの、虫？'],['aoi','数えおわった。でも、まだ見ていたい。'],['yuzu','見てないよ。耳だけ、そっち。']];let dn=0,w=0;
/* 景色のない子：その子が手をふって、一言 */
const hitokoto=(i,q)=>{if(ima>=0)moto();q.yobu=performance.now();const p=window.__atama(q),J=(window.__ji?.()||[]).map(q=>({left:q.left,right:q.right,top:q.top-scrollY,bottom:q.bottom-scrollY})),T=K[i].koto;for(const L of[[...moji(tb),...J],J,[]])for(let n=0;n<T.length;n++)if(iu(k0,T[(w+n)%T.length],p[0],p[1]-6,L)){w+=n+1;return}};
if(h0)h0.onclick=e=>{const r=e.detail?window.__dare?.(e.clientX,e.clientY+scrollY):null,j=r?K.findIndex(k=>k.id===r.k):-1;if(j>=0&&!K[j].m)return hitokoto(j,r);window.__minna?.();const p=r?[e.clientX,e.clientY]:window.__koe||[innerWidth/2,innerHeight*.7],i=r?K.findIndex(k=>k.id===r.k):-1;ima>=0&&(i<0||i===ima)?moto():hello(i<0?tsugi:i,p[0],p[1],tb)};
const b1=$('#kobitachi .hana');
if(b1)b1.onclick=()=>window.__kohito();
/* ひとりずつ */
if(st){const oku=i=>{const M=yo.children.length,n=(i+M)%M;yo.scrollTo({left:n*yo.clientWidth,behavior:yasumu||n!==i?'auto':'smooth'})};let mae=0;
 const B=$$('article .fureru',st),kaku=i=>B.forEach((b,j)=>b.tabIndex=i===j?0:-1);$('.mae',st).onclick=()=>oku(at()-1);$('.ato',st).onclick=()=>oku(at()+1);
 yo.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();oku(at()+d)}});
 yo.addEventListener('scroll',()=>{damaru();const i=at();if(i!==mae){mae=i;kaku(i);if(ba===st)moto()}},{passive:true});mae=at();kaku(mae);
 window.__kohito=()=>{const i=at(),q=window.KOBI?.at(i);window.KOBI?.koe(i);if(window.HANASU)return HANASU.fureta(i);if(!q?.X)return;const T=K[i].koto;iu($('.koe1',st),T[w++%T.length],q.X,q.Yf-q.hp*(q.y>0?1.3:1)-10,[...moji(st),...moji($('.towa'))])};B.forEach(b=>b.onclick=window.__kohito)}
/* 冒頭の独り言は、鳥居と灯籠にかからない所だけ（画の中の割合 左・右・上・下）。スマホの冒頭では出さない */
const KAGE=()=>{const W=innerWidth,H=innerHeight,k=Math.max(W/1.6,H);return[[.41,.57,.38,.58],[.02,.14,.24,.62],[.75,.86,.23,.66],[.35,.38,.42,.52],[.59,.64,.41,.53]].map(([a,b,c,d])=>({left:W/2+(a-.5)*k*1.6,right:W/2+(b-.5)*k*1.6,top:(H-k)/2+c*k-scrollY,bottom:(H-k)/2+d*k-scrollY}))};
let saigo=performance.now()-6500;setInterval(()=>{if(window.HANASU||document.hidden||ima>=0||performance.now()-saigo<11000)return;
 if(naka(tb)>.75){if(matchMedia('(max-width:760px)').matches)return;const L=[...moji(tb),...KAGE(),...(window.__ji?.()||[]).map(q=>({left:q.left,right:q.right,top:q.top-scrollY,bottom:q.bottom-scrollY}))];for(let n=0;n<DARE.length;n++){const[d,t]=DARE[(dn+n)%DARE.length],p=window.__atama?.(d);if(p&&iu(k0,t,p[0],p[1]-6,L)){dn=(dn+n+1)%DARE.length;saigo=performance.now();return}}saigo=performance.now()-8000}
 else if(naka(st)>.75){const i=at(),q=window.KOBI?.at(i);if(!q?.X||Math.abs(yo.scrollLeft-i*yo.clientWidth)>2)return;const T=K[i].koto;for(let n=0;n<T.length;n++)if(iu($('.koe1',st),T[(w+n)%T.length],q.X,q.Yf-q.hp*(q.y>0?1.3:1)-10,[...moji(st),...moji($('.towa'))])){w+=n+1;saigo=performance.now();return}saigo=performance.now()-8000}},500);
if(kw){$('.moto',kw).onclick=moto;$('.tsugi_',kw).onclick=()=>hello(tsugi,innerWidth/2,innerHeight*.85,ba||tb)}
/* 「hello」と打っても、届く */
let ut='';addEventListener('keydown',e=>{if(e.key==='Escape')return moto();if(!tb||e.key.length!==1||e.metaKey||e.ctrlKey||e.target.closest('input,textarea'))return;ut=(ut+e.key.toLowerCase()).slice(-5);if(ut==='hello'){ut='';if(naka(st)>.6)window.__kohito();else if(naka(tb)>.6){window.__sasou?.()}}});
/* 帯：下へ読むときは隠れ、戻ると出る。章を離れたら、景色もことばも元に戻る */
const ob=$('.mt-obi');let sy=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(ba&&naka(ba)<.6)moto();if(Math.abs(y-sy)<6)return;if(y>40)damaru();ob.classList.toggle('kakure',y>sy&&y>140&&!$('#mt-nav').classList.contains('aku'));ob.classList.toggle('ue',y<40);sy=y},{passive:true});ob.classList.toggle('ue',sy<40);
/* 札の動画：見えている間だけ。音なし */
/* 冒頭が動き出したあと、手の空いた時に、札の最初の画を軽い順に読んでおく（章へ飛んだ時に空に見えないように） */
if(!navigator.connection?.saveData){const L=$$('.ga[data-kb]').sort((a,b)=>a.dataset.kb-b.dataset.kb).map(e=>$('img',e)),hima=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:900}):setTimeout(f,60);
 const yomu=()=>{const i=L.shift();if(!i)return;if(i.complete&&i.naturalWidth)return yomu();const n=()=>hima(yomu);i.addEventListener('load',n,{once:true});i.addEventListener('error',n,{once:true});i.loading='eager'};
 const hajime=()=>setTimeout(()=>{for(let k=0;k<3;k++)hima(yomu)},1200);document.readyState==='complete'?hajime():addEventListener('load',hajime,{once:true})}
/* 1秒24こまの動画が二本以上回ると、Chromium は画面全体を1秒30こまへ落とし、止めても戻さない。1秒60こまの小さな動画（目に見えない2px）を先に回しておくと、落ちない */
if(!yasumu){const mi=new Set,hy=document.createElement('video');hy.muted=hy.loop=hy.playsInline=true;hy.preload='none';hy.ariaHidden='true';hy.tabIndex=-1;hy.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
const io=new IntersectionObserver(l=>l.forEach(({target:v,isIntersecting:s})=>{s?mi.add(v):mi.delete(v);if(!mi.size)hy.pause();else if(navigator.userAgentData&&hy.paused){if(!hy.src){hy.src='/mitsulab/img/fuda_v/hayasa.mp4?v=1';document.body.append(hy)}hy.play().catch(()=>{})}if(s){if(!v.src){v.src=matchMedia('(max-width:760px)').matches&&v.dataset.vs||v.dataset.v;v.onplaying=()=>v.classList.add('on')}v.play().catch(()=>{})}else if(v.src)v.pause()}),{threshold:.35});$$('video[data-v]:not(.kyu video)').forEach(v=>io.observe(v))}
/* ふちのこびっと：近づいたら読み、見えている間だけ動く */
{const io=new IntersectionObserver(l=>l.forEach(({target:e,isIntersecting:s})=>{if(s&&e.dataset.b){e.style.setProperty('--b',`url(${new URL(e.dataset.b,document.baseURI)})`);delete e.dataset.b}e.classList.toggle('iru',s)}),{rootMargin:'240px'});$$('.ko_').forEach(e=>io.observe(e))}
let au,ab;for(const b of $$('[data-a]'))b.onclick=()=>{au||=new Audio();const o=ab===b&&!au.paused;$$('[data-a]').forEach(x=>x.classList.remove('naru'));if(o)return au.pause();if(ab!==b){ab=b;au.src=b.dataset.a}au.onended=()=>b.classList.remove('naru');b.classList.add('naru');au.play().catch(()=>b.classList.remove('naru'))};
})();
