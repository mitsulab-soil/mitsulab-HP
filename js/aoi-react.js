/* © mitsulab. 碧の反応（共通部品・2026-12-11）：景色の中の対象に、視線・首・肩・体の順で向き、何度目か・対象の数・道具の型の組み合わせで応じる。
   使い方（毎こま）：骨を元に戻す → AV.update(dt, cam, { vrmUpdate: false }) → RX.update(dt) → vrm.update(dt)。足した骨は AoiReact.BONES（戻すのは呼ぶ側）。
   RX.begin('see:sight', { targets: [() => Vector3, …手前から順], style: { lean, side, tilt, low, pace } })／RX.again(() => Vector3)＝外したあと同じ所をもう一度見る／RX.stop() */
import * as THREE from 'three';
const ss = THREE.MathUtils.smoothstep, V = () => new THREE.Vector3();
export class AoiReact {
  static BONES = ['spine', 'chest', 'upperChest', 'neck', 'head', 'leftShoulder', 'rightShoulder'];
  constructor({ vrm, AV, viewer, seen = () => true, calm = false }) { Object.assign(this, { vrm, AV, viewer, seen, calm }); this.n = {}; this.last = ''; this.total = 0; this.t = 99; this.S = []; this.F = []; this.c = { yaw: 0, yaw2: 0, lean: 0, side: 0, tilt: 0, nod: 0, br: 0 }; this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.cur = null; this.st = {}; this.focus = -1; }
  b(n) { return this.vrm.humanoid.getNormalizedBoneNode(n); }
  begin(key, { targets = [], style = {}, small = false } = {}) {
    const n = this.n[key] = (this.n[key] || 0) + 1, c = targets.length, R = Math.random, k = (small ? .75 : 1) * (.88 + R() * .24), p = style.pace || 1, S = [], F = [], nods = []; this.total++; this.t = 0; this.st = style; this.k = k; this.T = targets; this.count = n;
    const look = (t, x) => S.push({ t, x }), face = (t, n, w, s) => F.push({ t, n, w: Math.min(1.2, w * k * (n === 'surprise' ? 1 : 1.35)), s });
    let way = n === 1 ? 'find' : n === 2 ? ['calm', 'nod', 'share'][R() * 3 | 0] : ['quiet', 'other'][R() * 2 | 0]; if (key + way === this.last) way = { calm: 'nod', nod: 'share', share: 'calm', quiet: 'other', other: 'quiet' }[way] || way; this.last = key + way; this.way = way;
    let t = .02; this.t0 = 0; if (way === 'find' && c) { /* 一度通りすぎて、止まり、見直す */ look(.02, 'pass'); t = .62; this.t0 = t; } const invite = this.total % 4 === 3 && way !== 'share' && c;
    if (!c) { look(t, 'a'); look(t + .75, 'b'); look(t + 1.5, 'c'); face(t, 'curious', .8, 1.5); face(t + 1.7, 'warm', .8, 1.2); this.seek = true; this.end = t + 2.6; }
    else { this.seek = false; const o = way === 'other' ? (n - 1) % c : 0, at = i => (o + i) % c, big = c >= 3;
      if (way === 'find') { face(t, 'surprise', big ? .62 : .42, .5 * p); look(t, at(0)); const d = (big ? .72 : 1.5) * p; for (let i = 1; i < Math.min(c, 4); i++) look(t + d * i, at(i)); face(t + .45 * p, style.hush ? 'warm' : 'smile', style.hush ? 1.05 : big ? 1.05 : .9, 1.5); this.end = t + Math.max(2.9, d * Math.min(c, 4) + .9); }
      else if (way === 'calm') { face(t, 'warm', 1, 1.9); look(t, at(0)); if (c > 1) look(t + 1.5, at(1)); this.end = t + 2.6; }
      else if (way === 'nod') { face(t, 'warm', .9, 1.8); look(t, at(0)); nods.push(t + .55); if (R() < .5) nods.push(t + .95); this.end = t + 2.4; }
      else if (way === 'share') { look(t, at(0)); look(t + .8, 'you'); face(t + .75, 'smile', .95, 1); look(t + 1.75, at(0)); this.end = t + 2.9; }
      else { face(t + .1, 'warm', .6, 1.1); look(t, at(0)); if (way === 'other' && c > 1) look(t + 1, at(1)); this.end = t + 1.9; } }
    if (invite) { look(this.end - .2, 'you'); face(this.end - .25, 'warm', .8, .8); this.end += .8; } S.sort((a, b) => a.t - b.t); F.sort((a, b) => a.t - b.t);
    this.S = S; this.F = F; this.N = nods; return this; }
  again(x) { this.t = 0; this.T = [x]; this.st = {}; this.k = .8; this.seek = false; this.way = 'after'; this.S = [{ t: .05, x: 0 }]; this.F = [{ t: .15, n: 'warm', w: 1.2, s: 1.6 }]; this.N = []; this.end = 2; }
  stop() { if (this.t < 90) { this.t = 99; this.cur = null; this.focus = -1; this.S = []; this.F = []; this.AV.lookAt(null); } }
  get on() { return this.t < 90; }
  point() { const x = this.cur, v = this.viewer(); if (x === null) return null; if (x === 'you') return v; const h = this.b('head').getWorldPosition(V()); if (x === 'pass') { const f = this.T[0]; if (!f) return null; const p = f(), s = Math.sign(p.x - h.x) || 1; p.x += s * .85; p.y += .22; return p; } if (x === 'a') return h.add(new THREE.Vector3(-1.6, .45, 1.2)); if (x === 'b') return h.add(new THREE.Vector3(1.5, .1, 1.2)); if (x === 'c') return h.add(new THREE.Vector3(-.5, .8, 1.5)); const f = this.T[x]; return f ? f() : null; }
  update(dt) { const c = this.c, st = this.st, G = this.AV; let yaw = 0, pit = 0, d = 2, near = 0;
    if (this.t < 90) { this.t += dt; while (this.S.length && this.S[0].t <= this.t) { this.cur = this.S.shift().x; this.focus = typeof this.cur === 'number' ? this.cur : -1; } while (this.F.length && this.F[0].t <= this.t) { const f = this.F.shift(); G.express(f.n, f.w, f.s); }
      const p = this.point(); if (p) { this.P = (this.P || p.clone()).copy(p); G.lookAt(this.P); const h = this.b('head').getWorldPosition(V()); p.sub(h); d = p.length(); yaw = THREE.MathUtils.clamp(Math.atan2(p.x, p.z), -1.2, 1.2); pit = Math.atan2(p.y, Math.hypot(p.x, p.z)); }
      if (this.t > this.end) { this.stop(); } }
    const w = this.t < 90 && this.cur !== 'you' && !this.calm ? ss(this.t, .12, .6) * (1 - ss(this.t, this.end - .6, this.end)) * (this.k || 1) : 0, a = x => 1 - Math.exp(-dt * x), near1 = ss(d, 1.9, .9);
    /* 目と首は AV、肩は少し遅れ、体はさらに遅れて向く */
    const tu = this.way === 'find' ? 1.5 : 1; c.yaw += (yaw * .2 * tu * w - c.yaw) * a(5.5); c.yaw2 += (yaw * .13 * tu * w - c.yaw2) * a(3);
    c.lean += (((st.lean || 0) * (this.seek ? .3 : 1) + (pit < -.2 ? .05 : 0) * near1 - (pit > .35 ? .05 : 0)) * w - c.lean) * a(3.4); c.side += ((st.side ? -Math.sign(yaw || 1) * st.side : 0) * w - c.side) * a(3.2); c.tilt += (((st.tilt ? -Math.sign(yaw || 1) * st.tilt : 0) + (this.seek ? .13 * Math.sign(yaw || 1) : 0)) * w - c.tilt) * a(4.5);
    const nod = this.t < 90 ? this.N.reduce((s, t0) => s + ss(this.t, t0, t0 + .14) * (1 - ss(this.t, t0 + .16, t0 + .38)), 0) : 0, br = this.t < 90 && this.way === 'find' ? ss(this.t, this.t0 || 0, (this.t0 || 0) + .32) * (1 - ss(this.t, (this.t0 || 0) + .7, (this.t0 || 0) + 1.6)) : 0; c.nod += (nod * .13 - c.nod) * a(16); c.br += (br * (this.k || 1) - c.br) * a(10); if (this.calm) return;
    const add = (n, x, y, z) => { const b = this.b(n); if (b && Math.abs(x) + Math.abs(y) + Math.abs(z) > .0004) b.quaternion.premultiply(this.q.setFromEuler(this.e.set(x, y, z))); };
    add('spine', c.lean * .6, c.yaw2, c.side * .6); add('upperChest', c.lean * .4 - .03 * c.br, c.yaw * .6, c.side * .4); add('head', c.nod - c.lean * .35, 0, c.tilt - c.side * .5); add('leftShoulder', 0, 0, .05 * c.br); add('rightShoulder', 0, 0, -.05 * c.br); }
}
