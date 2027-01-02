/* © mitsulab. 世界を聴く。の共通の殻：画面・光の装置・音の装置・指と鍵の入力・問い（2026-12-24）
   作品（kaikyo／koko／iden）は、この殻から three を受けとり、自分の場を描く。02 世界音楽地図は scene.js のまま。 */
import * as T from '../vendor/three/build/three.module.js';
export { T };
const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const SP = innerWidth < 621 || innerWidth < innerHeight * .8;
export const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
// 読む途中で切れたら、0.2・0.4・0.8・1.6 秒あけて読み直す
export const nando = async (f, n = 4) => { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i >= n) throw e; await new Promise(ok => setTimeout(ok, 200 << i)); } };
const saki = window.__saki || {};   // 頁の頭で取り始めた物（index.html の HAJIME）
const toru = url => nando(async () => { const u = new URL(url, location.href).href, p = saki[u]; delete saki[u]; const a = await (p || fetch(u)); if (!a.ok) throw Error(a.status + ' ' + url); return a.arrayBuffer(); });

// 画の荷ほどきを、絵を描く列の外で済ませる（描く手が止まらない）。向きや色の決めごとを受けとらない古い端末では、これまでどおりに読む
const hodoku = (() => { let n = 0; try { const c = document.createElement('canvas'); c.width = c.height = 1; const o = {}; for (const [a, b] of [['imageOrientation', 'flipY'], ['premultiplyAlpha', 'none'], ['colorSpaceConversion', 'none']]) Object.defineProperty(o, a, { enumerable: true, get() { n++; return b; } }); createImageBitmap(c, o).then(b => b.close(), () => { }); } catch { } return n >= 3; })();
const e_ = async url => { const t = new T.Texture(await createImageBitmap(new Blob([await toru(url)]), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.needsUpdate = true; return t; };

/* ---- 音 ---- */
function sound(W) {
  const AC = window.AudioContext || window.webkitAudioContext, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const off = new OC(1, 1, 44100), wait = {}, live = new Set(), inv = new T.Quaternion(), eye = new T.Vector3(), v = new T.Vector3();
  const o = {
    buf: {}, ctx: null, bus: null,
    load(name, url) { return wait[name] ??= toru(url).then(b => off.decodeAudioData(b)).then(b => o.buf[name] = b); },
    graph() {
      if (o.ctx) return; const c = o.ctx = window.__ac ||= new AC({ latencyHint: 'interactive' });   // 用意の前に押されたら、index.html がその指で起こした物を使う
      o.out = c.createGain(); o.bus = c.createGain(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22;
      o.meter = c.createAnalyser(); o.meter.fftSize = 512; o.bus.connect(comp).connect(o.out).connect(c.destination); o.out.connect(o.meter);
      const [sec, wet] = W.hall || [1, .12], im = c.createBuffer(2, Math.max(1, Math.floor(c.sampleRate * sec)), c.sampleRate);
      for (let k = 0; k < 2; k++) { const a = im.getChannelData(k); let y = 0; for (let i = 0; i < a.length; i++) { const s = i / c.sampleRate; if (s > .012) { y += ((Math.random() * 2 - 1) - y) * .42; a[i] = y * Math.pow(1 - i / a.length, 3.2) * .5; } } }
      o.hall = c.createConvolver(); o.hall.buffer = im; const g = c.createGain(); g.gain.value = wet; o.hall.connect(g).connect(o.bus);
      const ears = c.createPanner(); ears.panningModel = 'HRTF'; ears.connect(o.bus);   // 頭と耳の表を先に読ませる（最初の音が遅れない）
    },
    wake() { o.graph(); if (o.ctx.state !== 'running') return o.ctx.resume().catch(() => {}); },
    put(L) { v.copy(L.pos.isObject3D ? L.pos.getWorldPosition(v) : L.pos).sub(eye).applyQuaternion(inv); const p = L.p; if (p.positionX) { p.positionX.value = v.x; p.positionY.value = v.y; p.positionZ.value = v.z; } else p.setPosition(v.x, v.y, v.z); },
    // 位置につながる入り口。返り値の input へ、自分の音をつなぐ
    node(pos, { ref = 2, roll = 1, lp = 20000 } = {}) {
      const c = o.ctx, p = c.createPanner(), f = c.createBiquadFilter(), input = c.createGain(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .3;
      input.connect(f).connect(p); p.connect(o.bus); p.connect(o.hall); const L = { p, pos, input, filter: f, end() { live.delete(L); setTimeout(() => { p.disconnect(); f.disconnect(); input.disconnect(); }, 60); } }; o.put(L); live.add(L); return L;
    },
    at(pos, name, { when, rate = 1, gain = 1, dur, attack = .004, release = .08, ref, roll, lp } = {}) {
      const b = o.buf[name]; if (!b || !o.ctx) return null; const c = o.ctx, t = Math.max(when ?? 0, c.currentTime + .002), L = o.node(pos, { ref, roll, lp }), s = c.createBufferSource(), g = c.createGain(), d = Math.min(dur ?? 1e9, b.duration / rate - release);
      s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.setValueAtTime(gain, t + Math.max(attack, d)); g.gain.exponentialRampToValueAtTime(1e-4, t + Math.max(attack, d) + release);
      s.connect(g).connect(L.input); s.start(t); s.stop(t + Math.max(attack, d) + release + .02); s.onended = () => { L.end(); once.delete(h); }; const h = { s, g, node: L, stop(f = .03) { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, f); s.stop(c.currentTime + f * 6); } catch { } } }; once.add(h); return h;
    },
    loop(name, pos, { gain = 1, ref, roll, lp, offset = 0, fade = .25 } = {}) {
      const c = o.ctx, L = o.node(pos, { ref, roll, lp }), g = c.createGain(), an = c.createAnalyser(), bin = new Float32Array(1024); an.fftSize = 1024; g.gain.value = 0; g.connect(L.input); g.connect(an); let s = null, on = true, last = 0;
      Promise.resolve(o.buf[name] || wait[name]).then(b => { if (!on || !b) return; s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(c.currentTime, offset % b.duration); g.gain.setTargetAtTime(gain, c.currentTime, fade); }).catch(() => {});
      const h = { node: L, gain(x, tc = .08) { gain = x; if (s) g.gain.setTargetAtTime(x, c.currentTime, tc); }, level() { an.getFloatTimeDomainData(bin); let m = 0; for (const x of bin) m += x * x; m = Math.min(1, Math.sqrt(m / bin.length) * 4); return last += (m - last) * (m > last ? .5 : .12); }, stop(f = .06) { on = false; loops.delete(h); g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, f); setTimeout(() => { try { s?.stop(); } catch { } L.end(); }, f * 6e3); } }; loops.add(h); return h;
    },
    level() { if (!o.meter) return 0; const a = o._m ??= new Float32Array(512); o.meter.getFloatTimeDomainData(a); let m = 0; for (const x of a) m += x * x; return Math.sqrt(m / 512); },
    turn(cam) { cam.getWorldPosition(eye); cam.getWorldQuaternion(inv).invert(); for (const L of live) o.put(L); },
    hush() { for (const h of [...once]) h.stop(); for (const h of [...loops]) h.stop(); once.clear(); }
  }, once = new Set(), loops = new Set(); return o;
}

/* ---- 殻 ---- */
export async function open(W, words) {
  const canvas = $('#ba'), body = document.body, play = $('#kiku'), line = $('#hito'), opts = $('#erabu'), marks = {};
  const r = new T.WebGLRenderer({ canvas, antialias: W.antialias ?? true, powerPreference: 'high-performance', stencil: false }), scene = new T.Scene(), V = SP ? W.view.sp : W.view.pc, cam = new T.PerspectiveCamera(V.fov, 1, W.near ?? .05, W.far ?? 400);
  const oto = sound(W), lim = W.look, look = { yaw: lim?.yaw0 ?? 0, pitch: lim?.pitch0 ?? 0 }, want = { ...look }; let fov = V.fov, fine = SP ? 2 : 1.75, spin = [0, 0];
  const loader = new T.TextureLoader();
  const k = {
    r, scene, cam, oto, look, w: 1, h: 1, playing: false, time: 0, choice: W.choice ?? 0,
    nani(t) { $('#nani').textContent = t || words.desc; },   // 題の下の一行（選んだ物に合わせて替える。空なら元の一行）
    say(t) { if (asking) return; if (line.textContent !== t) line.textContent = t; }, setFov(f) { if (f !== fov) { fov = f; aim(); } }, turnTo(y, p) { want.yaw = y; if (p !== undefined) want.pitch = p; spin = [0, 0]; },
    async tex(url, { srgb = true, repeat = false, aniso = 4, mip = true, soto = false } = {}) { const t = await (soto && hodoku ? e_(url) : nando(() => loader.loadAsync(url))); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(aniso, r.capabilities.getMaxAnisotropy()); if (!mip) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } return t; },
    get: toru, json: async url => JSON.parse(new TextDecoder().decode(await toru(url))), play: start, stop: () => stop(false), end: () => stop(true)
  };
  // ほかの音の景色へ移るとき、index.html から呼ばれる：音をすっと引く・戻す・止める・しまう
  const hiku = (v, s) => { if (oto.ctx && k.playing) { const g = oto.out.gain, n = oto.ctx.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(v, n, s); } };
  window.__ba = { naru: () => k.playing, usui: () => hiku(0, .28), modosu: () => hiku(1, .12), tomeru: () => stop(false), suteru() { document.onkeydown = null; oto.out?.disconnect(); r.dispose(); r.forceContextLoss(); } };
  // 下絵（object-fit:cover）と同じ切り方になる画角
  let opened = false, erabi = -1;   // erabi：用意の前に選ばれた物
  function aim() { const a = k.w / k.h, tan = Math.tan(fov * Math.PI / 360); cam.aspect = a; cam.fov = a > V.ref ? 2 * Math.atan(tan * V.ref / a) * 180 / Math.PI : fov; cam.updateProjectionMatrix(); }
  function fit() { k.w = innerWidth; k.h = innerHeight; r.setPixelRatio(Math.min(devicePixelRatio, fine)); r.setSize(k.w, k.h, false); aim(); if (opened) W.resize?.(k); }

  // 言葉
  $('#dai').textContent = words.title; $('#nani').textContent = words.desc; document.title = words.title + '｜mitsulab'; let asking = false, plain = '';
  const ask = on => { if (on === asking) return; if (on) { plain = line.textContent; asking = true; line.textContent = words.ask; body.classList.remove('sawaru'); } else { asking = false; line.textContent = plain; } body.classList.toggle('toi', on); };
  W.options?.forEach((n, i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { if (!opened) { k.choice = i; mark(); erabi = i; return; } if (asking) ask(false); body.classList.remove('sawaru'); k.choice = i; mark(); W.pick?.(k, i); }; opts.append(b); });
  const mark = () => [...opts.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k.choice)); mark(); k.mark = i => { k.choice = i; mark(); };

  // 聴く・止める
  let t0 = 0, upto = 0, timer = 0;
  const face = () => { if (!opened && window.__haya?.oshita) return; play.querySelector('span').textContent = k.playing ? '止める' : '聴く'; play.setAttribute('aria-pressed', k.playing); body.classList.toggle('hibiki', k.playing); };
  function start() { if (k.playing) return; ask(false); oto.wake(); t0 = oto.ctx.currentTime + .03; upto = 0; k.playing = true; k.time = 0; oto.out.gain.cancelScheduledValues(0); oto.out.gain.setValueAtTime(1, oto.ctx.currentTime); k.t0 = t0; W.play?.(k); step(); clearInterval(timer); timer = setInterval(step, 40); face(); }
  function step() { if (!k.playing) return; const to = Math.max(0, oto.ctx.currentTime - t0) + .15; if (to > upto) { W.tick?.(k, upto, to); upto = to; } }
  function stop(q = true) { if (!k.playing) return; k.playing = false; clearInterval(timer); W.stop?.(k); oto.hush(); k.time = 0; face(); if (q) ask(true); }
  play.onclick = () => !opened ? window.__haya?.() : k.playing ? stop() : start();
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(false); });
  // 音の装置は、指がはじめて触れたときに起こしておく（押してから音までの待ちをなくす）
  for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, e => { if (n !== 'pointerdown' || e.pointerType === 'mouse') oto.wake(); }, { capture: true, passive: true });

  // 指：作品が受けとらなければ、見回し
  const fingers = new Map(), at = (e, s) => ({ x: e.clientX, y: e.clientY, nx: e.clientX / innerWidth * 2 - 1, ny: 1 - e.clientY / innerHeight * 2, id: e.pointerId, touch: e.pointerType !== 'mouse', way: s?.way ?? 0, ms: s ? performance.now() - s.at : 0 });
  canvas.onpointerdown = e => { if (!opened) return; canvas.setPointerCapture(e.pointerId); const s = { x: e.clientX, y: e.clientY, way: 0, at: performance.now(), own: false }; fingers.set(e.pointerId, s); s.own = W.down?.(k, at(e, s)) === true; spin = [0, 0]; if (asking && s.own) ask(false); if (s.own && W.hisomu) body.classList.add('sawaru'); };   // hisomu：触りはじめたら、題をひそめて物だけにする
  canvas.onpointermove = e => { if (!opened) return; const s = fingers.get(e.pointerId); if (s) { const dx = e.clientX - s.x, dy = e.clientY - s.y; s.way += Math.hypot(dx, dy); s.x = e.clientX; s.y = e.clientY; if (!s.own && lim) { const g = 2 * Math.tan(cam.fov * Math.PI / 360) / innerHeight; want.yaw += dx * g; want.pitch += dy * g; spin = [spin[0] * .6 + dx * g * .4, spin[1] * .6 + dy * g * .4]; } } W.move?.(k, at(e, s), !!s); };
  canvas.onlostpointercapture = canvas.onpointerup = canvas.onpointercancel = e => { const s = fingers.get(e.pointerId); if (!s) return; fingers.delete(e.pointerId); const p = at(e, s); W.up?.(k, p);
    if (!s.own && !k.playing && e.type === 'pointerup' && p.way < 9 && p.ms < 500) { spin = [0, 0]; return start(); }   // 景色に触れたら、その場で始まる。引いたときは見回し
    if (!s.own && lim) { want.yaw += clamp(spin[0] * 7, -.7, .7); want.pitch += clamp(spin[1] * 5, -.2, .2); } };
  document.onkeydown = e => { if ($('dialog').open || /^(SELECT|BUTTON|A)$/.test(e.target.tagName) && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; if (e.key === 'ArrowLeft') want.yaw += .16; else if (e.key === 'ArrowRight') want.yaw -= .16; else if (e.key === ' ') { e.preventDefault(); play.click(); } W.key?.(k, e); };
  addEventListener('resize', fit); fit();

  // 毎コマ。重い端末では、描く細かさだけを少しずつ下げる。二度下げても間が縮まないのは、端末が毎秒 30 回に決めているとき（省電力など）なので、効いた所まで細かさを戻し、そのまま描く
  let last = 0, lag = [], half = false, skip = false, begun = 0, mae = 0, muda = 0, kime = false, kiita = fine;
  function pace(d) {
    if (kime || d > 120 || document.hidden || last - begun < 1500) return; lag.push(d); if (lag.length < 48) return;
    lag.sort((a, b) => a - b); const m = lag[30], hayai = lag[4], mada = fine > 1.05 && r.getPixelRatio() > 1; lag = [];
    if (mae) { if (m > mae * .93) muda++; else { muda = 0; kiita = fine; } }
    if (m < 21) mae = 0;
    else if (muda < 2 && mada) { mae = m; fine = Math.max(1, Math.min(fine, devicePixelRatio) * .82); fit(); }
    else { kime = true; half = m > 26 && hayai < 21; if (muda) { fine = kiita; fit(); } }
  }
  function frame(t) {
    if (window.__owari) return; requestAnimationFrame(frame); if (window.__yasumi) { last = t; return; } if (half && (skip = !skip)) return; const d = t - last; last = t; if (!half) pace(d); const dt = Math.min(.1, d / 1000), e = 1 - Math.exp(-dt * 11);
    if (lim) { want.yaw = clamp(want.yaw, ...lim.yaw); want.pitch = clamp(want.pitch, ...lim.pitch); look.yaw += (want.yaw - look.yaw) * e; look.pitch += (want.pitch - look.pitch) * e; }
    if (k.playing) k.time = window.__listen.freeze ?? Math.max(0, oto.ctx.currentTime - t0); else if (window.__listen.freeze !== undefined) k.time = window.__listen.freeze;
    W.frame(k, t / 1000, dt); if (oto.ctx) oto.turn(cam);
  }
  window.__listen = { k, W, marks, ready: false }; marks.kara = performance.now(); face(); await new Promise(ok => setTimeout(ok));   // 光の装置ができたら、作品の支度の前に一度、画面へ手を返す
  await W.init(k);   // だめなら index.html が、一度だけ自動で開き直す
  if (window.__owari) return window.__ba.suteru();
  opened = true; if (erabi > 0) opts.children[erabi].click(); begun = last = performance.now(); W.frame(k, last / 1000, .016); requestAnimationFrame(frame); play.disabled = false; if (window.__haya?.oshita) start(); window.__haya = null;
  requestAnimationFrame(() => requestAnimationFrame(() => { body.classList.add('hiraita'); marks.ready = performance.now(); window.__listen.ready = true; window.__tsuita?.(); setTimeout(() => $('#shita')?.remove(), 900); }));
  (window.requestIdleCallback || (f => setTimeout(f, 80)))(() => oto.graph());
}
