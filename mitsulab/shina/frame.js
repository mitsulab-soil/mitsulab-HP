(()=>{
 const toggle=document.querySelector('.studio-head button'),nav=document.querySelector('.studio-head nav');
 if(toggle&&nav){
  function open(state){toggle.setAttribute('aria-expanded',state);toggle.textContent=document.documentElement.lang==='en'?(state?'Close':'Menu'):(state?'閉じる':'メニュー');nav.classList.toggle('open',state)}
  matchMedia('(max-width:960px)').addEventListener('change',()=>open(false));
  toggle.onclick=()=>open(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){open(false);toggle.focus()}});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.studio-head'))open(false)});
 }
 // スマホの下の帯。相談ページには出さない。トップでは島の操作と重ならないよう、島を過ぎてから出す
 const talk=document.querySelector('.studio-head .talk');
 if(talk&&!talk.hasAttribute('aria-current')&&!document.querySelector('#contact-builder')){
  const bar=document.createElement('div'),link=document.createElement('a'),isle=document.querySelector('.island'),end=document.querySelector('#top #contact .ways');
  bar.className='talk-bar';link.href=talk.getAttribute('href');link.textContent=document.documentElement.lang==='en'?'Contact us　→':'気軽に相談する（無料）　→';bar.append(link);document.body.append(bar);
  if(isle&&'IntersectionObserver' in window){
   const seen=new Set();
   const watch=new IntersectionObserver(list=>{for(const e of list)e.isIntersecting?seen.add(e.target):seen.delete(e.target);bar.classList.toggle('away',seen.size>0)},{threshold:.12});
   bar.classList.add('away');watch.observe(isle);if(end)watch.observe(end);
  }
 }
 const tabs=[...document.querySelectorAll('.mk-service-tabs a')];
 if(tabs.length){
  const mark=()=>{
   const active=tabs.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<innerHeight*.38).pop()||tabs[0];
   for(const a of tabs)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  };
  addEventListener('scroll',mark,{passive:true});mark();
 }
})();
/* スマホの見出しを、文節で折る（2026-12-24）。iPhone の Safari には word-break:auto-phrase が無いので、折ってよい印を入れる */
(()=>{
 if(document.documentElement.lang==='en'||!matchMedia('(max-width:700px)').matches||CSS.supports('word-break','auto-phrase')||!window.Intl||!Intl.Segmenter)return;
 const S=new Intl.Segmenter('ja',{granularity:'word'}),kana=/^[ぁ-んー]+$/,joshi=/[をにがはともでのへや]$/;
 const tsunagu=(m,w)=>/^[、。，．・！？…ー」』）】　\s]+$/.test(w)||/[「『（【]$/.test(m)||/^(お|ご|約|第|各|全|\d+|[「『]?(お|ご|約|\d+))$/.test(m)||/\d$/.test(m)&&w.length<3||/[年月日回点円]$/.test(m)&&/^(以上|以内|以下|前|間|後)$/.test(w)||/^(方|前|切り|合い|合わせ|付け|出し)$/.test(w)&&/[ぁ-ん一-龠]$/.test(m)&&!joshi.test(m)
  ||kana.test(w)&&(/[」』）]$/.test(m)?w.length<3:!/[、。！？…]$/.test(m)&&!(w.length>2&&m.length>2&&joshi.test(m)));
 const bun=t=>{const l=[];for(const{segment:w}of S.segment(t)){const m=l[l.length-1];if(m===undefined||!tsunagu(m,w))l.push(w);else l[l.length-1]+=w}return l};
 const oru=()=>document.querySelectorAll('h1,h2,h3,.asobu span,.mk-faq summary,.moshimo .mo p,.moshi .mo,.yottsu .mo,.setsu .fuku').forEach(h=>{if(h.closest('[data-orazu]')||h.dataset.ori)return;h.dataset.ori=1;
  const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),T=[];while(w.nextNode())T.push(w.currentNode);
  for(const n of T){if(!/[ぁ-んァ-ヶ一-龠]/.test(n.data))continue;const b=bun(n.data),t=n.nextSibling;if(/[、。！？]$/.test(n.data)&&t&&t.nodeName!=='BR')b.push('');if(b.length<2)continue;const f=document.createDocumentFragment();b.forEach((x,i)=>{if(i)f.append(document.createElement('wbr'));f.append(x)});n.replaceWith(f)}
  h.style.wordBreak='keep-all';h.style.overflowWrap='anywhere'});
 document.readyState==='loading'?addEventListener('DOMContentLoaded',oru):oru();
})();
