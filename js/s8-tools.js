/* © mitsulab. HP「02 開発 ① 道具」：森の空き地で、碧の周りに浮かぶ道具に触れると、碧がそれを手に持って試す 3D の場面（2026-12-08 本人）。
   道具は 6 つ（似たものを一つにまとめ、中で切りかえる）。画面の文字と印は細い線の HUD（淡い青緑）。見え方の変化は確かめた事実にもとづく模式（誇張しない）。
   画面に入る手前で読みはじめ、画面の外では描かない。背景は透過（氷川の 3D の上）。 */
import * as THREE from 'three';
import { makeTool, toolEnv, breathe } from './tool-shapes.js?v=1211j';
const box = document.getElementById('s8Stage');
if (box) {
  const EN = () => document.documentElement.getAttribute('data-lang') === 'en';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = p => new URL(p, import.meta.url).href;
  /* 二十四節気（太陽の黄経から。春分＝0） */
  const SEK = ['春分', '清明', '穀雨', '立夏', '小満', '芒種', '夏至', '小暑', '大暑', '立秋', '処暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '啓蟄'];
  const SEKE = ['Spring equinox', 'Clear and bright', 'Grain rain', 'Start of summer', 'Grain buds', 'Grain in ear', 'Summer solstice', 'Minor heat', 'Major heat', 'Start of autumn', 'End of heat', 'White dew', 'Autumn equinox', 'Cold dew', 'Frost descent', 'Start of winter', 'Minor snow', 'Major snow', 'Winter solstice', 'Minor cold', 'Major cold', 'Start of spring', 'Rain water', 'Insects awaken'];
  const d0 = new Date(), doy = (d0 - new Date(d0.getFullYear(), 0, 0)) / 864e5, SK = Math.floor(((doy - 79.5 + 365.2422) % 365.2422) / 365.2422 * 24) % 24;
  /* 道具（公開中の x/02 の道具を、似たものごとに 6 つにまとめた。中の切りかえ＝m） */
  /* 12-10 本人「道具ごとにボタンを出し、機能を操作して使いこなせるように」：道具の中の切りかえ（m）。g＝効く景色の組、s＝何がどう違って見えるか・なぜ（森 x/02 の道具にある事実の範囲） */
  const T = [
    { id: 'see', shape: 'glasses', ja: 'いきものメガネ', en: 'Creature Glasses', m: [
      { id: 'sight', g: 'sight', ja: 'ミツバチ', en: 'Honeybee', s: 'ミツバチの目が受けとる色は紫外（約 340 nm）・青（約 440 nm）・緑（約 540 nm）の三つ。人に見えない紫外を、見える色へ一つずらして示す（模式）。黄色い花には、中心が紫外を吸い、花びらの先は返すものがある。そんな花では、中心が蜂には花びらとくっきり分かれて見える。その模様は、蜂に何を知らせているのだろう。', se: 'A honeybee’s eye takes in UV (~340 nm), blue (~440 nm) and green (~540 nm). Here UV is shifted into colours we can see (a model). Some yellow flowers absorb UV at the centre and reflect it at the petal tips; to a bee, such a centre stands apart, often as a guide to nectar. What is that pattern telling the bee?' },
      { id: 'dog', g: 'dog', ja: '犬', en: 'Dog', cr: '3D：quander「Animated Dog, Shiba Inu」CC BY 4.0（軽量化）', s: '犬の目で色を受ける細胞は二種類（約 429・555 nm）。人の三種類より一つ少ないので、赤と緑が近い色に見える（模式）。細かい所も人よりぼやける。黄色い花と緑の草が、同じような色に寄っていく。色が頼れないとき、犬は何で花を見分けている？', se: 'A dog’s eye has two kinds of colour cells (about 429 and 555 nm), one fewer than ours, so red and green look alike (a model), and fine detail is blurrier. Yellow flowers and green grass drift towards the same colour. When colour can’t be trusted, how does a dog tell a flower apart?' },
      { id: 'pit', g: 'pit', ja: 'マムシ', en: 'Pit viper', s: 'マムシは目と鼻のあいだのくぼみ（ピット）で赤外、つまり熱を感じる。目の像を暗く、温かいものを明るく重ねる模式。体温を自分で保つ人や鳥は明るく、まわりの気温に近い花や石は暗く沈む。いま、この景色でいちばん温かいのはどこ？', se: 'A pit viper senses infrared, that is heat, with pits between eye and nostril. A model: the eye’s image dims and warm things glow. People and birds, who keep their own heat, shine; flowers and stones near air temperature sink into the dark. Right now, what is the warmest thing in this view?' },
      { id: 'batsee', g: 'hear', r: 10, ja: 'コウモリ', en: 'Bat', s: 'アブラコウモリは約 80→45 kHz の声を出し、はね返るこだまで前の物の形と距離をとらえる。声を高さ 1/10 に移して聴かせ、こだまの輪を景色に重ねる模式。', se: 'A Japanese pipistrelle calls at about 80→45 kHz and reads shapes and distances from the echoes. Shifted to 1/10 pitch, with echo rings over the scene (a model).' }] },
    { id: 'listen', shape: 'phones', ja: 'ききみみヘッドホン', en: 'Keen-Ear Headphones', m: [
      { id: 'hear', g: 'hear', r: 10, ja: '高さ 1/10', en: 'Pitch 1/10', s: 'アブラコウモリの声は約 80→45 kHz。人の耳の上限（約 20 kHz）より高いので聴こえない。時間を 10 倍にのばし、高さを 1/10（約 8→4.5 kHz）に移して鳴らす。声が広がるようすを輪で示す（模式）。返ってきた声から、コウモリは何を知るのだろう。', se: 'A Japanese house bat calls at about 80→45 kHz, above our limit of about 20 kHz. Stretched 10× and moved to 1/10 the pitch (about 8→4.5 kHz) it becomes audible; rings show the call spreading (a model). What does a bat learn from the echo that comes back?' },
      { id: 'hear20', g: 'hear', r: 20, ja: '高さ 1/20', en: 'Pitch 1/20', s: '同じコウモリの声を、時間 20 倍・高さ 1/20（約 4→2.25 kHz）に移す。のびた分、一声の中で高さが下がっていく形（周波数が下がる FM の声）が、耳でたどれるようになる。', se: 'The same bat call, 20× longer at 1/20 the pitch (about 4→2.25 kHz). Stretched further, you can follow by ear how the pitch falls within one call (a downward FM call).' }] },
    { id: 'clock', shape: 'dial', ja: 'ときのダイヤル', en: 'Time Dial', m: [
      { id: 'time', g: 'time', tw: .25, ja: 'ハエ', en: 'Fly', s: 'ハエの目は 1 秒を人の約 4 倍の細かさで刻む。その刻みで見ると、落ち葉は 1/4 の速さで、ひらりと舞うのが一枚ずつ追える（模式）。', se: 'A fly’s eye slices a second about 4× finer than ours. At that rate falling leaves drift at a quarter speed and you can follow each one (a model).' },
      { id: 'pigeon', g: 'time', tw: .6, ja: 'ハト', en: 'Pigeon', s: 'ハトの目がちらつきを見分けられるのは毎秒約 100 回まで。人より細かく刻むので、落ち葉が少しゆっくりに見える（目安）。速く飛びながら景色を読む目。', se: 'A pigeon’s eye tells flicker apart up to about 100 times a second, finer than ours, so leaves fall a little slower (a rough guide): an eye for reading the view in fast flight.' },
      { id: 'gecko', g: 'time', tw: 2.2, ja: 'ヤモリ', en: 'Gecko', s: 'トッケイヤモリは毎秒約 20 回。人より粗く刻むので、こまとこまのあいだが長く、落ち葉は速く過ぎていく（目安）。夜に暗い所で光を集める目。', se: 'A tokay gecko’s eye reaches about 20 times a second, coarser than ours, so leaves rush past (a rough guide): an eye that gathers light in the dark.' },
      { id: 'koyomi', g: 'koyomi', sk: -1, ja: '今日の太陽', en: 'Today’s sun', s: '太陽の通り道（黄経）から、今日を二十四節気の一日として見る。空に今日の太陽の道の弧が浮かぶ。', se: 'From the sun’s path, today becomes one day of the 24 solar terms; today’s arc appears in the sky.' },
      { id: 'geshi', g: 'koyomi', sk: 6, ja: '夏至', en: 'Midsummer', s: '夏至の太陽は、一年でいちばん高い弧をえがく（東京で南中の高さ約 78°）。昼がいちばん長い日。', se: 'At midsummer the sun draws its highest arc of the year (about 78° at noon in Tokyo); the longest day.' },
      { id: 'toji', g: 'koyomi', sk: 18, ja: '冬至', en: 'Midwinter', s: '冬至の太陽は、一年でいちばん低い弧（東京で南中の高さ約 31°）。影がいちばん長くのびる日。', se: 'At midwinter the sun draws its lowest arc (about 31° at noon in Tokyo); shadows are longest.' }] },
    { id: 'record', shape: 'scoop', ja: 'じかんスコップ', en: 'Time Scoop', m: [
      { id: 'oldmap', g: 'oldmap', ja: '昔の地図', en: 'Old maps', s: '足もとに、昔の地図の道を重ねる（模式）。今の歩く向きと昔の道がずれて見える。曲がった道は、地形や水にそって通された名残のことがある。いつもの道の曲がり方には、どんな理由がある？', se: 'An old-map road laid at your feet (a model): today’s way and the old one part ways. A bending road may be a trace of one laid along the land and water. Why does your everyday street bend where it does?' },
      { id: 'strata', g: 'strata', ja: '地層', en: 'Strata', s: '足もとの下の断面を取り出して見る（模式）。いちばん上の表土は落ち葉が分解して黒く、下の層は色が明るくなり、さらに下に石まじりの礫の層。上ほど新しく積もったもの。足もとの土は、いつごろ積もったのだろう。', se: 'The ground below as a cross-section (a model): dark topsoil from rotted leaves, paler subsoil, then gravel. The higher, the more recent. When was the soil under your feet laid down?' },
      { id: 'civil', g: 'civil', ja: '工学の目', en: 'Builder’s eye', s: '道や庭をつくる人の目で、5 cm ごとの等高線と水の向きを浮かびあがらせる。線の間がせまい所ほど急で、水は線に直角に、低い方へ流れる。雨の日、この空き地の水はどこへ集まる？', se: 'With a builder’s eye: contour lines every 5 cm and the way water runs. Closer lines mean steeper ground; water crosses the lines at right angles, downhill. On a rainy day, where will the water in this clearing gather?' }] },
    { id: 'words', shape: 'hat', ja: 'なりきりぼうし', en: 'Be-Someone Hat', m: [
      { id: 'language', g: 'language', ja: 'ことば', en: 'Words', s: 'ことばを話す人になりきる。同じ名前で呼ぶもの（「花」「石」「草」）が、同じ輪郭でまとまって見える。名前のない所は、景色からこぼれ落ちていく。', se: 'Speak as someone with words: things called by the same name share one outline: “flower”, “stone”, “grass”. What has no name slips out of the view.' },
      { id: 'gardener', g: 'gardener', ja: '庭師', en: 'Gardener', s: '庭師になりきる。目が向くのは草の伸びと、刈る高さ。同じ空き地が、手入れの段取りとして見えてくる。あなたなら、どこから手を入れる？', se: 'Become a gardener: your eye goes to how far the grass has grown and how high to cut it; the same clearing becomes a plan of work. Where would you start?' },
      { id: 'entom', g: 'entom', ja: '虫の研究者', en: 'Entomologist', s: '虫の研究者になりきる。目が向くのは花の中心。どの虫が来るか、蜜のありかはどこかを読む。', se: 'Become an entomologist: your eye goes to the centres of flowers, reading which insects will come and where the nectar is.' },
      { id: 'child', g: 'child', ja: '子ども', en: 'Child', s: '子どもになりきる。目の高さが低くなり、目が向くのは落ちてくる葉。拾って、比べて、遊ぶもの。', se: 'Become a child: your eyes drop lower and follow the falling leaves, things to pick up, compare and play with.' }] },
    { id: 'feel', shape: 'glove', ja: 'さわれるグローブ', en: 'Touch Glove', m: [
      { id: 'touch', g: 'touch', ja: '手ざわり', en: 'Touch', s: '指先で受けとる凹凸を、目に見える起伏として示す（模式）。石の肌はざらつき、葉はなめらか。スマホでは小さく震える。', se: 'Bumps a fingertip feels, shown as relief (a model): rough stone, smooth leaf. Phones give a small buzz.' },
      { id: 'bark', g: 'touch', ja: '樹皮', en: 'Bark', s: '樹皮の縦の割れ目と盛り上がりを、目に見える起伏として示す（模式）。幹が太るにつれ外の皮が割れていくので、割れ目は縦に走る。', se: 'Bark ridges and furrows shown as relief (a model). As a trunk thickens the outer bark splits, so the furrows run lengthwise.' },
      { id: 'moss', g: 'touch', ja: '苔', en: 'Moss', s: '苔の細かい葉の重なりを、やわらかな起伏として示す（模式）。苔には根がなく、葉の表面から直接水を吸う。', se: 'Moss shown as soft fine relief (a model). Mosses have no true roots and take up water through their leaves.' },
      { id: 'magnet', g: 'magnet', ja: '磁力覚', en: 'Magnetoreception', s: '人は感じない地磁気を、線で重ねる。関東では、磁石の北は真北から西へ約 7.5° ずれ、線は地面へ約 49° の角度で沈む。渡り鳥はこの向きと傾きを感じるとされる。見えない線に沿って飛ぶとき、空はどう見えているのだろう。', se: 'The Earth’s magnetic field, which we cannot feel, drawn as lines. Around Tokyo magnetic north lies about 7.5° west of true north and the lines dip about 49°. Migrating birds are thought to sense this direction and dip. Flying along invisible lines, how does the sky look to them?' }] }
  ];
  const css = document.createElement('style');
  css.textContent = `/* 12-11 本人「道具は枠でなく空間に浮遊」「文字の説明が多すぎます」：枠・段の札・図・＋をなくし、道具そのものを押す */
#s8Stage{position:relative;margin:.6em 0 2em;width:100vw;left:calc(50% - 50vw)}#s8:has(#s8Stage){isolation:isolate}
#s8Stage .ts-wrap{position:relative;height:min(70vh,700px);touch-action:pan-y}
/* 12-11 本人「四角の枠をなくし、画面いっぱいに途切れず」：描く面を画面の幅と、上下に 60vh ずつ広げ、文の後ろに敷く。上下の端は画面の外で薄れる */#s8Stage .ts-cv{position:absolute;left:0;top:-60vh;z-index:-1;display:block;width:100%;height:calc(100% + 120vh);pointer-events:none;outline:none;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)}
#s8Stage .ts-hud{position:absolute;inset:0;pointer-events:none}
#s8Stage .ts-tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .4s;white-space:nowrap;font:500 14px/1.3 "Shippori Mincho",serif;letter-spacing:.08em;color:#f4f1e8;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}#s8Stage .ts-tag.on{opacity:1}
#s8Stage .ts-fl{position:absolute;left:0;top:0;display:flex;align-items:flex-end;justify-content:center;min-width:56px;min-height:56px;padding:0;margin:0;background:none;border:0;border-radius:50%;cursor:pointer;opacity:0;transition:opacity .25s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#s8Stage .ts-fl.on{opacity:1}#s8Stage .ts-fl[aria-pressed=true]{opacity:0;pointer-events:none}
#s8Stage .ts-fl b{font:500 15px/1.3 "Shippori Mincho",serif;letter-spacing:.1em;white-space:nowrap;color:#f4f1e8;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}
#s8Stage .ts-fl:hover b{color:#bff0ff}#s8Stage .ts-fl:focus-visible{outline:1px solid #bff0ff;outline-offset:4px}#s8Stage .ts-fl[aria-pressed=true]:focus-visible{opacity:1}
#s8Stage .ts-side{min-height:128px;text-align:center}
#top #s8Stage p.ts-say{margin:.2em auto 0!important;width:auto!important;padding:0 16px;text-align:center!important;font:400 17px/1.7 "Shippori Mincho",serif!important;letter-spacing:.08em;color:#f6fafc;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}
#s8Stage .ts-say b{display:block;font:500 15px/1.6 "Shippori Mincho",serif;letter-spacing:.14em;color:#bff0ff}
#top #s8Stage .ts-say small{display:block;white-space:nowrap;font:400 12.5px/1.5 "Shippori Mincho",serif!important;letter-spacing:0;opacity:.75}
#s8Stage .ts-sub{display:flex;flex-wrap:wrap;justify-content:center;gap:0 10px;margin:.1em auto 0;padding:0 10px}
#s8Stage .ts-sub button{min-height:44px;min-width:44px;padding:0 .7em;background:none;border:0;font:400 15px/1 "Shippori Mincho",serif;letter-spacing:.08em;color:rgba(232,244,250,.82);cursor:pointer;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}
#s8Stage .ts-sub button[aria-pressed=true]{color:#bff0ff;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:8px}#s8Stage .ts-sub button:focus-visible{outline:1px solid #bff0ff}
#top #s8Stage p.ts-hh{display:none;margin:0 auto!important;text-align:center!important;font:400 14px/1.6 "Shippori Mincho",serif!important;letter-spacing:.08em;color:rgba(232,244,250,.8);text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}#top #s8Stage.ts-picked p.ts-hh{display:block}
#s8Stage .ts-hum{position:absolute;left:50%;top:14px;transform:translateX(-50%);opacity:0;transition:opacity .1s;pointer-events:none;font:500 14px/1.4 "Shippori Mincho",serif;letter-spacing:.14em;color:#f4f1e8;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}#s8Stage .ts-hum.on{opacity:1}
.s8-qsrc{display:none!important}html body #top #s8 .s8-qsrc+p.s8-go{text-align:center!important}
@media(max-width:759px){#top #s8Stage p.ts-hh{font-size:12.5px!important}#top #s8Stage .ts-say small{font-size:10.5px!important}#s8Stage .ts-wrap{height:auto;aspect-ratio:5/6}#s8Stage .ts-fl b{font-size:12.5px;letter-spacing:.04em}#top #s8Stage p.ts-say{font-size:15px!important;letter-spacing:.04em}#s8Stage .ts-sub{gap:0 2px}#s8Stage .ts-sub button{font-size:14px;padding:0 .6em;letter-spacing:.04em}#s8Stage .ts-side{min-height:150px}}`;
  document.head.appendChild(css);
  const el = (t, c) => { const d = document.createElement(t); d.className = c; return d; };
  const wrap = el('div', 'ts-wrap'), cv = el('canvas', 'ts-cv'), hud = el('div', 'ts-hud'), row = el('div', 'ts-fls'), sub = el('div', 'ts-sub'), say = el('p', 'ts-say'), cmpTag = el('div', 'ts-hum'), holdHint = el('p', 'ts-hh'), side = el('div', 'ts-side');
  cv.setAttribute('role', 'img'); hud.setAttribute('aria-hidden', 'true'); row.setAttribute('role', 'group'); sub.setAttribute('role', 'group'); say.setAttribute('aria-live', 'polite'); cmpTag.setAttribute('aria-hidden', 'true');
  wrap.append(cv, hud, row, cmpTag); side.append(say, sub, holdHint); box.append(wrap, side);
  /* 浮かぶ道具の上に重ねる、見えない押す所（名前は短く一つだけ）。位置は毎こま道具に合わせる */
  const NM = { see: ['メガネ', 'Glasses'], listen: ['ヘッドホン', 'Headphones'], clock: ['ダイヤル', 'Dial'], record: ['スコップ', 'Scoop'], words: ['ぼうし', 'Hat'], feel: ['グローブ', 'Glove'] };
  let hov = null; const btns = T.map(t => { const b = el('button', 'ts-fl'); b.type = 'button'; b.dataset.id = t.id; b.setAttribute('aria-pressed', 'false'); b.append(document.createElement('b')); b.onclick = () => pick(t.id); b.onpointerenter = b.onfocus = () => { hov = t.id; }; b.onpointerleave = b.onblur = () => { hov = null; }; row.appendChild(b); return b; });
  const FACE = { glasses: .3, phones: .5, dial: .4, scoop: .3, hat: .2, glove: 0 };
  let cur = null, mode = null, started = false, ready = false, vis = false;
  /* 現れ方：何もない所から舞台が広がり、碧、道具の順に空気に包まれて現れる（2026-12-09 本人） */
  let app0 = -1, avDone = false, puffs = null, puffTex = null;
  const LENS = { dog: 'sight', pit: 'sight', hear: 'hear', time: 'time', koyomi: 'koyomi', gardener: 'role', entom: 'role', child: 'role' };
  /* 機能ごとの一言（何が起きるかだけ） */
  const ONE = { sight: ['紫外の光が、色になる。', 'Ultraviolet light turns into colour.'], dog: ['赤と緑が、近い色になる。', 'Red and green draw close.'], pit: ['温かいものが、明るく浮かぶ。', 'Warm things glow.'], batsee: ['こだまで、かたちを知る。', 'Shapes, known by echo.'],
    hear: ['耳に届かない声が、聴こえる。', 'A call beyond our ears.'], hear20: ['ひと声の中で、高さが下がっていく。', 'Within one call, the pitch falls.'],
    time: ['落ち葉が、ゆっくり舞う。', 'Leaves drift slowly.'], pigeon: ['落ち葉が、少しゆっくりになる。', 'Leaves fall a little slower.'], gecko: ['落ち葉が、速く過ぎていく。', 'Leaves rush past.'], koyomi: ['今日の太陽の道が、空に浮かぶ。', 'Today’s path of the sun.'], geshi: ['一年でいちばん高い、太陽の道。', 'The sun’s highest path.'], toji: ['一年でいちばん低い、太陽の道。', 'The sun’s lowest path.'],
    oldmap: ['足もとに、昔の道が重なる。', 'An old road lies under today’s.'], strata: ['足もとの下の、土の重なり。', 'Layers of soil beneath you.'], civil: ['雨の水は、どこへ流れる？', 'Where will the rain run?'],
    language: ['名前のあるものだけが、立ちあがる。', 'Only what has a name stands out.'], gardener: ['どこから、手を入れる？', 'Where would you start?'], entom: ['木肌のすきまに、目が向く。', 'Your eye goes to the cracks in the bark.'], child: ['落ちてくる葉に、目が向く。', 'Your eye follows the falling leaves.'],
    touch: ['石のざらざらを、指で読む。', 'Reading the roughness of stone.'], bark: ['樹皮の割れ目を、指で読む。', 'Reading the furrows of bark.'], moss: ['苔のやわらかさを、指で読む。', 'Reading the softness of moss.'], magnet: ['地球の磁力が、線になる。', 'The Earth’s magnetism, as lines.'] };
  /* AMT＝道具の見え方の強さ（景色を押すあいだ 0＝人の見え方） */
  let AMT = 1, DIALSPIN = 0; const e4q = new THREE.Quaternion();
  function caption() { wood(); const en = EN() ? 1 : 0; say.innerHTML = ''; const h = document.createElement('b'); h.textContent = en ? cur.en : cur.ja; say.append(h, (ONE[mode.id] || ['', ''])[en]); if (mode.cr) { const c = document.createElement('small'); c.textContent = mode.cr; say.append(c); } }
  function hint() { if (!cur) say.textContent = EN() ? 'Touch a tool, and the view changes.' : '道具にふれると、景色が変わる。'; }
  function subRow() { sub.innerHTML = ''; if (!cur || cur.m.length < 2) return; const en = EN(); cur.m.forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.textContent = en ? m.en : m.ja; b.dataset.id = m.id; b.setAttribute('aria-pressed', m === mode ? 'true' : 'false'); b.onclick = () => setMode(m); sub.appendChild(b); }); }
  const lang = () => { const en = EN(); cmpTag.textContent = en ? 'Human eye' : '人の見え方'; holdHint.textContent = en ? 'Press the scene: the human view' : '景色を押すあいだ、人の見え方'; btns.forEach((b, i) => { b.firstChild.textContent = NM[T[i].id][en ? 1 : 0]; b.setAttribute('aria-label', en ? T[i].en : T[i].ja); }); cv.setAttribute('aria-label', en ? 'Aoi in a forest clearing with six tools floating around her. Choose one and the view changes.' : '森の空き地に立つ碧のまわりに、六つの道具が浮かぶ 3D。道具を選ぶと、景色が変わる。'); row.setAttribute('aria-label', en ? 'Choose a tool' : '道具を選ぶ'); sub.setAttribute('aria-label', en ? 'Switch inside the tool' : '道具の中で切りかえる'); subRow(); if (cur) caption(); else hint(); };
  new MutationObserver(lang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); lang();

  /* ---- 森へ：いま着けている道具と切りかえのまま始める（x/02 の qtools.js の ?lens=・as=）。同じ窓で移り、戻ると同じ道具・同じ場所に戻る（2026-12-11 本人） ---- */
  const WOOD = { see: 'sight', listen: 'hear', clock: 'time', koyomi: 'koyomi', geshi: 'koyomi', toji: 'koyomi', oldmap: 'oldmap', strata: 'oldmap', civil: 'civil', language: 'language', words: 'role', magnet: 'magnet', feel: 'touch' };
  const woodA = box.parentElement && box.parentElement.querySelector('.s8-go a[href^="x/02/"]') || document.querySelector('.s8-go a[href^="x/02/"]');
  function wood() { if (woodA) woodA.href = 'x/02/' + (cur && mode ? '?lens=' + (WOOD[mode.id] || WOOD[cur.id]) + '&as=' + mode.id + (EN() ? '&lang=en' : '') : ''); }
  if (woodA) { woodA.removeAttribute('target'); woodA.addEventListener('click', () => { try { cur ? sessionStorage.setItem('s8wood', JSON.stringify([cur.id, mode.id])) : sessionStorage.removeItem('s8wood'); } catch (e) { } }); }
  function backFromWood() { let k = null; try { k = JSON.parse(sessionStorage.getItem('s8wood')); sessionStorage.removeItem('s8wood'); } catch (e) { } const n = performance.getEntriesByType('navigation')[0]; if (!k || !n || n.type !== 'back_forward') return;
    const t = T.find(x => x.id === k[0]), m = t && t.m.find(x => x.id === k[1]); if (!m) return; pick(t.id); if (m !== mode) setMode(m);
    const see = () => box.scrollIntoView({ block: 'center', behavior: 'instant' }); see(); const at = performance.now(), stop = () => clearInterval(iv), iv = setInterval(() => { const r = box.getBoundingClientRect(); if (Math.abs(r.top + r.height / 2 - innerHeight / 2) > 40) see(); if (performance.now() - at > 3000) stop(); }, 120); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, stop, { once: true, passive: true }); /* 上の段があとから伸びても場所を保つ。触れたらやめる */ }

  /* ---- HUD の札（3D の点に結びつけて、画面に細い線で出す） ---- */
  const TAGS = [];
  function tag(modeId, pos, ja, en) { const d = el('div', 'ts-tag'); hud.appendChild(d); TAGS.push({ modeId, pos, ja, en, d }); }

  /* ---- 3D ---- */
  const NAR = () => innerWidth < 760; const SP = () => true;
  let warm = null, koyTag = null, R, S, cam, clock, AV, AVroot, vrm, tools = {}, fx = {}, env = [], leaves, grass, bat, rings = [], mag, civ, flowerCs = [], koy, road, strata, stones = [], leafM, flowerGs = [];
  let tw = 1, actx = null, pickT = -1, raf = 0, wt = 0, last = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function mat(c, uv, o = {}) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o }); m.userData.c = m.color.clone(); m.userData.uv = uv; env.push(m); return m; }
  const wob = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const gy = (x, z) => -.05 * x + .015 * Math.sin(x * 2.1 + z * 1.7);
  function lineMat(c) { return new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0 }); }
  function build() {
    R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.setClearColor(0, 0); R.outputColorSpace = THREE.SRGBColorSpace;
    S = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 60); clock = new THREE.Clock();
    S.add(new THREE.HemisphereLight(0xdcefff, 0x3a3020, 1.35)); const sun = new THREE.DirectionalLight(0xfff1dc, 1.9); sun.position.set(2.5, 4, 3); S.add(sun);
    const rim = new THREE.DirectionalLight(0x9fd8ee, .7); rim.position.set(-3, 2.5, -2.5); S.add(rim);
    /* 地面：ゆるい斜面（右へ下る 5%）。縁は透けて氷川の景色に溶ける */
    const gg = new THREE.CircleGeometry(4.2, 72, 0, Math.PI * 2); gg.rotateX(-Math.PI / 2);
    const gp = gg.attributes.position, ga = new Float32Array(gp.count);
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z); gp.setY(i, gy(x, z)); ga[i] = 1 - THREE.MathUtils.smoothstep(r, 2.4, 4.2); }
    gg.setAttribute('aA', new THREE.BufferAttribute(ga, 1)); gg.computeVertexNormals();
    const gm = mat(0x3d4a2a, .03, { transparent: true, depthWrite: false });
    gm.onBeforeCompile = s => { s.vertexShader = 'attribute float aA; varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA;'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= vA;'); };
    const ground = new THREE.Mesh(gg, gm); ground.renderOrder = -1; ground.visible = false; S.add(ground); /* 舞台の地面は出さない（碧と道具は背景の氷川参道に直接重なる。2026-12-09 本人） */
    /* 草 */
    const N = SP() ? 160 : 300, bl = new THREE.ConeGeometry(.012, .2, 3); bl.translate(0, .1, 0);
    grass = new THREE.InstancedMesh(bl, mat(0x4f6b2c, .05), N); grass.userData.p = [];
    for (let i = 0; i < N; i++) { const a = wob() * 6.283, r = .5 + Math.sqrt(wob()) * 3; const x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - .2; grass.userData.p.push([x, gy(x, z), z, .6 + wob() * .9, wob() * 6]); }
    grass.visible = false; S.add(grass);
    /* 花：黄の花びらは紫外を返し、中心は紫外を吸う（蜂の目の「蜜標」。キンポウゲやヒマワリなどで知られる） */
    const petG = new THREE.SphereGeometry(.035, 8, 6); petG.scale(1, .25, .55); petG.translate(0, 0, .04);
    const pet = mat(0xf0cf2a, .7, { roughness: .6 }), cen = mat(0xe3b51c, 0, { roughness: .7 }), stem = mat(0x4d6a2a, .05);
    [[-.9, .9], [-.5, 1.5], [.4, 1.25], [1.0, .75], [1.55, 1.6], [-1.5, 1.2], [.05, 1.95], [-1.1, 2.1], [2.0, .5]].forEach(([x, z], k) => {
      const f = new THREE.Group(), h = .16 + (k % 3) * .04; f.position.set(x, gy(x, z), z);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(.005, .007, h, 4), stem); st.position.y = h / 2; f.add(st);
      const hd = new THREE.Group(); hd.position.y = h; hd.rotation.x = -.5; f.add(hd);
      for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(petG, pet); p.rotation.y = i * Math.PI / 4 + (wob() - .5) * .2; hd.add(p); }
      const c = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 6), cen); c.scale.y = .5; hd.add(c); flowerCs.push(c); S.add(f); flowerGs.push(f); });
    /* 手前の三輪：花びらの根もとは先と同じ黄色だが、紫外を返さない。人の目では一色、蜂の目では真ん中に暗い的が現れる（蜜標） */
    { const vm = (c, uv, o) => { const m = mat(c, uv, o); m.vertexColors = true; m.side = THREE.DoubleSide; return m; }, pO = vm(0xe9c022, .6, { roughness: .75 }), pI = vm(0xe9c022, .02, { roughness: .75 }), cD = vm(0xa8741a, 0, { roughness: .9 }), gr = vm(0x4d6a2a, .04, { roughness: .85 });
      const petals = (t0, t1, sd) => { const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const v = [], c = [], ix = []; for (let L = 0; L < 2; L++) for (let i = 0; i < 11; i++) { const a = (i + L * .5 + (rn() - .5) * .22) / 11 * Math.PI * 2, ln = (.05 - L * .005) * (.93 + rn() * .14), wd = .0125 * (.9 + rn() * .2), up = .1 - L * .16 + (rn() - .5) * .14, tw = (rn() - .5) * .3, ca = Math.cos(a), sa = Math.sin(a);
          const NU = 10, NV = 6, b0 = v.length / 3; for (let u = 0; u <= NU; u++) { const t = t0 + (t1 - t0) * u / NU, r = .009 + ln * t, w = wd * Math.pow(Math.sin(Math.PI * Math.min(1, .14 + t * .86 * .93)), .62) * (t > .96 ? .8 : 1); for (let q = 0; q <= NV; q++) { const k = q / NV * 2 - 1, y = up * ln * t - .012 * t * t - Math.abs(k) * .0012 + Math.cos(k * 9) * .0005 + tw * k * w * t, x = k * w; v.push(ca * r - sa * x, y + .001 * (1 - L) * 2, sa * r + ca * x); const s = (.74 + .26 * t) * (1 - .12 * Math.abs(Math.cos(k * 9))) * (L ? .8 : 1); c.push(s, s * (.93 + .07 * t), s); } }
          for (let u = 0; u < NU; u++) for (let q = 0; q < NV; q++) { const j = b0 + u * (NV + 1) + q; ix.push(j, j + 1, j + NV + 1, j + 1, j + NV + 2, j + NV + 1); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
      const paint = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const s = f(p.getX(i), p.getY(i), p.getZ(i)); c.push(s, s, s); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
      FG.forEach(([x, z, h], k) => { const f = new THREE.Group(); f.position.set(x, 0, z); const sway = (k - 1) * .012;
        f.add(new THREE.Mesh(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(sway * 3, h - .5, -.02), new THREE.Vector3(sway * 2, h - .25, 0), new THREE.Vector3(0, h - .006, -.004)]), 24, .0028, 8), () => .9), gr));
        const hd = new THREE.Group(); hd.position.y = h; hd.rotation.set(.85 + (k - 1) * .12, k * 1.3, 0, 'XYZ'); f.add(hd); hd.add(new THREE.Mesh(petals(.42, 1, 31 + k), pO), new THREE.Mesh(petals(0, .43, 31 + k), pI));
        const dm = new THREE.Mesh(paint(new THREE.SphereGeometry(.0125, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), () => .7), cD); dm.scale.y = .5; hd.add(dm); flowerCs.push(dm);
        const N = 110, fl = new THREE.InstancedMesh(paint(new THREE.SphereGeometry(.00115, 6, 5), () => 1), cD, N); for (let i = 0; i < N; i++) { const r = .0123 * Math.sqrt((i + .5) / N), a = i * 2.39996; m4.makeScale(1, 1.6, 1).setPosition(Math.cos(a) * r, .00625 * Math.sqrt(Math.max(0, 1 - Math.pow(r / .0125, 2))) + .0005, Math.sin(a) * r); fl.setMatrixAt(i, m4); } hd.add(fl);
        for (const sg of [-1, 1]) { const L = new THREE.Mesh(paint(new THREE.SphereGeometry(.03, 12, 8), (X, Y, Z) => .75 + .25 * Math.abs(Math.cos(Z * 160))), gr); L.scale.set(1.5, .06, .34); L.position.set(sg * .042, h - .17 - sg * .025, 0); L.rotation.set(.5, sg * .3, sg * .5); f.add(L); }
        S.add(f); flowerGs.push(f); }); }
    /* 小石 */
    const stoneM = mat(0x6d685c, .08, { roughness: .95 });
    [[1.3, 1.9, .09], [-1.9, .6, .12], [2.4, -.3, .07], [-.9, .3, .06]].forEach(([x, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (wob() - .5) * .3), p.getY(i) * .55, p.getZ(i) * (1 + (wob() - .5) * .3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, stoneM); m.position.set(x, gy(x, z) + r * .2, z); S.add(m); stones.push(m); });
    /* 落ち葉：ケヤキほどの大きさの、先のとがった反りのある葉 */
    const leafGeo = () => { const v = [0, 0, -.034], ix = [], N = 9; for (let i = 1; i < N; i++) { const t = i / N, w = .0165 * Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), .9), z = -.034 + t * .068, y = .008 * Math.sin(t * 3); v.push(-w, y + w * .35, z, 0, y, z, w, y + w * .35, z); } v.push(0, 0, .034); const e = v.length / 3 - 1; ix.push(0, 1, 2, 0, 2, 3); for (let i = 0; i < N - 2; i++) { const a = 1 + i * 3; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } const a = e - 3; ix.push(a, e, a + 1, a + 1, e, a + 2); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const LN = NAR() ? 34 : 76, LX = NAR() ? 6 : 11, lg = leafGeo(); leafM = mat(0xb07a2a, .05, { side: THREE.DoubleSide }); leaves = new THREE.InstancedMesh(lg, leafM, LN); leaves.userData.p = [];
    for (let i = 0; i < LN; i++) leaves.userData.p.push({ x: (wob() - .5) * LX, z: -2.6 + wob() * 4, y: wob() * 4.6, v: .18 + wob() * .14, w: wob() * 6, s: .7 + wob() * .6 });
    leaves.userData.w = LX; leaves.frustumCulled = false; S.add(leaves);
    /* コウモリと声の輪 */
    bat = new THREE.Group(); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .14, .01, -.03, .05, 0, .06], 3)); wg.computeVertexNormals();
    const bm = new THREE.MeshBasicMaterial({ color: 0x15110e, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const wl = new THREE.Mesh(wg, bm), wr = new THREE.Mesh(wg, bm); wr.scale.x = -1; const bd = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 5), bm); bd.scale.z = 1.6; bat.add(wl, wr, bd); bat.userData = { wl, wr, bm }; S.add(bat);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.985, 1, 64), new THREE.MeshBasicMaterial({ color: 0xbfe6f5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.userData.t = -1; S.add(r); rings.push(r); }
    /* 磁力覚 */
    mag = new THREE.Group(); const lm = lineMat(0xa9e3f5);
    for (let i = -3; i <= 3; i++) for (const z0 of [-1.6, .4]) { const ze = z0 + (i % 2) * .35, pts = []; for (let k = 0; k <= 10; k++) { const d = k * .08; pts.push(new THREE.Vector3(i * .42, d * Math.tan(49 * Math.PI / 180) + .01, ze + d)); } mag.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
    const ar = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 4), new THREE.MeshBasicMaterial({ color: 0xd8f2fb, transparent: true, opacity: 0 })); ar.rotation.x = -Math.PI / 2; ar.position.set(0, .05, -1.3); mag.add(ar);
    mag.rotation.y = 7.5 * Math.PI / 180; mag.userData = { lm, am: ar.material }; S.add(mag);
    /* 工学の目：等高線（5 cm ごとの高さを 10 cm の間で）と水の向き */
    civ = new THREE.Group(); const cm = lineMat(0xe9d9a8);
    for (let h = -.25; h <= .251; h += .05) { const pts = []; for (let z = -7; z <= 3.4; z += .1) { let x = -h / .05; for (let j = 0; j < 3; j++) x = -(h - .015 * Math.sin(x * 2.1 + z * 1.7)) / .05; pts.push(new THREE.Vector3(x, gy(x, z) + .012, z)); } if (pts.length > 2) civ.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cm)); }
    const am = new THREE.MeshBasicMaterial({ color: 0x9fd6ef, transparent: true, opacity: 0 }); civ.userData = { cm, am, ar: [] };
    for (const [x, z] of [[-1.6, .9], [-.6, 1.7], [.7, 1.5], [1.5, .3], [-1.2, -.6], [.9, -.9]]) { const a = new THREE.Mesh(new THREE.ConeGeometry(.03, .12, 3), am); a.rotation.z = -Math.PI / 2; a.position.set(x, gy(x, z) + .03, z); a.userData.x0 = x; civ.add(a); civ.userData.ar.push(a); }
    S.add(civ);
    /* 暦：太陽の道（南の空の弧。高さは節気で変わる模式。12-10：夏至・冬至へ回せる） */
    { koy = new THREE.Group(); const km = lineMat(0xfff0c8); koy.add(new THREE.Line(new THREE.BufferGeometry(), km)); const sm = new THREE.MeshBasicMaterial({ color: 0xfff3c8, transparent: true, opacity: 0 }); const sn = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), sm); koy.add(sn); koy.userData = { km, sm, top: new THREE.Vector3(), sn }; S.add(koy); koyArc(-1); }
    /* 昔の地図：足もとに昔の道（破線の模式） */
    { const pts = []; for (let k = -60; k <= 46; k++) { const z = -2.4 + k * .16, x = -1.8 + k * .1 + Math.sin(k * .3) * .25; pts.push(new THREE.Vector3(x, gy(x, z) + .015, z)); } const g = new THREE.BufferGeometry().setFromPoints(pts.slice(44)); road = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xf2d9a8, dashSize: .12, gapSize: .08, transparent: true, opacity: 0 })); road.computeLineDistances(); const v = [], ix = []; pts.forEach((p, i) => { const w = .2 + .03 * Math.sin(i * 1.7), w2 = .2 + .03 * Math.sin(i * 2.3 + 1); v.push(p.x - w, p.y - .004, p.z, p.x + w2, p.y - .004, p.z); if (i) { const j = i * 2; ix.push(j - 2, j, j - 1, j - 1, j, j + 1); } }); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); bg.setIndex(ix); { const c = []; pts.forEach((_, i) => { const a = THREE.MathUtils.smoothstep(i, 22, 56); c.push(1, 1, 1, a, 1, 1, 1, a); }); bg.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); } const bd = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xe9c88e, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); road.add(bd); S.add(road); }
    /* 地層：空き地の手前の断面（表土・下層土・礫） */
    { strata = new THREE.Group(); const c = document.createElement('canvas'); c.width = 1536; c.height = 448; const x = c.getContext('2d'), B = (y, k) => X => y + Math.sin(X * .017 + k) * 7 + Math.sin(X * .051 + k * 2) * 4, b1 = B(104, 1), b2 = B(258, 3), dot = (X, Y, r, col) => { x.fillStyle = col; x.beginPath(); for (let a = 0; a < 7; a++) { const q = a / 7 * 6.283, R = r * (.75 + wob() * .4); x.lineTo(X + Math.cos(q) * R * 1.2, Y + Math.sin(q) * R * .85); } x.closePath(); x.fill(); };
      for (let X = 0; X < 1536; X++) { x.fillStyle = '#31231a'; x.fillRect(X, 0, 1, b1(X)); x.fillStyle = '#76573a'; x.fillRect(X, b1(X), 1, b2(X) - b1(X)); x.fillStyle = '#6d665b'; x.fillRect(X, b2(X), 1, 448 - b2(X)); }
      for (let i = 0; i < 15600; i++) { const X = wob() * 1536, Y = wob() * 448, l = wob(); x.fillStyle = l > .5 ? 'rgba(255,236,205,' + (.05 + wob() * .1) + ')' : 'rgba(10,6,3,' + (.1 + wob() * .2) + ')'; x.fillRect(X, Y, 1 + wob() * 3, 1 + wob() * 2); }
      for (let i = 0; i < 620; i++) { const X = wob() * 1536, Y = b2(X) + 8 + wob() * 190, g = 90 + wob() * 90 | 0, r = 4 + wob() * 13; dot(X + 1.5, Y + 2.5, r, 'rgba(20,16,12,.6)'); dot(X, Y, r, `rgb(${g + 8},${g + 2},${g - 8})`); dot(X - r * .25, Y - r * .3, r * .45, 'rgba(255,250,235,.14)'); }
      for (let i = 0; i < 48; i++) dot(wob() * 1536, b1(0) + 20 + wob() * 120, 2 + wob() * 5, 'rgba(160,140,112,.7)');
      x.lineCap = 'round'; for (let i = 0; i < 80; i++) { let X = wob() * 1536, Y = 0; x.strokeStyle = 'rgba(176,148,108,.55)'; x.lineWidth = .8 + wob() * 1.6; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 9; k++) { X += (wob() - .5) * 22; Y += 6 + wob() * 14; x.lineTo(X, Y); } x.stroke(); }
      x.globalCompositeOperation = 'destination-out'; for (let X = 0; X < 1536; X += 3) x.fillRect(X, 0, 3, 5 + Math.sin(X * .0327) * 4 + wob() * 4); { const gr = x.createLinearGradient(0, 250, 0, 448); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 250, 1536, 198); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.x = 3; const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.36), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0 })); m.position.set(AX, -.7, -.5); strata.add(m); S.add(strata); }
    { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(.5, 'rgba(255,150,80,.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); warm = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); warm.scale.set(.9, 1.9, 1); warm.visible = false; S.add(warm); }
    /* HUD の札 */
    const F = flowerCs, top = koy.userData.top;
   
   
    
   
   
   
   
    tag('language', new THREE.Vector3(AX + .16, 1.42, -.3), '碧', 'Aoi');
   
    tag('sight', new THREE.Vector3(BEE.x + .02, BEE.y, BEE.z), '×5', '×5'); 
   
   
   
    size(); new ResizeObserver(size).observe(cv);
    /* 12-11 体験の深み：景色を押しているあいだは人の見え方に戻り、離すと道具の見え方へ。押したその場で比べられる（文字は一行の札だけ） */ { let hd = false; const dn = e => { if (!cur) return; hd = true; AMT = 0; cmpTag.classList.add('on'); }, up = () => { if (!hd) return; hd = false; AMT = 1; cmpTag.classList.remove('on'); }; wrap.addEventListener('pointerdown', e => { if (!e.target.closest('button')) dn(e); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => wrap.addEventListener(k, up)); }
  }
  function koyArc(sk) { if (!koy) return; const k = sk < 0 ? SK : sk, alt = 1 - Math.abs(((k + 6) % 24) - 12) / 12, pts = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40; pts.push(new THREE.Vector3(-Math.cos(a) * 2.6, .9 + Math.sin(a) * (.7 + 1.0 * alt), -2.2)); } koy.children[0].geometry.dispose(); koy.children[0].geometry = new THREE.BufferGeometry().setFromPoints(pts); koy.userData.top.copy(pts[20]); koy.userData.sn.position.copy(pts[20]); }
  const CB = { p: new THREE.Vector3(), l: new THREE.Vector3(), f: new THREE.Vector3(), t: new THREE.Vector3(), k: 0 };
  let EX = 0, VH = 1; function size() { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; VH = cv.clientHeight; EX = (VH - h) / 2; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(3.6e6 / (w * VH)))); R.setSize(w, VH, false); cam.aspect = w / h; cam.fov = 32; cam.setViewOffset(w, h, 0, -EX, w, VH); if (NAR()) { cam.position.set(AX, 1.08, 4.1); CB.l.set(AX, .86, .1); } else { cam.position.set(AX, 1.12, 3.55); CB.l.set(AX, .86, .1); } CB.p.copy(cam.position); cam.lookAt(CB.l); cam.updateProjectionMatrix(); T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); }); }
  /* 道具の置き場：碧の周りに輪になって浮かぶ（胸から腰の高さ・前寄り） */
  /* 12-11 本人「道具は枠でなく空間に浮遊」：碧（x＝AX）の左右に三つずつ、奥と手前・高さをずらして漂わせる（顔の前には来ない） */
  /* 手前に咲く黄色い花：道具を選ぶ前から見えていて、選ぶと見え方が変わる（近くにあるので大きく見える。実寸） */
  const AX = -.15, FZ = NAR() ? 1.75 : 1.8, FG = NAR() ? [[AX - .17, FZ, .59], [AX + .15, FZ + .1, .63], [AX - .06, FZ - .3, .5]] : [[AX - .2, FZ, .76], [AX + .19, FZ + .05, .79], [AX - .1, FZ - .28, .66]], BEE = new THREE.Vector3(FG[1][0] - .05, FG[1][2] + .12, FG[1][1] + .03);
  const SLOT_PC = [[-.52, 1.44, .25], [-1.12, 1.2, -.6], [-.72, .68, .2], [.7, .64, .15], [.58, 1.5, -.45], [.98, 1.06, .35]];
  const SLOT_SP = [[-.56, 1.5, .2], [-.72, 1.02, -.5], [-.58, .46, .1], [.6, .44, -.1], [.6, 1.56, -.4], [.58, .98, .3]];
  function slot(i, v = new THREE.Vector3()) { const p = (NAR() ? SLOT_SP : SLOT_PC)[i]; return v.set(AX + p[0], p[1], p[2]); }
  /* 12-10 本人「道具をもっといい感じに」：輪郭にだけ水色の縁光（面はベタに塗らない）。光の量は角度で決まる＝縁ほど強い */
  const RIM = (() => { const q = new URLSearchParams(location.search).get('tr'); return q === 'a' ? [.36, .85] : [.62, 1.0]; })();
  function rim(m) { if (m.userData.rim) return; m.userData.rim = 1; const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '{ float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); gl_FragColor.rgb += vec3(.56, .89, .92) * fr * ' + RIM[0].toFixed(2) + '; }\n#include <dithering_fragment>'); }; m.customProgramCacheKey = () => 'rim' + RIM[0]; m.needsUpdate = true; }
  async function load() {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    T.forEach((t, i) => { { const m = makeTool(t.shape); try { const ev = toolEnv(R); m.traverse(o => { if (o.isMesh && o.material && !o.material.emissiveIntensity && !o.material.userData.fl) { o.material.envMap = ev; o.material.envMapIntensity = 1.7; rim(o.material); } }); } catch (e) {} const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = (SP() ? .34 : .44) / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc));
      const grp = new THREE.Group(); grp.add(m);
      const home = slot(i); grp.position.copy(home); S.add(grp); tools[t.id] = { g: grp, home, ph: i * 1.3, k: 0, wp: new THREE.Vector3(), wq: new THREE.Quaternion(), ws: 1, hv: 0 }; } });
    ready = true; run();
    try {
      const [V, { AoiMotion }, buf] = await Promise.all([import('@pixiv/three-vrm'), import(U('../x/02/kit/aoi_motion.js')), fetch(U('../x/02/assets/aoi/aoi.vrm')).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]);
      L.register(p => new V.VRMLoaderPlugin(p)); const g = await L.parseAsync(buf, ''); vrm = g.userData.vrm;
      V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(vrm);
      vrm.scene.traverse(o => { o.frustumCulled = false; }); vrm.humanoid.resetNormalizedPose(); vrm.update(0); vrm.scene.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(vrm.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; vrm.scene.scale.setScalar(sc); vrm.scene.position.y = -bx.min.y * sc;
      AVroot = new THREE.Group(); AVroot.add(vrm.scene); S.add(AVroot);
      /* しゃきっと：まっすぐ立つ・揺れものの風は弱く・見る人を見る */
      AV = new AoiMotion(vrm, { root: AVroot, reducedMotion: RM, wind: .12, startCalm: 1, posture: 'upright', uprightWeight: .12, faceLight: .55, groundAt: gy });
      AV.place(-.15, -.35, 0); AV.express('smile', .55, 1e9); try { R.compileAsync && await R.compileAsync(S, cam); } catch (e) { }
    } catch (e) { console.warn('碧の姿を読み込めませんでした', e?.message ?? e); }
    avDone = true;
  }
  function setMode(m) { if (m === mode) return; mode = m; caption(); [...sub.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === m.id ? 'true' : 'false')); if (!vrm || !tools[cur.id]) { show(true); return; } AC.look = false; if (cur.shape === 'dial') AV.lookAt(tools.clock.g); else if (cur.shape === 'glove') AV.lookAt(GZ); else AV.lookAt(null); act('sw', cur); }
  function takeOff() { const t = cur; cur = null; mode = null; clearInterval(beepTimer); btns.forEach(b => b.setAttribute('aria-pressed', 'false')); box.classList.remove('ts-picked'); cmpTag.classList.remove('on'); AMT = 1; sub.innerHTML = ''; hint(); wood(); if (!vrm) { AC.tool = null; AC.k = ''; show(false); AC.P = 1; } else act('off', t); if (AV) { AV.lookAt(null); AV.express('smile', .3, 2); } }
  function fxStart() { if (!mode) return; if (mode.g === 'hear' && TAP()) beep(); else clearInterval(beepTimer); if (mode.id === 'touch' && navigator.vibrate && TAP()) try { navigator.vibrate([12, 40, 12]); } catch (e) { } }
  function pick(id) {
    const t = T.find(x => x.id === id); if (!t) return; if (!started) boot(); if (cur === t) { takeOff(); return; }
    btns.forEach((b, i) => b.setAttribute('aria-pressed', T[i].id === id ? 'true' : 'false'));
    box.classList.add('ts-picked'); cur = t; mode = t.m[0]; AMT = 1; pickT = clock ? clock.getElapsedTime() : 0; /* 音は見え方が変わった次のこまのあとに（押してすぐ景色が変わるのを先に） */ requestAnimationFrame(() => setTimeout(chime, 0)); subRow(); caption();
    const o = tools[id]; if (AV && o && vrm) act('wear', t); else if (AV || !o) show(true); if (AV && o) { AV.lookAt(t.shape === 'glove' ? GZ : t.shape === 'glasses' ? null : o.g); /* ぼうしも見上げる（12-11 本人「可愛かったのでもとに戻して」） */ /* 12-09：道具ごとに表情を少し変える（めがね＝興味、ヘッドホン＝耳をすます、ダイヤル＝驚き、スコップ＝考える、ぼうし＝やわらぐ、グローブ＝笑む） */  }
  }
  /* 聴こえない音：アブラコウモリの FM の声（約 80→45 kHz・数 ms）を、時間 10 倍・高さ 1/10 で（約 8→4.5 kHz・約 40 ms）。押したときだけ鳴る */
  let beepTimer = 0;
  /* 12-09：身につけた瞬間に、石が触れ合う小さな音と、光が灯る澄んだ音（押したあとだけ鳴る・自作の合成）。スマホは短く振動 */
  const TAP = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  function chime() { if (!TAP()) return; /* 森から戻って開き直したときは鳴らさない */ try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; }
    const t0 = actx.currentTime, out = actx.createGain(); out.gain.value = .16; out.connect(actx.destination);
    const nb = actx.createBuffer(1, actx.sampleRate * .05, actx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    const ns = actx.createBufferSource(), bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 3; ns.buffer = nb; ns.connect(bp).connect(out); ns.start(t0);
    [[1318.5, .0], [1975.5, .04]].forEach(([f, dt]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + .06 + dt); g.gain.linearRampToValueAtTime(.35, t0 + .08 + dt); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.4 + dt); o.connect(g).connect(out); o.start(t0 + .06 + dt); o.stop(t0 + 1.5 + dt); });
  }
  function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; } clearInterval(beepTimer); let n = 0; const one = () => { if (!mode || mode.g !== 'hear' || n++ > 24) { clearInterval(beepTimer); return; } const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; const rr = mode.r || 10, du = .004 * rr; o.frequency.setValueAtTime(80000 / rr, t0); o.frequency.exponentialRampToValueAtTime(45000 / rr, t0 + du); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .004); g.gain.exponentialRampToValueAtTime(.001, t0 + du + .01); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + du + .02); const r = rings.find(r => r.userData.t < 0) || rings[0]; r.userData.t = 0; r.position.copy(bat.position); }; setTimeout(() => { one(); beepTimer = setInterval(one, 1000); }, 1500); }
  /* 右手で持つ形（正規化した骨）：上腕は下へ・少し前、前腕は前へ折る */
  const qU = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(-.18, -.9, .32).normalize());
  const qL = (() => { const w = new THREE.Vector3(-.16, -.62, .78).normalize(); return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, 0, 0), w.applyQuaternion(qU.clone().invert())); })();
  const qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15, 0, -.18));
  const qe = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  /* ---- 手（12-11 本人）：スコップとダイヤルは手を前に出し、形に合わせて握る。グローブは片手を出し、もう片方の手で指先から手首へはめる。
     手の向きは d＝指の先・n＝手のひらの向き（世界の向き）。道具は手に固定して一緒に動かすので、持ったあとずれない */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Qx = () => new THREE.Quaternion(), nb = n => vrm.humanoid.getNormalizedBoneNode(n), FN = ['Index', 'Middle', 'Ring', 'Little'];
  const hq4 = (sg, d, n) => { const D = d.clone().normalize(), N = n.clone().addScaledVector(D, -n.dot(D)).normalize(), X = D.multiplyScalar(sg), Y = N.negate(); return Qx().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); }; /* sg：右 -1・左 +1（T の姿勢で指は ±X、手のひらは -Y） */
  const chain = (sd, f) => { const nm = f === 'Thumb' ? (nb(sd + 'ThumbMetacarpal') ? ['ThumbMetacarpal', 'ThumbProximal', 'ThumbDistal'] : ['ThumbProximal', 'ThumbIntermediate', 'ThumbDistal']) : ['Proximal', 'Intermediate', 'Distal'].map(k => f + k), b = nm.map(k => nb(sd + k)); if (!b.every(Boolean)) return null; const v = [b[1].position.clone(), b[2].position.clone()]; v.push(v[1].clone().multiplyScalar(.85)); return { nm: nm.map(k => sd + k), J: b[0].position.clone(), v }; };
  const dirs2q = (c, u, out) => { let Q = Qx(); u.forEach((d, i) => { const w = Qx().setFromUnitVectors(c.v[i].clone().normalize(), d); out[c.nm[i]] = Q.clone().invert().multiply(w); Q = w; }); };
  /* 丸い柄に指を回す：関節ごとに、柄の面に接する向きを求める（突き抜けず、浮かない） */
  function gripW(sd, ax, aD, rad, out) { const sg = sd === 'right' ? -1 : 1; let sn = 0; for (const f of [...FN, 'Thumb']) { const c = chain(sd, f); if (!c) continue; const th = f === 'Thumb', R2 = rad + (th ? .0085 : .0072), J = c.J.clone(), u = []; c.v.forEach((v, i) => { const L = v.length(); if (th && i === 0) { const d = v.clone().normalize().add(V(0, -.45, 0)).normalize(); u.push(d); J.addScaledVector(d, L); return; }
      const w = ax.clone().sub(J); w.addScaledVector(aD, -w.dot(aD)); const D = Math.max(1e-5, w.length()), a = Math.asin(Math.min(.999, R2 / D)); w.normalize(); if (!sn) { const t1 = w.clone().applyAxisAngle(aD, a).x * sg, t2 = w.clone().applyAxisAngle(aD, -a).x * sg; sn = t1 > t2 ? 1 : -1; } const d = w.applyAxisAngle(aD, (th ? -sn : sn) * a); if (th) d.addScaledVector(aD, .35).normalize(); u.push(d); J.addScaledVector(d, L); }); dirs2q(c, u, out); } }
  /* 指を曲げるだけの形（度）と、二本の指先でつまむ形 */
  const flex = (sd, f, a, out) => { const c = chain(sd, f); if (!c) return null; const sg = sd === 'right' ? -1 : 1; let t = 0; const u = c.v.map((v, i) => { t += a[i] * Math.PI / 180; return v.clone().normalize().applyAxisAngle(V(0, 0, 1), -sg * t); }); dirs2q(c, u, out); return c.v.reduce((J, v, i) => J.addScaledVector(u[i], v.length()), c.J.clone()); };
  function pinch(sd, gap, out) { const sg = sd === 'right' ? -1 : 1, I = flex(sd, 'Index', [50, 26, 8], out); flex(sd, 'Middle', [58, 34, 12], out); flex(sd, 'Ring', [64, 44, 20], out); flex(sd, 'Little', [66, 48, 22], out); const c = chain(sd, 'Thumb'), T2 = I.clone().add(V(-sg * (gap + .0145), 0, .002)), L = c.v.map(v => v.length()); let P = [c.J.clone()]; c.v.forEach((v, i) => P.push(P[i].clone().add(v.clone().normalize().add(V(0, -.5, 0)).normalize().multiplyScalar(L[i])))); for (let k = 0; k < 24; k++) { P[3].copy(T2); for (let i = 2; i >= 0; i--) P[i].sub(P[i + 1]).setLength(L[i]).add(P[i + 1]); P[0].copy(c.J); for (let i = 0; i < 3; i++) P[i + 1].sub(P[i]).setLength(L[i]).add(P[i]); } dirs2q(c, [0, 1, 2].map(i => P[i + 1].clone().sub(P[i]).normalize()), out); return I.add(P[3]).multiplyScalar(.5); }
  /* 腕：肩から手首の場所まで、二本の骨の逆算（ひじは外の下へ） */
  function arm(sd, wrist, Q, w, fingers) { if (w < .001) return; const sg = sd === 'right' ? -1 : 1, U = nb(sd + 'UpperArm'), Lw = nb(sd + 'LowerArm'), Hd = nb(sd + 'Hand'); U.updateWorldMatrix(true, false); const s0 = U.getWorldPosition(V(0, 0, 0)), qp = U.parent.getWorldQuaternion(Qx()), l1 = Lw.position.length(), l2 = Hd.position.length(), tv = wrist.clone().sub(s0), D = Math.min(tv.length(), (l1 + l2) * .985); tv.normalize();
    const pole = V(sg * .55, -1, -.25); pole.addScaledVector(tv, -pole.dot(tv)).normalize(); const c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), el = s0.clone().addScaledVector(tv, l1 * c).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - c * c))), d1 = el.clone().sub(s0).normalize(), d2 = s0.clone().addScaledVector(tv, D).sub(el).normalize();
    const n1 = pole.clone().addScaledVector(d1, -pole.dot(d1)); const hn = V(0, -1, 0).applyQuaternion(Q), n2 = n1.clone().normalize().lerp(hn, .55), q1 = hq4(sg, d1, n1), q2 = hq4(sg, d2, n2);
    U.quaternion.slerp(qp.invert().multiply(q1), w); Lw.quaternion.slerp(q1.clone().invert().multiply(q2), w); Hd.quaternion.slerp(q2.clone().invert().multiply(Q), w); for (const k in fingers) { const b = nb(k); b && b.quaternion.slerp(fingers[k], w); } }
  /* ---- 動きの台本（12-11 本人「自然な操作で、自然な装着感」「操作のタイミングと風景が変わるタイミングを自然に」）
     AC＝いまの動き（k：wear 身につける／sw 切りかえて触れる／off はずす）。t は動きの中の秒。手が道具に触れたこまで show() を呼び、そのこまから景色が変わる。
     姿勢は毎こま台本から決め、動きが変わった瞬間の姿勢（Q0）から短くつなぐ＝途中で別の道具を押しても跳ばない */
  const AC = { tool: null, s: '', k: '', t: 9, sp: 1, done: true, bt: 9, bd: .2, P: 1, tt: 0, look: true, lz: 0 }, WT = { glasses: .97, phones: .76, hat: .98, dial: .95, glove: 1.34, scoop: .56 }, SWT = .3;
  let SPR = null, HP0 = null, SC = null, SCT = null, BEZ = null, TR = null, EYE = null, HAX = 0, HAZ = 0, SPX = 0, BRE = 0, fxA = {}, twA = 1, fp0 = null; const LW = {}, LE = {}, LQ = {}, Q0 = {}, RQ = {}, ss = THREE.MathUtils.smoothstep, GL = { right: { s: 0, on: false, k: 0 }, left: { s: 0, on: false, k: 0 } }, HN = ['right', 'left'], SGN = { right: -1, left: 1 };
  const GZ = new THREE.Object3D();
  const modeAng = m => -(T.find(t => t.id === 'clock').m.indexOf(m)) * Math.PI / 6; /* 見え方ごとに、縁の止まる位置を決めておく（30 度ずつ） */
  function snap(d) { for (const k in LQ) (Q0[k] ||= Qx()).copy(LQ[k]); AC.bt = 0; AC.bd = d; }
  function act(k, t) { const same = AC.tool === t;
    if (k === 'sw' && same && AC.k !== 'off' && !AC.done) { AC.sp = 1.7; return; } /* 触れる前にまた押された：急いで、最後の選択へ */
    const near = k === 'sw' && same && AC.t < (AC.k === 'sw' ? .8 : WT[t.shape] + .3); if (same && tools[t.id] && tools[t.id].wp) fp0 = { p: tools[t.id].wp.clone(), q: tools[t.id].wq.clone() }; else fp0 = null;
    if (1) snap(k === 'wear' ? .18 : .2); else snap(.2);
    Object.assign(AC, { em: 0, tool: t, s: t.shape, k, t: RM ? 8 : near ? .12 : 0, sp: 1, done: false, look: k === 'off', lz: 0, P: 1 }); TR = null; if (RM) { AC.done = true; show(k !== 'off'); if (t.shape === 'dial' && mode) BEZ = modeAng(mode); } }
  /* 触れた：このこまから景色が変わる */
  function show(on) { SC = on ? mode : null; SCT = on ? cur : null; fxA = { ...fx }; twA = tw; AC.tt = AC.t; AC.pt = 0; AC.P = RM ? 1 : 0; AC.done = true; if (SC) { if (SC.g === 'koyomi') koyArc(SC.sk); requestAnimationFrame(() => setTimeout(() => mode && fxStart(), 0)); } }
  function handPrep() { const o = HP0 = { pin: {}, pinO: {}, pt: {}, ptO: {}, flat: {}, cup: {}, open: {}, close: {}, read: {}, dial: {} };
    for (const sd of HN) { const g = SGN[sd]; o.pin[sd] = {}; o.pinO[sd] = pinch(sd, .004, o.pin[sd]); o.pt[sd] = {}; o.ptO[sd] = flex(sd, 'Index', [16, 18, 10], o.pt[sd]).add(V(0, -.006, 0)); flex(sd, 'Middle', [44, 50, 30], o.pt[sd]); flex(sd, 'Ring', [56, 58, 34], o.pt[sd]); flex(sd, 'Little', [60, 58, 34], o.pt[sd]);
      for (const [k, a] of [['flat', [6, 9, 6]], ['cup', [14, 18, 12]], ['open', [4, 4, 3]], ['close', [52, 58, 34]], ['read', [14, 16, 10]]]) { o[k][sd] = {}; FN.forEach((f, i) => flex(sd, f, a.map(x => x * (1 + i * .12)), o[k][sd])); }
      for (const k of ['pt', 'flat', 'cup', 'open', 'close', 'read']) { const c = chain(sd, 'Thumb'), z = k === 'close' || k === 'pt' ? -.8 : -.2; dirs2q(c, c.v.map((v, i) => v.clone().normalize().add(V(z === -.8 ? g * .25 * i : 0, z * (i + 1) / 3, 0)).normalize()), o[k][sd]); } }
    /* 棒の形の道具：柄（半径 12 mm ほど）は手のひらを斜めに渡り、4 本の指が回りこみ、親指は反対側から人さし指にかかる */ o.sA = V(-.57, 0, .82).normalize(); o.sP = V(-.054, -.0225, -.004); o.rod = {}; gripW('right', o.sP, o.sA, .0118, o.rod);
    o.pinD = {}; o.mD = pinch('left', .011, o.pinD);
    o.dP = V(-.078, -.026, 0); flex('right', 'Index', [3, 8, 8], o.dial); flex('right', 'Middle', [3, 8, 8], o.dial); flex('right', 'Ring', [5, 9, 9], o.dial); flex('right', 'Little', [7, 11, 10], o.dial); { const c = chain('right', 'Thumb'); dirs2q(c, [V(-.5, -.3, .8).normalize(), V(-.7, -.2, .68).normalize(), V(-.75, -.2, .6).normalize()], o.dial); } }
  const mixF = (a, b, t) => { const o = {}; for (const k in a) o[k] = a[k].clone().slerp(b[k] || a[k], t); return o; };
  /* 手の形の目標 {p：手首, Q：手の向き, f：指}。hold＝手の中の点 c が、世界の点 w に重なる手首を求める */
  const hold = (w, Q, c, f) => ({ p: w.clone().sub(c.clone().applyQuaternion(Q)), Q, f }), mixT = (a, b, t) => ({ p: a.p.clone().lerp(b.p, t), Q: a.Q.clone().slerp(b.Q, t), f: mixF(a.f, b.f, t) });
  const bump = (t, a, b, c, d) => ss(t, a, b) * (1 - ss(t, c, d));
  const mp = (o, x, y, z) => { const c = o.g.children[0]; return V(x, y, z).multiplyScalar(c.scale.x).add(c.position).multiplyScalar(o.ws).applyQuaternion(o.wq).add(o.wp); };
  /* 帽子のつばの縁の点（形のゆがみごと、実物の頂点から） */
  function brimAt(o, ang) { const b = o.g.children[0].userData.brim, K = 'br' + ang.toFixed(2); if (!o[K]) { b.updateMatrix(); const p = b.geometry.attributes.position, d = V(Math.sin(ang), 0, Math.cos(ang)), v = V(0, 0, 0); let best = -9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z), a = (v.x * d.x + v.z * d.z) / r - Math.abs(r - .192) * 12; if (a > best) { best = a; o[K] = v.clone().applyMatrix4(b.matrix); } } } const q = o[K]; return mp(o, q.x, q.y, q.z); }
  /* ダイヤルの音：目盛り一つごとの乾いた「カチ」と、止まる所の少し深い一打（自作の合成。押したあとだけ鳴る） */
  const CLK = []; function click(deep, v = 1) { CLK.push([performance.now(), deep ? 1 : 0, BEZ]); if (CLK.length > 90) CLK.shift(); if (!TAP()) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume(); const t0 = actx.currentTime, g = actx.createGain(); g.gain.value = (deep ? .075 : .04) * v; g.connect(actx.destination);
    if (!click.b) { const b = click.b = actx.createBuffer(1, actx.sampleRate * .012 | 0, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * .0011)); }
    const n = actx.createBufferSource(), hp = actx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = deep ? 2300 : 4300; hp.Q.value = 1.1; n.buffer = click.b; n.connect(hp).connect(g); n.start(t0);
    for (const [f, a, d] of deep ? [[1180, .5, .05], [2630, .35, .032]] : [[3350, .34, .016], [5480, .2, .01]]) { const o = actx.createOscillator(), e = actx.createGain(); o.frequency.value = f * (1 + (Math.random() - .5) * .02); e.gain.setValueAtTime(a, t0); e.gain.exponentialRampToValueAtTime(.0005, t0 + d); o.connect(e).connect(g); o.start(t0); o.stop(t0 + d + .01); } } catch (e) { } }
  /* 縁を回す台本：30〜60 度ずつ、つまんで回す→離して戻す→つまみ直す。ph＝つまむ指の角度（輪と同じだけ動く）、out＝指を離している量 */
  function turnPlan(to, wear) { const d = to - BEZ, n = Math.min(3, Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 3 + .01)))), D = wear ? .34 : n > 1 ? .34 : .42; return { a: BEZ, d, n, D, G: .15, T: n * D + (n - 1) * .15, last: BEZ, end: false }; }
  function turnAt(p, t) { const st = p.D + p.G, i = Math.min(p.n - 1, Math.floor(Math.max(0, t) / st)), x = Math.min(1, Math.max(0, (t - i * st) / p.D)), e = THREE.MathUtils.smootherstep(Math.pow(x, 1.06), 0, 1), g = i < p.n - 1 ? Math.min(1, Math.max(0, (t - i * st - p.D) / p.G)) : 0, h = p.d / p.n, gs = g * g * (3 - 2 * g); return { a: p.a + h * (i + e), ph: h * (e - .5) * (1 - gs) + -h * .5 * gs, out: Math.sin(Math.PI * g), P: (i + e) / p.n }; }
  /* 首のひも：首の後ろから両肩の前を通り、胸もとの輪へ。服の表面の外側（実測の表）を通す */
  const NR = [[-.32, .153, .149, .135, .145, .08, .05, .045], [-.2, .153, .149, .135, .145, .08, .05, .045], [-.15, .156, .151, .135, .145, .077, .048, .042], [-.1, .144, .150, .131, .143, .074, .047, .041], [-.08, .131, .138, .132, .141, .08, .049, .043], [-.06, .114, .123, .135, .139, .084, .05, .043], [-.04, .099, .101, .135, .136, .086, .051, .044], [-.02, .086, .085, .11, .129, .084, .048, .043], [0, .075, .071, .085, .109, .07, .046, .042], [.02, .064, .059, .063, .074, .053, .042, .04], [.045, .05, .05, .05, .05, .05, .042, .04]];
  const surf = (y, a) => { a = Math.abs(a) * 6 / Math.PI; const i = Math.min(5, Math.floor(a)), f = a - i; let j = 0; while (j < NR.length - 2 && y > NR[j + 1][0]) j++; const A = NR[j], B = NR[j + 1], k = Math.min(1, Math.max(0, (y - A[0]) / (B[0] - A[0]))), g = R => R[1 + i] + (R[2 + i] - R[1 + i]) * f; return g(A) + (g(B) - g(A)) * k; };
  let CORD = null; const CN = 64;
  function cordFrame(o, Np, Qc, wear, H, m) { if (!CORD) { const g = new THREE.BufferGeometry(), K = 7, ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((CN + 1) * K * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((CN + 1) * K * 3), 3)); for (let i = 0; i < CN; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; ix.push(a, a + K, b, b, a + K, b + K); } g.setIndex(ix); CORD = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3b3230, roughness: .72, side: THREE.DoubleSide })); CORD.frustumCulled = false; CORD.renderOrder = 1; CORD.pts = Array.from({ length: CN + 1 }, () => V(0, 0, 0)); S.add(CORD); }
    const P = CORD.pts, g = o.g, c = g.children[0], rp = x => V(x, .1655, .0).multiplyScalar(c.scale.x).add(c.position).applyMatrix4(g.matrixWorld), ra = rp(.004), rb = rp(-.004), sc = g.scale.x; g.updateMatrixWorld(true);
    const Qi = Qc.clone().invert(), la = ra.clone().sub(Np).applyQuaternion(Qi), lb = rb.clone().sub(Np).applyQuaternion(Qi), k = wear;
    for (let i = 0; i <= CN; i++) { const u = i / CN, th = (u - .5) * 2, sg = u < .5 ? 1 : -1, w = Math.abs(th); /* u=0 左の端、.5 首の後ろ、1 右の端 */
      const F = V(0, 0, 0), D = V(0, 0, 0), E = V(0, 0, 0);
      if (k < 1) { const a = Math.PI * 2 * u, x = Math.sin(a) * .105 * (1 - .25 * Math.cos(a)), y = .1655 + .012 * Math.sin(Math.PI * u) - (1 - Math.cos(a)) * .5 * .40 + .06 * Math.sin(a) ** 2; F.set(x * 1, y, -.034 - .012 * Math.sin(a * .5)).multiplyScalar(c.scale.x).add(c.position).applyMatrix4(g.matrixWorld); }
      if (k > 0) { const L = sg > 0 ? la : lb;
        { const a = Math.PI * (1 - w) * .94 + .06 * Math.PI, f = ss(w, .5, 1); D.set(sg * Math.sin(a) * .158, H, -Math.cos(a) * -.15).lerp(L, f * f * (3 - 2 * f)); } /* くぐる輪 */
        { const q = Math.min(1, w / .52), a = Math.PI * (1 - q * .80); if (w <= .52) { const y = .014 + .012 * Math.sin(q * Math.PI * .5) - .045 * q * q * q; const r = surf(y, a) + .0055; E.set(sg * Math.sin(a) * r, y, Math.cos(a) * r); } else { const a0 = Math.PI * .2, y0 = -.019, r0 = surf(y0, a0) + .0055, f = (w - .52) / .48; E.set(sg * Math.sin(a0) * r0, y0, Math.cos(a0) * r0).lerp(L, f); const sag = Math.sin(Math.PI * f); E.y -= .004 * sag; const aa = Math.atan2(E.x, E.z), rr = Math.hypot(E.x, E.z), s = surf(Math.max(-.3, E.y), aa) + .0055; if (rr < s) { E.x = Math.sin(aa) * s; E.z = Math.cos(aa) * s; } } }
        D.lerp(E, m).applyQuaternion(Qc).add(Np); }
      P[i].copy(k >= 1 ? D : k <= 0 ? F : F.lerp(D, k)); }
    for (let z = 0; z < 3; z++) for (let i = 1, a = P[0].clone(), b = V(0, 0, 0); i < CN; i++) { b.copy(P[i]); P[i].multiplyScalar(.5).addScaledVector(a, .25).addScaledVector(P[i + 1], .25); a.copy(b); }
    const pa = CORD.geometry.attributes.position, na = CORD.geometry.attributes.normal, K = 7, t = V(0, 0, 0), n = V(0, 0, 1), b = V(0, 0, 0), r = .0021 * Math.min(1, sc); for (let i = 0; i <= CN; i++) { t.copy(P[Math.min(CN, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n); for (let j = 0; j < K; j++) { const a = j / K * Math.PI * 2, C = Math.cos(a), Z = Math.sin(a), x = n.x * C + b.x * Z, y = n.y * C + b.y * Z, z = n.z * C + b.z * Z; pa.setXYZ(i * K + j, P[i].x + x * r, P[i].y + y * r, P[i].z + z * r); na.setXYZ(i * K + j, x, y, z); } } pa.needsUpdate = na.needsUpdate = true; CORD.visible = g.visible && sc > .02; }
  let DS = null; /* 胸もとのダイヤルの揺れ（体の動きに少し遅れる） */
  const CO = { H: .34, m: 0, sd: 0 };
  const BN = [...HN.flatMap(sd => ['UpperArm', 'LowerArm', 'Hand', 'ThumbMetacarpal', 'ThumbProximal', 'ThumbDistal', ...FN.flatMap(f => [f + 'Proximal', f + 'Intermediate', f + 'Distal'])].map(k => sd + k)), 'head', 'spine', 'upperChest'];
  /* 碧の元の動きは自分の前のこまの姿勢から続くので、足した分を毎こま戻してから渡す */
  const unHands = () => { for (const k in RQ) nb(k).quaternion.copy(RQ[k]); }, keep = () => { for (const k of BN) { const n = nb(k); if (n) (RQ[k] ||= Qx()).copy(n.quaternion); } };
  function hands(dt) { if (!HP0) handPrep(); keep(); const t = AC.tool, o = t && tools[t.id], A = {}, W = { right: 0, left: 0 }; AC.bt += dt; let hx = 0, hz = 0;
    if (t) { AC.t += dt * AC.sp; const D = .42;
      AC.free = AC.k === 'off' && AC.t > D + .04; if (AC.k === 'off' && AC.t > .9) { AC.tool = null; AC.k = ''; AC.lz = 0; AC.free = false; } }
    const T1 = AC.tool; const off = AC.k === 'off', sw = AC.k === 'sw' ? AC.t : 9, U = { glasses: .68, phones: .74, hat: .7, dial: .8, glove: .4, scoop: .5 }[AC.s] || 0, u = !T1 ? 9 : off ? U - (U - .24) * ss(AC.t, .1, .42) : AC.k === 'wear' ? AC.t : 9, br = RM ? 0 : Math.sin(wt * 1.1) * .003;
    /* 顔の向き（首の骨に少しだけ足す）。姿勢を決める前に入れる */
    if (T1) { const on = !AC.look || AC.t < AC.tt + .1; if (AC.s === 'dial' && (AC.k === 'wear' ? AC.t > .6 : 1) && on) hx = .13; else if (AC.s === 'glove' && on) hx = .1; else if (AC.s === 'phones' && AC.k === 'sw') hz = -.15 * (AC.hs || 1) * bump(AC.t, .05, .35, .9, 1.4); else if (AC.s === 'hat' && AC.k === 'sw') hx = -.08 * bump(AC.t, .1, .4, .9, 1.4); else if (AC.s === 'glasses' && AC.k === 'wear') hx = .06 * bump(AC.t, .2, .5, .7, 1); }
    const em = vrm.expressionManager; if (em && T1 && (AC.s === 'dial' || AC.s === 'glove') && AV._lidDown) em.setValue('blink', Math.max(0, (em.getValue('blink') || 0) - AV._lidDown)); /* 手もとを見るとき、まぶたを下げすぎない */
    /* 少し嬉しそうに（12-11 本人）：手にした所で目もとがやわらぎ、景色が変わると目がわずかに開き、ほほえんで、1〜2 秒でふだんの顔へ。強さと間は毎回少し変え、切りかえは小さく */
    if (T1 && !off && !RM) { const k = AC.k === 'sw' ? .62 : 1; if (AC.em === 0 && (AC.k === 'sw' || AC.t > .28)) { AC.em = 1; AC.r = .85 + Math.random() * .3; if (AC.k !== 'sw') AV.express('warm', .5 * AC.r, 1.1); }
      if (AC.em === 1 && AC.done && !(AC.s === 'dial' && TR && !TR.end)) { AC.em = 2; AC.e0 = AC.t; AC.eg = .26 + Math.random() * .14; AV.express('surprise', .38 * k * AC.r, .5); }
      if (AC.em === 2 && AC.t - AC.e0 > AC.eg) { AC.em = 3; const ear = AC.s === 'phones'; AV.express(ear ? 'warm' : 'smile', (ear ? 1 : .92) * k * AC.r, 1.1 + Math.random() * .5); }
      const e = AC.done && AC.em >= 2 ? AC.t - AC.e0 : 9; BRE = k * bump(e, 0, .32, .5, 1.3); SPX += ((e < 1.5 && e > .1 ? ({ glasses: .07, scoop: .06, hat: -.02, dial: -.015 }[AC.s] || 0) * k : 0) - SPX) * (1 - Math.exp(-dt * 5)); } else { BRE *= Math.exp(-dt * 6); SPX *= Math.exp(-dt * 6); }
    { const sp = nb('spine'), uc = nb('upperChest'); if (sp && Math.abs(SPX) > .0005) sp.quaternion.premultiply(q.setFromEuler(e3.set(SPX, 0, 0))); if (uc && BRE > .002) uc.quaternion.premultiply(q.setFromEuler(e3.set(-.028 * BRE, 0, 0))); }
    HAX += (hx - HAX) * (1 - Math.exp(-dt * 11)); HAZ += (hz - HAZ) * (1 - Math.exp(-dt * 11)); const hb = nb('head'); if (Math.abs(HAX) + Math.abs(HAZ) > .0005) hb.quaternion.premultiply(q.setFromEuler(e3.set(HAX, 0, HAZ)));
    if (T1 && o) { const sh = AC.s; hb.updateWorldMatrix(true, false); const hp = hb.getWorldPosition(V(0, 0, 0)), hq = hb.getWorldQuaternion(Qx()), hd = (x, y, z) => V(x, y, z).applyQuaternion(hq).add(hp), hr = (x, y, z) => V(x, y, z).applyQuaternion(hq), rx = a => Qx().setFromAxisAngle(V(1, 0, 0), a);
      const U1 = nb('rightUpperArm'), U2 = nb('leftUpperArm'); U1.updateWorldMatrix(true, false); U2.updateWorldMatrix(true, false); const C = U1.getWorldPosition(V(0, 0, 0)).add(U2.getWorldPosition(V(0, 0, 0))).multiplyScalar(.5), at = (x, y, z) => C.clone().add(V(x, y + br, z)), o34 = SP() ? .34 : .44;
      if (sh === 'glasses') { if (!EYE) { const H = vrm.humanoid, le = H.getRawBoneNode('leftEye'), re = H.getRawBoneNode('rightEye'), rh = H.getRawBoneNode('head'); EYE = le && re ? le.getWorldPosition(V(0, 0, 0)).add(re.getWorldPosition(V(0, 0, 0))).multiplyScalar(.5).sub(rh.getWorldPosition(V(0, 0, 0))).applyQuaternion(rh.getWorldQuaternion(Qx()).invert()) : V(0, .06, .02); }
        const f = 1 - ss(u, .27, .64), push = AC.k === 'wear' ? bump(u, .9, .97, 1.08, 1.25) : 0, fl = .004 * (AC.k === 'wear' ? 1 - ss(u, .9, .98) : 0);
        o.ws = .17 / o34; o.wq.copy(hq).multiply(rx(.16 * f + .05 * (fl / .004) * (1 - f))); o.wp.copy(hd(EYE.x, EYE.y - .002 - fl - .012 * f, EYE.z + .07 + .17 * f));
        const tem = s => hold(mp(o, s * .1145, .0125, -.03), hq4(s, hr(-s * .28, .84, -.46), hr(-s * .9, -.2, -.35)), HP0.pinO[s < 0 ? 'right' : 'left'], HP0.pin[s < 0 ? 'right' : 'left']);
        const br0 = hold(mp(o, 0, .016, .0065), hq4(-1, hr(.42, .86, -.28), hr(.12, -.1, -1)), HP0.ptO.right, HP0.pt.right), sd0 = hold(mp(o, -.1015, .026, .004), hq4(-1, hr(.5, .8, -.3), hr(.35, -.1, -.95)), HP0.ptO.right, HP0.pt.right);
        if (u < 9) { A.left = tem(1); W.left = 1 - ss(u, .68, 1.1); const m = ss(u, .68, .94); A.right = mixT(tem(-1), br0, m); A.right.p.add(hr(-.03, -.02, .05).multiplyScalar(Math.sin(Math.PI * m))); W.right = 1 - ss(u, 1.1, 1.6); }
        else { A.right = sd0; W.right = ss(sw, 0, .28) * (1 - ss(sw, .62, 1.15)); } }
      else if (sh === 'phones') { const f = 1 - ss(u, .28, .7), sx = 1 + .13 * (1 - ss(u, .6, .74)) * (u < 9 ? 1 : 0); o.ws = .33 / o34; o.sx = sx; o.wq.copy(hq).multiply(rx(-.1 * f)); o.wp.copy(hd(0, .085 + .2 * f - .003 * bump(u, .7, .78, .84, 1), -.005 + .03 * f));
        const cup = s => { const p = mp(o, s * .171 * sx, -.052, .004), sd = s < 0 ? 'right' : 'left'; return hold(p, hq4(s, hr(0, .9, -.42), hr(-s, 0, 0)), V(SGN[sd] * .066, -.0165, 0), HP0.cup[sd]); };
        if (u < 9) { A.right = cup(-1); A.left = cup(1); W.right = 1 - ss(u, .98, 1.5); W.left = 1 - ss(u, 1.06, 1.6); } else { if (sw < .05 || !AC.hs) AC.hs = hr(0, 0, 1).x > .12 ? -1 : 1; const n = AC.hs < 0 ? 'right' : 'left'; A[n] = cup(AC.hs); W[n] = ss(sw, 0, .28) * (1 - ss(sw, .95, 1.5)); } }
      else if (sh === 'hat') { const f = 1 - ss(u, .28, .68), pat = AC.k === 'wear' ? bump(u, .9, .98, 1.12, 1.3) : 0, nud = sw < 9 ? bump(sw, .26, .4, .6, .85) : 0, set = u < 9 ? .009 * (1 - ss(u, .9, .98)) : 0; o.ws = .44 / o34; o.wq.copy(hq).multiply(rx(-.3 * f - .05 * nud)).multiply(WEAR.hat.r); o.wp.copy(hd(0, .145 + .19 * f + set - .002 * pat, -.015 + .03 * f));
        const bm = s => { const sd = s < 0 ? 'right' : 'left'; return hold(brimAt(o, s < 0 ? 1.45 : -1.45), hq4(s, hr(-s * .3, .9, -.3), hr(-s * .9, -.1, -.4)), HP0.pinO[sd], HP0.pin[sd]); };
        const top = hold(mp(o, .035, .0655, -.01), hq4(-1, hr(.82, .36, .1), hr(.36, -.92, 0)), V(-.085, -.014, 0), HP0.flat.right), fr = hold(brimAt(o, 2.0), hq4(-1, hr(.3, .88, -.32), hr(.8, -.05, -.6)), HP0.pinO.right, HP0.pin.right);
        if (u < 9) { A.left = bm(1); W.left = 1 - ss(u, .7, 1.15); const m = ss(u, .68, .95); A.right = mixT(bm(-1), top, m); A.right.p.add(hr(-.04, .035, .02).multiplyScalar(Math.sin(Math.PI * m))); W.right = 1 - ss(u, 1.14, 1.7); }
        else { A.right = fr; W.right = ss(sw, 0, .28) * (1 - ss(sw, .7, 1.25)); } }
      else if (sh === 'dial') { const nk = nb('neck'), uc = nb('upperChest') || nb('chest'); nk.updateWorldMatrix(true, false); uc.updateWorldMatrix(true, false); const Np = nk.getWorldPosition(V(0, 0, 0)), Qc = uc.getWorldQuaternion(Qx()), cf = (x, y, z) => V(x, y, z).applyQuaternion(Qc).add(Np), c = o.g.children[0]; CO.Np = Np; CO.Qc = Qc; o.ws = .14 / .26 / c.scale.x;
        const t0 = AC.k === 'wear' ? WT.dial : SWT; if (!off && (AC.k === 'wear' || AC.k === 'sw') && AC.t >= t0 && !TR && mode) { TR = turnPlan(modeAng(mode), AC.k === 'wear'); TR.t0 = AC.t; AC.t1 = AC.t + TR.T; }
        const tt = TR ? AC.t - TR.t0 : 0, tr = TR ? turnAt(TR, tt) : { a: BEZ, ph: 0, out: 0, P: 0 }, te = TR ? TR.t0 + TR.T : 9; if (!TR) { const d = modeAng(mode || t.m[0]) - BEZ, n = Math.min(3, Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 3 + .01)))); tr.ph = -d / n * .5; }
        else if (!TR.end) { BEZ = tr.a; AC.P = Math.max(AC.P, tr.P * .72); const st = Math.PI / 24; if (Math.floor(TR.last / st + .5) !== Math.floor(BEZ / st + .5) && tr.P < .97) click(false, .8 + .4 * Math.random()); TR.last = BEZ; if (tt >= TR.T) { TR.end = true; BEZ = TR.a + TR.d; click(true); } }
        const lf = off || AC.k === '' ? 0 : AC.k === 'wear' ? ss(AC.t, .76, .95) * (1 - ss(AC.t, te + .14, te + .6)) : ss(AC.t, .14, .3) * (1 - ss(AC.t, te + .12, te + .58)), dn = u < 9 ? ss(u, .28, .68) : 1;
        const hang = cf(0, -.287, .172), lift = cf(-.004, -.2, .245), up0 = cf(0, -.03, .27), ce = up0.lerp(hang, dn).lerp(lift, lf), N = V(0, .42 * lf + .02, 1).applyQuaternion(Qc).normalize();
        if (!DS) DS = { p: ce.clone(), v: V(0, 0, 0) }; { const a = ce.clone().sub(DS.p).multiplyScalar(260).addScaledVector(DS.v, -19), h = Math.min(dt, .03); DS.v.addScaledVector(a, h); DS.p.addScaledVector(DS.v, h); const lag = DS.p.clone().sub(ce); lag.y = 0; lag.z = Math.max(0, lag.z); if (lag.length() > .03) lag.setLength(.03); ce.addScaledVector(lag, 1 - Math.max(lf, 1 - dn)); o.sway = -lag.x * 4 * (1 - lf); }
        o.wq.copy(hq4(1, V(1, 0, 0).applyQuaternion(Qc), N.clone().negate().cross(V(1, 0, 0).applyQuaternion(Qc)).negate())); { const X = V(1, 0, 0).applyQuaternion(Qc).addScaledVector(N, 0); X.addScaledVector(N, -X.dot(N)).normalize(); const Y = N.clone().cross(X); o.wq.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, N)).multiply(q.setFromAxisAngle(V(0, 0, 1), o.sway || 0)); } o.wp.copy(ce).sub(c.position.clone().multiplyScalar(o.ws).applyQuaternion(o.wq));
        CO.H = THREE.MathUtils.lerp(.36, .035, dn); CO.m = u < 9 ? ss(u, .6, .8) : 1; CO.sd = 0;
        const s0 = c.scale.x * o.ws, X = V(1, 0, 0).applyQuaternion(o.wq), Y = V(0, 1, 0).applyQuaternion(o.wq), cs = s => { const sd = s < 0 ? 'right' : 'left', r = .156 * (1 - .35 * CO.m); return hold(cf(s * r, CO.H - .004, .035), hq4(s, V(-s * .25, .9, -.3).applyQuaternion(Qc), V(-s, 0, -.1).applyQuaternion(Qc)), HP0.pinO[sd], HP0.pin[sd]); };
        const Qs = hq4(-1, V(.5, .82, -.12).applyQuaternion(Qc), N), sup = { p: ce.clone().sub(HP0.dP.clone().applyQuaternion(Qs)).addScaledVector(Y, -.02), Q: Qs, f: HP0.dial }, ph = .72 + tr.ph, e = X.clone().multiplyScalar(Math.cos(ph)).addScaledVector(Y, Math.sin(ph)), QL = hq4(1, N.clone().addScaledVector(e, -.35), e.clone().negate().addScaledVector(N, -.35)), gp = hold(ce.clone().addScaledVector(e, .1335 * s0 - .0055 + .014 * tr.out).addScaledVector(N, .004 * s0), QL, HP0.mD, HP0.pinD);
        if (u < 9) { const m = ss(u, .68, .93); A.right = mixT(cs(-1), sup, m); A.left = mixT(cs(1), gp, m); const b = Math.sin(Math.PI * m); A.right.p.add(V(-.05 * b, 0, .05 * b)); A.left.p.add(V(.05 * b, 0, .05 * b)); W.left = 1 - ss(u, te + .1, te + .55); W.right = 1 - ss(u, te + .3, te + .85); if (!TR) W.left = W.right = 1; }
        else if (AC.k === 'sw') { A.right = sup; A.left = gp; W.right = ss(sw, 0, .24) * (TR ? 1 - ss(sw, te + .3, te + .85) : 1); W.left = ss(sw, 0, .28) * (TR ? 1 - ss(sw, te + .1, te + .55) : 1); } }
      else if (sh === 'scoop') { const dip = AC.k === 'wear' ? bump(u, .36, .56, .62, 1) : sw < 9 ? bump(sw, .06, .3, .36, .8) : 0, up = { p: at(-.1, -.3 - .035 * dip, .2 + .03 * dip), Q: hq4(-1, V(.1, -.94, .3 + .25 * dip), V(-.14, -.28, -.95)), f: HP0.rod }; if (u < 9) up.f = mixF(HP0.open.right, HP0.rod, off ? 1 : ss(u, .16, .34));
        A.right = up; W.right = 1; A.left = { p: at(.2, -.39, .05), Q: hq4(1, V(.12, -1, .2), V(-.9, 0, -.35)), f: HP0.read.left }; W.left = .95; HP0.sQ ||= (() => { const y = HP0.sA.clone().negate(), z = V(0, 1, 0).addScaledVector(y, -y.y).normalize(); return Qx().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); })(); o.ws = .29 / o34; }
      else if (sh === 'glove') { const m3 = (v, s) => V(-s * v[0], v[1], v[2]), G0 = [.45, .85, .25], G1 = [.6, -.3, -.75], L = .125, isT = SC && SC.g === 'touch' || (!SC && mode && mode.g === 'touch');
        const pres = s => ({ p: at(s * .075, -.2, .21), Q: hq4(s, m3(G0, s), m3(G1, s)), f: HP0.open[s < 0 ? 'right' : 'left'] }); /* s：-1 右・1 左 */
        const pull = (s, sl) => { const b = pres(-s), d = m3(G0, -s).normalize(), dl = V(-s * .85, .45, 0).normalize(), sd = s < 0 ? 'right' : 'left'; return hold(b.p.clone().addScaledVector(d, sl + .004).addScaledVector(dl, -.03), hq4(s, dl, d), HP0.pinO[sd], HP0.pin[sd]); };
        const rdQ = hq4(-1, V(.72, .1, .66), V(.12, -.96, .22)), str = RM ? 0 : Math.sin(wt * 1.5) * .016, rd = { p: at(-.11 + str, -.2 + Math.abs(str) * .12, .24 + str * .5), Q: rdQ, f: HP0.read.right }, pal = { p: at(-.17, -.07, .25), Q: hq4(-1, V(.05, 1, -.05), V(.1, .02, 1)), f: HP0.open.right }, sho = { p: at(-.1, -.2, .23), Q: hq4(-1, V(.82, .2, .5), V(.1, -.93, -.3)), f: HP0.flat.right }, use = isT ? rd : pal;
        const bk = r => { const n = V(0, 1, 0).applyQuaternion(r.Q), w = V(-.052, .0185, .002).applyQuaternion(r.Q).add(r.p); return hold(w, hq4(1, V(-.86, -.28, .05).addScaledVector(n, -.25), n.clone().negate()), V(.112, -.012, 0), HP0.flat.left); };
        const g = AC.k === 'wear' ? AC.t : 9;
        if (off) { const e = L * ss(AC.t, .14, .4); GL.right.s = GL.left.s = e; A.right = pres(-1); A.left = pull(1, e); W.right = W.left = 1; GL.right.on = AC.t < .4; GL.left.on = AC.t < .2; }
        else if (g < 9) { GL.right.s = L * (1 - ss(g, .28, .58)); GL.left.s = L * (1 - ss(g, .72, 1.0)); GL.right.on = g >= .28; GL.left.on = g >= .72; const a = ss(g, .58, .74), b = ss(g, 1.0, 1.12), cl = bump(g, 1.02, 1.12, 1.14, 1.24), d = ss(g, 1.16, 1.34), e = ss(g, 1.5, 1.95), r2 = { ...pres(-1), f: mixF(HP0.open.right, HP0.close.right, cl * .7) }, l2 = { ...pres(1), f: mixF(HP0.open.left, HP0.close.left, cl * .7) };
          A.right = mixT(mixT(mixT(mixT(pres(-1), pull(-1, GL.left.s), a), r2, b), sho, d), use, e); A.left = mixT(mixT(mixT(pull(1, GL.right.s), pres(1), a), l2, b), bk(sho), d); W.right = 1; W.left = 1 - ss(g, 1.46, 1.95); }
        else { GL.right.s = GL.left.s = 0; GL.right.on = GL.left.on = true; const k = sw < 9 ? ss(sw, 0, .24) * (1 - ss(sw, .5, .95)) : 0; A.right = mixT(use, sho, k); W.right = 1; A.left = bk(A.right); W.left = sw < 9 ? ss(sw, 0, .28) * (1 - ss(sw, .46, .95)) : 0; } }
      if (fp0 && AC.bt < .2) { const b = ss(AC.bt, 0, .2); o.wp.copy(fp0.p.clone().lerp(o.wp, b)); o.wq.copy(fp0.q.clone().slerp(o.wq, b)); } }
    if (!T1 || AC.s !== 'glove') GL.right.on = GL.left.on = false;
    if (BEZ === null) BEZ = modeAng(T.find(x => x.id === 'clock').m[0]) + Math.PI * .5; else if (!(T1 && AC.s === 'dial') && tools.clock && tools.clock.k < .05) BEZ += (modeAng(T.find(x => x.id === 'clock').m[0]) + Math.PI * .5 - BEZ) * Math.min(1, dt * 3);
    /* 触れた合図 */
    if (T1 && !AC.done) { const w = off ? .2 : AC.k === 'wear' ? WT[AC.s] : SWT; if (off ? AC.t >= w : AC.s === 'dial' ? !!TR : AC.t >= w) show(!off); }
    /* 景色は触れた所から 約 1 秒で移る（ダイヤルは回す間に進み、止めたあと 0.6 秒で落ち着く） */ AC.pt += dt; if (AC.P < 1 && !(AC.s === 'dial' && TR && !TR.end)) AC.P = Math.min(1, AC.P + dt / (AC.s === 'dial' && SC ? 1.1 : 1));
    if (T1 && AC.done && !off && !AC.look && AC.t > (AC.s === 'dial' && TR ? TR.t0 + TR.T + .05 : AC.s === 'hat' && AC.k === 'wear' ? 1.75 : AC.tt + .16)) { AC.look = true; AC.lz = AC.t + 4.6; const L = SC && LOOK[SC.g] && LOOK[SC.g](); if (L) AV.lookAt(L); }
    if (AC.lz && AC.t > AC.lz) { AC.lz = 0; AV.lookAt(null); }
    /* 手は、いまの場所から体の前を通って届く（横へ振り回さない）。w＝0 で何もしていない姿勢、1 で目標 */
    if (AC.k === 'off') for (const sd of HN) W[sd] = 1 - ss(AC.t, .42, .88); if (AC.k === 'wear' && !RM) for (const sd of HN) W[sd] *= ss(AC.t, 0, .27);
    for (const sd of HN) if (A[sd] && W[sd] > .001) { const w = Math.min(1, W[sd]), n = nb(sd + 'Hand'); n.updateWorldMatrix(true, false); const p = n.getWorldPosition(V(0, 0, 0)).lerp(A[sd].p, w), b = Math.sin(Math.PI * w); p.z += b * .09; p.x -= SGN[sd] * b * .015; const up = w >= (LW[sd] || 0) - 1e-4; LW[sd] = w; LE[sd] = (LE[sd] ?? 1) + ((up ? .4 : 1) - (LE[sd] ?? 1)) * Math.min(1, dt * 9); arm(sd, p, A[sd].Q, ss(w, 0, LE[sd]), A[sd].f); } else LW[sd] = LE[sd] = 0;
    if (T1 && A.right) { GZ.position.copy(A.right.p); if (A.left) GZ.position.lerp(A.left.p, .5); }
    /* 直前の姿勢からつなぐ */
    const b = AC.bt < AC.bd ? ss(AC.bt, 0, AC.bd) : 1; for (const sd of HN) for (const k of ['UpperArm', 'LowerArm', 'Hand', 'ThumbMetacarpal', 'ThumbProximal', 'ThumbDistal', ...FN.flatMap(f => [f + 'Proximal', f + 'Intermediate', f + 'Distal'])]) { const n = nb(sd + k); if (!n) continue; if (b < 1 && Q0[sd + k]) n.quaternion.copy(q.copy(Q0[sd + k]).slerp(n.quaternion, b)); (LQ[sd + k] ||= Qx()).copy(n.quaternion); }
    if (T1 && AC.s === 'scoop' && !AC.free) { const n = nb('rightHand'); n.updateWorldMatrix(true, false); const Q = n.getWorldQuaternion(Qx()); o.wq.copy(Q).multiply(HP0.sQ); o.wp.copy(HP0.sP).applyQuaternion(Q).add(n.getWorldPosition(V(0, 0, 0))).add(V(0, -.086, 0).applyQuaternion(o.wq)); } }
  /* 手袋の左右：浮かんでいる一組の片方ずつが手もとへ飛び、はめたら体に合わせた形に替わる */
  function gloveFrame(dt) { const o = tools.feel; if (!o) return; const pr = o.g.children[0].userData.pair; if (!pr) return; o.g.updateMatrixWorld(true);
    for (const sd of HN) { const G = GL[sd], h = pr[sd], s = SGN[sd]; h.userData.p0 ||= h.position.clone(); h.userData.q0 ||= h.quaternion.clone(); h.userData.s0 ||= h.scale.clone(); const on = AC.s === 'glove' && AC.tool && AC.k !== 'off'; const want = on ? 1 : 0, dl = AC.k === 'wear' && sd === 'left' ? .34 : 0; if (on) { G.k = AC.k === 'wear' ? Math.max(Math.min(G.k, 1 - 1e-3), ss(AC.t, dl, dl + (dl ? .36 : .28))) : 1; } else if (!G.on) G.k = Math.max(0, G.k - dt / .45); const k = G.k * G.k * (3 - 2 * G.k);
      if (k > 0) { const nh = nb(sd + 'Hand'); nh.updateWorldMatrix(true, false); const Q = nh.getWorldQuaternion(Qx()), p = V(s * (.062 + (on && AC.k === 'wear' ? .125 : .1)), -.002, 0).applyQuaternion(Q).add(nh.getWorldPosition(V(0, 0, 0))); G.q ||= Qx().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, s), V(s, 0, 0), V(0, 1, 0))); const Qw = Q.multiply(G.q), pm = h.parent.matrixWorld, pq = h.parent.getWorldQuaternion(Qx()).invert(), ps = h.parent.getWorldScale(V(0, 0, 0)).x; if (on || !G.wp) { G.wp = p; G.wq = Qw; } const lp = G.wp.clone().applyMatrix4(pm.clone().invert()), lq = pq.multiply(G.wq);
        h.position.copy(h.userData.p0).lerp(lp, k); h.position.z += Math.sin(Math.PI * k) * .05 / ps; h.quaternion.copy(h.userData.q0).slerp(lq, k); const sc = THREE.MathUtils.lerp(1, .76 / ps, k); h.scale.copy(h.userData.s0).multiplyScalar(sc); } else { h.position.copy(h.userData.p0); h.quaternion.copy(h.userData.q0); h.scale.copy(h.userData.s0); G.wp = null; }
      h.visible = !G.on && !(on && AC.k !== 'wear');
      const g = GLV && GLV[sd]; if (g) { const sk = g.parts.skin; if (sk) { sk.visible = G.on; sk.userData.sl.value.set(s * G.s, 0, 0).applyQuaternion(nb(sd + 'Hand').getWorldQuaternion(Qx())).applyQuaternion(sk.getWorldQuaternion(Qx()).invert()).divideScalar(sk.getWorldScale(tmp2).x); } const nh = nb(sd + 'Hand'), Q = nh.getWorldQuaternion(Qx()); for (const p of g.parts) { p.visible = G.on; const p0 = p.userData.p0 ||= p.position.clone(); p.position.copy(p0); if (G.on && G.s > .0005) p.position.add(V(s * G.s, 0, 0).applyQuaternion(Q).applyQuaternion(p.parent.getWorldQuaternion(Qx()).invert()).divideScalar(p.parent.getWorldScale(tmp2).x)); } } } }
  const WEAR = { glasses: { b: 'head', o: [0, .065, .09], w: .17 }, phones: { b: 'head', o: [0, .085, -.005], w: .33 }, hat: { b: 'head', o: [0, .145, -.015], w: .44, r: qe(0, Math.PI, 0) }, dial: { b: 'rightHand', b2: 'rightLowerArm', t: .28, o: [0, .015, .045], w: .08, W: 1 }, glove: { b: 'rightHand', o: [0, 0, 0], w: .14, W: 1 }, scoop: { b: 'rightHand', o: [0, -.02, .03], w: .29, W: 1, r: qe(0, 0, 0) } };
  const wq = new THREE.Quaternion(), wq2 = new THREE.Quaternion();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sc3 = new THREE.Vector3(), pv = new THREE.Vector3();
  const LOOK = { dog: () => tmp2.set(1.2, .6, -.6).clone(), pit: () => stones[1], gardener: () => tmp2.set(1.4, .6, .1).clone(), entom: () => tmp2.set(1.4, 1.3, -.4).clone(), child: () => tmp2.set(-1.6, 1.3, 0).clone(), sight: () => BEE, hear: () => bat, time: () => tmp2.set(.6, 1.6, 0).clone(), koyomi: () => koy.userData.top, oldmap: () => tmp2.set(-1, 1.2, -1.5).clone(), strata: () => tmp2.set(.95, 1.2, .25).clone(), civil: () => tmp2.set(1.2, 1.2, .3).clone(), language: () => tmp2.set(.5, 1.36, 1.6).clone(), role: () => tmp2.set(1, 1.3, 1).clone(), touch: () => tmp2.set(-.75, 1.2, 1.2).clone(), magnet: () => tmp2.set(0, 1.2, -1.3).clone() };
  /* 12-10 本人「色の変化だけで表さない。生き物の 3D と、その生き物がどんな環世界にいるかをグラフィックで」：森（x/02）の生き物の 3D を、その環世界の印と一緒に出す。
     ミツバチ＝花の紫外の模様（蜜標）と空の偏光の向き／犬＝二種類の色の細胞の感度の山／マムシ＝ピットが熱を受ける向き／コウモリ＝声の反響の広がり */
  const CR = {}; let CRmod = null;
  /* 出典（12-10 確かめ）：ミツバチの受容体の山 344/436/544 nm＝Peitsch et al. 1992, J Comp Physiol A 170:23–40／花の紫外の的（中心が吸い先が返す）＝Koski & Ashman 2015, Nature Plants 1:14007（1 種の例）／サバンナ 80 種のうち約 3 割に紫外の模様＝Front Plant Sci 2021, 12:618028／偏光＝背側の縁の紫外受容体（Labhart & Meyer 1999, Microsc Res Tech 47:368）／犬 429/555 nm＝Neitz, Geist & Jacobs 1989, Vis Neurosci 3:119（いずれも 12-10 に要旨と引用で確かめ）*/
  const CRDEF = { sight: { k: 'bee', L: .013 * 5, pos: [.62, 1.02, 1.55] }, dog: { k: 'dog', L: .62, pos: NAR() ? [.3, 0, .8] : [1.2, 0, -.6] }, pit: { k: 'pit', L: .62, pos: NAR() ? [.5, .01, -.9] : [.95, .01, -.75] }, hear: { k: 'bat', L: .25 } };
  function creature(g) { const d = CRDEF[g]; if (!d || CR[g]) return CR[g]; CR[g] = { g: null, d, k: 0 };
    (CRmod ||= import(U('../x/02/creatures.js'))).then(M => { const mk = { bee: M.makeBee, dog: M.makeDog, pit: M.makeMamushi, bat: M.makeBat }[d.k]; const c = mk(); const host = new THREE.Group(); host.add(c); host.visible = false;
      const fit = () => { c.scale.setScalar(1); c.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(c), sz = b.getSize(new THREE.Vector3()), L = Math.max(sz.x, sz.z, .0001); c.scale.setScalar(d.L / L); };
      if (d.k === 'dog') c.scale.setScalar(.95); else if (d.k === 'pit') c.scale.setScalar(.8); else fit(); /* 犬・マムシは取りこんだ 3D（メートルの実寸の器）。骨つきの形は箱で測れないので、森と同じ倍率で */ if (d.pos) host.position.set(d.pos[0], d.pos[1] || gy(d.pos[0], d.pos[2]), d.pos[2]);
      if (d.k === 'dog') host.rotation.y = -2.3; if (d.k === 'pit') host.rotation.y = -1.9; if (d.k === 'bee') host.rotation.y = -1.2;
      S.add(host); CR[g].g = host; CR[g].c = c; if (d.k === 'bat') { bat.visible = false; bat.userData.real = host; } }).catch(e => console.warn('生き物の 3D', e?.message ?? e)); return CR[g]; }
  /* 環世界の印（細い線。物理空間＝参道、情報空間＝数値と記録の札、認知空間＝その生き物の受けとり方の線） */
  let UM = null;
  function umBuild() { UM = {}; const lm = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
    /* 蜂：印は花びらそのもの（根もとが紫外を返さない）に出る。線は描かない */
    UM.bee = new THREE.Group(); UM.bee.userData.m = []; S.add(UM.bee);
  }
  function umFrame() { if (!UM) umBuild(); const sh = (g, a) => { const u = UM[g]; u.visible = a > .01; u.userData.m.forEach(m => m.opacity = a * .75); };
    const ks = fx.sight || 0; sh('bee', ks);
    for (const g in CR) { const o = CR[g]; if (!o.g) continue; const a = fx[g] || 0; o.g.visible = a > .01; o.g.scale.setScalar(Math.max(.001, a));
      if (o.g.visible) { o.c.userData.animate?.(wt, o.d.k === 'bee' || o.d.k === 'bat'); if (o.d.k === 'bee') { o.g.position.set(BEE.x + Math.sin(wt * .7) * .03, BEE.y + Math.sin(wt * 1.3) * .015, BEE.z); } if (o.d.k === 'bat') { o.g.position.copy(bat.position); o.g.rotation.y = -wt * .7 + Math.PI / 2; } } } }
  /* 12-10 本人「グローブは手に持たず、指の骨に沿って手にはめる」：指の骨ごとに筒を付けて骨と一緒に曲げる。指の背に水色の線のライト */
  let GLV = null, HAIR = null, glow = null; const clipP = new THREE.Plane();
  function handSkin(sd, mat) { const want = new Set(); let src = null; const rx = []; vrm.scene.traverse(o => { if (o.isSkinnedMesh && /Body/.test([].concat(o.material)[0].name || '') && /SKIN/i.test([].concat(o.material)[0].name || '')) src = o; }); if (!src) return null;
    vrm.humanoid.getRawBoneNode(sd + 'Hand').traverse(b => want.add(b)); const on = src.skeleton.bones.map(b => want.has(b)), g = src.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, ix = g.index, map = new Map(), p = [], n = [], si = [], sw = [], out = [];
    const ok = i => { let w = 0; for (let k = 0; k < 4; k++) if (on[SI.getComponent(i, k)]) w += SW.getComponent(i, k); return w > .45; }, add = i => { if (!map.has(i)) { map.set(i, p.length / 3); p.push(P.getX(i) + N.getX(i) * .0015, P.getY(i) + N.getY(i) * .0015, P.getZ(i) + N.getZ(i) * .0015); n.push(N.getX(i), N.getY(i), N.getZ(i)); for (let k = 0; k < 4; k++) { si.push(SI.getComponent(i, k)); sw.push(SW.getComponent(i, k)); } } return map.get(i); };
    for (let i = 0; i < (ix ? ix.count : P.count); i += 3) { const t = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); if (t.every(ok)) out.push(...t.map(add)); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); q.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); q.setIndex(out);
    const m = mat.clone(), U = { value: new THREE.Vector3() }; m.side = THREE.DoubleSide; m.onBeforeCompile = sh => { sh.uniforms.uSl = U; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uSl;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += uSl;'); }; m.customProgramCacheKey = () => 'glv';
    const k = new THREE.SkinnedMesh(q, m); k.frustumCulled = false; k.position.copy(src.position); k.quaternion.copy(src.quaternion); k.scale.copy(src.scale); src.parent.add(k); k.updateMatrixWorld(true); k.bind(src.skeleton, src.bindMatrix); k.visible = false; k.userData.sl = U; return k; }
  function gloveBuild(sd) { const H = vrm.humanoid, B = n => H.getRawBoneNode(n), W = b => b.getWorldPosition(new THREE.Vector3()); let mat = null, flm = null;
    tools.feel && tools.feel.g.traverse(o => { if (!o.isMesh || !o.material) return; if (o.material.userData.fl) flm = o.material; else if (!mat && o.material.color && !o.material.map) mat = o.material; });
    mat = (mat || new THREE.MeshStandardMaterial({ color: 0x30363b, roughness: .55 })).clone(); mat.vertexColors = false; mat.side = THREE.FrontSide; mat.transparent = false; mat.opacity = 1; mat.depthTest = true; mat.depthWrite = true;
    flm = flm ? flm.clone() : new THREE.MeshBasicMaterial({ color: 0x8fe3ea, transparent: true, opacity: .55, depthWrite: false }); flm.opacity = .75;
    vrm.scene.updateMatrixWorld(true); const parts = [], hb = B(sd + 'Hand'), ip = B(sd + 'IndexProximal'), lp = B(sd + 'LittleProximal'), mp = B(sd + 'MiddleProximal');
    const tb = [B(sd + 'ThumbMetacarpal'), B(sd + 'ThumbProximal'), B(sd + 'ThumbDistal')].every(Boolean) ? [sd + 'ThumbMetacarpal', sd + 'ThumbProximal', sd + 'ThumbDistal'] : [sd + 'ThumbProximal', sd + 'ThumbIntermediate', sd + 'ThumbDistal'];
    if (!hb || !ip || !lp || !mp) return ((GLV ||= {})[sd] = { parts });
    const side = W(B(tb[0]) || ip).sub(W(lp)).normalize().multiplyScalar(sd === 'left' ? -1 : 1), gap = W(ip).distanceTo(W(lp)) / 3, up = new THREE.Vector3(0, 1, 0);
    const put = (bone, mesh, pos, dir, back) => { mesh.position.copy(pos); const m = new THREE.Matrix4(), x = new THREE.Vector3().crossVectors(dir, back).normalize(), z = new THREE.Vector3().crossVectors(x, dir).normalize(); m.makeBasis(x, dir, z); mesh.quaternion.setFromRotationMatrix(m); bone.updateWorldMatrix(true, false); bone.attach(mesh); mesh.renderOrder = 1; parts.push(mesh); };
    const seg = (bone, a, b, r, light) => { const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return; d.normalize(); const back = new THREE.Vector3().crossVectors(d, side).normalize(); const c = a.clone().add(b).multiplyScalar(.5);
      
      if (light) put(bone, new THREE.Mesh(new THREE.CylinderGeometry(.0006, .0006, L * .66, 6), flm), c.clone().addScaledVector(back, .0088), d, back); };
    for (const f of ['Index', 'Middle', 'Ring', 'Little']) { const bs = ['Proximal', 'Intermediate', 'Distal'].map(k => B(sd + f + k)); if (!bs.every(Boolean)) continue; const ps = bs.map(W); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8)));
      const r0 = gap * (f === 'Little' ? .62 : .7); for (let i = 0; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], r0 * (1 - i * .08), true); }
    { const bs = tb.map(B); if (bs.every(Boolean)) { const ps = bs.map(W); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8))); for (let i = 1; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], gap * .76 * (1 - (i - 1) * .08), true); seg(bs[0], ps[0], ps[1], gap * .95, false); } }
    { const p0 = W(hb), dir = W(mp).sub(p0), L = dir.length(); dir.normalize(); const back = new THREE.Vector3().crossVectors(dir, side).normalize(), skm = handSkin(sd, mat); parts.skin = skm;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(gap * 1.5, gap * 1.62, L * .4, 32, 1, true), mat.clone()); cuff.material.side = THREE.DoubleSide; put(hb, cuff, p0.clone().addScaledVector(dir, -L * .05), dir, back); cuff.scale.z *= .62; }
    for (const p of parts) p.visible = false; return ((GLV ||= {})[sd] = { parts }); }
  /* 手ざわりの見本：はめた手の先に、石・樹皮・苔のひとかけを浮かべ、指が受けとる凹凸を光の当たりで見せる */
  let SMP = null; const nz = (x, y, z) => Math.sin(x * 1.7 + Math.sin(y * 2.3 + z) * 1.3) * Math.sin(y * 1.9 + Math.sin(z * 2.1 - x) * 1.2) * Math.cos(z * 1.6 + x * .7);
  function smpBuild() { const mk = (g0, col, f) => { const p = g0.attributes.position, n = g0.attributes.normal, c = [], o = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), [d, s] = f(x, y, z); o.push(x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d); c.push(s, s, s); } g0.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g0.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g0.computeVertexNormals(); const m = new THREE.Mesh(g0, new THREE.MeshStandardMaterial({ color: col, roughness: .92, vertexColors: true })); m.visible = false; S.add(m); return m; };
    SMP = { touch: mk(new THREE.SphereGeometry(.075, 160, 110).scale(1.15, .78, .95), 0xa9a69d, (x, y, z) => { const b = nz(x * 22, y * 22, z * 22) * .009, f = nz(x * 150, y * 150, z * 150), g = nz(x * 330 + 3, y * 330, z * 330); return [b + f * .0016 + g * .0009, .78 + f * .16 + g * .16]; }),
      bark: mk(new THREE.CylinderGeometry(.06, .064, .2, 220, 120, false), 0x8a6a4c, (x, y, z) => { if (Math.hypot(x, z) < .058) return [0, .5]; const a = Math.atan2(z, x), w = a * 9 + Math.sin(y * 26 + a * 4) * .9 + Math.sin(y * 61) * .25, r = Math.pow(Math.abs(Math.sin(w)), .55), k = nz(a * 22, y * 110, 2); return [(r - 1) * .011 + k * .0012, .32 + r * .55 + k * .14]; }),
      moss: mk(new THREE.SphereGeometry(.08, 220, 150).scale(1.2, .62, 1), 0x6f8f35, (x, y, z) => { const b = nz(x * 26, y * 26, z * 26), f = nz(x * 260, y * 260, z * 260), g = nz(x * 480, y * 480 + 2, z * 480); return [b * .01 + Math.max(0, f) * .006 + Math.max(0, g) * .003, .45 + Math.max(0, f) * .45 + Math.max(0, g) * .3 + b * .12]; }) }; }
  function smpFrame(on, dt) { if (!SMP) return; const hb = vrm.humanoid.getRawBoneNode('rightHand'); for (const k in SMP) { const m = SMP[k], w = on && SC && SC.id === k ? 1 : 0; m.userData.k = (m.userData.k || 0) + (w - (m.userData.k || 0)) * Math.min(1, dt * 9); m.visible = m.userData.k > .02; if (!m.visible) continue; { const uc = nb('rightUpperArm').getWorldPosition(V(0, 0, 0)).add(nb('leftUpperArm').getWorldPosition(V(0, 0, 0))).multiplyScalar(.5); m.position.copy(uc).add(V(-.11, -.2, .24)).add(pv.set(-.105, k === 'bark' ? -.083 : k === 'moss' ? -.072 : -.08, -.012).applyQuaternion(hq4(-1, V(.72, .1, .66), V(.12, -.96, .22)))); } m.scale.setScalar(m.userData.k); m.rotation.set(k === 'bark' ? .12 : .35, RM ? .4 : wt * .25, k === 'bark' ? .16 : 0); } }
  /* 12-10 本人「帽子をかぶると髪が透ける」：帽子をかぶっているあいだ、つばより上の髪を切って帽子の中に収める */
  function hairMats() { const a = []; vrm.scene.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m && /hair|髪/i.test((m.name || '') + ' ' + o.name)) { if (!a.includes(m)) a.push(m); } }); return a; }
  function frame() {
    if (!vis || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    { const tN = performance.now(); if (!cur && !mode && avDone && app0 >= 0 && clock.elapsedTime - app0 > 4 && tN - (frame.lt || 0) < 31) return; frame.lt = tN; } /* 何も選んでいないときは 30 回/秒に間引く（見た目は同じ） */
    const now = clock.getElapsedTime(), dt0 = Math.min(.05, now - last); last = now; breathe(now); const since = now - pickT;
    if (app0 < 0 && avDone) app0 = now; const ae = RM ? 99 : (app0 < 0 ? 0 : now - app0), ez = x => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };
    if (!cv.dataset.ap) { if (ae >= 1.2) { cv.dataset.ap = 1; cv.style.opacity = ''; } else cv.style.opacity = Math.min(1, ae / .35); }
    if (app0 >= 0 && !puffs && !RM) { if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(236,250,248,1)'); gr.addColorStop(.45, 'rgba(214,244,240,.45)'); gr.addColorStop(1, 'rgba(214,244,240,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); }
      const mk = (pos, r, t0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.copy(pos); sp.visible = false; S.add(sp); return { sp, r, t0 }; };
      puffs = [mk(new THREE.Vector3(-.15, .95, -.35), 2.1, .3), ...T.map((t, i) => tools[t.id] ? mk(tools[t.id].home, .62, 1 + i * .14) : null).filter(Boolean)]; }
    if (puffs) for (const f of puffs) { const a = ae - f.t0; f.sp.visible = a > 0 && a < 1.1; if (f.sp.visible) { f.sp.scale.setScalar(f.r * (.35 + .85 * ez(a))); f.sp.material.opacity = .5 * Math.min(1, a * 6) * Math.pow(1 - a / 1.1, 2); } }
    if (AVroot) AVroot.scale.setScalar(Math.max(.001, ez((ae - .35) / .7)));
    const gid = SC && SC.g; for (const t of T) for (const m of t.m) { if (m !== t.m.find(x => x.g === m.g)) continue; const on = gid === m.g ? AMT : 0; fx[m.g] = AC.P < 1 ? (fxA[m.g] || 0) + (on - (fxA[m.g] || 0)) * ss(AC.P, on > (fxA[m.g] || 0) ? .3 : 0, on > (fxA[m.g] || 0) ? 1 : .6) : (fx[m.g] || 0) + (on - (fx[m.g] || 0)) * Math.min(1, dt0 * 9); }
    { const kz = cur ? 1 : 0, hz = Math.max(fx.sight || 0, fx.dog || 0, fx.pit || 0, fx.language || 0, fx.gardener || 0, fx.entom || 0, fx.child || 0, fx.hear || 0); CB.k += (kz - CB.k) * Math.min(1, dt0 * 1.5); const e = CB.k * CB.k * (3 - 2 * CB.k) * .12; cam.position.copy(CB.p).lerp(CB.f.set(AX, 1.25, 0), e); cam.lookAt(CB.t.copy(CB.l).lerp(CB.f.set(AX, .95, 0), e * 2.2));
      /* 12-10 本人：グローブの手が小さい→PC では手もとへ寄る（大きさは変えず構図で見せる） */ CB.g = (CB.g || 0) + ((cur && (cur.shape === 'glove' || cur.shape === 'dial') && vrm ? (NAR() ? .2 : 1) : 0) - (CB.g || 0)) * Math.min(1, dt0 * 1.4); if (CB.g > .002 && vrm) { const hb = vrm.humanoid.getRawBoneNode('rightHand'); if (hb) { const hw = (CB.h || (CB.h = new THREE.Vector3())).set(AX, 1.06, -.13), g = CB.g * CB.g * (3 - 2 * CB.g); cam.position.lerp(CB.f.set(hw.x * .7, hw.y + .1, hw.z + .95), g * .24); cam.lookAt(CB.t.lerp(hw, g * .4)); } } }
    { const a = gid === 'time' ? 1 + (SC.tw - 1) * AMT : 1; tw = AC.P < 1 ? twA + (a - twA) * ss(AC.P, 0, .9) : tw + (a - tw) * Math.min(1, dt0 * 4); } const dt = dt0 * tw; wt += dt;
    /* 手の動きは hands() */
    /* 碧 */
    if (AV) { const d = Math.min(dt0, 1 / 30); unHands(); AV.update(d, cam, { vrmUpdate: false });
      hands(dt0);
      vrm.update(d); AV.afterVrmUpdate(d);
    }
    /* 道具：碧の周りを浮かぶ → 選んだものは碧の右手へ */
    /* 道具を身につける：めがね＝顔、ヘッドホン＝耳、ぼうし＝頭、ダイヤル＝手首、グローブ＝手、スコップ＝腰 */
    let hp = null, hq = null, ws = 1; const W8 = cur && WEAR[cur.shape]; if (AC.tool && !AC.free ) { const o = tools[AC.tool.id]; if (o && AC.s !== 'glove') { hp = tmp.copy(o.wp); hq = wq.copy(o.wq); ws = o.ws; } }
    /* 12-10 本人「手袋が手に付いていない」：手首→中指の付け根の向きと、親指の側から、手の向きを作ってその形に沿わせる */
    if (vrm) { if (!GLV && AVroot && AVroot.scale.x > .999) { gloveBuild('right'); gloveBuild('left'); } if (!SMP && AVroot && AVroot.scale.x > .999) smpBuild(); gloveFrame(dt0); { const gw = !!(SCT && SCT.shape === 'glove' && AC.s === 'glove' && (AC.k !== 'wear' || AC.t > 1.75) && !(AC.k === 'sw' && AC.t < .85)); smpFrame(gw, gw ? dt0 : dt0 * 5); }
      if (!HAIR) { HAIR = hairMats(); R.localClippingEnabled = true;  } const hw = AC.tool && AC.s === 'hat' && (AC.k === 'wear' ? AC.t > .6 : AC.k === 'off' ? AC.t < .2 : true); const hbn = hw && vrm.humanoid.getRawBoneNode('head');
      if (hbn) { const hq2 = hbn.getWorldQuaternion(new THREE.Quaternion()), n = new THREE.Vector3(0, -1, 0).applyQuaternion(hq2), p = hbn.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .145 + .016, -.015).applyQuaternion(hq2)); clipP.setFromNormalAndCoplanarPoint(n, p); }
      const want = hbn ? [clipP] : null; for (const m of HAIR) if ((m.clippingPlanes || null) !== want) { m.clippingPlanes = want; m.clipping = !!want; m.needsUpdate = true; } }
    /* 選ぶと、碧の手もとに光がふくらみ、そこから道具が形をなす（0.8 秒） */
    if (puffTex && !RM) { if (!SPR) { SPR = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, depthTest: true, opacity: 0, blending: THREE.AdditiveBlending, color: 0x8fb8c4 })); SPR.renderOrder = -1; S.add(SPR); } const on = AC.P < 1 && AC.P > 0 && SC; SPR.visible = !!on; if (on) { const p = AC.P; SPR.position.set(AX, AC.s === 'dial' || AC.s === 'glove' ? 1.1 : AC.s === 'scoop' ? .6 : 1.4, -.5 - p * 2.2); SPR.scale.setScalar(.6 + 7.5 * p * p * (2 - p)); SPR.material.opacity = .2 * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - .4 * p); } }
    if (cur && puffTex && !RM && cur.shape !== 'glove') { if (!glow) { glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, color: 0x9fe6dc })); S.add(glow); } const o = tools[cur.id]; glow.visible = since < 1.1 && !!o; if (glow.visible) { glow.position.copy(o.g.position); const a = since / 1.1; glow.scale.setScalar(.1 + .16 * Math.sin(Math.PI * Math.min(1, a))); glow.material.opacity = .13 * Math.sin(Math.PI * a); } } else if (glow) glow.visible = false;
    for (const t of T) { const o = tools[t.id]; if (!o) continue; const sel = AC.tool === t && !AC.free && t.shape !== 'glove' && hp; o.k = sel ? Math.min(1, o.k + dt0 / (RM ? .05 : t.shape === 'scoop' ? .3 : .28)) : Math.max(0, o.k - dt0 / .5); o.hl = sel ? 0 : (o.hl || 0) + dt0; const k = THREE.MathUtils.smootherstep(o.k, 0, 1);
      /* 漂う：それぞれ違う周期でゆっくり上下・左右・前後へ。選ぶとその場から碧の体へ飛び、選びなおすと元の場所へ帰る */
      const ti = T.indexOf(t), dr = RM ? 0 : 1; slot(ti, o.home); if (NAR() && (t.id === 'record' || t.id === 'feel')) { /* スマホの犬の場面：右の道具を少し上へよけて、犬と重ねない */ o.up = (o.up || 0) + ((gid === 'dog' ? 1 : 0) - (o.up || 0)) * Math.min(1, dt0 * 4); o.home.y += o.up * (t.id === 'record' ? .28 : .13); } tmp2.copy(o.home); tmp2.x += dr * Math.sin(now * .31 + o.ph * 2) * .035; tmp2.y += dr * Math.sin(now * .7 + o.ph) * .03; tmp2.z += dr * Math.sin(now * .23 + o.ph * 3) * .09;
      o.fp = (o.fp || new THREE.Vector3()).copy(tmp2); if (sel) { }
      o.g.position.lerpVectors(tmp2, o.wp, k); o.g.position.z += Math.sin(Math.PI * k) * .35;
      o.g.quaternion.setFromEuler(e3.set(dr * Math.sin(now * .4 + o.ph) * .14, RM ? .4 : FACE[t.shape] + Math.sin(now * .35 + o.ph) * .6, dr * Math.sin(now * .27 + o.ph * 2) * .1)).slerp(o.wq, k);
      const ax = Math.min(1, Math.max(0, (ae - 1 - ti * .14) / .5)), ap = ax >= 1 ? 1 : 1 + 2.2 * Math.pow(ax - 1, 3) + 1.2 * Math.pow(ax - 1, 2), gl = t.shape === 'glove'; o.hv += ((hov === t.id && cur !== t ? 1 : 0) - o.hv) * Math.min(1, dt0 * 12);
      o.g.visible = ax > 0; if (t.shape === 'dial') { const bz = o.g.children[0].userData.bez; if (bz) bz.rotation.z = BEZ || 0; } if (!sel && o.k <= 0) o.sx = 1; o.g.scale.setScalar(Math.max(.001, ap) * (1 + ((gl ? 1 : o.ws) - 1) * k) * (1 + .12 * o.hv)); o.g.scale.x *= 1 + ((o.sx || 1) - 1) * k;
      if (t.shape === 'dial' && vrm && CO.Np) { const on = AC.tool === t && !AC.free; if (!on && k > 0) { CO.H += (.36 - CO.H) * Math.min(1, dt0 * 14); CO.m *= Math.exp(-dt0 * 22); } cordFrame(o, CO.Np, CO.Qc, k, CO.H, CO.m); } else if (t.shape === 'dial' && vrm) cordFrame(o, V(0, 0, 0), Qx(), 0, 0, 0);
      /* ぼうしは髪より手前に描く（髪が透けて見えないように） */
      const front = false; if (o.front !== front) { o.front = front; o.g.traverse(m => { if (m.material && m.material.visible !== false) { m.material.depthTest = !front; m.renderOrder = front ? 20 : 0; m.material.needsUpdate = true; } }); } }
    /* 世界の見え方：道具ごとに画面の色と光を変える */
    { const F = { see: 'saturate(1.22) hue-rotate(-14deg) contrast(1.06)', listen: 'brightness(.82) contrast(1.1)', clock: 'contrast(1.12) saturate(.75) blur(.4px)', record: 'sepia(.35) contrast(1.18) saturate(1.15)', words: 'grayscale(.55) contrast(1.05)', feel: 'contrast(1.35) saturate(.9)' }, f = SCT && AMT > .15 ? (F[SCT.id] || 'none') + '|' + SC.g : 'none'; { /* 12-09：碧と道具の色は変えず、背景の参道だけを変える（髪と肌の色がずれないように） */ bgStep(f === 'none' ? 'none' : BGF[SC.g] ? SC.g : SCT.id, dt0); } }
    /* 生き物の目：蜂の三色（紫外・青・緑）を見える色へ＝紫外→青、青→緑、緑→赤 */
    { const gm = tools.see && tools.see.g.children[0]; gm && gm.userData.lens && gm.userData.lens(SCT && SCT.id === 'see' ? SC.id : 'sight'); }
    const ks = fx.sight || 0, kd = fx.dog || 0, kp = fx.pit || 0; for (const m of env) { const c = m.userData.c, u = m.userData.uv; let r = c.r + (c.g * .95 - c.r) * ks, g = c.g + (c.b - c.g) * ks, b = c.b + (u - c.b) * ks; const y = (r + g) / 2; r += (y - r) * kd; g += (y - g) * kd; const d = 1 - .75 * kp; m.color.setRGB(r * d, g * d, b * d); }
    if (warm) { warm.material.opacity = kp * .8; warm.visible = kp > .01; if (AVroot) { warm.position.set(-.15, 1.05, -.3); } }
    { const k = Math.max(.001, ez((ae - 1) / .9)); for (const [i, f] of flowerGs.entries()) { f.visible = false; /* 12-11 本人：足もとの花は出さない */ f.scale.setScalar(k); } const kt2 = fx.pit || 0; for (const st of stones) st.visible = kt2 > .01; }
    /* 草と落ち葉（時間感覚で遅くなる。手ざわりで石の肌が立つ） */
    { const P = grass.userData.p; for (let i = 0; i < P.length; i++) { const [x, y, z, s, ph] = P[i]; e3.set(RM ? 0 : Math.sin(wt * 1.3 + ph) * .08, ph, RM ? 0 : Math.cos(wt * 1.1 + ph) * .05); m4.compose(tmp.set(x, y, z), q.setFromEuler(e3), sc3.copy(one).setScalar(s)); grass.setMatrixAt(i, m4); } grass.instanceMatrix.needsUpdate = true; }
    { const P = leaves.userData.p; for (let i = 0; i < P.length; i++) { const p = P[i]; if (!RM) { p.y -= p.v * dt; if (p.y < -.05) { p.y = 3.8 + wob(); p.x = (wob() - .5) * leaves.userData.w; } } const y = Math.max(p.y, -.05 * p.x + .01); e3.set(wt * 2 + p.w, p.w, Math.sin(wt * 1.7 + p.w) * .9); const ox = p.x - AX, kx = p.z > -.6 && Math.abs(ox) < .55 ? (ox < 0 ? -.55 : .55) : 0; /* 碧の顔の前は通らない */ m4.compose(tmp.set(p.x + kx + Math.sin(wt * .9 + p.w) * .18, y, p.z), q.setFromEuler(e3), sc3.copy(one).setScalar(p.s)); leaves.setMatrixAt(i, m4); } leaves.instanceMatrix.needsUpdate = true; }
    { const kt = fx.touch || 0; for (const s of stones) s.material.roughness = 1, s.material.flatShading = kt > .5, s.material.needsUpdate = (s.material.flatShading !== s.userData.f) && (s.userData.f = s.material.flatShading, true); }
    /* 色と方位：空と草を同じ「あお」に寄せる */
    /* 聴こえない音 */
    { const a = fx.hear || 0; bat.userData.bm.opacity = a; bat.visible = a > .01 && !bat.userData.real; bat.position.set(Math.cos(wt * .7) * 1.6 + .3, 2.15 + Math.sin(wt * 1.3) * .15, -1 + Math.sin(wt * .7) * .8); bat.rotation.y = -wt * .7; const f = Math.sin(wt * 18) * .6; bat.userData.wl.rotation.z = f; bat.userData.wr.rotation.z = -f;
      for (const r of rings) { if (r.userData.t < 0) { r.material.opacity = 0; continue; } r.userData.t += dt0; r.scale.setScalar(.05 + r.userData.t * 1.6); r.lookAt(cam.position); r.material.opacity = Math.max(0, .85 * (1 - r.userData.t / 1.2)) * a; if (r.userData.t > 1.2) r.userData.t = -1; } }
    mag.userData.lm.opacity = (fx.magnet || 0) * .7; mag.userData.am.opacity = fx.magnet || 0; mag.visible = (fx.magnet || 0) > .01;
    civ.userData.cm.opacity = (fx.civil || 0) * .75; civ.userData.am.opacity = fx.civil || 0; civ.visible = (fx.civil || 0) > .01; for (const a of civ.userData.ar) { const s = (wt * .25 + a.userData.x0) % .3; a.position.x = a.userData.x0 + s; }
    koy.userData.km.opacity = (fx.koyomi || 0) * .8; koy.userData.sm.opacity = fx.koyomi || 0; koy.visible = (fx.koyomi || 0) > .01;
    road.material.opacity = (fx.oldmap || 0) * .9; road.children[0].material.opacity = (fx.oldmap || 0) * .42; road.visible = (fx.oldmap || 0) > .01;
    strata.children.forEach(m => m.material.opacity = (fx.strata || 0) * .92); strata.visible = (fx.strata || 0) > .01;
    for (const g of ['sight', 'dog', 'pit', 'hear']) if ((fx[g] || 0) > .01 || (mode && mode.g === g && cur)) creature(g); umFrame();
    /* HUD の札 */
    const W = wrap.clientWidth, H = wrap.clientHeight, en = EN();
    /* 押す所と名前を、漂う道具の位置に合わせる（平たい道具は名前を近くに） */
    { const th = Math.tan(cam.fov * Math.PI / 360); T.forEach((t, i) => { const o = tools[t.id], b = btns[i]; if (!o || !o.fp) return; pv.copy(o.fp); const d = cam.position.distanceTo(pv); pv.project(cam); const r = Math.max(30, .17 / (d * th) * H * .5), w = r * 2, h = r * 2 + 14, lift = t.shape === 'glasses' || t.shape === 'hat' ? r * .55 : 0, x = Math.max(0, Math.min(W - w, (pv.x * .5 + .5) * W - r)), y = Math.max(0, Math.min(H - h, (-pv.y * .5 + .5) * VH - EX - r));
      if (o.bw !== (w | 0)) { o.bw = w | 0; b.style.width = w.toFixed(0) + 'px'; b.style.height = h.toFixed(0) + 'px'; b.firstChild.style.marginBottom = lift.toFixed(0) + 'px'; } b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; b.style.zIndex = Math.round(50 - d * 10); b.classList.toggle('on', ae > 1.3 + i * .14); }); }
    for (const g of TAGS) { let on = (fx[g.modeId] || 0) > .5; if (on) { pv.copy(g.pos.isObject3D ? g.pos.getWorldPosition(pv) : g.pos).project(cam); on = Math.abs(pv.x) < 1 && Math.abs(pv.y) * VH < H; g.d.style.transform = `translate(${Math.max(8, Math.min((pv.x * .5 + .5) * W + 10, W - 44)).toFixed(1)}px,${Math.max(8, Math.min((-pv.y * .5 + .5) * VH - EX - 26, H - 26)).toFixed(1)}px)`; const tx = en ? g.en : g.ja; if (g.d.textContent !== tx) g.d.textContent = tx; } g.d.classList.toggle('on', on); }
    { const gl = tools.feel; if (gl) { const fm = gl.g.children[0] && gl.g.children[0].userData.fl; if (fm) fm.opacity = cur && cur.id === 'feel' ? .45 + .5 * AMT * (.75 + .25 * Math.sin(wt * 6)) : .5; } }
    R.render(S, cam);
  }
  function run() { if (!raf && ready && vis) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } }
  function boot() { if (started) return; started = true; build(); load().catch(e => console.warn('道具の場面', e)); }
  new IntersectionObserver(x => { x.forEach(k => { if (k.isIntersecting) boot(); }); }, { rootMargin: '1600px 0px' }).observe(box); /* 近づいたら読み込むだけ */
  new IntersectionObserver(x => { x.forEach(k => { vis = k.isIntersecting; if (vis) run(); }); }, { rootMargin: '80px 0px' }).observe(box); /* 見えているあいだだけ描く */
  /* 背景の氷川参道も、道具の見え方に合わせて変える（道具の場面が画面にあるあいだだけ） */
  /* 見え方ごとの色の式の値：灰・明・差・茶・色相・鮮・明 2・差 2（どれも同じ並び） */
  const BGF = { none: [0, 1, 1, 0, 0, 1, 1, 1], dog: [.35, 1, 1, .5, 5, .9, 1, 1], pit: [.85, .32, 1.2, 0, 0, 1, 1, 1], see: [0, 1, 1, .45, 205, 2.4, 1.12, 1], listen: [0, .5, 1.35, .35, 165, 1.6, 1, 1], clock: [0, 1.2, 1, .35, 15, 1, 1, 1], record: [0, 1, 1, 1, 0, 1.9, 1.12, 1.1], words: [1, 1, 1.45, 0, 0, 1, 1.18, 1], feel: [0, 1, 1.9, .3, 0, 1.4, 1.15, 1] };
  /* 景色はゆっくり移る：先に明暗、つぎに色、最後に線と生き物（fx）。色相が大きく変わるときは一度色を落としてから移り、途中で虹色にならない。途中で押されたら、その時の値から次へ */
  let bgC = BGF.none.slice(), bgA = bgC, bgK = 'none', bgP = 1, bgS = '';
  function bgStep(k, dt) { if (k !== bgK) { bgK = k; bgA = bgC.slice(); bgP = 0; } if (bgP < 1) { bgP = AC.P < 1 ? Math.max(bgP, AC.P) : Math.min(1, bgP + dt / (RM ? .05 : .22)); const B = BGF[k], a = THREE.MathUtils.smoothstep(bgP, 0, .62), b = THREE.MathUtils.smoothstep(bgP, .16, .92), hop = Math.abs(B[4] - bgA[4]) > 40; bgC = B.map((v, i) => { const t = i > 2 && i < 6 ? b : a; return bgA[i] + (v - bgA[i]) * t; }); if (hop) { const d = Math.sin(Math.PI * b); bgC[4] = b < .5 ? bgA[4] : B[4]; bgC[5] *= 1 - d; bgC[3] *= 1 - .85 * d; } if (bgP >= 1) bgC = B.slice(); }
    const c = bgC, st = bgP >= 1 && k === 'none' ? 'none' : `grayscale(${c[0].toFixed(3)}) brightness(${c[1].toFixed(3)}) contrast(${c[2].toFixed(3)}) sepia(${c[3].toFixed(3)}) hue-rotate(${c[4].toFixed(1)}deg) saturate(${c[5].toFixed(3)}) brightness(${c[6].toFixed(3)}) contrast(${c[7].toFixed(3)})`; if (st !== bgS) { bgS = st; bgF(st); } }
  let bgLast = 'none', bgOn = false;
  function bgF(f) { if (f !== undefined) bgLast = f; const sd = document.querySelector('.sd-stick'); if (!sd) return;
    if (sd.dataset.f0 === undefined) { sd.style.removeProperty('filter'); const b = getComputedStyle(sd).filter; sd.dataset.f0 = b === 'none' ? '' : b; }
    sd.style.transition = 'opacity .3s linear, filter ' + (f !== undefined ? '0s' : '.9s ease');
    const g = bgOn && bgLast !== 'none' ? bgLast : ''; if (g) sd.style.setProperty('filter', (sd.dataset.f0 + ' ' + g).trim(), 'important'); else sd.style.removeProperty('filter'); }
  new IntersectionObserver(x => { x.forEach(k => { bgOn = k.isIntersecting; bgF(); }); }, { threshold: .15 }).observe(box);
  document.addEventListener('visibilitychange', run);
  backFromWood();
}
