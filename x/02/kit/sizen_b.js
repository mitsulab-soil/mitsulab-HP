/* sizen.js — 道具を意識させない（2026-12-06 本人）
   <script src="kit/sizen.js" data-scene="#scene" data-chrome=".brand,#tool .n6" data-dim="#qgBar" data-q="問い"></script>
   data-chrome＝引いて消すもの／data-dim＝操作に要るので薄く残すもの。引いた・戻ったは window の szquiet（detail＝true/false）で道具に知らせる
   1 触れずにいると札が引いて景色だけになる（触れればすぐ戻る）
   2 立ち止まると効果がゆっくり濃くなり、動くと薄く戻る（端末の揺れ・指の動きで判断。記録しない）
   3 スマホの向きで、向いた側がわずかに明るくなる（向きの知らせが来る端末だけ。許可は求めない）
   4 しばらく置いたら、碧が実物に目を向ける問いを一つだけ残す（一度だけ）
   場所に合わせた道具は ?place=forest|water|old を道具の側で読む（window.qSizen.place） */
(function () {
  var me = document.currentScript, d = me.dataset;
  var scene = document.querySelector(d.scene || 'canvas');
  var chrome = d.chrome || '';
  /* PC（指でなくマウスで触る端末）では「画面を下ろして」が合わない → data-q-pc があればそちらを出す */
  var q = (d.qPc && window.matchMedia && matchMedia('(pointer:fine)').matches ? d.qPc : d.q) || '';
  var dim = d.dim || '';   /* 触れずにいるとき、操作に要るもの（道具の帯・≡）は消さずに薄くする */
  var P = (new URLSearchParams(location.search)).get('place') || '';
  window.qSizen = { place: P, quiet: false };
  var st = document.createElement('style');
  st.textContent = (chrome ? chrome.split(',').map(function (s) { return 'body.sz-q ' + s; }).join(',') + '{opacity:0!important;transition:opacity 1.6s!important}' +
    chrome + '{transition:opacity .25s}' : '') +
    (dim ? dim.split(',').map(function (s) { return 'body.sz-q ' + s; }).join(',') + '{opacity:.32!important;transition:opacity 1.6s!important}' : '') +
    '#szTilt{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity 1.2s}' +
    '#szAoi{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:40;width:min(640px,calc(100vw - 48px));text-align:center;margin:0;color:#f4f1e6;font:600 16px/1.8 "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 3px #000,0 0 10px #000,0 1px 14px rgba(0,0,0,.95);opacity:0;transition:opacity 1.4s;pointer-events:none;text-wrap:balance;word-break:auto-phrase}' +
    '#szAoi.on{opacity:1}@media(min-width:1024px){#szAoi{font-size:19px}}' +
    '@media(prefers-reduced-motion:reduce){#szTilt,#szAoi{transition:none}}';
  document.head.appendChild(st);
  var tilt = document.createElement('div'); tilt.id = 'szTilt'; document.body.appendChild(tilt);
  var aoi = document.createElement('p'); aoi.id = 'szAoi'; aoi.setAttribute('aria-live', 'polite'); document.body.appendChild(aoi);

  var t0 = performance.now(), lastIn = t0, still = 0, moving = 0, asked = false;
  /* 引いているあいだは、字幕を出し直す仕組みや強い指定があっても戻らないよう、要素に直接 0 を置く（触れたら元の値に戻す） */
  var held = [];
  function hold() {
    if (!chrome) return;
    var els; try { els = document.querySelectorAll(chrome); } catch (e) { return; }
    for (var i = 0; i < els.length; i++) {
      var e = els[i], cs = e.style, v = cs.getPropertyValue('opacity'), pr = cs.getPropertyPriority('opacity');
      if (e.__sz && v === '0' && pr === 'important') continue;
      if (!e.__sz) { held.push(e); }
      e.__sz = { v: v, p: pr };   /* 道具の側が値を変えていたら、その新しい値を戻す先にする */
      cs.setProperty('transition', 'opacity 1.6s', 'important'); cs.setProperty('opacity', '0', 'important');
    }
  }
  function release() {
    for (var i = 0; i < held.length; i++) { var e = held[i], o = e.__sz; e.__sz = null; if (!o) continue;
      e.style.removeProperty('transition'); if (o.v) e.style.setProperty('opacity', o.v, o.p); else e.style.removeProperty('opacity'); }
    held = [];
  }
  function quiet(on) { if (window.qSizen.quiet === on) return; window.qSizen.quiet = on; document.body.classList.toggle('sz-q', on); if (!on) release();
    try { dispatchEvent(new CustomEvent('szquiet', { detail: on })); } catch (e) { } }
  function wake() { lastIn = performance.now(); moving = 1; quiet(false); }
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (e) { addEventListener(e, wake, { passive: true }); });
  addEventListener('devicemotion', function (e) {
    var a = e.acceleration; if (!a || a.x == null) return;
    if (Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z) > 1.2) moving = 1;  /* 歩いている */
  }, { passive: true });
  addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    var g = Math.max(-1, Math.min(1, e.gamma / 35)), b = Math.max(-1, Math.min(1, ((e.beta || 60) - 60) / 40));
    var x = 50 + g * 30, y = 50 - b * 25;
    tilt.style.background = 'radial-gradient(60% 55% at ' + x + '% ' + y + '%,rgba(0,0,0,0) 40%,rgba(0,6,8,.28) 100%)';
    tilt.style.opacity = '1';
  }, { passive: true });

  var prev = performance.now();
  function tick(now) {
    var dt = Math.min(.1, (now - prev) / 1000); prev = now;
    /* 動くと速く薄れ（約 1 秒）、止まるとゆっくり濃く（約 8 秒） */
    if (moving) { still = Math.max(0, still - dt * 1.2); moving = Math.max(0, moving - dt * 2); }
    else still = Math.min(1, still + dt / 8);
    var busy = document.body.matches('.qfr-open,.qu-popon,.qg-open,[data-t=oldmap]') || !!document.querySelector('#dr.on,#menu.on,#why.on');
    if (scene) scene.style.filter = busy ? '' : still > .01 ? 'saturate(' + (1 + still * .28).toFixed(3) + ') contrast(' + (1 + still * .1).toFixed(3) + ')' : '';
    var idle = now - lastIn;
    var open = document.body.matches('.qfr-open,.qu-popon,.qu-menuon,.qg-open') || !!document.querySelector('#dr.on,#menu.on,#why.on,#q3Drawer.on,#qgDrawer.on,.qg-drawer.on,details.fold[open]');
    /* 初めて開いたときは題と最初の字幕を読めるよう 12 秒は引かない。一覧や説明を開いたままなら 15 秒待ってから引く */
    if (now - t0 > 12000 && (idle > 6000 && !open || idle > 15000)) { quiet(true); hold(); }
    if (q && !asked && now - t0 > 25000 && idle > 8000) {
      asked = true; aoi.textContent = q;
      /* 12-18 左に縦に並ぶ道具の列（スマホの街）には重ねない：列の幅を左右とも空けて、中央に置く */
      var shelf = document.getElementById('dgShelf'), sr = shelf && shelf.getBoundingClientRect();
      var col = sr && sr.height > sr.width && sr.right > 0 && sr.right < innerWidth * .3;
      aoi.style.width = col ? Math.round(innerWidth - 2 * (sr.right + 10)) + 'px' : '';
      /* 画面の下 7 割の中で、札・字幕・印・羅針盤など、ほかの物といちばん重ならない高さに置く（下ほど良い） */
      var H = innerHeight, W = innerWidth, ah = aoi.offsetHeight || 60, aw = aoi.offsetWidth || W * .8, ax = (W - aw) / 2, rs = [], all = document.body.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) { var el = all[i]; if (el === aoi || el.id === 'szTilt' || el.contains(aoi) || col && shelf.contains(el)) continue;
        var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > H || r.width * r.height > W * H * .35) continue;
        var cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < .05 || cs.display === 'none') continue; rs.push(r); }
      var best = 96, bs = 1e18;
      for (var b = 96; b <= H * .7; b += 12) { var y1 = H - b + 14, y0 = y1 - ah - 28, sc = (b - 96) * aw * .02;
        for (var j = 0; j < rs.length; j++) { var q2 = rs[j], ox = Math.min(ax + aw, q2.right) - Math.max(ax, q2.left), oy = Math.min(y1, q2.bottom) - Math.max(y0, q2.top); if (ox > 0 && oy > 0) sc += ox * oy; }
        if (sc < bs) { bs = sc; best = b; } }
      aoi.style.bottom = best + 'px'; aoi.classList.add('on');
      setTimeout(function () { aoi.classList.remove('on'); }, 9000);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
