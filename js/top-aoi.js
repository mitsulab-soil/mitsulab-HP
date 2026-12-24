/* © mitsulab. トップ：朝の氷川参道に、碧が立っている。蝶が来て、碧が気づき、上げた人さし指にとまる。そのあとは、翅をゆっくり開いて閉じる。髪と裾に、枝と同じ風。
   はじめの一枚（img/aoi/asa.webp）は頁に置いてあり、読めしだい、同じ形のまま動きだす */
import { Eizo, waku, SP, AV } from './aoi-eizo.js?v=cho1224a';
const sec = document.getElementById('topAoi'), stick = document.querySelector('#sdHero .sd-stick'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (sec && stick) {
  const en = () => (document.documentElement.dataset.lang || document.documentElement.lang).startsWith('en'), im = stick.querySelector('.ta-im'), kg = stick.querySelector('.ta-kg'), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  window.__aoiOn = 1;
  /* 碧に声をかけると、景色への問いが一つ */
  const Q = [['光が揺れた。どの枝が動いた？', 'The light shifted. Which branch moved?'], ['葉ずれは、どこから聞こえる？', 'Where is the rustling coming from?'], ['木陰の形は、夕方どう変わる？', 'How will this shade look by evening?']];
  const b = document.createElement('button'), o = document.createElement('output'); b.className = 'aoi18'; b.type = 'button'; o.className = 'voice18'; o.setAttribute('aria-live', 'polite'); let n = -1, ot = 0; const na = () => b.setAttribute('aria-label', en() ? 'Speak to Aoi' : '碧に声をかける'); na(); sec.append(b, o); new MutationObserver(() => { na(); if (o.textContent) o.textContent = Q[n][+en()]; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  b.onclick = () => { n = (n + 1) % Q.length; o.textContent = Q[n][+en()]; o.classList.add('on'); clearTimeout(ot); ot = setTimeout(() => o.classList.remove('on'), 5200); };
  /* 続きへの矢印 */
  const next = document.createElement('a'); next.href = '#fsQv'; next.className = 'tsugi23'; const nt = () => { next.title = en() ? 'Read on' : '続きを読む'; next.setAttribute('aria-label', next.title); }; nt(); next.innerHTML = '<svg aria-hidden="true" width="27" height="32" viewBox="0 0 27 32" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><path d="M13.5 2v24M5 18l8.5 9 8.5-9"/></svg>'; sec.append(next);
  let E = null, J = null; const NA = SP() ? 'img/aoi/asa_sp' : 'img/aoi/asa', SH = () => SP() ? -.205 : 0;   /* スマホでは、少し左に立つ */
  const usure = () => 1 - ss(.16, .60, scrollY / innerHeight);
  function place() { if (!J) return; const e = E || (E = Object.create(Eizo.prototype)); e.J = J; e.shift = SH(); const [rx, y, rw, h, q] = Eizo.prototype.rect.call(e), [ha, hb] = J.hito || [0, J.w], x = rx + rw * ha / J.w, w = rw * (hb - ha) / J.w, top = sec.getBoundingClientRect().top, t = `left:${x + w * .22}px;top:${y - top}px;width:${w * .56}px;height:${Math.min(h, innerHeight - y)}px;`; if (b._t !== t) { b._t = t; b.style.cssText = t; o.style.left = (SP() ? q.W * .5 : cl(x + w * .5, q.W * .28, q.W * .74)) + 'px'; o.style.top = (y - top - 46) + 'px'; } }
  const kasa = () => { const a = usure(), z = String(E && E.drawn ? 0 : a); if (im && im.style.opacity !== z) im.style.opacity = z; if (kg) kg.style.opacity = a; if (E && E.gl) { E.al = a; E.shift = SH(); if (a <= .003) E.tomeru(); else if (!document.hidden) E.tsuzuku(); } };
  kasa(); addEventListener('scroll', kasa, { passive: true });
  fetch(NA + '.json' + AV).then(r => { if (!r.ok) throw new Error('asa'); return r.json(); }).then(j => { J = j; last = ''; place(); addEventListener('resize', place); addEventListener('scroll', place, { passive: true }); kasa();
    if (RM || (navigator.connection || {}).saveData) return;
    const go = async () => { const e = new Eizo(stick, 'aoi-cv'); if (!e.gl) return; e.cv.addEventListener('webglcontextlost', () => { e.tomeru(); e.gl = null; e.drawn = false; e.cv.style.visibility = 'hidden'; kasa(); }); e.J = j; e.shift = SH(); e.al = usure(); E = e; await e.nagasu(NA); const s = () => { if (!e.drawn) return requestAnimationFrame(s); kasa(); stick.classList.add('ta-ugoku'); }; s(); };
    go().catch(() => { }); }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!E || !E.gl) return; if (document.hidden) E.tomeru(); else kasa(); });
  /* 背景の目が動いたら、同じだけずらす */
  let last = ''; const P = window.__uvAoi; window.__uvAoi = (D, dt) => { P && P(D, dt); const k = D.mv.map(v => v.toFixed(3)).join(); if (k === last) return; last = k; if (E && E.gl) E.paint(); if (J) { const w = waku(), z = J.D, m = D.mv, t = `translate(${((-m[0] / z + m[0] / w.piv) * w.f).toFixed(1)}px,${((m[1] / z - m[1] / w.piv) * w.f).toFixed(1)}px) scale(${(1 / (1 - m[2] / z)).toFixed(4)})`; if (kg) kg.style.transform = t; if (im && !(E && E.drawn)) im.style.transform = t; } };
  /* 「ミツバチの目で、鳥居をくぐる」：鳥居の側から、見え方が替わっていく。替わりきる前に、参道の歩きへ */
  const a = sec.querySelector('a.ent1222');
  if (a) { a.addEventListener('click', e => { const u = window.__uv; if (!u || !u.view || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const w = waku(); u.dogu({ g: 1, x: w.cx - .03 * w.k, y: w.cy - .10 * w.k, R: Math.hypot(w.W, w.H) * 1.15, r0: 70, b: 150, mv: [0, 0, 1.1], now: 1, haya: 1 }); setTimeout(() => { location.href = a.href; }, 950); });
    addEventListener('pageshow', e => { if (e.persisted && window.__uv && window.__uv.dogu) window.__uv.dogu(null); }); }
}
