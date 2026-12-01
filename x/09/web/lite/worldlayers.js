/* Qualiaverse 共通：世界そのものに重なる層（kit/worldlayers.js・2026-10-28 晩 本人「Qualia のレイヤーを画面左に配置するのではなく、世界自体にレイヤーとして重ね合わせて。ミクロとマクロの Qualia、関係性の Qualia もレイヤ化」）
   大宮・川越・渋谷はこのファイルを写して使う（場所ごとに直さない）。画面の枠や一覧は使わない。
   ・関係の層：同じ資料（出典の一つ目）でつながる印どうしを、景色の中の細い線で結ぶ。近く（45 m）だけ・ごく淡く。碧が語っている印の線だけ少し明るく。
   ・ミクロ⇄マクロの層：足もとを見下ろしてしばらくいると、近くの「小さなもの」（土・苔・葉・根・樹皮など）の印を碧が語り、足もとに細かな粒の輪がひらく。
     見上げてしばらくいると、「大きなもの」（台地・低地・流域・地形・標高・川の流れなど）の印を碧が語り、まわりに大きな等高の輪がひろがる。
   中身は各アプリの印のデータ（出典つき）だけを使う。新しい事実は作らない。
   使い方：const WL = makeWorldLayers(THREE, scene, { marks: () => [...], pitch: () => CAM.pitch, narrate: L => ..., color: L => "#hex", busy: () => bool, active: () => bool, ground: (x,z) => y });
           毎こま WL.update(dt, camera)／語るとき WL.focus(L)・WL.related(L) → { M, d } か null */
const QA = typeof location !== "undefined" && /[?&]qa=1/.test(location.search);
const MICRO = /土|苔|コケ|葉|根|樹皮|幹の肌|菌|粒|砂|小石|虫|種子|実|花|芽|細胞|団粒|落ち葉|石の肌|瓦|漆喰|木目|石畳|敷石|舗石|苔むし/;
const MACRO = /台地|低地|流域|地形|標高|谷|尾根|川の流れ|水系|扇状地|段丘|メートル高|海抜|地質|関東平野|武蔵野|荒川|入間川|新河岸川|渋谷川|古川|宇田川/;
export function makeWorldLayers(THREE, scene, opt) {
  const R = opt.radius ?? 45, said = new Set();
  // 関係の線
  const geo = new THREE.BufferGeometry(), MAXS = 160, pos = new Float32Array(MAXS * 6), col = new Float32Array(MAXS * 6);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false; lines.renderOrder = 0; scene.add(lines);   /* 11-11 採点 P2「碧の前を横切る細い線」：関係の線は碧より先に描く（碧の衣の上に重ねない） */
  // ミクロの粒の輪・マクロの等高の輪
  const pg = new THREE.BufferGeometry(), PN = 900, pp = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) { const a = Math.random() * Math.PI * 2, r = .35 + Math.sqrt(Math.random()) * 2.4; pp[i * 3] = Math.cos(a) * r; pp[i * 3 + 1] = .12 + Math.random() * .06; pp[i * 3 + 2] = Math.sin(a) * r; }
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.35, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); return t; })();
  const micro = new THREE.Points(pg, new THREE.PointsMaterial({ map: dot, color: "#d8f0e2", size: .022, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }));
  micro.visible = false; micro.renderOrder = 4; micro.frustumCulled = false; scene.add(micro);
  const macro = new THREE.Group(); macro.visible = false; scene.add(macro);
  for (const r of [30, 60, 100, 150]) { const g = new THREE.RingGeometry(r - .08, r + .08, 160); g.rotateX(-Math.PI / 2); macro.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#bfe3ee", transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false }))); }
  // 見上げたときの手がかり：頭の上 40 m に、半径 60・120 m の淡い輪（地面の大きな輪と同じ中心）
  const skyR = new THREE.Group(); skyR.visible = false; scene.add(skyR);
  for (const r of [60, 120]) { const g = new THREE.RingGeometry(r - .25, r + .25, 160); g.rotateX(Math.PI / 2); skyR.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#d6eef6", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }))); }
  let pending = null, quiet = 0, asked = -1e9, clock = 0;   // 無音が続いたら、碧が次の印への問いを短く置く（opt.ask・opt.speaking）
  // 五感＋X 感の帯（10-29 夜 本人「空高くではなく、身体スケールの高さで。互いに重なり合って、絡まり合って、それぞれの感覚が共感覚的に存在するイメージ」）
  // 地面から 0.3〜3 m、歩く人のまわりを巡る薄い布の帯。斜め・ねじれ・うねりで互いにくぐり、重なる所は色が足し合わさって混ざる。
  // opt.senses() → { see, hear, touch, x }（0〜1）。近い印の層の帯ほど濃く、少し寄ってくる。pulse(k) で、音のセッションの旋律・一歩の刻みに帯が光り波打つ。
  const AUR = [];
  if (opt.senses) { const SC = opt.senseColors || { see: "#a59fc3", hear: "#7d8fc4", touch: "#d6c09b", x: "#c9a8ff" };
    const P = { see: [3.6, 1.9, .55, 2, 0, 1.5, .0], hear: [4.2, 1.5, .7, 3, 1.7, -1, 1.3], touch: [3.2, .75, .4, 2, 3.4, 2, 2.6], x: [4.8, 2.3, .8, 1, 4.9, -1.5, 3.9] };   // 半径・高さ・上下のうねり・うねりの数・位相・ねじれの数・傾き
    const NS = 220;
    for (const k of ["see", "hear", "touch", "x"]) { const [R0, H0, A0, KM, PH, TW, TL] = P[k];
      const pos = new Float32Array((NS + 1) * 2 * 3), uv = new Float32Array((NS + 1) * 2 * 2), idx = [];
      for (let i = 0; i <= NS; i++) { for (let j = 0; j < 2; j++) { uv[(i * 2 + j) * 2] = i / NS; uv[(i * 2 + j) * 2 + 1] = j; } if (i < NS) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
      const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(SC[k]) }, uA: { value: 0 }, uP: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false, blending: THREE.AdditiveBlending,
        vertexShader: "varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform float uT; uniform vec3 uC; uniform float uA; uniform float uP; varying vec2 vU; varying float vD; void main(){ float edge = smoothstep(0.,.5,vU.y)*(1.-smoothstep(.5,1.,vU.y)); float fib = .85+.15*sin(vU.y*9.+vU.x*40.+uT*.6); float w = .55+.45*sin(vU.x*6.2832*3.+uT*.4); float near = smoothstep(1.4,3.2,vD); float pul = uP*exp(-pow(fract(vU.x*2.-uT*.25)-.5,2.)*18.); gl_FragColor = vec4(uC*(1.+pul*1.6), uA*edge*fib*w*near*(1.+pul*1.2)); }" });
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.visible = false; scene.add(mesh);
      AUR.push({ k, mesh, m, pos, a: 0, p: 0, R0, H0, A0, KM, PH, TW, TL, rot: PH }); } }
  function ribbon(A, t) {   // 帯の形を毎こま少しずつ動かす（ゆっくり巡る・うねる・ねじれる）
    const { pos, R0, H0, A0, KM, PH, TW, TL } = A, R = R0 * (1 - .22 * A.a), W = .45 + .2 * A.a, wob = A.p * .25;
    for (let i = 0; i <= NS_; i++) { const s = i / NS_, th = s * Math.PI * 2;
      const r = R + .55 * Math.sin(th * 2 + PH + t * .07), y = H0 + A0 * Math.sin(th * KM + PH + t * .11) + .35 * Math.sin(th + TL) + wob * Math.sin(th * 9 - t * 6),
        cx = Math.sin(th) * r, cz = Math.cos(th) * r, tau = th * TW * .5 + t * .05 + PH,   // 帯の幅の向き：上下と外向きのあいだでねじれる
        ux = Math.sin(th) * Math.sin(tau), uy = Math.cos(tau), uz = Math.cos(th) * Math.sin(tau);
      for (let j = 0; j < 2; j++) { const h = (j - .5) * W, q = (i * 2 + j) * 3; pos[q] = cx + ux * h; pos[q + 1] = Math.max(.25, y + uy * h); pos[q + 2] = cz + uz * h; } }
    A.mesh.geometry.attributes.position.needsUpdate = true;
  }
  const NS_ = 220;
  // pending＝関係の線の先：歩いて近づくと、碧が「さっきの話の続き」として語る
  let pairs = [], built = 0, focusL = null, hold = 0, mode = 0, mk = 0, Mk = 0;
  const GENERIC = /国土地理院|標高タイル|OpenStreetMap|iNaturalist|GBIF|PLATEAU|地理院地図|mitsulab が組んだ/;   // 10-29：多くの印が共有する一般の資料（標高・地図・生きものの記録の集まり）では結ばない
  const key = L => { const t = (typeof (L.o.src || [])[0] === "string" ? L.o.src[0] : (L.o.src || [])[0]?.t) || null; return t && !GENERIC.test(t) ? t : null; };   // 同じ資料（出典の一つ目）に書かれた印どうしだけを結ぶ（話題が近いだけでは結ばない）
  function rebuild(cam) {
    const ms = opt.marks().filter(L => L.o && Math.hypot(L.o.x - cam.position.x, L.o.z - cam.position.z) < R + 25), by = new Map();
    for (const L of ms) { const k = key(L); if (!k) continue; (by.get(k) || by.set(k, []).get(k)).push(L); }
    pairs = [];
    for (const g of by.values()) { if (g.length < 2) continue; g.sort((a, b) => a.o.x - b.o.x);
      for (let i = 0; i < g.length && pairs.length < MAXS; i++) { let best = null, bd = 1e9; for (let j = 0; j < g.length; j++) { if (i === j) continue; const d = Math.hypot(g[i].o.x - g[j].o.x, g[i].o.z - g[j].o.z); if (d > 4 && d < 70 && d < bd) { bd = d; best = g[j]; } }
        if (best && !pairs.some(p => (p[0] === best && p[1] === g[i]))) pairs.push([g[i], best]); } }
  }
  const _c = new THREE.Color(), _p = new THREE.Vector3();
  const yOf = L => (L.glyph ? L.glyph.getWorldPosition(_p).y : (opt.ground ? opt.ground(L.o.x, L.o.z) + 2 : (L.o.y || 0) + 2)) - .6;
  return {
    get lines() { return lines; },
    pulse(k, v = 1) { for (const A of AUR) if (A.k === k) A.p = Math.min(1.2, A.p + v); },
    get aurora() { return AUR.map(A => [A.k, +A.a.toFixed(2), A.mesh.visible]); },
    focus(L) { focusL = L; },
    follow(L, M) { pending = M ? { L, M } : null; },
    related(L) { const k = key(L); if (!k) return null; let best = null, bd = 1e9;
      for (const M of opt.marks()) { if (M === L || key(M) !== k || (opt.skip && opt.skip(M))) continue;   /* 数や割合の豆知識の印へは誘わない */ const d = Math.hypot(M.o.x - L.o.x, M.o.z - L.o.z); if (d > 8 && d < 160 && d < bd) { bd = d; best = M; } }
      return best ? { M: best, d: bd } : null; },
    update(dt, cam) {
      { const n = performance.now(); dt = Math.min(1, this._n ? (n - this._n) / 1000 : dt); this._n = n; }   // 10-29：静けさ・見下ろす時間は実時間で数える（こまが重いと数がゆっくり進み、問いが 20 秒以上出なかった）
      const on = opt.active();
      lines.visible = on; if (!on) { micro.visible = macro.visible = false; return; }
      if ((built -= dt) <= 0) { built = .6; rebuild(cam); }
      let n = 0;
      for (const [a, b] of pairs) { if (n >= MAXS) break; const f = a === focusL || b === focusL, da = Math.hypot(a.o.x - cam.position.x, a.o.z - cam.position.z), fade = Math.max(0, 1 - da / R);
        if (!f && fade <= 0) continue; const k = f ? .9 : .07 * fade * fade;   /* 11-11 語っていない関係の線は、ごく淡く（路面を横切る一本の白い線に見えた） */ _c.set(opt.color(a)).multiplyScalar(k);
        pos.set([a.o.x, yOf(a), a.o.z, b.o.x, yOf(b), b.o.z], n * 6); col.set([_c.r, _c.g, _c.b, _c.r, _c.g, _c.b], n * 6); n++; }
      geo.setDrawRange(0, n * 2); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      // 見下ろす・見上げる
      const p = opt.pitch(), want = p < -.6 ? -1 : p > .48 ? 1 : 0;
      if (want !== mode) { mode = want; hold = 0; document.body.dataset.wl = mode < 0 ? "micro" : mode > 0 ? "macro" : "eye"; } else hold += dt;   // 体の向き（見下ろす・見上げる）を body に書く（画面の部品の出し分けと確かめに使う）
      if (mode && hold > 1.3 && !opt.busy()) { hold = -8;   // 一度語ったら、続けて見ていても 8 秒は次を語らない
        const re = mode < 0 ? MICRO : MACRO, lim = mode < 0 ? 90 : 200; let best = null, bd = 1e9;   // 小さなものは 90 m まで探す（25 m より先なら「少し先の」と言う）
        for (const L of opt.marks()) { if (said.has(L)) continue; const t = (L.o.title || "") + (L.o.lines || []).map(l => l.t || "").join(""); if (!re.test(t)) continue; const d = Math.hypot(L.o.x - cam.position.x, L.o.z - cam.position.z); if (d < lim && d < bd) { bd = d; best = L; } }
        if (best) { said.add(best); opt.narrate(best, mode < 0 ? (bd > 25 ? "micro-far" : "micro") : "macro"); } }
      mk += ((mode < 0 && hold > .4 ? 1 : 0) - mk) * Math.min(1, dt * 2.2); { const w = mode > 0 && hold > .4 ? 1 : 0; Mk += (w - Mk) * Math.min(1, dt * (w > Mk ? 1.6 : .22)); }   // 見下ろしたあとも、しばらく大きな輪が残る
      if (hold < 0 && mode) { if (mode < 0) mk = Math.max(mk, .9); else Mk = Math.max(Mk, .9); }
      const gy = opt.ground ? opt.ground(cam.position.x, cam.position.z) : cam.position.y - 1.6;
      micro.visible = mk > .02; if (micro.visible) { micro.position.set(cam.position.x, gy, cam.position.z); micro.material.opacity = .7 * mk; micro.rotation.y += dt * .05; }
      skyR.visible = Mk > .02; if (skyR.visible) { skyR.position.set(cam.position.x, gy + 40, cam.position.z); skyR.children.forEach((m, i) => { m.material.opacity = .16 * Mk * (1 - i * .3); }); }
      clock += dt; if (opt.speaking && opt.ask) { if (opt.speaking() || opt.busy()) quiet = 0; else quiet += dt; if (QA && (clock * 2 | 0) !== (((clock - dt) * 2) | 0)) document.body.dataset.wlq = (opt.speaking() ? "s" : opt.busy() ? "b" : "q") + (quiet | 0) + "/" + (asked < 0 ? 0 : (clock - asked) | 0);   /* 確かめ用：いまの静けさ（?qa=1 のときだけ） */ const qf = asked < 0 ? 8 : (opt.quietFor ? opt.quietFor() : 14); if (quiet > qf && clock - asked > Math.max(18, qf * 1.6)) {   /* 次の印までの距離と歩く速さで、問いを置くまでの間を変える */   /* 最初の静かな間は 8 秒で（見下ろす／見上げるの知らせ） */ asked = clock; quiet = 0; opt.ask(); } }
      if (pending && !opt.busy() && quiet > 4 && clock - (this._contT || -99) > 40) { this._contT = clock;   /* 10-29：続きは、ほかの語りが終わってから */ const M = pending.M, d = Math.hypot(M.o.x - cam.position.x, M.o.z - cam.position.z); if (d < 10) { const L = pending.L; pending = null; said.add(M); opt.narrate(M, "cont", L); } }
      if (AUR.length) { const sv = opt.senses(), gy0 = opt.ground ? opt.ground(cam.position.x, cam.position.z) : cam.position.y - 1.6; this._bt = (this._bt || 0) + dt;
        for (const A of AUR) { A.a += ((A.k === "x" ? 0 : .28) + .72 * Math.min(1, (sv[A.k] || 0) * 2.2) - A.a) * Math.min(1, dt * .6); A.p *= Math.pow(.18, dt); A.m.uniforms.uA.value = .6 * A.a;   /* 視・聴・触はいつも淡く身のまわりに・X 感は印が近いときだけ */ A.m.uniforms.uP.value = A.p; A.m.uniforms.uT.value = clock; A.mesh.visible = A.a > .03 && !opt.noAur;   /* 11-03 大宮 opt.noAur：色の帯はやめた（依代の低い目で空に紫と水色の帯として見えていた） */
          if (A.mesh.visible && (this._bt > .033 || A.p > .05)) ribbon(A, clock);   // 形は 30 こま/秒で動かせば足りる（重くしない）
          A.rot += dt * (.035 + .02 * A.a); A.mesh.rotation.y = A.rot; A.mesh.position.set(cam.position.x, gy0, cam.position.z); }
        if (this._bt > .033) this._bt = 0; }
      macro.visible = Mk > .02; if (macro.visible) { macro.position.set(cam.position.x, gy + .1, cam.position.z); macro.children.forEach((m, i) => { m.material.opacity = .22 * Mk * (1 - i * .18); m.scale.setScalar(.92 + .08 * Mk); }); }
    },
  };
}
