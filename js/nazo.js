/* nazo.js ── 『リードタイム・ゼロ』の一つの謎の手がかりと、碧との一つの旅（2026-12-15 B4・B5）
   事件：ある夏、胡蝶島の湖から蛍が消えた。島の記録のいちばん下には、いつも「不明」。
   手がかり＝島の記録が「測ったうえで捨てた」一行を、HP・島・道具・町に一つずつ置く（記録の言葉は小説の原稿のまま）。
   答え（なぜ消えたか）は書かない。どこも「なぜ？」で止め、旅の終わりは外で確かめる問い。
   旅の並びは下の ST だけで決める（島 x/58・町は、読む 1 行を足したら ST に足す）。
   使い方：HP は index.html の #nzHp（本文）を読むだけ。道具・島・町は <script src="/js/nazo.js" data-nazo="mori" defer></script>。
   進みは端末の中（localStorage nazo.v1）だけ。個人の情報は取らない。押した反応は DOM だけ（重い処理なし）。 */
(function () {
  "use strict";
  var me = document.currentScript, here = (me && me.dataset.nazo) || "hp";
  var K = "nazo.v1", st = { f: {}, tabi: 0 };
  try { var o = JSON.parse(localStorage.getItem(K) || "{}"); if (o && typeof o === "object") { st.f = o.f || {}; st.tabi = o.tabi || 0; } } catch (e) { }
  function save() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) { } }
  if (/[?&]nazo=1/.test(location.search)) { st.tabi = 1; save(); }

  /* 旅の並び（HP → 島 → 道具 → 町）。いま読みこんでいる所だけを並べる */
  var ST = [
    { id: "hp", url: "/" },
    { id: "mori", url: "/x/02/?nazo=1", go: "森の花の記録へ" }
  ];
  var idx = -1; for (var i = 0; i < ST.length; i++) if (ST[i].id === here) idx = i;
  var next = idx >= 0 && idx < ST.length - 1 ? ST[idx + 1] : null;
  /* 旅の終わりの、外で確かめる問い（いちばん後ろの段で出す） */
  var SOTO = "帰り道、花を一つ。見えない模様があるとしたら、誰のため？";

  var SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.6 6.2A7 7 0 1 0 17.8 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M16.3 15.9 20 19.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="11" r="1.6" fill="currentColor"/></svg>';
  function dots() {
    var s = ""; for (var i = 0; i < ST.length; i++) s += '<i class="' + (st.f[ST[i].id] ? "on" : "") + '"></i>';
    return '<span class="nz-dots" aria-label="見つけた印 ' + ST.filter(function (x) { return st.f[x.id]; }).length + " / " + ST.length + '">' + s + "</span>";
  }

  /* ── HP：執筆の段の下の「夏の記録」。印を押すと一行と、碧との旅の入口 ── */
  if (here === "hp") {
    var hp = document.getElementById("nzHp"); if (!hp) return;
    var b = hp.querySelector(".nz-in"), r = document.getElementById("nzHpR");
    if (!b || !r) return;
    b.addEventListener("click", function () {
      var open = r.hidden; r.hidden = !open; b.setAttribute("aria-expanded", open ? "true" : "false");
      hp.classList.toggle("nz-open", open);
      if (open) { st.f.hp = 1; save(); }
    });
    var a = r.querySelector("a"); if (a) a.addEventListener("click", function () { st.tabi = 1; save(); });
    return;
  }

  /* ── 道具・島・町：上の真ん中に、記録の札一枚 ── */
  var P = {
    mori: {
      k: "森の花の記録", v: "表示に影響なし",
      ask: "碧　人の目には、ただの花。", btn: "ミツバチの目で見る",
      seen: "碧　……この模様は、記録にない。",
      found: "測られたうえで、捨てられていた。",
      ready: function () { var u = window.__um, bt = document.getElementById("boot"); return !!(u && u.chapter === "umwelt" && (!bt || bt.hidden)); },
      hit: function () { var u = window.__um; return !!(u && u.lens === "hachi"); },
      off: function () { var u = window.__um; return !!(u && u.lens === "kikai"); },
      act: function () { var u = window.__um; if (u && u.setLens) u.setLens("hachi"); }
    }
  }[here];
  if (!P) return;

  var css = document.createElement("style");
  css.textContent =
    "#nzC{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translate(-50%,-6px);z-index:40;width:min(420px,calc(100vw - 40px));box-sizing:border-box;text-align:center;color:#eef3ef;font:500 14px/1.6 'Shippori Mincho','Hiragino Mincho ProN',serif;letter-spacing:.04em;-webkit-text-stroke:3px rgba(0,12,16,.72);paint-order:stroke fill;text-shadow:0 0 10px rgba(0,8,12,.75);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s}" +
    "#nzC.on{opacity:1;transform:translate(-50%,0)}#nzC.on button{pointer-events:auto}" +
    "#nzC .k{margin:0;font-size:12.5px;letter-spacing:.14em;color:#e2ebe6}" +
    "#nzC .v{margin:2px 0 0;font-size:16px;color:#f4f8f5;display:flex;align-items:center;justify-content:center;gap:4px}" +
    "#nzC .v s{text-decoration:none}" +
    "#nzC .in{all:unset;box-sizing:border-box;width:44px;height:44px;display:none;align-items:center;justify-content:center;color:#8fdcea;cursor:pointer;border-radius:50%;border:1px solid rgba(143,220,234,.85);margin-left:8px}" +
    "#nzC.hit .in{display:inline-flex;animation:nzP 1.6s ease-out 1}" +
    "#nzC svg{-webkit-text-stroke:0}#nzC .in svg{width:24px;height:24px;filter:drop-shadow(0 0 3px rgba(0,0,0,.9))}" +
    "#nzC .in:focus-visible,#nzC .go:focus-visible{outline:2px solid #bfe3f0;outline-offset:2px}" +
    "@keyframes nzP{0%{transform:scale(.6);opacity:0}40%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}" +
    "#nzC .a{margin:4px 0 0;color:#f3e7c4}" +
    "#nzC .go{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;margin-top:2px;border-bottom:1px solid rgba(170,226,236,.7);color:#bfeaf2;cursor:pointer;font:500 14px/1.4 'Shippori Mincho','Hiragino Mincho ProN',serif;letter-spacing:.06em}" +
    "#nzC .go:active,#nzC .in:active{transform:scale(.96)}" +
    "#nzC .x{all:unset;position:absolute;right:-8px;top:-6px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#cfdcd6;font:16px/1 sans-serif;cursor:pointer}" +
    "#nzC .nz-dots{display:inline-flex;gap:6px;margin-left:8px;vertical-align:middle}#nzC .nz-dots i{width:6px;height:6px;border-radius:50%;border:1px solid #8fdcea;box-sizing:border-box}#nzC .nz-dots i.on{background:#8fdcea}" +
    "#nzC .r[hidden],#nzC .a[hidden],#nzC .go[hidden]{display:none}" +
    "@media (max-width:767px){#nzC{top:calc(env(safe-area-inset-top,0px) + 66px);width:calc(100vw - 120px);font-size:15px}#nzC .v{font-size:17px}#nzC.found .v{display:none}#nzC.found{line-height:1.35}#nzC.found .a{margin-top:2px}#nzC.found .go{align-items:flex-start;padding-top:4px}#nzC .x{right:-4px;top:-8px}}" +
    "@media (min-width:768px){#nzC{top:calc(env(safe-area-inset-top,0px) + 14px);width:560px;font-size:17px}#nzC .k{font-size:14px}#nzC .v{font-size:20px}#nzC .go{font-size:17px}}" +
    /* スマホ：札が出ているあいだ、題のボタンは印だけに畳む（字が重ならない） */
    "@media (max-width:767px){body:has(#nzC.on) #kbOpen{font-size:0;gap:0;padding:0 11px;min-width:44px}}" +
    "body.kes-ar #nzC,body.kur #nzC{display:none}";
  document.head.appendChild(css);

  var c = document.createElement("div"); c.id = "nzC"; c.setAttribute("role", "region"); c.setAttribute("aria-label", "記録の札");
  c.innerHTML = '<button class="x" type="button" aria-label="閉じる">×</button>' +
    '<p class="k">' + P.k + '<span class="dt">' + dots() + "</span></p>" +
    '<p class="v"><s>「' + P.v + '」</s><button class="in" type="button" aria-label="印" aria-expanded="false">' + SVG + "</button></p>" +
    '<p class="a"></p>' +
    '<div class="r" hidden><p class="a f"></p><p class="a d"></p><button class="go" type="button"></button></div>';
  var shown = 0, closed = 0, wasHit = false;
  var $ = function (s) { return c.querySelector(s); };
  var line = $(".v + .a"), rv = $(".r"), go = $(".go");

  var pre = document.createElement("button"); pre.className = "go pre"; pre.type = "button"; pre.textContent = P.btn;
  var forced = false;
  pre.addEventListener("click", function () { forced = true; paint(); requestAnimationFrame(function () { setTimeout(P.act, 0); });   /* 先に字を変え、重い目の切り替えは次のこまで（押して 0.1 秒以内） */ });
  c.insertBefore(pre, rv);
  /* 見つける前：記録の一行と碧の一言。旅で来た人には「ミツバチの目で見る」を一つだけ */
  function paint() {
    var h = P.hit() || forced;
    c.classList.toggle("hit", h);
    if (rv.hidden) { line.hidden = false; line.textContent = h ? P.seen : P.ask; }
    else line.hidden = true;
    pre.hidden = !(st.tabi && !h && rv.hidden);
  }

  function reveal() {
    st.f[here] = 1; save();
    rv.hidden = false; paint();
    $(".in").setAttribute("aria-expanded", "true");
    c.classList.add("found"); $(".f").textContent = P.found;
    $(".dt").innerHTML = dots(); $(".d").textContent = "";
    if (st.tabi && next) { go.hidden = false; go.textContent = next.go + " →"; go.onclick = function () { location.href = next.url; }; }
    else if (st.tabi || ST.every(function (x) { return st.f[x.id]; })) { go.hidden = false; go.textContent = "閉じて、外で確かめる"; $(".d").textContent = SOTO; go.onclick = end; }
    else { go.hidden = false; go.textContent = "はじまりの手がかりへ →"; go.onclick = function () { location.href = "/mitsulab/files/leadtime.html"; }; }
  }
  $(".in").addEventListener("click", function () { if (rv.hidden) reveal(); else { rv.hidden = true; c.classList.remove("found"); $(".in").setAttribute("aria-expanded", "false"); paint(); } });
  $(".x").addEventListener("click", end);
  function end() { c.classList.remove("on"); closed = 1; st.tabi = 0; save(); }   /* 旅はここまで。次に来たときは、自分で見つけるまで出さない */

  function tick() {
    if (closed || !P.ready()) return;
    c.style.visibility = P.off && P.off() ? "hidden" : "";   /* 上の中央をほかの問いが使う目のあいだは譲る */
    var h = P.hit();
    if (!c.parentNode) document.body.appendChild(c);
    /* 旅で来た人にはすぐ、そうでない人には「ミツバチの目」に替えたときだけ出す */
    if (forced && h) forced = false;
    if (!shown && (st.tabi || h)) { shown = 1; paint(); requestAnimationFrame(function () { c.classList.add("on"); }); }
    else if (shown && h !== wasHit) paint();
    wasHit = h;
  }
  setInterval(tick, 250); tick();
})();
