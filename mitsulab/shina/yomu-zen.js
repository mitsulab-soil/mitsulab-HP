/* 全ページ版：めくる・一覧・拡大に、日付や歳のページへ飛ぶ所を足した（2026-12-31。もとは yomu.js） */
(()=>{'use strict';const y=document.querySelector('.yomu');if(!y)return;
const f=y.querySelector('.yomu-f'),sh=document.querySelector('.yomu-shita'),pg=[...f.querySelectorAll('figure,.tsuzuki')],still=matchMedia('(prefers-reduced-motion: reduce)').matches,sp=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
const el=(t,c,x,l)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(l)e.setAttribute('aria-label',l);if(t==='button')e.type='button';return e};
const mae=el('button','yomu-b mae','←','前のページ'),tsu=el('button','yomu-b tsugi','→','次のページ'),li=el('div','yomu-ichiran'),out=el('output'),dai=el('button','yomu-dai','大きくして読む');y.append(mae,tsu);li.setAttribute('role','group');li.setAttribute('aria-label','ページの一覧');sh.append(li,out,dai);
const D=()=>sp.matches?pg.map(p=>[p]):[...f.children].map(m=>[...m.querySelectorAll('figure,.tsuzuki')]);let at=0,un=D(),awase=()=>{};
const x=u=>{const a=u[0].getBoundingClientRect(),b=u[u.length-1].getBoundingClientRect();return(a.left+b.right)/2-f.getBoundingClientRect().left-f.clientWidth/2};
/* 遠くへ移るときは、間のページを流さず、すぐひらく。大きな画が届くまでは、一覧の小さな画を下に敷く */
const go=(i,q)=>{i=Math.max(0,Math.min(un.length-1,i));const tooi=q||Math.abs(i-at)>3;if(tooi)un[i].forEach(p=>{const m=p.querySelector('img'),t=th[pg.indexOf(p)]?.querySelector('img');if(m&&t&&!m.complete)m.style.background=`url("${t.src}") 0/100% 100%`});f.scrollTo({left:f.scrollLeft+x(un[i]),behavior:still||tooi?'auto':'smooth'})};
const nn=u=>u.map(p=>p.dataset.n).filter(Boolean),yo=n=>isNaN(n)?n:n+'ページ目';
const th=pg.map((p,i)=>{const b=el('button','','',p.dataset.n?yo(p.dataset.n):'おわりの案内');if(p.dataset.n){const m=new Image(41,58);m.src=p.querySelector('img').getAttribute('src').replace(/(\d+\.webp)$/,'s$1');m.alt='';m.loading='lazy';b.append(m)}else b.hidden=true;b.onclick=()=>go(un.findIndex(u=>u.includes(p)));li.append(b);return b});
function show(){let b=0,bd=1e9;un.forEach((u,i)=>{const d=Math.abs(x(u));if(d<bd){bd=d;b=i}});at=b;const u=un[at],n=nn(u);out.textContent=n.length?[...new Set(n.map(yo))].join('・'):'おしまい';mae.disabled=at===0;tsu.disabled=at===un.length-1;dai.disabled=!n.length;dai.style.opacity=n.length?'':.35;awase(u,n);
 okuri(u);th.forEach((t,i)=>{const o=u.includes(pg[i]);t.setAttribute('aria-current',o);if(o&&t.hidden)li.scrollLeft=li.scrollWidth;else if(o){const l=t.offsetLeft-li.offsetLeft;if(l<li.scrollLeft||l>li.scrollLeft+li.clientWidth-60)li.scrollLeft=l-li.clientWidth/2}})}
/* 鍵盤で：一覧は Tab ひとつ分にまとめ、中は ← → で動く。まだ出ていない「おわりの案内」の中へは、Tab で飛びこまない */
function okuri(u){const e=document.activeElement,i=th.findIndex((t,i)=>!t.hidden&&u.includes(pg[i])),n=i<0?th.findLastIndex?.(t=>!t.hidden)??0:i;if(!li.contains(e))th.forEach((t,i)=>{t.tabIndex=i===n?0:-1});pg.forEach(p=>{if(p.matches('.tsuzuki')){const o=!u.includes(p);if(o&&p.contains(e))f.focus({preventScroll:true});p.inert=o}})}
li.addEventListener('keydown',e=>{const i=th.indexOf(document.activeElement),L=th.filter(t=>!t.hidden).length-1,n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:L}[e.key];if(i<0||n===undefined)return;e.preventDefault();const b=th[Math.max(0,Math.min(L,n))];th.forEach(t=>{t.tabIndex=t===b?0:-1});b.focus()});
let r=0;f.addEventListener('scroll',()=>{if(!r)r=requestAnimationFrame(()=>{r=0;show()})},{passive:true});mae.onclick=()=>go(at-1);tsu.onclick=()=>go(at+1);
f.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(at+(e.key==='ArrowRight'?1:-1))}});
const re=()=>{const p=un[at][0];un=D();at=Math.max(0,un.findIndex(u=>u.includes(p)));go(at,1);show()};addEventListener('resize',re);
f.addEventListener('click',e=>{if(e.target.closest('.modoru')){go(0);f.focus({preventScroll:true})}});
/* 拡大 */
const z=el('dialog','yomu-z','','拡大して読む'),ma=el('div','ma'),na=el('div'),ob=el('div','obi'),b1=el('button','','←','前のページ'),b2=el('button','','−','小さく'),b3=el('button','','＋','大きく'),b4=el('button','','→','次のページ'),b5=el('button','','とじる');ma.append(na);ma.tabIndex=0;ob.append(b1,b2,b3,b4,b5);z.append(ma,ob);document.body.append(z);let k=1,zi=0;
const zoom=()=>{const n=na.children.length||1,base=sp.matches?innerWidth*1.6:n*Math.min(innerWidth*.47,1100);const c=ma.scrollWidth?(ma.scrollLeft+ma.clientWidth/2)/ma.scrollWidth:.5;z.style.setProperty('--n',n);z.style.setProperty('--zw',base*k+'px');ma.scrollLeft=c*ma.scrollWidth-ma.clientWidth/2;b2.disabled=k<=.63;b3.disabled=k>=2.4};
const zs=(i)=>{const L=un.length-1;zi=Math.max(0,Math.min(L-(nn(un[L]).length?0:1),i));na.replaceChildren(...un[zi].filter(p=>p.dataset.n).map(p=>{const s=p.querySelector('img'),m=new Image(1100,1550);m.src=s.src;m.alt=s.alt;return m}));b1.disabled=zi===0;b4.disabled=zi>=L||!nn(un[zi+1]||[]).length;ma.scrollTop=0;ma.scrollLeft=0;zoom()};
const open=i=>{z.showModal();k=1;zs(i);ma.focus()};dai.onclick=()=>open(at);f.querySelectorAll('figure img').forEach(m=>m.onclick=()=>open(un.findIndex(u=>u.includes(m.parentNode))));
b1.onclick=()=>zs(zi-1);b4.onclick=()=>zs(zi+1);b2.onclick=()=>{k/=1.26;zoom()};b3.onclick=()=>{k*=1.26;zoom()};b5.onclick=()=>z.close();z.addEventListener('close',()=>{go(zi,1);dai.focus({preventScroll:true})});z.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&!b4.disabled){e.preventDefault();zs(zi+1)}if(e.key==='ArrowLeft'&&!b1.disabled){e.preventDefault();zs(zi-1)}});
/* 飛ぶ：data-d（日付 0101〜1231、または歳 0〜100）を持つページへ。番地の #d=… でも開ける */
const T=document.querySelector('.tobu_'),he=(d,q)=>{const i=un.findIndex(u=>u.some(p=>p.dataset.d===d));if(i<0)return false;go(i,1);show();if(q)y.scrollIntoView({block:'center',behavior:'auto'});return true};
if(T){const S=[...T.querySelectorAll('select')],yomi=()=>S.map(s=>s.value).join(''),hi=()=>{if(S[1])[...S[1].options].forEach(o=>o.hidden=o.disabled=+o.value>[31,29,31,30,31,30,31,31,30,31,30,31][S[0].value-1]);if(S[1]&&S[1].selectedOptions[0].disabled)S[1].value='01'};
/* 選ぶ所の数を、いま開いているページに合わせる。合っていないと、同じ数を選んでも開かない（歳の版は、歳でないページでは「–」） */
if(!S[1])S[0].prepend(Object.assign(el('option','','–'),{value:'',hidden:true,disabled:true}));
awase=(u,n)=>{const d=u.map(p=>p.dataset.d).find(Boolean);if(S[1]){if(d&&d!==yomi()){S[0].value=d.slice(0,2);S[1].value=d.slice(2);hi()}}else{const v=d??(/^(\d+)歳$/.exec(n[0]||'')||[])[1]??'';if(S[0].value!==v)S[0].value=v}};
S.forEach(s=>s.onchange=()=>{hi();he(yomi())});T.querySelectorAll('button').forEach(b=>b.onclick=()=>{const n=new Date,d=[n.getMonth()+1,n.getDate()].map(v=>String(v).padStart(2,'0'));S[0].value=d[0];S[1].value=d[1];hi();he(yomi())});
const ake=()=>{const m=/^#d=(\d{1,4})$/.exec(location.hash);if(m&&he(m[1],1)){if(S[1]){S[0].value=m[1].slice(0,2);S[1].value=m[1].slice(2);hi()}else S[0].value=m[1]}return m};addEventListener('hashchange',ake);if(!ake()&&S[1])T.querySelector('button').click()}
f.tabIndex=0;show()})();
