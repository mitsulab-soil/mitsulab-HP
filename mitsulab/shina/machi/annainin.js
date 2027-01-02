/* もりのまち：こびっとの案内役（2026-12-24）。持ち場・ふきだし・ツギと歩く。町の本体は machi.js、画面は kanko.js */
window.ANNAI=(()=>{'use strict';const M=window.MACHI;if(!M)return null;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,{hypot,sin,min,max,PI}=Math,A={},cv=document.getElementById('machi'),ko=k=>M.ko(k);let L=0;/* 0＝日本語、1＝英語 */
/* [名前]・[役]・[さわったときの一言]。英語は、町のつぶやきの代わりにも使う */
A.NA={tsugi:[['ツギ','Tsugi'],['道の案内役','Your guide'],'This way!'],gen:[['ゲン','Gen'],['大工の棟梁','Master carpenter'],'It will have a fine roof.'],shizuku:[['シズク','Shizuku'],['花守','Flower keeper'],'Have a flower.'],toki:[['トキ','Toki'],['駅員','Station keeper'],'Next stop, the bathhouse.'],konomi:[['コノミ','Konomi'],['茶屋の主','Tea-house keeper'],'Good soil today.'],uro:[['ウロ','Uro'],['森の物知り','Knows everything'],'Shh. I’m at the good part.'],nae:[['ナエ','Nae'],['畑の子','Child of the field'],'Fresh today!'],fushi:[['フシ','Fushi'],['いちばんの長老','The oldest of us'],'No hurry, no hurry.'],tane:[['タネ','Tane'],['いちばんの末っ子','The youngest of us'],'Where are you going?'],mayu:[['みー','Mee'],['ひつじ','Sheep'],'Baa.'],yuzu:[['ゆー','Yuu'],['店番のねこ','Shop cat'],'Meow.'],zakuro:[['ゆず','Yuzu'],['鳥居のことり','Bird on the gate'],'Chirp!']};
/* 見どころごとに：te＝ツギの立つ所、h＝出迎えるなかま、p＝その子の持ち場、iu＝ツギの一言、koe＝出迎えの一言 */
A.BA={
eki:{te:[86,-47],h:'tsugi',iu:['ようこそ、もりのまちへ。','Welcome to Mori Town!'],koe:['案内役の ツギです。旗を、目じるしにね。','I’m Tsugi, your guide. Look for my flag.']},
yu:{te:[-101,-45],h:'uro',p:[-80,-47],iu:['えんとつが、目じるし。','Look for the chimney.'],koe:['いい湯だ。一番ぶろは、ゆずれないな。','A fine bath. But the first dip is mine.']},
dagashi:{te:[-53,-45],h:'yuzu',p:[-35,-47],iu:['十円玉、にぎってきた？','Got your small change?'],koe:['にゃあ。（いらっしゃいませ）','Meow. (Welcome in.)']},
jinja:{te:[112,26],h:'zakuro',p:[121,14],y:29,iu:['鳥居の上を、見てみて。','Look on top of the gate.'],koe:['ちちっ。（ここだよ）','Chirp! (Up here.)']},
sakura:{te:[12,8],h:'shizuku',p:[62,10],iu:['ここで、ひと休み。','Let’s take a rest here.'],koe:['花びら、三枚 つかまえた？','Have you caught three petals?']},
yatai:{te:[-24,14],h:'nae',p:[-54,26],iu:['いいにおい。一本、どう？','Smells good. One for you?'],koe:['焼きたてだよ。たれは、こぼさないでね。','Fresh off the grill. Mind the sauce!']},
hatake:{te:[-114,8],h:'konomi',p:[-132,-8.5],iu:['土のにおいが、するね。','Can you smell the soil?'],koe:['いい大根が、できましたよ。','The radishes came out well.']}};
const OWARI=['おつかれさま。また、来てね。','That’s the whole walk. Come again!'];let ima='eki',ban=0,yurusu=false;A.tsubuyaki=false;
/* ── ふきだし */
const F=[];let fk;const kesu=()=>F.splice(0).forEach(f=>f.b.remove());A.kotoba=l=>{L=l==='en'?1:0;kesu()};
const iu=(o,t,ms=2600)=>{if(!fk){fk=document.createElement('div');fk.id='fuki';fk.setAttribute('aria-hidden','true');cv.parentElement.append(fk)}const i=F.findIndex(f=>f.o===o);if(i>=0)F.splice(i,1)[0].b.remove();const b=document.createElement('b');b.textContent=t;b.style.visibility='hidden';fk.append(b);F.push({o,b,t:ms/1000,w:b.offsetWidth})};
M.when('iu',(o,t,ms)=>{if(yurusu||(A.tsubuyaki&&!F.length))iu(o,L?A.NA[o.k][2]:t,ms)});
M.when('koma',dt=>{const W=cv.clientWidth,H=cv.clientHeight;for(let i=F.length;i--;)if((F[i].t-=dt)<=0)F.splice(i,1)[0].b.remove();F.forEach((f,i)=>{const p=M.toScreen(f.o.x,f.o.y+f.o.tall+3,f.o.z),x=min(W-f.w-8,max(8,p.x-f.w/2));let y=max(8,p.y-46);for(let j=0;j<i;j++){const g=F[j];if(Math.abs(g.y-y)<42&&x<g.x+g.w+6&&g.x<x+f.w+6)y=max(6,g.y-44)}f.x=x;f.y=y;const s=f.b.style;s.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;s.setProperty('--o',min(f.w-16,max(16,p.x-x)).toFixed(0)+'px');s.visibility=p.ok&&p.x>-10&&p.x<W+10&&p.y>0&&p.y<H+20?'':'hidden'})});
/* ── 持ち場につく。町で働く子（ゲン・トキ・フシ）は、もとの仕事のまま */
const muki=()=>M.muki??M.G.yaw,JOB={
tsugi:o=>o.iku(...A.BA[ima].te).suru('tatsu',3.4,{yaw:muki()}).suru('tefuri',1.8,{yaw:muki()}),
uro:o=>o.iku(...A.BA.yu.p).f(()=>{o.hon.visible=true}).suru('yomu',16,{yaw:.35,end:()=>{o.hon.visible=false}}),
yuzu:o=>o.iku(...A.BA.dagashi.p).suru('suwaru',9,{yaw:.45}).suru('tatsu',2,{yaw:.45}),
tane:o=>o.iku(-44+M.R()*4,-41+M.R()*3).suru(M.R()<.5?'tobu':'tatsu',2.2,{to:[-44,-60]}),
zakuro:o=>o.suru('tatsu',5,{yaw:-.9}).suru('tefuri',.8,{yaw:-.9}),
shizuku:o=>o.iku(...A.BA.sakura.p).suru('mizu',5,{to:[62,30]}).suru('tatsu',2,{yaw:.35}),
nae:o=>o.iku(...A.BA.yatai.p).suru('tatsu',3,{yaw:.3}).suru('tefuri',1.6,{yaw:.3}),
mayu:o=>o.iku(-74,14).suru('taberu',6,{yaw:.8}).suru('tatsu',2.4,{yaw:.8}),
konomi:o=>o.iku(...A.BA.hatake.p).suru('kuwa',5.2,{yaw:0}).suru('tatsu',1.6,{yaw:.4})};
const oku=(o,[x,z],y=0)=>{o.yameru();o.x=x;o.z=z;o.y=y;o.hane=y>0};
M.when('icon',()=>{for(const k in JOB){const o=ko(k),b=Object.values(A.BA).find(b=>b.h===k);oku(o,k==='tane'?[-44,-40]:k==='mayu'?[-74,14]:b.p||b.te,b?.y);o.job=JOB[k];o.yaw=o.wyaw=.35}
 /* ツギは旗を持って、腕を上げたまま歩く */
 const t=ko('tsugi'),h=new M.Katachi().box(-.5,-21,-.5,.5,-1,.5,'#c99a62').box(.5,-20.6,-.35,9.5,-14,.35,'#2f7a57').box(3.6,-18.8,-.42,6.4,-15.8,.42,'#fff6e6').mesh();t.v=26;M.dougu(t,h,'armR',-6);const p=t.pose;t.pose=function(dt){p.call(this,dt);if(!this.tsuri&&this.act!=='korobu')this.P.armR.rotation.set(-2.85,0,this.act==='tefuri'?.12+.3*sin(this.t*9):.12+.05*sin(this.t*3))}});
/* ── 出迎え・呼ぶ・ツギと歩く */
const demukae=(k,ma)=>{const b=A.BA[k];if(b.h==='tsugi')return;const o=ko(b.h);if(o.hon)o.hon.visible=false;o.yameru();if(hypot(o.x-b.p[0],o.z-b.p[1])>12)oku(o,b.p,b.y);o.suru('tatsu',ma,{yaw:muki()}).f(()=>iu(o,b.koe[L],3000)).suru('tefuri',3,{yaw:muki()})};
A.michi=(a,b)=>{const p=A.BA[a].te,q=A.BA[b].te;return[p,...M.michi(p[0],p[1],q[0],q[1])]};
/* 案内している間、車は、ツギと見ている人のあいだへ入らない。入る手前で待ち、もう中にいる車は、さっと抜ける */
let mamoru=null;const mae=(x,z,o)=>{const a=sin(M.G.yaw),b=Math.cos(M.G.yaw),u=x-o[0],w=z-o[1],s=max(-6,min(48,u*a+w*b));return hypot(u-a*s,w-b*s)};
M.yuzuru=(c,f)=>{if(!mamoru)return null;const t=ko('tsugi'),O=[mamoru,[t.x,t.z]],r=12+c.len*.5;if(O.some(o=>mae(c.x,c.z,o)<r+4))return 2.6;return O.some(o=>mae(f.x,f.z,o)<15)?0:null};
/* 相手のほうを見ても、背中は見せない（横顔まで） */
const mukau=(t,p)=>{const m=muki();if(!p)return m;const d=Math.atan2(p[0]-t.x,p[1]-t.z)-m,e=Math.atan2(sin(d),Math.cos(d));return m+max(-.9,min(.9,e))};
A.tomeru=()=>{ban++;mamoru=null;M.tsuku=null;kesu();if(M.ready)ko('tsugi').yameru()};
A.yobu=k=>{A.tomeru();if(!M.ready)return;const b=A.BA[k],t=ko('tsugi'),[x,z]=b.te;ima=k;mamoru=b.te;demukae(k,.7);
 if(still)oku(t,b.te);else if(hypot(t.x-x,t.z-z)>60){/* 遠いときは、画面のすぐ外から走ってくる */const w=[[t.x,t.z],...M.michi(t.x,t.z,x,z)];let n=52;for(let i=w.length-1;i>0;i--){const[a,c]=w[i],[e,g]=w[i-1],d=hypot(a-e,c-g);if(d>=n||i===1){const u=min(1,n/(d||1));t.x=a+(e-a)*u;t.z=c+(g-c)*u;break}n-=d}}
 const me=b.h==='tsugi';t.iku(x,z,{hashiru:1}).suru('tatsu',me?.1:2.2,{yaw:muki()}).f(()=>iu(t,b.iu[L],2700)).suru('tefuri',2.7,{yaw:muki()});if(me)t.f(()=>iu(t,b.koe[L],3200)).suru('tatsu',3.2,{yaw:muki()});t.f(()=>{mamoru=null})};
/* deru＝次へ歩きだした、tsuku＝着いた、owari＝歩き終えた */
A.aruku=(ks,{deru,tsuku,owari})=>{A.tomeru();if(!M.ready)return;mamoru=A.BA[ks[0]].te;const t=ko('tsugi'),me=++ban,ok=f=>()=>{if(me===ban)f()};oku(t,A.BA[ks[0]].te);
 const tomaru=i=>{const k=ks[i],b=A.BA[k],s=b.h==='tsugi';t.f(ok(()=>{ima=k;tsuku(i);iu(t,b.iu[L],2300);demukae(k,2)})).suru('tefuri',2,{each:()=>{t.wyaw=mukau(t)}});if(s)t.f(()=>iu(t,b.koe[L],2700)).suru('tatsu',2.7,{each:()=>{t.wyaw=mukau(t)}});else t.suru('tatsu',3.1,{each:()=>{t.wyaw=mukau(t,b.p)}})};tomaru(0);
 for(let i=1;i<ks.length;i++){const w=A.michi(ks[i-1],ks[i]).slice(1);t.f(ok(()=>{mamoru=A.BA[ks[i]].te;deru(i);M.tsuku=still?null:t}));if(still)t.f(()=>{[t.x,t.z]=w[w.length-1]});else for(const[x,z]of w)t.iku(x,z);tomaru(i)}
 t.f(ok(()=>{mamoru=null;iu(t,OWARI[L],3000);owari()})).suru('tobu',1.6)};
/* さわると、返事をする */
A.tap=(x,y)=>{const o=M.dare(x,y);if(!o)return false;yurusu=true;M.osu(o);yurusu=false;const k=M.ukete?.(o);if(k){kesu();iu(o,k[L+1],4600)};return true};
A.hajime=()=>{iu(ko('tsugi'),A.BA.eki.iu[L],5200);const b=ban;setTimeout(()=>{if(b===ban&&!document.hidden)M.chirari?.(ko('tsugi'))},1500)};return A})();
