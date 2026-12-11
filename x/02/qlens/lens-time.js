/* lens-time.js ── 森の中の「時間感覚」（Qualia/time を道具に・2026-12-01 本人「timeを道具として、sightのような環境にしてください」）
   森の時間（葉の揺れ・鳥や虫や蝶の動き）の見え方を、生き物ごとの時間の細かさに合わせて変える模式。速い目は森をゆっくり再生、遅い目は森の速さはそのままで、こまをとびとびに描き尾を引かせる（2026-12-02）。碧と見る人の歩みはそのまま。
   値は臨界融合頻度（CFF＝ちらつきが一続きに見えはじめる速さ）。進み方＝人 60 Hz ÷ その生き物の CFF（置きかえの模式。体験そのものの再現ではない）。
     人 60 Hz／ハト 100 Hz／ドブネズミ 39 Hz／トッケイヤモリ 20 Hz（陸の生き物。2026-12-01 オサガメ〔海〕をドブネズミに替えた）
       ＝Healy K, McNally L, Ruxton GD, Cooper N, Jackson AL (2013) Animal Behaviour 86: 685–696. doi:10.1016/j.anbehav.2013.06.018（Table 1）
     ハエ（クロバエの仲間）＝多くの昆虫で約 100〜300 Hz（Ruck 1961 Biol Bull 120: 375・まとめ Supple ほか 2022 J Exp Biol 225: jeb244087）。模式では 200 Hz を代表に。
   x/64（Qualia/time 単体）の time.js と同じ値・同じ出典。 */
(function () {
  var SP = [
    { id: 'fly', name: 'ハエ', cff: 200, hz: '約 100〜300 Hz（模式は 200）', src: 'Ruck 1961・Supple ほか 2022', say: '刻みが人よりずっと細かい目。こまが細かい分、動きを細かく追える（ゆっくり再生で置きかえた模式）。' },
    { id: 'pigeon', name: 'ハト', cff: 100, hz: '約 100 Hz', src: 'Healy ほか 2013', say: '刻みが人より少し細かい目。こまが細かい分、動きを少し細かく追える（模式）。' },
    { id: 'human', name: '人の目', cff: 60, hz: '約 60 Hz', src: 'Healy ほか 2013', say: '人の目。いつもの速さの森。' },
    { id: 'rat', name: 'ネズミ', cff: 39, hz: '約 39 Hz', src: 'Healy ほか 2013（ドブネズミ）', say: '刻みが人より粗い目。動きがとびとびになり、尾を引く（模式）。' },
    { id: 'gecko', name: 'ヤモリ', cff: 20, hz: '約 20 Hz', src: 'Healy ほか 2013（トッケイヤモリ）', say: '刻みがもっと粗い目。動きが大きくとびとびになり、長く尾を引く（模式）。' }
  ];
  var CSS = '.qtm{position:fixed;--sh:0 0 2px #000,0 0 3px #000,0 1px 5px #000,0 0 18px rgba(0,8,12,.95),0 0 32px rgba(0,8,12,.7);left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:24;width:min(560px,calc(100vw - 32px));box-sizing:border-box;text-align:center;font:500 14px/1.6 "Shippori Mincho","Hiragino Mincho ProN",serif;color:#eef5f2;text-shadow:var(--sh);pointer-events:none}' +
    'body.qd-on .qtm{bottom:calc(var(--qsb,92px) + var(--qsh,140px) + 8px)}' +
    '.qtm-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 0 6px;pointer-events:auto}' +
    '.qtm-row button{flex:0 0 auto;min-height:44px;min-width:44px;padding:0 12px;border:1px solid rgba(170,226,236,.4);border-radius:22px;background:none;color:#f2faf8;font:inherit;font-size:13px;font-weight:700;text-shadow:inherit;cursor:pointer}' +
    '.qtm-row button[aria-pressed=false]{border-color:rgba(170,226,236,.18);font-weight:600;transform:scale(.88)}.qtm-row button[aria-pressed=true]{border-color:rgba(243,214,150,.95);color:#f6dea6;border-width:1.5px;box-shadow:0 0 10px rgba(243,214,150,.35)}' +
    '.qtm-hz{margin:0;font:600 13px/1.5 "Cormorant Garamond","Shippori Mincho",serif;letter-spacing:.04em}.qtm-hz small{font:600 13.5px "Shippori Mincho",serif;opacity:1;color:#eef3ee;margin-left:.5em;white-space:nowrap;display:inline-block}' +
    '#ring,html body #qgBar .qg-u.qu-grp,html body #qgBar .qu-grp{display:none!important}' +   /* time の間は右下の視点の札（ひと ▾）を隠し、生き物の札と迷わせない */
    '.qtm-big{position:fixed;left:0;right:0;top:38%;z-index:23;margin:0;text-align:center;font:700 30px/1.3 "Shippori Mincho",serif;color:#fff;letter-spacing:.2em;text-shadow:0 0 2px #000,0 1px 5px #000,0 0 18px rgba(0,8,12,.95),0 0 32px rgba(0,8,12,.7);pointer-events:none;opacity:0;transition:opacity .5s}.qtm-big.on{opacity:1}@media (max-width:767px){.qtm-big{top:calc(env(safe-area-inset-top,0px) + 156px);font-size:22px;letter-spacing:.12em}}@media (min-width:768px){.qtm.rest .qtm-say{display:none}}' +
    '.qtm-k{margin:0;font-size:13px;font-weight:600;opacity:1}.qtm-x{font-weight:700;color:#f6dea6;margin-right:.8em}.qtm-kd{white-space:nowrap}.qtm-d{display:none}' +
    /* PC は 2 行：1 行目＝生き物・CFF とその意味・出典／2 行目＝森の進みと見え方。字は太く、影を強く（板は使わない） */
    '@media (min-width:768px){.qtm{width:min(980px,calc(100vw - 32px))}.qtm-d{display:inline;font-size:12px;font-weight:600}.qtm-hz,.qtm-say,.qtm-x{font-weight:700;font-size:15px}.qtm-k{display:inline}.qtm-kd{display:none}.qtm-say{display:block;max-width:36em;margin:4px auto 0;white-space:normal;font-size:16px;line-height:1.6}.qtm-d{font-size:14px}.qtm-k+.qtm-say{margin:0}.qtm-l2{margin:2px 0 0}}.qtm-say{margin:2px auto 0;max-width:30em;font-size:12.5px;line-height:1.6;opacity:.94}' +
    '@media (min-width:768px){.qtm,body.qd-on .qtm{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 22px)}}' +
    '.qtm-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0;transition:opacity .6s}.qtm-cv.on{opacity:1}' +
    '@media (max-width:767px){.qtm.rest .qtm-hz small,.qtm.rest .qtm-kd{display:none}.qtm-row{padding-bottom:4px}.qtm-row button{padding:0 9px;font-size:12.5px}.qtm-hz small{display:block;margin:0;font-size:12.5px}.qtm-say{font-size:12px;transition:opacity .6s,max-height .6s;max-height:4em;overflow:hidden}.qtm-say.off{opacity:0;max-height:0}}';
  QLens.define({ id: 'time-forest', make: function () {
    var bird = null, lastT = 0, big = null, gust = 0, mine = null, winds = [], box, st, cv, cx, R0, RR, gcv, cur = 'human', ts = 1, target = 1, raf = 0, stopAsk = null, picked = 0;
    function launch() {   /* 押した直後、ヒヨドリ大の鳥が 1 羽、目の前約 5 m を横切る（ヒヨドリの飛ぶ速さ 約 8 m/s・羽ばたき 約 10 回/秒を目安にした模式）。選んだ目のこまの刻みで、とびとび・尾引きに写る */
      var T = pick.T, U = window.__um; if (!T || !U || !U.forest || !U.camera) return; var par = U.forest.parent || U.forest; if (bird) par.remove(bird.g);
      var m = new T.MeshStandardMaterial({ color: 0x8a8c86, roughness: .8, side: T.DoubleSide }), mw = new T.MeshStandardMaterial({ color: 0x6a645c, roughness: .85, side: T.DoubleSide }), g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.05, 14, 10), m);   /* 2026-12-09 ヒヨドリの灰色の体と、やや茶がかった翼（黒い板に見えないように） */ b.scale.set(1, .9, 2.6); g.add(b);
      function wing(sx) { var ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.05, 0, 0, .06, sx * .1, .012, .045, 0, 0, -.05, sx * .1, .012, .045, sx * .2, .02, -.02], 3)); ge.computeVertexNormals(); var w = new T.Mesh(ge, mw); g.add(w); return w; }
      var wl = wing(-1), wr = wing(1), tl = new T.BufferGeometry(); tl.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.1, -.04, 0, -.22, .04, 0, -.22], 3)); tl.computeVertexNormals(); g.add(new T.Mesh(tl, mw));
      var cam = U.camera, p = new T.Vector3().setFromMatrixPosition(cam.matrixWorld), f = new T.Vector3(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion())); f.y = 0; f.normalize();
      var r = new T.Vector3().crossVectors(f, new T.Vector3(0, 1, 0)).normalize(), c = p.clone().addScaledVector(f, 3.5); c.y = p.y + .2;
      var s0 = c.clone().addScaledVector(r, -2.8), e0 = c.clone().addScaledVector(r, 2.8); g.position.copy(s0); g.lookAt(e0); par.add(g);
      bird = { g: g, s: s0, e: e0, t: 0, dur: 5.6 / 8, gh: [], lq: -1, m: m, wl: wl, wr: wr, par: par };
    }
    function step() { var nw = performance.now(), dt = Math.min(.05, (nw - (lastT || nw)) / 1000); lastT = nw; if (bird) { bird.t += dt * (window.__umTS || 1); var k = bird.t / bird.dur; var sp = SP.filter(function (x) { return x.id === cur; })[0] || SP[2]; bird.gh = bird.gh.filter(function (o) { o.userData.a -= dt / .35; if (o.userData.a <= 0) { bird.par.remove(o); return false; } o.traverse(function (q) { if (q.material) q.material.opacity = o.userData.a * .55; }); return true; });
      if (k >= 1 && !bird.gh.length) { bird.par.remove(bird.g); bird = null; } else if (k >= 1) { bird.g.visible = false; } else { if (sp.cff < 60) { var qn = Math.floor(bird.t * sp.cff); if (qn === bird.lq) { lastT = nw; raf = requestAnimationFrame(step); return; } if (bird.lq >= 0) { var gc = bird.g.clone(); gc.traverse(function (q) { if (q.material) { q.material = q.material.clone(); q.material.transparent = true; q.material.depthWrite = false; } }); gc.userData.a = 1; bird.par.add(gc); bird.gh.push(gc); } bird.lq = qn; k = qn / sp.cff / bird.dur; }   /* 遅い目：鳥は 1/CFF 秒ごとにだけ位置を変え（とびとび）、前のこまの姿が 0.35 秒ほど薄く残る（尾引き・模式） */
        bird.g.position.lerpVectors(bird.s, bird.e, k); bird.g.position.y += Math.sin(k * Math.PI) * .25; var a = Math.sin(bird.t * Math.PI * 2 * 10) * .9; bird.wl.rotation.z = -a; bird.wr.rotation.z = a; } } if (gust && performance.now() - gust > 4000) { gust = 0; winds.forEach(function (u) { u.uWind.value = u.__w0 * 2.4; }); } ts += (target - ts) * .08; if (Math.abs(target - ts) < .002) ts = target; window.__umTS = ts; raf = requestAnimationFrame(step); }   // 刻みを切りかえても景色は飛ばさず、なめらかに移る
    function pick(id, quiet) {
      var s = SP.filter(function (x) { return x.id === id; })[0]; if (!s) return; cur = id; pick.t0 = performance.now(); target = s.cff > 60 ? 60 / s.cff : 1;   /* 遅い目は森の時間を速めない（速く見えると誤解させない）。違いは、こまの間隔（とびとびの描き方）と尾引きだけで見せる */
      box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); });
      box.querySelector('.qtm-hz').innerHTML = s.name + '　CFF ' + s.hz + '<span class="qtm-d">（ちらつきが一続きに見えはじめる速さ）</span><small>出典 ' + s.src + '</small>'; box.querySelector('.qtm-x').textContent = s.cff === 60 ? 'こまの細かさ 人と同じ' : 'こまの細かさ 人の約 ' + ({ 200: '3 倍', 100: '1.7 倍', 39: '2/3', 20: '1/3' }[s.cff] || '') + (s.cff < 60 ? '・立ち止まると尾引きが見える' : '') + '（模式）';
      box.querySelector('.qtm-say').textContent = s.say;
      if (cv) { cv.classList.toggle('on', s.cff !== 60); cv.style.opacity = s.cff === 60 ? '' : s.cff < 60 ? '1' : '.35'; cx.clearRect(0, 0, cv.width, cv.height); }
      /* 切りかえた直後の 2.5 秒だけ、数値より先に変化そのものを大きく一言で（模式） */
      var bg = big; bg.textContent = s.cff > 60 ? '細かく追える' : s.cff < 60 ? 'とびとびに、尾を引いて' : 'いつもの速さ'; bg.classList.add('on'); clearTimeout(pick.b); pick.b = setTimeout(function () { bg.classList.remove('on'); }, 2500);
      box.querySelector('.qtm-tk').style.setProperty('--tk', Math.max(4, 700 / s.cff) + 'px');   /* こまの刻みの目盛り：細かさ＝CFF に比例（模式） */
      var sy = box.querySelector('.qtm-say'); sy.classList.remove('off'); clearTimeout(pick.h); if (innerWidth < 768) box.classList.remove('rest'); pick.h = setTimeout(function () { sy.classList.add('off'); box.classList.add('rest'); }, 5000);   // スマホは説明を 5 秒で消し、碧と足もとをあける
      gust = performance.now(); winds.forEach(function (u) { u.uWind.value = u.__w0 * 5; });   /* 切りかえた直後の 2.5 秒だけ、葉と草を大きく揺らして尾引きをはっきり見せる */
      if (id !== 'human') launch(); if (!quiet) { QLens.buzz && QLens.buzz([12]); picked++; }
      if (picked === 3 && QLens.lookAfter) QLens.lookAfter(9000, '顔を上げて、風に揺れる葉を一枚見つけてください。いま選んだ目なら、その揺れはどんな速さに見えるでしょう（模式）。');
      if (picked === 1 && !stopAsk && QLens.lookAfter) stopAsk = QLens.lookAfter(3500, '画面から顔を上げて。いま、目の前でいちばん速く動いているものは何ですか。いま選んだ目なら、それはどう見えるでしょう。');
    }
    return {
      apply: function () {
        st = document.createElement('style'); st.textContent = CSS + '.qtm-tk{height:14px;margin:4px auto 8px;width:min(420px,76vw);background:repeating-linear-gradient(90deg,#f6dea6 0 2px,transparent 2px var(--tk,10px));filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 4px rgba(0,0,0,.8));-webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);pointer-events:none}'; document.head.appendChild(st);
        box = document.createElement('div'); box.className = 'qtm'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '時間の刻み');
        big = document.createElement('p'); big.className = 'qtm-big'; big.setAttribute('aria-live', 'polite'); document.body.appendChild(big);
        box.innerHTML = '<div class="qtm-row"></div><div class="qtm-tk" aria-hidden="true"></div><p class="qtm-hz"></p><p class="qtm-k"><b class="qtm-x"></b><span class="qtm-kd">CFF＝ちらつきが一続きに見えはじめる速さ</span></p><p class="qtm-say"></p>';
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
          mine = RR.render = function (sc, ca) { R0.apply(RR, arguments); if (!cv || cur === 'human' || ca !== U.camera || RR.getRenderTarget()) return;   /* 森の本の描画だけを写す（碧の窓・小さな絵の描画は写さない） */
            var q = Math.min(1, 1440 / innerWidth) * (innerWidth < 768 ? Math.min(devicePixelRatio || 1, 1.5) : 1), w = Math.round(innerWidth * q), h = Math.round(innerHeight * q);   /* ほぼ等倍：止まっている所は今のこまと同じ画素になり、ぼやけない（尾を引くのは動いた所だけ） */ if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
            var s = SP.filter(function (x) { return x.id === cur; })[0], keep = s.cff < 60 ? .3 : .5, now = performance.now();   /* 遅い目：1/CFF 秒ごとにだけ新しいこまを重ね（とびとび）、前のこまを薄く残す（尾引き）。速い目：薄い短い残像 */
            var ce = U.camera && U.camera.matrixWorld.elements, moving = false; if (ce && pick.cm) { var d0 = 0; for (var i0 = 0; i0 < 16; i0++) d0 += Math.abs(ce[i0] - pick.cm[i0]); moving = d0 > .002; }
            if (s.cff < 60 && !moving && now - (pick.lf || 0) < 1000 / s.cff) return; pick.lf = now;
            var cm = U.camera && U.camera.matrixWorld.elements, mv = 0; if (cm) { if (pick.cm) for (var j = 0; j < 16; j++) mv += Math.abs(cm[j] - pick.cm[j]); pick.cm = cm.slice(); }
            var fresh = !!bird || now - (pick.t0 || 0) < 2500; if (fresh) keep = s.cff < 60 ? .78 : .62;   /* 押した直後の 1.2 秒は残像を濃く残し、切りかわりを画で見せる（模式） */
            if (mv > .002 && !fresh) keep = 0;   /* 見る人が歩く・向きを変える間は残像を残さない（景色ごと流れて見えないように）。立ち止まると葉と鳥だけが尾を引く */
            cx.globalAlpha = 1 - keep; try { cx.drawImage(gcv, 0, 0, w, h); } catch (e) { } cx.globalAlpha = 1;
            /* 碧には残像をかけない：碧の立つ所（足もとから頭の上まで）を残像の板から抜く。尾を引くのは葉と草と鳥だけ */
            var A = window.__aoi && window.__aoi.aoi, cam = U.camera; if (A && A.visible !== false && cam && window.__qtV) {
              var V = window.__qtV, p = A.getWorldPosition(new V()), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, ok = false, sc = A.getWorldScale(new V()).y || 1;
              [[-.45, 0], [.45, 0], [-.45, 1.8], [.45, 1.8], [0, 0], [0, 1.8]].forEach(function (d) { var q = new V(p.x + d[0], p.y + d[1] * sc, p.z).project(cam); if (q.z < 1) { ok = true; var sx = (q.x + 1) / 2 * w, sy = (1 - q.y) / 2 * h; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } });
              if (ok) { var pad = (x1 - x0) * .25 + 4, ccx = (x0 + x1) / 2, ccy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + pad * 2, ry = (y1 - y0) / 2 + pad * 2; cx.save(); cx.globalCompositeOperation = 'destination-out'; cx.translate(ccx, ccy); cx.scale(1, ry / rx); var gr = cx.createRadialGradient(0, 0, rx * .55, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, rx, 0, 7); cx.fill(); cx.restore(); } } };
          import('three').then(function (T) { window.__qtV = T.Vector3; pick.T = T; });
        }
        /* 風をすこし強めて、葉と草の揺れがいつも視界にあるようにする（比べられる動き・2026-12-01）。離れるときに元へ戻す */
        if (U && U.forest) U.forest.traverse(function (o) { [].concat(o.material || []).forEach(function (m) { var u = m && m.userData && m.userData.u; if (u && u.uWind && u.uWind.value > 0 && !u.__w0) { u.__w0 = u.uWind.value; u.uWind.value *= 2.4; winds.push(u); } }); });
        var as = { time: 'fly', pigeon: 'pigeon', gecko: 'gecko' }[window.__qAs];   /* HP で選んだ目のまま（2026-12-11） */
        pick(as || 'human', true); step(); if (as) setTimeout(function () { if (cur === as && box && box.isConnected) launch(); }, 900); else setTimeout(function () { if (cur === 'human' && !picked) pick('gecko', true); }, 1800);   // 2026-12-09 はじめは人の速さで見せ、ヤモリの目（とびとびと尾引きが景色にいちばん出る）へ移って違いが分かるように
        var U = window.__um; if (U && U.setLens && U.lens !== 'hito') U.setLens('hito', true);
      },
      dispose: function () { if (bird) { bird.par.remove(bird.g); bird.gh.forEach(function (o) { bird.par.remove(o); }); bird = null; } if (big) big.remove(); winds.forEach(function (u) { u.uWind.value = u.__w0; delete u.__w0; }); winds = []; if (RR && R0) { if (RR.render === mine) RR.render = R0; else if (RR.render.__inner === mine) RR.render.__inner = null; } if (cv) cv.remove(); cv = null; cancelAnimationFrame(raf); window.__umTS = 1; if (stopAsk) stopAsk(); if (box) box.remove(); if (st) st.remove(); }
    };
  } });
})();
