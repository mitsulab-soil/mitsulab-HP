/* qhud.js — 共通の HUD（gui_design.md §8）。線と数字だけ。板・光の点・にじみは使わない。
   window.QHUD.set({heading, x, z, eye, read:{名:値}})。渡した欄だけ出す。DOM は値が変わった時だけ・1 秒に 10 回まで。 */
const CSS = `
#qhud{position:fixed;inset:0;pointer-events:none;z-index:15;color:#bfeef6;font:11.5px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;text-shadow:0 0 2px #000,0 1px 3px rgba(0,0,0,.9);transition:opacity .2s}
#qhud.dim{opacity:.2}#qhud.off{display:none}
#qhud .br{position:absolute;width:14px;height:14px;border:0 solid rgba(191,238,246,.55)}
#qhud .tl{left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));border-left-width:1px;border-top-width:1px}
#qhud .tr{right:calc(10px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));border-right-width:1px;border-top-width:1px}
#qhud .bl{left:calc(10px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));border-left-width:1px;border-bottom-width:1px}
#qhud .bR{right:calc(10px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));border-right-width:1px;border-bottom-width:1px}
#qhud .cmp{position:absolute;left:30%;width:40%;top:104px;height:22px;overflow:hidden;border-top:1px solid rgba(191,238,246,.55);-webkit-mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent)}
#qhud .tape{position:absolute;top:0;left:50%;height:22px;will-change:transform}
#qhud .tk{position:absolute;top:0;width:1px;height:4px;background:rgba(191,238,246,.55)}#qhud .tk.m{height:7px}
#qhud .tl2{position:absolute;top:8px;transform:translateX(-50%);font-size:10.5px}
#qhud .ptr{position:absolute;left:50%;top:-1px;width:1px;height:10px;background:#bfeef6}
#qhud .deg{position:absolute;left:50%;top:128px;transform:translateX(-50%);font-size:10.5px}
#qhud .pos{position:absolute;left:calc(20px + env(safe-area-inset-left));top:96px;white-space:pre}
#qhud .rd{position:absolute;right:calc(20px + env(safe-area-inset-right));bottom:150px;text-align:right;white-space:pre}
@media(max-width:767px){body.wcard #qhud .pos{display:none}#qhud{font-size:11px}#qhud .cmp{left:auto;right:64px;width:50%;top:148px}#qhud .deg{left:auto;right:calc(64px + 25%);transform:translateX(50%);top:172px}#qhud .pos{top:auto;bottom:178px;max-width:120px}}
@media(min-width:768px){#qhud{font-size:14px;color:#d8f8ff;-webkit-text-stroke:3px rgba(0,8,12,.85);paint-order:stroke fill;text-shadow:0 0 2px #000,0 1px 4px rgba(0,0,0,.95)}#qhud .tl2,#qhud .deg{font-size:12.5px}#qhud .tk,#qhud .ptr{background:#d8f8ff}}
@media(max-height:430px){#qhud .cmp{top:6px}#qhud .deg,#qhud .rd{display:none}}
`;
const PX = 3; /* 1° あたりの px */
let root, tape, deg, pos, rd, last = 0, prev = {}, cur = {};
function init() {
  if (root) return; const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement("div"); root.id = "qhud"; root.setAttribute("aria-hidden", "true");
  root.innerHTML = '<i class="br tl"></i><i class="br tr"></i><i class="br bl"></i><i class="br bR"></i><div class="cmp"><div class="tape"></div><i class="ptr"></i></div><div class="deg"></div><div class="pos"></div><div class="rd"></div>';
  document.body.appendChild(root); tape = root.querySelector(".tape"); deg = root.querySelector(".deg"); pos = root.querySelector(".pos"); rd = root.querySelector(".rd");
  let h = ""; const L = { 0: "N", 90: "E", 180: "S", 270: "W" };
  for (let a = -360; a <= 720; a += 5) { const n = ((a % 360) + 360) % 360; h += `<i class="tk${n % 45 ? "" : " m"}" style="left:${a * PX}px"></i>`; if (L[n] !== undefined) h += `<span class="tl2" style="left:${a * PX}px">${L[n]}</span>`; else if (n % 45 === 0) h += `<span class="tl2" style="left:${a * PX}px;opacity:.7">${n}</span>`; }
  tape.innerHTML = h; cur = {}; prev = {};
}
function destroy() { root?.remove(); root = null; }
function set(v) { Object.assign(cur, v); const t = performance.now(); if (!root || t - last < 100) return; last = t; draw(); }
function draw() {
  const v = cur;
  if (v.heading !== undefined) { const hd = Math.round(((v.heading % 360) + 360) % 360); if (hd !== prev.h) { prev.h = hd; tape.style.transform = `translateX(${-hd * PX}px)`; deg.textContent = String(hd).padStart(3, "0") + "°"; } }
  if (v.x !== undefined) { const s = `世界 x ${v.x.toFixed(0)} m\n世界 z ${v.z.toFixed(0)} m` + (v.eye !== undefined ? `\n目の高さ ${v.eye.toFixed(1)} m` : ""); if (s !== prev.p) { prev.p = s; pos.textContent = s; } }
  const r = v.read ? Object.entries(v.read).map(([k, x]) => k + " " + x).join("\n") : ""; if (r !== prev.r) { prev.r = r; rd.textContent = r; }
}
function show(on) { root?.classList.toggle("off", !on); }
function dim(on) { root?.classList.toggle("dim", !!on); }
window.QHUD = { init, destroy, set, show, dim };
export default window.QHUD;
