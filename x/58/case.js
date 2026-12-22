/* case.js ── 胡蝶島の一つの謎「記録室の頁の、白い所」（2026-12-09 本人「一つの謎でつなぐ」）
   筋：Qualiaverse 研究所 2 階の記録室に、人の目だけで書かれた『氷川参道の頁』がある。頁には白い所が六つ。
       島のあちこち（博物館・寄席・港・研究所・町）に、初代の付箋が一枚ずつ。道具を持って近づくと見つかり、白の意味が一つ分かる。
       五つそろっても答えは出ない＝「なぜ、初代は書き足さずに舟で沖へ出たのか」で止める。六つ目の白は島の外＝実際の参道（Qualia Quest）で確かめる。
   決まり：「いま分かっていること」は研究にもとづく事実（模式）だけ。付箋と頁は島の記録（物語）。二つを同じ文に混ぜない。
   進みは端末の中（localStorage qw-case1）だけ。個人の情報は取らない。 */
(function () {
  const F = window.FAC || {}, LAB = F.lab || "Qualiaverse 研究所";
  /* 手がかり：場所・必要な道具・白の名前・いま分かっていること（事実）・初代の付箋（島の記録） */
  const CL = [
    { id: "iro", n: "色", at: "hall", cx: -6, cz: -25, r: 12, tools: ["sight-bee", "sight-papilio"], tn: "いきものメガネ", hint: "額の中の花は、ミツバチの目にはどう見える？",
      fact: "ミツバチは紫外・青・緑の三つの色を受けとるとされ、花の中心に、紫外で濃く見える模様をもつ種がある（模式）。人の目の三つとは並びがずれている。",
      note: "額の脇に、細い付箋が一枚。初代の字で「頁の白、一つ目。色。」" },
    { id: "koe", n: "声", at: "yose", cx: 7, cz: -15.5, r: 11, tools: ["hear-bat"], tn: "ききみみヘッドホン", hint: "この噺の舞台には、人に聴こえない声がいる？",
      fact: "コウモリは、自分が出した超音波の反響で、まわりの形や虫の位置を受けとる（反響定位）。その声は人に聴こえない高さで、ここでは聴こえる高さに移した模式。",
      note: "幕の裏の釘に付箋。「二つ目。声。」" },
    { id: "muki", n: "向き", at: "port", cx: 12.5, cz: -.5, r: 9, tools: ["magnet-field"], tn: "さわれるグローブ", hint: "この桟橋の先に、見えない向きの手がかりはある？",
      fact: "渡り鳥が地磁気を向きの手がかりにしているという研究がある。仕組みは、まだ研究が続いている。",
      note: "杭に結んだ荷札。「三つ目。向き。積むとき、だれの受けとりかを書くこと。」" },
    { id: "toki", n: "時間", at: "lab", cx: -7.5, cz: -15.5, r: 10, tools: ["time-fly", "time-turtle"], tn: "ときのダイヤル", hint: "この戸口の動きは、ハエにはどんな速さに見える？",
      fact: "ハエの目は人よりずっとこまかく時間を刻むとされる（模式）。人には一瞬の動きも、ゆっくり見えるらしい。オサガメの目は逆に粗く刻む（模式）。",
      note: "戸口の石の下に付箋。「四つ目。時間。」" },
    { id: "na", n: "名", at: "town", cx: -6, cz: 6, r: 13, tools: ["m-frame"], tn: "なりきりぼうし", hint: "この通りの色や名前は、言葉でどう切り分けられている？",
      fact: "同じ色の並びでも、どこで名前を切り分けるかは、言葉や土地や時代で違う。道の名にも、昔の川や地形が残ることがある。",
      note: "道しるべの裏に付箋。「五つ目。名前。」" }
  ];
  const KEY = "qw-case1";
  let st = { f: {}, intro: 0, done: 0 }; try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const $ = id => document.getElementById(id);
  const nFound = () => CL.filter(c => st.f[c.id]).length;

  const css = document.createElement("style");
  css.textContent = `
#csHud{position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 74px);z-index:30;display:none;min-height:44px;padding:0 10px;border:0;background:none;color:#efe9dc;font:600 12px/1.4 "Shippori Mincho",serif;letter-spacing:.08em;text-align:left;cursor:pointer;-webkit-text-stroke:3px rgba(0,10,14,.78);paint-order:stroke fill;text-shadow:0 0 2px #000,0 1px 3px rgba(0,0,0,.9),0 0 10px rgba(0,8,12,.8)}
body.walk #csHud{display:block}body.qs #csHud,body.cs #csHud{display:none}
@media (max-width:767px){#csHud .cx{display:none}}
#csHud b{color:#e8cf96;font-weight:600}
@media (max-width:767px){#csHud{top:calc(env(safe-area-inset-top,0px) + 56px);left:6px}}
#csToast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 120px);transform:translate(-50%,8px);z-index:34;width:min(440px,calc(100vw - 40px));box-sizing:border-box;padding:6px 4px;color:#f6f0e2;font:500 14.5px/1.8 "Shippori Mincho",serif;letter-spacing:.05em;text-align:left;opacity:0;pointer-events:none;transition:opacity .5s,transform .5s;-webkit-text-stroke:3px rgba(0,10,14,.8);paint-order:stroke fill;text-shadow:0 1px 3px #000,0 0 12px rgba(0,10,14,.95),0 0 22px rgba(0,8,12,.8)}
#csToast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto;cursor:pointer}@media (min-width:900px){#csToast{left:32px;top:auto;bottom:170px;transform:translateY(8px)}#csToast.on{transform:none}}
#csToast .k{display:block;color:#ffe2a8;font-size:12.5px;letter-spacing:.22em;font-weight:600;margin-bottom:2px}
#csToast .n{display:block;color:#ffe9bd}
#csToast .f{display:block;margin-top:4px}
#csToast .q{display:block;margin-top:6px;color:#bfeef6}
@media (max-width:767px){#csToast{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 250px);font-size:14px}body:has(#wkAct.on) #csToast{bottom:calc(env(safe-area-inset-bottom,0px) + 344px)}}@media (max-width:767px) and (max-height:700px){body:has(#wkAct.on) #csToast{display:none}}   /* 12-22 研究所：入口のボタン三つに文が重なった＝ボタンの上へ */   /* 12-10 スマホで手がかりの文字が上の問いと碧に重なった＝下の帯とボタンの上へ */
body.qs #csToast,body.cs #csToast{display:none}
#csGo{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 180px);transform:translate(-50%,8px);z-index:33;min-height:44px;padding:0 22px;border:1px solid rgba(240,228,200,.7);border-radius:22px;background:none;color:#f7f1e2;font:600 14px "Shippori Mincho",serif;letter-spacing:.14em;white-space:nowrap;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;-webkit-text-stroke:3px rgba(0,10,14,.78);paint-order:stroke fill;text-shadow:0 1px 3px #000,0 0 12px rgba(0,10,14,.95)}
#csGo.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
body.qs #csGo,body.cs #csGo{display:none}
@media (max-width:767px){#csGo{bottom:calc(env(safe-area-inset-bottom,0px) + 170px);font-size:13.5px}}
#csSheet{position:fixed;inset:0;z-index:58;display:none;background:#051216;color:#f1ede2;font:500 15px/1.9 "Shippori Mincho","Hiragino Mincho ProN",serif;overflow-y:auto;-webkit-overflow-scrolling:touch;opacity:0;transition:opacity .45s}
#csSheet.show{display:block}#csSheet.on{opacity:1}
#csSheet .in{width:min(520px,calc(100vw - 40px));margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 64px) 0 calc(env(safe-area-inset-bottom,0px) + 56px);box-sizing:border-box}
#csSheet h2{margin:0 0 4px;font-size:20px;font-weight:500;letter-spacing:.18em;color:#ffe9bd}
#csSheet .sub{margin:0 0 18px;color:#bfeef6;font-size:13px;letter-spacing:.12em}
#csSheet .pg{margin:0 0 18px;padding:0;list-style:none}
#csSheet .pg li{display:flex;gap:12px;align-items:baseline;padding:9px 0;border-bottom:1px solid rgba(240,228,200,.16)}
#csSheet .pg .no{flex:0 0 auto;width:3.4em;color:#ffe2a8;font-size:13px;letter-spacing:.1em}
#csSheet .pg .tx{flex:1 1 auto;min-width:0}
#csSheet .pg .blank{color:rgba(246,240,226,.55);letter-spacing:.3em}
#csSheet .pg .nt{display:block;color:#ffe9bd}
#csSheet .pg .ft{display:block;margin-top:2px;font-size:13.5px;color:#d9e6e4;line-height:1.75}
#csSheet .pg .ht{display:block;margin-top:2px;font-size:13px;color:#bfeef6}
#csSheet p{margin:0 0 12px}
#csSheet .why{margin-top:16px;color:#ffe9bd;font-size:16.5px;line-height:1.9}
#csSheet .out{margin-top:20px;display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border:1px solid #ffe2a8;border-radius:24px;color:#ffe9bd;text-decoration:none;letter-spacing:.12em;font-weight:600}
#csBack{position:fixed;z-index:59;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 8px);min-height:44px;padding:0 18px;border:1px solid rgba(240,228,200,.7);border-radius:22px;background:rgba(4,22,26,.7);color:#f7f1e2;font:600 13.5px "Shippori Mincho",serif;letter-spacing:.1em;cursor:pointer;display:none}
body.cs #csBack{display:block}
@media (prefers-reduced-motion:reduce){#csToast,#csGo,#csSheet{transition:none}}`;
  document.head.appendChild(css);

  const hud = Object.assign(document.createElement("button"), { id: "csHud", type: "button" });
  const toast = Object.assign(document.createElement("div"), { id: "csToast" }); toast.setAttribute("role", "status");
  const go = Object.assign(document.createElement("button"), { id: "csGo", type: "button", textContent: "記録室の頁を見る" });
  const sheet = Object.assign(document.createElement("div"), { id: "csSheet" }); sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
  const back = Object.assign(document.createElement("button"), { id: "csBack", type: "button", textContent: "島にもどる" });
  document.body.append(hud, toast, go, sheet, back);

  function hudUp() { hud.innerHTML = `手がかり <b>${nFound()}</b> / ${CL.length}<span class="cx">　記録室の頁</span>`; hud.setAttribute("aria-label", "記録室の頁を開く（手がかり " + nFound() + " / " + CL.length + "）"); }
  hudUp();

  let tT = 0;
  function say(html, ms) { clearTimeout(tT); toast.innerHTML = html; toast.classList.add("on"); tT = setTimeout(() => toast.classList.remove("on"), ms || 11000); }
  toast.addEventListener("click", () => { toast.classList.remove("on"); });

  const qdone = () => { try { const d = JSON.parse(localStorage.getItem("hq") || "null"); return !!(d && d.cur === "end"); } catch (e) { return false; } };   /* 12-09 参道の Quest を終えた端末だけ、六つ目が読める */
  function render() {
    const n = nFound(), all = n === CL.length;
    const rows = CL.map((c, i) => st.f[c.id]
      ? `<li><span class="no">白 ${"①②③④⑤"[i]}</span><span class="tx"><span class="nt">${c.note}</span><span class="ft">いま分かっていること：${c.fact}</span></span></li>`
      : `<li><span class="no">白 ${"①②③④⑤"[i]}</span><span class="tx"><span class="blank">（白）</span><span class="ht">${c.hint}　道具＝${c.tn}</span></span></li>`).join("")
      + (qdone() ? `<li><span class="no">白 ⑥</span><span class="tx"><span class="nt">世界は、受けとり方の数だけある。</span><span class="ft">いま分かっていること：参道で、あなたの目が書き足した一行。</span></span></li>`
        : `<li><span class="no">白 ⑥</span><span class="tx"><span class="blank">（白）</span><span class="ht">島の中には、手がかりがない。</span></span></li>`);
    sheet.innerHTML = `<div class="in"><h2>記録室 ── 参道の頁</h2><p class="sub">${LAB} 2 階・人の目だけで書かれた、氷川参道の頁</p>
<p>百年かけて、人の目で写し、整えられてきた頁。ところどころ、白く空いている。白は、書けなかった所の印だ。</p><p>島のあちこちに、初代の付箋が一枚ずつ。道具を持って、近づいてみて。</p>
<ul class="pg">${rows}</ul>`
      + (all ? `<p class="why">五つの白は、人の目だけでは書けなかった所だった。では、初代は、なぜそれを書き足さずに、舟で沖へ出たのだろう。<br>答えは、頁のどこにも書かれていない。</p><p>${qdone() ? "六つ目の白は、島の外で、あなたが書き足した。" : "六つ目の白だけは、島の外にある。"}</p>`
        : `<p class="sub">あと ${CL.length - n} つ。見つかるたびに、白が一つ読める。</p>`)
      + `<a class="out" href="/x/65/" target="_blank" rel="noopener">実際の参道で、六つ目を確かめる ›</a>`
      + `<p class="sub" style="margin-top:14px">氷川参道・約 90 分。画面を閉じて、実物を見る探究（Qualia Quest ── 記録の空白）。</p></div>`;
  }
  let open = 0;
  function openSheet() { if (open) return; open = 1; render(); document.body.classList.add("cs"); window.__qwHold = 1; sheet.classList.add("show"); toast.classList.remove("on"); requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add("on"))); try { window.__walk.keys = {}; window.__walk.dest = null; } catch (e) { } back.focus({ preventScroll: true }); }
  function closeSheet() { if (!open) return; open = 0; sheet.classList.remove("on"); document.body.classList.remove("cs"); if (!document.body.classList.contains("qs")) window.__qwHold = 0; setTimeout(() => { if (!open) sheet.classList.remove("show"); }, 480); }
  hud.addEventListener("click", e => { e.stopPropagation(); openSheet(); });
  go.addEventListener("click", e => { e.stopPropagation(); openSheet(); });
  back.addEventListener("click", e => { e.stopPropagation(); closeSheet(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && open) closeSheet(); }, true);

  let tool = "none"; addEventListener("qw-tool", e => { tool = (e.detail && e.detail.id) || "none"; });
  const hinted = {};
  let dwell = { k: "", t: 0 };

  function find(c) {
    st.f[c.id] = 1; save(); hudUp();
    const n = nFound(), i = CL.indexOf(c);
    if (n === CL.length) {
      st.done = 1; save();
      say(`<span class="k">手がかり ${n} ／ ${CL.length} ── ${c.n}</span><span class="n">${c.note}</span><span class="f">いま分かっていること：${c.fact}</span><span class="q">五つの白がそろった。……なぜ、初代は書き足さなかったのだろう。記録室の頁へ。</span>`, 15000);
    } else {
      say(`<span class="k">手がかり ${n} ／ ${CL.length} ── ${c.n}</span><span class="n">${c.note}</span><span class="f">いま分かっていること：${c.fact}</span>`, 13000);
    }
    try { navigator.vibrate && navigator.vibrate(30); } catch (e) { }
  }

  function tick() {
    const W = window.__walk;
    if (!W || !W.on || open || document.body.classList.contains("qs")) { go.classList.remove("on"); return; }
    /* 研究所の近く：記録室の頁へ */
    const lab = CL[3], dl = Math.hypot(W.x - lab.cx, W.z - lab.cz), sp = window.__walkSpawn && window.__walkSpawn.lab, ds = sp ? Math.hypot(W.x - sp.x, W.z - sp.z) : 99;
    const nearLab = dl < 6.5 || ds < 5, card = $("wCard");
    go.classList.toggle("on", nearLab && !(card && card.classList.contains("on")));
    /* いちばん近い場所 */
    let best = null, bd = 1e9;
    for (const c of CL) { const d = Math.hypot(W.x - c.cx, W.z - c.cz); if (d < c.r && d - c.r < bd) { bd = d - c.r; best = c; } }
    if (!st.intro && nearLab) { st.intro = 1; save(); say(`<span class="k">記録室の頁</span><span class="n">人の目だけで書かれた頁に、白い所が六つ。</span><span class="f">付箋は館や港のそばに。道具を持って歩いてみて。</span>`, 9000); }
    if (!best) { dwell = { k: "", t: 0 }; return; }
    const hit = CL.find(c => !st.f[c.id] && c.tools.includes(tool) && Math.hypot(W.x - c.cx, W.z - c.cz) < c.r);
    if (hit) { find(hit); return; }
    if (st.f[best.id]) return;
    if (dwell.k !== best.id) dwell = { k: best.id, t: performance.now() };
    if (!hinted[best.id] && performance.now() - dwell.t > 3500 && st.intro && !toast.classList.contains("on")) { hinted[best.id] = 1; say(`<span class="k">ここに、手がかりがある</span><span class="q">${best.hint}</span><span class="f">下の「${best.tn}」を身につけて、ぐるりと見回してみて。</span>`, 9000); }
  }
  setInterval(tick, 400);
  window.__case = { CL, st, find: id => { const c = CL.find(x => x.id === id); c && find(c); }, open: openSheet, reset: () => { st.f = {}; st.intro = 0; st.done = 0; save(); hudUp(); } };
})();
