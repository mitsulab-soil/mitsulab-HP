/* こびっとの道づれ：えらんだ物の上へ跳んでいき、道具の言葉を吹き出しで話す。
   window.kobitTomo({img, row, on, top, say, h, hs, kotoba, furu})
   row＝えらぶ列／on＝えらんだ物の印／top＝立つ面（列の物の中）／say＝もとの説明の欄（そのまま吹き出しになる）
   h・hs＝背の高さ（PC・スマホ）／kotoba＝何番目かを受けとって、ひとことを返す／aki＝画の上の空き（0〜1）／furu＝なぞっている間、体がふるえる面 */
(function () {
  window.kobitTomo = function (o) {
    var row = document.querySelector(o.row), say = document.querySelector(o.say); if (!row || !say) return;
    var TS = { transform: 'none', background: '#fffaf0', 'text-shadow': 'none', 'text-align': 'left', padding: innerWidth <= 700 ? '9px 14px' : '11px 17px', 'border-radius': '16px', 'max-width': 'min(330px,calc(100vw - 28px))', 'z-index': '39' };   /* tsuyo＝要素に直接書かれた指定の上書き */
    var SY = 'html body ' + o.say + o.say + o.say;   /* 前からある指定に負けないように */
    var st = document.createElement('style');
    st.textContent = '#kobit{position:fixed;left:0;top:0;z-index:4;pointer-events:none;transform-origin:50% 100%;will-change:transform;transition:opacity .3s}' +
      '#kobit img{display:block;height:100%;width:auto;transform-origin:50% 100%;filter:drop-shadow(0 1px 1px rgba(10,8,4,.55));animation:kbIki 2.6s ease-in-out infinite}' +
      '#kobit:after{content:"";position:absolute;z-index:-1;left:18%;right:18%;bottom:-3px;height:8px;border-radius:50%;background:radial-gradient(closest-side,rgba(8,6,3,.62),rgba(8,6,3,0))}' +
      '#kobit.furu img{animation:kbFuru .16s linear infinite}@keyframes kbIki{50%{transform:scale(1.015,.975)}}@keyframes kbFuru{25%{transform:translateX(-1px) rotate(-1deg)}75%{transform:translateX(1px) rotate(1deg)}}' +
      SY + '.kb{position:fixed!important;transform:none!important;width:max-content!important;max-width:min(330px,calc(100vw - 28px))!important;padding:11px 17px!important;border-radius:16px;background:#fffaf0!important;color:#1d3a2f!important;text-shadow:none!important;box-shadow:0 5px 20px rgba(8,6,3,.34);text-align:left!important;z-index:6;font:500 15.5px/1.65 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif!important;letter-spacing:.02em!important}' +
      SY + '.kb:after{content:"";position:absolute;left:var(--kx,50%);bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#fffaf0}' +
      SY + '.kb[data-k]:before{content:attr(data-k);display:block;font-weight:700;font-size:17px}' +
      '@media(max-width:700px){' + SY + '.kb{font-size:14.5px!important;padding:9px 14px!important}' + SY + '.kb[data-k]:before{font-size:16px}}' +
      '@media(prefers-reduced-motion:reduce){#kobit img{animation:none!important}}' + (o.css || '');
    document.head.appendChild(st);
    var k = document.createElement('div'), im = new Image(), x = null, y = 0, mae = null, ugo = null; k.id = 'kobit'; k.setAttribute('aria-hidden', 'true'); im.alt = ''; im.src = o.img; k.appendChild(im); k.style.opacity = 0; document.body.appendChild(k); say.classList.add('kb');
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
    function fuki(h) {
      if (x === null) return; h = (h || takasa()) * (1 - (o.aki || 0)); if (o.kotoba) { var c = o.kotoba([].indexOf.call(row.children, row.querySelector(o.on))); if (c !== mae) { mae = c; c ? say.setAttribute('data-k', c) : say.removeAttribute('data-k'); } }
      if (o.tsuyo) for (var q in TS) say.style.setProperty(q, TS[q], 'important');
      say.style.setProperty('bottom', innerHeight - y + h + 10 + 'px', 'important');
      say.style.setProperty('left', '0px', 'important'); var w = say.offsetWidth, l = Math.max(14, Math.min(innerWidth - w - 14, x - w / 2)); say.style.setProperty('left', l + 'px', 'important'); say.style.setProperty('--kx', Math.max(20, Math.min(w - 20, x - l)) + 'px');
    }
    new MutationObserver(function () { oku(true) }).observe(row, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    new MutationObserver(function () { fuki() }).observe(say, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('resize', function () { oku(false) }); im.onload = function () { oku(false) }; if (window.ResizeObserver) new ResizeObserver(function () { oku(false) }).observe(row); row.addEventListener('transitionend', function () { oku(false) }); if (document.fonts) document.fonts.ready.then(function () { oku(false) });
    if (o.furu) { var f = document.querySelector(o.furu), tm; f && f.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || e.buttons) { k.classList.add('furu'); clearTimeout(tm); tm = setTimeout(function () { k.classList.remove('furu') }, 140) } }, { passive: true }); }
    oku(false);
  };
})();
