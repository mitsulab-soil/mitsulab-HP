/* © mitsulab. HP「02 開発 ① 道具」：森の空き地で、碧の周りに浮かぶ道具に触れると、碧がそれを手に持って試す 3D の場面（2026-12-08 本人）。
   道具は 6 つ（似たものを一つにまとめ、中で切りかえる）。画面の文字と印は細い線の HUD（淡い青緑）。見え方の変化は確かめた事実にもとづく模式（誇張しない）。
   画面に入る手前で読みはじめ、画面の外では描かない。背景は透過（氷川の 3D の上）。 */
import * as THREE from 'three';
import { makeTool, toolEnv, breathe } from './tool-shapes.js?v=1212t';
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
      { id: 'dog', g: 'dog', ja: '犬', en: 'Dog', cr: '犬の 3D：quander「Animated Dog, Shiba Inu」CC BY 4.0（軽くして使用）', s: '犬の目で色を受ける細胞は二種類（約 429・555 nm）。人の三種類より一つ少ないので、赤と緑が近い色に見える（模式）。細かい所も人よりぼやける。黄色い花と緑の草が、同じような色に寄っていく。色が頼れないとき、犬は何で花を見分けている？', se: 'A dog’s eye has two kinds of colour cells (about 429 and 555 nm), one fewer than ours, so red and green look alike (a model), and fine detail is blurrier. Yellow flowers and green grass drift towards the same colour. When colour can’t be trusted, how does a dog tell a flower apart?' },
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
  css.textContent = `#s8Stage{position:relative;margin:1.2em auto 2.4em;max-width:980px}
#s8Stage .ts-wrap{position:relative}
#s8Stage .ts-cv{transition:filter .35s ease;display:block;width:100%;aspect-ratio:16/9;touch-action:pan-y;cursor:default;outline:none}
#s8Stage .ts-hud{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#s8Stage .ts-nm{position:absolute;left:0;top:0;opacity:0;transition:opacity .6s;display:flex;flex-direction:column;align-items:center;white-space:nowrap;font:400 12.5px/1.3 "Shippori Mincho",serif;letter-spacing:.1em;color:#e9e6dd;text-shadow:0 0 3px #000,0 0 10px rgba(0,0,0,.9)}
#s8Stage .ts-nm i{display:block;width:1px;height:12px;margin-bottom:5px;background:linear-gradient(rgba(143,227,234,0),rgba(143,227,234,.75))}
@media(max-width:759px){#s8Stage .ts-nm{font-size:12px;letter-spacing:0}#s8Stage .ts-nm.l{align-items:flex-start}#s8Stage .ts-nm.r{align-items:flex-end}#s8Stage .ts-nm i{height:8px;margin-bottom:3px}}
#s8Stage .ts-tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .5s;white-space:nowrap;font:500 11px/1.35 "Shippori Mincho",serif;letter-spacing:.06em;color:#e4fbf8;text-shadow:0 0 3px #000,0 0 8px rgba(0,0,0,.95),0 0 16px rgba(0,0,0,.8)}
#s8Stage .ts-tag.on{opacity:1}@media(max-width:600px){#s8Stage .ts-tag span{left:4px;width:max-content;max-width:150px;white-space:nowrap;letter-spacing:0;padding:3px 4px}#s8Stage .ts-tag small{display:none!important}#s8Stage .ts-tag b{width:8px}}#s8Stage .ts-lead,#s8Stage .ts-more{display:none!important}#s8Stage .open .ts-lead,#s8Stage .open .ts-more{display:block!important}#s8Stage .ts-plus{background:none;border:0;color:#9fe6dc;font-size:16px;min-width:44px;min-height:44px;cursor:pointer;padding:0}#s8Stage .ts-hud{display:block;position:static!important;inset:auto!important;width:280px;margin:.2em 0 .1em;max-width:100%;height:auto}#s8Stage .ts-fn{display:block;font-style:normal;font-size:1.25em;letter-spacing:.08em;color:#bff0ff;text-shadow:0 0 3px #000,0 0 12px #000,0 0 10px rgba(99,205,242,.5);margin:.15em 0 .35em}
#s8Stage .ts-cmp{position:absolute;left:0;top:0;opacity:0;pointer-events:none;border:1px solid rgba(159,230,220,.45);transition:opacity .6s}#s8Stage .ts-cmp.on{opacity:1}#s8Stage .ts-cmp span{position:absolute;left:8px;top:6px;font:500 13px/1.3 \"Shippori Mincho\",serif;letter-spacing:.1em;color:#e8f6f4;text-shadow:0 1px 4px #000}
#s8Stage .ts-tag i{position:absolute;left:-3px;top:-3px;width:5px;height:5px;border:1px solid #9fe6dc;border-radius:50%}
#s8Stage .ts-tag b{position:absolute;left:2px;top:2px;width:18px;height:1px;background:rgba(159,230,220,.7);transform-origin:0 0;transform:rotate(-35deg)}
#s8Stage .ts-tag span{position:absolute;left:16px;top:-26px;padding:3px 7px;font-weight:500}
#s8Stage .ts-tag span::before,#s8Stage .ts-tag span::after{content:"";position:absolute;width:6px;height:6px;border:1px solid rgba(159,230,220,.85)}
#s8Stage .ts-tag span::before{left:0;top:0;border-right:0;border-bottom:0}
#s8Stage .ts-tag span::after{right:0;bottom:0;border-left:0;border-top:0}
#s8Stage .ts-tag small{display:block!important;font-size:11px!important;font:11px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#c8f6f0;margin-top:1px}
#s8Stage .ts-ctl{display:flex;align-items:center;gap:.7em;min-height:44px;margin:.3em 0;font:12.5px/1.3 "Shippori Mincho",serif;color:#dff6f2;text-shadow:0 0 4px #000;pointer-events:auto}#s8Stage .ts-knob{width:56px;height:56px;border-radius:50%;border:1px solid rgba(143,227,234,.8);box-shadow:0 0 12px rgba(99,205,242,.35);position:relative;touch-action:none;cursor:grab;transform:rotate(calc(var(--a,1)*270deg - 135deg))}#s8Stage .ts-knob::after{content:"";position:absolute;left:50%;top:5px;width:2px;height:16px;margin-left:-1px;background:#bff0ff}#s8Stage .ts-pad{position:relative;flex:1;max-width:220px;height:56px;border:1px dashed rgba(143,227,234,.6);touch-action:none;cursor:crosshair}#s8Stage .ts-c-record .ts-pad{max-width:64px;height:88px}#s8Stage .ts-pad i{position:absolute;left:0;right:0;top:0;height:calc(var(--a,1)*100%);background:linear-gradient(rgba(143,227,234,0),rgba(143,227,234,.35))}#s8Stage .ts-c-feel .ts-pad i{height:100%;opacity:var(--a,1)}#s8Stage .ts-hold{min-height:44px;padding:0 1em;background:none;border:1px solid rgba(143,227,234,.7);color:#dff6f2;font:12.5px "Shippori Mincho",serif;letter-spacing:.06em;cursor:pointer;touch-action:none}
#s8Stage .ts-ctl input{flex:1;max-width:220px;height:44px;accent-color:#8fe3ea;cursor:pointer}
#s8Stage .ts-ql{display:block;opacity:0;transition:opacity .8s;font-weight:500;font-family:"Shippori Mincho",serif;letter-spacing:.06em;color:#f4f1e8;text-shadow:0 0 4px #000,0 1px 10px rgba(0,0,0,.9);padding:.4em 0}#s8Stage .ts-ql.on{opacity:1}
#s8Stage .ts-nm{display:none!important}#s8Stage .ts-row:not(.ts-sub) button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:.45em .9em;border-bottom:0;border-left:1px solid rgba(196,226,242,.25)}#s8Stage .ts-row:not(.ts-sub) button b{font-weight:500}#s8Stage .ts-row:not(.ts-sub) button small{font-size:12px;letter-spacing:.04em;line-height:1.5;color:rgba(226,240,246,.78);text-shadow:0 0 3px #000,0 1px 6px #000}#s8Stage .ts-row:not(.ts-sub) button[aria-pressed=true]{border-left-color:#9fe6dc}#s8Stage .ts-row:not(.ts-sub) button.ts-first::after{display:none}
@media(min-width:760px){#s8Stage{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:0 22px;align-items:start;max-width:1100px!important}#s8Stage .ts-cv{aspect-ratio:auto!important;height:min(84vh,860px)}#s8Stage .ts-side{position:relative;z-index:3}#s8Stage .ts-side .ts-row{flex-direction:column;flex-wrap:nowrap;align-items:stretch;margin:0;gap:2px}#s8Stage .ts-side .ts-sub{flex-direction:row;flex-wrap:wrap;margin-top:10px;gap:6px}#top #s8Stage .ts-side .ts-say{position:static!important;width:auto!important;margin:12px 0 0!important;padding:0!important;font-size:13px;line-height:1.75}#top #s8Stage .ts-side .ts-q{width:auto;margin:.4em 0 0;text-align:left;font-size:13px;min-height:0}#s8Stage .ts-side .ts-row:not(.ts-sub) button{padding:.3em .8em}#s8Stage .ts-side .ts-row:not(.ts-sub) button small{font-size:11.5px;letter-spacing:0}}
@media(max-width:759px){#s8Stage .ts-side .ts-row:not(.ts-sub){display:grid!important;grid-template-columns:1fr 1fr;gap:6px 8px;padding:0 14px;max-width:none;margin:.5em 0 0}#s8Stage .ts-side .ts-row:not(.ts-sub) button{white-space:normal!important;padding:.4em .6em;min-width:0}#s8Stage .ts-side .ts-row:not(.ts-sub) button small{font-size:11px;letter-spacing:0}}
#s8Stage .ts-row{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin:.4em auto 0;padding:0;max-width:40em}
#s8Stage .ts-row button{min-height:44px;min-width:44px;padding:0 .9em;background:none;border:0;border-bottom:1px solid transparent;color:rgba(232,244,250,.85);font:inherit;font-family:"Shippori Mincho",serif;font-size:15px;letter-spacing:.08em;cursor:pointer;text-shadow:0 1px 6px rgba(0,0,0,.7)}
#s8Stage .ts-row button[aria-pressed=true]{color:#fff;border-bottom-color:rgba(196,226,242,.85)}
#s8Stage .ts-sub{min-height:44px;margin-top:2px}
#s8Stage .ts-sub button{position:relative;font-size:14px;color:#e4fbf8;padding:0 1.1em;min-height:44px;border:1px solid rgba(143,227,234,.45)!important;background:none;letter-spacing:.08em;text-shadow:0 0 4px #000}#s8Stage .ts-sub button[aria-pressed=true]{border-color:rgba(191,240,255,.95)!important;box-shadow:0 0 12px rgba(99,205,242,.35),inset 0 0 10px rgba(99,205,242,.18)}#s8Stage .ts-sub{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
#s8Stage .ts-sub button::before,#s8Stage .ts-sub button::after{content:"";position:absolute;width:6px;height:6px;border:1px solid rgba(159,230,220,.6);opacity:0}
#s8Stage .ts-sub button::before{left:2px;top:10px;border-right:0;border-bottom:0}
#s8Stage .ts-sub button::after{right:2px;bottom:10px;border-left:0;border-top:0}
#s8Stage .ts-sub button[aria-pressed=true]{border-bottom-color:transparent;color:#eafffb}
#s8Stage .ts-sub button[aria-pressed=true]::before,#s8Stage .ts-sub button[aria-pressed=true]::after{opacity:1}
#s8Stage .ts-row button:focus-visible{outline:1px solid rgba(196,226,242,.8)}
#s8Stage .ts-row button.ts-first{animation:tsFirst 2.4s ease-in-out infinite}#s8Stage .ts-row button.ts-first::after{content:attr(data-hint);display:block;font-size:11.5px;letter-spacing:.12em;color:rgba(201,244,238,.85);line-height:1.2;margin-top:-2px}
@keyframes tsFirst{0%,100%{text-shadow:0 1px 6px rgba(0,0,0,.7)}50%{text-shadow:0 0 12px rgba(159,230,220,.9),0 1px 6px rgba(0,0,0,.7)}}
@media(prefers-reduced-motion:reduce){#s8Stage .ts-row button.ts-first{animation:none}}
#top #s8Stage .ts-say{position:absolute!important;left:0;right:0;bottom:0;margin:0 auto!important;width:min(40em,calc(100% - 32px))!important;padding:0 0 14px;text-align:left!important;font-size:14.5px;line-height:1.85;color:#f6fafc;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 14px rgba(0,0,0,.85);opacity:0;transition:opacity .5s;pointer-events:none}
#s8Stage .ts-say b{text-shadow:0 0 3px #000,0 0 10px #000,0 0 18px rgba(0,0,0,.9);display:block;font:500 12px/1.4 "Shippori Mincho",serif;letter-spacing:.14em;color:#c9f4ee;margin-bottom:.3em}
#s8Stage .ts-steps{position:absolute;left:0;right:0;top:10px;display:flex;justify-content:center;gap:0 1.1em;margin:0;padding:0;list-style:none;font:500 12px/1.4 "Shippori Mincho",serif;letter-spacing:.1em;color:rgba(232,244,250,.55);text-shadow:0 1px 4px rgba(0,0,0,.9);pointer-events:none}
#s8Stage .ts-steps li.on{color:#fff}#s8Stage .ts-steps li.on::before{content:"";display:inline-block;width:5px;height:5px;margin:0 .45em .15em 0;border:1px solid #9fe6dc;border-radius:50%}
#top #s8Stage .ts-q{text-align:center;margin:.2em auto 0;width:min(34em,calc(100% - 32px));font-size:14.5px;line-height:1.85;color:#f2f8fb;text-shadow:0 1px 8px rgba(0,0,0,.8);min-height:2.6em}
#s8Stage .ts-say .ts-more{display:block;margin-top:.35em;font-size:.86em;line-height:1.75;color:#e2ecf2}
#s8Stage .ts-q details summary{display:inline-flex;align-items:center;min-height:44px;cursor:pointer;list-style:none;font-family:"Shippori Mincho",serif;letter-spacing:.1em;color:#c9f4ee}
#s8Stage .ts-q details summary::-webkit-details-marker{display:none}
#s8Stage .ts-q .ts-qq{display:block;margin:.2em 0 .1em}
#s8Stage .ts-q b{font-weight:500;color:#c9f4ee;font-family:"Shippori Mincho",serif;letter-spacing:.1em;margin-right:.5em}
#top #s8Stage .ts-say.on{opacity:1}
#s8Stage .ts-q a{display:inline-block;min-height:44px;line-height:44px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(196,226,242,.7);font-family:"Shippori Mincho",serif;letter-spacing:.06em}
@media(max-width:759px){#s8Stage .ts-cv{aspect-ratio:4/5}#s8Stage .ts-row button{font-size:14px;padding:0 .6em}#top #s8Stage .ts-say{font-size:13px;line-height:1.75}#top #s8Stage .ts-q{font-size:13.5px;min-height:0;margin-top:0}#s8Stage .ts-row:not(.ts-sub){display:grid;grid-template-columns:repeat(2,1fr);gap:0;max-width:none}#s8Stage .ts-row:not(.ts-sub) button{font-size:13px;letter-spacing:.04em;padding:0 .1em;white-space:nowrap}#s8Stage .ts-sub{gap:0 2px}#s8Stage .ts-sub button{min-width:0}#s8Stage .ts-sub{min-height:0}#s8Stage .ts-sub button{font-size:12px;padding:0 .6em}#top #s8Stage .ts-say{font-size:12.5px;line-height:1.7;padding-bottom:8px}#s8Stage .ts-steps{font-size:11px;gap:0 .7em}#s8Stage .ts-cv{aspect-ratio:3/4}#s8Stage .ts-tag{font-size:10px}#s8Stage .ts-row:not(.ts-sub){row-gap:8px;margin-top:.9em}#s8Stage .ts-sub{gap:8px 10px;margin-top:.7em}}
@media(max-width:759px){#s8Stage.ts-picked .ts-cv{aspect-ratio:20/21!important}#s8Stage.ts-picked .ts-side .ts-row:not(.ts-sub){grid-template-columns:repeat(3,1fr);gap:4px 6px;margin-top:.5em}#s8Stage.ts-picked .ts-side .ts-row:not(.ts-sub) button{min-height:40px;padding:.2em .35em;justify-content:center}#s8Stage.ts-picked .ts-side .ts-row:not(.ts-sub) button b{font-size:11.5px;letter-spacing:0}#s8Stage.ts-picked .ts-side .ts-row:not(.ts-sub) button small{display:none}#s8Stage.ts-picked .ts-sub{margin-top:.45em;gap:6px 8px}#s8Stage.ts-picked .ts-sub button{min-height:40px}#top #s8Stage.ts-picked .ts-q{margin-top:.2em}#top #s8Stage.ts-picked .ts-q a{min-height:40px;line-height:40px}}
#s8Stage .ts-row:not(.ts-sub) button{flex-direction:row!important;align-items:center!important;gap:10px}#s8Stage .ts-tx{display:flex;flex-direction:column;min-width:0}#s8Stage .ts-ic{flex:none;width:52px;height:52px;opacity:0;transition:opacity .8s,transform .8s}#s8Stage .ts-ic.on{opacity:1}#s8Stage .ts-row:not(.ts-sub) button[aria-pressed=true] .ts-ic{opacity:.18;transform:scale(.8)}
@media(max-width:759px){#s8Stage .ts-ic{width:46px;height:46px}#s8Stage .ts-row:not(.ts-sub) button{gap:6px}#s8Stage.ts-picked .ts-side .ts-row:not(.ts-sub) button{flex-direction:column!important;gap:0;padding:.1em .2em}#s8Stage.ts-picked .ts-ic{width:40px;height:40px}#s8Stage.ts-picked .ts-tx{align-items:center}}`;
  document.head.appendChild(css);
  const wrap = document.createElement('div'); wrap.className = 'ts-wrap';
  const cmp = document.createElement('div'); cmp.className = 'ts-cmp'; cmp.innerHTML = '<span></span>';
  const cv = document.createElement('canvas'); cv.className = 'ts-cv'; cv.setAttribute('role', 'img');
  const hud = document.createElement('div'); hud.className = 'ts-hud'; hud.setAttribute('aria-hidden', 'true');
  wrap.append(cv, hud, cmp);
  const row = document.createElement('div'); row.className = 'ts-row'; row.setAttribute('role', 'group');
  const sub = document.createElement('div'); sub.className = 'ts-row ts-sub'; sub.setAttribute('role', 'group');
  const say = document.createElement('p'); say.className = 'ts-say'; say.setAttribute('aria-live', 'polite');
  const steps = document.createElement('ol'); steps.className = 'ts-steps'; steps.setAttribute('aria-hidden', 'true');
  const qd = document.createElement('div'); qd.className = 'ts-q';
  wrap.append(steps, say); const side = document.createElement('div'); side.className = 'ts-side'; side.append(row, sub); box.append(wrap, side, qd); { const mq = matchMedia('(min-width:760px)'), place = () => { if (mq.matches) side.append(say, qd); else { wrap.append(say); box.append(qd); } }; place(); mq.addEventListener && mq.addEventListener('change', place); }
  /* 12-10 本人「ストーリーテリングを明確に」：碧が渡す → あなたが使う → 景色が変わる → 外で確かめる（『リードタイム・ゼロ』の六つの目） */
  const STEP = [['碧が渡す', 'Aoi hands it over'], ['使う', 'You use it'], ['景色が変わる', 'The view changes'], ['外で確かめる', 'Check outside']];
  function stepOn(n) { const en = EN(); steps.innerHTML = ''; STEP.forEach((x, i) => { const li = document.createElement('li'); li.textContent = en ? x[1] : x[0]; if (i === n) li.className = 'on'; steps.appendChild(li); }); }
  const btns = T.map((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<canvas class="ts-ic" aria-hidden="true"></canvas><span class="ts-tx"><b></b><small></small></span>'; if (i === 0) b.classList.add('ts-first'); b.onclick = () => { btns.forEach(x => x.classList.remove('ts-first')); pick(t.id); }; row.appendChild(b); return b; });
  let cur = null, mode = null, started = false, ready = false, vis = false;
  /* 現れ方：何もない所から舞台が広がり、碧、道具の順に空気に包まれて現れる（2026-12-09 本人） */
  let app0 = -1, avDone = false, puffs = null, puffTex = null;
  const LENS = { dog: 'sight', pit: 'sight', hear: 'hear', time: 'time', koyomi: 'koyomi', gardener: 'role', entom: 'role', child: 'role' };
  const Q = { sight: ['外に出たら、花の真ん中をのぞいてみて。蜂にはそこが印に見えている。', 'Outside, look into the centre of a flower: to a bee it is a sign.'],
      dog: ['赤い実と緑の葉が並ぶ所を見かけたら、色を見ずに形だけで見分けてみて。', 'Where red berries meet green leaves, try telling them apart by shape alone.'],
      pit: ['日なたの石と日かげの石に、そっと手をかざしてみて。温かさの違いが景色になる。', 'Hold your hand over a sunny stone and a shaded one: warmth becomes a view.'],
      hear: ['夕方の空を見上げて。音のない所で、コウモリが鳴いているかもしれない。', 'Look up at the dusk sky: a bat may be calling where you hear nothing.'],
      time: ['落ちる葉を一枚、目で追ってみて。ほかの生き物には、どれだけの速さだろう。', 'Follow one falling leaf with your eyes: how fast is it for another creature?'],
      koyomi: ['今日、太陽はどこから昇った？ 明日の朝、確かめてみて。', 'Where did the sun rise today? Check tomorrow morning.'],
      oldmap: ['いつもの道は、昔から道だった？ 曲がり方に手がかりがある。', 'Was your usual street always a street? The bends hold clues.'],
      strata: ['崖や工事の穴を見かけたら、土の色の重なりを数えてみて。', 'At a cutting or a dig, count the bands of soil colour.'],
      civil: ['雨の日、水がどこへ流れていくかを見てみて。', 'On a rainy day, watch where the water goes.'],
      language: ['いつもの景色の中で、名前を知らないものを一つ探してみて。', 'In your usual view, find one thing whose name you do not know.'],
      gardener: ['帰り道の植え込みで、最近刈られた所を探してみて。', 'On your way home, find where a hedge was recently cut.'],
      entom: ['花の前で一分だけ止まって、来る虫を数えてみて。', 'Stand by a flower for one minute and count the insects that come.'],
      child: ['同じ道を、しゃがんで子どもの目の高さで見てみて。', 'Crouch and look at the same street from a child’s eye height.'],
      touch: ['帰り道、木の幹に手のひらを当ててみて。', 'On your way home, lay your palm on a tree trunk.'],
      magnet: ['北はどっち？ 地図を見ずに当ててから、確かめてみて。', 'Which way is north? Guess before you check.'] };
  function hudSVG(tid, mid) { /* 12-10 本人「説明書きはグラフィックで」：機能を図で示す HUD。線・色・書体は 図の決まり_線と色と層 に合わせる */
    const C = '#8fe3ea', G = '#8d918f', W0 = '#e9e6dd', w = 280, h = 74; let b = '';
    const ln = (x1, y1, x2, y2, c = G, o = 1, d = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${c === C ? 1.2 : .8}" opacity="${o}" ${d ? `stroke-dasharray="${d}"` : ''}/>`;
    const tx = (x, y, t, c = G, a = 'start') => `<text x="${x}" y="${y}" fill="${c}" font-size="11" letter-spacing=".12em" text-anchor="${a}">${t}</text>`;
    const band = (x1, x2, y, c, o) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="8" fill="${c}" opacity="${o}"/>`;
    if (tid === 'see') { const X = nm => 10 + (nm - 300) / 500 * 260; b += ln(10, 44, 270, 44); [300, 400, 500, 600, 700, 800].forEach(n => { b += ln(X(n), 44, X(n), 48) + tx(X(n), 60, n === 800 ? 'IR' : n, G, 'middle'); }); b += band(X(400), X(700), 30, W0, .18) + tx(X(700) - 2, 26, 'HUMAN', G, 'end');
      if (mid === 'sight') { [[344, 'UV'], [436, 'B'], [544, 'G']].forEach(([n, l]) => { b += band(X(n) - 14, X(n) + 14, 14, C, .35) + tx(X(n), 10, l, C, 'middle'); }); }
      else if (mid === 'dog') { [429, 555].forEach(n => { b += ln(X(n), 12, X(n), 40, C) + tx(X(n), 9, n + ' nm', C, 'middle'); }); }
      else { b += band(X(720), X(800), 14, C, .4) + tx(X(760), 9, 'HEAT', C, 'middle'); } }
    else if (tid === 'listen') { const X = f => 10 + (Math.log10(f) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20)) * 260; b += ln(10, 44, 270, 44); [[20, '20'], [200, '200'], [2000, '2k'], [20000, '20k'], [200000, '200k Hz']].forEach(([f, l]) => { b += ln(X(f), 44, X(f), 48) + tx(X(f), 60, l, G, 'middle'); }); b += band(X(20), X(20000), 30, W0, .18) + tx(X(20) + 2, 26, 'HUMAN', G);
      const k = /20/.test(mid) ? 20 : 10; b += band(X(30000), X(110000), 14, C, .35) + `<path d="M${X(60000)} 22 Q${X(60000) - 20} 30 ${X(60000 / k)} 34" stroke="${C}" stroke-width="1.2" fill="none"/>` + tx(X(60000), 10, '×1/' + k, C, 'middle'); }
    else if (tid === 'clock') { const n = { time: 24, pigeon: 60, gecko: 12 }[mid] || 24, cd = { time: 'FLY · ×4', pigeon: 'CFF ≈ 100 Hz', gecko: 'CFF ≈ 20 Hz' }[mid] || ''; b += tx(10, 22, 'HUMAN', G); for (let i = 0; i <= 6; i++) b += ln(70 + i * 33, 14, 70 + i * 33, 26); b += tx(10, 52, (mid || 'time').toUpperCase(), C); for (let i = 0; i <= n; i++) b += ln(70 + i * 198 / n, 44, 70 + i * 198 / n, 56, C, .8); b += tx(268, 70, '1 s · ' + cd, G, 'end'); }
    else if (tid === 'record') { const lb = { oldmap: 'OLD MAP', strata: 'STRATA', civil: '5 cm' }[mid] || ''; for (let i = 0; i < 4; i++) b += `<path d="M${20 + i * 6} ${18 + i * 12} L${250 + i * 6} ${14 + i * 12}" stroke="${i === 3 ? C : G}" stroke-width="${i === 3 ? 1.2 : .8}" opacity="${.5 + i * .15}" fill="none"/>`; b += tx(268, 64, lb + ' ↓ PAST', C, 'end'); }
    else if (tid === 'words') { const lb = { language: ['花', '石', '草'], gardener: ['剪', '芽', '枝'], entom: ['翅', '脚', '巣'], child: ['?', '!', '…'] }[mid] || ['', '', '']; [70, 140, 210].forEach((x, i) => { b += `<ellipse cx="${x}" cy="34" rx="30" ry="20" stroke="${C}" stroke-width="1.2" fill="${C}" fill-opacity=".1" transform="rotate(${-8 + i * 8} ${x} 34)"/>` + `<text x="${x}" y="39" fill="${W0}" font-size="14" text-anchor="middle">${lb[i]}</text>`; }); b += tx(268, 70, 'NAME → OUTLINE', G, 'end'); }
    else if (tid === 'feel') { if (mid === 'magnet') { for (let i = 0; i < 4; i++) b += `<path d="M20 ${60 - i * 4} C 90 ${10 + i * 6}, 190 ${10 + i * 6}, 260 ${60 - i * 4}" stroke="${i ? G : C}" stroke-width="${i ? .8 : 1.2}" fill="none" opacity="${1 - i * .2}"/>`; b += tx(268, 72, 'GEOMAG', C, 'end'); } else { let d = 'M10 40'; for (let x = 10; x <= 270; x += 4) d += ` L${x} ${40 - (Math.sin(x * .19) * 8 + Math.sin(x * .53) * 4) * (x < 140 ? 1 : .35)}`; b += `<path d="${d}" stroke="${C}" stroke-width="1.2" fill="none"/>` + tx(70, 70, 'ROUGH', C, 'middle') + tx(210, 70, 'SMOOTH', G, 'middle'); } }
    return `<svg class="ts-hud" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Shippori Mincho', serif">${b}</svg>`; }
  /* 12-10 本人「道具を使ったときに機能を実際に操作できるように」：道具ごとに一つ、その働きの強さをその場で動かすつまみ */
  let AMT = 1, DIALSPIN = 0; const e4q = new THREE.Quaternion(); const CTL = { see: ['人の目', '生き物の目', 'Human', 'Creature'], listen: ['聴こえる音', '聴こえない音', 'Audible', 'Unheard'], clock: ['人の速さ', '生き物の速さ', 'Human pace', 'Creature pace'], record: ['いま', '昔', 'Now', 'Past'], words: ['自分', 'なりきる', 'Myself', 'Become'], feel: ['見る', 'さわる', 'See', 'Touch'] };
  function ctl() { const en = EN(), c = CTL[cur.id] || ['弱く', '強く', 'Less', 'More'], d = document.createElement('div'); d.className = 'ts-ctl ts-c-' + cur.id; const l = document.createElement('span'), r = document.createElement('span'); l.textContent = en ? c[2] : c[0]; r.textContent = en ? c[3] : c[1];
    const set = v => { AMT = Math.max(0, Math.min(1, v)); d.style.setProperty('--a', AMT); if (cur && cur.id === 'feel' && navigator.vibrate) navigator.vibrate(Math.round(8 + AMT * 22)); };
    if (cur.id === 'clock') { /* ダイヤル：回す */ const k = document.createElement('div'); k.className = 'ts-knob'; k.setAttribute('role', 'slider'); k.tabIndex = 0; k.setAttribute('aria-label', en ? 'Turn the dial' : 'ダイヤルを回す'); let a0 = null; const ang = e => { const b = k.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }; k.onpointerdown = e => { a0 = ang(e); k.setPointerCapture(e.pointerId); }; k.onpointermove = e => { if (a0 === null) return; const a = ang(e); let da = a - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; a0 = a; set(AMT + da / (Math.PI * 1.5)); }; k.onpointerup = () => a0 = null; k.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(AMT + .1); if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(AMT - .1); }; d.append(l, k, r); }
    else if (cur.id === 'record' || cur.id === 'feel') { /* スコップ＝下へなぞる・グローブ＝なぞる */ const p = document.createElement('div'); p.className = 'ts-pad'; p.setAttribute('role', 'slider'); p.tabIndex = 0; p.setAttribute('aria-label', cur.id === 'record' ? (en ? 'Drag down into the past' : '下へなぞって昔へ') : (en ? 'Stroke to feel' : 'なぞって手ざわりを感じる')); const g = document.createElement('i'); p.append(g); let on = false, lx = 0, ly = 0; p.onpointerdown = e => { on = true; lx = e.clientX; ly = e.clientY; p.setPointerCapture(e.pointerId); }; p.onpointermove = e => { if (!on) return; if (cur.id === 'record') { const b = p.getBoundingClientRect(); set((e.clientY - b.top) / b.height); } else { const v = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; set(Math.min(1, AMT * .7 + v / 40)); } }; p.onpointerup = () => { on = false; }; p.onkeydown = e => { if (e.key === 'ArrowDown') set(AMT + .1); if (e.key === 'ArrowUp') set(AMT - .1); }; d.append(l, p, r); }
    else if (cur.id === 'see' || cur.id === 'words') { /* メガネ＝種の切りかえ・ぼうし＝立場を選ぶ：下の札で切りかえる。ここでは人の見え方と見比べる押しボタン */ const b = document.createElement('button'); b.type = 'button'; b.className = 'ts-hold'; b.textContent = en ? 'Hold: back to ' + c[2] : '押すあいだ' + c[0] + 'に戻る'; const dn = () => set(0), up = () => set(1); b.onpointerdown = dn; b.onpointerup = up; b.onpointerleave = up; d.append(b); }
    else { /* ヘッドホン＝帯域のつまみ */ const i = document.createElement('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(AMT * 100); i.setAttribute('aria-label', en ? c[2] + ' to ' + c[3] : c[0] + 'から' + c[1] + 'へ'); i.oninput = () => set(i.value / 100); d.append(l, i, r); }
    d.style.setProperty('--a', AMT); return d; }
  function caption() { const en = EN(), m = mode; say.innerHTML = ''; const h = document.createElement('b'); h.textContent = (en ? cur.en + ' · ' + m.en : cur.ja + '・' + m.ja); { const t = en ? m.se : m.s, k = en ? t.indexOf('. ') : t.indexOf('。'), lead = k > 0 ? t.slice(0, k + 1) : t, rest = k > 0 ? t.slice(k + 1).trim() : ''; const FN = { sight: [j => j + 'の見え方になる', j => 'See as a ' + j], hear: [() => '聴こえない音が聴こえる', () => 'Hear the unheard'], time: [j => j + 'の時間の速さで見る', j => 'See at a ' + j + '’s speed'], strata: [() => '足もとの昔が見える', () => 'See the past underfoot'], language: [j => '「' + j + '」の見方になりきる', j => 'See as ' + j], touch: [() => '手ざわりが目に見える', () => 'See what touch feels'] }, fz = FN[m.g] || FN[cur.id]; if (fz) { const f = document.createElement('i'); f.className = 'ts-fn'; f.textContent = '▸ ' + fz[en ? 1 : 0](en ? m.en : m.ja); say.append(h, f); } else say.append(h); { const hd = document.createElement('div'); hd.innerHTML = hudSVG(cur.id, m.id); say.append(hd.firstChild); } { const L = document.createElement('span'); L.className = 'ts-lead'; L.textContent = lead; say.append(L); const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'ts-plus'; pb.textContent = '＋'; pb.setAttribute('aria-label', en ? 'More' : 'くわしく'); pb.onclick = () => say.classList.toggle('open'); say.append(pb); } if (rest) { const r = document.createElement('span'); r.className = 'ts-more'; r.textContent = rest; say.append(r); } } if (m.cr) { const c = document.createElement('small'); c.style.cssText = 'display:block;font-size:11px;opacity:.75;margin-top:.2em'; c.textContent = m.cr; say.append(c); } say.classList.add('on'); stepOn(2);
    qd.innerHTML = ''; const q = Q[m.g]; if (q) { const p = document.createElement('span'); p.className = 'ts-ql'; p.textContent = en ? q[1] : q[0]; qd.append(p); clearTimeout(qd._t); qd._t = setTimeout(() => p.classList.add('on'), 1400); }
    const a = document.createElement('a'); const EYE = { sight: 'hachi', dog: 'inu', pit: 'hebi', hear: 'koumori' }[m.g], EN2 = { sight: ['ミツバチ', 'honeybee'], dog: ['犬', 'dog'], pit: ['マムシ', 'pit viper'], hear: ['コウモリ', 'bat'] }[m.g]; /* 12-10 本人：生き物の見え方へ森（x/02 の ?eye=）で直接入る */ a.href = EYE ? 'x/02/?eye=' + EYE : 'x/02/?lens=' + (LENS[m.g] || m.g); a.target = '_blank'; a.rel = 'noopener'; a.textContent = EYE ? (en ? 'Walk the forest as a ' + EN2[1] + ' →' : '森を、' + EN2[0] + 'の見え方で歩く →') : (en ? "Try it in the forest →" : "森で、この道具を使ってみる →"); qd.append(a); }
  function hint() { if (cur) return; const en = EN(); say.innerHTML = ''; const h = document.createElement('b'); h.textContent = en ? 'Six eyes, one dawn' : '六つの目で、同じ夜明けを'; say.append(h, document.createTextNode(en ? 'Aoi came from the future with six tools, to see what lies outside what people take in. Pick one below or touch it: she puts it on and the view changes.' : '碧は未来から、人の受けとりの外を見るための道具を六つ持ってきた。下のボタンか、浮かぶ道具に触れてみて。碧が身につけると、景色が変わる。')); say.classList.add('on'); stepOn(0); qd.textContent = ''; }
  function subRow() { sub.innerHTML = ''; if (!cur || cur.m.length < 2) return; const en = EN(); cur.m.forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.textContent = en ? m.en : m.ja; b.dataset.id = m.id; b.setAttribute('aria-pressed', m === mode ? 'true' : 'false'); b.onclick = () => setMode(m); sub.appendChild(b); }); }
  /* 12-10 本人「道具の説明と碧を 1 画面に。選ぶと道具が現れる」：一覧に名前と一行の説明 */
  const TD = { see: ['ほかの生き物の目で、同じ景色を見る', 'See the same view through another creature’s eyes'], listen: ['人の耳に届かない音を、聴こえる高さで聴く', 'Hear sounds beyond our ears, moved into range'], clock: ['時の刻みの細かさを変えて、景色を見る', 'Change how finely a second is sliced'], record: ['足もとの昔の地図と地層をのぞく', 'Look into old maps and strata underfoot'], words: ['だれかになりきって、景色を語りなおす', 'Become someone else and retell the view'], feel: ['手ざわりと磁力を、目に見える形に', 'See touch and magnetism'] };
  const lang = () => { const en = EN(); btns.forEach((b, i) => { b.querySelector('b').textContent = en ? T[i].en : T[i].ja; const d = TD[T[i].id] || ['', '']; b.querySelector('small').textContent = en ? d[1] : d[0]; }); if (btns[0]) btns[0].dataset.hint = en ? 'tap to try' : '押してみる'; cv.setAttribute('aria-label', en ? 'Aoi in a forest clearing. Choose a tool from the list: it takes shape in her hand and the view changes.' : '森の空き地に碧が立つ 3D。一覧から道具を選ぶと、碧の手もとに道具が現れ、景色が変わる。'); row.setAttribute('aria-label', en ? 'Choose a tool' : '道具を選ぶ'); sub.setAttribute('aria-label', en ? 'Switch inside the tool' : '道具の中で切りかえる'); subRow(); if (cur) { if (say.classList.contains('on')) caption(); } else hint(); };
  new MutationObserver(lang).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); lang();

  /* ---- HUD の札（3D の点に結びつけて、画面に細い線で出す） ---- */
  const TAGS = [];
  function tag(modeId, pos, ja, en, code) { const d = document.createElement('div'); d.className = 'ts-tag'; d.innerHTML = '<i></i><b></b><span></span>'; hud.appendChild(d); TAGS.push({ modeId, pos, ja, en, code, d, sp: d.querySelector('span') }); }

  /* ---- 3D ---- */
  const NAR = () => innerWidth < 760; const SP = () => cv.clientWidth / Math.max(1, cv.clientHeight) < 1;
  let warm = null, koyTag = null, R, S, cam, clock, AV, AVroot, vrm, tools = {}, fx = {}, env = [], leaves, grass, bat, rings = [], mag, civ, flowerCs = [], koy, road, strata, stones = [], leafM, flowerGs = [];
  let tw = 1, actx = null, pickT = -1, holdW = 0, raf = 0, wt = 0, last = 0;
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
    /* 小石 */
    const stoneM = mat(0x6d685c, .08, { roughness: .95 });
    [[1.3, 1.9, .09], [-1.9, .6, .12], [2.4, -.3, .07], [-.9, .3, .06]].forEach(([x, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (wob() - .5) * .3), p.getY(i) * .55, p.getZ(i) * (1 + (wob() - .5) * .3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, stoneM); m.position.set(x, gy(x, z) + r * .2, z); S.add(m); stones.push(m); });
    /* 落ち葉 */
    const LN = SP() ? 26 : 44, lg = new THREE.PlaneGeometry(.05, .035); leafM = mat(0xb07a2a, .05, { side: THREE.DoubleSide }); leaves = new THREE.InstancedMesh(lg, leafM, LN); leaves.userData.p = [];
    for (let i = 0; i < LN; i++) leaves.userData.p.push({ x: (wob() - .5) * 6, z: -2.6 + wob() * 4, y: wob() * 4, v: .18 + wob() * .14, w: wob() * 6, s: .7 + wob() * .6 });
    leaves.visible = false; S.add(leaves);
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
    for (let h = -.15; h <= .151; h += .05) { const pts = []; for (let z = -2.4; z <= 2.4; z += .1) { let x = -h / .05; for (let j = 0; j < 3; j++) x = -(h - .015 * Math.sin(x * 2.1 + z * 1.7)) / .05; if (Math.hypot(x, z) < 3.2) pts.push(new THREE.Vector3(x, gy(x, z) + .012, z)); } if (pts.length > 2) civ.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cm)); }
    const am = new THREE.MeshBasicMaterial({ color: 0x9fd6ef, transparent: true, opacity: 0 }); civ.userData = { cm, am, ar: [] };
    for (const [x, z] of [[-1.6, .9], [-.6, 1.7], [.7, 1.5], [1.5, .3], [-1.2, -.6], [.9, -.9]]) { const a = new THREE.Mesh(new THREE.ConeGeometry(.03, .12, 3), am); a.rotation.z = -Math.PI / 2; a.position.set(x, gy(x, z) + .03, z); a.userData.x0 = x; civ.add(a); civ.userData.ar.push(a); }
    S.add(civ);
    /* 暦：太陽の道（南の空の弧。高さは節気で変わる模式。12-10：夏至・冬至へ回せる） */
    { koy = new THREE.Group(); const km = lineMat(0xfff0c8); koy.add(new THREE.Line(new THREE.BufferGeometry(), km)); const sm = new THREE.MeshBasicMaterial({ color: 0xfff3c8, transparent: true, opacity: 0 }); const sn = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), sm); koy.add(sn); koy.userData = { km, sm, top: new THREE.Vector3(), sn }; S.add(koy); koyArc(-1); }
    /* 昔の地図：足もとに昔の道（破線の模式） */
    { const pts = []; for (let k = 0; k <= 30; k++) { const z = -2.4 + k * .16, x = -1.8 + k * .1 + Math.sin(k * .3) * .25; pts.push(new THREE.Vector3(x, gy(x, z) + .015, z)); } const g = new THREE.BufferGeometry().setFromPoints(pts); road = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xf2d9a8, dashSize: .12, gapSize: .08, transparent: true, opacity: 0 })); road.computeLineDistances(); S.add(road); }
    /* 地層：空き地の手前の断面（表土・下層土・礫） */
    { strata = new THREE.Group(); let y = .62; [[.12, 0x4a3424], [.18, 0x7a5a34], [.22, 0x8f8a80]].forEach(([h, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.6, h, .04), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthTest: false })); m.renderOrder = 5; m.position.set(.75, y - h / 2, .25); y -= h; strata.add(m); }); S.add(strata); }
    { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(.5, 'rgba(255,150,80,.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); warm = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); warm.scale.set(.9, 1.9, 1); warm.visible = false; S.add(warm); }
    /* HUD の札 */
    const F = flowerCs, top = koy.userData.top;
    tag('sight', F[3], '紫外の模様＝蜜のありか', 'UV pattern = nectar guide', 'UV · 300–400nm');
    tag('hear', bat, 'コウモリの声', 'Bat call', ''); TAGS[TAGS.length - 1].dyn = 2;
    
    tag('koyomi', top, '', '', ''); TAGS[TAGS.length - 1].dyn = 3; koyTag = TAGS[TAGS.length - 1];
    tag('oldmap', new THREE.Vector3(-1.1, .05, -.8), '昔の道（模式）', 'Old road (model)', 'MAP · LAYER');
    tag('strata', new THREE.Vector3(1.05, .56, .27), '表土', 'Topsoil', 'L1'); tag('strata', new THREE.Vector3(1.05, .41, .27), '下層土', 'Subsoil', 'L2'); tag('strata', new THREE.Vector3(1.05, .2, .27), '礫の層', 'Gravel', 'L3');
    tag('civil', civ.userData.ar[3], '水の向き', 'Water flow', 'SLOPE 5%');
    tag('language', F[5], '花', 'flower', 'NAME 01'); tag('language', stones[1], '石', 'stone', 'NAME 02'); tag('language', new THREE.Vector3(.9, .15, .3), '草', 'grass', 'NAME 03');
    tag('gardener', new THREE.Vector3(1.4, .15, .1), '草の伸び・刈る高さ', 'Grass growth · cut height', 'VIEW 01'); tag('entom', F[4], '花の中心・来る虫', 'Flower centres · visitors', 'VIEW 02'); tag('child', new THREE.Vector3(-1.6, 1.3, 0), '落ちてくる葉', 'Falling leaves', 'VIEW 03');
    tag('dog', new THREE.Vector3(.82, .86, .35), '犬：色の細胞は二種類', 'Dog: two colour cells', '429 / 555 nm'); tag('sight', new THREE.Vector3(.62, 1.1, 1.55), 'ミツバチ（5 倍に拡大）', 'Honeybee (×5)', 'BODY 12–15 mm'); tag('sight', new THREE.Vector3(1.8, 3.0, -3.2), '空の偏光の向き', 'Sky polarization', 'BEE · E-VECTOR'); tag('pit', new THREE.Vector3(.8, .14, .6), 'マムシ：ピットで熱を受けとる', 'Pit viper: heat via pits', 'IR'); tag('pit', new THREE.Vector3(-.15, 1.35, -.3), '人：温かい', 'Person: warm', 'PIT · IR'); 
    tag('time', new THREE.Vector3(-1.2, 1.9, .2), '', '', ''); TAGS[TAGS.length - 1].dyn = 1;
    tag('touch', stones[0], '石：ざらざら', 'Stone: rough', 'Ra · HIGH'); tag('touch', new THREE.Vector3(-1.3, .4, .5), '葉：なめらか', 'Leaf: smooth', 'Ra · LOW');
    tag('magnet', new THREE.Vector3(.1, .1, -1.3), '磁北（西へ 7.5°）', 'Mag. north (7.5° W)', 'DIP 49°');
    size(); new ResizeObserver(size).observe(cv);
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') cv.style.cursor = hit(e) ? 'pointer' : 'default'; });
    cv.addEventListener('click', e => { const t = hit(e); if (t) pick(t); });
  }
  function koyArc(sk) { if (!koy) return; const k = sk < 0 ? SK : sk, alt = 1 - Math.abs(((k + 6) % 24) - 12) / 12, pts = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40; pts.push(new THREE.Vector3(-Math.cos(a) * 2.6, .9 + Math.sin(a) * (.7 + 1.0 * alt), -2.2)); } koy.children[0].geometry.dispose(); koy.children[0].geometry = new THREE.BufferGeometry().setFromPoints(pts); koy.userData.top.copy(pts[20]); koy.userData.sn.position.copy(pts[20]); }
  function hit(e) { const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(Object.values(tools).filter(t => t.g.visible).map(t => t.hitbox), false)[0]; return h && h.object.userData.id; }
  const CB = { p: new THREE.Vector3(), l: new THREE.Vector3(), f: new THREE.Vector3(), t: new THREE.Vector3(), k: 0 };
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; if (w / h < 1) { cam.fov = 32; cam.position.set(0, 1.2, 4.6); cam.lookAt(0, .5, .1); } else { cam.fov = 24; cam.position.set(-.1, 1.15, 3.2); cam.lookAt(-.18, .88, 0); }  CB.p.copy(cam.position); CB.l.set(w / h < 1 ? 0 : -.18, w / h < 1 ? .5 : .88, w / h < 1 ? .1 : 0); if (w / h < 1 && !NAR()) { /* 12-10 PC：碧を左の段いっぱいに（左下が空かないように） */ cam.position.set(0, 1.12, 3.35); CB.p.copy(cam.position); CB.l.set(0, .8, .1); cam.lookAt(CB.l); } cam.updateProjectionMatrix(); T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); }); }
  /* 道具の置き場：碧の周りに輪になって浮かぶ（胸から腰の高さ・前寄り） */
  /* 12-10 本人「配置と名前の表示を工夫して」：PC は碧の左に開いた三日月の弧（頭の高さから外へ下る・奥と手前を交互にずらす・字幕の段より上）。
     スマホは碧の左右に三つずつ、非対称の段（左は高く、右は低く）。 */
  const SLOT_PC = [[-.62, 1.3, -.1], [-1.0, 1.4, -.55], [-1.36, 1.26, -.1], [-2.0, .9, -.28], [-1.3, .7, .16], [-.82, .76, .3]];
  const SLOT_SP = [[-.74, 1.46, -.25], [-.8, 1.04, -.7], [-.72, .6, -.1], [.4, 1.36, -.6], [.5, .94, -.12], [.4, .52, -.5]];
  /* 12-10 本人「道具は碧の周りに。横に平面的に並べない」：碧を中心にした楕円の輪（胸〜頭の高さ）をゆっくり回る。奥は碧の後ろに隠れて小さく、手前は大きく */
  let orb = 0; const ORX = () => (cam && cam.aspect < 1 ? .5 : .82), ORZ = () => (cam && cam.aspect < 1 ? .4 : .66);
  function slot(i) { if (true) return new THREE.Vector3(cam && cam.aspect < 1 ? -.38 : -.45, 1.02, .02); const a = orb + i * Math.PI / 3, rx = ORX(), rz = ORZ(); return new THREE.Vector3(Math.sin(a) * rx, (cam && cam.aspect < 1 ? .86 : .9) + Math.sin(a * 2 + i) * .06 - Math.cos(a) * .08, Math.cos(a) * rz); }
  function slot0(i) { const sp = cam && cam.aspect < 1, p = (sp ? SLOT_SP : SLOT_PC)[i]; return new THREE.Vector3(p[0], p[1], p[2]); }
  /* 12-10 本人「道具をもっといい感じに」：輪郭にだけ水色の縁光（面はベタに塗らない）。光の量は角度で決まる＝縁ほど強い */
  const RIM = (() => { const q = new URLSearchParams(location.search).get('tr'); return q === 'a' ? [.36, .85] : [.62, 1.0]; })();
  function rim(m) { if (m.userData.rim) return; m.userData.rim = 1; const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '{ float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); gl_FragColor.rgb += vec3(.56, .89, .92) * fr * ' + RIM[0].toFixed(2) + '; }\n#include <dithering_fragment>'); }; m.customProgramCacheKey = () => 'rim' + RIM[0]; m.needsUpdate = true; }
  async function load() {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
    const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    T.forEach((t, i) => { { const m = makeTool(t.shape); try { const ev = toolEnv(R); m.traverse(o => { if (o.isMesh && o.material && !o.material.emissiveIntensity && !o.material.userData.fl) { o.material.envMap = ev; o.material.envMapIntensity = RIM[1]; rim(o.material); } }); } catch (e) {} const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = (SP() ? .34 : .44) / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc));
      const grp = new THREE.Group(); grp.add(m); const hb = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hb.userData.id = t.id; grp.add(hb);
      const home = slot(i); grp.position.copy(home); S.add(grp); const nm = document.createElement('div'); nm.className = 'ts-nm'; nm.innerHTML = '<i></i><span></span>'; hud.appendChild(nm); tools[t.id] = { g: grp, home, hitbox: hb, ph: i * 1.3, k: 0, nm }; } });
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
  function setMode(m) { mode = m; pickT = clock ? clock.getElapsedTime() - 1.2 : 0; say.classList.remove('on'); [...sub.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === m.id ? 'true' : 'false')); stepOn(1); if (m.g === 'koyomi') koyArc(m.sk); fxStart(); }
  function fxStart() { if (mode.g === 'hear') beep(); else clearInterval(beepTimer); if (mode.id === 'touch' && navigator.vibrate) try { navigator.vibrate([12, 40, 12]); } catch (e) { } }
  function pick(id) {
    const t = T.find(x => x.id === id); if (!t) return; if (!started) boot();
    btns.forEach((b, i) => b.setAttribute('aria-pressed', T[i].id === id ? 'true' : 'false'));
    box.classList.add('ts-picked'); cur = t; mode = t.m[0]; AMT = 1; pickT = clock ? clock.getElapsedTime() : 0; /* 音は見え方が変わった次のこまのあとに（押してすぐ景色が変わるのを先に） */ requestAnimationFrame(() => setTimeout(() => { chime(); fxStart(); }, 0)); say.classList.remove('on'); subRow(); stepOn(1); if (mode.g === 'koyomi') koyArc(mode.sk);
    const o = tools[id]; if (AV && o) { AV.lookAt(o.g); /* 12-09：道具ごとに表情を少し変える（めがね＝興味、ヘッドホン＝耳をすます、ダイヤル＝驚き、スコップ＝考える、ぼうし＝やわらぐ、グローブ＝笑む） */ const E = { see: ['curious', .7], listen: ['thinking', .55], clock: ['surprise', .45], record: ['thinking', .6], words: ['warm', .65], feel: ['smile', .6] }[id] || ['smile', .6]; AV.express(E[0], E[1], 1e9); }
  }
  /* 聴こえない音：アブラコウモリの FM の声（約 80→45 kHz・数 ms）を、時間 10 倍・高さ 1/10 で（約 8→4.5 kHz・約 40 ms）。押したときだけ鳴る */
  let beepTimer = 0;
  /* 12-09：身につけた瞬間に、石が触れ合う小さな音と、光が灯る澄んだ音（押したあとだけ鳴る・自作の合成）。スマホは短く振動 */
  function chime() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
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
  const WEAR = { glasses: { b: 'head', o: [0, .065, .09], w: .17 }, phones: { b: 'head', o: [0, .085, -.005], w: .33 }, hat: { b: 'head', o: [0, .145, -.015], w: .44, r: qe(0, Math.PI, 0) }, dial: { b: 'rightHand', b2: 'rightLowerArm', t: .28, o: [0, .015, .045], w: .08, W: 1 }, glove: { b: 'rightHand', o: [0, 0, 0], w: .14, W: 1 }, scoop: { b: 'rightHand', o: [0, -.02, .03], w: .29, W: 1, r: qe(0, 0, 0) } };
  const wq = new THREE.Quaternion(), wq2 = new THREE.Quaternion();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sc3 = new THREE.Vector3(), pv = new THREE.Vector3();
  const LOOK = { dog: () => flowerCs[2], pit: () => stones[1], gardener: () => tmp2.set(1.4, .6, .1).clone(), entom: () => flowerCs[4], child: () => tmp2.set(-1.6, 1.3, 0).clone(), sight: () => flowerCs[2], hear: () => bat, time: () => tmp2.set(.6, 1.6, 0).clone(), koyomi: () => koy.userData.top, oldmap: () => tmp2.set(-1, 1.2, -1.5).clone(), strata: () => tmp2.set(.95, 1.2, .25).clone(), civil: () => tmp2.set(1.2, 1.2, .3).clone(), language: () => flowerCs[5], role: () => tmp2.set(1, 1.3, 1).clone(), touch: () => stones[0], magnet: () => tmp2.set(0, 1.2, -1.3).clone() };
  /* 12-10 本人「色の変化だけで表さない。生き物の 3D と、その生き物がどんな環世界にいるかをグラフィックで」：森（x/02）の生き物の 3D を、その環世界の印と一緒に出す。
     ミツバチ＝花の紫外の模様（蜜標）と空の偏光の向き／犬＝二種類の色の細胞の感度の山／マムシ＝ピットが熱を受ける向き／コウモリ＝声の反響の広がり */
  const CR = {}; let CRmod = null;
  /* 出典（12-10 確かめ）：ミツバチの受容体の山 344/436/544 nm＝Peitsch et al. 1992, J Comp Physiol A 170:23–40／花の紫外の的（中心が吸い先が返す）＝Koski & Ashman 2015, Nature Plants 1:14007（1 種の例）／サバンナ 80 種のうち約 3 割に紫外の模様＝Front Plant Sci 2021, 12:618028／偏光＝背側の縁の紫外受容体（Labhart & Meyer 1999, Microsc Res Tech 47:368）／犬 429/555 nm＝Neitz, Geist & Jacobs 1989, Vis Neurosci 3:119（いずれも 12-10 に要旨と引用で確かめ）*/
  const CRDEF = { sight: { k: 'bee', L: .013 * 5, pos: [.62, 1.02, 1.55] }, dog: { k: 'dog', L: .62, pos: [.95, 0, .35] }, pit: { k: 'pit', L: .62, pos: [.8, .01, .6] }, hear: { k: 'bat', L: .25 } };
  function creature(g) { const d = CRDEF[g]; if (!d || CR[g]) return CR[g]; CR[g] = { g: null, d, k: 0 };
    (CRmod ||= import(U('../x/02/creatures.js'))).then(M => { const mk = { bee: M.makeBee, dog: M.makeDog, pit: M.makeMamushi, bat: M.makeBat }[d.k]; const c = mk(); const host = new THREE.Group(); host.add(c); host.visible = false;
      const fit = () => { c.scale.setScalar(1); c.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(c), sz = b.getSize(new THREE.Vector3()), L = Math.max(sz.x, sz.z, .0001); c.scale.setScalar(d.L / L); };
      if (d.k === 'dog') c.scale.setScalar(.95); else if (d.k === 'pit') c.scale.setScalar(.8); else fit(); /* 犬・マムシは取りこんだ 3D（メートルの実寸の器）。骨つきの形は箱で測れないので、森と同じ倍率で */ if (d.pos) host.position.set(d.pos[0], d.pos[1] || gy(d.pos[0], d.pos[2]), d.pos[2]);
      if (d.k === 'dog') host.rotation.y = -2.3; if (d.k === 'pit') host.rotation.y = -1.9; if (d.k === 'bee') host.rotation.y = -1.2;
      S.add(host); CR[g].g = host; CR[g].c = c; if (d.k === 'bat') { bat.visible = false; bat.userData.real = host; } }).catch(e => console.warn('生き物の 3D', e?.message ?? e)); return CR[g]; }
  /* 環世界の印（細い線。物理空間＝参道、情報空間＝数値と記録の札、認知空間＝その生き物の受けとり方の線） */
  let UM = null;
  function umBuild() { UM = {}; const lm = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false });
    /* 蜂：花の中心のまわりの紫外の輪（蜜標）と、空の偏光の向き（太陽を中心とする同心円に沿う短い線） */
    UM.bee = new THREE.Group(); const um = lm(0xb9a6ff); for (const f of flowerGs) for (const r of [.045, .062]) { const c = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 33 }, (_, i) => new THREE.Vector3(Math.cos(i / 32 * 6.283) * r, 0, Math.sin(i / 32 * 6.283) * r))), um); c.userData.f = f; UM.bee.add(c); }
    const ufm = new THREE.MeshBasicMaterial({ color: 0x8f78ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), ufg = new THREE.RingGeometry(.03, .085, 40); ufg.rotateX(-Math.PI / 2); for (const f of flowerGs) { const c = new THREE.Mesh(ufg, ufm); c.userData.f = f; UM.bee.add(c); }
    const pm = lm(0xcfe6ff), sun = new THREE.Vector3(1.8, 3.2, -3.2), pts = []; for (let i = 0; i < 70; i++) { const a = i * 2.399, rr = .5 + (i % 7) * .32, p = new THREE.Vector3(Math.cos(a) * rr * 1.6, Math.sin(a) * rr * .7, 0).add(sun); const t = new THREE.Vector3(-Math.sin(a), Math.cos(a) * .44, 0).normalize().multiplyScalar(.09); pts.push(p.clone().sub(t), p.clone().add(t)); } UM.bee.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), pm)); UM.bee.userData.m = [um, pm, ufm]; S.add(UM.bee);
    /* 犬：二つの色の細胞の感度の山（約 429・555 nm）を、犬の上に小さな図として浮かべる */
    UM.dog = new THREE.Group(); const dm1 = lm(0x8fb4ff), dm2 = lm(0xf2e27a), ax = lm(0xdfe9ef); const crv = (c, m) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 41 }, (_, i) => { const w = 380 + i * 8.5; return new THREE.Vector3((w - 380) / 340 * .5 - .25, Math.exp(-Math.pow((w - c) / 55, 2)) * .16, 0); })), m);
    UM.dog.add(crv(429, dm1), crv(555, dm2), new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.25, 0, 0), new THREE.Vector3(.25, 0, 0)]), ax)); UM.dog.position.set(.95, .66, .35); UM.dog.userData.m = [dm1, dm2, ax]; S.add(UM.dog);
    /* マムシ：頭から前へ広がるピットの受けとる向き（円すいの縁の線） */
    UM.pit = new THREE.Group(); const cm = lm(0xffb27a); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 1.6; UM.pit.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.sin(a) * 1.2, .5 + Math.cos(i) * .05, Math.cos(a) * 1.2)]), cm)); } UM.pit.userData.m = [cm]; S.add(UM.pit);
  }
  function umFrame() { if (!UM) umBuild(); const sh = (g, a) => { const u = UM[g]; u.visible = a > .01; u.userData.m.forEach(m => m.opacity = a * .75); };
    const ks = fx.sight || 0; sh('bee', ks); UM.bee.children.forEach(c => { if (c.userData.f) { c.position.copy(c.userData.f.position); c.position.y += .17 + (flowerGs.indexOf(c.userData.f) % 3) * .04; c.scale.setScalar(1 + .15 * Math.sin(wt * 2 + c.id)); } });
    if (ks > 0) { const cr = cv.getBoundingClientRect(), sr = say.getBoundingClientRect(), lim = sr.height > 4 ? 1 - 2 * (sr.top - cr.top - (SP() ? 64 : 28)) / cr.height : -2, v3 = new THREE.Vector3(); UM.bee.children.forEach(c => { if (c.userData.f) { v3.copy(c.position).project(cam); c.visible = v3.y > lim; } }); }
    sh('dog', fx.dog || 0); UM.dog.lookAt(cam.position); sh('pit', fx.pit || 0);
    const P = CR.pit && CR.pit.g; if (P) { UM.pit.position.copy(P.position).add(tmp.set(0, .03, 0)); UM.pit.rotation.y = Math.atan2(-.15 - P.position.x, -.35 - P.position.z); }
    for (const g in CR) { const o = CR[g]; if (!o.g) continue; const a = fx[g] || 0; o.g.visible = a > .01; o.g.scale.setScalar(Math.max(.001, a));
      if (o.g.visible) { o.c.userData.animate?.(wt, o.d.k === 'bee' || o.d.k === 'bat'); if (o.d.k === 'bee') { o.g.position.set(.62 + Math.sin(wt * .7) * .05, 1.02 + Math.sin(wt * 1.3) * .02, 1.55); } if (o.d.k === 'bat') { o.g.position.copy(bat.position); o.g.rotation.y = -wt * .7 + Math.PI / 2; } } } }
  /* 12-10 本人「グローブは手に持たず、指の骨に沿って手にはめる」：指の骨ごとに筒を付けて骨と一緒に曲げる。指の背に水色の線のライト */
  let GLV = null, HAIR = null, glow = null; const clipP = new THREE.Plane();
  function gloveBuild() { const H = vrm.humanoid, B = n => H.getRawBoneNode(n), W = b => b.getWorldPosition(new THREE.Vector3()); let mat = null, flm = null;
    tools.feel && tools.feel.g.traverse(o => { if (!o.isMesh || !o.material) return; if (o.material.userData.fl) flm = o.material; else if (!mat && o.material.color && !o.material.map) mat = o.material; });
    mat = (mat || new THREE.MeshStandardMaterial({ color: 0x30363b, roughness: .55 })).clone(); mat.side = THREE.FrontSide; mat.transparent = false; mat.opacity = 1; mat.depthTest = true; mat.depthWrite = true;
    flm = flm ? flm.clone() : new THREE.MeshBasicMaterial({ color: 0x8fe3ea, transparent: true, opacity: .55, depthWrite: false }); flm.opacity = .75;
    vrm.scene.updateMatrixWorld(true); const parts = [], hb = B('rightHand'), ip = B('rightIndexProximal'), lp = B('rightLittleProximal'), mp = B('rightMiddleProximal');
    const tb = [B('rightThumbMetacarpal'), B('rightThumbProximal'), B('rightThumbDistal')].every(Boolean) ? ['rightThumbMetacarpal', 'rightThumbProximal', 'rightThumbDistal'] : ['rightThumbProximal', 'rightThumbIntermediate', 'rightThumbDistal'];
    if (!hb || !ip || !lp || !mp) return (GLV = { parts, on: false });
    const side = W(B(tb[0]) || ip).sub(W(lp)).normalize(), gap = W(ip).distanceTo(W(lp)) / 3, up = new THREE.Vector3(0, 1, 0);
    const put = (bone, mesh, pos, dir, back) => { mesh.position.copy(pos); const m = new THREE.Matrix4(), x = new THREE.Vector3().crossVectors(dir, back).normalize(), z = new THREE.Vector3().crossVectors(x, dir).normalize(); m.makeBasis(x, dir, z); mesh.quaternion.setFromRotationMatrix(m); bone.updateWorldMatrix(true, false); bone.attach(mesh); mesh.renderOrder = 1; parts.push(mesh); };
    const seg = (bone, a, b, r, light) => { const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return; d.normalize(); const back = new THREE.Vector3().crossVectors(d, side).normalize(); const c = a.clone().add(b).multiplyScalar(.5);
      put(bone, new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 6, 16), mat), c, d, back);
      if (light) put(bone, new THREE.Mesh(new THREE.CylinderGeometry(r * .09, r * .09, L * .72, 6), flm), c.clone().addScaledVector(back, r * 1.02), d, back); };
    for (const f of ['Index', 'Middle', 'Ring', 'Little']) { const bs = ['Proximal', 'Intermediate', 'Distal'].map(k => B('right' + f + k)); if (!bs.every(Boolean)) continue; const ps = bs.map(W); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8)));
      const r0 = gap * (f === 'Little' ? .62 : .7); for (let i = 0; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], r0 * (1 - i * .08), true); }
    { const bs = tb.map(B); if (bs.every(Boolean)) { const ps = bs.map(W); ps.push(ps[2].clone().add(ps[2].clone().sub(ps[1]).multiplyScalar(.8))); for (let i = 1; i < 3; i++) seg(bs[i], ps[i], ps[i + 1], gap * .76 * (1 - (i - 1) * .08), true); seg(bs[0], ps[0], ps[1], gap * .95, false); } }
    { const p0 = W(hb), dir = W(mp).sub(p0), L = dir.length(); dir.normalize(); const back = new THREE.Vector3().crossVectors(dir, side).normalize(), palm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat);
      put(hb, palm, p0.clone().addScaledVector(dir, L * .52), dir, back); palm.scale.set(gap * 2.7 / hb.getWorldScale(new THREE.Vector3()).x, L * .7 / hb.getWorldScale(new THREE.Vector3()).x, gap * 1.45 / hb.getWorldScale(new THREE.Vector3()).x);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(gap * 1.75, gap * 1.6, L * .45, 32, 1, true), mat.clone()); cuff.material.side = THREE.DoubleSide; put(hb, cuff, p0.clone().addScaledVector(dir, -L * .05), dir, back); cuff.scale.z *= .62; }
    for (const p of parts) p.visible = false; return (GLV = { parts, on: false }); }
  /* 12-10 本人「帽子をかぶると髪が透ける」：帽子をかぶっているあいだ、つばより上の髪を切って帽子の中に収める */
  function hairMats() { const a = []; vrm.scene.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m && /hair|髪/i.test((m.name || '') + ' ' + o.name)) { if (!a.includes(m)) a.push(m); } }); return a; }
  /* 12-10 本人「道具は 3D で」：一覧の道具を、場面と同じ形・材質・光の 3D で回す。主の描き手で 36 こまを一度だけ描いて写し（読み込みは増やさない）、あとは写しを重ねて回す */
  const IC = { n: 36, px: 0, q: [], sh: [], ok: [], S: null, C: null };
  function icInit() { if (IC.S) return; const dpr = Math.min(devicePixelRatio || 1, 2); IC.px = Math.round(52 * dpr); IC.S = new THREE.Scene(); IC.S.add(new THREE.HemisphereLight(0xdcefff, 0x3a3020, 1.35)); const l1 = new THREE.DirectionalLight(0xfff1dc, 1.9); l1.position.set(2.5, 4, 3); IC.S.add(l1); const l2 = new THREE.DirectionalLight(0x9fd8ee, .7); l2.position.set(-3, 2.5, -2.5); IC.S.add(l2); IC.C = new THREE.PerspectiveCamera(28, 1, .1, 20); IC.C.position.set(0, .55, 2.3); IC.C.lookAt(0, 0, 0);
    T.forEach((t, i) => { const src = tools[t.id] && tools[t.id].g.children[0]; if (!src) return; const m = src.clone(); m.position.set(0, 0, 0); m.scale.setScalar(1); m.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3()), sc = 1 / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.sub(bx.getCenter(new THREE.Vector3()).multiplyScalar(sc)); const g = new THREE.Group(); g.add(m); g.visible = false; IC.S.add(g); const c = document.createElement('canvas'); c.width = IC.px * IC.n; c.height = IC.px; IC.sh[i] = { g, c, x: c.getContext('2d'), f: 0 }; for (let f = 0; f < IC.n; f++) IC.q.push([i, f]); }); }
  function icStep() { if (!IC.S) icInit(); if (!IC.q.length) return; const W = cv.width, H = cv.height, p = IC.px; if (W < p || H < p) return; const pr = R.getPixelRatio(), ac = R.autoClear, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha();
    R.setScissorTest(true); R.setClearColor(0, 0);
    for (let k = 0; k < 8 && IC.q.length; k++) { const [i, f] = IC.q.shift(), s = IC.sh[i]; IC.sh.forEach(o => o && (o.g.visible = o === s)); s.g.rotation.set(.18, f / IC.n * Math.PI * 2, 0); R.setViewport(0, 0, p / pr, p / pr); R.setScissor(0, 0, p / pr, p / pr); R.clear(); R.render(IC.S, IC.C); s.x.drawImage(cv, 0, H - p, p, p, f * p, 0, p, p); s.f = f + 1; if (s.f === IC.n) IC.ok[i] = 1; }
    R.setScissorTest(false); R.setViewport(0, 0, W / pr, H / pr); R.setClearColor(cc, ca); R.autoClear = ac; }
  function icDraw(t) { const p = IC.px; btns.forEach((b, i) => { const s = IC.sh[i]; if (!s || !IC.ok[i]) return; const c = b.querySelector('.ts-ic'); if (c.width !== p) { c.width = p; c.height = p; c.classList.add('on'); } const x = c.getContext('2d'), u = (RM ? 0 : t / 22 + i * .17) % 1 * IC.n, a = Math.floor(u), fr = u - a; x.clearRect(0, 0, p, p); x.globalAlpha = 1; x.drawImage(s.c, a * p, 0, p, p, 0, 0, p, p); x.globalAlpha = fr; x.drawImage(s.c, (a + 1) % IC.n * p, 0, p, p, 0, 0, p, p); x.globalAlpha = 1; }); }
  function frame() {
    if (!vis || document.hidden) { raf = 0; return; } raf = requestAnimationFrame(frame);
    { const tN = performance.now(); if (!cur && !mode && avDone && app0 >= 0 && clock.elapsedTime - app0 > 4 && tN - (frame.lt || 0) < 31) return; frame.lt = tN; } /* 何も選んでいないときは 30 回/秒に間引く（見た目は同じ） */
    const now = clock.getElapsedTime(), dt0 = Math.min(.05, now - last); last = now; breathe(now); const since = now - pickT, mid = mode && mode.id;
    if (app0 < 0 && avDone) app0 = now; const ae = RM ? 99 : (app0 < 0 ? 0 : now - app0), ez = x => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };
    if (!cv.dataset.ap) { if (ae >= 1.2) { cv.dataset.ap = 1; cv.style.opacity = ''; } else cv.style.opacity = Math.min(1, ae / .35); }
    if (app0 >= 0 && !puffs && !RM) { if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(236,250,248,1)'); gr.addColorStop(.45, 'rgba(214,244,240,.45)'); gr.addColorStop(1, 'rgba(214,244,240,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); }
      const mk = (pos, r, t0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.position.copy(pos); sp.visible = false; S.add(sp); return { sp, r, t0 }; };
      puffs = [mk(new THREE.Vector3(-.15, .95, -.35), 2.1, .3), ...T.map((t, i) => tools[t.id] ? mk(tools[t.id].home, .62, 1 + i * .14) : null).filter(Boolean)]; }
    if (puffs) for (const f of puffs) { const a = ae - f.t0; f.sp.visible = a > 0 && a < 1.1; if (f.sp.visible) { f.sp.scale.setScalar(f.r * (.35 + .85 * ez(a))); f.sp.material.opacity = .5 * Math.min(1, a * 6) * Math.pow(1 - a / 1.1, 2); } }
    if (AVroot) AVroot.scale.setScalar(Math.max(.001, ez((ae - .35) / .7)));
    const gid = mode && mode.g; for (const t of T) for (const m of t.m) { if (m !== t.m.find(x => x.g === m.g)) continue; const on = gid === m.g && since > 0 ? AMT : 0; fx[m.g] = (fx[m.g] || 0) + (on - (fx[m.g] || 0)) * Math.min(1, dt0 * 5); }
    { const kz = cur ? 1 : 0, hz = Math.max(fx.sight || 0, fx.dog || 0, fx.pit || 0, fx.language || 0, fx.gardener || 0, fx.entom || 0, fx.child || 0, fx.hear || 0); CB.k += (kz - CB.k) * Math.min(1, dt0 * 1.5); const sp = cam.aspect < 1, e = CB.k * CB.k * (3 - 2 * CB.k) * (sp ? (cur && cur.shape === 'glasses' ? .2 : .1) : .1); cam.position.copy(CB.p).lerp(CB.f.set(sp ? 0 : -.55, sp ? 1.25 : 1.2, 0), e); cam.lookAt(CB.t.copy(CB.l).lerp(CB.f.set(sp ? 0 : -1.2, sp ? .9 : 1.08, 0), sp ? e * 2.2 : e * 1.6));
      /* 12-10 本人：グローブの手が小さい→PC では手もとへ寄る（大きさは変えず構図で見せる） */ CB.g = (CB.g || 0) + ((cur && cur.shape === 'glove' && !NAR() && vrm ? 1 : 0) - (CB.g || 0)) * Math.min(1, dt0 * 1.4); if (CB.g > .002 && vrm) { const hb = vrm.humanoid.getRawBoneNode('rightHand'); if (hb) { const hw = hb.getWorldPosition(CB.h || (CB.h = new THREE.Vector3())), g = CB.g * CB.g * (3 - 2 * CB.g); cam.position.lerp(CB.f.set(hw.x * .7, hw.y + .08, hw.z + .95), g); cam.lookAt(CB.t.lerp(hw, g)); } } }
    tw += ((gid === 'time' && since > 0 ? 1 + (mode.tw - 1) * AMT : 1) - tw) * Math.min(1, dt0 * 2); const dt = dt0 * tw; wt += dt;
    holdW += ((cur && (cur.shape === 'dial' || (cur.shape === 'glove' && !NAR())) && since > 0 ? 1 : 0) - holdW) * Math.min(1, dt0 * 3.2);
    /* 碧 */
    if (AV) { const d = Math.min(dt0, 1 / 30); AV.update(d, cam, { vrmUpdate: false });
      if (holdW > .001) { const H = vrm.humanoid, u = H.getNormalizedBoneNode('rightUpperArm'), l = H.getNormalizedBoneNode('rightLowerArm'), h = H.getNormalizedBoneNode('rightHand'); const w = THREE.MathUtils.smootherstep(holdW, 0, 1); u && u.quaternion.slerp(qU, w); l && l.quaternion.slerp(qL, w); h && h.quaternion.slerp(qH, w); if (cur && cur.shape === 'dial') { /* 12-10 本人「ダイヤルは手で回すように」：左手を添え、人差し指でつまみを回す */ const mq = q => new THREE.Quaternion(q.x, -q.y, -q.z, q.w), lu = H.getNormalizedBoneNode('leftUpperArm'), ll = H.getNormalizedBoneNode('leftLowerArm'), lh = H.getNormalizedBoneNode('leftHand'); lu && lu.quaternion.slerp(mq(qU), w * .82); ll && ll.quaternion.slerp(mq(qL), w * .9); lh && lh.quaternion.slerp(mq(qH), w); const turn = (wt * 1.6 * (.4 + AMT)) % (Math.PI * 2), fz = Math.sin(turn) * .35; for (const nm of ['leftIndexProximal', 'leftIndexIntermediate', 'leftThumbProximal']) { const f = H.getNormalizedBoneNode(nm); if (f) f.quaternion.slerp(e4q.setFromEuler(e3.set(0, 0, (nm.includes('Thumb') ? -fz : fz) - .25)), w); } DIALSPIN = turn; } }
      vrm.update(d); AV.afterVrmUpdate(d);
      if (mid && since > 1.6 && since < 1.7) { const L = LOOK[gid] && LOOK[gid](); if (L) AV.lookAt(L); }
      if (mid && since > 6 && since < 6.1) AV.lookAt(null); }
    /* 道具：碧の周りを浮かぶ → 選んだものは碧の右手へ */
    /* 道具を身につける：めがね＝顔、ヘッドホン＝耳、ぼうし＝頭、ダイヤル＝手首、グローブ＝手、スコップ＝腰 */
    let hp = null, hq = null, ws = 1; const W8 = cur && WEAR[cur.shape];
    if (vrm && W8 && since > .05) { const hb = vrm.humanoid.getRawBoneNode(W8.b); if (hb) { hb.updateWorldMatrix(true, false); hq = hb.getWorldQuaternion(wq); if (W8.W) hq = wq.identity(); hp = hb.getWorldPosition(tmp); if (W8.b2) { const b2 = vrm.humanoid.getRawBoneNode(W8.b2); if (b2) hp.lerp(b2.getWorldPosition(pv), W8.t); } hp.add(tmp2.set(W8.o[0], W8.o[1], W8.o[2]).applyQuaternion(hq)); ws = W8.w / (SP() ? .34 : .44); } }
    /* めがねは左右の目の骨の中間・目の間隔に合わせた幅で（頭の骨からの決め打ちだと目からずれる） */
    if (hp && cur.shape === 'glasses') { const H = vrm.humanoid, le = H.getRawBoneNode('leftEye'), re = H.getRawBoneNode('rightEye'); if (le && re) { le.updateWorldMatrix(true, false); re.updateWorldMatrix(true, false); le.getWorldPosition(pv); re.getWorldPosition(tmp2); hp.set((pv.x + tmp2.x) / 2, (pv.y + tmp2.y) / 2 + .051, /* 12-10 採点 P1：板が顎〜首に見えた→目の高さへ */ (pv.z + tmp2.z) / 2); hp.add(pv.set(0, 0, .045).applyQuaternion(hq)); ws = .14 / (SP() ? .34 : .44); } }
    /* 12-10 本人「手袋が手に付いていない」：手首→中指の付け根の向きと、親指の側から、手の向きを作ってその形に沿わせる */
    if (hp && (cur.shape === 'glove' || cur.shape === 'dial')) { const H = vrm.humanoid, hb = H.getRawBoneNode('rightHand'), mf = H.getRawBoneNode('rightMiddleProximal') || H.getRawBoneNode('rightMiddleIntermediate'), th = H.getRawBoneNode('rightThumbProximal') || H.getRawBoneNode('rightThumbMetacarpal'), lf = H.getRawBoneNode('rightLittleProximal');
      if (hb && mf && th && lf) { const p0 = hb.getWorldPosition(new THREE.Vector3()), dir = mf.getWorldPosition(new THREE.Vector3()).sub(p0), L = dir.length(); dir.normalize(); const side = th.getWorldPosition(new THREE.Vector3()).sub(lf.getWorldPosition(new THREE.Vector3())); const nrm = new THREE.Vector3().crossVectors(dir, side).normalize(); side.crossVectors(nrm, dir).normalize();
        if (cur.shape === 'dial') { hq = wq.identity(); hp.copy(p0).addScaledVector(dir, L * .8); hp.z += .05; ws = .11 / (SP() ? .34 : .44); } else { m4.makeBasis(side.negate(), dir, nrm); hq = wq.setFromRotationMatrix(m4); hp.copy(p0).addScaledVector(dir, L * .6).addScaledVector(nrm, -.03); ws = Math.max(.16, L * 3.4) * 1.2 / (SP() ? .34 : .44); } } }
    if (vrm) { const gw = !!(cur && cur.shape === 'glove' && since > 0); if (!GLV && (gw || (AVroot && AVroot.scale.x > .999))) gloveBuild(); /* 先に作っておく（押してすぐ着く） */ if (GLV && GLV.on !== gw) { GLV.on = gw; for (const p of GLV.parts) p.visible = gw; }
      if (!HAIR) { HAIR = hairMats(); R.localClippingEnabled = true;  } const hw = cur && cur.shape === 'hat' && tools.words && tools.words.k > .6; const hbn = hw && vrm.humanoid.getRawBoneNode('head');
      if (hbn) { const hq2 = hbn.getWorldQuaternion(new THREE.Quaternion()), n = new THREE.Vector3(0, -1, 0).applyQuaternion(hq2), p = hbn.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .145 + .016, -.015).applyQuaternion(hq2)); clipP.setFromNormalAndCoplanarPoint(n, p); }
      const want = hbn ? [clipP] : null; for (const m of HAIR) if ((m.clippingPlanes || null) !== want) { m.clippingPlanes = want; m.clipping = !!want; m.needsUpdate = true; } }
    /* 選ぶと、碧の手もとに光がふくらみ、そこから道具が形をなす（0.8 秒） */
    if (cur && puffTex && !RM) { if (!glow) { glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, color: 0x9fe6dc })); S.add(glow); } const o = tools[cur.id]; glow.visible = since < 1.1 && !!o; if (glow.visible) { glow.position.copy(o.g.position); const a = since / 1.1; glow.scale.setScalar(.12 + .3 * Math.sin(Math.PI * Math.min(1, a))); glow.material.opacity = .55 * Math.sin(Math.PI * a); } } else if (glow) glow.visible = false;
    if (!cur && !RM) orb += dt0 * .16; T.forEach((t, i) => { const o = tools[t.id]; if (o) o.home.copy(slot(i)); });
    for (const t of T) { const o = tools[t.id]; if (!o) continue; const sel = cur === t && hp; o.k += ((sel ? 1 : 0) - o.k) * Math.min(1, dt0 * (sel ? 3 : 4)); const k = THREE.MathUtils.smootherstep(o.k, 0, 1);
      const bob = RM ? 0 : Math.sin(wt * 1.1 + o.ph) * .025; const aw = cur && cur !== t ? 1 : 0; o.aw = (o.aw || 0) + (aw - (o.aw || 0)) * Math.min(1, dt0 * 2); tmp2.copy(o.home); tmp2.x *= 1 + (cam.aspect < 1 ? .25 : .3) * o.aw; tmp2.z *= 1 + .25 * o.aw; tmp2.z -= .9 * o.aw; tmp2.y -= .08 * o.aw; /* 12-10 採点：試していない道具は碧の手元から離し、奥の左へ退く */ if (hp && o.k > .001) { o.g.position.lerpVectors(tmp2, hp, k); const sw = Math.sin(Math.PI * k); o.g.position.lerp(cam.position, sw * .3); } else o.g.position.copy(tmp2); /* 12-10：選ぶと一度手前へ寄って大きく見せてから碧が身につける */ o.g.position.y += bob * (1 - k);
      o.g.quaternion.setFromEuler(e3.set(0, RM ? .4 : wt * .26 + o.ph, 0)); if (sel && hq) { wq2.copy(hq); if (WEAR[t.shape].r) wq2.multiply(WEAR[t.shape].r); o.g.quaternion.slerp(wq2, k); }
      const ti = T.indexOf(t), ax = Math.min(1, Math.max(0, (ae - 1 - ti * .14) / .5)), ap = ax >= 1 ? 1 : 1 + 2.2 * Math.pow(ax - 1, 3) + 1.2 * Math.pow(ax - 1, 2); if (cur !== t) o.k = 0; const mz = cur === t ? Math.min(1, Math.max(0, since / .8)) : 0; o.g.visible = ax > 0 && cur === t && !(t.shape === 'glove' && GLV && GLV.on);
      o.g.scale.setScalar(Math.max(.001, ap) * (cur === t ? mz * mz * (3 - 2 * mz) : o.k) * (1 + .24 * (o.home.z / ORZ()) * (1 - k)) * (1 + .35 * Math.sin(Math.PI * k)) * ((sel ? 1 + (ws - 1) * k : 1) * (cur || RM ? 1 : 1 + .06 * Math.max(0, Math.sin(wt * 2.2 - o.ph * 1.7)))));
      /* ぼうしは髪より手前に描く（髪が透けて見えないように） */
      const front = false; if (o.front !== front) { o.front = front; o.g.traverse(m => { if (m.material && m.material.visible !== false) { m.material.depthTest = !front; m.renderOrder = front ? 20 : 0; m.material.needsUpdate = true; } }); } }
    /* 世界の見え方：道具ごとに画面の色と光を変える */
    { const F = { see: 'saturate(1.22) hue-rotate(-14deg) contrast(1.06)', listen: 'brightness(.82) contrast(1.1)', clock: 'contrast(1.12) saturate(.75) blur(.4px)', record: 'sepia(.35) contrast(1.18) saturate(1.15)', words: 'grayscale(.55) contrast(1.05)', feel: 'contrast(1.35) saturate(.9)' }, f = cur && since > 0 && AMT > .15 ? (F[cur.id] || 'none') + '|' + mode.g : 'none'; if (cv.dataset.f !== f) { cv.dataset.f = f; /* 12-09：碧と道具の色は変えず、背景の参道だけを変える（髪と肌の色がずれないように） */ bgF(f === 'none' ? 'none' : (BGF[mode.g] || BGF[cur.id] || f)); } }
    /* 生き物の目：蜂の三色（紫外・青・緑）を見える色へ＝紫外→青、青→緑、緑→赤 */
    const ks = fx.sight || 0, kd = fx.dog || 0, kp = fx.pit || 0; for (const m of env) { const c = m.userData.c, u = m.userData.uv; let r = c.r + (c.g * .95 - c.r) * ks, g = c.g + (c.b - c.g) * ks, b = c.b + (u - c.b) * ks; const y = (r + g) / 2; r += (y - r) * kd; g += (y - g) * kd; const d = 1 - .75 * kp; m.color.setRGB(r * d, g * d, b * d); }
    if (warm) { warm.material.opacity = kp * .8; warm.visible = kp > .01; if (AVroot) { warm.position.set(-.15, 1.05, -.3); } }
    for (const c of flowerCs) c.scale.setScalar(1 + .25 * ks), c.scale.y = .5;
    { const kf = Math.max(fx.sight || 0, fx.dog || 0, fx.pit || 0, fx.language || 0, fx.gardener || 0, fx.entom || 0, fx.child || 0); const yc = (say.classList.contains('on') ? 1 - 2 * (cv.clientHeight - say.offsetHeight - 30) / cv.clientHeight : -2); for (const f of flowerGs) { let ok = true; if (cam.aspect < 1) { f.getWorldPosition(pv); pv.y += .05; pv.project(cam); ok = pv.y > yc; } f.visible = kf > .01 && ok; f.scale.setScalar(Math.max(.001, kf)); } const kt2 = Math.max(fx.touch || 0, fx.language || 0, fx.pit || 0); for (const st of stones) st.visible = kt2 > .01; }
    /* 草と落ち葉（時間感覚で遅くなる。手ざわりで石の肌が立つ） */
    { const P = grass.userData.p; for (let i = 0; i < P.length; i++) { const [x, y, z, s, ph] = P[i]; e3.set(RM ? 0 : Math.sin(wt * 1.3 + ph) * .08, ph, RM ? 0 : Math.cos(wt * 1.1 + ph) * .05); m4.compose(tmp.set(x, y, z), q.setFromEuler(e3), sc3.copy(one).setScalar(s)); grass.setMatrixAt(i, m4); } grass.instanceMatrix.needsUpdate = true; }
    { const P = leaves.userData.p; for (let i = 0; i < P.length; i++) { const p = P[i]; if (!RM) { p.y -= p.v * dt; if (p.y < -.05) { p.y = 3.6 + wob(); p.x = (wob() - .5) * 6; } } const y = Math.max(p.y, -.05 * p.x + .01); e3.set(wt * 2 + p.w, p.w, Math.sin(wt * 1.7 + p.w) * .9); m4.compose(tmp.set(p.x + Math.sin(wt * .9 + p.w) * .18, y, p.z), q.setFromEuler(e3), sc3.copy(one).setScalar(p.s)); leaves.setMatrixAt(i, m4); } leaves.instanceMatrix.needsUpdate = true; }
    { const kt = fx.touch || 0; for (const s of stones) s.material.roughness = 1, s.material.flatShading = kt > .5, s.material.needsUpdate = (s.material.flatShading !== s.userData.f) && (s.userData.f = s.material.flatShading, true); }
    /* 色と方位：空と草を同じ「あお」に寄せる */
    /* 聴こえない音 */
    { const a = fx.hear || 0; bat.userData.bm.opacity = a; bat.visible = a > .01 && !bat.userData.real; bat.position.set(Math.cos(wt * .7) * 1.6 + .3, 2.15 + Math.sin(wt * 1.3) * .15, -1 + Math.sin(wt * .7) * .8); bat.rotation.y = -wt * .7; const f = Math.sin(wt * 18) * .6; bat.userData.wl.rotation.z = f; bat.userData.wr.rotation.z = -f;
      for (const r of rings) { if (r.userData.t < 0) { r.material.opacity = 0; continue; } r.userData.t += dt0; r.scale.setScalar(.05 + r.userData.t * 1.6); r.lookAt(cam.position); r.material.opacity = Math.max(0, .85 * (1 - r.userData.t / 1.2)) * a; if (r.userData.t > 1.2) r.userData.t = -1; } }
    mag.userData.lm.opacity = (fx.magnet || 0) * .7; mag.userData.am.opacity = fx.magnet || 0; mag.visible = (fx.magnet || 0) > .01;
    civ.userData.cm.opacity = (fx.civil || 0) * .75; civ.userData.am.opacity = fx.civil || 0; civ.visible = (fx.civil || 0) > .01; for (const a of civ.userData.ar) { const s = (wt * .25 + a.userData.x0) % .3; a.position.x = a.userData.x0 + s; }
    koy.userData.km.opacity = (fx.koyomi || 0) * .8; koy.userData.sm.opacity = fx.koyomi || 0; koy.visible = (fx.koyomi || 0) > .01;
    road.material.opacity = (fx.oldmap || 0) * .9; road.visible = (fx.oldmap || 0) > .01;
    strata.children.forEach(m => m.material.opacity = (fx.strata || 0) * .92); strata.visible = (fx.strata || 0) > .01;
    for (const g of ['sight', 'dog', 'pit', 'hear']) if ((fx[g] || 0) > .01 || (mode && mode.g === g)) creature(g); umFrame();
    /* HUD の札 */
    const W = cv.clientWidth, H = cv.clientHeight, en = EN();
    /* 12-10 道具の名前の札：道具の真下に細い縦の線で結ぶ。選ぶ前は六つとも同じ強さ、選んだら他は控えめ（スマホは消す） */
    { const NL = [], th = Math.tan(cam.fov * Math.PI / 360), sz = SP() ? .34 : .5, capT = say.classList.contains('on') ? H - say.offsetHeight - 8 : H;
      for (const t of T) { const o = tools[t.id]; if (!o || !o.nm) continue; const sp = o.nm.lastChild; const tx = en ? t.en : t.ja; if (sp.textContent !== tx) sp.textContent = tx;
        o.g.getWorldPosition(pv); const d = cam.position.distanceTo(pv); pv.project(cam); const x = (pv.x * .5 + .5) * W, r = sz * .5 / (d * th) * H * .5; let y = (-pv.y * .5 + .5) * H + r * .85;
        const w = o.nm.offsetWidth || 90; for (let k = 0; k < 3; k++) for (const p of NL) if (Math.abs(p[0] - x) < (w + p[2]) / 2 + 8 && Math.abs(p[1] - y) < 30) y = p[1] + 30; NL.push([x, y, w]);
        const vis0 = o.g.visible && o.k < .05; const fz = o.home.z / ORZ(); let a = !vis0 ? 0 : !cur ? Math.max(0, Math.min(.95, (fz + .15) * 1.1)) : 0; if (y + 24 > capT || y < 30) a = 0;
        const lx = SP() ? (x < W / 2 ? 6 : W - w - 6) : x - w / 2; o.nm.firstChild.style.marginLeft = SP() && x < W / 2 ? Math.max(0, x - 6) + 'px' : ''; o.nm.firstChild.style.marginRight = SP() && x >= W / 2 ? Math.max(0, W - 6 - x) + 'px' : ''; o.nm.classList.toggle('l', SP() && x < W / 2); o.nm.classList.toggle('r', SP() && x >= W / 2); o.nm.style.transform = `translate(${Math.max(6, Math.min(W - w - 6, lx)).toFixed(1)}px,${y.toFixed(1)}px)`; o.nm.style.opacity = a.toFixed(2); } }
    /* 12-10：札が碧の頭に重ならないよう、頭の位置を画面に写してよける */
    let hx = -1e4, hy = -1e4; { const hb = vrm && vrm.humanoid.getRawBoneNode('head'); if (hb) { hb.getWorldPosition(pv).project(cam); hx = (pv.x * .5 + .5) * W; hy = (-pv.y * .5 + .5) * H; } }
    const PL = []; for (const g of TAGS) { const a = fx[g.modeId] || 0, on = a > .5; let x = 0, y = 0; if (on) { pv.copy(g.pos.isObject3D ? g.pos.getWorldPosition(pv) : g.pos).project(cam); x = (pv.x * .5 + .5) * W; y = (-pv.y * .5 + .5) * H; x = Math.max(8, Math.min(x, W - 160)); if (x > hx - 190 && x < hx + (SP() ? 110 : 125) && Math.max(84, y) > hy - 120 && Math.max(84, y) < hy + H * .62) x = hx + (SP() ? 110 : 125) <= W - 150 ? hx + (SP() ? 110 : 125) : Math.max(8, hx - (SP() ? 245 : 215)); y = Math.max(84, Math.min(y, H - (say.classList.contains('on') ? say.offsetHeight : 0) - 12)); for (let k = 0; k < 3; k++) for (const p of PL) if (Math.abs(p[0] - x) < 130 && Math.abs(p[1] - y) < 48) y = p[1] - 50; PL.push([x, y]); g.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; let t = (en ? g.en : g.ja), code = g.code; if (g.dyn === 1) { t = en ? mode.en + ': 1 s in ' + ({ time: '~4× finer', pigeon: '~100 slices', gecko: '~20 slices' }[mode.id]) : mode.ja + '：1 秒を' + ({ time: '人の約 4 倍の細かさで', pigeon: '約 100 回に', gecko: '約 20 回に' }[mode.id]) + '刻む'; code = { time: 'FLY · ×4', pigeon: 'CFF ≈ 100 Hz', gecko: 'CFF ≈ 20 Hz' }[mode.id]; } else if (g.dyn === 2) { const r = mode.r || 10; code = (80 / r).toFixed(1).replace(/\.0$/, '') + '→' + (45 / r).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') + 'kHz · ×1/' + r; } else if (g.dyn === 3) { const k = mode.sk < 0 ? SK : mode.sk; t = en ? (mode.sk < 0 ? 'Today: ' : '') + SEKE[k] : (mode.sk < 0 ? '今日は ' : '') + SEK[k]; code = 'SOLAR TERM ' + (k + 1) + '/24'; } if (g.sp.dataset.t !== t + code) { g.sp.dataset.t = t + code; g.sp.innerHTML = ''; g.sp.append(t); const s = document.createElement('small'); s.textContent = code; g.sp.append(s); } } g.d.classList.toggle('on', on && !(say.classList.contains('on') && y > H - say.offsetHeight - 26 && Math.abs(x - W / 2) < say.offsetWidth / 2 + 40)); }
    if (mid && since > .25 && !say.classList.contains('on')) caption();
    if (mid && since > 7 && steps.querySelector('li.on') && steps.children[2].className === 'on') stepOn(3);
    { const gl = tools.feel; if (gl) { const fm = gl.g.children[0] && gl.g.children[0].userData.fl; if (fm) fm.opacity = cur && cur.id === 'feel' ? .45 + .5 * AMT * (.75 + .25 * Math.sin(wt * 6)) : .5; } }
    icStep(); R.render(S, cam); icDraw(now);
    /* 12-10 本人「人の見え方と比べる」：生き物の目のとき、同じ場面の人の見え方を右上に小さく並べる（色を元に戻して一度だけ描く） */
    { const kc = Math.max(fx.sight || 0, fx.dog || 0, fx.pit || 0), on = false && kc > .6 && gid && LOOK[gid]; cmp.classList.toggle('on', !!on);
      if (on) { const sp = SP(), iw = Math.round(W * (sp ? .34 : .2)), ih = Math.round(iw * .75), ix = sp ? 10 : 18, iy = sp ? 44 : 52; cmp.firstChild.textContent = en ? 'Human eye' : '人の目'; cmp.style.cssText = `left:${ix}px;top:${iy}px;width:${iw}px;height:${ih}px`;
        for (const m of env) m.color.copy(m.userData.c); if (UM) for (const k in UM) UM[k].visible = false; if (warm) warm.visible = false; for (const g in CR) if (CR[g].g) CR[g].g.visible = false;
        const L = LOOK[gid](), cq = cam.quaternion.clone(), ca = cam.aspect, cf = cam.fov; const vo = cam.view && cam.view.enabled ? Object.assign({}, cam.view) : null; cam.clearViewOffset(); cam.aspect = iw / ih; cam.fov = 30; cam.lookAt(L.isObject3D ? L.getWorldPosition(tmp) : L); cam.updateProjectionMatrix();
        R.setScissorTest(true); R.setScissor(ix, H - iy - ih, iw, ih); R.setViewport(ix, H - iy - ih, iw, ih); R.setClearColor(0x2a3440, .92); R.clear(); R.render(S, cam);
        R.setScissorTest(false); R.setViewport(0, 0, W, H); R.setClearColor(0, 0); cam.quaternion.copy(cq); cam.aspect = ca; cam.fov = cf; if (vo) cam.setViewOffset(vo.fullWidth, vo.fullHeight, vo.offsetX, vo.offsetY, vo.width, vo.height); cam.updateProjectionMatrix(); } }
  }
  function run() { if (!raf && ready && vis) { last = clock.getElapsedTime(); raf = requestAnimationFrame(frame); } }
  function boot() { if (started) return; started = true; build(); load().catch(e => console.warn('道具の場面', e)); }
  new IntersectionObserver(x => { x.forEach(k => { if (k.isIntersecting) boot(); }); }, { rootMargin: '1600px 0px' }).observe(box); /* 近づいたら読み込むだけ */
  new IntersectionObserver(x => { x.forEach(k => { vis = k.isIntersecting; if (vis) run(); }); }, { rootMargin: '80px 0px' }).observe(box); /* 見えているあいだだけ描く */
  /* 背景の氷川参道も、道具の見え方に合わせて変える（道具の場面が画面にあるあいだだけ） */
  const BGF = { dog: 'grayscale(.35) sepia(.5) hue-rotate(5deg) saturate(.9) blur(1.6px)', pit: 'grayscale(.85) brightness(.32) contrast(1.2)', see: 'sepia(.45) hue-rotate(205deg) saturate(2.4) brightness(1.12)', listen: 'brightness(.5) contrast(1.35) sepia(.35) hue-rotate(165deg) saturate(1.6)', clock: 'blur(2px) brightness(1.2) sepia(.35) hue-rotate(15deg)', record: 'sepia(1) saturate(1.9) brightness(1.12) contrast(1.1)', words: 'grayscale(1) contrast(1.45) brightness(1.18)', feel: 'contrast(1.9) brightness(1.15) sepia(.3) saturate(1.4)' };
  let bgLast = 'none', bgOn = false;
  function bgF(f) { if (f !== undefined) bgLast = f; const sd = document.querySelector('.sd-stick'); if (!sd) return;
    if (sd.dataset.f0 === undefined) { sd.style.removeProperty('filter'); const b = getComputedStyle(sd).filter; sd.dataset.f0 = b === 'none' ? '' : b; sd.style.transition = 'opacity .3s linear, filter 1.2s ease'; }
    const g = bgOn && bgLast !== 'none' ? bgLast : ''; if (g) sd.style.setProperty('filter', (sd.dataset.f0 + ' ' + g).trim(), 'important'); else sd.style.removeProperty('filter'); }
  new IntersectionObserver(x => { x.forEach(k => { bgOn = k.isIntersecting; bgF(); }); }, { threshold: .15 }).observe(box);
  document.addEventListener('visibilitychange', run);
}
