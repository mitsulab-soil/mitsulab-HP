// 音の間：three を待たずに、最初の画面と押せる物を先に出す（2026-12-15）。3D（app.js）はあとから同じ画の上に重なる。
// ここは three を読まない。書の置き場の表・題の扱い・目録・解説・音の切りかえは、3D が来る前から働く。
// 3D が要る操作（次の書へ歩く・元の書）は、3D が来たらすぐその順に行う（app.js の takePending）。
// © mitsulab. All rights reserved.
export const PLACE = [
  { id: 'oto', x: -0.4, z: 0.6, y: 2.45, form: 'relief', s: 1.08 },
  { id: '020', x: 4.2, z: 6.4, y: 0.07, form: 'floor', s: 1.2 },
  { id: '027', x: 3.0, z: -6.0, y: 3.0, form: 'relief', s: 1.0 },
  { id: '012', x: -7.4, z: 3.6, y: 2.55, form: 'relief', s: 0.95 },
  { id: '025', x: 7.8, z: 2.0, y: 2.85, form: 'ribbon', s: 0.95 },
  { id: '035', x: -4.4, z: -5.6, y: 2.9, form: 'layers', s: 1.0 },
  { id: '038', x: 8.0, z: -7.6, y: 2.8, form: 'relief', s: 0.9 },
  { id: '001', x: -8.4, z: -3.0, y: 2.75, form: 'scroll', s: 0.8 },
  { id: '008', x: 8.6, z: 7.4, y: 2.95, form: 'hang', s: 0.85 },
  { id: '007', x: -4.6, z: 7.6, y: 2.6, form: 'relief', s: 0.85 },
];
export const PAPER_ID = '034';
// 2026-11-10 第4周：本人 10-27「宇宙の話も削除」→ 書 020 の題は画面に出さず番号で呼ぶ（works.json の元の題は残す・戻すときはこの表から消す）
export const HIDE_TITLE = { '020': '書 020' };
export const sid = id => /^\d+$/.test(id) ? `Qualia${id}/sound` : '連作の芯の一字';
// 読むとちゅうで切れることがある（電波の切れ目など）。頁の頭で取りはじめた物（__saki）を先に待ち、だめなら少しずつ間をあけて五回まで読み直す
export async function yomu(u, k = 'json') {
  let er; const s = window.__saki && window.__saki[u]; if (s) { delete window.__saki[u]; try { return await s; } catch (e) { er = e; } }
  for (const ms of [0, 200, 400, 800, 1600]) { if (ms) await new Promise(r => setTimeout(r, ms)); try { const r = await fetch(u); if (r.ok) return await r[k](); er = new Error(r.status + ' ' + u); if (r.status < 500) break; } catch (e) { er = e; } }
  throw er;
}
export const metaP = yomu('data/works.json').then(meta => {
  meta.works.forEach(w => { if (HIDE_TITLE[w.id]) { w.title0 = w.title; w.title = HIDE_TITLE[w.id]; } });
  return meta;
});

const $ = id => document.getElementById(id);
export const pending = [];   // 3D が来る前に押された、3D の要る操作（順に行う）
let live = false;
export function takePending() { live = true; document.getElementById('poster')?.style.removeProperty('filter'); return pending.splice(0); }
/* 2027-01-01 広間が立つ前に触れた指を覚えておく：音の道をその指でひらき、部屋の明かりをふっと強める。広間が立ったら、その同じ所に触れたことにする（最後の一つだけ） */
{ const cv = document.getElementById('cv'); let d = null;
  cv.addEventListener('pointerdown', e => { if (live || e.button) return; d = { x: e.clientX, y: e.clientY };
    if (soundOn) try { const AC = window.AudioContext || window.webkitAudioContext; for (const k of ['__ac', '__ac2']) { const c = window[k] ||= new AC(); if (c.state !== 'running') c.resume(); } } catch (er) { /* 音の出せない端末 */ }
    const p = document.getElementById('poster'); if (p) p.style.filter = 'brightness(1.22)'; });
  addEventListener('pointerup', e => { if (live || !d) return; const i = pending.findIndex(a => a[0] === 'tap'); if (i >= 0) pending.splice(i, 1); if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) pending.push(['tap', d.x, d.y]); else document.getElementById('poster')?.style.removeProperty('filter'); d = null; }); }

// 目録：3D を待たずに作る（app.js は同じボタンをそのまま使う）
const listEl = $('works');
export const listP = metaP.then(meta => {
  if (listEl.children.length) return;
  const stops = [...PLACE.map(p => meta.works.find(w => w.id === p.id)).filter(Boolean).map(w => ({ w })), { paper: true, w: meta.works.find(w => w.id === PAPER_ID) }];
  stops.forEach((it, k) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<img class="wi" alt="" loading="lazy" decoding="async" width="90" height="60"><span class="wx"><span class="wn"></span><span class="wt"></span></span>`;
    b.querySelector('.wi').src = it.paper ? `data/orig/${it.w.id}.webp` : `data/thumb/${it.w.id}.webp`;
    b.querySelector('.wn').textContent = it.paper ? `紙の原本　${sid(it.w.id)}` : sid(it.w.id);
    b.querySelector('.wt').textContent = it.w.title;
    b.onclick = () => { closeSheets(); pending.push(['stop', k]); };
    li.appendChild(b); listEl.appendChild(li);
  });
}).catch(() => { });

// 目録・解説はその場でひらく。元の書は、どの書の前にいるかが要るので 3D が来てからひらく
// 目録の二つの見出し（書・言葉）
const tabs = { tabS: ['works'], tabK: ['wpane'] }; Object.keys(tabs).forEach(t => $(t).addEventListener('click', () => { for (const k in tabs) { $(k).setAttribute('aria-pressed', k === t); tabs[k].forEach(i => { $(i).hidden = k !== t; }); } }));
const sheets = { listBtn: $('list'), infoBtn: $('info'), origBtn: $('orig') };
let opener = null;
function closeSheets() { Object.entries(sheets).forEach(([b, s]) => { s.hidden = true; $(b).setAttribute('aria-expanded', 'false'); }); if (opener) { opener.focus(); opener = null; } }
for (const b of ['listBtn', 'infoBtn']) $(b).onclick = () => { const s = sheets[b], open = s.hidden; closeSheets(); if (open) { s.hidden = false; $(b).setAttribute('aria-expanded', 'true'); opener = $(b); s.querySelector('[data-close]').focus(); } };
Object.values(sheets).forEach(s => s.addEventListener('click', e => { if (live) return; if (e.target === s || e.target.closest('[data-close]')) closeSheets(); }));
addEventListener('keydown', e => { if (!live && e.key === 'Escape') closeSheets(); });
for (const b of ['origBtn', 'next', 'prev', 'allBtn']) $(b).onclick = () => pending.push([b]);

// 音の切りかえ（3D の前でも押せる。app.js は同じ保存の値から始める）
const sBtn = $('snd');
let soundOn = true; try { soundOn = localStorage.getItem('qsho-sound') !== 'off'; } catch (e) { /* 保存できない端末は入から */ }
const paintSnd = () => { sBtn.setAttribute('aria-pressed', soundOn); sBtn.textContent = soundOn ? '♪ 音あり' : '音なし'; };
paintSnd();
sBtn.onclick = () => { soundOn = !soundOn; paintSnd(); try { localStorage.setItem('qsho-sound', soundOn ? 'on' : 'off'); } catch (e) { /* 何もしない */ } };
