/* © mitsulab. Qualiaverse の図：六つの活動が一つの輪で巡り、まんなかで知覚 P・意味 M・関係 R の三つの環が組み合う（2026-12-23 本人「6つのものと3つのものをグラフィカルに統合して」）
   一枚の画布に、輪・三つの環・つながりの光をまとめて描く。見えている間だけ動く。 */
(() => {
  const root = document.getElementById('qv23'); if (!root) return;
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), out = document.querySelector('#qv23c output'), acts = [...root.querySelectorAll('.qa23')], rings = [...root.querySelectorAll('.qr23')];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, en = () => document.documentElement.lang.startsWith('en'), T = Math.PI * 2, COL = [[126, 226, 224], [238, 198, 132], [186, 172, 250]];
  let W, H, D, on = false, raf = 0, last = 0, t = 0, a = -1, r = -1, w = [1, 1, 1], turn = 0, px = null;
  // 活動 → 主に受けもつ環（P=0 M=1 R=2）
  const TO = acts.map(b => +b.dataset.r), base = out.innerHTML;
  const geo = () => { W = root.clientWidth; H = root.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; draw(); };
  const orbit = k => { const q = acts[k]; return [q.offsetLeft, q.offsetTop]; };
  // 三つの環：中心を少しずらし、互いの内と外をくぐる（奥行きで前後が入れ替わる）
  const S = () => Math.min(W * (W < 520 ? .235 : .19), H * .255);
  function ring(k, u, v) {
    const s = S(), f = -Math.PI / 2 + k * T / 3, c = s * .5, R = s * .86, b = s * .115 * (1 + .28 * Math.sin(3 * u + k)), q = u + t * .1;
    const rr = R + b * Math.cos(v + 2 * u), x0 = rr * Math.cos(q), y0 = rr * Math.sin(q), z = b * Math.sin(v + 2 * u) + s * .3 * Math.cos(3 * (q - f));
    const yaw = turn + .16 * Math.sin(t * .23), x = Math.cos(f) * c + x0, y = Math.sin(f) * c + y0, X = x * Math.cos(yaw) - z * Math.sin(yaw), Z = z * Math.cos(yaw) + x * Math.sin(yaw), p = 1 + Z / (s * 9);
    return [W / 2 + X * p, H * CY + y * p, Z / s];
  }
  let CY = .5;
  function draw() {
    if (!W) return; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    const O = acts.map((_, k) => orbit(k)); CY = (Math.min(...O.map(p => p[1])) + Math.max(...O.map(p => p[1]))) / 2 / H; const s = S(), cx = W / 2, cy = H * CY;
    // 輪：六つの活動を順に結ぶ、なめらかな一本の曲線
    const P = O.concat([O[0]]), n = O.length, pt = (i, u) => { const p = j => O[(j + n) % n], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1].map(e => .5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u)); };
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [lw, al] of [[1, .5], [6, .06]]) { g.beginPath(); for (let i = 0; i < n; i++) for (let u = 0; u < 1; u += .05) g.lineTo(...pt(i, u)); g.closePath(); g.lineWidth = lw; g.strokeStyle = `rgba(190,232,230,${al})`; g.stroke(); }
    for (let k = 0; k < 6; k++) for (let j = 0; j < 14; j++) { const v = ((t * .07 + k / 6 - j * .0035) % 1 + 1) % 1 * n, i = Math.floor(v), [x, y] = pt(i, v - i); g.fillStyle = `rgba(255,240,205,${.75 * (1 - j / 14) ** 2})`; g.beginPath(); g.arc(x, y, 2.1 * (1 - j / 18), 0, T); g.fill(); }
    // つながり：活動から、受けもつ環へ
    O.forEach(([x, y], i) => { const k = TO[i], f = -Math.PI / 2 + k * T / 3, dx = Math.cos(f) * s * .5, dy = Math.sin(f) * s * .5, A = Math.atan2(y - cy - dy, x - cx - dx), ex = cx + dx + Math.cos(A) * s * .9, ey = cy + dy + Math.sin(A) * s * .9, hot = a === i || (a < 0 && r === k), c = COL[k], mx = (x + ex) / 2 + (cy - y) * .1, my = (y + ey) / 2 + (x - cx) * .1;
      const L = g.createLinearGradient(x, y, ex, ey), m = a >= 0 && !hot ? .12 : hot ? .95 : .34; L.addColorStop(0, `rgba(${c},${m * .25})`); L.addColorStop(1, `rgba(${c},${m})`); g.strokeStyle = L; g.lineWidth = hot ? 1.8 : 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      for (let j = 0; j < 2; j++) { const u = (t * .16 + i * .37 + j * .5) % 1, q = 1 - u; g.fillStyle = `rgba(${c},${m * Math.sin(u * Math.PI)})`; g.beginPath(); g.arc(q * q * x + 2 * q * u * mx + u * u * ex, q * q * y + 2 * q * u * my + u * u * ey, 2, 0, T); g.fill(); } });
    // まんなかの明かり
    const h = g.createRadialGradient(cx, cy, 0, cx, cy, s * 1.5); h.addColorStop(0, 'rgba(255,238,200,.26)'); h.addColorStop(.35, 'rgba(120,190,200,.10)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.beginPath(); g.arc(cx, cy, s * 1.5, 0, T); g.fill();
    // 環：奥から手前へ
    const N = 30, G = W < 520 ? 72 : 96, seg = 6, Q = [];
    for (let k = 0; k < 3; k++) for (let j = 0; j < N; j++) { const v = j / N * T; let p = ring(k, 0, v); for (let i = 0; i < G; i += seg) { const q = [p]; for (let m = 1; m <= seg; m++) q.push(p = ring(k, (i + m) / G * T, v)); Q.push([q[seg >> 1][2], k, j, q]); } }
    Q.sort((x, y) => x[0] - y[0]);
    for (const [z, k, j, q] of Q) { const c = COL[k], d = Math.max(0, Math.min(1, .5 + z * 1.1)), m = w[k] * (.13 + .42 * d * d) * (j % 5 ? .8 : 1.5); g.strokeStyle = `rgba(${c.map(e => Math.round(e * (.62 + .38 * d)))},${m})`; g.lineWidth = .6 + .7 * d; g.beginPath(); for (const [x, y] of q) g.lineTo(x, y); g.stroke(); }
    // 環を巡る光
    for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { const [x, y, z] = ring(k, (t * .32 + j / 5 + k * .07) * T % T, j * 1.3), d = Math.max(.15, .5 + z); g.fillStyle = `rgba(255,250,228,${.8 * d * w[k]})`; g.beginPath(); g.arc(x, y, 1.1 + d, 0, T); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    // 札は環の外の肩に置く
    rings.forEach((b, k) => { const f = -Math.PI / 2 + k * T / 3; b.style.left = cx + Math.cos(f) * s * .74 + 'px'; b.style.top = cy + Math.sin(f) * s * .74 + 'px'; });
  }
  const tick = n => { raf = 0; if (!on) return; if (n - last > 30) { const dt = Math.min(.08, (n - last) / 1000); last = n; if (!RM) t += dt; const k = a >= 0 ? TO[a] : r; w = w.map((v, i) => v + ((k < 0 || k === i ? 1 : .3) - v) * Math.min(1, dt * 9)); draw(); } raf = requestAnimationFrame(tick); };
  const show = () => { acts.forEach((b, i) => b.setAttribute('aria-pressed', i === a)); rings.forEach((b, i) => b.setAttribute('aria-pressed', i === r && a < 0)); const b = a >= 0 ? acts[a] : r >= 0 ? rings[r] : null; out.textContent = b ? b.dataset[en() ? 'e' : 'j'] : ''; if (!b) out.innerHTML = en() ? out.dataset.e : base; w = w.map((_, i) => { const k = a >= 0 ? TO[a] : r; return k < 0 || k === i ? 1 : .3; }); draw(); };
  acts.forEach((b, i) => b.onclick = () => { a = a === i ? -1 : i; r = -1; show(); }); rings.forEach((b, i) => b.onclick = () => { r = r === i && a < 0 ? -1 : i; a = -1; show(); });
  cv.onpointerdown = e => { px = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (px != null) { turn += (e.clientX - px) * .008; px = e.clientX; draw(); } }; cv.onpointerup = cv.onpointercancel = () => px = null;
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); new ResizeObserver(geo).observe(root); new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: '80px' }).observe(root); geo(); show();
})();
