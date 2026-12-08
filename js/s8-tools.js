/* © mitsulab. HP「02 開発 ① 道具」：道具工房で、碧が道具を手に取って試す 3D の場面（2026-12-08 本人）。
   選ぶ → 碧が作業台の道具を手に持つ → 工房と窓の外の見え方が変わる → 本物の道具へ。変化は確かめた事実にもとづく模式（誇張しない）。
   画面に入る手前で読みはじめ、画面の外では描かない。背景は透過（縁は氷川の 3D に溶ける）。 */
import * as THREE from 'three';
const box = document.getElementById('s8Stage');
if (box) {
  const EN = () => document.documentElement.getAttribute('data-lang') === 'en';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = p => new URL(p, import.meta.url).href;
  /* 道具（公開中の x/02 の道具だけ） */
  const T = [
    { id: 'sight', ja: '視覚', en: 'Sight', s: 'ミツバチの目（紫外・青・緑）の模式。窓の外の花の中心に、蜜のありかの印が浮かぶ。', se: 'A model of a honeybee’s eye (UV, blue, green): nectar guides appear in the flowers outside.' },
    { id: 'hear', ja: '聴覚', en: 'Hearing', s: '窓の外のコウモリの声を、時間 10 倍・高さ 1/10 にして聴く。声の広がりが輪になって見える。', se: 'A bat’s call outside, played 10× slower and 1/10 the pitch; its spread shows as rings.' },
    { id: 'time', ja: '時間感覚', en: 'Time sense', s: 'ハエの目の 1 秒の刻み（人の約 4 倍）で見ると、光の中の塵がゆっくり漂う。', se: 'Through a fly’s slicing of a second (about 4× ours), dust in the light drifts slowly.' },
    { id: 'magnet', ja: '磁力覚', en: 'Magnetoreception', s: '感じない地磁気を線で重ねる。磁北は真北から西へ約 7.5°、線は地面へ約 49° で沈む。', se: 'The unfelt geomagnetic field as lines: about 7.5° west of true north, dipping about 49°.' },
    { id: 'touch', ja: '手ざわり', en: 'Touch', s: '指で受けとる凹凸を、目に見える起伏として浮かべる（模式）。木目や板の継ぎ目の高さが立ち上がる。', se: 'The bumps a fingertip feels, raised as visible relief (a model): wood grain and plank seams stand out.' },
    { id: 'carve', ja: '色と方位', en: 'Colour & bearings', s: '色の境目を、言葉の区切りで引き直す。昔の日本語の「あお」は、空の青も草の緑も含んでいた。', se: 'Colour borders redrawn by a language’s divisions: old Japanese “ao” covered both sky blue and grass green.' },
    { id: 'language', ja: 'ことば', en: 'Words', s: '同じ名前で呼ぶものを、同じ色の輪郭でまとめる。「木」と「花」で、窓の外の景色が分かれる。', se: 'Things called by the same name share one outline colour: “tree” and “flower” divide the view.' },
    { id: 'koyomi', ja: '暦', en: 'Calendar', s: '太陽の通り道から、今日を二十四節気の一日として見る。窓の空に、今日の節気と太陽の道が浮かぶ。', se: 'From the sun’s path, today becomes a day of the 24 solar terms, drawn in the window sky.' },
    { id: 'role', ja: '立場の目', en: 'Points of view', s: '見る人を切りかえる。植木職人は枝ぶりを、鳥の研究者は木立の縁を、子どもは小道の花を見る。', se: 'Switch who is looking: a gardener sees branches, a bird researcher the woodland edge, a child the flowers.' },
    { id: 'strata', ja: '地層', en: 'Strata', s: '足もとの下を、層の断面として見る（模式）。表土・下層土・礫の層が、窓の外の地面の下に重なる。', se: 'The ground below as a cross-section (a model): topsoil, subsoil and gravel under the view outside.' },
    { id: 'oldmap', ja: '昔の地図', en: 'Old maps', s: '窓の外の景色に、昔の地図の道を重ねる（模式）。今の道と、昔の道がずれて見える。', se: 'Old-map roads laid over the view outside (a model): today’s path and the old one part ways.' }
  ];
  const css = document.createElement('style');
  css.textContent = `#s8Stage{position:relative;margin:1.2em auto 2.4em;max-width:980px}
#s8Stage .ts-cv{display:block;width:100%;aspect-ratio:16/9;touch-action:pan-y;cursor:default;outline:none;-webkit-mask-image:radial-gradient(ellipse 64% 62% at 50% 50%,#000 66%,transparent 100%);mask-image:radial-gradient(ellipse 64% 62% at 50% 50%,#000 66%,transparent 100%)}
#s8Stage .ts-row{max-width:40em;margin-left:auto!important;margin-right:auto!important;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin:.4em 0 0;padding:0;list-style:none}
#s8Stage .ts-row button{min-height:44px;min-width:44px;padding:0 .9em;background:none;border:0;border-bottom:1px solid transparent;color:rgba(232,244,250,.85);font:inherit;font-family:"Shippori Mincho",serif;font-size:15px;letter-spacing:.08em;cursor:pointer;text-shadow:0 1px 6px rgba(0,0,0,.7)}
#s8Stage .ts-row button[aria-pressed=true]{color:#fff;border-bottom-color:rgba(196,226,242,.85)}
#s8Stage .ts-row button:focus-visible{outline:1px solid rgba(196,226,242,.8)}
#top #s8Stage .ts-say{text-align:center!important;min-height:4.2em;margin:.8em auto 0;max-width:34em;font-size:15px;line-height:1.9;color:#f2f8fb;text-shadow:0 1px 8px rgba(0,0,0,.8);opacity:0;transition:opacity .5s}
#top #s8Stage .ts-say.on{opacity:1}
#s8Stage .ts-say a{display:inline-block;min-height:44px;line-height:44px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(196,226,242,.7);font-family:"Shippori Mincho",serif;letter-spacing:.06em}
@media(max-width:759px){#s8Stage .ts-cv{aspect-ratio:4/5}#s8Stage .ts-row button{font-size:14px;padding:0 .6em}#top #s8Stage .ts-say{font-size:14px}}`;
  document.head.appendChild(css);
  const cv = document.createElement('canvas'); cv.className = 'ts-cv'; cv.setAttribute('role', 'img');
  const row = document.createElement('div'); row.className = 'ts-row'; row.setAttribute('role', 'group');
  const say = document.createElement('p'); say.className = 'ts-say'; say.setAttribute('aria-live', 'polite');
  box.append(cv, row, say);
  const btns = T.map(t => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(t.id); row.appendChild(b); return b; });
  let cur = null, started = false, ready = false, vis = false;
  function caption(t) { const en = EN(); say.innerHTML = ''; say.append(document.createTextNode((en ? t.se : t.s) + ' ')); const a = document.createElement('a'); a.href = 'x/02/?lens=' + t.id; a.target = '_blank'; a.rel = 'noopener'; a.textContent = en ? 'Open ' + t.en + ' →' : t.ja + 'の道具をひらく →'; say.append(a); say.classList.add('on'); }
  const hint = () => { if (cur) return; say.textContent = EN() ? 'Pick a tool on the workbench. Aoi takes it in hand and tries it.' : '作業台の道具を選ぶと、碧が手に取って試します。'; say.classList.add('on'); };
  const lang = () => { const en = EN(); hint(); btns.forEach((b, i) => b.textContent = en ? T[i].en : T[i].ja); cv.setAttribute('aria-label', en ? 'Aoi in a tool workshop. Choose a tool and she tries it.' : '道具工房で、碧が道具を手に取って試す 3D。道具を選ぶと碧が試す。'); row.setAttribute('aria-label', en ? 'Choose a tool' : '道具を選ぶ'); if (cur && say.classList.contains('on')) caption(cur); };
  new MutationObserver(lang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); lang();

  /* ---- 3D ---- */
  const SP = () => cv.clientWidth / Math.max(1, cv.clientHeight) < 1;
  let R, S, cam, clock, AV, AVroot, vrm, tools = {}, fx = {}, env = [], motes, bat, rings = [], mag, winTex, winCtx, winMode = null, beam;
  let tw = 1, actx = null, pickT = -1, picked = null, holdW = 0, raf = 0, wt = 0, last = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
  /* 木の質感（節と木目を描いた canvas。CC0 相当の自作） */
  function woodTex(base, dark, planks, w = 512, h = 512) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h);
    const ph = h / planks; for (let p = 0; p < planks; p++) { const y0 = p * ph, sh = (rnd() - .5) * 18; g.fillStyle = `rgba(${sh > 0 ? '255,240,220' : '40,25,15'},${Math.abs(sh) / 120})`; g.fillRect(0, y0, w, ph);
      for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${dark},${.05 + rnd() * .09})`; g.lineWidth = .6 + rnd() * 1.4; g.beginPath(); const yy = y0 + rnd() * ph; g.moveTo(0, yy); for (let x = 0; x <= w; x += 32) g.lineTo(x, yy + Math.sin(x * .013 + k) * 2.2 + (rnd() - .5) * 1.2); g.stroke(); }
      g.fillStyle = `rgba(${dark},.55)`; g.fillRect(0, y0, w, 1.5); if (rnd() < .5) { g.beginPath(); g.ellipse(rnd() * w, y0 + ph / 2, 6, 3, 0, 0, 6.3); g.fillStyle = `rgba(${dark},.35)`; g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function mat(c, uv, o = {}) { if (o.map) o.bumpMap = o.map, o.bumpScale = 0; const m = new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o }); m.userData.c = m.color.clone(); m.userData.uv = uv; env.push(m); return m; }
  function boxM(w, h, d, m, x, y, z, ry = 0) { const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (rnd() - .5) * .004, p.getY(i) + (rnd() - .5) * .004, p.getZ(i) + (rnd() - .5) * .004); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set((rnd() - .5) * .008, ry + (rnd() - .5) * .012, (rnd() - .5) * .008); S.add(o); return o; }
  /* 窓の外：遠くの木立と、草地の花と小道。道具によって描きかえる */
  function drawWin(mode) {
    if (mode === winMode) return; winMode = mode; const g = winCtx, W = 512, H = 320; const bee = mode === 'sight', old = mode === 'oldmap';
    const sky = g.createLinearGradient(0, 0, 0, H * .55); sky.addColorStop(0, bee ? '#2a3fae' : '#a9c8de'); sky.addColorStop(1, bee ? '#5a7fd0' : '#e4ecea'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const r2 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5);
    for (let i = 0; i < 40; i++) { const x = r2() * W, h = 60 + r2() * 70; g.fillStyle = bee ? `rgba(160,70,40,${.5 + r2() * .3})` : `rgba(${50 + r2() * 30},${80 + r2() * 30},${50 + r2() * 20},.9)`; g.beginPath(); g.ellipse(x, H * .52 - h * .35, 26 + r2() * 22, h * .5, 0, 0, 6.3); g.fill(); }
    g.fillStyle = bee ? '#8a4a24' : '#7e9a52'; g.fillRect(0, H * .52, W, H);
    g.strokeStyle = bee ? '#b27c54' : '#c8b58c'; g.lineWidth = 22; g.beginPath(); g.moveTo(W * .42, H); g.bezierCurveTo(W * .5, H * .8, W * .62, H * .66, W * .7, H * .53); g.stroke();
    for (let i = 0; i < 70; i++) { const x = r2() * W, y = H * .56 + r2() * H * .44, s = 3 + (y / H) * 5; g.fillStyle = bee ? '#d34fb8' : '#f2d23c'; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); g.fillStyle = bee ? '#5a1010' : '#e0a91a'; g.beginPath(); g.arc(x, y, s * (bee ? .55 : .35), 0, 6.3); g.fill(); }
    const lab = (t, x, y, c, f = 24) => { g.font = `${f}px "Shippori Mincho",serif`; g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; x = Math.max(44, x); y = Math.max(54, y); g.strokeText(t, x, y); g.fillText(t, x, y); };
    if (mode === 'carve') { g.fillStyle = 'rgba(70,130,160,.35)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f3f0e6'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(0, H * .3); g.lineTo(W, H * .3); g.stroke(); g.setLineDash([]); lab('あお（空）', 30, 40, '#fff'); lab('あお（草・葉）', 30, H * .8, '#fff'); lab('あか・き（花）', W * .62, H * .92, '#fff'); }
    if (mode === 'lang') { const r3 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5); g.lineWidth = 2.5; for (let i = 0; i < 40; i++) { const x = r3() * W, h = 60 + r3() * 70; r3(); r3(); if (i % 5) continue; g.strokeStyle = '#7fe0a0'; g.beginPath(); g.ellipse(x, H * .52 - h * .35, 30, h * .52, 0, 0, 6.3); g.stroke(); } g.strokeStyle = '#ffb3d0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(60 + i * 80, H * .78 + (i % 2) * 20, 16, 0, 6.3); g.stroke(); } lab('木', 20, H * .3, '#7fe0a0', 34); lab('花', W - 40, H * .7, '#ffb3d0', 34); }
    if (mode === 'koyomi') { const N = ['春分', '清明', '穀雨', '立夏', '小満', '芒種', '夏至', '小暑', '大暑', '立秋', '処暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '啓蟄'];
      const d = new Date(), doy = (d - new Date(d.getFullYear(), 0, 0)) / 864e5, k = Math.floor(((doy - 79.5 + 365.2422) % 365.2422) / 365.2422 * 24) % 24, alt = 1 - Math.abs(((k + 6) % 24) - 12) / 12;
      g.strokeStyle = 'rgba(255,240,200,.85)'; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); g.ellipse(W / 2, H * .55, W * .42, H * (.18 + .3 * alt), 0, Math.PI, 0); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(W / 2, H * .55 - H * (.18 + .3 * alt), 10, 0, 6.3); g.fill(); lab('今日は ' + N[k], 24, 36, '#fff', 30); }
    if (mode === 'role') { const C = [['植木職人：枝ぶり', W * .22, H * .3, '#ffd27f'], ['鳥の研究者：木立の縁', W * .55, H * .42, '#9fd8ff'], ['子ども：小道の花', W * .7, H * .8, '#ffb3d0']]; for (const [t, x, y, c] of C) { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 30, 0, 6.3); g.stroke(); lab(t, Math.min(x - 30, W - 250), y - 38, c, 22); } }
    if (mode === 'strata') { const L = [['表土', '#4a3424', .12], ['下層土', '#7a5a34', .14], ['礫の層', '#8f8a80', .14]]; let y = H * .6; for (const [t, c, h] of L) { g.fillStyle = c; g.fillRect(0, y, W, H * h + 1); lab(t, 16, y + H * h * .7, '#fff'); y += H * h; } if (y < H) { g.fillStyle = '#5c5a56'; g.fillRect(0, y, W, H - y); } }
    if (old) { g.fillStyle = 'rgba(190,150,90,.35)'; g.fillRect(0, 0, W, H); g.setLineDash([10, 7]); g.strokeStyle = 'rgba(90,40,20,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(W * .15, H); g.bezierCurveTo(W * .3, H * .8, W * .35, H * .62, W * .52, H * .53); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(0, H * .7); g.bezierCurveTo(W * .3, H * .66, W * .6, H * .74, W, H * .68); g.stroke(); g.setLineDash([]); }
    winTex.needsUpdate = true;
  }
  function build() {
    R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.setClearColor(0, 0); R.outputColorSpace = THREE.SRGBColorSpace;
    S = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 60); clock = new THREE.Clock();
    S.add(new THREE.HemisphereLight(0xfff3e2, 0x3b2c20, 1.15));
    const sun = new THREE.DirectionalLight(0xffe7c4, 2.1); sun.position.set(1.2, 3, -3); S.add(sun);
    const fill = new THREE.DirectionalLight(0xdbeaff, .75); fill.position.set(-1, 2, 4); S.add(fill);
    /* 床・壁（板張り） */
    const fT = woodTex('#7a5636', '50,30,15', 8); fT.repeat.set(2, 1.4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 4.4), mat(0xffffff, .05, { map: fT, roughness: .75 })); floor.rotation.x = -Math.PI / 2; floor.position.z = .2; S.add(floor);
    const wT = woodTex('#a58460', '70,45,25', 10); wT.repeat.set(1.6, 1); const wm = mat(0xffffff, .06, { map: wT });
    const ZB = -1.6, WX0 = -.15, WX1 = 1.55, WY0 = 1.0, WY1 = 2.15;
    boxM(WX0 + 3.25, 3.2, .08, wm, (WX0 - 3.25) / 2, 1.6, ZB); boxM(3.25 - WX1, 3.2, .08, wm, (WX1 + 3.25) / 2, 1.6, ZB);
    boxM(WX1 - WX0, WY0, .08, wm, (WX0 + WX1) / 2, WY0 / 2, ZB); boxM(WX1 - WX0, 3.2 - WY1, .08, wm, (WX0 + WX1) / 2, (3.2 + WY1) / 2, ZB);
    const lw = boxM(.08, 3.2, 4.4, wm, -3.2, 1.6, .2);
    /* 窓枠と、窓の外の景色 */
    const fr = mat(0x5a3c24, .05, { roughness: .6 });
    boxM(WX1 - WX0 + .1, .07, .14, fr, (WX0 + WX1) / 2, WY0, ZB + .02); boxM(WX1 - WX0 + .1, .07, .12, fr, (WX0 + WX1) / 2, WY1, ZB + .02);
    boxM(.07, WY1 - WY0, .12, fr, WX0, (WY0 + WY1) / 2, ZB + .02); boxM(.07, WY1 - WY0, .12, fr, WX1, (WY0 + WY1) / 2, ZB + .02); boxM(.04, WY1 - WY0, .06, fr, (WX0 + WX1) / 2, (WY0 + WY1) / 2, ZB + .02);
    { const c = document.createElement('canvas'); c.width = 512; c.height = 320; winCtx = c.getContext('2d'); winTex = new THREE.CanvasTexture(c); winTex.colorSpace = THREE.SRGBColorSpace; drawWin('');
      const v = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0 + .1, WY1 - WY0 + .1), new THREE.MeshBasicMaterial({ map: winTex })); v.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, ZB - .06); S.add(v); }
    /* 作業台（右）と棚（左） */
    const bT = woodTex('#8d6640', '55,32,16', 4); const bm = mat(0xffffff, .05, { map: bT, roughness: .7 });
    boxM(2.0, .07, .78, bm, 1.35, .86, -.55); [[.42, -.88], [2.28, -.88], [.42, -.22], [2.28, -.22]].forEach(([x, z]) => boxM(.07, .84, .07, bm, x, .42, z)); boxM(1.86, .04, .66, bm, 1.35, .22, -.55);
    const sm = mat(0xffffff, .05, { map: bT });
    for (const y of [.5, 1.05, 1.6, 2.15]) boxM(1.3, .04, .36, sm, -2.2, y, -1.38);
    boxM(.04, 2.3, .36, sm, -2.86, 1.15, -1.38); boxM(.04, 2.3, .36, sm, -1.54, 1.15, -1.38);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe3e0, roughness: .08, transmission: .6, transparent: true, opacity: .55 }), brass = mat(0xb08a4a, .2, { metalness: .75, roughness: .38 }), paper = mat(0xe8dcc0, .8, { roughness: .95 }), dark = mat(0x3a2a1e, .04);
    for (const y of [.52, 1.07, 1.62]) for (let i = 0; i < 6; i++) { const x = -2.75 + i * .21 + (rnd() - .5) * .04; const k = (i + y * 7) % 4 | 0;
      if (k === 0) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.05, .055, .16, 14), glass); j.position.set(x, y + .1, -1.36); S.add(j); }
      else if (k === 1) boxM(.12, .1 + rnd() * .1, .2, dark, x, y + .08, -1.38);
      else if (k === 2) boxM(.16, .03, .22, paper, x, y + .035, -1.36, rnd());
      else { const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .12, 10), brass); b.position.set(x, y + .08, -1.36); S.add(b); } }
    /* 作業台の上の小物：紙・真鍮の金具 */
    boxM(.34, .005, .26, paper, 2.05, .9, -.42, .2); boxM(.26, .005, .2, paper, 2.0, .905, -.62, -.3);
    /* 窓からの光の筋と塵 */
    beam = new THREE.Mesh(new THREE.CylinderGeometry(.55, .9, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0d2, transparent: true, opacity: .05, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    beam.position.set(.75, 1.25, -.4); beam.rotation.set(.75, 0, .1); S.add(beam);
    const MN = SP() ? 40 : 80; motes = new THREE.InstancedMesh(new THREE.SphereGeometry(.006, 4, 3), new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: .8 }), MN); motes.userData.p = [];
    for (let i = 0; i < MN; i++) motes.userData.p.push({ x: .2 + rnd() * 1.2, y: .4 + rnd() * 1.8, z: -1.3 + rnd() * 1.4, ph: rnd() * 6 }); S.add(motes);
    /* コウモリ（窓の外）と声の輪 */
    bat = new THREE.Group(); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .16, .01, -.03, .05, 0, .07], 3)); wg.computeVertexNormals();
    const btm = new THREE.MeshBasicMaterial({ color: 0x15110e, side: THREE.DoubleSide, transparent: true, opacity: 0 }); const wl = new THREE.Mesh(wg, btm), wr = new THREE.Mesh(wg, btm); wr.scale.x = -1; const bd = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 5), btm); bd.scale.z = 1.6; bat.add(wl, wr, bd); bat.userData = { wl, wr, btm }; S.add(bat);
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .004, 4, 80), new THREE.MeshBasicMaterial({ color: 0xbfe6f5, transparent: true, opacity: 0, depthWrite: false })); r.userData.t = -1; S.add(r); rings.push(r); }
    /* 磁場の線（北＝奥から西へ 7.5°、49° で床へ沈む） */
    mag = new THREE.Group(); const lm = new THREE.LineBasicMaterial({ color: 0xa9e3f5, transparent: true, opacity: 0 });
    for (let i = -4; i <= 4; i++) for (const z0 of [-1.4, -.2]) { const pts = [], ze = z0 + (i & 1) * .3; for (let k = 0; k <= 14; k++) { const d = k * .1; pts.push(new THREE.Vector3(i * .4, d * Math.tan(49 * Math.PI / 180) + .005, ze + d)); } mag.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
    const ar = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 4), new THREE.MeshBasicMaterial({ color: 0xd8f2fb, transparent: true, opacity: 0 })); ar.rotation.x = -Math.PI / 2; ar.position.set(.3, .02, -.9); mag.add(ar);
    mag.rotation.y = 7.5 * Math.PI / 180; mag.userData = { lm, am: ar.material }; S.add(mag);
    size(); new ResizeObserver(size).observe(cv);
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') cv.style.cursor = hit(e) ? 'pointer' : 'default'; });
    cv.addEventListener('click', e => { const t = hit(e); if (t) pick(t); });
  }
  function hit(e) { const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(Object.values(tools).map(t => t.hitbox), false)[0]; return h && h.object.userData.id; }
  const AX = () => SP() ? -.2 : -.35;
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h;
    if (SP()) { cam.fov = 36; cam.position.set(.35, 1.45, 4.6); cam.lookAt(.35, 1.08, -.2); } else { cam.fov = 30; cam.position.set(.45, 1.42, 3.7); cam.lookAt(.45, 1.12, -.3); }
    cam.updateProjectionMatrix(); T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); }); if (AV) AV.place(AX(), .05, 0); }
  /* 作業台の上に一列に並ぶ */
  function slot(i) { const sp = SP(), r = i < 6 ? 0 : 1, j = r ? i - 6 : i, x0 = (sp ? .36 : .5) + r * (sp ? .1 : .15), dx = sp ? .21 : .3; return new THREE.Vector3(x0 + j * dx, sp ? .97 : 1.0, r ? -.3 : -.72); }
  async function load() {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    await Promise.all(T.map(async (t, i) => { try { const g = await L.loadAsync(U('../x/02/qlens/p-tools/' + t.id + '.glb')); const m = g.scene; const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = (SP() ? .25 : .32) / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc));
      const grp = new THREE.Group(); grp.add(m); const hb = new THREE.Mesh(new THREE.SphereGeometry(SP() ? .2 : .16, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hb.userData.id = t.id; grp.add(hb);
      const home = slot(i); grp.position.copy(home); grp.rotation.y = -.4 + i * .3; S.add(grp); tools[t.id] = { g: grp, home, hitbox: hb, ry: grp.rotation.y, k: 0 }; } catch (e) { console.warn('道具の 3D', t.id, e?.message || e); } }));
    ready = true; run();
    try {
      const [V, { AoiMotion }, buf] = await Promise.all([import('@pixiv/three-vrm'), import(U('../x/02/kit/aoi_motion.js')), fetch(U('../x/02/assets/aoi/aoi.vrm')).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]);
      L.register(p => new V.VRMLoaderPlugin(p)); const g = await L.parseAsync(buf, ''); vrm = g.userData.vrm;
      V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(vrm);
      vrm.scene.traverse(o => { o.frustumCulled = false; }); vrm.humanoid.resetNormalizedPose(); vrm.update(0); vrm.scene.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(vrm.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; vrm.scene.scale.setScalar(sc); vrm.scene.position.y = -bx.min.y * sc;
      AVroot = new THREE.Group(); AVroot.add(vrm.scene); S.add(AVroot);
      /* しゃきっと：まっすぐ立つ姿勢・揺れものの風は弱く・見る人を見る */
      AV = new AoiMotion(vrm, { root: AVroot, reducedMotion: RM, wind: .12, startCalm: 1, posture: 'upright', uprightWeight: .12, faceLight: .55 });
      AV.place(AX(), .05, 0); AV.express('smile', .55, 1e9); try { R.compileAsync && await R.compileAsync(S, cam); } catch (e) { }
    } catch (e) { console.warn('碧の姿を読み込めませんでした', e?.message ?? e); }
  }
  function pick(id) {
    const t = T.find(x => x.id === id); if (!t) return; if (!started) boot();
    btns.forEach((b, i) => b.setAttribute('aria-pressed', T[i].id === id ? 'true' : 'false'));
    cur = t; picked = id; pickT = clock ? clock.getElapsedTime() : 0; say.classList.remove('on');
    const o = tools[id]; if (AV && o) { AV.lookAt(o.g); AV.express('smile', .6, 1e9); }
    if (id === 'touch' && navigator.vibrate) try { navigator.vibrate([12, 40, 12]); } catch (e) { }
    if (id === 'hear') beep(); else clearInterval(beepTimer);
  }
  /* 聴覚：アブラコウモリの FM の声（約 80→45 kHz・数 ms）を、時間 10 倍・高さ 1/10 で（約 8→4.5 kHz・約 40 ms）。押したときだけ鳴る */
  let beepTimer = 0;
  function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; } clearInterval(beepTimer); let n = 0; const one = () => { if (picked !== 'hear' || n++ > 24) { clearInterval(beepTimer); return; } const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(8000, t0); o.frequency.exponentialRampToValueAtTime(4500, t0 + .04); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .004); g.gain.exponentialRampToValueAtTime(.001, t0 + .05); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + .06); const r = rings.find(r => r.userData.t < 0) || rings[0]; r.userData.t = 0; r.position.copy(bat.position); }; setTimeout(() => { one(); beepTimer = setInterval(one, 1000); }, 1500); }
  /* 右手で持つ形（正規化した骨の向き）：上腕は下へ・少し前、前腕は前へ折る */
  const qU = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(-.18, -.9, .32).normalize());
  const qL = (() => { const w = new THREE.Vector3(-.12, .28, 1).normalize(); return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, 0, 0), w.applyQuaternion(qU.clone().invert())); })();
  const qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .15));
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), sc3 = new THREE.Vector3();
  function frame() {
    if (!vis || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    const now = clock.getElapsedTime(), dt0 = Math.min(.05, now - last); last = now; const since = now - pickT;
    for (const t of T) { const on = picked === t.id && since > 1.5 ? 1 : 0; fx[t.id] = (fx[t.id] || 0) + (on - (fx[t.id] || 0)) * Math.min(1, dt0 * 2.4); }
    tw += ((picked === 'time' && since > 1.5 ? .25 : 1) - tw) * Math.min(1, dt0 * 2); const dt = dt0 * tw; wt += dt;
    holdW += ((picked && since > .35 ? 1 : 0) - holdW) * Math.min(1, dt0 * 3.2);
    /* 碧 */
    if (AV) { AV.update(Math.min(dt, 1 / 30), cam, { vrmUpdate: false });
      if (holdW > .001) { const H = vrm.humanoid, u = H.getNormalizedBoneNode('rightUpperArm'), l = H.getNormalizedBoneNode('rightLowerArm'), h = H.getNormalizedBoneNode('rightHand'); const w = THREE.MathUtils.smootherstep(holdW, 0, 1); u && u.quaternion.slerp(qU, w); l && l.quaternion.slerp(qL, w); h && h.quaternion.slerp(qH, w); }
      vrm.update(Math.min(dt, 1 / 30)); AV.afterVrmUpdate(Math.min(dt, 1 / 30));
      if (picked && since > 1.6 && since < 1.7) AV.lookAt({ sight: tmp2.set(.7, 1.5, -2.5).clone(), hear: bat, time: beam, magnet: tmp2.set(.6, 1.0, -1).clone(), oldmap: tmp2.set(.7, 1.45, -2.5).clone() }[picked]);
      if (picked && since > 6 && since < 6.1) AV.lookAt(null); }
    /* 道具：作業台 → 碧の右手へ */
    let hp = null; if (vrm && holdW > .01) { const hb = vrm.humanoid.getRawBoneNode('rightHand'); if (hb) { hb.updateWorldMatrix(true, false); hp = hb.getWorldPosition(tmp).add(tmp2.set(.0, .02, .07)); } }
    for (const t of T) { const o = tools[t.id]; if (!o) continue; const sel = picked === t.id && hp; o.k += ((sel ? 1 : 0) - o.k) * Math.min(1, dt0 * (sel ? 3 : 4));
      const k = THREE.MathUtils.smootherstep(o.k, 0, 1); if (hp && o.k > .001) o.g.position.lerpVectors(o.home, hp, k); else o.g.position.copy(o.home);
      if (o.k > .001) o.g.position.y += Math.sin(k * Math.PI) * .12; o.g.rotation.y = o.ry + (0 - o.ry) * k; o.g.scale.setScalar(1 - .1 * k); }
    /* 視覚：蜂の三色（紫外・青・緑）を見える色へ＝紫外→青、青→緑、緑→赤 */
    const ks = fx.sight || 0; for (const m of env) { const c = m.userData.c, u = m.userData.uv; m.color.setRGB(c.r + (c.g * .95 - c.r) * ks, c.g + (c.b - c.g) * ks, c.b + (u - c.b) * ks); }
    drawWin(ks > .5 ? 'sight' : ['oldmap', 'carve', 'language', 'koyomi', 'role', 'strata'].map(k => (fx[k] || 0) > .5 ? (k === 'language' ? 'lang' : k) : '').find(Boolean) || '');
    { const b = (fx.touch || 0) * 25; for (const m of env) if (m.bumpMap) m.bumpScale = b; }
    /* 塵（時間感覚で遅くなる） */
    { const P = motes.userData.p; for (let i = 0; i < P.length; i++) { const p = P[i]; if (!RM) { p.y += Math.sin(wt * .7 + p.ph) * .0025 * tw - .004 * dt; if (p.y < .3) p.y = 2.2; } m4.compose(tmp2.set(p.x + Math.sin(wt * .5 + p.ph) * .05, p.y, p.z), q.identity(), sc3.copy(one).setScalar(1 + (fx.time || 0) * .8)); motes.setMatrixAt(i, m4); } motes.instanceMatrix.needsUpdate = true; beam.material.opacity = .05 + (fx.time || 0) * .05; }
    /* 聴覚：窓の外のコウモリと声の輪 */
    { const a = fx.hear || 0; bat.userData.btm.opacity = a; bat.visible = a > .01; bat.position.set(.7 + Math.cos(wt * .8) * .55, 1.6 + Math.sin(wt * 1.4) * .12, -2.2); bat.rotation.y = -wt * .8; const f = Math.sin(wt * 18) * .6; bat.userData.wl.rotation.z = f; bat.userData.wr.rotation.z = -f;
      for (const r of rings) { if (r.userData.t < 0) { r.material.opacity = 0; continue; } r.userData.t += dt0; r.scale.setScalar(.05 + r.userData.t * 1.3); r.lookAt(cam.position); r.material.opacity = Math.max(0, .6 * (1 - r.userData.t / 1.4)) * a; if (r.userData.t > 1.4) r.userData.t = -1; } }
    mag.userData.lm.opacity = (fx.magnet || 0) * .75; mag.userData.am.opacity = fx.magnet || 0; mag.visible = (fx.magnet || 0) > .01;
    if (picked && since > 1.8 && !say.classList.contains('on')) caption(cur);
    R.render(S, cam);
  }
  function run() { if (!raf && ready && vis) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } }
  function boot() { if (started) return; started = true; hint(); build(); load().catch(e => console.warn('道具の場面', e)); }
  new IntersectionObserver(x => { x.forEach(k => { vis = k.isIntersecting; if (vis) { boot(); run(); } }); }, { rootMargin: '600px 0px' }).observe(box);
  document.addEventListener('visibilitychange', run);
}
