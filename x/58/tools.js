/* © mitsulab. 島のどこでも使える 6 つの道具（2026-12-11 本人「島のどの場所でも道具を試せるようにして」）
   ・道具は画面の下に浮かぶ 3D。押すと碧のところへ飛んで身につき、その場の景色が変わる。もう一度押すと外れる。
   ・見え方は、描いた島の「色」と「奥行き」を一枚の面で受けとり直して作る（場所ごとの仕込みが要らない＝島のどこでも効く）。
   ・形は HP の道具の場面と同じ（/js/tool-shapes.js）。歩きはじめてから読み、手の空いたときに全部を先に組んでおく。
   値の出どころ：ミツバチの色＝紫外・青・緑の三種（Peitsch ほか 1992）／アゲハ＝紫外〜赤・視細胞 6 種（Arikawa 2003）／犬＝二種 429・555 nm（Neitz ほか 1989）
     空の偏光＝向きは太陽のまわりの輪に沿い、太陽から 90° で最も強い（レイリー散乱）／アブラコウモリの声 約 80→45 kHz、時間を 10 倍にのばすと 8→4.5 kHz・音の進みは毎秒 約 34 m
     なめらかな水面は声をよそへはね返す（Greif & Siemers 2010）／ハエは人の約 4 倍の細かさ・オサガメは毎秒 約 15 回（Healy ほか 2013、lens-time.js と同じ）
     地磁気＝近畿のあたりで 西へ約 8°・下へ約 48°（国土地理院 磁気図の概数）／太陽の弧＝北緯 34.4° */
import * as THREE from "three";
import { makeTool, toolEnv, breathe } from "/js/tool-shapes.js?v=d3172e087d";
import { makeLight } from "/js/tool-light.js?v=1213a";
const Q = window.__qw, R = Q.R, S = Q.S, cam = Q.cam, SEA = Q.SEA, W = window.__walk, Z2 = window.__Z2, RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const MOB = innerWidth < 768 || matchMedia("(pointer:coarse)").matches, NAR = () => innerWidth / innerHeight < .8;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = k => k * k * (3 - 2 * k);
const gy = (x, z) => W.groundY ? W.groundY(x, z) : Z2.H(x, z);

/* ---- 道具と、その中の切りかえ */
const T = [
  { id: "see", shape: "glasses", ja: "いきものメガネ", cut: 4, m: [["sight-bee", "ミツバチ"], ["sight-papilio", "アゲハ"], ["sight-dog", "犬"]] },
  { id: "listen", shape: "phones", ja: "ききみみヘッドホン", cut: 4, m: [["hear-bat", "コウモリ"]] },
  { id: "clock", shape: "dial", ja: "ときのダイヤル", cut: 3, m: [["time-fly", "ハエ"], ["time-turtle", "オサガメ"], ["sun-arc", "太陽の道"]] },
  { id: "record", shape: "lantern", ja: "じかんランタン", cut: 3, m: [["dig-strata", "地層"], ["dig-water", "水の道"]] },
  { id: "words", shape: "hat", ja: "なりきりぼうし", cut: 4, m: [["role-child", "子ども"], ["role-painter", "絵師"], ["m-frame", "ことば"]] },
  { id: "feel", shape: "glove", ja: "さわれるグローブ", cut: 4, m: [["touch-ground", "手ざわり"], ["magnet-field", "地磁気"]] }];
const OF = {}; T.forEach(t => t.m.forEach(m => OF[m[0]] = t));
/* 一言：場所ごと（なければ _）。見えたものを言い切らず、一つだけ気づきを置く */
const LINE = {
  "sight-bee": { peek: "まん中だけ、色が違う。誰に届く模様だろう。", forest: "道ばたの白い花を押して、のぞいてみて。", beach: "空の縞は、太陽を囲む輪。雲が隠しても、向きはわかる。", port: "空に、太陽を囲む縞。ミツバチの羅針盤。", town: "庭の花だけが、的になる。", lake: "赤は暗く、空には縞。水辺の花は、どう見える？", _: "赤は暗く沈み、空に、太陽を囲む縞が浮かぶ。" },
  "sight-papilio": { forest: "赤も、紫外も。人より色の幅が広い。", town: "赤い花が、ミツバチの目より先に飛びこむ。", _: "紫外から赤まで。空の青に、もう一色まじる。" },
  "sight-dog": { forest: "緑と赤が、同じ色に寄る。花は、どこへ行った？", beach: "海の青は残り、砂と草が近づく。", _: "青と黄の二色。赤い物が、草にまぎれる。" },
  "hear-bat": { beach: "水は、声をよそへはね返す。海は黙って暗い。", port: "水は黒い。桟橋だけが、声を返す。", lake: "なめらかな水は、声を返さない。だから黒い所が、水。", forest: "葉の一枚ずつが、こだまを返す。", town: "壁が、くっきり返事をする。路地は、黙る。", iwaya: "岩が四方から返す。形は、声でできている。", room: "壁が近い。返事が、すぐ来る。", _: "声が届いた所だけ、形になる。" },
  "time-fly": { beach: "波が、ゆっくりほどける。", port: "波と風が、四分の一の速さに。", forest: "風に飛ぶ葉を、一枚ずつ追える。", _: "風に飛ぶ葉が、止まりそうに見える。" },
  "time-turtle": { _: "見回すと、景色が尾をひく。一秒を、粗く刻む目。" },
  "sun-arc": { _: "高い弧が夏至、低い弧が冬至。影の長さは、どれだけ違う？" },
  "dig-strata": { beach: "波が、砂と貝を交互に置いていった。", port: "桟橋の下は、水と、海の底の砂。", town: "道の下に、埋めた土。その下に、川が運んだ石。", forest: "黒い土は、落ち葉だったもの。", lake: "水辺の下は、枯れた草が積もった泥。", lab: "段丘。ここは昔、川の底だった高さ。", lh: "土は薄い。すぐに、岩。", iwaya: "土は薄い。すぐに、岩。", room: "床の下に、土台の砂利。", _: "上ほど新しい。いちばん下は、どれだけ前？" },
  "dig-water": { port: "水は、線に直角に、海へ。", beach: "雨は、すぐ砂に消える。線の先は、海。", town: "道は、水を流すために少し傾いている。", forest: "谷へ、谷へ。集まる先が、湖と川。", lake: "まわりじゅうから、ここへ集まる。", _: "線は同じ高さ。雨は、線に直角に下る。" },
  "role-child": { beach: "目の高さ 1 m。波が、近い。", town: "目の高さ 1 m。塀の向こうが、見えなくなった。", forest: "目の高さ 1 m。草むらが、森になる。", _: "目の高さ 1 m。足もとが、近くなる。" },
  "role-painter": { beach: "波は、一本の線。残りは、描かない。", forest: "葉を全部は描けない。どの線を残す？", _: "物の名前でなく、線と面を見る。" },
  "m-frame": { beach: "海も、空も、草も、ひとつの名前。「あお」。", forest: "緑に名前がなかったころ。葉も空も「あお」。", _: "色の名が、四つだけだったころ。" },
  "touch-ground": { beach: "さらさらの砂、ひやりとする水。景色を押して。", forest: "幹と葉で、返事が違う。景色を押して。", town: "石と木の壁。景色を押して、くらべて。", port: "木の板と、水。景色を押して。", _: "目で見ていた所を、指で。景色を押して。" },
  "magnet-field": { port: "見えない線が、海をこえて北へ沈む。", _: "見えない線が、北へ、地面へ沈んでいく。" } };
function place() {
  if (W.room) return "room"; const P = Z2 ? Z2.P : {}, d = k => P[k] ? Math.hypot(W.x - P[k][0], W.z - P[k][1]) : 99, A = W.atId && W.atP && Math.hypot(W.x - W.atP.x, W.z - W.atP.z) < 8 ? W.atId : "";
  if (W.onPier && W.onPier(W.x, W.z)) return "port"; if (["iwaya", "lake", "lh", "forest", "beach", "lab"].includes(A)) return A;
  const L = [["port", 9], ["beach", 13], ["lab", 10], ["lh", 11], ["forest", 17], ["town", 17], ["yose", 11], ["museum", 10]]; let b = "", bk = 1; for (const [k, r] of L) { const q = d(k) / r; if (q < bk) { bk = q; b = k; } }
  if (Z2 && Z2.LAKE && Math.hypot(W.x - Z2.LAKE.x, W.z - Z2.LAKE.z) < Math.max(Z2.LAKE.a, Z2.LAKE.b) + 5 && b !== "lab") return "lake";
  return b === "yose" || b === "museum" ? "town" : b || (gy(W.x, W.z) > 9 ? "hill" : "field");
}

/* ---- 画面の文字：道具の名・一言・切りかえだけ */
const nav = document.createElement("nav"); nav.id = "iT"; nav.setAttribute("aria-label", "道具");
const say = document.createElement("div"); say.id = "iS"; say.setAttribute("aria-live", "polite"); say.innerHTML = `<b></b><p></p><div></div>`;
const feel = document.createElement("div"); feel.id = "iF"; feel.setAttribute("aria-hidden", "true");
/* 12-15 押した反応：指・マウスが離れたその時に変える（click を待つと、指では一こまぶん以上おくれる）。続いて届く click は一度だけ捨てる。キーボードと読み上げは click のまま */
let skip = 0; function fast(b, f) { let d = null; b.addEventListener("pointerdown", e => { d = e.isPrimary && !e.button ? [e.clientX, e.clientY] : null; if (d && window.__qwPress) window.__qwPress(); }); b.addEventListener("pointercancel", () => d = null);
  b.addEventListener("pointerup", e => { if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 14) { d = null; return; } d = null; skip = performance.now(); f(); }); b.addEventListener("click", e => { e.stopPropagation(); if (e.detail && performance.now() - skip < 900) { skip = 0; return; } f(); }); }
T.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.dataset.t = t.id; b.setAttribute("aria-label", t.ja); b.setAttribute("aria-pressed", "false"); b.innerHTML = `<span><i>${t.ja.slice(0, t.cut)}</i>${t.ja.slice(t.cut)}</span>`;   /* 12-15 本人：道具は略さず正式名で（狭い帯は二段に） */ fast(b, () => pick(t)); b.onpointerenter = () => t.hv = 1; b.onpointerleave = () => t.hv = 0; t.b = b; nav.appendChild(b); });
const css = document.createElement("style"), K = `-webkit-text-stroke:3px rgba(0,10,14,.72);paint-order:stroke fill;text-shadow:0 1px 3px rgba(0,0,0,.8)`;
css.textContent = `body.walk #iS.on.lens356 b{font-size:clamp(12px,3.2vw,15px);letter-spacing:.015em;line-height:1.25;text-wrap:balance;max-width:100%;overflow-wrap:anywhere}
html body.walk #wTools,html body #wTools,html body.walk #wMore,html body.walk #wTL,html body.walk #wTR{display:none!important}#iT,#iS{display:none;font-family:"Shippori Mincho","Hiragino Mincho ProN",serif;color:#fff8ea}
body.walk #iT{display:flex;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:31;justify-content:center;gap:6px}
#iT button{width:104px;height:104px;padding:0 0 4px;border:0;background:none;color:inherit;font:600 14px/1 inherit;font-family:inherit;display:flex;align-items:flex-end;justify-content:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#iT span{${K};font-weight:600;letter-spacing:.04em;white-space:nowrap;text-align:center;line-height:1.15}#iT span i{display:block;font-style:normal;font-size:.82em;letter-spacing:.06em;margin-bottom:2px}#iT button[aria-pressed=true] span{color:#ffe3aa}#iT button:focus-visible{outline:2px solid #a9eef2;outline-offset:-6px;border-radius:12px}
body.walk #iS.on{display:flex;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 116px);z-index:31;width:min(640px,calc(100vw - 32px));flex-direction:column;align-items:center;gap:2px;pointer-events:none;text-align:center}
#iS b{font-weight:700;font-size:15px;letter-spacing:.1em;color:#ffe3aa;${K}}#iS p{margin:0;font-size:19px;line-height:1.55;font-weight:600;text-wrap:balance;word-break:auto-phrase;${K}}#iS b{white-space:pre-line}#iS div{display:flex;gap:4px;pointer-events:auto;justify-content:center}
#iS button{min-height:44px;min-width:44px;padding:0 14px;border:0;background:none;color:#fff8ea;font:600 16px/1 "Shippori Mincho",serif;cursor:pointer;${K};touch-action:manipulation}#iS button[aria-pressed=true]{color:#ffe3aa;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:7px}#iS button.off{opacity:.85;margin-left:10px}
#iF{position:fixed;z-index:30;left:0;top:0;pointer-events:none;opacity:0;color:#fff8ea;font:700 24px/1 "Shippori Mincho",serif;letter-spacing:.12em;${K}}
body.walk #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 124px)!important}body.walk.iTon #wCard{display:none!important}body.walk.iTon #wSub{display:none!important}body.cs #iT,body.qs #iT,body.cs #iS,body.qs #iS,body:has(#bag.show) #iT,body:has(#bag.show) #iS{display:none!important}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 214px)!important}
@media (max-width:767px){html body.walk #qgBar{top:calc(env(safe-area-inset-top,0px) + 48px)!important;bottom:auto!important}body.walk #iT{left:0;right:0;transform:none;gap:0;bottom:calc(env(safe-area-inset-bottom,0px) + 2px);padding:0 4px}#iT button{flex:1 1 0;width:auto;min-width:0;height:84px;padding-bottom:6px}#iT span{font-size:11.5px;letter-spacing:-.03em}#iT span i{font-size:11px;letter-spacing:0}body.walk #iS.on{bottom:calc(env(safe-area-inset-bottom,0px) + 88px)}#iS p{font-size:16px}#iS b{font-size:13px}#iS button{font-size:15px;padding:0 10px}body.walk #wCard{bottom:calc(env(safe-area-inset-bottom,0px) + 92px)!important}body.walk .qlm{bottom:calc(env(safe-area-inset-bottom,0px) + 186px)!important}}
@media(max-width:359px){
 #iS button{padding-inline:5px}
 #iT button[data-t="listen"]{flex-grow:1.16}
}`;
document.head.appendChild(css); document.body.append(nav, say, feel);

/* ---- 選ぶ */
let cur = null, mode = "none", since = 0, hold = 0, held = false, K1 = 0, plc = "";
let selectionEpoch=0,selectedAt343=0; const last = {};
function pick(t) { W.useTool(cur === t ? "none" : last[t.id] || t.m[0][0]); }
function clearFeelTag(){for(const a of feel.getAnimations?.()||[])a.cancel();feel.textContent=""}
function apply(id) {   /* walk.js の useTool から呼ばれる */
  if (window.__qwHot) window.__qwHot();
  if(mode==="touch-ground"&&id!==mode)clearFeelTag();
  const t = OF[id] || null; mode = t ? id : "none"; if (t !== cur) { since = 0; selectionEpoch++;selectedAt343=performance.now(); resetHeld(); } cur = t; if (t) last[t.id] = id; hold = 0; held = false;
  T.forEach(q => q.b.setAttribute("aria-pressed", String(q === t))); document.body.classList.toggle("iTon", !!t);
  say.classList.toggle("on", !!t); K1 = t ? 1 : 0; window.__tk = id === "time-fly" ? .25 : 1; W.eyeUp = id === "role-child" ? 1 : 0;
  if(!t){
    say.classList.remove('lens356');
    for(const node of say.children)node.textContent='';
    for(const layer of [LB,PL,NL,NA])if(layer)layer.visible=false;
    ME.nm=null;
  }
  if (t) { const compact356=t.shape==='glasses';
    const label356=t.m.find(m=>m[0]===id)?.[1];
    say.children[0].textContent=compact356&&label356?(innerWidth<520?t.ja+' · '+label356+'の目（模式）'+(ZURE[id]?'\n'+ZURE[id]:''):[t.ja,label356+'の目（模式）',ZURE[id]].filter(Boolean).join(' · ')):t.ja;   /* 12-20 採点 P1：色の写しは模式と、道具の名の行で短く示す。スマホは二行に分ける */
    say.classList.toggle('lens356',compact356); plc = ""; line(); const d = say.children[2]; d.textContent = ""; if (t.m.length > 1) t.m.forEach(m => { const b = document.createElement("button"); b.type = "button"; b.textContent = m[1]; b.setAttribute("aria-pressed", String(m[0] === id)); fast(b, () => W.useTool(m[0])); d.appendChild(b); }); const x = document.createElement("button"); x.type = "button"; x.className = "off"; x.textContent = "はずす"; fast(x, () => W.useTool("none")); d.appendChild(x); }
  if(FL){
    FL.visible=false;
    FL.userData.next313=0;
  }
  MK.w=[];MK.t=-Infinity;
  LENS.set(mode); U.uAD.value = mode === "hear-bat" ? .6 : 1; U.uKA.value = { "role-painter": 1, "time-turtle": 1 }[mode] || 0; if (mode === "hear-bat") { U.t0.value = vt(); batN = 0; } if (mode === "time-turtle") accN = 0; if (mode === "dig-strata") seat(1); if (mode === "dig-water") rain(1);
  if (t && W.av3 && W.av3()) { const A = W.av3(), E = { see: "curious", listen: "thinking", clock: "surprise", record: "thinking", words: "curious", feel: "curious" }[t.id]; try { A.express(E, .5, 3); } catch (e) { } W.faceT = performance.now() + 2600; }
}
function line() { let p = place(); if (W.cr > .5 && LINE[mode] && LINE[mode].peek) p = "peek";   /* 12-20 花をのぞきこんでいるあいだの一言 */ if (p === plc) return; plc = p; const L = LINE[mode]; say.children[1].textContent = L ? L[p] || L._ : ""; }
const vt = () => performance.now() / 1000 % 4096;

/* ---- 受けとり直す面：島を一度テクスチャへ描き（材質の組み直しが起きないよう、画面と同じ出し方のまま）、色と奥行きから描き直す */
const sunL = S.children.find(o => o.isDirectionalLight && o.castShadow), sunD = sunL ? sunL.position.clone().sub(sunL.target.position).normalize() : V3(-.5, .75, .42);
const U = { tC: { value: null }, tD: { value: null }, uR: { value: new THREE.Vector2(1, 1) }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uE: { value: V3(0, 0, 0) }, uSun: { value: sunD }, uT: { value: 0 }, t0: { value: 0 }, uK: { value: 1 }, uKA: { value: 0 }, uAD: { value: 1 }, uA: { value: V3(0, -99, 0) }, uSea: { value: SEA }, uLake: { value: Z2 && Z2.LAKE ? new THREE.Vector4(Z2.LAKE.x, Z2.LAKE.z, Math.max(Z2.LAKE.a, Z2.LAKE.b) * 1.15, Z2.LW) : new THREE.Vector4(0, 0, 0, 0) },
  uPit: { value: V3(0, 0, 0) }, uHM: { value: null }, uHO: { value: V3(0, 0, 48) }, uPA: { value: new THREE.Vector2(1, 0) }, uPR: { value: V3(1.9, 1.6, 1.9) }, uLy: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, uLg: { value: new Float32Array(5) }, uWet: { value: 0 }, uTap: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 0, -99)) } };
const HEAD = `precision highp float;varying vec2 vUv;uniform sampler2D tC,tD;uniform vec2 uR;uniform mat4 uPI,uCW;uniform vec3 uE,uSun;uniform float uT,t0,uK,uKA,uAD,uSea;uniform vec3 uA;uniform vec4 uLake;
vec3 wp(vec2 u,float d){vec4 v=uPI*vec4(vec3(u,d)*2.-1.,1.);return (uCW*vec4(v.xyz/v.w,1.)).xyz;}
vec3 P(vec2 u){return wp(u,texture2D(tD,u).r);}
vec3 nrm(vec2 u,vec3 p){vec2 e=1./uR;vec3 a=P(u+vec2(e.x,0.))-p,b=p-P(u-vec2(e.x,0.)),c=P(u+vec2(0.,e.y))-p,d=p-P(u-vec2(0.,e.y));return normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d));}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
bool water(vec3 p,vec3 n){return (n.y>.8&&p.y<uSea+.12)||(n.y>.25&&distance(p.xz,uLake.xy)<uLake.z&&p.y<uLake.w+.06);}
`;
const BODY = {
  "sight-bee": `vec3 o=vec3(.42*c.r+.46*c.g,.46*c.g+.46*c.b,.06*c.g+.95*c.b)*.96;if(sky){vec3 v=normalize(p-uE);float a=dot(v,uSun),s2=1.-a*a,g=s2/(1.+a*a),th=acos(clamp(a,-1.,1.));float arc340=.5+.5*cos(th*16.);float pol340=clamp(g,0.,1.)*smoothstep(.015,.25,v.y);o=mix(o,o*vec3(.82,.90,1.018),pol340*.52);o+=vec3(.026,.020,.037)*arc340*pol340;}`,
  "sight-papilio": `vec3 o=vec3(1.06*c.r+.02*c.b,.86*c.g+.12*c.b,.2*c.r+.1*c.g+.84*c.b);float l=lum(o);o=mix(vec3(l),o,1.62);if(sky)o+=vec3(.13,-.03,.1);`,
  "sight-dog": `float y=c.r*.45+c.g*.55;vec3 o=vec3(y*1.02,y*.97,c.b*.92+y*.04);`,
  "hear-bat": `vec3 o=vec3(.006,.012,.018)+lum(c)*vec3(.03,.045,.058);if(!sky){vec3 n=nrm(vUv,p),v=normalize(uE-p);float d=distance(p,uE);bool wt=water(p,n);float f=max(0.,dot(n,v));
    float gl=.88+.3*h2(floor(gl_FragCoord.xy*.5));float rf=wt?pow(f,24.)*1.5+.015+.5*smoothstep(.5,.75,lum(c))*exp(-d*.02):mix(f,1.,.38)*gl;rf*=.35+.95*lum(c);
    float e=0.;for(int i=0;i<2;i++){float s=mod(uT-t0,1.5)+float(i)*1.5;if(uT-t0<s)continue;float r=s*34.;float k=step(d,r)*exp(-(r-d)/34.*1.15);float fr=exp(-pow((r-d)/.55,2.));e+=k*.9+.2*step(d,r)+fr*1.5*exp(-s*1.4);}
    vec2 q=1.5/uR;float d1=distance(P(vUv+vec2(q.x,0.)),uE),d2=distance(P(vUv+vec2(0.,q.y)),uE);float ed=smoothstep(.04,.2,(abs(d1-d)+abs(d2-d))/d);
    float fall=exp(-d*.045);o+=vec3(.55,.93,1.)*(rf+ed*.28*(wt?0.:1.))*e*fall*1.9;o=o/(1.+.38*lum(o));}`,
  "dig-strata": `vec3 o=c*vec3(.82,.82,.8);vec3 rd=normalize(p-uE);float sd=sky?1e5:distance(p,uE);vec2 B=vec2(-uPA.y,uPA.x);
    /* 足もとの前に、左右どこまでも続く切り通し。地面の高さは uHM（歩く人のまわり 48 m） */
    if(rd.y<.25){float ta=.4,tb=.4;bool cv=false;for(int i=0;i<26;i++){tb=ta*1.16;vec3 m=uE+rd*tb;if(m.y<hm(m.xz)){cv=true;break;}ta=tb;}for(int i=0;i<6;i++){float tm=.5*(ta+tb);vec3 m=uE+rd*tm;if(m.y<hm(m.xz))tb=tm;else ta=tm;}float tp=max(tb,.3);vec3 q=uE+rd*tp;vec2 r0=q.xz-uPit.xz;float la=dot(r0,uPA),lb=dot(r0,B),wa=dot(q.xz,uPA);
      float e0=.16*(ns(q.xz*1.3)-.5)+.07*(ns(q.xz*7.)-.5);float lo=-uPR.y+e0,hi=uPR.y+.2*(ns(q.xz*1.1+5.)-.5);
      if(cv&&tp<16.&&(p.y-hm(p.xz)<.5||sd>tp+2.)&&sd>tp-.6&&lb>lo&&lb<hi){float rb=dot(rd.xz,B);float t=rb>.01?(hi-lb)/rb:rb<-.01?(lo-lb)/rb:9.;float tf=uPR.z/max(.02,-rd.y);bool fl=tf<t;t=min(t,tf);vec3 h=q+rd*t;float dep=hm(h.xz)-h.y;if(fl)dep=uPR.z;
        vec2 w2=vec2(dot(h.xz,uPA),fl?dot(h.xz,B):dep);float y=dep+.07*(ns(vec2(w2.x*.7,3.))-.5)+.03*(ns(vec2(w2.x*4.3,9.))-.5);vec3 lc=uLy[4].rgb;float g=uLg[4],top=0.,tt=0.,ac=0.;bool got=false;for(int i=0;i<5;i++){tt+=uLy[i].w;if(!got&&(y<tt||i==4)){lc=uLy[i].rgb;g=uLg[i];top=max(0.,y-ac);got=true;}ac=tt;}
        float far=smoothstep(16.,5.,tp);vec3 k=lc*(.84+.2*ns(w2*5.)+(.22*(ns(w2*46.)-.5)+.16*(h2(floor(w2*170.))-.5))*far);
        if(g>0.){vec2 gp=w2*vec2(6.,9.),gi=floor(gp),gf=fract(gp);float md=9.,id=0.;for(int x=-1;x<=1;x++)for(int z=-1;z<=1;z++){vec2 o2=vec2(float(x),float(z));float h1=h2(gi+o2),h3=h2(gi+o2+31.);if(h1>g)continue;vec2 r=(o2+vec2(fract(h1*3.1),h3)-gf)/(.28+.5*h3);float d=length(r+.12*sin(r.yx*5.+h3*9.));if(d<md){md=d;id=h3;}}if(md<1.){vec3 st=mix(vec3(.43,.42,.4),vec3(.62,.58,.52),id)*(1.08-.5*md*md);k=mix(k,st,smoothstep(1.,.86,md));}}
        k*=1.-.28*exp(-top*26.);float sea=max(uSea,uWet>0.?uE.y-99.:uSea);if(uWet>0.&&dep<uWet)k=mix(vec3(.16,.36,.4),vec3(.06,.17,.2),dep/uWet)+vec3(.05*ns(w2*3.+uT*.3));
        float li=fl?.8:1.08;li*=mix(1.,.6,smoothstep(0.,uPR.z,dep));li*=1.-.3*exp(-dep*12.);o=k*li;}
      else if(cv&&tp<16.&&p.y-hm(p.xz)<.4&&sd>tp-.3&&lb>lo-.22&&lb<hi+.16){float e=lb<0.?smoothstep(lo-.22,lo,lb):smoothstep(hi+.16,hi,lb);o=mix(o,uLy[0].rgb*(.75+.5*ns(q.xz*30.)),e*e*.85);}}`,
  /* ことば：日本語のいちばん古い色の名は、あか・くろ・しろ・あお の四つとされる（佐竹昭広 1955）。四つの名だけで塗り分ける */
  "m-frame": `vec2 e=1.5/uR;c=(c*2.+texture2D(tC,vUv+vec2(e.x,e.y)).rgb+texture2D(tC,vUv+vec2(-e.x,e.y)).rgb+texture2D(tC,vUv+vec2(e.x,-e.y)).rgb+texture2D(tC,vUv-e).rgb)/6.;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.02),l=lum(c);float wm=c.r-max(c.g*1.04,c.b);vec3 nk=l<.12?vec3(.13,.13,.15):(sa<.22||(l>.5&&sa<.4&&wm>-.06))?(l>.36?vec3(.79,.77,.72):vec3(.22,.22,.25)):wm>0.?vec3(.68,.31,.21):vec3(.25,.47,.55);vec3 o=mix(nk,c,.12)*(.62+.6*smoothstep(.02,.75,l));c=cc.rgb;`,
  "dig-water": `vec3 o=mix(vec3(lum(c)),c,.42)*.74;if(!sky){vec3 n=nrm(vUv,p);float d=distance(p,uE);if(!water(p,n)&&n.y>.5&&abs(p.y-hm(p.xz))<.45){float st=d<14.?.1:d<40.?.5:1.;float w=fwidth(p.y)/st;float f=abs(fract(p.y/st-.5)-.5)/max(w,1e-4);float a=(1.-smoothstep(.6,1.7,f))*smoothstep(.9,.35,w);float b=1.-smoothstep(.9,2.2,abs(fract(p.y-.5)-.5)/max(fwidth(p.y),1e-4));o+=vec3(.5,.86,.92)*(a*.5+b*.5)*smoothstep(90.,30.,d);}}`,
  "role-child": `vec3 o=c;float d=sky?99.:distance(p,uE);float l=lum(c);o=mix(vec3(l),c,mix(1.5,.6,smoothstep(3.,16.,d)));o*=mix(1.14,.95,smoothstep(3.,16.,d));o=mix(o,vec3(.93,.94,.9),smoothstep(10.,60.,d)*.34);`,
  "role-painter": `vec2 e=(uR.y>1200.?1.6:1.1)/uR;vec3 m=c;float s=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 q=vec2(cos(a),sin(a))*e*3.2;vec3 k=texture2D(tC,vUv+q).rgb;float w=1.-smoothstep(.05,.22,distance(k,c));m+=k*w;s+=w;}m/=1.+s;
    float l=lum(m),q=floor(l*5.+.5)/5.;m*=mix(1.,q/max(l,.02),.75);m=mix(vec3(lum(m)),m,1.12);float pa=.97+.05*ns(vUv*uR*.35)+.03*ns(vUv*uR*vec2(.05,.6));vec3 o=mix(vec3(.94,.9,.8),m,.84)*pa;if(sky)o=mix(vec3(.93,.9,.81),vec3(.45,.6,.7),smoothstep(.45,1.,vUv.y)*.75)*pa;
    if(!sky){float z=distance(p,uE),i=0.;for(int k=0;k<4;k++){vec2 dr=k==0?vec2(1,0):k==1?vec2(0,1):k==2?vec2(-1,0):vec2(0,-1);float dz=texture2D(tD,vUv+dr*e*1.2).r;float z2=dz>.99999?1e3:distance(wp(vUv+dr*e*1.2,dz),uE);i=max(i,smoothstep(.07,.2,(z2-z)/z));}float gl=abs(lum(texture2D(tC,vUv+vec2(e.x,0.)).rgb)-lum(texture2D(tC,vUv-vec2(e.x,0.)).rgb))+abs(lum(texture2D(tC,vUv+vec2(0.,e.y)).rgb)-lum(texture2D(tC,vUv-vec2(0.,e.y)).rgb));i=max(i,smoothstep(.22,.5,gl)*.45*smoothstep(40.,8.,z));o=mix(o,vec3(.1,.1,.14),i*.86*smoothstep(160.,25.,z));}`,
  "touch-ground": `vec3 o=vec3(lum(c))*vec3(.5,.53,.56);if(!sky){vec3 n=nrm(vUv,p);float d=distance(p,uE);vec2 e=1.3/uR;float a=lum(texture2D(tC,vUv+vec2(e.x,0.)).rgb)-lum(texture2D(tC,vUv-vec2(e.x,0.)).rgb),b=lum(texture2D(tC,vUv+vec2(0.,e.y)).rgb)-lum(texture2D(tC,vUv-vec2(0.,e.y)).rgb);
    vec3 X=normalize(uCW[0].xyz),Y=normalize(uCW[1].xyz);bool wt=water(p,n);vec2 g=n.y>.6?p.xz:vec2(dot(p.xz,normalize(vec2(-n.z,n.x)+1e-4)),p.y*(abs(n.y)<.3?.3:1.));float sc=smoothstep(14.,1.5,d);float g1=ns(g*55.)-ns(g*55.+.35),g2=ns(g*150.)-ns(g*150.+.4);vec3 nn=normalize(n-X*(a*2.6+(g1+g2*.7)*.55*sc)-Y*(b*2.6+(g1-g2*.5)*.55*sc));if(wt){float r1=sin(p.x*5.+uT*1.4+sin(p.z*3.))*.06;nn=normalize(vec3(r1,1.,sin(p.z*6.-uT*1.1)*.06));}
    vec3 L=normalize(X*-.75+Y*.55+vec3(0.,.15,0.)-normalize(p-uE)*.25);float di=max(0.,dot(nn,L));vec3 clay=mix(vec3(.22,.24,.27),vec3(.93,.9,.84),pow(di,1.15));clay+=vec3(.5,.8,.85)*pow(1.-max(0.,dot(nn,normalize(uE-p))),4.)*.16;if(wt)clay=mix(clay,vec3(.4,.6,.66),.3);float k=smoothstep(26.,5.,d);o=mix(o,clay,k*.92+.04);
    for(int i=0;i<4;i++){float t=uT-uTap[i].w;if(t<0.||t>1.6)continue;float q=distance(p,uTap[i].xyz),r=t*2.4;float w=exp(-pow((q-r)/.09,2.))+.45*exp(-pow((q-r+.35)/.09,2.));o+=vec3(.5,.9,.93)*w*(1.-t/1.6)*.8;o=mix(o,c*1.12,smoothstep(r,r-.5,q)*(1.-t/1.6)*step(q,1.7));}}`,
  "time-turtle": `vec3 o=c;`, "sun-arc": null, "time-fly": null, "magnet-field": null };
const FS = new THREE.Scene(), FC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), FQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); FQ.frustumCulled = false; FS.add(FQ);
const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat = (id, b) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, defines: { [`M_${id.replace(/\W/g, "_")}`]: 1 },
  fragmentShader: HEAD + (id === "dig-strata" ? "uniform vec3 uPit,uPR,uHO;uniform vec2 uPA;uniform sampler2D uHM;uniform vec4 uLy[5];uniform float uLg[5],uWet;float hm(vec2 x){return texture2D(uHM,(x-uHO.xy)/uHO.z+.5).r;}" : "") + (id === "dig-water" ? "uniform vec3 uHO;uniform sampler2D uHM;float hm(vec2 x){return texture2D(uHM,(x-uHO.xy)/uHO.z+.5).r;}" : "") + (id === "touch-ground" ? "uniform vec4 uTap[4];" : "") + `void main(){vec4 cc=texture2D(tC,vUv);vec3 c=cc.rgb;float dz=texture2D(tD,vUv).r;bool sky=dz>.99999;vec3 p=wp(vUv,dz);${b}float av=smoothstep(.66,.52,distance(p.xz,uA.xz))*smoothstep(.12,.22,p.y-uA.y)*step(p.y,uA.y+1.95);if(av>0.&&p.y<uA.y+.42&&nrm(vUv,p).y>.5)av=0.;/* 碧の色は変えない（碧のまわりだけ元の色） */gl_FragColor=vec4(mix(c,clamp(o,0.,1.),uK*mix(1.,uKA,av))*mix(1.,uAD,av*uK),1.);}` });
const MAT = {}; for (const k in BODY) if (BODY[k]) MAT[k] = mat(k, BODY[k]);
/* 指した所の位置と面の向き（1 画素だけ読む） */
const probeM = new THREE.ShaderMaterial({ uniforms: { ...U, uQ: { value: new THREE.Vector2(.5, .5) } }, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: HEAD + `uniform vec2 uQ;void main(){float d=texture2D(tD,uQ).r;vec3 p=wp(uQ,d);gl_FragColor=vec4(p,d>.99999?9.:nrm(uQ,p).y);}` });
const PRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
let rt = null, acc = null, accN = 0, accT = 0; const sz = new THREE.Vector2(), copyM = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, uA: { value: 1 } }, vertexShader: VS, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: `varying vec2 vUv;uniform sampler2D tC;uniform float uA;void main(){gl_FragColor=vec4(texture2D(tC,vUv).rgb,uA);}` });
function size() {
  R.getDrawingBufferSize(sz); if (rt && rt.width === sz.x && rt.height === sz.y) return;
  if (!rt) { rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace, internalFormat: "RGBA8", depthBuffer: true }); rt.isXRRenderTarget = true;   /* 画面と同じ色の出し方（材質の組み直しを起こさない） */ rt.depthTexture = new THREE.DepthTexture(sz.x, sz.y, THREE.UnsignedIntType); acc = new THREE.WebGLRenderTarget(sz.x, sz.y, { depthBuffer: false, colorSpace: THREE.NoColorSpace }); }
  else { rt.setSize(sz.x, sz.y); acc.setSize(sz.x, sz.y); accN = 0; }
  U.uR.value.copy(sz); U.tC.value = rt.texture; U.tD.value = rt.depthTexture;
}
function quad(m, to) { const t = R.getRenderTarget(), a = R.autoClear; FQ.material = m; R.autoClear = false; R.setRenderTarget(to); R.render(FS, FC); R.setRenderTarget(t); R.autoClear = a; }
const LENS = { m: null, set(id) { this.m = MAT[id] || null; },
  draw(S, cam) {
    if (!this.m) { R.render(S, cam); return; }
    size(); R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(null);
    U.uPI.value.copy(cam.projectionMatrixInverse); U.uCW.value.copy(cam.matrixWorld); U.uE.value.setFromMatrixPosition(cam.matrixWorld); if (W._avr && W._avr.visible) U.uA.value.copy(W.av3() ? W._avr.position : W._avr.position); else U.uA.value.y = -99;
    if (mode === "time-turtle") { const n = performance.now(); if (!accN || n - accT > 1000 / 15) { copyM.uniforms.tC.value = rt.texture; copyM.uniforms.uA.value = accN ? .42 : 1; quad(copyM, acc); accN++; accT = n; } U.tC.value = acc.texture; quad(this.m, null); U.tC.value = rt.texture; }
    else quad(this.m, null);
  } };

/* ---- 道具の 3D：下の帯に浮かべ、選ぶと碧のところへ飛ぶ */
const DS = new THREE.Scene(), DC = new THREE.OrthographicCamera(0, 1, 1, 0, -400, 400); { const d = new THREE.DirectionalLight(0xfff4e2, 3.4); d.position.set(-.6, 1, .8); DS.add(d, new THREE.HemisphereLight(0xdff2ff, 0x8a8274, 2)); }
const WEAR = { glasses: { w: .17 }, phones: { b: "head", o: [0, .085, -.005], w: .33 }, hat: { b: "head", o: [0, .15, -.02], w: .46, r: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)) }, dial: { w: .11 }, glove: { w: .2 }, lantern: { b: "rightHand", o: [0, -.148, .06], w: .28, W: 1 } };
const FACE = { glasses: .35, phones: .5, dial: .3, lantern: .35, hat: .3, glove: .25 };
/* 島の切り口（x=27 の面）で道具が欠けないように、道具の材は切らない */
const whole = o => o && o.traverse(q => q.material && [].concat(q.material).forEach(m => { m.clippingPlanes = []; }));
function mkTool(t) {
  const m = makeTool(t.shape), ev = toolEnv(R); m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; if (o.material && !o.material.emissiveIntensity && !o.material.userData.fl) { o.material.envMap = ev; o.material.envMapIntensity = 1.7; } });
  const b = new THREE.Box3().setFromObject(m), s = b.getSize(V3(0, 0, 0)), k = 1 / Math.max(s.x, s.y, s.z); m.scale.setScalar(k); m.position.sub(b.getCenter(V3(0, 0, 0)).multiplyScalar(k));
  { const U = m.userData.lan || (m.children[0] && m.children[0].userData.lan); if (U) { U.flame.emissiveIntensity = 2.4; U.gl.emissive.set(0xffc27a); U.gl.emissiveIntensity = .4; } }
  whole(m); const g = new THREE.Group(); g.add(m); t.g = g; t.k = 0; t.hv = 0; t.ph = T.indexOf(t) * 1.3; t.pop = 0; DS.add(g); g.visible = false;
}
let dockR = null; const measure = () => { dockR = T.map(t => { const r = t.b.getBoundingClientRect(); return [r.left + r.width / 2, innerHeight - (r.top + (r.height - 22) / 2), Math.min(r.width * .84, r.height - 30)]; }); DC.right = innerWidth; DC.top = innerHeight; DC.updateProjectionMatrix(); };
{
 const dirty=()=>{dockR=null};
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(dirty):null;
 resize?.observe(nav);
 addEventListener('resize',dirty);
 addEventListener('orientationchange',dirty);
 window.visualViewport?.addEventListener('resize',dirty);
 addEventListener('pageshow',dirty);
 document.addEventListener('visibilitychange',dirty);
 addEventListener('pagehide',function off(e){
  if(e.persisted)return;
  resize?.disconnect();
  removeEventListener('resize',dirty);
  removeEventListener('orientationchange',dirty);
  window.visualViewport?.removeEventListener('resize',dirty);
  removeEventListener('pageshow',dirty);
  document.removeEventListener('visibilitychange',dirty);
  removeEventListener('pagehide',off);
 });
}
const tA = V3(0, 0, 0), tB = V3(0, 0, 0), tC2 = V3(0, 0, 0), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), eu = new THREE.Euler(), m4 = new THREE.Matrix4();
function wearAt(t) {   /* 碧の体の、道具の居場所。なければ null（碧がまだいない・見えない） */
  const A = W.av3 && W.av3(); if (!A || !A.vrm) return null; const H = A.vrm.humanoid, B = n => H.getRawBoneNode(n), P8 = WEAR[t.shape], sc = (W._avr && W._avr.scale.x) || 1;
  if (t.shape === "glasses") { const h = B("head"), l = B("leftEye"), r = B("rightEye"); if (!h || !l || !r) return null; h.getWorldQuaternion(qA); l.getWorldPosition(tA).add(r.getWorldPosition(tB)).multiplyScalar(.5).add(tB.set(0, -.002, .07).applyQuaternion(qA)); return P8.w * sc; }
  if (t.shape === "glove" || t.shape === "dial") { const hb = B("rightHand"), mf = B("rightMiddleProximal"), th = B("rightThumbProximal") || B("rightThumbMetacarpal"), lf = B("rightLittleProximal"); if (!hb || !mf || !th || !lf) return null; hb.getWorldPosition(tA); const dir = mf.getWorldPosition(V3(0, 0, 0)).sub(tA), L = dir.length(); dir.normalize(); const side = th.getWorldPosition(V3(0, 0, 0)).sub(lf.getWorldPosition(tB)), n = V3(0, 0, 0).crossVectors(dir, side).normalize(); side.crossVectors(n, dir).normalize(); m4.makeBasis(side.negate(), dir, n); qA.setFromRotationMatrix(m4); tA.addScaledVector(dir, L * .6).addScaledVector(n, t.shape === "dial" ? .05 : -.03); return t.shape === "dial" ? P8.w : Math.max(.16, L * 3.4) * 1.2; }
  const b = B(P8.b); if (!b) return null; b.getWorldPosition(tA); if (P8.W) W._avr.getWorldQuaternion(qA); else b.getWorldQuaternion(qA); tA.add(tB.set(...P8.o).applyQuaternion(qA)); if (P8.r) qA.multiply(P8.r); return P8.w * sc;
}
let GLV = null;   /* グローブは手に持たず、指の骨に沿ってはめる（HP の道具の場面と同じ作り方） */
function gloveBuild() {
  const A = W.av3 && W.av3(); if (!A || !A.vrm || GLV) return; const vrm = A.vrm, H = vrm.humanoid, B = n => H.getRawBoneNode(n), Wp = b => b.getWorldPosition(V3(0, 0, 0)), g = T[5].g; if (!g) return; let mt = null; g.traverse(o => { if (!mt && o.isMesh && o.material && o.material.color && !o.material.map && !o.material.userData.fl) mt = o.material; });
  mt = (mt || new THREE.MeshStandardMaterial({ color: 0x30363b, roughness: .55 })).clone(); mt.side = THREE.DoubleSide; mt.transparent = false; mt.opacity = 1; const fl = new THREE.MeshBasicMaterial({ color: 0x8fe3ea, transparent: true, opacity: .75, depthWrite: false }), parts = [];
  vrm.scene.updateMatrixWorld(true); const hb = B("rightHand"), ip = B("rightIndexProximal"), lp = B("rightLittleProximal"), mp = B("rightMiddleProximal"); GLV = { parts, on: false }; if (!hb || !ip || !lp || !mp) return;
  const tb = ["rightThumbMetacarpal", "rightThumbProximal", "rightThumbDistal"].every(B) ? ["rightThumbMetacarpal", "rightThumbProximal", "rightThumbDistal"] : ["rightThumbProximal", "rightThumbIntermediate", "rightThumbDistal"];
  const side = Wp(B(tb[0]) || ip).sub(Wp(lp)).normalize(), gap = Wp(ip).distanceTo(Wp(lp)) / 3;
  const put = (bone, mesh, pos, dir, back) => { mesh.position.copy(pos); const x = V3(0, 0, 0).crossVectors(dir, back).normalize(), z = V3(0, 0, 0).crossVectors(x, dir).normalize(); mesh.quaternion.setFromRotationMatrix(m4.makeBasis(x, dir, z)); bone.updateWorldMatrix(true, false); bone.attach(mesh); mesh.frustumCulled = false; mesh.visible = false; whole(mesh); parts.push(mesh); };
  const seg = (bone, a, b, r, light) => { const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return; d.normalize(); const back = V3(0, 0, 0).crossVectors(d, side).normalize(), c = a.clone().add(b).multiplyScalar(.5); put(bone, new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 4, 12), mt), c, d, back); if (light) put(bone, new THREE.Mesh(new THREE.CylinderGeometry(r * .09, r * .09, L * .72, 5), fl), c.clone().addScaledVector(back, r * 1.02), d, back); };
  for (const f of ["Index", "Middle", "Ring", "Little"]) { const bs = ["Proximal", "Intermediate", "Distal"].map(k => B("right" + f + k)); if (!bs.every(Boolean)) continue; const ps = bs.map(Wp); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8))); for (let i = 0; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], gap * (f === "Little" ? .62 : .7) * (1 - i * .08), true); }
  { const bs = tb.map(B); if (bs.every(Boolean)) { const ps = bs.map(Wp); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8))); for (let i = 0; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], gap * (i ? .76 : .95), i > 0); } }
  { const p0 = Wp(hb), dir = Wp(mp).sub(p0), L = dir.length(); dir.normalize(); const back = V3(0, 0, 0).crossVectors(dir, side).normalize(), s = hb.getWorldScale(V3(0, 0, 0)).x, palm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mt); put(hb, palm, p0.clone().addScaledVector(dir, L * .52), dir, back); palm.scale.set(gap * 2.7 / s, L * .7 / s, gap * 1.45 / s); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(gap * 1.75, gap * 1.6, L * .45, 24, 1, true), mt); put(hb, cuff, p0.clone().addScaledVector(dir, -L * .05), dir, back); cuff.scale.z *= .62; }
}
/* 手の形：ダイヤル・グローブ・ランタンは右手を胸の前へ（HP と同じ姿勢） */
const qU = new THREE.Quaternion().setFromUnitVectors(V3(-1, 0, 0), V3(-.18, -.9, .32).normalize()), qL = new THREE.Quaternion().setFromUnitVectors(V3(-1, 0, 0), V3(-.16, -.62, .78).normalize().applyQuaternion(qU.clone().invert())), qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15, 0, -.18)); let holdW = 0;
/* 身につける動き：メガネ・ヘッドホン・ぼうしは、飛んでくる道具を右手で迎えて顔・耳・頭へ添え、下ろす（12-13 本人） */
const qU2 = new THREE.Quaternion().setFromUnitVectors(V3(-1, 0, 0), V3(-.32, -.42, .85).normalize()), qL2 = new THREE.Quaternion().setFromUnitVectors(V3(-1, 0, 0), V3(.42, .86, .1).normalize().applyQuaternion(qU2.clone().invert())), qH2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.2, 0, .5)); let putW = 0;
function putOn(A, dt) { const t = cur && /glasses|phones|hat/.test(cur.shape) ? cur : null, k = t ? cl(t.k) : 0, w0 = t && k < .995 ? Math.sin(Math.PI * Math.min(1, k * 1.15)) : 0; putW += (w0 - putW) * Math.min(1, dt * 9); if (putW < .002 || RM) return; const H = A.vrm.humanoid, w = ss(cl(putW)); [["rightUpperArm", qU2], ["rightLowerArm", qL2], ["rightHand", qH2]].forEach(([n, q]) => { const b = H.getNormalizedBoneNode(n); b && b.quaternion.slerp(q, w); }); }
function pose(A, dt) { return;   /* 12-13 碧は道具を使わない */ putOn(A, dt); const w0 = cur && /dial|glove|lantern/.test(cur.shape) ? 1 : 0; holdW += (w0 - holdW) * Math.min(1, dt * 5); if (holdW < .002) return; const H = A.vrm.humanoid, w = ss(cl(holdW)); [["rightUpperArm", qU], ["rightLowerArm", qL], ["rightHand", qH]].forEach(([n, q]) => { const b = H.getNormalizedBoneNode(n); b && b.quaternion.slerp(q, cur && cur.shape === "lantern" && n === "rightHand" ? w * .3 : w); });
  if (cur && cur.shape === "lantern") for (const f of ["Index", "Middle", "Ring", "Little"]) for (const [j, a] of [["Proximal", 1.15], ["Intermediate", 1.35], ["Distal", .7]]) { const b = H.getNormalizedBoneNode("right" + f + j); b && b.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), a), w); } /* 持ち手を、指で包んで提げる */ }

function stepTools(dt, now) {
  if (!dockR) measure(); const A = W.av3 && W.av3(), avv = !!(A && W._avr && W._avr.visible);
  T.forEach((t, i) => { const g = t.g; if (!g) return; t.pop = Math.min(1, t.pop + dt * 2.2); const sel = cur === t; t.k += ((sel ? 1 : 0) - t.k) * Math.min(1, dt * (sel ? (/glasses|phones|hat/.test(t.shape) ? 3.2 : 6.5) : 7)); if (sel && t.k > .985) t.k = 1; if (!sel && t.k < .01) t.k = 0;
    const [x, y, s0] = dockR[i], s = t.shape === "glasses" && innerWidth < 768 ? s0 * .8 : s0, dr = RM ? 0 : 1, ph = t.ph; eu.set(dr * Math.sin(now * .5 + ph) * .14, FACE[t.shape] + (RM ? 0 : Math.sin(now * .45 + ph) * .5), dr * Math.sin(now * .33 + ph * 2) * .08); qB.setFromEuler(eu);
    const px = x + dr * Math.sin(now * .37 + ph * 2) * 2, py = y + dr * Math.sin(now * .9 + ph) * 3, pop = ss(t.pop), hs = 1 + .1 * (t.h1 = (t.h1 || 0) + ((t.hv || 0) - (t.h1 || 0)) * Math.min(1, dt * 12));
    if (t.k === 0) { if (g.parent !== DS) DS.add(g); g.visible = true; g.position.set(px, py, 0); g.quaternion.copy(qB); g.scale.setScalar(Math.max(.001, s * pop * hs)); return; }
    g.visible = false; return;   /* 12-13 本人「自分の視点で道具を使う」＝碧は道具を使わない。手元・目の前の写し（stepMe）が見える */
    const ws = avv ? wearAt(t) : null; if (g.parent !== S) S.add(g); if (!ws) { g.visible = false; return; }
    /* 帯の所から碧の体へ：画面の同じ所・同じ大きさから飛び立つ */
    const D = 1.1, f = 2 * D * Math.tan(cam.fov * Math.PI / 360) / innerHeight; tB.set((px / innerWidth) * 2 - 1, (py / innerHeight) * 2 - 1, .5).unproject(cam).sub(cam.position); tC2.set(0, 0, -1).applyQuaternion(cam.quaternion); tB.multiplyScalar(D / tB.dot(tC2)).add(cam.position);
    const k = ss(cl(t.k)); g.visible = !(t.shape === "glove" && k > .8); g.position.lerpVectors(tB, tA, k); g.position.y += Math.sin(Math.PI * k) * .18; g.quaternion.copy(cam.quaternion).multiply(qB).slerp(qA, k); g.scale.setScalar(s * f + (ws - s * f) * k); });
  const gw = false; if (GLV && GLV.on !== gw) { GLV.on = gw; GLV.parts.forEach(p => p.visible = gw); }
  stepMe(dt, now); breathe(now);
}

/* ---- 自分も同じ道具を使う（12-13 本人「碧と自分の視点で２人とも同じ道具を」）
   ・ダイヤル・グローブ・ランタンは、自分の手元（画面の右下）に持って見える。切りかえると、ダイヤルは目盛りが回る。
   ・メガネ・ヘッドホン・ぼうしは、下から目の前へ上がり、目・耳・頭へ（メガネは目の前を過ぎて見えなくなる＝かけた）。
   ・かけたあとは、HP と同じ光の空中ディスプレイ（tool-light.js）が目の前に浮かぶ。板は付けない。光だけ足す。 */
const HUD = new THREE.Group(); HUD.frustumCulled = false; const HS = new THREE.Scene(); HS.add(HUD); { const d = new THREE.DirectionalLight(0xfff4e2, 2.6); d.position.set(-.6, 1, .8); HS.add(d, new THREE.HemisphereLight(0xdff2ff, 0x8a8274, 1.6)); }   /* 手元と空中の像は、見え方の処理のあとに重ねて描く（コウモリの耳でも像が出る） */
const ME = { t: null, g: null, p: 0, on: 0, L: null, spin: 0, sel: 0 }, KINDM = { glasses: "lens", phones: "wave", hat: "level", dial: "ring", glove: "relief", lantern: "strata" };
const HELD = { dial: .1, glove: .15, lantern: .19 }, WORN = { glasses: .138, phones: .2, hat: .25 }, P0 = { position: V3(0, 0, 0), quaternion: new THREE.Quaternion() };
const mv = V3(0, 0, 0), mq = new THREE.Quaternion(), me1 = new THREE.Euler();
function meClone(t) { if (t.me) return t.me; const g = new THREE.Group(); const src = t.g.children[0], ud = []; src.traverse(o => { ud.push([o, o.userData]); o.userData = {}; }); const c0 = src.clone(true); ud.forEach(([o, u]) => o.userData = u); g.add(c0);   /* userData は JSON で写されて警告が出るので外して写す */ g.traverse(o => { o.frustumCulled = false; o.renderOrder = 3; }); g.visible = false; HUD.add(g); return t.me = g; }
function stepMe(dt, now) {
  { const A = W._avr, hide = !!(W.on && cur && cur.g && hold < .5); ME.av = (ME.av || 0) + ((hide ? 1 : 0) - (ME.av || 0)) * Math.min(1, dt * 4); if (A && ME.av > .5) A.visible = false; }   /* 12-13 道具を使うあいだ碧は退く（縮めると描く仕組みが作り直され警告が出たので、見えなくするだけに） */
  HUD.position.copy(cam.position); HUD.quaternion.copy(cam.quaternion); HUD.updateMatrixWorld(true);
  const t = W.on && cur && cur.g && hold < .5 ? cur : null;
  if (t !== ME.t || ME.epoch !== selectionEpoch) { ME.start343=(t&&ME.epoch!==selectionEpoch)?selectedAt343:performance.now(); ME.epoch=selectionEpoch; ME.on=0; ME.spin=1; for(const layer of [LB,PL,NL,NA])if(layer)layer.visible=false; if (ME.g) ME.g.visible = false; if (ME.hd) { ME.hd.visible = false; ME.hd = null; } ME.t = t; ME.p = 0; ME.first=true; ME.g = t && t.g ? meClone(t) : null; }
  if (t) { const i = Math.max(0, t.m.findIndex(m => m[0] === mode)); if (i !== ME.sel) { ME.sel = i; ME.spin = 0; } }
  ME.p=t?Math.max(ME.p,Math.min(1,Math.max(0,performance.now()-ME.start343)/(RM?160:(HELD[t.shape]?435:465)))):0; ME.first=false; ME.spin = Math.min(1, ME.spin + dt * 3);
  const n = NAR(), hand = t && HELD[t.shape], k = ss(ME.p), z0 = -.88;
  if (ME.g) { const g = ME.g, sw = RM ? 0 : 1, bob = sw * Math.sin(now * 1.6) * .003;
    if (hand) { /* 手元：下から上がって、少し上を向けて持つ */ const x = n ? .07 : .15, y = n ? -.15 : -.125; g.visible = true; g.position.set(x, y - (1 - k) * .3 + bob, z0); me1.set(-.9 + (1 - k) * .5 + sw * Math.sin(now * .7) * .02, n ? -.15 : -.3, (t.shape === "dial" ? (ME.sel + ss(ME.spin) - 1) * .7 : 0) + .1); g.quaternion.setFromEuler(me1); g.scale.setScalar(HELD[t.shape] * (n ? .85 : 1)); { const gl = T[5], hd = t.shape !== "glove" && gl.g ? meClone(gl) : null; if (ME.hd && ME.hd !== hd) ME.hd.visible = false; ME.hd = hd; if (hd) { hd.visible = true; hd.position.copy(g.position).add(mv.set(.012, -.045, .03)); me1.set(-1.25, n ? -.1 : -.25, .25); hd.quaternion.setFromEuler(me1); hd.scale.setScalar(.12 * (n ? .85 : 1)); } } }   /* 自分の手（グローブと同じ形）で下から支える */
    else { /* 身につける：下から目の前へ → 目・耳・頭へ */ const a = ss(cl(ME.p / .55)), b = ss(cl((ME.p - .55) / .45)), sc = WORN[t.shape];
      if (t.shape === "glasses") g.position.set(0, -.35 * (1 - a) - .01, z0 - .2 + b * .25);
      else if (t.shape === "hat") g.position.set(0, -.35 * (1 - a) + .05 + b * .32, z0 - .1 + b * .25);
      else g.position.set(0, -.35 * (1 - a) + .02 + b * .25, z0 - .1 + b * .2);
      me1.set(t.shape === "hat" ? -.25 - b * .5 : 0, Math.PI + (1 - a) * .4, 0); g.quaternion.setFromEuler(me1); g.scale.setScalar(sc * (1 + b * .4)); g.visible = b < .98; } }

  if (t && ME.g && dockR && !RM && ME.p < .55 && !cam.isArrayCamera) {
    const idx=T.indexOf(t), d=dockR[idx], pos=ME.g.position, pr=cam.projectionMatrix.elements;
    if(d && innerWidth>0 && innerHeight>0 && pr[0]>0 && pr[5]>0){
      const a=1-ss(cl(ME.p/.55)),depth=-pos.z;
      const dx=((2*d[0]/innerWidth-1+pr[8])*depth/pr[0]-pos.x)*a;
      const y0=(2*(d[1]-11)/innerHeight-1+pr[9])*depth/pr[5];
      const dy=(y0-pos.y)*a+Math.max(0,y0-pos.y)*(1.-a);
      pos.x+=dx;pos.y+=dy;
      if(ME.hd&&ME.hd!==ME.g){ME.hd.position.x+=dx;ME.hd.position.y+=dy}
    }
  }
  /* 空中ディスプレイ */
  const on = t ? (hand ? ss(cl((ME.p - .35) / .5)) : ss(cl((ME.p - .60) / .38))) : 0; ME.on = t ? on : 0;
  if (!ME.L) { if (!t) return; ME.L = makeLight(THREE, HUD, { kind: KINDM[t.shape], dust: 24 }); ME.L.light.removeFromParent(); }
  const L = ME.L; if (ME.on < .004) { L.update(dt, { on: 0 }); return; }
  if (t) { L.setKind(KINDM[t.shape]); L.color.setHex(t.shape === "phones" ? 0xffd8a8 : 0x9fdfe2);   /* コウモリの耳は青緑の景色に溶けない暖かい光 */ ME.n = t.m.length; ME.src = hand ? V3(ME.g.position.x, ME.g.position.y + .03, ME.g.position.z + .02) : V3(0, -.1, -.6); }
  const N = ME.n || 1, zd = n ? -.78 : -.82, sp = n ? .13 : .2, pts = [];   /* 12-13 像を約 2 倍に（目の近く・切れない距離） */ for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * sp, far = Math.abs(i - ME.sel); pts.push({ p: V3(x * (far ? 1 : .6), (n ? .045 : .02) - far * .015, zd - far * .3), x: x * (far ? 1 : .6),   /* 選んだ一枚を主役に（手前・中央寄り）、ほかは奥へ小さく */ side: x < -.01 ? -1 : x > .01 ? 1 : (i % 2 ? 1 : -1) }); }
  const lens352=t?.shape==='glasses'&&!cam.isArrayCamera;
  let layer352=pts,src352=ME.src;
  if(lens352){
    const proj352=cam.projectionMatrix.elements;
    const focal352=Math.max(1,innerWidth*proj352[0]*.5);
    const rest352=RM?1:ss(cl((performance.now()-ME.start343-180)/245));
    const diameter352=Math.min(72,innerWidth*.143)*(1.55-.55*rest352);
    const depth352=.09+.355*focal352/Math.max(20,diameter352);
    const h352=(.13+.50*rest352+proj352[8])/proj352[0];
    const v352=(.055+.108*rest352+proj352[9])/proj352[5];
    const point352=V3(depth352*h352,depth352*v352,-depth352);
    layer352=[];layer352[ME.sel]={p:point352,x:point352.x,side:1};
    src352=V3(point352.x,point352.y-.034,point352.z);
  }
  const glove359=t?.shape==='glove'&&!cam.isArrayCamera;
  if(glove359){
    const pr359=cam.projectionMatrix.elements;
    const radius359=Math.min(72,innerWidth*.145,innerHeight*.081);
    const z359=.09+.166*innerHeight*pr359[5]/Math.max(2,2*radius359);
    const p359=pts[ME.sel];
    p359.x=(-.28+pr359[8])*z359/pr359[0];
    p359.p.set(p359.x,(.062+pr359[9])*z359/pr359[5],-z359);
    p359.side=-1;
    layer352=[];layer352[ME.sel]=p359;
  }
  L.update(dt, { src: src352, pts:layer352, sel: ME.sel, on: ME.on, press: ME.spin < 1 ? ME.spin * .6 : 9, cam: P0, marks: (ME.mk = seeMarks(now)), px: R.getDrawingBufferSize(sz).y / (2 * Math.tan(cam.fov * Math.PI / 360)), still: RM, spill: .2, near: .6, power: lens352?0:glove359?.46:1.05, ground: -1.4 });
  /* 光の筋と粒は世界の座標で描く作りなので、手元の座標から世界へ移す */
  const seen = new Set(); L.group.traverse(o => { const u = o.material && o.material.uniforms; if (!u || !u.uX || seen.has(u.uO)) return; seen.add(u.uO); u.uO.value.applyMatrix4(HUD.matrixWorld); u.uN.value.applyMatrix4(HUD.matrixWorld); u.uX.value.applyQuaternion(HUD.quaternion); u.uY.value.applyQuaternion(HUD.quaternion); });
  L.light.intensity = 0;
  /* 何の目・耳かを、光の字で主役の像の上に（板なし・足すだけの光） */
  const nm = t ? (t.m[ME.sel] || t.m[0])[1] + (t.shape === "glasses" ? "の目" : t.shape === "phones" ? "の耳" : "") : ME.nm; if (t && t.shape!=='glasses' && nm + mode !== ME.nm) { ME.nm = nm + mode; labelDraw(nm); }
  { if (!PL) { PL = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(24), 3)), new THREE.LineBasicMaterial({ color: 0xc8f6f8, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); PL.frustumCulled = false; PL.renderOrder = 6; HUD.add(PL); }
    const P = pts[ME.sel] || pts[0], a = PL.geometry.attributes.position, mk = ME.mk || []; let k = 0; for (const m of mk.slice(0, 4)) { a.setXYZ(k++, P.x, P.p.y - .03, P.p.z); a.setXYZ(k++, m.p.x, m.p.y, m.p.z); } PL.geometry.setDrawRange(0, k); a.needsUpdate = true; PL.material.opacity = .7 * ss(cl(ME.on)); PL.visible = k > 0; }   /* 像から指す先へ、細い光の線 */
  { if (!NA) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.translate(64, 64); x.strokeStyle = "#dffbff"; x.fillStyle = "#fffdf4"; x.lineWidth = 6; x.lineCap = "round"; x.shadowColor = "rgba(120,220,230,.9)"; x.shadowBlur = 10; x.beginPath(); x.moveTo(0, 40); x.lineTo(0, -34); x.stroke(); x.beginPath(); x.moveTo(0, -52); x.lineTo(-15, -26); x.lineTo(15, -26); x.closePath(); x.fill(); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; NA = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); NA.renderOrder = 7; HUD.add(NA); }
    const on = mode === "magnet-field" && ME.on > .05; NA.visible = on; if (on) { const P = pts[ME.sel] || pts[0], D = -8 * Math.PI / 180; NA.position.set(P.x, P.p.y, P.p.z + .01); NA.material.rotation = -W.yaw - D; NA.scale.setScalar(n ? .07 : .08); NA.material.opacity = ss(cl(ME.on)); } }   /* 地磁気の像の中に、磁北を指す矢（見る向きに合わせて回る） */
  { const nm2 = MK.w.find(m => m.n); if (nm2 && ME.on > .05) { if (!NL) { NL = LB.clone(); NL.material = LB.material.clone(); const c = document.createElement("canvas"); c.width = 512; c.height = 96; const x = c.getContext("2d"); x.font = "500 60px 'Shippori Mincho','Hiragino Mincho ProN',serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 9; x.strokeStyle = "rgba(4,18,24,.55)"; x.strokeText("北", 256, 50); x.shadowColor = "rgba(120,220,230,.9)"; x.shadowBlur = 16; x.fillStyle = "#fffdf4"; x.fillText("北", 256, 50); NL.material.map = new THREE.CanvasTexture(c); NL.material.map.colorSpace = THREE.SRGBColorSpace; HUD.add(NL); } const l = HUD.worldToLocal(mvA.copy(nm2.v)); if (l.z < -.8) { NL.visible = true; NL.position.copy(l).add(mvA.set(0, .45 * (-l.z / 9), 0)); NL.scale.set(5.3 * .5 * (-l.z / 9), .5 * (-l.z / 9), 1); NL.material.opacity = ss(cl(ME.on)) * .9; } else NL.visible = false; } else if (NL) NL.visible = false; }
  if (LB) { const P = pts[ME.sel] || pts[0]; LB.position.set(P.x, P.p.y + (n ? .115 : .14), P.p.z);   /* スマホは上の字から離す */   /* 字は像の外（上）へ */ LB.material.opacity = ss(cl((ME.on-.46)/.44)) * .9; { const px=innerHeight*cam.projectionMatrix.elements[5]/(-2*P.p.z);
 const ink=LB.userData.ink;
 let h=n?.085:.1;
 if(px>0 && innerWidth>40 && ink>0 && !cam.isArrayCamera){
  const extent=(innerWidth/2-12)/px;
  h=Math.min(Math.max(h,(LB.userData.sub?12*200/44:16*200/64)/px),extent/ink);
  const bound=Math.max(0,extent-ink*h);
  LB.position.x=cl(P.x,-bound,bound);
 }
 if(glove359&&px>0){
    const gap359=Math.min(72,innerWidth*.145,innerHeight*.081)+12;
    h=Math.min(h,64/px);
    LB.position.y=P.p.y+gap359/px+h*.3;
 }
 LB.scale.set(LB.userData.w * h, h, 1); LB.position.y += h * .2; } LB.visible = ME.on > .02 && t?.shape!=='glasses'; }
}
/* 景色の見どころ：像から細い光が届き、その所が明るむ（ミツバチ＝花の的・コウモリ＝声を返す所・地磁気＝線の沈む先） */
const MK = { t: 0, w: [] }, mvA = V3(0, 0, 0);
const inView = v => { const q = mvA.copy(v).project(cam); return q.z < 1 && Math.abs(q.x) < .8 && q.y > -.55 && q.y < .75; };
function seeMarks(now) {
  if (now - MK.t > .4) { MK.t = now; MK.w = []; const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw), cp = cam.position;
    // Keep the nectar pattern in the depth-tested scene, never on the HUD.
    if (mode === "sight-bee") return [];
    else if (mode === "hear-bat" && W.hitCol) { for (const a of [-.22, 0, .22]) { const c = Math.cos(a), sn = Math.sin(a), dx = fx * c - fz * sn, dz = fz * c + fx * sn; for (let d = 1.5; d < 18; d += .4) { const x = cp.x + dx * d, z = cp.z + dz * d; if (W.hitCol(x, z, .2)) { const w = V3(x - dx * .2, Math.max(gy(x, z) + .6, cp.y - .25), z - dz * .2); if (inView(w)) MK.w.push({ v: w, r: .1 + .12 * (1 - d / 18), s: 1.15 - d / 18 }); break;   /* 近い返事ほど大きく強く */ } } } }
    else if (mode === "magnet-field") { for (const d of [4, 7]) { const w = V3(cp.x + fx * d, 0, cp.z + fz * d); w.y = gy(w.x, w.z) + .02; if (inView(w)) MK.w.push({ v: w, r: .1 }); } const D = -8 * Math.PI / 180, nw = V3(cp.x + Math.sin(D) * 9, 0, cp.z - Math.cos(D) * 9); nw.y = gy(nw.x, nw.z) + .3; if (inView(nw)) MK.w.push({ v: nw, r: .22, n: 1 }); }   /* 線の向かう先＝磁北（西へ約 8°） */ }
  const k = ss(cl(ME.on)); return MK.w.map(m => { const l = HUD.worldToLocal(mvA.copy(m.v)).clone(); return l.z < -.8 ? { p: l, r: m.r * 1.5, k: k * Math.min(1, m.s || 1) } : null; }).filter(Boolean);
}
let LB = null, NL = null, PL = null, NA = null;
/* ずれの一言（人とのちがい。事実だけを短く） */
const ZURE = { "sight-bee": "人に見えない紫外が見える", "sight-papilio": "紫外から赤まで、視細胞は 6 種", "sight-dog": "赤と緑の見分けがつきにくい", "hear-bat": "人に聞こえない高い声のこだま", "time-fly": "人より細かく時を刻む", "time-turtle": "人より粗く時を刻む", "magnet-field": "人には意識できない地磁気の向き" };
function labelDraw(s) { if (!s) return; const sub = ZURE[mode] || "", c = LB ? LB.material.map.image : document.createElement("canvas"); c.width = 1024; c.height = 200; const x = c.getContext("2d"); x.clearRect(0, 0, 1024, 200); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  let widthInk=0; const put = (t, y, px, lw) => { x.font = `500 ${px}px 'Shippori Mincho','Hiragino Mincho ProN',serif`; if(!lw||px===64){
 const m=x.measureText(t);
 widthInk=Math.max(widthInk,m.width/2,m.actualBoundingBoxLeft||0,m.actualBoundingBoxRight||0);
 } x.shadowColor = "rgba(0,8,12,.85)"; x.shadowBlur = 18; x.lineWidth = lw + 4; x.strokeStyle = "rgba(2,12,16,.5)"; x.strokeText(t, 512, y); x.shadowBlur = 0; x.lineWidth = lw; x.strokeStyle = "rgba(2,12,16,.8)"; x.strokeText(t, 512, y); x.shadowColor = "rgba(120,220,230,.9)"; x.shadowBlur = 16; x.fillStyle = "#fffdf4"; x.fillText(t, 512, y); };
  put(s, 62, 64, 10); if (sub) { x.globalAlpha = 1; put(sub, 150, 44, 11); put(sub, 150, 44, 0); }   /* 二行目は影を太く・二度塗りで細く薄く見えない */   /* 明るい空でも読める縁取りの影（板なし） */
  if (!LB) { const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; LB = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, blending: THREE.NormalBlending, toneMapped: false })); LB.renderOrder = 7; HUD.add(LB); } else LB.material.map.needsUpdate = true; LB.userData.w = 1024 / 200;
 LB.userData.sub=!!sub;
 LB.userData.ink=(widthInk+12)/200; }

/* ---- その場に置くもの（島の中の 3D） */
const add = o => { o.visible = false; o.frustumCulled = false; S.add(o); return o; };
/* 花の的：ミツバチの目のときだけ、花の真ん中に紫外を吸う所が浮かぶ（模式） */
/* nectar313: a schematic nectar guide, not measured ultraviolet reflectance */
let FL=null;
const floral313=[],buds313=[];
function find313(){
 floral313.length=buds313.length=0;
 S.traverse(o=>{
  if(o.userData?.corolla313)buds313.push(o);
  if(o.isInstancedMesh&&o.geometry.attributes.aSp&&o.material?.map?.userData?.nectar313)floral313.push(o);
 });
}
function update313(){
 if(!FL)return;
 const attrs=FL.geometry.attributes,p=attrs.position,r=attrs.aR;
 const v=new THREE.Vector3(),m=new THREE.Matrix4(),cp=cam.position;
 let n=0;
 const normal=new THREE.Vector3();
 function add313(radius,axis,flower){
  normal.set(...axis).transformDirection(flower);
  if(n>=p.count||v.distanceToSquared(cp)>20*20)return;
  p.setXYZ(n,v.x,v.y,v.z);r.setX(n,radius);attrs.aN.setXYZ(n,normal.x,normal.y,normal.z);n++;
 }
 for(const bud of buds313){
  if(!bud.parent||!bud.visible||!bud.parent.visible||!bud.parent.parent?.visible)continue;
  bud.getWorldPosition(v);v.addScaledVector(normal.set(0,1,0).transformDirection(bud.matrixWorld),bud.isGroup ? .0165 : .009);add313(.044,[0,1,0],bud.matrixWorld);
 }
 for(const o of floral313){
  if(!o.parent||!o.visible||!o.parent.visible)continue;
  const chunk=o.userData.c;
  if(chunk&&Math.hypot(chunk[0]-cp.x,chunk[1]-cp.z)>35)continue;
  o.updateWorldMatrix(true,false);
  const atlas=o.material.map.userData.nectar313,sp=o.geometry.attributes.aSp;
  for(let i=0;i<o.count;i++){
   const k=sp.getX(i),heads=atlas[k];if(!heads)continue;
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);
   v.setFromMatrixPosition(m);
   if(v.distanceToSquared(cp)>441)continue;
   const radius=Math.hypot(m.elements[0],m.elements[1],m.elements[2])*(k===1?.075:.055);
   for(const [x,y] of heads){
    v.set(x,y,0).applyMatrix4(m);add313(radius,[0,0,1],m);
    v.set(0,y,-x).applyMatrix4(m);add313(radius,[1,0,0],m);
   }
  }
 }
 p.needsUpdate=r.needsUpdate=attrs.aN.needsUpdate=true;
 FL.geometry.setDrawRange(0,n);FL.n=n;
}
function flowers(){
 if(FL)return;
 const g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(4096*3),3));
 g.setAttribute("aR",new THREE.BufferAttribute(new Float32Array(4096),1));
 g.setAttribute("aN",new THREE.BufferAttribute(new Float32Array(4096*3),3));
 g.setDrawRange(0,0);
 FL=add(new THREE.Points(g,new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:true,toneMapped:false,
 uniforms:{uS:{value:900}},
 vertexShader:`uniform float uS;attribute float aR;attribute vec3 aN;varying float opacity313;varying vec3 guide314;varying float size366;
 void main(){
  vec4 m=modelViewMatrix*vec4(position,1.);
  float d=max(.05,-m.z),px=2.*aR*uS/d;
  vec3 axis=normalize(mat3(modelViewMatrix)*aN);
  vec2 projected=vec2(axis.x,-axis.y);
  float face=abs(dot(axis,normalize(-m.xyz)));
  guide314=vec3(length(projected)>.0001?normalize(projected):vec2(1.,0.),max(.18,face));
  opacity313=(1.-smoothstep(6.,15.,d))*smoothstep(.75,2.5,px)*smoothstep(.04,.31,face);
  m.xyz*=1.-min(.002,.0015/d);
  float close365=1.-smoothstep(1.,3.,d);
  opacity313*=1.-.19*close365;
  gl_Position=projectionMatrix*m;gl_PointSize=clamp(px*(1.-.14*close365),1.,160.);size366=gl_PointSize;
 }`,
 fragmentShader:`varying float opacity313;varying vec3 guide314;varying float size366;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  p+=guide314.xy*dot(p,guide314.xy)*(1./guide314.z-1.);
  float r=length(p);
  /* 12-20 採点：まん中の丸と星が小さな顔に見えた＝放射状の蜜標に（花びらの付け根ほど暗く、外へ向かって花びらの色に戻る。紫外を吸う所が暗い・模式） */
  /* 花の向きは一輪ずつ違うので、角度で形を付けない（すじが花びらのあいだに落ちて星の影に見えた）。付け根から外へ、なだらかに薄れる */
  float base=1.-smoothstep(.08,.66,r);
  float alpha=base*.88*opacity313;
  if(alpha<.02)discard;
  gl_FragColor=vec4(mix(vec3(.17,.08,.28),vec3(.06,.02,.13),base),alpha);
 }`
 })));
 find313();update313();
 if(!window.__yume?.collidersReady)window.addEventListener("yume-ready",()=>{find313();update313()},{once:true});
}

/* 風に乗った葉：時間の目で見る物。ハエの目では 1/4 の速さ */
let LF = null; const LN = MOB ? 46 : 90; function leaves() {
  if (LF) return; const g = new THREE.PlaneGeometry(.075, .042, 4, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .0375, v = p.getY(i) / .021; p.setY(i, p.getY(i) * Math.sqrt(Math.max(0, 1 - u * u)) * 1.05); p.setZ(i, Math.abs(v) * .004 - u * u * .006); } g.computeVertexNormals();
  LF = add(new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), LN)); LF.gh = add(new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: .3, depthWrite: false, color: 0xffe9c4 }), LN * 3)); LF.d = []; const c = new THREE.Color(); for (let i = 0; i < LN; i++) { LF.d.push({ x: 0, y: -99, z: 0, p: Math.random() * 6.3, s: .75 + Math.random() * .6, r: .7 + Math.random() }); LF.setColorAt(i, c.setHSL(.09 + Math.random() * .16, .5, .3 + Math.random() * .16)); }
}
function stepLeaves(dt, now) { const d0 = dt * (hold > .5 ? 1 : window.__tk || 1); LF.t = (LF.t || 0) + d0; const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw); const wx = 1.5, wz = -.5;
  LF.d.forEach((l, i) => { const dx = l.x - W.x, dz = l.z - W.z; if (l.y < -50 || dx * dx + dz * dz > 90 || dx * fx + dz * fz < -2.5 || l.y < gy(l.x, l.z) + .03) { const a = (Math.random() - .5) * 1.5, r = 1.8 + Math.random() * 6.5, c = Math.cos(a), s = Math.sin(a); const first = l.y < -50; l.x = W.x + (fx * c - fz * s) * r; l.z = W.z + (fx * s + fz * c) * r; l.y = gy(l.x, l.z) + (first ? .3 + Math.random() * 2.4 : 1.6 + Math.random() * 1.3); }
    l.x += (wx + Math.sin(LF.t * 2.1 * l.r + l.p) * .9) * d0; l.z += (wz + Math.cos(LF.t * 1.7 * l.r + l.p) * .7) * d0; l.y += (-.42 + Math.sin(LF.t * 3.1 * l.r + l.p * 2) * .38) * d0;
    eu.set(LF.t * 5 * l.r + l.p, LF.t * 3.3 * l.r, Math.sin(LF.t * 4 + l.p)); m4.compose(tA.set(l.x, l.y, l.z), qA.setFromEuler(eu), tB.setScalar(l.s)); LF.setMatrixAt(i, m4); if (mode === "time-fly") { const H = l.h || (l.h = []); if (!H.length || LF.t - H[0].t > .055) { H.unshift({ t: LF.t, m: m4.clone() }); H.length = Math.min(4, H.length); if (H[1] && Math.hypot(H[1].m.elements[12] - l.x, H[1].m.elements[14] - l.z) > .5) H.length = 1; } for (let k = 0; k < 3; k++) LF.gh.setMatrixAt(i * 3 + k, (H[k + 1] || H[0]).m); } }); LF.gh.visible = mode === "time-fly"; LF.gh.instanceMatrix.needsUpdate = true; LF.instanceMatrix.needsUpdate = true; }
/* 太陽の道：足もとに置いた小さな空。夏至・今日・冬至の弧と、棒の影（北緯 34.4°・北＝-z） */
let SUN = null, SKY = null; const LAT = 34.4 * Math.PI / 180; const sunAt = (dec, h) => { const al = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(h)), az = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(LAT) - Math.tan(dec) * Math.cos(LAT)); return V3(-Math.sin(az) * Math.cos(al), Math.sin(al), Math.cos(az) * Math.cos(al)); };
function label(t, col) { const c = document.createElement("canvas"); c.width = 256; c.height = 80; const x = c.getContext("2d"); x.font = '600 46px "Shippori Mincho","Hiragino Mincho ProN",serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 9; x.lineJoin = "round"; x.strokeStyle = "rgba(0,10,14,.75)"; x.strokeText(t, 128, 42); x.fillStyle = col; x.fillText(t, 128, 42); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.scale.set(.46, .144, 1); return s; }
function sunBuild() {
  if (SUN) return; const d = new Date(), doy = (d - new Date(d.getFullYear(), 0, 0)) / 864e5, dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (doy + 10) / 365.25), g = add(new THREE.Group()), E = 23.44 * Math.PI / 180, r = 1; g.traverse(o => o.frustumCulled = false);
  const line = (pts, c, w, o = 1) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, w, 6), new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, fog: false, toneMapped: false })); g.add(m); return m; };
  const arc = (dc, c, w) => { const h0 = Math.acos(cl(-Math.tan(LAT) * Math.tan(dc), -1, 1)), L = []; for (let i = 0; i <= 48; i++) L.push(sunAt(dc, -h0 + 2 * h0 * i / 48).multiplyScalar(r)); line(L, c, w); return sunAt(dc, 0); };
  const ring = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * 2 * Math.PI; ring.push(V3(Math.sin(a) * r, .012, Math.cos(a) * r)); } line(ring, 0xf2fbff, .004, .9); line([V3(0, .012, -r), V3(0, .012, -r * .5), V3(0, .012, r)], 0xf2fbff, .003, .5);
  const gnom = .3, sticks = [[E, 0xffc46b, "夏至"], [dec, 0xfff6e0, "今日"], [-E, 0x9fd8ff, "冬至"]], near = Math.abs(Math.abs(dec) - E) < .035; line([V3(0, 0, 0), V3(0, gnom * .5, 0), V3(0, gnom, 0)], 0xf2fbff, .009);
  sticks.forEach(([dc, c, n], i) => { const s = arc(dc, c, i === 1 ? .011 : .007), len = gnom * Math.hypot(s.x, s.z) / s.y; line([V3(0, .016 + i * .003, 0), V3(0, .016 + i * .003, -len / 2), V3(0, .016 + i * .003, -len)], c, i === 1 ? .012 : .009, .95); const l = label(n, "#" + c.toString(16).padStart(6, "0")); l.position.copy(s).multiplyScalar(r + .09); if (near && i === 1) l.position.x += .34; g.add(l); });
  const nl = label("北", "#f2fbff"); nl.position.set(0, .08, -r - .1); g.add(nl);
  const h = (d.getHours() + d.getMinutes() / 60 - 12 + (134.9 - 135) / 15) * 15 * Math.PI / 180; let s = sunAt(dec, h), low = s.y < 0; if (low) s = sunAt(dec, 0); const b = new THREE.Mesh(new THREE.SphereGeometry(.042, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe9b0, fog: false, toneMapped: false })); b.position.copy(s).multiplyScalar(r); g.add(b); g.traverse(o => o.frustumCulled = false); SUN = g;
  SKY = add(new THREE.Group()); sticks.forEach(([dc, c], i) => { const h0 = Math.acos(cl(-Math.tan(LAT) * Math.tan(dc), -1, 1)), L = []; for (let j = 0; j <= 60; j++) L.push(sunAt(dc, -h0 + 2 * h0 * j / 60).multiplyScalar(150)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 90, i === 1 ? .5 : .32, 6), new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false })); m.frustumCulled = false; SKY.add(m); });
}
/* 雨の粒：地形の傾きに沿って下る（線に直角）。水に着いたら消える */
let RN = null; const RC = MOB ? 90 : 190; function rainBuild() { if (RN) return; const g = new THREE.SphereGeometry(.5, 8, 6); g.scale(.024, .016, .34); RN = add(new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xbff4ff, fog: false, toneMapped: false }), RC)); RN.d = Array.from({ length: RC }, () => ({ x: 0, y: 0, z: 0, vx: 0, vz: 0, a: 1e9, l: 0 })); }
function rain(reset) { if (!RN) rainBuild(); if (reset) RN.d.forEach(d => d.a = 1e9); }
function stepRain(dt) { const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw), e = .5; RN.f = (RN.f || 0) + 1;
  RN.d.forEach((d, i) => { if (d.a > d.l) { const r = 1.6 + Math.pow(Math.random(), .7) * 15, a = (Math.random() - .5) * 1.7, c = Math.cos(a), s = Math.sin(a); const n = d.l === 0; d.x = W.x + (fx * c - fz * s) * r; d.z = W.z + (fx * s + fz * c) * r; d.l = 2 + Math.random() * 3; d.a = n ? Math.random() * d.l : 0; d.g = 1; }
    d.a += dt; if (d.g || (RN.f + i) % 8 === 0) { d.g = 0; const y = d.y = gy(d.x, d.z), gx = (gy(d.x + e, d.z) - gy(d.x - e, d.z)) / (2 * e), gz = (gy(d.x, d.z + e) - gy(d.x, d.z - e)) / (2 * e), s = Math.hypot(gx, gz) || 1e-6, v = Math.min(2.6, .35 + Math.sqrt(s) * 2.6); d.sl = s; d.vx = -gx / s * v; d.vz = -gz / s * v; if (y < SEA + .05) d.a = 1e9; }
    d.x += d.vx * dt; d.z += d.vz * dt; d.y -= Math.min(1, d.sl) * Math.hypot(d.vx, d.vz) * dt; const f = Math.sin(Math.PI * cl(d.a / d.l)); tA.set(d.x, d.y + .09, d.z); tB.set(d.x + d.vx, d.y + .09 - d.sl * Math.hypot(d.vx, d.vz), d.z + d.vz); m4.lookAt(tB, tA, tC2.set(0, 1, 0)); qA.setFromRotationMatrix(m4); m4.compose(tA, qA, tB.setScalar(Math.max(.001, f))); RN.setMatrixAt(i, m4); }); RN.instanceMatrix.needsUpdate = true; }
/* 地磁気の線：どこでも平行。歩いても場所に留まる（格子は世界に固定） */
let MG = null; function magBuild() { if (MG) return; const D = -8 * Math.PI / 180, I = 48 * Math.PI / 180, dir = V3(Math.sin(D) * Math.cos(I), -Math.sin(I), -Math.cos(D) * Math.cos(I)), g = new THREE.CylinderGeometry(.011, .011, 9, 6, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir)); const N = 11; MG = add(new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: U.uT, uD: { value: dir }, uE: U.uE, uO: { value: V3(0, 0, 0) } }, vertexShader: `uniform vec3 uO;varying vec3 vP;void main(){vec4 w=instanceMatrix*vec4(position,1.);w.xyz+=uO;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 vP;uniform vec3 uD,uE;uniform float uT;void main(){float s=dot(vP,uD),f=fract(s*.55-uT*.5);float d=distance(vP,uE);float a=(.4+.6*smoothstep(.55,1.,f))*smoothstep(17.,7.,d)*smoothstep(1.2,2.6,d);gl_FragColor=vec4(mix(vec3(.72,.62,1.),vec3(.95,.92,1.),smoothstep(.6,1.,f)),a);}` }), N * N)); MG.st = 2.4; for (let i = 0; i < N * N; i++) { const a = i % N - 5, b = Math.floor(i / N) - 5; MG.setMatrixAt(i, m4.makeTranslation(a * 2.4 + (b & 1) * 1.2, 1.2, b * 2.4)); } }
function stepMag() { const s = MG.st; MG.material.uniforms.uO.value.set(Math.round(W.x / s) * s, Math.round(W.y * 2) / 2, Math.round(W.z / (2 * s)) * 2 * s); U.uE.value.setFromMatrixPosition(cam.matrixWorld); }

const inLake = (x, z) => !!(Z2 && Z2.LAKE) && Math.hypot(x - Z2.LAKE.x, z - Z2.LAKE.z) < Math.max(Z2.LAKE.a, Z2.LAKE.b) * 1.15 && Z2.H(x, z) < Z2.LW;
const gT = (x, z) => W.room ? W.y : W.onPier && W.onPier(x, z) ? gy(x, z) : Z2 ? Math.max(Z2.H(x, z), inLake(x, z) ? Z2.LW : -99) : gy(x, z);   /* 土の面（館の床や壇はふくめない） */
/* 歩く人のまわり 48 m の地面の高さ（64×64）。手の空いたこまに少しずつ作りかえる */
const HMN = 64, HMA = [0, 1].map(() => new THREE.DataTexture(new Float32Array(HMN * HMN), HMN, HMN, THREE.RedFormat, THREE.FloatType)); const HMJ = { row: -1, x: 0, z: 0, i: 0, cx: 1e9, cz: 0 }; { const lin = R.extensions.has("OES_texture_float_linear"); HMA.forEach(t => { t.minFilter = t.magFilter = lin ? THREE.LinearFilter : THREE.NearestFilter; }); }
function heights(all) { const J = HMJ; if (J.row < 0 && (Math.hypot(W.x - J.cx, W.z - J.cz) > 4 || all && Math.hypot(W.x - J.cx, W.z - J.cz) > 12)) { J.row = 0; J.x = W.x; J.z = W.z; } if (J.row < 0) return;
  const t = HMA[J.i], a = t.image.data, n = all ? HMN : 3; for (let k = 0; k < n && J.row < HMN; k++, J.row++) for (let i = 0; i < HMN; i++) { const x = J.x + ((i + .5) / HMN - .5) * 48, z = J.z + ((J.row + .5) / HMN - .5) * 48; a[J.row * HMN + i] = gT(x, z); }
  if (J.row >= HMN) { J.row = -1; J.cx = J.x; J.cz = J.z; t.needsUpdate = true; U.uHM.value = t; U.uHO.value.set(J.x, J.z, 48); J.i ^= 1; } }
/* 切り通しの置き場所：碧の向こう。歩くとついてくる */
const seatP = V3(0, 0, 0), seatT = V3(0, 0, 0); 
const LAYERS = {   /* 上から五つ：厚さ m・色・石の多さ。島の地形（扇状地・段丘・浜・岩山）に合わせた模式 */
  forest: [[.07, 0x54402a, 0], [.42, 0x2b221b, .02], [.4, 0x63482f, .12], [.5, 0x927049, .35], [1, 0xa08a68, .75]], town: [[.12, 0x8b8578, .55], [.35, 0x6b5a45, .25], [.25, 0x3c3128, .04], [.4, 0xa58f69, .1], [1, 0x8d8069, .8]],
  beach: [[.22, 0xd8c7a0, 0], [.1, 0xa89a86, .5], [.4, 0xcdb98d, .03], [.12, 0x8d8374, .65], [1, 0xb5a27a, .1]], port: [[.2, 0x8a9a8c, 0], [.2, 0x7f8c80, 0], [1, 0xb3a37e, .06], [.2, 0x9c8f72, .3], [1, 0x8d8069, .3]],
  lake: [[.1, 0x3d3a22, 0], [.4, 0x241d17, 0], [.35, 0x4b4a41, 0], [.45, 0x6a695e, .04], [1, 0x8d8069, .6]], lab: [[.08, 0x4a3826, 0], [.28, 0x33281f, 0], [.4, 0x8a6238, .05], [.8, 0x9b8a6c, .85], [1, 0x8c8474, .5]],
  rock: [[.06, 0x4a3826, 0], [.14, 0x3a2c20, .15], [.25, 0x7d6548, .7], [.4, 0x8d877a, .9], [1, 0x77736b, .25]] };
const lay = p => LAYERS[{ lh: "rock", iwaya: "rock", hill: "rock", field: "forest", room: "town" }[p] || p] || LAYERS.forest;
function seat(snap) { const n = NAR(), fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw), w = n ? 1.75 : 1.8, f = (n ? 3.75 : 3.05) + w; if (snap && Math.hypot(W.x - HMJ.cx, W.z - HMJ.cz) > 12) { HMJ.row = -1; heights(1); }
  const k = snap ? 1 : .2; let f2 = f; while (f2 > 1.9 && (dh => dh > 1 || dh < -1.9)(gT(W.x + fx * f2, W.z + fz * f2) - W.y)) f2 -= .3; seatT.set(W.x + fx * f2, 0, W.z + fz * f2); seatP.lerp(seatT, k); const A = U.uPA.value; A.set(A.x + (-fz - A.x) * k, A.y + (fx - A.y) * k).normalize(); seatP.y = gy(seatP.x, seatP.z); U.uPit.value.copy(seatP); U.uPR.value.set(0, w, 1.9);
  const p = place(); if (p !== seat.p) { seat.p = p; lay(p).forEach(([h, c, g], i) => { U.uLy.value[i].set((c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, h); U.uLg.value[i] = g; }); } const wt = W.onPier && W.onPier(seatP.x, seatP.z) || (Z2 ? Z2.H(seatP.x, seatP.z) : gy(seatP.x, seatP.z)) < SEA || inLake(seatP.x, seatP.z) ? cl(gT(seatP.x, seatP.z) - (Z2 ? Z2.H(seatP.x, seatP.z) : gy(seatP.x, seatP.z)), .25, 1.25) : 0; U.uWet.value = wt;
}

/* ---- 音：選んだ道具のときだけ、小さく（その場で合成・外の音は使わない） */
let ac = null, batN = 0; const AC = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { } return ac; };
function chirp(t, v, dur = .05) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(8000, t); o.frequency.exponentialRampToValueAtTime(4500, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(1e-4, t + dur); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .02); }
function batStep() { const n = Math.floor((vt() - U.t0.value) / 1.5); if (n < batN || hold > .5) return; batN = n + 1; if (!AC()) return; const t = ac.currentTime + .01; chirp(t, .05); const fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw); /* こだま：前の幹・壁までの往復（10 倍にのばした時間） */ let k = 0; for (const a of [-.45, 0, .45]) { const c = Math.cos(a), s = Math.sin(a), dx = fx * c - fz * s, dz = fx * s + fz * c; for (let d = 1.5; d < 22; d += .5) if ((W.hitCol && W.hitCol(W.x + dx * d, W.z + dz * d, .1)) || gy(W.x + dx * d, W.z + dz * d) > W.y + 1.4) { chirp(t + 2 * d / 34, .03 * Math.exp(-d * .07)); k++; break; } } }
const HAND = { 水: ["ひやり", 500, .5, .3], 砂: ["さらさら", 5200, .6, .3], 石: ["ざらざら", 1500, 1.4, .13], 木: ["ごつごつ", 420, 2.5, .1], 葉: ["かさかさ", 3800, 1.2, .18], 土: ["しっとり", 260, .9, .16] };
function touch(x, y) {
  U.uPI.value.copy(cam.projectionMatrixInverse); U.uCW.value.copy(cam.matrixWorld); probeM.uniforms.uQ.value.set(x / innerWidth, 1 - y / innerHeight); if (!rt) return false; quad(probeM, PRT); const b16 = new Uint16Array(4), c = new Uint8Array(4); R.readRenderTargetPixels(PRT, 0, 0, 1, 1, b16); const b = Array.from(b16, v => THREE.DataUtils.fromHalfFloat(v)); try { R.readRenderTargetPixels(rt, Math.floor(x / innerWidth * rt.width), Math.floor((1 - y / innerHeight) * rt.height), 1, 1, c); } catch (e) { }
  if (b[3] > 2) return false; const p = V3(b[0], b[1], b[2]), d = p.distanceTo(cam.position); if (d > 20) return false;
  const g = gy(p.x, p.z), ny = b[3], LK = U.uLake.value, r = c[0], gr = c[1], bl = c[2], green = gr > r * 1.06 && gr > bl * 1.1, pl = place(), lake = Math.hypot(p.x - LK.x, p.z - LK.y) < LK.z && Math.abs(p.y - LK.w) < .15;
  const k = ny > .8 && (p.y < SEA + .12 || lake) ? "水" : green ? "葉" : ny > .6 && p.y < g + .25 ? (pl === "port" ? "木" : pl === "beach" ? "砂" : pl === "forest" ? "土" : pl === "hill" || pl === "field" ? "土" : "石") : ny < .5 && r > bl * 1.25 ? "木" : "石";
  const a = U.uTap.value, n = touch.n = ((touch.n || 0) + 1) % 4; a[n].set(p.x, p.y, p.z, vt()); const h = HAND[k]; clearFeelTag();feel.textContent = h[0]; feel.animate([{ opacity: 0, transform: `translate(-50%,-30%) translate(${cl(x, 60, innerWidth - 60)}px,${y - 34}px)` }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .7 }, { opacity: 0, transform: `translate(-50%,-90%) translate(${cl(x, 60, innerWidth - 60)}px,${y - 34}px)` }], { duration: 1500, easing: "ease-out" });
  try { navigator.vibrate && navigator.vibrate({ 水: [40], 砂: [6, 14, 6, 14, 6], 石: [18, 12, 18], 木: [26, 20, 14], 葉: [8, 10, 8], 土: [30] }[k]); } catch (e) { }
  setTimeout(() => { if (!AC()) return; const N = ac.sampleRate * h[3] | 0, bf = ac.createBuffer(1, N, ac.sampleRate), q = bf.getChannelData(0); for (let i = 0; i < N; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / N, 2) * (.5 + .5 * Math.abs(Math.sin(i / ac.sampleRate * (k === "砂" || k === "葉" ? 90 : 40)))); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = bf; f.type = "bandpass"; f.frequency.value = h[1]; f.Q.value = h[2]; v.gain.value = .22; s.connect(f); f.connect(v); v.connect(ac.destination); s.start(); }, 0); return true;
}
/* 景色を押しているあいだは、人の見え方。離すと道具の見え方へ戻る（歩かない） */
let hT=0,hd=null,upT=0;
function resetHeld(){clearTimeout(hT);clearTimeout(upT);hd=null;held=false}
for(const name of ['pagehide','blur','orientationchange','resize'])addEventListener(name,resetHeld);
document.addEventListener('visibilitychange',resetHeld);
addEventListener('pointerdown',e=>{
 if(!W.on||!cur||!document.getElementById('v').contains(e.target)||e.isPrimary===false)return;
 resetHeld();hd={x:e.clientX,y:e.clientY,id:e.pointerId};
 hT=setTimeout(()=>{if(hd&&W.on&&cur&&!document.hidden)held=true},220)
},true);
addEventListener('pointermove',e=>{
 if(hd&&hd.id===e.pointerId&&!held&&Math.abs(e.clientX-hd.x)+Math.abs(e.clientY-hd.y)>8)resetHeld()
},true);
addEventListener('pointercancel',e=>{if(hd&&hd.id===e.pointerId)resetHeld()},true);
addEventListener('pointerup',e=>{
 if(!hd||hd.id!==e.pointerId)return;
 clearTimeout(hT);hd=null;upT=setTimeout(()=>{held=false},0)
},true);
const tap = (x, y) => held || (mode === "touch-ground" && hold < .5 && touch(x, y));   /* true＝歩かない */

/* ---- 毎こま */
let lt = performance.now(), lineT = 0, batQ = 0;
function render(S, cam) {
  const n = performance.now(), dt = Math.min(.05, (n - lt) / 1000); lt = n; since += dt; U.uT.value = vt(); hold += ((held ? 1 : 0) - hold) * Math.min(1, dt * 16); if (hold < .01) hold = 0; U.uK.value = K1 * (1 - hold);
  window.__tk = mode === "time-fly" && hold < .5 ? .25 : 1; W.eyeUp = mode === "role-child" && hold < .5 ? 1 : 0;
  if (cur && n - lineT > 400) { lineT = n; line(); }
  heights(); W.nearAv = mode === "dig-strata" ? 1 : 0;   /* 12-13 スマホは道具を使うあいだ碧が近くへ来る＝碧と像を大きく */ const on = (o, m) => { if (o) o.visible = mode === m && hold < .5; return o && o.visible; };
  if(on(FL,"sight-bee")&&W.on){
    if(!FL.userData.next313||n>=FL.userData.next313){update313();FL.userData.next313=n+300}
    FL.material.uniforms.uS.value=R.getDrawingBufferSize(sz).y/(2*Math.tan(cam.fov*Math.PI/360));
  }
  if(FL&&!W.on)FL.visible=false;
  if (LF) { LF.visible = mode === "time-fly" || mode === "time-turtle"; if (LF.visible) stepLeaves(dt, n / 1000); else LF.gh.visible = false; }
  if (mode === "dig-strata") seat(); if (on(SUN, "sun-arc")) { const nn = NAR(), f = nn ? 3 : 3.3, s0 = nn ? -.12 : -1.15, fx = -Math.sin(W.yaw), fz = -Math.cos(W.yaw); SUN.position.set(W.x + fx * f - fz * s0, W.y + (nn ? 1 : 1.1), W.z + fz * f + fx * s0); SUN.scale.setScalar((nn ? .62 : .85) * ss(cl(since * 3 + .3))); }
  if (on(SKY, "sun-arc")) SKY.position.copy(cam.position); if (on(RN, "dig-water")) stepRain(dt); if (on(MG, "magnet-field")) stepMag(); if (mode === "hear-bat" && !batQ) { batQ = 1; setTimeout(() => { batQ = 0; if (mode === "hear-bat") batStep(); }, 30); }
  stepTools(dt, n / 1000); if (mode === "time-turtle" && hold > .5) { R.render(S, cam); } else LENS.draw(S, cam); if (HUD.visible && (ME.t || ME.on > .004)) { const a = R.autoClear; R.autoClear = false; R.clearDepth(); R.render(HS, cam); R.autoClear = a; }
  if (!nav.querySelector(".d28") && (nav.offsetParent !== null || getComputedStyle(nav).display !== "none")) {   /* 12-28 写実の道具の画（dougu28.js）があるときは、景色の上に古い道具を重ねない */ const a = R.autoClear; R.autoClear = false; R.state.buffers.depth.setMask(true); R.clearDepth(); R.render(DS, DC); R.autoClear = a; }
}
window.__itool = { apply, render, pose, tap, modes: OF, place, get mode() { return mode; }, get ready() { return ready; }, info: () => ({ flowers: FL && FL.n, dock: T.map(t => { let n = 0, d = 0; t.g && t.g.traverse(o => { if (o.isMesh) { d++; n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return [t.shape, Math.round(n), d]; }) }) };

/* ---- 手の空いたときに、少しずつ先に組む（押したときには全部できている） */
let ready = false; const TM = []; /* 材質を組みはじめ、少し待つ。compileAsync は、待つあいだに材質が組み直されると消えたものを調べ続けて止まることがある（GL の警告もここから） */
const comp = async (o, c, s = null) => { try { R.compile(o, c, s); } catch (e) { } await new Promise(r => setTimeout(r, 60)); };
const idle = () => new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 30)))(r, { timeout: 400 }));
(async () => {
  const t9 = performance.now(), mk = n => TM.push([n, Math.round(performance.now() - t9)]); window.__itoolT = TM; let waiting=T.slice(); while(waiting.length){await idle();const i=waiting.indexOf(cur);const [next]=waiting.splice(i<0?0:i,1);mkTool(next);} mk("形"); await comp(DS, DC).catch(() => 0); T.forEach(t => t.g.visible = t !== cur && t.k === 0); mk("帯");
  for (const f of [flowers, leaves, sunBuild, rainBuild, magBuild]) { await idle(); f(); }
  await idle(); size(); { const G = new THREE.Scene(); for (const k in MAT) G.add(new THREE.Mesh(FQ.geometry, MAT[k])); G.add(new THREE.Mesh(FQ.geometry, probeM), new THREE.Mesh(FQ.geometry, copyM)); await comp(G, FC).catch(() => 0); }
  mk("面"); /* 島の光の下での材質（身につけたとき用）と、置くものの材質 */
  { const j = []; for (const o of [...T.map(t => t.g), FL, LF, LF.gh, SUN, SKY, RN, MG]) { await idle(); whole(o); const v = o.visible; o.visible = true; j.push(comp(o, cam, S).catch(() => 0)); o.visible = v; } await Promise.all(j); }
  mk("島の光"); for (let i = 0; i < 200 && !(W.av3 && W.av3()); i++) await new Promise(r => setTimeout(r, 100)); await idle(); gloveBuild(); if (GLV) { GLV.parts.forEach(p => p.visible = true); await comp(W._avr, cam, S).catch(() => 0); GLV.parts.forEach(p => p.visible = false); }
  mk("碧"); /* 12-15 手元の道具と光の像も先に組む（はじめて押したときに組んで止まっていた） */
  { for (const t of T) { await idle(); if (t.g) meClone(t); } await idle(); if (!ME.L) { ME.L = makeLight(THREE, HUD, { kind: "lens", dust: 24 }); ME.L.light.removeFromParent();   /* 明るさ 0 の灯りの出入りで、手元の材質が二度組み直されていた */ ME.L.update(.016, { on: 0 }); }
    try { R.compile(HS, cam); } catch (e) { } await idle();
    if (mode === "none") { ME.nm = null; labelDraw("・"); if (LB) LB.visible = false; size(); const glow = () => ME.L.update(.016, { src: V3(0, -.1, -.6), pts: [{ p: V3(0, 0, -.8), x: 0, side: 1 }], sel: 0, on: 1, press: 9, cam: P0, marks: [], px: 900, still: RM, spill: .2, near: .6, power: 1.05, ground: -1.4 });
      for (const t of T) { await idle(); if (mode !== "none" || !t.me) break; glow(); t.me.visible = true; const a = R.getRenderTarget(), c = R.autoClear; R.setRenderTarget(rt); R.autoClear = false; R.render(HS, cam); R.autoClear = c; R.setRenderTarget(a); t.me.visible = false; ME.L.update(.016, { on: 0 }); }   /* 画面には出ない面へ一度描いておく */
      if (mode === "none") ME.L.update(.016, { on: 0 }); } }
  /* 描く面を一度だけ通しておく（はじめての一こまの引っかかりをなくす） */
  for (const k in MAT) { await idle(); if (mode !== "none") break; LENS.m = MAT[k]; const K = U.uK.value; U.uK.value = 0; LENS.draw(S, cam); U.uK.value = K; LENS.m = null; R.autoClear = false; R.state.buffers.depth.setMask(true); R.clearDepth(); R.render(DS, DC); R.autoClear = true; }
  /* 12-20 はじめての一こまで組まれて反応が遅れていたもの（ミツバチの蜜標の点・オサガメの重ね描きの面）を、画面に出ない面へ先に一度通す */
  if (mode === "none" && rt && acc) { await idle(); try { copyM.uniforms.tC.value = rt.texture; copyM.uniforms.uA.value = 1; quad(copyM, acc); accN = 0; } catch (e) { } }
  if (mode === "none" && FL && rt) { await idle(); try { const g = FL.geometry, n0 = g.drawRange.count, v0 = FL.visible, a = R.getRenderTarget(); g.setDrawRange(0, Math.max(1, n0)); FL.visible = true; R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(a); FL.visible = v0; g.setDrawRange(0, n0); } catch (e) { } }
  /* 島の点の光の数は、館や碧が読み込まれるあいだに変わる。そろってからもう一度、同じ物をいまの光の数で組む（はじめて押したときに組み直して止まっていた） */
  for (const o of [...T.map(t => t.g), FL, LF, LF.gh, SUN, SKY, RN, MG]) { await idle(); const v = o.visible; o.visible = true; try { R.compile(o, cam, S); } catch (e) { } o.visible = v; } await idle();
  mk("終"); ready = true; dispatchEvent(new Event("itool-ready"));
})().catch(e => { console.warn("道具の準備", e); ready = true; });
