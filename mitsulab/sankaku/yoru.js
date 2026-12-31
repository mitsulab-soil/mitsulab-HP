/* 夜の演奏会：場面と曲。音は、近づいてから読む。頁は勝手に送らない */
(() => {
'use strict'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], clamp = v => Math.min(1, Math.max(0, v))
const still = matchMedia('(prefers-reduced-motion: reduce)')

/* ---- 曲 ---- src はここだけ差しかえる */
const KYOKU = {
  y1: ['ひとつめの灯り', 'audio/yoru/1.m4a', '#kyoku1'], y2: ['もちよった音', 'audio/yoru/2.m4a', '#kyoku2'], y3: ['まるくなって', 'audio/yoru/3.m4a', '#kyoku3'], y4: ['木の上で聴いている', 'audio/yoru/4.m4a', '#kyoku4'], y5: ['音を返しに', 'audio/yoru/5.m4a', '#kyoku5'] }
const NARABI = Object.keys(KYOKU), tsugi_ = k => { const n = NARABI[NARABI.indexOf(k) + 1]; return n && n[0] === k[0] ? n : null }
let a = $('audio'), b_ = document.createElement('audio'); a.after(b_); const DEN = [a, b_], bar = $('.bar'), pos = $('.pos'), now = $('.now'), T = $('.t'); let ima = null, mae = null
const fun = s => (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0')
// 近づいた曲を一つずつ先に取っておき、押したらすぐ鳴らす。FU は「だれが、いつ弾くか」
let aita = 0 // はじめの画面が出るまで、先読みは待つ
const YOBI = {}, FU = {}
function yobi(k) {
  const u = KYOKU[k]?.[1]; if (!aita && !ima || !u || !u.includes('/yoru/') || YOBI[k] || navigator.connection?.saveData) return
  YOBI[k] = 1; fu(k); fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { YOBI[k] = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mp4' })); sonae(k) }).catch(() => { delete YOBI[k] })
}
function fu(k) { const u = KYOKU[k][1]; if (FU[k] || !u.includes('/yoru/')) return; FU[k] = {}; fetch(u.replace('.m4a', '.json')).then(r => r.json()).then(j => { FU[k] = j }).catch(() => { delete FU[k] }) }
const SRC = k => typeof YOBI[k] === 'string' ? YOBI[k] : KYOKU[k][1], yasumi = () => DEN.find(x => x !== a)
function ireru(x, k) { if (x.dataset.k === k) return; x.dataset.k = k; x.preload = 'auto'; x.src = SRC(k); x.load(); fu(k) }
// 鳴っていない方の再生機に、近くの曲をのせておく。押した時はそちらへ替えるだけ
function sonae(k) { if (k === ima || typeof YOBI[k] !== 'string') return; ireru(ima ? yasumi() : a, k) }
function yomu(k) { const x = yasumi(); if (a.dataset.k !== k && x.dataset.k === k) { a.pause(); a = x } else ireru(a, k) }
let machi_ = 0 // 曲と曲の間。曲の表の秒だけ待って、つぎへ
// 下の帯は、近づいた曲の名前を入れて、見えないまま待たせておく。押した時は、見せるだけ
const ji_ = (e, s) => { if (e.textContent !== s) e.textContent = s }
function fuda(k) { ji_(now, KYOKU[k][0]); if (now.getAttribute('href') !== KYOKU[k][2]) now.href = KYOKU[k][2]; if (+pos.value) pos.value = 0; ji_(T, '0:00') }
function kiku(k) {
  clearTimeout(machi_)
  if (ima === k && !a.paused) return a.pause()
  if (ima !== k) { yomu(k); if (a.currentTime) a.currentTime = 0; ima = k; mae = null; fuda(k) }
  bar.hidden = bar.inert = false; document.body.classList.add('playing')
  const x = a; x.play().catch(e => { if (e.name === 'NotAllowedError' && yasumi().dataset.k) { a = yasumi(); ireru(a, k); return a.play().catch(() => { T.textContent = '再生できませんでした' }) } if (e.name !== 'AbortError') T.textContent = '再生できませんでした' })
  if (navigator.mediaSession && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: KYOKU[k][0], artist: 'SANKAKU △ ONIGIRI' }); navigator.mediaSession.setActionHandler('nexttrack', tsugi_(k) ? () => kiku(tsugi_(k)) : null) } catch (e) {}
}
function iro() {
  const on = !a.paused
  $$('[data-kiku]').forEach(b => { const me = on && b.dataset.kiku === ima; b.classList.toggle('on', me); b.setAttribute('aria-pressed', me) })
  $$('[data-dai]').forEach(b => b.classList.toggle('naru', on && b.dataset.dai === ima))
  E.forEach(e => e.classList.toggle('naru', on && ima === 'y' + e.dataset.e || on && ima === 'y1' && e.dataset.e === '0')); osameru(on)
  $('.toggle').classList.toggle('on', on); $('.toggle').setAttribute('aria-label', on ? '一時停止' : '再生')
}
$$('[data-kiku]').forEach(b => b.onclick = () => kiku(b.dataset.kiku))
$('.toggle').onclick = () => ima && kiku(ima)
// 絵のこびっとに触れると、その場面の曲がはじまる。もう一度触れると休む
$$('.bamen[data-kyoku]').forEach(s => s.addEventListener('click', e => { if (!e.target.closest('a,button') && !String(getSelection())) kiku(s.dataset.kyoku) }))
// 休んだら、下の帯はしばらくして引っこむ
let hikko = 0; const osameru = on => { clearTimeout(hikko); if (!on && ima) hikko = setTimeout(() => { if (a.paused) { bar.hidden = bar.inert = true; document.body.classList.remove('playing') } }, 9000) }
pos.oninput = () => { if (a.duration) a.currentTime = pos.value / 100 * a.duration }
DEN.forEach(x => { x.ontimeupdate = () => { if (x !== a || !a.duration) return; pos.value = a.currentTime / a.duration * 100; pos.style.setProperty('--p', pos.value + '%'); T.textContent = fun(a.currentTime); const n = tsugi_(ima); if (n && !mae && a.duration - a.currentTime < 25) { mae = 1; yobi(n); sonae(n) } }
x.onplay = x.onpause = () => { if (x === a) { iro(); hiku() } }; x.onended = () => { if (x !== a) return; const n = tsugi_(ima); iro(); if (n) machi_ = setTimeout(() => kiku(n), (FU[ima]?.tsugi?.ma || 0) * 1000) } })

/* ---- 弾く子 ---- 鳴っている楽器の子だけが、拍に合わせて弾く。鳴っていなければ、はじめの形で休む */
const KO = $$('.hiku').map(el => ({ el, k: 'y' + el.closest('[data-e]').dataset.e, g: el.dataset.g.split(' '), n: +el.dataset.n, d: +el.dataset.d, m: +el.dataset.k, f: -1 }))
let mawari = 0
function koma(o, f) { if (o.f === f) return; o.f = f; o.el.style.backgroundPosition = (o.n > 1 ? f % o.n / (o.n - 1) * 100 : 0) + '% ' + (o.d > 1 ? (f / o.n | 0) / (o.d - 1) * 100 : 0) + '%' }
function hiku() {
  cancelAnimationFrame(mawari); const j = ima && FU[ima], t = a.currentTime, on = !a.paused && !still.matches
  let i = 0; const H_ = j?.haku; if (on && H_) { let lo = 0, hi = H_.length - 1; while (lo < hi) { const m = lo + hi + 1 >> 1; H_[m] <= t ? lo = m : hi = m - 1 } i = lo }
  for (const o of KO) { const u = on && H_ && o.k === ima && o.g.some(g => j.gakki[g]?.some(([s, e]) => t >= s && t < e)); koma(o, u ? Math.floor((i % 2 + clamp((t - H_[i]) / ((H_[i + 1] ?? H_[i] + .9) - H_[i])) * .999) / 2 * o.m) : 0) }
  if (on) mawari = requestAnimationFrame(hiku)
}
KO.forEach(o => koma(o, 0))

/* ---- 場面 ---- つぎの絵は、灯りの所からひらく */
const E = $$('.mori>*'), S = $$('[data-b]').map(el => ({ el, e: E.find(e => e.dataset.e === el.dataset.b), ji: $('.naka', el), song: el.dataset.kyoku })), moto = E[0]
const shirami = $('.shirami') && { el: $('.shirami'), oya: $(`[data-b=${$('.shirami').closest('[data-e]').dataset.e}]`) }
let H = 0, yoyaku = 0, basho = -1
// 絵は、近づいた場面から読む。のこりは、頁が開ききってから一枚ずつ
const kuru = e => { if (!e || e.kita) return; e.kita = 1; const g = $('img', e), s = $('source', e); if (s?.dataset.srcset) s.srcset = s.dataset.srcset; if (g?.dataset.src) g.src = g.dataset.src; $$('.hiku', e).forEach(x => { x.style.backgroundImage = `url(${x.dataset.e_})` }); return g?.decode().catch(() => {}) }
const okuru = () => { yoyaku ||= requestAnimationFrame(kaku) }
function hakaru() { H = innerHeight; okuru() }
function kaku() {
  yoyaku = 0; const Y = S.map(s => s.el.getBoundingClientRect().top), hi = S.map((s, i) => i ? clamp((H * (i + 1 < S.length ? 1.5 : 1) - Y[i]) / (H * (i + 1 < S.length ? .75 : .55))) : 1); let ue = 0
  for (let i = 0; i < S.length; i++) if (hi[i] >= 1) ue = i
  S.forEach((s, i) => {
    const v = hi[i], st = s.e.style, mi = i >= ue && v > 0; st.visibility = mi ? 'visible' : 'hidden'
    if (mi) { if (i) kuru(s.e); const r = still.matches ? 1 : v; st.opacity = clamp(v * 1.6); st.setProperty('--r', r >= 1 ? '200%' : r * 118 + '%'); s.e.classList.toggle('hiraku', r < 1); const f = clamp(-Y[i] / s.el.offsetHeight + .2); if (!still.matches) st.setProperty('--z', (1 + f * .07).toFixed(4)) }
    if (s.ji) { const iri = i ? clamp((H * .7 - Y[i]) / (H * .4)) : 1, de = i + 1 < S.length ? 1 - clamp((H * 1.45 - Y[i + 1]) / (H * .33)) : 1, o = Math.min(iri, de); s.ji.style.opacity = o; s.ji.style.visibility = o < .02 ? 'hidden' : '' }
  })
  if (E[S.length]) E[S.length].style.visibility = 'hidden'
  if (ue !== basho) { basho = ue; const n = S[ue + 1]; if (n) kuru(n.e); const k = S[ue].song || n?.song; if (k) { yobi(k); sonae(k); if (!ima) fuda(k) } if (!ima && S[ue].song && !KYOKU[S[ue].song][1].includes('/yoru/')) yomu(S[ue].song) }
  if (shirami) { const r = shirami.oya.getBoundingClientRect(); shirami.el.style.opacity = clamp((H - r.top) / r.height).toFixed(3) }
}
addEventListener('scroll', okuru, { passive: true }); addEventListener('resize', hakaru); hakaru(); const aku = async () => { if (aita) return; aita = 1; basho = -1; hakaru(); if (!navigator.connection?.saveData) for (const e of E) await kuru(e) }
addEventListener('load', aku); setTimeout(aku, 2500)
document.documentElement.classList.add('yo')
})()
