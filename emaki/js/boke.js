/* © mitsulab. 読む所まで送ると、うしろの景色のピントが、すっと外れる。ぼけた画は先に焼いてあり、ここでは重ねる濃さだけを替える */
(()=>{const b=document.querySelector('.boke_');if(!b)return;const s=document.createElement('i');s.className='boke_i';s.setAttribute('aria-hidden','true');document.body.append(s);
/* こびっとに触れる段（data-kukkiri）がある頁は、そこを通りすぎるまで、くっきりのまま */
const k=document.querySelector('[data-kukkiri]');if(k){s.remove();new IntersectionObserver(([e])=>document.body.classList.toggle('yomi_',!e.isIntersecting),{rootMargin:'-22% 0px 99999px'}).observe(k);return}
new IntersectionObserver(([e])=>document.body.classList.toggle('yomi_',!e.isIntersecting&&e.boundingClientRect.top<0)).observe(s)})();
