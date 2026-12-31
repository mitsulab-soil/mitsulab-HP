/* 町の全体版（x/09・x/12・x/14）の描き方の待ち合わせ。2026-12-31
   開いた直後に画面が数百ミリ秒から数秒止まっていたのは、組み立て中のシェーダを描こうとして、組み上がるまで主の処理を待たせていたため。
   組み上がっていない物は、そのコマでは描かずに次へ回す（写実の質感・形・数は変えない）。組み上がったら、そのまま現れる。
   使い方：描く道具と場面を作った直後に globalThis.machiKumi?.(renderer, scene)。?kumi=0 で前の動きにもどる。 */
globalThis.machiKumi = (R, scene) => {
  if (/[?&]kumi=0/.test(location.search) || (/^\/x\/12\//.test(location.pathname) && innerWidth > 760) /* 川越の PC は、降りる時の止まりが長くなったので前の動きのまま */ || !R.extensions.has("KHR_parallel_shader_compile") || !R.info.programs) return null;
  if (!/[?&](dbg|shadercheck)/.test(location.search)) R.debug.checkShaderErrors = false;   // 組み上がりの点検の読み返しも、主の処理を待たせる
  document.documentElement.classList.add("kumi");
  const MATSU = { matsu: 1 }, seen = new WeakSet(), K = { skipped: 0, blocked: 0, frame: 0, shown: false, log: [] }, drawn = new WeakMap();
  let on = false, cam = null, spent = 0, fresh = 0, kumu = 0, quota = 3, last = 0, cur = null, saw = null;
  const patch = p => {
    if (!p || p.__kumi) return; p.__kumi = 1;
    const orig = p.getUniforms, ready = p.isReady; let done = false, asked = -1, yes = false, at = -1e9;
    p.isReady = () => { if (yes) return true; const n = performance.now(); if (n - at < 32) return false; at = n; return yes = !!ready.call(p); };   // たずねるだけでも描画の側との往復になる。1 つにつき 32 ミリ秒に一度まで
    p.getUniforms = function () {
      if (done) return orig.call(p);
      if (on) {
        if (drawn.get(cur)?.has(saw)) K.blocked++;                       // もう見えている物は消さない（待って描く）
        else {
          if (asked === K.frame || (!/^kobit/.test(cur.name + saw.name) && (fresh >= quota || spent > 7))) throw MATSU;   // 初めて使う描き方は、一コマに少しずつ（最初の一描きは描画の側で用意が要る）
          asked = K.frame; if (!p.isReady()) throw MATSU;
        }
      }
      const t = performance.now(), v = orig.call(p); done = true; fresh++; spent += performance.now() - t; if (K.log.length < 60 && performance.now() - t > 40) K.log.push([Math.round(t), Math.round(performance.now() - t), on, yes, cur?.name, saw?.name || saw?.type, p.cacheKey.slice(-70)]); return v;
    };
  };
  const list = R.info.programs, push = list.push; list.forEach(patch);
  list.push = function (...a) { a.forEach(patch); return push.apply(this, a); };
  /* 先に組むとき、場面を渡し忘れると、霧も光もない別の描き方を余分に組んでしまう。場面を補う */
  const compile = R.compile;
  R.compile = function (o, c, t = null) { return compile.call(this, o, c, t || (o.isScene ? null : scene)); };
  const render = R.render, direct = R.renderBufferDirect;
  /* もう見えている材質の描き方が変わるとき（歩きはじめに石畳や樹皮の肌を足すなど）は、前の描き方で見せたまま裏で組み、組み上がってから入れかえる。
     前は、10 ほどの大きな材質を一コマで待ち、0.6〜2 秒止まっていた */
  const kae = new Map();
  const kaeru = c => {
    let n = 0;
    for (const [m, k] of kae) {
      if (k.prog || n >= 2) continue; n++;
      const q = R.properties.get(m), mae = { ...q }, o = Object.create(k.o, { material: { value: m }, children: { value: [] } });
      try {
        R.compile(o, c, scene); k.prog = q.currentProgram; k.uniforms = q.uniforms;
        if (k.prog === mae.currentProgram) kae.delete(m); else Object.assign(q, mae);
      } catch { kae.delete(m); q.__version = -1; }
    }
  };
  const mieteru = (o, m) => {
    const q = R.properties.get(m), k = kae.get(m);
    if (k) {
      if (k.ver !== m.version) { k.ver = m.version; k.prog = null; k.o = o; q.__version = m.version; }
      else if (k.prog && fresh < quota && k.prog.isReady()) { kae.delete(m); q.uniforms = k.uniforms; q.__version = -1; }
    } else if (q.__version !== undefined && q.__version !== m.version && !m.transparent && drawn.get(o)?.has(m)) { kae.set(m, { ver: m.version, prog: null, o }); q.__version = m.version; K.kae = (K.kae || 0) + 1; }
  };
  /* 形（頂点）を送るのも、一コマに 1.5 MB ほどずつ。まだ送っていない大きな形は、そのコマだけ外しておく（元の状態はすぐ戻す） */
  const okutta = new WeakSet(), matase = []; let nokori = 0;
  const omosa = g => { let n = g.index ? g.index.array.byteLength : 0; for (const k in g.attributes) { const a = g.attributes[k]; n += (a.array || a.data?.array)?.byteLength || 0; } return n; };
  const nozoku = (o, L) => {
    if (o.visible === false) return;
    const g = o.geometry;
    if (g && g.attributes && !okutta.has(g) && o.layers.test(L)) {
      const n = omosa(g);
      if (n < 20000 || nokori > 0) { okutta.add(g); if (n >= 20000) nokori -= n; } else { matase.push(o, o.layers.mask); o.layers.mask = 0; }
    }
    for (const c of o.children) nozoku(c, L);
  };
  R.render = function (s, c) {
    const was = [on, cam, cur, saw], t = R.getRenderTarget(), main = s === scene && (!t || t.isXRRenderTarget === true);
    const n1 = last, n0 = performance.now(); on = main; cam = c; if (main) { const n = performance.now(); quota = n - last > 60 ? 1 : 3; last = n; K.frame++; spent = fresh = kumu = 0; K.skipped = 0; }
    if (main && !matase.length) { nokori = n0 - n1 > 60 ? 8e5 : 15e5; nozoku(s, c.layers); K.matase = matase.length / 2; }
    if (main && !K.kobit && K.frame % 20 === 0 && !K.skipped0) {   // 案内のこびっとは、降りた瞬間に影だけにならないよう、地図のあいだに組んでおく
      const k = scene.getObjectByName("kobit-guide") || scene.getObjectByName("kobit");
      if (k) { K.kobit = 1; const v = k.visible; try { k.visible = true; R.compileAsync(k, c, scene).catch(() => {}); } catch { } k.visible = v; }
    }
    if (main && kae.size) { on = false; kaeru(c); on = true; }
    try { return render.call(this, s, c); }
    finally { if (main) { K.skipped0 = K.skipped; } if (main) { for (let i = 0; i < matase.length; i += 2) matase[i].layers.mask = matase[i + 1]; matase.length = 0; } [on, cam, cur, saw] = was; if (main && !K.shown && K.frame > 1 && K.ok?.()) { K.shown = true; document.documentElement.classList.add("machi-mieta"); } }
  };
  R.renderBufferDirect = function (c, s, g, m, o, gr) {
    if (!on || c !== cam) return direct.call(this, c, s, g, m, o, gr);
    cur = o; saw = m;
    mieteru(o, m);
    if (!R.properties.get(m).currentProgram) { if (kumu >= 4) { K.skipped++; return; } kumu++; }   // 新しく組みはじめるのも、一コマに 4 つまで
    try { direct.call(this, c, s, g, m, o, gr); let d = drawn.get(o); if (!d) drawn.set(o, d = new WeakSet()); d.add(m); seen.add(m); }
    catch (e) { if (e !== MATSU) throw e; K.skipped++; }
  };
  /* はじめの静止画は、地図の写真まで 3D で描けてから下げる（先に下げると、真っ黒や格子だけの地図が見えていた）。長くても 9 秒 */
  K.ok = () => { const q = window.__qw, f = q?.farGM; return !!(q?.ready && f && seen.has(f) && f.userData.gf?.gfOn.value === 1 && K.skipped < 3 && !K.matase); };
  setTimeout(() => document.documentElement.classList.add("machi-mieta"), 9000);
  return K;
};
