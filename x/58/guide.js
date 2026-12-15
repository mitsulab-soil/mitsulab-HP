/* 2026-12-15 本人「読むことと歩くことをつなぐ」：歩いている場所の Guide Book（x/69）のページへ一押しで。
   閉じると、同じ場所・同じ向きの 3D にそのまま戻る（島は読み直さない）。ガイドの「3D で歩く」を押すと、その場所へ降りて閉じる。
   z2 の島（?z2=1）で歩いているときだけ出す。碧の動き・歩きの部品には触らない（window.__walk の位置を読むだけ）。 */
(function init(n) {
  if (!/[?&]z2=1/.test(location.search)) return;
  const Z = window.__Z2; if (!Z || !Z.DISTRICTS) { if (n < 100) setTimeout(() => init(n + 1), 200); return; }
  /* 地区名（z2/world.js の DISTRICTS）→ ガイドのページ（x/69 の id と見出し） */
  const PG = { "岩山": ["shrine", "岩山"], "森": ["forest", "森と湖"], "湖": ["forest", "森と湖"], "町": ["town", "町"], "段丘": ["lab", "段丘"], "尾根": ["tower", "尾根"], "浜": ["beach", "浜"], "港": ["port", "港と岬"], "岬": ["port", "港と岬"] };
  const AT = { shrine: "iwaya" };   /* ガイドの頁 → 歩きの降り口（ガイドの「3D で歩く」と同じ） */
  const near = (x, z) => { let b = null, d = 1e9; for (const [n, dx, dz] of Z.DISTRICTS) { const k = Math.hypot(x - dx, z - dz); if (k < d && PG[n]) { d = k; b = PG[n]; } } return b; };
  const K = "-webkit-text-stroke:3px rgba(0,8,12,.85);paint-order:stroke fill;text-shadow:0 0 2px #000,0 1px 4px rgba(0,0,0,.95),0 0 12px rgba(0,8,12,.9)";
  const st = document.createElement("style");
  st.textContent = `#gBtn{position:fixed;z-index:32;right:16px;top:calc(env(safe-area-inset-top,0px) + 56px);display:none;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid rgba(170,226,236,.6);border-radius:999px;background:none;color:#fff8ea;font:600 14px/1 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.08em;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;${K}}
body.walk:not(.gOpen) #gBtn{display:inline-flex}#gBtn:active{transform:scale(.96)}#gBtn i{font-style:normal;color:#a9eef2}
@media (max-width:767px){#gBtn{right:68px;top:calc(env(safe-area-inset-top,0px) + 52px);font-size:13px;padding:0 12px;gap:6px;letter-spacing:.04em}}
#gBox{position:fixed;inset:0;z-index:90;display:none;flex-direction:column;background:#0b1316}body.gOpen #gBox{display:flex}
#gTop{flex:none;display:flex;justify-content:space-between;gap:12px;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 6px) 16px 6px;border-bottom:1px solid rgba(233,230,221,.14)}
#gTop span{color:#8d918f;font:400 12px/1.4 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.3em;white-space:nowrap}#gTop button{min-height:44px;padding:0 18px;border:1px solid rgba(143,227,234,.55);border-radius:999px;background:none;color:#8fe3ea;font:500 14.5px/1 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.08em;cursor:pointer;-webkit-tap-highlight-color:transparent}#gTop button:active{transform:scale(.96)}
#gFr{flex:1;width:100%;border:0;background:#0b1316}`;
  document.head.appendChild(st);
  const btn = Object.assign(document.createElement("button"), { id: "gBtn", type: "button" });
  const box = Object.assign(document.createElement("div"), { id: "gBox" }); box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "胡蝶島 Guide Book");
  box.innerHTML = `<div id="gTop"><span>胡蝶島 Guide Book</span><button type="button" id="gBack">3D にもどる <span aria-hidden="true">→</span></button></div>`;
  document.body.append(btn, box);
  let cur = null, fr = null;
  const W = () => window.__walk;
  const tick = () => { const w = W(); if (!w || !w.on || document.body.classList.contains("gOpen")) return; const p = near(w.x, w.z); if (p && p !== cur) { cur = p; btn.innerHTML = `${p[1]}のガイド <i aria-hidden="true">›</i>`; btn.setAttribute("aria-label", `${p[1]}のページを Guide Book で読む`); } };
  setInterval(tick, 400); tick();
  const go = id => { const f = fr.contentWindow; try { const e = f.document.getElementById(id); if (e) { e.scrollIntoView(); return; } } catch (_) {} try { f.location.hash = id; } catch (_) {} };
  const open = e => { const kb = e && e.detail === 0;   /* キーで押したときだけ、もどるのボタンへ（指やマウスでは枠を出さない） */
    tick(); if (!cur) return; const id = cur[0];
    { const R = window.__qw && window.__qw.R; if (R && !R.__gSkip) { const r0 = R.render; R.render = function (s, c) { if (document.body.classList.contains("gOpen")) return; return r0.call(this, s, c); }; R.__gSkip = 1; } }   /* 開いているあいだは、隠れた 3D を描かない（ガイドのスクロールを軽く・電池を減らさない） */
    document.body.classList.add("gOpen");   /* 押した瞬間に開く（中身は同じ所から読む） */
    if (!fr) { fr = Object.assign(document.createElement("iframe"), { id: "gFr", title: "胡蝶島 Guide Book", src: `/x/69/?in=58#${id}` }); box.appendChild(fr); fr.addEventListener("load", () => go(fr.dataset.id), { once: true }); }
    else go(id);
    fr.dataset.id = id; if (kb) document.getElementById("gBack").focus({ preventScroll: true });
  };
  const close = kb => { document.body.classList.remove("gOpen"); if (kb === true) btn.focus({ preventScroll: true }); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); };
  btn.addEventListener("click", open);
  document.getElementById("gBack").addEventListener("click", e => close(e.detail === 0));
  addEventListener("keydown", e => { if (!document.body.classList.contains("gOpen")) return; if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); close(true); } else if (!["Tab", "Enter", " "].includes(e.key)) e.stopImmediatePropagation(); }, true);   /* 読んでいるあいだ、キーで後ろの島を歩かせない・Esc で地図へ出ない */
  /* ガイドの「〇〇を 3D で歩く」：同じ場所なら閉じるだけ、ほかの場所ならそこへ降りて閉じる */
  addEventListener("message", e => {
    if (!fr || e.source !== fr.contentWindow || e.origin !== location.origin || !e.data) return; if (e.data.qg === "close") return close(true); if (e.data.qg !== "walk") return;
    const at = String(e.data.at || ""), here = cur && (AT[cur[0]] || cur[0]);
    close(); if (at && at !== here && window.__walkSpawn && window.__walkSpawn[at] && window.__walkEnter) window.__walkEnter(at);
  });
})(0);
