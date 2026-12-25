/* カメラの景色で使う：いま目の前の景色を、選んだ目で見る。映像は端末の中だけで使い、送らず、残さない。© mitsulab. All rights reserved.
   温かさ・こだま・名前は、カメラの景色からは起こせないので、色と明るさの目（ひと・ミツバチ・アゲハ・小鳥・犬・ミミズ・カメラ）だけにする。紫外は模式：葉や土はほとんど返さず、青く明るい空はよく返す、とした。花は、あざやかで緑でも空でもない所。足もとは、画の下のほう。 */
export const ASK = {
  hito: 'いま、目の前の景色。下の目を押すと替わる。',
  hachi: '近くの赤い花は、蜂にはどう見えているだろう。',
  chou: 'いちばん鮮やかな花に、チョウは来ているだろうか。',
  tori: '鳥の羽の色は、鳥どうしには、どう見えているだろう。',
  inu: '赤い物を一つ。まわりの緑から、見分けられるだろうか。',
  mimizu: '目を閉じて。まぶたごしに、明るいほうは分かるだろうか。',
  camera: '細かな枝先に、ない色がにじんでいないだろうか。',
};
export function make(X) {
  const { gl, S } = X, B = document.body, x = X.$('arX'); let st = null, src = null, still = 0, T = null, P = null, seq = 0;
  const FS = X.COM + `in vec2 uv; uniform sampler2D C; uniform vec2 k; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){ vec2 q=.5+(uv-.5)*k; vec3 c=texture(C,vec2(q.x,1.-q.y)).rgb; float L=dot(c,vec3(.299,.587,.114)), s=smoothstep(.3,.75,L)*smoothstep(0.,.1,c.b-max(c.r,c.g)*.92), u=s*.8+.03*L;
 vec3 l=lin(c); float gr=clamp((l.g-max(l.r*.9,l.b))/max(lum(l),.02)*2.2,0.,1.), ha=smoothstep(.32,.56,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))*(1.-smoothstep(.15,.5,gr))*(1.-s);   /* あざやかで、緑でも空でもない所を、花とみなす（模式） */
 o0=vec4(c,0.); o1=vec4(mix(.24,.5,smoothstep(.05,.6,uv.y)),.5,.339,0.); o2=vec4(enc(u),ha,0.,s); }`;
  const off = () => { if (st) st.getTracks().forEach(t => t.stop()); st = null; };
  function on(s, one) { src = s; still = one ? 1 : 0; S.kame = 1; B.classList.add('kame'); x.hidden = false; X.rects(); if (!(X.EYES[S.cur].id in ASK)) X.setEye(1); else X.say(S.cur); X.wake(); }
  function stop() { seq++; off(); if (!S.kame) return; S.kame = 0; src = null; B.classList.remove('kame'); x.hidden = true; X.back(); }
  async function pick(f) { if (!f) return; const b = await createImageBitmap(f, { resizeWidth: 1600 }).catch(() => createImageBitmap(f)).catch(() => null); if (b) on(b, 1); }
  async function start() { const n = ++seq; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); if (n !== seq) return off(); const v = document.createElement('video'); v.playsInline = v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = st; await v.play(); on(v); }
    catch (e) { off(); if (n !== seq) return; X.tell(X.kf || 'カメラを開けませんでした。<label>写真を一枚えらぶ<input type="file" accept="image/*" hidden></label>', q => { q.querySelector('input').onchange = ev => pick(ev.target.files[0]); }); } }
  function draw() { const [FB, GT, W, H] = X.out(), w = src.videoWidth || src.width || 0, h = src.videoHeight || src.height || 0; P = P || X.prog(X.VS_F, FS); T = T || X.tex(null); const u = P.use(); X.bind(0, T, u.C);
    if (w && (still ? still === 1 : src.readyState > 1)) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); if (still) still = 2; }
    const a = W / H, b = w ? w / h : a; gl.uniform2f(u.k, a > b ? 1 : a / b, a > b ? b / a : 1); gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); X.draw(X.QUAD); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, GT[i]); gl.generateMipmap(gl.TEXTURE_2D); } }
  x.onclick = stop; addEventListener('pagehide', stop); document.addEventListener('visibilitychange', () => { if (document.hidden && st) stop(); });   // 画面を離れたら、カメラを止める
  return { start, stop, draw, pick };
}
