/* 12-01：平面の駐車場（OSM amenity=parking の形・ODbL）。
   一番街の東側の空いた平面は、実際には平面の駐車場が多い（OSM で確かめた）。
   そこにアスファルトと白線を敷く。白線の割り付け（幅 2.5 m・奥行 5 m・通路 6 m）は一般的な寸法の模式で、実物の線の位置ではない。 */
(function () {
  function go() {
    var q = window.__qw;
    if (!q || !q.ready || !q.THREE || !q.scene || !q.groundAt) return setTimeout(go, 800);
    var T = q.THREE;
    fetch("web/geo/parking.json?v=1").then(function (r) { return r.json(); }).then(function (d) {
      var img = new Image();
      img.onload = function () { build(T, q, d.polys, img); };
      img.onerror = function () { build(T, q, d.polys, null); };
      img.src = "web/tex/asphalt_c.webp";
    }).catch(function () {});
  }
  function stallTex(T, img) {
    /* 1 枚＝幅 10 m（区画 4 つ）×奥行 16 m（区画 5 m＋通路 6 m＋区画 5 m）。1 m＝32 px */
    var W = 320, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H;
    var g = c.getContext("2d");
    if (img) { g.drawImage(img, 0, 0, W, H); g.fillStyle = "rgba(20,20,22,.28)"; g.fillRect(0, 0, W, H); }
    else { g.fillStyle = "#3c3c3e"; g.fillRect(0, 0, W, H); }
    g.strokeStyle = "rgba(232,232,226,.78)"; g.lineWidth = 3.2; /* 白線 10 cm */
    g.beginPath();
    for (var i = 0; i <= 4; i++) { var x = i * 80; g.moveTo(x, 0); g.lineTo(x, 160); g.moveTo(x, 352); g.lineTo(x, 512); }
    g.moveTo(0, 160); g.lineTo(W, 160); g.moveTo(0, 352); g.lineTo(W, 352);
    g.stroke();
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  function build(T, q, polys, img) {
    var cam = q.camera.position, tex = stallTex(T, img);
    var mat = new T.MeshStandardMaterial({ map: tex, roughness: .93, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    var grp = new T.Group(); grp.name = "parkingLots";
    polys.forEach(function (P) {
      var cx = 0, cz = 0; P.forEach(function (p) { cx += p[0]; cz += p[1]; }); cx /= P.length; cz /= P.length;
      if (Math.hypot(cx - cam.x, cz - cam.z) > 700) return;
      /* いちばん長い辺の向きに白線をそろえる */
      var best = 0, ang = 0;
      for (var i = 0; i + 1 < P.length; i++) { var dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], L = dx * dx + dz * dz; if (L > best) { best = L; ang = Math.atan2(dz, dx); } }
      var ca = Math.cos(-ang), sa = Math.sin(-ang);
      var sh = new T.Shape(P.map(function (p) { return new T.Vector2(p[0] - cx, p[1] - cz); }));
      var geo = new T.ShapeGeometry(sh);
      var pos = geo.attributes.position, uv = geo.attributes.uv;
      var y0 = q.groundAt(cx, cz); if (!isFinite(y0)) return;
      for (var k = 0; k < pos.count; k++) {
        var x = pos.getX(k), z = pos.getY(k), wx = x + cx, wz = z + cz;
        var y = q.groundAt(wx, wz); if (!isFinite(y)) y = y0;
        pos.setXYZ(k, wx, y + .04, wz);
        var u = x * ca - z * sa, v = x * sa + z * ca;
        uv.setXY(k, u / 10, v / 16);
      }
      geo.computeVertexNormals();
      /* ShapeGeometry は xy 平面なので、xz に移すと面の向きが下になる場合がある＝両面で描く */
      var m = new T.Mesh(geo, mat); m.receiveShadow = true; grp.add(m);
    });
    mat.side = T.DoubleSide;
    q.scene.add(grp);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
