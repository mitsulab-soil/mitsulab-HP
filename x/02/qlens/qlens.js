/* qlens.js ── P（と後で M）のレンズを、どの道具でも同じ口で差す部品（2026-11-27）
   設計＝01_経営/01_経営/03_資料/EにPを読み込む設計_2026-11-27.md
   レンズの口：{ id, name, tool, apply(ctx), dispose() }
     ctx = { renderer, scene, camera, canvas, mount, say(text) }   ← three.js の道具ならどれでも作れる
   レンズの中身は lens-<tool>.js にあり、選んだときにだけ読む（起動を重くしない）。
   使い方（E の道具）：
     <script src="web/kit/qlens/qlens.js"></script>
     <script>QLens.mountE({ base:'web/kit/qlens/', ctx:()=>({ renderer:__qw.renderer, scene:__qw.scene, camera:__qw.camera, say:t=>__qw.speak&&__qw.speak(t) }), drawer:'#q3Drawer' })</script>
   P の道具の単体でも：QLens.use('sight-bee', ctx) で同じ部品を読む。 */
(function (g) {
  'use strict';
  /* 目録（中身は読まない）。P＝知覚・N＝物語。M のレンズも同じ形で一行足す */
  var LIST = [
    { id: 'none',       name: 'そのまま', tool: '' },
    { id: 'forest-hachi', name: '生き物の目', tool: 'forest' },
    { id: 'touch-forest', name: 'touch', tool: 'forest' },   // 森の中だけ：森の面に寄って触れる   // 森の中だけ：sight の「ひと ▾」と同じ切りかえ
    { id: 'sight-bee',  name: 'ミツバチ', tool: 'sight' },
    { id: 'sight-papilio', name: 'アゲハ', tool: 'sight' },
    { id: 'hear-bat',   name: 'コウモリ', tool: 'hear' },
    { id: 'touch-ground', name: '手ざわり', tool: 'touch' },
    { id: 'magnet-field', name: '地磁気', tool: 'magnet' },
    { id: 'time-forest', name: '時間感覚', tool: 'time' },   // 森の時間の刻みを生き物ごとに（lens-time.js・2026-12-01）
    { id: 'n-tsubame', name: '絵の燕', tool: 'n' },
    /* M＝意味づけを切り分ける（lens-m.js に 6 つ。単体版の app.js は m/ の写しを読む） */
    { id: 'm-frame', name: '世界を切り分け直す', tool: 'm' },
    { id: 'm-carve', name: '色と方位', tool: 'm' },
    { id: 'm-kigo', name: '季語', tool: 'm' },
    { id: 'm-koyomi', name: '暦', tool: 'm' },
    { id: 'm-civil', name: '工学の目', tool: 'm' },
    { id: 'm-oldmap', name: '地図', tool: 'm' },
    { id: 'm-role', name: '立場の目', tool: 'm' },
    { id: 'language', name: 'ことば', tool: 'language' }   // Qualia/language（lens-language.js）
  ];
  var defs = {}, loading = {}, cur = null, curId = 'none', base = '';
  function define(d) { defs[d.id] = d; }
  function load(tool) {
    if (!tool) return Promise.resolve();
    if (loading[tool]) return loading[tool];
    return loading[tool] = new Promise(function (ok, ng) {
      var s = document.createElement('script'); s.src = base + 'lens-' + tool + '.js?v=100'; s.onload = ok; s.onerror = ng; document.head.appendChild(s);
    });
  }
  function use(id, ctx) {
    var it = LIST.filter(function (x) { return x.id === id; })[0] || LIST[0];
    if (cur) { try { cur.dispose(); } catch (e) { } cur = null; } unlook();
    curId = it.id;
    if (it.id === 'none') return Promise.resolve(null);
    return load(it.tool).then(function () {
      if (curId !== it.id) return null;          // 読むあいだに別のレンズが選ばれた
      var d = defs[it.id]; if (!d) return null;
      cur = d.make(ctx || {}); cur.apply(ctx || {}); return cur;
    });
  }
  /* E の ≡ の板に「レンズ」の札の並びを足す */
  function mountE(o) {
    base = o.base || base;
    var css = document.createElement('style');
    css.textContent = '.qlens{grid-column:1/-1;flex:0 0 100%;width:100%;box-sizing:border-box;position:static;margin:0 0 10px;padding:0 0 10px;border-bottom:1px solid rgba(170,226,236,.18)}.qlens b{display:block;font:500 12px/1.4 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.1em;opacity:.72;margin:0 0 8px}.qlens div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.qlens button{position:static;width:100%;min-width:0;min-height:44px;overflow:hidden;padding:4px 6px;border:1px solid rgba(170,226,236,.4);border-radius:22px;background:rgba(6,34,38,.3);color:#e9f6f5;font:500 12px/1.25 "Shippori Mincho","Hiragino Mincho ProN",serif}.qlens button[aria-pressed=true]{background:rgba(155,220,240,.22);border-color:rgba(190,236,246,.9)}';
    css.textContent += 'html body :is(#q3Drawer,#qgDrawer)>.qlens{grid-column:1/-1!important;display:block!important;width:100%!important}html body :is(#q3Drawer,#qgDrawer) .qlens>div{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}html body :is(#q3Drawer,#qgDrawer) .qlens button{min-width:0!important;width:100%!important;padding:0 4px!important;font-size:12px!important;letter-spacing:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis}html body :is(#q3Drawer,#qgDrawer) .qlens b{display:block!important;margin:0 0 8px!important}';
    document.head.appendChild(css);
    var box = document.createElement('section'); box.className = 'qlens'; box.setAttribute('aria-label', '知覚のレンズ');
    box.innerHTML = '<b>' + (o.title || '知覚のレンズ') + '</b><div></div>';
    var row = box.lastChild;
    LIST.forEach(function (it) {
      if (o.only && o.only.indexOf(it.id) < 0) return;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = it.name; b.dataset.lens = it.id;
      b.setAttribute('aria-pressed', it.id === curId ? 'true' : 'false');
      b.addEventListener('click', function () {
        document.querySelectorAll('.qlens button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.lens === it.id ? 'true' : 'false'); });
        use(it.id, o.ctx()).catch(function (e) { console.warn('qlens', e); });
      });
      row.appendChild(b);
    });
    function put() { var d = document.querySelector(o.drawer || '#q3Drawer'); if (d && !d.contains(box)) d.insertBefore(box, d.firstChild); row.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.lens === curId ? 'true' : 'false'); }); }
    var t0 = Date.now(), iv = setInterval(function () { put(); if (Date.now() - t0 > 30000) clearInterval(iv); }, 400);
    /* ≡ を押したときにも差し込む（引き出しを押してから作る道具・遅く作る道具でも出る） */
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest(o.menu || '#q3Menu, #qgBar [data-k=menu]')) { put(); setTimeout(put, 0); setTimeout(put, 120); } }, true);
    return { box: box };
  }
  /* 顔を上げる（2026-11-29）：画面を暗く沈め、短い問いを一つ置き、振動で知らせる。目は現実の景色へ。押すか 9 秒で戻る */
  var lookEl = null, lookT = 0;
  function buzz(p) { try { var ua = navigator.userActivation; if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate(p); } catch (e) { } }
  function look(text, o) {
    o = o || {};
    if (!document.getElementById('qlookCss')) { var st = document.createElement('style'); st.id = 'qlookCss'; st.textContent = '.qlook{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:0 16px;background:none;opacity:0;transition:opacity .8s;cursor:pointer}.qlook.on{opacity:1}.qlook p{margin:0;max-width:30em;text-align:center;font:500 17px/1.9 "Shippori Mincho","Hiragino Mincho ProN",serif;color:#fff;font-weight:600;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 14px rgba(0,0,0,.95),0 0 36px rgba(0,0,0,.8);letter-spacing:.04em}.qlook small{display:block;margin-top:14px;font-size:12.5px;font-weight:600;opacity:.92;letter-spacing:.1em}.qlook{pointer-events:none}.qlook p{pointer-events:auto}body.qlook-on :is(.qlm,.qfr,.qfr-l,.qtm-hz,.qtm-k,.qtm-say,.qlm-cv,.qf-keep,.qf-why){opacity:0!important;visibility:hidden;transition:opacity .5s}@media (max-width:767px){.qlook{align-items:flex-start;padding-top:calc(env(safe-area-inset-top,0px) + 150px)}.qlook p{font-size:15.5px}}@media (prefers-reduced-motion:reduce){.qlook{transition:none}}'; document.head.appendChild(st); }
    unlook();
    lookEl = document.createElement('div'); lookEl.className = 'qlook'; lookEl.setAttribute('role', 'status');
    lookEl.innerHTML = '<p></p>'; lookEl.firstChild.textContent = text; var sm = document.createElement('small'); sm.textContent = o.hint || '押すと戻る'; lookEl.firstChild.appendChild(sm);
    lookEl.firstChild.addEventListener('click', unlook); document.body.classList.add('qlook-on');   /* 押しを受けるのは問いの文の所だけ。まわりは下の札や帯へ通す（2026-12-02） */ document.body.appendChild(lookEl);
    requestAnimationFrame(function () { lookEl && lookEl.classList.add('on'); });
    buzz(o.buzz || [20, 80, 20]);
    lookT = setTimeout(unlook, o.ms || 9000);
  }
  function unlook() { clearTimeout(lookT); document.body.classList.remove('qlook-on'); if (lookEl) { var e = lookEl; lookEl = null; e.classList.remove('on'); setTimeout(function () { e.remove(); }, 800); } }
  /* 一つのレンズで、ms たったら一度だけ問いを置く（レンズを替えたら取り消す） */
  function lookAfter(ms, text, o) { var id = curId; if (Array.isArray(text)) { var k = 'qlook:' + id, n = 0; try { n = +(localStorage.getItem(k) || 0); localStorage.setItem(k, (n + 1) % text.length); } catch (e) {} text = text[n % text.length]; }   /* 2026-12-10 外で確かめる問いは道具ごとに 2〜3 個から順に出し分け（端末の中だけ） */ var t = setTimeout(function () { if (curId === id) look(text, o); }, ms); return function () { clearTimeout(t); }; }
  g.QLens = { buzz: buzz, look: look, unlook: unlook, lookAfter: lookAfter, list: LIST, define: define, use: use, mountE: mountE, current: function () { return curId; }, preload: function (id) { var it = LIST.filter(function (x) { return x.id === id; })[0]; return it ? load(it.tool) : Promise.resolve(); }, base: function () { return base; }, setBase: function (b) { base = b; } };
})(window);
/* 道具どうしをつなぐ・場所の一言・耳で歩く（2026-11-29 本人）
   ・問いのあとに、碧が次の道具を一つすすめる（押すと移る）
   ・大宮（x/09）・川越（x/12）・渋谷（x/14）では、その場所で確かめた事実の一言を添える
   ・耳で歩く：問いを声で読み、振動のない端末（iPhone）では短い音で代わりにする。画面を見ずに使える */
(function (g) {
  'use strict';
  var Q = g.QLens; if (!Q || !Q.look || Q.__plus) return; Q.__plus = true;
  var NEXT = {
    'forest-hachi': ['m-oldmap', 'oldmap', '昔の地図', '花の的のつぎは、地図の目で、この森の水の通り道を'],
    'sight-bee': ['magnet-field', 'magnet', '地磁気', 'ミツバチは地磁気も感じるとされます。つぎは地磁気を'],
    'sight-papilio': ['sight-bee', 'sight', 'ミツバチ', 'アゲハのつぎは、赤が暗く見えるミツバチの目を'],
    'hear-bat': ['touch-forest', 'touch', '手ざわり', '耳のつぎは、指先で'],
    'touch-forest': ['m-kigo', 'kigo', '季語', '手ざわりのつぎは、季節の名で'],
    'touch-ground': ['hear-bat', 'hear', 'コウモリ', '指先のつぎは、聴こえない声を'],
    'magnet-field': ['m-civil', 'civil', '工学の目', '方位のつぎは、道をつくる人の目で'],
    'm-frame': ['language', 'language', 'ことば', '切り分け方のつぎは、ことばの区切りを'],
    'm-carve': ['language', 'language', 'ことば', '色の区切りのつぎは、ことばの区切りを'],
    'm-oldmap': ['m-civil', 'civil', '工学の目', '地図のつぎは、水の集まる所を'],
    'm-civil': ['magnet-field', 'magnet', '地磁気', '線と傾きのつぎは、見えない向きを'],
    'm-kigo': ['m-koyomi', 'koyomi', '暦', '季語のつぎは、五日ごとの暦を'],
    'm-koyomi': ['m-role', 'role', '立場の目', '暦のつぎは、ほかの人の目の向け方を'],
    'm-role': ['forest-hachi', 'sight', '生き物の目', '人の立場のつぎは、ミツバチの目を'],
    'language': ['m-carve', 'carve', '色と方位', 'ことばのつぎは、色の区切りを']
  };
  var P = location.pathname, PLACE = /\/x\/09\//.test(P) ? 'omiya' : /\/x\/12\//.test(P) ? 'kawagoe' : /\/x\/14\//.test(P) ? 'shibuya' : '';
  /* 場所の一言：確かめた事実だけ（氷川参道は約 2 km の並木道・川越一番街の蔵造り・渋谷川の上流は暗渠） */
  var HERE = {
    omiya: { _: '氷川参道は、さいたま新都心の近くから氷川神社まで、約 2 km の並木道です。', 'sight-bee': '参道の並木の下の草花で、花の真ん中を探してみて。', 'touch-ground': '参道のケヤキの樹皮に、手のひらで触れてみて。', 'magnet-field': '参道は、おおよそ南北に延びています。磁石の北と見くらべて。', 'hear-bat': '夕方の参道の上の空で、細かく曲がって飛ぶ影を探して。' },
    kawagoe: { _: '川越の一番街には、蔵造りの町家が並びます。', 'touch-ground': '蔵の厚い土の壁は、火事に備えたつくりです。触れられる所で、温度を確かめて。', 'sight-bee': '店先の鉢植えの花で、花の真ん中を探してみて。', 'hear-bat': 'アブラコウモリは、家の屋根のすき間などにもすみます。夕方の町の空を。' },
    shibuya: { _: '渋谷川の上流は、いまは地下を流れる暗渠です。', 'touch-ground': '足もとの舗装の下を、川が流れていた道もあります。地面の傾きを足の裏で。', 'hear-bat': 'アブラコウモリは、都市の建物のすき間にもすみます。夕方のビルの間の空を。', 'magnet-field': '鉄の多い街では、方位磁針の向きが乱れることがあります。建物から離れて確かめて。' }
  };
  var ear = false; try { ear = localStorage.getItem('qlens-ear') === '1'; } catch (e) { }
  var ac = null;
  function tone(n) {
    try { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); ac.resume && ac.resume();
      for (var i = 0; i < (n || 1); i++) { var t = ac.currentTime + i * .18, o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = 660; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(.12, t + .01); gn.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + .14); } } catch (e) { }
  }
  function speak(s) {
    try { var S = window.speechSynthesis; if (!S) return; S.cancel(); var u = new SpeechSynthesisUtterance(s); u.lang = 'ja-JP'; u.rate = .95; S.speak(u); } catch (e) { }
  }
  /* 振動：振動できない端末で「耳で歩く」のときは短い音で代わりにする */
  var buzz0 = Q.buzz;
  Q.buzz = function (p) { if (navigator.vibrate) return buzz0 && buzz0(p); if (ear) tone(Array.isArray(p) ? Math.ceil(p.length / 2) : 1); };
  function go(n) {
    Q.unlook && Q.unlook(); try { speechSynthesis.cancel(); } catch (e) { }
    if (g.QTools && g.QTools.pick) { g.QTools.pick(n[1]); return; }
    var b = document.querySelector('.qlens button[data-lens="' + n[0] + '"]'); if (b) b.click();
  }
  var look0 = Q.look;
  Q.look = function (text, o) {
    var id = Q.current(), here = HERE[PLACE], extra = here ? (here[id] || here._) : '', n = NEXT[id];
    if (n && !document.querySelector('.qlens button[data-lens="' + n[0] + '"]') && !(g.QTools && g.QTools.pick)) n = null;   // その道具に無いものはすすめない
    o = o || {}; if (!o.ms) o.ms = 15000;
    look0(extra ? text + '\n' + extra : text, o);
    var box = document.querySelector('.qlook'); if (!box) return;
    var p = box.querySelector('p'); p.style.whiteSpace = 'pre-line';
    var row = document.createElement('div'); row.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:0 16px';
    var bs = 'min-height:44px;padding:0 18px;border:1px solid rgba(170,226,236,.6);border-radius:22px;background:rgba(6,24,28,.6);color:#eef5f2;font:500 13px "Shippori Mincho","Hiragino Mincho ProN",serif';
    if (n) { var nb = document.createElement('button'); nb.type = 'button'; nb.style.cssText = bs; nb.textContent = '碧：' + n[3] + ' → ' + n[2]; nb.onclick = function (e) { e.stopPropagation(); go(n); }; row.appendChild(nb); }
    var eb = document.createElement('button'); eb.type = 'button'; eb.style.cssText = bs + ';opacity:.85'; eb.setAttribute('aria-pressed', String(ear)); eb.textContent = ear ? '耳で歩く：入' : '耳で歩く（声と音だけで）';
    eb.onclick = function (e) { e.stopPropagation(); ear = !ear; try { localStorage.setItem('qlens-ear', ear ? '1' : '0'); } catch (x) { } eb.textContent = ear ? '耳で歩く：入' : '耳で歩く（声と音だけで）'; eb.setAttribute('aria-pressed', String(ear)); if (ear) speak(p.firstChild.textContent); else try { speechSynthesis.cancel(); } catch (x) { } };
    row.appendChild(eb); box.appendChild(row);
    if (ear) { speak((p.firstChild.textContent || '') + (n ? '。つぎは、' + n[2] + '。' : '')); if (!navigator.vibrate) tone(2); }
  };
})(window);
