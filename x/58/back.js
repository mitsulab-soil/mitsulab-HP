/* いつも手に持つ地図（2026-11-30 本人「川越・渋谷・研究所などでも、常に全体の地図を手に持っていて、どこへも移動できるように」）
   一つの世界から入る道具のどこでも、画面の端に小さな「地図」。押すと夢島と現島の全体の地図が重なって開き、場所を押すとそこへ移る。
   開け閉めは重ねるだけなので、今の道具の状態は消えない。画は x/58 の地図を上から写したもの（tex/worldmap.webp）。 */
(() => {
  const here = location.pathname.replace(/index\.html$/, "");
  const P = [
    ["はじまりの森", .186, .305, "/x/58/?at=forest"], ["はじまりの町", .34, .43, "/x/58/?at=town"], ["館", .436, .212, "/x/58/?at=hall"], ["浜辺", .279, .706, "/x/58/?at=beach"],
    ["大宮", .779, .344, "/x/09/"], ["川越", .902, .25, "/x/12/"], ["渋谷", .854, .529, "/x/14/"], ["いつもの街", .696, .695, "/x/39/"], ["研究所", .47, .27, "/x/61/"],
  ];
  const st = document.createElement("style");
  st.textContent = `#qwMapB{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:2147483000;width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,226,168,.8);background:none;color:#ffe2a8;font:600 12px/1 "Shippori Mincho",serif;text-shadow:0 0 3px #000,0 1px 4px #000;cursor:pointer;padding:0}
#qwMapB svg{display:block;margin:0 auto 1px;width:20px;height:20px;filter:drop-shadow(0 1px 2px #000)}
#qwMap{position:fixed;inset:0;z-index:2147483001;display:none;align-items:center;justify-content:center;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
#qwMap.on{display:flex}#qwMap .m{position:relative;width:min(92vw,860px);aspect-ratio:860/520}#qwMap img{width:100%;height:100%;display:block;border-radius:10px}
#qwMap a{position:absolute;transform:translate(-50%,-50%);min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center;padding:0 6px;color:#f4f0e6;font:600 13px/1.2 "Shippori Mincho",serif;text-decoration:none;text-shadow:0 0 3px #000,0 0 3px #000,0 1px 5px #000;white-space:nowrap}
#qwMap a::before{content:"";width:9px;height:9px;border-radius:50%;background:#ffe2a8;box-shadow:0 0 0 2px rgba(0,0,0,.5);margin-right:5px;flex:none}
#qwMap a.here{color:#ffe2a8}#qwMap .x{position:absolute;right:max(10px,env(safe-area-inset-right,0px));top:calc(env(safe-area-inset-top,0px) + 10px);width:48px;height:48px;border:0;background:none;color:#f4f0e6;font:300 30px/1 serif;text-shadow:0 1px 4px #000;cursor:pointer}
#qwMap .t{position:absolute;left:0;right:0;top:-34px;text-align:center;color:#f4f0e6;font:600 14px "Shippori Mincho",serif;text-shadow:0 1px 4px #000}
@media (max-width:767px){#qwMap a{font-size:11px;padding:0 2px}#qwMapB{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 64px);left:auto;right:max(10px,env(safe-area-inset-right,0px))}}`;
  const b = document.createElement("button"); b.id = "qwMapB"; b.type = "button"; b.setAttribute("aria-label", "全体の地図をひらく");
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffe2a8" stroke-width="1.6"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>地図';
  const ov = document.createElement("div"); ov.id = "qwMap"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "全体の地図");
  ov.innerHTML = '<div class="m"><div class="t">夢島・現島　行きたい場所を押す</div><img alt="夢島と現島の地図" src="/x/58/tex/worldmap.webp" loading="lazy"></div><button class="x" type="button" aria-label="地図をとじる">×</button>';
  const m = ov.querySelector(".m");
  for (const [n, x, y, u] of P) { const a = document.createElement("a"); a.href = u; a.textContent = n; a.style.left = x * 100 + "%"; a.style.top = y * 100 + "%"; if (u.split("?")[0] === here && !u.includes("?")) a.className = "here"; m.appendChild(a); }
  const close = () => ov.classList.remove("on");
  b.onclick = e => { e.stopPropagation(); ov.classList.add("on"); };
  ov.onclick = e => { if (e.target === ov || e.target.classList.contains("x")) close(); };
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  const go = () => { document.head.appendChild(st); document.body.append(b, ov); };
  document.body ? go() : addEventListener("DOMContentLoaded", go);
})();
