/* 2026-12-25 五感マップから四つの町へ：海に、町をのぞく丸い窓。線は本当の場所（各町の 3D の原点）を指し、地図を近づけると窓がその場所へ移る。胡蝶島は想像の島なので、線を引かずに海へ浮かべる
   窓の画は HP の「四つの町」の画から切り出した物。町の画が替わったら、mado/ の画と V を替える */
(function(){var map=window.QMAP;if(!map||!window.L)return;
var V='1225s',M=[{k:'omiya',n:'大宮',s:'氷川神社から参道を歩く',u:'../09/',p:[35.90725,139.631],t:'氷川参道。'},{k:'kawagoe',n:'川越',s:'一番街を歩く',u:'../12/',p:[35.92348,139.48334],t:'川越の時の鐘。'},{k:'shibuya',n:'渋谷',s:'スクランブル交差点を歩く',u:'../14/',p:[35.65906,139.70063]},{k:'kochojima',n:'胡蝶島',s:'地図にない島へ渡る',u:'../58/?map=1'}];
function g(m){return'<i class="g" style="background-image:url(mado/'+m.k+'.webp?v='+V+')"></i>'}
window.MADO={go:function(t){var m=M.filter(function(m){return m.t&&t.indexOf(m.t)===0})[0];return m?'<a class="aruku" href="'+m.u+'">'+g(m)+'<span>この場所を歩く</span></a>':''}};
map.createPane('mado').style.zIndex=590;
M.forEach(function(m){m.mk=L.marker(m.p||[36,150],{pane:'mado',zIndexOffset:m.k==='kawagoe'?1000:0,interactive:false,keyboard:false,icon:L.divIcon({className:'mado mado-'+m.k,iconSize:[0,0],iconAnchor:[0,0],html:(m.p?'<i class="ln"></i><i class="pt"></i>':'')+'<a href="'+m.u+'" draggable="false" aria-label="'+m.n+'。'+m.s+'">'+g(m)+'<b>'+m.n+'<small>'+m.s+'</small></b></a>'})}).addTo(map);
  var e=m.mk.getElement();m.e=e;m.ln=e.querySelector('.ln');m.pt=e.querySelector('.pt');m.a=e.querySelector('a');
  m.a.addEventListener('click',function(v){v.stopPropagation();if(map.dragging.moved())v.preventDefault()})});   /* 窓の上から地図を動かした時は、町へ移らない */
/* はじめの画の中の置き場所。広い画面は海に散らして名前を右に、せまい画面は右の海に縦に並べる */
var H={},ZL=10,chika=0;
function place(){var W=innerWidth,h=innerHeight,s=W<768,B=L.latLngBounds(s?[[24.2,123.7],[45.5,145.8]]:[[26,127.5],[45.6,146.2]]),c=map._getBoundsCenterZoom(B,{paddingTopLeft:s?[28,130]:[20,100],paddingBottomRight:s?[28,150]:[20,100]}),z=c.zoom,O=map.project(map._limitCenter(c.center,z,map.options.maxBounds),z).subtract([W/2,h/2]);
  function at(p){return map.project(p,z).subtract(O)}
  var q=at([35.83,139.6]),R=W-q.x,o,d,side='r',hiroi=R>=560&&h>=600;
  if(hiroi){var k=Math.min(1.12,R/703,(h-60)/840),kx=Math.min(1.12,R/703);d=Math.max(60,68*k);o=[[283*kx,-201*k],[339*kx,3*k],[283*kx,207*k],[563*kx,-201*k]]}
  else if(h<520){d=48;var y1=Math.max(66,q.y-94)-q.y,x1=Math.max(70,Math.min(R*.36,R-250));o=[[x1,y1],[x1,y1+60],[x1,y1+120],[x1+Math.min(150,R-x1-110),y1+60]]}
  else if(R>=380){d=78;var x2=R-222,y2=Math.min(q.y-120,h-560)-q.y;o=[0,1,2,3].map(function(i){return[x2,y2+i*104]})}
  else if(!s&&h>=900){side='b';d=78;var y4=Math.min(q.y-110,h-222-3*152)-q.y;o=[0,1,2,3].map(function(i){return[R-98,y4+i*152]})}
  else{side='b';var b0=h-172,st=Math.max(68,Math.min(88,(b0-Math.max(150,q.y-(W<350?46:90)))/4));d=Math.min(W<350?46:48,st-26);var y3=Math.min(q.y-16,b0-st*4+d/2);o=[0,1,2,3].map(function(i){return[R-(W<350?30:W<370?34:39),y3-q.y+i*st]})}
  chika=0;H={z:z,d:d,dl:s?52:60,side:side,hiroi:hiroi};
  M.forEach(function(m,i){m.o=[q.x+o[i][0],q.y+o[i][1]];if(m.p){var w=at(m.p);m.o=[m.o[0]-w.x,m.o[1]-w.y]}else{m.mk.setLatLng(map.unproject(O.add(m.o),z));m.o=[0,0]}});now=null;set(map.getZoom());mata()}
/* はじめの全体の画では海に並べる。途中は印だけにして（線が印を横切らない）、町が見分けられる近さで、本当の場所のすぐ上に出す */
var now=null,raf=0;
function put(t){now=t;var z=H.z+t*(ZL-H.z),e=z<8?0:1,f=1-e,naka=z>H.z+.6&&z<9.5,d=H.d+(H.dl-H.d)*e;chika=e;
  M.forEach(function(m){var x=m.o[0],y=m.o[1],D=d;if(m.p){x=x*f+(m.kx||0);y=y*f-(H.dl/2+(m.k==='kawagoe'?77:26))*(1-f)}else D=H.d;
    m.a.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';m.a.style.setProperty('--d',D.toFixed(1)+'px');
    if(m.ln){var n=Math.hypot(x,y);m.ln.style.width=Math.max(0,n-D/2)+'px';m.ln.style.transform='rotate('+Math.atan2(y,x)+'rad)';m.v=[x,y,n]}
    m.e.dataset.s=m.p&&f<.6?'u':H.side==='r'&&!m.p&&H.hiroi?'b':H.side;m.e.classList.toggle('tk',!!m.p&&z>=10.7);m.e.classList.toggle('kie',m.p?naka:t>.03)})}
function C(v){return Math.max(0,Math.min(1,v))}
function T(z){return (z-H.z)/(ZL-H.z)}
function set(z){cancelAnimationFrame(raf);raf=0;put(T(z))}
map.on('zoomanim',function(e){var a=now,b=T(e.zoom),t0=performance.now();if(a===b)return;cancelAnimationFrame(raf);(function f(){var u=Math.min(1,(performance.now()-t0)/250),v=1-Math.pow(1-u,3);put(a+(b-a)*v);raf=u<1?requestAnimationFrame(f):0})()});
map.on('zoom',function(){if(!raf)set(map.getZoom())});map.on('zoomend',function(){if(!raf)set(map.getZoom());yoke()});map.on('zoomstart',function(){M.forEach(function(m){if(m.ln)m.ln.style.webkitMaskImage=m.ln.style.maskImage=''})});
/* 線は数字の丸を横切らず、丸のふちで切れて続く。釦の下に入った丸は薄くする（釦の字と数字が重ならない） */
function yoke(){
  /* 本当の場所が見えているあいだは、窓が右の端で切れない */
  var ka=false;M.forEach(function(m){if(!m.p||!m.v)return;var c=map.latLngToContainerPoint(m.p),w=m.a.querySelector('.g').offsetWidth/2+10,k=c.x>0&&c.x<innerWidth&&c.y>0&&c.y<innerHeight?Math.min(0,innerWidth-w-(c.x+m.v[0]-(m.kx||0))):0;if(Math.abs(k-(m.kx||0))>.5){m.kx=k;ka=true}});
  if(ka){var pn=map.getPane('mado');pn.classList.add('yo');put(now);clearTimeout(yoke.t);yoke.t=setTimeout(function(){pn.classList.remove('yo');yoke()},180)}
var G=[].slice.call(document.querySelectorAll('.grp')),P=L.DomUtil.getPosition,Q=G.map(function(g){return P(g)});
  M.forEach(function(m){if(!m.ln||!m.v)return;var p=P(m.e),x=m.v[0],y=m.v[1],n=m.v[2]||1,ux=x/n,uy=y/n,K=[],naka=false;
    Q.forEach(function(q){var a=q.x-p.x,b=q.y-p.y,s=a*ux+b*uy,h=29*29-(a*a+b*b-s*s);if(a*a+b*b<40*40)naka=true;if(h>0&&s>-29&&s<n+29)K.push([s-Math.sqrt(h),s+Math.sqrt(h)])});
    if(chika&&m.t){K.push([0,m.k==='kawagoe'?73:14]);naka=true}   /* 同じ場所の印に、線の先が重ならない */
    var c=K.map(function(k){var a=Math.max(0,k[0]).toFixed(1)+'px',b=Math.max(0,k[1]).toFixed(1)+'px';return'linear-gradient(90deg,#000 '+a+',transparent '+a+',transparent '+b+',#000 '+b+')'}).join(',');
    m.ln.style.webkitMaskImage=m.ln.style.maskImage=c;m.pt.style.opacity=naka?0:1});
  var B=[].map.call(document.querySelectorAll('#bJapan,#qwMapB'),function(e){return e.getBoundingClientRect()}).filter(function(r){return r.width});
  /* 窓の名前が題やほかの窓にかかる時は空いている側へ、窓そのものが題や釦にかかる時は薄くする */
  var A=B.concat([].map.call(document.querySelectorAll('.hd h1,.hd p,#qgBar button'),function(e){if(getComputedStyle(e).display==='none'||+getComputedStyle(e).opacity<.1)return null;var g=document.createRange();g.selectNodeContents(e);return e.tagName==='BUTTON'?e.getBoundingClientRect():g.getBoundingClientRect()}).filter(function(r){return r&&r.width}));
  function au(r){return A.some(function(b){return Math.min(r.right,b.right)-Math.max(r.left,b.left)>-4&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>-4})}
  M.forEach(function(m){if(m.yose){m.e.dataset.s='u';m.yose=0}m.a.classList.toggle('ura',au(m.a.querySelector('.g').getBoundingClientRect()))});
  M.forEach(function(m){var b=m.a.querySelector('b');b.style.opacity='';if(m.e.dataset.s!=='u')return;
    function hita(){var r=b.getBoundingClientRect();return au(r)||M.some(function(n){return n!==m&&n.p&&[n.a.querySelector('.g'),n.a.querySelector('b')].some(function(e){var q=e.getBoundingClientRect();return Math.min(r.right,q.right)-Math.max(r.left,q.left)>-3&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>-3})})}
    if(!hita())return;m.yose=1;if(!['l','r','b'].some(function(s){m.e.dataset.s=s;return!hita()}))b.style.opacity=0});
  G.forEach(function(g){var r=g.getBoundingClientRect();g.style.opacity=B.some(function(b){return Math.min(r.right,b.right)-Math.max(r.left,b.left)>4&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>4})?.12:''})}
var yt=0;function mata(){cancelAnimationFrame(yt);yt=requestAnimationFrame(yoke)}
map.on('moveend resize',mata);new MutationObserver(mata).observe(map.getPane('markerPane'),{childList:true});
map.on('resize',function(){place()});place()})();
