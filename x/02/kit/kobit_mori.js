/* © mitsulab. 森の案内のこびっと（いきものメガネの子）。形と動きは町のこびっと（x/09/ph/kobit/*.bin・kobit_guide.js の Ko）と同じもの。
   1 粒＝1.26 cm・大人の背は約 30 cm。森の草木と同じ材質の式（prep）を通すので、目を替えると、この子も同じ式で変わる。温かさは、足もとの石と同じ（模式）。
   使い方：const k = await makeKobit(T, prep);  k.place(x, z, yaw)／毎こま k.drive(x, z); k.update(dt, camera) */
import { Ko, kotoba } from '../../12/web/kit/kobit_guide.js?v=1228i';
export { kotoba };
const BIN = new URL('../../09/ph/kobit/', import.meta.url).href, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
async function yomu(n) {
  let b; for (let i = 0; ; i++) try { const r = await fetch(BIN + n + '.bin?v=1'); if (!r.ok) throw Error(n); b = await r.arrayBuffer(); break; } catch (e) { if (i > 2) throw e; await new Promise(q => setTimeout(q, 300 << i)); }
  const h = new Uint8Array(b, 0, 2); if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const k = new DataView(b).getUint32(0, true); return { J: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))), b, o: 4 + k };
}
export async function makeKobit(T, prep, kind = 'megane') {
  const { J, b, o: o0 } = await yomu(kind), [s, c] = J.g.ko, V = new DataView(b, o0 + s * 56, c * 56), P = Array.from({ length: 6 }, () => ({ p: [], n: [], c: [], i: [] })), col = new T.Color();
  for (let f = 0; f < c; f++) { const q = P[V.getInt8(f * 56 + 9)]; if (!q) continue; const a = q.p.length / 3;
    for (let k = 0; k < 4; k++) { const o = f * 56 + k * 14; for (let j = 0; j < 3; j++) { q.p.push(V.getInt16(o + j * 2, true) / 100); q.n.push(V.getInt8(o + 6 + j) / 127); } col.setRGB(V.getUint8(o + 10) / 255, V.getUint8(o + 11) / 255, V.getUint8(o + 12) / 255, T.SRGBColorSpace); q.c.push(col.r, col.g, col.b); }
    /* 面の表と裏を、向きに合わせてそろえる */
    const g = i => q.p.slice((a + i) * 3, (a + i) * 3 + 3), A = g(0), B = g(1).map((v, i) => v - A[i]), C = g(2).map((v, i) => v - A[i]), N = q.n.slice(a * 3, a * 3 + 3), ura = (B[1] * C[2] - B[2] * C[1]) * N[0] + (B[2] * C[0] - B[0] * C[2]) * N[1] + (B[0] * C[1] - B[1] * C[0]) * N[2] < 0;
    q.i.push(...(ura ? [a, a + 2, a + 1, a, a + 3, a + 2] : [a, a + 1, a + 2, a, a + 2, a + 3])); }
  const root = new T.Group(), mat = prep(new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 }), { uv: .05, temp: .16, echo: 1, flatEcho: true }); root.name = 'kobit'; mat.name = 'kobit';
  const L = P.map(q => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3)); g.setIndex(q.i); const m = new T.Mesh(g, mat); m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); return m; });
  /* 足もとの、いちばん濃い影（日なたでも日かげでも、足が地面についていると分かる） */
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(10,12,8,.7)'); gr.addColorStop(.45, 'rgba(10,12,8,.36)'); gr.addColorStop(1, 'rgba(10,12,8,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const kage = new T.Mesh(new T.PlaneGeometry(1, 1), prep(new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), { uv: 0, temp: 0, echo: 0 })); kage.rotation.x = -Math.PI / 2; kage.position.y = .012; kage.scale.set(.30, .24, 1); root.add(kage);
  const u = .0126, K = new Ko(J, u * (J.hy + 13)); let vx = 0, vz = 0, px = 0, pz = 0, nx = 0, nz = 0, t = 0, te = 0, ma = 0, look = null, hanasu = 0, yubi = 0;
  const M = { root, K, height: (J.hy + 13) * u, yaw: 0, y: 0,
    place(X, Z, y) { px = nx = X; pz = nz = Z; vx = vz = 0; if (y != null) M.yaw = y; root.position.set(X, M.y, Z); },
    drive(X, Z) { nx = X; nz = Z; }, lookAt(v) { look = v || null; }, wave() { te = 1.9; }, point(v, s = 1.6) { yubi = s; }, speak() { hanasu = 1; }, stopSpeaking() { hanasu = 0; },
    update(dt, cam) { dt = cl(dt, .001, .05); t += dt; const k = 1 - Math.exp(-dt * 14); vx += ((nx - px) / dt - vx) * k; vz += ((nz - pz) / dt - vz) * k; px = nx; pz = nz; root.position.set(px, M.y, pz); const v = Math.hypot(vx, vz), mo = v > .14, tc = Math.atan2(cam.position.x - px, cam.position.z - pz);
      M.yaw += cl(wrap((mo ? Math.atan2(vx, vz) : tc + .28) - M.yaw) * Math.min(1, dt * (mo ? 9 : 5)), -7 * dt, 7 * dt); ma = mo ? 0 : ma + dt; te = mo ? te : te - dt; yubi -= dt;
      K.a = !mo && te > 0 ? 'tefuri' : yubi > 0 ? 'sasu' : ma > 7 && ma % 13 < 3 ? 'miru' : 'tatsu';
      K.look = look && !mo ? cl(wrap(Math.atan2(look.x - px, look.z - pz) - M.yaw) * .8, -1.1, 1.1) : mo ? ((t * .22) % 1 < .3 ? cl(wrap(tc - M.yaw) * .5, -1, 1) : 0) : wrap(tc - M.yaw) * .7;
      K.nod = mo ? 0 : (look ? .12 : -.20) + (hanasu ? .05 * Math.sin(t * 5.2) : 0); K.yaw = M.yaw; K.step(dt, v < .04 ? 0 : v);
      L.forEach((m, i) => { const q = K.M, o = i * 12; m.matrix.set(q[o], q[o + 1], q[o + 2], q[o + 3], q[o + 4], q[o + 5], q[o + 6], q[o + 7], q[o + 8], q[o + 9], q[o + 10], q[o + 11], 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; }); } };
  K.step(.016, 0); return M;
}
