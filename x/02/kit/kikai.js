/* © mitsulab. 機械の目（2026-12-15 本人の指示）。
   生き物の目と同じ一手（下の並び）で「機械の目」に切りかえると、AI やセンサーが同じ森から受けとるものが重なる：
   物の名前と確からしさの札（物体検出の出力の形）・温度の値（熱のセンサー。値は模式）・音の波形（この画面で鳴っている音をそのまま測る）。
   受けとれずにこぼれるもの（名前のない小さな生き物・におい・木もれ日のかすかな光）は、この目には映らない＝画面から消える。
   「人の目とくらべる」を押しているあいだは、こぼれたものが戻り、細い点線の輪で示す。
   「受けとりを広げる」を押すと、機械の受けとる幅が広がり（小さな物の名前・においのセンサー・弱い光）、こぼれていたものが札になって戻る。
   HP の一文「機械の環世界を広げると、世界を速く変えても、大切なものがこぼれ落ちなくなる」を体で確かめるための模式。
   森（umwelt.js）が一こまを描く前に pre()、描いたあとに post() を呼ぶ。 */
import * as THREE from 'three';
const U = window.__um, $ = id => document.getElementById(id);
const mob = () => innerWidth < 700;
const cv = document.createElement('canvas'); cv.id = 'kkCv'; cv.setAttribute('aria-hidden', 'true');
cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none';
$('stage').after(cv); const g = cv.getContext('2d');
const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'kkWide'; btn.hidden = true; btn.setAttribute('aria-pressed', 'false');
btn.innerHTML = '<i aria-hidden="true"></i>受けとりを広げる';
document.body.appendChild(btn);
/* 外で確かめる問い（答えは出さない）。字の影だけで、板は付けない */
const q = document.createElement('p'); q.id = 'kkQ'; q.hidden = true; q.innerHTML = '帰り道で、一つ探してみて。<br>機械が名前を付けられそうにないものは、どこにある？';
document.body.appendChild(q);
const css = document.createElement('style'); css.textContent = `
#kkWide{all:unset;position:fixed;z-index:6;box-sizing:border-box;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 20px 0 16px;border-radius:22px;cursor:pointer;right:calc(20px + env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top));
 border:1px solid rgba(170,226,236,.6);color:#eef5f2;font:500 13px "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.04em;text-shadow:0 0 3px #000,0 0 8px rgba(0,0,0,.8);touch-action:manipulation}
#kkWide[hidden]{display:none}
#kkWide i{width:10px;height:10px;border-radius:50%;border:1px solid #bfe9f4;flex:none}
#kkWide[aria-pressed=true]{border-color:#9bdcf0;box-shadow:0 0 0 1px #5cc8e0 inset}#kkWide[aria-pressed=true] i{background:#bfe9f4}
#kkWide:active{transform:scale(.96)}#kkWide:focus-visible{outline:2px solid #bfe3f0;outline-offset:2px}
@media (max-width:699px){#kkWide{right:auto;left:calc(16px + env(safe-area-inset-left));top:calc(70px + env(safe-area-inset-top))}}
#kkQ{position:fixed;z-index:5;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));width:min(560px,calc(100% - 40px));margin:0;text-align:center;pointer-events:none;
 color:#fff;font:700 17px/1.8 "Shippori Mincho","Hiragino Mincho ProN",serif;letter-spacing:.04em;text-shadow:0 1px 2px #000,0 0 4px #000,0 0 12px rgba(0,0,0,.9),0 0 26px rgba(0,0,0,.7)}
#kkQ[hidden]{display:none}
@media (min-width:700px) and (max-width:1080px){#kkQ{top:calc(84px + env(safe-area-inset-top))}}   /* 幅のせまい PC：右上のボタンの下へ */
@media (max-width:699px){#kkQ{top:calc(134px + env(safe-area-inset-top));font-size:15px;width:calc(100% - 40px)}}
body.kes-ar #kkWide,body.kur #kkWide,body.kes-ar #kkQ,body.kur #kkQ{display:none}`;
document.head.appendChild(css);

let wide = false; btn.onclick = () => { wide = !wide; btn.setAttribute('aria-pressed', String(wide)); U.talk?.([wide ? 'センサーを足しました。小さな虫の名前、花のにおい、弱い光。さっきこぼれていたものが、札になって戻ってきます。' : 'もとの幅に戻しました。名前のないものは、また見えなくなります。'], []); };

/* ---- 名前の札の元（森ができてから一度だけ作る） ---- */
let OBJ = null, hideList = [], lastRebuild = 0;
const hsh = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
function build() {
  const F = U.FOREST; if (!F || F.stub || !F.trunks?.length) return false;
  const o = [];
  for (const [x, z, r] of F.trunks) o.push({ k: '木', e: 'tree', c: .82 + hsh(x, z) * .15, p: new THREE.Vector3(x, 0, z), w: Math.max(.5, r * 4.2), h: 5.2, y0: 0 });
  const FL = { tora: 1, kanzou: 1, kikyo: 1, lily: 1, iris: 1, nade: 1, utsubo: 1, hotaru: 1, omi: 1, aji: 1 }, cells = new Map();
  for (const [k, l] of Object.entries(F.lists || {})) if (FL[k]) for (const it of l) { const key = Math.round(it.x / 2.2) + ',' + Math.round(it.z / 2.2); const c = cells.get(key) || { n: 0, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; c.n++; c.x0 = Math.min(c.x0, it.x); c.x1 = Math.max(c.x1, it.x); c.z0 = Math.min(c.z0, it.z); c.z1 = Math.max(c.z1, it.z); cells.set(key, c); }
  for (const c of cells.values()) if (c.n >= 3) { const x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; o.push({ k: '花', e: 'flower', c: .52 + hsh(x, z) * .26, p: new THREE.Vector3(x, 0, z), w: Math.max(.6, Math.max(c.x1 - c.x0, c.z1 - c.z0) + .3), h: .9, y0: 0, fl: 1 }); }
  for (const [x, z] of F.sunStones || []) o.push({ k: '石', e: 'rock', c: .74 + hsh(x, z) * .14, p: new THREE.Vector3(x, 0, z), w: 1.1, h: .55, y0: 0 });
  OBJ = o; return true;
}
function smalls() {   /* 名前のない小さな生き物（虫・ネズミ）＝機械の札の外 */
  const N = U.nat || {}, L = [];
  for (const b of [...(N.butterflies || []), N.ageha, N.bee, N.mouse, ...(U.residents || []).filter(r => r.userData.kind !== 'tori')]) if (b) L.push(b);
  return L;
}
const SMALLNAME = o => o === U.nat?.mouse ? ['ネズミ', 'mouse'] : (o.userData.kind === 'hachi' || o === U.nat?.bee) ? ['ハチ', 'bee'] : ['チョウ', 'butterfly'];

/* ---- 一こまの前：機械の目では、こぼれるものを消す ---- */
let on = false, was = [], comparing = false;
function setHidden(h) {
  if (h) { was = []; for (const o of [...smalls(), ...(U.FOREST?.shafts ? [U.FOREST.shafts] : [])]) { was.push([o, o.visible]); o.visible = false; } }
  else { for (const [o, v] of was) o.visible = v; was = []; }
}
function pre() {
  const now = U.lens === 'kikai' && U.chapter === 'umwelt';
  comparing = $('cmpBtn')?.getAttribute('aria-pressed') === 'true';
  if (now !== on) { on = now; btn.hidden = !on; q.hidden = !on; cv.style.display = on ? 'block' : 'none'; if (!on) { setHidden(false); g.clearRect(0, 0, cv.width, cv.height); wide = false; btn.setAttribute('aria-pressed', 'false'); } }
  if (!on) return;
  setHidden(false); if (!comparing && !wide) setHidden(true);
  if (!comparing && wide && U.FOREST?.shafts) U.FOREST.shafts.visible = true;   /* 弱い光のセンサー */
}

/* ---- 一こまのあと：札・温度・音の波を描く ---- */
const V = new THREE.Vector3(), cam = () => U.camera;
function proj(p) { V.copy(p).project(cam()); return { x: (V.x + 1) / 2 * innerWidth, y: (1 - V.y) / 2 * innerHeight, ok: V.z > -1 && V.z < 1 }; }
let an = null, td = null, lastDraw = 0, lvl = 0;
function tapAudio() { const A = U.AUD; if (an || !A?.ctx || !A.master) return; try { an = A.ctx.createAnalyser(); an.fftSize = 1024; A.master.connect(an); td = new Float32Array(an.fftSize); } catch (e) { an = null; } }
const MIN = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif', LINE = 'rgba(190,236,246,.82)', WARM = 'rgba(255,214,160,.95)';
/* 確からしさ・温度・においは、測った値でなく、こちらで作った値＝どの値にも「模式」を添える（2026-12-15 本人の決まり「サイエンスの正しさ」） */
const MF = () => `400 ${mob() ? 10 : 11}px ${MIN}`;
let used = [];   /* このこまで字を置いた所（重なる札は出さない） */
const hit = R => used.some(u => R[0] < u[2] + 6 && R[2] > u[0] - 6 && R[1] < u[3] && R[3] > u[1]);
let uiT = 0, uiR = []; const ui = () => { const t = performance.now(); if (t - uiT > 400) { uiT = t; uiR = ['#kkQ', '.qs-say.on', '.qs-bar', '#qgBar', '#qwMapB'].flatMap(q => { const e = document.querySelector(q), b = e && !e.hidden && e.getBoundingClientRect(); return b && b.width && b.height ? [[b.left, b.top - 2, b.right, b.bottom + 2]] : []; }); } return uiR; };   /* 画面の文字とボタンの所（札を重ねない） */
function label(x, y, k, e, c, pre, col = LINE) {
  g.font = `600 ${mob() ? 12 : 13}px ${MIN}`; const w1 = g.measureText(k).width; g.font = `italic 400 ${mob() ? 10 : 11}px ${MIN}`; const w2 = g.measureText(e).width;
  g.font = `500 ${mob() ? 11 : 12}px ui-monospace,Menlo,monospace`; const s = c.toFixed(2), w3 = g.measureText(s).width; g.font = MF(); const w4 = g.measureText('模式').width, W = w1 + w2 + w3 + w4 + 19;
  x = Math.max(6, Math.min(innerWidth - W - 6, x)); y = Math.max(16, y);
  const R = [x, y - 14, x + W, y + 5]; if (hit(R)) return false; used.push(R); if (pre) pre();
  g.fillStyle = col; g.font = `600 ${mob() ? 12 : 13}px ${MIN}`; g.fillText(k, x, y); g.font = `italic 400 ${mob() ? 10 : 11}px ${MIN}`; g.fillText(e, x + w1 + 4, y);
  g.font = `500 ${mob() ? 11 : 12}px ui-monospace,Menlo,monospace`; g.fillText(s, x + w1 + w2 + 10, y);
  g.font = MF(); g.fillText('模式', x + w1 + w2 + w3 + 15, y); return true;
}
function box(a, b, col = LINE) {   /* 細い枠と四隅の印（世界観の「面」の作法。板は塗らない） */
  const w = b.x - a.x, h = b.y - a.y, m = Math.min(10, w * .25, h * .25);
  g.strokeStyle = col; g.globalAlpha = .38; g.lineWidth = 1; g.strokeRect(a.x + .5, a.y + .5, w, h); g.globalAlpha = .95; g.lineWidth = 1.5; g.beginPath();
  for (const [x, y, dx, dy] of [[a.x, a.y, 1, 1], [b.x, a.y, -1, 1], [a.x, b.y, 1, -1], [b.x, b.y, -1, -1]]) { g.moveTo(x + dx * m, y); g.lineTo(x, y); g.lineTo(x, y + dy * m); }
  g.stroke(); g.globalAlpha = 1;
}
function rectOf(p, w, h, y0) {   /* 立てた箱（幅 w・高さ h）の画面の外接 */
  const R = cam().matrixWorld, rx = new THREE.Vector3().setFromMatrixColumn(R, 0).setY(0).normalize().multiplyScalar(w / 2);
  const pts = [[-1, y0], [1, y0], [-1, y0 + h], [1, y0 + h]].map(([s, y]) => proj(new THREE.Vector3(p.x + rx.x * s, y, p.z + rx.z * s)));
  if (pts.some(q => !q.ok)) return null;
  const a = { x: Math.min(...pts.map(q => q.x)), y: Math.min(...pts.map(q => q.y)) }, b = { x: Math.max(...pts.map(q => q.x)), y: Math.max(...pts.map(q => q.y)) };
  if (b.x < 0 || a.x > innerWidth || b.y < 0 || a.y > innerHeight) return null; return [a, b];
}
/* side＝体の枠 [左, 右]：札を体の外に出し、測った所とは細い線でつなぐ（顔にかからないように・12-16） */
function temp(x, y, k, t, side) { g.font = `500 ${mob() ? 11 : 12}px ui-monospace,Menlo,monospace`; const s = t.toFixed(1) + ' °C', w = g.measureText(s).width, fx = x; if (side) x = side[1] + w + 52 < innerWidth ? side[1] + 12 : side[0] - w - 50; if (side && x < 4) return; const R = [x - 3, y - 8, x + w + 38, y + 20]; if (hit(R)) return; used.push(R);
  if (side) { g.strokeStyle = WARM; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); const r = x > fx; g.moveTo(r ? side[1] : side[0], y); g.lineTo(r ? x - 4 : x + w + 38, y); g.stroke(); g.globalAlpha = 1; }
  g.fillStyle = WARM; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillText(s, x + 7, y + 4); g.font = MF(); g.fillText('模式', x + 12 + w, y + 4); g.fillText(k, x + 7, y + 17); }
function post() {
  if (!on) return; const now = performance.now(); if (now - lastDraw < 66) return; lastDraw = now;
  if (!OBJ && !build()) return;
  const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 4;
  const c = cam().position, fw = new THREE.Vector3(); cam().getWorldDirection(fw);
  if (comparing) {   /* 人の目：機械からこぼれたものに、点線の輪 */
    let first = true; g.setLineDash([3, 4]); g.strokeStyle = 'rgba(255,236,200,.9)'; g.lineWidth = 1.2;
    for (const o of smalls()) { if (!o.visible) continue; const wp = o.getWorldPosition(new THREE.Vector3()), dist = wp.distanceTo(c); if (dist > 14) continue; const q = proj(wp); if (!q.ok || q.x < 0 || q.x > W || q.y < 0 || q.y > H * .7) continue;
      const r = Math.min(60, Math.max(14, 90 / dist)); g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.stroke();
      if (first) { first = false; g.setLineDash([]); g.font = `500 ${mob() ? 12 : 13}px ${MIN}`; g.fillStyle = 'rgba(255,240,214,.95)'; g.fillText('機械からこぼれたもの', Math.min(W - 140, q.x + r + 6), q.y + 4); g.setLineDash([3, 4]); } }
    g.setLineDash([]); g.shadowBlur = 0; return;
  }
  /* 名前と確からしさ */
  const list = [];
  for (const o of OBJ) { const dx = o.p.x - c.x, dz = o.p.z - c.z, dist = Math.hypot(dx, dz); if (dist < .8 || dist > (o.fl ? 12 : 24)) continue; if ((dx * fw.x + dz * fw.z) / dist < .35) continue; list.push([dist, o]); }
  list.sort((a, b) => a[0] - b[0]);
  const top = mob() ? 196 : 130, cap = { 木: mob() ? 2 : 3, 花: mob() ? 2 : 3, 石: 1 }, cnt = {};   /* 上の押す所と重ねない・数を絞る（読める量に） */
  const y0 = mob() ? Math.round(H * .56) : Math.max(140, ($('guide')?.getBoundingClientRect().top || H) - 46); used = [[0, y0 - 14, W, y0 + 14], ...ui()];   /* 音の波の行は空けておく */
  const a = window.__aoi?.aoi; if (a && a.visible !== false) { const p = a.getWorldPosition(new THREE.Vector3()), r = rectOf(p, .62, 1.62, p.y); if (r && p.distanceTo(c) < 20) { label(r[0].x, r[0].y - 6, '人', 'person', .97, () => box(r[0], r[1])); temp((r[0].x + r[1].x) / 2, r[0].y + (r[1].y - r[0].y) * .1, '顔', 33.6, [r[0].x, r[1].x]); used.push([r[0].x, r[0].y, r[1].x, r[1].y]); /* 花や石の札を、碧の体に重ねない */ } }
  for (const [dist, o] of list) { if ((cnt[o.k] || 0) >= cap[o.k]) continue; const r = rectOf(o.p, o.w, o.h, o.y0); if (!r || r[0].y - 6 < top) continue; const cf = o.c * (1 - Math.max(0, Math.min(1, (dist - 6) / 18)) * .3); if (cf < .5) continue; if (label(r[0].x, r[0].y - 6, o.k, o.e, cf, () => box(r[0], r[1]))) cnt[o.k] = (cnt[o.k] || 0) + 1; }
  if (wide) for (const o of smalls()) { const wp = o.getWorldPosition(new THREE.Vector3()), dist = wp.distanceTo(c); if (!o.visible || dist > 12) continue; const q = proj(wp); if (!q.ok || q.x < 0 || q.x > W || q.y < 0 || q.y > H) continue; const s = Math.max(16, 110 / dist), [k, e] = SMALLNAME(o);
    const cf = .38 + hsh(o.id, 1.7) * .22, dr = () => box({ x: q.x - s / 2, y: q.y - s / 2 }, { x: q.x + s / 2, y: q.y + s / 2 }); label(q.x - s / 2, q.y - s / 2 - 6, k, e, cf, dr) || label(q.x - s / 2, q.y + s / 2 + 16, k, e, cf, dr); }
  /* 温度（熱のセンサー・値は模式）：足もとの土（日なた／日かげ）と、いちばん近い幹 */
  const F = U.FOREST, gp = new THREE.Vector3(c.x + fw.x * 3.2, 0, c.z + fw.z * 3.2), L = F?.lightAt ? F.lightAt(gp.x, gp.z) : .4, q1 = proj(gp);
  if (q1.ok && q1.y < H * .86) temp(q1.x - 40, q1.y, L > .45 ? '土（日なた）' : '土（日かげ）', 17.2 + L * 9.4);
  const ap = a ? proj(a.getWorldPosition(new THREE.Vector3()).setY(1.3)) : null;
  const tr = list.find(([dd, o]) => o.k === '木' && dd < 9); if (tr) { const q = proj(new THREE.Vector3(tr[1].p.x, 1.3, tr[1].p.z)); if (q.ok && q.y > top && (!ap || Math.hypot(ap.x - q.x, ap.y - q.y) > 110)) temp(q.x + 6, q.y, '幹', 18.4 + hsh(tr[1].p.x, tr[1].p.z) * 1.2); }
  const fl = list.find(([dd, o]) => o.fl && dd < 10); if (fl && wide) { const q = proj(new THREE.Vector3(fl[1].p.x, 1.25, fl[1].p.z)); if (q.ok) { g.fillStyle = 'rgba(214,236,190,.95)'; g.font = `500 ${mob() ? 11 : 12}px ${MIN}`; g.fillText('におい（花の揮発成分）・模式', Math.min(W - 180, q.x - 30), q.y); } }
  /* 音の波形：この画面で鳴っている音そのもの（強さは dBFS＝出せる最大を 0 とした値。空気の音の大きさの dB ではない） */
  tapAudio(); const x0 = W * (mob() ? .12 : .3), x1 = W * (mob() ? .78 : .7);
  g.shadowBlur = 0; g.strokeStyle = 'rgba(190,236,246,.7)'; g.lineWidth = 1.2; g.beginPath();
  let rms = 0; if (an) { an.getFloatTimeDomainData(td); for (let i = 0; i < td.length; i++) rms += td[i] * td[i]; rms = Math.sqrt(rms / td.length); }
  lvl = lvl * .8 + rms * .2; const N = 160; for (let i = 0; i <= N; i++) { const v = an ? td[Math.floor(i / N * (td.length - 1))] : 0; const x = x0 + (x1 - x0) * i / N, y = y0 - Math.max(-1, Math.min(1, v * 6)) * 14; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.shadowBlur = 4; g.fillStyle = LINE; g.font = `600 ${mob() ? 12 : 13}px ${MIN}`; g.fillText('音', x0 - 30, y0 + 4); g.font = `500 ${mob() ? 11 : 12}px ui-monospace,Menlo,monospace`;
  g.fillText(lvl > 1e-5 ? (20 * Math.log10(lvl)).toFixed(0) + ' dBFS' : '—', x1 + 8, y0 + 4);
  g.shadowBlur = 0;
}
window.__kikai = { pre, post };
