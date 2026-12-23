/* © mitsulab. 自分の目と耳で確かめる、六つの短い体験。点滅はさせない。 */
const $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms)), ease = t => t * t * (3 - 2 * t), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const load = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }); };
let run = 0, raf = 0, hush = null;
const VIEW = { u: .5, v: .47, w: 66 };                                // 景色の切り出し（中心と、横の角度）
export const TRY = {
  async open(i, o) {
    const id = ++run, live = () => id === run, box = $('#try'); box.innerHTML = '<canvas></canvas><button type="button" id="tryX" aria-label="閉じる">×</button><div id="tryB" aria-live="polite"></div>'; box.hidden = false;
    const cv = box.firstChild, D = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, c = cv.getContext('2d'); cv.width = W * D; cv.height = H * D; c.scale(D, D); c.fillStyle = '#03070b'; c.fillRect(0, 0, W, H);
    const close = () => { if (!live()) return; run++; cancelAnimationFrame(raf); hush?.(); hush = null; box.hidden = true; box.innerHTML = ''; removeEventListener('keydown', key, true); o.Sound.duck(false); o.back(); $('#gl').focus(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', key, true); $('#tryX').onclick = close; o.Sound.duck(i === 5);
    /* 文とボタン。押されたら、その番号を返す */
    const say = (t, bs = [], q = '') => new Promise(r => { if (!live()) return; const b = $('#tryB'); b.innerHTML = ''; for (const x of [].concat(t)) { const p = document.createElement('p'); p.textContent = x; b.append(p); } if (q) { const p = document.createElement('p'); p.className = 'q'; p.textContent = q; b.append(p); } bs.forEach((x, k) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = x; e.onclick = () => r(k); b.append(e); if (!k) e.focus({ preventScroll: true }); }); if (!bs.length) r(); });
    const loop = f => { cancelAnimationFrame(raf); const t0 = performance.now(); const g = t => { if (!live()) return; if (f((t - t0) / 1000) !== false) raf = requestAnimationFrame(g); }; raf = requestAnimationFrame(g); }, stop = () => cancelAnimationFrame(raf);
    const dot = (x, y, p = -1) => { c.lineCap = 'round'; for (const [w, s] of [[5, '#03070b'], [2, '#fff']]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.moveTo(x, y - 9); c.lineTo(x, y + 9); c.stroke(); } if (p >= 0) { c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, 20, -Math.PI / 2, -Math.PI / 2 + 6.2832 * (1 - p)); c.stroke(); } };
    const end = async (t, q) => { await say(t, ['脳へもどる'], q); close(); };
    const kit = { ...o, c, cv, D, W, H, say, loop, stop, dot, end, live, id }; try { await [edge, color, move, thing, focus, sound][i](kit); } catch (e) { console.error(e); close(); }
  }
};
/* 景色を画面いっぱいに切り出す */
async function scene(k, w = VIEW.w, U = VIEW.u) {
  const pick = window.__in.pick || 2048, img = await load(`${k.base}sando_${pick}.webp`); const mk = (im, sm = true) => { const e = document.createElement('canvas'), q = Math.min(1, 1500 / Math.max(k.W, k.H)); e.width = k.W * q | 0; e.height = k.H * q | 0; const x = e.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = sm; x.imageSmoothingQuality = 'high'; const a = k.W > k.H ? w : w * k.W / k.H * 1.25, sw = im.width * a / 360, sh = sw * k.H / k.W; x.drawImage(im, U * im.width - sw / 2, VIEW.v * im.height - sh / 2, sw, sh, 0, 0, e.width, e.height); return e; }; return { a: mk(img), mk };
}
const px = (e, f) => { const o = document.createElement('canvas'); o.width = e.width; o.height = e.height; const x = o.getContext('2d'), I = e.getContext('2d').getImageData(0, 0, e.width, e.height); f(I.data); x.putImageData(I, 0, 0); return o; };
const full = (k, e, a = 1) => { k.c.globalAlpha = a; k.c.imageSmoothingQuality = 'high'; k.c.drawImage(e, 0, 0, k.W, k.H); k.c.globalAlpha = 1; };

/* 輪郭 ── 盲点。右目の盲点は、見つめる点から右へ約 15 度。光は自分でも動かせる */
async function edge(k) {
  const { c, cv, W, H } = k, y = H * .42, sm = Math.min(W, H) < 600, yl = y + (sm ? 28 : 46), x0 = sm ? 15 : W * .5 - Math.min(W * .46, 420), x1 = sm ? W - 8 : Math.min(W - 26, x0 + 840), r = Math.max(8, Math.min(17, W * .016)); let line = 0, s = RM ? .9 : 0, hold = RM, t1 = 0, ph = 0;
  const put = e => { hold = true; s = Math.max(0, Math.min(1, (e.clientX - x0 - 60) / (x1 - x0 - 60))); }; cv.style.touchAction = 'none'; cv.addEventListener('pointerdown', e => { put(e); cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (e.buttons) put(e); }); cv.addEventListener('pointerup', () => { if (!RM) { hold = false; ph = Math.acos(1 - 2 * s); } });
  k.loop(t => { const dt = t - t1; t1 = t; if (!hold) { ph += dt * .2; s = .5 - .5 * Math.cos(ph); } c.fillStyle = '#03070b'; c.fillRect(0, 0, W, H); const x = x0 + 60 + (x1 - x0 - 60) * s; if (line) { c.strokeStyle = 'rgb(150,226,236)'; c.lineWidth = Math.max(4, r * .5); c.beginPath(); c.moveTo(x0 + 40, yl); c.lineTo(W, yl); c.stroke(); } const g = c.createRadialGradient(x, yl, 0, x, yl, r * 1.4); g.addColorStop(0, '#fff6e2'); g.addColorStop(.62, '#ffc766'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, yl, r * 1.4, 0, 7); c.fill(); k.dot(x0, y); });
  let z = await k.say(['左目を手でおおい、右目で ＋ を見つづける。', sm ? '画面から 18 cm ほど。光が、どこかで消える。' : '画面から 50 cm ほど。光が、どこかで消える。'], ['消えた', '消えない']);
  while (z) z = await k.say(['＋ を見たまま、ゆっくり近づいたり、離れたりする。', '光は、指で動かして探してもいい。'], ['消えた', 'まだ']);
  if (sm) s = Math.min(s, .8); line = 1; await k.say('線を通した。光が消える所で、線はどう見える？', ['見た']);
  await k.end(['目の神経の出口には、光を受ける細胞がない。だれの目にもある、盲点。', '欠けた所は、まわりの線や色が続いて見える。'], '外で片目を閉じる。欠けているはずの所に、穴は見える？');
}
/* 色 ── 残像。反対に近い色を見つめたあと、白黒に替える */
async function color(k) {
  const { a } = await scene(k); if (!k.live()) return; const Y = (d, i) => .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
  const gray = px(a, d => { for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Y(d, i); });
  const neg = px(a, d => { for (let i = 0; i < d.length; i += 4) { const y = Y(d, i), m = 122 + (y - 122) * .30, s = -2.6; const r = (d[i] - y) * s, g = (d[i + 1] - y) * s, b = (d[i + 2] - y) * s, lim = Math.min(1, 112 / Math.max(1, Math.abs(r), Math.abs(g), Math.abs(b))); d[i] = m + r * lim; d[i + 1] = m + g * lim; d[i + 2] = m + b * lim; } });
  const x = k.W / 2, y = k.H * .42; let again = 1; full(k, gray); k.dot(x, y); await k.say('これは、白黒の景色。', ['色をつける']);
  while (again && k.live()) { k.say('まんなかの ＋ を、20 秒見つづける。'); await new Promise(r => k.loop(t => { full(k, neg); k.dot(x, y, Math.min(1, t / 20)); if (t >= 20) { r(); return false; } })); if (!k.live()) return; full(k, gray); k.dot(x, y); k.say('＋ を見たまま。'); await wait(6500); if (!k.live()) return; again = await k.say(['白黒の景色に、ないはずの色が見えた？', '目がその色に慣れた名残が、反対に近い色に見える。'], ['つぎへ', 'もう一度']); }
  await k.end('いまの景色は、最初と同じ白黒。', '赤い花を 20 秒見つめて、白い紙に目を移すと？');
}
/* 動き ── 流れつづける落ち葉を見つめ、止める */
async function move(k) {
  const im = await load(k.base + 'ha.webp'); if (!k.live()) return; const { c, W, H } = k, s = Math.min(W, 900) / 1.6, R = Math.min(W * .44, H * .36), x = W / 2, y = H * .42; let off = 0, last = 0;
  const draw = p => { c.fillStyle = '#03070b'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); const o = off % s; for (let a = -1; a * s < H + s; a++) for (let b = -1; b * s < W + s; b++) c.drawImage(im, b * s, a * s + o, s + 1, s + 1); const g = c.createRadialGradient(x, y, R * .72, x, y, R); g.addColorStop(0, 'rgba(3,7,11,0)'); g.addColorStop(1, '#03070b'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); k.dot(x, y, p); };
  draw(); await k.say(['落ち葉が、ゆっくり流れる。', 'まんなかの ＋ を、30 秒見つづける。', '光や動きで具合が悪くなったことのある方は、控えてください。'], ['流す']);
  let again = 1; while (again && k.live()) { k.say('目がつらくなったら、× で止める。'); await new Promise(r => { last = 0; k.loop(t => { off += (t - last) * 62; last = t; draw(Math.min(1, t / 30)); if (t >= 30) { r(); return false; } }); }); if (!k.live()) return; draw(); k.say('止まった。＋ を見たまま。'); await wait(7000); if (!k.live()) return; again = await k.say(['止まっているのに、逆向きに動いて見えた？', '動きに慣れた脳の、つり合いが変わっていた。'], ['つぎへ', 'もう一度']); }
  await k.end('位置は変わらないのに、動きだけが見える。', '川の流れをしばらく見て、岸の石に目を移すと？');
}
/* まとまり ── 二つの明るさだけの絵 */
async function thing(k) {
  const [b, p] = await Promise.all(['e1.webp', 'e0.webp'].map(f => load(k.base + f))); if (!k.live()) return; const { c, W, H } = k, m = Math.min(W * .9 / b.width, H * .66 / b.height), w = b.width * m, h = b.height * m, x = (W - w) / 2, y = Math.max(58, H * .4 - h / 2);
  const show = (e, a = 1) => { c.globalAlpha = a; c.drawImage(e, x, y, w, h); c.globalAlpha = 1; }; const fade = (e, s) => new Promise(r => k.loop(t => { show(e, ease(Math.min(1, t / s))); if (t >= s) { show(e); r(); return false; } }));
  c.fillRect(0, 0, W, H); show(b); await k.say('何に見える？', ['もとの絵を見る']); let z = 0; do { k.say(''); await fade(p, .9); await wait(3800); if (!k.live()) return; await fade(b, .9); if (!k.live()) return;
  z = await k.say(['さっきと、まったく同じ絵。', '変わったのは、受けとり方。'], ['つぎへ', 'もとの絵をもう一度']); } while (z && k.live()); await k.end(['絵のもとは、大きな猫。', '一度知ると、同じ絵が意味をもって見える。'], '正体が分かった影は、もう一度、ただの影に見える？');
}
/* 注意 ── ゆっくり変わる所を探す */
async function focus(k) {
  const { a, mk } = await scene(k, 74, k.W < k.H ? .572 : VIEW.u), d = await load(k.base + (window.__in.dm || 'sando_d.webp')); if (!k.live()) return; const g = mk(d, false).getContext('2d').getImageData(0, 0, a.width, a.height).data;
  /* 右の建物の壁だけ、色を変える */
  const n = a.width * a.height, w = a.width, Z = new Float32Array(n), O = new Float32Array(n), q = Math.max(1, w / 420 | 0), S = a.getContext('2d').getImageData(0, 0, w, a.height).data; for (let i = 0; i < n; i++) { const r = S[i * 4], b = S[i * 4 + 2], m = Math.max(r, S[i * 4 + 1], b); if (Math.round(g[i * 4 + 1] / 16) === 10 && i % w > w * .5) Z[i] = Math.min(1, Math.max(0, (m - 58) / 40)); } for (let i = 0; i < n; i++) { let s = 0; for (const e of [0, -q, q, -q * w, q * w]) s += Z[i + e] || 0; O[i] = s / 5; }
  const b = px(a, d => { for (let i = 0, j = 0; j < n; i += 4, j++) if (O[j] > .02) { const y = .3 * d[i] + .6 * d[i + 1] + .1 * d[i + 2], z = O[j]; d[i] += (y * 1.02 - d[i]) * z; d[i + 1] += (y * .82 - d[i + 1]) * z; d[i + 2] += (y * .66 - d[i + 2]) * z; } });
  full(k, a); await k.say('この景色の、どこか一か所が変わる。', ['はじめる']); let done = 0; k.say('どこが変わっている？', ['わかった']).then(() => done = 1);
  await new Promise(r => k.loop(t => { const p = Math.min(1, t / 14); full(k, a); full(k, b, ease(p)); if (done || p >= 1) { r(); return false; } })); if (!k.live()) return; let on = 1, f = 0;
  for (; ;) { full(k, on ? b : a); const z = await k.say(f ? (on ? 'おわりの景色。' : 'はじめの景色。') : (done ? '見くらべて、確かめる。' : '14 秒かけて、変わりおわった。'), [on ? 'はじめを見る' : 'おわりを見る', 'つぎへ']); f = 1; if (z) break; on ^= 1; }
  full(k, b); await k.end(['右の建物の、壁と屋根の色が変わっていた。', 'ゆっくりした変化は、見落としやすい。'], 'いつもの道で、先月と変わった所は？');
}
/* 音 ── 三本の音の筋が、言葉になる */
async function sound(k) {
  k.Sound.wake(); const ac = k.Sound.ctx, [a, b] = await Promise.all(['nami', 'koe'].map(f => fetch(k.base + f + '.m4a').then(r => r.arrayBuffer()).then(x => ac.decodeAudioData(x)))); if (!k.live()) return; const { c, W, H } = k, y = H * .4, an = ac.createAnalyser(); an.fftSize = 2048; const B = new Float32Array(2048), g = ac.createGain(); g.gain.value = .8; g.connect(an); an.connect(k.Sound.bus); let src = null, col = [.55, .92, 1]; hush = () => { try { src?.stop(); } catch { } g.disconnect(); an.disconnect(); };
  const E = document.createElement('canvas'); const past = []; k.loop(t => { an.getFloatTimeDomainData(B); c.fillStyle = 'rgba(3,7,11,.22)'; c.fillRect(0, 0, W, H); let z = 0; while (z < 900 && !(B[z] <= 0 && B[z + 1] > 0)) z++; for (const [w, al] of [[9, .10], [2.2, .95]]) { c.beginPath(); for (let i = 0; i <= 420; i++) { const u = i / 420, v = B[z + i * 2] * Math.sin(u * Math.PI); c[i ? 'lineTo' : 'moveTo'](W * (.08 + .84 * u), y - v * H * .34); } c.lineWidth = w; c.strokeStyle = `rgba(${col.map(x => x * 255 | 0)},${al})`; c.stroke(); } });
  const play = (x, q) => new Promise(r => { if (!k.live()) return; ac.resume(); try { src?.stop(); } catch { } col = q; src = ac.createBufferSource(); src.buffer = x; src.connect(g); src.onended = () => r(); src.start(ac.currentTime + .05); }), cy = [.55, .92, 1], am = [1, .82, .48];
  await k.say(['音が出ます。音量は小さめから。', '音の筋だけを残した音。何に聞こえる？'], ['聞く']); let z = 0; do { k.say('　'); await play(a, cy); z = await k.say('何に聞こえた？', ['もとの音を聞く', 'もう一度']); } while (z && k.live());
  k.say('　'); await play(b, am); await k.say('最初の音を、もう一度。', ['聞く']); do { k.say('　'); await play(a, cy); z = await k.say(['音は、最初と同じ。', '今度は、言葉に聞こえた？'], ['つぎへ', 'もう一度']); } while (z && k.live());
  await k.end(['「大きな木の上に、鳥がいる。」', '一度知った言葉が、次の聞こえ方を変える。聞こえ方は人によって違う。'], '知らない国の言葉は、どこで切れて聞こえる？');
}
