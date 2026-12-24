/* © mitsulab. 6 つの道具の共通の帯（2026-12-08 本人）。
   いまの URL から、どの道具のどの切りかえかを見つけ、画面の上に「道具の名前」と「中の切りかえ」を出す。
   切りかえは同じ道具の別の URL へ移る（URL は変えない方針）。アプリ自身の題（Qualia/〇〇）は隠す。 */
(function () {
  var P = location.pathname.replace(/index\.html$/, ''), Q = new URLSearchParams(location.search), first = true;
  var TOOLS = [
    { ja: 'いきものメガネ', m: [['生き物の目', '/x/02/', { lens: 'sight' }]] },
    { ja: 'ききみみヘッドホン', m: [['聴こえない音', '/x/48/'], ['森の音', '/x/02/', { lens: 'hear' }]] },
    { ja: 'ときのダイヤル', m: [['時間感覚', '/x/02/', { lens: 'time' }], ['暦', '/x/63/', { t: 'koyomi' }]] },
    { ja: 'じかんランタン', m: [['地層', '/x/68/'], ['昔の地図', '/x/63/', { t: 'oldmap' }], ['工学の目', '/x/63/', { t: 'civil' }]] },
    { ja: 'なりきりぼうし', m: [['ことば', '/x/02/', { lens: 'language' }], ['立場の目', '/x/63/', { t: 'role' }]] },
    { ja: 'さわれるグローブ', m: [['手ざわり', '/x/10/'], ['地磁気', '/x/44/']] }
  ];
  function href(m) { var q = m[2] ? '?' + new URLSearchParams(m[2]).toString() : ''; return m[1] + q; }
  function match(m) { if (P !== m[1]) return false; var o = m[2] || {}; for (var k in o) if (Q.get(k) !== o[k]) return false; return true; }
  var tool = null, mode = null;
  function find() { tool = null; mode = null; Q = new URLSearchParams(location.search);
  TOOLS.forEach(function (t) { t.m.forEach(function (m) { if (!mode && match(m)) { tool = t; mode = m; } }); });
  /* 引数のない入口：x/63 だけのとき（ほかの道具へ配られた切りかえ）は、じかんランタンの昔の地図へ */
  }
  find();
  if (!tool && P === '/x/63/' && !Q.get('t')) { location.replace('/x/63/?t=oldmap'); return; }
  if (!tool && P !== '/x/02/') return;
  window.qTool = tool ? { tool: tool.ja, mode: mode[0] } : null;
  var css = document.createElement('style');
  css.textContent = '#qtb{position:fixed!important;z-index:2147483000;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 8px);display:flex;flex-direction:column;align-items:center;pointer-events:none;font-family:"Shippori Mincho","Hiragino Mincho ProN",serif;color:#fbfdfb;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 14px rgba(0,0,0,.9)}' +
    '#qtb .n{font-size:17px;font-weight:600;letter-spacing:.12em;line-height:1.2;padding:2px 12px;position:relative}' +
    '#qtb .n::before,#qtb .n::after{content:"";position:absolute;width:7px;height:7px;border:1px solid rgba(159,230,220,.85)}#qtb .n::before{left:0;top:0;border-right:0;border-bottom:0}#qtb .n::after{right:0;bottom:0;border-left:0;border-top:0}' +
    '#qtb nav{display:flex;gap:2px;margin-top:2px;pointer-events:auto}' +
    '#qtb a{min-height:44px;min-width:44px;display:flex;align-items:center;padding:0 10px;color:rgba(251,253,251,.88);text-decoration:none;font-size:14px;letter-spacing:.08em;border-bottom:1px solid transparent}' +
    '#qtb a[aria-current=page]{color:#fff;border-bottom-color:rgba(159,230,220,.9)}#qtb a:focus-visible{outline:1px solid rgba(159,230,220,.9)}' +
    'body.qtool header h1,body.qtool .top h1,body.qtool header b,body.qtool .brand,body.qtool #tool,body.qtool #tools{display:none!important}body.qtool .dream-title{visibility:hidden}' +
    '@media(max-width:767px){#qtb .n{font-size:15px}#qtb a{font-size:13px;padding:0 8px}}';
  document.head.appendChild(css);
  function put() {
    var old = document.getElementById('qtb'); if (old) old.remove(); if (!tool) { document.body.classList.remove('qtool'); return; }
    /* 森は自分の帯（下の道具の帯）が同じ 6 つの道具と切りかえを持つので、上の帯は重ねず名前だけそろえる */
    if (P === '/x/02/') { document.title = tool.ja + '（' + mode[0] + '）｜mitsulab'; return; }
    document.body.classList.add('qtool');
    var d = document.createElement('div'); d.id = 'qtb';
    var n = document.createElement('div'); n.className = 'n'; n.textContent = tool.ja; d.appendChild(n);
    if (tool.m.length > 1) { var nav = document.createElement('nav'); nav.setAttribute('aria-label', tool.ja + 'の切りかえ');
      tool.m.forEach(function (m) { var a = document.createElement('a'); a.href = href(m); a.textContent = m[0]; if (m === mode) a.setAttribute('aria-current', 'page'); nav.appendChild(a); }); d.appendChild(nav); }
    document.body.appendChild(d);
    document.title = tool.ja + '（' + mode[0] + '）｜mitsulab';
  }
  if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  /* 森（x/02）は中で道具を切りかえると URL の lens だけが変わる：そのたびに帯を描き直す */
  window.addEventListener('qtool:change', function () { find(); window.qTool = tool ? { tool: tool.ja, mode: mode[0] } : null; put(); });
})();
