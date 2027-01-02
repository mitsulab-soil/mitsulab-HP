/* もりのまち：触りかたと画面のボタン（町そのものは machi.js） */
window.ASOBI=()=>{'use strict';const M=window.MACHI,$=s=>document.querySelector(s),cv=$('#machi'),fk=$('#fuki'),tb=$('#tebiki'),nb=$('#narabi');if(!M)return;
let mode='te',oku=null,tbt;const say=(t,ms=0)=>{tb.textContent=t;clearTimeout(tbt);if(ms)tbt=setTimeout(()=>tb.textContent='',ms)};
/* ふきだし */
const F=[];M.when('iu',(o,t,ms)=>{const old=F.findIndex(f=>f.o===o);if(old>=0){F[old].b.remove();F.splice(old,1)}if(F.length>(innerWidth<760?2:4))F.shift().b.remove();const b=document.createElement('b');b.textContent=t;fk.append(b);F.push({o,b,t:ms/1000,w:b.offsetWidth})});
M.when('koma',dt=>{for(let i=F.length;i--;){const f=F[i];f.t-=dt;if(f.t<=0){f.b.remove();F.splice(i,1);continue}const p=M.toScreen(f.o.x,f.o.y+f.o.tall+3,f.o.z);f.b.style.transform=`translate(${Math.min(innerWidth-f.w-8,Math.max(8,p.x-f.w/2))}px,${Math.max(64,p.y-44)}px)`;f.b.style.visibility=p.ok&&p.x>-20&&p.x<innerWidth+20&&p.y>0&&p.y<innerHeight?'':'hidden'}});
/* 話しかけると、その子が案内する図鑑を紹介する */
const HON={tsugi:['first','はじめまして図鑑'],gen:['jobs','おしごと図鑑'],shizuku:['goodbye','さよなら図鑑'],toki:['forgotten','わすれもの図鑑'],konomi:['bando','ばんどう札所図鑑'],uro:['saikoku','さいこく札所図鑑'],nae:['today','きょうは図鑑'],fushi:['chichibu','ちちぶ札所図鑑'],tane:['year','ことしは図鑑']},sk=$('#shoukai');let skt;
const kakusu=()=>{if(sk.matches(':hover,:focus')){skt=setTimeout(kakusu,3000);return}sk.hidden=true};const shoukai=k=>{clearTimeout(skt);const h=HON[k];if(!h){sk.hidden=true;return}sk.href=h[0]+'.html#read';sk.textContent='';const i=new Image(44,62),t=document.createElement('span'),s=document.createElement('small'),y=document.createElement('b');i.src='/mitsulab/img/zukan/'+h[0]+'.webp';i.alt='';s.textContent=M.names[k][0]+'が案内する本';y.textContent='ためし読み　→';t.append(s,h[1]);sk.append(i,t,y);sk.hidden=false;skt=setTimeout(kakusu,9000)};
/* スタンプ */
const ST=[['osu','なかまに話しかける'],['zenin','十二の、みんなと話す'],['hanasu','持ち上げて、おろす'],['oyatsu','おやつをあげる'],['tama','ボールで遊ぶ'],['yobu','みんなを集める'],['oku','もしもを、ひとつ置く'],['oku5','五つ置いて、町を育てる'],['noru','バスに乗る'],['yoru','夜の町を見る'],['michi','道がつながる'],['ie','家が建つ']];
let sv={s:{},h:{},m:[]};try{sv=Object.assign(sv,JSON.parse(localStorage.getItem('mori-machi')||'{}'))}catch(e){}const save=()=>{try{localStorage.setItem('mori-machi',JSON.stringify(sv))}catch(e){}};
const cho=()=>{$('#cho b').textContent=ST.filter(s=>sv.s[s[0]]).length;$('#hon ol').innerHTML=ST.map(([k,t])=>`<li class="${sv.s[k]?'ok':''}">${t}${sv.s[k]?'<span style="position:absolute;clip-path:inset(50%)">（できた）</span>':''}</li>`).join('')};
const osu=k=>{if(sv.s[k])return;sv.s[k]=1;save();cho();const t=ST.find(s=>s[0]===k);say('スタンプ：'+t[1],2600);[660,880,1100].forEach((f,i)=>setTimeout(()=>M.nara(f,.16),i*110))};
M.when('osu',o=>{shoukai(o.k);sv.h[o.k]=1;save();osu('osu');if(M.ORD.every(k=>sv.h[k]))osu('zenin')});for(const k of['hanasu','oyatsu','tama','yobu','michi','ie'])M.when(k,()=>osu(k));
let yomi=false;M.when('oku',l=>{if(yomi)return;sv.m=l.map(m=>[m.id,+m.x.toFixed(1),+m.z.toFixed(1),+m.ry.toFixed(2)]);save();if(l.length)osu('oku');if(l.length>=5)osu('oku5')});M.when('dame',()=>say('ここには置けません。草の上を選んでください',2200));
const hon=$('#hon');$('#cho').onclick=()=>hon.showModal();hon.onclick=e=>{if(e.target===hon||e.target.closest('.tojiru'))hon.close()};
/* 道具えらび */
const IC={},TE={te:'なかまを押すと返事、つまむと持ち上がります',nakama:'会いたいなかまを選んでください',oyatsu:'好きな場所を押すと、おやつが落ちます',tama:'好きな場所を押すと、ボールが弾みます',yobu:'集まる場所を押してください',oku:'置くものを選んで、草の上を押してください'};
M.when('icon',()=>{for(const[k,p]of[['nakama','n_tane_head'],['oyatsu','d_cake'],['tama','tama'],['yobu','lantern'],['oku','house']])IC[k]=M.icon(p);for(const k of M.ORD)IC['n_'+k]=M.icon('n_'+k+'_head');for(const k in M.OKU)IC['o_'+k]=M.icon(M.OKU[k][0])});
const navi=[...document.querySelectorAll('.shita nav button')];
function erabu(m){sk.hidden=true;mode=m;oku=null;navi.forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===m));cv.classList.toggle('oku',m!=='te'&&m!=='nakama');nb.hidden=!(m==='nakama'||m==='oku');nb.textContent='';if(m!=='nakama')hanareru();say(TE[m],m==='te'?4200:0);
 if(m==='nakama')for(const k of M.ORD){const b=document.createElement('button');b.type='button';b.append(IC['n_'+k],M.names[k][0]);b.onclick=()=>tsuku(k,b);nb.append(b)}
 if(m==='oku'){for(const k in M.OKU){const b=document.createElement('button');b.type='button';b.append(IC['o_'+k],M.OKU[k][2]);b.setAttribute('aria-pressed','false');b.onclick=()=>{oku=k;nb.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));say(M.OKU[k][2]+'を置く場所を押してください')};nb.append(b)}const u=document.createElement('button');u.type='button';u.className='moji';u.textContent='ひとつ戻す';u.onclick=()=>M.modosu();nb.append(u);nb.children[0].click()}}
navi.forEach(b=>b.onclick=()=>erabu(mode===b.dataset.a?'te':b.dataset.a));
function hanareru(){if(!M.tsuku)return;M.tsuku=null;M.noru=false;M.G.d=Math.max(M.G.d,300);M.G.p=.8;nb.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed','false'))}
function tsuku(k,b){const o=M.ko(k);nb.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));M.tsuku=o;M.noru=!!o.noru;M.G.d=(o.noru?150:105)*Math.min(1.5,M.kyori());M.G.p=o.noru?.42:.5;shoukai(k);if(o.noru)osu('noru');say(o.name+(o.noru?'の運転で、町をひとまわり':'についていきます'),2800)}
/* 指とマウス */
const P=new Map;let g=null,two=null;const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const p=xy(e);P.set(e.pointerId,p);if(P.size===2){if(g?.o)M.hanasu(g.o);g=null;const[a,b]=[...P.values()];two={d:Math.hypot(a[0]-b[0],a[1]-b[1]),a:Math.atan2(b[1]-a[1],b[0]-a[0]),y:(a[1]+b[1])/2,D:M.G.d,Y:M.G.yaw,p:M.G.p};return}
 if(P.size>2)return;g={p0:p,p,who:mode==='te'||mode==='nakama'?M.dare(...p):null,rot:e.button===2||e.shiftKey,mv:false,at:M.jimen(...p),Y:M.G.yaw,pp:M.G.p}});
cv.addEventListener('pointermove',e=>{const p=xy(e);if(!P.has(e.pointerId)){if(mode==='te'||mode==='nakama')cv.classList.toggle('hito',!!M.dare(...p));return}P.set(e.pointerId,p);
 if(two&&P.size>=2){const[a,b]=[...P.values()];let t=Math.atan2(b[1]-a[1],b[0]-a[0])-two.a;t=((t+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;M.G.d=two.D*two.d/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]));M.G.yaw=two.Y+t;M.G.p=two.p+((a[1]+b[1])/2-two.y)*.004;return}
 if(!g)return;if(!g.mv&&Math.hypot(p[0]-g.p0[0],p[1]-g.p0[1])<7)return;
 if(!g.mv){g.mv=true;if(g.who&&!g.rot){g.o=g.who;M.tsukamu(g.o);cv.classList.add('motsu')}else if(M.tsuku&&!g.rot){hanareru();g.at=M.jimen(...g.p0)}}
 if(g.rot){M.G.yaw=g.Y-(p[0]-g.p0[0])*.006;M.G.p=g.pp+(p[1]-g.p0[1])*.004;return}
 if(g.o){g.p=p;return}const q=M.jimen(...p);if(q&&g.at){const dx=Math.max(-60,Math.min(60,g.at[0]-q[0])),dz=Math.max(-60,Math.min(60,g.at[1]-q[1]));M.G.x+=dx;M.G.z+=dz;M.V.x=M.G.x;M.V.z=M.G.z;M.cam.position.x+=dx;M.cam.position.z+=dz;M.cam.updateMatrixWorld()}});
const ue=e=>{const p=P.get(e.pointerId);P.delete(e.pointerId);if(two){if(P.size<2)two=null;g=null;return}if(!g)return;const k=g;g=null;cv.classList.remove('motsu');if(k.o){M.hanasu(k.o);return}if(k.mv||!p||e.type==='pointercancel'||k.rot)return;
 if(k.who)return M.osu(k.who);const q=k.at;if(!q||Math.abs(q[0])>160||Math.abs(q[1])>110)return;if(mode==='oyatsu')M.oyatsu(...q);if(mode==='tama')M.tama(...q);if(mode==='yobu'){M.yobu(...q);erabu('te');say('')}if(mode==='oku'&&oku)M.oku(oku,q[0],q[1],Math.round((M.V.yaw)/(Math.PI/2))*Math.PI/2)};cv.addEventListener('pointerup',ue);cv.addEventListener('pointercancel',ue);
M.when('koma',dt=>{if(!g?.o)return;const o=g.o;o.y+=(24-o.y)*Math.min(1,dt*10);const q=M.jimen(g.p[0],g.p[1],o.y+o.tall*.6);if(q){const k=Math.min(1,dt*18);o.x+=(Math.max(-160,Math.min(160,q[0]))-o.x)*k;o.z+=(Math.max(-110,Math.min(110,q[1]))-o.z)*k;o.wyaw=M.V.yaw}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey)M.G.d*=Math.exp(e.deltaY*.01);else M.G.d*=Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022)},{passive:false});
const ZEN=()=>{hanareru();M.fly(0,8,560*M.kyori(),.38,.8)},UG={in:()=>M.G.d*=.72,out:()=>M.G.d*=1.38,hidari:()=>M.G.yaw-=.5,migi:()=>M.G.yaw+=.5,zen:ZEN};document.querySelectorAll('.yoko button').forEach(b=>b.onclick=()=>UG[b.dataset.m]());
cv.addEventListener('keydown',e=>{const s=M.G.d*.05,c=Math.cos(M.G.yaw),n=Math.sin(M.G.yaw),mv=(a,b)=>{hanareru();M.G.x+=(a*c+b*n)*s;M.G.z+=(-a*n+b*c)*s};const K={ArrowLeft:()=>mv(-1,0),ArrowRight:()=>mv(1,0),ArrowUp:()=>mv(0,-1),ArrowDown:()=>mv(0,1),'+':UG.in,';':UG.in,'=':UG.in,'-':UG.out,q:UG.hidari,e:UG.migi,0:ZEN};if(K[e.key]&&!e.metaKey&&!e.ctrlKey){e.preventDefault();K[e.key]()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!hon.open)erabu('te')});
/* 上のボタン */
let si=1;const so=$('#sora'),sora=i=>{si=i%4;M.sora(si);so.dataset.s=si;so.querySelector('span').textContent=M.SORA[si].n;so.setAttribute('aria-label','空の時間：'+M.SORA[si].n+'。押すと進みます');document.body.classList.toggle('yoru',si===3);if(si===3)osu('yoru')};so.onclick=()=>sora(si+1);
$('#oto').onclick=e=>{M.oto=!M.oto;e.currentTarget.textContent=M.oto?'音 入':'音 切';e.currentTarget.setAttribute('aria-pressed',M.oto);M.nara(660,.12)};$('#yasumi').onclick=e=>{M.yasumi=!M.yasumi;e.currentTarget.textContent=M.yasumi?'うごかす':'とめる';e.currentTarget.setAttribute('aria-pressed',M.yasumi)};
$('#shashin').onclick=()=>M.photo(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='もりのまち.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('いまの町を、写真に残しました',2600)});
cho();M.when('ready',()=>{navi.forEach(b=>b.firstElementChild.append(IC[b.dataset.a]));yomi=true;for(const m of(sv.m||[]).slice(0,60))if(M.OKU[m[0]])M.oku(...m,1);yomi=false;sora(1);M.V.d=M.G.d*1.35;say(TE.te,6000)});window.__asobi={erabu,sv}};
