/* © mitsulab. 字の間：右端をそろえたために、字の間が 0.2em より広くあいた段は、その段だけ左ぞろえにする（折れる所も、段の高さも変わらない） */
const R=document.createRange(),J=/[\u3041-\u30ff\u4e00-\u9fff]/;let W=0;
const hiroi=e=>{const L={};const t=document.createTreeWalker(e,4);let n;while(n=t.nextNode()){const s=n.data;if(!J.test(s))continue;const c=getComputedStyle(n.parentElement),f=parseFloat(c.fontSize),l=parseFloat(c.letterSpacing)||0;for(let i=0;i<s.length;i++){if(!J.test(s[i]))continue;R.setStart(n,i);R.setEnd(n,i+1);const q=R.getClientRects()[0];if(q&&q.width)(L[Math.round(q.top/6)]??=[]).push((q.width-l)/f-1)}}
 return Object.values(L).some(a=>a.length>2&&a.sort((x,y)=>x-y)[a.length>>1]>.19)};
const miru=()=>{if(innerWidth===W)return;W=innerWidth;for(const e of document.querySelectorAll('[data-hidari]')){e.style.removeProperty('text-align');delete e.dataset.hidari}
 const Q=[...document.querySelectorAll('body :is(p,li,dd,q,figcaption,blockquote),.fuda .ji>span,.hondana a>span:last-child')],w0=W;
 const susumu=()=>{const t=performance.now(),D=[];while(Q.length&&performance.now()-t<6){const e=Q.shift(),c=getComputedStyle(e);if(c.textAlign==='justify'&&c.writingMode[0]==='h'&&e.offsetWidth&&hiroi(e))D.push(e)}for(const e of D){e.dataset.hidari='';e.style.setProperty('text-align','left','important')}if(Q.length&&w0===innerWidth)(window.requestIdleCallback||setTimeout)(susumu)};susumu()};
document.fonts.ready.then(()=>setTimeout(miru,80));document.fonts.addEventListener?.('loadingdone',()=>{W=0;miru()});let z;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(miru,250)});
/* たたんであった段は、ひらいた時に見る */
document.addEventListener('toggle',e=>{if(e.target.open)for(const x of e.target.querySelectorAll('p,li,dd'))if(!('hidari' in x.dataset)&&getComputedStyle(x).textAlign==='justify'&&hiroi(x)){x.dataset.hidari='';x.style.setProperty('text-align','left','important')}},true);
