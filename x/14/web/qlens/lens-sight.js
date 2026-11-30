/* lens-sight.js ── Qualia/sight の色のレンズ（qfunc の uv の変換と同じ式を、3D の画面に色の行列で掛ける）
   値の出どころ＝qfunc/senses.json（honeybee・papilio の transform.mode = uv）。人の目への置きかえの模式。 */
(function () {
  var UV = '0 .55 0 0 0  0 .2 .8 0 0  .35 .35 .6 0 0  0 0 0 1 0';
  function mix(k) { var a = UV.split(/\s+/).map(Number), I = [1,0,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,1,0]; return a.map(function (v, i) { return (I[i] + (v - I[i]) * k).toFixed(3); }).join(' '); }
  function make(id, k, line) {
    QLens.define({ id: id, make: function () {
      var svg, cv, prev, btn, th, U, R, sc, cm, M = mix(k).split(' ').map(Number);
      function keep() {
        try { if (R && sc && cm) R.render(sc, cm); } catch (e) { }
        var w = 360, h = Math.round(w * cv.height / cv.width) || 240, o = document.createElement('canvas'); o.width = w; o.height = h; var x = o.getContext('2d');
        try { x.drawImage(cv, 0, 0, w, h); var d = x.getImageData(0, 0, w, h), p = d.data;
          for (var i = 0; i < p.length; i += 4) { var r = p[i], g = p[i + 1], b = p[i + 2]; p[i] = M[0] * r + M[1] * g + M[2] * b; p[i + 1] = M[5] * r + M[6] * g + M[7] * b; p[i + 2] = M[10] * r + M[11] * g + M[12] * b; }
          x.putImageData(d, 0, 0); } catch (e) { return; }
        if (th) th.remove(); th = document.createElement('img'); th.src = o.toDataURL('image/jpeg', .8); th.alt = 'この目で残した景色';
        th.style.cssText = 'position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 116px);z-index:30;width:min(30vw,160px);height:min(22vw,110px);object-fit:cover;border-radius:8px;border:1px solid rgba(214,192,155,.8);box-shadow:0 4px 18px rgba(0,0,0,.5)';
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
          btn = document.createElement('button'); btn.type = 'button'; btn.textContent = '◎ この目で残す';
          btn.style.cssText = 'position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:30;min-height:44px;padding:0 16px;border:1px solid rgba(170,226,236,.5);border-radius:22px;background:rgba(6,24,28,.55);color:#eef5f2;font:500 13px "Shippori Mincho","Hiragino Mincho ProN",serif;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
          btn.onclick = keep; document.body.appendChild(btn);
        },
        dispose: function () { if (cv) cv.style.filter = prev || ''; if (svg) svg.remove(); if (btn) btn.remove(); if (th) th.remove(); }
      };
    } });
  }
  make('sight-bee', 1, 'ミツバチの色の幅を、人の目の色に置きかえた模式（赤は暗く）');
  make('sight-papilio', .6, 'ナミアゲハの色の幅を、人の目の色に置きかえた模式');
})();
