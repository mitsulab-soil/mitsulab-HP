/* © mitsulab. 世界を聴く。の支度の道具：ほかの景色から移るとき、画面と指を止めずに、裏で組み立てる（2027-01-03） */
// 支度のあいま。ここで一度手をはなし、画面の動きと指を先に通す
export const ma = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
// 次のこままで待つ（開いたあとの仕度を、一こまに一つずつにする）
export const koma = () => new Promise(ok => requestAnimationFrame(() => ok()));
// 式の組み立てが裏で終わるのを待ってから、一つずつ受けとる（終わる前に使うと、そこで止まる。長くても 1.5 秒で先へ進む）
export const shikiMatsu = async r => {
  const gl = r.getContext(), e = gl.getExtension('KHR_parallel_shader_compile'), P = [...(r.info.programs || [])], t = performance.now();
  if (e) while (performance.now() - t < 1500 && P.some(p => p.program && gl.getProgramParameter(p.program, e.COMPLETION_STATUS_KHR) === false)) await new Promise(ok => setTimeout(ok, 8));
  let u = performance.now(); for (const p of P) { if (p.program) p.getUniforms(); if (performance.now() - u > 12) { await ma(); u = performance.now(); } }
};
// 描く装置が、ここまでの仕事を終えるのを、画面を止めずに待つ（長くても 1 秒）
export const kakiowari = gl => new Promise(ok => {
  const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); if (!s) return ok();
  const miru = () => gl.isContextLost() || gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED || performance.now() - t > 1000 ? (gl.deleteSync(s), ok()) : setTimeout(miru, 2); miru();
});
// 大きな画を、横の帯に分けて装置へ渡す（一度に渡すと、そこで止まる）。matsu＝帯のあいまの待ち方
export const hakobu = async (r, t, matsu = ma, obi = 1.6e6) => {
  const i = t.image, w = i?.width, h = i?.height; await matsu(); if (!(w * h > obi * 1.3) || typeof ImageBitmap === 'undefined' || !(i instanceof ImageBitmap)) { r.initTexture(t); return t; }
  const mip = t.generateMipmaps; t.source.dataReady = false; r.initTexture(t); t.source.dataReady = true;   // 先に置き場だけをつくる
  const gl = r.getContext(), p = r.properties.get(t).__webglTexture, f = t.format === 1028 ? gl.RED : gl.RGBA, n = Math.ceil(w * h / obi), d = Math.ceil(h / n);
  for (let y = 0; y < h; y += d) {
    await matsu(); const k = Math.min(d, h - y); r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_2D, p);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, k, f, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
    if (mip && y + k >= h) gl.generateMipmap(gl.TEXTURE_2D);
  }
  return t;
};
