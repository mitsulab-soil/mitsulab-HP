/* © mitsulab. 世界を聴く。04 音楽の遺伝子解析：昼下がりの縁側。一枚の板が一つの音、一列が一人の歌。なぞると鳴り、となりの人へ伝わるうちに変わる。 */
import { T, SP, CALM } from '../kara.js';
import { ma, shikiMatsu, kakiowari } from '../ma.js';
import { NA, HAJIME } from './uta.js';
import { NM, NR, NB, DH, DLEN, TOMARU, deg, clamp, mix, sunpo, naraberu, put, putm, odoru, haneru, shizumu, akaruku, uchidokoro, itaE, batiE, kamae, taiyo, HIKARI, MISE } from './narabi.js';
import { VERT, TRACE, NOSE, SHOW } from './hikari.js';
import { kioto, kumitate, hitoriuta, yobina, furete } from './oto.js';

let M = sunpo(SP);   // 板の寸法とカメラ（画面の形で変わる）
const erabu = (w, h) => { const m = sunpo(w < h * (w < 621 ? 1 : .8), w, h); return CALM ? Object.assign(m, { TAKASA: .001, HANE: [1e-5, m.HANE[1]], NOBI: 0 }) : m; };   // CALM＝動きを減らす設定。板は飛ばず、その場で現れて消える
document.head.append(Object.assign(document.createElement('style'), { textContent: '#hito{white-space:pre-line}@media(max-width:374px){#erabu button{font-size:15px;letter-spacing:0;white-space:nowrap}#hito{letter-spacing:.02em}}@media(max-width:340px){#erabu button{font-size:13px}#nani{font-size:14px;letter-spacing:.02em}}' }));   // 幅のせまいスマホでも、歌の名と一行が折れないように
{ const m = erabu(innerWidth, innerHeight), e = document.querySelector('#shita img'); if (e && m.naosu && m.tate === M.tate) {   // 下絵と形のちがう画面では、開く前の下絵の板も、題とボタンのあいだへ寄せておく
  const w = innerWidth, p = kamae(M).bb, q = kamae(m).bb, x = Math.max(w / M.W, (q[1] - q[0]) / (p[1] - p[0])), y = (q[3] - q[2]) / (p[3] - p[2]), s = Math.max(w / M.W, innerHeight / M.H), f = 'linear-gradient(transparent,#000 9%,#000 96%,transparent)';
  e.parentNode.style.background = `url(${e.src}) top/${M.W * s}px ${M.H * s}px`; e.style.cssText = `inset:auto;object-fit:fill;left:${clamp((q[0] + q[1] - (p[0] + p[1]) * x) / 2, w - M.W * x, 0)}px;top:${q[2] - p[2] * y}px;width:${M.W * x}px;height:${M.H * y}px;-webkit-mask-image:${f};mask-image:${f}`;
} }
const BASE = new URL('.', import.meta.url).href, VREF = SP ? .4618 : 1.6, WANT = 128, NEED = SP ? 14 : 24, NAZUKE = SP ? 56 : 96, DROP = .20, TAME = .045, AGARU = .42;   // NAZUKE＝置いた板のまわりに足す光の本数、TAME＝ばちが起きあがる間、AGARU＝板が持ち上がって消える間
const MIJI = ['さくら', 'フレール', 'スザンナ', 'セイキロス'], HITOKOTO = ['白い板が、変わった音。', '丸いばちを押すと、その人の歌。'];   // MIJI＝スマホの歌の名（一行に収める）
let k_, cur, nxt = null, machi = null, kae = null, pool = [], mats = {}, quad, qcam, res = { w: 0, h: 0, W: 0, H: 0 }, regs = [], cost = 4, played = false, uta = null, solo = null, fill = [], mai = [], age = [], hare = 1, kumo = 0; const hi = { y: 0, s: 0, to: 0, ty: 0 }, hi2 = { y: 0, s: 0, to: 0 };   // mai＝歌っているばち、age＝持ち上がる板、hi＝日の差している列
const ochi = new Set(), yure = new Set(), ug = { D: new Float32Array(DLEN), tB: null };   // ochi＝落ちてくる板、yure＝たたかれて震える板、ug＝動く物だけの表
const S = { log: [], uchi: 0, dt: .016 }, cam = { C: new T.Vector3(), X: new T.Vector3(), Y: new T.Vector3(), Z: new T.Vector3() }, w3 = (x, y, z, o = new T.Vector3()) => o.set(x, z, -y), ima = () => performance.now() / 1000;

const moto = () => { S.modoru = 0; k_.say(HITOKOTO.join(k_.w < 621 || k_.h < 500 ? '\n' : '')); };   // はじめの一行。せまい画面では二行に折る

/* ---- 場：六人ぶんの板の並び ---- */
const hyou = D => new T.DataTexture(D, NB, DH, T.RGBAFormat, T.FloatType);
function kumu(song, seed, hide, up = 3) {
  const D = new Float32Array(DLEN), r = naraberu(M, song, seed, D, { up }), tB = hyou(D);
  if (hide) for (const b of r.bars) if (b?.r) { b.on = false; put(D, b); } tB.needsUpdate = true; return { ...r, song, seed, D, tB, rt: null, n: 0, y: 0 };
}
/* 画面の形に合う並べ方を選ぶ（縦長＝列を縦に、横長＝列を横に）。変わったら true */
let kata = '';
function katachi() {
  const { w, h } = k_, m = erabu(w, h), s = [m.tate, m.PITCH, m.W, m.H].join(); k_.setFov(2 * Math.atan(Math.tan(m.gaku * deg / 2) / Math.min(1, VREF * h / w)) / deg); if (s === kata) return false; kata = s; M = m; oku();
  const { L, si, up } = taiyo(M), Q = { ...MISE, ...M.mise }, u = mats.show.uniforms; cam.L = L; for (const q of [mats.trace, mats.kake, mats.show]) { const v = q.uniforms; v.uSun.value.set(...L); v.uEdge.value.set(...cam.edge); if (v.uZt) v.uZt.value = M.ZT; }
  mats.trace.uniforms.uGar.value.set(...M.gar); u.uUp.value.set(...up); u.uSi.value.set(...si); u.uKon.value = Q.uKon; u.uObi.value = M.obi; u.uHaba.value = M.HABA; for (const n of ['uEave', 'uL1', 'uL2', 'uL3']) u[n].value.set(...Q[n]); return true;
}
function oku() { const q = kamae(M); Object.assign(cam, { focus: q.focus, edge: q.edge }); w3(...q.C, k_.cam.position); k_.cam.up.set(0, 1, 0); k_.cam.lookAt(w3(...q.at0)); k_.cam.updateMatrixWorld(true); }
function mado() {   // 画角は殻が決める（下絵と同じ切り方）。計算の中の座標（z が上）に直す
  const e = k_.cam.matrixWorld.elements, ty = Math.tan(k_.cam.fov * deg / 2), c = i => [e[i], -e[i + 2], e[i + 1]], p = k_.cam.position;
  cam.C.set(p.x, -p.z, p.y); cam.X.set(...c(0)).multiplyScalar(ty * k_.cam.aspect); cam.Y.set(...c(4)).multiplyScalar(ty); cam.Z.set(...c(8)).multiplyScalar(-1);
  for (const m of [mats.trace, mats.kake, mats.show]) { for (const q of ['uC', 'uX', 'uY', 'uZ']) m.uniforms[q].value.copy(cam[q[1]]); m.uniforms.uLens.value.set(M.lens, cam.focus); m.uniforms.uRes?.value.set(res.w, res.h); m.uniforms.uPx?.value.set(1 / res.w, 1 / res.h); }
}
const v_ = new T.Vector3(), toPx = (x, y, z) => { const v = v_.set(x, y, z).sub(cam.C), d = v.dot(cam.Z); return [v.dot(cam.X) / cam.X.lengthSq() / d * .5 + .5, v.dot(cam.Y) / cam.Y.lengthSq() / d * .5 + .5]; };

/* ---- 光を足す（動かない物だけ） ---- */
function hiroge() {   // 画の大きさが変わったとき
  if (res.W === k_.w && res.H === k_.h) return false; const s = Math.min(SP ? 2 : 1.75, devicePixelRatio, Math.sqrt(1.55e6 / (k_.w * k_.h))); res = { w: Math.round(k_.w * s), h: Math.round(k_.h * s), W: k_.w, H: k_.h }; for (const t of pool) t.dispose();
  pool = [0, 1].map(() => { const t = new T.WebGLRenderTarget(res.w, res.h, { count: 2, type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }); t.scissorTest = true; return t; }); mado(); return true;
}
function draw(m, t) { quad.material = m; k_.r.setRenderTarget(t); k_.r.render(quad.parent, qcam); }
const retsuU = (u, st) => st.rows.forEach((q, i) => u[i].set(q.y0, q.y1, q.n, q.n));
function pass(st, n0, n, rect, fuchi = 0) {
  const [x, y, w, h] = rect || [0, 0, res.w, res.h], u = mats.trace.uniforms; st.rt.scissor.set(x, y, w, h); if (!n0) { k_.r.setRenderTarget(st.rt); k_.r.clear(true, false, false); }
  retsuU(u.uR.value, st); u.tB.value = st.tB; u.uMado.value.set(x, y, x + w, y + h); u.uFuchi.value = fuchi; u.uN0.value = n0; u.uN.value = n; draw(mats.trace, st.rt); k_.r.setRenderTarget(null);
}
function tasu(st, ms) {   // 一コマの持ち時間のうちに足す。重い端末では、横の帯に分ける
  const f = ms / cost; if (f >= 1 && !st.y) { const n = Math.min(8, Math.floor(f)); pass(st, st.n, n); st.n += n; return; }
  const h = Math.min(res.h - st.y, Math.max(24, Math.ceil(res.h * Math.min(1, f)))); pass(st, st.n, 1, [0, st.y, res.w, h]); st.y += h; if (st.y >= res.h) { st.y = 0; st.n++; }
}
async function shiage(st, ms, least) {   // はじめの一枚を、決めた時間のうちに仕上げる
  const gl = k_.r.getContext(), t0 = performance.now(); let n = 2, hakatta = false;
  while (st.n < WANT) { const a = performance.now(); pass(st, st.n, n); await kakiowari(gl); const d = performance.now() - a; st.n += n; if (st.n > 2) cost = hakatta ? Math.min(cost, d / n) : d / n, hakatta = true; const left = ms - (performance.now() - t0); if (st.n >= least && left < cost * 2) break; n = clamp(Math.floor(28 / Math.max(cost, .5)), 1, 8); }   // 一度に描くのは 28 ms ぶんまで（画面の動きをはさむ）
  S.log.push(['仕上げ', st.n, Math.round(performance.now() - t0), +cost.toFixed(2), res.w + 'x' + res.h]);
}
function kirikae(st, dur) { if (kae) kae.old.tB.dispose(); kae = { old: cur, t: ima(), dur }; cur = st; regs = []; mai = []; ochi.clear(); yure.clear(); tsuzuki(); }
const aki = () => pool.find(t => t !== cur.rt && t !== kae?.old.rt && t !== machi?.rt && t !== nxt?.rt);

/* ---- 動く物は、毎コマ式だけで描く（SHOW）。止まったら、焼いた画へ移す ---- */
const shikaku = a => { const x = clamp(Math.floor(a[0] * res.w), 0, res.w - 1), y = clamp(Math.floor(a[1] * res.h), 0, res.h - 1); return [x, y, clamp(Math.ceil(a[2] * res.w), x + 1, res.w) - x, clamp(Math.ceil(a[3] * res.h), y + 1, res.h) - y]; };
function noseru(b) {   // 置かれた板を、式の画のまま焼いた画へ移す。まわりは影と暗がりの分だけ暗くし、あとから光を足してなじませる
  const st = cur; b.on = true; b.fall = 0; b.dz = b.rx = b.ry = b.usu = 0; if (b.kawa) b.tone = 1; put(st.D, b); st.tB.needsUpdate = true; if (!st.rt) return; const r = shikaku(itaE(toPx, cam.L, b, .06)), u = mats.kake.uniforms;
  retsuU(u.uR.value, st); u.tB.value = st.tB; u.uJ.value = b.j; st.rt.scissor.set(...r); draw(mats.kake, st.rt); draw(mats.soe, st.rt); k_.r.setRenderTarget(null); regs.push({ r, n: 0 });
}
function ugoki(now) {
  const u = mats.show.uniforms, D = ug.D, L = cam.L, W = k_.r.domElement.width, H = k_.r.domElement.height, q = u.uQ.value; let n = 0, zt = .001, e = null, oki = 6; D.fill(-1, 0, NB * 4); for (const w of q) w.set(9, -9, 0, 0);
  const oku = b => { put(D, b, true); n++; zt = Math.max(zt, b.z + b.dz + b.t + .001); const w = q[b.r], a = itaE(toPx, L, b, uNdS() ? .06 : 0); w.set(Math.min(w.x, b.cy - b.L / 2 - .012), Math.max(w.y, b.cy + b.L / 2 + .012), Math.max(w.z, b.i + 1), 0); e = e ? [Math.min(e[0], a[0]), Math.min(e[1], a[1]), Math.max(e[2], a[2]), Math.max(e[3], a[3])] : a; }, uNdS = () => ochi.size + age.length < 9;
  for (const b of [...ochi]) {   // 落ちてくる板。変わった板は、たたかれて二度弾むまで、動く物のまま描く
    const s = now - b.fall, t = s / DROP; if (t < 0) continue;
    if (t < 1) { b.dz = M.TAKASA * (1 - t * t); b.rx = .5 * b.sx * (1 - t); b.ry = .06 * (1 - t); b.usu = clamp(1 - t * 2.6, 0, 1); }
    else { const h = s - DROP - .05, a = b.hazu ? haneru(M, h) : 0; b.dz = b.hazu ? a + shizumu(M, h) : 0; b.rx = a / M.HANE[0] * .15 * b.sx; b.ry = b.usu = 0; if (b.hazu) b.tone = 1 + akaruku(M, h); if (s >= DROP + (b.hazu ? .05 + TOMARU + M.HANE[1] * 1.45 : 0) && oki-- > 0) { ochi.delete(b); noseru(b); continue; } }
    oku(b);
  }
  age = age.filter(g => { const t = (now - g.at) / AGARU, b = g.b, s = clamp(t, 0, 1); b.dz = M.TAKASA * 1.38 * s * s * (1.6 - .6 * s); b.yaw = g.yaw + g.k * s * s * .5; b.rx = g.k * s * .3; b.ry = .10 * s; b.usu = clamp((s - .42) / .58, 0, 1); if (t < 1) oku(b); return t < 1; });
  u.uNd.value = n; u.uZq.value = zt; u.uSub.value = n > (SP ? 5 : 14) ? 1 : 4; if (e) u.uDr.value.set(e[0] * W - 2, e[1] * H - 2, e[2] * W + 2, e[3] * H + 2);
  mai = mai.filter(g => odoru(M, cur.rows[g.r].bati, g.uchi, now - g.t0) || now - g.t0 < g.uchi[0].t); cur.rows.forEach((w, r) => { putm(D, w.bati); const a = batiE(toPx, L, M, w.bati); u.uMr.value[r].set(a[0] * W, a[1] * H, a[2] * W, a[3] * H); }); ug.tB.needsUpdate = true;
  let i = 0; for (const b of [...yure].reverse()) { const t = now - b.hit; if (t > .42) { yure.delete(b); continue; } if (t < 0 || !b.on || i >= 12) continue; const s = Math.exp(-t / .105) * Math.min(1, t / .014) * b.pw, ue = b.kawa ? haneru(M, t) / M.HANE[0] * M.NOBI : 0; u.uVa.value[i].set(b.x, b.cy, b.w, b.L / 2); u.uVb.value[i++].set(ue + shizumu(M, t, b.pw), akaruku(M, t, b.pw), .0024 * M.YURE * s * Math.sin(t * 39) * b.sx, b.z + b.t); } u.uNv.value = i;
}
function hikaru() {
  const omosa = r => Math.max(.05, r[2] * r[3] * cost / res.w / res.h); let yoyu = clamp(1.9 - S.dt * 55, .35, 1) * (SP ? 7 : 8); if (k_.playing) yoyu *= .8;   // 一コマのうち、光を足すのに使ってよい ms
  for (let i = regs.length; i > 0 && yoyu > .3; i--) { const g = regs.shift(), a = omosa(g.r), n = clamp(Math.floor(yoyu / Math.min(i, 3) / a), 1, Math.min(8, NAZUKE - g.n)); pass(cur, 320 + g.n, n, g.r, 14 * res.h / res.H); g.n += n; yoyu -= a * n; if (g.n < NAZUKE) regs.push(g); }
  if (yoyu < 1) return; if (cur.n < Math.min(WANT, 56)) return tasu(cur, yoyu);   // 次に聴く並びを早めに用意して、押したらすぐ切りかわるようにする
  if (!nxt && !k_.playing && !kae && !solo && !fill.length && !ochi.size && !regs.length) { const t = aki(); if (t) { nxt = played ? kumu(cur.song, 1 + Math.floor(Math.random() * 1e9), true, 3 + Math.floor(Math.random() * 2)) : kumu(cur.song, cur.seed, true); nxt.rt = t; } }
  if (nxt && nxt.n < NEED) return tasu(nxt, yoyu); if (cur.n < WANT) return tasu(cur, yoyu); if (nxt && nxt.n < 96) tasu(nxt, Math.min(6, yoyu));
}

/* ---- 音 ---- */
/* 耳は、板のすぐ手前に座った人の場所に置く（左右と奥は、見えている向きのまま） */
const mg = new T.Vector3(), mf = new T.Vector3(), mq = new T.Vector3();
function mimi(b) {
  mg.copy(cam.X).setZ(0).normalize(); mf.copy(cam.Z).setZ(0).normalize(); const o = M.tate ? [M.WIDE / 2 + .1, 2.5 * M.PITCH] : [0, -.05], x = b.x - o[0], y = b.cy - o[1];
  return mq.set((x * mg.x + y * mg.y) * 1.15, -.5, -(.45 + (x * mf.x + y * mf.y) * (M.tate ? .35 : .8))).applyQuaternion(k_.cam.quaternion).add(k_.cam.position).clone();
}
function naru(b, when, vol = 1) { const o = k_.oto; if (!o.ctx) return null; const rate = 2 ** (b.n / 12), p = mimi(b), g = { when, rate, attack: .001, release: .05, ref: 1.6, roll: .8 }; return [o.at(p, (b.kawa && o.buf['kn' + b.ki] ? 'kn' : 'ki') + b.ki, { ...g, gain: .85 * vol }), o.at(p, 'mari', { ...g, gain: 2.2 * vol })]; }
function yureru(b, at, vol) { if (!b?.on && !b?.fall) return; b.hit = at; b.pw = vol; b.sx = Math.random() < .5 ? -1 : 1; yure.delete(b); yure.add(b); }
function otosu(b, at, utsu) { b.fall = at; b.hazu = utsu && b.kawa; b.dz = M.TAKASA; b.sx = Math.random() * 2 - 1; ochi.add(b); }
function mochiage(st) { const now = ima(); for (const b of st.bars) if (b?.r && b.on) { const g = { b: { ...b }, at: now + (NR - 1 - b.r) * .035 + b.i * .008, yaw: b.yaw, k: Math.random() * 2 - 1 }; g.b.hit = -9; age.push(g); } }   // 「聴く」を押すと、二人目からの板が持ち上がって消える
let mati = [];   // 音の装置が起きる前に触れた音（起きたとき、最後の一つだけを鳴らす）
function tataku(b, late = 0, vol = 1) { if (!b?.on) return; const c = k_.oto.ctx, h = c && naru(b, (c.state === 'running' && !late ? 0 : c.currentTime + late), vol); if (c && c.state !== 'running') { for (const x of mati) x?.stop(.0003); mati = h; } yureru(b, ima() + late, vol); if (b.kawa && !k_.playing && !solo) { k_.say(furete(b)); S.modoru = ima() + 2.6; } S.uchi++; S.last = [b.r, b.i, b.n]; }
/* 一人の歌：ばちを押すと、その列がひとりで歌う */
function hitori(r) {
  if (k_.playing) k_.stop(); const again = solo?.r === r; yame(); if (again) return; const c = k_.oto.ctx, t0 = (c?.currentTime ?? 0) + TAME, now = ima() + TAME, H = hitoriuta(cur.P, r), ev = H.map(e => ({ ...e, b: cur.bars[r * NM + e.i] }));
  S.modoru = 0; solo = { r, t0: now, ev, ks: H.ks, k: 0, i: 0, h: ev.map(e => naru(e.b, t0 + e.t, e.vol)), end: now + ev[ev.length - 1].t + .9 }; maiagaru(r, ev.map(e => uchidokoro(M, e.b, e.t)), now); akari(r); setTimeout(() => solo?.r === r && k_.say(yobina(cur.P, r)), 0);
}
function yame() { if (!solo) return; for (const h of solo.h) h?.forEach(x => x?.stop(.03)); solo = null; hi.to = 0; nesasu(); moto(); }
function maiagaru(r, uchi, t0, uta) { mai = mai.filter(q => q.r !== r); mai.push({ r, uchi, t0, uta }); }
function nesasu() { const now = ima(); for (const q of mai) { const t = now - q.t0, a = q.uchi.filter(h => h.t <= t), m = cur.rows[q.r].bati; q.uta = false; q.uchi = a.length ? a : [{ t, x: m.x, y: m.y, z: m.z }]; } }   // 途中で止めたら、いまの所から元の場所へ
function akari(r) { hi.ty = r * M.PITCH + M.NAKA; if (hi.s < .05) hi.y = hi.ty; hi.to = 1; }

/* ---- 触る ---- */
const ray = new T.Raycaster(), hitp = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 1, 0), -.02);
function yuka(p) { ray.setFromCamera({ x: p.nx, y: p.ny }, k_.cam); const h = ray.ray.intersectPlane(plane, hitp); return h ? [h.x, -h.z] : null; }
const retsu = y => { const r = Math.floor((y + (M.tate ? .013 : .018)) / M.PITCH); return r < 0 || r >= NR ? -1 : r; };
function dore(x, y) { const r = retsu(y); if (r < 0) return null; let best = null, d = M.HW * 2.1; for (let i = 0; i < NM; i++) { const b = cur.bars[r * NM + i]; if (b?.on) { const e = Math.max(0, Math.abs(x - b.x) - b.w * .6); if (e < d) { d = e; best = b; } } } return best; }   // 指に一番近い板。列は、となりとのまん中まで受けとる
function dono(x, y) { const r = retsu(y), e = x + M.WIDE / 2; return r >= 0 && e < -M.HW * (M.tate ? .85 : .6) && e > -M.bati[0] - (M.tate ? .185 : .075) ? r : -1; }   // ばち
const yubi = new Map();
function nazoru(p) {
  const q = yuka(p), s = yubi.get(p.id); if (!q || !s) return; const now = performance.now(), L = Math.hypot(q[0] - s.x, q[1] - s.y), n = clamp(Math.ceil(L / .006), 1, 200), dt = Math.min(.034, (now - s.at) / 1000), v = clamp(.62 + L / Math.max(dt, .004) * .16, .6, 1); let last = s.b;
  for (let i = 1; i <= n; i++) { const b = dore(mix(s.x, q[0], i / n), mix(s.y, q[1], i / n)); if (b && b !== last) tataku(b, i / n * dt * .9, v); if (b) last = b; } Object.assign(s, { x: q[0], y: q[1], b: last, at: now });
}

/* ---- 聴く：はじめの人が歌い、となりの人が、聴いたとおりに板を並べながら歌う ---- */
const dare = (u, e) => (e.r ? u.st : cur).bars[e.r * NM + e.i];   // はじめの人の板は、次の並びの用意を待つあいだも、いまの板
function tsuzuki() { const m = uta?.m && uta.mk[uta.m - 1]; if (m) { maiagaru(m.r, m.ev.map(e => uchidokoro(M, dare(uta, e), e.t)), ima() - k_.time, true); akari(m.r); } }   // 並びを替えたとき、歌っている人のばちを引きつぐ
function susumu(time, now) {
  const u = uta, st = u.st === cur, at = t => now - (time - t); for (const q of mai) if (q.uta) q.t0 = now - time;
  while (u.mk[u.m]?.t <= time && (st || !u.m)) { const m = u.mk[u.m++]; maiagaru(m.r, m.ev.map(e => uchidokoro(M, dare(u, e), e.t)), now - time, true); if (m.kura) { hi2.y = hi.ty; hi2.s = hi.s; hi2.to = 1; hi.s = 0; } akari(m.r); }
  while (u.ks[u.k]?.t <= time && (st || !u.k)) k_.say(u.ks[u.k++].say);
  while (st && u.ev[u.d]?.t - DROP - .05 <= time) { const e = u.ev[u.d++]; if (e.put) otosu(dare(u, e), at(e.t - DROP - .05), true); }
  while (u.ev[u.v]?.t <= time && (st || !u.ev[u.v].r)) { const e = u.ev[u.v++]; yureru(dare(u, e), at(e.t), e.vol); }
  if (time >= u.end) k_.end();
}

export default {
  options: SP ? MIJI : NA, choice: 0, view: { pc: { ref: 1.6, fov: M.fov }, sp: { ref: VREF, fov: M.fov } }, hall: [.9, .10], antialias: false,
  async init(k) {
    k_ = k; const T0 = performance.now(); k.r.autoClear = false; k.r.setClearColor(0, 0); k.r.outputColorSpace = T.LinearSRGBColorSpace;
    const yomu = Promise.all([k.tex(BASE + 'yuka.webp', { soto: true, repeat: true, aniso: 1 }), k.tex(BASE + 'ita.webp', { soto: true, aniso: 1 }), k.tex(BASE + 'kage.webp', { soto: true, srgb: false, repeat: true, aniso: 4 }), k.tex(BASE + 'niwa.webp', { soto: true, srgb: false, mip: false }), k.tex(BASE + 'sora.webp', { soto: true, srgb: false })]);
    const v3 = (...a) => ({ value: new T.Vector3(...a) }), v2 = (...a) => ({ value: new T.Vector2(...a) }), v = x => ({ value: x }), v4 = (...a) => ({ value: new T.Vector4(...a) }), v4s = n => v(Array.from({ length: n }, () => new T.Vector4())), H = HIKARI; ug.tB = hyou(ug.D);
    const kyo = (D, R, Z, z) => ({ [D]: v(null), tI: v(null), tE: v(null), [R]: v4s(NR), [Z]: v(z), uLeaf: v(H.uLeaf), uEdge: v4(0, 1, 2, 2), uC: v3(), uX: v3(), uY: v3(), uZ: v3(), uSun: v3(), uE: v3(...H.uE), uAmb: v3(...H.uAmb), uFloor: v3(...H.uFloor), uLens: v2() });
    const raw = (f, u, b) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...(b ? { transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: b[0], blendDst: b[1], blendSrcAlpha: b[2], blendDstAlpha: b[3] } : { blending: T.NoBlending }) }), ADD = [T.OneFactor, T.OneFactor, T.OneFactor, T.OneFactor];
    mats.trace = raw(TRACE, { ...kyo('tB', 'uR', 'uZt', M.ZT), uRes: v2(), uN0: v(0), uN: v(1), uSeed: v(11), uGar: v4(), uMado: v4(), uFuchi: v(0), tY: v(null), tN: v(null) }, ADD);
    const nu = { ...kyo('tB', 'uR', 'uZt', M.ZT), uRes: v2(), uJ: v(0), uK: v(.16) }; mats.kake = raw(NOSE, { ...nu, uMo: v(0) }, [T.ZeroFactor, T.SrcColorFactor, T.ZeroFactor, T.SrcAlphaFactor]); mats.soe = raw(NOSE, { ...nu, uMo: v(1) }, ADD);
    mats.show = raw(SHOW, { ...kyo('tD', 'uQ', 'uZq', .001), tB: v(null), uR: v4s(NR), uZt: v(M.ZT), tA: v(null), tS: v(null), tA2: v(null), tS2: v(null), tK: v(null), uOut: v2(), uPx: v2(), uUp: v3(), uSi: v3(), uT: v(0), uWind: v(CALM ? .2 : 1), uSunny: v(1), uExp: v(MISE.uExp), uKon: v(0), uObi: v(1), uHaba: v(0), uEave: v3(), uHi: v4(0, 0, 0, 0), uKae: v(0), uL1: v4(), uL2: v4(), uL3: v4(), uNd: v(0), uNv: v(0), uSub: v(4), uDr: v4(), uMr: v4s(NR), uVa: v4s(12), uVb: v4s(12) });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); quad = new T.Mesh(g, mats.show); quad.frustumCulled = false; const sc = new T.Scene(); sc.add(quad); qcam = new T.Camera();
    const kumi = async () => { for (const m of [mats.trace, mats.show, mats.kake, mats.soe]) { quad.material = m; k.r.compile(sc, qcam); await ma(); } await shikiMatsu(k.r); S.log.push(['式', Math.round(performance.now() - T0)]); }, [[tY, tI, tK, tN, tE]] = await Promise.all([yomu, kumi()]); tE.wrapS = T.RepeatWrapping; for (const t of [tY, tI, tK, tN, tE]) { k.r.initTexture(t); await ma(); }
    const uT = mats.trace.uniforms; uT.tY.value = tY; uT.tN.value = tN; mats.show.uniforms.tK.value = tK; mats.show.uniforms.tD.value = ug.tB; katachi();
    for (const m of [mats.trace, mats.kake, mats.show]) { const u = m.uniforms; u.tI.value = tI; u.tE.value = tE; } S.log.push(['素材', Math.round(performance.now() - T0)]);
    hiroge(); cur = kumu(k.choice, HAJIME[k.choice]); cur.rt = pool[0]; await ma(); await shiage(cur, 700, 16); S.log.push(['起動まで', Math.round(performance.now() - T0)]); moto();
    for (let q = 0; q < 12; q++) setTimeout(() => { const w = q % 6, a = kioto(w, q < 6 ? 1 : 2.5), b = new AudioBuffer({ length: a.length, numberOfChannels: 1, sampleRate: 44100 }); b.copyToChannel(a, 0); k.oto.buf[(q < 6 ? 'ki' : 'kn') + w] = b; if (q === 5 || q > 10) S.log.push(['音', Math.round(performance.now() - T0)]); }, 10 + q * (q < 6 ? 4 : 40));   // kn＝変わった板の、長い響き
    document.addEventListener('visibilitychange', () => { if (document.hidden) { yame(); yubi.clear(); } }); k.oto.load('mari', new URL('../wood.wav', BASE).href).catch(() => { });
    window.__iden = { S, cam, mats, M: () => M, cur: () => cur, nxt: () => nxt, cost: () => cost, tataku, hitori, dore, toPx, regs: () => regs, uta: () => uta, ugoku: () => [ochi.size, age.length, yure.size, mai.length] };
  },
  frame(k, t, dt) {
    S.dt += (dt - S.dt) * .1; const now = ima(), u = mats.show.uniforms; if (k.playing && uta) susumu(k.time, now);
    if (solo) { while (solo.ev[solo.i] && solo.t0 + solo.ev[solo.i].t <= now) { const e = solo.ev[solo.i++]; yureru(e.b, solo.t0 + e.t, e.vol); } while (solo.ks[solo.k] && solo.t0 + solo.ks[solo.k].t <= now) k.say(solo.ks[solo.k++].say); if (now > solo.end) { solo = null; hi.to = 0; S.modoru = now + .9; } }
    if (S.modoru && now > S.modoru) moto();
    while (fill.length && fill[0].at <= now) otosu(fill.shift().b, now);
    if (kae && now - kae.t > kae.dur) { kae.old.tB.dispose(); kae = null; }
    if (machi) { if (!machi.rt) machi.rt = aki() || null; if (machi.rt) { tasu(machi, 11); if (machi.n >= NEED || machi.n > 7 && now - (machi.t0 ??= now) > .7) { const m = machi; machi = null; if (m.kiku) mochiage(cur); kirikae(m, m.kiku ? .22 : .5); } } } else hikaru();
    ugoki(now); const dim = machi && !machi.kiku || now < kumo; hare += ((dim ? .42 : 1) - hare) * (1 - Math.exp(-dt * (dim ? 9 : 3))); hi.s += (hi.to - hi.s) * (1 - Math.exp(-dt * 4)); hi.y += (hi.ty - hi.y) * (1 - Math.exp(-dt * 7)); hi2.s += (hi2.to - hi2.s) * (1 - Math.exp(-dt * 4));
    k.r.setRenderTarget(null); u.uOut.value.set(k.r.domElement.width, k.r.domElement.height); u.tA.value = cur.rt.textures[0]; u.tS.value = cur.rt.textures[1]; const q = kae ? clamp((now - kae.t) / kae.dur, 0, 1) : 1; u.uKae.value = kae ? 1 - q * q * (3 - 2 * q) : 0; u.tA2.value = (kae?.old ?? cur).rt.textures[0]; u.tS2.value = (kae?.old ?? cur).rt.textures[1];
    S.t0 ??= t; u.uT.value = window.__listen?.freeze ?? t - S.t0; u.uSunny.value = hare; u.uHi.value.set(hi.y, hi.s, hi2.y, hi2.s); retsuU(u.uR.value, cur); u.tB.value = cur.tB; draw(mats.show, null); if (k.playing && !S.ga) S.ga = performance.now();
  },
  down(k, p) {
    k.oto.wake(); const q = yuka(p); if (!q) return false; const b = dore(...q), m = dono(...q); if (m >= 0 && !(b && Math.abs(q[0] - b.x) < b.w)) { hitori(m); return true; }
    if (solo) yame(); yubi.set(p.id, { x: q[0], y: q[1], b, at: performance.now() }); tataku(b, 0, .95); return !!b;
  },
  move(k, p, on) { if (on) nazoru(p); else if (!p.touch) { const q = yuka(p); k.r.domElement.classList.toggle('oseru', !!(q && (dore(...q) || dono(...q) >= 0))); } }, up(k, p) { yubi.delete(p.id); },
  key(k, e) { if (/^[1-6]$/.test(e.key)) hitori(+e.key - 1); },
  play(k) {
    S.osu = performance.now(); S.oto = S.ga = 0; yame(); fill = []; age = []; let st; if (nxt && nxt.song === cur.song && nxt.n >= NEED) { st = nxt; nxt = null; mochiage(cur); kirikae(st, .22); } else { st = nxt?.song === cur.song ? nxt : kumu(cur.song, played ? 1 + Math.floor(Math.random() * 1e9) : cur.seed, true); nxt = null; machi = st; st.kiku = true; } played = true; S.modoru = 0; uta = { ...kumitate(st.P), st, a: 0, d: 0, v: 0, m: 0, k: 0 };
  },
  tick(k, from, to) { while (uta && uta.ev[uta.a]?.t < to) { const e = uta.ev[uta.a++]; naru(uta.st.bars[e.r * NM + e.i], k.t0 + e.t, e.vol); S.oto ||= performance.now() + (k.t0 + e.t - k.oto.ctx.currentTime) * 1000; } },
  stop(k) { moto(); const st = uta?.st; if (machi && machi === st) machi = null; if (st && st === cur) { let i = 0; const now = ima(); for (const b of cur.bars) if (b && !b.on && !b.fall) fill.push({ b, at: now + .05 + clamp(cost * .0018, .014, .034) * i++ }); } uta = null; hi.to = hi2.to = 0; nesasu(); },
  pick(k, i) { if (k.playing) k.stop(); yame(); fill = []; age = []; if (nxt) { nxt.tB.dispose(); nxt = null; } machi = kumu(i, HAJIME[i]); played = false; },
  resize() {   // 画面を回しても、同じ歌・同じ並びのまま、形に合わせて置き直す
    if (!k_.playing && !solo) moto(); const kawari = katachi(); if (!hiroge() && !kawari) { mado(); return; }
    for (const b of ochi) { b.on = true; b.fall = b.dz = b.rx = b.ry = b.usu = 0; if (b.kawa) b.tone = 1; put(cur.D, b); } if (machi) cur = machi; regs = []; mai = []; age = []; ochi.clear(); yure.clear(); kae = nxt = machi = null;
    if (kawari) { yame(); const st = cur; cur = kumu(st.song, st.seed, false, st.P.up); cur.bars.forEach((b, i) => { if (b && !st.bars[i].on) { b.on = false; put(cur.D, b); } }); fill = fill.map(f => ({ ...f, b: cur.bars[f.b.j] })); if (uta?.st === st) uta.st = cur; st.tB.dispose(); }
    cur.tB.needsUpdate = true; cur.rt = pool[0]; cur.y = 0; cur.n = 8; pass(cur, 0, 8); tsuzuki();
  }
};
