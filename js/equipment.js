/* mitsulab | The same six instruments, preserving each place's controls and effects. */
(()=>{
 'use strict';
 const self=document.currentScript;
 if(!self||window.__mlEquipment)return;
 const api=window.__mlEquipment={phase:'loading',models:0,frames:0};
 const catalog=new URL('equipment/catalog.mjs?v=ed574b206d',self.src);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const css=document.createElement('style');
 css.textContent=`
 #dgShelf[data-eq] .dg{border:none!important;border-radius:0!important;box-shadow:none!important;background:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
  position:relative!important;display:grid!important;grid-template-rows:minmax(0,1fr) auto;align-items:center;justify-items:center;width:72px;height:84px;isolation:isolate}
 #dgShelf[data-eq] .dg::after{content:none!important;animation:none!important}
 #dgShelf[data-eq] .dg img,#dgShelf[data-eq] canvas{display:block;grid-area:1/1;width:100%;height:100%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 3px #061413ca) drop-shadow(0 0 1px #e4fff7a6)}
 #dgShelf[data-eq] .dg[data-mesh] img{visibility:hidden}
 @media(max-width:640px){
 #dgShelf[data-rim333="omiya"] .dg :is(canvas,img){
   filter:brightness(1.18) drop-shadow(0 0 .78px rgba(253,244,213,.95)) drop-shadow(0 1.5px 1.6px rgba(3,14,18,.96));
 }
 #dgShelf[data-rim333="omiya"] .dg[aria-pressed=true] :is(canvas,img){
   filter:brightness(1.24) drop-shadow(0 0 1.1px #dcfff2) drop-shadow(0 1.5px 1.8px #031215);
 }
 }
 #dgShelf[data-eq] .eq-name{grid-area:2/1;color:#fffdf2;font:500 12px/1.16 "Shippori Mincho","Hiragino Mincho ProN",serif;text-align:center;white-space:nowrap;text-shadow:0 1px 2px #071212,0 0 5px #000,0 0 10px #000;pointer-events:none}
 #dgShelf[data-eq] .eq-name i{display:block;font-size:.87em;font-style:normal;letter-spacing:.04em}
 #dgShelf[data-eq] .dg[aria-pressed=true] .eq-name,#iT[data-eq] button[aria-pressed=true] span{color:#bdfff6!important}
 [data-eq] button[aria-pressed=true]::before{content:"";pointer-events:none;position:absolute;bottom:-2px;left:20%;right:20%;height:1px;background:linear-gradient(90deg,transparent,#bcfff5,transparent);box-shadow:0 1px 6px #b3fff4a0}
 #iT[data-eq] button{position:relative;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important}
 #dgShelf[data-eq] button:focus-visible,#iT[data-eq] button:focus-visible{outline:2px solid #b6fff9!important;outline-offset:-1px}
 @media(max-width:640px){
  #dgShelf[data-eq]{gap:3px;left:calc(6px + env(safe-area-inset-left))}
  #dgShelf[data-eq] .dg{width:58px;height:clamp(55px,10svh,76px)}
  #dgShelf[data-eq] .eq-name{font-size:10.5px}
  body:not(.dgAR):has(#sndTag:not([hidden]):not(:empty)) #dgInfo{top:max(calc(142px + env(safe-area-inset-top)),18svh)!important}
  #dgInfo{max-width:calc(100vw - 92px)!important;left:calc(72px + env(safe-area-inset-left))!important}
 }
 @media(max-height:550px),(min-width:641px) and (max-width:760px){
  #dgShelf[data-eq]{flex-direction:row;bottom:calc(12px + env(safe-area-inset-bottom));gap:0;left:calc(4px + env(safe-area-inset-left))}
  #dgShelf[data-eq] .dg{width:clamp(44px,14vw,62px);height:64px}
  #dgShelf[data-eq] .eq-name{font-size:10px;letter-spacing:-.04em}
 }`;
 document.head.append(css);
 function waitForShelf(catalog){
  function bind(){
   const shelf=document.querySelector('#dgShelf,#iT');
   if(!shelf||shelf.querySelectorAll('button').length<6)return false;
   const island=shelf.id==='iT';
   if(!island&&window.DOUGU?.town==='omiya')shelf.dataset.rim333='omiya';
   const items=catalog.map(t=>({...t,b:shelf.querySelector(island?'[data-t="'+t.id+'"]':'[data-k="'+t.shape+'"]')}));
   if(items.some(t=>!t.b))return false;
   shelf.dataset.eq=island?'island':'city';
   const active=()=>items.find(t=>t.b.getAttribute('aria-pressed')==='true')?.shape||null;
   api.active=active;
   const rail=document.createElement('style');
   rail.textContent=`
   html body :is(#dgShelf,#iT)[data-eq] button{overflow:visible!important}
   html body :is(#dgShelf,#iT)[data-eq] button[aria-pressed=true]::before{display:none!important}
   html body :is(#dgShelf,#iT)[data-eq] button[aria-pressed=true] :is(span,.eq-name){color:#ffdda0!important}
   .eq44{position:absolute;pointer-events:none;overflow:visible!important;left:0;top:0;z-index:4}
   `;document.head.append(rail);
   const gauge=document.createElementNS('http://www.w3.org/2000/svg','svg');
   gauge.classList.add('eq44');gauge.setAttribute('aria-hidden','true');shelf.append(gauge);
   function graduate(){
    const s=shelf.getBoundingClientRect(),v=vertical(),wide=v?s.height:s.width;
    if(!wide)return;
    gauge.setAttribute('width',s.width);gauge.setAttribute('height',s.height);
    const axis=u=> (v?s.width:s.height)+3+7*Math.sin(Math.PI*u/wide);
    const pt=(a,b)=>v?[b,a]:[a,-b+s.height];
    let d='',ticks='',hot='';
    for(let i=0;i<=64;i++){const u=wide*i/64;d+=(i?'L':'M')+pt(u,axis(u))}
    for(const {b} of items){
     const r=b.getBoundingClientRect(),u=v?r.top-s.top+r.height/2:r.left-s.left+r.width/2;
     const a=b.getAttribute('aria-pressed')==='true';
     for(let j=-3;j<=3;j++){const t=u+j*(v?r.height:r.width)/8;
      const m='M'+pt(t,axis(t))+'L'+pt(t,axis(t)+(j?j%2?2:4:a?12:8));
      if(!j&&a)hot+=m;else ticks+=m
     }
    }
    gauge.innerHTML='<g fill="none" stroke="#bce8e5" stroke-width=".85"><path opacity=".7" d="'+d+'"/><path stroke-dasharray="2 5" opacity=".48" transform="translate('+(v?'3 0':'0 -3')+')" d="'+d+'"/><path d="'+ticks+'"/><path stroke="#ffce7d" stroke-width="3" d="'+hot+'"/></g>';
   }
   new ResizeObserver(graduate).observe(shelf);
   new MutationObserver(graduate).observe(shelf,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
   requestAnimationFrame(graduate);

   // Only intercept navigation when focus is visibly inside this toolbar.
   // Mouse selection must not take movement keys away from walking.
   function vertical(){return getComputedStyle(shelf).flexDirection.startsWith('column')}
   shelf.setAttribute('role','toolbar');
   const orientation=()=>shelf.setAttribute('aria-orientation',vertical()?'vertical':'horizontal');
   orientation();addEventListener('resize',orientation,{passive:true});
   shelf.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    const i=items.findIndex(t=>t.b===e.target);
    if(i<0)return;
    if(e.key==='Escape'){
     const selected=items.find(t=>t.shape===active());
     if(selected){e.stopPropagation();e.preventDefault();selected.b.click()}
     return
    }
    if(e.key==='Enter'||e.key===' '){e.stopPropagation();if(e.repeat)e.preventDefault();return}
    if(!e.target.matches(':focus-visible'))return;
    const reverse=getComputedStyle(shelf).flexDirection.endsWith('reverse');
    const dir=reverse?-1:1;
    let step;
    if(e.key==='Home')step=0;
    else if(e.key==='End')step=items.length-1;
    else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
     const delta=({ArrowUp:-dir,ArrowDown:dir,ArrowLeft:-1,ArrowRight:1})[e.key];
     step=(i+delta+items.length)%items.length
    }else return;
    e.preventDefault();e.stopPropagation();items[step].b.focus({preventScroll:true})
   });
   const sync=()=>{
    const key=active();
    if(key){const item=catalog.find(x=>x.shape===key);shelf.dataset.equipped=key;shelf.dataset.anchor=item.anchor}
    else{delete shelf.dataset.equipped;delete shelf.dataset.anchor}
   };
   sync();
   const changes=new MutationObserver(sync);
   changes.observe(shelf,{attributes:true,attributeFilter:['aria-pressed'],subtree:true});
   addEventListener('pagehide',e=>{if(!e.persisted)changes.disconnect()});
   api.phase=island?'island':'city';api.catalog=catalog;
   if(island){Object.defineProperty(api,'models',{get(){return window.__itool?.info?.().dock?.filter(row=>row[2]>0).length||0}});return true}
   for(const t of items){
    const label=document.createElement('span'),top=document.createElement('i');
    label.className='eq-name';label.setAttribute('aria-hidden','true');
    top.textContent=t.ja.slice(0,t.cut);label.append(top,t.ja.slice(t.cut));t.b.append(label)
   }
   initCity(shelf,items);return true
  }
  if(bind())return;
  const observer=new MutationObserver(()=>{if(bind())observer.disconnect()});
  observer.observe(document.body,{childList:true,subtree:true});
  addEventListener('pagehide',e=>{if(!e.persisted)observer.disconnect()},{once:true})
 }
 function initCity(shelf,items){
  let T,R,S,C,turned=null,hoverFrame=0,loading=false,pending=0,closed=false,flight=null,raf=0,spin=0;
  const size=144;let attempts=0;
  let onScreen330=true,hidden330=false;
  const paused330=()=>closed||hidden330||document.hidden||!onScreen330;
  api.idle=()=>({paused:paused330(),moving:!!(flight||turned),frames:api.frames});
  const observer330=window.IntersectionObserver?new IntersectionObserver(entries=>{
    const entry=entries[entries.length-1];
    if(!entry||entry.isIntersecting===onScreen330)return;
    onScreen330=entry.isIntersecting;resume()
  }):null;
  observer330?.observe(shelf);
  function setup(){
   const canvas=document.createElement('canvas');
   R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
   R.setSize(size,size,false);
   S=new T.Scene();C=new T.OrthographicCamera(-.64,.64,.64,-.64,.01,12);C.position.z=4;
   const key=new T.DirectionalLight(0xfff3dc,3.3),edge=new T.DirectionalLight(0xbafff6,3.5);
   key.position.set(-2,4,3);edge.position.set(2,1,-2);
   if(shelf.dataset.rim333&&innerWidth<=640){
     key.intensity=4.4;
     edge.position.set(2.2,1.4,-1.1);
     edge.intensity=4.6;
     edge.color.setHex(0xffebc6);
   }
   S.add(key,edge,new T.HemisphereLight(0xe5f7ff,0x594637,2.2));
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelFlight();cancelTurn();for(const t of items)delete t.b.dataset.mesh;api.phase='fallback'});
   canvas.addEventListener('webglcontextrestored',()=>{if(!closed){api.phase='restored';for(const t of items)if(t.pivot)t.dirty=true;resume()}})
  }
  api.projections=()=>items.map(t=>({shape:t.shape,...t.inspect329}));
  function prepare(t,src){
   const model=new T.Group(),pivot=new T.Group();
   // Share geometry and materials. Never move or clone the avatar skeleton.
   src.updateWorldMatrix(true,true);
   const inv=src.matrixWorld.clone().invert();
   src.traverseVisible(o=>{
    if(!o.isMesh)return;
    const m=new T.Mesh(o.geometry,o.material);
    m.matrixAutoUpdate=false;m.matrix.multiplyMatrices(inv,o.matrixWorld);m.frustumCulled=false;model.add(m)
   });
   const box=new T.Box3().setFromObject(model);
   if(box.isEmpty())return false;
   model.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-1);
   pivot.add(model);pivot.scale.setScalar(1/Math.max(.001,...box.getSize(new T.Vector3()).toArray()));
   t.base329=pivot.scale.x;
   {
     // Project existing bounding boxes once. No GPU readback, no temporary targets.
     const xy=new T.Box3(),point=new T.Vector3();
     pivot.rotation.set(t.shape==='dial'?.32:.18,t.angle,-.055);
     pivot.updateMatrixWorld(true);
     for(const mesh of model.children){
       const g=mesh.geometry;
       if(!g.boundingBox)g.computeBoundingBox();
       const b=g.boundingBox;
       for(let n=0;n<8;n++){
         point.set((n&1?b.max:b.min).x,(n&2?b.max:b.min).y,(n&4?b.max:b.min).z);
         xy.expandByPoint(point.applyMatrix4(mesh.matrixWorld))
       }
     }
     const span=xy.getSize(point);
     const dim=Math.max(.01,span.x,span.y);
     const zoom=Math.min(1.22,1.155/dim,Math.max(.91,.94/Math.sqrt(Math.max(.01,span.x*span.y))));
     if(Number.isFinite(zoom))pivot.scale.setScalar(t.base329*zoom);
     t.inspect329={width:span.x*zoom/1.28,height:span.y*zoom/1.28,zoom}
   }
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;canvas.setAttribute('aria-hidden','true');
   t.pivot=pivot;t.ctx=canvas.getContext('2d');if(!t.ctx)throw Error('Canvas unavailable');
   t.b.append(canvas);paint(t,0);api.models++;return true
  }
  function paint(t,angle,target=t.ctx){
   if(paused330()||!t.pivot||!t.ctx||R.getContext().isContextLost())return;
   t.pivot.rotation.set(t.shape==='dial'?.32:.18,t.angle+angle,-.055);
   if(t.inspect329){
     const gain=innerWidth<=640?t.inspect329.zoom:1;
     const k=Math.min(1,Math.abs(angle)*3.3);
     t.pivot.scale.setScalar(t.base329*(gain+(Math.min(gain,.95)-gain)*k));
   }
   S.add(t.pivot);
   try{R.render(S,C);target.clearRect(0,0,size,size);target.drawImage(R.domElement,0,0);api.frames++;if(target===t.ctx){t.b.dataset.mesh='1';t.needs391=false}}
   finally{S.remove(t.pivot)}
  }
  let wake385=0,notified385=false;
  function cancel385(){
    if(wake385)cancelAnimationFrame(wake385);
    wake385=0
  }
  function schedule385(){
    if(wake385||paused330()||api.models===items.length)return;
    clearTimeout(pending);
    // Avoid waiting for a throttled frame while the visible shelf has ready meshes.
    pending=setTimeout(fill,80);
    wake385=requestAnimationFrame(()=>{
      clearTimeout(pending);wake385=0;
      if(!paused330())pending=setTimeout(fill,0)
    })
  }
  function built385(event){
    const shape=event.detail?.key;
    if(closed||!items.some(t=>t.shape===shape&&!t.pivot))return;
    notified385=true;schedule385()
  }
  window.addEventListener('ml-tool-built',built385);
  function fill(){
   cancel385();
   if(paused330()||api.models===items.length)return;
   if(!shelf.isConnected&&shelf.isConnected!==undefined)return;
   const q=window.__qw,w=window.__dg?.S?.worn;
   if(++attempts>110){api.phase='fallback';return}
   if(!T&&q?.THREE)T=q.THREE;
   if(!T&&w&&!loading){loading=true;import('three').then(m=>{T=m;resume()}).catch(e=>{api.phase='fallback';api.error=String(e);clearTimeout(pending)})}
   if(T&&w){
    const started389=performance.now();
    for(let batch389=0;batch389<2;batch389++){
    const t=items.find(t=>!t.pivot&&w[t.shape]?.userData.inner?.children[0]);
    if(t){
     try{if(!R)setup();prepare(t,w[t.shape].userData.inner.children[0])}
     catch(e){api.error=String(e);api.phase='fallback';return}
    }
    // A single slow draw must yield. A second one is eligible only under half the 8ms budget.
    if(!t||!t.pivot||flight||turned||paused330()||performance.now()-started389>=4||
      window.navigator?.scheduling?.isInputPending?.())break;
    }
   }
   if(api.models===6){window.removeEventListener('ml-tool-built',built385);api.phase='ready';return}
   if(notified385&&T&&w&&items.some(t=>!t.pivot&&w[t.shape]?.userData.inner?.children[0])){schedule385();return}
   clearTimeout(pending);pending=setTimeout(fill,w&&Object.keys(w).length>api.models?90:400)
  }
  function cancelTurn(){
   cancelAnimationFrame(hoverFrame);spin++;
   if(turned?.dirty&&!paused330()){paint(turned,0);turned.dirty=false}
   turned=null
  }
  function cancelFlight(){
   cancelAnimationFrame(raf);raf=0;flight?.remove();flight=null
  }
  function turn(t){
   if(!t.ctx||motion.matches||paused330()||flight||turned===t)return;
   cancelTurn();turned=t;
   const id=++spin,beg=performance.now();let prev=0;
   function frame(now){
    if(id!==spin||closed||document.hidden)return;
    const k=Math.min(1,(now-beg)/420);
    if(k>=1){cancelTurn();return}
    if(now-prev>50){t.dirty=true;paint(t,.52*Math.sin(k*Math.PI));prev=now}
    hoverFrame=requestAnimationFrame(frame)
   }
   hoverFrame=requestAnimationFrame(frame)
  }
  function fly(t){
   cancelFlight();cancelTurn();
   if(paused330()||motion.matches||window.__dg?.S?.ar||api.active()!==t.shape)return;
   const source=t.b.dataset.mesh?t.ctx?.canvas:t.b.querySelector('img');
   if(!source||!source.isConnected)return;
   const r=source.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const ghost=source.cloneNode(false);
   const out=source===t.ctx?.canvas&&ghost.getContext('2d');
   if(source===t.ctx?.canvas&&!out)return;
   if(out)out.drawImage(source,0,0);
   Object.assign(ghost.style,{position:'fixed',pointerEvents:'none',left:'0',top:'0',width:r.width+'px',height:r.height+'px',zIndex:63,objectFit:'contain',filter:'drop-shadow(0 0 4px #c7f7f877)'});
   ghost.setAttribute('aria-hidden','true');flight=ghost;document.body.append(ghost);
   const start=performance.now(),hand327=t.anchor==='rightHand';
   const pt327=T?new T.Vector3():null;
   let aim327=null,last327=start;
   function step(now){
    if(flight!==ghost)return;
    const k=Math.min(1,Math.max(0,(now-start)/285));
    if(k>=1||document.hidden||window.__dg?.S?.ar||api.active()!==t.shape){cancelFlight();return}
    const q=window.__qw,h=window.__dg?.S?.worn[t.shape];
    let x=innerWidth*.5,y=innerHeight*(t.anchor==='head'?.36:.59);
    const attached=!!(h?.visible&&h.parent&&h.userData?.bone);
    const fade328=Math.max(0,Math.min(1,(k-.16)/(attached?.45:.84)));
    if(fade328>=1){cancelFlight();return}
    if(k>0&&out&&(t.lastTurn==null||now-t.lastTurn>62)){
     t.lastTurn=now;paint(t,.42*Math.sin(k*Math.PI),out)
    }
    if(h?.visible&&h.parent&&q?.camera&&T){
     const pt=h.getWorldPosition(pt327).project(q.camera);
     if(Math.abs(pt.x)<=1&&Math.abs(pt.y)<=1&&Math.abs(pt.z)<=1){x=(pt.x+1)*.5*innerWidth;y=(1-pt.y)*.5*innerHeight}
    }
    if(hand327){
      // Do not move the real prop off its bone. Keep only the moving shelf preview in bounds.
      const insetX=Math.min(innerWidth*.18,r.width*.60+8);
      const insetY=Math.min(innerHeight*.2,r.height*.60+12);
      if(!(h?.visible&&h.parent&&q?.camera&&pt327&&Math.abs(pt327.z)<=1&&Math.abs(pt327.x)<=1&&Math.abs(pt327.y)<=1)){
        x=innerWidth-insetX;y=innerHeight*.70
      }
      x=Math.min(innerWidth-insetX,Math.max(insetX,x));
      y=Math.min(innerHeight-insetY,Math.max(insetY,y));
      if(!aim327)aim327={x,y};
      const blend327=1-Math.exp(-Math.max(0,now-last327)/48);
      aim327.x+=(x-aim327.x)*blend327;aim327.y+=(y-aim327.y)*blend327;last327=now;
      x=aim327.x;y=aim327.y
    }
    const f=1-Math.pow(1-k,3);
    const px=r.left+(x-r.width*.5-r.left)*f,py=r.top+(y-r.height*.5-r.top)*f-Math.min(34,Math.max(0,Math.min(y-r.height*.5,r.top)))*Math.sin(k*Math.PI);
    ghost.style.transform='translate3d('+px+'px,'+py+'px,0) scale('+(1+.25*Math.sin(k*Math.PI)-k*.62)+')';
    ghost.style.opacity=String(1-fade328*fade328*(3-2*fade328));
    raf=requestAnimationFrame(step)
   }
   step(start)
  }
  for(const t of items){
   t.b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')turn(t)});
   t.b.addEventListener('focus',()=>{if(t.b.matches(':focus-visible'))turn(t)});
   // pick() runs in the shelf's own delegated click listener.
   // Observe its resulting selection rather than dispatching another click.
  }
  let previous=api.active();
  const wear=new MutationObserver(()=>{
   const key=api.active();
   if(key===previous)return;
   previous=key;
   if(!key||!items.some(t=>t.shape===key)){cancelFlight();cancelTurn();return}
   const item=items.find(t=>t.shape===key);
   if(item){if(!paused330()&&api.models<items.length)resume();fly(item)}
  });
  wear.observe(shelf,{attributes:true,attributeFilter:['aria-pressed'],subtree:true});
  function resume(){stop391();cancel385();clearTimeout(pending);if(paused330()){cancelFlight();cancelTurn();return}
   if(R&&!R.getContext().isContextLost()){
     for(const t of items)if(t.pivot&&(t.dirty||!t.b.dataset.mesh)){
       paint(t,0);t.dirty=false
     }
   }
   if(api.phase==='restored'&&R&&!R.getContext().isContextLost()){
    // Missing or dirty previews have already been painted in the pass above.
    if(api.models===6)api.phase='ready'
   }
   queue391();attempts=0;fill()}
  document.addEventListener('visibilitychange',resume);
  addEventListener('pageshow',()=>{hidden330=false;resume()});
  let mobile390=innerWidth<=640,update391=0,first391=null;
  function stop391(){
    if(update391)cancelAnimationFrame(update391);
    update391=0
  }
  function queue391(){
   if(update391||paused330()||!R||R.getContext().isContextLost())return;
   const pending391=t=>t&&t.pivot&&t!==turned&&t.needs391;
   if(!items.some(pending391))return;
   update391=requestAnimationFrame(()=>{
    update391=0;
    if(paused330()||!R||R.getContext().isContextLost())return;
    const active=api.active();
    const t=items.find(o=>pending391(o)&&o.b===document.activeElement)
       ||items.find(o=>pending391(o)&&o.shape===active)
       ||(pending391(first391)?first391:items.find(pending391));
    first391=null;
    if(!t)return;
    paint(t,0);t.dirty=false;
    queue391()
   })
  }
  addEventListener('resize',()=>{
   const narrow=innerWidth<=640;
   if(narrow===mobile390)return;
   mobile390=narrow;
   cancelFlight();
   if(turned){first391=turned;cancelAnimationFrame(hoverFrame);spin++;turned=null}
   for(const t of items)if(t.pivot)t.needs391=true;
   queue391()
  });
  addEventListener('pagehide',e=>{
   hidden330=true;stop391();cancel385();clearTimeout(pending);cancelFlight();cancelTurn();
   if(!e.persisted){window.removeEventListener('ml-tool-built',built385);closed=true;observer330?.disconnect();wear.disconnect();R?.dispose()}
  });
  fill()
 }
 let loaded=false, loading=false, attempts=0;
 async function loadCatalog(){
  if(loaded||loading||attempts>=2)return;
  loading=true;
  const src=new URL(catalog.href);
  if(attempts++)src.searchParams.set('retry','1');
  let data;
  try{data=await import(src.href)}
  catch(e){api.phase='fallback';api.error=String(e);return}
  finally{loading=false}
  loaded=true;api.error=null;api.phase='loading';waitForShelf(data.equipment)
 }
 addEventListener('online',loadCatalog);
 addEventListener('pageshow',e=>{if(e.persisted&&navigator.onLine)loadCatalog()});
 loadCatalog();
})();
