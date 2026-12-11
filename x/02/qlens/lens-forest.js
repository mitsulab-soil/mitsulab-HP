/* lens-forest.js ── 森（sight）の中で「生き物の目」を選ぶレンズ（2026-11-27）
   sight そのものの切りかえ（window.__um.setLens）を呼ぶだけ。森の外の道具では何もしない。 */
(function () {
  QLens.define({ id: 'forest-hachi', make: function () {
    var btn, th, cmp = null, askStop = null, eye = 'hachi';
    /* 2026-12-09 本人「ずれを並べて比べる・気づかせる・外への問い」：
       人の目とミツバチの目を左右に並べる（境の線は指で動かせる）。左は同じ一こまを人の色の写し方で描いた画（10 回/秒で描き直す）。
       白い花の真ん中に「なぜ、真ん中だけ？」とだけ置き、答えは言わない。終わりに外で確かめる問いを一つ。 */
    function compare() {
      var U = window.__um; if (!U || !U.renderer || !U.G || !U.LENS || !U.LENS.hito) return null;
      var R = U.renderer, gcv = R.domElement, G = U.G, H0 = U.LENS.hito, on = true, sx = innerWidth, goal = innerWidth * .5, t0 = 0, lastL = 0, raf = 0, ph = innerWidth < 768;
      var lay = document.createElement('div'); lay.setAttribute('aria-hidden', 'true'); lay.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none';
      var cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; lay.appendChild(cv); var cx = cv.getContext('2d');
      var ln = document.createElement('div'); ln.style.cssText = 'position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(244,236,214,.85);box-shadow:0 0 6px rgba(0,0,0,.8)'; lay.appendChild(ln);
      var tg = document.createElement('div'); tg.style.cssText = 'position:absolute;top:calc(56% - 40px);display:flex;gap:18px;transform:translateX(-50%);white-space:nowrap;color:#f6f0e2;font:700 14px "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 12px rgba(0,8,12,.9)';
      tg.innerHTML = '<span>‹ 人の目</span><span>ミツバチの目 ›</span>'; lay.appendChild(tg);
      var grip = document.createElement('button'); grip.type = 'button'; grip.setAttribute('aria-label', '人の目とミツバチの目の境を動かす'); grip.textContent = '⇆';
      grip.style.cssText = 'position:fixed;z-index:31;width:44px;height:44px;margin-left:-22px;top:56%;border:1.5px solid rgba(244,236,214,.9);border-radius:22px;background:none;color:#f6f0e2;font:700 16px sans-serif;text-shadow:0 0 3px #000;touch-action:none;cursor:ew-resize';
      document.body.appendChild(lay); document.body.appendChild(grip);
      var dr = false, moved = false; grip.addEventListener('pointerdown', function (e) { dr = true; grip.setPointerCapture && grip.setPointerCapture(e.pointerId); e.stopPropagation(); });
      grip.addEventListener('pointermove', function (e) { if (dr) { goal = sx = Math.max(24, Math.min(innerWidth - 24, e.clientX)); moved = true; place(); } });
      grip.addEventListener('pointerup', function () { dr = false; });
      grip.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { goal = sx = Math.max(24, Math.min(innerWidth - 24, sx + (e.key === "ArrowLeft" ? -40 : 40))); moved = true; place(); e.preventDefault(); } });
      function place() { lay.style.clipPath = ''; cv.style.clipPath = 'inset(0 ' + Math.max(0, innerWidth - sx) + 'px 0 0)'; ln.style.left = sx + 'px'; tg.style.left = sx + 'px'; grip.style.left = sx + 'px'; ln.style.opacity = tg.style.opacity = grip.style.opacity = sx >= innerWidth - 2 ? 0 : 1; grip.style.pointerEvents = sx >= innerWidth - 2 ? 'none' : 'auto'; }
      var R0 = R.render, mine = R.render = function (sc, ca) {
        R0.apply(R, arguments); if (!on || ca !== U.camera || R.getRenderTarget() || U.lens !== 'hachi') return; var now = performance.now();
        if (now - lastL < (ph ? 140 : 100)) return; lastL = now;
        var m0 = G.uM.value.clone(), w0 = G.uUVw.value.clone(), d0 = G.uMode.value;
        G.uM.value.set.apply(G.uM.value, H0.m); G.uUVw.value.set.apply(G.uUVw.value, H0.uvw); G.uMode.value = H0.mode || 0;
        R0.apply(R, arguments);
        var q = ph ? Math.min(devicePixelRatio || 1, 1.5) : 1, w = Math.round(innerWidth * q), h = Math.round(innerHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        try { cx.drawImage(gcv, 0, 0, w, h); } catch (e) { }
        G.uM.value.copy(m0); G.uUVw.value.copy(w0); G.uMode.value = d0; R0.apply(R, arguments);   /* 画面に出るのは蜂の色の一こま */
      };
      var why = document.createElement('p'); why.textContent = 'なぜ、真ん中だけ？'; why.className = 'qf-why'; why.style.cssText = 'position:fixed;z-index:9;margin:0;transform:translate(-50%,-100%);pointer-events:none;opacity:0;transition:opacity .6s;color:#f2eaff;font:700 15px "Shippori Mincho","Hiragino Mincho ProN",serif;white-space:nowrap;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 12px rgba(0,8,12,.95)'; document.body.appendChild(why);
      (function tick(t) { if (!on) return; raf = requestAnimationFrame(tick);
        if (U.lens === 'hachi') { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 800); sx = dr ? sx : innerWidth + (goal - innerWidth) * (1 - Math.pow(1 - k, 3)); if (!dr && k >= 1) sx = goal; place();
          var F = U.FOREST, wf = F && F.whiteFlower && F.whiteFlower.pos, cam = U.camera;
          if (wf && cam && wf.clone) { var v = wf.clone(); v.y += .12; v.project(cam); var x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; if (!moved && v.z < 1 && x > 40 && x < innerWidth * .5 + 80) goal = Math.max(innerWidth * .15, Math.min(innerWidth * .5, x - 90));   /* 白い花が人の側にあれば、境をその左へ寄せて花を蜂の側に入れる */ var ok = v.z < 1 && x > sx + 30 && x < innerWidth - 20 && y > 120 && y < innerHeight - 140; why.style.left = x + 'px'; why.style.top = (y - 18) + 'px'; why.style.opacity = ok && t - t0 > 900 ? 1 : 0; } }
        else { sx = innerWidth; place(); why.style.opacity = 0; } })(performance.now());
      place();
      return function () { on = false; cancelAnimationFrame(raf); if (R.render === mine) R.render = R0; lay.remove(); grip.remove(); why.remove(); };
    }
    return {
      apply: function (c) { var U = window.__um, E = { dog: ['inu', '犬の目の色の模式（二色型）。赤と緑が、近い色に見えます。'], pit: ['hebi', 'マムシのピットの模式。温かいものが、明るく浮かびます。'], batsee: ['koumori', 'コウモリの声とこだまの模式。形と近さが、音で分かります。'] }[window.__qAs];
        if (E) { eye = E[0]; if (U && U.setLens) U.setLens(eye); c && c.say && c.say(E[1]); return; }   /* HP で選んだ生き物のまま（2026-12-11） */
        if (U && U.setLens) U.setLens('hachi'); cmp = compare();
        if (QLens.lookAfter) askStop = QLens.lookAfter(14000, ['帰り道、白い花を一つ見つけて。真ん中と花びらの先は、同じ色に見えますか。ミツバチには、そこが違って見えるとしたら。', '外で、黄色い花を一つ見つけて。ミツバチの目では、真ん中だけ暗い的の模様が見える花が多いとされます。あなたの目では、どこが真ん中に見えますか。', '外で、虫が来ている花を一つ見つけて。同じ花に、何回続けて来ていますか。']); c && c.say && c.say('ミツバチの目の色の模式（紫外・青・緑の三色）。外で、黄色い花を一つ見つけてみて。');
        /* 残す（2026-11-29）：いまの景色をミツバチの目のまま一枚だけ手元に残し、実物の花へ目を向ける問いを置く。端末の外へは送らない */
        btn = document.createElement('button'); btn.type = 'button'; btn.textContent = '◎ この目で残す'; btn.className = 'qf-keep';
        btn.style.cssText = 'position:fixed;right:' + (innerWidth >= 768 ? 'calc(50% - 300px)' : '16px') + ';top:calc(env(safe-area-inset-top,0px) + ' + (innerWidth >= 768 ? 96 : 124) + 'px);z-index:30;min-height:44px;padding:0 16px;border:1.5px solid rgba(200,240,246,.9);border-radius:22px;background:none;color:#f4faf8;font:600 13px "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.9)';   /* 2026-12-02 右上の地図の印と重ならない高さ・板なし */
        btn.onclick = function () { var U = window.__um; if (!U || !U.renderer) return; var cv = U.renderer.domElement;
          var w = 360, h = Math.round(w * cv.height / cv.width) || 240, o = document.createElement('canvas'); o.width = w; o.height = h; var x = o.getContext('2d');
          var f = getComputedStyle(cv).filter; if (f && f !== 'none' && 'filter' in x) x.filter = f;
          /* 次の一こまで、描いたすぐあとの画を写す（最後の描画＝画面に出る画） */
          var R = U.renderer, r0 = R.render; R.render = function () { r0.apply(R, arguments); try { x.drawImage(cv, 0, 0, w, h); } catch (e) { } };
          setTimeout(function () { R.render = r0; show(o); }, 120);
        };
        function show(o) {
          if (th) th.remove(); th = document.createElement('img'); th.src = o.toDataURL('image/jpeg', .8); th.alt = 'ミツバチの目で残した景色';
          th.style.cssText = 'position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 116px);z-index:30;width:min(30vw,160px);height:min(22vw,110px);object-fit:cover;border-radius:8px;border:1px solid rgba(214,192,155,.8);box-shadow:0 4px 18px rgba(0,0,0,.5)';
          document.body.appendChild(th);
          QLens.look && QLens.look('残しました。外の花を一つ見て。花びらの根もとが、先と違う色に見える所はありますか。ミツバチには、そこが紫外の的に見える花が多いとされます。');
        }
        document.body.appendChild(btn); },
      dispose: function () { if (cmp) { cmp(); cmp = null; } if (askStop) askStop(); if (btn) btn.remove(); if (th) th.remove(); var U = window.__um; if (U && U.setLens && U.lens === eye) U.setLens('hito', true); }
    };
  } });
})();
/* touch（森の中）── 森の物（樹皮・苔・石・土・葉）を押すと、その面に寄ってテクスチャーが大きく広がる。なぞると、その面の明暗の起伏に合わせて振動と音が返る（2026-11-27 本人）。
   面の画は森の 3D の材質（map の写真・頂点の色）をそのまま使う。手ざわりの返し方は、画の明暗の差と材質の粗さから組んだ模式。 */
(function () {
  var KIND = [[/bark/, '樹皮', 1.0], [/rock/, '石', .7], [/soil/, '土', .45], [/leaf/, '葉', .3], [/hinoki|planks/, '木の板', .5], [/gravel|sand/, '砂利', .85]];
  QLens.define({ id: 'touch-forest', make: function () {
    var rc, rx, rT = 0, rOpen = 0, rTag, THREE, ray, U, cv, panel, pc, px, lab, ac, on = true, cur = null, lastV = 0, hint, prevPick, asked = false, mk = null, mkRaf = 0;
    function kindOf(hit) {
      var m = [].concat(hit.object.material)[0] || {}, F = (window.__um && window.__um.FOREST) || {}, src = ['map', 'normalMap', 'roughnessMap', 'aoMap', 'metalnessMap'].map(function (k) { var t = m[k]; return t ? [t.name, t.image && (t.image.currentSrc || t.image.src), t.source && t.source.data && t.source.data.src, t.userData && t.userData.src].join(' ') : ''; }).join(' ');
      if (hit.object === F.ground) src += ' soil';
      else if (m === F.leafMat || m.alphaTest > 0) src += ' leaf';
      else if (!/bark|rock|soil|leaf|hinoki|planks|gravel|sand/.test(src) && m.color) { var h = m.color.getHex(); if (h === 0xd8d2c8 || h === 0xb4aea4) src += ' bark'; else if (h === 0xe2ddd2) src += ' rock'; }
      for (var i = 0; i < KIND.length; i++) if (KIND[i][0].test(src)) {
        var k = { name: KIND[i][1], rough: KIND[i][2], img: m.map.image, color: m.color };
        if (/soil/.test(src) && hit.face && hit.object.geometry.attributes.color) {   // 地面は頂点の色で、苔と土を分ける（forest.js の塗り分けと同じ）
          var c = hit.object.geometry.attributes.color, a = hit.face.a, r = c.getX(a), gg = c.getY(a), b = c.getZ(a);
          if (gg > r * 1.12 && gg > b * 1.4) { k.name = '苔'; k.rough = .25; k.tint = 'rgba(90,140,70,.38)'; }
          k.vc = [r, gg, b];
        }
        return k;
      }
      return m.map && m.map.image ? { name: '面', rough: .5, img: m.map.image, color: m.color } : null;
    }
    function open(hit, k, x, y) {
      cur = { k: k, u: hit.uv ? hit.uv.x : Math.random(), v: hit.uv ? hit.uv.y : Math.random(), rep: (hit.object.material.map && hit.object.material.map.repeat) || { x: 1, y: 1 } };
      lab.textContent = k.name + '　なぞって、いちばんざらつく所を探して';
      panel.style.transition = 'none'; panel.style.transformOrigin = x + 'px ' + y + 'px'; panel.style.transform = 'scale(.08)'; panel.style.opacity = 0; panel.hidden = false;
      requestAnimationFrame(function () { panel.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), opacity .5s'; panel.style.transform = 'scale(1)'; panel.style.opacity = 1; });
      paint(0, 0); rOpen = performance.now(); relief(true); (function an() { if (panel.hidden) return; var k = Math.min(1, (performance.now() - rOpen) / 600); rc.style.clipPath = 'inset(0 0 0 ' + (100 - 50 * (1 - Math.pow(1 - k, 3))) + '%)'; if (k < 1) requestAnimationFrame(an); })();
    }
    /* 2026-12-09 本人「ずれを並べて比べる」：右半分に、同じ面を指先がひろう凹凸（画の明暗の差から起こした模式）で並べる */
    function relief(now) {
      var t = performance.now(); if (!now && t - rT < 40) return; rT = t; var W = pc.width >> 1, H = pc.height >> 1; if (rc.width !== W || rc.height !== H) { rc.width = W; rc.height = H; }
      rx.drawImage(pc, 0, 0, W, H); var d = rx.getImageData(0, 0, W, H), p = d.data, L = new Float32Array(W * H), r = (cur && cur.k.rough) || .5;
      for (var i = 0, j = 0; i < p.length; i += 4, j++) L[j] = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11;
      for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) { var j2 = y * W + x, e = (L[j2 + W + 1] - L[j2 - W - 1]) * (1.5 + 3 * r), v = Math.max(0, Math.min(255, 128 + e)), o = j2 * 4; p[o] = v * 1.02; p[o + 1] = v * .96; p[o + 2] = v * .86; }
      rx.putImageData(d, 0, 0);
    }
    function paint(dx, dy) {
      var W = pc.width, H = pc.height, img = cur.k.img, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      var zoom = 2.2, sw = iw / zoom, sh = sw * H / W;
      cur.u = (cur.u - dx / W / zoom + 10) % 1; cur.v = (cur.v + dy / H / zoom * (W / H) + 10) % 1;
      var sx = ((cur.u * cur.rep.x) % 1) * iw - sw / 2, sy = (1 - (cur.v * cur.rep.y) % 1) * ih - sh / 2;
      px.imageSmoothingQuality = 'high';
      // 繰り返しの模様として一枚で塗る（タイルの継ぎ目に段差を出さない）
      var k = W / sw; if (!cur.pat) cur.pat = px.createPattern(img, 'repeat');
      px.setTransform(k, 0, 0, k, -sx * k, -sy * k); px.fillStyle = cur.pat; px.fillRect(sx, sy, sw + 2, sh + 2); px.setTransform(1, 0, 0, 1, 0, 0);
      if (cur.k.vc) { px.globalCompositeOperation = 'multiply'; px.fillStyle = 'rgb(' + cur.k.vc.map(function (v) { return Math.min(255, Math.round(v * 255)); }).join(',') + ')'; px.fillRect(0, 0, W, H); px.globalCompositeOperation = 'source-over'; }
      if (cur.k.tint) { px.fillStyle = cur.k.tint; px.fillRect(0, 0, W, H); }
    }
    function feel(x, y) {   // 指の下の明暗の差＝起伏の手がかり
      var d = px.getImageData(Math.max(0, Math.min(pc.width - 3, x)), Math.max(0, Math.min(pc.height - 3, y)), 3, 3).data, L = [];
      for (var i = 0; i < d.length; i += 4) L.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11);
      var e = Math.abs(L[0] - L[8]) + Math.abs(L[2] - L[6]) + Math.abs(L[1] - L[7]); return Math.min(1, e / 120);
    }
    function grain(e, speed) {
      var t = performance.now(); if (t - lastV < 45) return; lastV = t;
      var r = cur.k.rough, amp = Math.min(1, (.25 + e) * r * (.4 + speed));
      try { navigator.vibrate && navigator.vibrate(Math.round(6 + 26 * amp)); } catch (x) { }
      if (!ac) return; var n = ac.sampleRate * .05, b = ac.createBuffer(1, n, ac.sampleRate), dd = b.getChannelData(0);
      for (var i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      var s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
      f.type = 'bandpass'; f.frequency.value = 300 + 3200 * r * (.4 + e); f.Q.value = .9; gn.gain.value = .05 + .3 * amp;
      s.buffer = b; s.connect(f); f.connect(gn); gn.connect(ac.destination); s.start();
    }
    function down(e) {
      if (!panel.hidden || !on) return;
      var r = cv.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(m, U.camera); ray.far = 14;
      var hit = ray.intersectObject(U.forest, true).filter(function (h) { return h.object.visible && h.object.isMesh; })[0]; if (!hit) return;
      var k = kindOf(hit); if (!k || !k.img) return;
      e.stopImmediatePropagation(); e.preventDefault();
      var A = window.AudioContext || window.webkitAudioContext; if (A && !ac) { ac = new A(); } ac && ac.resume && ac.resume();
      open(hit, k, e.clientX, e.clientY); if (hint) { hint.remove(); hint = null; }
    }
    return {
      apply: function (c) {
        U = window.__um; if (!U || !U.renderer) return; cv = U.renderer.domElement;
        panel = document.createElement('div'); panel.hidden = true;
        panel.style.cssText = 'position:fixed;inset:0;z-index:40;background:#0b0f0d;touch-action:none;cursor:crosshair';
        pc = document.createElement('canvas'); pc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
        lab = document.createElement('p'); lab.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 92px);margin:0;padding:6px 14px;border-radius:16px;background:rgba(6,16,18,.62);color:#eef5f2;font:500 14px/1.5 "Shippori Mincho",serif;white-space:nowrap;pointer-events:none';
        var back = document.createElement('button'); back.type = 'button'; back.textContent = '森へ戻る';
        back.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 96px);min-height:44px;padding:0 20px;border:1px solid rgba(170,226,236,.5);border-radius:22px;background:rgba(6,20,22,.62);color:#e9f6f5;font:500 14px "Shippori Mincho",serif';
        back.onclick = function (e) { e.stopPropagation(); if (!asked && cur && QLens.look) { asked = true; var nm = cur.k.name || '面'; setTimeout(function () { QLens.look('画面を置いて、近くの本物の' + nm + 'に指先で触れてみて。いまの振動と、どこが違いますか。冷たさ、湿り、重さ。'); }, 600); } panel.style.transform = 'scale(.08)'; panel.style.opacity = 0; setTimeout(function () { panel.hidden = true; }, 500); };
        rc = document.createElement('canvas'); rc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;clip-path:inset(0 0 0 100%);border-left:2px solid rgba(244,236,214,.85)'; rx = rc.getContext('2d', { willReadFrequently: true });
        rTag = document.createElement('p'); rTag.innerHTML = '<span>‹ 目で見た面</span><span>指先がひろう凹凸（模式）›</span>'; rTag.style.cssText = 'position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 140px);transform:translateX(-50%);margin:0;display:flex;gap:22px;white-space:nowrap;pointer-events:none;color:#f6f0e2;font:700 13px "Shippori Mincho",serif;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 12px rgba(0,8,12,.9)';
        panel.appendChild(pc); panel.appendChild(rc); panel.appendChild(rTag); panel.appendChild(lab); panel.appendChild(back); document.body.appendChild(panel);
        function size() { var d = Math.min(devicePixelRatio || 1, 2); pc.width = Math.round(innerWidth * d); pc.height = Math.round(innerHeight * d); if (cur && !panel.hidden) paint(0, 0); }
        size(); addEventListener('resize', size); px = pc.getContext('2d', { willReadFrequently: true });
        var last = null;
        panel.addEventListener('pointerdown', function (e) { if (e.target === back) return; last = { x: e.clientX, y: e.clientY, t: performance.now() }; panel.setPointerCapture && panel.setPointerCapture(e.pointerId); });
        panel.addEventListener('pointermove', function (e) {
          if (!last || !cur) return; var d = Math.min(devicePixelRatio || 1, 2), dx = (e.clientX - last.x) * d, dy = (e.clientY - last.y) * d, t = performance.now();
          var sp = Math.min(1.5, Math.hypot(dx, dy) / Math.max(8, t - last.t)); paint(dx * .5, dy * .5); relief(); grain(feel(Math.round(e.clientX * d), Math.round(e.clientY * d)), sp);
          last = { x: e.clientX, y: e.clientY, t: t };
        });
        panel.addEventListener('pointerup', function () { last = null; });
        import('three').then(function (T) { THREE = T; ray = new T.Raycaster(); cv.addEventListener('pointerdown', down, true); });
        hint = document.createElement('p'); hint.textContent = { bark: '「樹皮」の輪を押すと、幹の面に寄ります', moss: '「土・苔」の輪を押すと、足もとの面に寄ります' }[window.__qAs] || '輪の所を押すと、その面に寄ります';
        hint.style.cssText = 'position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 132px);z-index:22;margin:0;padding:0 16px;max-width:calc(100vw - 32px);box-sizing:border-box;text-align:center;background:none;color:#f4faf8;font:600 14px/1.6 "Shippori Mincho",serif;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,8,12,.95);pointer-events:none';
        document.body.appendChild(hint);
        /* 2026-12-02 押せる面の印：近くの幹（森の一覧を読むだけ）に小さな輪と「樹皮」、足もとに「土・苔」 */
        mk = document.createElement('canvas'); mk.setAttribute('aria-hidden', 'true'); mk.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:8'; document.body.appendChild(mk);
        (function tick() { if (!on) return; mkRaf = requestAnimationFrame(tick); var U2 = window.__um, cam = U2 && U2.camera, T = window.__forestTrunks; if (!cam || !T || !THREE || (panel && !panel.hidden && cur)) { var g0 = mk.getContext('2d'); g0.clearRect(0, 0, mk.width, mk.height); return; }
          var W = innerWidth, H = innerHeight; if (mk.width !== W) { mk.width = W; mk.height = H; } var g = mk.getContext('2d'); g.clearRect(0, 0, W, H);
          var p = cam.position, L = []; for (var i = 0; i < T.length; i++) { var t = T[i], d = Math.hypot(t[0] - p.x, t[1] - p.z); if (d > 1.5 && d < 22) L.push([d, t]); } L.sort(function (a, b) { return a[0] - b[0]; });
          var v = new THREE.Vector3(), n = 0, tt = performance.now() / 1000; g.font = '700 14px "Shippori Mincho",serif'; g.textAlign = 'center'; var placed = [];
          function ring(x, y, r, lab) { g.lineWidth = 3; g.strokeStyle = 'rgba(232,212,170,' + (.6 + .3 * Math.sin(tt * 2)) + ')'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(0,8,12,.85)'; g.strokeText(lab, x, y - r - 6); g.fillStyle = '#f2e6cc'; g.fillText(lab, x, y - r - 6); }
          var ax = -1e9; try { var AP = U2.A && U2.A.pos; if (AP) { var V2 = AP.clone().setY(1.2).project(cam); if (V2.z < 1) ax = (V2.x + 1) / 2 * W; } } catch (e) { }
          for (var k = 0; k < L.length && n < 2; k++) { v.set(L[k][1][0], 1.3, L[k][1][1]).project(cam); if (v.z > 1 || Math.abs(v.x) > .9 || v.y < -.6 || v.y > .85) continue; if (Math.abs((v.x + 1) / 2 * W - ax) < 60) continue; var sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H; if (placed.some(function (q) { return Math.abs(q[0] - sx) < 80 && Math.abs(q[1] - sy) < 50; })) continue; placed.push([sx, sy]);   /* 碧に重ねない */ ring((v.x + 1) / 2 * W, (1 - v.y) / 2 * H, 12, '樹皮'); n++; }
          ring(W * .3, H * (W < 768 ? .58 : .66), 14, '土・苔');
        })();
        c && c.say && c.say('手ざわりは写真の凹凸からの模式。外では、同じ木の幹を指でなぞってみて。');
      },
      dispose: function () { on = false; cancelAnimationFrame(mkRaf); if (mk) mk.remove(); if (cv) cv.removeEventListener('pointerdown', down, true); if (panel) panel.remove(); if (hint) hint.remove(); if (ac) { try { ac.close(); } catch (e) { } } }
    };
  } });
})();
