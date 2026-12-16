/* lens-hearing.js ── 森（x/02）の ききみみヘッドホン の入口（2026-12-16 本人「B5」）
   まず目を閉じたように暗くして、声だけを鳴らす。「だれの声？」と考えて、選ぶと、正体が森に現れる。
   正体のあとは、これまでのコウモリのレンズ（lens-hear.js の hear-bat：飛ぶ姿・声の輪・返るこだま）へそのまま渡す。
   声＝アブラコウモリの呼び声（約 80→45 kHz の下り）を、時間 10 倍・高さ 1/10 で合成した模式。値と合成の仕方は lens-hear.js と同じ。音は押したあとにだけ鳴る。 */
(function () {
  var CSS = '#hmA{position:fixed;inset:0;z-index:20;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,rgba(1,5,9,.9),rgba(1,4,7,.975) 70%);opacity:0;transition:opacity .28s}#hmA.on{opacity:1}#hmA.out{opacity:0;transition:opacity 1.1s}' +
    '#hmB{position:fixed;left:0;right:0;top:25%;z-index:28;text-align:center;color:#fff;font-family:"Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 3px #000,0 1px 6px #000,0 0 16px rgba(0,0,0,.95);pointer-events:none}' +
    '#hmB canvas{display:block;margin:0 auto 22px;width:min(560px,calc(100% - 32px));height:150px}' +
    '#hmB p{margin:0 auto;font-size:26px;line-height:1.6;font-weight:700;letter-spacing:.08em;text-wrap:balance;word-break:auto-phrase;max-width:min(620px,calc(100% - 40px))}#hmB small{display:block;margin:8px auto 0;font-size:15px;line-height:1.75;font-weight:600;letter-spacing:.04em;min-height:1.75em;max-width:min(560px,calc(100% - 40px));text-wrap:balance;word-break:auto-phrase}' +
    '#hmB div{display:flex;justify-content:center;gap:12px;margin-top:22px}#hmB button{all:unset;box-sizing:border-box;min-width:92px;min-height:48px;padding:0 18px;border:1px solid rgba(190,236,246,.75);border-radius:24px;font-size:16px;font-weight:600;line-height:46px;letter-spacing:.06em;cursor:pointer;pointer-events:auto;touch-action:manipulation;text-shadow:0 0 4px #000}#hmB button:active{transform:scale(.96)}#hmB button:focus-visible{outline:2px solid #bfe3f0;outline-offset:3px}#hmB [hidden]{display:none}' +
    'body.hm-on :is(#kbOpen,#soto,.qt-badge,.qt-cmpf,#qwMapB,#kkWide,#qgBar,#guide,#nzC){opacity:0!important;pointer-events:none!important}body.hm-on .qs-say{visibility:hidden}body:has(#hmB) #szAoi{opacity:0!important}@media (max-width:699px){.qt-badge{margin-top:22px!important}#hmB{top:19%}#hmB.told{top:calc(60% - 172px)}#hmB p{font-size:22px}#hmB div{gap:10px}#hmB button{min-width:86px;padding:0 14px;font-size:15px}}';
  QLens.define({ id: 'hear-forest', make: function () {
    var A = null, B = null, cv, x, ac = null, out, on = false, tm = 0, hint = 0, auto = 0, raf = 0, hits = [], ctx0 = null, done = false, S = window.__qAs === 'hear20' ? 20 : 10;
    function call(at, pan) {
      var o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
      o.type = 'sine'; o.frequency.setValueAtTime(80000 / S, at); o.frequency.exponentialRampToValueAtTime(45000 / S, at + .005 * S);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.09, at + .006); g.gain.exponentialRampToValueAtTime(.0005, at + .006 * S);
      o.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(out); } else g.connect(out); o.start(at); o.stop(at + .007 * S);
      setTimeout(function () { hits.push({ t: performance.now(), p: pan }); }, Math.max(0, (at - ac.currentTime) * 1000));
    }
    /* 左から右へ、右から左へと横切る声（実物の間 約 0.09 秒を 10 倍に） */
    var dir = 1; function pass() { if (!on || done) return; var t = ac.currentTime + .02, n = 6, gap = .09 * S; for (var i = 0; i < n; i++) call(t + i * gap, dir * (-.85 + 1.7 * i / (n - 1))); dir = -dir; tm = setTimeout(pass, (n * gap + .9) * 1000); }
    function draw() {   /* 声の来た向きに、声の形（高さが下がる線）が一つずつ灯って消える */
      raf = requestAnimationFrame(draw); var d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, now = performance.now(); if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      x.strokeStyle = 'rgba(190,236,246,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(W * .06, H * .8); x.lineTo(W * .94, H * .8); x.stroke();
      hits = hits.filter(function (h) { return now - h.t < 1500; }); hits.forEach(function (h) { var u = (now - h.t) / 1500, cx = W * (.5 + h.p * .46), a = Math.pow(1 - u, 1.6); x.strokeStyle = 'rgba(214,246,255,' + a.toFixed(3) + ')'; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); for (var i = 0; i <= 14; i++) { var k = i / 14, px = cx - 13 + 26 * k, py = H * (.12 + .6 * (1 - Math.exp(-2.2 * k)) / (1 - Math.exp(-2.2))); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.strokeStyle = 'rgba(190,236,246,' + (a * .5).toFixed(3) + ')'; x.lineWidth = 1.2; x.beginPath(); x.arc(cx, H * .42, 18 + 46 * u, 0, 6.2832); x.stroke(); });
    }
    function ask() {
      B.querySelector('p').textContent = 'だれの声？'; B.querySelector('small').textContent = '目を閉じて、耳をすませて。'; B.querySelector('.g').hidden = true; B.querySelector('.c').hidden = false; pass();
      hint = setTimeout(function () { if (on && !done) B.querySelector('small').textContent = '右へ、左へ。何かが横切っていく。'; }, 6500); auto = setTimeout(function () { tell(''); }, 24000);
    }
    function tell(a) {
      if (done || !on) return; done = true; clearTimeout(tm); clearTimeout(hint); clearTimeout(auto);
      B.querySelector('.c').hidden = true; B.querySelector('p').textContent = 'コウモリ。'; B.querySelector('small').textContent = (a === 'x' ? 'そう、鳥でも虫でもない。' : '') + 'ほんとうの声は、人の耳にとどかない高さで鳴っている。';
      B.classList.add('told'); A.classList.add('out'); document.body.classList.remove('hm-on'); window.dispatchEvent(new CustomEvent('hm:told'));
      /* 暗がりが明ける中を、声の主が横切る（hear-bat に渡す） */
      tm = setTimeout(function () { if (on) QLens.use('hear-bat', ctx0); }, 900);
    }
    return {
      apply: function (c) {
        ctx0 = c; on = true; QLens.preload('hear-bat'); if (!document.getElementById('hmCss')) { var st = document.createElement('style'); st.id = 'hmCss'; st.textContent = CSS; document.head.appendChild(st); }
        A = document.createElement('div'); A.id = 'hmA'; A.setAttribute('aria-hidden', 'true'); B = document.createElement('div'); B.id = 'hmB'; B.setAttribute('role', 'group'); B.setAttribute('aria-label', 'だれの声かを、耳で考える');
        B.innerHTML = '<canvas aria-hidden="true"></canvas><p aria-live="polite"></p><small></small><div class="g" hidden><button type="button">♪ 耳をすます</button></div><div class="c" hidden><button type="button" data-a="b">鳥</button><button type="button" data-a="i">虫</button><button type="button" data-a="x">ほかのだれか</button></div>';
        document.body.appendChild(A); document.body.appendChild(B); document.body.classList.add('hm-on'); void A.offsetWidth; A.classList.add('on'); cv = B.querySelector('canvas'); x = cv.getContext('2d'); draw();
        B.querySelector('.c').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tell(b.dataset.a); });
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { tell(''); return; }
        ac = new AC(); out = ac.createGain(); out.connect(ac.destination); var ua = navigator.userActivation;
        if (ac.state === 'running' || (ua && ua.isActive)) { ac.resume && ac.resume(); ask(); }
        else { B.querySelector('p').textContent = '森に、だれかの声。'; var g = B.querySelector('.g'); g.hidden = false; g.firstChild.onclick = function () { ac.resume(); ask(); }; }   /* HP から直に来たとき：最初のひと押しで鳴らす */
      },
      dispose: function () { on = false; clearTimeout(tm); clearTimeout(hint); clearTimeout(auto); cancelAnimationFrame(raf); document.body.classList.remove('hm-on'); var a = A, b = B; if (a) { a.classList.add('out'); setTimeout(function () { a.remove(); }, done ? 1100 : 0); } if (b) { b.querySelectorAll('button,canvas').forEach(function (e) { e.style.visibility = 'hidden'; }); if (done) { b.style.transition = 'opacity .6s'; setTimeout(function () { b.style.opacity = 0; }, 2400); setTimeout(function () { b.remove(); }, 3100); } else b.remove(); } if (ac) { var q = ac; setTimeout(function () { try { q.close(); } catch (e) { } }, 300); } }
    };
  } });
})();
