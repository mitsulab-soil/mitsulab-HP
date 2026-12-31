/* © mitsulab. 読む所まで送ると、うしろの景色のピントが、すっと外れる。ぼけた画は先に焼いてあり、ここでは重ねる濃さだけを替える */
(()=>{const b=document.querySelector('.boke_');if(!b)return;const s=document.createElement('i');s.className='boke_i';s.setAttribute('aria-hidden','true');document.body.append(s);
new IntersectionObserver(([e])=>document.body.classList.toggle('yomi_',!e.isIntersecting&&e.boundingClientRect.top<0)).observe(s)})();
