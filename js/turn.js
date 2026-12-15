/* © mitsulab. 立体の回転（Blender で描いた連続の画）を、指・マウスの位置に合わせて回す。ふだんはゆっくり左右に揺れる。町の目印と冒頭のロゴで使う（2026-12-15）
   <canvas data-turn="画" data-n="こま数" data-cols="列" data-cell="一こまの px"> */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, L = []; let mx = null, mt = -1e9, raf = 0;
  addEventListener('pointermove', e => { mx = e.clientX; mt = performance.now(); }, { passive: true });
  const near = new IntersectionObserver(es => es.forEach(e => { const o = L.find(q => q.c === e.target); if (!o) return; o.near = e.isIntersecting; if (e.isIntersecting) { if (!o.im) first(o); } else if (o.ok) { o.im.close(); o.im = null; o.ok = false; } }), { rootMargin: '900px 0px' });
  const on = new IntersectionObserver(es => { es.forEach(e => { const o = L.find(q => q.c === e.target); if (o) o.vis = e.isIntersecting; }); kick(); }, { rootMargin: '40px' });
  const first = o => { const t = document.getElementById('topAoi'); if (!t || o.vis || scrollY > innerHeight * .25 || t.querySelector('.ta-cv') || performance.now() > 9000) { if (!o.im) load(o); } else if (o.near) setTimeout(first, 250, o); };   // 冒頭の碧を先に読む
  async function load(o) { o.im = 1; try { const b = await (await fetch(o.c.dataset.turn)).blob(); o.im = await createImageBitmap(b); o.ok = true; draw(o); o.c.classList.add('on'); o.c.parentNode.classList.add('turn-on'); kick(); } catch (e) { } }   // 読めないときは、下の静止した画のまま
  function draw(o) { const { c, n, cols, cell } = o, f = Math.max(0, Math.min(n - 1, o.f)), i = Math.floor(f), k = f - i, w = Math.min(cell, Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 2))) || cell; if (c.width !== w) { c.width = c.height = w; } const x = o.x; x.clearRect(0, 0, w, w); const put = (j, a) => { x.globalAlpha = a; x.drawImage(o.im, (j % cols) * cell, Math.floor(j / cols) * cell, cell, cell, 0, 0, w, w); };
    if (k < .04 || i >= n - 1) put(i, 1); else { put(i, 1); x.globalCompositeOperation = 'source-atop'; put(i + 1, k); x.globalCompositeOperation = 'destination-over'; put(i + 1, k); x.globalCompositeOperation = 'source-over'; } x.globalAlpha = 1; }
  let last = 0;
  function tick(t) { raf = 0; let any = false; const dt = Math.min(.1, (t - last) / 1000); last = t;
    for (const o of L) { if (!o.vis || !o.ok) continue; any = !RM; const r = o.c.getBoundingClientRect(), cx = r.left + r.width / 2; let g = .5 + .30 * Math.sin(t / 1000 * .42 + o.ph); if (mx != null && t - mt < 2600) g = .5 + Math.max(-.5, Math.min(.5, (cx - mx) / (innerWidth * .45) * .5 * -1)); const f = g * (o.n - 1), p = o.f; o.f += (f - o.f) * (1 - Math.exp(-dt * 5)); if (Math.abs(o.f - p) > .012) draw(o); }
    if (any && !document.hidden) raf = requestAnimationFrame(tick); }
  const kick = () => { if (!raf && !document.hidden && L.some(o => o.vis && o.ok)) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  document.addEventListener('visibilitychange', kick);
  const init = () => document.querySelectorAll('canvas[data-turn]').forEach((c, i) => { const o = { c, x: c.getContext('2d'), n: +c.dataset.n, cols: +c.dataset.cols, cell: +c.dataset.cell, ph: i * 1.7, vis: false }; o.f = +c.dataset.f0 || 0; L.push(o); near.observe(c); on.observe(c); });
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
  /* 町：マウスを合わせると説明が重なる。スマホは一度目のタップで説明、説明の中の「歩く」で出かける */
  const Q = document.getElementById('qMap'); if (!Q) return; const T = [...Q.querySelectorAll('.qm-t')], sel = k => { Q.classList.toggle('sel', !!k); T.forEach(t => t.classList.toggle('on', t === k)); };
  let touch = false; Q.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
  T.forEach(t => { t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sel(t); }); t.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') sel(null); }); t.addEventListener('focusin', () => { if (!touch) sel(t); }); t.addEventListener('focusout', e => { if (!touch && !t.contains(e.relatedTarget)) sel(null); });
    t.querySelector('.qm-hit').addEventListener('click', e => { if (touch) { e.preventDefault(); sel(t.classList.contains('on') ? null : t); } }); });
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !e.target.closest('#qMap .qm-t')) sel(null); });
})();
