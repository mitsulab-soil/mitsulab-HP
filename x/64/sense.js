/* sense.js ── Qualia/time「時間感覚」目・耳・皮膚・電気 2026-12-01
   どの感覚も「その感覚が時間をどれだけ細かく見分けるか」の模式。体感の長さ（主観の時間）を測った値ではない。
   出典（査読のある一次の論文）：
   耳・ひと  ＝雑音の途切れに気づく最短の長さ 約 1〜3 ms（広い帯域の雑音・条件で変わる）
               Plomp R (1964) Rate of decay of auditory sensation. J Acoust Soc Am 36: 277–282 ／
               Fitzgibbons PJ, Wightman FL (1982) Gap detection in normal and hearing-impaired listeners. J Acoust Soc Am 72: 761–765
   耳・鳥    ＝周期 1〜2 ms の倍音の波形の違いを聞き分けた（人は周期 3〜4 ms より短いと聞き分けられない）
               Dooling RJ, Leek MR, Gleich O, Dent ML (2002) Auditory temporal resolution in birds: discrimination of harmonic complexes.
               J Acoust Soc Am 112: 748–759
   耳・コウモリ＝反響の遅れの差 約 50〜70 µs（距離の差 約 1〜2 cm）を見分けた（オオクビワコウモリ）
               Simmons JA (1973) The resolution of target range by echolocating bats. J Acoust Soc Am 54: 157–173
   皮膚      ＝ゆっくりした振動（ぱたぱた）は浅い速順応の受容器、速い振動（ぶるぶる）はパチニ小体が受けとる
               Talbot WH, Darian-Smith I, Kornhuber HH, Mountcastle VB (1968) J Neurophysiol 31: 301–334 ／
               振動は 0.4 Hz から 500 Hz を超えるまで感じ、パチニ小体の系は約 250 Hz で最も敏感
               Bolanowski SJ, Gescheider GA, Verrillo RT, Checkosky CM (1988) Four channels mediate the mechanical aspects of touch.
               J Acoust Soc Am 84: 1680–1694
   電気      ＝アイゲンマニアは 400 ns（0.4 µs）ほどの電気の波の時間のずれを見分け、混信を避ける
               Rose G, Heiligenberg W (1985) Temporal hyperacuity in the electric sense of fish. Nature 318: 178–180 */
(function (g) {
  'use strict';
  var d = document, body = d.body, ac = null, ov, ox, mode = 'eye', item = null, cmpOn = false, drawT = 0, wave = null, tAsk = 0, askedS = {};
  var SRC = {
    eye: null,
    ear: { human: 'Plomp 1964・Fitzgibbons & Wightman 1982', bird: 'Dooling ほか 2002', bat: 'Simmons 1973' },
    skin: 'Talbot ほか 1968・Bolanowski ほか 1988',
    elec: 'Rose & Heiligenberg 1985'
  };
  var Q = {
    ear: '目を上げて。いま聞こえる足音や風の音に、途切れはあるだろう。',
    skin: '目を上げて。砂利を踏む足の裏、木の幹に当てた手のひら。ぱたぱたとぶるぶる、どちらが届くだろう。',
    elec: '目を上げて。魚が感じとるのと同じ、向きの変わる電気の波は、電柱の電線にも流れている（東日本は 50 Hz＝1 秒に 100 回向きが変わる）。見えない波は、どこを通っているだろう。'
  };
  /* 時間のものさし（対数）に置く値：秒 */
  var RULER = {
    ear: [['ひとの耳・途切れ', 1e-3, 3e-3], ['鳥・波形の違い（周期）', 1e-3, 2e-3], ['コウモリ・反響の遅れの差', 50e-6, 70e-6]],
    skin: [['ぱたぱた 20 Hz の 1 周期', 50e-3, 50e-3], ['ぶるぶる 250 Hz の 1 周期', 4e-3, 4e-3]],
    elec: [['アイゲンマニア・ずれ', 0.4e-6, 0.4e-6], ['ひとの耳・途切れ', 1e-3, 3e-3]]
  };
  var EYE = ['ひとの目・60 Hz の 1 コマ', 1 / 60, 1 / 60];

  function el(t, a, h) { var e = d.createElement(t); for (var k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e; }
  var css = el('style', {}, [
    '#sn{position:fixed;left:50%;transform:translateX(-50%);top:calc(max(14px,env(safe-area-inset-top)) + 50px);z-index:4;display:flex;gap:2px;text-shadow:var(--sh)}',
    '#sn button{min-height:44px;min-width:52px;padding:0 8px;border:0;border-bottom:1px solid transparent;font:500 15px/1 var(--mincho);letter-spacing:.08em;color:var(--dim)}',
    '#sn button[aria-pressed=true]{color:var(--ink);border-bottom:2px solid #e8fbff;font-weight:700}',
    '#sn button:focus-visible,#ss button:focus-visible{outline:2px solid #e8fbff;outline-offset:2px}',
    '#loc{top:calc(max(14px,env(safe-area-inset-top)) + 104px)!important}',
    '#src{top:calc(max(14px,env(safe-area-inset-top)) + 104px)!important}',
    '@media (max-width:520px){#src{top:calc(max(14px,env(safe-area-inset-top)) + 160px)!important}}',
    '#ov{position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}',
    '#ss{position:fixed;left:0;right:0;bottom:max(10px,env(safe-area-inset-bottom));z-index:3;display:flex;justify-content:center;flex-wrap:wrap;padding:0 4px;text-shadow:var(--sh)}',
    '#ss button{min-height:48px;padding:0 8px;border:0;border-bottom:1px solid transparent;font:500 15px/1 var(--mincho);letter-spacing:.04em;color:var(--dim)}',
    '#ss button[aria-pressed=true]{color:var(--ink);border-bottom:2px solid #e8fbff;font-weight:700}',
    '#ss button.cmpb{color:var(--ink);border-left:1px solid var(--line);margin-left:4px}',
    '#sk{position:fixed;left:0;right:0;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 58px);z-index:3;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;padding:0 8px;text-shadow:var(--sh)}',
    '#sk button{min-height:44px;padding:0 12px;border:1px solid var(--line);font:500 14px/1 var(--goth);letter-spacing:.04em;color:var(--ink);background:none}',
    '#sk button[aria-pressed=true]{border-color:#e8fbff;font-weight:700}',
    'body:not(.s-eye) #sp,body:not(.s-eye) #bar,body:not(.s-eye) #cam,body:not(.s-eye) #loc,body:not(.s-eye) #cl,body:not(.s-eye) #cr{display:none!important}',
    'body.s-eye #ss,body.s-eye #sk,body.s-eye #lead{display:none}',
    'body.asking #ov,body.asking #ss,body.asking #sk,body.asking #lead,body.asking #sn{visibility:hidden}',
    '#lead{left:16px;right:16px;top:calc(max(14px,env(safe-area-inset-top)) + 108px);text-align:center;font:600 17px/1.5 var(--mincho);letter-spacing:.06em}',
    'body:not(.s-eye) #src{top:calc(max(14px,env(safe-area-inset-top)) + 150px)!important}',
    'body:not(.s-eye) #rd{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 112px)}',
    'body:not(.s-eye) #say{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 150px)}',
    '@media (max-width:400px){#sn{top:calc(max(14px,env(safe-area-inset-top)) + 76px)}#loc{top:calc(max(14px,env(safe-area-inset-top)) + 130px)!important}#lead{top:calc(max(14px,env(safe-area-inset-top)) + 130px);font-size:15px}body:not(.s-eye) #src{top:calc(max(14px,env(safe-area-inset-top)) + 168px)!important}}',
    '@media (max-width:400px){#sn button{min-width:46px;padding:0 6px;font-size:14px}#ss button{font-size:14px;padding:0 6px}#sk button{font-size:13px;padding:0 9px}body:not(.s-eye) #say{font-size:14px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 186px)}body:not(.s-eye) #rd{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 116px)}}',
    '@media (min-width:768px){body:not(.s-eye) #src{font-size:13px}#ss{bottom:20px}#sk{bottom:80px}body:not(.s-eye) #rd{bottom:136px}body:not(.s-eye) #say{bottom:176px}}'
  ].join('\n'));
  d.head.appendChild(css);
  var sn = el('nav', { id: 'sn', 'aria-label': '感覚を選ぶ' });
  [['eye', '目'], ['ear', '耳'], ['skin', '皮膚'], ['elec', '電気']].forEach(function (m) {
    var b = el('button', { type: 'button', 'data-m': m[0], 'aria-pressed': m[0] === 'eye' }, m[1]); b.onclick = function () { setMode(m[0]); }; sn.appendChild(b);
  });
  body.appendChild(sn);
  ov = el('canvas', { id: 'ov', 'aria-hidden': 'true' }); body.insertBefore(ov, d.getElementById('cl')); ox = ov.getContext('2d');
  var ss = el('nav', { id: 'ss', 'aria-label': '生き物や振動を選ぶ' }); body.appendChild(ss);
  var sk = el('div', { id: 'sk' }); body.appendChild(sk);
  body.classList.add('s-eye');
  var lead = el('div', { id: 'lead', 'class': 'hud' }); body.appendChild(lead);
  var say = d.getElementById('say'), rd = d.getElementById('rd'), src = d.getElementById('src');

  /* ── 音：押したときだけ作る ── */
  function audio() { if (!ac) { var C = g.AudioContext || g.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === 'suspended') ac.resume(); return ac; }
  function playBuf(data, sr) { var a = audio(); if (!a) { say.textContent = 'この端末では音を鳴らせません。線の形でくらべてください。'; return; } var b = a.createBuffer(1, data.length, sr); b.getChannelData(0).set(data); var s = a.createBufferSource(); s.buffer = b; var gn = a.createGain(); gn.gain.value = .22; s.connect(gn); gn.connect(a.destination); s.start(); }
  function ramp(x, i, n, r) { return Math.min(1, i / r, (n - 1 - i) / r) * x; }
  /* 雑音の途切れ：250 ms の雑音・途切れ・250 ms の雑音（途切れの端は 0.5 ms で丸める） */
  function gapNoise(gapMs) {
    var sr = 48000, a = Math.round(.25 * sr), gp = Math.round(gapMs / 1000 * sr), n = a * 2 + gp, x = new Float32Array(n), r = 24, seed = 7;
    function rn() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; }
    for (var i = 0; i < n; i++) { var v = 0; if (i < a) v = ramp(1, i, a, r); else if (i >= a + gp) v = ramp(1, i - a - gp, a, r); x[i] = v * rn() * .6; }
    return { x: x, sr: sr, gap: gapMs };
  }
  /* シュレーダー位相の倍音（＋と−）：同じ高さ・同じ音色の成分で、時間の中の形だけが逆向き */
  function schroeder(f0, sign) {
    var sr = 48000, dur = .3, n = Math.round(dur * sr), x = new Float32Array(n), N = Math.floor(4000 / f0), i, k;
    for (k = 1; k <= N; k++) { var ph = sign * Math.PI * k * (k + 1) / N, w = 2 * Math.PI * k * f0 / sr; for (i = 0; i < n; i++) x[i] += Math.cos(w * i + ph); }
    var m = 0; for (i = 0; i < n; i++) m = Math.max(m, Math.abs(x[i])); for (i = 0; i < n; i++) x[i] = ramp(x[i] / m * .7, i, n, 480);
    return { x: x, sr: sr, f0: f0 };
  }
  function pairSchroeder(f0) { var p = schroeder(f0, 1), q = schroeder(f0, -1), sr = p.sr, sil = Math.round(.25 * sr), x = new Float32Array(p.x.length * 2 + sil); x.set(p.x, 0); x.set(q.x, p.x.length + sil); return { x: x, sr: sr, a: p.x, b: q.x, f0: f0 }; }
  function clickTrain(hz, dur) { var sr = 48000, n = Math.round(dur * sr), x = new Float32Array(n), per = sr / hz; for (var i = 0; i < n; i++) { var ph = (i % per) / per; x[i] = ramp(Math.sin(2 * Math.PI * ph) * Math.exp(-ph * 6) * .7, i, n, 480); } return x; }
  function tone(hz, dur) { var sr = 48000, n = Math.round(dur * sr), x = new Float32Array(n); for (var i = 0; i < n; i++) x[i] = ramp(Math.sin(2 * Math.PI * hz * i / sr) * .6, i, n, 960); return x; }

  /* ── 項目 ── */
  var ITEMS = {
    ear: [
      { id: 'human', name: 'ひと', keys: [['途切れ 20 ms', 20], ['5 ms', 5], ['2 ms', 2], ['0.5 ms', .5]],
        say: '雑音の中の短い途切れ。人の耳は、およそ 1〜3 ms の途切れまで気づきます。押して聴きくらべてください。',
        rd: '途切れに気づく最短 約 1〜3 ms<i>（広い帯域の雑音・条件で変わる）</i>' },
      { id: 'bird', name: '鳥', keys: [['周期 10 ms の組', 100], ['周期 2 ms の組', 500]],
        say: '同じ成分で、波の向きだけが逆の二つの音。鳥は周期 1〜2 ms でも聞き分けました。人は 3〜4 ms より短いと難しくなります。',
        rd: '鳥：周期 1〜2 ms の波形の違いを聞き分け<i>（Dooling ほか 2002）</i>' },
      { id: 'bat', name: 'コウモリ', keys: [],
        say: 'コウモリは、自分の声の反響が返るまでの時間の差を約 50〜70 µs まで見分けました。距離にして約 1〜2 cm。人の耳では分からない短さなので、線で表します。',
        rd: '反響の遅れの差 約 50〜70 µs<i>（オオクビワコウモリ・線の模式）</i>' }
    ],
    skin: [
      { id: 'flutter', name: 'ぱたぱた', hz: 20, keys: [['ふるわせる', 1]],
        say: 'ゆっくりした振動。皮膚の浅い所の、すぐ慣れる受容器が受けとります。',
        rd: 'ぱたぱた：約 20 Hz で表した模式<i>（浅い速順応の受容器）</i>' },
      { id: 'vib', name: 'ぶるぶる', hz: 250, keys: [['ふるわせる', 1]],
        say: '速い振動。皮膚の深い所のパチニ小体が受けとり、約 250 Hz で最も敏感です。振動は 500 Hz を超えるあたりまで感じます。',
        rd: 'ぶるぶる：約 250 Hz で表した模式<i>（パチニ小体・最も敏感 約 250 Hz）</i>' }
    ],
    elec: [
      { id: 'big', name: '大きいずれ', sh: .08, keys: [], say: '二つの電気の波（自分と、近くのもう 1 匹）。この魚は、波の時間のずれを感じとって、ぶつからないように自分の波の速さをずらします。', rd: '' },
      { id: 'small', name: '小さいずれ', sh: .004, keys: [], say: '人の目ではほとんど重なって見えるずれ。', rd: '' },
      { id: 'fish', name: '0.4 µs', sh: 0, keys: [], say: 'アイゲンマニアは、約 0.4 µs（100 万分の 0.4 秒）の時間のずれまで見分けました。ここでは虫めがねで拡大して見せています。', rd: '' }
    ]
  };
  var LEAD = { ear: '耳が聞き分ける、時間の細かさ', skin: '皮膚が受けとる、ふるえの速さ', elec: '電気の魚が見分ける、時間のずれの細かさ' };
  function rdTail() { return ''; }

  function setMode(m) {
    if (m === mode) return;
    var app = g.QTApp; mode = m; cmpOn = false; wave = null;
    [].forEach.call(sn.children, function (b) { b.setAttribute('aria-pressed', b.dataset.m === m); });
    body.classList.toggle('s-eye', m === 'eye'); body.dataset.sense = m;
    clearTimeout(tAsk);
    if (m === 'eye') { ox.clearRect(0, 0, ov.width, ov.height); if (app) app.eye(); return; }
    if (app) app.leave();
    ss.innerHTML = '';
    ITEMS[m].forEach(function (it) { var b = el('button', { type: 'button', 'data-id': it.id }, it.name); b.onclick = function () { pickItem(it); }; ss.appendChild(b); });
    var cb = el('button', { type: 'button', 'class': 'cmpb', 'aria-pressed': 'false' }, 'くらべる'); cb.onclick = function () { cmpOn = !cmpOn; cb.setAttribute('aria-pressed', cmpOn); cb.textContent = cmpOn ? 'もどる' : 'くらべる'; sk.hidden = cmpOn; if (cmpOn) { say.textContent = '測り方のちがう値を、時間の長さだけで一本のものさしに並べた模式。左ほど細かい。'; rd.innerHTML = '目盛りは 10 倍ごと（1 s から 0.1 µs）'; } else pickItem(item); }; ss.appendChild(cb);
    pickItem(ITEMS[m][0]);
  }
  function pickItem(it) {
    item = it; cmpOn = false; wave = null;
    [].forEach.call(ss.children, function (b) { if (b.classList.contains('cmpb')) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'くらべる'; } else b.setAttribute('aria-pressed', b.dataset.id === it.id); });
    sk.hidden = false; sk.innerHTML = '';
    it.keys.forEach(function (k) { var b = el('button', { type: 'button', 'aria-pressed': 'false' }, k[0]); b.onclick = function () { [].forEach.call(sk.children, function (x) { x.setAttribute('aria-pressed', x === b); }); act(it, k[1]); }; sk.appendChild(b); });
    say.textContent = it.say; lead.textContent = LEAD[mode]; rd.innerHTML = (it.rd || (mode === 'elec' ? '時間のずれの見分け 約 0.4 µs<i>（アイゲンマニア・南米の淡水魚。波の 1 周期を 2.5 ms とした模式）</i>' : '')) + rdTail();
    var s = SRC[mode]; src.innerHTML = '出典 ' + (typeof s === 'string' ? s : s[it.id]) + '<br>見分けられる細かさの模式<br>（体感の長さではない）';
    clearTimeout(tAsk); if (!askedS[mode]) tAsk = setTimeout(function () { askS(); }, 14000);
  }
  function act(it, v) {
    if (mode === 'ear' && it.id === 'human') { var gn = gapNoise(v); playBuf(gn.x, gn.sr); wave = { kind: 'gap', gap: v, t: performance.now() }; }
    else if (mode === 'ear' && it.id === 'bird') { var p = pairSchroeder(v); playBuf(p.x, p.sr); wave = { kind: 'sch', a: p.a, b: p.b, f0: v, t: performance.now() }; }
    else if (mode === 'ear' && it.id === 'bat') { wave = { kind: 'bat', t: performance.now() }; }
    else if (mode === 'skin') {
      var hz = it.hz, vib = g.navigator.vibrate ? true : false, ok = false;
      if (vib) { try { ok = hz < 100 ? navigator.vibrate(Array.apply(null, Array(24)).map(function () { return 25; })) : navigator.vibrate(1200); } catch (e) { ok = false; } }
      if (!ok) { playBuf(hz < 100 ? clickTrain(hz, 1.2) : tone(hz, 1.2), 48000); rd.innerHTML = it.rd + '<br>この端末は振動を使えないので、音と線で代えています'; }
      else rd.innerHTML = it.rd + '<br>スマホの振動は模式（機種で振動の速さは変わります）';
      wave = { kind: 'skin', hz: hz, t: performance.now() };
    }
  }
  function askS() {
    if (mode === 'eye' || askedS[mode]) return; askedS[mode] = 1;
    d.getElementById('qt').textContent = Q[mode]; d.getElementById('q').hidden = false; body.classList.add('asking');
  }

  /* ── 線を描く：暗い太線の上に明るい細線（板は使わない） ── */
  function line(pts, w) { ox.lineJoin = 'round'; ox.beginPath(); pts.forEach(function (p, i) { i ? ox.lineTo(p[0], p[1]) : ox.moveTo(p[0], p[1]); }); ox.strokeStyle = 'rgba(8,12,10,.55)'; ox.lineWidth = (w || 1.6) + 3; ox.stroke(); ox.strokeStyle = '#eef8f6'; ox.lineWidth = w || 1.6; ox.stroke(); }
  function txt(s, x, y, al, sz) { ox.font = (sz || 12) * DPR + 'px ui-monospace,Menlo,monospace'; ox.textAlign = al || 'center'; ox.lineWidth = 4.5 * DPR; ox.strokeStyle = 'rgba(0,0,0,.85)'; ox.strokeText(s, x, y); ox.fillStyle = '#e6f4f2'; ox.fillText(s, x, y); }
  var DPR = 1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (mode === 'eye') return;
    DPR = Math.min(g.devicePixelRatio || 1, 2); var W = Math.round(ov.clientWidth * DPR), H = Math.round(ov.clientHeight * DPR); if (ov.width !== W || ov.height !== H) { ov.width = W; ov.height = H; }
    ox.clearRect(0, 0, W, H);
    var L = W * .5 - Math.min(W * .42, 330 * DPR), R = W - L, cy = H * (W < H ? .47 : .45), A = Math.min(H * .1, 60 * DPR), t = now / 1000;
    if (cmpOn) return ruler(L, R, cy, now);
    if (mode === 'ear') {
      if (!wave || item.id === 'bat') { if (item.id === 'bat') return bat(L, R, cy, A, t); txt('押すと、音が鳴ります（人の耳に聴こえる音）', W / 2, cy, 'center', 13); return; }
      if (wave.kind === 'gap') {   // 雑音のまん中を 40 ms 切り出して描く
        var span = 40, pts = [], n = 400, seed = 3; for (var i = 0; i <= n; i++) { var ms = -span / 2 + span * i / n, inG = ms > -wave.gap / 2 && ms < wave.gap / 2; seed = (seed * 16807) % 2147483647; pts.push([L + (R - L) * i / n, cy + (inG ? 0 : (seed / 2147483647 * 2 - 1) * A)]); }
        line(pts, 1.2); txt('途切れ ' + wave.gap + ' ms', W / 2, cy - A - 14 * DPR); scale(L, R, cy + A + 18 * DPR, span, 'ms');
      } else if (wave.kind === 'sch') {
        var per = 1000 / wave.f0, spanS = per * 3, sr = 48000; [wave.a, wave.b].forEach(function (arr, j) { var y0 = cy + (j ? 1 : -1) * A * .75, pts2 = [], off = Math.round(.1 * sr), m = Math.round(spanS / 1000 * sr); for (var k = 0; k <= 300; k++) pts2.push([L + (R - L) * k / 300, y0 - arr[off + Math.round(m * k / 300)] * A * .6]); line(pts2, 1.2); txt(j ? '−' : '＋', L - 10 * DPR, y0 + 4 * DPR, 'right', 14); });
        txt('1 周期 ' + per + ' ms（' + (per < 3 ? '鳥は聞き分け、人には難しい' : '人も聞き分けやすい') + '）', W / 2, cy - A * 1.6); scale(L, R, cy + A * 1.5, spanS, 'ms');
      }
      return;
    }
    if (mode === 'skin') {
      var hz = item.hz, live = wave && now - wave.t < 1200, amp = live ? A * .8 : A * .25, pts3 = [], k3, sp = 100;    // 100 ms ぶんの振動
      for (k3 = 0; k3 <= 600; k3++) { var tm = sp * k3 / 600 / 1000; pts3.push([L + (R - L) * k3 / 600, cy - Math.sin(2 * Math.PI * hz * (tm + (live ? t : 0))) * amp]); }
      line(pts3, 1.1); scale(L, R, cy + A + 18 * DPR, sp, 'ms'); txt('約 ' + hz + ' Hz・1 周期 ' + (1000 / hz) + ' ms', W / 2, cy - A - 14 * DPR);
      if (!wave) txt('押すと、ふるえます', W / 2, cy + A + 46 * DPR, 'center', 13);
      return;
    }
    if (mode === 'elec') {
      var per2 = 2.5e-3, shift = item.sh * per2, mag = item.id === 'fish' ? 1 : 0, rate = .35, y1 = cy - A * .2;   // 1 周期を 2.5 ms とした模式
      for (var j2 = 0; j2 < 2; j2++) { var pts4 = []; for (var k4 = 0; k4 <= 400; k4++) { var tt = 3 * per2 * k4 / 400 + t * rate * per2; pts4.push([L + (R - L) * k4 / 400, y1 - Math.sin(2 * Math.PI * (tt - j2 * shift) / per2) * A * .7]); } line(pts4, j2 ? 1 : 1.8); }
      txt('自分の波（太）と、近くの 1 匹の波（細）', W / 2, y1 - A * 1.05);
      if (mag) {   // 虫めがね：0 を横切る所を 1 万倍ずつ二度拡大した模式
        var por = W < H, zx = W / 2, zy = y1 + A * (por ? 1.4 : 1.9), zr = A * (por ? .6 : .9);
        ox.beginPath(); ox.arc(zx, zy, zr, 0, 7); ox.strokeStyle = 'rgba(8,12,10,.55)'; ox.lineWidth = 4; ox.stroke(); ox.strokeStyle = '#eef8f6'; ox.lineWidth = 1.2; ox.stroke();
        ox.save(); ox.beginPath(); ox.arc(zx, zy, zr - 2, 0, 7); ox.clip(); line([[zx - zr, zy + zr * .5], [zx + zr, zy - zr * .5]], 1.8); line([[zx - zr + zr * .5, zy + zr * .5], [zx + zr + zr * .5, zy - zr * .5]], 1); ox.restore();
        txt('ずれ 0.4 µs ＝ 1 周期の約 6,000 分の 1', W / 2, zy + zr + 18 * DPR, 'center', 11.5);
      } else txt('ずれ ' + (shift * 1000).toFixed(item.sh < .01 ? 2 : 1) + ' ms', W / 2, y1 + A * 1.25);
      scale(L, R, y1 + A * (mag ? .85 : 1.8), 7.5, 'ms');
    }
  }
  function scale(L, R, y, span, u) { line([[L, y], [R, y]], 1); for (var i = 0; i <= 4; i++) { var x = L + (R - L) * i / 4; line([[x, y - 4 * DPR], [x, y + 4 * DPR]], 1); txt((span * i / 4).toFixed(span < 10 ? 1 : 0) + (i === 4 ? ' ' + u : ''), x, y + 17 * DPR, 'center', ov.width > 900 * DPR ? 13 : 11); } }
  function bat(L, R, cy, A, t) {   // 1 ms の窓に、送った声・反響 2 つ（60 µs ずらし）。一番下は 60 µs を 1 ms 幅に拡大
    var spanUs = 1000, ph = (t % 2.4) / 2.4;
    function pulse(x0, y, a, s) { var pts = []; for (var i = 0; i <= 160; i++) { var u = i / 160 - .5; pts.push([x0 + u * s, y - Math.sin(u * 40) * Math.exp(-u * u * 40) * a]); } line(pts, 1.1); }
    var y1 = cy - A, y2 = cy + A * .2, x = function (us) { return L + (R - L) * us / spanUs; };
    pulse(x(150), y1, A * .5, (R - L) * .12); txt('声', x(150), y1 - A * .7);
    var e = 300 + ph * 400; pulse(x(e), y2, A * .4, (R - L) * .12); pulse(x(e + 60), y2, A * .4, (R - L) * .12); txt('反響 2 つ（60 µs ちがい）', x(e + 30), y2 - A * .7);
    scale(L, R, y2 + A * .9, 1, 'ms');
  }
  function ruler(L, R, cy, now) {
    var lo = Math.log10(1e-7), hi = Math.log10(1), X = function (s) { return L + (R - L) * (Math.log10(s) - lo) / (hi - lo); }, y = ov.height * (ov.width < ov.height ? .6 : .66);
    line([[L, y], [R, y]], 1);
    for (var p = -7; p <= 0; p++) { line([[X(Math.pow(10, p)), y - 4 * DPR], [X(Math.pow(10, p)), y + 4 * DPR]], 1); var lab = ['0.1 µs', '1 µs', '10 µs', '0.1 ms', '1 ms', '10 ms', '0.1 s', '1 s'][p + 7]; if ((p + 7) % 2 === 1 || R - L > 420 * DPR) txt(lab, X(Math.pow(10, p)), y + 19 * DPR, 'center', ov.width > 900 * DPR ? 13 : 10.5); }
    var rows = [EYE].concat(RULER[mode]);
    rows.forEach(function (r, i) { var yy = y - (26 + i * 34) * DPR, a = X(r[1]), b = X(r[2]); line([[a - 3 * DPR, yy], [Math.max(b, a + 8 * DPR), yy]], 4); line([[a, yy + 3 * DPR], [a, y]], .6); txt(r[0], a, yy - 8 * DPR, a > (L + R) / 2 ? 'right' : 'left', ov.width > 900 * DPR ? 14 : 12.5); });
  }
  requestAnimationFrame(frame);
  d.getElementById('qb').addEventListener('click', function () { if (mode !== 'eye') { d.getElementById('q').hidden = true; body.classList.remove('asking'); } });
  g.QSense = { setMode: setMode };
})(window);
