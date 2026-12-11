/* 碧のつきそい歩き ── aoi_follow.js（v1.0・2026-12-11）。大宮・川越・渋谷で共通。AoiMotion（体の動き）に「どこへ・どの速さで・どちらを向いて」を渡す。
   1 体の向いている方へ弧を描いて進む（横すべり・後ろ歩きをしない。大きく振り向くときは足を緩め、先に体を回す）
   2 速さは毎秒 2.6 m まで（胡蝶島と同じ。足が届く長さを超えると足が引きずられる）。歩き出しは 0.5〜0.8 秒で乗り、止まるときは 2〜3 歩でゆるめる
   3 視野の外へ出たら、視野のすぐ外に置き直して歩いて入る（見えている所で瞬間移動しない）
   使い方：const F = new AoiFollow(THREE, AOI.m, { free: (x, z, r) => 空いているか });  毎こま F.step(dt, 目標x, 目標z, { moving, speed, stop, faceYaw, idle }) → "walk" | "stand" | "blocked" */
const wrapA = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
export class AoiFollow {
  constructor(THREE, m, { free = () => true, max = 2.6, r = .3 } = {}) { this.T = THREE; this.m = m; this.free = free; this.max = max; this.r = r; this.v = 0; this.out = 0; this.on = false; this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); }
  reset() { this.v = 0; this.out = 0; this.on = false; return this; }
  /* moving＝見る人が歩いている・speed＝その速さ・stop＝その場に止まる（話すとき）・near/far＝着いたとみなす距離／歩き出す距離・faceYaw＝止まったら向く向き */
  step(dt, tx, tz, { moving = false, speed = 0, stop = false, near = .2, viewer = null, far = 1.3, faceYaw = null, hurry = false } = {}) {
    const m = this.m, P = m.pos, dx = tx - P.x, dz = tz - P.z, dist = Math.hypot(dx, dz); dt = Math.min(dt, .05); if (!(dt > 0)) return "stand";
    // 見る人の実際の速さ（壁に当たって進んでいないのに、先へ歩き続けて同じ所を回らない）
    let vx = 0, vz = 0, dv = 9;
    if (viewer) { const L = this._vl || (this._vl = { x: viewer.x, z: viewer.z, vx: 0, vz: 0 }), ux = (viewer.x - L.x) / dt, uz = (viewer.z - L.z) / dt, ok = Math.hypot(ux, uz) < 12, k = 1 - Math.exp(-10 * dt); L.x = viewer.x; L.z = viewer.z; L.vx += ((ok ? ux : 0) - L.vx) * k; L.vz += ((ok ? uz : 0) - L.vz) * k;
      speed = Math.hypot(L.vx, L.vz); if (speed < .25) moving = false; else if (moving) { vx = L.vx; vz = L.vz; } dv = Math.hypot(P.x - viewer.x, P.z - viewer.z); }
    this._st = moving ? 0 : (this._st ?? 9) + dt; if (this._st < 2.2) far = Math.max(far, 1.1);   /* 止まってすぐは、立ち位置の小さな直しより先に見る人へ向き直る（行ったり来たりしない） */
    if (stop) this.on = false; else if (moving) this.on = dist > .06 || speed > .3; else if (this._mv && dist < far) this.on = false;   /* 見る人が止まったら、近くならその場でゆるめて止まり、すぐ向き直る */
    else if (dist > far) this.on = true; else if (dist < near) this.on = false;
    this._mv = moving;
    // 行きたい速度＝見る人の速度＋立ち位置とのずれ。並んで歩きながら横のずれも直す。近くまで追いつかれたら少し急いで前へ出る（顔や背中が画面をふさがない）
    const hot = moving ? Math.max(0, Math.min(1, (2.5 - dv) / .8)) : 0, hs = this.hs = Math.max(0, (this.hs || 0) - dt), max = this.max + Math.max(.35 * Math.max(hot, hurry ? 1 : 0), hs > 0 ? .35 : 0), wx = vx + dx * (moving ? 1.5 : 1), wz = vz + dz * (moving ? 1.5 : 1), w = Math.hypot(wx, wz),
      wall = this.v > .9 && this.free(P.x, P.z, this.r) && !this.free(P.x + Math.sin(m.yaw) * .35 * this.v, P.z + Math.cos(m.yaw) * .35 * this.v, this.r) ? 1 : 9,   // 先に壁があれば、着く前にゆるめる
      want = this.on ? Math.min(max, wall, moving ? w : Math.min(1.5, Math.sqrt(2 * .9 * Math.max(0, dist - near * .5)))) : 0, ahead = moving && speed > .3;
    const up = moving ? 2.5 + .9 * hot : 1.4, dn = wall < 9 ? 5 : moving ? 3 : 1.9; this.v += Math.max(-dn * dt, Math.min(up * dt, Math.max(0, want) - this.v));
    if (this.v < .04 && !this.on) { m.pivot = false; if (m.driven) m.walkTo(null); this.v = 0; if (faceYaw != null) m.faceTo(faceYaw); return "stand"; }
    // 止まりかけの最後の 2 歩で、流れのまま体を見る人へ返していく（止まってから長く背中を向けない）
    if (!this.on && !moving && faceYaw != null && this.v < 1.5) { m.pivot = true; m._turn = null; m.faceTo(faceYaw); const h = this._h ?? m.yaw, nx = P.x + Math.sin(h) * this.v * dt, nz = P.z + Math.cos(h) * this.v * dt; if (this.free(nx, nz, this.r)) m.drive(nx, nz); else { this.v = 0; m.drive(P.x, P.z); } return "walk"; }
    m.pivot = false;
    // 進む向き。目標のすぐそばでは、いまの向きのまま流して止まる（足もとで向きが振れない）
    const go = moving ? w > .4 : dist > .3, dir = go ? Math.atan2(wx, wz) : m.yaw, e = wrapA(dir - m.yaw), A = Math.abs(e);
    if (go) m.faceTo(dir);
    const rate = moving ? 4.2 : 2.8; if (A > .35) { m._turn = null; m.yaw += Math.max(-rate * dt, Math.min(rate * dt, e * 6 * dt)); }   // 大きく違うあいだは体を先に回す
    const slow = A < .5 ? 1 : Math.max(.1, Math.cos(Math.min(1.5, A - .35))) * (dist < .9 && !moving ? .6 : 1), lim = dist < .9 && !moving ? 1.6 : .42, h = m.yaw + Math.max(-lim, Math.min(lim, e)), st = this.v * slow * dt; this._h = h;
    let nx = P.x + Math.sin(h) * st, nz = P.z + Math.cos(h) * st; if (dist <= .3 && !ahead && st > dist) { nx = tx; nz = tz; }
    if (!this.free(nx, nz, this.r) && this.free(P.x, P.z, this.r)) { if (this.free(nx, P.z, this.r)) nz = P.z; else if (this.free(P.x, nz, this.r)) nx = P.x; else { this.v = 0; m.drive(P.x, P.z); this.blk = (this.blk || 0) + dt; return "blocked"; } }   // 壁に沿ってすべる
    // 見る人の体とは 1.3 m あける（まっすぐ向かってこられたら、脇へよける）
    if (viewer && dv < 1.3) { const ax = (P.x - viewer.x) / (dv || 1), az = (P.z - viewer.z) / (dv || 1), sd = speed > .3 ? Math.sign(ax * vz - az * vx) || 1 : 1, ox = speed > .3 ? ax * .5 + sd * vz / speed : ax, oz = speed > .3 ? az * .5 - sd * vx / speed : az, q = Math.min(1.6 * dt, 1.3 - dv); if (this.free(nx + ox * q, nz + oz * q, this.r)) { nx += ox * q; nz += oz * q; } }
    this.blk = 0; m.drive(nx, nz); return "walk";
  }
  /* 画面の外にいる時間（秒）。cam は更新済みのカメラ */
  offscreen(dt, cam, margin = 1.1) { const P = this.m.pos, f = cam.getWorldDirection(this._b), yf = Math.atan2(f.x, f.z); if (dt > 0) { this.wr = (this.wr || 0) + (wrapA(yf - (this._yf ?? yf)) / dt - (this.wr || 0)) * (1 - Math.exp(-12 * dt)); this._yf = yf; }
    const q = this._a.set(P.x, P.y + 1, P.z).project(cam); this.out = q.z > 1 || Math.abs(q.x) > margin ? this.out + dt : Math.min(0, this.out + dt); return this.out; }
  /* 視野のすぐ外（いた側。見る人が向きを変えている最中は、これから見えてくる側）に置き直す。空いていなければ反対の側。置けたら true */
  reenter(cam, d, tx, tz) {
    const T = this.T, m = this.m, f = cam.getWorldDirection(this._b), yf = Math.atan2(f.x, f.z), c = cam.getWorldPosition(this._a), P = m.pos, hf = Math.atan(Math.tan((cam.fov || 50) * Math.PI / 360) * (cam.aspect || 1) / (cam.zoom || 1)), s0 = Math.abs(this.wr || 0) > .35 ? Math.sign(this.wr) : Math.sign(wrapA(Math.atan2(P.x - c.x, P.z - c.z) - yf)) || 1;
    for (const s of [s0, -s0]) for (const k of [1, .8, 1.25]) { const a = yf + s * (hf + .48 / (d * k)), x = c.x + Math.sin(a) * d * k, z = c.z + Math.cos(a) * d * k; if (this.free(x, z, .35)) { m.teleport(x, z, Math.atan2(tx - x, tz - z)); this.v = 2.9; this.hs = 1.2; this.out = -.8;   /* 入ってくるあいだは少し急ぐ（見る人が前へ歩いていても、すぐ視野に入る） */ this.on = true; return true; } }
    return false;
  }
}
