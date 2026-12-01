/* lens-time.js ── はじまりの森の中の「時間感覚」（Qualia/time を道具に・2026-12-01 本人「timeを道具として、sightのような環境にしてください」）
   森の時間（葉の揺れ・鳥や虫や蝶の動き）の進み方を、生き物ごとの時間の細かさに合わせて変える模式。碧と見る人の歩みはそのまま。
   値は臨界融合頻度（CFF＝ちらつきが一続きに見えはじめる速さ）。進み方＝人 60 Hz ÷ その生き物の CFF（置きかえの模式。体験そのものの再現ではない）。
     人 60 Hz／ハト 100 Hz／ドブネズミ 39 Hz／トッケイヤモリ 20 Hz（陸の生き物。2026-12-01 オサガメ〔海〕をドブネズミに替えた・Table 1 で確かめた）
       ＝Healy K, McNally L, Ruxton GD, Cooper N, Jackson AL (2013) Animal Behaviour 86: 685–696. doi:10.1016/j.anbehav.2013.06.018（Table 1）
     ハエ（クロバエの仲間）＝多くの昆虫で約 100〜300 Hz（Ruck 1961 Biol Bull 120: 375・まとめ Supple ほか 2022 J Exp Biol 225: jeb244087）。模式では 200 Hz を代表に。
   x/64（Qualia/time 単体）の time.js と同じ値・同じ出典。 */
(function () {
  var SP = [
    { id: 'fly', name: 'ハエ', cff: 200, hz: '約 100〜300 Hz（模式は 200）', src: 'Ruck 1961・Supple ほか 2022', say: '同じ 1 秒に、人よりずっと多くのこまを見る目。葉の揺れや鳥の動きがゆっくりに（模式）。' },
    { id: 'pigeon', name: 'ハト', cff: 100, hz: '約 100 Hz', src: 'Healy ほか 2013', say: '同じ 1 秒に、人より少し多くのこまを見る目。森の動きが少しゆっくりに（模式）。' },
    { id: 'human', name: '人の目', cff: 60, hz: '約 60 Hz', src: 'Healy ほか 2013', say: '人の目。いつもの速さの森。' },
    { id: 'rat', name: 'ネズミ', cff: 39, hz: '約 39 Hz', src: 'Healy ほか 2013（ドブネズミ）', say: '同じ 1 秒に見るこまが、人より少ない目。動きは粗いこまで、尾を引く（森を速めて置きかえた模式）。' },
    { id: 'gecko', name: 'ヤモリ', cff: 20, hz: '約 20 Hz', src: 'Healy ほか 2013（トッケイヤモリ）', say: '同じ 1 秒に見るこまが、もっと少ない目。動きは粗いこまで、尾を引く（森を速めて置きかえた模式）。' }
  ];
  var CSS = '.qtm{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:24;width:min(560px,calc(100vw - 32px));box-sizing:border-box;text-align:center;font:500 14px/1.6 "Shippori Mincho","Hiragino Mincho ProN",serif;color:#eef5f2;text-shadow:0 0 1px #000,0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,8,12,.9);pointer-events:none}' +
    'body.qd-on .qtm{bottom:calc(var(--qsb,92px) + var(--qsh,140px) + 8px)}' +
    '.qtm-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 0 6px;pointer-events:auto}' +
    '.qtm-row button{flex:0 0 auto;min-height:44px;min-width:44px;padding:0 12px;border:1px solid rgba(170,226,236,.4);border-radius:22px;background:none;color:#f2faf8;font:inherit;font-size:13px;font-weight:700;text-shadow:inherit;cursor:pointer}' +
    '.qtm-row button[aria-pressed=true]{border-color:rgba(243,214,150,.95);color:#f6dea6}' +
    '#ring,html body #qgBar .qg-u.qu-grp,html body #qgBar .qu-grp{display:none!important}' +   /* time の間は視点の札（ひと ▾）を隠し、生き物の札と迷わせない */
    '.qtm-hz{margin:0;font:600 13px/1.5 "Cormorant Garamond","Shippori Mincho",serif;letter-spacing:.04em}.qtm-hz small{font:12px "Shippori Mincho",serif;opacity:.78;margin-left:.5em;white-space:nowrap;display:inline-block}' +
    '.qtm-say{margin:2px auto 0;max-width:30em;font-size:12.5px;line-height:1.6;opacity:.94}' +
    '@media (min-width:768px){.qtm,body.qd-on .qtm{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 22px)}}' +
    '.qtm-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0;transition:opacity .6s}.qtm-cv.on{opacity:1}' +
    '@media (max-width:767px){.qtm-row button{padding:0 9px;font-size:12.5px}.qtm-say{font-size:12px;transition:opacity .6s}.qtm-say.off{opacity:0}}';
  QLens.define({ id: 'time-forest', make: function () {
    var winds = [], box, st, cv, cx, R0, RR, gcv, cur = 'human', ts = 1, target = 1, raf = 0, stopAsk = null, picked = 0;
    function step() { ts += (target - ts) * .08; if (Math.abs(target - ts) < .002) ts = target; window.__umTS = ts; raf = requestAnimationFrame(step); }   // 刻みを切りかえても景色は飛ばさず、なめらかに移る
    function pick(id, quiet) {
      var s = SP.filter(function (x) { return x.id === id; })[0]; if (!s) return; cur = id; target = 60 / s.cff;
      box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); });
      box.querySelector('.qtm-hz').innerHTML = s.name + '　CFF ' + s.hz + '<small>出典 ' + s.src + '</small>';
      box.querySelector('.qtm-say').textContent = s.say;
      if (cv) { cv.classList.toggle('on', s.cff !== 60); cv.style.opacity = s.cff === 60 ? '' : s.cff < 60 ? '.8' : '.3'; cx.clearRect(0, 0, cv.width, cv.height); }
      var sy = box.querySelector('.qtm-say'); sy.classList.remove('off'); clearTimeout(pick.h); if (innerWidth < 768) pick.h = setTimeout(function () { sy.classList.add('off'); }, 5000);   // スマホは説明を 5 秒で消し、碧と足もとをあける
      if (!quiet) { QLens.buzz && QLens.buzz([12]); picked++; }
      if (picked === 3 && QLens.lookAfter) QLens.lookAfter(9000, '顔を上げて、風に揺れる葉を一枚見つけてください。いま選んだ目なら、その揺れはどんな速さに見えるでしょう（模式）。');
      if (picked === 1 && !stopAsk && QLens.lookAfter) stopAsk = QLens.lookAfter(9000, '画面から顔を上げて。いま、目の前でいちばん速く動いているものは何ですか。いま選んだ目なら、それはどう見えるでしょう。');
    }
    return {
      apply: function () {
        st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
        box = document.createElement('div'); box.className = 'qtm'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '時間の刻み');
        box.innerHTML = '<div class="qtm-row"></div><p class="qtm-hz"></p><p class="qtm-say"></p>';
        var row = box.firstChild;
        SP.forEach(function (s) { var b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.textContent = s.name; b.addEventListener('click', function (e) { e.stopPropagation(); pick(s.id); }); row.appendChild(b); });
        document.body.appendChild(box);
        /* 残像の模式（2026-12-01）：描いたすぐあとの画を、半分の大きさの板に重ね描きして薄く残す。
           遅い目（ネズミ・ヤモリ）＝前のこまが長く残る（動きが尾を引く）。速い目（ハエ・ハト）＝前のこまがすぐ消え、短い軌跡だけ。光の点は足さない */
        var U = window.__um;
        if (U && U.renderer) {
          RR = U.renderer; gcv = RR.domElement; cv = document.createElement('canvas'); cv.className = 'qtm-cv'; cv.setAttribute('aria-hidden', 'true');
          (gcv.parentNode || document.body).appendChild(cv); cx = cv.getContext('2d');
          R0 = RR.render; var n = 0;
          RR.render = function () { R0.apply(RR, arguments); if (!cv || cur === 'human') return; if (++n % (innerWidth < 768 ? 2 : 1)) return;
            var w = Math.round(innerWidth / 2), h = Math.round(innerHeight / 2); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
            var s = SP.filter(function (x) { return x.id === cur; })[0], keep = s.cff < 60 ? .94 - s.cff / 400 : .5;   // 残る割合（模式）
            cx.globalAlpha = 1 - keep; try { cx.drawImage(gcv, 0, 0, w, h); } catch (e) { } cx.globalAlpha = 1; };
        }
        /* 風をすこし強めて、葉と草の揺れがいつも視界にあるようにする（比べられる動き・2026-12-01）。離れるときに元へ戻す */
        if (U && U.forest) U.forest.traverse(function (o) { [].concat(o.material || []).forEach(function (m) { var u = m && m.userData && m.userData.u; if (u && u.uWind && u.uWind.value > 0 && !u.__w0) { u.__w0 = u.uWind.value; u.uWind.value *= 2.4; winds.push(u); } }); });
        pick('human', true); step(); setTimeout(function () { if (cur === 'human' && !picked) pick('fly', true); }, 1800);   // はじめは人の速さで見せ、ハエの目へ移って違いが分かるように
        var U = window.__um; if (U && U.setLens && U.lens !== 'hito') U.setLens('hito', true);
      },
      dispose: function () { winds.forEach(function (u) { u.uWind.value = u.__w0; delete u.__w0; }); winds = []; if (RR && R0) RR.render = R0; if (cv) cv.remove(); cv = null; cancelAnimationFrame(raf); window.__umTS = 1; if (stopAsk) stopAsk(); if (box) box.remove(); if (st) st.remove(); }
    };
  } });
})();
