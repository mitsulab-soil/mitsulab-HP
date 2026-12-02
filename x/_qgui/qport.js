/* qport.js ── 港の部品（2026-12-03）。どの道具で受けとっても、一つの港（x/66 Qualia/port）にたまる。
   使い方：<script>window.qPortCfg={src:'sight',who:function(){return '…'},how:function(){return '…'}}</script><script src="/x/_qgui/qport.js" defer></script>
   残すのは {b:だれの/なにの受けとり, e:道具, m:[意味づけ], d:日付} だけ。位置・名前・端末の情報は取らない。この端末の中（localStorage qport.v1）だけ。
   戻り：まだ出会っていない鳥のうち、氷川参道のまわりの観察の報告（GBIF・eBird ほか CC0／CC BY 4.0）が多いもの。 */
(function () {
  var K = 'qport.v1';
  var TOP = [["ハシブトガラス",47],["ヒヨドリ",43],["カルガモ",43],["ハクセキレイ",35],["シジュウカラ",31],["カイツブリ",31],["キジバト",30],["ムクドリ",25],["スズメ",25],["メジロ",23],["ツグミ",18],["カワラヒワ",18],["オオバン",18],["カワウ",17],["コゲラ",15],["エナガ",13],["カワセミ",11],["ウグイス",10],["ダイサギ",9],["ツバメ",7],["ジョウビタキ",7],["モズ",6],["アオジ",4],["ヒメアマツバメ",2],["ヒバリ",1],["ハイタカ",1],["チョウゲンボウ",1],["キクイタダキ",1],["イソシギ",1]]; /* 科ごとに 1 種。戻すときは回数で重みづけせず、どの種も同じ確からしさで */
  function load() { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} }
  function day() { var d = new Date(), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function init() {
    var c = window.qPortCfg || {};
    var st = document.createElement('style');
    st.textContent = '#qpDep{position:fixed;left:calc(max(12px,env(safe-area-inset-left,0px)) + 58px);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:2147483000;width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,226,168,.8);background:none;color:#ffe2a8;font:600 12px/1 "Shippori Mincho",serif;text-shadow:0 0 3px #000,0 1px 4px #000;cursor:pointer;padding:0}' +
      '#qpDep svg{pointer-events:none;display:block;margin:0 auto 1px;width:20px;height:20px;filter:drop-shadow(0 1px 2px #000)}' +
      '#qpDep.inmap{position:absolute;left:max(12px,env(safe-area-inset-left,0px));top:calc(env(safe-area-inset-top,0px) + 10px);bottom:auto;width:auto;height:48px;border-radius:24px;padding:0 16px;display:flex;align-items:center;gap:6px;font-size:14px}#qpDep.inmap svg{margin:0}' + '#qpMsg{z-index:2147483002!important;position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 70px);z-index:2147483000;width:min(290px,calc(100vw - 24px));color:#f4f0e6;font:600 13.5px/1.7 "Shippori Mincho",serif;text-shadow:0 0 3px #000,0 1px 4px #000,0 0 14px rgba(0,8,12,.9);opacity:0;transition:opacity .4s;pointer-events:none}' +
      '#qpMsg.on{opacity:1;pointer-events:auto}#qpMsg a{color:#ffe2a8;display:inline-block;min-height:44px;line-height:44px}' +
      '@media (max-width:767px){#qpDep{bottom:auto;left:auto;top:calc(env(safe-area-inset-top,0px) + 120px);right:max(10px,env(safe-area-inset-right,0px))}#qpMsg{top:auto;left:max(16px,env(safe-area-inset-left,0px));right:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);text-align:left;width:calc(100vw - 32px)}}';
    document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'qpDep'; b.type = 'button'; b.setAttribute('aria-label', 'いまの受けとり方を港に預ける');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffe2a8" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="M12 7.2v13.3M7.5 10.6h9M4.6 14.2c.6 3.7 3.7 6.3 7.4 6.3s6.8-2.6 7.4-6.3"/></svg>港';
    var m = document.createElement('div'); m.id = 'qpMsg'; m.setAttribute('aria-live', 'polite');
    /* 設計規則：一画面に押せる物は 5 つまで。地図のボタンがある道具では、港は地図の中に入れる */
    var mp = document.getElementById('qwMap');
    if (mp) { b.className = 'inmap'; b.innerHTML = b.innerHTML.replace('港', '港に預ける'); mp.appendChild(b); } else document.body.appendChild(b);
    document.body.appendChild(m);
    var tm;
    document.addEventListener('click', function (e) { if (!m.contains(e.target) && !b.contains(e.target)) m.classList.remove('on'); }, true);
    document.addEventListener('click', function (e) { if (!m.contains(e.target) && !b.contains(e.target)) m.classList.remove('on'); }, true);
    b.addEventListener('click', function () {
      var who = '', how = '';
      try { who = (c.who && c.who()) || ''; how = (c.how && c.how()) || ''; } catch (e) {}
      who = String(who).replace(/\s+/g, ' ').trim().slice(0, 40) || 'この景色';
      var a = load(); a.push({ b: who, e: c.src || '', m: how ? [String(how).slice(0, 40)] : [], d: day() }); save(a);
      var got = {}; a.forEach(function (x) { got[x.b] = 1; });
      var rest = TOP.filter(function (t) { return !got[t[0]]; }); var n = rest[Math.floor(Math.random() * rest.length)];
      m.textContent = '';
      m.appendChild(document.createTextNode('港に預けました。'));
      if (n) { m.appendChild(document.createTextNode('「' + n[0] + '」の目が戻ってきました。'));
        var l = document.createElement('a'); l.href = '/x/66/?go=' + encodeURIComponent(n[0]); l.textContent = n[0] + 'の目で参道へ →'; m.appendChild(document.createElement('br')); m.appendChild(l); }
      m.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { m.classList.remove('on'); }, 6000);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
