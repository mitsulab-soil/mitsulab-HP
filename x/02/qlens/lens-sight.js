/* lens-sight.js ── Qualia/sight の色のレンズ（qfunc の uv の変換と同じ式を、3D の画面に色の行列で掛ける）
   値の出どころ＝qfunc/senses.json（honeybee・papilio の transform.mode = uv）。人の目への置きかえの模式。 */
(function () {
  /* 蜜標（2026-11-30）：ミツバチの目では、見えている花の真ん中に紫外の模様（蜜のありかを示す的）が浮かぶ模式。
     花の場所＝はじまりの森（__um.FOREST.lists）か、島の草原の花（花の板の InstancedMesh）。端末の中だけで描く */
  var KINDS = ['nade', 'kikyo', 'omi', 'utsubo', 'lily', 'kanzou', 'tora', 'hotaru', 'doku', 'hange', 'iris', 'aji'];
  function flowerList(sc) {
    var L = [], F = window.__um && window.__um.FOREST;
    if (F && F.lists) { KINDS.forEach(function (k) { (F.lists[k] || []).forEach(function (it) { if (isFinite(it.x)) L.push([it.x, .55 * (it.s || 1) * (it.sy || 1), it.z]); }); }); var w = F.whiteFlower && F.whiteFlower.pos; if (w) L.push([w.x, w.y, w.z]); }
    if (!L.length && sc && sc.traverse) sc.traverse(function (o) {
      var im = o.isInstancedMesh && o.material && o.material.map && o.material.map.image; if (!im || im.width !== 64 || im.height !== 128 || o.count < 20) return;
      o.geometry.computeBoundingBox(); var h = o.geometry.boundingBox.max.y; if (h > .6) return;
      o.updateMatrixWorld(); var a = o.instanceMatrix.array, e = o.matrixWorld.elements, st = Math.max(1, Math.floor(o.count / 1500));
      for (var i = 0; i < o.count; i += st) { var x = a[i * 16 + 12], y = a[i * 16 + 13] + h * .85, z = a[i * 16 + 14]; L.push([e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]); }
    });
    return L;
  }
  function guides(c) {
    var cam = c.camera || (window.__um && window.__um.camera), sc = c.scene || (window.__qw && window.__qw.S) || (window.__um && window.__um.forest);
    if (!cam) return function () { };
    var cv = document.createElement('canvas'), x = cv.getContext('2d'), raf = 0, on = true, L = [], tL = 0, fr = 0, ph = innerWidth < 768, t0 = performance.now(), told = false;
    cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; document.body.appendChild(cv);
    function proj(p) {
      var v = cam.matrixWorldInverse.elements, m = cam.projectionMatrix.elements, X = v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12], Y = v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13], Z = v[2] * p[0] + v[6] * p[1] + v[10] * p[2] + v[14];
      if (Z > -.3) return null; var cx = m[0] * X + m[4] * Y + m[8] * Z + m[12], cy = m[1] * X + m[5] * Y + m[9] * Z + m[13], w = m[3] * X + m[7] * Y + m[11] * Z + m[15];
      return [(cx / w + 1) / 2 * innerWidth, (1 - cy / w) / 2 * innerHeight, -Z];
    }
    function draw(t) {
      if (!on) return; raf = requestAnimationFrame(draw); if (ph && (fr++ & 1)) return;
      if (t - tL > 4000 || !L.length && t - tL > 1000) { L = flowerList(sc); tL = t; }
      var dpr = Math.min(devicePixelRatio || 1, ph ? 1.5 : 2), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
      var e = cam.matrixWorld.elements, px = e[12], pz = e[14], S = [], near = 0;
      /* 近くの花から（2026-11-30 r11：16 m の内になければ 45 m まで広げる。どこにも見えなければ、花のある所へ誘う知らせを一度だけ出す） */
      for (var pass = 0; pass < 2 && !S.length; pass++) { var R2 = pass ? 2025 : 256;
        for (var i = 0; i < L.length; i++) { var p = L[i], dx = p[0] - px, dz = p[2] - pz; if (dx * dx + dz * dz > R2) continue; near++; var q = proj(p); if (q && q[0] > -40 && q[0] < innerWidth + 40 && q[1] > 120 && q[1] < innerHeight - (ph ? 96 : 110)) S.push(q); } }
      if (!S.length && t - t0 > 1500 && !told) { told = true; var nb = null, nd = 1e9; for (var k2 = 0; k2 < L.length; k2++) { var dd = Math.hypot(L[k2][0] - px, L[k2][2] - pz); if (dd < nd) { nd = dd; nb = L[k2]; } }
        try { dispatchEvent(new CustomEvent('qlens-noflower', { detail: { near: near, d: nb ? nd : null, x: nb ? nb[0] : null, z: nb ? nb[2] : null } })); } catch (er) { } }
      S.sort(function (a, b) { return a[2] - b[2]; }); S = S.slice(0, ph ? 3 : 6);   /* r13：近い花だけ（PC 6・スマホ 3）。飾りに見えないよう小さく淡く */
      var pu = .82 + Math.sin(t / 700) * .18;
      S.forEach(function (q, k) {
        var r = Math.max(6, Math.min(ph ? 16 : 20, 90 / q[2])), g = x.createRadialGradient(q[0], q[1], r * .3, q[0], q[1], r);
        g.addColorStop(0, 'rgba(150,120,200,' + (.16 * pu).toFixed(3) + ')'); g.addColorStop(.8, 'rgba(150,120,200,' + (.1 * pu).toFixed(3) + ')'); g.addColorStop(1, 'rgba(150,120,200,0)');
        x.fillStyle = g; x.beginPath(); for (var pt = 0; pt < 5; pt++) { var pa = pt / 5 * 6.2832 + .3; x.ellipse(q[0] + Math.cos(pa) * r * .5, q[1] + Math.sin(pa) * r * .5, r * .5, r * .3, pa, 0, 6.2832); } x.fill();   /* r38：光る球に見えないよう、縁を光らせず花びらの形で淡く */          // 花びらの先：紫外を返す
        x.fillStyle = 'rgba(46,14,72,' + (.38 * pu).toFixed(3) + ')'; x.beginPath(); x.arc(q[0], q[1], r * .34, 0, 6.2832); x.fill();   // 真ん中：紫外を吸う
        x.strokeStyle = 'rgba(46,14,72,' + (.3 * pu).toFixed(3) + ')'; x.lineWidth = Math.max(1, r / 14); x.beginPath();
        for (var j = 0; j < 8; j++) { var a = j / 8 * 6.2832; x.moveTo(q[0] + Math.cos(a) * r * .34, q[1] + Math.sin(a) * r * .34); x.lineTo(q[0] + Math.cos(a) * r * .82, q[1] + Math.sin(a) * r * .82); }
        x.stroke();                                                                            // 蜜へ向かう筋
        if (!k) { x.font = '600 12px "Shippori Mincho","Hiragino Mincho ProN",serif'; x.textAlign = 'center'; x.shadowColor = 'rgba(0,10,14,.95)'; x.shadowBlur = 6; x.fillStyle = 'rgba(240,232,255,.95)'; var lw = x.measureText('蜜標（紫外の模式）').width / 2 + 16, lx = Math.max(lw, Math.min(innerWidth - lw, q[0])); x.fillText('蜜標（紫外の模式）', lx, q[1] - r - 6);   /* 2026-12-02 画面の端から 16px 以上離す */ x.shadowBlur = 0; }
      });
    }
    raf = requestAnimationFrame(draw);
    return function () { on = false; cancelAnimationFrame(raf); cv.remove(); };
  }
  /* アゲハの色の幅（2026-11-30 r11）：x/02 の資料のとおり「紫外〜赤。視細胞は 6 種類」（Arikawa 2003）を、虹の帯と六つの目盛りで示す模式。板は置かない */
  function strip() {
    var d = document.createElement('div'), ph = innerWidth < 768;
    d.setAttribute('aria-label', 'アゲハの目：紫外から赤まで。視細胞は 6 種類（模式）');
    d.style.cssText = 'position:fixed;' + (ph ? 'left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 240px);' : 'left:24px;top:calc(env(safe-area-inset-top,0px) + 96px);') + 'z-index:30;width:min(320px,calc(100vw - 48px));pointer-events:none;color:#f4f0e6;font:700 12px/1.5 "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 2px #000,0 1px 3px #000,0 0 10px rgba(0,8,12,.95);text-align:center';
    var bar = 'linear-gradient(90deg,#b98cff 0%,#7a5cff 14%,#3f7bff 30%,#2fd36a 50%,#e8e24a 66%,#ff8a2a 80%,#ff3a2a 100%)', ticks = '';
    for (var i = 0; i < 6; i++) ticks += '<i style="position:absolute;top:-3px;left:' + (6 + i * 17.6).toFixed(1) + '%;width:2px;height:12px;background:#fff;box-shadow:0 0 3px #000"></i>';
    d.innerHTML = '<div>アゲハの目：視細胞は 6 種類</div><div style="position:relative;height:6px;margin:6px 0 4px;border-radius:3px;background:' + bar + ';box-shadow:0 0 0 1px rgba(0,0,0,.6)">' + ticks + '</div><div style="display:flex;justify-content:space-between;font-size:11px"><span>紫外</span><span>赤</span></div><div style="font-size:11px;font-weight:500;opacity:.9">人の目（3 種）より幅が広い。色の変化は模式</div>';
    document.body.appendChild(d); return function () { d.remove(); };
  }
  var UV = '0 .55 0 0 0  0 .2 .8 0 0  .35 .35 .6 0 0  0 0 0 1 0';
  function mix(k) { var a = UV.split(/\s+/).map(Number), I = [1,0,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,1,0]; return a.map(function (v, i) { return (I[i] + (v - I[i]) * k).toFixed(3); }).join(' '); }
  function make(id, k, line) {
    QLens.define({ id: id, make: function () {
      var svg, cv, prev, btn, th, U, R, sc, cm, stopG, M = mix(k).split(' ').map(Number);
      function keep() {
        try { if (R && sc && cm) R.render(sc, cm); } catch (e) { }
        var w = 360, h = Math.round(w * cv.height / cv.width) || 240, o = document.createElement('canvas'); o.width = w; o.height = h; var x = o.getContext('2d');
        try { x.drawImage(cv, 0, 0, w, h); var d = x.getImageData(0, 0, w, h), p = d.data;
          for (var i = 0; i < p.length; i += 4) { var r = p[i], g = p[i + 1], b = p[i + 2]; p[i] = M[0] * r + M[1] * g + M[2] * b; p[i + 1] = M[5] * r + M[6] * g + M[7] * b; p[i + 2] = M[10] * r + M[11] * g + M[12] * b; }
          x.putImageData(d, 0, 0); } catch (e) { return; }
        if (th) th.remove(); th = document.createElement('img'); th.src = o.toDataURL('image/jpeg', .8); th.alt = 'この目で残した景色';
        th.style.cssText = 'position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + ' + (innerWidth < 768 ? 224 : 116) + 'px);z-index:30;width:min(30vw,160px);height:min(22vw,110px);object-fit:cover;border-radius:8px;border:1px solid rgba(214,192,155,.8);box-shadow:0 4px 18px rgba(0,0,0,.5)';
        document.body.appendChild(th);
        QLens.look && QLens.look(id === 'sight-bee' ? '残しました。外の花を一つ見て。花びらの根もとが、先より濃く見える所はありますか。ミツバチには、そこが的に見える花が多いとされます。' : '残しました。外の花を一つ見て。アゲハは赤い花にもよく来ます。その赤は、ミツバチの目ではどう見えると思いますか。');
      }
      return {
        apply: function (c) {
          cv = c.canvas || (c.renderer && c.renderer.domElement); if (!cv) return;
          svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
          svg.innerHTML = '<filter id="ql-' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + mix(k) + '"/>' + (id === 'sight-papilio' ? '<feColorMatrix type="saturate" values="1.7"/>' : '') + '</filter>';
          document.body.appendChild(svg);
          prev = cv.style.filter; cv.style.transition = 'filter .6s'; cv.style.filter = 'url(#ql-' + id + ')';
          c.say && c.say(line);
          /* 残す（2026-11-29）：いまの景色をこの目の色で一枚だけ手元に残し、実物の花へ目を向ける問いを置く。端末の外へは送らない */
          U = window.__um || {}; R = c.renderer || U.renderer; sc = c.scene || (U.forest && U.forest.parent); cm = c.camera || U.camera;
          btn = document.createElement('button'); btn.type = 'button'; btn.id = 'qlKeep'; btn.textContent = '◎ この目で残す';
          btn.style.cssText = 'position:fixed;right:' + (innerWidth >= 768 ? 'calc(50% - 300px)' : '16px') + ';top:calc(env(safe-area-inset-top,0px) + ' + (innerWidth >= 768 ? 96 : 124) + 'px);z-index:30;min-height:44px;padding:0 16px;border:1.5px solid rgba(200,240,246,.9);border-radius:22px;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;color:#f4faf8;font:700 13px "Shippori Mincho","Hiragino Mincho ProN",serif;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,8,12,.95)';
          btn.onclick = keep; document.body.appendChild(btn);
          if (id === 'sight-bee') stopG = guides(c);
          if (id === 'sight-papilio') stopG = strip();
        },
        dispose: function () { if (stopG) stopG(); if (cv) cv.style.filter = prev || ''; if (svg) svg.remove(); if (btn) btn.remove(); if (th) th.remove(); }
      };
    } });
  }
  make('sight-bee', .56, 'ミツバチの色の幅を、人の目の色に置きかえた模式（赤は暗く）。花の真ん中に、蜜のありかを示す紫外の模様（蜜標）が浮かぶ');
  make('sight-papilio', .6, 'アゲハの色の幅を、人の目の色に置きかえた模式');
})();
