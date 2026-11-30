/* 一つの世界（x/58）から来た人に、戻る道を一つだけ出す（2026-11-30 r21）。
   x/58 の地図で「開く」を押すと sessionStorage に印が付く。その印がある間だけ、左上に「一つの世界へ戻る」。 */
(() => {
  let on = false; try { on = /[?&]from=world/.test(location.search) || sessionStorage.getItem("qw-from") === "1"; if (on) sessionStorage.setItem("qw-from", "1"); } catch (e) { on = /[?&]from=world/.test(location.search); }
  if (!on) return;
  const a = document.createElement("a"); a.href = "/x/58/"; a.textContent = "← 一つの世界へ戻る"; a.id = "qwBack";
  const st = document.createElement("style");
  st.textContent = `#qwBack{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:2147483000;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid rgba(255,226,168,.75);border-radius:22px;color:#ffe2a8;font:600 14px/1 "Shippori Mincho",serif;text-decoration:none;text-shadow:0 1px 3px #000;background:none;-webkit-backdrop-filter:none}
  @media (max-width:767px){#qwBack{top:calc(env(safe-area-inset-top,0px) + 10px);bottom:auto;left:auto;right:max(12px,env(safe-area-inset-right,0px));font-size:13px;min-height:40px}}`;
  const go = () => { document.head.appendChild(st); document.body.appendChild(a); };
  document.body ? go() : addEventListener("DOMContentLoaded", go);
})();
