// 物差しと、言葉から物差しを選ぶ所　© mitsulab
import {AT} from './atai.js?v=2';
const f0=n=>Math.round(n).toLocaleString('en-US'),m=o=>[o+' m',o+' m'],p=o=>[o+'％',o+'%'];
const KI=[[[152,22,-20],[0,13.2,0],34],[[200,33,-34],[0,8.5,0],52]],TAKA=[[[118,30,-38],[0,12.5,-1],37],[[178,44,-56],[0,8,0],55]],HIKU=[[[104,6.5,-14],[0,10,1],39],[[186,11,-24],[0,13,1],54]],KO=[[[58,10.5,-30],[1,10.6,-3],38],[[166,25,-60],[0,8,0],55]];
// v 値の名・d 並べる向き・t 同じ値のときの順・na 物差しの名・f 数の言い方・q 問い・k [目, 見る先, 画角]×PC・スマホ
export const TOI={
 kage:{v:'kage',d:1,na:['影のふちの長さ','the length of its shadow’s edge'],f:v=>[f0(v)+' m',f0(v)+' m'],q:['夏の夕方、|川に落ちる橋の影は、|どんな形になりますか。','On a summer evening, what shape will its shadow make on the river?'],k:[[[156,26,-23],[4,11.5,-1],34],[[190,38,-32],[0,8.5,-2],54]]},
 ko:{v:'mi',d:1,t:(a,b)=>a.w-b.w,na:['1 m の目に見える川面','the water seen from eyes 1 m high'],f:p,q:['子どもの背から、|川は見えますか。','Can a child see the river from it?'],k:KO},
 ame:{v:'ya',d:1,t:(a,b)=>b.w-a.w,na:['屋根の長さ','the length of its roof'],f:m,q:['雨の日に、|傘なしで渡れますか。','Can you cross in the rain without an umbrella?'],k:[[[82,13,-30],[0,11,-1],37],[[172,27,-58],[0,9,0],55]]},
 saka:{v:'sk',d:-1,t:(a,b)=>b.w-a.w,na:['いちばん急な坂','its steepest slope'],f:p,q:['車いすで、|楽に渡れますか。','Is it an easy crossing in a wheelchair?'],k:TAKA},
 fune:{v:'fune',d:1,na:['幅 10 m の舟がくぐれる高さ','the headroom for a boat 10 m wide'],f:m,q:['小舟は、|下をくぐれますか。','Can a small boat pass under it?'],k:HIKU},
 tori:{v:'su',d:1,t:(a,b)=>b.w-a.w,na:['向かい合う壁','the facing walls between its girders'],f:v=>[f0(v)+' m',f0(v)+' m'],q:['イワツバメは、|巣をかけられますか。','Could house martins nest under it?'],k:[[[62,2.8,-21],[0,8.5,-3],40],[[158,4,-40],[0,14,0],56]]},
 kuruma:{v:'sha',d:1,t:(a,b)=>a.fu-b.fu,na:['車線の数','its traffic lanes'],f:v=>[v+' 車線',v+(v==1?' lane':' lanes')],q:['車は、|何列で渡れますか。','How many lanes of cars can cross?'],k:[[[112,27,-34],[0,14.5,-1],34],[[180,40,-54],[0,8,0],55]]},
 mizu:{v:'fu',d:-1,t:(a,b)=>b.fune-a.fune,na:['水面近くで川をふさぐ割合','how much of the river it blocks'],f:p,q:['川の水を、|どれだけさえぎりますか。','How much of the river does it block?'],k:HIKU},
 haba:{v:'w',d:1,t:(a,b)=>b.mi-a.mi,na:['橋の幅','its width'],f:m,q:['並んで、|歩けますか。','Can we walk side by side?'],k:TAKA},
 sora:{v:'so',d:1,t:(a,b)=>b.mn-a.mn,na:['橋の上から見える空','the sky seen from the deck'],f:p,q:['橋の上から、|星は見えますか。','Can you see the stars from it?'],k:KO},
 hisoka:{v:'yk',d:-1,na:['横から見える面','the area seen from the side'],f:v=>[f0(v)+' m²',f0(v)+' m²'],q:['川の景色を、|じゃましませんか。','Will it get in the way of the river view?'],k:KI},
 takasa:{v:'ta',d:1,na:['いちばん高い所','its highest point'],f:m,q:['遠くからも、|目印になりますか。','Can you find it from far away?'],k:[[[165,14,-26],[0,20,2],41],[[200,16,-32],[0,20,0],54]]},
 chikai:{v:'mn',d:-1,t:(a,b)=>b.w-a.w,na:['水面から床までの高さ','the height of the deck above the water'],f:m,q:['水の近くを、|渡れますか。','Can I cross close to the water?'],k:HIKU},
 nagai:{v:'na',d:1,na:['歩く長さ','the length of the walk'],f:m,q:['ゆっくり、|散歩できますか。','Is it good for a slow walk?'],k:TAKA},
 teire:{v:'te',d:-1,na:['手入れする面','the surface to look after'],f:v=>[f0(v)+' m²',f0(v)+' m²'],q:['手入れは、|どれくらい要りますか。','How much surface will need looking after?'],k:KI},
 kasa:{v:'kasa',d:-1,na:['材料のかさ','the volume of material'],f:v=>[f0(v)+' m³',f0(v)+' m³'],q:['材料は、|どれだけ使いますか。','How much material does it take?'],k:KI},
 hikage:{v:'hi',d:1,na:['夏の午後 3 時の日かげ','the shade at 3 p.m. in summer'],f:p,q:['暑い日に、|日かげはありますか。','Is there shade on a hot day?'],k:[[[82,13,-30],[0,11,-1],37],[[172,27,-58],[0,9,0],55]]}};
export const JU={},TAKE={},MANNAKA={},ONAJI={};
for(const k in TOI){const{v,d,t}=TOI[k],a=AT.map(o=>o[v]),mx=Math.max(...a),mn=Math.min(...a),j=AT.slice().sort((x,y)=>d*(y[v]-x[v])||(t?t(x,y):0));JU[k]=j.map(o=>o.n);TAKE[k]=AT.map(o=>d>0?o[v]/mx:(mx-o[v])/(mx-mn));const c=(j[49][v]+j[50][v])/2;MANNAKA[k]=c>=100||Number.isInteger(j[0][v])&&Number.isInteger(j[99][v])?Math.round(c):+c.toFixed(1);ONAJI[k]=j.filter(o=>o[v]==j[0][v]).length-1}
// 選んだことで、失うもの
const ju=(o,v)=>1+AT.filter(q=>q[v]>o[v]).length;
export function ushinau(k,o){const r=[];
 if(k!='kuruma'&&o.sha==0)return o.w<5.6?['車は通れない。','no cars can cross.']:['車道がとれない。','there is no room for a traffic lane.'];
 if(k!='ko'&&o.mi<=5)return['子どもには、川がほとんど見えない。','a child can hardly see the river.'];
 if(o.sk>=8&&k!='saka')return[`いちばん急な坂は ${o.sk}％。`,`its steepest slope is ${o.sk}%.`];
 for(const[v,q,j,e]of[['te','teire','手入れする面は','the surface to look after is'],['fu','mizu','川をふさぐ割合は','the share of the river it blocks is'],['kasa','kasa','材料のかさは','the volume of material is']]){const i=ju(o,v);if(k!=q&&i<=20)return i==1?[`${j}、百の案でいちばん大きい。`,`${e} the largest of the hundred.`]:[`${j}、百の案で ${i} 番目に大きい。`,`${e} number ${i} of the hundred.`]}
 return o.ya?['空は、ほとんど見えない。','you can hardly see the sky.']:['雨の日は、傘がいる。','you will need an umbrella in the rain.']}
const KATA={torasu:['三角がつらなる影になる。','A shadow of linked triangles.'],toru2:['三角がつらなる影になる。','A shadow of linked triangles.'],shita:['弓と、細い線の影になる。','A shadow of a bow and fine lines.'],ue:['弓と柱の影になる。','A shadow of a bow and posts.'],ishi:['丸い窓がならぶ影になる。','A shadow with a row of round windows.'],shacho:['塔と、広がる線の影になる。','A shadow of a tower and spreading lines.'],tsuri:['二つの塔の影になる。','A shadow of two towers.'],ki:['たくさんの足の影になる。','A shadow of many legs.'],yane:['屋根の、太い帯の影になる。','The broad band of a roof.'],kyoku:['ゆるく曲がる帯の影になる。','A gently curving band.'],keta:['まっすぐな帯の影になる。','A straight band.']};
export const soete=(k,o)=>k=='kage'?KATA[o.k]:k=='tori'&&o.su?['ここに巣をかけるかは、ツバメが決める。','Whether to nest there is up to the birds.']:k=='kasa'?['値段は、まだ測れない。','Its price cannot be measured yet.']:null;
// 言葉から物差しを選ぶ（この画面の中だけで行い、どこにも送らない）
const G={
 kuruma:[[/車線|渋滞|じゅうたい|自動車|救急車|消防車|traffic|\blanes?\b|ambulance/,5],[/トラック|バス(?!ケ)|ドライブ|運転|通勤|車(?!い|椅)|くるま(?!い)|クルマ(?!イ)|\bcars?\b|truck|\bbus\b|drive/,3]],
 mizu:[[/流れ(?!星)|洪水|増水|大雨|氾濫|流木|橋脚|[川水].{0,8}(ふさ[ぎいぐがげ]|塞)|さえぎ|flood|current|\bflow|\bpiers?\b|block/,5],[/川の水/,3],[/魚|さかな|鮎|アユ|鮭|サケ|\bfish(?!ing)/,4]],
 kage:[[/影|シルエット|shadow|silhouette/,5],[/かげ(?!で|さま|ろう)|夕方|夕日|夕陽|夕焼け|夕暮れ|sunset|dusk/,3]],
 ko:[[/子ども|子供|こども|幼|背の低|目線|孫|child|\bkids?\b|toddler/,4],[/川が見|川は見|川面|眺め|ながめ|see the (river|water)|\bview/,4],[/見え|\bsee\b/,1]],
 ame:[[/雨(?!量)|傘|濡れ|ぬれ|屋根|雪|rain(?!bow)|umbrella|\broof|snow/,5]],
 tori:[[/ツバメ|つばめ|燕|鳥|小鳥|巣|コウモリ|birds?\b|swallow|martins?\b|\bnest|\bbats?\b/,5]],
 saka:[[/車いす|車椅子|車イス|くるまいす|ベビーカー|坂|段差|バリアフリー|wheelchair|stroller|\bpram|slope|steep/,5],[/お年寄り|高齢|老人|おばあ|おじい|祖母|祖父|杖|つえ|足腰|転ば|転び|疲れ|自転車|elderly|\bcane\b|\bbikes?\b|bicycle|grand(ma|pa|mother|father)/,4]],
 haba:[[/すれちが|すれ違|side by side|pass each other/,7],[/幅|並んで|手をつな|祭|屋台|マルシェ|ベンチ|座れ|座って|人ごみ|混み|\bwide|width|festival|\bbench|crowd/,4],[/広/,3]],
 fune:[[/舟|船|ふね|ボート|カヌー|カヤック|いかだ|\bboats?\b|canoe|kayak|\bship|\braft/,5],[/くぐ|下を通|pass under/,4]],
 sora:[[/星|天の川|花火|虹|\bstars?\b|firework|rainbow|milky way/,5],[/空(?!い|き|気)|お?月見|満月|月が|月は|雲|\bsky\b|\bmoon|\bclouds?\b/,4]],
 hisoka:[[/目立た|景観|風景|景色|じゃま|邪魔|なじ|馴染|控えめ|landscape|scenery|river view|quiet in|blend in|stand out|in the way/,6]],
 takasa:[[/目印|シンボル|遠くから|遠くの|ランドマーク|高い所|高さ|いちばん高|一番高|landmark|from far|\btall|how high/,5]],
 chikai:[[/水面|水に触|水にさわ|水辺|水の近く|釣り|つりが|川の近く|close to the water|touch the water|near the water|fishing/,5]],
 nagai:[[/散歩|遠回り|寄り道|ゆっくり|ジョギング|走れ|走り|デート|何歩|\bstroll\b|\bjog|detour|slow walk/,4],[/長い|長さ|長く|歩い|歩く|歩け|\bwalk|\blong\b/,2]],
 teire:[[/手入れ|さび|錆|塗り|ペンキ|掃除|維持|メンテ|点検|修理|maintain|maintenance|\brust|\bpaint|\bclean|repair|look(ing)? after/,5]],
 kasa:[[/材料|資源|費用|お金|値段|いくら|予算|税金|コスト|安く|安い|co2|二酸化炭素|温暖化|エコ|環境に|\bcost|money|price|budget|\btax|cheap|material|carbon|climate/,5]],
 hikage:[[/日かげ|日陰|日影|熱中症|日傘|日焼け|\bshade|sunburn/,7],[/暑|涼|日ざし|日差し|\bhot\b|\bheat|\bcool\b/,5]]};
const NAI=/音|風(?!景)|匂|におい|香|揺れ|ゆれ|地震|津波|雷|怖|こわ|夜道|灯|明かり|照明|壊|崩|落ち(?!る影|る橋の影)|丈夫|安全|名前|思い出|好き|美し|きれい|何年|百年|100年|長持ち|歴史|誰|sound|noise|\bwind|smell|sway|shake|earthquake|scar|\bsafe|collapse|\blight\b|\bname|memory|beautiful|\blove|years|\bwho\b/g;
export const TSURAI=/自殺|自死|飛び降り|飛びおり|とびおり|飛び込|とびこ|身投げ|死に(?!かけた|物)|死ん|死ね|死の(?!角)|死ぬ|消えたい|消えてしま|いなくなりたい|生きてい?たくな|生きるのが|suicid|kill (my|your|him|her)self|jump(ing)? off|jump(ing)? from|want to die|end my life/i;
export function erabu(t){t=t.normalize('NFKC').toLowerCase();let b=null,s=0;for(const k in G){let c=0;for(const[r,w]of G[k])if(r.test(t))c+=w;if(c>s){s=c;b=k}}const n=(t.match(NAI)||[]).length*4;return s>=2&&s>=n?b:null}
