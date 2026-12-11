/* lens-hear.js ── Qualia/hear のコウモリの声のレンズ（hear と同じ：時間を 10 倍にのばし、高さを 10 分の 1 にした模式）
   アブラコウモリの声（FM の下りの呼び声）を、端末の中で合成して鳴らす。マイクは使わない。値＝qfunc/senses.json の bat（pitch_down factor 10）。
   2026-11-30：声が出ると、波の輪が前へ広がり、幹や建物で返ってくる（エコーロケーションの模式）。
   返るまでの時間＝往復の距離 ÷ 音の速さ（約 343 m/s）。時間を 10 倍にのばしたので、輪も声も同じく 10 倍ゆっくり（約 34 m/s）。返った所に「約 ◯ m」。 */
(function () {
  var C = 343, SLOW = 10, V = C / SLOW, FAN = 0.7, MAXD = 30;
  function obstacles() {
    var L = [];
    [window.__yume && window.__yume.colliders, window.__utsutsu && window.__utsutsu.colliders].forEach(function (a) { if (Array.isArray(a)) a.forEach(function (c) { if (c && isFinite(c.x) && isFinite(c.z) && c.r > 0) L.push({ x: c.x, z: c.z, r: c.r }); }); });
    var F = window.__um && window.__um.FOREST;
    if (!L.length && F && Array.isArray(F.trunks)) F.trunks.forEach(function (t) { if (Array.isArray(t)) L.push({ x: t[0], z: t[1], r: t[2] > 0 && t[2] < 3 ? t[2] : .35 }); else if (t && isFinite(t.x)) L.push({ x: t.x, z: t.z, r: t.r || .35 }); });
    return L;
  }
  var tq = 0;
  QLens.define({ id: 'hear-bat', make: function () {
    var wake, ac, out, tm = 0, on = false, nCall = 0, cancel = null, cam = null, cv = null, x2 = null, raf = 0, BAT = null, WHY = 0, P = [], LB = [], OBS = [], obsT = 0, ph = innerWidth < 768;
    function call(t, g) {
      var o = ac.createOscillator(), gn = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      o.type = 'sine'; o.frequency.setValueAtTime(80000 / SLOW, t); o.frequency.exponentialRampToValueAtTime(45000 / SLOW, t + .005 * SLOW);
      gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g || .05, t + .006); gn.gain.exponentialRampToValueAtTime(.0005, t + .006 * SLOW);
      o.connect(gn); if (pan) { pan.pan.value = Math.sin(t * .7) * .6; gn.connect(pan); pan.connect(out); } else gn.connect(out);
      o.start(t); o.stop(t + .007 * SLOW);
    }
    function camState() {
      if (!cam || !cam.matrixWorld) return null; var e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10], l = Math.hypot(fx, fz) || 1;
      return { x: e[12], y: e[13], z: e[14], fx: fx / l, fz: fz / l };
    }
    function groundY(x, z, cy) { var H = window.__qw && window.__qw.HN; var y = H ? H(x, z) : NaN; return isFinite(y) ? y : cy - 1.5; }
    /* 一声：前の扇に九本の線を引き、いちばん近い幹・建物までの距離を測る */
    function pulse(at) {
      var s = camState(); if (!s) return;
      if (performance.now() - obsT > 3000) { OBS = obstacles(); obsT = performance.now(); }
      var near = OBS.filter(function (c) { return Math.hypot(c.x - s.x, c.z - s.z) < MAXD + c.r; }), hits = [];
      for (var k = -4; k <= 4; k++) {
        var a = k / 4 * FAN, ca = Math.cos(a), sa = Math.sin(a), dx = s.fx * ca - s.fz * sa, dz = s.fx * sa + s.fz * ca, best = null, bd = MAXD;
        near.forEach(function (c) { var ox = s.x - c.x, oz = s.z - c.z, b = ox * dx + oz * dz, q = ox * ox + oz * oz - c.r * c.r, D = b * b - q; if (D < 0) return; var t = -b - Math.sqrt(D); if (t > .6 && t < bd) { bd = t; best = c; } });
        if (best && !hits.some(function (h) { return h.c === best; })) hits.push({ c: best, d: bd, x: s.x + dx * bd, z: s.z + dz * bd });
      }
      hits.sort(function (p, q) { return p.d - q.d; }); hits = hits.slice(0, ph ? 2 : 3);
      hits.forEach(function (h) { h.y = groundY(h.x, h.z, s.y) + 1.6; h.done = false; if (ac) call(at + 2 * h.d / C * SLOW, .05 * Math.min(1, 2.5 / h.d) * .6); });
      P.push({ t0: performance.now(), s: s, gy: groundY(s.x, s.z, s.y) + .15, hits: hits });
      if (!raf) raf = requestAnimationFrame(draw);
    }
    /* 2026-12-09 本人「中央を動く物が横切る・気づかせる」：アブラコウモリが 1 匹、目の前約 4 m を横切り（約 4 m/s の模式）、約 0.1 秒ごとの声が輪になって広がる。最初の一度だけ「なぜ、ぶつからない？」 */
    function flyBat() { var s = camState(); if (!s) return; var rx = s.fz, rz = -s.fx, cx0 = s.x + s.fx * 4, cz0 = s.z + s.fz * 4, y = s.y + .45; BAT = { t0: performance.now(), a: [cx0 - rx * 3, y, cz0 - rz * 3], b: [cx0 + rx * 3, y, cz0 + rz * 3], r: [rx, rz], dur: 1500, rings: [], nx: 0 }; if (!raf) raf = requestAnimationFrame(draw); }
    function drawBat(now) {
      var B = BAT, k = (now - B.t0) / B.dur; if (k > 1) { if (!B.rings.length) BAT = null; } 
      var kk = Math.min(1, k), p = [B.a[0] + (B.b[0] - B.a[0]) * kk, B.a[1] + Math.sin(kk * Math.PI * 3) * .12, B.a[2] + (B.b[2] - B.a[2]) * kk];
      if (k <= 1 && now - B.t0 >= B.nx) { B.nx += 100; var q0 = proj(p[0], p[1], p[2]); if (q0) B.rings.push({ t: now, x: q0[0], y: q0[1] }); }
      B.rings = B.rings.filter(function (g) { return now - g.t < 600; });
      B.rings.forEach(function (g) { var u = (now - g.t) / 600; x2.lineWidth = 2; x2.strokeStyle = 'rgba(200,244,255,' + (.8 * (1 - u)).toFixed(3) + ')'; x2.beginPath(); x2.arc(g.x, g.y, 6 + 70 * u, 0, 6.2832); x2.stroke(); });
      if (k > 1) return; var q = proj(p[0], p[1], p[2]), qw = proj(p[0] + B.r[0] * .15, p[1], p[2] + B.r[1] * .15); if (!q || !qw) return;
      var w = Math.max(10, Math.abs(qw[0] - q[0]) * 1.2), f = Math.sin(now / 1000 * Math.PI * 2 * 11) * .55, dir = B.b[0] > B.a[0] ? 1 : 1;
      x2.save(); x2.translate(q[0], q[1]); x2.fillStyle = '#17161b'; x2.strokeStyle = 'rgba(230,236,240,.55)'; x2.lineWidth = 1;
      [-1, 1].forEach(function (sd) { x2.beginPath(); x2.moveTo(0, 0); x2.quadraticCurveTo(sd * w * .5, -w * (.35 + f * .5), sd * w, -w * f * .6); x2.lineTo(sd * w * .75, w * .12); x2.lineTo(sd * w * .5, w * .02); x2.lineTo(sd * w * .3, w * .14); x2.closePath(); x2.fill(); x2.stroke(); });
      x2.beginPath(); x2.ellipse(0, w * .04, w * .13, w * .2, 0, 0, 6.2832); x2.fill(); x2.restore();
      if (!WHY && k > .25) WHY = now; if (WHY && now - WHY < 2600 && now - WHY >= 0) { x2.font = '700 15px "Shippori Mincho","Hiragino Mincho ProN",serif'; x2.textAlign = 'center'; x2.shadowColor = 'rgba(0,10,14,.95)'; x2.shadowBlur = 6; x2.fillStyle = 'rgba(240,248,255,' + Math.min(1, (2600 - (now - WHY)) / 600).toFixed(2) + ')'; x2.fillText('なぜ、ぶつからない？', Math.max(90, Math.min(innerWidth - 90, q[0])), q[1] - w - 14); x2.shadowBlur = 0; }
    }
    function proj(x, y, z) {
      var v = cam.matrixWorldInverse.elements, p = cam.projectionMatrix.elements;
      var X = v[0] * x + v[4] * y + v[8] * z + v[12], Y = v[1] * x + v[5] * y + v[9] * z + v[13], Z = v[2] * x + v[6] * y + v[10] * z + v[14];
      if (Z > -.2) return null;
      var cx = p[0] * X + p[4] * Y + p[8] * Z + p[12], cy = p[1] * X + p[5] * Y + p[9] * Z + p[13], w = p[3] * X + p[7] * Y + p[11] * Z + p[15];
      return [(cx / w + 1) / 2 * innerWidth, (1 - cy / w) / 2 * innerHeight];
    }
    function arc(cx, cz, y, r, a0, a1, n) {
      var first = true; x2.beginPath();
      for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, q = proj(cx + Math.sin(a) * r, y, cz + Math.cos(a) * r); if (!q) { first = true; continue; } if (first) { x2.moveTo(q[0], q[1]); first = false; } else x2.lineTo(q[0], q[1]); }
      x2.stroke();
    }
    function draw() {
      raf = 0; if (!on || !cv) return;
      var dpr = Math.min(devicePixelRatio || 1, ph ? 1.5 : 2), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      x2.setTransform(dpr, 0, 0, dpr, 0, 0); x2.clearRect(0, 0, innerWidth, innerHeight);
      var now = performance.now(), n = ph ? 18 : 30;
      P = P.filter(function (p) { return (now - p.t0) / 1000 < MAXD * 2 / V + .3; });
      P.forEach(function (p) {
        var t = (now - p.t0) / 1000, r = V * t, s = p.s, a0 = Math.atan2(s.fx, s.fz);
        if (r < MAXD) { x2.lineWidth = 3.5; x2.strokeStyle = 'rgba(200,244,255,' + Math.max(.4, .95 * (1 - r / MAXD)).toFixed(3) + ')'; arc(s.x, s.z, p.gy, r, a0 - FAN - .15, a0 + FAN + .15, n); }
        p.hits.forEach(function (h) {
          var tb = t - h.d / V; if (tb < 0) return;
          var back = V * tb, dirB = Math.atan2(s.x - h.c.x, s.z - h.c.z);
          if (back < h.d) { x2.lineWidth = 2; x2.strokeStyle = 'rgba(255,226,168,' + (.6 * (1 - back / h.d * .7)).toFixed(3) + ')'; arc(h.c.x, h.c.z, p.gy + .3, h.c.r + back, dirB - .35, dirB + .35, 10); }
          else if (!h.done) { h.done = true; LB.push({ t0: now, x: h.c.x, y: h.y, z: h.c.z, d: h.d }); }
        });
      });
      LB = LB.filter(function (l) { return now - l.t0 < 3000; });
      x2.font = '700 15px "Shippori Mincho","Hiragino Mincho ProN",serif'; x2.textAlign = 'center'; x2.shadowColor = 'rgba(0,10,14,.95)'; x2.shadowBlur = 6;
      var DN = []; LB.slice().reverse().forEach(function (l) { var q = proj(l.x, l.y, l.z); if (!q || q[1] < 150) return; var qx = Math.max(72, Math.min(innerWidth - 72, q[0])), qy = Math.min(innerHeight - 120, q[1]); if (DN.some(function (p) { return Math.abs(p[0] - qx) < 120 && Math.abs(p[1] - qy) < 40; })) return; DN.push([qx, qy]);   /* r37：近い所の札は新しい一つだけ（「約4約4m」の二重） */ x2.fillStyle = 'rgba(255,236,196,' + Math.min(1, 1.4 * (1 - (now - l.t0) / 3000)).toFixed(3) + ')'; var tx = '約 ' + Math.max(1, Math.round(l.d)) + ' m', hw = x2.measureText(tx).width / 2 + 10; x2.lineWidth = 4; x2.strokeStyle = 'rgba(0,10,14,.85)'; x2.strokeText(tx, Math.max(hw + 16, Math.min(innerWidth - hw - 16, q[0])), qy); x2.fillText(tx, Math.max(hw + 16, Math.min(innerWidth - hw - 16, q[0])), qy); });   /* 画面の内に収める（2026-11-30 r11） */
      x2.shadowBlur = 0; if (BAT) drawBat(now);
      if (P.length || LB.length || BAT) raf = requestAnimationFrame(draw); else x2.clearRect(0, 0, innerWidth, innerHeight);
    }
    function loop() {
      if (!on) return; var t = ac.currentTime + .05, n = 3 + Math.floor(Math.random() * 4);
      for (var i = 0; i < n; i++) (function (at) { call(at); setTimeout(function () { if (on) pulse(at); }, Math.max(0, (at - ac.currentTime) * 1000)); })(t + i * (.9 + Math.random() * .3) * SLOW / 10);   // 1 回が数ミリ秒・間は約 0.1 秒 → 10 倍
      /* 向きと近さを振動で（2026-11-29）：一回の鳴き交わしの間、近いほど長く・左右で間を変える（模式） */
      var near = .3 + Math.random() * .7, side = Math.sin(t * .7) < 0 ? 'left' : 'right', on1 = Math.round(18 + near * 40);
      QLens.buzz && QLens.buzz(side === 'left' ? [on1, 60, on1] : [on1]);
      if (nCall % 3 === 2 && cam) flyBat();
      if (++nCall === 3) cancel = QLens.lookAfter ? QLens.lookAfter(1500, ['安全な所で立ち止まって、目を閉じて。いまの声は、右と左のどちらから来ましたか。夏の夕方、街灯のまわりを細かく曲がって飛ぶ影は、アブラコウモリかもしれません。', '安全な所で立ち止まり、目を閉じて。いま聴こえる音をいくつ数えられますか。いちばん遠い音から。', '外で、いちばん高い音を一つ探して。高い音は、年とともに聴こえにくくなります。年の離れた家族と、聴こえ方をくらべてみて。']) : null;
      tm = setTimeout(loop, (n * SLOW / 10 + 2 + Math.random() * 3) * 1000);
    }
    return {
      apply: function (c) {
        var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        SLOW = window.__qAs === 'hear20' ? 20 : 10; V = C / SLOW;   /* HP の「高さ 1/20」のまま（2026-12-11） */
        cam = c.camera || (window.__um && window.__um.camera) || null;
        if (cam) { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; document.body.appendChild(cv); x2 = cv.getContext('2d'); }
        ac = new A(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination); ac.resume && ac.resume(); wake = function () { ac && ac.state === 'suspended' && ac.resume(); }; addEventListener('pointerdown', wake, true);   /* 開いた直後は音が止められていることがある→最初に触れたときに鳴らす */
        on = true; loop(); if (cam) setTimeout(function () { if (on) flyBat(); }, 250);
        c.say && c.say('コウモリの声を時間 ' + SLOW + ' 倍・高さ 1/' + SLOW + ' にした模式。');
        tq = setTimeout(function () { if (on && c.say) c.say('外で手を叩き、返る音で壁の近さを聴いてみて。'); }, 7500);
      },
      dispose: function () { if (cancel) cancel(); on = false; wake && removeEventListener('pointerdown', wake, true); clearTimeout(tq); clearTimeout(tm); cancelAnimationFrame(raf); raf = 0; if (cv) cv.remove(); cv = null; if (ac) { try { ac.close(); } catch (e) { } } }
    };
  } });
})();
