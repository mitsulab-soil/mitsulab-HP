(()=>{
 const read=document.querySelector('#read'),viewer=document.getElementById('viewer');
 const pics=[...read.querySelectorAll('.sample-leaf img')];
 const tools=document.createElement('div');
 tools.className='leaf-tools';
 tools.innerHTML='<button type="button" aria-label="前の見本">← 前へ</button><output aria-hidden="true"></output><button type="button" aria-label="次の見本">次へ →</button>';
 const [prev,next]=tools.querySelectorAll('button');
 const closeButton=viewer.querySelector('.close');
 closeButton.onclick=()=>viewer.close();
 closeButton.autofocus=true;
 tools.append(closeButton);viewer.prepend(tools);
 const photo=viewer.querySelector('img');
 const description=document.createElement('span');
 description.id='page-description';
 description.setAttribute('aria-live','polite');
 description.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
 viewer.append(description);
 viewer.setAttribute('aria-describedby',description.id);
 let pos=0;
 function change(i){
  if(i<0||i>=pics.length)return;
  description.textContent='見本'+(i+1)+'枚目、全'+pics.length+'枚。'+pics[i].alt;
  pos=i;photo.src=pics[i].src;photo.alt=pics[i].alt;
  tools.querySelector('output').textContent=(i+1)+' / '+pics.length;
  prev.disabled=i===0;next.disabled=i===pics.length-1;
  viewer.scrollTop=0;
 }
 prev.onclick=()=>{change(pos-1);next.focus()};
 next.onclick=()=>{change(pos+1);prev.focus()};
 viewer.addEventListener('keydown',e=>{
  if(prev.hidden||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();change(pos+(e.key==='ArrowLeft'?-1:1));
  if(!viewer.contains(document.activeElement))(pos?prev:next).focus();
 });
 document.querySelectorAll('.preview').forEach(b=>b.addEventListener('click',()=>{
  const i=pics.indexOf(b.querySelector('img'));
  prev.hidden=next.hidden=tools.querySelector('output').hidden=i<0;
  if(i>=0)change(i);
  else description.textContent=b.querySelector('img').alt;
 },true));
 let start=null;
 photo.addEventListener('touchcancel',()=>{start=null},{passive:true});
 photo.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 photo.addEventListener('touchend',e=>{
  if(!start||prev.hidden||window.visualViewport?.scale>1)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))change(pos+(dx<0?1:-1));
  start=null;
 },{passive:true});
 const button=document.querySelector('#listen'),status=document.querySelector('#voice-state');
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 let active=null;
 function reset(msg=''){
  active=null;button.textContent='絵の説明を聞く';button.setAttribute('aria-pressed','false');status.textContent=msg;
 }
 function stop(){if(active){reset();speechSynthesis.cancel()}}
 button.hidden=false;reset();
 button.onclick=()=>{
  if(active){stop();return}
  const voice=new SpeechSynthesisUtterance(pics.map((p,i)=>'見本'+(i+1)+'枚目。'+p.alt).join('　'));
  voice.lang='ja-JP';voice.rate=.93;active=voice;
  voice.onend=()=>{if(active===voice)reset()};
  voice.onerror=()=>{if(active===voice)reset('音声を再生できません。絵の下の説明をご覧ください。')};
  button.textContent='読み上げを停止';button.setAttribute('aria-pressed','true');
  speechSynthesis.speak(voice);
 };
 window.addEventListener('pagehide',stop);
})();
