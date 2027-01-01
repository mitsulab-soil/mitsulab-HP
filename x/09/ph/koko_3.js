/* © mitsulab. この場所を歩く：本当にその道にいる人の足と体の向きに、景色を合わせる
   歩いているあいだは画を休ませ、見る所に来たら、音（震える端末では震えも）で呼ぶ。立ち止まると、いま重ねている世界がひらき、外で確かめる問いが一つ出る
   位置と向きは、押したときだけ、この端末の中だけで使う。送らず、残さない */
/* o＝測量の原点の緯度・経度、k＝一度あたりの m（東・北）、s＝画の座標の原点（東・北 m） */
const GEO = {
  '09': { n: '氷川参道', all: 'sando.html', far: 2600, mae: ['神社の方へ', '三の鳥居の手前から、はじまる。'], o: [35.90725, 139.631], k: [111320 * Math.cos(35.90725 * Math.PI / 180), 110574], s: [-40.16509, 767.99456] },
  '12': { n: '川越の一番街', o: [35.92348, 139.48334], k: [90147.07794, 110980], s: [0, 0] },
  '14': { n: '渋谷', o: [35.65906, 139.70063], k: [90447.53137, 110980], s: [0, 0] },
};
const RAD = Math.PI / 180, DEC = 7.5 * RAD;   /* 磁石の北は、関東では本当の北より 7 度半ほど西 */
const NEAR = 30, DERU = 48, FAR = 1500, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const far = m => m < 1000 ? `およそ ${Math.max(10, Math.round(m / 10) * 10)} m` : `およそ ${m < 10000 ? (m / 1000).toFixed(1) : Math.round(m / 1000)} km`;
const EIGHT = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
export function make(o) {
  const S = o.S, K = { on: false, near: false, go: false, dark: false, dist: null, walkBy: '' }; let hits = null, sel = null, lock = null, tick = 0, peek = 0, end = 0;
  /* いちばん近い場所と、その道の上の点 */
  function foot(L, x, y) { let b = { d: 1e12 }; for (let i = 0; i < Math.max(1, L.length - 1); i++) { const p = L[i].p, q = (L[i + 1] || L[i]).p, u = [q[0] - p[0], q[1] - p[1]], l = u[0] ** 2 + u[1] ** 2 || 1, r = ((x - p[0]) * u[0] + (y - p[1]) * u[1]) / l, t = l > 1600 ? +(r > .5) : clamp(r, 0, 1) /* 離れた所どうしのあいだは、道と数えない */, X = p[0] + u[0] * t, Y = p[1] + u[1] * t, d = Math.hypot(x - X, y - Y); if (d < b.d) b = { d, x: X, y: Y, i: i + t, over: (r - t) * Math.sqrt(l) }; } return b; }
  function toXZ(lat, lon) { sel = null; for (const p of o.places()) { const g = GEO[p.no]; if (!g || !p.L.length) continue; const x = (lon - g.o[1]) * g.k[0] - g.s[0], y = (lat - g.o[0]) * g.k[1] - g.s[1], f = foot(p.L, x, y); if (!sel || f.d < sel.f.d) sel = { g, p, x, y, f }; } hits = sel; return sel ? [sel.x, sel.y] : [0, 0]; }
  function place() { const h = hits; if (!h) return { ok: false, dist: 1e9 }; K.dist = h.f.d; K.name = h.g.n; const near = h.f.d < NEAR; return { ok: K.met || h.f.d < (h.g.far || FAR), dist: h.f.d, x: near ? h.f.x : h.x, z: near ? h.f.y : h.y }; }
  /* 画のある所へ着いたか、まだ向かっているか */
  let iT = 0; const iu = (t, ms) => { clearTimeout(iT); o.say(t); if (t && ms) iT = setTimeout(() => o.say(''), ms); };
  function move(first) { const h = hits; if (!h) return; K.met = true;
    if (h.f.d >= (K.near && h.p.w === K.w ? DERU : NEAR)) { if (K.near) leave(); const a = Math.atan2(h.f.x - h.x, h.f.y - h.y); iu(h.g.mae && h.f.i < .5 && h.f.over < 0 ? `${h.g.mae[0]}、${far(h.f.d)}。 ${h.g.mae[1]}` : `この景色は、${EIGHT[(Math.round(a / (Math.PI / 4)) + 8) % 8]}へ ${far(h.f.d)}。`); if (h.g.all) o.link('参道のほかの所を歩く', new URL('../' + h.g.all, h.p.ph).href); return; }
    if (K.near && !S.koko) { S.koko = true; B.add('koko'); K.j = -9; }   /* また届いたら、いまいる所へ合わせ直す */
    const L = h.p.L, j = Math.round(h.f.i); if (!K.near) { K.near = true; S.koko = true; K.w = h.p.w; K.j = j; o.link(); document.body.classList.add('koko'); yobi = tsugi(h); toi = performance.now() + 9500; dip(() => o.at(L[j].n)); iu('歩くと、画面は休む。 音がしたら、立ち止まる。', 5200); setTimeout(() => { if (K.near && !K.dark) iu('音が聞こえない時は、消音を外す。', 3600); }, 5400); buzz([30, 60, 30]); return; }
    /* となりの地点へ：位置のゆらぎでは行き来しない（立ち止まっているあいだは、なおさら） */
    if (h.p.w === K.w && K.dark) yobu(h);
    const gap = Math.abs(h.f.i - K.j); if (h.p.w === K.w && gap < (K.go ? .7 : 1)) { if (h.f.over > 8 && !end) { end = 1; owari = 1; if (!K.dark) iu('ここから先は、外の景色だけで。', 6000); } return; }
    if (h.f.over < 3) end = 0; const d = j - K.j, same = h.p.w === K.w; K.w = h.p.w; K.j = j; if (!hasOri && L[j + 1]) S.yaw = Math.atan2(-(L[j + 1].p[0] - L[j].p[0]), L[j + 1].p[1] - L[j].p[1]); if (same && Math.abs(d) === 1 && !K.dark && o.step(d)) return; if (K.dark) { K.mada = L[j].n; for (const q of [L[j], L[j + Math.sign(d || 1)]]) q && S.api?.want?.(q.n, 'S'); } else dip(() => o.at(L[j].n)); }
  /* 見る所に来たら呼ぶ。見る所は、案内が替わる所（window.__place.michi の d）。なければ 35 m ごと */
  let yobi = null, owari = 0; const nd = n => S.api?.nodes?.()[n]?.d ?? 0, MI = window.__place?.michi || null;
  const michi = h => { const L = h.p.L, i = Math.floor(h.f.i), a = nd(L[i].n), b = nd((L[i + 1] || L[i]).n); return a + (b - a) * (h.f.i - i); };
  const tsugi = h => { const d = michi(h); if (!MI) return Math.floor(d / 35); let i = 0; MI.forEach((m, n) => { if (m.d <= d + 1) i = n; }); return i; };
  function yobu(h) { const n = tsugi(h); if (n === yobi) return; yobi = n; buzz([60, 90, 60], 1); }
  /* 止まったら、少し見てから、外で確かめる問いを一つ（場所につき一度） */
  const ASK = ['いま、いちばん遠くに見えるものは？', '足もとの影は、どちらへ伸びている？', 'いま、いちばん近い音は、どこから？']; let toi = 1e12, an = 0; const kiita = new Set();
  function tou() { if (K.dark || !K.near || S.tr || performance.now() < toi || document.documentElement.matches('.dogu-moji,.dogu-hira')) return; toi = 1e12; const h = hits; if (!h) return; if (owari === 1) { owari = 2; return iu('ここから先は、外の景色だけで。', 6000); } const n = h.p.no + '.' + tsugi(h); if (kiita.has(n)) return; kiita.add(n); const q = MI ? MI[tsugi(h)]?.q : null; iu(q ? q.join('') : ASK[an++ % ASK.length], 9000); }
  function free() { if (!K.near) return; open(); S.koko = false; B.remove('koko'); }
  function leave() { K.near = false; S.koko = false; open(); document.body.classList.remove('koko'); last = null; }
  /* 知らせ：震えない端末（iPhone）でも分かるよう、呼ぶ時はいつも音を添える。木を二つ、下から上へ打つ */
  function buzz(p, oto) { const v = navigator.vibrate?.(p); if (oto || !v) ki(oto ? 1 : .55); }
  function ki(v) { const a = S.oto?.ac?.(); if (!a) return; if (a.state !== 'running') a.resume?.(); const G = S.oto.out(), t0 = a.currentTime + .03; [[784, 0], [1175, .19]].forEach(([f, t]) => [[1, 1, .42], [2.76, .34, .16], [5.4, .12, .06]].forEach(([r, g, d]) => { const s = a.createOscillator(), e = a.createGain(), T = t0 + t; s.frequency.value = f * r; e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g * 1.5 * v, T + .004); e.gain.exponentialRampToValueAtTime(.0008, T + d); s.connect(e).connect(G); s.start(T); s.stop(T + d + .02); })); K.oto = (K.oto || 0) + 1; }
  /* 画を休ませる・ひらく */
  let rest = 0; const B = document.body.classList;
  function close() { if (K.dark) return; K.dark = true; iu(''); B.add('yasumi'); clearTimeout(rest); rest = setTimeout(() => { S.rest = K.dark; }, 1000); }
  function open() { if (!K.dark) return; K.dark = false; clearTimeout(rest); S.rest = false; const n = K.mada, a = () => setTimeout(() => { if (!K.dark) B.remove('yasumi'); }, n ? 160 : 0); K.mada = null; n ? Promise.race([o.at(n), new Promise(r => setTimeout(r, 2600))]).finally(a) : a(); toi = performance.now() + 3800; }
  function dip(f) { B.add('yasumi'); Promise.resolve(f()).finally(() => setTimeout(() => { if (!K.dark) B.remove('yasumi'); }, 260)); }
  /* 足が動いているか。体のゆれが分かる端末では、歩みの拍（続けて四歩で歩きはじめ、1.3 秒なければ止まった）。端末を回す・触れるだけでは、歩きと取らない。分からない端末では、位置の進みで */
  let e = 0, g = 9.8, tm = 0, seen = 0, ho = [], hi = false, hasOri = false;
  const onMotion = v => { const a = v.accelerationIncludingGravity; if (!a || a.x == null) return; const now = performance.now(), dt = Math.min(.1, (now - tm) / 1000 || .016), m = Math.hypot(a.x, a.y, a.z); tm = seen = now; g += (m - g) * Math.min(1, dt / 1.5); e += (m - g - e) * Math.min(1, dt / .06); if (!hi && e > .55) { hi = true; if (now - (ho.at(-1) || 0) > 260) { ho.push(now); if (ho.length > 6) ho.shift(); } } else if (hi && e < .1) hi = false; };
  function sense() { const now = performance.now(), n = ho.length; if (now - seen < 1000) { K.walkBy = 'yure'; if (!K.go) { if (n >= 4 && now - ho[n - 1] < 900 && [1, 2, 3].every(i => ho[n - i] - ho[n - i - 1] < 1000)) K.go = true; } else if (now - (ho[n - 1] || 0) > 1300) { K.go = false; ho = []; } } else { K.walkBy = 'ichi'; K.go = susumi(now) > 3; }
    if (K.near) K.go && now > peek ? close() : open(); if (K.near && F.t && now - F.t > 60000 && S.koko && !K.dark && !K.go) free(); tou(); }   /* しばらく届かない間は黙って待つ。長く届かなければ、道を押しても歩ける */
  const touch = v => { peek = performance.now() + (K.dark ? 8000 : 5000); if (!K.dark) return; open(); if (v.target === o.cv) { v.stopImmediatePropagation(); v.preventDefault(); } };
  /* 体の向き。背のカメラが向く方へ景色を回す。なぞった分は、そのずれとして覚える */
  let last = null, lp = 0, off = 0, offP = 0, k = null, abs = false, to = 0;
  function onOri(v) { if (v.alpha == null) return; hasOri = true; if (!K.near) return; if (v.type === 'deviceorientationabsolute') abs = true; else if (abs) return;
    const a = v.alpha * RAD, b = v.beta * RAD, c = v.gamma * RAD, q = (screen.orientation?.angle || 0) * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
    const d = [-(ca * sc + sa * sb * cc), -(sa * sc - ca * sb * cc), -cb * cc], u = [-cb * sa * Math.cos(q) + (ca * cc - sa * sb * sc) * Math.sin(q), ca * cb * Math.cos(q) + (cc * sa + ca * sb * sc) * Math.sin(q)], r = Math.atan2(-(d[0] + u[0]), d[1] + u[1]);
    const now = performance.now(), dt = clamp((now - to) / 1000, .001, .2); to = now; let n = null; if (v.webkitCompassHeading >= 0 && !(v.webkitCompassAccuracy < 0) && !q) n = wrap(-v.webkitCompassHeading * RAD + DEC - r); else if (v.absolute || abs) n = DEC;
    if (n != null) k = k == null ? n : k + wrap(n - k) * Math.min(1, dt / 1.2); else if (k == null) k = wrap(S.yaw - r);
    S.aim = null; if (last != null) { off += wrap(S.yaw - last); offP += S.pitch - lp; } let P = Math.asin(clamp(d[2], -1, 1)); if (P < -.3) P = -.3 + (P + .3) * .6;   /* 手もとに下げて持っても、足もとばかりにならない */
    offP = clamp(offP, -.5, .5); const T = r + k + (hits?.p.th || 0) + off, Q = clamp(P + offP, -1.35, 1.35), f = last == null ? 1 : 1 - Math.exp(-dt / .12); if (last == null) { last = S.yaw; lp = S.pitch; } S.yaw = last = last + wrap(T - last) * f; S.pitch = lp = lp + (Q - lp) * f; K.yaw = wrap(T); }
  const wake = async () => { try { if (K.on && !document.hidden) lock = await navigator.wakeLock?.request('screen'); } catch { } };
  /* 位置：20 m ほどのとびは、続くまで信じない。立ち止まっているあいだは、ほとんど動かさない */
  const F = { t: 0, x: 0, y: 0, k: null, soto: [], rireki: [] }, susumi = now => { const r = F.rireki.filter(q => now - q[0] < 5000); return r.length > 1 ? Math.hypot(r.at(-1)[1] - r[0][1], r.at(-1)[2] - r[0][2]) : 0; };
  function narasu(lat, lon, acc) { const now = performance.now(), k = F.k ||= [lat, lon, 111320 * Math.cos(lat * RAD), 110900], x = (lon - k[1]) * k[2], y = (lat - k[0]) * k[3], dt = Math.min(60, (now - F.t) / 1000), a = clamp(acc || 10, 4, 80), l = Math.hypot(x - F.x, y - F.y);
    if (F.t && F.a > 60 && a < F.a * .6) F.t = 0;   /* はじめの、おおまかな位置は、確かなものが来たら捨てる */
    if (!F.t) { F.x = x; F.y = y; F.soto = []; } else if (l > 2.2 * dt + a * .9 + 4) { F.soto.push([x, y]); if (F.soto.length > 4) F.soto.shift(); const m = F.soto.reduce((s, q) => [s[0] + q[0] / F.soto.length, s[1] + q[1] / F.soto.length], [0, 0]); if (F.soto.length < 4 || F.soto.some(q => Math.hypot(q[0] - m[0], q[1] - m[1]) > a + 6)) return false; F.x = m[0]; F.y = m[1]; F.soto = []; }
    else { F.soto = []; const g = 1 - (1 - clamp((K.go || K.walkBy !== 'yure' ? .45 : .14) * clamp(9 / a, .35, 1.3), .04, .7)) ** Math.max(.3, dt); F.x += (x - F.x) * g; F.y += (y - F.y) * g; }
    F.t = now; F.a = a; F.rireki.push([now, F.x, F.y]); if (F.rireki.length > 12) F.rireki.shift(); F.la = k[0] + F.y / k[3]; F.lo = k[1] + F.x / k[2]; return true; }
  let wid = null, t0 = 0, sT = 0; const DAME = '位置の使用が許可されていません。端末の設定で、許可にしてください。';
  function onPos(p) { if (!K.on) return; const c = p.coords; if (!K.met && c.accuracy > 150) { if (performance.now() - t0 > 9000) iu(c.accuracy > 900 ? '位置がおおまかです。端末の設定で「正確な位置情報」をオンに。' : '空の見える所で、もう少し。'); return; } if (!narasu(c.latitude, c.longitude, c.accuracy)) return; toXZ(F.la, F.lo); const q = place(); if (!q.ok) { const t = `ここから${K.name}まで、${far(K.dist)}。着いたら、もう一度。`; stop(); iu(t, 9000); return; } move(!K.met); }
  function onErr(e) { if (!K.on) return; if (e?.code === 1) { stop(); iu(DAME, 9000); } else if (!K.met) iu('位置を探しています。空の見える所で、もう少し。'); }
  function mihari() { if (wid != null) navigator.geolocation.clearWatch(wid); wid = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }); }
  /* 画面を消してもどった時：位置の見張りと音をつなぎ直す。動いた分は、次の位置で合わせる */
  const modoru = () => { if (document.hidden) return; F.t = 0; F.rireki.length = 0; ho = []; mihari(); wake(); const a = S.oto?.ac?.(); a?.resume?.(); };
  function start() { if (K.on) return; if (!('geolocation' in navigator) || !isSecureContext) return iu('この画面では、位置を使えません。', 6000); begin(); iu('位置を探しています。位置は送らず、残しません。'); t0 = performance.now(); try { mihari(); } catch (e) { onErr(e); } }
  function stop() { if (wid != null) navigator.geolocation.clearWatch(wid); wid = null; finish(); }
  function begin() { K.on = true; end = owari = 0; F.t = 0; F.k = null; F.rireki.length = 0; ho = []; toi = 1e12; kiita.clear(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }   /* 消音のままでも鳴らせる端末では、鳴らす（自分で押した時だけ） */
    addEventListener('deviceorientationabsolute', onOri); addEventListener('deviceorientation', onOri); addEventListener('devicemotion', onMotion); addEventListener('pointerdown', touch, true); document.addEventListener('visibilitychange', modoru); clearInterval(tick); tick = setInterval(sense, 200); wake(); o.sync(true); }
  function finish() { K.on = K.go = K.met = false; try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { } removeEventListener('deviceorientationabsolute', onOri); removeEventListener('deviceorientation', onOri); removeEventListener('devicemotion', onMotion); removeEventListener('pointerdown', touch, true); document.removeEventListener('visibilitychange', modoru); clearInterval(tick); if (K.near) leave(); lock?.release?.().catch(() => { }); lock = null; k = null; off = offP = 0; o.sync(false); }
  K.start = start; K.stop = () => { stop(); iu(''); o.link(); }; K.f = F; return K;
}
