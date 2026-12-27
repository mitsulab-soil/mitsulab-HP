import {threads} from './resonance.js?v=1223r';
let trace; const motion78=matchMedia("(prefers-reduced-motion: reduce)");
/* 音のありか ── 操作と進み。音のするほうを向くと、そこだけ見えてくる */
import * as THREE from "three";
import { Sound, FILES, prepare, warm } from "./sound.js?v=1223r";
import { buildWorld, ground, streamX, WATER_Y } from "./world.js?v=1228a";
import { yomu } from "./kit/mori.js?v=1225a";
const $ = s => document.querySelector(s), V3 = THREE.Vector3, touch = matchMedia("(pointer:coarse)").matches || innerWidth < 760, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const T0 = performance.now(), W = buildWorld($("#c"), touch), cam = W.camera;

// 音源：位置・大きさ・見つけたときの一言
const koiAt = [streamX(1.6) + .3, WATER_Y, 1.6], S = {
  suzumushi: { n: "スズムシ", p: [1.32, W.suzu.position.y + .007, -1.98], c: "#7fe0b4", t: "二枚のはねを、こすり合わせている", size: .22, zoom: 14, a: { gain: 2, ref: .6, send: .16 } },
  ogawa: { n: "小川", p: [streamX(-2.2) + .5, WATER_Y, -2.2], c: "#78d6ec", t: "たくさんの泡が、ふるえている音", size: 1.5, zoom: 1.25, a: { gain: 1.05, ref: 1.2, send: .12, inWater: 1 } },
  kaze: { n: "葉をわたる風", p: [-14, 7, -4], c: "#7fe0b4", t: "木から木へ、移っていく", size: 3.4, zoom: 1, a: { gain: 2.6, ref: 2, send: .3 } },
  nezumi: { n: "アカネズミ", p: [1, 0, 3.7], c: "#f4aa96", t: "落ち葉をふむ、小さな足", size: .3, zoom: 6, a: { gain: .75, ref: .8, send: .12 } },
  shika: { n: "雄のシカ", p: [...W.deerMouth], c: "#f4aa96", t: "秋だけの声。響きの多さで、遠いと分かる", size: 2.6, zoom: 2.3, a: { gain: 3.4, ref: 3, send: 1.7 } },
  kane: { n: "寺の鐘", p: [-150, 14, 258], c: "#f2cf8c", t: "高い音は森に吸われ、低い音が届く", size: 40, zoom: 1.1, a: { gain: 26, ref: 6, send: .9 } },
  koi: { n: "コイのはね", p: koiAt, c: "#78d6ec", t: "この音、水の中ではどう聞こえる？", size: 1, zoom: 1.5, a: { gain: 1, ref: 1.1, send: .25, inWater: 1, sea: 1.8 } },
  donguri: { n: "どんぐり", p: [.9, 0, 1.5], c: "#f2cf8c", t: "ネズミは、これを待っている", size: .45, zoom: 8, a: { gain: .7, ref: .6, send: .2, sea: 3.6 } },
  ka: { n: "蚊", p: [0, -50, 0], c: "#b4a2ff", t: "近い音ほど、左右の耳の差が大きい", size: .3, zoom: 1, a: { gain: .16, ref: .3, send: .02 } },
};
S.nezumi.p[1] = ground(1, 3.7) + .03; S.donguri.p[1] = ground(.9, 1.5) + .02;
const IDS = Object.keys(S), BODY = {
  hito: { at: [0, ground(0, 0) + 1.55, 0], pitch: 0 },
  fukurou: { at: [1.35, 5.3, .25], pitch: -.42, line: ["枝の上", "小さな足音は、どのあたり？"] },
  koi: { at: [streamX(-.6), WATER_Y - .42, -.6], pitch: .25, yaw: .27, line: ["水の中", "音は、どちらから？"], later: "水は、音を空気の約 4 倍の速さで伝える。人の耳だと、向きが分かりにくくなる。" },
};
let body = "hito", snd, started = false, yaw = -.08, pitch = 0, tyaw = yaw, tpitch = 0, found = new Set(), cur = null, dwell = 0, lastFind = 0, t = 0, done = false, sayT, laterT, dark = false;
const played = {}; for (const i of IDS) played[i] = -99;

// 音を先に読み、押す前に開いておく（押してすぐ鳴るように）
const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100), bufs = {};
const yomikomu = () => Promise.all(FILES.map(async f => { bufs[f] ||= await oc.decodeAudioData(await yomu(`snd/${f}.m4a`, "arrayBuffer")); })).then(() => { prepare(oc, bufs); return warm(); });
let ready = yomikomu();

function say(b, i, s, ms = 5200) { const e = $("#say"); e.innerHTML = ""; for (const [k, v] of [["b", b], ["i", i], ["span", s]]) if (v) { const n = document.createElement(k); n.textContent = v; e.append(n); } e.classList.add("on"); clearTimeout(sayT); if (ms) sayT = setTimeout(() => e.classList.remove("on"), ms); }
const dist = d => d > 100 ? `およそ ${Math.round(d / 50) * 50} m` : d < 1 ? "耳のそば" : d < 10 ? `${d.toFixed(1)} m` : `${Math.round(d)} m`;

// 音の出口は開くのに時間がかかる端末があるので、先に用意しておき、押したときに鳴らし始める
let actx; const mk = () => actx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" }); ready.then(() => { if (!started) { mk(); (window.requestIdleCallback || setTimeout)(() => { if (!started) pre = graph(actx); }); } }).catch(() => {});
// 音のつなぎは押す前に組んでおく。押したら、時計を動かして音量を上げるだけ
let pre; function graph(ctx) {
  const g = new Sound(ctx); g.buf = bufs; for (const i of IDS) { g.add(i, S[i].a); g.place(i, ...S[i].p); }
  g.add("suzu2", { gain: .8, ref: 1, send: .5 }); g.place("suzu2", 13, .2, 9); g.add("suzu3", { gain: .7, ref: 1, send: .5 }); g.place("suzu3", -13, .2, -12); g.add("ogawa2", { gain: .8, ref: 1.2, send: .3, inWater: 1 }); g.place("ogawa2", streamX(9), WATER_Y, 9);
  g.loop("suzumushi", "suzumushi"); g.loop("suzu2", "suzumushi", 5, .97); g.loop("suzu3", "suzumushi", 9, 1.02); g.loop("ogawa", "ogawa"); g.loop("ogawa2", "ogawa", 7, .93); g.loop("kaze", "konoha"); g.loop("ka", "ka");
  if (!motion78.matches) { trace = threads(W.scene, g, S, touch); W.renderer.compileAsync(W.scene, cam); } return g;
}
async function start() {
  if (started) return; started = true; const t0 = performance.now(), ctx = actx || mk(); const st = window.__steps = {}; const lap = n => st[n] = Math.round(performance.now() - t0); lap("ctx"); ctx.resume();
  $("#intro").classList.add("off"); $("header").hidden = $("footer").hidden = false; $("#cnt").textContent = `0 / ${IDS.length}`;
  try { await ready; } catch { started = false; ready = yomikomu(); ready.catch(() => {}); /* 「もう一度」を押すまでに、足りない音を読み直す */ $("#intro").classList.remove("off"); $("#go").textContent = "もう一度"; return; }
  snd = window.__snd = pre || graph(ctx); lap("graph");
  snd.volume(.22, .02); setTimeout(() => snd.volume(.8, .5), 140); /* 小さな音はすぐ届け、そこからゆっくり大きく */ window.__press = performance.now() - t0; t0ev = t; nextEv = { nezumi: t + 7, shika: t + 13, kane: t + 20, koi: t + 10, donguri: t + 16, ka: t + 27 };
  setTimeout(() => { if (!found.size) say("", "", touch ? "なぞって、音のするほうを向く" : "ドラッグで、音のするほうを向く", 6500); }, 900); $("#c").focus({ preventScroll: true });
}
let nearT = 0, nextEv = {}, t0ev = 0, kaT = -1, kaDur = 9, mouseHop = 0, drop = null, acN = 0; const rand = (a, b) => a + Math.random() * (b - a);

// できごと：鳴る時刻は不ぞろい。音と見えるものは同じ時刻に起こす
function events(dt) {
  const go = (id, a, b) => { if (t < nextEv[id]) return false; nextEv[id] = t + rand(a, b); return true; };
  if (go("nezumi", 2.2, 4.6)) { mouseHop = 1; const n = 3 + Math.floor(Math.random() * 4); let w = 0; const a = Math.random() * 6.28, q = [1 + Math.cos(a) * .45, 0, 3.7 + Math.sin(a) * .45]; S.nezumi.from = [...S.nezumi.p]; S.nezumi.to = [q[0], ground(q[0], q[2]) + .03, q[2]]; S.nezumi.k = 0; for (let i = 0; i < n; i++) { snd.once("nezumi", "kasakasa", { when: w, offset: rand(.2, 9), dur: rand(.09, .2), rate: rand(1.05, 1.35), gain: rand(.6, 1.1) }); w += rand(.13, .27); } hit("nezumi", w); }
  if (go("shika", 26, 40)) { snd.once("shika", "shika"); hit("shika", 5); }
  if (go("kane", 34, 48)) { snd.once("kane", "kane"); hit("kane", 9); }
  if (go("koi", 9, 17)) { snd.once("koi", "koi", { rate: rand(.92, 1.08) }); hit("koi", 1.4); W.water.uKoi.value.set(S.koi.p[0], S.koi.p[2], t, 1); }
  if (go("donguri", 8, 15)) { const x = .9 + rand(-.16, .16), z = 1.5 + rand(-.16, .16); drop = { x, z, y: 6.2, v: 0, a: rand(0, 6.28), o: W.acorns[acN = (acN + 1) % 3] }; }
  if (drop) { drop.v += 9.8 * dt; drop.y -= drop.v * dt; const g = ground(drop.x, drop.z) + .0165, A = drop.o; A.visible = true; A.rotation.set(1.45 + drop.y * 3.1, drop.a, drop.y * 2.3); if (drop.y <= g) { S.donguri.p = [drop.x, g, drop.z]; snd.place("donguri", ...S.donguri.p); snd.once("donguri", "donguri", { rate: rand(.95, 1.25) }); hit("donguri", .6); stay.donguri = t + 4.6; A.position.set(drop.x, g, drop.z); A.rotation.set(1.45, drop.a, .12); W.tiny.uAc.value.set(drop.x, g, drop.z, 1); drop = null; } else A.position.set(drop.x, drop.y, drop.z); }
  if (S.nezumi.k < 1) { S.nezumi.k = Math.min(1, S.nezumi.k + dt * 1.1); const k = S.nezumi.k, f = S.nezumi.from, o = S.nezumi.to; S.nezumi.p = [0, 1, 2].map(i => f[i] + (o[i] - f[i]) * k); snd.place("nezumi", ...S.nezumi.p); W.mouse.rotation.y = Math.atan2(o[0] - f[0], o[2] - f[2]); }
  // 風：林冠を左から右へ、ときどき逆に渡る。葉の揺れも同じ強さで
  const wp = (t % 26) / 26, dir = Math.floor(t / 26) % 2 ? -1 : 1, g = Math.pow(Math.sin(Math.PI * wp), 2); S.kaze.p = [dir * (-15 + 30 * wp), 6.5, -3 + 3 * Math.sin(t * .05)]; snd.place("kaze", ...S.kaze.p); snd.src.get("kaze").level = .12 + .88 * g; W.wind.uGust.value = .5 + 2.3 * g; if (g > .3) played.kaze = t;
  // 蚊：頭のまわりを回って去る
  if (kaT < 0 && t > nextEv.ka) { kaT = 0; } if (kaT >= 0) { kaT += dt; const k = kaT / kaDur, r = .24 + 3.4 * Math.pow(Math.abs(k * 2 - 1), 3), a = -2.4 + kaT * 1.35 + .5 * Math.sin(kaT * 2.1), h = BODY.hito.at; S.ka.p = [h[0] + Math.sin(a) * r, h[1] + .06 + .1 * Math.sin(kaT * 3.3) + r * .1, h[2] - Math.cos(a) * r]; snd.src.get("ka").level = Math.min(1, k * 8, (1 - k) * 8); played.ka = t; if (k >= 1) { kaT = -1; nextEv.ka = t + rand(28, 42); S.ka.p = [0, -50, 0]; } snd.place("ka", ...S.ka.p); }
  played.suzumushi = played.ogawa = t;
}
let hold = {}; function hit(id, len) { played[id] = t; hold[id] = t + len; }
let stay = {}; const sounding = id => t - played[id] < .1 || t < (hold[id] || 0) + 1.6 || t < (stay[id] || 0);
let waveT = {};
function spread() { for (const i of IDS) { if (!found.has(i) && cur !== i) continue; if (!(t - played[i] < .1 || t < (hold[i] || 0))) continue; let p = S[i].p; if (i === "kane") p = [p[0] * .33, 12, p[2] * .33]; if (!motion78.matches && i !== "kaze" && i !== "ka") { const w = i === "kane", d = Math.hypot(p[0] - cam.position.x, p[2] - cam.position.z); if (t - (waveT[i] || -9) > (w ? 3.2 : 1.6)) { waveT[i] = t; W.wave(p, S[i].c, (cur === i ? 1 : .5) * (i === "suzumushi" || i === "ogawa" ? .6 : 1), w ? d - 14 : 0, w ? 11 : 7); } } } }

// 向き：なぞった量だけ頭が回る。端末の向きも足せる
let drag = null, gy = null, gyOn = false, gyOff = 0;
$("#c").addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; $("#c").setPointerCapture(e.pointerId); });
$("#c").addEventListener("pointermove", e => { if (!drag) return; const k = (touch ? .0062 : .0042) / Math.sqrt(zoomNow()); tyaw += (e.clientX - drag[0]) * k; tpitch = clamp(tpitch + (e.clientY - drag[1]) * k, -1.35, 1.35); drag = [e.clientX, e.clientY]; });
for (const n of ["pointerup", "pointercancel"]) $("#c").addEventListener(n, () => drag = null);
const keys = new Set(); addEventListener("keydown", e => { if (!started || $("#dlg").open) return; if (/^Arrow/.test(e.key)) { keys.add(e.key); e.preventDefault(); } const b = { 1: "hito", 2: "fukurou", 3: "koi" }[e.key]; if (b) setBody(b); if (e.key === "Escape") { if (dark) setDark(false); else if (overT) setMap(false); } if (dark && (e.key === "Enter" || e.key === " ") && e.target === BT) { e.preventDefault(); answer(); } }); addEventListener("keyup", e => keys.delete(e.key)); addEventListener("blur", () => keys.clear());
const zee = new V3(0, 0, 1), eu = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), qG = new THREE.Quaternion();
function onOri(e) { if (e.alpha == null) return; const r = Math.PI / 180, o = (screen.orientation?.angle ?? window.orientation ?? 0) * r; eu.set((e.beta || 0) * r, e.alpha * r, -(e.gamma || 0) * r, "YXZ"); qG.setFromEuler(eu).multiply(q1).multiply(q0.setFromAxisAngle(zee, -o)); const f = new V3(0, 0, -1).applyQuaternion(qG), y = Math.atan2(-f.x, -f.z); if (!gy) gyOff = yaw - y; gy = true; }
if ("DeviceOrientationEvent" in window && touch) $("#gyro").hidden = false;
$("#gyro").onclick = async () => { if (gyOn) { gyOn = false; gy = null; removeEventListener("deviceorientation", onOri); tyaw = yaw; tpitch = pitch; $("#gyro").setAttribute("aria-pressed", "false"); return; }
  try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== "granted") throw 0; } catch { say("", "", "なぞって向きを変えられます", 4000); return; }
  addEventListener("deviceorientation", onOri); gyOn = true; $("#gyro").setAttribute("aria-pressed", "true"); setTimeout(() => { if (gyOn && !gy) { gyOn = false; removeEventListener("deviceorientation", onOri); $("#gyro").setAttribute("aria-pressed", "false"); say("", "", "なぞって向きを変えられます", 4000); } else if (gyOn) say("", "", "その場で、からだごと回る", 4500); }, 700); };

// そっと近づく：近い音は数歩で大きくなり、遠い音はほとんど変わらない
const HOME = [...BODY.hito.at], STOP = { suzumushi: [.55, .55], donguri: [.42, .48], ogawa: [1.5, 1.35], koi: [1.6, 1.35], shika: [9, 1.55], kane: [9, 1.55] }; let near = null, offer = null;
function approach() { if (near) { near = { ...near, back: 1, k: 0, a: [...BODY.hito.at], b: HOME }; $("#near").hidden = true; $("#say").classList.remove("on"); return; }
  const id = offer; if (!STOP[id] || body !== "hito") return; const p = S[id].p, [stop, h] = STOP[id], dx = p[0] - HOME[0], dz = p[2] - HOME[2], d = Math.hypot(dx, dz), m = clamp(d - stop, 0, 3), x = HOME[0] + dx / d * m, z = HOME[2] + dz / d * m;
  near = { id, k: 0, a: [...HOME], b: [x, Math.max(ground(x, z), WATER_Y) + h, z], d0: snd.rel(id).d }; $("#near").hidden = true; clearTimeout(laterT); $("#say").classList.remove("on"); }
function walk(dt) { if (!near || near.k >= 1) return; near.k = Math.min(1, near.k + dt / (motion78.matches ? .05 : 2.6)); const e = near.k * near.k * (3 - 2 * near.k), A = near.a, B = near.b; BODY.hito.at = A.map((v, i) => v + (B[i] - v) * e); if (near.k < 1) BODY.hito.at[1] += .018 * Math.sin(near.k * 25);
  if (!near.back) { const p = S[near.id].p, d = p.map((v, i) => v - BODY.hito.at[i]), y = Math.atan2(-d[0], -d[2]); tyaw = yaw + Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)); tpitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); }
  if (near.k < 1) return; if (near.back) { near = null; return; }
  const ref = S[near.id].a.ref, d1 = Math.hypot(...S[near.id].p.map((v, i) => v - near.b[i])), k = Math.max(near.d0, ref) / Math.max(d1, ref); near.zoom = d1 / near.d0 * (STOP[near.id][0] < .6 ? 1.5 : 1); nextEv[near.id] = Math.min(nextEv[near.id] ?? 1e9, t + .4);
  say(k > 1.3 ? `音の振れ幅が ${k.toFixed(1)} 倍に` : "ほとんど変わらない", `${dist(near.d0)} → ${near.d0 > 100 ? "3 m 近づいた" : `${d1.toFixed(1)} m`}`, k > 1.3 ? "近い音は、数歩で変わる。" : "遠い音は、数歩では変わらない。山や月が、歩いてもついてくるのと似ている。", 6500); $("#near").textContent = "もとの場所へ"; $("#near").hidden = false; }
$("#near").onclick = approach;
// 音の地図：森の上から、見つけた音の場所を見る
let over = 0, overT = 0; const tags = {}; for (const i of IDS) { if (i === "ka") continue; const e = document.createElement("span"); e.textContent = S[i].n; e.style.setProperty("--c", S[i].c); $("#map").append(e); tags[i] = e; }
function setMap(v) { if (v && (!snd || dark)) return; if (v && body !== "hito") setBody("hito"); overT = v ? 1 : 0; document.body.classList.toggle("over", v); $("#cnt").setAttribute("aria-expanded", String(v)); $("#say").classList.remove("on"); if (v) { $("#near").hidden = true; tyaw = yaw; let n = 0; for (const i of found) if (tags[i] && i !== "kaze") { waveT[i] = t; setTimeout(() => W.wave(i === "kane" ? [-22, 6, 38] : S[i].p, S[i].c, 1.5), 700 + 420 * n++); } } }
$("#cnt").onclick = () => setMap(!overT); $("#down").onclick = () => setMap(false);

function setBody(b) { if (b === body) return; if (near) { near = null; BODY.hito.at = [...HOME]; } $("#near").hidden = true; if (overT) setMap(false); body = b; for (const n of document.querySelectorAll("#body button")) n.setAttribute("aria-pressed", String(n.dataset.b === b)); snd?.setWater(b === "koi"); W.setUnder(b === "koi"); tpitch = pitch = BODY[b].pitch; if (BODY[b].yaw != null) tyaw = yaw = BODY[b].yaw; cur = null; dwell = 0; clearTimeout(laterT); const l = BODY[b].line;
  if (b === "fukurou") nextEv.nezumi = Math.min(nextEv.nezumi, t + .5); if (b === "koi") nextEv.koi = Math.min(nextEv.koi, t + 2.2);
  if (snd) for (const i of IDS) snd.src.get(i).body = b === "fukurou" ? ({ nezumi: 4.5, kaze: .45, suzumushi: .7, ogawa: .75 }[i] || 1) : 1;
  if (l) { say(l[0], "", l[1], BODY[b].later ? 6000 : 7000); if (BODY[b].later) laterT = setTimeout(() => say("", "", BODY[b].later, 9500), 6300); } else $("#say").classList.remove("on"); }
$("#body").onclick = e => { const b = e.target.dataset?.b; if (b) setBody(b); };
// 目を閉じて当てる：名前を聞いて、その音を正面へ。触れると、何度ずれていたかが分かる
let quiz = null, peek = false, fin = false; const QZ = ["suzumushi", "shika", "koi", "donguri", "kane"], BT = $("#bt");
const bt = (a, b, c) => { BT.innerHTML = ""; for (const [k, v] of [["b", a], ["i", b], ["span", c]]) if (v) { const n = document.createElement(k); n.textContent = v; BT.append(n); } };
function ask() { const id = quiz.list[quiz.n]; quiz.id = id; quiz.wait = false; peek = false; $("#black").classList.remove("peek"); const r = (Math.random() < .5 ? -1 : 1) * rand(.9, 2.7), at = BODY.hito.at, p = S[id].p, y = Math.atan2(at[0] - p[0], at[2] - p[2]) + r; if (gyOn) gyOff += rand(-2, 2); else { tyaw = yaw = y; tpitch = pitch = 0; } nextEv[id] = t + .5; bt(S[id].n, "", quiz.n ? "正面に来たら、触れる" : touch ? "音を聴きながら、なぞって向きを変える。正面に来たら、触れる" : "音を聴きながら、ドラッグで向きを変える。正面に来たら、クリック"); }
function answer() { if (!snd || !quiz || quiz.wait) return; /* 音の用意が済む前に触れても、止まらない */ const id = quiz.id, a = snd.rel(id).az, g = Math.round(Math.abs(a) * 180 / Math.PI); quiz.wait = true; quiz.sum += g; quiz.n++; quiz.log.push({ id, az: a, g }); quiz.y0 = yaw; quiz.ya = yaw - a; peek = true; fanSet(id, g); $("#black").classList.add("peek"); hit(id, 1.5); W.wave(id === "kane" ? [-22, 6, 38] : S[id].p, S[id].c, 1.4);
  const y = yaw - a; bt(S[id].n, g <= 5 ? "ぴったり、正面" : `音は、もっと${a > 0 ? "右" : "左"}でした`, g > 125 ? "前とうしろが入れかわった。頭を少し振ると、見分けやすくなる" : ""); setTimeout(() => { if (quiz && !gyOn) { tyaw = y; tpitch = Math.atan2(S[id].p[1] - BODY.hito.at[1], Math.hypot(S[id].p[0] - BODY.hito.at[0], S[id].p[2] - BODY.hito.at[2])); } }, 700);
  quiz.to = setTimeout(() => { if (!quiz) return; if (quiz.n < 3) ask(); else end(); }, g > 125 ? 5200 : 3900); }
function end() { fin = true; $("#black").classList.add("fin"); tpitch = .16; BT.innerHTML = ""; const q = document.createElement("p"); q.className = "ask"; q.innerHTML = "帰り道、音がしたら、<br>見る前に指さす。<br>それから、目で確かめる。"; const r = document.createElement("div"); r.className = "res"; for (const l of quiz.log) r.append(mini(l)); const s = document.createElement("i"); s.textContent = `ずれの平均 ${Math.round(quiz.sum / 3)}°`; const k = document.createElement("p"); k.className = "toi"; k.textContent = "帰り道では、何度ずれる？"; BT.append(q, r, s, k); $("#bx").textContent = "森へ戻る"; $("#again").hidden = false; }
// 答えの図：上から見た自分。白い線＝向いていた方、色の線＝音の来た方、弧＝そのずれ。いま見ている向きが、いつも上
const FN = "http://www.w3.org/2000/svg", el = (k, a, p) => { const n = document.createElementNS(FN, k); for (const i in a) n.setAttribute(i, a[i]); p?.append(n); return n; }, pol = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r].map(v => +v.toFixed(2)), arc = (a, b, r) => `M${pol(a, r)} A${r} ${r} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${b > a ? 1 : 0} ${pol(b, r)}`, head = p => { const g = el("g", { class: "hd" }, p); el("path", { d: "M-4.5 -12 L0 -18.5 L4.5 -12" }, g); el("ellipse", { rx: 9.6, ry: 10.8 }, g); el("path", { d: "M-9.6 -3 q-4.6 3 0 7 M9.6 -3 q4.6 3 0 7" }, g); return g; };
let FQ = null; function fanSet(id, g) { const s = $("#fan"); s.innerHTML = ""; s.style.color = S[id].c; for (let i = 0; i < 24; i++) { const [x, y] = pol(i * Math.PI / 12, 126), [X, Y] = pol(i * Math.PI / 12, i % 6 ? 129 : 134); el("line", { x1: x, y1: y, x2: X, y2: Y, class: "tk" }, s); } FQ = { me: el("line", { class: "me" }, s), so: el("line", { class: "so" }, s), ar: el("path", { class: "ar" }, s), hd: head(s), t1: el("text", { class: "t1" }, s), t2: el("text", { class: "t2" }, s), tg: el("text", { class: "tg" }, s) }; FQ.t1.textContent = "向いていた方"; FQ.t2.textContent = "音"; FQ.tg.textContent = g <= 5 ? "" : `${g}°`; FQ.t0 = t; }
function fan() { if (!FQ || fin) return; const w = v => Math.atan2(Math.sin(v), Math.cos(v)), a = w(yaw - quiz.y0), s0 = w(yaw - quiz.ya); let d = w(quiz.y0 - quiz.ya); const e = Math.min(1, (t - FQ.t0) / .55), k = e * e * (3 - 2 * e), b = a + d * k, L = (n, v, r0, r1) => { const p = pol(v, r0), q = pol(v, r1); n.setAttribute("x1", p[0]); n.setAttribute("y1", p[1]); n.setAttribute("x2", q[0]); n.setAttribute("y2", q[1]); }, put = (n, v, r) => { const p = pol(v, r), o = Math.abs(p[0]) < 26 ? 0 : Math.max(0, Math.abs(p[0]) + n.textContent.length * 17.5 - 186); n.setAttribute("x", p[0] - Math.sign(p[0]) * o); n.setAttribute("y", p[1] + 5 + (p[1] < 0 ? -1 : 1) * Math.min(22, o)); n.setAttribute("text-anchor", Math.abs(p[0]) < 26 ? "middle" : p[0] > 0 ? "start" : "end"); };
  L(FQ.me, a, 26, 112); L(FQ.so, s0, 26, 112); FQ.so.style.opacity = k; FQ.ar.setAttribute("d", Math.abs(d * k) > .02 ? arc(a, b, 74) : ""); const near = Math.abs(d) < .42; put(FQ.t1, a - (near ? Math.sign(d || 1) * .16 : 0), 128); put(FQ.t2, s0 + (near ? Math.sign(d || 1) * .10 : 0), 128); put(FQ.tg, a + d / 2, near ? 52 : 98); FQ.tg.style.opacity = k; }
function mini({ id, az, g }) { const w = document.createElement("div"), s = el("svg", { viewBox: "-62 -58 124 116", role: "img", "aria-label": `${S[id].n} ${g}度のずれ` }, w); s.style.color = S[id].c; const p = pol(0, 52), q = pol(az, 52); el("line", { x1: 0, y1: -23, x2: p[0], y2: p[1], class: "me" }, s); el("line", { x1: pol(az, 23)[0], y1: pol(az, 23)[1], x2: q[0], y2: q[1], class: "so" }, s); if (Math.abs(az) > .04) el("path", { d: arc(0, az, 38), class: "ar" }, s); head(s); const b = document.createElement("b"), i = document.createElement("span"); b.textContent = S[id].n; i.textContent = `${g}°`; w.append(b, i); return w; }
function setDark(v) { if (v && body !== "hito") setBody("hito"); if (v && near) { near = null; BODY.hito.at = [...HOME]; $("#near").hidden = true; } if (v && overT) setMap(false); dark = v; fin = false; FQ = null; $("#fan").innerHTML = ""; $("#black").classList.remove("fin"); document.body.classList.toggle("quiz", v); $("#say").classList.remove("on"); clearTimeout(laterT); $("#near").hidden = true; peek = false; clearTimeout(quiz?.to); quiz = null; cur = null; $("#black").hidden = !v; $("#black").classList.remove("peek"); $("#again").hidden = true; $("#bx").textContent = "やめる"; if (v) { quiz = { n: 0, sum: 0, log: [], list: [...QZ].sort(() => Math.random() - .5).slice(0, 3) }; ask(); BT.focus(); } else $("#dark").focus(); }
$("#dark").onclick = () => setDark(true); $("#bx").onclick = () => setDark(false); $("#again").onclick = () => setDark(true);
{ let p = null, moved = 0; const B = $("#ba"); B.addEventListener("pointerdown", e => { p = [e.clientX, e.clientY]; moved = 0; B.setPointerCapture(e.pointerId); }); B.addEventListener("pointermove", e => { if (!p) return; const dx = e.clientX - p[0]; moved += Math.abs(dx) + Math.abs(e.clientY - p[1]); if (!peek) tyaw -= dx * (touch ? .0062 : .0042) * -1; p = [e.clientX, e.clientY]; }); addEventListener("pointerup", () => p = null); B.onclick = () => { if (moved < 12) answer(); }; }
$("#info").onclick = () => $("#dlg").showModal(); $("#dlg").addEventListener("click", e => { if (e.target === $("#dlg")) $("#dlg").close(); });
$("#go").onclick = start;
document.addEventListener("visibilitychange", () => { if (snd) document.hidden ? snd.ctx.suspend() : snd.ctx.resume(); });

// 見つけた音の方角（上が正面）
const dots = {}, NS = "http://www.w3.org/2000/svg"; for (const i of IDS) { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", 4.2); c.setAttribute("fill", S[i].c); c.style.display = "none"; $("#dots").append(c); dots[i] = c; }
const hint = document.createElementNS(NS, "path"); hint.setAttribute("fill", "none"); hint.setAttribute("stroke", "#eef5fb"); hint.setAttribute("stroke-width", "2"); hint.style.opacity = 0; $("#dots").append(hint);
function dial() { let h = null; for (const i of IDS) { const r = snd.rel(i), on = sounding(i); if (found.has(i)) { const gone = body === "koi" && !S[i].a.inWater, a = r.az, q = 44; dots[i].style.display = ""; dots[i].setAttribute("cx", Math.sin(a) * q); dots[i].setAttribute("cy", -Math.cos(a) * q); dots[i].setAttribute("r", cur === i ? 6.4 : 4.2); dots[i].style.opacity = gone ? .12 : on ? 1 : .32; } else if (on && (!h || r.angle < h.angle)) h = r; }
  const show = h && body === "hito" && t - lastFind > 11; hint.style.opacity = show ? .75 : 0; if (show) { const a = h.az, p = d => `${Math.sin(a + d) * 51} ${-Math.cos(a + d) * 51}`; hint.setAttribute("d", `M${p(-.24)} A51 51 0 0 1 ${p(.24)}`); } }
const zoomNow = () => body === "koi" ? (innerWidth < innerHeight ? .86 : .74) : cur && dwell > .5 && !overT && !peek ? Math.max(1, Math.min(gyOn ? 3.2 : 99, S[cur].zoom * (near?.zoom || 1))) : 1;

/* 耳のこびっと（2026-12-28）：見る人の少し前に立ち、鳴ったほうへ、体ごと耳を向ける。名前は言わず、聴こえたままを一言（縦線と文字）。見つけた音のことは言わない */
const KOTO = { nezumi: "かさ、かさ。", shika: "遠くで、長い声。", kane: "低いのが、まだ残っている。", koi: "いま、水がはねた。", donguri: "なにか、落ちた。", kaze: "上のほうが、ざわざわする。", ka: "耳の、すぐそば。", suzumushi: "草の中で、ずっとふるえている。", ogawa: "ぷつぷつ、たくさん。" };
const KO = { m: null, say: null, gx: 0, gz: 0, st: 9, py: 9, id: null, at: 0, k: -9, done: 0 };
async function kobito() {
  const K = await import("../x/12/web/kit/kobit_guide.js?v=1228a"), miki = W.scene.userData.miki || [], hana = (x, z) => !(Math.abs(x - streamX(z)) < 2.3 || Math.hypot(x - 1.32, z + 1.98) < .5 || Math.hypot(x - .9, z - 1.5) < .45 || miki.some(q => Math.hypot(x - q[0], z - q[1]) < .75));
  const m = await K.makeGuide(THREE, { renderer: W.renderer, world: W.scene, sun: W.scene.userData.moon, kind: "mimi", groundAt: ground, free: hana, tall: 0 });
  KO.free = hana; m.root.traverse(o => { if (o.material?.isMeshStandardMaterial) o.material.color.setScalar(.50); });   /* 月あかりの下の色 */ await m.kumu(cam, W.scene); KO.m = m; KO.say = K.kotoba(); basho(); m.teleport(KO.gx, KO.gz, yaw + Math.PI); window.__ko = KO;
}
function basho() {   /* 立つ所：下の字にかからない奥ゆきで、少し右。木・水・虫のいる所はよける */
  const sp = innerWidth < innerHeight, tv = Math.tan((sp ? 70 : 56) * Math.PI / 360), hf = Math.atan(tv * innerWidth / innerHeight), r0 = Math.min(5.4, 1.55 / Math.tan(Math.max(.2, Math.atan(tv * (sp ? .40 : .62)))));
  for (const r of [r0, r0 * .88, r0 * 1.12]) for (const a of [.42, .30, -.42, .56, -.30, .15, -.56]) { const w = yaw - a * hf, x = BODY.hito.at[0] - Math.sin(w) * r, z = BODY.hito.at[2] - Math.cos(w) * r; if (KO.free(x, z)) { KO.gx = x; KO.gz = z; return; } }
}
const kv = new V3();
function kobitoTick(dt) {
  const m = KO.m; if (!m) return; const on = body === "hito" && !dark && over < .02; m.root.visible = on; if (!on) { KO.say(-99, 0, ""); return; }
  KO.st = Math.abs(yaw - KO.py) + Math.abs(BODY.hito.at[0] - (KO.px ?? 0)) < .003 ? KO.st + dt : 0; KO.py = yaw; KO.px = BODY.hito.at[0];
  const mieru = cur && dwell > .4 || near; if (KO.st > .35 && !mieru) { kv.set(KO.gx, m.pos.y + .2, KO.gz).project(cam); if (kv.z > 1 || Math.abs(kv.x) > .8) basho(); }
  if (!mieru) m.follow(dt, KO.gx, KO.gz, cam.position, cam, 4.2); else m.v = 0;
  if (snd) {   /* いま鳴りはじめた音のうち、まだ見つけていないもの。なければ、ずっと鳴っている音 */
    let b = null; for (const i of ["shika", "kane", "koi", "donguri", "nezumi", "ka"]) if (!found.has(i) && (t < (hold[i] || 0) || i === "ka" && kaT >= 0)) { b = i; break; }
    if (!b && t - KO.at > 7) b = ["suzumushi", "ogawa", "kaze"].find(i => !found.has(i)) || null;
    if (b && b !== KO.id && t - KO.at > 3.2) { KO.id = b; KO.at = t; if (!found.has(b) && t - KO.k > 9) { KO.k = t; KO.kid = b; } if (["shika", "kane", "koi", "donguri"].includes(b)) m.point(); }
    if (KO.id) { const p = S[KO.id].p, y = Math.atan2(p[0] - m.pos.x, p[2] - m.pos.z), w = Math.atan2(Math.sin(y - m.yaw), Math.cos(y - m.yaw)); if (m.v < .1) m.yaw += w * Math.min(1, dt * 5); m.lookAt(kv.set(...p).clone()); }
  }
  m.update(dt, cam); const s = KO.kid && t - KO.k > .5 && t - KO.k < 5 && !found.has(KO.kid) && !mieru && m.v < .3 ? KOTO[KO.kid] : ""; if (s) { m.atama(kv); kv.project(cam); KO.say(kv.z < 1 ? (kv.x * .5 + .5) * innerWidth : -99, (.5 - kv.y * .5) * innerHeight - 4, s); } else KO.say(-99, 0, "");
}
const f = new V3(), u = new V3(), hd = new V3(), kq = new THREE.Quaternion(); let last = performance.now(), first = true;
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last, dt = Math.min(.05, ms / 1000); last = now; t += dt;
  if (keys.size) { const k = dt * 1.5 / Math.sqrt(zoomNow()); if (keys.has("ArrowLeft")) tyaw += k; if (keys.has("ArrowRight")) tyaw -= k; if (keys.has("ArrowUp")) tpitch = clamp(tpitch + k, -1.35, 1.35); if (keys.has("ArrowDown")) tpitch = clamp(tpitch - k, -1.35, 1.35); }
  const e = 1 - Math.exp(-dt * 26); yaw += (tyaw - yaw) * e; pitch += (tpitch - pitch) * e;
  walk(dt); const at = BODY[body].at; cam.position.set(...at); if (body === "koi") { cam.position.x += .05 * Math.sin(t * .5); cam.position.y += .03 * Math.sin(t * .8); } else if (body === "hito") cam.position.y += .006 * Math.sin(t * 1.5);
  if (gyOn && gy) { kq.setFromAxisAngle(u.set(0, 1, 0), gyOff + (tyaw - yaw) * 0); cam.quaternion.copy(kq).multiply(qG); f.set(0, 0, -1).applyQuaternion(cam.quaternion); if (drag) { } } else { eu.set(pitch, yaw, 0, "YXZ"); cam.quaternion.setFromEuler(eu); f.set(0, 0, -1).applyQuaternion(cam.quaternion); }
  over += (overT - over) * (1 - Math.exp(-dt * 2.1)); if (over > .001) { const e = over * over * (3 - 2 * over); cam.position.lerp(...(innerWidth < innerHeight ? [u.set(4.5, 54, 20)] : [u.set(3, 38, 14)]), e); kq.setFromEuler(eu.set(-1.2, 0, 0, "YXZ")); cam.quaternion.slerp(kq, e); f.set(0, 0, -1).applyQuaternion(cam.quaternion); }
  W.over(over); const put = []; for (const i in tags) { const e = tags[i], on = over > .82 && found.has(i); if (on) { u.set(...(i === "kane" ? [-7.5, 0, 12.9] : i === "kaze" ? [-8, 6, -9] : S[i].p)).project(cam); const w = e.offsetWidth / 2 + 5, X = clamp((u.x * .5 + .5) * innerWidth, 58, innerWidth - 58); let Y = (.5 - u.y * .5) * innerHeight + ({ koi: 26, donguri: -6, nezumi: 18, ogawa: -8 }[i] || 0); for (let n = 0; n < 12; n++) { const o = put.find(o => Math.abs(o[0] - X) < o[2] + w && Math.abs(o[1] - Y) < 25); if (!o) break; Y = o[1] + 25.5; } put.push([X, Y, w]); e.style.transform = `translate(-50%,-50%) translate(${X}px,${Y}px)`; } e.style.opacity = on ? 1 : 0; }
  u.set(0, 1, 0).applyQuaternion(cam.quaternion);
  if (snd) {
    snd.listen([cam.position.x, cam.position.y, cam.position.z], [f.x, f.y, f.z], [u.x, u.y, u.z]); events(dt);
    // いちばん正面に近い、いま鳴っている音に耳が向く
    let best = null, ba = 9; if (near && near.k < 1 && !near.back) best = near.id; else if (body !== "koi" && !overT && !dark) for (const i of IDS) { if (!sounding(i) || (i === "ka" && kaT < 0)) continue; const r = snd.rel(i), lim = i === "ka" ? .62 : i === "kaze" ? .5 : i === "kane" ? .3 : i === cur ? .3 : .23; if (r.angle < lim && r.angle / lim < ba) { ba = r.angle / lim; best = i; } }
    if (best !== cur) { cur = best; dwell = 0; } else if (cur) dwell += dt;
    if (cur && dwell > .55 && dwell - dt <= .55) { const r = snd.rel(cur), nw = !found.has(cur); found.add(cur); lastFind = t; clearTimeout(laterT); say(S[cur].n, (cur === "ka" ? "耳のそば" : dist(r.d)), nw || body !== "hito" ? S[cur].t : "", 4600); if (!near && body === "hito" && STOP[cur]) { offer = cur; $("#near").textContent = "そっと近づく"; $("#near").hidden = false; nearT = t + 7; } $("#cnt").textContent = `${found.size} / ${IDS.length}`; if (found.size === IDS.length && !done) { done = true; laterT = setTimeout(() => { setMap(true); laterT = setTimeout(() => say("いまいる場所では？", "", "画面を伏せて、いちばん遠い音のするほうを、指さしてみる。", 16000), 7000); }, 5200); } }
    if (cur && dwell > .3 && !drag && !gyOn && !keys.size && cur !== "kaze" && cur !== "ka" && !(near && near.k < 1)) { const p = S[cur].p, dx = p[0] - cam.position.x, dy = p[1] - cam.position.y, dz = p[2] - cam.position.z, k = 1 - Math.exp(-dt * 3.4), y = Math.atan2(-dx, -dz); if (Math.hypot(dx, dy, dz) < 60) { tyaw += Math.atan2(Math.sin(y - tyaw), Math.cos(y - tyaw)) * k; tpitch += (Math.atan2(dy, Math.hypot(dx, dz)) - tpitch) * k; } }
    for (const [i, s] of snd.src) s.focus = (s.body || 1) * (cur && dwell > .25 ? (i === cur ? 1.5 : .6) : 1);
    if (!near && !$("#near").hidden && t > nearT && !cur) $("#near").hidden = true; if (dark && quiz) { for (const [i, s] of snd.src) s.focus = i === quiz.id ? 1.5 : .4; if (!quiz.wait && nextEv[quiz.id] > t + 3.4 && QZ.includes(quiz.id) && quiz.id !== "suzumushi") { const L = { shika: 6, kane: 9, koi: 2.6, donguri: 2.2 }[quiz.id]; nextEv[quiz.id] = t + L; } }
    snd.update(); if (!dark || peek) spread(); dial();
    const L = W.ear, c = cur && body !== "koi" ? S[cur] : null; if (c && cur !== "kane" && cur !== "kaze" && cur !== "ka") { const d = Math.min(2.2, c.size * 1.6 + .3); L.position.set(c.p[0] + (cam.position.x - c.p[0]) * .12, c.p[1] + d, c.p[2] + (cam.position.z - c.p[2]) * .12); L.intensity += (d * d * 1.5 * Math.min(1, dwell * 2.4) - L.intensity) * Math.min(1, dt * 8); } else L.intensity *= Math.exp(-dt * 5);
    W.mouse.position.set(S.nezumi.p[0], S.nezumi.p[1] - .03 + (S.nezumi.k < 1 ? .012 * Math.abs(Math.sin(t * 26)) : 0), S.nezumi.p[2]);
    W.swim(t);
    const wv = Math.sin(t * 90) * .06; W.wings[0].rotation.y = -.10 + wv; W.wings[1].rotation.y = .10 - wv; W.deer.rotation.x = t < (hold.shika || 0) ? -.03 : 0;
    { const P = W.trailP, on = kaT >= 0 && body === "hito"; W.trail.visible = on; if (on) { if (kaT < .05) for (let i = 0; i < W.trailN; i++) P.set(S.ka.p, i * 3); P.copyWithin(0, 3); P.set(S.ka.p, (W.trailN - 1) * 3); W.trailG.attributes.position.needsUpdate = true; } }
  }
  if (snd && trace) trace({ dt, cam, head: over > .001 ? hd.set(...HOME).lerp(cam.position, 1 - over) : cam.position, over, w: innerWidth, h: innerHeight, show: i => body === "koi" && !S[i].a.inWater ? 0 : dark ? (peek && quiz && (i === quiz.id || fin && quiz.log.some(l => l.id === i)) ? 1 : 0) : i === cur ? 1 : found.has(i) || overT ? (found.has(i) ? .5 : 0) : 0 });
  if (peek && quiz) fan(); W.water.uW.value.fromArray(S.ogawa.p); W.water.uWk.value += ((cur === "ogawa" ? 1 : 0) - W.water.uWk.value) * Math.min(1, dt * 5);
  if (KO.m) kobitoTick(dt);
  if (W.ok && (!dark || peek || first)) W.frame(t, dt, ms, fin ? .72 : .6 + (started ? .4 * found.size / IDS.length : 0), zoomNow());
  if (first && W.ok) { first = false; $("#c").classList.add("on"); window.__ready = performance.now(); window.__build = window.__ready - T0; setTimeout(() => kobito().catch(e => console.warn("こびっとを読み込めませんでした：", e?.message ?? e)), 60); }
}
requestAnimationFrame(frame);
window.__app = { get trace() { return trace; }, ready, S, IDS, BODY, W, found, approach, setMap, setDark, answer, get quiz() { return quiz; }, get near() { return near; }, get cur() { return cur; }, get body() { return body; }, get yaw() { return yaw; }, get t() { return t; }, look(y, p = 0) { tyaw = yaw = y; tpitch = pitch = p; }, face(id) { const a = BODY[body].at, p = S[id].p, d = p.map((v, i) => v - a[i]); this.look(Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))); }, fire(id) { nextEv[id] = 0; }, findAll() { for (const i of IDS) found.add(i); } };
