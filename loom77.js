(()=>{
const en=()=>document.documentElement.lang.startsWith('en'),pick=t=>t.split('|')[+en()]||t.split('|')[0];
function row(parent,labels,fn){
 const div=document.createElement('div');parent.append(div);
 const list=labels.map((label,i)=>{let b=document.createElement('button');b.type='button';b.textContent=pick(label);b.onclick=()=>{set(i);fn(i)};div.append(b);return b});
 function set(i){list.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
 set(0);return set
}
const studies=[
['葉の震え|Leaf','音に変える|Sonify','葉の一点で生まれた揺れが、隣へ伝わる。|A tremor travels across a leaf.','同じ揺れの間隔を、音の間隔に移す。|The pulse interval becomes a sound interval.'],
['石|Stone','手記を重ねる|Journal','ひとつの輪郭を、ただの石として眺める。|A stone by the road.','「ここで待つ」。同じ輪郭が待ち合わせの目印になる。|“Wait here.” The same stone becomes a meeting place.'],
['雨|Rain','土の応答|Soil','雨の強まりを、輪を走る濃い線で追う。|Follow a rain pulse.','土の湿りは雨より遅れて変わる。二本の線のずれに注目。|Soil moisture follows rainfall with a delay.'],
['個々の記録|Readings','平均|Mean','一方の輪に、短い強雨の尖った山がある。|A short rainfall peak on one loop.','平均をとると山が消える。どちらの記録で判断するか。|Averaging hides the peak. Which record informs a decision?'],
['知覚 P|Perception','意味 M|Meaning','関係 R|Relations','物理空間　風に揺れる葉の音を聴く。|Flickering light reveals motion.','情報空間　揺れの記録から、風の通り道を読む。|The flicker signals wind.','認知空間　葉音と木漏れ日が、同じ風の動きになる。|Wind, leaves and light move together.']];
let audio;
document.querySelectorAll('[data-loom]').forEach(host=>{
 const k=+host.dataset.loom,labels=studies[k],n=labels.length/2,c=document.createElement('canvas'),g=c.getContext('2d'),out=document.createElement('output');
 c.width=990;c.height=600;host.append(c);let mode=0,angle=0,x0,turn=0,time=0,frame=0,prev=0,seen=false,last=-1;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 row(host,labels.slice(0,n),i=>{mode=i;out.textContent=pick(labels[n+i]);if(!k&&i&&window.AudioContext){audio??=new AudioContext();audio.resume();last=-1}draw()});host.append(out);out.textContent=pick(labels[n]);
 c.onpointerdown=e=>{x0=e.clientX;c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(x0!=null){angle+=(e.clientX-x0)*.012;x0=e.clientX;draw()}};
 c.onlostpointercapture=c.onpointerup=()=>x0=null;
 const {sin:S,cos:C,PI}=Math,tau=PI*2;
 function volume(t){
 const {sin,cos,PI}=Math;
 g.clearRect(0,0,990,600);
 const colors=['236,197,136','134,229,218','189,177,248'];
 const project=(x,y,z)=>{let a=angle+.28*sin(t*.51),u=x*cos(a)-z*sin(a),w=z*cos(a)+x*sin(a),q=1050/(1050-w);return [495+u*q,308+(y+w*.21)*q]};
 g.globalCompositeOperation='lighter';
 for(let k=0;k<3;k++){
 let col=colors[k],f=k===mode?1:.56,phi=k*2*PI/3+.08*sin(t*.55),cx=89*sin(phi),cy=84*cos(phi);
 const halo=g.createRadialGradient(495+cx,308+cy,0,495+cx,308+cy,230);
 halo.addColorStop(0,'rgba('+col+','+(.16*f)+')');halo.addColorStop(1,'rgba('+col+',0)');g.fillStyle=halo;g.fillRect(0,0,990,600);
 for(let j=0;j<64;j++){
 const v=j/64*2*PI;g.beginPath();
 for(let h=0;h<=140;h++){
 const u=h/140*2*PI,r=143+52*cos(v)+18*sin(3*u+v+t*.65),x=r*cos(u),y=r*sin(u)*.72+15*sin(2*u-t*.65),z=60*sin(v)+68*cos(u*2+phi+t*.35);
 const [a,b]=project(cx+x*cos(phi)-y*sin(phi),cy+y*cos(phi)+x*sin(phi),z);
 if(k===1){if(h%2===0&&j%2===0){g.fillStyle='rgba('+col+','+(.72*f)+')';g.fillRect(a,b,2.2,2.2)}}else g.lineTo(a,b)
 }
 if(k!==1){g.strokeStyle='rgba('+col+','+(.035+f*(.05+.055*cos(v+t)))+')';g.lineWidth=k===2?2.5:1.25;g.stroke()}
 }
 }
 const core=g.createRadialGradient(495,308,0,495,308,72+9*sin(t*1.6));core.addColorStop(0,'#fff6cc88');core.addColorStop(1,'#fff6cc00');g.fillStyle=core;g.fillRect(390,205,210,210);g.globalCompositeOperation='source-over'
 }
 function draw(){
 if(k===4)return volume(time*.001);
 const t=time*.001,rot=angle+.48*S(t*.55),phase=(t*.55)%1;
 g.clearRect(0,0,990,600);g.save();g.translate(495,305);g.scale(.74,.74);g.rotate(-.324);
 if(!k&&mode&&audio&&seen&&!document.hidden&&last!==Math.floor(t*.55)){
 last=Math.floor(t*.55);let osc=audio.createOscillator(),gain=audio.createGain(),a=audio.currentTime;osc.frequency.value=420;gain.gain.setValueAtTime(0,a);gain.gain.linearRampToValueAtTime(.04,a+.01);gain.gain.exponentialRampToValueAtTime(.0001,a+.35);osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+.4)}
 const paths=[];
 for(let l=0;l<(k===3?2:k===4?3:1);l++)for(let j=0;j<56;j++){
 let v=j*tau/56,cv=C(v),sv=S(v),p=new Path2D(),depth=0;
 for(let a=0;a<=168;a++){
 let u=tau*a/168,x,y,z=90*cv,r;
 if(!k){r=255+90*cv+40*S(5*u+sv)+32*Math.exp(-7*(1-C(u-phase*tau)));x=r*C(u);y=r*S(u)*.64+110*sv+58*S(3*u);z=95*sv}
 if(k===1){r=262+113*cv*C(1.5*u);x=r*C(u);y=r*S(u)*.82+118*cv*S(1.5*u)+25*sv;z=105*cv*C(1.5*u)-55*sv}
 if(k===2){r=225+70*C(3*u)+56*cv;x=r*C(2*u);y=r*S(2*u)*.86+96*S(3*u)+50*sv;z=130*C(3*u)+55*cv}
 if(k===3){r=164+55*cv+(l?0:mode?4:92*Math.exp(-90*(1-C(u+1.15))));x=r*C(u)+120*(1-2*l);y=r*S(u)*1.24+46*sv+105*(1-2*l)*C(u);z=95*sv+85*S(u)*(1-2*l)}
 if(k===4){r=225+34*cv+24*S(3*u+t);x=r*C(u);y=r*S(u)*.52+48*sv;z=r*S(u)*.77;let d=l*PI/3+t*.14;[x,y]=[x*C(d)-y*S(d),x*S(d)+y*C(d)]}
 let Z=z*C(rot)-x*S(rot),w=1600/(1600-Z);depth+=Z;p.lineTo((x*C(rot)+z*S(rot))*w,y*w)
 }
 paths.push([depth/169,p,l,j])}
 for(let [d,p,l,j] of paths.sort((a,b)=>a[0]-b[0])){
 g.strokeStyle=['#124c50','#803e29','#194f3f','#34395c','#ccfff4'][k];g.globalAlpha=(k===4?.32:.54)+d*.001;g.lineWidth=1.65;
 if(k===2&&(j===3||mode&&j===29)||k===4&&(mode===2||mode===l)&&j===2||k===1&&mode&&j===18){g.strokeStyle=k===4?'#ffdf9c':'#b56025';g.globalAlpha=.98;g.lineWidth=5;g.setLineDash([110,9000]);g.lineDashOffset=-(t*390+(k===2?j*9:0))%2900}
 g.stroke(p);g.setLineDash([])}
 g.restore()}
 function tick(ts){if(!seen)return;if(ts-prev>40){time+=Math.min(70,ts-prev);prev=ts;draw()}frame=requestAnimationFrame(tick)}
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;cancelAnimationFrame(frame);if(seen){draw();if(!reduced)frame=requestAnimationFrame(tick)}}).observe(host)
});
const story=document.querySelector('#story82');
if(story){
const nodes=[...document.querySelectorAll('.qnode')],tabs=[...document.querySelectorAll('.qbody .loom77 button')];
let active=-1;
function focus(i){active=i;nodes.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
story.textContent=i<0?document.querySelector('.qbody .loom77 output').textContent:nodes[i].dataset[en()?'e':'j']}
nodes.forEach((b,i)=>b.onclick=()=>{let next=active===i?-1:i;tabs[[0,2,0,1,1,2][i]].click();focus(next)});
tabs.forEach(b=>b.addEventListener('click',()=>focus(-1)));focus(-1);
}
const walk=document.querySelector('#walk77');if(!walk)return;
const data=[
['大宮|Omiya','09/?start=4','二の鳥居で立ち止まり、柱のすぐ奥にある一本の木を覚える。次は道具を選び、同じ木に戻ろう。|Stop at the second gate. Pick a tree behind a pillar, then revisit it with a tool.','柱と葉のすき間に空を探す。メガネを外すと、先に目に入る色は？|Find the sky between leaves and pillar. Remove the glasses. Which colour stands out?','鳥居の下で、木の上から届く声に合わせて振り向く。|Under the gate, turn toward a call in the canopy.','時刻を動かし、柱の影が木陰に重なる瞬間を探す。|Turn the dial until the pillar’s shadow meets the shade.','木の根元を通る地形の線を追う。雨は道のどちら側へ流れそう？|Follow the contours at the roots. Which way might rain run?','目の高さを変え、柱の陰に木が隠れる位置を探す。|Change eye height. Where does the tree slip behind the pillar?','柱から木肌へ、指を滑らせる。どこで手ざわりが変わる？|Trace the pillar, then bark. Where does the texture change?'],
['川越|Kawagoe','12/','鐘を頼りに蔵の町を歩く。塔が隠れたら、軒の切れ目を一つ覚えておこう。|Follow the bell through town. When the tower disappears, remember a gap in the eaves.','仲町で黒い蔵と木の格子を見比べる。メガネを掛けても輪郭が残るのは？|At Nakamachi, compare a dark storehouse and a lattice. Which outline survives the glasses?','塔の見えない角で鐘の方角を予想する。ゆっくり振り向き、矢印と比べよう。|At a blind corner, guess the direction of the bell. Turn slowly and check the arrow.','札の辻で昼から夕方へ。東西と南北、先に影が道を渡るのは？|At Fudanotsuji, move from noon to dusk. Which street falls into shade first, east–west or north–south?'],
['渋谷|Shibuya','14/','坂を下る雨粒になって、交差点の先まで進む。どこで上りに変わる？|Follow a raindrop downhill past the crossing. Where does the pavement start climbing?','歩道の縁と白線を見比べる。色が変わっても坂の向きを読めるのは？|Compare the kerb and painted lines. Which still shows the slope when colours shift?','交差点に背を向けて坂を上る。振り向く前と後で、一番近くに感じる音は変わる？|Walk uphill away from the crossing. Turn around. Does the nearest sound change?','正午から夕方へ針を進める。坂の上と交差点、最後まで光が残るのは？|Turn from noon to dusk. Where does light linger, uphill or at the crossing?']];
data[1].push('菓子屋横丁で低い方を示す矢印を追う。路地を曲がると、矢印は道を横切るだろうか。|Follow the downhill arrow in Candy Alley. Does it point across the lane after the bend?','時の鐘を見上げたまま目線を下げる。塔の先が軒に隠れたら、何歩でまた見える？|Lower your viewpoint looking up at the bell tower. If the tip vanishes, count steps until it returns.','蔵の壁から格子へ指を動かす。繰り返す凹凸はどこから始まる？|Trace the wall toward the lattice. Where does a repeating ridge pattern begin?')
data[2].push('道の傾きで谷底を予想し、地形の線で確かめる。道と谷は同じ方を向く？|Predict the valley floor from the slope. Check the contours. Does the street follow the valley?','目線を下げて横断歩道の白線を数える。奥の二本が重なって見える高さは？|Lower your gaze and count the stripes. When do the far two seem to merge?','歩道と車道を順に触る。目を離しても境目を言い当てられそう？|Touch pavement and road in turn. Could you find the edge without looking?')
data.push(['胡蝶島|Kochojima','58/?z2=1&at=beach','浜から森の端を探す。海と陸の境目は、どこまで続く？|Find the edge of the forest from the beach.','波打ち際の白と花の白。草むらから先に浮かぶのは？|Compare white surf and white flowers.','波を背にしてから振り向く。目を閉じて海の方角を探す。|Turn away and listen for the sea.','浜の木を一本選び、夕方へ針を回す。影の先は海に近づく？|Pick a tree and turn toward dusk. Does its shadow tip move closer to the sea?','浜の曲線をたどる。潮が引けば、今の道はどこまで広がる？|Imagine this beach at low tide.','草の高さまで目線を下げる。塔と水平線、先に草に隠れるのは？|Lower your view into the grass. Which disappears first, the tower or the horizon?','砂から草へ指を滑らせる。色の境目と手ざわりが変わる場所は重なる？|Trace sand into grass. Do colour and texture change at the same point?']);
const routes=['','glasses','phones','dial','lantern','hat','glove'];
const tools=['自分の目|Unaided','いきものメガネ|Creature glasses','ききみみヘッドホン|Listening headphones','ときのダイヤル|Time dial','じかんランタン|Time lantern','なりきりぼうし|Transformation hat','さわれるグローブ|Touch gloves'];
let city=0,step=0;const out=document.createElement('output'),link=document.createElement('a');
const selectCity=row(walk,data.map(d=>d[0]),i=>{city=i;after.open=false;update()});
const view=document.createElement('div');view.className='view82';view.innerHTML='<img alt=""><span></span>';walk.append(view);const chooseTool=row(walk,['自分の目|Unaided','色と形|Colour & form','響き|Sound','時間|Time','地形と記憶|Land & memory','視点|View','質感|Texture'],i=>{step=i;update()});
out.setAttribute('aria-live','polite');
const quiz=document.createElement('div'),hint=document.createElement('output');
const riddles=[
['葉が落ち、影が消えた。枝を探す手がかりは？|The leaves are gone. How do you find the branch?', '昨日の影|Yesterday’s shadow','幹の分かれ方|Forks in the trunk',1,'影は動いても、幹の分かれ方は一晩では変わりにくい。|The fork outlasts the shadow.'],
['軒下に続く影が途切れた。路地かどうか確かめるには？|How can you check for an alley?', '壁の奥行きを見る|Look past the wall','影の濃さを見る|Compare shade',0,'瓦の奥にもう一つの壁が続けば、通りの向きを推測できる。|Walls reveal the direction of a lane.'],
['谷の向きを確かめるには？|Which reveals the valley?', 'ビルの高さ|Tower height','道の傾きと排水の向き|Slope and drainage',1,'目線を足元に戻すと、雨の通り道が地形の手がかりになる。|Drainage gives clues to the terrain.']];
riddles.push(['潮が満ちても同じ場所を探すには？|What stays in place as the tide rises?','波の先端|Edge of a wave','岬と塔が重なる方向|Alignment of tower and cape',1,'海面が動いても、二つの目印が重なる向きは岸をたどる手がかりになる。|Two fixed landmarks give a bearing.']);
const photos=['omiya','kawagoe','shibuya'].map(k=>({src:'img/apps/play-20261120/'+k+'_aoi_1280.webp'}));
const note=document.createElement('textarea');note.maxLength=300;note.rows=2;note.placeholder=pick('見え方が変わったものをひとつ記す（この端末のみ）|One detail you noticed · this device only');note.setAttribute('aria-label',note.placeholder);
const drafts=new Map(),previous=document.createElement('p'),again=document.createElement('button'),status=document.createElement('small');
status.setAttribute('role','status');
again.type='button';
again.style.cssText='display:block;margin:8px auto;color:#ffdfa7';
previous.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
quiz.style.flexDirection='column';
const next=[4,5,0,1,3,6,2];
let key,source;
note.oninput=()=>{
 drafts.set(key,note.value);
 try{localStorage.setItem(key,note.value);status.textContent=pick('この端末に保存しました|Saved on this device')}
 catch{status.textContent=pick('保存できません。この画面を閉じると消えます。|Unsaved. Closing this page clears your note.')}
};
again.onclick=()=>{
 source={city,step,text:note.value.trim()};
 step=next[step];chooseTool(step);after.open=false;update(true);
 link.focus({preventScroll:true});out.scrollIntoView({block:'center'});
};
function update(revisit=false){
 if(!revisit)source=null;
 previous.hidden=!source?.text;
 previous.textContent=source?.text?pick(tools[source.step])+'　“'+source.text+'”':'';
 status.textContent='';
 again.textContent=pick('同じ場所を、次は|Revisit with ')+pick(tools[next[step]])+pick('で見る →| →');
key='ml.walk.82.'+city+'.'+step;note.value=drafts.get(key)||'';if(!drafts.has(key))try{note.value=localStorage.getItem(key)||''}catch{}
view.firstChild.src=city===3?'x/58/poster_float_pc.webp':photos[city].src;
view.lastChild.textContent=pick(['実在のまち　大宮｜氷川参道|Omiya · Hikawa','実在のまち　川越｜蔵造り|Kawagoe · Kurazukuri','実在のまち　渋谷｜谷の街|Shibuya · Valley','バーチャルな世界｜胡蝶島|Virtual · Kochojima'][city]);
quiz.replaceChildren();hint.textContent='';let r=riddles[city];let title=document.createElement('p');title.textContent=pick(r[0]);quiz.append(title);let set=row(quiz,r.slice(1,3),i=>hint.textContent=i===r[3]?pick(r[4]):pick(['曇って影が消えたら、木のどこを見る？|On a cloudy day, what part of the tree would you look at?', '雲が通れば影も薄くなる。角を一歩回ってみよう。|A cloud can soften a shadow. Step around the corner.', 'ビルの階数が違っても、雨の流れる向きはどうだろう？|Would adding a storey change the path of rain?', '次の波が引いたとき、同じ印はどこにある？|Where will that mark be when the wave retreats?'][city]));set(-1);let d=data[city];const lead=document.createElement('strong');
lead.style.cssText='display:block;color:#ffdfa7;font-weight:500';
lead.textContent=pick(['二の鳥居|Second gate','鐘の町|Bell town','谷の底|Valley floor','森と浜|Forest and beach'][city])+'　／　'+pick(tools[step]);
out.replaceChildren(lead,pick(d[2+step]));
link.href='x/'+d[1]+(step?(city===1||city===2?'?':'&')+'tool='+routes[step]:'');
if(step===2)out.append(document.createElement('br'),pick('到着したらヘッドホンに触れて音を開く。|Tap the headphones on arrival to enable sound.'));link.textContent=(city?pick(d[0])+pick('の3D空間へ| in 3D'):step?pick('この道具で大宮を歩く|Walk Omiya with this tool'):pick('大宮を歩く|Walk Omiya'))+'　↗'}
link.target="_blank";link.rel="noopener";const after=document.createElement('details'),summary=document.createElement('summary');
summary.textContent=pick('歩いたあとに、一問|After your walk · one question');
summary.style.cssText='cursor:pointer;padding:12px;font-size:14px';
after.append(summary,quiz,hint);after.append(note);after.append(status,again);walk.append(previous,out,link,after);update();
document.querySelectorAll('#qMap a[data-city]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey)return;const i=+a.dataset.city;e.preventDefault();city=i;step=[1,2,3,1][i];selectCity(i);chooseTool(step);after.open=false;update();document.querySelector('button.path18[data-tab="development"]').click();requestAnimationFrame(()=>walk.scrollIntoView({block:'center'}))}));
})();
(()=>{
 const root=document.querySelector('.qbody'),ns='http://www.w3.org/2000/svg';
 if(!root)return;
 const nodes=[...root.querySelectorAll('.qnode')],net=document.createElementNS(ns,'svg');
 net.setAttribute('aria-hidden','true');net.classList.add('q84net');root.append(net);
 const links=[[0,1],[1,3],[3,5],[5,4],[4,2],[2,0]];
 function draw(){
 const {width:w,height:h,left,top}=root.getBoundingClientRect();if(!w)return;
 const pos=nodes.map((b,i)=>{let r=b.getBoundingClientRect();return [(i%2?r.left-6:r.right+6)-left,r.top+r.height/2-top]});
 net.replaceChildren();
 links.forEach(([i,j],k)=>{
 const [x,y]=pos[i],[u,v]=pos[j],mid=y===v?w*.5:(x+u)*.5+(i%2?-1:1)*w*.055,dy=y===v?(k===0?-.12:.12)*h:0;
 const d='M'+x+' '+y+' C'+mid+' '+(y+dy)+' '+mid+' '+(v+dy)+' '+u+' '+v;
 const active=[i,j].some(n=>nodes[n].getAttribute('aria-pressed')==='true');
 for(const flow of [false,true]){
 const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('pathLength','100');
 if(active)p.classList.add('hot');if(flow){p.classList.add('flow');p.style.animationDelay=-k*1.47+'s'}net.append(p)
 }
 });
 }
 const ro=new ResizeObserver(draw);[root,...nodes].forEach(n=>ro.observe(n));root.addEventListener('click',()=>requestAnimationFrame(draw));draw();
})();
