/* © mitsulab. 町の全体の頁（川越 machi・渋谷 tani・胡蝶島 shima）の六つの道具を、歩く頁と同じ写実の姿・同じ並びにそろえる。押したときの働きは web/kit/dougu のまま。 */
(() => {
  const css = document.createElement('style'); css.id = 'dougu28';
  const B = 'html body :is(#dgShelf,#iT):is(#dgShelf,#iT):is(#dgShelf,#iT)', D = ':is(.dg,button[data-t])';
  css.textContent = `
${B}:not([hidden]){background:none!important;box-shadow:none!important;border-radius:0!important;gap:0!important;flex-direction:row!important;left:50%!important;right:auto!important;top:auto!important;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom))!important}
${B}>:not(.dg,button[data-t]){display:none!important}
${B} ${D}{width:94px!important;height:100px!important;padding:0!important;display:grid!important;grid-template-rows:68px 30px!important;place-items:center!important;background:none!important;border:0!important;box-shadow:none!important}
${B} ${D} canvas,${B} ${D} img:not(.d28){display:none!important}
${B} ${D} img.d28{display:block!important;visibility:visible!important;grid-area:1/1!important;width:70px!important;height:70px!important;object-fit:contain;filter:drop-shadow(0 0 5px rgba(3,14,18,.55)) drop-shadow(0 4px 7px rgba(3,14,18,.5))!important;transition:transform .12s}
${B} ${D}:hover img.d28{transform:translateY(-3px)}
${B} ${D}[aria-pressed=true] img.d28{transform:translateY(-5px) scale(1.06)}
${B} ${D} :is(.eq-name,span){grid-area:2/1!important;font:600 12px/14px "Shippori Mincho","Hiragino Mincho ProN",serif!important;letter-spacing:.02em!important;color:#fffdf7!important;text-shadow:0 0 1.5px #04090b,0 0 3px #04090b,0 0 7px #04090b,0 0 14px rgba(4,9,11,.9)!important}
${B} ${D} :is(.eq-name,span) i{display:block;font:inherit!important}
${B} ${D}[aria-pressed=true] :is(.eq-name,span),${B} ${D}[aria-pressed=true] :is(.eq-name,span) i{color:#ffe9bd!important}
html body #dgInfo#dgInfo#dgInfo#dgInfo,html body #dgInfo#dgInfo#dgInfo#dgInfo::before,html body #dgInfo#dgInfo#dgInfo#dgInfo::after{background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html body #dgInfo .ln,html body #dgInfo .q{text-wrap:pretty;word-break:auto-phrase}
html body #dgInfo :is(b){font-size:17px}html body #dgInfo .ln,html body #dgInfo .hint{font-size:14.5px}html body #dgInfo .q{font-size:14px;color:#ffe3aa}
html body #dgInfo#dgInfo canvas#bearing45{filter:drop-shadow(0 0 1px #04090b) drop-shadow(0 0 1.5px #04090b) drop-shadow(0 0 3px #04090b) drop-shadow(0 0 7px rgba(4,9,11,.9))!important}
html body #isle{display:none!important}   /* 左上の題と同じ名なので、地図の上には重ねない */
html body:not(.walk) .pin.pin :is(b,i){opacity:1!important;font-weight:600;color:#fffdf7;text-shadow:0 0 1.5px #04090b,0 0 3px #04090b,0 0 6px #04090b,0 0 14px rgba(4,9,11,.9)}
@media(max-width:640px){html body #dgInfo :is(b){font-size:15px}html body #dgInfo .ln,html body #dgInfo .hint,html body #dgInfo .q{font-size:13.5px}}
html body #dgInfo#dgInfo#dgInfo{text-shadow:0 0 1.5px #04090b,0 0 3px #04090b,0 0 6px #04090b,0 0 14px rgba(4,9,11,.95),0 0 26px rgba(4,9,11,.8)!important}
@media(min-width:641px) and (max-width:1180px){${B}:not([hidden]){left:12px!important;transform:none}${B} ${D}{width:78px!important}${B} ${D} img.d28{width:60px!important;height:60px!important}}
@media(max-width:640px){
${B}:not([hidden]){left:6px!important;right:6px!important;width:auto!important;transform:none;justify-content:center;bottom:calc(8px + env(safe-area-inset-bottom))!important}
${B} ${D}{flex:0 1 16.66%;width:16.66%!important;max-width:84px;height:84px!important;grid-template-rows:54px 28px!important}
${B} ${D} img.d28{width:52px!important;height:52px!important}
${B} ${D} :is(.eq-name,span){font-size:12px!important;line-height:13px!important;letter-spacing:0!important}
html body:has(#dgShelf):not(.dgAR) #qgBar#qgBar#qgBar{bottom:calc(98px + env(safe-area-inset-bottom))!important}
}`;
  document.head.append(css);
  const base = new URL('09/ph/tool/', document.currentScript.src).href;
  const TK = { see: 'glasses', listen: 'phones', clock: 'dial', record: 'lantern', words: 'hat', feel: 'glove' };
  const put = () => { const L = document.querySelectorAll('#dgShelf .dg[data-k],#iT button[data-t]'); for (const b of L) if (!b.querySelector('.d28')) { const i = new Image(70, 70); i.className = 'd28'; i.alt = ''; i.decoding = 'async'; i.src = base + (TK[b.dataset.t] || b.dataset.k) + '.webp'; b.append(i); } return L.length; };
  let n = 0; const t = setInterval(() => { if (put() || ++n > 200) clearInterval(t); }, 100);
})();
