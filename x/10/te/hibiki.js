/* さわれるグローブ：ひびき。録音した「こすれる音」に、計算で作った響きを重ねる。
   音の高さ＝指の腹がのぼり、くだる高さ。長さ＝面の硬さ（硬いものほど、長くひびく）。左右＝画面の中の場所。
   だから、同じ所をなぞると、同じ節になる。なぞっているあいだは、低い音が一つ、指の高さについて上下する（溝の底で、いちばん低い）。目を閉じると、大きくなる。 © 2026 mitsulab. All rights reserved. */
import { clamp } from "./kaku.js?v=1225e";
// 音階（1 オクターブに 5 音。純正の比）
const ON = [1, 9 / 8, 4 / 3, 3 / 2, 16 / 9];
// 音色：t＝長さ（秒）、P＝[高さの比, 大きさ, 消えるまでの秒]、n＝打つ音のざらつき、a＝立ち上がり（秒）、g＝高さのすべり
export const NE = {
  ki: { t: .95, P: [[1, 1, .20], [2.756, .30, .075], [5.404, .10, .03]], n: .10, a: .003 },      // 木の棒（両端が自由な棒の、たわみの振動の比）
  ishi: { t: 2.2, P: [[1, 1, .52], [2.756, .34, .24], [5.404, .13, .09]], n: .05, a: .002 },     // 石
  koke: { t: .6, P: [[1, 1, .13], [2, .10, .06]], n: 0, a: .022 },                              // やわらかい物は、立ち上がりがにぶく、すぐ消える
  ha: { t: .4, P: [[1, 1, .055], [2.41, .42, .030], [4.13, .25, .018]], n: .30, a: .002 },
  suna: { t: .4, P: [[1, 1, .060], [2.2, .22, .030]], n: .22, a: .005 },
  mizu: { t: .5, P: [[1, 1, .070], [2, .06, .03]], n: 0, a: .006, g: .55 },                      // 水の中の泡は、鳴りながら高くなる
};
// 440 Hz の一音を、配列に書く
export function tsukuru(d, sr, k) {
  const { P, n, a, g = 0 } = NE[k], L = d.length; let x = 0, m = 0; for (const [r, v, T] of P) { let ph = 0; for (let i = 0; i < L; i++) { const t = i / sr; ph += 6.283185 * 440 * r * (1 + g * Math.min(1, t / .13)) / sr; d[i] += Math.sin(ph) * v * Math.exp(-t / T); } }
  let s = 7; if (n) for (let i = 0; i < L && i < sr * .05; i++) { s = (s * 16807) % 2147483647; x += ((s / 1073741823 - 1) - x) * .35; d[i] += x * n * 2.4 * Math.exp(-i / sr / .006); }
  for (let i = 0; i < L; i++) { d[i] *= Math.min(1, i / sr / a) * Math.min(1, (L - i) / sr / .03); m = Math.max(m, Math.abs(d[i])); } for (let i = 0; i < L; i++) d[i] /= m; return d;
}
// 面ごと：音色・いちばん低い音（Hz）・音の数・大きさ・かえり目とみなす高さ（幅に対する割合）
export const FU = { juhi: ["ki", 220, 11, .74, .045], koke: ["koke", 165, 9, .46, .045], ishi: ["ishi", 294, 9, .86, .016], ochiba: ["ha", 330, 10, 1.25, .028], mizu: ["ishi", 262, 10, .72, .02], suna: ["suna", 247, 8, 1.1, .026] };
export const takasaHz = (f, x) => { const i = Math.round(clamp(x) * (f[2] - 1)); return f[1] * ON[i % 5] * 2 ** Math.floor(i / 5); };
// のぼり、くだりの、かえり目を見つける（すこしのゆれは数えない）
export class Kaerime {
  constructor() { this.d = 0; this.z = null; this.m = 0; }
  yasumi() { this.z = null; this.d = 0; }
  mi(z, dl) {
    if (this.z === null) { this.z = this.m = z; this.d = 0; return null; } if (!this.d) { if (Math.abs(z - this.z) > dl) { this.d = Math.sign(z - this.z); this.z = z; } return null; }
    if ((z - this.z) * this.d > 0) this.z = z; if ((this.z - z) * this.d < dl) return null; const r = { z: this.z, ue: this.d > 0, h: Math.abs(this.z - this.m) }; this.m = this.z; this.z = z; this.d = -this.d; return r;
  }
}
export class Hibiki {
  constructor(snd) { this.snd = snd; this.B = {}; this.k = new Kaerime(); this.last = 0; this.mi = 0; this.hiroi = [0, 1]; this.id = ""; this.koe = 0; }
  oto(k) { if (!this.B[k]) { const c = this.snd.ctx, sr = c.sampleRate, b = c.createBuffer(1, Math.round(NE[k].t * sr), sr); tsukuru(b.getChannelData(0), sr, k); this.B[k] = b; } return this.B[k]; }
  // 一音。hz＝高さ、vol＝大きさ（0〜1）、pan＝左右（−1〜1）、ato＝何秒あとか
  narasu(k, hz, vol, pan = 0, ato = 0) {
    const s = this.snd; if (!s.ready() || this.koe > 14 || vol < .004) return; const c = s.ctx, t = c.currentTime + .004 + ato, b = c.createBufferSource(), g = c.createGain(); if (!this.de) { this.de = c.createGain(); this.de.gain.value = .085; this.de.connect(s.master); }
    b.buffer = this.oto(k); b.playbackRate.value = hz / 440; g.gain.value = vol; let e = g; if (c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = clamp(pan, -1, 1); g.connect(e); } b.connect(g); e.connect(this.de); this.koe++; b.onended = () => { this.koe--; e.disconnect(); }; b.start(t);
  }
  // 面がかわった：この面の、指の腹の高さの幅
  men(id, noru, S) { this.id = id; this.f = FU[id]; this.k.yasumi(); const z = []; for (let j = -3; j <= 3; j++) for (let i = -9; i <= 9; i++) z.push(noru(S.u + i / 9 * S.haba * .42, S.v + j * 13)); z.sort((a, b) => a - b); this.hiroi = [z[6], z[z.length - 7]]; this.dl = Math.max(.08, (this.hiroi[1] - this.hiroi[0]) * this.f[4]); }
  // 同じ面に触れている、ほかの生きものの足音など（人の耳には届かないほど小さなふるえを、音にしている）
  ikimono(k, pan, v, yami = 0) {
    const g = 1 + .8 * yami, r = Math.random(); if (k === "ashi") this.narasu("ki", 1180 + 320 * r, .15 * v * g, pan); else if (k === "mizu") this.narasu("mizu", 620 + 380 * r, .30 * v * g, pan); else if (k === "ago") this.narasu("ishi", 196, .85 * v * g, pan); else if (k === "tsubu") this.narasu("koke", takasaHz(FU.koke, v) * 2, .22 * g, pan); else if (k === "suna" && this.snd.ready()) for (let i = 0; i < 3; i++) setTimeout(() => this.snd.grain(16, .16 + .2 * Math.random(), 60), 120 + 90 * i + 60 * r);
  }
  // 低く続く音。x＝指の高さ（面の中で 0〜1）、sp＝なぞる速さ、yami＝目を閉じている、ue＝高さの倍（スマホの小さなスピーカーでも聞こえるように、1 オクターブ上げる）
  tsuzuku(on, x, sp, yami, ue = 1) {
    const s = this.snd, h = this.hu; if (!s.ready()) { if (h) h.g.gain.value = 0; return; } if (!on && !h) return; const c = s.ctx, t = c.currentTime;
    if (!h) { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = "triangle"; f.type = "lowpass"; f.frequency.value = 760 * ue; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(s.master); o.start(); this.hu = { o, g }; return; }
    if (on) h.o.frequency.setTargetAtTime(this.f[1] * .75 * ue * 2 ** (.75 * clamp(x, -.1, 1.1)), t, .02); const k = clamp(sp / 36); h.g.gain.setTargetAtTime(on ? .009 * k + yami * (.012 + .026 * k) : 0, t, on ? .04 : .06);
  }
  // 毎コマ。返り＝いま鳴らした音の強さ（空中の形を、いっしょに光らせる）
  ugoku(now, { Y, on, speed, yami, sp: su }) {
    this.mi *= .9; const w = this.hiroi[1] - this.hiroi[0] || 1; this.tsuzuku(!!this.f && on && !Y.mizu, (Y.z - this.hiroi[0]) / w, speed, yami, su ? 2 : 1); if (!this.f || !on) { this.k.yasumi(); return 0; } const pan = Y.nx * .7, sp = clamp(.35 + speed / 150, .35, 1.15) * (1 + .5 * yami);
    if (Y.mizu) { this.k.yasumi(); if (speed > 12 && now - this.last > 130 && Math.random() < speed / 1100) { this.last = now; const v = clamp(.35 + speed / 300) * .7; this.narasu("mizu", 520 + 900 * Math.random() ** 2, v * sp, pan + (Math.random() - .5) * .3); return this.mi = v; } return 0; }
    const e = this.k.mi(Y.z, this.dl); if (!e || now - this.last < 62) return 0; this.last = now; const v = clamp(.30 + 1.3 * e.h / w) * (e.ue ? 1 : .62); this.narasu(this.f[0], takasaHz(this.f, (e.z - this.hiroi[0]) / w), v * this.f[3] * sp, pan); return this.mi = v;
  }
}
