// Qualia/oto ── 書と音の広間（2026-11-09 集約：Qualia/sho の広間に Qualia/sound の言葉と合成を重ねた。words は oto/words.js）
// 元：Qualia/sho ── 書の広間（v1 2026-10-22 回廊 ／ v4〜v6 一つの書に一つの部屋 ／ v7 2026-10-23 一つの広間）
// © mitsulab. All rights reserved.  書は上原光瑛の作品。3D・音・プログラム＝mitsulab。
// 本人（10-23）「一つの広間に音の３dグラフィックが浮遊していて、消える演出は不要で、その空間を歩いて、それに触れると音が出て、モーションも発生してください。」
// v11（10-26 本人「sho についても 3D の種類を増やすのと、音表現や振動表現などをさらに作り込んでください。」）：書を十に・形を六つに（浮き彫り・平たい帯・一画ずつ浮く・掛け軸・吊り・床の墨だまり）・触れる所（起筆・送筆・はらい・とめ）で音と振動が変わる・近づくとかすかに鳴る・続けて触れると和音・広間の左右と響き
// v9（10-23 本人「音に触れてもバラバラにならないで、振動と音だけ発生させてください。また、それぞれの作品で、３d立体と合わせて、紙の作品を壁に飾ってください。また、碧も登場させてください。」）
// 古寺の板の間の広間に、墨の立体の書が浮かぶ。床を押すとその向きへ歩き（一度に進むのは数歩まで）、書に触れるとその音が鳴って題が出て、墨が揺れる。動いたあとは字の形に戻る。
import * as THREE from 'three';
import { loadShoMap, loadShoDet, createSho, createShoSound, INK, otoDasu, mimiNi } from './kit/sho3d.js?v=0103b';
import { buildRoom, loadRoomTextures, FLOOR_U, MOON_DIR } from './room.js?v=1228a';
import { createLive } from './live.js?v=20261023e';
import { createDOF } from './dof.js?v=1224a';
import { PLACE, PAPER_ID, sid, metaP, listP, takePending, yomu } from './boot.js?v=0101a';   /* 12-15 最初の画面と押せる物は boot.js が three を待たずに出す。3D はその上に重なる */

const q = new URLSearchParams(location.search);
const SHOT = q.has('shot');                                    // 静止画（?shot=1&x=&z=&yaw=&pitch=&hit=027）
const mobile = matchMedia('(max-width:700px), (pointer:coarse)').matches;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
let soundOn = true, audioWoken = false;
try { soundOn = localStorage.getItem('qsho-sound') !== 'off'; } catch (e) { /* 保存できない端末は入から */ }

/* ── 描く ── */
const cv = $('cv');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: !mobile && q.has('nodof'), preserveDrawingBuffer: SHOT, powerPreference: 'high-performance' });
R.debug.checkShaderErrors = false;   // 2026-11-05 夕：はじめて使う材質ごとに組み上がりを同期で待って確かめていた（HP の three-fast.js と同じ）
R.setPixelRatio(Math.min(devicePixelRatio, SHOT ? 2 : mobile ? 1.5 : 1.6));
R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.0;
const dof = createDOF(R, { mobile }); if (q.has('nodof')) dof.on = false; dof.still = SHOT || RM;   // 奥を自然に弱くぼかして、見ている書を読みやすく
const scene = new THREE.Scene();
const aoiFaceStub = new THREE.PointLight(0xffffff, 0, 2.4, 2); scene.add(aoiFaceStub);   /* 2026-11-03：碧の顔の補助光の代わり（はじめから光の数をそろえる。碧が入った一こまで場面じゅうの材質を組み直して 0.5〜0.7 秒止まっていた） */
const FOG = new THREE.Color(0x07090b);   /* 2026-12-15 夜の板の間：奥は暗さに沈む */
scene.background = FOG.clone();
scene.fog = new THREE.FogExp2(FOG, 0.03);
if (dof.on) scene.fog.color.copy(FOG).convertSRGBToLinear();
scene.userData.ji = dof.ji;   // 字だけの場面（dof.js）
const cam = new THREE.PerspectiveCamera(mobile ? 66 : 52, 1, 0.05, 90);

/* ── 広間と書の置き場 ── */
const HALF = 12.5;                                             // v11 広間は 25 m 四方（書を十に増やした）
const EYE = 1.62;                                              // 目の高さ
const Y_C = 2.75;                                              // 書の中心の高さ
const HMAX = mobile ? 2.4 : 3.0;   /* 11-10 第7周 採点「墨の塊が重くこわい」：一つずつを小さく、まわりに余白 */                               // 書の大きいほうの辺（m）
const START = { x: mobile ? -0.15 : 0.9, z: mobile ? 7.8 : 8.3, yaw: mobile ? 0.03 : 0.04, pitch: mobile ? 0.045 : 0.065 };   /* 2026-12-15 はじまり：「音」の一字の前。光の言葉の道が、足もとから書へ続く */
const SPAWN = { x: 0, z: mobile ? 9.6 : 8.6, yaw: 0, pitch: 0.1 };   /* v11b 入口から近く大きく */   // 入口（南）から北を見る
// v11（10-26 本人「3D の種類を増やす」）：十の書を、書ごとに合う形で置く
//  relief＝墨の厚みの浮き彫りで浮かぶ／ribbon＝筆の幅の平たい帯（丸い管に見せない）／layers＝一画ずつが離れて宙に浮く（正面で一つの書になる）
//  scroll＝紙ごと掛け軸の形で浮かぶ／hang＝細い糸で天井から吊る（クモの巣の水滴）／floor＝床にひらく墨だまり（のぞきこむ）
/* PLACE（書の置き場の表）は boot.js に移した（three を待たずに目録を作るため） */
const PAPER = { id: PAPER_ID, x: -HALF + 0.05, z: -9.92, y: 1.98, w: 3.1 };   // 紙の原本だけ：西の漆喰の壁に掛ける（3D にしない）
// v9 立体の書の近くの壁に、同じ書の紙の原本を一枚ずつ（北・東・南は障子なので、漆喰の壁を一間ぶん入れて掛ける＝room.js の niches）
const PAPERS = [
  { id: '034', wall: 'w', z: PAPER.z, y: PAPER.y, w: PAPER.w, only: true },
  { id: '012', wall: 'w', z: 6.25, y: 1.95, w: 2.05 },
  { id: '001', wall: 'w', z: -5.76, y: 1.95, w: 2.0 },
  { id: 'oto', wall: 'n', x: -2.083, y: 1.98, w: 2.05 },
  { id: '027', wall: 'n', x: 6.25, y: 1.98, w: 2.05 },
  { id: '035', wall: 'n', x: -6.25, y: 1.98, w: 2.05 },
  { id: '038', wall: 'n', x: 10.36, y: 1.98, w: 1.8 },
  { id: '025', wall: 'e', z: 2.083, y: 1.98, w: 1.75 },
  { id: '008', wall: 'e', z: 10.36, y: 1.98, w: 2.0 },
  { id: '007', wall: 's', x: -6.25, y: 1.98, w: 2.0 },
  { id: '020', wall: 's', x: 6.25, y: 1.98, w: 2.0 },
];

const LAYERS_P = yomu('data/layers.json').catch(() => ({}));   /* 12-15 起動を 1 秒以内に：書の一覧と重ねの表を同時に読む（前は一つずつ待っていた） */
const meta = await metaP;   /* boot.js で読みはじめ、020 の題の置きかえも済んでいる */
// 2026-11-10 第4周：本人 10-27「宇宙の話も削除」→ 書 020 の題は画面に出さず番号で呼ぶ（works.json の元の題は残す・戻すときはこの表から消す）
let layersMeta = {}; try { layersMeta = await LAYERS_P; } catch (e) { /* 無ければ浮き彫りで */ }
const works = PLACE.map((p, i) => ({ ...p, i, w: meta.works.find(w => w.id === p.id), sho: null, snd: null, live: null, shadow: null, face: 0, base: 0, hold: 0, pressed: false, near: 0 })).filter(it => it.w && (!SHOT || !q.get('only') || q.get('only').split(',').includes(it.w.id)));
const paperW = meta.works.find(w => w.id === PAPER.id);
PAPERS.forEach(p => { p.w8 = meta.works.find(w => w.id === p.id); });
const paperOf = it => PAPERS.find(p => p.id === it.w.id && !p.only);

const FORM = {   // 形ごとの厚み・ふくらみ（幅に対する割合）
  relief: { th: 0.12, dp: 0.12 }, ribbon: { th: 0.045, dp: 0.04 }, layers: { th: 0.1, dp: 0.1 },
  scroll: { th: 0.11, dp: 0.11 }, hang: { th: 0.1, dp: 0.1 }, floor: { th: 0.05, dp: 0.04 },
};
const REVERB = { void: 0.95, mist: 0.85, eyes: 0.75, dew: 0.6, oto: 0.6, water: 0.55, bloom: 0.55, spore: 0.5, pulse: 0.45, shell: 0.32 };   // 書ごとの響き（虚空と霧は深く、殻は乾いて短く）
function shoOpts(it, width, x = {}) {
  const F = FORM[it.form] || FORM.relief, full = x.full || width;
  return {
    width, mobile, material: it.form === 'scroll' ? 'ink' : it.w.material, particleMode: 'ink', edgeGlow: 0, envGain: 0.4,   /* v11b 墨のつや消し・掛け軸はにじみの粒を出さない */ ink: 0x060708,
    particleSize: 0.0085, spread: width * 0.14, particles: mobile ? 600 : 1500, segments: Math.round((+(q.get('seg') || 0) || (mobile ? 170 : 240)) * Math.min(1, Math.sqrt(width / HMAX))),
    keep: true, deep: +(q.get('deep') || 0.8), rim: +(q.get('rim') ?? 0.24), inkCap: +(q.get('cap') || 0.07),   /* v8 縁は濡れた暗い墨の明るさまで（025 が金属の管に見えた）・縁の光沢は 027 だけ */
    lux: +(q.get('lux') || 1.25), panelLight: 0.03, toLight: 0, depth: full * F.dp, thickness: full * F.th, seed: it.i * 1.7 + 0.4 + (x.j || 0) * 0.37, flow: 0.1,
  };
}
// 筆の厚み（G）の分かれ目：書ごとに、薄い 3 割＝はらい・かすれ、厚い 2 割＝とめ・墨だまり
function gStats(m) { const a = []; for (let i = 0; i < m.w * m.h; i += 3) if (m.data[i * 4] > 60) a.push(m.data[i * 4 + 1]); a.sort((x, y) => x - y); return { lo: a[Math.floor(a.length * 0.3)] ?? 60, hi: a[Math.floor(a.length * 0.8)] ?? 180 }; }
async function prepare(it) {
  if (it.sho) return it;
  if (it.prep) return it.prep;
  it.prep = (async () => {
    const map = await loadShoMap(it.w.src);
    it.map = map; it.gq = gStats(map);
    const asp = map.w / map.h, width = (asp >= 1 ? HMAX : HMAX * asp) * (it.s || 1);
    it.sho = it.form === 'layers' && layersMeta[it.w.id] ? await makeLayers(it, map, width) : createSho(THREE, map, shoOpts(it, width));
    it.oneSide = it.form === 'scroll' || it.form === 'floor';   // 裏を見せない形（紙の裏・床）
    it.base = Math.atan2(SPAWN.x - it.x, SPAWN.z - it.z);       // 入口のほうを向いて浮かぶ
    it.face = it.base;
    const g = it.sho.group; if (it.form === 'floor') g.rotation.order = 'YXZ';
    g.position.set(it.x, it.y, it.z); g.rotation.y = it.face; if (it.form === 'floor') g.rotation.x = -Math.PI / 2;
    if (it.form === 'scroll') addScroll(it); else if (it.form === 'hang') addThreads(it);
    g.updateMatrixWorld(true);
    it.snd = createShoSound(it.w.preset, { pitch: it.w.pitch ?? 1, volume: 0.6, reverb: REVERB[it.w.preset] ?? 0.55 });
    if (audioWoken) it.snd.start(); else if (prewarmSnd.on) prewarmSnd(it);   // 後から組めた書も、触れる前の空き時間に
    return it;
  })();
  return it.prep;
}
// v11 一画ずつが宙に浮く：くびれで分けた枚（prep_sho_layers.py）を、奥行きを変えて浮かべる。正面から見ると一つの書、回りこむと画が離れる
async function makeLayers(it, map, width) {
  const L = layersMeta[it.w.id], height = width * map.h / map.w, grp = new THREE.Group(); grp.name = 'sho-layers';
  const Z = [0, -0.5, 0.42, 0.75, -0.85, 0.25, -0.3].map(z => z * width * 0.26);
  const subs = await Promise.all(L.map(async (l, j) => {
    const m = await loadShoMap(`data/${it.w.id}s${l.k}.png`), [u0, v0, u1, v1] = l.box, w = width * (u1 - u0);
    const s = createSho(THREE, m, shoOpts(it, w, { full: width, j }));
    s.home = new THREE.Vector3(((u0 + u1) / 2 - 0.5) * width, ((v0 + v1) / 2 - 0.5) * height, Z[j % Z.length]); s.box = l.box; s.k = l.k;
    s.group.position.copy(s.home); grp.add(s.group); return s;
  }));
  const loc = (uv, s) => { const [u0, v0, u1, v1] = s.box; return new THREE.Vector2((uv.x - u0) / (u1 - u0), (uv.y - v0) / (v1 - v0)); };
  const A = {
    group: grp, width, height, subs, shadowK: subs[0].shadowK, points: { visible: false }, lightPoints: null, target: 0, kickT: 0, level: 0, pull: 0, pullTarget: 0, pullV: 0, burstA: 99,
    get state() { return subs[0].state; },
    setLevel(v) { A.level = v; subs.forEach(s => s.setLevel(v)); },
    setScale(v) { subs.forEach(s => s.setScale(v)); },
    setEnv(t, gn) { subs.forEach(s => s.setEnv(t, gn)); },
    setLight(d) { subs.forEach(s => s.setLight(d)); },
    setBack(r, g, b) { subs.forEach(s => s.setBack(r, g, b)); }, far(d) { subs.forEach(s => s.far(d)); },
    get map2() { return it.map2; },
    kick(v, uv, side) { A.kickT = Math.max(A.kickT, v); subs.forEach(s => s.kick(v, uv ? loc(uv, s) : null, side)); },
    burst() { /* v9 崩さない */ },
    makeShadow(sun, o) { const g = new THREE.Group(); subs.forEach(s => g.add(s.makeShadow(sun, o))); return g; },
    update(dt, t) {
      A.kickT = Math.max(0, A.kickT - dt * 2.2);
      subs.forEach((s, j) => {
        s.target = A.target; s.kickT = Math.max(s.kickT || 0, A.kickT); s.update(dt, t); s.points.visible = false; if (s.lightPoints) s.lightPoints.visible = false;
        if (!RM) { s.group.position.z = s.home.z + 0.05 * Math.sin(t * 0.37 + j * 1.9); s.group.position.y = s.home.y + 0.025 * Math.sin(t * 0.53 + j * 2.7); }   /* 画ごとに、少しずつ違う息で浮く */
      });
    },
    dispose() { subs.forEach(s => s.dispose()); },
  };
  return A;
}
// v11 掛け軸の形：紙と表具の裂地・上の八双と下の軸・吊り紐。墨の立体は紙の上に盛り上がる
const texL = new THREE.TextureLoader(); let PAPER_TEX = null;
function addScroll(it) {
  const s = it.sho, W = s.width, H = s.height, m = 0.1 * Math.max(W, H), z0 = -W * FORM.scroll.th * 0.9;
  PAPER_TEX ||= texL.load('data/tex/paper_c.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
  const g = new THREE.Group(); g.name = 'scroll';
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(W + m * 1.2, H + m * 4.4), new THREE.MeshStandardMaterial({ color: 0x5a544b, roughness: 0.96 }));   /* 表具の裂地（くすんだ墨茶） */
  cloth.position.set(0, m * 0.3, z0 - 0.012);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W + m * 0.5, H + m * 0.9), new THREE.MeshStandardMaterial({ map: PAPER_TEX, color: 0xf2ede3, roughness: 0.95, emissive: 0xcfc9bd, emissiveMap: PAPER_TEX, emissiveIntensity: 0.2 })   /* 紙は障子の照り返しを受けて明るく */);
  sheet.position.set(0, 0, z0);
  const wood = new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 0.72 });
  const hasso = new THREE.Mesh(new THREE.BoxGeometry(W + m * 1.25, 0.03, 0.026), wood); hasso.position.set(0, H / 2 + m * 2.5, z0 - 0.012);   /* 上の八双 */
  const jiku = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, W + m * 1.7, 18), wood); jiku.rotation.z = Math.PI / 2; jiku.position.set(0, -H / 2 - m * 1.9, z0 - 0.02);   /* 下の軸 */
  const yT = H / 2 + m * 2.5, cx = (W + m) * 0.32;
  const cord = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-cx, yT, z0 - 0.012, 0, yT + 0.42, z0 - 0.012, cx, yT, z0 - 0.012, 0, yT + 0.42, z0 - 0.012, 0, yT + 0.42, z0 - 0.012, 0, yT + 8, z0 - 0.012], 3)), new THREE.LineBasicMaterial({ color: 0x3b3128, transparent: true, opacity: 0.8 }));   /* 吊り紐 */
  g.add(cloth, sheet, hasso, jiku, cord); s.group.add(g);
  it.props = [[cloth, [.105, .094, .078], null, 1.25], [sheet, [.86, .84, .79], { washi: [(W + m * 0.5) / 1.55, (H + m * 0.9) / 1.55] }, 1.2], [hasso, [.034, .025, .018], null, 1], [jiku, [.034, .025, .018], null, 1]];   /* 部屋に届いている光で照らす（room.js の propMat） */
}
// v11 吊り：字のいちばん上の墨から、細い糸で天井へ。糸と、その間に張った横の糸に小さな水の粒
function addThreads(it) {
  const s = it.sho, m = it.map, W = s.width, H = s.height, P3 = [], beads = [];
  let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const tops = [];
  for (const cu of [0.16, 0.38, 0.62, 0.85]) {
    let best = null;
    for (let dx = -0.06; dx <= 0.06; dx += 0.01) { const x = Math.round(THREE.MathUtils.clamp(cu + dx, 0, 1) * (m.w - 1)); for (let y = m.h - 1; y >= 0; y--) if (m.data[(y * m.w + x) * 4] > 120) { if (!best || y > best.y) best = { x, y }; break; } }
    if (best) tops.push({ x: (best.x / (m.w - 1) - 0.5) * W, y: (best.y / (m.h - 1) - 0.5) * H });
  }
  tops.forEach(p => { P3.push(p.x, p.y, 0, p.x + (rnd() - 0.5) * 0.3, p.y + 8, 0); for (let k = 0; k < 3; k++) { const h = 0.25 + rnd() * 2.2; beads.push([p.x, p.y + h, 0, 0.007 + rnd() * 0.008]); } });
  for (let k = 0; k + 1 < tops.length; k += 2) {   /* 横の糸（たるんだ弧）と、その上の水の粒 */
    const a = tops[k], b = tops[k + 1], h = Math.max(a.y, b.y) + 0.5 + rnd() * 0.4, N = 14;
    for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, sag = t => -Math.sin(t * Math.PI) * 0.16; P3.push(a.x + (b.x - a.x) * t0, h + sag(t0), 0, a.x + (b.x - a.x) * t1, h + sag(t1), 0); }
    for (let i = 1; i < 6; i++) { const t = i / 6 + (rnd() - 0.5) * 0.05; beads.push([a.x + (b.x - a.x) * t, h - Math.sin(t * Math.PI) * 0.16 - 0.006, 0, 0.006 + rnd() * 0.009]); }
  }
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)), new THREE.LineBasicMaterial({ color: 0x34363a, transparent: true, opacity: 0.55 }));
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.22, metalness: 0 }), beads.length);
  const m4 = new THREE.Matrix4(); beads.forEach(([x, y, z, r], i) => bm.setMatrixAt(i, m4.makeScale(r, r * 1.15, r).setPosition(x, y, z)));
  s.group.add(lines, bm);
}
function hiRes(it) {                                           // 原本から作った高い解像度へ（近い書から順に）
  if (it.hiP || !it.sho) return it.hiP; it.hiP = (async () => {
    const N = mobile ? 1024 : 2048;
    try {
      if (it.sho.subs) { await Promise.all(it.sho.subs.map(async s => { const [m, d] = await Promise.all([loadShoMap(`data/hi/${it.w.id}s${s.k}_m${N}.webp`), loadShoDet(THREE, `data/hi/${it.w.id}s${s.k}_d${N}.webp`)]); await s.setHiRes(m, d, R); })); return; }   /* v11 一画ずつ浮く書は、枚ごとに */
      const [m, d] = await Promise.all([
        loadShoMap(`data/hi/${it.w.id}_m${N}.webp`),
        loadShoDet(THREE, `data/hi/${it.w.id}_d${N}.webp`),
      ]);
      await it.sho.setHiRes(m, d, R);   /* 11-03：GPU へ 1 こまに 1 枚ずつ送ってから差しかえる */
      /* v9 ちぎれたかけらの地図（f512）は読まない：かけらは本体から離れて漂わず、字の一部のまま（本人「バラバラにならないで」） */
    } catch (e) { console.warn('hi', e); }
  })(); return it.hiP;
}

/* ── 広間を組む ── */
let room = null, ENV = null;
const ENVG = +(q.get('env') || 0.68);   /* v11b 黒いプラスチックの照りにしない */   /* v8 映りこみを弱く（濡れた暗い墨） */   /* 濡れた墨は、斜めほど障子の明るさを映す（照りの点ではなく、縁の湿った光沢で厚みが見える） */
const litV = new THREE.Vector3();
// 2026-11-07: 障子からの斜光を正面の補助光と分ける。墨の基色・濃淡・形は変えず、
// 斜めの面だけに環境の反射を残す。既存の shader とベクトルを使い、光源/描画回数は増やさない。
function inkLight(dx, dz) {
  return litV.set(dx * 0.72 + dz * 0.69, 0, dz * 0.72 - dx * 0.69)
    .normalize().multiplyScalar(0.85).add(room.sun).normalize();
}
let shTex = null;
function softShadow(it) {   // 2026-12-23 四方の障子が明るい部屋では、浮く書の影は輪郭を持たず、真下がうっすら暗くなるだけ
  if (!shTex) { const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.min(1, Math.hypot(x - 31.5, y - 31.5) / 31), a = (1 - r * r) ** 2; d[(y * n + x) * 4 + 3] = 255 * a; } shTex = new THREE.DataTexture(d, n, n); shTex.magFilter = shTex.minFilter = THREE.LinearFilter; shTex.needsUpdate = true; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, fog: false, opacity: .34 })), w = it.sho.width; m.rotation.x = -Math.PI / 2; m.scale.set(w * 1.5, w * 1.2, 1); m.position.set(it.x, .01, it.z); return m;
}
function placeInRoom(it) {
  (it.props || []).forEach(([m, c, t, k]) => { m.material = room.propMat(it.x, it.z, c, t, k); }); it.props = null;
  scene.add(it.sho.group);
  if (it.shadow) scene.remove(it.shadow);
  it.shadow = null;
  if (it.form !== 'floor' && it.form !== 'scroll') { it.shadow = softShadow(it); scene.add(it.shadow); }
  if (ENV) it.sho.setEnv(ENV, ENVG);
  it.sho.setLight(room.sun);
  it.sho.setScale(innerHeight * R.getPixelRatio() * 0.9);
  if (!it.live && it.form !== 'layers' && it.form !== 'floor') { it.live = createLive(scene, it.sho, { mobile, RM, drops: false }); it.live.grid.position.x = it.x; it.live.grid.position.z = it.z; it.live.grid.visible = it.live.group.visible = false;   /* 2026-12-15 床の格子と輪の線は出さない。音の形は書の後ろの光（oto/forms.js）で見せる */ }
}
// 壁の明るさの地図（床が映す）と、墨が映す全景を、部屋そのものから描く
function reflect() { if (!room) return; ENV = room.bakeAtlas(R, scene); works.forEach(it => it.sho && it.sho.setEnv(ENV, ENVG)); }
async function buildHall(tex, warm = false) {
  room = buildRoom('hall', { mobile, tex }); if (room.U) { INK.uLp.value = room.U.uLp.value; INK.uFl.value = room.U.uFl.value; } INK.uGp.value = FLOOR_U.uGp.value; INK.uGc.value = FLOOR_U.uGc.value;   // 2026-12-23：部屋は一度だけ組み、質感と計算した光は届きしだい入れる
  if (!room.group.parent) { scene.add(room.group);
    paperG.children.forEach(g => { const s = { w: 0, n: 1, e: 2, s: 3 }[g.userData.paper.wall], [edge, back, sheet] = g.children, im = sheet.material.map; edge.material = room.wallMat(s, [.030, .022, .016], null, 1); back.material = room.wallMat(s, [.16, .145, .12]); sheet.material = room.wallMat(s, [.86, .84, .80], im); g.traverse(o => o.layers.enable(1)); }); }
  if (tex) { room.dressed = true; reflect(); }
  scene.fog.density = room.fog * (dof.on ? 0.55 : 1); R.toneMappingExposure = room.expo * (+(q.get('ex') || 1.55));
}
// 紙の原本：紙一枚を表具の地と細い木の縁で壁に（紙の色に墨をかける＝白地が紙の色になる）
const paperG = new THREE.Group(); paperG.name = 'papers';
function makePaper(p) {
  const big = p.id === '034', url = big ? (mobile ? 'data/orig/034_p1200.webp' : 'data/orig/034_p2000.webp') : p.w8.orig;
  const im = new THREE.TextureLoader().load(url, t => { t.anisotropy = 8; clearTimeout(reflect.t); reflect.t = setTimeout(() => { if (room?.dressed) reflect(); }, 400); });   /* 紙が届いたら、床と墨に映る壁の地図も描き直す */
  im.colorSpace = THREE.SRGBColorSpace;
  const asp = big ? 2000 / 1239 : p.w8.ow / p.w8.oh, w = asp >= 1 ? p.w : p.w * asp, h = asp >= 1 ? p.w / asp : p.w, m = 0.16;
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w + m * 2, h + m * 2), new THREE.MeshStandardMaterial({ color: 0x6d675c, roughness: 0.95 }));   /* 表具の地（紙より少し沈んだ色） */
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: im, color: 0xa39e93, roughness: 0.95 }));
  sheet.position.z = 0.004;
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + m * 2 + 0.012, h + m * 2 + 0.012, 0.016), new THREE.MeshStandardMaterial({ color: 0x2c251e, roughness: 0.9 }));   /* 細い木の縁 */
  edge.position.z = -0.012;
  g.add(edge, back, sheet);
  if (p.wall === 'w') { p.wx = -HALF + 0.08; p.wz = p.z; g.rotation.y = Math.PI / 2; }
  else if (p.wall === 'e') { p.wx = HALF - 0.1; p.wz = p.z; g.rotation.y = -Math.PI / 2; }
  else if (p.wall === 's') { p.wx = p.x; p.wz = HALF - 0.1; g.rotation.y = Math.PI; }
  else { p.wx = p.x; p.wz = -HALF + 0.1; g.rotation.y = 0; }
  g.position.set(p.wx, p.y, p.wz); g.userData = { paper: p, w: w + m * 2, h: h + m * 2 };
  p.g = g; paperG.add(g);
}
PAPERS.forEach(makePaper);
// v11 障子の面（北・東・南）に、紙を掛ける漆喰の壁を一間ぶんずつ（壁の中の横の位置：北＝x・東＝z・南＝−x）

/* ── 歩く：押した所からは向きだけを読み、一度に進むのは数歩まで（walk 氷川と同じ） ── */
const STEP_MAX = 3.2, SPEED = 1.45, KEEP = 1.4;   /* 2026-11-10 第5周：書からとる間合いを 1.0→1.4 m（押して歩くときは walkToward で書の手前に止まる） */               // 一度に進む上限（m）・歩く速さ（m/秒）・書からとる間合い（m）
const P = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw, pitch: SPAWN.pitch, goal: null, turn: null, keys: new Set(), bob: 0 };
const fwd = (yaw, o = new THREE.Vector3()) => o.set(-Math.sin(yaw), 0, -Math.cos(yaw));
function segOf(it) { const c = Math.cos(it.face), s = -Math.sin(it.face), hw = it.sho ? it.sho.width / 2 : 1.5; return [it.x - c * hw, it.z - s * hw, it.x + c * hw, it.z + s * hw]; }
function keepOut(x, z) {                                       // 書と壁にぶつからない（書は浮かぶ板＝線分としてよける）
  const L = HALF - 2.8; x = THREE.MathUtils.clamp(x, -L, L); z = THREE.MathUtils.clamp(z, -L, L);   /* 2026-11-22 角へ寄ると壁ぎわの書が壁に食い込んで見える＝歩ける範囲を内側へ */
  for (const it of works) {
    if (it.form === 'floor') { const r = (it.sho ? Math.max(it.sho.width, it.sho.height) / 2 : 2.2) + 0.25, dx = x - it.x, dz = z - it.z, d = Math.hypot(dx, dz); if (d < r) { const k = d > 1e-4 ? r / d : 1; x = it.x + dx * k; z = it.z + (d > 1e-4 ? dz * k : r); } continue; }   /* 床の墨だまりには踏みこまない */
    const [ax, az, bx, bz] = segOf(it), vx = bx - ax, vz = bz - az, t = THREE.MathUtils.clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1);
    const px = ax + vx * t, pz = az + vz * t, d = Math.hypot(x - px, z - pz);
    if (d < KEEP) { const k = d > 1e-4 ? KEEP / d : 1; x = px + (x - px) * k; z = pz + (z - pz) * k + (d > 1e-4 ? 0 : KEEP); }
  }
  return [THREE.MathUtils.clamp(x, -L - 0.4, L + 0.4), THREE.MathUtils.clamp(z, -L - 0.4, L + 0.4)];
}
function walkToward(tx, tz, maxStep = STEP_MAX) {
  const dx = tx - P.x, dz = tz - P.z, l = Math.hypot(dx, dz); if (l < 0.05) return;
  let s = Math.min(l, maxStep);
  /* 2026-11-10 第5周：押した先が書のすぐ前なら、書の高さの約 1.9 倍（最低 5.2 m）の手前で止まる（墨の塊が画面を覆わない） */
  for (const it of works) { if (it.form === 'floor' || !it.sho) continue; const near = Math.max(5.2, it.sho.height * 1.9), d0 = Math.hypot(P.x - it.x, P.z - it.z);
    for (let k = 0; k < 16 && s > 0.05; k++) { const gx = P.x + dx / l * s, gz = P.z + dz / l * s; if (Math.hypot(gx - it.x, gz - it.z) >= Math.min(near, d0)) break; s *= 0.8; } }
  if (s < 0.1) return;
  P.route = null; P.fast = false; P.goal = { x: P.x + dx / l * s, z: P.z + dz / l * s };
  showStep(P.goal);
}
function standBefore(it) {
  P.retry = 0;                                     // 次の書・目録から：その書の前に立つ（正面から少し斜め）
  const fl = it.form === 'floor';
  let d = fl ? (mobile ? 7.4 : 6.2) : it.sho ? Math.max(mobile ? 6.2 : 5.4, it.sho.height * (mobile ? 1.9 : 1.6), mobile ? it.sho.width * 1.7 : 0) : 5.5;   /* v11c 床の墨だまりは少し離れて字の全体を／スマホは書の幅が画面に入る距離 */ let a = it.base + (it.i % 2 ? 0.16 : -0.16);   /* 立つ所は、はじめの向き（入口側）の正面から */
  { const ok = an => { const x = it.x + Math.sin(an) * d, z = it.z + Math.cos(an) * d, [kx, kz] = keepOut(x, z); return Math.hypot(kx - x, kz - z) < 0.01; }; if (!ok(a)) for (const o of [0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1.0, -1.0]) if (ok(a + o)) { a += o; break; } }   /* v11c 壁ぎわの書は、正面を少し回って離れて立つ */
  for (let k = 0; k < 12; k++) { const x = it.x + Math.sin(a) * d, z = it.z + Math.cos(a) * d, [kx, kz] = keepOut(x, z); if (Math.hypot(kx - x, kz - z) < 0.01 || d < 4) break; d *= 0.92; }   /* v11c 壁にめりこむ所には立たない（遠すぎたら少し近づく） */
  const tx = it.x + Math.sin(a) * d, tz = it.z + Math.cos(a) * d;
  const pp = paperOf(it); let lx = it.x, lz = it.z;
  if (pp && !fl) { const vx = it.x - tx, vz = it.z - tz, px = pp.wx - tx, pz = pp.wz - tz; if ((vx * px + vz * pz) / (Math.hypot(vx, vz) * Math.hypot(px, pz)) > 0.55) { const kp = mobile ? 0.06 : 0.2; lx = it.x * (1 - kp) + pp.wx * kp; lz = it.z * (1 - kp) + pp.wz * kp; } }   /* v9 立体と、壁の紙の原本の両方が入る向きに（紙が前にあるときだけ） */
  route([{ x: tx, z: tz }]); P.turn = Math.atan2(-(lx - tx), -(lz - tz));
  P.pitchGoal = fl ? -Math.atan2(EYE - 0.1, d) * 0.95 : Math.atan2(Y_C - EYE, d) * 0.72;   /* 床の墨だまりは、のぞきこむ */
  setFocus(it);
}
function blocked(ax, az, bx, bz) { for (let k = 1; k < 20; k++) { const t = k / 20, x = ax + (bx - ax) * t, z = az + (bz - az) * t, [px, pz] = keepOut(x, z); if (Math.hypot(px - x, pz - z) > 0.01) return true; } return false; }
let HUBQ = null;
function hubs() {   // v11 広間の通り（書と壁から離れた点の網）。書が増えたら作り直す
  if (HUBQ) return HUBQ; HUBQ = [];
  for (const x of [-10.6, -6.6, -2.8, 0.8, 4.6, 7.8, 10.8]) for (const z of [-10.6, -6.4, -2.6, 0.6, 3.8, 7.0, 10.4]) { const [kx, kz] = keepOut(x, z); if (Math.hypot(kx - x, kz - z) < 0.01) HUBQ.push({ x, z }); }
  return HUBQ;
}
function route(pts) {                                          // 書の前・紙の前へ：まっすぐ行けなければ、通り（入口のあたり・東西の端）を回る最短の道を
  const goal = pts[pts.length - 1], HUBS = hubs();
  const N = [{ x: P.x, z: P.z }, ...HUBS, goal], dist = N.map(() => Infinity), prev = N.map(() => -1), done = N.map(() => false); dist[0] = 0;
  for (;;) { let u = -1; for (let i = 0; i < N.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0 || u === N.length - 1) break; done[u] = true;
    for (let v = 0; v < N.length; v++) { if (done[v] || v === u) continue; if (blocked(N[u].x, N[u].z, N[v].x, N[v].z)) continue; const d = dist[u] + Math.hypot(N[u].x - N[v].x, N[u].z - N[v].z); if (d < dist[v]) { dist[v] = d; prev[v] = u; } } }
  const path = []; for (let v = N.length - 1; v > 0 && prev[v] >= 0; v = prev[v]) path.unshift(N[v]);
  if (!path.length) path.push(goal);
  P.route = path.slice(1); P.goal = path[0]; P.fast = true; P.final = goal; showStep(goal);
}
// 足もとの印（押した向きへ進む先）：墨の薄い輪
const stepMark = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 40), new THREE.MeshBasicMaterial({ color: 0xbfe0ea, transparent: true, opacity: 0, depthWrite: false }));
stepMark.rotation.x = -Math.PI / 2; stepMark.position.y = 0.015; scene.add(stepMark);
let stepT = 0;
function showStep(g) { stepMark.position.x = g.x; stepMark.position.z = g.z; stepT = 1.2; }

/* ── 画面の文字 ── */
const idLabel = w => `上原光瑛の書 ── ${sid(w.id)}`;
let focus = null;                                              // いま題を出している書（触れた・近い）
const listEl = $('works');
const stops = [...works, { paper: true, w: paperW, i: works.length }];
await listP; const preBtns = listEl.querySelectorAll('li > button');   /* boot.js が先に作った目録のボタンをそのまま使う */
stops.forEach((it, k) => {
  if (preBtns.length === stops.length) { const b = preBtns[k]; b.onclick = () => { closeSheets(); goStop(k); }; it.btn = b; return; }
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.innerHTML = `<img class="wi" alt="" loading="lazy" decoding="async" width="90" height="60"><span class="wx"><span class="wn"></span><span class="wt"></span></span>`;
  b.querySelector('.wi').src = it.paper ? `data/orig/${it.w.id}.webp` : `data/thumb/${it.w.id}.webp`;
  b.querySelector('.wn').textContent = it.paper ? `紙の原本　${sid(it.w.id)}` : sid(it.w.id);
  b.querySelector('.wt').textContent = it.w.title;
  b.onclick = () => { closeSheets(); goStop(k); };
  it.btn = b; li.appendChild(b); listEl.appendChild(li);
});
let lastUser = performance.now(), hintT = 0, stopK = -1, lastK = 0;   /* はじめは「音」の前にいるので、最初の「次の書」で次へ歩く */
function showHint(txt) { const h = $('hint'); if (txt) h.innerHTML = txt; h.classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.add('off'), 7000); }
const LEAD = '<span>墨や光に触れると、音が立ち上がる。</span>';
function setCap(no, ti, rd, long) { $('capRd').classList.remove('aoi'); $('capNo').textContent = no; $('capTi').textContent = ti; $('capTi').classList.toggle('long', !!long); $('capRd').textContent = rd || ''; $('count').style.visibility = 'hidden'; $('allBtn').style.visibility = 'hidden'; }
function paintHall() {
  $('capNo').textContent = '音の間 ── 書と「◯◯の音」';
  $('capTi').innerHTML = LEAD; $('capTi').classList.remove('long');
  $('capRd').textContent = '床を押して歩く　なぞって見回す';
  $('count').textContent = ''; $('count').style.visibility = 'hidden'; $('allBtn').style.visibility = 'hidden';   /* 第5周：番号のないあいだは空の枠も出さない */   // oto：書の前に立つまで番号は出さない
}
function setFocus(it) {
  focus = it; const w = it.w; $('capRd').classList.remove('aoi');
  $('capNo').textContent = it.paper ? `上原光瑛の書 ── 紙の原本　${sid(w.id)}` : idLabel(w);
  $('capTi').textContent = w.title; $('capTi').classList.toggle('long', w.title.length > 16); document.body.classList.remove('is-word');   /* 書の前では、言葉の操作をしまう。作者は上の行にある */
  $('capRd').textContent = it.paper ? '紙に墨で書いた、もとの書。立体にせず、紙の上の墨のまま掛けた。' : ((w.reading || '') + (w.reading ? ' ' : '') + '鳴る音は、この題の言葉から組み立てた音（合成）。');
  lastK = stopK = stops.indexOf(it); $('count').style.visibility = 'hidden'; $('allBtn').style.visibility = 'hidden';   /* 2026-12-15 番号の枠は右下の列と重なるので出さない（目録は ≡ から） */ $('count').textContent = `${String(stopK + 1).padStart(2, '0')} / ${String(stops.length).padStart(2, '0')}`;
  stops.forEach(s => s.btn.setAttribute('aria-current', s === it));
}
function goStop(k) {
  stopK = (k + stops.length) % stops.length; const s = stops[stopK];
  P.retry = 0;
  if (s.paper) { const tx = PAPER.x + (mobile ? 6.4 : 4.2), tz = PAPER.z + 0.6; route([{ x: tx, z: tz }]); P.turn = Math.atan2(-(PAPER.x - tx), -(PAPER.z - tz)); P.pitchGoal = 0.08; setFocus(s); }
  else standBefore(s);
  lastUser = performance.now();
}
$('prev').onclick = () => goStop(stopK < 0 ? stops.length - 1 : stopK - 1);
$('next').onclick = () => goStop((stopK < 0 ? lastK : stopK) + 1);   /* 2027-01-01 光の言葉を聴いたあとも、前にいた書の続きへ（はじめの書へ戻っていた） */
$('allBtn').onclick = () => $('listBtn').click();
addEventListener('keydown', e => {
  if (e.target.closest?.('input,textarea,select,[contenteditable="true"]') || e.isComposing) return;
  if (e.target.closest && e.target.closest('.sheet')) { if (e.key === 'Escape') closeSheets(); return; }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) { P.keys.add(e.key.toLowerCase()); e.preventDefault(); }
  else if ((e.key === ' ' || e.key === 'Enter') && (e.target === document.body || e.target === cv)) { e.preventDefault(); if(e.repeat)return; wake(); touchAt(innerWidth / 2, innerHeight / 2, 3.2); }
  lastUser = performance.now();
});
addEventListener('keyup', e => P.keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => P.keys.clear());

// 目録・元の書・解説
const sheets = { listBtn: $('list'), infoBtn: $('info'), origBtn: $('orig') };
let opener = null;
function closeSheets() { Object.entries(sheets).forEach(([b, s]) => { s.hidden = true; $(b).setAttribute('aria-expanded', 'false'); }); if (opener) { opener.focus(); opener = null; } }
function openOrig(w) {
  const im = $('origImg'); const big = w.id === PAPER.id;
  im.src = big ? (mobile ? 'data/orig/034_p1200.webp' : 'data/orig/034_p2000.webp') : w.orig; im.width = big ? 2000 : w.ow; im.height = big ? 1239 : w.oh; im.alt = `上原光瑛の書「${w.title}」`;
  $('origCap').innerHTML = ''; const t = document.createElement('span'); t.className = 'ot'; t.textContent = w.title; const m = document.createElement('span'); m.className = 'om';
  m.textContent = `上原光瑛　書（紙に墨）　連作「〇〇の音」より　Qualia${w.id}/sound`; $('origCap').append(t, m);
}
Object.entries(sheets).forEach(([b, s]) => {
  $(b).onclick = () => {
    const open = s.hidden; closeSheets();
    if (open && b === 'origBtn') openOrig((focus || nearest() || works[0]).w);
    if (open) { s.hidden = false; $(b).setAttribute('aria-expanded', 'true'); opener = $(b); s.querySelector('[data-close]').focus(); }
  };
  s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) closeSheets(); });
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });

/* ── 音と振動 ── */
const sBtn = $('snd');
const paintSnd = () => { sBtn.setAttribute('aria-pressed', soundOn); sBtn.textContent = soundOn ? '♪ 音あり' : '音なし'; };
paintSnd(); otoDasu(soundOn);
/* 2026-12-14：最初に触れた瞬間の待ち（約 0.3 秒＝音の道すじと回廊の響きを作っていた）をなくす。押す前の空き時間に、止めたままの道すじを書ごとに一つずつ用意しておき、触れたときは起こすだけ（音・大きさは同じ。端末の決まりで、触れるまで鳴らない） */
function prewarmSnd(one) { prewarmSnd.on = true; if (audioWoken) return; const idle = window.requestIdleCallback || (f => setTimeout(f, 40)); if (one) { idle(() => { if (!audioWoken) try { one.snd.start(); } catch (e) { /* 何もしない */ } }, { timeout: 600 }); return; } let i = 0; const step = () => { if (audioWoken || i >= works.length) return; const it = works[i++]; try { it.snd && it.snd.start(); } catch (e) {} idle(step, { timeout: 300 }); }; idle(step, { timeout: 300 }); }
function wake() {                                              // 最初の操作で音をひらく（自動再生の決まりを守る）
  if (audioWoken) return; audioWoken = true;   /* 音なしでも道は起こす。外へは出さない（otoDasu） */
  const rest = []; works.forEach(it => { if (it.snd) it.snd.made ? it.snd.start() : rest.push(it); }); const next = () => { const it = rest.shift(); if (!it) return; it.snd.start(); setTimeout(next, 30); }; setTimeout(next, 120);   /* 用意ずみなので起こすだけ。まだの物が残っていても、押したこまを止めない */
}
sBtn.onclick = () => {
  soundOn = !soundOn; paintSnd(); try { localStorage.setItem('qsho-sound', soundOn ? 'on' : 'off'); } catch (e) { /* 何もしない */ }
  otoDasu(soundOn); if (soundOn) { audioWoken = true; works.forEach(it => it.snd && it.snd.start()); }
};
const canVibe = 'vibrate' in navigator;
let lastPulse = 0;
function pulse(now, amp, held) {                               // 押しているあいだ：振動できる端末は細かく震える（できない端末は、触れた所から流れ出る光の糸だけ。2026-12-23 光の輪はやめた）
  if (amp < 0.08 || !held || now - lastPulse < (canVibe ? 55 : 160)) return;
  if (canVibe) { if (now < vibUntil) return; lastPulse = now; try { navigator.vibrate(Math.round(6 + 18 * Math.min(1, amp))); } catch (e) { /* 止められた端末 */ } }
}
// v11 触れた所の手ざわり：音と同じ形で震える（起筆＝置いて押す・送筆＝一つ・はらい＝細かく減っていく・とめ＝押して「コツッ」）。書ごとの尾（滴・ひび・拍…）
const KIND_JA = { kihitsu: '起筆', mid: '送筆', harai: 'はらい', tome: 'とめ' };
let vibUntil = 0, shake = null;
function vibeOf(kind, preset, f) {
  const a = Math.round(14 + 22 * f);
  const p = kind === 'tome' ? [a + 10, 45, 12] : kind === 'harai' ? [a, 18, 22, 22, 16, 28, 10, 36, 6, 44, 3] : kind === 'kihitsu' ? [8, 34, a + 6, 26, 9] : [a, 30, 10];
  const tail = { dew: [150, 6, 190, 4], shell: [24, 8, 14, 6, 22, 9], pulse: [170, 26, 120, 14], spore: [40, 4, 30, 4, 30, 3], eyes: [170, 7, 90, 7], void: [70, 60], mist: [90, 5, 150, 3], water: [70, 10, 90, 8], bloom: [90, 12, 60, 6], oto: [120, 10] }[preset] || [];
  return p.concat(tail);
}
function kindLabel(kind, x, y, chord) {
  const el = document.createElement('div'); el.className = 'kd'; el.textContent = KIND_JA[kind] + (chord ? '　和音' : '');
  el.style.left = '50%'; el.style.top = (mobile ? 104 : 92) + 'px';   /* v11b 書に重ねず、上の帯に大きく */
  $('rings').appendChild(el); setTimeout(() => el.remove(), 1700);
}
function feel(kind, preset, f, x, y, chord) {
  if (canVibe) { const pat = vibeOf(kind, preset, f); try { navigator.vibrate(pat); } catch (e) { /* 何もしない */ } vibUntil = performance.now() + pat.reduce((s, v) => s + v, 0); }
  shake = { t: 0, kind, a: (kind === 'tome' ? 0.016 : kind === 'harai' ? 0.012 : 0.008) * (0.6 + 0.6 * f) * (RM ? 0.2 : 1) };   /* 画面も、同じ形で震える */
  kindLabel(kind, x, y, chord);
}
// 触れた所の筆の厚み（G）と、筆の順（A）から：起筆・送筆・はらい・とめ（見立て）
function strokeKind(it, u, v) {
  const m = it.map; if (!m || !it.gq) return 'mid';
  const x = Math.round(THREE.MathUtils.clamp(u, 0, 1) * (m.w - 1)), y = Math.round(THREE.MathUtils.clamp(v, 0, 1) * (m.h - 1));
  let g = 0, n = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= m.w || yy >= m.h) continue; const j = (yy * m.w + xx) * 4; if (m.data[j] > 60) { g += m.data[j + 1]; n++; } }
  if (!n) return 'mid'; g /= n;
  if (g >= it.gq.hi) return 'tome'; if (g <= it.gq.lo) return 'harai';
  return m.data[(y * m.w + x) * 4 + 3] / 255 < 0.45 ? 'kihitsu' : 'mid';
}
/* ── 触れる・押す ── */
const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmpV = new THREE.Vector3(), inv = new THREE.Matrix4();
function shapeAt(it, u, v) {                                   // 原本の形の上か（縁の少し外まで受ける）
  const m = it.map; if (!m) return true;
  for (const [du, dv] of [[0, 0], [0.025, 0], [-0.025, 0], [0, 0.025], [0, -0.025]]) {
    const x = Math.round(THREE.MathUtils.clamp(u + du, 0, 1) * (m.w - 1)), y = Math.round(THREE.MathUtils.clamp(1 - (v + dv), 0, 1) * (m.h - 1));
    if (m.data[(y * m.w + x) * 4] > 60) return true;
  }
  return false;
}
function pick(x, y) {                                          // 押した所に何があるか：書・紙の原本・床
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); rc.setFromCamera(ndc, cam);
  let best = null;
  for (const it of works) {
    if (!it.sho) continue;
    inv.copy(it.sho.group.matrixWorld).invert();
    const o = rc.ray.origin.clone().applyMatrix4(inv), d = rc.ray.direction.clone().transformDirection(inv);
    if (Math.abs(d.z) < 1e-4) continue; const t = -o.z / d.z; if (t <= 0) continue;
    const hp = o.addScaledVector(d, t), u = hp.x / it.sho.width + 0.5, v = hp.y / it.sho.height + 0.5;
    if (u < -0.02 || u > 1.02 || v < -0.02 || v > 1.02 || !shapeAt(it, u, v)) continue;
    const dist = t * it.sho.group.scale.x; if (!best || dist < best.dist) best = { kind: 'work', it, u, v, side: rc.ray.origin.clone().applyMatrix4(inv).z, dist };
  }
  const ph = rc.intersectObject(paperG, true)[0]; if (ph && (!best || ph.distance < best.dist)) { let o = ph.object; while (o && !o.userData.paper) o = o.parent; best = { kind: 'paper', dist: ph.distance, p: o ? o.userData.paper : PAPERS[0] }; }
  if (!best && rc.ray.direction.y < -0.02) { const t = (0 - rc.ray.origin.y) / rc.ray.direction.y; best = { kind: 'floor', x: rc.ray.origin.x + rc.ray.direction.x * t, z: rc.ray.origin.z + rc.ray.direction.z * t }; }
  return best;
}
function touchWork(h, holdSec, force = 0.7, x = innerWidth / 2, y = innerHeight / 2) {
  const it = h.it;
  const kind = strokeKind(it, h.u, h.v); it.kind = kind; it.tapU = h.u; it.tapV = h.v; it.tapS = h.side;
  const nara = () => it.snd.touch(THREE.MathUtils.clamp(h.u, 0, 1), THREE.MathUtils.clamp(h.v, 0, 1), force, kind), r = it.snd ? nara() : null;
  if (it.snd && !it.snd.running) it.snd.start().then(nara).catch(() => { });   /* 2027-01-01 最初の一触れが書のとき、音の道がひらく前で鳴らないことがあった → ひらいたらすぐ、同じ所を鳴らす */
  feel(kind, it.w.preset, force, x, y, r && r.chord);
  /* v9（10-23 本人「音に触れてもバラバラにならないで、振動と音だけ」）：崩れない・散らない・かけらを動かさない。字の形のまま細かく震え、空間がかすかに震え、音が鳴る */
  it.pressed = true; it.hold = holdSec;
  it.sho.kick(0.55 + 0.3 * force + (kind === 'tome' ? 0.2 : 0), new THREE.Vector2(h.u, h.v), h.side);
  it.kickAt = performance.now(); it.vib = 1; it.vibT = kind === 'harai' ? 2.6 : kind === 'tome' ? 1.1 : 1.8;   /* はらいは長く震えて静まり、とめは短く締まる */
  setFocus(it); lastUser = performance.now();
  window.__oto?.touchWork(it);
  if (!YUKA.sasou) YUKA.sasou = performance.now() + 7000;
}
function touchAt(x, y, holdSec, force = 0.7) {
  if (holdSec < 50 && koHit(x, y)) { lastUser = performance.now(); yukaNi(!YUKA.on); return { kind: 'kobit' }; }
  if (holdSec < 50 && window.__oto) { const wh = window.__oto.pick(x, y); if (wh) { lastUser = performance.now(); return wh; } }
  const h = pick(x, y); if (!h) return null;
  if (h.kind === 'work') touchWork(h, holdSec, force, x, y);
  else if (h.kind === 'paper') { const pw = h.p.w8; setFocus(h.p.only ? stops[stops.length - 1] : works.find(it => it.w.id === h.p.id)); if (holdSec < 50) { closeSheets(); openOrig(pw); sheets.origBtn.hidden = false; $('origBtn').setAttribute('aria-expanded', 'true'); opener = $('origBtn'); } }
  else if (h.kind === 'floor' && holdSec < 50) { P.turn = null; walkToward(h.x, h.z); }
  return h;
}
// Let the canvas take the whole gesture. Cancel a held stroke before a pinch or focus loss.
function releaseInk() {
  if (gest?.held) { gest.held.hold = 0; gest.held.pressed = false; gest.held.sho.target = 0; }
}
const ptrs = new Map(); let gest = null;
cv.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  wake(); cv.setPointerCapture?.(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) gest = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), drag: false, held: null, force: e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : 0.7 };
  else if (ptrs.size === 2) { releaseInk(); const [a, b] = [...ptrs.values()]; gest = { pinch: Math.hypot(a.x - b.x, a.y - b.y), drag: true }; }
  lastUser = performance.now();
});
cv.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !gest) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size >= 2 && gest.pinch) {                          // 二本の指：開くと前へ、閉じると後ろへ（一歩ずつ）
    const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), k = d - gest.pinch;
    if (Math.abs(k) > 40) { const f = fwd(P.yaw); walkToward(P.x + f.x * Math.sign(k) * 1.2, P.z + f.z * Math.sign(k) * 1.2, 1.2); gest.pinch = d; }
    lastUser = performance.now(); return;
  }
  const dx = e.clientX - gest.x, dy = e.clientY - gest.y;
  if (!gest.drag && Math.hypot(e.clientX - gest.x0, e.clientY - gest.y0) > 7) { gest.drag = true; if (gest.held) { gest.held.sho.target = 0; gest.held.pressed = false; } }
  if (gest.drag) { P.turn = null; P.pitchGoal = null; P.yaw += dx * (mobile ? 0.0055 : 0.0042); P.pitch = THREE.MathUtils.clamp(P.pitch + dy * 0.0035, -0.62, 0.6); lastUser = performance.now(); }
  gest.x = e.clientX; gest.y = e.clientY;
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
  if (ptrs.size) return;
  const g = gest; gest = null; if (!g || g.pinch) return;
  if (g.held && e.type === "pointercancel") { g.held.hold = 0; g.held.sho.target = 0; }
  if (!g.drag && e.type !== "pointercancel") {
    if (g.held) { const it = g.held; it.hold = 0; }
    else if (window.__shoReady) touchAt(g.x0, g.y0, 3.2, g.force);   /* 広間が立つ前の指は boot.js が覚えている */
  }
  works.forEach(it => { it.pressed = false; });
}
addEventListener('blur', () => { releaseInk(); ptrs.clear(); gest = null; });
addEventListener('pointerup', endPtr); addEventListener('pointercancel', endPtr);
setInterval(() => {                                            // 書を長く押すと、離すまで墨が引かれて湧く
  if (gest && !gest.drag && !gest.pinch && !gest.held && performance.now() - gest.t > 350) {
    const h = pick(gest.x0, gest.y0); if (h && h.kind === 'work') { gest.held = h.it; touchWork(h, 99, gest.force, gest.x0, gest.y0); }
    else gest.t = Infinity;
  }
}, 60);
cv.addEventListener('wheel', e => { e.preventDefault(); const f = fwd(P.yaw), s = -Math.sign(e.deltaY) * 0.8; walkToward(P.x + f.x * s, P.z + f.z * s, 0.8); lastUser = performance.now(); }, { passive: false });

function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); dof.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); works.forEach(it => it.sho && it.sho.setScale(h * R.getPixelRatio() * 0.9)); }
addEventListener('resize', resize);

/* ── 始める ── */
const nearest = () => { let b = null, bd = 1e9; for (const it of works) { const d = Math.hypot(it.x - P.x, it.z - P.z); if (d < bd) { bd = d; b = it; } } return b; };
// v11 起動は近い書から：入口から近い数作だけ先に組んで、残りは動き出してから一つずつ
const byNear = [...works].sort((a, b) => (b.w.id === 'oto') - (a.w.id === 'oto') || Math.hypot(a.x - SPAWN.x, a.z - SPAWN.z) - Math.hypot(b.x - SPAWN.x, b.z - SPAWN.z));
await Promise.all(byNear.slice(0, SHOT ? works.length : 1).map(it => prepare(it).catch(e => { console.warn('prep', it.w?.id, e?.message ?? e); it.prep = null; })));   /* 11-03：書の画が読めなくても（3 回読み直したあと）、その書だけ外して起動を続ける */
buildHall(null);
works.filter(it => it.sho).forEach(placeInRoom);
scene.add(paperG);
resize();
paintHall();
if (!SHOT) { P.x = START.x; P.z = START.z; P.yaw = START.yaw; P.pitch = START.pitch; }   /* 2026-11-23 スマホで書が右に寄り右端で切れ気味 → 少し右を向いて書を中ほどに */   /* 2026-11-10 第4周：oto は sho と別の一枚＝入口の近くから西の漆喰の壁を向き、目の前の光の言葉が主役（墨の立体は遠く） */ //   // 2026-11-09 第3周：最初は入口の奥から広間を見わたす。墨の立体は小さく遠くに
$('hint').classList.add('off');
const WARM = import('./kit/warm.js');   // 2026-11-05：あとから足す物は、隠したまま材質を組んでから見せる（起動直後の止まりを分ける）
const warmIn = async (objs) => { try { const W = await WARM; const vs = objs.map(o => o.visible); objs.forEach(o => o.visible = false); for (const o of objs) await W.warmScene(R, scene, cam, { root: o, batch: 2, offscreen: dof.on }); objs.forEach((o, i) => o.visible = vs[i]); } catch (e) { console.warn('warm', e); } };
const texP = loadRoomTextures(R, mobile);   /* 2026-12-23 質感と計算した光は、最初のこまを待たずに読みはじめる */
const later = () => texP.then(async t => {
  await buildHall(t, true);
  works.forEach(it => { if (!it.sho) return; if (ENV) it.sho.setEnv(ENV, ENVG); it.sho.setLight(room.sun); });
}).catch(e => console.warn('tex', e));
/* 2027-01-01 触れて 1.6 秒のあいだは、裏の支度（ほかの書を組む・細かい地図を送る）を休む。触れた音と形が、支度の止まりに当たらない（休むのは一つにつき 5 秒まで） */
const yasumi = async () => { const t0 = performance.now(); while (performance.now() - lastUser < 1600 && performance.now() - t0 < 5000) await new Promise(r => setTimeout(r, 120)); };
const prepRest = async () => { for (const it of byNear) if (!it.sho) { await yasumi(); try { await prepare(it); const n0 = scene.children.length; placeInRoom(it); await warmIn(scene.children.slice(n0)); HUBQ = null; } catch (e) { console.warn('prep', e); } await new Promise(r => setTimeout(r, 40)); } };
const hiAll = async () => { const s = [...works].sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)); for (const it of s) { await yasumi(); await hiRes(it); } };

/* ── こびっと（2026-12-28）：耳のこびっとが広間を歩き、人が書に近づくと、その書の脇へ来て見上げ、受けとったことを頭の上のひとことで言う（縦線と文字・一度に一つ）。書と紙の原本の前はふさがない ── */
const KOTO = {
  '027': '線が、枝の中の道に見えてきた。',
  '012': 'ふちがほどけて、どこまでが字か分からない。',
  '025': '見ているつもりが、見られている。',
  '034': '紙のままなのに、ふくらんで見える。',
  'oto': 'この墨、さわるとどんな音がするだろう。',
  '020': 'のぞきこむと、墨が水面になる。',
  '035': '横へ動くと、字が花びらに分かれる。',
  '038': '満ちて、引いて。拍みたいだ。',
  '001': '薄墨の毛が、紙の上で伸びている。',
  '008': '糸の上の粒が、一つずつ揺れている。',
  '007': 'ひびの向こうで、だれかが動いた。',
};
const AOI_H = .45;
const AO = { root: null, M: null, pos: new THREE.Vector3(mobile ? 0.65 : -2.6, 0, mobile ? 6.2 : 4.6), goal: null, from: null, for: null, said: null, sayT: 99, ready: false, say: null, op: 1, fade: 1 };
const STARTUP = window.__shoStartup = {}, koA = new THREE.Vector3();
let aoiLoading = null;
function loadAoi() {
  if (aoiLoading || q.has('noaoi')) return aoiLoading; aoiLoading = (async () => {
    try {
      const K = await import('../12/web/kit/kobit_guide.js?v=103b'); if (!room) await new Promise(r => { const k = () => room ? r() : setTimeout(k, 60); k(); });
      const free = (x, z) => { const [a, b] = koPlace(x, z); return Math.hypot(a - x, b - z) < .02; };
      const m = await K.makeGuide(THREE, { renderer: R, world: scene, sun: room.key, kind: 'mimi', groundAt: () => 0, free, tall: 0 });
      const [x, z] = koAt(1, 0, 9);   /* はじめは、見る人の少し右前に */
      m.teleport(x, z, Math.atan2(P.x - x, P.z - z)); await m.kumu(cam, scene); AO.M = m; AO.root = m.root; AO.pos = m.pos; AO.goal = new THREE.Vector3(x, 0, z); AO.say = K.kotoba(); m.root.visible = true; AO.ready = true; window.__aoi = AO;
    } catch (e) { console.warn('こびっとを読み込めませんでした：', e?.message ?? e); }
  })(); return aoiLoading;
}
/* 2027-01-03 こびっとのことばが、画面の字とボタンに重ならないように逃がす。立つ所は歩くたびに変わるので、毎こま、いまの箱どうしで決める（箱の測り直しは 6 こまに一度） */
const FUDA = { n: 0, box: [], t: '', w: 0, h: 0 };
function fudaYoke(x, y, line) {
  const e = FUDA.e ||= document.getElementById('koto'), p = FUDA.p ||= e && e.querySelector('p'); if (!p || !e.classList.contains('on')) return;
  const W = innerWidth, base = W <= 760 ? 62 : 78, gx = W <= 760 ? 10 : 13, l = e.classList.contains('l');
  if (FUDA.t !== line + W) FUDA.up = FUDA.k = 0;   /* 同じことばのあいだは、一度上げたら下げない（上下に跳ねない） */
  if (--FUDA.n < 0 || FUDA.t !== line + W) { FUDA.n = 6; if (FUDA.t !== line + W) { p.style.width = ''; const r = [...p.children].map(b => b.getBoundingClientRect()); p.style.width = Math.ceil(Math.max(...r.map(r => r.right)) - Math.min(...r.map(r => r.left))) + 2 + 'px'; }   /* 折り返したあとの、字のある幅だけにする */
    FUDA.t = line + W; FUDA.w = p.offsetWidth; FUDA.h = p.offsetHeight; FUDA.fs = parseFloat(getComputedStyle(p).fontSize);
    FUDA.box = [...document.querySelectorAll('button,a,label,form,.cap > *,.knobs,.kd')].filter(b => b.checkVisibility ? b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : getComputedStyle(b).visibility !== 'hidden').map(b => b.getBoundingClientRect()).filter(r => r.width > 2 && r.height > 2); }
  const w = FUDA.w, h = FUDA.h, own = parseFloat(p.style.translate) || 0, l0 = l ? x - gx - w : x + gx + own, b0 = y - base + 1.35 * FUDA.fs + (own < -13 ? -1.4 * FUDA.fs : 0), M = 8;
  let best = null; for (const [n, L] of [l0, l ? x + gx : x - gx - w, x - w / 2, 14, W - 14 - w].entries()) { const lx = Math.max(12, Math.min(W - 12 - w, L)); let b = b0 - (b0 - FUDA.up - h < 8 ? 0 : FUDA.up);
    for (let i = 0; i < 60; i++) { const r = FUDA.box.find(r => r.left - M < lx + w && r.right + M > lx && r.top - M < b && r.bottom + M > b - h); if (!r) break; b = r.top - M - 1; }
    if (b - h < 8) continue; const c = (b0 - b) + Math.abs(lx - l0) * .6 - (n === FUDA.k ? 40 : 0); if (!best || c < best.c - 24) best = { c, b, lx, n }; }
  const up = best ? Math.max(0, b0 - best.b) : 0, dx = best ? best.lx - l0 : 0; FUDA.up = up; FUDA.k = best ? best.n : 0;
  p.style.visibility = best ? '' : 'hidden';   /* どこにも入らない間だけ、引っこめて待つ */
  e.style.setProperty('--h', base + up + 'px'); p.style.marginLeft = l ? '' : dx + 'px'; p.style.marginRight = l ? -dx + 'px' : '';
}
/* 小さいので、宙に浮く書の下は通れる。床の墨だまりと壁ぎわだけよける */
function koPlace(x, z) { const L = HALF - 1.15; x = THREE.MathUtils.clamp(x, -L, L); z = THREE.MathUtils.clamp(z, -L, L); for (const it of works) if (it.form === 'floor') { const r = (it.sho ? Math.max(it.sho.width, it.sho.height) / 2 : 2.2) + .2, dx = x - it.x, dz = z - it.z, d = Math.hypot(dx, dz); if (d < r) { const k = d > 1e-4 ? r / d : 1; x = it.x + dx * k; z = it.z + dz * k; } } return [x, z]; }
/* 足もとが、下の字とボタンにかからない所まで奥へ送る（見上げているほど遠くなる）。横は、画面の幅の何割かで決める */
function koAt(sd, turn, far) {
  const tv = Math.tan(cam.fov * Math.PI / 360), e = cam.getWorldDirection(koA), pi = Math.asin(THREE.MathUtils.clamp(e.y, -1, 1)), yw = Math.atan2(e.x, e.z) - turn, lim = mobile ? .42 : .60, dn = Math.atan(tv * lim) - pi;
  const D = THREE.MathUtils.clamp(dn > .05 ? cam.position.y / Math.tan(dn) : 99, mobile ? 3.0 : 2.8, far), sx = innerHeight < 480 && innerWidth > innerHeight ? (sd > 0 ? -.07 : -.24) : sd * (mobile ? .50 : .30), a = yw - Math.atan(sx * tv * cam.aspect * Math.max(.4, Math.cos(pi) - cam.position.y / D * Math.sin(pi)));   /* 見上げると下のほうは横に広がるので、その分だけ内へ */
  return koPlace(cam.position.x + Math.sin(a) * D, cam.position.z + Math.cos(a) * D);
}
const kakure = v => [-10, 12, 34, 56].some(o => [-14, 14].some(s => { const el = document.elementFromPoint((v.x * .5 + .5) * innerWidth + s, (.5 - v.y * .5) * innerHeight - o); return el && el !== cv; }));   /* 足もとの点から上が、字やボタンの後ろか */
function aoiSpot(it) {                                         // 書の脇（紙の原本と反対の側）
  const vx = it.x - P.x, vz = it.z - P.z, l = Math.hypot(vx, vz) || 1, lx = -vz / l, lz = vx / l, pp = paperOf(it); let side = it.i % 2 ? 1 : -1;
  if (pp) side = ((pp.wx - it.x) * lx + (pp.wz - it.z) * lz) > 0 ? -1 : 1;
  /* 壁ぎわでは、立つ所が画面の外へ押し出されることがある。見えている所が見つかるまで、反対側・内側・手前の順に探す */
  const v = new THREE.Vector3(); let best = null, bd = 9; for (const fr of [Math.max(3.4, l + .6), 3.2]) for (const k of [side, -side, side * .6, -side * .6]) { const [x, z] = koAt(k, 0, fr); v.set(x, 0, z).project(cam); const d = v.z > 1 ? 8 : (kakure(v) ? 1 : 0) + Math.max(0, Math.abs(v.x) - .7) + Math.max(0, -(mobile ? .46 : .66) - v.y) * 2; if (d < bd) { bd = d; best = [x, z]; } if (d <= 0) return new THREE.Vector3(x, 0, z); }
  return new THREE.Vector3(best[0], 0, best[1]);
}
const paperStop = { paper: true, x: -HALF + 1.0, z: PAPER.z, i: 9, w: null, sho: { width: 3.4, group: { position: { y: 2.6 } } } };
function aoiTick(dt) {
  if (!AO.ready) return;
  const M = AO.M, f = fwd(P.yaw);
  let tgt = null, td = 1e9; paperStop.w = paperW;
  if (focus && focus.paper && Math.hypot(paperStop.x - P.x, paperStop.z - P.z) < 8) tgt = paperStop;
  else if (focus && !focus.paper && Math.hypot(focus.x - P.x, focus.z - P.z) < 9) tgt = focus;
  else for (const it of works) { const vx = it.x - P.x, vz = it.z - P.z, d = Math.hypot(vx, vz); if (d < 7.5 && (vx * f.x + vz * f.z) / d > 0.76 && d < td) { td = d; tgt = it; } }
  const cd = cam.getWorldDirection(koA), cy = Math.atan2(cd.x, cd.z), cs = AO.cam && Math.abs(cy - AO.cam[0]) + Math.abs(cd.y - AO.cam[1]) < .004 ? AO.cs + dt : 0; AO.cam = [cy, cd.y]; AO.cs = cs;   /* 見る向きが落ちついてから、立つ所を決める */
  const gp = AO.goal && cs > .4 ? tmpV.copy(AO.goal).project(cam) : null, off = gp && (Math.abs(gp.x) > .72 || gp.z > 1 || (cs > .6 && !AO.mita && (AO.mita = true) && kakure(gp))); if (cs < .4) AO.mita = false;
  if (tgt && !YUKA.on && P.ey === EYE && cs > .12 && (off || tgt !== AO.for || (AO.from && Math.hypot(P.x - AO.from.x, P.z - AO.from.z) + 3 * Math.abs(cd.y - AO.from.p) + 20 * Math.abs(Math.sin((cy - AO.from.w) / 2)) > .5))) { const sp = aoiSpot(tgt); if (sp) { if (tgt !== AO.for) { AO.said = null; AO.sayT = 99; } AO.for = tgt; AO.goal = sp; AO.from = { x: P.x, z: P.z, p: cd.y, w: cy }; } }
  M.follow(dt, AO.goal.x, AO.goal.z, cam.position, cam, 3.0);
  const it = AO.for, gd = Math.hypot(AO.goal.x - AO.pos.x, AO.goal.z - AO.pos.z);
  if (AO.said !== it) AO.wt = (AO.wt || 0) + dt; else AO.wt = 0;
  if (it && (gd < .4 || AO.wt > 5) && AO.said !== it) { AO.said = it; AO.sayT = -.5; M.lookAt(koA.set(it.x, 2, it.z).clone()); M.speak(); }   /* 着いて、見上げてから言う */
  if (YUKA.sasou > 2 && performance.now() > YUKA.sasou && !P.goal && $('away').hidden && (M.atama(koA), koA).project(cam).z < 1 && document.elementFromPoint((koA.x * .5 + .5) * innerWidth, (.5 - koA.y * .5) * innerHeight) === cv) { YUKA.sasou = 2; M.wave(); hito('さわってみて。床の耳で、聴けるよ。', 6.5); }   /* 一つ聴いたあとに、一度だけ誘う */
  AO.sayT += dt; if (AO.sayT > 6.5 && M.speaking) { M.stopSpeaking(); M.lookAt(null); }
  M.update(dt, cam);
  const H = AO.hito, hn = performance.now(), hl = H && hn < H.end && !document.querySelector('.sheet:not([hidden])') ? (hn > H.at ? H.t : '') : null;
  const line = hl != null ? hl : it && it.w && AO.sayT > 0 && AO.sayT < 6.5 && !document.querySelector('.sheet.on,dialog[open]') && !(it.w.id === 'oto' && it.kickAt) ? KOTO[it.w.id] : null;   /* 「さわるとどんな音がするだろう」は、さわるまで */
  if (line) { M.atama(koA); koA.project(cam); if (FUDA.p && FUDA.t !== line + innerWidth) FUDA.p.style.width = ''; AO.say(koA.z < 1 ? (koA.x * .5 + .5) * innerWidth : -99, (.5 - koA.y * .5) * innerHeight - 4, line); if (koA.z < 1) fudaYoke((koA.x * .5 + .5) * innerWidth, (.5 - koA.y * .5) * innerHeight - 4, line); } else AO.say(-99, 0, '');
}

/* ── 毎こま ── */
const clock = new THREE.Clock(); let acc = 0, started = false;
const minDt = mobile ? 1 / 31 : 0;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function placeCam(t) {
  /* 2026-11-22 着いたあと画面がぴたりと止まって見えた → 歩き終えると揺れを静かに収め、立っているあいだは息のようなごく小さな上下と首の揺らぎを続ける */
  P.amp = P.amp ?? 1; P.idle = P.idle ?? 0; const mv = !!(P.goal || P.keys.size);
  P.amp += ((mv ? 1 : 0) - P.amp) * 0.06; P.idle += ((mv || RM ? 0 : 1) - P.idle) * 0.02;
  const br = P.idle * (0.006 * Math.sin(t * 1.55) + 0.0025 * Math.sin(t * 0.61 + 1.3));
  const bob = Math.sin(P.bob) * 0.018 * P.amp + br, sw = P.idle * (0.006 * Math.sin(t * 0.37) + 0.003 * Math.sin(t * 0.83 + 0.7));
  const ey = P.ey ?? EYE; cam.position.set(P.x, ey + bob, P.z);
  const f = fwd(P.yaw + sw); tmpV.set(P.x + f.x * Math.cos(P.pitch), ey + bob + Math.sin(P.pitch + sw * 0.4), P.z + f.z * Math.cos(P.pitch));
  cam.lookAt(tmpV);
}
/* ── 床の耳 ── 2027-01-03 耳のこびっとに触れると、目の高さが床まで下り、いま聴いていた音が、低い所だけになってもう一度鳴る。音の形と障子の明かりも、その音から立つ。もう一度触れる・歩きだすと、もとの高さと音に戻る
   高い音ほど床や壁の向こうへは届きにくい、というふだんの聞こえ方を、弁一つ（480 Hz より上を弱める）で写した見立て。実測の床の特性ではない */
const YUKA = { on: false, ey: 0.36, pitch: 0, sasou: 0 };
const hito = (t, s = 5) => { AO.hito = { t, at: performance.now() + 350, end: performance.now() + 350 + s * 1000 }; };
function koHit(x, y) {
  if (!AO.ready || !AO.root.visible) return false; const M = AO.M; M.atama(koA); const top = koA.clone().project(cam); if (top.z > 1) return false; koA.y = AO.pos.y; koA.project(cam);
  const X = (top.x * .5 + .5) * innerWidth, a = (.5 - top.y * .5) * innerHeight, b = (.5 - koA.y * .5) * innerHeight, r = Math.max(mobile ? 24 : 16, (b - a) * .42); return Math.abs(x - X) < r && y > Math.min(a - 8, (a + b) / 2 - 24) && y < Math.max(b + 8, (a + b) / 2 + 24);
}
function yukaNi(on, naru = true) {
  if (YUKA.on === on) return; YUKA.on = on; YUKA.sasou = 2; mimiNi(on); window.__oto?.mimi(on); document.body.classList.toggle('yuka', on);
  const O = window.__oto, kotoba = document.body.classList.contains('is-word') && O?.forms.cur?.used, it = kotoba ? null : focus && focus.sho && !focus.paper && Math.hypot(focus.x - P.x, focus.z - P.z) < 10 ? focus : AO.for && AO.for.sho && !AO.for.paper ? AO.for : nearest();
  if (on) { P.goal = P.route = null; P.turn = null; YUKA.pitch = P.pitchGoal ?? P.pitch; const c = kotoba ? O.forms.cur.grp.position : it && it.sho.group.position; if (c) P.pitchGoal = THREE.MathUtils.clamp(Math.atan2(c.y - YUKA.ey, Math.hypot(c.x - P.x, c.z - P.z)) * .62, -.1, .36); } else P.pitchGoal = YUKA.pitch;
  if (naru) if (kotoba) O.mata(); else if (it && it.sho) touchWork({ it, u: it.tapU ?? .5, v: it.tapV ?? .5, side: it.tapS ?? 1 }, 3.2, .8);
  hito(!on ? '高い音が、もどった。うちの床でも、耳をつけてみて。' : '床に耳をつけると、低い音がのこる。', on ? 6 : 6.5);
}
function stepWalk(dt) {
  if (YUKA.on && (P.goal || P.keys.size)) yukaNi(false, false);
  { const t = YUKA.on ? YUKA.ey : EYE; P.ey = P.ey ?? EYE; P.ey += (t - P.ey) * (RM ? 1 : Math.min(1, dt * 5.5)); if (Math.abs(t - P.ey) < .002) P.ey = t; }
  // 体の向きを書のほうへ（次の書へ・目録から）
  if (P.turn != null) { const d = wrap(P.turn - P.yaw); P.yaw += d * Math.min(1, dt * 2.2); if (Math.abs(d) < 0.01) P.turn = null; }
  if (P.pitchGoal != null) { P.pitch += (P.pitchGoal - P.pitch) * Math.min(1, dt * 2.2); if (Math.abs(P.pitchGoal - P.pitch) < 0.005) P.pitchGoal = null; }
  let vx = 0, vz = 0; const f = fwd(P.yaw), k = P.keys;
  if (k.has('arrowup') || k.has('w')) { vx += f.x; vz += f.z; }
  if (k.has('arrowdown') || k.has('s')) { vx -= f.x; vz -= f.z; }
  if (k.has('a')) { vx += f.z; vz -= f.x; } if (k.has('d')) { vx -= f.z; vz += f.x; }
  if (k.has('arrowleft')) P.yaw += dt * 1.4; if (k.has('arrowright')) P.yaw -= dt * 1.4;
  let moving = false;
  if (vx || vz) { const l = Math.hypot(vx, vz); P.goal = null; P.route = null; P.turn = null; [P.x, P.z] = keepOut(P.x + vx / l * SPEED * dt, P.z + vz / l * SPEED * dt); moving = true; lastUser = performance.now(); }
  else if (P.goal) {
    const dx = P.goal.x - P.x, dz = P.goal.z - P.z, l = Math.hypot(dx, dz);
    const next = () => { P.goal = P.route && P.route.length ? P.route.shift() : null; };
    if (l < (P.route && P.route.length ? 0.5 : 0.04)) next();
    else { const s = Math.min(l, SPEED * (P.fast ? 2.4 : 1.2) * dt * Math.min(1, 0.35 + l));   /* 目録・矢印から書の前へは早足で */ const [nx, nz] = keepOut(P.x + dx / l * s, P.z + dz / l * s); if (Math.hypot(nx - P.x, nz - P.z) < s * 0.2) { if (P.fast && P.final && (P.retry = (P.retry || 0) + 1) < 4) { P.x = nx; P.z = nz; route([P.final]); return; } next(); } P.x = nx; P.z = nz; moving = true; }
  }
  if (moving && !RM) P.bob += dt * 7.5;
  /* 2026-11-22 書の前に着いたら、その書が小さく身じろぎして「触れられる」と知らせる（震え・音・端末の振動は出さない） */
  const going = !!P.goal; if (P.wasGoing && !going && focus && focus.sho && !focus.paper) { focus.sho.kickT = Math.max(focus.sho.kickT || 0, RM ? 0.25 : 0.8); } P.wasGoing = going;
}
/* 2026-12-23 こまが遅れつづける端末では、部屋を描く細かさだけを少し下げる（字と画面の大きさはそのまま）。下げても速くならないときは、元に戻してそれきりにする */
const PACE = { sum: 0, n: 0, was: 0, end: SHOT };
function pace(d) {
  if (PACE.end || !STARTUP.all || document.hidden || d > .25) { PACE.sum = PACE.n = 0; return; }
  PACE.sum += d; if (++PACE.n < 100) return; const m = PACE.sum / PACE.n; PACE.sum = PACE.n = 0;
  if (PACE.was && m > PACE.was * .93) { dof.setQ(dof.q / .82); PACE.end = true; return; }
  if (m > 1 / 48 && dof.q > .6) { PACE.was = m; dof.setQ(dof.q * .82); } else PACE.was = 0;
}
function frame() {
  requestAnimationFrame(frame);
  const d0 = clock.getDelta(); pace(d0); acc += d0; if (acc < minDt) return; const dt = Math.min(acc, 0.1); acc = 0;
  const t = clock.elapsedTime, now = performance.now();
  stepWalk(dt); placeCam(t); window.__oto?.tick(dt, t);
  if (stepT > 0) { stepT -= dt; stepMark.material.opacity = Math.max(0, Math.min(1, stepT)) * 0.5; }
  const idle = now - lastUser;
  let shakeAmp = 0, closest = null, cd = 1e9;
  for (const it of works) {
    if (!it.sho) continue;
    const s = it.sho, dx = cam.position.x - it.x, dz = cam.position.z - it.z, dist = Math.hypot(dx, dz);
    if (dist < cd) { cd = dist; closest = it; }
    if (!it.pressed && it.hold > 0) { it.hold -= dt; if (it.hold <= 0) s.target = 0; }
    s.update(dt, t);
    s.points.visible = false; if (s.lightPoints) s.lightPoints.visible = false;   // 押したとき障子に散る点は出さない
    if (it.snd) {
      const gn = THREE.MathUtils.clamp((10 - dist) / 6, 0, 1); it.snd.gain(gn * gn);   /* v11 遠い書は鳴らず、近づくと鳴り始める */
      it.snd.near?.(THREE.MathUtils.clamp((5.5 - dist) / 3.5, 0, 1), dt);   /* 書の前では、触れる前から、かすかな息 */
      { const fv = fwd(P.yaw); it.snd.place?.((dx * fv.z - dz * fv.x) / Math.max(0.5, dist), THREE.MathUtils.clamp(dist / 14, 0, 1)); }
      it.snd.hold?.(it.pressed, it.vib || 0); it.snd.update(s.state, dt); s.setLevel(it.snd.level);
    }
    // 無重力：重力と浮力の釣り合いを探るように、周期のそろわない揺らぎ・ふとした沈みと戻り（書ごとに位相をずらす）
    if (!RM) {
      const kk = Math.min(1, s.kickT || 0), lv = it.snd ? it.snd.level : 0, Pp = Math.PI * 2, o = it.i * 2.3;
      const dip = Math.pow(Math.max(0, Math.sin(t * 0.093 + o) * Math.sin(t * 0.141 + 2.0 + o)), 3) * 0.14;
      s.group.position.y = it.y + 0.17 * Math.sin(t * Pp / 6.3 + o) + 0.07 * Math.sin(t * Pp / 3.7 + 1.3 + o) + 0.012 * Math.sin(t * Pp / 1.3 + 0.4) + 0.004 * Math.sin(t * 11.3) * (1 + 3 * lv) - dip - 0.09 * kk * Math.cos(t * 13.0) * kk;
      s.group.rotation.x = 0.045 * Math.sin(t * Pp / 5.3 + o) + 0.012 * Math.sin(t * Pp / 2.3 + 1.0) + 0.025 * kk * Math.sin(t * 17.0);
      s.group.rotation.z = 0.04 * Math.sin(t * Pp / 6.1 + 1.0 + o) + 0.01 * Math.sin(t * Pp / 1.9) + dip * 0.2 + 0.02 * kk * Math.cos(t * 15.0);
    }
    // 見る人のほうへ、ゆっくり向き直る（真横で板の縁だけにならない。表でも裏でも近いほうを向ける）
    const az = Math.atan2(dx, dz), d = wrap(az - it.face), e = it.oneSide || Math.abs(d) <= Math.PI / 2 ? d : wrap(d - Math.PI), lim = it.form === 'floor' ? 1.1 : 0.1,   /* v11c 入口の左右の書も正面へ */   /* v11b 書は見る人の正面へ向き直る（斜めで字が崩れない） */ over = Math.abs(e) - lim;   /* 掛け軸と床は裏を見せない */
    if (over > 0 && dist < 16) it.face += Math.sign(e) * over * Math.min(1, dt * 1.6);
    s.group.rotation.y = (RM ? 0 : Math.sin(t * 0.13 + it.i) * 0.1 + Math.sin(t * 0.41 + 1.0 + it.i) * 0.03) + it.face;
    if (it.form === 'floor') { s.group.position.y = it.y + s.height * 0.5 * Math.sin(0.42) + (RM ? 0 : 0.006 * Math.sin(t * 0.7 + 1.3)); s.group.rotation.x = -Math.PI / 2 + 0.42 + (RM ? 0 : 0.004 * Math.sin(t * 0.5));   /* v11 少し起こして（低い台に寝かせた角度）、立って見ても字に読める */ s.group.rotation.z = 0; s.group.rotation.y = it.face + (RM ? 0 : Math.sin(t * 0.09) * 0.03); }   /* v11 床にひらいた墨だまり：浮かばず、かすかに息をする */
    if (it.w.id === '038' && !RM) { const ph = (t / 1.05) % 1, en = Math.exp(-ph * 9) + 0.6 * Math.exp(-Math.max(0, ph - 0.24) * 10) * (ph > 0.24 ? 1 : 0); s.group.scale.setScalar(1 + 0.012 * en); }   /* v11 いのちの最初の音：拍で満ち引き */
    if (room) { s.setLight(inkLight(dx, dz)); }   /* 見る人の側の斜め上からも光を回す（逆光の切り絵にしない） */
    /* v9 触れたとき：字の形は保ったまま、細かく震える（押しているあいだは震え続け、離すと 1.8 秒で静まる）。崩れ・散り・大きな揺れはしない */
    if (it.vib > 0) { if (!it.pressed) it.vib = Math.max(0, it.vib - dt / (it.vibT || 1.8)); }
    { const w = (it.vib || 0) * (RM ? 0.3 : 1), j = 0.011 * w * w;
      s.group.position.x = it.x + j * (Math.sin(t * 83.0 + it.i) + 0.5 * Math.sin(t * 131.0)); s.group.position.z = it.z + j * Math.sin(t * 67.0 + 2.1);
      if (RM) s.group.position.y = it.y; s.group.position.y += j * Math.sin(t * 71.0 + 1.3);
      if (!RM) s.group.rotation.z += 0.005 * w * w * Math.sin(t * 59.0); if (w > 0) s.kickT = Math.max(s.kickT || 0, 0.6 * w); }
  }
  // さわらないあいだも、近い書はときどき墨が湧く（LIVE）
  /* v9 さわらないあいだに墨が湧く（ほどける）のはやめた＝字の形のまま浮かぶ */
  for (const it of works) {
    if (!it.live || !it.sho) continue;
    const near = it === closest || (it.kickAt && now - it.kickAt < 4000);
    const amp = it.live.update(t, dt, it.snd ? it.snd.level : 0, Math.min(1, Math.max(it.sho.kickT || 0, it.vib || 0)), near && it.snd && it.snd.running ? it.snd.wave() : null, near ? room && room.group : null, cam);
    if (near) shakeAmp = Math.max(shakeAmp, amp);
    if (it.snd && it.vib > 0.15) pulse(now, it.vib * 0.7, it.pressed);   /* 震えているあいだ、端末も細かく震える */
  }
  if (room) room.update(t);
  aoiTick(dt); if (room && AO.ready) room.lightFor(AO.pos.x, AO.pos.z);
  if (shake) {   /* v11 触れた所の形で、画面が震える（とめ＝縦に一度・はらい＝横へ流れて静まる・起筆／送筆＝小さく） */
    shake.t += dt; const T = shake.t, A = shake.a; let ox = 0, oy = 0;
    if (shake.kind === 'tome') oy = -A * Math.exp(-T * 22) * Math.sin(T * 95);
    else if (shake.kind === 'harai') ox = A * Math.exp(-T * 2.6) * Math.sin(T * 13);
    else { ox = A * 0.6 * Math.exp(-T * 9) * Math.sin(T * 47); oy = A * 0.5 * Math.exp(-T * 9) * Math.cos(T * 41); }
    cam.position.x += ox * Math.cos(P.yaw); cam.position.z -= ox * Math.sin(P.yaw); cam.position.y += oy; if (T > 2.2) shake = null;
  }
  if (shakeAmp > 0) cam.position.add(tmpV.set(Math.sin(t * 71) * shakeAmp * 0.4, Math.cos(t * 67) * shakeAmp * 0.4, 0));
  mirror(dt); dof.render(scene, cam, focusDist());
  if (!started) { started = true; window.MLLoader?.done(); POST.live = true; for (const [a, k, l] of takePending()) { if (a === 'stop') goStop(k); else if (a === 'tap') { const f = () => { wake(); touchAt(k, l, 3.2); }; window.__oto ? f() : (POST.q ||= []).push(f); } else $(a).click(); } window.__shoReady = performance.now(); setTimeout(() => prewarmSnd(), 1200); Promise.all([later(), hiRes(works.find(it => it.sho)).then(() => 0, () => 0)]).then(() => { STARTUP.room = performance.now(); requestAnimationFrame(() => requestAnimationFrame(posterOff)); return loadAoi(); }).then(prepRest).then(hiAll).then(() => { STARTUP.all = performance.now(); }); }
}
const POST = { live: false }; addEventListener('pointerdown', e => { if (POST.live && e.target === cv) posterOff(); }, true);   /* 2026-12-15 最初の画（写真）は、質感のそろった同じ広間が描けてから静かに入れかえる。先に触れられたらすぐ 3D に */
// 床と墨に、近い書の形と、鳴っている音の光を映す（room.js の床・kit/sho3d.js の墨）
const mirM = new THREE.Matrix4(), mirS = new THREE.Matrix4(), LT = [], MW = [null, null, null];
function mirror(dt) {
  const f = fwd(P.yaw), L = works.filter(it => it.sho && it.form !== 'floor').map(it => { const dx = it.x - cam.position.x, dz = it.z - cam.position.z, d = Math.hypot(dx, dz); return { it, s: d - 3 * (dx * f.x + dz * f.z) / (d || 1), d }; }).filter(o => o.d < 15).sort((a, b) => a.s - b.s).slice(0, 3).map(o => o.it);
  ['x', 'y', 'z'].forEach((k, i) => {   // 三つの枠：入れかわるときは、いったん薄れてから
    const w = FLOOR_U.uWw.value; if (MW[i] && L.includes(MW[i])) w[k] = Math.min(1, w[k] + dt * 1.6); else { w[k] = Math.max(0, w[k] - dt * 2.4); if (w[k] <= 0) MW[i] = L.find(it => !MW.includes(it)) || null; }
    const it = MW[i]; if (!it) { w[k] = 0; return; } const s = it.sho; s.group.updateMatrixWorld();
    FLOOR_U.uWk.value[i].copy(mirM.copy(s.group.matrixWorld).invert().premultiply(mirS.set(1 / s.width, 0, 0, .5, 0, 1 / s.height, 0, .5, 0, 0, 1, 0, 0, 0, 0, 1)));
    const t = s.map2 || (s.subs && it.flatTex) || null; if (t) { FLOOR_U['uW' + i].value = t; FLOOR_U.uWl.value[k] = Math.max(0, Math.log2(t.image.width / 420)); } else if (it.map && !it.flatTex) { const n = new THREE.DataTexture(it.map.data, it.map.w, it.map.h, THREE.RGBAFormat); n.magFilter = THREE.LinearFilter; n.minFilter = THREE.LinearFilter; n.needsUpdate = true; it.flatTex = n; } });
  { const u = FLOOR_U.uAo.value, on = AO.ready && AO.root?.visible ? 1 : 0; if (on) { u.x = AO.root.position.x; u.y = AO.root.position.z; } u.z += (on - u.z) * Math.min(1, dt * 6); u.w = AOI_H; }   /* 碧の足もとの陰と、板への映り */
  const O = window.__oto; O ? O.lights(LT) : (LT.length = 0);
  for (let i = 0; i < 4; i++) { const l = LT[i], c = FLOOR_U.uGc.value[i]; if (!l) { c.multiplyScalar(.9); continue; } FLOOR_U.uGp.value[i].set(l.p.x, l.p.y, l.p.z, l.r); const m = (l.c.r + l.c.g + l.c.b) / 3; c.set((l.c.r + m) * .5 * l.k, (l.c.g + m) * .5 * l.k, (l.c.b + m) * .5 * l.k); }
  for (const it of works) { if (!it.sho || !it.sho.setBack) continue; it.sho.far(Math.hypot(cam.position.x - it.x, cam.position.z - it.z)); }
}
function posterOff() { const p = $('poster'); if (!p || !POST.live || p.classList.contains('off')) return; p.classList.add('off'); setTimeout(() => p.remove(), 600); }   /* 12-15 最初のこまが描けたら、同じ画の写真（boot の間に出していた）を消す */
function focusDist() {
  { const O = window.__oto, f = O && O.forms.cur; if (f && f.used && document.body.classList.contains('is-word')) { const d = tmpV.copy(f.grp.position).sub(cam.position), l = d.length(); cam.getWorldDirection(rc.ray.direction); if (d.normalize().angleTo(rc.ray.direction) < .6) return Math.max(l, 3.4); } }   /* 2026-12-15 いま立っている音の形にピントを */                                         // 画面の中央に見えている書の距離（無ければ近い書）
  rc.setFromCamera(ndc.set(0, 0), cam); let best = 1e9;
  if (AO.ready && AO.root && AO.fade > 0.3) { const d = tmpV.set(AO.root.position.x, AO.root.position.y + AOI_H * 0.88, AO.root.position.z).sub(cam.position), l = d.length();   /* 2026-11-21 碧が近く・視野の中ほどにいるときは碧の顔に合わせる（書に合わせたままだと、近くの碧の顔がぼけて目が白くとんで見えた） */
    if (l < 2.6 && d.normalize().angleTo(rc.ray.direction) < 0.3) return l; }   /* 2026-11-22 スマホで碧は約 4.8m 先・中央から右に立ち、書に焦点が合って碧の顔がぼけ「目も口もない」ように見えた → 6m・0.6 まで碧に合わせる */
  for (const it of works) { if (!it.sho) continue; const d = tmpV.set(it.x, it.sho.group.position.y, it.z).sub(cam.position), along = d.dot(rc.ray.direction); if (along <= 0) continue; const off = Math.sqrt(Math.max(0, d.lengthSq() - along * along)); if (off < it.sho.width * 0.6 && along < best) best = along; }
  if (best < 1e9) return best;
  let bv = 1e9; const half = THREE.MathUtils.degToRad(cam.fov / 2) * Math.max(1, cam.aspect) * 0.9;   // 中央に無ければ、視野の中でいちばん近い書
  for (const it of works) { const d = tmpV.set(it.x, Y_C, it.z).sub(cam.position), l = d.length(); if (d.normalize().angleTo(rc.ray.direction) < half && l < bv) bv = l; }
  if (bv < 1e9) return bv; const n = nearest(); return n ? Math.hypot(n.x - cam.position.x, n.z - cam.position.z) : 6;
}

if (SHOT) {                                                    // 静止画：?shot=1&x=0&z=8.2&yaw=0&pitch=0.1&t=6&hit=027&u=0.5&v=0.5&pl=0.8
  const T = +(q.get('t') ?? 6);
  P.x = +(q.get('x') ?? SPAWN.x); P.z = +(q.get('z') ?? SPAWN.z); P.yaw = +(q.get('yaw') ?? SPAWN.yaw); P.pitch = +(q.get('pitch') ?? SPAWN.pitch);
  $('poster')?.remove(); await later(); await Promise.all(works.map(hiRes));
  const hit = works.find(it => it.w.id === q.get('hit'));
  if (q.get('face') !== '0') for (const it of works) { const az = Math.atan2(P.x - it.x, P.z - it.z), d = wrap(az - it.face), e = it.oneSide || Math.abs(d) <= Math.PI / 2 ? d : wrap(d - Math.PI), over = Math.abs(e) - 0.28; if (over > 0) it.face += Math.sign(e) * over; it.sho.group.rotation.y = it.face; }
  for (const it of works) { it.sho.target = it === hit ? +(q.get('u') ?? 0.6) : 0; for (let i = 0; i < T * 30; i++) it.sho.update(1 / 30, i / 30); it.sho.points.visible = false; if (it.sho.lightPoints) it.sho.lightPoints.visible = false; it.sho.group.updateMatrixWorld(true); }
  for (const it of works) { it.sho.setLight(inkLight(P.x - it.x, P.z - it.z)); }
  placeCam(T); room.update(T);
  if (hit) {
    setFocus(hit);
    if (q.get('pl')) { hit.sho.kick(0, new THREE.Vector2(+(q.get('pu') ?? 0.5), +(q.get('pv') ?? 0.5)), 1); hit.sho.pull = hit.sho.pullTarget = +q.get('pl'); hit.sho.pullV = 0; hit.sho.update(1e-4, T); }
    hit.sho.kickT = +(q.get('k') ?? 0.5);
    if (q.get('ba')) { hit.sho.burst(new THREE.Vector2(+(q.get('pu') ?? 0.5), +(q.get('pv') ?? 0.5)), 1); hit.sho.burstA = +q.get('ba'); hit.sho.update(1e-4, T); }
  }
  for (const it of works) if (it.live) it.live.update(T, 1 / 60, it === hit ? +(q.get('lv') ?? 0.4) : 0.05, it === hit ? it.sho.kickT : 0, null, null, cam);
  if (q.get('paper')) setFocus(stops[stops.length - 1]);
  await new Promise(r => setTimeout(r, 300));
  const still = () => { dof.render(scene, cam, focusDist()); requestAnimationFrame(still); }; still();
  window.MLLoader?.done(); window.__shotReady = true;
} else { try { await Promise.race([dof.warm(scene, cam), new Promise(r => setTimeout(r, 700))]); } catch (e) { } frame(); }   /* 12-15 描き方を並べて組んでから最初のこまを描く（組み終わらなくても 0.7 秒で描きはじめる） */
window.__sho = { works, P, scene, R, dof, FLOOR_U, INK, PACE, goStop, pick, focusDist }; window.__cam = cam;
window.__closeSheets = closeSheets;
import('./oto/words.js?v=0103b').then(m => { const O = window.__oto = m.initWords({ scene, cam, P, works, mobile, RM, HALF, START, keepOut, soundOk: () => soundOn, warm: warmIn, cap: setCap, sing: (b, p, k) => room && room.sing(b, p, k, cam), onWord: f => { if (!YUKA.sasou) YUKA.sasou = performance.now() + 8000; focus = null; stopK = -1; AO.for = null; lastUser = performance.now(); stops.forEach(s => s.btn.setAttribute('aria-current', 'false')); if (AO.M) { AO.M.lookAt(f.grp.position.clone()); clearTimeout(AO.lk); AO.lk = setTimeout(() => AO.M.lookAt(null), 9000); } } }); O.mimi(YUKA.on); O.forms.avoid = () => AO.ready && AO.root ? AO.pos : null; for (const a of POST.q || []) a(); }).catch(e => console.warn('oto', e));
