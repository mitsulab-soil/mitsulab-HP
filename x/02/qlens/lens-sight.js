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
    var cv = document.createElement('canvas'), x = cv.getContext('2d'), raf = 0, on = true, L = [], tL = 0, fr = 0, ph = innerWidth < 768;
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
      var e = cam.matrixWorld.elements, px = e[12], pz = e[14], S = [];
      for (var i = 0; i < L.length; i++) { var p = L[i], dx = p[0] - px, dz = p[2] - pz; if (dx * dx + dz * dz > 256) continue; var q = proj(p); if (q && q[0] > -40 && q[0] < innerWidth + 40 && q[1] > 120 && q[1] < innerHeight - (ph ? 96 : 110)) S.push(q); }
      S.sort(function (a, b) { return a[2] - b[2]; }); S = S.slice(0, ph ? 8 : 18);
      var pu = .82 + Math.sin(t / 700) * .18;
      S.forEach(function (q, k) {
        var r = Math.max(6, Math.min(ph ? 34 : 46, 150 / q[2])), g = x.createRadialGradient(q[0], q[1], r * .3, q[0], q[1], r);
        g.addColorStop(0, 'rgba(60,20,90,0)'); g.addColorStop(.45, 'rgba(205,180,255,' + (.18 * pu).toFixed(3) + ')'); g.addColorStop(1, 'rgba(235,220,255,' + (.5 * pu).toFixed(3) + ')');
        x.fillStyle = g; x.beginPath(); x.arc(q[0], q[1], r, 0, 6.2832); x.fill();          // 花びらの先：紫外を返す
        x.fillStyle = 'rgba(46,14,72,' + (.72 * pu).toFixed(3) + ')'; x.beginPath(); x.arc(q[0], q[1], r * .34, 0, 6.2832); x.fill();   // 真ん中：紫外を吸う
        x.strokeStyle = 'rgba(46,14,72,' + (.55 * pu).toFixed(3) + ')'; x.lineWidth = Math.max(1, r / 14); x.beginPath();
        for (var j = 0; j < 8; j++) { var a = j / 8 * 6.2832; x.moveTo(q[0] + Math.cos(a) * r * .34, q[1] + Math.sin(a) * r * .34); x.lineTo(q[0] + Math.cos(a) * r * .82, q[1] + Math.sin(a) * r * .82); }
        x.stroke();                                                                            // 蜜へ向かう筋
        if (!k && r > 14) { x.font = '600 12px "Shippori Mincho","Hiragino Mincho ProN",serif'; x.textAlign = 'center'; x.shadowColor = 'rgba(0,10,14,.95)'; x.shadowBlur = 6; x.fillStyle = 'rgba(240,232,255,.95)'; x.fillText('蜜標（紫外の模式）', q[0], q[1] - r - 6); x.shadowBlur = 0; }
      });
    }
    raf = requestAnimationFrame(draw);
    return function () { on = false; cancelAnimationFrame(raf); cv.remove(); };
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
          svg.innerHTML = '<filter id="ql-' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + mix(k) + '"/></filter>';
          document.body.appendChild(svg);
          prev = cv.style.filter; cv.style.transition = 'filter .6s'; cv.style.filter = 'url(#ql-' + id + ')';
          c.say && c.say(line);
          /* 残す（2026-11-29）：いまの景色をこの目の色で一枚だけ手元に残し、実物の花へ目を向ける問いを置く。端末の外へは送らない */
          U = window.__um || {}; R = c.renderer || U.renderer; sc = c.scene || (U.forest && U.forest.parent); cm = c.camera || U.camera;
          btn = document.createElement('button'); btn.type = 'button'; btn.id = 'qlKeep'; btn.textContent = '◎ この目で残す';
          btn.style.cssText = 'position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:30;min-height:44px;padding:0 16px;border:1px solid rgba(170,226,236,.5);border-radius:22px;background:rgba(6,24,28,.55);color:#eef5f2;font:500 13px "Shippori Mincho","Hiragino Mincho ProN",serif;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
          btn.onclick = keep; document.body.appendChild(btn);
          if (id === 'sight-bee') stopG = guides(c);
        },
        dispose: function () { if (stopG) stopG(); if (cv) cv.style.filter = prev || ''; if (svg) svg.remove(); if (btn) btn.remove(); if (th) th.remove(); }
      };
    } });
  }
  make('sight-bee', 1, 'ミツバチの色の幅を、人の目の色に置きかえた模式（赤は暗く）。花の真ん中に、蜜のありかを示す紫外の模様（蜜標）が浮かぶ');
  make('sight-papilio', .6, 'アゲハの色の幅を、人の目の色に置きかえた模式');
})();
