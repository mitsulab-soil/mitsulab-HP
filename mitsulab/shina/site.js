const books=[
['おしごと図鑑','道具と働く人の姿から、仕事の手順をたどります。',0],
['ちちぶ札所図鑑','境内を上から眺めながら、秩父の札所を巡ります。',0],
['ことしは図鑑','年齢を手がかりに、人生のさまざまな出来事を集めた一冊。',1],
['はじめまして図鑑','暮らしの中の小さな「初めて」を、箱庭の場面に。',1],
['きょうは図鑑','日付からページを開く、一日ごとの図鑑。',1],
['さよなら図鑑','別れの日の記憶を、風景やしぐさからたどります。',1],
['わすれもの図鑑','日々の暮らしに置き忘れたものを探します。',1],
['ばんどう札所図鑑','坂東の札所を巡る、境内の絵の図鑑。',0],
['さいこく札所図鑑','西国の札所を、一寺ずつ箱庭に描きました。',0]]
const services=[
['絵と図','Illustration','工場の工程図、施設の鳥瞰図、観光マップ','誰がどこで何をするのか。写真や配置図をもとに、見せたい場面を一枚にまとめます。','おしごと図鑑4.jpg','自社作品からの表現例 ｜ 大工の仕事'],
['ホームページ','Web','新規制作・改修　1ページ 98,000円（税込）','会社の仕事や強みを整理し、見本を選んでいただいてから、文章と写真を一つのページにまとめます。','sp-kenchiku-2.jpg','ホームページ制作見本 ｜ 建築'],
['アプリ開発','Applications','まち歩き、学習、施設案内のWebアプリ','町の中で目印を見つけ、気づいたことを記録する。現場での体験を、スマートフォンで使える道具に仕立てます。','town.webp','まちの観察帳 ｜ 自社試作']]
const $=s=>document.querySelector(s)
const prices=['描く範囲・点数・用途からお見積もり','約2週間　／　制作の月額料金なし','機能・画面数・更新方法からお見積もり']
const paths=['jobs','chichibu','year','first','today','goodbye','forgotten','bando','saikoku']
const thumbnails=['おしごと図鑑4.jpg','web.jpg','town.webp']
$('#list').innerHTML=services.map(([n,e,d],i)=>i===1?'':`<button onclick="show('s${i}')">
<span class="frame"><img src="${thumbnails[i]}" alt=""></span>
<span class="description"><small>${e}</small><strong>${n}</strong><span>${d}</span>
<span class="price">${prices[i]}</span></span><b>↗</b></button>`).join('')
const detail=$('#detail')
function turn(step){
 const pair=[...document.querySelectorAll('#detail .spread img')]
 const pic=$('#zoom img')
 const idx=pair.findIndex(x=>x.src===pic.src)
 enlarge(pair[(idx+step+pair.length)%pair.length])
}
function enlarge(img){
 const view=$('#zoom'),pic=view.querySelector('img')
 pic.src=img.src
 pic.alt=img.alt
 if(!view.querySelector('.turn'))view.insertAdjacentHTML('afterbegin','<button class="turn" onclick="turn(1)">隣のページへ ⇄</button>')
 view.querySelector('.turn').hidden=!img.closest('.spread')
 if(!view.open)view.showModal()
 view.scrollTop=0
}
function preview(src,alt){
 return `<button class="preview" aria-label="${alt}を拡大" onclick="enlarge(this.firstElementChild)"><img src="${src}" alt="${alt}"><span>＋ 拡大</span></button>`
}
function show(id,from=''){
 let html='',i=+id.slice(1)
 if(id==='s1'){location.href='website.html';return}
 if(id==='town')html=`<small>3D MODEL</small><h2>日本の町</h2>${preview('town.webp','日本の町の立体模型')}<p>銭湯、商店、バス停。図鑑の絵に登場する町の部品を立体にした、制作中の素材集です。</p><button class="outline" onclick="show('s0','town')">町や施設の絵を相談する　→</button> <a class="solid" href="town.html">町を探索・3D素材を見る　→</a>`
 else if(id[0]==='b'){
  let [n,d]=books[i],s=0,buy={"おしごと図鑑": "https://mitsulab.booth.pm/items/9459182", "ちちぶ札所図鑑": "https://mitsulab.booth.pm/items/9459211", "ことしは図鑑": "https://mitsulab.booth.pm/items/9459192", "はじめまして図鑑": "https://mitsulab.booth.pm/items/9459201", "きょうは図鑑": "https://mitsulab.booth.pm/items/9459199", "さよなら図鑑": "https://mitsulab.booth.pm/items/9459205", "わすれもの図鑑": "https://mitsulab.booth.pm/items/9459206", "ばんどう札所図鑑": "https://mitsulab.booth.pm/items/9459213", "さいこく札所図鑑": "https://mitsulab.booth.pm/items/9459218"}[n]
  html=`<small>自社作品　／　試し読み</small><h2>${n}</h2><p>${d}</p>${buy?`<a class="solid" href="${buy}">PDF版を購入　500円 ↗</a>`:""}<div class="spread">${[4,5].map(p=>preview(n+p+'.jpg',n+' 本文見本'+(p-3))).join('')}</div>
  <div class="tools"><button class="solid" onclick="show('s${s}','${id}')">${services[s][0]}の制作について　→</button><button class="outline" onclick="show('b${(i+1)%books.length}')">次の本　→</button><a class="pageLink" href="${paths[i]}.html">この本の紹介ページ　→</a></div>`
 }else{
  let [n,e,d,p,img,cap]=services[i]
  html=`${from?`<button class="back" onclick="show('${from}')">← ${from==='town'?'日本の町':books[+from.slice(1)][0]}に戻る</button>`:''}
  <small>${e}</small><h2>${n}</h2><p>${p}</p>
  <div class="example">${preview(img,cap)}<div><h3>料金と納期</h3><p>${i===1?d+'。制作期間は約2週間です。買い切りで月額料金はありません。':prices[i]+'。ご希望の納期をお知らせください。'}</p><h3>ご依頼の流れ</h3><p>ご相談 → お見積もり → 制作・校正 → 納品</p></div></div><p>${cap}</p>
  ${i===2?'<a class="outline" href="town.html#walk">案内アプリの試作を体験　→</a>':''}
  <a class="solid" href="mailto:official@mitsulab.jp?subject=${encodeURIComponent(n+'の制作相談'+(from?'（'+(from==='town'?'日本の町':books[+from.slice(1)][0])+'を見て）':''))}">メールで相談する　↗</a>
  ${i===1?'<a class="outline" href="website.html">新規制作・改修の見本と料金　→</a>':''}`
 }
 $('article').innerHTML=html
 $('article h2').id='title'
 if(!detail.open)detail.showModal()
 detail.scrollTop=0
 $('.close').focus()
}
const links=[...document.querySelectorAll('#nav a[href^="#"]')]
function mark(){
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.36).sort((a,b)=>$(a.hash).offsetTop-$(b.hash).offsetTop).pop()
  for(const a of links){
  if(a===current)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
}
addEventListener('scroll',mark,{passive:true})
addEventListener('resize',mark)
mark()
