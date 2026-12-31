/* どのアプリからも mitsulab.jp へ一手で戻る字。© mitsulab. All rights reserved.
   使い方：<script defer src="https://mitsulab.jp/mitsulab/js/hp-he.js"></script>（mitsulab.jp の中は /mitsulab/js/hp-he.js）
   data-iro="sumi"＝明るい景色の上の墨の字／data-pc・data-sp・data-yoko="左から,上から"（px。負は右から・下から）＝置き場所
   data-uchi="#帯"＝すでにある帯の先頭に入れる／data-nagare＝本文の先頭に置き、頁と一緒に流れる
   data-kakusu="式"＝その式に合う物が画面に出ている間は隠す。書体＝Cormorant Garamond（SIL OFL 1.1）の八文字だけ */
(()=>{
const s=document.currentScript;if(!s||self!==top||document.getElementById('hp-he'))return;
const d=s.dataset,k=d.iro==='sumi',st=document.createElement('style'),a=document.createElement('a');
const oku=(v,z)=>{const[x,y]=(v||z).split(',').map(Number);return(x<0?`right:calc(${-x}px + env(safe-area-inset-right));left:auto;`:`left:calc(${x}px + env(safe-area-inset-left));right:auto;`)+(y<0?`bottom:calc(${-y}px + env(safe-area-inset-bottom));top:auto`:`top:calc(${y}px + env(safe-area-inset-top));bottom:auto`)};
st.textContent=`@font-face{font-family:"hp-he";font-style:italic;font-weight:500;src:url(data:font/woff2;base64,d09GMgABAAAAAAVwAA8AAAAACUwAAAUWAAQAQgAAAAAAAAAAAAAAAAAAAAAAAAAAGhYbIBwwBmA/U1RBVEAATBEIColUhz4BNgIkAyQLFAAEIAWCTAcgGyEHUZQOTgviZ0I2ZOJrGKppscnr3Fx0MZ4QFiHM+Ut9E0E2Rs7eE6MmaIUn8k0VORYK2Fc6Ikl4w//mAm3AyrfGc9q4GRnzmJH5VZfMyLzo5CpyZJuINc+MKh41kqDBnxGx+FDeAIAD+f//e6d/euGyX95JKMT/27cxho21gLIlFkYvnb4GcEKBWicT61oiqabg71ApUInKkxBKJddRrhMLvLEVxgChEHIGIMwkC9Io7tjFbQD480eOqR8Fx20ujNfxVRHpehLnL/bvVfiRyPISKQblXz0+CPykODf0/xGFuwFggriaSsK9pIOeTmiUYINtF041B4hCPgFjAEHhQrVW09XwV6wZGQZxGwucUGoqpXwZq8Zyp9uTo1qjM2JwRMkb7B35QR7IfblzEANrJq8GoQxej1fnboPiXaIMJLtKMBZI0Wm05rZmbBRwdPUIlorkiGjqAD5548YNVLJ9Xs+xdy/o7dYUj6GSvab7k5bOIdQITprSNI1LLt64wR7dYk3RNGdsczR1hZ00umDf1aNDYtfGD+1HJVdvkKMTGxCMS6Tvqv+aiCYW3rQBJycRapfRajt48ckPc0R9/b6gkqgFuH4RlcxDnRMjuMNKILUIBaZBcnLCA6P2NL1ZJIIsl0r1wPWjwKuwuA81GmWbPQuiqQugd1bp6++fFwsXweCGAwc2SNAHz6KS07pdUwi1MLDQF87p9i3v37/c2w6dsyK7YwObHB1AqN6ui+zeaU3x0HI8fPvoOEDBCQRITu7UZDdb1xw+voUkByfLXHASyxzR2OY3ceMGqUVTEUmN4HGDYwxqSNdM69LfPxeOcS2zym3yguNIWyONhA16fy8zStUnYAenHh1Unser4n0V64O/q3QkqvohoeUr3exBtcDLICyt6kgv18NOmNhUQUBdmE1Jbapa5pbjhBOxztOjCi7OjzpgyH5IxCEepf4NgO/valOsHJi2zizTPSTIjG9pGom6Y+5OqaEekVwoTwFgU0YXZxmotjW+TsCv0Gf8aTOiE/pQVI4nrBZ8yzSQ1V6ro7VWW6dKyxKKU2Dea0xWyJzYTgR56CgtG1EvBMIq4VcxhCswIHcxRlbTekz3UMcBjaJLDRXeG8lEwug85sPeHLLuOOkd1U5p6SU7o0e9+qi2N17N468G4E2d0IDYbfijN9pxNlQ8aWV6RDj0qxc8bCj33kAmWxm+xXwspFShTMSo25Edhql8e71aV3ePSei+Y9uak4Kb5rh8pqFlEqIuddJDS71TNXjx+InRsKCKy2pRrVAdkfGjtM1MGaY0P3STNCzlEpuZxtY/GaFWpXbTGy9Nksrw1tNlTD5RlLGR1nGA6jGT/0re+OaQdRjygyesEsr6AX0wzR7ZgQO2Z7hTv0bhpfpy3w0xyZ3S4E2dwICzIvBVwwFG99fqResDKjQBcCkwCq39N72RRDp/UyiQfgnPj1f+Qbx+6qKVr/1/UehUGAlSLIGgqYINABbCWZx4ht5TFkdEbKcUOxn5odlHc2mWegjIhjHLoNWN2TKf1Dg8hvYVOwwWhYoQT0BKaVLpiaTask0uWNpI1eMo/Q5XPv6zdbPFa9OqNQ4CAYIVGxwiTbxUAoObURJMTT2Ej6wW0ynlfg+n1NjAYB/SRrK0a/KU0YDts5HOS7qSKbRCMDA7u2ine5YUBTiUMMCNeSD9h6UHe8UtYRnCk8oZFVClCbvEqDmVr32VUYRICcX6tdMIJn8n3yFAAAAA) format("woff2")}
#hp-he#hp-he{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:44px;padding:0 6px;font:italic 500 23px/1 "hp-he",Georgia,serif;letter-spacing:.02em;white-space:nowrap;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none;${k?'color:#1b1d1a;text-shadow:0 0 2px #fbf7ec,0 0 5px #fbf7ec,0 0 12px #fbf7ec':'color:#fbf7ec;text-shadow:0 0 2px #12130f,0 1px 4px #12130fe6,0 0 12px #12130fb3'}}
#hp-he#hp-he:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
#hp-he#hp-he[hidden]{display:none}
@media print{#hp-he#hp-he{display:none}}`;
if(d.uchi)st.textContent+='#hp-he#hp-he{flex:none;position:relative;z-index:1}';
else if('nagare'in d)st.textContent+=`#hp-he#hp-he{position:absolute;z-index:2147483000;${oku(d.pc,'14,8')}}@media(max-width:760px){#hp-he#hp-he{${oku(d.sp||d.pc,'10,6')}}}`;
else st.textContent+=`#hp-he#hp-he{position:fixed;z-index:2147483000;${oku(d.pc,'14,8')}}@media(max-width:760px){#hp-he#hp-he{${oku(d.sp||d.pc,'8,4')}}}@media(max-height:480px) and (orientation:landscape){#hp-he#hp-he{${oku(d.yoko||d.pc,'8,4')}}}`;
a.id='hp-he';a.href='https://mitsulab.jp/';a.textContent='mitsulab';a.lang='en';a.translate=false;a.setAttribute('aria-label','mitsulab のホームページへ');
/* 押したことを下の景色や遊びに渡さない */
for(const e of['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','keydown'])a.addEventListener(e,v=>v.stopPropagation(),{passive:true});
document.head.append(st);
const ire=()=>{const u=d.uchi&&document.querySelector(d.uchi);if(d.uchi&&!u)return false;u?u.prepend(a):document.body.append(a);return true};
if(!ire()){const m=new MutationObserver(()=>ire()&&m.disconnect());m.observe(document.documentElement,{childList:true,subtree:true})}
if(d.kakusu)setInterval(()=>{a.hidden=[...document.querySelectorAll(d.kakusu)].some(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().height>0)},400);
})();
