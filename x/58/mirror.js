/* mirror.js ── いまの時刻と空を島に映す（2026-12-01 本人「ミラーワールド」）
   ・時刻：端末の現地時刻。太陽の高さと向きは、緯度と経度から計算する（近似式）。空の明るさ・光の色・夜を変える。
   ・気象：気象庁の府県予報（兵庫県・淡路島の南部）。出典：気象庁ホームページ。届かなければ、季節と時刻からの模式（「模式」と出す）
   ・場所：端末が位置を許したときだけ使う。保存も送信もしない。気象の問い合わせは小数第 1 位（約 10 km）に丸めた座標だけ。
     許しがなければ大宮（氷川参道のあたり）。画面には「いまの○○の空」とだけ出す。
   ・雨は細い線、雪は小さな粒（光らせない）。歩いているときだけ、目のまわりに少しだけ降らせる。
   ・確かめ用：?t=19:00（時刻）&wx=clear|cloud|rain|snow|fog（天気） */
import * as THREE from "three";
const Q = window.__qw, { S, R, cam, MOB, RM } = Q;
const P = new URLSearchParams(location.search);
let sun = null, hemi = null; S.traverse(o => { if (o.isDirectionalLight && !sun) sun = o; if (o.isHemisphereLight && !hemi) hemi = o; });
const B = { sunI: sun ? sun.intensity : 2.4, hemiI: hemi ? hemi.intensity : 1, hemiC: hemi ? hemi.color.clone() : new THREE.Color(1, 1, 1), exp: R.toneMappingExposure, bgk: null, envI: null, fog: S.fog ? S.fog.color.clone() : new THREE.Color(.7, .76, .8) };
const M = window.__mirror = { fogK: 1, fogC: S.fog ? S.fog.color.clone() : null, alt: 45, wx: "clear", hum: 60, temp: null, wind: 2, src: "模式", place: "淡路島" };
let lat = 35.92, lon = 139.63;

/* ---- 時刻と太陽 */
function now() { const d = new Date(); const t = P.get("t"); if (t && /^\d{1,2}(:\d{2})?$/.test(t)) { const [h, m] = t.split(":").map(Number); d.setHours(h, m || 0, 0, 0); } return d; }
function sunPos(d) {
  const rd = Math.PI / 180, n = d.getTime() / 864e5 + 2440587.5 - 2451545;
  const L = (280.46 + .9856474 * n) % 360, g = ((357.528 + .9856003 * n) % 360) * rd, lam = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rd, eps = 23.439 * rd;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)), ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
  const ha = ((280.46061837 + 360.98564736629 * n + lon) % 360) * rd - ra, la = lat * rd;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));   /* 北から時計回り */
  return { alt: alt / rd, az };
}

/* ---- 天気 */
const NAME = { clear: "晴れ", cloud: "くもり", rain: "雨", snow: "雪", fog: "霧" };
function fromCode(c) { if (c <= 1) return "clear"; if (c <= 3) return "cloud"; if (c === 45 || c === 48) return "fog"; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "snow"; if (c >= 51) return "rain"; return "cloud"; }
function model() {   /* 届かないときの模式：季節と時刻から（毎日同じ日なら同じ答え） */
  const d = now(), mo = d.getMonth(), seed = (d.getFullYear() * 400 + mo * 31 + d.getDate()) * 9301 % 233280 / 233280;
  const wet = [.35, .35, .45, .45, .5, .7, .65, .55, .6, .5, .4, .35][mo];
  M.wx = seed < wet * .45 ? (mo <= 1 || mo === 11 ? (seed < .08 ? "snow" : "cloud") : "rain") : seed < wet ? "cloud" : "clear";
  M.hum = Math.round(45 + wet * 40 + (d.getHours() < 8 ? 12 : 0)); M.temp = null; M.wind = 2; M.src = "模式";
}
async function fetchWx() {
  if (P.get("wx")) { M.wx = P.get("wx"); M.hum = M.wx === "fog" ? 97 : M.wx === "rain" ? 90 : 60; M.src = "確かめ用"; label(); return; }
  try {
    /* 12-02 本人：天気は淡路島（国生みの島）。気象庁の府県予報（兵庫県・南部＝洲本ほか）の「今日」を写す。位置は取らない。出典：気象庁ホームページ */
    const u = "https://www.jma.go.jp/bosai/forecast/data/forecast/280000.json";
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 6000);
    const r = await fetch(u, { signal: ac.signal, credentials: "omit", referrerPolicy: "no-referrer" }); clearTimeout(tm);
    const j = await r.json(), ts = j && j[0] && j[0].timeSeries; if (!ts) throw 0;
    const ar = ts[0].areas.find(a => a.area && a.area.code === "280010") || ts[0].areas[0], c = +String(ar.weatherCodes[0])[0], wd = String((ar.winds || [""])[0]);
    M.wx = c === 1 ? "clear" : c === 2 ? "cloud" : c === 3 ? "rain" : c === 4 ? "snow" : "clear";
    M.hum = M.wx === "rain" ? 88 : M.wx === "snow" ? 85 : M.wx === "cloud" ? 70 : 58; M.wind = /強く/.test(wd) ? (/やや/.test(wd) ? 6 : 9) : 3; M.cloud = M.wx === "clear" ? 15 : 75;
    let t = null; for (const s2 of ts) for (const a of s2.areas || []) if (a.area && a.area.code === "63571" && a.temps) for (const v of a.temps) if (t == null && v !== "") t = +v; M.temp = Number.isFinite(t) ? t : null;
    M.src = "気象庁";
  } catch (e) { model(); }
  label();
}

/* ---- 画面の一行（歩いているときだけ・左上） */
const el = document.createElement("div"); el.id = "wxl";
const st = document.createElement("style");
st.textContent = `@media (max-width:767px){#wxl{max-width:calc(100vw - 150px)!important;font-size:12px!important;line-height:1.35!important}#wxl small{display:block!important;font-size:12px!important;opacity:.85}body.walk #wProg{transform:translateY(12px)}#wxl{white-space:nowrap}body.walk #wHud{top:calc(env(safe-area-inset-top,0px) + 106px)!important}body.walk #wSub{top:calc(env(safe-area-inset-top,0px) + 92px)!important}}#wxl{position:fixed;left:16px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:30;display:none;max-width:44vw;color:#efe9dc;font:500 12px/1.5 "Shippori Mincho",serif;letter-spacing:.06em;text-shadow:0 0 2px #000,0 1px 3px rgba(0,0,0,.9),0 0 10px rgba(0,8,12,.8);pointer-events:none}#wxl small{display:block;font-size:12px;opacity:.8}body.walk #wxl{display:block}@media (max-width:767px){#wxl{top:calc(env(safe-area-inset-top,0px) + 16px);font-size:12px;max-width:52vw}}`;
document.head.appendChild(st); document.body.appendChild(el);
function label() { if (M.src === "気象庁" && M._note === undefined && el.offsetParent) { M._note = 1; setTimeout(() => { M._note = 0; label(); }, 12000); }   /* r37 本人：一度だけ添える */
  const t = M.temp != null ? ` ${Math.round(M.temp)}℃` : "", hour = now().getHours(), when = M.alt < -6 ? "夜" : M.alt < 8 ? (hour < 12 ? "朝" : "夕方") : "";
  if (innerWidth < 768) { el.innerHTML = `天気：${M.place} ${when ? when + "・" : ""}${NAME[M.wx] || ""}${t}<small>${M.src === "気象庁" ? "出典：気象庁" : "（模式）季節と時刻から"}</small>`; return; }   /* 12-03 PC と同じ書き方・出典も出す */   /* 12-02 r39 UX：スマホは 1 行。出典は ≡ の中 */
  el.innerHTML = `天気：${M.place} ${when ? when + "・" : ""}${NAME[M.wx] || ""}${t}<small>${M.src === "気象庁" && M._note ? "島の天気は淡路島（国生みの島）の空を写しています・" : ""}${M.src === "気象庁" ? "出典：気象庁ホームページ" : M.src === "確かめ用" ? "確かめ用の天気" : "（模式）季節と時刻から"}</small>`;
}

/* ---- 雨（線）と雪（粒）：目のまわり 28 m の箱の中だけ。光らせない */
const BOX = 28, HGT = 14;
function makeRain() {
  const n = MOB ? 420 : 1000, p = new Float32Array(n * 6), s = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * BOX, y = Math.random() * HGT, z = (Math.random() - .5) * BOX; p.set([x, y, z, x, y, z], i * 6); s[i * 2] = 0; s[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("e", new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uW: { value: new THREE.Vector2(0, 0) }, uC: { value: new THREE.Vector3(0, 0, 0) } },
    vertexShader: `attribute float e;uniform float uT;uniform vec2 uW;uniform vec3 uC;varying float vA;void main(){vec3 p=position;float y=mod(p.y-uT*9.,${HGT}.);p.y=y-e*.55;p.xz+=uW*(y-${HGT / 2}.)*.06;p.xz=mod(p.xz-uC.xz+${BOX / 2}.,${BOX}.)-${BOX / 2}.-uW*e*.05;/* r54 線の両はしを同じ所で折り返す（片はしだけ折り返して画面を横切る長い直線になっていた） */vA=smoothstep(0.,2.,y)*smoothstep(${HGT}.,${HGT - 3}.,y);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA*=smoothstep(26.,4.,-mv.z);}`,
    fragmentShader: `varying float vA;void main(){gl_FragColor=vec4(.78,.82,.86,.32*vA);}` });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 5; return o;
}
function makeSnow() {
  const n = MOB ? 500 : 1100, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - .5) * BOX, Math.random() * HGT, (Math.random() - .5) * BOX], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uW: { value: new THREE.Vector2(0, 0) }, uC: { value: new THREE.Vector3() }, uS: { value: (MOB ? 2.2 : 2.6) * Math.min(2, devicePixelRatio || 1) } },
    vertexShader: `uniform float uT,uS;uniform vec2 uW;uniform vec3 uC;varying float vA;void main(){vec3 p=position;float k=fract(sin(dot(p.xz,vec2(12.9,78.2)))*437.5);float y=mod(p.y-uT*(.7+k*.5),${HGT}.);p.y=y;p.x+=sin(uT*.8+k*6.)*.35+uW.x*y*.15;p.z+=cos(uT*.6+k*5.)*.35+uW.y*y*.15;p.xz=mod(p.xz-uC.xz+${BOX / 2}.,${BOX}.)-${BOX / 2}.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uS*clamp(8./-mv.z,.6,2.2);vA=smoothstep(0.,1.5,y)*smoothstep(26.,4.,-mv.z);}`,
    fragmentShader: `varying float vA;void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;gl_FragColor=vec4(.84,.85,.87,.75*vA);}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 5; return o;
}
const rain = makeRain(), snow = makeSnow(); S.add(rain, snow);

/* ---- 毎こま：光・空・霧の色・降るもの */
const skyC = new THREE.Color(.6, .62, .64); M.sky = skyC; /* r37 P2：雲の空を灰色の平らな面にしない＝天頂は暗く地平は明るい諧調と、層になった雲のむら（端末で描く・素材なし） */
const ovC = document.createElement("canvas"); ovC.width = 512; ovC.height = 256; const ovT = new THREE.CanvasTexture(ovC); ovT.mapping = THREE.EquirectangularReflectionMapping; ovT.colorSpace = THREE.SRGBColorSpace; let ovLast = -1e9; const ovK = new THREE.Color();
const ovBl = (() => { let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; return Array.from({ length: 70 }, () => [R() * 512, 30 + R() * 100, 30 + R() * 90, 6 + R() * 14, R() < .55 ? 1 : -1, .05 + R() * .07]); })();
function drawOv(c) { const x = ovC.getContext("2d"), st = k => ovK.copy(c).multiplyScalar(k).getStyle(); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, st(.62)); g.addColorStop(.32, st(.85)); g.addColorStop(.49, st(1.22)); g.addColorStop(.52, st(1.12)); g.addColorStop(1, st(.8)); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  for (const [px, py, rx, ry, s, a] of ovBl) for (const dx of [-512, 0, 512]) { const gg = x.createRadialGradient(px + dx, py, 0, px + dx, py, rx); gg.addColorStop(0, s > 0 ? `rgba(255,255,255,${a})` : `rgba(20,24,30,${a})`); gg.addColorStop(1, "rgba(0,0,0,0)"); x.save(); x.translate(px + dx, py); x.scale(1, ry / rx); x.translate(-(px + dx), -py); x.fillStyle = gg; x.fillRect(px + dx - rx, py - rx, rx * 2, rx * 2); x.restore(); }
  ovT.needsUpdate = true; } const night = new THREE.Color(.035, .05, .085), dusk = new THREE.Color(.86, .6, .46), grey = new THREE.Color(.24, .255, .275), pale = new THREE.Color(.84, .9, .94), tmp = new THREE.Color();
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const noon = () => { const d = new Date(now()); d.setHours(12, 30, 0, 0); return d; };   /* r38 本人「島はいつも昼」：光は昼に固定。天気だけ淡路島の今日 */
let mori = 0, last = 0, sp = sunPos(noon()), lastSun = 0; M.alt = sp.alt;
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ts - last) / 1000 || 0); last = ts;
  if (ts - lastSun > 20000) { sp = sunPos(noon()); lastSun = ts; M.alt = sp.alt; }
  const a = sp.alt, dayR = sm(-6, 10, a), day = dayR, warm = (1 - sm(4, 26, a)) * sm(-6, 2, a), wet = ({ clear: .1, cloud: .65, fog: .75, rain: .85, snow: .8 }[M.wx] ?? .3) * .42;   /* 12-06 本人：雨でも昼の明るさと色を保つ */   /* r38：雨でも見える明るさに */
  if (B.bgk == null && S.background && S.background.isTexture) { B.hdr = S.background; B.bgk = S.backgroundIntensity ?? 1; B.envI = S.environmentIntensity ?? .55; B.fog.copy(S.fog.color); }
  /* くもり・雨・雪・霧の空は、晴れの空の写真でなく、一様な雲の色（霧の色と同じ）にする */
  const over = (M.wx === "rain" || M.wx === "snow" || M.wx === "fog" || wet >= .6) && B.hdr;   /* 12-06 雨は明るい曇り空に */ if (over) { if (S.background !== ovT) { S.background = ovT; ovLast = -1e9; } } else if (B.hdr && (S.background === skyC || S.background === ovT)) S.background = B.hdr;
  /* 森の中を歩いている間は、木かげの空の光を足す（島はいつも昼。くもりの日に、森の地面が真っ黒に沈んでいた：2027-01-03） */
  { const W = window.__walk, r = W && W.on ? Math.hypot((cam.position.x + 48) / 20, (cam.position.z + 3) / 18) : 9; mori += ((1 - sm(.7, 1.3, r)) - mori) * Math.min(1, dt * 2); }
  if (sun) { const d = Math.cos(a * Math.PI / 180); sun.position.set(Math.sin(sp.az) * d * 120, Math.max(8, Math.sin(Math.max(a, 4) * Math.PI / 180) * 120), -Math.cos(sp.az) * d * 120);
    sun.intensity = B.sunI * sm(-2, 8, a) * (1 - .45 * wet); sun.color.setRGB(1, .97 - .35 * warm, .9 - .5 * warm); if (Q.WU) Q.WU.sd.value.copy(sun.position).normalize(); }
  if (hemi) { hemi.intensity = B.hemiI * (.16 + .84 * day) * (1 - .2 * wet) * (1 + 1.7 * mori); hemi.color.copy(B.hemiC).lerp(tmp.setRGB(.45, .55, .8), 1 - day); }
  if (B.bgk != null) { const k = (.05 + .95 * dayR) * (1 - .3 * wet); S.backgroundIntensity = B.bgk * k; if ("environmentIntensity" in S) S.environmentIntensity = B.envI * (.18 + .82 * day) * (1 - .25 * wet) * (1 + 1.7 * mori); if (Q.WU) Q.WU.envK.value = B.bgk * k; }
  /* 霧の色：地平の霞 → 朝夕は橙・くもりは灰・夜は藍。記録の地区は淡いデジタルの霞 */
  const W = window.__walk;
  tmp.copy(B.fog).lerp(grey, wet * .45).lerp(dusk, warm * .45 * (1 - wet))   /* 12-01：霧の朝の地平が桃色ぎみ＝湿った空ほど朝夕の色を入れない */.lerp(night, (1 - dayR) * .55); if (W && W.on && W.isB) tmp.lerp(pale, .35 * day);
  M.fogC = tmp.clone(); if (Q.WU && Q.WU.wet) Q.WU.wet.value += (Math.max(0, Math.min(1, (wet - .3) / .55)) - Q.WU.wet.value) * Math.min(1, dt * 2);   /* 雨・くもりの海は灰色に沈め、日の照り返しを消す */ if (over) { skyC.copy(tmp).lerp(pale, .35).multiplyScalar(.92); if (ts - ovLast > 2500) { drawOv(skyC); ovLast = ts; } S.backgroundIntensity = 1; } if (S.fog && !(window.__yumeHaze > .01)) S.fog.color.copy(tmp);
  /* 霧の距離の倍率：天気・湿度・朝夕 */
  const fk = { clear: 1, cloud: .9, rain: .86, snow: .8, fog: .36 }[M.wx] ?? 1; M.fogK = fk * (1.12 - .32 * Math.min(1, (M.hum || 60) / 100)) * (1 - .18 * warm);
  /* 降るもの */
  const on = !!(W && W.on) && !RM, wv = new THREE.Vector2(Math.cos(.8), Math.sin(.8)).multiplyScalar(Math.min(8, M.wind || 1));
  rain.visible = on && M.wx === "rain"; snow.visible = on && M.wx === "snow";
  for (const o of [rain, snow]) if (o.visible) { o.position.set(cam.position.x, cam.position.y - HGT / 2 + 2, cam.position.z); const u = o.material.uniforms; u.uT.value += dt; u.uW.value.copy(wv); u.uC.value.copy(o.position); }
}
requestAnimationFrame(frame);

/* ---- 起動のあとで気象を読む（淡路島の天気・位置は取らない） */
setTimeout(() => { model(); label(); fetchWx(); }, 2500);
/* 12-01 本人：位置はたずねない。天気は淡路島（気象庁の予報）、太陽の高さは端末の時計で */
setInterval(() => { if (!document.hidden) fetchWx(); }, 15 * 60 * 1000);
setInterval(() => { if (M._note === undefined) label(); }, 1500);   /* 歩きはじめに一度だけ添えるため */
