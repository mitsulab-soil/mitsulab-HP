/* © mitsulab. Qualia/omiya ── アクターの相互関係（2026-11-13 本人承認）
   環境を、静かに置かれた情報ではなく「受けとって働きかけるアクターどうしの連なり」として動かす。
   ユクスキュルの機能環（知覚世界と作用世界）にならい、どのアクターも 4 つを持つ：
     受けとるもの（senses）・働きかけるもの（acts）・時間の速さ（tau）・いまの状態（state）。
   あるアクターの働きかけが、別のアクターの受けとるものになる。台本は書かず、単純な決まりの重なりだけで動く。
   向きは出典で確かめたものだけ。強さ・数・場所は模式（実測ではない）。出典は「出典・クレジット」に畳む。
   データの役割：端末の時計・太陽の高さ（NOAA の近似＝kit/sunpos.js）・季節の暦・地形と木の配置が最初の状態を決め、
   ずれたら直す（データ同化の考え方）。外の API は使っていない。歩く人の位置・行動は外へ送らず、保存もしない。
   軽さ：見えている範囲（カメラのまわり 72 m 四方・4 m の升）だけを 2 Hz で計算。粒は合わせて 200 前後。 */
import * as THREE from "three";

const AUT = new THREE.Color(0xd8a050), BROWN = new THREE.Color(0x5c4028), FRESH = new THREE.Color(0xa86e34), MATB = new THREE.Color(0x7a5c48), WHITE = new THREE.Color(0xffffff), CELL = 4, N = 18, HALF = CELL * N / 2;          // 72 m 四方
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// さいたまの月平均気温（気象庁 平年値 1991–2020・さいたま。丸めた値）
const TA_MONTH = [4.0, 5.0, 8.6, 13.9, 18.9, 22.2, 26.0, 27.2, 23.4, 17.6, 11.6, 6.4];

export const SOURCES = [
  "機能環（知覚世界と作用世界）：J. v. ユクスキュル／G. クリサート『生物から見た世界』日高敏隆・羽田節子 訳（岩波文庫, 2005）",
  "太陽の位置：NOAA Global Monitoring Laboratory「Solar Calculation Details」の近似式",
  "気温の季節：気象庁「平年値（1991–2020）さいたま」",
  "日なたの舗装は高温になり、樹冠の陰で表面温度が下がる：環境省「ヒートアイランド対策ガイドライン 平成24年度版」",
  "ミツバチは気温が低いと採餌を控え、高温では採餌のしかたを変える（向きのみ。陰の花へ寄る強さと、寄りやすい温度 26℃ は模式の値）：B. Heinrich『The Hot-Blooded Insects』(Harvard Univ. Press, 1993)／P. D. Cooper et al. 1985, J. Exp. Biol. 114:1–15",
  "ケヤキの芽吹き・黄葉・落葉の時期、サクラ・ヤツデの花期：『山溪ハンディ図鑑 樹に咲く花』（山と溪谷社, 2000。離弁花 1・2）",
  "ミミズなど土の生き物は土の湿りと温度で活動が変わる（土の生き物から湿りへの働きかけは入れていない。湿りを保つのは落ち葉の働き）：C. A. Edwards & P. J. Bohlen『Biology and Ecology of Earthworms』3rd ed. (Chapman & Hall, 1996)",
  "根が水を吸い、葉から蒸散して空気が湿る：L. Taiz & E. Zeiger『Plant Physiology』3rd ed. (Sinauer, 2002)",
  "夜の灯りに虫が集まる：A. C. S. Owens & S. M. Lewis 2018, Ecol. Evol. 8:11337",
  "街灯のまわりでコウモリが虫を捕り、こだまの間が詰まる：J. Rydell 1992, Funct. Ecol. 6:744–750（別の種の研究。向きのみ）／D. R. Griffin et al. 1960, Anim. Behav. 8:141",
  "アブラコウモリは冬に冬眠する：『日本の哺乳類 改訂2版』（東海大学出版会, 2008）",
  "落ち葉は土の表面からの蒸発を減らして湿りを保ち、土の温度の変化をやわらげ、土の生き物の餌になる：E. J. Sayer 2006, Biol. Rev. 81:1–31／Edwards & Bohlen 1996（落ち葉の量・分解の速さ・強さ、餌の効きがすぐ出ることは模式）",
  "模式（出典で確かめていない決まり）：落ち葉が夏までに減る速さ（夏も三割は残す）、落ち葉は土の温度にだけ効かせ地表の温度の粒には入れていないこと。ミツバチ・虫・落ち葉の粒は見やすさのため実寸より大きく描く。表示は見る人に近い灯り 4 つだけに虫とこだまを描く（決まりはすべての灯りで同じ）。夜明けの露で土が湿ること、花の温度に地表の温度の升を当てること、灯りに虫が集まる時期（4〜10 月）、コウモリが飛ぶ月の境（4〜10 月）、草の花の時期、梅雨・秋雨のころの湿り。いずれも強さ・時期とも模式",
  "音のセンサーは今は置いていない（テスト開発中）。ここでの記録は模式。灯り（点線の光の柱）・花の場所も模式で、実際の位置ではない",
];

export function attachActors(q, opt = {}) {
  const D = q.D?.(); if (!D || !q.world || !q.camera) return null;
  const MOBILE = matchMedia("(pointer:coarse)").matches || innerWidth < 820;
  const P = new URLSearchParams(location.search);
  const world = q.world, cam = q.camera, gy = (x, z) => { const y = q.groundAt?.(x, z); return Number.isFinite(y) ? y : 8; };
  const OV = {}; const DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);   // 確かめ用の上書き（?act=月-時 例 7-13 ／ ?wet=1）。歩く人の体験の中だけ
  if (DEV) { const a = P.get("act"); if (a) { const [m, h] = a.split("-").map(Number); if (m) OV.month = m; if (Number.isFinite(h)) OV.hour = h; } if (P.get("wet")) OV.wet = +P.get("wet"); }

  /* ── 場の升（受けとるもの・働きかけるものが書きこまれる共有の地） ── */
  const F = { x0: 1e9, z0: 1e9, Ts: new Float32Array(N * N), shade: new Float32Array(N * N), paved: new Uint8Array(N * N), side: new Uint8Array(N * N), wet: new Float32Array(N * N), lit: new Float32Array(N * N), hum: new Float32Array(N * N), light: new Float32Array(N * N), init: false };
  const cl = D.cl.filter((_, i) => i % 3 === 0);
  const distLine = (x, z) => { let b = 1e9; for (const p of cl) { const e = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (e < b) b = e; } return Math.sqrt(b); };
  let keyaki = [], sakura = [];

  /* ── 街灯（模式の位置：参道の中心線に沿って 40 m ごと・左右交互）。欅の陰の奥には置かない ── */
  const lamps = [];
  { const L = D.cl; let next = L[0][3] + 20, side = 1;
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (b[3] < next) continue; const tx = b[0] - a[0], tz = b[2] - a[2], l = Math.hypot(tx, tz) || 1; const x = b[0] - tz / l * 4.2 * side, z = b[2] + tx / l * 4.2 * side; lamps.push({ x, z, y: gy(x, z), ins: 0, echo: 0, bat: Math.random() * 6.28 }); side = -side; next += 40; } }
  // 灯りの位置は確かめられる資料が見つからないため模式。柱の 3D は立てず、夜だけ点線の光の柱（デジタルの印）で示す
  const poleM = new THREE.LineDashedMaterial({ color: 0xffd9a0, dashSize: .18, gapSize: .14, transparent: true, opacity: 0, depthWrite: false, fog: true });
  const pv = []; for (const l of lamps) pv.push(l.x, l.y, l.z, l.x, l.y + 3.4, l.z);
  const poleGeo = new THREE.BufferGeometry(); poleGeo.setAttribute("position", new THREE.Float32BufferAttribute(pv, 3));
  const poles = new THREE.LineSegments(poleGeo, poleM); poles.computeLineDistances(); poles.frustumCulled = false; poles.name = "actors_lamps";
  const headM = { emissiveIntensity: 0 }, heads = new THREE.Object3D(); world.add(poles, heads);

  /* ── 花の場所（模式）：春はサクラの樹冠、晩秋〜冬はヤツデ（陰に強い低木）を欅の根元の外側に ── */
  let sd = 4177; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const flowers = [];
  function plant() {   // 木の配置が読みこまれてから一度だけ
    const trees = q.TREE?.list || window.__TREE?.list || []; if (!trees.length) return false;
    keyaki = trees.filter(t => t.sp === "keyaki"); sakura = trees.filter(t => t.sp === "sakura");
  for (const t of sakura) flowers.push({ x: t.x, z: t.z, h: 5 + 3 * rnd(), kind: "sakura" });
    { const L = D.cl; let next = L[0][3];   // 参道の両側 5〜10 m に、6 m ごとの低い花（模式）。陰か日なたかは場の升が決める（種は場所で選ばない）
      for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (b[3] < next) continue; next += 6; const tx = b[0] - a[0], tz = b[2] - a[2], l = Math.hypot(tx, tz) || 1;
        for (const sd2 of [-1, 1]) { const o = (5 + 5 * rnd()) * sd2; flowers.push({ x: b[0] - tz / l * o, z: b[2] + tx / l * o, h: .5 + .6 * rnd(), kind: rnd() < .5 ? "yatsude" : "kusa" }); } } }
    return true;
  }

  /* ── 時間と季節（端末の時計＋太陽の高さ） ── */
  function clock() {
    const d = new Date(); const month = OV.month || d.getMonth() + 1, day = d.getDate(), hour = OV.hour ?? (d.getHours() + d.getMinutes() / 60);
    let el = q.sunAE?.[1] ?? 30;
    if (OV.hour != null) el = 62 * Math.sin(Math.PI * (hour - 6) / 12) * (0.55 + 0.45 * Math.cos((month - 6.5) / 6 * Math.PI)) - (hour < 6 || hour > 18 ? 20 : 0);
    const az = OV.hour != null ? 90 + (hour - 6) * 15 : (q.sunAE?.[0] ?? 180);
    const mf = month - 1 + day / 31; const ta0 = TA_MONTH[Math.floor(mf) % 12] * (1 - mf % 1) + TA_MONTH[(Math.floor(mf) + 1) % 12] * (mf % 1);
    const Ta = ta0 + 4.2 * Math.cos((hour - 14) / 24 * 2 * Math.PI);   // 日較差（模式）
    const doy = (month - 1) * 30.4 + day;
    const leaf = smooth(100, 125, doy) * (1 - smooth(310, 340, doy));   // ケヤキの葉：4 月中旬に開き、11 月後半〜12 月に落ちる
    const autumn = smooth(298, 325, doy) * (1 - smooth(345, 360, doy));   // ケヤキの黄葉（11 月）
    const litter = doy >= 300 ? .3 + .7 * smooth(310, 345, doy) : doy < 160 ? 1 - .7 * smooth(60, 160, doy) : .3, falling = smooth(305, 320, doy) * (1 - smooth(338, 352, doy));   // 落ち葉の量（冬に残り夏までに減る＝模式。模式の欄に明記）と、いま落ちている量
    const bloom = { sakura: Math.max(0, 1 - Math.abs(doy - 95) / 14), yatsude: smooth(300, 318, doy) * (1 - smooth(350, 365, doy)) + (doy < 15 ? .5 : 0), kusa: smooth(90, 120, doy) * (1 - smooth(290, 320, doy)) };
    return { month, hour, el, az, Ta, leaf, autumn, litter, falling, bloom, night: el < -6, I: clamp(Math.sin(Math.max(0, el) * Math.PI / 180) * 1.15) };
  }

  /* ── アクター：受けとるもの・働きかけるもの・時間の速さ・いまの状態 ── */
  const A = {
    keyaki: { name: "欅", senses: ["日射", "土の水"], acts: ["陰", "蒸散（空気の湿り）"], tau: "百年（季節で葉）", state: { age: 100, leaf: 0, uptake: 0 } },
    soil: { name: "土（土の生き物）", senses: ["土の湿り", "土の温度"], acts: ["動く音"], tau: "時間〜日", state: { act: 0 } },
    bee: { name: "ミツバチ", senses: ["花", "温度"], acts: ["花へ寄る"], tau: "秒", state: { n: 0, shadeShare: 0 } },
    bat: { name: "コウモリ", senses: ["虫（こだまの返り）"], acts: ["こだま"], tau: "ミリ秒〜秒", state: { rate: 0 } },
    pave: { name: "舗装", senses: ["日射"], acts: ["熱"], tau: "分", state: { hot: 0 } },
    sensor: { name: "音のセンサー", senses: ["音（ミリ秒ごと）"], acts: ["記録を聴こえる高さへ移す"], tau: "ミリ秒", state: { samples: 0, hits: 0 } },
    walker: { name: "歩く人", senses: ["選んだ受けとり方"], acts: ["足音（センサーへ）"], tau: "秒", state: { eye: null } },
    aoi: { name: "碧", senses: ["いま強い連なり"], acts: ["問い一つ"], tau: "分", state: { last: 0, said: {} } },
  };

  /* ── 見せ方：風景から浮かびあがる粒（札・図は出さない） ── */
  const NB = MOBILE ? 28 : 40, NM = MOBILE ? 48 : 72, NS = MOBILE ? 28 : 40, NH = MOBILE ? 20 : 30;
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.35, "rgba(255,255,255,.7)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  function pts(n, color, size, blend = THREE.NormalBlending, op = .9) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3).fill(-1e4), 3));
    const m = new THREE.PointsMaterial({ map: dot, color, size, sizeAttenuation: true, transparent: true, opacity: op, depthWrite: false, blending: blend, fog: true });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 3; world.add(p); return p;
  }
  const beeP = pts(NB, 0xffffff, MOBILE ? .28 : .2, THREE.NormalBlending, 1), mothP = pts(NM, 0xfff1d6, .28, THREE.AdditiveBlending, .9), soilP = pts(NS, 0xc8f0d8, .18, THREE.AdditiveBlending, .0), mistP = pts(NH, 0xdfeaf0, 1.6, THREE.NormalBlending, 0);
  // 地面の温度（陰の下が冷え、日なたの舗装が熱い）：地表すれすれの粒の色で（熱い＝橙、冷たい＝青緑）。模式
  const tgG = new THREE.BufferGeometry(); tgG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * N * 3).fill(-1e4), 3)); tgG.setAttribute("color", new THREE.BufferAttribute(new Float32Array(N * N * 3), 3));
  const tgM = new THREE.PointsMaterial({ map: dot, size: MOBILE ? 1.3 : 1.1, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: true });
  const tgP = new THREE.Points(tgG, tgM); tgP.frustumCulled = false; tgP.renderOrder = 2; world.add(tgP);
  const glowM = new THREE.SpriteMaterial({ map: dot, color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const glows = lamps.map(l => { const s = new THREE.Sprite(glowM); s.position.set(l.x, l.y + 3.35, l.z); s.scale.setScalar(3.6); s.visible = false; world.add(s); return s; });
  // 灯りの下の地面の明るみ（夜だけ）：灯りがどこにあるかを、地面から読めるように
  const poolM = new THREE.MeshBasicMaterial({ map: dot, color: 0xffcf8a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const poolG = new THREE.PlaneGeometry(1, 1); poolG.rotateX(-Math.PI / 2);
  const pools = lamps.map((l, i) => { const m = new THREE.Mesh(poolG, poolM); m.position.set(l.x, l.y + .06, l.z); m.scale.setScalar(10); m.visible = false; world.add(m); glows[i].userData.pool = m; return m; });
  // こだまの輪（聴こえないこだまを、目に見える輪に移した模式）
  const ringG = new THREE.RingGeometry(.95, 1, 48);   // 見る人の方を向く輪＝球に広がるこだまの断面
  const rings = Array.from({ length: MOBILE ? 6 : 10 }, () => { const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: true })); m.visible = false; m.userData.t = 9; world.add(m); return m; });
  // センサーの小さな灯（記録した瞬間に点る）
  const sensorAt = lamps.length ? lamps[Math.min(2, lamps.length - 1)] : { x: 0, z: 0, y: 8 };
  const led = new THREE.Mesh(new THREE.BoxGeometry(.09, .14, .06), new THREE.MeshStandardMaterial({ color: 0x24292c, emissive: 0x7fe0c0, emissiveIntensity: 0 })); led.position.set(sensorAt.x + .6, sensorAt.y + .5, sensorAt.z); world.add(led);

  const NL = MOBILE ? 300 : 450, NF = MOBILE ? 30 : 46;
  const leafTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.translate(16, 16); g.rotate(.6); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, 6.283); g.fill(); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();   // 葉の形（光の玉に見えないように）
  const lgP = pts(NL, 0xa86e34, MOBILE ? .42 : .36, THREE.NormalBlending, 1), lgA = lgP.geometry.attributes.position;   // 積もった落ち葉（模式の粒）
  const lfP = pts(NF, 0xc98a3a, MOBILE ? .42 : .36, THREE.NormalBlending, 0), lfA = lfP.geometry.attributes.position;   // いま落ちている欅の葉
  { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#c08a3a"; g.beginPath(); g.ellipse(16, 17, 10, 5.5, 0, 0, 6.283); g.fill(); g.fillStyle = "#2a1e10"; for (const x of [13, 18, 23]) g.fillRect(x, 11, 2, 12); g.beginPath(); g.ellipse(6.5, 17, 3, 3.4, 0, 0, 6.283); g.fill(); g.fillStyle = "rgba(240,246,250,.7)";   /* 11-17：橙褐色の体に黒褐色の帯・頭（花や玉と見分けられるように） */ g.beginPath(); g.ellipse(10, 9, 7, 4, -.5, 0, 6.283); g.ellipse(22, 9, 7, 4, .5, 0, 6.283); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; beeP.material.map = t; beeP.material.alphaTest = .3; }   // ミツバチは体と翅の小さな形（光の玉にしない）
  for (const P of [lgP, lfP]) { P.material.map = leafTex; P.material.alphaTest = .4; P.material.transparent = P === lfP; }
  // 落ち葉の敷き（地面に水平な葉の群れの板・一回の描画）：樹冠の下の土ほど多く、開けた所は少ない
  const NMAT = MOBILE ? 140 : 220;
  const matTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); let sd3 = 7; const r3 = () => (sd3 = (sd3 * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const a = r3() * 6.28, rr = Math.sqrt(r3()) * 54, x = 64 + Math.cos(a) * rr, y = 64 + Math.sin(a) * rr, h = 25 + r3() * 18, l = 30 + r3() * 22; g.save(); g.translate(x, y); g.rotate(r3() * 6.28); g.fillStyle = `hsl(${h},55%,${l}%)`; g.beginPath(); g.ellipse(0, 0, 7, 3.2, 0, 0, 6.283); g.fill(); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const matG = new THREE.PlaneGeometry(1, 1); matG.rotateX(-Math.PI / 2);
  const matM = new THREE.MeshLambertMaterial({ map: matTex, transparent: true, alphaTest: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, fog: true });
  const mats = new THREE.InstancedMesh(matG, matM, NMAT); mats.count = 0; mats.frustumCulled = false; mats.renderOrder = 1; world.add(mats);
  const _mm = new THREE.Matrix4(), _mq = new THREE.Quaternion(), _ms = new THREE.Vector3(), _mp = new THREE.Vector3(), _my = new THREE.Vector3(0, 1, 0);
  function layMats() {   // 縁石のすぐ外の土（参道の中心から 4.8〜6.4 m・見える帯）に、その升の落ち葉の厚さに比べて置く
    let n = 0; const lt0 = C.litter, cx = cam.position.x, cz = cam.position.z; if (lt0 > .05) { const L = D.cl; let i0 = 1, bd = 1e18; for (let i = 0; i < L.length; i += 2) { const e = (L[i][0] - cx) ** 2 + (L[i][2] - cz) ** 2; if (e < bd) { bd = e; i0 = i; } } const span = Math.max(4, Math.round(32 / Math.max(.5, Math.hypot(L[Math.min(L.length - 1, i0 + 1)][0] - L[i0][0], L[Math.min(L.length - 1, i0 + 1)][2] - L[i0][2]))));   /* 見る人にいちばん近い中心線のまわり ±32 m から */
      const order = []; for (let d = 0; d <= span; d++) { order.push(i0 + d); if (d) order.push(i0 - d); } let sdm = 1; const rnd = () => (sdm = (sdm * 16807) % 2147483647) / 2147483647;   /* 近い点から順に・点ごとに同じ種 */
      for (const ib of order) { if (n >= NMAT) break; const ia = Math.min(L.length - 2, Math.max(1, ib)); if (ia !== ib) continue; for (let j = 0; j < 5 && n < NMAT; j++) { sdm = (ia * 131 + j * 7919 + 1) % 2147483647 || 1; rnd(); rnd(); const a = L[ia]; if (Math.abs(a[0] - cx) > 32 || Math.abs(a[2] - cz) > 32) continue; const b = L[ia + 1], tx = b[0] - a[0], tz = b[2] - a[2], l = Math.hypot(tx, tz) || 1, o = (4.8 + 1.6 * rnd()) * (rnd() < .5 ? -1 : 1), x = a[0] - tz / l * o + tx / l * rnd() * 2, z = a[2] + tx / l * o + tz / l * rnd() * 2, k = cellOf(x, z), lv = k >= 0 ? F.lit[k] : 0;
        if (rnd() > Math.min(1, lv * lv * 1.5)) continue; _mp.set(x, gy(x, z) + .03, z);   /* 11-17：薄い所はほとんど置かず、厚い所に重ねて置く（差を読みやすく） */ _mq.setFromAxisAngle(_my, rnd() * 6.28); const sc = .8 + 2.2 * lv; _ms.set(sc, 1, sc); _mm.compose(_mp, _mq, _ms); mats.setMatrixAt(n++, _mm); } } }   /* 厚い所ほど大きく（差が読める） */
    mats.count = n; mats.instanceMatrix.needsUpdate = true; }
  const falls = Array.from({ length: NF }, () => ({ x: 0, y: -1e4, z: 0, g: 0 }));
  const bees = Array.from({ length: NB }, () => ({ x: 0, y: -1e4, z: 0, f: null, ph: rnd() * 6.28, on: false }));
  const moths = Array.from({ length: NM }, (_, i) => ({ l: null, a: rnd() * 6.28, r: .4 + rnd() * 1.4, h: rnd() * 1.4, w: (1.5 + rnd() * 2) * (i % 2 ? 1 : -1) }));
  const soilDots = Array.from({ length: NS }, () => ({ x: 0, z: 0, y: -1e4, t: rnd() * 3 }));

  /* ── 決まり（2 Hz）。向きは出典どおり、強さは模式 ── */
  const LIT = []; let C = clock(), tAcc = 1; F.warm = true; let nearK = [], nearF = [], nearL = [];
  const cellOf = (x, z) => { const i = Math.floor((x - F.x0) / CELL), j = Math.floor((z - F.z0) / CELL); return i >= 0 && j >= 0 && i < N && j < N ? j * N + i : -1; };
  function stepField(dtF) {
    if (!keyaki.length && !plant()) return;
    C = clock(); const cx = cam.position.x, cz = cam.position.z;
    const x0 = Math.round((cx - HALF) / CELL) * CELL, z0 = Math.round((cz - HALF) / CELL) * CELL, moved = x0 !== F.x0 || z0 !== F.z0;
    if (moved) { F.x0 = x0; F.z0 = z0; F.init = false; F.lMove = true; F.hum.fill(0);   /* 升がずれても、範囲の中の落ち葉と霞はそのまま（外れた葉だけ置き直す） */ for (let k = 0; k < N * N; k++) { const x = x0 + (k % N + .5) * CELL, z = z0 + (Math.floor(k / N) + .5) * CELL; const dl = distLine(x, z); F.paved[k] = dl < 4.6 ? 1 : 0; F.side[k] = dl < 11 ? 1 : 0; } }
    const R = HALF + 30; nearK = keyaki.filter(t => Math.abs(t.x - cx) < R && Math.abs(t.z - cz) < R); nearF = flowers.filter(f => Math.abs(f.x - cx) < 46 && Math.abs(f.z - cz) < 46); nearL = lamps.filter(l => Math.abs(l.x - cx) < 60 && Math.abs(l.z - cz) < 60);
    // 欅：陰（太陽の向きと高さで、樹冠の影を地面にずらす）。葉の量は季節の暦
    const el = Math.max(8, C.el) * Math.PI / 180, az = C.az * Math.PI / 180, off = 11 / Math.tan(el), ox = -Math.sin(az) * off, oz = Math.cos(az) * off;
    A.keyaki.state.leaf = C.leaf;
    { const fr = Math.max(C.autumn, C.falling); if (Math.abs(fr - (F.fr ?? -1)) > .02) { F.fr = fr;   // 落ちたばかりの葉は黄褐色、季節が進むと枯れ葉の茶色へ
        lgP.material.color.copy(BROWN).lerp(FRESH, fr); matM.color.copy(MATB).lerp(WHITE, fr); } }
    { const P = (q.TREE || window.__TREE)?.protos?.keyaki, au = C.autumn; if (P && Math.abs(au - (F.au ?? -1)) > .02) { F.au = au;   // 欅の黄葉（季節の暦）：近く・中くらいの距離の葉の色を黄褐色へ寄せる
        for (const m of [P.parts?.[1]?.material, P.mid?.[1]?.material]) { if (!m?.color) continue; const o = m.userData.c0 ||= m.color.clone(); m.color.copy(o).lerp(AUT, au * .85); } (q.TREE || window.__TREE)?.reImp?.(P); } }   /* 11-16：遠景の板の欅も同じ黄葉に描き直す */
    const dawn = C.hour > 3 && C.hour < 8 ? 1 - Math.abs(C.hour - 5.5) / 2.5 : 0;
    const wetBase = OV.wet ?? clamp(.32 + .25 * (C.month === 6 || C.month === 7 || C.month === 9 ? 1 : 0) + .25 * dawn);   // 梅雨・秋雨のころと夜明けの露（季節の暦の模式）
    let soilAct = 0, upt = 0, hot = 0, shN = 0, pN = 0, uN = 0;
    for (let k = 0; k < N * N; k++) {
      const x = F.x0 + (k % N + .5) * CELL, z = F.z0 + (Math.floor(k / N) + .5) * CELL;
      let sh = 0; for (const t of nearK) { const r = (t.r || 4.5) * (t.s || 1) * .9 + 2, dx = x - (t.x + ox), dz = z - (t.z + oz); const d2 = dx * dx + dz * dz; if (d2 < r * r) { sh = Math.max(sh, 1 - Math.sqrt(d2) / r * .35); if (sh > .95) break; } }
      const crown = sh; sh *= C.leaf * .85 + .1; F.shade[k] = sh;   /* crown＝葉の量を掛ける前の樹冠の形（落葉のあとも、落ち葉の厚さはこれで決める） */
      // 舗装：日射を受けて熱をもつ（陰の下では弱い）。土の升は湿りで冷える
      const tgt = C.Ta + C.I * (F.paved[k] ? 26 : 14) * (1 - sh * .88) - F.wet[k] * 4 * (F.paved[k] ? 0 : 1);
      F.Ts[k] = F.init ? F.Ts[k] + (tgt - F.Ts[k]) * Math.min(1, dtF / 120) : tgt;   // データで決めた値へ寄せつづける（ずれたら直す）
      if (F.paved[k]) { hot += clamp((F.Ts[k] - 32) / 20); pN++; continue; }
      // 土の生き物：湿りと土の温度で動く
      const lt = F.lit[k] = C.litter * (.3 + .7 * smooth(.15, .5, crown));   // 欅の樹冠の下ほど落ち葉が厚い
      const st = C.Ta - 2 - sh * 4 + 1.5 * lt * (C.Ta < 12 ? 1 : -.5), a = Math.min(1, (1 + .6 * lt) * smooth(.22, .6, F.wet[k]) * smooth(3, 10, st) * (1 - smooth(24, 30, st)));
      F.wet[k] = F.init ? F.wet[k] + (wetBase + .15 * lt - F.wet[k]) * Math.min(1, dtF / 90) : wetBase + .15 * lt;
      // 欅の根：土の水を吸い、葉から蒸散する（日射と葉があるとき） → 空気が湿る。吸った分だけ土は乾く
      const u = sh > .2 ? F.wet[k] * C.leaf * C.I * .6 : 0; F.wet[k] = Math.max(0, F.wet[k] - u * .02 * dtF);
      F.hum[k] += (u * 1.4 + dawn * .35 - F.hum[k]) * Math.min(1, dtF / 40);
      soilAct += a; shN++; if (sh > .2) { upt += u; uN++; }
    }
    { const pa = tgG.attributes.position, ca = tgG.attributes.color; let span = 0;
      for (let k = 0; k < N * N; k++) { const x = F.x0 + (k % N + .5) * CELL, z = F.z0 + (Math.floor(k / N) + .5) * CELL; const d2c = (x - cx) ** 2 + (z - cz) ** 2, near = d2c < 49 || d2c > 784 || !F.side[k];   /* 参道とその両脇だけ（池や芝の上に粒を浮かべない） */ pa.setXYZ(k, x, near ? -1e4 : gy(x, z) + .12, z);   /* 足もと 7 m は描かない（目の前を覆わない） */ const d = clamp((F.Ts[k] - C.Ta) / 22); span = Math.max(span, d);
        ca.setXYZ(k, .42 + .58 * d, .78 - .2 * d, .82 - .55 * d); }
      pa.needsUpdate = ca.needsUpdate = true; F.tgK = C.I > .25 && span > .25 ? 1 : 0; }
    F.init = true; if (F.matT === 0 || !F.matC || Math.hypot(cx - F.matC[0], cz - F.matC[1]) > 3) { F.matT = 1; F.matC = [cx, cz]; layMats(); } {   /* 11-16：敷きは中心線の点ごとに決まった場所（同じ種）に置くので、3 m ごとに置き直しても前の葉は同じ所に残る */ let m = 0; for (let k = 0; k < N * N; k++) if (F.hum[k] > m) m = F.hum[k]; F.hm = m; }
    A.soil.state.act = shN ? soilAct / shN : 0; { const c0 = cellOf(cx, cz); let lsum = 0, ln = 0; if (c0 >= 0) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const k = c0 + dj * N + di; if (k >= 0 && k < N * N && !F.paved[k]) { lsum += F.lit[k]; ln++; } } A.keyaki.state.litterHere = ln ? lsum / ln : 0; A.keyaki.state.litter = C.litter; } A.keyaki.state.uptake = uN ? upt / uN : 0; A.pave.state.hot = pN ? hot / pN : 0;
    // 街灯と夜の虫：灯りは夜だけ。虫は暖かい季節に灯りへ集まる（欅の陰の暗がりには集まらない）
    const insectSeason = smooth(10, 16, C.Ta) * (C.month >= 4 && C.month <= 10 ? 1 : .25);
    for (const l of lamps) { const on = C.night ? 1 : 0; l.ins = F.warm ? on * insectSeason : l.ins + (on * insectSeason - l.ins) * Math.min(1, dtF / 30); } F.warm = false;
    // コウモリ：虫の返りが多いほど、こだまの間が詰まる。冬は冬眠（アブラコウモリ）
    const batSeason = C.month >= 4 && C.month <= 10 ? smooth(8, 14, C.Ta) : 0;
    for (const l of lamps) l.echo = C.night ? batSeason * l.ins : 0;
    { const pc = cam.position, c = nearL.filter(l => l.ins > .05).sort((a, b) => ((a.x - pc.x) ** 2 + (a.z - pc.z) ** 2) - ((b.x - pc.x) ** 2 + (b.z - pc.z) ** 2)); LIT.length = 0; for (const l of c.slice(0, 4)) LIT.push(l); }   // 近い灯りから順に（表示の都合で近くの 4 つだけ描く。決まりはすべての灯りで同じ）
    A.bat.state.rate = nearL.reduce((a, l) => Math.max(a, l.echo), 0); sensorAt.echo = sensorAt.echo || 0;
    // ミツバチ：花と温度を受けとる。寒いと飛ばず、表面が熱すぎる日なたの花より、ちょうどよい温度の花へ寄る
    const flyOK = C.el > 2 ? smooth(9, 13, C.Ta) : 0; A.bee.state.n = Math.round(NB * flyOK * Math.min(1, nearF.reduce((a, f) => a + (C.bloom[f.kind] || 0), 0) / 12));
    for (const f of nearF) { const k = cellOf(f.x, f.z), Ts = k >= 0 ? F.Ts[k] : C.Ta; f.ts = Ts; f.sh = k >= 0 ? F.shade[k] : 0; f.w = (C.bloom[f.kind] || 0) * Math.exp(-(((Ts - 26) / 7) ** 2)); }
    let shOn = 0, nOn = 0;
    bees.forEach((b, i) => { b.on = i < A.bee.state.n; if (!b.on) { b.f = null; b.y = -1e4; return; }
      if (!b.f || rnd() < .08 || !nearF.includes(b.f)) { let tot = 0; for (const f of nearF) tot += f.w; let r = rnd() * tot; b.f = null; for (const f of nearF) { r -= f.w; if (r <= 0) { b.f = f; break; } } if (b.f && b.y < -1e3) { b.x = b.f.x + (rnd() - .5) * 8; b.z = b.f.z + (rnd() - .5) * 8; b.y = gy(b.x, b.z) + b.f.h + 1.5; } }
      if (b.f) { nOn++; shOn += b.f.sh > .35 ? 1 : 0; } });
    A.bee.state.shadeShare = nOn ? shOn / nOn : 0;
    // 音のセンサー：ミリ秒ごとに音を受けとる（2 Hz の一回に 500 回分を数える）。こだま・土の音・近くの足音を記録する
    const pc = cam.position, stepMoved = F.lp ? Math.hypot(pc.x - F.lp.x, pc.z - F.lp.z) : 0; F.lp = { x: pc.x, z: pc.z };   // 歩く人の足音（動いた距離だけ。位置は残さない）
    const s = A.sensor.state, dS = Math.hypot(cam.position.x - sensorAt.x, cam.position.z - sensorAt.z);
    s.samples += 500; const hit = (sensorAt.echo || 0) * .8 + A.soil.state.act * .3 + (dS < 9 && stepMoved > .3 ? .6 : 0);
    if (rnd() < hit) s.hits++, s.flash = 1;
    A.walker.state.eye = q.ikimono?.state?.id || (q.mode === "sight" ? "sight" : null);
  }

  /* ── 土の中の音（聴こえる高さに移した模式）：音が出ているとき、近くの土の生き物の動きの密度でかすかに鳴る ── */
  const SND = { ctx: null, g: null, nb: null, next: 0 };
  function soilTick(now) {
    if (!q.soundOn?.() || q.mode !== "walk") return; const ctx = q.sndCtx?.(); if (!ctx || ctx.state !== "running") return;
    if (!SND.g) { SND.g = ctx.createGain(); const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = 3; SND.g.connect(bp); bp.connect(q.sndOut?.() || ctx.destination); SND.nb = ctx.createBuffer(1, ctx.sampleRate * .03, ctx.sampleRate); const d = SND.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * .18)); SND.g.gain.value = 1; }
    const eyeK = A.walker.state.eye === "tanuki" ? 1.8 : 1, rate = A.soil.state.act * 7 * eyeK;   // 1 秒あたりの小さな音の数
    if (now < SND.next || rate < .05) return; SND.next = now + (-Math.log(1 - Math.random()) / rate) * 1000;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = SND.nb; s.playbackRate.value = .6 + Math.random() * .9; g.gain.value = .018 * eyeK * (.4 + Math.random() * .6); s.connect(g); g.connect(SND.g); s.start();
  }

  /* ── 碧：いま何と何がつながっているかを、問い一つで（答えは言わない） ── */
  const ASK = [
    { id: "kage", s: () => A.bee.state.n > 3 && A.pave.state.hot > .25 && A.bee.state.shadeShare > .55 ? 1 : 0, t: "陰と日なたの花で、ミツバチの寄り方は違うだろうか。", src: SOURCES[4] },
    { id: "hinata", s: () => A.bee.state.n > 2 && A.pave.state.hot < .05 && A.bee.state.shadeShare < .4 ? .7 : 0, t: "いまのミツバチは、どの光の中の花に寄るだろう。", src: SOURCES[4] },
    { id: "tsuchi", s: () => A.soil.state.act > .35 ? A.soil.state.act : 0, t: "土の中の音が変わったのは、何が土に届いたからだろう。", src: SOURCES[6] + "（土の音は聴こえる高さに移した模式）" },
    { id: "ochiba", s: () => A.keyaki.state.litterHere * Math.min(1, A.soil.state.act * 2), t: "落ち葉の下の土は、何が変わっているだろう。", src: SOURCES[11] },
    { id: "kiri", s: () => A.keyaki.state.uptake > .1 ? .8 : 0, t: "この湿った空気は、どこから来たのだろう。", src: SOURCES[7] },
    { id: "kodama", s: () => A.bat.state.rate > .3 ? 1 : 0, t: "こだまが詰まるのは、どの灯りのまわりだろう。", src: SOURCES[9] },
  ];
  // 碧：連なりの強さを 10 秒ごとに覚え、いまその場で「変わった」連なりにだけ問いを一つ（答えは言わない）
  const HIST = {};
  function stepAoi(now) {
    if (q.mode !== "walk" || !keyaki.length) return; const t0 = A.aoi.state.t0 ||= now;
    if (now - (A.aoi.state.snapT || 0) > 10000) { A.aoi.state.snapT = now; for (const a of ASK) { const v = a.s(), h = HIST[a.id] ||= []; if (!h.length) h.push(0); h.push(v); if (h.length > 4) h.shift(); } }
    if (q.voiceBusy?.() || now - A.aoi.state.last < 40000 || now - t0 < 8000) return;
    let best = null, bs = .35; for (const a of ASK) { const h = HIST[a.id]; if (!h || h.length < 2) continue; const d = a.s() - Math.min(...h); if (d > bs && now - (A.aoi.state.said[a.id] || -1e9) > 180000) { bs = d; best = a; } }
    if (!best) return; A.aoi.state.last = now; A.aoi.state.said[best.id] = now; q.caption?.(best.t, best.src, 7000);
  }


  /* ── 毎こま：粒を動かすだけ（計算は 2 Hz の決まりの側） ── */
  const bp = beeP.geometry.attributes.position, mp = mothP.geometry.attributes.position, spA = soilP.geometry.attributes.position, hp = mistP.geometry.attributes.position;
  let T = 0, vis = false;
  // Relief follows the actual trunk cross sections rather than a fixed trunk diameter.
  const root321=(()=>{
    const cells322={"-5.2,-117.1":"/wHgPwD8B4D/APAfAP4DwH8A+A8A/wHgPwD8B4D/APAfAP4DwH8A+A8A/wHgPwD8D4D/AfA/AAA=","8.1,-126.5":"/////////////////////////////////////////////////////////////////////////wE=","-7.4,-133.9":"///g/x/8/4P/f/D/D/7/wf8/+P8H///g/z/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/HwA=","-5,-235.8":"AP4fwP8D8H8A/g/A/wH4PwD/B+D/APwfgP8D8H8A/g/A/wH4PwD+B8D/APgfAP8D4H8A/A+A/wE=","39.72,1022.91":"/////////////////////////////////////////////////////////////////////////wE=","51.3,1019.4":"/////////////////////////////////////////////////////////////////////////wE=","39.8,1018.57":"/////////////////////////////////////////////////////////////////////////wE=","51.18,1016.63":"/////////////////////////////////////////////////////////////////////////wE=","39.42,1005.54":"/////////////////////////////////////////////////////////////////////////wE=","39.57,1003.2":"/////////////////////////////////////////////////////////////////////////wE=","39.45,999.16":"/////////////////////////////////////////////////////////////////////////wE=","50.48,997.29":"/////////////////////////////////////////////////////////////////////////wE=","39,989.8":"/////////////////////////////////////////////////////////////////////////wE=","38.91,984.7":"/////////////////////////////////////////////////////////////////////////wE=","50.29,978.44":"/////////////////////////////////////////////////////////////////////////wE=","38.39,975.53":"/////////////////////////////////////////////////////////////////////////wE=","50.05,968.38":"/////////////////////////////////////////////////////////////////////////wE=","38.01,959.47":"/////////////////////////////////////////////////////////////////////////wE=","37.72,955.87":"/////////////////////////////////////////////////////////////////////////wE=","49.26,953.05":"/////////////////////////////////////////////////////////////////////////wE=","37.82,951.31":"/////////////////////////////////////////////////////////////////////////wE=","48.88,947.05":"/////////////////////////////////////////////////////////////////////////wE=","37.26,945.22":"/////////////////////////////////////////////////////////////////////////wE=","48.3,936.3":"/////////////////////////////////////////////////////////////////////////wE=","36.76,937.33":"/////////////////////////////////////////////////////////////////////////wE=","36.47,927.24":"/////////////////////////////////////////////////////////////////////////wE=","47.55,926.12":"/////////////////////////////////////////////////////////////////////////wE=","35.77,921.37":"/////////////////////////////////////////////////////////////////////////wE=","36.03,916.19":"/////////////////////////////////////////////////////////////////////////wE=","35.7,906.8":"/////////////////////////////////////////////////////////////////////////wE=","47.57,907.4":"/////////////////////////////////////////////////////////////////////////wE=","35.36,903.99":"/////////////////////////////////////////////////////////////////////////wE=","47.13,904.66":"/////////////////////////////////////////////////////////////////////////wE=","35.65,893.18":"/////////////////////////////////////////////////////////////////////////wE=","46.72,895.89":"/////////////////////////////////////////////////////////////////////////wE=","35.5,890.51":"/////////////////////////////////////////////////////////////////////////wE=","46.95,888.47":"/////////////////////////////////////////////////////////////////////////wE=","34.93,888.95":"/////////////////////////////////////////////////////////////////////////wE=","35.25,881.37":"/////////////////////////////////////////////////////////////////////////wE=","46.17,875.58":"/////////////////////////////////////////////////////////////////////////wE=","34.97,874.9":"/////////////////////////////////////////////////////////////////////////wE=","46.36,871.93":"/////////////////////////////////////////////////////////////////////////wE=","33.59,856.17":"/////////////////////////////////////////////////////////////////////////wE=","33.07,849.81":"/////////////////////////////////////////////////////////////////////////wE=","45.46,864.96":"/////////////////////////////////////////////////////////////////////////wE=","33.06,846.16":"/////////////////////////////////////////////////////////////////////////wE=","45.2,853.4":"/////////////////////////////////////////////////////////////////////////wE=","33.04,842.78":"/////////////////////////////////////////////////////////////////////////wE=","45.22,848.84":"/////////////////////////////////////////////////////////////////////////wE=","44.42,843.1":"/////////////////////////////////////////////////////////////////////////wE=","44.55,834.99":"/////////////////////////////////////////////////////////////////////////wE=","32.57,826.92":"/////////////////////////////////////////////////////////////////////////wE=","43.96,830.73":"/////////////////////////////////////////////////////////////////////////wE=","32.41,822.93":"/////////////////////////////////////////////////////////////////////////wE=","43.87,816.07":"/////////////////////////////////////////////////////////////////////////wE=","43.57,809.44":"/////////////////////////////////////////////////////////////////////////wE=","43.64,804.99":"/////////////////////////////////////////////////////////////////////////wE=","43.19,797.65":"/////////////////////////////////////////////////////////////////////////wE=","42.8,777.25":"/////////////////////////////////////////////////////////////////////////wE=","30.7,771":"/////////////////////////////////////////////////////////////////////////wE=","30.54,764.7":"/////////////////////////////////////////////////////////////////////////wE=","30.59,761.7":"/////////////////////////////////////////////////////////////////////////wE=","42.06,765.08":"/////////////////////////////////////////////////////////////////////////wE=","29.24,737.87":"/////////////////////////////////////////////////////////////////////////wE=","41.1,740.6":"/////////////////////////////////////////////////////////////////////////wE=","40.79,729.45":"/////////////////////////////////////////////////////////////////////////wE=","28.91,724.98":"/////////////////////////////////////////////////////////////////////////wE=","40.49,725.36":"/////////////////////////////////////////////////////////////////////////wE=","28.88,720.96":"/////////////////////////////////////////////////////////////////////////wE=","40.6,719.38":"/////////////////////////////////////////////////////////////////////////wE=","28.43,714.39":"/////////////////////////////////////////////////////////////////////////wE=","40.04,717.67":"/////////////////////////////////////////////////////////////////////////wE=","28.13,704.6":"/////////////////////////////////////////////////////////////////////////wE=","27.8,699":"/////////////////////////////////////////////////////////////////////////wE=","26.3,676.1":"/////////////////////////////////////////////////////////////////////////wE=","37.5,675.6":"/////////////////////////////////////////////////////////////////////////wE=","26.26,673.18":"/////////////////////////////////////////////////////////////////////////wE=","36.92,666.7":"/////////////////////////////////////////////////////////////////////////wE=","26.07,664.1":"/////////////////////////////////////////////////////////////////////////wE=","25.63,659.77":"/////////////////////////////////////////////////////////////////////////wE=","36.08,647.73":"/////////////////////////////////////////////////////////////////////////wE=","36.51,644.62":"/////////////////////////////////////////////////////////////////////////wE=","24.78,641.75":"/////////////////////////////////////////////////////////////////////////wE=","35.69,637.95":"/////////////////////////////////////////////////////////////////////////wE=","35.4,627.6":"/////////////////////////////////////////////////////////////////////////wE=","24.08,625.02":"/////////////////////////////////////////////////////////////////////////wE=","35.15,624.4":"/////////////////////////////////////////////////////////////////////////wE=","23.6,621.4":"/////////////////////////////////////////////////////////////////////////wE=","35.13,620.67":"/////////////////////////////////////////////////////////////////////////wE=","34.32,612.07":"/////////////////////////////////////////////////////////////////////////wE=","22.75,610.54":"/////////////////////////////////////////////////////////////////////////wE=","22.51,600.41":"/////////////////////////////////////////////////////////////////////////wE=","34.23,607.72":"/////////////////////////////////////////////////////////////////////////wE=","21.34,586.45":"/////////////////////////////////////////////////////////////////////////wE=","33.44,593.14":"/////////////////////////////////////////////////////////////////////////wE=","21.05,576.63":"/////////////////////////////////////////////////////////////////////////wE=","21.22,572.31":"/////////////////////////////////////////////////////////////////////////wE=","32.4,579.42":"/////////////////////////////////////////////////////////////////////////wE=","20.35,555.39":"/////////////////////////////////////////////////////////////////////////wE=","31.93,557.57":"/////////////////////////////////////////////////////////////////////////wE=","20.55,547.04":"/////////////////////////////////////////////////////////////////////////wE=","31.9,548.05":"/////////////////////////////////////////////////////////////////////////wE=","31.56,540.36":"/////////////////////////////////////////////////////////////////////////wE=","19.47,524.23":"/////////////////////////////////////////////////////////////////////////wE=","19.68,514.41":"/////////////////////////////////////////////////////////////////////////wE=","30.69,527.97":"/////////////////////////////////////////////////////////////////////////wE=","19.2,509.3":"/////////////////////////////////////////////////////////////////////////wE=","19,503.4":"/////////////////////////////////////////////////////////////////////////wE=","29.95,500.95":"/////////////////////////////////////////////////////////////////////////wE=","29.98,495.55":"/////////////////////////////////////////////////////////////////////////wE=","18.3,489.77":"/////////////////////////////////////////////////////////////////////////wE=","28.88,466.27":"/////////////////////////////////////////////////////////////////////////wE=","29.17,463.15":"/////////////////////////////////////////////////////////////////////////wE=","17.6,457.9":"/////////////////////////////////////////////////////////////////////////wE=","28.86,457.94":"/////////////////////////////////////////////////////////////////////////wE=","17.61,450.19":"/////////////////////////////////////////////////////////////////////////wE=","28.34,453.86":"/////////////////////////////////////////////////////////////////////////wE=","17.36,446.77":"/////////////////////////////////////////////////////////////////////////wE=","28.4,449.9":"/////////////////////////////////////////////////////////////////////////wE=","17.16,440.02":"/////////////////////////////////////////////////////////////////////////wE=","27.99,443.98":"/////////////////////////////////////////////////////////////////////////wE=","16.22,434.99":"/////////////////////////////////////////////////////////////////////////wE=","16.28,426.24":"/////////////////////////////////////////////////////////////////////////wE=","15.42,415.02":"/////////////////////////////////////////////////////////////////////////wE=","27.57,427.75":"/////////////////////////////////////////////////////////////////////////wE=","15.57,410.96":"/////////////////////////////////////////////////////////////////////////wE=","26.96,412.56":"/////////////////////////////////////////////////////////////////////////wE=","15.16,405.54":"/////////////////////////////////////////////////////////////////////////wE=","15.47,401.99":"/////////////////////////////////////////////////////////////////////////wE=","26.39,395.93":"/////////////////////////////////////////////////////////////////////////wE=","15.18,398.78":"/////////////////////////////////////////////////////////////////////////wE=","26.02,394.38":"/////////////////////////////////////////////////////////////////////////wE=","14.93,394.2":"/////////////////////////////////////////////////////////////////////////wE=","25.9,390.9":"/////////////////////////////////////////////////////////////////////////wE=","14.28,381.64":"/////////////////////////////////////////////////////////////////////////wE=","13.54,367.43":"/////////////////////////////////////////////////////////////////////////wE=","25.68,379.84":"/////////////////////////////////////////////////////////////////////////wE=","13.81,362.15":"/////////////////////////////////////////////////////////////////////////wE=","12.85,355.88":"/////////////////////////////////////////////////////////////////////////wE=","12.72,352.07":"/////////////////////////////////////////////////////////////////////////wE=","24.09,357.13":"/////////////////////////////////////////////////////////////////////////wE=","13.06,346.24":"/////////////////////////////////////////////////////////////////////////wE=","24.32,348.43":"/////////////////////////////////////////////////////////////////////////wE=","23.66,336.42":"/////////////////////////////////////////////////////////////////////////wE=","12.52,335.08":"/////////////////////////////////////////////////////////////////////////wE=","23.4,327.52":"/////////////////////////////////////////////////////////////////////////wE=","23.01,324.32":"/////////////////////////////////////////////////////////////////////////wE=","11.21,316.25":"/////////////////////////////////////////////////////////////////////////wE=","22.49,318.16":"/////////////////////////////////////////////////////////////////////////wE=","11.38,312.26":"/////////////////////////////////////////////////////////////////////////wE=","21.7,303.33":"/////////////////////////////////////////////////////////////////////////wE=","10.77,303.39":"/////////////////////////////////////////////////////////////////////////wE=","10.62,299.13":"/////////////////////////////////////////////////////////////////////////wE=","9.6,272.5":"/////////////////////////////////////////////////////////////////////////wE=","21.18,275.73":"/////////////////////////////////////////////////////////////////////////wE=","9.42,260.9":"/////////////////////////////////////////////////////////////////////////wE=","20.21,258.78":"/////////////////////////////////////////////////////////////////////////wE=","8.45,249.67":"/////////////////////////////////////////////////////////////////////////wE=","8.38,244.82":"/////////////////////////////////////////////////////////////////////////wE=","20.17,249.37":"/////////////////////////////////////////////////////////////////////////wE=","8.91,232.18":"/////////////////////////////////////////////////////////////////////////wE=","20.1,230":"/////////////////////////////////////////////////////////////////////////wE=","8.26,226.28":"/////////////////////////////////////////////////////////////////////////wE=","20.06,224.36":"/////////////////////////////////////////////////////////////////////////wE=","7.78,217.11":"/////////////////////////////////////////////////////////////////////////wE=","19.49,220.81":"/////////////////////////////////////////////////////////////////////////wE=","7.31,212.1":"/////////////////////////////////////////////////////////////////////////wE=","19.08,213.24":"/////////////////////////////////////////////////////////////////////////wE=","7.56,205.23":"/////////////////////////////////////////////////////////////////////////wE=","18.8,206.8":"/////////////////////////////////////////////////////////////////////////wE=","6.98,197.89":"/////////////////////////////////////////////////////////////////////////wE=","6.79,186.8":"/////////////////////////////////////////////////////////////////////////wE=","18.01,191.16":"/////////////////////////////////////////////////////////////////////////wE=","6.17,183.49":"/////////////////////////////////////////////////////////////////////////wE=","17.9,188.27":"/////////////////////////////////////////////////////////////////////////wE=","6.65,177.76":"/////////////////////////////////////////////////////////////////////////wE=","18.32,182.11":"/////////////////////////////////////////////////////////////////////////wE=","18.16,178.08":"/////////////////////////////////////////////////////////////////////////wE=","5.83,157.82":"/////////////////////////////////////////////////////////////////////////wE=","5.8,155.32":"/////////////////////////////////////////////////////////////////////////wE=","17.5,159.2":"/////////////////////////////////////////////////////////////////////////wE=","17.57,157.03":"/////////////////////////////////////////////////////////////////////////wE=","5.08,139.05":"/////////////////////////////////////////////////////////////////////////wE=","5.2,137.08":"/////////////////////////////////////////////////////////////////////////wE=","17.17,148.11":"/////////////////////////////////////////////////////////////////////////wE=","17.09,142.91":"/////////////////////////////////////////////////////////////////////////wE=","5.33,126.94":"/////////////////////////////////////////////////////////////////////////wE=","16.48,125.29":"/////////////////////////////////////////////////////////////////////////wE=","4.91,122.72":"/////////////////////////////////////////////////////////////////////////wE=","4.99,120.93":"/////////////////////////////////////////////////////////////////////////wE=","16.52,112.64":"/////////////////////////////////////////////////////////////////////////wE=","16.37,105.05":"/////////////////////////////////////////////////////////////////////////wE=","4.64,108.06":"/////////////////////////////////////////////////////////////////////////wE=","4.65,95.67":"/////////////////////////////////////////////////////////////////////////wE=","15.85,91.98":"/////////////////////////////////////////////////////////////////////////wE=","4.1,88.5":"/////////////////////////////////////////////////////////////////////////wE=","15.78,88.31":"/////////////////////////////////////////////////////////////////////////wE=","15.41,83.33":"/////////////////////////////////////////////////////////////////////////wE=","3.78,76.92":"/////////////////////////////////////////////////////////////////////////wE=","15.67,79.83":"/////////////////////////////////////////////////////////////////////////wE=","2.95,70.48":"/////////////////////////////////////////////////////////////////////////wE=","2.38,61.66":"/////////////////////////////////////////////////////////////////////////wE=","15.05,68.25":"/////////////////////////////////////////////////////////////////////////wE=","2.24,59.17":"/////////////////////////////////////////////////////////////////////////wE=","2.5,55.46":"/////////////////////////////////////////////////////////////////////////wE=","1.5,46.8":"/////////////////////////////////////////////////////////////////////////wE=","13,44.55":"/////////////////////////////////////////////////////////////////////////wE=","1.25,44.48":"/////////////////////////////////////////////////////////////////////////wE=","1.04,35.41":"/////////////////////////////////////////////////////////////////////////wE=","-0.16,19.91":"/////////////////////////////////////////////////////////////////////////wE=","11.51,26.21":"/////////////////////////////////////////////////////////////////////////wE=","-1.09,6.11":"/////////////////////////////////////////////////////////////////////////wE=","-1.26,4.28":"/////////////////////////////////////////////////////////////////////////wE=","-1.61,-5.81":"/////////////////////////////////////////////////////////////////////////wE=","10.04,-3.14":"/////////////////////////////////////////////////////////////////////////wE=","-1.86,-10.16":"/////////////////////////////////////////////////////////////////////////wE=","-2.1,-12.1":"/////////////////////////////////////////////////////////////////////////wE=","9.4,-12.8":"/////////////////////////////////////////////////////////////////////////wE=","-4.44,-45.56":"/////////////////////////////////////////////////////////////////////////wE=","10.01,-45.48":"/////////////////////////////////////////////////////////////////////////wE=","-6.7,-84.41":"/////////////////////////////////////////////////////////////////////////wE=","8.32,-84.58":"/////////////////////////////////////////////////////////////////////////wE=","-7.32,-99.92":"/////////////////////////////////////////////////////////////////////////wE=","7.88,-92.09":"/////////////////////////////////////////////////////////////////////////wE=","-7.36,-105.1":"/////////////////////////////////////////////////////////////////////////wE=","6.63,-108.2":"/////////////////////////////////////////////////////////////////////////wE=","-8.33,-113.26":"/////////////////////////////////////////////////////////////////////////wE=","5.28,-133.95":"/////////////////////////////////////////////////////////////////////////wE=","-9.63,-140.6":"/////////////////////////////////////////////////////////////////////////wE=","-10.06,-147.81":"/////////////////////////////////////////////////////////////////////////wE=","1.76,-186.49":"/////////////////////////////////////////////////////////////////////////wE=","-13.2,-189.6":"/////////////////////////////////////////////////////////////////////////wE=","0.63,-199.92":"/////////////////////////////////////////////////////////////////////////wE=","0.3,-208.6":"/////////////////////////////////////////////////////////////////////////wE=","-15.93,-224.29":"/////////////////////////////////////////////////////////////////////////wE=","-0.3,-218.12":"/////////////////////////////////////////////////////////////////////////wE=","-15.91,-231.66":"/////////////////////////////////////////////////////////////////////////wE=","-1.15,-226.76":"/////////////////////////////////////////////////////////////////////////wE=","-17.27,-242.82":"/////////////////////////////////////////////////////////////////////////wE=","-17.38,-248.72":"/////////////////////////////////////////////////////////////////////////wE=","-2.4,-244.5":"/////////////////////////////////////////////////////////////////////////wE=","-18.87,-263.93":"/////////////////////////////////////////////////////////////////////////wE=","-3.89,-260.85":"/////////////////////////////////////////////////////////////////////////wE=","-19.33,-274.83":"/////////////////////////////////////////////////////////////////////////wE=","-21.53,-295.25":"/////////////////////////////////////////////////////////////////////////wE=","-7.34,-305.9":"/////////////////////////////////////////////////////////////////////////wE=","-21.48,-299.52":"/////////////////////////////////////////////////////////////////////////wE=","-7.63,-315.22":"/////////////////////////////////////////////////////////////////////////wE=","-21.44,-301.24":"/////////////////////////////////////////////////////////////////////////wE=","-22.21,-304.09":"/////////////////////////////////////////////////////////////////////////wE=","-9.43,-335.37":"/////////////////////////////////////////////////////////////////////////wE=","-10,-339.3":"/////////////////////////////////////////////////////////////////////////wE=","-25.5,-374.62":"///h/z/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/HwA=","-26.16,-382.07":"///v///9/7////f///7/3///+/9////v///9/7////f///7/3///+/9////v///9/7////f//wA=","-13.01,-385.72":"/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH+P4D/BwA=","-13.28,-390.04":"+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8fwD/DwA=","-13.6,-397.7":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/HwA=","-27.8,-433.2":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+f8////n///8/5////P/fwA=","-15.2,-433.8":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j+A/wfw/wD+PwA=","-15.26,-436.09":"+P8A/x/g/wP8f4D/D+D/Afx/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/HwA=","-28.31,-443.62":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+P8f///n///8/5////P/fwA=","-15.65,-449.1":"/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH+P8D/B/j/AP8f4P8D+H8A/x/g/wP8f4D/DwA=","-28.68,-456.88":"///g/x/8/4P/f/D/D/7/wf8/+P8H///g/x/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/HwA=","-29.49,-467.58":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+P8f///j/3/8/5////P/fwA=","-17.2,-474.8":"+P8A/x/g/wP8f4D/D+D/Afx/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/HwA=","-30.41,-490.31":"///g/x/8/4P/f/D/H/7/w/9/+P8P///h/z/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/HwA=","-18.26,-492.88":"8P8B/j/A/wf4/wD/H+D/A/x/AP8P4P8D/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH+PwA=","-30.68,-497.67":"///g/x/8/4P/f/D/D/7/wf8/+P8H///g/x/8/4P/f/D/D/7/wf8/+P8P///h/z/8/4f///D/HwA=","-18.2,-496.2":"+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/D+D/Afx/gP8P8P8B/j/A/wf4/wD/HwA=","-18.26,-500.35":"/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH8P4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/DwA=","-31.5,-506.66":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/f/7/z///+f8////n///8/5////P/fwA=","-19.22,-508.68":"4P8D/H+A/w/w/wH+P8D/B/j/AP4fwP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8fwA=","-32.31,-518.84":"///n///8/5////P/f/7/z///+f8////v///9/7////f///7/3///+/9////v///9/7////f//wA=","-32.78,-528.94":"///n///8/5////P/f/7/z///+f8////n///8/5////P///7/3///+/9////v///9/7////f//wA=","-33.14,-534":"///v///9/7////f///7/3///+/9////v///9/7////f///7/3///+/9////v///9/7///+f//wE=","-20.29,-529.46":"4P8D/H+A/w/g/wH8f4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8fwA=","-32.76,-540.19":"/3/g/x/8/4P/f/D/D/7/wf8/+P8H///g/x/8/4P/f/D/D/7/wf8/+P8H///g/x/8/4P/f/D/DwA=","-20.8,-545.7":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wfw/wD+PwA=","-20.74,-548.96":"/H+A/w/w/wH+P8D/B/D/AP4/wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/DwA=","-34.29,-560.62":"///j///8/5////P/f/7/z///+f8////n///8/5////P/f/7/z///+f8////n///8/5////P/fwA=","-21.38,-557.79":"+P8A/x/A/wP4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/HwA=","-34.9,-575":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+f8////n///8/5////P/fwA=","-35.49,-587.53":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////P/fwA=","-22.87,-587.04":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wfw/wD+PwA=","-36.06,-596.48":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/5////P/f/7/z///+f8////n///8/5////P/fwA=","-36.42,-598.88":"///n///8/5////P/f/7/3///+/9////v///9/7////f///7/3///+/9////v///9/7////f//wA=","-36.74,-608.53":"///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/f/7/z///+f8////n///8/5////P/fwA=","-37.5,-622.9":"///h/z/8/4f///H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/PwA=","-37.57,-626.35":"///h/z/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/H/7/w/9/+P8P///j/3/8/4////H/PwA=","-25.77,-636.48":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD+P8D/B/j/AP8f4P8D/H+A/w/w/wH+PwA=","-26.39,-651.61":"/H+A/w/w/wH8P4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8fwD/DwA=","-39.29,-649.51":"///n///8/5////P/f/7/z///+f8////n///8/5////P///7/3///+/9////v///9/7////f//wA=","-26.77,-654.15":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/h/AP8f4P8D/H+A/w/w/wH+PwA=","-39.57,-654.1":"///n///8/5////P/f/7/z///+f8////n///8/5////f///7/3///+/9////v///9/7////f//wA=","-40.86,-674.81":"///n///9/7////f///7/3///+/9////v///9/7////f///7/3///+/9////v///9/z///+///wE=","-28.55,-680.46":"4P8D/H+A/w/w/wH+P8D/B/D/Af4/wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8fwA=","-40.81,-678.05":"///j/3/8/4////H/P/7/x///+P8f///n///8/5////P/f/7/z///+f8////n///8/5////P/fwA=","-28.77,-685.8":"4P8D/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH+P8D/B/j/AP4/wP8H+P8A/x/g/wP8fwA=","-42.24,-699.02":"///n///8/5////P///7/3///+/9////v///9/7////f///7/3///+/9////v///9/7////f//wA=","-29.48,-699.84":"8P8B/j/A/wf4/wD/H+D/A/x/gP8P4P8B/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH+PwA=","-42.71,-707.82":"///n///8/5////P/f/7/z///+f8////v///9/7////f///7/3///+/9////v///9/7////f//wA=","-29.92,-703.17":"wP8D+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H8P8A/j/A/wf4/wA=","-30.6,-714.24":"wP8H+P8A/x/g/wP8f4D/D/D/Af4/wP8H+P8A/x/g/wP8fwD/D+D/A/x/gP8P8P8B/j/A/wf4/wA=","-43.39,-724.19":"///h/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+P8f///j/3/8/5////P/fwA=","-44.07,-729.3":"///v///9/7////f///7/3///+/9////v///9/7////f///7/n///9////v/f///7/3///+///wE=","-44.9,-746.6":"///h/z/8/4f///H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+P8////n///8/5////P/fwA=","-31.91,-745.61":"/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH8P4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/DwA=","-33.26,-759.48":"+P8A/x/g/wP8f4D/D+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j+A/w/w/wH+PwA=","-46.57,-764.19":"///n///8/5////P/f/7/z///+/9////v///9/7////f///7/3///+/9////v///9/7///+///wE=","-35.29,-789.29":"/j/A/wf4/wD+P8D/B/j/AP8f4P8D/H+A/w/w/wH+P8D/B/j/AP8f4P8D+P8A/x/g/wP8f4D/DwA=","-49.06,-802.7":"///g/x/8/4P/f/D/D/7/wf8/+P8H///h/z/8/4f///D/H/7/w/9/+P8P///h/z/8/4f///D/HwA=","-50.17,-809.86":"///n///8/5////P/f/7/3///+/9////v///9/7////f///7/3///+/9////v///9/3///+///wE=","-37.17,-809.15":"+P8A/x/g/wP8f4D/D+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/D+A/w/w/wH+PwA=","-50.47,-812.7":"///v///9/7////f///7/3///+/9////v///9/7////f///3/v///9////v/f///7/3///+///wE=","-37.4,-815.44":"/H+A/w/w/wH+P8D/B/j/AP8f4P8D/H+A/w/w/wH8P4D/D/D/Af4/wP8H+P8A/x/g/wP8f4D/DwA=","-51.19,-826.51":"///h/3/8/4////H/P/7/x///+P8f///j/3/8/4////H/P/7/x///+f8////n///8/5////P/fwA=","-37.94,-819.33":"+P8A/x/g/wP8f4D/D/D/Af4/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j/A/wf4/wD+PwA=","-39.3,-836.3":"+P8A/x/g/wP8f4D/D+D/A/x/gP8P8P8B/j/A/wf4/wD/H+D/A/x/gP8P8P8B/j+A/w/w/wH+PwA="};
    const rings=new WeakMap(), cap=MOBILE?6:10, near=MOBILE?11:15;
    let mesh,stamp=-Infinity,px=Infinity,pz=Infinity,prevGeo=null;
    function profile(g){
      let cached=rings.get(g);if(cached)return cached;
      const p=g.attributes.position,idx=g.index,ys=[.23,.48,.78,1.21,1.77,2.43,3.08];
      const bands=ys.map(()=>[]);
      for(let i=0;i<(idx?.count||p.count);i+=3){
        for(let j=0;j<3;j++){
          const l=i+j,r=i+(j+1)%3,a=idx?idx.getX(l):l,b=idx?idx.getX(r):r;
          const u=p.getY(a),v=p.getY(b);if(v<=u||u>=3.08||v<.23)continue;
          for(let k=0;k<ys.length;k++){
            if(ys[k]<u||ys[k]>=v)continue;
            const h=(ys[k]-u)/(v-u);
            bands[k].push([p.getX(a)*(1-h)+p.getX(b)*h,p.getZ(a)*(1-h)+p.getZ(b)*h]);
          }
        }
      }
      cached=bands.map((pts,k)=>{
        if(pts.length<3)return null;
        const xs=pts.map(t=>t[0]),zs=pts.map(t=>t[1]),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
        const rr=pts.map(t=>Math.hypot(t[0]-x,t[1]-z)).sort((a,b)=>a-b);
        return {x,z,r:rr[rr.length>>1],y:ys[k]};
      }).filter(t=>t&&t.r>.05&&t.r<1.8);
      rings.set(g,cached);return cached;
    }
    function rebuild(list,g){
      const profile321=profile(g), pos=[],col=[],uv=[],idx=[];
      if(profile321.length<2)return;
      for(const t of list){
        const h=q.groundAt?.(t.x,t.z);
        if(!Number.isFinite(h))continue;
        const enc=cells322[t.x+','+t.z];
        if(!enc)continue;
        const mask=atob(enc);
        const allowed=(x,z)=>{
          const i=Math.round((x-t.x)/.17)+10,j=Math.round((z-t.z)/.17)+10;
          if(i<1||i>19||j<1||j>19)return false;
          const key=i+j*21;
          for(const n of [key,key-1,key+1,key-21,key+21]){
            if((mask.charCodeAt(n>>3)&(1<<(n&7)))===0)return false;
          }
          return true;
        }
        const scale=t.s,turn=t.r,ca=Math.cos(turn),sa=Math.sin(turn);
        const base=t.y-.15;
        const bands=profile321.filter(o=>base+o.y*scale>h+.04);
        if(bands.length<2)continue;
        for(let j=0;j<8;j++){
          const phase=turn*2.51+j*4.353;
          const ang=turn+j*Math.PI/4+.16*Math.sin(phase);
          const reach=(.36+.24*(.5+.5*Math.cos(phase)))*scale;
          let start=-1,dist=0;const save=pos.length/3,baseI=idx.length;
          for(let k=0;k<bands.length+4;k++){
            const o=bands[Math.max(0,k-4)],f=k<4?(4-k)/4:0;
            const a=ang+.21*f*Math.cos(phase)+.037*Math.sin(phase+o.y*3),c=Math.cos(a),s=Math.sin(a);
            const rad=(o.r+.002)*scale+reach*f;
            const x=t.x+scale*(ca*o.x+sa*o.z)+c*rad,z=t.z+scale*(ca*o.z-sa*o.x)+s*rad;
            if(f&&!allowed(x,z)){start=-1;continue}
            const floor=f?q.groundAt(x,z):h;
            if(!Number.isFinite(floor)||Math.abs(floor-h)>.25){start=-1;continue}
            if(start<0&&pos.length/3>save){pos.length=col.length=save*3;uv.length=save*2;idx.length=baseI}
            const y=f?floor-.022+(1-f)**2*(base+o.y*scale-h):base+o.y*scale;
            const w=scale*(f?.09*(1-f)+.025:.033+.053*Math.exp(-o.y*1.9));
            const raised=scale*(f?.125*(1-f):.018+.055*Math.exp(-o.y));
            const previous=start;start=pos.length/3;
            for(let n=0;n<5;n++){
              const b=(n-2)/2,bulge=Math.cos(b*1.57);
              const lift=raised*bulge-.018*scale;
              pos.push(x-s*w*b+c*lift*(1-f),y+lift*f,z+c*w*b+s*lift*(1-f));
              const light=(.51+.43*bulge)*(.91+.09*Math.cos(phase))*(.84+.16*(1-f));
              col.push(light,light*.96,light*.86);uv.push(j*.137+b*.085,(y-h)*.61+f*.35);
              if(previous>=0&&n){const i=previous+n,l=start+n;idx.push(i-1,l-1,l,i-1,l,i)}
            }
          }
        }
      }
      if(!mesh){
        const bark=(q.TREE||window.__TREE).protos.keyaki.parts[0].material;
        mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:bark.map||null,color:bark.map?0xffffff:0x62503b,roughness:.94,vertexColors:true,side:THREE.DoubleSide}));
        mesh.name='欅の根張りと樹皮の起伏（推定）';mesh.receiveShadow=true;world.add(mesh);
      }
      const geo=new THREE.BufferGeometry();
      for(const [k,v,d] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(k,new THREE.Float32BufferAttribute(v,d));
      geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
      mesh.geometry.dispose();mesh.geometry=geo;mesh.visible=idx.length>0;
    }
    return (on,now)=>{
      const tree=q.TREE||window.__TREE,g=tree?.protos?.keyaki?.parts?.[0]?.geometry;
      if(!on||!g||!tree.list?.length){if(mesh)mesh.visible=false;stamp=-Infinity;px=Infinity;return}
      const {x,z}=cam.position;
      if(now-stamp<650||g===prevGeo&&Math.hypot(x-px,z-pz)<3)return;
      px=x;pz=z;stamp=now;prevGeo=g;
      const close=t=>(t.x-x)**2+(t.z-z)**2;
      const list=tree.list.filter(t=>t.sp==='keyaki'&&close(t)<near*near).sort((a,b)=>close(a)-close(b)).slice(0,cap);
      if(mesh)mesh.visible=false; if(list.length)rebuild(list,g);
    }
  })();

  // Seasonal flower locations are modeled by the existing actor field, not measured UV.
  let petals317=null,last317=-Infinity;
  function update317(on,now){
    const live=on&&(q.renderer?.domElement?.classList.contains('dgBee')||(!q.renderer&&document.querySelector('canvas.dgBee')))&&F.init&&!C.night;
    if(!live){if(petals317)petals317.visible=false;last317=-Infinity;return}
    if(now-last317<300)return;
    last317=now;
    if(!petals317){
      const g=new THREE.PlaneGeometry(.24,.24);
      const m=new THREE.ShaderMaterial({depthTest:true,depthWrite:true,transparent:false,depthFunc:THREE.LessEqualDepth,
        vertexShader:`varying vec2 uv317;
         void main(){
          uv317=uv*2.-1.;
          mat4 localToEye=modelViewMatrix*instanceMatrix;
          float d=length(localToEye[3].xyz);
          float fade=smoothstep(1.35,2.9,d)*(1.-smoothstep(16.,21.,d));
          gl_Position=projectionMatrix*localToEye*vec4(position*fade,1.);
         }`,
        fragmentShader:`varying vec2 uv317;
         void main(){
          float r=length(uv317),a=atan(uv317.y,uv317.x+.00001);
          float lobe=.72+.21*cos(5.*a);
          if(r>lobe)discard;
          vec3 c=mix(vec3(.19,.065,.07),vec3(.98,.87,.44),smoothstep(.16,.52,r));
          c*=.83+.17*cos(5.*a)*smoothstep(.15,.65,r);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
         }`});
      petals317=new THREE.InstancedMesh(g,m,18);petals317.renderOrder=2;petals317.count=0;petals317.frustumCulled=false;
      petals317.name='樹下の花と蜜標の模式';world.add(petals317);
    }
    const p=new THREE.Object3D();let n=0;
    for(const f of nearF){
      if(n>=18)break;
      const bloom=C.bloom[f.kind]||0;
      if(f.kind==='sakura'||bloom<.12)continue;
      const d=Math.hypot(f.x-cam.position.x,f.z-cam.position.z);
      if(d>21||d<1.1)continue;
      const h=q.groundAt?.(f.x,f.z);
      if(!Number.isFinite(h))continue;
      p.position.set(f.x,h+f.h,f.z);
      p.rotation.set(-1.24,0,f.x+f.z);
      p.scale.setScalar((.72+.28*bloom)*(.83+.2*(f.sh||0)));
      p.updateMatrix();petals317.setMatrixAt(n++,p.matrix)
    }
    petals317.count=n;petals317.visible=n>0;
    if(n)petals317.instanceMatrix.needsUpdate=true;
  }

  function update(dt) {
    root321(q.mode==="walk"||q.mode==="sight",performance.now());
    const on = q.mode === "walk" || q.mode === "sight"; if (on !== vis) { vis = on; for (const o of [beeP, mothP, soilP, mistP, poles, heads, led, tgP, lgP, lfP, mats]) o.visible = on; if (!on) for (const o of [...glows, ...rings, ...pools]) o.visible = false; }
    update317(on,performance.now());
    if (!on) return; T += dt; const now = performance.now();
    if ((tAcc += dt) >= .5) { stepField(Math.min(tAcc, 2)); tAcc = 0; stepAoi(now); }
    const eye = A.walker.state.eye;
    // ミツバチ（秒の速さ）：選んだ花のまわりを小さく行き来する
    beeP.material.size = (eye === "hachi" ? .4 : .42) * (MOBILE ? 1.3 : 1);   /* 11-17：夏の草の花のミツバチを、緑の中で見つけられる大きさと橙褐色に */   /* 11-16：夏のミツバチを見つけやすく（実寸より大きいことは模式の欄に明記） */ beeP.material.opacity = eye && eye !== "hachi" ? .45 : .92;
    bees.forEach((b, i) => { if (!b.on || !b.f) { bp.setXYZ(i, 0, -1e4, 0); return; } const f = b.f, ty = gy(f.x, f.z) + f.h + .35 * Math.sin(T * 2 + b.ph), tx = f.x + Math.cos(T * 1.7 + b.ph) * .9, tz = f.z + Math.sin(T * 2.3 + b.ph) * .9, k = Math.min(1, dt * 1.6);
      b.x += (tx - b.x) * k; b.z += (tz - b.z) * k; b.y += (ty - b.y) * k; if ((b.x - cam.position.x) ** 2 + (b.z - cam.position.z) ** 2 < 12) { bp.setXYZ(i, 0, -1e4, 0); return; } bp.setXYZ(i, b.x + Math.sin(T * 19 + b.ph) * .05, b.y, b.z + Math.cos(T * 23 + b.ph) * .05); }); bp.needsUpdate = true;
    // 夜の虫：灯りのまわりを回る（灯りの虫の量だけ）
    const lit = LIT;
    for (let i = 0; i < NM; i++) { const m = moths[i]; const l = lit.length ? lit[i % lit.length] : null; if (!l || (i / NM) > l.ins) { mp.setXYZ(i, 0, -1e4, 0); continue; } m.a += m.w * dt; mp.setXYZ(i, l.x + Math.cos(m.a) * m.r, l.y + 2.7 + m.h + .2 * Math.sin(m.a * 3), l.z + Math.sin(m.a) * m.r); } mp.needsUpdate = true;
    tgM.opacity += (F.tgK * (A.walker.state.eye ? .5 : .34) - tgM.opacity) * Math.min(1, dt * .8);
    // 灯り
    const nk = C.night ? 1 : 0; headM.emissiveIntensity += (nk * 2.2 - headM.emissiveIntensity) * Math.min(1, dt); glowM.opacity = headM.emissiveIntensity / 2.2 * .55; poleM.opacity = headM.emissiveIntensity / 2.2 * .5;
    poolM.opacity = glowM.opacity * 1.8; glows.forEach((s, i) => { s.userData.pool.visible = s.visible = nk > 0 && Math.abs(lamps[i].x - cam.position.x) < 120 && Math.abs(lamps[i].z - cam.position.z) < 120; });
    // こだまの輪（コウモリのこだま＝聴こえない音を輪に移した模式）：虫の多い灯りのまわりほど密に
    const ek = eye === "sight" ? 1.6 : 1;
    for (const r of rings) { r.userData.t += dt; const u = r.userData.t / 1.1; if (u < 1) { r.visible = true; r.quaternion.copy(cam.quaternion); r.scale.setScalar(.2 + u * 1.1); r.material.opacity = (1 - u) * .6 * ek; } else r.visible = false; }
    for (const l of lit) { if (l.echo < .05 || (l.x - cam.position.x) ** 2 + (l.z - cam.position.z) ** 2 < 144) continue; l.bat += dt * 1.3; if (rnd() < l.echo * dt * 6 * ek) { const r = rings.find(r => r.userData.t > 1.1); if (r) { r.userData.t = 0; r.position.set(l.x + Math.cos(l.bat) * .8, l.y + 3.3 + Math.sin(l.bat * 1.7) * .4, l.z + Math.sin(l.bat) * .8); /* 灯りのすぐまわり（虫のいる所）から */ if (l === sensorAt) A.sensor.state.flash = 1; } } }
    // 土の生き物の動き：陰の湿った土の上に、かすかに点る（土の中の動きを地表へ移した模式）
    const sa = A.soil.state.act; soilP.material.opacity = Math.min(.8, sa * 1.1) * (eye === "tanuki" ? 1.5 : 1);
    if (sa > .05) for (let i = 0; i < NS; i++) { const s = soilDots[i]; s.t -= dt; if (s.t < 0) { s.t = 1 + rnd() * 2.5; const k = Math.floor(rnd() * N * N); if (F.paved[k] || F.wet[k] < .3 || Math.abs((k % N) - N / 2) > 4 || Math.abs(Math.floor(k / N) - N / 2) > 4) { s.y = -1e4; } else { s.x = F.x0 + (k % N + rnd()) * CELL; s.z = F.z0 + (Math.floor(k / N) + rnd()) * CELL; s.y = gy(s.x, s.z) + .03; } } spA.setXYZ(i, s.x, s.y, s.z); }
    spA.needsUpdate = true;
    // 蒸散で湿った空気：欅の樹冠の下に、うすい霞
    let hi = 0; const hm = F.hm || 0; mistP.material.opacity = Math.min(.28, hm * 1.0);
    if ((F.mT = (F.mT || 0) - dt) < 0) { F.mT = .5; for (let i = 0; i < NH; i++) { const k = Math.floor(rnd() * N * N); if (F.hum[k] > .2 && F.shade[k] > .4 && F.side[k]) { const x = F.x0 + (k % N + rnd()) * CELL, z = F.z0 + (Math.floor(k / N) + rnd()) * CELL; hp.setXYZ(i, x, gy(x, z) + 1.5 + rnd() * 3, z); hi++; } else hp.setXYZ(i, 0, -1e4, 0); } hp.needsUpdate = true; }
    // センサーの灯
    const s = A.sensor.state; s.flash = Math.max(0, (s.flash || 0) - dt * 3); led.material.emissiveIntensity = s.flash * 2;
    // 落ち葉（地面に積もる粒と、いま落ちている葉）
    // 一度置いた葉は動かさない：升がずれたときに全部を置き直し、そのあとは 4 秒ごとに 3% だけ足し替える
    if (F.init && (F.lMove || (F.lT = (F.lT || 0) - dt) < 0)) { const full = !F.lFull, mv = F.lMove; F.lFull = true; F.lMove = false; if (!mv) F.lT = 4; const lt0 = C.litter, hx = F.x0 + HALF, hz = F.z0 + HALF;
      for (let i = 0; i < NL; i++) { const out = Math.abs(lgA.getX(i) - hx) > 24 || Math.abs(lgA.getZ(i) - hz) > 24; if (!full && !(mv && out) && (mv || rnd() > .03)) continue;
        if (lt0 <= .05 || i / NL > Math.min(1, lt0 * 2.2)) { lgA.setXYZ(i, 0, -1e4, 0); continue; }   // 葉の数は落ち葉の量に比べる
        let put = false; for (let tr = 0; tr < 8 && !put; tr++) { const ci = N / 2 - 6 + Math.floor(rnd() * 12), cj = N / 2 - 6 + Math.floor(rnd() * 12), k = cj * N + ci, lv = F.lit[k] || lt0 * .3;
          if (rnd() < (F.paved[k] ? 0 : 1) * lv / Math.max(lt0, .05)) {   /* 樹冠の下ほど厚い（どこに置くかの割合） */ const x = F.x0 + (ci + rnd()) * CELL, z = F.z0 + (cj + rnd()) * CELL; lgA.setXYZ(i, x, gy(x, z) + .04, z); put = true; } }
        if (!put) lgA.setXYZ(i, 0, -1e4, 0); }
      lgA.needsUpdate = true; }
    const fk = C.falling * (C.el > -6 ? 1 : .5); lfP.material.opacity = Math.min(.95, fk * 1.4);
    for (let i = 0; i < NF; i++) { const f = falls[i]; f.y -= dt * (.55 + .25 * Math.sin(T * 2 + i)); if (f.y < f.g || i / NF > fk) { const t = nearK.length ? nearK[Math.floor(rnd() * nearK.length)] : null; if (!t || i / NF > fk) { lfA.setXYZ(i, 0, -1e4, 0); f.y = -1e4; f.g = 0; continue; } f.x = t.x + (rnd() - .5) * 9; f.z = t.z + (rnd() - .5) * 9; f.g = gy(f.x, f.z); f.y = f.g + 6 + rnd() * 6; } lfA.setXYZ(i, f.x + Math.sin(T * 1.3 + i) * .6, f.y, f.z + Math.cos(T * 1.1 + i) * .6); } lfA.needsUpdate = true;
    soilTick(now);
  }

  { const cr = document.getElementById("credit"); if (cr && !cr.dataset.act) { cr.dataset.act = "1"; cr.textContent += "／アクターの相互関係（受けとるもの・働きかけるものの連なり。向きは出典、強さ・数・場所は模式）：" + SOURCES.join("／"); } }
  { const st = document.createElement("style"); st.id = "actors-ui"; st.textContent = "#w4src{left:calc(max(12px,env(safe-area-inset-left)) + 60px)!important}"; document.head.appendChild(st); }   // 「＋ 光の出典」の札を左のボタンの列から外す
  const api = { A, F, update, clock: () => C, lamps, flowers, set: o => { Object.assign(OV, o); tAcc = 1; F.init = false; F.warm = true; F.lFull = false; F.lT = .6; F.matT = 0; }, ask: ASK };
  return api;
}
