/* 町の音が、曲になる：選ぶ → 叩く → 二人が弾く → 町の音だけが残る（音は machi-oto.js） */
(() => {
'use strict'
const $ = (s, r = document) => r.querySelector(s), ne = $('#machi'); if (!ne || !window.MACHI) return
const { MachiOto, TANE, kumu, machi, oru, ran, MAE, AI, ZEN } = MACHI
const dai = $('.mc-dai', ne), era = $('.mc-erabu', ne), e_ = $('.mc-e', ne), h3 = $('.mc-ji h3', ne), bun = $('.mc-ji p', ne), tubu = $('.mc-tubu', ne), osu = $('.mc-tataku', ne), cv = $('canvas', ne), gt = $('.mc-gt', ne), vc = $('.mc-vc', ne)
const makase = $('.mc-makase', ne), tome = $('.mc-tome', ne), mata = $('.mc-mata', ne), heya = $('.mc-heya', ne), san = [...ne.querySelectorAll('.mittu li')]
const still = matchMedia('(prefers-reduced-motion: reduce)')
const JI = { ame: '屋根に、雨が落ちています。', ashi: '二人が、歩いています。', tsukue: '机を、指が叩いています。', densha: '各駅停車が、走っています。', fumikiri: '踏切が、鳴っています。', kaze: '木を、風が揺らしています。' }
const TATAKU = '聞こえたところで、画面を軽く叩く。', TOI = '信号を待つあいだ、\nいちばん近い音に、足を合わせる。\nいくつで一回りするだろう。'
let ctx, M, kind = null, T, dan = 0, u = 0, t0 = 0, ev = [], kita = [], taps = [], timer = 0, raf = 0, R, bar = 0, next = 0, hajime = 0, jibun = 0, owari = 0, iro = '#fff'
const now = () => ctx.currentTime, mieru = () => now() - Math.min(.12, ctx.outputLatency || ctx.baseLatency || 0)

function junbi() {
  if (ctx) return
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) {}
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); M = MachiOto(ctx, ctx.destination)
}
const iu = (n, t) => { if (h3.dataset.n !== '' + n) { h3.dataset.n = n; h3.textContent = ['', '聴く', '曲にする', '町へもどる'][n]; san.forEach((l, i) => l.classList.toggle('ima', i === n - 1)); dai.dataset.dan = n } if (bun.textContent !== t) bun.textContent = t }

function hajimeru(k, b) {
  junbi(); ctx.resume(); MACHI.yomu()
  document.querySelectorAll('audio,video').forEach(a => a.pause()); const ob = $('.bar'); if (ob) { ob.hidden = ob.inert = true; document.body.classList.remove('playing') } /* 試聴の欄が、下のボタンを隠さないように */
  yameru(true); kind = k; T = TANE[k]; dan = 1; u = T.u; taps = []; kita = []; ev = []; R = ran(Math.random() * 1e9 | 0); bar = 0; hajime = next = now() + .03; owari = 0
  M.vol.cancelScheduledValues(0); M.vol.setValueAtTime(.32, now()); M.vol.linearRampToValueAtTime(1, now() + 3)
  M.toko(k, 1); umeru(); ev[0].t = hajime; tick()
  era.hidden = true; dai.hidden = false; ne.classList.add('ugoku'); dai.style.setProperty('--iro', b.dataset.iro); dai.style.setProperty('--ji', iro = b.dataset.ji); gazo(k, $('img', b))
  tubu.hidden = false; tubu.dataset.n = 0; makase.hidden = false; tome.hidden = false; mata.hidden = heya.hidden = true; heya.href = T.heya || 'kyoku.html#song' + T.kyoku; heya.textContent = T.heya ? `「${T.na}」へ` : `「${T.na}」の世界${T.kyoku > 4 ? 'を見る' : 'へ'}` /* 聴ける曲は1〜4 */
  iu(1, JI[k] + '\n' + TATAKU); osu.focus({ preventScroll: true }); hakaru()
  awaseru(still.matches ? 'auto' : 'smooth')
  timer = setInterval(tick, 40); raf = requestAnimationFrame(egaku)
  const w = [...new Set([...T.w.flat(), ...T.b, T.w[AI - 1][1] + 12])]; (function f() { if (kind === k && w.length && !MACHI.yometa()) { M.pluck(w.pop()); setTimeout(f, 30) } })()
}
/* 絵：もう出ている小さい絵をすぐ置き、大きい絵は届いてから替える（前の絵を残さない） */
function gazo(k, g) {
  e_.removeAttribute('srcset'); e_.src = g.currentSrc || g.src
  const o = new Image(); o.sizes = e_.sizes || '50vw'; o.srcset = g.srcset; o.decode().then(() => { if (kind === k) e_.src = o.currentSrc }).catch(() => {})
}
/* 舞台と下のボタンが、ひと目に入る所へ */
function awaseru(behavior) { const y = dai.getBoundingClientRect().top - $('.atama').offsetHeight; if (y < 0 || $('.mc-te', ne).getBoundingClientRect().bottom > innerHeight) scrollBy({ top: y, behavior }) }
/* ただの町の音を、少し先まで並べる */
function umeru() { while (next < now() + 1.5) { const a = machi(kind, bar++, next, T.u, 1, R); ev.push(...a); next += T.u * T.n } ev.sort((a, b) => a.t - b.t) }
function tick() {
  if (!kind) return
  if (dan === 1) umeru()
  const t = now(); while (ev.length && ev[0].t < t + .16) { const e = ev.shift(); if (e.t < t - .25) continue; e.t = Math.max(e.t, t + .004); M.narasu(e); kita.push(e) }
  if (kita.length > 90) kita.splice(0, 30)
  if (dan === 1) return
  const b = (mieru() - t0) / (u * T.n)
  if (b < MAE) iu(2, jibun ? '叩いた間が、拍になりました。' : 'ばらばらの音が、拍にそろっていきます。'); else if (b < MAE + 2) iu(2, 'ギターが、短く答えます。'); else if (b < MAE + AI) iu(2, 'チェロが、長くつなぎます。')
  else if (b < MAE + AI + 1) iu(3, '楽器が、ひとつずつ帰っていきます。'); else if (b < MAE + AI + 3) iu(3, 'はじめと、同じ音です。')
  else if (!owari) { owari = 1; iu(3, TOI); mata.hidden = heya.hidden = false; tome.hidden = true }
  if (b > ZEN + 1) { clearInterval(timer); M.toko(kind, 0); osu.disabled = true; cancelAnimationFrame(raf) }
}
function kyokuni(uu, start, seed, katachi) {
  u = uu; t0 = Math.max(start, now() + .06); dan = 2; ev = kumu(kind, { u, seed, t0, katachi }); const L = u * T.n
  M.toko(kind, .6, t0 + L * 2, 3); tubu.hidden = true; makase.hidden = true; tick()
}
function tataku() {
  if (!kind || osu.disabled) return
  const t = now(); M.tan(t + .002); dai.classList.remove('hibiku'); void dai.offsetWidth; dai.classList.add('hibiku')
  if (dan !== 1) return
  if (taps.length && t - taps[taps.length - 1] > 2.4) taps = []
  taps.push(t); tubu.dataset.n = taps.length
  if (taps.length < 4) return
  const d = taps.slice(1).map((x, i) => x - taps[i]), m = [...d].sort((a, b) => a - b)[1]
  jibun = 1; kyokuni(oru(kind, m), t + oru(kind, m) - Math.min(.1, ctx.outputLatency || 0), d.reduce((a, x, i) => a + Math.round(x * 1000) * (i * 7 + 1), 0), Math.round(d[0] * 1000) % 3)
}
/* やめる。まだ鳴っている音は、すぐ小さくする */
function yameru(tsugi) {
  if (!kind) return
  clearInterval(timer); cancelAnimationFrame(raf); M.toko(kind, 0, now(), .1); kind = null; dan = 0
  M.vol.cancelScheduledValues(0); M.vol.setTargetAtTime(0, now(), .03); osu.disabled = false; M = null; const c = ctx; ctx = null; setTimeout(() => c.close(), 200)
  if (tsugi) { junbi(); ctx.resume(); return } setTimeout(junbi, 260)
  dai.hidden = true; era.hidden = false; ne.classList.remove('ugoku'); san.forEach(l => l.classList.remove('ima')); h3.dataset.n = ''
}

/* 画：下の並びが、いまの一回り。町の音は白い粒、ギターは黄、チェロは赤 */
const x_ = cv.getContext('2d'); let W = 0, H = 0, D = 1
function hakaru() { D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D }
let haba = innerWidth, muki = -1e4
addEventListener('resize', () => { const m = haba !== innerWidth; haba = innerWidth; if (!kind) return; hakaru(); if (m) { muki = performance.now(); awaseru('instant') } })
const men = (x, y, w, h, c) => { const z = Math.min(w, h) * .26; x_.fillStyle = c[1]; x_.beginPath(); x_.moveTo(x, y); x_.lineTo(x + z, y - z); x_.lineTo(x + w + z, y - z); x_.lineTo(x + w, y); x_.fill(); x_.fillStyle = c[2]; x_.beginPath(); x_.moveTo(x + w, y); x_.lineTo(x + w + z, y - z); x_.lineTo(x + w + z, y + h - z); x_.lineTo(x + w, y + h); x_.fill(); x_.fillStyle = c[0]; x_.fillRect(x, y, w, h) }
const SHIRO = ['#f4efe4', '#fffdf6', '#cfc6b4'], KI = ['#e6ab45', '#f6c768', '#b87f28'], AKA = ['#c9492f', '#e06a4c', '#8f2f1d']
const koma = (el, i) => { if (el.i !== i) { el.i = i; el.style.backgroundPosition = `${i % 4 * 100 / 3}% ${(i >> 2) * 100}%` } }
function egaku() {
  if (!kind) return; raf = requestAnimationFrame(egaku)
  const t = mieru(), L = u * T.n, s = dan === 1 ? hajime : t0, b = Math.max(0, Math.floor((t - s) / L)), pad = Math.max(24, W * .07), g = Math.max(13, Math.min(26, W * .021)), wd = W - pad * 2, X = p => pad + p / T.n * wd, y0 = H - g * 1.6
  x_.setTransform(D, 0, 0, D, 0, 0); x_.clearRect(0, 0, W, H)
  /* 置き場 */
  for (let p = 0; p < T.n; p++) { const o = T.ac.includes(p), w = o ? g * 1.25 : g * .7; x_.fillStyle = iro; x_.globalAlpha = o ? .75 : .4; x_.fillRect(X(p) - w / 2 + g * .1, y0 + g * 1.05, w, 3) } x_.globalAlpha = 1
  const k = dan === 1 ? 1 : MACHI.bara((t - t0) / L)
  let gi = -9, ce = null
  for (const e of kita) {
    const d = t - e.t; if (e.s === 'gt' && d >= 0 && e.t > gi) gi = e.t; if (e.s === 'vc' && d > -.05 && d < e.d + .1) ce = e
    if (d < -.02 || (e.t - s < b * L - (e.s === 'machi' ? .32 * u : .01) && e.s !== 'vc')) continue
    const hane = !still.matches && d < .3 ? Math.sin(d / .3 * Math.PI) : 0, p = ((e.t - s) / L - b) * T.n
    if (e.s === 'machi') { const q = g * (.72 + .5 * e.v); x_.globalAlpha = .45 + .55 * Math.min(1, e.v + .25); men(X(p) - q / 2, y0 + g - q - hane * g * 1.3 * e.v, q, q, SHIRO) }
    else if (e.s === 'gt' && !e.low) { const q = g * .8, f = (e.m - 50) / 26; x_.globalAlpha = 1; men(X(p) - q / 2, y0 - g * (1.5 + f * 1.7) - hane * g * .5, q, q, KI) }
    else if (e.s === 'vc' && d < e.d) { const a = Math.max(0, (e.t - s) / L - b) * T.n, z = Math.min(T.n, ((t - s) / L - b) * T.n); x_.globalAlpha = 1; if (z > a) men(X(a) - g * .3, y0 - g * .52, (z - a) / T.n * wd + 2, g * .42, AKA) }
  }
  x_.globalAlpha = 1
  /* いまの所を跳ぶ、ちいさなおにぎり */
  if (t >= s) { const p = ((t - s) / L - b) * T.n, a = T.ac, i = a.filter(v => v <= p).length - 1, p0 = a[i], p1 = a[i + 1] ?? T.n, f = (p - p0) / (p1 - p0), q = g * 1.15, xx = X(p), yy = y0 - g * 3.4 - (dan === 1 ? .15 : 1 - k * .8) * (still.matches ? 0 : 4 * f * (1 - f)) * g * 1.1
    x_.fillStyle = '#fffaf0'; x_.beginPath(); x_.moveTo(xx - q * .18, yy - q); x_.lineTo(xx + q * .18, yy - q); x_.lineTo(xx + q * .72, yy + q * .2); x_.lineTo(xx + q * .55, yy + q * .42); x_.lineTo(xx - q * .55, yy + q * .42); x_.lineTo(xx - q * .72, yy + q * .2); x_.fill(); x_.fillStyle = '#1a2622'; x_.fillRect(xx - q * .26, yy - q * .12, q * .52, q * .54) }
  /* 二人の手：鳴った音に、そのまま合わせる */
  const gd = t - gi; koma(gt, gd < .3 ? 1 + Math.min(4, gd / .06 | 0) : gd < .55 ? Math.max(1, 5 - ((gd - .3) / .06 | 0)) : 0)
  if (ce) { const f = Math.min(1, Math.max(0, (t - ce.t) / ce.d)), z = ce.yumi ? 1 - f : f; koma(vc, Math.round(z * 7)); vc.z = z } 
}

era.addEventListener('pointerdown', e => { if (e.target.closest('button')) junbi() })
era.addEventListener('click', e => { const b = e.target.closest('button'); if (b) hajimeru(b.dataset.k, b) })
osu.addEventListener('pointerdown', e => { e.preventDefault(); osu.yubi = performance.now(); tataku() })
osu.addEventListener('keydown', e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { osu.yubi = performance.now(); tataku() } } })
osu.addEventListener('keyup', e => { if (e.code === 'Space') e.preventDefault() })
osu.addEventListener('click', () => { if (performance.now() - (osu.yubi || 0) > 900) tataku() })
makase.onclick = () => { jibun = 0; if (dan === 1) kyokuni(T.u, now() + .5, Math.random() * 1e6 | 0, Math.random() * 3 | 0); osu.focus({ preventScroll: true }) }
tome.onclick = mata.onclick = () => { const k = kind; yameru(); $(`button[data-k=${k}]`, era)?.focus({ preventScroll: true }) }
/* 試聴や動画が鳴りはじめたら、見えなくなったら、離れたら、止まる */
document.addEventListener('play', () => yameru(), true)
document.addEventListener('visibilitychange', () => { if (document.hidden) yameru() }); addEventListener('pagehide', () => yameru())
/* 近づいたら、音の用意だけ先にすませておく（押してすぐ鳴るように） */
new IntersectionObserver(l => { const x = l[l.length - 1].isIntersecting; if (x) setTimeout(junbi, 60); else if (performance.now() - muki > 900) yameru() /* 向きを変えただけなら、続ける */ }).observe(ne)
window.MACHI.mise = () => ({ kind, dan, u, t0, ctx, kita, ev })
ne.classList.add('js')
})()
