/* © mitsulab. 札の画に映っているこびっとの居場所。動画の時刻（秒）ごとに測った値から、いまの場所を返す。
   [だれ, 横, たて, 背の高さ]（札の画の幅・高さを 1 とした割合。場所は体のまん中）。動く子は [時刻, 横, たて] の列か、時刻の式 */
const mo=(x,a)=>((x%a)+a)%a,gyoretsu=d=>t=>[mo(.785+.1277*t+d+.25,1.5)-.25,.553];
const H={
 omiya:[['aoi',[[0,.405,.53],[1,.41,.515],[3,.46,.505],[6,.475,.503],[9,.41,.525],[10,.405,.53]],.135,0,.09],['hachi',[[0,.63,.46],[2,.61,.425],[3,.61,.413],[4,.64,.398],[5,.655,.398],[6,.67,.413],[7,.695,.443],[8,.705,.447],[10,.63,.46]],.065,0,.1]],
 kawagoe:[['mimi',[[0,.415,.52],[1,.435,.515],[3,.505,.505],[4,.525,.503],[6,.525,.505],[7,.47,.51],[8,.45,.515],[9,.415,.52],[10,.415,.52]],.135,0,.12],['inu',[[.0,.582,.532],[3.0,.633,.501],[6.0,.636,.501],[7.0,.599,.499],[9.0,.56,.516],[10,.582,.532]],.1,0,.085]],
 shibuya:[['ame',[[.0,.394,.549],[1.0,.412,.545],[2.0,.46,.532],[4.0,.517,.52],[6.0,.512,.52],[8.0,.439,.539],[9.0,.417,.543],[9.5,.394,.549]],.1,0,.1],['koumori',[[0,.65,.402],[1,.625,.388],[2,.59,.35],[3,.585,.346],[4,.665,.339],[6,.72,.339],[7,.725,.38],[8,.73,.39],[9.5,.65,.402]],.095,0,.125]],
 kochojima:[['aoi',[[.0,.396,.525],[1.0,.388,.519],[2.0,.419,.508],[4.0,.444,.498],[7.0,.451,.502],[10,.396,.525]],.135,0,.095],['mimi',[[.0,.622,.522],[6.0,.61,.503],[9.0,.625,.522],[10,.622,.522]],.145,0,.12]],
 museum:[['fumi',[[0,.29,.565],[1,.325,.56],[2,.4,.555],[3,.45,.55],[5,.46,.55],[6,.455,.55],[8,.37,.56],[9,.295,.565],[10,.29,.565]],.17,0,.125],['katari',[[.0,.69,.536],[5.0,.69,.539],[6.0,.738,.534],[7.0,.74,.534],[8.0,.729,.534],[9.0,.746,.534],[10,.69,.536]],.165,0,.115],['hachi',[[.0,.585,.235],[1.0,.595,.215],[2.0,.631,.19],[3.0,.645,.181],[4.0,.578,.177],[5.0,.542,.173],[6.0,.516,.2],[7.0,.478,.235],[8.0,.491,.244],[9.0,.556,.233],[10,.585,.235]],.055,0,.07]],
 listen:[['mimi',[[.0,.403,.505],[3.0,.408,.505],[4.0,.372,.505],[9.0,.381,.507],[10,.403,.505]],.195,0,.19],['kaeru',[[.0,.818,.573],[1.0,.787,.56],[3.0,.647,.546],[6.0,.647,.548],[7.0,.697,.592],[9.0,.825,.61],[10,.818,.573]],.18,0,.19]],
 oto:[['mimi',[[0,.235,.54],[1,.415,.54],[2,.425,.54],[4,.385,.54],[5,.335,.54],[6,.235,.54],[7,.215,.54],[8,.235,.54]],.17,0,.115],['nae',[[.0,.676,.551],[1.0,.727,.561],[2.0,.727,.561],[3.0,.721,.543],[5.0,.671,.541],[6.0,.636,.553],[7.0,.646,.553],[8,.676,.551]],.145,0,.21]],
 yose:[['aoi',[[.0,.49,.531],[4.0,.49,.531],[6.0,.518,.531],[9.0,.507,.527],[10,.49,.531]],.155,0,.125],['hachi',[[.0,.761,.409],[2.0,.8,.361],[3.0,.782,.353],[4.0,.741,.339],[5.0,.718,.326],[6.0,.726,.359],[7.0,.712,.395],[8.0,.707,.405],[10,.761,.409]],.09,0,.13]],
 rokuon:[['mimi',[[0,.357,.515]],.17,0,.145],['koumori',[[0,.645,.515]],.17,0,.14]],
 amaoto_kasa:[['mimi',[[0,.338,.515]],.17,0,.165],['koumori',[[0,.647,.495]],.15,0,.135],['ame',[[0,.833,.503]],.085,0,.095],['kaeru',[[.0,.859,.592],[1.0,.759,.577],[2.0,.658,.59],[3.0,.545,.596],[4.0,.548,.596],[5.0,.622,.588],[6.0,.757,.575],[7.0,.851,.588],[8,.859,.592]],.085,0,.13]],
 ws_machi:[['ame',gyoretsu(0),.14,0,.125],['nae',gyoretsu(.215),.14,0,.16],['toki',gyoretsu(.445),.16,0,.11],['akari',gyoretsu(-.49),.125,0,.11],['inu',gyoretsu(-.265),.135,0,.18]],
 ws_oyako:[['toki',[[0,.358,.502]],.195,0,.155],['nae',[[0,.708,.522]],.155,0,.205]],
 ws_otona:[['megane',[[0,.465,.532]],.155,0,.11],['kaze',[[0,.758,.545]],.18,0,.155]],
 sei_web:[['katari',[[.0,.336,.404],[8.0,.353,.404],[8.5,.336,.404]],.1,0,.085]],
 sei_map:[['katari',[[0,.48,.47],[2,.50,.47],[3.4,.54,.44],[5.4,.54,.44],[6.4,.44,.43],[8.5,.48,.47]],.24],['fumi',[[0,.66,.46],[2,.66,.46],[3.4,.31,.44],[5.4,.31,.44],[6.4,.27,.43],[8.5,.66,.46]],.22],['mimi',[[0,.33,.46],[2,.33,.46],[3.4,.75,.44],[5.4,.75,.44],[6.4,.60,.43],[8.5,.33,.46]],.22]],
 sei_line:[['nae',[[0,.20,.15],[8,.20,.15]],.22],['katari',[[0,.72,.15],[8,.72,.15]],.22],['akari',[[0,.24,.45],[8,.24,.45]],.22],['yuzu',[[0,.72,.45],[8,.72,.45]],.22]],
 sei_otehon:[['nae',[[0,.20,.42],[3,.22,.42],[4,.24,.36],[9,.24,.36],[10,.17,.45],[15.9,.17,.45]],.24],['katari',[[0,.47,.36],[3,.47,.36],[4,.68,.40],[9,.68,.40],[10,.49,.38],[15.9,.49,.38]],.26]],
 sei_town:[['katari',[[0,.88,.50],[8.5,.88,.50]],.11]],
 game_dare:[['koumori',[[0,.27,.20],[4.8,.27,.20]],.16],['inu',[[0,.17,.47],[4.8,.17,.43]],.19],['mimi',[[0,.37,.46],[4.8,.37,.42]],.28],['kaeru',[[0,.65,.54],[4.8,.65,.51]],.15],['ame',[[0,.80,.45],[4.8,.80,.43]],.17]],
 game_daruma:[['kaeru',[[0,.50,.24]],.11,[.50,.28]],['inu',[[0,.66,.165]],.15,[.665,.21]],['koumori',[[0,.50,.51]],.21,[.49,.53]]],
 game_kage:[['akari',[[0,.385,.57]],.12,[.39,.50]],['kaeru',[[0,.51,.53]],.08,[.51,.475]],['kinoko',[[0,.61,.47]],.09,[.61,.43]],['inu',[[0,.73,.42]],.10,[.725,.37]],['yuzu',[[0,.82,.38]],.08,[.82,.34]]]};
const aru=(r,t)=>{if(typeof r==='function')return r(t);if(r.length<2)return r[0].slice(-2);let i=0;while(i<r.length-2&&t>=r[i+1][0])i++;const a=r[i],b=r[i+1],e=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e]};
const L=[...document.querySelectorAll('.fudas .fuda .ga,.sakus .saku_ga,.asobi .ga_,.km-m figure')].map((e,i)=>{const g=e.querySelector('img'),n=(g?.getAttribute('src')||'').match(/(\w+)\.webp/)?.[1];return H[n]&&{e,g,i,a:e.closest('a'),v:e.querySelector('video'),L:H[n]}}).filter(Boolean);
/* いま画面に見えている札の、こびっと。形は fureru.js の minna と同じ */
export const fudaKo=()=>{const o=[];for(const q of L){const r=q.e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)continue;const v=q.v?.classList.contains('on')?q.v:null,m=v||q.g,b=m.getBoundingClientRect(),w=v?v.videoWidth:m.naturalWidth,h=v?v.videoHeight:m.naturalHeight;if(!w||!b.width)continue;
 /* 画は、札いっぱいに（はみ出す所は切って）入っている */const k=Math.max(b.width/w,b.height/h),s=m.pos_||=getComputedStyle(m).objectPosition.split(' ').map(parseFloat),X=b.left+(b.width-w*k)*(s[0]||0)/100,Y=b.top+(b.height-h*k)*(s[1]||0)/100,sp=w/h<.7,t=v?v.currentTime:0;
 q.L.forEach(([n,p,se,ps,ww],j)=>{let[x,y]=ps&&sp?ps:aru(p,t);if(sp&&!ps)x=.5+(x-.5)*1.125;const cx=X+x*w*k,cy=Y+y*h*k,hh=se*h*k/2;if(cx<r.left+2||cx>r.right-2||cy<r.top||cy>r.bottom)return;o.push({k:n,e:q.a,ga:q.e,ba:'v',key:'v'+q.i+'_'+j,x:cx,y:cy+hh,ue:cy-hh,shita:cy+hh,w:ww?ww*w*k/2:Math.max(hh*.72,10),d:0})})}return o};
/* 世界が変わると、札の画も、触れた所から、その子の色に */
const ma=new Map;let ima=null;
export const fudaIro=(k,o,IRO,still)=>{const moto=ima;ima=k;for(const q of L){const a=q.e,old=ma.get(a);if(old){ma.delete(a);for(const i of old){i.style.opacity='0';setTimeout(()=>i.remove(),420)}}if(!k)continue;const r=a.getBoundingClientRect();
  const x=o?o.x-r.left:r.width/2,y=o?(o.shita+o.ue)/2-r.top:r.height/2,cx=Math.min(r.width,Math.max(0,x)),cy=Math.min(r.height,Math.max(0,y)),R=Math.hypot(Math.max(cx,r.width-cx),Math.max(cy,r.height-cy))+4,mie=r.bottom>-60&&r.top<innerHeight+60,F=[];
  for(const[b,c]of IRO[k]){const i=document.createElement('i');i.className='fk_';i.style.cssText=`mix-blend-mode:${b};background:${c}`;a.append(i);F.push(i);if(!still&&mie)i.animate([{clipPath:`circle(6px at ${cx}px ${cy}px)`},{clipPath:`circle(${R}px at ${cx}px ${cy}px)`}],{duration:620,delay:o?.ga===a?0:Math.min(260,Math.hypot(x-cx,y-cy)*.35),easing:'cubic-bezier(.3,.1,.35,1)',fill:'backwards'})}
  ma.set(a,F)}return moto};

/* 観測：札の上と左のふちに目盛り。映っている子の横とたての位置を、目盛りの上の印がなぞり、通った道が点で残る。
   印の場所は、上の表（動画から測った値）そのもの */
export const hakaru=still=>{const C=L.filter(q=>q.L!==H.sei_line).map(q=>{const c=document.createElement('canvas');c.className='fh_';c.setAttribute('aria-hidden','true');q.e.append(c);return q.c={c,x:c.getContext('2d'),q,on:0,t0:0,M:new Map}});
 const io=new IntersectionObserver(l=>{for(const{target:e,isIntersecting:s}of l){const c=C.find(c=>c.c===e);c.on=s;if(s){c.t0=performance.now();c.M.clear();c.kaita=0}}},{threshold:.25});C.forEach(c=>io.observe(c.c));
 const IRO_='#fff8e8',ea=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);let mae=0;
 const kaku=n=>{const K=fudaKo();for(const o of C){if(!o.on||still&&o.kaita)continue;const r=o.c.getBoundingClientRect(),W=r.width,Hh=r.height,d=Math.min(2,devicePixelRatio||1);if(!W)continue;const pw=Math.round(W*d),ph=Math.round(Hh*d);if(o.c.width!==pw||o.c.height!==ph){o.c.width=pw;o.c.height=ph}const x=o.x;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,Hh);x.strokeStyle=x.fillStyle=IRO_;x.shadowColor='#14100acc';x.shadowBlur=2;
   const F=o.q.e.parentElement.getBoundingClientRect(),ox=Math.max(0,F.left-r.left),oy=Math.max(0,F.top-r.top),t=still?9:(n-o.t0)/1000,e=ea(t/1.1),hi=Hh*.52,ko=K.filter(k=>k.ga===o.q.e),dx=W/30;
   /* 目盛りが、角からのびる */x.globalAlpha=.62;x.lineWidth=1;x.beginPath();for(let i=1;i*dx<W*e-2;i++){const X=Math.round(i*dx)+.5;x.moveTo(X+ox,oy);x.lineTo(X+ox,oy+(i%5?4:8))}for(let i=1;i*dx<hi*e;i++){const Y=Math.round(i*dx)+.5;x.moveTo(ox,Y+oy);x.lineTo(ox+(i%5?4:8),Y+oy)}x.stroke();
   /* 読みとりの線が、一度だけ、上から下へ */if(t<1.3&&!still){const y=hi*1.1*ea(t/1.3);x.globalAlpha=.75*(1-t/1.3);x.fillRect(0,y,W,1)}
   const a=ea((t-.55)/.5);if(a<=0)continue;for(const k of ko){const X=k.x-r.left,Y=(k.ue+k.shita)/2-r.top,h=(k.shita-k.ue)/2+3,b=k.w+3+(1-a)*14,l=Math.max(4,h*.3);if(X<0||X>W)continue;
    const m=o.M.get(k.key)||o.M.set(k.key,[]).get(k.key),z=m.at(-1);if(z&&Math.hypot(z[0]-X,z[1]-Y)>W*.09)m.length=0;if(!still&&(!z||n-z[2]>130)){m.push([X,Y+h-4,n]);if(m.length>26)m.shift()}
    /* 通った道 */m.forEach((p,i)=>{const s=(i+1)/m.length;if(Math.hypot(p[0]-X,p[1]-(Y+h-4))<3)return;x.globalAlpha=a*.8*s;x.fillRect(p[0]-.9,p[1]-.9,1.8,1.8)});
    /* 四すみの印 */x.globalAlpha=a*.9;x.lineWidth=1.25;x.beginPath();for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]]){x.moveTo(X+u*b,Y+v*h-v*l);x.lineTo(X+u*b,Y+v*h);x.lineTo(X+u*b-u*l,Y+v*h)}x.stroke();
    /* 目盛りの上の、いまの位置 */x.globalAlpha=a;x.beginPath();x.moveTo(X-3.5,oy);x.lineTo(X+3.5,oy);x.lineTo(X,oy+11);x.fill();x.beginPath();x.moveTo(ox,Y-3.5);x.lineTo(ox,Y+3.5);x.lineTo(ox+11,Y);x.fill()}
   o.kaita=1}};
 const wa=n=>{requestAnimationFrame(wa);if(document.hidden||n-mae<30||n<(window.__HIKAE||0))return;mae=n;if(C.some(c=>c.on))kaku(n)};requestAnimationFrame(wa)};
