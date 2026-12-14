// © mitsulab. Qualia/oto ── 書と音の広間（2026-11-09 集約：Qualia/sho の書の広間 ＋ Qualia/sound の「〇〇の音」の言葉と合成）
// 書になった十の「〇〇の音」と、まだ書になっていない約 300 の「〇〇の音」の言葉を、一つの広間に。
// 言葉の点に触れると、Qualia/sound と同じ規則でその場で音を組み立てて鳴らす（録音ではない合成）。
// 書に触れると、同じ字を含む言葉の点が灯り、細い線で書とつながる。どこにも保存・送信しない。
import * as THREE from 'three';
import './sounds.js';
import './hidden.js';
import './gain.js';
import { QSynth } from './synth.js?v=20261214';
import { WORLDS } from './world.js';

export function initWords({ scene, cam, works, mobile, soundOk, say, keepOut, HALF }) {
  const D = window.QS_SOUNDS, items = D.items.filter(i => /の音$/.test(i.t) && !(window.QS_HIDDEN || []).includes(i.n));
  const syn = new QSynth();
  // 2026-12-14：押す前の空き時間に音の道すじ・雑音・残響を用意し、触れた瞬間に起こしておく（言葉を押してから鳴るまでを 0.1 秒以内に。音は同じ）
  setTimeout(() => syn.prewarm(Object.values(WORLDS)), 1500);
  addEventListener('pointerdown', () => { if (syn.ctx && soundOk()) syn.ensure(); }, { capture: true, passive: true });
  let seed = 9109; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const kanji = s => new Set([...s].filter(c => /[一-鿿]/.test(c) && c !== '音'));
  const titleOf = it => it.w && it.w.title;
  // 置き場：書のまわりを避けて、目の高さの前後に漂う
  const pts = [];
  /* 2026-11-10 第5周：入口の目の前の最初の言葉は、明るく短い題から（花・朝の小鳥・木の雫・青空）。観念的な題は前に置かない */
  const PRI = [274, 429, 805, 404], DIMW = /不可視|結晶|自体|破壊|死|滅|虚|無|意識|輪廻|AI|俯瞰|点群|データ|毛並み|アルゴリズム|ピクセル|デジタル|ノイズ|波形|周波数/;   /* 11-10 第6周：意味の取りにくい題（点群・データほか）も前に出さない */
  items.sort((a, b) => (PRI.includes(b.n) ? 1 : 0) - (PRI.includes(a.n) ? 1 : 0));
  let nC = 0;   // 2026-11-10 第4周：最初の一枚は光の言葉が主役。入口の目の前に、水と天気・生命と土の短い言葉を十二ほど置く（墨の立体は遠くに）
  for (const it of items) {
    const onWork = works.find(w => titleOf(w) === it.t);
    let x, z, y;
    if (onWork) { x = onWork.x; z = onWork.z + .9; y = (onWork.form === 'floor' ? .9 : Math.min(2.4, (onWork.y || 2) - .4)); }
    else { for (let k = 0; k < 20; k++) { x = (R() * 2 - 1) * (HALF - 1.4); z = (R() * 2 - 1) * (HALF - 1.4); if (works.every(w => Math.hypot(w.x - x, w.z - z) > 2.0)) break; } y = .7 + R() * 2.0; [x, z] = keepOut ? keepOut(x, z) : [x, z]; }
    let front = false;
    if (!onWork && nC < 12 && (PRI.includes(it.n) || ((it.tag === 'mizu' || it.tag === 'seimei') && it.t.length <= 12 && !DIMW.test(it.t)))) { x = 2.3 - nC * .42; z = 8.6 + Math.sin(nC * .55) * .55; y = 1.15 + nC * .035 + Math.sin(nC * 1.3) * .06; nC++; front = true; }   /* 11-10 第6周 採点「光の粒が散らばる」：目の前の十二の光を、入口から奥へゆるく曲がる一本の道に並べる */
    pts.push({ it, p: new THREE.Vector3(x, y, z), k: kanji(it.t), glow: front ? 1 : 0, ph: R() * 6.28, onWork: !!onWork, front, dim: !onWork && (it.t.length > 16 || DIMW.test(it.t) || /悪魔|髑髏|恐|墓|痛|傷|邪|戦|崩壊/.test(it.t)) });   /* 第5周：dim＝浮かぶ札には題を出さない（点は残り、触れれば鳴って題が出る） */
  }
  const g = new THREE.BufferGeometry(), pos = new Float32Array(pts.length * 3), col = new Float32Array(pts.length * 3), sz = new Float32Array(pts.length);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: 'attribute float size; attribute vec3 color; uniform float uPx; varying vec3 vC; varying float vS; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.); gl_PointSize = clamp(size * uPx * (42. / -mv.z), 2., 50.); vS = gl_PointSize / uPx; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vC; varying float vS; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); float k = smoothstep(7., 14., vS); float core = smoothstep(mix(.5, .2, k), .0, r); core *= core; float ring = smoothstep(.045, .0, abs(r - .42)) * .42 * k; float a = max(core, ring); gl_FragColor = vec4(vC * a, a); }' });
  const cloud = new THREE.Points(g, mat); cloud.frustumCulled = false; cloud.renderOrder = 3; scene.add(cloud);
  // 書と言葉をつなぐ細い線
  const lg = new THREE.BufferGeometry(), lpos = new Float32Array(24 * 6); lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  const lm = new THREE.LineBasicMaterial({ color: 0xd9c49a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const lines = new THREE.LineSegments(lg, lm); lines.frustumCulled = false; scene.add(lines); let lineT = 0;

  // 近くの点には、その言葉を小さく浮かべる（点＝言葉と分かるように）。触れた点の言葉は大きく
  const mkLabel = () => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); s.renderOrder = 6; s.center.set(0, -.3); s.userData = { cv, tx, q: null }; scene.add(s); return s; };
  const labels = mobile ? [mkLabel(), mkLabel()] : [mkLabel(), mkLabel(), mkLabel(), mkLabel()];   // 2026-11-22 スマホで近くの札が重なって読めない → 二つまで
  const draw = (s, q, big) => { const { cv, tx } = s.userData, x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.font = `${big ? 600 : 500} 44px "Shippori Mincho","Hiragino Mincho ProN",serif`; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(0,0,0,.95)'; x.shadowBlur = 12; x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = 'rgba(3,6,15,.85)'; const tt = String(q.it.t).replace(/(?:の音){2,}$/, 'の音'); x.strokeText(tt, 8, 50); x.fillStyle = q.onWork ? '#f3dcae' : '#e4eef4'; x.fillText(tt, 8, 50); s.userData.tw = Math.min(1, (x.measureText(tt).width + 16) / cv.width); tx.needsUpdate = true; s.userData.q = q; s.userData.big = big; };
  let lblT = 0, focusQ = null, focusT = 0, nPick = 0;
  const base = new THREE.Color(0xcfe3ee), warm = new THREE.Color(0xf3d9a6), c = new THREE.Color(), v = new THREE.Vector3();
  function pick(x, y) {
    const lim = mobile ? 44 : 30; let best = null, bd = lim;
    for (const q of pts) { v.copy(q.p).project(cam); if (v.z > 1 || v.z < -1) continue; const dist = q.p.distanceTo(cam.position); if (dist > 9) continue;
      const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight, d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = q; } }
    if (!best) return null;
    best.glow = 1; focusQ = best; focusT = 6; draw(labels[0], best, true);
    if (soundOk()) syn.play({ n: best.it.n, t: best.it.t, tag: best.it.tag });
    const bt = String(best.it.t).replace(/(?:の音){2,}$/, 'の音'); say(best.onWork ? `${bt}（書になった言葉）` : `${bt}（まだ書になっていない言葉）`);
    if (++nPick === 3) setTimeout(() => say('この広間を出たら、看板や手紙の字を一つ、読むかわりに音を思い浮かべてみて。'), 7000);   /* 2026-11-20：聴いたあと、目と耳を身のまわりの字へ */
    return { kind: 'word', q: best };
  }
  function touchWork(it) {
    const k = kanji(titleOf(it) || ''); if (!k.size) return;
    const rel = pts.map(q => ({ q, n: [...q.k].filter(ch => k.has(ch)).length })).filter(o => o.n > 0).sort((a, b) => b.n - a.n).slice(0, 12);
    const from = new THREE.Vector3(it.x, it.form === 'floor' ? .3 : (it.sho ? it.sho.group.position.y : 2.2), it.z);
    lpos.fill(0); rel.forEach((o, i) => { o.q.glow = Math.max(o.q.glow, .8); lpos.set([from.x, from.y, from.z, o.q.p.x, o.q.p.y, o.q.p.z], i * 6); });
    lg.attributes.position.needsUpdate = true; lg.setDrawRange(0, rel.length * 2); lineT = rel.length ? 4.5 : 0;
  }
  function tick(dt, t) {
    pts.forEach((q, i) => {
      q.glow = Math.max(q.front && t < 20 ? .45 : 0, q.glow - dt * .35);
      pos.set([q.p.x, q.p.y + Math.sin(t * .4 + q.ph) * .05, q.p.z], i * 3);
      c.copy(q.onWork ? warm : base).multiplyScalar(.7 + q.glow * 1.2); col.set([c.r, c.g, c.b], i * 3);
      sz[i] = (q.onWork ? 2.4 : q.front ? 2.2 : 1.0) * (1 + q.glow * 1.4) * (mobile ? 1.0 : 1);   /* 2026-11-23 スマホで光の輪が書の字に重なった → 輪を小さく */
    });
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.attributes.size.needsUpdate = true;
    lblT -= dt; focusT = Math.max(0, focusT - dt); if (!focusT) focusQ = null;
    if (lblT <= 0) { lblT = .5; const f = new THREE.Vector3(); cam.getWorldDirection(f);
      const near = pts.filter(q => q !== focusQ && !q.dim).map(q => { v.copy(q.p).sub(cam.position); const d = v.length(); return { q, d, dot: v.dot(f) / d }; }).filter(o => o.d < (o.q.front ? 4.5 : 3.2) && o.dot > (mobile ? .93 : .85))   /* 2026-11-23 スマホで名前が画面の端にかかった → 中ほどの点だけに名前 */.sort((a, b) => (b.q.front - a.q.front) || (a.d - b.d)).slice(0, focusQ ? 1 : 3);
      const pool = focusQ ? labels.slice(1) : labels; pool.forEach((s, i) => { const o = near[i]; if (!o) { s.userData.q = null; return; } if (s.userData.q !== o.q || s.userData.big) draw(s, o.q, false); }); }
    labels.forEach((s, i) => { const q = s.userData.q; const big = i === 0 && focusQ; if (!q || (i === 0 && !focusQ && s.userData.big)) { s.material.opacity = Math.max(0, s.material.opacity - dt * 2); s.visible = s.material.opacity > .01; if (!s.visible) s.userData.big = false; return; }
      const d = q.p.distanceTo(cam.position), w = (big ? .05 : .04) * d * (mobile ? 1.25 : 1);   /* 2026-11-23 スマホで光の点の名前が小さく床に埋もれた → 大きく */ s.scale.set(w * 10.7, w, 1); s.position.copy(q.p).add(new THREE.Vector3(0, .02, 0)); v.copy(q.p).project(cam); s.center.set(v.x > 0 ? (s.userData.tw || 1) : 0, -.3); const low = v.y < -.4;   /* 11-19 下の説明の帯にかかる高さでは札を出さない（重ならない） */
      s.material.opacity = low ? Math.max(0, s.material.opacity - dt * 4) : Math.min(big ? 1 : .85, s.material.opacity + dt * 2); s.visible = s.material.opacity > .01; });
    lineT = Math.max(0, lineT - dt); lm.opacity = Math.min(1, lineT / 1.5) * .3; lines.visible = lm.opacity > .01;
  }
  return { pick, touchWork, tick, count: pts.length };
}
