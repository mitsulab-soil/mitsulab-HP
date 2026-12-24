/* Qualia/oldmap ── 地名と昔の地図。いまいる所の、昔の空中写真と地名を、景色の向きと重ねる。
   地図は国土地理院の地理院タイル（出典を明示して利用）。位置は端末の中だけで使い、送らない（地理院への地図の要求に座標が含まれるだけ）。 */
(function () {
  var M = MCam, EX = { lat: 35.9111, lon: 139.6308 }, here = null, Z = 16, off = { x: 0, y: 0 }, cache = {}, place = '', gsiBase = 'https://cyberjapandata.gsi.go.jp/xyz/';
  var LY = {
    std: { u: 'std/{z}/{x}/{y}.png', z: 18 }, photo: { u: 'seamlessphoto/{z}/{x}/{y}.jpg', z: 18 },
    y1974: { u: 'gazo1/{z}/{x}/{y}.jpg', z: 17 }, y1961: { u: 'ort_old10/{z}/{x}/{y}.png', z: 17 }, y1945: { u: 'ort_USA10/{z}/{x}/{y}.png', z: 17 }, relief: { u: 'relief/{z}/{x}/{y}.png', z: 15 }
  };
  function proj(lat, lon, z) { var n = Math.pow(2, z), s = Math.sin(lat * Math.PI / 180); return { x: (lon + 180) / 360 * n * 256, y: (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n * 256 }; }
  /* 札（タイル）一枚。ok＝描ける用意ができた時、bad＝その範囲に写真がない（404）。電波が切れて届かないときは「ない」とせず、間をあけて取り直す */
  function tile(id, z, x, y) {
    var k = id + z + '/' + x + '/' + y, im = cache[k], u, nan = 0; if (im) return im;
    im = cache[k] = new Image(); im.decoding = 'async';
    function ok() { im.ok = performance.now(); } im.onload = function () { im.decode ? im.decode().then(ok, ok) : ok(); }; im.onerror = function () { fetch(u).then(function (r) { if (r.status === 404) im.bad = 1; else mata(); }, mata); };
    function mata() { setTimeout(function () { im.src = u; }, Math.min(60000, 500 * Math.pow(2, nan++))); }
    im.src = u = gsiBase + LY[id].u.replace('{z}', z).replace('{x}', x).replace('{y}', y); return im;
  }
  /* n＝{id:層, c:中心, o:ずらした分}。画面に入る札を一枚ずつ fn へ（端がそろうように、もとの点を整数に） */
  function each(W, H, n, fn) {
    var z = Math.min(Z, LY[n.id].z), sc = Math.pow(2, Z - z), ts = 256 * sc, p = proj(n.c.lat, n.c.lon, z), ox = Math.round(W / 2 - p.x * sc + n.o.x), oy = Math.round(H / 2 - p.y * sc + n.o.y);
    for (var x = Math.floor(-ox / ts); ox + x * ts < W; x++) for (var y = Math.floor(-oy / ts); oy + y * ts < H; y++) fn(tile(n.id, z, x, y), ox + x * ts, oy + y * ts, ts);
  }
  /* 2＝そろった ／ 1＝そろったが、この範囲に写真がない ／ .5＝いくらか届いた ／ 0＝まだ一枚も届いていない */
  function sorotta(W, H, n) { var all = true, any = false; each(W, H, n, function (im) { if (im.ok) any = true; else if (!im.bad) all = false; }); return all ? (any ? 2 : 1) : any ? .5 : 0; }
  function kotowari(ctx, W, H, s) { ctx.fillStyle = '#fbfdfb'; ctx.font = '600 14px ' + getComputedStyle(document.body).fontFamily; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText(s, W / 2, H * .3); ctx.shadowBlur = 0; }
  function nuru(ctx, W, H, n, a, t) { each(W, H, n, function (im, x, y, s) { if (!im.ok) return; ctx.globalAlpha = a * (im.ok > kae + 40 ? Math.min(1, Math.max(0, (t - im.ok) / 220)) : 1); ctx.drawImage(im, x, y, s, s); }); ctx.globalAlpha = 1; }
  function kaku(ctx, W, H, n, a, t) {
    if (sorotta(W, H, n) !== 1) return nuru(ctx, W, H, n, a, t);
    nuru(ctx, W, H, { id: 'std', c: n.c, o: n.o }, a * .35, t);
    ctx.globalAlpha = a; kotowari(ctx, W, H, 'この範囲には、この年代の写真がありません'); ctx.globalAlpha = 1;
  }
  /* いま出している層 ima ／ 前の層 mae ／ これから出す層 tsugi。札がそろうまでは前の層のまま待ち、そろってから 0.4 秒で重ねかえる */
  var ima = null, mae = null, tsugi = null, hajime = '', kae = 0, saki = 0, SAKI = ['photo', 'y1974', 'y1961', 'y1945', 'relief', 'std'], cre = document.getElementById('cr');
  function render(ctx, W, H, S, mode, t) {
    var c = here || EX; hajime = hajime || mode.id;
    if (!tsugi || tsugi.id !== mode.id || tsugi.c !== c) { if (tsugi && tsugi.c !== c) saki = 0; tsugi = { id: mode.id, c: c, o: off, t: t }; if (cre) cre.innerHTML = '国土地理院（地理院タイル）' + (mode.cr ? '<span>' + mode.cr + '</span>' : ''); }
    var so = ima === tsugi ? 2 : sorotta(W, H, tsugi); if (ima !== tsugi && (so >= 1 || so && t - tsugi.t > 4000)) { mae = ima; ima = tsugi; kae = t; }
    var mada = ima !== tsugi && t - tsugi.t > 1500 ? (/^(std|relief)$/.test(tsugi.id) ? '地図' : '写真') + 'が届くのを待っています' : '';
    if (!ima) {   /* 札がそろうまでは、始まりの静止画（同じ場所・同じ縮尺の空中写真）のまま。別の年代を選んだのに届かないときは、いまの写真を下げて待つ */
      if (!mada || mode.id === hajime) return false; ctx.fillStyle = '#0d1514'; ctx.fillRect(0, 0, W, H); kotowari(ctx, W, H, mada); return true;
    }
    var f = mae ? Math.min(1, (t - kae) / 420) : 1;
    ctx.fillStyle = '#0d1514'; ctx.fillRect(0, 0, W, H); if (f < 1) kaku(ctx, W, H, mae, 1, t); else mae = null; kaku(ctx, W, H, ima, f, t);
    /* 手が空いたら、ほかの年代の札も一つずつ先に取っておく（選んだらすぐ変わるように） */
    if (saki < SAKI.length && ima === tsugi && t - kae > 600 && !(navigator.connection && navigator.connection.saveData) && sorotta(W, H, { id: SAKI[saki], c: c, o: off }) >= 1) saki++;
    ctx.fillStyle = 'rgba(8,18,20,.18)'; ctx.fillRect(0, 0, W, H);
    if (mada) { ctx.fillStyle = 'rgba(8,18,20,.6)'; ctx.fillRect(0, 0, W, H); kotowari(ctx, W, H, mada); }
    /* いまいる所と、向いている方（視野の扇） */
    var mx = W / 2 + off.x, my = H / 2 + off.y;
    if (S.heading != null) { var a = (S.heading - 90) * Math.PI / 180, r = Math.min(W, H) * .32; var gr = ctx.createRadialGradient(mx, my, 0, mx, my, r); gr.addColorStop(0, 'rgba(155,220,240,.42)'); gr.addColorStop(1, 'rgba(155,220,240,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(mx, my); ctx.arc(mx, my, r, a - .5, a + .5); ctx.closePath(); ctx.fill(); }
    var b = .5 + .5 * Math.sin(t / 700); ctx.strokeStyle = '#0a1a1e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx, my, 8 + b * 3, 0, 7); ctx.stroke(); ctx.strokeStyle = '#9bdcf0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, 8 + b * 3, 0, 7); ctx.stroke(); ctx.fillStyle = '#9bdcf0'; ctx.beginPath(); ctx.arc(mx, my, 3, 0, 7); ctx.fill();
    return true;
  }
  /* 指でずらす */
  var drag = null, cv = document.getElementById('scene');
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX - off.x, y: e.clientY - off.y }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (drag) { off.x = e.clientX - drag.x; off.y = e.clientY - drag.y; } });
  cv.addEventListener('pointerup', function () { drag = null; });
  function name(p) {
    fetch('https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=' + p.lat.toFixed(5) + '&lon=' + p.lon.toFixed(5)).then(function (r) { return r.json(); }).then(function (j) {
      var r = j && j.results; if (!r) return; place = r.lv01Nm || '';
      window.GSI = window.GSI || {}; var s = document.createElement('script'); s.src = 'https://maps.gsi.go.jp/js/muni.js';
      s.onload = function () { var m = (GSI.MUNI_ARRAY || {})[String(+r.muniCd)]; var city = m ? m.split(',')[3].replace(/　/g, '') : ''; document.querySelector('.brand small').textContent = city + place; };
      document.head.appendChild(s); document.querySelector('.brand small').textContent = place;
    }).catch(function () {});
  }
  M.start({
    name: 'Qualia/oldmap ── 地名と昔の地図', more: 'この地図のこと',
    main: { label: 'いまいる所', go: function (S) { document.querySelector('#sub').textContent = '位置をたずねています…'; M.locate().then(function (p) { if (p) { here = p; off = { x: 0, y: 0 }; name(p); M.say(); } else document.querySelector('#sub').textContent = '位置が分からないので、例の場所（さいたま市・氷川参道）のままです。'; }); } },
    render: render,
    about: '<p>いまいる所の地図を、昔の空中写真に切りかえます。地名は、地理院の住所の検索で、いまいる町の名を引きます。地図を指でずらすと見回せます。向きのセンサーがあるスマホでは、向いている方が淡い扇で出ます。位置は、地理院へ地図と町の名をたずねるときにだけ使い、保存しません。</p><p>昔の空中写真は、年代ごとに撮られた範囲が限られ、ない所は空白になります。関東の明治の地図（迅速測図）は、下の閲覧の場所で、同じ所を開けます。</p>',
    sources: {
      gsi: { title: '国土地理院「地理院タイル一覧」（出典を明示して利用）', url: 'https://maps.gsi.go.jp/development/ichiran.html' },
      rg: { title: '国土地理院「逆ジオコーダ（住所の検索）」・地方公共団体コード', url: 'https://maps.gsi.go.jp/' },
      habs: { title: '迅速測図：農研機構農業環境研究部門「歴史的農業環境閲覧システム」（CC BY 2.1 JP）', url: 'https://habs.rad.naro.go.jp/' }
    },
    modes: [
      { id: 'std', label: 'いまの地図', ask: '地図の上の道の向きと、目の前の道の向きを、合わせてみてください。',
        notes: [{ text: 'いまの地図（地理院の標準地図）。顔を上げて、地図の線のどれが、目の前のどの道かを探してみてください。', src: 'gsi' }, { text: '画面を閉じたら、道の曲がり方や坂に、昔の川や台地の縁の跡がないか見てみてください。' }] },
      { id: 'photo', label: 'いまの空', cr: '空中写真', ask: '上から見ると、木の固まりはどこにありますか。目の前の木は、その端ですか、真ん中ですか。', notes: [{ text: 'いまの空中写真（地理院の写真の重ね合わせ）。', src: 'gsi' }] },
      { id: 'y1974', label: '1974〜78', cr: '空中写真 1974〜78年', ask: '五十年ほど前、ここは田畑でしたか、家でしたか。いまの景色のどこに、その名残がありますか。', notes: [{ text: '1974〜1978 年ごろの空中写真（地理院）。', src: 'gsi' }] },
      { id: 'y1961', label: '1961〜69', cr: '空中写真 1961〜69年', ask: '昔の道の線と、いまの道の線は、重なっていますか。', notes: [{ text: '1961〜1969 年ごろの空中写真（地理院）。', src: 'gsi' }] },
      { id: 'y1945', label: '1945〜50', cr: '米軍撮影の空中写真 1945〜50年', ask: '戦後すぐの写真です。いまも残っている線は、どれですか。', notes: [{ text: '1945〜1950 年ごろに米軍が撮った空中写真（地理院が公開）。', src: 'gsi' }] },
      { id: 'relief', label: '土地の高さ', cr: '色別標高図', ask: '色の境は、坂の上と下です。いま立っているのは、高い側ですか、低い側ですか。', notes: [{ text: '色別標高図（地理院）。いまの道が、昔の台地の縁や川の跡に沿っていることがあります。', src: 'gsi' }, { text: '関東なら、明治13〜19年の迅速測図で、同じ所の明治の土地の使われ方を見られます。', src: 'habs' }] }
    ]
  });
})();
