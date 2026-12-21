import {resonance} from './resonance.js';
let trace; const motion78=matchMedia("(prefers-reduced-motion: reduce)");
/* 音のありか ── 操作と進み。音のするほうを向くと、そこだけ見えてくる */
import * as THREE from "three";
import { Sound, FILES, prepare, warm } from "./sound.js";
import { buildWorld, ground, streamX, WATER_Y } from "./world.js";
const $ = s => document.querySelector(s), V3 = THREE.Vector3, touch = matchMedia("(pointer:coarse)").matches || innerWidth < 760, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const T0 = performance.now(), W = buildWorld($("#c"), touch), cam = W.camera;

// 音源：位置・大きさ・見つけたときの一言
const koiAt = [streamX(1.6) + .3, WATER_Y, 1.6], S = {
  suzumushi: { n: "スズムシ", p: [1.32, W.suzu.position.y + .01, -1.98], c: "#7fe0b4", t: "二枚のはねを、こすり合わせている", size: .22, zoom: 7, a: { gain: 1.5, ref: .8, send: .16 } },
  ogawa: { n: "小川", p: [streamX(-2.2) + .5, WATER_Y, -2.2], c: "#78d6ec", t: "たくさんの泡が、ふるえている音", size: 1.5, zoom: 1.25, a: { gain: 1.05, ref: 1.2, send: .12, inWater: 1 } },
  kaze: { n: "葉をわたる風", p: [-14, 7, -4], c: "#7fe0b4", t: "木から木へ、移っていく", size: 3.4, zoom: 1, a: { gain: 2.6, ref: 2, send: .3 } },
  nezumi: { n: "アカネズミ", p: [1, 0, 3.7], c: "#f4aa96", t: "落ち葉をふむ、小さな足", size: .3, zoom: 6, a: { gain: .75, ref: .8, send: .12 } },
  shika: { n: "雄のシカ", p: [17.4, 1.35, -4.6], c: "#f4aa96", t: "秋だけの声。響きの多さで、遠いと分かる", size: 2.6, zoom: 2.3, a: { gain: 3.4, ref: 3, send: 1.7 } },
  kane: { n: "寺の鐘", p: [-150, 14, 258], c: "#f2cf8c", t: "高い音は森に吸われ、低い音が届く", size: 40, zoom: 1.1, a: { gain: 26, ref: 6, send: .9 } },
  koi: { n: "コイのはね", p: koiAt, c: "#78d6ec", t: "この音、水の中ではどう聞こえる？", size: 1, zoom: 1.5, a: { gain: 1.8, ref: 1.1, send: .5, inWater: 1 } },
  donguri: { n: "どんぐり", p: [.9, 0, 1.5], c: "#f2cf8c", t: "ネズミは、これを待っている", size: .45, zoom: 2.2, a: { gain: 1.9, ref: .8, send: .4, inWater: .0 } },
  ka: { n: "蚊", p: [0, -50, 0], c: "#b4a2ff", t: "近い音ほど、左右の耳の差が大きい", size: .3, zoom: 1, a: { gain: .16, ref: .3, send: .02 } },
};
S.nezumi.p[1] = ground(1, 3.7) + .03; S.donguri.p[1] = ground(.9, 1.5) + .02;
const IDS = Object.keys(S), BODY = {
  hito: { at: [0, ground(0, 0) + 1.55, 0], pitch: 0 },
  fukurou: { at: [1.35, 5.3, .25], pitch: -.42, line: ["枝の上", "小さな足音は、どのあたり？"] },
  koi: { at: [streamX(-.6), WATER_Y - .42, -.6], pitch: .1, yaw: .27, line: ["水の中", "音は、どちらから？"], later: "水は、音を空気の約 4 倍の速さで伝える。人の耳だと、向きが分かりにくくなる。" },
};
let body = "hito", snd, started = false, yaw = -.08, pitch = 0, tyaw = yaw, tpitch = 0, found = new Set(), cur = null, dwell = 0, lastFind = 0, t = 0, done = false, sayT, laterT, dark = false;
const played = {}; for (const i of IDS) played[i] = -99;

// 音を先に読み、押す前に開いておく（押してすぐ鳴るように）
const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100), bufs = {};
const ready = Promise.all(FILES.map(async f => { const r = await fetch(`snd/${f}.m4a`); if (!r.ok) throw Error(f); bufs[f] = await oc.decodeAudioData(await r.arrayBuffer()); })).then(() => { prepare(oc, bufs); return warm(); });

function say(b, i, s, ms = 5200) { const e = $("#say"); e.innerHTML = ""; for (const [k, v] of [["b", b], ["i", i], ["span", s]]) if (v) { const n = document.createElement(k); n.textContent = v; e.append(n); } e.classList.add("on"); clearTimeout(sayT); if (ms) sayT = setTimeout(() => e.classList.remove("on"), ms); }
const dist = d => d > 100 ? `およそ ${Math.round(d / 50) * 50} m` : d < 1 ? "耳のそば" : d < 10 ? `${d.toFixed(1)} m` : `${Math.round(d)} m`;

// 音の出口は開くのに時間がかかる端末があるので、先に用意しておき、押したときに鳴らし始める
let actx; const mk = () => actx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" }); ready.then(() => { if (!started) { mk(); (window.requestIdleCallback || setTimeout)(() => { if (!started) pre = graph(actx); }); } }).catch(() => {});
// 音のつなぎは押す前に組んでおく。押したら、時計を動かして音量を上げるだけ
let pre; function graph(ctx) {
  const g = new Sound(ctx); g.buf = bufs; for (const i of IDS) { g.add(i, S[i].a); g.place(i, ...S[i].p); }
  g.add("suzu2", { gain: .8, ref: 1, send: .5 }); g.place("suzu2", 13, .2, 9); g.add("suzu3", { gain: .7, ref: 1, send: .5 }); g.place("suzu3", -13, .2, -12); g.add("ogawa2", { gain: .8, ref: 1.2, send: .3, inWater: 1 }); g.place("ogawa2", streamX(9), WATER_Y, 9);
  g.loop("suzumushi", "suzumushi"); g.loop("suzu2", "suzumushi", 5, .97); g.loop("suzu3", "suzumushi", 9, 1.02); g.loop("ogawa", "ogawa"); g.loop("ogawa2", "ogawa", 7, .93); g.loop("kaze", "konoha"); g.loop("ka", "ka");
  if (!motion78.matches) trace = resonance(W.scene, g, S); return g;
}
async function start() {
  if (started) return; started = true; const t0 = performance.now(), ctx = actx || mk(); const st = window.__steps = {}; const lap = n => st[n] = Math.round(performance.now() - t0); lap("ctx"); ctx.resume();
  $("#intro").classList.add("off"); $("header").hidden = $("footer").hidden = false; $("#cnt").textContent = `0 / ${IDS.length}`;
  try { await ready; } catch { started = false; $("#intro").classList.remove("off"); $("#go").textContent = "もう一度"; return; }
  snd = window.__snd = pre || graph(ctx); lap("graph");
  snd.volume(.22, .02); setTimeout(() => snd.volume(.8, .5), 140); /* 小さな音はすぐ届け、そこからゆっくり大きく */ window.__press = performance.now() - t0; t0ev = t; nextEv = { nezumi: t + 7, shika: t + 13, kane: t + 20, koi: t + 10, donguri: t + 16, ka: t + 27 };
  setTimeout(() => { if (!found.size) say("", "", touch ? "なぞって、音のするほうを向く" : "ドラッグで、音のするほうを向く", 6500); }, 900); $("#c").focus({ preventScroll: true });
}
let nextEv = {}, t0ev = 0, kaT = -1, kaDur = 9, mouseHop = 0, drop = null; const rand = (a, b) => a + Math.random() * (b - a);

// できごと：鳴る時刻は不ぞろい。音と見えるものは同じ時刻に起こす
function events(dt) {
  const go = (id, a, b) => { if (t < nextEv[id]) return false; nextEv[id] = t + rand(a, b); return true; };
  if (go("nezumi", 2.2, 4.6)) { mouseHop = 1; const n = 3 + Math.floor(Math.random() * 4); let w = 0; const a = Math.random() * 6.28, q = [1 + Math.cos(a) * .45, 0, 3.7 + Math.sin(a) * .45]; S.nezumi.from = [...S.nezumi.p]; S.nezumi.to = [q[0], ground(q[0], q[2]) + .03, q[2]]; S.nezumi.k = 0; for (let i = 0; i < n; i++) { snd.once("nezumi", "kasakasa", { when: w, offset: rand(.2, 9), dur: rand(.09, .2), rate: rand(1.05, 1.35), gain: rand(.6, 1.1) }); w += rand(.13, .27); } hit("nezumi", w); }
  if (go("shika", 26, 40)) { snd.once("shika", "shika"); hit("shika", 5); }
  if (go("kane", 34, 48)) { snd.once("kane", "kane"); hit("kane", 9); }
  if (go("koi", 9, 17)) { snd.once("koi", "koi", { rate: rand(.92, 1.08) }); hit("koi", 1.4); W.water.uKoi.value.set(S.koi.p[0], S.koi.p[2], t, 1); }
  if (go("donguri", 8, 15)) { const x = .9 + rand(-.35, .35), z = 1.5 + rand(-.35, .35); drop = { x, z, y: 6.2, v: 0 }; }
  if (drop) { drop.v += 9.8 * dt; drop.y -= drop.v * dt; const g = ground(drop.x, drop.z) + .012; W.acorn.visible = true; if (drop.y <= g) { S.donguri.p = [drop.x, g, drop.z]; snd.place("donguri", ...S.donguri.p); snd.once("donguri", "donguri", { rate: rand(.95, 1.25) }); hit("donguri", .6); W.acorn.position.set(drop.x, g, drop.z); drop = null; } else W.acorn.position.set(drop.x, drop.y, drop.z); }
  if (S.nezumi.k < 1) { S.nezumi.k = Math.min(1, S.nezumi.k + dt * 1.1); const k = S.nezumi.k, f = S.nezumi.from, o = S.nezumi.to; S.nezumi.p = [0, 1, 2].map(i => f[i] + (o[i] - f[i]) * k); snd.place("nezumi", ...S.nezumi.p); W.mouse.rotation.y = Math.atan2(o[0] - f[0], o[2] - f[2]); }
  // 風：林冠を左から右へ、ときどき逆に渡る。葉の揺れも同じ強さで
  const wp = (t % 26) / 26, dir = Math.floor(t / 26) % 2 ? -1 : 1, g = Math.pow(Math.sin(Math.PI * wp), 2); S.kaze.p = [dir * (-15 + 30 * wp), 6.5, -3 + 3 * Math.sin(t * .05)]; snd.place("kaze", ...S.kaze.p); snd.src.get("kaze").level = .12 + .88 * g; W.wind.uGust.value = .5 + 2.3 * g; if (g > .3) played.kaze = t;
  // 蚊：頭のまわりを回って去る
  if (kaT < 0 && t > nextEv.ka) { kaT = 0; } if (kaT >= 0) { kaT += dt; const k = kaT / kaDur, r = .24 + 3.4 * Math.pow(Math.abs(k * 2 - 1), 3), a = -2.4 + kaT * 1.35 + .5 * Math.sin(kaT * 2.1), h = BODY.hito.at; S.ka.p = [h[0] + Math.sin(a) * r, h[1] + .06 + .1 * Math.sin(kaT * 3.3) + r * .1, h[2] - Math.cos(a) * r]; snd.src.get("ka").level = Math.min(1, k * 8, (1 - k) * 8); played.ka = t; if (k >= 1) { kaT = -1; nextEv.ka = t + rand(28, 42); S.ka.p = [0, -50, 0]; } snd.place("ka", ...S.ka.p); }
  played.suzumushi = played.ogawa = t;
}
let hold = {}; function hit(id, len) { played[id] = t; hold[id] = t + len; }
const sounding = id => t - played[id] < .1 || t < (hold[id] || 0) + 1.6;
let ringT = {};
function rings() { for (const i of IDS) { if (!found.has(i) && cur !== i) continue; if (!(t - played[i] < .1 || t < (hold[i] || 0))) continue; if (t - (ringT[i] || -9) < (i === "ka" ? .35 : i === "kaze" ? .9 : .75)) continue; ringT[i] = t; let p = S[i].p; if (i === "kane") p = [p[0] * .33, 12, p[2] * .33]; if (i === "ka" && body !== "hito") continue; W.ring(p, S[i].c, S[i].size * (i === "kane" ? .4 : 1), cur === i ? 1.25 : .55); } }

// 向き：なぞった量だけ頭が回る。端末の向きも足せる
let drag = null, gy = null, gyOn = false, gyOff = 0;
$("#c").addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; $("#c").setPointerCapture(e.pointerId); });
$("#c").addEventListener("pointermove", e => { if (!drag) return; const k = (touch ? .0062 : .0042) / Math.sqrt(zoomNow()); tyaw += (e.clientX - drag[0]) * k; tpitch = clamp(tpitch + (e.clientY - drag[1]) * k, -1.35, 1.35); drag = [e.clientX, e.clientY]; });
for (const n of ["pointerup", "pointercancel"]) $("#c").addEventListener(n, () => drag = null);
const keys = new Set(); addEventListener("keydown", e => { if (!started || $("#dlg").open) return; if (/^Arrow/.test(e.key)) { keys.add(e.key); e.preventDefault(); } const b = { 1: "hito", 2: "fukurou", 3: "koi" }[e.key]; if (b) setBody(b); if (e.key === "Escape" && dark) setDark(false); }); addEventListener("keyup", e => keys.delete(e.key)); addEventListener("blur", () => keys.clear());
const zee = new V3(0, 0, 1), eu = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), qG = new THREE.Quaternion();
function onOri(e) { if (e.alpha == null) return; const r = Math.PI / 180, o = (screen.orientation?.angle ?? window.orientation ?? 0) * r; eu.set((e.beta || 0) * r, e.alpha * r, -(e.gamma || 0) * r, "YXZ"); qG.setFromEuler(eu).multiply(q1).multiply(q0.setFromAxisAngle(zee, -o)); const f = new V3(0, 0, -1).applyQuaternion(qG), y = Math.atan2(-f.x, -f.z); if (!gy) gyOff = yaw - y; gy = true; }
if ("DeviceOrientationEvent" in window && touch) $("#gyro").hidden = false;
$("#gyro").onclick = async () => { if (gyOn) { gyOn = false; gy = null; removeEventListener("deviceorientation", onOri); tyaw = yaw; tpitch = pitch; $("#gyro").setAttribute("aria-pressed", "false"); return; }
  try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== "granted") throw 0; } catch { say("", "", "なぞって向きを変えられます", 4000); return; }
  addEventListener("deviceorientation", onOri); gyOn = true; $("#gyro").setAttribute("aria-pressed", "true"); setTimeout(() => { if (gyOn && !gy) { gyOn = false; removeEventListener("deviceorientation", onOri); $("#gyro").setAttribute("aria-pressed", "false"); say("", "", "なぞって向きを変えられます", 4000); } else if (gyOn) say("", "", "その場で、からだごと回る", 4500); }, 700); };

function setBody(b) { if (b === body) return; body = b; for (const n of document.querySelectorAll("#body button")) n.setAttribute("aria-pressed", String(n.dataset.b === b)); snd?.setWater(b === "koi"); W.setUnder(b === "koi"); tpitch = pitch = BODY[b].pitch; if (BODY[b].yaw != null) tyaw = yaw = BODY[b].yaw; cur = null; dwell = 0; clearTimeout(laterT); const l = BODY[b].line;
  if (b === "fukurou") nextEv.nezumi = Math.min(nextEv.nezumi, t + .5); if (b === "koi") nextEv.koi = Math.min(nextEv.koi, t + 2.2);
  if (snd) for (const i of IDS) snd.src.get(i).body = b === "fukurou" ? ({ nezumi: 4.5, kaze: .45, suzumushi: .7, ogawa: .75 }[i] || 1) : 1;
  if (l) { say(l[0], "", l[1], BODY[b].later ? 6000 : 7000); if (BODY[b].later) laterT = setTimeout(() => say("", "", BODY[b].later, 9500), 6300); } else $("#say").classList.remove("on"); }
$("#body").onclick = e => { const b = e.target.dataset?.b; if (b) setBody(b); };
function setDark(v) { dark = v; $("#black").hidden = !v; if (v) $("#black").focus(); else $("#dark").focus(); }
$("#dark").onclick = () => setDark(true);
{ let p = null, moved = 0; const B = $("#black"); B.addEventListener("pointerdown", e => { p = [e.clientX, e.clientY]; moved = 0; }); B.addEventListener("pointermove", e => { if (!p) return; const dx = e.clientX - p[0]; moved += Math.abs(dx) + Math.abs(e.clientY - p[1]); tyaw += dx * (touch ? .0062 : .0042); p = [e.clientX, e.clientY]; }); addEventListener("pointerup", () => p = null); B.onclick = () => { if (moved < 12) setDark(false); }; }
$("#info").onclick = () => $("#dlg").showModal(); $("#dlg").addEventListener("click", e => { if (e.target === $("#dlg")) $("#dlg").close(); });
$("#go").onclick = start;
document.addEventListener("visibilitychange", () => { if (snd) document.hidden ? snd.ctx.suspend() : snd.ctx.resume(); });

// 見つけた音の方角（上が正面）
const dots = {}, NS = "http://www.w3.org/2000/svg"; for (const i of IDS) { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", 4.2); c.setAttribute("fill", S[i].c); c.style.display = "none"; $("#dots").append(c); dots[i] = c; }
const hint = document.createElementNS(NS, "path"); hint.setAttribute("fill", "none"); hint.setAttribute("stroke", "#eef5fb"); hint.setAttribute("stroke-width", "2"); hint.style.opacity = 0; $("#dots").append(hint);
function dial() { let h = null; for (const i of IDS) { const r = snd.rel(i), on = sounding(i); if (found.has(i)) { const gone = body === "koi" && !S[i].a.inWater, a = r.az, q = 44; dots[i].style.display = ""; dots[i].setAttribute("cx", Math.sin(a) * q); dots[i].setAttribute("cy", -Math.cos(a) * q); dots[i].setAttribute("r", cur === i ? 6.4 : 4.2); dots[i].style.opacity = gone ? .12 : on ? 1 : .32; } else if (on && (!h || r.angle < h.angle)) h = r; }
  const show = h && body === "hito" && t - lastFind > 11; hint.style.opacity = show ? .75 : 0; if (show) { const a = h.az, p = d => `${Math.sin(a + d) * 51} ${-Math.cos(a + d) * 51}`; hint.setAttribute("d", `M${p(-.24)} A51 51 0 0 1 ${p(.24)}`); } }
const zoomNow = () => cur && dwell > .5 && body !== "koi" ? S[cur].zoom : 1;

const f = new V3(), u = new V3(), kq = new THREE.Quaternion(); let last = performance.now(), first = true;
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last, dt = Math.min(.05, ms / 1000); last = now; t += dt;
  if (keys.size) { const k = dt * 1.5 / Math.sqrt(zoomNow()); if (keys.has("ArrowLeft")) tyaw += k; if (keys.has("ArrowRight")) tyaw -= k; if (keys.has("ArrowUp")) tpitch = clamp(tpitch + k, -1.35, 1.35); if (keys.has("ArrowDown")) tpitch = clamp(tpitch - k, -1.35, 1.35); }
  const e = 1 - Math.exp(-dt * 26); yaw += (tyaw - yaw) * e; pitch += (tpitch - pitch) * e;
  const at = BODY[body].at; cam.position.set(...at); if (body === "koi") { cam.position.x += .05 * Math.sin(t * .5); cam.position.y += .03 * Math.sin(t * .8); } else if (body === "hito") cam.position.y += .006 * Math.sin(t * 1.5);
  if (gyOn && gy) { kq.setFromAxisAngle(u.set(0, 1, 0), gyOff + (tyaw - yaw) * 0); cam.quaternion.copy(kq).multiply(qG); f.set(0, 0, -1).applyQuaternion(cam.quaternion); if (drag) { } } else { eu.set(pitch, yaw, 0, "YXZ"); cam.quaternion.setFromEuler(eu); f.set(0, 0, -1).applyQuaternion(cam.quaternion); }
  u.set(0, 1, 0).applyQuaternion(cam.quaternion);
  if (snd) {
    snd.listen([cam.position.x, cam.position.y, cam.position.z], [f.x, f.y, f.z], [u.x, u.y, u.z]); events(dt);
    // いちばん正面に近い、いま鳴っている音に耳が向く
    let best = null, ba = 9; if (body !== "koi") for (const i of IDS) { if (!sounding(i) || (i === "ka" && kaT < 0)) continue; const r = snd.rel(i), lim = i === "ka" ? .62 : i === "kaze" ? .5 : i === "kane" ? .3 : i === cur ? .3 : .23; if (r.angle < lim && r.angle / lim < ba) { ba = r.angle / lim; best = i; } }
    if (best !== cur) { cur = best; dwell = 0; } else if (cur) dwell += dt;
    if (cur && dwell > .55 && dwell - dt <= .55) { const r = snd.rel(cur), nw = !found.has(cur); found.add(cur); lastFind = t; clearTimeout(laterT); say(S[cur].n, (cur === "ka" ? "耳のそば" : dist(r.d)), nw || body !== "hito" ? S[cur].t : "", 4600); $("#cnt").textContent = `${found.size} / ${IDS.length}`; if (found.size === IDS.length && !done) { done = true; laterT = setTimeout(() => say("いまいる場所では？", "", "画面を伏せて、いちばん遠い音のするほうを、指さしてみる。", 16000), 5200); } }
    for (const [i, s] of snd.src) s.focus = (s.body || 1) * (cur && dwell > .25 ? (i === cur ? 1.5 : .6) : 1);
    snd.update(); rings(); dial();
    const L = W.ear, c = cur && body !== "koi" ? S[cur] : null; if (c && cur !== "kane" && cur !== "kaze" && cur !== "ka") { const d = Math.min(2.2, c.size * 1.6 + .3); L.position.set(c.p[0] + (cam.position.x - c.p[0]) * .12, c.p[1] + d, c.p[2] + (cam.position.z - c.p[2]) * .12); L.intensity += (d * d * 1.5 * Math.min(1, dwell * 2.4) - L.intensity) * Math.min(1, dt * 8); } else L.intensity *= Math.exp(-dt * 5);
    W.mouse.position.set(S.nezumi.p[0], S.nezumi.p[1] - .03 + (S.nezumi.k < 1 ? .012 * Math.abs(Math.sin(t * 26)) : 0), S.nezumi.p[2]);
    W.swim(t, S.koi.p, t - W.water.uKoi.value.z);
    const wv = Math.sin(t * 90) * .05; W.wings[0].rotation.y = -.42 + wv; W.wings[1].rotation.y = .42 - wv; W.deer.rotation.x = t < (hold.shika || 0) ? -.03 : 0;
    { const P = W.trailP, on = kaT >= 0 && body === "hito"; W.trail.visible = on; if (on) { if (kaT < .05) for (let i = 0; i < W.trailN; i++) P.set(S.ka.p, i * 3); P.copyWithin(0, 3); P.set(S.ka.p, (W.trailN - 1) * 3); W.trailG.attributes.position.needsUpdate = true; } }
  }
  if(started && snd && !dark && !motion78.matches){trace?.(cur,t,dt)}
  if (!dark || first) W.frame(t, dt, ms, started ? .06 + .94 * found.size / IDS.length : .3, zoomNow());
  if (first) { first = false; $("#c").classList.add("on"); window.__ready = performance.now(); window.__build = window.__ready - T0; }
}
requestAnimationFrame(frame);
window.__app = { ready, S, IDS, BODY, W, found, get cur() { return cur; }, get body() { return body; }, get yaw() { return yaw; }, get t() { return t; }, look(y, p = 0) { tyaw = yaw = y; tpitch = pitch = p; }, face(id) { const a = BODY[body].at, p = S[id].p, d = p.map((v, i) => v - a[i]); this.look(Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))); }, fire(id) { nextEv[id] = 0; }, findAll() { for (const i of IDS) found.add(i); } };
