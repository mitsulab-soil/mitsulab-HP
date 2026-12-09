/* stage.js ── 胡蝶島の館の中に入る（2026-12-08 本人）
   島を歩いて森羅博物館・寄席 胡蝶亭・Qualiaverse 研究所の前に着くと「入る」が出る。
   押すと、島の景色の上に作品の体験がそのまま開く（島は止めて軽くする・画面は飛ばない）。
   「島にもどる」（またはスマホの戻る・Esc）で、さっきの場所に立ったまま島へ戻る。
   作品アプリの URL・中身は変えない（埋め込むだけ）。座標・名前は index.html の FAC と walk.js の __walkSpawn を読む。 */
(function () {
  const F = window.FAC || {};
  const SITES = {
    hall: { n: F.museum || "森羅博物館", u: "https://mitsulab-soil.github.io/museum/", d: "絵の中の生き物が、額から抜け出す広間へ", cx: -6, cz: -25, r: 5 },
    yose: { n: F.yose || "寄席 胡蝶亭", u: "https://mitsulab-soil.github.io/aoi-shizen-rakugo/", d: "景色が噺になる、高座の前へ", cx: 7, cz: -15.5, r: 4 },
    lab: { n: F.lab || "Qualiaverse 研究所", u: "/x/61/", d: "受けとり方の記録が並ぶ、研究室へ", cx: -7.5, cz: -15.5, r: 4 }
  };
  const $ = id => document.getElementById(id);
  const css = document.createElement("style");
  css.textContent = `
#qsGo{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);transform:translate(-50%,8px);z-index:33;min-height:48px;padding:0 24px;border:1px solid #ffe2a8;border-radius:24px;background:none;color:#ffe9bd;font:600 15px "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.14em;white-space:nowrap;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;-webkit-text-stroke:3px rgba(0,10,14,.78);paint-order:stroke fill;text-shadow:0 1px 3px #000,0 0 12px rgba(0,10,14,.95);-webkit-tap-highlight-color:transparent}
#qsGo.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
body.qs #qsGo{display:none}
@media (max-width:767px){#qsGo{bottom:calc(env(safe-area-inset-bottom,0px) + 112px);font-size:14px;padding:0 20px;max-width:calc(100vw - 32px)}}
#qsStage{position:fixed;inset:0;z-index:60;display:none;background:rgba(6,20,24,.5);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);opacity:0;transition:opacity .6s ease,background-color .7s ease}
#qsStage.ready{background:#061418}
#qsStage.show{display:block}#qsStage.on{opacity:1}
#qsStage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#061418;opacity:0;transition:opacity .7s ease .1s}
#qsStage.ready iframe{opacity:1}
#qsName{position:absolute;left:0;right:0;top:36%;text-align:center;color:#f4efe2;font:500 20px/1.6 "Shippori Mincho",serif;letter-spacing:.3em;text-shadow:0 0 14px rgba(0,10,14,.9);transition:opacity .6s;pointer-events:none}
#qsName small{display:block;margin:10px auto 0;padding:0 24px;max-width:30em;font-size:13.5px;letter-spacing:.18em;opacity:.85;text-wrap:balance}
#qsStage.ready #qsName{opacity:0}
#qsBack{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:3;min-height:44px;min-width:44px;padding:0 16px;border:1px solid rgba(240,228,200,.7);border-radius:22px;background:rgba(4,22,26,.55);color:#f7f1e2;font:600 13.5px "Shippori Mincho",serif;letter-spacing:.1em;cursor:pointer;-webkit-text-stroke:2.5px rgba(0,10,14,.8);paint-order:stroke fill;text-shadow:0 1px 3px #000}
@media (max-width:767px){#qsBack{left:0;top:50%;transform:translateY(-50%);padding:0 14px 0 10px;border-radius:0 22px 22px 0;border-left:0;font-size:13px}}
@media (prefers-reduced-motion:reduce){#qsGo,#qsStage,#qsStage iframe,#qsName{transition:none}}`;
  document.head.appendChild(css);

  const go = Object.assign(document.createElement("button"), { id: "qsGo", type: "button" });
  document.body.appendChild(go);
  const stage = document.createElement("div"); stage.id = "qsStage"; stage.setAttribute("role", "dialog"); stage.setAttribute("aria-modal", "true");
  stage.innerHTML = '<div id="qsName"></div><button id="qsBack" type="button" aria-label="島にもどる">島にもどる</button>';
  document.body.appendChild(stage);
  const nameEl = $("qsName"), back = $("qsBack");

  let cur = null, frame = null, frameFor = null, open = 0, readyT = 0, preT = 0;
  const mobile = () => innerWidth < 768 || matchMedia("(pointer:coarse)").matches;

  function nearest() {
    const W = window.__walk, SPN = window.__walkSpawn;
    if (!W || !W.on || open || W.crossing) return null;
    let best = null, bd = 5.5;
    for (const k in SITES) {
      const s = SITES[k], sp = SPN && SPN[k];
      let d = Math.hypot(W.x - s.cx, W.z - s.cz) - s.r + 2;
      if (sp) d = Math.min(d, Math.hypot(W.x - sp.x, W.z - sp.z));
      if (W.atId === k && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 7) d -= 3.5; /* いま降りた館を先に */
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  }

  function mk(k) {
    if (frame && frameFor === k) return frame;
    kill();
    const u = new URL(SITES[k].u, location.href); u.searchParams.set("from", "world");
    const f = document.createElement("iframe");
    f.title = SITES[k].n; f.setAttribute("allow", "autoplay; fullscreen; accelerometer; gyroscope; microphone; camera; geolocation"); f.referrerPolicy = "origin";
    f.addEventListener("load", () => { f.__ld = 1; if (open) ready(); });
    f.src = u.href; frame = f; frameFor = k; stage.insertBefore(f, nameEl);
    return f;
  }
  function kill() { if (!frame) return; try { frame.src = "about:blank"; } catch (e) {} frame.remove(); frame = null; frameFor = null; }
  function ready() { clearTimeout(readyT); readyT = setTimeout(() => stage.classList.add("ready"), 250); }

  function enter() {
    if (!cur || open) return;
    const k = cur; open = 1;
    const f = mk(k); nameEl.innerHTML = "<span></span><small></small>"; nameEl.firstChild.textContent = SITES[k].n; nameEl.lastChild.textContent = SITES[k].d + "（読み込み中）";
    stage.classList.remove("ready"); stage.classList.add("show");
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("on")));
    document.body.classList.add("qs"); window.__qwHold = 1;
    try { history.pushState({ qs: k }, ""); } catch (e) {}
    if (f.__ld) ready(); else { clearTimeout(readyT); readyT = setTimeout(() => stage.classList.add("ready"), 3500); }
    go.classList.remove("on"); back.focus({ preventScroll: true });
    try { window.__walk.keys = {}; window.__walk.dest = null; } catch (e) {}
  }
  function leave(fromPop) {
    if (!open) return; open = 0; clearTimeout(readyT);
    stage.classList.remove("on", "ready"); window.__qwHold = 0; document.body.classList.remove("qs");
    setTimeout(() => { if (!open) { stage.classList.remove("show"); kill(); } }, 650);
    if (!fromPop) { try { if (history.state && history.state.qs) history.back(); } catch (e) {} }
  }
  go.addEventListener("click", e => { e.stopPropagation(); enter(); });
  back.addEventListener("click", e => { e.stopPropagation(); leave(); });
  addEventListener("popstate", () => { if (open) leave(1); });
  addEventListener("keydown", e => { if (e.key === "Escape" && open) leave(); }, true);
  addEventListener("message", e => { if (open && e.data && e.data.qw === "stage-close") leave(); });

  setInterval(() => {
    const k = nearest();
    if (k !== cur) {
      cur = k;
      if (k) { go.textContent = SITES[k].n + "に入る"; go.setAttribute("aria-label", SITES[k].n + "に入る"); }
    }
    const card = $("wCard");
    go.classList.toggle("on", !!k && !open && !(card && card.classList.contains("on")));
    /* 着いてから少し待って先読み＝押した直後に作品が出る（スマホは少し長く待つ）。読み込み中は島の景色が透けて残る */
    clearTimeout(preT);
    if (k && !open && frameFor !== k) preT = setTimeout(() => { if (cur === k && !open) mk(k); }, mobile() ? 2200 : 1500);
    if (!k && !open && frame) kill();
  }, 250);
})();
