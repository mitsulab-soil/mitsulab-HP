/* © mitsulab. こびっとの町：写実の町角に、こびっとが暮らす。歩き、立ちどまり、感じたことをことばにする。
   だれが何を言うかは KOTOBA（ひとりごと）と KAIWA（かけあい）。さわると、とんで、つぎのひとことを言う（2026-12-27 本人） */
import{dai,Hito,kaku,still,clamp}from'./kobito-hp.js?v=1227x';
const $=s=>document.querySelector(s),B=$('#machi28'),R=Math.random,eng=()=>document.documentElement.lang==='en'?1:0;
/* 町：画の大きさ・画の寄せ・地平の高さ・歩ける所 [奥y,左,右, 手前y,左,右]・手前での背の高さ（画の高さに対する割合）・影の向き・明るさ */
const BA={
 omiya:{s:[2160,1350],ox:.5,yh:.50,ji:[[.66,.38,.66,.965,.05,.92]],h:.25,ka:-1,ex:1.02,iru:['mimi','inu','megane','ame','gen','kaeru','kaze','hachi','aoi']},
 kawagoe:{s:[1920,1080],ox:.82,yh:.585,ji:[[.73,.75,.91,.965,.40,.95]],h:.245,ka:-.4,ex:.98,iru:['akari','toki','mayu','nae','gen','tonbo','mimi','tanuki']},
 shibuya:{s:[1920,1080],ox:.5,yh:.565,ji:[[.70,.16,.84,.965,.06,.94]],h:.235,ka:.5,ex:.94,iru:['megane','kaze','inu','aoi','ame','nae','mimi','konomi']},
 kochojima:{s:[1920,1080],ox:.80,yh:.46,ji:[[.70,.69,.80,.965,.63,.92]],h:.245,ka:.5,ex:1.06,iru:['aoi','kame','fushi','mimi','chou','kaeru','tane','yuzu']}};
const TOBI={hachi:.62,tonbo:.75,chou:.6,koumori:.95};
/* ひとりごと：[どの町でも…]、町ごと */
const KOTOBA={
 mimi:{_:[['幹に耳をつけると、\n枝のゆれがきこえる。','Ear to the trunk,\nI can hear the branches sway.'],['しーっ。いま、\n葉っぱがしゃべった。','Shh. A leaf\njust spoke.'],['静かな音にも、\n大きさがある。','Even quiet sounds\ncome in sizes.']],shibuya:[['いっせいに、\n足音の雨。','A sudden rain\nof footsteps.']],kochojima:[['波の音、\nひとつも同じじゃない。','No two waves\nsound the same.']],kawagoe:[['下駄の音、\nしたかと思った。','I thought I heard\nwooden sandals.']]},
 megane:{_:[['ぼくに見えない色が、\nまだまだある。','There are still colours\nI cannot see.'],['近づくと、\nざらざらが見えてくる。','Up close,\nthe roughness appears.']],omiya:[['ミツバチには、この朱色が\n暗く見えるんだって。','To a honeybee,\nthis red looks dark.']],shibuya:[['あの画面のなかにも、\n木がある。','There are trees\ninside that screen, too.']]},
 inu:{_:[['くんくん。さっき、\nだれか通った。','Sniff. Someone\npassed by just now.'],['ここ、きのうの\nにおいもする。','I can smell\nyesterday here.'],['わん。','Woof.']],shibuya:[['千人ぶんの、\nにおいの道。','A trail made of\na thousand scents.']]},
 ame:{omiya:[['土のにおい。\n雨、くるかも。','The smell of soil.\nMaybe rain.']],_:[['水たまりは、\n空のかけら。','A puddle is\na piece of sky.'],['しずくって、\n落ちる前がいちばん丸い。','A drop feels roundest\njust before it falls.']],shibuya:[['かさの花、\n咲かないかな。','I wish umbrellas\nwould bloom.']]},
 gen:{_:[['この石、すわると\nちょうどいい。','This stone is\njust right for sitting.'],['よいしょ。\nきょうも、いい重さ。','Heave-ho.\nA good weight today.']],kawagoe:[['腰かけ、\nあいてるよ。','The bench\nis free.']]},
 kaeru:{_:[['じめっ。\nいい日だ。','Damp.\nA good day.'],['動いた！\n……葉っぱか。','It moved!\n…Oh, a leaf.'],['ぴょん。','Hop.']],kochojima:[['この水、\nしょっぱい！','This water\nis salty!']]},
 kaze:{_:[['いま、\n風がまがった。','The wind\njust turned.'],['風は見えない。\n葉っぱが教えてくれる。','You can’t see wind.\nLeaves tell you.']],shibuya:[['ビルのあいだは、\n風が早足。','Between towers,\nthe wind walks fast.']]},
 hachi:{_:[['花、どこ？','Flowers? Where?'],['あっちから、\nあまいにおい。','Something sweet,\nover there.'],['ぶーん。','Bzzz.']]},
 aoi:{_:[['道のふちを、\n線でなぞってみた。','I traced the edge\nof the path.'],['きれい、は\nまだ数えられない。','I still can’t count\n“beautiful”.'],['となりに立つと、\nちがう景色になる。','Standing beside you,\nthe view changes.']],shibuya:[['信号が変わる。\n町が、息をする。','The light changes.\nThe town breathes.']],kochojima:[['ここは、\nだれの夢だろう。','Whose dream\nis this?']]},
 akari:{_:[['影が、ちょっと\nのびた気がする。','I think the shadow\ngrew a little.'],['暗いところにも、\n色はあるよ。','Dark places\nhave colours, too.']],kawagoe:[['格子が、光を\nしましまにする。','The lattice turns\nlight into stripes.']]},
 toki:{_:[['この道、\n何人歩いたんだろう。','How many people\nhave walked here?'],['むかしの音は、\nどこへ行ったのかな。','Where did the\nold sounds go?']],kawagoe:[['土の道だったころの\n話、してあげようか。','Shall I tell you about\nwhen this was a dirt road?']]},
 mayu:{_:[['ひつじは、\nいそがない。','Sheep\ndon’t hurry.'],['ねむい……。','Sleepy…']],kawagoe:[['のれんが、\nふくらんだ。','The shop curtain\npuffed up.']]},
 nae:{_:[['すきまから、\n草。えらい。','Grass in the gap.\nWell done.'],['この葉っぱ、\n持ってかえっていい？','May I take\nthis leaf home?']]},
 tonbo:{_:[['とまるところ、\nさがし中。','Looking for\na place to land.'],['うしろも、\nだいたい見えてる。','I can see behind me,\nmostly.']]},
 tanuki:{_:[['いま、人のふり\nしてる。','I’m pretending\nto be human.'],['ばれてない、\nばれてない。','Nobody’s noticed.\nNobody.']]},
 koumori:{_:[['声を出すと、\nかたちが返ってくる。','I call out,\nand shapes come back.'],['ガラスの壁は、\nつるんと返る。','Glass walls\necho smoothly.']]},
 konomi:{_:[['あの人、くつひも\nほどけてるよ。','That person’s shoelace\nis undone.'],['だれかが笑うと、\n空気がゆれる。','When someone laughs,\nthe air moves.']]},
 kame:{_:[['いそがない、\nいそがない。','No hurry,\nno hurry.'],['きょうは、\n三歩すすんだ。','Three steps\ntoday.']]},
 fushi:{_:[['この板、もとは\n一本の木。','These planks\nwere once a tree.'],['年輪は、\n木の日記。','Rings are\na tree’s diary.']]},
 chou:{_:[['ひらり。','Flutter.'],['わたしが夢？\nあなたが夢？','Am I the dream?\nOr are you?']]},
 tane:{_:[['わあ、\nぜんぶ海だ！','Wow,\nit’s all sea!'],['足あと、\nいちばんのり！','First footprints!']]},
 yuzu:{_:[['にゃあ。','Meow.'],['ひなたは、\nわたしの席。','The sunny spot\nis my seat.']]}};
/* かけあい：[言う子, ことば, 答える子, ことば, 答える子のしぐさ, 町（なければどこでも）] */
const KAIWA=[
 ['mimi',['いま、木が鳴ったよ。','The tree just hummed.'],'inu',['ぼくにも、きこえた！','I heard it, too!'],'tobu','omiya'],
 ['megane',['この赤、見える？','Can you see this red?'],'inu',['ぼくには、\nくすんだ黄色。','To me it’s\na dull yellow.'],'aizu','omiya'],
 ['ame',['雨のにおい、しない？','Do you smell rain?'],'kaeru',['やったー！','Hooray!'],'banzai'],
 ['aoi',['いまの気持ち、\n数字にできなかった。','I couldn’t turn\nthat feeling into numbers.'],'gen',['じゃあ、\nそのままで。','Then leave it\nas it is.'],'tefuri'],
 ['aoi',['いまの気持ち、\n数字にできなかった。','I couldn’t turn\nthat feeling into numbers.'],'konomi',['じゃあ、\nそのままで。','Then leave it\nas it is.'],'tefuri'],
 ['aoi',['いまの気持ち、\n数字にできなかった。','I couldn’t turn\nthat feeling into numbers.'],'kame',['じゃあ、\nそのままで。','Then leave it\nas it is.'],'tatsu'],
 ['kaze',['葉っぱ、くるよ！','Leaf incoming!'],'mimi',['かさっ、だって。','It went “crackle”.'],'odoru'],
 ['akari',['影が、ひとつ多い。','There’s one shadow\ntoo many.'],'tanuki',['……ぎくっ。','…Gulp.'],'tobu'],
 ['toki',['ここ、むかしは\n土の道だったんだ。','This used to be\na dirt road.'],'nae',['だから草が、\nおぼえてるんだ。','So the grass\nstill remembers.'],'aizu','kawagoe'],
 ['nae',['ねえ、いっしょに\n歩こう。','Hey, let’s\nwalk together.'],'mayu',['……めえ。','…Baa.'],'tatsu'],
 ['megane',['青になった！','It’s green!'],'konomi',['みんなで、\nわたろう。','Let’s all\ncross.'],'banzai','shibuya'],
 ['konomi',['あの人、いま\n空を見たよ。','That person just\nlooked at the sky.'],'aoi',['じゃあ、\nわたしも見る。','Then I’ll\nlook, too.'],'bonyari'],
 ['ame',['おはよう、って言ったら、\n気づいてくれた。','I said good morning,\nand someone noticed.'],'mimi',['いい朝だね。','What a good\nmorning.'],'odoru'],
 ['tane',['舟、だれのかな。','Whose boat\nis it?'],'kame',['まってる人の。','Someone who\nis waiting.'],'tatsu'],
 ['fushi',['板の下で、\n水がわらってる。','The water is laughing\nunder the planks.'],'mimi',['ちゃぷ、ちゃぷ。','Lap, lap.'],'odoru'],
 ['chou',['ひらり。','Flutter.'],'yuzu',['……むずむず。','…Itching to pounce.'],'nozoku']];
const TACHI=['tatsu','tatsu','nozoku','aizu','bonyari','tefuri','suwaru','tenohira'];
let ima='omiya',L=[],W=1,H=1,m=0;
/* 画の割合→画面の位置（画は枠いっぱい・はみ出しは切れる） */
let gap28=82;
const utsu=b=>{const s=Math.max(W/b.s[0],H/b.s[1]);return{s,x0:(W-b.s[0]*s)*b.ox,y0:H-b.s[1]*s,w:b.s[0]*s,h:b.s[1]*s}};
const doko=(b,j,v,u)=>{const e=utsu(b),soko=Math.min(j[3],(H-gap28-e.y0)/e.h),y0=Math.min(j[0],soko-.08),y=y0+(soko-y0)*v;v=clamp((y-j[0])/(j[3]-j[0]),0,1);const a=e.x0+e.w*(j[1]+(j[4]-j[1])*v),c=e.x0+e.w*(j[2]+(j[5]-j[2])*v),o=e.h*b.h*(y-b.yh)/(j[3]-b.yh),l=Math.max(a,o*.4),r=Math.min(c,W-o*.4);return{x:l+(r-l)*u,y:e.y0+e.h*y,H:o,ok:r>l+20}};
class Ko28{
 constructor(k,i,n){const b=BA[ima];this.k=k;let js=b.ji.map((j,q)=>[q,doko(b,j,.6,.5).ok]).filter(q=>q[1]).map(q=>q[0]);this.j=js.length>1&&i%2?js[1]:js[0]??0;this.v=(i*.618+.18)%1;this.g=((i+.5)/n+(R()-.5)*.08);this.yaw=(R()-.5);this.mu=null;this.a='tatsu';this.te=.6+R()*4;this.h=new Hito(k,.05,[{t:0,p:[0,0],yaw:0}]);this.ph=R();this.t0=0;this.n=R()*3|0;this.up=TOBI[k]||0;this.oki();this.h.step=(t,dt)=>this.step(t,dt)}
 oki(){const b=BA[ima],d=doko(b,b.ji[this.j],this.v,this.g);this.X=d.x;this.Y=d.y;this.H=d.H;const z=this.v*3.4,f=(12-z)/12;const h=this.h;h.z=z;h.x=(d.x-W/2)/100*f;h.y=(H-d.y+this.up*b.h*H*.9*(d.H/(b.h*H))+(this.up?Math.sin(performance.now()/420+this.ph*9)*d.H*.05:0))/100*f;h.u=d.H/2600*f}
 kimeru(t){/* つぎに何をするか */if(R()<.58&&!this.hanasu){this.mu=[clamp(this.v+(R()-.5)*.7,0,1),clamp(this.g+(R()-.5)*.5,.03,.97)];this.a='aruku'}else{this.mu=null;this.a=TACHI[R()*TACHI.length|0];this.muki=(R()-.5)*1.5;this.te=t+2.2+R()*3.4;this.t0=t}}
 step(t,dt){let a=this.a,w=this.muki||0,q=t-this.t0;
  if(this.han&&t<this.han[1]){a=this.han[0];w=this.han[2];q=t-this.han[3]}
  else{this.han=null;if(this.mu){const p=[this.X,this.Y],o=this.v,g=this.g,dx=(this.mu[1]-g),dv=(this.mu[0]-o),b=BA[ima],e=doko(b,b.ji[this.j],this.mu[0],this.mu[1]),l=Math.hypot(e.x-this.X,(e.y-this.Y)*2.2);if(l<4){this.mu=null;this.a=TACHI[R()*TACHI.length|0];this.t0=t;this.te=t+1.6+R()*3;this.muki=(R()-.5)}else{const s=Math.min(1,this.H*(this.up?1.1:.62)*dt/l);this.v+=dv*s;this.g+=dx*s;w=Math.atan2(e.x-this.X,(e.y-this.Y)*2.6);this.ph+=dt*(this.h.ko.kind==='hito'?1.25:1.5)}}else if(t>this.te)this.kimeru(t)}
  if(this.up)a='kakeru';let d=w-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*Math.min(1,dt*6);this.h.yaw=this.yaw;for(const o of L)if(o!==this&&!o.up&&!this.up&&Math.abs(o.Y-this.Y)<this.H*.26&&Math.abs(o.X-this.X)<this.H*.62)this.g=clamp(this.g+(this.X>=o.X?1:-1)*dt*.09,.02,.98);this.oki();this.h.ko.pose(dt,a,a==='aruku'||this.up?t:q,this.ph,0);const p=this.h.ko.Q.head;if(p&&this.uta>t){p.r[0]+=(-.36-p.r[0])*.3;p.r[1]+=.05*Math.sin(t*4)}}
 suru(a,ms,yaw){const t=D.t;this.han=[a,t+ms,yaw??0,t]}
}
const kage=d=>{const x=d.x,r=d.r;x.save();x.globalCompositeOperation='destination-over';for(const q of L){const s=q.H*r*(q.up?.6:1),b=BA[ima];x.save();x.translate(q.X*r+b.ka*s*.12,q.Y*r-s*.01);x.scale(1,.24);for(const[p,k,c]of[[.27,0,.5],[.5,b.ka*.22,.24]]){const g=x.createRadialGradient(k*s,0,0,k*s,0,p*s);g.addColorStop(0,`rgba(12,16,26,${q.up?c*.45:c})`);g.addColorStop(1,'rgba(12,16,26,0)');x.fillStyle=g;x.beginPath();x.arc(k*s,0,p*s,0,7);x.fill()}x.restore()}x.restore()};
const narabe=()=>{const b=BA[ima],n=Math.min(W<700?5:W<1100?6:8,ima==='kawagoe'?6:ima==='kochojima'?5:8),l=b.iru.slice(0,n);L=l.map((k,i)=>new Ko28(k,(i*3+1)%n,n));return L.map(q=>q.h)};
let D={t:0};
D=dai(B,'inset:0;width:100%;height:100%;z-index:2',(w,h)=>{gap28=matchMedia('(max-height:520px) and (orientation:landscape)').matches?Math.min(86,$('.sita').offsetHeight+11):w<=700?152:w<1020?104:82;const kae=!L.length||m!==ima;W=w;H=h;m=ima;const l=kae?narabe():(L.forEach(q=>q.oki()),L.map(q=>q.h));return{cam:[w/2,h,1200,0],Z:12,al:0,ex:BA[ima].ex,L:l,ato:kage}});
/* ── ことば */
const F=[];let tsugi=.4,saigo='';const oto=$('#koe28');
const iu=(q,s,ms)=>{const o=F.find(f=>f.q===q);if(o)kesu(o);while(F.length>=(W<700?2:4))kesu(F[0]);const e=document.createElement('p');e.className='fuki';e.textContent=s[eng()];oto.append(e);const f={q,e,x:null,w:e.offsetWidth,h:e.offsetHeight,t:performance.now()+(ms||2600+s[0].length*95)};F.push(f);q.hanasu=1;for(const z of F)oku(z);requestAnimationFrame(()=>e.classList.add('on'))};
const kesu=f=>{const i=F.indexOf(f);if(i<0)return;F.splice(i,1);f.q.hanasu=0;f.e.classList.remove('on');setTimeout(()=>f.e.remove(),220)};
const oku=f=>{const q=f.q,top=q.Y-q.H*(q.up?q.up*.9+.72:1.06);let x=clamp(q.X-f.w*.36,10,W-f.w-10),ue=x<mo.offsetLeft+mo.offsetWidth+10?mb():76,y=Math.max(ue,top-f.h-14);// Preserve the air above nearby wings and faces too.
const roof=k=>k.Y-k.H*(k.up?k.up*.9+.83:1.06)-10;
for(const k of L)if(k.X+k.H*.22>x&&k.X-k.H*.22<x+f.w)y=Math.max(ue,Math.min(y,roof(k)-f.h));
// Reserve space above the older reading when there is room for both.
if(W<=700||H<550){
 const n=F.at(-1),old=F.at(-2),limit=Math.min(...L.map(roof),H-gap28);
 const nx=clamp(n.q.X-n.w*.36,10,W-n.w-10);
 const sharedTop=Math.max(ue,nx<mo.offsetLeft+mo.offsetWidth+10?mb():76);
 const floor=old?limit-n.h-old.h-12:0;
 if(f!==n){
  const crowded=f!==old||floor<sharedTop;
  f.e.style.visibility=crowded?'hidden':'';
  if(crowded)return;
  y=clamp(y,sharedTop+n.h+12,limit-f.h);
 }else f.e.style.visibility='';
}else f.e.style.visibility='';
for(const g of F){if(g===f)break;if(g.e.style.visibility==='hidden')continue;if(g.x!=null&&x<g.x+g.w+6&&x+f.w+6>g.x&&y<g.y+g.h+6&&y+f.h+6>g.y)y=Math.max(ue,g.y-f.h-10)}f.x=x;f.y=y;f.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;f.e.style.setProperty('--o',clamp(q.X-x,18,f.w-18).toFixed(0)+'px')};
const mo=$('.mo'),mb=()=>mo.offsetTop+mo.offsetHeight+4;
const muku=(a,b)=>Math.atan2(b.X-a.X,60);
const hitori=q=>{const k=KOTOBA[q.k];if(!k)return;const l=[...(k[ima]||[]),...k._],s=l[q.n++%l.length];if(s[0]===saigo&&l.length>1)return hitori(q);saigo=s[0];iu(q,s);return 1};
/* 鼻歌：ひとりが空を見上げて口ずさみ、歩きだす。となりの子が、ひとりずつ加わる。旋律は自分たちのもの（js の RITSU） */
let utau=9;const UTA=[['♪','♪'],['ふん ふふん ♪','Hm hm-hmm ♪'],['ら ら らん ♪','La la-la ♪'],['♪ ♪','♪ ♪'],['てく てく ♪','Step, step ♪']];
const uta=()=>{const c=L.filter(q=>!q.up).sort((a,b)=>a.X-b.X);if(c.length<2)return 1;const n=Math.min(W<700?2:4,c.length),i=R()*(c.length-n+1)|0,g=c.slice(i,i+n),w=ima,mk=g[0].g>.45?-1:1;if(mk>0)g.reverse();naru();
 g.forEach((q,j)=>setTimeout(()=>{if(w!==ima||!L.includes(q))return;q.han=null;q.uta=D.t+11-j*1.5;q.mu=[clamp(.5+(R()-.5)*.3,0,1),clamp(q.g+mk*.36,.04,.96)];q.a='aruku';iu(q,UTA[j?(j+(R()*3|0))%5:1],j?2600:3600)},j*1500));return n*1.5+4.5};
const shaberu=()=>{if(--utau<0){utau=8+R()*5|0;return uta()}const id=k=>L.find(q=>q.k===k&&!q.hanasu);if(R()<.5){const c=KAIWA.filter(k=>(!k[5]||k[5]===ima)&&k[1][0]!==saigo&&id(k[0])&&id(k[2]));if(c.length){const k=c[R()*c.length|0],a=id(k[0]),b=id(k[2]);saigo=k[1][0];a.suru('aizu',2.2,muku(a,b));b.suru('tatsu',1.7,muku(b,a));iu(a,k[1],4600);const w=ima;setTimeout(()=>{if(w!==ima||!L.includes(b))return;b.suru(k[4],2.6,muku(b,a)*.5);iu(b,k[3],3400)},1700);return 4.4}}
 const c=L.filter(q=>!q.hanasu);if(!c.length)return 1;const q=c[R()*c.length|0];if(hitori(q))q.suru(['nozoku','aizu','bonyari','tenohira','tobu'][R()*5|0],2.4,(R()-.5)*.6);return 1.9+R()*1.3};
let mae=performance.now();const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.1,(n-mae)/1000);mae=n;if(document.hidden||!D.on)return;for(const f of[...F]){if(n>f.t)kesu(f);else oku(f)}if((tsugi-=dt)<0)tsugi=shaberu()};requestAnimationFrame(loop);
/* 音：はじめは切。押すと、鼻歌のときだけ口笛がきこえる。五音の短い旋律は mitsulab の書きおろし */
let ac=null,on=false;const RITSU=[[0,1],[4,.5],[2,.5],[7,1.5],[9,.5],[4,1],[2,1],[-3,.5],[0,.5],[2,1.5],[4,.5],[0,2]];
const naru=()=>{if(!on||!ac)return;let t=ac.currentTime+.08;const o=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),g=ac.createGain(),k=.36,f=n=>880*2**(n/12);o.type='sine';v.frequency.value=5.4;vg.gain.value=9;v.connect(vg).connect(o.frequency);o.connect(g).connect(ac.destination);g.gain.value=0;o.frequency.value=f(0);const t0=t;for(const[n,l]of RITSU){o.frequency.setTargetAtTime(f(n),t,.022);g.gain.setTargetAtTime(.05,t,.03);g.gain.setTargetAtTime(.006,t+l*k*.8,.05);t+=l*k}g.gain.setTargetAtTime(0,t,.08);o.start(t0);v.start(t0);o.stop(t+.6);v.stop(t+.6)};
const ob=$('#oto28');ob.addEventListener('click',()=>{on=!on;ob.setAttribute('aria-pressed',on);if(on){ac||=new(window.AudioContext||window.webkitAudioContext)();ac.resume();for(const f of[...F])kesu(f);utau=8;tsugi=uta()}else if(ac)ac.suspend()});
/* さわる */
const sagasu=e=>{const o=B.getBoundingClientRect(),x=e.clientX-o.left,y=e.clientY-o.top;return L.filter(q=>{const t=q.Y-q.H*q.up*.9;return Math.abs(x-q.X)<Math.max(24,q.H*.34)&&y<t+12&&y>t-Math.max(48,q.H*1.05)}).sort((a,b)=>b.Y-a.Y)[0]};
B.addEventListener('click',e=>{if(e.target.closest('a,button'))return;const q=sagasu(e);if(!q)return;q.suru('tobu',1.1,0);hitori(q);tsugi=Math.max(tsugi,1.6);for(const z of L)if(z!==q&&Math.abs(z.X-q.X)<q.H*2)setTimeout(()=>z.suru('tefuri',1.4,muku(z,q)),260)});
B.addEventListener('pointermove',e=>{B.style.cursor=sagasu(e)?'pointer':''},{passive:true});
/* 町をかえる */
const kaeru=k=>{if(k===ima)return;ima=k;for(const f of[...F])kesu(f);for(const e of document.querySelectorAll('.ba28 img'))e.classList.toggle('on',e.dataset.b===k);for(const b of document.querySelectorAll('[data-ba]'))b.setAttribute('aria-pressed',b.dataset.ba===k);const a=$('#iku28'),b=document.querySelector(`[data-ba=${k}]`);a.href=b.dataset.h;$('#na28').textContent=b.textContent;D.nao();for(const q of L)q.suru(R()<.5?'tefuri':'tobu',1.2,0);if(still)kaku(D);tsugi=.25};
for(const b of document.querySelectorAll('[data-ba]'))b.addEventListener('click',()=>kaeru(b.dataset.ba));
addEventListener('lang28',()=>{for(const f of[...F])kesu(f);$('#na28').textContent=document.querySelector(`[data-ba=${ima}]`).textContent;tsugi=.2});
dispatchEvent(new Event('lang28'));
window.M28={uta,get L(){return L},D,kaeru,F};
