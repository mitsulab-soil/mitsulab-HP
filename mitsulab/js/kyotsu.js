/* © mitsulab. 帯のメニュー */
(()=>{const b=document.querySelector('.mt-men'),n=document.querySelector('#mt-nav');if(!b)return;
const f=s=>{b.setAttribute('aria-expanded',s);b.textContent=s?'閉じる':'メニュー';n.classList.toggle('aku',s)};
b.onclick=()=>f(!n.classList.contains('aku'));
n.addEventListener('click',e=>{if(e.target.closest('a'))f(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.mt-obi'))f(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('aku')){f(false);b.focus()}})})();
