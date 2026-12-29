/* トップの動き（2026-12-24）：頭の帯、見本の画面、図鑑の棚、動画。小人は nakama.js と koubou.js */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion: reduce)').matches,tate=matchMedia('(max-aspect-ratio:1/1)');
/* 頭の帯：扉を出たら、地をつける */
const tb=$('.tobira'),oriru=()=>document.body.classList.toggle('oritta',scrollY>Math.min(120,tb.offsetHeight*.2));addEventListener('scroll',oriru,{passive:true});oriru();

/* 動画：見えているあいだだけ動かす。「動画を止める」で全部止まる */
const V=new Map,B=$$('.tomeru');let tm=still;
const f=()=>{for(const[v,on]of V){if(on&&!tm&&!document.hidden){if(v.dataset.pc&&!v.src)v.src=tate.matches?v.dataset.sp:v.dataset.pc;v.play().then(()=>{const d=()=>v.classList.add('ugoku');v.requestVideoFrameCallback?v.requestVideoFrameCallback(d):d()}).catch(()=>{})}else v.pause()}
 document.dispatchEvent(new CustomEvent('tome',{detail:tm}));B.forEach(b=>{b.textContent=tm?'動画を動かす':'動画を止める';b.setAttribute('aria-pressed',tm)})};
const io=new IntersectionObserver(l=>{l.forEach(e=>V.set(e.target,e.isIntersecting));f()},{rootMargin:'120px'});
$$('.e>video,.gaku video,.shita-e video,.zk video').forEach(v=>{V.set(v,false);io.observe(v)});B.forEach(b=>b.onclick=()=>{tm=!tm;f()});document.addEventListener('visibilitychange',f);f();

/* 見本の画面：文字を選ぶと、みんなで画面を下ろして、替えて、また持ち上げる */
const MO=[['ayumu','shokudo-6','もしも、お店まで一緒に歩けたら。'],['tsumu','jinja-7','もしも、読むほどに、お社が建っていったら。'],['machi','fudosan-8','もしも、町ごと案内できたら。'],['doboku','doboku-3d','もしも、進むほど、道がのびていったら。'],['kenchiku','kenchiku-3d','もしも、五十年先の暮らしまで見えたら。'],['kosho','kosho-3d','もしも、本をひらくと、町がとびだしたら。']];
const mc=$('.mochi'),gk=$('.gaku'),bt=$$('.moods button'),mood=$('#mood'),proof=$('.proof'),sm=$('.sumaho');let st=2;
function erabu(){const[k,p,m]=MO[st],l=bt[st].getAttribute('aria-label').replace('　','　／　'),n=st;
 bt.forEach((b,i)=>b.setAttribute('aria-pressed',i===st));mood.innerHTML=tate.matches?`<b>${m.replace(/、/g,'、<wbr>')}</b>${l}`:`${m}<br>${l}`;proof.href=gk.href=`preview/${p}.html`;if(tate.matches)return;
 const pre=new Image;pre.onload=()=>{if(n!==st)return;const kae=()=>{if(n!==st)return;const im=$('img',gk),o=$('video',gk),v=o.cloneNode();v.className='';v.removeAttribute('src');v.dataset.pc=v.dataset.sp=`assets/moshi-${k}.mp4?v=k1228`;V.delete(o);io.unobserve(o);o.pause();o.replaceWith(v);im.src=pre.src;im.alt=l;V.set(v,false);io.observe(v)};mc._y&&mc._y.kaeru?mc._y.kaeru(kae):kae()};pre.src=`assets/moshi-${k}.webp?v=k1228`}
bt.forEach((b,i)=>b.onclick=()=>{if(tate.matches)return sm.iku(i);if(i===st)return;st=i;erabu()});
sm.addEventListener('ima',e=>{if(!tate.matches)return;st=e.detail;erabu();mc._y&&mc._y.hazumu&&mc._y.hazumu()});
tate.addEventListener('change',erabu);if(tate.matches)erabu();

/* 図鑑：表紙を選ぶと、その本の案内係が出てくる */
const HON=/*HON*/{"year":["ことしは図鑑","tane","タネ","その歳の自分に会えるのは、一生に一年だけ。","ねえねえ。じぶんの歳のページ、どこかな。",228,9459192,"0歳から100歳まで、ひとつの歳にひとつの島。左のページは、歳の数にまつわる六つのクエスト。右のページは、何をするか、どこで、いつの道しるべです。じぶんの歳をひらいたら、つぎは家族の歳へ。"],"today":["きょうは図鑑","nae","ナエ","今日の島には、今日しか行けない。","今日の日付と、誕生日。ふたつのページを見くらべてみて。",404,9459199,"1ページに、1日。日付の音や形、その日にあったことから、その日だけの遊びをひとつ見つけました。今日のページをひらいて、できたら下の線に一言。つぎは、好きな人の誕生日へ。"],"first":["はじめまして図鑑","tsugi","ツギ","ふとした瞬間の、ささいなやりとり","はじめまして。最初の一冊に、どうぞ。",42,9459201,"鏡の人、山を下ってくる人、先が見えない行列。ふとした瞬間にこぼれるひとことを、31の場面に描きました。大きな絵の中の言葉を読んで、下の紙の一言へ。"],"goodbye":["さよなら図鑑","shizuku","シズク","次に会うまでの、40の時間","残されたものや場所にも、目を向けてみてね。",50,9459205,"「じゃあ、また」から、つぎに会うまで。1秒、30秒、1か月、75年と、40の場面が短い順にならびます。左上が時間、絵の中が別れるときの言葉、下がまた会えたときの一言です。"],"jobs":["おしごと図鑑","gen","ゲン","三十の仕事の、朝と音とにおい","大工の朝は、何から始まると思う？",70,9459182,"大工、パン職人、電車の運転士、花火師。左のページは仕事の島、右のページはその仕事の一日。朝いちばんにすること、音、におい、道具を読みくらべて、「会えたら聞きたいこと」をさがしてください。"],"forgotten":["わすれもの図鑑","toki","トキ","保管庫の棚から、ひとこと","傘が一本、お迎えを待っています。",42,9459206,"折りたたみかさ、入れ歯、読みかけの本。忘れもの保管庫の棚にならぶ33の物たちが、一言ずつしゃべります。1ページに、ひとつ。左上の数字は、棚の番号です。"],"chichibu":["ちちぶ札所図鑑","fushi","フシ","三十四の寺と、言い伝え","参道から本堂まで、目で歩いてごらん。",42,9459211,"秩父の札所34か寺を、1ページに1か寺。境内を同じ角度から見下ろして、山や杉木立まで箱庭にしました。絵の中に見どころ、下の紙に、語りつがれてきた言い伝えをひとつ。"],"bando":["ばんどう札所図鑑","konomi","コノミ","三十三の寺と、言い伝え","アジサイの咲くお堂、見つけられるかしら。",42,9459213,"坂東の札所33か寺を、1ページに1か寺。苔の石段、岩のくぼみ、海の見えるお堂。境内を見下ろす箱庭の絵に、見どころと言い伝えをひとつずつそえました。"],"saikoku":["さいこく札所図鑑","uro","ウロ","三十三の寺と、言い伝え","階段の長さと、屋根の重なりを見くらべるのだよ。",42,9459218,"西国の札所33か寺を、1ページに1か寺。滝の音がするお寺、二百三十一段の石段。同じ角度の箱庭だから、屋根の重なりや階段の長さを見くらべられます。言い伝えもひとつずつ。"]}/*NOH*/,an=$('.annai');
/* 棚のうしろ：その本の物語のひとこま。押した本の分だけ読み、絵が出てから前の場面と入れ替える */
const zk=$('.zk'),SOKO={year:'bdd5da',today:'dce3ee',first:'eedfdb',goodbye:'cfdde6',jobs:'efe7c3',forgotten:'ddcdaf',chichibu:'dae6e4',bando:'dee6ee',saikoku:'dce6ee'};let zn='year';
const keshiki=k=>{if(k===zn)return;zn=k;const p=document.createElement('div'),im=new Image,v=document.createElement('video');p.className='koma';p.style.background='#'+SOKO[k];im.alt='';
 im.onload=()=>{if(zn!==k)return;v.muted=v.loop=v.playsInline=true;v.preload='none';v.dataset.pc=`hondana/${k}-pc.mp4`;v.dataset.sp=`hondana/${k}-sp.mp4`;p.append(im,v);const mae=$$('.koma',zk);zk.append(p);V.set(v,false);io.observe(v);
  hb.classList.remove('deta');hi=0;clearTimeout(ht);ht=setTimeout(hanasu,650);setTimeout(()=>mae.forEach(q=>{const o=$('video',q);V.delete(o);io.unobserve(o);o.pause();q.remove()}),700)};
 im.src=`hondana/${k}-${tate.matches?'sp':'pc'}.webp`};
tate.addEventListener('change',()=>{const k=zn;zn='';keshiki(k)});
/* 場面の吹き出し：そこにいるふたりが、かわるがわる話す。頭の場所は絵の中の割合で [せりふ, 横長の x,y（640×400）, 縦長の x,y（幅210）, 寄せる向き] */
const HITO={year:[['わあ、1の島だ！',429,241,85,213,-1],['つぎは、2の島まで。',457,235,112,208,1]],today:[['ふわあ。初あくび。',435,283,108,246,-1],['にゃあ。',481,301,143,259,1]],first:[['ことしも、きれいですね。',415,277,76,236,-1],['ええ、ほんとうに。',479,277,129,236,1]],goodbye:[['いってらっしゃい。',486,268,136,229,1],['いってきます！',379,257,47,217,-1]],jobs:[['しゅるしゅる、いい音だ。',424,289,83,244,-1],['木の、いいにおい。',558,276,189,235,1]],forgotten:[['おむかえ、まだかなあ。',440,241,101,208,1],['おあずかり中です。',327,298,13,250,-1]],chichibu:[['ゆっくり、おまいり。',386,291,49,248,-1],['もみじが、きれいね。',436,287,91,247,1]],bando:[['あじさいが、満開よ。',388,300,50,257,-1],['いいながめです。',446,207,110,195,1]],saikoku:[['滝の音が、するのだよ。',420,299,76,268,-1],['ほんとだ、ざあざあ。',468,317,109,280,1]]};
const hb=document.createElement('p');hb.className='hitokoto';hb.setAttribute('aria-hidden','true');zk.after(hb);let hi=0,hm=false,ht=0;
const oku=()=>{const[t,x,y,p,q,d]=HITO[zn][hi%2],W=zk.clientWidth,H=zk.clientHeight,sp=tate.matches,k=sp?W/210:Math.max(W/640,H/400),X=sp?p*k:W-(640-x)*k,Y=sp?q*k:H-(400-y)*k;hb.textContent=t;const w=hb.offsetWidth,h=hb.offsetHeight,r=zk.getBoundingClientRect(),a=an.getBoundingClientRect(),ya=Y-h-14,hidari=!sp&&a.top-r.top<ya+h&&a.bottom-r.top>ya?a.right-r.left+12:10,c=Math.max(hidari+w/2,Math.min(W-10-w/2,X+d*w*.3));
 /* 顔から離れすぎるときと、説明の札にかかるときは出さない */
 const dame=Math.abs(c-X)>w/2-8||(sp&&ya+h>a.top-r.top);hb.style.transform=`translate(${(c-w/2).toFixed(1)}px,${ya.toFixed(1)}px)`;hb.style.setProperty('--o',(X-c+w/2).toFixed(1)+'px');hb.classList.toggle('deta',!dame)};
const hanasu=()=>{clearTimeout(ht);if(!hm||document.hidden)return;oku();if(still||tm)return;ht=setTimeout(()=>{hb.classList.remove('deta');ht=setTimeout(()=>{hi++;hanasu()},700)},3600)};
new IntersectionObserver(([e])=>{hm=e.isIntersecting;hanasu()},{threshold:.15}).observe(zk);addEventListener('resize',()=>{if(hm)hanasu()});document.addEventListener('visibilitychange',hanasu);document.addEventListener('tome',hanasu);
const hon=k=>{const[n,h,kn,sub,sf,pg,it,toku]=HON[k];$$('.satsu button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===k));
 $('.serifu b',an).textContent=kn;$('.serifu span',an).textContent=sf;$('h3',an).textContent=n;$('.fuku',an).textContent=sub;$('.toku',an).textContent=toku;keshiki(k);const s=$('.solid',an),a=$('.kau',an);s.href=k+'.html#read';s.textContent=(k==='year'?11:12)+'ページ目まで試し読み';a.href='https://mitsulab.booth.pm/items/'+it;a.textContent=`購入　500円（PDF ${pg}ページ）　↗`;
 an.classList.remove('deru');void an.offsetWidth;an.classList.add('deru');$('.kakari',an)._y?.kaeru(h)};
$$('.satsu button').forEach(b=>b.onclick=()=>hon(b.dataset.b));

if(['#legal','#pp'].includes(location.hash)){$('#legal-details').open=true;$(location.hash).scrollIntoView()}
})();
