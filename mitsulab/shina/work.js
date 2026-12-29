const get=id=>document.getElementById(id)
for(const button of document.querySelectorAll('.preview')){
 button.onclick=()=>{
 const pic=get('viewer').querySelector('img')
 pic.src=button.firstElementChild.src
 pic.alt=button.firstElementChild.alt
 get('viewer').showModal()
 get('viewer').scrollTop=0
 }
}
if(get('choices')){
 const items=[
 ['sento',40,24,'銭湯の煙突','屋根より高い煙突から、のれんのかかる入口へ。遠くから見える目印と、近くで見える目印を探してみましょう。'],
 ['bus',39,43,'通りを走るバス','バスを降りたら、どの道を歩きますか。車道を渡る場所や、道の向こうの店に目を向けてみましょう。'],
 ['sakura',60,25,'屋根の間の桜','春を教えてくれる花びら。花が散ったあとの夏に、この道を案内するなら何を目印にしますか。']]
 const buttons=[...get('choices').children]
 buttons.forEach((button,i)=>button.onclick=()=>{
  const [name,x,y,title,copy]=items[i]
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
  get('pin').style.cssText='left:'+x+'%;top:'+y+'%'
  get('object').src='town_'+name+'.webp'
  get('target').textContent=title
  get('story').textContent=copy
 })
 buttons[0].click()
}
if(get('walk')){
 const note=document.createElement('div')
 note.className='journal'
 note.innerHTML='<small>FIELD NOTES　／　まちの観察帳</small><h3 id="question"></h3><label for="entry">発見したこと</label><textarea id="entry" rows="3" maxlength="500" placeholder="見つけた色や形、音などを記録しましょう。"></textarea><p id="count" aria-live="polite"></p><button class="outline" id="export">観察帳を保存　↓</button>'
 get('walk').append(note)
 let saved=true
 let logs=['','',''],current=0
 try{const a=JSON.parse(localStorage.getItem('mori-field-1'));if(Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='string'))logs=a}catch{saved=false}
 const labels=['建物','移動','季節']
 const count=()=>get('count').textContent=logs.filter(x=>x.trim()).length+' / 3 件　'+(saved?'このブラウザーに自動保存。入力内容は送信されません。':'一時保存中。閉じる前に観察帳を保存してください。')
 function pick(i){
 current=i
 get('question').textContent=['屋根や入口に、どんな目印を見つけましたか。','通りを渡るとき、何が見えそうですか。','季節が変わると、どんな色が増えるでしょう。'][i]
 get('entry').value=logs[i];count()
 }
 document.querySelectorAll('#choices button').forEach((b,i)=>b.addEventListener('click',()=>pick(i)))
 get('entry').oninput=e=>{logs[current]=e.target.value;try{localStorage.setItem('mori-field-1',JSON.stringify(logs));saved=true}catch{saved=false}count()}
 get('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['まちの観察帳　mitsulab\n\n'+labels.map((x,i)=>x+'\n'+logs[i]).join('\n\n')],{type:'text/plain;charset=utf-8'}));a.download='まちの観察帳.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
 pick(0)
}
