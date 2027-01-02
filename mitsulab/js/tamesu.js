/* © mitsulab. 研究の三つの頁の「その場で試す」。計画の問いを、読む前に一度ためす。
   どれも説明のための模式で、実測のデータや録音は使わない。何も保存せず、どこにも送らない */
const R=document.querySelector('.tame');
if(R){
const $=q=>R.querySelector(q),$$=q=>[...R.querySelectorAll(q)],en=()=>document.documentElement.lang.startsWith('en'),T=(j,e)=>en()?e:j;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,out=$('output'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KURO='rgba(18,12,6,.72)',KIN='#ffe2a6',DAI='#ffab62',SIRO='#fff8e6';
/* 画の大きさに合わせて、くっきり描く */
const hiku=c=>{const r=c.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,c.clientWidth,c.clientHeight);x.lineCap=x.lineJoin='round';return[x,c.clientWidth,c.clientHeight]};
const sen=(x,w,q)=>{for(const[a,b]of[[w+3.5,KURO],[w,q]]){x.lineWidth=a;x.strokeStyle=b;x.stroke()}};
const ji=(x,t,X,Y,q=SIRO,px=15,al='left')=>{x.font=`600 ${px}px "Zen Kaku Gothic New",sans-serif`;x.textAlign=al;x.textBaseline='middle';x.lineWidth=4.5;x.strokeStyle='rgba(18,12,6,.82)';x.strokeText(t,X,Y);x.fillStyle=q;x.fillText(t,X,Y)};
/* 画の上を指す：指・マウスは触れた所、キーボードは矢印と Enter */
const sasu=(b,f)=>{const k=document.createElement('i');k.className='t-kasu';b.append(k);let p=[.5,.5];const oku=()=>{k.style.left=p[0]*100+'%';k.style.top=p[1]*100+'%'};oku();
 b.addEventListener('click',e=>{if(e.detail===0&&!e.clientX)f(...p);else{const r=b.getBoundingClientRect();b.classList.remove('kagi_');f(clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1))}});
 b.addEventListener('keydown',e=>{const m={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];if(!m)return;e.preventDefault();b.classList.add('kagi_');p=[clamp(p[0]+m[0],.02,.98),clamp(p[1]+m[1],.04,.96)];oku()});b.addEventListener('focus',()=>b.classList.add('kagi_'))};
let egaku=()=>{},kotoba=()=>{};

/* ── 知覚：同じ雨粒を、強さだけの音と、左右も移した音で ── */
if(R.dataset.t==='0'){
 const fig=$('.t-ha'),te=$('.t-te'),ue=te.querySelector('canvas'),nami=$('.t-nami'),B=$$('.conditions24 button'),DD=$$('.t-kurabe dd');
 const SAKI=0,NE=.9;                    /* 葉身の先と、つけ根（画の幅に対する割合） */
 let mode=0,shi=null,sashi=null,hazu=[null,null],ac=null,zu=null,mae=0,narenai=false;
 const atarashii=()=>{mae=mae?-mae:(Math.random()<.5?-1:1);const x=(SAKI+NE)/2+mae*(.13+Math.random()*.11),hh=x<.35?.12+(x-.2)*1.6:x<.5?.36+(x-.35)*.7:.45-(x-.5)*.3;return{x,y:.5+(Math.random()<.5?-1:1)*(.3+Math.random()*.42)*hh,s:.7+Math.random()*.3}};
 const pan=()=>mode?clamp((shi.x-(SAKI+NE)/2)/((NE-SAKI)/2)*1.6,-.95,.95):0;
 const narasu=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A){narenai=true;return}
  if(!ac){ac=new A();zu=ac.createBuffer(1,ac.sampleRate*.05|0,ac.sampleRate);const d=zu.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2}
  if(ac.state!=='running')ac.resume();
  const q=ac.currentTime+.01,g=ac.createGain(),v=.42*shi.s;let sue=ac.destination;
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan();p.connect(sue);sue=p}
  g.connect(sue);g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(v,q+.006);g.gain.exponentialRampToValueAtTime(.0006,q+.95);
  /* 当たる音と、葉のふるえ。高さはどちらの音でも同じ */
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),ng=ac.createGain();n.buffer=zu;f.type='lowpass';f.frequency.value=2600;ng.gain.value=.9;n.connect(f).connect(ng).connect(g);n.start(q);
  for(const[h,a]of[[196,.75],[412,.3],[655,.13]]){const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(h*1.05,q);o.frequency.exponentialRampToValueAtTime(h,q+.08);og.gain.value=a;o.connect(og).connect(g);o.start(q);o.stop(q+1)}
  n.onended=null};
 const osu=i=>{if(!shi||sashi){shi=atarashii();sashi=null}mode=i;narasu();B.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));fig.classList.remove('yure_');void fig.offsetWidth;fig.classList.add('yure_');kotoba();egaku()};
 B.forEach((b,i)=>b.onclick=()=>osu(i));
 sasu(te,(x,y)=>{if(!shi||sashi){osu(mode);return}sashi={x,y};const r=ue.clientHeight/ue.clientWidth,d=Math.hypot(x-shi.x,(y-shi.y)*r)/(NE-SAKI);hazu[mode]=Math.round(d*100);kotoba();egaku()});
 egaku=()=>{let[x,W,H]=hiku(ue);if(shi&&sashi){const a=[sashi.x*W,sashi.y*H],b=[shi.x*W,shi.y*H];x.setLineDash([2,8]);x.beginPath();x.moveTo(...a);x.lineTo(...b);sen(x,2.5,SIRO);x.setLineDash([]);
   x.beginPath();x.moveTo(a[0]-8,a[1]-8);x.lineTo(a[0]+8,a[1]+8);x.moveTo(a[0]+8,a[1]-8);x.lineTo(a[0]-8,a[1]+8);sen(x,3,SIRO);
   const r=Math.max(9,W*.017);x.save();x.shadowColor='rgba(8,20,4,.7)';x.shadowBlur=6;x.shadowOffsetY=3;const g=x.createRadialGradient(b[0]-r*.35,b[1]-r*.45,r*.1,b[0],b[1],r);g.addColorStop(0,'#ffffff');g.addColorStop(.25,'rgba(232,246,214,.85)');g.addColorStop(.7,'rgba(150,190,96,.75)');g.addColorStop(1,'rgba(236,250,214,.95)');x.fillStyle=g;x.beginPath();x.ellipse(b[0],b[1],r*1.06,r*.94,-.2,0,7);x.fill();x.restore();
   const u=a[1]<b[1]?-1:1,al=X=>X<84?'left':X>W-84?'right':'center',ax=X=>X<84?6:X>W-84?W-6:X;ji(x,T('指した所','You pointed'),ax(a[0]),clamp(a[1]+u*24,10,H-8),SIRO,15,al(a[0]));ji(x,T('落ちた所','It landed'),ax(b[0]),clamp(b[1]-u*(r+16),10,H-8),KIN,15,al(b[0]))}
  [x,W,H]=hiku(nami);const p=shi?pan():0,k=(p+1)/2*Math.PI/2,L=en()?86:70;[Math.cos(k),Math.sin(k)].forEach((m,i)=>{const y=H*(i?.75:.25);ji(x,i?T('右の耳','Right ear'):T('左の耳','Left ear'),0,y,SIRO,15);const A=shi?m*shi.s*H*.235:0;x.beginPath();for(let n=0;n<=420;n++){const t=n/420,v=t<.04?0:Math.exp(-(t-.04)*5.2)*Math.sin((t-.04)*190)*Math.min(1,(t-.04)*60);const X=L+(W-L-3)*t;n?x.lineTo(X,y-A*v):x.moveTo(X,y)}sen(x,2,i?DAI:KIN)});
  nami.setAttribute('aria-label',!shi?T('左の耳と右の耳に届く音の波。まだ鳴っていない。','Waves at the left and right ears. No sound yet.'):Math.abs(p)<.02?T('左の耳と右の耳に、同じ大きさの波。','Equal waves at both ears.'):p<0?T('左の耳の波が大きい。','The wave is larger at the left ear.'):T('右の耳の波が大きい。','The wave is larger at the right ear.'))};
 kotoba=()=>{const na=[T('強さだけの音','strength only'),T('左右も移した音','strength and left–right')];let t;
  if(!shi)t=T('葉のすぐ下の二つから、音をひとつ押してください。葉のどこかに、雨粒が落ちます。','Press one of the two sounds. A raindrop lands somewhere on the leaf.');
  else if(!sashi)t=T('雨粒は、葉のどこに落ちたでしょう。','Where on the leaf did the drop land? ')+T('思った所に触れてください。もう一度押すと、同じ雨粒をもう一度聴けます。','Touch the spot. Press again to hear the same drop.');
  else if(hazu[0]!==null&&hazu[1]!==null)t=T('強さだけの音には、場所の手がかりがありません。左右を移した音からは、左右をたどれます。けれど、葉の上のほうか下のほうかは、どちらの音にも入っていません。','Strength alone carries no clue to place. The second sound carries left and right, but neither sound says how high or low on the leaf the drop fell.')+(hazu[0]<=hazu[1]?T('一回だけなら、たまたま近くを指す事もあります。',' A single guess can land close by chance.'):'');
  else t=T(`ずれは、葉の長さの${hazu[mode]}％でした。つぎは「${na[1-mode]}」で、別の雨粒を聴いてみてください。`,`You were off by ${hazu[mode]}% of the leaf’s length. Now try another drop with “${na[1-mode]}”.`);
  out.textContent=t+(narenai?T('（この画面では音が出せません。下の波で試せます。）',' (Sound is unavailable here; use the waves below.)'):'');
  DD.forEach((d,i)=>{d.innerHTML=hazu[i]===null?'—':`<i style="width:${Math.min(100,hazu[i])*.7}%"></i><span>${T('葉の長さの','')}${hazu[i]}${T('％','% of leaf length')}</span>`})};
}

/* ── 意味：同じ石を、手記の前とあとで ── */
if(R.dataset.t==='1'){
 const nara=$('.t-narabi'),P=$$('.t-narabi>div'),TE=$$('.t-te'),tsugi=$('.t-tsugi'),mata=$('.t-mata'),W3=$$('.t-wake');let dan=0,wake=-1;const S=[[],[]];
 const SVG='http://www.w3.org/2000/svg';
 TE.forEach((b,i)=>sasu(b,(x,y)=>{if(dan===2||dan!==i)return;const k=S[i].findIndex(p=>Math.hypot((p[0]-x)*b.clientWidth,(p[1]-y)*b.clientHeight)<20);if(k>=0)S[i].splice(k,1);else{S[i].push([x,y]);if(S[i].length>3)S[i].shift()}kotoba();egaku()}));
 tsugi.onclick=()=>{dan++;kotoba();egaku();if(dan===1)TE[1].focus({preventScroll:true});else W3[0].focus({preventScroll:true})};
 mata.onclick=()=>{dan=0;wake=-1;S[0]=[];S[1]=[];kotoba();egaku();TE[0].focus({preventScroll:true})};
 W3.forEach((b,i)=>b.onclick=()=>{wake=i;kotoba()});
 egaku=()=>{P.forEach((p,i)=>p.hidden=dan<2&&dan!==i);nara.classList.toggle('futatsu_',dan===2);TE.forEach((b,i)=>{b.tabIndex=dan===2?-1:0;const s=b.querySelector('svg');s.replaceChildren();const w=b.clientWidth,h=b.clientHeight;s.setAttribute('viewBox',`0 0 ${w} ${h}`);for(const[x,y]of S[i]){const X=x*w,Y=y*h,e=document.createElementNS(SVG,'path');e.setAttribute('d',i?`M${X} ${Y-12}L${X+12} ${Y+9}L${X-12} ${Y+9}Z`:`M${X-10} ${Y}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z`);e.setAttribute('fill',i?DAI:KIN);e.setAttribute('stroke','#1a0f06');e.setAttribute('stroke-width','2.5');e.setAttribute('stroke-linejoin','round');s.append(e)}})};
 kotoba=()=>{const n=S[dan]?.length;tsugi.hidden=dan===2;tsugi.disabled=!n;tsugi.textContent=dan?T('前とあとを並べる','Compare before and after'):T('手記を読む','Read the journal');mata.hidden=dan<2;W3.forEach((b,i)=>{b.hidden=dan<2;b.setAttribute('aria-pressed',String(i===wake));b.style.borderBottomWidth=i===wake?'5px':''});
  const s='<b>'+T('<span>「木陰の石に腰かけて、</span><span>風を待った。」</span>','“I sat on a stone in the shade and waited for the wind.”')+'</b><br>';
  out.innerHTML=dan===0?(n?T(`印は${n}つ。三つまで付けられます。付けおえたら、手記を読んでください。`,`${n} of up to three marks. When you are ready, read the journal.`):T('石の並びを見て、気づいた所に触れてください。三つまで印が付きます。','Look at the stones and touch what you notice. Up to three marks.')):
  dan===1?s+T('旅人の手記です（この頁のための創作）。同じ石をもう一度見て、いま気づく所に触れてください。','A traveller’s journal, written as fiction for this page. Look at the same stones again and touch what you notice now.'):
  wake<0?T('石は、同じ一枚の画です。印の場所は、動いたでしょうか。あとの印は、どちらから来た物でしょう。','Both pictures are identical. Did your marks move? Where did the later ones come from?'):
  [T('石の形は、読む前から同じでした。言葉が、目の行く先を変えたのかもしれません。はじめの印と見くらべてください。','The shape was there before you read. The words may have changed where you looked. Compare your first marks.'),T('それは、画には写っていない物です。誰かがここで休んだかどうかは、石の形だけからは分かりません。','That is not in the picture. The stone’s shape alone cannot tell us whether anyone rested here.'),T('見た事と、読んだ事。その出どころを後から分けられるかは、この研究で確かめたい事のひとつです。','Whether people can later separate what they saw from what they read is one thing this study would test.')][wake]};
}

/* ── 関係：雨と土の湿り。遅れを合わせ、別の雨の日を予測する ── */
if(R.dataset.t==='2'){
 const te=$('.t-sen'),c=te.querySelector('canvas'),tsugi=$('.t-tsugi'),DD=$$('.t-kurabe dd'),DL=$('.t-kurabe');
 /* 時刻はすべて説明用の仮の数。a〜b＝雨の時間、u＝強さ、m0＝はじめの湿り、w＝湿り始め、k＝見せておく所まで */
 const HI=[{a:3,b:6.5,u:.55,m0:.2,m1:.62,w:9,k:24},{a:4,b:7,u:1,m0:.2,m1:.82,w:7.5,k:6},{a:3,b:6.5,u:.55,m0:.5,m1:.86,w:5.5,k:4.5}];
 let hi=0,mi=false,t=HI[0].a,ugo=false,oku=0,raf=0;const yoso=[null,null,null];
 const ame=(d,h)=>h<=d.a||h>=d.b?0:d.u*Math.sin((h-d.a)/(d.b-d.a)*Math.PI)**.8;
 const sm=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
 const shime=(d,h)=>d.m0+(d.m1-d.m0)*(h<d.w?0:sm((h-d.w)/3.2+.05)-sm(.05))-(h>d.w+5?(h-d.w-5)*.008:0);
 /* 土の線が読めるよう、画の中の穴は、となりの土でうめて使う */
 const ume=i=>{const c=document.createElement('canvas'),q=document.createElement('canvas');c.width=1280;c.height=760;q.width=360;q.height=210;const x=c.getContext('2d'),y=q.getContext('2d');x.drawImage(i,0,0,1280,760);y.drawImage(i,590,540,360,210,0,0,360,210);y.globalCompositeOperation='destination-in';y.setTransform(180,0,0,105,180,105);const g=y.createRadialGradient(0,0,0,0,0,1);g.addColorStop(.82,'#000');g.addColorStop(1,'transparent');y.fillStyle=g;y.fillRect(-1,-1,2,2);x.drawImage(q,210,530);return c};
 const im=new Image(),nu=new Image();let E=null,N=null;im.onload=()=>{E=ume(im);egaku()};nu.onload=()=>{N=ume(nu);egaku()};im.src='/mitsulab/hp/img/kenkyu/kan_y.webp?v=1227a';nu.src='/mitsulab/hp/img/kenkyu/kan_w.webp?v=1227a';
 const jikan=v=>T(`${v}時間`,`${v} h`),okure=()=>Math.round((t-HI[hi].a)*2)/2;
 const PL=14,PR=14,G=356/760;
 egaku=()=>{const[x,W,H]=hiku(c),d=HI[hi],X=h=>PL+(W-PL-PR)*h/24;const iw=1280,ih=760,s=Math.max(W/iw,H/ih),ox=(W-iw*s)*.62,oy=(H-ih*s)*.5,gy=oy+G*ih*s;
  x.fillStyle='#5a3c26';x.fillRect(0,0,W,H);if(E)x.drawImage(E,ox,oy,iw*s,ih*s);
  /* 線が読めるよう、地上の景色を雨の日の明るさに */
  x.globalCompositeOperation='multiply';x.fillStyle='rgb(128,128,122)';x.fillRect(0,0,W,gy);x.fillStyle='rgb(206,196,186)';x.fillRect(0,gy,W,H-gy);x.globalCompositeOperation='source-over';
  const jiku=H-20,sb=jiku-22,st=gy+52,Y=m=>sb-(sb-st)*m,ry=gy-8,rt=Math.max(34,gy*.2),Ya=v=>ry-(ry-rt)*v;
  const made=hi===0||oku>=1?24:d.k+(24-d.k)*oku;
  /* 土の湿り：線の下は、ぬれた土に */
  const sita=()=>{x.beginPath();for(let h=0;h<=made+.001;h+=.1){const a=X(h),b=Y(shime(d,h));h?x.lineTo(a,b):x.moveTo(a,b)}};
  if(N){x.save();sita();const mg=made<24?X(made):W;x.lineTo(mg,Y(shime(d,made)));x.lineTo(mg,sb+8);x.lineTo(0,sb+8);x.lineTo(0,Y(d.m0));x.closePath();x.clip();x.drawImage(N,ox,oy,iw*s,ih*s);x.fillStyle='rgba(36,18,6,.34)';x.fillRect(0,gy,W,H);x.restore()}
  sita();sen(x,3.5,DAI);
  if(made<24){x.setLineDash([1,9]);x.beginPath();x.moveTo(X(made),st-10);x.lineTo(X(made),sb+8);sen(x,2,SIRO);x.setLineDash([]);ji(x,T('ここまで','So far'),X(made)-8,st+2,SIRO,14,'right')}
  /* 雨 */
  x.save();x.beginPath();x.moveTo(X(d.a),ry);for(let h=d.a;h<=d.b+.001;h+=.05)x.lineTo(X(h),Ya(ame(d,h)));x.lineTo(X(d.b),ry);x.closePath();x.clip();x.strokeStyle='rgba(255,248,230,.5)';x.lineWidth=1.4;for(let a=X(d.a)-30;a<X(d.b)+30;a+=6){x.beginPath();x.moveTo(a+8,rt-4);x.lineTo(a,ry);x.stroke()}x.restore();
  x.beginPath();for(let h=0;h<=24.001;h+=.05){const b=Ya(ame(d,h));h?x.lineTo(X(h),b):x.moveTo(X(0),b)}sen(x,3,SIRO);
  ji(x,T('雨','Rain'),W-PR,ry-18,SIRO,17,'right');ji(x,T('根の深さの、土の湿り','Soil moisture'),W-PR,sb-6,DAI,15,'right');
  for(const h of[0,6,12,18,24])ji(x,T(h+'時','')+(en()?h+':00':''),X(h),jiku+4,SIRO,13.5,h?h===24?'right':'center':'left');
  /* 印：雨の始まりから、湿り始めまで */
  const px=X(t),by=gy+24;x.beginPath();x.moveTo(px,rt-6);x.lineTo(px,sb+8);sen(x,3,KIN);x.beginPath();x.moveTo(X(d.a),by-7);x.lineTo(X(d.a),by+7);x.moveTo(X(d.a),by);x.lineTo(px,by);sen(x,2.5,KIN);
  x.beginPath();x.moveTo(px-20,by);x.lineTo(px-7,by-11);x.lineTo(px-7,by+11);x.closePath();x.moveTo(px+20,by);x.lineTo(px+7,by-11);x.lineTo(px+7,by+11);x.closePath();x.lineWidth=4;x.strokeStyle=KURO;x.stroke();x.fillStyle=KIN;x.fill();
  ji(x,(hi?T('予想 ','Guess '):T('遅れ ','Lag '))+jikan(okure()),px+27>W-120?px-27:px+27,by,KIN,16,px+27>W-120?'right':'left');
  if(mi){const wx=X(d.w),wy=Y(d.m0);x.beginPath();x.moveTo(wx,wy-20);x.lineTo(wx-8,wy-34);x.lineTo(wx+8,wy-34);x.closePath();x.lineWidth=4;x.strokeStyle=KURO;x.stroke();x.fillStyle=DAI;x.fill()}
  te.setAttribute('aria-valuenow',okure());te.setAttribute('aria-valuetext',T(`雨の始まりから${okure()}時間後`,`${okure()} hours after the rain began`))};
 kotoba=()=>{const d=HI[hi],w=d.w-d.a,h=yoso[hi];tsugi.disabled=hi===0&&!ugo;
  tsugi.textContent=mi?(hi===2?T('はじめから','Start again'):T('つぎの雨の日へ','Next rainy day')):hi?T('土の線を見る','Show the soil line'):T('この遅れで、つぎの雨の日へ','Take this lag to the next rain');
  const hz=mi&&Math.abs(h-w),sa=hz===0?T('予想と重なりました。','It matched your guess.'):T(`予想との外れは、${jikan(hz)}。`,`Your guess was off by ${hz} h.`);
  out.textContent=!mi?[T('一日目。矢印を右へ動かして、土の線が上がり始める所に合わせてください。','Day one. Slide the marker right to where the soil line starts to rise.'),T('二日目は、強い雨です。土の線は途中まで。印は、さっきの遅れの所にあります。湿り始めると思う所へ動かしてください。','Day two: harder rain. The soil line stops partway. The marker sits at your lag from day one; move it to where you expect the soil to start wetting.'),T('三日目の雨は、一日目と同じ強さ。けれど、土は、はじめから湿っています。湿り始めは、いつでしょう。','Day three: the same rain as day one, but the soil is already moist. When will it start to get wetter?')][hi]:
   hi===1?T(`湿り始めは、雨の始まりから${jikan(w)}後。`,`Wetting began ${w} h after the rain did. `)+sa+T('雨が強いと、水が早く下りる事があります。',' Harder rain can move down sooner.'):
   T(`湿り始めは、雨の始まりから${jikan(w)}後。`,`Wetting began ${w} h after the rain did. `)+sa+T('同じ雨でも、土の湿りで遅れは変わります。二本の線がつながって見えても、つぎが当たるとは限りません。外れた所に、つぎに見る物があります。',' The same rain can take a different time in moist soil. Seeing a link is not yet being able to predict. A miss shows what to look at next.');
  DL.style.visibility=yoso[0]===null?'hidden':'visible';DD.forEach((e,i)=>{const o=HI[i].w-HI[i].a;e.textContent=i===0?(yoso[0]===null?'—':T(`合わせた遅れ ${jikan(yoso[0])}`,`Lag you set: ${yoso[0]} h`)):yoso[i]===null||(i===hi&&!mi)?'—':T(`予想 ${jikan(yoso[i])}／線では ${jikan(o)}`,`Guess ${yoso[i]} h / line ${o} h`)})};
 const ugokasu=h=>{if(mi)return;t=clamp(Math.round(h*2)/2,HI[hi].a,23);ugo=ugo||t>HI[hi].a;kotoba();egaku()};
 const at=e=>{const r=te.getBoundingClientRect();ugokasu((e.clientX-r.left-PL)/(r.width-PL-PR)*24)};
 te.addEventListener('pointerdown',e=>{if(e.button)return;try{te.setPointerCapture(e.pointerId)}catch{}at(e)});te.addEventListener('pointermove',e=>{if(e.buttons)at(e)});
 te.addEventListener('keydown',e=>{const m={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5,PageUp:3,PageDown:-3}[e.key];if(e.key==='Home'||m){e.preventDefault();ugokasu(m?t+m:0)}});
 tsugi.onclick=()=>{cancelAnimationFrame(raf);if(hi===0){yoso[0]=okure();hi=1;t=HI[1].a+yoso[0];oku=0}
  else if(!mi){yoso[hi]=okure();mi=true;if(still)oku=1;else{const s=performance.now();const f=n=>{oku=clamp((n-s)/650,.02,1);egaku();if(oku<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}}
  else if(hi===1){hi=2;mi=false;oku=0;t=HI[2].a+yoso[0]}
  else{hi=0;mi=false;oku=0;ugo=false;t=HI[0].a;yoso.fill(null)}kotoba();egaku()};
}
const zenbu=()=>{kotoba();egaku()};zenbu();
new ResizeObserver(()=>egaku()).observe($('.t-fig'));
new MutationObserver(zenbu).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.fonts?.ready.then(()=>egaku());
}
