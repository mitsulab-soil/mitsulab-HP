import {face,equipment} from './equipment/catalog.mjs?v=ed574b206d';
/* © mitsulab. HP「02 開発 ① 道具」：森の空き地で、碧の周りに浮かぶ道具に触れると、碧がそれを手に持って試す 3D の場面（2026-12-08 本人）。
   道具は 6 つ（似たものを一つにまとめ、中で切りかえる）。画面の文字と印は細い線の HUD（淡い青緑）。見え方の変化は確かめた事実にもとづく模式（誇張しない）。
   画面に入る手前で読みはじめ、画面の外では描かない。背景は透過（氷川の 3D の上）。 */
import * as THREE from 'three';
import { makeTool, toolEnv, breathe } from './tool-shapes.js?v=d3172e087d';
import { makeLight } from './tool-light.js?v=1213a';
import { AoiReact } from './aoi-react.js?v=1211m';
const box = document.getElementById('s8Stage');
if (box) {
  const EN = () => document.documentElement.getAttribute('data-lang') === 'en';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = p => new URL(p, import.meta.url).href;
  /* 二十四節気（太陽の黄経から。春分＝0） */
  const SEK = ['春分', '清明', '穀雨', '立夏', '小満', '芒種', '夏至', '小暑', '大暑', '立秋', '処暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '啓蟄'];
  const SEKE = ['Spring equinox', 'Clear and bright', 'Grain rain', 'Start of summer', 'Grain buds', 'Grain in ear', 'Summer solstice', 'Minor heat', 'Major heat', 'Start of autumn', 'End of heat', 'White dew', 'Autumn equinox', 'Cold dew', 'Frost descent', 'Start of winter', 'Minor snow', 'Major snow', 'Winter solstice', 'Minor cold', 'Major cold', 'Start of spring', 'Rain water', 'Insects awaken'];
  const d0 = new Date(), doy = (d0 - new Date(d0.getFullYear(), 0, 0)) / 864e5, LAM = (d => { const n = d / 864e5 + 2440587.5 - 2451545, R = Math.PI / 180, g = (357.528 + .9856003 * n) * R; return ((280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) % 360 + 360) % 360; }), LAM0 = LAM(+d0), TOJI = (() => { const ymd = k => { const d = new Date(+d0 + (9 * 60 + 0) * 6e4 + k * 864e5); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - 9 * 36e5; }; for (let k = 0; k < 367; k++) { const a = LAM(ymd(k)), b = LAM(ymd(k + 1)); if (a < 270 && b >= 270) return k; } return 0; })(), SK = Math.floor(((doy - 79.5 + 365.2422) % 365.2422) / 365.2422 * 24) % 24;
  /* 道具（公開中の x/02 の道具を、似たものごとに 6 つにまとめた。中の切りかえ＝m） */
  /* 12-10 本人「道具ごとにボタンを出し、機能を操作して使いこなせるように」：道具の中の切りかえ（m）。g＝効く景色の組、s＝何がどう違って見えるか・なぜ（森 x/02 の道具にある事実の範囲） */
  const T = [
    { ...equipment.find(item=>item.id==='see'), en: 'Creature Glasses', m: [
      { id: 'sight', g: 'sight', ja: 'ミツバチ', en: 'Honeybee', s: 'ミツバチの目が受けとる色は紫外（約 340 nm）・青（約 440 nm）・緑（約 540 nm）の三つ。人に見えない紫外を、見える色へ一つずらして示す（模式）。黄色い花には、中心が紫外を吸い、花びらの先は返すものがある。そんな花では、中心が蜂には花びらとくっきり分かれて見える。その模様は、蜂に何を知らせているのだろう。', se: 'A honeybee’s eye takes in UV (~340 nm), blue (~440 nm) and green (~540 nm). Here UV is shifted into colours we can see (a model). Some yellow flowers absorb UV at the centre and reflect it at the petal tips; to a bee, such a centre stands apart, often as a guide to nectar. What is that pattern telling the bee?' },
      { id: 'dog', g: 'dog', ja: '犬', en: 'Dog', cr: '3D：quander「Animated Dog, Shiba Inu」CC BY 4.0（軽量化）', s: '犬の目で色を受ける細胞は二種類（約 429・555 nm）。人の三種類より一つ少ないので、赤と緑が近い色に見える（模式）。細かい所も人よりぼやける。黄色い花と緑の草が、同じような色に寄っていく。色が頼れないとき、犬は何で花を見分けている？', se: 'A dog’s eye has two kinds of colour cells (about 429 and 555 nm), one fewer than ours, so red and green look alike (a model), and fine detail is blurrier. Yellow flowers and green grass drift towards the same colour. When colour can’t be trusted, how does a dog tell a flower apart?' },
      { id: 'pit', g: 'pit', ja: 'マムシ', en: 'Pit viper', s: 'マムシは目と鼻のあいだのくぼみ（ピット）で赤外、つまり熱を感じる。目の像を暗く、温かいものを明るく重ねる模式。体温を自分で保つ人や鳥は明るく、まわりの気温に近い花や石は暗く沈む。いま、この景色でいちばん温かいのはどこ？', se: 'A pit viper senses infrared, that is heat, with pits between eye and nostril. A model: the eye’s image dims and warm things glow. People and birds, who keep their own heat, shine; flowers and stones near air temperature sink into the dark. Right now, what is the warmest thing in this view?' },
      { id: 'batsee', g: 'hear', r: 10, ja: 'コウモリ', en: 'Bat', s: 'アブラコウモリは約 80→45 kHz の声を出し、はね返るこだまで前の物の形と距離をとらえる。声を高さ 1/10 に移して聴かせ、こだまの輪を景色に重ねる模式。', se: 'A Japanese pipistrelle calls at about 80→45 kHz and reads shapes and distances from the echoes. Shifted to 1/10 pitch, with echo rings over the scene (a model).' }] },
    { ...equipment.find(item=>item.id==='listen'), en: 'Listening Headphones', m: [
      { id: 'hear', g: 'hear', r: 10, ja: '高さ 1/10', en: 'Pitch 1/10', s: 'アブラコウモリの声は約 80→45 kHz。人の耳の上限（約 20 kHz）より高いので聴こえない。時間を 10 倍にのばし、高さを 1/10（約 8→4.5 kHz）に移して鳴らす。声が広がるようすを輪で示す（模式）。返ってきた声から、コウモリは何を知るのだろう。', se: 'A Japanese house bat calls at about 80→45 kHz, above our limit of about 20 kHz. Stretched 10× and moved to 1/10 the pitch (about 8→4.5 kHz) it becomes audible; rings show the call spreading (a model). What does a bat learn from the echo that comes back?' },
      { id: 'hear20', g: 'hear', r: 20, ja: '高さ 1/20', en: 'Pitch 1/20', s: '同じコウモリの声を、時間 20 倍・高さ 1/20（約 4→2.25 kHz）に移す。のびた分、一声の中で高さが下がっていく形（周波数が下がる FM の声）が、耳でたどれるようになる。', se: 'The same bat call, 20× longer at 1/20 the pitch (about 4→2.25 kHz). Stretched further, you can follow by ear how the pitch falls within one call (a downward FM call).' }] },
    { ...equipment.find(item=>item.id==='clock'), en: 'Time Dial', m: [
      { id: 'time', g: 'time', tw: .25, ja: 'ハエ', en: 'Fly', s: 'ハエの目は 1 秒を人の約 4 倍の細かさで刻む。その刻みで見ると、落ち葉は 1/4 の速さで、ひらりと舞うのが一枚ずつ追える（模式）。', se: 'A fly’s eye slices a second about 4× finer than ours. At that rate falling leaves drift at a quarter speed and you can follow each one (a model).' },
      { id: 'pigeon', g: 'time', tw: .6, ja: 'ハト', en: 'Pigeon', s: 'ハトの目がちらつきを見分けられるのは毎秒約 100 回まで。人より細かく刻むので、落ち葉が少しゆっくりに見える（目安）。速く飛びながら景色を読む目。', se: 'A pigeon’s eye tells flicker apart up to about 100 times a second, finer than ours, so leaves fall a little slower (a rough guide): an eye for reading the view in fast flight.' },
      { id: 'human', g: 'time', tw: 1, ja: '人', en: 'Human', s: '人の目がちらつきを見分けられるのは、毎秒およそ 60 回まで（明るさで変わる）。いつもの速さは、人の時間の大きさ。', se: 'Human eyes tell flicker apart up to roughly 60 times a second (it varies with brightness). The usual speed is the human scale of time.' },
      { id: 'gecko', g: 'time', tw: 3, ja: 'ヤモリ', en: 'Gecko', s: 'トッケイヤモリは毎秒約 20 回。人より粗く刻むので、こまとこまのあいだが長く、落ち葉は速く過ぎていく（目安）。夜に暗い所で光を集める目。', se: 'A tokay gecko’s eye reaches about 20 times a second, coarser than ours, so leaves rush past (a rough guide): an eye that gathers light in the dark.' },
      { id: 'koyomi', g: 'koyomi', sk: -1, ja: '天体時間', en: 'Celestial time', s: '一日と一年の大きさで見る（模式）。太陽は南の空を東から西へ渡り、季節で道の高さが変わる。南中の高さは、さいたま（北緯 約 36°）で夏至 約 78°、春分と秋分 約 54°、冬至 約 31°。太陽が低いほど、影は長くのびる。', se: 'A view at the scale of a day and a year (a model). The sun crosses the southern sky from east to west, and its path shifts with the seasons: at noon in Saitama (about 36° N) it stands about 78° high at the June solstice, 54° at the equinoxes and 31° at the December solstice. The lower the sun, the longer the shadows.' }] },
    { ...equipment.find(item=>item.id==='record'), en: 'Time Lantern', m: [
      { id: 'oldmap', g: 'oldmap', ja: '昔の地図', en: 'Old maps', s: '足もとに、水路と道、地割を時代ごとに重ねる（想像図）。今の歩く向きと昔の道がずれて見える。曲がった道は、地形や水にそって通された名残のことがある。いつもの道の曲がり方には、どんな理由がある？', se: 'An old-map road laid at your feet (a model): today’s way and the old one part ways. A bending road may be a trace of one laid along the land and water. Why does your everyday street bend where it does?' },
      { id: 'strata', g: 'strata', ja: '地層', en: 'Strata', s: '足もとの下の断面を取り出して見る（模式）。いちばん上の表土は落ち葉が分解して黒く、下の層は色が明るくなり、さらに下に石まじりの礫の層。上ほど新しく積もったもの。足もとの土は、いつごろ積もったのだろう。', se: 'The ground below as a cross-section (a model): dark topsoil from rotted leaves, paler subsoil, then gravel. The higher, the more recent. When was the soil under your feet laid down?' },
      { id: 'civil', g: 'civil', ja: '工学の目', en: 'Builder’s eye', s: '道や庭をつくる人の目で、5 cm ごとの等高線と水の向きを浮かびあがらせる。線の間がせまい所ほど急で、水は線に直角に、低い方へ流れる。雨の日、この空き地の水はどこへ集まる？', se: 'With a builder’s eye: contour lines every 5 cm and the way water runs. Closer lines mean steeper ground; water crosses the lines at right angles, downhill. On a rainy day, where will the water in this clearing gather?' }] },
    { ...equipment.find(item=>item.id==='words'), en: 'Be-Someone Hat', m: [
      { id: 'language', g: 'language', ja: 'ことば', en: 'Words', s: 'ことばを話す人になりきる。同じ名前で呼ぶもの（「花」「石」「草」）が、同じ輪郭でまとまって見える。名前のない所は、景色からこぼれ落ちていく。', se: 'Speak as someone with words: things called by the same name share one outline: “flower”, “stone”, “grass”. What has no name slips out of the view.' },
      { id: 'gardener', g: 'gardener', ja: '庭師', en: 'Gardener', s: '庭師になりきる。目が向くのは草の伸びと、刈る高さ。同じ空き地が、手入れの段取りとして見えてくる。あなたなら、どこから手を入れる？', se: 'Become a gardener: your eye goes to how far the grass has grown and how high to cut it; the same clearing becomes a plan of work. Where would you start?' },
      { id: 'entom', g: 'entom', ja: '虫の研究者', en: 'Entomologist', s: '木肌のすきまや葉の裏に目を向けます。虫が通った跡や、隠れられそうな場所を探すと、木はどんな住まいに見えてくるでしょう。', se: 'Look in the cracks in the bark and under leaves. Where could an insect travel or find shelter?' },
      { id: 'child', g: 'child', ja: '子ども', en: 'Child', s: '子どもになりきる。目の高さが低くなり、目が向くのは落ちてくる葉。拾って、比べて、遊ぶもの。', se: 'Become a child: your eyes drop lower and follow the falling leaves, things to pick up, compare and play with.' }] },
    { ...equipment.find(item=>item.id==='feel'), en: 'Touch Glove', m: [
      { id: 'touch', g: 'touch', ja: '手ざわり', en: 'Touch', s: '指先で受けとる凹凸を、目に見える起伏として示す（模式）。石の肌はざらつき、葉はなめらか。スマホでは小さく震える。', se: 'Bumps a fingertip feels, shown as relief (a model): rough stone, smooth leaf. Phones give a small buzz.' },
      { id: 'bark', g: 'touch', ja: '樹皮', en: 'Bark', s: '樹皮の縦の割れ目と盛り上がりを、目に見える起伏として示す（模式）。幹が太るにつれ外の皮が割れていくので、割れ目は縦に走る。', se: 'Bark ridges and furrows shown as relief (a model). As a trunk thickens the outer bark splits, so the furrows run lengthwise.' },
      { id: 'moss', g: 'touch', ja: '苔', en: 'Moss', s: '苔の細かい葉の重なりを、やわらかな起伏として示す（模式）。苔には根がなく、葉の表面から直接水を吸う。', se: 'Moss shown as soft fine relief (a model). Mosses have no true roots and take up water through their leaves.' },
      { id: 'magnet', g: 'magnet', ja: '磁力覚', en: 'Magnetoreception', s: '人は感じない地磁気を、線で重ねる。関東では、磁石の北は真北から西へ約 7.5° ずれ、線は地面へ約 49° の角度で沈む。渡り鳥はこの向きと傾きを感じるとされる。見えない線に沿って飛ぶとき、空はどう見えているのだろう。', se: 'The Earth’s magnetic field, which we cannot feel, drawn as lines. Around Tokyo magnetic north lies about 7.5° west of true north and the lines dip about 49°. Migrating birds are thought to sense this direction and dip. Flying along invisible lines, how does the sky look to them?' }] }
  ];
  const add27=(tool,id,g,ja,en,s,se,opt={})=>T.find(t=>t.id===tool).m.push({id,g,ja,en,s,se,...opt});
  add27('see','flight','time','飛翔','Flight','昆虫の速い視覚を想像し、落ち葉の移動をゆっくりと、過去の位置を軌跡で重ねます。模式表現です。','Slow motion and motion trails imagine insect vision.',{tw:.18});
  add27('see','north','magnet','渡り鳥','Migration','渡りの手がかりの一つ、地磁気。磁力線が地面に入る角度を追ってみてください。実際の鳥の視界は未知です。','Follow the inclination of magnetic field lines. This is a model, not a bird’s actual view.');
  add27('clock','history','oldmap','歴史','History','1868年から2025年までの時間を圧縮。水路沿いの小径に地割と街路が重なる様子を想像した模型です。史実の復元ではありません。','An imagined evolution from path to city grid since Meiji, not a historical reconstruction.');
  add27('listen','subsonic','time','低周波','Infrasound','毎秒５回の揺れを、時間を縮めて４０倍の高さで聴く。合成した振動です。','A simulated 5 Hz vibration shifted up 40 times.',{tw:1});
  add27('listen','leafsound','time','葉の動き','Leaf fall','一枚の葉の高さを音に。葉が地面に近づくほど低くなります。風景を耳でたどる実験です。','A falling leaf drives the pitch of a sound. Listen as it nears the ground.',{tw:.55});
  add27('words','watershed','civil','水文学','Water','等高線と勾配をたどると、足もとのくぼみが雨を集める小さな流域として現れます。','Follow the gradient to see hollows as miniature drainage basins.');
  const css = document.createElement('style');
  css.textContent = `/* 12-11 本人「道具は枠でなく空間に浮遊」「文字の説明が多すぎます」：枠・段の札・図・＋をなくし、道具そのものを押す */
#s8Stage{position:relative;margin:.6em 0 2em;width:100vw;left:calc(50% - 50vw)}#s8:has(#s8Stage){isolation:isolate}
#s8Stage .ts-wrap{position:relative;height:min(74vh,740px);touch-action:pan-y}
/* 12-11 本人「四角の枠をなくし、画面いっぱいに途切れず」：描く面を画面の幅と、上下に 60vh ずつ広げ、文の後ろに敷く。上下の端は画面の外で薄れる */#s8Stage .ts-cv{position:absolute;left:0;top:-60vh;z-index:-1;display:block;width:100%;height:calc(100% + 120vh);pointer-events:none;outline:none;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)}
#s8Stage .ts-hud{position:absolute;inset:0;pointer-events:none}
#s8Stage .ts-tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .4s;white-space:nowrap;font:500 14px/1.3 "Shippori Mincho",serif;letter-spacing:.08em;color:#f4f1e8;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}#s8Stage .ts-tag.on{opacity:1}
#s8Stage .ts-fl{position:absolute;left:0;top:0;display:flex;align-items:flex-end;justify-content:center;min-width:56px;min-height:56px;padding:0;margin:0;background:none;border:0;border-radius:50%;cursor:pointer;opacity:0;transition:opacity .25s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#s8Stage .ts-fl.on{opacity:1}#s8Stage .ts-fl[aria-pressed=true]{opacity:0;pointer-events:none}
#s8Stage .ts-fl b{font:500 15px/1.3 "Shippori Mincho",serif;letter-spacing:.1em;white-space:nowrap;color:#f4f1e8;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}
#s8Stage .ts-fl:hover b{color:#bff0ff}#s8Stage .ts-fl:focus-visible{outline:1px solid #bff0ff;outline-offset:4px}#s8Stage .ts-fl[aria-pressed=true]:focus-visible{opacity:1}
#s8Stage .ts-side{min-height:128px;text-align:center}
#top #s8Stage p.ts-say{margin:.2em auto 0!important;width:auto!important;padding:0 16px;text-align:center!important;font:400 17px/1.7 "Shippori Mincho",serif!important;letter-spacing:.08em;color:#f6fafc;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}
#s8Stage .ts-say i.ts-out{display:block;font-style:normal;font-size:15px;color:#ffe2b0;margin-top:.3em}
#s8Stage .ts-say b{display:block;font:500 15px/1.6 "Shippori Mincho",serif;letter-spacing:.14em;color:#bff0ff}
#top #s8Stage .ts-say small{display:block;white-space:nowrap;font:400 12.5px/1.5 "Shippori Mincho",serif!important;letter-spacing:0;opacity:.75}
#s8Stage .ts-sub{display:flex;flex-wrap:wrap;justify-content:center;gap:0 10px;margin:.1em auto 0;padding:0 10px}
#s8Stage .ts-sub button{min-height:44px;min-width:44px;padding:0 .7em;background:none;border:0;font:400 15px/1 "Shippori Mincho",serif;letter-spacing:.08em;color:rgba(232,244,250,.82);cursor:pointer;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}
#s8Stage .ts-sub button[aria-pressed=true]{color:#bff0ff;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:8px}#s8Stage .ts-sub button:focus-visible{outline:1px solid #bff0ff}
#top #s8Stage p.ts-hh{display:none;margin:0 auto!important;text-align:center!important;font:400 14px/1.6 "Shippori Mincho",serif!important;letter-spacing:.08em;color:rgba(232,244,250,.8);text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}#top #s8Stage.ts-picked p.ts-hh{display:block}
#s8Stage .ts-hum{position:absolute;left:50%;top:14px;transform:translateX(-50%);opacity:0;transition:opacity .1s;pointer-events:none;font:500 14px/1.4 "Shippori Mincho",serif;letter-spacing:.14em;color:#f4f1e8;text-shadow:0 0 3px #000,0 1px 8px rgba(0,0,0,.9)}#s8Stage .ts-hum.on{opacity:1}
.s8-qsrc{display:none!important}html body #top #s8 .s8-qsrc+p.s8-go{text-align:center!important}
@media(max-width:759px){#top #s8Stage p.ts-hh{font-size:12.5px!important}#top #s8Stage .ts-say small{font-size:10.5px!important}#s8Stage .ts-wrap{height:auto;aspect-ratio:3/4}#s8Stage .ts-fl b{font-size:12.5px;letter-spacing:.04em}#top #s8Stage p.ts-say{font-size:15px!important;letter-spacing:.04em}#s8Stage .ts-sub{gap:0 2px}#s8Stage .ts-sub button{font-size:14px;padding:0 .6em;letter-spacing:.04em}#s8Stage .ts-side{min-height:150px}}`;
  css.textContent += `
/* 空中ディスプレイ（12-11 本人）：碧にいま届いているものを、道具から伸びる細い光の線と字で、碧の手の届く空中に出す。板は付けない */
#s8Stage .ts-air{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:60}
#s8Stage .ts-air path{fill:none;stroke:#d6f7ff;stroke-width:1.1;stroke-linecap:round;vector-effect:non-scaling-stroke}#s8Stage .ts-air path.h{stroke:#04161d;stroke-width:3.6;stroke-opacity:.42}
#s8Stage .ts-sub{position:absolute;inset:0;margin:0;padding:0;display:block;pointer-events:none;z-index:61;perspective:900px}
#s8Stage .ts-sub button{position:absolute;left:0;top:0;height:44px;min-width:64px;padding:0 12px 0 22px;text-align:left;white-space:nowrap;font-size:15px;color:#f2fbff;pointer-events:none;opacity:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;text-shadow:0 0 2px #021016,0 0 6px rgba(2,16,22,.95),0 1px 12px rgba(2,16,22,.8)}#s8Stage .ts-sub button.l{padding:0 22px 0 12px;text-align:right}#s8Stage .ts-sub.on button{pointer-events:auto}
#s8Stage .ts-sub button[aria-pressed=true]{color:#bff4ff;text-decoration:none;font-weight:600}@media(min-width:760px){#s8Stage .ts-sub button{font-size:17px}#s8Stage .ts-lb{font-size:16px!important}}@media(max-width:759px){#s8Stage .ts-wrap:has(.ts-sub.on) .ts-fl b{font-size:12px;letter-spacing:0}html[lang=en] #s8Stage .ts-sub button{font-size:13px;letter-spacing:0;padding-left:19px;padding-right:4px}html[lang=en] #s8Stage .ts-sub button.l{padding-left:4px;padding-right:19px}}
#s8Stage .ts-lb{position:absolute;left:0;top:0;z-index:59;opacity:0;white-space:nowrap;font:500 13.5px/1.35 "Shippori Mincho",serif;letter-spacing:.06em;color:#f6fcff;text-shadow:0 0 2px #021016,0 0 6px rgba(2,16,22,.95),0 1px 12px rgba(2,16,22,.8)}#s8Stage .ts-lb.hd{font-size:14.5px;color:#bff4ff;letter-spacing:.1em}
#s8Stage .ts-side{min-height:104px}
#top #s8Stage p.ts-say{color:#f2fbff;text-shadow:0 0 2px #021016,0 0 6px rgba(2,16,22,.95),0 1px 12px rgba(2,16,22,.8);perspective:640px}#s8Stage .ts-say b{position:relative;width:max-content;margin:0 auto;padding:0 4px 5px;color:#bff4ff;animation:tsup .45s .12s both}#s8Stage .ts-say b:before{content:"";position:absolute;left:50%;bottom:0;width:calc(100% + 56px);height:1.1px;background:linear-gradient(90deg,transparent,#d6f7ff 22%,#d6f7ff 78%,transparent);transform:translateX(-50%);animation:tsln .4s both}#s8Stage .ts-say span{display:block;margin-top:5px;animation:tsup .5s .24s both}
@keyframes tsln{from{width:0}}@keyframes tsup{from{opacity:0;transform:translateY(7px) rotateX(38deg)}}@media(prefers-reduced-motion:reduce){#s8Stage .ts-say *,#s8Stage .ts-say b:before{animation:none!important}}
.ts-veil{position:absolute;inset:0;pointer-events:none;z-index:2}
@media(max-width:759px){#s8Stage .ts-sub button{font-size:14px;letter-spacing:.02em}#s8Stage .ts-lb{font-size:12.5px;letter-spacing:.02em}#s8Stage .ts-lb.hd{font-size:13px}#s8Stage .ts-side{min-height:112px}}`;
  /* 12-12 本人「文字も空中ディスプレイのような見え方に」：光で結んだ文字＝像と同じ色の発光の縁・細い走査線・ごく弱いゆらぎ。読みやすさのために、外側に暗い縁を残す */
  css.textContent += `
#s8Stage{--air:#9fdfe2}
#top #s8Stage .ts-fl b,#top #s8Stage .ts-sub button,#top #s8Stage .ts-lb,#top #s8Stage p.ts-say,#top #s8Stage .ts-say b,#top #s8Stage .ts-say span,#top #s8Stage .ts-say small,#top #s8Stage .ts-tag,#top #s8Stage .ts-hum,#top #s8Stage p.ts-hh{color:transparent!important;text-shadow:none!important;background-color:transparent!important;background-image:repeating-linear-gradient(180deg,#f4fdff 0 2px,color-mix(in srgb,#f4fdff 70%,var(--air)) 2px 3px)!important;background-size:100% 3px!important;-webkit-background-clip:text!important;background-clip:text!important;filter:drop-shadow(0 0 .5px color-mix(in srgb,var(--air) 80%,#fff)) drop-shadow(0 0 4px color-mix(in srgb,var(--air) 50%,transparent)) drop-shadow(1px 1.4px 0 color-mix(in srgb,var(--air) 16%,transparent)) drop-shadow(0 0 1.4px #021016) drop-shadow(0 1px 6px rgba(2,16,22,.75));animation:tsair 7s linear infinite}
#top #s8Stage .ts-say b,#top #s8Stage .ts-say span,#top #s8Stage .ts-say small{filter:none;animation:none}#top #s8Stage .ts-say b{animation:tsup .45s .12s both}#top #s8Stage .ts-say span{animation:tsup .5s .24s both}
#top #s8Stage .ts-lb.hd,#top #s8Stage .ts-say b,#top #s8Stage .ts-sub button[aria-pressed=true],#top #s8Stage .ts-fl:hover b{background-image:repeating-linear-gradient(180deg,color-mix(in srgb,#fff 55%,var(--air)) 0 2px,color-mix(in srgb,#fff 25%,var(--air)) 2px 3px)!important}
@keyframes tsair{from{background-position:0 0}to{background-position:0 12px}}
#top #s8Stage .ts-sub button.ts-s2{background-image:none!important;filter:none!important;animation:none!important;color:transparent!important}
#top #s8Stage .ts-sub button.ts-s2>span{color:transparent!important;text-shadow:none!important;background-color:transparent!important;background-image:repeating-linear-gradient(180deg,#f4fdff 0 2px,color-mix(in srgb,#f4fdff 70%,var(--air)) 2px 3px)!important;background-size:100% 3px!important;-webkit-background-clip:text!important;background-clip:text!important;filter:drop-shadow(0 0 .5px color-mix(in srgb,var(--air) 80%,#fff)) drop-shadow(0 0 4px color-mix(in srgb,var(--air) 50%,transparent)) drop-shadow(1px 1.4px 0 color-mix(in srgb,var(--air) 16%,transparent)) drop-shadow(0 0 1.4px #021016) drop-shadow(0 1px 6px rgba(2,16,22,.75));animation:tsair 7s linear infinite;animation-timing-function:steps(24)}
#top #s8Stage .ts-sub button.ts-s2[aria-pressed=true]>span{background-image:repeating-linear-gradient(180deg,color-mix(in srgb,#fff 55%,var(--air)) 0 2px,color-mix(in srgb,#fff 25%,var(--air)) 2px 3px)!important}
@media(prefers-reduced-motion:reduce){#top #s8Stage .ts-sub button.ts-s2>span{animation:none}}/* 12-15 見え方の札：光の縁取りは札そのもの（動く層）でなく中の字に付ける。見た目は同じで、縁取りを毎こま GPU で掛け直さない（押した反応が 0.1 秒以内に） */
#top #s8Stage .ts-fl,#top #s8Stage .ts-sub button,#top #s8Stage .ts-lb{will-change:transform,opacity}
#top #s8Stage .ts-fl b,#top #s8Stage .ts-sub button,#top #s8Stage .ts-lb,#top #s8Stage p.ts-say,#top #s8Stage .ts-tag,#top #s8Stage .ts-hum,#top #s8Stage p.ts-hh{animation-timing-function:steps(24)}/* 12-15 押した反応を 0.1 秒以内に：動く札は自分の層にして、光の縁取り（drop-shadow 5 重）を毎こま描き直さない。走査線の流れは 0.5px ずつ（見た目は同じ・描き直しは 1 秒に約 3 回） */
@media(prefers-reduced-motion:reduce){#top #s8Stage .ts-fl b,#top #s8Stage .ts-sub button,#top #s8Stage .ts-lb,#top #s8Stage p.ts-say,#top #s8Stage .ts-tag,#top #s8Stage .ts-hum,#top #s8Stage p.ts-hh{animation:none}}`;
  css.textContent += `
#s8Stage .ts-fl b{flex:none;pointer-events:none}
#s8Stage .ts-guide{max-width:34em;margin:.5em auto 0;padding:0 18px;color:#f4f8f7;font:400 16px/1.9 "Shippori Mincho",serif;letter-spacing:.045em;text-shadow:0 1px 4px #061419}
#s8Stage .ts-guide summary{cursor:pointer;color:#dbf8fa;min-height:44px;line-height:1.6;padding:.6em 0;box-sizing:border-box;font-size:15px}
#s8Stage .ts-guide summary:focus-visible{outline:1px solid currentColor}
#s8Stage .ts-explanation{text-align:start;overflow-wrap:anywhere;padding:.8em 1em 1em;background:linear-gradient(115deg,#0b1b21e8,#0b191dcf);border-top:1px solid #92ccca59}
#s8Stage .ts-guide[hidden]{display:none!important}
@media(max-width:759px){#s8Stage.ts-picked .ts-fl b{max-width:18.5vw;white-space:normal;overflow-wrap:anywhere;line-height:1.15;font-size:11.5px;letter-spacing:0;text-wrap:balance}#s8Stage .ts-fl b{max-width:29vw;white-space:normal;overflow-wrap:anywhere;text-wrap:balance}}
`;
  document.head.appendChild(css);
  const el = (t, c) => { const d = document.createElement(t); d.className = c; return d; };
  const wrap = el('div', 'ts-wrap'), cv = el('canvas', 'ts-cv'), hud = el('div', 'ts-hud'), row = el('div', 'ts-fls'), sub = el('div', 'ts-sub'), say = el('p', 'ts-say'), cmpTag = el('div', 'ts-hum'), holdHint = el('p', 'ts-hh'), side = el('div', 'ts-side');
  cv.setAttribute('role', 'img'); hud.setAttribute('aria-hidden', 'true'); row.setAttribute('role', 'group'); sub.setAttribute('role', 'group'); say.setAttribute('aria-live', 'polite'); cmpTag.setAttribute('aria-hidden', 'true');
  const NS = 'http://www.w3.org/2000/svg', air = document.createElementNS(NS, 'svg'); air.setAttribute('class', 'ts-air'); air.setAttribute('aria-hidden', 'true'); const pa = (c, w) => { const e = document.createElementNS(NS, 'path'); if (c) e.setAttribute('class', c); if (w) e.style.strokeWidth = w; air.appendChild(e); return e; }, airR = [0, 1, 2, 3].map(() => pa('', 1.1)), airP = { h: pa('h'), f: pa('', .8) }; const LB = [0, 1, 2, 3].map(i => { const d = el('div', 'ts-lb' + (i > 2 ? ' hd' : '')); d.setAttribute('aria-hidden', 'true'); return d; });
  wrap.append(cv, hud, row, air, ...LB, sub, cmpTag); side.append(say, holdHint); box.append(wrap, side);
  /* 浮かぶ道具の上に重ねる、見えない押す所（名前は短く一つだけ）。位置は毎こま道具に合わせる */
  /* 12-14 本人「メガネだけでなく、いきものメガネのように道具の名前を書いて」：画面の名前も正式名（英語は HP の英語表示の名） */
  const NM = Object.fromEntries(T.map(t => [t.id, [t.ja, t.en]]));
  let hov = null; const btns = T.map(t => { const b = el('button', 'ts-fl'); b.type = 'button'; b.dataset.id = t.id; b.setAttribute('aria-pressed', 'false'); b.append(document.createElement('b')); b.onclick = () => pick(t.id); b.onpointerenter = b.onfocus = () => { hov = t.id; }; b.onpointerleave = b.onblur = () => { hov = null; }; row.appendChild(b); return b; });
  const FACE = {scoop:.3,...face};
  let cur = null, mode = null, started = false, ready = false, vis = false;
  /* 現れ方：何もない所から舞台が広がり、碧、道具の順に空気に包まれて現れる（2026-12-09 本人） */
  let app0 = -1, avDone = false, puffs = null, puffTex = null;
  const LENS = { dog: 'sight', pit: 'sight', hear: 'hear', time: 'time', koyomi: 'koyomi', gardener: 'role', entom: 'role', child: 'role' };
  /* 機能ごとの一言（何が起きるかだけ） */
  /* 12-13 T125 終わりに外で確かめる問い（答えは出さない） */
  const OUT = { sight: ['外で：黄色い花の中心と花びらの先、同じ色に見える？', 'Outside: do the centre and tips of a yellow flower look the same colour?'], batsee: ['外で：暗い所で手をたたくと、壁の近さが分かる？', 'Outside: clap in the dark. Can you tell how near the wall is?'] };
  const ONE = {flight:['落ち葉の軌道が残る。','Leaves leave trails.'],north:['方角が、空を横切る。','Follow the field.'],history:['小径から街路へ。想像の地図。','A path becomes streets. Imagined map.'],leafsound:['葉の高さが、音の高さに。','Pitch follows height.'],subsonic:['5 Hz → 200 Hz ・ 合成音','5 Hz → 200 Hz · simulation'],watershed:['勾配をたどると、水の行方が見える。','Follow the slope to trace water.'], sight: ['紫外の光が、色になる。', 'Ultraviolet light turns into colour.'], dog: ['赤と緑が、近い色になる。', 'Red and green draw close.'], pit: ['温かいものが、明るく浮かぶ。', 'Warm things glow.'], batsee: ['こだまで、かたちを知る。', 'Shapes, known by echo.'],
    hear: ['耳に届かない声が、聴こえる。', 'A call beyond our ears.'], hear20: ['ひと声の中で、高さが下がっていく。', 'Within one call, the pitch falls.'],
    time: ['一瞬が、長くなる。', 'A moment grows long.'], human: ['いつもの速さは、人の速さ。', 'The usual speed is a human speed.'], pigeon: ['落ち葉が、少しゆっくりになる。', 'Leaves fall a little slower.'], gecko: ['落ち葉が、速く過ぎていく。', 'Leaves rush past.'], koyomi: ['影が動き、季節がめぐる。', 'Shadows move, seasons turn.'],
    oldmap: ['足もとに、昔の道が重なる。', 'An old road lies under today’s.'], strata: ['足もとの下の、土の重なり。', 'Layers of soil beneath you.'], civil: ['雨の水は、どこへ流れる？', 'Where will the rain run?'],
    language: ['名前のあるものだけが、立ちあがる。', 'Only what has a name stands out.'], gardener: ['どこから、手を入れる？', 'Where would you start?'], entom: ['木肌のすきまに、目が向く。', 'Your eye goes to the cracks in the bark.'], child: ['落ちてくる葉に、目が向く。', 'Your eye follows the falling leaves.'],
    touch: ['石のざらざらを、指で読む。', 'Reading the roughness of stone.'], bark: ['樹皮の割れ目を、指で読む。', 'Reading the furrows of bark.'], moss: ['苔のやわらかさを、指で読む。', 'Reading the softness of moss.'], magnet: ['地球の磁力の向きが、光になる。', 'The direction of the Earth’s magnetism, as light.'] };
  /* AMT＝道具の見え方の強さ（景色を押すあいだ 0＝人の見え方） */
  let AMT = 1, DIALSPIN = 0; const e4q = new THREE.Quaternion();
  const guide=el('details','ts-guide'), summary=el('summary','ts-summary'), explanation=el('div','ts-explanation');
  guide.hidden=true; guide.append(summary,explanation); side.append(guide);
  const pane28=el('div','formula28');
pane28.hidden=true;wrap.after(pane28);
const mode33=el('div','mode33');wrap.append(mode33);mode33.hidden=true;
css.textContent+=`
#s8Stage .formula28{position:relative;isolation:isolate;width:min(94%,520px);margin:0 auto 14px;text-align:center;letter-spacing:.04em;color:#e1f6f6;font:14px/1.65 system-ui;perspective:650px}
#s8Stage .formula28::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(95deg,transparent,#11323bd9 19%,#0c242ff2 50%,#11323bd9 81%,transparent),repeating-linear-gradient(transparent 0 3px,#c8ffff11 3px 4px);border-block:1px solid #96dfdb56;transform:rotateX(-6deg);mask-image:linear-gradient(90deg,transparent,#000 13% 87%,transparent)}
#s8Stage .formula28 details{padding:4px 12px 10px}
#s8Stage .formula28 summary{display:block!important;text-align:center!important;list-style:none;cursor:pointer;padding:6px 0;color:#edfafa;font:20px/1.65 Georgia,serif;text-shadow:0 0 9px #93e1dd66}
#s8Stage .formula28 summary::-webkit-details-marker{display:none}
#s8Stage .formula28 summary:after{content:'＋';font:14px system-ui;margin-left:10px}
#s8Stage .formula28 details[open] summary:after{content:'−'}
#s8Stage .formula28 em{display:inline!important;font:inherit!important;color:#ffd699}
#s8Stage .formula28 dl{display:grid;grid-template-columns:auto 1fr;gap:8px 12px;margin:8px auto;width:90%;text-align:left}
#s8Stage .formula28 dd{margin:0}
#s8Stage .formula28 dt{color:#98dedb}
@media(prefers-reduced-motion:no-preference){#s8Stage .formula28 details{animation:rise28 .32s ease-out both}@keyframes rise28{from{opacity:0;transform:translateY(6px) rotateX(12deg)}}}
`;
css.textContent+=`
#s8Stage .formula28{position:absolute;right:2%;bottom:1%;z-index:7;width:max-content;max-width:94%;margin:0;text-shadow:0 1px 4px #001319,0 0 8px #001319;text-align:right;font:12px/1.4 system-ui}
#s8Stage .formula28:before,#s8Stage .formula28 summary:after{display:none!important}
#s8Stage .formula28 details{padding:0}
#s8Stage .formula28 summary{font:22px/1.5 Georgia,serif!important;padding:4px 0;text-align:right!important}
#s8Stage .formula28 details[open]{max-width:min(350px,88vw);background:radial-gradient(ellipse,#021519ed 32%,transparent 80%);text-align:left}
#s8Stage .formula28 details[open] dl{font-size:14px}
@media(max-width:650px){#s8Stage .formula28 summary{font-size:15px!important}#s8Stage .formula28{right:1%;font-size:11px;bottom:0}}
`;
css.textContent+=`
#s8Stage.ts-picked .ts-wrap{min-height:520px}
#s8Stage .formula28{top:28%;bottom:auto;right:14%;width:31%;pointer-events:none;z-index:12;text-align:left}
#s8Stage .formula28 details[open]{background:none;max-width:none}
#s8Stage .formula28 summary{text-align:left!important;font-size:clamp(18px,2vw,28px)!important}
#s8Stage .formula28 dl{margin:12px 0;width:100%;font-size:clamp(14px,1.2vw,18px)!important;gap:10px}
#s8Stage .formula28 details>div{font-size:12px}
#s8Stage .formula28>div{color:#ffdb9b;margin-top:7px}
@media(max-width:759px){
 #s8Stage.ts-picked .ts-wrap{width:100%;aspect-ratio:auto;height:clamp(590px,76vh,700px)}
 #s8Stage .formula28{top:23%;right:1%;width:48%;letter-spacing:0}
 #s8Stage .formula28 summary{font-size:clamp(14px,4vw,18px)!important;white-space:nowrap}
 #s8Stage .formula28 dl{grid-template-columns:1fr;font-size:13px!important;gap:0;line-height:1.32}
 #s8Stage .formula28 dd{margin-bottom:6px}
 #s8Stage .formula28 details>div{font-size:10px}
 #s8Stage .ts-sub button{max-width:31vw}
}
`;
css.textContent+=`
@media(max-width:759px){
#s8Stage .ts-wrap,#s8Stage.ts-picked .ts-wrap{height:clamp(640px,82vh,740px);aspect-ratio:auto;width:100%}
#s8Stage .ts-fl b,#s8Stage.ts-picked .ts-fl b{font-size:10px!important;letter-spacing:0!important;line-height:1.12!important;max-width:18vw}
#s8Stage:not(.ts-picked) .ts-fl b{max-width:28vw;font-size:11px!important}
#s8Stage .formula28{top:24%;text-shadow:0 1px 4px black}
#s8Stage .formula28>div{font-size:13px;margin:0 0 5px;text-align:left}
#s8Stage .formula28 details>div{font-size:10px}
#s8Stage .formula28 dl{margin:6px 0}
#s8Stage .formula28 dt{letter-spacing:.04em}
#s8Stage .ts-sub button.ts-s2{font-size:13px}
}
`;
css.textContent+=`
@media(max-width:759px){
 #s8Stage .formula28>div{font-size:13px;text-wrap:pretty}
 #s8Stage .ts-wrap:has(.formula28[hidden])::after{content:'道具を選ぶと、見え方が変わります。';position:absolute;right:6%;width:39%;top:48%;font:14px/2 serif;color:#d9ecee;pointer-events:none}
 html[data-lang=en] #s8Stage .ts-wrap:has(.formula28[hidden])::after{content:'Choose a tool to change your view.'}
}
`;
css.textContent+=`
#s8Stage .formula28{position:relative;inset:auto;margin:0 auto 18px;width:min(92%,520px);max-width:100%;text-align:center}
#s8Stage .formula28 details[open]{max-width:none;padding:6px 0}
#s8Stage .formula28 summary{font:23px/1.5 Georgia,serif!important;text-align:center!important}
#s8Stage .formula28 dl{width:fit-content;max-width:98%;margin:10px auto;grid-template-columns:auto 1fr;gap:6px 16px;font-size:15px!important}
#s8Stage .formula28 dd{margin:0}
#s8Stage .formula28 details>div{text-align:center;font-size:11px;color:#bfcfd1}
#s8Stage .mode33{position:absolute;top:40%;right:15%;width:28%;font:18px/1.8 serif;color:white;pointer-events:none;text-shadow:0 2px 4px #031419,0 0 10px #001915}
#s8Stage .mode33 span{font-size:1.18em;letter-spacing:.1em;color:#ffdfad}
#s8Stage .mode33 p{margin:.4em 0!important;font:inherit!important;text-align:left!important}
#s8Stage .mode33 small{font:13px/1.6 system-ui;color:#c3e8e7}
@media(max-width:759px){
 #s8Stage .mode33{top:42%;width:42%;right:5%;font-size:15px}
 #s8Stage .mode33 small{font-size:12px}
 #s8Stage .formula28 summary{font-size:20px!important}
 #s8Stage .formula28 dl{font-size:13px!important;gap:5px 12px}
 #s8Stage .ts-wrap,#s8Stage.ts-picked .ts-wrap{height:clamp(560px,72vh,655px)}
}
`;
css.textContent+=`
#s8Stage .mode33{top:20%;right:14%;width:30%;font:16px/1.5 ui-monospace,system-ui;letter-spacing:.055em;transform:perspective(800px) rotateY(-6deg);transform-origin:left}
#s8Stage .mode33:before{content:none}
#s8Stage .read34{position:relative;margin-bottom:17px;text-align:left;text-shadow:0 1px 5px #00131f,0 0 10px #00131f}
#s8Stage .read34:before{display:block;content:'TOOL';font:11px/2 monospace;color:#adf5f4;letter-spacing:.19em;border-bottom:1px solid #97e1e080;width:80%}
#s8Stage .read34+div:before{content:'FUNCTION'}
#s8Stage .read34:after{content:'';position:absolute;top:22px;right:100%;width:28px;height:1px;background:#97e1e08c;transform-origin:right;transform:rotate(-30deg)}
#s8Stage .read34 span{display:block;font:500 1.15em/1.65 system-ui;letter-spacing:.06em;background:repeating-linear-gradient(#fff 0 2px,#abe2e4 2px 3px);text-shadow:0 0 7px #54dce955;background:none;color:#d7ffff;text-shadow:none;filter:drop-shadow(0 1px 3px #001921)}
#top #s8Stage .read34 p{font:14px/1.65 system-ui!important;color:#e8f6fa;margin:0!important;letter-spacing:.04em}
@media(max-width:759px){#s8Stage .mode33{top:24%;width:46%;right:3%;font-size:13px}#top #s8Stage .read34 p{font-size:12px!important}#s8Stage .read34:after{width:16px}}
`;
css.textContent+=`
#top #s8Stage .ts-side .ts-say:not(:only-child){display:none!important}
#s8Stage .mode33{top:24%;right:13%;width:32%;transform:perspective(620px) rotateY(-8deg);transform-origin:left center}
#s8Stage .mode33 .read34 .photon35{position:relative;color:transparent!important;background:none!important;text-shadow:none!important;line-height:1.55;white-space:nowrap}
#s8Stage .photon35 canvas{position:absolute;top:.06em;left:0;height:1.36em;max-width:100%;filter:drop-shadow(0 0 3px #68dce59c) drop-shadow(0 1px 2px #001015)}
#s8Stage .read34:before{letter-spacing:.23em;color:#b3fafa;font:11px/2 monospace}
#s8Stage .read34+div:before{color:#ffe4ac}
#s8Stage .read34:after{width:42px}
@media(max-width:759px){#s8Stage .mode33{top:23%;right:2%;width:47%}#s8Stage .read34:after{width:18px}#s8Stage .mode33 .read34 .photon35{font-size:clamp(14px,4vw,18px)}}
`;
css.textContent+=`
#top #s8Stage .mode33{top:20%;right:15%;width:31%;max-width:400px;transform:none;z-index:68}
#top #s8Stage .mode33 .read34{margin:0 0 8px}
#top #s8Stage .read34+.read34{margin-left:13px;padding-left:12px;border-left:1px solid #a7e2e365}
#top #s8Stage .read34+.read34:after{width:12px;transform:none;right:calc(100% - 12px);background:#a7e2e365;top:13px}
#top #s8Stage .read34+.read34:before{border:none;letter-spacing:.17em}
#top #s8Stage .mode33 .ts-sub{position:relative;display:grid;inset:auto;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;max-width:288px;gap:0 5px;perspective:none;padding:0;margin:0 0 6px;visibility:visible}
#top #s8Stage .mode33 .ts-sub button.ts-s2{display:flex;position:relative!important;inset:auto!important;min-width:0;width:100%;max-width:none;min-height:44px;height:auto;align-items:center;justify-content:center;opacity:1!important;transform:none!important;pointer-events:auto!important;cursor:pointer;padding:2px!important;border:0;border-radius:0;background:linear-gradient(90deg,transparent,#05202668,transparent);color:#d9efef!important;font:14px/1.3 system-ui!important;letter-spacing:0;white-space:normal}
#top #s8Stage .mode33 .ts-sub button.ts-s2>span{display:inline;transform:none!important;color:inherit!important;background:none!important;-webkit-text-fill-color:currentColor;animation:none!important;opacity:1}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]{background:linear-gradient(0deg,#55888c59,transparent);color:#ffdfa9!important;box-shadow:inset 0 -1px #ffda96}
#top #s8Stage .mode33 .ts-sub button:focus-visible{outline:1px solid white}
#top #s8Stage .mode33 .read34+.read34 .photon35{filter:sepia(.6) saturate(1.6)}
#top #s8Stage .mode33 .read34+.read34 p{color:#ffe6c3!important}
@media(max-width:759px){
#top #s8Stage .mode33{right:2%;top:22%;width:48%}
#top #s8Stage .mode33 .ts-sub button.ts-s2{font-size:12px!important}
#top #s8Stage .read34+.read34{margin-left:4px;padding-left:7px}
#top #s8Stage .mode33 .read34 p{font-size:12.5px!important}
}
`;
css.textContent+=`#top #s8Stage .mode33{pointer-events:auto;box-sizing:border-box;padding:16px 18px 14px;right:22%;top:15%;width:30%;max-width:345px;background:linear-gradient(120deg,#122831fa,#07141dfa 68%)!important;border:1px solid #8aced664;border-top:2px solid #94dddf;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px));font:14px/1.5 system-ui;transform:none;z-index:72}
#top #s8Stage .mode33 .read34:after{content:none}
#top #s8Stage .mode33 .read34:before{display:block;font:11px/1.7 ui-monospace,monospace;letter-spacing:.17em;color:#a3eceb;border:none}
#top #s8Stage .mode33 .read34+.read34{padding:6px 0 0;margin:6px 0 0;border:0;border-top:1px solid #89bfc041}
#top #s8Stage .mode33 .read34>span{color:#fff;font:500 16px/1.6 system-ui;letter-spacing:.045em;filter:none;text-shadow:none;background:none}
#top #s8Stage .mode33 .read34 p{margin:3px 0!important;text-shadow:none;line-height:1.45!important}
#top #s8Stage .mode33 .ts-sub{gap:4px;max-width:none;margin:5px 0 10px}
#top #s8Stage .mode33 .ts-sub button.ts-s2{background:#19343d!important;box-shadow:inset 0 0 0 1px #759ca24a;border-radius:2px;outline-offset:1px}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]{background:#a9e6df!important;box-shadow:none}
#top #s8Stage .mode33 .ts-sub button.ts-s2>span{color:#d8efef!important;-webkit-text-fill-color:#d8efef!important;filter:none!important;text-shadow:none!important;font-weight:500;white-space:normal;line-height:1.35}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]>span{color:#092532!important;-webkit-text-fill-color:#092532!important}
#top #s8Stage .mode33 .read34+.read34 p{color:#bbefea!important;min-height:2.9em}
#top #s8Stage .ts-air{display:none!important}
@media(max-width:759px){#top #s8Stage .mode33{width:50%;top:21%;right:2%;padding:10px 9px}#top #s8Stage .mode33 .read34>span{font-size:14px}#top #s8Stage .mode33 .ts-sub button.ts-s2{font-size:12px!important}#top #s8Stage .mode33 .read34 p{font-size:12px!important}}
`;
const arc38=document.createElementNS(NS,'svg');
arc38.setAttribute('aria-hidden','true');arc38.setAttribute('class','arc38');
function arcX38(y,n){return 3+Math.min(21,4*n)*Math.sin(Math.PI*(y+10)/((n-1)*44+20))}
function calibrate38(){
 const n=cur.m.length,idx=cur.m.indexOf(mode),height=n*44;
 arc38.setAttribute('viewBox','0 0 64 '+height);
 let marks='',rim='',inner='',sectors='';
 for(let j=-3;j<=8*(n-1)+3;j++){
 const y=44*j/8,x=arcX38(y,n),major=j%8===0;
 rim+=(rim?'L':'M')+x+','+(22+y);
 inner+=(inner?'L':'M')+(x-4)+','+(22+y);
 if(!major)marks+='M'+x+','+(y+22)+'h'+(j%4===0?12:j%2===0?7:4);
 else sectors+='<path d="M'+(x-1)+' '+(22+y)+'h19l4 -4" stroke="'+(idx===j/8?'#ffda96':'#98cacd')+'"/>';
 }
 arc38.innerHTML='<g stroke-width=".85" fill="none"><path d="'+inner+'" stroke="#9cdadd" stroke-opacity=".55" stroke-dasharray="17 3 1 3"/><path d="'+rim+'" stroke="#a3dada"/><path d="'+marks+'" stroke="#9cc6c7" stroke-opacity=".78"/>'+sectors+'</g>';
 const y=idx*44+22,x=arcX38(idx*44,n);
 const cursor=document.createElementNS(NS,'path');cursor.setAttribute('d','M-8 -5L0 0L-8 5Z M3 -1H22V1H3Z');cursor.setAttribute('fill','#ffda94');cursor.style.filter='drop-shadow(0 0 3px #ffb45599)';
 cursor.setAttribute('transform','translate('+x+' '+y+')');arc38.append(cursor);
 sub.before(arc38);
 if(!RM&&arc38.lastTool===cur&&arc38.lastY!==y)cursor.animate([{transform:'translate('+arc38.lastX+'px,'+arc38.lastY+'px)'},{transform:'translate('+x+'px,'+y+'px)'}],{duration:180,easing:'ease-out'});
 arc38.lastTool=cur;arc38.lastX=x;arc38.lastY=y
}
css.textContent+=`
#top #s8Stage .mode33 .read34+.read34{position:relative}
#top #s8Stage .arc38{position:absolute;top:25px;left:0;overflow:visible;width:64px;pointer-events:none;transform:scaleX(.56);transform-origin:left}
#top #s8Stage .mode33 .ts-sub:before,#top #s8Stage .mode33 .ts-sub button.ts-s2:before,#top #s8Stage .mode33 .ts-sub button.ts-s2:after{display:none!important}
#top #s8Stage .mode33 .ts-sub button.ts-s2{padding-left:33px!important}
#top #s8Stage .mode33 .ts-sub button.ts-s2>span{font:500 14px/1.3 ui-monospace,"Hiragino Kaku Gothic ProN",system-ui!important;letter-spacing:.09em}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]>span{color:#ffe1a4!important;text-shadow:0 0 7px #ffbb5055,0 1px 3px #001014!important}
#top #s8Stage .mode33 .read34+.read34:before{height:25px;line-height:25px;color:#9ddadc;letter-spacing:.17em}
#top #s8Stage .mode33 .ts-sub{margin-top:0}
#top #s8Stage .mode33 .read34+.read34 p{padding-top:6px!important;background:linear-gradient(90deg,#e3b978,transparent 80%) no-repeat 0 0/100% 1px}
`;

css.textContent+=`
#top #s8Stage .mode33{background:none!important;border:0;clip-path:none;box-shadow:none;padding:0;top:14%;right:17%;width:19%;max-width:290px;text-shadow:0 1px 5px #020c14}
#top #s8Stage .mode33:after{content:'';position:absolute;inset:-20px -22px;z-index:-1;background:radial-gradient(ellipse,#06151de6 4%,#07171ec9 46%,transparent 74%);pointer-events:none}
#top #s8Stage .mode33 .read34{margin:0;text-shadow:0 1px 4px #000}
#top #s8Stage .mode33 .read34>span,#top #s8Stage .mode33 .read34 p{text-shadow:0 1px 4px #00111b,0 0 8px #03101c}
#top #s8Stage .mode33 .read34+.read34{border:none;padding:0;margin:8px 0 0}
#top #s8Stage .mode33 .read34+.read34:before{content:'FUNCTION　' attr(data-count);white-space:nowrap;font-size:10px;letter-spacing:.06em}
#top #s8Stage .mode33 .ts-sub{grid-template-columns:1fr;gap:0;max-width:100%;margin:0 0 3px;isolation:isolate}
#top #s8Stage .mode33 .ts-sub:before{content:'';position:absolute;inset:22px auto 22px 2px;width:13px;background:repeating-linear-gradient(to bottom,#aff0eeb8 0 1px,transparent 1px 11px) left/8px 100% no-repeat,repeating-linear-gradient(to bottom,#9adeda96 0 1px,transparent 1px 5.5px) left/4px 100% no-repeat;border-left:1px solid #abdedc86}
#top #s8Stage .mode33 .ts-sub button.ts-s2,#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]{height:44px;box-shadow:none!important;border:none!important;border-radius:0;background:none!important;justify-content:flex-start;padding:0 0 0 33px!important;max-width:none;position:relative;text-align:left}
#top #s8Stage .mode33 .ts-sub button.ts-s2:before{content:'';position:absolute;left:2px;top:50%;width:20px;height:1px;background:#b6dcda;transition:width .18s}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]:before{width:29px;background:#ffdf9f;box-shadow:0 0 5px #f7cd7a9c}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]:after{content:'';position:absolute;left:0;top:calc(50% - 2px);width:5px;height:5px;background:#fff0cb;transform:rotate(45deg)}
#top #s8Stage .mode33 .ts-sub button.ts-s2>span{font:14px/1.35 system-ui!important;letter-spacing:.07em;text-shadow:0 1px 4px #000,0 0 6px #000!important;color:#cae1e3!important;-webkit-text-fill-color:currentColor!important}
#top #s8Stage .mode33 .ts-sub button.ts-s2[aria-pressed=true]>span{color:#ffe1a6!important;-webkit-text-fill-color:currentColor!important;letter-spacing:.13em;font-size:16px!important}
#top #s8Stage .mode33 .read34+.read34 p{color:#ffe1a6!important}
@media(max-width:759px){#top #s8Stage .mode33{top:17%;right:1%;width:34%}#s8Stage.ts-picked .ts-wrap{min-height:730px}#top #s8Stage .mode33 .ts-sub button.ts-s2>span{font-size:13px!important}}
`;
sub.addEventListener('keydown',e=>{
 const all=[...sub.children],i=all.indexOf(e.target);if(i<0||!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();const a=all[(i+(e.key==='ArrowUp'?-1:1)+all.length)%all.length];a.click();a.focus({preventScroll:true})
});

const topics28={
 see:['P','色や動きの違い','生きものが頼る手がかり','身体と見え方','Colour and motion','Cues for an animal','Body and vision'],
 listen:['P','音の高さと間隔','音源の位置や動き','現象の変化と響き','Pitch and timing','Source and motion','Change and sound'],
 clock:['R','動きの速さ','変化の節目','観測の時間幅と見える変化','Speed','Turning points','Timescale and change'],
 record:['R','地形や道の重なり','土地に残る痕跡','過去と現在の地形','Layers of terrain','Traces in a place','Past and present terrain'],
 words:['M','目に留まる形','立場による読み方','経験と注目する場所','Salient features','Role and interpretation','Experience and attention'],
 feel:['P','指先に返る変化','素材や力の違い','指の移動と応答','Changes at the fingertip','Materials and forces','Gesture and response']
};
const cues28={"sight": ["花の色の境目", "蜜源を探す印", "光の波長と花の模様"], "dog": ["色の区別", "動くものの輪郭", "視覚の特性と背景"], "pit": ["温度差の分布", "暗がりの熱源", "表面温度と位置"], "batsee": ["反響の広がり", "進路上の障害", "音の往復時間と距離"], "flight": ["葉の軌跡", "飛翔中の手がかり", "時間の刻みと動き"], "north": ["磁場の傾き", "進む向きの手がかり", "地磁気と身体の向き"], "hear": ["低く移した超音波", "反響を生む物体", "周波数と可聴域"], "hear20": ["引き延ばした声", "一声の細かな変化", "時間と周波数"], "subsonic": ["低周波を移した音", "遅い振動の周期", "変換倍率と音の高さ"], "leafsound": ["音の高低", "葉が落ちる位置", "葉の高さと音程"], "time": ["落ち葉の細かな動き", "飛ぶ間の変化", "時間分解能と軌跡"], "pigeon": ["葉の移動", "方向の変化", "時間の刻みと速度"], "human": ["落葉の速さ", "人の時間を基準にする", "観察者と時間尺度"], "gecko": ["動きのまとまり", "見落とす変化", "時間の刻みと軌跡"], "koyomi": ["日差しの移動", "一日の移ろい", "太陽の位置と影"], "history": ["道の変遷", "土地に残る記憶", "年代と街路の重なり"], "oldmap": ["古い道の形", "今も残る道筋", "地割と現在の道"], "strata": ["地層の重なり", "堆積の順序", "深さと年代"], "civil": ["地面の傾き", "水の通り道", "地形と流れ"], "language": ["言葉が示す輪郭", "名づけられる対象", "呼び名と注意"], "gardener": ["枝の重なり", "手入れの余地", "枝ぶりと採光"], "entom": ["幹のすきま", "虫の隠れ場所", "樹皮と生息環境"], "child": ["低い目線の風景", "足もとの発見", "目の高さと視野"], "watershed": ["地表のくぼみ", "水が集まる場所", "勾配と流域"], "touch": ["細かな凹凸", "石の粗さ", "指の速さと振動"], "bark": ["溝の深さ", "樹皮の割れ目", "なぞる向きと起伏"], "moss": ["柔らかな起伏", "苔の厚み", "表面の形と手ざわり"], "magnet": ["磁場の向き", "方角の手がかり", "身体の向きと磁場"]};
function formula28(){
 const en=EN(),a=topics28[cur.id],sym=a[0],open=pane28.firstChild?.open;
 const d=el('details',''),head=el('summary',''),dl=el('dl','');
 d.open=true;head.tabIndex=-1;head.onclick=e=>e.preventDefault();
 head.innerHTML='Qᵢ = f(Pᵢ, Mᵢ, Rᵢ, Eᵢ)'.replace(sym+'ᵢ','<em>'+sym+'ᵢ</em>');
 const keys=en?['P · Perception','M · Meaning','R · Relation','Eᵢ · Environment','Qᵢ · Umwelt']:['P　知覚','M　意味','R　関係','Eᵢ　環境','Qᵢ　環世界'];
 const items=[...(en?a.slice(4):cues28[mode.id]||a.slice(1,4)),en?'The accessible surroundings':({see:'参道の光と動くもの',listen:'音や振動が伝わる場',clock:'時間とともに移ろう参道',record:'道と地層に残る痕跡',words:'立場を変えて見る森',feel:'指先の届く表面'})[cur.id],NAR()?(en?'Your experience':({see:'光と動きで読む森',listen:'響きから探る空間',clock:'速さが変わる景色',words:'立場で変わる森',record:'異なる時代が重なる道',feel:'手で読む物の形'})[cur.id]):ONE[mode.id]?.[+en]||mode[en?'en':'ja']];
 keys.forEach((key,i)=>{const t=el('dt',''),v=el('dd','');t.textContent=key;v.textContent=items[i];dl.append(t,v)});
 const line=el('div','');line.textContent=mode[en?'en':'ja']+(NAR()?'　'+(ONE[mode.id]?.[+en]||''):'　·　'+keys['PMR'.indexOf(sym)]);
 const foot=el('div','');foot.textContent=en?'Conceptual model · highlighted term shows the focus':'概念モデル  ·  金色はこの道具が着目する要素';
 d.append(head,dl,foot);pane28.replaceChildren(d);
 const name33=el('span','');name33.textContent=!en&&mode.id==='touch'?'手触り':mode[en?'en':'ja'];
 const effect=el('p','');effect.textContent=ONE[mode.id]?.[+en]||items[4];
 const relation=el('small','');relation.textContent=items[2];
 const tool34=el('div','read34');
 const desc={see:['光や動きを別の尺度で見る','Explore light and motion'],listen:['振動や動きを音に移す','Listen to motion and vibration'],clock:['時間の流れを変えて見る','Explore different timescales'],record:['地形に過去を重ねる','Trace past terrain'],words:['立場を変えて森を読む','Read the forest from another perspective'],feel:['指の動きで起伏を探る','Trace relief with a finger']};
 const title34=el('span','');title34.textContent=en?cur.en:cur.ja;
 const desc34=el('p','');desc34.textContent=desc[cur.id][+en];
 tool34.append(title34,desc34);
 const fn34=el('div','read34');fn34.dataset.count=String(cur.m.indexOf(mode)+1).padStart(2,'0')+' / '+String(cur.m.length).padStart(2,'0');fn34.append(sub,effect);sub.setAttribute('aria-label',en?cur.en+' functions':cur.ja+'の機能');effect.setAttribute('aria-live','polite');
 const focused36=sub.contains(document.activeElement)?document.activeElement:null;
 mode33.replaceChildren(tool34,fn34);calibrate38();if(focused36)focused36.focus({preventScroll:true});
mode33.hidden=pane28.hidden=false
}

function caption() { wood();formula28();
    holdHint.textContent=mode.g==='touch'?(EN()?'Drag across the surface':'左右になぞって、起伏を感じる'):'';guide.hidden=false; guide.dataset.mode=mode.id;
    summary.textContent=EN()?mode.en+' · How to read the scene':mode.ja+'の見方を読む';
    explanation.textContent=EN()?mode.se:mode.s;
    btns.forEach(b=>{b.firstChild._t=null}); const en = EN() ? 1 : 0; say.innerHTML = ''; const h = document.createElement('b'); h.textContent = en ? cur.en : cur.ja; const l1 = document.createElement('span'); l1.textContent = (ONE[mode.id] || ['', ''])[en]; say.append(h, l1); { const o = OUT[mode.id]; if (o) { const q = document.createElement('i'); q.className = 'ts-out'; q.textContent = o[en]; say.append(q); } }  }
  function hint() { pane28.hidden=mode33.hidden=true;guide.hidden=true;guide.open=false;btns.forEach(b=>{b.firstChild._t=null}); if (!cur) say.textContent = EN() ? 'Touch a tool, and the view changes.' : '道具にふれると、景色が変わる。'; }
  function subRow() { sub.innerHTML = ''; if (!cur) return; const en = EN(); cur.m.forEach(m => { const b = document.createElement('button'); b.type = 'button'; { const sp = document.createElement('span'); sp.textContent = en ? m.en : m.id==='touch'?'手触り':m.ja; b.appendChild(sp); b.className = 'ts-s2'; } b.dataset.id = m.id; b.setAttribute('aria-pressed', m === mode ? 'true' : 'false'); b.onclick = () => setMode(m); sub.appendChild(b); b.style.opacity = 0; }); }
  const lang = () => { const en = EN(); cmpTag.textContent = en ? 'Human view' : '人の見え方'; holdHint.textContent = mode?.g==='touch'?(en?'Drag across the surface':'左右になぞって、起伏を感じる'):''; btns.forEach((b, i) => { const n = b.firstChild, m = en ? null : /^(いきもの|ききみみ|ときの|じかん|なりきり|さわれる)(.+)$/.exec(NM[T[i].id][0]); if (m) { n.replaceChildren(m[1], document.createElement('wbr'), m[2]); n.style.wordBreak = 'keep-all'; } else { n.textContent = NM[T[i].id][en ? 1 : 0]; n.style.wordBreak = ''; } /* 二行になるときは、ことばの切れ目で折る */ b.setAttribute('aria-label', en ? T[i].en : T[i].ja); }); cv.setAttribute('aria-label', en ? 'Aoi in a forest clearing with six tools floating around her. Choose one and the view changes.' : '森の空き地に立つ碧のまわりに、六つの道具が浮かぶ 3D。道具を選ぶと、景色が変わる。'); row.setAttribute('aria-label', en ? 'Choose a tool' : '道具を選ぶ'); sub.setAttribute('aria-label', en ? 'Switch inside the tool' : '道具の中で切りかえる'); subRow(); if (cur) caption(); else hint(); };
  new MutationObserver(lang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); lang();
  if (document.fonts) { const rf = () => btns.forEach(b => { b.firstChild._t = null; }); document.fonts.ready.then(rf); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', rf); } /* 書体が届いたら名前の幅を測り直す */

  /* ---- 森へ：いま着けている道具と切りかえのまま始める（x/02 の qtools.js の ?lens=・as=）。同じ窓で移り、戻ると同じ道具・同じ場所に戻る（2026-12-11 本人） ---- */
  const WOOD = { see: 'sight', listen: 'hear', clock: 'time', koyomi: 'koyomi', geshi: 'koyomi', toji: 'koyomi', oldmap: 'oldmap', strata: 'oldmap', civil: 'civil', language: 'language', words: 'role', magnet: 'magnet', feel: 'touch' };
  const woodA = box.parentElement && box.parentElement.querySelector('.s8-go a[href^="x/02/"]') || document.querySelector('.s8-go a[href^="x/02/"]');
  function wood() { if (woodA) woodA.href = 'x/02/' + (cur && mode ? '?lens=' + (({flight:'time',north:'magnet',history:'oldmap',leafsound:'time',subsonic:'time',watershed:'civil'}[mode.id]||WOOD[mode.id]||WOOD[cur.id]||mode.g)) + '&as=' + ({flight:'time',north:'magnet',history:'oldmap',leafsound:'time',subsonic:'time',watershed:'civil'}[mode.id]||mode.id) + (EN() ? '&lang=en' : '') : ''); }
  if (woodA) { woodA.removeAttribute('target'); woodA.addEventListener('click', () => { try { cur ? sessionStorage.setItem('s8wood', JSON.stringify([cur.id, mode.id])) : sessionStorage.removeItem('s8wood'); } catch (e) { } }); }
  function backFromWood() { let k = null; try { k = JSON.parse(sessionStorage.getItem('s8wood')); sessionStorage.removeItem('s8wood'); if (k && /^(geshi|toji)$/.test(k[1])) k[1] = 'koyomi'; } catch (e) { } const n = performance.getEntriesByType('navigation')[0]; if (!k || !n || n.type !== 'back_forward') return;
    const t = T.find(x => x.id === k[0]), m = t && t.m.find(x => x.id === k[1]); if (!m) return; pick(t.id); if (m !== mode) setMode(m);
    const see = () => box.scrollIntoView({ block: 'center', behavior: 'instant' }); see(); const at = performance.now(), stop = () => clearInterval(iv), iv = setInterval(() => { const r = box.getBoundingClientRect(); if (Math.abs(r.top + r.height / 2 - innerHeight / 2) > 40) see(); if (performance.now() - at > 3000) stop(); }, 120); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, stop, { once: true, passive: true }); /* 上の段があとから伸びても場所を保つ。触れたらやめる */ }

  /* ---- HUD の札（3D の点に結びつけて、画面に細い線で出す） ---- */
  const TAGS = [];
  function tag(modeId, pos, ja, en) { const d = el('div', 'ts-tag'); hud.appendChild(d); TAGS.push({ modeId, pos, ja, en, d }); }

  /* ---- 3D ---- */
  const NAR = () => innerWidth < 760; const SP = () => true;
  let warm = null, koyTag = null, SCR = null, R, S, cam, clock, AV, AVroot, vrm, tools = {}, fx = {}, env = [], leaves, grass, bat, rings = [], mag, civ, flowerCs = [], koy, road, strata, stones = [], leafM, flowerGs = [];
  let tw = 1, actx = null, pickT = -1, raf = 0, wt = 0, last = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function mat(c, uv, o = {}) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o }); m.userData.c = m.color.clone(); m.userData.uv = uv; env.push(m); return m; }
  const wob = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const gy = (x, z) => -.05 * x + .015 * Math.sin(x * 2.1 + z * 1.7);
  /* 空中の表示と同じ光の線（細い管。奥行きで太さが変わり、k で引かれて現れる） */
  const airM = () => new THREE.MeshBasicMaterial({ color: 0xd6f7ff, transparent: true, opacity: 0, depthWrite: false });
  function airBand(p, m, w = .085) { const v = [], uv = [], ix = [], n = p.length - 1; p.forEach((q, i) => { v.push(q.x - w, q.y, q.z, q.x + w, q.y, q.z); uv.push(0, i / n, 1, i / n); if (i) { const j = i * 2; ix.push(j - 2, j, j - 1, j - 1, j, j + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const l = new THREE.Mesh(g, m); l.userData.n = 0; l.renderOrder = 2; return l; }
  function airLine(pts, m, r = .0021) { const l = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(2, Math.min(90, pts.length * 2)), r, 5), m); l.userData.n = l.geometry.index.count; l.renderOrder = 2; return l; }
  const airDraw = (g, k) => { for (const l of g.children) if (l.userData.n) l.geometry.setDrawRange(0, Math.floor(l.userData.n * Math.min(1, k) / 30) * 30); };
  const chev = (m, s = 1) => airLine([new THREE.Vector3(-.055 * s, 0, .035 * s), new THREE.Vector3(-.02 * s, 0, .013 * s), new THREE.Vector3(0, 0, 0), new THREE.Vector3(-.02 * s, 0, -.013 * s), new THREE.Vector3(-.055 * s, 0, -.035 * s)], m, .003);
  function lineMat(c) { return new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0 }); }
  function build() {
    R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.setClearColor(0, 0); R.outputColorSpace = THREE.SRGBColorSpace;
    S = new THREE.Scene();const deck33=new THREE.Group();deck33.position.set(AX,.012,0);S.add(deck33);
const v33=[];
for(let i=0;i<144;i++){
 const a=i*Math.PI/72,r=i%12===0?.49:i%3===0?.465:.452;
 v33.push(.44*Math.cos(a),0,.44*Math.sin(a),r*Math.cos(a),0,r*Math.sin(a));
 if(i%12<10)for(const radius of [.39,.51])v33.push(radius*Math.cos(a),0,radius*Math.sin(a),radius*Math.cos(a+.044),0,radius*Math.sin(a+.044))
}
const gauge33=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(v33,3)),new THREE.LineBasicMaterial({color:0xaddfdd,transparent:true,opacity:.62,depthWrite:false}));
deck33.add(gauge33);
const back33=[];
for(let i=0;i<89;i++){
 const y=i*.02,x=-.34;
 back33.push(x,y,-.18,x+(i%10===0?.056:i%5===0?.036:.014),y,-.18);
}
back33.push(-.35,0,-.18,-.35,1.78,-.18);
deck33.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(back33,3)),gauge33.material));
const scan33=new THREE.Mesh(new THREE.RingGeometry(.35,.354,96),new THREE.MeshBasicMaterial({color:0xccefeb,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide}));
scan33.rotation.x=-Math.PI/2;deck33.add(scan33);
S.userData.deck33={scan33,gauge33}; cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 60); clock = new THREE.Clock();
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
    for (let i = 0; i < LN; i++) leaves.userData.p.push({ x: (wob() - .5) * LX, z: -3 + wob() * 2.5, y: wob() * 4.6, v: .18 + wob() * .14, w: wob() * 6, s: .7 + wob() * .6 });
    leaves.userData.w = LX; leaves.frustumCulled = false; S.add(leaves);
    /* コウモリと声の輪 */
    bat = new THREE.Group(); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .14, .01, -.03, .05, 0, .06], 3)); wg.computeVertexNormals();
    const bm = new THREE.MeshBasicMaterial({ color: 0x15110e, side: THREE.DoubleSide, transparent: true, opacity: 0 });
    const wl = new THREE.Mesh(wg, bm), wr = new THREE.Mesh(wg, bm); wr.scale.x = -1; const bd = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 5), bm); bd.scale.z = 1.6; bat.add(wl, wr, bd); bat.userData = { wl, wr, bm }; S.add(bat);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.985, 1, 64), new THREE.MeshBasicMaterial({ color: 0xbfe6f5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.userData.t = -1; S.add(r); rings.push(r); }
    /* 磁力覚 */
    mag = new THREE.Group(); const lm = airM(); { /* 磁力の向きは、線でなく幅のある淡い光の帯で */ const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'), d = x.createImageData(64, 64); for (let v = 0; v < 64; v++) for (let u = 0; u < 64; u++) { const a = Math.exp(-Math.pow((u - 31.5) / 13, 2)) * Math.pow(Math.sin(Math.PI * (v + .5) / 64), 1.4), i = (v * 64 + u) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 255 * a; } x.putImageData(d, 0, 0); lm.map = new THREE.CanvasTexture(c); lm.side = THREE.DoubleSide; lm.color.set(0x9fdfe2); }
    for (let i = -3; i <= 3; i++) for (const z0 of [-1.6, .4]) { const ze = z0 + (i % 2) * .35, pts = []; for (let k = 0; k <= 10; k++) { const d = k * .08; pts.push(new THREE.Vector3(i * .42, d * Math.tan(49 * Math.PI / 180) + .01, ze + d)); } mag.add(airBand(pts, lm,.015)); }
    const ar = chev(airM(), 2); ar.userData.n = 0; ar.rotation.y = Math.PI / 2; ar.position.set(NAR() ? -.5 : -.95, .05, 1.3); mag.add(ar);
    mag.rotation.y = Math.PI + 7.5 * Math.PI / 180; /* 正面が南の空なので、北は手前 */ mag.userData = { lm, am: ar.material }; S.add(mag);
    /* 工学の目：等高線（5 cm ごとの高さを 10 cm の間で）と水の向き */
    civ = new THREE.Group(); const cm = airM();
    for (let h = -.25; h <= .251; h += .05) { const pts = []; for (let z = -7; z <= 3.4; z += .1) { let x = -h / .05; for (let j = 0; j < 3; j++) x = -(h - .015 * Math.sin(x * 2.1 + z * 1.7)) / .05; pts.push(new THREE.Vector3(x, gy(x, z) + .012, z)); } if (pts.length > 2) civ.add(airLine(pts.filter((_, i) => i % 3 === 0), cm)); }
    const am = airM(); civ.userData = { cm, am, ar: [] };
    for (const [x, z] of [[-1.6, .9], [-.6, 1.7], [.7, 1.5], [1.5, .3], [-1.2, -.6], [.9, -.9]]) { const a = chev(am, 1.2); a.userData.n = 0; a.position.set(x, gy(x, z) + .03, z); a.userData.x0 = x; civ.add(a); civ.userData.ar.push(a); }
    S.add(civ);
    /* 12-12 本人「その立場の認識空間の情報・見方をオーバーレイ」＝ぼうしで、その人の目に入っている物を実際の景色に光で重ねる。
       庭師＝刈る高さの線と、伸びた枝を切る所／虫の研究者＝木肌を上り下りする虫の通り道と、葉の裏の居場所／子ども＝目の高さ 1 m の線 */
    { const RG = new THREE.Group(), m = () => airM(), gm = m(), cm = m(), em = m(); gm.color.set(0xd8f2c8); cm.color.set(0xd8f2c8); em.color.set(0xf4ead2);
      { const pts = []; for (let x = -2.6; x <= 2.6; x += .1) pts.push(new THREE.Vector3(AX + x, .075 + .012 * Math.sin(x * 3.1) + .007 * Math.sin(x * 7.3 + 1) + (wob() - .5) * .006, -.35 + .12 * Math.sin(x * .9) + .04 * Math.sin(x * 2.7))); const l = airLine(pts, gm, .0032); RG.add(l); }
      { const pts = []; for (let x = -3; x <= -.32; x += .1) pts.push(new THREE.Vector3(AX + x, 1.0 + .01 * Math.sin(x * 2.3) + .005 * Math.sin(x * 6.1 + 2) + (wob() - .5) * .004, -.35 + .05 * Math.sin(x * 1.7))); const l = airLine(pts, em, .0045); RG.add(l); }
      const gc = document.createElement('canvas'); gc.width = gc.height = 64; { const x = gc.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
      const N = 60, P = new Float32Array(N * 3), C = new Float32Array(N * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); pg.setAttribute('color', new THREE.BufferAttribute(C, 3));
      const pm = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(gc), size: NAR() ? .06 : .07, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; RG.add(pts);
      RG.userData = { gm, cm, em, pm, P, C, pg, N, ph: Array.from({ length: N }, () => wob()) }; RG.visible = false; S.add(RG); civ.userData.role = RG; }
    /* 暦：太陽の道（南の空の弧。高さは節気で変わる模式。12-10：夏至・冬至へ回せる） */
    { koy = new THREE.Group(); const arcs = []; for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: i ? 0xdfe6da : 0xfff0c8, transparent: true, opacity: 0, depthWrite: false })); arcs.push(l); koy.add(l); } const sm = new THREE.MeshBasicMaterial({ color: 0xfff3c8, transparent: true, opacity: 0 }), sn = new THREE.Mesh(new THREE.SphereGeometry(NAR() ? .045 : .06, 24, 16), sm); koy.add(sn);
      const sh = [[AX, 0, .5, 1.05], ...(NAR() ? [[-1.55, -1.2, .34, 1.5], [1.6, -1.2, .34, 1.5]] : [[-2.5, -4.2, .6, 2.6], [2.3, -4, .6, 2.6], [-1.2, -6, .5, 2.6], [1.3, -5.6, .5, 2.6]])].map(([x, z, w, h]) => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, .5); { const u = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < 4; i++) u.setXY(i, P.getX(i) + .5, P.getZ(i)); } const m = new THREE.Mesh(g, shadeM()); m.position.set(x, .03, z); m.userData = { w, h }; m.renderOrder = -1; koy.add(m); return m; });
      const gl = document.createElement('canvas'); gl.width = gl.height = 128; { const x = gl.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } const lit = new THREE.Mesh(new THREE.PlaneGeometry(NAR() ? 6.4 : 13, NAR() ? 4.6 : 9), new THREE.MeshBasicMaterial({ color: 0xe9cf9c, map: new THREE.CanvasTexture(gl), transparent: true, opacity: 0, depthWrite: false })); lit.rotation.x = -Math.PI / 2; lit.position.set(AX, .006, NAR() ? .2 : -2); lit.renderOrder = -2; koy.add(lit); /* 地面にあたる日の光（影が見えるように） */
      const ray = new THREE.Line(new THREE.BufferGeometry().setFromPoints([0, 1, 2].map(() => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0, depthWrite: false })); ray.frustumCulled = false; koy.add(ray); koy.userData = { arcs, lit, sm, sn, sh, ray, alt: 0, L: 0, tip: new THREE.Vector3(), t: 0, top: new THREE.Vector3(), sum: new THREE.Vector3(), win: new THREE.Vector3(), eq: new THREE.Vector3() }; S.add(koy); koyArc(); SCR = scaleRing(); S.add(SCR); }
    /* 昔の地図：足もとに昔の道（破線の模式） */
    { const pts = []; for (let k = -60; k <= 46; k++) { const z = -2.4 + k * .16, x = -1.8 + k * .1 + Math.sin(k * .3) * .25; pts.push(new THREE.Vector3(x, gy(x, z) + .015, z)); } const g = new THREE.BufferGeometry().setFromPoints(pts.slice(44)); road = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xd6f7ff, dashSize: .12, gapSize: .08, transparent: true, opacity: 0 })); road.computeLineDistances(); const v = [], ix = []; pts.forEach((p, i) => { const w = .2 + .03 * Math.sin(i * .62) + .008 * Math.sin(i * 1.3), w2 = .2 + .03 * Math.sin(i * .5 + 1) + .008 * Math.sin(i * 1.1); v.push(p.x - w, p.y - .004, p.z, p.x + w2, p.y - .004, p.z); if (i) { const j = i * 2; ix.push(j - 2, j, j - 1, j - 1, j, j + 1); } }); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); bg.setIndex(ix); { const uv = []; let L = 0; pts.forEach((p, i) => { if (i) L += p.distanceTo(pts[i - 1]); uv.push(0, L / .42, 1, L / .42); }); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); } { const c = []; pts.forEach((_, i) => { const a = THREE.MathUtils.smoothstep(i, 22, 56); c.push(1, 1, 1, a, 1, 1, 1, a); }); bg.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); } const rc = document.createElement('canvas'); rc.width = 256; rc.height = 512; const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace; rt.wrapT = THREE.RepeatWrapping; rt.anisotropy = 4;
      /* 12-12 本人「昔の道は塗りつぶしでなく、土の道の質感がうっすら、光の粒が重なって浮かぶ」＝林床の写真（Poly Haven forest_ground_04・CC0）を道の幅に切り、両端は土がこぼれるように消し、二本の轍を少し沈める */
      { const im = new Image(); im.onload = () => { const x = rc.getContext('2d'); x.drawImage(im, 0, 0, 256, 256); x.drawImage(im, 0, 256, 256, 256); x.globalCompositeOperation = 'multiply'; for (const u of [.32, .69]) { for (let y = 0; y < 512; y += 2) { const c = u * 256 + Math.sin(y / 512 * 6.283 * 2 + u * 9) * 5; const g = x.createLinearGradient(c - 16, 0, c + 16, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(120,100,80,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(c - 16, y, 32, 2); } } x.globalCompositeOperation = 'destination-in'; const d = x.getImageData(0, 0, 256, 512), D = d.data; for (let y = 0; y < 512; y++) for (let X = 0; X < 256; X++) { const u = X / 255, e = Math.sin(y / 512 * 6.283 * 3 + 1) * .05 + Math.sin(y / 512 * 6.283 * 7) * .025, k = Math.min(1, Math.max(0, (Math.min(u, 1 - u) - .04 + e) / .2)), i = (y * 256 + X) * 4, ns = ((X * 73856093 ^ y * 19349663) >>> 0) % 1000 / 1000; D[i + 3] = 255 * k * k * (3 - 2 * k) * (.55 + .45 * ns); } x.globalCompositeOperation = 'source-over'; x.putImageData(d, 0, 0); rt.needsUpdate = true; }; im.src = '/x/58/tex/forest_ground_04.webp'; }
      const bd = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xffe2b4, map: rt, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); bd.material.color.setRGB(2.4, 1.95, 1.4); road.add(bd);
      /* 光の粒：昔の道の上にだけ、灯の色の粒がゆっくり浮いては消える（重なった所ほど明るい） */
      { const N = NAR() ? 220 : 380, P = new Float32Array(N * 3), C = new Float32Array(N * 3), seed = []; const sp = pts.slice(18); for (let i = 0; i < N; i++) { const k = wob() * (sp.length - 1), a = sp[k | 0], b = sp[Math.min(sp.length - 1, (k | 0) + 1)], f = k % 1, w = (wob() - .5) * .36 * (wob() < .7 ? .6 : 1); seed.push({ x: a.x + (b.x - a.x) * f + w, z: a.z + (b.z - a.z) * f + (wob() - .5) * .05, y: a.y + (b.y - a.y) * f, ph: wob() * 6.283, sp: .25 + wob() * .5, h: .01 + wob() * .09, f: Math.min(1, k / 30) }); } const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); pg.setAttribute('color', new THREE.BufferAttribute(C, 3));
        const gc = document.createElement('canvas'); gc.width = gc.height = 64; { const x = gc.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
        const pm = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(gc), size: NAR() ? .06 : .07, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }); const pp = new THREE.Points(pg, pm); pp.frustumCulled = false; pp.userData = { seed, step(t) { for (let i = 0; i < N; i++) { const s0 = seed[i], q = (t * s0.sp * .25 + s0.ph / 6.283) % 1, l = Math.sin(q * Math.PI) * s0.f; P[i * 3] = s0.x + Math.sin(t * .4 + s0.ph) * .012; P[i * 3 + 1] = s0.y + .006 + s0.h * q; P[i * 3 + 2] = s0.z; const c = l * (.6 + .4 * Math.sin(t * 2.3 + s0.ph * 3)); C[i * 3] = c; C[i * 3 + 1] = c * .82; C[i * 3 + 2] = c * .55; } pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true; } }; road.add(pp); }
      S.add(road); }
    /* 地層：空き地の手前の断面（表土・下層土・礫） */
    { strata = new THREE.Group(); const c = document.createElement('canvas'); c.width = 1536; c.height = 448; const x = c.getContext('2d'), B = (y, k) => X => y + Math.sin(X * .017 + k) * 7 + Math.sin(X * .051 + k * 2) * 4, b1 = B(104, 1), b2 = B(258, 3), dot = (X, Y, r, col) => { x.fillStyle = col; x.beginPath(); for (let a = 0; a < 7; a++) { const q = a / 7 * 6.283, R = r * (.75 + wob() * .4); x.lineTo(X + Math.cos(q) * R * 1.2, Y + Math.sin(q) * R * .85); } x.closePath(); x.fill(); };
      for (let X = 0; X < 1536; X++) { x.fillStyle = '#31231a'; x.fillRect(X, 0, 1, b1(X)); x.fillStyle = '#76573a'; x.fillRect(X, b1(X), 1, b2(X) - b1(X)); x.fillStyle = '#6d665b'; x.fillRect(X, b2(X), 1, 448 - b2(X)); }
      for (let i = 0; i < 15600; i++) { const X = wob() * 1536, Y = wob() * 448, l = wob(); x.fillStyle = l > .5 ? 'rgba(255,236,205,' + (.05 + wob() * .1) + ')' : 'rgba(10,6,3,' + (.1 + wob() * .2) + ')'; x.fillRect(X, Y, 1 + wob() * 3, 1 + wob() * 2); }
      for (let i = 0; i < 620; i++) { const X = wob() * 1536, Y = b2(X) + 8 + wob() * 190, g = 90 + wob() * 90 | 0, r = 4 + wob() * 13; dot(X + 1.5, Y + 2.5, r, 'rgba(20,16,12,.6)'); dot(X, Y, r, `rgb(${g + 8},${g + 2},${g - 8})`); dot(X - r * .25, Y - r * .3, r * .45, 'rgba(255,250,235,.14)'); }
      for (let i = 0; i < 48; i++) dot(wob() * 1536, b1(0) + 20 + wob() * 120, 2 + wob() * 5, 'rgba(160,140,112,.7)');
      x.lineCap = 'round'; for (let i = 0; i < 80; i++) { let X = wob() * 1536, Y = 0; x.strokeStyle = 'rgba(176,148,108,.55)'; x.lineWidth = .8 + wob() * 1.6; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 9; k++) { X += (wob() - .5) * 22; Y += 6 + wob() * 14; x.lineTo(X, Y); } x.stroke(); }
      x.globalCompositeOperation = 'destination-out'; for (let X = 0; X < 1536; X += 3) x.fillRect(X, 0, 3, 5 + Math.sin(X * .0327) * 4 + wob() * 4); { const gr = x.createLinearGradient(0, 250, 0, 448); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 250, 1536, 198); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.MirroredRepeatWrapping;
      /* 12-12 本人「地層もフォトリアルに（CC0 の土の質感）」＝層ごとに写真の質感を下に敷き、上に描いた礫・根・粒を重ねる。表土＝林床（forest_ground_04）、下層土＝岩肌（rock_face_03）、礫層＝砂礫（sand_grit）。どれも Poly Haven ほかの CC0 */
      { const T0 = document.createElement('canvas'); T0.width = 1536; T0.height = 448; T0.getContext('2d').drawImage(c, 0, 0); const L = ['/x/58/tex/forest_ground_04.webp', '/x/58/tex/rock_face_03.webp', '/x/02/tex/sand_grit.webp'].map(u => { const im = new Image(); im.src = u; return im; }); let n = 0; const go = () => { if (++n < 3) return; const y = c.getContext('2d'); y.save(); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, 1536, 448); const band = (im, f, tint, a) => { y.save(); y.beginPath(); for (let X = 0; X <= 1536; X += 4) y.lineTo(X, f[0](X)); for (let X = 1536; X >= 0; X -= 4) y.lineTo(X, f[1](X)); y.closePath(); y.clip(); for (let X = 0; X < 1536; X += 300) for (let Y = 0; Y < 448; Y += 300) y.drawImage(im, X, Y, 300, 300); y.globalCompositeOperation = 'multiply'; y.fillStyle = tint; y.fillRect(0, 0, 1536, 448); y.restore(); }; band(L[0], [() => 0, b1], '#6a5241'); band(L[1], [b1, b2], '#c79c72'); band(L[2], [b2, () => 448], '#a49a8c'); y.globalAlpha = .4; y.drawImage(T0, 0, 0); y.globalAlpha = 1; y.globalCompositeOperation = 'destination-in'; y.drawImage(T0, 0, 0); y.restore(); t.needsUpdate = true; }; L.forEach(im => { if (im.complete) go(); else { im.onload = go; im.onerror = go; } }); } t.repeat.x = 3; const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.36), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0 })); m.position.set(AX, -.7, -.5); strata.add(m); S.add(strata); }
    { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(.5, 'rgba(255,150,80,.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); warm = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); warm.scale.set(.9, 1.9, 1); warm.visible = false; S.add(warm); }
    /* HUD の札 */
    const F = flowerCs, top = koy.userData.top;
   
   
    
   
   
   
   
   

   
   
   
    size(); new ResizeObserver(size).observe(cv);
    wrap.addEventListener('pointerdown',e=>{if(cur&&mode?.g==='touch'&&!e.target.closest('button')){x27=e.clientX;v27=0}});
    for(const ev of ['pointerup','pointerleave','pointercancel'])wrap.addEventListener(ev,()=>{x27=null});
  }
  /* 天体時間：南の空を正面から見た半球に、季節ごとの太陽の道（北緯 35.86°・左が東）。lam＝太陽の黄経、h＝時角 */
  const LAT = 35.86 * Math.PI / 180, SUNR = () => NAR() ? .78 : .98, SUNX = () => AX, SUNW = () => NAR() ? .5 : 1.62;
  function sunAt(lam, h, o) { const de = Math.asin(Math.sin(23.44 * Math.PI / 180) * Math.sin(lam * Math.PI / 180)), e = -Math.cos(de) * Math.sin(h), s = Math.sin(LAT) * Math.cos(de) * Math.cos(h) - Math.cos(LAT) * Math.sin(de), u = Math.sin(LAT) * Math.sin(de) + Math.cos(LAT) * Math.cos(de) * Math.cos(h), r = SUNR(); o.set(SUNX() - e * SUNW(), 1.08 + u * r, -1.6 - s * .6); o.e = e; o.s = s; o.u = u; o.h0 = Math.acos(Math.max(-1, Math.min(1, -Math.tan(LAT) * Math.tan(de)))); return o; }
  function koyArc() { if (!koy) return; const U = koy.userData, v = new THREE.Vector3(), ak = NAR() + ':' + AX; if (U.ak === ak) return; U.ak = ak; /* 同じ構図なら作り直さない（PC の 1 回目の押下が重かった元） */ U.arcs.forEach((l, k) => { const lam = k ? [0, 90, 180, 270][k - 1] : LAM0, pts = []; sunAt(lam, 0, v); const h0 = v.h0; for (let i = 0; i <= 48; i++) pts.push(sunAt(lam, -h0 + 2 * h0 * i / 48, new THREE.Vector3()).clone()); l.geometry.dispose(); l.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, k ? .0035 : .011, 6); if (!NAR()) { /* 札の光の輪のうしろでは、線を切る */ const P = l.geometry.attributes.position, I = l.geometry.index.array, out = [], C = [[-.81, 1.49, .2], [.78, 1.49, .2], [-.81, 1.24, .23], [.8, 1.24, .19]], hit = i => C.some(c => Math.hypot(P.getX(i) - AX - c[0], P.getY(i) - c[1]) < c[2]); for (let i = 0; i < I.length; i += 3) if (!hit(I[i])) out.push(I[i], I[i + 1], I[i + 2]); l.geometry.setIndex(out); } }); sunAt(LAM0, 0, U.top); sunAt(90, 0, U.sum); sunAt(270, 0, U.win); sunAt(0, 0, U.eq); U.sn.position.copy(U.top); }
  function shadeM() { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), d = x.createImageData(64, 128); for (let v = 0; v < 128; v++) for (let u = 0; u < 64; u++) { const y = v / 127, w = .30 + .1 * y, a = Math.exp(-Math.pow((u / 63 - .5) / w * 1.5, 4)) * Math.min(1, y * 9) * Math.pow(1 - y, .55 + y); d.data[(v * 64 + u) * 4 + 3] = 255 * a; } x.putImageData(d, 0, 0); const T = new THREE.CanvasTexture(c); T.flipY = false; return new THREE.MeshBasicMaterial({ color: 0x05080a, map: T, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); }
  /* 一日 9 秒、八日で一年：太陽が渡り、影が地面をまわる。動きを減らす設定では、今日の南中で止める */
  const SV = new THREE.Vector3(), RV = new THREE.Vector3(), LKS = new THREE.Color(); function koyStep(dt, k) { const U = koy.userData; U.t = k > .01 ? U.t + dt : 0; const D = 9, day = Math.floor(U.t / D + .35), f = (U.t / D + .35) % 1, lam = LAM0 + (RM ? 0 : day * 45); U.td = RM || day % 8 === 0; sunAt(lam, 0, SV); const h0 = SV.h0, hx = RM ? -.4 : -1 + 2 * f; U.hx = hx; sunAt(lam, hx * h0, SV); const ed = RM ? 1 : Math.min(1, f * 8, (1 - f) * 8); U.sn.position.copy(SV); U.sm.opacity = k * ed; U.lit.material.opacity = k * ed * (.2 + .16 * Math.max(0, SV.u)); U.arcs.forEach((l, i) => l.material.opacity = k * (i ? .3 : .85));
    /* 12-12 本人「天体の現象と現実の現象をオーバーレイ」：影の長さ＝背の高さ ÷ tan（太陽の高さ）、向き＝太陽の反対。さいたま（北緯 35.86°）で計算。低い日ほど光は黄みに */
    const alt = Math.asin(Math.max(-1, Math.min(1, SV.u))), lo = ss(alt, .14, .24), L = 1 / Math.tan(Math.max(.14, alt)), an = Math.atan2(SV.e, SV.s); U.alt = alt; U.L = L; U.vis = ed * lo;
    const wm = ss(alt, .05, .75); LKS.setRGB(1, .74 + .24 * wm, .5 + .42 * wm); U.sm.color.copy(LKS); U.lit.material.color.copy(LKS).multiplyScalar(.92); U.ray.material.color.copy(LKS);
    if (vrm && k > .01) { const hd = vrm.humanoid.getRawBoneNode('head'); if (hd) { hd.updateWorldMatrix(true, false); U.hh = hd.getWorldPosition(V(0, 0, 0)).y + .1; U.sh[0].userData.h = U.hh; } }
    U.sh.forEach(m => { m.visible = k > .01; m.rotation.y = an; m.scale.set(m.userData.w, 1, m.userData.h * L); m.material.opacity = k * ed * lo * (m.userData.h > 2 ? .6 : .85); });
    { const m = U.sh[0], h = m.userData.h, P = U.ray.geometry.attributes.position; const D = h * L; let f = 1; { /* 影の先が画面の外（手前）に出るときは、同じ線の上で画面の下の端まで */ const tp = (q, o) => o.set(m.position.x + Math.sin(an) * D * q, .02 + (h - .02) * (1 - q), m.position.z + Math.cos(an) * D * q), ok = q => { tp(q, RV); if (RV.z > cam.position.z - .4) return false; RV.project(cam); return RV.y > -1.02; }; if (!ok(1)) { let a = 0, b = 1; for (let n = 0; n < 12; n++) { const c = (a + b) / 2; if (ok(c)) a = c; else b = c; } f = a; } } /* 影の先が画面の手前に出るときは、同じ線の上で画面の下の端まで */ U.tip.set(m.position.x + Math.sin(an) * D * f, .02 + h * (1 - f), m.position.z + Math.cos(an) * D * f); U.lab = U.lab || new THREE.Vector3(); U.lab.set(m.position.x + Math.sin(an) * Math.min(D, NAR() ? .9 : 1.4), .02, m.position.z + Math.cos(an) * Math.min(D, NAR() ? .9 : 1.4)); P.setXYZ(0, U.tip.x, U.tip.y, U.tip.z); P.setXYZ(1, m.position.x, h, m.position.z); P.setXYZ(2, SV.x, SV.y, SV.z); P.needsUpdate = true; U.ray.material.opacity = 0; U.ray.visible = false; } }
  /* 12-12 本人「背景の実際の景色の影を、計算につなぐ」：背景の氷川参道の絵に写っている木の幹と鳥居の柱の根もと（絵の中の位置）から、
     同じ計算（さいたまの太陽の高さと向き）の影をのばす。高さも絵の中の木の高さから測る。絵の位置は画面の大きさに合わせて毎こま求める */
  let RSHT = null; const RTREE = {"pc":[1440,900,0.515,[[0.2200,0.5931,0.05763,18.4,15,3],[0.1356,0.6175,0.07881,13.5,15,3],[0.7306,0.6369,0.0766,13.9,15,3],[0.6365,0.5797,0.0436,24.4,15,3],[0.3554,0.5697,0.03593,29.6,15,3],[0.4602,0.5503,0.0195,54.5,9.4,0.9],[0.5260,0.5508,0.0195,54.5,9.4,0.9]]],"sp":[800,1600,0.508,[[0.8707,0.5897,0.05123,19.1,15,3],[0.8989,0.5677,0.04022,24.4,15,3],[0.0693,0.5585,0.03314,29.6,15,3],[0.8358,0.5508,0.03129,31.3,15,3],[0.3788,0.5405,0.01798,54.5,9.4,0.9],[0.5730,0.5411,0.01798,54.5,9.4,0.9]]]}, RSH = [], RPL = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), RR = new THREE.Raycaster(), RN = new THREE.Vector2(), RA = new THREE.Vector3(), RB = new THREE.Vector3(), RQv = new THREE.Vector3();
  function mkR() { const U = koy.userData, q = new THREE.Mesh(U.sh[1] ? U.sh[1].geometry : U.sh[0].geometry, shadeM()); q.material.map = RSHT ||= (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d'), d = x.createImageData(32, 64); for (let v = 0; v < 64; v++) for (let u = 0; u < 32; u++) { const e = Math.min(1, Math.min(u + .5, 31.5 - u) / 7), y = v / 63; d.data[(v * 32 + u) * 4 + 3] = 255 * e * e * (3 - 2 * e) * (1 - .45 * y) * Math.min(1, y * 30); } x.putImageData(d, 0, 0); const T = new THREE.CanvasTexture(c); T.flipY = false; return T; })(); /* ふちだけ柔らかく、先ほど少し薄い（半影） */ q.material.depthTest = false; q.frustumCulled = false; /* 背景は絵なので、見えない地面の深さに隠させない（碧と道具はあとから描くので上に重なる） */ q.renderOrder = -1; koy.add(q); return q; }
  /* 天体時間：同じ背景の 3D を、今日のさいたまの南中の太陽で書き出した絵に重ねて差しかえる（影は本物の光）。読み込み後に先に読んでおく */
  /* 時刻ごとの 5 枚（今日のさいたま：時角 −0.8・−0.4・0・+0.4・+0.8 × 日の出の時角＝約 8:10・10:05・12:00・13:55・15:50）。ダイヤルの時刻にいちばん近い絵へふわっと切りかえる。ほかの季節に回っているあいだは元の絵に戻す */
  let KPRE = null, PREK = '';
  const SUNG = [-.8, -.4, 0, .4, .8]; let SUNI = null, SUNO = []; function sunPre() { if (SUNI) return; const po = document.querySelector('.sd-stick img'); if (!po) return; const cs = getComputedStyle(po), mob = matchMedia('(max-width:760px)').matches; SUNI = SUNG.map((g, n) => { const i = new Image(); i.alt = ''; i.decoding = 'sync'; i.setAttribute('aria-hidden', 'true'); i.onerror = () => { i.onerror = null; i.src = i.src.replace('.avif', '.webp'); }; i.src = 'img/view/hi' + n + (mob ? '_sp_480' : '_pc_1200') + '.avif'; Object.assign(i.style, { position: 'fixed', left: 0, top: 0, width: '1px', height: '1px', objectFit: cs.objectFit, objectPosition: cs.objectPosition, filter: cs.filter, opacity: 0, visibility: 'hidden', pointerEvents: 'none', zIndex: -1 }); i.decode && i.decode().catch(() => { }); cv.before(i); return i; }); SUNO = SUNG.map(() => 0); }
  function sunBg(k, dt) { if (!SUNI) { if (k > .01) sunPre(); if (!SUNI) return; } const x = koy.userData.hx ?? -.4; let n = 0; SUNG.forEach((g, i) => { if (Math.abs(g - x) < Math.abs(SUNG[n] - x)) n = i; }); const go = RM ? 1 : 1 - Math.exp(-dt * 7); let r = null; SUNI.forEach((im, i) => { const t = i === n && koy.userData.td !== false ? Math.min(1, k) : 0, o = SUNO[i] + (t - SUNO[i]) * (t > SUNO[i] ? go : go * .6), v = o < .005 ? 0 : Math.round(o * 100) / 100; if (v !== SUNO[i] || (v && !r)) { if (v && !r) { r = document.querySelector('.sd-stick img').getBoundingClientRect(); } } SUNO[i] = o < .005 ? 0 : o; const st = im.style; if (v > 0) { r = r || document.querySelector('.sd-stick img').getBoundingClientRect(); st.left = r.left + 'px'; st.top = r.top + 'px'; st.width = r.width + 'px'; st.height = r.height + 'px'; } const ov = String(v * .88); if (st.opacity !== ov) { st.opacity = ov; st.visibility = v ? 'visible' : 'hidden'; } }); }
  function realSh(k) { const U = koy.userData; if (k <= .01 || !U.sh) { for (const m of RSH) m.visible = false; return; } const im = document.querySelector('.sd-stick img'), r = im && im.getBoundingClientRect(), b = cv.getBoundingClientRect(); if (!r || !r.width || !b.width) return; const sp = matchMedia('(max-width:760px)').matches, [iw, ih, HZ, L] = RTREE[sp ? 'sp' : 'pc'], sc = Math.max(r.width / iw, r.height / ih), ox = r.left + (r.width - iw * sc) / 2, oy = r.top + (r.height - ih * sc) / 2;
    /* 背景の絵を描いた 3D の値（_dev/20261120_bg/anc_*.json）：目の高さ 1.6 m・水平の地平線 HZ、物ごとに根もとの位置・1 m あたりの絵の高さ s・距離 Z・高さ h（木 15 m・鳥居 9.4 m）・影の幅 w。
       影の先は、同じ遠近で地面の上を Z から Z−D·cos へ縮めて求める（D＝h÷tan 太陽の高さ）。絵の座標（0〜1）→画面→この場面の地面へ */
    const an = U.sh[0].rotation.y, sA = Math.sin(an), cA = Math.cos(an), toW = (u, v, o) => { RN.set((ox + u * iw * sc - b.left) / b.width * 2 - 1, -(oy + v * ih * sc - b.top) / b.height * 2 + 1); RR.setFromCamera(RN, cam); return RR.ray.intersectPlane(RPL, o); };
    L.forEach(([u, v, s1, Z, h, w], i) => { const m = RSH[i] ||= mkR(), D = h * U.L, ze = Math.max(2, Z - D * cA), q = Z / ze, sx = s1 * ih / iw, ue = .5 + (u - .5) * q + sx * Z * D * sA / ze, ve = HZ + (v - HZ) * q;
      if (!toW(u, v, RA) || RA.distanceTo(cam.position) > 45 || !toW(ue, Math.min(ve, 1.6), RB) || !toW(u + sx * w / 2, v, RQv)) { m.visible = false; return; }
      const dx = RB.x - RA.x, dz = RB.z - RA.z; m.position.set(RA.x, .025, RA.z); m.rotation.y = Math.atan2(dx, dz); m.scale.set(Math.max(.04, RQv.distanceTo(RA) * 2), 1, Math.max(.05, Math.hypot(dx, dz))); m.visible = true; m.material.opacity = k * U.vis * .55; }); for (let i = L.length; i < RSH.length; i++) RSH[i].visible = false; for (let i = 1; i < U.sh.length; i++) U.sh[i].material.opacity = 0; }
  /* 12-12 本人「グローブの手ざわりを細かく」：なでる指の位置（見た目の光の帯）・こすれる音・震えを、同じ一つの指の動きから出す。
     石＝ざらつきの粒を越えるたびに細かな粒の音と短い震え、樹皮＝縦の割れ目を越えるたびに低いこつ、苔＝音も震えもほとんどない柔らかなこすれ */
  const FEEL = { fp: 9, c: null, g: null, f: null, n: null, id: '', cell: 0, vt: 0 };
  function feelStep(dt) { const on = !!(cur && cur.shape === 'glove' && SC && SC.g === 'touch' && AMT > .5 && vis && bgOn), k = fx.touch || 0, ph = wt * 1.5, sgn = Math.sin(ph); FEEL.fp = on ? x27===null?sgn*.35:(x27/innerWidth-.5)*.7 : 9;
    const id = on ? SC.id : '', v = x27===null?Math.abs(Math.cos(ph)):performance.now()-contact27<90?v27:0; if (!TAP()) return; if (on && !FEEL.g) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume(); const b = actx.createBuffer(1, actx.sampleRate * 2 | 0, actx.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { p = p * .6 + (Math.random() * 2 - 1) * .4; d[i] = p; } const n = actx.createBufferSource(); n.buffer = b; n.loop = true; const f = actx.createBiquadFilter(), g = actx.createGain(); g.gain.value = 0; n.connect(f).connect(g).connect(actx.destination); n.start(); Object.assign(FEEL, { g, f, n }); } catch (e) { return; } }
    if (!FEEL.g) return; const t = actx.currentTime; if (id !== FEEL.id) { FEEL.id = id; if (id) { const [ty, fr, q] = id === 'bark' ? ['bandpass', 900, .8] : id === 'moss' ? ['lowpass', 520, .5] : ['bandpass', 3200, .7]; FEEL.f.type = ty; FEEL.f.frequency.setValueAtTime(fr, t); FEEL.f.Q.setValueAtTime(q, t); } FEEL.cell = null; }
    const vol = !on ? 0 : (id === 'moss' ? .05 : id === 'bark' ? .045 : .06) * k * (.15 + .85 * v); FEEL.g.gain.setTargetAtTime(vol, t, .04);
    if (!on || id === 'moss') return; const cell = Math.floor(id === 'bark' ? FEEL.fp * 34 / Math.PI : FEEL.fp * 13); if (FEEL.cell !== null && cell !== FEEL.cell) { click(id === 'bark', id === 'bark' ? .9 : .35 + .4 * v); const now = performance.now(); if (navigator.vibrate && now - FEEL.vt > 70) { FEEL.vt = now; try { navigator.vibrate(id === 'bark' ? 22 : 7); } catch (e) { } } } FEEL.cell = cell; }
  /* 時間の大きさの輪：内＝一瞬、外＝一年。選ぶと、光がその輪まで広がる／縮む */
  const TSC = { time: 0, pigeon: 1, human: 2, gecko: 3, koyomi: 4 };
  function scaleRing() { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uR: { value: 2 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uK,uR;void main(){float r=length(v),c=.2+.17*uR;float s=(smoothstep(c+.12,c-.2,r)*.16+exp(-pow((r-c)/.05,2.))*.1)*uK*smoothstep(1.,.9,r);gl_FragColor=vec4(.96,.93,.84,min(s,.3));}' }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.rotation.x = -Math.PI / 2; q.position.set(AX, .02, .05); q.scale.setScalar(NAR() ? 1.15 : 1.5); q.visible = false; q.renderOrder = 2; return q; }
  /* 目の高さ・見上げ・横・寄り：子どもは約 1 m の高さから見上げる／庭師は枝を見上げる／虫の研究者は木肌へ寄る */
  const VIEW = { child: [-.34, .24, 0, 0], gardener: [0, .07, 0, .1], entom: [.07, .08, 0, -.3] }, BGV = { child: ['0 7vh', '1.3'], gardener: ['2vw 7vh', '1.18'], entom: ['3vw 0', '1.75'] };
  const CB = { p: new THREE.Vector3(), l: new THREE.Vector3(), f: new THREE.Vector3(), t: new THREE.Vector3(), k: 0 };
  let EX = 0, VH = 1; function size() { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; VH = cv.clientHeight; EX = (VH - h) / 2; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.15e6 / (w * VH)))); R.setSize(w, VH, false); cam.aspect = w / h; cam.fov = NAR()?44:32; cam.setViewOffset(w, h, 0, -EX, w, VH); if (NAR()) { cam.position.set(AX, 1.08, 3.75); CB.l.set(AX, .86, .1); } else { cam.position.set(AX, 1.12, 3.2); CB.l.set(AX, .87, .1); } /* 12-14 本人「碧と道具をもっと大きく」：寄って撮る（舞台も少し高く） */ CB.p.copy(cam.position); cam.lookAt(CB.l); cam.updateProjectionMatrix(); T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); }); }
  /* 道具の置き場：碧の周りに輪になって浮かぶ（胸から腰の高さ・前寄り） */
  /* 12-11 本人「道具は枠でなく空間に浮遊」：碧（x＝AX）の左右に三つずつ、奥と手前・高さをずらして漂わせる（顔の前には来ない） */
  /* 手前に咲く黄色い花：道具を選ぶ前から見えていて、選ぶと見え方が変わる（近くにあるので大きく見える。実寸） */
  const AX = -.15, FZ = NAR() ? 1.75 : 1.8, FG = NAR() ? [[AX - .17, FZ, .59], [AX + .15, FZ + .1, .63], [AX - .06, FZ - .3, .5]] : [[AX - .2, FZ, .76], [AX + .19, FZ + .05, .79], [AX - .1, FZ - .28, .66]], BEE = new THREE.Vector3(AX - (NAR() ? .42 : .5), 1.3, .3);
  const SLOT_PC = [[-.82,1.46,0],[-.96,.93,-.12],[-.79,.37,0],[.79,.37,0],[.82,1.46,0],[.96,.93,-.12]];
  const SLOT_SP = [[-.55,1.48,0],[-.58,.94,0],[-.55,.39,0],[.55,.39,0],[.55,1.48,0],[.58,.94,0]];
  function AWAY(i) { if(!cur&&NAR())return V(0,0,-.5);if (!cur || T[i] === cur) return null; let j = i; if (T.indexOf(cur) < i) j--; if (NAR()) return V((AX + (j - 2) * .4), 1.84 + .035 * Math.abs(j - 2) / 2, -1.1); const p = SLOT_PC[i]; return V(AX + p[0] + Math.sign(p[0]) * .42, p[1], p[2] - .3); }
  /* 12-14 道具の足もとの影：浮いている高さで薄く広がる（地面に触れた物らしさ）。板ではなく、ぼかした丸い陰だけ */
  let SHT = null, TL0 = -1, TT0 = -1; const tmp3 = new THREE.Vector3(), TAE0 = () => app0 >= 0 && TT0 >= 0 ? TT0 - app0 : .35;
  function toolShadow() { if (!SHT) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.4, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); SHT = new THREE.CanvasTexture(c); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: SHT, color: 0x0a0f12, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.visible = false; S.add(m); return m; }
  function shadowFrame(o, k, ax) { const m = o.sh; if (!m) return; const p = o.g.position, y0 = gy(p.x, p.z), h = Math.max(.05, p.y - y0), a = ax * (1 - k) * .62 / (1 + h * .9); m.visible = a > .01; if (!m.visible) return; m.position.set(p.x + h * .12, y0 + .004, p.z + h * .08); m.scale.setScalar((NAR() ? .3 : .36) * (1 + h * .55)); m.material.opacity = a; }
  /* 12-14 道具の映り込み：製品を撮るときの光（左上の大きな柔らかい窓・右の細い縁の光・足もとの返し）。面の丸みと縁に光の筋が走り、手にとれる物の重さが出る */
  function studioEnv(R) { if (studioEnv.t) return studioEnv.t; const pm = new THREE.PMREMGenerator(R), rs = new THREE.Scene(); rs.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x161c1f, side: THREE.BackSide })));
    [[-2.2, 2.9, 2.2, 3.6, .1, 2.6, 4.2, 4.0, 3.7], [4.9, 1.4, 1, .1, 3.2, .35, 3.4, 3.6, 3.8], [-4.9, 1.2, -1.5, .1, 1.4, 2.4, 1.2, 1.3, 1.4], [0, 1.9, 4.9, 3.4, .26, .1, 1.7, 1.8, 1.8], [0, -2.9, 0, 6, .1, 6, .32, .3, .26], [1.5, 2.9, -2, 1.2, .1, 4, 1.8, 1.9, 2.0]].forEach(([x, y, z, w, h, d, r, g, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) })); m.position.set(x, y, z); rs.add(m); });
    studioEnv.t = pm.fromScene(rs, .035).texture; pm.dispose(); return studioEnv.t; }
  /* 12-17 本人「黒で光沢があり、環世界宣言の石碑のようなデザイン」：磨いた黒い石。映りこみは細く鋭く、縁に光が立つ。材質は六つの道具で分け合うので、直すのは一度だけ */
  function kuro23(m) { if (m.userData.k23 || m.transmission) return; m.userData.k23 = 1; const sp = NAR(), f = m.onBeforeCompile, k = m.customProgramCacheKey.call(m); const kin = m.metalness > .5 && !m.clearcoat; /* 金の象嵌と目盛りだけ明るく */ m.envMapIntensity = kin ? (sp ? 5 : 2.2) : sp ? 2.1 : 1.6; m.roughness = Math.min(1, Math.max(.2, m.roughness)); if (m.clearcoat) { m.clearcoat = 1; m.clearcoatRoughness = Math.max(.07, m.clearcoatRoughness); } if (m.sheen) m.sheen *= .35;
    m.onBeforeCompile = (p, r) => { f.call(m, p, r); p.fragmentShader = p.fragmentShader.replace('#include <opaque_fragment>', `{float fk=1.-saturate(dot(normalize(vViewPosition),normal));outgoingLight+=vec3(.36,.80,.82)*smoothstep(${sp ? '.42' : '.54'},1.,fk)*${sp ? '.72' : '.56'};}\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => k + 'k23'; }
  function slot(i, v = new THREE.Vector3()) { const narrow=NAR(), p = (narrow ? SLOT_SP : SLOT_PC)[i]; const ratio=cam?.view?.fullWidth/cam?.view?.fullHeight; const edge=Number.isFinite(ratio)?Math.max(.39,(narrow?3.75:3.2)*.2867*ratio-(narrow?.21:.31)):1; return v.set(AX + Math.sign(p[0])*Math.min(Math.abs(p[0]),edge), p[1], p[2]); }
  /* 2026-12-18 本人「メガネが大きすぎます。全ての道具を碧の大きさに自然にマッチするように」：碧の体に合う実寸（いちばん長い辺・m）。頭の幅 .185・目の間 .07 から決めた。並んでいるときは、小さな道具も見つけやすい大きさにする */
  const BODY = { glasses: .138, phones: .282, hat: .347, dial: .1, glove: .24, lantern: .25, scoop: .29 }, SHELF = {};
  async function load() {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    T.forEach((t, i) => { { const m = makeTool(t.shape); try { const ev = studioEnv(R); m.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial && !o.material.transparent && !o.material.userData.fl) { o.material.envMap = ev; kuro23(o.material); } }); } catch (e) {} const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = (SHELF[t.shape] = Math.max(BODY[t.shape] * (NAR() ? 1.3 : 1.5), NAR() ? .27 : .34)) / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc));
      const grp = new THREE.Group(); grp.add(m);
      const home = slot(i); grp.position.copy(home); S.add(grp); tools[t.id] = { g: grp, home, ph: i * 1.3, k: 0, wp: new THREE.Vector3(), wq: new THREE.Quaternion(), ws: 1, hv: 0, sh: toolShadow() }; } });
    TL0 = clock.getElapsedTime();
    for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0, 0, 1, 2); PLH.push(l); S.add(l); } /* 明かりの場所取り：道具の光と碧の顔の光の分。明かりの数が途中で変わると、全部の影絵が作り直しになって止まる */
    await R.compileAsync(S, cam).catch(() => { }); await prep(S); HOLD = false;
    ready = true; run();
    try {
      const [V, { AoiMotion, EMOTIONS }, buf] = await Promise.all([import('@pixiv/three-vrm'), import(U('../x/02/kit/aoi_motion.js')), fetch(U('../x/02/assets/aoi/aoi.vrm')).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]);
      Object.assign(EMOTIONS.smile, { smile: .66, cheek: 1 }); Object.assign(EMOTIONS.warm, { smile: .42, cheek: .7 }); Object.assign(EMOTIONS.surprise, { wide: .42 }); /* 小さく映るので、ほほえみをほんの少しだけ強く（この場面だけ） */ L.register(p => new V.VRMLoaderPlugin(p)); const g = await L.parseAsync(buf, ''); vrm = g.userData.vrm;
      V.VRMUtils.removeUnnecessaryVertices(g.scene); (V.VRMUtils.combineSkeletons ?? V.VRMUtils.removeUnnecessaryJoints)?.(g.scene); V.VRMUtils.rotateVRM0(vrm);
      vrm.scene.traverse(o => { o.frustumCulled = false; }); vrm.humanoid.resetNormalizedPose(); vrm.update(0); vrm.scene.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(vrm.scene), hh = bx.max.y - bx.min.y, sc = hh > .5 ? 1.6 / hh : 1; vrm.scene.scale.setScalar(sc); vrm.scene.position.y = -bx.min.y * sc;
      AVroot = new THREE.Group(); AVroot.add(vrm.scene); AVroot.visible = false; S.add(AVroot);
      /* しゃきっと：まっすぐ立つ・揺れものの風は弱く・見る人を見る */
      AV = new AoiMotion(vrm, { root: AVroot, reducedMotion: RM, wind: .12, startCalm: 1, posture: 'upright', uprightWeight: .34, faceLight: .55, groundAt: gy });
      AV.place(-.15, -.35, 0); AV.express('smile', .55, 1e9); try { const kv = koy.visible; koy.visible = true; while (RSH.length < 7) RSH.push(mkR()); const sv = SCR && SCR.visible; if (SCR) SCR.visible = true; R.compileAsync && await R.compileAsync(S, cam); koy.traverse(o => { const t = o.material && o.material.map; if (t && R.initTexture) R.initTexture(t); }); koy.visible = kv; if (SCR) SCR.visible = sv; for (const m of RSH) m.visible = false; } catch (e) { }
      { KPRE = () => { if (fx.koyomi > .01) return; sunPre(); try { koyArc(); /* 天体時間の面をほぼ透明のまま実際に 1 こま描き、初回の準備をここで済ませる */ const kv = koy.visible, sv = SCR && SCR.visible; koy.visible = true; if (SCR) SCR.visible = true; koyStep(0, .02); R.render(S, cam); koy.visible = kv; if (SCR) SCR.visible = sv; koyStep(0, 0); } catch (e) { } }; } /* 天体時間の面も先に組んでおき、押したときに待たせない */
    } catch (e) { console.warn('碧の姿を読み込めませんでした', e?.message ?? e); }
    if (AVroot) { await prep(AVroot); if (AV && AV.faceLight) S.remove(PLH[1]); AVroot.visible = true; } avDone = true;
    // The hero can select a tool before the avatar finishes loading.
    if (cur && AV && vrm && tools[cur.id] && !AC.tool) {
      act('wear',cur); gaze();
    }
  }
  /* 2026-12-16 初めてのこまで全部を一度に組むと 0.3〜0.5 秒止まるので、物と画を 1 こまに 1 つずつ先に描いておき、そろってから見せる。1 回ごとに見え方は必ず元に戻す */
  const PLH = []; let WQ = [], HOLD = true;
  function prep(root) {
    const tx = new Set(), ms = [];
    root.traverse(o => { if (o.isLight || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; ms.push(o); for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && !t.isRenderTargetTexture && !t.isCubeTexture) tx.add(t); } });
    const seen = new Set(), one = o => () => { const vis0 = [], set = (x, v) => { vis0.push([x, x.visible]); x.visible = v; }; const keep = new Set(); for (let p = o; p; p = p.parent) { keep.add(p); }
      try { for (let p = o; p; p = p.parent) { set(p, true); if (p.parent) for (const c of p.parent.children) if (c !== p && !c.isLight && c.visible) set(c, false); } if (root === AVroot && PLH[1]) set(PLH[1], false); R.render(S, cam); } finally { for (let i = vis0.length; i--;) vis0[i][0].visible = vis0[i][1]; } };
    for (const t of tx) WQ.push(() => R.initTexture(t));
    for (const o of ms) { const k = [].concat(o.material).map(m => m.uuid).join() + o.geometry.uuid; if (seen.has(k)) continue; seen.add(k); WQ.push(one(o)); }
    return new Promise(res => { WQ.push(res); const go = () => { if (!WQ.length) return; if (HOLD || !vis || document.hidden) warmOne(); setTimeout(go, vis ? 8 : 0); }; go(); });
  }
  function warmOne() { const t0 = performance.now(); while (WQ.length && performance.now() - t0 < 6) { try { WQ.shift()(); } catch (e) { } } if (HOLD) R.clear(); }
  function setMode(m) { if (m === mode) {if(cur.id==='listen')fxStart();return;} mode = m; caption(); [...sub.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === m.id ? 'true' : 'false')); if (!vrm || !tools[cur.id]) { show(true); return; } AC.look = false; if (RX) RX.stop(); act('sw', cur); gaze(); }
  function takeOff() { const t = cur; const L0 = SC ? objs(SC) : []; AFT = L0[0] ? L0[0].p : null; PREm = mode; PREt = 2.6; AO2 = AO; cur = null; mode = null; clearInterval(beepTimer); btns.forEach(b => b.setAttribute('aria-pressed', 'false')); box.classList.remove('ts-picked'); cmpTag.classList.remove('on'); AMT = 1; sub.innerHTML = ''; hint(); wood(); if (!vrm) { AC.tool = null; AC.k = ''; show(false); AC.P = 1; } else if (AC.pend) AC.pend = null; else act('off', t); if (AV) { AV.lookAt(null); AV.express('smile', .3, 2); } }
  function fxStart() { if (!mode) return; if (['subsonic','leafsound'].includes(mode.id) && TAP()) listen27();else if (mode.g === 'hear' && TAP()) beep(); else clearInterval(beepTimer); if (mode.id === 'touch' && navigator.vibrate && TAP()) try { navigator.vibrate([12, 40, 12]); } catch (e) { } }
  function pick(id) { PKT = performance.now() / 1000; SKIP = 1; /* 12-15 押した直後のこまは 3D を描かず、字と押した印だけを先に出す（次のこまから 3D が動く。0.1 秒以内） */
    const t = T.find(x => x.id === id); if (!t) return; if (!started) boot(); if (cur === t) { takeOff(); return; }
    btns.forEach((b, i) => b.setAttribute('aria-pressed', T[i].id === id ? 'true' : 'false'));
    box.classList.add('ts-picked'); cur = t; mode = t.m[0]; AMT = 1; pickT = clock ? clock.getElapsedTime() : 0; requestAnimationFrame(() => setTimeout(() => { if (cur === t) { subRow(); caption(); } }, 0)); /* 札と説明の字は、押した光が出た次のこまで組む */ /* 12-15 光る字（説明と見え方の札）は、押した印を描いた次に組む（字はもともと 0.12 秒あとから現れるので見え方は同じ。押した反応を 0.1 秒以内に） */
    const o = tools[id]; if (AV && o && vrm) { const p = AC.pend; act('wear', t); if (p) AC.pend = t; } else if (AV || !o) show(true); if (AV && o) { gaze(); /* ぼうしも見上げる（12-11 本人「可愛かったのでもとに戻して」） */ /* 12-09：道具ごとに表情を少し変える（めがね＝興味、ヘッドホン＝耳をすます、ダイヤル＝驚き、スコップ＝考える、ぼうし＝やわらぐ、グローブ＝笑む） */  }
  }
  /* 聴こえない音：アブラコウモリの FM の声（約 80→45 kHz・数 ms）を、時間 10 倍・高さ 1/10 で（約 8→4.5 kHz・約 40 ms）。押したときだけ鳴る */
  let beepTimer = 0;
  const TAP = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const ECH = { k: 0, p: 0, el: null }, BEV = { k: 0, el: null };
  function listen27(){
    clearInterval(beepTimer);
    try{actx ||= new (window.AudioContext || window.webkitAudioContext)();actx.resume()}catch{return}
    const seq=listen27.seq=(listen27.seq||0)+1,target=mode, osc=actx.createOscillator(),gain=actx.createGain(),start=actx.currentTime;
    osc.connect(gain).connect(actx.destination);gain.gain.value=0;osc.start();osc.stop(start+14.1);
    const refresh=()=>{
      const t=actx.currentTime;
      if(seq!==listen27.seq||mode!==target||!vis||document.hidden||t-start>=14){gain.gain.setTargetAtTime(0,t,.012);osc.stop(t+.07);return}
      const y=objs(target)[0]?.p?.().y||0;
      osc.frequency.setTargetAtTime(target.id==='leafsound'?150+Math.min(2.5,Math.max(0,y))*260:200,t,.03);
      gain.gain.setTargetAtTime(AMT*.032*(target.id==='subsonic'?.65+.35*Math.cos((t-start)*31.416):1),t,.012);
      setTimeout(refresh,42);
    };refresh();
  }
  function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; } clearInterval(beepTimer); let n = 0; const one = () => { if (!mode || mode.g !== 'hear' || n++ > 24) { clearInterval(beepTimer); return; } const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; const rr = mode.r || 10, du = .004 * rr; o.frequency.setValueAtTime(80000 / rr, t0); o.frequency.exponentialRampToValueAtTime(45000 / rr, t0 + du); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .004); g.gain.exponentialRampToValueAtTime(.001, t0 + du + .01); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + du + .02); ECH.p = performance.now(); const r = rings.find(r => r.userData.t < 0) || rings[0]; r.userData.t = 0; r.position.copy(bat.position); }; one(); beepTimer = setInterval(one, 1000); }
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
  const VS = () => vrm.scene.scale.x; /* 碧の器の倍率（骨の長さは器の中の値なので、世界の長さに直す） */
  /* 腕：肩から手首の場所まで、二本の骨の逆算（ひじは外の下へ） */
  function arm(sd, wrist, Q, w, fingers, wh = w, wf = w) { const sg = sd === 'right' ? -1 : 1, U = nb(sd + 'UpperArm'), Lw = nb(sd + 'LowerArm'), Hd = nb(sd + 'Hand'); U.updateWorldMatrix(true, false); const s0 = U.getWorldPosition(V(0, 0, 0)), qp = U.parent.getWorldQuaternion(Qx()), l1 = Lw.position.length() * VS(), l2 = Hd.position.length() * VS(), tv = wrist.clone().sub(s0), D = Math.min(tv.length(), (l1 + l2) * .9996); tv.normalize();
    Lw.updateWorldMatrix(true, false); Hd.updateWorldMatrix(true, false); const e0 = Lw.getWorldPosition(V(0, 0, 0)), h0 = Hd.getWorldPosition(V(0, 0, 0)), b1 = e0.clone().sub(s0).normalize(), b2 = h0.clone().sub(e0).normalize(), Ub = U.getWorldQuaternion(Qx()), Lb = Lw.getWorldQuaternion(Qx()), Hb = Hd.getWorldQuaternion(Qx()); const pole = V(sg * .55, -1, -.25).normalize(), p0 = e0.clone().sub(s0), hd0 = h0.clone().sub(s0).normalize(); p0.addScaledVector(hd0, -p0.dot(hd0)); if (p0.length() > .004) pole.lerp(p0.normalize(), 1 - w); pole.addScaledVector(tv, -pole.dot(tv)).normalize(); const c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), el = s0.clone().addScaledVector(tv, l1 * c).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - c * c))), d1 = el.clone().sub(s0).normalize(), d2 = s0.clone().addScaledVector(tv, D).sub(el).normalize();
    const n1 = pole.clone().addScaledVector(d1, -pole.dot(d1)); const hn = V(0, -1, 0).applyQuaternion(Q), n2 = n1.clone().normalize().lerp(hn, .55), q1 = hq4(sg, d1, n1), q2 = hq4(sg, d2, n2);
    const Uw = Qx().setFromUnitVectors(b1, d1).multiply(Ub).slerp(q1, w), Lq = Qx().setFromUnitVectors(b2, d2).multiply(Lb).slerp(q2, w); U.quaternion.copy(qp.invert().multiply(Uw)); Lw.quaternion.copy(Uw.clone().invert().multiply(Lq)); Hd.quaternion.copy(Lq.clone().invert().multiply(Hb.slerp(Q, wh))); for (const k in fingers) { const b = nb(k); b && b.quaternion.slerp(fingers[k], wf); } }
  /* ---- 動きの台本（12-11 本人「自然な操作で、自然な装着感」「操作のタイミングと風景が変わるタイミングを自然に」）
     AC＝いまの動き（k：wear 身につける／sw 切りかえて触れる／off はずす）。t は動きの中の秒。手が道具に触れたこまで show() を呼び、そのこまから景色が変わる。
     姿勢は毎こま台本から決め、動きが変わった瞬間の姿勢（Q0）から短くつなぐ＝途中で別の道具を押しても跳ばない */
  const AC = { tool: null, s: '', k: '', t: 9, sp: 1, done: true, bt: 9, bd: .2, P: 1, tt: 0, look: true, lz: 0 }, WT = { glasses: .97, phones: .76, hat: .98, dial: .95, glove: 1.34, lantern: .8, scoop: .56 }, SWT = .3;
  /* 動きの速さ（12-11 本人「高速すぎる。自然に」）：台本の時刻 → 実際の秒。人がその道具を着けるのにかかる時間に合わせる。手を伸ばす間はゆっくり、触れてから小さく直す。2 回目からは少し手慣れる */
  const WP = { glasses: [[-.1, 0], [0, .16], [.3, 1], [.68, 1.55], [.97, 1.9], [1.6, 3.35]], phones: [[-.1, 0], [0, .16], [.3, 1.05], [.76, 1.9], [1.6, 3.4]], hat: [[-.1, 0], [0, .15], [.3, .95], [.68, 1.5], [.98, 1.85], [1.2, 2.4], [1.7, 3.4]], dial: [[-.1, 0], [0, .15], [.3, 1], [.68, 1.65], [.95, 2.05], [2, 3.6]], glove: [[-.1, 0], [0, .15], [.28, .8], [.58, 1.2], [1, 1.95], [1.34, 2.5], [1.95, 3.6]], scoop: [[-.1, 0], [0, .15], [.28, .9], [.56, 1.25], [1, 2.1]], lantern: [[-.1, 0], [0, .15], [.36, 1], [.64, 1.45], [.8, 1.75], [1.75, 3.3]], sw: [[-.1, 0], [0, .16], [.3, .8], [1.15, 2.6]], off: [[-.1, 0], [.12, .6], [.44, 1.3], [.9, 2.4]], offd: [[-.1, 0], [.12, .6], [.44, 1.65], [.9, 2.7]] }, USED = {};
  const wpK = () => AC.k === 'wear' ? AC.s : AC.k === 'off' && AC.s === 'dial' ? 'offd' : AC.k, lerpK = (K, i, o, x) => { let j = 0; while (j < K.length - 2 && x > K[j + 1][i]) j++; const a = K[j], b = K[j + 1]; return a[o] + (b[o] - a[o]) * (x - a[i]) / (b[i] - a[i]); }, t2r = t => lerpK(WP[wpK()] || WP.sw, 0, 1, t), r2t = x => lerpK(WP[wpK()] || WP.sw, 1, 0, x);
  let SPR = null, HP0 = null, SC = null, SCT = null, BEZ = null, TR = null, EYE = null, HAX = 0, HAZ = 0, RX = null, OB = [], AFT = null, PREm = null, PREt = 0, AO = 0, AO2 = 0, CATCH = null, fxA = {}, twA = 1, fp0 = null; const LF1 = {}, LA = {}, MV = { right: { p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Vector3(), on: false }, left: { p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Vector3(), on: false } }, LW = {}, LX = {}, SWG = { right: [0, 0], left: [0, 0] }, TB = { right: 0, left: 0 }, LQ = {}, Q0 = {}, RQ = {}, ss = THREE.MathUtils.smoothstep, GL = { right: { s: 0, on: false, k: 0 }, left: { s: 0, on: false, k: 0 } }, HN = ['right', 'left'], SGN = { right: -1, left: 1 };
  const GZ = new THREE.Object3D(), GZF = .022;
  const modeAng = m => -(T.find(t => t.id === 'clock').m.indexOf(m)) * Math.PI / 6; /* 見え方ごとに、縁の止まる位置を決めておく（30 度ずつ） */
  function snap(d) { for (const k in LQ) (Q0[k] ||= Qx()).copy(LQ[k]); AC.bt = 0; AC.bd = d; }
  function act(k, t) { const same = AC.tool === t;
    if (AC.pend) { if (k === 'wear') { AC.pend = t; if (AV) AV.lookAt(tools[t.id].g); } return; } if (k === 'sw' && same && AC.k !== 'off' && !AC.done) { AC.sp = Math.max(AC.sp, 1.35); return; } if (k === 'wear' && !same && AC.tool && AC.k !== 'off' && !RM && (AC.k === 'sw' || AC.t > .3)) { const o = AC.tool; act('off', o); AC.em = 1; AC.sp = 1.25; AC.pend = t; RX && RX.stop(); AV.lookAt(tools[t.id].g); return; } /* 付けかえ：前の道具を外してから、次へ手を伸ばす */ /* 触れる前にまた押された：急いで、最後の選択へ */
    const near = k === 'sw' && same && AC.t < (AC.k === 'sw' ? .8 : WT[t.shape] + .3); if (same && tools[t.id] && tools[t.id].wp) fp0 = { p: tools[t.id].wp.clone(), q: tools[t.id].wq.clone() }; else fp0 = null;
    snap(.3);
    Object.assign(AC, { em: 0, ra: 9, rk: 0, tool: t, s: t.shape, k, t: RM ? 8 : near ? .12 : -.1, sp: (.95 + Math.random() * .1) * (k === 'wear' && USED[t.id] ? 1.13 : 1), rv: Math.random(), dl: Math.random() < .5 ? ['right', .05 + Math.random() * .05] : ['left', .04 + Math.random() * .05], gz: undefined, done: false, look: k === 'off', lz: 0, P: 1 }); if (k === 'wear') USED[t.id] = 1; AC.r = t2r(AC.t); AC.r0 = 0; TR = null; if (RM) { AC.done = true; show(k !== 'off'); if (t.shape === 'dial' && mode) BEZ = modeAng(mode); } }
  /* 目は手より先に：押す所（着けるときは道具）を見る → 少し遅れて頭 → 手。触れたあとは景色の変わる所へ（RX） */
  function gaze() { const t = AC.tool, o = t && tools[t.id]; if (!o || !AV || AC.look || AC.k === 'off' || RM) return; const d = AC.s === 'dial', i = t.m.indexOf(mode), g = AC.k === 'sw' ? (AC.t < (d ? .06 : SWT + .04) && AN[i] ? AN[i] : d ? o.g : AC.s === 'glove' ? GZ : null) : AC.t < .22 ? o.g : AC.s === 'glasses' ? null : AC.s === 'glove' ? GZ : o.g; if (AC.gz !== g) { AC.gz = g; AV.lookAt(g); } }
  /* 触れた：このこまから景色が変わる */
  function show(on) { SC = on ? mode : null; OBk = null; CATCH = null; if (SC && leaves) objs(SC); SCT = on ? cur : null; fxA = { ...fx }; twA = tw; AC.tt = AC.t; AC.pt = 0; AC.P = RM ? 1 : 0; AC.done = true; if (SC) { if (SC.g === 'koyomi') koyArc(); requestAnimationFrame(() => setTimeout(() => mode && fxStart(), 0)); } }
  function handPrep() { const o = HP0 = { pin: {}, pinO: {}, pt: {}, ptO: {}, flat: {}, cup: {}, open: {}, close: {}, read: {}, dial: {} };
    for (const sd of HN) { const g = SGN[sd]; o.pin[sd] = {}; o.pinO[sd] = pinch(sd, .004, o.pin[sd]); o.pt[sd] = {}; o.ptO[sd] = flex(sd, 'Index', [16, 18, 10], o.pt[sd]).add(V(0, -.006, 0)); flex(sd, 'Middle', [44, 50, 30], o.pt[sd]); flex(sd, 'Ring', [56, 58, 34], o.pt[sd]); flex(sd, 'Little', [60, 58, 34], o.pt[sd]);
      for (const [k, a] of [['flat', [6, 9, 6]], ['cup', [14, 18, 12]], ['open', [4, 4, 3]], ['close', [52, 58, 34]], ['read', [14, 16, 10]]]) { o[k][sd] = {}; FN.forEach((f, i) => flex(sd, f, a.map(x => x * (1 + i * .12)), o[k][sd])); }
      for (const k of ['pt', 'flat', 'cup', 'open', 'close', 'read']) { const c = chain(sd, 'Thumb'), z = k === 'close' || k === 'pt' ? -.8 : -.2; dirs2q(c, c.v.map((v, i) => v.clone().normalize().add(V(z === -.8 ? g * .25 * i : 0, z * (i + 1) / 3, 0)).normalize()), o[k][sd]); } }
    /* 棒の形の道具：柄（半径 12 mm ほど）は手のひらを斜めに渡り、4 本の指が回りこみ、親指は反対側から人さし指にかかる */ o.sA = V(-.57, 0, .82).normalize(); o.sP = V(-.054, -.0225, -.004); o.rod = {}; gripW('right', o.sP, o.sA, .0118, o.rod); o.lP = V(-.056, -.0228, -.002); o.lA = V(-.1, 0, 1).normalize(); o.lan = {}; gripW('right', o.lP, o.lA, .0122, o.lan);
    o.pinD = {}; o.mD = pinch('left', .011, o.pinD);
    o.dP = V(-.078, -.026, 0); flex('right', 'Index', [3, 8, 8], o.dial); flex('right', 'Middle', [3, 8, 8], o.dial); flex('right', 'Ring', [5, 9, 9], o.dial); flex('right', 'Little', [7, 11, 10], o.dial); { const c = chain('right', 'Thumb'); dirs2q(c, [V(-.5, -.3, .8).normalize(), V(-.7, -.2, .68).normalize(), V(-.75, -.2, .6).normalize()], o.dial); } }
  const mixF = (a, b, t) => { const o = {}; for (const k in a) o[k] = a[k].clone().slerp(b[k] || a[k], t); return o; };
  /* 手の形の目標 {p：手首, Q：手の向き, f：指}。hold＝手の中の点 c が、世界の点 w に重なる手首を求める */
  const hold = (w, Q, c, f) => ({ p: w.clone().sub(c.clone().multiplyScalar(VS()).applyQuaternion(Q)), Q, f }), mixT = (a, b, t) => ({ p: a.p.clone().lerp(b.p, t), Q: a.Q.clone().slerp(b.Q, t), f: mixF(a.f, b.f, t) });
  const bump = (t, a, b, c, d) => ss(t, a, b) * (1 - ss(t, c, d));
  const mp = (o, x, y, z) => { const c = o.g.children[0]; return V(x, y, z).multiplyScalar(c.scale.x).add(c.position).multiplyScalar(o.ws).applyQuaternion(o.wq).add(o.wp); };
  /* 帽子のつばの縁の点（形のゆがみごと、実物の頂点から） */
  function brimAt(o, ang) { const b = o.g.children[0].userData.brim, K = 'br' + ang.toFixed(2); if (!o[K]) { b.updateMatrix(); const p = b.geometry.attributes.position, d = V(Math.sin(ang), 0, Math.cos(ang)), v = V(0, 0, 0); let best = -9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z), a = (v.x * d.x + v.z * d.z) / r - Math.abs(r - .155) * 12; if (a > best) { best = a; o[K] = v.clone().applyMatrix4(b.matrix); } } } const q = o[K]; return mp(o, q.x, q.y, q.z); }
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
  let CORD = null, HEADQ = null; const CN = 64, HEADQ_ = (p, q) => { HEADQ = { p: p.clone(), q: q.clone() }; return q; };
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
  const BN = [...HN.flatMap(sd => ['UpperArm', 'LowerArm', 'Hand', 'ThumbMetacarpal', 'ThumbProximal', 'ThumbDistal', ...FN.flatMap(f => [f + 'Proximal', f + 'Intermediate', f + 'Distal'])].map(k => sd + k)), ...AoiReact.BONES];
  /* 碧の元の動きは自分の前のこまの姿勢から続くので、足した分を毎こま戻してから渡す */
  const unHands = () => { for (const k in RQ) nb(k).quaternion.copy(RQ[k]); }, keep = () => { for (const k of BN) { const n = nb(k); if (n) (RQ[k] ||= Qx()).copy(n.quaternion); } };
  /* 提げたランタン：持ち手の軸で手につながり、本体はいつも下を向き、手の動きに少し遅れて揺れる */
  const LT = { a: 0, va: 0, b: 0, vb: 0, tw: 0, lit: 0, c: new THREE.Color(0xffc27a), R: 0 };
  function lanPose(o, hp, hQ) { const X = HP0.lA.clone().applyQuaternion(hQ); X.y *= .35; if (X.x < 0) X.negate(); X.normalize(); const Z = X.clone().cross(V(0, 1, 0)).normalize(), Y = Z.clone().cross(X), q0 = Qx().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)).multiply(q.setFromEuler(e3.set(LT.a, 0, LT.b))).clone(), c = o.g.children[0], gp = HP0.lP.clone().multiplyScalar(VS()).applyQuaternion(hQ).add(hp); return { q: q0, p: gp.sub(V(0, .128, 0).multiplyScalar(c.scale.x).add(c.position).multiplyScalar(o.ws).applyQuaternion(q0)) }; }
  /* 離した腕は、行きすぎて小さく戻る。休んでいる指は、ゆっくりゆるむ */
  function swing(sd, dw, dt) { const f = SWG[sd], h = Math.min(dt, .03); f[1] += (-95 * f[0] - 9.5 * f[1]) * h - dw * (dw < 0 ? .95 : .25); f[0] += f[1] * h; }
  function rest(sd, k) { if (RM || k < .01) return; const a = SWG[sd][0] * k * .8, g = SGN[sd], u = nb(sd + 'UpperArm'), l = nb(sd + 'LowerArm'); u.quaternion.premultiply(q.setFromAxisAngle(tmp2.set(1, 0, 0), a)); l.quaternion.premultiply(q.setFromAxisAngle(tmp2.set(1, 0, 0), -a * .5)); const T = last; FN.forEach((f, i) => { const c = (.07 + .06 * Math.sin(T * .43 + i * .5 + g) + .03 * Math.sin(T * .9 + i)) * k; for (const j of ['Proximal', 'Intermediate']) { const b = nb(sd + f + j); b && b.quaternion.multiply(q.setFromAxisAngle(tmp2.set(0, 0, 1), -g * c)); } }); }
  /* 手を出す側の肩が先に上がり、胸と腰がついて回る */
  function torso(dt) { const pre = AC.tool && !AC.done && AC.t > -.1, s0 = AC.s, two = AC.k === 'wear'; for (const sd of HN) { const w = Math.max(LW[sd] || 0, pre && AC.k !== 'off' && (two || sd === 'left') ? .8 : 0); TB[sd] += (w - TB[sd]) * (1 - Math.exp(-dt * (w > TB[sd] ? 7 : 3.6))); } if (RM) return; const d = TB.left - TB.right, m = Math.max(TB.left, TB.right), add = (n, x, y, z) => { const b = nb(n); b && b.quaternion.premultiply(q.setFromEuler(e3.set(x, y, z))); };
    add('spine', .012 * m, -.035 * d, -.02 * d); add('upperChest', .01 * m, -.055 * d, .008 * d); add('neck', 0, .06 * d, .008 * d); add('leftShoulder', 0, -.05 * TB.left, .075 * TB.left); add('rightShoulder', 0, .05 * TB.right, -.075 * TB.right); }
  function hands(dt) { if (!HP0) handPrep(); if (!RX) RX = new AoiReact({ vrm, AV, viewer: () => cam.getWorldPosition(V(0, 0, 0)), calm: RM }); keep(); const t = AC.tool, o = t && tools[t.id], A = {}, W = { right: 0, left: 0 }; AC.bt += dt; let hx = 0, hz = 0;
    if (t) { if (RM) AC.t += dt; else { AC.r += dt * AC.sp; AC.t = r2t(AC.r); } const D = .42;
      AC.free = AC.k === 'off' && AC.t > D + .04; if (AC.pend && AC.t > .5) { const n = AC.pend; AC.pend = null; act('wear', n); AC.r0 = 1; return hands(dt); } else if (AC.k === 'off' && AC.t > .9) { AC.tool = null; AC.k = ''; AC.lz = 0; AC.free = false; } }
    const T1 = AC.tool; const off = AC.k === 'off', sw = AC.k === 'sw' ? AC.t : 9, U = { glasses: .68, phones: .74, hat: .7, dial: .8, glove: .4, lantern: .86, scoop: .5 }[AC.s] || 0, u = !T1 ? 9 : off ? U - (U - .24) * ss(AC.t, .1, .42) : AC.k === 'wear' ? AC.t : 9, br = RM ? 0 : Math.sin(wt * 1.1) * .003;
    /* 顔の向き（首の骨に少しだけ足す）。姿勢を決める前に入れる */
    if (T1) { const on = !AC.look || AC.t < AC.tt + .1; if (AC.s === 'dial' && (AC.k === 'wear' ? AC.t > .6 : 1) && on) hx = .13; else if (AC.s === 'glove' && on) hx = .1; else if (AC.s === 'glasses' && AC.k === 'wear') hx = .06 * bump(AC.t, .2, .5, .7, 1); }
    const em = vrm.expressionManager; if (em && T1 && (AC.s === 'dial' || AC.s === 'glove') && AV._lidDown) em.setValue('blink', Math.max(0, (em.getValue('blink') || 0) - AV._lidDown)); /* 手もとを見るとき、まぶたを下げすぎない */
    /* 少し嬉しそうに（12-11 本人）：手にした所で目もとがやわらぎ、景色が変わると目がわずかに開き、ほほえんで、1〜2 秒でふだんの顔へ。強さと間は毎回少し変え、切りかえは小さく */
    if (T1 && !off) { if (AC.em === 0) { AC.em = 1; gaze(); if (AC.k === 'wear') { RX.stop(); AC.gz = undefined; gaze(); AV.express('warm', .5, 1.1); } }
      if (AC.em === 1 && AC.done && SC && !(AC.s === 'dial' && TR && !TR.end)) { AC.em = 2; AC.look = true; AC.e0 = AC.t; if (SC.g === 'time') OBk = null; const O = objs(SC).filter(x => seen(x.p())); OB = O; RX.begin(SCT.id + ':' + SC.id, { targets: O.map(x => () => { const v = x.p(); v.z = Math.max(v.z, .55); return v; }), style: STY[SC.id] || STY[SC.g] || {}, small: AC.k === 'sw' }); if (RX.way !== 'quiet' && RX.way !== 'nod') { AC.ra = 0; /* 12-12 本人：回したあと左手を前に出す動きはなくす */ } } }
    if (off && AC.em === 0 && AC.done && AC.t > .3) { AC.em = 1; if (AFT) RX.again(() => { const v = AFT(); v.z = Math.max(v.z, .55); return v; }); else RX.stop(); }
    if (T1 && !off) gaze(); RX.update(dt); torso(dt);
    HAX += (hx - HAX) * (1 - Math.exp(-dt * 11)); HAZ += (hz - HAZ) * (1 - Math.exp(-dt * 11)); const hb = nb('head'); if (Math.abs(HAX) + Math.abs(HAZ) > .0005) hb.quaternion.premultiply(q.setFromEuler(e3.set(HAX, 0, HAZ)));
    if (T1 && o) { const sh = AC.s; hb.updateWorldMatrix(true, false); const hp = hb.getWorldPosition(V(0, 0, 0)), hq = HEADQ_(hp, hb.getWorldQuaternion(Qx())), hd = (x, y, z) => V(x, y, z).applyQuaternion(hq).add(hp), hr = (x, y, z) => V(x, y, z).applyQuaternion(hq), rx = a => Qx().setFromAxisAngle(V(1, 0, 0), a);
      const U1 = nb('rightUpperArm'), U2 = nb('leftUpperArm'); U1.updateWorldMatrix(true, false); U2.updateWorldMatrix(true, false); const C = U1.getWorldPosition(V(0, 0, 0)).add(U2.getWorldPosition(V(0, 0, 0))).multiplyScalar(.5), at = (x, y, z) => C.clone().add(V(x, y + br, z)), o34 = SP() ? .34 : .44;
      if (sh === 'glasses') { if (!EYE) { const H = vrm.humanoid, le = H.getRawBoneNode('leftEye'), re = H.getRawBoneNode('rightEye'), rh = H.getRawBoneNode('head'); EYE = le && re ? le.getWorldPosition(V(0, 0, 0)).add(re.getWorldPosition(V(0, 0, 0))).multiplyScalar(.5).sub(rh.getWorldPosition(V(0, 0, 0))).applyQuaternion(rh.getWorldQuaternion(Qx()).invert()) : V(0, .06, .02); }
        const f = 1 - ss(u, .27, .64), push = AC.k === 'wear' ? bump(u, .9, .97, 1.08, 1.25) : 0, fl = .004 * (AC.k === 'wear' ? 1 - ss(u, .9, .98) : 0);
        o.ws = BODY.glasses / SHELF.glasses; o.wq.copy(hq).multiply(rx(.16 * f + .05 * (fl / .004) * (1 - f))); o.wp.copy(hd(EYE.x, EYE.y - .002 - fl - .012 * f, EYE.z + GZF + .17 * f));
        const tem = s => hold(mp(o, s * .1145, .0125, -.03), hq4(s, hr(-s * .28, .84, -.46), hr(-s * .9, -.2, -.35)), HP0.pinO[s < 0 ? 'right' : 'left'], HP0.pin[s < 0 ? 'right' : 'left']);
        const br0 = hold(mp(o, 0, .016, .0065), hq4(-1, hr(.42, .86, -.28), hr(.12, -.1, -1)), HP0.ptO.right, HP0.pt.right), sd0 = hold(mp(o, -.1015, .026, .004), hq4(-1, hr(.5, .8, -.3), hr(.35, -.1, -.95)), HP0.ptO.right, HP0.pt.right);
        if (u < 9) { A.left = tem(1); W.left = 1 - ss(u, .68, 1.1); const m = ss(u, .68, .94); A.right = mixT(tem(-1), br0, m); A.right.p.add(hr(-.03, -.02, .05).multiplyScalar(Math.sin(Math.PI * m))); W.right = 1 - ss(u, 1.1, 1.6); }
        else { A.right = sd0; W.right = ss(sw, 0, .28) * (1 - ss(sw, .62, 1.15)); } }
      else if (sh === 'phones') { const f = 1 - ss(u, .28, .7), sx = 1 + .13 * (1 - ss(u, .6, .74)) * (u < 9 ? 1 : 0); o.ws = BODY.phones / SHELF.phones; o.sx = sx; o.wq.copy(hq).multiply(rx(-.1 * f)); o.wp.copy(hd(0, .116 + .2 * f - .003 * bump(u, .7, .78, .84, 1), -.005 + .03 * f));
        const cup = s => { const p = mp(o, s * .16 * sx, -.006, .004), sd = s < 0 ? 'right' : 'left'; return hold(p, hq4(s, hr(0, .9, -.42), hr(-s, 0, 0)), V(SGN[sd] * .066, -.0165, 0), HP0.cup[sd]); };
        if (u < 9) { A.right = cup(-1); A.left = cup(1); W.right = 1 - ss(u, .98, 1.5); W.left = 1 - ss(u, 1.06, 1.6); } else { if (sw < .05 || !AC.hs) AC.hs = hr(0, 0, 1).x > .12 ? -1 : 1; const n = AC.hs < 0 ? 'right' : 'left'; A[n] = cup(AC.hs); W[n] = ss(sw, 0, .28) * (1 - ss(sw, .95, 1.5)); } }
      else if (sh === 'hat') { const f = 1 - ss(u, .28, .68), pat = AC.k === 'wear' ? bump(u, .9, .98, 1.12, 1.3) : 0, nud = sw < 9 ? bump(sw, .26, .4, .6, .85) : 0, set = u < 9 ? .009 * (1 - ss(u, .9, .98)) : 0; o.ws = BODY.hat / SHELF.hat; o.wq.copy(hq).multiply(rx(-.3 * f - .05 * nud)).multiply(WEAR.hat.r); o.wp.copy(hd(0, .13 + .19 * f + set - .002 * pat, -.015 + .03 * f));
        const bm = s => { const sd = s < 0 ? 'right' : 'left'; return hold(brimAt(o, s < 0 ? 1.45 : -1.45), hq4(s, hr(-s * .3, .9, -.3), hr(-s * .9, -.1, -.4)), HP0.pinO[sd], HP0.pin[sd]); };
        const top = hold(mp(o, .035, .0655, -.01), hq4(-1, hr(.82, .36, .1), hr(.36, -.92, 0)), V(-.085, -.014, 0), HP0.flat.right), fr = hold(brimAt(o, 2.0), hq4(-1, hr(.3, .88, -.32), hr(.8, -.05, -.6)), HP0.pinO.right, HP0.pin.right);
        if (u < 9) { A.left = bm(1); W.left = 1 - ss(u, .7, 1.15); const m = ss(u, .68, .95); A.right = mixT(bm(-1), top, m); A.right.p.add(hr(-.04, .035, .02).multiplyScalar(Math.sin(Math.PI * m))); W.right = 1 - ss(u, 1.14, 1.7); }
        else { A.right = fr; W.right = ss(sw, 0, .28) * (1 - ss(sw, .7, 1.25)); } }
      else if (sh === 'dial') { const nk = nb('neck'), uc = nb('upperChest') || nb('chest'); nk.updateWorldMatrix(true, false); uc.updateWorldMatrix(true, false); const Np = nk.getWorldPosition(V(0, 0, 0)), Qc = uc.getWorldQuaternion(Qx()), cf = (x, y, z) => V(x, y, z).applyQuaternion(Qc).add(Np), c = o.g.children[0]; CO.Np = Np; CO.Qc = Qc; o.ws = BODY.dial / .26 / c.scale.x;
        const t0 = AC.k === 'wear' ? WT.dial : SWT; if (!off && (AC.k === 'wear' || AC.k === 'sw') && AC.t >= t0 && !TR && mode) { TR = turnPlan(modeAng(mode), AC.k === 'wear'); TR.t0 = AC.t; AC.t1 = AC.t + TR.T; }
        const tt = TR ? AC.t - TR.t0 : 0, tr = TR ? turnAt(TR, tt) : { a: BEZ, ph: 0, out: 0, P: 0 }, te = TR ? TR.t0 + TR.T : 9; if (!TR) { const d = modeAng(mode || t.m[0]) - BEZ, n = Math.min(3, Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 3 + .01)))); tr.ph = -d / n * .5; }
        else if (!TR.end) { BEZ = tr.a; AC.P = Math.max(AC.P, tr.P * .72); const st = Math.PI / 24; if (Math.floor(TR.last / st + .5) !== Math.floor(BEZ / st + .5) && tr.P < .97) click(false, .8 + .4 * Math.random()); TR.last = BEZ; if (tt >= TR.T) { TR.end = true; BEZ = TR.a + TR.d; click(true); } }
        const lf = off || AC.k === '' ? 0 : AC.k === 'wear' ? ss(AC.t, .76, .95) * (1 - ss(AC.t, te + .14, te + .6)) : ss(AC.t, .14, .3) * (1 - ss(AC.t, te + .12, te + .58)), dn = u < 9 ? ss(u, .28, .68) : 1;
        const hang = cf(0, -.287, .172), lift = cf(-.004, -.2, .245), up0 = cf(0, -.03, .27), ce = up0.lerp(hang, dn).lerp(lift, lf), N = V(0, .42 * lf + .02, 1).applyQuaternion(Qc).normalize();
        if (!DS) DS = { p: ce.clone(), v: V(0, 0, 0) }; { const a = ce.clone().sub(DS.p).multiplyScalar(260).addScaledVector(DS.v, -19), h = Math.min(dt, .03); DS.v.addScaledVector(a, h); DS.p.addScaledVector(DS.v, h); const lag = DS.p.clone().sub(ce); lag.y = 0; lag.z = Math.max(0, lag.z); if (lag.length() > .03) lag.setLength(.03); ce.addScaledVector(lag, 1 - Math.max(lf, 1 - dn)); o.sway = -lag.x * 4 * (1 - lf); }
        o.wq.copy(hq4(1, V(1, 0, 0).applyQuaternion(Qc), N.clone().negate().cross(V(1, 0, 0).applyQuaternion(Qc)).negate())); { const X = V(1, 0, 0).applyQuaternion(Qc).addScaledVector(N, 0); X.addScaledVector(N, -X.dot(N)).normalize(); const Y = N.clone().cross(X); o.wq.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, N)).multiply(q.setFromAxisAngle(V(0, 0, 1), o.sway || 0)); } o.wp.copy(ce).sub(c.position.clone().multiplyScalar(o.ws).applyQuaternion(o.wq));
        CO.H = THREE.MathUtils.lerp(.36, .035, dn); CO.m = u < 9 ? ss(u, .6, .8) : 1; CO.sd = 0;
        const s0 = c.scale.x * o.ws, X = V(1, 0, 0).applyQuaternion(o.wq), Y = V(0, 1, 0).applyQuaternion(o.wq), cs = s => { const sd = s < 0 ? 'right' : 'left', r = .156 * (1 - .35 * CO.m); return hold(cf(s * r, CO.H - .004, .035), hq4(s, V(-s * .25, .9, -.3).applyQuaternion(Qc), V(-s, 0, -.1).applyQuaternion(Qc)), HP0.pinO[sd], HP0.pin[sd]); };
        const Qs = hq4(-1, V(.5, .82, -.12).applyQuaternion(Qc), N), sup = { p: ce.clone().sub(HP0.dP.clone().multiplyScalar(VS()).applyQuaternion(Qs)).addScaledVector(Y, -.02), Q: Qs, f: HP0.dial }, ph = .72 + tr.ph, e = X.clone().multiplyScalar(Math.cos(ph)).addScaledVector(Y, Math.sin(ph)), QL = hq4(1, N.clone().addScaledVector(e, -.35), e.clone().negate().addScaledVector(N, -.35)), gp = hold(ce.clone().addScaledVector(e, .1335 * s0 - .0055 + .014 * tr.out).addScaledVector(N, .004 * s0), QL, HP0.mD, HP0.pinD);
        if (u < 9) { const m = ss(u, .68, .93); A.right = mixT(cs(-1), sup, m); A.left = mixT(cs(1), gp, m); const b = Math.sin(Math.PI * m); A.right.p.add(V(-.05 * b, 0, .05 * b)); A.left.p.add(V(.05 * b, 0, .05 * b)); W.left = 1 - ss(u, te + .1, te + .55); W.right = 1 - ss(u, te + .3, te + .85); if (!TR) W.left = W.right = 1; }
        else if (AC.k === 'sw') { A.right = sup; A.left = gp; W.right = ss(sw, 0, .24) * (TR ? 1 - ss(sw, te + .3, te + .85) : 1); W.left = ss(sw, 0, .28) * (TR ? 1 - ss(sw, te + .1, te + .55) : 1); } }
      else if (sh === 'lantern') { o.ws = BODY.lantern / SHELF.lantern; const id = mode && mode.id, V1 = { oldmap: [-.15, -.21, .27], strata: [-.15, -.36, .24], civil: [-.21, .06, .27] }, mid = V(-.05, -.012, .2), vw = V(...(V1[id] || [-.15, -.2, .27])), on = AC.k === 'wear' ? ss(u, .95, 1.75) : 1; if (off) vw.copy(mid);
        LT.to = off ? mid : AC.k === 'wear' ? mid.lerp(vw, on) : sw < .42 ? mid : vw.clone(); (LT.p ||= LT.to.clone()); if (AC.k === 'wear' && u < .1) LT.p.copy(LT.to); LT.p.add(LT.to.clone().sub(LT.p).multiplyScalar(1 - Math.exp(-dt * (sw < .42 ? 9 : 5))).clampLength(0, RM ? 9 : .85 * dt));
        const RQ1 = hq4(-1, V(.16, -.2, 1), V(0, -1, -.2)), up = { p: at(LT.p.x, LT.p.y, LT.p.z), Q: RQ1, f: u < 9 && !off ? mixF(HP0.open.right, HP0.lan, ss(u, .2, .38)) : HP0.lan }; A.right = up; W.right = 1;
        /* つまみ：左手の親指と人さし指で一段ひねる。ひねり終えたこまで灯がともる・色と輪が変わる */
        const L0 = lanPose(o, MV.right.on && AC.k !== 'off' ? MV.right.p : up.p, up.Q), kp = mp({ ...o, wp: L0.p, wq: L0.q }, .06, -.104, 0), on1 = AC.k === 'wear' ? AC.t : off ? -1 : sw, t0 = AC.k === 'wear' ? WT.lantern : SWT, tw = off ? 1 - ss(AC.t, .06, .2) : ss(on1, t0 - .14, t0 + .02); LT.tw = off ? tw : AC.k === 'wear' ? tw : 1 + tw; const rl = (tw - .5) * .8, X = V(1, 0, 0).applyQuaternion(L0.q), fi = V(-.62, .42, .5).applyQuaternion(Qx().setFromAxisAngle(X, -rl)), pa = V(-.1, -.72, -.5).applyQuaternion(Qx().setFromAxisAngle(X, -rl));
        A.left = hold(kp, hq4(1, fi, pa), HP0.pinO.left, HP0.pin.left); W.left = off ? 1 - ss(AC.t, .22, .5) : AC.k === 'wear' ? ss(u, .34, .64) * (1 - ss(u, .98, 1.5)) : sw < 9 ? ss(sw, 0, .17) * (1 - ss(sw, .46, 1)) : 0; }
      else if (sh === 'scoop') { const dip = AC.k === 'wear' ? bump(u, .36, .56, .62, 1) : sw < 9 ? bump(sw, .06, .3, .36, .8) : 0, up = { p: at(-.1, -.3 - .035 * dip, .2 + .03 * dip), Q: hq4(-1, V(.1, -.94, .3 + .25 * dip), V(-.14, -.28, -.95)), f: HP0.rod }; if (u < 9) up.f = mixF(HP0.open.right, HP0.rod, off ? 1 : ss(u, .16, .34));
        A.right = up; W.right = 1; A.left = { p: at(.2, -.39, .05), Q: hq4(1, V(.12, -1, .2), V(-.9, 0, -.35)), f: HP0.read.left }; W.left = .95; HP0.sQ ||= (() => { const y = HP0.sA.clone().negate(), z = V(0, 1, 0).addScaledVector(y, -y.y).normalize(); return Qx().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); })(); o.ws = BODY.scoop / (SHELF.scoop || .44); }
      else if (sh === 'glove') { const m3 = (v, s) => V(-s * v[0], v[1], v[2]), G0 = [.45, .85, .25], G1 = [.6, -.3, -.75], L = .125, isT = SC && SC.g === 'touch' || (!SC && mode && mode.g === 'touch');
        const pres = s => ({ p: at(s * .075, -.2, .21), Q: hq4(s, m3(G0, s), m3(G1, s)), f: HP0.open[s < 0 ? 'right' : 'left'] }); /* s：-1 右・1 左 */
        const pull = (s, sl) => { const b = pres(-s), d = m3(G0, -s).normalize(), dl = V(-s * .85, .45, 0).normalize(), sd = s < 0 ? 'right' : 'left'; return hold(b.p.clone().addScaledVector(d, sl + .004).addScaledVector(dl, -.03), hq4(s, dl, d), HP0.pinO[sd], HP0.pin[sd]); };
        const rdQ = hq4(-1, V(.72, .1, .66), V(.12, -.96, .22)), str = RM ? 0 : Math.sin(wt * 1.5) * .016, tk = SC && SC.id || mode && mode.id, rd = tk === 'bark' ? { p: at(-.36, -.04 + str * 1.6, .16), Q: hq4(-1, V(-.42, .84, .12), V(-.62, -.1, -.78)), f: HP0.read.right } : tk === 'moss' ? { p: at(-.31 + str, -.32, .2), Q: hq4(-1, V(-.72, -.42, .3), V(-.2, -.95, .1)), f: HP0.read.right } : { p: at(-.27 + str, -.25, .26), Q: hq4(-1, V(-.5, -.3, .8), V(-.1, -.95, -.25)), f: HP0.read.right }, pal = { p: at(-.17, -.07, .25), Q: hq4(-1, V(.05, 1, -.05), V(.1, .02, 1)), f: HP0.open.right }, sho = { p: at(-.1, -.2, .23), Q: hq4(-1, V(.82, .2, .5), V(.1, -.93, -.3)), f: HP0.flat.right }, use = isT ? rd : pal;
        const bk = r => { const n = V(0, 1, 0).applyQuaternion(r.Q), w = V(-.052, .0185, .002).applyQuaternion(r.Q).add(r.p); return hold(w, hq4(1, V(-.86, -.28, .05).addScaledVector(n, -.25), n.clone().negate()), V(.112, -.012, 0), HP0.flat.left); };
        const g = AC.k === 'wear' ? AC.t : 9;
        if (off) { const e = L * ss(AC.t, .14, .4); GL.right.s = GL.left.s = e; A.right = pres(-1); A.left = pull(1, e); W.right = W.left = 1; GL.right.on = AC.t < .4; GL.left.on = AC.t < .2; }
        else if (g < 9) { GL.right.s = L * (1 - ss(g, .28, .58)); GL.left.s = L * (1 - ss(g, .72, 1.0)); GL.right.on = g >= .28; GL.left.on = g >= .72; const a = ss(g, .58, .74), b = ss(g, 1.0, 1.12), cl = bump(g, 1.02, 1.12, 1.14, 1.24), d = ss(g, 1.16, 1.34), e = ss(g, 1.5, 1.95), r2 = { ...pres(-1), f: mixF(HP0.open.right, HP0.close.right, cl * .7) }, l2 = { ...pres(1), f: mixF(HP0.open.left, HP0.close.left, cl * .7) };
          A.right = mixT(mixT(mixT(mixT(pres(-1), pull(-1, GL.left.s), a), r2, b), sho, d), use, e); A.left = mixT(mixT(mixT(pull(1, GL.right.s), pres(1), a), l2, b), bk(sho), d); W.right = 1; W.left = 1 - ss(g, 1.46, 1.95); }
        else { GL.right.s = GL.left.s = 0; GL.right.on = GL.left.on = true; const k = 0; A.right = mixT(use, sho, k); W.right = 1; A.left = bk(A.right); W.left = sw < 9 ? ss(sw, 0, .28) * (1 - ss(sw, .46, .95)) : 0; } }
      if (AC.k === 'sw' && sh !== 'dial' && sh !== 'lantern') { const i = Math.max(0, t.m.indexOf(mode)), N = AN[i] || at(.3, 0, .2), k = bump(sw, SWT - .07, SWT, SWT + .06, SWT + .2), d = V(.8, .22, .5).normalize(), nP = N.clone().addScaledVector(d, -.016 + .02 * k); if (sh === 'glasses' || sh === 'hat' || sh === 'phones') W.right = 0;
        A.left = hold(nP, hq4(1, d, V(.1, -.95, .25)), HP0.ptO.left, HP0.pt.left); W.left = ss(sw, 0, .27) * (1 - ss(sw, .5, 1.05)); }
      /* 知ったから変わる、小さな行動（手）：景色が届いたあとに一度だけ */
      const act1 = !RM && AC.em === 2 && RX.on && HAND[SC && (HAND[SC.id] ? SC.id : SC.g)]; if (act1 && AC.ra < 5) { AC.ra += dt; const e = AC.ra, h = act1({ at, hr, hp, hd, e }); if (h && e > h.t0) { const w = ss(e, h.t0, h.t0 + .9) * (1 - ss(e, h.t1 + .4, h.t1 + 1.4)); if (w > (W[h.sd] || 0)) { A[h.sd] = h.T; W[h.sd] = w; } } }
      if (fp0 && AC.bt < .2) { const b = ss(AC.bt, 0, .2); o.wp.copy(fp0.p.clone().lerp(o.wp, b)); o.wq.copy(fp0.q.clone().slerp(o.wq, b)); } }
    if (!T1 || AC.s !== 'glove') GL.right.on = GL.left.on = false;
    if (BEZ === null) BEZ = modeAng(T.find(x => x.id === 'clock').m[0]) + Math.PI * .5; else if (!(T1 && AC.s === 'dial') && tools.clock && tools.clock.k < .05) BEZ += (modeAng(T.find(x => x.id === 'clock').m[0]) + Math.PI * .5 - BEZ) * Math.min(1, dt * 3);
    /* 触れた合図 */
    if (T1 && !AC.done) { const w = off ? .2 : AC.k === 'wear' ? WT[AC.s] : SWT; if (off ? AC.t >= w : AC.s === 'dial' ? !!TR : AC.t >= w) show(!off); }
    /* 景色は触れた所から 約 1 秒で移る（ダイヤルは回す間に進み、止めたあと 0.6 秒で落ち着く） */ AC.pt += dt; if (AC.P < 1 && !(AC.s === 'dial' && TR && !TR.end)) AC.P = Math.min(1, AC.P + dt / (AC.s === 'dial' && SC ? 1.1 : 1));
    /* 手は、いまの場所から体の前を通って届く（横へ振り回さない）。w＝0 で何もしていない姿勢、1 で目標 */
    if (AC.k === 'off') for (const sd of HN) if (A[sd]) W[sd] = 1;
    /* 帰りは急がない：どこからでも 1 秒ほどかけて下ろす（毎秒およそ 1 m まで） */
    if (!RM) for (const sd of HN) { const p = LF1[sd] || 0; if (AC.k === 'off') W[sd] *= ss(AC.t, -.1, .12); if (AC.k === 'wear') { const d = AC.dl && AC.dl[0] === sd ? AC.dl[1] : 0; W[sd] *= ss(AC.t, d, .28 + d); } if (AC.k === 'off' && AC.t > .42) W[sd] = Math.min(W[sd], 1 - ss(AC.t, .42, .88)); if (W[sd] < p) W[sd] = Math.max(W[sd], p - dt * (.3 + 1.35 * Math.sin(Math.PI * Math.min(1, p)))); if (A[sd]) LA[sd] = A[sd]; else if (W[sd] > .001 && LA[sd]) A[sd] = LA[sd]; LF1[sd] = W[sd]; }
    for (const sd of HN) { const n = nb(sd + 'Hand'); n.updateWorldMatrix(true, false); const base = n.getWorldPosition(V(0, 0, 0)), M = MV[sd], T = A[sd] || LA[sd], w0 = A[sd] ? Math.min(1, W[sd]) : 0; swing(sd, w0 - (LW[sd] || 0), dt);
      if (!T || (w0 < .001 && (!M.on || M.p.distanceTo(base) < .004))) { M.on = false; LW[sd] = 0; rest(sd, 1); continue; }
      const up = w0 >= (LW[sd] || 0) - 1e-4; LX[sd] = (LX[sd] ?? 1) + ((up ? 1 : 0) - (LX[sd] ?? 1)) * Math.min(1, dt * 12); const w = THREE.MathUtils.lerp(w0, 1 - Math.pow(1 - w0, 1.12), LX[sd]), b = Math.sin(Math.PI * w), v = AC.rv || .5, g = LX[sd], p = base.clone().lerp(T.p, w);
      /* 手は弧を描く（行きは上から、帰りは外から） */ p.z += b * (.05 + .03 * v); p.y += b * ((.015 + .02 * v) * g - .01 * (1 - g)); p.x += SGN[sd] * b * (.012 + .03 * v * (1 - g)); LW[sd] = w0;
      /* 手の速さの上限：毎秒およそ 1 m（顔の近くはその 7 割）。道具に触れているあいだは、道具と一緒に動く */
      if (!M.on) { M.p.copy(base); M.v.set(0, 0, 0); M.q.copy(p); M.on = true; } if (RM) M.p.copy(p); else { const h = Math.min(dt, .034), k = ss(w0, .9, .995), lim = M.p.y > 1.3 && Math.abs(M.p.x - AX) < .3 ? .75 : 1.05, d = p.clone().sub(M.p).multiplyScalar(13); if (d.length() > lim) d.setLength(lim); M.v.lerp(d, 1 - Math.exp(-h * 38)); if (w0 > .9 && M.T === AC.tool && M.k === AC.k) { const f = p.clone().sub(M.q); if (f.length() < .05) M.p.addScaledVector(f.clampLength(0, .9 * h), k); } M.T = AC.tool; M.k = AC.k; M.p.addScaledVector(M.v, h); M.q.copy(p); }
      arm(sd, M.p, T.Q, ss(w, 0, .75), T.f, ss(w, .06, .92), ss(w, .3, .985)); rest(sd, 1 - w0); }
    if (T1 && A.right) { GZ.position.copy(A.right.p); if (A.left) GZ.position.lerp(A.left.p, .5); }
    /* 空いている手は、体を傾けても服の前にとどまる */
    if (AC.s === 'lantern' && T1) { const H = nb('hips').getWorldPosition(V(0, 0, 0)), need = v => Math.abs(v.x - H.x) < .17 ? H.z + .12 + .24 * Math.max(0, .9 - v.y) - v.z : -1; for (const sd of HN) { if (A[sd] && W[sd] > .98) continue; const n = nb(sd + 'Hand'), m = nb(sd + 'MiddleDistal'); n.updateWorldMatrix(true, true); const p = n.getWorldPosition(V(0, 0, 0)), d = Math.max(need(p), need(m.getWorldPosition(V(0, 0, 0)))); if (d > 0) { p.z += d; arm(sd, p, n.getWorldQuaternion(Qx()), 1, {}); } } }
    /* 直前の姿勢からつなぐ */
    const b = AC.bt < AC.bd ? ss(AC.bt, 0, AC.bd) : 1; for (const sd of HN) for (const k of ['UpperArm', 'LowerArm', 'Hand', 'ThumbMetacarpal', 'ThumbProximal', 'ThumbDistal', ...FN.flatMap(f => [f + 'Proximal', f + 'Intermediate', f + 'Distal'])]) { const n = nb(sd + k); if (!n) continue; if (b < 1 && Q0[sd + k] && k !== 'UpperArm' && k !== 'LowerArm') n.quaternion.copy(q.copy(Q0[sd + k]).slerp(n.quaternion, b)); (LQ[sd + k] ||= Qx()).copy(n.quaternion); }
    if (T1 && AC.s === 'lantern' && !AC.free) { const n = nb('rightHand'); n.updateWorldMatrix(true, false); const Q = n.getWorldQuaternion(Qx()), p = n.getWorldPosition(V(0, 0, 0)), h = Math.min(dt, .05); if (LT.lp && h > 0 && !RM) { const v = p.clone().sub(LT.lp).divideScalar(h); if (LT.lv) { const ac = v.clone().sub(LT.lv).divideScalar(h).clampLength(0, 9); LT.va += (-LT.a * 52 - LT.va * 4.2 + ac.z * 3.2 + Math.sin(wt * .9) * .25) * h; LT.vb += (-LT.b * 52 - LT.vb * 4.2 - ac.x * 3.2 + Math.sin(wt * .7 + 1) * .2) * h; LT.a = THREE.MathUtils.clamp(LT.a + LT.va * h, -.22, .22); LT.b = THREE.MathUtils.clamp(LT.b + LT.vb * h, -.2, .2); } LT.lv = v; } LT.lp = p.clone(); const L0 = lanPose(o, p, Q); o.wq.copy(L0.q); o.wp.copy(L0.p); }
    if (T1 && AC.s === 'scoop' && !AC.free) { const n = nb('rightHand'); n.updateWorldMatrix(true, false); const Q = n.getWorldQuaternion(Qx()); o.wq.copy(Q).multiply(HP0.sQ); o.wp.copy(HP0.sP).multiplyScalar(VS()).applyQuaternion(Q).add(n.getWorldPosition(V(0, 0, 0))).add(V(0, -.086, 0).applyQuaternion(o.wq)); } }
  /* 手袋の左右：浮かんでいる一組の片方ずつが手もとへ飛び、はめたら体に合わせた形に替わる */
  function gloveFrame(dt) { const o = tools.feel; if (!o) return; const pr = o.g.children[0].userData.pair; if (!pr) return; o.g.updateMatrixWorld(true);
    for (const sd of HN) { const G = GL[sd], h = pr[sd], s = SGN[sd]; h.userData.p0 ||= h.position.clone(); h.userData.q0 ||= h.quaternion.clone(); h.userData.s0 ||= h.scale.clone(); const on = AC.s === 'glove' && AC.tool && AC.k !== 'off'; const want = on ? 1 : 0, dl = AC.k === 'wear' && sd === 'left' ? .34 : 0; if (on) { G.k = AC.k === 'wear' ? Math.max(Math.min(G.k, 1 - 1e-3), ss(AC.t, dl, dl + (dl ? .36 : .28))) : 1; } else if (!G.on) G.k = Math.max(0, G.k - dt / .45); const k = G.k * G.k * (3 - 2 * G.k);
      if (k > 0) { const nh = nb(sd + 'Hand'); nh.updateWorldMatrix(true, false); const Q = nh.getWorldQuaternion(Qx()), p = V(s * (.062 + (on && AC.k === 'wear' ? .125 : .1)), -.002, 0).applyQuaternion(Q).add(nh.getWorldPosition(V(0, 0, 0))); G.q ||= Qx().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, s), V(s, 0, 0), V(0, 1, 0))); const Qw = Q.multiply(G.q), pm = h.parent.matrixWorld, pq = h.parent.getWorldQuaternion(Qx()).invert(), ps = h.parent.getWorldScale(V(0, 0, 0)).x; if (on || !G.wp) { G.wp = p; G.wq = Qw; } const lp = G.wp.clone().applyMatrix4(pm.clone().invert()), lq = pq.multiply(G.wq);
        h.position.copy(h.userData.p0).lerp(lp, k); h.position.z += Math.sin(Math.PI * k) * .05 / ps; h.quaternion.copy(h.userData.q0).slerp(lq, k); const sc = THREE.MathUtils.lerp(1, .76 / ps, k); h.scale.copy(h.userData.s0).multiplyScalar(sc); } else { h.position.copy(h.userData.p0); h.quaternion.copy(h.userData.q0); h.scale.copy(h.userData.s0); G.wp = null; }
      h.visible = !G.on && !(on && AC.k !== 'wear');
      const g = GLV && GLV[sd]; if (g) { const sk = g.parts.skin; for (const m of g.parts.deco || []) m.visible = G.on; if (sk) { sk.visible = G.on; sk.userData.sl.value.set(s * G.s, 0, 0).applyQuaternion(nb(sd + 'Hand').getWorldQuaternion(Qx())).applyQuaternion(sk.getWorldQuaternion(Qx()).invert()).divideScalar(sk.getWorldScale(tmp2).x); } const nh = nb(sd + 'Hand'), Q = nh.getWorldQuaternion(Qx()); for (const p of g.parts) { p.visible = G.on; const p0 = p.userData.p0 ||= p.position.clone(); p.position.copy(p0); if (G.on && G.s > .0005) p.position.add(V(s * G.s, 0, 0).applyQuaternion(Q).applyQuaternion(p.parent.getWorldQuaternion(Qx()).invert()).divideScalar(p.parent.getWorldScale(tmp2).x)); } } } }
  /* いま碧に届いているもの：見え方ごとに、場面の中に実際にある物と、その名（事実の値だけ）。手前から順 */
  const LV = [], LF = []; let OBk = null, OBl = null;
  const leafPick = n => { const P = leaves.userData.p, a = []; for (let i = 0; i < P.length; i++) { const v = LV[i]; if (!v || v.y < .75 || v.y > 2.1 || Math.abs(v.x - AX) < .42 || Math.abs(v.x - AX) > (NAR() ? .62 : 1.15) || (NAR() && v.x > AX)) continue; a.push([Math.abs(v.y - 1.5) + Math.abs(v.z - .2) * .4, i]); } a.sort((x, y) => x[0] - y[0]); return a.slice(0, n).map(x => x[1]); };
  /* 参道の写真の中の実物（木の幹・根もと・枝・石畳）の場所：写真の枠から画面の点を出し、場面の奥の点に直す。スクロールしても実物からずれない */
  const BP = () => NAR() ? { w: 800, h: 1600, b: [.8358, .5508], c: [.79, .385], sky: [.42, .30], st: [.74, .66] } : { w: 1440, h: 900, b: [.2200, .5931], c: [.20, .33], sky: [.40, .17], st: [.30, .675] };
  const bgPt = f => () => { const im = document.querySelector('.sd-stick .sd-poster'), B = BP(), [fx0, fy0] = f(B); let r = im && im.getBoundingClientRect(); if (!r || !r.width) r = { left: 0, top: 0, width: innerWidth, height: innerHeight }; const k = Math.max(r.width / B.w, r.height / B.h), X = r.left + (r.width - B.w * k) / 2 + fx0 * B.w * k, Y = r.top + (r.height - B.h * k) / 2 + fy0 * B.h * k, c = cv.getBoundingClientRect(), d = V((X - c.left) / c.width * 2 - 1, 1 - (Y - c.top) / c.height * 2, .5).unproject(cam).sub(cam.position).normalize(); return cam.position.clone().addScaledVector(d, (cam.position.z + 1.1) / Math.max(.2, -d.z)); };
  const trunk = bgPt(B => [B.b[0], B.b[1] - .028]), root = bgPt(B => [B.b[0], B.b[1] - .002]), bough = bgPt(B => [B.c[0] + .05, B.c[1] + .02]), under = bgPt(B => [B.c[0] + .03, B.c[1] + .055]), skyP = bgPt(B => B.sky), stoneP = bgPt(B => B.st);
  const at0 = (x, y, z) => () => V(AX + x, y, z), crP = (g, dy, f) => () => CR[g] && CR[g].g ? CR[g].g.position.clone().add(V(0, dy, 0)) : f(), leafP = i => () => (LV[i] || V(AX + .6, 1.4, 0)).clone();
  function objs(m) { const key = m.id; if (OBk === key && OBl) return OBl; const L = leafPick(3), lf = (k, ja, en) => L[k] === undefined ? null : { p: leafP(L[k]), ja, en, leaf: L[k] }, nx = NAR() ? .72 : 1.5;
    const X = {leafsound:[lf(0,'高さ → 音','Height → pitch')],flight:[lf(0,'飛跡','Trajectory')],subsonic:[{p:stoneP,ja:'5 Hz',en:'5 Hz'}],sight: [{ p: crP('sight', 0, () => BEE.clone()), r: .05, ja: 'ミツバチ ×10', en: 'Honeybee ×10' }, lf(0, '赤は、暗い', 'Red goes dark'), NAR() ? null : { p: skyP, ja: '空の紫外', en: 'UV in the sky' }],
      dog: [{ r: .27, p: crP('dog', .3, at0(.5, .4, .6)), ja: '犬', en: 'Dog' }, lf(0, '赤も緑も、近い色', 'Red and green, alike')],
      pit: [{ p: at0(-.1, 1.12, -.1), ja: '体の熱', en: 'Body heat' }, { p: crP('pit', .06, at0(.6, .1, -.6)), ja: 'マムシ', en: 'Pit viper' }],
      hear: [{ r: .1, p: () => (bat.userData.real?.position || bat.position).clone(), ja: m.id === 'batsee' ? 'はね返る、こだま' : 'コウモリの声', en: m.id === 'batsee' ? 'The echo returns' : 'A bat’s call' }],
      time: [lf(0, m.id === 'time' ? '約 1/4 の速さ' : m.id === 'pigeon' ? '少しゆっくり' : m.id === 'human' ? 'いつもの速さ' : '速く過ぎる', m.id === 'time' ? 'About 1/4 speed' : m.id === 'pigeon' ? 'A little slower' : m.id === 'human' ? 'The usual speed' : 'Rushing past'), lf(1, '', ''), lf(2, '', '')],
      koyomi: [{ p: NAR() ? () => V(AX - .5, .74, .05) : () => V(AX + .42, 1.62, -1.7), ja: TOJI ? (NAR() ? '冬至まで ' : '今日 ── 冬至まで ') + TOJI + ' 日' : '今日は、冬至', en: TOJI ? (NAR() ? TOJI + (TOJI > 1 ? ' days' : ' day') + ' to solstice' : TOJI + (TOJI > 1 ? ' days' : ' day') + ' to December’s') : 'Today: the December solstice' }, { p: () => NAR() ? V(AX + .42, .5, .05) : (koy.userData.lab || V(AX, 0, .5)).clone(), get ja() { const U = koy.userData; return U.vis > .3 ? '太陽 ' + Math.round(U.alt * 180 / Math.PI) + '°・影は背の ' + U.L.toFixed(1) + ' 倍' : ''; }, get en() { const U = koy.userData; return U.vis > .3 ? 'Sun ' + Math.round(U.alt * 180 / Math.PI) + '°, shadow ' + U.L.toFixed(1) + '× height' : ''; } }, !NAR() && (Math.sin(LAM0 * Math.PI / 180) < .4 ? { p: () => V(AX + .42, 1.95, -1.7), ja: '夏至 約 78°', en: 'June solstice, about 78°' } : { p: () => V(AX + .42, 1.38, -1.7), ja: '冬至 約 31°', en: 'December solstice, about 31°' })],
      oldmap: [{ p: at0(NAR() ? -.24 : -.52, .03, NAR() ? .55 : .05), ja: '昔の道', en: 'The old road' }], strata: [{ p: at0(NAR() ? -nx : -.95, -.06, -.5), ja: '表土', en: 'Topsoil' }, { p: at0(NAR() ? -nx : -.95, -.4, -.5), ja: '下層土', en: 'Subsoil' }, { p: at0(NAR() ? -nx : -.95, -.75, -.5), ja: '礫', en: 'Gravel' }], civil: [{ p: () => civ.userData.ar[1].position.clone(), ja: '水は低い方へ', en: 'Water runs down' }, { p: at0(NAR() ? -.65 : -.95, .1, -.4), ja: '高さ 5 cm ごと', en: 'Every 5 cm of height' }],
      language: [{ p: at0(-.1, 1.22, -.05), d: 46, ja: '碧', en: 'Aoi' }, lf(0, '葉', 'Leaf')], gardener: [{ p: bough, ja: '切る枝', en: 'Branch to cut' }, { p: at0(NAR() ? -.6 : -1.3, .08, -.3), ja: '刈る高さ', en: 'Mowing height' }], entom: [{ p: trunk, ja: '虫の通り道', en: 'Insect trail' }, { p: under, ja: '葉の裏', en: 'Under the leaves' }], child: [{ p: at0(NAR() ? -.6 : -1.4, 1.0, -.35), ja: '目の高さ', en: 'Eye level' }, lf(1, 'つかめそう', 'Almost in reach')],
      touch: [{ p: m.id === 'bark' ? trunk : m.id === 'moss' ? root : stoneP, d: NAR() ? -38 : 0, tx: m.id, ja: m.id === 'bark' ? '幹の、縦の割れ目' : m.id === 'moss' ? '根もとの、苔' : '石畳の、ざらざら', en: m.id === 'bark' ? 'Furrows in the bark' : m.id === 'moss' ? 'Moss at the roots' : 'Rough paving stone' }], magnet: [{ p: () => V(NAR() ? -.5 : -.95, .05, 1.3).applyAxisAngle(V(0, 1, 0), mag.rotation.y), ja: '磁石の北', en: 'Magnetic north' }, { p: at0(-.62, .8, .2), ja: '約 49° で、沈む', en: 'Dipping about 49°' }] };
    OBk = key; OBl = (X[m.id] || X[m.g] || []).filter(Boolean); return OBl; }
  const seen = p => { const v = p.clone().project(cam), H = wrap.clientHeight, y = (-v.y * .5 + .5) * VH - EX; return Math.abs(v.x) < .97 && y > 0 && y < H; };
  /* 道具の型：lean 身を乗り出す・side 対象からよけて場所をゆずる・tilt 首を寄せる・pace 間 */
  const STY = { sight: { lean: .05, side: .1 }, dog: { lean: .15 }, pit: { lean: -.06, side: .06 }, hear: { tilt: .16, hush: 1, pace: 1.3 }, time: { pace: 1.5, lean: -.02 }, gecko: { pace: .8 }, koyomi: { lean: -.05 }, oldmap: { lean: .12, side: .05 }, strata: { lean: .15, pace: 1.2 }, civil: { lean: .12 }, language: { pace: .9 }, gardener: { tilt: .1, pace: 1.3 }, entom: { lean: .12 }, child: { lean: -.06, pace: .65 }, touch: { lean: .06, pace: 1.3 }, magnet: { pace: 1.1 } };
  /* 手：落ち葉を手のひらに受ける／熱のある自分の手を見る／日ざしに手をかざす／高い葉へ手を伸ばす／枝ぶりを指でなぞる */
  const HAND = { time: () => null, gecko: () => null, dog: ({ at }) => ({ sd: 'right', t0: .2, t1: 2.1, T: { p: at(-.27, -.36, .2), Q: hq4(-1, V(-.6, -.55, .5), V(-.2, .5, .5)), f: HP0.read.right } }), entom: ({ at, e }) => ({ sd: 'right', t0: .2, t1: 1.9, T: { p: at(-.27, .02 + .02 * Math.sin(e * 3), .2), Q: hq4(-1, V(-.75, .55, .2), V(-.3, -.5, -.8)), f: HP0.pt.right } }), pit: ({ at }) => ({ sd: 'left', t0: .1, t1: 1.7, T: { p: at(.1, -.13, .27), Q: hq4(1, V(-.25, .95, .1), V(-.1, .1, -1)), f: HP0.read.left } }), koyomi: ({ hd, hr }) => ({ sd: 'right', t0: .1, t1: 2, T: { p: hd(-.15, .06, .1), Q: hq4(-1, hr(.95, .25, .12), hr(.1, -.9, -.2)), f: HP0.flat.right } }), child: ({ at, e }) => ({ sd: 'left', t0: .35, t1: 1.8, T: { p: at(.2, .2 + .03 * Math.sin(e * 5), .26), Q: hq4(1, V(.15, .95, .3), V(.1, -.2, 1)), f: HP0.open.left } }), gardener: ({ at, e }) => ({ sd: 'right', t0: .2, t1: 2, T: { p: at(-.3, .1 - .12 * ss(e, .7, 1.8), .24), Q: hq4(-1, V(-.7, .5, .4), V(.1, -.8, .3)), f: HP0.pt.right } }) };
  const WEAR = { glasses: { b: 'head', o: [0, .065, .09], w: .17 }, phones: { b: 'head', o: [0, .085, -.005], w: .33 }, hat: { b: 'head', o: [0, .155, -.015], w: .46, r: qe(0, Math.PI, 0) }, dial: { b: 'rightHand', b2: 'rightLowerArm', t: .28, o: [0, .015, .045], w: .08, W: 1 }, glove: { b: 'rightHand', o: [0, 0, 0], w: .14, W: 1 }, lantern: { b: 'rightHand', o: [0, -.1, .03], w: .28, W: 1 }, scoop: { b: 'rightHand', o: [0, -.02, .03], w: .29, W: 1, r: qe(0, 0, 0) } };
  const wq = new THREE.Quaternion(), wq2 = new THREE.Quaternion();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sc3 = new THREE.Vector3(), pv = new THREE.Vector3();
  const LOOK = { dog: () => tmp2.set(1.2, .6, -.6).clone(), pit: () => stones[1], gardener: () => tmp2.set(1.4, .6, .1).clone(), entom: () => tmp2.set(1.4, 1.3, -.4).clone(), child: () => tmp2.set(-1.6, 1.3, 0).clone(), sight: () => BEE, hear: () => bat, time: () => tmp2.set(.6, 1.6, 0).clone(), koyomi: () => koy.userData.top, oldmap: () => tmp2.set(-1, 1.2, -1.5).clone(), strata: () => tmp2.set(.95, 1.2, .25).clone(), civil: () => tmp2.set(1.2, 1.2, .3).clone(), language: () => tmp2.set(.5, 1.36, 1.6).clone(), role: () => tmp2.set(1, 1.3, 1).clone(), touch: () => tmp2.set(-.75, 1.2, 1.2).clone(), magnet: () => tmp2.set(0, 1.2, -1.3).clone() };
  /* 12-10 本人「色の変化だけで表さない。生き物の 3D と、その生き物がどんな環世界にいるかをグラフィックで」：森（x/02）の生き物の 3D を、その環世界の印と一緒に出す。
     ミツバチ＝花の紫外の模様（蜜標）と空の偏光の向き／犬＝二種類の色の細胞の感度の山／マムシ＝ピットが熱を受ける向き／コウモリ＝声の反響の広がり */
  const CR = {}, PRE = {}; let CRmod = null, CRW = 0;
  function preAll() { const hid = []; try { S.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } }); const p = R.compileAsync ? R.compileAsync(S, cam) : R.compile(S, cam); p && p.catch && p.catch(() => { }); } catch (e) { } finally { for (const o of hid) o.visible = false; } } /* 失敗しても見え方は必ず元に戻す */
  function preWarm() { (window.requestIdleCallback || (f => setTimeout(f, 400)))(() => { Object.keys(CRDEF).forEach(creature); (CRmod || Promise.resolve()).then(() => setTimeout(() => { preAll(); CRW = 4; }, 60), () => preAll()); }, { timeout: 1500 }); }
  /* 出典（12-10 確かめ）：ミツバチの受容体の山 344/436/544 nm＝Peitsch et al. 1992, J Comp Physiol A 170:23–40／花の紫外の的（中心が吸い先が返す）＝Koski & Ashman 2015, Nature Plants 1:14007（1 種の例）／サバンナ 80 種のうち約 3 割に紫外の模様＝Front Plant Sci 2021, 12:618028／偏光＝背側の縁の紫外受容体（Labhart & Meyer 1999, Microsc Res Tech 47:368）／犬 429/555 nm＝Neitz, Geist & Jacobs 1989, Vis Neurosci 3:119（いずれも 12-10 に要旨と引用で確かめ）*/
  function frameAnimal(p,span){
    if(cur?.id==='see'){
      const w=wrap.clientWidth,h=wrap.clientHeight;
      const step=2*(cam.position.z-p.z)*Math.tan(cam.fov*Math.PI/360)/h;
      const x=NAR()?.821:.742;
      p.x=AX+((x-.5)*w+cam.view.offsetX)*step;
      if(span<.5)p.y=.14+.04*Math.sin(wt*1.4);
      return;
    }

  }
  const CRDEF = { sight: { k: 'bee', L: .013 * 10, pos: [.62, 1.02, 1.55] }, dog: { k: 'dog', L: .62, pos: NAR() ? [-.78, 0, -.05] : [-1.25, 0, -.2] }, pit: { k: 'pit', L: .62, pos: NAR() ? [-.7, .01, -.1] : [-1.15, .01, -.1] }, hear: { k: 'bat', L: .25 } };
  function creature(g) { const d = CRDEF[g]; if (!d || CR[g]) return CR[g]; CR[g] = { g: null, d, k: 0 };
    (CRmod ||= import(U('../x/02/creatures.js'))).then(M => { const mk = { bee: M.makeBee, dog: M.makeDog, pit: M.makeMamushi, bat: M.makeBat }[d.k]; const c = mk(); const host = new THREE.Group(); host.add(c); host.visible = false;
      const fit = () => { c.scale.setScalar(1); c.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(c), sz = b.getSize(new THREE.Vector3()), L = Math.max(sz.x, sz.z, .0001); c.scale.setScalar(d.L / L); };
      if (d.k === 'dog') c.scale.setScalar(.95); else if (d.k === 'pit') c.scale.setScalar(.8); else fit(); /* 犬・マムシは取りこんだ 3D（メートルの実寸の器）。骨つきの形は箱で測れないので、森と同じ倍率で */ if (d.pos) host.position.set(d.pos[0], d.pos[1] || gy(d.pos[0], d.pos[2]), d.pos[2]);
      if (d.k === 'dog') host.rotation.y = -1.12; if (d.k === 'pit') host.rotation.y = 1.9; if (d.k === 'bee') host.rotation.y = 1.2;
      S.add(host); CR[g].g = host; CR[g].c = c; if (d.k === 'bat') { bat.visible = false; bat.userData.real = host; } }).catch(e => console.warn('生き物の 3D', e?.message ?? e)); return CR[g]; }
  /* 環世界の印（細い線。物理空間＝参道、情報空間＝数値と記録の札、認知空間＝その生き物の受けとり方の線） */
  let UM = null;
  function umBuild() { UM = {}; const lm = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
    /* 蜂：印は花びらそのもの（根もとが紫外を返さない）に出る。線は描かない */
    UM.bee = new THREE.Group(); UM.bee.userData.m = []; S.add(UM.bee);
  }
  function umFrame() { if (!UM) umBuild(); const sh = (g, a) => { const u = UM[g]; u.visible = a > .01; u.userData.m.forEach(m => m.opacity = a * .75); };
    
    if (CRW > 0) CRW--; for (const g in CR) { const o = CR[g]; if (!o.g) continue; const a = Math.max(fx[g] || 0, (PRE[g] || 0) * (g === 'sight' ? .1 : 1)); o.g.visible = a > .01 || CRW > 0; o.g.scale.setScalar(Math.max(.001, a)); /* CRW：押す前に 1 mm の大きさで数こま描き、初めて出すときの準備を済ませる（見えない） */
      if (o.g.visible) {
        if(g==='dog'&&o.c.userData.ready&&!o.c.userData.finish42){
          o.c.traverse(q=>{if(q.isMesh&&q.material?.map){q.material.map.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());q.material.map.needsUpdate=true;q.material.roughness=.91;q.material.metalness=0}});
          o.c.userData.finish42=true;
        }
        if(g==='dog'||g==='pit'){
          o.g.position.x=o.d.pos[0];
          frameAnimal(o.g.position,g==='pit'?.93:.65);
          if(cur?.id==='see'){
            const w=wrap.clientWidth,h=wrap.clientHeight, dog=g==='dog';
            const room=Math.min(w*(NAR()?.285:.155),h*.235);
            const perPixel=2*(cam.position.z-o.g.position.z)*Math.tan(cam.fov*Math.PI/360)/h;
            o.g.position.x=AX+((NAR()?.321:.242)*w+cam.view.offsetX)*perPixel;
            o.g.scale.multiplyScalar(dog?Math.min(1.3,room*perPixel*1.08):Math.min(1.05,room*perPixel*.77));
          };
        }
        o.c.userData.animate?.(wt, o.d.k === 'bee' || o.d.k === 'bat'); if (o.d.k === 'bee') { o.g.position.set(BEE.x + Math.sin(wt * .7) * .03, BEE.y + Math.sin(wt * 1.3) * .015, BEE.z);frameAnimal(o.g.position,.25);o.g.scale.multiplyScalar(1.55); } if (o.d.k === 'bat') { o.g.position.copy(bat.position);o.g.scale.multiplyScalar(NAR()?1.15:1.26); o.g.rotation.y = -wt * .7 + Math.PI / 2; } } } }
  /* 12-10 本人「グローブは手に持たず、指の骨に沿って手にはめる」：指の骨ごとに筒を付けて骨と一緒に曲げる。指の背に水色の線のライト */
  let GLV = null, HAIR = null, glow = null; const clipP = new THREE.Plane();
  function handSkin(sd, mat) { const want = new Set(); let src = null; const rx = []; vrm.scene.traverse(o => { if (o.isSkinnedMesh && /Body/.test([].concat(o.material)[0].name || '') && /SKIN/i.test([].concat(o.material)[0].name || '')) src = o; }); if (!src) return null;
    vrm.humanoid.getRawBoneNode(sd + 'Hand').traverse(b => want.add(b)); const on = src.skeleton.bones.map(b => want.has(b)), g = src.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, ix = g.index, map = new Map(), p = [], n = [], si = [], sw = [], out = [];
    const ok = i => { let w = 0; for (let k = 0; k < 4; k++) if (on[SI.getComponent(i, k)]) w += SW.getComponent(i, k); return w > .45; }, add = i => { if (!map.has(i)) { map.set(i, p.length / 3); p.push(P.getX(i) + N.getX(i) * .0015, P.getY(i) + N.getY(i) * .0015, P.getZ(i) + N.getZ(i) * .0015); n.push(N.getX(i), N.getY(i), N.getZ(i)); for (let k = 0; k < 4; k++) { si.push(SI.getComponent(i, k)); sw.push(SW.getComponent(i, k)); } } return map.get(i); };
    for (let i = 0; i < (ix ? ix.count : P.count); i += 3) { const t = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); if (t.every(ok)) out.push(...t.map(add)); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); q.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); q.setIndex(out);
    const m = mat.clone(), U = { value: new THREE.Vector3() }; m.side = THREE.DoubleSide; m.onBeforeCompile = sh => { sh.uniforms.uSl = U; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uSl;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += uSl;'); }; m.customProgramCacheKey = () => 'glv';
    const k = new THREE.SkinnedMesh(q, m); k.frustumCulled = false; k.position.copy(src.position); k.quaternion.copy(src.quaternion); k.scale.copy(src.scale); src.parent.add(k); k.updateMatrixWorld(true); k.bind(src.skeleton, src.bindMatrix); k.visible = false; k.userData.sl = U; return k; }
  /* 12-15 本人「グローブで指先に水色の細い線を通して。手の甲もデザインして」：指の背から指先を回りこんで腹へ入る細い光の線（感じとる所）、甲では線が手首寄りの小さな輪に集まり、親指側の手首から小指側の付け根へ斜めに渡る縫い目（糸の目つき）で布を切り替える。
     線と縫い目は手袋の面に光線を当てて一点ずつ置き、当たった面の点と同じ骨の重みで動かす（どの向き・どの指の曲げでも面から浮かず、もぐらない） */
  function gloveDeco(sd, skm, side, B, tb) { const V3 = THREE.Vector3, g = skm.geometry, PA = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = PA.count, ID = g.index, bones = skm.skeleton.bones, BM = bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, skm.skeleton.boneInverses[i]));
    const mw = new THREE.Matrix4(), mt = new THREE.Matrix4(), mx = j => { const o = mw.elements; o.fill(0); for (let k = 0; k < 4; k++) { const w = SW.getComponent(j, k); if (!w) continue; const e = BM[SI.getComponent(j, k)].elements; for (let q = 0; q < 16; q++) o[q] += e[q] * w; } return mt.multiplyMatrices(mw, skm.bindMatrix); };
    const P = [], DB = []; for (let j = 0; j < N; j++) { P.push(new V3().fromBufferAttribute(PA, j).applyMatrix4(mx(j))); let bw = -1, bk = 0; for (let k = 0; k < 4; k++) { const w = SW.getComponent(j, k); if (w > bw) { bw = w; bk = SI.getComponent(j, k); } } DB.push(bones[bk]); }
    const TR = []; for (let i = 0; i < ID.count; i += 3) TR.push([ID.getX(i), ID.getX(i + 1), ID.getX(i + 2)]);
    const ray = new THREE.Ray(), hp = new V3(), BIG = .04;
    /* 面に当てる：o から d の向きに来て最初に当たる所と、その近くの面の点（重みを借りる） */
    const hit = (o, d, set) => { ray.origin.copy(o).addScaledVector(d, -BIG); ray.direction.copy(d); let best = 1e9, J = -1, X = null; for (const t of TR) { if (set && !(set.has(DB[t[0]]) || set.has(DB[t[1]]) || set.has(DB[t[2]]))) continue; const q = ray.intersectTriangle(P[t[0]], P[t[1]], P[t[2]], false, hp); if (!q) continue; const dd = q.distanceTo(ray.origin); if (dd < best) { best = dd; X = q.clone(); J = t.reduce((a, b) => P[a].distanceToSquared(q) <= P[b].distanceToSquared(q) ? a : b); } } return X ? [X, J] : null; };
    const W = b => b.getWorldPosition(new V3()), hb = B(sd + 'Hand'), O = W(hb), dH = W(B(sd + 'MiddleProximal')).sub(O), LH = dH.length(); dH.normalize(); const bH = new V3().crossVectors(dH, side).normalize(), sH = new V3().crossVectors(bH, dH).normalize();
    const lat = p => p.clone().sub(O).dot(sH), axl = p => p.clone().sub(O).dot(dH) / LH, LIFT = .00025;
    const HS = new Set([hb, ...['Index', 'Middle', 'Ring', 'Little'].map(f => B(sd + f + 'Proximal'))]);
    const onBack = (a, l, lift) => { const r = hit(O.clone().addScaledVector(dH, a * LH).addScaledVector(sH, l), bH.clone().negate(), HS); return r ? [r[0].addScaledVector(bH, lift), r[1]] : null; };
    const tbB = tb.map(B); if (!tbB.every(Boolean)) return null; const thumbS = Math.sign(lat(W(tbB[0]))) || 1;
    const lines = [], seams = [];
    /* 指：付け根から指の背の中ほどを通り、指先を回って腹へ少し入る一本の線 */
    const finger = (bs, lead) => { const ps = bs.map(W), FS = new Set(bs), pts = lead.slice();
      for (let i = 0; i < 3; i++) { const a = ps[i], d = (i < 2 ? ps[i + 1].clone() : ps[2].clone().add(ps[2].clone().sub(ps[1]))).sub(a), L0 = d.length(); d.normalize(); const b = bH.clone(); if (bs === tbB) b.addScaledVector(sH, .9 * thumbS); b.addScaledVector(d, -b.dot(d)).normalize(); const s = new V3().crossVectors(b, d).normalize(), SET = new Set([bs[i]]);
        const mid = c => { const hi = hit(c, s.clone().negate(), FS), lo = hit(c, s, FS); return hi && lo ? (hi[0].clone().sub(c).dot(s) + lo[0].clone().sub(c).dot(s)) / 2 : 0; };
        let Ls = L0; if (i === 2) { const e = hit(a.clone().addScaledVector(d, L0 * .5), d.clone().negate(), SET); Ls = e ? e[0].clone().sub(a).dot(d) : L0 * .8; }
        const n = i === 2 ? 4 : 6, t1 = i === 2 ? .5 : 1, m0 = mid(a.clone().addScaledVector(d, Ls * (i === 2 ? .35 : .5))); for (let k = (i ? 1 : 0); k <= n; k++) { const c = a.clone().addScaledVector(d, (.04 + (t1 - .04) * k / n) * Ls); c.addScaledVector(s, m0); const r = hit(c, b.clone().negate(), FS); if (r) pts.push([r[0].addScaledVector(b, LIFT), r[1]]); }
        if (i === 2) { /* 指先：背→先→腹へ、先の丸みに沿って回りこむ */ const c0 = a.clone().addScaledVector(d, Ls * .5); c0.addScaledVector(s, m0); const up = hit(c0, b.clone().negate(), SET), dn = hit(c0, b, SET); if (!up || !dn) break; const hu = up[0].clone().sub(c0).dot(b), hd = dn[0].clone().sub(c0).dot(b), R = (hu - hd) / 2, ctr = c0.clone().addScaledVector(b, (hu + hd) / 2).addScaledVector(d, Math.max(0, Ls * .5 - R));
          for (let k = 1; k <= 16; k++) { const th = Math.PI * .88 * k / 16, u = b.clone().multiplyScalar(Math.cos(th)).addScaledVector(d, Math.sin(th)), r = hit(ctr, u.clone().negate(), SET); if (r) pts.push([r[0].addScaledVector(u, LIFT), r[1]]); } } }
      if (pts.length > 3) lines.push(pts); };
    /* 甲：指の線は、手首寄りの小さな輪に集まる（腱の通り道に沿う向き） */
    const HUB = .52, RH = .0034, hub0 = onBack(HUB, 0, 0); if (!hub0) return null; const HL = lat(hub0[0]);
    const lead = K => { const out = [], ka = axl(K), kl = lat(K), ang = Math.atan2(kl - HL, (ka - HUB) * LH); for (let k = 0; k <= 10; k++) { const u = k / 10, e = u * u * (3 - 2 * u), a0 = HUB + Math.cos(ang) * RH / LH, l0 = HL + Math.sin(ang) * RH, q = onBack(a0 + (ka - a0) * u, l0 + (kl - l0) * (u * .3 + e * .7), LIFT); if (q) out.push(q); } return out; };
    for (const f of ['Index', 'Middle', 'Ring', 'Little']) { const bs = ['Proximal', 'Intermediate', 'Distal'].map(k => B(sd + f + k)); if (!bs.every(Boolean)) continue; finger(bs, lead(W(bs[0]).addScaledVector(dH, -.005))); }
    finger(tbB, lead(W(tbB[0]).addScaledVector(dH, .006)));
    { const ring = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * Math.PI * 2, q = onBack(HUB + Math.cos(t) * RH / LH, HL + Math.sin(t) * RH, LIFT); if (q) ring.push(q); } if (ring.length > 36) lines.push(ring); }
    /* 縫い目：親指側の手首から小指側の付け根へ、ゆるい弧で斜めに渡る布の切り替え（浮かぶ手袋の重なる布の端と同じ向き） */
    { const wd = Math.abs(lat(W(B(sd + 'IndexProximal'))) - lat(W(B(sd + 'LittleProximal')))); let run = [], best = []; for (let k = 0; k <= 44; k++) { const u = k / 44, q = onBack(.34 + .52 * u + .06 * Math.sin(Math.PI * u), HL + thumbS * wd * (.75 - 1.5 * u), LIFT * .4); if (q && q[0].clone().sub(O).dot(bH) > -.004) run.push(q); else { if (run.length > best.length) best = run; run = []; } } if (run.length > best.length) best = run; if (best.length > 8) seams.push(best.slice(1, -1)); }
    /* 線を、借りた面の点の骨と重みで動く一つの形に（手ごとに、光・縫い目・糸の 3 つ） */
    const build = (curves, rad, rs, mat, stitch) => { const pos = [], nor = [], si = [], sw = [], idx = []; const X = new V3(), Nn = new V3(), cache = new Map();
      const tube = (pts, r) => { if (pts.length < 2) return; const cv = new THREE.CatmullRomCurve3(pts.map(p => p[0])), M = Math.max(6, pts.length * 3), tg = new THREE.TubeGeometry(cv, M, r, rs, false), tp = tg.attributes.position, tn = tg.attributes.normal, base = pos.length / 3; let rk = -1, j = 0;
        for (let v = 0; v < tp.count; v++) { const ring = Math.floor(v / (rs + 1)); if (ring !== rk) { rk = ring; const cp = cv.getPointAt(ring / M); let bd = 1e9; for (const p of pts) { const dd = p[0].distanceToSquared(cp); if (dd < bd) { bd = dd; j = p[1]; } } }
          let e = cache.get(j); if (!e) { const inv = mx(j).clone().invert(); e = [inv, new THREE.Matrix3().getNormalMatrix(inv)]; cache.set(j, e); }
          X.fromBufferAttribute(tp, v).applyMatrix4(e[0]); Nn.fromBufferAttribute(tn, v).applyMatrix3(e[1]).normalize(); pos.push(X.x, X.y, X.z); nor.push(Nn.x, Nn.y, Nn.z); for (let k = 0; k < 4; k++) { si.push(SI.getComponent(j, k)); sw.push(SW.getComponent(j, k)); } }
        const ti = tg.index; for (let k = 0; k < ti.count; k++) idx.push(base + ti.getX(k)); tg.dispose(); };
      for (const c of curves) { if (!stitch) { tube(c, rad); continue; } /* 縫い目の手首側に、短い糸の目 */ const cv = new THREE.CatmullRomCurve3(c.map(p => p[0])), Lc = cv.getLength(), n = Math.floor(Lc / .0028); for (let k = 1; k < n; k++) { const t0 = k / n, p0 = cv.getPointAt(t0), p1 = cv.getPointAt(Math.min(1, t0 + .0013 / Lc)), off = new V3().crossVectors(bH, cv.getTangentAt(t0)).normalize().multiplyScalar(.0012); if (off.dot(dH) > 0) off.negate(); const j = c[Math.round(t0 * (c.length - 1))][1], q0 = p0.add(off), q1 = p1.add(off); tube([[q0, j], [q0.clone().lerp(q1, .5), j], [q1, j]], rad); } }
      if (!pos.length) return null; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); geo.setIndex(idx);
      const m = mat;
      const k = new THREE.SkinnedMesh(geo, m); k.frustumCulled = false; k.position.copy(skm.position); k.quaternion.copy(skm.quaternion); k.scale.copy(skm.scale); skm.parent.add(k); k.updateMatrixWorld(true); k.bind(skm.skeleton, skm.bindMatrix); k.visible = false; k.renderOrder = 2; return k; };
    /* 手袋の面と同じ描き方の材質を色だけ変えて使う（押したあとに新しい描き方を組まない＝こまを落とさない） */ const MT = (c, e, ei, r) => { const m = skm.material.clone(); m.onBeforeCompile = skm.material.onBeforeCompile; m.customProgramCacheKey = skm.material.customProgramCacheKey; m.color.setHex(c); if (m.emissive) { m.emissive.setHex(e); m.emissiveIntensity = ei; } m.roughness = r; return m; };
    return [build(lines, .00034, 5, MT(0xb99e72, 0, 0, .54)), build(seams, .00045, 6, MT(0x15191c, 0, 0, .8)), build(seams, .00021, 4, MT(0x7d868c, 0, 0, .9), true)].filter(Boolean); }
  function gloveBuild(sd) { const H = vrm.humanoid, B = n => H.getRawBoneNode(n), W = b => b.getWorldPosition(new THREE.Vector3()); let mat = null, flm = null;
    tools.feel && tools.feel.g.traverse(o => { if (!o.isMesh || !o.material) return; if (o.material.userData.fl) flm = o.material; else if (!mat && o.material.color && !o.material.map) mat = o.material; });
    mat = (mat || new THREE.MeshStandardMaterial({ color: 0x30363b, roughness: .55 })).clone(); mat.vertexColors = false; mat.side = THREE.FrontSide; mat.transparent = false; mat.opacity = 1; mat.depthTest = true; mat.depthWrite = true;
    flm = flm ? flm.clone() : new THREE.MeshStandardMaterial({color:0xb99e72,metalness:.36,roughness:.57});
    vrm.scene.updateMatrixWorld(true); const parts = [], hb = B(sd + 'Hand'), ip = B(sd + 'IndexProximal'), lp = B(sd + 'LittleProximal'), mp = B(sd + 'MiddleProximal');
    const tb = [B(sd + 'ThumbMetacarpal'), B(sd + 'ThumbProximal'), B(sd + 'ThumbDistal')].every(Boolean) ? [sd + 'ThumbMetacarpal', sd + 'ThumbProximal', sd + 'ThumbDistal'] : [sd + 'ThumbProximal', sd + 'ThumbIntermediate', sd + 'ThumbDistal'];
    if (!hb || !ip || !lp || !mp) return ((GLV ||= {})[sd] = { parts });
    const side = W(B(tb[0]) || ip).sub(W(lp)).normalize().multiplyScalar(sd === 'left' ? -1 : 1), gap = W(ip).distanceTo(W(lp)) / 3, up = new THREE.Vector3(0, 1, 0);
    const put = (bone, mesh, pos, dir, back) => { mesh.position.copy(pos); const m = new THREE.Matrix4(), x = new THREE.Vector3().crossVectors(dir, back).normalize(), z = new THREE.Vector3().crossVectors(x, dir).normalize(); m.makeBasis(x, dir, z); mesh.quaternion.setFromRotationMatrix(m); bone.updateWorldMatrix(true, false); bone.attach(mesh); mesh.renderOrder = 1; parts.push(mesh); };
    const seg = (bone, a, b, r, light) => { const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return; d.normalize(); const back = new THREE.Vector3().crossVectors(d, side).normalize(); const c = a.clone().add(b).multiplyScalar(.5);
      
      if (light) put(bone, new THREE.Mesh(new THREE.CylinderGeometry(.0006, .0006, L * .66, 6), flm), c.clone().addScaledVector(back, .0088), d, back); };
    for (const f of ['Index', 'Middle', 'Ring', 'Little']) { const bs = ['Proximal', 'Intermediate', 'Distal'].map(k => B(sd + f + k)); if (!bs.every(Boolean)) continue; const ps = bs.map(W); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8)));
      const r0 = gap * (f === 'Little' ? .62 : .7); for (let i = 0; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], r0 * (1 - i * .08), false); }
    { const bs = tb.map(B); if (bs.every(Boolean)) { const ps = bs.map(W); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8))); for (let i = 1; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], gap * .76 * (1 - (i - 1) * .08), false); seg(bs[0], ps[0], ps[1], gap * .95, false); } }
    { const p0 = W(hb), dir = W(mp).sub(p0), L = dir.length(); dir.normalize(); const back = new THREE.Vector3().crossVectors(dir, side).normalize(), skm = handSkin(sd, mat); parts.skin = skm; parts.deco = []; if (skm) (window.requestIdleCallback || (f => setTimeout(f, 60)))(() => { try { parts.deco = gloveDeco(sd, skm, side, B, tb) || []; } catch (e) { console.warn('さわれるグローブの線', e?.message ?? e); } }, { timeout: 250 }); /* 押した直後のこまを重くしない（はめ終わるまでに間に合う） */
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(gap * 1.5, gap * 1.62, L * .4, 32, 1, true), mat.clone()); cuff.material.side = THREE.DoubleSide; put(hb, cuff, p0.clone().addScaledVector(dir, -L * .05), dir, back); cuff.scale.z *= .62; }
    for (const p of parts) p.visible = false; return ((GLV ||= {})[sd] = { parts }); }
  const LC = { oldmap: 0xffc27a, strata: 0xff9a5c, civil: 0xd2ecff }, LRG = { civil: 0, oldmap: 1, strata: 3 }, UL = { value: V(0, 0, 0) }, UR = { value: 0 }; 
  const litBy = m => { if (!m || m.userData.lit) return; m.userData.lit = 1; m.onBeforeCompile = p => { p.uniforms.uL = UL; p.uniforms.uR = UR; p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLw;').replace('#include <project_vertex>', '#include <project_vertex>\nvLw=(modelMatrix*vec4(transformed,1.)).xyz;'); p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLw;uniform vec3 uL;uniform float uR;').replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.a*=1.-smoothstep(uR*.3,uR,distance(vLw.xz,uL.xz));\n#include <premultiplied_alpha_fragment>'); }; m.customProgramCacheKey = () => 'lit'; m.needsUpdate = true; };
  function lanLight(dt) { const o = tools.record, U = o && o.g.children[0] && (o.g.children[0].userData.lan || o.g.userData.lan); if (!U) return; const on = AC.tool && AC.s === 'lantern' && AC.k !== 'off' && AC.done && SC ? 1 : 0; LT.lit += (on - LT.lit) * (1 - Math.exp(-dt * (on ? 9 : 11))); const id = SC && LC[SC.id] ? SC.id : LT.id || 'oldmap'; LT.id = id; LT.c.lerp(new THREE.Color(LC[id]), 1 - Math.exp(-dt * 7)); const fk = RM ? 1 : 1 + .05 * Math.sin(wt * 7.3) + .035 * Math.sin(wt * 12.7);
    U.rings.forEach((m,i)=>{const w=on&&LRG[id]===i?1:0; m.userData.k=(m.userData.k||0)+(w-(m.userData.k||0))*(1-Math.exp(-dt*10));m.color.setHex(0x625640).lerp(LT.c,.57*m.userData.k)});
    U.kn.rotation.x=-(LT.tw||0)*.8;
    const lp=mp({...o,wp:o.g.position,wq:o.g.quaternion},0,-.035,0); UL.value.copy(lp); const R1 = { oldmap: 2.1, strata: 2, civil: 3.4 }[id] * Math.max(.02, AC.P < 1 ? ss(AC.P, 0, 1) : 1); UR.value += (R1 * (on || LT.lit > .05 ? 1 : 0) - UR.value) * (1 - Math.exp(-dt * 8)); LT.s = lp; }
  const AN = [], LBs = [0, 1, 2].map(() => ({ x: 0, y: 0, k: 0, c: -1, o: null })); let LIT = null; const LKC = new THREE.Color(), LS = new THREE.Vector3(), pickT0 = () => performance.now() / 1000 - PKT; let PKT = -9; let CS = null, AF = 0, PRS = 9, PRS0 = 9; const prj = (p, W) => { pv.copy(p).project(cam); return [(pv.x * .5 + .5) * W, (-pv.y * .5 + .5) * VH - EX]; };
  function airFrame(dt, W, H, en) { cam.updateMatrixWorld(); if (!vrm || !RX) { sub.classList.toggle('on', !!cur); if (cur && !vrm) [...sub.children].forEach((b, i) => { b.style.opacity = 1; b.style.transform = `translate(${W * .66}px,${H * .2 + i * 46}px)`; }); return; }
    if (!LIT) { LIT = makeLight(THREE, S, { kind: 'lens' }); if (LIT.light) S.attach(LIT.light); if (PLH[0]) S.remove(PLH[0]); preWarm();/* 12-15 生き物の 3D（ミツバチ・犬・マムシ・コウモリ）と隠れている物の描き方を、押す前に一度だけ用意しておく（押した瞬間に作ると 0.1〜0.4 秒止まる）。見えるかどうかは変えない */ /* 12-15 点の光は群れの外に置き、いつも場面にある（光の数が変わると押した瞬間に全部の材質を組み直して止まる。消えているときは明るさ 0） */ /* 見えないうちに一度描いて、押したときに待たせない */ const z = V(AX, 1.2, 0); LIT.update(0, { src: z, pts: [{ p: z, side: 1 }, { p: z, side: -1 }], on: .004, cam, marks: [{ p: z, r: .02, k: .02 }] }); return; }
    const want = cur && AC.tool && AC.k !== 'off' ? 1 : 0; AO += Math.sign(want - AO) * Math.min(Math.abs(want - AO), dt / (RM ? .05 : want ? .5 : .25)); sub.classList.toggle('on', want === 1); const bs = [...sub.children];
    if (AO <= 0 && !want) { if (AF) { AF = 0; for (const k in airP) airP[k].setAttribute('d', ''); airR.forEach(e => e.setAttribute('d', '')); LB.forEach(l => { l.style.opacity = 0; }); LBs.forEach(l => { l.k = 0; l.o = null; }); if (LIT) LIT.group.visible = false, LIT.light.intensity = 0; bs.forEach(b => { b.style.opacity = 0; }); } return; } AF = 1;
    const o = AC.tool && tools[AC.tool.id], sh = AC.s, uc = nb('upperChest') || nb('chest'), cp = uc.getWorldPosition(V(0, 0, 0)); CS ||= cp.clone(); CS.lerp(cp, 1 - Math.exp(-dt * 4)); const lagx = (CS.x - AX) * .8, lagy = RM ? 0 : Math.sin(wt * .9) * .006;
    /* 1 こまの大きさ：ボタンの間は、いつも 44px より広く */
    const zP = .02, wpp = 2 * (cam.position.z - zP) * Math.tan(cam.fov * Math.PI / 360) / H, gap = Math.max(47 * wpp, .125), n = bs.length, two = n > 4, rows = two ? Math.ceil(n / 2) : n, top = (NAR() ? (n === 4 ? 1.12 : 1.06) : 1.2) + gap * (rows - 1) / 2;
    let dl = '', sel = -1; const lp = [], mk = []; const R = [], e1 = x => ss(AO, x, x + .45), hc = prj(nb('head').getWorldPosition(V(0, .07, 0)), W), face = { x: hc[0] - .13 / wpp, y: hc[1] - .2 / wpp, w: .26 / wpp, h: .3 / wpp };
    PRS += dt; if (AC.k === 'sw' && AC.tool && AC.t >= SWT && PRS0 < SWT && sh !== 'dial') PRS = 0; PRS0 = AC.k === 'sw' ? AC.t : 9;
    bs.forEach((b, i) => { const L = two && i >= rows, j = L ? i - rows : i, s = L ? -1 : 1, bend = .035 * Math.cos((j / Math.max(1, rows - 1) - .5) * 2.2), a = (AN[i] ||= V(0, 0, 0)).set(AX + s * (.315 + bend) + lagx, top - j * gap + lagy, zP), c = prj(a, W), on = b.getAttribute('aria-pressed') === 'true', k = e1(i * .09), pr = on && PRS < .5 ? ss(PRS, 0, .03) * (1 - ss(PRS, .08, .5)) : 0, lit = on ? 1 : 0;
      {
 const rect=b.getBoundingClientRect(),origin=wrap.getBoundingClientRect();c[0]=rect.left-origin.left+rect.width/2;c[1]=rect.top-origin.top+rect.height/2;a.set(2*c[0]/W-1,(1-2*c[1]/H)*H/VH,.5).unproject(cam);a.sub(cam.position).multiplyScalar((zP-cam.position.z)/a.z).add(cam.position)}
      b.classList.remove('l'); const bw = b._t === b.textContent && b._w ? b._w : (b._t = b.textContent, b._w = b.offsetWidth || 80); R.push({x:c[0]-bw/2,y:c[1]-22,w:bw,h:44});      lp.push({ p: a, side: s, x: NAR()?a.x:a.x + s * (bw / 2 + 5) * wpp }); if (on) sel = i; });
    /* 道具からの光：光源は道具に付いて動き、像の層がことばを抱く */
    const sg = bs.length && sel >= 0 && two && sel >= rows ? -1 : 1, srcAt = sg => !o ? null : sh === 'lantern' ? (LT.s || o.g.position).clone() : sh === 'glove' ? nb('leftHand').localToWorld(V(.07, -.02, 0)) : (o.g.updateWorldMatrix(true, false), LS.copy(({ glasses: V(.088 * sg, .004, .03), phones: V(.1 * sg, -.05, .02), hat: V(.2 * sg, -.01, .03), dial: V(0, 0, .02), scoop: V(0, -.06, .01) })[sh] || V(0, 0, 0)).applyQuaternion(o.g.quaternion).add(o.g.position).clone()), SRC = srcAt(1);
    const LK = { glasses: 'lens', phones: 'wave', dial: 'ring', hat: 'level', glove: 'relief', lantern: 'strata', scoop: 'strata' }[sh]; if (LK && SRC) LIT.setKind(LK); /* ランタンのときは、灯の色の光 */ LIT.color.lerp(LKC.set(sh === 'lantern' ? (SC && LC[SC.id]) || LC.oldmap : 0x9fdfe2), 1 - Math.exp(-dt * 7)); { const hx = '#' + LIT.color.getHexString(); if (box._air !== hx) { box._air = hx; box.style.setProperty('--air', hx); } }
    /* 対象：碧の視線が届いた順に、光が当たってふちが浮く。名前は、道具の並び・顔・ことばに重ならない所だけに（スマホは同時に 2 つまで） */
    for (const b of btns) if (b._r && b !== btns.find(x => x.dataset.id === (cur && cur.id))) R.push(b._r); R.push(face);if(cur)R.push(NAR()?{x:W*.47,y:H*.2,w:W*.53,h:H*.54}:{x:W*.53,y:H*.25,w:W*.35,h:H*.56});
    const O = SC && !(AC.k === 'off') ? objs(SC).slice(0, NAR() ? 2 : 3) : []; LBs.forEach((l, i) => { const x = O[i], lb = LB[i], ok = x && x.p && AO > .3 && AMT > .5 && AC.P > .25 + i * .2 && AC.em !== 1; if (l.o !== x) { l.k = Math.max(0, l.k - dt * 8); if (l.k <= 0) { l.o = x; l.c = -1; l.g = 0; } } else l.k = Math.max(0, Math.min(1, l.k + (ok ? dt / .4 : -dt / .2)));
      if (!l.o || l.k <= 0) { lb.style.opacity = 0; return; } const P3 = l.o.p(), c = prj(P3, W), inn = c[0] > 4 && c[0] < W - 4 && c[1] > 4 && c[1] < H + 60; l.g = (l.g || 0) + ((inn ? 1 : 0) - (l.g || 0)) * Math.min(1, dt * 9); const tx = en ? l.o.en : l.o.ja; if (lb.textContent !== tx) { lb.textContent = tx; l.w = lb.offsetWidth; } const w = tx ? l.w : 0;
      if (l.c < 0 && tx) { let best = 1e9; [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, -2.2], [-1, -2.2], [-1, 2], [1, 2]].forEach(([sx, sy], q) => { const x0 = c[0] + sx * (l.o.d || Math.max(20, (l.o.r || 0) / wpp + 5)) + (sx < 0 ? -w : 0), y0 = c[1] + sy * Math.max(24, (l.o.r || 0) / wpp + 14) - 9, B = { x: x0, y: y0, w, h: 18 }; let v = q * .5 + (x0 < 6 ? (6 - x0) * 3 : 0) + (x0 + w > W - 6 ? (x0 + w - W + 6) * 3 : 0) + (y0 < 0 ? 60 : 0); { const bx = Math.min(B.x + B.w, hc[0] + .2 / wpp) - Math.max(B.x, hc[0] - .2 / wpp); if (bx > 0) v += 6 + bx * .15; } for (const r of [...R, face, ...LBs.filter((m, j) => j < i && m.r && m.k > 0).map(m => m.r)]) { const ox = Math.min(B.x + B.w, r.x + r.w) - Math.max(B.x, r.x), oy = Math.min(B.y + B.h, r.y + r.h) - Math.max(B.y, r.y); if (ox > 0 && oy > 0) v += 20 + ox * oy * .1; } if (v < best) { best = v; l.c = q; l.sx = sx; l.sy = sy; } }); l.x = null; }
      const bL = hc[0] - .19 / wpp, gx = Math.max(6, Math.min(c[0] < bL ? bL - w : W, W - 6 - w, c[0] + (l.sx || 1) * (l.o.d || Math.max(20, (l.o.r || 0) / wpp + 5)) + ((l.sx || 1) < 0 ? -w : 0))), gy1 = Math.max(2, l.o.tx ? c[1] - (l.o.tx === 'bark' ? .3 : .24) / wpp - 12 : c[1] + (l.sy || -1) * Math.max(24, (l.o.r || 0) / wpp + 14) - 9), hit = LBs.find((m, j) => j < i && m.k > .05 && m.r && m.r.w && gx < m.r.x + m.r.w + 6 && gx + w > m.r.x - 6 && Math.abs(gy1 - m.r.y) < 22), gy2 = hit ? hit.r.y + (c[1] > hit.r.y + 9 ? 23 : -23) : gy1; if (l.x === null || l.x === undefined) { l.x = gx; l.y = gy2; } const f = 1 - Math.exp(-dt * 9); l.x += (gx - l.x) * f; l.y += (gy2 - l.y) * f; l.r = { x: l.x, y: l.y, w, h: 18 }; { const bad = tx && [...R, ...LBs.filter((m, j) => j < i && m.r && m.r.w && m.k > 0).map(m => m.r)].some(q => Math.min(l.x + w + 3, q.x + q.w) > Math.max(l.x - 3, q.x) && Math.min(l.y + 19, q.y + q.h) > Math.max(l.y - 1, q.y)); l.v = (l.v ?? 1) + ((bad ? 0 : 1) - (l.v ?? 1)) * Math.min(1, dt * 14); l.bt = bad ? (l.bt || 0) + dt : 0; if (l.bt > .25) { l.c = -1; l.bt = 0; } }
      const k = ss(l.k, 0, 1) * l.g; const L2 = (l.sx || 1) < 0, tk = RM ? 1 : ss(l.k, .4, .85), dz = Math.min(1.14, Math.max(1, 3.3 / Math.max(.5, cam.position.distanceTo(P3)))); /* 線が引かれてから、線の側から文字が立ち上がる。近いものほど少し大きく、わずかに傾く */ lb.style.opacity = (tx ? tk * l.g * l.v : 0).toFixed(3); lb.style.transformOrigin = L2 ? '100% 60%' : '0 60%'; lb.style.transform = `translate(${l.x.toFixed(1)}px,${(l.y + (1 - tk) * 5).toFixed(1)}px) perspective(640px) rotateY(${L2 ? 12 : -12}deg) scale(${dz.toFixed(3)})`; lb.style.clipPath = tk > .99 ? '' : L2 ? `inset(-8px -8px -8px ${((1 - tk) * 100).toFixed(0)}%)` : `inset(-8px ${((1 - tk) * 100).toFixed(0)}% -8px -8px)`; if (k < .02) return;
      mk.push({ src: srcAt(P3.x < (SRC ? (sh === 'glasses' || sh === 'phones' || sh === 'hat' ? o.g.position.x : SRC.x) : 0) ? -1 : 1), p: P3, r: l.o.r || .045, k, tex: l.o.tx ? (l.o.tx === 'bark' ? 1 : l.o.tx === 'moss' ? 2 : 0) : -1, fp: l.o.tx ? FEEL.fp : 9 }); 
    });
    /* だれの目か */
    { const l = LB[3], who = !NAR() && cur && mode && (cur.id === 'words' || cur.id === 'see') ? (mode.id === 'language' ? (en ? 'Seeing with words' : 'ことばで見る') : en ? mode.en + '’s eyes' : mode.ja + 'の目') : ''; if (l.textContent !== who) l.textContent = who; if (AN[0] && who && bs.length) { const c = prj(AN[bs.length - 1], W), w = l._t === who && l._w ? l._w : (l._t = who, l._w = l.offsetWidth); l.style.transform = `translate(${Math.min(W - 8 - w, c[0] + 20).toFixed(1)}px,${(c[1] + 27).toFixed(1)}px) perspective(900px) rotateY(-13deg)`; l.style.transformOrigin = '0 50%'; } l.style.opacity = (who ? e1(.2) : 0).toFixed(3); }
    airP.f.setAttribute('d', dl); airP.h.setAttribute('d', dl); if (SRC) LIT.update(dt, { src: SRC, pts: lp, sel, on: 0, press: Math.min(PRS, pickT0()), cam, px: H / (2 * Math.tan(cam.fov * Math.PI / 360)) , marks: mk, still: RM, spill: 0, near: sh === 'glasses' || sh === 'phones' ? .75 : .34, power: sh === 'glove' ? 1 : sh === 'lantern' ? .22 + .78 * LT.lit : .3 + .7 * ss(o ? o.k : 1, .75, 1) }); rings.forEach((r, i) => { const e = airR[i], t = r.userData.t; if (!(t >= 0) || !(fx.hear > .02)) { e.setAttribute('d', ''); return; } const c = prj(r.position, W), R0 = r.scale.x * H / (2 * Math.max(.5, cam.position.z - r.position.z) * Math.tan(cam.fov * Math.PI / 360)); let d = ''; for (let z = 0; z < 4; z++) { const a = z * Math.PI / 2 + .12 + i, b = a + 1.33; d += `M${(c[0] + Math.cos(a) * R0).toFixed(1)} ${(c[1] + Math.sin(a) * R0).toFixed(1)}A${R0.toFixed(1)} ${R0.toFixed(1)} 0 0 1 ${(c[0] + Math.cos(b) * R0).toFixed(1)} ${(c[1] + Math.sin(b) * R0).toFixed(1)}`; } e.setAttribute('d', d); e.style.opacity = (Math.pow(Math.max(0, 1 - t / 1.2), 1.7) * .8 * fx.hear).toFixed(3); }); air.style.opacity = Math.min(1, AO * 3); airP.f.style.opacity = .025;airP.h.style.opacity=.025; }
  /* 12-10 本人「帽子をかぶると髪が透ける」：帽子をかぶっているあいだ、つばより上の髪を切って帽子の中に収める */
  function hairMats() { const a = []; vrm.scene.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m && /hair|髪/i.test((m.name || '') + ' ' + o.name)) { if (!a.includes(m)) a.push(m); } }); return a; }
  let CVR = { left: 0, top: 0, width: 1, height: 1 }, SKIP = 0, CVD = 1, CVT = 0; addEventListener('scroll', () => { CVD = 1; }, { passive: true }); addEventListener('resize', () => { CVD = 1; });
  let atlas27, last27, age27=0, trail27, x27=null, v27=0, contact27=0;
  const dial27=el('canvas','ts-clock27');
  dial27.width=dial27.height=300; dial27.style.cssText='position:absolute;top:2%;left:5%;width:clamp(85px,20vw,148px);pointer-events:none;filter:drop-shadow(0 1px 4px #001720)';hud.append(dial27);dial27.hidden=true;
  function overlays27(dt){
    if(SC!==last27){age27=0;last27=SC;if(trail27)trail27.geometry.setDrawRange(0,0)}
    if(!RM)age27+=dt;
    const history=SC?.id==='history', t=RM?1:Math.min(1,age27%14/12);
    const visible=!!SC&&AMT>.5;
    dial27.hidden=!(visible&&cur?.id==='clock');
    if(!dial27.hidden){
      const c=dial27.getContext('2d'),a=history?t:SC.g==='koyomi'?age27/12:age27*tw/10;
      c.clearRect(0,0,300,300);c.save();c.translate(150,134);c.strokeStyle='#f5ead0';c.fillStyle='#06191b88';c.beginPath();c.arc(0,0,110,0,7);c.fill();c.stroke();
      for(let i=0;i<60;i++){c.rotate(Math.PI/30);c.beginPath();c.moveTo(0,-108);c.lineTo(0,i%5?-101:-90);c.stroke()}
      c.rotate(a*Math.PI*2);c.lineWidth=4;c.beginPath();c.moveTo(0,13);c.lineTo(0,-85);c.stroke();c.restore();
      c.fillStyle='#fff8e6';c.textAlign='center';c.font='500 34px serif';c.fillText(history?Math.floor(1868+157*t):SC.g==='koyomi'?Math.floor(a*24%24)+' h':'× '+SC.tw,150,286)
    }
    if(atlas27)atlas27.visible=false;
    if(visible&&SC.g==='oldmap'){
      if(!atlas27){
        atlas27=new THREE.Group();S.add(atlas27);
        for(let k=0;k<3;k++){
          const path=[],pt=(x,z)=>V(x,gy(x,z)+.045+k*.06,z);
          for(let j=0;j<13;j++)for(let i=0;i<48;i++){
            const f=u=>k===0?pt(-1.4+.28*Math.sin(u*1.4)+j*.011,u):k===1?pt(-1.13+.21*Math.sin(u*1.4)+j*.013,u):j<8?pt(-2+j*.43,u):pt(u,(j-10)*.54);
            path.push(f(i/10-3),f((i+1)/10-3))
          }
          const line=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(path),new THREE.LineBasicMaterial({color:[0x84d7e6,0xffcb84,0xe7f2dc][k],opacity:k===2?.58:.28,transparent:true,depthWrite:false}));atlas27.add(line)
        }
      }
      atlas27.visible=true;atlas27.children.forEach((l,i)=>l.geometry.setDrawRange(0,Math.floor(624*(history?Math.min(1,Math.max(0,t*4-i)):1))*2));
    }
    if(trail27)trail27.visible=false;
    if(visible&&SC.id==='flight'){
      if(!trail27){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(270),3));g.setDrawRange(0,0);trail27=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffd38c}));trail27.frustumCulled=false;S.add(trail27)}
      const p=objs(SC)[0]?.p?.();if(p){const g=trail27.geometry,b=g.attributes.position,u=b.array;let n=g.drawRange.count;
      if(n&&Math.hypot(u[0]-p.x,u[1]-p.y,u[2]-p.z)>.4)n=0;
      u.copyWithin(3,0,267);p.toArray(u);b.needsUpdate=true;g.setDrawRange(0,Math.min(90,n+1));trail27.visible=true}
    }
  }
  wrap.addEventListener('pointermove',e=>{
    if(x27===null)return;const x=e.clientX;v27=Math.min(1,Math.abs(x-x27)/10);x27=x;contact27=performance.now()
  });
  let YR = [], YT = 0; function yoke23(v) { const w = CVR.width || 1, c = prj(v, w), X = CVR.left + c[0], Y = CVR.top + EX + c[1], f = window.__uv && window.__uv.ji; let k = 1; const t = performance.now(); if (t - YT > 500) { YT = t; YR = cur ? [...box.querySelectorAll('.mode33,p.ts-say,.ts-sub button,.ts-lb,.formula28')].map(e => e.getBoundingClientRect()).filter(r => r.width > 4) : []; }
    const go = (x, y, w, h, px, py) => { k = Math.min(k, ss(Math.hypot(Math.max(x - px, px - x - w, 0), Math.max(y - py, py - y - h, 0)), 8, 46)); }; for (const b of btns) if (b._r) go(b._r.x, b._r.y, b._r.w, b._r.h, c[0], c[1]); for (const r of YR) go(r.left, r.top, r.width, r.height, X, Y); return k > 0 && f ? Math.min(k, 1 - ss(f(X, Y), .1, .5)) : k; }
  function frame() {
    if (!vis || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    { const tN = performance.now(); if (!cur && !mode && avDone && app0 >= 0 && clock.elapsedTime - app0 > 4 && tN - (frame.lt || 0) < 31) return; frame.lt = tN; } /* 何も選んでいないときは 30 回/秒に間引く（見た目は同じ） */
    if (WQ.length) warmOne();
    if (SKIP) { SKIP = 0; return; } { const tn = performance.now(); if (CVD || tn - CVT > 500) { CVR = cv.getBoundingClientRect(); CVD = 0; CVT = tn; } } /* 位置は動いたとき（スクロール・大きさ）と 0.5 秒ごとだけ読む */ /* 12-15 画面での位置はこまの初めに一度だけ読む（途中で読むとページ全体の組み直しが毎こま起き、押した反応が遅れる） */
    const now = clock.getElapsedTime(), dt0 = Math.min(.05, now - last); last = now; breathe(now); const since = now - pickT;
    if (app0 < 0 && avDone) app0 = now; if (TT0 < 0 && TL0 >= 0 && (app0 >= 0 || now - TL0 > .5)) TT0 = app0 >= 0 ? Math.max(now, app0 + .35) : now; /* 12-14 道具は碧を待ちすぎない：碧の 0.35 秒後か、組めてから 0.5 秒で現れる */ const tae = RM ? 99 : TT0 < 0 ? -1 : now - TT0, ae = RM ? 99 : (app0 < 0 ? (TT0 >= 0 ? .2 : 0) : now - app0), ez = x => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };
    if (!cv.dataset.ap) { if (ae >= .5) { cv.dataset.ap = 1; cv.style.opacity = ''; } else cv.style.opacity = Math.min(1, ae / .2); }
    if (app0 >= 0 && !puffs && !RM) { if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(236,250,248,1)'); gr.addColorStop(.45, 'rgba(214,244,240,.45)'); gr.addColorStop(1, 'rgba(214,244,240,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); }
      const mk = (pos, r, t0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.copy(pos); sp.visible = false; S.add(sp); return { sp, r, t0 }; };
      puffs = [mk(new THREE.Vector3(-.15, .95, -.35), 2.1, .3), ...T.map((t, i) => tools[t.id] ? mk(tools[t.id].home, .62, TAE0() + i * .07) : null).filter(Boolean)]; }
    if (puffs) for (const f of puffs) { const a = ae - f.t0; f.sp.visible = a > 0 && a < 1.1; if (f.sp.visible) { f.sp.scale.setScalar(f.r * (.35 + .85 * ez(a))); f.sp.material.opacity = .5 * Math.min(1, a * 6) * Math.pow(1 - a / 1.1, 2); } }
    if (AVroot) AVroot.scale.setScalar(Math.max(.001, ez((ae - .2) / .55)));
    const gid = SC && SC.g; for (const t of T) for (const m of t.m) { if (m !== t.m.find(x => x.g === m.g)) continue; const on = gid === m.g ? AMT : 0; fx[m.g] = AC.P < 1 ? (fxA[m.g] || 0) + (on - (fxA[m.g] || 0)) * ss(AC.P, on > (fxA[m.g] || 0) ? .3 : 0, on > (fxA[m.g] || 0) ? 1 : .6) : (fx[m.g] || 0) + (on - (fx[m.g] || 0)) * Math.min(1, dt0 * 9); }
    { if(cam.view){
 const shift=(cur&&NAR()?.028:0)*wrap.clientWidth;
 cam.view.offsetY=-EX-(NAR()&&!cur?48:cur?.id==='see'?24:0);cam.view.offsetX+=(shift-cam.view.offsetX)*(RM?1:Math.min(1,dt0*10));cam.updateProjectionMatrix()
}
const kz = cur ? 1 : 0, hz = Math.max(fx.sight || 0, fx.dog || 0, fx.pit || 0, fx.language || 0, fx.gardener || 0, fx.entom || 0, fx.child || 0, fx.hear || 0); CB.k += (kz - CB.k) * Math.min(1, dt0 * 1.5); const e = CB.k * CB.k * (3 - 2 * CB.k) * .12; cam.position.copy(CB.p).lerp(CB.f.set(AX, 1.25, 0), e); cam.lookAt(CB.t.copy(CB.l).lerp(CB.f.set(AX, .95, 0), e * 2.2));
      { const v = VIEW[SC && SC.id] || [0, 0, 0, 0], a = Math.min(1, dt0 * 3.2); CB.v ||= [0, 0, 0, 0]; for (let i = 0; i < 4; i++) CB.v[i] += (v[i] * AMT - CB.v[i]) * a; const [y, l, x, z] = CB.v; if (Math.abs(y) + Math.abs(l) + Math.abs(x) + Math.abs(z) > .001) { cam.position.x += x; cam.position.y += y; cam.position.z += z; CB.t.y += l; CB.t.x += x * .6; cam.lookAt(CB.t); } }
      /* 12-10 本人：グローブの手が小さい→PC では手もとへ寄る（大きさは変えず構図で見せる） */ CB.g = (CB.g || 0) + ((cur && (cur.shape === 'glove' || cur.shape === 'dial') && vrm ? (NAR() ? .2 : 1) : 0) - (CB.g || 0)) * Math.min(1, dt0 * 1.4); if (CB.g > .002 && vrm) { const hb = vrm.humanoid.getRawBoneNode('rightHand'); if (hb) { const hw = (CB.h || (CB.h = new THREE.Vector3())).set(AX, 1.06, -.13), g = CB.g * CB.g * (3 - 2 * CB.g); cam.position.lerp(CB.f.set(hw.x * .7, hw.y + .1, hw.z + .95), g * .24); cam.lookAt(CB.t.lerp(hw, g * .4)); } } }
    { const a = gid === 'time' ? 1 + (SC.tw - 1) * AMT : gid === 'koyomi' && !RM ? 7 : 1; tw = AC.P < 1 ? twA + (a - twA) * ss(AC.P, 0, .9) : tw + (a - tw) * Math.min(1, dt0 * 4); } const dt = dt0 * tw; wt += dt;
    /* 手の動きは hands() */
    /* 碧 */
    if (AV) { const d = Math.min(dt0, 1 / 30); unHands(); AV.update(d, cam, { vrmUpdate: false });
      hands(dt0);
      vrm.update(d); AV.afterVrmUpdate(d); if (AC.tool && HEADQ && (AC.s === 'glasses' || AC.s === 'phones' || AC.s === 'hat')) { const o = tools[AC.tool.id], h = vrm.humanoid.getRawBoneNode('head'); h.updateWorldMatrix(true, false); const Q = h.getWorldQuaternion(Qx()).multiply(HEADQ.q.clone().invert()); o.wp.sub(HEADQ.p).applyQuaternion(Q).add(h.getWorldPosition(V(0, 0, 0))); o.wq.premultiply(Q); }
    }
    /* 道具：碧の周りを浮かぶ → 選んだものは碧の右手へ */
    cam.updateMatrixWorld();
    /* 道具を身につける：めがね＝顔、ヘッドホン＝耳、ぼうし＝頭、ダイヤル＝手首、グローブ＝手、スコップ＝腰 */
    let hp = null, hq = null, ws = 1; const W8 = cur && WEAR[cur.shape]; if (AC.tool && !AC.free ) { const o = tools[AC.tool.id]; if (o && AC.s !== 'glove') { hp = tmp.copy(o.wp); hq = wq.copy(o.wq); ws = o.ws; } }
    /* 12-10 本人「手袋が手に付いていない」：手首→中指の付け根の向きと、親指の側から、手の向きを作ってその形に沿わせる */
    if (vrm) { if (!GLV && AVroot && AVroot.scale.x > .999) { gloveBuild('right'); gloveBuild('left'); }  gloveFrame(dt0);
      if (!HAIR) { HAIR = hairMats(); R.localClippingEnabled = true;  } const hw = AC.tool && AC.s === 'hat' && (AC.k === 'wear' ? AC.t > .6 : AC.k === 'off' ? AC.t < .2 : true); const hbn = hw && vrm.humanoid.getRawBoneNode('head');
      if (hbn) { const hq2 = hbn.getWorldQuaternion(new THREE.Quaternion()), n = new THREE.Vector3(0, -1, 0).applyQuaternion(hq2), p = hbn.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .129, -.015).applyQuaternion(hq2)); clipP.setFromNormalAndCoplanarPoint(n, p); }
      const want = hbn ? (HAIR.clip ||= [clipP]) : null; for (const m of HAIR) if ((m.clippingPlanes || null) !== want) { m.clippingPlanes = want; m.clipping = !!want; m.needsUpdate = true; } }
    /* 選ぶと、碧の手もとに光がふくらみ、そこから道具が形をなす（0.8 秒） */
    if (puffTex && !RM) { if (!SPR) { SPR = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, depthTest: true, opacity: 0, blending: THREE.AdditiveBlending, color: 0x8fb8c4 })); SPR.renderOrder = -1; S.add(SPR); } const on = AC.P < 1 && AC.P > 0 && SC; SPR.visible = !!on; if (on) { const p = AC.P; SPR.position.set(AX, AC.s === 'dial' || AC.s === 'glove' ? 1.1 : AC.s === 'scoop' ? .6 : 1.4, -.5 - p * 2.2); SPR.scale.setScalar(.6 + 7.5 * p * p * (2 - p)); SPR.material.opacity = .2 * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - .4 * p); } }
    if (cur && puffTex && !RM && cur.shape !== 'glove') { if (!glow) { glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, color: 0x9fe6dc })); S.add(glow); } const o = tools[cur.id]; glow.visible = since < 1.5 && !!o; if (glow.visible) { glow.position.copy(o.g.position); const a = ss(since, 0, .12) * (1 - ss(since, .35, 1.5)); glow.scale.setScalar(.3 + .12 * a); glow.material.opacity = .3 * a; } } else if (glow) glow.visible = false;
    for (const t of T) { const o = tools[t.id]; if (!o) continue; const sel = AC.tool === t && !AC.free && t.shape !== 'glove' && hp; o.k = sel ? Math.min(1, o.k + dt0 / (RM ? .05 : (t.shape === 'hat' ? 1.5 : AC.k === 'wear' && AC.r0 ? 1.25 : 1.1) / AC.sp)) : Math.max(0, o.k - dt0 / (RM ? .05 : 1)); o.hl = sel ? 0 : (o.hl || 0) + dt0; const k = ss(o.k, 0, 1);
      /* 漂う：それぞれ違う周期でゆっくり上下・左右・前後へ。選ぶとその場から碧の体へ飛び、選びなおすと元の場所へ帰る */
      const ti = T.indexOf(t), dr = RM || cur ? 0 : 1; slot(ti, o.home); if (0) { /* スマホの犬の場面：右の道具を少し上へよけて、犬と重ねない */ o.up = (o.up || 0) + ((gid === 'dog' ? 1 : 0) - (o.up || 0)) * Math.min(1, dt0 * 4); o.home.y += o.up * (t.id === 'record' ? .28 : .13); } { const w = AWAY(ti); o.aw = (o.aw || 0) + ((w ? 1 : 0) - (o.aw || 0)) * Math.min(1, dt0 * 5); if(w){
        const mobile=NAR(),height=cam.view?.fullHeight||VH;
        const ix=ti-(cur&&T.indexOf(cur)<ti?1:0);
        const sx=mobile?(cur?(ix+.5)/5:(ix%3+.5)/3):(ti<3?.12:.88);
        const sy=mobile?((cur?46:42+Math.floor(ix/3)*98)+3*Math.sin(now*1.3+ti))/height:[.19,.48,.76,.76,.19,.48][ti];
        const wp=tmp3.set(2*sx-1,(1-2*sy)*height/VH,.5).unproject(cam);
        const depth=(w.z-cam.position.z)/(wp.z-cam.position.z);
        w.copy(wp).sub(cam.position).multiplyScalar(depth).add(cam.position);
        (o.ah ||= w.clone()).lerp(w,Math.min(1,dt0*8));
      } if (o.ah) o.home.lerp(o.ah, o.aw * o.aw * (3 - 2 * o.aw)); } tmp2.copy(o.home); tmp2.x += dr * Math.sin(now * .27 + o.ph * 2) * .018; tmp2.y += dr * Math.sin(now * .55 + o.ph) * .016; tmp2.z += dr * Math.sin(now * .23 + o.ph * 3) * .04;
      o.fp = (o.fp || new THREE.Vector3()).copy(tmp2); if (sel) { }
      o.g.position.lerpVectors(tmp2, o.wp, k); o.g.position.z += Math.sin(Math.PI * k) * .1;
      /* 12-14 本人「もっと３dの道具のような表現に」：手にとれる物のように、その場でゆっくり一回りする（約 30 秒で左右に大きく振れ、正面・横・奥行きが見える）。ふれると手前へ寄る */
      o.g.quaternion.setFromEuler(e3.set(dr * Math.sin(now * .4 + o.ph) * .12, RM ? .4 : FACE[t.shape] + Math.sin(now * .19 + o.ph) * .68, dr * Math.sin(now * .27 + o.ph * 2) * .08)).slerp(o.wq, k); if (o.hv > .002) { tmp3.copy(cam.position).sub(o.g.position).multiplyScalar(.075 * o.hv * (1 - k)); o.g.position.add(tmp3); }
      const ax = Math.min(1, Math.max(0, (tae - ti * .07) / .45)), ap = ax >= 1 ? 1 : 1 + 2.2 * Math.pow(ax - 1, 3) + 1.2 * Math.pow(ax - 1, 2), gl = t.shape === 'glove'; o.hv += ((hov === t.id && cur !== t ? 1 : 0) - o.hv) * Math.min(1, dt0 * 12);
      o.g.visible = ax > 0; shadowFrame(o, k, ax); if (t.shape === 'dial') { const bz = o.g.children[0].userData.bez; if (bz) bz.rotation.z = BEZ || 0; } if (!sel && o.k <= 0) o.sx = 1; o.g.scale.setScalar(Math.max(.001, ap) * (1 + ((gl ? 1 : o.ws) - 1) * k) * (1 + .09 * o.hv) * (NAR() ? 1 + ((cur?[.94,.76,.94,1.02,.78,1.02]:[1.10,.89,1.02,1.03,.95,1.10])[ti]*Math.min(1.05,wrap.clientWidth/375*665/wrap.clientHeight)-1)*(o.aw||0)*(1-k) : 1 - .18 * (o.aw || 0) * (1 - k))); o.g.scale.x *= 1 + ((o.sx || 1) - 1) * k;
      if (t.shape === 'dial' && vrm && CO.Np) { const on = AC.tool === t && !AC.free; if (!on && k > 0) { CO.H += (.36 - CO.H) * Math.min(1, dt0 * 14); CO.m *= Math.exp(-dt0 * 22); } cordFrame(o, CO.Np, CO.Qc, k, CO.H, CO.m); } else if (t.shape === 'dial' && vrm) cordFrame(o, V(0, 0, 0), Qx(), 0, 0, 0);
      /* ぼうしは髪より手前に描く（髪が透けて見えないように） */
      const front = false; if (o.front !== front) { o.front = front; o.g.traverse(m => { if (m.material && m.material.visible !== false) { m.material.depthTest = !front; m.renderOrder = front ? 20 : 0; m.material.needsUpdate = true; } }); } }
    /* 世界の見え方：道具ごとに画面の色と光を変える */
    { const F = { see: 'saturate(1.22) hue-rotate(-14deg) contrast(1.06)', listen: 'brightness(.82) contrast(1.1)', clock: 'contrast(1.12) saturate(.75) blur(.4px)', record: 'sepia(.35) contrast(1.18) saturate(1.15)', words: 'grayscale(.55) contrast(1.05)', feel: 'contrast(1.35) saturate(.9)' }, f = SCT && AMT > .5 ? (F[SCT.id] || 'none') + '|' + SC.g : 'none'; { /* 12-09：碧と道具の色は変えず、背景の参道だけを変える（髪と肌の色がずれないように） */ bgStep(f === 'none' ? 'none' : BGF[SC.id] ? SC.id : BGF[SC.g] ? SC.g : SCT.id, dt0); } }
    /* 生き物の目：蜂の三色（紫外・青・緑）を見える色へ＝紫外→青、青→緑、緑→赤 */
    { const gm = tools.see && tools.see.g.children[0]; gm && gm.userData.lens && gm.userData.lens(SCT && SCT.id === 'see' ? SC.id : 'sight'); }
    const ks = fx.sight || 0, kd = fx.dog || 0, kp = fx.pit || 0; for (const m of env) { const c = m.userData.c, u = m.userData.uv; let r = c.r + (c.g * .95 - c.r) * ks, g = c.g + (c.b - c.g) * ks, b = c.b + (u - c.b) * ks; const y = (r + g) / 2; r += (y - r) * kd; g += (y - g) * kd; const d = 1 - .75 * kp; m.color.setRGB(r * d, g * d, b * d); }
    if (warm) { warm.material.opacity = kp * .8; warm.visible = kp > .01; if (AVroot) { warm.position.set(-.15, 1.05, -.3); } }
    { const k = Math.max(.001, ez((ae - 1) / .9)); for (const [i, f] of flowerGs.entries()) { f.visible = false; /* 12-11 本人：足もとの花は出さない */ f.scale.setScalar(k); } const kt2 = fx.pit || 0; for (const st of stones) st.visible = kt2 > .01; }
    /* 草と落ち葉（時間感覚で遅くなる。手ざわりで石の肌が立つ） */
    { const P = grass.userData.p; for (let i = 0; i < P.length; i++) { const [x, y, z, s, ph] = P[i]; e3.set(RM ? 0 : Math.sin(wt * 1.3 + ph) * .08, ph, RM ? 0 : Math.cos(wt * 1.1 + ph) * .05); m4.compose(tmp.set(x, y, z), q.setFromEuler(e3), sc3.copy(one).setScalar(s)); grass.setMatrixAt(i, m4); } grass.instanceMatrix.needsUpdate = true; }
    { const P = leaves.userData.p; for (let i = 0; i < P.length; i++) { const p = P[i]; if (!RM) { p.y -= p.v * dt; if (p.y < -.05) { p.y = 3.8 + wob(); p.x = (wob() - .5) * leaves.userData.w; } } const y = Math.max(p.y, -.05 * p.x + .01); e3.set(wt * 2 + p.w, p.w, Math.sin(wt * 1.7 + p.w) * .9); const ox = p.x - AX; const kx = p.z > -.6 && Math.abs(ox) < .55 ? (ox < 0 ? -.55 : .55) : 0; /* 碧の顔の前は通らない */ tmp.set(p.x + kx + Math.sin(wt * .9 + p.w) * .18, y, p.z); if (CATCH && CATCH.i === i) { CATCH.t += dt0; const h = nb('leftHand'), w = ss(CATCH.t, 0, 1.15), o = ss(CATCH.t, 2.5, 2.9); h.updateWorldMatrix(true, false); const pl = V(.08, .0, 0).applyQuaternion(h.getWorldQuaternion(Qx())).add(h.getWorldPosition(V(0, 0, 0))); pl.y += .014; pl.x += Math.sin(CATCH.t * 3.4) * .05 * (1 - w); tmp.copy(CATCH.a).lerp(pl, w); tmp.y += .16 * Math.sin(Math.PI * w); e3.set(e3.x * (1 - w) + .1 * w, e3.y, e3.z * (1 - w)); if (CATCH.t > 2.5) { p.y = tmp.y; p.x = tmp.x - Math.sin(wt * .9 + p.w) * .18; p.z = tmp.z; CATCH = null; } }
      (LV[i] ||= new THREE.Vector3()).copy(tmp); m4.compose(tmp, q.setFromEuler(e3), sc3.copy(one).setScalar(p.s * (p.k23 = (p.k23 ?? 0) + ((CATCH && CATCH.i === i ? 1 : yoke23(tmp)) - (p.k23 ?? 0)) * Math.min(1, dt0 * 5)))); if (tw > 2) { const s = 1 + (tw - 2) * .9, e = m4.elements; e[1] *= s; e[5] *= s; e[9] *= s; } leaves.setMatrixAt(i, m4); } leaves.instanceMatrix.needsUpdate = true; const o = tw > 2 ? 1 / (1 + (tw - 2) * .45) : 1, T = o < 1; if (leafM.transparent !== T) { leafM.transparent = T; leafM.needsUpdate = true; } leafM.opacity = o; }
    { const kt = fx.touch || 0; for (const s of stones) s.material.roughness = 1, s.material.flatShading = kt > .5, s.material.needsUpdate = (s.material.flatShading !== s.userData.f) && (s.userData.f = s.material.flatShading, true); }
    /* 色と方位：空と草を同じ「あお」に寄せる */
    /* 聴こえない音 */
    { const a = fx.hear || 0; bat.userData.bm.opacity = a; bat.visible = a > .01 && !bat.userData.real; bat.position.set((NAR() ? -.56 : AX) + Math.cos(wt * .7) * (NAR() ? .14 : 1.05), (NAR() ? 1.34 : 1.62) + Math.sin(wt * 1.3) * .12, -.9 + Math.sin(wt * .7) * .5); frameAnimal(bat.position,.43); bat.rotation.y = -wt * .7; const f = Math.sin(wt * 18) * .6; bat.userData.wl.rotation.z = f; bat.userData.wr.rotation.z = -f;
      for (const r of rings) { if (r.userData.t < 0) { r.visible = false; continue; } r.userData.t += dt0; r.scale.setScalar(.05 + r.userData.t * 1.6); r.visible = false; if (r.userData.t > 1.2) r.userData.t = -1; } }
    /* 12-13 T125 ミツバチ：遠くの細かい形はぼやけて消える（複眼の解像度は人よりずっと粗い）。近い花だけがはっきり */
    { const on = mode && mode.g === 'sight' && bgOn && bdOK; BEV.k += ((on ? 1 : 0) - BEV.k) * (1 - Math.exp(-dt0 * (on ? 3 : 8)));
      const sd = document.querySelector('.sd-stick'); if (sd && (BEV.k > .003 || BEV.el)) { if (!BEV.el) { BEV.el = el('div', 'ts-beev'); Object.assign(BEV.el.style, { position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '1', webkitBackdropFilter: 'blur(3px) brightness(.9)', backdropFilter: 'blur(3px) brightness(.9)', webkitMaskImage: 'linear-gradient(to bottom,#000 0%,#000 42%,transparent 68%)', maskImage: 'linear-gradient(to bottom,#000 0%,#000 42%,transparent 68%)' }); sd.appendChild(BEV.el); }
        BEV.el.style.display = BEV.k <= .003 ? 'none' : ''; BEV.el.style.opacity = BEV.k.toFixed(3); } }
    /* 12-13 T125 コウモリ：声を出さないあいだ景色は闇に沈み、声のたびにこだまが届いた近い物から順に現れて、また消える（模式） */
    { const on = mode && mode.id === 'batsee' && bgOn; ECH.k += ((on ? 1 : 0) - ECH.k) * (1 - Math.exp(-dt0 * (on ? 3 : 8)));
      const sd = document.querySelector('.sd-stick'); if (sd && (ECH.k > .003 || ECH.el)) { if (!ECH.el) { ECH.el = el('div', 'ts-echo'); Object.assign(ECH.el.style, { position: 'absolute', inset: '0', background: '#020305', pointerEvents: 'none', zIndex: '1' }); sd.appendChild(ECH.el); }
        if (ECH.k <= .003) { ECH.el.style.display = 'none'; } else { ECH.el.style.display = ''; const now = performance.now(); if (now - ECH.p > 900) ECH.p = now; const age = (now - ECH.p) / 1000, v = bat.position.clone().project(cam), b = CVR, X = (v.x * .5 + .5) * b.width + b.left, Y = (-v.y * .5 + .5) * b.height + b.top, D = Math.hypot(innerWidth, innerHeight), R = age * D * 1.3, back = Math.min(.93, .25 + age * 1.1), dk = .93;
          const st = `rgba(0,0,0,${back.toFixed(3)}) 0px,rgba(0,0,0,${back.toFixed(3)}) ${Math.max(0, R - 160).toFixed(0)}px,rgba(0,0,0,.05) ${Math.max(1, R - 20).toFixed(0)}px,rgba(0,0,0,${dk}) ${(R + 30).toFixed(0)}px`;
          ECH.el.style.opacity = ECH.k.toFixed(3); ECH.el.style.webkitMaskImage = ECH.el.style.maskImage = `radial-gradient(circle at ${X.toFixed(0)}px ${Y.toFixed(0)}px,${st})`; } } }
    mag.userData.lm.opacity = (fx.magnet || 0) * .21; mag.userData.am.opacity = fx.magnet || 0; mag.visible = (fx.magnet || 0) > .01; if (mag.visible) airDraw(mag, RM ? 1 : fx.magnet * 1.05);
    { const RG = civ.userData.role, U = RG.userData, g = fx.gardener || 0, e = fx.entom || 0, c = fx.child || 0; RG.visible = g + e + c > .01; if (RG.visible) { RG.children[0].material.opacity = g; RG.children[1].material.opacity = c; U.pm.opacity = Math.max(g, e, c ? 0 : 0); const tr = trunk(), bo = bough(), un = under(), P = U.P, C = U.C; for (let i = 0; i < U.N; i++) { const h = U.ph[i]; let x, y, z, l;
        if (e > .01) { if (i < 40) { const q = (wt * (.05 + h * .04) + h) % 1; x = tr.x + Math.sin(q * 40 + h * 9) * .018 + (h - .5) * .03; y = tr.y - .35 + q * .9; z = tr.z + .02; l = Math.sin(q * Math.PI) * (.55 + .45 * Math.sin(wt * 6 + h * 20)); } else { const a = h * 6.283 + wt * .4; x = un.x + Math.cos(a) * .07 * h; y = un.y - .02 + Math.sin(wt * 1.3 + h * 7) * .01; z = un.z + Math.sin(a) * .04; l = .5 + .5 * Math.sin(wt * 2 + h * 11); } }
        else { /* 庭師：伸びた枝を切る所（斜めの短い点線） */ const k = (i % 12) / 11 - .5; x = bo.x - .06 + k * .07 + Math.sin(i * 2.1) * .004; y = bo.y + .03 + k * .09 + k * k * .03; z = bo.z; l = i < 12 ? .9 : 0; }
        P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; const w = l * (e > .01 ? 1 : 1); C[i * 3] = w * (e > .01 ? 1 : .85); C[i * 3 + 1] = w * .95; C[i * 3 + 2] = w * (e > .01 ? .7 : .8); }
      U.pg.attributes.position.needsUpdate = true; U.pg.attributes.color.needsUpdate = true; airDraw(RG, RM ? 1 : Math.max(g, c) * 1.05); } }
    civ.userData.cm.opacity = (fx.civil || 0) * .75; civ.userData.am.opacity = fx.civil || 0; civ.visible = (fx.civil || 0) > .01; if (civ.visible) airDraw(civ, RM ? 1 : fx.civil * 1.05); for (const a of civ.userData.ar) { const s = (wt * .25 + a.userData.x0) % .3; a.position.x = a.userData.x0 + s; }
    overlays27(dt0);feelStep(dt0); { const k = fx.koyomi || 0; koy.visible = k > .01; koyStep(dt0, k); sunBg(k, dt0); { const pk = NAR() + ':' + AX + ':' + !!vrm; if (KPRE && pk !== PREK && k <= .01) { PREK = pk; (window.requestIdleCallback || setTimeout)(KPRE, { timeout: 600 }); } } const on = SC && TSC[SC.id] != null, u = SCR.material.uniforms, go = RM ? 1 : 1 - Math.exp(-dt0 * 4.2); u.uK.value += ((on ? 1 : 0) - u.uK.value) * go; if (on) u.uR.value += (TSC[SC.id] - u.uR.value) * go; SCR.visible = u.uK.value > .01; }
    lanLight(dt0); road.material.opacity = 0; /* まん中の破線は今の車道に見えるので出さない */ road.children[0].material.opacity = (fx.oldmap || 0) * .85; road.visible = false; { const pp = road.children[1]; if (pp && road.visible) { pp.material.opacity = (fx.oldmap || 0) * .95; pp.userData.step(clock.getElapsedTime()); } }
    strata.children.forEach(m => m.material.opacity = (fx.strata || 0) * .92); strata.visible = (fx.strata || 0) > .01;
    { const m = cur && mode || (PREt > 0 ? PREm : null); if (!cur) PREt -= dt0; for (const g of ['sight', 'hear']) { const w = m && m.g === g && (cur ? AC.k !== 'wear' || AC.t > .1 : 1) ? 1 : 0; PRE[g] = (PRE[g] || 0) + (w - (PRE[g] || 0)) * Math.min(1, dt0 * 5); } }
    for (const g of ['sight', 'dog', 'pit', 'hear']) if ((fx[g] || 0) > .01 || (mode && mode.g === g && cur)) creature(g); umFrame();
    /* HUD の札 */
    const W = wrap.clientWidth, H = wrap.clientHeight, en = EN(); cam.updateMatrixWorld();
    /* 押す所と名前を、漂う道具の位置に合わせる（平たい道具は名前を近くに） */
    { const th = Math.tan(cam.fov * Math.PI / 360); T.forEach((t, i) => { const o = tools[t.id], b = btns[i]; if (!o || !o.fp) return; pv.copy(o.fp); const d = cam.position.distanceTo(pv); pv.project(cam); const r = Math.max(30, (NAR() ? .17 : .23) / (d * th) * H * .5) /* 12-14 道具を大きくした分、押せる所と名前の位置（道具の下）も広げる */, w = r * 2, h = r * 2 + 14, lift = -Math.max(6,r*.18), x = Math.max(0, Math.min(W - w, (pv.x * .5 + .5) * W - r)), y = Math.max(0, Math.min(H - h, (-pv.y * .5 + .5) * VH - EX - r));
      if (o.bw !== (w | 0)) { o.bw = w | 0; b.style.width = w.toFixed(0) + 'px'; b.style.height = h.toFixed(0) + 'px'; b.firstChild.style.marginBottom = lift.toFixed(0) + 'px'; } b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; b.style.zIndex = Math.round(50 - d * 10); { const nm = b.firstChild; if (nm._t !== nm.textContent || nm._width!==W) { nm._width=W;nm._t = nm.textContent; nm._w = nm.offsetWidth; nm._h = nm.offsetHeight; } /* 測るのは字が変わったときだけ（毎こま測ると重い） */ const nw = Math.max(nm._w || 40, r * 1.1), cx = x + w / 2, hw = (nm._w || 40) / 2; nm._dx = cx - hw < 10 ? 10 - (cx - hw) : cx + hw > W - 10 ? W - 10 - (cx + hw) : 0; b._r = { x: cx + nm._dx - nw / 2, y, w: nw, h }; b._L = { cy:y+r,rad:r,l: cx + nm._dx - hw, r: cx + nm._dx + hw, b: y + h - lift }; /* 12-14 正式名は長いので、画面の端では名前だけ内側へ寄せる */ /* 並び替わるあいだは名前を薄く */ const q = Math.abs(2 * (o.aw || 0) - 1), op = o.aw > .02 && o.aw < .985 ? (q * q * q).toFixed(2) : ''; if (nm.style.opacity !== op) nm.style.opacity = op; } b.classList.toggle('on', tae > .2 + i * .07); });
      const mobileRow=NAR();
      const labels=btns.filter(b=>b._L&&b.dataset.id!==cur?.id).sort((a,b)=>a._L.l-b._L.l);
      for(const [index,b] of labels.entries()){
        const nm=b.firstChild,L=b._L,hh=nm._h||18,hw=(nm._w||60)*.5;
        const x0=(L.l+L.r)*.5-nm._dx;
        const mid=mobileRow&&cur?(index+.5)*W/5:x0;
        const cx=Math.max(hw+4,Math.min(W-hw-4,mid));
        const top=mobileRow?L.cy+(cur?43:37):Math.min(H-hh-2,L.cy+L.rad*((cur?.88:1.05)+.28*(tools[b.dataset.id].hv||0))+6);
        const tf=`translate(${(cx-x0).toFixed(1)}px,${(top+hh-L.b).toFixed(1)}px)`;
        if(nm.style.transform!==tf)nm.style.transform=tf;
        b._r={x:cx-hw,y:Math.min(top,L.cy-L.rad),w:2*hw,h:Math.max(top+hh,L.cy+L.rad)-Math.min(top,L.cy-L.rad)};
      }
    }
    for (const g of TAGS) { let on = (fx[g.modeId] || 0) > .5; if (on) { pv.copy(g.pos.isObject3D ? g.pos.getWorldPosition(pv) : g.pos).project(cam); on = Math.abs(pv.x) < 1 && Math.abs(pv.y) * VH < H; g.d.style.transform = `translate(${Math.max(8, Math.min((pv.x * .5 + .5) * W + 10, W - 44)).toFixed(1)}px,${Math.max(8, Math.min((-pv.y * .5 + .5) * VH - EX - 26, H - 26)).toFixed(1)}px)`; const tx = en ? g.en : g.ja; if (g.d.textContent !== tx) g.d.textContent = tx; } g.d.classList.toggle('on', on); }
    airFrame(dt0, W, H, en);

    {const {scan33,gauge33}=S.userData.deck33,t=RM?0:clock.elapsedTime;
 gauge33.rotation.y=.032*t;scan33.position.y=.18+1.45*(.5-.5*Math.cos(t*.69));scan33.visible=!!cur; }
    R.render(S, cam);
  }
  function run() { if (!raf && ready && vis) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } }
  function boot() { if (started) return; started = true; build(); load().catch(e => console.warn('道具の場面', e)); }
  new IntersectionObserver(x => { x.forEach(k => { if (k.isIntersecting) boot(); }); }, { rootMargin: '560px 0px' }).observe(box); /* 近づいたら読み込むだけ */
  new IntersectionObserver(x => { x.forEach(k => { vis = k.isIntersecting; if (vis) run(); }); }, { rootMargin: '80px 0px' }).observe(box); /* 見えているあいだだけ描く */
  /* 背景の氷川参道も、道具の見え方に合わせて変える（道具の場面が画面にあるあいだだけ） */
  /* 見え方ごとの色の式の値：灰・明・差・茶・色相・鮮・明 2・差 2（どれも同じ並び） */
  const BGF = { none: [0, 1, 1, 0, 0, 1, 1, 1], dog: [.35, 1, 1, .5, 5, .9, 1, 1], pit: [.85, .32, 1.2, 0, 0, 1, 1, 1], see: [0, 1, 1, .45, 205, 2.4, 1.12, 1], listen: [0, .5, 1.35, .35, 165, 1.6, 1, 1], clock: [0, 1.2, 1, .35, 15, 1, 1, 1], record: [0, 1, 1, 1, 0, 1.9, 1.12, 1.1], words: [1, 1, 1.45, 0, 0, 1, 1.18, 1], feel: [0, 1.35, 1.35, .2, 0, 1.3, 1.1, 1], gardener: [.1, 1.2, 1.2, .45, 48, 1.7, 1.05, 1], entom: [0, 1.15, 1.45, .4, 0, 1.25, 1.1, 1], child: [0, 1.35, 1.05, .1, 0, 1.9, 1.15, 1], batsee: [.95, .42, 1.45, 0, 0, 1, 1, 1], strata: [.1, .78, 1.25, .7, 338, 1.5, 1, 1], civil: [.6, .7, 1.3, .4, 165, 1.2, 1, 1] };
  /* 景色はゆっくり移る：先に明暗、つぎに色、最後に線と生き物（fx）。色相が大きく変わるときは一度色を落としてから移り、途中で虹色にならない。途中で押されたら、その時の値から次へ */
  let bgC = BGF.none.slice(), bgA = bgC, bgK = 'none', bgP = 1, bgS = '';
  let bgIn = null; function bgView(id) { const v = bgOn && BGV[id] || ''; if (bgView.v === v) return; bgView.v = v; const sd = document.querySelector('.sd-stick'); if (!sd) return; for (const c of sd.children) if (!c.classList.contains('ts-veil')) { c.style.display === '' && c.tagName === 'PICTURE' && (c.style.display = 'block'); c.style.transformOrigin = '30% 52%'; if (!c.dataset.t0) c.dataset.t0 = '1'; c.style.translate = v ? v[0] : ''; c.style.scale = v ? v[1] : ''; c.style.transition = RM ? '' : 'translate 1s cubic-bezier(.4,0,.2,1), scale 1s cubic-bezier(.4,0,.2,1)'; } }
  const LB0 = { c: BGF.none.slice(), r: 0, on: 0 }; function bgLan(k, dt) { const on = k !== 'none' && AC.s === 'lantern'; if (!bdOK || (!on && LB0.r <= .002)) { if (LB0.on) { LB0.on = 0; LB0.r = 0; LB0.c = BGF.none.slice(); bgK = 'none'; bgA = BGF.none; bgIn = null; bgP = 1; bgF('none'); } return false; } if (!LB0.on) { if (bgIn || bgK !== 'none') return false; LB0.on = 1; } if (!VL) bgF('none');
    const B = on ? LBG[k] || BGF[k] : LB0.c, a = 1 - Math.exp(-dt * 4.2); LB0.c = LB0.c.map((v, i) => v + (B[i] - v) * a); LB0.r += ((on ? 1 : 0) - LB0.r) * (1 - Math.exp(-dt * (on ? 3.6 : 9))); const v = (LT.s || V(0, 1, 0)).clone().project(cam), b = CVR, X = (v.x * .5 + .5) * b.width + b.left, Y = (-v.y * .5 + .5) * b.height + b.top, R = Math.min(innerWidth * .95, 620) * (k === 'civil' ? 1.15 : .95) * LB0.r; const st = [0, .25, .45, .62, .78, .9, 1].map(t => `rgba(0,0,0,${(1 - t * t * (3 - 2 * t)).toFixed(3)}) ${(R * t).toFixed(0)}px`).join(','); vset(VL[0], 'none', 'none'); vset(VL[1], fstr(LB0.c), `radial-gradient(circle at ${X.toFixed(0)}px ${Y.toFixed(0)}px,${st})`); bgK = k; return true; }
  /* 灯りの中の色：昔の地図＝灯の下の古い紙の色／地層＝土の赤み／工学の目＝図面の青 */
  const LBG = { oldmap: [0, 2.1, 1.02, .75, 0, 1.7, 1.1, 1], strata: [.05, 1.85, 1.05, .8, -20, 1.9, 1.05, 1], civil: [.1, 2.3, 1.12, 0, 0, 1.7, 1.1, 1] };
  function bgStep(k, dt) { bgView(SC && AMT > .5 ? SC.id : ''); if (k === 'record' && SC) k = SC.id in LBG ? SC.id : k; if (bgLan(k, dt)) return;
    if (!bdOK || RM) { if (k !== bgK) { bgK = k; bgA = bgC.slice(); bgP = 0; } if (bgP < 1) { bgP = Math.min(1, bgP + dt / (RM ? .05 : 1)); const t = THREE.MathUtils.smoothstep(bgP, 0, 1); bgC = BGF[k].map((v, i) => bgA[i] + (v - bgA[i]) * t); } const st = fstr(bgC); if (st !== bgS) { bgS = st; bgF(st); } return; }
    if (!VL) bgF('none');
    if (k !== bgK) { if (bgIn && bgP < 1) { /* 途中で次へ：いま広がっている面を短く収めてから続ける */ bgIn.q = k; } else { bgA = BGF[bgK]; bgK = k; bgP = 0; bgIn = { q: null, o: 1 }; const L = SC ? objs(SC)[0] : null, v = (L ? L.p() : V(AX, 1.4, -.5)).project(cam), b = CVR; VP = [(v.x * .5 + .5) * b.width + b.left, (-v.y * .5 + .5) * b.height + b.top]; } }
    if (!bgIn || !bgOn) { if (bgIn && !bgOn) { bgP = 1; bgIn = null; bgF(fstr(BGF[bgK])); } return; }
    const fast = AMT < .5 || bgIn.q ? .16 : bgIn.f ? .2 : 1; bgP = Math.min(1, AC.s === 'dial' && AC.P < 1 && fast === 1 ? Math.max(bgP, AC.P) : bgP + dt / fast); const D = Math.hypot(innerWidth, innerHeight), e = bgP * bgP * (1.6 - .6 * bgP), r1 = D * 1.25 * e, r0 = Math.max(0, r1 - D * .42), g = (a, b) => `radial-gradient(circle at ${VP[0].toFixed(0)}px ${VP[1].toFixed(0)}px,${a} ${r0.toFixed(0)}px,rgba(0,0,0,.5) ${((r0 + r1) / 2).toFixed(0)}px,${b} ${Math.max(1, r1).toFixed(0)}px)`;
    const a = bgA, B = BGF[bgK], t = THREE.MathUtils.smoothstep(bgP, 0, .5), mid = B.map((v, i) => i < 3 || i > 5 ? a[i] + (v - a[i]) * (.5 + .5 * t) : a[i] * 0 + (i === 5 ? a[5] + (v - a[5]) * t : i === 3 ? a[3] + (v - a[3]) * t : v)); /* 先に明暗、あとから色 */
    vset(VL[0], fstr(a), g('transparent', '#000')); vset(VL[1], fstr(mid), g('#000', 'transparent'));
    if (bgP >= 1) { const nx = bgIn.q; bgIn = null; bgLast = fstr(B); vset(VL[0], bgLast, 'none'); vset(VL[1], 'none', 'none'); if (nx && nx !== bgK) { bgStep(nx, 0); } } }
  let bgLast = 'none', bgOn = false;
  /* 移る途中は、新しい見え方を丸くやわらかな縁で、碧の視線の先から外へ広げる（二枚の透明な面に色の式を掛ける）。終わったら一枚に戻す */
  let VL = null, VP = [50, 50]; const bdOK = CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
  const vset = (e, f, m) => { if (e.F !== f) { e.F = f; e.style.webkitBackdropFilter = e.style.backdropFilter = f; e.style.display = f === 'none' ? 'none' : ''; } if (e.M !== m) { e.M = m; e.style.webkitMaskImage = e.style.maskImage = m; } };
  function bgF(f) { if (f !== undefined) bgLast = f; const sd = document.querySelector('.sd-stick'); if (!sd) return;
    if (bdOK) { if (!VL) { VL = [0, 1].map(() => { const d = el('div', 'ts-veil'); d.style.display = 'none'; d.F = 'none'; sd.appendChild(d); return d; }); } const g = bgOn ? bgLast : 'none'; vset(VL[0], g, 'none'); vset(VL[1], 'none', 'none'); return; }
    if (sd.dataset.f0 === undefined) { sd.style.removeProperty('filter'); const b = getComputedStyle(sd).filter; sd.dataset.f0 = b === 'none' ? '' : b; }
    sd.style.transition = 'opacity .3s linear'; const g = bgOn && bgLast !== 'none' ? bgLast : ''; if (g) sd.style.setProperty('filter', (sd.dataset.f0 + ' ' + g).trim(), 'important'); else sd.style.removeProperty('filter'); }
  const fstr = c => c.every((v, i) => Math.abs(v - BGF.none[i]) < .002) ? 'none' : `grayscale(${c[0].toFixed(3)}) brightness(${c[1].toFixed(3)}) contrast(${c[2].toFixed(3)}) sepia(${c[3].toFixed(3)}) hue-rotate(${c[4].toFixed(1)}deg) saturate(${c[5].toFixed(3)}) brightness(${c[6].toFixed(3)}) contrast(${c[7].toFixed(3)})`;
  new IntersectionObserver(x => { x.forEach(k => { bgOn = k.isIntersecting; bgF(); }); }, { threshold: .15 }).observe(box);
  document.addEventListener('visibilitychange', run);
  backFromWood();
}
