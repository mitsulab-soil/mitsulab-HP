/* © mitsulab. HP「02 開発 ① 道具」：森の空き地で、碧の周りに浮かぶ道具に触れると、碧がそれを手に持って試す 3D の場面（2026-12-08 本人）。
   道具は 6 つ（似たものを一つにまとめ、中で切りかえる）。画面の文字と印は細い線の HUD（淡い青緑）。見え方の変化は確かめた事実にもとづく模式（誇張しない）。
   画面に入る手前で読みはじめ、画面の外では描かない。背景は透過（氷川の 3D の上）。 */
import * as THREE from 'three';
import { makeTool, toolEnv, breathe } from './tool-shapes.js?v=1210b';
const box = document.getElementById('s8Stage');
if (box) {
  const EN = () => document.documentElement.getAttribute('data-lang') === 'en';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = p => new URL(p, import.meta.url).href;
  /* 二十四節気（太陽の黄経から。春分＝0） */
  const SEK = ['春分', '清明', '穀雨', '立夏', '小満', '芒種', '夏至', '小暑', '大暑', '立秋', '処暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '啓蟄'];
  const SEKE = ['Spring equinox', 'Clear and bright', 'Grain rain', 'Start of summer', 'Grain buds', 'Grain in ear', 'Summer solstice', 'Minor heat', 'Major heat', 'Start of autumn', 'End of heat', 'White dew', 'Autumn equinox', 'Cold dew', 'Frost descent', 'Start of winter', 'Minor snow', 'Major snow', 'Winter solstice', 'Minor cold', 'Major cold', 'Start of spring', 'Rain water', 'Insects awaken'];
  const d0 = new Date(), doy = (d0 - new Date(d0.getFullYear(), 0, 0)) / 864e5, SK = Math.floor(((doy - 79.5 + 365.2422) % 365.2422) / 365.2422 * 24) % 24;
  /* 道具（公開中の x/02 の道具を、似たものごとに 6 つにまとめた。中の切りかえ＝m） */
  const T = [
    { id: 'see', shape: 'glasses', ja: 'いきものメガネ', en: 'Creature Glasses', m: [
      { id: 'sight', ja: '生き物の目', en: 'Creature’s eye', s: 'ミツバチの目（紫外・青・緑）の模式。花の中心が紫外を吸い、蜜のありかの印として浮かぶ。', se: 'A model of a honeybee’s eye (UV, blue, green): flower centres absorb UV and stand out as nectar guides.' }] },
    { id: 'listen', shape: 'phones', ja: 'ききみみヘッドホン', en: 'Keen-Ear Headphones', m: [
      { id: 'hear', ja: '聴こえない音', en: 'Unheard sound', s: 'コウモリの声（約 80→45 kHz）を、時間 10 倍・高さ 1/10 にして鳴らす模式。声の広がりが輪になって見える。', se: 'A bat’s call (about 80→45 kHz), played 10× slower and 1/10 the pitch; its spread shows as rings.' }] },
    { id: 'clock', shape: 'dial', ja: 'ときのダイヤル', en: 'Time Dial', m: [
      { id: 'time', ja: '時間感覚', en: 'Time sense', s: 'ハエの目の 1 秒の刻み（人の約 4 倍）で見ると、落ち葉がゆっくりになる。', se: 'Through a fly’s slicing of a second (about 4× ours), falling leaves slow down.' },
      { id: 'koyomi', ja: '暦', en: 'Calendar', s: '太陽の通り道から、今日を二十四節気の一日として見る。空に今日の太陽の道が浮かぶ。', se: 'From the sun’s path, today becomes a day of the 24 solar terms; its arc appears in the sky.' }] },
    { id: 'record', shape: 'scoop', ja: 'じかんスコップ', en: 'Time Scoop', m: [
      { id: 'oldmap', ja: '昔の地図', en: 'Old maps', s: '足もとに、昔の地図の道を重ねる（模式）。今の歩く向きと、昔の道がずれて見える。', se: 'An old-map road laid at your feet (a model): today’s way and the old one part ways.' },
      { id: 'strata', ja: '地層', en: 'Strata', s: '足もとの下の断面を、取り出して見る（模式）。表土・下層土・礫の層が重なっている。', se: 'The ground below as a cross-section (a model): topsoil, subsoil and gravel.' },
      { id: 'civil', ja: '工学の目', en: 'Builder’s eye', s: '道や庭をつくる人の目で、10 cm ごとの等高線と、水の流れる向きを浮かびあがらせる。', se: 'With a builder’s eye: 10 cm contour lines and the way water runs.' }] },
    { id: 'words', shape: 'hat', ja: 'なりきりぼうし', en: 'Be-Someone Hat', m: [
      { id: 'language', ja: 'ことば', en: 'Words', s: 'ぼうしをかぶると、ことばを話す人になりきる。同じ名前で呼ぶもの（「花」「石」「草」）が、同じ輪郭でまとまって見える。', se: 'Things with the same name share one outline: “flower”, “stone”, “grass” divide the clearing.' },
      { id: 'role', ja: '立場の目', en: 'Points of view', s: 'ぼうしをかぶると、その人になりきって景色が語られる。庭師は草の伸びを、虫の研究者は花の中心を、子どもは落ち葉を見る。', se: 'Switch who is looking: a gardener sees the grass, an insect researcher the flower centres, a child the falling leaves.' }] },
    { id: 'feel', shape: 'glove', ja: 'さわれるグローブ', en: 'Touch Glove', m: [
      { id: 'touch', ja: '手ざわり', en: 'Touch', s: '指で受けとる凹凸を、目に見える起伏として示す（模式）。石はざらつき、葉はなめらか。スマホでは小さく震える。', se: 'Bumps a fingertip feels, shown as relief (a model): rough stone, smooth leaf. Phones give a small buzz.' },
      { id: 'magnet', ja: '磁力覚', en: 'Magnetoreception', s: '感じない地磁気を線で重ねる。磁北は真北から西へ約 7.5°、線は地面へ約 49° で沈む。', se: 'The unfelt geomagnetic field as lines: about 7.5° west of true north, dipping about 49°.' }] }
  ];
  const css = document.createElement('style');
  css.textContent = `#s8Stage{position:relative;margin:1.2em auto 2.4em;max-width:980px}
#s8Stage .ts-wrap{position:relative}
#s8Stage .ts-cv{transition:filter 1.2s ease;display:block;width:100%;aspect-ratio:16/9;touch-action:pan-y;cursor:default;outline:none}
#s8Stage .ts-hud{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#s8Stage .ts-tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .5s;white-space:nowrap;font:500 11px/1.35 "Shippori Mincho",serif;letter-spacing:.06em;color:#c9f4ee;text-shadow:0 0 6px rgba(0,0,0,.9)}
#s8Stage .ts-tag.on{opacity:1}
#s8Stage .ts-tag i{position:absolute;left:-3px;top:-3px;width:5px;height:5px;border:1px solid #9fe6dc;border-radius:50%}
#s8Stage .ts-tag b{position:absolute;left:2px;top:2px;width:18px;height:1px;background:rgba(159,230,220,.7);transform-origin:0 0;transform:rotate(-35deg)}
#s8Stage .ts-tag span{position:absolute;left:16px;top:-26px;padding:3px 7px;font-weight:500}
#s8Stage .ts-tag span::before,#s8Stage .ts-tag span::after{content:"";position:absolute;width:6px;height:6px;border:1px solid rgba(159,230,220,.85)}
#s8Stage .ts-tag span::before{left:0;top:0;border-right:0;border-bottom:0}
#s8Stage .ts-tag span::after{right:0;bottom:0;border-left:0;border-top:0}
#s8Stage .ts-tag small{display:block;font:9px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.12em;color:rgba(159,230,220,.85)}
#s8Stage .ts-row{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin:.4em auto 0;padding:0;max-width:40em}
#s8Stage .ts-row button{min-height:44px;min-width:44px;padding:0 .9em;background:none;border:0;border-bottom:1px solid transparent;color:rgba(232,244,250,.85);font:inherit;font-family:"Shippori Mincho",serif;font-size:15px;letter-spacing:.08em;cursor:pointer;text-shadow:0 1px 6px rgba(0,0,0,.7)}
#s8Stage .ts-row button[aria-pressed=true]{color:#fff;border-bottom-color:rgba(196,226,242,.85)}
#s8Stage .ts-sub{min-height:44px;margin-top:2px}
#s8Stage .ts-sub button{position:relative;font-size:13px;color:#c9f4ee;padding:0 1em}
#s8Stage .ts-sub button::before,#s8Stage .ts-sub button::after{content:"";position:absolute;width:6px;height:6px;border:1px solid rgba(159,230,220,.6);opacity:0}
#s8Stage .ts-sub button::before{left:2px;top:10px;border-right:0;border-bottom:0}
#s8Stage .ts-sub button::after{right:2px;bottom:10px;border-left:0;border-top:0}
#s8Stage .ts-sub button[aria-pressed=true]{border-bottom-color:transparent;color:#eafffb}
#s8Stage .ts-sub button[aria-pressed=true]::before,#s8Stage .ts-sub button[aria-pressed=true]::after{opacity:1}
#s8Stage .ts-row button:focus-visible{outline:1px solid rgba(196,226,242,.8)}
#top #s8Stage .ts-say{text-align:center!important;min-height:4.2em;margin:.6em auto 0;max-width:34em;font-size:15px;line-height:1.9;color:#f2f8fb;text-shadow:0 1px 8px rgba(0,0,0,.8);opacity:0;transition:opacity .5s}
#top #s8Stage .ts-say.on{opacity:1}
#s8Stage .ts-say a{display:inline-block;min-height:44px;line-height:44px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(196,226,242,.7);font-family:"Shippori Mincho",serif;letter-spacing:.06em}
@media(max-width:759px){#s8Stage .ts-cv{aspect-ratio:4/5}#s8Stage .ts-row button{font-size:14px;padding:0 .6em}#top #s8Stage .ts-say{font-size:14px}#s8Stage .ts-tag{font-size:10px}}`;
  document.head.appendChild(css);
  const wrap = document.createElement('div'); wrap.className = 'ts-wrap';
  const cv = document.createElement('canvas'); cv.className = 'ts-cv'; cv.setAttribute('role', 'img');
  const hud = document.createElement('div'); hud.className = 'ts-hud'; hud.setAttribute('aria-hidden', 'true');
  wrap.append(cv, hud);
  const row = document.createElement('div'); row.className = 'ts-row'; row.setAttribute('role', 'group');
  const sub = document.createElement('div'); sub.className = 'ts-row ts-sub'; sub.setAttribute('role', 'group');
  const say = document.createElement('p'); say.className = 'ts-say'; say.setAttribute('aria-live', 'polite');
  box.append(wrap, row, sub, say);
  const btns = T.map(t => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(t.id); row.appendChild(b); return b; });
  let cur = null, mode = null, started = false, ready = false, vis = false;
  /* 現れ方：何もない所から舞台が広がり、碧、道具の順に空気に包まれて現れる（2026-12-09 本人） */
  let app0 = -1, avDone = false, puffs = null, puffTex = null;
  function caption() { const en = EN(), m = mode; say.innerHTML = ''; say.append(document.createTextNode((en ? m.se : m.s) + ' ')); const a = document.createElement('a'); a.href = 'x/02/?lens=' + m.id; a.target = '_blank'; a.rel = 'noopener'; a.textContent = en ? 'Open ' + m.en + ' →' : m.ja + 'の道具をひらく →'; say.append(a); const Q = { sight: ['外に出たら、花の真ん中をのぞいてみて。蜂にはそこが印に見えている。', 'Outside, look into the centre of a flower: to a bee it is a sign.'],
      hear: ['夕方の空を見上げて。音のない所で、コウモリが鳴いているかもしれない。', 'Look up at the dusk sky: a bat may be calling where you hear nothing.'],
      time: ['落ちる葉を一枚、目で追ってみて。ハエにはどれだけゆっくりだろう。', 'Follow one falling leaf with your eyes: how slow is it for a fly?'],
      koyomi: ['今日、太陽はどこから昇った？ 明日の朝、確かめてみて。', 'Where did the sun rise today? Check tomorrow morning.'],
      oldmap: ['いつもの道は、昔から道だった？ 足もとの形に手がかりがある。', 'Was your usual street always a street? The ground holds clues.'],
      strata: ['崖や工事の穴を見かけたら、土の色の重なりを数えてみて。', 'At a cutting or a dig, count the bands of soil colour.'],
      civil: ['雨の日、水がどこへ流れていくかを見てみて。', 'On a rainy day, watch where the water goes.'],
      language: ['いつもの景色を、知らない言葉で呼んでみたら？', 'What if you called your usual view by a word from another language?'],
      role: ['同じ道を、子どもの目の高さで見てみて。', 'Look at the same street from a child’s eye height.'],
      touch: ['帰り道、木の幹に手のひらを当ててみて。', 'On your way home, lay your palm on a tree trunk.'],
      magnet: ['北はどっち？ 地図を見ずに当ててから、確かめてみて。', 'Which way is north? Guess before you check.'] }[m.id];
    /* 12-09：道具の組み合わせを一つ見せる（めがねとダイヤルを重ねると、蜂の速さで花をめぐる時間が見える） */
    /* 組み合わせの一行は事実の確認待ちで外した（2026-12-09） */
    if (Q) { const q = document.createElement('span'); q.className = 'q'; q.style.cssText = 'display:block;margin-top:.5em;opacity:.85'; q.textContent = en ? Q[1] : Q[0]; say.append(q); } say.classList.add('on'); }
  function hint() { if (cur) return; say.textContent = EN() ? 'Touch a tool floating around Aoi. She puts it on, and the world looks different.' : '碧の周りに浮かぶ道具に触れると、碧が身につけて、世界の見え方が変わります。'; say.classList.add('on'); }
  function subRow() { sub.innerHTML = ''; if (!cur || cur.m.length < 2) return; const en = EN(); cur.m.forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.textContent = en ? m.en : m.ja; b.setAttribute('aria-pressed', m === mode ? 'true' : 'false'); b.onclick = () => setMode(m); sub.appendChild(b); }); }
  const lang = () => { const en = EN(); btns.forEach((b, i) => b.textContent = en ? T[i].en : T[i].ja); cv.setAttribute('aria-label', en ? 'Aoi in a forest clearing with tools floating around her. Touch one and she tries it.' : '森の空き地で、碧の周りに道具が浮かぶ 3D。触れると碧が手に持って試す。'); row.setAttribute('aria-label', en ? 'Choose a tool' : '道具を選ぶ'); sub.setAttribute('aria-label', en ? 'Switch inside the tool' : '道具の中で切りかえる'); subRow(); if (cur) { if (say.classList.contains('on')) caption(); } else hint(); };
  new MutationObserver(lang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); lang();

  /* ---- HUD の札（3D の点に結びつけて、画面に細い線で出す） ---- */
  const TAGS = [];
  function tag(modeId, pos, ja, en, code) { const d = document.createElement('div'); d.className = 'ts-tag'; d.innerHTML = '<i></i><b></b><span></span>'; hud.appendChild(d); TAGS.push({ modeId, pos, ja, en, code, d, sp: d.querySelector('span') }); }

  /* ---- 3D ---- */
  const SP = () => cv.clientWidth / Math.max(1, cv.clientHeight) < 1;
  let R, S, cam, clock, AV, AVroot, vrm, tools = {}, fx = {}, env = [], leaves, grass, bat, rings = [], mag, civ, flowerCs = [], koy, road, strata, stones = [], leafM, flowerGs = [];
  let tw = 1, actx = null, pickT = -1, holdW = 0, raf = 0, wt = 0, last = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function mat(c, uv, o = {}) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o }); m.userData.c = m.color.clone(); m.userData.uv = uv; env.push(m); return m; }
  const wob = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const gy = (x, z) => -.05 * x + .015 * Math.sin(x * 2.1 + z * 1.7);
  function lineMat(c) { return new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0 }); }
  function build() {
    R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.setClearColor(0, 0); R.outputColorSpace = THREE.SRGBColorSpace;
    S = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 60); clock = new THREE.Clock();
    S.add(new THREE.HemisphereLight(0xdcefff, 0x3a3020, 1.35)); const sun = new THREE.DirectionalLight(0xfff1dc, 1.9); sun.position.set(2.5, 4, 3); S.add(sun);
    const rim = new THREE.DirectionalLight(0x9fd8ee, .7); rim.position.set(-3, 2.5, -2.5); S.add(rim);
    /* 地面：ゆるい斜面（右へ下る 5%）。縁は透けて氷川の景色に溶ける */
    const gg = new THREE.CircleGeometry(4.2, 72, 0, Math.PI * 2); gg.rotateX(-Math.PI / 2);
    const gp = gg.attributes.position, ga = new Float32Array(gp.count);
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z); gp.setY(i, gy(x, z)); ga[i] = 1 - THREE.MathUtils.smoothstep(r, 2.4, 4.2); }
    gg.setAttribute('aA', new THREE.BufferAttribute(ga, 1)); gg.computeVertexNormals();
    const gm = mat(0x3d4a2a, .03, { transparent: true, depthWrite: false });
    gm.onBeforeCompile = s => { s.vertexShader = 'attribute float aA; varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA;'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= vA;'); };
    const ground = new THREE.Mesh(gg, gm); ground.renderOrder = -1; ground.visible = false; S.add(ground); /* 舞台の地面は出さない（碧と道具は背景の氷川参道に直接重なる。2026-12-09 本人） */
    /* 草 */
    const N = SP() ? 160 : 300, bl = new THREE.ConeGeometry(.012, .2, 3); bl.translate(0, .1, 0);
    grass = new THREE.InstancedMesh(bl, mat(0x4f6b2c, .05), N); grass.userData.p = [];
    for (let i = 0; i < N; i++) { const a = wob() * 6.283, r = .5 + Math.sqrt(wob()) * 3; const x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - .2; grass.userData.p.push([x, gy(x, z), z, .6 + wob() * .9, wob() * 6]); }
    grass.visible = false; S.add(grass);
    /* 花：黄の花びらは紫外を返し、中心は紫外を吸う（蜂の目の「蜜標」。キンポウゲやヒマワリなどで知られる） */
    const petG = new THREE.SphereGeometry(.035, 8, 6); petG.scale(1, .25, .55); petG.translate(0, 0, .04);
    const pet = mat(0xf0cf2a, .7, { roughness: .6 }), cen = mat(0xe3b51c, 0, { roughness: .7 }), stem = mat(0x4d6a2a, .05);
    [[-.9, .9], [-.5, 1.5], [.4, 1.25], [1.0, .75], [1.55, 1.6], [-1.5, 1.2], [.05, 1.95], [-1.1, 2.1], [2.0, .5]].forEach(([x, z], k) => {
      const f = new THREE.Group(), h = .16 + (k % 3) * .04; f.position.set(x, gy(x, z), z);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(.005, .007, h, 4), stem); st.position.y = h / 2; f.add(st);
      const hd = new THREE.Group(); hd.position.y = h; hd.rotation.x = -.5; f.add(hd);
      for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(petG, pet); p.rotation.y = i * Math.PI / 4 + (wob() - .5) * .2; hd.add(p); }
      const c = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 6), cen); c.scale.y = .5; hd.add(c); flowerCs.push(c); S.add(f); flowerGs.push(f); });
    /* 小石 */
    const stoneM = mat(0x6d685c, .08, { roughness: .95 });
    [[1.3, 1.9, .09], [-1.9, .6, .12], [2.4, -.3, .07], [-.3, 2.5, .06]].forEach(([x, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (wob() - .5) * .3), p.getY(i) * .55, p.getZ(i) * (1 + (wob() - .5) * .3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, stoneM); m.position.set(x, gy(x, z) + r * .2, z); S.add(m); stones.push(m); });
    /* 落ち葉 */
    const LN = SP() ? 26 : 44, lg = new THREE.PlaneGeometry(.05, .035); leafM = mat(0xb07a2a, .05, { side: THREE.DoubleSide }); leaves = new THREE.InstancedMesh(lg, leafM, LN); leaves.userData.p = [];
    for (let i = 0; i < LN; i++) leaves.userData.p.push({ x: (wob() - .5) * 6, z: -2.6 + wob() * 4, y: wob() * 4, v: .18 + wob() * .14, w: wob() * 6, s: .7 + wob() * .6 });
    leaves.visible = false; S.add(leaves);
    /* コウモリと声の輪 */
    bat = new THREE.Group(); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .14, .01, -.03, .05, 0, .06], 3)); wg.computeVertexNormals();
    const bm = new THREE.MeshBasicMaterial({ color: 0x15110e, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const wl = new THREE.Mesh(wg, bm), wr = new THREE.Mesh(wg, bm); wr.scale.x = -1; const bd = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 5), bm); bd.scale.z = 1.6; bat.add(wl, wr, bd); bat.userData = { wl, wr, bm }; S.add(bat);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.985, 1, 64), new THREE.MeshBasicMaterial({ color: 0xbfe6f5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.userData.t = -1; S.add(r); rings.push(r); }
    /* 磁力覚 */
    mag = new THREE.Group(); const lm = lineMat(0xa9e3f5);
    for (let i = -3; i <= 3; i++) for (const z0 of [-1.6, .4]) { const ze = z0 + (i % 2) * .35, pts = []; for (let k = 0; k <= 10; k++) { const d = k * .08; pts.push(new THREE.Vector3(i * .42, d * Math.tan(49 * Math.PI / 180) + .01, ze + d)); } mag.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
    const ar = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 4), new THREE.MeshBasicMaterial({ color: 0xd8f2fb, transparent: true, opacity: 0 })); ar.rotation.x = -Math.PI / 2; ar.position.set(0, .05, -1.3); mag.add(ar);
    mag.rotation.y = 7.5 * Math.PI / 180; mag.userData = { lm, am: ar.material }; S.add(mag);
    /* 工学の目：等高線（5 cm ごとの高さを 10 cm の間で）と水の向き */
    civ = new THREE.Group(); const cm = lineMat(0xe9d9a8);
    for (let h = -.15; h <= .151; h += .05) { const pts = []; for (let z = -2.4; z <= 2.4; z += .1) { let x = -h / .05; for (let j = 0; j < 3; j++) x = -(h - .015 * Math.sin(x * 2.1 + z * 1.7)) / .05; if (Math.hypot(x, z) < 3.2) pts.push(new THREE.Vector3(x, gy(x, z) + .012, z)); } if (pts.length > 2) civ.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cm)); }
    const am = new THREE.MeshBasicMaterial({ color: 0x9fd6ef, transparent: true, opacity: 0 }); civ.userData = { cm, am, ar: [] };
    for (const [x, z] of [[-1.6, .9], [-.6, 1.7], [.7, 1.5], [1.5, .3], [-1.2, -.6], [.9, -.9]]) { const a = new THREE.Mesh(new THREE.ConeGeometry(.03, .12, 3), am); a.rotation.z = -Math.PI / 2; a.position.set(x, gy(x, z) + .03, z); a.userData.x0 = x; civ.add(a); civ.userData.ar.push(a); }
    S.add(civ);
    /* 暦：今日の太陽の道（南の空の弧。高さは節気で変わる模式） */
    { const alt = 1 - Math.abs(((SK + 6) % 24) - 12) / 12, pts = []; for (let k = 0; k <= 40; k++) { const a = Math.PI * k / 40; pts.push(new THREE.Vector3(-Math.cos(a) * 2.6, .9 + Math.sin(a) * (.7 + 1.0 * alt), -2.2)); }
      koy = new THREE.Group(); const km = lineMat(0xfff0c8); koy.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), km)); const sm = new THREE.MeshBasicMaterial({ color: 0xfff3c8, transparent: true, opacity: 0 }); const sn = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), sm); sn.position.copy(pts[20]); koy.add(sn); koy.userData = { km, sm, top: pts[20] }; S.add(koy); }
    /* 昔の地図：足もとに昔の道（破線の模式） */
    { const pts = []; for (let k = 0; k <= 30; k++) { const z = -2.4 + k * .16, x = -1.8 + k * .1 + Math.sin(k * .3) * .25; pts.push(new THREE.Vector3(x, gy(x, z) + .015, z)); } const g = new THREE.BufferGeometry().setFromPoints(pts); road = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xf2d9a8, dashSize: .12, gapSize: .08, transparent: true, opacity: 0 })); road.computeLineDistances(); S.add(road); }
    /* 地層：空き地の手前の断面（表土・下層土・礫） */
    { strata = new THREE.Group(); let y = .62; [[.12, 0x4a3424], [.18, 0x7a5a34], [.22, 0x8f8a80]].forEach(([h, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.6, h, .04), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthTest: false })); m.renderOrder = 5; m.position.set(.75, y - h / 2, .25); y -= h; strata.add(m); }); S.add(strata); }
    /* HUD の札 */
    const F = flowerCs, top = koy.userData.top;
    tag('sight', F[2], '蜜のありか', 'Nectar guide', 'UV · 300–400nm'); tag('sight', F[3], '紫外を吸う中心', 'UV-dark centre', 'BEE · UV/B/G');
    tag('hear', bat, 'コウモリの声', 'Bat call', '8→4.5kHz · ×1/10');
    tag('time', new THREE.Vector3(.9, 1.6, .2), '1 秒 ≒ 人の 4 倍の刻み', '1 s ≈ 4× our slices', 'CFF · ×0.25');
    tag('koyomi', top, '今日は ' + SEK[SK], 'Today: ' + SEKE[SK], 'SOLAR TERM ' + (SK + 1) + '/24');
    tag('oldmap', new THREE.Vector3(-1.1, .05, -.8), '昔の道（模式）', 'Old road (model)', 'MAP · LAYER');
    tag('strata', new THREE.Vector3(1.05, .56, .27), '表土', 'Topsoil', 'L1'); tag('strata', new THREE.Vector3(1.05, .41, .27), '下層土', 'Subsoil', 'L2'); tag('strata', new THREE.Vector3(1.05, .2, .27), '礫の層', 'Gravel', 'L3');
    tag('civil', civ.userData.ar[3], '水の向き', 'Water flow', 'SLOPE 5%');
    tag('language', F[5], '花', 'flower', 'NAME 01'); tag('language', stones[1], '石', 'stone', 'NAME 02'); tag('language', new THREE.Vector3(.9, .15, .3), '草', 'grass', 'NAME 03');
    tag('role', new THREE.Vector3(1.4, .15, .1), '庭師：草の伸び', 'Gardener: grass growth', 'VIEW 01'); tag('role', F[4], '虫の研究者：花の中心', 'Entomologist: flower centres', 'VIEW 02'); tag('role', new THREE.Vector3(-1.6, 1.3, 0), '子ども：落ち葉', 'Child: falling leaves', 'VIEW 03');
    tag('touch', stones[0], '石：ざらざら', 'Stone: rough', 'Ra · HIGH'); tag('touch', new THREE.Vector3(-1.3, .4, .5), '葉：なめらか', 'Leaf: smooth', 'Ra · LOW');
    tag('magnet', new THREE.Vector3(.1, .1, -1.3), '磁北（西へ 7.5°）', 'Mag. north (7.5° W)', 'DIP 49°');
    size(); new ResizeObserver(size).observe(cv);
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') cv.style.cursor = hit(e) ? 'pointer' : 'default'; });
    cv.addEventListener('click', e => { const t = hit(e); if (t) pick(t); });
  }
  function hit(e) { const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(Object.values(tools).map(t => t.hitbox), false)[0]; return h && h.object.userData.id; }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; if (w / h < 1) { cam.fov = 36; cam.position.set(0, 1.4, 4.7); cam.lookAt(0, .95, .1); } else { cam.fov = 30; cam.position.set(0, 1.35, 3.7); cam.lookAt(0, .95, 0); } cam.updateProjectionMatrix(); T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); }); }
  /* 道具の置き場：碧の周りに輪になって浮かぶ（胸から腰の高さ・前寄り） */
  function slot(i) { const n = T.length, sp = cam && cam.aspect < 1, a = (i / n) * Math.PI * 2 + Math.PI * .5 + .25, rx = sp ? .66 : .9, rz = .42; return new THREE.Vector3(-.15 + Math.cos(a) * rx, .72 + (i % 2) * .26 + Math.sin(a) * .06, -.35 + Math.sin(a) * rz + .15); }
  async function load() {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    T.forEach((t, i) => { { const m = makeTool(t.shape); try { const ev = toolEnv(R); m.traverse(o => { if (o.isMesh && o.material && !o.material.emissiveIntensity) { o.material.envMap = ev; o.material.envMapIntensity = .55; } }); } catch (e) {} const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = (SP() ? .34 : .42) / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc));
      const grp = new THREE.Group(); grp.add(m); const hb = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hb.userData.id = t.id; grp.add(hb);
      const home = slot(i); grp.position.copy(home); S.add(grp); tools[t.id] = { g: grp, home, hitbox: hb, ph: i * 1.3, k: 0 }; } });
    ready = true; run();
    try {
      const [V, { AoiMotion }, buf] = await Promise.all([import('@pixiv/three-vrm'), import(U('../x/02/kit/aoi_motion.js')), fetch(U('../x/02/assets/aoi/aoi.vrm')).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]);
      L.register(p => new V.VRMLoaderPlugin(p)); const g = await L.parseAsync(buf, ''); vrm = g.userData.vrm;
      V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(vrm);
      vrm.scene.traverse(o => { o.frustumCulled = false; }); vrm.humanoid.resetNormalizedPose(); vrm.update(0); vrm.scene.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(vrm.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; vrm.scene.scale.setScalar(sc); vrm.scene.position.y = -bx.min.y * sc;
      AVroot = new THREE.Group(); AVroot.add(vrm.scene); S.add(AVroot);
      /* しゃきっと：まっすぐ立つ・揺れものの風は弱く・見る人を見る */
      AV = new AoiMotion(vrm, { root: AVroot, reducedMotion: RM, wind: .12, startCalm: 1, posture: 'upright', uprightWeight: .12, faceLight: .55, groundAt: gy });
      AV.place(-.15, -.35, 0); AV.express('smile', .55, 1e9); try { R.compileAsync && await R.compileAsync(S, cam); } catch (e) { }
    } catch (e) { console.warn('碧の姿を読み込めませんでした', e?.message ?? e); }
    avDone = true;
  }
  function setMode(m) { mode = m; pickT = clock ? clock.getElapsedTime() - 1.2 : 0; say.classList.remove('on'); [...sub.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === (EN() ? m.en : m.ja) ? 'true' : 'false')); fxStart(); }
  function fxStart() { if (mode.id === 'hear') beep(); else clearInterval(beepTimer); if (mode.id === 'touch' && navigator.vibrate) try { navigator.vibrate([12, 40, 12]); } catch (e) { } }
  function pick(id) {
    const t = T.find(x => x.id === id); if (!t) return; if (!started) boot();
    btns.forEach((b, i) => b.setAttribute('aria-pressed', T[i].id === id ? 'true' : 'false'));
    cur = t; mode = t.m[0]; pickT = clock ? clock.getElapsedTime() : 0; chime(); say.classList.remove('on'); subRow();
    const o = tools[id]; if (AV && o) { AV.lookAt(o.g); /* 12-09：道具ごとに表情を少し変える（めがね＝興味、ヘッドホン＝耳をすます、ダイヤル＝驚き、スコップ＝考える、ぼうし＝やわらぐ、グローブ＝笑む） */ const E = { see: ['curious', .7], listen: ['thinking', .55], clock: ['surprise', .45], record: ['thinking', .6], words: ['warm', .65], feel: ['smile', .6] }[id] || ['smile', .6]; AV.express(E[0], E[1], 1e9); }
    fxStart();
  }
  /* 聴こえない音：アブラコウモリの FM の声（約 80→45 kHz・数 ms）を、時間 10 倍・高さ 1/10 で（約 8→4.5 kHz・約 40 ms）。押したときだけ鳴る */
  let beepTimer = 0;
  /* 12-09：身につけた瞬間に、石が触れ合う小さな音と、光が灯る澄んだ音（押したあとだけ鳴る・自作の合成）。スマホは短く振動 */
  function chime() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; }
    const t0 = actx.currentTime, out = actx.createGain(); out.gain.value = .16; out.connect(actx.destination);
    const nb = actx.createBuffer(1, actx.sampleRate * .05, actx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    const ns = actx.createBufferSource(), bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 3; ns.buffer = nb; ns.connect(bp).connect(out); ns.start(t0);
    [[1318.5, .0], [1975.5, .04]].forEach(([f, dt]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + .06 + dt); g.gain.linearRampToValueAtTime(.35, t0 + .08 + dt); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.4 + dt); o.connect(g).connect(out); o.start(t0 + .06 + dt); o.stop(t0 + 1.5 + dt); });
  }
  function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; } clearInterval(beepTimer); let n = 0; const one = () => { if (!mode || mode.id !== 'hear' || n++ > 24) { clearInterval(beepTimer); return; } const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(8000, t0); o.frequency.exponentialRampToValueAtTime(4500, t0 + .04); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .004); g.gain.exponentialRampToValueAtTime(.001, t0 + .05); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + .06); const r = rings.find(r => r.userData.t < 0) || rings[0]; r.userData.t = 0; r.position.copy(bat.position); }; setTimeout(() => { one(); beepTimer = setInterval(one, 1000); }, 1500); }
  /* 右手で持つ形（正規化した骨）：上腕は下へ・少し前、前腕は前へ折る */
  const qU = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(-.18, -.9, .32).normalize());
  const qL = (() => { const w = new THREE.Vector3(-.12, .28, 1).normalize(); return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, 0, 0), w.applyQuaternion(qU.clone().invert())); })();
  const qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .15));
  const qe = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  const WEAR = { glasses: { b: 'head', o: [0, .065, .085], w: .15 }, phones: { b: 'head', o: [0, .075, 0], w: .27 }, hat: { b: 'head', o: [0, .17, -.01], w: .3 }, dial: { b: 'rightHand', b2: 'rightLowerArm', t: .28, o: [0, .015, .045], w: .08, W: 1 }, glove: { b: 'rightHand', o: [0, .02, .03], w: .14, W: 1 }, scoop: { b: 'hips', o: [-.24, -.06, .1], w: .24, W: 1, r: qe(0, 0, -.35) } };
  const wq = new THREE.Quaternion(), wq2 = new THREE.Quaternion();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sc3 = new THREE.Vector3(), pv = new THREE.Vector3();
  const LOOK = { sight: () => flowerCs[2], hear: () => bat, time: () => tmp2.set(.6, 1.6, 0).clone(), koyomi: () => koy.userData.top, oldmap: () => tmp2.set(-1, 1.2, -1.5).clone(), strata: () => tmp2.set(.95, 1.2, .25).clone(), civil: () => tmp2.set(1.2, 1.2, .3).clone(), language: () => flowerCs[5], role: () => tmp2.set(1, 1.3, 1).clone(), touch: () => stones[0], magnet: () => tmp2.set(0, 1.2, -1.3).clone() };
  function frame() {
    if (!vis || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    const now = clock.getElapsedTime(), dt0 = Math.min(.05, now - last); last = now; breathe(now); const since = now - pickT, mid = mode && mode.id;
    if (app0 < 0 && avDone) app0 = now; const ae = RM ? 99 : (app0 < 0 ? 0 : now - app0), ez = x => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };
    if (!cv.dataset.ap) { if (ae >= 1.2) { cv.dataset.ap = 1; cv.style.opacity = ''; } else cv.style.opacity = Math.min(1, ae / .35); }
    if (app0 >= 0 && !puffs && !RM) { if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(236,250,248,1)'); gr.addColorStop(.45, 'rgba(214,244,240,.45)'); gr.addColorStop(1, 'rgba(214,244,240,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); }
      const mk = (pos, r, t0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.copy(pos); sp.visible = false; S.add(sp); return { sp, r, t0 }; };
      puffs = [mk(new THREE.Vector3(-.15, .95, -.35), 2.1, .3), ...T.map((t, i) => tools[t.id] ? mk(tools[t.id].home, .62, 1 + i * .14) : null).filter(Boolean)]; }
    if (puffs) for (const f of puffs) { const a = ae - f.t0; f.sp.visible = a > 0 && a < 1.1; if (f.sp.visible) { f.sp.scale.setScalar(f.r * (.35 + .85 * ez(a))); f.sp.material.opacity = .5 * Math.min(1, a * 6) * Math.pow(1 - a / 1.1, 2); } }
    if (AVroot) AVroot.scale.setScalar(Math.max(.001, ez((ae - .35) / .7)));
    for (const t of T) for (const m of t.m) { const on = mid === m.id && since > 1.5 ? 1 : 0; fx[m.id] = (fx[m.id] || 0) + (on - (fx[m.id] || 0)) * Math.min(1, dt0 * 2.4); }
    tw += ((mid === 'time' && since > 1.5 ? .25 : 1) - tw) * Math.min(1, dt0 * 2); const dt = dt0 * tw; wt += dt;
    holdW += ((cur && (cur.shape === 'dial' || cur.shape === 'glove') && since > .35 ? 1 : 0) - holdW) * Math.min(1, dt0 * 3.2);
    /* 碧 */
    if (AV) { const d = Math.min(dt0, 1 / 30); AV.update(d, cam, { vrmUpdate: false });
      if (holdW > .001) { const H = vrm.humanoid, u = H.getNormalizedBoneNode('rightUpperArm'), l = H.getNormalizedBoneNode('rightLowerArm'), h = H.getNormalizedBoneNode('rightHand'); const w = THREE.MathUtils.smootherstep(holdW, 0, 1); u && u.quaternion.slerp(qU, w); l && l.quaternion.slerp(qL, w); h && h.quaternion.slerp(qH, w); }
      vrm.update(d); AV.afterVrmUpdate(d);
      if (mid && since > 1.6 && since < 1.7) { const L = LOOK[mid] && LOOK[mid](); if (L) AV.lookAt(L); }
      if (mid && since > 6 && since < 6.1) AV.lookAt(null); }
    /* 道具：碧の周りを浮かぶ → 選んだものは碧の右手へ */
    /* 道具を身につける：めがね＝顔、ヘッドホン＝耳、ぼうし＝頭、ダイヤル＝手首、グローブ＝手、スコップ＝腰 */
    let hp = null, hq = null, ws = 1; const W8 = cur && WEAR[cur.shape];
    if (vrm && W8 && since > .35) { const hb = vrm.humanoid.getRawBoneNode(W8.b); if (hb) { hb.updateWorldMatrix(true, false); hq = hb.getWorldQuaternion(wq); if (W8.W) hq = wq.identity(); hp = hb.getWorldPosition(tmp); if (W8.b2) { const b2 = vrm.humanoid.getRawBoneNode(W8.b2); if (b2) hp.lerp(b2.getWorldPosition(pv), W8.t); } hp.add(tmp2.set(W8.o[0], W8.o[1], W8.o[2]).applyQuaternion(hq)); ws = W8.w / (SP() ? .34 : .42); } }
    /* めがねは左右の目の骨の中間・目の間隔に合わせた幅で（頭の骨からの決め打ちだと目からずれる） */
    if (hp && cur.shape === 'glasses') { const H = vrm.humanoid, le = H.getRawBoneNode('leftEye'), re = H.getRawBoneNode('rightEye'); if (le && re) { le.updateWorldMatrix(true, false); re.updateWorldMatrix(true, false); le.getWorldPosition(pv); re.getWorldPosition(tmp2); hp.set((pv.x + tmp2.x) / 2, (pv.y + tmp2.y) / 2 - .004, (pv.z + tmp2.z) / 2); hp.add(pv.set(0, 0, .045).applyQuaternion(hq)); ws = .14 / (SP() ? .34 : .42); } }
    for (const t of T) { const o = tools[t.id]; if (!o) continue; const sel = cur === t && hp; o.k += ((sel ? 1 : 0) - o.k) * Math.min(1, dt0 * (sel ? 3 : 4)); const k = THREE.MathUtils.smootherstep(o.k, 0, 1);
      const bob = RM ? 0 : Math.sin(wt * 1.1 + o.ph) * .025; if (hp && o.k > .001) o.g.position.lerpVectors(o.home, hp, k); else o.g.position.copy(o.home); o.g.position.y += bob * (1 - k);
      o.g.quaternion.setFromEuler(e3.set(0, RM ? .4 : wt * .26 + o.ph, 0)); if (sel && hq) { wq2.copy(hq); if (WEAR[t.shape].r) wq2.multiply(WEAR[t.shape].r); o.g.quaternion.slerp(wq2, k); }
      const ti = T.indexOf(t), ax = Math.min(1, Math.max(0, (ae - 1 - ti * .14) / .5)), ap = ax >= 1 ? 1 : 1 + 2.2 * Math.pow(ax - 1, 3) + 1.2 * Math.pow(ax - 1, 2); o.g.visible = ax > 0;
      o.g.scale.setScalar(Math.max(.001, ap) * ((sel ? 1 + (ws - 1) * k : 1) * (cur || RM ? 1 : 1 + .06 * Math.max(0, Math.sin(wt * 2.2 - o.ph * 1.7)))));
      /* ぼうしは髪より手前に描く（髪が透けて見えないように） */
      const front = sel && k > .6; if (o.front !== front) { o.front = front; o.g.traverse(m => { if (m.material && m.material.visible !== false) { m.material.depthTest = !front; m.renderOrder = front ? 20 : 0; m.material.needsUpdate = true; } }); } }
    /* 世界の見え方：道具ごとに画面の色と光を変える */
    { const F = { see: 'saturate(1.22) hue-rotate(-14deg) contrast(1.06)', listen: 'brightness(.82) contrast(1.1)', clock: 'contrast(1.12) saturate(.75) blur(.4px)', record: 'sepia(.35) contrast(1.18) saturate(1.15)', words: 'grayscale(.55) contrast(1.05)', feel: 'contrast(1.35) saturate(.9)' }, f = cur && since > 1 ? F[cur.id] || 'none' : 'none'; if (cv.dataset.f !== f) { cv.dataset.f = f; /* 12-09：碧と道具の色は変えず、背景の参道だけを変える（髪と肌の色がずれないように） */ bgF(f === 'none' ? 'none' : (BGF[cur.id] || f)); } }
    /* 生き物の目：蜂の三色（紫外・青・緑）を見える色へ＝紫外→青、青→緑、緑→赤 */
    const ks = fx.sight || 0; for (const m of env) { const c = m.userData.c, u = m.userData.uv; m.color.setRGB(c.r + (c.g * .95 - c.r) * ks, c.g + (c.b - c.g) * ks, c.b + (u - c.b) * ks); }
    for (const c of flowerCs) c.scale.setScalar(1 + .25 * ks), c.scale.y = .5;
    { const kf = Math.max(fx.sight || 0, fx.language || 0, fx.role || 0); for (const f of flowerGs) { f.visible = kf > .01; f.scale.setScalar(Math.max(.001, kf)); } const kt2 = Math.max(fx.touch || 0, fx.language || 0); for (const st of stones) st.visible = kt2 > .01; }
    /* 草と落ち葉（時間感覚で遅くなる。手ざわりで石の肌が立つ） */
    { const P = grass.userData.p; for (let i = 0; i < P.length; i++) { const [x, y, z, s, ph] = P[i]; e3.set(RM ? 0 : Math.sin(wt * 1.3 + ph) * .08, ph, RM ? 0 : Math.cos(wt * 1.1 + ph) * .05); m4.compose(tmp.set(x, y, z), q.setFromEuler(e3), sc3.copy(one).setScalar(s)); grass.setMatrixAt(i, m4); } grass.instanceMatrix.needsUpdate = true; }
    { const P = leaves.userData.p; for (let i = 0; i < P.length; i++) { const p = P[i]; if (!RM) { p.y -= p.v * dt; if (p.y < -.05) { p.y = 3.6 + wob(); p.x = (wob() - .5) * 6; } } const y = Math.max(p.y, -.05 * p.x + .01); e3.set(wt * 2 + p.w, p.w, Math.sin(wt * 1.7 + p.w) * .9); m4.compose(tmp.set(p.x + Math.sin(wt * .9 + p.w) * .18, y, p.z), q.setFromEuler(e3), sc3.copy(one).setScalar(p.s)); leaves.setMatrixAt(i, m4); } leaves.instanceMatrix.needsUpdate = true; }
    { const kt = fx.touch || 0; for (const s of stones) s.material.roughness = 1, s.material.flatShading = kt > .5, s.material.needsUpdate = (s.material.flatShading !== s.userData.f) && (s.userData.f = s.material.flatShading, true); }
    /* 色と方位：空と草を同じ「あお」に寄せる */
    /* 聴こえない音 */
    { const a = fx.hear || 0; bat.userData.bm.opacity = a; bat.visible = a > .01; bat.position.set(Math.cos(wt * .7) * 1.6 + .3, 2.15 + Math.sin(wt * 1.3) * .15, -1 + Math.sin(wt * .7) * .8); bat.rotation.y = -wt * .7; const f = Math.sin(wt * 18) * .6; bat.userData.wl.rotation.z = f; bat.userData.wr.rotation.z = -f;
      for (const r of rings) { if (r.userData.t < 0) { r.material.opacity = 0; continue; } r.userData.t += dt0; r.scale.setScalar(.05 + r.userData.t * 1.6); r.lookAt(cam.position); r.material.opacity = Math.max(0, .85 * (1 - r.userData.t / 1.2)) * a; if (r.userData.t > 1.2) r.userData.t = -1; } }
    mag.userData.lm.opacity = (fx.magnet || 0) * .7; mag.userData.am.opacity = fx.magnet || 0; mag.visible = (fx.magnet || 0) > .01;
    civ.userData.cm.opacity = (fx.civil || 0) * .75; civ.userData.am.opacity = fx.civil || 0; civ.visible = (fx.civil || 0) > .01; for (const a of civ.userData.ar) { const s = (wt * .25 + a.userData.x0) % .3; a.position.x = a.userData.x0 + s; }
    koy.userData.km.opacity = (fx.koyomi || 0) * .8; koy.userData.sm.opacity = fx.koyomi || 0; koy.visible = (fx.koyomi || 0) > .01;
    road.material.opacity = (fx.oldmap || 0) * .9; road.visible = (fx.oldmap || 0) > .01;
    strata.children.forEach(m => m.material.opacity = (fx.strata || 0) * .92); strata.visible = (fx.strata || 0) > .01;
    /* HUD の札 */
    const W = cv.clientWidth, H = cv.clientHeight, en = EN();
    for (const g of TAGS) { const a = fx[g.modeId] || 0, on = a > .5; if (on) { pv.copy(g.pos.isObject3D ? g.pos.getWorldPosition(pv) : g.pos).project(cam); const x = (pv.x * .5 + .5) * W, y = (-pv.y * .5 + .5) * H; g.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const t = (en ? g.en : g.ja); if (g.sp.dataset.t !== t) { g.sp.dataset.t = t; g.sp.innerHTML = ''; g.sp.append(t); const s = document.createElement('small'); s.textContent = g.code; g.sp.append(s); } } g.d.classList.toggle('on', on); }
    if (mid && since > 1.8 && !say.classList.contains('on')) caption();
    R.render(S, cam);
  }
  function run() { if (!raf && ready && vis) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } }
  function boot() { if (started) return; started = true; build(); load().catch(e => console.warn('道具の場面', e)); }
  new IntersectionObserver(x => { x.forEach(k => { vis = k.isIntersecting; if (vis) { boot(); run(); } }); }, { rootMargin: '1600px 0px' }).observe(box);
  /* 背景の氷川参道も、道具の見え方に合わせて変える（道具の場面が画面にあるあいだだけ） */
  const BGF = { see: 'sepia(.45) hue-rotate(205deg) saturate(2.4) brightness(1.12)', listen: 'brightness(.5) contrast(1.35) sepia(.35) hue-rotate(165deg) saturate(1.6)', clock: 'blur(2px) brightness(1.2) sepia(.35) hue-rotate(15deg)', record: 'sepia(1) saturate(1.9) brightness(1.12) contrast(1.1)', words: 'grayscale(1) contrast(1.45) brightness(1.18)', feel: 'contrast(1.9) brightness(1.15) sepia(.3) saturate(1.4)' };
  let bgLast = 'none', bgOn = false;
  function bgF(f) { if (f !== undefined) bgLast = f; const sd = document.querySelector('.sd-stick'); if (!sd) return;
    if (sd.dataset.f0 === undefined) { sd.style.removeProperty('filter'); const b = getComputedStyle(sd).filter; sd.dataset.f0 = b === 'none' ? '' : b; sd.style.transition = 'opacity .3s linear, filter 1.2s ease'; }
    const g = bgOn && bgLast !== 'none' ? bgLast : ''; if (g) sd.style.setProperty('filter', (sd.dataset.f0 + ' ' + g).trim(), 'important'); else sd.style.removeProperty('filter'); }
  new IntersectionObserver(x => { x.forEach(k => { bgOn = k.isIntersecting; bgF(); }); }, { threshold: .15 }).observe(box);
  document.addEventListener('visibilitychange', run);
}
