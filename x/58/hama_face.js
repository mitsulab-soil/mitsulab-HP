/* hama_face.js ── 胡蝶島 x/58（2026-12-15）
   B22 浜に着いたら、どちらを向くかを問う一言。答えは出さない。向きを変えたら「なぜ、そちらを？」で止め、外の水辺で確かめる問いを残す。
   B9  島の碧の顔：碧が何か言うとき、見る人へ向き直る（目が先・頭はあと）。言いはじめに眉が少し上がり、唇がかすかにひらいて閉じ、言い終わりに口もとがゆるむ。
       浜では、見る人を見たあと海へ目をやり、また見る人へ戻る（どちらを向くかは言わない）。
   碧の部品（x/02/kit/aoi_motion8*.js）には手を入れない。公開の express・lookAt と、表情の値を上から少し足すだけ。 */
import * as THREE from "three";
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const now = () => performance.now();
const sstep = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/* ---- 字（板なし・影だけ） */
let el = null;
function mk() {
  if (el) return el;
  const s = document.createElement("style");
  s.textContent = `#wHama{position:fixed;left:50%;transform:translateX(-50%);top:21vh;z-index:28;width:min(560px,calc(100vw - 48px));margin:0;text-align:center;color:#fff8ea;font:600 25px/1.55 "Shippori Mincho",serif;letter-spacing:.06em;text-shadow:0 0 1px #000,0 0 2px #000,0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,8,12,.95),0 0 26px rgba(0,8,12,.8);pointer-events:none;opacity:0;transition:opacity .9s}
#wHama.on{opacity:1}#wHama span{display:block;word-break:keep-all;overflow-wrap:anywhere}#wHama .w{font-size:20px;margin-top:.5em;opacity:0;transition:opacity 1.1s}#wHama .o{font-size:16px;font-weight:600;letter-spacing:.04em;margin-top:.35em;opacity:0;transition:opacity 1.1s .5s}#wHama .q{transition:opacity .7s}#wHama .w{position:relative}#wHama.why .q{opacity:0}#wHama.why .w,#wHama.why .o{opacity:1}#wHama .b{display:block;position:absolute;left:0;right:0;top:0}#wHama .w{margin-top:0}
body:not(.walk) #wHama{display:none}body.iTon #wHama{opacity:0;transition:none}
@media (max-width:767px){#wHama{top:calc(env(safe-area-inset-top,0px) + 21vh);font-size:19px;width:calc(100vw - 40px)}#wHama .w{font-size:16.5px}#wHama .o{font-size:14px}}
@media (prefers-reduced-motion:reduce){#wHama,#wHama .w,#wHama .o{transition:none}}`;
  document.head.appendChild(s);
  el = document.createElement("p"); el.id = "wHama"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
  el.innerHTML = `<span class="q">海と陸。<wbr>どちらを向いて立ちますか。</span><span class="b"><span class="w">なぜ、そちらを？</span><span class="o">こんど水辺に立ったら、<wbr>最初に向いた方を覚えておいて。</span></span>`;
  document.body.appendChild(el); return el;
}

/* ---- 浜の問いの進み（W._hama＝浜の区に入った時刻。walk.js が入れる） */
let H = null;   // { t0, yaw0, why, sea, done }
export function step(W, AV, Q) {
  VW = W;
  if (W._hama && (!H || H.src !== W._hama)) {   // 浜に着いた
    H = { src: W._hama, t0: now(), yaw0: W.yaw, why: 0, look: 0 };
    mk(); requestAnimationFrame(() => el.classList.remove("why"));
    setTimeout(() => { if (H && H.src === W._hama) el.classList.add("on"); }, 650);   // 着いて景色が見えてから
  }
  if (!H || !el) return;
  const t = (now() - H.t0) / 1000, see = AV && AV.root && AV.root.visible; if (see && H.av == null) H.av = t;   /* 碧が見えた時から数える（回線が遅く、碧が 14 秒よりあとに出ると、ずっと背を向けたままだった） */
  const gone = !W.on || W._zone !== "beach" || t > Math.max(30, (H.av || 0) + 18);
  if (!H.talk && see && (AV.k || 0) < .15 && t > .6 && t < H.av + 14) { H.talk = 1; H.tt = t; talk(AV, W, 13); }   // 碧が見えて足を止めたら、見る人へ向き直る（歩いているあいだは向き直れない）
  if (gone) { el.classList.remove("on"); if (AV && (H.look === 1 || H.look === 3)) AV.lookAt(null); H = null; W._hama = 0; return; }
  // 向きを変えたら（または 9 秒たったら）「なぜ、そちらを？」
  if (!H.why) { let d = Math.abs(W.yaw - H.yaw0) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d; if (d > .6 || t > 9) { H.why = 1; el.classList.add("why"); } }
  // 碧：見る人を見る → 海へ目をやる → 見る人へ戻る（答えは言わない）
  if (AV && !RM && H.talk) {
    if (!H.fc && faced(AV)) H.fc = t;   // 見る人の方へ向き終えた
    if (H.look === 0 && H.fc && t > H.fc + 1.6 && W.faceT > now()) { H.look = 1; const p = seaPoint(W, AV, Q); if (p) { AV.lookAt(p); AV.express("curious", .7, 1.6); } }
    if (H.look === 1 && t > H.fc + 3.3) { H.look = 2; AV.lookAt(null); AV.express("warm", .7, 4); }
    /* 見る人を見つめ続けない：かたわらの水辺へふと目をやり、戻って少し首をかしげて笑う（正面を向いたまま同じ顔で止まって見えた） */
    if (H.look === 2 && t > H.fc + 5.2) { H.look = 3; const f = Math.atan2(W.x - AV.pos.x, W.z - AV.pos.z) - .38; AV.lookAt(new THREE.Vector3(AV.pos.x + Math.sin(f) * 4, (AV.root ? AV.root.position.y : 0) + 1.42, AV.pos.z + Math.cos(f) * 4)); }
    if (H.look === 3 && t > H.fc + 6.4) { H.look = 4; AV.lookAt(null); AV.express("smile", .75, 6); const s = AV.s; if (s && s.tilt) { s.tilt.t = .07; s._tlHold = 2.6; } }
  }
}
// 碧から見て、顔の向きから 70° 以内でいちばん近い海の方（見つからなければ null）
function seaPoint(W, AV, Q) {
  const HN = Q && Q.HN, SEA = Q && Q.SEA; if (!HN || SEA == null) return null;
  const p = AV.pos, fy = Math.atan2(W.x - p.x, W.z - p.z); let best = null, bd = 1e9;
  for (let k = -6; k <= 6; k++) { const a = fy + k * .2; for (let d = 4; d < 60; d += 2) { const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (HN(x, z) < SEA) { const s = d + Math.abs(k) * 3; if (s < bd) { bd = s; best = new THREE.Vector3(Math.sin(a) * 40 + p.x, (AV.root ? AV.root.position.y : 0) + 1.3, Math.cos(a) * 40 + p.z); } break; } } }
  return best;
}

/* ---- 碧が話すときの顔（字幕と浜の問い） */
let M = null;   // 口もと { t, len }（見る人の方へ向き終えてから動かす）
const faced = AV => AV.faceYaw == null || Math.abs(Math.atan2(Math.sin(AV.yaw - AV.faceYaw), Math.cos(AV.yaw - AV.faceYaw))) < .35;
function talk(AV, W, sec) {
  if (!AV || RM) return;
  if (!W.dest && !Object.values(W.keys || {}).some(Boolean)) W.faceT = now() + sec * 1000;   // 止まっているときだけ見る人へ向き直る
  AV.lookAt(null);
  if (AV.face) AV.face.flash = .3;   // 言いはじめに眉が少し上がる（0.4 秒）
  AV.express("warm", .6, sec); M2 = sec;
  M = { t: 0, w: 0, len: sec };
}
export function say(AV, W, text) { if (W._hama && H) return; talk(AV, W, Math.min(10, 5 + String(text || "").length * .09)); }

/* 毎こま：AV.update のあと・vrm.update の前。口もとだけ上から少し足す（部品の値はそのまま） */
let M2 = 0, lit = null, soft = 1;
/* 肌：浜の昼の光で白く飛んで平らだった＝肌の明るさを少し抑え、日の当たらない側（頬・鼻のわき・首）へ淡い影がなだらかに回るように。正面からの補助光は弱める。島の中だけ（部品はそのまま） */
export const SKIN = { c: [.93, .88, .86], s: [.8, .65, .6], shift: -.15, toony: .1, gi: .2, fl: 2.4, lx: .32, ly: .22, lz: .42 };
export function skin(AV) {
  const K = SKIN; if (!lit) { lit = []; AV.vrm.scene.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m && !m.isOutline && m.shadeColorFactor && /SKIN/i.test(m.name) && !lit.some(x => x.m === m)) lit.push({ m, c: m.color.clone() }); }); }); }
  lit.forEach(({ m, c }) => { m.color.copy(c).multiply(new THREE.Color().setRGB(...K.c, THREE.SRGBColorSpace)); m.shadeColorFactor.setRGB(...K.s, THREE.SRGBColorSpace); m.shadingShiftFactor = K.shift; m.shadingToonyFactor = K.toony; m.giEqualizationFactor = K.gi; });
  const L = AV.faceLight; if (L && L.userData.i0 != null) { if (L.userData.i1 == null) L.userData.i1 = L.userData.i0; L.userData.i0 = L.userData.i1 * K.fl; const b = L.userData.b0 || (L.userData.b0 = L.userData.lp.clone().sub(new THREE.Vector3(.12, .1, .55))); L.userData.lp.set(b.x + K.lx, b.y + K.ly, b.z + K.lz);   /* 光を斜め上から＝鼻と頬の片側に淡い影 */ skin.ok = 1; }
}
/* 目：頭がまだ向いていないうちは、黒目が目の端へ寄りきらない所で止める（寄り目に見えた）。首を大きく回しているあいだはまばたきを始めない（横顔に閉じた線だけが残った） */
const _hq = new THREE.Quaternion(), _hp = new THREE.Vector3(), _hd = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0); let hy0 = null, hv = 0, VW = null;
function eyes(AV, dt) {
  const hn = AV.vrm.humanoid && AV.vrm.humanoid.getNormalizedBoneNode("head"), g = AV.gazeObj; if (!hn || !g || !(dt > 0)) return;
  hn.updateWorldMatrix(true, false); hn.getWorldPosition(_hp); _hd.set(0, 0, 1).applyQuaternion(hn.getWorldQuaternion(_hq));
  const wr = a => Math.atan2(Math.sin(a), Math.cos(a)), y = Math.atan2(_hd.x, _hd.z); if (hy0 != null) hv += (Math.abs(wr(y - hy0)) / dt - hv) * Math.min(1, dt * 12); hy0 = y;
  const off = VW ? Math.abs(wr(Math.atan2(VW.x - _hp.x, VW.z - _hp.z) - y)) : 0;   /* 海へ目をやって横顔のあいだも、こちらへ戻るまで待つ */
  if ((hv > .7 || (H && H.talk && off > .4 && off < 1.8)) && AV.blink && AV.blink.t < 0) { AV.blink.next = Math.max(AV.blink.next, .2); AV.blink.last = Math.max(AV.blink.last ?? -9, AV.t - .6); }   /* last も進める＝視線が跳ぶのと同じこまで始まるまばたきも待つ */
  _hd.copy(g.position).sub(_hp); const a = wr(Math.atan2(_hd.x, _hd.z) - y), L = .3, b = L * Math.tanh(a / L); if (Math.abs(a - b) > .01) g.position.copy(_hp).add(_hd.applyAxisAngle(UPV, b - a));
}
export function face(AV, dt) {
  if (AV && AV.vrm) eyes(AV, dt);
  if (AV && AV.vrm && !skin.ok) skin(AV);
  /* 話すあいだ、下まぶたの上がりを少し控えめに（頬がゆるんでも目が細く固まらない） */
  if (AV && AV.vrm && AV.vrm.expressionManager) { M2 = Math.max(0, M2 - dt); soft += ((M2 > 0 ? .8 : 1) - soft) * Math.min(1, dt * 4); const e0 = AV.vrm.expressionManager, v0 = e0.getValue("AoiLidLow"); if (v0 && soft < .995) e0.setValue("AoiLidLow", v0 * soft); }
  if (!M || !AV || !AV.vrm || !AV.vrm.expressionManager) return;
  const em = AV.vrm.expressionManager; M.w += dt; if (M.w > M.len + 1) { M = null; return; } if (!M.go) { if (faced(AV) || M.w > 4) M.go = 1; else return; } M.t += dt; const t = M.t;
  // 0.25〜0.9 秒：息を吸うように唇が 2〜3 mm ひらいて閉じる（声は出さないので、口をぱくぱくさせない）
  const part = sstep((t - .25) / .2) * (1 - sstep((t - .7) / .25));
  if (part > 0) { const add = (k, v) => em.setValue(k, Math.min(1, (em.getValue(k) || 0) + v)); add("aa", .05 * part); add("ih", .025 * part); }
  if (t > 1.2) M = null;
}
