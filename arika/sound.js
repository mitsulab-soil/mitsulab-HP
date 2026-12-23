/* 音のありか ── 立体音響の本体。3D の場面と同じ座標（m・右手系・y 上・正面 −z）をそのまま使う。
   空気の中：音源 → 距離の減衰 → 空気の吸収 → HRTF（ブラウザ内蔵の PannerNode）＋ 森の残響
   水の中　：頭と水の硬さが近いので左右の音量差はほとんど消え、時間差も音速の比（約 1/4.3）に縮む。空気の音は水面でほぼはね返る
   AudioContext と OfflineAudioContext の両方で動く（_dev の測定は同じコードを書き出して測る） */
export const C_AIR = 340, C_WATER = 1480, HEAD = .0875;
export const FILES = ["ogawa", "suzumushi", "konoha", "kasakasa", "shika", "kane", "koi", "donguri"];

const db = d => Math.pow(10, d / 20), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// 継ぎ目の聞こえないループ：終わりの 0.6 秒を頭に重ねる
function seamless(ctx, buf, x = .6) {
  const sr = buf.sampleRate, n = Math.floor(x * sr), L = buf.length - n; if (L < n * 2) return buf;
  const out = ctx.createBuffer(1, L, sr), a = buf.getChannelData(0), o = out.getChannelData(0);
  for (let i = 0; i < L; i++) { if (i < n) { const t = i / n; o[i] = a[i] * Math.sqrt(t) + a[L + i] * Math.sqrt(1 - t); } else o[i] = a[i]; }
  return out;
}
// 森の残響：枝葉と幹で散る、短く暗い響き（左右は別の乱れ）
function forestIR(ctx, sec = 1.5) {
  const sr = ctx.sampleRate, b = ctx.createBuffer(2, sec * sr, sr);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0, s = 11 + c * 97; for (let i = 0; i < d.length; i++) { const t = i / sr; s = (s * 16807) % 2147483647; const w = s / 1073741823.5 - 1; const k = .55 * Math.exp(-t * 2.2) + .05; lp += (w - lp) * k; d[i] = lp * Math.exp(-t * 4.6) * Math.min(1, t / .012); } }
  let e = 0; const d = b.getChannelData(0); for (const v of d) e += v * v; const g = 1 / Math.sqrt(e); for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] *= g; }
  return b;
}
// 蚊の羽音（合成）：基音およそ 480 Hz と倍音。高さがわずかに揺れる
function mosquito(ctx, sec = 6) {
  const sr = ctx.sampleRate, b = ctx.createBuffer(1, sec * sr, sr), d = b.getChannelData(0); let ph = 0;
  for (let i = 0; i < d.length; i++) { const t = i / sr, k = 2 * Math.PI / sec; const f = 480 + 14 * Math.sin(k * 5 * t) + 7 * Math.sin(k * 23 * t); ph += 2 * Math.PI * f / sr; const am = .85 + .15 * Math.sin(k * 41 * t);
    d[i] = am * .16 * (Math.sin(ph) + .55 * Math.sin(2 * ph + .4) + .34 * Math.sin(3 * ph + 1.1) + .2 * Math.sin(4 * ph) + .1 * Math.sin(5 * ph)); }
  return b;
}

// 押す前に済ませておく準備（どの AudioContext でも使える形）
export function prepare(ctx, buf) { buf.ka = mosquito(ctx); for (const n of ["ogawa", "suzumushi", "konoha", "kasakasa"]) buf[n] = seamless(ctx, buf[n]); }

// HRTF の表は最初に使うときに読み込まれる。押す前に一度だけ空で動かしておく
export async function warm() { for (const sr of [48000, 44100]) { const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 256, sr), p = c.createPanner(); p.panningModel = "HRTF"; c.createBufferSource().connect(p).connect(c.destination); IRS[sr] = forestIR(c); try { await c.startRendering(); } catch {} } }
const IRS = {};

export class Sound {
  constructor(ctx) {
    this.ctx = ctx; this.src = new Map(); this.water = 0; this.body = "hito";
    const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
    this.master = g(0); this.air = g(1); this.wet = g(1); this.under = g(0);
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2;   // 急な大きな音を抑える
    this.rev = ctx.createConvolver(); this.rev.normalize = false; this.rev.buffer = IRS[ctx.sampleRate] || forestIR(ctx);
    this.rev.connect(this.wet).connect(this.air); this.air.connect(this.master); this.under.connect(this.master); this.master.connect(lim).connect(ctx.destination);
    this.pos = [0, 0, 0]; this.fwd = [0, 0, -1]; this.up = [0, 1, 0];
  }

  // 音源を置く。gain＝1 m での大きさ（近づいても頭打ちにならない大きさに）、ref＝減衰の始まる距離、inWater＝水の中で生まれる音、sea＝水の中で聴くときの強さの直し
  add(id, { gain = 1, ref = 1, roll = 1, send = .25, inWater = 0, sea = 1 } = {}) {
    const c = this.ctx, s = { id, gain, inWater, sea, send, pos: [0, 0, -1], level: 1, focus: 1 };
    s.in = c.createGain(); s.vol = c.createGain(); s.vol.gain.value = gain; s.abs = c.createBiquadFilter(); s.abs.type = "lowpass"; s.abs.frequency.value = 18000; s.abs.Q.value = .5;
    s.pan = c.createPanner(); s.pan.panningModel = "HRTF"; s.pan.distanceModel = "inverse"; s.pan.refDistance = ref; s.pan.rolloffFactor = roll; s.pan.maxDistance = 400;
    s.snd = c.createGain(); s.snd.gain.value = 0;
    s.in.connect(s.vol).connect(s.abs); s.abs.connect(s.pan).connect(this.air); s.abs.connect(s.snd).connect(this.rev);
    s.wlp = c.createBiquadFilter(); s.wlp.type = "lowpass"; s.wlp.frequency.value = 2600; s.wg = c.createGain(); s.wg.gain.value = 0;
    s.dl = c.createDelay(.01); s.dr = c.createDelay(.01); s.dl.delayTime.value = s.dr.delayTime.value = .002; const m = c.createChannelMerger(2);
    s.vol.connect(s.wlp).connect(s.wg); s.wg.connect(s.dl).connect(m, 0, 0); s.wg.connect(s.dr).connect(m, 0, 1); m.connect(this.under);
    // A filtered early reflection from the opposite bank, separate from the diffuse tail.
    if(send>0){
      s.echo=c.createDelay(.13);s.wall=c.createBiquadFilter();s.wall.frequency.value=3300;
      s.refGain=c.createGain();s.refGain.gain.value=0;s.reflect=c.createStereoPanner();
      s.abs.connect(s.wall).connect(s.echo).connect(s.refGain).connect(s.reflect).connect(this.air);
    }
    this.src.set(id, s); return s;
  }
  loop(id, name, offset = 0, rate = 1) { const n = this.ctx.createBufferSource(); n.buffer = this.buf[name]; n.loop = true; n.playbackRate.value = rate; n.connect(this.src.get(id).in); n.start(0, offset % n.buffer.duration); return n; }
  once(id, name, { when = 0, rate = 1, gain = 1, offset = 0, dur } = {}) {
    const c = this.ctx, n = c.createBufferSource(), g = c.createGain(), t = c.currentTime + when; n.buffer = this.buf[name]; n.playbackRate.value = rate;
    const len = dur ?? n.buffer.duration / rate - offset, f = Math.min(.03, len / 4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(f, .004)); g.gain.setValueAtTime(gain, t + len - f); g.gain.linearRampToValueAtTime(0, t + len);
    n.connect(g).connect(this.src.get(id).in); n.start(t, offset, len * rate + .05); n.onended = () => { n.disconnect(); g.disconnect(); }; return len;
  }
  set(p, v, tc = .03) { if (this.instant) { p.cancelScheduledValues(0); p.value = v; } else p.setTargetAtTime(v, this.ctx.currentTime, tc); }
  place(id, x, y, z) { const s = this.src.get(id); s.pos = [x, y, z]; const p = s.pan; if (p.positionX) { this.set(p.positionX, x); this.set(p.positionY, y); this.set(p.positionZ, z); } else p.setPosition(x, y, z); }
  listen(pos, fwd, up) {
    this.pos = pos; this.fwd = fwd; this.up = up; const L = this.ctx.listener;
    if (L.forwardX) { const S = (k, v) => this.set(L[k], v, .012); S("positionX", pos[0]); S("positionY", pos[1]); S("positionZ", pos[2]); S("forwardX", fwd[0]); S("forwardY", fwd[1]); S("forwardZ", fwd[2]); S("upX", up[0]); S("upY", up[1]); S("upZ", up[2]); }
    else { L.setPosition(...pos); L.setOrientation(...fwd, ...up); }
  }
  // 頭から見た音源：az＝右が正（ラジアン）・el＝上が正・d＝距離
  rel(id) {
    const s = this.src.get(id), a = [0, 1, 2].map(i => s.pos[i] - this.pos[i]), f = this.fwd, u = this.up, r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], d = Math.max(.05, Math.hypot(...a)), X = dot(a, r) / d, Y = dot(a, u) / d, Z = dot(a, f) / d;
    return { d, az: Math.atan2(X, Z), el: Math.asin(clamp(Y, -1, 1)), side: X, front: Z, angle: Math.acos(clamp(Z, -1, 1)) };
  }
  // 毎こま：距離による空気の吸収・残響の割合・向いた音の強まり・水の中の左右差
  update() {
    for (const s of this.src.values()) {
      const r = this.rel(s.id), foc = s.focus;
      this.set(s.vol.gain, s.gain * s.level * foc, .12);
      this.set(s.abs.frequency, clamp(18000 / (1 + r.d / 15), 900, 18000), .1);          // 遠いほど高い音が先に弱まる
      this.set(s.snd.gain, s.send * .5 / Math.sqrt(1 + r.d / 4), .1);                                // 残響は距離であまり弱まらない → 遠い音ほど響きの割合が増える
      if(s.echo){
        this.set(s.echo.delayTime,.019+.034*(1-Math.exp(-r.d/11)),.16);
        this.set(s.reflect.pan,-.68*r.side,.036);
        this.set(s.refGain.gain,.23*s.send/(1+r.d*.32),.065);
      }
      const itd = HEAD * 2 * r.side / C_WATER; this.set(s.dl.delayTime, .002 + itd / 2, .02); this.set(s.dr.delayTime, .002 - itd / 2, .02);
      this.set(s.wg.gain, (s.inWater ? 1 : db(-30)) * s.sea / Math.max(1, r.d * .55), .1);   // 空気 → 水は、およそ 30 dB 弱まる
    }
  }
  setWater(on) { this.water = on ? 1 : 0; this.set(this.air.gain, on ? 0 : 1, .09); this.set(this.under.gain, on ? 1.5 : 0, .09); }
  volume(v, tc = .1) { this.set(this.master.gain, v, tc); }
}
