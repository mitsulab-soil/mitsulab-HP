// 書の地図（R＝墨の形・G＝厚み・B＝筆の向き）を、画面と別の場所（Worker）で解いて、下から上へ並べかえる。© mitsulab. All rights reserved.
// 中身は sho3d.js の loadShoMap と同じ計算（値も同じ）。見回しているあいだに画面が止まらないように、2026-12-25 に分けた。
function orderAt(u, v) {
  const sweep = 0.62 * u + 0.38 * (1 - v);
  const n = 0.5 + 0.25 * Math.sin(u * 9.1 + v * 3.7) * Math.cos(v * 7.3 - u * 2.1) + 0.25 * Math.sin(u * 23.0 + v * 19.0);
  return Math.min(1, Math.max(0, 0.7 * sweep + 0.3 * n));
}
onmessage = async e => {
  const { id, url, one } = e.data;
  try {
    const r = await fetch(url); if (!r.ok) throw new Error('読めない ' + r.status);
    const bm = await createImageBitmap(await r.blob()), w = bm.width, h = bm.height;
    const cx = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); cx.drawImage(bm, 0, 0); bm.close();
    const src = cx.getImageData(0, 0, w, h).data;
    if (one) { const r1 = new Uint8Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0, j = (h - 1 - y) * w * 4; x < w; x++, j += 4) r1[i++] = src[j]; postMessage({ id, w, h, data: r1 }, [r1.buffer]); return; }   // 墨の濃さ（かすれ・擦れ）の画は、使う 1 色だけを返す
    const data = new Uint8Array(w * h * 4), bw = (w >> 3) + 1, blk = new Uint8Array(bw * ((h >> 3) + 1));
    for (let y = 0; y < h; y++) {
      const sy = h - 1 - y;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, j = (sy * w + x) * 4, g = data[i] = src[j];
        if (g > 8) { const b = (y >> 3) * bw + (x >> 3); if (g > blk[b]) blk[b] = g; }
        data[i + 1] = src[j + 1]; data[i + 2] = src[j + 2]; data[i + 3] = Math.round(255 * orderAt(x / w, y / h));
      }
    }
    postMessage({ id, w, h, data, blk, bw }, [data.buffer, blk.buffer]);
  } catch (err) { postMessage({ id, err: String(err) }); }
};
