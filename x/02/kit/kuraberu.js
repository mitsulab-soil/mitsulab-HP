/* © mitsulab. 一本の木を、四つの受けとり方で（2026-12-16）。
   同じ場所・同じ時に立つ同じ木を、人・ミツバチ・犬・機械の受けとり方で、同じ画面に並べて描く。
   名前は伏せて始める：押した画が広がり、だれの受けとり方かと、何で受けとるかが出る。四つ見たら、外で確かめる問いを一つ。
   色の置きかえは umwelt.js の LENS をそのまま使う（蜂＝紫外・青・緑の三色型 Peitsch 1992／犬＝二色型 Neitz 1989）。
   細かさ：ミツバチの個眼の間の角は、細かい所で約 1〜2 度（Land 1997 ほか）、犬は人の 1/3〜1/4（Miller & Murphy 1995）→ 画面の一度あたりの画素から、ぼかしの幅を決める（模式）。 */
import * as THREE from 'three';
const U = window.__um, R = U.renderer, G = U.G, mob = () => innerWidth < 700;
const P = [
  { id: 'hito', n: 'ひと', d: '赤・緑・青の、三つの色で受けとる。', blur: 0 },
  { id: 'hachi', n: 'ミツバチ', d: '紫外・青・緑で受けとる。赤は、ほとんど見えない。', blur: .42 },
  { id: 'inu', n: '犬', d: '色は、青と黄緑の二種類。木の根もとでは、鼻もはたらく。', blur: .035 },
  { id: 'kikai', n: '機械', d: '名前・確からしさ・温度で受けとる。名前のないものは、残らない。', blur: 0 },
];
const css = document.createElement('style'); css.textContent = `
#kbOpen{all:unset;position:fixed;z-index:6;box-sizing:border-box;display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 18px 0 14px;border-radius:22px;cursor:pointer;right:calc(20px + env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top));
 border:1px solid rgba(170,226,236,.6);color:#eef5f2;font:700 15px "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.04em;text-shadow:0 0 2px #000,0 1px 4px #000,0 0 12px #000,0 0 20px rgba(0,0,0,.8);touch-action:manipulation}
#kbOpen[hidden]{display:none}#kbOpen:active{transform:scale(.96)}#kbOpen:focus-visible,#kb button:focus-visible{outline:2px solid #bfe3f0;outline-offset:-4px}
#kbOpen i{display:grid;grid-template-columns:repeat(4,4px);gap:2px;height:16px}#kbOpen i b{border-radius:1px;background:#8fb27a}#kbOpen i b:nth-child(2){background:#d9b25c}#kbOpen i b:nth-child(3){background:#7f95c9}#kbOpen i b:nth-child(4){background:none;box-shadow:inset 0 0 0 1px #bfe9f4}
@media (max-width:699px){#kbOpen{right:auto;left:calc(16px + env(safe-area-inset-left));top:calc(70px + env(safe-area-inset-top))}}
#kb{position:fixed;inset:0;z-index:50;font-family:"Shippori Mincho","Hiragino Mincho ProN",serif;color:#fff;user-select:none;-webkit-user-select:none}
#kb[hidden]{display:none}
#kb .c{all:unset;position:absolute;box-sizing:border-box;cursor:pointer;overflow:hidden;touch-action:manipulation}
#kb .c span,#kb .q{text-shadow:0 1px 2px #000,0 0 4px #000,0 0 12px rgba(0,0,0,.95),0 0 26px rgba(0,0,0,.75)}
#kb .t{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(34px + env(safe-area-inset-bottom));width:calc(100% - 24px);max-width:440px;text-align:center}
#kb .t b{display:block;font-size:20px;font-weight:700;letter-spacing:.06em}#kb .t small{display:none;margin-top:6px;font-size:15px;line-height:1.75;font-weight:600;text-wrap:balance;word-break:auto-phrase}
#kb .on .t small{display:block}#kb .t em{font-style:normal;font-size:11px;font-weight:500;opacity:.85;margin-left:.6em;letter-spacing:.04em}
#kb .q{position:absolute;left:50%;transform:translateX(-50%);top:calc(26px + env(safe-area-inset-top));width:min(640px,calc(100% - 128px));text-align:center;margin:0;font-size:22px;line-height:1.7;font-weight:700;letter-spacing:.06em;pointer-events:none;text-wrap:balance;word-break:auto-phrase}
#kb .x{all:unset;position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top));width:44px;height:44px;border-radius:22px;border:1px solid rgba(220,240,240,.6);text-align:center;font:500 17px/44px sans-serif;cursor:pointer;text-shadow:0 0 3px #000,0 0 8px #000,0 0 14px #000;box-shadow:0 0 10px rgba(0,0,0,.5);box-sizing:border-box;line-height:42px}
#kb .m[hidden]{display:none}#kb .m{position:absolute;pointer-events:none;border:1px solid rgba(190,236,246,.75)}#kb .m span{position:absolute;left:0;bottom:calc(100% + 3px);white-space:nowrap;font-size:12px;font-weight:600;color:#cdeff6}#kb .m u{position:absolute;right:6px;top:62%;text-decoration:none;white-space:nowrap;font-size:12px;font-weight:600;color:#ffdca8;text-shadow:0 0 3px #000,0 0 8px #000}
body.kb-on #kb{display:block}
body.kb-on :is(#qgBar,#qgPop,.qs,.qt-badge,.qt-cmpf,header#top,#top,#guide,#where,#soto,#qwMapB,#kkWide,#kkQ,#kkCv,#kbOpen,#moveNote,#bodyControls,.qf-keep,.qlook,.qgui-top,#szAoi,#nzC,#away){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
@media (max-width:699px){#kb .q{font-size:18px;top:calc(18px + env(safe-area-inset-top));width:calc(100% - 124px)}#kb .t{bottom:14px;width:calc(100% - 12px)}#kb .t b{font-size:17px}#kb .t small{font-size:14px;line-height:1.65}#kb .c.low .t{bottom:calc(22px + env(safe-area-inset-bottom))}}`;
css.textContent += 'body.qlook-on #szAoi{opacity:0!important}';   /* 外への問いと、しばらくしての一言が重ならないように */
document.head.appendChild(css);
const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'kbOpen'; btn.innerHTML = '<i aria-hidden="true"><b></b><b></b><b></b><b></b></i>一本の木を、四つの目で';
document.body.appendChild(btn);
const root = document.createElement('div'); root.id = 'kb'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '一本の木を、四つの受けとり方で見くらべる');
root.innerHTML = P.map(p => `<button type="button" class="c" data-id="${p.id}" aria-label="だれの受けとり方か、押して確かめる"><span class="t"><b>？</b><small></small></span></button>`).join('') + '<p class="q" aria-live="polite"></p><button type="button" class="x" aria-label="森にもどる">✕</button>';
document.body.appendChild(root);
const cells = [...root.querySelectorAll('.c')], q = root.querySelector('.q');
const mk = document.createElement('div'); mk.className = 'm'; mk.setAttribute('aria-hidden', 'true'); mk.innerHTML = '<span>木 tree 0.94　模式</span><u>幹 18.9 °C 模式</u>'; cells[3].prepend(mk);

/* ---- どの木か：まわりが開けていて、足もとに花のある太い木。手前に別の幹が入らない向きから見る ---- */
let spot = null;
function flowers() { const L = U.FOREST.lists || {}, o = []; for (const k of ['lily', 'kanzou', 'kikyo', 'iris', 'nade', 'tora', 'utsubo', 'hotaru']) for (const it of L[k] || []) o.push([it.x, it.z, k]); return o; }
function find() {
  const T = U.FOREST.trunks, F = flowers(); let best = null;
  for (const [x, z, r] of T) {
    if (r < .2 || Math.hypot(x, z) > 18) continue;
    for (let a = 0; a < 24; a++) {
      const th = a / 24 * Math.PI * 2, D = 5.4, cx = x + Math.sin(th) * D, cz = z + Math.cos(th) * D, fx = -Math.sin(th), fz = -Math.cos(th); if (U.FOREST.blocked?.(cx, cz, .5)) continue;
      let s = Math.min(r, .42) * 6, bad = false;
      for (const [u, v, w] of T) { if (u === x && v === z) continue; const dx = u - cx, dz = v - cz, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f > -.4 && f < D + .5 && l < f * .34 + w + .25) { bad = true; break; } if (f > D && f < D + 7 && l < f * .16) s -= .7; }
      if (bad) continue;
      let n = 0; for (const [u, v, k] of F) { const dx = u - cx, dz = v - cz, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f > 2 && f < D + 1 && l < f * .2) n += /lily|kanzou|kikyo|iris/.test(k) ? 1 : .4; } s += Math.min(n, 5) * .8;
      if (U.FOREST.lightAt) s += U.FOREST.lightAt(x + Math.sin(th) * .6, z + Math.cos(th) * .6) * 1.5;
      if (!best || s > best.s) best = { s, x, z, r, th, D, n };
    }
  }
  return best;
}
/* ---- 四つの画を、一こまの中で描く ---- */
const cam = new THREE.PerspectiveCamera(50, 1, .1, 200);
let on = false, sel = -1, seen = new Set(), w = [1, 1, 1, 1], rect = [], R0 = null, mine = null, filter0 = '', asked = false, t0 = 0, nf = 0;
function layout(k) {   /* 押した画の列（行）を広く。k＝近づける割合 */
  const m = mob(), W = innerWidth, H = innerHeight, want = i => sel < 0 ? 1 : i === sel ? (m ? 3.2 : 4.2) : 1;
  for (let i = 0; i < 4; i++) w[i] += (want(i) - w[i]) * k;
  if (!m) { const s = w[0] + w[1] + w[2] + w[3]; let x = 0; rect = w.map(v => { const r = [x, 0, v / s * W, H]; x += v / s * W; return r; }); }
  else { const a = Math.max(w[0], w[2]), b = Math.max(w[1], w[3]), c = Math.max(w[0], w[1]), d = Math.max(w[2], w[3]), X = a / (a + b) * W, Y = c / (c + d) * H; rect = [[0, 0, X, Y], [X, 0, W - X, Y], [0, Y, X, H - Y], [X, Y, W - X, H - Y]]; }
}
function place() {
  cells.forEach((c, i) => { const [x, y, a, b] = rect[i], p = P[i], ppd = b / cam.fov; c.style.cssText = `left:${x}px;top:${y}px;width:${a + .5}px;height:${b + .5}px;` + (i % (mob() ? 2 : 4) ? 'border-left:1px solid rgba(244,236,214,.55);' : '') + (mob() && i > 1 ? 'border-top:1px solid rgba(244,236,214,.55);' : '');
    const f = (p.blur ? `blur(${Math.max(.6, p.blur * ppd).toFixed(1)}px)` : '') + (p.id === 'inu' ? ' contrast(1.12) brightness(1.17)' : ''); c.style.backdropFilter = c.style.webkitBackdropFilter = f || 'none'; c.classList.toggle('low', i > 1); });
  /* 機械の札：幹の枠 */
  const [, , a, b] = rect[3]; aim(a / b); const S = spot, pr = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * a, (1 - v.y) / 2 * b]; };
  const rx = Math.cos(S.th) * S.r * 1.5, rz = -Math.sin(S.th) * S.r * 1.5, p1 = pr(S.x - rx, 3.1, S.z - rz), p2 = pr(S.x + rx, 0, S.z + rz), L = Math.max(6, Math.min(p1[0], p2[0])), Rr = Math.min(a - 6, Math.max(p1[0], p2[0])), T = Math.max(mob() ? 70 : 150, p1[1]);
  mk.style.cssText = `left:${L}px;top:${T}px;width:${Rr - L}px;height:${Math.max(10, p2[1] - T)}px`; mk.hidden = a < 120 || b < 260;   /* せまい画では枠を出さない */
}
function aim(asp) { const S = spot, D = S.D; cam.fov = asp < .5 ? 56 : 52; cam.aspect = asp; cam.position.set(S.x + Math.sin(S.th) * D, 1.35, S.z + Math.cos(S.th) * D); cam.lookAt(S.x, 1.75, S.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
const smalls = () => { const N = U.nat || {}; return [...(N.butterflies || []), N.ageha, N.bee, N.mouse, ...(U.residents || []).filter(r => r.userData.kind !== 'tori')].filter(Boolean); };
const fru = new THREE.Frustum(), pv = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 1.3);
function draw(sc, one = -1) {
  const H = innerHeight, sm = smalls(), vis = sm.map(o => o.visible), sh = U.FOREST.shafts, sv = sh && sh.visible, au = R.shadowMap.autoUpdate, nu = R.shadowMap.needsUpdate, ui = U.camera.visible, ac = R.autoClear;
  U.camera.visible = false; R.setScissorTest(true); if (nf++ % 4) R.shadowMap.autoUpdate = false;   /* 影は 4 こまに一度 */
  const ao = window.__aoi?.aoi, av = ao && ao.visible, mw = sc.matrixWorldAutoUpdate;
  const m0 = G.uM.value.clone(), u0 = G.uUVw.value.clone(), d0 = G.uMode.value;
  rect.forEach(([x, y, a, b], i) => { if (one >= 0 && i !== one) return; const L = U.LENS[P[i].id]; G.uM.value.set(...L.m); G.uUVw.value.set(...L.uvw); G.uMode.value = 0; if (sh) sh.visible = P[i].id === 'hito' || P[i].id === 'inu';
    if (i === 3) sm.forEach(o => { o.visible = false; });
    aim(a / b); R.setViewport(x, H - y - b, a, b); R.setScissor(x, H - y - b, a, b); 
    if (av) { cam.updateMatrixWorld(); fru.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); ao.getWorldPosition(ball.center); ball.center.y += .8; ao.visible = fru.intersectsSphere(ball); }   /* 写らない碧は描かない */
    R0.call(R, sc, cam); R.shadowMap.autoUpdate = false; sc.matrixWorldAutoUpdate = false; });   /* 森の位置の計算は一こまに一度 */
  sc.matrixWorldAutoUpdate = mw; if (ao) ao.visible = av;
  G.uM.value.copy(m0); G.uUVw.value.copy(u0); G.uMode.value = d0; sm.forEach((o, i) => { o.visible = vis[i]; }); if (sh) sh.visible = sv; U.camera.visible = ui;
  R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); R.autoClear = ac;
}
function text() {
  cells.forEach((c, i) => { const p = P[i], k = seen.has(i); c.classList.toggle('on', i === sel); c.setAttribute('aria-pressed', String(i === sel)); if (k) c.setAttribute('aria-label', p.n + 'の受けとり方'); c.querySelector('b').innerHTML = k ? p.n + (i === sel && p.id !== 'hito' ? '<em>模式</em>' : '') : '？'; c.querySelector('small').textContent = k ? p.d : ''; });
  q.textContent = seen.size >= 4 && asked ? '外で、木を一本。いちばん先に目が行くのは、どこ？' : seen.size ? (seen.size >= 4 ? '同じ木。なぜ、こんなに違う？' : '同じ木。なぜ、違う？') : '同じ一本の木。だれの目？';
}
let raf = 0, at = 0;
/* 押す前の用意：木を選び、この向きから見える物を小さく一度だけ描いて、装置に送っておく（押してすぐ出るように） */
/* 先の用意は、碧がそろって、だれも触っていないときだけ（最初の一押しとぶつけない） */
let inp = performance.now(); for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove']) addEventListener(e, () => { inp = performance.now(); }, { passive: true, capture: true });
const calm = async () => { while (!on && (!window.__aoi?.aoi || document.hidden || performance.now() - inp < 2500)) await new Promise(r => setTimeout(r, 300)); };
async function ready() {
  await calm(); if (on || U.habitat !== 'forest') return; spot = spot || find(); if (!spot) return; const fr = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  try { aim(1.2); await R.compileAsync(U.forest, cam, U.scene); } catch (e) {}
  root.style.visibility = 'hidden'; root.hidden = false; root.offsetWidth; root.hidden = true; root.style.visibility = '';
  for (let i = 0; i < 4; i++) { await calm(); await fr(); if (on || U.habitat !== 'forest') return; layout(1); R0 = R.render; try { draw(U.scene, i); } catch (e) {} R.render(U.scene, U.camera); }   /* 同じこまの中で、すぐいつもの画に描き直す（画面には出ない） */
}
setTimeout(() => (window.requestIdleCallback || setTimeout)(ready, { timeout: 2000 }), 2600);
function tick(t) { if (!on) return; raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - (t0 || t)) / 1000); t0 = t; const b = w.slice(); layout(1 - Math.exp(-dt * 11)); if (w.some((v, i) => Math.abs(v - b[i]) > .0006)) place(); }
function open() {
  if (on) return; spot = spot || find(); if (!spot) return;
  window.QTools?.current?.() && window.QTools.pick(null); if (U.lens !== 'hito') U.setLens('hito', true); window.QLens?.unlook?.();
  on = true; sel = -1; seen = new Set(); asked = false; w = [1, 1, 1, 1]; t0 = 0; nf = 0; document.body.classList.add('kb-on'); root.hidden = false; layout(1); place(); text();
  R0 = R.render; mine = R.render = function (sc, ca) { if (on && ca === U.camera && !R.getRenderTarget()) return draw(sc); return R0.apply(R, arguments); };
  raf = requestAnimationFrame(tick); setTimeout(() => on && cells[0].focus({ preventScroll: true }), 120); try { navigator.vibrate?.(12); } catch (e) {}
}
function close() {
  if (!on) return; on = false; clearTimeout(at); cancelAnimationFrame(raf); if (R.render === mine) R.render = R0; document.body.classList.remove('kb-on'); root.hidden = true; btn.focus({ preventScroll: true });
}
cells.forEach((c, i) => c.addEventListener('click', () => { sel = sel === i ? -1 : i; if (sel === i) seen.add(i); text(); if (seen.size >= 4 && !asked) { clearTimeout(at); at = setTimeout(() => { asked = true; text(); }, 4200); } }));
root.querySelector('.x').onclick = close; btn.onclick = open;
addEventListener('keydown', e => { if (on && e.key === 'Escape') close(); }); addEventListener('resize', () => { if (on) { layout(1); place(); } });
root.addEventListener('pointerdown', e => e.stopPropagation());
const sync = () => { btn.hidden = !!window.QTools?.current?.() || U.lens === 'kikai' || U.habitat !== 'forest' || (U.chapter && U.chapter !== 'umwelt'); }; addEventListener('um:lens', () => setTimeout(sync, 0)); addEventListener('qtool:change', () => setTimeout(sync, 0)); sync(); setInterval(sync, 700);
window.__kb = { open, close, find, get spot() { return spot; }, set spot(v) { spot = v; if (on) place(); }, get on() { return on; } };
