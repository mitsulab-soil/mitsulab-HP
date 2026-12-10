/* lens-magnet.js ── Qualia/magnet の地磁気のレンズ：見ている向きに、地磁気の線を淡く重ねる。
   向き＝3D の景色の北（-z が北。omiya・kawagoe とも地図の座標から）。値（さいたま付近・2020 年の模型の概数）：偏角 西 約 7.5°・伏角 約 49.5°（国土地理院 磁気図 https://www.gsi.go.jp/buturisokuchi/menu03_magnetic_chart.html）。線の数と間は模式。 */
(function () {
  var DEC = -7.5 * Math.PI / 180, INC = 49.5 * Math.PI / 180;
  QLens.define({ id: 'magnet-field', make: function () {
    var cvs, x, cam, raf = 0, t = 0, atN = true, told = false, seenOff = false;
    function draw() {
      raf = requestAnimationFrame(draw);
      var W = Math.round(innerWidth * Math.min(devicePixelRatio, 2)), H = Math.round(innerHeight * Math.min(devicePixelRatio, 2)); if (cvs.width !== W) cvs.width = W; if (cvs.height !== H) cvs.height = H; var w = W, h = H;
      x.clearRect(0, 0, w, h); if (!cam || !cam.matrixWorld) return;
      var e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10];
      var yaw = Math.atan2(fx, -fz);                 // 北から時計回りの見ている向き
      var rel = DEC - yaw;                           // 磁北の向き（見ている向きからの角）
      var vis = Math.cos(rel);                       // 磁北・磁南を向くほど線が立って見える
      /* 磁北を向いたら、軽い振動で知らせる（2026-11-29）。はじめの一度だけ、現実の北へ目を向ける問い */
      var n = Math.abs(Math.atan2(Math.sin(rel), Math.cos(rel))) < 8 * Math.PI / 180;
      if (!n) seenOff = true;
      if (n && !atN && seenOff) { QLens.buzz && QLens.buzz([40]); if (!told && QLens.look) { told = true; QLens.look('この森の模型の中で、磁石の北を向きました。さいたま付近では、地図の北は磁石の北より右へ約 7.5°（国土地理院の磁気図）。外に出たら、方位磁針で北を見つけ、その方向にある建物や山を一つ覚えてみて。'); } }
      atN = n;
      /* 2026-12-02 線は空から足もとの地面へ斜めに刺さる向き（北を向くほど奥へ傾く＝伏角の模式）。太さと濃さに変化。碧の立つ中央はあける。足もとに方位の印 */
      var lean = Math.sin(rel), dip = Math.tan(INC) * .35, D = Math.min(devicePixelRatio, 2), gy = h * .64;
      var ax0 = -1e9; try { var AP = window.__um && window.__um.A && window.__um.A.pos; if (AP && cam) { var V = AP.clone().setY(1.2).project(cam); if (V.z < 1) ax0 = (V.x + 1) / 2 * w; } } catch (e) { }
      for (var i = -4; i <= 4; i++) {
        if (Math.abs(i) < 1) continue;
        var sl = lean * h * .35 + vis * dip * h * .25, px = w / 2 + i * w / 9 - sl / 2, ex = px + sl, k = 1 - Math.abs(i) / 6; if (Math.abs((px + ex) / 2 - ax0) < w * .09) continue;   /* 地磁気はほぼ一様＝線はすべて平行・同じ傾き（扇にしない） */
        var gr = x.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, 'rgba(200,180,255,0)'); gr.addColorStop(.35, 'rgba(200,180,255,' + (.35 + .35 * k) + ')'); gr.addColorStop(1, 'rgba(225,210,255,' + (.6 + .3 * k) + ')');
        x.strokeStyle = gr; x.lineWidth = (1.4 + 2.4 * k) * D; x.setLineDash([12 * D, 6 * D]); x.lineDashOffset = -t;
        x.save(); x.strokeStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.moveTo(ex, gy); x.lineTo(ex + 26 * D, gy + 8 * D); x.stroke(); x.restore(); x.beginPath(); x.moveTo(px, 0); x.lineTo(ex, gy); x.stroke();   /* 地面への落ち影 */
      }
      t += .6 * D; x.setLineDash([]);
      /* 足もとの方位の印：楕円の円盤と、磁北・真北の矢 */
      var cx = w / 2, cy = h * .66, rx = Math.min(w * .3, 150 * D), ry = rx * .3;
      x.lineWidth = 1.5 * D; x.strokeStyle = 'rgba(236,246,244,.7)'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.stroke();
      function arrow(a, col, lab, dy) { var ax = cx + Math.sin(a) * rx, ay = cy - Math.cos(a) * ry; x.strokeStyle = col; x.lineWidth = 3.5 * D; x.beginPath(); x.moveTo(cx, cy); x.lineTo(ax, ay); x.stroke(); x.font = '700 ' + (14 * D) + 'px "Shippori Mincho",serif'; x.textAlign = Math.sin(a) < Math.sin(lab === '真北' ? rel : -yaw) ? 'right' : 'left'; x.lineWidth = 3 * D; x.strokeStyle = 'rgba(6,12,18,.85)'; x.strokeText(lab, ax, ay + (dy || -6) * D); x.fillStyle = col; x.fillText(lab, ax, ay + (dy || -6) * D); }
      arrow(-yaw, 'rgba(236,246,244,.9)', '真北', 18); arrow(rel, 'rgba(214,200,255,1)', '磁北', -8);
      /* 横から見た傾きの図：地面の線と、北へ 49° 下がる線と弧 */
      var L2 = 46 * D, bx = Math.max(26 * D, cx - rx - L2 - 40 * D), by = cy - ry - 26 * D; x.lineWidth = 1.5 * D; x.strokeStyle = 'rgba(236,246,244,.8)'; x.beginPath(); x.moveTo(bx - 6 * D, by); x.lineTo(bx + L2 + 6 * D, by); x.stroke();
      x.strokeStyle = 'rgba(214,200,255,1)'; x.lineWidth = 3 * D; x.beginPath(); x.moveTo(bx, by - L2 * Math.tan(INC) * .6); x.lineTo(bx + L2 * .6, by); x.stroke();
      x.lineWidth = 1.2 * D; x.beginPath(); x.arc(bx + L2 * .6, by, 16 * D, Math.PI, Math.PI + INC); x.stroke();
      x.font = '600 ' + (12 * D) + 'px "Shippori Mincho",serif'; x.textAlign = 'left'; x.lineWidth = 3 * D; x.strokeStyle = 'rgba(6,12,18,.85)'; x.strokeText('49°  北へ下がる', bx - 4 * D, by + 24 * D); x.fillStyle = '#efe8ff'; x.fillText('49°  北へ下がる', bx - 4 * D, by + 24 * D);
    }
    return {
      apply: function (c) {
        cam = c.camera; cvs = document.createElement('canvas'); cvs.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;';   /* r38：磁力の線は空の側だけ＝碧と字の上を横切らない */
        document.body.appendChild(cvs); x = cvs.getContext('2d'); draw();
        c.say && c.say('さいたま付近：北から西へ約 7.5°・地面へ約 49°（模式）。外で方位磁針の北と比べてみて。'); if (QLens.lookAfter) QLens.lookAfter(20000, ['車の来ない安全な所で、方位磁針を鉄の柵に近づけてみて。北の向きは、ずれますか。', '昼ごろ、太陽はおおよそ南にあります。太陽は直接見ずに、自分の影の向きと方位磁針の北をくらべて。']);
      },
      dispose: function () { cancelAnimationFrame(raf); if (cvs) cvs.remove(); }
    };
  } });
})();
