/* さわれるグローブ：画面の言葉とボタン。© 2026 mitsulab. All rights reserved. */
import { MONO, SOTO, TENKYO } from "./bamen.js?v=1225e";
export function ui(hajimeru) {
  const $ = id => document.getElementById(id), B = document.body, mouse = matchMedia("(pointer:fine)").matches, q = new URLSearchParams(location.search), saisho = MONO.some(m => m.id === q.get("m")) ? q.get("m") : MONO[0].id;
  const yobi = $("yobi"), toi = $("toi"), kotae = $("kotae"), kotoba = [yobi, toi, kotae]; let A = null, ima = null, kesu = 0, fureta = false, saigo = false, dan = 0;   // saigo＝答えのあと。外へ、さそう
  // 言葉は、まん中に一つだけ出す
  const dasu = (el, s, ms = 0) => { clearTimeout(kesu); for (const e of kotoba) if (e !== el) e.classList.remove("on"); if (!el) return; el.hidden = false; el.textContent = s; void el.offsetWidth; el.classList.add("on"); if (ms) kesu = setTimeout(() => el.classList.remove("on"), ms); };
  $("retsu").innerHTML = MONO.map(m => `<button data-id="${m.id}" aria-pressed="false"><i style="background-image:url(te/p/t_${m.id}.webp)"></i>${m.na}</button>`).join("");
  const H = {
    deta() { $("c").classList.add("on"); dasu(yobi, mouse ? "うごかして、なぞる。押すと、深く。" : "指で、なぞる。"); },
    fureta() { fureta = true; B.classList.add("sawatta"); clearTimeout(kesu); kesu = setTimeout(() => { dasu(yobi, "なぞった一瞬が、一本の線になる。"); kesu = setTimeout(() => dasu(yobi, "ゆっくり。つぎは、はやく。", 4200), 4800); }, 900); },
    mono(m) { ima = m; saigo = false; dan = 0; document.querySelectorAll("#retsu button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === m.id)); if (A) { if (fureta) dasu(yobi, m.yobi, 3200); const u = new URL(location.href); m.id === MONO[0].id ? u.searchParams.delete("m") : u.searchParams.set("m", m.id); history.replaceState(null, "", u); } },
    dame() { dasu(yobi, "読みこめなかった。もう一度、えらんでください。", 4200); },
    toi(m, d) { if (m !== ima || saigo || kotae.classList.contains("on")) return; dan = d ? 0 : 1; dasu(toi, d ? m.dare : m.toi); },   // はじめに、ほかの生きもの。つぎに、面の問い
  };
  let app; try { app = hajimeru($("c"), H); } catch (e) { console.warn(e); location.replace("machi.html"); return; }   // この描き方が使えない端末は、まちの面の頁へ
  A = window.__glove = app; app.hajime(saisho).catch(() => { dasu(toi, "もう一度、ひらく"); toi.onclick = () => location.reload(); });   // 電波が切れていたとき
  toi.onclick = () => { if (saigo) return soto(); if (!dan) { dan = 1; const m = ima; app.akasu(); dasu(kotae, m.sore); kesu = setTimeout(() => m === ima && dasu(toi, m.toi), 6500); return; } if (ima.tsugi) return app.erabu(ima.tsugi); dasu(kotae, ima.kotae); saigo = true; kesu = setTimeout(() => dasu(toi, "外で、触れてみる"), 6500); };
  $("retsu").onclick = e => { const b = e.target.closest("button"); if (b) app.erabu(b.dataset.id); };
  const oto = $("oto"), okaku = () => oto.setAttribute("aria-pressed", String(app.otoOn)); if (!app.otoOk) oto.style.visibility = "hidden"; okaku(); oto.onclick = () => { app.oto(!app.otoOn); okaku(); };
  const me = $("me"), tojiru = on => { app.tojiru(on); B.classList.toggle("yami", on); me.setAttribute("aria-pressed", String(on)); me.querySelector("span").textContent = on ? "目を開ける" : "目を閉じる"; dasu(on ? yobi : null, "触れた所だけが、見えてくる。", 4200); }; me.onclick = () => tojiru(!app.yami);
  const menu = $("menu"), mb = $("menuB"), hiraku = on => { menu.hidden = !on; mb.setAttribute("aria-expanded", String(on)); mb.setAttribute("aria-label", on ? "メニューをとじる" : "メニューをひらく"); }; mb.onclick = () => hiraku(menu.hidden); $("c").addEventListener("pointerdown", () => hiraku(false));
  let modoru = null; const hako = (el, on, f) => { el.hidden = !on; if (on) { modoru = document.activeElement; f.focus({ preventScroll: true }); } else modoru?.focus?.({ preventScroll: true }); };
  const soto = () => { $("soto").querySelector("p").innerHTML = SOTO[ima.id].split("。").filter(Boolean).map(x => `<span>${x}。</span>`).join(""); hako($("soto"), true, $("modoru")); try { navigator.vibrate && navigator.vibrate([12, 80, 12]); } catch (_) { /* なし */ } };
  menu.onclick = e => { const m = e.target.dataset?.m; if (!m) return; hiraku(false);
    if (m === "soto") soto();
    if (m === "about") { $("tenkyo").innerHTML = TENKYO; hako($("about"), true, $("tojiru")); }
    if (m === "stl") { const r = app.katachi(), h = new TextEncoder().encode("mitsulab / surface you touched (STL, mm). (c) 2026 mitsulab. All rights reserved.".padEnd(80)).slice(0, 80), d = new Date(), z = n => String(n).padStart(2, "0"); new Uint8Array(r.buf, 0, 80).set(h); const a = document.createElement("a"), u = URL.createObjectURL(new Blob([r.buf], { type: "model/stl" })); a.href = u; a.download = `sawareru-glove_${r.id}_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.stl`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); dasu(yobi, "10 cm 四方の凹凸を、この端末に保存した。", 4200); } };
  $("modoru").onclick = () => hako($("soto"), false); $("tojiru").onclick = () => hako($("about"), false);
  addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "Escape") { if (!$("about").hidden) hako($("about"), false); else if (!$("soto").hidden) hako($("soto"), false); else hiraku(false); return; } if (!$("about").hidden || !$("soto").hidden) return; const i = MONO.indexOf(ima); if (e.key === "ArrowRight" || e.key === "ArrowLeft") { app.erabu(MONO[(i + (e.key === "ArrowRight" ? 1 : MONO.length - 1)) % MONO.length].id); e.preventDefault(); } else if (e.key === " " && document.activeElement === $("c")) { tojiru(!app.yami); e.preventDefault(); } });
}
