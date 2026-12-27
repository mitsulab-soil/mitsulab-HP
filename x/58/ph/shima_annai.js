/* © mitsulab. 島の全体（shima.html）を歩く時の案内役：こびっとのミミ。形と足の運びは annai.js と同じ。
   walk.js が使う受け口（pos・yaw・drive・faceTo・place・teleport・lookAt・express・update）を持つ */
import * as THREE from "three";
import { kumu, Ko, RT, ayumi, koe } from "./annai.js?v=1228a";
const TAU = Math.PI * 2, wr = a => a - TAU * Math.round(a / TAU), RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const SE = .45;   /* 背およそ 45 cm（粒ひとつ 17.8 mm） */
const U = .0178;
let K = null; const pv = new THREE.Vector3();
export async function tsukuru({ groundAt }) {
  const D = await kumu();
  /* 面の表と裏を、点の持つ向きにそろえる（annai.js は両面を描くので、向きがそろっていない） */
  { const V = D.V, I = D.I = D.I.slice(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 9, b = I[i + 1] * 9, c = I[i + 2] * 9, u = [0, 1, 2].map(k => V[b + k] - V[a + k]), v = [0, 1, 2].map(k => V[c + k] - V[a + k]); if ((u[1] * v[2] - u[2] * v[1]) * V[a + 3] + (u[2] * v[0] - u[0] * v[2]) * V[a + 4] + (u[0] * v[1] - u[1] * v[0]) * V[a + 5] < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } }
  const ib = new THREE.InterleavedBuffer(D.V, 9), idx = new THREE.BufferAttribute(D.I, 1);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0 });
  /* 粒の角：半分の升ごとに面の向きを丸め、升の境に細いみぞ。遠くて升が画素より細かい時は消す */
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 kA,kN;varying mat3 kM;").replace("#include <begin_vertex>", "#include <begin_vertex>\nkA=position;kN=normal;kM=normalMatrix;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 kA,kN;varying mat3 kM;float kh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{vec3 p=kA*2.,f=fract(p+1e-4)-.5,w=fwidth(p);float na=1.-smoothstep(.22,.62,max(w.x,max(w.y,w.z)));vec3 e=smoothstep(.30,.5,abs(f))*sign(f)*(1.-abs(kN)),m=abs(f)*(1.-abs(kN));normal=normalize(kM*normalize(kN+e*.75*na));diffuseColor.rgb*=(1.+(kh(floor(p-kN*.5)+.5)-.5)*.16)*(1.-.30*smoothstep(.40,.5,max(m.x,max(m.y,m.z)))*na);}");
  };
  const root = new THREE.Group(), M = {}; root.userData.kobito = 1;
  const parts = [...RT.nk.mimi.L ? Object.keys(D.G).filter(k => k.startsWith("n_mimi_")) : [], "phone"];
  for (const k of parts) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute("normal", new THREE.InterleavedBufferAttribute(ib, 3, 3)); g.setAttribute("color", new THREE.InterleavedBufferAttribute(ib, 3, 6)); g.setIndex(idx); g.setDrawRange(...D.G[k]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    const m = M[k] = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m);
  }
  { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(0,0,0,.72)"); g.addColorStop(.45, "rgba(0,0,0,.30)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const s = new THREE.Mesh(new THREE.PlaneGeometry(.34, .30), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); s.rotation.x = -Math.PI / 2; s.position.y = .012; s.renderOrder = 1; s.name = "kage"; root.add(s); }
  const q = { k: "mimi", u: U, ko: new Ko("mimi"), ph: 0 }, pos = root.position, tmp = new THREE.Vector3(); let nx = 0, nz = 0, v = 0, t = 0, act = "tatsu", at = 0, mae = [0, 0], look = null, ex = 0;
  K ||= koe();
  const A = {
    root, pos, yaw: 0, faceYaw: null, k: 0, get kotoba() { return K; },
    drive(x, z) { nx = x; nz = z; A.faceYaw = null; }, faceTo(y) { A.faceYaw = y; },
    place(x, z, y) { A.teleport(x, z, y); }, teleport(x, z, y) { pos.set(x, groundAt(x, z), z); nx = x; nz = z; mae = [x, z]; v = 0; if (y != null) A.yaw = y; },
    lookAt(p) { look = p ? p.clone() : null; }, express(k, w, s) { if (k === "curious" || k === "thinking") ex = Math.max(ex, s || 2); },
    update(dt, cam) {
      t += dt; const dx = nx - pos.x, dz = nz - pos.z, d = Math.hypot(dx, dz); pos.x = nx; pos.z = nz; const g = groundAt(nx, nz); pos.y += (g - pos.y) * (Math.abs(g - pos.y) > .5 ? 1 : 1 - Math.exp(-dt * 14));
      const v1 = dt > 0 ? d / dt : 0; v += (Math.min(3, v1) - v) * (1 - Math.exp(-dt * 12)); A.k = Math.min(1, v); const go = v > .09;
      if (go && d > 1e-4) A.yaw += wr(Math.atan2(dx, dz) - A.yaw) * (1 - Math.exp(-dt * 9)); else if (!go && A.faceYaw != null) A.yaw += wr(A.faceYaw - A.yaw) * (1 - Math.exp(-dt * 5)); ex = Math.max(0, ex - dt);
      let a = go ? "annai" : ex > 0 ? "kiku" : K.dare ? "tatsu" : RM ? "tatsu" : (t * .08) % 1 < .45 ? "kiku" : (t * .08) % 1 < .8 ? "tatsu" : "bonyari"; if (go) ayumi(q, d / Math.max(dt, 1e-3) * .5 + v * .5, dt); if (a !== act) { act = a; at = t; }
      const p = look || cam.position, lk = go ? 0 : Math.max(-.95, Math.min(.95, wr(Math.atan2(p.x - pos.x, p.z - pos.z) - A.yaw) * .8)); q.ko.pose(dt, act, t - at, q.ph, lk);
      let h = null; for (const [k, m] of q.ko.katati(0, 0, A.yaw, U, 0)) { const o = M[k]; if (!o) continue; o.matrix.set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; if (k === "n_mimi_head") h = o; } M.phone.matrix.copy(h.matrix); M.phone.matrixWorldNeedsUpdate = true;
      if (K.dare) { const s = A.ue(cam); K.oku(s && s[0], s && s[1], performance.now()); }
    },
    /* 頭の真上の、画面での場所。見えていなければ null */
    ue(cam) { if (!root.visible) return null; pv.set(pos.x, pos.y + SE + .03, pos.z).project(cam); return pv.z > 1 || Math.abs(pv.x) > .96 || pv.y < -.95 || pv.y > .6 ? null : [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; },
    iu(s, ms, cam) { const p = A.ue(cam); if (!p) return false; K.iu(A, s, performance.now(), ms, p[0]); return true; }, yame() { K.yame(); }
  };
  return A;
}
