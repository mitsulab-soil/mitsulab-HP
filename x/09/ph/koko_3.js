/* © mitsulab. この場所を歩く：本当にその道にいる人の足と体の向きに、景色を合わせる
   歩いているあいだは画を休ませ、その場所の音と短い振動だけ。立ち止まると、いま重ねている世界がひらく
   位置と向きは、押したときだけ、この端末の中だけで使う。送らず、残さない（位置の部品＝herewalk.js） */
import { makeHereWalk } from './herewalk.js?v=1';
/* o＝測量の原点の緯度・経度、k＝一度あたりの m（東・北）、s＝画の座標の原点（東・北 m） */
const GEO = {
  '09': { n: '氷川参道', all: 'sando.html', far: 2600, o: [35.90725, 139.631], k: [111320 * Math.cos(35.90725 * Math.PI / 180), 110574], s: [-40.16509, 767.99456] },
  '12': { n: '川越の一番街', o: [35.92348, 139.48334], k: [90147.07794, 110980], s: [0, 0] },
  '14': { n: '渋谷', o: [35.65906, 139.70063], k: [90447.53137, 110980], s: [0, 0] },
};
const RAD = Math.PI / 180, DEC = 7.5 * RAD;   /* 磁石の北は、関東では本当の北より 7 度半ほど西 */
const NEAR = 30, FAR = 1500, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const far = m => m < 1000 ? `およそ ${Math.max(10, Math.round(m / 10) * 10)} m` : `およそ ${m < 10000 ? (m / 1000).toFixed(1) : Math.round(m / 1000)} km`;
const EIGHT = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
export function make(o) {
  const S = o.S, K = { on: false, near: false, go: false, dark: false, dist: null, walkBy: '' }; let hits = null, sel = null, lock = null, tick = 0, peek = 0, told = false, end = 0;
  /* いちばん近い場所と、その道の上の点 */
  function foot(L, x, y) { let b = { d: 1e12 }; for (let i = 0; i < Math.max(1, L.length - 1); i++) { const p = L[i].p, q = (L[i + 1] || L[i]).p, u = [q[0] - p[0], q[1] - p[1]], l = u[0] ** 2 + u[1] ** 2 || 1, r = ((x - p[0]) * u[0] + (y - p[1]) * u[1]) / l, t = clamp(r, 0, 1), X = p[0] + u[0] * t, Y = p[1] + u[1] * t, d = Math.hypot(x - X, y - Y); if (d < b.d) b = { d, x: X, y: Y, i: i + t, over: (r - t) * Math.sqrt(l) }; } return b; }
  function toXZ(lat, lon) { sel = null; for (const p of o.places()) { const g = GEO[p.no]; if (!g || !p.L.length) continue; const x = (lon - g.o[1]) * g.k[0] - g.s[0], y = (lat - g.o[0]) * g.k[1] - g.s[1], f = foot(p.L, x, y); if (!sel || f.d < sel.f.d) sel = { g, p, x, y, f }; } hits = sel; return sel ? [sel.x, sel.y] : [0, 0]; }
  function place() { const h = hits; if (!h) return { ok: false, dist: 1e9 }; K.dist = h.f.d; K.name = h.g.n; const near = h.f.d < NEAR; return { ok: K.met || h.f.d < (h.g.far || FAR), dist: h.f.d, x: near ? h.f.x : h.x, z: near ? h.f.y : h.y }; }
  /* 画のある所へ着いたか、まだ向かっているか */
  let moved = 0, moves = 0;
  function move(first) { const h = hits, now = performance.now(); if (!h) return; K.met = true; moves = now - moved < 9000 ? moves + 1 : 1; moved = now;
    if (h.f.d >= NEAR) { if (K.near) leave(); const a = Math.atan2(h.f.x - h.x, h.f.y - h.y); o.say(`この景色は、${EIGHT[(Math.round(a / (Math.PI / 4)) + 8) % 8]}へ ${far(h.f.d)}。`); if (h.g.all) o.link('参道のほかの所を歩く', new URL('../' + h.g.all, h.p.ph).href); return; }
    if (K.near && !S.koko) { S.koko = true; B.add('koko'); K.j = -9; }   /* また届いたら、いまいる所へ合わせ直す */
    const L = h.p.L, j = Math.round(h.f.i); if (!K.near) { K.near = true; S.koko = true; K.w = h.p.w; K.j = j; o.link(); document.body.classList.add('koko'); dip(() => o.at(L[j].n)); o.say('歩くと画面は休み、止まるとひらく。'); buzz([30, 60, 30]); return; }
    /* となりの地点へ：位置のゆらぎでは行き来しない（立ち止まっているあいだは、なおさら） */
    const gap = Math.abs(h.f.i - K.j); if (h.p.w === K.w && gap < (K.go ? .7 : 1)) { if (Math.abs(h.f.over) > 6 && !end) { end = 1; o.say('ここから先は、外の景色だけで。'); buzz([40, 80, 40]); } return; }
    end = 0; const d = j - K.j, same = h.p.w === K.w; K.w = h.p.w; K.j = j; if (same && Math.abs(d) === 1 && !K.dark && o.step(d)) return; o.at(L[j].n); if (K.dark) buzz(18); }
  function free() { if (!K.near) return; open(); S.koko = false; B.remove('koko'); }
  function leave() { K.near = false; S.koko = false; open(); document.body.classList.remove('koko'); last = null; }
  function buzz(p) { if (!navigator.vibrate?.(p)) o.tick(); }
  /* 画を休ませる・ひらく */
  let rest = 0; const B = document.body.classList;
  function close() { if (K.dark) return; K.dark = true; B.add('yasumi'); clearTimeout(rest); rest = setTimeout(() => { S.rest = K.dark; }, 1000); }
  function open() { if (!K.dark) return; K.dark = false; clearTimeout(rest); S.rest = false; B.remove('yasumi'); o.again(); if (!told) { told = true; o.say('近くの子に触れると、その子の世界が重なる。'); } }
  function dip(f) { B.add('yasumi'); Promise.resolve(f()).finally(() => setTimeout(() => { if (!K.dark) B.remove('yasumi'); }, 260)); }
  /* 足が動いているか。体のゆれが分かる端末ではゆれで、分からない端末では位置の進みで */
  let e = 0, g = 9.8, tm = 0, seen = 0, up = 0, dn = 0;
  const onMotion = v => { const a = v.accelerationIncludingGravity; if (!a || a.x == null) return; const now = performance.now(), dt = Math.min(.1, (now - tm) / 1000 || .016), m = Math.hypot(a.x, a.y, a.z); tm = seen = now; g += (m - g) * Math.min(1, dt / 1.5); e += (Math.abs(m - g) - e) * Math.min(1, dt / .7); };
  function sense() { const now = performance.now(); if (now - seen < 1000) { K.walkBy = 'yure'; if (!K.go) { up = e > .75 ? up + .2 : 0; if (up > .7) { K.go = true; dn = 0; } } else { dn = e < .42 ? dn + .2 : 0; if (dn > 1.1) { K.go = false; up = 0; } } } else { K.walkBy = 'ichi'; K.go = moves > 1 && now - moved < 5000; }
    if (K.near) K.go && now > peek ? close() : open(); }
  const touch = v => { if (!K.dark) return; peek = performance.now() + 8000; open(); if (v.target === o.cv) { v.stopImmediatePropagation(); v.preventDefault(); } };
  /* 体の向き。背のカメラが向く方へ景色を回す。なぞった分は、そのずれとして覚える */
  let last = null, lp = 0, off = 0, offP = 0, k = null, abs = false, to = 0;
  function onOri(v) { if (v.alpha == null || !K.near) return; if (v.type === 'deviceorientationabsolute') abs = true; else if (abs) return;
    const a = v.alpha * RAD, b = v.beta * RAD, c = v.gamma * RAD, q = (screen.orientation?.angle || 0) * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
    const d = [-(ca * sc + sa * sb * cc), -(sa * sc - ca * sb * cc), -cb * cc], u = [-cb * sa * Math.cos(q) + (ca * cc - sa * sb * sc) * Math.sin(q), ca * cb * Math.cos(q) + (cc * sa + ca * sb * sc) * Math.sin(q)], r = Math.atan2(-(d[0] + u[0]), d[1] + u[1]);
    const now = performance.now(), dt = clamp((now - to) / 1000, .001, .2); to = now; let n = null; if (v.webkitCompassHeading >= 0 && !(v.webkitCompassAccuracy < 0) && !q) n = wrap(-v.webkitCompassHeading * RAD + DEC - r); else if (v.absolute || abs) n = DEC;
    if (n != null) k = k == null ? n : k + wrap(n - k) * Math.min(1, dt / 1.2); else if (k == null) k = wrap(S.yaw - r);
    S.aim = null; if (last != null) { off += wrap(S.yaw - last); offP += S.pitch - lp; } let P = Math.asin(clamp(d[2], -1, 1)); if (P < -.3) P = -.3 + (P + .3) * .6;   /* 手もとに下げて持っても、足もとばかりにならない */
    offP = clamp(offP, -.5, .5); const T = r + k + (hits?.p.th || 0) + off, Q = clamp(P + offP, -1.35, 1.35), f = last == null ? 1 : 1 - Math.exp(-dt / .12); if (last == null) { last = S.yaw; lp = S.pitch; } S.yaw = last = last + wrap(T - last) * f; S.pitch = lp = lp + (Q - lp) * f; K.yaw = wrap(T); }
  let kie_ = 0;
  const wake = async () => { try { if (K.on && !document.hidden) lock = await navigator.wakeLock?.request('screen'); } catch { } };
  const H = makeHereWalk({ name: '', toXZ, place, first: () => move(true), move: () => move(), toast(t) { if (K.met && /取れません/.test(t)) return free();   /* 一度つかめたあとの、しばらく届かない間は黙って待つ。そのあいだは、道を押しても歩ける */
    if (K.met && /許可/.test(t)) setTimeout(() => H.stop());   /* 途中で許可を外されたら、ここで終える */
    if (/許可/.test(t)) { clearTimeout(kie_); kie_ = setTimeout(() => o.say(''), 6000); }   /* 許可の字は、読めたら消す */
    o.say(/^位置を探/.test(t) ? '位置を探しています。位置は送らず、残しません。' : /^いまの位置/.test(t) ? `ここから${K.name}まで、${far(K.dist)}。` : /許可/.test(t) ? '位置の使用が許可されていません。端末の設定で、許可にしてください。' : t); }, sync(v) { v ? begin() : finish(); } });
  function begin() { K.on = true; end = 0; moves = 0; addEventListener('deviceorientationabsolute', onOri); addEventListener('deviceorientation', onOri); addEventListener('devicemotion', onMotion); addEventListener('pointerdown', touch, true); document.addEventListener('visibilitychange', wake); clearInterval(tick); tick = setInterval(sense, 200); wake(); o.sync(true); }
  function finish() { K.on = K.go = K.met = false; removeEventListener('deviceorientationabsolute', onOri); removeEventListener('deviceorientation', onOri); removeEventListener('devicemotion', onMotion); removeEventListener('pointerdown', touch, true); document.removeEventListener('visibilitychange', wake); clearInterval(tick); if (K.near) leave(); lock?.release?.().catch(() => { }); lock = null; k = null; off = offP = 0; o.sync(false); }
  K.start = H.start; K.stop = () => { H.stop(); o.say(''); o.link(); }; return K;
}
