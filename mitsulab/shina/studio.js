(()=>{
 const books=window.MORI_BOOKS;
 const stage=document.querySelector('.library'),nav=stage.querySelector('.booknav'),shelf=stage.querySelector('.shelf');
 let i=0;
 function showBook(step){
  i=(i+step+books.length)%books.length;
  const [slug,name,,tint]=books[i];
  stage.style.setProperty('--tint',tint);
  [...shelf.children].forEach((el,j)=>{
   const book=books[(i+j-1+books.length)%books.length];
   el.querySelector('img').src='cover-'+book[0]+'.jpg';
   if(j!==1)el.setAttribute('aria-label',book[1]+'を選ぶ');
  });
  shelf.querySelector('a img').alt=name+'を試し読み';
  for(const a of stage.querySelectorAll('.bookstage a'))a.href=slug+'.html#read';
  nav.querySelector('small').textContent=String(i+1).padStart(2,'0')+' / 09';
  nav.querySelector('b').textContent=name;
 }
 for(const row of [shelf,nav])row.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>showBook(j?1:-1));
 showBook(0);
})();

if('IntersectionObserver' in window && Element.prototype.animate){
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   observer.unobserve(entry.target);
   if(!preference.matches)entry.target.animate([
    {opacity:.4,transform:'translateY(22px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:720,easing:'cubic-bezier(.2,.7,.2,1)'});
  }
 },{threshold:.08});
 document.querySelectorAll('#shop .sets>div,#order li').forEach(el=>observer.observe(el));
}

(()=>{
 const menu=document.querySelector('#business');
 if(!menu)return;
 const moods=[...document.querySelectorAll('.moods button')];
 const proof=document.querySelector('.proof'),picture=proof.querySelector('img');
 let selected=0;
 function showChoice(i){
  selected=i;
  const id=menu.value+'-'+(i+1);
  const sector=menu.selectedOptions[0].textContent;
  moods.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
  picture.src='assets/card-'+id+'.jpg';
  picture.alt=sector+'のホームページ見本・'+moods[i].textContent;
  proof.href='preview/'+id+'.html';
  document.querySelector('#journey').href='website.html?gyoshu='+menu.value+'&style='+(i+1)+'#flow';
  document.querySelector('#mood').textContent=sector+'　／　'+moods[i].getAttribute('aria-label');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   proof.querySelector('div').animate?.([{transform:'rotateY(-24deg) translateZ(-60px)',opacity:.5},{transform:'rotateY(0deg)',opacity:1}],{duration:570,easing:'cubic-bezier(.16,.75,.28,1)'});
  }
 }
 menu.onchange=()=>showChoice(selected);
 moods.forEach((el,i)=>el.onclick=()=>showChoice(i));
 if(menu.value!=='kenchiku')showChoice(0);
})();

(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!window.IntersectionObserver||!Element.prototype.animate)return;
 const enter=new IntersectionObserver(entries=>{
  for(const item of entries){
   if(!item.isIntersecting)continue;
   const el=item.target;
   enter.unobserve(el);
   if(reduced.matches)continue;
   const right=el.parentElement.matches(':nth-child(even)');
   el.animate([{transform:'perspective(1100px) translateY(36px) rotateX(12deg) rotateY('+(right?-7:7)+'deg)',opacity:.6},
    {transform:'perspective(1100px) translateY(0) rotateX(0) rotateY(0)',opacity:1}],
    {duration:760,easing:'cubic-bezier(.15,.68,.2,1)'});
  }
 },{threshold:.1});
 document.querySelectorAll('.bookstage,.invitation h2').forEach(el=>enter.observe(el));
})();
