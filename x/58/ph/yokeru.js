// 言葉の欄が碧に重なる所（桟橋の上など、碧が画面のまん中に寄る所）では、欄を空の側（題の下）へ上げる。スマホの並べ方と同じ形。窓が低くて碧の頭にかかるときだけ、左へよける。共用の並べ方（app.css・app.js）は変えない
const $ = q => document.querySelector(q), say = $('#say'), fr = $('#fr'), ctl = $('#ctl'), hint = $('#hint'), RM = matchMedia('(prefers-reduced-motion:reduce)').matches, SORA = 84;
const st = document.createElement('style'); st.textContent = `#say,#hint{translate:var(--yoke,0px) 0}#say.sora,#hint.sora{top:calc(max(10px,env(safe-area-inset-top)) + ${SORA - 10}px)}#say.sora #ctl{margin-top:auto}#menu:not([hidden])~#say.sora #fr{visibility:hidden}`; document.head.append(st);
const NOW = new Map(); let y0 = 0;
function set(e, v) {   // v＝0 いつもの所、1 空の側、負の数 左へよける幅
  const o = NOW.get(e) || { v: 0, t: -1e4 }, t = performance.now(); if (v === o.v || v < 0 && o.v < 0 && Math.abs(v - o.v) < 9 || t - o.t < 500) return; NOW.set(e, { v, t });
  const f = e === say ? fr : e, go = () => { e.classList.toggle('sora', v === 1); e.style.setProperty('--yoke', (v < 0 ? v : 0) + 'px'); };
  if (RM || !f.offsetWidth || document.hidden) go(); else f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90 }).onfinish = () => { go(); f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170 }); };
}
function okidoko(e, w, h, ue, shita) {   // いつもの所に置いたときの欄〔幅 w・高さ h・上の端 ue・下の端 shita〕が、碧に重なるか
  const p = window.__ph?.api?.ao?.()?.s?.scr; if (innerWidth <= 760 || innerHeight <= 520) return 0; if (!p) return NOW.get(e)?.v || 0;
  const c = (p.x + 1) / 2 * innerWidth, k = (p.y1 - p.y0) / 2 * innerHeight, s = k * .42 + (NOW.get(e)?.v ? 22 : 12), t = (1 - p.y1) / 2 * innerHeight - (window.__ph?.S?.tool || document.querySelector('#tools [aria-pressed=true]') ? k * .5 : 0), b = (1 - p.y0) / 2 * innerHeight, L = (innerWidth - w) / 2, R = L + w;   // s＝こびっとの体の半分と、すきま。道具を頭の上に持つときは、その分も空ける（もどるときは少し広く見て、行ったり来たりさせない）
  if (R < c - s || L > c + s || shita < t || ue > b) return 0;
  return SORA + h + 8 < t || c - k * .12 > R || c + k * .12 < L ? 1 : Math.round(Math.min(0, Math.max(c - s - R, 20 - L)));
}
if (say && fr) setInterval(() => {
  if (document.hidden) return; const y = window.__ph?.yaw || 0, ugoku = Math.abs(y - y0) > .002; y0 = y; if (ugoku) return;   // 見回しているあいだは、動かさない
  const b = innerHeight - parseFloat(getComputedStyle(say).bottom), h = fr.offsetHeight || 68, n = ctl?.offsetHeight ? ctl.offsetHeight + 8 : 0; set(say, okidoko(say, fr.offsetWidth || 300, h, b - n - h, b - n));
  if (hint && !hint.classList.contains('off')) set(hint, okidoko(hint, hint.offsetWidth, hint.offsetHeight, innerHeight * .6, innerHeight * .6 + hint.offsetHeight));
}, 120);
// 景色の中の言葉（#koto）：話す子が画面の下の方にいる時、下の札の子たちに重なる。札の列の上の端まで、上げる
{ let K = null, W = null, d0 = 0, ue = 0, uT = 0, ji = '', nobi = 0; setInterval(() => {
  if (document.hidden) return; K ||= $('#koto'); if (!K) return; const t = performance.now(), y = parseFloat(K.style.transform.split(',')[1]);
  if (t - uT > 400) { uT = t; let a = 1e9; for (const b of document.querySelectorAll('#dogu .fu:not([data-s=koe]):not(.kakure):not(.kie)')) { const r = b.getBoundingClientRect(); if (r.height > 40) a = Math.min(a, r.top); } ue = a; }
  const d = y > ue ? Math.round(ue - y) : 0; if (d !== d0) K.style.translate = `0 ${d0 = d}px`;
  // 右の歩くボタンに字がかかる時は、線をのばして、字だけを上へ。つぎの言葉まで、下げない
  const p = K.lastChild; if (!K.classList.contains('on')) { ji = ''; return; } if (p.textContent !== ji) { ji = p.textContent; if (nobi) { nobi = 0; K.style.removeProperty('--h'); } }
  const w = (W ||= $('#walk'))?.getBoundingClientRect(), q = p.getBoundingClientRect(); if (!w?.width || q.right < w.left - 4 || q.left > w.right || q.bottom < w.top || q.top > w.bottom) return;
  const n = Math.ceil(q.bottom - w.top + 6); if (q.top - n > 88) K.style.setProperty('--h', parseFloat(getComputedStyle(K).getPropertyValue('--h')) + n + 'px'), nobi = 1;
}, 50); }

