/* lens-time.js ── はじまりの森の中の「時間感覚」（Qualia/time を道具に・2026-12-01 本人「timeを道具として、sightのような環境にしてください」）
   森の時間（葉の揺れ・鳥や虫や蝶の動き）の進み方を、生き物ごとの時間の細かさに合わせて変える模式。碧と見る人の歩みはそのまま。
   値は臨界融合頻度（CFF＝ちらつきが一続きに見えはじめる速さ）。進み方＝人 60 Hz ÷ その生き物の CFF（置きかえの模式。体験そのものの再現ではない）。
     人 60 Hz／ハト 100 Hz／トッケイヤモリ 20 Hz／オサガメ 15 Hz
       ＝Healy K, McNally L, Ruxton GD, Cooper N, Jackson AL (2013) Animal Behaviour 86: 685–696. doi:10.1016/j.anbehav.2013.06.018（Table 1）
     ハエ（クロバエの仲間）＝多くの昆虫で約 100〜300 Hz（Ruck 1961 Biol Bull 120: 375・まとめ Supple ほか 2022 J Exp Biol 225: jeb244087）。模式では 200 Hz を代表に。
   x/64（Qualia/time 単体）の time.js と同じ値・同じ出典。 */
(function () {
  var SP = [
    { id: 'fly', name: 'ハエ', cff: 200, hz: '約 100〜300 Hz', src: 'Ruck 1961・Supple ほか 2022', say: 'ハエの目：同じ 1 秒に、人よりずっと多くのこまを見る。葉の揺れも、虫の羽ばたきも、ゆっくり見える（模式）。' },
    { id: 'pigeon', name: 'ハト', cff: 100, hz: '約 100 Hz', src: 'Healy ほか 2013', say: 'ハトの目：同じ 1 秒に、人より少し多くのこまを見る。森の動きが少しゆっくりに（模式）。' },
    { id: 'human', name: 'ひと', cff: 60, hz: '約 60 Hz', src: 'Healy ほか 2013', say: 'ひとの目。いつもの速さの森。' },
    { id: 'gecko', name: 'ヤモリ', cff: 20, hz: '約 20 Hz', src: 'Healy ほか 2013', say: 'ヤモリの目：同じ 1 秒に見るこまが、人より少ない。森の動きが速く流れる（模式）。' },
    { id: 'turtle', name: 'オサガメ', cff: 15, hz: '約 15 Hz', src: 'Healy ほか 2013', say: 'オサガメの目：同じ 1 秒に見るこまが、もっと少ない。葉も鳥も、せわしなく流れる（模式）。' }
  ];
  var CSS = '.qtm{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:24;width:min(560px,calc(100vw - 32px));box-sizing:border-box;text-align:center;font:500 14px/1.6 "Shippori Mincho","Hiragino Mincho ProN",serif;color:#eef5f2;text-shadow:0 0 1px #000,0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,8,12,.9);pointer-events:none}' +
    'body.qd-on .qtm{bottom:calc(var(--qsb,92px) + var(--qsh,140px) + 8px)}' +
    '.qtm-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 0 6px;pointer-events:auto}' +
    '.qtm-row button{flex:0 0 auto;min-height:44px;min-width:44px;padding:0 12px;border:1px solid rgba(170,226,236,.4);border-radius:22px;background:none;color:#f2faf8;font:inherit;font-size:13px;font-weight:700;text-shadow:inherit;cursor:pointer}' +
    '.qtm-row button[aria-pressed=true]{border-color:rgba(243,214,150,.95);color:#f6dea6}' +
    '.qtm-hz{margin:0;font:600 13px/1.5 "Cormorant Garamond","Shippori Mincho",serif;letter-spacing:.04em}.qtm-hz small{font:11px "Shippori Mincho",serif;opacity:.78;margin-left:.5em}' +
    '.qtm-say{margin:2px auto 0;max-width:30em;font-size:12.5px;line-height:1.6;opacity:.94}' +
    '@media (max-width:767px){.qtm-row button{padding:0 9px;font-size:12.5px}.qtm-say{font-size:12px}}';
  QLens.define({ id: 'time-forest', make: function () {
    var box, st, cur = 'human', ts = 1, target = 1, raf = 0, stopAsk = null, picked = 0;
    function step() { ts += (target - ts) * .08; if (Math.abs(target - ts) < .002) ts = target; window.__umTS = ts; raf = requestAnimationFrame(step); }   // 刻みを切りかえても景色は飛ばさず、なめらかに移る
    function pick(id, quiet) {
      var s = SP.filter(function (x) { return x.id === id; })[0]; if (!s) return; cur = id; target = 60 / s.cff;
      box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); });
      box.querySelector('.qtm-hz').innerHTML = s.name + '　CFF ' + s.hz + '<small>出典 ' + s.src + '</small>';
      box.querySelector('.qtm-say').textContent = s.say;
      if (!quiet) { QLens.buzz && QLens.buzz([12]); picked++; }
      if (picked === 2 && !stopAsk && QLens.lookAfter) stopAsk = QLens.lookAfter(14000, '画面から顔を上げて。いま、目の前でいちばん速く動いているものは何ですか。ハエの目なら、それはどんな速さに見えるでしょう。');
    }
    return {
      apply: function () {
        st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
        box = document.createElement('div'); box.className = 'qtm'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '時間の刻み');
        box.innerHTML = '<div class="qtm-row"></div><p class="qtm-hz"></p><p class="qtm-say"></p>';
        var row = box.firstChild;
        SP.forEach(function (s) { var b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.textContent = s.name; b.addEventListener('click', function (e) { e.stopPropagation(); pick(s.id); }); row.appendChild(b); });
        document.body.appendChild(box);
        pick('human', true); step(); setTimeout(function () { if (cur === 'human' && !picked) pick('fly', true); }, 1800);   // はじめは人の速さで見せ、ハエの目へ移って違いが分かるように
        var U = window.__um; if (U && U.setLens && U.lens !== 'hito') U.setLens('hito', true);
      },
      dispose: function () { cancelAnimationFrame(raf); window.__umTS = 1; if (stopAsk) stopAsk(); if (box) box.remove(); if (st) st.remove(); }
    };
  } });
})();
