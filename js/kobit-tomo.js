/* こびっとの道づれ：えらんだ物の上へ跳んでいき、道具の言葉を、頭の上の細い縦線と文字で話す。
   window.kobitTomo({img, row, on, top, say, h, hs, kotoba, furu})
   row＝えらぶ列／on＝えらんだ物の印／top＝立つ面（列の物の中）／say＝もとの説明の欄（そのままひとことになる）
   h・hs＝背の高さ（PC・スマホ）／kotoba＝何番目かを受けとって、ひとことを返す／aki＝画の上の空き（0〜1）／furu＝なぞっている間、体がふるえる面 */
(function () {
  window.kobitTomo = function (o) {
    var row = document.querySelector(o.row), say = document.querySelector(o.say); if (!row || !say) return;
    var TS = { transform: 'none', background: 'linear-gradient(#fffdf7,#fffdf7b3) var(--kx,50%) 100%/1.5px 34px no-repeat', 'text-shadow': '0 0 2px #07111b,0 0 4px #07111b,0 0 7px #07111b,0 0 12px #07111bd9,0 0 22px #07111b99', 'text-align': 'center', padding: '16px 30px 42px', 'border-radius': '0', border: '0', color: '#fffdf7', 'max-width': 'min(330px,calc(100vw - 28px))', 'z-index': '39' };   /* tsuyo＝要素に直接書かれた指定の上書き */
    var SY = 'html body ' + o.say + o.say + o.say;   /* 前からある指定に負けないように */
    var st = document.createElement('style');
    st.textContent = '.kbks{position:fixed;left:0;right:0;bottom:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .35s;background:linear-gradient(#07111b00,#07111b2e 34px,#07111b80 78px,#07111bb8 124px,#07111bb8 60%,#07111b8c)}.kbks.on{opacity:1}@media(min-width:701px){.kbks{-webkit-mask:radial-gradient(ellipse 36vw 104% at var(--x,50%) 100%,#000 44%,#000b 68%,#0000);mask:radial-gradient(ellipse 36vw 104% at var(--x,50%) 100%,#000 44%,#000b 68%,#0000)}}@font-face{font-family:"Kobit Koto";src:url(/fonts/kobit-koto.woff2?v=1) format("woff2");font-weight:400 700;font-display:swap}#kobit{position:fixed;left:0;top:0;z-index:4;pointer-events:none;transform-origin:50% 100%;will-change:transform;transition:opacity .3s}' +
      '#kobit img{display:block;height:100%;width:auto;transform-origin:50% 100%;filter:drop-shadow(0 1px 1px rgba(10,8,4,.55));animation:kbIki 2.6s ease-in-out infinite}' +
      '#kobit:after{content:"";position:absolute;z-index:-1;left:18%;right:18%;bottom:-3px;height:8px;border-radius:50%;background:radial-gradient(closest-side,rgba(8,6,3,.62),rgba(8,6,3,0))}' +
      '#kobit.furu img{animation:kbFuru .16s linear infinite}@keyframes kbIki{50%{transform:scale(1.015,.975)}}@keyframes kbFuru{25%{transform:translateX(-1px) rotate(-1deg)}75%{transform:translateX(1px) rotate(1deg)}}' +
      SY + '.kb{position:fixed!important;transform:none!important;width:max-content!important;max-width:min(330px,calc(100vw - 28px))!important;padding:16px 30px 42px!important;border:0!important;border-radius:0!important;background:linear-gradient(#fffdf7,#fffdf7b3) var(--kx,50%) 100%/1.5px 34px no-repeat!important;color:#fffdf7!important;text-shadow:0 0 2px #07111b,0 0 4px #07111b,0 0 7px #07111b,0 0 12px #07111bd9,0 0 22px #07111b99!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;text-align:center!important;z-index:6;font:600 15.5px/1.65 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif!important;letter-spacing:.02em!important}' +
      SY + '.kb[data-k]:before{content:attr(data-k);display:block;white-space:pre-line;font:700 20px/1.55 "Kobit Koto","Kobit Mincho","Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.05em;margin-bottom:3px;-webkit-text-stroke:.45px #fffdf7}' +
      SY + '.kb *{color:#fffdf7!important;text-align:center!important;background:none!important;text-shadow:inherit!important}' + SY + '.kb a,' + SY + '.kb button{text-decoration:underline;text-underline-offset:4px}' +
      '@media(max-width:700px){' + SY + '.kb{font-size:14.5px!important}' + SY + '.kb[data-k]:before{font-size:16.5px}}' +
      '@media(prefers-reduced-motion:reduce){#kobit img{animation:none!important}}' + (o.css || '');
    document.head.appendChild(st); var ks = document.createElement('div'); ks.className = 'kbks'; ks.setAttribute('aria-hidden', 'true'); if (o.kz != null) ks.style.zIndex = o.kz; say.parentNode.insertBefore(ks, say);
    var k = document.createElement('div'), im = new Image(), x = null, y = 0, mae = null, ugo = null, tugi = o.ima && window.kobitTugi ? window.kobitTugi(o.ima) : '', hajime = null;   /* tugi＝前の道具からの、つづきの一言。はじめの 9 秒か、ほかを選ぶまで */ k.id = 'kobit'; k.setAttribute('aria-hidden', 'true'); im.alt = ''; im.src = o.img; k.appendChild(im); k.style.opacity = 0; document.body.appendChild(k); say.classList.add('kb');
    var sizuka = matchMedia('(prefers-reduced-motion:reduce)');
    function takasa() { return innerHeight < 480 ? Math.round(o.hs * .72) : innerWidth <= 700 ? o.hs : o.h; }
    function oku(tobu) {
      var a = row.querySelector(o.on); if (!a) return; var t = (o.top && a.querySelector(o.top)) || a, r = t.getBoundingClientRect(); if (!r.width) return;
      var h = takasa(), nx = r.left + r.width / 2, ny = r.top + (o.dy || 0), w = im.naturalWidth ? h * im.naturalWidth / im.naturalHeight : h, T = function (px, py, s) { return 'translate(' + (px - w / 2) + 'px,' + (py - h) + 'px) ' + (s || '') };
      nx = Math.max(w / 2 + 3, Math.min(innerWidth - w / 2 - 3, nx));   /* 画面の端で欠けない */
      k.style.height = h + 'px'; k.style.width = w + 'px'; k.style.opacity = '';
      if (tobu && x !== null && Math.abs(nx - x) > 4 && !sizuka.matches && k.animate) {
        if (ugo) ugo.cancel(); var d = Math.abs(nx - x), up = Math.min(46, 20 + d * .12), m = nx > x ? 1 : -1;
        ugo = k.animate([{ transform: T(x, y, 'scale(1.06,.9)'), easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: T((x + nx) / 2, Math.min(y, ny) - up, 'rotate(' + 6 * m + 'deg)'), offset: .5, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: T(nx, ny, 'scale(1.09,.86)'), offset: .84 }, { transform: T(nx, ny) }], { duration: 300 + Math.min(260, d * .7) });
      }
      x = nx; y = ny; k.style.transform = T(nx, ny); fuki(h);
    }
    function kageru() { var me = getComputedStyle(say), rr = say.getBoundingClientRect(); ks.style.top = rr.top - 96 + 'px'; ks.style.setProperty('--x', x + 'px'); ks.classList.toggle('on', !!rr.width && me.visibility !== 'hidden' && !!say.textContent.trim()); }
    setInterval(function () { if (!document.hidden) kageru() }, 250);
    function fuki(h) {
      if (x === null) return; h = (h || takasa()) * (1 - (o.aki || 0)); if (o.kotoba) { var i = [].indexOf.call(row.children, row.querySelector(o.on)), c = o.kotoba(i); if (tugi) { if (hajime === null) { hajime = i; setTimeout(function () { tugi = ''; fuki() }, 9000); } if (i !== hajime) tugi = ''; else c = tugi; } if (c !== mae) { mae = c; c ? say.setAttribute('data-k', c) : say.removeAttribute('data-k'); } }
      if (o.tsuyo) for (var q in TS) say.style.setProperty(q, TS[q], 'important');
      say.style.setProperty('bottom', innerHeight - y + h + 'px', 'important');
      say.style.setProperty('left', '0px', 'important'); var w = say.offsetWidth, l = Math.max(-16, Math.min(innerWidth - w + 16, x - w / 2)); say.style.setProperty('left', l + 'px', 'important'); kageru(); say.style.setProperty('--kx', Math.max(20, Math.min(w - 20, x - l)) + 'px');
    }
    new MutationObserver(function () { oku(true) }).observe(row, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    new MutationObserver(function () { fuki() }).observe(say, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('resize', function () { oku(false) }); im.onload = function () { oku(false) }; if (window.ResizeObserver) new ResizeObserver(function () { oku(false) }).observe(row); row.addEventListener('transitionend', function () { oku(false) }); if (document.fonts) document.fonts.ready.then(function () { oku(false) });
    if (o.furu) { var f = document.querySelector(o.furu), tm; f && f.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || e.buttons) { k.classList.add('furu'); clearTimeout(tm); tm = setTimeout(function () { k.classList.remove('furu') }, 140) } }, { passive: true }); }
    oku(false);
  };
})();
