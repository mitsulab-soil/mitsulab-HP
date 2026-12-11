/* lens-m.js ── M（意味づけ）のレンズ 6 つ：森の 3D を、意味づけの道具の切り分け方で見直す（2026-11-27）
   carve・kigo・koyomi・role は、道具の単体版の app.js と mcam.js をそのまま読み、その枠（modes）を森の画に当てる（単体版は変えない）。
   civil・oldmap は、単体版が実在の場所の記録（標高・昔の地図）を使うので、森では森の模型の中で確かめられることだけを読む形にした。
   森は特定の実在の場所ではない。実在の地名・昔の地図・標高は重ねない。森の「北」は、この森の模型の上での向き（−Z）。
   口：ctx に renderer・scene・camera が無くても、window.__um（sight）から取る。選んだときだけ読む。 */
(function () {
  'use strict';
  function abs(p) { return new URL(QLens.base() + p, document.baseURI).href; }
  var scripts = {};
  function script(p) {
    return scripts[p] || (scripts[p] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = abs(p); s.onload = ok; s.onerror = ng; document.head.appendChild(s); }));
  }
  /* 単体版の app.js を読み、MCam.start に渡す設定を受けとる（単体版の画面は作らない） */
  var caps = {};
  function capture(tool) {
    if (caps[tool]) return caps[tool];
    return caps[tool] = script('m/mcam.js?v=5').then(function () {
      return new Promise(function (ok, ng) {
        var M = window.MCam, start0 = M.start, got = null, f0 = window.fetch, dummy = null;
        M.start = function (c) { got = c; };
        M.mode = function () { return window.__qlensM && window.__qlensM.mode(); };
        M.say = function () { if (window.__qlensM && window.__qlensM.say) window.__qlensM.say(); };
        window.fetch = function (u, o) { if (typeof u === 'string' && /kit\/k72\.json$/.test(u)) u = abs('m/k72.json'); return f0.call(window, u, o); };
        if (!document.getElementById('sub')) { dummy = document.createElement('div'); dummy.id = 'sub'; dummy.hidden = true; document.body.appendChild(dummy); }
        var s = document.createElement('script'); s.src = abs('m/' + tool + '.js?v=13');
        s.onload = function () { M.start = start0; window.fetch = f0; got ? ok(got) : ng(new Error('no config ' + tool)); };
        s.onerror = function (e) { M.start = start0; window.fetch = f0; ng(e); };
        document.head.appendChild(s);
      });
    });
  }

  /* ── 森の上で枠を回す仕組み（mcam.js の frame と同じ順：縮めた画 → fx → 拡げる → over） ── */
  var CSS = '.qlm-cv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;opacity:0;transition:opacity .35s}' +
    '.qlm{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:24;width:min(560px,calc(100vw - 32px));box-sizing:border-box;font:500 14px/1.6 "Shippori Mincho","Hiragino Mincho ProN",serif;color:#eef5f2}' +
    '.qlm-row button:not([aria-pressed=true]){display:none!important}.qlm-row button[aria-pressed=true]::after{content:" \\203A";opacity:.7}.qlm-sub{background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 14px rgba(0,10,14,.9)!important;font-weight:600}.qlm-row{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:0 0 8px;justify-content:center;flex-wrap:wrap}.qlm-row::-webkit-scrollbar{display:none}' +
    '.qlm-row button{flex:0 0 auto;min-height:44px;padding:0 14px;border:1px solid rgba(170,226,236,.4);border-radius:22px;background:none;color:#f2faf8;font:inherit;font-size:13px;font-weight:700;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95)}' +
    '.qlm-row button[aria-pressed=true]{background:none;border-color:rgba(190,236,246,.9)}' +
    '.qlm-sub{display:block;width:100%;text-align:left;margin:0;padding:10px 14px;border:0;border-radius:0;background:none;color:inherit;font:inherit;cursor:pointer}' +
    '.qlm-sub small{display:block;margin-top:4px;font-size:11px;opacity:.75}.qlm-sub a{color:inherit}' +
    '@media (max-width:767px){.qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 132px);font-size:12.5px}.qlm-row{display:flex!important;justify-content:center;padding-bottom:6px}.qlm-row button[aria-pressed=true]::after{content:" \\203A";opacity:.7}.qlm-row button{max-width:70vw}.qlm-row button{min-height:44px!important;padding:0 6px!important;font-size:11.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qlm-sub:not(.open){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;padding:8px 12px}.qlm-sub:not(.open) small{display:none}.qlm-row button{padding:0 12px;min-height:44px;font-size:12px}}';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function runner(C) {
    var U = window.__um, R = U && U.renderer, cam = U && U.camera, cv, cx, small, sx, box, row, sub, mode = C.modes[0], noteI = -1, last = 0, on = true, r0 = null, S = { heading: 0, beta: 0, gamma: 0, pos: null, now: new Date(), cam: false, forest: true };
    var dpr = Math.min(devicePixelRatio || 1, 2);
    function notes() { var L = mode.notes; return typeof L === 'function' ? L(S) : (L || []); }
    function say() {
      var L = notes(), a = typeof mode.ask === 'function' ? mode.ask(S) : mode.ask;
      if (noteI < 0 || noteI >= L.length) { noteI = -1; sub.innerHTML = esc(a || '') + (L.length ? '<small>' + esc(C.tapHint || C.more || 'ひらく') + ' ›</small>' : ''); return; }
      var n = L[noteI], s = n.src && C.sources && C.sources[n.src];
      sub.innerHTML = esc(n.text) + (s ? '<small><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a></small>' : '') + '<small>' + (noteI + 1) + ' / ' + L.length + '　次へ ›</small>';
    }
    /* 2026-12-09 本人「ずれを並べて比べる」：左はいつもの目（下の 3D のまま）、右にこの目の切り分けを並べる。境は指で動かせる */
    var spX = 1e5, spGoal = .5, spT0 = 0, spDrag = false, grip = null;
    function spDraw(W, H) { if (!mode || !mode.fx) { spX = 1e5; if (grip) { grip.style.opacity = 0; grip.style.pointerEvents = 'none'; } return; } var k = Math.min(1, (performance.now() - spT0) / 700); if (!spDrag) spX = W + (W * spGoal - W) * (1 - Math.pow(1 - k, 3)); if (grip) { grip.style.left = spX + 'px'; grip.style.opacity = spX < W - 4 ? 1 : 0; grip.style.pointerEvents = spX < W - 4 ? 'auto' : 'none'; }
      if (spX >= W - 2) return; cx.save(); cx.fillStyle = 'rgba(244,236,214,.85)'; cx.shadowColor = 'rgba(0,0,0,.8)'; cx.shadowBlur = 6; cx.fillRect(spX - 1, 0, 2, H); cx.font = '700 14px "Shippori Mincho",serif'; cx.textBaseline = 'bottom'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(0,8,12,.85)'; var y = H * .56 - 30, a = '‹ いつもの目', b = (mode && mode.label ? mode.label + 'の目' : 'この目') + ' ›'; cx.textAlign = 'right'; cx.strokeText(a, spX - 10, y); cx.fillStyle = '#f6f0e2'; cx.fillText(a, spX - 10, y); cx.textAlign = 'left'; cx.strokeText(b, spX + 10, y); cx.fillText(b, spX + 10, y); cx.restore(); }
    function setMode(m, user) {
      spT0 = performance.now(); if (!spDrag && grip && grip.dataset.moved !== '1') spGoal = .5;
      mode = m; noteI = -1; if (sub) sub.classList.remove('open'); m.enter && m.enter(S);
      row.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === m.id)); });
      say(); if (user) try { navigator.vibrate && navigator.vibrate(10); } catch (e) { }
    }
    function sense() {
      var e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10], fy = -e[9];
      S.heading = (Math.atan2(fx, -fz) * 180 / Math.PI + 360) % 360;       // 森の模型の −Z を北とした向き
      S.beta = 90 + Math.asin(Math.max(-1, Math.min(1, fy))) * 180 / Math.PI; // スマホを立てて前を見る傾き（90°＝水平）に合わせる
      S.gamma = 0; S.now = new Date(); S.cam3 = cam; S.um = U;
    }
    function after() {
      if (!on) return; var t = performance.now(); if (t - last < (C.every || 55)) return; last = t;
      var W = innerWidth, H = innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); sense();
      if (mode.fx) {
        /* 2026-12-02 細かさは処理の重さで自動に決める（1 回 18ms を超えたら下げ、余裕があれば上げる。30fps を保つ） */
        var sw = Math.round(Math.min(960, W * Math.min(dpr, 2) * .75) * (window.__qmQ || 1)), sh = Math.round(sw * H / W), tq = performance.now();   // 粗いブロックに見えないよう、画面の半分の細かさで描き直す
        if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; }
        sx.drawImage(R.domElement, 0, 0, sw, sh);                             // 描いたすぐあとの森の画（同じ処理の中なので読める）
        S.w = sw; S.h = sh; S.W = W; S.H = H; S.t = t;
        var d = sx.getImageData(0, 0, sw, sh); mode.fx(d.data, sw, sh, S);
        sx.putImageData(d, 0, 0);
        var dt = performance.now() - tq, q0 = window.__qmQ || 1; window.__qmQ = dt > 18 ? Math.max(.4, q0 * .85) : dt < 8 ? Math.min(1, q0 * 1.05) : q0; if (dt > 25) last = t + dt * 3;   /* 重い枠は描き直しの間をあけ、景色の 3D は止めない */
        cx.clearRect(0, 0, W, H); cx.save(); cx.beginPath(); cx.rect(Math.min(spX, W), 0, W, H); cx.clip(); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.globalAlpha = .82; cx.drawImage(small, 0, 0, W, H); cx.globalAlpha = 1; cx.restore();   /* 下の 3D の輪郭を透かして粗く見せない */
      } else cx.clearRect(0, 0, W, H);
      S.W = W; S.H = H; S.t = t;
      if (mode.over) { cx.save(); if (mode.fx) { cx.beginPath(); cx.rect(Math.min(spX, W), 0, W, H); cx.clip(); } try { mode.over(cx, W, H, S, t); } catch (e) { } cx.restore(); }
      if (mode.top) { cx.save(); try { mode.top(cx, W, H, S, t); } catch (e) { } cx.restore(); }
      spDraw(W, H);
    }
    return {
      apply: function () {
        if (!R || !cam) return;
        var st = document.createElement('style'); st.textContent = CSS; st.id = 'qlmCss'; if (!document.getElementById('qlmCss')) document.head.appendChild(st);
        cv = document.createElement('canvas'); cv.className = 'qlm-cv'; cx = cv.getContext('2d'); document.body.appendChild(cv);
        small = document.createElement('canvas'); sx = small.getContext('2d', { willReadFrequently: true });
        box = document.createElement('div'); box.className = 'qlm'; box.setAttribute('aria-label', C.name);
        row = document.createElement('div'); row.className = 'qlm-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', '切り分け方');
        C.modes.forEach(function (m) { var b = document.createElement('button'); b.type = 'button'; b.dataset.id = m.id; b.textContent = m.label; b.onclick = function () { if (b.getAttribute('aria-pressed') === 'true' && C.modes.length > 1) { setMode(C.modes[(C.modes.indexOf(m) + 1) % C.modes.length], true); return; } setMode(m, true); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }; row.appendChild(b); });
        sub = document.createElement('button'); sub.type = 'button'; sub.className = 'qlm-sub';
        sub.addEventListener('click', function (e) { if (e.target.closest('a')) return; if (innerWidth < 768 && !sub.classList.contains('open')) { sub.classList.add('open'); return; }   /* スマホは 1 行に畳み、押すと開く */ var L = notes(); if (C.onTap) { C.onTap(mode); noteI = -1; say(); return; } if (!L.length) return; noteI = noteI + 1 >= L.length ? -1 : noteI + 1; say(); });
        box.appendChild(row); box.appendChild(sub); document.body.appendChild(box);
        window.__qlensM = { say: say, C: C, mode: function () { return mode; }, S: S };
        grip = document.createElement('button'); grip.type = 'button'; grip.textContent = '⇆'; grip.setAttribute('aria-label', 'いつもの目とこの目の境を動かす');
        grip.style.cssText = 'position:fixed;z-index:31;width:44px;height:44px;margin-left:-22px;top:56%;border:1.5px solid rgba(244,236,214,.9);border-radius:22px;background:none;color:#f6f0e2;font:700 16px sans-serif;text-shadow:0 0 3px #000;touch-action:none;cursor:ew-resize;opacity:0';
        grip.addEventListener('pointerdown', function (e) { spDrag = true; grip.dataset.moved = '1'; grip.setPointerCapture && grip.setPointerCapture(e.pointerId); e.stopPropagation(); });
        grip.addEventListener('pointermove', function (e) { if (spDrag) { spX = Math.max(24, Math.min(innerWidth - 24, e.clientX)); spGoal = spX / innerWidth; last = 0; } });
        grip.addEventListener('pointerup', function () { spDrag = false; spT0 = 0; });
        grip.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { grip.dataset.moved = '1'; spGoal = Math.max(.05, Math.min(.95, spGoal + (e.key === 'ArrowLeft' ? -.05 : .05))); spT0 = 0; last = 0; e.preventDefault(); } });
        document.body.appendChild(grip);
        r0 = R.render; var self = R;
        R.render = function (s, c) { r0.apply(self, arguments); if (c === cam) { try { after(); } catch (e) { console.warn('lens-m', e); } } };
        setMode(C.first ? C.modes.filter(function (m) { return m.id === C.first; })[0] || C.modes[0] : C.modes[0]);
        requestAnimationFrame(function () { cv.style.opacity = 1; });
      },
      dispose: function () {
        on = false; if (r0 && R) R.render = r0;
        if (grip) grip.remove(); if (cv) cv.remove(); if (box) box.remove(); if (window.__qlensM && window.__qlensM.C === C) window.__qlensM = null;
      }
    };
  }

  /* ── 森の模型の中で確かめられること（civil・oldmap で使う） ── */
  var POND = { x: -8, z: -7, r: 4.8 }, RIVER = [[-8, -7], [-5, -13], [1, -15], [9, -12], [18, -7], [30, -2], [44, 4]];   // forest.js と同じ値
  function V(x, y, z) { var c = window.__um.camera.position.constructor; return new c(x, y, z); }
  function proj(c, W, H, x, y, z) { var v = V(x, y, z).project(window.__um.camera); return v.z < 1 && v.z > -1 ? [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] : null; }
  function line3(c, W, H, pts, y) { var p = null; c.beginPath(); for (var i = 0; i < pts.length; i++) { var q = proj(c, W, H, pts[i][0], y, pts[i][1]); if (q && p) c.lineTo(q[0], q[1]); else if (q) c.moveTo(q[0], q[1]); p = q; } c.stroke(); }
  function segD(px, pz, a, b) { var dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz); }
  function riverD(x, z) { var d = 1e9; for (var i = 0; i < RIVER.length - 1; i++) d = Math.min(d, segD(x, z, RIVER[i], RIVER[i + 1])); return d; }
  function pondPts() { var L = []; for (var i = 0; i <= 48; i++) { var a = i / 48 * Math.PI * 2; L.push([POND.x + Math.cos(a) * POND.r, POND.z + Math.sin(a) * POND.r]); } return L; }
  function font(c, px) { c.font = px + 'px "Shippori Mincho","Hiragino Mincho ProN",serif'; }
  function label(c, s, x, y, px) { font(c, px || 13); c.textAlign = 'center'; c.shadowColor = '#000'; c.shadowBlur = 8; c.fillStyle = '#eef5f2'; c.fillText(s, x, y); c.shadowBlur = 0; }
  function me() { return window.__um.camera.position; }
  function dim(px, k) { for (var i = 0; i < px.length; i += 4) { px[i] *= k; px[i + 1] *= k; px[i + 2] *= k; } }

  /* 線で読む：輪郭の線を淡めに重ね、碧の体には線をかけない（元の画のまま） */
  function aoiBox(w, h) {
    var A = window.__aoi && window.__aoi.aoi; if (!A || !A.visible) return null;
    var p = A.getWorldPosition(V(0, 0, 0)), cam = window.__um.camera, a = V(p.x, p.y + .05, p.z).project(cam), b = V(p.x, p.y + 1.75, p.z).project(cam);
    if (a.z > 1 || b.z > 1) return null; var y0 = (1 - b.y) / 2 * h, y1 = (1 - a.y) / 2 * h, cx = (a.x + 1) / 2 * w, rw = Math.max(6, (y1 - y0) * .32);
    return { cx: cx, cy: (y0 + y1) / 2, rx: rw, ry: Math.max(8, (y1 - y0) * .58) };
  }
  function lineFx(px, w, h) {
    /* 2026-12-02 景色の色はそのまま。ぼかした明るさの大きな段差（幹の縁・岸の縁）だけに細い線を引き、細かな粒は出さない */
    var n = w * h, Y = new Float32Array(n), Z = new Float32Array(n), B = aoiBox(w, h), i, x, y;
    for (i = 0; i < n; i++) Y[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { var s0 = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) s0 += Y[(y + dy) * w + x + dx]; Z[y * w + x] = s0 / 9; }   /* 2026-12-02 ぼかし幅を半分に（後光＝飾りの光を出さない） */
    var G = new Float32Array(n), GX = new Float32Array(n), GY = new Float32Array(n);
    for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) { var kk = y * w + x; GX[kk] = Z[kk + 1] - Z[kk - 1]; GY[kk] = Z[kk + w] - Z[kk - w]; G[kk] = Math.sqrt(GX[kk] * GX[kk] + GY[kk] * GY[kk]); }
    for (y = 5; y < h - 5; y++) for (x = 5; x < w - 5; x++) {
      var k = y * w + x, g = G[k], st = Math.abs(GX[k]) > Math.abs(GY[k]) ? 1 : w; if (g < G[k - st] || g < G[k + st]) continue;   /* 2026-12-09 線の芯（勾配のいちばん強い所）だけを引き、にじんだ太い帯にしない */
      var e = Math.min(1, Math.max(0, (g - 12) / 14));
      if (e && y < h * .5) e *= Math.max(0, (y / h - .3) / .2);   /* 2026-12-09 梢と空の境は線にしない（粗い画で鋸状の板に見えるため）。幹・岸・踏み跡の線だけ */
      if (!e) continue;
      if (B) { var ex = (x - B.cx) / (B.rx * .7), ey = (y - B.cy) / (B.ry * .95), d = ex * ex + ey * ey; if (d < 1.2) e *= Math.max(0, (d - .8) / .4); }
      var q = k * 4, a = e * .85; px[q] += (170 - px[q]) * a; px[q + 1] += (230 - px[q + 1]) * a; px[q + 2] += (245 - px[q + 2]) * a;
    }
  }
  var CIVIL = {
    name: '工学の目（森）', more: 'この読み方',
    sources: { kozo: { title: '道路構造令 第24条（横断勾配）e-Gov 法令検索', url: 'https://laws.e-gov.go.jp/law/345CO0000000320' } },
    modes: [
      { id: 'line', label: '線で読む', fx: lineFx,
        ask: '幹の線、岸の線、踏み跡の縁。線は、どちらへ続いていますか。',
        notes: [{ text: '工学の目は、まず線を読みます。森の中でも、岸の線と踏み跡の縁が、水と人の通り道を分けています。' }, { text: '画面を閉じたら、いつもの道で、縁石や溝の線を一本たどってみてください。' }] },
      { id: 'level', label: '水平をはかる', fx: function (px) { MCam.tone(px, [.5, .55, .6], [6, 10, 14]); },
        over: function (c, W, H, S) {
          var e = S.cam3.matrixWorld.elements, f = [-e[8], -e[9], -e[10]], p = me(), hz = proj(c, W, H, p.x + f[0] * 30, p.y, p.z + f[2] * 30);
          var pitch = Math.asin(Math.max(-1, Math.min(1, f[1]))) * 180 / Math.PI;
          if (hz) { c.strokeStyle = 'rgba(243,214,150,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, hz[1]); c.lineTo(W, hz[1]); c.stroke(); label(c, '目の高さの水平', W / 2, hz[1] - 10, 13); }
          label(c, '目線の傾き ' + (pitch >= 0 ? '上へ ' : '下へ ') + Math.abs(pitch).toFixed(0) + '°', W / 2, H * .2, 20);
        },
        ask: '目の高さの水平の線より、上にある物と、下にある物を一つずつ。',
        notes: [{ text: '黄色の線は、いまの目の高さの水平です。見上げると下へ、見下ろすと上へ動きます。' }, { text: '舗装した車道には、雨水を端へ流すため、1.5〜2% の横の傾きを付けることが標準とされています。1 m で 1.5〜2 cm です。', src: 'kozo' }, { text: 'この森の地面は、平らに作った模型です。いつもの道では、水平の線と地面の線のずれが、傾きです。' }] },
      { id: 'water', label: '水の集まる所', fx: function (px) { dim(px, .55); },
        over: function (c, W, H) {
          var p = me(), dR = riverD(p.x, p.z), dP = Math.max(0, Math.hypot(p.x - POND.x, p.z - POND.z) - POND.r);
          c.lineWidth = 2; c.strokeStyle = 'rgba(143,200,230,.95)'; line3(c, W, H, pondPts(), .05);
          c.setLineDash([8, 6]); line3(c, W, H, RIVER, .05); c.setLineDash([]);
          var q = proj(c, W, H, POND.x, .3, POND.z); if (q) label(c, '池', q[0], q[1], 15);
          label(c, '川まで およそ ' + Math.max(0, dR - 1).toFixed(0) + ' m ・ 池まで およそ ' + dP.toFixed(0) + ' m', W / 2, H * .2, W < 768 ? 15 : 18);
        },
        ask: '雨が降ったら、この森の水は、どこに集まりそうですか。',
        notes: [{ text: '青い線は、この森の模型の池の岸と、川の筋です。数字は、いまいる所からの、およその距離です。' }, { text: '画面を閉じたら、いつもの道で、雨の水が向かう溝や低い所を一つ探してみてください。' }] }
    ]
  };

  /* 2026-12-02 小さな地図は角の一押しでたたむ／ひらく（たたむと景色だけ） */
  var mapMin = false, mapBtn = null, mapSeen = 0;
  function mapToggle(x0, y0, sz) {
    if (!mapBtn) { mapBtn = document.createElement('button'); mapBtn.type = 'button'; mapBtn.style.cssText = 'position:fixed;z-index:30;min-width:44px;height:44px;padding:0 12px;border:1px solid rgba(236,246,244,.45);border-radius:22px;background:none;color:#eef5f2;font:600 13px/1 "Shippori Mincho",serif;text-shadow:0 1px 3px #000;cursor:pointer';
      mapBtn.onclick = function () { mapMin = !mapMin; }; document.body.appendChild(mapBtn);
      (function watch() { if (!mapBtn) return; if (performance.now() - mapSeen > 300) { mapBtn.remove(); mapBtn = null; return; } requestAnimationFrame(watch); })(); }
    mapSeen = performance.now(); mapBtn.textContent = mapMin ? '地図をひらく' : 'たたむ'; mapBtn.setAttribute('aria-label', mapMin ? '地図をひらく' : '地図をたたむ');
    mapBtn.style.left = (mapMin ? x0 : x0 + sz + 6) + 'px'; mapBtn.style.top = y0 + 'px';
  }
  function mini(c, W, H, S, grid) {
    var p = me(), sz = W < 768 ? Math.min(W * .36, 140) : Math.min(H * .32, 240), x0 = W < 768 ? 16 : 24, y0 = W < 768 ? 104 : H * .14;
    mapToggle(x0, y0, sz); if (mapMin) return;
    var _u = 0, k = sz / 70, cxm = x0 + sz / 2, cym = y0 + sz / 2;   // 70 m 四方
    function m2s(x, z) { return [cxm + (x - p.x) * k, cym + (z - p.z) * k]; }
    c.save(); c.beginPath(); c.rect(x0, y0, sz, sz); c.clip();
    c.fillStyle = 'rgba(14,22,20,.18)'; c.fillRect(x0, y0, sz, sz);
    c.strokeStyle = 'rgba(236,246,244,.12)'; c.lineWidth = 1;
    for (var g = -60; g <= 60; g += 10) { var a = m2s(Math.round(p.x / 10) * 10 + g, 0), b = m2s(0, Math.round(p.z / 10) * 10 + g); c.beginPath(); c.moveTo(a[0], y0); c.lineTo(a[0], y0 + sz); c.moveTo(x0, b[1]); c.lineTo(x0 + sz, b[1]); c.stroke(); }
    c.strokeStyle = 'rgba(143,200,230,.9)'; c.lineWidth = 3; c.beginPath(); RIVER.forEach(function (r, i) { var s = m2s(r[0], r[1]); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); }); c.stroke();
    c.fillStyle = 'rgba(143,200,230,.55)'; var pc = m2s(POND.x, POND.z); c.beginPath(); c.arc(pc[0], pc[1], POND.r * k, 0, 7); c.fill();
    var hd = S.heading * Math.PI / 180, fx = Math.sin(hd), fz = -Math.cos(hd);
    c.fillStyle = 'rgba(243,214,150,.55)'; c.strokeStyle = 'rgba(255,232,180,.95)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cxm, cym); c.arc(cxm, cym, 14 * k, Math.atan2(fz, fx) - .55, Math.atan2(fz, fx) + .55); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f3d696'; c.beginPath(); c.arc(cxm, cym, 4, 0, 7); c.fill();
    c.restore(); c.strokeStyle = 'rgba(236,246,244,.45)'; c.strokeRect(x0, y0, sz, sz);
    label(c, '北', x0 + sz - 14, y0 + 18, 13); font(c, 11); c.textAlign = 'left'; c.fillStyle = '#eef5f2'; c.fillText('この森の模式の地図', x0 + 4, y0 + sz + 14);
    c.strokeStyle = '#eef5f2'; c.beginPath(); c.moveTo(x0 + 12, y0 + sz - 12); c.lineTo(x0 + 12 + 10 * k, y0 + sz - 12); c.stroke(); font(c, 11); c.textAlign = 'left'; c.fillStyle = '#eef5f2'; c.fillText('10 m', x0 + 12, y0 + sz - 18);
  }
  /* 2026-12-09 押すと、地図の線（この森の模型の川の筋と池の岸）が足もとの地面に浮かび、0.8 秒で引かれていく */
  var gmT = 0, gmMode = null;
  function groundMap(c, W, H, S) {
    var cp = window.__um && window.__um.camera && window.__um.camera.position, NEAR = RIVER.filter(function (p) { return !cp || Math.hypot(p[0] - cp.x, p[1] - cp.z) < 10; });   /* 遠い川筋は地平で帯に見えるので、近い所だけ */
    if (NEAR.length < 2) NEAR = [];
    var m = window.__qlensM && window.__qlensM.mode && window.__qlensM.mode(); if (m !== gmMode) { gmMode = m; gmT = performance.now(); }
    var k = Math.min(1, (performance.now() - gmT) / 800), n = Math.max(2, Math.ceil(NEAR.length * k)), rv = NEAR.slice(0, n);
    if (k < 1 && NEAR.length >= 2) { var a = NEAR[n - 2], b = NEAR[n - 1], f = NEAR.length * k - (n - 1); rv[n - 1] = [a[0] + (b[0] - a[0]) * Math.max(0, f), a[1] + (b[1] - a[1]) * Math.max(0, f)]; }
    c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,20,30,.55)'; c.lineWidth = 9; if (rv.length >= 2) line3(c, W, H, rv, .04); c.strokeStyle = 'rgba(150,212,240,.95)'; c.lineWidth = 4; if (rv.length >= 2) line3(c, W, H, rv, .04);
    var pp = pondPts(), pn = Math.ceil(pp.length * k); c.lineWidth = 3; c.strokeStyle = 'rgba(150,212,240,.9)'; line3(c, W, H, pp.slice(0, Math.max(2, pn)), .04);
    var q = proj(c, W, H, POND.x, .4, POND.z); if (q && k >= 1) label(c, '地図の池', q[0], q[1], 15);
    c.restore();
  }
  var OLDMAP = {
    name: '昔の地図（この森では模式の地図）', more: 'この読み方',
    sources: {},
    modes: [
      { id: 'map', label: '上から見る', fx: function (px) { for (var i = 0; i < px.length; i += 4) { var l = px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11; px[i] = l * .82 + 34; px[i + 1] = l * .74 + 26; px[i + 2] = l * .56 + 12; } },   /* 2026-12-09 押すと景色が紙の地図の色（色を抜いた生成り）に変わり、青い水の線だけが浮く */ top: groundMap, over: function (c, W, H, S) { mini(c, W, H, S); },
        ask: '地図の上の自分と、目の前の景色。池はどちらにありますか。',
        notes: [{ text: '地図は、景色を上から見た記号に置きかえる枠です。歩く人の目には一度に見えない、池と川のつながりが見えます。' }, { text: 'この森は、特定の場所ではない模型です。単体の道具では、いまいる所の昔の地図を重ねます。' }, { text: '画面を閉じたら、いつもの道で、地図にすると一本の線になる物を一つ探してみてください。' }] },
      { id: 'grid', label: '方眼で測る', fx: function (px) { dim(px, .7); },
        over: function (c, W, H) {
          var p = me(), gx = Math.round(p.x / 5) * 5, gz = Math.round(p.z / 5) * 5; c.strokeStyle = 'rgba(243,214,150,.55)'; c.lineWidth = 1;
          for (var i = -6; i <= 6; i++) { line3(c, W, H, [[gx + i * 5, gz - 30], [gx + i * 5, gz + 30]], .02); line3(c, W, H, [[gx - 30, gz + i * 5], [gx + 30, gz + i * 5]], .02); }
          label(c, '方眼は 5 m ごと', W / 2, H * .2, 18);
        },
        ask: '5 m の方眼で、いちばん近い木までは、いくつ分ですか。',
        notes: [{ text: '地図の方眼は、地面に同じ大きさの升目を引いて、遠さを数に置きかえます。遠くの升目ほど、小さく見えます。' }] }
    ]
  };

  var TOOLS = {
    'm-carve': { app: 'carve', first: 'eleven', drop: ['none'] },   /* 2026-12-02 森では十一の色の区切りから始める（塗り分けが景色ではっきり見える） */
    'm-civil': { own: CIVIL },
    'm-kigo': { app: 'kigo' },
    'm-koyomi': { app: 'koyomi', drop: ['sun'] },                 // 太陽の高さは実在の緯度と経度が要るので、森では出さない
    'm-oldmap': { own: OLDMAP },
    'm-role': { app: 'role' }
  };
  /* 顔を上げる問い（2026-11-29）：切り分け方を一つ試したあと、同じ枠で現実の景色を切り直してもらう */
  var LOOK = {
    'm-carve': ['外の景色を、いま選んだ区切りで見て。同じ緑の中に、名前を分けたくなる色はいくつありますか。', '外で、空の色を地平線の近くと真上でくらべて。どこからが別の色ですか。'],
    'm-civil': ['外の道で、雨の水が流れていく向きを、溝や縁石の線から一つ読んでみて。', '外で、マンホールのふたを一つ見つけて。ふたの字から、その下に何が流れているか読めますか。'],
    'm-kigo': ['外に出て、いまの季語に当てはまる物を一つだけ探して。見つからなければ、その代わりになる物を。', '外で、いまの季節を知らせる音を一つ聴いて。名前をつけるなら、何と呼びますか。'],
    'm-koyomi': ['外の木や空で、この五日のあいだに変わったものはありますか。七十二候は、およそ五日ごとに名が替わります。', '今日の日の入りの空の色を覚えておいて。五日後の同じ時刻、空はどう違いますか。'],
    'm-oldmap': ['外で、地図にすると一本の線になる物を探して。道、川、塀、電線。', '外で、まわりより少し低く、くねった道を探して。昔、水が流れていた所かもしれません。'],
    'm-role': ['いま借りた立場の目で、外の木を一本見て。ふだんなら見ない所は、どこでしたか。', '外の同じ道を、子どもの目の高さまでしゃがんで見て。いちばん先に目に入るのは何ですか。']
  };
  var MK = {};
  Object.keys(TOOLS).forEach(function (id) {
    QLens.define({ id: id, make: MK[id] = function () {
      var T = TOOLS[id], r = null, alive = true, cancel = null;
      return {
        apply: function (ctx) {
          var p = T.own ? script('m/mcam.js?v=5').then(function () { return T.own; }) : capture(T.app).then(function (c) {
            var o = {}; for (var k in c) o[k] = c[k];
            o.modes = c.modes.filter(function (m) { return (T.drop || []).indexOf(m.id) < 0; }); o.first = { gardener: 'ueki', entom: 'tori', child: 'kodomo' }[window.__qAs] || T.first;
            if (T.app === 'kigo') o.onTap = function (m) { document.getElementById('sub') && document.getElementById('sub').dispatchEvent(new MouseEvent('click')); };
            return o;
          });
          p.then(function (C) { if (!alive) return; r = runner(C); r.apply(ctx); window.__qlensMId = id; if (QLens.lookAfter) cancel = QLens.lookAfter(25000, LOOK[id]); }).catch(function (e) { console.warn('lens-m', id, e); });
        },
        dispose: function () { alive = false; if (cancel) cancel(); if (r) r.dispose(); }
      };
    } });
  });
  /* m-frame（2026-11-30 本人「M の 6 つの道具を一つの道具に」）：六つの切り分け方を一つの道具の中で、左上の札一つで切りかえる */
  var FR = [['m-carve', '色と方位'], ['m-oldmap', '地図'], ['m-civil', '工学の目'], ['m-kigo', '季語'], ['m-koyomi', '暦'], ['m-role', '立場の目']];
  QLens.define({ id: 'm-frame', make: function () {
    var inner = null, ctx0 = null, pill = null, list = null, curF = null;
    function css() { if (document.getElementById('qfr-css')) return; var st = document.createElement('style'); st.id = 'qfr-css';
      st.textContent = '.qfr{position:fixed;z-index:40;left:max(16px,env(safe-area-inset-left));top:calc(env(safe-area-inset-top,0px) + 132px);min-height:44px;padding:0 16px;border:1px solid rgba(170,226,236,.45);border-radius:22px;background:none;color:#f4faf8;font:700 14px "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95)}.qfr small{opacity:.7;font-size:11px;margin-right:6px}' +
        '.qfr-l{position:fixed;z-index:41;left:max(16px,env(safe-area-inset-left));top:calc(env(safe-area-inset-top,0px) + 182px);display:none;grid-template-columns:1fr 1fr;gap:6px;width:min(320px,calc(100vw - 32px));padding:10px;box-sizing:border-box;border-radius:0;background:none}.qfr-l.on{display:grid}.qfr-l button{min-height:46px;border:1px solid rgba(170,226,236,.3);border-radius:12px;background:none;color:#f4faf8;font:inherit;font-size:14px;font-weight:700;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95)}.qfr-l button[aria-checked=true]{background:none;color:#ffe2a8;border-color:rgba(255,226,168,.9)}';
      document.head.appendChild(st); }
    function set(f) { if (inner) { try { inner.dispose(); } catch (e) { } } curF = f; pill.innerHTML = '<small>切り分け方</small>' + f[1] + ' ▾';
      list.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.id === f[0])); });
      try { localStorage.setItem('qframe.t', f[0].slice(2)); } catch (e) { }
      inner = MK[f[0]](ctx0); inner.apply(ctx0); }
    return {
      apply: function (ctx) { ctx0 = ctx; css();
        pill = document.createElement('button'); pill.type = 'button'; pill.className = 'qfr'; pill.setAttribute('aria-haspopup', 'true');
        list = document.createElement('div'); list.className = 'qfr-l'; list.setAttribute('role', 'menu');
        FR.forEach(function (f) { var b = document.createElement('button'); b.type = 'button'; b.dataset.id = f[0]; b.setAttribute('role', 'menuitemradio'); b.textContent = f[1]; b.onclick = function () { list.classList.remove('on'); if (curF !== f) set(f); }; list.appendChild(b); });
        pill.onclick = function () { list.classList.toggle('on'); };
        document.body.appendChild(pill); document.body.appendChild(list);
        var sub = window.__qframeSub, saved = null; window.__qframeSub = null; try { saved = localStorage.getItem('qframe.t'); } catch (e) { }
        set(FR.filter(function (f) { return f[0] === 'm-' + sub; })[0] || FR.filter(function (f) { return f[0] === 'm-' + saved; })[0] || FR[0]); },
      dispose: function () { if (inner) { try { inner.dispose(); } catch (e) { } } inner = null; if (pill) pill.remove(); if (list) list.remove(); }
    };
  } });
})();
