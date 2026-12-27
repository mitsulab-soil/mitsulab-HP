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
 mimi:{_:[['幹に耳をつけると、\n枝のこすれる音がする。','Ear to the trunk,\nI hear branches rubbing.'],['しーっ。いま、\n葉っぱがしゃべった。','Shh. A leaf\njust spoke.'],['静かな音にも、\n大きさがある。','Even quiet sounds\ncome in sizes.']],shibuya:[['いっせいに、\n足音の雨。','A sudden rain\nof footsteps.']],kochojima:[['波の音、\nひとつも同じじゃない。','No two waves\nsound the same.']],kawagoe:[['下駄の音、\nしたかと思った。','I thought I heard\nwooden sandals.']]},
 megane:{_:[['ぼくに見えない色が、\nまだまだある。','There are still colours\nI cannot see.'],['近づくと、\nざらざらが見えてくる。','Up close,\nthe roughness appears.']],omiya:[['ミツバチには、この朱色が\n暗く見えるんだって。','To a honeybee,\nthis red looks dark.']],shibuya:[['あの画面のなかにも、\n木がある。','There are trees\ninside that screen, too.']]},
 inu:{_:[['くんくん。さっき、\nだれか通った。','Sniff. Someone\npassed by just now.'],['ここ、きのうの\nにおいもする。','I can smell\nyesterday here.'],['わん。','Woof.']],shibuya:[['千人ぶんの、\nにおいの道。','A trail made of\na thousand scents.']]},
 ame:{omiya:[['土のにおい。\n雨、くるかも。','The smell of soil.\nMaybe rain.']],_:[['水たまりは、\n空のかけら。','A puddle is\na piece of sky.'],['小さな雨つぶは、\nまんまるなんだって。','Little raindrops\nare round, I hear.']],shibuya:[['かさの花、\n咲かないかな。','I wish umbrellas\nwould bloom.']]},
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
 koumori:{_:[['声を出すと、\nかたちが返ってくる。','I call out,\nand shapes come back.'],['ガラスの壁は、\n返事をしてくれない。','Glass walls\nnever answer.']]},
 konomi:{_:[['くつひもが、\n道をなでてるよ。','A shoelace\nis stroking the road.'],['だれかが笑うと、\n空気がゆれる。','When someone laughs,\nthe air moves.']]},
 kame:{_:[['いそがない、\nいそがない。','No hurry,\nno hurry.'],['きょうは、\n三歩すすんだ。','Three steps\ntoday.']]},
 fushi:{_:[['この板、もとは\n一本の木。','These planks\nwere once a tree.'],['年輪は、\n木の日記。','Rings are\na tree’s diary.']]},
 chou:{_:[['ひらり。','Flutter.'],['わたしが夢？\nあなたが夢？','Am I the dream?\nOr are you?']]},
 tane:{_:[['わあ、\nぜんぶ海だ！','Wow,\nit’s all sea!'],['足あと、\nいちばんのり！','First footprints!']]},
 yuzu:{_:[['にゃあ。','Meow.'],['ひなたは、\nわたしの席。','The sunny spot\nis my seat.']]}};
/* 台帳（こびっと図鑑）のひとこと */
for(const[k,v]of Object.entries({"mimi":[["葉っぱをかむ音。\nごはん中かな。","Something’s chewing a leaf.\nLunchtime, maybe."],["しずかだね。\n……しずかじゃないね。","It’s quiet.\n…No, it isn’t."],["柵にさわって。\nだれか、たたいてる。","Touch the fence.\nSomeone’s tapping."],["耳をふさぐと、\nじぶんの音がする。","Cover your ears,\nand you hear yourself."]],"inu":[["この足あと、\n右へ行ったよ。","These footprints\nwent right."],["まって。この角、\nまだ読みおわってない。","Wait. I haven’t finished\nreading this corner."],["あたらしい匂い。\nはじめまして。","A new scent.\nNice to meet you."],["風さん、それ\nだれの匂い？","Hey, wind.\nWhose scent is that?"]],"megane":[["この白、白だけで\n三つある。","This white is\nthree different whites."],["葉っぱのうら、\nべつの緑だ。","The back of the leaf\nis another green."],["鳥には、ここ\n何色に見えるのかな。","I wonder what colour\nthis is to a bird."],["めがね、ふいた。\n世界が、ちょっと近い。","Wiped my glasses.\nThe world came closer."]],"ame":[["あ、ひとつぶ。\n……ふたつぶ。","Oh, one drop.\n…Two drops."],["この葉っぱ、\nしずくをころがすよ。","This leaf\nrolls its drops along."],["屋根の音と、土の音。\nおなじ雨なのにね。","Roof sound, soil sound.\nYet the same rain."],["かさ、とじないで。\nいま、いい音。","Don’t close it yet.\nYour umbrella sounds nice."]],"gen":[["持ってみな。\n見た目とちがうよ。","Try lifting it.\nNot what it looks like."],["この角、まるい。\nよく、さわられたな。","This corner’s round.\nMany hands, I’d say."],["すべすべの下に、\nざらざら。","Under the smooth,\nthere’s rough."],["また、ねこに\nたのまれちまった。","The cat asked me\nfor a favour. Again."]],"kaeru":[["とまってると、\n見うしなうんだよなあ。","When it stops moving,\nI lose it."],["いまの、虫？\nゆれただけ？","Was that a bug?\nOr just a wobble?"],["じーっ。\n……じーっ。","Staring.\n…Still staring."],["水たまり、みっけ。\nちょっと寄ってく。","Found a puddle.\nJust stopping by."]],"kaze":[["かどを曲がると、\nべつの風。","Round the corner,\na different wind."],["あの枝だけ、ゆれた。\n通り道なんだ。","Only that branch moved.\nIt’s on the route."],["旗が、さっきと\n反対むいてる。","The flag’s facing\nthe other way now."],["帽子、おさえて。\n……ほらね。","Hold your hat.\n…See?"]],"hachi":[["この花、まんなかに\nしるしがあるよ。","This flower has a mark\nright in the middle."],["赤い花は、ちょっと\nさがしにくいなあ。","Red flowers are\na bit hard to find."],["黄色、黄色……\nあ、看板か。","Yellow, yellow…\noh, a signboard."],["いそがしい。\nでも、いいにおい。","So busy.\nSmells lovely, though."]],"aoi":[["この木まで、八歩。\nわたしの足で。","Eight steps to this tree.\nMy steps, that is."],["いま何度かは、わかる。\nすずしいか、教えて。","I know the temperature.\nTell me if it’s cool."],["おなじ木を見て、\nちがうことを言うんだね。","Same tree,\nyet you each see your own."],["数えおわった。\nでも、まだ見ていたい。","I’ve finished counting.\nI’d still like to look."]],"akari":[["消えたんじゃないよ。\n暗くなっただけ。","It didn’t vanish.\nIt just got dark."],["葉っぱの影って、\nふちがやわらかい。","Leaf shadows\nhave soft edges."],["灯り、おろすね。\n暗いのも見たいから。","I’ll lower my lamp.\nI want to see the dark, too."],["きみの影、\nきみより先に着いた。","Your shadow\ngot here before you."]],"toki":[["この傘、きのうから\n待っています。","This umbrella has been\nwaiting since yesterday."],["きのうのいまごろも、\n影はここでした。","This time yesterday,\nthe shadow was here, too."],["急いでも、\n一分は一分です。","Hurry or not,\na minute is a minute."],["おべんとう……\nまた、忘れました。","My lunch…\nI’ve left it behind again."]],"mayu":[["あの子、まえにも\n会ったことある。","I’ve met that one\nbefore."],["その顔、おぼえた。\nたぶん、ずっと。","I’ll remember that face.\nA long time, probably."],["みんないる？\nじゃあ、ねる。","Everyone here?\nThen I’ll sleep."],["もふっ。\n……なんでもない。","Floof.\n…It’s nothing."]],"nae":[["きのうより、\nひとつ葉が多い！","One more leaf\nthan yesterday!"],["となりの葉っぱに、\n気づいてるみたい。","I think it’s noticed\nthe leaf next door."],["ふまないでね。\nいま、出てきたとこ。","Mind your step.\nIt’s only just come up."],["ここ、日かげなのに\nちゃんと緑。","In the shade,\nand still properly green."]],"tonbo":[["色が多すぎて、\n名前がたりない。","Too many colours,\nnot enough names."],["この棒、さっきの\n棒より、いい棒。","This stick is better\nthan the last stick."],["上は空の色。\n下は、水の色かな。","Sky colours above.\nWater colours below?"],["ついーっ。\n……ぴたっ。","Zip.\n…Stop."]],"tanuki":[["ここ、みんなの\n伝言板なんだ。","This spot is\neveryone’s notice board."],["葉っぱ、のせたよ。\n……まだ、たぬき？","Leaf on my head.\n…Still a tanuki?"],["しっぽ？\n……これは、えりまき。","A tail?\n…No, it’s a scarf."],["みんなが帰ると、\nぼくの朝。","When everyone goes home,\nmy morning starts."]],"koumori":[["返ってこない。\n空？ それとも、ガラス？","Nothing comes back.\nSky? Or glass?"],["葉っぱの返事は、\nざわざわしてる。","Leaves answer\nin a rustle."],["まっくら？\nちゃんと、聞こえてるよ。","Pitch dark?\nI can hear it all fine."],["さかさまだと、\n空が足もと。","Upside down,\nthe sky’s at my feet."]],"konomi":[["湯気が、いま\n右にまがったよ。","The steam just\ncurled to the right."],["あれ、ベンチに\n木の実がひとつ。","Oh, one little nut\non the bench."],["この結び目、\nもうすぐほどける。","This knot’s\nabout to give up."],["おやつの匂い。\nどの窓かな。","I smell snacks.\nWhich window?"]],"kame":[["水のなか、\nきょうはにぎやか。","It’s lively\nunderwater today."],["首、出してみた。\n……陸は、しずか。","I put my head out.\n…Land is quiet."],["いまの波、\nさっきより低い声。","That wave had\na lower voice."],["ついたら、\nおやつにしよう。","When we get there,\nlet’s have a snack."]],"fushi":[["この年は、しまが\nせまいねえ。","A narrow ring,\nthat year."],["節のあるところは、\n枝のいたところ。","Where there’s a knot,\nthere was a branch."],["ゆっくり歩くと、\n道が長くて得だねえ。","Walk slowly,\nand you get more road."],["さわってごらん。\nしまだけ、かたい。","Feel this.\nOnly the stripes are hard."]],"chou":[["とんとん。\n……この葉じゃない。","Tap, tap.\n…Not this leaf."],["足で味見。\nあなたは、しないの？","I taste with my feet.\nDon’t you?"],["みかんの木、\n知らない？","Have you seen\na mandarin tree?"],["まっすぐって、\nどうやるの？","How does one\nfly straight?"]],"tane":[["いまの、なに？\nもういっかい！","What was that?\nAgain!"],["うらがえしたら、\nちがう石になった！","I turned it over,\nand it’s a new stone!"],["あれも海？\nこれも海？","Is that the sea?\nIs this the sea?"],["かくれてるよ。\n……ふふっ。","I’m hiding.\n…Hee hee."]],"yuzu":[["見てないよ。\n耳だけ、そっち。","I’m not looking.\nOnly my ears are."],["そこにいるの、\n声で知ってる。","I know you’re there.\nI heard you."],["ここ、あったかい。\nもう動かない。","It’s warm here.\nI’m not moving."],["呼んだ？\n……呼んだだけ？","You called?\n…That’s all?"]]}))if(KOTOBA[k])(KOTOBA[k]._??=[]).push(...v);
/* ── いま：時刻・季節・月と、気象庁の実測（アメダス）で、言うことが変わる。測った値と、感じたことばを分けて言う */
const KANSOKU={omiya:['43241','さいたまの観測所','at the Saitama station'],kawagoe:['43241','さいたまの観測所','at the Saitama station'],shibuya:['44132','東京の観測所','at the Tokyo station'],kochojima:['63571','洲本の観測所','at the Sumoto station']},JITSU={};
const tenki=async b=>{const c=KANSOKU[b][0];if(JITSU[c]&&Date.now()-JITSU[c].w<6e5)return;JITSU[c]={w:Date.now()};try{const j=new Date(Date.now()+324e5-12e5),p=n=>String(n).padStart(2,'0'),r=await fetch(`https://www.jma.go.jp/bosai/amedas/data/point/${c}/${j.getUTCFullYear()}${p(j.getUTCMonth()+1)}${p(j.getUTCDate())}_${p(Math.floor(j.getUTCHours()/3)*3)}.json`,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)return;const d=await r.json(),k=Object.keys(d).sort().pop(),o=d[k],v=n=>o[n]&&o[n][1]===0?o[n][0]:null;JITSU[c]={w:Date.now(),t:v('temp'),f:v('wind'),h:v('windDirection'),a:v('precipitation10m'),s:v('humidity'),j:v('sun1h')}}catch(e){}};
const HOI=['','北北東','北東','東北東','東','東南東','南東','南南東','南','南南西','南西','西南西','西','西北西','北西','北北西','北'],HOE=['','north-northeast','northeast','east-northeast','east','east-southeast','southeast','south-southeast','south','south-southwest','southwest','west-southwest','west','west-northwest','northwest','north-northwest','north'];
const kasanari=()=>{const f=[...F].map(z=>z.e.getBoundingClientRect());for(const e of KI.children){const a=e.getBoundingClientRect();e.style.visibility=f.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)?'hidden':''}};
const imaKoto=()=>{const n=new Date(),h=n.getHours(),j=new Date(n.getTime()+324e5),mo=j.getUTCMonth()+1,d=j.getUTCDate(),md=mo*100+d,l=[],a=(k,ja,en)=>l.push([k.split(' '),[ja,en]]);
 if(h>=5&&h<10)a('mimi nae kaze tane','おはよう。\nきょうの音、もう はじまってる。','Good morning.\nToday’s sounds have begun.');
 else if(h>=10&&h<15)a('gen akari yuzu kame','影が、いちばん\nちいさくなる頃だよ。','About now, shadows\nare at their shortest.');
 else if(h>=15&&h<18)a('akari toki tonbo chou','そっちの影、\nもう、のびてる？','Are the shadows\nlong where you are?');
 else if(h>=18&&h<23)a('aoi tanuki mimi fushi','そっちは、もう夜？\n窓の音、きいてみて。','Is it night there?\nListen to your window.');
 else a('mimi mayu aoi kame','まだ、おきてたの。\n……しずかだね。','Still awake?\n…So quiet.');
 if(md>=1223||md<620)a('akari toki nae aoi','きのうより、昼が\nほんのすこし、ながい。','Today is a tiny bit\nlonger than yesterday.');else if(md>=622&&md<1221)a('akari toki nae aoi','きのうより、昼が\nほんのすこし、みじかい。','Today is a tiny bit\nshorter than yesterday.');
 if(md>=1228)a('toki gen kame aoi','ことしの道も、\nあとすこし。','Not far to go\non this year’s road.');if(md<=107)a('toki nae kaeru konomi fushi','あけまして、\nおめでとう。','Happy\nNew Year.');
 const g=((n/864e5-10962.76)%29.530588+29.530588)%29.530588;if(h>=17||h<5)a('akari aoi fushi megane',g<2||g>27.5?'今夜は、月が\nほとんど見えない。':g>12.8&&g<16.8?'今夜の月は、\nまんまるに近い。':g<14.8?'月は、これから\nふとっていく。':'月は、すこしずつ\nほそくなっていく。',g<2||g>27.5?'Almost no moon\ntonight.':g>12.8&&g<16.8?'The moon is\nnearly full tonight.':g<14.8?'The moon is\ngrowing.':'The moon is\nslowly thinning.');
 const s=KANSOKU[ima],o=JITSU[s[0]];if(o){if(o.t!=null)a('aoi megane gen konomi fushi toki',`いま、${o.t.toFixed(1)}度。\n${s[1]}で。`,`${o.t.toFixed(1)} °C now,\n${s[2]}.`);if(o.a>0)a('ame kaeru aoi nae kame','ほんとうの町は、\nいま、雨だって。','In the real town,\nit’s raining now.');
  if(o.f!=null&&o.h)a('kaze tonbo aoi chou mimi',o.f<.5?`風が、やすんでる。\n${s[1]}で。`:`${HOI[o.h]}の風、\n${o.f.toFixed(1)}メートル。`,o.f<.5?`The wind is resting,\n${s[2]}.`:`Wind from the ${HOE[o.h]},\n${o.f.toFixed(1)} m/s.`);if(o.s>=80)a('kaeru ame mayu kame','ほんとうの町、\nいま、しめってる。いいね。','The real town is\ndamp right now. Nice.');if(o.j>=.9)a('akari yuzu gen tane','ほんとうの町も、\nこの一時間、ずっと日なた。','The real town has been\nsunny this whole hour.')}
 return l};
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
 ['konomi',['いま、空のいろが\nひとつ変わったよ。','The sky just changed\none of its colours.'],'aoi',['じゃあ、\nわたしも見る。','Then I’ll\nlook, too.'],'bonyari'],
 ['ame',['おはよう、って言ったら、\n気づいてくれた。','I said good morning,\nand someone noticed.'],'mimi',['いい朝だね。','What a good\nmorning.'],'odoru'],
 ['tane',['舟、だれのかな。','Whose boat\nis it?'],'kame',['まってる人の。','Someone who\nis waiting.'],'tatsu'],
 ['fushi',['板の下で、\n水がわらってる。','The water is laughing\nunder the planks.'],'mimi',['ちゃぷ、ちゃぷ。','Lap, lap.'],'odoru'],
 ['gen',['きょうの石、\nあったかい。','The stone is\nwarm today.'],'kaeru',['ぼくには、\nちょっと、あつい。','For me, it’s\na bit too hot.'],'tobu','omiya'],
 ['kaze',['風が、とまった。','The wind stopped.'],'hachi',['いまだ、\nとぼう。','Now’s the time\nto fly.'],'odoru','omiya'],
 ['megane',['葉っぱのうら、\n光の道がある。','Behind the leaf,\npaths of light.'],'kaeru',['……虫は、\nいない？','…Any bugs\nthere?'],'nozoku','omiya'],
 ['akari',['影のほうが、さきに\n角をまがった。','My shadow turned\nthe corner first.'],'mayu',['……どっちが、\nほんもの？','…Which one\nis real?'],'tatsu','kawagoe'],
 ['nae',['いいにおい！','Something smells good!'],'toki',['おいもだね。\nむかしから、ここは。','Sweet potatoes.\nIt’s always been so here.'],'aizu','kawagoe'],
 ['gen',['この柱、\nだまってるね。','This pillar\nis very quiet.'],'akari',['うしろに、\n影をかくしてるよ。','It’s hiding a shadow\nbehind it.'],'nozoku','kawagoe'],
 ['inu',['みんな、ちがう\nくつのにおい。','Everyone’s shoes\nsmell different.'],'megane',['ぼく、顔しか\n見てなかった。','I was only\nlooking at faces.'],'tobu','shibuya'],
 ['mimi',['音が多くて、\nどれもきこえない。','So many sounds\nI can’t hear any.'],'kaze',['目をつぶって、\nひとつ、えらぼう。','Close your eyes\nand choose one.'],'aizu','shibuya'],
 ['chou',['板のむこうにも、\n空がある。','There’s a sky\nunder the boards, too.'],'fushi',['それは、水だよ。\n……どっちもか。','That’s water.\n…Well, both.'],'nozoku','kochojima'],
 ['mimi',['つぎの波、\n大きいよ。','The next wave\nis a big one.'],'kame',['……ほんとだ。','…So it is.'],'tatsu','kochojima'],
 ['chou',['ひらり。','Flutter.'],'yuzu',['……むずむず。','…Itching to pounce.'],'nozoku']];
const doko=(b,j,v,u)=>{const d=doko0(b,j,v,u);if(C28.z>1){d.x=(d.x-W/2-C28.x*W)*C28.z+W/2;d.y=(d.y-H/2-C28.y*H)*C28.z+H/2;d.H*=C28.z}return d};
const TACHI=['tatsu','tatsu','nozoku','aizu','bonyari','tefuri','suwaru','tenohira','miru'],KUSE={inu:'kagu',mayu:'neru',kame:'neru',yuzu:'neru',gen:'suwaru',mimi:'miru',akari:'miru',kaze:'odoru',nae:'nozoku',tanuki:'nozoku'},shigusa=k=>KUSE[k]&&R()<.34?KUSE[k]:TACHI[R()*TACHI.length|0];
let ima='omiya',L=[],W=1,H=1,m=0;
/* 画の割合→画面の位置（画は枠いっぱい・はみ出しは切れる） */
let gap28=82;
const utsu=b=>{const s=Math.max(W/b.s[0],H/b.s[1]);return{s,x0:(W-b.s[0]*s)*b.ox,y0:H-b.s[1]*s,w:b.s[0]*s,h:b.s[1]*s}};
const doko0=(b,j,v,u)=>{const e=utsu(b),soko=Math.min(j[3],(H-gap28-e.y0)/e.h),y0=Math.min(j[0],soko-.08),y=y0+(soko-y0)*v;v=clamp((y-j[0])/(j[3]-j[0]),0,1);const a=e.x0+e.w*(j[1]+(j[4]-j[1])*v),c=e.x0+e.w*(j[2]+(j[5]-j[2])*v),o=e.h*b.h*(y-b.yh)/(j[3]-b.yh),l=Math.max(a,o*.4),r=Math.min(c,W-o*.4);return{x:l+(r-l)*u,y:e.y0+e.h*y,H:o,ok:r>l+20}};
/* ── 映画の一場面：木や鳥居にさわると、町が静まり、三人が駆けより、おなじものを一人ずつ、ちがうことばで話す。
   カメラは写真とこびっとを一緒に寄せる（C28）。光は、雲の影が町を横切って表す（2026-12-27 本人「映画のような」） */
const MONO=[
 {b:'omiya',p:[.905,.40],s:[.615,.40],na:['この木に聞く','Ask this tree'],owari:['おなじ木なのにね。','And it’s all one tree.'],toi:['あなたには、どんな木？','What is it to you?'],ha:1,k:{
  mimi:['幹のなかで、\nみしっ、って鳴った。','Deep in the trunk,\nsomething creaked.'],megane:['皮のもよう、\nおなじところが、ない。','The bark never\nrepeats itself.'],inu:['ここで、だれか\nたちどまってる。','Somebody\nstopped here.'],gen:['日のあたる側だけ、\nあったかい。','Only the sunny side\nis warm.'],ame:['雨の日は、\n幹が、川になるんだ。','On rainy days\nthe trunk becomes a river.'],kaze:['枝のさきから、\nゆれはじめる。','It begins to sway\nfrom the tips.'],kaeru:['根もとは、\nすこし、しめってる。','Down by the roots\nit’s a little damp.'],hachi:['花が咲くまで、\nまっててもいい？','May I wait here\nuntil it blooms?']}},
 {b:'omiya',p:[.492,.44],s:[.492,.45],na:['鳥居に聞く','Ask the gate'],owari:['くぐる前の、いまがすき。','I like it just before we go through.'],toi:['あなたなら、どこを見る？','Where would you look?'],ha:1,k:{
  hachi:['赤いの？ わたしには、\nくらい柱だよ。','Red? To me they are\ndark pillars.'],inu:['ぼくには、\nくすんだ黄色の柱。','To me, pillars of\ndull yellow.'],mimi:['むこうの足音まで、\nきこえてくる。','I can hear footsteps\non the far side.'],kaze:['柱のうしろで、\n風が、やすんでる。','The wind is resting\nbehind the pillars.'],megane:['朱色のなかにも、\n木の目がある。','There’s wood grain\nunder the vermilion.'],gen:['どっしりしてる。\nせなかが、のびる。','So steady.\nIt straightens my back.'],ame:['水たまりにも、\nもうひとつ立つよ。','After rain, another one\nstands in the puddle.'],kaeru:['おおきい……。\nてっぺん、見えない。','So big…\nI can’t see the top.']}},
 {b:'kawagoe',p:[.455,.56],s:[.665,.43],na:['この蔵に聞く','Ask this storehouse'],owari:['壁は、だまってる。','The wall says nothing.'],toi:['あなたには、なにがきこえる？','What do you hear?'],ha:1,k:{
  toki:['大きな火事のあと、\nこの厚い壁ができたんだ。','After the great fire,\nthey built these thick walls.'],akari:['黒い壁のほうが、\n光は、よくわかる。','Against a black wall,\nyou can really see light.'],tonbo:['てっぺんは、\n風のとおりみち。','Up on the roof,\nthe wind has a road.'],nae:['瓦のすきまに、\nちいさい芽。','Between the tiles,\na tiny sprout.'],mayu:['よりかかると、\nひんやり……。','Lean on it.\nCool…'],gen:['おもたい屋根を、\nずっと、ささえてる。','It has been holding up\nthat heavy roof all along.']}},
 {b:'shibuya',p:[.607,.35],s:[.598,.35],na:['あの画面に聞く','Ask that screen'],owari:['ほんものに、会いにいく？','Shall we go and meet the real one?'],toi:['あなたの見ている木は、どっち？','Which tree are you looking at?'],k:{
  inu:['においのしない、\n木だ。','A tree with\nno scent.'],kaze:['葉っぱはゆれてるのに、\n風がこない。','The leaves are moving,\nbut no wind comes.'],megane:['ちかよると、\n赤と緑と青の、つぶ。','Up close it’s all\nred, green and blue dots.'],mimi:['音のしない、森。','A forest\nwithout a sound.'],aoi:['わたしには、\nいちばん読みやすい木。','For me, it’s the easiest\ntree to read.'],ame:['雨がふっても、\nぬれない森。','A forest that\nnever gets wet.'],nae:['根っこは、\nどこ？','Where are\nits roots?'],konomi:['見あげる人と、\n見あげない人。','Some look up.\nSome don’t.']}},
 {b:'kochojima',p:[.40,.47],s:[.63,.47],na:['海に聞く','Ask the sea'],owari:['波が、ひとつ、へんじした。','One wave answered.'],toi:['あなたには、なんて言った？','What did it say to you?'],k:{
  mimi:['寄せる音と、引く音。\nおなじ波なのに。','Coming in, going out.\nThe same wave.'],aoi:['水平線は、まっすぐに見えて、\nほんとうは、まるい。','The horizon looks straight.\nReally, it’s round.'],kame:['むこうから来た水だ。\nながい道だったね。','This water came from far away.\nWhat a long road.'],fushi:['しおの水は、\n鉄に、きびしい。','Salt water is\nhard on iron.'],chou:['花が、ひとつもない。\nでも、ひかってる。','Not one flower.\nAnd still it shines.'],tane:['あのさきに、\nだれかいる？','Is someone there,\nbeyond it?'],yuzu:['……さかな。','…Fish.']}}];
/* カメラ：写真の上の一点を画面のまんなかへ、z 倍で。手持ちのわずかな揺れもここ */
const C28={z:1,x:0,y:0,a:null,b:null,t:0,d:1};
const ease=u=>u*u*u*(u*(u*6-15)+10);
const cam=(x,y,z,ms)=>{if(still)return;C28.a=[C28.x,C28.y,C28.z];C28.b=[x,y,z];C28.t=performance.now();C28.d=ms};
const tori=n=>{if(!C28.b)return;const u=clamp((n-C28.t)/C28.d,0,1),k=ease(u),w=[0,1,2].map(i=>C28.a[i]+(C28.b[i]-C28.a[i])*k),z=Math.max(1,w[2]),hx=.5/z,hy=.5/z;C28.z=z;C28.x=clamp(w[0],hx-.5,.5-hx);C28.y=clamp(w[1],hy-.5,.5-hy);
 if(u>=1)C28.b=null;$('.ba28').style.transform=kumo.style.transform=z>1.0005?`translate(${(-C28.x*z*W).toFixed(2)}px,${(-C28.y*z*H).toFixed(2)}px) scale(${z.toFixed(5)})`:''};
/* 葉：光が戻るときに、風といっしょに舞う */
const HA=[];const chirasu=n=>{for(let i=0;i<n;i++)HA.push({x:-.1-R()*.7,y:.12+R()*.5,z:.4+R()*R()*1.7,v:.16+R()*.16,p:R()*7,r:R()*7,w:2+R()*3,c:['#b9853c','#a8672f','#c9a04a','#7f7a3a'][R()*4|0]})};
const ha=(x,r,dt)=>{for(let i=HA.length;i--;){const h=HA[i];h.x+=h.v*dt*(.6+h.z*.5);h.p+=dt*h.w;h.r+=dt*(1+h.z*.4);h.y+=dt*(.045+.05*Math.sin(h.p));if(h.x>1.15||h.y>1.05){HA.splice(i,1);continue}const s=h.z*H*.0085*r,f=Math.cos(h.p*1.3);x.save();x.translate(h.x*W*r,h.y*H*r);x.rotate(h.r);x.scale(1,.25+.75*Math.abs(f));x.globalAlpha=h.z>1.5?.62:.92;x.fillStyle=h.c;x.beginPath();x.moveTo(-s,0);x.bezierCurveTo(-s*.4,-s*.72,s*.5,-s*.6,s*1.05,s*.06);x.bezierCurveTo(s*.4,s*.6,-s*.5,s*.66,-s,0);x.fill();x.globalAlpha*=.4;x.strokeStyle='#3d2a14';x.lineWidth=Math.max(.6,s*.07);x.beginPath();x.moveTo(-s*1.25,-s*.04);x.quadraticCurveTo(0,s*.1,s*.9,s*.04);x.stroke();x.restore()}};
/* 場面 */
let ba0=0,BAN=null;const kumo=$('#kumo28'),toi=$('#toi28'),KI=$('#kiku28');
const ten=m=>{const q=m.b===ima&&(W/H<.85?m.s:m.p),b=BA[ima],e=utsu(b);return[e.x0+e.w*q[0],e.y0+e.h*q[1]]};
const mono=()=>MONO.filter(m=>m.b===ima).map(m=>({m,p:ten(m)})).filter(o=>o.p[0]>30&&o.p[0]<W-30);
const oku28=()=>{KI.replaceChildren(...mono().map(({m,p})=>{const e=document.createElement('button');e.type='button';e.innerHTML=`<i></i><span>${m.na[eng()]}</span>`;e.style.left=clamp(p[0],58,W-58)+'px';e.style.top=p[1]+'px';e.addEventListener('click',v=>{v.stopPropagation();bamen(m)});return e}))};
const owaru=()=>{if(!BAN)return;BAN.forEach(clearTimeout);BAN=null;ba0++;B.classList.remove('eiga','jido');kumo.className='';toi.classList.remove('on');for(const q of L){q.han=null;q.miru=0;q.haya=0;q.mu=null;q.te=D.t+.6+R()*3}for(const f of[...F])kesu(f);cam(0,0,1,still?1:2600);tsugi=2.4};
const bamen=(m,ji)=>{if(BAN)owaru();B.classList.toggle('jido',!!ji);const no=++ba0,[tx,ty]=ten(m);for(const f of[...F])kesu(f);tsugi=99;B.classList.add('eiga');kumo.className='kuru';
 const all=L.filter(q=>m.k[q.k]).sort((a,b)=>(!!a.up-!!b.up)||Math.abs(a.X-tx)-Math.abs(b.X-tx)).slice(0,3);if(!all.length)return owaru();
 /* 立つ所：さわったもののほうへ。三人が重ならない幅で */
 const b=BA[ima],j=b.ji[0],n=all.length,D0=[.34,.52,.42];const base=all.map((q,i)=>{const v=D0[i],a=doko0(b,j,v,0),z=doko0(b,j,v,1);return{v,a:a.x,z:z.x,H:a.H}});const hw=base[1%n].H*.86,cx=clamp(tx,base[1%n].a+hw*(n-1)/2,Math.max(base[1%n].z-hw*(n-1)/2,base[1%n].a+hw*(n-1)/2));
 const jun=[...all].sort((a,b)=>a.X-b.X);jun.forEach((q,i)=>{const o=base[i],x=cx+(i-(n-1)/2)*hw;q.han=null;q.te=1e9;if(q.up)return;q.j=0;q.haya=2.1;q.mu=[o.v,clamp((x-o.a)/Math.max(1,o.z-o.a),0,1)];q.a='aruku'});
 /* 雲の切れ間：さわったものと三人のところにだけ、日が残る */
 {const g=b.ji[0]&&base[1%n],sy=doko0(b,j,.45,.5).y-g.H*.4,x=cx*.72+tx*.28,y=sy*.74+ty*.26,st=kumo.style;st.setProperty('--kx',x+'px');st.setProperty('--ky',y+'px');st.setProperty('--kw',Math.max(Math.abs(tx-cx)*.62+hw*2.6,W*.34)+'px');st.setProperty('--kh',Math.max(Math.abs(sy-ty)*.62+g.H*1.9,H*.34)+'px')}
 for(const q of L)if(!all.includes(q)){q.mu=null;q.a='tatsu';q.te=1e9;q.muki=muku(q,{X:tx})*.8;q.miru=D.t+30}
 const my=base[1%n].H,fy=(doko0(b,j,.45,.5).y-my*.5)*.62+ty*.38;cam((cx*.68+tx*.32)/W-.5,fy/H-.5,W<=700?1.26:1.46,8600);
 const T=(f,s)=>BAN.push(setTimeout(()=>{if(no===ba0)f()},s));BAN=[];
 iu(all[0],['……あ。','…Oh.'],1500,1);
 T(()=>{for(const q of all){q.muki=muku(q,{X:tx})>0?2.35:-2.35;q.miru=D.t+20}},2300);
 all.forEach((q,i)=>T(()=>{q.miru=0;q.muki=(q.X<W/2?.55:-.55);q.suru(['nozoku','aizu','tenohira'][i],2.4,q.muki);iu(q,m.k[q.k],i===2?4300:2800,1)},2700+i*2900));
 T(()=>{kumo.className='kuru saru';if(m.ha)chirasu(W<=700?16:30);kazeoto();for(const q of L){q.miru=D.t+5;q.muki=muku(q,{X:tx})*.9}cam(0,-.03,1.02,5600)},11600);
 T(()=>iu(all[1%n],m.owari,3600,1),13000);
 T(()=>{toi.textContent=m.toi[eng()];B.classList.add('jido');toi.classList.add('on')},14600);
 T(()=>owaru(),19400)};
/* 風の音：音を「入」にしているときだけ */
const kazeoto=()=>{if(!on||!ac)return;const n=ac.sampleRate*5,u=ac.createBuffer(1,n,ac.sampleRate),d=u.getChannelData(0);let b=0;for(let i=0;i<n;i++){b=(b+.02*(R()*2-1))/1.02;d[i]=b*3.2}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=u;f.type='lowpass';f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(900,t+1.8);f.frequency.linearRampToValueAtTime(240,t+4.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+1.6);g.gain.linearRampToValueAtTime(0,t+4.9);s.connect(f).connect(g).connect(ac.destination);s.start()};
class Ko28{
 constructor(k,i,n){const b=BA[ima];this.k=k;let js=b.ji.map((j,q)=>[q,doko(b,j,.6,.5).ok]).filter(q=>q[1]).map(q=>q[0]);this.j=js.length>1&&i%2?js[1]:js[0]??0;this.v=(i*.618+.18)%1;this.g=((i+.5)/n+(R()-.5)*.08);this.yaw=(R()-.5);this.mu=null;this.a='tatsu';this.te=.6+R()*4;this.h=new Hito(k,.05,[{t:0,p:[0,0],yaw:0}]);this.ph=R();this.t0=0;this.n=R()*3|0;this.up=TOBI[k]||0;this.oki();this.h.step=(t,dt)=>this.step(t,dt)}
 oki(){const b=BA[ima],d=doko(b,b.ji[this.j],this.v,this.g);this.X=d.x;this.Y=d.y;this.H=d.H;const z=this.v*3.4,f=(12-z)/12;const h=this.h;h.z=z;h.x=(d.x-W/2)/100*f;h.y=(H-d.y+this.up*b.h*H*.9*(d.H/(b.h*H))+(this.up?Math.sin(performance.now()/420+this.ph*9)*d.H*.05:0))/100*f;h.u=d.H/2600*f}
 kimeru(t){/* つぎに何をするか */if(R()<.58&&!this.hanasu){this.mu=[clamp(this.v+(R()-.5)*.7,0,1),clamp(this.g+(R()-.5)*.5,.03,.97)];this.a='aruku'}else{this.mu=null;this.a=shigusa(this.k);this.muki=(R()-.5)*1.5;this.te=t+(this.a==='neru'?6:2.2)+R()*3.4;this.t0=t}}
 step(t,dt){let a=this.a,w=this.muki||0,q=t-this.t0;
  if(this.han&&t<this.han[1]){a=this.han[0];w=this.han[2];q=t-this.han[3]}
  else{this.han=null;if(this.mu){const p=[this.X,this.Y],o=this.v,g=this.g,dx=(this.mu[1]-g),dv=(this.mu[0]-o),b=BA[ima],e=doko(b,b.ji[this.j],this.mu[0],this.mu[1]),l=Math.hypot(e.x-this.X,(e.y-this.Y)*2.2);if(l<4){this.mu=null;this.t0=t;if(this.haya){this.haya=0;this.a='tatsu'}else{this.a=shigusa(this.k);this.te=t+1.6+R()*3;this.muki=(R()-.5)}}else{const s=Math.min(1,this.H*(this.up?1.1:.62)*(this.haya||1)*dt/l);this.v+=dv*s;this.g+=dx*s;w=Math.atan2(e.x-this.X,(e.y-this.Y)*2.6);this.ph+=dt*(this.h.ko.kind==='hito'?1.25:1.5)*(this.haya?1.7:1);if(this.haya&&a==='aruku')a='hashiru'}}else if(t>this.te)this.kimeru(t)}
  if(this.up)a='kakeru';let d=w-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*Math.min(1,dt*6);this.h.yaw=this.yaw;for(const o of L)if(o!==this&&!o.up&&!this.up&&Math.abs(o.Y-this.Y)<this.H*.26&&Math.abs(o.X-this.X)<this.H*.62)this.g=clamp(this.g+(this.X>=o.X?1:-1)*dt*.09,.02,.98);this.oki();const mi=a==='miru';if(mi)a='tatsu';this.h.ko.pose(dt,a,a==='aruku'||a==='hashiru'||this.up?t:q,this.ph,0);const p=this.h.ko.Q.head;if(p&&(mi||this.miru>t))p.r[0]+=(-.44-p.r[0])*.16;if(p&&this.uta>t){p.r[0]+=(-.36-p.r[0])*.3;p.r[1]+=.05*Math.sin(t*4)}}
 suru(a,ms,yaw){const t=D.t;this.han=[a,t+ms,yaw??0,t]}
}
let maeK=0;const kage=d=>{const x=d.x,r=d.r;{const n=performance.now(),t=Math.min(.06,(n-maeK)/1000);maeK=n;if(HA.length)ha(x,r,t)}x.save();x.globalCompositeOperation='destination-over';for(const q of L){const s=q.H*r*(q.up?.6:1),b=BA[ima];x.save();x.translate(q.X*r+b.ka*s*.12,q.Y*r-s*.01);x.scale(1,.24);for(const[p,k,c]of[[.27,0,.5],[.5,b.ka*.22,.24]]){const g=x.createRadialGradient(k*s,0,0,k*s,0,p*s);g.addColorStop(0,`rgba(12,16,26,${q.up?c*.45:c})`);g.addColorStop(1,'rgba(12,16,26,0)');x.fillStyle=g;x.beginPath();x.arc(k*s,0,p*s,0,7);x.fill()}x.restore()}x.restore()};
const narabe=()=>{const b=BA[ima],n=Math.min(W<700?5:W<1100?6:8,ima==='kawagoe'?6:ima==='kochojima'?5:8),l=b.iru.slice(0,n);L=l.map((k,i)=>new Ko28(k,(i*3+1)%n,n));return L.map(q=>q.h)};
let D={t:0};
D=dai(B,'inset:0;width:100%;height:100%;z-index:2',(w,h)=>{gap28=matchMedia('(max-height:520px) and (orientation:landscape)').matches?Math.min(86,$('.sita').offsetHeight+11):w<=700?152:w<1020?104:82;const kae=!L.length||m!==ima;W=w;H=h;m=ima;const l=kae?narabe():(L.forEach(q=>q.oki()),L.map(q=>q.h));return{cam:[w/2,h,1200,0],Z:12,al:0,ex:BA[ima].ex,L:l,ato:kage}});
/* ── ことば */
const F=[];let tsugi=.4,saigo='';const oto=$('#koe28');
const iu=(q,s,ms,ba)=>{if(BAN&&!ba)return;const o=F.find(f=>f.q===q);if(o)kesu(o);while(F.length>=(W<700?2:4))kesu(F[0]);const e=document.createElement('p');e.className='fuki';e.textContent=s[eng()];oto.append(e);const f={q,e,x:null,w:e.offsetWidth,h:e.offsetHeight,t:performance.now()+(ms||2600+s[0].length*95)};F.push(f);q.hanasu=1;for(const z of F)oku(z);requestAnimationFrame(()=>e.classList.add('on'))};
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
const hitori=q=>{const k=KOTOBA[q.k];if(!k)return;const i=R()<.42?imaKoto().filter(z=>z[0].includes(q.k)&&z[1][0]!==saigo&&z[1][0]!==q.ima):[],l=[...(k[ima]||[]),...k._],s=i.length?i[R()*i.length|0][1]:l[q.n++%l.length];if(i.length)q.ima=s[0];if(!i.length&&s[0]===saigo&&l.length>1)return hitori(q);saigo=s[0];iu(q,s);return 1};
/* 鼻歌：ひとりが空を見上げて口ずさみ、歩きだす。となりの子が、ひとりずつ加わる。旋律は自分たちのもの（js の RITSU） */
let utau=9;const FUSHI=[[['♪ かぜが ふいたら','♪ When the wind comes by'],['♪ はっぱが わらう','♪ all the leaves laugh'],['♪ てくてく てくてく','♪ step by step by step'],['♪ どこまで いこう','♪ how far shall we go']],[['♪ かげが のびたら','♪ When the shadows grow'],['♪ ゆうやけの みち','♪ down the sunset road'],['♪ となりの だれかと','♪ with someone beside me'],['♪ おなじ ほうへ','♪ going the same way']]];let fu=0;const UTA=[['♪','♪'],['ふん ふふん ♪','Hm hm-hmm ♪'],['ら ら らん ♪','La la-la ♪'],['♪ ♪','♪ ♪'],['てく てく ♪','Step, step ♪']];
const uta=()=>{const c=L.filter(q=>!q.up).sort((a,b)=>a.X-b.X);if(c.length<2)return 1;const n=Math.min(W<700?2:4,c.length),i=R()*(c.length-n+1)|0,g=c.slice(i,i+n),w=ima,mk=g[0].g>.45?-1:1;if(mk>0)g.reverse();naru();const fs=FUSHI[fu++%FUSHI.length];
 g.forEach((q,j)=>setTimeout(()=>{if(w!==ima||!L.includes(q))return;q.han=null;q.uta=D.t+11-j*1.5;q.mu=[clamp(.5+(R()-.5)*.3,0,1),clamp(q.g+mk*.36,.04,.96)];q.a='aruku';iu(q,fs[j]||UTA[2],3000)},j*1500));return n*1.5+4.5};
const shaberu=()=>{if(--utau<0){utau=8+R()*5|0;return uta()}const id=k=>L.find(q=>q.k===k&&!q.hanasu);if(R()<.5){const c=KAIWA.filter(k=>(!k[5]||k[5]===ima)&&k[1][0]!==saigo&&id(k[0])&&id(k[2]));if(c.length){const k=c[R()*c.length|0],a=id(k[0]),b=id(k[2]);saigo=k[1][0];a.suru('aizu',2.2,muku(a,b));b.suru('tatsu',1.7,muku(b,a));iu(a,k[1],4600);const w=ima;setTimeout(()=>{if(w!==ima||!L.includes(b))return;b.suru(k[4],2.6,muku(b,a)*.5);iu(b,k[3],3400)},1700);return 4.4}}
 const c=L.filter(q=>!q.hanasu);if(!c.length)return 1;const q=c[R()*c.length|0];if(hitori(q))q.suru(['nozoku','aizu','bonyari','tenohira','tobu'][R()*5|0],2.4,(R()-.5)*.6);return 1.9+R()*1.3};
let jido=17,mae=performance.now();const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.1,(n-mae)/1000);mae=n;if(document.hidden||!D.on)return;tori(n);if(!BAN&&(jido-=dt)<0){jido=70+R()*40;const c=mono();if(c.length&&!still&&B.getBoundingClientRect().top>-H*.25)return bamen(c[R()*c.length|0].m,1)}for(const f of[...F]){if(n>f.t)kesu(f);else oku(f)}if((tsugi-=dt)<0)tsugi=shaberu()};requestAnimationFrame(loop);
/* 音：はじめは切。押すと、鼻歌のときだけ口笛がきこえる。五音の短い旋律は mitsulab の書きおろし */
let ac=null,on=false;const RITSU=[[0,1],[4,.5],[2,.5],[7,1.5],[9,.5],[4,1],[2,1],[-3,.5],[0,.5],[2,1.5],[4,.5],[0,2]];
const naru=()=>{if(!on||!ac)return;let t=ac.currentTime+.08;const o=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),g=ac.createGain(),k=.36,f=n=>880*2**(n/12);o.type='sine';v.frequency.value=5.4;vg.gain.value=9;v.connect(vg).connect(o.frequency);o.connect(g).connect(ac.destination);g.gain.value=0;o.frequency.value=f(0);const t0=t;for(const[n,l]of RITSU){o.frequency.setTargetAtTime(f(n),t,.022);g.gain.setTargetAtTime(.05,t,.03);g.gain.setTargetAtTime(.006,t+l*k*.8,.05);t+=l*k}g.gain.setTargetAtTime(0,t,.08);o.start(t0);v.start(t0);o.stop(t+.6);v.stop(t+.6)};
const ob=$('#oto28');ob.addEventListener('click',()=>{on=!on;ob.setAttribute('aria-pressed',on);if(on){ac||=new(window.AudioContext||window.webkitAudioContext)();ac.resume();for(const f of[...F])kesu(f);utau=8;tsugi=uta()}else if(ac)ac.suspend()});
/* さわる */
const sagasu=e=>{const o=B.getBoundingClientRect(),x=e.clientX-o.left,y=e.clientY-o.top;return L.filter(q=>{const t=q.Y-q.H*q.up*.9;return Math.abs(x-q.X)<Math.max(24,q.H*.34)&&y<t+12&&y>t-Math.max(48,q.H*1.05)}).sort((a,b)=>b.Y-a.Y)[0]};
B.addEventListener('click',e=>{if(e.target.closest('a,button'))return;jido=Math.max(jido,45);if(BAN)return owaru();const q=sagasu(e);if(!q)return;q.suru('tobu',1.1,0);hitori(q);tsugi=Math.max(tsugi,1.6);for(const z of L)if(z!==q&&Math.abs(z.X-q.X)<q.H*2)setTimeout(()=>z.suru('tefuri',1.4,muku(z,q)),260)});
B.addEventListener('pointermove',e=>{B.style.cursor=sagasu(e)?'pointer':''},{passive:true});
/* 町をかえる */
const kaeru=k=>{if(k===ima)return;owaru();C28.b=null;C28.z=1;C28.x=C28.y=0;$('.ba28').style.transform=kumo.style.transform='';HA.length=0;jido=26;ima=k;tenki(k);for(const f of[...F])kesu(f);for(const e of document.querySelectorAll('.ba28 img'))e.classList.toggle('on',e.dataset.b===k);for(const b of document.querySelectorAll('[data-ba]'))b.setAttribute('aria-pressed',b.dataset.ba===k);const a=$('#iku28'),b=document.querySelector(`[data-ba=${k}]`);a.href=b.dataset.h;$('#na28').textContent=b.textContent;D.nao();oku28();for(const q of L)q.suru(R()<.5?'tefuri':'tobu',1.2,0);if(still)kaku(D);tsugi=.25};
for(const b of document.querySelectorAll('[data-ba]'))b.addEventListener('click',()=>kaeru(b.dataset.ba));
addEventListener('lang28',()=>{for(const f of[...F])kesu(f);$('#na28').textContent=document.querySelector(`[data-ba=${ima}]`).textContent;tsugi=.2;oku28()});
addEventListener('resize',()=>setTimeout(()=>{owaru();oku28()},120));setTimeout(()=>tenki(ima),1800);setInterval(()=>document.hidden||tenki(ima),6e5);
dispatchEvent(new Event('lang28'));
setInterval(()=>{if(!BAN&&!document.hidden&&D.on)kasanari()},220);oku28();window.M28={bamen,owaru,MONO,C28,imaKoto,JITSU,mono,uta,get L(){return L},D,kaeru,F};
