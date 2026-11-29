/* lens-hear.js ── Qualia/hear のコウモリの声のレンズ（hear と同じ：時間を 10 倍にのばし、高さを 10 分の 1 にした模式）
   アブラコウモリの声（FM の下りの呼び声）を、端末の中で合成して鳴らす。マイクは使わない。値＝qfunc/senses.json の bat（pitch_down factor 10）。 */
(function () {
  QLens.define({ id: 'hear-bat', make: function () {
    var ac, out, tm = 0, on = false, nCall = 0, cancel = null;
    function call(t) {
      var o = ac.createOscillator(), gn = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      o.type = 'sine'; o.frequency.setValueAtTime(8000, t); o.frequency.exponentialRampToValueAtTime(4500, t + .05);
      gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(.05, t + .006); gn.gain.exponentialRampToValueAtTime(.0005, t + .06);
      o.connect(gn); if (pan) { pan.pan.value = Math.sin(t * .7) * .6; gn.connect(pan); pan.connect(out); } else gn.connect(out);
      o.start(t); o.stop(t + .07);
    }
    function loop() {
      if (!on) return; var t = ac.currentTime + .05, n = 3 + Math.floor(Math.random() * 4);
      for (var i = 0; i < n; i++) call(t + i * (.9 + Math.random() * .3));   // 1 回が数ミリ秒・間は約 0.1 秒 → 10 倍
      /* 向きと近さを振動で（2026-11-29）：一回の鳴き交わしの間、近いほど長く・左右で間を変える（模式） */
      var near = .3 + Math.random() * .7, side = Math.sin(t * .7) < 0 ? 'left' : 'right', on1 = Math.round(18 + near * 40);
      QLens.buzz && QLens.buzz(side === 'left' ? [on1, 60, on1] : [on1]);
      if (++nCall === 2) cancel = QLens.lookAfter ? QLens.lookAfter(1500, '目を閉じて、耳をすまして。いまの声は、右と左のどちらから来ましたか。夏の夕方、街灯のまわりを細かく曲がって飛ぶ影は、アブラコウモリかもしれません。') : null;
      tm = setTimeout(loop, (n * 1.0 + 2 + Math.random() * 3) * 1000);
    }
    return {
      apply: function (c) {
        var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        ac = new A(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination); ac.resume && ac.resume();
        on = true; loop();
        c.say && c.say('コウモリの声：時間 10 倍・高さ 1/10 の模式。振動も模式で、向き（二度＝左・一度＝右）と近さ（長いほど近い）を表す');
      },
      dispose: function () { if (cancel) cancel(); on = false; clearTimeout(tm); if (ac) { try { ac.close(); } catch (e) { } } }
    };
  } });
})();
