/* lens-time.js ── Qualia/time「時間感覚」（P＝知覚）2026-11-30
   生き物ごとの時間の解像度を、臨界融合頻度（CFF＝ちらつきが連続して見え始める速さ）を人の約 60 Hz と比べた模式で重ねる。
   速い側（CFF が人より高い）＝コマを補ってゆっくり再生。遅い側（低い）＝コマを間引き、残像を重ねる。
   数値（目安。明るさ・測り方で変わる）：
     人 60 Hz／ハト 100 Hz／イヌ 80 Hz／ネコ 55 Hz／トッケイヤモリ 20 Hz／オサガメ 15 Hz
       ＝Healy K, McNally L, Ruxton GD, Cooper N, Jackson AL (2013) Metabolic rate and body size are linked with
         perception of temporal information. Animal Behaviour 86: 685–696. doi:10.1016/j.anbehav.2013.06.018（Table 1）
     ハエ（キンバエ・クロバエの仲間）＝多くの昆虫で約 100〜300 Hz（Ruck 1961 Biol Bull 120:375 Lucilia sericata ほか。
       まとめ＝Supple ほか 2022 J Exp Biol 225: jeb244087）。模式では 200 Hz を代表に使う。
   どこでも同じ口：QTime.create({ canvas, draw(ctx,w,h) | video | grab }) → .set(id) .dispose()
   QLens からは id 'time-fly' / 'time-turtle' ほか（三次元の道具では renderer.render の直後にコマを写す）。 */
(function (g) {
  'use strict';
  var SP = [
    { id: 'fly',    name: 'ハエ',   cff: 200, lo: 100, hi: 300, src: 'Ruck 1961・Supple ほか 2022', say: '1 秒を、人よりずっと細かく刻む目。速い動きもコマ送りのように追えます（スローで置きかえた模式）。' },
    { id: 'pigeon', name: 'ハト',   cff: 100, src: 'Healy ほか 2013', say: '1 秒を、人より少し細かく刻む目（スローで置きかえた模式）。' },
    { id: 'human',  name: 'ひと',   cff: 60,  src: 'Healy ほか 2013', say: '人の目。ちらつきが約 60 Hz で一続きに見えはじめます。' },
    { id: 'gecko',  name: 'ヤモリ', cff: 20,  src: 'Healy ほか 2013', say: '1 秒を、粗く刻む目。動きはとびとびに、残像になります（模式）。' },
    { id: 'turtle', name: 'オサガメ', cff: 15, src: 'Healy ほか 2013', say: '1 秒を、もっと粗く刻む目。速いものは、すじになって流れます（模式）。' }
  ];
  var HUMAN = 60, CAP = 30, NBUF = 72;        // 写すのは 1 秒 30 コマ・2.4 秒ぶん

  function create(o) {
    var cv = o.canvas, cx = cv.getContext('2d'), sp = SP[2];
    var buf = [], bt = [], head = -1, n = 0, bw = 0, bh = 0, lastCap = -1e9;
    var play = 0, held = -1, heldAt = -1e9, trail = null, tx = null, raf = 0, t0 = performance.now(), on = true, live = 0;
    function size() {
      var d = Math.min(g.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / Math.max(1, cv.clientWidth * cv.clientHeight))), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var w = 288, h = Math.max(1, Math.round(288 * H / Math.max(1, W)));
      if (w !== bw || h !== bh) { bw = w; bh = h; buf = []; bt = []; n = 0; head = -1; trail = null; }
    }
    function slot() {
      head = (head + 1) % NBUF;
      if (!buf[head]) { var c = document.createElement('canvas'); c.width = bw; c.height = bh; buf[head] = c; }
      if (n < NBUF) n++; return buf[head];
    }
    function cover(dst, srcEl, sw, sh) {          // 画面を埋めるように切り抜いて写す
      var w = dst.canvas.width, h = dst.canvas.height, s = Math.max(w / sw, h / sh), dw = sw * s, dh = sh * s;
      dst.drawImage(srcEl, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    function capture(now) {
      if (now - lastCap < 1000 / CAP - 2) return; lastCap = now;
      var c = slot(), x = c.getContext('2d');
      if (o.draw) o.draw(x, bw, bh, (now - t0) / 1000);
      else if (o.video && o.video.videoWidth) cover(x, o.video, o.video.videoWidth, o.video.videoHeight);
      else if (o.grab) { var s = o.grab(); if (s) cover(x, s, s.width, s.height); }
      bt[head] = now;
    }
    function frameAt(t) {                         // 時刻 t をはさむ二つのコマと混ぜる割合
      var best = -1, k;
      for (var i = 0; i < n; i++) { k = (head - i + NBUF) % NBUF; if (bt[k] <= t) { best = i; break; } }
      if (best < 0) best = n - 1;
      var a = (head - best + NBUF) % NBUF, b = best > 0 ? (a + 1) % NBUF : a;
      var f = b === a ? 0 : Math.max(0, Math.min(1, (t - bt[a]) / Math.max(1, bt[b] - bt[a])));
      return [buf[a], buf[b], f];
    }
    function paint(img, alpha) {
      cx.globalAlpha = alpha; cx.imageSmoothingQuality = 'high'; cx.drawImage(img, 0, 0, cv.width, cv.height); cx.globalAlpha = 1;
    }
    function loop(now) {
      raf = requestAnimationFrame(loop); if (!on) return;
      size(); var dt = Math.min(100, now - (live || now)); live = now;
      if (o.draw && sp.cff >= HUMAN) {               // 描いた景色は、ずらした時刻でそのまま描く（なめらか）
        var k = HUMAN / sp.cff; play = sp.cff === HUMAN ? now : play + dt * k;
        if (now - play > 2400) play = now;            // 遅れが 2.4 秒を超えたら今へ戻る
        cx.save(); o.draw(cx, cv.width, cv.height, (play - t0) / 1000); if (o.fg) o.fg(cx, cv.width, cv.height, (play - t0) / 1000); cx.restore(); report(now); return;
      }
      if (o.draw) {                                   // 描いた景色の遅い目：1/CFF 秒ごとに描き、残像を重ねる（くっきりのまま）
        play = now;
        if (!trail || trail.width !== cv.width || trail.height !== cv.height) { trail = document.createElement('canvas'); trail.width = cv.width; trail.height = cv.height; tx = trail.getContext('2d'); heldAt = -1e9; }
        if (now - heldAt >= 1000 / sp.cff) { var first = heldAt < -1e8; heldAt = now; tx.globalAlpha = first ? 1 : Math.min(.85, sp.cff / HUMAN * 1.2); tx.save(); o.draw(tx, cv.width, cv.height, (now - t0) / 1000); if (o.fg) { tx.globalAlpha = .9; o.fg(tx, cv.width, cv.height, (now - t0) / 1000); } tx.restore(); tx.globalAlpha = 1; }
        paint(trail, 1); report(now); return;
      }
      capture(now); if (!n) return;
      if (sp.cff > HUMAN) {                          // 速い目：ゆっくり再生（コマの間を混ぜる）
        play += dt * HUMAN / sp.cff;
        var oldest = bt[(head - n + 1 + NBUF) % NBUF];
        if (play < oldest || now - play > 2300) play = now - 30;
        var p = frameAt(play); paint(p[0], 1); if (p[2] > .02) paint(p[1], p[2]);
      } else if (sp.cff === HUMAN) { play = now; paint(buf[head], 1); }
      else {                                         // 遅い目：1/CFF 秒ごとにだけ新しいコマ・残像を重ねる
        play = now;
        if (now - heldAt >= 1000 / sp.cff) {
          heldAt = now;
          if (!trail || trail.width !== cv.width || trail.height !== cv.height) { trail = document.createElement('canvas'); trail.width = cv.width; trail.height = cv.height; tx = trail.getContext('2d'); tx.drawImage(buf[head], 0, 0, cv.width, cv.height); }
          tx.globalAlpha = Math.min(.85, sp.cff / HUMAN * 1.2); tx.drawImage(buf[head], 0, 0, cv.width, cv.height); tx.globalAlpha = 1;
        }
        paint(trail, 1);
      }
      report(now);
    }
    var lastRep = 0;
    function report(now) {
      if (!o.onread || now - lastRep < 200) return; lastRep = now;
      o.onread({ sp: sp, lag: Math.max(0, (live - play) / 1000) });
    }
    raf = requestAnimationFrame(loop);
    return {
      set: function (id) { var s = SP.filter(function (x) { return x.id === id; })[0]; if (!s) return; sp = s; play = performance.now(); trail = null; heldAt = -1e9; },
      get: function () { return sp; },
      pause: function (v) { on = !v; },
      dispose: function () { cancelAnimationFrame(raf); buf = []; trail = null; }
    };
  }
  g.QTime = { SPECIES: SP, HUMAN: HUMAN, create: create };

  /* QLens（三次元の道具）から使う口：renderer.render の直後に WebGL の絵を写す */
  if (g.QLens && g.QLens.define) SP.forEach(function (s) {
    if (s.id === 'human') return;
    g.QLens.define({ id: 'time-' + s.id, make: function () {
      var cv, qt, r, orig, snap;
      return {
        apply: function (c) {
          r = c.renderer; snap = document.createElement('canvas'); var sx = snap.getContext('2d'), fresh = false;
          orig = r.render; r.render = function () { var v = orig.apply(this, arguments); var d = r.domElement; if (snap.width !== d.width) { snap.width = d.width; snap.height = d.height; } sx.drawImage(d, 0, 0); fresh = true; return v; };
          cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
          document.body.appendChild(cv);
          qt = create({ canvas: cv, grab: function () { return fresh ? snap : null; } }); qt.set(s.id);
          c.say && c.say(s.name + '：CFF 約 ' + (s.lo ? s.lo + '〜' + s.hi : s.cff) + ' Hz（人 約 60 Hz・' + s.src + '）。' + s.say);
        },
        dispose: function () { if (r && orig) r.render = orig; if (qt) qt.dispose(); if (cv) cv.remove(); }
      };
    } });
  });
})(window);
