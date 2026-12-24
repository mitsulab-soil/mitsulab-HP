/* © mitsulab. トップ：朝の氷川参道に、碧が立っている。蝶が来て、重ねた手の指にとまる。碧は目で追い、目を落とす。髪と裾に、枝と同じ風。
   はじめの一枚（img/aoi/aoi_ichi.webp）と足もとの影（aoi_kage.webp）は頁に置いてあり、読めしだい、同じ形のまま動きだす。道に伸びる体の影（aoi_michi_*.webp）は、ここで足す */
import { waku, SP } from './aoi-eizo.js?v=cho1224a';
import { Ikiru } from './aoi-ikiru.js?v=1224m';
const sec = document.getElementById('topAoi'), stick = document.querySelector('#sdHero .sd-stick'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (sec && stick) {
  const en = () => (document.documentElement.dataset.lang || document.documentElement.lang).startsWith('en'), im = stick.querySelector('.ta-im'), kg = stick.querySelector('.ta-kg'), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  window.__aoiOn = 1;
  /* 碧に声をかけると、景色への問いが一つ */
  const Q = [['光が揺れた。どの枝が動いた？', 'The light shifted. Which branch moved?'], ['葉ずれは、どこから聞こえる？', 'Where is the rustling coming from?'], ['木陰の形は、夕方どう変わる？', 'How will this shade look by evening?']];
  const b = document.createElement('button'), o = document.createElement('output'); b.className = 'aoi18'; b.type = 'button'; o.className = 'voice18'; o.setAttribute('aria-live', 'polite'); let n = -1, ot = 0; const na = () => b.setAttribute('aria-label', en() ? 'Speak to Aoi' : '碧に声をかける'); na(); sec.append(b, o); new MutationObserver(() => { na(); if (o.textContent) o.textContent = Q[n][+en()]; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  b.onclick = () => { E && E.mite(); n = (n + 1) % Q.length; o.textContent = Q[n][+en()]; o.classList.add('on'); clearTimeout(ot); ot = setTimeout(() => o.classList.remove('on'), 5200); };
  /* 続きへの矢印 */
  const next = document.createElement('a'); next.href = '#fsQv'; next.className = 'tsugi23'; const nt = () => { next.title = en() ? 'Read on' : '続きを読む'; next.setAttribute('aria-label', next.title); }; nt(); next.innerHTML = '<svg aria-hidden="true" width="27" height="32" viewBox="0 0 27 32" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><path d="M13.5 2v24M5 18l8.5 9 8.5-9"/></svg>'; sec.append(next);
  let E = null, mv = [0, 0, 0], last = ''; const oki = () => window.__aoiOki(mv), usure = () => 1 - ss(.16, .60, scrollY / innerHeight);
  function place() { const { x, y, s } = oki(), H = innerHeight, top = sec.getBoundingClientRect().top, y0 = y - 1.70 * s, t = `left:${x - .24 * s}px;top:${y0 - top}px;width:${.56 * s}px;height:${Math.min(1.70 * s, H - y0)}px;`; if (b._t !== t) { b._t = t; b.style.cssText = t; o.style.left = cl(x, innerWidth * (SP() ? .5 : .28), innerWidth * (SP() ? .5 : .74)) + 'px'; o.style.top = (y0 - top - 46) + 'px'; } }
  /* 足もとの木もれ日と、道に伸びる体の影。朝日は、右から低く差す。左・上・幅・高さは、足もとから 1 m を 1 として */
  const MI = { pc: [-3.7161, -1.2311, 5.5054, 1.7204], sp: [-1.6081, -1.2151, 2.2651, 1.6186] }; let mg = null, mk = '';
  async function nagai() { if (!kg) return; const k = SP() ? 'sp' : 'pc', { x, y, s } = window.__aoiOki(), m = MI[k]; if (k !== mk) { mk = k; const e = new Image(); e.className = 'ta-kg'; e.alt = ''; e.setAttribute('aria-hidden', 'true'); e.src = `img/aoi/aoi_michi_${k}.webp?v=1224m`; try { await e.decode(); } catch { return; } if (k !== mk) return; if (mg) mg.remove(); mg = e; e.style.opacity = 0; kg.after(e); last = ''; nagai(); e.animate([{ opacity: 0 }, { opacity: usure() }], { duration: RM ? 0 : 900, easing: 'ease-out' }); e.style.opacity = usure(); return; } if (mg) [['left', x + m[0] * s], ['top', y + m[1] * s], ['width', m[2] * s], ['height', m[3] * s]].forEach(([n, v]) => mg.style.setProperty(n, v.toFixed(2) + 'px', 'important')); }
  const kasa = () => { const a = usure(), z = String(E && E.drawn ? 0 : a); if (im && im.style.opacity !== z) im.style.opacity = z; if (kg) kg.style.opacity = a; if (mg) mg.style.opacity = a; if (E) { E.al = a; if (a <= .003) { E.tomeru(); E.paint(); } else if (!document.hidden) E.tsuzuku(); } };
  kasa(); place(); addEventListener('scroll', () => { kasa(); place(); }, { passive: true }); addEventListener('resize', () => { place(); nagai(); });
  if (!RM) (async () => { const e = new Ikiru(stick, 'aoi-cv', { oki }); if (!e.gl) return; e.cv.addEventListener('webglcontextlost', () => { e.tomeru(); e.gl = null; e.drawn = false; e.cv.style.visibility = 'hidden'; if (e.cc) e.cc.style.visibility = 'hidden'; kasa(); }); await e.yomu(); e.al = usure(); e.susumu(0); e.paint(); E = e; kasa(); stick.classList.add('ta-ugoku'); })().catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!E) return; if (document.hidden) E.tomeru(); else kasa(); });
  /* 背景の目が動いたら、同じだけずらす */
  const P = window.__uvAoi; window.__uvAoi = (D, dt) => { P && P(D, dt); const k = D.mv.map(v => v.toFixed(3)).join(); if (k === last) return; last = k; mv = D.mv.slice(); const p = window.__aoiOki(), q = oki(), z = q.s / p.s, t = `translate(${(q.x - p.x * 1).toFixed(1)}px,${(q.y - p.y).toFixed(1)}px) scale(${z.toFixed(4)})`; for (const e of [kg, im, mg]) if (e && !(e === im && E && E.drawn)) { const r = e === im ? [434, 1470] : e === mg ? MI[mk].map(v => -v * 879.5) : [900, 150], g = p.s / 879.5; e.style.transformOrigin = `${r[0] * g}px ${r[1] * g}px`; e.style.transform = t; } };
  nagai();
  /* 「ミツバチの目で、鳥居をくぐる」：鳥居の側から、見え方が替わっていく。替わりきる前に、参道の歩きへ */
  const a = sec.querySelector('a.ent1222');
  if (a) { a.addEventListener('click', e => { const u = window.__uv; if (!u || !u.view || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const w = waku(); u.dogu({ g: 1, x: w.cx - .03 * w.k, y: w.cy - .10 * w.k, R: Math.hypot(w.W, w.H) * 1.15, r0: 70, b: 150, mv: [0, 0, 1.1], now: 1, haya: 1 }); setTimeout(() => { location.href = a.href; }, 950); });
    addEventListener('pageshow', e => { if (e.persisted && window.__uv && window.__uv.dogu) window.__uv.dogu(null); }); }
}
