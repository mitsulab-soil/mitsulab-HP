(()=>{
 const trigger=document.querySelector('.mk-view button');
 if(!trigger)return;
 const english=document.documentElement.lang==='en', t=(ja,en)=>english?en:ja;
 const root=document.createElement('mk-exhibit');
 document.body.append(root);
 const shadow=root.attachShadow({mode:'open'});
 shadow.innerHTML=`<style>
 dialog{box-sizing:border-box;width:min(94vw,680px);max-height:92dvh;margin:auto;background:#faf7ee;color:#193e37;padding:18px;border:0;font:15px/1.6 sans-serif}
 dialog::backdrop{background:#0e201eb3}
 .bar,.spin{display:flex;gap:8px;align-items:center;justify-content:space-between}
 strong{font:500 clamp(16px,3vw,22px) 'Yu Mincho',serif}
 button{font:inherit;background:transparent;color:inherit;min-height:44px;min-width:44px;cursor:pointer;border:1px solid #98ab9e;border-radius:30px}
 .viewport{position:relative;height:min(54vh,62vw,430px);background:radial-gradient(ellipse,#ede1ca,transparent 70%)}
 canvas,img{width:100%;height:100%;object-fit:contain;touch-action:pan-y;cursor:grab}
 .spin{justify-content:center;font-size:14px;gap:18px}
 .spin button{font-size:22px}
 [hidden]{display:none} :focus-visible{outline:3px solid #8e6123}
 p{font-size:13px;text-align:center}
 </style><dialog aria-labelledby="caption"><div class="bar"><strong id="caption"></strong><button id="close" aria-label="${t('閉じる','Close')}">×</button></div>
 <div class="viewport"><canvas tabindex="0"></canvas><img hidden alt=""></div>
 <div class="spin"><button aria-label="${t('左に回す','Turn left')}">↶</button>${t('ドラッグで回転','Drag to rotate')}<button aria-label="${t('右に回す','Turn right')}">↷</button></div>
 <p>${t('立体イメージです。販売内容は各ページでご確認ください。','Illustrative model. See the product page for details.')}</p></dialog>`;
 const dialog=shadow.querySelector('dialog');
 shadow.querySelector('strong').textContent=document.querySelector('h1').innerText.split('|')[0].trim().replaceAll('\n',' ');
 shadow.querySelector('#close').onclick=()=>dialog.close();
 const load=src=>new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)});
 let loading;
 trigger.onclick=async()=>{
  dialog.showModal();
  if(loading)return;
  loading=true;
  try{await load('three.min.js');await load('gallery.js?v=hana')}
  catch{
   shadow.querySelector('.viewport').textContent=t('模型を読み込めませんでした。ページを再読み込みしてください。','Unable to load the model. Please refresh the page.');
   shadow.querySelector('.spin').hidden=true;
  }
 };
})();
// #price などで来た人の着地。絵や見本があとから入って位置がずれるので、読み終わりに合わせ直す（自分で動かした人は動かさない）
(()=>{
 if(location.hash.length<2)return;
 let moved=false;
 for(const type of ['wheel','touchstart','keydown','pointerdown'])addEventListener(type,()=>{moved=true},{once:true,passive:true});
 const land=()=>{let el;try{el=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(el&&!moved)el.scrollIntoView({behavior:'instant'})};
 addEventListener('load',()=>{land();setTimeout(land,500);setTimeout(land,1400)});
})();
