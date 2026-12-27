/* 浜のこびと：ヘッドホンの子と柴犬。コウモリの飛ぶ方へ顔を向ける。
   画は一枚（9 向き×3 段：ふだん・空を見上げる・犬）。影は、浜の日の向きへ地面の上で伸ばす。
   頁のほかの部品には手を入れない（window.__mimi を読むだけ）。© mitsulab */
const M = await new Promise(r => { const f = () => window.__mimi && document.querySelector('#c.on') ? r(window.__mimi) : setTimeout(f, 60); f(); });
const { K, S, ba, BS } = M, RAD = Math.PI / 180, c = document.createElement('canvas'), x = c.getContext('2d'), im = new Image(), ke = document.createElement('canvas'), kx = ke.getContext('2d');
c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;opacity:0;transition:opacity .5s';
im.src = new URL('./kobito.webp?v=1227a', import.meta.url); await im.decode(); document.getElementById('c').after(c);
const add = (a, b, s) => a.map((v, i) => v + b[i] * s), tate = () => innerWidth / innerHeight <= 1;
/* 置き場：はじめの画（PC 1280×800・スマホ 375×812）の点を、浜の上の一点に直す。[x, y, 背（画の点）, 段] */
const OKI = { pc: { g: [1280, 800], h: [[372, 640, 88, 0], [446, 652, 46, 2]] }, sp: { g: [375, 812], h: [[88, 593, 64, 0], [142, 602, 35, 2]] } }, KYORI = 10.8;
/* 字（下の案内）にかかる大きさの画面では、かからない所まで、浜の奥へ下がる */
function oku() { const k = tate() ? 'sp' : 'pc', { g: [w, h], h: L } = OKI[k], f0 = h / 2 / Math.tan(ba.gaku[k] * RAD / 2), r = K.H / innerHeight, f = K.f / r, a = ba.muki[k][0] * RAD, e = ba.muki[k][1] * RAD, C = Math.cos(e), s = Math.sin(e), F = [Math.sin(a) * C, Math.cos(a) * C, s], R = [Math.cos(a), -Math.sin(a), 0], U = [-Math.sin(a) * s, -Math.cos(a) * s, C];
  const W = innerWidth, H = innerHeight, HY = H / 2 + Math.tan(e) * f, b = document.getElementById('cap').getBoundingClientRect(), P = L.map(([X, Y, T, d]) => [W / 2 + (X - w / 2) / f0 * f, H / 2 + (Y - h / 2) / f0 * f, T / f0 * f, d]);
  let m = 1; for (const [X, Y, T, d] of P) if (b.width && X + T * .45 > b.left - 8 && X - T * .45 < b.right + 8 && Y > b.top - 6) m = Math.min(m, (b.top - 6 - HY) / (Y - HY));
  return m < .28 ? [] : P.map(([X, Y, T, d]) => { const y = HY + (Y - HY) * m, x0 = W / 2 + (X - W / 2) * (.55 + .45 * m), l = KYORI / m; return { P: add(K.E, add(add(F, R, (x0 - W / 2) / f), U, (H / 2 - y) / f), l), H: T * m * l / f, d, y: d ? -.9 : -.75, t: 0 }; }); }
let A = [], ono = '', mae = '';
/* ひとこと：頭の上の吹き出し。だれの耳で聴くかで変わる */
const KOTO = { hito: ['空に、だれかいる。', 'しずかな浜だなあ。'], inu: ['ひとより、高い音までとどく。'], neko: ['イヌより、もっと高い音まで。'], komori: ['チッ、チッ。空が、しゃべってる。', '声が、もどってきた。'] }, fk = document.createElement('p'), fs = document.createElement('style'); fk.id = 'fk48'; fk.setAttribute('aria-hidden', 'true');
fs.textContent = '#fk48{position:fixed;left:0;top:0;z-index:18;margin:0;padding:9px 14px;border-radius:14px;background:#fffaf0;color:#1d3a2f;font:600 15px/1.55 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 4px 16px rgba(30,18,14,.3);opacity:0;transition:opacity .16s}#fk48.on{opacity:1}#fk48:after{content:"";position:absolute;left:var(--kx,50%);bottom:-7px;margin-left:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#fffaf0}body:is(.shizuka,.sotoe,.ar) #fk48{opacity:0}@media(max-width:700px){#fk48{font-size:14px;padding:8px 12px}}'; document.head.appendChild(fs); document.body.appendChild(fk);
let kM = '', kI = 0, kT = 0, kW = 0;
const hanasu = (o, h, r, now) => { const m = KOTO[S.m] ? S.m : 'hito', L = KOTO[m]; if (m !== kM || now > kT) { kI = m !== kM ? 0 : (kI + 1) % L.length; kM = m; kT = now + 6500; fk.textContent = L[kI]; kW = fk.offsetWidth; }
  const X = o.x / r, Y = (o.y - h * .93) / r, l = Math.max(12, Math.min(innerWidth - kW - 12, X - kW * .4)), t = Y - fk.offsetHeight - 11; fk.style.transform = `translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`; fk.style.setProperty('--kx', Math.max(16, Math.min(kW - 16, X - l)) + 'px'); return X > 8 && X < innerWidth - 8 && t > 90; };
const kage = (q, r) => { const l = Math.hypot(K.sun[0], K.sun[1]) || 1, D = [-K.sun[0] / l, -K.sun[1] / l, 0], N = [D[1], -D[0], 0], w = q.H * (q.d ? .24 : .15), p = (t, s) => K.doko(add(add(q.P, D, t), N, s * w)), A = p(0, -1), B = p(0, 1); let T = 5.2, G, H; for (; T > .4; T *= .8) { G = p(T, -1); H = p(T, 1); if (G.z > 1 && H.z > 1) break; } if (T <= .4 || A.z < .5) return;
  const g = x.createLinearGradient((A.x + B.x) / 2, (A.y + B.y) / 2, (G.x + H.x) / 2, (G.y + H.y) / 2), k = 1 - .88 * S.k; for (const [o, a] of [[0, .62], [.35, .42], [1, 0]]) g.addColorStop(o, `rgba(44,30,34,${a * k})`);
  { const o = K.doko(q.P), R = q.H * K.f / o.z * (q.d ? .62 : .34), e = x.createRadialGradient(0, 0, 0, 0, 0, R); e.addColorStop(0, 'rgba(30,20,26,.55)'); e.addColorStop(1, 'rgba(30,20,26,0)'); x.save(); x.translate(o.x, o.y - R * .04); x.scale(1, .2); x.fillStyle = e; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); }
  x.save(); if ('filter' in x) x.filter = `blur(${1.6 * r}px)`; x.fillStyle = g; x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.lineTo(H.x, H.y); x.lineTo(G.x, G.y); x.fill(); x.restore(); };
const muku = (q, now) => { const L = S.bats.filter(b => b.B), b = S.m === 'hito' ? L[q.d ? 1 : 0] : S.bats[S.sel] || L[0]; if (!b || !b.B) return; const s = K.doko(b.B.p), o = K.doko(q.P); if (s.z < .3 || o.z < .3) return;
  const y = Math.max(-1.4, Math.min(1.4, (s.x - o.x) / K.H * 3)); if (Math.abs(y - q.y) > .26 && now - q.t > 130) { q.y += Math.sign(y - q.y) * .35; q.t = now; } };
function koma(now) { requestAnimationFrame(koma); if (document.hidden) return; const on = K.ima === BS.hama.q && !document.body.classList.contains('ar') && document.getElementById('c').classList.contains('on'); c.style.opacity = +on; if (!on) { fk.classList.remove('on'); return; }
  if (c.width !== K.W || c.height !== K.H) { c.width = K.W; c.height = K.H; mae = ''; } const n0 = innerWidth + ',' + innerHeight; if (n0 !== ono) { ono = n0; mae = ''; A = oku(); } A.forEach(q => muku(q, now));
  { const q = A.find(v => !v.d), o = q && K.doko(q.P); fk.classList.toggle('on', !!(o && o.z >= 1 && hanasu(o, q.H * K.f / o.z, K.H / innerHeight, now))); }
  const j = [K.muki.a.toFixed(4), K.muki.e.toFixed(4), K.f, S.k.toFixed(2), ...A.map(q => q.y.toFixed(2))].join(); if (j === mae) return; mae = j; x.clearRect(0, 0, c.width, c.height); const r = K.H / innerHeight;
  A.forEach(q => kage(q, r)); for (const q of A) { const o = K.doko(q.P); if (o.z < 1) continue; const h = q.H * K.f / o.z, W = h / (q.d ? 128 / 256 : 200 / 256), i = Math.max(0, Math.min(8, Math.round((q.y + 1.4) / .35))), g = q.d || (S.m === 'hito' ? 0 : 1);
    if (o.x < -W || o.x > K.W + W || o.y - W > K.H) continue; const n = Math.max(8, Math.round(W)); if (ke.width !== n) ke.width = ke.height = n; else kx.clearRect(0, 0, n, n); kx.globalCompositeOperation = 'source-over'; kx.imageSmoothingQuality = 'high'; kx.drawImage(im, i * 256, g * 256, 256, 256, 0, 0, n, n);
    if (S.k > .01) { kx.globalCompositeOperation = 'source-atop'; kx.fillStyle = `rgba(38,26,30,${.38 * S.k})`; kx.fillRect(0, 0, n, n); } x.drawImage(ke, o.x - n / 2, o.y - n * .93); } }
requestAnimationFrame(koma);
