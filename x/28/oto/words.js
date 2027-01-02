// © mitsulab. 音の間 ── 書と「◯◯の音」の言葉と、その音の形を、一つの広間に（2026-11-09 集約 ／ 2026-12-15 音の言葉 x/07 を統合）
// 光＝一つの言葉。触れると、その言葉から組み立てた音が鳴り、音の形（波のかたち・粒の流れ・音の彫刻）が目の前に立つ。鳴り終わった形は広間に残り、触れるとまた鳴る。
// 高さ・刻み・こもり・こだま・近い遠い・柔らかい硬い・暗い明るい、二つを重ねる、自分の「◯◯の音」を書いて鳴らす＝音の言葉と同じ規則・同じ合成。どこにも保存・送信しない。
import * as THREE from 'three';
import './sounds.js?v=20261215o';
import './hidden.js';
import './gain.js';
import { QSynth, seedOf, readingOf } from './synth.js?v=0103b';
import { WORLDS } from './world.js?v=20261215o';
import { PERFORMANCE_DEFAULTS, filterHz, rhythmHz } from './performance-fx.js';
import { createForms, createHalo, TAP } from './forms.js?v=1224a';

const DIMW = /不可視|結晶|自体|破壊|死|滅|虚|無|意識|輪廻|AI|俯瞰|点群|データ|毛並み|アルゴリズム|ピクセル|デジタル|ノイズ|波形|周波数/;
const DARK = /悪魔|髑髏|恐|墓|痛|傷|邪|戦|崩壊|畜産|痩せ|免疫|細胞/;
const clean = t => String(t).replace(/(?:の音){2,}$/, 'の音');
const EN = /[?&]lang=en\b/.test(location.search);

export function initWords({ scene, cam, P, works, mobile, RM, soundOk, cap, onWord, keepOut, HALF, START, warm, sing }) {
  TAP.f = sing || null;
  const $ = id => document.getElementById(id), D = window.QS_SOUNDS, TAG = Object.fromEntries(D.tags.map(t => [t.id, t.ja]));
  const seen = new Set(), items = D.items.filter(i => /の音$/.test(i.t) && !(window.QS_HIDDEN || []).includes(i.n)).map(i => ({ ...i, t: clean(i.t) })).filter(i => !seen.has(i.t) && seen.add(i.t));
  const syn = new QSynth(), sec = new QSynth(), forms = createForms({ scene, mobile, RM }), halo = createHalo({ scene, mobile });
  const nemu = new Set(), nemuW = new WeakSet(), nemuF = c => { if (!c || c.state === "suspended" || c.state === "closed") return; nemu.add(c); c.suspend().catch(() => {}); }; document.addEventListener("visibilitychange", () => { for (const c of new Set([syn.ctx, sec.ctx])) { if (!c) continue; if (!nemuW.has(c)) { nemuW.add(c); c.addEventListener("statechange", () => { if (document.hidden && c.state === "running") nemuF(c); }); } if (document.hidden) nemuF(c); else if (nemu.delete(c)) c.resume().catch(() => {}); } });   // 画面を離れたら音を止め、戻ったら続きから。離れているあいだに起き上がっても、また止める（2026-12-31）
  // 押す前の空き時間に、音の道すじ・雑音・残響と、形の入れ物を用意しておく（押してから鳴る・立つまでを 0.1 秒以内に）
  setTimeout(() => syn.prewarm(Object.values(WORLDS)), 900);
  addEventListener('pointerdown', () => { if (syn.ctx) syn.ensure(); }, { capture: true, passive: true });
  let seed = 9109; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const kanji = s => new Set([...s].filter(c => /[一-鿿]/.test(c) && c !== '音')), titleOf = it => it.w && (it.w.title0 || it.w.title);

  /* ── 光の置き場 ── 入口から「音」の書へ、ゆるく曲がる一本の道。あとは広間ぜんたいに */
  const PRI = [274, 429, 805, 404], pts = []; let nC = 0; items.sort((a, b) => (PRI.includes(b.n) ? 1 : 0) - (PRI.includes(a.n) ? 1 : 0));
  const f0 = new THREE.Vector3(-Math.sin(START.yaw), 0, -Math.cos(START.yaw)), r0 = new THREE.Vector3(-f0.z, 0, f0.x);
  for (const it of items) {
    const onWork = works.find(w => titleOf(w) === it.t); let x, y, z, front = false;
    if (onWork) { x = onWork.x; z = onWork.z + .9; y = onWork.form === 'floor' ? .9 : Math.min(2.4, (onWork.y || 2) - .9); }
    else { for (let k = 0; k < 24; k++) { x = (R() * 2 - 1) * (HALF - 1.4); z = (R() * 2 - 1) * (HALF - 1.4); const dx = x - START.x, dz = z - START.z, a = dx * f0.x + dz * f0.z, b = Math.abs(dx * r0.x + dz * r0.z); if (works.every(w => Math.hypot(w.x - x, w.z - z) > 2) && !(a > -1 && a < 7 && b < a * .5 + 1)) break; } y = .7 + R() * 2; [x, z] = keepOut(x, z); }
    if (!onWork && nC < 12 && (PRI.includes(it.n) || ((it.tag === 'mizu' || it.tag === 'seimei') && it.t.length <= 12 && !DIMW.test(it.t) && !DARK.test(it.t)))) { const a = 2.7 + nC * .36, b = (mobile ? .62 : 1.5) * Math.sin(nC * .62 - 1.15) * (a / 4.4); x = START.x + f0.x * a + r0.x * b; z = START.z + f0.z * a + r0.z * b; y = .98 + nC * .02 + Math.sin(nC * 1.3) * .09; nC++; front = true; }
    pts.push({ it, name: it.t, p: new THREE.Vector3(x, y, z), k: kanji(it.t), glow: front ? 1 : 0, ph: R() * 6.28, onWork, front, dim: !onWork && (it.t.length > 16 || DIMW.test(it.t) || DARK.test(it.t)) });
  }
  const CAP = pts.length + 24, g = new THREE.BufferGeometry(), pos = new Float32Array(CAP * 3), col = new Float32Array(CAP * 3), sz = new Float32Array(CAP);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: 'attribute float size; attribute vec3 color; uniform float uPx; varying vec3 vC; varying float vS; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.); gl_PointSize = clamp(size * uPx * (46. / -mv.z), 2.2, 64.); vS = gl_PointSize / uPx; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vC; varying float vS; void main(){ float r = length(gl_PointCoord - .5); float k = smoothstep(6., 16., vS); float core = exp(-r * r * mix(22., 190., k)); float halo = exp(-r * r * 26.) * .22 * k; float a = (core + halo) * smoothstep(.5, .36, r); gl_FragColor = vec4(vC * a * 1.3, a); }' });
  const cloud = new THREE.Points(g, mat); cloud.frustumCulled = false; cloud.renderOrder = 3; scene.add(cloud);
  // 書と言葉をつなぐ細い線
  const lg = new THREE.BufferGeometry(), lpos = new Float32Array(8 * 12 * 6); lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  const lm = new THREE.LineBasicMaterial({ color: 0xd9c49a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), lines = new THREE.LineSegments(lg, lm); lines.frustumCulled = false; scene.add(lines); let lineT = 0;
  // 近くの光には、その言葉を小さく浮かべる
  const ji = scene.userData.ji, mkLabel = () => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, opacity: 0, fog: false, toneMapped: false }), s = new THREE.Sprite(m); m.onBeforeCompile = z => { z.fragmentShader = z.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -.8);'); }; s.renderOrder = 6; s.userData = { cv, tx, q: null }; ji.scene.add(s); return s; };
  const sv = new THREE.Vector3(), labels = Array.from({ length: mobile ? 2 : 4 }, mkLabel);
  const draw = (s, q) => { const { cv, tx } = s.userData, x = cv.getContext('2d'); x.clearRect(0, 0, 1024, 128); const F = k => x.font = `600 ${k}px "Shippori Mincho","Hiragino Mincho ProN",serif`; F(44); x.textBaseline = 'middle'; { const w = x.measureText(q.name).width; if (w > 950) F(Math.floor(44 * 950 / w)); }
  x.save(); x.shadowColor = '#05080e'; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.shadowOffsetX = 2048; for (const [b, w, n] of [[30, 6, 2], [10, 3, 1]]) for (let i = 0; i < n; i++) { x.shadowBlur = b; x.lineWidth = w; x.strokeText(q.name, 34 - 2048, 66); } x.restore(); x.fillStyle = q.onWork ? '#f3dcae' : '#eef4f7'; x.fillText(q.name, 34, 66);   /* 文字の後ろに板を敷かない：明るい障子の前でも読めるように、字の影だけを濃く重ねる（影だけを描くため、字そのものは画の外に置く） */ s.userData.tw = Math.min(1, (x.measureText(q.name).width + 40) / 1024); tx.needsUpdate = true; s.userData.q = q; };
  document.fonts?.load?.('600 44px "Shippori Mincho"', '音').then(() => labels.forEach(s => s.userData.q && draw(s, s.userData.q))).catch(() => { });

  /* ── 鳴らす ── */
  const el = { play: $('play'), views: $('views'), knobs: $('knobs'), mixB: $('bLayer'), tuneB: $('bTune'), ratio: $('mixRow') };
  let cur = null, A = null, armed = false, mixing = false, nPick = 0, outDone = false, muted = null, queued = null;
  const V = { pitch: 0, rhythm: 0, filter: 100, echo: 0 }, T = { dist: .5, hard: .5, light: .5 };
  function mute() { const off = !soundOk(); if (!syn.analyser || muted === off) return; muted = off; try { if (off) syn.analyser.disconnect(syn.ctx.destination); else syn.analyser.connect(syn.ctx.destination); } catch (e) { /* つなぎ直しだけ */ } }   // 音なしのときも、形は同じ音から立つ（音は出さない）
  function balance() { const r = +$('mixRatio').value / 100; syn.out?.gain.setTargetAtTime(mixing ? .9 * Math.sqrt(1 - r) * 1.2 : 1.45, syn.ctx.currentTime, .04); sec.out?.gain.setTargetAtTime(.9 * Math.sqrt(r) * 1.2, sec.ctx.currentTime, .04); }
  const clearOfWorks = (x, z, r) => works.every(w => w.form === 'floor' || Math.hypot(w.x - x, w.z - z) > r);
  function spot(q) {   // 見ている向きの、書にいちばん重ならない所（PC は横へ、スマホは書の下へ）
    const D0 = mobile ? 4.0 : 4.1, yw = P.turn != null ? P.turn : P.yaw, lim = mobile ? .06 : .4, H = mobile ? 1.34 : 1.62; let best = null, bs = -1e9;
    const near = works.filter(w => w.form !== 'floor').map(w => { const d = Math.hypot(w.x - P.x, w.z - P.z); let a = Math.atan2(-(w.x - P.x), -(w.z - P.z)) - yw; a = Math.atan2(Math.sin(a), Math.cos(a)); return { a, d, r: .5 * Math.max(w.sho ? w.sho.width : 2, 1.4) / Math.max(d, 1) }; }).filter(w => w.d < 10.5 && Math.abs(w.a) < 1);
    let lean = Math.atan2(-(q.p.x - P.x), -(q.p.z - P.z)) - yw; lean = Math.atan2(Math.sin(lean), Math.cos(lean));
    for (const D of [D0, D0 - .7, D0 - 1.4]) for (let i = -4; i <= 4; i++) { const a = lim * i / 4, x = P.x - Math.sin(yw + a) * D, z = P.z - Math.cos(yw + a) * D; if (Math.abs(x) > HALF - 1.2 || Math.abs(z) > HALF - 1.2) continue;
      let s = -Math.abs(a) * .25 - Math.abs(a - Math.max(-lim, Math.min(lim, lean))) * .08 - (D0 - D) * .25 - (clearOfWorks(x, z, 1.5) ? 0 : 3); if (!mobile) for (const w of near) s -= Math.max(0, w.r + 1.05 / D - Math.abs(w.a - a)) * (w.d < 8.5 ? 1 : .45); if (s > bs) { bs = s; best = new THREE.Vector3(x, H, z); } }
    return best || new THREE.Vector3(P.x - Math.sin(yw) * 3, H, P.z - Math.cos(yw) * 3);
  }
  function rest(f, at) {   // 前の形が残る所：新しい形・書・ほかの形・人から離れた、いちばん近い所
    let best = null, bs = 1e9; for (let x = -10.4; x <= 10.5; x += 1.3) for (let z = -10.4; z <= 10.5; z += 1.3) { if (!clearOfWorks(x, z, 2.1) || Math.hypot(x - at.x, z - at.z) < 2.6 || Math.hypot(x - P.x, z - P.z) < 4.6) continue; if (forms.all.some(o => o !== f && o.used && o !== forms.cur && Math.hypot(o.to.x - x, o.to.z - z) < 2.2)) continue; const s = Math.hypot(x - f.to.x, z - f.to.z); if (s < bs) { bs = s; best = [x, z]; } }
    if (best) forms.retire(f, new THREE.Vector3(best[0], 1.5 + .5 * ((f.at * .37) % 1), best[1])); else f.used = f.grp.visible = false;
  }
  let tok = 0; $('bStop').addEventListener('click', () => tok++);
  function play(q, B = null) {
    if (!syn.ensure()) return; mute(); mixing = !!B; A = q; cur = B || q;
    const d = { ...T }, my = ++tok; let dur = readingOf(q.it).dur; if (B) dur = Math.max(dur, readingOf(B.it).dur);
    syn.stop(.12); if (sec.ctx) sec.stop(.12);
    /* 2026-12-16 押したこまでは題と形だけを描き、音は描いた直後に組み立てる（見た目の反応を待たせない。音の遅れは一こまぶん） */
    const sound = () => { if (my !== tok || sound.done) return; sound.done = true; syn.setPerformance(V); syn.play(q.it, d);
      if (B) { if (!sec.ctx) { sec.attach(syn.ctx); sec.lim.disconnect(); sec.lim.connect(syn.lim); } sec.setPerformance({ pitch: V.pitch }); sec.play(B.it, d); } balance(); };
    queueMicrotask(sound);   /* 2027-01-01 次のこまを待たない：はじめて触れたこまは長くなることがあり、音まで一緒に遅れていた */
    const sd = (seedOf(q.name) ^ (B ? seedOf(B.name) : 0) ^ Math.round(T.dist * 100 + T.hard * 1e4 + T.light * 1e6)) | 0, name = B ? `${q.name.replace(/の音$/, '')}／${B.name}` : q.name;
    const at = spot(B || q), keep = forms.cur && forms.cur.q && forms.cur.q.src === q && !B && forms.cur.on, prev = forms.cur;
    if (keep || (B && prev)) at.copy(prev.to);
    if (keep || (B && prev)) { prev.used = prev.grp.visible = false; }   // 同じ言葉の鳴らし直し・重ねたときは、その場で育て直す
    const f = forms.start({ name, src: q, B }, at, Math.atan2(P.x - at.x, P.z - at.z), dur, sd); if (prev && prev !== f && prev.used) rest(prev, at);
    { const yw = P.turn != null ? P.turn : P.yaw, a = Math.atan2(-(at.x - P.x), -(at.z - P.z)) - yw; f.word.me.position.x = (Math.atan2(Math.sin(a), Math.cos(a)) < -.06 ? -1 : 1) * (mobile ? .98 : .74); f.word.me.position.x *= !mobile && f.word.me.position.x > 0 ? 2 : 1; }   // 縦書きの言葉は、画面の内側に立てる
    for (const w of [q, B]) if (w) { w.glow = 1; w.fly = f; }
    document.body.classList.add('is-word'); el.play.classList.add('on'); paintLayer();
    const tg = x => x.onWork ? '書になった言葉' : x.own ? 'いま書いた言葉' : (TAG[x.it.tag] || '言葉');
    cap(B ? '二つの言葉を重ねた音' : `${tg(q)}`, name, VIEWTX[forms.kind], name.length > 16); onWord && onWord(f);
    document.querySelectorAll('#wlist [aria-current]').forEach(b => b.removeAttribute('aria-current')); q.btn?.setAttribute('aria-current', 'true');
    if (q.onWork && q.onWork.sho) { halo.on(q.onWork, syn.analyser, syn.ctx.sampleRate); q.onWork.sho.kickT = .5; }   // 書になった言葉は、その書の後ろにも音の光が立つ
    try { history.replaceState(null, '', q.it.n > 0 ? '#' + q.it.n : location.pathname + location.search); } catch (e) { /* 何もしない */ }
    if (++nPick >= 3 && !outDone) { outDone = true; setTimeout(() => ask(), 9000); }
  }
  const VIEWTX = { flow: '琥珀の糸ほど低い音、青白い糸ほど高い音。先ほど、前に鳴った音。', wave: '一すじが、その瞬間の音の波。手前が鳴りはじめ、奥が終わり。', sculpt: '低い音・中ほどの音・高い音の強さが流れになって、枝が伸びる。' };
  function ask() { const a = $('away'); a.hidden = false; forms.hush = true; clearTimeout(ask.t); ask.t = setTimeout(askOff, 14000); }
  function askOff() { $('away').hidden = true; forms.hush = mobile && !el.knobs.hidden; }   // 三つ聴いたら、耳を外へ
  $('away').onclick = askOff;
  function choose(q) { if (armed && A && q !== A) { armed = false; play(A, q); } else { armed = false; play(q); } }

  function pick(x, y) {
    const lim = mobile ? 44 : 32, v = tv; let best = null, bd = lim;
    for (const q of pts) { if (q.fly && q.fly.used && (q.fly.q.src === q || q.fly.q.B === q)) continue; v.copy(q.p).project(cam); if (v.z > 1 || v.z < -1) continue; const dist = q.p.distanceTo(cam.position); if (dist > 9) continue; const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); if (d < bd) { bd = d; best = q; } }
    if (best) { choose(best); return { kind: 'word', q: best }; }
    const f = forms.pick(x, y, cam); if (f) { if (f.q.B) play(f.q.src, f.q.B); else choose(f.q.src); return { kind: 'form', f }; }
    if (queued) { const q = queued; queued = null; choose(q); return { kind: 'word', q }; }
    return null;
  }
  function touchWork(it) {   // 書に触れた：触れた所から音が光の糸になって流れ出し、同じ字を持つ言葉の光へ線がのびる
    const tp = it.snd && it.snd.tap(); if (tp) halo.on(it, tp.an, tp.sr);
    const k = kanji(titleOf(it) || ''), rel = k.size ? pts.map(q => ({ q, n: [...q.k].filter(ch => k.has(ch)).length })).filter(o => o.n > 0).sort((a, b) => b.n - a.n).slice(0, 8) : [];
    const fr = new THREE.Vector3(it.x, it.form === 'floor' ? .3 : (it.sho ? it.sho.group.position.y : 2.2), it.z); lpos.fill(0);
    rel.forEach((o, i) => { o.q.glow = Math.max(o.q.glow, .8); const p = o.q.p, sg = 12, A = [0, 0, 0], h = (i % 2 ? .5 : -.35) + .12 * i, at = k => { const e = k / sg, b = 4 * e * (1 - e); A[0] = fr.x + (p.x - fr.x) * e + b * h * .5; A[1] = fr.y + (p.y - fr.y) * e + b * (.35 + .08 * i); A[2] = fr.z + (p.z - fr.z) * e - b * h * .5; return A; }; for (let k = 0; k < sg; k++) { lpos.set(at(k), (i * sg + k) * 6); lpos.set(at(k + 1), (i * sg + k) * 6 + 3); } }); lg.attributes.position.needsUpdate = true; lg.setDrawRange(0, rel.length * 24); lineT = rel.length ? 4.5 : 0;
    document.body.classList.remove('is-word');
  }

  /* ── 自分の「◯◯の音」── */
  const RULE = [['mizu', /雨|水|川|海|滴|波|雪|霧/], ['toshi', /機械|金属|都市|電車|歯車/], ['seimei', /木|森|土|鳥|虫|葉|息/], ['uchu', /星|宇宙|月|銀河/], ['iro', /光|色|虹|青|赤/], ['toki', /時間|記憶|過去|未来/], ['kotoba', /言葉|文字|声/]]; let nOwn = 0;
  function write(txt) {
    let t = String(txt || '').trim().normalize('NFKC').replace(/の?音?$/, ''); if (!t) return false; t = t.slice(0, 38) + 'の音'; let q = pts.find(x => x.name === t);
    if (!q) { const it = { n: -(seedOf(t) + 1), t, tag: RULE.find(([, r]) => r.test(t))?.[0] || 'kokoro' }, o = { it, name: t, p: spot({ p: new THREE.Vector3(P.x - Math.sin(P.yaw) * 3, 1.3, P.z - Math.cos(P.yaw) * 3) }), k: kanji(t), glow: 1, ph: 0, own: true, front: false }; if (nOwn >= 24) { const i = pts.findIndex(x => x.own); pts.splice(i, 1); nOwn--; } pts.push(o); nOwn++; q = o; g.setDrawRange(0, pts.length); }
    choose(q); return true;
  }
  const askF = $('ask'), askI = $('newSound');
  $('bWrite').onclick = () => { askF.hidden = !askF.hidden; $('bWrite').setAttribute('aria-expanded', !askF.hidden); if (!askF.hidden) askI.focus(); };
  askF.onsubmit = e => { e.preventDefault(); if (write(askI.value)) { askI.value = ''; askI.blur(); askF.hidden = true; $('bWrite').setAttribute('aria-expanded', 'false'); } else askI.focus(); };
  let first = [429, 805, 404, 800, 485]; const bright = pts.filter(q => !q.dim && !q.onWork);
  $('bAny').onclick = () => { const n = first.shift(); choose((n && pts.find(q => q.it.n === n)) || bright[Math.floor(Math.random() * bright.length)]); };

  /* ── 見え方・つまみ・重ねる ── */
  const paintKind = () => el.views.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === forms.kind));
  el.views.querySelectorAll('button').forEach(b => b.onclick = () => { forms.setKind(b.dataset.view); paintKind(); if (cur) $('capRd').textContent = VIEWTX[forms.kind]; }); paintKind();
  function paintLayer() { el.mixB.setAttribute('aria-pressed', armed || mixing); el.mixB.textContent = armed ? '光を選ぶ' : mixing ? '重ねている' : '重ねる'; el.ratio.hidden = !mixing; $('mixRow2').hidden = !mixing; document.body.classList.toggle('is-layer', armed); }
  el.mixB.onclick = () => { if (mixing) { mixing = armed = false; play(A); return; } if (!A) return; armed = !armed; paintLayer(); if (armed) cap('重ねる', 'もう一つの光に触れると、いまの音に重なる', '', true); else cap(TAG[A.it.tag] || '言葉', A.name, VIEWTX[forms.kind], A.name.length > 16); };
  el.tuneB.onclick = () => { const o = el.knobs.hidden; el.knobs.hidden = !o; el.tuneB.setAttribute('aria-pressed', o); document.body.classList.toggle('is-tune', o); forms.hush = !$('away').hidden || (mobile && o); };
  const out = { dPitch: v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v) + ' 半音', dRhythm: v => rhythmHz(v) ? rhythmHz(v) + ' 回/秒' : 'なし', dFilter: v => { const h = filterHz(v); return h >= 1000 ? (h / 1000).toFixed(1).replace(/\.0$/, '') + ' kHz' : Math.round(h) + ' Hz'; }, dEcho: v => +v ? v + ' %' : 'なし' }, key = { dPitch: 'pitch', dRhythm: 'rhythm', dFilter: 'filter', dEcho: 'echo' };
  const perf = () => { for (const i in key) { V[key[i]] = +$(i).value; const s = out[i](+$(i).value); $(i.replace('d', 'v')).textContent = s; $(i).setAttribute('aria-valuetext', s); } if (syn.ctx) { syn.setPerformance(V); if (sec.ctx) sec.setPerformance({ pitch: V.pitch }); } };
  for (const i in key) $(i).oninput = () => { perf(); if (!syn.playing && !sec.playing && A) { clearTimeout(perf.t); perf.t = setTimeout(() => mixing ? play(A, cur) : play(A), 160); } };
  for (const [i, k] of [['dDist', 'dist'], ['dHard', 'hard'], ['dLight', 'light']]) $(i).onchange = () => { T[k] = +$(i).value / 100; if (A) mixing ? play(A, cur) : play(A); };
  $('mixRatio').oninput = balance;
  $('bReset').onclick = () => { $('dPitch').value = $('dRhythm').value = $('dEcho').value = 0; $('dFilter').value = PERFORMANCE_DEFAULTS.filter; for (const i of ['dDist', 'dHard', 'dLight']) $(i).value = 50; T.dist = T.hard = T.light = .5; $('mixRatio').value = 50; perf(); if (A) mixing ? play(A, cur) : play(A); };
  $('bStop').onclick = () => { syn.ctx && syn.stop(.06); sec.ctx && sec.stop(.06); };
  perf();

  /* ── 言葉の目録（さがす）── */
  const list = $('wlist'), rank = q => (q.front ? 0 : q.onWork ? 1 : q.dim ? 4 : q.it.tag === 'mizu' || q.it.tag === 'seimei' || q.it.tag === 'iro' ? 2 : 3), LS = [...pts].sort((a, b) => rank(a) - rank(b) || (rank(a) > 1 ? a.name.length - b.name.length : 0) || a.it.n - b.it.n);
  let made = false; function fillList() { if (made) return; made = true; const fr = document.createDocumentFragment(); LS.forEach(q => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span class="wt"></span><span class="wn"></span>'; b.firstChild.textContent = q.name; b.lastChild.textContent = TAG[q.it.tag] || ''; b.onclick = () => { window.__closeSheets?.(); choose(q); }; q.btn = b; q.li = li; li.append(b); fr.append(li); }); list.append(fr); $('wcount').textContent = LS.length + ' の言葉'; }
  (window.requestIdleCallback || (f => setTimeout(f, 2500)))(fillList, { timeout: 6000 });
  $('wq').oninput = () => { fillList(); const s = $('wq').value.trim(); let n = 0; LS.forEach(q => { const ok = !s || q.name.includes(s) || (TAG[q.it.tag] || '').includes(s); q.li.hidden = !ok; if (ok) n++; }); $('wcount').textContent = n ? n + ' の言葉' : 'この言葉は、まだありません。書いて鳴らせます。'; };
  $('tabK').addEventListener('click', fillList);

  /* ── 毎こま ── */
  const base = new THREE.Color(0xbfd8e6), warmC = new THREE.Color(0xf1cf92), ownC = new THREE.Color(0xa8f0dc), c = new THREE.Color(), tv = new THREE.Vector3(), fv = new THREE.Vector3(); let lblT = 0, prewT = 0, nBuilt = 0;
  g.setDrawRange(0, pts.length);
  /* 2027-01-01 形の入れ物を、だれも触れていないあいだに一こまだけ、明るさ 0 で描いておく（はじめて立つ時に、形の大きな表を GPU へ送って 0.1 秒止まっていた） */
  const karaE = f => { if (f.used) return; f.word.set('音の音'); const U = [f.flow.U, f.wave.U, f.sc.U]; U.forEach(u => u.uK.value = 0); f.grp.visible = f.fT.visible = f.wT.visible = f.sc.ls.visible = true; requestAnimationFrame(() => requestAnimationFrame(() => { f.show(); if (!f.used) f.grp.visible = false; })); };
  function tick(dt, t) {
    mute();
    for (let i = 0; i < pts.length; i++) { const q = pts[i], f = q.fly && q.fly.used && (q.fly.q.src === q || q.fly.q.B === q) ? q.fly : null; q.glow = Math.max(q.front ? (t < 40 || !nPick ? .55 : .25) : 0, q.glow - dt * .35);
      if (f) { q.at = Math.min(1, (q.at || 0) + dt * 2.4); } else if (q.at > 0) q.at = Math.max(0, q.at - dt * .8);
      const e = q.at ? q.at * q.at * (3 - 2 * q.at) : 0; let x = q.p.x, y = q.p.y + Math.sin(t * .4 + q.ph) * .05, z = q.p.z; if (e && q.fly) { const gp = q.fly.grp.position; x += (gp.x - x) * e; y += (gp.y - y) * e; z += (gp.z - z) * e; }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; const pulse = q.front && !nPick ? .25 * Math.max(0, Math.sin(t * 1.5 - i * .5)) : 0;
      c.copy(q.onWork ? warmC : q.own ? ownC : base).multiplyScalar((.55 + q.glow * 1.3 + pulse) * (1 - .6 * e) * (armed ? 1.5 : 1)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; sz[i] = (q.onWork ? 2.2 : q.front ? 3.0 : q.own ? 2.6 : 1.25) * (1 + q.glow * .7 + pulse); }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = true;
    forms.tick(dt, syn.analyser, syn.ctx ? syn.ctx.sampleRate : 48000, cam); halo.tick(dt);
    prewT += dt; if (prewT > .35 && nBuilt < forms.N && t > 1.2) { prewT = 0; nBuilt++; const f = forms.build(); if (nBuilt === 1) ji.warm(cam); if (nBuilt > 1) karaE(f); if (nBuilt === 1 && warm) { f.grp.visible = true; f.fT.visible = f.wT.visible = f.sc.ls.visible = true; warm([f.grp, halo.grp]).then(() => { f.show(); if (!f.used) f.grp.visible = false; karaE(f); if (!halo.it) halo.grp.visible = false; window.__formsReady = true; }); } }
    lblT -= dt; if (lblT <= 0) { lblT = .4; cam.getWorldDirection(fv); const near = []; for (const q of pts) { if (q.dim || q.at > 0) continue; tv.copy(q.p).sub(cam.position); const d = tv.length(), dot = tv.dot(fv) / d; if (d < (q.front ? 7.2 : 3.4) && dot > (mobile ? .93 : .84)) near.push({ q, d }); } near.sort((a, b) => (b.q.front ? 1 : 0) - (a.q.front ? 1 : 0) || a.d - b.d);
      const kb = document.querySelector('#koto.on p')?.getBoundingClientRect(), av = forms.avoid && forms.avoid(), kp = av ? sv.copy(av).project(cam) : null, kx = kp && kp.z < 1 ? (kp.x + 1) / 2 * innerWidth : -999, ky = kp ? (1 - kp.y) / 2 * innerHeight : 0, use = [], max = forms.cur && forms.cur.on ? (mobile ? 0 : 1) : labels.length; for (const o of near) { if (use.length >= max) break; tv.copy(o.q.p).project(cam); const X = (tv.x + 1) / 2 * innerWidth, Y = (1 - tv.y) / 2 * innerHeight; if (X < 6 || X > innerWidth - 6) continue; if (kb && Y > kb.top - 22 && Y < kb.bottom + 66 && X > kb.left - 260 && X < kb.right + 260) continue; if (Math.abs(X - kx) < 190 && Y > ky - 90 && Y < ky + 30) continue;   /* こびっとのひとこと・体と重ねない */ if (use.some(u => Math.abs(u.Y - Y) < (mobile ? 40 : 34) && Math.abs(u.X - X) < 300)) continue; use.push({ q: o.q, X, Y }); }
      labels.forEach(s => { if (s.userData.q && !use.some(u => u.q === s.userData.q)) s.userData.gone = true; }); for (const u of use) { const h = labels.find(s => s.userData.q === u.q); if (h) { h.userData.gone = false; continue; } const s = labels.find(s => !s.userData.q); if (s) { draw(s, u.q); s.userData.gone = false; } } }
    labels.forEach(s => { const q = s.userData.q; if (!q) { s.visible = false; return; } if (q.at > 0) s.userData.gone = true; tv.copy(q.p).project(cam); const low = Math.abs(tv.x) > 1 || tv.y < (mobile ? -.42 : -.72), o = s.material; o.opacity += ((s.userData.gone || low ? 0 : 1) - o.opacity) * Math.min(1, dt * (s.userData.gone ? 8 : 3)); if (s.userData.gone && o.opacity < .03) { s.userData.q = null; o.opacity = 0; s.visible = false; return; } s.visible = o.opacity > .01; const d = q.p.distanceTo(cam.position), w = (mobile ? .05 : .034) * d; s.scale.set(w * 10.67, w * 1.3333, 1); s.position.copy(q.p); const tw = s.userData.tw || 1; const W = w * 10.67 * cam.projectionMatrix.elements[0] / Math.max(.3, -sv.copy(q.p).applyMatrix4(cam.matrixWorldInverse).z); /* 画面の端では、札を内側へ寄せて字を切らない */ if (Math.abs(tv.x) < 1) { const a = tw - (.95 - tv.x) / W, b = .0195 + (tv.x + .95) / W; s.center.set(Math.min(b, Math.max(a, tv.x > .15 ? tw : .0195)), -.415); } else s.center.set(tv.x > .15 ? tw : .0195, -.415); });
    lineT = Math.max(0, lineT - dt); lm.opacity = Math.min(1, lineT / 1.5) * .2; lines.visible = lm.opacity > .01;
  }
  // 床と墨が映す光（広間に立っている形と、書の光背）
  function lights(out) { out.length = 0; if (halo.it && halo.K > .02) { const s = halo.it.sho; out.push({ p: halo.grp.position, c: halo.col, k: halo.K * .9, r: Math.max(s.width, s.height) * .55 }); } const L = forms.all.filter(f => f.used).sort((a, b) => (b === forms.cur) - (a === forms.cur) || b.K - a.K); for (const f of L) { if (out.length >= 4) break; out.push({ p: f.grp.position, c: f.col, k: f.K * (f === forms.cur ? .62 : .4), r: .95 * f.sz }); } return out; }
  // リンクからひらいたとき（#番号・?kotoba）：その言葉を目の前に置き、触れたら鳴らす
  const h = parseInt(location.hash.slice(1), 10), want = h && pts.find(q => q.it.n === h); if (want) { queued = want; want.glow = 3; cap(TAG[want.it.tag] || '言葉', want.name, '', want.name.length > 16); $('lead')?.remove(); }
  return { mimi: on => syn.mimiNi(on), mata: () => A && (mixing ? play(A, cur) : play(A)), pick, touchWork, tick, lights, halo, forms, pts, choose, write, play, syn, sec, count: pts.length, get cur() { return cur; }, get mixing() { return mixing; }, get armed() { return armed; }, stop: () => $('bStop').click() };
}
