/* © mitsulab. 動画が並んでも、画面の動きを1秒60こまに保つ。1秒24こまの動画が二本以上回ると、Chromium は画面全体を1秒30こまへ落とし、止めても戻さない。どれかの動画が回っている間だけ、1秒60こまの小さな動画（目に見えない2px）をいっしょに回しておくと、落ちない。読みこむだけでよい（Chromium 系だけで働く） */
(()=>{if(window.HAYASA||!navigator.userAgentData)return;const v=window.HAYASA=document.createElement('video'),mi=new Set,D=document;
v.src=new URL('../../mitsulab/img/fuda_v/hayasa.mp4?v=1',D.currentScript.src);v.muted=v.loop=v.playsInline=true;v.preload='none';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
const miru=()=>{for(const e of mi)if(e.paused||!e.isConnected)mi.delete(e);if(!mi.size)v.pause();else if(v.paused){if(!v.isConnected)D.body.append(v);v.play().catch(()=>{})}};
for(const k of['play','pause','ended','emptied'])D.addEventListener(k,({target:e})=>{if(e===v||e.tagName!=='VIDEO')return;if(k==='play')mi.add(e);miru()},true);
for(const e of D.querySelectorAll('video'))if(!e.paused)mi.add(e);miru()})();
